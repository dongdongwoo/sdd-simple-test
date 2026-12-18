// Earn › Vault Detail 화면(EARN-004). 데이터를 받아 HTML 문자열을 돌려주는 순수 함수다.
import { esc, fmt } from '../lib/format.ts';
import type { Depositor, DepositorFilter, GateInfo, VaultDetail, VaultRequest } from '../lib/vault.ts';
import {
  HOLD_OPTIONS,
  accruedYield,
  availPctText,
  depositorsOf,
  filterDepositors,
  moneyText,
  pendingFor,
  plainNumber,
  vaultGateText,
} from '../lib/vault.ts';
import type { Tone } from './components.ts';
import { badge, button, field, results, select, table, tabs } from './components.ts';
import { notFoundHtml } from './shell.ts';
import { TOGGLE_ACTIONS } from './vaultToggle.ts';

/** 탭(AC12). History는 2단계라 두지 않는다. */
export const VAULT_TABS: readonly string[] = ['Overview', 'Depositors'];

/** 컨트롤과 버튼의 고정 id. */
export const VAULT_IDS = {
  csv: 'vault-csv',
  edit: 'vault-edit',
  exposed: 'vault-exposed',
  newDep: 'vault-newdep',
  q: 'dq',
  hold: 'dh',
  name: 'en',
  min: 'em',
  submit: 'vault-edit-submit',
} as const;

/** 동작 이름(app.ts의 registerAction). */
export const VAULT_ACTIONS = {
  back: 'vault-back',
  csv: 'vault-csv',
  edit: 'vault-edit',
  q: 'vault-dq',
  hold: 'vault-dh',
  submit: 'vault-edit-submit',
} as const;

/** 화면 글자(토스트, 모달 제목). */
export const VAULT_TEXT = {
  csvToast: 'CSV exported',
  editTitle: 'Edit vault',
  required: 'Fill the required fields',
  amount: 'Enter a positive amount',
  stale: 'Changed by another action. Try again.',
  pending: 'Pending',
} as const;

/** 검색어와 Display Name 최대 길이(AC48, AC53). */
export const VAULT_TEXT_MAX = 500;

/** Depositors 표 머리(AC26). */
export const DEPOSITOR_COLUMNS: readonly string[] = ['Investor', 'Hold', 'Shares', 'Principal', 'Current value', 'Accrued yield', 'Since', 'Last activity'];

/** Allocation by market 표 머리(AC18). */
export const ALLOC_COLUMNS: readonly string[] = ['Market', 'Share', 'Supply cap'];

/** 집중 표시 기준 비중(AC19). */
export const CONCENTRATION_PCT = 50;

export interface VaultViewInput {
  id: string;
  vaults: readonly VaultDetail[];
  depositors: Readonly<Record<string, readonly Depositor[]>>;
  gates: readonly GateInfo[];
  requests: readonly VaultRequest[];
  tab: string;
  filter: DepositorFilter;
}

/** 머리(AC1~AC9). Exposed, New deposits 버튼은 EARN-002 토글 동작을 단다(EARN-002 R1, R2). 제목 아래 줄의 주소를 고정폭 글꼴로 보이려고 FND-001 pageHead와 같은 구조로 직접 그린다. */
function headHtml(v: VaultDetail, locked: boolean): string {
  const lock = { disabled: locked, reason: VAULT_TEXT.pending };
  const acts =
    button('Export CSV', { id: VAULT_IDS.csv, action: VAULT_ACTIONS.csv }) +
    button('Edit', { id: VAULT_IDS.edit, action: VAULT_ACTIONS.edit, ...lock }) +
    button(v.exposed ? 'Exposed OFF' : 'Exposed ON', { id: VAULT_IDS.exposed, action: TOGGLE_ACTIONS.detailVexp, ...lock }) +
    button(v.newDep ? 'Close to new deposits' : 'Reopen', { id: VAULT_IDS.newDep, action: TOGGLE_ACTIONS.detailVdep, ...lock });
  const statusTone: Tone = v.status === 'Active' ? 'ok' : 'warn';
  const badges = badge(v.status, statusTone) + (v.exposed ? badge('Exposed', 'ok') : badge('Hidden', 'neu'));
  const sub = `${esc(`${v.id} · Curator ${v.curator} · `)}<span class="mono">${esc(v.addr)}</span>${esc(` · Min deposit ${fmt(v.min, 0)} USDC`)}`;
  return (
    '<header class="page-head"><div class="ph-main">' +
    `<button type="button" class="back" data-action="${VAULT_ACTIONS.back}">← Vaults</button>` +
    `<div class="ph-title"><h1 title="${esc(v.name)}">${esc(v.name)}</h1>${badges}</div>` +
    `<div class="sub">${sub}</div></div>` +
    `<div class="acts">${acts}</div></header>`
  );
}

function stat(label: string, value: string): string {
  return `<div class="stat"><div class="l">${esc(label)}</div><div class="v">${esc(value)}</div></div>`;
}

