// DASH-001 Dashboard 단위 테스트. 화면 HTML 문자열과 계산 함수를 검사한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE } from '../web/data/sample.ts';
import type { DashData } from '../web/lib/dashboard.ts';
import { dday, dec, gradeOf, mStatus, oracleIssue, roundFixed } from '../web/lib/dashboard.ts';
import { DASH_OPEN_IDS, dashboardHtml } from '../web/views/dashboard.ts';
import { createState } from '../web/lib/state.ts';
import { formatHash, resolveRoute } from '../web/lib/route.ts';

type Sample = typeof SAMPLE;

/** SAMPLE의 깊은 복사본. 테스트가 값을 바꿔도 원본은 그대로다. */
function sample(): Sample {
  return structuredClone(SAMPLE);
}

function pos(d: Sample, id: string): Sample['positions'][number] {
  const p = d.positions.find((x) => x.id === id);
  if (!p) throw new Error(id);
  return p;
}

function mkt(d: Sample, id: string): Sample['markets'][number] {
  const m = d.markets.find((x) => x.id === id);
  if (!m) throw new Error(id);
  return m;
}

function vault(d: Sample, id: string): Sample['vaults'][number] {
  const v = d.vaults.find((x) => x.id === id);
  if (!v) throw new Error(id);
  return v;
}

const strip = (s: string): string => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');

/** 카드별 라벨 → 값 글자. */
function values(html: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of html.matchAll(/<span class="k">(.*?)<\/span><span class="v">(.*?)<\/span><\/div>/g)) {
    out[strip(m[1] ?? '')] = strip(m[2] ?? '').replace(/\s+/g, ' ').trim();
  }
  return out;
}

/** Grade 배지 [색조, 글자] 목록. */
function badges(html: string): Array<[string, string]> {
  return [...html.matchAll(/<span class="badge (\w+)">([^<]*)<\/span>/g)].map((m) => [m[1] ?? '', m[2] ?? '']);
}

function cards(html: string): string[] {
  return [...html.matchAll(/<section class="card dash-card"[\s\S]*?<\/section>/g)].map((m) => m[0]);
}

const view = (d: DashData): Record<string, string> => values(dashboardHtml(d));
const grades = (d: DashData): string[] => badges(dashboardHtml(d)).map(([, t]) => t);

// ---- AC1, AC2: 제목, 부제, 카드 ----
test('AC1: H1 Dashboard, 부제, H2가 Earn·Borrow·Markets 순서인 카드 3개', () => {
  const h = dashboardHtml(SAMPLE);
  assert.match(h, /<h1[^>]*>Dashboard<\/h1>/);
  assert.ok(h.includes('<div class="sub">Earn · Borrow · Markets</div>'));
  const cs = cards(h);
  assert.equal(cs.length, 3);
  assert.deepEqual(
    cs.map((c) => strip(/<h2[^>]*>(.*?)<\/h2>/.exec(c)?.[1] ?? '')),
    ['Earn', 'Borrow', 'Markets'],
  );
});

test('AC2: 카드마다 글자가 Open인 버튼이 정확히 1개', () => {
  for (const d of [sample(), emptyData()]) {
    for (const c of cards(dashboardHtml(d))) {
      const btns = [...c.matchAll(/<button[^>]*>(.*?)<\/button>/g)].map((m) => m[1]);
      assert.deepEqual(btns, ['Open']);
    }
  }
});

// ---- Earn ----
test('AC3 AC4 AC5 EX1: TVL USDC 15.5M, Depositors 184, Liquidity warnings 1', () => {
  const v = view(SAMPLE);
  assert.equal(v['TVL'], 'USDC 15.5M');
  assert.equal(v['Depositors'], '184');
  assert.equal(v['Liquidity warnings'], '1');
});

test('AC3: TVL 합은 정확한 십진 합을 표시할 때 한 번만 반올림한다(1.15 + 0.2 = 1.35 → 1.4)', () => {
  const d = sample();
  vault(d, 'VLT-001').tvl = 1.15;
  vault(d, 'VLT-002').tvl = 0.2;
  assert.ok(1.15 + 0.2 < 1.35, '부동소수 합은 1.35보다 작다(전제)');
  assert.equal(view(d)['TVL'], 'USDC 1.4M');
});

test('AC5 EX17: avail × 10이 tvl과 같으면 경고에서 뺀다(0.25, 2.5)', () => {
  const d = sample();
  vault(d, 'VLT-002').tvl = 2.5;
  assert.equal(view(d)['Liquidity warnings'], '0');
});

