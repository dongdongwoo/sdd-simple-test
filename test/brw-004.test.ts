// BRW-004 Borrow › Position Detail 단위 테스트. 계산 함수, 화면 HTML 문자열, 재발송 기록을 검사한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { REASONS, SAMPLE } from '../web/data/sample.ts';
import type { AppState, RoleKey } from '../web/lib/state.ts';
import { createState, reasonText } from '../web/lib/state.ts';
import { alertLevel, applyResend, canResend, gradeOfPosition } from '../web/lib/borrow.ts';
import type { PosData } from '../web/lib/position.ts';
import { addCollateralToMax, eventText, gaugeLtvPos, gaugePos, positionOracleBadge, repayToMax } from '../web/lib/position.ts';
import { reasonModalBody } from '../web/views/components.ts';
import { resendDesc } from '../web/views/borrow.ts';
import { POS_HISTORY_COLUMNS, POS_IDS, POS_TABS, POS_TEXT, posBannerText, positionHtml } from '../web/views/position.ts';
import { resolveRoute } from '../web/lib/route.ts';

type Pos = (typeof SAMPLE.positions)[number];
type Mkt = (typeof SAMPLE.markets)[number];
type MData = Omit<typeof SAMPLE, 'positions' | 'markets' | 'posEvents' | 'price'> & {
  positions: Pos[];
  markets: Mkt[];
  posEvents: Record<string, string[][]>;
  price: Record<string, number>;
};

const unesc = (s: string): string =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = (s: string): string => unesc(s.replace(/<[^>]+>/g, ''));

function data(): MData {
  return structuredClone(SAMPLE) as unknown as MData;
}
function pos(d: { positions: Pos[] }, id: string): Pos {
  const p = d.positions.find((x) => x.id === id);
  if (!p) throw new Error(id);
  return p;
}
function with84(patch: Partial<Pos>, f?: (d: MData) => void): MData {
  const d = data();
  Object.assign(pos(d, 'POS-0084'), patch);
  f?.(d);
  return d;
}
const page = (d: PosData | MData, id: string, tab = 'Overview'): string => positionHtml({ data: d as PosData, id, tab });
const banner = (html: string): { tone: string; text: string } | null => {
  const m = /<div class="banner (\w+)">(.*?)<\/div>/.exec(html);
  return m ? { tone: m[1] ?? '', text: unesc(m[2] ?? '') } : null;
};
const badges = (html: string): Array<[string, string]> => {
  const head = /<div class="ph-title">(.*?)<\/div>/.exec(html)?.[1] ?? '';
  return [...head.matchAll(/<span class="badge (\w+)">(.*?)<\/span>/g)].map((m) => [unesc(m[2] ?? ''), m[1] ?? '']);
};
const sub = (html: string): string => text(/<div class="sub">(.*?)<\/div>/.exec(html)?.[1] ?? '');
const hasResend = (html: string): boolean => html.includes(`id="${POS_IDS.resend}"`);
function kv(html: string, label: string): string {
  const m = new RegExp(`<span class="k">${label}</span><span class="v">(.*?)</span></div>`).exec(html);
  if (!m) throw new Error(`${label} 행이 없다`);
  return m[1] ?? '';
}
const kvLabels = (html: string): string[] => [...html.matchAll(/<span class="k">(.*?)<\/span>/g)].map((m) => unesc(m[1] ?? ''));
const rows = (html: string): string[][] =>
  [...(/<tbody>(.*?)<\/tbody>/.exec(html)?.[1] ?? '').matchAll(/<tr>(.*?)<\/tr>/g)].map((r) => [...(r[1] ?? '').matchAll(/<td[^>]*>(.*?)<\/td>/g)].map((c) => c[1] ?? ''));
function marks(html: string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const m of html.matchAll(/<span class="g-mark" data-k="(\w+)" style="left:([\d.e-]+)%"><\/span>/g)) out[m[1] ?? ''] = Number(m[2]);
  const now = /<i class="g-now" style="left:([\d.e-]+)%"><\/i>/.exec(html);
  if (now) out['now'] = Number(now[1]);
  return out;
}
const r2 = (n: number | undefined): number => Math.round((n ?? NaN) * 100) / 100;

function stateWith(role: RoleKey = 'ops', f?: (d: MData) => void): AppState {
  const s = createState();
  s.role = role;
  f?.(s.data as unknown as MData);
  return s;
}
const NOW = Date.parse('2030-01-01T00:23:00Z'); // 한 시간 미만 경과분 23분 → "11-17 08:23"

// ---- R1 머리 ----

test('AC1 AC2 AC3 EX1: POS-0084 제목 "POS-0084", 배지 Active(ok), Caution(warn), Hold 없음', () => {
  const html = page(SAMPLE, 'POS-0084');
  assert.match(html, /<h1[^>]*>POS-0084<\/h1>/);
  assert.deepEqual(badges(html), [
    ['Active', 'ok'],
    ['Caution', 'warn'],
  ]);
});

test('AC2 AC3 EX8: POS-0091 배지 Active, Liquidatable(bad), Hold(bad)', () => {
  assert.deepEqual(badges(page(SAMPLE, 'POS-0091')), [
    ['Active', 'ok'],
    ['Liquidatable', 'bad'],
    ['Hold', 'bad'],
  ]);
});

test('AC1 AC2 EX11: POS-0070(Repaid) 배지는 Repaid(neu)만', () => {
  assert.deepEqual(badges(page(SAMPLE, 'POS-0070')), [['Repaid', 'neu']]);
});

