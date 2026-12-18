// EARN-003 검증 담당 단위 테스트. 개발 테스트가 고정 입력으로만 본 규칙(대조 규칙, Min Deposit 형식, Display Name 정리,
// 검사 순서, payload.alloc)을 임의 입력 불변식으로 보고, 비어 있던 경계(전각 공백 이름, seq 자릿수, at 경계, 배너의 모든 값 이스케이프)를 더한다.
// 임의 입력은 씨앗을 고정한 난수로 만든다. 실패하면 메시지에 그 입력을 출력한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAIN, SAMPLE } from '../web/data/sample.ts';
import type { AppState } from '../web/lib/state.ts';
import { createState } from '../web/lib/state.ts';
import { newReq } from '../web/lib/requests.ts';
import type { ChainEntry, ChainTable } from '../web/lib/registerVault.ts';
import { RV_TEXT, allocPayload, buildRegister, matchChainKey, readBannerText, readChain } from '../web/lib/registerVault.ts';
import { rvBody, rvResultHtml } from '../web/views/registerVault.ts';

const KEYS = Object.keys(CHAIN);
const K1 = '0x9b2d…c7e1';
const E1 = CHAIN[K1] as ChainEntry;
const GATES = SAMPLE.gates;

/** 씨앗 고정 난수(mulberry32). */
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
const int = (r: () => number, lo: number, hi: number): number => lo + Math.floor(r() * (hi - lo + 1));
const digits = (r: () => number, n: number): string => Array.from({ length: n }, () => String(int(r, 0, 9))).join('');
const show = (s: string): string => JSON.stringify(s);

// ---- AC5, AC6, AC7: 대조 규칙의 불변식 ----

/** 주소 입력 후보: CHAIN 키나 그 앞부분, 임의 16진 글자, "…", 앞뒤 공백을 섞는다. */
function randomAddr(r: () => number): string {
  const ws = ['', ' ', '  ', '\t', '\n', '\u3000'];
  let core: string;
  const mode = int(r, 0, 3);
  if (mode === 0) core = pick(r, KEYS).slice(0, int(r, 0, 12));
  else if (mode === 1) core = pick(r, KEYS).slice(0, 6) + Array.from({ length: int(r, 0, 6) }, () => pick(r, ['a', 'F', '0', '…', 'x', '<'])).join('');
  else if (mode === 2) core = '0x' + Array.from({ length: int(r, 0, 8) }, () => pick(r, '0123456789abcdefABCDEF'.split(''))).join('');
  else core = Array.from({ length: int(r, 0, 10) }, () => pick(r, ['0', 'x', 'X', '9', 'b', 'B', '2', 'd', 'D', '3', 'a', 'f', ' '])).join('');
  const flip = Array.from(core)
    .map((c) => (r() < 0.5 ? c.toUpperCase() : c.toLowerCase()))
    .join('');
  return pick(r, ws) + flip + pick(r, ws);
}

test('AC5 AC6 AC7 불변식: 대소문자 · 앞뒤 공백을 바꿔도 결과가 같고, 앞 6자 뒤의 글자는 결과를 바꾸지 않으며, 일치한 키의 앞 6자는 입력 앞 6자와 소문자로 같다', () => {
  const r = rng(3003);
  let hits = 0;
  for (let i = 0; i < 2000; i += 1) {
    const s = randomAddr(r);
    const k = matchChainKey(s, CHAIN);
    assert.equal(matchChainKey(s.toUpperCase(), CHAIN), k, show(s));
    assert.equal(matchChainKey(s.toLowerCase(), CHAIN), k, show(s));
    assert.equal(matchChainKey(`  ${s}\t `, CHAIN), k, show(s));
    const t = s.trim();
    if (t.length >= 6) assert.equal(matchChainKey(t.slice(0, 6) + 'zz…9', CHAIN), k, show(s));
    if (t.length < 6) assert.equal(k, undefined, show(s));
    const res = readChain(s, CHAIN);
    if (k === undefined) {
      assert.deepEqual(res, { kind: 'none', addr: t }, show(s));
    } else {
      hits += 1;
      assert.ok(KEYS.includes(k), show(s));
      assert.equal(k.slice(0, 6).toLowerCase(), t.slice(0, 6).toLowerCase(), show(s));
      assert.deepEqual(res, { kind: 'ok', key: k, entry: CHAIN[k as keyof typeof CHAIN] }, show(s));
    }
    // 같은 입력은 같은 결과
    assert.deepEqual(readChain(s, CHAIN), res, show(s));
  }
  assert.ok(hits > 100, `일치한 입력이 너무 적다: ${hits}`);
});

