// Lending Settings 화면(LST-001). 데이터를 받아 HTML 문자열을 돌려주는 순수 함수다.
// Borrow limits 카드(2단계)는 그리지 않는다(R18).
import { esc, fmt } from '../lib/format.ts';
import type { LstCollat, LstData } from '../lib/settings.ts';
import { issuerText, marketsText, pendingSettings, removalPending, walletOf } from '../lib/settings.ts';
import { badge, button, pageHead, table } from './components.ts';

/** 버튼의 고정 id. */
export const LST_IDS = {
  request: 'lst-request-change',
  addCollat: 'lst-add-collateral',
} as const;

/** [Remove] 버튼 id. `n`은 승인 담보 표 안 행 순번(1부터). */
export function lstRemoveId(n: number): string {
  return `lst-remove-${n}`;
}

/**
 * 동작 이름(app.ts의 registerAction). 이 스펙은 연결만 두고 동작은 비워 둔다(AC2, AC7, AC13).
 * LST-002가 `request`, LST-003이 `addCollat`·`remove`를 registerAction으로 다시 등록해 모달을 연다.
 */
export const LST_ACTIONS = {
  request: 'lst-request-change',
  addCollat: 'lst-add-collateral',
  remove: 'lst-remove-collateral',
} as const;

/** 승인 담보 표 머리(AC6). 8번째 칸은 글자가 없다. */
export const LST_COLLAT_COLUMNS: readonly string[] = ['Collateral', 'Issuer type', 'Max Borrow LTV', 'Alert 1 LTV', 'Alert 2 LTV', 'Markets', 'Status', ''];

/** Fees 표 머리(AC14). */
export const LST_FEE_COLUMNS: readonly string[] = ['Fee', 'Rate', 'Charged on', 'Paid by'];

/** Change history 표 머리(AC19). */
export const LST_HIST_COLUMNS: readonly string[] = ['Approved', 'Request', 'Item', 'Change', 'Requested by', 'Approved by', 'Applies from'];

/** 화면의 고정 문구(AC14, AC16, AC20, AC21). 설명 문구는 현재 요율과 관계없이 고정이다(Q5). */
export const LST_TEXT = {
  feeNote:
    'Borrower Fee is taken in the same take transaction by the Morpho bundle fee (MidnightBundlesV2) and sent to the fee recipient — example: 10,000 lent → borrower receives 9,950, DAP 50 at 0.50%. Lender Fee starts at 0% and is kept so it can be switched on later; Earn vaults are never charged.',
  histEmpty: 'No approved changes yet',
  histNote: 'Approved changes to collateral, LTV steps, fees, minimums and limits. Pending and rejected requests are in Approvals › Lending.',
  notCharged: ' · not charged for now',
} as const;

const FEE_ROWS = {
  borrower: { fee: 'Borrower Fee (arrangement)', on: 'Borrow amount · deducted from proceeds at take', by: 'Borrower' },
  lender: { fee: 'Lender Fee', on: 'Fixed interest of the taken amount · at take', by: 'LP (LP Console offers) · Earn vaults excluded' },
} as const;

/** 표시용 숫자. -0은 0으로 보인다(AC34). */
function num(v: number, digits: number): string {
  return fmt(v === 0 ? 0 : v, digits);
}

/** 승인 대기 배너(AC3, AC30). FND-001 배너 부품의 info 색조다. */
function bannerHtml(id: string, summary: string, target: string): string {
  return `<div class="banner info">${esc(`Pending ${id} · ${summary} — only ${target} is locked until it is resolved`)}</div>`;
}

/** 승인 담보 한 행(AC6~AC13). */
function collatRow(c: LstCollat, n: number, data: LstData): string {
  const rp = removalPending(data.requests, c.a);
  const ok = c.status === 'Approved' && !rp;
  const status = badge(rp ? 'Removal pending' : c.status, ok ? 'ok' : 'warn');
  const remove = ok
    ? `<button type="button" class="btn sm" id="${esc(lstRemoveId(n))}" data-action="${LST_ACTIONS.remove}" data-value="${esc(c.a)}">Remove</button>`
    : '';
  return (
    '<tr>' +
    `<td class="b">${esc(c.a)}</td>` +
    `<td>${esc(issuerText(c))}</td>` +
    `<td>${esc(`${c.max}%`)}</td>` +
    `<td>${esc(`${c.a1}%`)}</td>` +
    `<td>${esc(`${c.a2}%`)}</td>` +
    `<td>${esc(marketsText(data.markets, c.a))}</td>` +
    `<td>${status}</td>` +
    `<td>${remove}</td>` +
    '</tr>'
  );
}

