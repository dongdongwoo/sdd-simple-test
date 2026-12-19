// BRW-001 재작업 1회차(verify-report 차수 1 결함 1) 단위 테스트. AC47 상태가 된 뒤 선택 상자를 다시 고르는 흐름.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE } from '../web/data/sample.ts';
import type { BrwData } from '../web/lib/borrow.ts';
import { gradeOfPosition, patchFilter, visiblePositions } from '../web/lib/borrow.ts';

type Mkt = (typeof SAMPLE.markets)[number];
type MData = Omit<typeof SAMPLE, 'markets'> & { markets: Mkt[] };

function data(): MData {
  return structuredClone(SAMPLE) as MData;
}
function dropMarket(d: MData): void {
  for (const m of d.markets) if (m.mat === '2026-11-20') m.status = 'Unregistered';
}
const chosen = { q: '', inv: '', mk: 'ACRED · 2026-11-20', gr: 'All', st: 'All' };

test('AC47 AC15 결함 1: 고른 마켓이 사라진 뒤 Grade에서 Caution을 고르면 Grade가 Caution인 포지션만 남는다', () => {
  const d = data();
  dropMarket(d);
  const f = patchFilter(chosen, { gr: 'Caution' }, d.markets);
  assert.equal(f.mk, 'All');
  assert.equal(f.gr, 'Caution');
  const rows = visiblePositions(d as BrwData, f);
  assert.ok(rows.length > 0 && rows.length < d.positions.length);
  assert.ok(rows.every((p) => gradeOfPosition(p, d as BrwData) === 'Caution'));
});

test('AC47 AC16 결함 1: 고른 마켓이 사라진 뒤 Status에서 Repaid를 고르면 status가 Repaid인 포지션만 남는다', () => {
  const d = data();
  dropMarket(d);
  const f = patchFilter({ ...chosen, gr: 'Caution' }, { st: 'Repaid' }, d.markets);
  assert.deepEqual({ mk: f.mk, gr: f.gr, st: f.st }, { mk: 'All', gr: 'All', st: 'Repaid' });
  assert.deepEqual(visiblePositions(d as BrwData, f).map((p) => p.id), ['POS-0070']);
});

test('AC47 결함 1: 고른 마켓이 사라진 뒤 텍스트 필터를 바꿔도 두 텍스트 값은 그대로 이어 쓴다', () => {
  const d = data();
  dropMarket(d);
  const f = patchFilter({ ...chosen, q: 'pos-006' }, { inv: 'x' }, d.markets);
  assert.deepEqual(f, { q: 'pos-006', inv: 'x', mk: 'All', gr: 'All', st: 'All' });
});

test('AC14 AC15: Market 값이 선택지에 있으면 다른 선택 상자를 바꿔도 Market 값을 이어 쓴다', () => {
  const d = data();
  const f = patchFilter(chosen, { gr: 'Caution' }, d.markets);
  assert.deepEqual(f, { ...chosen, gr: 'Caution' });
  assert.deepEqual(visiblePositions(d as BrwData, f).map((p) => p.id).sort(), ['POS-0061', 'POS-0066']);
});
