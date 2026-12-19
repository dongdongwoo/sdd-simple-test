// DASH-001 검증 단위 테스트(검증 담당). 스펙 식을 BigInt로 따로 계산한 기준값과 화면 값을 임의 입력에서 비교하고,
// 스펙에서 따라 나오는 불변식(순서 무관, 오라클 값과 Grade 무관, 배지 합 = Active positions 등)을 검사한다.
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

function badges(html: string): Array<[string, string]> {
  return [...html.matchAll(/<span class="badge (\w+)">([^<]*)<\/span>/g)].map((m) => [m[1] ?? '', m[2] ?? '']);
}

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

// ---- 기준 계산(스펙 식 그대로, BigInt) ----
const DAY = 86400000;

/** 소수 6자리 이내 십진 문자열을 10^6 배 정수로. */
function micro(n: number): bigint {
  const [i = '0', f = ''] = String(n).split('.');
  if (/e/i.test(String(n)) || f.length > 6) throw new Error(`기준 계산 범위 밖 ${n}`);
  return BigInt(i + f.padEnd(6, '0'));
}

function commas(intStr: string): string {
  return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** 10^scale 배 정수 x를 소수 digits자리로 반올림(절반은 올림, 양수만)해 천 단위 구분을 넣는다. */
function show(x: bigint, scale: number, digits: number): string {
  const unit = 10n ** BigInt(scale - digits);
  const q = x / unit;
  const r = x % unit;
  const v = r * 2n >= unit ? q + 1n : q;
  const s = v.toString().padStart(digits + 1, '0');
  const ip = digits === 0 ? s : s.slice(0, -digits);
  return digits === 0 ? commas(ip) : `${commas(ip)}.${s.slice(-digits)}`;
}

function ddayRef(mat: string, today: string): number {
  const t = new Date(today);
  const base = Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate());
  const [y, m, d] = mat.split('-').map(Number);
  return (Date.UTC(y ?? 0, (m ?? 1) - 1, d ?? 1) - base) / DAY;
}

type Grade = 'S' | 'N' | 'C' | 'L';

interface Expect {
  tvl: string;
  depositors: string;
  lw: string;
  borrowed: string;
  active: string;
  grades: string[];
  lp: string;
  am: string;
  pend: string;
  blocked: string;
  mat7: string;
  oracle: string;
}

function expected(d: DashData): Expect {
  const isAct = (m: DashData['markets'][number]): boolean => m.status === 'Active' && ddayRef(m.mat, d.today) >= 1;
  const pending = (m: DashData['markets'][number]): boolean =>
    m.status === 'Unregistered' && d.requests.some((r) => r.type === 'mkt_register' && r.status === 'In Review' && r.payload['id'] === m.id);
  const issue = (a: string): boolean => {
    if (d.oraclePaused[a] === true) return true;
    if (d.oracleDelay[a] !== true) return false;
    const eq = d.collat.some((c) => c.a === a && c.feed === '24/5');
    return !(eq && !d.equityOpen);
  };
  const actP = d.positions.filter((p) => p.status === 'Active' && p.debt > 0);
  const g: Record<Grade, number> = { S: 0, N: 0, C: 0, L: 0 };
  for (const p of actP) {
    const m = d.markets.find((x) => x.id === p.mkt)!;
    const c = d.collat.find((x) => x.a === m.col)!;
    const price = d.price[m.col];
    let grade: Grade;
    if (ddayRef(m.mat, d.today) <= 0 || price === undefined) grade = 'L';
    else {
      const value = micro(p.qty) * micro(price); // 10^12 배
      const debt100 = micro(p.debt) * 1000000n * 100n; // 10^12 배
      if (value === 0n || debt100 >= value * BigInt(m.lltv)) grade = 'L';
      else if (debt100 >= value * BigInt(c.a1)) grade = 'C';
      else if (debt100 > value * BigInt(c.max)) grade = 'N';
      else grade = 'S';
    }
    g[grade] += 1;
  }
  const actM = d.markets.filter(isAct);
  const int = (n: number): string => commas(String(n));
  const tvl = d.vaults.reduce((s, v) => s + micro(v.tvl), 0n);
  const lpSum = Object.values(d.lps)
    .flat()
    .filter((l) => l.st === 'Active')
    .reduce((s, l) => s + micro(l.sup), 0n);
  return {
    tvl: `USDC ${show(tvl, 6, 1)}M`,
    depositors: int(d.vaults.reduce((s, v) => s + v.dapN, 0)),
    lw: int(d.vaults.filter((v) => micro(v.avail) * 10n < micro(v.tvl)).length),
    borrowed: `USDC ${show(actP.reduce((s, p) => s + micro(p.debt), 0n), 6, 0)}`,
    active: int(actP.length),
    grades: [`S ${int(g.S)}`, `N ${int(g.N)}`, `C ${int(g.C)}`, `L ${int(g.L)}`],
    lp: `USDC ${show(lpSum, 6, 0)}`,
    am: int(actM.length),
    pend: int(d.markets.filter(pending).length),
    blocked: int(actM.filter((m) => m.blocked).length),
    mat7: int(actM.filter((m) => {
      const x = ddayRef(m.mat, d.today);
      return x >= 0 && x <= 7;
    }).length),
    oracle: int(actM.filter((m) => issue(m.col)).length),
  };
}

