// APR-002 Approvals › Request 검토 · 승인 · 반려 단위 테스트. 화면 HTML 문자열, 판정, 승인 · 반려 처리, 요청 생성을 검사한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MANCK, RT } from '../web/data/sample.ts';
import type { AppState, Data, RoleKey } from '../web/lib/state.ts';
import { createState } from '../web/lib/state.ts';
import type { ReviewData, RvRequest } from '../web/lib/review.ts';
import {
  approveRequest,
  approvalDate,
  checkLabels,
  checksOf,
  detailTable,
  glv,
  nextGateId,
  nextVaultId,
  normalizeReason,
  rejectRequest,
  reviewGate,
  reviewStatusTone,
  targetStale,
} from '../web/lib/review.ts';
import { newReq, requestId } from '../web/lib/requests.ts';
import { REVIEW_IDS, checkId, rejectBody, rejectTitle, reviewHtml } from '../web/views/review.ts';
import { resolveRoute } from '../web/lib/route.ts';
import { notFoundHtml } from '../web/views/shell.ts';

const unesc = (s: string): string =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = (s: string): string => unesc(s.replace(/<[^>]+>/g, ''));

// 2026-11-17 08:00 UTC 기준 시각에 더해지는 경과분이 0이 되도록 한 시간의 배수를 쓴다.
const NOW = 3600000 * 5;

function st(role: RoleKey = 'appr'): AppState {
  const s = createState();
  s.role = role;
  return s;
}

function rd(s: AppState): ReviewData & Pick<Data, 'audit' | 'seq'> {
  return s.data;
}

/** 4.1 예시: 따로 적지 않은 필드는 by "ops", status "In Review"인 요청을 맨 앞에 더한다. */
function addReq(s: AppState, r: Partial<RvRequest> & { type: string; payload: Record<string, unknown> }): RvRequest {
  const req: RvRequest = { id: r.id ?? 'REQ-L-0100', type: r.type, target: r.target ?? 'T', summary: r.summary ?? 'S', payload: r.payload, by: r.by ?? 'ops', at: r.at ?? '11-17 09:00', status: r.status ?? 'In Review' };
  rd(s).requests.unshift(req);
  return req;
}

function all(type: string): boolean[] {
  return RT[type as keyof typeof RT].checks.map(() => true);
}

function html(s: AppState, id: string, checks?: readonly boolean[]): string {
  const r = rd(s).requests.find((x) => x.id === id);
  if (!r) throw new Error(id);
  return reviewHtml({ req: r, role: s.role, checks: checks ?? checksOf({}, r), data: rd(s) });
}

function snapshot(s: AppState): string {
  return JSON.stringify(s.data);
}

const h1 = (h: string): string => text(/<h1[^>]*>(.*?)<\/h1>/.exec(h)?.[1] ?? '');
const sub = (h: string): string => text(/<div class="sub">(.*?)<\/div>/.exec(h)?.[1] ?? '');
const statusBadge = (h: string): { tone: string; text: string } => {
  const m = /<div class="ph-title">.*?<span class="badge (\w+)">(.*?)<\/span>/.exec(h);
  return { tone: m?.[1] ?? '', text: text(m?.[2] ?? '') };
};
const btnTag = (h: string, id: string): string | null => new RegExp(`<button[^>]*id="${id}"[^>]*>`).exec(h)?.[0] ?? null;
const isDisabled = (tag: string | null): boolean => tag !== null && / disabled[ >]/.test(tag);
const whyAfter = (h: string, id: string): string | null => {
  const m = new RegExp(`id="${id}"[^>]*>[^<]*</button>( <span class="why">(.*?)</span>)?`).exec(h);
  return m?.[2] ?? null;
};
const checkInputs = (h: string): string[] => [...h.matchAll(/<input type="checkbox"[^>]*>/g)].map((m) => m[0]);
const checkRows = (h: string): string[] => [...h.matchAll(/<div class="chk-row">(.*?)<\/div>/g)].map((m) => m[1] ?? '');
const banners = (h: string): { tone: string; text: string }[] => [...h.matchAll(/<div class="banner (\w+)">(.*?)<\/div>/g)].map((m) => ({ tone: m[1] ?? '', text: text(m[2] ?? '') }));
const detailRows = (h: string): string[] => [...(/<tbody>(.*?)<\/tbody>/s.exec(h)?.[1] ?? '').matchAll(/<tr[^>]*>.*?<\/tr>/g)].map((m) => m[0]);
const cells = (row: string): string[] => [...row.matchAll(/<td[^>]*>(.*?)<\/td>/g)].map((m) => text(m[1] ?? ''));
const kv = (h: string): Record<string, string> =>
  Object.fromEntries([...h.matchAll(/<div class="kv-row"><span class="k">(.*?)<\/span><span class="v">(.*?)<\/span><\/div>/g)].map((m) => [text(m[1] ?? ''), text(m[2] ?? '')]));

// ---- 머리(R1) ----

test('AC1 AC2 AC3 EX1: 머리 H1 · 요약 줄 · 상태 배지(In Review warn)', () => {
  const h = html(st('ops'), 'REQ-L-0012');
  assert.equal(h1(h), 'Review · Lending Settings change');
  assert.equal(sub(h), 'REQ-L-0012 · ACRED LTV steps · requested by Ops Lee · 11-17 09:20');
  assert.deepEqual(statusBadge(h), { tone: 'warn', text: 'In Review' });
});

test('AC2 AC12: target과 summary는 esc()를 거친다', () => {
  const s = st('appr');
  addReq(s, { type: 'toggle_on', target: '<b>x</b>', summary: '<i>y</i>', payload: { kind: 'mblk', id: 'MKT-0309B' } });
  const h = html(s, 'REQ-L-0100');
  assert.ok(!h.includes('<b>x</b>'));
  assert.ok(!h.includes('<i>y</i>'));
  assert.ok(h.includes('&lt;b&gt;x&lt;/b&gt;'));
  assert.equal(kv(h)['Target'], '<b>x</b>');
  assert.equal(kv(h)['Change'], '<i>y</i>');
  assert.ok(sub(h).includes(' · <b>x</b> · '));
});

test('AC3: 배지 색조 Approved ok, Rejected bad, In Review warn', () => {
  assert.equal(reviewStatusTone('In Review'), 'warn');
  assert.equal(reviewStatusTone('Approved'), 'ok');
  assert.equal(reviewStatusTone('Rejected'), 'bad');
  const s = st('appr');
  rd(s).requests[0]!.status = 'Approved';
  assert.deepEqual(statusBadge(html(s, 'REQ-L-0012')), { tone: 'ok', text: 'Approved' });
  rd(s).requests[0]!.status = 'Rejected';
  assert.deepEqual(statusBadge(html(s, 'REQ-L-0012')), { tone: 'bad', text: 'Rejected' });
});

test('AC4: [← Approvals] 버튼에 고정 id와 동작이 있다', () => {
  const h = html(st('appr'), 'REQ-L-0012');
  assert.match(h, /<button type="button" class="back" id="rv-back" data-action="rv-back">← Approvals<\/button>/);
});

// ---- 버튼과 판정(R2, R3) ----

test('AC5 AC56: In Review가 아니면 버튼 · 안내 배너 · 짧은 글자가 없고 체크 상자는 비활성', () => {
  for (const status of ['Approved', 'Rejected']) {
    const s = st('appr');
    rd(s).requests[0]!.status = status;
    const h = html(s, 'REQ-L-0012');
    assert.equal(btnTag(h, REVIEW_IDS.reject), null);
    assert.equal(btnTag(h, REVIEW_IDS.approve), null);
    assert.ok(!h.includes('class="why"'));
    assert.deepEqual(banners(h).filter((b) => b.tone !== 'bad'), []);
    assert.ok(checkInputs(h).every((x) => / disabled/.test(x)));
  }
});

