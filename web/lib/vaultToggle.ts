// Earn › Vault 토글 계산(EARN-002). New deposits · Exposed의 끄기 즉시 반영과 켜기 승인 요청. DOM에 의존하지 않는다.
// 모달, 토스트, 다시 그리기는 app.ts가 한다.
import type { AppState } from './state.ts';
import { addAudit, auditTime, reasonText } from './state.ts';
import { newReq } from './requests.ts';
import { pendingFor } from './vault.ts';

/** 토글 종류. 요청 `payload.kind` 값과 같다(5장, Q2). */
export type ToggleKind = 'vdep' | 'vexp';

/** 토글 조작이 읽고 바꾸는 볼트 필드(5장). */
export interface ToggleVault {
  id: string;
  name: string;
  newDep: boolean;
  exposed: boolean;
  status: string;
}

/** 화면 글자(R3~R6, R9, AC17, AC20, AC29). */
export const TOGGLE_TEXT = {
  stale: 'Changed by another action. Try again.',
  empty: 'Enter a reason',
  onField: 'Why it is safe to re-enable',
  submit: 'Submit for approval',
  closed: 'Closed to New Deposits',
} as const;

/** 입력 칸 최대 길이(R12, AC42). */
export const TOGGLE_TEXT_MAX = 500;

/** 라벨(AC 머리말): New deposits / Exposed. */
export function toggleLabel(kind: ToggleKind): string {
  return kind === 'vdep' ? 'New deposits' : 'Exposed';
}

/** 볼트의 현재 토글 값(R1). */
export function toggleValue(v: Pick<ToggleVault, 'newDep' | 'exposed'>, kind: ToggleKind): boolean {
  return kind === 'vdep' ? v.newDep : v.exposed;
}

/** 끄기 모달 제목(AC7). */
export function offTitle(kind: ToggleKind): string {
  return kind === 'vdep' ? 'Close to new deposits' : 'Exposed OFF';
}

/** 끄기 모달 경고 배너 문구(AC8). 화면에 넣을 때 esc()를 거친다. */
export function offBanner(kind: ToggleKind, name: string): string {
  return kind === 'vdep'
    ? `New deposits to ${name} stop now. Withdrawals stay open.`
    : `${name} is removed from the customer app now. Existing depositors can still view and withdraw.`;
}

/** 켜기 모달 제목(AC19). */
export function onTitle(kind: ToggleKind): string {
  return kind === 'vdep' ? 'Reopen new deposits' : 'Exposed ON';
}

/** 끄기 반영 토스트(AC17). */
export function offToast(kind: ToggleKind): string {
  return `${toggleLabel(kind)} OFF applied`;
}

/** 끄기 사유 문자열(AC13, AC14): Reason code + (앞뒤 공백을 뺀 Memo가 있으면 " · " + Memo). */
export function offReason(code: string, memo: string): string {
  return reasonText(code, memo);
}

/** 켜기 사유 다듬기(R12, AC43, AC45): 앞뒤 공백(`trim()`)을 빼고 줄바꿈 하나마다 공백 하나로 바꾼다. */
export function normalizeOnReason(raw: string): string {
  return raw.trim().replace(/\r\n|\r|\n/g, ' ');
}

/** 모달을 열 때 볼트가 있고 잠기지 않았는지(R8, AC27). 열 수 있으면 그 볼트, 아니면 undefined. */
export function toggleTarget(state: AppState, vaultId: string): ToggleVault | undefined {
  const vaults: ToggleVault[] = state.data.vaults;
  const v = vaults.find((x) => x.id === vaultId);
  if (!v || pendingFor(state.data.requests, vaultId)) return undefined;
  return v;
}

/**
 * 실행 순간 다시 확인(R9, AC29). 권한(모든 Admin 역할 허용, R11) → 대상 상태(Deactivated도 허용, R11) → 잠금 → 동시 변경 순서다.
 * 볼트가 없거나, 잠겼거나, 토글 값이 모달을 열 때(`expected`)와 다르면 undefined.
 */
function recheck(state: AppState, vaultId: string, kind: ToggleKind, expected: boolean): ToggleVault | undefined {
  const v = toggleTarget(state, vaultId);
  if (!v || toggleValue(v, kind) !== expected) return undefined;
  return v;
}

export type ToggleOffResult = { kind: 'stale' } | { kind: 'applied'; toast: string };

/**
 * 끄기 [Apply now](R4, R9, AC11~AC17, AC29). 실행 순간 다시 확인하고 어긋나면 아무것도 바꾸지 않는다.
 * 맞으면 볼트 값, 감사 기록 맨 앞 한 건, 볼트 이력 맨 앞 한 건을 바꾼다. 기록 값은 모두 먼저 만들어 둔 뒤 한 번에 쓴다.
 */
export function applyToggleOff(state: AppState, vaultId: string, kind: ToggleKind, reason: string, nowMs: number = Date.now()): ToggleOffResult {
  const v = recheck(state, vaultId, kind, true);
  if (!v) return { kind: 'stale' };
  const all = state.data.vaultEvents as Record<string, string[][] | undefined>;
  const lbl = toggleLabel(kind);
  const at = auditTime(state.data.today, nowMs);
  const events = all[vaultId] ?? [];
  const event = [at, 'Admin', `${lbl} OFF`, reason];
  if (kind === 'vdep') {
    v.newDep = false;
    v.status = TOGGLE_TEXT.closed;
  } else v.exposed = false;
  events.unshift(event);
  all[vaultId] = events;
  addAudit(state, `${lbl} OFF`, vaultId, reason, nowMs);
  return { kind: 'applied', toast: offToast(kind) };
}

export type ToggleOnResult = { kind: 'stale' } | { kind: 'invalid' } | { kind: 'created'; id: string };

/**
 * 켜기 [Submit for approval](R5, R6, R9, AC20, AC22~AC24, AC29, AC35, AC40, AC43, AC45).
 * 동시 변경을 먼저 판정하고 다음에 입력을 검사한다. 통과하면 `toggle_on` 요청과 요청 생성 감사 기록을 남긴다. 볼트 값은 바꾸지 않는다.
 */
export function submitToggleOn(state: AppState, vaultId: string, kind: ToggleKind, raw: string, nowMs: number = Date.now()): ToggleOnResult {
  const v = recheck(state, vaultId, kind, false);
  if (!v) return { kind: 'stale' };
  const reason = normalizeOnReason(raw);
  if (reason === '') return { kind: 'invalid' };
  const summary = `${v.name} · ${toggleLabel(kind)} ON · ${reason}`;
  const id = newReq(state, 'toggle_on', vaultId, summary, { kind, id: vaultId }, nowMs);
  return { kind: 'created', id };
}