test('AC2: Grade 배지 색조는 GT[Grade] (Safe ok, Normal neu)', () => {
  assert.deepEqual(badges(page(SAMPLE, 'POS-0102'))[1], ['Safe', 'ok']);
  assert.deepEqual(badges(page(with84({ debt: 4100.352 }), 'POS-0084'))[1], ['Normal', 'neu']);
});

test('AC1: Active가 아닌 status는 neu(Liquidated)', () => {
  assert.deepEqual(badges(page(with84({ status: 'Liquidated' }), 'POS-0084')), [['Liquidated', 'neu']]);
});

test('AC4 AC5 EX2 EX14: 머리 줄 형식', () => {
  assert.equal(sub(page(SAMPLE, 'POS-0084')), 'INV-0176 · Investor A · ACRED · matures 2026-12-09 (D-22) · opened 2026-10-30 14:02');
  assert.equal(sub(page(SAMPLE, 'POS-0061')), 'INV-0150 · Investor E · ACRED · matures 2026-11-20 (D-3) · opened 2026-10-02 09:30');
});

test('AC5 EX15: today 2026-11-21T08:00Z면 POS-0061 "(D+1)", Grade Liquidatable', () => {
  const d = data();
  d.today = '2026-11-21T08:00:00.000Z';
  const html = page(d, 'POS-0061');
  assert.match(sub(html), /\(D\+1\)/);
  assert.deepEqual(badges(html)[1], ['Liquidatable', 'bad']);
});

test('AC5 EX35: 만기일 당일(2026-11-20T08:00Z) "(D-0)", Grade Liquidatable, 배너 bad', () => {
  const d = data();
  d.today = '2026-11-20T08:00:00.000Z';
  const html = page(d, 'POS-0061');
  assert.match(sub(html), /\(D-0\)/);
  assert.deepEqual(badges(html)[1], ['Liquidatable', 'bad']);
  assert.equal(banner(html)?.tone, 'bad');
  // 같은 날 00:00과 23:59도 D-0
  for (const t of ['2026-11-20T00:00:00.000Z', '2026-11-20T23:59:00.000Z']) {
    d.today = t;
    assert.match(sub(page(d, 'POS-0061')), /\(D-0\)/, t);
  }
  d.today = '2026-11-19T23:59:00.000Z';
  assert.match(sub(page(d, 'POS-0061')), /\(D-1\)/);
});

test('AC6 AC40: ← Positions 버튼은 id pos-back, 동작 pos-back', () => {
  const html = page(SAMPLE, 'POS-0084');
  assert.match(html, /<button type="button" class="back" id="pos-back" data-action="pos-back">← Positions<\/button>/);
});

// ---- R2 [Resend notice] 표시 ----

test('AC7 EX9: notice null이면 버튼 없음', () => {
  assert.equal(hasResend(page(SAMPLE, 'POS-0102')), false);
  assert.equal(hasResend(page(SAMPLE, 'POS-0110')), false);
});

test('AC8 EX11: Active가 아니거나 debt ≤ 0이면 버튼 없음', () => {
  assert.equal(hasResend(page(SAMPLE, 'POS-0070')), false);
  assert.equal(hasResend(page(with84({ status: 'Repaid' }), 'POS-0084')), false);
  assert.equal(hasResend(page(with84({ debt: 0 }), 'POS-0084')), false);
});

test('AC9 AC12 EX10: 만기 알림(D-7, ok 거짓)이면 버튼을 보인다', () => {
  assert.equal(hasResend(page(SAMPLE, 'POS-0066')), true);
  assert.equal(hasResend(page(SAMPLE, 'POS-0061')), true);
});

test('AC10 EX6 EX8: Alert 알림은 alv ≥ k이면 보인다', () => {
  assert.equal(hasResend(page(SAMPLE, 'POS-0084')), true);
  assert.equal(hasResend(page(SAMPLE, 'POS-0091')), true);
});

test('AC10 EX16: POS-0091, ACRED 가격 10이면 LTV 51.9%, Caution, 버튼 없음', () => {
  const d = data();
  d.price['ACRED'] = 10;
  const html = page(d, 'POS-0091');
  assert.equal(hasResend(html), false);
  assert.match(banner(html)?.text ?? '', /^Caution · LTV 51\.9% /);
});

test('AC10 AC17 EX17: POS-0084, ACRED 가격 12면 LTV 38.4%, Safe, 버튼 없음, 복귀 문구 없음', () => {
  const d = data();
  d.price['ACRED'] = 12;
  const html = page(d, 'POS-0084');
  assert.equal(hasResend(html), false);
  const b = banner(html)?.text ?? '';
  assert.match(b, /^Safe · LTV 38\.4% /);
  assert.equal(b.includes('To return'), false);
});

test('AC10 EX21: notice.t "Alert 3"이면 버튼 없음(k 3)', () => {
  const d = data();
  const p = pos(d, 'POS-0084');
  if (p.notice) p.notice.t = 'Alert 3';
  assert.equal(hasResend(page(d, 'POS-0084')), false);
  // 담보 평가액 0(alv 2)이어도 k 3이면 없다
  pos(d, 'POS-0084').qty = 0;
  assert.equal(hasResend(page(d, 'POS-0084')), false);
});

test('AC11: notice.t Liquidatable은 현재 Grade가 Liquidatable일 때만 보인다', () => {
  const d = data();
  const p = pos(d, 'POS-0091');
  if (p.notice) p.notice.t = 'Liquidatable';
  assert.equal(hasResend(page(d, 'POS-0091')), true);
  const q = pos(d, 'POS-0084');
  if (q.notice) q.notice.t = 'Liquidatable';
  assert.equal(hasResend(page(d, 'POS-0084')), false);
});

