// Earn › Vault List 화면(EARN-001). 데이터를 받아 HTML 문자열을 돌려주는 순수 함수다.
import { esc, fmt } from '../lib/format.ts';
import { formatHash } from '../lib/route.ts';
import { dec, roundFixed } from '../lib/dashboard.ts';
import type { EarnFilter, EarnRequest, EarnVault } from '../lib/earn.ts';
import { EARN_STATUSES, EXPOSED_OPTIONS, curatorOptions, earnSummary, filterVaults, hasPending, isLiqWarn, pctText } from '../lib/earn.ts';
import { badge, button, field, pageHead, results, select, table } from './components.ts';
import { TOGGLE_ACTIONS } from './vaultToggle.ts';

/** 컨트롤과 버튼의 고정 id(5.2). */
export const EARN_IDS = {
  q: 'eq',
  cur: 'ecur',
  ex: 'eex',
  csv: 'earn-csv',
  register: 'earn-register',
} as const;

/** 동작 이름(app.ts의 registerAction). */
export const EARN_ACTIONS = {
  q: 'earn-q',
  cur: 'earn-cur',
  st: 'earn-st',
  ex: 'earn-ex',
  open: 'earn-open',
  csv: 'earn-csv',
  /** EARN-003 R14: Register vault 모달을 연다. */
  register: 'earn-register',
} as const;

/** 검색어 최대 길이(AC37). */
export const EARN_Q_MAX = 500;

/** 표 머리(AC13). */
export const EARN_COLUMNS: readonly string[] = ['Vault', 'Curator', 'TVL', 'Available liquidity', 'APY', 'Min deposit', 'Depositors', 'New deposits', 'Exposed', 'Status'];

/** Export CSV 알림 문구(AC26). */
export const EARN_CSV_TOAST = 'CSV exported — current filter';

export interface EarnInput {
  vaults: readonly EarnVault[];
  requests: readonly EarnRequest[];
  filter: EarnFilter;
  /** Export CSV 알림이 보이는 동안 버튼을 막는다(AC38, AC39). */
  csvBusy?: boolean;
}

/** 금액 표시: 정확한 십진 값을 소수 `digits`자리로 한 번 반올림해 fmt로 쓴다. */
function money(n: number, digits: number): string {
  return fmt(roundFixed(dec(n), digits), digits);
}

function stat(label: string, value: string, sub?: string): string {
  const x = sub !== undefined ? `<div class="x">${esc(sub)}</div>` : '';
  return `<div class="stat"><div class="l">${esc(label)}</div><div class="v">${esc(value)}</div>${x}</div>`;
}

/** 요약 3칸(AC2~AC5). */
function statsHtml(vaults: readonly EarnVault[]): string {
  const s = earnSummary(vaults);
  return (
    '<div class="stats">' +
    stat('Total TVL', `USDC ${fmt(roundFixed(s.tvl, 1), 1)}M`, `${s.count} vaults`) +
    stat('Depositors', String(s.depositors), 'All via DAP (deposit gate)') +
    stat('Liquidity warnings', String(s.liquidityWarnings)) +
    '</div>'
  );
}

/** 필터 묶음(AC6, AC7, AC35~AC37). 필터 값이 바뀌어도 이 묶음은 다시 그리지 않는다(FND-001 R23). */
function filtersHtml(vaults: readonly EarnVault[], f: EarnFilter): string {
  const curs = curatorOptions(vaults);
  const { cur, ex } = f;
  const q = `<input type="text" id="${EARN_IDS.q}" value="${esc(f.q)}" data-on="${EARN_ACTIONS.q}" placeholder="Search vault" maxlength="${EARN_Q_MAX}">`;
  const checks = EARN_STATUSES.map(
    (s) =>
      `<label class="chk"><input type="checkbox" id="${s.id}" value="${esc(s.value)}" data-on="${EARN_ACTIONS.st}"${f.st.includes(s.value) ? ' checked' : ''}>${esc(s.value)}</label>`,
  ).join('');
  return (
    '<div class="filters" data-filters>' +
    field('Vault ID / Name', q, { for: EARN_IDS.q }) +
    field('Curator', select(EARN_IDS.cur, curs, cur, EARN_ACTIONS.cur), { for: EARN_IDS.cur }) +
    `<fieldset class="f checks"><legend>Status</legend><div class="chk-row">${checks}</div></fieldset>` +
    field('Exposed', select(EARN_IDS.ex, EXPOSED_OPTIONS, ex, EARN_ACTIONS.ex), { for: EARN_IDS.ex }) +
    '</div>'
  );
}

