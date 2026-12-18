// BRW-003 Borrow › Position List — Liquidation 뷰 단위 테스트. 계산 함수와 화면 HTML 문자열을 검사한다.
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE } from '../web/data/sample.ts';
import type { BrwData } from '../web/lib/borrow.ts';
import { defaultFilter, liqEventTime, liquidationPositions, recentLiqEvents } from '../web/lib/borrow.ts';
import { BRW_ACTIONS, LIQ_COLUMNS, LIQ_EVENT_COLUMNS, LIQ_TEXT, borrowHtml, liquidationHtml } from '../web/views/borrow.ts';

type Pos = (typeof SAMPLE.positions)[number];
type Mkt = (typeof SAMPLE.markets)[number];
type LData = Omit<typeof SAMPLE, 'positions' | 'markets' | 'liqEvents'> & { positions: Pos[]; markets: Mkt[]; liqEvents: string[][] };

const unesc = (s: string): string =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = (s: string): string => unesc(s.replace(/<[^>]+>/g, ''));

function data(): LData {
  return structuredClone(SAMPLE) as LData;
}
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
const ths = (card: string): string[] => [...card.matchAll(/<th>(.*?)<\/th>/g)].map((m) => text(m[1] ?? ''));
const bodyTrs = (card: string): string[] => (/<tbody>(.*?)<\/tbody>/.exec(card)?.[1] ?? '').match(/<tr[^>]*>.*?<\/tr>/g) ?? [];
const cells = (tr: string): string[] => [...tr.matchAll(/<td[^>]*>(.*?)<\/td>/g)].map((m) => text(m[1] ?? ''));
const tdHtml = (tr: string, i: number): string => [...tr.matchAll(/<td[^>]*>.*?<\/td>/g)][i]?.[0] ?? '';
const waitIds = (d: BrwData): string[] => bodyTrs(waitCard(d)).filter((t) => t.startsWith('<tr class="click')).map((t) => unesc(/data-value="([^"]+)"/.exec(t)?.[1] ?? ''));
const eventRows = (d: BrwData): string[][] => bodyTrs(eventCard(d)).filter((t) => t.startsWith('<tr>')).map(cells);
const waitRow = (d: BrwData, id: string): string => bodyTrs(waitCard(d)).find((t) => t.includes(`data-value="${id}"`)) ?? '';

/** EX7 모양의 포지션: Active, qty 1,000, debt 3,648, ACRED, LLTV 55, 만기 `mat`. */
function ex7(mat: string): LData {
  const d = data();
  const m = structuredClone(mkt(d, 'MKT-1209'));
  m.id = 'MKT-X';
  m.mat = mat;
  d.markets.push(m);
  const p = structuredClone(pos(d, 'POS-0091'));
  p.id = 'POS-X';
  p.mkt = 'MKT-X';
  p.qty = 1000;
  p.debt = 3648;
  d.positions.push(p);
  return d;
}
function withEvent(at: string): LData {
  const d = data();
  d.liqEvents.push([at, 'POS-NEW', 'Before maturity · partial', '1% → 2%', '1 ACRED', '1.00', '0.00', 'Active']);
  return d;
}

// ---- R1 ----

test('AC1: Liquidation 탭 본문은 Waiting for liquidation 카드, Liquidation events 카드 순서', () => {
  const h = page(SAMPLE);
  const s = sections(h);
  assert.equal(s.length, 2);
  assert.ok(h2(s[0] ?? '').startsWith('Waiting for liquidation'));
  assert.ok(h2(s[1] ?? '').startsWith('Liquidation events'));
  assert.match(h, /data-tab="Liquidation" aria-selected="true"/);
  assert.ok(!h.includes('Not built yet.'));
  assert.ok(h.endsWith(liquidationHtml(SAMPLE)));
});

// ---- R2 ----

test('AC2 AC7 AC9 AC10 AC11 AC12 AC13 AC27 EX1: 예시 데이터는 POS-0091 한 행과 정해진 칸', () => {
  assert.equal(h2(waitCard(SAMPLE)), 'Waiting for liquidation · 1');
  assert.deepEqual(waitIds(SAMPLE), ['POS-0091']);
  assert.deepEqual(cells(waitRow(SAMPLE, 'POS-0091')), ['POS-0091', 'INV-0201 · Investor B', '56.9%', '55%', 'No', 'Alert 2 · 11-16 18:02']);
  assert.ok(!tdHtml(waitRow(SAMPLE, 'POS-0091'), 2).includes('badge'));
});

