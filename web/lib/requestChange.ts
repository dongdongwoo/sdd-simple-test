// Lending Settings › Request change 모달 계산(LST-002). DOM에 의존하지 않는다.
// 저장 검사 규칙은 LST-001 settingsCheck를 쓴다. 모달, 토스트, 다시 그리기는 app.ts가 한다.
// 데이터 형식은 앞단(web/data/ 모듈 경계)이 보장한다(5.1).
import { GL } from '../data/sample.ts';
import type { AppState } from './state.ts';
import { newReq } from './requests.ts';
import { glv } from './review.ts';
import type { CheckItem, LstCollat, LstGlobals, LstMarket, LstRequest, LstWallet, SettingsPayload } from './settings.ts';
import { settingsCheck, walletOf } from './settings.ts';

/** 탭 종류(R1). 2단계 Borrow limits는 없다. */
export type RcKind = 'collat' | 'fees' | 'mins';

export const RC_KINDS: readonly RcKind[] = ['collat', 'fees', 'mins'];

export function isRcKind(v: string): v is RcKind {
  return (RC_KINDS as readonly string[]).includes(v);
}

/** 화면 글자(R1, AC1, AC5, AC8, AC10, AC23, AC31, AC32, AC35). */
export const RC_TEXT = {
  title: 'Request change',
  tabs: { collat: 'Collateral LTV steps', fees: 'Fees', mins: 'Minimums' } as const,
  collateral: 'Collateral',
  max: 'Max Borrow LTV %',
  a1: 'Alert 1 LTV %',
  a2: 'Alert 2 LTV %',
  fee: 'Borrower Fee Rate %',
  lenderFee: 'Lender Fee Rate %',
  feeTo: 'Fee recipient address',
  minBorrow: 'Min Borrow Amount (USDC)',
  minLend: 'Min Lend Amount (USDC)',
  noCollat: 'No approved collateral',
  passes: 'Save check passes',
  fails: 'Save check fails',
  enterValue: 'Enter a value',
  decimals: 'Up to 6 decimal places',
  cancel: 'Cancel',
  submit: 'Submit for approval',
  stale: 'Changed by another action. Try again.',
} as const;

/** Fee recipient 칸 최대 길이(AC41). JS `length` 기준. */
export const RC_FEE_TO_MAX = 500;

/** USDC 금액의 최대 소수 자릿수(AC32). */
export const RC_USDC_DECIMALS = 6;

/** 모달이 읽는 데이터(5.1). 이름은 `web/data/sample.ts`의 필드 그대로다. */
export interface RcData {
  collat: readonly LstCollat[];
  markets: readonly LstMarket[];
  globals: LstGlobals;
  treasury: readonly LstWallet[];
  requests: readonly LstRequest[];
}

/** 탭별 입력 값. 숫자 칸은 입력 글자 그대로다. Collateral LTV steps의 `a`는 승인 담보가 없으면 undefined다(AC35). */
export type RcForm =
  | { kind: 'collat'; a: string | undefined; max: string; a1: string; a2: string }
  | { kind: 'fees'; fee: string; lenderFee: string; feeTo: string }
  | { kind: 'mins'; minBorrow: string; minLend: string };

/** 탭의 숫자 항목(AC5, AC8, AC10). */
export const RC_NUM_KEYS = {
  collat: ['max', 'a1', 'a2'],
  fees: ['fee', 'lenderFee'],
  mins: ['minBorrow', 'minLend'],
} as const;

/** Fees · Minimums 탭의 항목 순서(AC21). */
const G_KEYS = {
  fees: ['fee', 'lenderFee', 'feeTo'],
  mins: ['minBorrow', 'minLend'],
} as const;

/** 승인 담보(AC3): `status`가 "Approved"인 항목, `collat` 순서. */
export function approvedCollat(collat: readonly LstCollat[]): LstCollat[] {
  return collat.filter((c) => c.status === 'Approved');
}

/** 탭의 대상(AC19). */
export function rcTarget(kind: RcKind, a?: string): string {
  if (kind === 'collat') return `${a ?? ''} LTV steps`;
  return kind === 'fees' ? 'Fees' : 'Minimums';
}

/** 대상의 잠금 요청(AC16, AC17): `settings`, "In Review", 같은 `target`인 요청 중 `requests`에서 가장 앞의 건. */
export function rcLock(requests: readonly LstRequest[], target: string): LstRequest | undefined {
  return requests.find((r) => r.type === 'settings' && r.status === 'In Review' && r.target === target);
}

