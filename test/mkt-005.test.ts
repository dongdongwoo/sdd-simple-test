// MKT-005 Markets › Gates 조작 단위 테스트. [Retry sync], Add liquidator 제출, 청산자 Remove 판정과 제출, 모달 HTML을 검사한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LIQ_INST, ROLES, RT, SAMPLE } from '../web/data/sample.ts';
import type { AppState, RoleKey } from '../web/lib/state.ts';
import { auditTime, createState } from '../web/lib/state.ts';
import {
  GATE_ACT_TEXT,
  activeLiqCount,
  canRemoveLiq,
  cleanInput,
  kybDone,
  liqGate,
  removeLiqTitle,
  retrySync,
  retryToast,
  submitAddLiq,
  submitRemoveLiq,
  txHash,
} from '../web/lib/gateActions.ts';
import type { ActGate, ActLiq, ActMemberRow, LiqInst } from '../web/lib/gateActions.ts';
import { gateMembers, gateSync, retryDisabledReason } from '../web/lib/gates.ts';
import type { Gate, GateData } from '../web/lib/gates.ts';
import { gatesHtml } from '../web/views/gates.ts';
import { GATE_ACT_IDS, addLiqBody, removeLiqBody } from '../web/views/gateActions.ts';
import { approveRequest } from '../web/lib/review.ts';

const NOW = Date.parse('2026-12-18T00:12:34Z');
const AT = auditTime(SAMPLE.today, NOW);
const HASH = /^0x[0-9a-f]{4}…[0-9a-f]{4}$/;

function st(role: RoleKey = 'ops'): AppState {
  const s = createState();
  s.role = role;
  return s;
}
const gates = (s: AppState): ActGate[] => s.data.gates;
const enter = (s: AppState): ActMemberRow[] => s.data.enter;
const liqs = (s: AppState): ActLiq[] => s.data.liqs;
const gateOf = (s: AppState, id: string): ActGate => {
  const g = gates(s).find((x) => x.id === id);
  if (!g) throw new Error(id);
  return g;
};
const inst = (i: number): LiqInst => {
  const x = LIQ_INST[i];
  if (!x) throw new Error(String(i));
  return x;
};
const LG01 = { id: 'LG-01', name: 'DAP Liquidator Gate 01' };
const lg02 = (st2: string): ActGate & { addr: string } => ({ id: 'LG-02', kind: 'Liquidator', name: 'DAP Liquidator Gate 02', addr: '0x2e2e…0b02', st: st2 });
const addrOf = (r: { payload: unknown } | undefined): unknown => (r?.payload as Record<string, unknown> | undefined)?.['addr'];
const snap = (s: AppState): string => JSON.stringify({ r: s.data.requests, a: s.data.audit, q: s.data.seq, l: s.data.liqs });

// ---- Retry sync ----

test('AC1 AC2 AC9 EX1: Retry sync는 txs 맨 앞에 확정된 Gate update Tx를 더하고 seq.tx를 1 늘린다', () => {
  const s = st();
  const r = retrySync(s, 'EG-01', NOW);
  assert.equal(r?.txId, 'TX-90421');
  assert.equal(s.data.seq.tx, 90422);
  assert.equal(s.data.txs.length, 6);
  const tx = s.data.txs[0];
  assert.ok(tx);
  const { hash, ...rest } = tx as typeof tx & { hash?: string };
  assert.deepEqual(rest, {
    id: 'TX-90421',
    type: 'Gate update',
    target: 'DAP Enter Gate 01',
    signer: 'Ops wallet',
    at: AT,
    dwell: '0 min',
    st: 'Confirmed',
    stage: '',
    err: '—',
    parent: null,
  });
  assert.match(hash ?? '', HASH);
  assert.equal(s.data.txs[1]?.id, 'TX-90412');
});

test('AC1: id는 그때의 seq.tx를 쓴다', () => {
  const s = st();
  s.data.seq.tx = 7;
  assert.equal(retrySync(s, 'VG-01', NOW)?.txId, 'TX-7');
  assert.equal(s.data.seq.tx, 8);
  assert.equal(s.data.txs[0]?.target, 'DAP Vault Gate 01');
});

test('AC9: 해시는 0x + 16진 4자리 + … + 16진 4자리', () => {
  assert.equal(txHash(() => 0), '0x0000…0000');
  assert.equal(txHash(() => 0.9999999), '0xffff…ffff');
  for (let i = 0; i < 50; i++) assert.match(txHash(), HASH);
});

