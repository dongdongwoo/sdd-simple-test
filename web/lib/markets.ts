// Markets › Market List 계산(MKT-001). DOM에 의존하지 않는다.
// 판정 규칙은 공통 문서 8장 프로토타입(`dday`, `ddl`, `mStatus`, `delayCounted`, `pausedNow`, `pendingFor`)을 따른다.
// 이용률은 부동소수로 계산하지 않고 정확한 정수 몫으로 구해 표시할 때 한 번 반올림한다(4장 머리말, Q10).
import { dec } from './dashboard.ts';

/** 화면이 읽는 마켓 필드(5장). 형식은 앞단이 보장한다(5.1). */
export interface MktMarket {
  id: string;
  addr: string;
  col: string;
  mat: string;
  lltv: number;
  status: string;
  exposed: boolean;
  blocked: boolean;
  borrowed: number;
  supplied: number;
}

export interface MktCollat {
  a: string;
  type: string;
  issuer: string;
  oracle: string;
  feed?: string;
}

export interface MktRequest {
  type: string;
  status: string;
  target: string;
  payload: Readonly<Record<string, unknown>>;
}

/** 화면이 읽는 데이터(5장). 이름은 `web/data/sample.ts`의 필드 그대로다. */
export interface MktData {
  today: string;
  oracleDelay: Readonly<Record<string, boolean>>;
  oraclePaused: Readonly<Record<string, boolean>>;
  equityOpen: boolean;
  markets: readonly MktMarket[];
  collat: readonly MktCollat[];
  positions: ReadonlyArray<{ mkt: string; status: string }>;
  requests: readonly MktRequest[];
}

/** 필터 값(AC20). */
export interface MktFilter {
  q: string;
  col: string;
  st: string;
  ex: string;
  bl: string;
}

/** Status 필터 선택지(AC15). */
export const MKT_STATUS_OPTIONS: readonly string[] = ['All', 'Pending', 'Active', 'Matured'];

/** Exposed · New Borrow Blocked 필터 선택지(AC16, AC17). */
export const MKT_ONOFF_OPTIONS: readonly string[] = ['All', 'On', 'Off'];

/** 필터의 처음 상태(AC20). */
export function defaultMktFilter(): MktFilter {
  return { q: '', col: 'All', st: 'All', ex: 'All', bl: 'All' };
}

/** 화면 조작 상태(ui)의 값을 필터 값으로 읽는다. 없거나 모양이 다르면 처음 상태다(AC20, AC42). */
export function mktFilterFromUi(raw: unknown): MktFilter {
  const f = defaultMktFilter();
  if (typeof raw !== 'object' || raw === null) return f;
  const r = raw as Partial<Record<keyof MktFilter, unknown>>;
  for (const k of ['q', 'col', 'st', 'ex', 'bl'] as const) {
    const v = r[k];
    if (typeof v === 'string') f[k] = v;
  }
  return f;
}

const DAY = 864e5;

/** 만기일 00:00 UTC에서 기준 시각을 뺀 일수를 반올림한 값(공통 문서 8장 `dday`). */
export function mktDday(mat: string, today: string): number {
  return Math.round((Date.parse(`${mat}T00:00:00Z`) - Date.parse(today)) / DAY);
}

/** D-day 표기(AC26, 공통 문서 8장 `ddl`): 0 이상이면 "D-n", 음수면 "D+n". */
export function mktDdl(mat: string, today: string): string {
  const n = mktDday(mat, today);
  return n >= 0 ? `D-${Math.abs(n)}` : `D+${-n}`;
}

/** 마켓의 표시 상태(AC7~AC9, 공통 문서 8장 `mStatus`). */
export function marketStatus(m: MktMarket, data: Pick<MktData, 'requests' | 'today'>): string {
  if (m.status === 'Unregistered' && data.requests.some((r) => r.type === 'mkt_register' && r.payload['id'] === m.id && r.status === 'In Review')) return 'Pending';
  if (m.status === 'Active' && mktDday(m.mat, data.today) < 0) return 'Matured';
  return m.status;
}

/** 담보 항목. 없으면 undefined(AC24, AC29). */
export function collatOf(col: string, data: Pick<MktData, 'collat'>): MktCollat | undefined {
  return data.collat.find((c) => c.a === col);
}

/** 오라클 정지(공통 문서 8장 `pausedNow`). 키가 없으면 정지가 아니다. */
export function pausedNow(col: string, data: Pick<MktData, 'oraclePaused'>): boolean {
  return data.oraclePaused[col] === true;
}

/** 지연으로 세는지(AC31, 공통 문서 8장 `delayCounted`): 24/5 피드의 장외 지연은 세지 않는다. */
export function delayCounted(col: string, data: Pick<MktData, 'collat' | 'oracleDelay' | 'equityOpen'>): boolean {
  if (data.oracleDelay[col] !== true) return false;
  const is245 = data.collat.some((c) => c.a === col && c.feed === '24/5');
  return !(is245 && !data.equityOpen);
}

