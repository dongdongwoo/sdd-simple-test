// Markets › Gates 탭 계산(MKT-004). DOM에 의존하지 않는다.
// 판정 규칙은 기획 프로토타입 `vGates`, `gMembers`, `gOut`, `gateUse`, `useLbl`과 공통 문서 8장 `eGate` · `mEG` · `mLG` · `vVG`를 따른다.
// 1단계에서는 모든 Liquidator 게이트가 `liqs` 전체를 같은 명단으로 쓴다([답변 Q3]). 요청의 `payload.gate`는 읽지 않는다([답변 Q15]).
import { DEF_EG, DEF_LG, DEF_VG } from '../data/sample.ts';
import { fmt } from './format.ts';
import type { MktMarket, MktRequest } from './markets.ts';
import { marketStatus } from './markets.ts';

/** 게이트(5장). `base` · `initial`은 선택 필드다(5.2). */
export interface Gate {
  id: string;
  kind: string;
  name: string;
  addr: string;
  st: string;
  base?: number | undefined;
  initial?: boolean | undefined;
}

/** Enter · Vault 게이트 명단 행(5장). `gate`가 없거나 null · 빈 문자열이면 EG-01의 행이다. */
export interface GateMemberRow {
  inv: string;
  wallet: string;
  st: string;
  reason: string;
  req: string;
  chain: string;
  gate?: string | null | undefined;
}

/** 청산자(5장). `gate`는 읽지 않는다. */
export interface Liquidator {
  n: string;
  addr: string;
  st: string;
  added: string;
  n30: number | string;
  last: string;
}

/** 마켓의 게이트 주소. 없거나 null · 빈 문자열이면 기본 게이트 주소다. */
export type GateMarket = MktMarket & { eg?: string | null | undefined; lg?: string | null | undefined };

/** 이 탭이 읽는 데이터(5장). */
export interface GateData {
  today: string;
  gates: readonly Gate[];
  enter: readonly GateMemberRow[];
  liqs: readonly Liquidator[];
  markets: readonly GateMarket[];
  positions: ReadonlyArray<{ mkt: string; status: string }>;
  vaults: ReadonlyArray<{ status: string; vg?: string | null | undefined }>;
  requests: readonly MktRequest[];
}

export type SyncState = 'Synced' | 'Out of sync' | '—';

/** Basis 칸 문구(AC17). */
export const BASIS_AUTO = 'Auto · KYC · PC classification · POA · AML';
export const BASIS_LIQ = 'Approval · KYB + address designation letter';

/** 기본 Enter 게이트 id(00-common 8장 `eGate`). */
export const DEFAULT_ENTER_GATE = 'EG-01';

/** Enter 또는 Vault 게이트(4장 용어 "자동 게이트"). */
export function isAutoGate(g: Pick<Gate, 'kind'>): boolean {
  return g.kind === 'Enter' || g.kind === 'Vault';
}

/** 명단 행의 게이트 id(00-common 8장 `eGate`의 `||`). */
export function rowGate(r: Pick<GateMemberRow, 'gate'>): string {
  return r.gate || DEFAULT_ENTER_GATE;
}

/** 게이트의 명단 행(데이터 순서). */
export function gateRows(g: Pick<Gate, 'id'>, enter: readonly GateMemberRow[]): GateMemberRow[] {
  return enter.filter((r) => rowGate(r) === g.id);
}

/** Members(AC6, AC7). 자동 게이트는 `base` + Member 행 수, Liquidator 게이트는 Member 청산자 수. */
export function gateMembers(g: Gate, data: Pick<GateData, 'enter' | 'liqs'>): number {
  if (isAutoGate(g)) return (g.base ?? 0) + gateRows(g, data.enter).filter((r) => r.st === 'Member').length;
  return data.liqs.filter((l) => l.st === 'Member').length;
}

/** 검토 중 청산자 요청 수(AC9). `payload.gate`는 대조하지 않는다. */
export function pendingLiqRequests(requests: readonly MktRequest[]): number {
  return requests.filter((r) => r.type.startsWith('liq_') && r.status === 'In Review').length;
}

/** Pending / Failed 칸(AC8, AC9). */
export function gatePendingFailed(g: Gate, data: Pick<GateData, 'enter' | 'requests'>): string {
  if (isAutoGate(g)) {
    const rows = gateRows(g, data.enter);
    const p = rows.filter((r) => /pending/i.test(r.st)).length;
    const f = rows.filter((r) => /failed/i.test(r.st)).length;
    return `${p} / ${f}`;
  }
  return `${pendingLiqRequests(data.requests)} / 0`;
}

