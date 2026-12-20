// LP Console › Offers 화면(LPC-002, R1~R15). 데이터를 받아 HTML 문자열을 돌려주는 순수 함수다. DOM에 의존하지 않는다.
// 보기 전환, [Cancel], [Sign and cancel], [Post offer]는 `data-action`으로 app.ts가 처리한다.
import { esc, fmt } from '../lib/format.ts';
import type { LpData } from '../lib/lp.ts';
import { fmtMicro, lpOpen } from '../lib/lp.ts';
import type { MyOffer, OfferMarket, OfferOrder, OfferView, OffersAccount, OffersData } from '../lib/lpOffers.ts';
import {
  cancelBannerText,
  isUnfillable,
  lendableMarkets,
  lpRevoked,
  marketDday,
  marketName,
  myOffers,
  offerCollat,
  offerOracleBadge,
  remMicro,
  unfillableText,
} from '../lib/lpOffers.ts';
import type { Tone } from './components.ts';
import { badge, banner, pageHead, table } from './components.ts';
import { lpStats } from './lp-stats.ts';

/** 컨트롤의 고정 id(5장 컨트롤 id, Q14: 구현자가 정함). 행별 [Cancel]은 `cancelId`, 마켓별 [Post offer]는 `postId`로 만든다. */
export const LPO_IDS = {
  viewOpen: 'lpo-view-open',
  viewAll: 'lpo-view-all',
  back: 'lpo-cancel-back',
  close: 'lpo-cancel-close',
  sign: 'lpo-cancel-sign',
} as const;

/** 행별 [Cancel]의 id. */
export function cancelId(orderId: string): string {
  return `lpo-cancel-${orderId}`;
}

/** 마켓별 [Post offer]의 id. */
export function postId(marketId: string): string {
  return `lpo-post-${marketId}`;
}

/** 동작 이름(app.ts의 registerAction). 보기 전환은 `Open`/`All`, [Cancel]·[Sign and cancel]은 오퍼 ID, [Post offer]는 마켓 ID를 값으로 넘긴다. */
export const LPO_ACTIONS = {
  view: 'lpo-view',
  cancel: 'lpo-cancel',
  sign: 'lpo-sign',
  post: 'lpo-post',
} as const;

/** 화면 글자(AC1, AC2, AC12, AC31, AC32, AC34, AC37). */
export const LPO_VIEW_TEXT = {
  title: 'Offers',
  subTail: 'post offers and manage the ones your institution posted',
  revoked: "Your institution's LP approval was revoked — new offers are off.",
  yourOffers: 'Your offers',
  viewOpen: 'Open only',
  viewAll: 'All',
  viewGroup: 'Offer view',
  noOffers: 'No offers',
  note: 'Status: Open · Partially Filled · Filled · Cancelled · Expired. Cancel cannot be undone; taken parts stay in Positions.',
  cancel: 'Cancel',
  postTitle: 'Post offer · markets you can lend to',
  postDesc: 'Borrowers only take offers; approved LPs and Earn vaults only post them. Your offer fills when a borrower takes it.',
  postNote: "Only registered, exposed markets before maturity are listed. Other lenders' offers appear only as the reference in Post offer. Borrowers and positions are not shown.",
  noMarkets: 'No market is open for lending',
  lpOff: 'LP revoked · new offers off',
  blocked: 'New borrows blocked',
  post: 'Post offer',
  back: 'Back',
  sign: 'Sign and cancel',
  unfillable: 'Unfillable',
} as const;

/** Your offers 머리글 9칸(AC12). 마지막은 이름 없는 [Cancel] 칸이다. */
export const LPO_COLUMNS: readonly string[] = ['Offer', 'Market', 'Rate', 'Offered', 'Taken (in Positions)', 'Not yet taken', 'Expires', 'Order Status', ''];

/** Post offer 머리글 6칸(AC35). 마지막은 이름 없는 버튼 자리다. */
export const LPO_POST_COLUMNS: readonly string[] = ['Market', 'Collateral', 'LLTV', 'Maturity', 'Oracle', ''];

/** Order Status 배지 색조(AC15): Filled ok, 열린 오퍼 info, 그 밖 neu. */
export function statusTone(order: Pick<OfferOrder, 'st'>): Tone {
  if (order.st === 'Filled') return 'ok';
  return lpOpen(order) ? 'info' : 'neu';
}

function viewButton(label: string, id: string, value: OfferView, current: OfferView): string {
  return `<button type="button" class="btn sm chip" id="${id}" data-action="${LPO_ACTIONS.view}" data-value="${value}" aria-pressed="${value === current}">${esc(label)}</button>`;
}

/** Rate 칸(AC14): 첫 줄 체인 금리, `req`가 숫자이면(0 포함) 둘째 줄 입력 금리. */
function rateCell(o: OfferOrder): string {
  const req = typeof o.req === 'number' ? `<div class="muted">entered ${esc(fmt(o.req, 2))}%</div>` : '';
  return `<td>${esc(fmt(o.rate, 2))}%${req}</td>`;
}

/** 오퍼 한 행(AC13~AC22, AC38). */
function offerRow(x: MyOffer, data: Pick<OffersData, 'markets' | 'lpBal'>): string {
  const o = x.order;
  const m = data.markets.find((z) => z.id === x.mid);
  const unfill = isUnfillable(o, data.lpBal);
  const status =
    badge(o.st, statusTone(o)) + (unfill ? ` ${badge(LPO_VIEW_TEXT.unfillable, 'warn')}<div class="muted">${esc(unfillableText(o, data.lpBal))}</div>` : '');
  const act = lpOpen(o)
    ? `<button type="button" class="btn sm" id="${esc(cancelId(o.id))}" data-action="${LPO_ACTIONS.cancel}" data-value="${esc(o.id)}">${esc(LPO_VIEW_TEXT.cancel)}</button>`
    : '';
  return (
    `<tr${unfill ? ' class="hl-warn"' : ''}>` +
    `<td class="b">${esc(o.id)}</td>` +
    `<td>${m ? esc(marketName(m)) : ''}</td>` +
    rateCell(o) +
    `<td>${esc(fmt(o.tot, 0))}</td>` +
    `<td>${esc(fmt(o.fill, 0))}</td>` +
    `<td>${esc(fmtMicro(remMicro(o)))}</td>` +
    `<td>${esc(o.exp)}</td>` +
    `<td class="c-st">${status}</td>` +
    `<td>${act}</td>` +
    '</tr>'
  );
}

