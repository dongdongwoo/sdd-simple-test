// MKT-001 스펙 변경(Q16–Q27 답 반영) 단위 테스트. 새로 정해진 AC50, AC52~AC54, AC57, EX28과 바뀐 AC39, 5.2, 6장 행을 검사한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE } from '../web/data/sample.ts';
import type { MktData, MktFilter, MktMarket, MktRequest } from '../web/lib/markets.ts';
import { defaultMktFilter, filterMarkets, mktFilterFromUi, utilizationText } from '../web/lib/markets.ts';
import { MKT_IDS, marketsHtml, marketsResultsHtml } from '../web/views/markets.ts';

const unesc = (s: string): string =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = (s: string): string => unesc(s.replace(/<br>/g, '\n').replace(/<[^>]+>/g, ''));

type MutData = MktData & { markets: MktMarket[]; requests: MktRequest[] };

function data(patch: (d: MutData) => void = () => undefined): MktData {
  const d = structuredClone(SAMPLE) as unknown as MutData;
  patch(d);
  return d;
}

function mkt(d: MktData, id: string): MktMarket {
  const m = d.markets.find((x) => x.id === id);
  if (!m) throw new Error(id);
  return m;
}

const f = (patch: Partial<MktFilter> = {}): MktFilter => ({ ...defaultMktFilter(), ...patch });

interface Row {
  /** 여는 `<tr ...>` 태그. */
  open: string;
  cellHtml: string[];
  cells: string[];
}

function rows(html: string): Row[] {
  const body = html.slice(html.indexOf('<tbody>') + 7, html.indexOf('</tbody>'));
  return body
    .split('<tr')
    .slice(1)
    .filter((r) => !r.includes('class="empty"'))
    .map((r) => {
      const cellHtml = r.split('<td').slice(1).map((c) => c.slice(c.indexOf('>') + 1, c.lastIndexOf('</td>')));
      return { open: `<tr${r.slice(0, r.indexOf('>') + 1)}`, cellHtml, cells: cellHtml.map(text) };
    });
}

function rowOf(d: MktData, id: string, filter: MktFilter = f()): Row {
  const addr = mkt(d, id).addr;
  const r = rows(marketsResultsHtml({ data: d, filter })).find((x) => x.cells[0]?.endsWith(addr));
  if (!r) throw new Error(`행 없음 ${id}`);
  return r;
}

const ids = (d: MktData, filter: MktFilter): string[] =>
  rows(marketsResultsHtml({ data: d, filter })).map((r) => d.markets.find((m) => r.cells[0]?.endsWith(m.addr))?.id ?? '?');

const C = { blk: 7, exp: 8, bs: 5 };
const EX1 = ['MKT-1031', 'MKT-T1231', 'MKT-1120', 'MKT-1209', 'MKT-0309A', 'MKT-0309B'];
const withPendingReg = (x: MutData): void => {
  x.requests.push({ type: 'mkt_register', target: 'MKT-0909', payload: { id: 'MKT-0909' }, status: 'In Review' });
};

// ---- 5.2 고정 id, AC50 ----

test('5.2 Q16 Q27: Market ID 입력 칸 id mq, [+ Register market] 버튼 id mkt-register', () => {
  const h = marketsHtml({ data: data(), tab: 'Markets', filter: f() });
  assert.equal(MKT_IDS.q, 'mq');
  assert.match(h, /<input[^>]* id="mq"/);
  assert.match(h, /<button[^>]* id="mkt-register"[^>]*>\+ Register market<\/button>/);
  const g = marketsHtml({ data: data(), tab: 'Gates', filter: f() });
  assert.match(g, /<button[^>]* id="mkt-register"[^>]*>\+ Register market<\/button>/);
});

