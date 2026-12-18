// EARN-002 검증 담당 단위 테스트. 끄기 반영·켜기 요청·동시 변경 거절의 불변식을 임의 입력으로 검사한다.
// 난수 씨앗은 고정하고, 실패하면 그 입력을 메시지에 보인다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ROLES } from '../web/data/sample.ts';
import { createState } from '../web/lib/state.ts';
import type { AppState, RoleKey } from '../web/lib/state.ts';
import { applyToggleOff, normalizeOnReason, offReason, submitToggleOn } from '../web/lib/vaultToggle.ts';
import type { ToggleKind } from '../web/lib/vaultToggle.ts';
import { earnResultsHtml } from '../web/views/earn.ts';
import { defaultFilter } from '../web/lib/earn.ts';
import { vaultHtml } from '../web/views/vault.ts';
import { defaultDepositorFilter } from '../web/lib/vault.ts';

const N = 400;
const NOW = 0;
const AT = '11-17 08:00';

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
const pick = <T>(r: () => number, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)] as T;

const STATUSES = ['Active', 'Closed to New Deposits', 'Deactivated'] as const;
const ROLE_KEYS: RoleKey[] = ['ops', 'appr', 'co'];
/** 켜기 사유·Memo에 섞을 글자: trim 공백(U+3000, NBSP, 탭), 줄바꿈 셋, HTML 특수 문자, 일반 글자. */
const CHARS = [' ', '\u3000', '\u00a0', '\t', '\n', '\r', '\r\n', 'a', 'B', '<', '&', '"', '·', '한'];

function randomText(r: () => number, max: number): string {
  let s = '';
  const n = Math.floor(r() * max);
  for (let i = 0; i < n; i += 1) s += pick(r, CHARS);
  return s;
}

type V = AppState['data']['vaults'][number];

/** 예시 데이터에서 시작해 볼트 수·토글 값·status·역할·잠금 요청을 임의로 정한 상태. */
function randomState(r: () => number): AppState {
  const st = createState();
  const base = st.data.vaults[0] as V;
  const n = 1 + Math.floor(r() * 4);
  const vaults: V[] = [];
  for (let i = 0; i < n; i += 1) {
    const src = (st.data.vaults[i] as V | undefined) ?? { ...base, id: `VLT-${String(10 + i).padStart(3, '0')}`, name: `Vault ${i} <&">` };
    const newDep = r() < 0.5;
    // 5.1: newDep=true이면서 Closed to New Deposits인 데이터는 오지 않는다(앞단 보장)
    const status = newDep ? pick(r, ['Active', 'Deactivated'] as const) : pick(r, STATUSES);
    vaults.push({ ...src, newDep, exposed: r() < 0.5, status });
  }
  st.data.vaults = vaults;
  const reqBase = st.data.requests[0];
  if (!reqBase) throw new Error('예시 요청 없음');
  const extra = Math.floor(r() * 4);
  for (let i = 0; i < extra; i += 1) {
    st.data.requests.unshift({
      ...reqBase,
      id: `REQ-R-${i}`,
      type: pick(r, ['toggle_on', 'vault_change', 'settings']),
      target: pick(r, [...vaults.map((v) => v.id), 'VLT-999', 'MKT-1']),
      status: pick(r, ['In Review', 'Approved', 'Rejected']),
    });
  }
  if (r() < 0.2) st.data.requests = [];
  st.data.seq.req = pick(r, [13, 1, 9999, 10000, 123456]);
  st.role = pick(r, ROLE_KEYS);
  return st;
}

const locked = (st: AppState, id: string): boolean => st.data.requests.some((q) => q.status === 'In Review' && q.target === id);
const val = (v: V, kind: ToggleKind): boolean => (kind === 'vdep' ? v.newDep : v.exposed);
const label = (kind: ToggleKind): string => (kind === 'vdep' ? 'New deposits' : 'Exposed');
const evs = (st: AppState): Record<string, string[][] | undefined> => st.data.vaultEvents as Record<string, string[][] | undefined>;
const snap = (st: AppState): string => JSON.stringify([st.data.vaults, st.data.requests, st.data.seq, st.data.audit, st.data.vaultEvents]);

function ctxOf(st: AppState, extra: unknown): string {
  return JSON.stringify({
    vaults: st.data.vaults.map((v) => [v.id, v.newDep, v.exposed, v.status]),
    requests: st.data.requests.map((q) => [q.target, q.status]),
    seq: st.data.seq.req,
    role: st.role,
    extra,
  });
}

// ---- 끄기 반영 불변식 ----

