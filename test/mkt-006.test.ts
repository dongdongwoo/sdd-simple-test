// MKT-006 Markets › Register gate 모달 단위 테스트. 읽기, 기본 이름, 유형 변경 이름 규칙, 활성 판정과 사유, 요청 생성, 모달 HTML을 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { GATE_CAND, ROLES, SAMPLE } from '../web/data/sample.ts';
import type { AppState, RoleKey } from '../web/lib/state.ts';
import { createState } from '../web/lib/state.ts';
import type { GateKind, GateRead } from '../web/lib/registerGate.ts';
import {
  GATE_KINDS,
  RG_TEXT,
  amatch,
  buildGateRequest,
  canRegisterGate,
  defaultGateName,
  isGateKind,
  nameAfterKind,
  readGate,
  submitBlock,
  submitGate,
} from '../web/lib/registerGate.ts';
import { RG_ACTIONS, RG_IDS, rgBody, rgFootHtml, rgVaultHtml } from '../web/views/registerGate.ts';
import { modalFrame } from '../web/views/components.ts';

const NOW = Date.parse('2026-12-18T00:12:34Z');
const G = SAMPLE.gates;

function st(role: RoleKey = 'ops'): AppState {
  const s = createState();
  s.role = role;
  return s;
}
const body = (kind: GateKind = 'Enter', name = 'DAP Enter Gate 02', addr = '', block: string | null = RG_TEXT.readFirst): string =>
  rgBody({ kind, name, addr, block });
const textOf = (html: string): string => html.replace(/<[^>]*>/g, ' ');
const submitTag = (html: string): string => /<button[^>]*id="rg-submit"[^>]*>/.exec(html)?.[0] ?? '';
const read = (addr: string): GateRead => readGate(addr, GATE_CAND);

const EX1_1 =
  'DAP runs the gate contracts and their lists. STK applies them: Enter and Liquidator gates are fixed into a market when STK creates it, and a Vault gate is set on an Earn vault by STK. Register a gate here first so market and vault registration can check it.';
const EX1_2 = 'Enter = who can borrow and lend · Liquidator = who can liquidate · Vault = who can deposit into an Earn vault and hold its shares';
const EX1_4 = 'List basis follows the type: Enter and Vault = auto-sync from the 4 KYC items · Liquidator = approval per liquidator.';
const EX1_5 =
  'After approval, send the contract address and the gate interface to STK. STK sets the gate on the vault — outside the Admin, and timelocked on the vault side.';

// ---- 모달 표시 ----

test('AC1: 제목 "Register gate", [✕], [Cancel], [Submit for approval]', () => {
  assert.equal(RG_TEXT.title, 'Register gate');
  const h = modalFrame(RG_TEXT.title, body());
  assert.match(h, /<h2 id="modal-title">Register gate<\/h2>/);
  assert.match(h, /data-modal="close"[^>]*>✕<\/button>/);
  assert.match(h, /<button type="button" class="btn" id="rg-cancel" data-modal="cancel">Cancel<\/button>/);
  assert.match(h, /id="rg-submit"[^>]*>Submit for approval<\/button>/);
});

test('AC5 EX1: 안내 문구 1, 2, 4가 그대로 있고 "passes" · "fails" 주소 예시 문구는 없다. 유형을 바꿔도 같다', () => {
  for (const k of GATE_KINDS) {
    const h = body(k);
    for (const t of [EX1_1, EX1_2, EX1_4]) assert.ok(h.includes(t), `${k} ${t}`);
    assert.ok(!/passes|fails|Examples:/.test(h), k);
  }
});

