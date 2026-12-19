// LST-003 검증 담당 단위 테스트(보강 차수 1). AC50(Issuer type을 "Select…"로 되돌림)과 AC33 · AC47 · AC54의
// Issuer 칸 규칙을 고정 씨앗 임의 입력으로 본다. 실패하면 입력을 메시지로 낸다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CA_TEXT, submitAdd } from '../web/lib/collateral.ts';
import type { CaForm } from '../web/lib/collateral.ts';
import { issuerFieldHtml } from '../web/views/collateral.ts';
import { createState } from '../web/lib/state.ts';

const NOW = Date.parse('2026-12-19T10:15:00.000Z');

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

const ALPHABET = ['a', 'Z', '0', ' ', '\u3000', '<', '>', '&', '"', "'", '·', '…', '한', '/', '='];
function randText(r: () => number): string {
  const n = Math.floor(r() * 12);
  let s = '';
  for (let i = 0; i < n; i += 1) s += ALPHABET[Math.floor(r() * ALPHABET.length)];
  return s;
}

function unescapeAttr(s: string): string {
  return s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}

/** Issuer 칸 HTML에서 [input value, disabled, 필수 표시, "DAP-issued" 글자]를 읽는다. */
function parse(html: string): { value: string; disabled: boolean; req: boolean; note: boolean } {
  const input = /<input [^>]*id="ci"[^>]*>/.exec(html)?.[0] ?? '';
  const value = /value="([^"]*)"/.exec(input)?.[1];
  assert.ok(value !== undefined, `Issuer input이 없다: ${html}`);
  return {
    value: unescapeAttr(value),
    disabled: /\sdisabled(\s|>|=)/.test(input),
    req: html.includes('class="req"'),
    note: html.includes(`<span class="why">${CA_TEXT.dapNote}</span>`),
  };
}

test('AC50 AC33 AC47 AC54 불변식(검증): 임의 Issuer 글자 2000개 × Issuer type 3개에서 칸의 글자 · 활성 · 필수 표시 · "DAP-issued" 글자가 스펙 규칙과 같다', () => {
  const r = rng(20261220);
  for (let i = 0; i < 2000; i += 1) {
    const text = randText(r);
    for (const type of ['', 'External', 'DAP-issued']) {
      const ctx = JSON.stringify({ type, text });
      const got = parse(issuerFieldHtml(type, text));
      if (type === 'DAP-issued') {
        // AC33: 글자를 지우고 disabled, 옆에 "DAP-issued"(.why), 필수 표시 없음(AC47).
        assert.deepEqual(got, { value: '', disabled: true, req: false, note: true }, ctx);
      } else {
        // AC50: "Select…"(빈 값)나 External에서는 받은 글자를 그대로 둔다(HTML로 해석되지 않고 글자 그대로, AC20).
        // 필수 표시는 External일 때만(AC47), disabled와 "DAP-issued" 글자는 없다.
        assert.deepEqual(got, { value: text, disabled: false, req: type === 'External', note: false }, ctx);
      }
      // 같은 입력은 같은 결과.
      assert.equal(issuerFieldHtml(type, text), issuerFieldHtml(type, text), ctx);
    }
  }
});

test('AC50 EX40 (검증): External → "Select…" → External 전이를 화면 함수로 이으면 글자가 그대로 이어지고, 이어 제출하면 EX1 요청이 된다', () => {
  // app.ts onCaType은 바꾼 Issuer type과 지금 칸의 글자로 issuerFieldHtml을 다시 부른다. 그 연쇄를 그대로 따라간다.
  let text = 'Ondo';
  for (const type of ['', 'External', '', 'External']) text = parse(issuerFieldHtml(type, text)).value;
  assert.equal(text, 'Ondo');
  const s = createState();
  s.role = 'ops';
  const f: CaForm = { a: 'APLD', type: '', issuer: text, oracle: 'Chainlink · 0x88a1…', max: '35', a1: '40', a2: '45' };
  // "Select…"일 때 제출: 필수 칸 토스트, 상태 그대로.
  assert.deepEqual(submitAdd(s, f, NOW), { kind: 'invalid', message: 'Fill in all required fields' });
  assert.deepEqual([s.data.requests.length, s.data.seq.req, s.data.audit.length], [1, 13, 0]);
  // External로 되돌려 제출: EX1과 같은 요청.
  assert.deepEqual(submitAdd(s, { ...f, type: 'External' }, NOW), { kind: 'created', id: 'REQ-L-0013' });
  const req = s.data.requests[0];
  assert.equal(req?.summary, 'Add APLD · External · 35/40/45');
  assert.deepEqual(req?.payload, { a: 'APLD', type: 'External', issuer: 'Ondo', oracle: 'Chainlink · 0x88a1…', max: 35, a1: 40, a2: 45 });
  assert.equal(s.data.seq.req, 14);
});

test('AC50 (검증): DAP-issued를 거치면 "Select…"로 되돌려도 빈 칸이고, 이어서 External로 고르면 빈 Issuer라 제출은 필수 칸 토스트다', () => {
  let text = 'Ondo';
  for (const type of ['External', 'DAP-issued', '', 'External']) text = parse(issuerFieldHtml(type, text)).value;
  assert.equal(text, '');
  const s = createState();
  s.role = 'ops';
  const f: CaForm = { a: 'APLD', type: 'External', issuer: text, oracle: 'Chainlink · 0x88a1…', max: '35', a1: '40', a2: '45' };
  assert.deepEqual(submitAdd(s, f, NOW), { kind: 'invalid', message: 'Fill in all required fields' });
  assert.deepEqual([s.data.requests.length, s.data.seq.req, s.data.audit.length], [1, 13, 0]);
});