test('AC11 AC12 AC15 AC16 AC27 AC29 AC33 AC36 (불변식): 끄기는 볼트가 있고 잠기지 않았고 값이 true일 때만 반영되고, 그 볼트의 그 필드·감사 한 건·이력 한 건만 바뀐다', () => {
  const r = rng(2002);
  let applied = 0;
  let stale = 0;
  for (let k = 0; k < N; k += 1) {
    const st = randomState(r);
    const id = pick(r, [...st.data.vaults.map((v) => v.id), 'VLT-404']);
    const kind = pick(r, ['vdep', 'vexp'] as ToggleKind[]);
    const reason = offReason(pick(r, ['Protocol incident', 'Curator issue', 'Other']), randomText(r, 8));
    const ctx = ctxOf(st, { id, kind, reason });
    const before = structuredClone(st.data);
    const v0 = before.vaults.find((v) => v.id === id);
    const ok = v0 !== undefined && !locked(st, id) && val(v0, kind);
    const res = applyToggleOff(st, id, kind, reason, NOW);
    if (!ok) {
      stale += 1;
      assert.deepEqual(res, { kind: 'stale' }, ctx);
      assert.equal(snap(st), JSON.stringify([before.vaults, before.requests, before.seq, before.audit, before.vaultEvents]), ctx);
      continue;
    }
    applied += 1;
    assert.deepEqual(res, { kind: 'applied', toast: `${label(kind)} OFF applied` }, ctx);
    // 다른 볼트는 그대로, 그 볼트는 정한 필드만
    st.data.vaults.forEach((v, i) => {
      const b = before.vaults[i] as V;
      if (v.id !== id) assert.deepEqual(v, b, ctx);
      else if (kind === 'vdep') assert.deepEqual(v, { ...b, newDep: false, status: 'Closed to New Deposits' }, ctx);
      else assert.deepEqual(v, { ...b, exposed: false }, ctx);
    });
    // 요청·seq 그대로
    assert.deepEqual(st.data.requests, before.requests, ctx);
    assert.deepEqual(st.data.seq, before.seq, ctx);
    // 감사 기록 맨 앞 한 건(현재 역할)
    assert.equal(st.data.audit.length, before.audit.length + 1, ctx);
    const R = ROLES[st.role];
    assert.deepEqual(st.data.audit[0], { at: AT, who: R.name, role: R.label, action: `${label(kind)} OFF`, target: id, reason }, ctx);
    assert.deepEqual(st.data.audit.slice(1), before.audit, ctx);
    // 볼트 이력 맨 앞 한 건, 다른 볼트 이력 그대로
    const bEv = before.vaultEvents as Record<string, string[][] | undefined>;
    for (const key of new Set([...Object.keys(bEv), ...Object.keys(evs(st))])) {
      if (key === id) assert.deepEqual(evs(st)[key], [[AT, 'Admin', `${label(kind)} OFF`, reason], ...(bEv[key] ?? [])], ctx);
      else assert.deepEqual(evs(st)[key], bEv[key], ctx);
    }
  }
  // 두 갈래가 모두 충분히 나왔는지
  assert.ok(applied > 50 && stale > 50, `applied ${applied}, stale ${stale}`);
});

// ---- 켜기 요청 불변식 ----

test('AC20 AC22 AC23 AC24 AC29 AC40 AC43 AC45 R5 R9 R12 (불변식): 켜기는 동시 변경 → 입력 순서로 판정하고, 만들면 요청·seq·감사만 바뀌며 볼트와 이력은 그대로다', () => {
  const r = rng(4002);
  const seen = { stale: 0, invalid: 0, created: 0 };
  for (let k = 0; k < N; k += 1) {
    const st = randomState(r);
    const id = pick(r, [...st.data.vaults.map((v) => v.id), 'VLT-404']);
    const kind = pick(r, ['vdep', 'vexp'] as ToggleKind[]);
    const raw = randomText(r, 10);
    const ctx = ctxOf(st, { id, kind, raw });
    const before = structuredClone(st.data);
    const v0 = before.vaults.find((v) => v.id === id);
    const fresh = v0 !== undefined && !locked(st, id) && !val(v0, kind);
    const res = submitToggleOn(st, id, kind, raw, NOW);
    const same = JSON.stringify([before.vaults, before.requests, before.seq, before.audit, before.vaultEvents]);
    // 볼트 값과 볼트 이력은 어느 경우든 바뀌지 않는다(R6, AC24)
    assert.deepEqual(st.data.vaults, before.vaults, ctx);
    assert.deepEqual(st.data.vaultEvents, before.vaultEvents, ctx);
    if (!fresh) {
      seen.stale += 1;
      // AC40: 입력이 비었어도 동시 변경(잠김·값 바뀜·없어짐)이 먼저다
      assert.deepEqual(res, { kind: 'stale' }, ctx);
      assert.equal(snap(st), same, ctx);
      continue;
    }
    if (raw.trim() === '') {
      seen.invalid += 1;
      assert.deepEqual(res, { kind: 'invalid' }, ctx);
      assert.equal(snap(st), same, ctx);
      continue;
    }
    seen.created += 1;
    const seq = before.seq.req;
    const reqId = `REQ-L-${String(seq).padStart(4, '0')}`;
    assert.deepEqual(res, { kind: 'created', id: reqId }, ctx);
    assert.equal(st.data.seq.req, seq + 1, ctx);
    assert.equal(st.data.requests.length, before.requests.length + 1, ctx);
    assert.deepEqual(st.data.requests.slice(1), before.requests, ctx);
    const trimmed = raw.trim();
    const reason = trimmed.replace(/\r\n|\r|\n/g, ' ');
    const summary = `${(v0 as V).name} · ${label(kind)} ON · ${reason}`;
    assert.deepEqual(
      st.data.requests[0],
      { id: reqId, type: 'toggle_on', target: id, summary, payload: { kind, id }, by: st.role, at: AT, status: 'In Review' },
      ctx,
    );
    const R = ROLES[st.role];
    assert.equal(st.data.audit.length, before.audit.length + 1, ctx);
    assert.deepEqual(st.data.audit[0], { at: AT, who: R.name, role: R.label, action: 'Request created · Re-enable', target: id, reason: summary }, ctx);
    // 요청이 생기면 그 볼트는 잠겨 같은 조작이 다시 통과하지 않는다(6장 중복 요청, AC27)
    assert.deepEqual(submitToggleOn(st, id, kind, 'again', NOW), { kind: 'stale' }, ctx);
    assert.deepEqual(applyToggleOff(st, id, kind === 'vdep' ? 'vexp' : 'vdep', 'Other', NOW).kind, 'stale', ctx);
  }
  assert.ok(seen.stale > 30 && seen.invalid > 10 && seen.created > 30, JSON.stringify(seen));
});

