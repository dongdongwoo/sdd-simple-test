// DOM 연결은 이 파일에서만 한다. 화면은 web/views/ 의 함수가 HTML 문자열로 만들어 돌려준다.
// FND-001: 화면 틀, 메뉴, 역할 전환, 화면 주소, 모달, 토스트, 필터, 감사 기록, Audit log 패널.
import type { AppState, AuditEntry, Data, RoleKey } from './lib/state.ts';
import { addAudit, createState, isLpRole, isRoleKey, reasonText } from './lib/state.ts';
import type { Route, ScreenKey } from './lib/route.ts';
import { SCREENS, crumbText, formatHash, isDetailKey, isScreenKey, resolveRoute } from './lib/route.ts';
import { modalFrame, reasonModalBody, toastMessage } from './views/components.ts';
import {
  auditButtonHtml,
  auditListHtml,
  auditPanelHtml,
  brandHtml,
  consoleTagHtml,
  navHtml,
  notFoundHtml,
  placeholderHtml,
  roleOptions,
  signedInHtml,
} from './views/shell.ts';
import { dashboardHtml } from './views/dashboard.ts';
import { APR_FILTER_ACTION, APR_OPEN_ACTION, APR_TABS, approvalsHtml } from './views/approvals.ts';
import { filterValue } from './lib/approvals.ts';
import type { EarnFilter } from './lib/earn.ts';
import { filterFromUi, toggleStatus } from './lib/earn.ts';
import type { EarnInput } from './views/earn.ts';
import { EARN_ACTIONS, EARN_CSV_TOAST, EARN_IDS, earnHtml, earnResultsHtml } from './views/earn.ts';
import { depositorFilterFromUi, pendingFor, plainNumber, submitVaultEdit } from './lib/vault.ts';
import { RV_TEXT, buildRegister, readChain } from './lib/registerVault.ts';
import type { RvFields, RvRead } from './views/registerVault.ts';
import { RV_ACTIONS, RV_IDS, rvBody, rvFootHtml, rvResultHtml } from './views/registerVault.ts';
import { CHAIN, GATE_CAND, LIQ_INST, LPA, LP_CAND } from './data/sample.ts';
import { newReq as createRequestRecord, requestCreatedAction, requestCreatedToast } from './lib/requests.ts';
import type { RvRequest } from './lib/review.ts';
import { AUTO_FAIL_TOAST, SHORT_REASON_TOAST, STALE_TOAST, approveRequest, approvedToast, checksOf, rejectRequest, rejectedToast } from './lib/review.ts';
import { REVIEW_ACTIONS, REVIEW_IDS, rejectBody, rejectTitle, reviewHtml } from './views/review.ts';
import type { VaultViewInput } from './views/vault.ts';
import { VAULT_ACTIONS, VAULT_IDS, VAULT_TABS, VAULT_TEXT, vaultEditBody, vaultHtml, vaultResultsHtml } from './views/vault.ts';
import type { BrwFilter } from './lib/borrow.ts';
import { applyResend, canResend, filterFromUi as brwFilterFromUi, patchFilter as brwPatchFilter } from './lib/borrow.ts';
import { BRW_ACTIONS, BRW_CSV_TOAST, BRW_IDS, BRW_TABS, MAT_TEXT, borrowHtml, borrowResultsHtml, resendButtonId, resendDesc } from './views/borrow.ts';
import { POS_ACTIONS, POS_IDS, POS_TABS, POS_TEXT, positionHtml } from './views/position.ts';
import type { MktFilter } from './lib/markets.ts';
import { mktFilterFromUi } from './lib/markets.ts';
import { MKT_ACTIONS, MKT_TABS, marketsHtml, marketsResultsHtml } from './views/markets.ts';
import { gateSelFromUi, isAutoGate, selectedGate } from './lib/gates.ts';
import { GATE_ACTIONS, GATE_IDS, gateSelectId } from './views/gates.ts';
import type { RemoveTarget } from './lib/gateActions.ts';
import { GATE_ACT_TEXT, canRemoveLiq, liqGate, removeLiqTitle, retrySync, submitAddLiq, submitRemoveLiq } from './lib/gateActions.ts';
import { GATE_ACT_ACTIONS, GATE_ACT_IDS, GATE_MODAL_TEXT, addLiqBody, removeLiqBody } from './views/gateActions.ts';
import { LST_ACTIONS, LST_IDS, settingsHtml } from './views/settings.ts';
import type { GateKind, GateRead } from './lib/registerGate.ts';
import { RG_TEXT, canRegisterGate, defaultGateName, isGateKind, nameAfterKind, readGate, submitBlock, submitGate } from './lib/registerGate.ts';
import { RG_ACTIONS, RG_IDS, rgBody, rgFootHtml, rgVaultHtml } from './views/registerGate.ts';
import type { ToggleKind } from './lib/vaultToggle.ts';
import { TOGGLE_TEXT, applyToggleOff, offTitle, onTitle, submitToggleOn, toggleTarget, toggleValue } from './lib/vaultToggle.ts';
import { TOGGLE_ACTIONS, TOGGLE_IDS, offModalBody, onModalBody } from './views/vaultToggle.ts';
import { LPS_TEXT, canRevoke, lpStat, revokeTitle, submitRevoke } from './lib/lps.ts';
import { LPS_ACTIONS, LPS_IDS, lpsHtml, revokeBody } from './views/lps.ts';
import type { LpCand } from './lib/registerLp.ts';
import { RL_TEXT, candByLabel, rlBlock, submitLp } from './lib/registerLp.ts';
import { RL_ACTIONS, RL_IDS, rlBody, rlFootHtml } from './views/registerLp.ts';
import type { RcForm, RcKind } from './lib/requestChange.ts';
import { RC_TEXT, feeToValue, initialForm, isRcKind, rcEval, submitRc } from './lib/requestChange.ts';
import { RC_ACTIONS, RC_IDS, rcBody, rcCheckHtml, rcPaneHtml, rcTabId } from './views/requestChange.ts';
import type { CaForm } from './lib/collateral.ts';
import { CA_TEXT, affectedCount, removeTitle, submitAdd, submitRemove } from './lib/collateral.ts';
import { lpHome } from './views/lp-home.ts';
import { lpOpen } from './lib/lp.ts';
import { LPO_TEXT, cancelOffer, findMyOffer, offerViewFromUi } from './lib/lpOffers.ts';
import { LPO_ACTIONS, LPO_IDS, cancelBody, cancelId, cancelTitle, lpOffers } from './views/lp-offers.ts';
import { CA_ACTIONS, CA_IDS, addBody, issuerFieldHtml, removeBody } from './views/collateral.ts';

export type { Data, RoleKey, AuditEntry };
// 공통 부품(5.2)을 화면 묶음에서도 쓸 수 있게 내보낸다.
export { badge, button, field, filters, pageHead, results, select, table, tabs, toastMessage } from './views/components.ts';
export { matchText } from './lib/state.ts';

/** 화면 함수가 받는 값. `ui`는 화면의 필터 값과 표의 선택 같은 조작 상태이고 메뉴를 누르면 비운다(R21). */
export interface ViewContext {
  data: Data;
  role: RoleKey;
  key: ScreenKey;
  id?: string;
  tab?: string;
  ui: Record<string, unknown>;
}

/** 화면 정의. 다른 스펙이 registerView로 화면 자리를 채운다. */
export interface ViewDef {
  render: (ctx: ViewContext) => string;
  /** 필터 값이 바뀌면 결과 영역(`data-results`)만 이 함수로 다시 그린다(R23). */
  results?: (ctx: ViewContext) => string;
  /** 화면의 탭. 주지 않으면 lib/route.ts의 SCREENS 값을 쓴다. */
  tabs?: readonly string[];
}

export type Action = (value: string, el: HTMLElement) => void;

/** 화면 상태(R21, 5.3). 새로 고침하면 예시 데이터 초기값으로 돌아간다. */
export const state: AppState = createState();

const VIEWS: Partial<Record<ScreenKey, ViewDef>> = {};
const ACTIONS = new Map<string, Action>([['noop', () => undefined]]);

let route: Route;
let ui: Record<string, unknown> = {};
let auditOpen = false;
let currentHash = '';

interface ModalState {
  opener: HTMLElement | null;
  /** 연 버튼이 같은 종류 요소(`sameKind`) 가운데 몇 번째였는지와 그때의 개수. 다시 그린 뒤 찾을 때 쓴다(R16, AC72). */
  openerIndex: number;
  openerCount: number;
  onApply?: (reason: string) => void;
  /** 모달이 닫힐 때 연 버튼을 찾지 못했거나 그 버튼이 비활성이면 포커스를 둘 곳(EARN-002 AC37). */
  fallback?: () => HTMLElement | null;
  applied: boolean;
}
let modal: ModalState | null = null;
let toastTimer: ReturnType<typeof setTimeout> | undefined;
const composing = new WeakSet<EventTarget>();
/** 필터 텍스트 칸마다 마지막으로 처리에 넘긴 값. 같은 값으로 두 번 부르지 않는다. */
const delivered = new WeakMap<HTMLInputElement, string>();

function el(id: string): HTMLElement {
  const found = document.getElementById(id);
  if (!found) throw new Error(`#${id} 요소가 없다`);
  return found;
}

function tabsOf(key: ScreenKey): readonly string[] | undefined {
  return VIEWS[key]?.tabs ?? SCREENS[key].tabs;
}

function ctx(): ViewContext {
  const c: ViewContext = { data: state.data, role: state.role, key: route.key, ui };
  if (route.id !== undefined) c.id = route.id;
  if (route.tab !== undefined) c.tab = route.tab;
  return c;
}

function resolve(hash: string): Route {
  return resolveRoute(hash, state.role, state.data, tabsOf);
}

/** 주소를 쓴다. push가 아니면 현재 이력 항목을 바꿔 쓴다. */
function writeHash(hash: string, push: boolean): void {
  if (push) history.pushState(null, '', hash);
  else if (location.hash !== hash) history.replaceState(null, '', hash);
  currentHash = location.hash;
}

function sameScreen(a: Route, b: Route): boolean {
  return a.key === b.key && a.id === b.id;
}

// ---- 다른 스펙이 부르는 함수(5.2) ----

/** 화면 정의를 등록한다. 지금 열린 화면이면 다시 그린다. */
export function registerView(key: ScreenKey, def: ViewDef): void {
  VIEWS[key] = def;
  if (route && route.key === key) {
    route = resolve(location.hash);
    writeHash(route.hash, false);
    render();
  }
}

/** HTML의 `data-action`, `data-on` 이름에 동작을 붙인다. */
export function registerAction(name: string, fn: Action): void {
  ACTIONS.set(name, fn);
}