test('AC12: notice.ok 값을 바꿔도 버튼 표시가 같다', () => {
  for (const id of ['POS-0084', 'POS-0091', 'POS-0066', 'POS-0061']) {
    const a = data();
    const b = data();
    const pa = pos(a, id);
    const pb = pos(b, id);
    if (pa.notice) pa.notice.ok = true;
    if (pb.notice) pb.notice.ok = false;
    assert.equal(hasResend(page(a, id)), hasResend(page(b, id)), id);
  }
});

// ---- R3 배너 ----

test('AC13: Grade가 없으면 배너 없음, 있으면 탭 앞에 배너', () => {
  assert.equal(banner(page(SAMPLE, 'POS-0070')), null);
  const html = page(SAMPLE, 'POS-0084');
  assert.ok(html.indexOf('class="banner') < html.indexOf('role="tablist"'));
  assert.ok(html.indexOf('</header>') < html.indexOf('class="banner'));
});

test('AC14 AC15 AC16 AC17 EX3: POS-0084 배너', () => {
  assert.deepEqual(banner(page(SAMPLE, 'POS-0084')), {
    tone: 'warn',
    text: 'Caution · LTV 50.5% · Last notice Alert 1 · 11-15 09:12 · sent · Liquidation price 8.371 USD (-8.2%) · To return to Max Borrow LTV 40%: repay 956.30 USDC or add 263 ACRED',
  });
});

test('AC14~AC17 EX8: POS-0091 배너(bad)', () => {
  assert.deepEqual(banner(page(SAMPLE, 'POS-0091')), {
    tone: 'bad',
    text: 'Liquidatable · LTV 56.9% · Last notice Alert 2 · 11-16 18:02 · sent · Liquidation price 9.441 USD (3.5%) · To return to Max Borrow LTV 40%: repay 803.04 USDC or add 221 ACRED',
  });
});

test('AC14 AC15 AC16 AC17 EX9: POS-0102 배너(neu), notice 없음 "—", 복귀 문구 없음', () => {
  assert.deepEqual(banner(page(SAMPLE, 'POS-0102')), { tone: 'neu', text: 'Safe · LTV 36.5% · Last notice — · Liquidation price 6.061 USD (-33.5%)' });
});

test('AC15 EX10: ok 거짓이면 failed', () => {
  assert.equal(
    banner(page(SAMPLE, 'POS-0066'))?.text,
    'Caution · LTV 51.9% · Last notice D-7 · 11-13 10:00 · failed · Liquidation price 8.599 USD (-5.7%) · To return to Max Borrow LTV 40%: repay 756.90 USDC or add 208 ACRED',
  );
});

test('AC15~AC17 EX14: POS-0061 배너', () => {
  assert.equal(
    banner(page(SAMPLE, 'POS-0061'))?.text,
    'Caution · LTV 50.8% · Last notice D-7 · 11-13 10:00 · sent · Liquidation price 8.420 USD (-7.7%) · To return to Max Borrow LTV 40%: repay 2,555.20 USDC or add 701 ACRED',
  );
});

test('AC23 EX12: POS-0110 배너 "Safe · LTV 39.1% · …"', () => {
  assert.match(banner(page(SAMPLE, 'POS-0110'))?.text ?? '', /^Safe · LTV 39\.1% · /);
});

test('AC14: Normal 배너는 neu', () => {
  assert.equal(banner(page(with84({ debt: 4100.352 }), 'POS-0084'))?.tone, 'neu');
});

test('AC10 AC16 AC17 AC48 EX26: qty 35, debt 143.64(LTV 정확히 45%)', () => {
  const html = page(with84({ qty: 35, debt: 143.64 }), 'POS-0084');
  assert.equal(hasResend(html), true);
  assert.deepEqual(badges(html)[1], ['Caution', 'warn']);
  assert.deepEqual(banner(html), {
    tone: 'warn',
    text: 'Caution · LTV 45.0% · Last notice Alert 1 · 11-15 09:12 · sent · Liquidation price 7.462 USD (-18.2%) · To return to Max Borrow LTV 40%: repay 15.96 USDC or add 5 ACRED',
  });
});

test('AC10 AC17 AC48 EX27: qty 25, debt 91.2(정확히 Max) Safe, 복귀 문구 없음, 버튼 없음', () => {
  const html = page(with84({ qty: 25, debt: 91.2 }), 'POS-0084');
  assert.deepEqual(badges(html)[1], ['Safe', 'ok']);
  assert.deepEqual(banner(html), { tone: 'neu', text: 'Safe · LTV 40.0% · Last notice Alert 1 · 11-15 09:12 · sent · Liquidation price 6.633 USD (-27.3%)' });
  assert.equal(hasResend(html), false);
});

test('AC16 AC17 AC48 AC49 EX28: debt 5014.9, 청산가 대비 −0.02%는 "0.0%", Grade Caution', () => {
  const html = page(with84({ debt: 5014.9 }), 'POS-0084');
  assert.deepEqual(banner(html), {
    tone: 'warn',
    text: 'Caution · LTV 55.0% · Last notice Alert 1 · 11-15 09:12 · sent · Liquidation price 9.118 USD (0.0%) · To return to Max Borrow LTV 40%: repay 1,366.90 USDC or add 375 ACRED',
  });
  assert.equal(hasResend(html), true);
});

test('AC10 AC17 AC48 EX29: debt 4100.352(LTV 44.96%) Normal, "45.0%", 버튼 없음, add 124', () => {
  const html = page(with84({ debt: 4100.352 }), 'POS-0084');
  assert.deepEqual(banner(html), {
    tone: 'neu',
    text: 'Normal · LTV 45.0% · Last notice Alert 1 · 11-15 09:12 · sent · Liquidation price 7.455 USD (-18.3%) · To return to Max Borrow LTV 40%: repay 452.35 USDC or add 124 ACRED',
  });
  assert.equal(hasResend(html), false);
});