test('AC5: avail ÷ tvl이 부동소수로는 0.1보다 작아도 정확히 0.1이면 세지 않는다(0.31, 3.1)', () => {
  const d = sample();
  vault(d, 'VLT-002').avail = 0.31;
  vault(d, 'VLT-002').tvl = 3.1;
  assert.ok(0.31 / 3.1 < 0.1, '부동소수 나눗셈은 0.1보다 작다(전제)');
  assert.equal(view(d)['Liquidity warnings'], '0');
});

test('AC5: avail × 10이 tvl보다 작으면 센다', () => {
  const d = sample();
  vault(d, 'VLT-001').avail = 1.23;
  assert.equal(view(d)['Liquidity warnings'], '2');
});

test('AC3 AC5 E4 EX19: tvl 0인 볼트는 경고에 세지 않고 TVL 합에 0으로 더한다', () => {
  const d = sample();
  vault(d, 'VLT-002').tvl = 0;
  vault(d, 'VLT-002').avail = 0;
  const v = view(d);
  assert.equal(v['TVL'], 'USDC 12.4M');
  assert.equal(v['Liquidity warnings'], '0');
});

test('AC4 AC23 EX22: Depositors는 dapN 합을 fmt(n, 0)으로 쓴다', () => {
  const d = sample();
  vault(d, 'VLT-001').dapN = 1142;
  assert.equal(view(d)['Depositors'], '1,184');
});

// ---- Borrow ----
test('AC6 AC7 EX2: Borrowed USDC 42,955, Active positions 7', () => {
  const v = view(SAMPLE);
  assert.equal(v['Borrowed'], 'USDC 42,955');
  assert.equal(v['Active positions'], '7');
});

test('AC6 AC7 AC8 EX16: debt 0인 포지션은 Active positions, Borrowed, Grade에서 뺀다', () => {
  const d = sample();
  pos(d, 'POS-0102').debt = 0;
  const v = view(d);
  assert.equal(v['Active positions'], '6');
  assert.equal(v['Borrowed'], 'USDC 41,955');
  assert.deepEqual(grades(d), ['S 2', 'N 0', 'C 3', 'L 1']);
});

test('AC6: status가 Active가 아니면 세지 않는다', () => {
  const d = sample();
  pos(d, 'POS-0102').status = 'Liquidated';
  assert.equal(view(d)['Active positions'], '6');
  assert.equal(view(d)['Borrowed'], 'USDC 41,955');
});

test('AC7: Borrowed는 정확한 합을 한 번만 반올림한다(3.3 + 0.05 + 0.15 = 3.5 → 4)', () => {
  const d = sample();
  const base = pos(d, 'POS-0102');
  d.positions = [
    { ...base, id: 'A', debt: 3.3 },
    { ...base, id: 'B', debt: 0.05 },
    { ...base, id: 'C', debt: 0.15 },
  ];
  assert.ok(3.3 + 0.05 + 0.15 < 3.5, '부동소수 합은 3.5보다 작다(전제)');
  assert.equal(view(d)['Borrowed'], 'USDC 4');
});

test('AC8 EX3: Grade 배지 S 3, N 0, C 3, L 1 순서와 GT 색조', () => {
  assert.equal(view(SAMPLE)['Grade'], 'S 3 N 0 C 3 L 1');
  assert.deepEqual(badges(dashboardHtml(SAMPLE)), [
    ['ok', 'S 3'],
    ['neu', 'N 0'],
    ['warn', 'C 3'],
    ['bad', 'L 1'],
  ]);
});

test('AC8 EX15: LTV 경계(Max 초과 Normal, Alert 1 이상 Caution, LLTV 이상 Liquidatable)', () => {
  const cases: Array<[number, string[]]> = [
    [17501, ['S 2', 'N 1', 'C 3', 'L 1']],
    [20000, ['S 2', 'N 0', 'C 4', 'L 1']],
    [25000, ['S 2', 'N 0', 'C 3', 'L 2']],
  ];
  for (const [debt, want] of cases) {
    const d = sample();
    pos(d, 'POS-0077').debt = debt;
    assert.deepEqual(grades(d), want, String(debt));
  }
});