/** 지금 열린 화면. */
export function currentRoute(): Route {
  return route;
}

/** 화면 상태가 바뀐 뒤 화면 틀과 본문을 다시 그린다. */
export function refresh(): void {
  render();
}

/** 화면을 옮긴다(R7, R22, 5.2). 열린 모달을 닫고 맨 위로 스크롤한다. Audit log 패널은 닫지 않는다. */
export function navigate(key: ScreenKey, id?: string, tab?: string): void {
  const next = resolve(formatHash(key, id, tab));
  const same = sameScreen(next, route);
  closeModalInternal(false);
  writeHash(next.hash, !same && next.hash !== location.hash);
  ui = {};
  route = next;
  render();
  window.scrollTo(0, 0);
}

/** 감사 기록 함수(R19). */
export function audit(action: string, target: string, reason?: string): AuditEntry {
  const entry = addAudit(state, action, target, reason ?? '');
  renderPanel();
  return entry;
}

/** 토스트(R17). 빈 문구면 예외를 던진다. */
export function toast(msg: string): void {
  const text = toastMessage(msg);
  let t = document.getElementById('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    t.className = 'toast';
    t.setAttribute('role', 'status');
    document.body.appendChild(t);
  }
  t.textContent = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    document.getElementById('toast')?.remove();
  }, 3200);
}

/** 모달을 연다(R16). `title`은 글자, `body`는 HTML이다. 열린 모달이 있으면 바꾼다. */
export function openModal(title: string, body: string): void {
  showModal(title, body, {});
}

/** 모달을 닫고 모달을 연 버튼으로 포커스를 돌린다(R16). */
export function closeModal(): void {
  closeModalInternal(true);
}

/**
 * 요청 생성 공통 함수(APR-002 R14, AC41, 5.3). 요청을 만들고 감사 기록을 남긴 뒤 토스트를 띄우고 요청 id를 돌려준다.
 * 화면을 다시 그리는 것은 부른 쪽이 한다.
 */
export function newReq(type: string, target: string, summary: string, payload: Readonly<Record<string, unknown>>): string {
  const id = createRequestRecord(state, type, target, summary, payload, Date.now());
  renderPanel();
  toast(requestCreatedToast(id));
  return id;
}

/** 사유 입력 모달(R18). Apply now를 누르면 사유 문자열로 `onApply`를 한 번 부른 뒤 스스로 닫는다. */
export function reasonModal(title: string, desc: string, onApply: (reason: string) => void): void {
  showModal(title, reasonModalBody(desc), { onApply });
}

// ---- 모달 ----

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function modalEl(): HTMLElement | null {
  return document.querySelector<HTMLElement>('#modal-root .modal');
}

function setInert(on: boolean): void {
  el('shell').inert = on;
  el('audit-root').inert = on;
}

interface ModalExtra {
  onApply?: (reason: string) => void;
  fallback?: () => HTMLElement | null;
}

function showModal(title: string, body: string, extra: ModalExtra): void {
  const active = document.activeElement;
  const opener = modal ? modal.opener : active instanceof HTMLElement && active !== document.body ? active : null;
  el('modal-root').innerHTML = modalFrame(title, body);
  const kept = modal;
  const place = kept ? { index: kept.openerIndex, count: kept.openerCount } : placeOf(opener);
  modal = { opener, openerIndex: place.index, openerCount: place.count, applied: false };
  if (extra.onApply) modal.onApply = extra.onApply;
  if (extra.fallback) modal.fallback = extra.fallback;
  setInert(true);
  const m = modalEl();
  const first = m?.querySelector<HTMLElement>('input:not([disabled]), select:not([disabled]), textarea:not([disabled])') ?? m?.querySelector<HTMLElement>('button:not([disabled])');
  first?.focus();
}

function closeModalInternal(restoreFocus: boolean): void {
  if (!modal) return;
  const opener = modal.opener;
  const index = modal.openerIndex;
  const count = modal.openerCount;
  const fallback = modal.fallback;
  modal = null;
  el('modal-root').innerHTML = '';
  setInert(false);
  if (!restoreFocus || !opener) return;
  const target = opener.isConnected ? opener : findAgain(opener, index, count);
  if (target && !(target instanceof HTMLButtonElement && target.disabled)) target.focus();
  else fallback?.()?.focus();
}

/** 연 버튼과 같은 태그, 같은 `data-action`과 `data-value`를 가진 요소들(문서 순서). */
function sameKind(old: HTMLElement): HTMLElement[] {
  const action = old.dataset['action'];
  const value = old.dataset['value'];
  return Array.from(document.querySelectorAll<HTMLElement>('[data-action]')).filter(
    (e) => e.tagName === old.tagName && e.dataset['action'] === action && e.dataset['value'] === value,
  );
}

/** 모달을 열 때 연 버튼이 같은 종류 요소 가운데 몇 번째인지 기억한다. */
function placeOf(opener: HTMLElement | null): { index: number; count: number } {
  if (!opener || opener.id) return { index: -1, count: 0 };
  const list = sameKind(opener);
  return { index: list.indexOf(opener), count: list.length };
}

/**
 * 모달이 열린 사이 화면을 다시 그려 연 버튼이 새 요소로 바뀌었으면(R16, AC72)
 * 같은 id, 없으면 같은 태그·`data-action`·`data-value`를 가진 요소를 찾는다.
 * 그런 요소가 하나면 그것을, 여럿이면 열 때와 개수가 같을 때만 열 때와 같은 순서의 요소를 고른다.
 * 정해지지 않으면 포커스를 돌리지 않는다.
 */
function findAgain(old: HTMLElement, index: number, count: number): HTMLElement | null {
  if (old.id) return document.getElementById(old.id);
  const found = sameKind(old);
  if (found.length === 1) return found[0] ?? null;
  if (found.length === count && index >= 0) return found[index] ?? null;
  return null;
}

function applyReason(btn: HTMLButtonElement): void {
  if (!modal || modal.applied || !modal.onApply) return;
  modal.applied = true;
  btn.disabled = true;
  const code = document.querySelector<HTMLSelectElement>('#rcode')?.value ?? '';
  const memo = document.querySelector<HTMLInputElement>('#rmemo')?.value ?? '';
  const fn = modal.onApply;
  try {
    fn(reasonText(code, memo));
  } finally {
    closeModalInternal(true);
  }
}

function trapTab(e: KeyboardEvent): void {
  const m = modalEl();
  if (!m) return;
  const items = Array.from(m.querySelectorAll<HTMLElement>(FOCUSABLE));
  const first = items[0];
  const last = items[items.length - 1];
  if (!first || !last) {
    e.preventDefault();
    return;
  }
  const a = document.activeElement;
  const inside = a instanceof Node && m.contains(a);
  if (e.shiftKey && (a === first || !inside)) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && (a === last || !inside)) {
    e.preventDefault();
    first.focus();
  }
}

// ---- Audit log 패널 ----

function renderPanel(): void {
  const root = el('audit-root');
  if (isLpRole(state.role) || !auditOpen) {
    root.innerHTML = '';
    return;
  }
  const list = document.getElementById('audit-list');
  if (list) list.innerHTML = auditListHtml(state.data.audit);
  else root.innerHTML = auditPanelHtml(state.data.audit);
  placePanel();
}

/** 패널이 머리 영역("Audit log" 버튼)을 가리지 않게 머리 아래에서 시작한다. */
function placePanel(): void {
  const panel = document.getElementById('audit-panel');
  if (!panel) return;
  const top = Math.max(0, Math.round(document.querySelector('.top')?.getBoundingClientRect().bottom ?? 0));
  panel.style.top = `${top}px`;
}

function setAuditOpen(open: boolean): void {
  auditOpen = open;
  renderPanel();
  document.getElementById('audit-btn')?.setAttribute('aria-expanded', String(open));
  if (open) document.getElementById('audit-title')?.focus();
  else document.getElementById('audit-btn')?.focus();
}

// ---- 그리기 ----

function render(): void {
  const role = state.role;
  el('brand').innerHTML = brandHtml(role);
  const focusedKey = document.activeElement instanceof HTMLElement ? document.activeElement.closest<HTMLElement>('#nav a')?.dataset['key'] : undefined;
  el('nav').innerHTML = navHtml(role, state.data, route.key);
  if (focusedKey) document.querySelector<HTMLElement>(`#nav a[data-key="${focusedKey}"]`)?.focus();
  el('signed').innerHTML = signedInHtml(role);
  el('console-tag').innerHTML = consoleTagHtml(role);
  const crumb = el('crumb');
  const text = crumbText(route, state.data);
  crumb.textContent = text;
  crumb.title = text;
  const roleSel = el('role');
  if (roleSel instanceof HTMLSelectElement) roleSel.value = role;
  const slot = el('audit-slot');
  if (isLpRole(role)) slot.innerHTML = '';
  else if (!document.getElementById('audit-btn')) slot.innerHTML = auditButtonHtml(role, auditOpen);
  else document.getElementById('audit-btn')?.setAttribute('aria-expanded', String(auditOpen));
  renderPanel();
  renderView();
}

function renderView(): void {
  const v = el('view');
  const def = VIEWS[route.key];
  if (route.notFound && isDetailKey(route.key)) v.innerHTML = notFoundHtml(route.key, route.id ?? '');
  else if (def) v.innerHTML = def.render(ctx());
  else v.innerHTML = placeholderHtml(route.key, route.tab);
}

function refreshResults(): void {
  const box = el('view').querySelector<HTMLElement>('[data-results]');
  const def = VIEWS[route.key];
  if (box && def?.results) box.innerHTML = def.results(ctx());
}

// ---- 조작 ----

function setRole(role: RoleKey): void {
  closeModalInternal(false);
  state.role = role;
  const next = resolve(location.hash);
  const moved = !sameScreen(next, route);
  writeHash(next.hash, false);
  if (moved) ui = {};
  route = next;
  render();
  if (moved) window.scrollTo(0, 0);
}

function setTab(name: string): void {
  const next = resolve(formatHash(route.key, route.id, name));
  writeHash(next.hash, false);
  route = next;
  renderView();
  el('view').querySelector<HTMLElement>(`[data-tab="${CSS.escape(name)}"]`)?.focus();
}

function onLocation(): void {
  if (location.hash === currentHash) return;
  const next = resolve(location.hash);
  closeModalInternal(false);
  const moved = !sameScreen(next, route);
  if (moved) ui = {};
  writeHash(next.hash, false);
  route = next;
  render();
  if (moved) window.scrollTo(0, 0);
}