test('AC10 AC48 AC49 EX34: debt 4099.44(LTV 정확히 44.95%) "45.0%", Normal, 버튼 없음', () => {
  const html = page(with84({ debt: 4099.44 }), 'POS-0084');
  assert.deepEqual(banner(html), {
    tone: 'neu',
    text: 'Normal · LTV 45.0% · Last notice Alert 1 · 11-15 09:12 · sent · Liquidation price 7.454 USD (-18.3%) · To return to Max Borrow LTV 40%: repay 451.44 USDC or add 124 ACRED',
  });
  assert.match(kv(html, 'LTV'), /45\.0%/);
  assert.match(text(kv(html, 'LTV')), /Normal/);
  assert.equal(hasResend(html), false);
});

test('AC17: 상환액이 표시상 "0.00"(0.004)이면 복귀 문구 없음, "0.01"이면 있음', () => {
  // debt − 0.4 × qty × 9.12: qty 25 → 91.2. debt 91.204 → 상환액 0.004 → "0.00"
  assert.equal((banner(page(with84({ qty: 25, debt: 91.204 }), 'POS-0084'))?.text ?? '').includes('To return'), false);
  const b = banner(page(with84({ qty: 25, debt: 91.205 }), 'POS-0084'))?.text ?? '';
  assert.match(b, /repay 0\.01 USDC or add 1 ACRED$/);
});

test('AC17 AC48: repayToMax, addCollateralToMax 정확한 값', () => {
  const d = data();
  const p = pos(d, 'POS-0084');
  const r = repayToMax(p, d);
  assert.equal(r.n * 100n, 95630n * r.d);
  assert.equal(addCollateralToMax(p, d), 263n);
  p.debt = 91.2;
  p.qty = 25;
  assert.equal(repayToMax(p, d).n, 0n);
  assert.equal(addCollateralToMax(p, d), 0n);
  p.debt = 4100.352;
  p.qty = 1000;
  assert.equal(addCollateralToMax(p, d), 124n);
  d.price['ACRED'] = 0;
  assert.equal(addCollateralToMax(p, d), null);
});

// ---- AC45 평가액 0 ----

test('AC10 AC45 AC55 EX22: qty 0', () => {
  const html = page(with84({ qty: 0 }), 'POS-0084');
  assert.deepEqual(badges(html), [
    ['Active', 'ok'],
    ['Liquidatable', 'bad'],
  ]);
  assert.deepEqual(banner(html), {
    tone: 'bad',
    text: 'Liquidatable · LTV — · Last notice Alert 1 · 11-15 09:12 · sent · Liquidation price — · To return to Max Borrow LTV 40%: repay 4,604.30 USDC or add 1,263 ACRED',
  });
  assert.equal(text(kv(html, 'Collateral')), '0 ACRED · 0.00 USD');
  assert.equal(text(kv(html, 'LTV')), '— Liquidatable');
  assert.equal(html.includes('class="gauge"'), false);
  assert.equal(hasResend(html), true);
});

test('AC45 EX23: ACRED 가격 0', () => {
  const d = data();
  d.price['ACRED'] = 0;
  const html = page(d, 'POS-0084');
  assert.equal(text(kv(html, 'Oracle price')), '0.000 USD');
  assert.equal(text(kv(html, 'Collateral')), '1,000 ACRED · 0.00 USD');
  assert.match(text(kv(html, 'LTV')), /^— Liquidatable$/);
  assert.deepEqual(badges(html)[1], ['Liquidatable', 'bad']);
  assert.equal(html.includes('class="gauge"'), false);
  assert.deepEqual(banner(html), { tone: 'bad', text: 'Liquidatable · LTV — · Last notice Alert 1 · 11-15 09:12 · sent · Liquidation price —' });
  assert.equal(hasResend(html), true);
});

test('AC10 AC45: 평가액 0이면 alv 2라 Alert 2 알림도 보인다', () => {
  const d = with84({ qty: 0 });
  const p = pos(d, 'POS-0084');
  if (p.notice) p.notice.t = 'Alert 2';
  assert.equal(alertLevel(p, d), 2);
  assert.equal(hasResend(page(d, 'POS-0084')), true);
});

// ---- R4 탭 ----

test('AC18 AC40: 탭 Overview, History 순서, id, 기본은 Overview', () => {
  const html = page(SAMPLE, 'POS-0084');
  const tabs = [...html.matchAll(/<button type="button" class="tab" role="tab" id="([^"]+)" data-tab="([^"]+)" aria-selected="(\w+)">/g)].map((m) => [m[1], m[2], m[3]]);
  assert.deepEqual(tabs, [
    ['pos-tab-overview', 'Overview', 'true'],
    ['pos-tab-history', 'History', 'false'],
  ]);
  assert.deepEqual(POS_TABS, ['Overview', 'History']);
  assert.match(html, /<h2>Position<\/h2>/);
  const h = page(SAMPLE, 'POS-0084', 'History');
  assert.match(h, /id="pos-tab-history" data-tab="History" aria-selected="true"/);
  assert.match(h, /<h2>History<\/h2>/);
  assert.equal(h.includes('<h2>Position</h2>'), false);
});

