// DASH-001 검증 단위 테스트(검증 담당, 보강 차수 1).
// AC33(금액은 최소 단위 자릿수 이내: debt·sup 6자리, tvl·avail 12자리)과 AC34(qty·price·lltv·a1·max는 자릿수 제한 없음,
// 가장 짧은 십진 표기로 읽은 정확한 값으로 곱하고 비교)를 임의 입력에서 따로 계산한 기준값과 비교한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE } from '../web/data/sample.ts';
import type { DashData } from '../web/lib/dashboard.ts';
import { dashboardHtml } from '../web/views/dashboard.ts';

// ---- HTML 읽기 ----
const strip = (s: string): string => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');

function values(html: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of html.matchAll(/<span class="k">(.*?)<\/span><span class="v">(.*?)<\/span><\/div>/g)) {
    out[strip(m[1] ?? '')] = strip(m[2] ?? '').replace(/\s+/g, ' ').trim();
  }
  return out;
}

const badgeTexts = (html: string): string[] => [...html.matchAll(/<span class="badge \w+">([^<]*)<\/span>/g)].map((m) => m[1] ?? '');

// ---- 난수(씨앗 고정) ----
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

// ---- 기준 계산: 유리수(분자 BigInt, 분모 10^k) ----
interface Q {
  n: bigint;
  k: number; // 값 = n / 10^k
}

/** 숫자의 가장 짧은 십진 표기(String)를 정확한 값으로 읽는다(4장 용어, Q22). 지수 표기도 읽는다. */
function exact(x: number): Q {
  const s = String(x);
  const [mant = '', expPart] = s.toLowerCase().split('e');
  const exp = expPart === undefined ? 0 : parseInt(expPart, 10);
  const neg = mant.startsWith('-');
  const body = neg ? mant.slice(1) : mant;
  const dot = body.indexOf('.');
  const digits = dot < 0 ? body : body.slice(0, dot) + body.slice(dot + 1);
  const fracLen = dot < 0 ? 0 : body.length - dot - 1;
  let k = fracLen - exp;
  let n = BigInt(digits);
  if (k < 0) {
    n *= 10n ** BigInt(-k);
    k = 0;
  }
  return { n: neg ? -n : n, k };
}

/** 최소 단위 정수(10^scale 배). 자릿수를 넘으면 기준 계산 범위 밖이라 테스트 데이터 오류다. */
function units(x: number, scale: number): bigint {
  const q = exact(x);
  if (q.k > scale) throw new Error(`최소 단위 자릿수 초과 ${x}`);
  return q.n * 10n ** BigInt(scale - q.k);
}

const qmul = (a: Q, b: Q): Q => ({ n: a.n * b.n, k: a.k + b.k });
function qcmp(a: Q, b: Q): number {
  const k = Math.max(a.k, b.k);
  const x = a.n * 10n ** BigInt(k - a.k);
  const y = b.n * 10n ** BigInt(k - b.k);
  return x < y ? -1 : x > y ? 1 : 0;
}

const commas = (s: string): string => s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/** 10^scale 배 정수를 소수 digits자리로 반올림(절반은 올림, 0 이상)해 천 단위 구분을 넣는다. */
function show(x: bigint, scale: number, digits: number): string {
  const unit = 10n ** BigInt(scale - digits);
  const q = x / unit;
  const v = (x % unit) * 2n >= unit ? q + 1n : q;
  const s = v.toString().padStart(digits + 1, '0');
  return digits === 0 ? commas(s) : `${commas(s.slice(0, -digits))}.${s.slice(-digits)}`;
}

const DAY = 86400000;
function ddayRef(mat: string, today: string): number {
  const t = new Date(today);
  const base = Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate());
  const [y, m, d] = mat.split('-').map(Number);
  return (Date.UTC(y ?? 0, (m ?? 1) - 1, d ?? 1) - base) / DAY;
}

