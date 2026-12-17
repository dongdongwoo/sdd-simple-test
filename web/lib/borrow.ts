// Borrow › Position List — All 뷰 계산(BRW-001). DOM에 의존하지 않는다.
// 담보 평가액, LTV, 청산가, 청산가 거리는 정확한 유리수(BigInt 분자 ÷ 분모)로 구하고 비교·정렬도 그 값으로 한다(AC37).
// 반올림은 표시할 때 한 번만 하며 절반은 0에서 먼 쪽으로 올리고, 반올림 결과가 0이면 부호 없이 보인다.
import type { Dec, Grade } from './dashboard.ts';
import { cmp, dday, dec, matured, mul, roundFixed, sumDec } from './dashboard.ts';
import type { AppState } from './state.ts';
import { addAudit, auditTime, matchText } from './state.ts';

/** 화면이 읽는 포지션 필드(5장). 형식은 앞단이 보장한다(5.1). */
export interface BrwPosition {
  id: string;
  inv: string;
  name: string;
  hold: boolean;
  mkt: string;
  qty: number;
  debt: number;
  rate?: number;
  status: string;
  liqN: number;
  /** 마지막 알림(BRW-002). 없으면 null. */
  notice?: BrwNotice | null;
}

/** 마지막 알림(BRW-002 5장): 종류 `t`, 시각 `at`, 발송 성공 `ok`. */
export interface BrwNotice {
  t: string;
  at: string;
  ok: boolean;
}

export interface BrwMarket {
  id: string;
  col: string;
  mat: string;
  lltv: number;
  status: string;
}

export interface BrwCollat {
  a: string;
  max: number;
  a1: number;
  /** Alert 2 단계값(BRW-002 AC23). Maturity 뷰의 재발송 표시 조건에서 쓴다. */
  a2?: number;
  feed?: string;
}

/** 화면이 읽는 데이터(5장). 이름은 `web/data/sample.ts`의 필드 그대로다. */
export interface BrwData {
  today: string;
  price: Readonly<Record<string, number>>;
  oracleDelay: Readonly<Record<string, boolean>>;
  oraclePaused: Readonly<Record<string, boolean>>;
  equityOpen: boolean;
  collat: readonly BrwCollat[];
  markets: readonly BrwMarket[];
  positions: readonly BrwPosition[];
  /**
   * 청산 이벤트(BRW-003 5장): [시각, 포지션, 유형, LTV 전후, 가져간 담보, 상환된 부채, 부족액, 이후 상태].
   * 앞단이 늘 넘기지만(5.1), 이 필드를 읽지 않는 All · Maturity 뷰의 기존 호출 모양을 깨지 않으려고 선택 필드로 둔다.
   */
  liqEvents?: readonly LiqEvent[];
}

/** 청산 이벤트 한 건(BRW-003 5장). 0번째 값은 `YYYY-MM-DD HH:mm`(UTC)이다. */
export type LiqEvent = readonly string[];

/** Grade 순서(AC8, AC15). */
export const GRADES: readonly Grade[] = ['Safe', 'Normal', 'Caution', 'Liquidatable'];

/** Grade 선택지(AC15). */
export const GRADE_OPTIONS: readonly string[] = ['All', ...GRADES];

/** Status 선택지(AC16). */
export const STATUS_OPTIONS: readonly string[] = ['All', 'Active', 'Repaid', 'Liquidated'];

// ---- 정확한 유리수 ----

/** 값 = n ÷ d (d > 0). */
export interface Ratio {
  n: bigint;
  d: bigint;
}

function ratioOf(a: Dec): Ratio {
  return { n: a.m, d: 10n ** BigInt(a.e) };
}

/** a ÷ b. b는 0이 아니어야 한다. */
function divRatio(a: Ratio, b: Ratio): Ratio {
  const n = a.n * b.d;
  const d = a.d * b.n;
  return d < 0n ? { n: -n, d: -d } : { n, d };
}

function subRatio(a: Ratio, b: Ratio): Ratio {
  return { n: a.n * b.d - b.n * a.d, d: a.d * b.d };
}

function mulRatio(a: Ratio, b: Ratio): Ratio {
  return { n: a.n * b.n, d: a.d * b.d };
}

/** a < b 이면 음수, 같으면 0, 크면 양수. */
export function cmpRatio(a: Ratio, b: Ratio): number {
  const x = a.n * b.d;
  const y = b.n * a.d;
  return x < y ? -1 : x > y ? 1 : 0;
}

