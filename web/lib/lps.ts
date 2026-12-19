// Liquidity Providers › LP List 계산(LPS-001). 요약, 행 값, 해제 대기 판정, Revoke 요청 생성. DOM에 의존하지 않는다.
// 모달, 토스트, 다시 그리기는 app.ts가 한다.
import type { AppState } from './state.ts';
import type { Dec } from './dashboard.ts';
import { dec, roundFixed } from './dashboard.ts';
import { fmt } from './format.ts';
import { newReq } from './requests.ts';

/** lpList 항목 중 이 화면이 읽는 필드(5장). */
export interface LpItem {
  inv: string;
  name: string;
  show: string;
  kyb: string;
  st: string;
  wallet: string;
}

/** 공급 행 중 이 화면이 읽는 필드(5장). */
export interface LpSupplyRow {
  lp: string;
  order: { st: string } | null;
  sup: number;
  st: string | null;
}

/** 요청 중 이 화면이 읽는 필드(5장). */
export interface LpRequest {
  type: string;
  payload: Readonly<Record<string, unknown>>;
  status: string;
}

export interface LpsData {
  lpList: readonly LpItem[];
  lps: Readonly<Record<string, readonly LpSupplyRow[]>>;
  requests: readonly LpRequest[];
}

/** 화면 글자(AC1, AC15~AC21, AC27, AC33). */
export const LPS_TEXT = {
  title: 'Liquidity Providers',
  sub: 'Approved LP institutions that lend through the LP Console',
  csv: 'Export CSV',
  register: '+ Register LP',
  csvToast: 'CSV exported',
  note:
    'Revoke stops new offers only — open offers stay until they expire or the LP cancels, and the LP can still see its lending and claim. Register and revoke need Compliance Officer approval. LP Console login accounts are issued in the existing Admin account management.',
  notShown: 'Not shown',
  revoke: 'Revoke',
  reason: 'Reason',
  cancel: 'Cancel',
  submit: 'Submit for approval',
  empty: 'Enter a reason',
  stale: 'Changed by another action. Try again.',
} as const;

/** 사유 입력 칸 최대 길이(AC18, AC32). */
export const LPS_REASON_MAX = 500;

/** 요청 유형(5장). */
export const LP_REVOKE = 'lp_revoke';

/** USDC 최소 단위 자릿수(Q8). */
const MICRO_DIGITS = 6;

/** LP 키: `inv + " · " + name`. */
export function lpKey(x: Pick<LpItem, 'inv' | 'name'>): string {
  return `${x.inv} · ${x.name}`;
}

/** 열린 오퍼: `order`가 null이 아니고 `order.st`가 Open 또는 Partially Filled. */
export function isOpenOffer(order: { st: string } | null): boolean {
  return order !== null && (order.st === 'Open' || order.st === 'Partially Filled');
}

/** 대여액에 들어가는 공급 행: `st`가 Active 또는 Matured(Q9). */
export function isLending(st: string | null): boolean {
  return st === 'Active' || st === 'Matured';
}

/** 금액을 USDC 최소 단위(소수 6자리) 정수로 바꾼다(Q8). 소수 6자리를 넘는 값은 형식 이탈(5.1)이라 받지 않는다. */
export function toMicro(n: number): bigint {
  const d: Dec = dec(n);
  if (d.e > MICRO_DIGITS) throw new Error(`toMicro: USDC 최소 단위보다 작은 금액 ${n}`);
  return d.m * 10n ** BigInt(MICRO_DIGITS - d.e);
}

/** LP의 공급 행: 모든 마켓 배열에서 `lp`가 그 LP 키와 같은 행. */
export function supplyRows(lps: LpsData['lps'], x: Pick<LpItem, 'inv' | 'name'>): LpSupplyRow[] {
  const key = lpKey(x);
  return Object.values(lps).flatMap((rows) => rows.filter((r) => r.lp === key));
}

export interface LpStat {
  /** 열린 오퍼 수. */
  open: number;
  /** 대여액(USDC 최소 단위 정수). */
  lentMicro: bigint;
}

/** LP의 열린 오퍼 수와 대여액(AC3, AC4, AC11, AC17). */
export function lpStat(lps: LpsData['lps'], x: Pick<LpItem, 'inv' | 'name'>): LpStat {
  const rows = supplyRows(lps, x);
  return {
    open: rows.filter((r) => isOpenOffer(r.order)).length,
    lentMicro: rows.filter((r) => isLending(r.st)).reduce((a, r) => a + toMicro(r.sup), 0n),
  };
}