test('R12 AC43 AC45 (불변식): 다듬은 켜기 사유에는 \\r·\\n이 없고, 앞뒤 공백이 없고, 길이는 trim 길이에서 CRLF 수만큼만 줄며 가운데 글자는 그대로다', () => {
  const r = rng(1212);
  for (let k = 0; k < 2000; k += 1) {
    const raw = randomText(r, 14);
    const out = normalizeOnReason(raw);
    const ctx = JSON.stringify(raw);
    const t = raw.trim();
    assert.ok(!/[\r\n]/.test(out), ctx);
    assert.equal(out, out.trim(), ctx);
    assert.equal(out.length, t.length - (t.match(/\r\n/g)?.length ?? 0), ctx);
    // 줄바꿈이 아닌 글자는 순서·개수 그대로(가운데 공백은 그대로, R12)
    assert.equal(out.replace(/ /g, ''), t.replace(/\r\n|\r|\n| /g, ''), ctx);
    // 빈 값 판정은 trim 기준(R5)
    assert.equal(out === '', t === '', ctx);
    // 같은 입력은 같은 결과
    assert.equal(normalizeOnReason(raw), out, ctx);
  }
  // 고정 입력: "\n\r"은 줄바꿈 둘(공백 둘), "\r\n"은 하나(부록 B)
  assert.equal(normalizeOnReason('a\n\rb'), 'a  b');
  assert.equal(normalizeOnReason('a\r\nb'), 'a b');
  assert.equal(normalizeOnReason('a\r\n\nb'), 'a  b');
  assert.equal(normalizeOnReason('a\r\r\nb'), 'a  b');
});

test('AC13 AC14 R12 (불변식): 끄기 사유 문자열은 trim한 Memo가 비면 Reason code, 아니면 "code · trim(Memo)"', () => {
  const r = rng(1314);
  for (let k = 0; k < 2000; k += 1) {
    const code = pick(r, ['Protocol incident', 'Curator issue', 'Other']);
    const memo = randomText(r, 10);
    const t = memo.trim();
    assert.equal(offReason(code, memo), t === '' ? code : `${code} · ${t}`, JSON.stringify(memo));
  }
});

// ---- 연속 조작 불변식 ----

