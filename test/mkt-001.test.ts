// MKT-001 Markets › Market List 단위 테스트. 화면 HTML 문자열과 계산 함수를 검사한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE } from '../web/data/sample.ts';
import type { MktData, MktFilter, MktMarket, MktRequest } from '../web/lib/markets.ts';
import {
  collateralOptions,
  defaultMktFilter,
  filterMarkets,
  marketStatus,
  mktDday,
  mktDdl,
  mktFilterFromUi,
  utilizationText,
} from '../web/lib/markets.ts';
import { MKT_COLUMNS, MKT_IDS, marketsHtml, marketsResultsHtml } from '../web/views/markets.ts';

const unesc = (s: string): string =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = (s: string): string => unesc(s.replace(/<br>/g, '\n').replace(/<[^>]+>/g, ''));

/** 테스트에서 값을 바꿀 수 있는 데이터 모양. */
type MutData = MktData & {
  oracleDelay: Record<string, boolean>;
  oraclePaused: Record<string, boolean>;
  markets: MktMarket[];
  requests: MktRequest[];
  positions: Array<{ mkt: string; status: string }>;
};

function data(patch: (d: MutData) => void = () => undefined): MktData {
  const d = structuredClone(SAMPLE) as unknown as MutData;
  patch(d);
  return d;
}

function f(patch: Partial<MktFilter> = {}): MktFilter {
  return { ...defaultMktFilter(), ...patch };
}

function mkt(d: MktData, id: string): MktMarket {
  const m = d.markets.find((x) => x.id === id);
  if (!m) throw new Error(id);
  return m;
}

interface Row {
  html: string;
  /** 행의 `data-value`(Pending 행은 없음). */
  value: string | null;
  cells: string[];
  cellHtml: string[];
}

function rows(html: string): Row[] {
  const body = html.slice(html.indexOf('<tbody>') + 7, html.indexOf('</tbody>'));
  return body
    .split('<tr')
    .slice(1)
    .filter((r) => !r.includes('class="empty"'))
    .map((r) => {
      const cellHtml = r.split('<td').slice(1).map((c) => c.slice(c.indexOf('>') + 1, c.lastIndexOf('</td>')));
      const v = /data-value="([^"]*)"/.exec(r.slice(0, r.indexOf('>')));
      return { html: `<tr${r}`, value: v ? unesc(v[1] ?? '') : null, cells: cellHtml.map(text), cellHtml };
    });
}

function results(d: MktData, filter: MktFilter = f()): string {
  return marketsResultsHtml({ data: d, filter });
}

function rowOf(d: MktData, id: string, filter: MktFilter = f()): Row {
  const addr = mkt(d, id).addr;
  const r = rows(results(d, filter)).find((x) => x.cells[0]?.endsWith(addr));
  if (!r) throw new Error(`행 없음 ${id}`);
  return r;
}

/** 걸러진 행의 마켓 id(데이터 `addr`로 찾는다). */
function ids(d: MktData, filter: MktFilter = f()): string[] {
  return rows(results(d, filter)).map((r) => {
    const m = d.markets.find((x) => r.cells[0]?.endsWith(x.addr));
    return m ? m.id : '?';
  });
}

const h2 = (html: string): string => text(/<h2>(.*?)<\/h2>/.exec(html)?.[1] ?? '');
const EX1 = ['MKT-1031', 'MKT-T1231', 'MKT-1120', 'MKT-1209', 'MKT-0309A', 'MKT-0309B'];
const C = { market: 0, collat: 1, lltv: 2, oracle: 3, maturity: 4, bs: 5, pos: 6, blk: 7, exp: 8, status: 9 };

function selectOptions(html: string, id: string): string[] {
  const m = new RegExp(`<select id="${id}"[^>]*>(.*?)</select>`).exec(html);
  if (!m) throw new Error(id);
  return [...(m[1] ?? '').matchAll(/<option value="[^"]*"[^>]*>(.*?)<\/option>/g)].map((x) => unesc(x[1] ?? ''));
}
function selected(html: string, id: string): string {
  const m = new RegExp(`<select id="${id}"[^>]*>(.*?)</select>`).exec(html);
  return unesc(/<option value="([^"]*)" selected>/.exec(m?.[1] ?? '')?.[1] ?? '');
}

// ---- 머리 · 탭 ----

test('AC1: H1 Markets, 주 버튼 + Register market, 탭 Markets · Gates 순서, Markets 탭 선택', () => {
  const h = marketsHtml({ data: data(), tab: 'Markets', filter: f() });
  assert.match(h, /<h1 title="Markets">Markets<\/h1>/);
  // MKT-003 Q21: 버튼이 Register market 모달을 여는 동작을 단다.
  assert.match(h, /<button type="button" class="btn p" id="mkt-register" data-action="mkt-register">\+ Register market<\/button>/);
  const tabs = [...h.matchAll(/data-tab="([^"]+)" aria-selected="(true|false)"/g)].map((x) => [x[1], x[2]]);
  assert.deepEqual(tabs, [['Markets', 'true'], ['Gates', 'false']]);
  assert.ok(h.indexOf('<h1') < h.indexOf('mkt-register') && h.indexOf('mkt-register') < h.indexOf('role="tablist"'));
});