/** Your offers 카드(R3~R9, R12). */
export function yourOffersCard(data: OffersData, lpa: OffersAccount, view: OfferView): string {
  const T = LPO_VIEW_TEXT;
  const list = myOffers(data, lpa, view);
  const btns =
    `<div class="acts" role="group" aria-label="${esc(T.viewGroup)}">` +
    viewButton(T.viewOpen, LPO_IDS.viewOpen, 'Open', view) +
    viewButton(T.viewAll, LPO_IDS.viewAll, 'All', view) +
    '</div>';
  return (
    '<section class="card lpo-card lpo-offers">' +
    `<div class="ch"><h2>${esc(`${T.yourOffers} · ${fmt(list.length, 0)}`)}</h2>${btns}</div>` +
    table(LPO_COLUMNS, list.map((x) => offerRow(x, data)), T.noOffers) +
    `<div class="muted lpo-note">${esc(T.note)}</div>` +
    '</section>'
  );
}

/** Oracle 칸(AC36). Paused가 Delayed보다 우선한다. */
function oracleCell(m: OfferMarket, data: OffersData): string {
  const c = offerCollat(m.col, data);
  const ob = offerOracleBadge(m.col, data);
  const b = ob ? ` ${badge(ob.text, ob.tone)}` : '';
  return `<td class="c-oracle">${esc(c ? c.oracle : '—')}${b}</td>`;
}

/** 버튼 자리(AC37): LP 승인 해제 → 배지, New Borrow Blocked → 배지, 그 밖 [Post offer]. */
function postSlot(m: OfferMarket, revoked: boolean): string {
  const T = LPO_VIEW_TEXT;
  if (revoked) return badge(T.lpOff, 'neu');
  if (m.blocked) return badge(T.blocked, 'warn');
  return `<button type="button" class="btn sm p" id="${esc(postId(m.id))}" data-action="${LPO_ACTIONS.post}" data-value="${esc(m.id)}">${esc(T.post)}</button>`;
}

/** 마켓 한 행(AC35~AC37). */
function marketRow(m: OfferMarket, data: OffersData, revoked: boolean): string {
  const c = offerCollat(m.col, data);
  return (
    '<tr>' +
    `<td><span class="b">${esc(marketName(m))}</span><br><span class="muted mono">${esc(m.addr)}</span></td>` +
    `<td>${esc(`${m.col} · ${c ? c.type : '—'}`)}</td>` +
    `<td>${esc(m.lltv)}%</td>` +
    `<td>${esc(`${m.mat} · D-${marketDday(m.mat, data.today)}`)}</td>` +
    oracleCell(m, data) +
    `<td class="c-slot">${postSlot(m, revoked)}</td>` +
    '</tr>'
  );
}

/** Post offer 카드(R13~R15). */
export function postOfferCard(data: OffersData, lpa: OffersAccount): string {
  const T = LPO_VIEW_TEXT;
  const list = lendableMarkets(data);
  const revoked = lpRevoked(data.lpList, lpa);
  return (
    '<section class="card lpo-card lpo-post">' +
    `<div class="ch"><h2>${esc(`${T.postTitle} · ${fmt(list.length, 0)}`)}</h2><span class="muted lpo-desc">${esc(T.postDesc)}</span></div>` +
    table(LPO_POST_COLUMNS, list.map((m) => marketRow(m, data, revoked)), T.noMarkets) +
    `<div class="muted lpo-note">${esc(T.postNote)}</div>` +
    '</section>'
  );
}

/** Offers HTML(R1, AC1): 머리 → 요약 4칸 → 승인 해제 배너(해당 시) → Your offers 카드 → Post offer 카드. */
export function lpOffers(data: OffersData & LpData, lpa: OffersAccount, view: OfferView): string {
  const T = LPO_VIEW_TEXT;
  const head = pageHead({ title: T.title, sub: `${lpa.name} · ${T.subTail}` });
  const revoked = lpRevoked(data.lpList, lpa) ? banner(T.revoked, 'bad') : '';
  return head + lpStats(data, lpa) + revoked + yourOffersCard(data, lpa, view) + postOfferCard(data, lpa);
}

/** 취소 확인 모달 제목(AC23). */
export function cancelTitle(orderId: string): string {
  return `Cancel offer · ${orderId}`;
}

/** 취소 확인 모달 본문(AC23, AC24): 경고 배너, [Back], [Sign and cancel]. */
export function cancelBody(order: Pick<OfferOrder, 'id' | 'tot' | 'fill'>): string {
  const T = LPO_VIEW_TEXT;
  return (
    `<div class="banner warn lpo-banner">${esc(cancelBannerText(order))}</div>` +
    '<div class="mf">' +
    `<button type="button" class="btn" id="${LPO_IDS.back}" data-modal="cancel">${esc(T.back)}</button>` +
    `<button type="button" class="btn p" id="${LPO_IDS.sign}" data-action="${LPO_ACTIONS.sign}" data-value="${esc(order.id)}">${esc(T.sign)}</button>` +
    '</div>'
  );
}
