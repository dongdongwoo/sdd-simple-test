// LPS-001 스펙 변경(Q19, Q20 답) 단위 테스트. sup 자릿수 형식 이탈(AC46, EX30)과 요약 3칸 배치(AC47)를 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createState } from '../web/lib/state.ts';
import type { AppState } from '../web/lib/state.ts';
import { lpStat, lpsSummary, toMicro } from '../web/lib/lps.ts';
import { lpsHtml } from '../web/views/lps.ts';

function st(): AppState {
  const s = createState();
  s.role = 'ops';
  return s;
}

test('AC46 EX30: MKT-1209 INV-L001 Active 행 sup이 0.0000001이면 대여액 계산이 예외를 던지고 화면이 그려지지 않는다', () => {
  const s = st();
  const row = s.data.lps['MKT-1209'].find((r) => r.lp === 'INV-L001 · Institution A' && r.st === 'Active');
  assert.ok(row);
  row.sup = 0.0000001;
  assert.throws(() => toMicro(0.0000001));
  assert.throws(() => lpsSummary(s.data));
  assert.throws(() => lpStat(s.data.lps, { inv: 'INV-L001', name: 'Institution A' }));
  assert.throws(() => lpsHtml(s.data));
});

test('AC46: Matured 행의 sup이 소수 6자리를 넘어도 예외(반올림 · 버림 없음)', () => {
  const s = st();
  const row = s.data.lps['MKT-1209'].find((r) => r.lp === 'INV-L001 · Institution A' && r.st === 'Active');
  assert.ok(row);
  row.st = 'Matured';
  row.sup = 1.0000004; // 반올림 · 버림하면 1.000000이 되는 값
  assert.throws(() => lpsHtml(s.data));
});

test('AC46: 소수 6자리까지는 예외가 없다(경계)', () => {
  assert.equal(toMicro(0.000001), 1n);
  assert.equal(toMicro(1.123456), 1_123_456n);
  assert.throws(() => toMicro(1.1234567));
});

test('AC47: 요약 3칸은 .stats 요소 하나 안에 Approved LPs, Open offers, Lending (active) 순서로 있다', () => {
  const h = lpsHtml(st().data);
  assert.equal(h.match(/class="stats"/g)?.length, 1);
  const stats = /<div class="stats">((?:<div class="stat"><div class="l">[^<]*<\/div><div class="v">[^<]*<\/div><\/div>)*)<\/div>/.exec(h)?.[1] ?? '';
  const labels = Array.from(stats.matchAll(/<div class="l">([^<]*)<\/div>/g)).map((m) => m[1]);
  assert.deepEqual(labels, ['Approved LPs', 'Open offers', 'Lending (active)']);
  assert.equal(h.match(/<div class="stat">/g)?.length, 3);
});
