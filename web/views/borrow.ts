// Borrow › Position List — All 뷰 화면(BRW-001). 데이터를 받아 HTML 문자열을 돌려주는 순수 함수다.
import { GT } from '../data/sample.ts';
import { esc } from '../lib/format.ts';
import { formatHash } from '../lib/route.ts';
import { dday, dec, matured } from '../lib/dashboard.ts';
import type { BrwData, BrwFilter, BrwPosition, LiqEvent } from '../lib/borrow.ts';
import {
  GRADE_OPTIONS,
  STATUS_OPTIONS,
  canResend,
  ddayLabel,
  maturityPositions,
  collateralValue,
  fmtDec,
  fmtRatio,
  gradeCards,
  gradeOfPosition,
  liquidationPositions,
  liqGapPct,
  liqPriceOf,
  ltvOf,
  marketCell,
  marketOptions,
  normalizeFilter,
  oracleBadge,
  recentLiqEvents,
  visiblePositions,
} from '../lib/borrow.ts';
import type { Tone } from './components.ts';
import { badge, button, field, pageHead, results, select, table, tabs } from './components.ts';

/** 화면 탭(R1). */
export const BRW_TABS: readonly string[] = ['All', 'Maturity', 'Liquidation'];

/** 컨트롤과 버튼의 고정 id(AC11, AC35). */
export const BRW_IDS = {
  q: 'bq',
  inv: 'binv',
  mk: 'bm',
  gr: 'bg',
  st: 'bs',
  csv: 'brw-csv',
} as const;

/** 동작 이름(app.ts의 registerAction). */
export const BRW_ACTIONS = {
  q: 'brw-q',
  inv: 'brw-inv',
  mk: 'brw-mk',
  gr: 'brw-gr',
  st: 'brw-st',
  card: 'brw-card',
  open: 'brw-open',
  csv: 'brw-csv',
  resend: 'brw-resend',
} as const;

/** 텍스트 필터 최대 길이(AC43). */
export const BRW_Q_MAX = 500;

/** 표 머리(AC19). */
export const BRW_COLUMNS: readonly string[] = ['Position', 'Investor', 'Hold', 'Market', 'Collateral', 'Debt', 'LTV', 'Liq. price', 'Grade', 'Status', 'Rate'];

/** Export CSV 토스트 문구(AC33). */
export const BRW_CSV_TOAST = 'CSV exported';

/** 구현 전 탭의 본문(AC44). */
export const BRW_NOT_BUILT = 'Not built yet.';

/** Maturity 뷰 표 머리(BRW-002 AC9). 마지막은 이름 없는 동작 열이다. */
export const MAT_COLUMNS: readonly string[] = ['Position', 'Investor', 'Market', 'D-day', 'Repayment Due', 'Last Notice', 'Grade', ''];

/** Maturity 뷰와 재발송 문구(BRW-002 R3, AC26, AC27, AC32, AC40). */
export const MAT_TEXT = {
  title: 'Due within 7 days or past due',
  resend: 'Resend notice',
  modalTitle: 'Resend notice',
  done: 'Notice resent',
  stale: 'Changed by another action. Try again.',
} as const;

/** 재발송 모달 설명 배너(BRW-002 AC27). */
export function resendDesc(p: Pick<BrwPosition, 'inv' | 'notice'>): string {
  return `Resend the last notice${p.notice ? ` (${p.notice.t})` : ''} to ${p.inv}.`;
}

/** 행의 [Resend notice] 버튼 id(고정 id). */
export function resendButtonId(id: string): string {
  return `brw-resend-${id}`;
}

export interface BrwInput {
  data: BrwData;
  tab: string;
  filter: BrwFilter;
}

const GRADE_TONE = GT as Readonly<Record<string, Tone>>;

/** 요약 카드 금액 줄의 색조(AC34). */
const CARD_TONE: Readonly<Record<string, string>> = { Caution: 'warn', Liquidatable: 'bad' };

