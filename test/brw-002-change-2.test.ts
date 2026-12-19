// BRW-002 스펙 변경(Q28, Q29 답변 반영) 단위 테스트. AC49 · EX25(목록 대상 여부를 판정하지 않음)를 계산 함수 수준에서 고정한다.
// AC46 · AC48 · EX24(누른 순간 판정 뒤 포커스)는 화면 동작이라 e2e/brw-002-change-2.test.ts에서 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createState } from '../web/lib/state.ts';
import { applyResend, canResend, defaultFilter, maturityPositions } from '../web/lib/borrow.ts';
import { borrowHtml, resendDesc } from '../web/views/borrow.ts';

const NOW = Date.parse('2030-01-01T00:23:00Z');

test('AC49 EX25: MKT-1120 만기를 2026-11-25(D-day 8)로 바꿔 목록 대상에서 빠져도 배열의 POS-0061은 표시 조건이 맞아 재발송이 반영되고, 다시 그린 표에는 행이 없다', () => {
  const s = createState();
  s.role = 'ops';
  const m = s.data.markets.find((x) => x.id === 'MKT-1120');
  if (!m) throw new Error('MKT-1120');
  m.mat = '2026-11-25';
  assert.deepEqual(maturityPositions(s.data.positions, s.data).map((p) => p.id), []);
  const p = s.data.positions.find((x) => x.id === 'POS-0061');
  if (!p) throw new Error('POS-0061');
  assert.equal(canResend(p, s.data), true);
  assert.equal(resendDesc(p), 'Resend the last notice (D-7) to INV-0150.');
  const r = applyResend(s, 'POS-0061', 'Other', NOW);
  assert.equal(r.ok, true);
  assert.equal(p.notice?.ok, true);
  assert.equal(s.data.posEvents['POS-0061']?.[0]?.[2], 'Notice resent');
  assert.equal(s.data.audit[0]?.target, 'POS-0061');
  assert.equal(s.data.audit[0]?.reason, 'Other');
  const html = borrowHtml({ data: s.data, tab: 'Maturity', filter: defaultFilter() });
  assert.ok(!html.includes('data-value="POS-0061"'));
  assert.ok(!html.includes('data-value="POS-0066"'));
  assert.match(html, /<h2>Due within 7 days or past due · 0<\/h2>/);
});