test('AC15 AC16 AC22 AC27 AC39 R9 (불변식): 임의 순서의 끄기·켜기를 이어 해도 감사 수 = 반영 수 + 요청 수, 요청 수·seq 증가 = 요청 수, 이력 증가 = 반영 수', () => {
  const r = rng(39);
  for (let k = 0; k < 150; k += 1) {
    const st = randomState(r);
    const start = structuredClone(st.data);
    const totalEv = (d: typeof st.data): number => Object.values(d.vaultEvents as Record<string, unknown[] | undefined>).reduce<number>((a, e) => a + (e?.length ?? 0), 0);
    let applied = 0;
    let created = 0;
    const log: unknown[] = [];
    for (let s = 0; s < 8; s += 1) {
      const id = pick(r, [...st.data.vaults.map((v) => v.id), 'VLT-404']);
      const kind = pick(r, ['vdep', 'vexp'] as ToggleKind[]);
      if (r() < 0.5) {
        const res = applyToggleOff(st, id, kind, 'Other', NOW);
        log.push(['off', id, kind, res.kind]);
        if (res.kind === 'applied') applied += 1;
      } else {
        const res = submitToggleOn(st, id, kind, pick(r, ['ok', '  ', 'x\ny']), NOW);
        log.push(['on', id, kind, res.kind]);
        if (res.kind === 'created') created += 1;
      }
    }
    const ctx = ctxOf(st, log);
    assert.equal(st.data.audit.length, start.audit.length + applied + created, ctx);
    assert.equal(st.data.requests.length, start.requests.length + created, ctx);
    assert.equal(st.data.seq.req, start.seq.req + created, ctx);
    assert.equal(totalEv(st.data), totalEv(start) + applied, ctx);
    // 볼트마다 In Review toggle_on 요청은 많아야 이 실행에서 하나(잠금으로 중복 요청이 막힌다)
    for (const v of st.data.vaults) {
      const mine = st.data.requests.slice(0, created).filter((q) => q.target === v.id);
      assert.ok(mine.length <= 1, ctx);
    }
    // 켜기는 볼트 값을 true로 만들지 않는다(R6, R7은 APR-002)
    st.data.vaults.forEach((v, i) => {
      const b = start.vaults[i] as V;
      if (!b.newDep) assert.equal(v.newDep, false, ctx);
      if (!b.exposed) assert.equal(v.exposed, false, ctx);
    });
  }
});

test('AC11 AC12 (불변식): 볼트 순서를 섞어도 끄기 결과(그 볼트 값·감사·이력)는 같다', () => {
  const r = rng(77);
  for (let k = 0; k < 150; k += 1) {
    const st = randomState(r);
    const id = pick(r, st.data.vaults.map((v) => v.id));
    const kind = pick(r, ['vdep', 'vexp'] as ToggleKind[]);
    const other = structuredClone(st);
    other.data.vaults.reverse();
    const a = applyToggleOff(st, id, kind, 'Other', NOW);
    const b = applyToggleOff(other, id, kind, 'Other', NOW);
    const ctx = ctxOf(st, { id, kind });
    assert.deepEqual(a, b, ctx);
    assert.deepEqual(st.data.vaults.find((v) => v.id === id), other.data.vaults.find((v) => v.id === id), ctx);
    assert.deepEqual(st.data.audit, other.data.audit, ctx);
    assert.deepEqual(st.data.vaultEvents, other.data.vaultEvents, ctx);
  }
});

// ---- 화면: 잠금과 스위치·버튼 ----

test('AC27 AC28 AC34 AC38 R8 R13 (불변식): 목록 스위치와 상세 버튼은 잠긴 볼트에서만 disabled이고 그때만 Pending, 스위치 값은 데이터 값', () => {
  const r = rng(27);
  for (let k = 0; k < 200; k += 1) {
    const st = randomState(r);
    const d = st.data;
    const list = earnResultsHtml({ vaults: d.vaults, requests: d.requests, filter: defaultFilter() });
    for (const v of d.vaults) {
      const lk = locked(st, v.id);
      const ctx = ctxOf(st, v.id);
      for (const [pre, value] of [['vdep-', v.newDep], ['vexp-', v.exposed]] as const) {
        const m = new RegExp(`(<button[^>]* id="${pre}${v.id}"[^>]*>)(On|Off)</button>( <span class="pend">Pending</span>)?</td>`).exec(list);
        assert.ok(m, ctx);
        const tag = m[1] ?? '';
        assert.equal(/ disabled>$/.test(tag), lk, ctx);
        assert.equal(m[3] !== undefined, lk, ctx);
        assert.match(tag, new RegExp(`role="switch"[^>]* aria-checked="${value}"`), ctx);
        assert.equal(m[2], value ? 'On' : 'Off', ctx);
      }
      const html = vaultHtml({ id: v.id, vaults: d.vaults, depositors: d.depositors, gates: d.gates, requests: d.requests, tab: 'Overview', filter: defaultDepositorFilter() });
      for (const [bid, text] of [['vault-exposed', v.exposed ? 'Exposed OFF' : 'Exposed ON'], ['vault-newdep', v.newDep ? 'Close to new deposits' : 'Reopen']] as const) {
        const m = new RegExp(`(<button[^>]* id="${bid}"[^>]*>)([^<]*)</button>( <span class="why">Pending</span>)?`).exec(html);
        assert.ok(m, ctx);
        assert.equal(m[2], text, ctx);
        assert.equal(/ disabled>$/.test(m[1] ?? ''), lk, ctx);
        assert.equal(m[3] !== undefined, lk, ctx);
      }
    }
  }
});
