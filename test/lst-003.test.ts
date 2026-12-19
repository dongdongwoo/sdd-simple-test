// LST-003 Lending Settings › 승인 담보 추가 · 제거 단위 테스트. 입력 검사, 요청 생성, 모달 본문, 승인 반영 뒤 화면을 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { AppState, RoleKey } from '../web/lib/state.ts';
import { createState } from '../web/lib/state.ts';
import type { CaForm } from '../web/lib/collateral.ts';
import {
  CA_MAX_LEN,
  CA_TEXT,
  affectedCount,
  checkAdd,
  isBlankReason,
  removeBanner,
  removeSummary,
  removeTitle,
  submitAdd,
  submitRemove,
} from '../web/lib/collateral.ts';
import { CA_IDS, addBody, issuerFieldHtml, removeBody } from '../web/views/collateral.ts';
import { modalFrame } from '../web/views/components.ts';
import { settingsHtml } from '../web/views/settings.ts';
import { STALE_TOAST, approveRequest, rejectRequest, typeInfo } from '../web/lib/review.ts';
import { requestCreatedToast } from '../web/lib/requests.ts';

const NOW = Date.parse('2026-12-19T10:15:00.000Z');

function st(role: RoleKey = 'ops'): AppState {
  const s = createState();
  s.role = role;
  return s;
}

const EX1: CaForm = { a: 'APLD', type: 'External', issuer: 'Ondo', oracle: 'Chainlink · 0x88a1…', max: '35', a1: '40', a2: '45' };
const form = (o: Partial<CaForm> = {}): CaForm => ({ ...EX1, ...o });

/** 요청 목록 · 감사 기록 · 요청 번호 스냅샷. */
function snap(s: AppState): string {
  return JSON.stringify({ r: s.data.requests, a: s.data.audit, q: s.data.seq });
}

function text(html: string): string {
  return html.replace(/<[^>]*>/g, '');
}

/** 승인 담보 표의 행(Collateral, Status 글자, [Remove] 유무). */
function rows(s: AppState): Array<{ a: string; status: string; remove: boolean }> {
  const h = settingsHtml(s.data);
  const sec = /<section class="card lst-card lst-collat">([\s\S]*?)<\/section>/.exec(h)?.[1] ?? '';
  const body = /<tbody>([\s\S]*?)<\/tbody>/.exec(sec)?.[1] ?? '';
  return Array.from(body.matchAll(/<tr>([\s\S]*?)<\/tr>/g)).map((m) => {
    const tds = Array.from((m[1] as string).matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)).map((x) => x[1] as string);
    return { a: text(tds[0] ?? ''), status: text(tds[6] ?? ''), remove: /data-action="lst-remove-collateral"/.test(tds[7] ?? '') };
  });
}

/** 승인 확인 항목을 모두 체크하고 승인한다. */
function approve(s: AppState, id: string, role: RoleKey = 'co'): ReturnType<typeof approveRequest> {
  const prev = s.role;
  s.role = role;
  const r = s.data.requests.find((x) => x.id === id);
  assert.ok(r);
  const res = approveRequest(s, id, typeInfo(r.type).checks.map(() => true), NOW);
  s.role = prev;
  return res;
}

// ---- Add collateral 모달 본문 ----