test('AC2: [+ Register market]은 disabled가 아니고 Register market 모달을 여는 동작이 붙어 있다(MKT-003 Q21)', () => {
  const h = marketsHtml({ data: data(), tab: 'Markets', filter: f() });
  const btn = /<button[^>]*id="mkt-register"[^>]*>/.exec(h)?.[0] ?? '';
  assert.ok(btn);
  assert.ok(!btn.includes('disabled'));
  assert.ok(btn.includes('data-action="mkt-register"'));
  assert.ok(!btn.includes('data-modal'));
});

test('AC3: Gates 탭은 머리 · 탭 줄과 Gates 탭 내용(MKT-004)이 보이고 Markets 탭의 필터와 표가 없다', () => {
  const h = marketsHtml({ data: data(), tab: 'Gates', filter: f({ q: '0x7' }) });
  assert.match(h, /<h1 title="Markets">Markets<\/h1>/);
  assert.ok(h.includes('id="mkt-register"'));
  assert.match(h, /data-tab="Gates" aria-selected="true"/);
  assert.ok(!h.includes('Not built yet.'));
  assert.ok(h.includes('class="card gate-card"'));
  assert.ok(!h.includes('mkt-card'));
  assert.ok(!h.includes('data-filters'));
  assert.ok(!h.includes(`id="${MKT_IDS.q}"`));
});

test('AC4: Markets 탭은 필터와 목록 표가 보인다', () => {
  const h = marketsHtml({ data: data(), tab: 'Markets', filter: f() });
  assert.match(h, /data-tab="Markets" aria-selected="true"/);
  assert.ok(h.includes('data-filters'));
  assert.ok(h.includes('<table'));
  assert.ok(!h.includes('Not built yet.'));
});

// ---- 목록 · 상태 ----

test('AC5 AC6 AC19 EX1: 초기 필터에서 6행이 데이터 순서, Unregistered 없음, "Markets · 6"', () => {
  const d = data();
  assert.deepEqual(ids(d), EX1);
  assert.equal(h2(results(d)), 'Markets · 6');
});

test('AC6: 정렬하지 않고 데이터 순서를 따른다(순서를 바꾸면 그대로 따라간다)', () => {
  const d = data((x) => {
    x.markets = [...x.markets].reverse();
  });
  assert.deepEqual(ids(d), [...EX1].reverse());
});

test('AC7 EX20: In Review mkt_register 요청이 있는 Unregistered 마켓은 Pending 행', () => {
  const d = data((x) => {
    x.requests.push({ type: 'mkt_register', target: 'MKT-0909', payload: { id: 'MKT-0909' }, status: 'In Review' } as MktRequest);
  });
  assert.equal(marketStatus(mkt(d, 'MKT-0909'), d), 'Pending');
  assert.deepEqual(ids(d), [...EX1, 'MKT-0909']);
  const r = rowOf(d, 'MKT-0909');
  assert.equal(r.cells[C.market], 'ACRED · 2027-09-09\n0x9a0b…cc12');
  assert.equal(r.cells[C.maturity], '2027-09-09 · D-296');
  assert.equal(r.cells[C.bs], '—');
  assert.equal(r.cells[C.pos], '0');
  assert.equal(r.cells[C.blk], '— Pending');
  assert.equal(r.cells[C.exp], '—');
  assert.equal(r.cellHtml[C.status], '<span class="badge warn">Pending</span>');
});

test('AC7 6장: 같은 마켓의 In Review 등록 요청이 여러 건이어도 행은 하나', () => {
  const d = data((x) => {
    for (let i = 0; i < 2; i++) x.requests.push({ type: 'mkt_register', target: 'MKT-0909', payload: { id: 'MKT-0909' }, status: 'In Review' } as MktRequest);
  });
  assert.equal(ids(d).filter((x) => x === 'MKT-0909').length, 1);
});

test('AC5 EX21 6장: 등록 요청이 Rejected · Approved뿐이면 행이 없다. type이 다르거나 payload.id가 다르면 Pending이 아니다', () => {
  for (const req of [
    { type: 'mkt_register', target: 'MKT-0909', payload: { id: 'MKT-0909' }, status: 'Rejected' },
    { type: 'mkt_register', target: 'MKT-0909', payload: { id: 'MKT-0909' }, status: 'Approved' },
    { type: 'settings', target: 'MKT-0909', payload: { id: 'MKT-0909' }, status: 'In Review' },
    { type: 'mkt_register', target: 'MKT-0909', payload: { id: 'MKT-0612' }, status: 'In Review' },
  ]) {
    const d = data((x) => {
      x.requests.push(req as MktRequest);
    });
    assert.ok(!ids(d).includes('MKT-0909'), JSON.stringify(req));
    if (req.payload.id !== 'MKT-0612') assert.equal(ids(d).length, 6);
  }
});