test('AC18 AC50 EX32: 주소 탭 값이 Overview·History와 정확히 같지 않으면 Overview로 고친다', () => {
  for (const [hash, tab, want] of [
    ['#/position/POS-0084?tab=history', 'Overview', '#/position/POS-0084?tab=Overview'],
    ['#/position/POS-0084?tab=Orders', 'Overview', '#/position/POS-0084?tab=Overview'],
    ['#/position/POS-0084?tab=History', 'History', '#/position/POS-0084?tab=History'],
    ['#/position/POS-0084', 'Overview', '#/position/POS-0084'],
  ] as const) {
    const r = resolveRoute(hash, 'ops', createState().data, () => POS_TABS);
    assert.equal(r.tab, tab, hash);
    assert.equal(r.hash, want, hash);
  }
});

test('AC19: 탭을 바꿔도 머리와 배너는 같다', () => {
  const a = page(SAMPLE, 'POS-0084', 'Overview');
  const b = page(SAMPLE, 'POS-0084', 'History');
  const cut = (s: string): string => s.slice(0, s.indexOf('<div class="tabs"'));
  assert.equal(cut(a), cut(b));
});

// ---- R5 Overview ----

test('AC20 AC22 AC23 EX4: POS-0084 Position 카드', () => {
  const html = page(SAMPLE, 'POS-0084');
  assert.deepEqual(kvLabels(html), ['Collateral', 'Oracle price', 'Debt at maturity', 'Rate', 'LTV', 'Max Borrow LTV', 'Alert 1 / Alert 2', 'LLTV']);
  assert.equal(text(kv(html, 'Collateral')), '1,000 ACRED · 9,120.00 USD');
  assert.equal(kv(html, 'Oracle price'), '9.120 USD');
  assert.equal(text(kv(html, 'Debt at maturity')), '4,604.30 USDC');
  assert.equal(text(kv(html, 'Rate')), '9.4% fixed');
  assert.match(kv(html, 'LTV'), /<b class="pos-ltv t-warn">50\.5%<\/b>/);
  assert.equal(text(kv(html, 'Max Borrow LTV')), '40%');
  assert.equal(text(kv(html, 'Alert 1 / Alert 2')), '45% / 52%');
  assert.equal(text(kv(html, 'LLTV')), '55%');
});

test('AC20 AC21 EX11: POS-0070 카드', () => {
  const html = page(SAMPLE, 'POS-0070');
  assert.equal(text(kv(html, 'Collateral')), '0 ACRED · 0.00 USD');
  assert.equal(text(kv(html, 'Debt at maturity')), '0.00 USDC');
  assert.equal(text(kv(html, 'Rate')), '9.1% fixed');
  assert.equal(text(kv(html, 'LTV')), '—');
  assert.equal(html.includes('class="gauge"'), false);
});

test('AC21: rate 없음 또는 0이면 "—"', () => {
  assert.equal(text(kv(page(with84({ rate: 0 }), 'POS-0084'), 'Rate')), '—');
  const d = data();
  delete (pos(d, 'POS-0084') as { rate?: number }).rate;
  assert.equal(text(kv(page(d, 'POS-0084'), 'Rate')), '—');
});

test('AC22 AC55: LTV 색조와 Grade 글자', () => {
  assert.match(kv(page(SAMPLE, 'POS-0091'), 'LTV'), /<b class="pos-ltv t-bad">56\.9%<\/b> <span class="badge bad">Liquidatable<\/span>/);
  assert.match(kv(page(SAMPLE, 'POS-0084'), 'LTV'), /<b class="pos-ltv t-warn">50\.5%<\/b> <span class="badge warn">Caution<\/span>/);
  assert.match(kv(page(SAMPLE, 'POS-0102'), 'LTV'), /<b class="pos-ltv">36\.5%<\/b> <span class="badge ok">Safe<\/span>/);
  assert.match(kv(page(with84({ debt: 4100.352 }), 'POS-0084'), 'LTV'), /<b class="pos-ltv">45\.0%<\/b> <span class="badge neu">Normal<\/span>/);
  assert.equal(kv(page(SAMPLE, 'POS-0070'), 'LTV'), '<b class="pos-ltv">—</b>');
});

test('AC23 EX12 EX13: 오라클 배지', () => {
  assert.equal(kv(page(SAMPLE, 'POS-0110'), 'Oracle price'), '230.000 USD <span class="badge bad">Paused · corporate action</span>');
  assert.equal(kv(page(SAMPLE, 'POS-0077'), 'Oracle price'), '1.000 USD <span class="badge warn">Delayed</span>');
});

test('AC23: 24/5 장외 배지, 지연 배지는 장외면 세지 않는다', () => {
  const d = data();
  d.oraclePaused = { ...d.oraclePaused, tAAPL: false };
  assert.deepEqual(positionOracleBadge('tAAPL', d), { text: 'Market closed · last price', tone: 'neu' });
  d.equityOpen = true;
  assert.deepEqual(positionOracleBadge('tAAPL', d), { text: 'Delayed', tone: 'warn' });
  d.oracleDelay = { ...d.oracleDelay, tAAPL: false };
  assert.equal(positionOracleBadge('tAAPL', d), null);
  assert.equal(positionOracleBadge('ACRED', d), null);
  assert.match(kv(page(d, 'POS-0110'), 'Oracle price'), /^230\.000 USD$/);
});

test('AC41: 오라클 상태와 무관하게 저장 가격으로 계산', () => {
  const a = data();
  const b = data();
  b.oraclePaused = { ...b.oraclePaused, ACRED: true };
  b.oracleDelay = { ...b.oracleDelay, ACRED: true };
  for (const id of ['POS-0084', 'POS-0091', 'POS-0061']) {
    assert.equal(banner(page(a, id))?.text, banner(page(b, id))?.text, id);
    assert.equal(hasResend(page(a, id)), hasResend(page(b, id)), id);
    assert.equal(gradeOfPosition(pos(a, id), a), gradeOfPosition(pos(b, id), b), id);
  }
  assert.match(kv(page(b, 'POS-0084'), 'Oracle price'), /Paused · corporate action/);
});

