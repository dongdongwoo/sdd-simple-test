// Markets › Gates 탭 내용(MKT-004). 데이터를 받아 HTML 문자열을 돌려주는 순수 함수다.
// 화면 머리와 탭 줄은 MKT-001 `marketsHtml`이 그린다.
import { esc, fmt } from '../lib/format.ts';
import type { Gate, GateData, Liquidator, GateMemberRow, SyncState } from '../lib/gates.ts';
import {
  gateBasis,
  gateMembers,
  gatePendingFailed,
  gateRows,
  gateSync,
  gateUseCount,
  isAutoGate,
  liqRemovalPending,
  memberRowClass,
  memberTone,
  retryDisabledReason,
  selectedGate,
  useLabel,
} from '../lib/gates.ts';
import { badge, button, table } from './components.ts';

/** 컨트롤의 고정 id(AC35). */
export const GATE_IDS = {
  register: 'gate-register',
  retry: 'gate-retry-sync',
  addLiq: 'gate-add-liquidator',
} as const;

/** 게이트 선택 링크 id(AC35). */
export function gateSelectId(id: string): string {
  return `gate-select-${id}`;
}

/** 청산자 행 [Remove] id(AC35). `n`은 청산자 표 안 행 순번(1부터). */
export function liqRemoveId(n: number): string {
  return `liq-remove-${n}`;
}

/** 동작 이름(app.ts의 registerAction). */
export const GATE_ACTIONS = {
  select: 'gate-select',
} as const;

/** 게이트 목록 표 머리(AC4). 마지막 열은 이름이 없다. */
export const GATE_COLUMNS: readonly string[] = ['Gate', 'Type', 'Contract', 'Members', 'Pending / Failed', 'Used by', 'Sync', 'Basis', 'Status', ''];

/** 자동 게이트 명단 표 머리(AC29). */
export const MEMBER_COLUMNS: readonly string[] = ['Investor', 'Wallet', 'Status', 'Reason', 'Requested', 'On-chain'];

/** 청산자 표 머리(AC32). */
export const LIQ_COLUMNS: readonly string[] = ['Liquidator', 'Address', 'Status', 'Added', 'Liquidations (30d)', 'Last liquidation', ''];

/** 화면 문구(EX12, EX13). */
export const GATE_TEXT = {
  listNote:
    'Click a gate to see and manage its members — each gate has its own on-chain list. STK fixes a gate into each market when creating it, so DAP does not pick a gate per market; market registration checks that both gates of the market are registered here. A vault gate is set on the vault by STK (Curator): DAP hands over the contract address and interface, and vault registration checks that the vault\'s gate is registered here. A gate used by any active, pending or open-position market, or by a registered vault, cannot be removed.',
  enterDesc:
    'Auto-sync: an investor is added when the 4 KYC items are complete and removed when any one expires, fails or hits. The rule is the same for every Enter gate; each gate keeps its own on-chain list and sync status.',
  vaultDesc:
    'Auto-sync: an investor is added when the 4 KYC items are complete — the same basis as the Enter gate. Vaults that use this gate check the list when shares are received (deposit) or sent. Each gate keeps its own on-chain list and sync status.',
  decision: 'Decision pending — when to remove a depositor. If this gate also guards sending shares, a removed depositor may be unable to withdraw.',
  initial: 'Initial load — every eligible investor is being added to this new gate. Retry sync once to push the remaining adds.',
  liqDesc:
    'Liquidators are added and removed per gate, so a liquidator can serve some gates and not others (for example, where an external issuer allows only named liquidators).',
  noChanges: 'No changes',
  noLiqs: 'No liquidators in this gate',
} as const;

/** 선택 행 글자 표식(AC23). */
export const SELECTED_MARK = '▸';

/** Sync 표시(AC13~AC16, AC38). */
function syncHtml(s: SyncState): string {
  if (s === '—') return '—';
  return badge(s, s === 'Synced' ? 'ok' : 'warn');
}

/** 게이트 목록 한 행(AC4~AC18, AC23, AC40). 행 전체와 Gate 칸 링크가 같은 선택 동작을 단다. */
function gateRowHtml(g: Gate, data: GateData, selected: boolean): string {
  const sync = gateSync(g, data.enter);
  const cls = ['click', sync === 'Out of sync' ? 'hl-warn' : '', selected ? 'gate-sel' : ''].filter((x) => x !== '').join(' ');
  const sel = selected ? ' aria-selected="true"' : '';
  const act = ` data-action="${GATE_ACTIONS.select}" data-value="${esc(g.id)}"`;
  const mark = selected ? `<span class="gate-mark">${SELECTED_MARK}</span> ` : '';
  const link = `<a role="link" tabindex="0" class="gate-link" id="${esc(gateSelectId(g.id))}"${act}>${esc(g.name)}</a>`;
  return (
    `<tr class="${cls}"${sel}${act}>` +
    `<td class="b c-gate">${mark}${link}</td>` +
    `<td>${esc(g.kind)}</td>` +
    `<td class="mono">${esc(g.addr)}</td>` +
    `<td>${esc(fmt(gateMembers(g, data), 0))}</td>` +
    `<td>${esc(gatePendingFailed(g, data))}</td>` +
    `<td>${esc(useLabel(g, gateUseCount(g, data)))}</td>` +
    `<td>${syncHtml(sync)}</td>` +
    `<td class="c-basis">${esc(gateBasis(g))}</td>` +
    `<td>${badge(g.st, g.st === 'Registered' ? 'ok' : 'neu')}</td>` +
    '<td></td>' +
    '</tr>'
  );
}

