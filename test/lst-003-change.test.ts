// LST-003 스펙 변경(Q20~Q24 반영) 단위 테스트. 새로 정해진 AC50 · AC52 · AC54와 EX40을 계산 · 화면 함수로 본다.
// 키보드 · 포커스(AC51, AC53, EX41)와 실제 대비(AC54)는 e2e/lst-003-change.test.ts가 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import type { AppState } from '../web/lib/state.ts';
import { createState } from '../web/lib/state.ts';
import type { CaForm } from '../web/lib/collateral.ts';
import { CA_TEXT, submitAdd, submitRemove } from '../web/lib/collateral.ts';
import { issuerFieldHtml } from '../web/views/collateral.ts';
import { STALE_TOAST, approveRequest, typeInfo } from '../web/lib/review.ts';

const NOW = Date.parse('2026-12-19T10:15:00.000Z');

function st(): AppState {
  const s = createState();
  s.role = 'ops';
  return s;
}

const EX1: CaForm = { a: 'APLD', type: 'External', issuer: 'Ondo', oracle: 'Chainlink · 0x88a1…', max: '35', a1: '40', a2: '45' };

test('AC50: "Select…"(빈 값)에서 Issuer 칸은 받은 글자를 그대로 두고 활성, 필수 표시와 "DAP-issued" 글자가 없다', () => {
  // External → Select…: 칸의 글자를 그대로 넘겨 다시 그린다.
  const sel = issuerFieldHtml('', 'Ondo');
  assert.ok(sel.includes('value="Ondo"'));
  assert.ok(!sel.includes('disabled'));
  assert.ok(!sel.includes('class="req"'));
  assert.ok(!sel.includes(CA_TEXT.dapNote));
  // 이어서 External로 다시 고르면 글자가 그대로 있다.
  const ext = issuerFieldHtml('External', 'Ondo');
  assert.ok(ext.includes('value="Ondo"'));
  assert.ok(!ext.includes('disabled'));
  // DAP-issued → Select…: DAP-issued에서 이미 지운 빈 칸이 활성으로 돌아온다.
  const dap = issuerFieldHtml('DAP-issued', 'Ondo');
  assert.ok(dap.includes('value=""'));
  const back = issuerFieldHtml('', '');
  assert.ok(back.includes('value=""'));
  assert.ok(!back.includes('disabled'));
  assert.ok(!back.includes(CA_TEXT.dapNote));
});

test('AC50 EX40: Select…로 Submit은 필수 칸 토스트, External로 되돌려 Submit은 EX1과 같은 요청', () => {
  const s = st();
  assert.deepEqual(submitAdd(s, { ...EX1, type: '' }, NOW), { kind: 'invalid', message: 'Fill in all required fields' });
  assert.equal(s.data.requests.length, 1);
  assert.equal(s.data.seq.req, 13);
  assert.equal(s.data.audit.length, 0);
  assert.deepEqual(submitAdd(s, EX1, NOW), { kind: 'created', id: 'REQ-L-0013' });
  assert.equal((s.data.requests[0]?.payload as Record<string, unknown> | undefined)?.['issuer'], 'Ondo');
  assert.equal(s.data.requests[0]?.summary, 'Add APLD · External · 35/40/45');
});

test('AC52: 담보가 Removed가 된 뒤에도 Remove 제출은 막지 않고 요청을 만든다. 승인은 APR-002 대상 확인이 거른다', () => {
  const s = st();
  const c = s.data.collat.find((x) => x.a === 'BUIDL');
  assert.ok(c);
  c.status = 'Removed';
  assert.deepEqual(submitRemove(s, 'BUIDL', 'Issuer terms ended', NOW), { kind: 'created', id: 'REQ-L-0013' });
  const r = s.data.requests[0];
  assert.deepEqual({ type: r?.type, target: r?.target, summary: r?.summary, payload: r?.payload, status: r?.status }, {
    type: 'collat_remove',
    target: 'BUIDL',
    summary: 'Remove BUIDL · Issuer terms ended',
    payload: { a: 'BUIDL' },
    status: 'In Review',
  });
  assert.equal(s.data.seq.req, 14);
  assert.equal(s.data.audit.length, 1);
  s.role = 'co';
  const before = JSON.stringify({ c: s.data.collat, m: s.data.markets });
  const res = approveRequest(s, 'REQ-L-0013', typeInfo('collat_remove').checks.map(() => true), NOW);
  assert.equal(res.kind, 'stale');
  assert.equal(STALE_TOAST, 'Changed by another action. Try again.');
  assert.equal(JSON.stringify({ c: s.data.collat, m: s.data.markets }), before);
  assert.equal(s.data.requests[0]?.status, 'In Review');
});

test('AC52: 그 담보의 collat_remove가 이미 검토 중이어도 Remove 제출은 막지 않는다', () => {
  const s = st();
  assert.equal(submitRemove(s, 'BUIDL', 'first', NOW).kind, 'created');
  assert.deepEqual(submitRemove(s, 'BUIDL', 'second', NOW), { kind: 'created', id: 'REQ-L-0014' });
  assert.equal(s.data.requests[0]?.summary, 'Remove BUIDL · second');
  assert.equal(s.data.requests.filter((x) => x.type === 'collat_remove' && x.target === 'BUIDL').length, 2);
});

test('AC54: DAP-issued 옆 글자는 공통 비활성 사유 스타일 .why로 그리고, .why는 색 토큰을 쓴다', () => {
  const html = issuerFieldHtml('DAP-issued', '');
  assert.ok(html.includes(`<span class="why">${CA_TEXT.dapNote}</span>`));
  const css = readFileSync(new URL('../web/styles.css', import.meta.url), 'utf8');
  assert.match(css, /^\.why\{color:var\(--mute\)/m);
});
