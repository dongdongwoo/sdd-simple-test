// EARN-003 Earn › Register vault (Modal) 단위 테스트. 대조 규칙, 배너, 입력 검사, 요청 내용, 모달 HTML, 승인 반영을 검사한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAIN, RT, SAMPLE } from '../web/data/sample.ts';
import type { AppState, RoleKey } from '../web/lib/state.ts';
import { createState } from '../web/lib/state.ts';
import { newReq } from '../web/lib/requests.ts';
import { approveRequest } from '../web/lib/review.ts';
import type { ChainEntry } from '../web/lib/registerVault.ts';
import { RV_TEXT, allocPayload, buildRegister, matchChainKey, readBannerText, readChain } from '../web/lib/registerVault.ts';
import { RV_IDS, rvBody, rvFootHtml, rvResultHtml } from '../web/views/registerVault.ts';
import type { RvRead } from '../web/views/registerVault.ts';
import { earnHtml } from '../web/views/earn.ts';
import { defaultFilter } from '../web/lib/earn.ts';
import { vaultGateText } from '../web/lib/vault.ts';

const unesc = (s: string): string =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = (s: string): string => unesc(s.replace(/<[^>]+>/g, ''));

// 기준 시각(2026-11-17 08:00 UTC)에 더하는 경과분이 0이 되도록 한 시간의 배수를 쓴다.
const NOW = 3600000 * 5;
const K1 = '0x9b2d…c7e1';
const K2 = '0x22ff…0a10';
const K3 = '0x33aa…7b02';
const E1 = CHAIN[K1] as ChainEntry;
const E2 = CHAIN[K2] as ChainEntry;
const E3 = CHAIN[K3] as ChainEntry;
const GATES = SAMPLE.gates;
const FIELDS = { name: '', min: '10000', expose: 'On' };

function st(role: RoleKey = 'ops'): AppState {
  const s = createState();
  s.role = role;
  return s;
}

/** 화면의 제출 흐름과 같은 순서: 입력 검사 → 공통 newReq(요청 + 감사 기록). */
function submit(s: AppState, key: string, nameRaw: string, minRaw: string, expose = 'On', nowMs = NOW): string | null {
  const r = buildRegister(key, CHAIN[key as keyof typeof CHAIN] as ChainEntry, nameRaw, minRaw, expose);
  if (r.kind === 'invalid') return r.message;
  return newReq(s, r.type, r.target, r.summary, r.payload, nowMs);
}

function body(read: RvRead = null, fields = FIELDS, addr = ''): string {
  return rvBody({ addr, read, fields, gates: GATES });
}
const ok1: RvRead = { key: K1, entry: E1 };

// ---- AC1, AC12, AC24, AC31, AC37: 모달을 막 연 모습 ----

test('AC1 AC24: 주소 칸 va(빈 값, placeholder "0x…"), 라벨 "Vault address"와 필수 표시, Read from chain, Cancel, Submit for approval', () => {
  const h = body();
  assert.equal(RV_TEXT.title, 'Register vault');
  assert.match(h, /<label for="va">Vault address <span class="req">\*<\/span><\/label>/);
  assert.match(h, /<input type="text" id="va" value="" placeholder="0x…"/);
  assert.match(h, /<button[^>]*id="rv-read"[^>]*>Read from chain<\/button>/);
  assert.match(h, /<button[^>]*data-modal="cancel"[^>]*>Cancel<\/button>/);
  assert.match(h, /<button[^>]*id="rv-submit"[^>]*>Submit for approval<\/button>/);
  assert.ok(!h.includes('banner'));
  assert.ok(!h.includes('id="vn"'));
});

test('AC12 AC31 EX26: 읽기 전 Submit은 disabled이고 바로 왼쪽에 "Read from chain first"', () => {
  for (const r of [null, 'none'] as RvRead[]) {
    const f = rvFootHtml(r);
    assert.match(f, /<span class="why">Read from chain first<\/span><button[^>]*id="rv-submit"[^>]* disabled>/);
  }
});

test('AC13 AC31 EX26: 읽기 성공이면 ok=false, vg=null이어도 Submit 활성이고 이유 글자가 없다', () => {
  for (const [key, entry] of [[K1, E1], [K2, E2], [K3, E3]] as const) {
    const f = rvFootHtml({ key, entry });
    assert.doesNotMatch(f, /disabled/);
    assert.ok(!f.includes('Read from chain first'));
  }
});

