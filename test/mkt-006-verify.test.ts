// MKT-006 검증 담당 단위 테스트. 부록 A의 이름 비교 경계(대소문자 · 가운데 공백), AC20 번호 형식, 계산 함수의 불변식을 본다.
// 불변식 테스트는 씨앗을 고정한 임의 입력을 쓰고, 실패하면 그 입력을 메시지에 적는다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { GATE_CAND, SAMPLE } from '../web/data/sample.ts';
import type { AppState } from '../web/lib/state.ts';
import { createState } from '../web/lib/state.ts';
import type { GateKind, GateRead } from '../web/lib/registerGate.ts';
import { GATE_KINDS, RG_TEXT, buildGateRequest, defaultGateName, nameAfterKind, readGate, submitBlock, submitGate } from '../web/lib/registerGate.ts';

const NOW = Date.parse('2026-12-18T00:12:34Z');
const G = SAMPLE.gates;

function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = <T>(r: () => number, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)] as T;
const CHARS = [' ', ' ', '\t', 'a', 'B', '0', 'x', 'E', '6', '2', 'b', '…', '<', '&', '"', "'", '가'];
function str(r: () => number, max = 10): string {
  const n = Math.floor(r() * (max + 1));
  let s = '';
  for (let i = 0; i < n; i++) s += pick(r, CHARS);
  return s;
}
function gatesOf(r: () => number): Array<{ kind: string; st: string }> {
  const n = Math.floor(r() * 30);
  return Array.from({ length: n }, () => ({ kind: pick(r, [...GATE_KINDS, 'Other']), st: pick(r, ['Registered', 'Deregistered', 'Pending']) }));
}
function shuffle<T>(r: () => number, xs: readonly T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j] as T, a[i] as T];
  }
  return a;
}
/** 주소 입력 후보: GATE_CAND 주소의 변형(대소문자, 앞뒤 공백, 잘린 앞부분)과 임의 문자열. */
function addrOf(r: () => number): string {
  const c = pick(r, GATE_CAND).addr;
  const pad = (s: string): string => pick(r, ['', ' ', '  ', '\t']) + s + pick(r, ['', ' ', '\n']);
  switch (Math.floor(r() * 4)) {
    case 0:
      return pad(c);
    case 1:
      return pad(c.slice(0, 6 + Math.floor(r() * 3)).toUpperCase());
    case 2:
      return pad(c.slice(0, Math.floor(r() * 6)));
    default:
      return str(r, 12);
  }
}

// ---- 부록 A: 이름 비교의 경계 ----

test('R3 AC43 부록 A: 대소문자만 다른 기본 이름은 "다름"이라 유지한다', () => {
  assert.equal(nameAfterKind('Enter', 'Vault', 'dap enter gate 02', G), 'dap enter gate 02');
  assert.equal(nameAfterKind('Enter', 'Liquidator', 'DAP ENTER GATE 02', G), 'DAP ENTER GATE 02');
});

test('R3 AC43 부록 A: 가운데 공백이 다른 기본 이름은 "다름"이라 유지한다', () => {
  assert.equal(nameAfterKind('Enter', 'Vault', 'DAP  Enter Gate 02', G), 'DAP  Enter Gate 02');
  assert.equal(nameAfterKind('Liquidator', 'Enter', 'DAP Liquidator Gate 2', G), 'DAP Liquidator Gate 2');
});

test('R3 AC45 부록 A: 탭 · 줄바꿈이 붙은 기본 이름은 trim 뒤 같으므로 새 기본 이름', () => {
  assert.equal(nameAfterKind('Vault', 'Enter', '\tDAP Vault Gate 02\n', G), 'DAP Enter Gate 02');
});

test('R4 AC8 AC45: 바꾸기 전 · 새 유형의 nn은 각각 그 유형 행 수(st 무관) + 1', () => {
  const gs = [...G, { kind: 'Enter', st: 'Deregistered' }, { kind: 'Liquidator', st: 'Pending' }, { kind: 'Liquidator', st: 'Registered' }];
  assert.equal(nameAfterKind('Enter', 'Liquidator', 'DAP Enter Gate 03', gs), 'DAP Liquidator Gate 04');
  // 다른 개수로 계산한 바꾸기 전 기본 이름("DAP Enter Gate 02")은 기본 이름이 아니다
  assert.equal(nameAfterKind('Enter', 'Liquidator', 'DAP Enter Gate 02', gs), 'DAP Enter Gate 02');
  assert.equal(nameAfterKind('Liquidator', 'Vault', '', []), 'DAP Vault Gate 01');
});

// ---- AC20 ----

