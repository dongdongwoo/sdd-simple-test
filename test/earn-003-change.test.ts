// EARN-003 스펙 변경(Q27~Q35 "현재 구현대로") 단위 테스트. AC41, AC44, AC46, AC48, AC49, EX28~EX30을 고정한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAIN, SAMPLE } from '../web/data/sample.ts';
import type { ChainEntry } from '../web/lib/registerVault.ts';
import { RV_TEXT, allocPayload, buildRegister } from '../web/lib/registerVault.ts';
import { plainNumber } from '../web/lib/vault.ts';
import { RV_IDS, rvBody } from '../web/views/registerVault.ts';
import type { RvRead } from '../web/views/registerVault.ts';

const K1 = '0x9b2d…c7e1';
const E1 = CHAIN[K1] as ChainEntry;
const ok1: RvRead = { key: K1, entry: E1 };

test('AC41 EX28: JS 숫자 정밀도를 넘는 Min Deposit도 거절하지 않고 payload.min은 숫자로 바꾼 값, summary는 그 값', () => {
  const cases: [string, number, string][] = [
    ['12345678901.123456', 12345678901.123455, 'min 12,345,678,901.123455'],
    ['9007199254740993', 9007199254740992, 'min 9,007,199,254,740,992'],
    ['1' + '0'.repeat(400), Infinity, 'min ∞'],
  ];
  for (const [raw, min, tail] of cases) {
    const r = buildRegister(K1, E1, 'Vault X', raw, 'On');
    assert.equal(r.kind, 'ok', raw);
    if (r.kind !== 'ok') continue;
    assert.equal(r.payload.min, min);
    assert.equal(r.summary, `New vault ${K1} · ${tail}`);
    assert.ok(r.summary.endsWith(tail));
  }
});

test('AC41: 앞뒤 공백을 지운 뒤 숫자로 바꾼다', () => {
  const r = buildRegister(K1, E1, 'Vault X', '  9007199254740993 ', 'On');
  assert.equal(r.kind, 'ok');
  if (r.kind === 'ok') assert.equal(r.payload.min, 9007199254740992);
});

test('AC44 EX29: minLend 0.1234567과 1e21은 지수 표기 없이 초기값이 되고, 0.1234567은 그대로 제출하면 거절된다', () => {
  assert.equal(plainNumber(0.1234567), '0.1234567');
  assert.equal(plainNumber(1e21), '1000000000000000000000');
  const h = rvBody({ addr: K1, read: ok1, fields: { name: '', min: plainNumber(0.1234567), expose: 'On' }, gates: SAMPLE.gates });
  assert.match(h, /<input type="text" id="vm" inputmode="decimal" value="0\.1234567"/);
  const r = buildRegister(K1, E1, 'Vault X', plainNumber(0.1234567), 'On');
  assert.deepEqual(r, { kind: 'invalid', field: 'vm', message: RV_TEXT.amount });
  const big = buildRegister(K1, E1, 'Vault X', plainNumber(1e21), 'On');
  assert.equal(big.kind, 'ok');
});

test('AC46: 입력 컨트롤이 아닌 요소의 id는 rv-read, rv-submit, rv-result, rv-foot', () => {
  assert.equal(RV_IDS.read, 'rv-read');
  assert.equal(RV_IDS.submit, 'rv-submit');
  assert.equal(RV_IDS.result, 'rv-result');
  assert.equal(RV_IDS.foot, 'rv-foot');
  const h = rvBody({ addr: '', read: null, fields: { name: '', min: '10000', expose: 'On' }, gates: SAMPLE.gates });
  assert.match(h, /<button[^>]*id="rv-read"[^>]*>Read from chain<\/button>/);
  assert.match(h, /<button[^>]*id="rv-submit"[^>]*>Submit for approval<\/button>/);
  assert.match(h, /<div id="rv-result"/);
  assert.match(h, /<div class="mf" id="rv-foot">/);
});

test('AC48: 주소 칸과 Read from chain은 .rv-addr 한 줄, 그 뒤에 결과 영역과 버튼 줄, 읽기 성공 뒤 세 칸은 filters rv-fields', () => {
  const h = rvBody({ addr: K1, read: ok1, fields: { name: '', min: '10000', expose: 'On' }, gates: SAMPLE.gates });
  const addr = /<div class="rv-addr">(.*?)<\/div><div id="rv-result"/.exec(h);
  assert.ok(addr, 'rv-addr 줄이 결과 영역 바로 앞에 있다');
  assert.match(addr[1] ?? '', /id="va"/);
  assert.match(addr[1] ?? '', /id="rv-read"/);
  assert.ok(h.indexOf('id="rv-result"') < h.indexOf('id="rv-foot"'));
  const grid = /<div class="filters rv-fields">(.*)<\/div><\/div><div class="mf"/.exec(h);
  assert.ok(grid, '세 입력 칸 격자');
  const g = grid[1] ?? '';
  assert.ok(g.indexOf('id="vn"') >= 0 && g.indexOf('id="vn"') < g.indexOf('id="vm"') && g.indexOf('id="vm"') < g.indexOf('id="vx"'));
});

test('AC49 EX30: 끝의 괄호 꼬리는 앞뒤 공백 유무와 관계없이 떼고, 끝이 아닌 괄호와 안에 괄호가 든 꼬리는 남긴다', () => {
  assert.deepEqual(allocPayload('X(registered)'), [['X', 0, '—']]);
  assert.deepEqual(allocPayload('Y (registered) '), [['Y', 0, '—']]);
  assert.deepEqual(allocPayload('A (b) C (registered)'), [['A (b) C', 0, '—']]);
  assert.deepEqual(allocPayload('Z (a(b))'), [['Z (a(b))', 0, '—']]);
  assert.deepEqual(allocPayload(' P  (x)  ,Q(y),R'), [['P', 0, '—'], ['Q', 0, '—'], ['R', 0, '—']]);
});