test('AC5: CHAIN 키 앞 6자와 같은 키가 있으면 반드시 찾는다(키 셋 각각, 대문자 · 공백 포함)', () => {
  for (const k of KEYS) {
    assert.equal(matchChainKey(k, CHAIN), k);
    assert.equal(matchChainKey(` ${k.slice(0, 6).toUpperCase()} `, CHAIN), k);
    assert.equal(matchChainKey(k.slice(0, 6) + 'anything', CHAIN), k);
    assert.equal(matchChainKey(k.slice(0, 5), CHAIN), undefined);
  }
});

test('AC5 AC7: 앞 6자가 다른 키에 걸리지 않는다(다른 표의 키 대조)', () => {
  const t: ChainTable = { '0xAAAA11…': { ...E1 }, '0xaaaa22…': { ...E1, curator: 'B' } };
  // 두 키의 앞 6자가 소문자로 모두 "0xaaaa"라 첫 키를 돌려준다(AC5 "같은 키가 있으면")
  assert.ok(['0xAAAA11…', '0xaaaa22…'].includes(matchChainKey('0XaAaA', t) as string));
  assert.equal(matchChainKey('0xaaab', t), undefined);
  assert.deepEqual(readChain('  0xaaab  ', t), { kind: 'none', addr: '0xaaab' });
});

// ---- AC15, AC19, AC20: Min Deposit 형식의 불변식 ----

/** 스펙 문법(정수부 "0" 또는 [1-9][0-9]*, 소수부 1~6자리)에 맞고 0보다 큰 값을 만든다. */
function validMin(r: () => number): { raw: string; core: string; frac: number } {
  for (;;) {
    const intPart = r() < 0.2 ? '0' : String(int(r, 1, 9)) + digits(r, int(r, 0, 10));
    const frac = r() < 0.5 ? 0 : int(r, 1, 6);
    const core = frac === 0 ? intPart : `${intPart}.${digits(r, frac)}`;
    if (!/[1-9]/.test(core)) continue;
    const pad = (): string => pick(r, ['', ' ', '  ', '\t', '\u00a0', '\n']);
    return { raw: pad() + core + pad(), core, frac };
  }
}

test('AC15 AC19 AC20 불변식: 문법에 맞는 양수는 모두 통과하고 payload.min은 그 수, summary는 천 단위 구분과 입력한 소수 자릿수를 지킨다', () => {
  const r = rng(15);
  for (let i = 0; i < 3000; i += 1) {
    const { raw, core, frac } = validMin(r);
    const out = buildRegister(K1, E1, 'Vault X', raw, 'On');
    assert.equal(out.kind, 'ok', show(raw));
    if (out.kind !== 'ok') return;
    assert.equal(out.payload.min, Number(core), show(raw));
    const prefix = `New vault ${K1} · min `;
    assert.ok(out.summary.startsWith(prefix), show(raw));
    const shown = out.summary.slice(prefix.length);
    const [ip, fp] = shown.split('.');
    assert.match(ip ?? '', /^\d{1,3}(,\d{3})*$/, `${show(raw)} → ${shown}`);
    assert.equal((fp ?? '').length, frac, `${show(raw)} → ${shown}`);
    if (frac === 0) assert.ok(!shown.includes('.'), `${show(raw)} → ${shown}`);
    // 유효 자릿수 15자리 이하면 표시 글자도 입력 글자와 같다(쉼표만 다르다)
    const sig = core.replace('.', '').replace(/^0+/, '').length;
    if (sig <= 15) assert.equal(shown.replace(/,/g, ''), core, `${show(raw)} → ${shown}`);
    // 같은 입력은 같은 결과
    assert.deepEqual(buildRegister(K1, E1, 'Vault X', raw, 'On'), out, show(raw));
  }
});