test('AC50 EX25: Active 행의 스위치 id mblk-<id> · mexp-<id>, 접근 이름 "New Borrow Blocked · <id>" · "Exposed · <id>"', () => {
  const d = data();
  for (const id of ['MKT-T1231', 'MKT-1120', 'MKT-1209', 'MKT-0309A', 'MKT-0309B']) {
    const r = rowOf(d, id);
    const blk = /<button[^>]*>/.exec(r.cellHtml[C.blk] ?? '')?.[0] ?? '';
    const exp = /<button[^>]*>/.exec(r.cellHtml[C.exp] ?? '')?.[0] ?? '';
    assert.match(blk, new RegExp(` id="mblk-${id}"`), id);
    assert.match(blk, new RegExp(` aria-label="New Borrow Blocked · ${id}"`), id);
    assert.match(exp, new RegExp(` id="mexp-${id}"`), id);
    assert.match(exp, new RegExp(` aria-label="Exposed · ${id}"`), id);
  }
  // Matured 행에는 스위치가 없다(AC35).
  assert.ok(!rowOf(d, 'MKT-1031').cellHtml[C.blk]?.includes('<button'));
});

// ---- AC52 ----

test('AC52 EX20 EX25: 잠금 표시는 칸 내용 뒤 공백 하나 + <span class="pend">Pending</span>', () => {
  const d = data((x) => {
    withPendingReg(x);
    x.requests.push({ type: 'settings', target: 'MKT-1120', payload: {}, status: 'In Review' });
    x.requests.push({ type: 'settings', target: 'MKT-0309B', payload: {}, status: 'In Review' });
  });
  const pend = ' <span class="pend">Pending</span>';
  const p = rowOf(d, 'MKT-0909');
  assert.equal(p.cellHtml[C.blk], `—${pend}`);
  assert.equal(p.cells[C.blk], '— Pending');
  const off = rowOf(d, 'MKT-1120');
  assert.ok(off.cellHtml[C.blk]?.endsWith(`>Off</button>${pend}`));
  assert.equal(off.cells[C.blk], 'Off Pending');
  const on = rowOf(d, 'MKT-0309B');
  assert.ok(on.cellHtml[C.blk]?.endsWith(`>On</button>${pend}`));
  assert.equal(on.cells[C.blk], 'On Pending');
  assert.equal(off.cells[C.exp], 'On');
});

// ---- AC39, AC54 ----

test('AC39 AC54: 행 class는 Pending이 아니면 click, 강조 행은 click hl-warn, Pending 행은 class 속성 없음', () => {
  const d = data(withPendingReg);
  for (const id of ['MKT-1031', 'MKT-1120', 'MKT-1209', 'MKT-0309A']) assert.match(rowOf(d, id).open, /^<tr class="click" /, id);
  for (const id of ['MKT-T1231', 'MKT-0309B']) assert.match(rowOf(d, id).open, /^<tr class="click hl-warn" /, id);
  const p = rowOf(d, 'MKT-0909');
  assert.equal(p.open, '<tr>');
  assert.ok(!p.open.includes('class='));
});

// ---- AC53 ----

test('AC53(1) 6장: 선택지에 없는 선택 상자 값은 화면에서 All로 보고 거른다(선택 상자도 All)', () => {
  const d = data();
  const filter = f({ col: 'GONE', st: 'Unregistered', ex: 'on', bl: 'x' });
  const h = marketsHtml({ data: d, tab: 'Markets', filter });
  for (const id of ['mc', 'ms', 'me', 'mb']) {
    const sel = new RegExp(`<select id="${id}"[^>]*>(.*?)</select>`).exec(h)?.[1] ?? '';
    assert.match(sel, /<option value="All" selected>/, id);
  }
  assert.deepEqual(ids(d, filter), EX1);
  // 하나만 선택지 밖이면 그 칸만 All로 본다.
  assert.deepEqual(ids(d, f({ col: 'GONE', st: 'Matured' })), ['MKT-1031']);
  // 데이터가 바뀌어 고른 담보가 사라진 경우.
  const d2 = data((x) => {
    x.markets = x.markets.filter((m) => m.col !== 'BUIDL');
  });
  assert.deepEqual(ids(d2, f({ col: 'BUIDL' })), ['MKT-1031', 'MKT-T1231', 'MKT-1120', 'MKT-1209', 'MKT-0309A']);
});

