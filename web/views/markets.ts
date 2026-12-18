// Markets › Market List 화면(MKT-001). 데이터를 받아 HTML 문자열을 돌려주는 순수 함수다.
import { esc, fmt } from '../lib/format.ts';
import { formatHash } from '../lib/route.ts';
import type { MktData, MktFilter, MktMarket } from '../lib/markets.ts';
import {
  MKT_ONOFF_OPTIONS,
  MKT_STATUS_OPTIONS,
  activePositions,
  collatOf,
  collateralOptions,
  filterMarkets,
  isMktWarn,
  marketStatus,
  mktDdl,
  mktOracleBadge,
  mktPending,
  normalizeMktFilter,
  utilizationText,
} from '../lib/markets.ts';
import { badge, button, filters, pageHead, results, table, tabs } from './components.ts';
import type { GateData } from '../lib/gates.ts';
import { gatesHtml } from './gates.ts';

/** 화면의 탭(R1, R3). 첫 탭이 기본이다. */
export const MKT_TABS: readonly string[] = ['Markets', 'Gates'];

/** 컨트롤과 버튼의 고정 id(5.2). */
export const MKT_IDS = {
  q: 'mq',
  col: 'mc',
  st: 'ms',
  ex: 'me',
  bl: 'mb',
  register: 'mkt-register',
} as const;

/** 동작 이름(app.ts의 registerAction). */
export const MKT_ACTIONS = {
  q: 'mkt-q',
  col: 'mkt-col',
  st: 'mkt-st',
  ex: 'mkt-ex',
  bl: 'mkt-bl',
  open: 'mkt-open',
  /** [+ Register market] → Register market 모달(MKT-003 R1, R17). */
  register: 'mkt-register',
} as const;

/** 표 머리(AC22). */
export const MKT_COLUMNS: readonly string[] = ['Market', 'Collateral', 'LLTV', 'Oracle', 'Maturity', 'Borrowed / Supplied', 'Positions', 'New Borrow Blocked', 'Exposed', 'Status'];

/** Gates 탭이 더 읽는 목록(MKT-004). Markets 탭만 그리는 호출은 주지 않아도 되고, 없으면 빈 목록으로 본다. */
export type MarketsData = MktData & Partial<Pick<GateData, 'gates' | 'enter' | 'liqs' | 'vaults'>>;

export interface MarketsInput {
  data: MarketsData;
  tab: string;
  filter: MktFilter;
  /** Gates 탭의 선택 게이트 id(MKT-004 R9). 없으면 Registered인 첫 게이트다. */
  gate?: string | undefined;
}

/** Market 칸(AC23, AC41, AC47). Pending이 아닌 행은 이름이 Market Detail 링크다. */
function marketCell(m: MktMarket, st: string): string {
  const name = esc(`${m.col} · ${m.mat}`);
  const first = st === 'Pending' ? name : `<a href="${esc(formatHash('market', m.id))}">${name}</a>`;
  return `<td class="c-mkt"><span class="b">${first}</span><br><span class="muted mono">${esc(m.addr)}</span></td>`;
}

/** New Borrow Blocked · Exposed 칸(AC34~AC36, AC40). 칸을 눌러도 행 이동이 일어나지 않게 칸에 빈 동작을 단다. */
function switchCell(idPrefix: string, label: string, m: MktMarket, active: boolean, on: boolean, pending: boolean): string {
  const pend = pending ? ' <span class="pend">Pending</span>' : '';
  const inner = active
    ? `<button type="button" class="sw${on ? ' on' : ''}" role="switch" id="${esc(idPrefix + m.id)}" aria-checked="${on}" aria-label="${esc(`${label} · ${m.id}`)}" disabled>${on ? 'On' : 'Off'}</button>`
    : '—';
  return `<td class="c-sw" data-action="noop">${inner}${pend}</td>`;
}

