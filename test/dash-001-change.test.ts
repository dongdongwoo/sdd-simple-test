// DASH-001 스펙 변경 단위 테스트(AC32~AC34, EX28~EX30, E11~E13).
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE } from '../web/data/sample.ts';
import type { DashData } from '../web/lib/dashboard.ts';
import { dec, gradeOf } from '../web/lib/dashboard.ts';
import { dashboardHtml } from '../web/views/dashboard.ts';
import { createState } from '../web/lib/state.ts';

type Sample = typeof SAMPLE;

function sample(): Sample {
  return structuredClone(SAMPLE);
}

function pos(d: Sample, id: string): Sample['positions'][number] {
  const p = d.positions.find((x) => x.id === id);
  if (!p) throw new Error(id);
  return p;
}

const strip = (s: string): string => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');

function view(d: DashData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of dashboardHtml(d).matchAll(/<span class="k">(.*?)<\/span><span class="v">(.*?)<\/span><\/div>/g)) {
    out[strip(m[1] ?? '')] = strip(m[2] ?? '').replace(/\s+/g, ' ').trim();
  }
  return out;
}

const grades = (d: DashData): string[] => [...dashboardHtml(d).matchAll(/<span class="badge \w+">([^<]*)<\/span>/g)].map((m) => m[1] ?? '');

/** 숫자의 가장 짧은 십진 표기에서 소수 자릿수. */
const decimals = (n: number): number => dec(n).e;

// ---- AC32 ----
test('AC32: 카드는 class card dash-card인 section이고 data-card가 earn, borrow, markets 순서다', () => {
  const h = dashboardHtml(SAMPLE);
  const secs = [...h.matchAll(/<section class="card dash-card" data-card="(\w+)">/g)].map((m) => m[1]);
  assert.deepEqual(secs, ['earn', 'borrow', 'markets']);
  assert.equal((h.match(/<section\b/g) ?? []).length, 3);
});

test('AC32: 수치 한 줄은 kv-row 안에 라벨 span.k와 값 span.v로 있다(12줄)', () => {
  const h = dashboardHtml(SAMPLE);
  const rows = [...h.matchAll(/<div class="kv-row"><span class="k">([^<]*)<\/span><span class="v">/g)].map((m) => strip(m[1] ?? ''));
  assert.deepEqual(rows, [
    'TVL',
    'Depositors',
    'Liquidity warnings',
    'Borrowed',
    'Active positions',
    'Grade',
    'LP supplied',
    'Active markets',
    'Pending registration',
    'New borrow blocked',
    'Maturing in 7 days',
    'Oracle delayed · paused',
  ]);
  assert.equal((h.match(/class="kv-row"/g) ?? []).length, 12);
});

// ---- AC33, EX28 ----
test('AC6 AC7 AC33 EX28: debt 0.000001(최소 단위 1)인 포지션도 Active로 센다', () => {
  const d = sample();
  pos(d, 'POS-0102').debt = 0.000001;
  const v = view(d);
  assert.equal(v['Active positions'], '7');
  assert.equal(v['Borrowed'], 'USDC 41,955');
  assert.deepEqual(grades(d), ['S 3', 'N 0', 'C 3', 'L 1']);
});

test('AC33: 최소 단위 금액을 자르거나 반올림하지 않고 더한다(0.499999 + 0.000001 = 0.5 → 1)', () => {
  const d = sample();
  const base = pos(d, 'POS-0102');
  // 0.499999 + 0.000001 = 0.5 → 표시 반올림 1
  d.positions = [
    { ...base, id: 'A', debt: 0.499999 },
    { ...base, id: 'B', debt: 0.000001 },
  ];
  assert.equal(view(d)['Borrowed'], 'USDC 1');
  assert.equal(view(d)['Active positions'], '2');
  // 0.499999만이면 0
  d.positions = [{ ...base, id: 'A', debt: 0.499999 }];
  assert.equal(view(d)['Borrowed'], 'USDC 0');
});

test('AC33: tvl·avail은 소수 12자리(백만 단위의 최소 단위)까지 그대로 더하고 비교한다', () => {
  const d = sample();
  // 표시 반올림 경계: 합 0.05 → 0.1, 합 0.049999999999 → 0.0
  d.vaults = [
    { ...d.vaults[0]!, tvl: 0.049999999999, avail: 0.004999999999 },
    { ...d.vaults[1]!, tvl: 0.000000000001, avail: 0.000000000001 },
  ];
  // 합 0.05 → "0.1"
  assert.equal(view(d)['TVL'], 'USDC 0.1M');
  // 첫 볼트: avail × 10 = 0.04999999999 < 0.049999999999 → 경고, 두 번째: 0.00000000001 < 0.000000000001 아님
  assert.equal(view(d)['Liquidity warnings'], '1');
  d.vaults = [{ ...d.vaults[0]!, tvl: 0.049999999999, avail: 0.004999999999 }];
  assert.equal(view(d)['TVL'], 'USDC 0.0M');
});

test('AC33: sup도 최소 단위로 그대로 더한다(0.499999 + 0.000001 → 1)', () => {
  const d = sample();
  const row = d.lps['MKT-1209'][0]!;
  const data: DashData = { ...d, lps: { X: [{ ...row, st: 'Active', sup: 0.499999 }, { ...row, st: 'Active', sup: 0.000001 }] } };
  assert.equal(view(data)['LP supplied'], 'USDC 1');
});

// ---- AC34, EX29, EX30 ----
test('AC8 AC34 EX29: 담보 평가액 0.0000029를 자르지 않고 써서 POS-0110은 Safe', () => {
  const d = sample();
  const p = pos(d, 'POS-0110');
  p.qty = 1;
  p.debt = 0.000001;
  d.price.tAAPL = 0.0000029;
  assert.equal(gradeOf(p, d), 'Safe');
  assert.deepEqual(grades(d), ['S 3', 'N 0', 'C 3', 'L 1']);
});

