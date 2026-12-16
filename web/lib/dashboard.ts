// Dashboard 요약 계산(DASH-001). DOM에 의존하지 않는다.
// 금액과 비율 경계는 부동소수 대신 정확한 십진 값(BigInt 정수 × 10^-e)으로 계산한다(4장 용어, Q6 답변).
// 반올림은 표시할 때(roundFixed) 한 번만 한다.

/** Dashboard가 읽는 데이터(5장). 이름은 `web/data/sample.ts`의 필드 그대로다. */
export interface DashData {
  today: string;
  vaults: ReadonlyArray<{ tvl: number; avail: number; dapN: number }>;
  positions: ReadonlyArray<{ status: string; debt: number; qty: number; mkt: string }>;
  markets: ReadonlyArray<{ id: string; col: string; mat: string; lltv: number; status: string; blocked: boolean }>;
  collat: ReadonlyArray<{ a: string; feed?: string; max: number; a1: number }>;
  price: Readonly<Record<string, number>>;
  oracleDelay: Readonly<Record<string, boolean>>;
  oraclePaused: Readonly<Record<string, boolean>>;
  equityOpen: boolean;
  lps: Readonly<Record<string, ReadonlyArray<{ st: string | null; sup: number }>>>;
  requests: ReadonlyArray<{ type: string; status: string; payload: Readonly<Record<string, unknown>> }>;
}

type DashMarket = DashData['markets'][number];
type DashPosition = DashData['positions'][number];

export type Grade = 'Safe' | 'Normal' | 'Caution' | 'Liquidatable';

// ---- 정확한 십진 값 ----

/** 값 = m ÷ 10^e (e ≥ 0). */
export interface Dec {
  m: bigint;
  e: number;
}

/** 숫자를 정확한 십진 값으로 바꾼다. 숫자의 가장 짧은 십진 표기(String(n))를 그대로 읽는다. */
export function dec(n: number): Dec {
  if (!Number.isFinite(n)) throw new Error(`dec: 유한한 숫자가 아니다 ${n}`);
  const match = /^(-?)(\d+)(?:\.(\d+))?(?:e([+-]\d+))?$/.exec(String(n));
  if (!match) throw new Error(`dec: 읽을 수 없는 숫자 ${n}`);
  const sign = match[1] ?? '';
  const int = match[2] ?? '0';
  const frac = match[3] ?? '';
  const exp = Number(match[4] ?? '0');
  let m = BigInt(int + frac);
  let e = frac.length - exp;
  if (e < 0) {
    m *= 10n ** BigInt(-e);
    e = 0;
  }
  return { m: sign === '-' ? -m : m, e };
}

function scaleTo(a: Dec, e: number): bigint {
  return a.m * 10n ** BigInt(e - a.e);
}

export function add(a: Dec, b: Dec): Dec {
  const e = Math.max(a.e, b.e);
  return { m: scaleTo(a, e) + scaleTo(b, e), e };
}

export function mul(a: Dec, b: Dec): Dec {
  return { m: a.m * b.m, e: a.e + b.e };
}

/** a < b 이면 음수, 같으면 0, 크면 양수. */
export function cmp(a: Dec, b: Dec): number {
  const e = Math.max(a.e, b.e);
  const x = scaleTo(a, e);
  const y = scaleTo(b, e);
  return x < y ? -1 : x > y ? 1 : 0;
}

export const ZERO: Dec = { m: 0n, e: 0 };

/** 숫자 목록의 정확한 합. */
export function sumDec(values: readonly number[]): Dec {
  return values.reduce<Dec>((s, v) => add(s, dec(v)), ZERO);
}

/** 소수 `digits`자리로 반올림한 십진 문자열. 절반은 0에서 먼 쪽으로 올린다. */
export function roundFixed(a: Dec, digits: number): string {
  const neg = a.m < 0n;
  let abs = neg ? -a.m : a.m;
  if (a.e <= digits) abs *= 10n ** BigInt(digits - a.e);
  else {
    const unit = 10n ** BigInt(a.e - digits);
    const q = abs / unit;
    const r = abs % unit;
    abs = r * 2n >= unit ? q + 1n : q;
  }
  const s = abs.toString().padStart(digits + 1, '0');
  const body = digits === 0 ? s : `${s.slice(0, -digits)}.${s.slice(-digits)}`;
  return neg && abs !== 0n ? `-${body}` : body;
}

// ---- 날짜와 판정(공통 문서 8장, Q11 답변) ----

const DAY = 86400000;

/** 만기일 `mat`의 UTC 날짜에서 기준 시각 `today`의 UTC 날짜를 뺀 일수. 만기일 당일은 0. */
export function dday(mat: string, today: string): number {
  const base = Math.floor(Date.parse(today) / DAY) * DAY;
  return Math.round((Date.parse(`${mat}T00:00:00Z`) - base) / DAY);
}

/** 만기 경과: 기준 시각이 만기일 00:00 UTC 이상. */
export function matured(mat: string, today: string): boolean {
  return dday(mat, today) <= 0;
}

