// BRW-002 검증 담당 단위 테스트(보강 차수 1). 스펙 변경(Q25~Q27)으로 정해진 AC23 · AC25 · AC40 · AC47의 고정 입력을 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE } from '../web/data/sample.ts';
import type { AppState } from '../web/lib/state.ts';
import { createState } from '../web/lib/state.ts';
import type { BrwData } from '../web/lib/borrow.ts';
import { alertLevel, applyResend, canResend, defaultFilter } from '../web/lib/borrow.ts';
import { borrowHtml } from '../web/views/borrow.ts';

type Pos = (typeof SAMPLE.positions)[number];
type MData = Omit<typeof SAMPLE, 'positions'> & { positions: Pos[] };

function base(): Pos {
  const p = SAMPLE.positions.find((x) => x.id === 'POS-0061');
  if (!p) throw new Error('POS-0061');
  return structuredClone(p) as Pos;
}
/** POS-0061(ACRED 9.12, a1 45, a2 52, MKT-1120 D-3)을 본뜬 포지션 하나만 있는 데이터. */
function only(patch: Partial<Pos>): MData {
  const d = structuredClone(SAMPLE) as MData;
  d.positions = [{ ...base(), id: 'POS-X', ...patch } as Pos];
  return d;
}
const page = (d: BrwData): string => borrowHtml({ data: d, tab: 'Maturity', filter: defaultFilter() });
function shown(d: BrwData): boolean {
  const t = (page(d).match(/<tr class="click[^"]*"[^>]*>.*?<\/tr>/g) ?? []).find((x) => x.includes('data-value="POS-X"'));
  if (!t) throw new Error('POS-X 행이 없다');
  return t.includes('data-action="brw-resend"');
}
const at = (t: string, debt: number, qty = 1000): MData => only({ qty, debt, notice: { t, at: '11-16 10:00', ok: false } });
// 평가액 9120: debt 100 → 단계 0, 4560(50%) → 단계 1, 4800(52.6%) → 단계 2
const LV = { 0: 100, 1: 4560, 2: 4800 } as const;

test('verify AC23: n은 일곱째 글자부터 끝까지의 JS Number() 값이다("Alert 1e0" 1, "Alert 0x2" 2, "Alert 1.0" 1, "Alert 2\\t" 2, "Alert 0" 0)', () => {
  for (const [lv, debt] of Object.entries(LV)) assert.equal(alertLevel(at('Alert 1', debt).positions[0] as Pos, at('Alert 1', debt)), Number(lv));
  const cases: Array<[string, 0 | 1 | 2, boolean]> = [
    ['Alert 1e0', 1, true],
    ['Alert 1e0', 0, false],
    ['Alert 0x2', 1, false],
    ['Alert 0x2', 2, true],
    ['Alert 1.0', 1, true],
    ['Alert 2\t', 1, false],
    ['Alert 2\t', 2, true],
    ['Alert 0', 0, true],
    ['Alert 0.5', 0, false],
    ['Alert 9', 2, false],
  ];
  for (const [t, lv, want] of cases) {
    const d = at(t, LV[lv]);
    assert.equal(canResend(d.positions[0] as Pos, d), want, `${JSON.stringify(t)} 단계 ${lv}`);
    assert.equal(shown(d), want, `${JSON.stringify(t)} 단계 ${lv}`);
  }
});

test('verify AC23 AC45: 평가액 0(알림 단계 2)이어도 n이 NaN("Alert 2x", "Alert 1 2")이면 버튼이 없고, "Alert 2 "는 있다', () => {
  for (const [t, want] of [['Alert 2x', false], ['Alert 1 2', false], ['Alert 2 ', true], ['Alert 1.5', true]] as const) {
    const d = at(t, 100, 0);
    assert.equal(alertLevel(d.positions[0] as Pos, d), 2);
    assert.equal(canResend(d.positions[0] as Pos, d), want, t);
    assert.equal(shown(d), want, t);
  }
});

test('verify AC24 AC25: "Liquidatable"과 글자가 정확히 같지 않은 알림("Liquidatable ", "liquidatable", "Alert-1", "Alert -1")은 AC25대로 Grade와 관계없이 버튼이 있다', () => {
  for (const t of ['Liquidatable ', 'liquidatable', 'Alert-1', 'Alert -1', ' Alert 1', '']) {
    const d = at(t, LV[0]); // Grade Safe, 알림 단계 0
    assert.equal(canResend(d.positions[0] as Pos, d), true, JSON.stringify(t));
    assert.equal(shown(d), true, JSON.stringify(t));
  }
  const d = at('Liquidatable', LV[0]);
  assert.equal(canResend(d.positions[0] as Pos, d), false);
});

test('verify AC39 AC23 AC25: debt 0이면 notice.t 형식("xAlert 1", "Alert 0", "D-7")과 관계없이 버튼이 없다', () => {
  for (const t of ['xAlert 1', 'Alert 0', 'D-7', 'Alert 1 ']) {
    const d = at(t, 0);
    assert.equal(canResend(d.positions[0] as Pos, d), false, t);
    assert.equal(shown(d), false, t);
  }
});

function st(d: MData): AppState {
  const s = createState();
  s.data = d as unknown as AppState['data'];
  return s;
}

test('verify AC40 AC23 AC25: 실행 시점 재판정도 바뀐 규칙을 쓴다. "Alert 2x"는 거절하고 아무것도 바꾸지 않으며, "xAlert 1"은 반영한다', () => {
  const d1 = at('Alert 2x', LV[2]);
  const s1 = st(d1);
  const before = JSON.stringify(s1.data);
  assert.deepEqual(applyResend(s1, 'POS-X', 'Other', Date.parse('2026-11-17T08:23:00Z')), { ok: false });
  assert.equal(JSON.stringify(s1.data), before);

  const d2 = at('xAlert 1', LV[0]);
  const s2 = st(d2);
  const r = applyResend(s2, 'POS-X', 'Other', Date.parse('2026-11-17T08:23:00Z'));
  assert.equal(r.ok, true);
  const p = s2.data.positions.find((x) => x.id === 'POS-X') as Pos;
  assert.deepEqual({ t: p.notice?.t, ok: p.notice?.ok }, { t: 'xAlert 1', ok: true });
  assert.equal(s2.data.audit.length, 1);
});

test('verify AC47: 버튼 id는 포지션 id를 그대로 이어 붙인다(예시 데이터 외 id "POS-0999")', () => {
  const d = only({ id: 'POS-0999', notice: { t: 'D-7', at: '11-16 10:00', ok: true } });
  const html = page(d);
  assert.equal((html.match(/id="brw-resend-POS-0999"/g) ?? []).length, 1);
});