/** 유리수를 소수 `digits`자리로 한 번 반올림한 십진 문자열. 절반은 0에서 먼 쪽, 결과가 0이면 부호 없음. */
export function roundRatio(r: Ratio, digits: number): string {
  const neg = r.n < 0n;
  const abs = neg ? -r.n : r.n;
  const scaled = abs * 10n ** BigInt(digits);
  const q = scaled / r.d;
  const rem = scaled % r.d;
  const m = rem * 2n >= r.d ? q + 1n : q;
  return roundFixed({ m: neg ? -m : m, e: digits }, digits);
}

/** 반올림한 십진 문자열에 천 단위 구분 기호를 넣는다. 예: "-12345.6" → "-12,345.6" */
export function group(s: string): string {
  const neg = s.startsWith('-');
  const body = neg ? s.slice(1) : s;
  const dot = body.indexOf('.');
  const int = dot < 0 ? body : body.slice(0, dot);
  const frac = dot < 0 ? '' : body.slice(dot);
  return `${neg ? '-' : ''}${int.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}${frac}`;
}

/** 정확한 십진 값을 소수 `digits`자리로 한 번 반올림하고 천 단위 구분 기호를 넣는다. */
export function fmtDec(a: Dec, digits: number): string {
  return group(roundFixed(a, digits));
}

/** 유리수를 소수 `digits`자리로 한 번 반올림하고 천 단위 구분 기호를 넣는다. */
export function fmtRatio(r: Ratio, digits: number): string {
  return group(roundRatio(r, digits));
}

// ---- 포지션 계산 ----

function marketOf(p: BrwPosition, data: Pick<BrwData, 'markets'>): BrwMarket {
  const m = data.markets.find((x) => x.id === p.mkt);
  if (!m) throw new Error(`마켓 ${p.mkt}이 없다`);
  return m;
}

function priceOf(col: string, data: Pick<BrwData, 'price'>): number {
  const pr = data.price[col];
  if (pr === undefined) throw new Error(`가격 ${col}이 없다`);
  return pr;
}

/** 담보 평가액 `qty × price`(정확한 값, AC22, AC37). */
export function collateralValue(p: BrwPosition, data: Pick<BrwData, 'markets' | 'price'>): Dec {
  return mul(dec(p.qty), dec(priceOf(marketOf(p, data).col, data)));
}

/** LTV(%): `debt` > 0이고 평가액 > 0이면 `debt ÷ 평가액 × 100`, 아니면 null(AC4). */
export function ltvOf(p: BrwPosition, data: Pick<BrwData, 'markets' | 'price'>): Ratio | null {
  const v = collateralValue(p, data);
  if (!(p.debt > 0) || v.m <= 0n) return null;
  return divRatio(ratioOf(mul(dec(p.debt), dec(100))), ratioOf(v));
}

/**
 * Grade: Active이고 `debt` > 0인 포지션만 있다(AC5, AC6).
 * 경계는 `debt × 100`과 `평가액 × 경계값`을 정확한 값으로 비교한다(AC37). 평가액이 0이면 LTV를 무한대로 보아 Liquidatable이다.
 */
export function gradeOfPosition(p: BrwPosition, data: BrwData): Grade | null {
  if (p.status !== 'Active' || !(p.debt > 0)) return null;
  const m = marketOf(p, data);
  const c = data.collat.find((x) => x.a === m.col);
  if (!c) throw new Error(`담보 ${m.col}이 없다`);
  const value = collateralValue(p, data);
  const debt100 = mul(dec(p.debt), dec(100));
  if (cmp(debt100, mul(value, dec(m.lltv))) >= 0 || matured(m.mat, data.today)) return 'Liquidatable';
  if (cmp(debt100, mul(value, dec(c.a1))) >= 0) return 'Caution';
  if (cmp(debt100, mul(value, dec(c.max))) > 0) return 'Normal';
  return 'Safe';
}

/** 청산가 = `debt ÷ (qty × lltv ÷ 100)`. `debt` > 0이고 평가액 > 0일 때만 있다(AC24). */
export function liqPriceOf(p: BrwPosition, data: Pick<BrwData, 'markets' | 'price'>): Ratio | null {
  if (ltvOf(p, data) === null) return null;
  const m = marketOf(p, data);
  return divRatio(ratioOf(mul(dec(p.debt), dec(100))), ratioOf(mul(dec(p.qty), dec(m.lltv))));
}

