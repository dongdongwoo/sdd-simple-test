// Borrow › Position Detail 화면(BRW-004). 데이터를 받아 HTML 문자열을 돌려주는 순수 함수다.
// 계산은 web/lib/borrow.ts(LTV, Grade, 청산가, 재발송 표시 조건)와 web/lib/position.ts(복귀 필요량, 게이지 위치)를 쓴다.
import { GT } from '../data/sample.ts';
import { esc } from '../lib/format.ts';
import type { Grade } from '../lib/dashboard.ts';
import { dec } from '../lib/dashboard.ts';
import { canResend, collateralValue, ddayLabel, fmtDec, fmtRatio, gradeOfPosition, group, liqGapPct, liqPriceOf, ltvOf } from '../lib/borrow.ts';
import type { PosData, PosEvent, PosPosition } from '../lib/position.ts';
import {
  POS_TABS,
  addCollateralToMax,
  collatOfPos,
  eventText,
  eventsOf,
  gaugeLtvPos,
  gaugePos,
  marketOfPos,
  positionOracleBadge,
  priceOfPos,
  repayToMax,
} from '../lib/position.ts';
import type { Tone } from './components.ts';
import { badge, banner, gauge, table } from './components.ts';
import { notFoundHtml } from './shell.ts';

export { POS_TABS };

/** 컨트롤의 고정 id(AC40). */
export const POS_IDS = {
  back: 'pos-back',
  resend: 'pos-resend',
  tabOverview: 'pos-tab-overview',
  tabHistory: 'pos-tab-history',
} as const;

/** 동작 이름(app.ts의 registerAction). */
export const POS_ACTIONS = {
  back: 'pos-back',
  resend: 'pos-resend',
} as const;

/** 화면 글자(AC30, AC36, AC43). */
export const POS_TEXT = {
  back: '← Positions',
  resend: 'Resend notice',
  modalTitle: 'Resend notice',
  done: 'Notice resent',
  stale: 'Changed by another action. Try again.',
  noEvents: 'No events',
  multicall: 'Multicall · 1 tx',
} as const;

/** History 표 머리(AC26). */
export const POS_HISTORY_COLUMNS: readonly string[] = ['Time', 'Source', 'Event', 'Detail'];

const GRADE_TONE = GT as Readonly<Record<Grade, Tone>>;

export interface PosViewInput {
  data: PosData;
  id: string;
  tab: string;
}

/** 머리 줄(AC4, AC5). */
export function posSubLine(p: PosPosition, data: PosData): string {
  const m = marketOfPos(p, data);
  return `${p.inv} · ${p.name} · ${m.col} · matures ${m.mat} (${ddayLabel(m.mat, data.today)}) · opened ${p.opened}`;
}

/** 배너 글자(AC15~AC17, AC45). Grade가 없으면 null(AC13). */
export function posBannerText(p: PosPosition, data: PosData): string | null {
  const gr = gradeOfPosition(p, data);
  return gr ? bannerText(p, data, gr) : null;
}

function bannerText(p: PosPosition, data: PosData, gr: Grade): string {
  const ltv = ltvOf(p, data);
  const lp = liqPriceOf(p, data);
  const gap = liqGapPct(p, data);
  const n = p.notice;
  const notice = n ? `${n.t} · ${n.at} · ${n.ok ? 'sent' : 'failed'}` : '—';
  const liq = lp && gap ? `${fmtRatio(lp, 3)} USD (${fmtRatio(gap, 1)}%)` : '—';
  let s = `${gr} · LTV ${ltv ? `${fmtRatio(ltv, 1)}%` : '—'} · Last notice ${notice} · Liquidation price ${liq}`;
  const add = addCollateralToMax(p, data);
  const rep = fmtRatio(repayToMax(p, data), 2);
  if (add !== null && rep !== '0.00') {
    const c = collatOfPos(p, data);
    s += ` · To return to Max Borrow LTV ${c.max}%: repay ${rep} USDC or add ${group(add.toString())} ${marketOfPos(p, data).col}`;
  }
  return s;
}

/** 배너 색조(AC14). */
function bannerTone(gr: string): 'bad' | 'warn' | 'neu' {
  return gr === 'Liquidatable' ? 'bad' : gr === 'Caution' ? 'warn' : 'neu';
}

/** 머리(AC1~AC4, AC7~AC12, AC40). */
function headHtml(p: PosPosition, data: PosData): string {
  const gr = gradeOfPosition(p, data);
  const badges =
    badge(p.status, p.status === 'Active' ? 'ok' : 'neu') + (gr ? badge(gr, GRADE_TONE[gr]) : '') + (p.hold ? badge('Hold', 'bad') : '');
  const resend = canResend(p, data)
    ? `<div class="acts"><button type="button" class="btn p" id="${POS_IDS.resend}" data-action="${POS_ACTIONS.resend}">${esc(POS_TEXT.resend)}</button></div>`
    : '';
  return (
    '<header class="page-head"><div class="ph-main">' +
    `<button type="button" class="back" id="${POS_IDS.back}" data-action="${POS_ACTIONS.back}">${esc(POS_TEXT.back)}</button>` +
    `<div class="ph-title"><h1 title="${esc(p.id)}">${esc(p.id)}</h1>${badges}</div>` +
    `<div class="sub">${esc(posSubLine(p, data))}</div></div>` +
    `${resend}</header>`
  );
}

