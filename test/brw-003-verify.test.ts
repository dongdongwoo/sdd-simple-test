// BRW-003 검증 담당 단위 테스트. 대기 목록 판정 · LTV 표시 · 30일 판정의 불변식(정확한 정수 기준값과 비교),
// 배지 우선순위와 위치, 특수 문자 id의 이동 주소, 큰 값과 많은 소수 자릿수를 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE } from '../web/data/sample.ts';
import type { BrwData } from '../web/lib/borrow.ts';
import { defaultFilter, liquidationPositions, recentLiqEvents } from '../web/lib/borrow.ts';
import { borrowHtml } from '../web/views/borrow.ts';

type Pos = (typeof SAMPLE.positions)[number];
type Mkt = (typeof SAMPLE.markets)[number];
type LData = Omit<typeof SAMPLE, 'positions' | 'markets' | 'liqEvents'> & { positions: Pos[]; markets: Mkt[]; liqEvents: string[][] };

const unesc = (s: string): string =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = (s: string): string => unesc(s.replace(/<[^>]+>/g, ''));

const data = (): LData => structuredClone(SAMPLE) as LData;
function pos(d: LData, id: string): Pos {
  const p = d.positions.find((x) => x.id === id);
  if (!p) throw new Error(id);
  return p;
}
function mkt(d: LData, id: string): Mkt {
  const m = d.markets.find((x) => x.id === id);
  if (!m) throw new Error(id);
  return m;
}
const page = (d: BrwData): string => borrowHtml({ data: d, tab: 'Liquidation', filter: defaultFilter() });
const sections = (h: string): string[] => h.match(/<section class="card[^"]*">.*?<\/section>/g) ?? [];
const waitCard = (d: BrwData): string => sections(page(d))[0] ?? '';
const eventCard = (d: BrwData): string => sections(page(d))[1] ?? '';
const h2 = (card: string): string => text(/<h2>(.*?)<\/h2>/.exec(card)?.[1] ?? '');
const bodyTrs = (card: string): string[] => (/<tbody>(.*?)<\/tbody>/.exec(card)?.[1] ?? '').match(/<tr[^>]*>.*?<\/tr>/g) ?? [];
const cells = (tr: string): string[] => [...tr.matchAll(/<td[^>]*>(.*?)<\/td>/g)].map((m) => text(m[1] ?? ''));
const tdHtml = (tr: string, i: number): string => [...tr.matchAll(/<td[^>]*>.*?<\/td>/g)][i]?.[0] ?? '';
const clickRows = (d: BrwData): string[] => bodyTrs(waitCard(d)).filter((t) => t.startsWith('<tr class="click'));
const waitIds = (d: BrwData): string[] => clickRows(d).map((t) => unesc(/data-value="([^"]+)"/.exec(t)?.[1] ?? ''));

// ---- 고정 씨앗 난수 ----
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
const int = (r: () => number, lo: number, hi: number): number => lo + Math.floor(r() * (hi - lo + 1));
const pick = <T>(r: () => number, xs: readonly T[]): T => xs[int(r, 0, xs.length - 1)] as T;

/** 소수 6자리 정수 표현(×10^6)을 JS 수로. n < 10^15라 10진 표기가 그대로 보존된다. */
const of6 = (n: bigint): number => Number(n) / 1e6;
const S = 1_000_000n;

