// MKT-006 스펙 변경(Q22~Q26 "현재 구현대로") 단위 테스트. AC48, AC49, AC50과 R10 · AC28 · AC47 확정 항목을 고정한다.
// 화면 동작(AC48 포커스 · 토스트, AC18 IME 조합 중 주소 입력, AC49 열기 거절, AC50 DOM 배치)은 e2e/mkt-006-change.test.ts에서 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { GATE_CAND } from '../web/data/sample.ts';
import type { AppState, RoleKey } from '../web/lib/state.ts';
import { createState } from '../web/lib/state.ts';
import type { GateKind } from '../web/lib/registerGate.ts';
import { GATE_KINDS, RG_TEXT, canRegisterGate, readGate, submitBlock, submitGate } from '../web/lib/registerGate.ts';
import { RG_IDS, rgBody, rgFootHtml } from '../web/views/registerGate.ts';

const NOW = Date.parse('2026-12-18T00:12:34Z');
const EX1_4 = 'List basis follows the type: Enter and Vault = auto-sync from the 4 KYC items · Liquidator = approval per liquidator.';
const EX1_5 =
  'After approval, send the contract address and the gate interface to STK. STK sets the gate on the vault — outside the Admin, and timelocked on the vault side.';

function st(role: RoleKey): AppState {
  const s = createState();
  s.role = role;
  return s;
}
const snap = (s: AppState): string => JSON.stringify({ r: s.data.requests, a: s.data.audit, q: s.data.seq, g: s.data.gates });

test('AC48: 활성으로 그려진 뒤 이름이 "   "로 바뀌고 누르면 invalid로 거절되고 요청 · 감사 기록 · seq.req가 그대로다', () => {
  const s = st('ops');
  const r = readGate('0xE62B', GATE_CAND);
  assert.equal(submitBlock(r, 'DAP Enter Gate 02', r.addr), null);
  const before = snap(s);
  const out = submitGate(s, 'Enter', '   ', r.addr, r, NOW);
  assert.deepEqual(out, { kind: 'invalid', reason: 'Enter a gate name' });
  assert.equal(snap(s), before);
});

test('AC48 AC47: 다시 그리는 버튼 줄은 비활성이고 사유 글자는 AC47 규칙대로 하나다', () => {
  const r = readGate('0xE62B', GATE_CAND);
  const h = rgFootHtml(submitBlock(r, '   ', r.addr));
  assert.match(h, /<span class="why">Enter a gate name<\/span><button[^>]*id="rg-submit"[^>]*disabled>/);
  assert.equal((h.match(/class="why"/g) ?? []).length, 1);
});

test('AC49: lp는 모달을 열 수 없다(canRegisterGate false), ops · appr · co는 열 수 있다', () => {
  assert.equal(canRegisterGate('lp'), false);
  for (const role of ['ops', 'appr', 'co'] as const) assert.equal(canRegisterGate(role), true, role);
});

test('AC49: lp의 제출은 입력이 맞아도 denied로 거절되고 requests · audit · seq.req가 바뀌지 않는다. 사유 글자(reason)가 없다', () => {
  const s = st('lp');
  const r = readGate('0xE62B', GATE_CAND);
  const before = snap(s);
  const out = submitGate(s, 'Enter', 'DAP Enter Gate 02', r.addr, r, NOW);
  assert.deepEqual(out, { kind: 'denied' });
  assert.ok(!('reason' in out));
  assert.equal(snap(s), before);
});

test('AC49: lp는 입력이 틀려도 권한 검사가 먼저라 denied다(6장 "권한 검사는 활성 판정보다 먼저")', () => {
  const s = st('lp');
  const before = snap(s);
  assert.deepEqual(submitGate(s, 'Enter', '', '', null, NOW), { kind: 'denied' });
  assert.equal(snap(s), before);
});

function body(kind: GateKind): string {
  return rgBody({ kind, name: 'DAP Enter Gate 02', addr: '', block: RG_TEXT.readFirst });
}

test('AC50: rg-kind와 rg-name은 rg-fields 그리드 안에, 주소 입력과 [Read from chain]은 rg-addr 줄 안에 있다', () => {
  for (const k of GATE_KINDS) {
    const h = body(k);
    const fields = /<div class="filters rg-fields">(.*?)<\/div><div class="rg-addr">/.exec(h)?.[1] ?? '';
    assert.ok(fields.includes('id="rg-kind"'), k);
    assert.ok(fields.includes('id="rg-name"'), k);
    assert.ok(!fields.includes('id="rg-addr"'), k);
    const addrRow = /<div class="rg-addr">(.*?)<div class="muted rg-basis">/.exec(h)?.[1] ?? '';
    assert.ok(addrRow.includes('<input type="text" id="rg-addr"'), k);
    assert.ok(addrRow.includes('id="rg-read"'), k);
    assert.ok(!addrRow.includes('id="rg-name"'), k);
  }
});

test('AC50: rg-addr 줄 아래에 명단 기준 안내(EX1-4), Vault 안내(Vault일 때 EX1-5), 버튼 줄이 이 순서로 온다', () => {
  for (const k of GATE_KINDS) {
    const h = body(k);
    const iRow = h.indexOf('<div class="rg-addr">');
    const iBasis = h.indexOf(EX1_4);
    const iVault = h.indexOf(`id="${RG_IDS.vault}"`);
    const iFoot = h.indexOf(`id="${RG_IDS.foot}"`);
    assert.ok(iRow >= 0 && iRow < iBasis && iBasis < iVault && iVault < iFoot, k);
    const iNote = h.indexOf(EX1_5);
    if (k === 'Vault') assert.ok(iVault < iNote && iNote < iFoot, k);
    else assert.equal(iNote, -1, k);
  }
});

test('R10 AC28 5.2: 고정 id 이름이 Q26대로 확정되어 있다', () => {
  assert.deepEqual(
    [RG_IDS.kind, RG_IDS.name, RG_IDS.addr, RG_IDS.read, RG_IDS.cancel, RG_IDS.submit, RG_IDS.close],
    ['rg-kind', 'rg-name', 'rg-addr', 'rg-read', 'rg-cancel', 'rg-submit', 'rg-close'],
  );
});