test('AC3 AC4 AC5 AC6 AC10 AC11 EX2: 선택 게이트의 대기 행만 다시 판정해 확정한다', () => {
  const s = st();
  const before = structuredClone(enter(s));
  retrySync(s, 'EG-01', NOW);
  const e = enter(s);
  assert.deepEqual(e[0], { ...before[0], st: 'Member', req: AT, chain: AT });
  assert.deepEqual(e[1], { ...before[1], st: 'Removed', req: AT, chain: AT });
  assert.deepEqual(e[2], { ...before[2], st: 'Removed', req: AT, chain: AT });
  assert.deepEqual(e[3], before[3]);
  assert.deepEqual(e[4], before[4]);
  assert.deepEqual(e[5], before[5]);
});

test('AC3 AC4: now가 ok면 추가 대상, 그 밖이면 해제 대상(상태 이름과 관계없음)', () => {
  const s = st();
  const rows = enter(s);
  rows.push(
    { st: 'Add pending', req: 'a', chain: '—', now: 'remove', gate: 'VG-01' },
    { st: 'Removal failed', req: 'b', chain: '—', now: 'ok', gate: 'VG-01' },
    { st: 'Whatever', req: 'c', chain: '—', now: '', gate: 'VG-01' },
  );
  retrySync(s, 'VG-01', NOW);
  assert.deepEqual(rows.slice(-3).map((r) => [r.st, r.req, r.chain]), [
    ['Removed', AT, AT],
    ['Member', AT, AT],
    ['Removed', AT, AT],
  ]);
});

test('AC5 AC6: Member · Removed 행과 다른 게이트 행(gate 없음 · null · 빈 문자열은 EG-01)은 그대로다', () => {
  const s = st();
  const rows = enter(s);
  rows.push(
    { st: 'Removed', req: 'r', chain: 'c', now: 'ok', gate: 'VG-01' },
    { st: 'Add failed', req: 'x', chain: '—', now: 'ok', gate: null },
    { st: 'Add failed', req: 'y', chain: '—', now: 'ok', gate: '' },
    { st: 'Add failed', req: 'z', chain: '—', now: 'ok', gate: 'EG-02' },
  );
  const before = structuredClone(rows);
  retrySync(s, 'VG-01', NOW);
  before.forEach((b, i) => assert.deepEqual(rows[i], b, String(i)));
  retrySync(s, 'EG-01', NOW);
  assert.equal(rows[7]?.st, 'Member');
  assert.equal(rows[8]?.st, 'Member');
  assert.deepEqual(rows[9], before[9]);
  assert.deepEqual(rows[6], before[6]);
});

test('AC7 EX3: 감사 기록 한 건(action, target 게이트 이름, reason "")', () => {
  const s = st();
  retrySync(s, 'EG-01', NOW);
  assert.equal(s.data.audit.length, 1);
  assert.deepEqual(s.data.audit[0], {
    at: AT,
    who: 'Ops Lee',
    role: 'Ops · requester',
    action: 'Retry sync (re-checked current status)',
    target: 'DAP Enter Gate 01',
    reason: '',
  });
});

test('AC8 EX5: 확정 안내 문구', () => {
  const s = st();
  assert.equal(retrySync(s, 'EG-01', NOW)?.toast, 'TX-90421 confirmed — DAP Enter Gate 01 in sync');
  assert.equal(retryToast('TX-1', 'G'), 'TX-1 confirmed — G in sync');
});

test('AC12: initial이 켜져 있으면 끄고 base는 바꾸지 않는다. 없으면 필드를 만들지 않는다', () => {
  const s = st();
  const g = gateOf(s, 'VG-01') as ActGate & { base?: number };
  g.initial = true;
  retrySync(s, 'VG-01', NOW);
  assert.equal(g.initial, false);
  assert.equal(g.base, 182);
  const e = gateOf(s, 'EG-01') as ActGate & { base?: number };
  retrySync(s, 'EG-01', NOW);
  assert.equal('initial' in e, false);
  assert.equal(e.base, 211);
  const n = { id: 'EG-09', kind: 'Enter', name: 'New', addr: '0x9', st: 'Registered', initial: true };
  gates(s).push(n);
  retrySync(s, 'EG-09', NOW);
  assert.equal(n.initial, false);
  assert.equal('base' in n, false);
});

