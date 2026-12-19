// Lending Settings › 승인 담보 추가 · 제거 요청 계산(LST-003). DOM에 의존하지 않는다.
// 모달, 토스트, 다시 그리기, 포커스는 app.ts가 한다. 승인 · 반려와 반영은 APR-002(lib/review.ts)가 한다.
// 데이터 형식은 앞단(web/data/ 모듈 경계)이 보장한다(5.1). 모달 입력값은 무엇이 오든 예외를 내지 않는다.
import type { AppState } from './state.ts';
import { newReq } from './requests.ts';
import type { LstMarket } from './settings.ts';
import { activeLltvs } from './settings.ts';

/** 요청 유형(5장). */
export const COLLAT_ADD = 'collat_add';
export const COLLAT_REMOVE = 'collat_remove';

/** Issuer type 선택지(AC3). 첫 선택지 "Select…"의 값은 빈 문자열이다. */
export const CA_TYPES = ['DAP-issued', 'External'] as const;
export const CA_DAP = 'DAP-issued';
export const CA_EXTERNAL = 'External';

/** 글자 입력 칸 최대 길이(AC38). JS `length` 기준. */
export const CA_MAX_LEN = 500;

/** 화면 글자(AC1~AC4, AC13~AC16, AC28, AC29, AC33). */
export const CA_TEXT = {
  addTitle: 'Add collateral',
  collateral: 'Collateral',
  type: 'Issuer type',
  select: 'Select…',
  issuer: 'Issuer',
  oracle: 'Oracle',
  max: 'Max Borrow LTV %',
  a1: 'Alert 1 LTV %',
  a2: 'Alert 2 LTV %',
  dapNote: 'DAP-issued',
  reason: 'Reason',
  cancel: 'Cancel',
  submit: 'Submit for approval',
  required: 'Fill in all required fields',
  range: 'LTV steps must be above 0% and below 100%',
  order: 'Steps must increase: Max < Alert 1 < Alert 2',
  enterReason: 'Enter a reason',
} as const;

/** Add collateral 입력값. 모두 칸의 글자 그대로다. `type`은 선택 상자 값("Select…"이면 빈 문자열). */
export interface CaForm {
  a: string;
  type: string;
  issuer: string;
  oracle: string;
  max: string;
  a1: string;
  a2: string;
}

/** `collat_add` 요청의 payload(AC9). */
export interface CaPayload {
  a: string;
  type: string;
  issuer: string;
  oracle: string;
  max: number;
  a1: number;
  a2: number;
}

export type CaCheck = { ok: false; message: string } | { ok: true; target: string; summary: string; payload: CaPayload };

/** Issuer 칸이 비활성인지(AC33): Issuer type이 DAP-issued일 때만. */
export function issuerDisabled(type: string): boolean {
  return type === CA_DAP;
}

/** Issuer 칸이 필수인지(AC28, AC47): Issuer type이 External일 때만. */
export function issuerRequired(type: string): boolean {
  return type === CA_EXTERNAL;
}

/** LTV 값이 0 초과 100 미만인지(AC29). 숫자가 아니거나 Infinity면 거짓이다. */
function inRange(v: number): boolean {
  return v > 0 && v < 100;
}

/**
 * Add collateral 입력 검사(R2, R11, AC4, AC5, AC28~AC31). 필수 칸 → 범위 → 순서 차례로 판정해 첫 사유만 돌려준다.
 * 통과하면 요청의 target · summary · payload를 돌려준다(AC6, AC8, AC9). 이미 있는 이름이어도 거절하지 않는다(AC37).
 */
export function checkAdd(f: CaForm): CaCheck {
  const a = f.a.trim();
  const type = f.type;
  const issuer = issuerDisabled(type) ? '' : f.issuer.trim();
  const oracle = f.oracle.trim();
  const raw = [f.max.trim(), f.a1.trim(), f.a2.trim()];
  const missing = a === '' || type.trim() === '' || oracle === '' || raw.some((x) => x === '') || (issuerRequired(type) && issuer === '');
  if (missing) return { ok: false, message: CA_TEXT.required };
  const [max, a1, a2] = raw.map(Number) as [number, number, number];
  if (![max, a1, a2].every(inRange)) return { ok: false, message: CA_TEXT.range };
  if (!(max < a1 && a1 < a2)) return { ok: false, message: CA_TEXT.order };
  return {
    ok: true,
    target: a,
    summary: `Add ${a} · ${type} · ${max}/${a1}/${a2}`,
    payload: { a, type, issuer, oracle, max, a1, a2 },
  };
}

/** Remove 모달 제목(AC13). */
export function removeTitle(a: string): string {
  return `Remove ${a}`;
}

/** 제거 승인 때 New Borrow Blocked로 바뀌는 마켓 수(AC14): `col`이 그 담보이고 저장된 `status`가 Active인 마켓. */
export function affectedCount(markets: readonly LstMarket[], a: string): number {
  return activeLltvs(markets, a).length;
}

/** Remove 모달 경고 배너 문구(AC14). 화면에 넣을 때 esc()를 거친다. */
export function removeBanner(a: string, n: number): string {
  return `On approval, ${n} market(s) using ${a} switch to New Borrow Blocked. Existing positions stay.`;
}

/** Reason이 비었는지(AC16): JS `trim()` 뒤 빈 문자열. */
export function isBlankReason(raw: string): boolean {
  return raw.trim() === '';
}

/** 요청 summary(AC18): "Remove <담보> · " + 줄바꿈(`\n`) 하나마다 공백 하나로 바꾼 뒤 앞뒤 공백을 지운 Reason. */
export function removeSummary(a: string, raw: string): string {
  return `Remove ${a} · ${raw.replace(/\n/g, ' ').trim()}`;
}

export type CaResult = { kind: 'invalid'; message: string } | { kind: 'created'; id: string };

/** Add collateral 제출(R3, AC6~AC11). 검사를 통과하면 `collat_add` 요청과 감사 기록을 남긴다. 실패하면 아무것도 바꾸지 않는다. */
export function submitAdd(state: AppState, f: CaForm, nowMs: number = Date.now()): CaResult {
  const c = checkAdd(f);
  if (!c.ok) return { kind: 'invalid', message: c.message };
  const id = newReq(state, COLLAT_ADD, c.target, c.summary, { ...c.payload }, nowMs);
  return { kind: 'created', id };
}

/** Remove 제출(R6, R7, AC16~AC18). Reason이 비었으면 아무것도 바꾸지 않는다. payload는 `{a}`만 담는다(AC22). */
export function submitRemove(state: AppState, a: string, raw: string, nowMs: number = Date.now()): CaResult {
  if (isBlankReason(raw)) return { kind: 'invalid', message: CA_TEXT.enterReason };
  const id = newReq(state, COLLAT_REMOVE, a, removeSummary(a, raw), { a }, nowMs);
  return { kind: 'created', id };
}
