// BRW-001 스펙 변경(Q32, Q33 답변 반영) 단위 테스트. AC49(Grade · Status 값만 선택지 밖), AC50(저장된 필터 값을 "All"로 바꾸는 시점)을 고정한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE } from '../web/data/sample.ts';
import type { BrwData, BrwFilter } from '../web/lib/borrow.ts';
import { defaultFilter, gradeOfPosition, marketOptions, patchFilter, visiblePositions } from '../web/lib/borrow.ts';
import { BRW_IDS, borrowHtml } from '../web/views/borrow.ts';

type Mkt = (typeof SAMPLE.markets)[number];
type MData = Omit<typeof SAMPLE, 'markets'> & { markets: Mkt[] };

function data(): MData {
  return structuredClone(SAMPLE) as MData;
}
function f(patch: Partial<BrwFilter> = {}): BrwFilter {
  return { ...defaultFilter(), ...patch };
}
const ids = (d: BrwData, filter: BrwFilter): string[] => visiblePositions(d, filter).map((p) => p.id);
const MK = 'ACRED · 2026-11-20';
function setMarketGone(d: MData, gone: boolean): void {
  for (const m of d.markets) if (m.mat === '2026-11-20') m.status = gone ? 'Unregistered' : 'Active';
}
/** 선택 상자 id의 selected 옵션 값. */
function selected(h: string, id: string): string | undefined {
  const sel = h.match(new RegExp(`<select[^>]*id="${id}"[^>]*>(.*?)</select>`))?.[1] ?? '';
  return sel.match(/<option value="([^"]*)" selected>/)?.[1];
}

test('AC49: Market 유효, Grade 선택지 밖, Status "Repaid"이면 Grade 조건 없이 Market과 Status "Repaid"로 거른다', () => {
  const d = data();
  const repaid = d.positions.filter((p) => p.status === 'Repaid');
  assert.ok(repaid.length > 0);
  const p = repaid[0];
  const label = marketOptions(d.markets).find((o) => o.id === p?.mkt)?.label;
  if (!label) throw new Error('market');
  const want = d.positions.filter((x) => x.mkt === p?.mkt && x.status === 'Repaid').map((x) => x.id);
  assert.deepEqual(ids(d, f({ mk: label, gr: 'Foo', st: 'Repaid' })).sort(), want.sort());
  assert.deepEqual(ids(d, f({ mk: label, gr: 'Foo', st: 'Repaid' })), ids(d, f({ mk: label, st: 'Repaid' })));
});

test('AC49: Market "All"이고 Grade 선택지 밖이면 Grade만 All로 보고 Status와 텍스트 필터는 그대로 적용한다', () => {
  const d = data();
  assert.deepEqual(ids(d, f({ gr: 'safe', st: 'Repaid' })), ['POS-0070']);
  assert.deepEqual(ids(d, f({ gr: 'Foo', q: 'pos-006' })), ids(d, f({ q: 'pos-006' })));
  assert.deepEqual(ids(d, f({ gr: 'Foo', inv: 'investor c' })), ids(d, f({ inv: 'investor c' })));
});

test('AC49: Market 유효, Status 선택지 밖이면 Status만 All로 보고 Market과 Grade로 거른다', () => {
  const d = data();
  assert.deepEqual(ids(d, f({ mk: MK, gr: 'Caution', st: 'Foo' })), ['POS-0066', 'POS-0061']);
  assert.deepEqual(ids(d, f({ mk: MK, gr: 'Caution', st: 'Foo' })), ids(d, f({ mk: MK, gr: 'Caution' })));
  const rows = visiblePositions(d as BrwData, f({ gr: 'Caution', st: 'pending' }));
  assert.ok(rows.length > 0 && rows.every((p) => gradeOfPosition(p, d as BrwData) === 'Caution'));
});

test('AC49: 선택지 밖인 선택 상자는 "All"로 보이고 나머지 선택 상자와 텍스트 입력 칸은 저장된 값을 보인다', () => {
  const d = data();
  const h = borrowHtml({ data: d, tab: 'All', filter: f({ mk: MK, gr: 'Foo', st: 'Repaid', q: 'pos-0' }) });
  assert.equal(selected(h, BRW_IDS.gr), 'All');
  assert.equal(selected(h, BRW_IDS.st), 'Repaid');
  assert.equal(selected(h, BRW_IDS.mk), MK);
  assert.match(h, new RegExp(`<input type="text" id="${BRW_IDS.q}"[^>]*value="pos-0"`));
  const h2 = borrowHtml({ data: d, tab: 'All', filter: f({ gr: 'Caution', st: 'Foo' }) });
  assert.equal(selected(h2, BRW_IDS.gr), 'Caution');
  assert.equal(selected(h2, BRW_IDS.st), 'All');
});