function runOn(target: HTMLInputElement | HTMLSelectElement): void {
  const name = target.dataset['on'];
  if (name === undefined) return;
  const fn = ACTIONS.get(name);
  if (!fn) throw new Error(`등록되지 않은 동작 ${name}`);
  fn(target.value, target);
}

function onClick(e: MouseEvent): void {
  const t = e.target instanceof Element ? e.target : null;
  if (!t) return;
  const modalBtn = t.closest<HTMLButtonElement>('[data-modal]');
  if (modalBtn) {
    const kind = modalBtn.dataset['modal'];
    if (kind === 'apply') applyReason(modalBtn);
    else closeModalInternal(true);
    return;
  }
  const link = t.closest<HTMLAnchorElement>('#nav a[data-key]');
  if (link) {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    const key = link.dataset['key'] ?? '';
    if (!isScreenKey(key)) return;
    if (key === route.key && route.id === undefined) {
      // 같은 메뉴를 다시 누름: 주소와 이력은 그대로 두고 화면을 다시 연다(R7, R21, AC50, AC64).
      closeModalInternal(false);
      ui = {};
      render();
      window.scrollTo(0, 0);
    } else navigate(key);
    return;
  }
  const navBtn = t.closest<HTMLElement>('[data-nav]');
  if (navBtn) {
    const key = navBtn.dataset['nav'] ?? '';
    if (isScreenKey(key)) navigate(key);
    return;
  }
  const tab = t.closest<HTMLElement>('#view [data-tab]');
  if (tab) {
    setTab(tab.dataset['tab'] ?? '');
    return;
  }
  if (t.closest('#audit-btn')) {
    setAuditOpen(!auditOpen);
    return;
  }
  if (t.closest('[data-audit="close"]')) {
    setAuditOpen(false);
    return;
  }
  const act = t.closest<HTMLElement>('[data-action]');
  // 동작이 붙은 요소(예: 표의 행) 안의 링크는 링크로만 처리한다. 브라우저가 주소를 옮기고 onLocation이 화면을 연다(APR-001 R8, Q6).
  const anchor = t.closest<HTMLAnchorElement>('a[href]');
  if (act && anchor && act !== anchor && act.contains(anchor)) return;
  if (act && !(act instanceof HTMLButtonElement && act.disabled)) {
    const name = act.dataset['action'] ?? '';
    const fn = ACTIONS.get(name);
    if (!fn) throw new Error(`등록되지 않은 동작 ${name}`);
    fn(act.dataset['value'] ?? '', act);
  }
}

function onChange(e: Event): void {
  const t = e.target;
  // 필터 묶음 안의 체크박스(EARN-001 Status): 처리를 실행하고 결과 영역만 다시 그린다(AC35).
  if (t instanceof HTMLInputElement && t.type === 'checkbox' && t.closest('[data-filters]')) {
    runOn(t);
    refreshResults();
    return;
  }
  if (t instanceof HTMLInputElement && t.id === RC_IDS.feeTo && t.closest('#modal-root')) {
    onRcFeeToChange(t);
    return;
  }
  if (!(t instanceof HTMLSelectElement)) return;
  if (t.id === RC_IDS.collat && t.closest('#modal-root')) {
    onRcCollat(t.value);
    return;
  }
  if (t.id === CA_IDS.type && t.closest('#modal-root')) {
    onCaType(t.value);
    return;
  }
  if (t.id === RG_IDS.kind && t.closest('#modal-root')) {
    onRgKind(t.value);
    return;
  }
  if (t.id === RL_IDS.inst && t.closest('#modal-root')) {
    onRlInst(t.value);
    return;
  }
  if (t.id === 'role') {
    if (isRoleKey(t.value)) setRole(t.value);
    return;
  }
  if (t.closest('[data-filters]')) {
    runOn(t);
    refreshResults();
    return;
  }
  const id = t.id;
  const value = t.value;
  const inView = t.closest('#view') !== null;
  runOn(t);
  render();
  if (inView && id) {
    const again = document.getElementById(id);
    if (again instanceof HTMLSelectElement) {
      if (Array.from(again.options).some((o) => o.value === value)) again.value = value;
      again.focus();
    }
  }
}

function onInput(e: Event): void {
  const t = e.target;
  if (t instanceof HTMLInputElement && t.id === RV_IDS.addr && t.closest('#modal-root')) {
    onRvAddrInput();
    return;
  }
  if (t instanceof HTMLInputElement && t.closest('#modal-root') && (t.id === RG_IDS.addr || t.id === RG_IDS.name)) {
    // 주소 칸은 값이 바뀌는 즉시 읽기 결과를 지운다(AC18). 이름 칸은 IME 조합 중에는 판정하지 않는다(AC34).
    if (t.id === RG_IDS.addr) onRgAddrInput();
    else if (!((e instanceof InputEvent && e.isComposing) || composing.has(t))) renderRgFoot();
    return;
  }
  if (t instanceof HTMLInputElement && t.id === RL_IDS.show && t.closest('#modal-root')) {
    // 표시 이름은 입력할 때마다 판정하고 IME 조합 중에는 조합이 끝난 뒤 판정한다(LPS-002 R6, AC30).
    if (!((e instanceof InputEvent && e.isComposing) || composing.has(t))) renderRlFoot();
    return;
  }
  if (t instanceof HTMLInputElement && RC_INPUTS.has(t.id) && t.closest('#modal-root')) {
    // 입력할 때마다 검사 배너와 Submit 상태만 다시 정한다. IME 조합 중에는 조합이 끝난 뒤 정한다(LST-002 AC12, AC45, AC46).
    if (!((e instanceof InputEvent && e.isComposing) || composing.has(t))) renderRcCheck();
    return;
  }
  if (!(t instanceof HTMLInputElement) || t.type === 'checkbox' || !t.closest('[data-filters]')) return;
  if ((e instanceof InputEvent && e.isComposing) || composing.has(t)) return;
  deliverText(t);
}

function deliverText(t: HTMLInputElement): void {
  if (delivered.get(t) === t.value) return;
  delivered.set(t, t.value);
  runOn(t);
  refreshResults();
}

function onCompositionStart(e: Event): void {
  if (e.target) composing.add(e.target);
}

function onCompositionEnd(e: Event): void {
  const t = e.target;
  if (!t) return;
  composing.delete(t);
  if (t instanceof HTMLInputElement && t.id === RG_IDS.name && t.closest('#modal-root')) {
    renderRgFoot();
    return;
  }
  if (t instanceof HTMLInputElement && t.id === RL_IDS.show && t.closest('#modal-root')) {
    renderRlFoot();
    return;
  }
  if (t instanceof HTMLInputElement && RC_INPUTS.has(t.id) && t.closest('#modal-root')) {
    renderRcCheck();
    return;
  }
  if (t instanceof HTMLInputElement && t.closest('[data-filters]')) deliverText(t);
}

function onKeydown(e: KeyboardEvent): void {
  if (e.key === 'Escape') {
    if (modal) {
      e.preventDefault();
      closeModalInternal(true);
    } else if (auditOpen && !isLpRole(state.role)) {
      e.preventDefault();
      setAuditOpen(false);
    }
    return;
  }
  if (!modal) return;
  if (e.key === 'Tab') trapTab(e);
  else if (e.key === 'Enter' && e.target instanceof HTMLInputElement) e.preventDefault();
}

function onFocusIn(e: FocusEvent): void {
  const m = modalEl();
  if (!m || !(e.target instanceof Node) || m.contains(e.target)) return;
  m.querySelector<HTMLElement>(FOCUSABLE)?.focus();
}

function init(): void {
  // 뒤로 가기로 돌아온 화면도 맨 위에서 시작하게 브라우저의 스크롤 되살리기를 끈다(R22, AC132).
  history.scrollRestoration = 'manual';
  el('role').innerHTML = roleOptions(state.role);
  route = resolve(location.hash);
  writeHash(route.hash, false);
  render();
  document.addEventListener('click', onClick);
  document.addEventListener('change', onChange);
  document.addEventListener('input', onInput);
  document.addEventListener('compositionstart', onCompositionStart);
  document.addEventListener('compositionend', onCompositionEnd);
  document.addEventListener('keydown', onKeydown);
  document.addEventListener('focusin', onFocusIn);
  window.addEventListener('hashchange', onLocation);
  window.addEventListener('popstate', onLocation);
  window.addEventListener('scroll', placePanel, { passive: true });
  window.addEventListener('resize', placePanel);
}

// DASH-001: Dashboard 화면.
registerView('dashboard', { render: (c) => dashboardHtml(c.data) });

// APR-001: Approvals › Lending 요청 목록. 필터 값은 화면 조작 상태(ui)에 두어 메뉴를 누르면 In Review로 돌아간다(R2).
registerAction(APR_FILTER_ACTION, (value) => {
  ui['apf'] = filterValue(value);
});
registerAction(APR_OPEN_ACTION, (id) => {
  navigate('review', id);
});
registerView('approvals', {
  tabs: APR_TABS,
  render: (c) => approvalsHtml({ requests: c.data.requests, role: c.role, filter: filterValue(c.ui['apf']) }),
});

