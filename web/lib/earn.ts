// Earn › Vault List 계산(EARN-001). DOM에 의존하지 않는다.
// 금액 합계와 유동성 경고선 비교는 DASH-001과 같은 정확한 십진 값(web/lib/dashboard.ts)으로 한다(4장 머리말, Q26 답).
import { LIQ_WARN_PCT } from '../data/sample.ts';
import type { Dec } from './dashboard.ts';
import { cmp, dec, mul, roundFixed, sumDec } from './dashboard.ts';
import { matchText } from './state.ts';

/** 화면이 읽는 볼트 필드(5장). 형식은 앞단이 보장한다(5.1). `dapAmt`는 읽지 않는다(Q13). */
export interface EarnVault {
  id: string;
  name: string;
  curator: string;
  addr: string;
  tvl: number;
  avail: number;
  apy: number;
  min: number;
  dapN: number;
  newDep: boolean;
  exposed: boolean;
  status: string;
  curatorChanged?: boolean;
}

/** 화면이 읽는 승인 요청 필드(AC31). */
export interface EarnRequest {
  status: string;
  target: string;
}

/** Status 필터의 고정 목록과 체크박스 id(AC6, 5.2). */
export const EARN_STATUSES = [
  { value: 'Active', id: 'est-active' },
  { value: 'Closed to New Deposits', id: 'est-closed' },
  { value: 'Deactivated', id: 'est-deactivated' },
] as const;

/** Exposed 필터 선택지(AC6). */
export const EXPOSED_OPTIONS: readonly string[] = ['All', 'On', 'Off'];

/** 필터 값. `st`는 체크된 Status 값이다(빈 목록이면 거르지 않는다, AC9). */
export interface EarnFilter {
  q: string;
  cur: string;
  st: readonly string[];
  ex: string;
}

/** 필터의 처음 상태(AC6, AC34). */
export function defaultFilter(): EarnFilter {
  return { q: '', cur: 'All', st: [], ex: 'All' };
}

/** 화면 조작 상태(ui)의 `earn` 값을 필터 값으로 읽는다. 없거나 모양이 다르면 처음 상태다(AC34). */
export function filterFromUi(raw: unknown): EarnFilter {
  const f = defaultFilter();
  if (typeof raw !== 'object' || raw === null) return f;
  const r = raw as Partial<Record<keyof EarnFilter, unknown>>;
  if (typeof r.q === 'string') f.q = r.q;
  if (typeof r.cur === 'string') f.cur = r.cur;
  if (Array.isArray(r.st)) f.st = r.st.filter((x): x is string => typeof x === 'string');
  if (typeof r.ex === 'string') f.ex = r.ex;
  return f;
}

/** Curator 선택지: "All"과 볼트 `curator` 값의 중복 없는 목록(처음 나온 순서)(AC6, AC29). */
export function curatorOptions(vaults: readonly Pick<EarnVault, 'curator'>[]): string[] {
  const out = ['All'];
  for (const v of vaults) if (!out.includes(v.curator)) out.push(v.curator);
  return out;
}

/** Status 체크 목록에 값을 넣거나 뺀다. 결과는 고정 목록 순서이고 목록 밖 값은 버린다. */
export function toggleStatus(current: readonly string[], value: string, on: boolean): string[] {
  return EARN_STATUSES.map((s) => s.value).filter((s) => (s === value ? on : current.includes(s)));
}

/** 필터 조건을 모두 만족하는 볼트(AC7~AC11). 데이터 순서를 그대로 둔다(AC14). */
export function filterVaults<T extends EarnVault>(vaults: readonly T[], f: EarnFilter): T[] {
  return vaults.filter(
    (v) =>
      matchText(f.q, v.id + v.name) &&
      (f.cur === 'All' || v.curator === f.cur) &&
      (f.st.length === 0 || f.st.includes(v.status)) &&
      (f.ex === 'All' || (f.ex === 'On') === v.exposed),
  );
}

/** 유동성 경고 볼트: `tvl` > 0이고 `avail × 100 < tvl × LIQ_WARN_PCT`(정확한 십진 값 비교)(AC4, AC19, AC20). */
export function isLiqWarn(v: Pick<EarnVault, 'tvl' | 'avail'>): boolean {
  return v.tvl > 0 && cmp(mul(dec(v.avail), dec(100)), mul(dec(v.tvl), dec(LIQ_WARN_PCT))) < 0;
}

/**
 * 가용 유동성 비율 `avail / tvl × 100`을 소수 1자리로 한 번 반올림한 문자열(AC18). `tvl`이 0이면 "0.0".
 * 나눗셈도 정확한 십진 값으로 하고 절반은 올린다.
 */
export function pctText(v: Pick<EarnVault, 'tvl' | 'avail'>): string {
  const t = dec(v.tvl);
  if (t.m === 0n) return '0.0';
  const a = dec(v.avail);
  const e = Math.max(a.e, t.e);
  const am = a.m * 10n ** BigInt(e - a.e);
  const tm = t.m * 10n ** BigInt(e - t.e);
  // 음수는 입력 계약 밖이다(5.1). 비율 × 10 = am × 1000 / tm을 반올림: (2 × am × 1000 + tm) / (2 × tm)
  const q = (am * 2000n + tm) / (tm * 2n);
  return roundFixed({ m: q, e: 1 }, 1);
}

/** 같은 볼트에 검토 중인 요청이 있는지(AC31). */
export function hasPending(id: string, requests: readonly EarnRequest[]): boolean {
  return requests.some((r) => r.status === 'In Review' && r.target === id);
}

export interface EarnSummary {
  /** 모든 볼트 `tvl`의 정확한 합(백만 USDC). */
  tvl: Dec;
  count: number;
  depositors: number;
  liquidityWarnings: number;
}

/** 요약 3칸(AC2~AC5). 필터와 관계없이 볼트 목록 전체로 계산한다. */
export function earnSummary(vaults: readonly EarnVault[]): EarnSummary {
  return {
    tvl: sumDec(vaults.map((v) => v.tvl)),
    count: vaults.length,
    depositors: vaults.reduce((a, v) => a + v.dapN, 0),
    liquidityWarnings: vaults.filter(isLiqWarn).length,
  };
}
