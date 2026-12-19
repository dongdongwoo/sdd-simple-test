// Liquidity Providers › Register LP 모달 본문(LPS-002). 데이터를 받아 HTML 문자열을 돌려주는 순수 함수다.
// 모달 틀(제목, ✕)은 FND-001 공통 부품이 그린다. 자동 확인 표와 Pass·Fail 배지는 2단계라 그리지 않는다(R9, AC21).
import { esc } from '../lib/format.ts';
import type { LpCand } from '../lib/registerLp.ts';
import { RL_SHOW_MAX, RL_TEXT, candLabel } from '../lib/registerLp.ts';
import { field, select } from './components.ts';

/** 컨트롤의 고정 id(5.3). `close`는 공통 모달 틀의 [✕]에 app.ts가 단다. */
export const RL_IDS = {
  inst: 'rl-inst',
  kyb: 'rl-kyb',
  wallet: 'rl-wallet',
  show: 'rl-show',
  cancel: 'rl-cancel',
  submit: 'rl-submit',
  close: 'rl-close',
  foot: 'rl-foot',
} as const;

/** 동작 이름(app.ts의 registerAction). */
export const RL_ACTIONS = {
  submit: 'rl-submit',
} as const;

export interface RlInput {
  cands: readonly LpCand[];
  /** 선택한 후보. 후보가 없으면 undefined. */
  cand: LpCand | undefined;
  show: string;
  /** 첫 비활성 사유. null이면 활성, 빈 문자열이면 사유 글자 없이 비활성이다(R14). */
  block: string | null;
}

/** 아래 버튼 줄(R6, R14). 비활성이면 `disabled`와 바로 왼쪽의 사유 글자 하나(빈 사유면 글자 없음), 활성이면 사유 글자가 없다. */
export function rlFootHtml(block: string | null): string {
  const why = block ? `<span class="why">${esc(block)}</span>` : '';
  return (
    `<button type="button" class="btn" id="${RL_IDS.cancel}" data-modal="cancel">${esc(RL_TEXT.cancel)}</button>` +
    why +
    `<button type="button" class="btn p" id="${RL_IDS.submit}" data-action="${RL_ACTIONS.submit}"${block === null ? '' : ' disabled'}>${esc(RL_TEXT.submit)}</button>`
  );
}

/** 읽기 전용 칸(R3, AC7). */
function readonlyInput(id: string, value: string): string {
  return `<input type="text" id="${id}" value="${esc(value)}" readonly>`;
}

/**
 * 모달 본문 전체(R1~R5, R9, R10, R14). 열 때 한 번 그리고, 뒤로는 칸 값과 버튼 줄만 바꾼다.
 * 후보가 없으면 Institution 선택 상자 자리에 "No results"를 보이고 선택 상자와 KYB · Lending wallet · 표시 이름 칸을 그리지 않는다.
 */
export function rlBody(o: RlInput): string {
  const T = RL_TEXT;
  const c = o.cand;
  let fields: string;
  if (c === undefined) {
    fields = field(T.instLabel, `<div class="rl-empty">${esc(T.empty)}</div>`, { req: true, help: T.instHelp });
  } else {
    const show = `<input type="text" id="${RL_IDS.show}" value="${esc(o.show)}" maxlength="${RL_SHOW_MAX}" required>`;
    fields =
      field(T.instLabel, select(RL_IDS.inst, o.cands.map(candLabel), candLabel(c), 'noop'), { req: true, for: RL_IDS.inst, help: T.instHelp }) +
      field(T.kybLabel, readonlyInput(RL_IDS.kyb, c.kyb), { for: RL_IDS.kyb }) +
      field(T.walletLabel, readonlyInput(RL_IDS.wallet, c.wallet), { for: RL_IDS.wallet, help: T.walletHelp }) +
      field(T.showLabel, show, { req: true, for: RL_IDS.show, help: T.showHelp });
  }
  return (
    `<div class="filters rl-fields">${fields}</div>` +
    `<div class="muted rl-notice">${esc(T.notice)}</div>` +
    `<div class="mf" id="${RL_IDS.foot}">${rlFootHtml(o.block)}</div>`
  );
}