/** 청산가와 현재 가격의 차이 %: (청산가 − 현재 가격) ÷ 현재 가격 × 100(AC24). */
export function liqGapPct(p: BrwPosition, data: Pick<BrwData, 'markets' | 'price'>): Ratio | null {
  const lp = liqPriceOf(p, data);
  if (lp === null) return null;
  const pr = ratioOf(dec(priceOf(marketOf(p, data).col, data)));
  return mulRatio(divRatio(subRatio(lp, pr), pr), { n: 100n, d: 1n });
}

/** 청산가까지 거리: (현재 가격 − 청산가) ÷ 현재 가격(AC29). 청산가가 없으면 null. */
export function liqDistance(p: BrwPosition, data: Pick<BrwData, 'markets' | 'price'>): Ratio | null {
  const lp = liqPriceOf(p, data);
  if (lp === null) return null;
  const pr = ratioOf(dec(priceOf(marketOf(p, data).col, data)));
  return divRatio(subRatio(pr, lp), pr);
}

/** 정렬 묶음(AC29): 0 = Active·`debt` > 0·평가액 0, 1 = 청산가 있음, 2 = 그 밖. */
function sortGroup(p: BrwPosition, data: BrwData): number {
  if (liqPriceOf(p, data) !== null) return 1;
  if (p.status === 'Active' && p.debt > 0) return 0;
  return 2;
}

/** 청산가까지 거리 오름차순(AC29). 같은 값과 같은 묶음 안은 배열 순서를 유지한다(안정 정렬). */
export function sortPositions<T extends BrwPosition>(list: readonly T[], data: BrwData): T[] {
  // Array.prototype.sort는 안정 정렬이다. 같은 값이면 0을 돌려 배열 순서를 유지한다.
  const keyed = list.map((p) => ({ p, g: sortGroup(p, data), d: liqDistance(p, data) }));
  keyed.sort((a, b) => (a.g !== b.g ? a.g - b.g : a.d && b.d ? cmpRatio(a.d, b.d) : 0));
  return keyed.map((k) => k.p);
}

/** 담보 피드가 24/5인지(00-common 8장 `is245`). `feed`가 없으면 아니다. */
function is245(col: string, data: Pick<BrwData, 'collat'>): boolean {
  return data.collat.some((c) => c.a === col && c.feed === '24/5');
}

/** 지연으로 세는지(AC28). */
export function delayCounted(col: string, data: Pick<BrwData, 'collat' | 'oracleDelay' | 'equityOpen'>): boolean {
  return data.oracleDelay[col] === true && !(is245(col, data) && !data.equityOpen);
}

export type OracleBadge = { text: 'Price paused'; tone: 'bad' } | { text: 'Price delayed'; tone: 'warn' } | { text: 'Market closed'; tone: 'neu' };

/** Grade 옆 오라클 상태 배지(AC27). 없으면 null. */
export function oracleBadge(col: string, data: Pick<BrwData, 'collat' | 'oracleDelay' | 'oraclePaused' | 'equityOpen'>): OracleBadge | null {
  if (data.oraclePaused[col] === true) return { text: 'Price paused', tone: 'bad' };
  if (delayCounted(col, data)) return { text: 'Price delayed', tone: 'warn' };
  if (is245(col, data) && !data.equityOpen) return { text: 'Market closed', tone: 'neu' };
  return null;
}

/** D-day 표기: D-day ≥ 0이면 "D-n", 음수면 "D+n"(AC21). */
export function ddayLabel(mat: string, today: string): string {
  const d = dday(mat, today);
  return d >= 0 ? `D-${d}` : `D+${-d}`;
}

/** Market 칸 글자: "`col` · MM-DD · D-day"(AC21). */
export function marketCell(m: BrwMarket, today: string): string {
  return `${m.col} · ${m.mat.slice(5)} · ${ddayLabel(m.mat, today)}`;
}

// ---- 요약 카드 ----

export interface GradeCard {
  grade: Grade;
  count: number;
  /** `debt`의 정확한 합. */
  amount: Dec;
}

/** 요약 카드 4개(AC8, AC9). 필터와 무관하게 전체 포지션으로 계산한다. */
export function gradeCards(data: BrwData): GradeCard[] {
  return GRADES.map((grade) => {
    const list = data.positions.filter((p) => gradeOfPosition(p, data) === grade);
    return { grade, count: list.length, amount: sumDec(list.map((p) => p.debt)) };
  });
}

// ---- 필터 ----

/** 필터 값(AC11). `mk`는 Market 선택지의 표시 글자다. */
export interface BrwFilter {
  q: string;
  inv: string;
  mk: string;
  gr: string;
  st: string;
}