// ---- R7 게이지 ----

test('AC24 AC25 EX5: POS-0084 게이지 위치와 눈금 글자', () => {
  const m = marks(page(SAMPLE, 'POS-0084'));
  assert.deepEqual([r2(m['max']), r2(m['a1']), r2(m['a2']), r2(m['lltv']), r2(m['now'])], [57.14, 64.29, 74.29, 78.57, 72.12]);
  const labels = [...(/<div class="g-labels"[^>]*>(.*?)<\/div>/.exec(page(SAMPLE, 'POS-0084'))?.[1] ?? '').matchAll(/<span>(.*?)<\/span>/g)].map((x) => x[1]);
  assert.deepEqual(labels, ['0%', 'Max 40%', 'Alert 1 45%', 'Alert 2 52%', 'LLTV 55%', '70%']);
});

test('AC24 EX18: ACRED 가격 6이면 LTV 76.7%, Liquidatable, 현재 LTV 위치 100%', () => {
  const d = data();
  d.price['ACRED'] = 6;
  const html = page(d, 'POS-0084');
  assert.match(banner(html)?.text ?? '', /^Liquidatable · LTV 76\.7% /);
  assert.equal(marks(html)['now'], 100);
});

test('AC24 AC25 AC46 EX25: lltv 75면 LLTV 경계 100%, 눈금 글자 "LLTV 75%"', () => {
  const d = data();
  const m = d.markets.find((x) => x.id === 'MKT-1209');
  if (m) m.lltv = 75;
  const html = page(d, 'POS-0084');
  assert.equal(marks(html)['lltv'], 100);
  assert.match(html, /<span>LLTV 75%<\/span>/);
  assert.match(html, /<span class="g-seg bad" style="left:100%;width:0%"><\/span>/);
});

test('AC24: 위치는 반올림하지 않는다', () => {
  assert.equal(gaugePos(40), (40 / 70) * 100);
  assert.equal(gaugePos(80), 100);
  assert.equal(gaugeLtvPos({ n: 70n, d: 1n }), 100);
  assert.equal(gaugeLtvPos({ n: 35n, d: 1n }), 50);
  assert.ok(Math.abs(gaugeLtvPos({ n: 4604300n, d: 91200n }) - (4604300 / 91200 / 70) * 100) < 1e-9);
});

test('AC46 AC47 EX24: 구간 색, Alert 2 경계선, 세로 막대 하나, 수치 글자 없음, 눈금 글자는 고르게', () => {
  const html = page(SAMPLE, 'POS-0084');
  const segs = [...html.matchAll(/<span class="g-seg (\w+)" style="left:([\d.]+)%;width:([\d.]+)%"><\/span>/g)].map((m) => [m[1], r2(Number(m[2])), r2(Number(m[2]) + Number(m[3]))]);
  assert.deepEqual(segs, [
    ['ok', 0, 57.14],
    ['neu', 57.14, 64.29],
    ['warn', 64.29, 78.57],
    ['bad', 78.57, 100],
  ]);
  assert.equal(r2(marks(html)['a2']), 74.29);
  assert.equal((html.match(/class="g-now"/g) ?? []).length, 1);
  assert.match(html, /<i class="g-now" style="left:[\d.]+%"><\/i>/);
  assert.match(html, /<div class="g-labels" style="grid-template-columns:repeat\(6,minmax\(0,1fr\)\)">/);
});

// ---- R8 History ----

test('AC26 AC27 EX7: POS-0084 History 3행', () => {
  const html = page(SAMPLE, 'POS-0084', 'History');
  assert.deepEqual(
    [...html.matchAll(/<th>(.*?)<\/th>/g)].map((m) => m[1]),
    ['Time', 'Source', 'Event', 'Detail'],
  );
  assert.deepEqual(POS_HISTORY_COLUMNS, ['Time', 'Source', 'Event', 'Detail']);
  const r = rows(html);
  assert.equal(r.length, 3);
  assert.deepEqual(r[0]?.map(text), ['11-15 09:12', 'Notice', '1st alert sent · Alert 1 (email)', 'LTV 45.6% reached Alert 1 45% · Grade Normal → Caution']);
  assert.deepEqual(r[1]?.slice(0, 3).map(text), ['11-02 16:40', 'On-chain', 'Liquidation · before maturity · partial']);
  assert.equal(r[2]?.[2], 'Supply collateral + Take <span class="badge info">Multicall · 1 tx</span>');
});

test('AC26 AC27 EX11: POS-0070 History 3행', () => {
  const r = rows(page(SAMPLE, 'POS-0070', 'History'));
  assert.deepEqual(
    r.map((x) => x[2]),
    ['Withdraw collateral', 'Repay (full)', 'Supply collateral + Take <span class="badge info">Multicall · 1 tx</span>'],
  );
});

test('AC27: multicall 변형', () => {
  assert.deepEqual(eventText('A · multicall · multicall'), { text: 'A · multicall', multicall: true });
  assert.deepEqual(eventText('A multicall'), { text: 'A multicall', multicall: true });
  assert.deepEqual(eventText('A · Multicall'), { text: 'A · Multicall', multicall: false });
  assert.deepEqual(eventText('A'), { text: 'A', multicall: false });
});