test('EX4: 재시도 뒤 EG-01은 Pending / Failed 0 / 0, Synced, [Retry sync] 비활성, Members 213', () => {
  const s = st();
  retrySync(s, 'EG-01', NOW);
  const d = s.data as unknown as GateData;
  const g = d.gates.find((x) => x.id === 'EG-01') as Gate;
  assert.equal(gateSync(g, d.enter), 'Synced');
  assert.equal(retryDisabledReason(gateSync(g, d.enter)), 'Synced');
  assert.equal(gateMembers(g, d), 213);
});

test('Retry sync: 없는 게이트면 아무것도 바꾸지 않는다', () => {
  const s = st();
  const before = JSON.stringify(s.data);
  assert.equal(retrySync(s, 'XX', NOW), null);
  assert.equal(JSON.stringify(s.data), before);
});

test('AC36: Retry sync 감사 기록의 who · role은 현재 역할 값', () => {
  for (const role of ['ops', 'appr', 'co'] as const) {
    const s = st(role);
    assert.ok(retrySync(s, 'EG-01', NOW));
    assert.equal(s.data.audit[0]?.who, ROLES[role].name);
    assert.equal(s.data.audit[0]?.role, ROLES[role].label);
  }
});

// ---- Add liquidator 모달 ----

test('AC13 AC14 AC15 AC16 AC38 AC42 EX6: Add liquidator 모달 본문', () => {
  const h = addLiqBody(LIQ_INST, 0);
  assert.match(h, /<select id="al-inst"[^>]*>/);
  const opts = [...h.matchAll(/<option value="[^"]*"( selected)?>([^<]*)<\/option>/g)].map((m) => [m[2], m[1] === ' selected']);
  assert.deepEqual(opts, [
    ['Institution D · Liquidation desk', true],
    ['Institution E', false],
    ['Institution F', false],
  ]);
  assert.ok(h.includes('<label for="al-inst">Institution <span class="req">*</span></label>'));
  assert.ok(h.includes('<div class="h">Institutions onboarded through KYB</div>'));
  assert.ok(h.includes('<label for="al-kyb">KYB</label><input type="text" id="al-kyb" readonly value="Completed · 2026-10-14">'));
  assert.ok(h.includes('<div class="h">From the institution&#39;s onboarding record</div>') || h.includes("From the institution's onboarding record"));
  assert.ok(h.includes('<label for="la">Liquidator address <span class="req">*</span></label><input type="text" id="la" value="" maxlength="500">'));
  assert.ok(
    h.includes('<label for="ld">Address designation letter <span class="req">*</span></label><input type="text" id="ld" value="" placeholder="Attach file name" maxlength="500">'),
  );
  assert.ok(h.includes('Signed by the institution: this address is its liquidator wallet under the agreement with DAP'));
  assert.ok(!/al-kyb"[^>]*disabled/.test(h));
  assert.ok(h.includes('<button type="button" class="btn" data-modal="cancel">Cancel</button>'));
  assert.ok(h.includes(`id="${GATE_ACT_IDS.addSubmit}" data-action="liq-add-submit">Submit for approval</button>`));
  // AC14: 게이트 선택 칸과 자동 확인 표가 없다
  assert.equal((h.match(/<select/g) ?? []).length, 1);
  assert.ok(!h.includes('<table'));
  assert.ok(!/Liquidator gate/.test(h));
  assert.equal((h.match(/<input/g) ?? []).length, 3);
});

test('AC6 AC18: KYB 칸은 고른 기관의 kyb 값', () => {
  assert.ok(addLiqBody(LIQ_INST, 2).includes('id="al-kyb" readonly value="In review"'));
  assert.ok(addLiqBody(LIQ_INST, 2).includes('<option value="Institution F" selected>'));
  assert.throws(() => addLiqBody(LIQ_INST, 3));
});

test('AC37 5장: KYB 완료는 "Completed"로 시작할 때만', () => {
  assert.equal(kybDone('Completed · 2026-10-14'), true);
  assert.equal(kybDone('Completed'), true);
  assert.equal(kybDone('In review'), false);
  assert.equal(kybDone('Not Completed'), false);
  assert.equal(kybDone(''), false);
});

// ---- Add liquidator 제출 ----

test('AC21 AC22 AC32 EX8: liq_add 요청, seq, 감사 기록. liqs는 그대로', () => {
  const s = st();
  const r = submitAddLiq(s, LG01, inst(0), '0x3b9e…77c2', 'letter-D.pdf', NOW);
  assert.deepEqual(r, { kind: 'created', id: 'REQ-L-0013' });
  assert.deepEqual(s.data.requests[0], {
    id: 'REQ-L-0013',
    type: 'liq_add',
    target: 'DAP Liquidator Gate 01',
    summary: 'Add Institution D · Liquidation desk · 0x3b9e…77c2',
    payload: { n: 'Institution D · Liquidation desk', addr: '0x3b9e…77c2', gate: 'LG-01' },
    by: 'ops',
    at: AT,
    status: 'In Review',
  });
  assert.equal(s.data.requests.length, 2);
  assert.equal(s.data.seq.req, 14);
  assert.deepEqual(s.data.audit[0], {
    at: AT,
    who: 'Ops Lee',
    role: 'Ops · requester',
    action: 'Request created · Liquidator add',
    target: 'DAP Liquidator Gate 01',
    reason: 'Add Institution D · Liquidation desk · 0x3b9e…77c2',
  });
  assert.equal(s.data.audit.length, 1);
  assert.equal(s.data.liqs.length, 2);
  assert.deepEqual(s.data.liqs, SAMPLE.liqs);
  assert.ok(!JSON.stringify(s.data.requests[0]).includes('letter-D'));
});

test('AC19 EX9: 주소 지정 문서가 비었거나 공백만이면 안내하고 아무것도 바꾸지 않는다', () => {
  for (const letter of ['', '   ', '\n', '\t ']) {
    const s = st();
    const b = snap(s);
    assert.deepEqual(submitAddLiq(s, LG01, inst(0), '0x3b9e…77c2', letter, NOW), { kind: 'invalid', message: 'Attach the address designation letter' });
    assert.equal(snap(s), b);
  }
});

test('AC20 EX16: 주소가 비었거나 공백만이면 주소 안내(문서 값과 관계없이 주소 먼저). 형식 검사 없음', () => {
  for (const [addr, letter] of [['', ''], ['  ', 'x.pdf'], ['\n', '']]) {
    const s = st();
    const b = snap(s);
    assert.deepEqual(submitAddLiq(s, LG01, inst(0), addr as string, letter as string, NOW), { kind: 'invalid', message: 'Enter the liquidator address' });
    assert.equal(snap(s), b);
  }
  const s = st();
  assert.equal(submitAddLiq(s, LG01, inst(1), 'not-an-address', 'x', NOW).kind, 'created');
  assert.equal(addrOf(s.data.requests[0]), 'not-an-address');
});

test('AC37 EX14 EX15: KYB 미완료 기관은 입력과 관계없이 "KYB not completed"가 먼저', () => {
  for (const [addr, letter] of [['0x3b9e…77c2', 'letter-F.pdf'], ['', ''], ['0x1', ''], ['', 'x']]) {
    const s = st();
    const b = snap(s);
    assert.deepEqual(submitAddLiq(s, LG01, inst(2), addr as string, letter as string, NOW), { kind: 'invalid', message: 'KYB not completed' });
    assert.equal(snap(s), b);
    assert.equal(s.data.seq.req, 13);
  }
});

test('AC41 EX17: 주소의 앞뒤 공백을 지워 저장한다(가운데 공백은 그대로)', () => {
  const s = st();
  submitAddLiq(s, LG01, inst(0), '  0x3b9e…77c2  ', 'letter-D.pdf', NOW);
  assert.equal(s.data.requests[0]?.summary, 'Add Institution D · Liquidation desk · 0x3b9e…77c2');
  assert.equal(addrOf(s.data.requests[0]), '0x3b9e…77c2');
  const s2 = st();
  submitAddLiq(s2, LG01, inst(1), ' a  b ', 'x', NOW);
  assert.equal(addrOf(s2.data.requests[0]), 'a  b');
});

test('AC39 EX20: 이미 Member인 주소, 같은 주소의 검토 중 liq_add가 있어도 요청을 만든다', () => {
  const s = st();
  assert.deepEqual(submitAddLiq(s, LG01, inst(0), '0x0c3e…19d4', 'letter-D.pdf', NOW), { kind: 'created', id: 'REQ-L-0013' });
  assert.deepEqual(submitAddLiq(s, LG01, inst(0), '0x0c3e…19d4', 'letter-D.pdf', NOW), { kind: 'created', id: 'REQ-L-0014' });
  assert.equal(s.data.requests[0]?.status, 'In Review');
  assert.equal(addrOf(s.data.requests[1]), '0x0c3e…19d4');
});

test('AC17 EX23: 대상 게이트는 명단 카드가 열린 게이트(LG-02)', () => {
  const s = st();
  gates(s).push(lg02('Registered'));
  submitAddLiq(s, { id: 'LG-02', name: 'DAP Liquidator Gate 02' }, inst(0), '0x3b9e…77c2', 'letter-D.pdf', NOW);
  const r = s.data.requests[0];
  assert.equal(r?.target, 'DAP Liquidator Gate 02');
  assert.deepEqual(r?.payload, { n: 'Institution D · Liquidation desk', addr: '0x3b9e…77c2', gate: 'LG-02' });
  assert.equal(s.data.audit[0]?.target, 'DAP Liquidator Gate 02');
});

test('AC36: 요청의 by와 감사 기록 who · role은 현재 역할(ops · appr · co)', () => {
  for (const role of ['ops', 'appr', 'co'] as const) {
    const s = st(role);
    assert.equal(submitAddLiq(s, LG01, inst(0), 'a', 'b', NOW).kind, 'created');
    assert.equal(s.data.requests[0]?.by, role);
    assert.equal(s.data.audit[0]?.who, ROLES[role].name);
    const s2 = st(role);
    assert.equal(submitRemoveLiq(s2, { addr: '0x77ab…e012', gate: 'LG-01' }, 'r', NOW).kind, 'created');
    assert.equal(s2.data.requests[0]?.by, role);
    assert.equal(s2.data.audit[0]?.role, ROLES[role].label);
  }
});

// ---- Remove liquidator ----

test('AC25 AC26 EX12: 활성 청산자 수는 liqs 전체의 Member 수(gate 무관, 검토 중 해제 요청 무관)', () => {
  const s = st();
  assert.equal(activeLiqCount(liqs(s)), 2);
  assert.equal(canRemoveLiq(liqs(s)), true);
  (liqs(s)[1] as ActLiq).st = 'Removed';
  assert.equal(canRemoveLiq(liqs(s)), false);
  (liqs(s)[1] as ActLiq).st = 'Member';
  (liqs(s)[1] as ActLiq).gate = 'LG-02';
  assert.equal(activeLiqCount(liqs(s)), 2);
  (s.data.requests as unknown as Array<Record<string, unknown>>).push({ ...s.data.requests[0], id: 'REQ-L-0099', type: 'liq_remove', payload: { addr: '0x77ab…e012', gate: 'LG-01' }, status: 'In Review' });
  assert.equal(canRemoveLiq(liqs(s)), true);
  assert.equal(canRemoveLiq([]), false);
  assert.equal(canRemoveLiq([{ n: 'a', addr: 'a', st: 'Member' }]), false);
  assert.equal(GATE_ACT_TEXT.lastOne, 'At least one active liquidator must remain in this gate');
});

test('AC27 EX13 EX24: 모달 제목은 명단 카드가 열린 게이트 이름, 안내와 Reason 칸', () => {
  assert.equal(removeLiqTitle('DAP Liquidator Gate 01'), 'Remove liquidator · DAP Liquidator Gate 01');
  assert.equal(removeLiqTitle('DAP Liquidator Gate 02'), 'Remove liquidator · DAP Liquidator Gate 02');
  const h = removeLiqBody();
  assert.ok(h.includes('Removed from this gate only. Other gates are not changed.'));
  assert.ok(h.includes('<label for="lr">Reason <span class="req">*</span></label><textarea id="lr" rows="4" maxlength="500"></textarea>'));
  assert.ok(h.includes('<button type="button" class="btn" data-modal="cancel">Cancel</button>'));
  assert.ok(h.includes('data-action="liq-remove-submit">Submit for approval</button>'));
});

test('AC29 AC30 AC31 AC35 EX10: liq_remove 요청, 감사 기록, seq. liqs는 그대로', () => {
  const s = st();
  const r = submitRemoveLiq(s, { addr: '0x77ab…e012', gate: liqGate(liqs(s)[1] as ActLiq) }, 'Agreement ended', NOW);
  assert.deepEqual(r, { kind: 'created', id: 'REQ-L-0013' });
  assert.deepEqual(s.data.requests[0], {
    id: 'REQ-L-0013',
    type: 'liq_remove',
    target: 'DAP Liquidator Gate 01',
    summary: 'Remove Liquidator B · Agreement ended',
    payload: { addr: '0x77ab…e012', gate: 'LG-01' },
    by: 'ops',
    at: AT,
    status: 'In Review',
  });
  assert.equal(s.data.seq.req, 14);
  assert.deepEqual(s.data.audit[0], {
    at: AT,
    who: 'Ops Lee',
    role: 'Ops · requester',
    action: 'Request created · Liquidator remove',
    target: 'DAP Liquidator Gate 01',
    reason: 'Remove Liquidator B · Agreement ended',
  });
  assert.deepEqual(s.data.liqs, SAMPLE.liqs);
});

test('AC28 EX11: Reason이 비었거나 공백만이면 안내하고 아무것도 바꾸지 않는다', () => {
  for (const reason of ['', '   ', '\n\n', ' \r\n ']) {
    const s = st();
    const b = snap(s);
    assert.deepEqual(submitRemoveLiq(s, { addr: '0x77ab…e012', gate: 'LG-01' }, reason, NOW), { kind: 'invalid', message: 'Enter a reason' });
    assert.equal(snap(s), b);
  }
});

test('AC41 EX18: Reason의 줄바꿈은 공백 하나, 앞뒤 공백은 지운다', () => {
  const s = st();
  submitRemoveLiq(s, { addr: '0x77ab…e012', gate: 'LG-01' }, '  Agreement\nended  ', NOW);
  assert.equal(s.data.requests[0]?.summary, 'Remove Liquidator B · Agreement ended');
  assert.equal(s.data.audit[0]?.reason, 'Remove Liquidator B · Agreement ended');
  const s2 = st();
  submitRemoveLiq(s2, { addr: '0x77ab…e012', gate: 'LG-01' }, 'a\n\nb  c\r\nd', NOW);
  assert.equal(s2.data.requests[0]?.summary, 'Remove Liquidator B · a  b  c d');
  assert.equal(cleanInput(' \n x \n '), 'x');
});

test('AC40 EX19: 제출 순간 대상이 Member가 아니거나, 행이 없거나, Member가 1명 이하면 Reason보다 먼저 stale', () => {
  const cases: Array<(s: AppState) => void> = [
    (s) => void ((liqs(s)[1] as ActLiq).st = 'Removed'),
    (s) => void ((liqs(s)[0] as ActLiq).st = 'Removed'),
    (s) => void s.data.liqs.splice(0, 1),
  ];
  for (const [i, mut] of cases.entries()) {
    for (const reason of ['Agreement ended', '']) {
      const s = st();
      mut(s);
      const b = snap(s);
      assert.deepEqual(submitRemoveLiq(s, { addr: '0x0c3e…19d4', gate: 'LG-01' }, reason, NOW), { kind: 'stale' }, `${i} ${reason}`);
      assert.equal(snap(s), b);
    }
  }
  assert.equal(GATE_ACT_TEXT.stale, 'Changed by another action. Try again.');
});

test('AC40: Member가 2명 이상 남아도 대상 청산자가 Member가 아니면 stale', () => {
  const s = st();
  liqs(s).push({ n: 'C', addr: '0xc', st: 'Member' });
  (liqs(s)[0] as ActLiq).st = 'Removed';
  assert.deepEqual(submitRemoveLiq(s, { addr: '0x0c3e…19d4', gate: 'LG-01' }, 'x', NOW), { kind: 'stale' });
});

test('AC40: 다른 청산자가 바뀌어도 Member가 2명 이상 남고 대상이 Member면 요청을 만든다', () => {
  const s = st();
  liqs(s).push({ n: 'C', addr: '0xc', st: 'Member' });
  (liqs(s)[1] as ActLiq).st = 'Removed';
  assert.equal(submitRemoveLiq(s, { addr: '0x0c3e…19d4', gate: 'LG-01' }, 'x', NOW).kind, 'created');
});

test('AC45 EX22: 대상 게이트는 청산자 행의 gate(없으면 LG-01), target은 그 게이트 이름', () => {
  const s = st();
  gates(s).push(lg02('Registered'));
  const b = liqs(s)[1] as ActLiq;
  assert.equal(liqGate(b), 'LG-01');
  submitRemoveLiq(s, { addr: b.addr, gate: liqGate(b) }, 'Agreement ended', NOW);
  assert.equal(s.data.requests[0]?.target, 'DAP Liquidator Gate 01');
  assert.deepEqual(s.data.requests[0]?.payload, { addr: '0x77ab…e012', gate: 'LG-01' });
  assert.equal(s.data.audit[0]?.target, 'DAP Liquidator Gate 01');
  const s2 = st();
  gates(s2).push(lg02('Registered'));
  const a = liqs(s2)[0] as ActLiq;
  a.gate = 'LG-02';
  assert.equal(liqGate(a), 'LG-02');
  submitRemoveLiq(s2, { addr: a.addr, gate: liqGate(a) }, 'x', NOW);
  assert.equal(s2.data.requests[0]?.target, 'DAP Liquidator Gate 02');
  assert.deepEqual(s2.data.requests[0]?.payload, { addr: '0x0c3e…19d4', gate: 'LG-02' });
  assert.equal(liqGate({ n: '', addr: '', st: '', gate: '' }), 'LG-01');
  assert.equal(liqGate({ n: '', addr: '', st: '', gate: null }), 'LG-01');
});

// ---- 명단 카드 표시 ----

function view(s: AppState, sel: string): string {
  return gatesHtml(s.data as unknown as GateData, sel);
}

test('AC44 EX21: Registered가 아닌 Liquidator 게이트 카드에는 [+ Add liquidator]와 [Remove]가 없다', () => {
  const s = st();
  gates(s).push(lg02('Pending'));
  const h = view(s, 'LG-02');
  assert.ok(h.includes('Members · DAP Liquidator Gate 02'));
  assert.ok(!h.includes('gate-add-liquidator'));
  assert.ok(h.includes('<div class="acts"></div>'));
  assert.ok(!h.includes('liq-remove-'));
  assert.ok(!h.includes('>Remove</button>'));
  assert.ok(h.includes('Liquidator A · SPV manager') && h.includes('Liquidator B'));
  const r = st();
  gates(r).push(lg02('Registered'));
  const h2 = view(r, 'LG-02');
  assert.ok(h2.includes('id="gate-add-liquidator"'));
  assert.ok(h2.includes('id="liq-remove-1"') && h2.includes('id="liq-remove-2"'));
  const lg = view(st(), 'LG-01');
  assert.ok(lg.includes('id="gate-add-liquidator"') && lg.includes('id="liq-remove-2"'));
});

test('AC33 AC34 R13: 승인 반영 뒤 추가된 청산자는 모든 Liquidator 게이트 카드에 Member, 해제된 청산자는 Member가 아니고 [Remove]가 없다', () => {
  const s = st();
  gates(s).push(lg02('Registered'));
  submitAddLiq(s, LG01, inst(0), '0x3b9e…77c2', 'letter-D.pdf', NOW);
  s.role = 'co';
  assert.deepEqual(approveRequest(s, 'REQ-L-0013', RT.liq_add.checks.map(() => true), NOW), { kind: 'ok' });
  const added = s.data.liqs[2] as ActLiq;
  assert.deepEqual([added.n, added.addr, added.st, added.gate], ['Institution D · Liquidation desk', '0x3b9e…77c2', 'Member', 'LG-01']);
  for (const g of ['LG-01', 'LG-02']) {
    const h = view(s, g);
    assert.match(h, /<td class="b">Institution D · Liquidation desk<\/td><td class="mono">0x3b9e…77c2<\/td><td><span class="badge ok">Member<\/span><\/td>.*?id="liq-remove-3"/);
  }
  s.role = 'ops';
  submitRemoveLiq(s, { addr: '0x77ab…e012', gate: 'LG-01' }, 'Agreement ended', NOW);
  s.role = 'co';
  assert.deepEqual(approveRequest(s, 'REQ-L-0014', RT.liq_remove.checks.map(() => true), NOW), { kind: 'ok' });
  assert.equal(s.data.liqs.length, 3);
  assert.equal(s.data.liqs[1]?.st, 'Removed');
  for (const g of ['LG-01', 'LG-02']) {
    const h = view(s, g);
    assert.ok(h.includes('<td class="b">Liquidator B</td><td class="mono">0x77ab…e012</td><td><span class="badge neu">Removed</span></td>'), g);
    assert.ok(!h.includes('id="liq-remove-2"'), g);
    assert.ok(h.includes('id="liq-remove-1"') && h.includes('id="liq-remove-3"'), g);
  }
});
