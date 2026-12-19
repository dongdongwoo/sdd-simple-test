// BRW-002 Borrow › Position List — Maturity 뷰 단위 테스트. 계산 함수, 화면 HTML 문자열, 재발송 기록을 검사한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { REASONS, ROLES, SAMPLE } from '../web/data/sample.ts';
import type { AppState, RoleKey } from '../web/lib/state.ts';
import { createState, reasonText } from '../web/lib/state.ts';
import type { BrwData } from '../web/lib/borrow.ts';
import { alertLevel, applyResend, canResend, defaultFilter, maturityPositions } from '../web/lib/borrow.ts';
import { reasonModalBody } from '../web/views/components.ts';
import { BRW_ACTIONS, MAT_COLUMNS, MAT_TEXT, borrowHtml, maturityHtml, resendButtonId, resendDesc } from '../web/views/borrow.ts';

type Pos = (typeof SAMPLE.positions)[number];
type Mkt = (typeof SAMPLE.markets)[number];
type MData = Omit<typeof SAMPLE, 'positions' | 'markets'> & { positions: Pos[]; markets: Mkt[] };

const unesc = (s: string): string =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = (s: string): string => unesc(s.replace(/<[^>]+>/g, ''));

function data(): MData {
  return structuredClone(SAMPLE) as MData;
}
function pos(d: { positions: Pos[] }, id: string): Pos {
  const p = d.positions.find((x) => x.id === id);
  if (!p) throw new Error(id);
  return p;
}
const base = (_d?: MData): Pos => structuredClone(pos(data(), 'POS-0061'));

/** MKT-1120(ACRED, LLTV 55)을 복사해 만기일만 바꾼 마켓을 더한다. */
function addMarket(d: MData, id: string, mat: string): void {
  const m = structuredClone(d.markets.find((x) => x.id === 'MKT-1120') as Mkt);
  m.id = id;
  m.mat = mat;
  d.markets.push(m);
}
/** POS-0061을 본뜬 포지션을 더한다. */
function addPos(d: MData, id: string, patch: Partial<Pos>): Pos {
  const p = { ...base(d), id, ...patch } as Pos;
  d.positions.push(p);
  return p;
}
/** 대상 포지션 하나만 있는 데이터. */
function only(patch: Partial<Pos>, mat?: string, today?: string): MData {
  const d = data();
  if (today) d.today = today;
  d.positions = [];
  let mkt = 'MKT-1120';
  if (mat) {
    addMarket(d, 'MKT-X', mat);
    mkt = 'MKT-X';
  }
  addPos(d, 'POS-X', { mkt, ...patch });
  return d;
}

const page = (d: BrwData): string => borrowHtml({ data: d, tab: 'Maturity', filter: defaultFilter() });
const trs = (html: string): string[] => html.match(/<tr class="click[^"]*"[^>]*>.*?<\/tr>/g) ?? [];
const rowIds = (d: BrwData): string[] => trs(page(d)).map((t) => unesc(/data-value="([^"]+)"/.exec(t)?.[1] ?? ''));
function tr(d: BrwData, id: string): string {
  const t = trs(page(d)).find((x) => x.includes(`data-value="${id}"`));
  if (!t) throw new Error(`${id} 행이 없다`);
  return t;
}
const tds = (t: string): string[] => t.match(/<td[^>]*>.*?<\/td>/g) ?? [];
const cells = (d: BrwData, id: string): string[] => tds(tr(d, id)).map(text);
const h2 = (html: string): string => text(/<h2>(.*?)<\/h2>/.exec(html)?.[1] ?? '');
const hasResend = (d: BrwData, id: string): boolean => tr(d, id).includes(`data-action="${BRW_ACTIONS.resend}"`);

function stateWith(role: RoleKey = 'ops'): AppState {
  const s = createState();
  s.role = role;
  return s;
}
const NOW = Date.parse('2030-01-01T00:23:00Z'); // 한 시간 미만 경과분 23분 → "11-17 08:23"

// ---- R1, R2, R3 ----

test('AC1 AC3 AC7 AC8 EX1: 예시 데이터 초기값은 POS-0061, POS-0066 두 행, 이 순서, 제목 "… · 2". POS-0091·0084·0077·0102·0110·0070 없음', () => {
  assert.deepEqual(rowIds(SAMPLE), ['POS-0061', 'POS-0066']);
  assert.equal(h2(page(SAMPLE)), 'Due within 7 days or past due · 2');
  assert.deepEqual(
    maturityPositions(SAMPLE.positions, SAMPLE).map((p) => p.id),
    ['POS-0061', 'POS-0066'],
  );
});