/** 요약 카드 4개(AC8, AC34, AC40). 카드는 버튼이다. */
function cardsHtml(data: BrwData): string {
  const cards = gradeCards(data)
    .map((c) => {
      const tone = CARD_TONE[c.grade];
      return (
        `<button type="button" class="stat link" data-action="${BRW_ACTIONS.card}" data-value="${esc(c.grade)}">` +
        `<span class="l">${esc(c.grade)}</span><span class="v">${esc(String(c.count))}</span>` +
        `<span class="x${tone ? ` ${tone}` : ''}">${esc(`USDC ${fmtDec(c.amount, 0)}`)}</span></button>`
      );
    })
    .join('');
  return `<div class="stats brw-stats">${cards}</div>`;
}

function textInput(id: string, value: string, on: string, placeholder: string): string {
  return `<input type="text" id="${id}" value="${esc(value)}" data-on="${on}" placeholder="${esc(placeholder)}" maxlength="${BRW_Q_MAX}">`;
}

/** 필터 5개(AC11, AC14~AC16, AC35, AC43). 값이 바뀌어도 이 묶음은 다시 그리지 않는다(FND-001 R23). */
function filtersHtml(data: BrwData, f: BrwFilter): string {
  const mks = ['All', ...marketOptions(data.markets).map((o) => o.label)];
  return (
    '<div class="filters" data-filters>' +
    field('Position ID', textInput(BRW_IDS.q, f.q, BRW_ACTIONS.q, 'POS-'), { for: BRW_IDS.q }) +
    field('Investor ID / Name', textInput(BRW_IDS.inv, f.inv, BRW_ACTIONS.inv, 'Search investor'), { for: BRW_IDS.inv }) +
    field('Market', select(BRW_IDS.mk, mks, f.mk, BRW_ACTIONS.mk), { for: BRW_IDS.mk }) +
    field('Grade', select(BRW_IDS.gr, GRADE_OPTIONS, f.gr, BRW_ACTIONS.gr), { for: BRW_IDS.gr }) +
    field('Status', select(BRW_IDS.st, STATUS_OPTIONS, f.st, BRW_ACTIONS.st), { for: BRW_IDS.st }) +
    '</div>'
  );
}

/** 말줄임 칸(AC42): 줄바꿈 없이 말줄임하고 `title`에 전체 값을 담는다. */
function clipCell(cls: string, full: string, inner: string): string {
  return `<td class="${cls}" title="${esc(full)}"><span class="clip">${inner}</span></td>`;
}

/** 포지션 한 행(AC6, AC7, AC20~AC27, AC31, AC32, AC42). */
function rowHtml(p: BrwPosition, data: BrwData): string {
  const m = data.markets.find((x) => x.id === p.mkt);
  if (!m) throw new Error(`마켓 ${p.mkt}이 없다`);
  const gr = gradeOfPosition(p, data);
  const hl = gr === 'Liquidatable' ? 'bad' : gr === 'Caution' ? 'warn' : '';
  const ltv = ltvOf(p, data);
  const lp = liqPriceOf(p, data);
  const gap = liqGapPct(p, data);
  const investor = `${p.inv} · ${p.name}`;
  const mkt = marketCell(m, data.today);
  const ob = gr ? oracleBadge(m.col, data) : null;
  const gradeHtml = gr ? badge(gr, GRADE_TONE[gr] ?? 'neu') + (ob ? ` ${badge(ob.text, ob.tone)}` : '') : '—';
  const liq = lp && gap ? `${fmtRatio(lp, 3)} · ${fmtRatio(gap, 1)}%` : '—';
  const liqN = p.liqN > 0 ? `<br><span class="muted">${esc(`liquidated ×${p.liqN}`)}</span>` : '';
  const rate = p.rate !== undefined && p.rate !== 0 ? `${p.rate}%` : '—';
  return (
    `<tr class="click${hl ? ` hl-${hl}` : ''}" data-action="${BRW_ACTIONS.open}" data-value="${esc(p.id)}">` +
    clipCell('c-pos b', p.id, `<a href="${esc(formatHash('position', p.id))}">${esc(p.id)}</a>`) +
    clipCell('c-inv', investor, esc(investor)) +
    `<td>${p.hold ? badge('Hold', 'bad') : '—'}</td>` +
    clipCell('c-mkt', mkt, esc(mkt)) +
    `<td class="c-coll">${esc(`${fmtDec(dec(p.qty), 0)} · ${fmtDec(collateralValue(p, data), 0)} USD`)}</td>` +
    `<td>${esc(fmtDec(dec(p.debt), 2))}</td>` +
    `<td class="c-ltv${hl ? ` t-${hl} b` : ''}">${esc(ltv ? `${fmtRatio(ltv, 1)}%` : '—')}</td>` +
    `<td class="c-liq">${esc(liq)}</td>` +
    `<td class="c-grade">${gradeHtml}</td>` +
    `<td>${esc(p.status)}${liqN}</td>` +
    `<td>${esc(rate)}</td>` +
    '</tr>'
  );
}