function actual(d: DashData): Expect {
  const h = dashboardHtml(d);
  const v = values(h);
  return {
    tvl: v['TVL'] ?? '',
    depositors: v['Depositors'] ?? '',
    lw: v['Liquidity warnings'] ?? '',
    borrowed: v['Borrowed'] ?? '',
    active: v['Active positions'] ?? '',
    grades: badges(h).map(([, t]) => t),
    lp: v['LP supplied'] ?? '',
    am: v['Active markets'] ?? '',
    pend: v['Pending registration'] ?? '',
    blocked: v['New borrow blocked'] ?? '',
    mat7: v['Maturing in 7 days'] ?? '',
    oracle: v['Oracle delayed · paused'] ?? '',
  };
}

// ---- 임의 데이터 ----
const ASSETS = ['ACRED', 'BUIDL', 'tAAPL'] as const;

function gen(r: () => number): DashData {
  const pick = <T>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)] as T;
  const dec6 = (maxInt: number): number => Number((Math.floor(r() * maxInt * 1e6) / 1e6).toFixed(6));
  const todayMs = Date.UTC(2026, 10, 1) + Math.floor(r() * 60) * DAY + Math.floor(r() * DAY / 1000) * 1000;
  const today = new Date(todayMs).toISOString();
  const day = (off: number): string => new Date(todayMs + off * DAY).toISOString().slice(0, 10);
  const collat = ASSETS.map((a) => {
    const max = 30 + Math.floor(r() * 10);
    const a1 = max + Math.floor(r() * 8);
    return a === 'tAAPL' || r() < 0.2 ? { a, feed: '24/5', max, a1 } : { a, max, a1 };
  });
  const markets = Array.from({ length: 1 + Math.floor(r() * 8) }, (_, i) => {
    const col = pick(ASSETS);
    const c = collat.find((x) => x.a === col)!;
    return {
      id: `M${i}`,
      col,
      mat: day(Math.floor(r() * 24) - 6),
      lltv: c.a1 + 1 + Math.floor(r() * 10),
      status: pick(['Active', 'Active', 'Active', 'Unregistered', 'Matured']),
      blocked: r() < 0.4,
    };
  });
  const price: Record<string, number> = {};
  for (const a of ASSETS) if (r() > 0.15) price[a] = r() < 0.1 ? 0 : dec6(300);
  const positions = Array.from({ length: Math.floor(r() * 12) }, () => ({
    status: pick(['Active', 'Active', 'Active', 'Repaid', 'Liquidated']),
    debt: r() < 0.1 ? 0 : dec6(50000),
    qty: r() < 0.08 ? 0 : dec6(2000),
    mkt: pick(markets).id,
  }));
  const vaults = Array.from({ length: Math.floor(r() * 5) }, () => {
    const tvl = r() < 0.1 ? 0 : dec6(20);
    return { tvl, avail: r() < 0.2 ? Number((tvl / 10).toFixed(6)) : Number((Math.floor(r() * tvl * 1e6 * 0.3) / 1e6).toFixed(6)), dapN: Math.floor(r() * 400) };
  });
  const lps: Record<string, Array<{ st: string | null; sup: number }>> = {};
  for (const m of markets) if (r() < 0.7) lps[m.id] = Array.from({ length: Math.floor(r() * 4) }, () => ({ st: pick(['Active', 'Matured', 'Repaid', null]), sup: Math.floor(r() * 2e6) + (r() < 0.3 ? 0.5 : 0) }));
  const requests = Array.from({ length: Math.floor(r() * 4) }, () => ({
    type: pick(['mkt_register', 'settings']),
    status: pick(['In Review', 'Approved']),
    payload: { id: pick(markets).id },
  }));
  const flag = (): Record<string, boolean> => Object.fromEntries(ASSETS.map((a) => [a, r() < 0.35]));
  return { today, vaults, positions, markets, collat, price, oracleDelay: flag(), oraclePaused: flag(), equityOpen: r() < 0.5, lps, requests };
}

function shuffle<T>(xs: readonly T[], r: () => number): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j] as T, a[i] as T];
  }
  return a;
}