test('AC37: 2단계 결과 도움말이 없고 "The first 6 characters are enough."가 주소 칸 도움말로 보인다', () => {
  for (const r of [null, 'none', ok1] as RvRead[]) {
    const h = body(r);
    assert.ok(!h.includes('Examples'));
    assert.ok(!/passes|fails/.test(text(h)));
    assert.match(h, /<input type="text" id="va"[^>]*><div class="h">The first 6 characters are enough\.<\/div>/);
  }
});

test('AC23: 예시 주소 3개 어느 결과에도 Auto check 표, Pass, Fail 배지가 없다', () => {
  for (const [key, entry] of [[K1, E1], [K2, E2], [K3, E3]] as const) {
    const h = body({ key, entry });
    assert.ok(!/Auto check|Pass|Fail|<table/.test(h));
  }
});

// ---- AC5~AC7: 대조 규칙 ----

test('AC5 AC6 EX1 EX2 EX4: 앞뒤 공백을 지운 앞 6자를 대소문자 구분 없이 대조하고 키 전체를 돌려준다', () => {
  assert.deepEqual(readChain(K1, CHAIN), { kind: 'ok', key: K1, entry: E1 });
  assert.deepEqual(readChain('0x22ff', CHAIN), { kind: 'ok', key: K2, entry: E2 });
  assert.deepEqual(readChain('  0X9B2D  ', CHAIN), { kind: 'ok', key: K1, entry: E1 });
  assert.equal(matchChainKey('0x33AAxyz', CHAIN), K3);
});

test('AC7 EX5 EX6 EX7 EX13: 일치하지 않으면 실패이고 주소는 앞뒤 공백을 지운 값', () => {
  assert.deepEqual(readChain('0x9b2', CHAIN), { kind: 'none', addr: '0x9b2' });
  assert.deepEqual(readChain('0x1234abcd', CHAIN), { kind: 'none', addr: '0x1234abcd' });
  assert.deepEqual(readChain('', CHAIN), { kind: 'none', addr: '' });
  assert.deepEqual(readChain('  0x1234  ', CHAIN), { kind: 'none', addr: '0x1234' });
});

test('AC7: 실패 결과는 bad 배너 "No vault found at this address."이고 입력 칸이 없다', () => {
  const h = rvResultHtml({ read: 'none', fields: FIELDS, gates: GATES });
  assert.equal(h, '<div class="banner bad">No vault found at this address.</div>');
});

// ---- AC8: 배너 ----

test('AC8 EX1 EX2 EX3: 성공 배너 문구와 게이트 표시', () => {
  assert.equal(
    readBannerText(E1, GATES),
    'Asset USDC · Curator Steakhouse · Fee 10% performance · Allocations: ACRED · 2026-12-09 (registered), BUIDL · 2027-03-09 (registered) · Share gates (receive · send): DAP Vault Gate 01',
  );
  assert.equal(
    readBannerText(E2, GATES),
    'Asset USDC · Curator Steakhouse · Fee 10% performance · Allocations: ACRED · 2027-09-09 (not registered) · Share gates (receive · send): DAP Vault Gate 01',
  );
  assert.equal(
    readBannerText(E3, GATES),
    'Asset USDC · Curator Steakhouse · Fee 10% performance · Allocations: ACRED · 2026-12-09 (registered) · Share gates (receive · send): not set',
  );
});

test('AC8: gates에 없는 vg는 "{vg} (not registered)", kind와 st는 보지 않는다', () => {
  const e = { ...E1, vg: '0xabc' };
  assert.ok(readBannerText(e, GATES).endsWith('Share gates (receive · send): 0xabc (not registered)'));
  const g = [{ addr: '0xabc', name: 'Other', kind: 'Enter', st: 'Removed' }];
  assert.ok(readBannerText(e, g).endsWith('Share gates (receive · send): Other'));
});

test('AC8: 성공 배너는 neu 색조', () => {
  const h = rvResultHtml({ read: ok1, fields: FIELDS, gates: GATES });
  assert.match(h, /^<div class="banner neu[^"]*">Asset USDC/);
});

// ---- AC10: 이스케이프 ----