test('AC26: Detail 칸은 상세 문자열 그대로, 저장 순서대로', () => {
  const d = data();
  d.posEvents['POS-0084'] = [
    ['a', 'b', 'c', 'Take 1,000 USDC · fee 5 USDC · net 995 USDC'],
    ['x', 'y', 'z', 'w'],
  ];
  const r = rows(page(d, 'POS-0084', 'History'));
  assert.deepEqual(r.map((x) => x.map(text)), [
    ['a', 'b', 'c', 'Take 1,000 USDC · fee 5 USDC · net 995 USDC'],
    ['x', 'y', 'z', 'w'],
  ]);
});

test('AC28: posEvents 키가 없거나 빈 목록이면 "No events"', () => {
  const d = data();
  delete d.posEvents['POS-0084'];
  assert.match(page(d, 'POS-0084', 'History'), /<td colspan="4" class="empty">No events<\/td>/);
  d.posEvents['POS-0084'] = [];
  assert.match(page(d, 'POS-0084', 'History'), /No events/);
});

test('AC60: History 표는 .table-wrap 안, Detail 칸은 c-detail', () => {
  const html = page(SAMPLE, 'POS-0084', 'History');
  assert.match(html, /<section class="card pos-card pos-history"><h2>History<\/h2><div class="table-wrap"><table>/);
  assert.equal((html.match(/<td class="c-detail">/g) ?? []).length, 3);
});

// ---- AC29 이스케이프 ----

test('AC29: 데이터 값의 HTML 특수 문자는 글자 그대로', () => {
  const evil = '<b>&"x\'';
  const d = data();
  const p = pos(d, 'POS-0084');
  p.inv = evil;
  p.name = evil;
  p.opened = evil;
  if (p.notice) {
    p.notice.t = `Alert 1${evil}`;
    p.notice.at = evil;
  }
  d.posEvents['POS-0084'] = [[evil, evil, `${evil} · multicall`, evil]];
  for (const tab of ['Overview', 'History']) {
    const html = page(d, 'POS-0084', tab);
    assert.equal(html.includes('<b>&'), false, tab);
    assert.ok(html.includes('&lt;b&gt;&amp;&quot;x&#39;'), tab);
  }
  assert.ok(reasonModalBody(resendDesc(p)).includes('&lt;b&gt;&amp;&quot;x&#39;'));
});

test('AC29 AC56: 없는 ID도 이스케이프해 not found 안내', () => {
  const html = page(SAMPLE, '<x>&');
  assert.equal(text(html).includes('Position <x>& not found'), true);
  assert.equal(html.includes('<x>'), false);
});

// ---- R9 재발송 ----

test('AC30 EX19: 모달 안내 문구', () => {
  assert.equal(resendDesc(pos(data(), 'POS-0066')), 'Resend the last notice (D-7) to INV-0201.');
  assert.equal(POS_TEXT.modalTitle, 'Resend notice');
});