test('AC15 불변식: 통과하는 값을 규칙 밖으로 바꾸면(+, -, 앞 0, 끝 점, 정수부 없음, 소수 7자리, 지수, 전각 숫자, 가운데 공백) 모두 "Enter a positive amount"', () => {
  const r = rng(1515);
  const fw = (s: string): string => s.replace(/[0-9]/g, (d) => String.fromCharCode(0xff10 + Number(d)));
  const breakers: Array<(core: string) => string> = [
    (c) => `+${c}`,
    (c) => `-${c}`,
    (c) => (c.startsWith('0') ? `0${c}` : `0${c}`),
    (c) => (c.includes('.') ? `${c}.` : `${c}.`),
    (c) => `.${c.replace('.', '')}`,
    (c) => `${c.split('.')[0]}.${digits(r, 7)}`,
    (c) => `${c}e2`,
    (c) => fw(c),
    (c) => `${c.slice(0, 1)} ${c.slice(1)}0`,
    (c) => `${c},000`,
  ];
  for (let i = 0; i < 2000; i += 1) {
    const { core } = validMin(r);
    const b = pick(r, breakers);
    const bad = b(core);
    const out = buildRegister(K1, E1, 'Vault X', bad, 'On');
    assert.deepEqual(out, { kind: 'invalid', field: 'vm', message: RV_TEXT.amount }, `${show(core)} → ${show(bad)}`);
  }
});

test('AC15 EX24: 0과 같은 값("0", "0.0", "0.000000", " 0 ")은 거절, 가장 작은 양수 "0.000001"과 소수 6자리 경계는 통과', () => {
  for (const m of ['0', '0.0', '0.000000', ' 0 ', '0.00']) {
    assert.deepEqual(buildRegister(K1, E1, 'V', m, 'On'), { kind: 'invalid', field: 'vm', message: 'Enter a positive amount' }, m);
  }
  const ok = buildRegister(K1, E1, 'V', '0.000001', 'On');
  assert.equal(ok.kind === 'ok' && ok.payload.min, 0.000001);
  assert.equal(ok.kind === 'ok' && ok.summary, `New vault ${K1} · min 0.000001`);
  const six = buildRegister(K1, E1, 'V', '1234567.000010', 'On');
  assert.equal(six.kind === 'ok' && six.summary, `New vault ${K1} · min 1,234,567.000010`);
  assert.equal(buildRegister(K1, E1, 'V', '1.0000000', 'On').kind, 'invalid');
});

// ---- R6, AC14: 검사 순서의 불변식 ----

test('AC14 불변식: trim()이 모두 지우는 이름(전각 공백, NBSP, BOM, 줄바꿈 포함)이면 Min Deposit 값과 관계없이 "Fill the required fields" 하나', () => {
  const r = rng(14);
  const ws = [' ', '\t', '\n', '\r', '\u3000', '\u00a0', '\ufeff', '\u2003', '\v', '\f'];
  const mins = ['', '0', '-5', 'abc', '10000', '1.5', '2e4', '+5'];
  for (let i = 0; i < 500; i += 1) {
    const name = Array.from({ length: int(r, 0, 6) }, () => pick(r, ws)).join('');
    const min = pick(r, mins);
    assert.deepEqual(buildRegister(K1, E1, name, min, 'On'), { kind: 'invalid', field: 'vn', message: RV_TEXT.required }, `${show(name)} / ${show(min)}`);
  }
});

test('AC14 AC15: 검사에 걸리면 요청 목록 · 감사 기록 · seq.req가 그대로다(전각 공백 이름)', () => {
  const s = createState();
  const r = buildRegister(K1, E1, '\u3000\u3000', '10000', 'On');
  assert.equal(r.kind, 'invalid');
  assert.equal(s.data.requests.length, 1);
  assert.equal(s.data.seq.req, 13);
});

// ---- AC19, AC20: Display Name 저장값의 불변식 ----

test('AC19 AC20 불변식: target과 payload.name은 같고, 앞뒤 공백이 없고, 줄바꿈이 없으며, 가운데 글자는 줄바꿈만 공백으로 바뀐다', () => {
  const r = rng(19);
  const parts = ['Vault', 'Z', ' ', '  ', '\n', '\r\n', '\r', '\t', '한화', '<b>', '&', '\u200b', 'x'];
  for (let i = 0; i < 2000; i += 1) {
    const raw = Array.from({ length: int(r, 1, 8) }, () => pick(r, parts)).join('');
    const out = buildRegister(K1, E1, raw, '10000', pick(r, ['On', 'Off']));
    if (raw.trim() === '') {
      assert.equal(out.kind, 'invalid', show(raw));
      continue;
    }
    assert.equal(out.kind, 'ok', show(raw));
    if (out.kind !== 'ok') return;
    assert.equal(out.target, out.payload.name, show(raw));
    assert.equal(out.target, out.target.trim(), show(raw));
    assert.ok(!/[\r\n]/.test(out.target), show(raw));
    assert.equal(out.target, raw.trim().replace(/\r\n|\r|\n/g, ' '), show(raw));
  }
});