test('AC8: LTV가 Max와 같으면 Safe(POS-0077 LTV 35)', () => {
  const d = sample();
  assert.equal(gradeOf(pos(d, 'POS-0077'), d), 'Safe');
  pos(d, 'POS-0077').debt = 17500.000001;
  assert.equal(gradeOf(pos(d, 'POS-0077'), d), 'Normal');
});

test('AC8: LTV 경계는 정수 비교로 한다(qty 3 × price 0.1, debt 0.165, LLTV 55 → 정확히 55라 Liquidatable)', () => {
  const d = sample();
  d.price.ACRED = 0.1;
  const p = pos(d, 'POS-0102');
  p.qty = 3;
  p.debt = 0.165;
  assert.ok((0.165 / (3 * 0.1)) * 100 < 55, '부동소수 LTV는 55보다 작다(전제)');
  assert.equal(gradeOf(p, d), 'Liquidatable');
});

test('AC9 EX4: LP supplied는 st Active 행의 sup 합(USDC 3,700,000)', () => {
  assert.equal(view(SAMPLE)['LP supplied'], 'USDC 3,700,000');
});

test('AC9 E3: st가 Matured, Repaid, null인 행은 더하지 않는다', () => {
  const d = sample();
  const rows = d.lps['MKT-1209'];
  for (const r of rows) if (r.st === null) r.sup = 999999;
  for (const r of d.lps['MKT-1031']) r.sup = 999999;
  assert.equal(view(d)['LP supplied'], 'USDC 3,700,000');
  const i = rows.findIndex((r) => r.st === null);
  const turned: DashData = { ...d, lps: { ...d.lps, 'MKT-1209': rows.map((r, j) => (j === i ? { ...r, st: 'Active' } : r)) } };
  assert.equal(view(turned)['LP supplied'], 'USDC 4,699,999');
});

// ---- Markets ----
test('AC10~AC14 EX5: Active 5, Pending 0, blocked 1, Maturing 1, Oracle 2', () => {
  const v = view(SAMPLE);
  assert.equal(v['Active markets'], '5');
  assert.equal(v['Pending registration'], '0');
  assert.equal(v['New borrow blocked'], '1');
  assert.equal(v['Maturing in 7 days'], '1');
  assert.equal(v['Oracle delayed · paused'], '2');
});

test('AC11 EX6 EX7: In Review mkt_register 요청이 있는 Unregistered 마켓만 Pending', () => {
  const add = (status: string): DashData => ({
    ...sample(),
    requests: [...SAMPLE.requests, { type: 'mkt_register', payload: { id: 'MKT-0909' }, status }],
  });
  assert.equal(view(add('In Review'))['Pending registration'], '1');
  assert.equal(view(add('In Review'))['Active markets'], '5');
  assert.equal(view(add('Approved'))['Pending registration'], '0');
});

test('AC11: 요청 type이 다르거나 payload.id가 다른 마켓이면 Pending이 아니다', () => {
  const d = sample();
  const data: DashData = {
    ...d,
    requests: [
      { type: 'settings', payload: { id: 'MKT-0909' }, status: 'In Review' },
      { type: 'mkt_register', payload: { id: 'MKT-XXXX' }, status: 'In Review' },
    ],
  };
  assert.equal(view(data)['Pending registration'], '0');
  assert.equal(mStatus(mkt(d, 'MKT-0909'), data), 'Unregistered');
});

test('AC12 EX8: Matured 마켓은 blocked여도 세지 않는다', () => {
  const d = sample();
  mkt(d, 'MKT-1031').blocked = true;
  assert.equal(view(d)['New borrow blocked'], '1');
});

test('AC12: Unregistered·Pending 마켓은 blocked여도 세지 않는다', () => {
  const d = sample();
  mkt(d, 'MKT-0909').blocked = true;
  mkt(d, 'MKT-0612').blocked = true;
  const data: DashData = { ...d, requests: [{ type: 'mkt_register', payload: { id: 'MKT-0909' }, status: 'In Review' }] };
  assert.equal(view(data)['New borrow blocked'], '1');
});

test('AC13 EX9 EX10 EX11: dday 7은 세고 8과 -1은 세지 않는다', () => {
  const at = (mat: string): Record<string, string> => {
    const d = sample();
    mkt(d, 'MKT-1120').mat = mat;
    return view(d);
  };
  assert.equal(at('2026-11-24')['Maturing in 7 days'], '1');
  assert.equal(at('2026-11-25')['Maturing in 7 days'], '0');
  const past = at('2026-11-16');
  assert.equal(past['Active markets'], '4');
  assert.equal(past['Maturing in 7 days'], '0');
});

