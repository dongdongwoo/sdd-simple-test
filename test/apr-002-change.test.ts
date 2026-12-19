// APR-002 스펙 변경(Q26~Q36 답 반영) 단위 테스트. 새로 정해진 AC14 · AC37 · AC54 · AC57 · AC58~AC61과 5.3 함수 형식을 검사한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { RT } from '../web/data/sample.ts';
import type { AppState, Data, RoleKey } from '../web/lib/state.ts';
import { createState } from '../web/lib/state.ts';
import type { ReviewData, RvRequest } from '../web/lib/review.ts';
import { STALE_TOAST, approveRequest, checksOf, detailTable, rejectRequest, targetStale } from '../web/lib/review.ts';
import { newReq } from '../web/lib/requests.ts';
import { reviewHtml } from '../web/views/review.ts';

const NOW = 3600000 * 5;

function st(role: RoleKey = 'appr'): AppState {
  const s = createState();
  s.role = role;
  return s;
}

function rd(s: AppState): ReviewData & Pick<Data, 'audit' | 'seq'> {
  return s.data;
}

function addReq(s: AppState, r: Partial<RvRequest> & { type: string; payload: Record<string, unknown> }): RvRequest {
  const req: RvRequest = { id: r.id ?? 'REQ-L-0100', type: r.type, target: r.target ?? 'T', summary: r.summary ?? 'S', payload: r.payload, by: r.by ?? 'ops', at: r.at ?? '11-17 09:00', status: r.status ?? 'In Review' };
  rd(s).requests.unshift(req);
  return req;
}

function all(type: string): boolean[] {
  return RT[type as keyof typeof RT].checks.map(() => true);
}

function html(s: AppState, id: string): string {
  const r = rd(s).requests.find((x) => x.id === id);
  if (!r) throw new Error(id);
  return reviewHtml({ req: r, role: s.role, checks: checksOf({}, r), data: rd(s) });
}

const snapshot = (s: AppState): string => JSON.stringify(s.data);
const bodyRows = (h: string): string[] => [...h.matchAll(/<tbody>(.*?)<\/tbody>/g)].flatMap((m) => [...(m[1] ?? '').matchAll(/<tr[^>]*>.*?<\/tr>/g)].map((x) => x[0]));

// ---- AC14 · AC54 · AC57: 원래 값을 !==로 비교한다(Q36) ----

test('AC14 Q36: glv 표시가 같아도 원래 값이 다르면 강조와 "Changed" 배지를 둔다', () => {
  const s = st('appr');
  addReq(s, { type: 'settings', payload: { kind: 'fees', g: { fee: 0.501, lenderFee: 0 } } });
  const d = detailTable(rd(s).requests[0]!, rd(s));
  assert.deepEqual(d?.rows.map((r) => [r.cells[1], r.cells[2], r.changed]), [
    ['0.50%', '0.50%', true],
    ['0.00%', '0.00%', false],
  ]);
  const rows = bodyRows(html(s, 'REQ-L-0100'));
  assert.equal(rows.length, 2);
  assert.match(rows[0]!, /^<tr class="hl-warn">/);
  assert.match(rows[0]!, /Changed/);
  assert.doesNotMatch(rows[1]!, /hl-warn|Changed/);
});

test('AC54 AC57 Q36: 표시가 같아도 원래 값이 다르면 "이미 같다"로 보지 않아 막지 않고 반영한다', () => {
  const s = st('appr');
  addReq(s, { type: 'settings', target: 'Fees', payload: { kind: 'fees', g: { fee: 0.501 } } });
  assert.equal(targetStale(rd(s).requests[0]!, rd(s)), false);
  assert.deepEqual(approveRequest(s, 'REQ-L-0100', all('settings'), NOW), { kind: 'ok' });
  assert.equal(rd(s).globals.fee, 0.501);
  assert.equal(rd(s).requests[0]!.status, 'Approved');
});

test('AC57 Q36: 일부 키는 표시만 같고 원래 값이 다르면(일부만 같은 경우) 반영한다', () => {
  const s = st('appr');
  addReq(s, { type: 'settings', target: 'Fees', payload: { kind: 'fees', g: { fee: 0.504, lenderFee: 0 } } });
  assert.deepEqual(approveRequest(s, 'REQ-L-0100', all('settings'), NOW), { kind: 'ok' });
  assert.deepEqual([rd(s).globals.fee, rd(s).globals.lenderFee], [0.504, 0]);
});