test('AC20: 새 요청 id는 "REQ-L-" + 제출 전 seq.req 네 자리 0 채움, seq.req는 1 늘어난다', () => {
  for (const seq of [1, 7, 99, 1000]) {
    const s = createState();
    s.data.seq.req = seq;
    const r = readGate('0xE62B', GATE_CAND);
    const res = submitGate(s, 'Enter', 'n', r.addr, r, NOW);
    assert.deepEqual(res, { kind: 'created', id: `REQ-L-${String(seq).padStart(4, '0')}` }, String(seq));
    assert.equal(s.data.requests[0]?.id, `REQ-L-${String(seq).padStart(4, '0')}`);
    assert.equal(s.data.seq.req, seq + 1);
  }
});

test('AC19 AC21: Liquidator 제출의 summary · payload · 감사 기록', () => {
  const s = createState();
  const r = readGate('0x1234abcd', GATE_CAND);
  submitGate(s, 'Liquidator', 'DAP Liquidator Gate 02', r.addr, r, NOW);
  const q = s.data.requests[0];
  assert.deepEqual(q && [q.type, q.target, q.summary, q.payload, q.status], [
    'gate_register',
    'DAP Liquidator Gate 02',
    'Register Liquidator gate · 0x1234abcd',
    { kind: 'Liquidator', addr: '0x1234abcd', name: 'DAP Liquidator Gate 02' },
    'In Review',
  ]);
  const a = s.data.audit[0];
  assert.deepEqual(a && [a.action, a.target, a.reason], ['Request created · Gate registration', 'DAP Liquidator Gate 02', 'Register Liquidator gate · 0x1234abcd']);
});

// ---- 불변식 ----

test('불변식 R4 AC8: defaultGateName은 gates 순서와 다른 유형 행 · st에 영향받지 않고 nn = 같은 유형 행 수 + 1', () => {
  const r = rng(6001);
  for (let i = 0; i < 300; i++) {
    const gs = gatesOf(r);
    const k = pick(r, GATE_KINDS);
    const got = defaultGateName(k, gs);
    const ctx = JSON.stringify({ k, gs });
    assert.equal(defaultGateName(k, shuffle(r, gs)), got, ctx);
    assert.equal(defaultGateName(k, [...gs, { kind: pick(r, GATE_KINDS.filter((x) => x !== k)) }]), got, ctx);
    const n = gs.filter((g) => g.kind === k).length + 1;
    assert.equal(got, `DAP ${k} Gate ${String(n).padStart(2, '0')}`, ctx);
    assert.equal(defaultGateName(k, gs.map((g) => ({ ...g, st: 'Deregistered' }))), got, ctx);
  }
});

test('불변식 R3 AC43 AC45: 유형 변경 뒤 이름은 현재 값 그대로이거나 새 유형의 기본 이름이고, 바뀌는 조건은 trim 값이 빈 값이거나 바꾸기 전 기본 이름일 때뿐', () => {
  const r = rng(6002);
  for (let i = 0; i < 500; i++) {
    const gs = gatesOf(r);
    const prev = pick(r, GATE_KINDS);
    const next = pick(r, GATE_KINDS.filter((x) => x !== prev));
    const base = defaultGateName(prev, gs);
    const cur = pick(r, [str(r), base, ` ${base}  `, base.toLowerCase(), defaultGateName(next, gs), '', '   ']);
    const got = nameAfterKind(prev, next, cur, gs);
    const ctx = JSON.stringify({ prev, next, cur, gs });
    const reset = cur.trim() === '' || cur.trim() === base;
    assert.equal(got, reset ? defaultGateName(next, gs) : cur, ctx);
    // 같은 입력은 같은 결과
    assert.equal(nameAfterKind(prev, next, cur, gs), got, ctx);
  }
});

test('불변식 AC43 EX22: 유지된 이름은 몇 번을 바꿔도 유지된다(바꾸기 전 유형의 기본 이름이 아닌 한)', () => {
  const r = rng(6003);
  for (let i = 0; i < 200; i++) {
    const gs = gatesOf(r);
    const name = 'My ' + str(r, 6);
    let kind: GateKind = 'Enter';
    let cur = name;
    for (let j = 0; j < 6; j++) {
      const next = pick(r, GATE_KINDS.filter((x) => x !== kind));
      cur = nameAfterKind(kind, next, cur, gs);
      kind = next;
      assert.equal(cur, name, JSON.stringify({ name, gs, j }));
    }
  }
});