test('AC6 AC10 AC11 AC20 AC55 EX1: 본인 요청이면 모두 비활성, info 배너, 각 컨트롤 옆 "Own request"', () => {
  const h = html(st('ops'), 'REQ-L-0012');
  assert.ok(isDisabled(btnTag(h, REVIEW_IDS.reject)));
  assert.ok(isDisabled(btnTag(h, REVIEW_IDS.approve)));
  assert.deepEqual(banners(h), [{ tone: 'info', text: 'You cannot approve your own request.' }]);
  assert.equal(whyAfter(h, REVIEW_IDS.reject), 'Own request');
  assert.equal(whyAfter(h, REVIEW_IDS.approve), 'Own request');
  const rows = checkRows(h);
  assert.equal(rows.length, 3);
  assert.deepEqual(rows.map((r) => text(/<label[^>]*>(.*?)<\/label>/.exec(r)?.[1] ?? '')), ['Save check passes', 'Impact preview reviewed', 'Customer notice schedule checked']);
  for (const r of rows) {
    assert.match(r, / disabled/);
    assert.match(r, /<span class="why">Own request<\/span>/);
  }
});

test('AC7 AC10 AC11 AC20 AC55 EX2: 역할 불일치면 모두 비활성, "Needs Approver" 배너(info)와 짧은 글자', () => {
  const h = html(st('co'), 'REQ-L-0012');
  assert.ok(isDisabled(btnTag(h, REVIEW_IDS.reject)));
  assert.ok(isDisabled(btnTag(h, REVIEW_IDS.approve)));
  assert.deepEqual(banners(h), [{ tone: 'info', text: 'Needs Approver — switch the account at the top.' }]);
  assert.equal(whyAfter(h, REVIEW_IDS.reject), 'Needs Approver');
  assert.equal(whyAfter(h, REVIEW_IDS.approve), 'Needs Approver');
  for (const r of checkRows(h)) assert.match(r, / disabled.*<span class="why">Needs Approver<\/span>/);
});

test('AC10 AC55: 승인 역할이 co인 요청을 appr로 열면 "Needs Compliance Officer"', () => {
  const s = st('appr');
  addReq(s, { type: 'collat_remove', payload: { a: 'ACRED' } });
  const h = html(s, 'REQ-L-0100');
  assert.deepEqual(banners(h), [{ tone: 'info', text: 'Needs Compliance Officer — switch the account at the top.' }]);
  assert.equal(whyAfter(h, REVIEW_IDS.approve), 'Needs Compliance Officer');
  assert.equal(whyAfter(h, REVIEW_IDS.reject), 'Needs Compliance Officer');
});

test('AC8 AC10 AC11 AC19 AC55 EX3: 역할 일치 · 체크 없음이면 Reject 활성, Approve 비활성, neu 배너', () => {
  const h = html(st('appr'), 'REQ-L-0012');
  assert.ok(!isDisabled(btnTag(h, REVIEW_IDS.reject)));
  assert.ok(isDisabled(btnTag(h, REVIEW_IDS.approve)));
  assert.deepEqual(banners(h), [{ tone: 'neu', text: 'Check every item to approve.' }]);
  assert.equal(whyAfter(h, REVIEW_IDS.approve), 'Check all items');
  assert.equal(whyAfter(h, REVIEW_IDS.reject), null);
  const inputs = checkInputs(h);
  assert.equal(inputs.length, 3);
  for (const x of inputs) {
    assert.doesNotMatch(x, / disabled/);
    assert.doesNotMatch(x, / checked/);
  }
  assert.ok(checkRows(h).every((r) => !r.includes('class="why"')));
});

test('AC8 AC55 EX4: 1번, 2번만 체크하면 Approve 비활성', () => {
  const h = html(st('appr'), 'REQ-L-0012', [true, true, false]);
  assert.ok(isDisabled(btnTag(h, REVIEW_IDS.approve)));
  assert.deepEqual(banners(h), [{ tone: 'neu', text: 'Check every item to approve.' }]);
  assert.equal(whyAfter(h, REVIEW_IDS.approve), 'Check all items');
  assert.deepEqual(checkInputs(h).map((x) => / checked/.test(x)), [true, true, false]);
});

test('AC9 AC10 AC55 EX5: 모두 체크하고 저장 검사 통과면 Approve 활성, 배너와 글자 없음', () => {
  const h = html(st('appr'), 'REQ-L-0012', [true, true, true]);
  assert.ok(!isDisabled(btnTag(h, REVIEW_IDS.approve)));
  assert.deepEqual(banners(h), []);
  assert.equal(whyAfter(h, REVIEW_IDS.approve), null);
});

test('AC9 AC10 AC11 AC55 EX8: 저장 검사 실패면 Approve 비활성, "Auto checks failing."(neu), "Checks failing"', () => {
  const s = st('appr');
  rd(s).requests[0]!.payload = { kind: 'collat', a: 'ACRED', max: 40, a1: 45, a2: 56 };
  const h = html(s, 'REQ-L-0012', [true, true, true]);
  assert.ok(isDisabled(btnTag(h, REVIEW_IDS.approve)));
  assert.ok(!isDisabled(btnTag(h, REVIEW_IDS.reject)));
  assert.deepEqual(banners(h), [{ tone: 'neu', text: 'Auto checks failing.' }]);
  assert.equal(whyAfter(h, REVIEW_IDS.approve), 'Checks failing');
  assert.equal(whyAfter(h, REVIEW_IDS.reject), null);
});

test('AC10: 배너는 위에서부터 처음 맞는 조건 하나(본인 요청이 저장 검사 실패보다 먼저)', () => {
  const s = st('ops');
  rd(s).requests[0]!.payload = { kind: 'collat', a: 'ACRED', max: 40, a1: 45, a2: 56 };
  const g = reviewGate(rd(s).requests[0]!, 'ops', [false, false, false], rd(s));
  assert.equal(g.why?.text, 'You cannot approve your own request.');
  assert.equal(g.short, 'Own request');
  const g2 = reviewGate(rd(s).requests[0]!, 'appr', [false, false, false], rd(s));
  assert.equal(g2.why?.text, 'Auto checks failing.');
  assert.equal(g2.short, 'Checks failing');
});

test('AC42: In Review면 머리에 [Reject], [Approve] 순서, Approve는 주 버튼', () => {
  const h = html(st('appr'), 'REQ-L-0012');
  const rj = h.indexOf('id="rv-reject"');
  const ap = h.indexOf('id="rv-approve"');
  assert.ok(rj > 0 && ap > rj);
  assert.match(btnTag(h, REVIEW_IDS.approve) ?? '', /class="btn p"/);
  assert.match(btnTag(h, REVIEW_IDS.reject) ?? '', /class="btn"/);
});

// ---- Request 카드(R4) ----

test('AC12 AC13 EX6: Request 카드 값과 collat 표, 다른 행만 강조와 "Changed" 배지', () => {
  const h = html(st('appr'), 'REQ-L-0012');
  assert.deepEqual(kv(h), { Type: 'Lending Settings change', Target: 'ACRED LTV steps', Change: 'ACRED Alert 2 52% → 50%' });
  assert.match(h, /<thead><tr><th>Value<\/th><th>Current<\/th><th>Requested<\/th><\/tr><\/thead>/);
  const rows = detailRows(h);
  assert.deepEqual(rows.map(cells), [
    ['Max Borrow LTV', '40%', '40%'],
    ['Alert 1 LTV', '45%', '45%'],
    ['Alert 2 LTV', '52%', '50% Changed'],
  ]);
  assert.equal(rows.filter((r) => r.startsWith('<tr class="hl-warn"')).length, 1);
  assert.ok(rows[2]!.startsWith('<tr class="hl-warn"'));
  assert.match(rows[2]!, /50%\s*<span class="badge neu">Changed<\/span><\/td><\/tr>$/);
  assert.ok(!rows[0]!.includes('Changed') && !rows[1]!.includes('Changed'));
});