test('AC54 Q34: payload.g가 빈 객체인 fees · mins 요청은 stale이고 아무것도 바뀌지 않는다', () => {
  for (const kind of ['fees', 'mins']) {
    const s = st('appr');
    addReq(s, { type: 'settings', payload: { kind, g: {} } });
    const before = snapshot(s);
    assert.deepEqual(approveRequest(s, 'REQ-L-0100', all('settings'), NOW), { kind: 'stale' }, kind);
    assert.equal(snapshot(s), before, kind);
  }
  assert.equal(STALE_TOAST, 'Changed by another action. Try again.');
});

// ---- AC37: 같은 addr · 게이트 행이 여럿이면 아직 Removed가 아닌 첫 행(Q33) ----

test('AC37 Q33: 같은 addr · 게이트 행이 여럿이면 아직 Removed가 아닌 첫 행만 Removed로 바꾼다', () => {
  const s = st('co');
  const addr = '0xdup…0001';
  const base = { n: 'Dup', addr, added: '2026-11-01', n30: 0, last: '—' };
  rd(s).liqs.push({ ...base, st: 'Removed' }, { ...base, st: 'Member' }, { ...base, st: 'Member' });
  const n = rd(s).liqs.length;
  addReq(s, { type: 'liq_remove', payload: { addr } });
  assert.deepEqual(approveRequest(s, 'REQ-L-0100', all('liq_remove'), NOW), { kind: 'ok' });
  assert.deepEqual(rd(s).liqs.slice(n - 3).map((l) => l.st), ['Removed', 'Removed', 'Member']);
});

test('AC37 AC46 Q33: 맞는 행이 모두 이미 Removed면 대상 없음으로 막는다', () => {
  const s = st('co');
  const addr = '0xdup…0002';
  const base = { n: 'Dup', addr, added: '2026-11-01', n30: 0, last: '—' };
  rd(s).liqs.push({ ...base, st: 'Removed' }, { ...base, st: 'Removed' });
  addReq(s, { type: 'liq_remove', payload: { addr } });
  const before = snapshot(s);
  assert.deepEqual(approveRequest(s, 'REQ-L-0100', all('liq_remove'), NOW), { kind: 'stale' });
  assert.equal(snapshot(s), before);
});

// ---- AC58: settings 승인은 알림 토스트를 띄우지 않고, 이전 값은 반영 직전 값(Q27) ----

test('AC58 Q27: approveRequest는 알림 문구를 돌려주지 않는다(토스트는 AC22 하나)', () => {
  const s = st('appr');
  const res = approveRequest(s, 'REQ-L-0012', [true, true, true], NOW);
  assert.deepEqual(res, { kind: 'ok' });
  assert.equal(rd(s).positions.find((p) => p.id === 'POS-0084')!.notice?.t, 'Alert 2');
});

test('AC58 Q27: 재판정의 이전 값은 반영 직전 값이라 이미 보낸 알림 단계는 다시 알리지 않는다', () => {
  const s = st('appr');
  approveRequest(s, 'REQ-L-0012', [true, true, true], NOW);
  const evLen = rd(s).posEvents['POS-0084']!.length;
  addReq(s, { type: 'settings', target: 'ACRED LTV steps', payload: { kind: 'collat', a: 'ACRED', max: 40, a1: 45, a2: 49 } });
  assert.deepEqual(approveRequest(s, 'REQ-L-0100', all('settings'), NOW), { kind: 'ok' });
  const ev = rd(s).posEvents['POS-0084']!;
  assert.equal(ev.filter((e) => e[2] === '2nd alert sent · Alert 2 (email)').length, 1);
  assert.equal(ev.length, evLen);
});

// ---- AC59: 상세 표 대상이 없으면 세 값만(Q28) ----

