// LPS-002 검증 담당 추가 단위 테스트. 비활성 사유 판정 · 표시 이름 정리 · 요청 생성의 불변식(임의 입력, 씨앗 고정)과
// 부록 A · B의 경계 칸(빈 kyb, 정확히 "Completed", 세 조건 동시), 데이터 값의 HTML 이스케이프(R10)를 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LP_CAND } from '../web/data/sample.ts';
import type { AppState } from '../web/lib/state.ts';
import { createState } from '../web/lib/state.ts';
import type { LpCand } from '../web/lib/registerLp.ts';
import { buildLpRequest, normalizeShow, rlBlock, submitLp } from '../web/lib/registerLp.ts';
import { rlBody, rlFootHtml } from '../web/views/registerLp.ts';

const NOW = Date.parse('2026-12-18T00:12:34Z');
const D = LP_CAND[0] as LpCand;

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
const pickOf = <T>(r: () => number, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)] as T;

// 공백(JS trim 대상) · 줄바꿈 · trim 대상이 아닌 글자 · 일반 글자 · HTML 특수 문자를 섞는다.
const PIECES = [' ', '  ', '\t', '\n', '\r\n', '\r', '\u3000', '\u00a0', '\u200b', 'a', 'Inst', 'D', '·', '<', '>', '&', '"', "'", '가', '😀', 'Capital'];
const KYBS = ['Completed · 2026-11-20', 'Completed', 'Completed ', 'In review', '', 'completed · 2026-11-20', 'Pending', ' Completed', 'COMPLETED'];
const WALLETS = ['0x9ab1…3f20', '—', '-', '–', '0xabc', ''];

function randShow(r: () => number): string {
  const n = Math.floor(r() * 7);
  let s = '';
  for (let i = 0; i < n; i++) s += pickOf(r, PIECES);
  return s;
}
function randCand(r: () => number, i: number): LpCand {
  return { inv: `INV-R${i}`, name: randShow(r) || 'N', kyb: pickOf(r, KYBS), wallet: pickOf(r, WALLETS) };
}
/** R6의 글자 규칙을 그대로 옮긴 기대값. */
function expected(c: LpCand, s: string): string | null {
  if (!c.kyb.startsWith('Completed')) return 'KYB not completed';
  if (c.wallet === '—') return 'No lending wallet';
  if (s.trim().length === 0) return 'Display name required';
  return null;
}
function st(): AppState {
  const s = createState();
  s.role = 'ops';
  return s;
}

// ---- 불변식 ----

test('verify AC13 AC14 AC26~AC28 AC41~AC43 R6 불변식: 임의의 기관 · 표시 이름에서 사유는 KYB → 지갑 → 표시 이름 순서의 첫 사유 하나', () => {
  const r = rng(20261218);
  for (let i = 0; i < 2000; i++) {
    const c = randCand(r, i);
    const s = randShow(r);
    const got = rlBlock(c, s);
    assert.equal(got, expected(c, s), `입력 c=${JSON.stringify(c)} s=${JSON.stringify(s)}`);
    // 같은 입력은 같은 결과
    assert.equal(rlBlock(c, s), got, `재현 c=${JSON.stringify(c)} s=${JSON.stringify(s)}`);
  }
});

test('verify R6 불변식: 표시 이름 앞뒤에 JS trim 공백을 더해도 판정이 같다', () => {
  const r = rng(7);
  const WS = [' ', '\t', '\n', '\u3000', '\u00a0', '\r\n'];
  for (let i = 0; i < 1000; i++) {
    const c = randCand(r, i);
    const s = randShow(r);
    const padded = pickOf(r, WS) + s + pickOf(r, WS);
    assert.equal(rlBlock(c, padded), rlBlock(c, s), `입력 c=${JSON.stringify(c)} s=${JSON.stringify(s)} padded=${JSON.stringify(padded)}`);
  }
});

test('verify AC35 5.2 불변식: 저장 값은 줄바꿈이 없고 앞뒤 공백이 없으며, 다시 정리해도 같고, 줄바꿈 없는 입력은 trim과 같다', () => {
  const r = rng(42);
  for (let i = 0; i < 2000; i++) {
    const s = randShow(r);
    const n = normalizeShow(s);
    const msg = `입력 ${JSON.stringify(s)} → ${JSON.stringify(n)}`;
    assert.ok(!/[\r\n]/.test(n), msg);
    assert.equal(n, n.trim(), msg);
    assert.equal(normalizeShow(n), n, msg);
    if (!/[\r\n]/.test(s)) assert.equal(n, s.trim(), msg);
    // 줄바꿈 하나를 공백 하나로 바꾼 뒤 trim한 값과 같다(\r\n은 줄바꿈 하나).
    assert.equal(n, s.replace(/\r\n|\r|\n/g, ' ').trim(), msg);
  }
});

