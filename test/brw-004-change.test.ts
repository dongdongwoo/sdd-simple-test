// BRW-004 스펙 변경(Q24~Q33 답변 반영) 단위 테스트. 새로 정해진 AC10 · AC23 · AC40 · AC46 · AC47 · AC55 · AC57 · AC61 · AC62와 EX22 · EX24 · EX34 · EX38~EX40을 검사한다.
// AC60(1280px · 400px 판정 폭)은 브라우저 배치가 필요해 e2e/brw-004.test.ts "AC60 B10 B11"이 검사한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SAMPLE } from '../web/data/sample.ts';
import type { AppState } from '../web/lib/state.ts';
import { createState } from '../web/lib/state.ts';
import { applyResend, canResend } from '../web/lib/borrow.ts';
import type { PosData } from '../web/lib/position.ts';
import { positionOracleBadge } from '../web/lib/position.ts';
import { POS_IDS, posBannerText, positionHtml } from '../web/views/position.ts';

type Pos = (typeof SAMPLE.positions)[number];
type Col = (typeof SAMPLE.collat)[number];
type Mkt = (typeof SAMPLE.markets)[number];
type MData = Omit<typeof SAMPLE, 'positions' | 'collat' | 'markets' | 'posEvents' | 'price'> & {
  positions: Pos[];
  collat: Col[];
  markets: Mkt[];
  posEvents: Record<string, string[][]>;
  price: Record<string, number>;
};

const unesc = (s: string): string =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

function data(): MData {
  return structuredClone(SAMPLE) as unknown as MData;
}
function pos(d: { positions: Pos[] }, id: string): Pos {
  const p = d.positions.find((x) => x.id === id);
  if (!p) throw new Error(id);
  return p;
}
function with84(patch: Partial<Pos>): MData {
  const d = data();
  Object.assign(pos(d, 'POS-0084'), patch);
  return d;
}
const page = (d: MData | typeof SAMPLE, id: string, tab = 'Overview'): string => positionHtml({ data: d as unknown as PosData, id, tab });
const bannerOf = (html: string): { tone: string; text: string } | null => {
  const m = /<div class="banner (\w+)">(.*?)<\/div>/.exec(html);
  return m ? { tone: m[1] ?? '', text: unesc(m[2] ?? '') } : null;
};
const headBadges = (html: string): Array<[string, string]> => {
  const head = /<div class="ph-title">(.*?)<\/div>/.exec(html)?.[1] ?? '';
  return [...head.matchAll(/<span class="badge (\w+)">(.*?)<\/span>/g)].map((m) => [unesc(m[2] ?? ''), m[1] ?? '']);
};
function kv(html: string, label: string): string {
  const m = new RegExp(`<span class="k">${label}</span><span class="v">(.*?)</span></div>`).exec(html);
  if (!m) throw new Error(`${label} 행이 없다`);
  return m[1] ?? '';
}
const hasResend = (html: string): boolean => html.includes(`id="${POS_IDS.resend}"`);
const r2 = (n: number): number => Math.round(n * 100) / 100;
function markList(html: string): Array<[string, number]> {
  return [...html.matchAll(/<span class="g-mark" data-k="(\w+)" style="left:([\d.e-]+)%"><\/span>/g)].map((m) => [m[1] ?? '', r2(Number(m[2]))]);
}
const nowPos = (html: string): number | null => {
  const m = /<i class="g-now" style="left:([\d.e-]+)%"><\/i>/.exec(html);
  return m ? Number(m[1]) : null;
};
const NOW = Date.parse('2030-01-01T00:23:00Z');
function stateWith(f: (d: MData) => void): AppState {
  const s = createState();
  s.role = 'ops';
  f(s.data as unknown as MData);
  return s;
}

// ---- AC10(Q25): 숫자로 읽을 수 없는 단계 k ----

test('AC10 EX39: notice.t "Alert 1 (email)"이면 k가 NaN이라 [Resend notice] 없음, 배너는 알림 글자 그대로', () => {
  const d = data();
  const p = pos(d, 'POS-0084');
  if (!p.notice) throw new Error('notice');
  p.notice.t = 'Alert 1 (email)';
  assert.equal(canResend(p, d as unknown as PosData), false);
  const html = page(d, 'POS-0084');
  assert.equal(hasResend(html), false);
  assert.match(bannerOf(html)?.text ?? '', /^Caution · LTV 50\.5% · Last notice Alert 1 \(email\) · 11-15 09:12 · sent · /);
  // 같은 포지션에서 "Alert 1"이면 보인다(대조)
  p.notice.t = 'Alert 1';
  assert.equal(hasResend(page(d, 'POS-0084')), true);
});

test('AC10: 평가액 0(alv 2)이어도 숫자로 읽을 수 없는 k면 버튼 없음', () => {
  const d = with84({ qty: 0 });
  const p = pos(d, 'POS-0084');
  if (!p.notice) throw new Error('notice');
  p.notice.t = 'Alert 2x';
  assert.equal(hasResend(page(d, 'POS-0084')), false);
});

