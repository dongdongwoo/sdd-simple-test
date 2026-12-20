// LPC-002 LP Console › Offers 단위 테스트. 내 오퍼 목록, 표시, Unfillable, 게시 가능 마켓, 취소 계산을 본다.
// 화면 조작(보기 전환, 모달, 포커스, 연타, 새로 고침)은 e2e/lpc-002.test.ts가 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LPA, SAMPLE } from '../web/data/sample.ts';
import type { OfferLpRow, OfferView } from '../web/lib/lpOffers.ts';
import {
  LPO_TEXT,
  cancelBannerText,
  cancelOffer,
  cancelReason,
  isUnfillable,
  lendableMarkets,
  lpRevoked,
  myOffers,
  offerViewFromUi,
} from '../web/lib/lpOffers.ts';
import type { AppState, Data } from '../web/lib/state.ts';
import { createState } from '../web/lib/state.ts';
import { LPO_ACTIONS, LPO_COLUMNS, LPO_IDS, cancelBody, cancelId, cancelTitle, lpOffers, postId } from '../web/views/lp-offers.ts';
import { lpStats } from '../web/views/lp-stats.ts';

type Sample = typeof SAMPLE;
const clone = (): Sample => structuredClone(SAMPLE);
const ME = LPA.lp;
const textOf = (html: string): string =>
  html
    .replace(/<br>/g, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim();

/** `class="card lpo-card {kind}"` 카드 HTML. */
function card(html: string, kind: 'lpo-offers' | 'lpo-post'): string {
  const start = html.indexOf(`<section class="card lpo-card ${kind}">`);
  assert.ok(start >= 0, `${kind} 카드가 없다`);
  return html.slice(start, html.indexOf('</section>', start) + '</section>'.length);
}
function title(c: string): string {
  return textOf(/<h2>([\s\S]*?)<\/h2>/.exec(c)?.[1] ?? '');
}
function heads(c: string): string[] {
  return [...c.matchAll(/<th>([^<]*)<\/th>/g)].map((m) => m[1] ?? '');
}
interface Row {
  cls: string;
  cells: string[];
  texts: string[];
}
function rows(c: string): Row[] {
  const body = /<tbody>([\s\S]*?)<\/tbody>/.exec(c)?.[1] ?? '';
  return [...body.matchAll(/<tr([^>]*)>([\s\S]*?)<\/tr>/g)].map((m) => {
    const cells = [...(m[2] ?? '').matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((x) => x[1] ?? '');
    return { cls: /class="([^"]*)"/.exec(m[1] ?? '')?.[1] ?? '', cells, texts: cells.map(textOf) };
  });
}
const offers = (d: Sample | Data, view: OfferView = 'Open'): string => card(lpOffers(d, LPA, view), 'lpo-offers');
const post = (d: Sample): string => card(lpOffers(d, LPA, 'Open'), 'lpo-post');
const ids = (c: string): string[] => rows(c).map((r) => r.texts[0] ?? '');
function order207(d: Pick<Sample, 'lps'>): NonNullable<OfferLpRow['order']> {
  const x = d.lps['MKT-1209'].find((z) => z.order?.id === 'ORD-2207');
  assert.ok(x && x.order);
  return x.order;
}
function rowOf(c: string, id: string): Row {
  const r = rows(c).find((x) => x.texts[0] === id);
  assert.ok(r, `${id} 행이 없다`);
  return r;
}
function stateOf(mut?: (d: Data) => void): AppState {
  const s = createState();
  s.role = 'lp';
  mut?.(s.data);
  return s;
}

// ---- R1, R2 ----

test('AC1: 머리 → 요약 4칸 → Your offers → Post offer 순서, 부제', () => {
  const html = lpOffers(SAMPLE, LPA, 'Open');
  assert.match(html, /^<header class="page-head">/);
  assert.match(html, /<h1 title="Offers">Offers<\/h1>/);
  assert.ok(html.includes('<div class="sub">Institution A · post offers and manage the ones your institution posted</div>'));
  const stats = lpStats(SAMPLE, LPA);
  const iHead = html.indexOf('</header>');
  const iStats = html.indexOf(stats);
  const iOffers = html.indexOf('lpo-offers');
  const iPost = html.indexOf('lpo-post');
  assert.ok(iHead < iStats && iStats < iOffers && iOffers < iPost);
  assert.equal(iStats, iHead + '</header>'.length);
  assert.ok(!html.includes('banner bad'));
});

test('AC2 EX10: 승인 해제(Revoked, 항목 없음)면 요약 4칸 아래, Your offers 위에 배너', () => {
  const text = "Your institution's LP approval was revoked — new offers are off.";
  const d = clone();
  const me = d.lpList.find((z) => z.inv === LPA.inv);
  assert.ok(me);
  me.st = 'Revoked';
  const html = lpOffers(d, LPA, 'Open');
  const b = `<div class="banner bad">${text.replace("'", '&#39;')}</div>`;
  const i = html.indexOf(b);
  assert.ok(i > 0);
  assert.equal(html.indexOf(lpStats(d, LPA)) + lpStats(d, LPA).length, i);
  assert.equal(i + b.length, html.indexOf('<section class="card lpo-card lpo-offers">'));
  const none = clone();
  none.lpList = none.lpList.filter((z) => z.inv !== LPA.inv);
  assert.ok(lpOffers(none, LPA, 'Open').includes(b));
  assert.equal(lpRevoked(none.lpList, LPA), true);
});

test('AC3: Approved면 승인 해제 배너가 없다', () => {
  assert.equal(lpRevoked(SAMPLE.lpList, LPA), false);
  assert.ok(!lpOffers(SAMPLE, LPA, 'All').includes('approval was revoked'));
});

// ---- R3, R4 ----

test('AC4 AC5 EX3: 다른 기관 오퍼와 order가 null인 행은 어느 보기에도 없다', () => {
  for (const v of ['Open', 'All'] as const) {
    const c = offers(SAMPLE, v);
    assert.ok(!c.includes('ORD-2210'));
    assert.ok(!c.includes('ORD-2188'));
  }
  const d = clone();
  (d.lps['MKT-1209'] as OfferLpRow[]).push({ lp: ME, order: null, sup: 5, recv: 5, st: 'Active' });
  assert.equal(rows(offers(d, 'All')).length, 4);
  assert.equal(myOffers(d, LPA, 'All').length, 4);
});

test('AC6 EX2: 행 순서는 lps 마켓 키 순서, 그 안의 배열 순서', () => {
  assert.deepEqual(ids(offers(SAMPLE, 'All')), ['ORD-2101', 'ORD-2207', 'ORD-2195', 'ORD-2040']);
  const d = clone();
  const lps = d.lps as Record<string, OfferLpRow[]>;
  lps['MKT-1120'] = [{ lp: ME, order: { id: 'ORD-9', rate: 9, fill: 0, tot: 10, exp: '11-30', st: 'Open' }, sup: 0, recv: 0, st: null }];
  assert.deepEqual(ids(offers(d, 'All')), ['ORD-2101', 'ORD-2207', 'ORD-2195', 'ORD-2040', 'ORD-9']);
  assert.deepEqual(ids(offers(d, 'Open')), ['ORD-2207', 'ORD-9']);
});

test('AC7: ui 값이 없거나 다른 값이면 Open only(aria-pressed)', () => {
  assert.equal(offerViewFromUi(undefined), 'Open');
  assert.equal(offerViewFromUi('x'), 'Open');
  assert.equal(offerViewFromUi('Open'), 'Open');
  assert.equal(offerViewFromUi('All'), 'All');
  const c = offers(SAMPLE, 'Open');
  assert.match(c, new RegExp(`id="${LPO_IDS.viewOpen}"[^>]*aria-pressed="true">Open only<`));
  assert.match(c, new RegExp(`id="${LPO_IDS.viewAll}"[^>]*aria-pressed="false">All<`));
  const a = offers(SAMPLE, 'All');
  assert.match(a, new RegExp(`id="${LPO_IDS.viewOpen}"[^>]*aria-pressed="false"`));
  assert.match(a, new RegExp(`id="${LPO_IDS.viewAll}"[^>]*aria-pressed="true"`));
  assert.match(c, new RegExp(`data-action="${LPO_ACTIONS.view}" data-value="Open"`));
  assert.match(c, new RegExp(`data-action="${LPO_ACTIONS.view}" data-value="All"`));
});

test('AC8 AC9: Open only는 열린 오퍼만, All은 모든 상태', () => {
  const d = clone();
  const lps = d.lps as Record<string, OfferLpRow[]>;
  lps['MKT-1120'] = ['Open', 'Partially Filled', 'Filled', 'Cancelled', 'Expired'].map((st, i) => ({
    lp: ME,
    order: { id: `ORD-X${i}`, rate: 9, fill: 0, tot: 10, exp: '11-30', st },
    sup: 0,
    recv: 0,
    st: null,
  }));
  assert.deepEqual(ids(offers(d, 'Open')), ['ORD-2207', 'ORD-X0', 'ORD-X1']);
  assert.equal(rows(offers(d, 'All')).length, 9);
});

test('AC10 AC32 E14: 제목 건수는 현재 보기의 행 수이고 상한이 없다', () => {
  assert.equal(title(offers(SAMPLE, 'Open')), 'Your offers · 1');
  assert.equal(title(offers(SAMPLE, 'All')), 'Your offers · 4');
  const d = clone();
  const lps = d.lps as Record<string, OfferLpRow[]>;
  lps['MKT-1120'] = Array.from({ length: 1200 }, (_, i) => ({
    lp: ME,
    order: { id: `ORD-M${i}`, rate: 9, fill: 0, tot: 1, exp: '11-30', st: 'Cancelled' },
    sup: 0,
    recv: 0,
    st: null,
  }));
  const c = offers(d, 'All');
  assert.equal(rows(c).length, 1204);
  assert.equal(title(c), 'Your offers · 1,204');
});

test('AC11: 보기를 바꿔도 Post offer 카드가 같다', () => {
  assert.equal(card(lpOffers(SAMPLE, LPA, 'Open'), 'lpo-post'), card(lpOffers(SAMPLE, LPA, 'All'), 'lpo-post'));
});

// ---- R5~R9 ----

test('AC12: 머리글 9칸, 8번째는 Order Status', () => {
  assert.deepEqual(heads(offers(SAMPLE)), ['Offer', 'Market', 'Rate', 'Offered', 'Taken (in Positions)', 'Not yet taken', 'Expires', 'Order Status', '']);
  assert.deepEqual([...LPO_COLUMNS], heads(offers(SAMPLE)));
});

test('AC13 AC14 AC15 AC16 AC18 AC20 AC22 EX1: 초기 데이터 Open only 한 행', () => {
  const r = rows(offers(SAMPLE));
  assert.equal(r.length, 1);
  const x = r[0];
  assert.ok(x);
  assert.equal(x.cells.length, 9);
  assert.deepEqual(x.texts.slice(0, 8), ['ORD-2207', 'ACRED · 2026-12-09', '9.18% entered 9.10%', '500,000', '200,000', '300,000', '11-20', 'Partially Filled']);
  assert.ok(x.cells[7]?.includes('<span class="badge info">Partially Filled</span>'));
  assert.ok(!x.cells[7]?.includes('Unfillable'));
  assert.equal(x.cls, '');
  assert.equal(x.texts[8], 'Cancel');
  assert.ok(x.cells[8]?.includes(`id="${cancelId('ORD-2207')}"`));
});

test('AC13 AC15 AC16 AC21 EX2: All 보기의 닫힌 오퍼', () => {
  const c = offers(SAMPLE, 'All');
  const a = rowOf(c, 'ORD-2101');
  assert.deepEqual(a.texts, ['ORD-2101', 'ACRED · 2026-12-09', '9.00%', '1,500,000', '1,500,000', '0', '10-05', 'Filled', '']);
  assert.ok(a.cells[7]?.includes('badge ok'));
  const b = rowOf(c, 'ORD-2195');
  assert.deepEqual(b.texts, ['ORD-2195', 'ACRED · 2026-12-09', '9.50%', '250,000', '0', '250,000', '11-25', 'Cancelled', '']);
  assert.ok(b.cells[7]?.includes('badge neu'));
  const e = rowOf(c, 'ORD-2040');
  assert.deepEqual(e.texts, ['ORD-2040', 'ACRED · 2026-10-31', '9.80%', '300,000', '300,000', '0', '10-03', 'Filled', '']);
  for (const r of rows(c)) assert.equal(r.cells.length, 9);
  assert.ok(!c.includes('Change rate'));
});

test('AC15: Expired는 neu', () => {
  const d = clone();
  order207(d).st = 'Expired';
  const r = rowOf(offers(d, 'All'), 'ORD-2207');
  assert.ok(r.cells[7]?.includes('<span class="badge neu">Expired</span>'));
  assert.equal(r.texts[5], '300,000');
  assert.equal(r.texts[8], '');
});

test('AC14 EX16: req null·없음은 한 줄, 0은 entered 0.00%', () => {
  const n = clone();
  (order207(n) as { req?: number | null }).req = null;
  assert.equal(rowOf(offers(n), 'ORD-2207').cells[2], '9.18%');
  const z = clone();
  order207(z).req = 0;
  assert.equal(rowOf(offers(z), 'ORD-2207').cells[2], '9.18%<div class="muted">entered 0.00%</div>');
  const u = clone();
  delete (order207(u) as { req?: number }).req;
  assert.equal(rowOf(offers(u), 'ORD-2207').cells[2], '9.18%');
});

test('AC17 EX4: 남은 금액 > lpBal이면 Unfillable 배지, 보조 줄, 행 경고 강조', () => {
  const d = clone();
  d.lpBal = 250000;
  const r = rowOf(offers(d), 'ORD-2207');
  assert.equal(r.cls, 'hl-warn');
  assert.equal(
    r.cells[7],
    '<span class="badge info">Partially Filled</span> <span class="badge warn">Unfillable</span><div class="muted">Wallet 250,000 USDC &lt; unfilled 300,000 — takes revert until topped up</div>',
  );
});

test('AC18 EX5 E10: 남은 금액 = lpBal이면 Unfillable 아님, 닫힌 오퍼도 아님', () => {
  const d = clone();
  d.lpBal = 300000;
  const r = rowOf(offers(d), 'ORD-2207');
  assert.equal(r.cls, '');
  assert.ok(!r.cells[7]?.includes('Unfillable'));
  const z = clone();
  z.lpBal = 0;
  const all = offers(z, 'All');
  for (const id of ['ORD-2101', 'ORD-2195', 'ORD-2040']) {
    const x = rowOf(all, id);
    assert.equal(x.cls, '');
    assert.ok(!x.cells[7]?.includes('Unfillable'));
  }
  assert.equal(isUnfillable({ st: 'Cancelled', tot: 10, fill: 0 }, 0), false);
});

test('AC19: 오퍼마다 따로 비교하고 남은 금액을 더하지 않는다', () => {
  const d = clone();
  const lps = d.lps as Record<string, OfferLpRow[]>;
  lps['MKT-1120'] = [{ lp: ME, order: { id: 'ORD-Y', rate: 9, fill: 0, tot: 200000, exp: '11-30', st: 'Open' }, sup: 0, recv: 0, st: null }];
  d.lpBal = 300000; // 300,000 + 200,000 > 300,000 이지만 각각은 넘지 않는다
  const c = offers(d);
  assert.ok(!c.includes('Unfillable'));
  d.lpBal = 250000;
  const c2 = offers(d);
  assert.equal(rowOf(c2, 'ORD-2207').cls, 'hl-warn');
  assert.equal(rowOf(c2, 'ORD-Y').cls, '');
});

test('AC16 AC17 AC18 EX14: 금액은 최소 단위 정수로 비교하고 표시할 때 한 번 반올림', () => {
  const d = clone();
  const o = order207(d);
  o.tot = 1.1;
  o.fill = 0.2;
  d.lpBal = 0.9;
  const r = rowOf(offers(d), 'ORD-2207');
  assert.equal(r.cls, '');
  assert.deepEqual(r.texts.slice(3, 6), ['1', '0', '1']);
  assert.ok(!r.cells[7]?.includes('Unfillable'));
  d.lpBal = 0.899999;
  const r2 = rowOf(offers(d), 'ORD-2207');
  assert.equal(r2.cls, 'hl-warn');
  assert.ok(r2.texts[7]?.includes('Unfillable'));
  assert.ok(r2.texts[7]?.endsWith('Wallet 1 USDC < unfilled 1 — takes revert until topped up'));
});

test('AC20 EX10: 승인 해제여도 열린 오퍼의 [Cancel]이 있다', () => {
  const d = clone();
  const me = d.lpList.find((z) => z.inv === LPA.inv);
  assert.ok(me);
  me.st = 'Revoked';
  assert.equal(rowOf(offers(d), 'ORD-2207').texts[8], 'Cancel');
});

test('AC38 EX15 E12: exp가 지나도 저장된 st 그대로 열린 오퍼로 다룬다', () => {
  const d = clone();
  order207(d).exp = '11-10';
  const c = offers(d);
  assert.equal(title(c), 'Your offers · 1');
  const r = rowOf(c, 'ORD-2207');
  assert.ok(r.cells[7]?.includes('<span class="badge info">Partially Filled</span>'));
  assert.equal(r.texts[8], 'Cancel');
  d.lpBal = 1;
  assert.equal(rowOf(offers(d), 'ORD-2207').cls, 'hl-warn');
});

// ---- R12 ----

test('AC31: 안내 문장, Change rate 문장 없음', () => {
  const c = offers(SAMPLE);
  const t = textOf(c);
  assert.ok(t.includes('Status: Open · Partially Filled · Filled · Cancelled · Expired.'));
  assert.ok(t.includes('Cancel cannot be undone; taken parts stay in Positions.'));
  assert.ok(!t.includes('Change rate'));
});

test('AC32 E3: 보일 오퍼가 없으면 · 0과 No offers', () => {
  const d = clone();
  order207(d).st = 'Cancelled';
  const c = offers(d);
  assert.equal(title(c), 'Your offers · 0');
  assert.ok(c.includes('<td colspan="9" class="empty">No offers</td>'));
});

// ---- R13~R15 ----

test('AC33 AC34 AC35 AC36 AC37 EX9: 초기 데이터 Post offer 카드', () => {
  const c = post(SAMPLE);
  assert.equal(title(c), 'Post offer · markets you can lend to · 5');
  assert.deepEqual(heads(c), ['Market', 'Collateral', 'LLTV', 'Maturity', 'Oracle', '']);
  const t = rows(c).map((r) => r.texts);
  assert.deepEqual(t, [
    ['tAAPL · 2026-12-31 0x6e1f…d2a8', 'tAAPL · DAP-issued', '55%', '2026-12-31 · D-44', 'Chainlink Price Feed Paused', 'Post offer'],
    ['ACRED · 2026-11-20 0x3c4d…77e0', 'ACRED · DAP-issued', '55%', '2026-11-20 · D-3', 'Chainlink NAV', 'Post offer'],
    ['ACRED · 2026-12-09 0x1a2b…9f3c', 'ACRED · DAP-issued', '55%', '2026-12-09 · D-22', 'Chainlink NAV', 'Post offer'],
    ['ACRED · 2027-03-09 0x5c6d…aa01', 'ACRED · DAP-issued', '55%', '2027-03-09 · D-112', 'Chainlink NAV', 'Post offer'],
    ['BUIDL · 2027-03-09 0x7e8f…b210', 'BUIDL · External', '50%', '2027-03-09 · D-112', 'Chainlink NAV Delayed', 'New borrows blocked'],
  ]);
  const r = rows(c);
  assert.ok(r[0]?.cells[4]?.includes('<span class="badge bad">Paused</span>'));
  assert.ok(r[4]?.cells[4]?.includes('<span class="badge warn">Delayed</span>'));
  assert.ok(r[4]?.cells[5]?.includes('<span class="badge warn">New borrows blocked</span>'));
  assert.ok(!r[4]?.cells[5]?.includes('<button'));
  assert.ok(r[0]?.cells[0]?.includes('<span class="muted mono">0x6e1f…d2a8</span>'));
  assert.ok(r[1]?.cells[5]?.includes(`id="${postId('MKT-1120')}" data-action="${LPO_ACTIONS.post}" data-value="MKT-1120"`));
  const all = textOf(c);
  assert.ok(all.includes('Borrowers only take offers; approved LPs and Earn vaults only post them. Your offer fills when a borrower takes it.'));
  assert.ok(
    all.includes("Only registered, exposed markets before maturity are listed. Other lenders' offers appear only as the reference in Post offer. Borrowers and positions are not shown."),
  );
  assert.ok(!c.includes('MKT-1031') && !c.includes('0x2b7a'));
  assert.ok(!c.includes('0x9a0b') && !c.includes('0x4e2c'));
});

test('AC33: Exposed false, Pending, blocked 마켓', () => {
  const d = clone();
  const m = d.markets.find((x) => x.id === 'MKT-1120');
  assert.ok(m);
  m.exposed = false;
  assert.ok(!lendableMarkets(d).some((x) => x.id === 'MKT-1120'));
  const p = clone();
  p.requests.push({ id: 'REQ-L-0099', type: 'mkt_register', target: 'x', payload: { id: 'MKT-0909' } as never, summary: '', by: 'ops', at: '', status: 'In Review' });
  assert.ok(!lendableMarkets(p).some((x) => x.id === 'MKT-0909'));
  assert.ok(lendableMarkets(SAMPLE).some((x) => x.id === 'MKT-0309B'));
});

test('AC33 AC34 EX11 E11: 만기일 당일과 지난 날은 Matured로 빠진다', () => {
  for (const mat of ['2026-11-17', '2026-11-16']) {
    const d = clone();
    const m = d.markets.find((x) => x.id === 'MKT-1120');
    assert.ok(m);
    m.mat = mat;
    const c = post(d);
    assert.equal(title(c), 'Post offer · markets you can lend to · 4');
    assert.ok(!c.includes('0x3c4d'));
  }
});

test('AC33 AC35 EX13: 13:00 UTC 기준, 당일은 빠지고 다음 날은 D-1', () => {
  const d = clone();
  d.today = '2026-11-17T13:00:00Z';
  const m = d.markets.find((x) => x.id === 'MKT-1120');
  assert.ok(m);
  m.mat = '2026-11-17';
  assert.equal(title(post(d)), 'Post offer · markets you can lend to · 4');
  m.mat = '2026-11-18';
  const c = post(d);
  assert.equal(title(c), 'Post offer · markets you can lend to · 5');
  assert.equal(rows(c)[1]?.texts[3], '2026-11-18 · D-1');
  d.today = '2026-11-17T23:59:00Z';
  assert.equal(rows(post(d))[1]?.texts[3], '2026-11-18 · D-1');
});

test('AC34 E4: 대상 마켓이 없으면 · 0과 No market is open for lending', () => {
  const d = clone();
  for (const m of d.markets) m.exposed = false;
  const c = post(d);
  assert.equal(title(c), 'Post offer · markets you can lend to · 0');
  assert.ok(c.includes('<td colspan="6" class="empty">No market is open for lending</td>'));
});

test('AC35 AC36 E5: 담보가 collat에 없으면 {col} · —, Oracle —, 배지는 판정대로', () => {
  const d = clone();
  d.collat = d.collat.filter((c) => c.a !== 'tAAPL');
  const r = rows(post(d))[0];
  assert.equal(r?.texts[1], 'tAAPL · —');
  assert.equal(r?.texts[4], '— Paused');
  d.oraclePaused.tAAPL = false;
  const r2 = rows(post(d))[0];
  // 담보 항목이 없어 24/5 피드로 보지 않으므로 지연을 센다
  assert.equal(r2?.texts[4], '— Delayed');
});

test('AC36 EX12: 24/5 피드는 장외 지연을 세지 않는다', () => {
  const d = clone();
  d.oraclePaused.tAAPL = false;
  d.equityOpen = false;
  assert.equal(rows(post(d))[0]?.cells[4], 'Chainlink Price Feed');
  d.equityOpen = true;
  assert.equal(rows(post(d))[0]?.cells[4], 'Chainlink Price Feed <span class="badge warn">Delayed</span>');
  const k = clone();
  delete (k.oraclePaused as Record<string, boolean>)['tAAPL'];
  delete (k.oracleDelay as Record<string, boolean>)['tAAPL'];
  assert.equal(rows(post(k))[0]?.cells[4], 'Chainlink Price Feed');
});

test('AC37 EX10 E6: 승인 해제면 모든 버튼 자리가 LP revoked 배지(neu)', () => {
  const d = clone();
  const me = d.lpList.find((z) => z.inv === LPA.inv);
  assert.ok(me);
  me.st = 'Revoked';
  const c = post(d);
  const r = rows(c);
  assert.equal(r.length, 5);
  for (const x of r) assert.equal(x.cells[5], '<span class="badge neu">LP revoked · new offers off</span>');
  assert.ok(!c.includes('<button'));
});

// ---- R10, R11 ----

test('AC23 AC24 EX6: 모달 제목, 배너(fill > 0), [Back], [Sign and cancel]', () => {
  assert.equal(cancelTitle('ORD-2207'), 'Cancel offer · ORD-2207');
  const body = cancelBody(order207(clone()));
  assert.ok(
    body.includes(
      '<div class="banner warn lpo-banner">Cancelling cannot be undone. 300,000 USDC not yet taken will no longer be available to borrowers. The 200,000 USDC already taken stays in Positions.</div>',
    ),
  );
  assert.ok(body.includes(`id="${LPO_IDS.back}" data-modal="cancel">Back</button>`));
  assert.ok(body.includes(`id="${LPO_IDS.sign}" data-action="${LPO_ACTIONS.sign}" data-value="ORD-2207">Sign and cancel</button>`));
});

test('AC24 EX7: fill이 0이면 둘째 문장이 없다', () => {
  assert.equal(
    cancelBannerText({ tot: 250000, fill: 0 }),
    'Cancelling cannot be undone. 250,000 USDC not yet taken will no longer be available to borrowers.',
  );
});

test('AC26 AC27 AC28 AC29 EX8: [Sign and cancel] 결과', () => {
  const s = stateOf();
  const before = structuredClone(s.data);
  const nowMs = Date.UTC(2026, 0, 1, 0, 12, 0);
  const r = cancelOffer(s, LPA, 'ORD-2207', nowMs);
  const reason = 'ORD-2207 · ACRED · 2026-12-09 · 300,000 USDC not taken · 1 tx';
  assert.deepEqual(r, { kind: 'cancelled', reason });
  const row = s.data.lps['MKT-1209'][1];
  assert.ok(row && row.order);
  assert.deepEqual(row.order, { ...before.lps['MKT-1209'][1]?.order, st: 'Cancelled' });
  assert.deepEqual({ ...row, order: null }, { ...before.lps['MKT-1209'][1], order: null });
  assert.equal(s.data.lpBal, 420000);
  // 다른 오퍼와 다른 데이터는 그대로다
  const after = structuredClone(s.data);
  (after.lps['MKT-1209'][1] as OfferLpRow).order = before.lps['MKT-1209'][1]?.order ?? null;
  after.audit = [];
  after.lpEvents = before.lpEvents;
  assert.deepEqual(after, before);
  assert.equal(s.data.audit.length, 1);
  assert.deepEqual(s.data.audit[0], { at: '11-17 08:12', who: 'Mira Hassan', role: 'LP user · Institution A', action: 'LP · Offer cancelled', target: 'INV-L001', reason });
  assert.equal(s.data.lpEvents.length, before.lpEvents.length + 1);
  assert.deepEqual(s.data.lpEvents[0], ['11-17 08:12', 'Offer cancelled', reason]);
  assert.equal(cancelReason({ id: 'ORD-2207', tot: 500000, fill: 200000 }, { col: 'ACRED', mat: '2026-12-09' }), reason);
  // 화면: Open only는 0건, All은 Cancelled(neu)이고 [Cancel] 없음
  assert.equal(title(offers(s.data, 'Open')), 'Your offers · 0');
  const all = offers(s.data, 'All');
  assert.equal(title(all), 'Your offers · 4');
  const x = rowOf(all, 'ORD-2207');
  assert.ok(x.cells[7]?.includes('<span class="badge neu">Cancelled</span>'));
  assert.equal(x.texts[8], '');
  assert.equal(LPO_TEXT.cancelledToast, 'Offer cancelled');
});

test('AC39 EX17 E9 E13: 실행 순간 열린 오퍼가 아니거나 없으면 아무것도 바꾸지 않는다', () => {
  const cases: Array<(d: Data) => void> = [
    (d) => {
      const o = order207(d);
      o.st = 'Filled';
      o.fill = 500000;
    },
    (d) => {
      order207(d).st = 'Cancelled';
    },
    (d) => {
      order207(d).st = 'Expired';
    },
    (d) => {
      d.lps['MKT-1209'] = d.lps['MKT-1209'].filter((z) => z.order?.id !== 'ORD-2207');
    },
  ];
  for (const mut of cases) {
    const s = stateOf(mut);
    const before = structuredClone(s.data);
    assert.deepEqual(cancelOffer(s, LPA, 'ORD-2207', 0), { kind: 'stale' });
    assert.deepEqual(s.data, before);
  }
  assert.equal(LPO_TEXT.staleToast, 'Changed by another action. Try again.');
});

test('AC39 E7: 다른 기관의 오퍼 ID, 없는 ID는 바꾸지 않는다', () => {
  for (const id of ['ORD-2210', 'ORD-0000']) {
    const s = stateOf();
    const before = structuredClone(s.data);
    assert.deepEqual(cancelOffer(s, LPA, id, 0), { kind: 'stale' });
    assert.deepEqual(s.data, before);
  }
});

test('AC40: 같은 오퍼를 두 번 실행해도 한 번만 반영된다', () => {
  const s = stateOf();
  const n = s.data.lpEvents.length;
  assert.equal(cancelOffer(s, LPA, 'ORD-2207', 0).kind, 'cancelled');
  assert.equal(cancelOffer(s, LPA, 'ORD-2207', 0).kind, 'stale');
  assert.equal(s.data.audit.length, 1);
  assert.equal(s.data.lpEvents.length, n + 1);
});

test('AC41 EX18: 기록 금액은 실행 시점의 tot − fill', () => {
  const s = stateOf((d) => {
    order207(d).fill = 250000;
  });
  const r = cancelOffer(s, LPA, 'ORD-2207', 0);
  const reason = 'ORD-2207 · ACRED · 2026-12-09 · 250,000 USDC not taken · 1 tx';
  assert.deepEqual(r, { kind: 'cancelled', reason });
  assert.equal(order207(s.data).st, 'Cancelled');
  assert.equal(s.data.audit[0]?.reason, reason);
  assert.equal(s.data.lpEvents[0]?.[2], reason);
});

test('AC42: 취소는 화면 상태에만 남고 예시 데이터(SAMPLE)는 바뀌지 않는다', () => {
  const s = stateOf();
  cancelOffer(s, LPA, 'ORD-2207', 0);
  assert.equal(order207(SAMPLE).st, 'Partially Filled');
  assert.equal(order207(createState().data).st, 'Partially Filled');
  assert.equal(createState().data.audit.length, 0);
});

test('6장: 데이터 글자는 esc()를 거친다', () => {
  const d = clone();
  const o = order207(d);
  o.id = '<b>&x';
  o.exp = '"e"';
  const c = offers(d);
  assert.ok(c.includes('&lt;b&gt;&amp;x'));
  assert.ok(c.includes('&quot;e&quot;'));
  assert.ok(!c.includes('<b>&x'));
  const m = d.markets.find((x) => x.id === 'MKT-1120');
  assert.ok(m);
  m.addr = '<i>';
  assert.ok(post(d).includes('&lt;i&gt;'));
});

test('5장 Q14: 컨트롤 고정 id와 HTML 구조', () => {
  assert.equal(cancelId('ORD-2207'), 'lpo-cancel-ORD-2207');
  assert.equal(postId('MKT-1120'), 'lpo-post-MKT-1120');
  const html = lpOffers(SAMPLE, LPA, 'Open');
  const stats = lpStats(SAMPLE, LPA);
  // 승인 상태에서는 요약 4칸 바로 뒤에 Your offers 카드가 온다(AC1, AC3)
  assert.equal(html.indexOf('<section class="card lpo-card lpo-offers">'), html.indexOf(stats) + stats.length);
  const c = offers(SAMPLE);
  assert.ok(
    c.includes(
      '<div class="acts" role="group" aria-label="Offer view"><button type="button" class="btn sm chip" id="lpo-view-open" data-action="lpo-view" data-value="Open" aria-pressed="true">Open only</button><button type="button" class="btn sm chip" id="lpo-view-all" data-action="lpo-view" data-value="All" aria-pressed="false">All</button></div></div>',
    ),
  );
  assert.ok(c.includes('<tbody><tr><td class="b">ORD-2207</td>'));
  assert.ok(c.includes('id="lpo-cancel-ORD-2207" data-action="lpo-cancel" data-value="ORD-2207">Cancel</button>'));
  assert.ok(post(SAMPLE).includes('id="lpo-post-MKT-1120"'));
  const body = cancelBody(order207(clone()));
  assert.ok(body.includes('</div><div class="mf"><button type="button" class="btn" id="lpo-cancel-back"'));
  assert.ok(body.endsWith('Sign and cancel</button></div>'));
});

test('AC39 E7: 로그인 기관에 order가 null인 행이 있어도 없는 ID는 바꾸지 않는다', () => {
  const s = stateOf((d) => {
    (d.lps['MKT-1209'] as OfferLpRow[]).unshift({ lp: ME, order: null, sup: 1, recv: 1, st: 'Active' });
  });
  const before = structuredClone(s.data);
  assert.deepEqual(cancelOffer(s, LPA, 'ORD-0000', 0), { kind: 'stale' });
  assert.deepEqual(s.data, before);
  assert.equal(cancelOffer(s, LPA, 'ORD-2207', 0).kind, 'cancelled');
});