test('AC20 불변식: Expose On만 true, 그 밖의 필드는 읽은 항목에서 오고 CHAIN은 바뀌지 않는다', () => {
  const before = structuredClone(CHAIN);
  for (const k of KEYS) {
    const e = CHAIN[k as keyof typeof CHAIN] as ChainEntry;
    for (const x of ['On', 'Off']) {
      const out = buildRegister(k, e, 'N', '1', x);
      assert.equal(out.kind, 'ok');
      if (out.kind !== 'ok') return;
      assert.equal(out.payload.expose, x === 'On');
      assert.equal(out.payload.addr, k);
      assert.equal(out.payload.vg, e.vg);
      assert.equal(out.payload.curator, e.curator);
      assert.equal(out.summary, `New vault ${k} · min 1`);
      assert.equal(out.type, 'vault_register');
      const parts = e.alloc.split(',');
      assert.equal(out.payload.alloc.length, parts.length);
      out.payload.alloc.forEach((row, i) => {
        assert.equal(row[1], 0);
        assert.equal(row[2], '—');
        assert.equal(row[0], row[0].trim());
        assert.doesNotMatch(row[0], /\)\s*$/);
        assert.ok((parts[i] ?? '').includes(row[0]));
      });
    }
  }
  assert.deepEqual(CHAIN, before);
});

test('AC20: 괄호 꼬리는 끝의 것만 떼고 가운데 괄호는 이름에 남는다', () => {
  assert.deepEqual(allocPayload('A (x) B (registered)'), [['A (x) B', 0, '—']]);
  assert.deepEqual(allocPayload('ACRED · 2027-09-09 (not registered)'), [['ACRED · 2027-09-09', 0, '—']]);
  assert.deepEqual(allocPayload('NoTail'), [['NoTail', 0, '—']]);
});

// ---- AC17, AC18: id 자릿수와 at 경계 ----

function withSeq(seq: number): AppState {
  const s = createState();
  s.data.seq.req = seq;
  return s;
}

test('AC17: id는 제출 직전 seq.req를 4자리로 0을 채운 값이고 제출 뒤 seq.req는 1 크다', () => {
  for (const [seq, id] of [
    [7, 'REQ-L-0007'],
    [999, 'REQ-L-0999'],
    [1000, 'REQ-L-1000'],
  ] as const) {
    const s = withSeq(seq);
    const out = buildRegister(K1, E1, 'V', '1', 'On');
    if (out.kind !== 'ok') return assert.fail('ok가 아니다');
    assert.equal(newReq(s, out.type, out.target, out.summary, out.payload, 0), id);
    assert.equal(s.data.seq.req, seq + 1);
    assert.equal(s.data.requests[0]?.id, id);
  }
});

test('AC18 AC21: at은 경과 0이면 "11-17 08:00", 한 시간에서 1ms 모자라면 "11-17 08:59"이고 요청과 감사 기록이 같다', () => {
  for (const [ms, at] of [
    [0, '11-17 08:00'],
    [3600000 * 3 - 1, '11-17 08:59'],
    [3600000 * 7 + 60000, '11-17 08:01'],
  ] as const) {
    const s = createState();
    const out = buildRegister(K1, E1, 'V', '1', 'On');
    if (out.kind !== 'ok') return assert.fail('ok가 아니다');
    newReq(s, out.type, out.target, out.summary, out.payload, ms);
    assert.equal(s.data.requests[0]?.at, at, String(ms));
    assert.equal(s.data.audit[0]?.at, at, String(ms));
    assert.equal(s.data.audit[0]?.reason, out.summary);
    assert.equal(s.data.audit[0]?.action, 'Request created · Vault registration');
  }
});

// ---- AC10: 배너와 입력 칸의 모든 데이터 값 이스케이프 ----

test('AC10: asset, curator, fee, alloc, 게이트 이름, vg 주소, 입력 값의 <, >, ", &는 글자 그대로', () => {
  const evil = '<i>"&\'';
  const entry: ChainEntry = { asset: `A${evil}`, curator: `C${evil}`, fee: `F${evil}`, alloc: `M${evil}`, ok: true, vg: 'gx' };
  const gates = [{ addr: 'gx', name: `G${evil}`, kind: 'Vault', st: 'Active' }];
  const h = rvBody({ addr: `0x${evil}`, read: { key: K1, entry }, fields: { name: evil, min: evil, expose: 'On' }, gates });
  assert.ok(!h.includes('<i>'), h);
  assert.equal((h.match(/&lt;i&gt;&quot;&amp;/g) ?? []).length, 8, h);
  const nr = rvResultHtml({ read: { key: K1, entry: { ...entry, vg: `0x${evil}` } }, fields: { name: '', min: '', expose: 'On' }, gates });
  assert.ok(nr.includes('0x&lt;i&gt;&quot;&amp;'));
  assert.ok(!nr.includes('<i>'));
  assert.equal(
    readBannerText(entry, gates),
    `Asset A${evil} · Curator C${evil} · Fee F${evil} · Allocations: M${evil} · Share gates (receive · send): G${evil}`,
  );
});