test('AC10: 주소, 배너, 입력 칸 값의 HTML 특수 문자는 글자 그대로', () => {
  const h = body({ key: K1, entry: { ...E1, curator: '<b>&"' } }, { name: '<i>"&', min: '"><x>', expose: 'On' }, '<s>"&');
  assert.ok(!h.includes('<b>'));
  assert.ok(!h.includes('<i>'));
  assert.ok(!h.includes('<s>'));
  assert.ok(!h.includes('<x>'));
  assert.ok(h.includes('value="&lt;s&gt;&quot;&amp;"'));
  assert.ok(h.includes('Curator &lt;b&gt;&amp;&quot;'));
  assert.ok(h.includes('value="&lt;i&gt;&quot;&amp;"'));
});

// ---- AC11, AC24, AC35: 입력 칸 ----

test('AC11 AC24 EX14: Display Name(vn, 필수), Min Deposit(vm, 필수, text, decimal), Expose on approval(vx, On·Off, On)', () => {
  const h = rvResultHtml({ read: ok1, fields: FIELDS, gates: GATES });
  assert.match(h, /<label for="vn">Display Name <span class="req">\*<\/span><\/label><input type="text" id="vn" value=""/);
  assert.match(h, /<label for="vm">Min Deposit <span class="req">\*<\/span><\/label><input type="text" id="vm" inputmode="decimal" value="10000"/);
  assert.match(h, /<label for="vx">Expose on approval<\/label><select id="vx"[^>]*><option value="On" selected>On<\/option><option value="Off">Off<\/option><\/select>/);
  assert.equal(RV_IDS.addr, 'va');
  assert.equal(RV_IDS.name, 'vn');
  assert.equal(RV_IDS.min, 'vm');
  assert.equal(RV_IDS.expose, 'vx');
});

test('AC28 EX20: 기억한 입력 값으로 다시 그린다(Off 선택 포함)', () => {
  const h = rvResultHtml({ read: { key: K2, entry: E2 }, fields: { name: 'Vault Z', min: '20000', expose: 'Off' }, gates: GATES });
  assert.match(h, /id="vn" value="Vault Z"/);
  assert.match(h, /id="vm" inputmode="decimal" value="20000"/);
  assert.match(h, /<option value="Off" selected>/);
});

test('AC35: vn에 maxlength="500"', () => {
  assert.match(rvResultHtml({ read: ok1, fields: FIELDS, gates: GATES }), /id="vn"[^>]* maxlength="500"/);
});

// ---- AC14, AC15: 입력 검사 ----

test('AC14 EX11 EX17: Display Name이 비었거나 공백뿐이면 Min Deposit과 관계없이 "Fill the required fields" 하나', () => {
  for (const [n, m] of [['', '10000'], ['   ', '10000'], ['   ', '0'], ['\t\n', 'abc']]) {
    const s = st();
    assert.equal(submit(s, K1, n as string, m as string), 'Fill the required fields');
    assert.equal(s.data.requests.length, 1);
    assert.equal(s.data.seq.req, 13);
    assert.equal(s.data.audit.length, 0);
  }
  assert.deepEqual(buildRegister(K1, E1, ' ', '10000', 'On'), { kind: 'invalid', field: 'vn', message: 'Fill the required fields' });
});

test('AC15 EX15 EX24: 규칙 밖 Min Deposit은 "Enter a positive amount"이고 아무것도 바뀌지 않는다', () => {
  const bad = ['', '0', '-5', 'abc', '2e4', '020000', '1.1234567', '+5', '.5', '5.', '１００００', '00.5', '0.0', '1 000', '0x10'];
  for (const m of bad) {
    const s = st();
    assert.equal(submit(s, K1, 'Vault X', m), 'Enter a positive amount', m);
    assert.equal(s.data.requests.length, 1);
    assert.equal(s.data.seq.req, 13);
    assert.equal(s.data.audit.length, 0);
  }
  assert.deepEqual(buildRegister(K1, E1, 'V', '0', 'On'), { kind: 'invalid', field: 'vm', message: 'Enter a positive amount' });
});

test('AC15 AC19 AC20 EX16 EX23: 통과하는 Min Deposit과 payload.min, summary 표기', () => {
  const cases: [string, number, string][] = [
    [' 10000 ', 10000, 'min 10,000'],
    ['0.5', 0.5, 'min 0.5'],
    ['1.5', 1.5, 'min 1.5'],
    ['1.123456', 1.123456, 'min 1.123456'],
    ['12345.50', 12345.5, 'min 12,345.50'],
    ['99999999999', 99999999999, 'min 99,999,999,999'],
  ];
  for (const [raw, value, tail] of cases) {
    const r = buildRegister(K1, E1, 'Vault X', raw, 'On');
    assert.equal(r.kind, 'ok');
    if (r.kind !== 'ok') return;
    assert.equal(r.payload.min, value);
    assert.ok(r.summary.endsWith(tail), r.summary);
  }
});