test('AC1 AC2 AC3 AC32: Add collateral 본문은 입력 칸 7개를 순서대로 빈 칸으로 그리고 Cancel · Submit for approval이 있다', () => {
  const h = modalFrame(CA_TEXT.addTitle, addBody());
  assert.match(h, /<h2 id="modal-title">Add collateral<\/h2>/);
  assert.match(h, /data-modal="close" aria-label="Close">✕</);
  const ids = Array.from(h.matchAll(/<(?:input|select|textarea)[^>]*id="([^"]+)"/g)).map((m) => m[1]);
  assert.deepEqual(ids, ['ca', 'ct', 'ci', 'co', 'cm', 'c1', 'c2']);
  assert.match(h, /<input type="text" id="ca" value="" maxlength="500">/);
  assert.match(h, /<input type="text" id="ci" value="" maxlength="500">/);
  assert.match(h, /<input type="text" id="co" value="" maxlength="500">/);
  for (const id of ['cm', 'c1', 'c2']) assert.match(h, new RegExp(`<input type="number" step="any" id="${id}" value="">`));
  const labels = Array.from(h.matchAll(/<label for="([^"]+)">([^<]*)(<span class="req">\*<\/span>)?<\/label>/g)).map((m) => [m[1], m[2]?.trim(), Boolean(m[3])]);
  assert.deepEqual(labels, [
    ['ca', 'Collateral', true],
    ['ct', 'Issuer type', true],
    ['ci', 'Issuer', false],
    ['co', 'Oracle', true],
    ['cm', 'Max Borrow LTV %', true],
    ['c1', 'Alert 1 LTV %', true],
    ['c2', 'Alert 2 LTV %', true],
  ]);
  const opts = Array.from(h.matchAll(/<option value="([^"]*)"( selected)?>([^<]*)<\/option>/g)).map((m) => [m[1], m[3], Boolean(m[2])]);
  assert.deepEqual(opts, [
    ['', 'Select…', true],
    ['DAP-issued', 'DAP-issued', false],
    ['External', 'External', false],
  ]);
  assert.doesNotMatch(/<input[^>]*id="ci"[^>]*>/.exec(h)?.[0] ?? '', /disabled/);
  assert.ok(h.includes(`<div class="mb"><div class="ca-fields"><div class="f"><label for="ca">`));
  assert.ok(h.includes(`<div id="ca-issuer">${issuerFieldHtml('', '')}</div>`));
  assert.ok(h.includes(`</div></div><div class="mf">`));
  assert.ok(h.includes('<select id="ct"><option value="" selected>Select…</option><option value="DAP-issued">DAP-issued</option><option value="External">External</option></select>'));
  assert.match(h, /<div class="mf"><button type="button" class="btn" id="ca-cancel" data-modal="cancel">Cancel<\/button><button type="button" class="btn p" id="ca-submit" data-action="ca-submit">Submit for approval<\/button><\/div>/);
});

test('AC33 AC46 AC47: Issuer 칸은 DAP-issued면 비우고 disabled · 옆 글자, External이면 필수 표시, 선택 없음이면 활성 · 표시 없음', () => {
  const dap = issuerFieldHtml('DAP-issued', 'Ondo');
  assert.match(dap, /<input type="text" id="ci" value="" maxlength="500" disabled><span class="why">DAP-issued<\/span>/);
  assert.doesNotMatch(dap, /class="req"/);
  const ext = issuerFieldHtml('External', '');
  assert.equal(
    ext,
    '<div class="f"><label for="ci">Issuer <span class="req">*</span></label><div class="ca-issuer-in"><input type="text" id="ci" value="" maxlength="500"></div></div>',
  );
  assert.match(ext, /<input type="text" id="ci" value="" maxlength="500">/);
  assert.doesNotMatch(ext, /disabled|DAP-issued/);
  assert.match(ext, /<label for="ci">Issuer <span class="req">\*<\/span><\/label>/);
  const none = issuerFieldHtml('', 'x<y');
  assert.match(none, /<input type="text" id="ci" value="x&lt;y" maxlength="500">/);
  assert.doesNotMatch(none, /disabled|DAP-issued|class="req"/);
});

// ---- Add collateral 검사와 요청 ----

test('AC6 AC7 AC8 AC9 AC10 AC11 EX1 EX2: EX1 제출로 REQ-L-0013 collat_add 요청과 감사 기록이 생긴다', () => {
  const s = st();
  const r = submitAdd(s, form(), NOW);
  assert.deepEqual(r, { kind: 'created', id: 'REQ-L-0013' });
  assert.equal(s.data.requests.length, 2);
  const q = s.data.requests[0];
  assert.deepEqual(q, {
    id: 'REQ-L-0013',
    type: 'collat_add',
    target: 'APLD',
    summary: 'Add APLD · External · 35/40/45',
    payload: { a: 'APLD', type: 'External', issuer: 'Ondo', oracle: 'Chainlink · 0x88a1…', max: 35, a1: 40, a2: 45 },
    by: 'ops',
    at: '11-17 08:15',
    status: 'In Review',
  });
  assert.ok(!('feed' in (q?.payload ?? {})));
  assert.equal(s.data.seq.req, 14);
  assert.equal(s.data.audit.length, 1);
  const a = s.data.audit[0];
  assert.deepEqual(
    { who: a?.who, role: a?.role, action: a?.action, target: a?.target, reason: a?.reason },
    { who: 'Ops Lee', role: 'Ops · requester', action: 'Request created · Approved collateral add', target: 'APLD', reason: 'Add APLD · External · 35/40/45' },
  );
  assert.equal(requestCreatedToast('REQ-L-0013'), 'REQ-L-0013 created — waiting in Approvals › Lending');
});