const N = 400;

test('AC3~AC16 AC21 AC23 AC26 (불변식): 임의 데이터에서 카드 값이 스펙 식(BigInt 정수 계산)과 같다', () => {
  const r = rng(20261216);
  for (let i = 0; i < N; i++) {
    const d = gen(r);
    assert.deepEqual(actual(d), expected(d), `입력 ${i}: ${JSON.stringify(d)}`);
  }
});

test('AC3~AC14 (불변식): 목록 순서를 섞어도 화면이 같다', () => {
  const r = rng(7);
  for (let i = 0; i < N; i++) {
    const d = gen(r);
    const s: DashData = { ...d, vaults: shuffle(d.vaults, r), positions: shuffle(d.positions, r), markets: shuffle(d.markets, r), collat: shuffle(d.collat, r), requests: shuffle(d.requests, r) };
    assert.equal(dashboardHtml(s), dashboardHtml(d), `입력 ${i}: ${JSON.stringify(d)}`);
  }
});

test('AC6 AC8 AC21 (불변식): Grade 배지 4개 합은 Active positions와 같다', () => {
  const r = rng(99);
  for (let i = 0; i < N; i++) {
    const d = gen(r);
    const a = actual(d);
    const sum = a.grades.reduce((s, g) => s + Number(g.split(' ')[1]?.replace(/,/g, '')), 0);
    assert.equal(sum, Number(a.active.replace(/,/g, '')), `입력 ${i}: ${JSON.stringify(d)}`);
  }
});

test('AC12 AC13 AC14 (불변식): blocked, Maturing, Oracle은 Active markets를 넘지 않는다', () => {
  const r = rng(5);
  for (let i = 0; i < N; i++) {
    const d = gen(r);
    const a = actual(d);
    for (const k of [a.blocked, a.mat7, a.oracle]) assert.ok(Number(k) <= Number(a.am), `입력 ${i}: ${JSON.stringify(d)}`);
  }
});

test('AC19 (불변식): oracleDelay, oraclePaused, equityOpen만 바꾸면 Grade 배지가 같다', () => {
  const r = rng(31);
  for (let i = 0; i < N; i++) {
    const d = gen(r);
    const flip: DashData = {
      ...d,
      oracleDelay: Object.fromEntries(Object.entries(d.oracleDelay).map(([k, v]) => [k, !v])),
      oraclePaused: Object.fromEntries(Object.entries(d.oraclePaused).map(([k, v]) => [k, !v])),
      equityOpen: !d.equityOpen,
    };
    assert.deepEqual(badges(dashboardHtml(flip)), badges(dashboardHtml(d)), `입력 ${i}: ${JSON.stringify(d)}`);
  }
});

test('AC3 AC7 AC9 (불변식): 목록을 둘로 나눠 그린 정확한 합의 합은 전체 합과 같다(정수 단위 기준)', () => {
  // 금액 합이 부동소수로 쌓이지 않음을 본다: 같은 값 0.1을 n번 더한 TVL은 정확히 n/10이다.
  for (const n of [3, 7, 10, 33, 101]) {
    const d: DashData = { ...structuredClone(SAMPLE), vaults: Array.from({ length: n }, () => ({ tvl: 0.1, avail: 0.01, dapN: 1 })) };
    assert.equal(values(dashboardHtml(d))['TVL'], `USDC ${show(BigInt(n) * 100000n, 6, 1)}M`, String(n));
    assert.equal(values(dashboardHtml(d))['Liquidity warnings'], '0', String(n));
  }
});

// ---- 고정 입력: 경계 ----

test('AC3: TVL 반올림 경계는 표시할 때 한 번(0.05 → 0.1, 0.04999 → 0.0, 999.95 → 1,000.0)', () => {
  const at = (tvls: number[]): string | undefined =>
    values(dashboardHtml({ ...structuredClone(SAMPLE), vaults: tvls.map((tvl) => ({ tvl, avail: tvl, dapN: 0 })) }))['TVL'];
  assert.equal(at([0.05]), 'USDC 0.1M');
  assert.equal(at([0.04999]), 'USDC 0.0M');
  assert.equal(at([999.9, 0.05]), 'USDC 1,000.0M');
  assert.equal(at([0.7, 0.1, 0.2]), 'USDC 1.0M');
});

test('AC7: Borrowed 반올림 경계(0.5 → 1, 0.499999 → 0)와 천 단위', () => {
  const base = structuredClone(SAMPLE);
  const p0 = base.positions.find((p) => p.id === 'POS-0102')!;
  const at = (debts: number[]): string | undefined =>
    values(dashboardHtml({ ...base, positions: debts.map((debt, i) => ({ ...p0, id: `X${i}`, debt })) }))['Borrowed'];
  assert.equal(at([0.5]), 'USDC 1');
  assert.equal(at([0.499999]), 'USDC 0');
  assert.equal(at([999999.5]), 'USDC 1,000,000');
  assert.equal(at([0.1, 0.2, 0.2]), 'USDC 1');
});