test('AC31: Reason code 선택지는 REASONS, 첫 항목 선택, Memo는 rmemo에 maxlength 없음', () => {
  const body = reasonModalBody(resendDesc(pos(data(), 'POS-0066')));
  assert.deepEqual([...body.matchAll(/<option value="([^"]+)"/g)].map((m) => m[1]), REASONS);
  assert.match(body, /<option value="Protocol incident" selected>/);
  assert.match(body, /<input type="text" id="rmemo"[^>]*>/);
  assert.equal(/maxlength/.test(body), false);
});

test('AC32 EX20 EX30: 사유 문자열', () => {
  assert.equal(reasonText('Protocol incident', ''), 'Protocol incident');
  assert.equal(reasonText('Other', 'Customer asked'), 'Other · Customer asked');
  assert.equal(reasonText('Other', '  Customer asked  '), 'Other · Customer asked');
  assert.equal(reasonText('Other', '   '), 'Other');
  assert.equal(reasonText('Other', ' a  b '), 'Other · a  b');
});

test('AC33 AC34 AC35 AC36 EX19: POS-0066 재발송', () => {
  const s = stateWith();
  const r = applyResend(s, 'POS-0066', 'Protocol incident', NOW);
  assert.deepEqual(r, { ok: true, at: '11-17 08:23' });
  const p = pos(s.data as unknown as MData, 'POS-0066');
  assert.deepEqual(p.notice, { t: 'D-7', at: '11-17 08:23', ok: true });
  const html = page(s.data as unknown as MData, 'POS-0066', 'History');
  assert.match(banner(html)?.text ?? '', /Last notice D-7 · 11-17 08:23 · sent/);
  assert.deepEqual(rows(html)[0]?.map(text), ['11-17 08:23', 'Admin', 'Notice resent', 'Protocol incident']);
  assert.equal(s.data.audit.length, 1);
  assert.equal(s.data.audit[0]?.action, 'Resend notice');
  assert.equal(s.data.audit[0]?.target, 'POS-0066');
  assert.equal(s.data.audit[0]?.reason, 'Protocol incident');
  assert.equal(POS_TEXT.done, 'Notice resent');
  // 버튼은 다시 판정(D-7은 여전히 보임)
  assert.equal(hasResend(html), true);
});

test('AC32~AC36 EX20: POS-0084 Other · Customer asked, History 4행, notice.t 그대로', () => {
  const s = stateWith();
  applyResend(s, 'POS-0084', reasonText('Other', 'Customer asked'), NOW);
  const d = s.data as unknown as MData;
  const r = rows(page(d, 'POS-0084', 'History'));
  assert.equal(r.length, 4);
  assert.deepEqual(r[0]?.map(text), ['11-17 08:23', 'Admin', 'Notice resent', 'Other · Customer asked']);
  assert.equal(pos(d, 'POS-0084').notice?.t, 'Alert 1');
});

test('AC38 AC44: 적용 한 번당 한 건, 두 번 적용하면 두 건', () => {
  const s = stateWith();
  applyResend(s, 'POS-0084', 'A', NOW);
  applyResend(s, 'POS-0084', 'B', NOW);
  assert.equal((s.data.posEvents as Record<string, string[][]>)['POS-0084']?.length, 5);
  assert.equal(s.data.audit.length, 2);
});

test('AC42: ops, appr, co 모두 버튼이 보이고 실행된다', () => {
  for (const role of ['ops', 'appr', 'co'] as const) {
    const s = stateWith(role);
    assert.equal(hasResend(page(s.data as unknown as MData, 'POS-0084')), true, role);
    assert.equal(applyResend(s, 'POS-0084', 'Other', NOW).ok, true, role);
    assert.equal(s.data.audit.length, 1, role);
  }
});

test('AC43 EX31: 실행 순간 조건이 깨지면 아무것도 바꾸지 않는다', () => {
  const s = stateWith();
  const d = s.data as unknown as MData;
  const before = structuredClone({ n: pos(d, 'POS-0066').notice, e: d.posEvents['POS-0066'] });
  pos(d, 'POS-0066').debt = 0;
  assert.deepEqual(applyResend(s, 'POS-0066', 'Other', NOW), { ok: false });
  assert.deepEqual({ n: pos(d, 'POS-0066').notice, e: d.posEvents['POS-0066'] }, before);
  assert.equal(s.data.audit.length, 0);
  assert.equal(POS_TEXT.stale, 'Changed by another action. Try again.');
  // 포지션이 없어진 경우
  d.positions = d.positions.filter((x) => x.id !== 'POS-0084');
  assert.deepEqual(applyResend(s, 'POS-0084', 'Other', NOW), { ok: false });
  assert.equal(s.data.audit.length, 0);
});

test('AC57 EX36: posEvents에 키가 없어도 새 목록을 만들어 기록', () => {
  const s = stateWith();
  const d = s.data as unknown as MData;
  delete d.posEvents['POS-0066'];
  assert.equal(applyResend(s, 'POS-0066', 'Other', NOW).ok, true);
  assert.deepEqual(d.posEvents['POS-0066'], [['11-17 08:23', 'Admin', 'Notice resent', 'Other']]);
  assert.equal(rows(page(d, 'POS-0066', 'History')).length, 1);
  assert.equal(s.data.audit.length, 1);
  assert.equal(pos(d, 'POS-0066').notice?.ok, true);
});

test('AC58: 그린 뒤 조건이 깨지면 canResend가 거짓이고 다시 그린 화면에 버튼이 없다', () => {
  const d = data();
  pos(d, 'POS-0066').debt = 0;
  assert.equal(canResend(pos(d, 'POS-0066'), d), false);
  assert.equal(hasResend(page(d, 'POS-0066')), false);
  d.positions = d.positions.filter((x) => x.id !== 'POS-0066');
  assert.match(text(page(d, 'POS-0066')), /Position POS-0066 not found/);
});

// ---- R10, AC40, AC56 ----

test('AC39: Orders 탭, Open orders 카드, 체결 불가, 고객 지시 대행 버튼이 없다', () => {
  for (const p of SAMPLE.positions) {
    for (const tab of POS_TABS) {
      const t = text(page(SAMPLE, p.id, tab));
      for (const w of ['Orders', 'Open orders', 'Unfillable', 'Repay', 'Add collateral', 'Borrow more', 'Withdraw']) {
        if (tab === 'History' && (w === 'Withdraw' || w === 'Repay')) continue; // 사건 글자(Withdraw collateral, Repay (full))는 버튼이 아니다
        assert.equal(t.includes(w), false, `${p.id} ${tab} ${w}`);
      }
      const buttons = [...page(SAMPLE, p.id, tab).matchAll(/<button[^>]*>(.*?)<\/button>/g)].map((m) => text(m[1] ?? ''));
      for (const b of buttons) assert.ok(['← Positions', 'Resend notice', 'Overview', 'History'].includes(b), `${p.id} ${b}`);
    }
  }
});

test('AC40: 고정 id가 붙고 겹치지 않는다', () => {
  for (const p of SAMPLE.positions) {
    for (const tab of POS_TABS) {
      const ids = [...page(SAMPLE, p.id, tab).matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
      assert.equal(new Set(ids).size, ids.length, p.id);
      for (const id of [POS_IDS.back, POS_IDS.tabOverview, POS_IDS.tabHistory]) assert.ok(ids.includes(id), `${p.id} ${id}`);
    }
  }
  assert.match(page(SAMPLE, 'POS-0084'), /<button type="button" class="btn p" id="pos-resend" data-action="pos-resend">Resend notice<\/button>/);
});

test('AC56 EX33: 없는 ID는 "Position POS-9999 not found"와 ← Positions, 머리 · 배너 · 탭 없음', () => {
  const html = page(SAMPLE, 'POS-9999');
  assert.match(text(html), /Position POS-9999 not found/);
  assert.match(html, /data-nav="borrow">← Positions<\/button>/);
  assert.equal(html.includes('page-head'), false);
  assert.equal(html.includes('banner'), false);
  assert.equal(html.includes('tablist'), false);
  assert.equal(resolveRoute('#/position/POS-9999', 'ops', createState().data).notFound, true);
  assert.notEqual(resolveRoute('#/position/POS-9999', 'lp', createState().data).key, 'position');
});

test('AC15 AC45: posBannerText는 Grade가 없으면 null', () => {
  assert.equal(posBannerText(pos(data(), 'POS-0070') as never, data() as unknown as PosData), null);
});
