// LST-003 검증 담당 단위 테스트. 입력 검사와 Reason 처리의 불변식(고정 씨앗 임의 입력), 승인 반영 범위 · 시점, 반려 뒤 표시를 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { AppState, RoleKey } from '../web/lib/state.ts';
import { createState } from '../web/lib/state.ts';
import type { CaForm } from '../web/lib/collateral.ts';
import { CA_TEXT, affectedCount, checkAdd, isBlankReason, removeSummary, submitAdd, submitRemove } from '../web/lib/collateral.ts';
import { settingsHtml } from '../web/views/settings.ts';
import { approveRequest, rejectRequest, typeInfo } from '../web/lib/review.ts';

const NOW = Date.parse('2026-12-19T10:15:00.000Z');

function st(role: RoleKey = 'ops'): AppState {
  const s = createState();
  s.role = role;
  return s;
}

function snap(s: AppState): string {
  return JSON.stringify({ r: s.data.requests, a: s.data.audit, q: s.data.seq, c: s.data.collat, m: s.data.markets });
}

/** 고정 씨앗 난수(mulberry32). */
function rng(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let x = t;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
function pick<T>(r: () => number, xs: readonly T[]): T {
  return xs[Math.floor(r() * xs.length)] as T;
}

const TEXTS = ['', ' ', '\t', '\u3000', 'A', ' A ', 'X  Y', '  APLD ', '<b>&"\'', 'Ondo'];
const TYPES = ['', 'DAP-issued', 'External'];
const NUMS = ['', ' ', '0', '-1', '0.0001', '9', '10', '35', '35.5', ' 40 ', '45', '50', '99.99', '100', '120', '1e309', '-1e309', 'abc', 'NaN'];

/** 스펙에서 따라 나오는 기대 판정(AC28 → AC29 → AC4, AC30). */
function expected(f: CaForm): string | null {
  const t = (s: string): string => s.trim();
  const reqIssuer = f.type === 'External';
  if (t(f.a) === '' || f.type === '' || t(f.oracle) === '' || t(f.max) === '' || t(f.a1) === '' || t(f.a2) === '' || (reqIssuer && t(f.issuer) === '')) return CA_TEXT.required;
  const v = [f.max, f.a1, f.a2].map((x) => Number(x));
  if (!v.every((x) => x > 0 && x < 100)) return CA_TEXT.range;
  const [max, a1, a2] = v as [number, number, number];
  if (!(max < a1 && a1 < a2)) return CA_TEXT.order;
  return null;
}

test('AC4 AC5 AC6 AC8 AC9 AC28 AC29 AC30 AC31 AC33 불변식: 임의 입력 3000개에서 판정 · summary · payload가 스펙 규칙과 같고, 거절이면 상태가 바뀌지 않는다', () => {
  const r = rng(20261219);
  for (let i = 0; i < 3000; i += 1) {
    const f: CaForm = { a: pick(r, TEXTS), type: pick(r, TYPES), issuer: pick(r, TEXTS), oracle: pick(r, TEXTS), max: pick(r, NUMS), a1: pick(r, NUMS), a2: pick(r, NUMS) };
    const ctx = JSON.stringify(f);
    const c = checkAdd(f);
    // 같은 입력은 같은 결과
    assert.deepEqual(checkAdd({ ...f }), c, ctx);
    const exp = expected(f);
    if (exp !== null) {
      assert.deepEqual(c, { ok: false, message: exp }, ctx);
      const s = st();
      const before = snap(s);
      assert.deepEqual(submitAdd(s, f, NOW), { kind: 'invalid', message: exp }, ctx);
      assert.equal(snap(s), before, ctx);
      continue;
    }
    assert.ok(c.ok, ctx);
    const max = Number(f.max);
    const a1 = Number(f.a1);
    const a2 = Number(f.a2);
    const issuer = f.type === 'DAP-issued' ? '' : f.issuer.trim();
    assert.deepEqual(c.payload, { a: f.a.trim(), type: f.type, issuer, oracle: f.oracle.trim(), max, a1, a2 }, ctx);
    assert.deepEqual(Object.keys(c.payload).sort(), ['a', 'a1', 'a2', 'issuer', 'max', 'oracle', 'type'], ctx);
    assert.equal(c.target, f.a.trim(), ctx);
    assert.equal(c.summary, `Add ${f.a.trim()} · ${f.type} · ${max}/${a1}/${a2}`, ctx);
    const s = st();
    const n = s.data.seq.req;
    const len = s.data.requests.length;
    const au = s.data.audit.length;
    const res = submitAdd(s, f, NOW);
    assert.equal(res.kind, 'created', ctx);
    assert.equal(s.data.requests.length, len + 1, ctx);
    assert.equal(s.data.audit.length, au + 1, ctx);
    assert.equal(s.data.seq.req, n + 1, ctx);
    assert.equal(s.data.requests[0]?.id, `REQ-L-${String(n).padStart(4, '0')}`, ctx);
    assert.equal(s.data.requests[0]?.type, 'collat_add', ctx);
  }
});

test('AC28 AC29 AC30 EX21 EX23 EX24: 고정 입력(경계값)', () => {
  const base: CaForm = { a: 'APLD', type: 'External', issuer: 'Ondo', oracle: 'O', max: '35', a1: '40', a2: '45' };
  const f = (o: Partial<CaForm>): CaForm => ({ ...base, ...o });
  assert.deepEqual(checkAdd(f({ max: '0.0001' })).ok, true);
  assert.deepEqual(checkAdd(f({ a2: '99.99' })).ok, true);
  assert.deepEqual(checkAdd(f({ a2: '1e309' })), { ok: false, message: CA_TEXT.range });
  assert.deepEqual(checkAdd(f({ max: '-1e309' })), { ok: false, message: CA_TEXT.range });
  assert.deepEqual(checkAdd(f({ a1: 'NaN' })), { ok: false, message: CA_TEXT.range });
  // 범위 밖이면서 순서도 어긋남: 범위가 먼저
  assert.deepEqual(checkAdd(f({ max: '-1', a1: '-2' })), { ok: false, message: CA_TEXT.range });
  // 필수 칸 + 범위 + 순서: 필수 칸이 먼저
  assert.deepEqual(checkAdd(f({ oracle: '\u3000', max: '120', a1: '5' })), { ok: false, message: CA_TEXT.required });
  // 선택 없음에서 Issuer가 비어도 Issuer type 때문에만 걸린다(DAP-issued 아닌 선택 없음에서도 Issuer는 필수가 아님)
  assert.deepEqual(checkAdd(f({ type: '', issuer: '' })), { ok: false, message: CA_TEXT.required });
  // 같은 값(Alert 1 = Alert 2)
  assert.deepEqual(checkAdd(f({ a1: '45' })), { ok: false, message: CA_TEXT.order });
});

const RCH = [' ', '\n', '\t', '\u3000', 'a', 'b', 'Z'];

test('AC16 AC18 불변식: 임의 Reason 3000개에서 공백뿐 판정과 summary가 스펙 규칙과 같다', () => {
  const r = rng(77);
  for (let i = 0; i < 3000; i += 1) {
    const len = Math.floor(r() * 8);
    let raw = '';
    for (let k = 0; k < len; k += 1) raw += pick(r, RCH);
    const ctx = JSON.stringify(raw);
    assert.equal(isBlankReason(raw), raw.trim() === '', ctx);
    const s = st();
    const before = snap(s);
    const res = submitRemove(s, 'BUIDL', raw, NOW);
    if (raw.trim() === '') {
      assert.deepEqual(res, { kind: 'invalid', message: 'Enter a reason' }, ctx);
      assert.equal(snap(s), before, ctx);
      continue;
    }
    const want = `Remove BUIDL · ${raw.replace(/\n/g, ' ').trim()}`;
    assert.equal(removeSummary('BUIDL', raw), want, ctx);
    assert.equal(s.data.requests[0]?.summary, want, ctx);
    assert.ok(!want.includes('\n'), ctx);
    // 줄바꿈 하나마다 공백 하나: 가운데 부분의 길이는 바꾸기 전 가운데 부분과 같다
    const body = want.slice('Remove BUIDL · '.length);
    assert.equal(body, body.trim(), ctx);
    assert.deepEqual(s.data.requests[0]?.payload, { a: 'BUIDL' }, ctx);
  }
});

test('AC7: seq.req 1 · 999 · 9999는 네 자리로 채운다', () => {
  for (const [n, id] of [
    [1, 'REQ-L-0001'],
    [999, 'REQ-L-0999'],
    [9999, 'REQ-L-9999'],
    [123456, 'REQ-L-123456'],
  ] as const) {
    const s = st();
    s.data.seq.req = n;
    assert.deepEqual(submitRemove(s, 'BUIDL', 'r', NOW), { kind: 'created', id }, String(n));
    assert.equal(s.data.seq.req, n + 1);
  }
});

test('AC6 AC17: at은 now() 형식 "MM-DD HH:MM", status는 In Review', () => {
  const s = st();
  submitAdd(s, { a: 'APLD', type: 'External', issuer: 'Ondo', oracle: 'O', max: '35', a1: '40', a2: '45' }, NOW);
  submitRemove(s, 'BUIDL', 'r', NOW);
  for (const q of s.data.requests.slice(0, 2)) {
    assert.match(q.at, /^\d{2}-\d{2} \d{2}:\d{2}$/);
    assert.equal(q.status, 'In Review');
  }
});

function approve(s: AppState, id: string, role: RoleKey = 'co'): ReturnType<typeof approveRequest> {
  const prev = s.role;
  s.role = role;
  const r = s.data.requests.find((x) => x.id === id);
  assert.ok(r);
  const res = approveRequest(s, id, typeInfo(r.type).checks.map(() => true), NOW);
  s.role = prev;
  return res;
}

test('AC22 AC23 EX7: ACRED 제거 승인은 Active 마켓 4개만 막고, Unregistered ACRED 마켓과 다른 담보 마켓 · 모든 포지션은 그대로', () => {
  const s = st();
  submitRemove(s, 'ACRED', 'Program closed', NOW);
  const before = new Map(s.data.markets.map((m) => [m.id, JSON.stringify(m)]));
  const pos = JSON.stringify(s.data.positions);
  assert.deepEqual(approve(s, 'REQ-L-0013'), { kind: 'ok' });
  const changed = s.data.markets.filter((m) => JSON.stringify(m) !== before.get(m.id)).map((m) => m.id).sort();
  const expectBlocked = ['MKT-0309A', 'MKT-1031', 'MKT-1120', 'MKT-1209'];
  for (const id of expectBlocked) assert.equal(s.data.markets.find((m) => m.id === id)?.blocked, true, id);
  // 바뀐 마켓은 원래 막히지 않았던 ACRED Active 마켓뿐이고, 바뀐 필드는 blocked뿐이다
  for (const id of changed) {
    assert.ok(expectBlocked.includes(id), id);
    const was = JSON.parse(before.get(id) ?? '{}') as Record<string, unknown>;
    const now = s.data.markets.find((m) => m.id === id) as unknown as Record<string, unknown>;
    assert.deepEqual({ ...now, blocked: was['blocked'] }, was, id);
  }
  for (const id of ['MKT-0909', 'MKT-0612']) assert.equal(JSON.stringify(s.data.markets.find((m) => m.id === id)), before.get(id), id);
  assert.equal(JSON.stringify(s.data.positions), pos);
});

test('AC22 AC14: 막는 마켓은 승인 반영 때 다시 고른다(모달을 열 때 센 n과 달라도 된다), payload는 {a}', () => {
  const s = st();
  assert.equal(affectedCount(s.data.markets, 'ACRED'), 4);
  submitRemove(s, 'ACRED', 'r', NOW);
  assert.deepEqual(s.data.requests[0]?.payload, { a: 'ACRED' });
  // 요청 뒤 승인 전에 Unregistered였던 MKT-0909가 Active가 되고, Active였던 MKT-1120이 Unregistered가 된다
  const m0909 = s.data.markets.find((m) => m.id === 'MKT-0909');
  const m1120 = s.data.markets.find((m) => m.id === 'MKT-1120');
  assert.ok(m0909 && m1120);
  m0909.status = 'Active';
  m1120.status = 'Unregistered';
  const b1120 = m1120.blocked;
  assert.deepEqual(approve(s, 'REQ-L-0013'), { kind: 'ok' });
  assert.equal(m0909.blocked, true);
  assert.equal(m1120.blocked, b1120);
});

test('AC26 EX14: 제거 승인의 변경 이력 행(at · by · ap · item · from)', () => {
  const s = st();
  submitRemove(s, 'BUIDL', 'Issuer terms ended', NOW);
  approve(s, 'REQ-L-0013');
  const h = s.data.setHist[0];
  assert.deepEqual(
    { id: h?.id, item: h?.item, chg: h?.chg, by: h?.by, ap: h?.ap, from: h?.from },
    { id: 'REQ-L-0013', item: 'Approved collateral', chg: 'Remove BUIDL · Issuer terms ended', by: 'Ops Lee', ap: 'Dana Park', from: 'Max Borrow: takes after approval · Grade and alerts: after customer notice' },
  );
  assert.match(h?.at ?? '', /^\d{2}-\d{2} \d{2}:\d{2}$/);
  assert.equal(s.data.setHist.length, 4);
});

/** 승인 담보 표의 행(Collateral, Status, [Remove] 유무). */
function rows(s: AppState): Array<[string, string, boolean]> {
  const h = settingsHtml(s.data);
  const sec = /<section class="card lst-card lst-collat">([\s\S]*?)<\/section>/.exec(h)?.[1] ?? '';
  const body = /<tbody>([\s\S]*?)<\/tbody>/.exec(sec)?.[1] ?? '';
  const text = (x: string): string => x.replace(/<[^>]*>/g, '');
  return Array.from(body.matchAll(/<tr>([\s\S]*?)<\/tr>/g)).map((m) => {
    const tds = Array.from((m[1] as string).matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)).map((x) => x[1] as string);
    return [text(tds[0] ?? ''), text(tds[6] ?? ''), /data-action="lst-remove-collateral"/.test(tds[7] ?? '')];
  });
}