export function defaultFilter(): BrwFilter {
  return { q: '', inv: '', mk: 'All', gr: 'All', st: 'All' };
}

/** 화면 조작 상태(ui)의 값을 필터 값으로 읽는다. 없거나 모양이 다르면 처음 상태다(AC38). */
export function filterFromUi(raw: unknown): BrwFilter {
  const f = defaultFilter();
  if (typeof raw !== 'object' || raw === null) return f;
  const r = raw as Partial<Record<keyof BrwFilter, unknown>>;
  for (const k of ['q', 'inv', 'mk', 'gr', 'st'] as const) {
    const v = r[k];
    if (typeof v === 'string') f[k] = v;
  }
  return f;
}

export interface MarketOption {
  label: string;
  id: string;
}

/** Market 선택지(AC14): Unregistered가 아닌 마켓, 데이터 순서, 같은 표시 이름이 둘 이상이면 " · id"를 덧붙인다. "All"은 빼고 돌려준다. */
export function marketOptions(markets: readonly BrwMarket[]): MarketOption[] {
  const list = markets.filter((m) => m.status !== 'Unregistered');
  const name = (m: BrwMarket): string => `${m.col} · ${m.mat}`;
  return list.map((m) => {
    const dup = list.filter((x) => name(x) === name(m)).length > 1;
    return { label: dup ? `${name(m)} · ${m.id}` : name(m), id: m.id };
  });
}

/**
 * 선택지에 없는 선택 값은 "All"로 본다. 필터 묶음과 결과가 같은 값을 쓴다.
 * Market 값이 선택지에 없으면 Market · Grade · Status 세 값을 모두 "All"로 본다(AC47). 텍스트 필터는 그대로 둔다.
 */
export function normalizeFilter(f: BrwFilter, markets: readonly BrwMarket[]): BrwFilter {
  if (f.mk !== 'All' && !marketOptions(markets).some((o) => o.label === f.mk)) return { ...f, mk: 'All', gr: 'All', st: 'All' };
  return { ...f, gr: GRADE_OPTIONS.includes(f.gr) ? f.gr : 'All', st: STATUS_OPTIONS.includes(f.st) ? f.st : 'All' };
}

/**
 * 선택 상자 · 입력 칸 하나를 바꾼 뒤의 필터 값. 이전 값은 화면이 보이던 값(`normalizeFilter`)으로 바꾼 뒤 덮어쓴다.
 * AC47로 선택 상자가 "All"을 보이게 된 뒤 사용자가 Grade · Status를 고르면 그 값으로 거른다(AC15, AC16).
 */
export function patchFilter(raw: unknown, patch: Partial<BrwFilter>, markets: readonly BrwMarket[]): BrwFilter {
  return { ...normalizeFilter(filterFromUi(raw), markets), ...patch };
}

/** 필터 조건을 모두 만족하는 포지션(AC12~AC17). 데이터 순서를 그대로 둔다. */
export function filterPositions<T extends BrwPosition>(list: readonly T[], f: BrwFilter, data: BrwData): T[] {
  const n = normalizeFilter(f, data.markets);
  const mkId = marketOptions(data.markets).find((o) => o.label === n.mk)?.id;
  return list.filter(
    (p) =>
      matchText(n.q, p.id) &&
      matchText(n.inv, p.inv + p.name) &&
      (n.mk === 'All' || p.mkt === mkId) &&
      (n.gr === 'All' || gradeOfPosition(p, data) === n.gr) &&
      (n.st === 'All' || p.status === n.st),
  );
}

/** 표에 그릴 목록: 필터 뒤 청산가까지 거리 오름차순(AC29, AC30). */
export function visiblePositions(data: BrwData, f: BrwFilter): BrwPosition[] {
  return sortPositions(filterPositions(data.positions, f, data), data);
}

// ---- Maturity 뷰(BRW-002) ----

/**
 * Maturity 뷰 대상(R1, R2, AC1~AC7): Active이고 D-day 값 7 이하(만기 경과 포함), `debt`와 관계없음.
 * 마켓 만기일(YYYY-MM-DD) 오름차순, 같으면 배열 순서(안정 정렬).
 */
export function maturityPositions<T extends BrwPosition>(list: readonly T[], data: Pick<BrwData, 'markets' | 'today'>): T[] {
  const keyed = list
    .filter((p) => p.status === 'Active' && dday(marketOf(p, data).mat, data.today) <= 7)
    .map((p) => ({ p, mat: marketOf(p, data).mat }));
  keyed.sort((a, b) => (a.mat < b.mat ? -1 : a.mat > b.mat ? 1 : 0));
  return keyed.map((k) => k.p);
}

