// Earn › Vault 토글 모달(EARN-002). 데이터를 받아 HTML 문자열을 돌려주는 순수 함수다.
// 끄기 모달은 FND-001 사유 입력 모달 본문(`reasonModalBody`)을 Memo 상한과 함께 쓴다.
import { TOGGLE_TEXT, TOGGLE_TEXT_MAX, offBanner } from '../lib/vaultToggle.ts';
import type { ToggleKind } from '../lib/vaultToggle.ts';
import { field, reasonModalBody } from './components.ts';

/** 컨트롤과 버튼의 고정 id(AC30). */
export const TOGGLE_IDS = {
  reason: 'rs',
  submit: 'rs-submit',
} as const;

/** 동작 이름(app.ts의 registerAction). 목록 토글은 볼트 id를 값으로 넘기고, 상세 버튼은 화면 주소의 볼트 id를 쓴다. */
export const TOGGLE_ACTIONS = {
  listVdep: 'earn-vdep',
  listVexp: 'earn-vexp',
  detailVdep: 'vault-vdep',
  detailVexp: 'vault-vexp',
  submit: 'vault-toggle-submit',
} as const;

/** 끄기 모달 본문(R3, AC8, AC9, AC42). */
export function offModalBody(kind: ToggleKind, name: string): string {
  return reasonModalBody(offBanner(kind, name), TOGGLE_TEXT_MAX);
}

/** 켜기 모달 본문(R5, AC19, AC42). */
export function onModalBody(): string {
  const box = `<textarea id="${TOGGLE_IDS.reason}" rows="4" maxlength="${TOGGLE_TEXT_MAX}" required></textarea>`;
  return (
    field(TOGGLE_TEXT.onField, box, { req: true, for: TOGGLE_IDS.reason }) +
    '<div class="mf"><button type="button" class="btn" data-modal="cancel">Cancel</button>' +
    `<button type="button" class="btn p" id="${TOGGLE_IDS.submit}" data-action="${TOGGLE_ACTIONS.submit}">${TOGGLE_TEXT.submit}</button></div>`
  );
}