test('AC6: Gate type 선택지는 Enter, Liquidator, Vault 순서이고 초기 선택은 Enter, 라벨에 *', () => {
  assert.deepEqual([...GATE_KINDS], ['Enter', 'Liquidator', 'Vault']);
  const h = body();
  const sel = /<select id="rg-kind"[^>]*>(.*?)<\/select>/.exec(h)?.[1] ?? '';
  assert.deepEqual([...sel.matchAll(/<option value="([^"]+)"/g)].map((m) => m[1]), ['Enter', 'Liquidator', 'Vault']);
  assert.match(sel, /<option value="Enter" selected>/);
  assert.match(h, /<label for="rg-kind">Gate type <span class="req">\*<\/span><\/label>/);
});

test('AC29: 세 입력 칸 라벨은 Gate type, Name, Gate contract address이고 모두 *. 유형을 바꿔도 같다', () => {
  for (const k of GATE_KINDS) {
    const labels = [...body(k).matchAll(/<label for="([^"]+)">([^<]*) <span class="req">\*<\/span><\/label>/g)].map((m) => [m[1], m[2]]);
    assert.deepEqual(labels, [
      ['rg-kind', 'Gate type'],
      ['rg-name', 'Name'],
      ['rg-addr', 'Gate contract address'],
    ]);
  }
});

test('AC26 EX1: Vault일 때만 EX1-5 배너가 있다', () => {
  assert.equal(rgVaultHtml('Vault'), `<div class="banner neu">${EX1_5}</div>`);
  assert.equal(rgVaultHtml('Enter'), '');
  assert.equal(rgVaultHtml('Liquidator'), '');
  assert.ok(body('Vault').includes(EX1_5));
  assert.ok(!body('Enter').includes(EX1_5));
  assert.ok(!body('Liquidator').includes(EX1_5));
});

test('AC28 R10: 5.2의 id(rg-close 제외, app.ts가 공통 틀에 단다)가 본문에 정확히 하나씩 있다', () => {
  const h = body();
  for (const id of ['rg-kind', 'rg-name', 'rg-addr', 'rg-read', 'rg-cancel', 'rg-submit']) {
    assert.equal(h.split(`id="${id}"`).length - 1, 1, id);
  }
  assert.equal(RG_IDS.close, 'rg-close');
  assert.match(h, /<button type="button" class="btn" id="rg-read" data-action="rg-read">Read from chain<\/button>/);
  assert.equal(RG_ACTIONS.submit, 'rg-submit');
});

test('AC13: 본문에 자동 확인 표 · Pass · Fail 배지가 없다', () => {
  const h = body('Enter', 'DAP Enter Gate 02', '0x7f00…beef', null);
  assert.ok(!/Auto check|Pass|Fail|<table/.test(h));
});

test('AC27 EX15: 이름 · 주소의 HTML 특수문자는 글자 그대로 들어간다', () => {
  const h = body('Enter', `<b>x</b>&"'`, `<i>"a'&</i>`);
  assert.ok(!h.includes('<b>') && !h.includes('<i>'));
  assert.match(h, /id="rg-name" value="&lt;b&gt;x&lt;\/b&gt;&amp;&quot;&#39;"/);
  assert.match(h, /id="rg-addr" value="&lt;i&gt;&quot;a&#39;&amp;&lt;\/i&gt;"/);
});

test('AC9 EX2: 열 때 주소 칸은 빈 칸, 이름은 기본 이름, 제출 비활성', () => {
  const name = defaultGateName('Enter', G);
  const h = body('Enter', name, '', submitBlock(null, name, ''));
  assert.match(h, /id="rg-addr" value=""/);
  assert.match(h, /id="rg-name" value="DAP Enter Gate 02"/);
  assert.match(submitTag(h), / disabled/);
});

// ---- 기본 이름 ----

test('AC10 EX2: 열 때 이름은 "DAP Enter Gate " + (Enter 행 수 + 1, 두 자리)', () => {
  assert.equal(defaultGateName('Enter', G), 'DAP Enter Gate 02');
});

test('AC8 EX3: 유형별 기본 이름. st와 관계없이 세고, 두 자리를 넘으면 자르지 않는다', () => {
  assert.equal(defaultGateName('Liquidator', G), 'DAP Liquidator Gate 02');
  assert.equal(defaultGateName('Vault', G), 'DAP Vault Gate 02');
  const more = [...G, { kind: 'Enter', st: 'Deregistered' }, { kind: 'Enter', st: 'Pending' }];
  assert.equal(defaultGateName('Enter', more), 'DAP Enter Gate 04');
  assert.equal(defaultGateName('Vault', []), 'DAP Vault Gate 01');
  const many = Array.from({ length: 120 }, () => ({ kind: 'Vault' }));
  assert.equal(defaultGateName('Vault', many), 'DAP Vault Gate 121');
  assert.equal(defaultGateName('Vault', many.slice(0, 9)), 'DAP Vault Gate 10');
});

test('AC10 EX17: 검토 중 gate_register 요청은 세지 않는다', () => {
  const s = st();
  submitGate(s, 'Enter', 'DAP Enter Gate 02', '0xe62b…91d0', read('0xE62B'), NOW);
  assert.equal(defaultGateName('Enter', s.data.gates), 'DAP Enter Gate 02');
});

// ---- 유형 변경 이름 규칙 ----

test('AC8 AC45: 이름을 고치지 않았으면 새 유형의 기본 이름', () => {
  assert.equal(nameAfterKind('Enter', 'Liquidator', 'DAP Enter Gate 02', G), 'DAP Liquidator Gate 02');
  assert.equal(nameAfterKind('Liquidator', 'Vault', 'DAP Liquidator Gate 02', G), 'DAP Vault Gate 02');
});

test('AC43 EX4: 직접 고친 이름은 유지', () => {
  assert.equal(nameAfterKind('Enter', 'Vault', 'My gate', G), 'My gate');
});

test('AC43 EX22: 유지된 이름은 다시 바꿔도 유지(바꾸기 전 유형의 기본 이름과 다름)', () => {
  const a = nameAfterKind('Enter', 'Vault', 'My gate', G);
  assert.equal(nameAfterKind('Vault', 'Liquidator', a, G), 'My gate');
  // 다른 유형의 기본 이름이어도 바꾸기 전 유형의 기본 이름이 아니면 유지한다
  assert.equal(nameAfterKind('Vault', 'Liquidator', 'DAP Enter Gate 02', G), 'DAP Enter Gate 02');
});

test('AC43: 유지할 때는 입력값 그대로(앞뒤 공백 포함)', () => {
  assert.equal(nameAfterKind('Enter', 'Vault', '  My gate ', G), '  My gate ');
});

test('AC45 EX20 EX21: 기본 이름으로 되돌렸거나, 비었거나, 공백만이면 새 유형의 기본 이름', () => {
  assert.equal(nameAfterKind('Enter', 'Vault', 'DAP Enter Gate 02', G), 'DAP Vault Gate 02');
  assert.equal(nameAfterKind('Enter', 'Liquidator', '   ', G), 'DAP Liquidator Gate 02');
  assert.equal(nameAfterKind('Enter', 'Liquidator', '', G), 'DAP Liquidator Gate 02');
  assert.equal(nameAfterKind('Enter', 'Vault', '  DAP Enter Gate 02  ', G), 'DAP Vault Gate 02');
});

// ---- 읽기 ----

test('AMATCH: 앞 6글자 대소문자 무시, 두 번째 인자는 앞뒤 공백을 지운다', () => {
  assert.equal(amatch('0xe62b…91d0', '  0xE62B '), true);
  assert.equal(amatch('0xe62b…91d0', '0xe62'), false);
  assert.equal(amatch('0xe62b…91d0', ''), false);
  assert.equal(amatch('0xe62b…91d0', '0xe62c'), false);
});

test('AC11 EX5: "0xE62B" → 주소 0xe62b…91d0, Enter, gate true, admin true', () => {
  assert.deepEqual(read('0xE62B'), { addr: '0xe62b…91d0', kind: 'Enter', gate: true, admin: true });
});

test('AC11 EX6: 앞뒤 공백이 있는 0x5b80…d2f4 → Vault 후보', () => {
  assert.deepEqual(read('  0x5b80…d2f4  '), { addr: '0x5b80…d2f4', kind: 'Vault', gate: true, admin: true });
});

test('AC11 EX7: "0x7f00" → 0x7f00…beef, admin false', () => {
  assert.deepEqual(read('0x7f00'), { addr: '0x7f00…beef', kind: 'Enter', gate: true, admin: false });
});

test('AC12 EX8 EX9: 후보가 없으면 공백을 지운 입력값, kind "—", gate · admin false', () => {
  assert.deepEqual(read('0x1234abcd'), { addr: '0x1234abcd', kind: '—', gate: false, admin: false });
  assert.deepEqual(read(' 0xe61a…07c1 '), { addr: '0xe61a…07c1', kind: '—', gate: false, admin: false });
});

test('AC17 EX10 5.1: 빈 주소 · 공백 주소 · 짧은 주소도 예외 없이 처리', () => {
  assert.deepEqual(read(''), { addr: '', kind: '—', gate: false, admin: false });
  assert.deepEqual(read('   '), { addr: '', kind: '—', gate: false, admin: false });
  assert.deepEqual(read('0x'), { addr: '0x', kind: '—', gate: false, admin: false });
});

// ---- 활성 판정과 사유 ----

test('AC14 AC47 EX24: 읽기 전에는 비활성, 사유 "Read from chain first"', () => {
  assert.equal(submitBlock(null, 'DAP Enter Gate 02', '0xe62b…91d0'), 'Read from chain first');
});

test('AC15 EX5 EX7 EX8 EX9 EX27: 읽기 결과 값과 관계없이 이름 · 주소가 있으면 활성', () => {
  for (const a of ['0xE62B', '0x7f00', '0x1234abcd', '0xe61a…07c1', '0x4f4f', '0x5b80']) {
    const r = read(a);
    assert.equal(submitBlock(r, 'DAP Enter Gate 02', r.addr), null, a);
  }
});

test('AC16 EX11 AC47 EX25: 읽은 뒤 이름이 비었거나 공백만이면 비활성, 사유 "Enter a gate name"', () => {
  const r = read('0xE62B');
  assert.equal(submitBlock(r, '   ', r.addr), 'Enter a gate name');
  assert.equal(submitBlock(r, '', r.addr), 'Enter a gate name');
  assert.equal(submitBlock(r, '\t\n', r.addr), 'Enter a gate name');
});

test('AC17 EX10 AC47 EX26: 빈 주소로 읽으면 비활성, 이름이 비어도 사유는 "Read from chain first" 하나', () => {
  const r = read('');
  assert.equal(submitBlock(r, 'DAP Enter Gate 02', ''), 'Read from chain first');
  assert.equal(submitBlock(r, '', ''), 'Read from chain first');
  assert.equal(submitBlock(read('   '), 'x', '   '), 'Read from chain first');
});

test('AC30 AC33: 등록된 주소 · 같은 주소의 검토 중 요청 · 이름 중복이어도 활성이고 제출된다', () => {
  const s = st();
  const first = submitGate(s, 'Enter', 'DAP Enter Gate 02', '0xe62b…91d0', read('0xE62B'), NOW);
  assert.equal(first.kind, 'created');
  const again = submitGate(s, 'Enter', 'DAP Enter Gate 02', '0xe62b…91d0', read('0xE62B'), NOW);
  assert.equal(again.kind, 'created');
  const r = read('0xe61a…07c1');
  assert.equal(submitBlock(r, 'DAP Enter Gate 01', r.addr), null);
  assert.equal(submitGate(s, 'Enter', 'DAP Enter Gate 01', r.addr, r, NOW).kind, 'created');
  assert.equal(s.data.requests.length, 4);
});

test('AC40 AC47: 비활성 버튼은 disabled 속성과 바로 왼쪽의 사유 하나, 활성이면 사유 글자가 없다', () => {
  const off = rgFootHtml('Read from chain first');
  assert.equal(
    off,
    '<button type="button" class="btn" id="rg-cancel" data-modal="cancel">Cancel</button><span class="why">Read from chain first</span><button type="button" class="btn p" id="rg-submit" data-action="rg-submit" disabled>Submit for approval</button>',
  );
  assert.equal((off.match(/class="why"/g) ?? []).length, 1);
  const name = rgFootHtml('Enter a gate name');
  assert.match(name, /<span class="why">Enter a gate name<\/span><button[^>]*id="rg-submit"[^>]*disabled/);
  const on = rgFootHtml(null);
  assert.equal(
    on,
    '<button type="button" class="btn" id="rg-cancel" data-modal="cancel">Cancel</button><button type="button" class="btn p" id="rg-submit" data-action="rg-submit">Submit for approval</button>',
  );
  assert.ok(!on.includes('why'));
  assert.ok(!submitTag(on).includes('disabled'));
});

// ---- 제출 ----

test('AC19 AC20 AC25 EX12: 요청 한 건이 맨 앞에, id REQ-L-0013, seq.req 14, gates 그대로', () => {
  const s = st();
  const gatesBefore = JSON.stringify(s.data.gates);
  const r = read('0xE62B');
  const res = submitGate(s, 'Enter', 'DAP Enter Gate 02', r.addr, r, NOW);
  assert.deepEqual(res, { kind: 'created', id: 'REQ-L-0013' });
  const q = s.data.requests[0];
  assert.ok(q);
  assert.deepEqual(
    { id: q.id, type: q.type, target: q.target, summary: q.summary, payload: q.payload, by: q.by, status: q.status },
    {
      id: 'REQ-L-0013',
      type: 'gate_register',
      target: 'DAP Enter Gate 02',
      summary: 'Register Enter gate · 0xe62b…91d0',
      payload: { kind: 'Enter', addr: '0xe62b…91d0', name: 'DAP Enter Gate 02' },
      by: 'ops',
      status: 'In Review',
    },
  );
  assert.equal(s.data.requests.length, 2);
  assert.equal(s.data.seq.req, 14);
  assert.equal(JSON.stringify(s.data.gates), gatesBefore);
  assert.equal(s.data.gates.length, 3);
});

test('AC21 EX13: 감사 기록 맨 앞 한 건', () => {
  const s = st();
  const r = read('0xE62B');
  submitGate(s, 'Enter', 'DAP Enter Gate 02', r.addr, r, NOW);
  const a = s.data.audit[0];
  assert.ok(a);
  assert.equal(s.data.audit.length, SAMPLE.audit.length + 1);
  assert.deepEqual([a.who, a.role, a.action, a.target, a.reason], [
    'Ops Lee',
    'Ops · requester',
    'Request created · Gate registration',
    'DAP Enter Gate 02',
    'Register Enter gate · 0xe62b…91d0',
  ]);
});

test('AC19 EX14: Vault 유형 제출', () => {
  const s = st();
  const r = read('0x5b80');
  submitGate(s, 'Vault', defaultGateName('Vault', s.data.gates), r.addr, r, NOW);
  const q = s.data.requests[0];
  assert.deepEqual(q && [q.target, q.summary, q.payload], [
    'DAP Vault Gate 02',
    'Register Vault gate · 0x5b80…d2f4',
    { kind: 'Vault', addr: '0x5b80…d2f4', name: 'DAP Vault Gate 02' },
  ]);
});

test('AC44 EX16: 이름의 앞뒤 공백은 지우고 가운데 공백은 그대로', () => {
  const s = st();
  const r = read('0xE62B');
  submitGate(s, 'Enter', '  DAP  Gate A  ', r.addr, r, NOW);
  const q = s.data.requests[0];
  assert.equal(q?.target, 'DAP  Gate A');
  assert.equal((q?.payload as Readonly<Record<string, unknown>> | undefined)?.['name'], 'DAP  Gate A');
  assert.equal(s.data.audit[0]?.target, 'DAP  Gate A');
  assert.deepEqual(buildGateRequest('Liquidator', '\u00a0x y\n', 'a'), {
    type: 'gate_register',
    target: 'x y',
    summary: 'Register Liquidator gate · a',
    payload: { kind: 'Liquidator', addr: 'a', name: 'x y' },
  });
});

for (const role of ['ops', 'appr', 'co'] as const) {
  test(`AC31 R12 EX18: 역할 ${role}도 제출할 수 있고 by · who · role은 그 역할 값`, () => {
    assert.equal(canRegisterGate(role), true);
    const s = st(role);
    const r = read('0xE62B');
    assert.equal(submitGate(s, 'Enter', 'DAP Enter Gate 02', r.addr, r, NOW).kind, 'created');
    assert.equal(s.data.requests[0]?.by, role);
    assert.deepEqual([s.data.audit[0]?.who, s.data.audit[0]?.role], [ROLES[role].name, ROLES[role].label]);
  });
}

test('AC34 AC16 AC14: 누르는 순간 조건이 맞지 않으면 요청을 만들지 않는다', () => {
  const s = st();
  const r = read('0xE62B');
  assert.deepEqual(submitGate(s, 'Enter', '  ', r.addr, r, NOW), { kind: 'invalid', reason: 'Enter a gate name' });
  assert.deepEqual(submitGate(s, 'Enter', 'x', r.addr, null, NOW), { kind: 'invalid', reason: 'Read from chain first' });
  assert.deepEqual(submitGate(s, 'Enter', 'x', '', read(''), NOW), { kind: 'invalid', reason: 'Read from chain first' });
  assert.equal(s.data.requests.length, 1);
  assert.equal(s.data.seq.req, 13);
  assert.equal(s.data.audit.length, SAMPLE.audit.length);
});

test('isGateKind: 세 유형만 참', () => {
  for (const k of GATE_KINDS) assert.equal(isGateKind(k), true);
  assert.equal(isGateKind('enter'), false);
  assert.equal(isGateKind(''), false);
});

test('textOf 보조: 본문 글자에 Read from chain 버튼 글자가 있다', () => {
  assert.ok(textOf(body()).includes('Read from chain'));
});