/** 대여액을 USDC 정수 단위로 한 번 반올림해 fmt(값, 0)으로 쓴다(AC11, AC17). */
export function lendingText(micro: bigint): string {
  return fmt(roundFixed({ m: micro, e: MICRO_DIGITS }, 0), 0);
}

/** 요약 Lending (active) 칸: 대여 잔액 합 ÷ 1,000,000을 fmt(값, 2)로 "USDC {값}M"(AC4). */
export function lendingMText(micro: bigint): string {
  return `USDC ${fmt(roundFixed({ m: micro, e: MICRO_DIGITS + 6 }, 2), 2)}M`;
}

export interface LpsSummary {
  approved: number;
  open: number;
  lentMicro: bigint;
}

/** 요약 3칸(AC2~AC4). lpList 항목(상태 무관)만 센다. */
export function lpsSummary(d: Pick<LpsData, 'lpList' | 'lps'>): LpsSummary {
  let open = 0;
  let lentMicro = 0n;
  for (const x of d.lpList) {
    const s = lpStat(d.lps, x);
    open += s.open;
    lentMicro += s.lentMicro;
  }
  return { approved: d.lpList.filter((x) => x.st === 'Approved').length, open, lentMicro };
}

/** 검토 중 해제 요청이 있는지(AC12). */
export function revokePending(requests: readonly LpRequest[], inv: string): boolean {
  return requests.some((r) => r.type === LP_REVOKE && r.payload['inv'] === inv && r.status === 'In Review');
}

/** [Revoke]를 보일지(AC14): `st`가 Approved이고 해제 대기가 아님. */
export function canRevoke(x: Pick<LpItem, 'inv' | 'st'>, requests: readonly LpRequest[]): boolean {
  return x.st === 'Approved' && !revokePending(requests, x.inv);
}

/** Revoke 모달 제목(AC16). */
export function revokeTitle(name: string): string {
  return `Revoke LP · ${name}`;
}

/** Revoke 모달 경고 배너 문구(AC17). 화면에 넣을 때 esc()를 거친다. */
export function revokeBanner(s: LpStat): string {
  return (
    'On approval: LP Console blocks new offers, the name is no longer shown to borrowers and the wallet leaves the Enter Gate. ' +
    `${s.open} open offer(s) stay until expiry or cancel — fills revert once the wallet leaves the gate. ` +
    `Lending (${lendingText(s.lentMicro)} USDC) and claims are unaffected.`
  );
}

/** 사유 칸이 비었거나 공백만 있는지(AC19). */
export function isBlankReason(raw: string): boolean {
  return raw.trim() === '';
}

/** 요청 summary(AC20, AC32): "Revoke LP · " + 사유(줄바꿈 하나마다 공백 하나, 그 밖은 입력 그대로). */
export function revokeSummary(raw: string): string {
  return `Revoke LP · ${raw.replace(/\r\n|\r|\n/g, ' ')}`;
}

/** 모달을 연 LP가 지금 lpList에 있고 Approved인지(AC33). 맞으면 제출 순간의 그 항목. */
export function revokeTarget(lpList: readonly LpItem[], inv: string): LpItem | undefined {
  const x = lpList.find((z) => z.inv === inv);
  return x && x.st === 'Approved' ? x : undefined;
}

export type RevokeResult = { kind: 'stale' } | { kind: 'invalid' } | { kind: 'created'; id: string };

/**
 * [Submit for approval](AC19~AC22, AC33, AC34). 권한(모든 Admin 역할 허용) → 대상 상태(lpList에 있고 Approved) → 잠금(막지 않음)
 * → 동시 변경(막지 않음) → 입력 검사 순서로 판정한다. 통과하면 `lp_revoke` 요청과 감사 기록을 남긴다.
 * `target`과 `payload`는 제출 순간의 lpList 값이다.
 */
export function submitRevoke(state: AppState, inv: string, raw: string, nowMs: number = Date.now()): RevokeResult {
  const x = revokeTarget(state.data.lpList, inv);
  if (!x) return { kind: 'stale' };
  if (isBlankReason(raw)) return { kind: 'invalid' };
  const id = newReq(state, LP_REVOKE, lpKey(x), revokeSummary(raw), { inv: x.inv }, nowMs);
  return { kind: 'created', id };
}