/** 정확한 LTV를 소수 1자리로, 절반은 0에서 먼 쪽(AC31), en-US 천 단위(AC10) + %. */
function refLtvCell(debt: bigint, qty: bigint, price: bigint): string {
  // LTV = debt/1e6 × 100 ÷ (qty/1e6 × price/1e6) = debt × 100 × 1e6 / (qty × price)
  const num = debt * 100n * S * 10n; // × 10: 소수 1자리
  const den = qty * price;
  const tenths = (2n * num + den) / (2n * den);
  const ip = (tenths / 10n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${ip}.${tenths % 10n}%`;
}

const STATUSES = ['Active', 'Active', 'Active', 'Repaid', 'Liquidated'] as const;
const TODAY_MS = Date.parse(SAMPLE.today);
const DAY = 86_400_000;
const isoDate = (ms: number): string => new Date(ms).toISOString().slice(0, 10);

interface Case {
  id: string;
  status: string;
  qty: bigint;
  price: bigint;
  debt: bigint;
  lltv: bigint;
  mat: string;
}

/** 임의 포지션 n개를 만든다. 담보마다 마켓 하나를 새로 붙이고 가격은 담보 하나(ACRED)를 공유하지 않게 새 담보 이름을 쓴다. */
function randomData(r: () => number, n: number): { d: LData; cases: Case[] } {
  const d = data();
  const baseM = mkt(d, 'MKT-1209');
  const baseP = pos(d, 'POS-0091');
  const baseC = d.collat.find((c) => c.a === 'ACRED');
  if (!baseC) throw new Error('ACRED');
  d.positions = [];
  const cases: Case[] = [];
  for (let i = 0; i < n; i++) {
    const col = `C${i}`;
    const c = structuredClone(baseC);
    c.a = col;
    d.collat.push(c);
    // 경계 근처 값이 자주 나오도록: debt를 정확한 경계값 근처로 잡는 경우를 섞는다
    const qty = pick(r, [0n, BigInt(int(r, 1, 999_999)), BigInt(int(r, 1, 9_999)) * S, BigInt(int(r, 1, 5_000_000_000))]);
    const price = pick(r, [0n, BigInt(int(r, 1, 999_999)), BigInt(int(r, 1, 50_000_000)), BigInt(int(r, 1, 999)) * S]);
    const lltv = pick(r, [55n * S, BigInt(int(r, 1, 100)) * S, BigInt(int(r, 1, 100_000_000))]);
    let debt: bigint;
    const mode = int(r, 0, 4);
    if (mode === 0) debt = 0n;
    else if (mode <= 2 && qty > 0n && price > 0n) {
      // 정확한 경계 debt = qty × price × lltv ÷ 100 (×10^6 단위). 나누어떨어질 때만 정확히 경계, 아니면 경계 바로 위/아래.
      const exact = (qty * price * lltv) / (100n * S * S);
      debt = exact + BigInt(int(r, -1, 1));
      if (debt < 0n) debt = 0n;
    } else debt = BigInt(int(r, 0, 2_000_000_000_000));
    if (debt >= 10n ** 15n) debt = 10n ** 15n - 1n;
    const mat = isoDate(TODAY_MS + int(r, -3, 3) * DAY);
    const status = pick(r, STATUSES);
    const m = structuredClone(baseM);
    m.id = `M${i}`;
    m.col = col;
    m.mat = mat;
    m.lltv = of6(lltv);
    d.markets.push(m);
    (d.price as Record<string, number>)[col] = of6(price);
    const p = structuredClone(baseP);
    p.id = `P${i}`;
    p.mkt = m.id;
    p.qty = of6(qty);
    p.debt = of6(debt);
    (p as { status: string }).status = status;
    d.positions.push(p);
    cases.push({ id: p.id, status, qty, price, debt, lltv, mat });
  }
  return { d, cases };
}

/** 스펙 4장 정의로 계산한 기준값: Active, debt > 0, (debt×100 ≥ 평가액×lltv 또는 평가액 0 또는 today ≥ mat 00:00Z). */
function refLiquidatable(c: Case): boolean {
  if (c.status !== 'Active' || c.debt <= 0n) return false;
  const value = c.qty * c.price; // ×10^12
  if (value === 0n) return true;
  // debt×100 ≥ value×lltv  →  (debt/1e6)×100 ≥ (value/1e12)×(lltv/1e6)  →  debt×100×1e12 ≥ value×lltv
  if (c.debt * 100n * S * S >= value * c.lltv) return true;
  return TODAY_MS >= Date.parse(`${c.mat}T00:00:00Z`);
}

test('verify 불변식 R2 AC2~AC6 AC26 AC29 AC12: 임의 포지션에서 대기 목록 = 정확한 정수 기준 판정, 배열 순서, 제목 건수', () => {
  const r = rng(20261217);
  for (let round = 0; round < 60; round++) {
    const { d, cases } = randomData(r, 12);
    const want = cases.filter(refLiquidatable).map((c) => c.id);
    const ctx = JSON.stringify(cases, (_k, v: unknown) => (typeof v === 'bigint' ? v.toString() : v));
    assert.deepEqual(waitIds(d), want, ctx);
    assert.deepEqual(liquidationPositions(d.positions, d).map((p) => p.id), want, ctx);
    assert.equal(h2(waitCard(d)), `Waiting for liquidation · ${want.length}`, ctx);
    for (const c of cases.filter(refLiquidatable)) {
      const tr = clickRows(d).find((t) => t.includes(`data-value="${c.id}"`)) ?? '';
      const cs = cells(tr);
      const ltvCell = c.qty * c.price === 0n ? '—' : refLtvCell(c.debt, c.qty, c.price);
      assert.equal(cs[2], ltvCell, `${ctx} ${c.id}`);
      assert.equal(cs[3], `${of6(c.lltv)}%`, `${ctx} ${c.id}`);
      assert.equal(cs[4], TODAY_MS >= Date.parse(`${c.mat}T00:00:00Z`) ? 'Yes' : 'No', `${ctx} ${c.id}`);
    }
  }
});

test('verify 불변식 AC6: positions 순서를 섞어도 대기 목록의 집합은 같고 순서는 입력 순서를 따른다', () => {
  const r = rng(7);
  for (let round = 0; round < 30; round++) {
    const { d } = randomData(r, 10);
    const base = new Set(liquidationPositions(d.positions, d).map((p) => p.id));
    const shuffled = [...d.positions];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = int(r, 0, i);
      [shuffled[i], shuffled[j]] = [shuffled[j] as Pos, shuffled[i] as Pos];
    }
    d.positions = shuffled;
    const got = waitIds(d);
    assert.deepEqual(new Set(got), base, shuffled.map((p) => p.id).join(','));
    assert.deepEqual(got, shuffled.map((p) => p.id).filter((id) => base.has(id)));
  }
});

test('verify 고정 입력 AC29 EX13: 평가액 61728.394506의 정확한 경계(debt×100 = 평가액×lltv)는 대기 목록에 있다', () => {
  // qty 123456.789012 × price 0.5 = 61728.394506, × lltv 50 ÷ 100 = 30864.197253 → 정확한 경계 debt(소수 6자리, 계약 안).
  const d = data();
  const p = pos(d, 'POS-0091');
  d.positions = [p];
  p.qty = 123456.789012;
  d.price.ACRED = 0.5;
  mkt(d, 'MKT-1209').lltv = 50;
  p.debt = 30864.197253;
  assert.deepEqual(waitIds(d), ['POS-0091']);
  assert.equal(cells(clickRows(d)[0] ?? '')[2], '50.0%');
  p.debt = 30864.197252;
  assert.deepEqual(waitIds(d), []);
});

test('verify AC29 A-1 A-3: 매우 큰 qty · debt도 정확히 비교하고 LTV 칸은 천 단위로 보인다', () => {
  const d = data();
  const p = pos(d, 'POS-0091');
  d.positions = [p];
  p.qty = 999999999.999999;
  d.price.ACRED = 1;
  p.debt = 550000000; // debt×100 = 55,000,000,000 ≥ 999999999.999999×55 = 54,999,999,999.999945
  assert.deepEqual(waitIds(d), ['POS-0091']);
  assert.equal(cells(clickRows(d)[0] ?? '')[2], '55.0%');
  p.debt = 549999999.999999; // debt×100 = 54999999999.9999 < 999999999.999999×55 = 54999999999.999945
  assert.deepEqual(waitIds(d), []);
  p.debt = 1e12; // 1e12 ÷ 999999999.999999 × 100 = 100,000.0000000001…%
  assert.equal(cells(clickRows(d)[0] ?? '')[2], '100,000.0%');
});

test('verify AC11 A-4: lltv의 소수 자릿수가 많아도 형식 변환 없이 보이고 정확히 비교한다', () => {
  const d = data();
  mkt(d, 'MKT-1209').lltv = 56.931983; // POS-0091 LTV = 2700/4742.4×100 = 56.93319…
  assert.equal(cells(clickRows(d)[0] ?? '')[3], '56.931983%');
  mkt(d, 'MKT-1209').lltv = 56.933198; // LTV 56.9331983805… ≥ 56.933198
  assert.deepEqual(waitIds(d), ['POS-0091']);
  mkt(d, 'MKT-1209').lltv = 56.933199; // LTV < 56.933199, 만기 전
  assert.deepEqual(waitIds(d), []);
});

// ---- AC27, B-4 ----

test('verify AC27 B-4: 평가액 0이라 LTV 칸이 —인 행도 배지는 값 — 뒤에 붙는다', () => {
  const d = data();
  pos(d, 'POS-0091').qty = 0;
  d.oraclePaused.ACRED = true;
  assert.equal(tdHtml(clickRows(d)[0] ?? '', 2), '<td class="c-ltv t-bad b">— <span class="badge bad">Price paused</span></td>');
});

test('verify AC27 A-5: 세 조건이 모두 맞아도 배지는 Price paused 하나, 정지가 풀리면 24/5 장외라 Market closed 하나', () => {
  const d = data();
  const c = d.collat.find((x) => x.a === 'ACRED') as { feed?: string };
  c.feed = '24/5';
  d.equityOpen = false;
  d.oracleDelay.ACRED = true;
  d.oraclePaused.ACRED = true;
  const td = tdHtml(clickRows(d)[0] ?? '', 2);
  assert.equal((td.match(/class="badge/g) ?? []).length, 1, td);
  assert.match(td, /^<td class="c-ltv t-bad b">56\.9% <span class="badge bad">Price paused<\/span><\/td>$/);
  d.oraclePaused.ACRED = false;
  assert.equal(tdHtml(clickRows(d)[0] ?? '', 2), '<td class="c-ltv t-bad b">56.9% <span class="badge neu">Market closed</span></td>');
  d.oracleDelay.ACRED = false;
  assert.equal(tdHtml(clickRows(d)[0] ?? '', 2), '<td class="c-ltv t-bad b">56.9% <span class="badge neu">Market closed</span></td>');
  d.equityOpen = true;
  assert.equal(tdHtml(clickRows(d)[0] ?? '', 2), '<td class="c-ltv t-bad b">56.9%</td>');
});

test('verify AC27 AC8: 배지는 LTV 칸에만 있고 다른 칸에는 없다, 열은 6개 그대로', () => {
  const d = data();
  d.oracleDelay.ACRED = true;
  const tr = clickRows(d)[0] ?? '';
  assert.equal([...tr.matchAll(/<td/g)].length, 6);
  for (const i of [0, 1, 3, 4, 5]) assert.ok(!tdHtml(tr, i).includes('badge'), String(i));
});

// ---- AC24, AC16, AC30, A-6 ----

test('verify AC24 AC16 AC30 A-6: 특수 문자 id는 링크 글자 · data-value가 이스케이프되고 href는 FND-001 형식(인코딩)이다', () => {
  const d = data();
  const id = `<b>"P'&1</b>`;
  pos(d, 'POS-0091').id = id;
  const tr = clickRows(d)[0] ?? '';
  assert.ok(!tr.includes('<b>'), tr);
  assert.deepEqual(waitIds(d), [id]);
  assert.equal(cells(tr)[0], id);
  const href = unesc(/<a href="([^"]*)"/.exec(tr)?.[1] ?? '');
  assert.equal(href, `#/position/${encodeURIComponent(id)}`);
});

