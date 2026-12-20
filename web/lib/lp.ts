// LP Console 자기 행 계산(LPC-001 IF1). 로그인 기관의 LP 공급 행만 골라 요약 4칸 값을 계산한다. DOM에 의존하지 않는다.
// 금액 합계는 USDC 최소 단위(소수 6자리) 정수 Number로 계산하고, 반올림은 표시할 때(fmtMicro) 한 번만 한다(R11, AC22).
import { dec } from './dashboard.ts';
import { fmt } from './format.ts';

/** 공급 행의 오퍼 중 이 계산이 읽는 필드(5.2). */
export interface LpOrder {
  st: string;
  tot: number;
  fill: number;
}

/** 공급 행 중 이 계산이 읽는 필드(5.2). */
export interface LpRow {
  lp: string;
  order: LpOrder | null;
  sup: number;
  recv: number;
  st: string | null;
}

/** 자기 행. 그 행이 들어 있는 `lps`의 키(마켓 ID)를 `mid`로 단다. */
export type MyLpRow = LpRow & { mid: string };

/** 이 계산이 읽는 데이터(5.2). 이름은 `web/data/sample.ts`의 필드 그대로다. */
export interface LpData {
  lps: Readonly<Record<string, readonly LpRow[]>>;
  lpBal: number;
}

/** 로그인 기관(`LPA`) 중 이 계산과 화면이 읽는 필드(5.2). */
export interface LpAccount {
  lp: string;
  name: string;
  wallet: string;
}

/** USDC 최소 단위 자릿수(Q8). */
const MICRO_DIGITS = 6;
const MICRO = 10 ** MICRO_DIGITS;

/** USDC 금액을 최소 단위 정수(Number)로 바꾼다. 숫자의 가장 짧은 십진 표기를 그대로 읽는다(AC22). */
export function toMicroNum(n: number): number {
  const d = dec(n);
  if (d.e > MICRO_DIGITS) throw new Error(`toMicroNum: USDC 최소 단위보다 작은 금액 ${n}`);
  return Number(d.m * 10n ** BigInt(MICRO_DIGITS - d.e));
}

/** 최소 단위 정수 금액을 소수 첫째 자리에서 한 번 반올림해(절반은 0에서 먼 쪽) en-US 천 단위로 표시한다(R11, AC21). */
export function fmtMicro(micro: number): string {
  const abs = Math.abs(micro);
  const q = Math.floor(abs / MICRO);
  const r = abs - q * MICRO;
  const whole = r * 2 >= MICRO ? q + 1 : q;
  return fmt(micro < 0 && whole !== 0 ? -whole : whole, 0);
}

/** 자기 행(R1, AC1, AC2): 모든 마켓 목록에서 `lp`가 `lpa.lp`와 문자열 전체가 같은 행. */
export function myLp(data: Pick<LpData, 'lps'>, lpa: Pick<LpAccount, 'lp'>): MyLpRow[] {
  return Object.entries(data.lps).flatMap(([mid, rows]) => rows.filter((x) => x.lp === lpa.lp).map((x) => ({ ...x, mid })));
}

/** 열린 오퍼 판정(AC7~AC9): 오퍼가 있고 상태가 Open 또는 Partially Filled. 만료일은 보지 않는다. */
export function lpOpen(order: Pick<LpOrder, 'st'> | null): boolean {
  return order !== null && (order.st === 'Open' || order.st === 'Partially Filled');
}

function sumMicro(values: readonly number[]): number {
  return values.reduce((a, v) => a + toMicroNum(v), 0);
}

/** 열린 오퍼 잔량(총액 − 체결액) 합계의 최소 단위 정수. */
function unfMicro(rows: readonly MyLpRow[]): number {
  return rows.reduce((a, x) => (x.order !== null && lpOpen(x.order) ? a + toMicroNum(x.order.tot) - toMicroNum(x.order.fill) : a), 0);
}

/** 열린 오퍼 잔량 합계(AC25). USDC 단위 Number(최소 단위 정수 합계 ÷ 1e6)를 돌려준다. */
export function lpUnf(data: Pick<LpData, 'lps'>, lpa: Pick<LpAccount, 'lp'>): number {
  return unfMicro(myLp(data, lpa)) / MICRO;
}

/** 요약 4칸 값(R3~R6). 금액은 USDC 최소 단위 정수다. */
export interface LpSummary {
  balMicro: number;
  openCount: number;
  openMicro: number;
  activeSupMicro: number;
  activeRecvMicro: number;
  claimMicro: number;
  /** Matured 자기 행 수(AC12, AC23). */
  claimRows: number;
  /** Matured 자기 행이 속한 서로 다른 마켓 수(AC11). */
  claimMarkets: number;
}

/** 요약 4칸 값 계산(R1, R3~R6, R11). */
export function lpSummary(data: LpData, lpa: Pick<LpAccount, 'lp'>): LpSummary {
  const my = myLp(data, lpa);
  const act = my.filter((x) => x.st === 'Active');
  const cl = my.filter((x) => x.st === 'Matured');
  return {
    balMicro: toMicroNum(data.lpBal),
    openCount: my.filter((x) => lpOpen(x.order)).length,
    openMicro: unfMicro(my),
    activeSupMicro: sumMicro(act.map((x) => x.sup)),
    activeRecvMicro: sumMicro(act.map((x) => x.recv)),
    claimMicro: sumMicro(cl.map((x) => x.recv)),
    claimRows: cl.length,
    claimMarkets: new Set(cl.map((x) => x.mid)).size,
  };
}