test('AC13 EX7: Current는 그리는 시점의 데이터 값이라 승인 뒤 강조와 배지가 없다', () => {
  const s = st('appr');
  assert.deepEqual(approveRequest(s, 'REQ-L-0012', [true, true, true], NOW), { kind: 'ok' });
  const rows = detailRows(html(s, 'REQ-L-0012'));
  assert.deepEqual(cells(rows[2]!), ['Alert 2 LTV', '50%', '50%']);
  assert.ok(rows.every((r) => !r.includes('hl-warn') && !r.includes('Changed')));
});

test('AC14 EX18: mins 표는 payload.g 키마다 한 행, glv 표시, 다른 행 강조와 배지', () => {
  const s = st('appr');
  addReq(s, { type: 'settings', target: 'Minimums', payload: { kind: 'mins', g: { minLend: 20000 } } });
  const rows = detailRows(html(s, 'REQ-L-0100'));
  assert.equal(rows.length, 1);
  assert.deepEqual(cells(rows[0]!), ['Min Lend Amount', '10,000 USDC', '20,000 USDC Changed']);
  assert.ok(rows[0]!.startsWith('<tr class="hl-warn"'));
  assert.match(rows[0]!, /<span class="badge neu">Changed<\/span>/);
});

test('AC14: fees 표 행 순서는 payload.g 키 순서, 같은 값 행은 강조와 배지가 없다', () => {
  const s = st('appr');
  addReq(s, { type: 'settings', target: 'Fees', payload: { kind: 'fees', g: { feeTo: '0x51ab…0e77', lenderFee: 0, fee: 0.75 } } });
  const rows = detailRows(html(s, 'REQ-L-0100'));
  assert.deepEqual(rows.map(cells), [
    ['Fee recipient', '0x7d1e…a930', '0x51ab…0e77 Changed'],
    ['Lender Fee Rate', '0.00%', '0.00%'],
    ['Borrower Fee Rate', '0.50%', '0.75% Changed'],
  ]);
  assert.ok(!rows[1]!.includes('hl-warn'));
  assert.ok(!rows[1]!.includes('Changed'));
  assert.ok(rows[0]!.includes('hl-warn') && rows[2]!.includes('hl-warn'));
});

test('AC14: glv는 feeTo 그대로, fee · lenderFee 소수 둘째 자리, 나머지 정수 + 단위', () => {
  assert.equal(glv('feeTo', '0xabc'), '0xabc');
  assert.equal(glv('fee', 0.5), '0.50%');
  assert.equal(glv('lenderFee', 1), '1.00%');
  assert.equal(glv('minBorrow', 1234.4), '1,234 USDC');
  assert.equal(glv('minLend', 10000), '10,000 USDC');
});

test('AC15: lp_register 표 Field · Value 4행', () => {
  const s = st('co');
  addReq(s, { type: 'lp_register', payload: { inv: 'INV-L004', name: 'Institution D', show: 'Inst <D>', kyb: 'Completed · 2026-11-20', wallet: '0x9ab1…3f20' } });
  const h = html(s, 'REQ-L-0100');
  assert.match(h, /<th>Field<\/th><th>Value<\/th>/);
  assert.deepEqual(detailRows(h).map(cells), [
    ['Institution', 'INV-L004 · Institution D'],
    ['KYB', 'Completed · 2026-11-20'],
    ['Lending wallet', '0x9ab1…3f20'],
    ['Shown to borrowers as', 'Inst <D>'],
  ]);
  assert.ok(!h.includes('Inst <D>'));
});

test('AC16: gate_register 표 Field · Value 3행', () => {
  const s = st('co');
  addReq(s, { type: 'gate_register', payload: { kind: 'Enter', name: 'Gate X', addr: '0xg' } });
  assert.deepEqual(detailRows(html(s, 'REQ-L-0100')).map(cells), [
    ['Type', 'Enter'],
    ['Name', 'Gate X'],
    ['Contract', '0xg'],
  ]);
});

test('AC17 AC19 EX13: mkt_register 표와 MANCK 문구', () => {
  const s = st('appr');
  addReq(s, { type: 'mkt_register', target: 'MKT-0909', summary: 'Register ACRED · 2027-09-09', payload: { id: 'MKT-0909' } });
  const h = html(s, 'REQ-L-0100');
  assert.match(h, /<th>Term<\/th><th>Value<\/th>/);
  assert.deepEqual(detailRows(h).map(cells), [
    ['Loan token · Collateral', 'USDC · ACRED'],
    ['LLTV · Liquidation incentive', '55% · 4.2%'],
    ['Maturity', '2027-09-09 00:00 UTC · unpaid debt can be liquidated in full'],
  ]);
  assert.deepEqual(checkLabels('mkt_register'), [
    'Checked by hand: loan token USDC · both gates registered · collateral approved · oracle live · LTV steps below LLTV',
    'Maturity · at-maturity rule · LLTV match customer disclosure',
  ]);
  assert.ok(isDisabled(btnTag(h, REVIEW_IDS.approve)));
  assert.ok(!isDisabled(btnTag(html(s, 'REQ-L-0100', [true, true]), REVIEW_IDS.approve)));
});

test('AC18: 상세 표가 없는 유형은 Request 카드에 세 값만 있다', () => {
  for (const [type, payload] of [
    ['toggle_on', { kind: 'mblk', id: 'MKT-0309B' }],
    ['vault_register', { name: 'V' }],
    ['vault_change', { id: 'VLT-001', name: 'V', min: 1 }],
    ['collat_add', { a: 'X' }],
    ['collat_remove', { a: 'ACRED' }],
    ['liq_add', { n: 'L', addr: '0x1' }],
    ['liq_remove', { addr: '0x0c3e…19d4' }],
    ['lp_revoke', { inv: 'INV-L001' }],
  ] as const) {
    const s = st('appr');
    addReq(s, { type, payload: { ...payload } });
    const h = html(s, 'REQ-L-0100');
    assert.equal(detailTable(rd(s).requests[0]!, rd(s)), null, type);
    assert.ok(!h.includes('<table'), type);
    assert.deepEqual(Object.keys(kv(h)), ['Type', 'Target', 'Change']);
  }
});

// ---- 확인 항목(R5) ----

test('AC19: 모든 유형의 확인 항목은 RT 순서대로, "Auto checks pass"로 시작하면 MANCK가 있을 때만 바꾼다', () => {
  const man: Record<string, string> = MANCK;
  for (const [type, t] of Object.entries(RT)) {
    const want = t.checks.map((c) => (c.startsWith('Auto checks pass') && man[type] ? man[type] : c));
    assert.deepEqual(checkLabels(type), want, type);
  }
  assert.equal(checkLabels('vault_change')[0], MANCK.vault_change);
  assert.equal(checkLabels('settings')[0], 'Save check passes');
});

test('AC19 AC21: 체크 상태는 요청 id별로 따로 두고 처음에는 모두 해제다', () => {
  const store: Record<string, boolean[]> = { 'REQ-L-0012': [true, false, true] };
  assert.deepEqual(checksOf(store, { id: 'REQ-L-0012', type: 'settings' }), [true, false, true]);
  assert.deepEqual(checksOf(store, { id: 'REQ-L-0013', type: 'toggle_on' }), [false, false]);
  assert.deepEqual(checksOf({}, { id: 'REQ-L-0012', type: 'settings' }), [false, false, false]);
});

test('AC19: 체크 상자에 고정 id가 있다', () => {
  const h = html(st('appr'), 'REQ-L-0012');
  assert.deepEqual(checkInputs(h).map((x) => /id="([^"]+)"/.exec(x)?.[1]), [checkId(0), checkId(1), checkId(2)]);
});

test('AC43: Request 카드 제목, Approval checks 제목과 "all required", Request 카드가 위', () => {
  const h = html(st('appr'), 'REQ-L-0012');
  const a = h.indexOf('<h2>Request</h2>');
  const b = h.indexOf('<h2>Approval checks <span class="s muted">all required</span></h2>');
  assert.ok(a > 0 && b > a);
});