test('verify AC24: 마켓 lltv · notice · 이벤트 값의 특수 문자도 HTML로 해석되지 않는다(제목 건수는 그대로)', () => {
  const d = data();
  d.liqEvents = [['2026-11-02 16:40', '<script>x</script>', '&amp;', "'", '"', '<', '>', '&']];
  const c = eventCard(d);
  assert.ok(!c.includes('<script>'), c);
  assert.deepEqual(cells(bodyTrs(c)[0] ?? ''), ['2026-11-02 16:40', '<script>x</script>', '&amp;', "'", '"', '<', '>', '&']);
  assert.equal(h2(c), 'Liquidation events · Last 30 days · 1');
});

// ---- R7 불변식 ----

function randomEvents(r: () => number, n: number): string[][] {
  const out: string[][] = [];
  for (let i = 0; i < n; i++) {
    // 분 단위, today 기준 −40일 ~ +5일, 30일 경계 근처를 자주 섞는다
    const minute = pick(r, [int(r, -40 * 1440, 5 * 1440), 30 * 1440 + int(r, -2, 2)]);
    const at = new Date(TODAY_MS - minute * 60_000).toISOString().slice(0, 16).replace('T', ' ');
    out.push([at, `POS-${i}`, 't', 'l', 'c', 'd', 's', 'a']);
  }
  return out;
}
const evMs = (at: string): number => Date.parse(`${at.replace(' ', 'T')}:00Z`);

