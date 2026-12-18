// EARN-002 스펙 변경(Q24~Q29) 단위 테스트. 답이 모두 "현재 구현대로"라 구현은 바꾸지 않고, 새로 확정된 항목을 테스트로 고정한다.
// 브라우저 동작(AC47 모달 열기 전 잠김·없어짐, AC48 포커스)은 e2e/earn-002-change.test.ts에서 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createState } from '../web/lib/state.ts';
import type { AppState } from '../web/lib/state.ts';
import { defaultDepositorFilter } from '../web/lib/vault.ts';
import { defaultFilter } from '../web/lib/earn.ts';
import { applyToggleOff, submitToggleOn } from '../web/lib/vaultToggle.ts';
import { TOGGLE_ACTIONS, TOGGLE_IDS, onModalBody } from '../web/views/vaultToggle.ts';
import { earnResultsHtml } from '../web/views/earn.ts';
import { vaultHtml } from '../web/views/vault.ts';

function events(st: AppState, id: string): string[][] | undefined {
  return (st.data.vaultEvents as Record<string, string[][] | undefined>)[id];
}

function vaultOf(st: AppState, id: string): { newDep: boolean; exposed: boolean } {
  const v = st.data.vaults.find((x) => x.id === id);
  if (!v) throw new Error(`볼트 ${id} 없음`);
  return v;
}

// ---- Q28 (4): AC16 시각 값 하나 ----

test('AC16 (Q28): 끄기 반영의 볼트 이력 시각은 같은 반영의 감사 기록 at과 같은 값이다', () => {
  for (const nowMs of [0, 59_999, 3_600_000 + 61_000, 86_400_000 * 3 + 1]) {
    for (const kind of ['vdep', 'vexp'] as const) {
      const st = createState();
      const r = applyToggleOff(st, 'VLT-001', kind, 'Other', nowMs);
      assert.equal(r.kind, 'applied');
      const at = st.data.audit[0]?.at;
      assert.ok(at);
      assert.equal(events(st, 'VLT-001')?.[0]?.[0], at);
    }
  }
});

// ---- Q28 (1): AC30 rs-submit ----

test('AC30 (Q28): 켜기 모달 [Submit for approval] 버튼의 id는 rs-submit이다', () => {
  assert.equal(TOGGLE_IDS.submit, 'rs-submit');
  const html = onModalBody();
  const m = /<button[^>]* id="([^"]+)"[^>]*>Submit for approval<\/button>/.exec(html);
  assert.equal(m?.[1], 'rs-submit');
  assert.equal((html.match(/id="rs-submit"/g) ?? []).length, 1);
});

// ---- Q28 (2): AC42 rows ----

test('AC42 (Q28): 켜기 모달의 rs는 textarea이고 rows="4", maxlength="500"이다', () => {
  const tag = /<textarea[^>]* id="rs"[^>]*>/.exec(onModalBody())?.[0] ?? '';
  assert.match(tag, / rows="4"/);
  assert.match(tag, / maxlength="500"/);
});

// ---- Q28 (3): 5장 동작 이름 ----

test('5장 동작 이름 (Q28): 목록 earn-vdep·earn-vexp, 상세 vault-vdep·vault-vexp, 켜기 제출 vault-toggle-submit', () => {
  assert.deepEqual(TOGGLE_ACTIONS, {
    listVdep: 'earn-vdep',
    listVexp: 'earn-vexp',
    detailVdep: 'vault-vdep',
    detailVexp: 'vault-vexp',
    submit: 'vault-toggle-submit',
  });
  const st = createState();
  const d = st.data;
  const list = earnResultsHtml({ vaults: d.vaults, requests: d.requests, filter: defaultFilter() });
  assert.match(list, /<button[^>]* id="vdep-VLT-001"[^>]* data-action="earn-vdep"/);
  assert.match(list, /<button[^>]* id="vexp-VLT-002"[^>]* data-action="earn-vexp"/);
  const detail = vaultHtml({ id: 'VLT-001', vaults: d.vaults, depositors: d.depositors, gates: d.gates, requests: d.requests, tab: 'Overview', filter: defaultDepositorFilter() });
  assert.match(detail, /<button[^>]*(id="vault-newdep"[^>]*data-action="vault-vdep"|data-action="vault-vdep"[^>]*id="vault-newdep")/);
  assert.match(detail, /<button[^>]*(id="vault-exposed"[^>]*data-action="vault-vexp"|data-action="vault-vexp"[^>]*id="vault-exposed")/);
  assert.match(onModalBody(), /id="rs-submit" data-action="vault-toggle-submit"/);
});

// ---- Q27: AC49 ----

test('AC49 (Q27): 같은 요청 id가 이미 있으면 다음 빈 번호를 쓰고 seq.req는 실제로 쓴 번호 + 1이다', () => {
  const st = createState();
  assert.equal(st.data.seq.req, 13);
  const base = st.data.requests[0];
  if (!base) throw new Error('예시 요청 없음');
  // 볼트가 아닌 대상으로 둬서 잠금(R8)과 섞이지 않게 한다
  st.data.requests.unshift({ ...base, id: 'REQ-L-0013', target: 'X-1', status: 'Approved' }, { ...base, id: 'REQ-L-0014', target: 'X-2', status: 'Approved' });
  vaultOf(st, 'VLT-001').exposed = false;
  const r = submitToggleOn(st, 'VLT-001', 'vexp', 'ok', 0);
  assert.deepEqual(r, { kind: 'created', id: 'REQ-L-0015' });
  assert.equal(st.data.requests[0]?.id, 'REQ-L-0015');
  assert.equal(st.data.requests.filter((x) => x.id === 'REQ-L-0015').length, 1);
  assert.equal(st.data.seq.req, 16);
});

test('AC49 (Q27): 겹치지 않으면 "REQ-L-" + seq.req 4자리 그대로이고 seq.req는 1 늘어난다', () => {
  const st = createState();
  vaultOf(st, 'VLT-002').newDep = false;
  const r = submitToggleOn(st, 'VLT-002', 'vdep', 'ok', 0);
  assert.deepEqual(r, { kind: 'created', id: 'REQ-L-0013' });
  assert.equal(st.data.seq.req, 14);
});
