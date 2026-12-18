// APR-002 검증 2(보강 차수 1): Q33 · Q34 · Q36 · Q31 답으로 바뀐 AC37 · AC14 · AC54 · AC57 · AC61을 검사한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { RT } from '../web/data/sample.ts';
import type { AppState, Data, RoleKey } from '../web/lib/state.ts';
import { createState } from '../web/lib/state.ts';
import type { ReviewData, RvRequest } from '../web/lib/review.ts';
import { approveRequest, detailTable, rejectRequest, targetStale } from '../web/lib/review.ts';

const NOW = 3600000 * 5;

function st(role: RoleKey = 'appr'): AppState {
  const s = createState();
  s.role = role;
  return s;
}

function rd(s: AppState): ReviewData & Pick<Data, 'audit' | 'seq'> {
  return s.data;
}

function addReq(s: AppState, type: string, payload: Record<string, unknown>): RvRequest {
  const req: RvRequest = { id: 'REQ-L-0100', type, target: 'T', summary: 'S', payload, by: 'ops', at: '11-17 09:00', status: 'In Review' };
  rd(s).requests.unshift(req);
  return req;
}

const all = (type: string): boolean[] => RT[type as keyof typeof RT].checks.map(() => true);
const snapshot = (s: AppState): string => JSON.stringify(s.data);

/** 고정 씨앗 난수(mulberry32). */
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

// ---- AC37 (Q33): payload.gate가 있을 때도 그 게이트의 아직 Removed가 아닌 첫 행 ----

test('AC37 Q33: payload.gate가 있으면 다른 게이트 행과 이미 Removed인 행을 건너뛰고 그 게이트의 첫 Member 행만 바꾼다', () => {
  const s = st('co');
  const addr = '0xver…0037';
  const base = { n: 'Dup', addr, added: '2026-11-01', n30: 0, last: '—' };
  const n = rd(s).liqs.length;
  rd(s).liqs.push(
    { ...base, st: 'Removed', gate: 'LG-02' },
    { ...base, st: 'Member' }, // gate 없음 = LG-01
    { ...base, st: 'Member', gate: 'LG-02' },
    { ...base, st: 'Member', gate: 'LG-02' },
  );
  addReq(s, 'liq_remove', { addr, gate: 'LG-02' });
  assert.deepEqual(approveRequest(s, 'REQ-L-0100', all('liq_remove'), NOW), { kind: 'ok' });
  assert.deepEqual(rd(s).liqs.slice(n).map((l) => l.st), ['Removed', 'Member', 'Removed', 'Member']);
});

test('AC37 Q33: payload.gate가 없으면 gate 필드가 없는 행(LG-01로 봄)만 대상이고, 다른 게이트의 Member 행만 남으면 막는다', () => {
  const s = st('co');
  const addr = '0xver…0038';
  const base = { n: 'Dup', addr, added: '2026-11-01', n30: 0, last: '—' };
  rd(s).liqs.push({ ...base, st: 'Removed' }, { ...base, st: 'Member', gate: 'LG-02' });
  addReq(s, 'liq_remove', { addr });
  const before = snapshot(s);
  assert.deepEqual(approveRequest(s, 'REQ-L-0100', all('liq_remove'), NOW), { kind: 'stale' });
  assert.equal(snapshot(s), before);
});

// ---- AC14 · AC54 · AC57 (Q34 · Q36) 불변식 ----

test('AC14 AC54 AC57 Q34 Q36 불변식: 강조 · 막힘 · 반영이 원래 값의 !== 비교로만 정해진다(임의 300건)', () => {
  const r = rng(20261217);
  const keysOf = { fees: ['fee', 'lenderFee'], mins: ['minBorrow', 'minLend'] } as const;
  for (let i = 0; i < 300; i++) {
    const kind = r() < 0.5 ? 'fees' : 'mins';
    const s = st('appr');
    const gl = rd(s).globals as unknown as Record<string, number>;
    const g: Record<string, number> = {};
    for (const k of keysOf[kind]) {
      if (r() < 0.3) continue;
      const step = kind === 'fees' ? [0, 0.001, 0.004, 0.25][Math.floor(r() * 4)]! : [0, 1, 500][Math.floor(r() * 3)]!;
      g[k] = (gl[k] ?? 0) + step;
    }
    const input = JSON.stringify({ kind, g });
    const before = { ...gl };
    const req = addReq(s, 'settings', { kind, g: { ...g } });
    const keys = Object.keys(g);
    const allSame = keys.every((k) => before[k] === g[k]);
    // AC14: 행은 payload.g 키 순서, changed는 원래 값 !==
    const d = detailTable(req, rd(s));
    assert.deepEqual(d?.rows.map((x) => x.changed), keys.map((k) => before[k] !== g[k]), input);
    // AC54 (빈 객체 포함) · AC57 (1)
    assert.equal(targetStale(req, rd(s)), allSame, input);
    const snap = snapshot(s);
    const res = approveRequest(s, 'REQ-L-0100', all('settings'), NOW);
    if (allSame) {
      assert.deepEqual(res, { kind: 'stale' }, input);
      assert.equal(snapshot(s), snap, input);
    } else {
      assert.deepEqual(res, { kind: 'ok' }, input);
      assert.equal(rd(s).requests[0]!.status, 'Approved', input);
      for (const k of Object.keys(before)) assert.equal(gl[k], k in g ? g[k] : before[k], `${input} ${k}`);
    }
  }
});

// ---- AC61 (Q31): 조건 재확인이 사유 검사보다 먼저 ----

test('AC61 Q31: 조건이 깨졌으면 사유가 비었거나 공백뿐이어도 stale이고 아무것도 바뀌지 않는다', () => {
  for (const raw of ['', '   ', '\n\n', '123456789']) {
    const s = st('appr');
    rd(s).requests.find((x) => x.id === 'REQ-L-0012')!.status = 'Rejected';
    const before = snapshot(s);
    assert.deepEqual(rejectRequest(s, 'REQ-L-0012', raw, NOW), { kind: 'stale' }, JSON.stringify(raw));
    assert.equal(snapshot(s), before, JSON.stringify(raw));
  }
});

test('AC61 AC39 대조: 조건이 맞으면 같은 짧은 사유는 short다', () => {
  const s = st('appr');
  const before = snapshot(s);
  assert.deepEqual(rejectRequest(s, 'REQ-L-0012', '123456789', NOW), { kind: 'short' });
  assert.equal(snapshot(s), before);
});