test('AC4 EX3 EX4: 순서가 맞지 않으면(같은 값 포함) 순서 토스트, 아무것도 바뀌지 않는다', () => {
  for (const o of [{ max: '40' }, { a1: '45', a2: '40' }, { a1: '45', a2: '45' }]) {
    const s = st();
    const before = snap(s);
    assert.deepEqual(submitAdd(s, form(o), NOW), { kind: 'invalid', message: 'Steps must increase: Max < Alert 1 < Alert 2' });
    assert.equal(snap(s), before);
  }
});

test('AC5 EX5: 순서는 숫자로 비교한다(9 < 10)', () => {
  const c = checkAdd(form({ max: '9', a1: '10' }));
  assert.ok(c.ok);
  assert.equal(c.summary, 'Add APLD · External · 9/10/45');
});

test('AC8 AC9 AC33 EX6: DAP-issued면 issuer는 빈 문자열(입력이 남아 있어도)', () => {
  const s = st();
  submitAdd(s, { a: 'XYZ', type: 'DAP-issued', issuer: '', oracle: 'Chainlink NAV', max: '40', a1: '45', a2: '50' }, NOW);
  assert.equal(s.data.requests[0]?.summary, 'Add XYZ · DAP-issued · 40/45/50');
  assert.equal((s.data.requests[0]?.payload as Record<string, unknown> | undefined)?.['issuer'], '');
  const c = checkAdd({ a: 'XYZ', type: 'DAP-issued', issuer: 'leftover', oracle: 'o', max: '40', a1: '45', a2: '50' });
  assert.ok(c.ok);
  assert.equal(c.payload.issuer, '');
});

test('AC31 EX16: Collateral · Issuer · Oracle은 앞뒤 공백을 지우고 가운데 공백은 둔다', () => {
  const s = st();
  submitAdd(s, form({ a: '  APLD ', issuer: ' Ondo', oracle: 'Chainlink · 0x88a1… ' }), NOW);
  const q = s.data.requests[0];
  assert.equal(q?.target, 'APLD');
  assert.equal(q?.summary, 'Add APLD · External · 35/40/45');
  assert.deepEqual(q?.payload, { a: 'APLD', type: 'External', issuer: 'Ondo', oracle: 'Chainlink · 0x88a1…', max: 35, a1: 40, a2: 45 });
  const c = checkAdd(form({ a: '\tA B\u3000', issuer: ' I  J ' }));
  assert.ok(c.ok);
  assert.equal(c.payload.a, 'A B');
  assert.equal(c.payload.issuer, 'I  J');
});

test('AC28 EX17 EX18 EX19: 필수 칸이 trim 뒤 비면 "Fill in all required fields", 아무것도 바뀌지 않는다', () => {
  const cases: Partial<CaForm>[] = [
    { a: '  ' },
    { type: '' },
    { type: ' ' },
    { oracle: '   ' },
    { max: '' },
    { max: '  ' },
    { a1: ' ' },
    { a2: '' },
    { a2: '\t' },
    { issuer: '' },
    { issuer: '  ' },
  ];
  for (const o of cases) {
    const s = st();
    const before = snap(s);
    assert.deepEqual(submitAdd(s, form(o), NOW), { kind: 'invalid', message: 'Fill in all required fields' }, JSON.stringify(o));
    assert.equal(snap(s), before);
  }
  // DAP-issued면 Issuer가 비어도 필수 칸 검사에 걸리지 않는다.
  assert.ok(checkAdd(form({ type: 'DAP-issued', issuer: '' })).ok);
  // 선택 없음이면 Issuer가 비어도 Issuer 때문에 걸리지는 않지만 Issuer type 때문에 걸린다.
  assert.deepEqual(checkAdd(form({ type: '', issuer: '' })), { ok: false, message: 'Fill in all required fields' });
});

