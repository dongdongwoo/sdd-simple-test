// LPS-002 검증 담당 추가 단위 테스트(보강 차수 1). 줄바꿈 문자 범위(R7 · AC49 · EX19 · 5.2, Q17 답)의 고정 입력과 불변식을 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LP_CAND } from '../web/data/sample.ts';
import { createState } from '../web/lib/state.ts';
import type { LpCand } from '../web/lib/registerLp.ts';
import { normalizeShow, submitLp } from '../web/lib/registerLp.ts';

const D = LP_CAND[0] as LpCand;
const NOW = Date.parse('2026-12-18T00:12:34Z');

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

test('verify AC49 5.2: \\r\\n은 공백 하나, \\n\\r은 줄바꿈 둘(공백 둘), \\r 단독 · \\n 단독은 각각 공백 하나', () => {
  assert.equal(normalizeShow('A\r\nB'), 'A B');
  assert.equal(normalizeShow('A\n\rB'), 'A  B');
  assert.equal(normalizeShow('A\r\r\nB'), 'A  B');
  assert.equal(normalizeShow('A\r\n\r\nB'), 'A  B');
  assert.equal(normalizeShow('A\n\nB'), 'A  B');
  assert.equal(normalizeShow('A\rB'), 'A B');
  // 줄바꿈 옆 공백은 가운데 공백이라 그대로 남는다(AC35).
  assert.equal(normalizeShow('A \r\n B'), 'A   B');
  // 줄바꿈만 있으면 빈 값.
  assert.equal(normalizeShow('\r\n\r\n'), '');
});

test('verify AC49 불변식: 가운데 줄바꿈 n개(\\r\\n은 하나)는 공백 n개가 되고, 줄바꿈이 아닌 글자는 순서 그대로 남는다', () => {
  const r = rng(20261218);
  const BR = ['\r\n', '\r', '\n'];
  const CH = ['a', 'B', '가', '·', '\u200b', '<'];
  for (let i = 0; i < 2000; i++) {
    // 글자와 줄바꿈 묶음을 번갈아 놓는다. 묶음 안의 \r 뒤에 \n이 오면 \r\n 하나로 세므로, 기대값은 묶음을 순서대로 읽어 센다.
    const parts: string[] = [];
    let expectedOut = '';
    const n = 1 + Math.floor(r() * 5);
    for (let j = 0; j < n; j++) {
      const ch = CH[Math.floor(r() * CH.length)] as string;
      parts.push(ch);
      expectedOut += ch;
      if (j === n - 1) break;
      const k = 1 + Math.floor(r() * 3);
      let run = '';
      for (let q = 0; q < k; q++) run += BR[Math.floor(r() * BR.length)] as string;
      parts.push(run);
      const breaks = (run.match(/\r\n|\r|\n/g) ?? []).length;
      expectedOut += ' '.repeat(breaks);
    }
    const s = parts.join('');
    const got = normalizeShow(s);
    assert.equal(got, expectedOut, `입력 ${JSON.stringify(s)}`);
    assert.equal(got.replace(/ /g, ''), s.replace(/[\r\n]/g, ''), `입력 ${JSON.stringify(s)}`);
  }
});

test('verify AC49 EX19: 줄바꿈이 섞인 값으로 제출하면 payload.show와 summary가 같은 정리 값이다', () => {
  for (const [raw, want] of [
    ['A\r\nB\rC\nD', 'A B C D'],
    ['\r\nInst\n\rD\r', 'Inst  D'],
  ] as const) {
    const s = createState();
    const r = submitLp(s, D, raw, NOW);
    assert.equal(r.kind, 'created', JSON.stringify(raw));
    const req = s.data.requests[0];
    assert.equal((req?.payload as Record<string, unknown> | undefined)?.['show'], want, JSON.stringify(raw));
    assert.equal(req?.summary, `Register LP · shown as ${want}`, JSON.stringify(raw));
    assert.equal(s.data.audit[0]?.reason, `Register LP · shown as ${want}`, JSON.stringify(raw));
  }
});