// APR-002: Approvals › Request 검토 · 승인 · 반려. 체크 상태는 요청 id별로 메모리에 두어 다른 화면이나 다른 요청을 다녀와도
// 그대로 남고(AC21), 새로 고치면 처음 상태로 돌아간다(AC52). 메뉴 이동으로 비우는 화면 조작 상태(ui)에는 두지 않는다.
const reviewChecks: Record<string, boolean[]> = {};
/** 반려 모달이 열려 있는 요청. 모달이 닫히면 제출을 받지 않는다. */
let rejectId: string | null = null;
function reviewReq(): RvRequest | undefined {
  return state.data.requests.find((r) => r.id === route.id);
}
/** 처리 뒤 다시 그린 화면의 포커스. 처리가 끝났으면 [← Approvals](AC53), 아니면 `prefer` 버튼이 활성일 때 그 버튼, 아니면 [← Approvals]. */
function focusAfterReview(prefer?: string): void {
  const p = prefer ? document.getElementById(prefer) : null;
  if (p instanceof HTMLButtonElement && !p.disabled) {
    p.focus();
    return;
  }
  document.getElementById(REVIEW_IDS.back)?.focus();
}
registerAction(REVIEW_ACTIONS.back, () => navigate('approvals'));
registerAction(REVIEW_ACTIONS.check, (value, target) => {
  const r = reviewReq();
  if (!r || !(target instanceof HTMLInputElement)) return;
  const list = checksOf(reviewChecks, r);
  list[Number(value)] = target.checked;
  reviewChecks[r.id] = list;
  const id = target.id;
  render();
  document.getElementById(id)?.focus();
});
registerAction(REVIEW_ACTIONS.approve, (_value, target) => {
  const r = reviewReq();
  if (!r) return;
  // 첫 누름에서 버튼을 비활성으로 둔다(AC47).
  if (target instanceof HTMLButtonElement) target.disabled = true;
  const res = approveRequest(state, r.id, checksOf(reviewChecks, r), Date.now());
  toast(res.kind === 'ok' ? approvedToast(r.id) : res.kind === 'autofail' ? AUTO_FAIL_TOAST : STALE_TOAST);
  render();
  focusAfterReview(res.kind === 'ok' ? undefined : REVIEW_IDS.approve);
});
registerAction(REVIEW_ACTIONS.reject, () => {
  const r = reviewReq();
  if (!r) return;
  rejectId = r.id;
  openModal(rejectTitle(r.id), rejectBody());
});
registerAction(REVIEW_ACTIONS.rejectSubmit, (_value, target) => {
  const id = rejectId;
  if (!modal || id === null) return;
  const box = document.getElementById(REVIEW_IDS.reason);
  if (!(box instanceof HTMLTextAreaElement)) return;
  // 누르는 순간의 입력 값으로 판정한다(AC39).
  const res = rejectRequest(state, id, box.value, Date.now());
  if (res.kind === 'short') {
    toast(SHORT_REASON_TOAST);
    box.focus();
    return;
  }
  if (target instanceof HTMLButtonElement) target.disabled = true;
  rejectId = null;
  closeModalInternal(false);
  toast(res.kind === 'ok' ? rejectedToast(id) : STALE_TOAST);
  render();
  focusAfterReview(res.kind === 'ok' ? undefined : REVIEW_IDS.reject);
});
registerView('review', {
  render: (c) => {
    const r = c.data.requests.find((x) => x.id === c.id);
    if (!r) return notFoundHtml('review', c.id ?? '');
    return reviewHtml({ req: r, role: c.role, checks: checksOf(reviewChecks, r), data: c.data });
  },
});

// EARN-001: Earn › Vault List. 필터 값은 화면 조작 상태(ui)의 `earn`에 두어 메뉴 이동·뒤로 가기·새로 고침이면 처음 상태로 돌아간다(AC34).
let earnCsvBusy = false;
function earnInput(c: ViewContext): EarnInput {
  return { vaults: c.data.vaults, requests: c.data.requests, filter: filterFromUi(c.ui['earn']), csvBusy: earnCsvBusy };
}
function setEarnFilter(patch: Partial<EarnFilter>): void {
  ui['earn'] = { ...filterFromUi(ui['earn']), ...patch };
}
registerAction(EARN_ACTIONS.q, (value) => setEarnFilter({ q: value }));
registerAction(EARN_ACTIONS.cur, (value) => setEarnFilter({ cur: value }));
registerAction(EARN_ACTIONS.ex, (value) => setEarnFilter({ ex: value }));
registerAction(EARN_ACTIONS.st, (value, target) => {
  const on = target instanceof HTMLInputElement && target.checked;
  setEarnFilter({ st: toggleStatus(filterFromUi(ui['earn']).st, value, on) });
});
registerAction(EARN_ACTIONS.open, (id) => navigate('vault', id));
// Export CSV: 알림만 보이고 파일은 만들지 않는다(AC26). 알림이 보이는 동안(3200ms) 버튼을 막는다(AC38, AC39).
registerAction(EARN_ACTIONS.csv, (_value, target) => {
  if (earnCsvBusy) return;
  earnCsvBusy = true;
  if (target instanceof HTMLButtonElement) target.disabled = true;
  toast(EARN_CSV_TOAST);
  setTimeout(() => {
    earnCsvBusy = false;
    const btn = document.getElementById(EARN_IDS.csv);
    if (btn instanceof HTMLButtonElement) btn.disabled = false;
  }, 3200);
});
// EARN-003: [+ Register vault] → Register vault 모달(R14, AC38). 읽기 결과와 입력 칸 값은 모달이 열린 동안만 메모리에 둔다(R13).
// 주소 칸은 열 때 한 번만 그리고, 읽기 · 주소 수정 때는 결과 영역과 버튼 줄만 다시 그린다(AC27, AC40).
interface RvState {
  read: RvRead;
  fields: RvFields;
}
let rv: RvState | null = null;

/** Register vault 모달이 지금 열려 있는지. 다른 모달로 바뀌었거나 닫혔으면 rv를 비운다. */
function rvOpen(): RvState | null {
  if (rv && (!modal || !document.getElementById(RV_IDS.addr))) rv = null;
  return rv;
}

/** 지금 화면의 입력 칸 값을 기억한다(AC28). 칸이 없으면 기억한 값을 그대로 둔다. */
function captureRvFields(s: RvState): void {
  const name = document.getElementById(RV_IDS.name);
  const min = document.getElementById(RV_IDS.min);
  const expose = document.getElementById(RV_IDS.expose);
  if (name instanceof HTMLInputElement) s.fields.name = name.value;
  if (min instanceof HTMLInputElement) s.fields.min = min.value;
  if (expose instanceof HTMLSelectElement) s.fields.expose = expose.value;
}

/** 결과 영역과 버튼 줄을 다시 그리고 포커스를 직전 컨트롤(같은 id)에 둔다. 없거나 비활성이면 주소 칸(AC40). */
function renderRv(s: RvState): void {
  const active = document.activeElement;
  const focusId = active instanceof HTMLElement ? active.id : '';
  el(RV_IDS.result).innerHTML = rvResultHtml({ read: s.read, fields: s.fields, gates: state.data.gates });
  el(RV_IDS.foot).innerHTML = rvFootHtml(s.read);
  const again = focusId ? document.getElementById(focusId) : null;
  const usable = again && !(again instanceof HTMLButtonElement && again.disabled) && modalEl()?.contains(again);
  (usable ? again : document.getElementById(RV_IDS.addr))?.focus();
}

/** 주소 칸을 고치면 읽기 결과(성공, 실패)를 바로 지우고 제출을 비활성으로 둔다(AC27). */
function onRvAddrInput(): void {
  const s = rvOpen();
  if (!s || s.read === null) return;
  captureRvFields(s);
  s.read = null;
  renderRv(s);
}

registerAction(EARN_ACTIONS.register, () => {
  rv = { read: null, fields: { name: '', min: plainNumber(state.data.globals.minLend), expose: 'On' } };
  openModal(RV_TEXT.title, rvBody({ addr: '', read: null, fields: rv.fields, gates: state.data.gates }));
});
registerAction(RV_ACTIONS.read, () => {
  const s = rvOpen();
  const box = document.getElementById(RV_IDS.addr);
  if (!s || !(box instanceof HTMLInputElement)) return;
  captureRvFields(s);
  const r = readChain(box.value, CHAIN);
  if (r.kind === 'ok') {
    box.value = r.key;
    s.read = { key: r.key, entry: r.entry };
  } else {
    box.value = r.addr;
    s.read = 'none';
  }
  renderRv(s);
});
registerAction(RV_ACTIONS.submit, () => {
  const s = rvOpen();
  if (!s || s.read === null || s.read === 'none') return;
  captureRvFields(s);
  const r = buildRegister(s.read.key, s.read.entry, s.fields.name, s.fields.min, s.fields.expose);
  if (r.kind === 'invalid') {
    // 거절 토스트 뒤에도 포커스는 [Submit for approval]에 그대로 둔다(AC40).
    toast(r.message);
    return;
  }
  rv = null;
  newReq(r.type, r.target, r.summary, r.payload);
  render();
  closeModalInternal(true);
});
registerView('earn', {
  render: (c) => earnHtml(earnInput(c)),
  results: (c) => earnResultsHtml(earnInput(c)),
});

// EARN-004: Earn › Vault Detail. Depositors 필터 값은 화면 조작 상태(ui)의 `vaultDep`에 두어 메뉴를 누르면 처음 상태로 돌아간다(AC43).
const VAULT_UI = 'vaultDep';
function vaultInput(c: ViewContext): VaultViewInput {
  return {
    id: c.id ?? '',
    vaults: c.data.vaults,
    depositors: c.data.depositors,
    gates: c.data.gates,
    requests: c.data.requests,
    tab: c.tab ?? (VAULT_TABS[0] as string),
    filter: depositorFilterFromUi(c.ui[VAULT_UI]),
  };
}
/** Edit vault 모달이 열려 있는 볼트. 모달이 닫히면 제출을 받지 않는다(AC39). */
let vaultEditId: string | null = null;

/** Edit vault 모달을 닫은 뒤 다시 그린 화면의 포커스(AC51): Edit 버튼 → 제목 H1(tabindex="-1") → not found 안내의 "← Vaults" 버튼. */
function focusAfterVaultEdit(): void {
  const edit = document.getElementById(VAULT_IDS.edit);
  if (edit instanceof HTMLButtonElement && !edit.disabled) {
    edit.focus();
    return;
  }
  const h1 = el('view').querySelector<HTMLElement>('.page-head h1');
  if (h1) {
    h1.setAttribute('tabindex', '-1');
    h1.focus();
    return;
  }
  el('view').querySelector<HTMLElement>('.notfound button')?.focus();
}

registerAction(VAULT_ACTIONS.back, () => navigate('earn'));
registerAction(VAULT_ACTIONS.csv, () => toast(VAULT_TEXT.csvToast));
registerAction(VAULT_ACTIONS.q, (value) => {
  ui[VAULT_UI] = { ...depositorFilterFromUi(ui[VAULT_UI]), q: value };
});
registerAction(VAULT_ACTIONS.hold, (value) => {
  ui[VAULT_UI] = { ...depositorFilterFromUi(ui[VAULT_UI]), hold: value };
});
registerAction(VAULT_ACTIONS.edit, () => {
  const id = route.id ?? '';
  const v = state.data.vaults.find((x) => x.id === id);
  // 화면을 그린 뒤 데이터가 바뀌어 볼트가 없거나 잠겼으면 모달을 열지 않고 다시 그린다.
  if (!v || pendingFor(state.data.requests, id)) {
    render();
    return;
  }
  vaultEditId = id;
  openModal(VAULT_TEXT.editTitle, vaultEditBody(v));
});
registerAction(VAULT_ACTIONS.submit, () => {
  const id = vaultEditId;
  if (!modal || id === null) return;
  const name = document.getElementById(VAULT_IDS.name);
  const min = document.getElementById(VAULT_IDS.min);
  if (!(name instanceof HTMLInputElement) || !(min instanceof HTMLInputElement)) return;
  const r = submitVaultEdit(state, id, name.value, min.value);
  if (r.kind === 'invalid') {
    toast(r.field === 'en' ? VAULT_TEXT.required : VAULT_TEXT.amount);
    document.getElementById(r.field)?.focus();
    return;
  }
  vaultEditId = null;
  closeModalInternal(false);
  if (r.kind === 'created') {
    audit(requestCreatedAction(r.type), r.target, r.summary);
    toast(requestCreatedToast(r.id));
  } else toast(VAULT_TEXT.stale);
  render();
  focusAfterVaultEdit();
});
// EARN-002: Vault 토글. 목록 스위치와 상세 버튼이 같은 조작을 연다(R1). 끄기는 사유 모달 → 즉시 반영(R3, R4),
// 켜기는 요청 모달 → `toggle_on` 요청(R5, R6). 실행 순간 다시 확인해 어긋나면 거절한다(R9). 결과는 메모리에만 둔다(R14).
/** 켜기 모달이 열려 있는 볼트와 토글 종류. */
let toggleOn: { id: string; kind: ToggleKind } | null = null;