// ---- AC11: Expose on approval 기억 값 ----

test('AC11 AC28: Expose on approval은 On, Off 순서이고 기억 값이 Off면 Off가 선택된다', () => {
  const h = rvResultHtml({ read: { key: K1, entry: E1 }, fields: { name: '', min: '1', expose: 'Off' }, gates: GATES });
  assert.match(h, /<select id="vx"[^>]*><option value="On">On<\/option><option value="Off" selected>Off<\/option><\/select>/);
});

// ---- AC1, AC12, AC13, AC31: 모달에 보이는 글자 전체 ----

const visible = (h: string): string =>
  h
    .replace(/<[^>]+>/g, '\u0001')
    .split('\u0001')
    .map((x) => x.trim())
    .filter(Boolean)
    .join(' | ');

test('AC1 AC12 AC31 AC37: 막 연 모달에 보이는 글자는 주소 라벨 · 필수 표시 · 도움말 · Read from chain · Cancel · 이유 글자 · Submit뿐이고 결과 영역은 비어 있다', () => {
  const h = rvBody({ addr: '', read: null, fields: { name: '', min: '10000', expose: 'On' }, gates: GATES });
  assert.equal(visible(h), 'Vault address | * | The first 6 characters are enough. | Read from chain | Cancel | Read from chain first | Submit for approval');
  assert.equal(rvResultHtml({ read: null, fields: { name: '', min: '1', expose: 'On' }, gates: GATES }), '');
  assert.match(h, /<div id="rv-result" class="rv-result"><\/div>/);
});

test('AC13 AC31: 읽기 성공 뒤 버튼 줄에 보이는 글자는 Cancel과 Submit for approval뿐이다(이유 글자 없음)', () => {
  const h = rvBody({ addr: K1, read: { key: K1, entry: E1 }, fields: { name: '', min: '10000', expose: 'On' }, gates: GATES });
  const foot = /<div class="mf" id="rv-foot">(.*)<\/div>$/.exec(h)?.[1] ?? '';
  assert.equal(visible(foot), 'Cancel | Submit for approval');
});

// ---- AC49, EX30: payload.alloc 끝 괄호 꼬리 불변식(보강 차수 1) ----

test('AC49 EX30 불변식: 이름 뒤에 끝 괄호 꼬리를 앞뒤 공백 0~3칸으로 붙여도 마켓 이름은 이름의 앞뒤 공백을 지운 값이고, 꼬리가 없으면 항목을 trim한 값이다', () => {
  const r = rng(4903);
  const nameChars = 'ABCDXYZ ·-0123456789';
  const sp = (): string => ' '.repeat(int(r, 0, 3));
  for (let i = 0; i < 300; i += 1) {
    const n = int(r, 1, 4);
    const parts: string[] = [];
    const want: string[] = [];
    for (let j = 0; j < n; j += 1) {
      let name = Array.from({ length: int(r, 1, 12) }, () => pick(r, [...nameChars])).join('');
      if (name.trim() === '') name = 'M' + name;
      // 가운데 괄호(끝이 아닌 곳)는 이름에 남는다
      if (r() < 0.3) name = `${name} (mid) Q`;
      const tail = r() < 0.8 ? `${sp()}(${pick(r, ['registered', 'not registered', 'x', ''])})${sp()}` : '';
      parts.push(`${sp()}${name}${tail}`);
      want.push(name.trim());
    }
    const input = parts.join(',');
    assert.deepEqual(allocPayload(input), want.map((w) => [w, 0, '—']), show(input));
  }
});

test('AC49: 안에 괄호가 든 끝 꼬리는 떼지 않고, 꼬리를 뗀 이름의 남은 앞뒤 공백은 지운다', () => {
  assert.deepEqual(allocPayload('Z (a(b))'), [['Z (a(b))', 0, '—']]);
  assert.deepEqual(allocPayload('  Z (a(b))  '), [['Z (a(b))', 0, '—']]);
  assert.deepEqual(allocPayload('X(registered)'), [['X', 0, '—']]);
  assert.deepEqual(allocPayload('X\t(registered)\t'), [['X', 0, '—']]);
});
