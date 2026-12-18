// EARN-002 보강 차수 1 검증 단위 테스트. 스펙 변경으로 정해진 AC49(Q27), AC16(Q28)을 고정 씨앗 임의 입력으로 검사한다.
// 실패하면 그 입력을 메시지에 보인다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createState } from '../web/lib/state.ts';
import { applyToggleOff, submitToggleOn } from '../web/lib/vaultToggle.ts';
import type { ToggleKind } from '../web/lib/vaultToggle.ts';

const N = 300;

function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const idOf = (n: number): string => `REQ-L-${String(n).padStart(4, '0')}`;

test('AC49 (Q27) AC22 5장 요청 id (불변식): 새 id는 seq.req 이상에서 처음 비어 있는 번호이고, 기존 id와 겹치지 않으며, seq.req는 쓴 번호 + 1이다', () => {
  const r = rng(49);
  for (let i = 0; i < N; i += 1) {
    const st = createState();
    const seq = r() < 0.2 ? 8 + Math.floor(r() * 6) : 1 + Math.floor(r() * 12000);
    st.data.seq.req = seq;
    const base = st.data.requests[0];
    if (!base) throw new Error('예시 요청 없음');
    // seq 근처 번호를 임의로 채운다(볼트가 아닌 대상, 처리된 요청이라 잠금과 섞이지 않는다)
    const taken = new Set<number>();
    const k = Math.floor(r() * 6);
    for (let j = 0; j < k; j += 1) taken.add(seq + Math.floor(r() * 5));
    for (const n of taken) {
      if (!st.data.requests.some((x) => x.id === idOf(n))) st.data.requests.unshift({ ...base, id: idOf(n), target: `X-${n}`, status: 'Approved' });
    }
    const vid = r() < 0.5 ? 'VLT-001' : 'VLT-002';
    const kind: ToggleKind = r() < 0.5 ? 'vdep' : 'vexp';
    const v = st.data.vaults.find((x) => x.id === vid);
    if (!v) throw new Error('볼트 없음');
    if (kind === 'vdep') v.newDep = false;
    else v.exposed = false;
    const beforeIds = st.data.requests.map((x) => x.id);
    let expect = seq;
    while (beforeIds.includes(idOf(expect))) expect += 1;
    const ctx = JSON.stringify({ i, seq, taken: [...taken].sort((a, b) => a - b), vid, kind });
    const res = submitToggleOn(st, vid, kind, 'ok', 0);
    assert.deepEqual(res, { kind: 'created', id: idOf(expect) }, ctx);
    assert.ok(!beforeIds.includes(idOf(expect)), ctx);
    assert.equal(st.data.requests[0]?.id, idOf(expect), ctx);
    assert.equal(st.data.requests.length, beforeIds.length + 1, ctx);
    assert.equal(new Set(st.data.requests.map((x) => x.id)).size, st.data.requests.length, `${ctx} id 중복 없음`);
    assert.equal(st.data.seq.req, expect + 1, ctx);
    if (expect >= 10000) assert.equal(res.kind === 'created' ? res.id : '', `REQ-L-${expect}`, `${ctx} 자르지 않음`);
  }
});

test('AC49 (Q27) 6장 seq.req 10000 이상: REQ-L-10000이 이미 있으면 REQ-L-10001을 쓴다', () => {
  const st = createState();
  st.data.seq.req = 10000;
  const base = st.data.requests[0];
  if (!base) throw new Error('예시 요청 없음');
  st.data.requests.unshift({ ...base, id: 'REQ-L-10000', target: 'X', status: 'Approved' });
  const v = st.data.vaults[0];
  if (!v) throw new Error('볼트 없음');
  v.exposed = false;
  assert.deepEqual(submitToggleOn(st, v.id, 'vexp', 'ok', 0), { kind: 'created', id: 'REQ-L-10001' });
  assert.equal(st.data.seq.req, 10002);
});

test('AC16 (Q28) (불변식): 임의 시각·연속 끄기에서 각 볼트 이력 맨 앞 시각은 같은 반영의 감사 기록 at과 같다', () => {
  const r = rng(16);
  for (let i = 0; i < N; i += 1) {
    const st = createState();
    const ops: Array<{ vid: string; kind: ToggleKind; nowMs: number }> = [];
    for (const vid of ['VLT-001', 'VLT-002']) {
      for (const kind of ['vdep', 'vexp'] as const) {
        if (r() < 0.6) ops.push({ vid, kind, nowMs: Math.floor(r() * 86_400_000 * 40) });
      }
    }
    for (const op of ops) {
      const ctx = JSON.stringify({ i, op });
      const res = applyToggleOff(st, op.vid, op.kind, 'Other', op.nowMs);
      assert.equal(res.kind, 'applied', ctx);
      const at = st.data.audit[0]?.at;
      const ev = (st.data.vaultEvents as Record<string, string[][] | undefined>)[op.vid]?.[0];
      assert.ok(at, ctx);
      assert.equal(ev?.[0], at, ctx);
      assert.equal(ev?.[2], op.kind === 'vdep' ? 'New deposits OFF' : 'Exposed OFF', ctx);
    }
  }
});