test('verify 불변식 R7 AC17~AC21: 이벤트 표 = (today − 시각) ≤ 30일인 이벤트, 배열 순서, 제목 건수', () => {
  const r = rng(99);
  for (let round = 0; round < 80; round++) {
    const d = data();
    d.liqEvents = randomEvents(r, 15);
    const want = d.liqEvents.filter((e) => TODAY_MS - evMs(e[0] ?? '') <= 30 * DAY);
    const ctx = JSON.stringify(d.liqEvents.map((e) => e[0]));
    const rows = bodyTrs(eventCard(d)).filter((t) => t.startsWith('<tr>')).map(cells);
    assert.deepEqual(rows, want, ctx);
    assert.equal(h2(eventCard(d)), `Liquidation events · Last 30 days · ${want.length}`, ctx);
  }
});

test('verify 불변식 R7 AC25: today를 뒤로 옮기면 결과는 이전 결과의 부분집합이고 같은 입력은 같은 결과', () => {
  const r = rng(5);
  for (let round = 0; round < 40; round++) {
    const evs = randomEvents(r, 15);
    const t1 = new Date(TODAY_MS).toISOString();
    const t2 = new Date(TODAY_MS + int(r, 0, 5 * 1440) * 60_000).toISOString();
    const a = recentLiqEvents(evs, t1);
    const b = recentLiqEvents(evs, t2);
    assert.deepEqual(recentLiqEvents(evs, t1), a);
    for (const e of b) assert.ok(a.includes(e), `${t1} ${t2} ${JSON.stringify(evs.map((x) => x[0]))}`);
  }
});