test('AC50 ①: 필터를 바꾸지 않은 채 사라진 마켓이 선택지에 돌아오면 저장된 예전 Market · Grade · Status 값이 다시 적용된다', () => {
  const d = data();
  const stored = f({ mk: MK, gr: 'Caution', st: 'Active' });
  const before = ids(d, stored);
  assert.deepEqual(before, ['POS-0066', 'POS-0061']);
  setMarketGone(d, true);
  const h = borrowHtml({ data: d, tab: 'All', filter: stored });
  assert.equal(selected(h, BRW_IDS.mk), 'All');
  assert.equal(selected(h, BRW_IDS.gr), 'All');
  assert.equal(selected(h, BRW_IDS.st), 'All');
  assert.deepEqual(ids(d, stored), ids(d, f()));
  // 다시 그려도 저장된 값은 그대로다
  assert.deepEqual(stored, f({ mk: MK, gr: 'Caution', st: 'Active' }));
  setMarketGone(d, false);
  assert.deepEqual(ids(d, stored), before);
  const h2 = borrowHtml({ data: d, tab: 'All', filter: stored });
  assert.equal(selected(h2, BRW_IDS.mk), MK);
  assert.equal(selected(h2, BRW_IDS.gr), 'Caution');
  assert.equal(selected(h2, BRW_IDS.st), 'Active');
});

test('AC50 ①: AC49 경우도 필터를 바꾸지 않으면 저장된 선택지 밖 Grade 값은 그대로 남는다', () => {
  const d = data();
  const stored = f({ gr: 'Foo', st: 'Repaid' });
  borrowHtml({ data: d, tab: 'All', filter: stored });
  visiblePositions(d as BrwData, stored);
  assert.deepEqual(stored, f({ gr: 'Foo', st: 'Repaid' }));
});

test('AC50 ②: AC47 경우 필터 하나를 바꾸면 저장 값을 All로 확정한 뒤 바꾼 값을 덮어쓰고, 마켓이 돌아와도 예전 값은 다시 적용되지 않는다', () => {
  for (const patch of [{ q: 'pos-0' }, { inv: 'x' }, { gr: 'Safe' }, { st: 'Repaid' }] as Partial<BrwFilter>[]) {
    const d = data();
    const raw = f({ mk: MK, gr: 'Caution', st: 'Active', q: 'p', inv: 'i' });
    setMarketGone(d, true);
    const saved = patchFilter(raw, patch, d.markets);
    assert.deepEqual(saved, { ...raw, mk: 'All', gr: 'All', st: 'All', ...patch }, JSON.stringify(patch));
    setMarketGone(d, false);
    assert.equal(saved.mk, 'All');
    const h = borrowHtml({ data: d, tab: 'All', filter: saved });
    assert.equal(selected(h, BRW_IDS.mk), 'All');
  }
});

test('AC50 ②: AC47 경우 Market 선택 상자에서 다른 마켓을 고르면 Grade · Status는 All로 확정된다', () => {
  const d = data();
  setMarketGone(d, true);
  const other = marketOptions(d.markets)[0]?.label;
  if (!other) throw new Error('market');
  const saved = patchFilter(f({ mk: MK, gr: 'Caution', st: 'Active' }), { mk: other }, d.markets);
  assert.deepEqual(saved, f({ mk: other }));
});

test('AC50 ②: AC49 경우 필터 하나를 바꾸면 선택지 밖 값만 All로 확정되고 나머지 값과 텍스트 두 개는 그대로다', () => {
  const d = data();
  assert.deepEqual(patchFilter(f({ mk: MK, gr: 'Foo', st: 'Repaid', inv: 'c' }), { q: 'pos' }, d.markets), f({ mk: MK, gr: 'All', st: 'Repaid', inv: 'c', q: 'pos' }));
  assert.deepEqual(patchFilter(f({ gr: 'Caution', st: 'Foo' }), { inv: 'x' }, d.markets), f({ gr: 'Caution', st: 'All', inv: 'x' }));
  // 요약 카드(Grade 값 하나를 바꿈)도 같다
  assert.deepEqual(patchFilter(f({ gr: 'Foo', st: 'Bar' }), { gr: 'Normal' }, d.markets), f({ gr: 'Normal', st: 'All' }));
});