/** 결과 영역 안쪽: 표 제목과 표(AC19~AC32). 필터 값이 바뀌면 이 부분만 다시 그린다(AC18). */
export function borrowResultsHtml(o: Omit<BrwInput, 'tab'>): string {
  const list = visiblePositions(o.data, o.filter);
  return `<h2>${esc(`Positions · ${list.length}`)}</h2>${table(BRW_COLUMNS, list.map((p) => rowHtml(p, o.data)))}`;
}

/** Maturity 뷰 한 행(BRW-002 AC10~AC22, AC38, AC39). */
function maturityRowHtml(p: BrwPosition, data: BrwData): string {
  const m = data.markets.find((x) => x.id === p.mkt);
  if (!m) throw new Error(`마켓 ${p.mkt}이 없다`);
  const gr = gradeOfPosition(p, data);
  const ob = gr ? oracleBadge(m.col, data) : null;
  const gradeHtml = gr ? badge(gr, GRADE_TONE[gr] ?? 'neu') + (ob ? ` ${badge(ob.text, ob.tone)}` : '') : '—';
  const n = p.notice;
  const failed = n ? !n.ok : false;
  const noticeHtml = n ? badge(`${n.t} · ${n.ok ? 'Sent' : 'Failed'}`, n.ok ? 'ok' : 'bad') : '—';
  const past = dday(m.mat, data.today) <= 0;
  const act = canResend(p, data)
    ? `<button type="button" class="btn sm" id="${esc(resendButtonId(p.id))}" data-action="${BRW_ACTIONS.resend}" data-value="${esc(p.id)}">${esc(MAT_TEXT.resend)}</button>`
    : '';
  return (
    `<tr class="click${failed ? ' hl-bad' : ''}" data-action="${BRW_ACTIONS.open}" data-value="${esc(p.id)}">` +
    `<td class="c-pos b"><a href="${esc(formatHash('position', p.id))}">${esc(p.id)}</a></td>` +
    `<td class="c-inv">${esc(`${p.inv} · ${p.name}`)}</td>` +
    `<td class="c-mkt">${esc(`${m.col} · ${m.mat}`)}</td>` +
    `<td class="c-dday${past ? ' t-bad b' : ''}">${esc(ddayLabel(m.mat, data.today))}</td>` +
    `<td class="c-due">${esc(fmtDec(dec(p.debt), 2))}</td>` +
    `<td class="c-notice">${noticeHtml}</td>` +
    `<td class="c-grade">${gradeHtml}</td>` +
    // 동작 열을 누르면 행 이동을 하지 않는다(R6, 프로토타입 stopPropagation).
    `<td class="c-act" data-action="noop">${act}</td>` +
    '</tr>'
  );
}

/** Maturity 뷰 카드(BRW-002 R1~R5, R11, R12). */
export function maturityHtml(data: BrwData): string {
  const list = maturityPositions(data.positions, data);
  return (
    `<section class="card brw-card brw-mat"><h2>${esc(`${MAT_TEXT.title} · ${list.length}`)}</h2>` +
    `${table(MAT_COLUMNS, list.map((p) => maturityRowHtml(p, data)))}</section>`
  );
}

/** Waiting for liquidation 표 머리(BRW-003 AC8). */
export const LIQ_COLUMNS: readonly string[] = ['Position', 'Investor', 'LTV', 'LLTV', 'Past maturity', 'Last notice'];