// ---- AC16~AC22: 요청 생성 ----

test('AC16 AC17 AC18 AC19 AC20 AC21 EX8: 요청 · seq · 감사 기록', () => {
  const s = st();
  const before = structuredClone(s.data.requests);
  const id = submit(s, K1, 'Hanwha Earn Vault III', '10000', 'On', NOW + 59 * 60000);
  assert.equal(id, 'REQ-L-0013');
  assert.equal(s.data.requests.length, 2);
  assert.deepEqual(s.data.requests.slice(1), before);
  assert.equal(s.data.seq.req, 14);
  assert.deepEqual(s.data.requests[0], {
    id: 'REQ-L-0013',
    type: 'vault_register',
    target: 'Hanwha Earn Vault III',
    summary: 'New vault 0x9b2d…c7e1 · min 10,000',
    payload: {
      addr: '0x9b2d…c7e1',
      vg: '0x5a7e…c310',
      name: 'Hanwha Earn Vault III',
      min: 10000,
      expose: true,
      curator: 'Steakhouse',
      alloc: [
        ['ACRED · 2026-12-09', 0, '—'],
        ['BUIDL · 2027-03-09', 0, '—'],
      ],
    },
    by: 'ops',
    at: '11-17 08:59',
    status: 'In Review',
  });
  assert.deepEqual(s.data.audit, [
    {
      at: '11-17 08:59',
      who: 'Ops Lee',
      role: 'Ops · requester',
      action: 'Request created · Vault registration',
      target: 'Hanwha Earn Vault III',
      reason: 'New vault 0x9b2d…c7e1 · min 10,000',
    },
  ]);
  assert.equal(RT.vault_register.label, 'Vault registration');
});

test('AC18: at은 기준 시각 + (현재 시각 mod 1시간), UTC "MM-DD HH:mm"', () => {
  const s = st();
  submit(s, K1, 'V', '1', 'On', 3600000 * 100 + 17 * 60000 + 5000);
  assert.equal(s.data.requests[0]?.at, '11-17 08:17');
  assert.equal(s.data.audit[0]?.at, '11-17 08:17');
});

test('AC19 AC20 EX9: vg=null 볼트, Expose Off', () => {
  const r = buildRegister(K3, E3, 'Vault X', '25000', 'Off');
  assert.deepEqual(r, {
    kind: 'ok',
    type: 'vault_register',
    target: 'Vault X',
    summary: 'New vault 0x33aa…7b02 · min 25,000',
    payload: { addr: '0x33aa…7b02', vg: null, name: 'Vault X', min: 25000, expose: false, curator: 'Steakhouse', alloc: [['ACRED · 2026-12-09', 0, '—']] },
  });
});

test('AC19 AC20 EX18: Display Name은 앞뒤 공백을 지우고 가운데 공백은 그대로, 줄바꿈은 공백 하나', () => {
  const r = buildRegister(K1, E1, '  Vault  Z  ', '10000', 'On');
  assert.equal(r.kind === 'ok' && r.target, 'Vault  Z');
  assert.equal(r.kind === 'ok' && r.payload.name, 'Vault  Z');
  const n = buildRegister(K1, E1, 'A\nB\r\nC', '10000', 'On');
  assert.equal(n.kind === 'ok' && n.target, 'A B C');
});

test('AC20: alloc 꼬리 떼기와 CHAIN 데이터는 바뀌지 않는다', () => {
  const before = structuredClone(CHAIN);
  assert.deepEqual(allocPayload(' X · 1 (registered) , Y (not registered),Z '), [
    ['X · 1', 0, '—'],
    ['Y', 0, '—'],
    ['Z', 0, '—'],
  ]);
  buildRegister(K2, E2, 'V', '1', 'On');
  assert.deepEqual(CHAIN, before);
});