interface View {
  tvl: string;
  lw: string;
  borrowed: string;
  active: string;
  grades: string[];
  lp: string;
}

function expected(d: DashData): View {
  const actP = d.positions.filter((p) => p.status === 'Active' && units(p.debt, 6) > 0n);
  const g = { S: 0, N: 0, C: 0, L: 0 };
  for (const p of actP) {
    const m = d.markets.find((x) => x.id === p.mkt)!;
    const c = d.collat.find((x) => x.a === m.col)!;
    const price = d.price[m.col];
    if (ddayRef(m.mat, d.today) <= 0 || price === undefined) {
      g.L += 1;
      continue;
    }
    const value = qmul(exact(p.qty), exact(price));
    const debt100 = qmul(exact(p.debt), { n: 100n, k: 0 });
    if (value.n === 0n || qcmp(debt100, qmul(value, exact(m.lltv))) >= 0) g.L += 1;
    else if (qcmp(debt100, qmul(value, exact(c.a1))) >= 0) g.C += 1;
    else if (qcmp(debt100, qmul(value, exact(c.max))) > 0) g.N += 1;
    else g.S += 1;
  }
  const tvl = d.vaults.reduce((s, v) => s + units(v.tvl, 12), 0n);
  const lp = Object.values(d.lps)
    .flat()
    .filter((l) => l.st === 'Active')
    .reduce((s, l) => s + units(l.sup, 6), 0n);
  return {
    tvl: `USDC ${show(tvl, 12, 1)}M`,
    lw: commas(String(d.vaults.filter((v) => units(v.avail, 12) * 10n < units(v.tvl, 12)).length)),
    borrowed: `USDC ${show(actP.reduce((s, p) => s + units(p.debt, 6), 0n), 6, 0)}`,
    active: commas(String(actP.length)),
    grades: [`S ${g.S}`, `N ${g.N}`, `C ${g.C}`, `L ${g.L}`],
    lp: `USDC ${show(lp, 6, 0)}`,
  };
}

function actual(d: DashData): View {
  const h = dashboardHtml(d);
  const v = values(h);
  return {
    tvl: v['TVL'] ?? '',
    lw: v['Liquidity warnings'] ?? '',
    borrowed: v['Borrowed'] ?? '',
    active: v['Active positions'] ?? '',
    grades: badgeTexts(h),
    lp: v['LP supplied'] ?? '',
  };
}

// ---- 임의 데이터: 계약 안의 자릿수(금액은 최소 단위 이내, 수량·가격·비율은 제한 없음) ----
const ASSETS = ['ACRED', 'BUIDL', 'tAAPL'] as const;

/** 소수 최대 `places`자리의 0 이상 값. 최소 단위 수준의 작은 값도 자주 만든다. */
function amount(r: () => number, maxInt: number, places: number): number {
  const kind = r();
  const scale = 10 ** places;
  if (kind < 0.15) return Math.floor(r() * 50) / scale; // 최소 단위 몇 개
  if (kind < 0.25) return 0;
  const p = Math.floor(r() * (places + 1));
  const v = Number((Math.floor(r() * maxInt * 10 ** p) / 10 ** p).toFixed(p));
  return v;
}

/** 자릿수 제한 없는 값: 부동소수 임의 값(유효 숫자 17자리까지), 아주 작은 값(지수 표기), 짧은 소수. */
function free(r: () => number, max: number): number {
  const kind = r();
  if (kind < 0.3) return r() * max;
  if (kind < 0.45) return (1 + Math.floor(r() * 9)) * 10 ** -(7 + Math.floor(r() * 6)); // 1e-7 ~ 9e-12
  if (kind < 0.6) return Number((r() * max).toFixed(1 + Math.floor(r() * 3)));
  return Math.floor(r() * max * 100) / 100;
}

