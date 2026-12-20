// LP Console › Offers 계산(LPC-002). 내 오퍼 목록, Unfillable 판정, 게시 가능 마켓, 오퍼 취소. DOM에 의존하지 않는다.
// 금액(`tot`, `fill`, `lpBal`)의 뺄셈과 비교는 USDC 최소 단위(소수 6자리) 정수로 하고, 반올림은 표시할 때 한 번만 한다(4장 머리말, Q9).
// 만기 판정과 D-day 값은 web/lib/dashboard.ts `dday`, `mStatus`(만기일 00:00 UTC 기준, Q16)를 쓴다.
// 오퍼 만료는 `exp`로 계산하지 않고 저장된 `order.st`를 그대로 쓴다(Q4).
import { dday, mStatus } from './dashboard.ts';
import { fmtMicro, lpOpen, toMicroNum } from './lp.ts';
import type { AppState } from './state.ts';
import { addAudit, auditTime } from './state.ts';

/** 오퍼 중 이 화면이 읽는 필드(5장). `req`는 없거나 null일 수 있다(5.1). */
export interface OfferOrder {
  id: string;
  rate: number;
  req?: number | null;
  fill: number;
  tot: number;
  exp: string;
  st: string;
}

/** 공급 행 중 이 화면이 읽는 필드. */
export interface OfferLpRow {
  lp: string;
  order: OfferOrder | null;
  sup: number;
  recv: number;
  st: string | null;
}

/** 마켓 중 이 화면이 읽는 필드. */
export interface OfferMarket {
  id: string;
  addr: string;
  col: string;
  mat: string;
  lltv: number;
  status: string;
  exposed: boolean;
  blocked: boolean;
}

/** 담보 중 이 화면이 읽는 필드. */
export interface OfferCollat {
  a: string;
  type: string;
  oracle: string;
  feed?: string;
}

/** 이 화면이 읽는 데이터(5장). 이름은 `web/data/sample.ts`의 필드 그대로다. */
export interface OffersData {
  today: string;
  lps: Readonly<Record<string, readonly OfferLpRow[]>>;
  markets: readonly OfferMarket[];
  collat: readonly OfferCollat[];
  lpList: ReadonlyArray<{ inv: string; st: string }>;
  lpBal: number;
  oraclePaused: Readonly<Record<string, boolean>>;
  oracleDelay: Readonly<Record<string, boolean>>;
  equityOpen: boolean;
  requests: ReadonlyArray<{ type: string; status: string; payload: Readonly<Record<string, unknown>> }>;
}

/** 로그인 기관(`LPA`) 중 이 화면이 읽는 필드. */
export interface OffersAccount {
  lp: string;
  inv: string;
  name: string;
  wallet: string;
}

/** Your offers 보기(R4). */
export type OfferView = 'Open' | 'All';

/** 화면 조작 상태(ui)의 값을 보기로 읽는다. 없거나 다른 값이면 Open only다(AC7). */
export function offerViewFromUi(raw: unknown): OfferView {
  return raw === 'All' ? 'All' : 'Open';
}

/** 내 오퍼 한 행. 오퍼가 있는 행만이고 그 행의 마켓 ID를 `mid`로 단다. */
export interface MyOffer {
  mid: string;
  order: OfferOrder;
}

/**
 * 내 오퍼(R3, R4, AC4~AC6, AC8, AC9, AC38): 로그인 기관의 `order`가 있는 행. `lps`의 마켓 키 순서, 그 안의 배열 순서.
 * Open이면 열린 오퍼만 고른다.
 */
export function myOffers(data: Pick<OffersData, 'lps'>, lpa: Pick<OffersAccount, 'lp'>, view: OfferView): MyOffer[] {
  const out: MyOffer[] = [];
  for (const [mid, rows] of Object.entries(data.lps)) {
    for (const x of rows) {
      if (x.lp !== lpa.lp || x.order === null) continue;
      if (view === 'Open' && !lpOpen(x.order)) continue;
      out.push({ mid, order: x.order });
    }
  }
  return out;
}

/** 남은 금액(`tot − fill`)의 최소 단위 정수(AC16). */
export function remMicro(order: Pick<OfferOrder, 'tot' | 'fill'>): number {
  return toMicroNum(order.tot) - toMicroNum(order.fill);
}

/** Unfillable(R8, AC17~AC19): 열린 오퍼이고 남은 금액이 지갑 잔액보다 크다. 오퍼마다 따로 비교한다. */
export function isUnfillable(order: Pick<OfferOrder, 'st' | 'tot' | 'fill'>, lpBal: number): boolean {
  return lpOpen(order) && remMicro(order) > toMicroNum(lpBal);
}

/** Unfillable 보조 줄(AC17). 두 금액은 표시할 때 한 번만 반올림한다. */
export function unfillableText(order: Pick<OfferOrder, 'tot' | 'fill'>, lpBal: number): string {
  return `Wallet ${fmtMicro(toMicroNum(lpBal))} USDC < unfilled ${fmtMicro(remMicro(order))} — takes revert until topped up`;
}

/** LP 승인 해제(R2, AC2, AC3): `lpList`의 로그인 기관 항목이 Approved가 아니거나 항목이 없다. */
export function lpRevoked(lpList: OffersData['lpList'], lpa: Pick<OffersAccount, 'inv'>): boolean {
  return lpList.find((z) => z.inv === lpa.inv)?.st !== 'Approved';
}