test('AC4 AC5 EX2: LLTV 미만 · 만기 전 포지션과 Repaid 포지션은 표에 없다', () => {
  const ids = waitIds(SAMPLE);
  for (const id of ['POS-0084', 'POS-0061', 'POS-0066', 'POS-0077', 'POS-0102', 'POS-0110', 'POS-0070']) assert.ok(!ids.includes(id), id);
});

test('AC3 AC12 EX7: LTV 40.0 < 55이지만 만기 2026-11-16 경과 → 표에 있고 Past maturity Yes', () => {
  const d = ex7('2026-11-16');
  assert.deepEqual(waitIds(d), ['POS-0091', 'POS-X']);
  assert.deepEqual(cells(waitRow(d, 'POS-X')).slice(2, 5), ['40.0%', '55%', 'Yes']);
});

test('AC3 AC12 EX8: 만기일 당일(2026-11-17)도 만기 경과 → 표에 있고 Past maturity Yes', () => {
  const d = ex7('2026-11-17');
  assert.deepEqual(waitIds(d), ['POS-0091', 'POS-X']);
  assert.equal(cells(waitRow(d, 'POS-X'))[4], 'Yes');
});

test('AC4 EX12: 만기 2026-11-18(만기 전), LTV 40.0 < 55 → 표에 없다', () => {
  assert.deepEqual(waitIds(ex7('2026-11-18')), ['POS-0091']);
});

test('AC5: Active가 아니거나 debt ≤ 0이면 LTV · 만기와 무관하게 표에 없다', () => {
  for (const patch of [{ status: 'Repaid' }, { status: 'Liquidated' }, { debt: 0 }]) {
    const d = ex7('2026-11-01');
    Object.assign(pos(d, 'POS-X'), patch);
    Object.assign(pos(d, 'POS-0091'), patch);
    assert.deepEqual(waitIds(d), [], JSON.stringify(patch));
    assert.equal(h2(waitCard(d)), 'Waiting for liquidation · 0');
  }
});

test('AC6: Liquidatable 포지션이 둘 이상이면 positions 배열 순서', () => {
  const d = ex7('2026-11-16');
  const x = d.positions.pop() as Pos;
  d.positions.unshift(x);
  assert.deepEqual(waitIds(d), ['POS-X', 'POS-0091']);
  assert.deepEqual(
    liquidationPositions(d.positions, d).map((p) => p.id),
    ['POS-X', 'POS-0091'],
  );
});

test('AC7 6장: Liquidatable 포지션 0개면 제목 · 0과 공통 빈 표 표시', () => {
  const d = data();
  d.positions = [];
  const c = waitCard(d);
  assert.equal(h2(c), 'Waiting for liquidation · 0');
  assert.match(c, /<td colspan="6" class="empty">No results<\/td>/);
  const d2 = ex7('2026-11-16');
  assert.equal(h2(waitCard(d2)), 'Waiting for liquidation · 2');
});

// ---- R4 ----

test('AC8: Waiting for liquidation 머리 행', () => {
  assert.deepEqual(ths(waitCard(SAMPLE)), ['Position', 'Investor', 'LTV', 'LLTV', 'Past maturity', 'Last notice']);
  assert.deepEqual(LIQ_COLUMNS, ['Position', 'Investor', 'LTV', 'LLTV', 'Past maturity', 'Last notice']);
});

test('AC11: LLTV 칸은 lltv 값을 형식 변환 없이 쓰고 % 를 붙인다', () => {
  const d = data();
  mkt(d, 'MKT-1209').lltv = 52.25;
  assert.equal(cells(waitRow(d, 'POS-0091'))[3], '52.25%');
});

test('AC13 EX10: notice가 있으면 Last notice는 t · at, ok와 무관', () => {
  const d = data();
  pos(d, 'POS-0091').notice = { t: 'Liquidatable', at: '11-17 07:00', ok: false };
  assert.equal(cells(waitRow(d, 'POS-0091'))[5], 'Liquidatable · 11-17 07:00');
});

test('AC14 EX9: notice가 null이면 Last notice는 —', () => {
  const d = data();
  (pos(d, 'POS-0091') as { notice: unknown }).notice = null;
  assert.equal(cells(waitRow(d, 'POS-0091'))[5], '—');
});