/**
 * 현재 알림 단계(AC23, AC43, AC45, 00-common 8장 `alv`): Active가 아니거나 `debt` ≤ 0이면 0,
 * `debt × 100 ≥ 평가액 × a2`이면 2, `≥ 평가액 × a1`이면 1, 그 밖 0. 평가액 0이고 `debt` > 0이면 2다.
 */
export function alertLevel(p: BrwPosition, data: Pick<BrwData, 'markets' | 'price' | 'collat'>): number {
  if (p.status !== 'Active' || !(p.debt > 0)) return 0;
  const m = marketOf(p, data);
  const c = data.collat.find((x) => x.a === m.col);
  if (!c || c.a2 === undefined) throw new Error(`담보 ${m.col}의 단계값이 없다`);
  const value = collateralValue(p, data);
  const debt100 = mul(dec(p.debt), dec(100));
  if (cmp(debt100, mul(value, dec(c.a2))) >= 0) return 2;
  if (cmp(debt100, mul(value, dec(c.a1))) >= 0) return 1;
  return 0;
}

/**
 * [Resend notice] 표시 조건(R7, AC22~AC25, AC39): `notice`가 있고 Active이고 `debt` > 0이며
 * "Alert n"이면 현재 알림 단계 ≥ n, "Liquidatable"이면 현재 Grade가 Liquidatable, 그 밖의 알림은 항상.
 */
export function canResend(p: BrwPosition, data: BrwData): boolean {
  const n = p.notice;
  if (!n || p.status !== 'Active' || !(p.debt > 0)) return false;
  if (/^Alert \d/.test(n.t)) return alertLevel(p, data) >= Number(n.t.slice(6));
  if (n.t === 'Liquidatable') return gradeOfPosition(p, data) === 'Liquidatable';
  return true;
}

/** 재발송 확인의 결과(AC28~AC33, AC40). */
export type ResendResult = { ok: true; at: string } | { ok: false };

/**
 * 재발송 확인(R9, AC28~AC33, AC40, AC41). 실행 순간 대상과 표시 조건을 다시 판정하고, 어긋나면 아무것도 바꾸지 않는다.
 * 맞으면 기록 시각을 한 번 구해 `notice`(ok, at), `posEvents[id]` 맨 앞, 감사 기록 맨 앞(FND-001 `addAudit`)에 모두 쓴다.
 */
export function applyResend(state: AppState, id: string, reason: string, nowMs: number): ResendResult {
  const data = state.data;
  const p = data.positions.find((x) => x.id === id);
  if (!p || !p.notice || !canResend(p, data)) return { ok: false };
  const at = auditTime(data.today, nowMs);
  const events = data.posEvents as Record<string, string[][] | undefined>;
  p.notice.ok = true;
  p.notice.at = at;
  const list = events[id] ?? [];
  list.unshift([at, 'Admin', 'Notice resent', reason]);
  events[id] = list;
  addAudit(state, 'Resend notice', id, reason, nowMs);
  return { ok: true, at };
}

// ---- Liquidation 뷰(BRW-003) ----

/** Waiting for liquidation 대상(R2, AC2~AC6, AC26, AC28, AC29): Grade가 Liquidatable인 포지션, 배열 순서 그대로. */
export function liquidationPositions<T extends BrwPosition>(list: readonly T[], data: BrwData): T[] {
  return list.filter((p) => gradeOfPosition(p, data) === 'Liquidatable');
}

/** 이벤트 기간(R7, AC17, AC18): 경과일 30 이하. */
export const LIQ_WINDOW_DAYS = 30;

const DAY_MS = 86_400_000;

/** 이벤트 시각 `YYYY-MM-DD HH:mm`을 UTC로 읽은 ms. */
export function liqEventTime(at: string): number {
  return Date.parse(`${at.replace(' ', 'T')}:00Z`);
}

/**
 * Liquidation events 대상(R7, AC17~AC20, AC25): 경과일 = (`today` − 이벤트 시각) ÷ 1일이 30 이하인 이벤트, 배열 순서 그대로.
 * 하한은 없어 `today`보다 뒤의 이벤트도 들어간다. 정수 ms끼리 비교한다.
 */
export function recentLiqEvents(events: readonly LiqEvent[], today: string): LiqEvent[] {
  const base = Date.parse(today);
  return events.filter((e) => base - liqEventTime(e[0] ?? '') <= LIQ_WINDOW_DAYS * DAY_MS);
}