test('AC48 AC24: 같은 이름 원소가 여럿일 때 제거 요청을 반려하면 각 행이 자기 status로 돌아가고 Approved 행에 [Remove]가 있다', () => {
  const s = st();
  submitAdd(s, { a: 'ACRED', type: 'DAP-issued', issuer: '', oracle: 'Chainlink NAV', max: '40', a1: '45', a2: '50' }, NOW);
  approve(s, 'REQ-L-0013');
  (s.data.collat[0] as { status: string }).status = 'Removed';
  submitRemove(s, 'ACRED', 'Duplicate', NOW);
  let r = rows(s);
  assert.deepEqual([r[0], r[3]], [
    ['ACRED', 'Removal pending', false],
    ['ACRED', 'Removal pending', false],
  ]);
  const before = JSON.stringify({ c: s.data.collat, m: s.data.markets });
  s.role = 'co';
  assert.equal(rejectRequest(s, 'REQ-L-0014', 'Duplicate entry kept', NOW).kind, 'ok');
  assert.equal(JSON.stringify({ c: s.data.collat, m: s.data.markets }), before);
  r = rows(s);
  assert.deepEqual([r[0], r[3]], [
    ['ACRED', 'Removed', false],
    ['ACRED', 'Approved', true],
  ]);
});

test('AC49 R14: 같은 이름 원소가 셋이면 제거 승인은 첫 원소만 Removed로 바꾼다', () => {
  const s = st();
  const add = (): void => {
    submitAdd(s, { a: 'BUIDL', type: 'External', issuer: 'I', oracle: 'O', max: '30', a1: '40', a2: '50' }, NOW);
    assert.deepEqual(approve(s, s.data.requests[0]?.id ?? ''), { kind: 'ok' });
  };
  add();
  add();
  assert.deepEqual(
    s.data.collat.filter((c) => c.a === 'BUIDL').map((c) => c.status),
    ['Approved', 'Approved', 'Approved'],
  );
  submitRemove(s, 'BUIDL', 'r', NOW);
  assert.deepEqual(approve(s, s.data.requests[0]?.id ?? ''), { kind: 'ok' });
  assert.deepEqual(
    s.data.collat.filter((c) => c.a === 'BUIDL').map((c) => c.status),
    ['Removed', 'Approved', 'Approved'],
  );
  assert.equal(s.data.collat[1]?.status, 'Removed');
});

test('AC27: Removed 행이라도 이름이 같은 검토 중 제거 요청이 있으면 Removal pending, [Remove] 없음', () => {
  const s = st();
  (s.data.collat[2] as { status: string }).status = 'Removed';
  assert.deepEqual(rows(s)[2], ['tAAPL', 'Removed', false]);
  submitRemove(s, 'tAAPL', 'r', NOW);
  assert.deepEqual(rows(s)[2], ['tAAPL', 'Removal pending', false]);
});
