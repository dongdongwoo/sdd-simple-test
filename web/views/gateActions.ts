// Markets › Gates 조작 모달(MKT-005). 데이터를 받아 HTML 문자열을 돌려주는 순수 함수다.
import { esc } from '../lib/format.ts';
import type { LiqInst } from '../lib/gateActions.ts';
import { GATE_INPUT_MAX } from '../lib/gateActions.ts';
import { field, select } from './components.ts';

/** 입력 칸과 버튼의 고정 id(AC13, AC27). */
export const GATE_ACT_IDS = {
  inst: 'al-inst',
  kyb: 'al-kyb',
  addr: 'la',
  letter: 'ld',
  addSubmit: 'al-submit',
  reason: 'lr',
  removeSubmit: 'lr-submit',
} as const;

/** 동작 이름(app.ts의 registerAction). */
export const GATE_ACT_ACTIONS = {
  inst: 'liq-add-inst',
  addSubmit: 'liq-add-submit',
  removeSubmit: 'liq-remove-submit',
} as const;

/** 모달 글자(AC13, AC16, AC27, EX6, EX13). */
export const GATE_MODAL_TEXT = {
  addTitle: 'Add liquidator',
  inst: 'Institution',
  instHelp: 'Institutions onboarded through KYB',
  kyb: 'KYB',
  kybHelp: "From the institution's onboarding record",
  addr: 'Liquidator address',
  letter: 'Address designation letter',
  letterPh: 'Attach file name',
  letterHelp: 'Signed by the institution: this address is its liquidator wallet under the agreement with DAP',
  removeNote: 'Removed from this gate only. Other gates are not changed.',
  reason: 'Reason',
  cancel: 'Cancel',
  submit: 'Submit for approval',
} as const;

function foot(submitId: string, action: string): string {
  return (
    `<div class="mf"><button type="button" class="btn" data-modal="cancel">${esc(GATE_MODAL_TEXT.cancel)}</button>` +
    `<button type="button" class="btn p" id="${submitId}" data-action="${action}">${esc(GATE_MODAL_TEXT.submit)}</button></div>`
  );
}

/**
 * Add liquidator 모달 본문(R5, R6, AC13~AC16, AC38, AC42). `insts`는 `LIQ_INST`, `idx`는 선택한 기관 순번이다.
 * 게이트 선택 칸과 자동 확인 표는 2단계라 두지 않는다(AC14).
 */
export function addLiqBody(insts: readonly LiqInst[], idx: number): string {
  const it = insts[idx];
  if (!it) throw new Error(`addLiqBody: 기관 순번 ${idx}이 없다`);
  const T = GATE_MODAL_TEXT;
  const I = GATE_ACT_IDS;
  const max = ` maxlength="${GATE_INPUT_MAX}"`;
  return (
    field(T.inst, select(I.inst, insts.map((x) => x.n), it.n, GATE_ACT_ACTIONS.inst), { req: true, help: T.instHelp, for: I.inst }) +
    field(T.kyb, `<input type="text" id="${I.kyb}" readonly value="${esc(it.kyb)}">`, { help: T.kybHelp, for: I.kyb }) +
    field(T.addr, `<input type="text" id="${I.addr}" value=""${max}>`, { req: true, for: I.addr }) +
    field(T.letter, `<input type="text" id="${I.letter}" value="" placeholder="${esc(T.letterPh)}"${max}>`, { req: true, help: T.letterHelp, for: I.letter }) +
    foot(I.addSubmit, GATE_ACT_ACTIONS.addSubmit)
  );
}

/** Remove liquidator 모달 본문(R11, AC27, AC42). */
export function removeLiqBody(): string {
  const T = GATE_MODAL_TEXT;
  const I = GATE_ACT_IDS;
  return (
    `<p class="muted">${esc(T.removeNote)}</p>` +
    field(T.reason, `<textarea id="${I.reason}" rows="4" maxlength="${GATE_INPUT_MAX}"></textarea>`, { req: true, for: I.reason }) +
    foot(I.removeSubmit, GATE_ACT_ACTIONS.removeSubmit)
  );
}