/** 모달을 연 토글·버튼이 비활성이거나 없을 때 포커스 둘 곳(AC37): 목록은 같은 행의 볼트 id 링크, 상세는 Export CSV. */
function toggleFallback(vaultId: string, inList: boolean): () => HTMLElement | null {
  if (!inList) return () => document.getElementById(VAULT_IDS.csv);
  return () => el('view').querySelector<HTMLElement>(`tr[data-value="${CSS.escape(vaultId)}"] td.c-vault a`);
}

function openToggle(vaultId: string, kind: ToggleKind, opener: HTMLElement, inList: boolean): void {
  const fallback = toggleFallback(vaultId, inList);
  const v = toggleTarget(state, vaultId);
  // 화면을 그린 뒤 데이터가 바뀌어 볼트가 없거나 잠겼으면 모달을 열지 않고 다시 그린다(R8).
  if (!v) {
    const openerId = opener.id;
    render();
    const again = document.getElementById(openerId);
    if (again instanceof HTMLButtonElement && !again.disabled) again.focus();
    else fallback()?.focus();
    return;
  }
  opener.focus();
  if (toggleValue(v, kind)) {
    showModal(offTitle(kind), offModalBody(kind, v.name), {
      fallback,
      onApply: (reason) => {
        const r = applyToggleOff(state, vaultId, kind, reason, Date.now());
        toast(r.kind === 'applied' ? r.toast : TOGGLE_TEXT.stale);
        render();
      },
    });
    return;
  }
  toggleOn = { id: vaultId, kind };
  showModal(onTitle(kind), onModalBody(), { fallback });
}

registerAction(TOGGLE_ACTIONS.listVdep, (id, target) => openToggle(id, 'vdep', target, true));
registerAction(TOGGLE_ACTIONS.listVexp, (id, target) => openToggle(id, 'vexp', target, true));
registerAction(TOGGLE_ACTIONS.detailVdep, (_value, target) => openToggle(route.id ?? '', 'vdep', target, false));
registerAction(TOGGLE_ACTIONS.detailVexp, (_value, target) => openToggle(route.id ?? '', 'vexp', target, false));
registerAction(TOGGLE_ACTIONS.submit, (_value, target) => {
  const c = toggleOn;
  const box = document.getElementById(TOGGLE_IDS.reason);
  if (!modal || c === null || !(box instanceof HTMLTextAreaElement)) return;
  // 누르는 순간의 값으로 동시 변경 → 입력 순서로 판정한다(R9, AC40).
  const r = submitToggleOn(state, c.id, c.kind, box.value, Date.now());
  if (r.kind === 'invalid') {
    toast(TOGGLE_TEXT.empty);
    box.focus();
    return;
  }
  // 첫 누름에서 버튼을 비활성으로 두고 모달을 닫는다(AC39).
  if (target instanceof HTMLButtonElement) target.disabled = true;
  toggleOn = null;
  toast(r.kind === 'created' ? requestCreatedToast(r.id) : TOGGLE_TEXT.stale);
  render();
  closeModalInternal(true);
});

registerView('vault', {
  tabs: VAULT_TABS,
  render: (c) => vaultHtml(vaultInput(c)),
  results: (c) => vaultResultsHtml(vaultInput(c)),
});

// BRW-001: Borrow › Position List — All 뷰. 필터 값은 화면 조작 상태(ui)의 `brw`에 두어 메뉴를 누르면 처음 상태로 돌아간다(AC38).
const BRW_UI = 'brw';
function setBrwFilter(patch: Partial<BrwFilter>): void {
  ui[BRW_UI] = brwPatchFilter(ui[BRW_UI], patch, state.data.markets);
}
registerAction(BRW_ACTIONS.q, (value) => setBrwFilter({ q: value }));
registerAction(BRW_ACTIONS.inv, (value) => setBrwFilter({ inv: value }));
registerAction(BRW_ACTIONS.mk, (value) => setBrwFilter({ mk: value }));
registerAction(BRW_ACTIONS.gr, (value) => setBrwFilter({ gr: value }));
registerAction(BRW_ACTIONS.st, (value) => setBrwFilter({ st: value }));
// 요약 카드: Grade 선택 상자 값만 바꾸고 결과 영역만 다시 그린다. 카드 버튼의 포커스는 그대로 남는다(AC10, AC40).
registerAction(BRW_ACTIONS.card, (grade) => {
  setBrwFilter({ gr: grade });
  const sel = document.getElementById(BRW_IDS.gr);
  if (sel instanceof HTMLSelectElement) sel.value = grade;
  refreshResults();
});
registerAction(BRW_ACTIONS.open, (id) => navigate('position', id));
// Export CSV: 누를 때마다 토스트만 보이고 파일은 만들지 않는다(AC33, AC44).
registerAction(BRW_ACTIONS.csv, () => toast(BRW_CSV_TOAST));
// BRW-002 AC48: 누르는 순간 조건이 맞지 않아 다시 그린 뒤 포커스. 같은 id 버튼 → 그 행의 Position 링크 → 옮기지 않음.
function focusAfterResendStale(id: string): void {
  const view = el('view');
  const btn = document.getElementById(resendButtonId(id));
  if (btn && view.contains(btn)) {
    btn.focus();
    return;
  }
  view.querySelector<HTMLElement>(`tr[data-value="${CSS.escape(id)}"] td.c-pos a`)?.focus();
}
// BRW-002: Maturity 뷰의 [Resend notice]. 사유 입력 모달(FND-001)을 열고, 확인하면 실행 순간 다시 판정해 기록한다(R8~R10, AC40).
registerAction(BRW_ACTIONS.resend, (id) => {
  const p = state.data.positions.find((x) => x.id === id);
  // 그린 뒤 데이터가 바뀌어 표시 조건이 맞지 않으면 모달을 열지 않고 다시 그린다.
  if (!p || !canResend(p, state.data)) {
    render();
    focusAfterResendStale(id);
    return;
  }
  reasonModal(MAT_TEXT.modalTitle, resendDesc(p), (reason) => {
    const r = applyResend(state, id, reason, Date.now());
    toast(r.ok ? MAT_TEXT.done : MAT_TEXT.stale);
    render();
  });
});
registerView('borrow', {
  tabs: BRW_TABS,
  render: (c) => borrowHtml({ data: c.data, tab: c.tab ?? (BRW_TABS[0] as string), filter: brwFilterFromUi(c.ui[BRW_UI]) }),
  results: (c) => borrowResultsHtml({ data: c.data, filter: brwFilterFromUi(c.ui[BRW_UI]) }),
});

// BRW-004: Borrow › Position Detail. 탭 값은 주소에 두고 바꿀 때는 replace로 쓴다(AC50, FND-001 setTab).
/** 다시 그린 뒤 포커스(AC54, AC59): [Resend notice] → ← Positions → not found면 옮기지 않음. */
function focusAfterPosResend(): void {
  const view = el('view');
  const target = [POS_IDS.resend, POS_IDS.back].map((id) => document.getElementById(id)).find((x) => x && view.contains(x));
  target?.focus();
}
registerAction(POS_ACTIONS.back, () => navigate('borrow'));
registerAction(POS_ACTIONS.resend, () => {
  const id = route.id ?? '';
  const p = state.data.positions.find((x) => x.id === id);
  // 누르는 순간 대상과 표시 조건을 다시 판정한다. 어긋나면 모달 없이 다시 그린다(AC58).
  if (!p || !canResend(p, state.data)) {
    render();
    focusAfterPosResend();
    return;
  }
  reasonModal(POS_TEXT.modalTitle, resendDesc(p), (reason) => {
    // 실행 순간 다시 판정하고 맞으면 notice · posEvents · 감사 기록을 모두 바꾼다(AC33~AC36, AC43, AC57).
    const r = applyResend(state, id, reason, Date.now());
    toast(r.ok ? POS_TEXT.done : POS_TEXT.stale);
    render();
    // 공통 모달은 onApply 뒤에 닫히며 연 버튼으로 포커스를 돌린다. 그 뒤에 대체 위치를 정한다.
    queueMicrotask(focusAfterPosResend);
  });
});
registerView('position', {
  tabs: POS_TABS,
  render: (c) => positionHtml({ data: c.data, id: c.id ?? '', tab: c.tab ?? (POS_TABS[0] as string) }),
});

