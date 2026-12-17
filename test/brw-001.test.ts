// BRW-001 Borrow › Position List — All 뷰 단위 테스트. 계산 함수와 화면 HTML 문자열을 검사한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE } from '../web/data/sample.ts';
import type { BrwData, BrwFilter, BrwPosition } from '../web/lib/borrow.ts';
import {
  GRADE_OPTIONS,
  STATUS_OPTIONS,
  cmpRatio,
  defaultFilter,
  delayCounted,
  filterFromUi,
  filterPositions,
  gradeCards,
  gradeOfPosition,
  group,
  liqDistance,
  liqGapPct,
  liqPriceOf,
  ltvOf,
  marketOptions,
  normalizeFilter,
  oracleBadge,
  roundRatio,
  sortPositions,
  visiblePositions,
} from '../web/lib/borrow.ts';
import { BRW_ACTIONS, BRW_COLUMNS, BRW_CSV_TOAST, BRW_IDS, BRW_Q_MAX, BRW_TABS, borrowHtml, borrowResultsHtml } from '../web/views/borrow.ts';

type Pos = (typeof SAMPLE.positions)[number];
type Mkt = (typeof SAMPLE.markets)[number];
type MData = Omit<typeof SAMPLE, 'positions' | 'markets'> & { positions: Pos[]; markets: Mkt[] };

const unesc = (s: string): string =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = (s: string): string => unesc(s.replace(/<br>/g, '\n').replace(/<[^>]+>/g, ''));

/** 예시 데이터 복사본. 고쳐도 SAMPLE은 바뀌지 않는다. */
function data(): MData {
  return structuredClone(SAMPLE) as MData;
}
function pos(d: MData, id: string): Pos {
  const p = d.positions.find((x) => x.id === id);
  if (!p) throw new Error(id);
  return p;
}
function f(patch: Partial<BrwFilter> = {}): BrwFilter {
  return { ...defaultFilter(), ...patch };
}
const ids = (d: BrwData, filter: BrwFilter = f()): string[] => visiblePositions(d, filter).map((p) => p.id);