test('AC1 AC2 AC12 AC18 EX4 EX5: 만기 2026-11-24는 D-7로 표에 있고 강조 없음, 2026-11-25는 D-day 8로 없음', () => {
  const d = only({}, '2026-11-24');
  assert.deepEqual(rowIds(d), ['POS-X']);
  assert.equal(cells(d, 'POS-X')[3], 'D-7');
  assert.ok(!tds(tr(d, 'POS-X'))[3]?.includes('t-bad'));
  assert.deepEqual(rowIds(only({}, '2026-11-25')), []);
});

test('AC5 AC12 AC17 AC18 EX6: 만기일 당일은 D-0, 표에 있음, D-day 칸 위험 강조, Grade Liquidatable', () => {
  const d = only({}, '2026-11-17');
  const c = cells(d, 'POS-X');
  assert.equal(c[3], 'D-0');
  assert.match(tds(tr(d, 'POS-X'))[3] ?? '', /class="c-dday t-bad b"/);
  assert.equal(c[6], 'Liquidatable');
});

test('AC5 AC12 AC17 AC18 EX7: 만기 2026-11-16은 D+1, 강조, Liquidatable. 오래 지난 만기도 포함', () => {
  const d = only({}, '2026-11-16');
  const c = cells(d, 'POS-X');
  assert.equal(c[3], 'D+1');
  assert.match(tds(tr(d, 'POS-X'))[3] ?? '', /t-bad b/);
  assert.equal(c[6], 'Liquidatable');
  const old = only({}, '2020-01-01');
  assert.deepEqual(rowIds(old), ['POS-X']);
  assert.equal(cells(old, 'POS-X')[3], `D+${Math.round((Date.parse('2026-11-17') - Date.parse('2020-01-01')) / 86400000)}`);
});

test('AC1 AC2 AC12 AC17 AC18 EX21: today 13:00Z에도 UTC 날짜 차. 11-24 → D-7 포함, 11-25 → 제외, 11-17 → D-0 강조 Liquidatable', () => {
  const t = '2026-11-17T13:00:00Z';
  const a = only({}, '2026-11-24', t);
  assert.equal(cells(a, 'POS-X')[3], 'D-7');
  assert.deepEqual(rowIds(only({}, '2026-11-25', t)), []);
  const c = only({}, '2026-11-17', t);
  assert.equal(cells(c, 'POS-X')[3], 'D-0');
  assert.match(tds(tr(c, 'POS-X'))[3] ?? '', /t-bad b/);
  assert.equal(cells(c, 'POS-X')[6], 'Liquidatable');
});

test('AC3: Repaid, Liquidated 포지션은 D-day와 관계없이 없다', () => {
  for (const status of ['Repaid', 'Liquidated']) {
    assert.deepEqual(rowIds(only({ status }, '2026-11-18')), [], status);
    assert.deepEqual(rowIds(only({ status }, '2026-11-10')), [], status);
  }
});

test('AC4 AC13 AC15 AC39 EX15: Active, debt 0, D-3 → 표에 있고 Repayment Due "0.00", Grade "—", 배지·버튼 없음', () => {
  const d = only({ qty: 500, debt: 0, notice: { t: 'D-7', at: '11-13 10:00', ok: false } });
  const c = cells(d, 'POS-X');
  assert.deepEqual(c, ['POS-X', 'INV-0150 · Investor E', 'ACRED · 2026-11-20', 'D-3', '0.00', 'D-7 · Failed', '—', '']);
  assert.match(tds(tr(d, 'POS-X'))[5] ?? '', /badge bad/);
  assert.ok(!tr(d, 'POS-X').includes('Price '));
  assert.ok(!hasResend(d, 'POS-X'));
});

test('AC6 EX8: 만기 2026-11-20과 2026-11-12이면 2026-11-12 포지션이 위', () => {
  const d = data();
  addMarket(d, 'MKT-A', '2026-11-12');
  d.positions = [base(d), { ...base(d), id: 'POS-E', mkt: 'MKT-A' }];
  assert.deepEqual(rowIds(d), ['POS-E', 'POS-0061']);
});