// MKT-001: Markets › Market List. 필터 값은 화면 조작 상태(ui)의 `mkt`에 두어 탭을 오가는 동안만 유지하고,
// 메뉴 · 다른 화면 · 뒤로 가기 · 새로 고침이면 처음 상태로 돌아간다(R11, AC21, AC42).
// [+ Register market]에는 동작을 달지 않는다(AC2). 모달 연결은 MKT-003이 한다.
const MKT_UI = 'mkt';
function setMktFilter(patch: Partial<MktFilter>): void {
  ui[MKT_UI] = { ...mktFilterFromUi(ui[MKT_UI]), ...patch };
}
registerAction(MKT_ACTIONS.q, (value) => setMktFilter({ q: value }));
registerAction(MKT_ACTIONS.col, (value) => setMktFilter({ col: value }));
registerAction(MKT_ACTIONS.st, (value) => setMktFilter({ st: value }));
registerAction(MKT_ACTIONS.ex, (value) => setMktFilter({ ex: value }));
registerAction(MKT_ACTIONS.bl, (value) => setMktFilter({ bl: value }));
registerAction(MKT_ACTIONS.open, (id) => navigate('market', id));
// MKT-004: Gates 탭. 선택 게이트 id는 화면 조작 상태(ui)의 `gate`에 두고 주소에 담지 않는다. 메뉴를 누르거나 새로 고치면
// Registered인 첫 게이트로 돌아간다(R9, AC37). 행이나 Gate 칸 링크를 누르면 선택을 바꾸고 다시 그린다(AC20, AC40).
// 링크로 선택했으면 다시 그린 뒤 그 링크에 포커스를 둔다(AC40). [+ Register gate]에는 동작을 달지 않는다(MKT-006). 나머지 세 버튼은 아래 MKT-005 절이 받는다.
const GATE_UI = 'gate';
registerAction(GATE_ACTIONS.select, (id, target) => {
  const fromLink = target.tagName === 'A';
  ui[GATE_UI] = id;
  render();
  if (fromLink) document.getElementById(gateSelectId(id))?.focus();
});
// Gate 칸 링크는 href가 없어 Enter를 누르면 click을 직접 일으킨다(AC40).
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || e.defaultPrevented || modal) return;
  const t = e.target;
  if (!(t instanceof HTMLAnchorElement) || t.hasAttribute('href') || t.dataset['action'] !== GATE_ACTIONS.select) return;
  e.preventDefault();
  t.click();
});
// MKT-005: Gates 조작. MKT-004의 [Retry sync] · [+ Add liquidator] · [Remove] 버튼은 `data-action` 없이 고정 id만 가지므로
// 이 절에서 id로 누름을 받는다. [Remove] id `liq-remove-<n>`의 n은 `liqs`의 순번(1부터)이다(MKT-004 AC35).
/** Add liquidator 모달이 열린 게이트(명단 카드가 열린 게이트, AC17)와 고른 기관 순번. */
let liqAdd: { gate: { id: string; name: string }; idx: number } | null = null;
/** Remove liquidator 모달의 대상(청산자 주소와 그 행의 게이트, AC45). */
let liqRm: RemoveTarget | null = null;

function openGate(): ReturnType<typeof selectedGate> {
  return selectedGate(state.data.gates, gateSelFromUi(ui[GATE_UI]));
}

function onRetrySync(): void {
  const g = openGate();
  if (!g || !isAutoGate(g)) return;
  const r = retrySync(state, g.id, Date.now());
  if (!r) return;
  toast(r.toast);
  render();
  const again = document.getElementById(GATE_IDS.retry);
  (again instanceof HTMLButtonElement && !again.disabled ? again : document.getElementById(gateSelectId(g.id)))?.focus();
}

function onAddLiq(): void {
  const g = openGate();
  if (!g || g.kind !== 'Liquidator' || g.st !== 'Registered') return;
  liqAdd = { gate: { id: g.id, name: g.name }, idx: 0 };
  openModal(GATE_MODAL_TEXT.addTitle, addLiqBody(LIQ_INST, 0));
}

function onRemoveLiq(n: number): void {
  const l = state.data.liqs[n - 1];
  const g = openGate();
  if (!l || !g) return;
  if (!canRemoveLiq(state.data.liqs)) {
    toast(GATE_ACT_TEXT.lastOne);
    return;
  }
  liqRm = { addr: l.addr, gate: liqGate(l) };
  showModal(removeLiqTitle(g.name), removeLiqBody(), { fallback: () => document.getElementById(GATE_IDS.addLiq) });
}

document.addEventListener('click', (e) => {
  const t = e.target instanceof Element ? e.target : null;
  const btn = t?.closest<HTMLButtonElement>('#view .gate-members button[id]');
  if (!btn || btn.disabled) return;
  if (btn.id === GATE_IDS.retry) onRetrySync();
  else if (btn.id === GATE_IDS.addLiq) onAddLiq();
  else {
    const m = /^liq-remove-(\d+)$/.exec(btn.id);
    if (m) onRemoveLiq(Number(m[1]));
  }
});

registerAction(GATE_ACT_ACTIONS.inst, (value) => {
  const idx = LIQ_INST.findIndex((x) => x.n === value);
  const kyb = document.getElementById(GATE_ACT_IDS.kyb);
  const it = LIQ_INST[idx];
  if (!liqAdd || !it || !(kyb instanceof HTMLInputElement)) return;
  liqAdd.idx = idx;
  kyb.value = it.kyb;
});
registerAction(GATE_ACT_ACTIONS.addSubmit, () => {
  const c = liqAdd;
  const addr = document.getElementById(GATE_ACT_IDS.addr);
  const letter = document.getElementById(GATE_ACT_IDS.letter);
  const it = c ? LIQ_INST[c.idx] : undefined;
  if (!modal || !c || !it || !(addr instanceof HTMLInputElement) || !(letter instanceof HTMLInputElement)) return;
  const r = submitAddLiq(state, c.gate, it, addr.value, letter.value, Date.now());
  if (r.kind !== 'created') {
    if (r.kind === 'invalid') toast(r.message);
    return;
  }
  liqAdd = null;
  toast(requestCreatedToast(r.id));
  render();
  closeModalInternal(true);
});
registerAction(GATE_ACT_ACTIONS.removeSubmit, () => {
  const c = liqRm;
  const box = document.getElementById(GATE_ACT_IDS.reason);
  if (!modal || !c || !(box instanceof HTMLTextAreaElement)) return;
  // 누르는 순간의 데이터로 동시 변경 → 입력 순서로 판정한다(AC40).
  const r = submitRemoveLiq(state, c, box.value, Date.now());
  if (r.kind === 'invalid') {
    toast(r.message);
    box.focus();
    return;
  }
  liqRm = null;
  toast(r.kind === 'created' ? requestCreatedToast(r.id) : GATE_ACT_TEXT.stale);
  render();
  closeModalInternal(true);
});
// MKT-006: [+ Register gate] → Register gate 모달. MKT-004의 버튼은 `data-action` 없이 고정 id만 가지므로 id로 누름을 받는다.
// 읽기 결과와 유형은 모달이 열린 동안만 메모리에 둔다(R13). 본문은 열 때 한 번 그리고, 유형 · 이름 · 주소 · 읽기가 바뀌면
// 이름 칸 값, Vault 안내, 버튼 줄만 바꾼다. 활성 판정은 입력할 때마다 하고 누르는 순간 한 번 더 한다(AC34).
interface RgState {
  kind: GateKind;
  read: GateRead | null;
}
let rg: RgState | null = null;

/** Register gate 모달이 지금 열려 있는지. 다른 모달로 바뀌었거나 닫혔으면 rg를 비운다. */
function rgOpen(): RgState | null {
  if (rg && (!modal || !document.getElementById(RG_IDS.kind))) rg = null;
  return rg;
}

function rgValue(id: string): string {
  const x = document.getElementById(id);
  return x instanceof HTMLInputElement ? x.value : '';
}

/** 버튼 줄(활성 여부와 사유 글자)을 지금 값으로 다시 그린다(AC40, AC47). 포커스가 버튼 줄에 있었으면 같은 id로 돌린다. */
function renderRgFoot(): void {
  const s = rgOpen();
  const foot = document.getElementById(RG_IDS.foot);
  if (!s || !foot) return;
  const active = document.activeElement;
  const focusId = active instanceof HTMLElement && foot.contains(active) ? active.id : '';
  foot.innerHTML = rgFootHtml(submitBlock(s.read, rgValue(RG_IDS.name), rgValue(RG_IDS.addr)));
  if (!focusId) return;
  const again = document.getElementById(focusId);
  (again instanceof HTMLButtonElement && !again.disabled ? again : document.getElementById(RG_IDS.addr))?.focus();
}

function onRgAddrInput(): void {
  const s = rgOpen();
  if (!s) return;
  s.read = null;
  renderRgFoot();
}

/** 유형 변경(R3, AC7, AC8, AC43, AC45, AC46): 읽기 결과를 지우고, 이름은 규칙대로, 주소 칸은 그대로 둔다. */
function onRgKind(value: string): void {
  const s = rgOpen();
  const name = document.getElementById(RG_IDS.name);
  if (!s || !isGateKind(value) || !(name instanceof HTMLInputElement)) return;
  const next = nameAfterKind(s.kind, value, name.value, state.data.gates);
  if (next !== name.value) name.value = next;
  s.kind = value;
  s.read = null;
  el(RG_IDS.vault).innerHTML = rgVaultHtml(value);
  renderRgFoot();
}

function onRegisterGate(): void {
  if (!canRegisterGate(state.role)) return;
  const kind: GateKind = 'Enter';
  const name = defaultGateName(kind, state.data.gates);
  rg = { kind, read: null };
  openModal(RG_TEXT.title, rgBody({ kind, name, addr: '', block: submitBlock(null, name, '') }));
  modalEl()?.querySelector<HTMLElement>('.mh [data-modal="close"]')?.setAttribute('id', RG_IDS.close);
}

document.addEventListener('click', (e) => {
  const t = e.target instanceof Element ? e.target : null;
  const btn = t?.closest<HTMLButtonElement>(`#view #${GATE_IDS.register}`);
  if (btn && !btn.disabled) onRegisterGate();
});

registerAction(RG_ACTIONS.read, () => {
  const s = rgOpen();
  const box = document.getElementById(RG_IDS.addr);
  if (!s || !(box instanceof HTMLInputElement)) return;
  const r = readGate(box.value, GATE_CAND);
  // 후보 주소로 바꾸는 것은 사용자의 고침이 아니다(AC18). 값만 바꾸고 input 이벤트는 일으키지 않는다.
  box.value = r.addr;
  s.read = r;
  renderRgFoot();
});
registerAction(RG_ACTIONS.submit, (_value, target) => {
  const s = rgOpen();
  const sel = document.getElementById(RG_IDS.kind);
  if (!s || !(sel instanceof HTMLSelectElement) || !isGateKind(sel.value)) return;
  // 누르는 순간의 값으로 다시 판정한다(AC34). 맞지 않으면 요청을 만들지 않고 버튼 줄만 다시 그린다.
  const r = submitGate(state, sel.value, rgValue(RG_IDS.name), rgValue(RG_IDS.addr), s.read, Date.now());
  if (r.kind !== 'created') {
    renderRgFoot();
    return;
  }
  // 첫 누름에서 버튼을 비활성으로 두고 모달을 닫는다(AC24).
  if (target instanceof HTMLButtonElement) target.disabled = true;
  rg = null;
  toast(requestCreatedToast(r.id));
  render();
  closeModalInternal(true);
});
registerView('markets', {
  tabs: MKT_TABS,
  render: (c) =>
    marketsHtml({ data: c.data, tab: c.tab ?? (MKT_TABS[0] as string), filter: mktFilterFromUi(c.ui[MKT_UI]), gate: gateSelFromUi(c.ui[GATE_UI]) }),
  results: (c) => marketsResultsHtml({ data: c.data, filter: mktFilterFromUi(c.ui[MKT_UI]) }),
});