test('AC8 EX24: Active이고 dday < 0이면 Matured. dday는 반올림(공통 문서 8장)', () => {
  const d = data((x) => {
    x.today = '2026-11-20T08:00:00Z';
  });
  assert.equal(marketStatus(mkt(d, 'MKT-1120'), d), 'Active');
  assert.equal(rowOf(d, 'MKT-1120').cells[C.maturity], '2026-11-20 · D-0');
  assert.equal(rowOf(d, 'MKT-1120').cells[C.status], 'Active');
  const d2 = data((x) => {
    x.today = '2026-11-20T13:00:00Z';
  });
  assert.equal(mktDday('2026-11-20', d2.today), -1);
  assert.equal(marketStatus(mkt(d2, 'MKT-1120'), d2), 'Matured');
  assert.equal(rowOf(d2, 'MKT-1120').cells[C.maturity], '2026-11-20 · D+1');
  assert.equal(rowOf(d2, 'MKT-1120').cells[C.status], 'Matured');
});

test('AC9: 그 밖에는 저장된 status 그대로(Active 아닌 저장 상태는 만기와 무관)', () => {
  const d = data((x) => {
    mkt(x, 'MKT-1031').status = 'Matured';
    mkt(x, 'MKT-0612').status = 'Closed';
  });
  assert.equal(marketStatus(mkt(d, 'MKT-1031'), d), 'Matured');
  assert.equal(marketStatus(mkt(d, 'MKT-0612'), d), 'Closed');
  assert.equal(marketStatus(mkt(d, 'MKT-0909'), d), 'Unregistered');
  assert.equal(marketStatus(mkt(d, 'MKT-1209'), d), 'Active');
});

test('AC10: Status 배지 색조 Active ok, Pending warn, 그 밖 neu', () => {
  const d = data((x) => {
    x.requests.push({ type: 'mkt_register', target: 'MKT-0909', payload: { id: 'MKT-0909' }, status: 'In Review' } as MktRequest);
    mkt(x, 'MKT-0612').status = 'Closed';
  });
  assert.equal(rowOf(d, 'MKT-1209').cellHtml[C.status], '<span class="badge ok">Active</span>');
  assert.equal(rowOf(d, 'MKT-0909').cellHtml[C.status], '<span class="badge warn">Pending</span>');
  assert.equal(rowOf(d, 'MKT-1031').cellHtml[C.status], '<span class="badge neu">Matured</span>');
  assert.equal(rowOf(d, 'MKT-0612').cellHtml[C.status], '<span class="badge neu">Closed</span>');
});

// ---- 필터 ----

test('AC11 EX16 EX17 EX18 EX26: Market ID는 addr만 대소문자 무시 부분 일치, 공백을 자르지 않는다', () => {
  const d = data();
  assert.deepEqual(ids(d, f({ q: '0x7E8F' })), ['MKT-0309B']);
  assert.deepEqual(ids(d, f({ q: '0x9a0b' })), []);
  assert.deepEqual(ids(d, f({ q: ' 0x7e8f' })), []);
  assert.deepEqual(ids(d, f({ q: '0x7e8f ' })), []);
  for (const q of ['MKT-1120', 'MKT']) {
    assert.deepEqual(ids(d, f({ q })), []);
    assert.equal(h2(results(d, f({ q }))), 'Markets · 0');
  }
  assert.deepEqual(ids(d, f({ q: '' })), EX1);
  // id 끝과 addr 앞을 걸친 문자열도 맞지 않는다.
  assert.deepEqual(ids(d, f({ q: '1120' })), []);
  // 줄인 표기 그대로 비교한다.
  assert.deepEqual(ids(d, f({ q: '…41C9' })), ['MKT-1031']);
});

test('AC12: Market ID 입력 칸은 id mq, placeholder "0x…", 필터 묶음 안에 있고 결과 영역 밖이다', () => {
  const h = marketsHtml({ data: data(), tab: 'Markets', filter: f({ q: 'a"<b' }) });
  assert.match(h, /<input type="text" id="mq" value="a&quot;&lt;b" data-on="mkt-q" placeholder="0x…">/);
  const filtersAt = h.indexOf('data-filters');
  const resultsAt = h.indexOf('data-results');
  assert.ok(filtersAt >= 0 && filtersAt < h.indexOf('id="mq"') && h.indexOf('id="mq"') < resultsAt);
  assert.ok(!marketsResultsHtml({ data: data(), filter: f() }).includes('id="mq"'));
});

test('AC13 EX8: Collateral 선택지는 All 뒤에 markets 전체의 col을 처음 나온 순서로 중복 없이', () => {
  const d = data();
  assert.deepEqual(collateralOptions(d.markets), ['All', 'ACRED', 'tAAPL', 'BUIDL']);
  assert.deepEqual(selectOptions(marketsHtml({ data: d, tab: 'Markets', filter: f() }), 'mc'), ['All', 'ACRED', 'tAAPL', 'BUIDL']);
  // Unregistered 마켓만 가진 담보도 선택지에 든다.
  const d2 = data((x) => {
    mkt(x, 'MKT-0612').col = 'ZZZ';
  });
  assert.deepEqual(collateralOptions(d2.markets), ['All', 'ACRED', 'tAAPL', 'BUIDL', 'ZZZ']);
});

test('AC14 EX9: Collateral = BUIDL이면 MKT-0309B 1행, "Markets · 1"', () => {
  const d = data();
  assert.deepEqual(ids(d, f({ col: 'BUIDL' })), ['MKT-0309B']);
  assert.equal(h2(results(d, f({ col: 'BUIDL' }))), 'Markets · 1');
});

