// Liquidity Providers › Register LP 모달 계산(LPS-002). DOM에 의존하지 않는다.
// 자동 확인 표(KYB 완료 · 4항목 · 이미 LP 아님)는 2단계라 두지 않는다(R9). 모달, 토스트, 다시 그리기는 app.ts가 한다.
import type { AppState } from './state.ts';
import { newReq } from './requests.ts';

/** 후보 기관(`LP_CAND`) 중 이 모달이 읽는 필드(5.1). */
export interface LpCand {
  inv: string;
  name: string;
  kyb: string;
  wallet: string;
}

/** 화면 글자(R1~R6, R14). */
export const RL_TEXT = {
  title: 'Register LP',
  instLabel: 'Institution',
  instHelp: 'Institutional investors onboarded in Investors',
  kybLabel: 'KYB',
  walletLabel: 'Lending wallet',
  walletHelp: "The institution's BitGo wallet from its investor record",
  showLabel: 'Shown to borrowers as',
  showHelp: 'Display name borrowers see when they take an offer',
  notice: 'LP Console login accounts for this institution are issued in the existing Admin account management, not here.',
  cancel: 'Cancel',
  submit: 'Submit for approval',
  empty: 'No results',
  kybReason: 'KYB not completed',
  walletReason: 'No lending wallet',
  showReason: 'Display name required',
} as const;

/** 표시 이름 칸 최대 길이(R4, AC33). JS `length` 기준. */
export const RL_SHOW_MAX = 500;

/** 지갑 없음 표시(R6, 5.1). */
export const NO_WALLET = '—';

/** 선택지 글자(R2, AC4): `<inv> · <name>`. */
export function candLabel(c: LpCand): string {
  return `${c.inv} · ${c.name}`;
}

/** 선택지 글자로 후보를 찾는다. 없으면 undefined. */
export function candByLabel(cands: readonly LpCand[], label: string): LpCand | undefined {
  return cands.find((c) => candLabel(c) === label);
}

/**
 * [Submit for approval]의 비활성 사유(R6, R14, AC13, AC26~AC28, AC39, AC41~AC43). 활성이면 null.
 * KYB → 지갑 → 표시 이름 순서로 첫 사유 하나만 돌려준다. 후보가 없으면(`c`가 undefined) 비활성이고 사유 글자는 빈 값이다.
 */
export function rlBlock(c: LpCand | undefined, show: string): string | null {
  if (c === undefined) return '';
  if (!c.kyb.startsWith('Completed')) return RL_TEXT.kybReason;
  if (c.wallet === NO_WALLET) return RL_TEXT.walletReason;
  if (show.trim().length === 0) return RL_TEXT.showReason;
  return null;
}

/** 저장할 표시 이름(R7, AC35, 5.2): 줄바꿈을 공백 하나로 바꾸고 JS `trim()`으로 앞뒤 공백을 지운다. 가운데 공백은 그대로 둔다. */
export function normalizeShow(raw: string): string {
  return raw.replace(/\r\n|\r|\n/g, ' ').trim();
}

/** `lp_register` 요청 내용(5.2). */
export interface LpRequest {
  type: 'lp_register';
  target: string;
  summary: string;
  payload: { inv: string; name: string; kyb: string; wallet: string; show: string };
}

export function buildLpRequest(c: LpCand, raw: string): LpRequest {
  const show = normalizeShow(raw);
  return {
    type: 'lp_register',
    target: candLabel(c),
    summary: `Register LP · shown as ${show}`,
    payload: { inv: c.inv, name: c.name, kyb: c.kyb, wallet: c.wallet, show },
  };
}

export type LpSubmitResult = { kind: 'created'; id: string } | { kind: 'invalid' };

/**
 * 제출(R6, R7, R12, AC15~AC17, AC24, AC31). 누르는 순간의 선택과 표시 이름 값으로 다시 판정하고,
 * 통과하면 공통 `newReq`를 한 번 불러 요청과 감사 기록을 남긴다. `lpList`는 바꾸지 않는다(AC24). 토스트는 화면이 띄운다.
 */
export function submitLp(state: AppState, c: LpCand | undefined, raw: string, nowMs: number = Date.now()): LpSubmitResult {
  if (c === undefined || rlBlock(c, raw) !== null) return { kind: 'invalid' };
  const r = buildLpRequest(c, raw);
  const id = newReq(state, r.type, r.target, r.summary, r.payload, nowMs);
  return { kind: 'created', id };
}