// ---- R5 ----

test('AC15: 행은 hl-bad, LTV 칸은 t-bad b(--bad 색, 굵기 700)', () => {
  const tr = waitRow(SAMPLE, 'POS-0091');
  assert.match(tr, /^<tr class="click hl-bad"/);
  assert.match(tdHtml(tr, 2), /^<td class="c-ltv t-bad b">/);
});

// ---- R6 ----

test('AC16 AC30 AC32 EX19: 행은 brw-open 동작, Position 칸은 #/position/<id> 링크 하나', () => {
  const tr = waitRow(SAMPLE, 'POS-0091');
  assert.match(tr, new RegExp(`data-action="${BRW_ACTIONS.open}" data-value="POS-0091"`));
  const a = tdHtml(tr, 0);
  assert.equal(a, '<td class="c-pos b"><a href="#/position/POS-0091">POS-0091</a></td>');
  assert.equal((tr.match(/<a /g) ?? []).length, 1);
});

// ---- R7, R8 ----

test('AC17 AC18 AC20 AC21 AC22 EX3: 30일 안 이벤트 두 건, 배열 순서, 값 그대로', () => {
  const c = eventCard(SAMPLE);
  assert.equal(h2(c), 'Liquidation events · Last 30 days · 2');
  assert.deepEqual(eventRows(SAMPLE), [
    ['2026-11-02 16:40', 'POS-0084', 'Before maturity · partial', '58.1% → 54.6%', '40 ACRED', '330.12', '0.00', 'Active'],
    ['2026-11-01 09:05', 'POS-0058', 'After maturity · full', '48.2% → —', '412 ACRED', '3,604.10', '0.00', 'Liquidated'],
  ]);
});

test('AC17 EX4: 경과일 정확히 30.0이면 보인다', () => {
  assert.equal(eventRows(withEvent('2026-10-18 08:00')).length, 3);
  assert.equal(h2(eventCard(withEvent('2026-10-18 08:00'))), 'Liquidation events · Last 30 days · 3');
});

test('AC18 EX5: 경과일 30.0007이면 보이지 않는다', () => {
  assert.equal(eventRows(withEvent('2026-10-18 07:59')).length, 2);
});

test('AC19 EX6: today보다 뒤의 이벤트도 보인다', () => {
  const rows = eventRows(withEvent('2026-11-18 10:00'));
  assert.equal(rows.length, 3);
  assert.equal(rows[2]?.[0], '2026-11-18 10:00');
});

test('AC20: 30일 안 이벤트는 liqEvents 배열 순서(정렬하지 않음)', () => {
  const d = data();
  d.liqEvents.reverse();
  assert.deepEqual(
    eventRows(d).map((r) => r[0]),
    ['2026-11-01 09:05', '2026-11-02 16:40'],
  );
  assert.deepEqual(recentLiqEvents(d.liqEvents, d.today).map((e) => e[1]), ['POS-0058', 'POS-0084']);
});

test('AC21 6장: 30일 안 이벤트가 없으면 제목 · 0과 공통 빈 표 표시', () => {
  const d = data();
  d.liqEvents = [];
  const c = eventCard(d);
  assert.equal(h2(c), 'Liquidation events · Last 30 days · 0');
  assert.match(c, /<td colspan="8" class="empty">No results<\/td>/);
});

test('AC22 6장: 머리 행 8개, 이벤트 행은 동작 · 링크가 없다(positions에 없는 포지션 포함)', () => {
  const c = eventCard(SAMPLE);
  assert.deepEqual(ths(c), ['Time', 'Position', 'Type', 'LTV before → after', 'Collateral seized', 'Debt repaid', 'Shortfall', 'After']);
  assert.deepEqual(LIQ_EVENT_COLUMNS, ths(c));
  for (const tr of bodyTrs(c)) {
    assert.ok(tr.startsWith('<tr>'), tr);
    assert.ok(!tr.includes('<a '), tr);
    assert.ok(!tr.includes('data-action'), tr);
  }
});

test('AC17 AC18: liqEventTime은 YYYY-MM-DD HH:mm을 UTC로 읽는다', () => {
  assert.equal(liqEventTime('2026-10-18 08:00'), Date.UTC(2026, 9, 18, 8, 0));
});

// ---- R10 ----

