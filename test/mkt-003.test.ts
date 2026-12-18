// MKT-003 Markets › Register market (Modal) 단위 테스트. 대조 규칙, 조건 표, 요청 내용, 상태 판정, 모달 HTML을 검사한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MKT_AT_MATURITY, MKT_LOAN_TOKEN, SAMPLE } from '../web/data/sample.ts';
import type { AppState, RoleKey } from '../web/lib/state.ts';
import { createState } from '../web/lib/state.ts';
import { newReq } from '../web/lib/requests.ts';
import { marketStatus } from '../web/lib/markets.ts';
import type { RmMarket } from '../web/lib/registerMarket.ts';
import { RM_TEXT, marketRegisterRequest, matchMarket, readMarket, termRows } from '../web/lib/registerMarket.ts';
import { RM_IDS, rmBody, rmFootHtml, rmResultHtml } from '../web/views/registerMarket.ts';
import { MKT_IDS, marketsHtml } from '../web/views/markets.ts';
import { defaultMktFilter } from '../web/lib/markets.ts';

const unesc = (s: string): string =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = (s: string): string => unesc(s.replace(/<[^>]+>/g, ''));

const NOW = 3600000 * 5;
const MARKETS = SAMPLE.markets as readonly RmMarket[];
const DATA = { collat: SAMPLE.collat, gates: SAMPLE.gates };
const mk = (id: string): RmMarket => MARKETS.find((m) => m.id === id) as RmMarket;
const M0909 = mk('MKT-0909');
const M0612 = mk('MKT-0612');

function st(role: RoleKey = 'ops'): AppState {
  const s = createState();
  s.role = role;
  return s;
}

/** 화면의 제출 흐름과 같은 순서: 읽기 → 요청 내용 → 공통 newReq(요청 + 감사 기록). */
function submit(s: AppState, input: string): string {
  const r = readMarket(input, s.data.markets as readonly RmMarket[]);
  if (r.kind !== 'ok') throw new Error('not found');
  const q = marketRegisterRequest(r.market);
  return newReq(s, q.type, q.target, q.summary, q.payload, NOW);
}

const values = (m: RmMarket): string[] => termRows(m, DATA).map((r) => r[1]);
const ids = (s: AppState): string[] => s.data.requests.map((r) => r.id);

// ---- 대조 ----

test('AC7 EX1 EX3: 앞뒤 공백을 지우고 대소문자를 무시한 전체 주소 일치로 찾는다', () => {
  assert.equal(matchMarket('0x9a0b…cc12', MARKETS)?.id, 'MKT-0909');
  assert.equal(matchMarket('  0X9A0B…CC12  ', MARKETS)?.id, 'MKT-0909');
  assert.equal(matchMarket('0x4e2c…71b0', MARKETS)?.id, 'MKT-0612');
});

test('AC7 AC10 EX4 EX6 EX7 EX14: 앞부분만 같거나 빈 입력이거나 줄임표가 다르면 찾지 못하고 입력 칸 값은 공백을 지운 입력', () => {
  for (const x of ['0x9a0bffff', '0x9a0b', '0x9a0', '0x9a0b...cc12', '', '   ', '0x9a0b…cc12x']) {
    assert.equal(matchMarket(x, MARKETS), undefined, x);
  }
  assert.deepEqual(readMarket('  0x9a0b  ', MARKETS), { kind: 'none', addr: '0x9a0b' });
  assert.deepEqual(readMarket('', MARKETS), { kind: 'none', addr: '' });
});

test('AC9 EX5: addr가 같아도 Unregistered가 아니면 찾지 못한다', () => {
  assert.equal(readMarket('0x2b7a…41c9', MARKETS).kind, 'none');
  const odd = [{ ...M0909, status: 'Active' }];
  assert.equal(matchMarket('0x9a0b…cc12', odd), undefined);
});