// ---- AC23(Q28): Market closed 배지 neu ----

test('AC23: "Market closed · last price" 배지는 neu 색조로 Oracle price 칸에 붙는다', () => {
  const d = data();
  d.oraclePaused = { ...d.oraclePaused, tAAPL: false };
  d.equityOpen = false;
  assert.deepEqual(positionOracleBadge('tAAPL', d), { text: 'Market closed · last price', tone: 'neu' });
  assert.match(kv(page(d, 'POS-0110'), 'Oracle price'), /<span class="badge neu">Market closed · last price<\/span>$/);
});

// ---- AC40(Q33): 고정 id 이름 ----

test('AC40: 고정 id 이름 pos-back, pos-resend, pos-tab-overview, pos-tab-history', () => {
  assert.deepEqual({ ...POS_IDS }, { back: 'pos-back', resend: 'pos-resend', tabOverview: 'pos-tab-overview', tabHistory: 'pos-tab-history' });
  const html = page(SAMPLE, 'POS-0066');
  for (const id of ['pos-back', 'pos-resend', 'pos-tab-overview', 'pos-tab-history']) {
    assert.equal(html.split(`id="${id}"`).length - 1, 1, id);
  }
});

// ---- AC46(Q29): 네 경계선 ----

test('AC46 EX24: Max · Alert 1 · Alert 2 · LLTV 네 경계 모두에 같은 모양의 경계선, Alert 2는 색 구간을 만들지 않는다', () => {
  const html = page(SAMPLE, 'POS-0084');
  assert.deepEqual(markList(html), [
    ['max', 57.14],
    ['a1', 64.29],
    ['a2', 74.29],
    ['lltv', 78.57],
  ]);
  const segs = [...html.matchAll(/<span class="g-seg (\w+)"/g)].map((m) => m[1]);
  assert.deepEqual(segs, ['ok', 'neu', 'warn', 'bad']);
  // 네 경계선의 모양(클래스)이 모두 같다
  const markTags = [...html.matchAll(/<span class="g-mark"[^>]*>/g)].map((m) => m[0].replace(/ data-k="\w+"| style="[^"]*"/g, ''));
  assert.deepEqual(new Set(markTags), new Set(['<span class="g-mark">']));
});

// ---- AC47(Q30): 눈금 글자 6등분 칸, 정렬 ----

test('AC47 EX24: 눈금 글자 6개는 6등분한 칸에 하나씩, "0%" 왼쪽 · "70%" 오른쪽 · 나머지 가운데', () => {
  const html = page(SAMPLE, 'POS-0084');
  const m = /<div class="g-labels" style="grid-template-columns:repeat\(6,minmax\(0,1fr\)\)">(.*?)<\/div>/.exec(html);
  assert.ok(m, '6등분 칸');
  const labels = [...(m[1] ?? '').matchAll(/<span>(.*?)<\/span>/g)].map((x) => x[1]);
  assert.deepEqual(labels, ['0%', 'Max 40%', 'Alert 1 45%', 'Alert 2 52%', 'LLTV 55%', '70%']);
  const css = readFileSync(new URL('../web/styles.css', import.meta.url), 'utf8');
  assert.match(css, /\.g-labels\{[^}]*display:grid[^}]*text-align:center[^}]*\}/);
  assert.match(css, /\.g-labels span:first-child\{text-align:left\}/);
  assert.match(css, /\.g-labels span:last-child\{text-align:right\}/);
});

// ---- AC55(Q31): Grade 배지 GT[Grade] ----

test('AC55 EX22 EX34: Overview LTV 칸의 Grade는 머리 Grade 배지와 같은 색조의 배지', () => {
  const cases: Array<[MData | typeof SAMPLE, string, string, string]> = [
    [SAMPLE, 'POS-0084', 'Caution', 'warn'],
    [SAMPLE, 'POS-0091', 'Liquidatable', 'bad'],
    [SAMPLE, 'POS-0102', 'Safe', 'ok'],
    [with84({ debt: 4099.44 }), 'POS-0084', 'Normal', 'neu'], // EX34
    [with84({ qty: 0 }), 'POS-0084', 'Liquidatable', 'bad'], // EX22
  ];
  for (const [d, id, grade, tone] of cases) {
    const html = page(d, id);
    const head = headBadges(html).find(([t]) => t === grade);
    assert.deepEqual(head, [grade, tone], `${id} 머리`);
    assert.match(kv(html, 'LTV'), new RegExp(`</b> <span class="badge ${tone}">${grade}</span>$`), `${id} LTV`);
  }
  assert.equal(kv(page(with84({ debt: 4099.44 }), 'POS-0084'), 'LTV'), '<b class="pos-ltv">45.0%</b> <span class="badge neu">Normal</span>');
  assert.equal(kv(page(with84({ qty: 0 }), 'POS-0084'), 'LTV'), '<b class="pos-ltv t-bad">—</b> <span class="badge bad">Liquidatable</span>');
});

