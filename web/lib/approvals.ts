// Approvals › Lending 요청 목록의 계산(APR-001). DOM에 의존하지 않는다.
import { RT, ROLES } from '../data/sample.ts';
import type { Tone } from '../views/components.ts';

/** 화면이 읽는 요청 필드(스펙 5장). 형식은 앞단이 보장한다(5.1). */
export interface ApprRequest {
  id: string;
  type: string;
  target: string;
  summary: string;
  by: string;
  at: string;
  status: string;
}

/** 상태 필터 선택지(R2, AC3). 첫 값이 기본값이다(AC4). */
export const APR_FILTERS = ['In Review', 'Approved', 'Rejected', 'All'] as const;
export type AprFilter = (typeof APR_FILTERS)[number];

/** 화면 조작 상태에 든 값을 필터 값으로 읽는다. 없거나 선택지 밖이면 기본값 In Review(AC4, AC7). */
export function filterValue(raw: unknown): AprFilter {
  const found = APR_FILTERS.find((f) => f === raw);
  return found ?? 'In Review';
}

/** 필터를 통과한 요청. 데이터 순서를 그대로 둔다(AC5, AC6, AC10). */
export function filterRequests<T extends { status: string }>(list: readonly T[], f: AprFilter): T[] {
  return list.filter((r) => f === 'All' || r.status === f);
}

type TypeKey = keyof typeof RT;
type RoleName = keyof typeof ROLES;

// `type`은 RT의 키, `by`는 ROLES의 키임을 앞단이 보장한다(5.1). 이 화면은 형식 이탈을 다루지 않는다.
function typeInfo(type: string): (typeof RT)[TypeKey] {
  return RT[type as TypeKey];
}

/** Type 칸: 유형의 표시 이름(AC12). */
export function typeLabel(type: string): string {
  return typeInfo(type).label;
}

/** Approver role 칸: 승인 역할이 co면 Compliance Officer, 그 밖에는 Approver(AC13). */
export function approverRole(type: string): string {
  return typeInfo(type).role === 'co' ? 'Compliance Officer' : 'Approver';
}

/** Requested by 칸의 이름(AC14). */
export function requesterName(by: string): string {
  return ROLES[by as RoleName].name;
}

/** Status 배지 톤: Approved ok, Rejected bad, In Review warn(AC17). */
export function statusTone(status: string): Tone {
  if (status === 'Approved') return 'ok';
  if (status === 'Rejected') return 'bad';
  return 'warn';
}
