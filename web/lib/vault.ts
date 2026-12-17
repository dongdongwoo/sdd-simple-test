// Earn › Vault Detail 계산(EARN-004). DOM에 의존하지 않는다.
// 금액은 부동소수 대신 정확한 십진 값(web/lib/dashboard.ts)으로 계산하고 반올림은 표시할 때 한 번만 한다(AC27, Q34).
import { DEF_VG } from '../data/sample.ts';
import type { Dec } from './dashboard.ts';
import { add, dec, roundFixed } from './dashboard.ts';
import { fmt } from './format.ts';
import { pctText } from './earn.ts';
import { matchText } from './state.ts';
import type { ApprovalRequest, RequestStore } from './requests.ts';
import { createRequest } from './requests.ts';

/** 화면이 읽는 볼트 필드(5장). 형식은 앞단이 보장한다(5.1). */
export interface VaultDetail {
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
  /** [이름, 비중 %, 공급 한도 문자열] */
  alloc: ReadonlyArray<ReadonlyArray<string | number>>;
  /** 볼트 게이트 주소. 없으면 DEF_VG, null이면 설정 없음(AC17). */
  vg?: string | null;
}

/** 화면이 읽는 예치자 필드(5장). */
export interface Depositor {
  inv: string;
  name: string;
  hold: boolean;
  shares: string;
  prin: number;
  cur: number;
  since: string;
  act: string;
}

export interface GateInfo {
  addr: string;
  name: string;
}

/** 화면이 읽는 승인 요청 필드(AC9, AC10). */
export interface VaultRequest {
  id: string;
  status: string;
  target: string;
  summary: string;
}

/** 볼트를 대상으로 하는 "In Review" 요청 중 목록에서 가장 앞의 것(공통 문서 8장 `pendingFor`, AC9, AC10). */
export function pendingFor<T extends VaultRequest>(requests: readonly T[], id: string): T | undefined {
  return requests.find((r) => r.status === 'In Review' && r.target === id);
}

/** Vault gate 표시(AC17): `vg`가 없으면 DEF_VG, null이면 "not set", 등록된 게이트가 없으면 "{주소} (not registered)". */
export function vaultGateText(v: Pick<VaultDetail, 'vg'>, gates: readonly GateInfo[], defVg: string = DEF_VG): string {
  const addr = v.vg === undefined ? defVg : v.vg;
  if (addr === null) return 'not set';
  const g = gates.find((x) => x.addr === addr);
  return g ? g.name : `${addr} (not registered)`;
}

/** 금액 표시: 정확한 십진 값을 소수 `digits`자리로 한 번 반올림해 천 단위 구분으로 쓴다. */
export function moneyText(n: number, digits: number): string {
  return fmt(roundFixed(dec(n), digits), digits);
}

/** Available liquidity 비율(AC15, AC16): `tvl`이 0이면 "0", 아니면 소수 1자리. */
export function availPctText(v: Pick<VaultDetail, 'tvl' | 'avail'>): string {
  if (v.tvl === 0) return '0';
  return fmt(pctText(v), 1);
}

/** Depositors 필터 값(AC21~AC23). */
export interface DepositorFilter {
  q: string;
  hold: string;
}

/** Hold 선택지(AC22). */
export const HOLD_OPTIONS: readonly string[] = ['All', 'Hold only'];

export function defaultDepositorFilter(): DepositorFilter {
  return { q: '', hold: 'All' };
}

/** 화면 조작 상태(ui)의 값을 필터 값으로 읽는다. 없거나 모양이 다르면 처음 상태다(AC43). */
export function depositorFilterFromUi(raw: unknown): DepositorFilter {
  const f = defaultDepositorFilter();
  if (typeof raw !== 'object' || raw === null) return f;
  const r = raw as Partial<Record<keyof DepositorFilter, unknown>>;
  if (typeof r.q === 'string') f.q = r.q;
  if (typeof r.hold === 'string' && HOLD_OPTIONS.includes(r.hold)) f.hold = r.hold;
  return f;
}

/** 두 조건을 모두 만족하는 예치자(AC21~AC23). 데이터 순서를 그대로 둔다(AC26). */
export function filterDepositors<T extends Depositor>(list: readonly T[], f: DepositorFilter): T[] {
  return list.filter((d) => matchText(f.q, d.inv + d.name) && (f.hold !== 'Hold only' || d.hold));
}

/** 볼트의 예치자 목록. 항목이 없으면 빈 목록(5.1). */
export function depositorsOf<T>(all: Readonly<Record<string, readonly T[]>>, id: string): readonly T[] {
  return Object.prototype.hasOwnProperty.call(all, id) ? (all[id] ?? []) : [];
}