function kvRow(label: string, valueHtml: string): string {
  return `<div class="kv-row"><span class="k">${esc(label)}</span><span class="v">${valueHtml}</span></div>`;
}

function feeRow(fee: string, rate: string, on: string, by: string): string {
  return `<tr><td class="b">${esc(fee)}</td><td>${esc(rate)}</td><td>${esc(on)}</td><td>${esc(by)}</td></tr>`;
}

function feesCard(data: LstData): string {
  const g = data.globals;
  const lenderRate = `${num(g.lenderFee, 2)}%${g.lenderFee === 0 ? LST_TEXT.notCharged : ''}`;
  const wallet = walletOf(data.treasury, g.feeTo);
  return (
    '<section class="card lst-card lst-fees"><h2>Fees</h2>' +
    table(LST_FEE_COLUMNS, [
      feeRow(FEE_ROWS.borrower.fee, `${num(g.fee, 2)}%`, FEE_ROWS.borrower.on, FEE_ROWS.borrower.by),
      feeRow(FEE_ROWS.lender.fee, lenderRate, FEE_ROWS.lender.on, FEE_ROWS.lender.by),
    ]) +
    `<p class="muted lst-note">${esc(LST_TEXT.feeNote)}</p>` +
    '<div class="kv">' +
    kvRow('Fee recipient', `<span class="mono">${esc(g.feeTo)}</span>`) +
    kvRow('Wallet', esc(wallet ? wallet.label : '—')) +
    '</div></section>'
  );
}

function minimumsCard(data: LstData): string {
  const g = data.globals;
  return (
    '<section class="card lst-card lst-mins"><h2>Minimums</h2><div class="kv">' +
    kvRow('Min Borrow Amount', esc(`${num(g.minBorrow, 0)} USDC`)) +
    kvRow('Min Lend Amount', esc(`${num(g.minLend, 0)} USDC`)) +
    '</div></section>'
  );
}

function historyCard(data: LstData): string {
  const rows = data.setHist.map(
    (h) =>
      '<tr>' +
      `<td>${esc(h.at)}</td>` +
      `<td class="mono">${esc(h.id)}</td>` +
      `<td class="b">${esc(h.item)}</td>` +
      `<td>${esc(h.chg)}</td>` +
      `<td>${esc(h.by)}</td>` +
      `<td>${esc(h.ap)}</td>` +
      `<td>${esc(h.from)}</td>` +
      '</tr>',
  );
  return (
    `<section class="card lst-card lst-hist"><h2>${esc(`Change history · ${data.setHist.length}`)}</h2>` +
    table(LST_HIST_COLUMNS, rows, LST_TEXT.histEmpty) +
    `<p class="muted lst-note">${esc(LST_TEXT.histNote)}</p></section>`
  );
}

/** Lending Settings 화면(R1~R12, R17~R19). */
export function settingsHtml(data: LstData): string {
  const head = pageHead({
    title: 'Lending Settings',
    actions: button('Request change', { id: LST_IDS.request, action: LST_ACTIONS.request, primary: true }),
  });
  const banners = pendingSettings(data.requests)
    .map((r) => bannerHtml(r.id, r.summary, r.target))
    .join('');
  const collat =
    '<section class="card lst-card lst-collat">' +
    `<div class="ch"><h2>Approved collateral</h2>${button('+ Add collateral', { id: LST_IDS.addCollat, action: LST_ACTIONS.addCollat })}</div>` +
    table(
      LST_COLLAT_COLUMNS,
      data.collat.map((c, i) => collatRow(c, i + 1, data)),
    ) +
    '</section>';
  return head + banners + collat + feesCard(data) + minimumsCard(data) + historyCard(data);
}
