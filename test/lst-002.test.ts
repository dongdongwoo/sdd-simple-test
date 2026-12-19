// LST-002 Lending Settings › Request change 모달 단위 테스트. 계산(lib/requestChange.ts)과 본문 HTML(views/requestChange.ts)을 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createState } from '../web/lib/state.ts';
import type { AppState } from '../web/lib/state.ts';
import type { RcForm } from '../web/lib/requestChange.ts';
import {
  RC_TEXT,
  approvedCollat,
  checkBanner,
  decimalCount,
  defaultCollat,
  feeToValue,
  initialForm,
  isRcKind,
  rcEval,
  rcLock,
  rcTarget,
  submitRc,
} from '../web/lib/requestChange.ts';
import { RC_IDS, rcBody, rcCheckHtml, rcFootHtml, rcPaneHtml, rcTabId } from '../web/views/requestChange.ts';
import { modalFrame } from '../web/views/components.ts';

const NOW = Date.parse('2026-12-19T10:15:00.000Z');

function fresh(): AppState {
  return createState();
}
type Data = AppState['data'];

function body(f: RcForm, d: Data): string {
  return rcBody(f, d, rcEval(f, d));
}
function text(html: string): string {
  return html.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
}
function banners(html: string): string[] {
  return [...html.matchAll(/<div class="banner ([a-z]+) rc-banner">(.*?)<\/div>/g)].map((m) => `${m[1]}|${text(m[2] ?? '')}`);
}
function collat(d: Data, max: string, a1: string, a2: string, a = 'BUIDL'): RcForm {
  return { kind: 'collat', a, max, a1, a2 };
}
function fees(d: Data, o: Partial<{ fee: string; lenderFee: string; feeTo: string }>): RcForm {
  const f = initialForm('fees', d);
  return { ...f, ...o } as RcForm;
}
function mins(d: Data, o: Partial<{ minBorrow: string; minLend: string }>): RcForm {
  const f = initialForm('mins', d);
  return { ...f, ...o } as RcForm;
}
function inputVal(html: string, id: string): string | undefined {
  return new RegExp(`<input[^>]*id="${id}"[^>]*value="([^"]*)"`).exec(html)?.[1];
}

test('AC1: 탭 3개 순서와 선택, Borrow limits 없음, Cancel · Submit for approval, 제목과 ✕', () => {
  const d = fresh().data;
  const h = body(initialForm('collat', d), d);
  const tabs = [...h.matchAll(/<button[^>]*class="tab"[^>]*id="([^"]+)"[^>]*aria-selected="(true|false)">([^<]*)<\/button>/g)].map((m) => [m[1], m[2], m[3]]);
  assert.deepEqual(tabs, [
    ['rc-tab-collat', 'true', 'Collateral LTV steps'],
    ['rc-tab-fees', 'false', 'Fees'],
    ['rc-tab-mins', 'false', 'Minimums'],
  ]);
  assert.ok(!h.includes('Borrow limits'));
  assert.match(h, /<button type="button" class="btn" id="rc-cancel" data-modal="cancel">Cancel<\/button><button type="button" class="btn p" id="rc-submit" data-action="rc-submit" disabled>Submit for approval<\/button>/);
  const frame = modalFrame(RC_TEXT.title, h);
  assert.match(frame, /<h2 id="modal-title">Request change<\/h2>/);
  assert.match(frame, />✕<\/button>/);
});

test('AC2: 어느 탭에도 Impact preview가 없다', () => {
  const d = fresh().data;
  for (const k of ['collat', 'fees', 'mins'] as const) {
    assert.ok(!/impact/i.test(body(initialForm(k, d), d)), k);
  }
});