test('AC23: 두 카드 안에 button, 입력 컨트롤, 기간 칩이 없다', () => {
  const d = ex7('2026-11-16');
  pos(d, 'POS-0091').notice = { t: 'Alert 2', at: '11-16 18:02', ok: false };
  for (const c of sections(page(d))) {
    assert.ok(!/<button|<input|<select|<textarea/.test(c), c);
    assert.ok(!/class="chip/.test(c), c);
    for (const w of ['Resend', 'Export', 'Last 90 days', 'All']) assert.ok(!text(c).includes(w), w);
  }
});

// ---- R11 ----

test('AC24 EX11: 데이터 값의 특수 문자는 글자 그대로', () => {
  const d = data();
  pos(d, 'POS-0091').name = '<b>X</b>';
  pos(d, 'POS-0091').notice = { t: `"A'&`, at: '<i>', ok: true };
  d.liqEvents[0] = ['2026-11-02 16:40', '<b>P</b>', `"t'&`, '<i>', '>', '<', '&', '"'];
  const h = page(d);
  assert.ok(!h.includes('<b>X</b>') && !h.includes('<b>P</b>') && !h.includes('<i>'));
  assert.equal(cells(waitRow(d, 'POS-0091'))[1], 'INV-0201 · <b>X</b>');
  assert.equal(cells(waitRow(d, 'POS-0091'))[5], `"A'& · <i>`);
  assert.deepEqual(eventRows(d)[0], ['2026-11-02 16:40', '<b>P</b>', `"t'&`, '<i>', '>', '<', '&', '"']);
});

// ---- R12 ----

test('AC25: 판정은 데이터 today 기준. today를 바꾸면 다시 계산하고, 컴퓨터 시각만 바꾸면 결과가 같다', () => {
  const d = ex7('2026-11-18');
  const before = page(d);
  mock.timers.enable({ apis: ['Date'], now: Date.UTC(2030, 0, 1) });
  try {
    assert.equal(page(d), before);
  } finally {
    mock.timers.reset();
  }
  assert.deepEqual(waitIds(d), ['POS-0091']);
  d.today = '2026-11-18T00:00:00.000Z';
  assert.deepEqual(waitIds(d), ['POS-0091', 'POS-X']);
  assert.equal(cells(waitRow(d, 'POS-X'))[4], 'Yes');
  // 30일 판정: today를 하루 뒤로 옮기면 경과 30.0일 이벤트가 빠진다
  const e = withEvent('2026-10-18 08:00');
  assert.equal(eventRows(e).length, 3);
  e.today = '2026-11-17T08:00:00.001Z';
  assert.equal(eventRows(e).length, 2);
});

// ---- AC26 ----

test('AC26 EX15: qty 0(평가액 0), debt > 0, 만기 전 → 표에 있고 LTV 칸 —, Past maturity No', () => {
  const d = data();
  pos(d, 'POS-0091').qty = 0;
  assert.deepEqual(waitIds(d), ['POS-0091']);
  assert.deepEqual(cells(waitRow(d, 'POS-0091')).slice(2, 5), ['—', '55%', 'No']);
});

test('AC26 6장: 가격 0(평가액 0)이고 만기가 지났어도 표에 있고 LTV 칸 —', () => {
  const d = ex7('2026-11-01');
  d.price.ACRED = 0;
  const ids = waitIds(d);
  assert.ok(ids.includes('POS-X'));
  assert.deepEqual(cells(waitRow(d, 'POS-X')).slice(2, 5), ['—', '55%', 'Yes']);
});

// ---- R13 ----

test('AC27 AC28 EX16: oraclePaused면 행은 그대로, LTV 칸 값 뒤 Price paused(bad)', () => {
  const d = data();
  d.oraclePaused.ACRED = true;
  d.oracleDelay.ACRED = true;
  const td = tdHtml(waitRow(d, 'POS-0091'), 2);
  assert.equal(td, '<td class="c-ltv t-bad b">56.9% <span class="badge bad">Price paused</span></td>');
  assert.equal(ths(waitCard(d)).length, 6);
});

test('AC27 AC28 EX17: oracleDelay면 LTV 칸 값 뒤 Price delayed(warn)', () => {
  const d = data();
  d.oracleDelay.ACRED = true;
  assert.equal(tdHtml(waitRow(d, 'POS-0091'), 2), '<td class="c-ltv t-bad b">56.9% <span class="badge warn">Price delayed</span></td>');
});

test('AC27: 24/5 피드이고 equityOpen 거짓이면 지연이어도 Market closed(neu), equityOpen 참이면 Price delayed', () => {
  const d = data();
  const c = d.collat.find((x) => x.a === 'ACRED') as { feed?: string };
  c.feed = '24/5';
  d.equityOpen = false;
  d.oracleDelay.ACRED = true;
  assert.equal(tdHtml(waitRow(d, 'POS-0091'), 2), '<td class="c-ltv t-bad b">56.9% <span class="badge neu">Market closed</span></td>');
  d.equityOpen = true;
  assert.match(tdHtml(waitRow(d, 'POS-0091'), 2), /Price delayed/);
  d.oracleDelay.ACRED = false;
  assert.ok(!tdHtml(waitRow(d, 'POS-0091'), 2).includes('badge'));
});

test('AC28: 오라클 상태와 무관하게 저장된 가격으로 대기 목록과 칸을 계산한다', () => {
  const d = ex7('2026-11-16');
  d.oraclePaused.ACRED = true;
  assert.deepEqual(waitIds(d), ['POS-0091', 'POS-X']);
  assert.deepEqual(cells(waitRow(d, 'POS-X')).slice(2, 5), ['40.0% Price paused', '55%', 'Yes']);
  const d2 = data();
  d2.oracleDelay.ACRED = true;
  pos(d2, 'POS-0091').debt = 2000;
  assert.deepEqual(waitIds(d2), []);
});

// ---- AC29, AC31 ----

test('AC2 AC29 EX13: debt × 100 = 평가액 × lltv 경계는 Liquidatable, LTV 칸 55.0%', () => {
  const d = data();
  pos(d, 'POS-0091').qty = 225;
  pos(d, 'POS-0091').debt = 1128.6;
  assert.deepEqual(waitIds(d), ['POS-0091']);
  assert.equal(cells(waitRow(d, 'POS-0091'))[2], '55.0%');
});

test('AC4 AC7 AC29 EX14: debt 1,128.59는 경계 아래 → 표에 없고 제목 · 0', () => {
  const d = data();
  pos(d, 'POS-0091').qty = 225;
  pos(d, 'POS-0091').debt = 1128.59;
  assert.deepEqual(waitIds(d), []);
  assert.equal(h2(waitCard(d)), 'Waiting for liquidation · 0');
});

test('AC29: 평가액이 소수 6자리를 넘어도 자르지 않고 비교한다', () => {
  // qty 0.333333 × price 0.333333 = 0.111110888889, × 55 = 6.111098888895 → debt × 100 경계
  const d = data();
  d.positions = [pos(d, 'POS-0091')];
  d.price.ACRED = 0.333333;
  pos(d, 'POS-0091').qty = 0.333333;
  pos(d, 'POS-0091').debt = 0.061111;
  assert.deepEqual(waitIds(d), ['POS-0091']); // 6.1111 ≥ 6.111098888895
  pos(d, 'POS-0091').debt = 0.06111;
  assert.deepEqual(waitIds(d), []); // 6.111 < 6.111098888895
});

test('AC10 AC31 EX18: 정확한 LTV 56.25는 절반을 0에서 먼 쪽으로 올려 56.3%', () => {
  const d = data();
  pos(d, 'POS-0091').qty = 100;
  pos(d, 'POS-0091').debt = 513;
  assert.deepEqual(waitIds(d), ['POS-0091']);
  assert.equal(cells(waitRow(d, 'POS-0091'))[2], '56.3%');
});

test('AC10: LTV 칸은 천 단위 구분 기호를 쓴다', () => {
  const d = data();
  pos(d, 'POS-0091').qty = 1;
  pos(d, 'POS-0091').debt = 912; // 912 ÷ 9.12 × 100 = 10,000
  assert.equal(cells(waitRow(d, 'POS-0091'))[2], '10,000.0%');
});

test('AC22: 이벤트 행은 값 8개를 차례로 td에 넣은 tr 하나', () => {
  const first = bodyTrs(eventCard(SAMPLE))[0];
  assert.equal(
    first,
    '<tr><td>2026-11-02 16:40</td><td>POS-0084</td><td>Before maturity · partial</td><td>58.1% → 54.6%</td><td>40 ACRED</td><td>330.12</td><td>0.00</td><td>Active</td></tr>',
  );
});