test('AC50: 검토 화면에 "Auto checks re-run now" 카드가 없다', () => {
  for (const type of Object.keys(RT)) {
    const s = st('appr');
    addReq(s, { type, payload: type === 'mkt_register' ? { id: 'MKT-0909' } : { kind: 'collat', a: 'ACRED', max: 40, a1: 45, a2: 50 } });
    const h = html(s, 'REQ-L-0100');
    assert.ok(!/re-run now/.test(h), type);
    assert.ok(!/Auto checks<\/h2>|<h2>Auto checks/.test(h), type);
  }
});

// ---- 승인(R6, R15) ----

test('AC22 AC23 AC33 EX7: settings collat 승인 반영 · 상태 · setHist · 감사 기록', () => {
  const s = st('appr');
  assert.deepEqual(approveRequest(s, 'REQ-L-0012', [true, true, true], NOW), { kind: 'ok' });
  const c = rd(s).collat.find((x) => x.a === 'ACRED')!;
  assert.deepEqual([c.max, c.a1, c.a2], [40, 45, 50]);
  assert.equal(rd(s).requests[0]!.status, 'Approved');
  assert.equal(rd(s).audit.length, 1);
  assert.deepEqual(rd(s).audit[0], {
    at: '11-17 08:00',
    who: 'Sara Kim',
    role: 'Approver',
    action: 'Approved · Lending Settings change',
    target: 'ACRED LTV steps',
    reason: 'ACRED Alert 2 52% → 50%',
  });
  assert.equal(rd(s).setHist.length, 4);
  assert.deepEqual(rd(s).setHist[0], {
    at: '11-17 08:00',
    id: 'REQ-L-0012',
    item: 'ACRED LTV steps',
    chg: 'ACRED Alert 2 52% → 50%',
    by: 'Ops Lee',
    ap: 'Sara Kim',
    from: 'Max Borrow: takes after approval · Grade and alerts: after customer notice',
  });
  const h = html(s, 'REQ-L-0012', [true, true, true]);
  assert.deepEqual(statusBadge(h), { tone: 'ok', text: 'Approved' });
  assert.equal(btnTag(h, REVIEW_IDS.approve), null);
  assert.deepEqual(banners(h), []);
});

test('AC23: 기존 setHist 행은 바뀌지 않는다', () => {
  const s = st('appr');
  const before = JSON.stringify(rd(s).setHist);
  approveRequest(s, 'REQ-L-0012', [true, true, true], NOW);
  assert.equal(JSON.stringify(rd(s).setHist.slice(1)), before);
});

test('AC33: settings 승인 뒤 recalcGrades("settings")로 알림 단계가 오른 포지션에 알림 기록과 notice를 남긴다', () => {
  const s = st('appr');
  approveRequest(s, 'REQ-L-0012', [true, true, true], NOW);
  const ev = rd(s).posEvents['POS-0084']!;
  assert.deepEqual(ev[0]!.slice(0, 3), ['11-17 08:00', 'Notice', '2nd alert sent · Alert 2 (email)']);
  assert.match(ev[0]![3]!, /^LTV \d+\.\d% reached Alert 2 50%$/);
  const p = rd(s).positions.find((x) => x.id === 'POS-0084')!;
  assert.deepEqual(p.notice, { t: 'Alert 2', at: '11-17 08:00', ok: true });
});

test('AC23 EX18: settings mins 승인은 있는 키만 바꾸고 from은 mins 문구', () => {
  const s = st('appr');
  addReq(s, { type: 'settings', target: 'Minimums', payload: { kind: 'mins', g: { minLend: 20000 } } });
  assert.deepEqual(approveRequest(s, 'REQ-L-0100', all('settings'), NOW), { kind: 'ok' });
  assert.equal(rd(s).globals.minLend, 20000);
  assert.equal(rd(s).globals.minBorrow, 1000);
  assert.equal(rd(s).setHist[0]!.item, 'Minimums');
  assert.equal(rd(s).setHist[0]!.from, 'Min Borrow: takes · Min Lend: offers posted after approval');
});

test('AC23 AC33: settings fees 승인 from 문구와 globals 반영', () => {
  const s = st('appr');
  addReq(s, { type: 'settings', target: 'Fees', payload: { kind: 'fees', g: { fee: 0.75, feeTo: '0x51ab…0e77' } } });
  assert.deepEqual(approveRequest(s, 'REQ-L-0100', all('settings'), NOW), { kind: 'ok' });
  assert.equal(rd(s).globals.fee, 0.75);
  assert.equal(rd(s).globals.feeTo, '0x51ab…0e77');
  assert.equal(rd(s).globals.lenderFee, 0);
  assert.equal(rd(s).setHist[0]!.from, 'Borrower fee: takes · Lender fee: offers posted after approval · recipient: fills after approval');
});

test('AC23 AC35 EX14: collat_remove 승인 setHist와 Active 마켓 차단', () => {
  const s = st('co');
  addReq(s, { type: 'collat_remove', target: 'ACRED', summary: 'Remove ACRED', payload: { a: 'ACRED' } });
  const before = rd(s).markets.map((m) => ({ id: m.id, b: m.blocked }));
  assert.deepEqual(approveRequest(s, 'REQ-L-0100', all('collat_remove'), NOW), { kind: 'ok' });
  assert.equal(rd(s).collat.find((c) => c.a === 'ACRED')!.status, 'Removed');
  const blocked = rd(s).markets.filter((m) => m.blocked).map((m) => m.id);
  for (const id of ['MKT-1031', 'MKT-1120', 'MKT-1209', 'MKT-0309A']) assert.ok(blocked.includes(id), id);
  for (const id of ['MKT-0909', 'MKT-0612']) assert.equal(rd(s).markets.find((m) => m.id === id)!.blocked, false, id);
  for (const m of rd(s).markets) {
    if (m.col === 'ACRED' && m.status === 'Active') assert.equal(m.blocked, true);
    else assert.equal(m.blocked, before.find((x) => x.id === m.id)!.b, m.id);
  }
  assert.equal(rd(s).setHist.length, 4);
  assert.deepEqual(rd(s).setHist[0], {
    at: '11-17 08:00',
    id: 'REQ-L-0100',
    item: 'Approved collateral',
    chg: 'Remove ACRED',
    by: 'Ops Lee',
    ap: 'Dana Park',
    from: 'Max Borrow: takes after approval · Grade and alerts: after customer notice',
  });
});

test('AC23 AC34: collat_add 승인은 담보를 끝에 더하고 setHist item "Approved collateral"', () => {
  const s = st('co');
  addReq(s, { type: 'collat_add', summary: 'Add X', payload: { a: 'XAU', type: 'External', issuer: 'I', oracle: 'O', max: 30, a1: 35, a2: 40 } });
  assert.deepEqual(approveRequest(s, 'REQ-L-0100', all('collat_add'), NOW), { kind: 'ok' });
  assert.deepEqual(rd(s).collat.at(-1), { a: 'XAU', type: 'External', issuer: 'I', oracle: 'O', max: 30, a1: 35, a2: 40, status: 'Approved' });
  assert.equal(rd(s).setHist[0]!.item, 'Approved collateral');
  assert.equal(rd(s).setHist[0]!.from, 'Max Borrow: takes after approval · Grade and alerts: after customer notice');
});

test('AC22 AC23 AC26 EX11 EX12: toggle_on mblk 승인, setHist는 그대로', () => {
  const s = st('ops');
  const id = newReq(s, 'toggle_on', 'MKT-0309B', 'Unblock new borrows', { kind: 'mblk', id: 'MKT-0309B' }, NOW);
  s.role = 'appr';
  rd(s).markets.find((m) => m.id === 'MKT-0309B')!.blocked = true;
  assert.deepEqual(approveRequest(s, id, [true, true], NOW), { kind: 'ok' });
  assert.equal(rd(s).markets.find((m) => m.id === 'MKT-0309B')!.blocked, false);
  assert.equal(rd(s).setHist.length, 3);
  assert.equal(rd(s).audit[0]!.action, 'Approved · Re-enable');
});