/** 기본 담보(AC4, AC34, AC35): 잠기지 않은 첫 승인 담보, 모두 잠겼으면 첫 승인 담보, 없으면 undefined. */
export function defaultCollat(collat: readonly LstCollat[], requests: readonly LstRequest[]): LstCollat | undefined {
  const ok = approvedCollat(collat);
  return ok.find((c) => !rcLock(requests, rcTarget('collat', c.a))) ?? ok[0];
}

/** 탭을 열 때의 입력 값(R2, R5, R6, R12, AC26). */
export function initialForm(kind: RcKind, data: RcData, a?: string): RcForm {
  if (kind === 'fees') {
    const g = data.globals;
    return { kind, fee: String(g.fee), lenderFee: String(g.lenderFee), feeTo: g.feeTo };
  }
  if (kind === 'mins') {
    const g = data.globals;
    return { kind, minBorrow: String(g.minBorrow), minLend: String(g.minLend) };
  }
  const c = a === undefined ? defaultCollat(data.collat, data.requests) : approvedCollat(data.collat).find((x) => x.a === a);
  if (!c) return { kind, a: undefined, max: '', a1: '', a2: '' };
  return { kind, a: c.a, max: String(c.max), a1: String(c.a1), a2: String(c.a2) };
}

/** Fee recipient 값(AC9, AC41): 줄바꿈을 공백 하나로 바꾸고, 등록 지갑과 주소 전체가 같으면(대소문자 무시) 그 `addr`, 아니면 앞뒤 공백을 뺀 입력. */
export function feeToValue(treasury: readonly LstWallet[], raw: string): string {
  const v = raw.replace(/\r\n|\r|\n/g, ' ');
  const w = walletOf(treasury, v);
  return w ? w.addr : v.trim();
}

/**
 * 소수 자릿수(AC32, AC50). 지수 표기("e", "E")가 없으면 입력 글자의 소수점 뒤 숫자 개수다.
 * 지수 표기면 숫자 값으로 읽은 뒤 그 값을 풀어 쓴 소수점 뒤 숫자 개수다(가수 끝 0은 세지 않고, 값이 0이면 0자리).
 */
export function decimalCount(raw: string): number {
  if (/[eE]/.test(raw)) return valueDecimals(Number(raw));
  const m = /\.(\d*)/.exec(raw);
  return m ? (m[1] as string).length : 0;
}

/** 숫자 값을 풀어 쓴 소수점 뒤 숫자 개수(AC50). JS가 값을 가장 짧게 적은 글자(가수와 지수)로 센다. 0은 "0"이라 0자리다. */
function valueDecimals(v: number): number {
  const [mant, exp] = String(v).split('e') as [string, string | undefined];
  const dot = mant.indexOf('.');
  const frac = dot < 0 ? 0 : mant.length - dot - 1;
  return Math.max(0, frac - Number(exp ?? 0));
}

/** 숫자 칸이 빈 칸과 같은지(AC31, AC49): 비었거나, 숫자로 읽을 수 없거나, 유한한 수가 아니다. */
export function isBlankNum(raw: string): boolean {
  return raw.trim() === '' || !Number.isFinite(Number(raw));
}

/** 숫자 칸 값. 값이 음수 0인 입력("-0", "-0.0", "-0e0")은 0으로 읽는다(AC48). 빈 칸은 호출 전에 걸러낸다(AC31, AC49). */
function num(raw: string): number {
  const v = Number(raw);
  return v === 0 ? 0 : v;
}

/** 검사 배너(AC7, AC11, AC31, AC32, AC38). */
export interface RcCheck {
  ok: boolean;
  text: string;
}

/** settingsCheck 결과 배너 글자(AC7, AC11, AC38): 모두 통과면 모든 문구, 아니면 실패한 문구만 받은 순서대로 " · "로 잇는다. */
export function checkBanner(items: readonly CheckItem[]): RcCheck {
  const ok = items.every((c) => c[1]);
  const shown = items.filter((c) => ok || !c[1]).map((c) => c[0]);
  return { ok, text: `${ok ? RC_TEXT.passes : RC_TEXT.fails} · ${shown.join(' · ')}` };
}

function failed(reason: string): RcCheck {
  return { ok: false, text: `${RC_TEXT.fails} · ${reason}` };
}

/** 만들 요청(5.2). */
export interface RcRequest {
  target: string;
  summary: string;
  payload: SettingsPayload & Record<string, unknown>;
}

