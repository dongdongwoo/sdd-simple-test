// EARN-004 검증 담당 단위 테스트. 불변식(임의 입력, 씨앗 고정)과 개발 테스트가 비워 둔 경계를 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE } from '../web/data/sample.ts';
import type { Depositor, DepositorFilter, VaultRequest } from '../web/lib/vault.ts';
import { accruedYield, defaultDepositorFilter, filterDepositors, parseMinDeposit, pendingFor } from '../web/lib/vault.ts';
import type { ApprovalRequest } from '../web/lib/requests.ts';
import { createRequest } from '../web/lib/requests.ts';
import { vaultEditBody, vaultHtml } from '../web/views/vault.ts';
import type { VaultViewInput } from '../web/views/vault.ts';

/** 씨앗을 고정한 난수(mulberry32). */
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

// ---- AC21 AC22 AC23 AC26: 필터 불변식 ----

const WORDS = ['Investor', 'investor', 'INV', 'Alpha', 'beta', 'Ünï', 'a b', '0176', '  '];
function randDepositor(r: () => number, i: number): Depositor {
  return {
    inv: `INV-${String(int(r, 0, 9999)).padStart(4, '0')}`,
    name: `${pick(r, WORDS)} ${pick(r, WORDS)}${i}`,
    hold: r() < 0.4,
    shares: '1.00',
    prin: 100,
    cur: 100,
    since: '2026-01-01',
    act: 'x',
  };
}
function randQuery(r: () => number, list: readonly Depositor[]): string {
  const k = r();
  if (k < 0.15) return '';
  if (k < 0.25) return '   ';
  const src = list.length > 0 && r() < 0.7 ? pick(r, list) : null;
  if (!src) return pick(r, ['zzz', 'inv', 'INVESTOR', 'a b', '0']);
  const s = src.inv + src.name;
  const a = int(r, 0, s.length - 1);
  const b = int(r, a + 1, s.length);
  const sub = s.slice(a, b);
  return (r() < 0.3 ? '  ' : '') + (r() < 0.5 ? sub.toUpperCase() : sub) + (r() < 0.3 ? ' ' : '');
}

test('AC21 AC22 AC23 AC26 불변식: 필터 결과는 원래 목록의 순서를 지킨 부분집합이고, 두 조건의 결과는 각 조건 결과의 교집합이다', () => {
  const r = rng(4004);
  for (let n = 0; n < 400; n += 1) {
    const list = Array.from({ length: int(r, 0, 12) }, (_, i) => randDepositor(r, i));
    const q = randQuery(r, list);
    const hold = pick(r, ['All', 'Hold only']);
    const ctx = JSON.stringify({ list: list.map((d) => [d.inv, d.name, d.hold]), q, hold });
    const both = filterDepositors(list, { q, hold });
    const onlyQ = filterDepositors(list, { q, hold: 'All' });
    const onlyH = filterDepositors(list, { q: '', hold });
    // 부분집합이고 데이터 순서(AC26)
    const idx = both.map((d) => list.indexOf(d));
    assert.ok(idx.every((x) => x >= 0), ctx);
    assert.deepEqual(idx, [...idx].sort((a, b) => a - b), ctx);
    // AND(AC23)
    assert.deepEqual(both, onlyQ.filter((d) => onlyH.includes(d)), ctx);
    // Hold only면 hold가 참인 것만, All이면 모두(AC22)
    assert.deepEqual(onlyH, hold === 'Hold only' ? list.filter((d) => d.hold) : list, ctx);
    // 검색(AC21): 앞뒤 공백을 지운 값이 inv+name에 대소문자 구분 없이 포함
    const t = q.trim().toLowerCase();
    assert.deepEqual(onlyQ, list.filter((d) => t === '' || (d.inv + d.name).toLowerCase().includes(t)), ctx);
    // 대소문자와 앞뒤 공백은 결과를 바꾸지 않는다
    assert.deepEqual(filterDepositors(list, { q: `  ${q.toUpperCase()}  `, hold }), filterDepositors(list, { q: q.toLowerCase(), hold }), ctx);
    // 같은 입력은 같은 결과
    assert.deepEqual(filterDepositors(list, { q, hold }), both, ctx);
  }
});

// ---- AC20 AC25 AC26 AC47: 화면 불변식 ----