test('AC24: settings 승인 실행 시점에 저장 검사가 실패하면 "autofail"이고 아무것도 바뀌지 않는다', () => {
  const s = st('appr');
  rd(s).requests[0]!.payload = { kind: 'collat', a: 'ACRED', max: 40, a1: 45, a2: 56 };
  const before = snapshot(s);
  assert.deepEqual(approveRequest(s, 'REQ-L-0012', [true, true, true], NOW), { kind: 'autofail' });
  assert.equal(snapshot(s), before);
});

// ---- 유형별 반영(R7~R12) ----

test('AC25 AC50 EX13: mkt_register 승인은 자동 검증 없이 Active · exposed true', () => {
  const s = st('appr');
  addReq(s, { type: 'mkt_register', target: 'MKT-0909', summary: 'Register ACRED · 2027-09-09', payload: { id: 'MKT-0909' } });
  const m = rd(s).markets.find((x) => x.id === 'MKT-0909')!;
  m.status = 'Unregistered';
  m.exposed = false;
  assert.deepEqual(approveRequest(s, 'REQ-L-0100', [true, true], NOW), { kind: 'ok' });
  assert.equal(m.status, 'Active');
  assert.equal(m.exposed, true);
  assert.deepEqual([rd(s).audit[0]!.action, rd(s).audit[0]!.target, rd(s).audit[0]!.reason], ['Approved · Market registration', 'MKT-0909', 'Register ACRED · 2027-09-09']);
  assert.equal(rd(s).setHist.length, 3);
});

test('AC26: toggle_on mexp · vexp · vdep 반영', () => {
  const s = st('appr');
  const m = rd(s).markets[0]!;
  m.exposed = false;
  addReq(s, { id: 'REQ-L-0201', type: 'toggle_on', payload: { kind: 'mexp', id: m.id } });
  assert.deepEqual(approveRequest(s, 'REQ-L-0201', [true, true], NOW), { kind: 'ok' });
  assert.equal(m.exposed, true);
  const v = rd(s).vaults[0]!;
  v.exposed = false;
  addReq(s, { id: 'REQ-L-0202', type: 'toggle_on', payload: { kind: 'vexp', id: v.id } });
  assert.deepEqual(approveRequest(s, 'REQ-L-0202', [true, true], NOW), { kind: 'ok' });
  assert.equal(v.exposed, true);
  v.newDep = false;
  v.status = 'Closed to New Deposits';
  addReq(s, { id: 'REQ-L-0203', type: 'toggle_on', payload: { kind: 'vdep', id: v.id } });
  assert.deepEqual(approveRequest(s, 'REQ-L-0203', [true, true], NOW), { kind: 'ok' });
  assert.equal(v.newDep, true);
  assert.equal(v.status, 'Active');
});

test('AC27 EX23: vault_register 승인은 볼트를 끝에 더하고 빈 depositors · vaultEvents를 만든다', () => {
  const s = st('appr');
  const alloc = [['ACRED · 2026-12-09', 100, '1.00M cap']];
  addReq(s, { type: 'vault_register', payload: { name: 'New V', addr: '0xv', vg: '0x5a7e…c310', min: 5000, expose: false, curator: 'Cur', alloc } });
  assert.deepEqual(approveRequest(s, 'REQ-L-0100', all('vault_register'), NOW), { kind: 'ok' });
  assert.equal(rd(s).vaults.length, 3);
  assert.deepEqual(rd(s).vaults.at(-1), {
    id: 'VLT-003',
    name: 'New V',
    curator: 'Cur',
    addr: '0xv',
    vg: '0x5a7e…c310',
    tvl: 0,
    avail: 0,
    apy: 0,
    min: 5000,
    dapN: 0,
    dapAmt: 0,
    newDep: true,
    exposed: false,
    status: 'Active',
    alloc,
    curatorChanged: false,
  });
  assert.deepEqual(rd(s).depositors['VLT-003'], []);
  assert.deepEqual(rd(s).vaultEvents['VLT-003'], []);
  assert.equal(rd(s).setHist.length, 3);
});

test('AC27: 볼트 id는 기존 번호 중 가장 큰 값 + 1, 세 자리를 넘으면 그대로 늘린다', () => {
  assert.equal(nextVaultId([{ id: 'VLT-001' }, { id: 'VLT-007' }, { id: 'VLT-003' }]), 'VLT-008');
  assert.equal(nextVaultId([{ id: 'VLT-999' }]), 'VLT-1000');
  assert.equal(nextVaultId([]), 'VLT-001');
});

test('AC28 EX19: vault_change 승인은 name과 min만 바꾼다', () => {
  const s = st('appr');
  addReq(s, { type: 'vault_change', payload: { id: 'VLT-002', name: 'Hanwha Earn Vault II+', min: 20000 } });
  const before = { ...rd(s).vaults[1]! };
  assert.deepEqual(approveRequest(s, 'REQ-L-0100', all('vault_change'), NOW), { kind: 'ok' });
  assert.deepEqual(rd(s).vaults[1], { ...before, name: 'Hanwha Earn Vault II+', min: 20000 });
});

test('AC29 AC30 EX15: gate_register 승인 Enter · Vault · Liquidator', () => {
  for (const [kind, want, initial] of [
    ['Enter', 'EG-02', true],
    ['Vault', 'VG-02', true],
    ['Liquidator', 'LG-02', false],
  ] as const) {
    const s = st('co');
    const enterBefore = JSON.stringify(rd(s).enter);
    addReq(s, { type: 'gate_register', payload: { kind, name: `G ${kind}`, addr: '0xg' } });
    assert.deepEqual(approveRequest(s, 'REQ-L-0100', all('gate_register'), NOW), { kind: 'ok' });
    assert.deepEqual(rd(s).gates.at(-1), { id: want, kind, name: `G ${kind}`, addr: '0xg', st: 'Registered', since: '11-17 08:00', initial, base: 0 });
    if (kind === 'Liquidator') {
      assert.equal(JSON.stringify(rd(s).enter), enterBefore);
      assert.equal(rd(s).enter.length, 6);
    } else {
      const base = kind === 'Enter' ? 'EG-01' : 'VG-01';
      const src = (JSON.parse(enterBefore) as { inv: string; wallet: string; st: string; gate?: string }[]).filter((e) => (e.gate || 'EG-01') === base && e.st === 'Member');
      const added = rd(s).enter.slice(6);
      assert.deepEqual(
        added,
        src.map((e) => ({ inv: e.inv, wallet: e.wallet, st: 'Add pending', reason: 'Initial load · 4 items complete', req: '11-17 08:00', chain: '—', now: 'ok', gate: want })),
      );
      assert.ok(added.length > 0);
    }
  }
});

test('AC29: 게이트 id는 같은 kind 수 + 1에서 시작해 이미 있는 id를 건너뛰고, 두 자리를 넘으면 그대로 늘린다', () => {
  assert.equal(nextGateId([{ id: 'EG-01', kind: 'Enter' }, { id: 'EG-02', kind: 'Vault' }], 'Enter'), 'EG-03');
  const many = Array.from({ length: 99 }, (_, i) => ({ id: `LG-${String(i + 1).padStart(2, '0')}`, kind: 'Liquidator' }));
  assert.equal(nextGateId(many, 'Liquidator'), 'LG-100');
  assert.equal(nextGateId([], 'Vault'), 'VG-01');
});

