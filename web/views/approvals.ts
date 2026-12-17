// Approvals › Lending 요청 목록 화면(APR-001). 데이터를 받아 HTML 문자열을 돌려주는 순수 함수다.
import { esc, fmt } from '../lib/format.ts';
import { formatHash } from '../lib/route.ts';
import type { AprFilter, ApprRequest } from '../lib/approvals.ts';
import { APR_FILTERS, approverRole, filterRequests, requesterName, statusTone, typeLabel } from '../lib/approvals.ts';
import { badge, pageHead, select, table, tabs } from './components.ts';

/** Approvals 화면의 탭 목록(R1). */
export const APR_TABS: readonly string[] = ['Lending'];

/** 상태 필터의 고정 id(AC3)와 값이 바뀔 때 실행할 동작 이름. */
export const APR_FILTER_ID = 'apf';
export const APR_FILTER_ACTION = 'apr-filter';
/** 행을 누를 때 실행할 동작 이름(AC18). `data-value`는 요청 id다. */
export const APR_OPEN_ACTION = 'apr-open';

/** 표 머리(AC9). */
export const APR_COLUMNS: readonly string[] = ['Request ID', 'Type', 'Target', 'Key facts', 'Approver role', 'Requested by', 'Requested at', 'Status'];

export interface ApprovalsInput {
  requests: readonly ApprRequest[];
  /** 현재 역할 키(AC15). */
  role: string;
  filter: AprFilter;
}

/** 한 줄 말줄임 칸. `title`은 칸(td)에 늘 단다(R11, AC23, AC27, AC29). */
function clipCell(cls: string, value: string, inner?: string): string {
  return `<td class="${cls}" title="${esc(value)}">${inner ?? `<span class="clip">${esc(value)}</span>`}</td>`;
}

/** 요청 한 행(R5~R11). */
function rowHtml(r: ApprRequest, role: string): string {
  const name = requesterName(r.by);
  const mine = r.by === role ? ` ${badge('Your request', 'info')}` : '';
  const label = typeLabel(r.type);
  return (
    `<tr class="click" data-action="${APR_OPEN_ACTION}" data-value="${esc(r.id)}">` +
    clipCell('b c-id', r.id, `<a class="clip" href="${esc(formatHash('review', r.id))}">${esc(r.id)}</a>`) +
    clipCell('c-type', label) +
    clipCell('c-target', r.target) +
    clipCell('c-facts', r.summary) +
    `<td class="c-role">${esc(approverRole(r.type))}</td>` +
    clipCell('c-by', name, `<span class="by"><span class="clip">${esc(name)}</span>${mine}</span>`) +
    clipCell('c-at', r.at) +
    `<td class="c-status">${badge(r.status, statusTone(r.status))}</td>` +
    '</tr>'
  );
}

/** Lending 탭 줄. 탭은 하나라 늘 선택 상태이고, 선택 탭에 FND-001 탭 부품의 선택 class `on`을 더한다(AC2). */
function tabsHtml(): string {
  return tabs(APR_TABS, APR_TABS[0] as string).replace(/class="tab"( role="tab" data-tab="[^"]*" aria-selected="true")/, 'class="tab on"$1');
}

/** Approvals › Lending 화면(R1~R11). */
export function approvalsHtml(o: ApprovalsInput): string {
  const list = filterRequests(o.requests, o.filter);
  const filter = select(APR_FILTER_ID, APR_FILTERS, o.filter, APR_FILTER_ACTION, 'Status');
  return (
    pageHead({ title: 'Approvals', sub: 'Requests that need a second person' }) +
    tabsHtml() +
    '<section class="card apr-card">' +
    `<div class="apr-head"><h2>${esc(`Lending · ${fmt(list.length, 0)}`)}</h2>${filter}</div>` +
    `<div class="apr-table">${table(APR_COLUMNS, list.map((r) => rowHtml(r, o.role)), 'No requests')}</div>` +
    '</section>'
  );
}