test('AC13 EX25: 날짜 차이는 UTC 날짜로 센다(13:00 기준, 만기 8일 뒤)', () => {
  const d = sample();
  d.today = '2026-11-17T13:00:00.000Z';
  mkt(d, 'MKT-1120').mat = '2026-11-25';
  assert.equal(view(d)['Maturing in 7 days'], '0');
  assert.equal(dday('2026-11-25', d.today), 8);
  assert.equal(dday('2026-11-17', '2026-11-17T23:59:59.000Z'), 0);
});

test('AC14 EX12 EX13: 주식 피드 지연은 장중일 때만 센다', () => {
  const d = sample();
  d.oraclePaused.tAAPL = false;
  assert.equal(view(d)['Oracle delayed · paused'], '1');
  d.equityOpen = true;
  assert.equal(view(d)['Oracle delayed · paused'], '2');
});

test('AC14 AC16 EX14: NAV 담보 지연은 장외에도 센다, Matured 마켓은 빼고 한 마켓은 한 번', () => {
  const d = sample();
  d.oracleDelay.ACRED = true;
  assert.equal(view(d)['Oracle delayed · paused'], '5');
  d.oraclePaused.ACRED = true;
  assert.equal(view(d)['Oracle delayed · paused'], '5');
});

test('AC15: 정지가 우선하고, 주식 피드는 장외 지연을 세지 않는다', () => {
  const d = sample();
  const base = { collat: d.collat, equityOpen: false };
  const f = (paused: boolean, delay: boolean, equityOpen: boolean, a = 'tAAPL'): boolean =>
    oracleIssue(a, { ...base, equityOpen, oraclePaused: { [a]: paused }, oracleDelay: { [a]: delay } });
  assert.equal(f(true, false, false), true);
  assert.equal(f(true, true, false), true);
  assert.equal(f(false, true, false), false);
  assert.equal(f(false, true, true), true);
  assert.equal(f(false, false, true), false);
});

test('AC16 E2: feed 없는 담보는 장외에도 지연을 센다', () => {
  const d = sample();
  for (const a of ['ACRED', 'BUIDL']) {
    assert.equal(oracleIssue(a, { collat: d.collat, equityOpen: false, oraclePaused: { [a]: false }, oracleDelay: { [a]: true } }), true, a);
    assert.equal(oracleIssue(a, { collat: d.collat, equityOpen: false, oraclePaused: { [a]: false }, oracleDelay: { [a]: false } }), false, a);
  }
});

// ---- 이동 ----
test('AC17: [Open]은 earn, borrow, markets로 이동하고 Borrow는 All, Markets는 Markets 탭으로 열린다', () => {
  const cs = cards(dashboardHtml(SAMPLE));
  assert.deepEqual(
    cs.map((c) => /data-nav="(\w+)"/.exec(c)?.[1]),
    ['earn', 'borrow', 'markets'],
  );
  const data = createState().data;
  assert.equal(resolveRoute(formatHash('earn'), 'ops', data).key, 'earn');
  assert.equal(resolveRoute(formatHash('borrow'), 'ops', data).tab, 'All');
  assert.equal(resolveRoute(formatHash('markets'), 'ops', data).tab, 'Markets');
});

// ---- 2단계 요소 ----
test('AC18: Needs attention 글자와 표가 없다', () => {
  const h = dashboardHtml(SAMPLE);
  assert.ok(!h.includes('Needs attention'));
  assert.ok(!h.includes('<table'));
});

test('AC20: equityOpen false여도 Market closed 글자가 없다', () => {
  const d = sample();
  d.equityOpen = false;
  assert.ok(!dashboardHtml(d).includes('Market closed'));
  d.equityOpen = true;
  assert.ok(!dashboardHtml(d).includes('Market closed'));
});

// ---- AC19, AC21 ----
test('AC19 EX18: 오라클 값만 바꿔도 Grade 건수는 같다', () => {
  const d = sample();
  for (const k of Object.keys(d.oracleDelay) as Array<keyof Sample['oracleDelay']>) {
    d.oracleDelay[k] = false;
    d.oraclePaused[k] = false;
  }
  d.equityOpen = true;
  assert.deepEqual(grades(d), ['S 3', 'N 0', 'C 3', 'L 1']);
  assert.equal(view(d)['Oracle delayed · paused'], '0');
  const e = sample();
  for (const k of Object.keys(e.oracleDelay) as Array<keyof Sample['oracleDelay']>) {
    e.oracleDelay[k] = true;
    e.oraclePaused[k] = true;
  }
  assert.deepEqual(grades(e), ['S 3', 'N 0', 'C 3', 'L 1']);
});