test('AC8: 맞는 Unregistered 마켓이 둘 이상이면 목록 순서의 첫 마켓', () => {
  const list = [{ ...M0909, id: 'A', status: 'Active' }, { ...M0909, id: 'B' }, { ...M0909, id: 'C', addr: '0X9A0B…CC12' }];
  assert.equal(matchMarket('0x9a0b…cc12', list)?.id, 'B');
});

test('AC13 EX3: 찾으면 결과에 마켓 addr 전체 값이 있다(입력 칸 값)', () => {
  const r = readMarket(' 0X9A0B…CC12 ', MARKETS);
  assert.equal(r.kind === 'ok' ? r.market.addr : '', '0x9a0b…cc12');
});

// ---- 조건 표 ----

test('AC14: 머리글과 행 이름(5행, Oracle은 LLTV와 Maturity 사이)', () => {
  const h = rmResultHtml(M0909, DATA);
  assert.deepEqual([...h.matchAll(/<th>([^<]*)<\/th>/g)].map((x) => x[1]), ['On-chain term', 'Value']);
  assert.deepEqual(termRows(M0909, DATA).map((r) => r[0]), [
    'Loan token · Collateral',
    'LLTV · Liquidation incentive',
    'Oracle',
    'Maturity · At maturity',
    'Enter gate · Liquidator gate',
  ]);
  assert.equal([...h.matchAll(/<tr><td>/g)].length, 5);
  assert.ok(h.includes('class="table-wrap"'));
});

test('AC15 AC16 EX1: MKT-0909 조건 표 값', () => {
  assert.deepEqual(values(M0909), [
    'USDC · ACRED',
    '55% · 4.2%',
    'Chainlink NAV',
    '2027-09-09 00:00 UTC · unpaid debt can be liquidated in full, regardless of LTV',
    'DAP Enter Gate 01 · DAP Liquidator Gate 01',
  ]);
});

test('AC15 AC16 EX2: MKT-0612 조건 표 값(등록되지 않은 Enter 게이트)', () => {
  assert.deepEqual(values(M0612), [
    'USDC · ACRED',
    '50% · 4.2%',
    'Chainlink NAV',
    '2027-06-12 00:00 UTC · unpaid debt can be liquidated in full, regardless of LTV',
    '0x4f4f…0a0a (not registered) · DAP Liquidator Gate 01',
  ]);
});

test('AC15: 공통 상수는 web/data에 있고, 담보가 collat에 없으면 Oracle은 "—"', () => {
  assert.equal(MKT_LOAN_TOKEN, 'USDC');
  assert.equal(MKT_AT_MATURITY, 'unpaid debt can be liquidated in full, regardless of LTV');
  const v = values({ ...M0909, col: 'NOPE' });
  assert.equal(v[0], 'USDC · NOPE');
  assert.equal(v[2], '—');
});

test('AC16: lg가 있고 등록 게이트면 그 이름, eg가 등록되지 않은 주소면 주소 + " (not registered)"', () => {
  const v = values({ ...M0909, eg: '0xabc', lg: '0xe61a…07c1' });
  assert.equal(v[4], '0xabc (not registered) · DAP Enter Gate 01');
});

test('AC17 AC27 AC3: 조건 표에는 입력 컨트롤이 없고 자동 검증 표, Pass · Fail 배지, 도움말이 없다', () => {
  const h = rmBody({ addr: '0x9a0b…cc12', read: M0909, data: DATA });
  assert.equal([...h.matchAll(/<(input|select|textarea)\b/g)].length, 1);
  assert.ok(h.includes(`id="${RM_IDS.addr}"`));
  assert.ok(!h.includes('Auto check'));
  assert.ok(!/\b(Pass|Fail)\b/.test(text(h)));
  assert.ok(!h.includes('Examples:'));
  assert.ok(!h.includes('passes') && !h.includes('fails'));
  assert.ok(!h.includes('class="h"'));
});

test('조건 표 값은 esc()를 거친다', () => {
  const h = rmResultHtml({ ...M0909, col: '<b>' }, DATA);
  assert.ok(h.includes('USDC · &lt;b&gt;'));
  assert.ok(!h.includes('<b>'));
});

// ---- 모달 HTML ----