/** 탭 줄(AC18, AC40, AC53). FND-001 탭 부품과 같은 모양에 고정 id를 단다. */
function tabsHtml(current: string): string {
  const list: ReadonlyArray<readonly [string, string]> = [
    ['Overview', POS_IDS.tabOverview],
    ['History', POS_IDS.tabHistory],
  ];
  const items = list
    .map(([t, id]) => `<button type="button" class="tab" role="tab" id="${id}" data-tab="${esc(t)}" aria-selected="${t === current}">${esc(t)}</button>`)
    .join('');
  return `<div class="tabs" role="tablist">${items}</div>`;
}

function kv(label: string, valueHtml: string): string {
  return `<div class="kv-row"><span class="k">${esc(label)}</span><span class="v">${valueHtml}</span></div>`;
}

/** Overview 탭(AC20~AC25, AC41, AC45~AC47, AC55). */
function overviewHtml(p: PosPosition, data: PosData): string {
  const m = marketOfPos(p, data);
  const c = collatOfPos(p, data);
  const price = priceOfPos(p, data);
  const gr = gradeOfPosition(p, data);
  const ltv = ltvOf(p, data);
  const ob = positionOracleBadge(m.col, data);
  const a2 = c.a2 ?? 0;
  const ltvTone = gr === 'Liquidatable' ? ' t-bad' : gr === 'Caution' ? ' t-warn' : '';
  const ltvHtml = `<b class="pos-ltv${ltvTone}">${esc(ltv ? `${fmtRatio(ltv, 1)}%` : '—')}</b>${gr ? ` ${badge(gr, GRADE_TONE[gr])}` : ''}`;
  const rows =
    kv('Collateral', esc(`${fmtDec(dec(p.qty), 0)} ${m.col} · ${fmtDec(collateralValue(p, data), 2)} USD`)) +
    kv('Oracle price', `${esc(`${fmtDec(dec(price), 3)} USD`)}${ob ? ` ${badge(ob.text, ob.tone)}` : ''}`) +
    kv('Debt at maturity', esc(`${fmtDec(dec(p.debt), 2)} USDC`)) +
    kv('Rate', esc(p.rate ? `${p.rate}% fixed` : '—')) +
    kv('LTV', ltvHtml) +
    kv('Max Borrow LTV', esc(`${c.max}%`)) +
    kv('Alert 1 / Alert 2', esc(`${c.a1}% / ${a2}%`)) +
    kv('LLTV', esc(`${m.lltv}%`));
  const g = ltv
    ? gauge({
        max: gaugePos(c.max),
        a1: gaugePos(c.a1),
        a2: gaugePos(a2),
        lltv: gaugePos(m.lltv),
        now: gaugeLtvPos(ltv),
        labels: ['0%', `Max ${c.max}%`, `Alert 1 ${c.a1}%`, `Alert 2 ${a2}%`, `LLTV ${m.lltv}%`, '70%'],
        label: 'LTV gauge',
      })
    : '';
  return `<section class="card pos-card"><h2>Position</h2><div class="kv">${rows}</div>${g}</section>`;
}

function historyRow(e: PosEvent): string {
  const ev = eventText(e[2] ?? '');
  return (
    '<tr>' +
    `<td>${esc(e[0] ?? '')}</td>` +
    `<td>${esc(e[1] ?? '')}</td>` +
    `<td class="c-event">${esc(ev.text)}${ev.multicall ? ` ${badge(POS_TEXT.multicall, 'info')}` : ''}</td>` +
    `<td class="c-detail">${esc(e[3] ?? '')}</td>` +
    '</tr>'
  );
}

/** History 탭(AC26~AC28, AC60). */
function historyHtml(p: PosPosition, data: PosData): string {
  return `<section class="card pos-card pos-history"><h2>History</h2>${table(POS_HISTORY_COLUMNS, eventsOf(data, p.id).map(historyRow), POS_TEXT.noEvents)}</section>`;
}

/** Position Detail 화면(R1~R10). 포지션이 없으면 FND-001 R24 안내(AC56). */
export function positionHtml(o: PosViewInput): string {
  const p = o.data.positions.find((x) => x.id === o.id);
  if (!p) return notFoundHtml('position', o.id);
  const tab = POS_TABS.includes(o.tab) ? o.tab : (POS_TABS[0] as string);
  const gr = gradeOfPosition(p, o.data);
  const bn = gr ? banner(bannerText(p, o.data, gr), bannerTone(gr)) : '';
  const body = tab === 'History' ? historyHtml(p, o.data) : overviewHtml(p, o.data);
  return headHtml(p, o.data) + bn + tabsHtml(tab) + body;
}