test('AC7: 만기일이 같으면 positions 배열 순서', () => {
  const d = data();
  d.positions = [{ ...base(d), id: 'POS-B' }, { ...base(d), id: 'POS-A' }, { ...base(d), id: 'POS-C' }];
  assert.deepEqual(rowIds(d), ['POS-B', 'POS-A', 'POS-C']);
});

test('AC8 6장: 대상 0개면 제목 "… · 0"이고 본문은 "No results" 한 행', () => {
  const d = data();
  d.positions = [];
  const h = page(d);
  assert.equal(h2(h), 'Due within 7 days or past due · 0');
  assert.deepEqual(trs(h), []);
  assert.match(h, /<tbody><tr><td colspan="8" class="empty">No results<\/td><\/tr><\/tbody>/);
});

test('AC8 6장: 대상이 많으면 모두 한 표에 그리고 제목 숫자는 전체 행 수', () => {
  const d = data();
  d.positions = [];
  for (let i = 0; i < 60; i++) addPos(d, `POS-${1000 + i}`, {});
  assert.equal(rowIds(d).length, 60);
  assert.equal(h2(page(d)), 'Due within 7 days or past due · 60');
});

// ---- R4 ----

test('AC9: 표 머리는 Position, Investor, Market, D-day, Repayment Due, Last Notice, Grade, 빈 칸', () => {
  const head = [...page(SAMPLE).matchAll(/<th>(.*?)<\/th>/g)].map((m) => m[1]);
  assert.deepEqual(head, ['Position', 'Investor', 'Market', 'D-day', 'Repayment Due', 'Last Notice', 'Grade', '']);
  assert.deepEqual(MAT_COLUMNS, head);
});