test('AC8 AC34 EX30: qty 3 × price 0.1을 정확히 0.3으로 곱해 LLTV 55 경계에서 POS-0110은 Liquidatable', () => {
  const d = sample();
  const p = pos(d, 'POS-0110');
  p.qty = 3;
  p.debt = 0.165;
  d.price.tAAPL = 0.1;
  assert.ok(3 * 0.1 !== 0.3, '부동소수 곱은 0.3이 아니다(전제)');
  assert.equal(gradeOf(p, d), 'Liquidatable');
  assert.deepEqual(grades(d), ['S 2', 'N 0', 'C 3', 'L 2']);
});

test('AC34: lltv·a1·max의 자릿수를 제한하지 않고 경계를 정확히 비교한다(POS-0077 LTV 정확히 35)', () => {
  const d = sample();
  const p = pos(d, 'POS-0077');
  const m = d.markets.find((x) => x.id === p.mkt)!;
  const c = d.collat.find((x) => x.a === m.col)!;
  c.max = 35.0000000001;
  assert.equal(gradeOf(p, d), 'Safe');
  c.max = 34.9999999999;
  assert.equal(gradeOf(p, d), 'Normal');
  c.a1 = 35.0000000001;
  assert.equal(gradeOf(p, d), 'Normal');
  c.a1 = 34.9999999999;
  assert.equal(gradeOf(p, d), 'Caution');
  m.lltv = 35.0000000001;
  assert.equal(gradeOf(p, d), 'Caution');
  m.lltv = 35;
  assert.equal(gradeOf(p, d), 'Liquidatable');
});

test('AC34: qty·price가 소수 자릿수가 많아도 담보 평가액을 자르지 않는다(평가액 0.00000123456789)', () => {
  const d = sample();
  const p = pos(d, 'POS-0110');
  const m = d.markets.find((x) => x.id === p.mkt)!;
  const c = d.collat.find((x) => x.a === m.col)!;
  p.qty = 0.0123456789;
  d.price.tAAPL = 0.0001;
  // 평가액 0.00000123456789. debt 0.000001이면 LTV = 0.0001 ÷ 0.00000123456789 ≈ 81.00000073
  p.debt = 0.000001;
  m.lltv = 81.0000008; // 평가액 × lltv = 0.00010000000007765 > 0.0001 → LLTV 미만, a1 81이면 0.00009999999909 ≤ 0.0001 → Caution
  c.a1 = 81;
  c.max = 40;
  assert.equal(gradeOf(p, d), 'Caution');
  m.lltv = 81.0000007; // 평가액 × lltv = 0.00009999999995 < 0.0001 → Liquidatable
  assert.equal(gradeOf(p, d), 'Liquidatable');
});

// ---- E11, E13: 계약 밖 입력은 앞단(web/data/)이 막는다 ----
function contractData(): Array<[string, DashData]> {
  return [
    ['SAMPLE', SAMPLE],
    ['createState().data', createState().data],
  ];
}

function amounts(d: DashData): Array<[string, number, number]> {
  // [이름, 값, 허용 소수 자릿수]
  const out: Array<[string, number, number]> = [];
  d.vaults.forEach((v, i) => {
    out.push([`vaults[${i}].tvl`, v.tvl, 12], [`vaults[${i}].avail`, v.avail, 12]);
  });
  d.positions.forEach((p, i) => out.push([`positions[${i}].debt`, p.debt, 6]));
  for (const [k, rows] of Object.entries(d.lps)) rows.forEach((l, i) => out.push([`lps.${k}[${i}].sup`, l.sup, 6]));
  return out;
}

test('E11: 앞단 데이터(web/data/)에 음수 금액·수량이 없다(5.1 입력 계약)', () => {
  for (const [name, d] of contractData()) {
    const nums: Array<[string, number]> = [
      ...amounts(d).map(([k, v]): [string, number] => [k, v]),
      ...d.vaults.map((v, i): [string, number] => [`vaults[${i}].dapN`, v.dapN]),
      ...d.positions.map((p, i): [string, number] => [`positions[${i}].qty`, p.qty]),
      ...Object.entries(d.price).map(([k, v]): [string, number] => [`price.${k}`, v]),
    ];
    for (const [k, v] of nums) assert.ok(v >= 0, `${name} ${k} ${v}`);
  }
});

test('E13: 앞단 데이터(web/data/)의 금액은 USDC 최소 단위 자릿수 이내다(debt·sup 6자리, tvl·avail 12자리)', () => {
  for (const [name, d] of contractData()) {
    for (const [k, v, max] of amounts(d)) assert.ok(decimals(v) <= max, `${name} ${k} ${v}`);
  }
});

// ---- E12 ----
test('E12: 금액 합이 매우 커도 상한 없이 정확한 합을 fmt로 표시한다', () => {
  const d = sample();
  const base = pos(d, 'POS-0102');
  d.positions = [
    { ...base, id: 'A', debt: 400000000000000.5 },
    { ...base, id: 'B', debt: 100000000000000.25 },
  ];
  // 합 500,000,000,000,000.75 → 표시 반올림 500,000,000,000,001
  assert.equal(view(d)['Borrowed'], 'USDC 500,000,000,000,001');
  d.vaults = [
    { ...d.vaults[0]!, tvl: 123456789012, avail: 123456789012 },
    { ...d.vaults[1]!, tvl: 1, avail: 1 },
  ];
  assert.equal(view(d)['TVL'], 'USDC 123,456,789,013.0M');
});