/** 게시 가능 마켓(R13, AC33): 표시 상태가 Active(만기일 00:00 UTC부터 Matured)이고 Exposed인 마켓, 배열 순서. */
export function lendableMarkets(data: Pick<OffersData, 'markets' | 'requests' | 'today'>): OfferMarket[] {
  return data.markets.filter((m) => mStatus(m, data) === 'Active' && m.exposed);
}

/** Maturity 칸의 D-day 값(AC35): 만기일(UTC 날짜)에서 기준 시각의 UTC 날짜를 뺀 일수. */
export function marketDday(mat: string, today: string): number {
  return dday(mat, today);
}

/** 담보 항목. 없으면 undefined(AC35, AC36, E5). */
export function offerCollat(col: string, data: Pick<OffersData, 'collat'>): OfferCollat | undefined {
  return data.collat.find((c) => c.a === col);
}

/**
 * Oracle 칸 배지(AC36, 공통 문서 8장 `pausedNow`, `delayCounted`). 정지가 우선이고, 24/5 피드의 장외 지연은 세지 않는다.
 * 키가 없으면 배지가 없다. 둘 다 아니면 null.
 */
export function offerOracleBadge(
  col: string,
  data: Pick<OffersData, 'collat' | 'oraclePaused' | 'oracleDelay' | 'equityOpen'>,
): { text: 'Paused'; tone: 'bad' } | { text: 'Delayed'; tone: 'warn' } | null {
  if (data.oraclePaused[col] === true) return { text: 'Paused', tone: 'bad' };
  if (data.oracleDelay[col] !== true) return null;
  const is245 = data.collat.some((c) => c.a === col && c.feed === '24/5');
  return is245 && !data.equityOpen ? null : { text: 'Delayed', tone: 'warn' };
}

/** 마켓 이름(공통 문서 8장 `mname`). */
export function marketName(m: Pick<OfferMarket, 'col' | 'mat'>): string {
  return `${m.col} · ${m.mat}`;
}

/** 취소 기록의 사유(AC28, AC41): 실행 시점의 남은 금액을 쓴다. */
export function cancelReason(order: Pick<OfferOrder, 'id' | 'tot' | 'fill'>, m: Pick<OfferMarket, 'col' | 'mat'>): string {
  return `${order.id} · ${marketName(m)} · ${fmtMicro(remMicro(order))} USDC not taken · 1 tx`;
}

/** 취소 확인 모달 경고 배너(AC24). */
export function cancelBannerText(order: Pick<OfferOrder, 'tot' | 'fill'>): string {
  const first = `Cancelling cannot be undone. ${fmtMicro(remMicro(order))} USDC not yet taken will no longer be available to borrowers.`;
  return toMicroNum(order.fill) > 0 ? `${first} The ${fmtMicro(toMicroNum(order.fill))} USDC already taken stays in Positions.` : first;
}

/** 화면 글자(AC28~AC30, AC39). */
export const LPO_TEXT = {
  auditAction: 'LP · Offer cancelled',
  event: 'Offer cancelled',
  cancelledToast: 'Offer cancelled',
  staleToast: 'Changed by another action. Try again.',
} as const;

/** 로그인 기관의 오퍼를 ID로 찾는다(공통 문서 `lpRow`). 다른 기관의 오퍼는 찾지 않는다(E2, E7). */
export function findMyOffer(data: Pick<OffersData, 'lps'>, lpa: Pick<OffersAccount, 'lp'>, id: string): { mid: string; order: OfferOrder } | null {
  for (const [mid, rows] of Object.entries(data.lps)) {
    const x = rows.find((z) => z.lp === lpa.lp && z.order !== null && z.order.id === id);
    if (x && x.order) return { mid, order: x.order };
  }
  return null;
}

/** 취소 실행 결과. */
export type CancelResult = { kind: 'cancelled'; reason: string } | { kind: 'stale' };

/**
 * 오퍼 취소(R11, AC26~AC29, AC39, AC41, E7, E9, E13). 실행 순간 로그인 기관의 열린 오퍼인지 다시 확인하고,
 * 아니면(없음, 다른 기관, 열린 오퍼 아님) 아무것도 바꾸지 않는다. 맞으면 `order.st`만 Cancelled로 바꾸고
 * 기록 시각을 한 번 구해 `lpEvents` 맨 앞과 감사 기록(FND-001 `addAudit`)에 같은 사유로 한 건씩 쓴다.
 */
export function cancelOffer(state: AppState, lpa: Pick<OffersAccount, 'lp' | 'inv'>, id: string, nowMs: number): CancelResult {
  const data = state.data;
  const found = findMyOffer(data, lpa, id);
  if (!found || !lpOpen(found.order)) return { kind: 'stale' };
  const m = data.markets.find((x) => x.id === found.mid);
  if (!m) return { kind: 'stale' };
  const reason = cancelReason(found.order, m);
  found.order.st = 'Cancelled';
  data.lpEvents.unshift([auditTime(data.today, nowMs), LPO_TEXT.event, reason]);
  addAudit(state, LPO_TEXT.auditAction, lpa.inv, reason, nowMs);
  return { kind: 'cancelled', reason };
}