// LST-001: Lending Settings 조회. [Request change], [+ Add collateral], [Remove]는 모달을 여는 연결만 두고 동작은 비워 둔다(AC2, AC7, AC13).
// LST-002가 LST_ACTIONS.request, LST-003이 LST_ACTIONS.addCollat · LST_ACTIONS.remove를 registerAction으로 다시 등록해 모달을 연다.
registerAction(LST_ACTIONS.request, (_value, target) => onRequestChange(target));
registerAction(LST_ACTIONS.addCollat, () => onAddCollat());
registerAction(LST_ACTIONS.remove, (a, target) => onRemoveCollat(a, target));
registerView('settings', { render: (c) => settingsHtml(c.data) });

// LPS-001: Liquidity Providers › LP List. [Revoke] → Revoke 모달 → `lp_revoke` 요청(R6~R8). 결과는 메모리에만 둔다(AC38).
// [+ Register LP]는 아무 일도 하지 않는다(AC28). LPS-002가 LPS_ACTIONS.register를 registerAction으로 다시 등록해 모달을 연다.
/** Revoke 모달이 열린 LP의 `inv`. */
let lpsRevoke: { inv: string } | null = null;

/** Revoke 모달이 지금 열려 있는지. 다른 모달로 바뀌었거나 닫혔으면 비운다. */
function lpsRevokeOpen(): { inv: string } | null {
  if (lpsRevoke && (!modal || !document.getElementById(LPS_IDS.reason))) lpsRevoke = null;
  return lpsRevoke;
}

/** 다시 그린 표에서 `inv`가 같은 행의 [Revoke]에 포커스, 없으면 document.body(AC42). */
function focusAfterRevoke(inv: string): void {
  const btn = Array.from(el('view').querySelectorAll<HTMLElement>(`[data-action="${LPS_ACTIONS.revoke}"]`)).find((b) => b.dataset['value'] === inv);
  if (btn) {
    btn.focus();
    return;
  }
  const a = document.activeElement;
  if (a instanceof HTMLElement && a !== document.body) a.blur();
}

registerAction(LPS_ACTIONS.csv, () => toast(LPS_TEXT.csvToast));
registerAction(LPS_ACTIONS.register, () => onRegisterLp());
registerAction(LPS_ACTIONS.revoke, (inv, target) => {
  const x = state.data.lpList.find((z) => z.inv === inv);
  // 화면을 그린 뒤 데이터가 바뀌어 [Revoke] 조건이 맞지 않으면 모달을 열지 않고 다시 그린다.
  if (!x || !canRevoke(x, state.data.requests)) {
    render();
    focusAfterRevoke(inv);
    return;
  }
  target.focus();
  lpsRevoke = { inv };
  const title = revokeTitle(x.name);
  showModal(title, revokeBody(lpStat(state.data.lps, x)), {});
  // 모달 제목은 한 줄 말줄임과 전체 값의 title(AC40).
  const h = modalEl()?.querySelector<HTMLElement>('#modal-title');
  if (h) {
    h.title = title;
    h.classList.add('clip-1');
  }
});
registerAction(LPS_ACTIONS.submit, (_value, target) => {
  const c = lpsRevokeOpen();
  const box = document.getElementById(LPS_IDS.reason);
  if (!c || !(box instanceof HTMLTextAreaElement)) return;
  // 누르는 순간의 데이터와 입력 값으로 대상 상태 → 입력 순서로 판정한다(AC33).
  const r = submitRevoke(state, c.inv, box.value, Date.now());
  if (r.kind === 'invalid') {
    // 모달은 열어 두고 버튼은 비활성으로 두지 않는다(AC19, AC41). 포커스는 사유 칸(AC43).
    toast(LPS_TEXT.empty);
    box.focus();
    return;
  }
  // 첫 누름에서 버튼을 비활성으로 두고 모달을 닫는다(AC35).
  if (target instanceof HTMLButtonElement) target.disabled = true;
  lpsRevoke = null;
  closeModalInternal(false);
  toast(r.kind === 'created' ? requestCreatedToast(r.id) : LPS_TEXT.stale);
  render();
  focusAfterRevoke(c.inv);
});
registerView('lps', { render: (c) => lpsHtml(c.data) });

// LPS-002: [+ Register LP] → Register LP 모달 → `lp_register` 요청. 본문은 열 때마다 처음 값으로 새로 그리고(AC3),
// 기관을 바꾸면 KYB · Lending wallet · 표시 이름 칸 값과 버튼 줄만 바꾼다. 활성 판정은 입력할 때마다 하고 누르는 순간 한 번 더 한다(R6).
// 모든 Admin 역할이 열고 제출한다(R12). 역할 변경 · 주소 변경 · 새로 고침 때는 FND-001 공통 처리가 모달을 닫는다(R13).
const rlCands: readonly LpCand[] = LP_CAND;

/** Register LP 모달이 지금 열려 있는지. */
function rlOpen(): boolean {
  return modal !== null && document.querySelector(`#modal-root #${RL_IDS.foot}`) !== null;
}

/** 지금 선택한 후보. 후보가 없으면 undefined. */
function rlCand(): LpCand | undefined {
  const sel = document.getElementById(RL_IDS.inst);
  return sel instanceof HTMLSelectElement ? candByLabel(rlCands, sel.value) : undefined;
}

function rlShow(): string {
  const x = document.getElementById(RL_IDS.show);
  return x instanceof HTMLInputElement ? x.value : '';
}

/** 버튼 줄(활성 여부와 사유 글자)을 지금 값으로 다시 그린다. 포커스가 버튼 줄에 있었으면 같은 id로, 비활성이 되었으면 표시 이름 칸으로 돌린다. */
function renderRlFoot(): void {
  const foot = document.getElementById(RL_IDS.foot);
  if (!rlOpen() || !foot) return;
  const active = document.activeElement;
  const focusId = active instanceof HTMLElement && foot.contains(active) ? active.id : '';
  foot.innerHTML = rlFootHtml(rlBlock(rlCand(), rlShow()));
  if (!focusId) return;
  const again = document.getElementById(focusId);
  (again instanceof HTMLButtonElement && !again.disabled ? again : document.getElementById(RL_IDS.show))?.focus();
}

/** Institution 변경(R4, AC10): KYB · Lending wallet은 새 기관 값으로, 표시 이름은 새 기관의 `name`으로 바꾼다. */
function onRlInst(label: string): void {
  const c = candByLabel(rlCands, label);
  if (!rlOpen() || !c) return;
  const kyb = document.getElementById(RL_IDS.kyb);
  const wallet = document.getElementById(RL_IDS.wallet);
  const show = document.getElementById(RL_IDS.show);
  if (kyb instanceof HTMLInputElement) kyb.value = c.kyb;
  if (wallet instanceof HTMLInputElement) wallet.value = c.wallet;
  if (show instanceof HTMLInputElement) show.value = c.name;
  renderRlFoot();
}

function onRegisterLp(): void {
  const cand = rlCands[0];
  const show = cand?.name ?? '';
  openModal(RL_TEXT.title, rlBody({ cands: rlCands, cand, show, block: rlBlock(cand, show) }));
  modalEl()?.querySelector<HTMLElement>('.mh [data-modal="close"]')?.setAttribute('id', RL_IDS.close);
}

registerAction(RL_ACTIONS.submit, (_value, target) => {
  if (!rlOpen()) return;
  // 누르는 순간의 선택과 표시 이름 값으로 다시 판정한다(AC31). 맞지 않으면 요청을 만들지 않고 버튼 줄만 다시 그린다.
  const r = submitLp(state, rlCand(), rlShow(), Date.now());
  if (r.kind !== 'created') {
    renderRlFoot();
    return;
  }
  // 첫 누름에서 버튼을 비활성으로 두고 모달을 닫는다(AC19).
  if (target instanceof HTMLButtonElement) target.disabled = true;
  toast(requestCreatedToast(r.id));
  render();
  closeModalInternal(true);
});

// LST-002: [Request change] → Request change 모달 → `settings` 승인 요청. 탭 종류만 메모리에 두고 입력 값은 칸에서 읽는다.
// 탭을 바꾸면 본문을, 담보를 바꾸면 탭 내용을 다시 그린다. 입력할 때는 검사 배너와 Submit 상태만 바꾸어 포커스와 커서를 지킨다(AC46).
// 누르는 순간 한 번 더 판정한다(AC23). 역할 변경 · 주소 변경 · 새로 고침 때는 FND-001 공통 처리가 모달을 닫는다(AC44).
let rc: { kind: RcKind } | null = null;
const RC_INPUTS = new Set<string>([RC_IDS.max, RC_IDS.a1, RC_IDS.a2, RC_IDS.fee, RC_IDS.lenderFee, RC_IDS.feeTo, RC_IDS.minBorrow, RC_IDS.minLend]);

/** Request change 모달이 지금 열려 있는지. 다른 모달로 바뀌었거나 닫혔으면 rc를 비운다. */
function rcOpen(): { kind: RcKind } | null {
  if (rc && (!modal || !document.querySelector(`#modal-root #${RC_IDS.foot}`))) rc = null;
  return rc;
}

function rcValue(id: string): string {
  const x = document.getElementById(id);
  return x instanceof HTMLInputElement ? x.value : '';
}

/** 지금 칸의 입력 값. */
function rcForm(kind: RcKind): RcForm {
  if (kind === 'fees') return { kind, fee: rcValue(RC_IDS.fee), lenderFee: rcValue(RC_IDS.lenderFee), feeTo: rcValue(RC_IDS.feeTo) };
  if (kind === 'mins') return { kind, minBorrow: rcValue(RC_IDS.minBorrow), minLend: rcValue(RC_IDS.minLend) };
  const sel = document.getElementById(RC_IDS.collat);
  return { kind, a: sel instanceof HTMLSelectElement ? sel.value : undefined, max: rcValue(RC_IDS.max), a1: rcValue(RC_IDS.a1), a2: rcValue(RC_IDS.a2) };
}

/** 검사 배너와 Submit 상태를 지금 값으로 다시 정한다(AC12). 입력 칸은 다시 그리지 않는다(AC46). */
function renderRcCheck(): void {
  const s = rcOpen();
  const box = document.getElementById(RC_IDS.check);
  const submit = document.getElementById(RC_IDS.submit);
  if (!s || !box || !(submit instanceof HTMLButtonElement)) return;
  const e = rcEval(rcForm(s.kind), state.data);
  box.innerHTML = rcCheckHtml(e.check);
  submit.disabled = e.request === null;
}

/** 탭 내용을 `form` 값으로 다시 그린다. */
function renderRcPane(form: RcForm): void {
  const pane = document.getElementById(RC_IDS.pane);
  const submit = document.getElementById(RC_IDS.submit);
  if (!pane || !(submit instanceof HTMLButtonElement)) return;
  const e = rcEval(form, state.data);
  pane.innerHTML = rcPaneHtml(form, state.data, e);
  submit.disabled = e.request === null;
}