function results(d: BrwData, filter: BrwFilter = f()): string {
  return borrowResultsHtml({ data: d, filter });
}
/** 표 행(tr.click)마다 칸 글자 목록. */
function rows(html: string): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const tr of html.match(/<tr class="click[^"]*"[^>]*>.*?<\/tr>/g) ?? []) {
    const id = /data-value="([^"]+)"/.exec(tr)?.[1] ?? '';
    const tds = (tr.match(/<td[^>]*>.*?<\/td>/g) ?? []).map((td) => text(td));
    out.set(unesc(id), tds);
  }
  return out;
}
function row(d: BrwData, id: string, filter: BrwFilter = f()): string[] {
  const r = rows(results(d, filter)).get(id);
  if (!r) throw new Error(`${id} 행이 없다`);
  return r;
}
function trHtml(d: BrwData, id: string): string {
  const tr = (results(d).match(/<tr class="click[^"]*"[^>]*>.*?<\/tr>/g) ?? []).find((t) => t.includes(`data-value="${id}"`));
  if (!tr) throw new Error(id);
  return tr;
}
/** 요약 카드 글자: "Grade 건수 · USDC 금액". */
function cardTexts(d: BrwData, filter: BrwFilter = f()): string[] {
  const h = borrowHtml({ data: d, tab: 'All', filter });
  return (h.match(/<button type="button" class="stat link"[^>]*>.*?<\/button>/g) ?? []).map((b) => {
    const parts = (b.match(/<span[^>]*>(.*?)<\/span>/g) ?? []).map((s) => text(s));
    return `${parts[0]} ${parts[1]} · ${parts[2]}`;
  });
}
const page = (d: BrwData = SAMPLE, tab = 'All', filter: BrwFilter = f()): string => borrowHtml({ data: d, tab, filter });
const h2 = (html: string): string => text(/<h2>(.*?)<\/h2>/.exec(html)?.[1] ?? '');

// ---- R1 ----

test('AC1: 제목 "Borrow — Positions", 머리 버튼 Export CSV 1개, 탭 All · Maturity · Liquidation 순서, All 선택', () => {
  const h = page();
  assert.match(h, /<h1 title="Borrow — Positions">Borrow — Positions<\/h1>/);
  const acts = /<div class="acts">(.*?)<\/div>/.exec(h)?.[1] ?? '';
  assert.equal((acts.match(/<button/g) ?? []).length, 1);
  assert.equal(text(acts), 'Export CSV');
  assert.match(acts, new RegExp(`id="${BRW_IDS.csv}"`));
  assert.match(acts, new RegExp(`data-action="${BRW_ACTIONS.csv}"`));
  const tabs = [...h.matchAll(/data-tab="([^"]+)" aria-selected="(true|false)"/g)].map((m) => `${m[1]}:${m[2]}`);
  assert.deepEqual(tabs, ['All:true', 'Maturity:false', 'Liquidation:false']);
  assert.deepEqual(BRW_TABS, ['All', 'Maturity', 'Liquidation']);
});

test('AC2 AC44: Maturity, Liquidation 탭은 그 탭이 선택되고 페이지 머리 한 벌 + 본문 "Not built yet." 하나만', () => {
  for (const tab of ['Maturity', 'Liquidation']) {
    const h = page(SAMPLE, tab);
    assert.equal((h.match(/<h1/g) ?? []).length, 1, tab);
    assert.equal((h.match(/role="tablist"/g) ?? []).length, 1, tab);
    assert.equal((h.match(/Export CSV/g) ?? []).length, 1, tab);
    assert.match(h, new RegExp(`data-tab="${tab}" aria-selected="true"`));
    assert.match(h, /<h1 title="Borrow — Positions">/);
    // BRW-002가 Maturity 본문을 채웠다. "Not built yet."은 Liquidation만 본다.
    if (tab === 'Liquidation') {
      assert.ok(h.endsWith('<p class="empty">Not built yet.</p>'), tab);
      assert.equal((h.match(/Not built yet\./g) ?? []).length, 1);
    }
    assert.ok(!h.includes('data-filters'), tab);
    assert.ok(!h.includes('class="stat'), tab);
  }
});

test('AC39: 세 탭 밖의 탭 값이 오면 All 뷰를 그린다', () => {
  const h = page(SAMPLE, 'all');
  assert.match(h, /data-tab="All" aria-selected="true"/);
  assert.ok(h.includes('data-filters'));
});

// ---- R2 ----

test('AC3: [Export CSV], 탭, 요약 카드 버튼 외에 버튼이 없고 Repay 등 조작 버튼이 없다', () => {
  const h = page();
  const buttons = (h.match(/<button[^>]*>.*?<\/button>/g) ?? []).filter((b) => !b.includes('class="stat link"'));
  assert.deepEqual(buttons.map((b) => text(b)), ['Export CSV', 'All', 'Maturity', 'Liquidation']);
  for (const w of ['Repay', 'Add collateral', 'Borrow more', 'Resend notice']) assert.ok(!text(h).includes(w), w);
});

// ---- R3 계산 ----

test('AC4: LTV는 debt > 0이고 평가액 > 0일 때만 debt ÷ 평가액 × 100이다', () => {
  const d = data();
  const r = ltvOf(pos(d, 'POS-0091'), d);
  assert.ok(r);
  assert.equal(roundRatio(r, 6), '56.933198'); // 2700 / 4742.4 × 100
  assert.equal(ltvOf(pos(d, 'POS-0070'), d), null);
  pos(d, 'POS-0102').qty = 0;
  assert.equal(ltvOf(pos(d, 'POS-0102'), d), null);
  d.price.ACRED = 0;
  assert.equal(ltvOf(pos(d, 'POS-0091'), d), null);
});

test('AC5 EX19: Grade 경계(Caution ≥ a1, Normal > max, Safe = max, Liquidatable ≥ lltv)', () => {
  const want: Array<[number, string, string]> = [
    [4104, '45.0%', 'Caution'],
    [3648, '40.0%', 'Safe'],
    [3649, '40.0%', 'Normal'],
    [5016, '55.0%', 'Liquidatable'],
  ];
  for (const [debt, ltv, grade] of want) {
    const d = data();
    pos(d, 'POS-0084').debt = debt;
    assert.equal(gradeOfPosition(pos(d, 'POS-0084'), d), grade, String(debt));
    const r = row(d, 'POS-0084');
    assert.equal(r[6], ltv, String(debt));
    assert.equal(r[8], grade, String(debt));
  }
});

test('AC5 EX20: 만기가 지난 마켓의 Active 포지션은 LTV와 무관하게 Liquidatable, D+17, 카드 +1 · +2,736', () => {
  const d = data();
  d.positions.push({ ...pos(d, 'POS-0102'), id: 'POS-0200', mkt: 'MKT-1031', qty: 1000, debt: 2736 });
  assert.equal(gradeOfPosition(pos(d, 'POS-0200'), d), 'Liquidatable');
  const r = row(d, 'POS-0200');
  assert.equal(r[3], 'ACRED · 10-31 · D+17');
  assert.equal(r[6], '30.0%');
  assert.equal(r[8], 'Liquidatable');
  assert.equal(cardTexts(d)[3], 'Liquidatable 2 · USDC 5,436');
});

test('AC5 EX26: 만기 전날 23:59:59Z는 D-1 · Caution, 만기일 00:00Z는 D-0 · Liquidatable', () => {
  const d = data();
  d.today = '2026-11-19T23:59:59Z';
  for (const id of ['POS-0066', 'POS-0061']) {
    const r = row(d, id);
    assert.equal(r[3], 'ACRED · 11-20 · D-1');
    assert.equal(r[8], 'Caution');
  }
  d.today = '2026-11-20T00:00:00Z';
  for (const id of ['POS-0066', 'POS-0061']) {
    const r = row(d, id);
    assert.equal(r[3], 'ACRED · 11-20 · D-0');
    assert.equal(r[8], 'Liquidatable');
  }
});

test('AC5 AC24 AC29 EX24: qty 0인 Active 포지션은 Liquidatable, LTV · Liq. price "—", 위험 강조, 목록 맨 앞', () => {
  const d = data();
  pos(d, 'POS-0102').qty = 0;
  const r = row(d, 'POS-0102');
  assert.equal(r[4], '0 · 0 USD');
  assert.equal(r[6], '—');
  assert.equal(r[7], '—');
  assert.equal(r[8], 'Liquidatable');
  assert.match(trHtml(d, 'POS-0102'), /^<tr class="click hl-bad"/);
  assert.deepEqual(ids(d), ['POS-0102', 'POS-0091', 'POS-0066', 'POS-0061', 'POS-0084', 'POS-0110', 'POS-0077', 'POS-0070']);
  assert.deepEqual(cardTexts(d), ['Safe 2 · USDC 19,300', 'Normal 0 · USDC 0', 'Caution 3 · USDC 19,955', 'Liquidatable 2 · USDC 3,700']);
});

test('AC5: 담보 price 0인 Active 포지션도 평가액 0이라 Liquidatable, LTV · 청산가 없음', () => {
  const d = data();
  d.price.BUIDL = 0;
  const p = pos(d, 'POS-0077');
  assert.equal(gradeOfPosition(p, d), 'Liquidatable');
  assert.equal(ltvOf(p, d), null);
  assert.equal(liqPriceOf(p, d), null);
  assert.equal(ids(d)[0], 'POS-0077');
});

test('AC6 EX10: Active가 아니거나 debt ≤ 0이면 Grade "—"이고 오라클 배지도 없다', () => {
  const d = data();
  assert.equal(gradeOfPosition(pos(d, 'POS-0070'), d), null);
  pos(d, 'POS-0110').debt = 0;
  assert.equal(gradeOfPosition(pos(d, 'POS-0110'), d), null);
  const r = row(d, 'POS-0110');
  assert.equal(r[8], '—');
  assert.ok(!trHtml(d, 'POS-0110').includes('Price paused'));
  const d2 = data();
  pos(d2, 'POS-0110').status = 'Liquidated';
  assert.equal(row(d2, 'POS-0110')[8], '—');
  assert.ok(!trHtml(d2, 'POS-0110').includes('badge'));
  assert.deepEqual(row(SAMPLE, 'POS-0070'), ['POS-0070', 'INV-0233 · Investor C', '—', 'ACRED · 11-20 · D-3', '0 · 0 USD', '0.00', '—', '—', '—', 'Repaid', '9.1%']);
});

test('AC7: Grade 배지 글자와 색조는 GT를 따른다', () => {
  const tone = (id: string): string => /<td class="c-grade"><span class="badge (\w+)">/.exec(trHtml(SAMPLE, id))?.[1] ?? '';
  assert.equal(tone('POS-0091'), 'bad');
  assert.equal(tone('POS-0066'), 'warn');
  assert.equal(tone('POS-0102'), 'ok');
  const d = data();
  pos(d, 'POS-0084').debt = 3649;
  assert.match(trHtml(d, 'POS-0084'), /<td class="c-grade"><span class="badge neu">Normal<\/span><\/td>/);
});

// ---- R4 요약 카드 ----

test('AC8 EX1: 요약 카드 4개 순서, 건수, USDC 금액', () => {
  assert.deepEqual(cardTexts(SAMPLE), ['Safe 3 · USDC 20,300', 'Normal 0 · USDC 0', 'Caution 3 · USDC 19,955', 'Liquidatable 1 · USDC 2,700']);
});

test('AC9 EX15: 필터가 걸려도 요약 카드 값은 그대로', () => {
  const want = cardTexts(SAMPLE);
  assert.deepEqual(cardTexts(SAMPLE, f({ gr: 'Caution', q: 'zzz', st: 'Repaid' })), want);
});

test('AC34: Caution 카드 금액 줄은 warn, Liquidatable은 bad, Safe · Normal은 색조 없음', () => {
  const h = page();
  const xs = [...h.matchAll(/<span class="(x[^"]*)">USDC/g)].map((m) => m[1]);
  assert.deepEqual(xs, ['x', 'x', 'x warn', 'x bad']);
});

test('AC40: 요약 카드는 button 요소이고 Grade를 값으로 갖는 동작이 붙는다. 선택 상태 표시가 없다', () => {
  const h = page(SAMPLE, 'All', f({ gr: 'Caution' }));
  const bs = h.match(/<button type="button" class="stat link"[^>]*>/g) ?? [];
  assert.deepEqual(bs, ['Safe', 'Normal', 'Caution', 'Liquidatable'].map((g) => `<button type="button" class="stat link" data-action="${BRW_ACTIONS.card}" data-value="${g}">`));
  assert.equal((h.match(/<\/button><button type="button" class="stat link"/g) ?? []).length, 3);
  assert.match(h, /<div class="stats brw-stats"><button/);
});

test('AC37 EX31: debt 4099.44는 LTV "45.0%", Normal, Liq. price "7.454 · -18.3%", 강조 없음, 카드 금액', () => {
  const d = data();
  pos(d, 'POS-0084').debt = 4099.44;
  const r = row(d, 'POS-0084');
  assert.equal(r[6], '45.0%');
  assert.equal(r[7], '7.454 · -18.3%');
  assert.equal(r[8], 'Normal');
  assert.match(trHtml(d, 'POS-0084'), /^<tr class="click"/);
  assert.match(trHtml(d, 'POS-0084'), /<td class="c-ltv">/);
  assert.deepEqual(ids(d), ['POS-0091', 'POS-0066', 'POS-0061', 'POS-0084', 'POS-0110', 'POS-0077', 'POS-0102', 'POS-0070']);
  assert.deepEqual(cardTexts(d), ['Safe 3 · USDC 20,300', 'Normal 1 · USDC 4,099', 'Caution 2 · USDC 15,351', 'Liquidatable 1 · USDC 2,700']);
});

test('AC37 EX23: 수학적으로 경계와 같은 LTV는 부동소수 오차 없이 경계 쪽 Grade다', () => {
  const d = data();
  Object.assign(pos(d, 'POS-0084'), { qty: 225, debt: 1128.6 });
  let r = row(d, 'POS-0084');
  assert.deepEqual([r[4], r[6], r[8]], ['225 · 2,052 USD', '55.0%', 'Liquidatable']);
  Object.assign(pos(d, 'POS-0084'), { qty: 100, debt: 364.8 });
  r = row(d, 'POS-0084');
  assert.deepEqual([r[4], r[6], r[8]], ['100 · 912 USD', '40.0%', 'Safe']);
});

test('AC24 AC37 EX27: debt 5014.9는 Caution, LTV "55.0%", Liq. price "9.118 · 0.0%"(음수 0 부호 없음), 경고 강조', () => {
  const d = data();
  pos(d, 'POS-0084').debt = 5014.9;
  const r = row(d, 'POS-0084');
  assert.deepEqual([r[6], r[7], r[8]], ['55.0%', '9.118 · 0.0%', 'Caution']);
  const tr = trHtml(d, 'POS-0084');
  assert.match(tr, /^<tr class="click hl-warn"/);
  assert.match(tr, /<td class="c-ltv t-warn b">/);
});

test('AC37: 표시 반올림은 정확한 값에서 절반을 0에서 먼 쪽으로 한 번만 한다', () => {
  assert.equal(roundRatio({ n: 4495n, d: 100n }, 1), '45.0');
  assert.equal(roundRatio({ n: -4495n, d: 100n }, 1), '-45.0');
  assert.equal(roundRatio({ n: -4494n, d: 100n }, 1), '-44.9');
  assert.equal(roundRatio({ n: -4n, d: 100n }, 1), '0.0');
  assert.equal(roundRatio({ n: 1n, d: 3n }, 3), '0.333');
  assert.equal(roundRatio({ n: 2n, d: 3n }, 0), '1');
  assert.equal(group('1234567.891'), '1,234,567.891');
  assert.equal(group('-12345'), '-12,345');
  assert.equal(group('999'), '999');
});

test('AC37: cmpRatio는 작으면 음수, 같으면 0, 크면 양수', () => {
  assert.equal(cmpRatio({ n: 1n, d: 3n }, { n: 2n, d: 6n }), 0);
  assert.equal(cmpRatio({ n: 1n, d: 2n }, { n: 1n, d: 3n }), 1);
  assert.equal(cmpRatio({ n: 1n, d: 3n }, { n: 1n, d: 2n }), -1);
});

test('AC4: Active이고 debt 0이면 qty > 0이어도 LTV · 청산가 "—", Grade "—", 목록 맨 뒤 묶음', () => {
  const d = data();
  pos(d, 'POS-0091').debt = 0;
  assert.equal(ltvOf(pos(d, 'POS-0091'), d), null);
  const r = row(d, 'POS-0091');
  assert.deepEqual([r[6], r[7], r[8]], ['—', '—', '—']);
  assert.deepEqual(ids(d).slice(-2), ['POS-0091', 'POS-0070']);
});

test('AC5: Grade 경계는 그 포지션 담보의 a1 · max를 쓴다(BUIDL max 35)', () => {
  const d = data();
  pos(d, 'POS-0077').debt = 18000; // LTV 36%: BUIDL max 35 초과, a1 40 미만
  assert.equal(gradeOfPosition(pos(d, 'POS-0077'), d), 'Normal');
  pos(d, 'POS-0077').debt = 20000; // 40% = BUIDL a1
  assert.equal(gradeOfPosition(pos(d, 'POS-0077'), d), 'Caution');
  pos(d, 'POS-0077').debt = 25000; // 50% = 마켓 lltv 50
  assert.equal(gradeOfPosition(pos(d, 'POS-0077'), d), 'Liquidatable');
});

test('AC37: 거리 비교는 반올림하지 않은 정확한 값으로 한다(표시 % 같아도 순서가 갈림)', () => {
  const d = data();
  // POS-0091(MKT-1209, qty 520)과 같은 마켓에 청산가가 아주 조금 다른 두 포지션
  pos(d, 'POS-0084').qty = 520;
  pos(d, 'POS-0084').debt = 2700.000001; // 거리가 POS-0091보다 아주 조금 작다
  const order = ids(d);
  assert.ok(order.indexOf('POS-0084') < order.indexOf('POS-0091'), order.join());
  const a = liqDistance(pos(d, 'POS-0084'), d);
  const b = liqDistance(pos(d, 'POS-0091'), d);
  assert.ok(a && b && cmpRatio(a, b) < 0);
});

// ---- R6 필터 ----

test('AC11 AC35 AC43: 필터 5개 순서, id, placeholder, 처음 값, maxlength 500', () => {
  const h = page();
  const filters = /<div class="filters" data-filters>.*?<\/select><\/div><\/div>/.exec(h)?.[0] ?? '';
  assert.deepEqual([...filters.matchAll(/<label for="([^"]+)">([^<]+)<\/label>/g)].map((m) => `${m[1]}:${m[2]}`), ['bq:Position ID', 'binv:Investor ID / Name', 'bm:Market', 'bg:Grade', 'bs:Status']);
  assert.match(h, /<input type="text" id="bq" value="" data-on="brw-q" placeholder="POS-" maxlength="500">/);
  assert.match(h, /<input type="text" id="binv" value="" data-on="brw-inv" placeholder="Search investor" maxlength="500">/);
  for (const id of ['bm', 'bg', 'bs']) assert.match(h, new RegExp(`<select id="${id}"[^>]*><option value="All" selected>`));
  assert.equal(BRW_Q_MAX, 500);
  assert.deepEqual(filterFromUi(undefined), defaultFilter());
  assert.deepEqual(defaultFilter(), { q: '', inv: '', mk: 'All', gr: 'All', st: 'All' });
});

test('AC38: 화면 조작 상태가 비면(메뉴를 누름) 필터는 처음 값이다', () => {
  assert.deepEqual(filterFromUi({}), defaultFilter());
  assert.deepEqual(filterFromUi(null), defaultFilter());
  assert.deepEqual(filterFromUi({ q: 'a', inv: 'b', mk: 'c', gr: 'd', st: 'e' }), { q: 'a', inv: 'b', mk: 'c', gr: 'd', st: 'e' });
  assert.deepEqual(filterFromUi({ q: 1 }), defaultFilter());
});

test('AC12 EX11 EX30: Position ID는 앞뒤 공백을 지우고 대소문자 무시 포함 검색, 공백만이면 거르지 않는다', () => {
  assert.deepEqual(ids(SAMPLE, f({ q: 'pos-01' })), ['POS-0110', 'POS-0102']);
  assert.deepEqual(ids(SAMPLE, f({ q: '  pos-01  ' })), ['POS-0110', 'POS-0102']);
  assert.equal(ids(SAMPLE, f({ q: '   ' })).length, 8);
  assert.equal(h2(results(SAMPLE, f({ q: '   ' }))), 'Positions · 8');
  assert.deepEqual(ids(SAMPLE, f({ q: 'Investor' })), []);
});

test('AC13 EX12: Investor ID / Name은 inv + name을 이어 붙인 문자열에서 찾는다', () => {
  assert.deepEqual(ids(SAMPLE, f({ inv: 'investor c' })), ['POS-0077', 'POS-0070']);
  assert.deepEqual(ids(SAMPLE, f({ inv: 'inv-0240' })), ['POS-0102']);
  assert.deepEqual(ids(SAMPLE, f({ inv: '0240investor' })), ['POS-0102']);
  assert.equal(ids(SAMPLE, f({ inv: '  ' })).length, 8);
});

test('AC14 EX13: Market 선택지는 All 다음 Unregistered가 아닌 마켓을 데이터 순서로', () => {
  const h = page();
  const sel = /<select id="bm"[^>]*>(.*?)<\/select>/.exec(h)?.[1] ?? '';
  assert.deepEqual([...sel.matchAll(/<option value="([^"]*)"/g)].map((m) => m[1]), [
    'All',
    'ACRED · 2026-10-31',
    'tAAPL · 2026-12-31',
    'ACRED · 2026-11-20',
    'ACRED · 2026-12-09',
    'ACRED · 2027-03-09',
    'BUIDL · 2027-03-09',
  ]);
});

test('AC14 AC29 EX14: Market "ACRED · 2026-11-20"을 고르면 그 마켓 포지션만, 청산가 없는 행이 마지막', () => {
  assert.deepEqual(ids(SAMPLE, f({ mk: 'ACRED · 2026-11-20' })), ['POS-0066', 'POS-0061', 'POS-0070']);
});

test('AC14 EX29: 표시 이름이 같은 마켓은 " · id"를 덧붙이고 마켓 id로 거른다', () => {
  const d = data();
  const i = d.markets.findIndex((m) => m.id === 'MKT-1209');
  d.markets.splice(i + 1, 0, { ...(d.markets[i] as Mkt), id: 'MKT-1209B', lltv: 60, status: 'Active' });
  assert.deepEqual(['All', ...marketOptions(d.markets).map((o) => o.label)], [
    'All',
    'ACRED · 2026-10-31',
    'tAAPL · 2026-12-31',
    'ACRED · 2026-11-20',
    'ACRED · 2026-12-09 · MKT-1209',
    'ACRED · 2026-12-09 · MKT-1209B',
    'ACRED · 2027-03-09',
    'BUIDL · 2027-03-09',
  ]);
  assert.deepEqual(ids(d, f({ mk: 'ACRED · 2026-12-09 · MKT-1209' })), ['POS-0091', 'POS-0084']);
  assert.deepEqual(ids(d, f({ mk: 'ACRED · 2026-12-09 · MKT-1209B' })), []);
  assert.ok(page(d).includes('<option value="ACRED · 2026-12-09 · MKT-1209B">'));
});

test('AC14 6장: Unregistered 마켓의 포지션은 Market 필터 All일 때만 보인다', () => {
  const d = data();
  d.positions.push({ ...pos(d, 'POS-0102'), id: 'POS-0300', mkt: 'MKT-0909' });
  assert.ok(ids(d).includes('POS-0300'));
  assert.ok(!marketOptions(d.markets).some((o) => o.id === 'MKT-0909'));
  for (const o of marketOptions(d.markets)) assert.ok(!ids(d, f({ mk: o.label })).includes('POS-0300'));
});

test('AC15: Grade 선택지와 거르기. Grade가 없는 포지션은 빠진다', () => {
  assert.deepEqual(GRADE_OPTIONS, ['All', 'Safe', 'Normal', 'Caution', 'Liquidatable']);
  assert.deepEqual(ids(SAMPLE, f({ gr: 'Caution' })), ['POS-0066', 'POS-0061', 'POS-0084']);
  assert.deepEqual(ids(SAMPLE, f({ gr: 'Safe' })), ['POS-0110', 'POS-0077', 'POS-0102']);
  assert.deepEqual(ids(SAMPLE, f({ gr: 'Liquidatable' })), ['POS-0091']);
  assert.deepEqual(ids(SAMPLE, f({ gr: 'Normal' })), []);
  const sel = /<select id="bg"[^>]*>(.*?)<\/select>/.exec(page())?.[1] ?? '';
  assert.deepEqual([...sel.matchAll(/<option value="([^"]*)"/g)].map((m) => m[1]), [...GRADE_OPTIONS]);
});

test('AC16 EX17: Status 선택지와 거르기', () => {
  assert.deepEqual(STATUS_OPTIONS, ['All', 'Active', 'Repaid', 'Liquidated']);
  assert.deepEqual(ids(SAMPLE, f({ st: 'Repaid' })), ['POS-0070']);
  assert.equal(ids(SAMPLE, f({ st: 'Active' })).length, 7);
  assert.deepEqual(ids(SAMPLE, f({ st: 'Liquidated' })), []);
  const sel = /<select id="bs"[^>]*>(.*?)<\/select>/.exec(page())?.[1] ?? '';
  assert.deepEqual([...sel.matchAll(/<option value="([^"]*)"/g)].map((m) => m[1]), [...STATUS_OPTIONS]);
});

test('AC17 EX18: 여러 필터는 AND', () => {
  assert.deepEqual(ids(SAMPLE, f({ gr: 'Safe', st: 'Active', inv: 'investor d' })), ['POS-0102']);
  assert.deepEqual(ids(SAMPLE, f({ gr: 'Safe', inv: 'investor b' })), []);
  assert.deepEqual(ids(SAMPLE, f({ q: '00', mk: 'ACRED · 2026-11-20', st: 'Active' })), ['POS-0066', 'POS-0061']);
});

test('AC10 EX15 EX16: 카드로 Grade를 건 상태(gr)의 선택 상자, 목록, 제목. 다른 필터 값은 그대로', () => {
  const h = page(SAMPLE, 'All', f({ gr: 'Caution', inv: 'investor' }));
  assert.match(h, /<option value="Caution" selected>/);
  assert.match(h, /<input type="text" id="binv" value="investor"/);
  assert.equal(h2(results(SAMPLE, f({ gr: 'Caution' }))), 'Positions · 3');
  const n = results(SAMPLE, f({ gr: 'Normal' }));
  assert.equal(h2(n), 'Positions · 0');
  assert.match(n, /<tbody><tr><td colspan="11" class="empty">No results<\/td><\/tr><\/tbody>/);
});

test('AC18: 결과 영역(data-results)은 표 제목과 표만 담고 필터 묶음은 밖에 있다', () => {
  const h = page();
  const res = /<div class="results" data-results>(.*)<\/div><\/section>$/.exec(h)?.[1] ?? '';
  assert.ok(res.startsWith('<h2>Positions · 8</h2><div class="table-wrap">'));
  assert.ok(!res.includes('data-filters'));
  assert.equal(res, results(SAMPLE));
});

test('normalizeFilter: 선택지 밖 값은 All로 본다', () => {
  assert.deepEqual(normalizeFilter(f({ mk: 'X', gr: 'Y', st: 'Z' }), SAMPLE.markets), defaultFilter());
  assert.equal(ids(SAMPLE, f({ mk: 'X' })).length, 8);
});

// ---- R7 표 ----

test('AC19: 표 머리 11열 순서', () => {
  assert.deepEqual(BRW_COLUMNS, ['Position', 'Investor', 'Hold', 'Market', 'Collateral', 'Debt', 'LTV', 'Liq. price', 'Grade', 'Status', 'Rate']);
  const th = [...results(SAMPLE).matchAll(/<th>([^<]*)<\/th>/g)].map((m) => m[1]);
  assert.deepEqual(th, [...BRW_COLUMNS]);
});

test('AC20 AC32: Position 칸은 id 링크(#/position/<id>), Investor "inv · name", Hold 배지(bad) 또는 "—"', () => {
  const tr = trHtml(SAMPLE, 'POS-0091');
  assert.match(tr, /<a href="#\/position\/POS-0091">POS-0091<\/a>/);
  assert.match(tr, /<td><span class="badge bad">Hold<\/span><\/td>/);
  assert.match(tr, new RegExp(`data-action="${BRW_ACTIONS.open}" data-value="POS-0091"`));
  assert.equal(row(SAMPLE, 'POS-0061')[2], '—');
  assert.equal(row(SAMPLE, 'POS-0061')[1], 'INV-0150 · Investor E');
  assert.ok(!/<button[^>]*>Hold/.test(tr));
});

test('EX3~EX9: 예시 데이터 행 글자', () => {
  const want: Record<string, string[]> = {
    'POS-0091': ['POS-0091', 'INV-0201 · Investor B', 'Hold', 'ACRED · 12-09 · D-22', '520 · 4,742 USD', '2,700.00', '56.9%', '9.441 · 3.5%', 'Liquidatable', 'Active', '9.2%'],
    'POS-0066': ['POS-0066', 'INV-0201 · Investor B', 'Hold', 'ACRED · 11-20 · D-3', '700 · 6,384 USD', '3,310.50', '51.9%', '8.599 · -5.7%', 'Caution', 'Active', '9%'],
    'POS-0061': ['POS-0061', 'INV-0150 · Investor E', '—', 'ACRED · 11-20 · D-3', '2,600 · 23,712 USD', '12,040.00', '50.8%', '8.420 · -7.7%', 'Caution', 'Active', '8.9%'],
    'POS-0084': ['POS-0084', 'INV-0176 · Investor A', '—', 'ACRED · 12-09 · D-22', '1,000 · 9,120 USD', '4,604.30', '50.5%', '8.371 · -8.2%', 'Caution', 'Active\nliquidated ×1', '9.4%'],
    'POS-0110': ['POS-0110', 'INV-0251 · Investor F', '—', 'tAAPL · 12-31 · D-44', '20 · 4,600 USD', '1,800.00', '39.1%', '163.636 · -28.9%', 'Safe Price paused', 'Active', '8.6%'],
    'POS-0077': ['POS-0077', 'INV-0233 · Investor C', '—', 'BUIDL · 03-09 · D-112', '50,000 · 50,000 USD', '17,500.00', '35.0%', '0.700 · -30.0%', 'Safe Price delayed', 'Active', '9.8%'],
    'POS-0102': ['POS-0102', 'INV-0240 · Investor D', '—', 'ACRED · 03-09 · D-112', '300 · 2,736 USD', '1,000.00', '36.5%', '6.061 · -33.5%', 'Safe', 'Active', '9%'],
  };
  for (const [id, cells] of Object.entries(want)) assert.deepEqual(row(SAMPLE, id), cells, id);
});

test('AC21: D-day 표기 D-n / D+n', () => {
  const d = data();
  d.today = '2026-12-10T00:00:00Z';
  assert.equal(row(d, 'POS-0091')[3], 'ACRED · 12-09 · D+1');
});

test('AC22: Collateral 소수 0자리, Debt 소수 2자리(천 단위 구분)', () => {
  const d = data();
  Object.assign(pos(d, 'POS-0077'), { qty: 1234567.5, debt: 1234.005 });
  const r = row(d, 'POS-0077');
  assert.equal(r[4], '1,234,568 · 1,234,568 USD');
  assert.equal(r[5], '1,234.01');
});

test('AC23: LTV는 소수 1자리 + "%", 없으면 "—"', () => {
  assert.equal(row(SAMPLE, 'POS-0110')[6], '39.1%');
  assert.equal(row(SAMPLE, 'POS-0070')[6], '—');
});

test('AC24 AC29 EX25: Liquidated + debt > 0. qty 0이면 "—"·맨 뒤, qty 100이면 숫자로 보이고 거리로 정렬. Grade "—", 강조 없음', () => {
  const d = data();
  Object.assign(pos(d, 'POS-0070'), { status: 'Liquidated', debt: 500 });
  let r = row(d, 'POS-0070');
  assert.deepEqual([r[5], r[6], r[7], r[8]], ['500.00', '—', '—', '—']);
  assert.equal(ids(d).at(-1), 'POS-0070');
  pos(d, 'POS-0070').qty = 100;
  r = row(d, 'POS-0070');
  assert.deepEqual([r[4], r[6], r[7], r[8]], ['100 · 912 USD', '54.8%', '9.091 · -0.3%', '—']);
  assert.match(trHtml(d, 'POS-0070'), /^<tr class="click"/);
  assert.deepEqual(ids(d), ['POS-0091', 'POS-0070', 'POS-0066', 'POS-0061', 'POS-0084', 'POS-0110', 'POS-0077', 'POS-0102']);
});

test('AC24: 청산가와 차이 % 계산(정확한 값)', () => {
  const p = SAMPLE.positions.find((x) => x.id === 'POS-0091') as BrwPosition;
  const lp = liqPriceOf(p, SAMPLE);
  const gap = liqGapPct(p, SAMPLE);
  assert.ok(lp && gap);
  assert.equal(roundRatio(lp, 6), '9.440559'); // 2700 / (520 × 0.55)
  assert.equal(roundRatio(gap, 3), '3.515');
  const p70 = SAMPLE.positions.find((x) => x.id === 'POS-0070') as BrwPosition;
  assert.equal(liqPriceOf(p70, SAMPLE), null);
  assert.equal(liqGapPct(p70, SAMPLE), null);
  assert.equal(liqDistance(p70, SAMPLE), null);
});

test('AC25: liqN > 0이면 Status 아래 흐린 글자 "liquidated ×N"', () => {
  assert.match(trHtml(SAMPLE, 'POS-0084'), /<td>Active<br><span class="muted">liquidated ×1<\/span><\/td>/);
  assert.match(trHtml(SAMPLE, 'POS-0091'), /<td>Active<\/td>/);
});

test('AC26 EX28: Rate는 저장된 숫자 + "%", 0이거나 없으면 "—"', () => {
  const d = data();
  pos(d, 'POS-0102').rate = 0;
  assert.equal(row(d, 'POS-0102')[10], '—');
  const d2: BrwData = { ...SAMPLE, positions: SAMPLE.positions.map((p) => (p.id === 'POS-0102' ? (({ rate: _r, ...rest }) => rest)(p) : p)) };
  assert.equal(row(d2, 'POS-0102')[10], '—');
  const d3 = data();
  pos(d3, 'POS-0102').rate = 9.125;
  assert.equal(row(d3, 'POS-0102')[10], '9.125%');
});

test('AC27 AC28 EX21 EX22: 오라클 배지(Paused > Delayed > Market closed)', () => {
  const d = data();
  assert.deepEqual(oracleBadge('tAAPL', d), { text: 'Price paused', tone: 'bad' });
  assert.deepEqual(oracleBadge('BUIDL', d), { text: 'Price delayed', tone: 'warn' });
  assert.equal(oracleBadge('ACRED', d), null);
  assert.match(trHtml(d, 'POS-0110'), /<span class="badge ok">Safe<\/span> <span class="badge bad">Price paused<\/span>/);
  assert.match(trHtml(d, 'POS-0077'), /<span class="badge ok">Safe<\/span> <span class="badge warn">Price delayed<\/span>/);
  d.oraclePaused.tAAPL = false;
  assert.equal(delayCounted('tAAPL', d), false);
  assert.equal(row(d, 'POS-0110')[8], 'Safe Market closed');
  assert.match(trHtml(d, 'POS-0110'), /<span class="badge neu">Market closed<\/span>/);
  d.equityOpen = true;
  assert.equal(delayCounted('tAAPL', d), true);
  assert.equal(row(d, 'POS-0110')[8], 'Safe Price delayed');
  d.oracleDelay.tAAPL = false;
  assert.equal(oracleBadge('tAAPL', d), null);
  assert.equal(row(d, 'POS-0110')[8], 'Safe');
});

test('AC28: 24/5가 아닌 담보(feed 없음)의 지연은 equityOpen과 무관하게 지연으로 센다', () => {
  const d = data();
  d.equityOpen = false;
  assert.equal(delayCounted('BUIDL', d), true);
  d.equityOpen = true;
  assert.equal(delayCounted('BUIDL', d), true);
});

test('AC36: 오라클 상태와 무관하게 저장된 price로 Grade, LTV, 청산가를 구한다', () => {
  const d = data();
  d.oraclePaused.ACRED = true;
  d.oracleDelay.ACRED = true;
  assert.equal(row(d, 'POS-0091')[6], '56.9%');
  assert.equal(row(d, 'POS-0091')[8], 'Liquidatable Price paused');
  d.price.ACRED = 10;
  assert.equal(row(d, 'POS-0091')[6], '51.9%');
  assert.equal(gradeOfPosition(pos(d, 'POS-0091'), d), 'Caution');
});

// ---- R9 정렬 ----

test('AC29 EX2: 예시 데이터 정렬 순서와 제목 "Positions · 8"', () => {
  assert.deepEqual(ids(SAMPLE), ['POS-0091', 'POS-0066', 'POS-0061', 'POS-0084', 'POS-0110', 'POS-0077', 'POS-0102', 'POS-0070']);
  assert.equal(h2(results(SAMPLE)), 'Positions · 8');
});

test('AC29 6장: 거리가 같은 행, 묶음 ① · ③ 안의 행은 배열 순서를 유지한다', () => {
  const d = data();
  // 같은 거리: POS-0091과 같은 값의 포지션을 앞뒤에 더함
  d.positions.unshift({ ...pos(d, 'POS-0091'), id: 'POS-A' });
  d.positions.push({ ...pos(d, 'POS-0091'), id: 'POS-B' });
  // 묶음 ③ 두 개
  d.positions.unshift({ ...pos(d, 'POS-0070'), id: 'POS-R1' });
  // 묶음 ① 두 개
  d.positions.push({ ...pos(d, 'POS-0102'), id: 'POS-Z1', qty: 0 });
  d.positions.unshift({ ...pos(d, 'POS-0102'), id: 'POS-Z0', qty: 0 });
  const order = ids(d);
  assert.deepEqual(order.slice(0, 5), ['POS-Z0', 'POS-Z1', 'POS-A', 'POS-0091', 'POS-B']);
  assert.deepEqual(order.slice(-2), ['POS-R1', 'POS-0070']);
  const same = sortPositions(d.positions, d);
  assert.equal(same.length, d.positions.length);
});

// ---- R10 R11 ----

test('AC8: gradeCards는 Grade 순서로 건수와 debt 합을 돌려준다', () => {
  assert.deepEqual(gradeCards(SAMPLE).map((c) => [c.grade, c.count]), [['Safe', 3], ['Normal', 0], ['Caution', 3], ['Liquidatable', 1]]);
});

test('AC30 6장: 포지션이 없으면 카드 모두 0 · USDC 0, 제목 "Positions · 0", "No results" 한 행', () => {
  const d = data();
  d.positions = [];
  assert.deepEqual(cardTexts(d), ['Safe 0 · USDC 0', 'Normal 0 · USDC 0', 'Caution 0 · USDC 0', 'Liquidatable 0 · USDC 0']);
  const r = results(d);
  assert.equal(h2(r), 'Positions · 0');
  assert.equal((r.match(/<tr>/g) ?? []).length, 2);
  assert.match(r, /No results/);
});

test('AC31: Liquidatable 행은 hl-bad와 LTV t-bad b, Caution 행은 hl-warn과 t-warn b, 다른 행은 강조 없음', () => {
  assert.match(trHtml(SAMPLE, 'POS-0091'), /^<tr class="click hl-bad"/);
  assert.match(trHtml(SAMPLE, 'POS-0091'), /<td class="c-ltv t-bad b">56\.9%<\/td>/);
  assert.match(trHtml(SAMPLE, 'POS-0066'), /^<tr class="click hl-warn"/);
  assert.match(trHtml(SAMPLE, 'POS-0066'), /<td class="c-ltv t-warn b">51\.9%<\/td>/);
  for (const id of ['POS-0110', 'POS-0077', 'POS-0102', 'POS-0070']) {
    assert.match(trHtml(SAMPLE, id), /^<tr class="click" /, id);
    assert.match(trHtml(SAMPLE, id), /<td class="c-ltv">/, id);
  }
});

// ---- R13 ----

test('AC33: Export CSV 토스트 문구는 "CSV exported"', () => {
  assert.equal(BRW_CSV_TOAST, 'CSV exported');
});

// ---- 표시 규칙 ----

test('AC42: Position, Investor, Market 칸은 말줄임 칸이고 title에 전체 값을 담는다', () => {
  const d = data();
  const long = 'X'.repeat(80);
  Object.assign(pos(d, 'POS-0102'), { id: `POS-${long}`, inv: `INV-${long}`, name: `N${long}` });
  const tr = trHtml(d, `POS-${long}`);
  assert.match(tr, new RegExp(`<td class="c-pos b" title="POS-${long}"><span class="clip"><a href="#/position/POS-${long}">POS-${long}</a></span></td>`));
  assert.match(tr, new RegExp(`<td class="c-inv" title="INV-${long} · N${long}"><span class="clip">INV-${long} · N${long}</span></td>`));
  assert.match(tr, /<td class="c-mkt" title="ACRED · 03-09 · D-112"><span class="clip">ACRED · 03-09 · D-112<\/span><\/td>/);
});

test('6장: 특수 문자 입력은 글자 그대로 비교하고 HTML로 해석되지 않는다', () => {
  const d = data();
  Object.assign(pos(d, 'POS-0102'), { name: '<b>"A&B"</b>' });
  assert.deepEqual(ids(d, f({ inv: '<b>"a&b' })), ['POS-0102']);
  const h = page(d, 'All', f({ inv: '<b>"a&b' }));
  assert.ok(h.includes('value="&lt;b&gt;&quot;a&amp;b"'));
  assert.ok(h.includes('INV-0240 · &lt;b&gt;&quot;A&amp;B&quot;&lt;/b&gt;'));
  assert.ok(!h.includes('<b>"A'));
  assert.equal(row(d, 'POS-0102', f({ inv: '<b>"a&b' }))[1], 'INV-0240 · <b>"A&B"</b>');
});

test('6장: 같은 투자자 · 같은 마켓의 종결 포지션과 새 포지션은 id마다 한 행씩', () => {
  const d = data();
  d.positions.push({ ...pos(d, 'POS-0070'), id: 'POS-0071', status: 'Active', qty: 100, debt: 300 });
  assert.equal(ids(d, f({ inv: 'INV-0233', mk: 'ACRED · 2026-11-20' })).length, 2);
});

test('filterPositions는 정렬하지 않고 데이터 순서를 지킨다', () => {
  assert.deepEqual(filterPositions(SAMPLE.positions, f({ st: 'Active' }), SAMPLE).map((p) => p.id), SAMPLE.positions.filter((p) => p.status === 'Active').map((p) => p.id));
});