test('AC21 EX20: 담보 평가액 0인 포지션은 L로 세고 Active positions, Borrowed에도 센다', () => {
  const d = sample();
  pos(d, 'POS-0102').qty = 0;
  const v = view(d);
  assert.equal(v['Active positions'], '7');
  assert.equal(v['Borrowed'], 'USDC 42,955');
  assert.deepEqual(grades(d), ['S 2', 'N 0', 'C 3', 'L 2']);
});

test('AC21 EX21 E10: price에 담보 키가 없으면 L로 센다', () => {
  const d = sample();
  const { tAAPL: _drop, ...rest } = d.price;
  const data: DashData = { ...d, price: rest };
  assert.deepEqual(grades(data), ['S 2', 'N 0', 'C 3', 'L 2']);
  assert.equal(view(data)['Active positions'], '7');
});

// ---- AC22, AC23 ----
test('AC22: [Open] 버튼 3개는 서로 다른 고정 id를 가지고 데이터가 바뀌어도 같다', () => {
  const ids = (d: DashData): string[] => cards(dashboardHtml(d)).map((c) => /<button[^>]*id="([^"]+)"/.exec(c)?.[1] ?? '');
  const a = ids(SAMPLE);
  assert.deepEqual(a, [DASH_OPEN_IDS.earn, DASH_OPEN_IDS.borrow, DASH_OPEN_IDS.markets]);
  assert.equal(new Set(a).size, 3);
  assert.deepEqual(ids(emptyData()), a);
  const d = sample();
  pos(d, 'POS-0077').debt = 25000;
  assert.deepEqual(ids(d), a);
});

test('AC23: 정수 값은 천 단위 구분을 넣는다', () => {
  const d = sample();
  const base = pos(d, 'POS-0102');
  const m = mkt(d, 'MKT-0309B');
  d.positions = Array.from({ length: 1234 }, (_, i) => ({ ...base, id: `P${i}` }));
  d.markets = [...d.markets, ...Array.from({ length: 1200 }, (_, i) => ({ ...m, id: `M${i}` }))];
  const v = view(d);
  assert.equal(v['Active positions'], '1,234');
  assert.deepEqual(grades(d), ['S 1,234', 'N 0', 'C 0', 'L 0']);
  assert.equal(v['Active markets'], '1,205');
  assert.equal(v['New borrow blocked'], '1,201');
  assert.equal(v['Oracle delayed · paused'], '1,202');
});