/** 게이트 목록 카드(AC1~AC5, AC39). */
function listCardHtml(data: GateData, sel: Gate | undefined): string {
  const rows = data.gates.map((g) => gateRowHtml(g, data, sel !== undefined && g.id === sel.id));
  return (
    '<section class="card gate-card">' +
    `<div class="ch"><h2>${esc(`Gates · ${fmt(data.gates.length, 0)}`)}</h2>${button('+ Register gate', { id: GATE_IDS.register, primary: true })}</div>` +
    table(GATE_COLUMNS, rows) +
    `<p class="muted gate-note">${esc(GATE_TEXT.listNote)}</p>` +
    '</section>'
  );
}

/** 명단 카드 제목 줄(AC24, AC32, AC38). `acts`는 버튼 HTML이다. */
function membersHead(g: Gate, sync: SyncState, acts: string): string {
  return (
    '<div class="ch">' +
    `<h2>${esc(`Members · ${g.name}`)}</h2>` +
    `<span class="gate-sync"><span class="l">Sync</span> ${syncHtml(sync)}</span>` +
    `<div class="acts">${acts}</div>` +
    '</div>'
  );
}

/** 명단 한 행(AC29, AC30). */
function memberRowHtml(r: GateMemberRow): string {
  const cls = memberRowClass(r.st);
  return (
    `<tr${cls ? ` class="${cls}"` : ''}>` +
    `<td class="b">${esc(r.inv)}</td>` +
    `<td class="mono">${esc(r.wallet)}</td>` +
    `<td>${badge(r.st, memberTone(r.st))}</td>` +
    `<td>${esc(r.reason)}</td>` +
    `<td>${esc(r.req)}</td>` +
    `<td>${esc(r.chain)}</td>` +
    '</tr>'
  );
}

/** Enter · Vault 명단 카드(AC24~AC31, AC38). */
function autoCardHtml(g: Gate, data: GateData): string {
  const sync = gateSync(g, data.enter);
  const why = retryDisabledReason(sync);
  const retry = why === null ? button('Retry sync', { id: GATE_IDS.retry, primary: true }) : button('Retry sync', { id: GATE_IDS.retry, primary: true, disabled: true, reason: why });
  const isV = g.kind === 'Vault';
  return (
    '<section class="card gate-members">' +
    membersHead(g, sync, retry) +
    `<p class="muted">${esc(isV ? GATE_TEXT.vaultDesc : GATE_TEXT.enterDesc)}</p>` +
    (isV ? `<div class="banner neu">${esc(GATE_TEXT.decision)}</div>` : '') +
    (g.initial === true ? `<div class="banner warn">${esc(GATE_TEXT.initial)}</div>` : '') +
    table(MEMBER_COLUMNS, gateRows(g, data.enter).map(memberRowHtml), GATE_TEXT.noChanges) +
    `<p class="muted">${esc(`Showing recent changes and exceptions. ${fmt(gateMembers(g, data), 0)} members in total.`)}</p>` +
    '</section>'
  );
}

/** 청산자 한 행(AC32, AC33). `canEdit`이 거짓이면(게이트가 Registered가 아님) [Remove]를 두지 않는다(MKT-005 R14, AC44). */
function liqRowHtml(l: Liquidator, n: number, data: GateData, canEdit: boolean): string {
  const pd = liqRemovalPending(l, data.requests);
  const st = pd ? badge('Removal pending', 'warn') : badge(l.st, l.st === 'Member' ? 'ok' : 'neu');
  const rm = canEdit && !pd && l.st === 'Member' ? `<button type="button" class="btn sm" id="${esc(liqRemoveId(n))}">Remove</button>` : '';
  return (
    '<tr>' +
    `<td class="b">${esc(l.n)}</td>` +
    `<td class="mono">${esc(l.addr)}</td>` +
    `<td>${st}</td>` +
    `<td>${esc(l.added)}</td>` +
    `<td>${esc(l.n30)}</td>` +
    `<td>${esc(l.last)}</td>` +
    `<td>${rm}</td>` +
    '</tr>'
  );
}

/** Liquidator 명단 카드(AC32, AC33, AC38). Registered가 아닌 게이트는 [+ Add liquidator]와 [Remove]를 두지 않는다(MKT-005 R14, AC44). */
function liqCardHtml(g: Gate, data: GateData): string {
  const sync = gateSync(g, data.enter);
  const canEdit = g.st === 'Registered';
  return (
    '<section class="card gate-members">' +
    membersHead(g, sync, canEdit ? button('+ Add liquidator', { id: GATE_IDS.addLiq }) : '') +
    `<p class="muted">${esc(GATE_TEXT.liqDesc)}</p>` +
    table(LIQ_COLUMNS, data.liqs.map((l, i) => liqRowHtml(l, i + 1, data, canEdit)), GATE_TEXT.noLiqs) +
    '</section>'
  );
}

/** Gates 탭 내용(R1~R12). `selId`는 화면 조작 상태의 선택 게이트 id다. */
export function gatesHtml(data: GateData, selId: string | undefined): string {
  const sel = selectedGate(data.gates, selId);
  const list = listCardHtml(data, sel);
  if (!sel) return list;
  return list + (isAutoGate(sel) ? autoCardHtml(sel, data) : liqCardHtml(sel, data));
}
