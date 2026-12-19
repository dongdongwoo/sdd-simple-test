// BRW-003 검증 담당 단위 테스트(보강 차수 1). 스펙 변경으로 정해진 AC11(기본 문자열 변환 그대로, 지수 표기 포함),
// AC33(liqEvents 필드 없음 = 빈 배열), EX20, EX21, 6장 두 행을 불변식과 고정 입력으로 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE } from '../web/data/sample.ts';
import type { BrwData } from '../web/lib/borrow.ts';
import { defaultFilter } from '../web/lib/borrow.ts';
import { borrowHtml } from '../web/views/borrow.ts';

type Mkt = (typeof SAMPLE.markets)[number];
type Pos = (typeof SAMPLE.positions)[number];
type LData = Omit<typeof SAMPLE, 'positions' | 'markets' | 'liqEvents'> & { positions: Pos[]; markets: Mkt[]; liqEvents: string[][] };

const unesc = (s: string): string =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = (s: string): string => unesc(s.replace(/<[^>]+>/g, ''));
const data = (): LData => structuredClone(SAMPLE) as LData;
const page = (d: BrwData): string => borrowHtml({ data: d, tab: 'Liquidation', filter: defaultFilter() });
const sections = (h: string): string[] => h.match(/<section class="card[^"]*">.*?<\/section>/g) ?? [];
const h2 = (card: string): string => text(/<h2>(.*?)<\/h2>/.exec(card)?.[1] ?? '');
const bodyTrs = (card: string): string[] => (/<tbody>(.*?)<\/tbody>/.exec(card)?.[1] ?? '').match(/<tr[^>]*>.*?<\/tr>/g) ?? [];
const cells = (tr: string): string[] => [...tr.matchAll(/<td[^>]*>(.*?)<\/td>/g)].map((m) => text(m[1] ?? ''));
const clickRows = (card: string): string[] => bodyTrs(card).filter((t) => t.startsWith('<tr class="click'));

function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function withoutLiqEvents(d: LData): BrwData {
  const x: Partial<LData> = d;
  delete x.liqEvents;
  assert.ok(!('liqEvents' in x));
  return x as BrwData;
}

/** 모든 마켓을 만기 경과로 만들어 Active · debt > 0 포지션이 lltv와 무관하게 대기 목록에 들게 한다(AC3). */
function allMatured(d: LData): void {
  for (const m of d.markets) m.mat = '2026-01-01';
}

test('verify AC11 EX21 6장: 아주 작은 lltv는 JavaScript 기본 문자열 변환 그대로(지수 표기) 보인다', () => {
  const fixed = [0.0000001, 0.0000005, 0.00000015, 1e-10, 0.000001, 0.0000012, 100, 55, 0.5];
  for (const v of fixed) {
    const d = data();
    allMatured(d);
    for (const m of d.markets) m.lltv = v;
    const rows = clickRows(sections(page(d))[0] ?? '');
    assert.ok(rows.length > 0, `lltv ${v}`);
    for (const r of rows) assert.equal(cells(r)[3], `${String(v)}%`, `lltv ${v}`);
  }
  // 고정 기대값(EX21, 6장 예시): 1e-7 → `1e-7%`, 5e-7 → `5e-7%`, 0.000001 → `0.000001%`
  const d = data();
  allMatured(d);
  const m0 = d.markets.find((m) => m.id === 'MKT-1209');
  assert.ok(m0);
  m0.lltv = 5e-7;
  const row = clickRows(sections(page(d))[0] ?? '').find((t) => t.includes('data-value="POS-0091"')) ?? '';
  assert.equal(cells(row)[3], '5e-7%');
});

test('verify AC11 불변식: 임의 lltv(0 초과 100 이하)에서 LLTV 칸은 String(lltv) + "%"이다', () => {
  const r = rng(20261217);
  for (let i = 0; i < 200; i++) {
    const d = data();
    allMatured(d);
    const exp = Math.floor(r() * 12) - 9; // 10^-9 ~ 10^2
    const lltvs = d.markets.map(() => Math.min(100, Math.max(Number.MIN_VALUE, r() * 10 ** exp)));
    d.markets.forEach((m, k) => {
      m.lltv = lltvs[k] ?? 1;
    });
    const rows = clickRows(sections(page(d))[0] ?? '');
    for (const tr of rows) {
      const id = unesc(/data-value="([^"]+)"/.exec(tr)?.[1] ?? '');
      const p = d.positions.find((x) => x.id === id);
      const m = d.markets.find((x) => x.id === p?.mkt);
      assert.ok(m, `case ${i} ${id}`);
      assert.equal(cells(tr)[3], `${String(m.lltv)}%`, `case ${i} lltvs=${JSON.stringify(lltvs)} ${id}`);
    }
  }
});

test('verify AC33 EX20 불변식: 여러 today · 포지션 데이터에서 liqEvents 필드가 없으면 빈 배열일 때와 같고, 대기 카드는 필드가 있을 때와 같다', () => {
  const r = rng(33);
  for (let i = 0; i < 40; i++) {
    const base = data();
    base.today = new Date(Date.parse('2026-09-01T00:00:00Z') + Math.floor(r() * 200 * 86_400_000)).toISOString();
    for (const p of base.positions) if (r() < 0.5) p.debt = Math.round(r() * 100_000);
    const ctx = `case ${i} today=${base.today} debts=${JSON.stringify(base.positions.map((p) => p.debt))}`;
    const withField = page(structuredClone(base));
    const empty = structuredClone(base);
    empty.liqEvents = [];
    const noField = page(withoutLiqEvents(structuredClone(base)));
    assert.equal(noField, page(empty), ctx);
    const cards = sections(noField);
    assert.equal(cards.length, 2, ctx);
    assert.equal(cards[0], sections(withField)[0], ctx);
    assert.equal(h2(cards[1] ?? ''), 'Liquidation events · Last 30 days · 0', ctx);
    assert.equal(bodyTrs(cards[1] ?? '').filter((t) => !t.includes('class="empty"')).length, 0, ctx);
  }
});

test('verify AC33 6장: liqEvents 필드가 없고 Liquidatable 포지션도 없으면 두 카드 모두 0건 빈 표', () => {
  const d = data();
  d.positions = [];
  const cards = sections(page(withoutLiqEvents(d)));
  assert.equal(h2(cards[0] ?? ''), 'Waiting for liquidation · 0');
  assert.equal(h2(cards[1] ?? ''), 'Liquidation events · Last 30 days · 0');
  for (const c of cards) {
    const trs = bodyTrs(c);
    assert.equal(trs.length, 1);
    assert.match(trs[0] ?? '', /class="empty"/);
  }
});