// ---- AC25 ----
test('AC25: 경고 수치가 0이 아니어도 배지 없이 보이고 배지는 Grade 4개뿐이다', () => {
  const h = dashboardHtml(SAMPLE);
  const v = values(h);
  assert.notEqual(v['Liquidity warnings'], '0');
  assert.notEqual(v['New borrow blocked'], '0');
  assert.notEqual(v['Oracle delayed · paused'], '0');
  assert.equal((h.match(/class="badge /g) ?? []).length, 4);
  for (const label of ['Liquidity warnings', 'New borrow blocked', 'Oracle delayed · paused']) {
    assert.ok(h.includes(`<span class="k">${label}</span><span class="v">${v[label]}</span>`), label);
  }
  assert.ok(h.includes('<span class="k">Depositors</span><span class="v">184</span>'));
});

// ---- AC26 ----
test('AC26 EX23: 만기일 당일 08:00이면 만기 경과라 Active에서 빼고 그 포지션은 L', () => {
  const d = sample();
  mkt(d, 'MKT-1120').mat = '2026-11-17';
  mkt(d, 'MKT-1120').blocked = true;
  d.oracleDelay.ACRED = true;
  const v = view(d);
  assert.equal(v['Active markets'], '4');
  assert.equal(v['Maturing in 7 days'], '0');
  assert.equal(v['New borrow blocked'], '1');
  assert.equal(v['Oracle delayed · paused'], '4');
  assert.deepEqual(grades(d), ['S 3', 'N 0', 'C 1', 'L 3']);
});

test('AC26 EX24: 만기일 전날이면 Active로 센다', () => {
  const d = sample();
  mkt(d, 'MKT-1120').mat = '2026-11-18';
  const v = view(d);
  assert.equal(v['Active markets'], '5');
  assert.equal(v['Maturing in 7 days'], '1');
});

test('AC26 EX26 EX27: 만기일 00:00 UTC부터 만기 경과, 직전 초는 Active', () => {
  const d = sample();
  d.today = '2026-11-20T00:00:00.000Z';
  assert.equal(view(d)['Active markets'], '4');
  assert.equal(view(d)['Maturing in 7 days'], '0');
  d.today = '2026-11-19T23:59:59.000Z';
  assert.equal(view(d)['Active markets'], '5');
  assert.equal(view(d)['Maturing in 7 days'], '1');
});

// ---- E1 ----
function emptyData(): DashData {
  return { ...sample(), vaults: [], positions: [], markets: [], lps: {} };
}

test('E1: 빈 목록이면 오류 없이 0을 그린다', () => {
  const d = emptyData();
  const v = view(d);
  assert.equal(v['TVL'], 'USDC 0.0M');
  assert.equal(v['Depositors'], '0');
  assert.equal(v['Liquidity warnings'], '0');
  assert.equal(v['Borrowed'], 'USDC 0');
  assert.equal(v['Active positions'], '0');
  assert.deepEqual(grades(d), ['S 0', 'N 0', 'C 0', 'L 0']);
  assert.equal(v['LP supplied'], 'USDC 0');
  for (const k of ['Active markets', 'Pending registration', 'New borrow blocked', 'Maturing in 7 days', 'Oracle delayed · paused']) assert.equal(v[k], '0', k);
});

test('R1: 원본 SAMPLE은 바뀌지 않는다', () => {
  const before = JSON.stringify(SAMPLE);
  dashboardHtml(SAMPLE);
  assert.equal(JSON.stringify(SAMPLE), before);
});

// ---- 정확한 십진 계산(4장 용어, Q6 답변) ----
test('AC3 AC7 AC9 Q6: 숫자를 정확한 십진 값으로 읽는다(지수 표기 포함)', () => {
  assert.deepEqual(dec(12.4), { m: 124n, e: 1 });
  assert.deepEqual(dec(42), { m: 42n, e: 0 });
  assert.deepEqual(dec(1.5e-7), { m: 15n, e: 8 });
  assert.deepEqual(dec(1e21), { m: 10n ** 21n, e: 0 });
  assert.throws(() => dec(Number.NaN));
  assert.throws(() => dec(Number.POSITIVE_INFINITY));
});

test('AC3 AC7 AC9 Q6: 표시할 때 한 번 반올림한다(fmt와 같이 절반은 0에서 먼 쪽)', () => {
  assert.equal(roundFixed({ m: 135n, e: 2 }, 1), '1.4');
  assert.equal(roundFixed({ m: 134n, e: 2 }, 1), '1.3');
  assert.equal(roundFixed({ m: 35n, e: 1 }, 0), '4');
  assert.equal(roundFixed({ m: 5n, e: 2 }, 1), '0.1');
  assert.equal(roundFixed({ m: 4n, e: 2 }, 1), '0.0');
  assert.equal(roundFixed({ m: 155n, e: 1 }, 1), '15.5');
  assert.equal(roundFixed({ m: 5n, e: 0 }, 2), '5.00');
  assert.equal(roundFixed({ m: 3700000n, e: 0 }, 0), '3700000');
  assert.equal(roundFixed({ m: 0n, e: 0 }, 1), '0.0');
});

test('AC10 AC11 AC26: mStatus는 저장된 status가 Unregistered일 때만 Pending, Active일 때만 Matured', () => {
  const d = sample();
  const req = [{ type: 'mkt_register', payload: { id: 'MKT-1209' }, status: 'In Review' }];
  assert.equal(mStatus(mkt(d, 'MKT-1209'), { ...d, requests: req }), 'Active');
  assert.equal(mStatus(mkt(d, 'MKT-1031'), d), 'Matured');
  const u = mkt(d, 'MKT-0909');
  u.mat = '2026-01-01';
  assert.equal(mStatus(u, d), 'Unregistered');
  const data: DashData = { ...d, requests: [{ type: 'mkt_register', payload: { id: 'MKT-1209' }, status: 'In Review' }] };
  assert.equal(view(data)['Active markets'], '5');
  assert.equal(view(data)['Pending registration'], '0');
});