/** Oracle 칸 배지(AC30~AC32). Paused가 Delayed보다 우선한다. 없으면 null. */
export function mktOracleBadge(col: string, data: Pick<MktData, 'collat' | 'oracleDelay' | 'oraclePaused' | 'equityOpen'>): { text: 'Paused'; tone: 'bad' } | { text: 'Delayed'; tone: 'warn' } | null {
  if (pausedNow(col, data)) return { text: 'Paused', tone: 'bad' };
  if (delayCounted(col, data)) return { text: 'Delayed', tone: 'warn' };
  return null;
}

/** 경고 강조 행(AC33): 표시 상태가 Active이고 오라클 이상(Paused 또는 세는 Delayed)이 있다. */
export function isMktWarn(m: MktMarket, data: MktData): boolean {
  return marketStatus(m, data) === 'Active' && mktOracleBadge(m.col, data) !== null;
}

/** 같은 마켓을 대상으로 한 검토 중 요청이 있는지(AC40, 공통 문서 `pendingFor`). */
export function mktPending(id: string, requests: readonly Pick<MktRequest, 'status' | 'target'>[]): boolean {
  return requests.some((r) => r.status === 'In Review' && r.target === id);
}

/** Active 포지션 수(AC28). */
export function activePositions(id: string, data: Pick<MktData, 'positions'>): number {
  return data.positions.filter((p) => p.mkt === id && p.status === 'Active').length;
}

/**
 * 이용률 `borrowed ÷ supplied × 100`을 소수 0자리로 한 번 반올림한 정수 문자열(AC27, EX27).
 * 두 값을 같은 자릿수의 정수(USDC 최소 단위 이하의 정확한 값)로 바꿔 정수 나눗셈으로 구하고, 버리는 부분이 정확히 0.5면 올린다.
 * `supplied`가 0이면 null.
 */
export function utilizationText(borrowed: number, supplied: number): string | null {
  const b = dec(borrowed);
  const s = dec(supplied);
  if (s.m === 0n) return null;
  const e = Math.max(b.e, s.e);
  const bm = b.m * 10n ** BigInt(e - b.e);
  const sm = s.m * 10n ** BigInt(e - s.e);
  // 음수는 입력 계약 밖이다(5.1). round(bm × 100 / sm) = floor((2 × bm × 100 + sm) / (2 × sm))
  const q = (bm * 200n + sm) / (sm * 2n);
  return q.toString();
}

/** Collateral 선택지: All과 `markets` 전체의 `col` 값(처음 나온 순서, 중복 없음)(AC13). */
export function collateralOptions(markets: readonly Pick<MktMarket, 'col'>[]): string[] {
  const out = ['All'];
  for (const m of markets) if (!out.includes(m.col)) out.push(m.col);
  return out;
}

/** 선택 상자 값이 선택지에 없으면 All로 본다(데이터가 바뀐 경우). */
export function normalizeMktFilter(f: MktFilter, markets: readonly Pick<MktMarket, 'col'>[]): MktFilter {
  const pick = (v: string, opts: readonly string[]): string => (opts.includes(v) ? v : 'All');
  return { q: f.q, col: pick(f.col, collateralOptions(markets)), st: pick(f.st, MKT_STATUS_OPTIONS), ex: pick(f.ex, MKT_ONOFF_OPTIONS), bl: pick(f.bl, MKT_ONOFF_OPTIONS) };
}

/** On/Off 필터 값과 저장 값을 그대로 비교한다. All · On · Off 밖의 값은 어떤 행과도 맞지 않는다(6장 [답변 Q19]). */
function onOffMatch(v: string, stored: boolean): boolean {
  return v === 'All' || (v === 'On' && stored) || (v === 'Off' && !stored);
}

/**
 * 목록에 보일 마켓(AC5, AC6, AC11, AC14~AC18). Unregistered가 아닌 마켓을 데이터 순서대로 두고 필터를 모두 적용한다.
 * Market ID는 `addr`만 대소문자를 무시한 부분 일치로 찾고 앞뒤 공백을 자르지 않는다.
 */
export function filterMarkets(data: MktData, f: MktFilter): MktMarket[] {
  const q = f.q.toLowerCase();
  return data.markets.filter((m) => {
    const st = marketStatus(m, data);
    return (
      st !== 'Unregistered' &&
      (q === '' || m.addr.toLowerCase().includes(q)) &&
      (f.col === 'All' || m.col === f.col) &&
      (f.st === 'All' || st === f.st) &&
      onOffMatch(f.ex, m.exposed) &&
      onOffMatch(f.bl, m.blocked)
    );
  });
}