test('AC29 EX20 EX21 EX22: LTV가 0 초과 100 미만이 아니면 범위 토스트, 소수는 통과', () => {
  for (const o of [{ max: '0' }, { max: '-5' }, { a2: '100' }, { a2: '1e309' }, { a1: 'abc' }, { a2: '120' }]) {
    const s = st();
    const before = snap(s);
    assert.deepEqual(submitAdd(s, form(o), NOW), { kind: 'invalid', message: 'LTV steps must be above 0% and below 100%' }, JSON.stringify(o));
    assert.equal(snap(s), before);
  }
  const s = st();
  submitAdd(s, form({ max: '35.5' }), NOW);
  assert.equal(s.data.requests[0]?.summary, 'Add APLD · External · 35.5/40/45');
  assert.equal(s.data.requests[0]?.payload['max'], 35.5);
});

test('AC30 EX23 EX24: 필수 칸 → 범위 → 순서 차례로 첫 사유 하나', () => {
  assert.deepEqual(checkAdd(form({ a: '', max: '120' })), { ok: false, message: CA_TEXT.required });
  assert.deepEqual(checkAdd(form({ max: '120' })), { ok: false, message: CA_TEXT.range });
  assert.deepEqual(checkAdd(form({ max: '50' })), { ok: false, message: CA_TEXT.order });
});

test('AC37 EX25: 이미 있는 이름 · 검토 중인 추가와 같은 이름 · Removed 이름도 거절하지 않는다', () => {
  const s = st();
  const r = submitAdd(s, { a: 'ACRED', type: 'DAP-issued', issuer: '', oracle: 'Chainlink NAV', max: '40', a1: '45', a2: '50' }, NOW);
  assert.deepEqual(r, { kind: 'created', id: 'REQ-L-0013' });
  assert.equal(s.data.requests[0]?.target, 'ACRED');
  assert.equal(s.data.requests[0]?.summary, 'Add ACRED · DAP-issued · 40/45/50');
  assert.deepEqual(submitAdd(s, form({ a: 'ACRED', type: 'DAP-issued' }), NOW), { kind: 'created', id: 'REQ-L-0014' });
  (s.data.collat[1] as { status: string }).status = 'Removed';
  assert.deepEqual(submitAdd(s, form({ a: 'BUIDL' }), NOW), { kind: 'created', id: 'REQ-L-0015' });
});

test('AC7: seq.req가 10000 이상이면 자르지 않는다', () => {
  const s = st();
  s.data.seq.req = 10000;
  assert.deepEqual(submitAdd(s, form(), NOW), { kind: 'created', id: 'REQ-L-10000' });
  assert.equal(s.data.seq.req, 10001);
  s.data.seq.req = 7;
  assert.deepEqual(submitRemove(s, 'BUIDL', 'x', NOW), { kind: 'created', id: 'REQ-L-0007' });
  assert.equal(s.data.seq.req, 8);
});

test('AC35 EX29: appr · co도 요청을 만들고 by · who · role은 그 역할 값이다', () => {
  const s = st('appr');
  submitAdd(s, form(), NOW);
  assert.equal(s.data.requests[0]?.by, 'appr');
  assert.equal(s.data.audit[0]?.who, 'Sara Kim');
  assert.equal(s.data.audit[0]?.role, 'Approver');
  const c = st('co');
  submitRemove(c, 'BUIDL', 'r', NOW);
  assert.equal(c.data.requests[0]?.by, 'co');
  assert.equal(c.data.audit[0]?.who, 'Dana Park');
});

// ---- Remove 모달 ----

test('AC13 AC14 AC15 EX7 EX8 EX9: Remove 제목 · Active 마켓 수 배너 · Reason 칸', () => {
  const s = st();
  assert.equal(removeTitle('ACRED'), 'Remove ACRED');
  assert.equal(affectedCount(s.data.markets, 'ACRED'), 4);
  assert.equal(affectedCount(s.data.markets, 'BUIDL'), 1);
  assert.equal(affectedCount(s.data.markets, 'tAAPL'), 1);
  assert.equal(affectedCount(s.data.markets, 'NONE'), 0);
  const h = modalFrame(removeTitle('ACRED'), removeBody('ACRED', 4));
  assert.match(h, /<h2 id="modal-title">Remove ACRED<\/h2>/);
  assert.match(h, /<div class="banner warn cr-banner">On approval, 4 market\(s\) using ACRED switch to New Borrow Blocked\. Existing positions stay\.<\/div>/);
  assert.match(h, /<label for="cr">Reason <span class="req">\*<\/span><\/label><textarea id="cr" rows="4" maxlength="500" required><\/textarea>/);
  assert.equal((h.match(/<textarea/g) ?? []).length, 1);
  assert.equal((h.match(/<input|<select/g) ?? []).length, 0);
  assert.match(h, /id="cr-cancel" data-modal="cancel">Cancel<\/button><button type="button" class="btn p" id="cr-submit" data-action="cr-submit">Submit for approval<\/button>/);
  assert.equal(removeBanner('BUIDL', 1), 'On approval, 1 market(s) using BUIDL switch to New Borrow Blocked. Existing positions stay.');
});