test('AC15 EX10 EX11 EX12: Status 선택지와 거르기', () => {
  const d = data();
  assert.deepEqual(selectOptions(marketsHtml({ data: d, tab: 'Markets', filter: f() }), 'ms'), ['All', 'Pending', 'Active', 'Matured']);
  assert.deepEqual(ids(d, f({ st: 'Matured' })), ['MKT-1031']);
  assert.equal(h2(results(d, f({ st: 'Matured' }))), 'Markets · 1');
  assert.deepEqual(ids(d, f({ st: 'Active' })), ['MKT-T1231', 'MKT-1120', 'MKT-1209', 'MKT-0309A', 'MKT-0309B']);
  assert.deepEqual(ids(d, f({ st: 'Pending' })), []);
  assert.equal(h2(results(d, f({ st: 'Pending' }))), 'Markets · 0');
  const d2 = data((x) => {
    x.requests.push({ type: 'mkt_register', target: 'MKT-0909', payload: { id: 'MKT-0909' }, status: 'In Review' } as MktRequest);
  });
  assert.deepEqual(ids(d2, f({ st: 'Pending' })), ['MKT-0909']);
});

test('AC16 EX15: Exposed 선택지 All, On, Off. 저장 값으로 거른다(Matured 포함)', () => {
  const d = data();
  assert.deepEqual(selectOptions(marketsHtml({ data: d, tab: 'Markets', filter: f() }), 'me'), ['All', 'On', 'Off']);
  assert.deepEqual(ids(d, f({ ex: 'Off' })), []);
  assert.deepEqual(ids(d, f({ ex: 'On' })), EX1);
  const d2 = data((x) => {
    mkt(x, 'MKT-1031').exposed = false;
    x.requests.push({ type: 'mkt_register', target: 'MKT-0909', payload: { id: 'MKT-0909' }, status: 'In Review' } as MktRequest);
  });
  assert.deepEqual(ids(d2, f({ ex: 'Off' })), ['MKT-1031', 'MKT-0909']);
});

test('AC17 EX13 EX14: New Borrow Blocked 선택지 All, On, Off. 저장 값으로 거른다(Matured 포함)', () => {
  const d = data();
  assert.deepEqual(selectOptions(marketsHtml({ data: d, tab: 'Markets', filter: f() }), 'mb'), ['All', 'On', 'Off']);
  assert.deepEqual(ids(d, f({ bl: 'On' })), ['MKT-0309B']);
  assert.deepEqual(ids(d, f({ bl: 'Off' })), ['MKT-1031', 'MKT-T1231', 'MKT-1120', 'MKT-1209', 'MKT-0309A']);
});

test('AC18 EX19: 필터는 모두 동시에 적용된다', () => {
  const d = data();
  assert.deepEqual(ids(d, f({ col: 'ACRED', st: 'Active' })), ['MKT-1120', 'MKT-1209', 'MKT-0309A']);
  assert.equal(h2(results(d, f({ col: 'ACRED', st: 'Active' }))), 'Markets · 3');
  assert.deepEqual(ids(d, f({ col: 'ACRED', st: 'Active', q: '0x1a' })), ['MKT-1209']);
  assert.deepEqual(ids(d, f({ col: 'BUIDL', bl: 'Off' })), []);
  assert.deepEqual(ids(d, f({ col: 'ACRED', ex: 'On', bl: 'Off', st: 'Matured' })), ['MKT-1031']);
});

test('AC19 6장: 0행이어도 "Markets · 0"이고 빈 표는 공통 표 부품을 따른다', () => {
  const h = results(data(), f({ ex: 'Off' }));
  assert.equal(h2(h), 'Markets · 0');
  assert.ok(h.includes('<td colspan="10" class="empty">No results</td>'));
});

test('AC20: 처음 필터는 Market ID 빈 값, 선택 상자 4개 All', () => {
  assert.deepEqual(defaultMktFilter(), { q: '', col: 'All', st: 'All', ex: 'All', bl: 'All' });
  assert.deepEqual(mktFilterFromUi(undefined), defaultMktFilter());
  const h = marketsHtml({ data: data(), tab: 'Markets', filter: mktFilterFromUi(undefined) });
  assert.match(h, /id="mq" value=""/);
  for (const id of ['mc', 'ms', 'me', 'mb']) assert.equal(selected(h, id), 'All', id);
});

test('AC21: 화면 조작 상태의 필터 값을 다시 그려도 그대로 보인다', () => {
  const ui = { q: '0x', col: 'ACRED', st: 'Active', ex: 'On', bl: 'Off' };
  const filter = mktFilterFromUi(ui);
  assert.deepEqual(filter, ui);
  const h = marketsHtml({ data: data(), tab: 'Markets', filter });
  assert.match(h, /id="mq" value="0x"/);
  assert.equal(selected(h, 'mc'), 'ACRED');
  assert.equal(selected(h, 'ms'), 'Active');
  assert.equal(selected(h, 'me'), 'On');
  assert.equal(selected(h, 'mb'), 'Off');
});

// ---- 표 ----

