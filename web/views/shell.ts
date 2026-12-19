// 화면 틀(FND-001 R1~R3, R5, R6, R9, R10, R20, R24, R26, R27). 데이터를 받아 HTML 문자열을 돌려주는 순수 함수다.
import { esc } from '../lib/format.ts';
import { ROLES, LPA } from '../data/sample.ts';
import type { AuditEntry, Data, RoleKey } from '../lib/state.ts';
import { ROLE_KEYS, claimableCount, countLabel, isLpRole, pendingCount } from '../lib/state.ts';
import type { DetailKey, MenuGroup, Route, ScreenKey } from '../lib/route.ts';
import { ADMIN_MENU, LP_MENU, SCREENS, crumbText, formatHash, menuLabel, parentList } from '../lib/route.ts';
import { pageHead, tabs } from './components.ts';

/** 브랜드(R1, R2). */
export function brandHtml(role: RoleKey): string {
  if (isLpRole(role)) {
    const sub = `LP Console · ${LPA.name}`;
    return `<b>DAP Lending</b><small title="${esc(sub)}">${esc(sub)}</small>`;
  }
  return '<b>DAP</b><small>Admin Portal</small>';
}

/** 메뉴 숫자(R5, R6). */
export function menuCounts(role: RoleKey, data: Data): Partial<Record<ScreenKey, number>> {
  if (isLpRole(role)) return { lp_lending: claimableCount(data.lps) };
  return { approvals: pendingCount(data.requests, role) };
}

/** 왼쪽 메뉴(R1, R2, R8). */
export function navHtml(role: RoleKey, data: Data, current: ScreenKey): string {
  const groups: MenuGroup[] = isLpRole(role) ? LP_MENU : ADMIN_MENU;
  const counts = menuCounts(role, data);
  const selected = SCREENS[current].menu;
  return groups
    .map((g) => {
      const items = g.items
        .map((i) => {
          const c = countLabel(counts[i.key] ?? 0);
          const on = i.key === selected;
          return `<a href="${formatHash(i.key)}" data-key="${i.key}"${on ? ' class="on" aria-current="page"' : ''}><span class="lbl">${esc(i.label)}</span>${c ? `<span class="cnt">${esc(c)}</span>` : ''}</a>`;
        })
        .join('');
      return `<div class="grp">${esc(g.title)}</div>${items}`;
    })
    .join('');
}

/** LP Console의 SIGNED IN 묶음(R2). Admin Portal 역할이면 빈 문자열. */
export function signedInHtml(role: RoleKey): string {
  if (!isLpRole(role)) return '';
  const org = `${LPA.name} · approved LP`;
  return (
    '<div class="grp">SIGNED IN</div><div class="signed">' +
    `<div class="line">${esc(ROLES.lp.name)}</div>` +
    `<div class="line" title="${esc(org)}">${esc(org)}</div>` +
    `<div class="line mono" title="${esc(LPA.wallet)}">${esc(LPA.wallet)}</div></div>`
  );
}

/** 역할 선택 상자의 선택지(R3, AC6). */
export function roleOptions(role: RoleKey): string {
  return ROLE_KEYS.map((k) => `<option value="${k}"${k === role ? ' selected' : ''}>${esc(`${ROLES[k].name} — ${ROLES[k].label}`)}</option>`).join('');
}

/** 위치 표시 앞 표지(R26). LP Console에만 있다. */
export function consoleTagHtml(role: RoleKey): string {
  return isLpRole(role) ? '<span class="tag">LP CONSOLE · approved LP only</span>' : '';
}

/** 위치 표시(R9). */
export function crumbHtml(route: Pick<Route, 'key' | 'id'>, data: Data): string {
  return esc(crumbText(route, data));
}

/** "Audit log" 버튼(R20). `lp` 역할이면 그리지 않는다. */
export function auditButtonHtml(role: RoleKey, open: boolean): string {
  if (isLpRole(role)) return '';
  return `<button type="button" id="audit-btn" class="btn sm" aria-expanded="${open}" aria-controls="audit-panel">Audit log</button>`;
}

/** Audit log 패널의 목록(R20, AC37, AC39, AC89). 최신 순(맨 앞이 최신). */
export function auditListHtml(list: readonly AuditEntry[]): string {
  if (list.length === 0) return '<div class="empty">No actions yet</div>';
  return `<ol class="audit-list">${list
    .map(
      (a) =>
        `<li class="it"><b>${esc(a.action)}</b> · ${esc(a.target)}<br><span class="muted">${esc(a.at)} · ${esc(a.who)} (${esc(a.role)})${a.reason ? ` · ${esc(a.reason)}` : ''}</span></li>`,
    )
    .join('')}</ol>`;
}

/** Audit log 패널(R20). */
export function auditPanelHtml(list: readonly AuditEntry[]): string {
  return `<aside id="audit-panel" class="audit" aria-labelledby="audit-title"><header><h2 id="audit-title" tabindex="-1">Audit log</h2><button type="button" class="btn sm" data-audit="close">Close</button></header><div class="list" id="audit-list">${auditListHtml(list)}</div></aside>`;
}

/** 아직 구현되지 않은 화면의 빈 자리(R10). 탭이 있는 화면은 탭 줄을 함께 그린다. */
export function placeholderHtml(key: ScreenKey, tab?: string): string {
  const list = SCREENS[key].tabs;
  const tabBar = list && tab !== undefined ? tabs(list, tab) : '';
  return `${pageHead({ title: menuLabel(key) })}${tabBar}<p class="empty">Not built yet.</p>`;
}

/** 상세 대상이 데이터에 없을 때의 안내(R24). */
export function notFoundHtml(key: DetailKey, id: string): string {
  const d = SCREENS[key].detail;
  if (!d) throw new Error(`상세 화면이 아니다 ${key}`);
  return `<div class="card notfound"><p>${esc(d.kind)} ${esc(id)} not found</p><button type="button" class="btn" data-nav="${parentList(key)}">← ${esc(d.listName)}</button></div>`;
}