test('AC2 AC4 AC5 AC6 AC40 EX18: 막 연 모달의 입력 칸, 배너, 버튼, 이유 글자', () => {
  const h = rmBody({ addr: '', read: null, data: DATA });
  assert.match(h, /<label for="mid">Market ID <span class="req">\*<\/span><\/label>/);
  const input = /<input[^>]*id="mid"[^>]*>/.exec(h)?.[0] ?? '';
  assert.ok(input.includes('type="text"'));
  assert.ok(input.includes('placeholder="0x…"'));
  assert.ok(input.includes('value=""'));
  assert.ok(h.includes(`<div class="banner neu rm-banner">${RM_TEXT.banner}</div>`));
  assert.equal(RM_TEXT.banner, 'Markets are created on-chain by the Market Risk Manager (STK). Enter the Market ID they sent. There is no automatic detection.');
  const read = /<button[^>]*id="rm-read"[^>]*>Read from chain<\/button>/.exec(h)?.[0] ?? '';
  assert.ok(read && !read.includes('disabled'));
  assert.match(h, /<button type="button" class="btn" data-modal="cancel">Cancel<\/button><span class="why">Read from chain first<\/span><button[^>]*id="rm-submit"[^>]*disabled>Submit for approval<\/button>/);
  assert.ok(!h.includes('<table'));
  assert.ok(!h.includes('banner bad'));
});

test('AC10 AC37 AC33 AC40: 읽기 실패면 role="alert" 오류 배너, 조건 표 없음, Submit 비활성과 이유 글자', () => {
  const r = rmResultHtml('none', DATA);
  assert.equal(r, '<div class="banner bad" role="alert">No unregistered market with this ID.</div>');
  const f = rmFootHtml('none');
  assert.ok(/id="rm-submit"[^>]*disabled/.test(f));
  assert.ok(f.includes('<span class="why">Read from chain first</span><button'));
});

test('AC18 AC40 EX1 EX2: 찾으면 Submit 활성이고 이유 글자가 없다(게이트 등록 여부와 무관)', () => {
  for (const m of [M0909, M0612]) {
    const f = rmFootHtml(m);
    assert.ok(!f.includes('disabled'));
    assert.ok(!f.includes('Read from chain first'));
  }
  assert.equal(rmResultHtml(null, DATA), '');
});

test('AC1 R17: [+ Register market]은 Markets 탭과 Gates 탭 모두 모달을 여는 동작이 붙는다', () => {
  for (const tab of ['Markets', 'Gates']) {
    const h = marketsHtml({ data: SAMPLE, tab, filter: defaultMktFilter() });
    assert.match(h, new RegExp(`<button[^>]*id="${MKT_IDS.register}" data-action="mkt-register">\\+ Register market</button>`));
  }
  assert.equal(RM_TEXT.title, 'Register market');
});

// ---- 제출과 데이터 ----

test('AC19 AC20 EX9 EX10: 요청 · seq.req · 감사 기록', () => {
  const s = st();
  const id = submit(s, '0x9a0b…cc12');
  assert.equal(id, 'REQ-L-0013');
  const r = s.data.requests[0];
  assert.deepEqual(
    { id: r?.id, type: r?.type, target: r?.target, summary: r?.summary, payload: r?.payload, by: r?.by, status: r?.status },
    { id: 'REQ-L-0013', type: 'mkt_register', target: 'MKT-0909', summary: 'ACRED · 2027-09-09 · LLTV 55%', payload: { id: 'MKT-0909' }, by: 'ops', status: 'In Review' },
  );
  assert.equal(s.data.seq.req, 14);
  assert.deepEqual(ids(s), ['REQ-L-0013', 'REQ-L-0012']);
  assert.equal(s.data.audit.length, 1);
  const a = s.data.audit[0];
  assert.deepEqual(
    { who: a?.who, role: a?.role, action: a?.action, target: a?.target, reason: a?.reason },
    { who: 'Ops Lee', role: 'Ops · requester', action: 'Request created · Market registration', target: 'MKT-0909', reason: 'ACRED · 2027-09-09 · LLTV 55%' },
  );
});