test('AC31 EX16: lp_register 승인 lpList와 Enter 게이트 대기 행', () => {
  const s = st('co');
  addReq(s, { type: 'lp_register', payload: { inv: 'INV-L004', name: 'Institution D', show: 'Institution D', kyb: 'Completed · 2026-11-20', wallet: '0x9ab1…3f20' } });
  assert.deepEqual(approveRequest(s, 'REQ-L-0100', all('lp_register'), NOW), { kind: 'ok' });
  assert.deepEqual(rd(s).lpList.at(-1), { inv: 'INV-L004', name: 'Institution D', show: 'Institution D', kyb: '2026-11-20', st: 'Approved', wallet: '0x9ab1…3f20', users: [] });
  assert.equal(rd(s).enter.length, 7);
  assert.deepEqual(rd(s).enter[0], { inv: 'INV-L004 · Institution D', wallet: '0x9ab1…3f20', st: 'Add pending', reason: 'LP registered · 4 items complete', req: '11-17 08:00', chain: '—', now: 'ok', gate: 'EG-01' });
});

test('AC31 AC32: Registered Enter 게이트가 여럿이면 gates 순서대로 맨 앞에 넣어 마지막 게이트 행이 맨 위', () => {
  const s = st('co');
  rd(s).gates.push({ id: 'EG-02', kind: 'Enter', name: 'E2', addr: '0xe2', st: 'Registered', since: '11-01 00:00' });
  rd(s).gates.push({ id: 'EG-03', kind: 'Enter', name: 'E3', addr: '0xe3', st: 'Removed', since: '11-01 00:00' });
  addReq(s, { type: 'lp_revoke', payload: { inv: 'INV-L001' } });
  assert.deepEqual(approveRequest(s, 'REQ-L-0100', all('lp_revoke'), NOW), { kind: 'ok' });
  assert.deepEqual(rd(s).enter.slice(0, 2).map((e) => e.gate), ['EG-02', 'EG-01']);
  assert.equal(rd(s).enter.length, 8);
});

test('AC32 EX17: lp_revoke 승인', () => {
  const s = st('co');
  addReq(s, { type: 'lp_revoke', payload: { inv: 'INV-L001' } });
  assert.deepEqual(approveRequest(s, 'REQ-L-0100', all('lp_revoke'), NOW), { kind: 'ok' });
  assert.equal(rd(s).lpList.find((x) => x.inv === 'INV-L001')!.st, 'Revoked');
  assert.equal(rd(s).enter.length, 7);
  assert.deepEqual(rd(s).enter[0], { inv: 'INV-L001 · Institution A', wallet: '0x5c3d…71a0', st: 'Removal pending', reason: 'LP revoked', req: '11-17 08:00', chain: '—', now: 'remove', gate: 'EG-01' });
});

test('AC36 EX24: liq_add 승인 added는 기준 시각 UTC 날짜, gate 기본 LG-01', () => {
  const s = st('co');
  addReq(s, { type: 'liq_add', payload: { n: 'Liquidator X', addr: '0xabc' } });
  assert.deepEqual(approveRequest(s, 'REQ-L-0100', all('liq_add'), NOW + 30 * 60000), { kind: 'ok' });
  assert.deepEqual(rd(s).liqs.at(-1), { n: 'Liquidator X', addr: '0xabc', st: 'Member', added: '2026-11-17', n30: 0, last: '—', gate: 'LG-01' });
  addReq(s, { id: 'REQ-L-0101', type: 'liq_add', payload: { n: 'Y', addr: '0xdef', gate: 'LG-02' } });
  approveRequest(s, 'REQ-L-0101', all('liq_add'), NOW);
  assert.equal(rd(s).liqs.at(-1)!.gate, 'LG-02');
});

test('AC36: approvalDate는 now()와 같은 시각의 UTC 날짜', () => {
  assert.equal(approvalDate('2026-11-17T23:30:00.000Z', 45 * 60000), '2026-11-18');
  assert.equal(approvalDate('2026-11-17T08:00:00.000Z', 3600000 * 7 + 59 * 60000), '2026-11-17');
});

test('AC37: liq_remove 승인은 addr과 게이트(없으면 LG-01)가 맞는 행을 Removed로', () => {
  const s = st('co');
  rd(s).liqs.push({ n: 'Other', addr: '0x77ab…e012', st: 'Member', added: '2026-11-01', n30: 0, last: '—', gate: 'LG-02' });
  addReq(s, { type: 'liq_remove', payload: { addr: '0x77ab…e012' } });
  assert.deepEqual(approveRequest(s, 'REQ-L-0100', all('liq_remove'), NOW), { kind: 'ok' });
  assert.equal(rd(s).liqs[1]!.st, 'Removed');
  assert.equal(rd(s).liqs[2]!.st, 'Member');
  addReq(s, { id: 'REQ-L-0101', type: 'liq_remove', payload: { addr: '0x77ab…e012', gate: 'LG-02' } });
  assert.deepEqual(approveRequest(s, 'REQ-L-0101', all('liq_remove'), NOW), { kind: 'ok' });
  assert.equal(rd(s).liqs[2]!.st, 'Removed');
});

// ---- 실행 시점 재확인(AC46, AC48, AC54) ----

function staleCase(s: AppState, type: string, payload: Record<string, unknown>, role: RoleKey, mutate: (d: ReviewData) => void): void {
  s.role = role;
  addReq(s, { type, payload });
  mutate(rd(s));
  const before = snapshot(s);
  assert.deepEqual(approveRequest(s, 'REQ-L-0100', all(type), NOW), { kind: 'stale' }, `${type} ${JSON.stringify(payload)}`);
  assert.equal(snapshot(s), before);
}

test('AC46 EX22: 대상이 없거나 이미 바뀌었으면 아무것도 바꾸지 않고 stale', () => {
  const none = (): void => undefined;
  staleCase(st(), 'vault_change', { id: 'VLT-999', name: 'X Vault', min: 1000 }, 'appr', none);
  staleCase(st(), 'mkt_register', { id: 'MKT-NONE' }, 'appr', none);
  staleCase(st(), 'mkt_register', { id: 'MKT-1031' }, 'appr', none);
  staleCase(st(), 'toggle_on', { kind: 'mblk', id: 'MKT-NONE' }, 'appr', none);
  staleCase(st(), 'toggle_on', { kind: 'vexp', id: 'VLT-NONE' }, 'appr', none);
  staleCase(st(), 'settings', { kind: 'collat', a: 'NONE', max: 1, a1: 2, a2: 3 }, 'appr', none);
  staleCase(st(), 'collat_remove', { a: 'NONE' }, 'co', none);
  staleCase(st(), 'collat_remove', { a: 'ACRED' }, 'co', (d) => {
    d.collat[0]!.status = 'Removed';
  });
  staleCase(st(), 'liq_remove', { addr: '0xnone' }, 'co', none);
  staleCase(st(), 'liq_remove', { addr: '0x77ab…e012' }, 'co', (d) => {
    d.liqs[1]!.st = 'Removed';
  });
  staleCase(st(), 'liq_remove', { addr: '0x77ab…e012', gate: 'LG-09' }, 'co', none);
  staleCase(st(), 'lp_revoke', { inv: 'INV-NONE' }, 'co', none);
});

test('AC54 EX25: 대상이 이미 그 상태면 stale', () => {
  staleCase(st(), 'toggle_on', { kind: 'mblk', id: 'MKT-0309B' }, 'appr', (d) => {
    d.markets.find((m) => m.id === 'MKT-0309B')!.blocked = false;
  });
  staleCase(st(), 'toggle_on', { kind: 'mexp', id: 'MKT-1031' }, 'appr', (d) => {
    d.markets.find((m) => m.id === 'MKT-1031')!.exposed = true;
  });
  staleCase(st(), 'toggle_on', { kind: 'vexp', id: 'VLT-001' }, 'appr', (d) => {
    d.vaults[0]!.exposed = true;
  });
  staleCase(st(), 'toggle_on', { kind: 'vdep', id: 'VLT-001' }, 'appr', (d) => {
    d.vaults[0]!.newDep = true;
    d.vaults[0]!.status = 'Active';
  });
  staleCase(st(), 'lp_revoke', { inv: 'INV-L002' }, 'co', () => undefined);
  staleCase(st(), 'settings', { kind: 'collat', a: 'ACRED', max: 1, a1: 2, a2: 3 }, 'appr', (d) => {
    d.collat[0]!.status = 'Removed';
  });
  staleCase(st(), 'vault_change', { id: 'VLT-001', name: 'N', min: 1 }, 'appr', (d) => {
    d.vaults[0]!.status = 'Deactivated';
  });
  staleCase(st(), 'settings', { kind: 'mins', g: { minLend: 10000, minBorrow: 1000 } }, 'appr', () => undefined);
});

