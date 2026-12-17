// BRW-003 스펙 변경(Q15~Q16 답변 반영, 둘 다 "현재 구현대로") 단위 테스트. 새로 정해졌거나 바뀐 스펙 항목(AC11, AC33, EX20, EX21, 5.1, 6장)을 고정한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE } from '../web/data/sample.ts';
import type { BrwData } from '../web/lib/borrow.ts';
import { defaultFilter } from '../web/lib/borrow.ts';
import { borrowHtml } from '../web/views/borrow.ts';

type Mkt = (typeof SAMPLE.markets)[number];
type CData = Omit<typeof SAMPLE, 'markets'> & { markets: Mkt[] };

const unesc = (s: string): string =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = (s: string): string => unesc(s.replace(/<[^>]+>/g, ''));

function data(): CData {
  return structuredClone(SAMPLE) as CData;
}
function mkt(d: CData, id: string): Mkt {
  const m = d.markets.find((x) => x.id === id);
  if (!m) throw new Error(id);
  return m;
}
/** 데이터에서 liqEvents 필드를 지운다(EX20). */
function withoutLiqEvents(): BrwData {
  const d: Partial<CData> = data();
  delete d.liqEvents;
  assert.ok(!('liqEvents' in d));
  return d as BrwData;
}

const page = (d: BrwData): string => borrowHtml({ data: d, tab: 'Liquidation', filter: defaultFilter() });
const sections = (h: string): string[] => h.match(/<section class="card[^"]*">.*?<\/section>/g) ?? [];
const h2 = (card: string): string => text(/<h2>(.*?)<\/h2>/.exec(card)?.[1] ?? '');
const bodyTrs = (card: string): string[] => (/<tbody>(.*?)<\/tbody>/.exec(card)?.[1] ?? '').match(/<tr[^>]*>.*?<\/tr>/g) ?? [];
const cells = (tr: string): string[] => [...tr.matchAll(/<td[^>]*>(.*?)<\/td>/g)].map((m) => text(m[1] ?? ''));
const waitRow = (card: string, id: string): string => bodyTrs(card).find((t) => t.includes(`data-value="${id}"`)) ?? '';

test('AC33 EX20: liqEvents 필드가 없으면 빈 배열일 때와 같게 보인다', () => {
  const d = withoutLiqEvents();
  const empty = data();
  empty.liqEvents = [];
  const h = page(d);
  assert.equal(h, page(empty));
  const events = sections(h)[1];
  assert.equal(h2(events ?? ''), 'Liquidation events · Last 30 days · 0');
  assert.match(events ?? '', /<td colspan="8" class="empty">No results<\/td>/);
  assert.equal(bodyTrs(events ?? '').length, 1);
});

test('AC33 EX20: liqEvents 필드가 없어도 Waiting for liquidation 카드는 EX1과 같다', () => {
  const wait = sections(page(withoutLiqEvents()))[0] ?? '';
  assert.equal(wait, sections(page(SAMPLE))[0]);
  assert.equal(h2(wait), 'Waiting for liquidation · 1');
  assert.deepEqual(cells(waitRow(wait, 'POS-0091')), ['POS-0091', 'INV-0201 · Investor B', '56.9%', '55%', 'No', 'Alert 2 · 11-16 18:02']);
});

test('AC2 AC11 EX21 6장: lltv 0.0000001이면 표에 보이고 LLTV 칸은 지수 표기 1e-7%', () => {
  const d = data();
  mkt(d, 'MKT-1209').lltv = 0.0000001;
  const wait = sections(page(d))[0] ?? '';
  const row = waitRow(wait, 'POS-0091');
  assert.notEqual(row, '');
  assert.equal(cells(row)[3], '1e-7%');
});
