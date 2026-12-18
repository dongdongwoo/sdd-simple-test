// EARN-004 스펙 변경(Q36~Q47 답변 반영) 단위 테스트. 바뀌거나 새로 정해진 AC와 예시를 검사한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE } from '../web/data/sample.ts';
import { createState } from '../web/lib/state.ts';
import type { AppState } from '../web/lib/state.ts';
import type { VaultDetail } from '../web/lib/vault.ts';
import { accruedYield, defaultDepositorFilter, parseMinDeposit, plainNumber, submitVaultEdit } from '../web/lib/vault.ts';
import { createRequest, requestCreatedAction } from '../web/lib/requests.ts';
import type { ApprovalRequest } from '../web/lib/requests.ts';
import { VAULT_TEXT, vaultEditBody, vaultHtml } from '../web/views/vault.ts';
import type { VaultViewInput } from '../web/views/vault.ts';

type Sample = typeof SAMPLE;
const clone = (): Sample => structuredClone(SAMPLE);

function input(patch: Partial<VaultViewInput> = {}, d: Sample = clone()): VaultViewInput {
  return {
    id: 'VLT-001',
    vaults: d.vaults,
    depositors: d.depositors,
    gates: d.gates,
    requests: d.requests,
    tab: 'Overview',
    filter: defaultDepositorFilter(),
    ...patch,
  };
}

const NOW = Date.parse('2026-12-16T00:12:34Z');
const app = (role: AppState['role'] = 'ops'): AppState => ({ ...createState(), role });

test('AC5 (Q42): 머리 버튼 id는 차례로 vault-csv, vault-edit, vault-exposed, vault-newdep', () => {
  const html = vaultHtml(input());
  const acts = /<div class="acts">(.*?)<\/div><\/header>/.exec(html)?.[1] ?? '';
  assert.deepEqual(
    Array.from(acts.matchAll(/<button[^>]*id="([^"]*)"[^>]*>(.*?)<\/button>/g), (m) => [m[1], m[2]]),
    [
      ['vault-csv', 'Export CSV'],
      ['vault-edit', 'Edit'],
      ['vault-exposed', 'Exposed OFF'],
      ['vault-newdep', 'Close to new deposits'],
    ],
  );
});

test('AC24 (Q47): Depositors 검색 칸 id는 dq, Hold 선택 상자 id는 dh', () => {
  const html = vaultHtml(input({ tab: 'Depositors' }));
  assert.match(html, /<input type="text" id="dq"/);
  assert.match(html, /<select[^>]*id="dh"/);
});

test('AC27 AC37 EX46 (Q41): 손실도 천 단위 구분 "-1,234.00", bad 토큰 색', () => {
  assert.deepEqual(accruedYield(8766, 10000), { text: '-1,234.00', tone: 'bad' });
  const d = clone();
  const c = d.depositors['VLT-001'][2];
  if (!c) throw new Error('INV-0233 없음');
  assert.equal(c.inv, 'INV-0233');
  assert.equal(c.prin, 10000);
  c.cur = 8766;
  const html = vaultHtml(input({ tab: 'Depositors' }, d));
  assert.match(html, /<td class="t-bad">-1,234.00<\/td>/);
  assert.match(html, /<td class="t-ok">\+3,912.30<\/td>/);
});

test('AC29 (Q42): en, em에 required 속성, 제출 버튼 id는 vault-edit-submit, form 없음', () => {
  const body = vaultEditBody({ name: 'Hanwha Earn Vault', min: 10000 });
  assert.match(body, /<input type="text" id="en"[^>]* required>/);
  assert.match(body, /<input type="text" id="em"[^>]* required>/);
  assert.match(body, /<button type="button" class="btn p" id="vault-edit-submit"[^>]*>Submit for approval<\/button>/);
  assert.doesNotMatch(body, /<form/);
});

test('AC31 EX44 (Q37): 전각 숫자 등 ASCII 밖의 숫자는 형식이 맞지 않는 값으로 거절', () => {
  for (const s of ['２００００', '２0000', '٢٠٠٠٠', '20000.５']) assert.equal(parseMinDeposit(s), null, s);
  const s = app('ops');
  const before = JSON.stringify(s.data.requests);
  assert.deepEqual(submitVaultEdit(s, 'VLT-001', 'Vault X', '２００００', NOW), { kind: 'invalid', field: 'em' });
  assert.equal(JSON.stringify(s.data.requests), before);
  assert.equal(s.data.seq.req, 13);
  assert.equal(VAULT_TEXT.amount, 'Enter a positive amount');
});