/** 탭 판정 결과. */
export interface RcEval {
  /** 검사 배너. 승인 담보가 없거나 고른 담보가 없으면 null(AC35). */
  check: RcCheck | null;
  /** 대상의 잠금 요청(AC16). */
  lock: LstRequest | undefined;
  /** 변경 있음(AC14, AC15). 빈 칸이나 자릿수 초과가 있으면 false다. */
  changed: boolean;
  /** 제출할 수 있으면 만들 요청, 아니면 null(AC13). */
  request: RcRequest | null;
}

function evalCollat(f: Extract<RcForm, { kind: 'collat' }>, data: RcData): RcEval {
  const c = approvedCollat(data.collat).find((x) => x.a === f.a);
  const target = rcTarget('collat', f.a);
  const lock = c ? rcLock(data.requests, target) : undefined;
  if (!c) return { check: null, lock, changed: false, request: null };
  if ([f.max, f.a1, f.a2].some(isBlankNum)) return { check: failed(RC_TEXT.enterValue), lock, changed: false, request: null };
  const max = num(f.max);
  const a1 = num(f.a1);
  const a2 = num(f.a2);
  const payload = { kind: 'collat' as const, a: c.a, max, a1, a2 };
  const check = checkBanner(settingsCheck(payload, data));
  const changed = max !== c.max || a1 !== c.a1 || a2 !== c.a2;
  const summary = `${c.a} steps ${c.max}/${c.a1}/${c.a2} → ${max}/${a1}/${a2}`;
  const request = changed && check.ok && !lock ? { target, summary, payload } : null;
  return { check, lock, changed, request };
}

function evalGlobals(f: Exclude<RcForm, { kind: 'collat' }>, data: RcData): RcEval {
  const kind = f.kind;
  const target = rcTarget(kind);
  const lock = rcLock(data.requests, target);
  const raw: Readonly<Record<string, string>> = f;
  const nums = RC_NUM_KEYS[kind];
  if (nums.some((k) => isBlankNum(raw[k] as string))) return { check: failed(RC_TEXT.enterValue), lock, changed: false, request: null };
  if (kind === 'mins' && nums.some((k) => decimalCount(raw[k] as string) > RC_USDC_DECIMALS)) {
    return { check: failed(RC_TEXT.decimals), lock, changed: false, request: null };
  }
  const cur = (k: string): number | string => data.globals[k as keyof LstGlobals];
  const g: Record<string, number | string> = {};
  for (const k of G_KEYS[kind]) {
    const v = k === 'feeTo' ? feeToValue(data.treasury, raw[k] as string) : num(raw[k] as string);
    if (v !== cur(k)) g[k] = v;
  }
  const payload = { kind, g } as SettingsPayload & Record<string, unknown>;
  const check = checkBanner(settingsCheck(payload, data));
  const keys = Object.keys(g);
  const changed = keys.length > 0;
  const gl: Readonly<Record<string, readonly string[]>> = GL;
  const summary = keys.map((k) => `${gl[k]?.[0] ?? k} ${glv(k, cur(k))} → ${glv(k, g[k])}`).join(', ');
  const request = changed && check.ok && !lock ? { target, summary, payload } : null;
  return { check, lock, changed, request };
}

/** 탭 판정(R4, R7, R8, R9, AC7, AC11~AC16, AC31~AC33, AC38, AC48~AC50, AC54, AC56). 판정 순서는 세 탭 모두 빈 칸 → 자릿수 → settingsCheck다. */
export function rcEval(f: RcForm, data: RcData): RcEval {
  return f.kind === 'collat' ? evalCollat(f, data) : evalGlobals(f, data);
}

export type RcSubmitResult = { kind: 'created'; id: string } | { kind: 'stale' };

/**
 * 제출(R10, R14, AC18, AC23, AC24). 누르는 순간의 입력 값과 데이터로 다시 판정하고(변경 있음, 검사 통과, 잠금 없음, 대상 존재),
 * 맞으면 공통 `newReq`로 `settings` 요청 1건과 감사 기록을 남긴다. 설정 값과 변경 이력은 바꾸지 않는다. 토스트는 화면이 띄운다.
 */
export function submitRc(state: AppState, f: RcForm, nowMs: number = Date.now()): RcSubmitResult {
  const r = rcEval(f, state.data).request;
  if (!r) return { kind: 'stale' };
  const id = newReq(state, 'settings', r.target, r.summary, r.payload, nowMs);
  return { kind: 'created', id };
}