test('AC54 AC48: 대상 확인은 저장 검사보다 먼저라 둘 다 깨지면 stale', () => {
  const s = st('appr');
  rd(s).requests[0]!.payload = { kind: 'collat', a: 'ACRED', max: 40, a1: 45, a2: 56 };
  rd(s).collat[0]!.status = 'Removed';
  assert.deepEqual(approveRequest(s, 'REQ-L-0012', [true, true, true], NOW), { kind: 'stale' });
});

test('AC48: 상태 · 본인 요청 · 역할 · 체크가 실행 시점에 어긋나면 저장 검사와 관계없이 stale', () => {
  const failing = (s: AppState): void => {
    rd(s).requests[0]!.payload = { kind: 'collat', a: 'ACRED', max: 40, a1: 45, a2: 56 };
  };
  for (const [name, setup, checks] of [
    ['status', (s: AppState) => (rd(s).requests[0]!.status = 'Approved'), [true, true, true]],
    ['own', (s: AppState) => (rd(s).requests[0]!.by = 'appr'), [true, true, true]],
    ['role', (s: AppState) => (s.role = 'co'), [true, true, true]],
    ['checks', () => undefined, [true, true, false]],
  ] as const) {
    for (const fail of [false, true]) {
      const s = st('appr');
      if (fail) failing(s);
      setup(s);
      const before = snapshot(s);
      assert.deepEqual(approveRequest(s, 'REQ-L-0012', checks, NOW), { kind: 'stale' }, name);
      assert.equal(snapshot(s), before, name);
    }
  }
  const s = st('appr');
  assert.deepEqual(approveRequest(s, 'REQ-L-9999', [true, true, true], NOW), { kind: 'stale' });
});

test('AC48: 기록의 이름과 시각은 실행 시점 값', () => {
  const s = st('appr');
  approveRequest(s, 'REQ-L-0012', [true, true, true], NOW + 17 * 60000);
  assert.equal(rd(s).audit[0]!.at, '11-17 08:17');
  assert.equal(rd(s).setHist[0]!.at, '11-17 08:17');
});

test('AC57: fees · mins 키 일부만 같으면 반영, vdep newDep true이지만 Active가 아니면 반영, Deactivated가 아닌 볼트 변경은 반영', () => {
  const s1 = st('appr');
  addReq(s1, { type: 'settings', target: 'Minimums', payload: { kind: 'mins', g: { minLend: 10000, minBorrow: 2000 } } });
  assert.deepEqual(approveRequest(s1, 'REQ-L-0100', all('settings'), NOW), { kind: 'ok' });
  assert.equal(rd(s1).globals.minBorrow, 2000);
  assert.equal(rd(s1).globals.minLend, 10000);
  assert.equal(rd(s1).requests[0]!.status, 'Approved');
  assert.equal(rd(s1).setHist.length, 4);

  const s2 = st('appr');
  rd(s2).vaults[0]!.status = 'Closed to New Deposits';
  addReq(s2, { type: 'toggle_on', payload: { kind: 'vdep', id: 'VLT-001' } });
  assert.deepEqual(approveRequest(s2, 'REQ-L-0100', [true, true], NOW), { kind: 'ok' });
  assert.equal(rd(s2).vaults[0]!.status, 'Active');
  assert.equal(rd(s2).vaults[0]!.newDep, true);

  const s3 = st('appr');
  rd(s3).vaults[0]!.status = 'Closed to New Deposits';
  addReq(s3, { type: 'vault_change', payload: { id: 'VLT-001', name: 'New name', min: 7 } });
  assert.deepEqual(approveRequest(s3, 'REQ-L-0100', all('vault_change'), NOW), { kind: 'ok' });
  assert.deepEqual([rd(s3).vaults[0]!.name, rd(s3).vaults[0]!.min, rd(s3).vaults[0]!.status], ['New name', 7, 'Closed to New Deposits']);
  assert.equal(rd(s3).audit[0]!.action, 'Approved · Vault change');
});

test('AC51: 같은 대상이 이미 있어도 막지 않고 반영한다', () => {
  const s = st('co');
  addReq(s, { id: 'REQ-L-0301', type: 'collat_add', payload: { a: 'ACRED', type: 't', issuer: '', oracle: 'o', max: 1, a1: 2, a2: 3 } });
  addReq(s, { id: 'REQ-L-0302', type: 'lp_register', payload: { inv: 'INV-L001', name: 'Institution A', show: 'A', kyb: 'Completed · x', wallet: 'w' } });
  addReq(s, { id: 'REQ-L-0303', type: 'liq_add', payload: { n: 'dup', addr: '0x0c3e…19d4' } });
  addReq(s, { id: 'REQ-L-0304', type: 'gate_register', payload: { kind: 'Liquidator', name: 'dup', addr: '0x1d0c…a4e2' } });
  for (const [id, type] of [
    ['REQ-L-0301', 'collat_add'],
    ['REQ-L-0302', 'lp_register'],
    ['REQ-L-0303', 'liq_add'],
    ['REQ-L-0304', 'gate_register'],
  ] as const) assert.deepEqual(approveRequest(s, id, all(type), NOW), { kind: 'ok' }, type);
  assert.equal(rd(s).collat.filter((c) => c.a === 'ACRED').length, 2);
  assert.equal(rd(s).lpList.filter((x) => x.inv === 'INV-L001').length, 2);
  assert.equal(rd(s).liqs.filter((x) => x.addr === '0x0c3e…19d4' && x.st === 'Member').length, 2);
  assert.equal(rd(s).gates.filter((g) => g.addr === '0x1d0c…a4e2').length, 2);
  s.role = 'appr';
  addReq(s, { id: 'REQ-L-0305', type: 'vault_register', payload: { name: 'dup', addr: '0x7a3f…6a90', vg: 'g', min: 1, expose: true, curator: 'c', alloc: [] } });
  assert.deepEqual(approveRequest(s, 'REQ-L-0305', all('vault_register'), NOW), { kind: 'ok' });
  assert.equal(rd(s).vaults.filter((v) => v.addr === '0x7a3f…6a90').length, 2);
});

test('AC51: liq_remove로 게이트의 활성 청산자가 0명이 되어도 반영한다', () => {
  const s = st('co');
  addReq(s, { id: 'REQ-L-0401', type: 'liq_remove', payload: { addr: '0x0c3e…19d4' } });
  addReq(s, { id: 'REQ-L-0402', type: 'liq_remove', payload: { addr: '0x77ab…e012' } });
  assert.deepEqual(approveRequest(s, 'REQ-L-0401', all('liq_remove'), NOW), { kind: 'ok' });
  assert.deepEqual(approveRequest(s, 'REQ-L-0402', all('liq_remove'), NOW), { kind: 'ok' });
  assert.equal(rd(s).liqs.filter((l) => l.st === 'Member').length, 0);
});

test('AC46 AC54: targetStale는 반영 대상이 없는 추가 유형에서는 false', () => {
  const s = st('co');
  for (const type of ['vault_register', 'gate_register', 'lp_register', 'collat_add', 'liq_add']) assert.equal(targetStale({ type, payload: {} }, rd(s)), false, type);
});

// ---- 반려(R13) ----