test('AC58 EX43 (Q36): 16자리를 넘는 정수와 Infinity가 되는 값도 거절하지 않는다', () => {
  const s = app('ops');
  assert.equal(s.data.seq.req, 13);
  const r = submitVaultEdit(s, 'VLT-001', 'Vault X', '12345678901234567890', NOW);
  assert.equal(r.kind, 'created');
  assert.equal((s.data.requests as ApprovalRequest[])[0]?.payload['min'], 12345678901234567000);
  assert.equal((s.data.requests as ApprovalRequest[])[0]?.payload['min'], Number('12345678901234567890'));
  assert.equal(s.data.requests[0]?.summary, 'Hanwha Earn Vault · name Vault X · min 12,345,678,901,234,567,000');

  const s2 = app('ops');
  const r2 = submitVaultEdit(s2, 'VLT-001', 'Vault X', `1${'0'.repeat(400)}`, NOW);
  assert.equal(r2.kind, 'created');
  assert.equal((s2.data.requests as ApprovalRequest[])[0]?.payload['min'], Infinity);
  assert.equal(s2.data.requests[0]?.summary, 'Hanwha Earn Vault · name Vault X · min ∞');
});

test('AC58 (Q36): Min Deposit 칸(em)에는 maxlength가 없다', () => {
  const body = vaultEditBody({ name: 'Hanwha Earn Vault', min: 10000 });
  const em = /<input[^>]*id="em"[^>]*>/.exec(body)?.[0] ?? '';
  assert.notEqual(em, '');
  assert.doesNotMatch(em, /maxlength/);
});

test('AC59 EX45 (Q38): em에 미리 채운 min은 지수 표기 없는 십진 글자', () => {
  const cases: Array<[number, string]> = [
    [10000, '10000'],
    [1e21, '1000000000000000000000'],
    [0, '0'],
    [-5, '-5'],
  ];
  for (const [min, want] of cases) {
    assert.equal(plainNumber(min), want, String(min));
    const d = clone();
    const v = d.vaults.find((x) => x.id === 'VLT-001') as VaultDetail;
    v.min = min;
    assert.match(vaultEditBody(v), new RegExp(`id="em" inputmode="decimal" value="${want}"`), String(min));
  }
  assert.equal(plainNumber(-1e21), '-1000000000000000000000');
  assert.equal(plainNumber(-0.25), '-0.25');
});

test('AC60 EX47 (Q39): 요청 유형 표에 없는 type도 만들고, 감사 기록 label은 type 값 그대로', () => {
  const s = app('ops');
  const first = s.data.requests[0]?.id;
  const id = createRequest(s, { type: 'unknown_type', target: 'X-1', summary: 's', payload: {} }, NOW);
  assert.equal(id, 'REQ-L-0013');
  assert.equal(s.data.requests[0]?.id, 'REQ-L-0013');
  assert.equal((s.data.requests[0] as ApprovalRequest).type, 'unknown_type');
  assert.equal(s.data.requests[1]?.id, first);
  assert.equal(s.data.seq.req, 14);
  assert.equal(requestCreatedAction('unknown_type'), 'Request created · unknown_type');
});

test('AC65 (Q46): 머리 page-head/ph-main 틀, 요약 stats 묶음, 필터 card 안 filters, 모달 입력 filters vault-edit', () => {
  const ov = vaultHtml(input());
  assert.match(ov, /^<header class="page-head"><div class="ph-main"><button type="button" class="back"[^>]*>← Vaults<\/button><div class="ph-title"><h1[^>]*>.*?<\/h1>.*?<\/div><div class="sub">.*?<\/div><\/div><div class="acts">.*?<\/div><\/header>/);
  assert.match(ov, /<div class="stats">(<div class="stat">.*?<\/div><\/div>){5}<\/div>/);
  const dp = vaultHtml(input({ tab: 'Depositors' }));
  assert.match(dp, /<div class="stats">(<div class="stat">.*?<\/div><\/div>){2}<\/div>/);
  assert.match(dp, /<section class="card"><div class="filters" data-filters>.*id="dq".*id="dh".*?<\/div><\/section>/);
  const body = vaultEditBody({ name: 'N', min: 1 });
  assert.match(body, /^<div class="filters vault-edit">.*id="en".*id="em".*<\/div><div class="mf">/);
});