test('AC14: n은 저장된 status가 Active인 마켓만 세고 blocked · exposed · 만기와 무관하다', () => {
  const ms = [
    { col: 'X', lltv: 50, status: 'Active', blocked: true, exposed: false },
    { col: 'X', lltv: 50, status: 'Unregistered', blocked: false, exposed: true },
    { col: 'X', lltv: 50, status: 'Active', blocked: false, exposed: true },
    { col: 'Y', lltv: 50, status: 'Active', blocked: false, exposed: false },
  ];
  assert.equal(affectedCount(ms, 'X'), 2);
});

test('AC16 EX10 EX28: Reason이 trim 뒤 비면 "Enter a reason", 아무것도 바뀌지 않는다', () => {
  for (const raw of ['', '   ', '\t', '\n\n', '\u3000\n', ' \u3000 ']) {
    const s = st();
    const before = snap(s);
    assert.ok(isBlankReason(raw));
    assert.deepEqual(submitRemove(s, 'ACRED', raw, NOW), { kind: 'invalid', message: 'Enter a reason' });
    assert.equal(snap(s), before);
  }
});

test('AC10 AC11 AC17 AC18 EX11: BUIDL Remove로 collat_remove 요청과 감사 기록', () => {
  const s = st();
  assert.deepEqual(submitRemove(s, 'BUIDL', 'Issuer terms ended', NOW), { kind: 'created', id: 'REQ-L-0013' });
  assert.deepEqual(s.data.requests[0], {
    id: 'REQ-L-0013',
    type: 'collat_remove',
    target: 'BUIDL',
    summary: 'Remove BUIDL · Issuer terms ended',
    payload: { a: 'BUIDL' },
    by: 'ops',
    at: '11-17 08:15',
    status: 'In Review',
  });
  assert.equal(s.data.seq.req, 14);
  assert.equal(s.data.audit[0]?.action, 'Request created · Approved collateral remove');
  assert.equal(s.data.audit[0]?.target, 'BUIDL');
  assert.equal(s.data.audit[0]?.reason, 'Remove BUIDL · Issuer terms ended');
});

test('AC18 EX12 EX27 EX33 EX37: 줄바꿈은 공백 하나로 바꾸고 앞뒤 공백을 지운다', () => {
  assert.equal(removeSummary('BUIDL', ' x '), 'Remove BUIDL · x');
  assert.equal(removeSummary('BUIDL', 'line1\nline2'), 'Remove BUIDL · line1 line2');
  assert.equal(removeSummary('BUIDL', '  Issuer terms ended \n'), 'Remove BUIDL · Issuer terms ended');
  assert.equal(removeSummary('BUIDL', 'a\nb'), 'Remove BUIDL · a b');
  assert.equal(removeSummary('BUIDL', 'a\n\nb  c'), 'Remove BUIDL · a  b  c');
  const s = st();
  submitAdd(s, form(), NOW);
  submitRemove(s, 'BUIDL', ' x ', NOW);
  assert.deepEqual(
    s.data.requests.map((r) => r.id),
    ['REQ-L-0014', 'REQ-L-0013', 'REQ-L-0012'],
  );
  assert.equal(s.data.requests[0]?.summary, 'Remove BUIDL · x');
  assert.equal(s.data.seq.req, 15);
});

