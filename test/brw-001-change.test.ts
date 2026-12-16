// BRW-001 스펙 변경(Q25~Q31 답변 반영) 단위 테스트. 새로 정해졌거나 바뀐 스펙 항목을 고정한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE } from '../web/data/sample.ts';
import type { BrwData, BrwFilter } from '../web/lib/borrow.ts';
import { defaultFilter, gradeCards, marketOptions, visiblePositions } from '../web/lib/borrow.ts';
import { BRW_IDS, BRW_TABS, borrowHtml, borrowResultsHtml } from '../web/views/borrow.ts';

type Pos = (typeof SAMPLE.positions)[number];
type Mkt = (typeof SAMPLE.markets)[number];
type MData = Omit<typeof SAMPLE, 'positions' | 'markets'> & { positions: Pos[]; markets: Mkt[] };

const unesc = (s: string): string =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = (s: string): string => unesc(s.replace(/<br>/g, '\n').replace(/<[^>]+>/g, ''));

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

function rowCells(d: BrwData, id: string): string[] {
  const tr = (borrowResultsHtml({ data: d, filter: f() }).match(/<tr class="click[^"]*"[^>]*>.*?<\/tr>/g) ?? []).find((t) => t.includes(`data-value="${id}"`));
  if (!tr) throw new Error(`${id} 행이 없다`);
  return (tr.match(/<td[^>]*>.*?<\/td>/g) ?? []).map((td) => text(td));
}
function cardAmounts(d: BrwData): string[] {
  const h = borrowHtml({ data: d, tab: 'All', filter: f() });
  return (h.match(/<span class="x[^"]*">(.*?)<\/span>/g) ?? []).map((s) => text(s));
}

test('AC22 AC37 EX32: qty 2.5이면 Collateral 칸은 "3 · 23 USD"(절반은 0에서 먼 쪽)', () => {
  const d = data();
  pos(d, 'POS-0102').qty = 2.5;
  assert.equal(rowCells(d, 'POS-0102')[4], '3 · 23 USD');
});

test('AC22 AC37: 수량의 소수 0자리 표시 반올림은 정확한 값에서 절반을 0에서 먼 쪽으로 한 번만 한다', () => {
  const d = data();
  for (const [qty, want] of [
    [0.5, '1'],
    [1.5, '2'],
    [2.4999, '2'],
    [1234.5, '1,235'],
  ] as const) {
    pos(d, 'POS-0102').qty = qty;
    assert.equal(rowCells(d, 'POS-0102')[4]?.split(' · ')[0], want, String(qty));
  }
});

test('AC37 Q31: 요약 카드 금액은 debt 정확한 합을 소수 0자리에서 절반을 0에서 먼 쪽으로 올린다', () => {
  const d = data();
  pos(d, 'POS-0102').debt = 1000.5;
  const safe = gradeCards(d).find((c) => c.grade === 'Safe');
  assert.equal(safe?.count, 3);
  assert.equal(cardAmounts(d)[0], 'USDC 20,301');
  pos(d, 'POS-0102').debt = 1000.49;
  assert.equal(cardAmounts(d)[0], 'USDC 20,300');
});

test('AC14 Q31: 같은 표시 이름 마켓은 구분자 " · "로 "col · mat · id"를 보인다', () => {
  const d = data();
  const i = d.markets.findIndex((m) => m.id === 'MKT-1209');
  const base = d.markets[i] as Mkt;
  d.markets.splice(i + 1, 0, { ...base, id: 'MKT-1209B' });
  const labels = marketOptions(d.markets).map((o) => o.label);
  assert.ok(labels.includes('ACRED · 2026-12-09 · MKT-1209'));
  assert.ok(labels.includes('ACRED · 2026-12-09 · MKT-1209B'));
  const h = borrowHtml({ data: d, tab: 'All', filter: f() });
  assert.ok(h.includes('>ACRED · 2026-12-09 · MKT-1209<'));
});

test('AC35 Q31: Position ID 입력 칸 id는 bq, Investor ID / Name 입력 칸 id는 binv', () => {
  assert.equal(BRW_IDS.q, 'bq');
  assert.equal(BRW_IDS.inv, 'binv');
  const h = borrowHtml({ data: data(), tab: 'All', filter: f() });
  assert.match(h, /<input type="text" id="bq"[^>]*placeholder="POS-"/);
  assert.match(h, /<input type="text" id="binv"[^>]*placeholder="Search investor"/);
});

test('AC46: 어느 탭에서도 페이지 머리 [Export CSV] 버튼의 id는 brw-csv다', () => {
  for (const tab of BRW_TABS) {
    const h = borrowHtml({ data: data(), tab, filter: f() });
    const btns = h.match(/<button[^>]*>Export CSV<\/button>/g) ?? [];
    assert.equal(btns.length, 1, tab);
    assert.match(btns[0] as string, /id="brw-csv"/, tab);
    assert.equal(h.match(/id="brw-csv"/g)?.length, 1, tab);
  }
});

test('AC47: Market 값이 선택지에 없으면 Market · Grade · Status를 All로 보고 텍스트 필터 두 개는 그대로 적용한다', () => {
  const d = data();
  assert.deepEqual(ids(d, f({ mk: 'ACRED · 1999-01-01', gr: 'Caution', st: 'Repaid' })), ids(d));
  assert.deepEqual(ids(d, f({ mk: 'ACRED · 1999-01-01', gr: 'Caution', st: 'Repaid', q: 'pos-01' })), ['POS-0110', 'POS-0102']);
  assert.deepEqual(ids(d, f({ mk: 'ACRED · 1999-01-01', gr: 'Safe', st: 'Active', inv: 'investor c' })), ['POS-0077', 'POS-0070']);
});

test('AC47: 고른 마켓이 데이터 변경으로 사라지거나 이름이 바뀌면 선택지에 없는 값이 되어 세 선택 상자를 All로 본다', () => {
  const d = data();
  const filter = f({ mk: 'ACRED · 2026-11-20', st: 'Active' });
  assert.deepEqual(ids(d, filter), ['POS-0066', 'POS-0061']);
  const m = d.markets.find((x) => x.mat === '2026-11-20');
  if (!m) throw new Error('market');
  m.status = 'Unregistered';
  assert.deepEqual(ids(d, filter), ids(d));
  const d2 = data();
  const m2 = d2.markets.find((x) => x.mat === '2026-11-20');
  if (!m2) throw new Error('market');
  m2.mat = '2026-11-21';
  assert.deepEqual(ids(d2, filter), ids(d2));
  assert.deepEqual(ids(d2, { ...filter, q: 'pos-006' }), ['POS-0066', 'POS-0061']);
});

test('AC47: Market 값이 선택지에 있으면 그 선택지의 마켓 id로 거른다', () => {
  const d = data();
  assert.deepEqual(ids(d, f({ mk: 'ACRED · 2026-11-20', gr: 'Caution' })), ['POS-0066', 'POS-0061']);
});