test('AC22: 머리 열 10개 순서', () => {
  assert.deepEqual(MKT_COLUMNS, ['Market', 'Collateral', 'LLTV', 'Oracle', 'Maturity', 'Borrowed / Supplied', 'Positions', 'New Borrow Blocked', 'Exposed', 'Status']);
  const th = [...results(data()).matchAll(/<th>(.*?)<\/th>/g)].map((x) => unesc(x[1] ?? ''));
  assert.deepEqual(th, MKT_COLUMNS);
});

test('AC23 AC24 AC25 AC26 AC27 AC28 AC8 AC10 AC35 EX2: MKT-1031 행', () => {
  const r = rowOf(data(), 'MKT-1031');
  assert.equal(r.cells[C.market], 'ACRED · 2026-10-31\n0x2b7a…41c9');
  assert.match(r.cellHtml[C.market] ?? '', /^<span class="b"><a href="#\/market\/MKT-1031">ACRED · 2026-10-31<\/a><\/span><br><span class="muted mono">0x2b7a…41c9<\/span>$/);
  assert.equal(r.cells[C.collat], 'ACRED · DAP-issued');
  assert.equal(r.cells[C.lltv], '55%');
  assert.equal(r.cells[C.oracle], 'Chainlink NAV');
  assert.equal(r.cells[C.maturity], '2026-10-31 · D+17');
  assert.equal(r.cells[C.bs], '0.00M / 0.50M · 0%');
  assert.equal(r.cells[C.pos], '0');
  assert.equal(r.cells[C.blk], '—');
  assert.equal(r.cells[C.exp], '—');
  assert.equal(r.cellHtml[C.status], '<span class="badge neu">Matured</span>');
  assert.ok(!r.html.includes('hl-warn'));
});

test('AC24 AC27 AC30 AC33 AC34 AC40 EX3: MKT-T1231 행', () => {
  const r = rowOf(data(), 'MKT-T1231');
  assert.equal(r.cells[C.market], 'tAAPL · 2026-12-31\n0x6e1f…d2a8');
  assert.equal(r.cells[C.collat], 'tAAPL · DAP-issued');
  assert.equal(r.cells[C.lltv], '55%');
  assert.equal(r.cellHtml[C.oracle], 'Chainlink Price Feed <span class="badge bad">Paused</span>');
  assert.equal(r.cells[C.maturity], '2026-12-31 · D-44');
  assert.equal(r.cells[C.bs], '0.88M / 1.30M · 68%');
  assert.equal(r.cells[C.pos], '1');
  assert.match(r.cellHtml[C.blk] ?? '', /^<button type="button" class="sw" role="switch" id="mblk-MKT-T1231" aria-checked="false" aria-label="[^"]*" disabled>Off<\/button>$/);
  assert.match(r.cellHtml[C.exp] ?? '', /^<button type="button" class="sw on" role="switch" id="mexp-MKT-T1231" aria-checked="true" aria-label="[^"]*" disabled>On<\/button>$/);
  assert.ok(!r.html.includes('Pending'));
  assert.equal(r.cellHtml[C.status], '<span class="badge ok">Active</span>');
  assert.match(r.html, /^<tr class="click hl-warn"/);
});

test('AC26 AC27 AC28 AC32 AC34 EX4: MKT-1120 행', () => {
  const r = rowOf(data(), 'MKT-1120');
  assert.equal(r.cellHtml[C.oracle], 'Chainlink NAV');
  assert.equal(r.cells[C.maturity], '2026-11-20 · D-3');
  assert.equal(r.cells[C.bs], '0.41M / 0.60M · 68%');
  assert.equal(r.cells[C.pos], '2');
  assert.equal(r.cells[C.blk], 'Off');
  assert.equal(r.cells[C.exp], 'On');
  assert.equal(r.cells[C.status], 'Active');
  assert.ok(!r.html.includes('hl-warn'));
});

test('AC26 AC27 AC28 EX5 EX6: MKT-1209, MKT-0309A 행', () => {
  const d = data();
  const a = rowOf(d, 'MKT-1209');
  assert.equal(a.cells[C.maturity], '2026-12-09 · D-22');
  assert.equal(a.cells[C.bs], '1.82M / 2.40M · 76%');
  assert.equal(a.cells[C.pos], '2');
  assert.equal(a.cells[C.status], 'Active');
  const b = rowOf(d, 'MKT-0309A');
  assert.equal(b.cells[C.market], 'ACRED · 2027-03-09\n0x5c6d…aa01');
  assert.equal(b.cells[C.maturity], '2027-03-09 · D-112');
  assert.equal(b.cells[C.bs], '0.95M / 1.60M · 59%');
  assert.equal(b.cells[C.pos], '1');
  assert.equal(b.cells[C.status], 'Active');
});

