// BRW-002 스펙 변경(Q25~Q27 답변 반영) 단위 테스트. 새로 정해졌거나 바뀐 스펙 항목(AC23, AC25, AC47, EX22)을 고정한다.
// AC46 · EX23(누르는 순간 판정)은 화면 동작이라 e2e/brw-002-change.test.ts에서 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE } from '../web/data/sample.ts';
import type { BrwData } from '../web/lib/borrow.ts';
import { alertLevel, canResend, defaultFilter } from '../web/lib/borrow.ts';
import { BRW_ACTIONS, borrowHtml, resendButtonId } from '../web/views/borrow.ts';

type Pos = (typeof SAMPLE.positions)[number];
type MData = Omit<typeof SAMPLE, 'positions'> & { positions: Pos[] };

function data(): MData {
  return structuredClone(SAMPLE) as MData;
}
function pos(d: MData, id: string): Pos {
  const p = d.positions.find((x) => x.id === id);
  if (!p) throw new Error(id);
  return p;
}
/** POS-0061(ACRED, MKT-1120, D-3)을 본뜬 포지션 하나만 있는 데이터. */
function only(patch: Partial<Pos>): MData {
  const d = data();
  const p = { ...structuredClone(pos(d, 'POS-0061')), id: 'POS-X', ...patch } as Pos;
  d.positions = [p];
  return d;
}
const page = (d: BrwData): string => borrowHtml({ data: d, tab: 'Maturity', filter: defaultFilter() });
function tr(d: BrwData, id: string): string {
  const t = (page(d).match(/<tr class="click[^"]*"[^>]*>.*?<\/tr>/g) ?? []).find((x) => x.includes(`data-value="${id}"`));
  if (!t) throw new Error(`${id} 행이 없다`);
  return t;
}
const hasResend = (d: BrwData, id: string): boolean => tr(d, id).includes(`data-action="${BRW_ACTIONS.resend}"`);

// ACRED 평가액 1000 × 9.12 = 9120, debt 4560이면 LTV 50%(a1 45 이상, a2 52 미만) → 알림 단계 1
const lv1 = (t: string): MData => only({ qty: 1000, debt: 4560, notice: { t, at: '11-16 10:00', ok: true } });
// debt 4800이면 LTV 52.6%(a2 52 이상) → 알림 단계 2
const lv2 = (t: string): MData => only({ qty: 1000, debt: 4800, notice: { t, at: '11-16 10:00', ok: true } });

test('AC23 AC25 EX22: 알림 단계 1에서 "Alert 2x" 없음, "Alert 1.5x" 없음, "Alert 1 " 있음, "Alert 1.5" 없음, "xAlert 1" 있음', () => {
  assert.equal(alertLevel(pos(lv1('Alert 1'), 'POS-X'), lv1('Alert 1')), 1);
  const cases: Array<[string, boolean]> = [
    ['Alert 2x', false],
    ['Alert 1.5x', false],
    ['Alert 1 ', true],
    ['Alert 1.5', false],
    ['xAlert 1', true],
  ];
  for (const [t, want] of cases) {
    const d = lv1(t);
    assert.equal(canResend(pos(d, 'POS-X'), d), want, t);
    assert.equal(hasResend(d, 'POS-X'), want, t);
  }
});

test('AC23: n은 일곱째 글자부터 끝까지의 Number() 값이다. 알림 단계 2에서 "Alert 1.5"는 있음, NaN("Alert 1x", "Alert 1 2")은 단계와 관계없이 없음', () => {
  assert.equal(alertLevel(pos(lv2('Alert 1'), 'POS-X'), lv2('Alert 1')), 2);
  assert.ok(hasResend(lv2('Alert 1.5'), 'POS-X'));
  assert.ok(hasResend(lv2('Alert 2 '), 'POS-X'));
  assert.ok(!hasResend(lv2('Alert 2.5'), 'POS-X'));
  for (const t of ['Alert 1x', 'Alert 1 2', 'Alert 0x']) assert.ok(!hasResend(lv2(t), 'POS-X'), t);
});

test('AC25: /^Alert \\d/에 맞지 않는 알림 종류("xAlert 1", "Alert x", "Alert", "alert 1")는 알림 단계와 관계없이 버튼 있음', () => {
  for (const t of ['xAlert 1', 'Alert x', 'Alert', 'alert 1', 'Alert  1']) {
    const d = only({ qty: 1000, debt: 100, notice: { t, at: '11-16 10:00', ok: true } });
    assert.equal(alertLevel(pos(d, 'POS-X'), d), 0, t);
    assert.ok(hasResend(d, 'POS-X'), t);
  }
});

test('AC47: [Resend notice] 버튼 id는 brw-resend-<포지션 id>다(예 brw-resend-POS-0061)', () => {
  assert.equal(resendButtonId('POS-0061'), 'brw-resend-POS-0061');
  for (const id of ['POS-0061', 'POS-0066']) {
    const btns = tr(SAMPLE, id).match(/<button[^>]*>/g) ?? [];
    assert.equal(btns.length, 1, id);
    assert.match(btns[0] ?? '', new RegExp(`\\sid="brw-resend-${id}"`), id);
  }
  const html = page(SAMPLE);
  assert.equal((html.match(/id="brw-resend-POS-0061"/g) ?? []).length, 1);
});