export type YieldTone = 'ok' | 'neu' | 'bad';

function neg(a: Dec): Dec {
  return { m: -a.m, e: a.e };
}

/**
 * Accrued yield(AC27, AC37, AC55): `cur − prin`을 정확한 십진 값으로 빼고 소수 2자리로 한 번 반올림한다(절반은 0에서 먼 쪽).
 * 반올림한 값이 0보다 크면 "+" 붙임과 ok, 0이면 "0.00"과 neu, 음수면 "-"와 bad.
 */
export function accruedYield(cur: number, prin: number): { text: string; tone: YieldTone } {
  const r = roundFixed(add(dec(cur), neg(dec(prin))), 2);
  if (/^-?0\.00$/.test(r)) return { text: '0.00', tone: 'neu' };
  if (r.startsWith('-')) return { text: fmt(r, 2), tone: 'bad' };
  return { text: `+${fmt(r, 2)}`, tone: 'ok' };
}

// ---- Edit vault(AC29~AC32, AC42, AC48) ----

/** Display Name 정리(AC48): 앞뒤 공백을 지우고 줄바꿈을 공백 하나로 바꾼다. 가운데 공백은 그대로 둔다. */
export function normalizeName(raw: string): string {
  return raw.trim().replace(/\r\n|\r|\n/g, ' ');
}

/**
 * Min Deposit 검사(AC31): 앞뒤 공백을 지운 값이 `정수부` 또는 `정수부.소수부`(소수 1~6자리)이고 0보다 클 때만 통과한다.
 * 정수부는 "0" 한 자리가 아니면 0으로 시작하지 않는다. 숫자는 ASCII 0~9만 본다.
 * 통과하면 숫자 값과 summary에 쓸 글자(AC32: 소수부가 없으면 0자리, 있으면 입력한 소수 자릿수 그대로 천 단위 구분)를 돌려준다.
 */
export function parseMinDeposit(raw: string): { value: number; text: string } | null {
  const s = raw.trim();
  const m = /^(0|[1-9][0-9]*)(?:\.([0-9]{1,6}))?$/.exec(s);
  if (!m) return null;
  const value = Number(s);
  if (!(value > 0)) return null;
  const digits = (m[2] ?? '').length;
  return { value, text: fmt(value, digits) };
}

/** Min Deposit 칸에 미리 채울 글자(AC29): 현재 `min`을 지수 표기 없는 십진 문자열로 쓴다. */
export function plainNumber(n: number): string {
  const d = dec(n);
  const negative = d.m < 0n;
  const abs = (negative ? -d.m : d.m).toString().padStart(d.e + 1, '0');
  const body = d.e === 0 ? abs : `${abs.slice(0, -d.e)}.${abs.slice(-d.e)}`;
  return negative ? `-${body}` : body;
}

/** 제출 결과. `stale`은 동시 변경(AC42), `invalid`는 입력 검사 실패(AC31)이고 `field`는 처음 걸린 칸의 id다(AC57). */
export type VaultEditOutcome =
  | { kind: 'stale' }
  | { kind: 'invalid'; field: 'en' | 'em' }
  | { kind: 'created'; id: string; type: string; target: string; summary: string };

/** 요청 생성에 필요한 데이터와 볼트 목록. */
export interface VaultEditStore extends RequestStore {
  vaults: ReadonlyArray<Pick<VaultDetail, 'id' | 'name'>>;
  requests: ApprovalRequest[];
}

/**
 * Edit vault 제출(AC31, AC32, AC42). 동시 변경(볼트 없음, 같은 볼트 대상 "In Review" 요청)을 먼저 판정하고,
 * 다음으로 Display Name, Min Deposit 순서로 검사한다. 통과하면 `vault_change` 요청을 만든다.
 */
export function submitVaultEdit(state: { data: VaultEditStore; role: string }, vaultId: string, nameRaw: string, minRaw: string, nowMs: number = Date.now()): VaultEditOutcome {
  const v = state.data.vaults.find((x) => x.id === vaultId);
  if (!v || pendingFor(state.data.requests, vaultId)) return { kind: 'stale' };
  const name = normalizeName(nameRaw);
  if (name === '') return { kind: 'invalid', field: 'en' };
  const min = parseMinDeposit(minRaw);
  if (!min) return { kind: 'invalid', field: 'em' };
  const type = 'vault_change';
  const summary = `${v.name} · name ${name} · min ${min.text}`;
  const id = createRequest(state, { type, target: vaultId, summary, payload: { id: vaultId, name, min: min.value } }, nowMs);
  return { kind: 'created', id, type, target: vaultId, summary };
}