test('verify AC15 AC16 AC24 AC31 5.2 불변식: 판정을 통과할 때만 요청 한 건이 생기고, 값은 5.2 규칙대로이며 lpList는 그대로', () => {
  const r = rng(99);
  for (let i = 0; i < 500; i++) {
    const c = randCand(r, i);
    const s = randShow(r);
    const state = st();
    const before = structuredClone(state.data);
    const res = submitLp(state, c, s, NOW);
    const msg = `입력 c=${JSON.stringify(c)} s=${JSON.stringify(s)}`;
    assert.deepEqual(state.data.lpList, before.lpList, msg);
    if (expected(c, s) === null) {
      assert.deepEqual(res, { kind: 'created', id: 'REQ-L-0013' }, msg);
      assert.equal(state.data.requests.length, before.requests.length + 1, msg);
      assert.deepEqual(state.data.requests.slice(1), before.requests, msg);
      assert.equal(state.data.seq.req, before.seq.req + 1, msg);
      assert.equal(state.data.audit.length, before.audit.length + 1, msg);
      const req = state.data.requests[0];
      const show = s.replace(/\r\n|\r|\n/g, ' ').trim();
      assert.equal(req?.type, 'lp_register', msg);
      assert.equal(req?.target, `${c.inv} · ${c.name}`, msg);
      assert.equal(req?.summary, `Register LP · shown as ${show}`, msg);
      assert.deepEqual(req?.payload, { inv: c.inv, name: c.name, kyb: c.kyb, wallet: c.wallet, show }, msg);
      assert.equal(state.data.audit[0]?.target, req?.target, msg);
      assert.equal(state.data.audit[0]?.reason, req?.summary, msg);
    } else {
      assert.deepEqual(res, { kind: 'invalid' }, msg);
      assert.deepEqual(state.data, before, msg);
    }
  }
});

test('verify AC15 AC29 불변식: 통과하는 제출을 k번 하면 요청 k건 · seq.req +k, id는 연속 번호', () => {
  const r = rng(5);
  for (let round = 0; round < 30; round++) {
    const state = st();
    const k = 1 + Math.floor(r() * 5);
    for (let j = 0; j < k; j++) assert.equal(submitLp(state, D, `x${j}`, NOW).kind, 'created');
    assert.equal(state.data.seq.req, 13 + k);
    assert.equal(state.data.requests.length, 1 + k);
    assert.deepEqual(
      state.data.requests.slice(0, k).map((q) => q.id),
      Array.from({ length: k }, (_, j) => `REQ-L-${String(13 + k - 1 - j).padStart(4, '0')}`),
    );
  }
});

// ---- 부록 A · B 경계 칸(고정 입력) ----

test('verify A2 B2: kyb 빈 값은 미완료, 정확히 "Completed"는 완료, 앞에 공백이 있으면 미완료', () => {
  assert.equal(rlBlock({ ...D, kyb: '' }, 'x'), 'KYB not completed');
  assert.equal(rlBlock({ ...D, kyb: 'Completed' }, 'x'), null);
  assert.equal(rlBlock({ ...D, kyb: ' Completed · 2026-11-20' }, 'x'), 'KYB not completed');
  assert.equal(rlBlock({ ...D, kyb: 'COMPLETED' }, 'x'), 'KYB not completed');
});

test('verify B1 AC43 AC28: KYB 미완료 · 지갑 없음 · 빈 표시 이름이 함께면 "KYB not completed" 하나', () => {
  const c: LpCand = { inv: 'INV-Z', name: 'Z', kyb: 'In review', wallet: '—' };
  assert.equal(rlBlock(c, ''), 'KYB not completed');
  const h = rlBody({ cands: [c], cand: c, show: '', block: rlBlock(c, '') });
  assert.deepEqual([...h.matchAll(/<span class="why">([^<]*)<\/span>/g)].map((m) => m[1]), ['KYB not completed']);
});

test('verify B3: 지갑 없음은 "—"와 같을 때만(지갑 값이 있으면 다음 판정으로 간다)', () => {
  assert.equal(rlBlock({ ...D, wallet: '—' }, 'x'), 'No lending wallet');
  assert.equal(rlBlock({ ...D, wallet: '0x1' }, 'x'), null);
});

test('verify R6: 버튼 줄은 사유가 있으면 disabled와 사유 글자 하나, 없으면 둘 다 없다', () => {
  for (const reason of ['KYB not completed', 'No lending wallet', 'Display name required']) {
    const h = rlFootHtml(reason);
    assert.match(h, /id="rl-submit"[^>]* disabled>/);
    assert.equal((h.match(/class="why"/g) ?? []).length, 1);
    assert.ok(h.includes(`>${reason}<`));
  }
  const on = rlFootHtml(null);
  assert.ok(!/disabled/.test(on));
  assert.ok(!/class="why"/.test(on));
});

test('verify R10: 후보 데이터 값(inv, name, kyb, wallet)의 HTML 특수 문자는 글자 그대로 들어가고 요소나 속성이 생기지 않는다', () => {
  const c: LpCand = { inv: 'INV-"><i>', name: '<b>N</b>&', kyb: 'Completed "<u>"', wallet: "0x'><s>" };
  const h = rlBody({ cands: [c], cand: c, show: c.name, block: rlBlock(c, c.name) });
  assert.ok(!/<(b|i|u|s)>/.test(h), h);
  assert.ok(h.includes('INV-&quot;&gt;&lt;i&gt; · &lt;b&gt;N&lt;/b&gt;&amp;'));
  assert.match(h, /id="rl-kyb" value="Completed &quot;&lt;u&gt;&quot;" readonly/);
  assert.match(h, /id="rl-wallet" value="0x&#39;&gt;&lt;s&gt;" readonly/);
  assert.match(h, /id="rl-show" value="&lt;b&gt;N&lt;\/b&gt;&amp;"/);
});

test('verify AC16 EX7: buildLpRequest는 c와 s만으로 5.2의 값을 만든다(같은 입력은 같은 결과)', () => {
  const a = buildLpRequest(D, ' Inst D Capital\n');
  assert.deepEqual(a, {
    type: 'lp_register',
    target: 'INV-L004 · Institution D',
    summary: 'Register LP · shown as Inst D Capital',
    payload: { inv: 'INV-L004', name: 'Institution D', kyb: 'Completed · 2026-11-20', wallet: '0x9ab1…3f20', show: 'Inst D Capital' },
  });
  assert.deepEqual(buildLpRequest(D, ' Inst D Capital\n'), a);
});