/** 마켓의 Enter · Liquidator 게이트 주소(00-common 8장 `mEG` · `mLG`). */
export function marketEg(m: Pick<GateMarket, 'eg'>): string {
  return m.eg || DEF_EG;
}
export function marketLg(m: Pick<GateMarket, 'lg'>): string {
  return m.lg || DEF_LG;
}

/** 볼트의 게이트 주소(00-common 8장 `vVG`). `undefined`일 때만 기본값이고 null은 게이트 없음이다(5.1). */
export function vaultVg(v: { vg?: string | null | undefined }): string | null {
  return v.vg === undefined ? DEF_VG : v.vg;
}

/** Used by 수(AC10, AC11). */
export function gateUseCount(g: Gate, data: Pick<GateData, 'markets' | 'positions' | 'vaults' | 'requests' | 'today'>): number {
  if (g.kind === 'Vault') return data.vaults.filter((v) => vaultVg(v) === g.addr && v.status !== 'Deactivated').length;
  return data.markets.filter((m) => {
    if (marketEg(m) !== g.addr && marketLg(m) !== g.addr) return false;
    const st = marketStatus(m, data);
    return st === 'Active' || st === 'Pending' || data.positions.some((p) => p.mkt === m.id && p.status === 'Active');
  }).length;
}

/** Used by 표시(AC12, 00-common 8장 `useLbl`). */
export function useLabel(g: Pick<Gate, 'kind'>, n: number): string {
  const unit = g.kind === 'Vault' ? 'vault' : 'market';
  return `${fmt(n, 0)} ${unit}${n === 1 ? '' : 's'}`;
}

/** 자동 게이트에 동기화가 끝나지 않은 행(Member도 Removed도 아님)이 있는지(프로토타입 `gOut`). */
export function hasUnsynced(g: Gate, enter: readonly GateMemberRow[]): boolean {
  return isAutoGate(g) && gateRows(g, enter).some((r) => r.st !== 'Member' && r.st !== 'Removed');
}

/** Sync(AC13~AC16). Registered가 아니면 `—`, Registered 자동 게이트는 Synced · Out of sync, Liquidator는 Synced. */
export function gateSync(g: Gate, enter: readonly GateMemberRow[]): SyncState {
  if (g.st !== 'Registered') return '—';
  return hasUnsynced(g, enter) ? 'Out of sync' : 'Synced';
}

/** Basis(AC17). */
export function gateBasis(g: Pick<Gate, 'kind'>): string {
  return isAutoGate(g) ? BASIS_AUTO : BASIS_LIQ;
}

/** 선택 게이트(AC19, AC21, AC22). 선택 id가 목록에 있으면 그 게이트, 없으면 Registered인 첫 게이트, 그것도 없으면 undefined. */
export function selectedGate(gates: readonly Gate[], id: string | undefined): Gate | undefined {
  return gates.find((g) => g.id === id) ?? gates.find((g) => g.st === 'Registered');
}

/** 명단 행 Status 배지 색조(AC30). */
export function memberTone(st: string): 'ok' | 'neu' | 'bad' | 'warn' {
  if (st === 'Member') return 'ok';
  if (st === 'Removed') return 'neu';
  return /failed/i.test(st) ? 'bad' : 'warn';
}

/** 명단 행 강조 class(AC30). failed가 pending보다 먼저다. */
export function memberRowClass(st: string): '' | 'hl-bad' | 'hl-warn' {
  if (/failed/i.test(st)) return 'hl-bad';
  return /pending/i.test(st) ? 'hl-warn' : '';
}

/** 청산자의 해제 요청이 검토 중인지(AC33). `payload.gate`는 대조하지 않는다. */
export function liqRemovalPending(l: Pick<Liquidator, 'addr'>, requests: readonly MktRequest[]): boolean {
  return requests.some((r) => r.type === 'liq_remove' && r.payload['addr'] === l.addr && r.status === 'In Review');
}

/** [Retry sync] 비활성 이유(AC25). 활성이면 null. */
export function retryDisabledReason(sync: SyncState): string | null {
  if (sync === 'Out of sync') return null;
  return sync === 'Synced' ? 'Synced' : 'Not registered';
}

/** 화면 조작 상태(ui)의 값을 선택 게이트 id로 읽는다. 문자열이 아니면 선택 없음. */
export function gateSelFromUi(raw: unknown): string | undefined {
  return typeof raw === 'string' ? raw : undefined;
}