function viewInput(list: Depositor[], f: DepositorFilter): VaultViewInput {
  const d = structuredClone(SAMPLE);
  return { id: 'VLT-001', vaults: d.vaults, depositors: { 'VLT-001': list }, gates: d.gates, requests: d.requests, tab: 'Depositors', filter: f };
}

test('AC20 AC25 AC26 AC47 불변식: 제목 건수는 표의 행 수와 같고, 요약(Depositors=dapN, On hold)은 필터와 관계없다', () => {
  const r = rng(2025);
  for (let n = 0; n < 200; n += 1) {
    const list = Array.from({ length: int(r, 0, 8) }, (_, i) => randDepositor(r, i));
    const f: DepositorFilter = { q: randQuery(r, list), hold: pick(r, ['All', 'Hold only']) };
    const html = vaultHtml(viewInput(list, f));
    const ctx = JSON.stringify({ list: list.map((d) => [d.inv, d.name, d.hold]), f });
    const shown = filterDepositors(list, f).length;
    assert.match(html, new RegExp(`<h2>Depositors · ${shown}</h2>`), ctx);
    const body = /<tbody>(.*?)<\/tbody>/.exec(html)?.[1] ?? '';
    if (shown === 0) assert.match(body, /^<tr><td colspan="8" class="empty">No results<\/td><\/tr>$/, ctx);
    else assert.equal((body.match(/<tr>/g) ?? []).length, shown, ctx);
    const stats = Array.from(html.matchAll(/<div class="stat"><div class="l">([^<]*)<\/div><div class="v">([^<]*)<\/div><\/div>/g), (m) => `${m[1]}=${m[2]}`);
    assert.deepEqual(stats, ['Depositors=142', `On hold=${list.filter((d) => d.hold).length}`], ctx);
  }
});

// ---- AC27 AC37 AC55: Accrued yield 정답 대조 ----

