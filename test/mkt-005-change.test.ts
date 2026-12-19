// MKT-005 스펙 변경(Q20~Q25 "현재 구현대로") 단위 테스트. AC13 · AC40 · AC45 · AC48, EX25, EX26을 고정한다.
// 화면 동작인 AC46(Retry sync 뒤 포커스), AC47(제출 뒤 포커스), AC45의 정하는 시점은 e2e/mkt-005-change.test.ts에서 본다.
// AC33 · AC34(APR-002 approveRequest로 실제 승인 반영)는 test/mkt-005.test.ts "AC33 AC34 R13"이 이미 그 방식으로 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LIQ_INST } from '../web/data/sample.ts';
import type { AppState } from '../web/lib/state.ts';
import { createState } from '../web/lib/state.ts';
import { submitAddLiq, submitRemoveLiq, liqGate } from '../web/lib/gateActions.ts';
import type { ActGate, ActLiq, LiqInst } from '../web/lib/gateActions.ts';
import { GATE_ACT_IDS, addLiqBody } from '../web/views/gateActions.ts';

const NOW = Date.parse('2026-12-18T00:12:34Z');
const LIQ_A = { n: 'Liquidator A · SPV manager', addr: '0x0c3e…19d4' };
const liqs = (s: AppState): ActLiq[] => s.data.liqs;
const gates = (s: AppState): ActGate[] => s.data.gates;
const snap = (s: AppState): string => JSON.stringify({ r: s.data.requests, a: s.data.audit, q: s.data.seq, l: s.data.liqs });
const instD = (): LiqInst => {
  const x = LIQ_INST[0];
  if (!x) throw new Error('LIQ_INST');
  return x;
};

test('AC13 (Q25): 입력 칸 id는 al-inst, al-kyb, la, ld', () => {
  assert.equal(GATE_ACT_IDS.inst, 'al-inst');
  assert.equal(GATE_ACT_IDS.kyb, 'al-kyb');
  assert.equal(GATE_ACT_IDS.addr, 'la');
  assert.equal(GATE_ACT_IDS.letter, 'ld');
  const h = addLiqBody(LIQ_INST, 0);
  for (const id of ['al-inst', 'al-kyb', 'la', 'ld']) assert.ok(h.includes(`id="${id}"`), id);
});

test('AC40 EX25 (Q20): 같은 주소의 LG-02 Member 행이 남아도 기억한 LG-01 Member 행이 없으면 stale, 아무것도 바뀌지 않는다', () => {
  const s = createState();
  liqs(s).push({ ...LIQ_A, st: 'Member', gate: 'LG-02' });
  const a = liqs(s)[0] as ActLiq;
  const target = { addr: a.addr, gate: liqGate(a) };
  a.st = 'Removed';
  const b = snap(s);
  assert.deepEqual(submitRemoveLiq(s, target, 'Agreement ended', NOW), { kind: 'stale' });
  assert.equal(snap(s), b);
  assert.equal(s.data.requests.length, 1);
  assert.equal(s.data.seq.req, 13);
});

test('AC40 EX26 AC29 (Q20): 같은 주소의 Removed 행이 따로 있어도 대상 Member 행이 있으면 요청을 만든다', () => {
  const s = createState();
  liqs(s).push({ ...LIQ_A, st: 'Removed' });
  const a = liqs(s)[0] as ActLiq;
  const r = submitRemoveLiq(s, { addr: a.addr, gate: liqGate(a) }, 'Agreement ended', NOW);
  assert.deepEqual(r, { kind: 'created', id: 'REQ-L-0013' });
  const q = s.data.requests[0];
  assert.deepEqual([q?.id, q?.type, q?.target, q?.summary, q?.status], [
    'REQ-L-0013',
    'liq_remove',
    'DAP Liquidator Gate 01',
    'Remove Liquidator A · SPV manager · Agreement ended',
    'In Review',
  ]);
  assert.deepEqual(q?.payload, { addr: '0x0c3e…19d4', gate: 'LG-01' });
});

test('AC40 (Q20): 대상 행의 gate가 바뀌어 기억한 게이트의 Member 행이 없으면 stale', () => {
  const s = createState();
  gates(s).push({ id: 'LG-02', kind: 'Liquidator', name: 'DAP Liquidator Gate 02', st: 'Registered' });
  const a = liqs(s)[0] as ActLiq;
  const target = { addr: a.addr, gate: liqGate(a) };
  a.gate = 'LG-02';
  const b = snap(s);
  assert.deepEqual(submitRemoveLiq(s, target, 'Agreement ended', NOW), { kind: 'stale' });
  assert.equal(snap(s), b);
});

test('AC45 (Q21): 요청 대상 게이트는 넘겨받은(모달을 열 때 정한) 게이트이고 제출 때 행의 gate로 다시 정하지 않는다', () => {
  const s = createState();
  gates(s).push({ id: 'LG-02', kind: 'Liquidator', name: 'DAP Liquidator Gate 02', st: 'Registered' });
  // 같은 주소의 두 행: 열 때 대상(gate 없음 = LG-01)과 LG-02 행. 열린 사이 두 행의 gate가 서로 바뀐다.
  liqs(s).push({ ...LIQ_A, st: 'Member', gate: 'LG-02' });
  const a = liqs(s)[0] as ActLiq;
  const target = { addr: a.addr, gate: liqGate(a) };
  a.gate = 'LG-02';
  (liqs(s)[2] as ActLiq).gate = undefined;
  assert.equal(submitRemoveLiq(s, target, 'x', NOW).kind, 'created');
  assert.equal(s.data.requests[0]?.target, 'DAP Liquidator Gate 01');
  assert.deepEqual(s.data.requests[0]?.payload, { addr: '0x0c3e…19d4', gate: 'LG-01' });
});

test('AC48 (Q24): 열린 게이트가 Registered가 아니게 바뀌어도 다시 확인하지 않고 liq_add 요청을 만든다', () => {
  for (const gst of ['Pending', 'Paused', 'Removed']) {
    const s = createState();
    const g = gates(s).find((x) => x.id === 'LG-01');
    if (!g) throw new Error('LG-01');
    const opened = { id: g.id, name: g.name };
    g.st = gst;
    const r = submitAddLiq(s, opened, instD(), '0x3b9e…77c2', 'letter-D.pdf', NOW);
    assert.deepEqual(r, { kind: 'created', id: 'REQ-L-0013' }, gst);
    assert.equal(s.data.requests[0]?.type, 'liq_add');
    assert.deepEqual(s.data.requests[0]?.payload, { n: 'Institution D · Liquidation desk', addr: '0x3b9e…77c2', gate: 'LG-01' });
    assert.equal(s.data.seq.req, 14);
  }
});
