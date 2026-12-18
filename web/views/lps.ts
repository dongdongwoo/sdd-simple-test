// Liquidity Providers › LP List 화면(LPS-001). 데이터를 받아 HTML 문자열을 돌려주는 순수 함수다.
import { esc } from '../lib/format.ts';
import type { LpItem, LpStat, LpsData } from '../lib/lps.ts';
import { LPS_REASON_MAX, LPS_TEXT, canRevoke, lendingMText, lendingText, lpKey, lpStat, lpsSummary, revokeBanner, revokePending } from '../lib/lps.ts';
import { badge, button, field, pageHead, table } from './components.ts';

/** 컨트롤과 버튼의 고정 id(5장, AC18). */
export const LPS_IDS = {
  csv: 'lps-csv',
  register: 'lps-register',
  reason: 'lr2',
  submit: 'lr2-submit',
} as const;

/** 동작 이름(app.ts의 registerAction). [Revoke]는 LP의 `inv`를 값으로 넘긴다. */
export const LPS_ACTIONS = {
  csv: 'lps-csv',
  register: 'lps-register',
  revoke: 'lps-revoke',
  submit: 'lps-revoke-submit',
} as const;

/** 표 머리(AC6). 마지막은 이름 없는 조작 열이다. */
export const LPS_COLUMNS: readonly string[] = ['LP', 'Shown to borrowers as', 'KYB', 'Wallet', 'Enter Gate', 'Open offers', 'Lending', 'Status', ''];

function stat(label: string, value: string): string {
  return `<div class="stat"><div class="l">${esc(label)}</div><div class="v">${esc(value)}</div></div>`;
}

/** 요약 3칸(AC2~AC4). */
function statsHtml(d: LpsData): string {
  const s = lpsSummary(d);
  return (
    '<div class="stats">' +
    stat('Approved LPs', String(s.approved)) +
    stat('Open offers', String(s.open)) +
    stat('Lending (active)', lendingMText(s.lentMicro)) +
    '</div>'
  );
}

/** 한 줄 말줄임 칸(AC40): 칸에 전체 값의 title, 안쪽 .clip이 줄인다. `cls`는 칸의 class다. */
function clipCell(cls: string, value: string, inner?: string): string {
  return `<td class="${cls}" title="${esc(value)}"><span class="clip">${inner ?? esc(value)}</span></td>`;
}

/** Status 배지(AC13). */
function statusBadge(x: LpItem, pending: boolean): string {
  if (pending) return badge('Revoke pending', 'warn');
  return badge(x.st, x.st === 'Approved' ? 'ok' : 'neu');
}

/** LP 한 행(AC8~AC14, AC40). */
function rowHtml(x: LpItem, s: LpStat, d: LpsData): string {
  const approved = x.st === 'Approved';
  const pending = revokePending(d.requests, x.inv);
  const key = lpKey(x);
  const shown = approved ? clipCell('c-show', x.show) : clipCell('c-show', LPS_TEXT.notShown, `<span class="muted">${esc(LPS_TEXT.notShown)}</span>`);
  const act = canRevoke(x, d.requests)
    ? `<button type="button" class="btn sm" data-action="${LPS_ACTIONS.revoke}" data-value="${esc(x.inv)}">${esc(LPS_TEXT.revoke)}</button>`
    : '';
  return (
    '<tr>' +
    clipCell('c-lp b', key) +
    shown +
    clipCell('c-kyb', x.kyb) +
    clipCell('c-wallet mono', x.wallet) +
    `<td>${approved ? badge('Member', 'ok') : badge('Removed', 'neu')}</td>` +
    `<td>${esc(String(s.open))}</td>` +
    `<td>${esc(lendingText(s.lentMicro))}</td>` +
    `<td>${statusBadge(x, pending)}</td>` +
    `<td class="c-act">${act}</td>` +
    '</tr>'
  );
}

/** Liquidity Providers 화면(R1~R5, R10~R12). */
export function lpsHtml(d: LpsData): string {
  const acts =
    button(LPS_TEXT.csv, { id: LPS_IDS.csv, action: LPS_ACTIONS.csv }) +
    button(LPS_TEXT.register, { id: LPS_IDS.register, action: LPS_ACTIONS.register, primary: true });
  const rows = d.lpList.map((x) => rowHtml(x, lpStat(d.lps, x), d));
  return (
    pageHead({ title: LPS_TEXT.title, sub: LPS_TEXT.sub, actions: acts }) +
    statsHtml(d) +
    '<section class="card lps-card">' +
    `<h2>${esc(`LPs · ${d.lpList.length}`)}</h2>` +
    table(LPS_COLUMNS, rows) +
    `<p class="muted lps-note">${esc(LPS_TEXT.note)}</p>` +
    '</section>'
  );
}

/** Revoke 모달 본문(AC17, AC18). `s`는 모달을 연 시점의 그 LP 값이다. */
export function revokeBody(s: LpStat): string {
  const box = `<textarea id="${LPS_IDS.reason}" rows="4" maxlength="${LPS_REASON_MAX}" required></textarea>`;
  return (
    `<div class="banner warn lps-banner">${esc(revokeBanner(s))}</div>` +
    field(LPS_TEXT.reason, box, { req: true, for: LPS_IDS.reason }) +
    `<div class="mf"><button type="button" class="btn" data-modal="cancel">${esc(LPS_TEXT.cancel)}</button>` +
    `<button type="button" class="btn p" id="${LPS_IDS.submit}" data-action="${LPS_ACTIONS.submit}">${esc(LPS_TEXT.submit)}</button></div>`
  );
}
