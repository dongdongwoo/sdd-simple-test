// 공통 요청 생성(EARN-004 R15, AC54). 공통 문서 8장 `newReq` 중 요청을 만들어 `requests` 맨 앞에 넣고 `seq.req`를 늘리는 부분이다.
// 볼트 전용이 아니다(APR-002 등도 쓴다). DOM에 의존하지 않고 토스트와 감사 기록을 남기지 않는다(화면이 한다, AC56).
import { RT } from '../data/sample.ts';
import type { AppState } from './state.ts';
import { addAudit, auditTime } from './state.ts';

/** 승인 요청 한 건(공통 문서 6장). */
export interface ApprovalRequest {
  id: string;
  type: string;
  target: string;
  summary: string;
  payload: Readonly<Record<string, unknown>>;
  by: string;
  at: string;
  status: string;
}

/** 요청 생성 함수가 읽고 바꾸는 데이터. 화면 상태의 `data`가 이 모양을 가진다. */
export interface RequestStore {
  requests: ApprovalRequest[];
  seq: { req: number };
  /** 공통 문서 8장 `now()`의 기준 시각. */
  today: string;
}

export interface NewRequest {
  type: string;
  target: string;
  summary: string;
  payload: Readonly<Record<string, unknown>>;
}

/** 요청 id: `REQ-L-{번호를 4자리로 0 채움}`. */
export function requestId(n: number): string {
  return `REQ-L-${String(n).padStart(4, '0')}`;
}

/**
 * 요청 한 건을 만들어 `requests` 맨 앞에 넣고 `seq.req`를 늘린 뒤 id를 돌려준다(EARN-004 AC54, APR-002 AC41).
 * `by`는 현재 역할 키, `at`은 공통 문서 8장 `now()`(기준 시각 + 현재 시각의 한 시간 미만 경과분), `status`는 "In Review"다.
 */
export function createRequest(state: { data: RequestStore; role: string }, req: NewRequest, nowMs: number = Date.now()): string {
  const d = state.data;
  // APR-002 AC41: 같은 id가 이미 있으면 다음 빈 번호를 쓰고, `seq.req`는 실제로 쓴 번호 + 1이 된다.
  let n = d.seq.req;
  while (d.requests.some((r) => r.id === requestId(n))) n += 1;
  const id = requestId(n);
  d.seq.req = n + 1;
  d.requests.unshift({
    id,
    type: req.type,
    target: req.target,
    summary: req.summary,
    payload: req.payload,
    by: state.role,
    at: auditTime(d.today, nowMs),
    status: 'In Review',
  });
  return id;
}

/** 요청 유형 표(`RT`)의 label. 표에 없는 유형이면 유형 값 그대로 쓴다. */
export function requestLabel(type: string): string {
  const table: Readonly<Record<string, { label: string }>> = RT;
  return table[type]?.label ?? type;
}

/** 요청을 만든 뒤 남기는 감사 기록 동작 글자(AC56). */
export function requestCreatedAction(type: string): string {
  return `Request created · ${requestLabel(type)}`;
}

/** 요청을 만든 뒤 보이는 토스트 글자(AC56). */
export function requestCreatedToast(id: string): string {
  return `${id} created — waiting in Approvals › Lending`;
}

/**
 * 요청 생성 공통 함수(APR-002 R14, AC41, 5.3). 요청을 만들고 감사 기록 "Request created · {label}"을 맨 앞에 남긴 뒤 id를 돌려준다.
 * 토스트(`requestCreatedToast`)는 화면이 띄운다(app.ts의 `newReq`).
 */
export function newReq(
  state: AppState,
  type: string,
  target: string,
  summary: string,
  payload: Readonly<Record<string, unknown>>,
  nowMs: number = Date.now(),
): string {
  const id = createRequest(state, { type, target, summary, payload }, nowMs);
  addAudit(state, requestCreatedAction(type), target, summary, nowMs);
  return id;
}