function gen(r: () => number): DashData {
  const pick = <T>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)] as T;
  const todayMs = Date.UTC(2026, 10, 1) + Math.floor(r() * 30) * DAY + Math.floor(r() * 86400) * 1000;
  const day = (off: number): string => new Date(todayMs + off * DAY).toISOString().slice(0, 10);
  const collat = ASSETS.map((a) => {
    const max = r() < 0.5 ? 30 + free(r, 10) : 30 + Math.floor(r() * 10);
    const a1 = max + (r() < 0.5 ? free(r, 8) : Math.floor(r() * 8));
    return a === 'tAAPL' ? { a, feed: '24/5', max, a1 } : { a, max, a1 };
  });
  const markets = Array.from({ length: 1 + Math.floor(r() * 5) }, (_, i) => {
    const col = pick(ASSETS);
    const c = collat.find((x) => x.a === col)!;
    return { id: `M${i}`, col, mat: day(Math.floor(r() * 20) - 3), lltv: c.a1 + (r() < 0.5 ? free(r, 10) : 1 + Math.floor(r() * 10)), status: pick(['Active', 'Active', 'Unregistered']), blocked: r() < 0.3 };
  });
  const price: Record<string, number> = {};
  for (const a of ASSETS) if (r() > 0.1) price[a] = r() < 0.05 ? 0 : free(r, 300);
  const positions = Array.from({ length: Math.floor(r() * 10) }, () => ({
    status: pick(['Active', 'Active', 'Active', 'Repaid']),
    debt: amount(r, 50000, 6),
    qty: r() < 0.05 ? 0 : free(r, 2000),
    mkt: pick(markets).id,
  }));
  const vaults = Array.from({ length: Math.floor(r() * 5) }, () => {
    const tvl = amount(r, 20, 12);
    // 경계(avail × 10 = tvl)도 만든다. tvl이 12자리면 tvl/10은 13자리가 되므로 그때는 경계를 만들지 않는다.
    const t = exact(tvl);
    const avail = r() < 0.3 && t.k <= 11 ? Number(`${t.n}e-${t.k + 1}`) : amount(r, Math.max(tvl * 0.3, 1e-9), 12);
    return { tvl, avail, dapN: Math.floor(r() * 100) };
  });
  const lps: Record<string, Array<{ st: string | null; sup: number }>> = {};
  for (const m of markets) lps[m.id] = Array.from({ length: Math.floor(r() * 4) }, () => ({ st: pick(['Active', 'Active', 'Matured', null]), sup: amount(r, 2e6, 6) }));
  const flag = (): Record<string, boolean> => Object.fromEntries(ASSETS.map((a) => [a, r() < 0.3]));
  return { today: new Date(todayMs).toISOString(), vaults, positions, markets, collat, price, oracleDelay: flag(), oraclePaused: flag(), equityOpen: r() < 0.5, lps, requests: [] };
}

const N = 500;

test('AC33 AC34 AC3 AC5 AC7 AC8 AC9 (불변식): 최소 단위 금액과 자릿수 제한 없는 수량·가격·비율에서 카드 값이 정확한 계산과 같다', () => {
  const r = rng(20261217);
  for (let i = 0; i < N; i++) {
    const d = gen(r);
    assert.deepEqual(actual(d), expected(d), `입력 ${i}: ${JSON.stringify(d)}`);
  }
});

