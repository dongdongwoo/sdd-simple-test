// Lending Settings › Add collateral · Remove 모달 본문(LST-003). 데이터를 받아 HTML 문자열을 돌려주는 순수 함수다.
// 모달 틀(제목, ✕)은 FND-001 공통 부품이 그린다.
import { esc } from '../lib/format.ts';
import { CA_MAX_LEN, CA_TEXT, CA_TYPES, issuerDisabled, issuerRequired, removeBanner } from '../lib/collateral.ts';
import { field } from './components.ts';

/** 컨트롤의 고정 id(5장, AC2, AC15). `addClose` · `rmClose`는 공통 모달 틀의 [✕]에 app.ts가 단다. */
export const CA_IDS = {
  a: 'ca',
  type: 'ct',
  issuer: 'ci',
  oracle: 'co',
  max: 'cm',
  a1: 'c1',
  a2: 'c2',
  issuerBox: 'ca-issuer',
  addClose: 'ca-close',
  addCancel: 'ca-cancel',
  addSubmit: 'ca-submit',
  reason: 'cr',
  rmClose: 'cr-close',
  rmCancel: 'cr-cancel',
  rmSubmit: 'cr-submit',
} as const;

/** 동작 이름(app.ts의 registerAction). */
export const CA_ACTIONS = {
  addSubmit: 'ca-submit',
  rmSubmit: 'cr-submit',
} as const;

function textInput(id: string, value = ''): string {
  return `<input type="text" id="${id}" value="${esc(value)}" maxlength="${CA_MAX_LEN}">`;
}

function numInput(id: string): string {
  return `<input type="number" step="any" id="${id}" value="">`;
}

/** Issuer type 선택 상자(AC3). 첫 선택지는 값이 빈 "Select…"이고 열 때 선택되어 있다(AC32). */
function typeSelect(): string {
  const opts = [`<option value="" selected>${esc(CA_TEXT.select)}</option>`, ...CA_TYPES.map((t) => `<option value="${esc(t)}">${esc(t)}</option>`)].join('');
  return `<select id="${CA_IDS.type}">${opts}</select>`;
}

/**
 * Issuer 칸(AC2, AC33, AC46, AC47). DAP-issued면 글자를 비우고 `disabled`, 옆에 "DAP-issued" 글자를 둔다.
 * External이면 라벨에 필수 표시를 한다. 그 밖(선택 없음)에는 활성이고 필수 표시가 없다.
 */
export function issuerFieldHtml(type: string, value: string): string {
  const off = issuerDisabled(type);
  const input = `<input type="text" id="${CA_IDS.issuer}" value="${off ? '' : esc(value)}" maxlength="${CA_MAX_LEN}"${off ? ' disabled' : ''}>`;
  const note = off ? `<span class="why">${esc(CA_TEXT.dapNote)}</span>` : '';
  return field(CA_TEXT.issuer, `<div class="ca-issuer-in">${input}${note}</div>`, { req: issuerRequired(type), for: CA_IDS.issuer });
}

function foot(cancelId: string, submitId: string, action: string): string {
  return (
    `<div class="mf"><button type="button" class="btn" id="${cancelId}" data-modal="cancel">${esc(CA_TEXT.cancel)}</button>` +
    `<button type="button" class="btn p" id="${submitId}" data-action="${action}">${esc(CA_TEXT.submit)}</button></div>`
  );
}

/** Add collateral 모달 본문(R1, AC1~AC3, AC32). 열 때마다 빈 칸으로 그린다. */
export function addBody(): string {
  const T = CA_TEXT;
  return (
    '<div class="ca-fields">' +
    field(T.collateral, textInput(CA_IDS.a), { req: true, for: CA_IDS.a }) +
    field(T.type, typeSelect(), { req: true, for: CA_IDS.type }) +
    `<div id="${CA_IDS.issuerBox}">${issuerFieldHtml('', '')}</div>` +
    field(T.oracle, textInput(CA_IDS.oracle), { req: true, for: CA_IDS.oracle }) +
    field(T.max, numInput(CA_IDS.max), { req: true, for: CA_IDS.max }) +
    field(T.a1, numInput(CA_IDS.a1), { req: true, for: CA_IDS.a1 }) +
    field(T.a2, numInput(CA_IDS.a2), { req: true, for: CA_IDS.a2 }) +
    '</div>' +
    foot(CA_IDS.addCancel, CA_IDS.addSubmit, CA_ACTIONS.addSubmit)
  );
}

/** Remove 모달 본문(R5, AC14, AC15). `n`은 모달을 열 때 센 영향 마켓 수다. 배너는 말줄임 없이 감싼다(AC44). */
export function removeBody(a: string, n: number): string {
  const box = `<textarea id="${CA_IDS.reason}" rows="4" maxlength="${CA_MAX_LEN}" required></textarea>`;
  return (
    `<div class="banner warn cr-banner">${esc(removeBanner(a, n))}</div>` +
    field(CA_TEXT.reason, box, { req: true, for: CA_IDS.reason }) +
    foot(CA_IDS.rmCancel, CA_IDS.rmSubmit, CA_ACTIONS.rmSubmit)
  );
}
