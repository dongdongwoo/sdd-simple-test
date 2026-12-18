// Markets › Register gate 모달 본문(MKT-006). 데이터를 받아 HTML 문자열을 돌려주는 순수 함수다.
// 모달 틀(제목, ✕)은 FND-001 공통 부품이 그린다. 자동 확인 표와 Pass·Fail 배지는 2단계라 그리지 않는다(AC13).
import { esc } from '../lib/format.ts';
import type { GateKind } from '../lib/registerGate.ts';
import { GATE_KINDS, RG_TEXT } from '../lib/registerGate.ts';
import { field, select } from './components.ts';

/** 컨트롤의 고정 id(R10, 5.2). `close`는 공통 모달 틀의 [✕]에 app.ts가 단다. */
export const RG_IDS = {
  kind: 'rg-kind',
  name: 'rg-name',
  addr: 'rg-addr',
  read: 'rg-read',
  cancel: 'rg-cancel',
  submit: 'rg-submit',
  close: 'rg-close',
  vault: 'rg-vault',
  foot: 'rg-foot',
} as const;

/** 동작 이름(app.ts의 registerAction). */
export const RG_ACTIONS = {
  read: 'rg-read',
  submit: 'rg-submit',
} as const;

export interface RgInput {
  kind: GateKind;
  name: string;
  addr: string;
  /** 첫 비활성 사유. null이면 [Submit for approval]이 활성이다. */
  block: string | null;
}

/** Vault 유형 안내 배너(R8, AC26). 다른 유형이면 빈 문자열. */
export function rgVaultHtml(kind: GateKind): string {
  return kind === 'Vault' ? `<div class="banner neu">${esc(RG_TEXT.vaultNote)}</div>` : '';
}

/** 아래 버튼 줄(R11, AC40, AC47). 비활성이면 `disabled`와 바로 왼쪽의 사유 글자 하나, 활성이면 사유 글자가 없다. */
export function rgFootHtml(block: string | null): string {
  const why = block === null ? '' : `<span class="why">${esc(block)}</span>`;
  return (
    `<button type="button" class="btn" id="${RG_IDS.cancel}" data-modal="cancel">${esc(RG_TEXT.cancel)}</button>` +
    why +
    `<button type="button" class="btn p" id="${RG_IDS.submit}" data-action="${RG_ACTIONS.submit}"${block === null ? '' : ' disabled'}>${esc(RG_TEXT.submit)}</button>`
  );
}

/** 모달 본문 전체(R2, R8~R11, AC1, AC5, AC6, AC29). 열 때 한 번 그리고, 뒤로는 Vault 안내와 버튼 줄만 다시 그린다. */
export function rgBody(o: RgInput): string {
  const T = RG_TEXT;
  const name = `<input type="text" id="${RG_IDS.name}" value="${esc(o.name)}" required>`;
  const addr = `<input type="text" id="${RG_IDS.addr}" value="${esc(o.addr)}" required>`;
  return (
    `<div class="banner neu rg-intro">${esc(T.intro)}</div>` +
    '<div class="filters rg-fields">' +
    field(T.kindLabel, select(RG_IDS.kind, GATE_KINDS, o.kind, 'noop'), { req: true, for: RG_IDS.kind, help: T.kindHelp }) +
    field(T.nameLabel, name, { req: true, for: RG_IDS.name }) +
    '</div>' +
    '<div class="rg-addr">' +
    field(T.addrLabel, addr, { req: true, for: RG_IDS.addr }) +
    `<button type="button" class="btn" id="${RG_IDS.read}" data-action="${RG_ACTIONS.read}">${esc(T.read)}</button>` +
    '</div>' +
    `<div class="muted rg-basis">${esc(T.listBasis)}</div>` +
    `<div id="${RG_IDS.vault}" class="rg-vault">${rgVaultHtml(o.kind)}</div>` +
    `<div class="mf" id="${RG_IDS.foot}">${rgFootHtml(o.block)}</div>`
  );
}