test('AC34 (불변식): 같은 담보 평가액을 qty와 price로 다르게 나눠도 Grade가 같다(정확한 곱)', () => {
  // qty × price가 정확히 같으면(예: 3 × 0.1 = 0.3 × 1 = 30 × 0.01) Grade 경계 판정이 같아야 한다.
  const r = rng(4242);
  const pairs: Array<Array<[number, number]>> = [
    [[3, 0.1], [0.3, 1], [30, 0.01], [1, 0.3]],
    [[7, 0.1], [0.7, 1], [70, 0.01]],
    [[0.1, 0.7], [0.07, 1], [7, 0.01]],
    [[1.1, 1.1], [1.21, 1], [121, 0.01]],
    [[3, 1e-7], [3e-7, 1], [0.3, 0.000001]],
  ];
  for (let i = 0; i < 300; i++) {
    const set = pairs[Math.floor(r() * pairs.length)]!;
    const value = exact(set[0]![0]);
    const pv = qmul(value, exact(set[0]![1]));
    // 경계값에 정확히 걸리는 debt를 고른다: debt × 100 = 평가액 × 경계 (debt가 6자리 이내일 때만)
    const lltv = 50 + Math.floor(r() * 10);
    const a1 = 40 + Math.floor(r() * 5);
    const max = 30 + Math.floor(r() * 5);
    const bound = [lltv, a1, max][Math.floor(r() * 3)]!;
    const target = qmul(pv, { n: BigInt(bound), k: 2 }); // 평가액 × 경계 ÷ 100
    const debt = target.k <= 6 ? Number(`${target.n}e-${target.k}`) : 0.000001;
    const grades = set.map(([qty, price]) => {
      const d = structuredClone(SAMPLE);
      const p = d.positions.find((x) => x.id === 'POS-0110')!;
      d.positions = [{ ...p, qty, debt }];
      d.price.tAAPL = price;
      const m = d.markets.find((x) => x.id === p.mkt)!;
      m.lltv = lltv;
      const c = d.collat.find((x) => x.a === m.col)!;
      c.a1 = a1;
      c.max = max;
      return badgeTexts(dashboardHtml(d)).join(' ');
    });
    for (const g of grades) assert.equal(g, grades[0], `입력 ${i}: ${JSON.stringify({ set, debt, lltv, a1, max })}`);
  }
});

// ---- 고정 입력 ----

function onePos(qty: number, price: number, debt: number, b: { lltv: number; a1: number; max: number }): string {
  const d = structuredClone(SAMPLE);
  const p = d.positions.find((x) => x.id === 'POS-0110')!;
  d.positions = [{ ...p, qty, debt }];
  d.price.tAAPL = price;
  const m = d.markets.find((x) => x.id === p.mkt)!;
  m.lltv = b.lltv;
  const c = d.collat.find((x) => x.a === m.col)!;
  c.a1 = b.a1;
  c.max = b.max;
  const hit = badgeTexts(dashboardHtml(d)).find((t) => t.endsWith(' 1'));
  return hit?.[0] ?? '';
}

test('AC8 AC34: Alert 1 경계에서 부동소수 곱 3 × 0.1이 정확히 0.3으로 계산되어 Caution(debt × 100 = 0.3 × 45)', () => {
  // 0.3 × 45 = 13.5 → debt 0.135. 부동소수 3 * 0.1 * 45 = 13.500000000000002라 비교하면 Normal이 된다.
  assert.ok(3 * 0.1 * 45 > 13.5, '전제');
  assert.equal(onePos(3, 0.1, 0.135, { lltv: 55, a1: 45, max: 40 }), 'C');
  assert.equal(onePos(3, 0.1, 0.134999, { lltv: 55, a1: 45, max: 40 }), 'N');
});

test('AC8 AC34: Max 경계(같으면 Safe)에서 부동소수 곱 0.1 × 0.7이 정확히 0.07로 계산되어 Safe(debt × 100 = 0.07 × 40)', () => {
  // 0.07 × 40 = 2.8 → debt 0.028. 부동소수로 비교하면 0.028 * 100 > 0.1 * 0.7 * 40이라 Normal이 된다.
  assert.ok(0.028 * 100 > 0.1 * 0.7 * 40, '전제');
  assert.equal(onePos(0.1, 0.7, 0.028, { lltv: 55, a1: 45, max: 40 }), 'S');
  assert.equal(onePos(0.1, 0.7, 0.028001, { lltv: 55, a1: 45, max: 40 }), 'N');
});

