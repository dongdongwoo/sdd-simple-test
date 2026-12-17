// Borrow › Position Detail 계산(BRW-004). DOM에 의존하지 않는다.
// LTV, Grade, 청산가, 알림 단계, 재발송 판정과 기록은 BRW-001 · BRW-002의 `web/lib/borrow.ts` 함수를 그대로 쓴다.
// 이 파일은 상세 화면에만 있는 계산(복귀 필요량, 게이지 위치, 오라클 상태 배지 글자, History 사건 글자)을 둔다.
// 금액과 비율은 정확한 유리수로 구하고 반올림은 표시할 때 한 번만 한다(AC48, AC49).
import { dec, mul } from './dashboard.ts';
import type { BrwCollat, BrwData, BrwMarket, BrwPosition, Ratio } from './borrow.ts';
import { collateralValue, delayCounted } from './borrow.ts';

/** 상세 화면이 읽는 포지션(5장). `opened`는 개설 시각 글자다. */
export interface PosPosition extends BrwPosition {
  opened: string;
}

/** 포지션 사건 한 건: [시각, 출처, 사건, 상세](AC26). */
export type PosEvent = readonly string[];

/** 상세 화면이 읽는 데이터(5장). 이름은 `web/data/sample.ts`의 필드 그대로다. */
export interface PosData extends Omit<BrwData, 'positions'> {
  positions: readonly PosPosition[];
  posEvents: Readonly<Record<string, readonly PosEvent[]>>;
}

/** 탭(R4, AC18). */
export const POS_TABS: readonly string[] = ['Overview', 'History'];

/** 게이지 눈금 끝(AC24): 0% ~ 70%. */
export const GAUGE_MAX = 70;

export function marketOfPos(p: BrwPosition, data: Pick<BrwData, 'markets'>): BrwMarket {
  const m = data.markets.find((x) => x.id === p.mkt);
  if (!m) throw new Error(`마켓 ${p.mkt}이 없다`);
  return m;
}

export function collatOfPos(p: BrwPosition, data: Pick<BrwData, 'markets' | 'collat'>): BrwCollat {
  const col = marketOfPos(p, data).col;
  const c = data.collat.find((x) => x.a === col);
  if (!c) throw new Error(`담보 ${col}이 없다`);
  return c;
}

export function priceOfPos(p: BrwPosition, data: Pick<BrwData, 'markets' | 'price'>): number {
  const col = marketOfPos(p, data).col;
  const pr = data.price[col];
  if (pr === undefined) throw new Error(`가격 ${col}이 없다`);
  return pr;
}

/** 사건 목록(AC26, AC28). 키가 없으면 빈 목록. */
export function eventsOf(data: Pick<PosData, 'posEvents'>, id: string): readonly PosEvent[] {
  return data.posEvents[id] ?? [];
}

/**
 * Max Borrow LTV 복귀에 필요한 상환액(AC17, AC48): max(0, `debt` − `max` ÷ 100 × 담보 평가액).
 * 정확한 유리수로 돌려준다. `debt × 100 − 평가액 × max`를 100으로 나눈 값이다.
 */
export function repayToMax(p: BrwPosition, data: Pick<BrwData, 'markets' | 'price' | 'collat'>): Ratio {
  const c = collatOfPos(p, data);
  const debt100 = mul(dec(p.debt), dec(100));
  const cover = mul(collateralValue(p, data), dec(c.max));
  const e = Math.max(debt100.e, cover.e);
  const n = debt100.m * 10n ** BigInt(e - debt100.e) - cover.m * 10n ** BigInt(e - cover.e);
  return n > 0n ? { n, d: 100n * 10n ** BigInt(e) } : { n: 0n, d: 1n };
}

/** 올림 나눗셈(n ≥ 0, d > 0). */
function ceilDiv(n: bigint, d: bigint): bigint {
  const q = n / d;
  return n % d !== 0n ? q + 1n : q;
}

/**
 * Max Borrow LTV 복귀에 필요한 추가 담보(AC17, AC48): max(0, ceil(`debt` ÷ (`max` ÷ 100) ÷ 가격 − `qty`)).
 * 정확한 값에 올림한다. 가격이 0이면 null(AC45).
 */
export function addCollateralToMax(p: BrwPosition, data: Pick<BrwData, 'markets' | 'price' | 'collat'>): bigint | null {
  const price = dec(priceOfPos(p, data));
  if (price.m === 0n) return null;
  const c = collatOfPos(p, data);
  // (debt ÷ (max ÷ 100) − qty × price) ÷ price = (debt × 100 − qty × price × max) ÷ (max × price)
  const r = repayToMax(p, data); // (debt × 100 − 평가액 × max) ÷ 100, 0 이하면 0
  // r × 100 ÷ (max × price)
  const denom = mul(dec(c.max), price);
  const n = r.n * 100n * 10n ** BigInt(denom.e);
  const d = r.d * denom.m;
  return ceilDiv(n, d);
}

/** 게이지 위치(%): min(값, 70) ÷ 70 × 100. 반올림하지 않는다(AC24). */
export function gaugePos(v: number): number {
  return (Math.min(v, GAUGE_MAX) / GAUGE_MAX) * 100;
}

/** 현재 LTV 표시 위치(%): min(LTV, 70) ÷ 70 × 100(AC24). LTV는 정확한 유리수에서 읽는다. */
export function gaugeLtvPos(ltv: Ratio): number {
  const scale = 10n ** 15n;
  return Math.min(100, Number((ltv.n * 100n * scale) / (ltv.d * BigInt(GAUGE_MAX))) / Number(scale));
}

export type PosOracleBadge =
  | { text: 'Paused · corporate action'; tone: 'bad' }
  | { text: 'Delayed'; tone: 'warn' }
  | { text: 'Market closed · last price'; tone: 'neu' };

/** Oracle price 칸 배지(AC23): 정지 → 지연으로 셈 → 24/5 장외. 셋 다 아니면 null. */
export function positionOracleBadge(col: string, data: Pick<BrwData, 'collat' | 'oracleDelay' | 'oraclePaused' | 'equityOpen'>): PosOracleBadge | null {
  if (data.oraclePaused[col] === true) return { text: 'Paused · corporate action', tone: 'bad' };
  if (delayCounted(col, data)) return { text: 'Delayed', tone: 'warn' };
  if (data.collat.some((c) => c.a === col && c.feed === '24/5') && !data.equityOpen) return { text: 'Market closed · last price', tone: 'neu' };
  return null;
}

/** History Event 칸(AC27): 처음 나오는 " · multicall" 한 곳을 지우고, 소문자 `multicall`이 있으면 배지를 붙인다. */
export function eventText(ev: string): { text: string; multicall: boolean } {
  return { text: ev.replace(' · multicall', ''), multicall: ev.includes('multicall') };
}