test('AC20: 제목 · 배너 · 입력 칸의 HTML 특수 문자는 글자 그대로', () => {
  const a = `<b>&"'`;
  const h = modalFrame(removeTitle(a), removeBody(a, 0));
  assert.ok(!h.includes('<b>'));
  assert.match(h, /Remove &lt;b&gt;&amp;&quot;&#39;/);
  assert.match(h, /using &lt;b&gt;&amp;&quot;&#39; switch/);
  assert.match(issuerFieldHtml('External', `"><x>`), /value="&quot;&gt;&lt;x&gt;"/);
});

test('AC38: Collateral · Issuer · Oracle · Reason 칸의 maxlength는 500', () => {
  assert.equal(CA_MAX_LEN, 500);
  const h = addBody() + removeBody('A', 0);
  for (const id of [CA_IDS.a, CA_IDS.issuer, CA_IDS.oracle, CA_IDS.reason]) {
    assert.match(h, new RegExp(`id="${id}"[^>]*maxlength="500"`), id);
  }
});

// ---- 표의 [Remove]와 승인 반영(APR-002) ----

test('AC27 AC34 EX15 EX26: 제거 요청 직후 BUIDL은 Removal pending · [Remove] 없음, ACRED는 LTV 요청이 있어도 [Remove]', () => {
  const s = st();
  assert.equal(rows(s).find((r) => r.a === 'ACRED')?.remove, true);
  submitRemove(s, 'BUIDL', 'Issuer terms ended', NOW);
  assert.deepEqual(rows(s), [
    { a: 'ACRED', status: 'Approved', remove: true },
    { a: 'BUIDL', status: 'Removal pending', remove: false },
    { a: 'tAAPL', status: 'Approved', remove: true },
  ]);
  submitRemove(s, 'ACRED', 'Program closed', NOW);
  assert.equal(s.data.requests[0]?.summary, 'Remove ACRED · Program closed');
  assert.deepEqual(
    s.data.requests.map((r) => r.id),
    ['REQ-L-0014', 'REQ-L-0013', 'REQ-L-0012'],
  );
});

test('AC21 AC26 EX13: 추가 승인 뒤 collat 맨 뒤에 Approved 행, 표의 마지막 행, setHist 맨 앞', () => {
  const s = st();
  submitAdd(s, form(), NOW);
  assert.deepEqual(approve(s, 'REQ-L-0013'), { kind: 'ok' });
  assert.equal(s.data.collat.length, 4);
  assert.deepEqual(s.data.collat[3], { a: 'APLD', type: 'External', issuer: 'Ondo', oracle: 'Chainlink · 0x88a1…', max: 35, a1: 40, a2: 45, status: 'Approved' });
  const h = settingsHtml(s.data);
  assert.match(h, /<tr><td class="b">APLD<\/td><td>External · Ondo<\/td><td>35%<\/td><td>40%<\/td><td>45%<\/td><td>0<\/td><td><span class="badge ok">Approved<\/span><\/td><td><button[^>]*data-action="lst-remove-collateral" data-value="APLD">Remove<\/button><\/td><\/tr>/);
  assert.equal(s.data.setHist.length, 4);
  const h0 = s.data.setHist[0];
  assert.deepEqual(
    { id: h0?.id, item: h0?.item, chg: h0?.chg, by: h0?.by, ap: h0?.ap, from: h0?.from },
    { id: 'REQ-L-0013', item: 'Approved collateral', chg: 'Add APLD · External · 35/40/45', by: 'Ops Lee', ap: 'Dana Park', from: 'Max Borrow: takes after approval · Grade and alerts: after customer notice' },
  );
});

test('AC22 AC23 AC25 AC26 EX14: 제거 승인 뒤 Removed로 남고 Active 마켓만 막히며 포지션은 그대로', () => {
  const s = st();
  submitRemove(s, 'BUIDL', 'Issuer terms ended', NOW);
  const posBefore = JSON.stringify(s.data.positions);
  const others = JSON.stringify(s.data.markets.filter((m) => !(m.col === 'BUIDL' && m.status === 'Active')));
  assert.deepEqual(approve(s, 'REQ-L-0013'), { kind: 'ok' });
  assert.equal(s.data.collat.length, 3);
  assert.equal(s.data.collat[1]?.status, 'Removed');
  assert.deepEqual(rows(s)[1], { a: 'BUIDL', status: 'Removed', remove: false });
  assert.equal(s.data.markets.find((m) => m.id === 'MKT-0309B')?.blocked, true);
  assert.equal(JSON.stringify(s.data.markets.filter((m) => !(m.col === 'BUIDL' && m.status === 'Active'))), others);
  assert.equal(JSON.stringify(s.data.positions), posBefore);
  assert.equal(s.data.setHist[0]?.chg, 'Remove BUIDL · Issuer terms ended');
  assert.equal(s.data.setHist[0]?.ap, 'Dana Park');
});

test('AC22: ACRED 제거 승인은 반영 시점의 Active 마켓을 막는다', () => {
  const s = st();
  submitRemove(s, 'ACRED', 'r', NOW);
  approve(s, 'REQ-L-0013');
  const blocked = s.data.markets.filter((m) => m.col === 'ACRED').map((m) => [m.id, m.status, m.blocked]);
  for (const [id, status, b] of blocked) if (status === 'Active') assert.equal(b, true, String(id));
  assert.equal(s.data.requests[0]?.payload['a'], 'ACRED');
  assert.deepEqual(Object.keys(s.data.requests[0]?.payload ?? {}), ['a']);
});

test('AC24: 반려되면 collat과 markets는 그대로', () => {
  for (const make of [(s: AppState) => submitAdd(s, form(), NOW), (s: AppState) => submitRemove(s, 'BUIDL', 'r', NOW)]) {
    const s = st();
    make(s);
    const before = JSON.stringify({ c: s.data.collat, m: s.data.markets });
    s.role = 'co';
    assert.equal(rejectRequest(s, 'REQ-L-0013', 'Not needed for now', NOW).kind, 'ok');
    assert.equal(JSON.stringify({ c: s.data.collat, m: s.data.markets }), before);
  }
});

test('AC48 AC49 EX38 EX39: 같은 이름 담보가 여럿일 때 Removal pending은 모든 행, 제거는 첫 원소만, 첫 원소가 Removed면 아무것도 바꾸지 않는다', () => {
  const s = st();
  submitAdd(s, { a: 'ACRED', type: 'DAP-issued', issuer: '', oracle: 'Chainlink NAV', max: '40', a1: '45', a2: '50' }, NOW);
  assert.deepEqual(approve(s, 'REQ-L-0013'), { kind: 'ok' });
  assert.deepEqual(
    s.data.collat.map((c) => [c.a, c.status]),
    [
      ['ACRED', 'Approved'],
      ['BUIDL', 'Approved'],
      ['tAAPL', 'Approved'],
      ['ACRED', 'Approved'],
    ],
  );
  assert.equal(affectedCount(s.data.markets, 'ACRED'), 4);
  submitRemove(s, 'ACRED', 'Duplicate', NOW);
  assert.equal(s.data.requests[0]?.id, 'REQ-L-0014');
  assert.equal(s.data.requests[0]?.summary, 'Remove ACRED · Duplicate');
  let r = rows(s);
  assert.deepEqual([r[0], r[3]], [
    { a: 'ACRED', status: 'Removal pending', remove: false },
    { a: 'ACRED', status: 'Removal pending', remove: false },
  ]);
  assert.deepEqual(approve(s, 'REQ-L-0014'), { kind: 'ok' });
  assert.equal(s.data.collat[0]?.status, 'Removed');
  assert.equal(s.data.collat[3]?.status, 'Approved');
  r = rows(s);
  assert.deepEqual([r[0], r[3]], [
    { a: 'ACRED', status: 'Removed', remove: false },
    { a: 'ACRED', status: 'Approved', remove: true },
  ]);
  for (const id of ['MKT-1031', 'MKT-1120', 'MKT-1209', 'MKT-0309A']) assert.equal(s.data.markets.find((m) => m.id === id)?.blocked, true, id);
  // EX39: 넷째 행으로 다시 제거 요청 → 승인 처리는 대상 확인에 걸린다.
  submitRemove(s, 'ACRED', 'Duplicate 2', NOW);
  assert.equal(s.data.requests[0]?.id, 'REQ-L-0015');
  assert.equal(s.data.requests[0]?.summary, 'Remove ACRED · Duplicate 2');
  r = rows(s);
  assert.deepEqual([r[0], r[3]], [
    { a: 'ACRED', status: 'Removal pending', remove: false },
    { a: 'ACRED', status: 'Removal pending', remove: false },
  ]);
  const before = JSON.stringify({ c: s.data.collat, m: s.data.markets, h: s.data.setHist, a: s.data.audit });
  assert.deepEqual(approve(s, 'REQ-L-0015'), { kind: 'stale' });
  assert.equal(STALE_TOAST, 'Changed by another action. Try again.');
  assert.equal(s.data.requests[0]?.status, 'In Review');
  assert.equal(JSON.stringify({ c: s.data.collat, m: s.data.markets, h: s.data.setHist, a: s.data.audit }), before);
});
