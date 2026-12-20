// LPS-002 스펙 변경(Q15~Q18 답) 단위 테스트. 후보 0개일 때 라벨 · 도움말 · 안내 문장(AC45), 줄바꿈 문자 범위(AC49, EX19), 고정 id(UI1~UI7)를 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LP_CAND } from '../web/data/sample.ts';
import { createState } from '../web/lib/state.ts';
import type { LpCand } from '../web/lib/registerLp.ts';
import { RL_TEXT, buildLpRequest, normalizeShow, rlBlock, submitLp } from '../web/lib/registerLp.ts';
import { RL_IDS, rlBody } from '../web/views/registerLp.ts';

const NOW = Date.parse('2026-12-18T00:12:34Z');
const D = LP_CAND[0] as LpCand;

test('AC45 R14: 후보 0개면 라벨 "Institution"과 "*", 그 아래 "No results", 그 아래 도움말, 버튼 줄 위에 안내 문장', () => {
  const h = rlBody({ cands: [], cand: undefined, show: '', block: rlBlock(undefined, '') });
  const label = h.indexOf('<label>Institution <span class="req">*</span></label>');
  const empty = h.indexOf('No results');
  const help = h.indexOf('Institutional investors onboarded in Investors');
  const notice = h.indexOf(RL_TEXT.notice);
  const foot = h.indexOf(`id="${RL_IDS.foot}"`);
  assert.ok(label >= 0, '라벨과 * 표시');
  assert.ok(label < empty && empty < help, '라벨 → No results → 도움말 순서');
  assert.ok(help < notice && notice < foot, '안내 문장은 버튼 줄 위');
});

test('AC49 EX19: \\r\\n · \\r · \\n은 각각 공백 하나(\\r\\n도 공백 하나)로 바꾸고 앞뒤 공백을 지운다', () => {
  assert.equal(normalizeShow('A\r\nB\rC\nD'), 'A B C D');
  assert.equal(normalizeShow('\r\nA\r\r\nB\n\r'), 'A  B');
  const s = createState();
  const r = submitLp(s, D, 'A\r\nB\rC\nD', NOW);
  assert.equal(r.kind, 'created');
  const req = s.data.requests[0];
  assert.equal((req?.payload as Record<string, unknown> | undefined)?.['show'], 'A B C D');
  assert.equal(req?.summary, 'Register LP · shown as A B C D');
  assert.equal(buildLpRequest(D, ' x\r\ny ').payload.show, 'x y');
});

test('UI1~UI7 5.3: 고정 id 값', () => {
  assert.deepEqual(
    [RL_IDS.inst, RL_IDS.kyb, RL_IDS.wallet, RL_IDS.show, RL_IDS.cancel, RL_IDS.submit, RL_IDS.close],
    ['rl-inst', 'rl-kyb', 'rl-wallet', 'rl-show', 'rl-cancel', 'rl-submit', 'rl-close'],
  );
});