/** 마켓 상태 표시(공통 문서 8장 `mStatus`, 만기 경과는 Q11 기준). */
export function mStatus(m: DashMarket, data: Pick<DashData, 'requests' | 'today'>): string {
  if (m.status === 'Unregistered' && data.requests.some((r) => r.type === 'mkt_register' && r.status === 'In Review' && r.payload['id'] === m.id)) return 'Pending';
  if (m.status === 'Active' && matured(m.mat, data.today)) return 'Matured';
  return m.status;
}

/** 오라클 문제(공통 문서 8장 `oracleIssue`, AC15, AC16): 정지가 우선이고, 주식 피드(24/5)의 지연은 장중일 때만 센다. */
export function oracleIssue(a: string, data: Pick<DashData, 'collat' | 'oracleDelay' | 'oraclePaused' | 'equityOpen'>): boolean {
  if (data.oraclePaused[a] === true) return true;
  if (data.oracleDelay[a] !== true) return false;
  const is245 = data.collat.some((c) => c.a === a && c.feed === '24/5');
  return !(is245 && !data.equityOpen);
}

/** Active 포지션: `status`가 Active이고 `debt`가 0보다 크다. */
export function isActivePosition(p: DashPosition): boolean {
  return p.status === 'Active' && p.debt > 0;
}

/**
 * Active 포지션의 Grade(공통 문서 8장 `gradeOf`, AC8, AC21, AC26).
 * 담보 평가액이 0 이하이거나 가격이 없으면 LTV를 무한대로 보아 Liquidatable이다.
 * LTV 경계는 `debt × 100`과 `평가액 × 경계값`을 정확한 십진 값으로 비교한다.
 */
export function gradeOf(p: DashPosition, data: Pick<DashData, 'markets' | 'collat' | 'price' | 'today'>): Grade {
  const m = data.markets.find((x) => x.id === p.mkt);
  if (!m) throw new Error(`gradeOf: 마켓 ${p.mkt}이 없다`);
  const c = data.collat.find((x) => x.a === m.col);
  if (!c) throw new Error(`gradeOf: 담보 ${m.col}이 없다`);
  if (matured(m.mat, data.today)) return 'Liquidatable';
  const price = data.price[m.col];
  if (price === undefined) return 'Liquidatable';
  // 평가액이 0이면 LTV를 무한대로 본다(AC21). debt > 0이므로 아래 LLTV 비교(debt × 100 ≥ 0)가 그대로 Liquidatable을 준다.
  const value = mul(dec(p.qty), dec(price));
  const debt100 = mul(dec(p.debt), dec(100));
  if (cmp(debt100, mul(value, dec(m.lltv))) >= 0) return 'Liquidatable';
  if (cmp(debt100, mul(value, dec(c.a1))) >= 0) return 'Caution';
  if (cmp(debt100, mul(value, dec(c.max))) > 0) return 'Normal';
  return 'Safe';
}

// ---- 카드 수치 ----

export interface DashSummary {
  earn: {
    /** 백만 USDC 단위의 정확한 합. */
    tvl: Dec;
    depositors: number;
    liquidityWarnings: number;
  };
  borrow: {
    borrowed: Dec;
    activePositions: number;
    grades: Record<Grade, number>;
    lpSupplied: Dec;
  };
  markets: {
    active: number;
    pending: number;
    blocked: number;
    maturing7: number;
    oracle: number;
  };
}

/** Dashboard 카드 3개의 수치(AC3~AC14, AC21, AC26). */
export function dashSummary(data: DashData): DashSummary {
  const act = data.positions.filter(isActivePosition);
  const grades: Record<Grade, number> = { Safe: 0, Normal: 0, Caution: 0, Liquidatable: 0 };
  for (const p of act) grades[gradeOf(p, data)] += 1;
  const actM = data.markets.filter((m) => mStatus(m, data) === 'Active');
  const lpRows = Object.values(data.lps).flat();
  return {
    earn: {
      tvl: sumDec(data.vaults.map((v) => v.tvl)),
      depositors: data.vaults.reduce((a, v) => a + v.dapN, 0),
      liquidityWarnings: data.vaults.filter((v) => cmp(mul(dec(v.avail), dec(10)), dec(v.tvl)) < 0).length,
    },
    borrow: {
      borrowed: sumDec(act.map((p) => p.debt)),
      activePositions: act.length,
      grades,
      lpSupplied: sumDec(lpRows.filter((l) => l.st === 'Active').map((l) => l.sup)),
    },
    markets: {
      active: actM.length,
      pending: data.markets.filter((m) => mStatus(m, data) === 'Pending').length,
      blocked: actM.filter((m) => m.blocked).length,
      // Active 마켓은 만기 경과가 아니므로 dday가 1 이상이다. 그래서 "0 이상 7 이하"는 7 이하만 보면 된다(AC13).
      maturing7: actM.filter((m) => dday(m.mat, data.today) <= 7).length,
      oracle: actM.filter((m) => oracleIssue(m.col, data)).length,
    },
  };
}