test('AC19 EX11: MKT-0612 요청 내용', () => {
  assert.deepEqual(marketRegisterRequest(M0612), { type: 'mkt_register', target: 'MKT-0612', summary: 'ACRED · 2027-06-12 · LLTV 50%', payload: { id: 'MKT-0612' } });
  const s = st();
  assert.equal(submit(s, '0x4e2c…71b0'), 'REQ-L-0013');
});

test('AC22 AC24 EX10: 제출 뒤 MKT-0909는 Pending, 데이터의 status · exposed는 그대로, txs 건수 그대로', () => {
  const s = st();
  const txs = s.data.txs.length;
  submit(s, '0x9a0b…cc12');
  const m = s.data.markets.find((x) => x.id === 'MKT-0909');
  const m2 = s.data.markets.find((x) => x.id === 'MKT-0612');
  assert.ok(m && m2);
  assert.equal(marketStatus(m, s.data), 'Pending');
  assert.equal(marketStatus(m2, s.data), 'Unregistered');
  assert.equal(m.status, 'Unregistered');
  assert.equal(m.exposed, false);
  assert.equal(s.data.txs.length, txs);
  assert.equal(txs, 5);
});

test('AC23: 등록 요청이 In Review가 아니게 되면 Unregistered로 판정되고 다시 찾을 수 있다', () => {
  const s = st();
  submit(s, '0x9a0b…cc12');
  const r = s.data.requests[0];
  assert.ok(r);
  r.status = 'Rejected';
  const m = s.data.markets.find((x) => x.id === 'MKT-0909');
  assert.ok(m);
  assert.equal(marketStatus(m, s.data), 'Unregistered');
  assert.equal(readMarket('0x9a0b…cc12', s.data.markets as readonly RmMarket[]).kind, 'ok');
});

test('AC30 EX16: 세 Admin 역할 모두 요청을 만들고 by · who · role은 그 역할 값', () => {
  const want: Record<string, [string, string]> = { ops: ['Ops Lee', 'Ops · requester'], appr: ['Sara Kim', 'Approver'], co: ['Dana Park', 'Compliance Officer'] };
  for (const role of ['ops', 'appr', 'co'] as const) {
    const s = st(role);
    assert.equal(submit(s, '0x9a0b…cc12'), 'REQ-L-0013');
    assert.equal(s.data.requests[0]?.by, role);
    assert.deepEqual([s.data.audit[0]?.who, s.data.audit[0]?.role], want[role]);
  }
});

test('AC31 EX17: 이미 Pending인 마켓도 다시 찾고 요청이 한 건 더 생긴다', () => {
  const s = st();
  submit(s, '0x9a0b…cc12');
  const r = readMarket('0x9a0b…cc12', s.data.markets as readonly RmMarket[]);
  assert.equal(r.kind, 'ok');
  assert.equal(submit(s, '0x9a0b…cc12'), 'REQ-L-0014');
  assert.deepEqual(ids(s), ['REQ-L-0014', 'REQ-L-0013', 'REQ-L-0012']);
  assert.equal(s.data.requests[0]?.target, 'MKT-0909');
  assert.equal(s.data.requests[0]?.summary, 'ACRED · 2027-09-09 · LLTV 55%');
  assert.equal(s.data.seq.req, 15);
  assert.equal(s.data.audit.length, 2);
  const m = s.data.markets.find((x) => x.id === 'MKT-0909');
  assert.ok(m);
  assert.equal(marketStatus(m, s.data), 'Pending');
});

test('AC32: 만기가 지난 Unregistered 마켓도 찾고 Submit이 활성이다', () => {
  const old = { ...M0909, mat: '2020-01-01' };
  const r = readMarket('0x9a0b…cc12', [old]);
  assert.equal(r.kind, 'ok');
  assert.ok(!rmFootHtml(old).includes('disabled'));
  assert.equal(values(old)[3], '2020-01-01 00:00 UTC · unpaid debt can be liquidated in full, regardless of LTV');
});