test('불변식 R5 AC11 AC12: 읽기는 앞뒤 공백 · 대소문자에 무관하게 같은 후보를 찾고, 읽은 주소로 다시 읽으면 같은 결과', () => {
  const r = rng(6004);
  for (let i = 0; i < 500; i++) {
    const a = addrOf(r);
    const got = readGate(a, GATE_CAND);
    const ctx = JSON.stringify(a);
    const hit = GATE_CAND.find((c) => c.addr.slice(0, 6).toLowerCase() === a.trim().slice(0, 6).toLowerCase());
    if (hit) assert.deepEqual(got, { addr: hit.addr, kind: hit.kind, gate: hit.gate, admin: hit.admin }, ctx);
    else assert.deepEqual(got, { addr: a.trim(), kind: '—', gate: false, admin: false }, ctx);
    assert.deepEqual(readGate(` ${a}\t`, GATE_CAND), got, ctx);
    assert.deepEqual(readGate(got.addr, GATE_CAND), got, ctx);
    if (hit) assert.deepEqual(readGate(a.toUpperCase(), GATE_CAND), got, ctx);
  }
});

test('불변식 R6 AC47: 활성(null) ⇔ 읽기 결과 있음 · 주소 trim 비어 있지 않음 · 이름 trim 비어 있지 않음. 사유는 읽기 → 이름 순서의 첫 하나', () => {
  const r = rng(6005);
  for (let i = 0; i < 500; i++) {
    const addr = pick(r, ['', '  ', str(r), '0xe62b…91d0']);
    const name = pick(r, ['', ' \t ', str(r), 'DAP Enter Gate 02']);
    const rd: GateRead | null = r() < 0.3 ? null : readGate(pick(r, [addr, addrOf(r)]), GATE_CAND);
    const got = submitBlock(rd, name, addr);
    const ctx = JSON.stringify({ rd, name, addr });
    const want = rd === null || addr.trim() === '' ? RG_TEXT.readFirst : name.trim() === '' ? RG_TEXT.nameFirst : null;
    assert.equal(got, want, ctx);
    // 읽기 결과의 값(유형, 인터페이스, 관리자)은 판정에 영향이 없다(AC15)
    if (rd) {
      for (const v of [
        { ...rd, kind: '—', gate: false, admin: false },
        { ...rd, kind: 'Vault', gate: true, admin: true },
      ]) {
        assert.equal(submitBlock(v, name, addr), got, ctx);
      }
    }
  }
});

test('불변식 R7 AC19 AC44: target = payload.name = 이름 trim, summary = "Register {유형} gate · {주소}", payload.addr = 주소', () => {
  const r = rng(6006);
  for (let i = 0; i < 300; i++) {
    const k = pick(r, GATE_KINDS);
    const name = str(r, 14);
    const addr = addrOf(r);
    const q = buildGateRequest(k, name, addr);
    assert.deepEqual(q, { type: 'gate_register', target: name.trim(), summary: `Register ${k} gate · ${addr}`, payload: { kind: k, addr, name: name.trim() } }, JSON.stringify({ k, name, addr }));
  }
});

function counts(s: AppState): [number, number, number, string] {
  return [s.data.requests.length, s.data.audit.length, s.data.seq.req, JSON.stringify(s.data.gates)];
}

test('불변식 R6 R7 AC25 AC34: 제출은 막히면 아무것도 바꾸지 않고, 통과하면 요청 · 감사 기록 · seq.req가 정확히 1씩 늘며 gates는 그대로', () => {
  const r = rng(6007);
  for (const role of ['ops', 'appr', 'co'] as const) {
    const s = createState();
    s.role = role;
    for (let i = 0; i < 120; i++) {
      const k = pick(r, GATE_KINDS);
      const name = pick(r, ['', '   ', str(r), 'DAP Enter Gate 02']);
      const addrIn = addrOf(r);
      const rd = r() < 0.3 ? null : readGate(addrIn, GATE_CAND);
      const addr = rd ? rd.addr : addrIn;
      const before = counts(s);
      const res = submitGate(s, k, name, addr, rd, NOW);
      const after = counts(s);
      const ctx = JSON.stringify({ role, k, name, addr, rd });
      const block = submitBlock(rd, name, addr);
      if (block === null) {
        assert.equal(res.kind, 'created', ctx);
        assert.deepEqual(after, [before[0] + 1, before[1] + 1, before[2] + 1, before[3]], ctx);
        assert.equal(s.data.requests[0]?.target, name.trim(), ctx);
        assert.equal(s.data.requests[0]?.by, role, ctx);
      } else {
        assert.deepEqual(res, { kind: 'invalid', reason: block }, ctx);
        assert.deepEqual(after, before, ctx);
      }
    }
  }
});