test('AC59 Q28: settings collat 담보나 mkt_register 마켓이 없으면 상세 표 없이 세 값만, 승인은 stale', () => {
  for (const [type, payload, role] of [
    ['settings', { kind: 'collat', a: 'NOPE', max: 40, a1: 45, a2: 50 }, 'appr'],
    ['mkt_register', { id: 'MKT-NONE' }, 'appr'],
  ] as const) {
    const s = st(role);
    addReq(s, { type, payload: { ...payload } });
    assert.equal(detailTable(rd(s).requests[0]!, rd(s)), null, type);
    const h = html(s, 'REQ-L-0100');
    const card = /<section class="card rv-request">(.*?)<\/section>/.exec(h)?.[1] ?? '';
    assert.doesNotMatch(card, /<table/, type);
    assert.equal([...card.matchAll(/class="kv-row"/g)].length, 3, type);
    const before = snapshot(s);
    assert.deepEqual(approveRequest(s, 'REQ-L-0100', all(type), NOW), { kind: 'stale' }, type);
    assert.equal(snapshot(s), before, type);
  }
});

// ---- AC60: 2열 표는 강조 없이 일반 글꼴, 3열 표는 마지막 칸만 굵게(Q29) ----

test('AC60 Q29: 2열 상세 표의 행은 강조하지 않고 값 칸은 일반 글꼴이다', () => {
  for (const [type, payload, role] of [
    ['lp_register', { inv: 'INV-L009', name: 'N', kyb: 'Completed · 11-01', wallet: '0x1', show: 'N' }, 'co'],
    ['gate_register', { kind: 'Enter', name: 'G', addr: '0x2' }, 'co'],
    ['mkt_register', { id: 'MKT-0309B' }, 'appr'],
  ] as const) {
    const s = st(role);
    addReq(s, { type, payload: { ...payload } });
    const d = detailTable(rd(s).requests[0]!, rd(s));
    assert.equal(d?.cols.length, 2, type);
    assert.ok(d!.rows.every((r) => !r.changed), type);
    const rows = bodyRows(html(s, 'REQ-L-0100'));
    assert.ok(rows.length > 0, type);
    for (const r of rows) {
      assert.doesNotMatch(r, /hl-warn|class="b"|Changed/, type);
    }
  }
});

test('AC60 Q29: 3열 표(AC13, AC14)는 마지막 칸(Requested)만 굵게 보인다', () => {
  const s = st('appr');
  addReq(s, { type: 'settings', payload: { kind: 'mins', g: { minLend: 10000, minBorrow: 2000 } } });
  for (const h of [html(s, 'REQ-L-0012'), html(s, 'REQ-L-0100')]) {
    const rows = bodyRows(h);
    assert.ok(rows.length > 0);
    for (const r of rows) {
      const tds = [...r.matchAll(/<td([^>]*)>/g)].map((m) => m[1]);
      assert.deepEqual(tds, ['', '', ' class="b"']);
    }
  }
});

// ---- AC61: 반려 시 조건 재확인이 사유 길이보다 먼저(Q31) ----

test('AC61 Q31: 조건이 깨졌고 사유도 10자 미만이면 stale(short가 아님)이고 아무것도 바뀌지 않는다', () => {
  for (const setup of [
    (s: AppState) => (rd(s).requests.find((r) => r.id === 'REQ-L-0012')!.status = 'Approved'),
    (s: AppState) => (rd(s).requests.find((r) => r.id === 'REQ-L-0012')!.by = 'appr'),
    (s: AppState) => (s.role = 'co'),
  ]) {
    const s = st('appr');
    setup(s);
    const before = snapshot(s);
    assert.deepEqual(rejectRequest(s, 'REQ-L-0012', 'short', NOW), { kind: 'stale' });
    assert.equal(snapshot(s), before);
  }
});

// ---- 5.3: newReq(lib) 형식(Q26) ----

test('5.3 Q26: lib newReq(state, type, target, summary, payload, nowMs)는 요청 · 감사 기록만 남기고 id를 돌려준다', () => {
  const s = st('ops');
  const id = newReq(s, 'toggle_on', 'MKT-0309B', 'Unblock', { kind: 'mblk', id: 'MKT-0309B' }, NOW);
  assert.equal(id, 'REQ-L-0013');
  assert.equal(rd(s).requests[0]!.id, id);
  assert.equal(rd(s).audit[0]!.action, `Request created · ${RT.toggle_on.label}`);
});