test('verify 고정 입력 AC17 AC18 AC19: today가 분 단위가 아닐 때 30일 경계(ms 단위)와 하한 없음', () => {
  const evs = [['2026-10-18 08:00', 'a', '', '', '', '', '', ''], ['2026-12-31 23:59', 'b', '', '', '', '', '', '']];
  assert.deepEqual(recentLiqEvents(evs, '2026-11-17T08:00:00.000Z').map((e) => e[1]), ['a', 'b']);
  assert.deepEqual(recentLiqEvents(evs, '2026-11-17T08:00:00.001Z').map((e) => e[1]), ['b']);
  assert.deepEqual(recentLiqEvents(evs, '2026-11-17T07:59:59.999Z').map((e) => e[1]), ['a', 'b']);
});

test('verify AC12 AC25: Past maturity는 today가 만기일 00:00 UTC 바로 전(−1ms)이면 No, 정각이면 Yes', () => {
  const d = data();
  mkt(d, 'MKT-1209').mat = '2026-11-18';
  d.today = '2026-11-17T23:59:59.999Z';
  assert.equal(cells(clickRows(d)[0] ?? '')[4], 'No');
  d.today = '2026-11-18T00:00:00.000Z';
  assert.equal(cells(clickRows(d)[0] ?? '')[4], 'Yes');
});

test('verify 6장 AC5: positions가 비고 liqEvents에 없는 포지션 이벤트가 있어도 이벤트 행은 그대로 보인다', () => {
  const d = data();
  d.positions = [];
  assert.equal(h2(waitCard(d)), 'Waiting for liquidation · 0');
  assert.equal(h2(eventCard(d)), 'Liquidation events · Last 30 days · 2');
});
