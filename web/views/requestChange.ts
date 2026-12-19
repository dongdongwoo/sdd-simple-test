// Lending Settings › Request change 모달 본문(LST-002). 데이터를 받아 HTML 문자열을 돌려주는 순수 함수다.
// 모달 틀(제목, ✕)은 FND-001 공통 부품이 그린다. 영향 미리보기와 Borrow limits 탭은 2단계라 그리지 않는다(AC1, AC2).
import { esc } from '../lib/format.ts';
import type { RcCheck, RcData, RcEval, RcForm, RcKind } from '../lib/requestChange.ts';
import { RC_FEE_TO_MAX, RC_KINDS, RC_TEXT, approvedCollat } from '../lib/requestChange.ts';
import { field, select } from './components.ts';

/** 컨트롤의 고정 id(5.3). `close`는 공통 모달 틀의 [✕]에 app.ts가 단다. */
export const RC_IDS = {
  collat: 'rca',
  max: 'rc-max',
  a1: 'rc-a1',
  a2: 'rc-a2',
  fee: 'rc-fee',
  lenderFee: 'rc-lenderFee',
  feeTo: 'rc-feeTo',
  minBorrow: 'rc-minBorrow',
  minLend: 'rc-minLend',
  close: 'rc-close',
  cancel: 'rc-cancel',
  submit: 'rc-submit',
  pane: 'rc-pane',
  check: 'rc-check',
  foot: 'rc-foot',
} as const;

/** 탭 버튼 id(5.3). */
export function rcTabId(kind: RcKind): string {
  return `rc-tab-${kind}`;
}

/** 동작 이름(app.ts의 registerAction). */
export const RC_ACTIONS = {
  tab: 'rc-tab',
  submit: 'rc-submit',
} as const;

/** 탭 줄(AC1). 순서는 Collateral LTV steps, Fees, Minimums. */
export function rcTabsHtml(kind: RcKind): string {
  const items = RC_KINDS.map(
    (k) =>
      `<button type="button" class="tab" role="tab" id="${rcTabId(k)}" data-action="${RC_ACTIONS.tab}" data-value="${k}" aria-selected="${k === kind}">${esc(RC_TEXT.tabs[k])}</button>`,
  ).join('');
  return `<div class="tabs" role="tablist">${items}</div>`;
}

/** 검사 배너(AC7, AC11, AC31, AC32, AC38). 통과는 ok, 실패는 bad 색조이고 글자로도 구분된다. */
export function rcCheckHtml(check: RcCheck | null): string {
  return check ? `<div class="banner ${check.ok ? 'ok' : 'bad'} rc-banner">${esc(check.text)}</div>` : '';
}

/** 아래 버튼 줄(R1, AC13). */
export function rcFootHtml(canSubmit: boolean): string {
  return (
    `<button type="button" class="btn" id="${RC_IDS.cancel}" data-modal="cancel">${esc(RC_TEXT.cancel)}</button>` +
    `<button type="button" class="btn p" id="${RC_IDS.submit}" data-action="${RC_ACTIONS.submit}"${canSubmit ? '' : ' disabled'}>${esc(RC_TEXT.submit)}</button>`
  );
}

function numInput(id: string, value: string, disabled = false): string {
  return `<input type="number" step="any" id="${id}" value="${esc(value)}"${disabled ? ' disabled' : ''}>`;
}

function collatFields(f: Extract<RcForm, { kind: 'collat' }>, data: RcData): string {
  const opts = approvedCollat(data.collat).map((c) => c.a);
  const T = RC_TEXT;
  const none = f.a === undefined;
  const pick = none
    ? field(T.collateral, `<div class="rc-empty">${esc(T.noCollat)}</div>`)
    : field(T.collateral, select(RC_IDS.collat, opts, f.a as string, 'noop'), { for: RC_IDS.collat });
  return (
    pick +
    '<div class="rc-fields">' +
    field(T.max, numInput(RC_IDS.max, f.max, none), { for: RC_IDS.max }) +
    field(T.a1, numInput(RC_IDS.a1, f.a1, none), { for: RC_IDS.a1 }) +
    field(T.a2, numInput(RC_IDS.a2, f.a2, none), { for: RC_IDS.a2 }) +
    '</div>'
  );
}

function globalFields(f: Exclude<RcForm, { kind: 'collat' }>): string {
  const T = RC_TEXT;
  if (f.kind === 'fees') {
    const to = `<input type="text" id="${RC_IDS.feeTo}" value="${esc(f.feeTo)}" maxlength="${RC_FEE_TO_MAX}">`;
    return (
      '<div class="rc-fields">' +
      field(T.fee, numInput(RC_IDS.fee, f.fee), { for: RC_IDS.fee }) +
      field(T.lenderFee, numInput(RC_IDS.lenderFee, f.lenderFee), { for: RC_IDS.lenderFee }) +
      field(T.feeTo, to, { for: RC_IDS.feeTo }) +
      '</div>'
    );
  }
  return (
    '<div class="rc-fields">' +
    field(T.minBorrow, numInput(RC_IDS.minBorrow, f.minBorrow), { for: RC_IDS.minBorrow }) +
    field(T.minLend, numInput(RC_IDS.minLend, f.minLend), { for: RC_IDS.minLend }) +
    '</div>'
  );
}

/** 잠금 배너(AC16): "<id> is pending for <target> (<summary>) — approve or reject it first". */
export function rcLockHtml(e: RcEval): string {
  const r = e.lock;
  return r ? `<div class="banner info rc-banner">${esc(`${r.id} is pending for ${r.target} (${r.summary}) — approve or reject it first`)}</div>` : '';
}

/** 탭 내용(R2~R7, R9): 맨 위 잠금 배너, 입력 칸, 검사 배너. */
export function rcPaneHtml(f: RcForm, data: RcData, e: RcEval): string {
  const fields = f.kind === 'collat' ? collatFields(f, data) : globalFields(f);
  return rcLockHtml(e) + fields + `<div id="${RC_IDS.check}">${rcCheckHtml(e.check)}</div>`;
}

/** 모달 본문 전체(R1). 탭을 바꿀 때 다시 그리고, 입력할 때는 검사 배너와 버튼 줄만 바꾼다(AC46). */
export function rcBody(f: RcForm, data: RcData, e: RcEval): string {
  return (
    rcTabsHtml(f.kind) +
    `<div id="${RC_IDS.pane}" class="rc-pane" role="tabpanel">${rcPaneHtml(f, data, e)}</div>` +
    `<div class="mf" id="${RC_IDS.foot}">${rcFootHtml(e.request !== null)}</div>`
  );
}