/** Overview(AC15~AC19, AC47). */
function overviewHtml(v: VaultDetail, gates: readonly GateInfo[]): string {
  const cards =
    '<div class="stats">' +
    stat('TVL', `USDC ${moneyText(v.tvl, 1)}M`) +
    stat('Available liquidity', `USDC ${moneyText(v.avail, 2)}M · ${availPctText(v)}%`) +
    stat('APY', `${moneyText(v.apy, 2)}%`) +
    stat('Depositors', String(v.dapN)) +
    stat('Vault gate', vaultGateText(v, gates)) +
    '</div>';
  const rows = v.alloc.map((a) => {
    const share = Number(a[1]);
    const conc = share >= CONCENTRATION_PCT ? ` ${badge('Concentration', 'warn')}` : '';
    return `<tr><td>${esc(String(a[0]))}</td><td>${esc(`${String(a[1])}%`)}${conc}</td><td>${esc(String(a[2]))}</td></tr>`;
  });
  return `${cards}<section class="card"><h2>Allocation by market</h2>${table(ALLOC_COLUMNS, rows)}</section>`;
}

function depositorRow(d: Depositor): string {
  const y = accruedYield(d.cur, d.prin);
  return (
    '<tr>' +
    `<td class="b">${esc(`${d.inv} · ${d.name}`)}</td>` +
    `<td>${d.hold ? badge('Hold', 'bad') : '—'}</td>` +
    `<td>${esc(d.shares)}</td>` +
    `<td>${esc(moneyText(d.prin, 2))}</td>` +
    `<td>${esc(moneyText(d.cur, 2))}</td>` +
    `<td class="t-${y.tone}">${esc(y.text)}</td>` +
    `<td>${esc(d.since)}</td>` +
    `<td>${esc(d.act)}</td>` +
    '</tr>'
  );
}

/** Depositors 결과 영역 안쪽: 제목과 표(AC25~AC28, AC47). 필터 값이 바뀌면 이 부분만 다시 그린다(AC24, AC50). */
export function depositorsResultsHtml(list: readonly Depositor[], f: DepositorFilter): string {
  const shown = filterDepositors(list, f);
  return `<h2>${esc(`Depositors · ${shown.length}`)}</h2>${table(DEPOSITOR_COLUMNS, shown.map(depositorRow))}`;
}

/** Depositors(AC20~AC28, AC36). */
function depositorsHtml(v: VaultDetail, list: readonly Depositor[], f: DepositorFilter): string {
  const q = `<input type="text" id="${VAULT_IDS.q}" value="${esc(f.q)}" data-on="${VAULT_ACTIONS.q}" placeholder="Search investor" maxlength="${VAULT_TEXT_MAX}">`;
  return (
    '<div class="stats">' +
    stat('Depositors', String(v.dapN)) +
    stat('On hold', String(list.filter((d) => d.hold).length)) +
    '</div>' +
    '<section class="card"><div class="filters" data-filters>' +
    field('Investor ID / Name', q, { for: VAULT_IDS.q }) +
    field('Hold', select(VAULT_IDS.hold, HOLD_OPTIONS, f.hold, VAULT_ACTIONS.hold), { for: VAULT_IDS.hold }) +
    '</div></section>' +
    `<section class="card vault-dep">${results(depositorsResultsHtml(list, f))}</section>`
  );
}

/** 결과 영역 다시 그리기(AC24, AC50). 볼트가 없거나 Overview 탭이면 빈 문자열. */
export function vaultResultsHtml(o: VaultViewInput): string {
  const v = o.vaults.find((x) => x.id === o.id);
  if (!v || o.tab !== 'Depositors') return '';
  return depositorsResultsHtml(depositorsOf(o.depositors, v.id), o.filter);
}

/** Earn › Vault Detail 화면(R1~R14). 볼트가 없으면 FND-001 not found 안내(AC46). */
export function vaultHtml(o: VaultViewInput): string {
  const v = o.vaults.find((x) => x.id === o.id);
  if (!v) return notFoundHtml('vault', o.id);
  const pd = pendingFor(o.requests, v.id);
  const banner = pd ? `<div class="banner warn">${esc(`Pending ${pd.id} · ${pd.summary} — edits locked until it is resolved`)}</div>` : '';
  const tab = VAULT_TABS.includes(o.tab) ? o.tab : (VAULT_TABS[0] as string);
  const body = tab === 'Depositors' ? depositorsHtml(v, depositorsOf(o.depositors, v.id), o.filter) : overviewHtml(v, o.gates);
  return headHtml(v, pd !== undefined) + banner + tabs(VAULT_TABS, tab) + body;
}

/** Edit vault 모달 본문(AC29, AC48). 확인 버튼은 app.ts의 동작으로 처리한다. */
export function vaultEditBody(v: Pick<VaultDetail, 'name' | 'min'>): string {
  const name = `<input type="text" id="${VAULT_IDS.name}" value="${esc(v.name)}" maxlength="${VAULT_TEXT_MAX}" required>`;
  const min = `<input type="text" id="${VAULT_IDS.min}" inputmode="decimal" value="${esc(plainNumber(v.min))}" required>`;
  return (
    '<div class="filters vault-edit">' +
    field('Display Name', name, { req: true, for: VAULT_IDS.name }) +
    field('Min Deposit (USDC)', min, { req: true, for: VAULT_IDS.min, help: 'New value applies to new deposits after approval' }) +
    '</div>' +
    '<div class="mf"><button type="button" class="btn" data-modal="cancel">Cancel</button>' +
    `<button type="button" class="btn p" id="${VAULT_IDS.submit}" data-action="${VAULT_ACTIONS.submit}">Submit for approval</button></div>`
  );
}