/**
 * New deposits, Exposed 칸(AC22, AC23, AC30, AC31). 칸을 눌러도 행 이동이 일어나지 않게 칸에 빈 동작을 단다.
 * 스위치는 토글 동작(EARN-002 R1, AC1, AC2)을 달고, 승인 대기로 잠기면 disabled와 "Pending"을 보인다(EARN-002 R8, AC27, AC34).
 */
function switchCell(idPrefix: string, label: string, action: string, v: EarnVault, on: boolean, pending: boolean): string {
  const pend = pending ? ' <span class="pend">Pending</span>' : '';
  return (
    '<td class="c-sw" data-action="noop">' +
    `<button type="button" class="sw${on ? ' on' : ''}" role="switch" id="${esc(idPrefix + v.id)}" aria-checked="${on}" aria-label="${esc(`${label} · ${v.id}`)}" data-action="${action}" data-value="${esc(v.id)}"${pending ? ' disabled' : ''}>${on ? 'On' : 'Off'}</button>` +
    `${pend}</td>`
  );
}

/** 볼트 한 행(AC14~AC24, AC30, AC31). */
function rowHtml(v: EarnVault, requests: readonly EarnRequest[]): string {
  const warn = isLiqWarn(v);
  const pending = hasPending(v.id, requests);
  const changed = v.curatorChanged === true ? `<br>${badge('Curator changed', 'warn')}` : '';
  const low = warn ? ` ${badge('Low', 'warn')}` : '';
  return (
    `<tr class="click${warn ? ' hl-warn' : ''}" data-action="${EARN_ACTIONS.open}" data-value="${esc(v.id)}">` +
    `<td class="c-vault"><span class="b">${esc(v.name)}</span><br><span class="muted mono"><a href="${esc(formatHash('vault', v.id))}">${esc(v.id)}</a> · ${esc(v.addr)}</span>${changed}</td>` +
    `<td>${esc(v.curator)}</td>` +
    `<td>${esc(`${money(v.tvl, 1)}M`)}</td>` +
    `<td class="c-avail${warn ? ' t-warn b' : ''}">${esc(`${money(v.avail, 2)}M · ${fmt(pctText(v), 1)}%`)}${low}</td>` +
    `<td>${esc(`${fmt(v.apy, 2)}%`)}</td>` +
    `<td>${esc(fmt(v.min, 0))}</td>` +
    `<td>${esc(String(v.dapN))}</td>` +
    switchCell('vdep-', 'New deposits', TOGGLE_ACTIONS.listVdep, v, v.newDep, pending) +
    switchCell('vexp-', 'Exposed', TOGGLE_ACTIONS.listVexp, v, v.exposed, pending) +
    `<td>${badge(v.status, v.status === 'Active' ? 'ok' : 'warn')}</td>` +
    '</tr>'
  );
}

/** 선택 상자 값이 선택지에 없으면(데이터가 바뀐 경우) "All"로 본다. 필터 묶음과 결과가 같은 값을 쓴다. */
function normalized(vaults: readonly EarnVault[], f: EarnFilter): EarnFilter {
  return { ...f, cur: curatorOptions(vaults).includes(f.cur) ? f.cur : 'All', ex: EXPOSED_OPTIONS.includes(f.ex) ? f.ex : 'All' };
}

/** 결과 영역 안쪽: 표 제목과 표(AC12~AC33). 필터 값이 바뀌면 이 부분만 다시 그린다(AC35). */
export function earnResultsHtml(o: EarnInput): string {
  const list = filterVaults(o.vaults, normalized(o.vaults, o.filter));
  return `<h2>${esc(`Vaults · ${list.length}`)}</h2>${table(EARN_COLUMNS, list.map((v) => rowHtml(v, o.requests)))}`;
}

/** Earn — Vaults 화면(R1~R14). */
export function earnHtml(o: EarnInput): string {
  const acts =
    button('Export CSV', { id: EARN_IDS.csv, action: EARN_ACTIONS.csv, disabled: o.csvBusy === true }) +
    button('+ Register vault', { id: EARN_IDS.register, action: EARN_ACTIONS.register, primary: true });
  return (
    pageHead({ title: 'Earn — Vaults', actions: acts }) +
    statsHtml(o.vaults) +
    `<section class="card earn-filters">${filtersHtml(o.vaults, normalized(o.vaults, o.filter))}</section>` +
    `<section class="card earn-card">${results(earnResultsHtml(o))}</section>`
  );
}