/** 마켓 한 행(AC23~AC41). */
function rowHtml(m: MktMarket, data: MktData): string {
  const st = marketStatus(m, data);
  const c = collatOf(m.col, data);
  const ob = mktOracleBadge(m.col, data);
  const warn = isMktWarn(m, data);
  const pending = mktPending(m.id, data.requests);
  const active = st === 'Active';
  const u = utilizationText(m.borrowed, m.supplied);
  const collat = `${m.col} · ${c ? c.type + (c.issuer ? ` (${c.issuer})` : '') : '—'}`;
  const oracle = `${esc(c ? c.oracle : '—')}${ob ? ` ${badge(ob.text, ob.tone)}` : ''}`;
  const bs = u === null ? '—' : `${fmt(m.borrowed)}M / ${fmt(m.supplied)}M · ${u}%`;
  const cls = [st === 'Pending' ? '' : 'click', warn ? 'hl-warn' : ''].filter((x) => x !== '').join(' ');
  const open = st === 'Pending' ? '' : ` data-action="${MKT_ACTIONS.open}" data-value="${esc(m.id)}"`;
  return (
    `<tr${cls ? ` class="${cls}"` : ''}${open}>` +
    marketCell(m, st) +
    `<td class="c-col">${esc(collat)}</td>` +
    `<td>${esc(`${m.lltv}%`)}</td>` +
    `<td class="c-oracle">${oracle}</td>` +
    `<td>${esc(`${m.mat} · ${mktDdl(m.mat, data.today)}`)}</td>` +
    `<td class="c-bs">${esc(bs)}</td>` +
    `<td>${esc(String(activePositions(m.id, data)))}</td>` +
    switchCell('mblk-', 'New Borrow Blocked', m, active, m.blocked, pending) +
    switchCell('mexp-', 'Exposed', m, active, m.exposed, false) +
    `<td>${badge(st, st === 'Active' ? 'ok' : st === 'Pending' ? 'warn' : 'neu')}</td>` +
    '</tr>'
  );
}

/** 필터 묶음(AC11~AC17, AC20). 값이 바뀌어도 이 묶음은 다시 그리지 않는다(AC12, AC45). */
function filtersHtml(data: MktData, f: MktFilter): string {
  return filters([
    { kind: 'text', id: MKT_IDS.q, label: 'Market ID', value: f.q, placeholder: '0x…', on: MKT_ACTIONS.q },
    { kind: 'select', id: MKT_IDS.col, label: 'Collateral', value: f.col, options: collateralOptions(data.markets), on: MKT_ACTIONS.col },
    { kind: 'select', id: MKT_IDS.st, label: 'Status', value: f.st, options: MKT_STATUS_OPTIONS, on: MKT_ACTIONS.st },
    { kind: 'select', id: MKT_IDS.ex, label: 'Exposed', value: f.ex, options: MKT_ONOFF_OPTIONS, on: MKT_ACTIONS.ex },
    { kind: 'select', id: MKT_IDS.bl, label: 'New Borrow Blocked', value: f.bl, options: MKT_ONOFF_OPTIONS, on: MKT_ACTIONS.bl },
  ]);
}

/** 결과 영역 안쪽: 카드 제목과 표(AC5~AC41). 필터 값이 바뀌면 이 부분만 다시 그린다(AC12, AC45). */
export function marketsResultsHtml(o: Pick<MarketsInput, 'data' | 'filter'>): string {
  const list = filterMarkets(o.data, normalizeMktFilter(o.filter, o.data.markets));
  return `<h2>${esc(`Markets · ${list.length}`)}</h2>${table(MKT_COLUMNS, list.map((m) => rowHtml(m, o.data)))}`;
}

function gateData(d: MarketsData): GateData {
  return { ...d, gates: d.gates ?? [], enter: d.enter ?? [], liqs: d.liqs ?? [], vaults: d.vaults ?? [] };
}

/** Markets 화면(R1~R17). 머리(H1, [+ Register market], 탭 줄)는 탭과 무관하게 그린다(AC3). */
export function marketsHtml(o: MarketsInput): string {
  const tab = MKT_TABS.includes(o.tab) ? o.tab : (MKT_TABS[0] as string);
  const head = pageHead({ title: 'Markets', actions: button('+ Register market', { id: MKT_IDS.register, primary: true, action: MKT_ACTIONS.register }) }) + tabs(MKT_TABS, tab);
  if (tab === 'Gates') return head + gatesHtml(gateData(o.data), o.gate);
  return (
    head +
    `<section class="card mkt-filters">${filtersHtml(o.data, normalizeMktFilter(o.filter, o.data.markets))}</section>` +
    `<section class="card mkt-card">${results(marketsResultsHtml(o))}</section>`
  );
}