test('AC16 AC17 AC21 EX10 EX22: 두 번째 요청은 맨 앞, 감사 기록도 맨 앞', () => {
  const s = st();
  submit(s, K1, 'Hanwha Earn Vault III', '10000');
  submit(s, K2, 'Vault Y', '20000');
  assert.deepEqual(
    s.data.requests.map((r) => r.id),
    ['REQ-L-0014', 'REQ-L-0013', 'REQ-L-0012'],
  );
  const r = s.data.requests[0];
  assert.deepEqual(r?.payload, { addr: K2, vg: '0x5a7e…c310', name: 'Vault Y', min: 20000, expose: true, curator: 'Steakhouse', alloc: [['ACRED · 2027-09-09', 0, '—']] });
  assert.equal(r?.summary, 'New vault 0x22ff…0a10 · min 20,000');
  assert.equal(s.data.seq.req, 15);
  assert.equal(s.data.audit.length, 2);
  assert.equal(s.data.audit[0]?.target, 'Vault Y');
});

test('AC29 EX21 EX22: 같은 주소, 같은 이름이어도 막지 않는다', () => {
  const s = st();
  submit(s, K1, 'Hanwha Earn Vault III', '10000');
  assert.equal(submit(s, K1, 'Hanwha Earn Vault III', '10000'), 'REQ-L-0014');
  assert.equal(submit(s, K1, 'Hanwha Earn Vault', '10000'), 'REQ-L-0015');
});

test('AC30 EX21: ops, appr, co 모두 요청을 만들고 by, who, role은 그 역할 값', () => {
  const want: Record<string, [string, string]> = { ops: ['Ops Lee', 'Ops · requester'], appr: ['Sara Kim', 'Approver'], co: ['Dana Park', 'Compliance Officer'] };
  for (const role of ['ops', 'appr', 'co'] as RoleKey[]) {
    const s = st(role);
    assert.equal(submit(s, K1, 'Hanwha Earn Vault', '10000'), 'REQ-L-0013');
    assert.equal(s.data.requests[0]?.by, role);
    assert.equal(s.data.audit[0]?.who, want[role]?.[0]);
    assert.equal(s.data.audit[0]?.role, want[role]?.[1]);
  }
});

test('AC35: U+200B만 있는 Display Name은 빈 값이 아니고 그대로 저장된다', () => {
  const r = buildRegister(K1, E1, '\u200b', '10000', 'On');
  assert.equal(r.kind, 'ok');
  assert.equal(r.kind === 'ok' && r.target, '\u200b');
  assert.equal(r.kind === 'ok' && r.payload.name, '\u200b');
});

// ---- AC25, AC39: APR-002 승인 반영 ----

test('AC25 AC39 EX27: vg=null 요청을 승인하면 새 볼트 vg는 null이고 게이트 표시는 "not set"', () => {
  const s = st('ops');
  const id = submit(s, K3, 'Vault X', '25000', 'Off') as string;
  s.role = 'appr';
  const checks = RT.vault_register.checks.map(() => true);
  assert.deepEqual(approveRequest(s, id, checks, NOW), { kind: 'ok' });
  const v = s.data.vaults.at(-1) as unknown as Record<string, unknown>;
  assert.equal(v['vg'], null);
  assert.deepEqual(v['alloc'], [['ACRED · 2026-12-09', 0, '—']]);
  assert.equal(v['name'], 'Vault X');
  assert.equal(v['addr'], K3);
  assert.equal(v['min'], 25000);
  assert.equal(v['exposed'], false);
  assert.equal(v['curator'], 'Steakhouse');
  assert.equal(v['id'], 'VLT-003');
  assert.equal(v['newDep'], true);
  assert.equal(v['status'], 'Active');
  assert.equal(v['tvl'], 0);
  assert.equal(vaultGateText({ vg: null }, GATES), 'not set');
});

test('AC25: vg가 있는 요청은 그 값, Expose On이면 exposed true', () => {
  const s = st('ops');
  const id = submit(s, K1, 'Vault Y', '10000', 'On') as string;
  s.role = 'appr';
  assert.deepEqual(approveRequest(s, id, RT.vault_register.checks.map(() => true), NOW), { kind: 'ok' });
  const v = s.data.vaults.at(-1) as unknown as Record<string, unknown>;
  assert.equal(v['vg'], '0x5a7e…c310');
  assert.equal(v['exposed'], true);
  assert.equal(s.data.vaults.length, 3);
});

// ---- AC38: 연결 ----

test('AC38: Earn 화면의 + Register vault 버튼에 모달을 여는 동작이 붙어 있다', () => {
  const s = st();
  const h = earnHtml({ vaults: s.data.vaults, requests: s.data.requests, filter: defaultFilter() });
  assert.match(h, /<button type="button" class="btn p" id="earn-register" data-action="earn-register">\+ Register vault<\/button>/);
});