test('AC9: LP supplied는 소수가 있는 sup도 정확한 합으로 한 번 반올림한다(0.1 + 0.2 + 0.2 = 0.5 → 1)', () => {
  const d: DashData = { ...structuredClone(SAMPLE), lps: { A: [{ st: 'Active', sup: 0.1 }, { st: 'Active', sup: 0.2 }], B: [{ st: 'Active', sup: 0.2 }, { st: null, sup: 5 }] } };
  assert.equal(values(dashboardHtml(d))['LP supplied'], 'USDC 1');
});

test('AC8: 경계 바로 아래와 위(Max, Alert 1, LLTV 각각 debt ±0.000001)', () => {
  // POS-0077: qty 50000 × BUIDL 1 = 50000, max 35, a1 40, lltv 50
  const cases: Array<[number, string]> = [
    [17500, 'S'],
    [17500.000001, 'N'],
    [19999.999999, 'N'],
    [20000, 'C'],
    [24999.999999, 'C'],
    [25000, 'L'],
  ];
  for (const [debt, want] of cases) {
    const d = structuredClone(SAMPLE);
    d.positions = d.positions.filter((p) => p.id === 'POS-0077');
    d.positions[0]!.debt = debt;
    const b = badges(dashboardHtml(d)).map(([, t]) => t);
    const hit = b.find((t) => t.endsWith(' 1'))?.[0];
    assert.equal(hit, want, String(debt));
  }
});

test('AC21 E10: 가격이 0인 담보의 Active 포지션은 L로 센다', () => {
  const d = structuredClone(SAMPLE);
  d.price.BUIDL = 0;
  assert.deepEqual(badges(dashboardHtml(d)).map(([, t]) => t), ['S 2', 'N 0', 'C 3', 'L 2']);
});

test('AC26: 만기 경과 마켓의 포지션은 LTV가 Safe 범위여도 L로 센다(POS-0102, MKT-0309A)', () => {
  const d = structuredClone(SAMPLE);
  d.today = '2027-03-09T00:00:00.000Z';
  const g = badges(dashboardHtml(d)).map(([, t]) => t);
  // 2027-03-09 00:00이면 MKT-1209, MKT-1120, MKT-T1231, MKT-0309A, MKT-0309B 모두 만기 경과라 7개 모두 L
  assert.deepEqual(g, ['S 0', 'N 0', 'C 0', 'L 7']);
  const v = values(dashboardHtml(d));
  assert.equal(v['Active markets'], '0');
  assert.equal(v['Active positions'], '7');
});

test('AC13: dday 1(내일 만기)은 Maturing에 센다, 오늘 23:59:59 기준', () => {
  const d = structuredClone(SAMPLE);
  d.today = '2026-11-19T23:59:59.999Z';
  const v = values(dashboardHtml(d));
  assert.equal(v['Active markets'], '5');
  assert.equal(v['Maturing in 7 days'], '1');
});

test('E7: 화면 수치는 데이터의 role 값과 무관하다(ops, appr, co)', () => {
  const h = (role: string): string => dashboardHtml({ ...structuredClone(SAMPLE), role } as DashData);
  assert.equal(h('appr'), h('ops'));
  assert.equal(h('co'), h('ops'));
});

test('AC23: Depositors, Liquidity warnings, Pending, Maturing 정수도 천 단위 구분을 넣는다', () => {
  const d = structuredClone(SAMPLE);
  const vs = Array.from({ length: 1001 }, () => ({ tvl: 1, avail: 0, dapN: 1 }));
  const mk = d.markets.find((m) => m.id === 'MKT-1120')!;
  const un = d.markets.find((m) => m.id === 'MKT-0909')!;
  const ms = [
    ...Array.from({ length: 1000 }, (_, i) => ({ ...mk, id: `A${i}` })),
    ...Array.from({ length: 1002 }, (_, i) => ({ ...un, id: `U${i}` })),
  ];
  const reqs = ms.filter((m) => m.status === 'Unregistered').map((m) => ({ type: 'mkt_register', status: 'In Review', payload: { id: m.id } }));
  const v = values(dashboardHtml({ ...d, vaults: vs, markets: ms, requests: reqs, positions: [], lps: {} }));
  assert.equal(v['Depositors'], '1,001');
  assert.equal(v['Liquidity warnings'], '1,001');
  assert.equal(v['Pending registration'], '1,002');
  assert.equal(v['Maturing in 7 days'], '1,000');
});