/** Liquidation events 표 머리(BRW-003 AC22). */
export const LIQ_EVENT_COLUMNS: readonly string[] = ['Time', 'Position', 'Type', 'LTV before → after', 'Collateral seized', 'Debt repaid', 'Shortfall', 'After'];

/** Liquidation 뷰 카드 제목(BRW-003 R3, R8). */
export const LIQ_TEXT = {
  waiting: 'Waiting for liquidation',
  events: 'Liquidation events · Last 30 days',
} as const;

/** Waiting for liquidation 한 행(BRW-003 AC9~AC16, AC26~AC28, AC30~AC32). */
function liquidationRowHtml(p: BrwPosition, data: BrwData): string {
  const m = data.markets.find((x) => x.id === p.mkt);
  if (!m) throw new Error(`마켓 ${p.mkt}이 없다`);
  const ltv = ltvOf(p, data);
  const ob = oracleBadge(m.col, data);
  const n = p.notice;
  return (
    `<tr class="click hl-bad" data-action="${BRW_ACTIONS.open}" data-value="${esc(p.id)}">` +
    `<td class="c-pos b"><a href="${esc(formatHash('position', p.id))}">${esc(p.id)}</a></td>` +
    `<td class="c-inv">${esc(`${p.inv} · ${p.name}`)}</td>` +
    `<td class="c-ltv t-bad b">${esc(ltv ? `${fmtRatio(ltv, 1)}%` : '—')}${ob ? ` ${badge(ob.text, ob.tone)}` : ''}</td>` +
    `<td class="c-lltv">${esc(`${m.lltv}%`)}</td>` +
    `<td class="c-past">${matured(m.mat, data.today) ? 'Yes' : 'No'}</td>` +
    `<td class="c-notice">${esc(n ? `${n.t} · ${n.at}` : '—')}</td>` +
    '</tr>'
  );
}

/** Liquidation events 한 행(BRW-003 AC22). 값을 그대로 보이고 행 이동이 없다. */
function liqEventRowHtml(e: LiqEvent): string {
  return `<tr>${e.map((v) => `<td>${esc(v)}</td>`).join('')}</tr>`;
}

/** Liquidation 뷰 카드 두 개(BRW-003 R1~R13). 조작 버튼은 두지 않는다(R10). */
export function liquidationHtml(data: BrwData): string {
  const waiting = liquidationPositions(data.positions, data);
  const events = recentLiqEvents(data.liqEvents ?? [], data.today);
  return (
    `<section class="card brw-card brw-liq-wait"><h2>${esc(`${LIQ_TEXT.waiting} · ${waiting.length}`)}</h2>` +
    `${table(LIQ_COLUMNS, waiting.map((p) => liquidationRowHtml(p, data)))}</section>` +
    `<section class="card brw-card brw-liq-events"><h2>${esc(`${LIQ_TEXT.events} · ${events.length}`)}</h2>` +
    `${table(LIQ_EVENT_COLUMNS, events.map(liqEventRowHtml))}</section>`
  );
}

/** Borrow — Positions 화면(R1~R13). 페이지 머리는 어느 탭에서도 한 벌만 그린다(AC44). */
export function borrowHtml(o: BrwInput): string {
  const tab = BRW_TABS.includes(o.tab) ? o.tab : (BRW_TABS[0] as string);
  const head =
    pageHead({ title: 'Borrow — Positions', actions: button('Export CSV', { id: BRW_IDS.csv, action: BRW_ACTIONS.csv }) }) + tabs(BRW_TABS, tab);
  if (tab === 'Maturity') return head + maturityHtml(o.data);
  if (tab === 'Liquidation') return head + liquidationHtml(o.data);
  if (tab !== 'All') return `${head}<p class="empty">${esc(BRW_NOT_BUILT)}</p>`;
  const f = normalizeFilter(o.filter, o.data.markets);
  return (
    head +
    cardsHtml(o.data) +
    `<section class="card brw-filters">${filtersHtml(o.data, f)}</section>` +
    `<section class="card brw-card">${results(borrowResultsHtml({ data: o.data, filter: f }))}</section>`
  );
}