test('AC24 AC27 AC31 AC33 AC34 EX7: MKT-0309B 행', () => {
  const r = rowOf(data(), 'MKT-0309B');
  assert.equal(r.cells[C.collat], 'BUIDL · External (Securitize)');
  assert.equal(r.cells[C.lltv], '50%');
  assert.equal(r.cellHtml[C.oracle], 'Chainlink NAV <span class="badge warn">Delayed</span>');
  assert.equal(r.cells[C.maturity], '2027-03-09 · D-112');
  assert.equal(r.cells[C.bs], '3.10M / 4.00M · 78%');
  assert.equal(r.cells[C.pos], '1');
  assert.match(r.cellHtml[C.blk] ?? '', /class="sw on" role="switch" id="mblk-MKT-0309B" aria-checked="true"[^>]* disabled>On</);
  assert.match(r.cellHtml[C.exp] ?? '', /class="sw on" role="switch" id="mexp-MKT-0309B" aria-checked="true"[^>]* disabled>On</);
  assert.equal(r.cells[C.status], 'Active');
  assert.match(r.html, /^<tr class="click hl-warn"/);
});

test('AC24 AC29 5.1: 담보 항목이 없으면 Collateral "col · —", Oracle "—"', () => {
  const d = data((x) => {
    mkt(x, 'MKT-1209').col = 'NONE';
  });
  const r = rowOf(d, 'MKT-1209');
  assert.equal(r.cells[C.collat], 'NONE · —');
  assert.equal(r.cells[C.oracle], '—');
});

test('AC25: LLTV는 저장 값 그대로(소수 자릿수 유지)', () => {
  const d = data((x) => {
    mkt(x, 'MKT-1209').lltv = 52.5;
  });
  assert.equal(rowOf(d, 'MKT-1209').cells[C.lltv], '52.5%');
});

test('AC26: ddl은 0 이상이면 D-n, 음수면 D+n', () => {
  assert.equal(mktDdl('2026-11-17', '2026-11-17T08:00:00Z'), 'D-0');
  assert.equal(mktDdl('2026-11-18', '2026-11-17T08:00:00Z'), 'D-1');
  assert.equal(mktDdl('2026-11-16', '2026-11-17T08:00:00Z'), 'D+1');
});

test('AC27 EX27: 이용률은 정확한 몫으로 한 번 반올림한다(22.5 → 23)', () => {
  assert.equal(utilizationText(0.09, 0.4), '23');
  assert.equal(utilizationText(3.1, 4), '78');
  assert.equal(utilizationText(0, 0.5), '0');
  assert.equal(utilizationText(1, 3), '33');
  assert.equal(utilizationText(2, 3), '67');
  assert.equal(utilizationText(0.004, 1), '0');
  assert.equal(utilizationText(0.005, 1), '1');
  assert.equal(utilizationText(1, 0), null);
  const d = data((x) => {
    mkt(x, 'MKT-1120').borrowed = 0.09;
    mkt(x, 'MKT-1120').supplied = 0.4;
  });
  assert.equal(rowOf(d, 'MKT-1120').cells[C.bs], '0.09M / 0.40M · 23%');
});

test('AC27: supplied가 0이면 "—", 금액은 fmt(천 단위 쉼표, 소수 2자리)', () => {
  const d = data((x) => {
    mkt(x, 'MKT-1120').supplied = 0;
    mkt(x, 'MKT-1209').borrowed = 1234.5;
    mkt(x, 'MKT-1209').supplied = 2469;
  });
  assert.equal(rowOf(d, 'MKT-1120').cells[C.bs], '—');
  assert.equal(rowOf(d, 'MKT-1209').cells[C.bs], '1,234.50M / 2,469.00M · 50%');
});

test('AC28: Positions는 mkt가 같고 status Active인 건수', () => {
  const d = data((x) => {
    x.positions = [
      { mkt: 'MKT-1209', status: 'Active' },
      { mkt: 'MKT-1209', status: 'Repaid' },
      { mkt: 'MKT-1209', status: 'Active' },
      { mkt: 'MKT-1120', status: 'Active' },
    ];
  });
  assert.equal(rowOf(d, 'MKT-1209').cells[C.pos], '2');
  assert.equal(rowOf(d, 'MKT-1120').cells[C.pos], '1');
  assert.equal(rowOf(d, 'MKT-0309A').cells[C.pos], '0');
});

test('AC30 AC31 AC32 EX22: Paused가 우선, 24/5 장외 지연은 세지 않음, equityOpen이면 Delayed', () => {
  const d = data((x) => {
    x.oraclePaused['tAAPL'] = false;
  });
  const r = rowOf(d, 'MKT-T1231');
  assert.equal(r.cellHtml[C.oracle], 'Chainlink Price Feed');
  assert.ok(!r.html.includes('hl-warn'));
  const d2 = data((x) => {
    x.oraclePaused['tAAPL'] = false;
    x.equityOpen = true;
  });
  const r2 = rowOf(d2, 'MKT-T1231');
  assert.equal(r2.cellHtml[C.oracle], 'Chainlink Price Feed <span class="badge warn">Delayed</span>');
  assert.match(r2.html, /^<tr class="click hl-warn"/);
});

test('AC30: Paused이고 Delayed여도 Paused 배지만', () => {
  const d = data((x) => {
    x.oraclePaused['BUIDL'] = true;
  });
  assert.equal(rowOf(d, 'MKT-0309B').cellHtml[C.oracle], 'Chainlink NAV <span class="badge bad">Paused</span>');
});