/** 천분의 1 단위 정수 차 d를 소수 2자리로, 절반은 0에서 먼 쪽으로 반올림한 센트 값(AC27). */
function centsOf(d: bigint): bigint {
  const a = d < 0n ? -d : d;
  const c = (a + 5n) / 10n;
  return d < 0n ? -c : c;
}
function group(s: string): string {
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
function expectedYield(curMilli: bigint, prinMilli: bigint): { text: string; tone: string } {
  const c = centsOf(curMilli - prinMilli);
  if (c === 0n) return { text: '0.00', tone: 'neu' };
  const a = c < 0n ? -c : c;
  const body = `${group((a / 100n).toString())}.${(a % 100n).toString().padStart(2, '0')}`;
  return c > 0n ? { text: `+${body}`, tone: 'ok' } : { text: `-${body}`, tone: 'bad' };
}
const milliToNumber = (m: bigint): number => Number(m) / 1000;

test('AC27 AC37 AC55 정답 대조: 소수 3자리 cur, prin의 정확한 차를 한 번 반올림(절반은 0에서 먼 쪽), 부호와 색', () => {
  const r = rng(9999);
  for (let n = 0; n < 2000; n += 1) {
    const prin = BigInt(int(r, 0, 300_000_000));
    // 차를 작은 값(반올림 경계 근처)과 큰 값에 고루 둔다
    const diff = r() < 0.5 ? BigInt(int(r, -30, 30)) : BigInt(int(r, -50_000_000, 50_000_000));
    const cur = prin + diff;
    if (cur < 0n) continue;
    const c = milliToNumber(cur);
    const p = milliToNumber(prin);
    // Number로 바꾼 값이 소수 3자리 그대로인지 확인(아니면 다른 입력이다)
    if (String(c) !== String(Number(c.toFixed(3))) || String(p) !== String(Number(p.toFixed(3)))) continue;
    assert.deepEqual(accruedYield(c, p), expectedYield(cur, prin), JSON.stringify({ cur: c, prin: p }));
  }
});

test('AC27 AC55 불변식: cur와 prin을 바꾸면 글자의 부호만 바뀌고 색은 ok와 bad가 맞바뀐다(0은 그대로 neu)', () => {
  const r = rng(77);
  const flip: Record<string, string> = { ok: 'bad', bad: 'ok', neu: 'neu' };
  for (let n = 0; n < 1000; n += 1) {
    const a = int(r, 0, 2_000_000) / 1000;
    const b = a + (r() < 0.5 ? int(r, -20, 20) : int(r, -5_000_000, 5_000_000)) / 1000;
    if (b < 0) continue;
    const x = accruedYield(a, b);
    const y = accruedYield(b, a);
    const ctx = JSON.stringify({ a, b, x, y });
    assert.equal(y.tone, flip[x.tone], ctx);
    if (x.tone === 'neu') assert.equal(y.text, '0.00', ctx);
    else assert.equal(y.text.slice(1), x.text.slice(1), ctx);
  }
});

test('AC27 AC55 EX35 EX38 EX40 고정 입력: 반올림 경계', () => {
  const cases: Array<[number, number, string, string]> = [
    [10000.005, 10000, '+0.01', 'ok'],
    [10000.0049, 10000, '0.00', 'neu'],
    [9999.9951, 10000, '0.00', 'neu'],
    [9999.995, 10000, '-0.01', 'bad'],
    [0.1, 0.3, '-0.20', 'bad'],
    [0.3, 0.1, '+0.20', 'ok'],
    [1234567.895, 0, '+1,234,567.90', 'ok'],
    [0, 1234567.895, '-1,234,567.90', 'bad'],
  ];
  for (const [cur, prin, text, tone] of cases) assert.deepEqual(accruedYield(cur, prin), { text, tone }, `${cur} - ${prin}`);
});

// ---- AC31 AC32: Min Deposit 형식 불변식 ----

function digits(r: () => number, n: number): string {
  return Array.from({ length: n }, () => String(int(r, 0, 9))).join('');
}

test('AC31 AC32 불변식: 정수부(0으로 시작하지 않음, 또는 "0")와 소수 1~6자리 형식의 양수는 통과하고 summary 글자는 입력에 천 단위 구분만 더한 것이다', () => {
  const r = rng(31);
  const spaces = ['', ' ', '  ', '\t', '  '];
  for (let n = 0; n < 1500; n += 1) {
    const intPart = r() < 0.2 ? '0' : String(int(r, 1, 9)) + digits(r, int(r, 0, 8));
    const frac = r() < 0.4 ? '' : digits(r, int(r, 1, 6));
    const core = frac ? `${intPart}.${frac}` : intPart;
    const raw = pick(r, spaces) + core + pick(r, spaces);
    const got = parseMinDeposit(raw);
    const ctx = JSON.stringify(raw);
    if (Number(core) > 0) {
      assert.ok(got, ctx);
      assert.equal(got.value, Number(core), ctx);
      // 유효숫자 15자리 이하라 Number가 입력을 그대로 나타낸다
      assert.equal(got.text, frac ? `${group(intPart)}.${frac}` : group(intPart), ctx);
    } else assert.equal(got, null, ctx);
  }
});

test('AC31 불변식: 형식에서 벗어난 값(0으로 시작하는 여러 자리 정수부, 소수 7자리 이상, 부호, 지수, 쉼표, 빈 소수부)은 모두 거절', () => {
  const r = rng(131);
  for (let n = 0; n < 1000; n += 1) {
    const base = String(int(r, 1, 9)) + digits(r, int(r, 0, 5));
    const kind = int(r, 0, 6);
    const bad = [
      `0${base}`,
      `${base}.${digits(r, int(r, 7, 10))}`,
      `+${base}`,
      `-${base}`,
      `${base}e${int(r, 0, 3)}`,
      `${base},000`,
      `${base}.`,
    ][kind] as string;
    assert.equal(parseMinDeposit(bad), null, JSON.stringify(bad));
  }
});

test('AC31 고정 입력: 0을 나타내는 모든 소수 자릿수는 거절, 가장 작은 양수 0.000001은 통과', () => {
  for (let k = 1; k <= 6; k += 1) assert.equal(parseMinDeposit(`0.${'0'.repeat(k)}`), null, String(k));
  assert.deepEqual(parseMinDeposit('0.000001'), { value: 0.000001, text: '0.000001' });
  assert.deepEqual(parseMinDeposit('\n 7 \n'), { value: 7, text: '7' });
});

// ---- AC9 AC10 AC11: 잠금 판정 불변식 ----

test('AC9 AC10 AC11 불변식: 잠금 대상은 이 볼트 대상 "In Review" 요청 중 목록에서 가장 앞의 것이고, 없으면 undefined', () => {
  const r = rng(910);
  for (let n = 0; n < 500; n += 1) {
    const reqs: VaultRequest[] = Array.from({ length: int(r, 0, 6) }, (_, i) => ({
      id: `R${i}`,
      target: pick(r, ['VLT-001', 'VLT-002', 'ACRED LTV steps']),
      status: pick(r, ['In Review', 'Approved', 'Rejected', 'in review']),
      summary: `s${i}`,
    }));
    const ctx = JSON.stringify(reqs);
    const exp = reqs.filter((q) => q.target === 'VLT-001' && q.status === 'In Review')[0];
    assert.equal(pendingFor(reqs, 'VLT-001'), exp, ctx);
    const d = structuredClone(SAMPLE);
    const html = vaultHtml({ id: 'VLT-001', vaults: d.vaults, depositors: d.depositors, gates: d.gates, requests: reqs, tab: 'Overview', filter: defaultDepositorFilter() });
    const banner = /<div class="banner warn">(.*?)<\/div>/.exec(html)?.[1] ?? null;
    assert.equal(banner, exp ? `Pending ${exp.id} · ${exp.summary} — edits locked until it is resolved` : null, ctx);
    assert.equal((html.match(/ disabled>/g) ?? []).length, exp ? 3 : 0, ctx);
  }
});

// ---- AC54: 경계 ----

test('AC54 부록 A: seq.req가 0이면 REQ-L-0000, 빈 requests에도 맨 앞에 넣고, 같은 target으로 부를 때마다 새 요청', () => {
  const data = { requests: [] as ApprovalRequest[], seq: { req: 0 }, today: '2026-11-17T08:00:00.000Z' };
  const s = { data, role: 'ops' };
  assert.equal(createRequest(s, { type: 'vault_change', target: 'VLT-001', summary: 'a', payload: {} }, 0), 'REQ-L-0000');
  assert.equal(createRequest(s, { type: 'vault_change', target: 'VLT-001', summary: 'a', payload: {} }, 0), 'REQ-L-0001');
  assert.deepEqual(data.requests.map((q) => q.id), ['REQ-L-0001', 'REQ-L-0000']);
  assert.equal(data.seq.req, 2);
  assert.ok(data.requests.every((q) => q.status === 'In Review' && q.by === 'ops'));
});

// ---- AC29 AC31: 미리 채운 Min Deposit은 고치지 않고 제출해도 통과한다 ----

test('AC29 AC31 불변식: 현재 min(양수, 소수 6자리 이하)을 미리 채운 em 값은 그대로 제출하면 AC31을 통과하고 값이 현재 min과 같다', () => {
  const r = rng(29);
  const fixed = [0.5, 0.000001, 0.1, 1, 10000, 20000.5, 0.25, 123.456789];
  const randoms = Array.from({ length: 500 }, () => Number(`${int(r, 0, 999999)}.${digits(r, int(r, 0, 6)) || '0'}`)).filter((x) => x > 0);
  for (const min of [...fixed, ...randoms]) {
    const value = /id="em"[^>]*value="([^"]*)"/.exec(vaultEditBody({ name: 'V', min }))?.[1] ?? '';
    const got = parseMinDeposit(value);
    assert.ok(got, `min ${min} → em "${value}"`);
    assert.equal(got.value, min, `min ${min} → em "${value}"`);
  }
});

// ---- AC10 AC11: 요청이 없으면 머리와 탭 사이에 아무것도 없다 ----

test('AC10 AC11 EX2: 잠금 요청이 없으면 머리와 탭 사이에 배너도 다른 글자도 없다', () => {
  const d = structuredClone(SAMPLE);
  for (const tab of ['Overview', 'Depositors']) {
    const html = vaultHtml({ id: 'VLT-001', vaults: d.vaults, depositors: d.depositors, gates: d.gates, requests: d.requests, tab, filter: defaultDepositorFilter() });
    const between = html.slice(html.indexOf('</header>') + '</header>'.length, html.indexOf('<div class="tabs"'));
    assert.equal(between, '', tab);
  }
});