// ---- AC57(Q26): 거절 사유는 포지션 없음 · 표시 조건 불일치 두 가지 ----

test('AC57: 거절은 포지션이 없거나 표시 조건이 맞지 않을 때만, 그 밖(posEvents 키 없음, 감사 기록 비어 있음)은 반영', () => {
  // posEvents 키도 없고 감사 기록도 비어 있어도 거절하지 않는다
  const s = stateWith((d) => {
    delete d.posEvents['POS-0066'];
  });
  assert.equal(s.data.audit.length, 0);
  assert.equal(applyResend(s, 'POS-0066', 'Other', NOW).ok, true);
  assert.equal(s.data.audit.length, 1);
  assert.equal((s.data.posEvents as Record<string, string[][]>)['POS-0066']?.length, 1);
  // 표시 조건 불일치: 거절, 아무것도 바뀌지 않음
  const s2 = stateWith((d) => {
    pos(d, 'POS-0066').status = 'Repaid';
  });
  const before = structuredClone(s2.data.posEvents);
  assert.deepEqual(applyResend(s2, 'POS-0066', 'Other', NOW), { ok: false });
  assert.deepEqual(s2.data.posEvents, before);
  assert.equal(s2.data.audit.length, 0);
  // 포지션 없음: 거절
  const s3 = stateWith((d) => {
    d.positions = d.positions.filter((x) => x.id !== 'POS-0066');
  });
  assert.deepEqual(applyResend(s3, 'POS-0066', 'Other', NOW), { ok: false });
  assert.equal(s3.data.audit.length, 0);
});

// ---- AC61(Q24): Repaid · Liquidated인데 debt > 0 ----

test('AC61 EX38: POS-0084 status Liquidated면 LTV 50.5%(기본 색조, Grade 배지 없음), 게이지 72.12%, 배너 · 버튼 없음', () => {
  const html = page(with84({ status: 'Liquidated' }), 'POS-0084');
  assert.deepEqual(headBadges(html), [['Liquidated', 'neu']]);
  assert.equal(bannerOf(html), null);
  assert.equal(hasResend(html), false);
  assert.equal(kv(html, 'LTV'), '<b class="pos-ltv">50.5%</b>');
  assert.equal(r2(nowPos(html) ?? NaN), 72.12);
  assert.match(html, /class="gauge"/);
});

test('AC61: status Repaid, debt > 0이어도 LTV를 계산해 보이고 게이지를 그린다', () => {
  const html = page(with84({ status: 'Repaid' }), 'POS-0084');
  assert.deepEqual(headBadges(html), [['Repaid', 'neu']]);
  assert.equal(kv(html, 'LTV'), '<b class="pos-ltv">50.5%</b>');
  assert.equal(r2(nowPos(html) ?? NaN), 72.12);
  assert.equal(posBannerText(pos(with84({ status: 'Repaid' }), 'POS-0084'), with84({ status: 'Repaid' }) as unknown as PosData), null);
});

// ---- AC62(Q27): 단계값 원값 표시 ----

test('AC62 EX40: max 1e-7이면 Max Borrow LTV "1e-7%", 눈금 "Max 1e-7%", 배너 복귀 문구 "Max Borrow LTV 1e-7%"', () => {
  const d = data();
  const c = d.collat.find((x) => x.a === 'ACRED');
  if (!c) throw new Error('ACRED');
  c.max = 1e-7;
  const html = page(d, 'POS-0084');
  assert.equal(kv(html, 'Max Borrow LTV'), '1e-7%');
  assert.match(html, /<span>Max 1e-7%<\/span>/);
  assert.match(bannerOf(html)?.text ?? '', / · To return to Max Borrow LTV 1e-7%: repay 4,604\.30 USDC or add /);
});

test('AC62: 단계값 · lltv는 반올림 · 쉼표 · 자릿수 맞춤 없이 String(값)으로 보인다', () => {
  const d = data();
  const c = d.collat.find((x) => x.a === 'ACRED');
  const m = d.markets.find((x) => x.id === pos(d, 'POS-0084').mkt);
  if (!c || !m) throw new Error('ACRED');
  c.a1 = 45.123456;
  c.a2 = 52.5;
  m.lltv = 55.05;
  const html = page(d, 'POS-0084');
  assert.equal(kv(html, 'Alert 1 / Alert 2'), '45.123456% / 52.5%');
  assert.equal(kv(html, 'LLTV'), '55.05%');
  assert.match(html, /<span>Alert 1 45\.123456%<\/span><span>Alert 2 52\.5%<\/span><span>LLTV 55\.05%<\/span>/);
});