test('AC31 AC32 AC33 EX23 6장: Matured 행도 배지는 붙고 강조는 없다', () => {
  const d = data((x) => {
    x.oracleDelay['ACRED'] = true;
  });
  const m = rowOf(d, 'MKT-1031');
  assert.equal(m.cellHtml[C.oracle], 'Chainlink NAV <span class="badge warn">Delayed</span>');
  assert.ok(!m.html.includes('hl-warn'));
  for (const id of ['MKT-1120', 'MKT-1209', 'MKT-0309A']) {
    const r = rowOf(d, id);
    assert.equal(r.cellHtml[C.oracle], 'Chainlink NAV <span class="badge warn">Delayed</span>', id);
    assert.match(r.html, /^<tr class="click hl-warn"/, id);
  }
});

test('5.1: oracleDelay · oraclePaused에 담보 키가 없으면 이상 없음', () => {
  const d = data((x) => {
    x.oracleDelay = {};
    x.oraclePaused = {};
  });
  for (const id of EX1) {
    assert.ok(!rowOf(d, id).html.includes('hl-warn'), id);
    assert.ok(!rowOf(d, id).cellHtml[C.oracle]?.includes('badge'), id);
  }
});

test('AC33 AC39: Pending 행은 오라클 이상이 있어도 강조하지 않는다. 강조는 class hl-warn으로 구별한다', () => {
  const d = data((x) => {
    x.oracleDelay['ACRED'] = true;
    x.requests.push({ type: 'mkt_register', target: 'MKT-0909', payload: { id: 'MKT-0909' }, status: 'In Review' } as MktRequest);
  });
  const p = rowOf(d, 'MKT-0909');
  assert.ok(p.cellHtml[C.oracle]?.includes('Delayed'));
  assert.ok(!p.html.includes('hl-warn'));
  const all = rows(results(data()));
  const warned = all.filter((r) => /^<tr class="[^"]*\bhl-warn\b/.test(r.html)).map((r) => r.value);
  assert.deepEqual(warned, ['MKT-T1231', 'MKT-0309B']);
});

test('AC34 AC12(Q12): Paused 마켓도 New Borrow Blocked는 저장된 blocked 값만', () => {
  const d = data((x) => {
    mkt(x, 'MKT-T1231').blocked = true;
  });
  const r = rowOf(d, 'MKT-T1231');
  assert.match(r.cellHtml[C.blk] ?? '', /aria-checked="true"[^>]*>On</);
  assert.match(rowOf(data(), 'MKT-T1231').cellHtml[C.blk] ?? '', /aria-checked="false"[^>]*>Off</);
});

test('AC34 AC36: 스위치는 모두 role="switch"이고 disabled, 칸에는 행 이동을 막는 빈 동작', () => {
  for (const r of rows(results(data()))) {
    for (const i of [C.blk, C.exp]) {
      const cell = /<td[^>]*>/.exec(r.html.split('<td').slice(1).map((c) => `<td${c}`)[i] ?? '')?.[0] ?? '';
      assert.match(cell, /data-action="noop"/);
      const sw = [...(r.cellHtml[i] ?? '').matchAll(/<button[^>]*>/g)];
      for (const b of sw) {
        assert.match(b[0], /role="switch"/);
        assert.match(b[0], / disabled>$/);
        assert.ok(!b[0].includes('tabindex'));
      }
    }
  }
});

test('AC35: Active가 아닌 행은 두 칸 모두 "—"', () => {
  const d = data((x) => {
    mkt(x, 'MKT-0612').status = 'Closed';
  });
  for (const id of ['MKT-1031', 'MKT-0612']) {
    const r = rowOf(d, id);
    assert.equal(r.cells[C.blk], '—', id);
    assert.equal(r.cells[C.exp], '—', id);
    assert.ok(!r.cellHtml[C.blk]?.includes('<button'), id);
  }
});

test('AC40 EX25: 같은 마켓 대상 In Review 요청이 여러 건이면 New Borrow Blocked에만 "Pending" 한 번, 요청 번호 없음', () => {
  const d = data((x) => {
    x.requests.push({ id: 'REQ-L-0901', type: 'settings', target: 'MKT-1120', payload: {}, status: 'In Review' } as MktRequest);
    x.requests.push({ id: 'REQ-L-0902', type: 'settings', target: 'MKT-1120', payload: {}, status: 'In Review' } as MktRequest);
  });
  const r = rowOf(d, 'MKT-1120');
  assert.equal(r.cells[C.status], 'Active');
  assert.match(r.cellHtml[C.blk] ?? '', /^<button[^>]*aria-checked="false"[^>]* disabled>Off<\/button> <span class="pend">Pending<\/span>$/);
  assert.equal(r.cells[C.blk]?.match(/Pending/g)?.length, 1);
  assert.match(r.cellHtml[C.exp] ?? '', /^<button[^>]*aria-checked="true"[^>]* disabled>On<\/button>$/);
  assert.ok(!r.html.includes('REQ-L-'));
  for (const id of EX1.filter((x) => x !== 'MKT-1120')) assert.ok(!rowOf(d, id).html.includes('Pending'), id);
});