test('AC3 EX1: Collateral 옵션은 승인 담보의 a, collat 순서', () => {
  const d = fresh().data;
  const h = body(initialForm('collat', d), d);
  assert.deepEqual([...h.matchAll(/<option value="([^"]*)"/g)].map((m) => m[1]), ['ACRED', 'BUIDL', 'tAAPL']);
  d.collat[0] = { ...d.collat[0]!, status: 'Pending' };
  assert.deepEqual(approvedCollat(d.collat).map((c) => c.a), ['BUIDL', 'tAAPL']);
});

test('AC4 EX1: 잠기지 않은 첫 승인 담보(BUIDL)가 선택된다', () => {
  const d = fresh().data;
  assert.equal(defaultCollat(d.collat, d.requests)?.a, 'BUIDL');
  const h = body(initialForm('collat', d), d);
  assert.match(h, /<option value="BUIDL" selected>/);
});

test('AC5 EX1: 숫자 칸 3개 라벨 순서와 값 35 / 40 / 46', () => {
  const d = fresh().data;
  const h = body(initialForm('collat', d), d);
  const labels = [...h.matchAll(/<label for="(rc-[^"]+)">([^<]*)<\/label>/g)].map((m) => m[2]);
  assert.deepEqual(labels, ['Max Borrow LTV %', 'Alert 1 LTV %', 'Alert 2 LTV %']);
  for (const [id, v] of [['rc-max', '35'], ['rc-a1', '40'], ['rc-a2', '46']] as const) {
    assert.match(h, new RegExp(`<input type="number" step="any" id="${id}" value="${v}">`));
  }
});

test('AC6 EX2: ACRED를 고르면 40 / 45 / 52, 잠금 배너와 검사 배너가 ACRED 기준', () => {
  const d = fresh().data;
  const f = initialForm('collat', d, 'ACRED');
  assert.deepEqual(f, { kind: 'collat', a: 'ACRED', max: '40', a1: '45', a2: '52' });
  const h = rcPaneHtml(f, d, rcEval(f, d));
  assert.deepEqual(banners(h), [
    'info|REQ-L-0012 is pending for ACRED LTV steps (ACRED Alert 2 52% → 50%) — approve or reject it first',
    'ok|Save check passes · Max Borrow 40% < Alert 1 45% < Alert 2 52% < lowest LLTV 55%',
  ]);
  assert.equal(rcEval(f, d).request, null);
});

test('AC7 EX1 EX4 EX7 EX8: 배너 글자와 종류', () => {
  const d = fresh().data;
  const cases: Array<[string, string, string, string]> = [
    ['35', '40', '46', 'ok|Save check passes · Max Borrow 35% < Alert 1 40% < Alert 2 46% < lowest LLTV 50%'],
    ['35', '40', '48', 'ok|Save check passes · Max Borrow 35% < Alert 1 40% < Alert 2 48% < lowest LLTV 50%'],
    ['35', '40', '50', 'bad|Save check fails · Max Borrow 35% < Alert 1 40% < Alert 2 50% < lowest LLTV 50%'],
    ['40', '40', '46', 'bad|Save check fails · Max Borrow 40% < Alert 1 40% < Alert 2 46% < lowest LLTV 50%'],
  ];
  for (const [max, a1, a2, want] of cases) {
    const f = collat(d, max, a1, a2);
    assert.deepEqual(banners(rcCheckHtml(rcEval(f, d).check)), [want]);
  }
});

test('AC7 AC11: checkBanner 규칙(통과면 모든 문구, 실패면 실패한 문구만 순서대로)', () => {
  assert.deepEqual(checkBanner([['a', true], ['b', true]]), { ok: true, text: 'Save check passes · a · b' });
  assert.deepEqual(checkBanner([['a', false], ['b', true], ['c', false]]), { ok: false, text: 'Save check fails · a · c' });
});

test('AC8 EX10: Fees 칸 라벨 · 값 · 배너, Submit 비활성', () => {
  const d = fresh().data;
  const f = initialForm('fees', d);
  const h = body(f, d);
  const labels = [...h.matchAll(/<label for="(rc-[^"]+)">([^<]*)<\/label>/g)].map((m) => m[2]);
  assert.deepEqual(labels, ['Borrower Fee Rate %', 'Lender Fee Rate %', 'Fee recipient address']);
  assert.match(h, /<input type="number" step="any" id="rc-fee" value="0.5">/);
  assert.match(h, /<input type="number" step="any" id="rc-lenderFee" value="0">/);
  assert.match(h, /<input type="text" id="rc-feeTo" value="0x7d1e…a930" maxlength="500">/);
  assert.deepEqual(banners(h), ['ok|Save check passes · Fee rates are between 0% and 5% · Fee recipient is a registered DAP fee wallet (DAP Fee Wallet 1 · BitGo)']);
  assert.match(h, /id="rc-submit"[^>]*disabled/);
});

test('AC9 EX13 EX14 EX21: Fee recipient 값은 전체 주소 일치(대소문자 무시, 앞뒤 공백 제거)', () => {
  const t = fresh().data.treasury;
  assert.equal(feeToValue(t, '0x51AB…0E77'), '0x51ab…0e77');
  assert.equal(feeToValue(t, ' 0X7D1E…A930 '), '0x7d1e…a930');
  assert.equal(feeToValue(t, '0x51ab'), '0x51ab');
  assert.equal(feeToValue(t, '  0x9f00…  '), '0x9f00…');
});

test('AC10 EX17: Minimums 칸 라벨 · 값 · 배너', () => {
  const d = fresh().data;
  const h = body(initialForm('mins', d), d);
  const labels = [...h.matchAll(/<label for="(rc-[^"]+)">([^<]*)<\/label>/g)].map((m) => m[2]);
  assert.deepEqual(labels, ['Min Borrow Amount (USDC)', 'Min Lend Amount (USDC)']);
  assert.equal(inputVal(h, 'rc-minBorrow'), '1000');
  assert.equal(inputVal(h, 'rc-minLend'), '10000');
  assert.deepEqual(banners(h), ['ok|Save check passes · Minimums are positive']);
  assert.match(h, /id="rc-submit"[^>]*disabled/);
});

test('AC11 EX15 EX16 EX19 EX21: 실패 배너', () => {
  const d = fresh().data;
  const b = (f: RcForm): string[] => banners(rcCheckHtml(rcEval(f, d).check));
  assert.deepEqual(b(fees(d, { feeTo: '0x9f00…' })), ['bad|Save check fails · Fee recipient is not a registered DAP fee wallet']);
  assert.deepEqual(b(fees(d, { feeTo: '0x51ab' })), ['bad|Save check fails · Fee recipient is not a registered DAP fee wallet']);
  assert.deepEqual(b(fees(d, { fee: '6' })), ['bad|Save check fails · Fee rates are between 0% and 5%']);
  assert.deepEqual(b(mins(d, { minBorrow: '0' })), ['bad|Save check fails · Minimums are positive']);
  for (const f of [fees(d, { feeTo: '0x9f00…' }), fees(d, { fee: '6' }), mins(d, { minBorrow: '0' })]) assert.equal(rcEval(f, d).request, null);
});

test('AC12: 새 값마다 배너 · 변경 판정 · 제출 가능 여부가 같은 값 기준으로 정해진다', () => {
  const d = fresh().data;
  const a = rcEval(collat(d, '35', '40', '48'), d);
  assert.equal(a.changed, true);
  assert.equal(a.check?.ok, true);
  assert.notEqual(a.request, null);
  const b = rcEval(collat(d, '35', '40', '50'), d);
  assert.equal(b.changed, true);
  assert.equal(b.check?.ok, false);
  assert.equal(b.request, null);
});

test('AC13 EX1 EX3 EX4: 변경 있음 · 검사 통과 · 잠금 없음일 때만 활성', () => {
  const d = fresh().data;
  assert.equal(rcEval(collat(d, '35', '40', '46'), d).request, null);
  assert.notEqual(rcEval(collat(d, '35', '40', '48'), d).request, null);
  const locked = rcEval(collat(d, '40', '45', '50', 'ACRED'), d);
  assert.equal(locked.check?.text, 'Save check passes · Max Borrow 40% < Alert 1 45% < Alert 2 50% < lowest LLTV 55%');
  assert.equal(locked.changed, true);
  assert.equal(locked.request, null);
  assert.match(rcFootHtml(false), /id="rc-submit"[^>]*disabled/);
  assert.doesNotMatch(rcFootHtml(true), /disabled/);
});

test('AC14 EX9: 숫자로 비교하고 원래 값으로 되돌리면 변경 없음', () => {
  const d = fresh().data;
  assert.equal(rcEval(collat(d, '35', '40', '46'), d).changed, false);
  assert.equal(rcEval(collat(d, '35.0', '40', '46'), d).changed, false);
  assert.equal(rcEval(collat(d, '35', '40', '47'), d).changed, true);
  assert.equal(rcEval(collat(d, '36', '40', '46'), d).changed, true);
  assert.equal(rcEval(collat(d, '35', '41', '46'), d).changed, true);
});

test('AC15 EX14: Fees · Minimums 변경 판정', () => {
  const d = fresh().data;
  assert.equal(rcEval(fees(d, { feeTo: ' 0X7D1E…A930 ' }), d).changed, false);
  assert.equal(rcEval(fees(d, { feeTo: ' 0X7D1E…A930 ' }), d).request, null);
  assert.equal(rcEval(fees(d, { fee: '0.50' }), d).changed, false);
  assert.equal(rcEval(fees(d, { lenderFee: '0.1' }), d).changed, true);
  assert.equal(rcEval(mins(d, { minLend: '10000' }), d).changed, false);
  assert.equal(rcEval(mins(d, { minBorrow: '999' }), d).changed, true);
});

test('AC16 EX20: 잠금 배너, 여러 건이면 requests에서 가장 앞의 건', () => {
  const d = fresh().data;
  const base = d.requests[0]!;
  d.requests.push({ ...base, id: 'REQ-L-0013', target: 'Fees', summary: 'Borrower Fee Rate 0.50% → 0.60%' });
  d.requests.push({ ...base, id: 'REQ-L-0014', target: 'Fees', summary: 'second' });
  const f = fees(d, { fee: '0.75' });
  const e = rcEval(f, d);
  assert.equal(e.lock?.id, 'REQ-L-0013');
  assert.equal(e.request, null);
  const h = body(f, d);
  assert.deepEqual(banners(h)[0], 'info|REQ-L-0013 is pending for Fees (Borrower Fee Rate 0.50% → 0.60%) — approve or reject it first');
  assert.ok(h.indexOf('rc-banner') < h.indexOf('id="rc-fee"'), '잠금 배너가 탭 내용 맨 위');
  assert.match(h, /id="rc-fee" value="0.75"|id="rc-fee" value="0.5"/);
  assert.doesNotMatch(h, /id="rc-fee"[^>]*disabled/);
  assert.equal(rcEval(mins(d, { minLend: '20000' }), d).lock, undefined);
});

test('AC17: 다른 대상, In Review가 아닌 요청, settings가 아닌 요청은 잠금을 만들지 않는다', () => {
  const d = fresh().data;
  assert.equal(rcLock(d.requests, 'BUIDL LTV steps'), undefined);
  assert.equal(rcLock(d.requests, 'ACRED LTV steps')?.id, 'REQ-L-0012');
  const r = d.requests[0]!;
  assert.equal(rcLock([{ ...r, status: 'Approved' }], 'ACRED LTV steps'), undefined);
  assert.equal(rcLock([{ ...r, type: 'collat_remove' }], 'ACRED LTV steps'), undefined);
  assert.notEqual(rcEval(collat(d, '35', '40', '48'), d).request, null);
});

test('AC18 AC19 AC20 AC21 AC22 AC24 EX5: 제출하면 settings 요청 1건, 설정 값은 그대로', () => {
  const s = fresh();
  const before = JSON.stringify({ c: s.data.collat, g: s.data.globals, h: s.data.setHist });
  const r = submitRc(s, collat(s.data, '35', '40', '48'), NOW);
  assert.deepEqual(r, { kind: 'created', id: 'REQ-L-0013' });
  assert.equal(s.data.requests.length, 2);
  const q = s.data.requests[0]!;
  assert.deepEqual(
    { id: q.id, type: q.type, target: q.target, summary: q.summary, payload: q.payload, by: q.by, status: q.status, at: q.at },
    {
      id: 'REQ-L-0013',
      type: 'settings',
      target: 'BUIDL LTV steps',
      summary: 'BUIDL steps 35/40/46 → 35/40/48',
      payload: { kind: 'collat', a: 'BUIDL', max: 35, a1: 40, a2: 48 },
      by: 'ops',
      status: 'In Review',
      at: '11-17 08:15',
    },
  );
  assert.equal(s.data.seq.req, 14);
  assert.equal(s.data.audit[0]?.action, 'Request created · Lending Settings change');
  assert.equal(JSON.stringify({ c: s.data.collat, g: s.data.globals, h: s.data.setHist }), before);
});

test('AC19 AC20 AC21 EX11 EX12 EX13 EX18 EX23: 대상 · payload · 요약', () => {
  const cases: Array<[(d: Data) => RcForm, string, string, unknown]> = [
    [(d) => fees(d, { fee: '0.75' }), 'Fees', 'Borrower Fee Rate 0.50% → 0.75%', { kind: 'fees', g: { fee: 0.75 } }],
    [(d) => fees(d, { fee: '0.75', lenderFee: '0.1' }), 'Fees', 'Borrower Fee Rate 0.50% → 0.75%, Lender Fee Rate 0.00% → 0.10%', { kind: 'fees', g: { fee: 0.75, lenderFee: 0.1 } }],
    [(d) => fees(d, { feeTo: '0x51AB…0E77' }), 'Fees', 'Fee recipient 0x7d1e…a930 → 0x51ab…0e77', { kind: 'fees', g: { feeTo: '0x51ab…0e77' } }],
    [(d) => mins(d, { minLend: '20000' }), 'Minimums', 'Min Lend Amount 10,000 USDC → 20,000 USDC', { kind: 'mins', g: { minLend: 20000 } }],
    [(d) => fees(d, { fee: '0.125' }), 'Fees', 'Borrower Fee Rate 0.50% → 0.13%', { kind: 'fees', g: { fee: 0.125 } }],
    [(d) => mins(d, { minBorrow: '2000', minLend: '20000' }), 'Minimums', 'Min Borrow Amount 1,000 USDC → 2,000 USDC, Min Lend Amount 10,000 USDC → 20,000 USDC', { kind: 'mins', g: { minBorrow: 2000, minLend: 20000 } }],
  ];
  for (const [mk, target, summary, payload] of cases) {
    const s = fresh();
    const r = submitRc(s, mk(s.data), NOW);
    assert.equal(r.kind, 'created');
    const q = s.data.requests[0]!;
    assert.deepEqual({ target: q.target, summary: q.summary, payload: q.payload }, { target, summary, payload });
  }
  assert.equal(rcTarget('collat', 'tAAPL'), 'tAAPL LTV steps');
  assert.equal(rcTarget('fees'), 'Fees');
  assert.equal(rcTarget('mins'), 'Minimums');
});

test('AC13 AC22: 제출할 수 없는 값이면 요청을 만들지 않는다', () => {
  const s = fresh();
  assert.deepEqual(submitRc(s, collat(s.data, '35', '40', '46'), NOW), { kind: 'stale' });
  assert.equal(s.data.requests.length, 1);
  assert.equal(s.data.seq.req, 13);
  assert.equal(s.data.audit.length, 0);
});

test('AC23: 누르는 순간의 데이터로 다시 판정한다(가)(나)(다)', () => {
  const muts: Array<(d: Data) => void> = [
    (d) => {
      d.requests.push({ ...d.requests[0]!, id: 'REQ-L-0099', target: 'BUIDL LTV steps' });
    },
    (d) => {
      d.collat.splice(1, 1);
    },
    (d) => {
      d.collat[1] = { ...d.collat[1]!, status: 'Removed' };
    },
    (d) => {
      d.collat[1] = { ...d.collat[1]!, a2: 48 };
    },
    (d) => {
      d.markets.push({ ...d.markets[0]!, col: 'BUIDL', lltv: 47, status: 'Active' });
    },
  ];
  for (const m of muts) {
    const s = fresh();
    const f = collat(s.data, '35', '40', '48');
    assert.notEqual(rcEval(f, s.data).request, null);
    m(s.data);
    assert.deepEqual(submitRc(s, f, NOW), { kind: 'stale' });
    assert.equal(s.data.requests.filter((r) => r.id === 'REQ-L-0013').length, 0);
    assert.equal(s.data.seq.req, 13);
  }
  // 어긋나지 않으면 요약의 이전 값은 누른 시점의 값이다.
  const s = fresh();
  const f = fees(s.data, { fee: '0.75' });
  s.data.globals.fee = 0.6;
  submitRc(s, f, NOW);
  assert.equal(s.data.requests[0]?.summary, 'Borrower Fee Rate 0.60% → 0.75%');
  assert.equal(RC_TEXT.stale, 'Changed by another action. Try again.');
});

test('AC27: 입력과 요약은 글자 그대로 들어간다', () => {
  const d = fresh().data;
  d.requests.push({ ...d.requests[0]!, id: 'REQ-L-0013', target: 'Fees', summary: '<b>s</b>' });
  const f = fees(d, { feeTo: '<b>x</b>' });
  const h = body(f, d);
  assert.ok(!h.includes('<b>'));
  assert.match(h, /value="&lt;b&gt;x&lt;\/b&gt;"/);
  assert.ok(h.includes('(&lt;b&gt;s&lt;/b&gt;)'));
});

test('AC29: 고정 id', () => {
  assert.deepEqual(
    [RC_IDS.collat, RC_IDS.max, RC_IDS.a1, RC_IDS.a2, RC_IDS.fee, RC_IDS.lenderFee, RC_IDS.feeTo, RC_IDS.minBorrow, RC_IDS.minLend, RC_IDS.close, RC_IDS.cancel, RC_IDS.submit],
    ['rca', 'rc-max', 'rc-a1', 'rc-a2', 'rc-fee', 'rc-lenderFee', 'rc-feeTo', 'rc-minBorrow', 'rc-minLend', 'rc-close', 'rc-cancel', 'rc-submit'],
  );
  assert.deepEqual((['collat', 'fees', 'mins'] as const).map(rcTabId), ['rc-tab-collat', 'rc-tab-fees', 'rc-tab-mins']);
  const d = fresh().data;
  for (const [k, ids] of [['collat', ['rca', 'rc-max', 'rc-a1', 'rc-a2']], ['fees', ['rc-fee', 'rc-lenderFee', 'rc-feeTo']], ['mins', ['rc-minBorrow', 'rc-minLend']]] as const) {
    const h = body(initialForm(k, d), d);
    for (const id of ids) assert.ok(h.includes(`id="${id}"`), id);
  }
});

test('AC31 EX22 EX29: 빈 칸은 Enter a value, 다시 채우면 원래 배너', () => {
  const d = fresh().data;
  const b = (f: RcForm): string[] => banners(rcCheckHtml(rcEval(f, d).check));
  const want = ['bad|Save check fails · Enter a value'];
  assert.deepEqual(b(collat(d, '35', '40', '')), want);
  assert.deepEqual(b(collat(d, '', '40', '46')), want);
  assert.deepEqual(b(collat(d, '35', '', '46')), want);
  assert.deepEqual(b(fees(d, { fee: '' })), want);
  assert.deepEqual(b(fees(d, { lenderFee: '' })), want);
  assert.deepEqual(b(mins(d, { minBorrow: '' })), want);
  assert.deepEqual(b(mins(d, { minLend: '' })), want);
  assert.deepEqual(b(mins(d, { minBorrow: '', minLend: '10000.1234567' })), want);
  assert.equal(rcEval(fees(d, { lenderFee: '' }), d).request, null);
  assert.deepEqual(b(collat(d, '35', '40', '46')), ['ok|Save check passes · Max Borrow 35% < Alert 1 40% < Alert 2 46% < lowest LLTV 50%']);
  assert.equal(rcEval(collat(d, '35', '40', '46'), d).request, null);
});

test('AC32 EX26 EX28: USDC 소수 6자리 초과는 Up to 6 decimal places', () => {
  const d = fresh().data;
  const b = (f: RcForm): string[] => banners(rcCheckHtml(rcEval(f, d).check));
  assert.deepEqual(b(mins(d, { minBorrow: '1000.1234567' })), ['bad|Save check fails · Up to 6 decimal places']);
  assert.equal(rcEval(mins(d, { minBorrow: '1000.1234567' }), d).request, null);
  assert.deepEqual(b(mins(d, { minBorrow: '1000.123456' })), ['ok|Save check passes · Minimums are positive']);
  assert.notEqual(rcEval(mins(d, { minBorrow: '1000.123456' }), d).request, null);
  assert.deepEqual(b(mins(d, { minLend: '10000.1200000' })), ['bad|Save check fails · Up to 6 decimal places']);
  assert.equal(decimalCount('10000.1200000'), 7);
  assert.equal(decimalCount('1000'), 0);
  assert.equal(decimalCount('1.'), 0);
  const s = fresh();
  assert.deepEqual(submitRc(s, mins(s.data, { minBorrow: '1000.1234567' }), NOW), { kind: 'stale' });
});

test('AC33: LTV % · 요율 %는 자릿수 제한 없음, payload는 입력 값 그대로', () => {
  const s = fresh();
  assert.equal(rcEval(fees(s.data, { fee: '0.1234567891' }), s.data).check?.ok, true);
  const r = rcEval(collat(s.data, '35.123456789', '40', '46'), s.data).request;
  assert.deepEqual(r?.payload, { kind: 'collat', a: 'BUIDL', max: 35.123456789, a1: 40, a2: 46 });
  assert.equal(r?.summary, 'BUIDL steps 35/40/46 → 35.123456789/40/46');
});

test('AC34 EX25: 승인 담보가 모두 잠기면 첫 승인 담보, 잠금 배너, Submit 비활성', () => {
  const s = fresh();
  submitRc(s, collat(s.data, '35', '40', '48'), NOW);
  assert.equal(defaultCollat(s.data.collat, s.data.requests)?.a, 'tAAPL');
  assert.deepEqual(initialForm('collat', s.data), { kind: 'collat', a: 'tAAPL', max: '40', a1: '45', a2: '50' });
  const r = submitRc(s, collat(s.data, '40', '45', '52', 'tAAPL'), NOW);
  assert.equal(r.kind, 'created');
  assert.equal(s.data.requests[0]?.summary, 'tAAPL steps 40/45/50 → 40/45/52');
  const f = initialForm('collat', s.data);
  assert.deepEqual(f, { kind: 'collat', a: 'ACRED', max: '40', a1: '45', a2: '52' });
  const h = body(f, s.data);
  assert.equal(banners(h)[0], 'info|REQ-L-0012 is pending for ACRED LTV steps (ACRED Alert 2 52% → 50%) — approve or reject it first');
  assert.match(h, /id="rc-submit"[^>]*disabled/);
});

test('AC35: 승인 담보가 없으면 No approved collateral, 입력 칸 · Submit 비활성, Fees · Minimums는 영향 없음', () => {
  const d = fresh().data;
  for (const c of d.collat) c.status = 'Pending';
  const f = initialForm('collat', d);
  assert.deepEqual(f, { kind: 'collat', a: undefined, max: '', a1: '', a2: '' });
  const h = body(f, d);
  assert.ok(text(h).includes('No approved collateral'));
  assert.ok(!h.includes('<select'));
  for (const id of ['rc-max', 'rc-a1', 'rc-a2']) assert.match(h, new RegExp(`id="${id}" value="" disabled`));
  assert.match(h, /id="rc-submit"[^>]*disabled/);
  assert.notEqual(rcEval(fees(d, { fee: '0.75' }), d).request, null);
  assert.notEqual(rcEval(mins(d, { minLend: '20000' }), d).request, null);
});

test('AC36: ops · appr · co 모두 제출하고 by는 역할 키', () => {
  for (const role of ['ops', 'appr', 'co'] as const) {
    const s = fresh();
    s.role = role;
    submitRc(s, fees(s.data, { fee: '0.75' }), NOW);
    assert.equal(s.data.requests[0]?.by, role);
  }
});

test('AC37: Fee recipient 도움말이 없다', () => {
  const d = fresh().data;
  const h = body(initialForm('fees', d), d);
  assert.ok(!h.includes('Examples'));
  assert.ok(!h.includes('class="h"'));
});

test('AC38 EX24 EX27: LTV 범위 실패는 실패한 원소만 이어 보인다', () => {
  const d = fresh().data;
  const b = (f: RcForm): string[] => banners(rcCheckHtml(rcEval(f, d).check));
  assert.deepEqual(b(collat(d, '-5', '40', '46')), ['bad|Save check fails · LTV steps are between 0% and 100%']);
  assert.deepEqual(b(collat(d, '35', '40', '100')), ['bad|Save check fails · Max Borrow 35% < Alert 1 40% < Alert 2 100% < lowest LLTV 50% · LTV steps are between 0% and 100%']);
  assert.deepEqual(b(collat(d, '0', '40', '46')), ['bad|Save check fails · LTV steps are between 0% and 100%']);
  assert.equal(rcEval(collat(d, '-5', '40', '46'), d).request, null);
});

test('AC39: Active 마켓이 없으면 lowest LLTV 100, 만기 지난 Active 마켓은 들어간다', () => {
  const d = fresh().data;
  for (const m of d.markets) if (m.col === 'BUIDL') m.status = 'Paused';
  const e = rcEval(collat(d, '35', '40', '99'), d);
  assert.equal(e.check?.text, 'Save check passes · Max Borrow 35% < Alert 1 40% < Alert 2 99% < lowest LLTV 100%');
  assert.notEqual(e.request, null);
  const d2 = fresh().data;
  const m = d2.markets.find((x) => x.id === 'MKT-1031')!;
  assert.equal(m.status, 'Active');
  assert.ok(m.mat < '2026-11-17');
  assert.equal(rcEval(collat(d2, '40', '45', '52', 'ACRED'), d2).check?.text, 'Save check passes · Max Borrow 40% < Alert 1 45% < Alert 2 52% < lowest LLTV 55%');
});

test('AC41: Fee recipient 칸 maxlength 500, 줄바꿈은 공백 하나', () => {
  const d = fresh().data;
  assert.match(body(initialForm('fees', d), d), /id="rc-feeTo"[^>]*maxlength="500"/);
  assert.equal(feeToValue(d.treasury, 'a\nb\r\nc\rd'), 'a b c d');
  assert.equal(feeToValue(d.treasury, '0x51ab…0e77\n'), '0x51ab…0e77');
});

test('R12 AC26: 탭을 열 때 현재 값으로 채운다', () => {
  const d = fresh().data;
  assert.deepEqual(initialForm('fees', d), { kind: 'fees', fee: '0.5', lenderFee: '0', feeTo: '0x7d1e…a930' });
  assert.deepEqual(initialForm('mins', d), { kind: 'mins', minBorrow: '1000', minLend: '10000' });
  assert.deepEqual(initialForm('collat', d), { kind: 'collat', a: 'BUIDL', max: '35', a1: '40', a2: '46' });
  assert.equal(isRcKind('fees'), true);
  assert.equal(isRcKind('limits'), false);
});

test('AC1 AC5 AC6 AC8 AC10 AC13 AC16 AC29: 본문 구조(탭 줄, 칸 묶음, 라벨 연결, 배너 없음, 버튼 상태)', () => {
  const d = fresh().data;
  const h = body(initialForm('collat', d), d);
  assert.ok(h.startsWith('<div class="tabs" role="tablist"><button type="button" class="tab" role="tab" id="rc-tab-collat"'));
  assert.ok(h.includes('Collateral LTV steps</button><button type="button" class="tab" role="tab" id="rc-tab-fees"'));
  assert.ok(h.includes('<label for="rca">Collateral</label><select id="rca"'));
  for (const k of ['collat', 'fees', 'mins'] as const) {
    const b = body(initialForm(k, d), d);
    assert.equal((b.match(/<div class="rc-fields"><div class="f">/g) ?? []).length, 1, k);
    assert.ok(b.includes('</div></div><div id="rc-check"><div class="banner ok rc-banner">'), k);
    assert.ok(b.startsWith('<div class="tabs"'), k);
    assert.ok(b.includes('<div id="rc-pane" class="rc-pane" role="tabpanel"><div class="'), k);
  }
  assert.ok(body(initialForm('fees', d), d).includes('<div id="rc-pane" class="rc-pane" role="tabpanel"><div class="rc-fields">'));
  assert.equal(rcCheckHtml(null), '');
  assert.equal(rcFootHtml(true), '<button type="button" class="btn" id="rc-cancel" data-modal="cancel">Cancel</button><button type="button" class="btn p" id="rc-submit" data-action="rc-submit">Submit for approval</button>');
  assert.doesNotMatch(body(collat(d, '35', '40', '48'), d), /disabled/);
  assert.match(body(collat(d, '35', '40', '46'), d), /id="rc-submit"[^>]*disabled/);
});

test('AC6: 다른 담보를 고르면 그 담보 값으로 채운다(tAAPL)', () => {
  const d = fresh().data;
  assert.deepEqual(initialForm('collat', d, 'tAAPL'), { kind: 'collat', a: 'tAAPL', max: '40', a1: '45', a2: '50' });
  assert.deepEqual(initialForm('collat', d, 'BUIDL'), { kind: 'collat', a: 'BUIDL', max: '35', a1: '40', a2: '46' });
});

test('AC35: 승인 담보가 없으면 검사 배너도 잠금 배너도 없다', () => {
  const d = fresh().data;
  for (const c of d.collat) c.status = 'Pending';
  const f = initialForm('collat', d);
  const e = rcEval(f, d);
  assert.equal(e.check, null);
  assert.equal(e.lock, undefined);
  assert.equal(e.request, null);
  assert.ok(rcPaneHtml(f, d, e).endsWith('<div id="rc-check"></div>'));
  assert.ok(rcPaneHtml(f, d, e).startsWith('<div class="f"><label>Collateral</label><div class="rc-empty">No approved collateral</div>'));
});