test('AC10 AC11 AC12 AC13 AC14 AC17 AC25 AC38 EX2: POS-0061 칸', () => {
  const c = cells(SAMPLE, 'POS-0061');
  assert.deepEqual(c, ['POS-0061', 'INV-0150 · Investor E', 'ACRED · 2026-11-20', 'D-3', '12,040.00', 'D-7 · Sent', 'Caution', 'Resend notice']);
  const t = tr(SAMPLE, 'POS-0061');
  assert.match(tds(t)[0] ?? '', /<a href="#\/position\/POS-0061">POS-0061<\/a>/);
  assert.match(tds(t)[5] ?? '', /<span class="badge ok">D-7 · Sent<\/span>/);
  assert.match(tds(t)[6] ?? '', /^<td class="c-grade"><span class="badge warn">Caution<\/span><\/td>$/);
  assert.ok(!/class="click hl-/.test(t));
  assert.ok(!(tds(t)[3] ?? '').includes('t-bad'));
});

test('AC13 AC15 AC17 AC19 AC25 EX3: POS-0066 칸과 행 위험 강조', () => {
  const c = cells(SAMPLE, 'POS-0066');
  assert.deepEqual(c, ['POS-0066', 'INV-0201 · Investor B', 'ACRED · 2026-11-20', 'D-3', '3,310.50', 'D-7 · Failed', 'Caution', 'Resend notice']);
  const t = tr(SAMPLE, 'POS-0066');
  assert.match(t, /^<tr class="click hl-bad"/);
  assert.match(tds(t)[5] ?? '', /<span class="badge bad">D-7 · Failed<\/span>/);
});

test('AC13: Repayment Due는 소수 둘째 자리 반올림, 반올림 결과 0이면 부호 없이 "0.00"', () => {
  assert.equal(cells(only({ debt: 1234567.005 }), 'POS-X')[4], '1,234,567.01');
  assert.equal(cells(only({ debt: 0.004 }), 'POS-X')[4], '0.00');
});

test('AC16 AC22: notice가 null이면 Last Notice "—", 동작 열 비어 있음', () => {
  const d = only({ notice: null });
  const c = cells(d, 'POS-X');
  assert.equal(c[5], '—');
  assert.equal(c[7], '');
  assert.ok(!hasResend(d, 'POS-X'));
});

test('AC17: Grade 배지 색조 Safe ok, Normal neu, Caution warn, Liquidatable bad', () => {
  // ACRED 9.12, qty 1000 → 평가액 9120. max 40, a1 45, LLTV 55
  const cases: Array<[number, string, string]> = [
    [3000, 'Safe', 'ok'],
    [4000, 'Normal', 'neu'],
    [4500, 'Caution', 'warn'],
    [6000, 'Liquidatable', 'bad'],
  ];
  for (const [debt, g, tone] of cases) {
    const d = only({ qty: 1000, debt });
    assert.match(tds(tr(d, 'POS-X'))[6] ?? '', new RegExp(`<span class="badge ${tone}">${g}</span>`), g);
  }
});

test('AC19: notice가 없거나 ok인 행은 강조하지 않는다', () => {
  assert.match(tr(only({ notice: null }), 'POS-X'), /^<tr class="click" /);
  assert.match(tr(SAMPLE, 'POS-0061'), /^<tr class="click" /);
});

// ---- R6 ----

test('AC20 AC21: 행은 Position Detail로 이동하는 동작과 링크를 갖고, 버튼은 이동하지 않는 동작 열 안에 있다', () => {
  const t = tr(SAMPLE, 'POS-0066');
  assert.match(t, /^<tr class="click hl-bad" data-action="brw-open" data-value="POS-0066">/);
  assert.match(t, /<a href="#\/position\/POS-0066">/);
  const act = tds(t)[7] ?? '';
  assert.match(act, /^<td class="c-act" data-action="noop"><button type="button" class="btn sm" id="brw-resend-POS-0066" data-action="brw-resend" data-value="POS-0066">Resend notice<\/button><\/td>$/);
  assert.equal(resendButtonId('POS-0066'), 'brw-resend-POS-0066');
});

// ---- R7 ----

test('AC23 EX9: ACRED LTV 50%(알림 단계 1)이면 "Alert 2" 버튼 없음, "Alert 1" 버튼 있음, Grade Caution에 "Liquidatable" 버튼 없음', () => {
  const mk = (t: string): MData => only({ qty: 1000, debt: 4560, notice: { t, at: '11-16 10:00', ok: true } });
  assert.equal(alertLevel(pos(mk('Alert 2'), 'POS-X'), mk('Alert 2')), 1);
  assert.ok(!hasResend(mk('Alert 2'), 'POS-X'));
  assert.ok(hasResend(mk('Alert 1'), 'POS-X'));
  assert.equal(cells(mk('Liquidatable'), 'POS-X')[6], 'Caution');
  assert.ok(!hasResend(mk('Liquidatable'), 'POS-X'));
});

test('AC23: 알림 단계는 a2 이상 2, a1 이상 1, 그 밖 0', () => {
  const lv = (debt: number): number => {
    const d = only({ qty: 1000, debt });
    return alertLevel(pos(d, 'POS-X'), d);
  };
  assert.equal(lv(4000), 0);
  assert.equal(lv(4104), 1); // 410400 = 9120 × 45
  assert.equal(lv(4103.99), 0);
  assert.equal(lv(4800), 2);
  const r = only({ status: 'Repaid', qty: 1000, debt: 6000 });
  assert.equal(alertLevel(pos(r, 'POS-X'), r), 0);
  const z = only({ qty: 1000, debt: 0 });
  assert.equal(alertLevel(pos(z, 'POS-X'), z), 0);
});

test('AC23 AC43 EX13: debt × 100 = 평가액 × a2이면 알림 단계 2, "Alert 2" 버튼 있음, Grade Caution', () => {
  const d = only({ qty: 1000, debt: 4742.4, notice: { t: 'Alert 2', at: '11-16 10:00', ok: true } });
  assert.equal(alertLevel(pos(d, 'POS-X'), d), 2);
  assert.ok(hasResend(d, 'POS-X'));
  assert.equal(cells(d, 'POS-X')[6], 'Caution');
});

test('AC24: "Liquidatable" 알림은 현재 Grade가 Liquidatable일 때만 버튼', () => {
  const n = { t: 'Liquidatable', at: '11-16 10:00', ok: false };
  assert.ok(hasResend(only({ qty: 1000, debt: 5016, notice: n }), 'POS-X')); // 501600 = 9120 × 55
  assert.ok(!hasResend(only({ qty: 1000, debt: 5015.99, notice: n }), 'POS-X'));
  assert.ok(hasResend(only({ qty: 1000, debt: 100, notice: n }, '2026-11-17'), 'POS-X'));
});

test('AC25: "Alert n"도 "Liquidatable"도 아닌 알림(D-7 등)은 버튼 있음', () => {
  for (const t of ['D-7', 'D-1']) assert.ok(hasResend(only({ qty: 1000, debt: 100, notice: { t, at: 'x', ok: true } }), 'POS-X'), t);
});

test('AC39 AC22: 버튼은 notice가 있고 Active이고 debt > 0일 때만', () => {
  const n = { t: 'D-7', at: 'x', ok: false };
  const p = (patch: Partial<Pos>): boolean => {
    const d = data();
    const x = { ...base(d), ...patch } as Pos;
    return canResend(x, d);
  };
  assert.equal(p({ notice: n }), true);
  assert.equal(p({ notice: null }), false);
  assert.equal(p({ notice: n, debt: 0 }), false);
  assert.equal(p({ notice: n, status: 'Repaid' }), false);
  assert.equal(p({ notice: n, status: 'Liquidated' }), false);
});

test('AC43 EX19: LTV가 max와 같으면 Safe, 조금이라도 크면 Normal', () => {
  assert.equal(cells(only({ qty: 1000, debt: 3648 }), 'POS-X')[6], 'Safe');
  assert.equal(cells(only({ qty: 1000, debt: 3648.000001 }), 'POS-X')[6], 'Normal');
});

test('AC43: 평가액이 소수 6자리를 넘어도 정확한 값으로 a1 경계를 비교한다', () => {
  // qty 1.5 × price 9.123457 = 13.6851855. a1 45 경계 debt = 6.158333475 (소수 6자리 이하 아님) → 6.158334는 Caution, 6.158333은 아님
  const d = (debt: number): MData => {
    const x = only({ qty: 1.5, debt });
    x.price = { ...x.price, ACRED: 9.123457 };
    return x;
  };
  assert.equal(cells(d(6.158334), 'POS-X')[6], 'Caution');
  assert.equal(cells(d(6.158333), 'POS-X')[6], 'Normal');
});

test('AC45 EX20: qty 0, debt 100이면 Grade Liquidatable, 알림 단계 2, "Alert 2" 버튼 있음. "Alert 1" · "Liquidatable"도 버튼 있음', () => {
  for (const t of ['Alert 2', 'Alert 1', 'Liquidatable']) {
    const d = only({ qty: 0, debt: 100, notice: { t, at: '11-16 10:00', ok: false } });
    assert.equal(alertLevel(pos(d, 'POS-X'), d), 2);
    assert.equal(cells(d, 'POS-X')[6], 'Liquidatable');
    assert.ok(hasResend(d, 'POS-X'), t);
  }
  const p0 = only({ qty: 10, debt: 100, notice: { t: 'Alert 2', at: 'x', ok: false } });
  p0.price = { ...p0.price, ACRED: 0 };
  assert.ok(hasResend(p0, 'POS-X'));
});

test('AC38 AC42 EX14: BUIDL 담보 "Price delayed"(warn), tAAPL 정지 "Price paused"(bad), 정지 해제·장외 "Market closed"(neu). Grade는 저장 가격', () => {
  const d = data();
  d.positions = [];
  addMarket(d, 'MKT-B', '2026-11-20');
  addMarket(d, 'MKT-T', '2026-11-20');
  (d.markets.find((m) => m.id === 'MKT-B') as Mkt).col = 'BUIDL';
  (d.markets.find((m) => m.id === 'MKT-T') as Mkt).col = 'tAAPL';
  addPos(d, 'POS-B', { mkt: 'MKT-B', qty: 1000, debt: 100 });
  addPos(d, 'POS-T', { mkt: 'MKT-T', qty: 10, debt: 100 });
  addPos(d, 'POS-A', { mkt: 'MKT-1120', qty: 1000, debt: 100 });
  const grade = (id: string): string => tds(tr(d, id))[6] ?? '';
  assert.match(grade('POS-B'), /<span class="badge ok">Safe<\/span> <span class="badge warn">Price delayed<\/span><\/td>$/);
  assert.match(grade('POS-T'), /<span class="badge ok">Safe<\/span> <span class="badge bad">Price paused<\/span><\/td>$/);
  assert.match(grade('POS-A'), /<span class="badge ok">Safe<\/span><\/td>$/);
  d.oraclePaused = { ...d.oraclePaused, tAAPL: false };
  assert.match(grade('POS-T'), /<span class="badge neu">Market closed<\/span><\/td>$/);
  // 장중이면 지연으로 센다
  d.equityOpen = true;
  assert.match(grade('POS-T'), /<span class="badge warn">Price delayed<\/span><\/td>$/);
  // 오라클 상태와 무관하게 저장 가격으로 계산: tAAPL 230 × 10 = 2300, debt 1265 → 126500 = 2300 × 55 → Liquidatable
  (d.positions.find((p) => p.id === 'POS-T') as Pos).debt = 1265;
  d.oraclePaused = { ...d.oraclePaused, tAAPL: true };
  assert.match(grade('POS-T'), /Liquidatable<\/span> <span class="badge bad">Price paused/);
});

test('AC39: debt 0 행은 오라클 상태가 있어도 배지가 없다', () => {
  const d = only({ debt: 0 });
  (d.markets.find((m) => m.id === 'MKT-1120') as Mkt).col = 'tAAPL';
  assert.equal(tds(tr(d, 'POS-X'))[6], '<td class="c-grade">—</td>');
});

// ---- R11, R12 ----

test('AC35 AC36: Maturity 탭은 머리·탭 아래 이 카드 하나만. 버튼은 Export CSV, 탭, [Resend notice]뿐', () => {
  const h = page(SAMPLE);
  const after = h.slice(h.indexOf('</div>', h.indexOf('role="tablist"')) + 6);
  assert.match(after, /^<section class="card brw-card brw-mat"><h2>Due within 7 days or past due · 2<\/h2><div class="table-wrap">.*<\/section>$/);
  assert.equal((after.match(/<section/g) ?? []).length, 1);
  assert.ok(!h.includes('data-filters'));
  assert.ok(!h.includes('class="stat'));
  assert.ok(!h.includes('Positions ·'));
  const buttons = (h.match(/<button[^>]*>.*?<\/button>/g) ?? []).map(text);
  assert.deepEqual(buttons, ['Export CSV', 'All', 'Maturity', 'Liquidation', 'Resend notice', 'Resend notice']);
  for (const w of ['Repay', 'Add collateral', 'Borrow more']) assert.ok(!buttons.some((b) => b.includes(w)), w);
  assert.equal(maturityHtml(SAMPLE), after);
});

// ---- R8 ----

test('AC26 AC27 EX10: 모달 제목 "Resend notice", 설명 "Resend the last notice (D-7) to INV-0201.", Reason code 6개(첫 값 선택), Memo, Cancel · Apply now', () => {
  assert.equal(MAT_TEXT.modalTitle, 'Resend notice');
  const desc = resendDesc(pos(data(), 'POS-0066'));
  assert.equal(desc, 'Resend the last notice (D-7) to INV-0201.');
  const body = reasonModalBody(desc);
  assert.match(body, /<div class="banner warn">Resend the last notice \(D-7\) to INV-0201\.<\/div>/);
  const opts = [...body.matchAll(/<option value="([^"]+)"( selected)?>/g)].map((m) => `${m[1]}${m[2] ? '*' : ''}`);
  assert.deepEqual(opts, [`${REASONS[0]}*`, ...REASONS.slice(1)]);
  assert.equal(opts.length, 6);
  assert.match(body, /Reason code <span class="req">\*<\/span>/);
  assert.match(body, /<input type="text" id="rmemo" placeholder="Shown in the audit log">/);
  assert.deepEqual([...body.matchAll(/data-modal="(\w+)">(\w[\w ]*)</g)].map((m) => m[2]), ['Cancel', 'Apply now']);
});

test('6장 특수 문자: 설명 배너의 값은 esc()를 거친다', () => {
  const body = reasonModalBody(resendDesc({ inv: '<b>&"', notice: { t: "<i>'", at: 'x', ok: true } }));
  assert.ok(body.includes('Resend the last notice (&lt;i&gt;&#39;) to &lt;b&gt;&amp;&quot;.'));
});

// ---- R9 ----

test('AC28 AC29 AC30 AC32 AC33 EX12: ops로 POS-0061 재발송, "Protocol incident"', () => {
  const s = stateWith('ops');
  const before = s.data.posEvents['POS-0061'].length;
  const r = applyResend(s, 'POS-0061', 'Protocol incident', NOW);
  assert.deepEqual(r, { ok: true, at: '11-17 08:23' });
  const p = pos(s.data, 'POS-0061');
  assert.deepEqual(p.notice, { t: 'D-7', at: '11-17 08:23', ok: true });
  const ev = s.data.posEvents['POS-0061'];
  assert.equal(ev.length, before + 1);
  assert.deepEqual(ev[0], ['11-17 08:23', 'Admin', 'Notice resent', 'Protocol incident']);
  assert.equal(s.data.audit.length, 1);
  assert.deepEqual(s.data.audit[0], { at: '11-17 08:23', who: 'Ops Lee', role: 'Ops · requester', action: 'Resend notice', target: 'POS-0061', reason: 'Protocol incident' });
  assert.equal(MAT_TEXT.done, 'Notice resent');
});

test('AC25 AC28 AC33 EX18: POS-0066 재발송 뒤 notice ok, at = 이력 시각 = 감사 at, 다시 그린 표는 Sent · 강조 없음 · 버튼 있음', () => {
  const s = stateWith('ops');
  const r = applyResend(s, 'POS-0066', 'Other', NOW);
  assert.equal(r.ok, true);
  const p = pos(s.data, 'POS-0066');
  assert.equal(p.notice?.t, 'D-7');
  assert.equal(p.notice?.ok, true);
  assert.match(p.notice?.at ?? '', /^11-17 \d\d:\d\d$/);
  const events = s.data.posEvents as Record<string, string[][] | undefined>;
  assert.equal(events['POS-0066']?.[0]?.[0], p.notice?.at);
  assert.equal(s.data.audit[0]?.at, p.notice?.at);
  const t = tr(s.data, 'POS-0066');
  assert.match(t, /^<tr class="click" /);
  assert.match(tds(t)[5] ?? '', /<span class="badge ok">D-7 · Sent<\/span>/);
  assert.ok(t.includes('Resend notice'));
});

test('AC29: posEvents[id]가 없으면 새로 만든다', () => {
  const s = stateWith();
  const events = s.data.posEvents as Record<string, string[][] | undefined>;
  delete events['POS-0061'];
  assert.equal(applyResend(s, 'POS-0061', 'Other', NOW).ok, true);
  assert.deepEqual(events['POS-0061'], [['11-17 08:23', 'Admin', 'Notice resent', 'Other']]);
});

test('AC31 AC44 EX11 EX17: 사유 문자열은 FND-001 reasonText 결과(trim)를 그대로 기록한다', () => {
  assert.equal(reasonText('Other', 'Called customer'), 'Other · Called customer');
  assert.equal(reasonText('Oracle issue', ''), 'Oracle issue');
  assert.equal(reasonText('Other', '  Called customer  '), 'Other · Called customer');
  assert.equal(reasonText('Other', '   '), 'Other');
  assert.equal(reasonText('Other', ' a  b '), 'Other · a  b');
  const s = stateWith();
  const rs = reasonText('Other', '  Called customer  ');
  applyResend(s, 'POS-0061', rs, NOW);
  assert.equal(s.data.audit[0]?.reason, 'Other · Called customer');
  assert.equal(s.data.posEvents['POS-0061'][0]?.[3], 'Other · Called customer');
});

test('6장 Memo 특수 문자: 저장은 입력 그대로', () => {
  const s = stateWith();
  applyResend(s, 'POS-0061', 'Other · <b>&', NOW);
  assert.equal(s.data.audit[0]?.reason, 'Other · <b>&');
});

test('AC37: ops, appr, co 모두 버튼이 보이고 실행되며 감사 기록에 그 역할의 이름과 표시 이름이 남는다', () => {
  for (const role of ['ops', 'appr', 'co'] as const) {
    const s = stateWith(role);
    assert.ok(hasResend(s.data, 'POS-0061'), role);
    assert.equal(applyResend(s, 'POS-0061', 'Other', NOW).ok, true, role);
    assert.equal(s.data.audit[0]?.who, ROLES[role].name);
    assert.equal(s.data.audit[0]?.role, ROLES[role].label);
  }
});

test('AC40 EX16: 모달을 연 뒤 debt가 0이 되면 아무것도 바꾸지 않고 실패를 돌려준다(토스트 문구 "Changed by another action. Try again.")', () => {
  const s = stateWith();
  pos(s.data, 'POS-0061').debt = 0;
  const snap = structuredClone({ n: pos(s.data, 'POS-0061').notice, e: s.data.posEvents['POS-0061'], a: s.data.audit });
  assert.deepEqual(applyResend(s, 'POS-0061', 'Other', NOW), { ok: false });
  assert.deepEqual({ n: pos(s.data, 'POS-0061').notice, e: s.data.posEvents['POS-0061'], a: s.data.audit }, snap);
  assert.equal(MAT_TEXT.stale, 'Changed by another action. Try again.');
});

test('AC40: 대상 없음, Repaid, notice null, Alert 단계 부족, Liquidatable 아님이면 아무것도 바꾸지 않는다', () => {
  const cases: Array<(s: AppState) => void> = [
    (s) => {
      s.data.positions = s.data.positions.filter((p) => p.id !== 'POS-0061');
    },
    (s) => {
      pos(s.data, 'POS-0061').status = 'Repaid';
    },
    (s) => {
      pos(s.data, 'POS-0061').notice = null;
    },
    (s) => {
      (pos(s.data, 'POS-0061').notice as { t: string }).t = 'Alert 2';
    },
    (s) => {
      (pos(s.data, 'POS-0061').notice as { t: string }).t = 'Liquidatable';
    },
  ];
  for (const [i, change] of cases.entries()) {
    const s = stateWith();
    change(s);
    const snap = JSON.stringify({ p: s.data.positions, e: s.data.posEvents, a: s.data.audit });
    assert.deepEqual(applyResend(s, 'POS-0061', 'Other', NOW), { ok: false }, String(i));
    assert.equal(JSON.stringify({ p: s.data.positions, e: s.data.posEvents, a: s.data.audit }), snap, String(i));
  }
});

test('AC40: 실행 시점 값을 기록한다(모달을 연 뒤 알림 종류가 바뀌어도 조건이 맞으면 새 값 기준)', () => {
  const s = stateWith();
  (pos(s.data, 'POS-0061').notice as { t: string }).t = 'Alert 1'; // POS-0061 LTV 50.78% → 단계 1
  assert.equal(applyResend(s, 'POS-0061', 'Other', NOW).ok, true);
  assert.equal(pos(s.data, 'POS-0061').notice?.t, 'Alert 1');
});

test('AC41 6장: 같은 포지션을 차례로 두 번 확인하면 사건 이력과 감사 기록이 2건 더해진다', () => {
  const s = stateWith();
  const before = s.data.posEvents['POS-0061'].length;
  assert.equal(applyResend(s, 'POS-0061', 'Other', NOW).ok, true);
  s.role = 'appr';
  assert.equal(applyResend(s, 'POS-0061', 'Oracle issue', NOW + 60000).ok, true);
  assert.equal(s.data.posEvents['POS-0061'].length, before + 2);
  assert.equal(s.data.audit.length, 2);
  assert.deepEqual(s.data.audit.map((a) => [a.who, a.reason, a.at]), [['Sara Kim', 'Oracle issue', '11-17 08:24'], ['Ops Lee', 'Other', '11-17 08:23']]);
});

test('AC34 R10: 확인하지 않으면 데이터는 그대로다(applyResend를 부르지 않는 한 상태가 바뀌지 않음)', () => {
  const s = stateWith();
  const snap = JSON.stringify(s.data);
  page(s.data);
  resendDesc(pos(s.data, 'POS-0066'));
  assert.equal(JSON.stringify(s.data), snap);
});

test('AC6 AC7: 만기일이 늦은 포지션이 배열 앞에 있어도 이른 만기가 위, 같은 만기는 배열 순서', () => {
  const d = data();
  addMarket(d, 'MKT-A', '2026-11-12');
  addMarket(d, 'MKT-C', '2026-11-22');
  d.positions = [
    { ...base(d), id: 'POS-3', mkt: 'MKT-C' },
    { ...base(d), id: 'POS-2a' },
    { ...base(d), id: 'POS-1', mkt: 'MKT-A' },
    { ...base(d), id: 'POS-2b' },
    { ...base(d), id: 'POS-0', mkt: 'MKT-A' },
  ];
  assert.deepEqual(rowIds(d), ['POS-1', 'POS-0', 'POS-2a', 'POS-2b', 'POS-3']);
});

test('AC18: D-day 값이 1 이상이면 D-day 칸에 강조 class가 없다', () => {
  assert.match(tr(SAMPLE, 'POS-0061'), /<td class="c-dday">D-3<\/td>/);
});

test('AC23 AC39: debt 0이면 담보 평가액이 0이어도 알림 단계 0', () => {
  const d = only({ qty: 0, debt: 0 });
  assert.equal(alertLevel(pos(d, 'POS-X'), d), 0);
});

test('AC23: 알림 단계는 그 포지션 담보의 a1, a2로 구한다(BUIDL a2 46)', () => {
  const d = only({ qty: 1000, debt: 460 });
  (d.markets.find((m) => m.id === 'MKT-1120') as Mkt).col = 'BUIDL';
  // BUIDL 가격 1 → 평가액 1000, LTV 46% = BUIDL a2. ACRED 기준(a2 52)이면 2가 아니다
  assert.equal(alertLevel(pos(d, 'POS-X'), d), 2);
});