test('AC40: Rejected 요청이나 target이 다른 요청은 잠금 표시가 없다. 표시 상태와 무관하게 Matured 행은 "— Pending"', () => {
  const d = data((x) => {
    x.requests.push({ type: 'settings', target: 'MKT-1120', payload: {}, status: 'Rejected' } as MktRequest);
    x.requests.push({ type: 'mkt_register', target: 'MKT-1031', payload: { id: 'X' }, status: 'In Review' } as MktRequest);
  });
  assert.ok(!rowOf(d, 'MKT-1120').html.includes('Pending'));
  const m = rowOf(d, 'MKT-1031');
  assert.equal(m.cells[C.blk], '— Pending');
  assert.equal(m.cells[C.exp], '—');
});

// ---- 행 이동 ----

test('AC37 AC41: Pending이 아닌 행은 행 동작 mkt-open과 Market 칸 이름 링크(#/market/encodeURIComponent(id)). 행은 tabindex 없음', () => {
  const d = data((x) => {
    mkt(x, 'MKT-1209').id = 'MKT 1/209';
  });
  for (const r of rows(results(d))) {
    assert.match(r.html, /^<tr class="click[^"]*" data-action="mkt-open" data-value="[^"]+">/);
    assert.ok(!/^<tr[^>]*tabindex/.test(r.html));
    assert.match(r.cellHtml[C.market] ?? '', new RegExp(`<a href="#/market/${encodeURIComponent(r.value ?? '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}">`));
  }
  assert.ok(results(d).includes('<a href="#/market/MKT%201%2F209">ACRED · 2026-12-09</a>'));
});

test('AC38 AC47 EX20: Pending 행은 행 동작이 없고 이름은 링크가 아닌 글자', () => {
  const d = data((x) => {
    x.requests.push({ type: 'mkt_register', target: 'MKT-0909', payload: { id: 'MKT-0909' }, status: 'In Review' } as MktRequest);
  });
  const r = rowOf(d, 'MKT-0909');
  assert.ok(!r.html.slice(0, r.html.indexOf('>')).includes('data-action'));
  assert.ok(!r.html.slice(0, r.html.indexOf('>')).includes('click'));
  assert.ok(!r.cellHtml[C.market]?.includes('<a'));
  assert.equal(r.cellHtml[C.market], '<span class="b">ACRED · 2027-09-09</span><br><span class="muted mono">0x9a0b…cc12</span>');
});

// ---- 5.2, 6장 ----

test('5.2: 필터 컨트롤 id mq, mc, ms, me, mb와 라벨', () => {
  const h = marketsHtml({ data: data(), tab: 'Markets', filter: f() });
  for (const [id, label] of [['mq', 'Market ID'], ['mc', 'Collateral'], ['ms', 'Status'], ['me', 'Exposed'], ['mb', 'New Borrow Blocked']]) {
    assert.ok(h.includes(`<label for="${id}">${label}</label>`), id);
  }
});

test('5.1: markets가 빈 배열이면 0행, "Markets · 0", Collateral 선택지는 All만. requests · positions 빈 배열', () => {
  const d = data((x) => {
    x.markets = [];
  });
  assert.equal(h2(results(d)), 'Markets · 0');
  assert.deepEqual(selectOptions(marketsHtml({ data: d, tab: 'Markets', filter: f() }), 'mc'), ['All']);
  const d2 = data((x) => {
    x.requests = [];
    x.positions = [];
  });
  for (const id of EX1) {
    assert.equal(rowOf(d2, id).cells[C.pos], '0');
    assert.ok(!rowOf(d2, id).html.includes('Pending'));
  }
});

test('6장: 입력값과 데이터의 HTML 특수 문자는 글자 그대로', () => {
  const d = data((x) => {
    mkt(x, 'MKT-1209').addr = '0x<b>"&\'';
    mkt(x, 'MKT-1209').col = '<i>';
  });
  const h = results(d, f({ q: '<b>"' }));
  assert.ok(!h.includes('<b>') && !h.includes('<i>'));
  assert.deepEqual(ids(d, f({ q: '<b>"' })), ['MKT-1209']);
  assert.ok(h.includes('0x&lt;b&gt;&quot;&amp;&#39;'));
  const page = marketsHtml({ data: d, tab: 'Markets', filter: f({ q: '<script>' }) });
  assert.ok(page.includes('value="&lt;script&gt;"'));
  assert.ok(!page.includes('<script>'));
  assert.equal(h2(results(d, f({ q: '<script>' }))), 'Markets · 0');
});

test('필터 값이 선택지에 없으면 All로 본다', () => {
  const h = marketsHtml({ data: data(), tab: 'Markets', filter: f({ col: 'NOPE', st: 'X', ex: 'Y', bl: 'Z' }) });
  for (const id of ['mc', 'ms', 'me', 'mb']) assert.equal(selected(h, id), 'All', id);
  assert.equal(h2(marketsResultsHtml({ data: data(), filter: f({ col: 'NOPE' }) })), 'Markets · 6');
});

test('filterMarkets는 marketsResultsHtml과 같은 목록', () => {
  const d = data();
  assert.deepEqual(filterMarkets(d, f({ col: 'ACRED' })).map((m) => m.id), ['MKT-1031', 'MKT-1120', 'MKT-1209', 'MKT-0309A']);
});