test('AC34: 지수 표기로만 짧게 쓰이는 아주 작은 qty·price도 정확한 값으로 곱한다(qty 2e-7 × price 5e+6 = 1)', () => {
  // 평가액 1, LLTV 55 → debt 0.55에서 L, 0.549999에서 C(a1 45 → 0.45 이상)
  assert.equal(String(2e-7), '2e-7');
  assert.equal(onePos(2e-7, 5e6, 0.55, { lltv: 55, a1: 45, max: 40 }), 'L');
  assert.equal(onePos(2e-7, 5e6, 0.549999, { lltv: 55, a1: 45, max: 40 }), 'C');
  assert.equal(onePos(2e-7, 5e6, 0.4, { lltv: 55, a1: 45, max: 40 }), 'S');
  assert.equal(onePos(2e-7, 5e6, 0.400001, { lltv: 55, a1: 45, max: 40 }), 'N');
});

test('AC5 AC33: avail × 10 = tvl 경계를 소수 12자리 값에서 정확히 비교한다', () => {
  const at = (vs: Array<[number, number]>): string | undefined =>
    values(dashboardHtml({ ...structuredClone(SAMPLE), vaults: vs.map(([tvl, avail]) => ({ tvl, avail, dapN: 0 })) }))['Liquidity warnings'];
  // 1.00000000001 = 0.100000000001 × 10 → 같아서 세지 않음
  assert.equal(at([[1.00000000001, 0.100000000001]]), '0');
  // avail이 최소 단위(10^-12) 하나 작으면 센다
  assert.equal(at([[1.00000000001, 0.1]]), '1');
  // 최소 단위 수준: 3 × 10^-12 × 10 = 3 × 10^-11
  assert.equal(at([[0.00000000003, 0.000000000003]]), '0');
  assert.equal(at([[0.00000000003, 0.000000000002]]), '1');
});

test('AC3 AC33: TVL은 소수 12자리 최소 단위를 자르지 않고 더한 뒤 한 번 반올림한다', () => {
  const at = (tvls: number[]): string | undefined =>
    values(dashboardHtml({ ...structuredClone(SAMPLE), vaults: tvls.map((tvl) => ({ tvl, avail: tvl, dapN: 0 })) }))['TVL'];
  // 0.049999999999 + 0.000000000001 = 0.05 → 0.1
  assert.equal(at([0.049999999999, 0.000000000001]), 'USDC 0.1M');
  assert.equal(at([0.049999999999]), 'USDC 0.0M');
  // 최소 단위 1(10^-12)을 50,000번 더해도 5 × 10^-8이라 0.0
  assert.equal(at(Array.from({ length: 50000 }, () => 0.000000000001)), 'USDC 0.0M');
  // 0.15 + 0.1 + 0.1 = 0.35 → 절반은 올려 0.4
  assert.equal(at([0.15, 0.1, 0.1]), 'USDC 0.4M');
});

test('AC7 AC33: 큰 Borrowed 합도 최소 단위로 정확히 더해 한 번 반올림한다', () => {
  const d = structuredClone(SAMPLE);
  const base = d.positions.find((p) => p.id === 'POS-0102')!;
  // 1,000,000,000.499999 → 1,000,000,000 / 여기에 0.000001을 더하면 1,000,000,000.5 → 1,000,000,001
  d.positions = [{ ...base, id: 'A', debt: 1000000000.499999 }];
  assert.equal(values(dashboardHtml(d))['Borrowed'], 'USDC 1,000,000,000');
  d.positions = [
    { ...base, id: 'A', debt: 1000000000.499999 },
    { ...base, id: 'B', debt: 0.000001 },
  ];
  assert.equal(values(dashboardHtml(d))['Borrowed'], 'USDC 1,000,000,001');
  // LP supplied도 같다
  const lps = { X: [{ st: 'Active', sup: 1000000000.499999 }, { st: 'Active', sup: 0.000001 }] };
  assert.equal(values(dashboardHtml({ ...structuredClone(SAMPLE), lps }))['LP supplied'], 'USDC 1,000,000,001');
});