test('6장 Q19: 내보낸 filterMarkets는 값을 바꾸지 않고 비교해 선택지 밖 값이면 0행', () => {
  assert.deepEqual(filterMarkets(data(), f({ col: 'GONE' })), []);
});

test('6장 Q19 (재작업 1회차 결함 1): filterMarkets의 Exposed · New Borrow Blocked 값이 On · Off · All 밖이면 0행', () => {
  const fids = (dd: MktData, filter: MktFilter): string[] => filterMarkets(dd, filter).map((m) => m.id);
  const d = data((x) => {
    mkt(x, 'MKT-1209').exposed = false;
  });
  for (const v of ['on', 'off', 'OFF', 'x', '']) {
    assert.deepEqual(fids(d, f({ ex: v })), [], `ex ${v}`);
    assert.deepEqual(fids(d, f({ bl: v })), [], `bl ${v}`);
  }
  // 선택지 안 값은 저장 값 그대로 거른다.
  assert.deepEqual(fids(d, f({ bl: 'Off' })), fids(d, f({})).filter((id) => !d.markets.find((m) => m.id === id)?.blocked));
  assert.deepEqual(fids(d, f({ ex: 'On' })), fids(d, f({})).filter((id) => d.markets.find((m) => m.id === id)?.exposed));
});

test('AC53(2) AC53(3): 필터 상태가 없거나 객체가 아니면 초기값, 문자열이 아닌 칸은 그 칸만 초기값', () => {
  for (const raw of [undefined, null, 'ACRED', 1, true]) assert.deepEqual(mktFilterFromUi(raw), defaultMktFilter(), String(raw));
  assert.deepEqual(mktFilterFromUi({ q: 5, col: 'ACRED', st: null, ex: 'On', bl: ['Off'] }), { q: '', col: 'ACRED', st: 'All', ex: 'On', bl: 'All' });
});

// ---- AC57, EX28, 6장 숫자 읽기 ----

test('AC57 EX28: 지수 표기 1e-7 / 2e-7은 정확한 값으로 읽어 "0.00M / 0.00M · 50%"', () => {
  const d = data((x) => {
    mkt(x, 'MKT-1120').borrowed = 1e-7;
    mkt(x, 'MKT-1120').supplied = 2e-7;
  });
  assert.equal(rowOf(d, 'MKT-1120').cells[C.bs], '0.00M / 0.00M · 50%');
});

test('AC57: 지수 표기 값과 2^53을 넘는 값은 String(n) 표기의 정확한 값으로 AC27 규칙(절반 올림)', () => {
  // 1.5e-7 ÷ 4e-7 × 100 = 37.5 → 38
  assert.equal(utilizationText(1.5e-7, 4e-7), '38');
  // 1e21 ÷ 8e21 × 100 = 12.5 → 13 (String "1e+21", "8e+21")
  assert.equal(utilizationText(1e21, 8e21), '13');
  // 2^53 초과: String(2**60) = "1152921504606846976". 2^60 ÷ (2^60 × 8) × 100 = 12.5 → 13
  assert.equal(utilizationText(2 ** 60, 2 ** 63), '13');
  // 2^53 + 2를 String 표기 그대로: 9007199254740994 ÷ 18014398509481988 × 100 = 50
  assert.equal(utilizationText(9007199254740994, 18014398509481988), '50');
  // 지수 표기와 일반 표기를 섞어도 같은 자릿수로 맞춘다: 1e-7 ÷ 0.0000008 × 100 = 12.5 → 13
  assert.equal(utilizationText(1e-7, 0.0000008), '13');
});

test('6장 Q23: borrowed · supplied가 무한대나 NaN이면 이용률 계산이 오류를 던진다', () => {
  assert.throws(() => utilizationText(Infinity, 1));
  assert.throws(() => utilizationText(1, Infinity));
  assert.throws(() => utilizationText(NaN, 1));
  assert.throws(() => utilizationText(1, NaN));
});