/** 모달을 연다(R2, AC4, AC34, AC35, AC42). */
function onRequestChange(target: HTMLElement): void {
  target.focus();
  const form = initialForm('collat', state.data);
  rc = { kind: 'collat' };
  openModal(RC_TEXT.title, rcBody(form, state.data, rcEval(form, state.data)));
  modalEl()?.querySelector<HTMLElement>('.mh [data-modal="close"]')?.setAttribute('id', RC_IDS.close);
}

/** 탭 전환(R12, AC26, AC40). 선택된 탭을 다시 누르면 아무 일도 하지 않는다. */
registerAction(RC_ACTIONS.tab, (value) => {
  const s = rcOpen();
  const body = modalEl()?.querySelector<HTMLElement>('.mb');
  if (!s || !body || !isRcKind(value) || value === s.kind) return;
  s.kind = value;
  const form = initialForm(value, state.data);
  body.innerHTML = rcBody(form, state.data, rcEval(form, state.data));
  document.getElementById(rcTabId(value))?.focus();
});

/** 담보 변경(R3, AC6): 새 담보의 현재 값으로 탭 내용을 다시 그린다. */
function onRcCollat(a: string): void {
  if (rcOpen()?.kind !== 'collat') return;
  renderRcPane(initialForm('collat', state.data, a));
  document.getElementById(RC_IDS.collat)?.focus();
}

/** Fee recipient 칸을 벗어나면 정한 값으로 다시 채운다(AC30). */
function onRcFeeToChange(box: HTMLInputElement): void {
  if (rcOpen()?.kind !== 'fees') return;
  const v = feeToValue(state.data.treasury, box.value);
  if (v !== box.value) box.value = v;
  renderRcCheck();
}

registerAction(RC_ACTIONS.submit, (_value, target) => {
  const s = rcOpen();
  if (!s) return;
  // 누르는 순간의 입력 값과 데이터로 다시 판정한다(AC23). 첫 누름에서 버튼을 비활성으로 두고 모달을 닫는다(AC22).
  const r = submitRc(state, rcForm(s.kind), Date.now());
  if (target instanceof HTMLButtonElement) target.disabled = true;
  rc = null;
  render();
  closeModalInternal(true);
  toast(r.kind === 'created' ? requestCreatedToast(r.id) : RC_TEXT.stale);
});

// LST-003: [+ Add collateral] → Add collateral 모달 → `collat_add` 요청, 행의 [Remove] → Remove 모달 → `collat_remove` 요청.
// 입력 값은 칸에서 읽는다. 모달은 열 때마다 빈 칸으로 새로 그린다(AC32). 역할 변경 · 주소 변경 · 새로 고침 때는
// FND-001 공통 처리가 모달을 닫고, Esc · 포커스 가두기 · 입력 칸 Enter 막기도 공통 처리가 한다(R12). Reason(textarea)의 Enter는 막지 않는다(AC45).
/** Remove 모달이 열린 담보 이름. */
let crm: { a: string } | null = null;

function caOpen(): boolean {
  return modal !== null && document.querySelector(`#modal-root #${CA_IDS.addSubmit}`) !== null;
}

function crmOpen(): { a: string } | null {
  if (crm && (!modal || !document.querySelector(`#modal-root #${CA_IDS.rmSubmit}`))) crm = null;
  return crm;
}

function caValue(id: string): string {
  const x = document.getElementById(id);
  return x instanceof HTMLInputElement || x instanceof HTMLSelectElement || x instanceof HTMLTextAreaElement ? x.value : '';
}

/**
 * 숫자 칸 값. 브라우저는 숫자로 읽을 수 없는 입력(예: "1e309", "e")을 빈 값으로 돌려주므로, 그때는 `validity.badInput`을 보고
 * "NaN"을 넘겨 빈 칸이 아니라 범위 검사에서 걸리게 한다(AC29 "Infinity, 숫자가 아님 포함", EX21).
 */
function caNumValue(id: string): string {
  const x = document.getElementById(id);
  if (x instanceof HTMLInputElement && x.validity.badInput) return 'NaN';
  return caValue(id);
}

function caForm(): CaForm {
  return {
    a: caValue(CA_IDS.a),
    type: caValue(CA_IDS.type),
    issuer: caValue(CA_IDS.issuer),
    oracle: caValue(CA_IDS.oracle),
    max: caNumValue(CA_IDS.max),
    a1: caNumValue(CA_IDS.a1),
    a2: caNumValue(CA_IDS.a2),
  };
}

function onAddCollat(): void {
  crm = null;
  openModal(CA_TEXT.addTitle, addBody());
  modalEl()?.querySelector<HTMLElement>('.mh [data-modal="close"]')?.setAttribute('id', CA_IDS.addClose);
}

/** Issuer type을 바꾸면 Issuer 칸을 다시 그린다(AC33, AC46, AC47). DAP-issued면 글자를 지우고, 되돌려도 되살리지 않는다. */
function onCaType(type: string): void {
  const box = document.getElementById(CA_IDS.issuerBox);
  if (!caOpen() || !box) return;
  box.innerHTML = issuerFieldHtml(type, caValue(CA_IDS.issuer));
}

function onRemoveCollat(a: string, target: HTMLElement): void {
  target.focus();
  crm = { a };
  const title = removeTitle(a);
  openModal(title, removeBody(a, affectedCount(state.data.markets, a)));
  const m = modalEl();
  m?.querySelector<HTMLElement>('.mh [data-modal="close"]')?.setAttribute('id', CA_IDS.rmClose);
  // 모달 제목은 한 줄 말줄임과 전체 값의 title(AC39).
  const h = m?.querySelector<HTMLElement>('#modal-title');
  if (h) {
    h.title = title;
    h.classList.add('clip-1');
  }
}

registerAction(CA_ACTIONS.addSubmit, (_value, target) => {
  if (!caOpen()) return;
  const r = submitAdd(state, caForm(), Date.now());
  if (r.kind === 'invalid') {
    // 입력값을 유지한 채 모달을 열어 둔다(AC4, AC28, AC29).
    toast(r.message);
    return;
  }
  // 첫 누름에서 버튼을 비활성으로 두고 모달을 닫는다(6장 연달아 누름).
  if (target instanceof HTMLButtonElement) target.disabled = true;
  closeModalInternal(false);
  toast(requestCreatedToast(r.id));
  render();
  document.getElementById(LST_IDS.addCollat)?.focus();
});

registerAction(CA_ACTIONS.rmSubmit, (_value, target) => {
  const c = crmOpen();
  if (!c) return;
  const r = submitRemove(state, c.a, caValue(CA_IDS.reason), Date.now());
  if (r.kind === 'invalid') {
    toast(r.message);
    return;
  }
  if (target instanceof HTMLButtonElement) target.disabled = true;
  crm = null;
  closeModalInternal(false);
  toast(requestCreatedToast(r.id));
  render();
  // 그 행의 [Remove]는 사라지므로 [+ Add collateral]에 포커스를 둔다(AC41, Q18).
  document.getElementById(LST_IDS.addCollat)?.focus();
});

// LPC-001: LP Console › Home. 버튼은 data-nav, "Deposit / Withdraw"는 주소 링크로 이동한다(AC6, AC15, AC18).
registerView('lp_home', { render: (c) => lpHome(c.data, LPA) });

// LPC-002: LP Console › Offers. 보기 선택은 화면 조작 상태(ui)에 두어 메뉴로 들어오거나 새로 고침하면 Open only다(AC7).
// [Cancel] → 확인 모달 → [Sign and cancel]. 결과는 메모리에만 둔다(AC42). 주소 변경·역할 변경 때는 FND-001 공통 처리가 모달을 닫는다.
// [Post offer]는 LPC-003이 LPO_ACTIONS.post를 registerAction으로 다시 등록해 Post offer 모달(A안)을 연다(AC37).
const LPO_UI = 'lpo';

/** 취소 확인 모달이 열린 오퍼 ID. 다른 모달로 바뀌었거나 닫혔으면 비운다. */
let lpoCancel: { id: string } | null = null;

function lpoCancelOpen(): { id: string } | null {
  if (lpoCancel && (!modal || !document.getElementById(LPO_IDS.sign))) lpoCancel = null;
  return lpoCancel;
}

/** 현재 선택된 보기 버튼(AC30). */
function lpoViewButton(): HTMLElement | null {
  return document.getElementById(offerViewFromUi(ui[LPO_UI]) === 'All' ? LPO_IDS.viewAll : LPO_IDS.viewOpen);
}

registerAction(LPO_ACTIONS.view, (value) => {
  // 이미 선택된 버튼을 다시 눌러도 선택을 유지한다(AC9).
  ui[LPO_UI] = offerViewFromUi(value);
  renderView();
  lpoViewButton()?.focus();
});
registerAction(LPO_ACTIONS.cancel, (id, target) => {
  const found = findMyOffer(state.data, LPA, id);
  // 화면을 그린 뒤 데이터가 바뀌어 열린 오퍼가 아니면 모달을 열지 않고 다시 그린다.
  if (!found || !lpOpen(found.order)) {
    renderView();
    lpoViewButton()?.focus();
    return;
  }
  target.focus();
  lpoCancel = { id };
  showModal(cancelTitle(id), cancelBody(found.order), { fallback: lpoViewButton });
  modalEl()?.querySelector<HTMLElement>('.mh [data-modal="close"]')?.setAttribute('id', LPO_IDS.close);
});
registerAction(LPO_ACTIONS.sign, (_value, target) => {
  const c = lpoCancelOpen();
  if (!c) return;
  // 첫 누름에서 버튼을 비활성으로 두고 모달을 닫아 한 번만 반영한다(AC40).
  if (target instanceof HTMLButtonElement) target.disabled = true;
  lpoCancel = null;
  // 실행 순간 로그인 기관의 열린 오퍼인지 다시 확인한다(AC39, AC41).
  const r = cancelOffer(state, LPA, c.id, Date.now());
  closeModalInternal(false);
  toast(r.kind === 'cancelled' ? LPO_TEXT.cancelledToast : LPO_TEXT.staleToast);
  render();
  // 연 [Cancel]이 남아 있으면 그 버튼, 없으면 현재 선택된 보기 버튼(AC30).
  (document.getElementById(cancelId(c.id)) ?? lpoViewButton())?.focus();
});
registerAction(LPO_ACTIONS.post, () => undefined);
registerView('lp_offers', { render: (c) => lpOffers(c.data, LPA, offerViewFromUi(c.ui[LPO_UI])) });

init();