test('AC38 AC44: 반려 모달 제목 · Reason 칸(필수, 여러 줄, placeholder, maxlength 500) · Cancel · 위험 버튼 Reject', () => {
  assert.equal(rejectTitle('REQ-L-0012'), 'Reject REQ-L-0012');
  const b = rejectBody();
  assert.match(b, /<label for="rv-reason">Reason <span class="req">\*<\/span><\/label>/);
  assert.match(b, /<textarea id="rv-reason"[^>]* maxlength="500"[^>]* placeholder="At least 10 characters"/);
  assert.match(b, /<button type="button" class="btn" data-modal="cancel">Cancel<\/button>/);
  assert.match(b, /<button type="button" class="btn d" id="rv-reject-submit" data-action="rv-reject-submit">Reject<\/button>/);
  assert.ok(b.indexOf('Cancel') < b.indexOf('>Reject<'));
});

test('AC39 EX9: 정리한 사유가 10자 미만이면 short이고 아무것도 바뀌지 않는다', () => {
  for (const raw of ['Need data', '', '   ', '  123456789  ', '\n\n12345678\n']) {
    const s = st('appr');
    const before = snapshot(s);
    assert.deepEqual(rejectRequest(s, 'REQ-L-0012', raw, NOW), { kind: 'short' }, JSON.stringify(raw));
    assert.equal(snapshot(s), before);
  }
});

test('AC39: 길이는 JS 문자열 길이로 센다(이모지 하나는 2)', () => {
  const s = st('appr');
  assert.equal(rejectRequest(s, 'REQ-L-0012', '😀😀😀😀😀', NOW).kind, 'ok');
  const s2 = st('appr');
  assert.equal(rejectRequest(s2, 'REQ-L-0012', '😀😀😀😀a', NOW).kind, 'short');
});

test('AC40 EX10: 10자 이상이면 Rejected, 사유 저장, 감사 기록, 반려 배너', () => {
  const s = st('appr');
  assert.deepEqual(rejectRequest(s, 'REQ-L-0012', '  Missing impact memo  ', NOW), { kind: 'ok', reason: 'Missing impact memo' });
  const r = rd(s).requests[0]!;
  assert.equal(r.status, 'Rejected');
  assert.equal(r.reason, 'Missing impact memo');
  assert.deepEqual(rd(s).audit[0], { at: '11-17 08:00', who: 'Sara Kim', role: 'Approver', action: 'Rejected · Lending Settings change', target: 'ACRED LTV steps', reason: 'Missing impact memo' });
  assert.equal(rd(s).collat[0]!.a2, 52);
  const h = html(s, 'REQ-L-0012');
  assert.deepEqual(banners(h), [{ tone: 'bad', text: 'Rejected · Missing impact memo' }]);
  assert.equal(btnTag(h, REVIEW_IDS.reject), null);
  assert.equal(btnTag(h, REVIEW_IDS.approve), null);
  assert.deepEqual(statusBadge(h), { tone: 'bad', text: 'Rejected' });
});

test('AC39 AC40 EX20: 줄바꿈은 공백 하나로 바꿔 저장한다', () => {
  assert.equal(normalizeReason('Missing\nimpact memo'), 'Missing impact memo');
  assert.equal(normalizeReason(' a\nb\n\nc '), 'a b  c');
  const s = st('appr');
  assert.deepEqual(rejectRequest(s, 'REQ-L-0012', 'Missing\nimpact memo', NOW), { kind: 'ok', reason: 'Missing impact memo' });
  assert.deepEqual(banners(html(s, 'REQ-L-0012')), [{ tone: 'bad', text: 'Rejected · Missing impact memo' }]);
});

test('AC44: 반려 배너 사유는 esc()를 거친다', () => {
  const s = st('appr');
  rejectRequest(s, 'REQ-L-0012', '<script>bad()</script>', NOW);
  const h = html(s, 'REQ-L-0012');
  assert.ok(!h.includes('<script>'));
  assert.match(h, /<div class="banner bad">Rejected · &lt;script&gt;/);
});

test('AC49: 반려 실행 시점에 상태 · 본인 요청 · 역할이 어긋나면 stale이고 아무것도 바뀌지 않는다', () => {
  for (const setup of [
    (s: AppState) => (rd(s).requests[0]!.status = 'Approved'),
    (s: AppState) => (s.role = 'ops'),
    (s: AppState) => (s.role = 'co'),
  ]) {
    const s = st('appr');
    setup(s);
    const before = snapshot(s);
    assert.deepEqual(rejectRequest(s, 'REQ-L-0012', 'Long enough reason', NOW), { kind: 'stale' });
    assert.equal(snapshot(s), before);
  }
});

// ---- 요청 생성(R14) ----

test('AC41 EX11: newReq는 id를 채번하고 요청 · 감사 기록을 남긴다', () => {
  const s = st('ops');
  const id = newReq(s, 'toggle_on', 'MKT-0309B', 'Unblock new borrows', { kind: 'mblk', id: 'MKT-0309B' }, NOW + 5 * 60000);
  assert.equal(id, 'REQ-L-0013');
  assert.equal(rd(s).seq.req, 14);
  assert.equal(rd(s).requests.length, 2);
  assert.deepEqual(rd(s).requests[0], { id: 'REQ-L-0013', type: 'toggle_on', target: 'MKT-0309B', summary: 'Unblock new borrows', payload: { kind: 'mblk', id: 'MKT-0309B' }, by: 'ops', at: '11-17 08:05', status: 'In Review' });
  assert.deepEqual(rd(s).audit[0], { at: '11-17 08:05', who: 'Ops Lee', role: 'Ops · requester', action: 'Request created · Re-enable', target: 'MKT-0309B', reason: 'Unblock new borrows' });
});

test('AC41: 네 자리를 넘으면 그대로 늘리고, 같은 id가 있으면 다음 빈 번호를 쓰며 seq.req는 쓴 번호 + 1', () => {
  assert.equal(requestId(10000), 'REQ-L-10000');
  const s = st('ops');
  rd(s).seq.req = 13;
  addReq(s, { id: 'REQ-L-0013', type: 'toggle_on', payload: {} });
  addReq(s, { id: 'REQ-L-0014', type: 'toggle_on', payload: {} });
  const id = newReq(s, 'toggle_on', 'T', 'S', {}, NOW);
  assert.equal(id, 'REQ-L-0015');
  assert.equal(rd(s).seq.req, 16);
  rd(s).seq.req = 10000;
  assert.equal(newReq(s, 'toggle_on', 'T', 'S', {}, NOW), 'REQ-L-10000');
  assert.equal(rd(s).seq.req, 10001);
});

// ---- 주소(AC45) ----

test('AC45 EX21: 요청 ID가 없으면 not found 안내와 [← Approvals], lp 역할은 기본 화면', () => {
  const s = st('ops');
  const r = resolveRoute('#/review/REQ-L-9999', 'ops', s.data);
  assert.equal(r.key, 'review');
  assert.equal(r.notFound, true);
  const h = notFoundHtml('review', 'REQ-L-9999');
  assert.match(h, /<p>Request REQ-L-9999 not found<\/p>/);
  assert.match(h, /data-nav="approvals">← Approvals<\/button>/);
  const lp = resolveRoute('#/review/REQ-L-9999', 'lp', s.data);
  assert.equal(lp.key, 'lp_home');
  assert.equal(lp.notFound, false);
});

test('AC52: 화면 상태를 새로 만들면 예시 데이터 초기값이다', () => {
  const s = st('appr');
  approveRequest(s, 'REQ-L-0012', [true, true, true], NOW);
  newReq(s, 'toggle_on', 'T', 'S', {}, NOW);
  const fresh = createState();
  assert.equal(fresh.data.requests.length, 1);
  assert.equal(fresh.data.requests[0]!.status, 'In Review');
  assert.equal(fresh.data.seq.req, 13);
  assert.equal(fresh.data.audit.length, 0);
  assert.equal(fresh.data.setHist.length, 3);
});
