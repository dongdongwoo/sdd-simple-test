// 화면 상태와 공통 계산(FND-001). DOM에 의존하지 않는다.
import { SAMPLE, ROLES, LPA } from '../data/sample.ts';

export type RoleKey = keyof typeof ROLES;

/** 감사 기록 한 건(R19). */
export interface AuditEntry {
  at: string;
  who: string;
  role: string;
  action: string;
  target: string;
  reason: string;
}

/** 화면 상태의 데이터. `SAMPLE`과 같은 모양이고 `audit`만 기록 타입으로 둔다(예시 데이터의 `audit`은 빈 배열이라 타입이 never[]다). */
export type Data = Omit<typeof SAMPLE, 'audit'> & { audit: AuditEntry[] };

export interface AppState {
  data: Data;
  role: RoleKey;
}

export const ROLE_KEYS = Object.keys(ROLES) as RoleKey[];

export function isRoleKey(value: string): value is RoleKey {
  return (ROLE_KEYS as string[]).includes(value);
}

/** 예시 데이터를 복사해 처음 화면 상태를 만든다(R21, 5.3). 내보낸 `SAMPLE`은 바꾸지 않는다. */
export function createState(): AppState {
  const copy = structuredClone(SAMPLE);
  const data: Data = { ...copy, audit: copy.audit };
  if (!isRoleKey(data.role)) throw new Error(`알 수 없는 역할 ${data.role}`);
  return { data, role: data.role };
}

/** `lp` 역할만 LP Console을 쓴다(R4). */
export function isLpRole(role: RoleKey): boolean {
  return role === 'lp';
}

/** Approvals 메뉴 숫자: 현재 역할이 올리지 않은 In Review 요청 수(R5). */
export function pendingCount(requests: ReadonlyArray<{ status: string; by: string }>, role: RoleKey): number {
  return requests.filter((r) => r.status === 'In Review' && r.by !== role).length;
}

/** LP Console Positions 메뉴 숫자: 로그인 기관의 Matured 공급 행이 있는 마켓 수(R6). */
export function claimableCount(lps: Readonly<Record<string, ReadonlyArray<{ lp: string; st: string | null }>>>, lp: string = LPA.lp): number {
  return Object.entries(lps).filter(([, rows]) => rows.some((x) => x.lp === lp && x.st === 'Matured')).length;
}

/** 메뉴 숫자 표시(R27): 0 이하면 빈 문자열, 99를 넘으면 "99+". */
export function countLabel(n: number): string {
  if (n <= 0) return '';
  return n > 99 ? '99+' : String(n);
}

/** 감사 기록 시각(R19): 기준 시각 + 현재 시각의 한 시간 미만 경과분을 UTC "MM-DD HH:mm"으로. */
export function auditTime(todayIso: string, nowMs: number): string {
  const d = new Date(Date.parse(todayIso) + (nowMs % 3600000));
  return d.toISOString().slice(5, 16).replace('T', ' ');
}

/** 감사 기록 맨 앞에 한 건을 더하고 그 건을 돌려준다(R19, AC36). */
export function addAudit(state: AppState, action: string, target: string, reason = '', nowMs: number = Date.now()): AuditEntry {
  const r = ROLES[state.role];
  const entry: AuditEntry = { at: auditTime(state.data.today, nowMs), who: r.name, role: r.label, action, target, reason };
  state.data.audit.unshift(entry);
  return entry;
}

/** 사유 입력 모달의 사유 문자열(R18, AC35). 메모는 앞뒤 공백을 지운다. */
export function reasonText(code: string, memo: string): string {
  const m = memo.trim();
  return m ? `${code} · ${m}` : code;
}

/** 텍스트 필터 비교(R23, AC76): 필터 값의 앞뒤 공백을 지우고 대소문자를 무시한 포함 검색. */
export function matchText(query: string, target: string): boolean {
  return target.toLowerCase().includes(query.trim().toLowerCase());
}
