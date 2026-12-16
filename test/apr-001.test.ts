// APR-001 Approvals › Lending 요청 목록 단위 테스트. 화면 HTML 문자열과 계산 함수를 검사한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE, RT, ROLES } from '../web/data/sample.ts';
import type { ApprRequest, AprFilter } from '../web/lib/approvals.ts';
import { APR_FILTERS, approverRole, filterRequests, filterValue, requesterName, statusTone, typeLabel } from '../web/lib/approvals.ts';
import { APR_COLUMNS, APR_TABS, approvalsHtml } from '../web/views/approvals.ts';
import { select, tabs } from '../web/views/components.ts';
import { resolveRoute } from '../web/lib/route.ts';
import { createState } from '../web/lib/state.ts';

const unesc = (s: string): string =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = (s: string): string => unesc(s.replace(/<[^>]+>/g, ''));

interface Cell {
  attrs: string;
  inner: string;
  text: string;
  title: string | null;
}

function cells(row: string): Cell[] {
  return [...row.matchAll(/<td([^>]*)>(.*?)<\/td>/g)].map((m) => {
    const attrs = m[1] ?? '';
    const inner = m[2] ?? '';
    const t = /title="([^"]*)"/.exec(attrs);
    return { attrs, inner, text: text(inner), title: t ? unesc(t[1] ?? '') : null };
  });
}

function bodyRows(html: string): string[] {
  const body = /<tbody>(.*)<\/tbody>/s.exec(html)?.[1] ?? '';
  return [...body.matchAll(/<tr[^>]*>.*?<\/tr>/g)].map((m) => m[0]);
}

function requestRows(html: string): string[] {
  return bodyRows(html).filter((r) => r.startsWith('<tr class="click"'));
}

function h2(html: string): string {
  return text(/<h2>(.*?)<\/h2>/.exec(html)?.[1] ?? '');
}

function sampleReq(): ApprRequest {
  const r = SAMPLE.requests[0];
  if (!r) throw new Error('예시 요청 없음');
  return { id: r.id, type: r.type, target: r.target, summary: r.summary, by: r.by, at: r.at, status: r.status };
}

/** 합성 데이터 D(4.1). */
function dataD(): ApprRequest[] {
  return [
    { id: 'REQ-L-0014', type: 'lp_register', target: 'Institution B', summary: 'Register LP', by: 'co', at: '11-17 10:00', status: 'In Review' },
    { id: 'REQ-L-0013', type: 'toggle_on', target: 'BUIDL · 2026-12-31', summary: 'Exposed ON', by: 'ops', at: '11-17 09:40', status: 'Approved' },
    { ...sampleReq(), status: 'Rejected' },
  ];
}

function view(requests: readonly ApprRequest[], role = 'ops', filter: AprFilter = 'In Review'): string {
  return approvalsHtml({ requests, role, filter });
}

const ALL_TYPES = Object.keys(RT);

// ---- R1 ----

test('AC1: 제목(h1) Approvals와 부제 Requests that need a second person', () => {
  for (const role of ['ops', 'appr', 'co']) {
    const html = view([sampleReq()], role);
    assert.match(html, /<h1[^>]*>Approvals<\/h1>/);
    assert.match(html, /<div class="sub">Requests that need a second person<\/div>/);
  }
});

test('AC2: 탭은 Lending 하나이고 선택 상태(class on, aria-selected)다', () => {
  const html = view([sampleReq()]);
  const tabsHtml = [...html.matchAll(/<button[^>]*role="tab"[^>]*>(.*?)<\/button>/g)];
  assert.equal(tabsHtml.length, 1);
  assert.equal(tabsHtml[0]?.[1], 'Lending');
  assert.match(tabsHtml[0]?.[0] ?? '', /class="tab on"/);
  assert.match(tabsHtml[0]?.[0] ?? '', /aria-selected="true"/);
  assert.deepEqual(APR_TABS, ['Lending']);
  // 표와 필터는 탭과 관계없이 필터 값과 요청 데이터로만 정해진다.
  assert.match(html, /<section class="card apr-card"><div class="apr-head"><h2>Lending · 1<\/h2><select id="apf"/);
  assert.match(html, /<div class="apr-table"><div class="table-wrap"><table>/);
  assert.ok(html.endsWith('</table></div></div></section>'));
});

// ---- R2 ----

test('AC3: id apf 선택 상자, 선택지 In Review, Approved, Rejected, All 순서', () => {
  const html = view([sampleReq()]);
  const sel = /<select id="apf"[^>]*>(.*?)<\/select>/.exec(html);
  assert.ok(sel);
  const opts = [...(sel[1] ?? '').matchAll(/<option value="([^"]*)"/g)].map((m) => m[1]);
  assert.deepEqual(opts, ['In Review', 'Approved', 'Rejected', 'All']);
  assert.deepEqual(APR_FILTERS, ['In Review', 'Approved', 'Rejected', 'All']);
});

test('AC4 AC7: 필터 값이 없으면(처음 열기, 새로 고침, 메뉴를 눌러 비운 뒤) In Review이고 주소에 싣지 않는다', () => {
  assert.equal(filterValue(undefined), 'In Review');
  assert.equal(filterValue('Approved'), 'Approved');
  assert.equal(filterValue('All'), 'All');
  const html = view([sampleReq()], 'ops', filterValue(undefined));
  assert.match(html, /<option value="In Review" selected>/);
  // 주소는 탭만 담는다: Approvals 주소는 #/approvals이고 필터 값이 없다.
  const data = createState().data;
  assert.equal(resolveRoute('#/approvals', 'ops', data, () => APR_TABS).hash, '#/approvals');
});

test('AC5 EX4 EX5 EX8 EX9: In Review, Approved, Rejected 필터는 status가 같은 요청만', () => {
  const d = dataD();
  assert.deepEqual(filterRequests(d, 'In Review').map((r) => r.id), ['REQ-L-0014']);
  assert.deepEqual(filterRequests(d, 'Approved').map((r) => r.id), ['REQ-L-0013']);
  assert.deepEqual(filterRequests(d, 'Rejected').map((r) => r.id), ['REQ-L-0012']);
  for (const f of ['Approved', 'Rejected'] as const) {
    const html = view([sampleReq()], 'ops', f);
    assert.equal(h2(html), 'Lending · 0', f);
    assert.equal(requestRows(html).length, 0);
  }
  const ex8 = view(d, 'ops', 'In Review');
  assert.equal(h2(ex8), 'Lending · 1');
  const r8 = cells(requestRows(ex8)[0] ?? '');
  assert.equal(r8[0]?.text, 'REQ-L-0014');
  assert.equal(r8[5]?.text, 'Dana Park');
  const ex9 = view(d, 'ops', 'Approved');
  const r9 = cells(requestRows(ex9)[0] ?? '');
  assert.equal(h2(ex9), 'Lending · 1');
  assert.equal(r9[0]?.text, 'REQ-L-0013');
  assert.match(r9[5]?.inner ?? '', /^<span class="by"><span class="clip">Ops Lee<\/span> <span class="badge info">Your request<\/span><\/span>$/);
});

test('AC6 EX6: All 필터는 상태와 관계없이 모든 요청', () => {
  assert.equal(filterRequests(dataD(), 'All').length, 3);
  const html = view([sampleReq()], 'ops', 'All');
  assert.equal(h2(html), 'Lending · 1');
  assert.equal(cells(requestRows(html)[0] ?? '')[0]?.text, 'REQ-L-0012');
});

test('AC25: apf 선택 상자의 aria-label은 Status이고 보이는 label 요소가 없다', () => {
  const html = view([sampleReq()]);
  assert.match(html, /<select id="apf" data-on="apr-filter" aria-label="Status">/);
  assert.doesNotMatch(html, /<label/);
  // 공통 select()에 접근 이름을 주지 않으면 예전과 같다.
  assert.equal(select('x', ['A'], 'A'), '<select id="x"><option value="A" selected>A</option></select>');
  assert.equal(select('x', ['A'], 'A', undefined, 'L<'), '<select id="x" aria-label="L&lt;"><option value="A" selected>A</option></select>');
});

// ---- R3, R4 ----

test('AC8 EX22 AC24: 카드 제목 Lending · N, N은 fmt(n, 0), 행은 페이지 나눔 없이 모두', () => {
  assert.equal(h2(view([])), 'Lending · 0');
  const many = Array.from({ length: 1234 }, (_, i) => ({ ...sampleReq(), id: `REQ-${i}` }));
  const html = view(many);
  assert.equal(h2(html), 'Lending · 1,234');
  assert.equal(requestRows(html).length, 1234);
  const thousand = Array.from({ length: 1000 }, (_, i) => ({ ...sampleReq(), id: `R${i}`, status: 'Approved' }));
  assert.equal(requestRows(view(thousand, 'ops', 'Approved')).length, 1000);
  assert.equal(h2(view(thousand, 'ops', 'Approved')), 'Lending · 1,000');
});

test('AC9: 열 이름 8개 순서', () => {
  const html = view([sampleReq()]);
  const th = [...html.matchAll(/<th>(.*?)<\/th>/g)].map((m) => m[1]);
  assert.deepEqual(th, ['Request ID', 'Type', 'Target', 'Key facts', 'Approver role', 'Requested by', 'Requested at', 'Status']);
  assert.deepEqual(APR_COLUMNS, th);
});

test('AC10 EX7: 행 순서는 요청 데이터 순서(정렬하지 않음)', () => {
  const html = view(dataD(), 'co', 'All');
  assert.equal(h2(html), 'Lending · 3');
  const rows = requestRows(html).map(cells);
  assert.deepEqual(rows.map((c) => c[0]?.text), ['REQ-L-0014', 'REQ-L-0013', 'REQ-L-0012']);
  assert.deepEqual(rows.map((c) => c[1]?.text), ['LP registration', 'Re-enable', 'Lending Settings change']);
  assert.deepEqual(rows.map((c) => c[4]?.text), ['Compliance Officer', 'Approver', 'Approver']);
  assert.deepEqual(rows.map((c) => c[5]?.inner.includes('Your request')), [true, false, false]);
  assert.deepEqual(rows.map((c) => /badge (\w+)">([^<]*)</.exec(c[7]?.inner ?? '')?.slice(1)), [
    ['warn', 'In Review'],
    ['ok', 'Approved'],
    ['bad', 'Rejected'],
  ]);
});

test('AC11 EX4: 행이 없으면 머리는 그대로이고 8칸을 합친 행 하나에 No requests', () => {
  const html = view([]);
  assert.equal([...html.matchAll(/<th>/g)].length, 8);
  const rows = bodyRows(html);
  assert.equal(rows.length, 1);
  assert.equal(rows[0], '<tr><td colspan="8" class="empty">No requests</td></tr>');
});

// ---- R5 ----

test('AC12 AC13 EX11~EX19: Type은 RT[type].label, Approver role은 co면 Compliance Officer 그 밖에는 Approver', () => {
  const want: Record<string, [string, string]> = {
    mkt_register: ['Market registration', 'Approver'],
    toggle_on: ['Re-enable', 'Approver'],
    vault_register: ['Vault registration', 'Approver'],
    vault_change: ['Vault change', 'Approver'],
    settings: ['Lending Settings change', 'Approver'],
    collat_add: ['Approved collateral add', 'Compliance Officer'],
    collat_remove: ['Approved collateral remove', 'Compliance Officer'],
    liq_add: ['Liquidator add', 'Compliance Officer'],
    liq_remove: ['Liquidator remove', 'Compliance Officer'],
    gate_register: ['Gate registration', 'Compliance Officer'],
    gate_remove: ['Gate removal', 'Compliance Officer'],
    lp_register: ['LP registration', 'Compliance Officer'],
    lp_revoke: ['LP revoke', 'Compliance Officer'],
  };
  assert.deepEqual(Object.keys(want).sort(), [...ALL_TYPES].sort());
  for (const [type, [label, role]] of Object.entries(want)) {
    assert.equal(typeLabel(type), label, type);
    assert.equal(approverRole(type), role, type);
    for (const cur of ['ops', 'appr', 'co']) {
      const c = cells(requestRows(view([{ ...sampleReq(), type }], cur))[0] ?? '');
      assert.equal(c[1]?.text, label, type);
      assert.equal(c[4]?.text, role, `${type} ${cur}`);
    }
  }
});

// ---- R6 ----

test('AC14: Requested by 칸은 ROLES[by].name으로 시작', () => {
  for (const by of ['ops', 'appr', 'co', 'lp']) {
    const name = ROLES[by as keyof typeof ROLES].name;
    assert.equal(requesterName(by), name);
    const c = cells(requestRows(view([{ ...sampleReq(), by }], 'appr'))[0] ?? '');
    assert.ok(c[5]?.text.startsWith(name), by);
  }
});

test('AC15 EX1 EX2 EX3: by가 현재 역할과 같으면 이름 뒤 info 배지 Your request, 다르면 없음', () => {
  const mine = cells(requestRows(view([sampleReq()], 'ops'))[0] ?? '');
  assert.equal(mine[5]?.text, 'Ops Lee Your request');
  assert.match(mine[5]?.inner ?? '', /Ops Lee<\/span> <span class="badge info">Your request<\/span>/);
  for (const role of ['appr', 'co']) {
    const c = cells(requestRows(view([sampleReq()], role))[0] ?? '');
    assert.equal(c[5]?.text, 'Ops Lee', role);
    assert.doesNotMatch(c[5]?.inner ?? '', /badge/);
    assert.equal(c[4]?.text, 'Approver');
  }
});

test('AC16: 현재 역할이 바뀌면 배지는 바뀐 역할 기준', () => {
  const d = dataD();
  const byRole = (role: string): boolean[] => requestRows(view(d, role, 'All')).map((r) => r.includes('Your request'));
  assert.deepEqual(byRole('ops'), [false, true, true]);
  assert.deepEqual(byRole('co'), [true, false, false]);
  assert.deepEqual(byRole('appr'), [false, false, false]);
});

// ---- R7 ----

test('AC17: Status 배지 글자는 status, 톤은 Approved ok, Rejected bad, In Review warn', () => {
  assert.equal(statusTone('Approved'), 'ok');
  assert.equal(statusTone('Rejected'), 'bad');
  assert.equal(statusTone('In Review'), 'warn');
  for (const [status, tone] of [['Approved', 'ok'], ['Rejected', 'bad'], ['In Review', 'warn']] as const) {
    const c = cells(requestRows(view([{ ...sampleReq(), status }], 'ops', 'All'))[0] ?? '');
    assert.equal(c[7]?.inner, `<span class="badge ${tone}">${status}</span>`);
  }
});

// ---- R8 ----

test('AC18 AC19 EX21: 행은 눌러 검토 화면으로 가는 동작, Request ID 칸은 #/review/<id> 링크', () => {
  const row = requestRows(view([sampleReq()]))[0] ?? '';
  assert.match(row, /^<tr class="click" data-action="apr-open" data-value="REQ-L-0012">/);
  const c = cells(row);
  assert.match(c[0]?.inner ?? '', /^<a class="clip" href="#\/review\/REQ-L-0012">REQ-L-0012<\/a>$/);
  assert.equal(resolveRoute('#/review/REQ-L-0012', 'ops', createState().data).notFound, false);
});

// ---- R9 ----

test('AC20 EX1 EX10: Request ID, Target, Key facts, Requested at은 글자 그대로(변환, 시간대 표기 없음), 특수 문자는 이스케이프', () => {
  const ex1 = cells(requestRows(view([sampleReq()]))[0] ?? '');
  assert.deepEqual(
    ex1.map((c) => c.text),
    ['REQ-L-0012', 'Lending Settings change', 'ACRED LTV steps', 'ACRED Alert 2 52% → 50%', 'Approver', 'Ops Lee Your request', '11-17 09:20', 'In Review'],
  );
  const ex10 = cells(requestRows(view([{ ...sampleReq(), target: '<b>X</b>' }]))[0] ?? '');
  assert.equal(ex10[2]?.text, '<b>X</b>');
  assert.doesNotMatch(ex10[2]?.inner ?? '', /<b>/);
  const sp = `<i>&"'</i>`;
  const r = cells(requestRows(view([{ ...sampleReq(), id: sp, target: sp, summary: sp, at: sp }]))[0] ?? '');
  for (const i of [0, 2, 3, 6]) {
    assert.equal(r[i]?.text, sp, String(i));
    assert.doesNotMatch(r[i]?.inner ?? '', /<i>/);
  }
});

// ---- R10 ----

test('AC21 AC22: Request ID 칸은 굵은 글자 class b, 요청 행은 class click, No requests 행은 click이 아님', () => {
  const row = requestRows(view([sampleReq()]))[0] ?? '';
  assert.deepEqual(
    cells(row).map((c) => /class="([^"]*)"/.exec(c.attrs)?.[1]),
    ['b c-id', 'c-type', 'c-target', 'c-facts', 'c-role', 'c-by', 'c-at', 'c-status'],
  );
  assert.doesNotMatch(cells(row)[1]?.attrs ?? '', /\bb\b/);
  assert.doesNotMatch(bodyRows(view([]))[0] ?? '', /click/);
});

// ---- R11 ----

test('AC23 AC27 AC29 EX23: 여섯 칸은 늘 title을 달고 값은 데이터 값(Requested by는 이름만), 말줄임 요소 안에 둔다', () => {
  const long = 'W'.repeat(200);
  const c = cells(requestRows(view([{ ...sampleReq(), target: long, summary: long }], 'ops'))[0] ?? '');
  assert.deepEqual(
    c.map((x) => x.title),
    ['REQ-L-0012', 'Lending Settings change', long, long, null, 'Ops Lee', '11-17 09:20', null],
  );
  // 넘치지 않는 짧은 값에도 단다(AC29).
  const s = cells(requestRows(view([sampleReq()], 'appr'))[0] ?? '');
  assert.deepEqual(s.map((x) => x.title), ['REQ-L-0012', 'Lending Settings change', 'ACRED LTV steps', 'ACRED Alert 2 52% → 50%', null, 'Ops Lee', '11-17 09:20', null]);
  // 말줄임 요소: Request ID는 링크 자체, Requested by는 이름 부분만(배지는 밖).
  assert.match(c[0]?.inner ?? '', /^<a class="clip"/);
  for (const i of [1, 2, 3, 6]) assert.match(c[i]?.inner ?? '', /^<span class="clip">[^<]*<\/span>$/, String(i));
  assert.match(c[5]?.inner ?? '', /^<span class="by"><span class="clip">Ops Lee<\/span> <span class="badge info">Your request<\/span><\/span>$/);
});

test('AC23 AC27: title 값에 HTML 특수 문자가 있어도 글자 그대로(속성 이스케이프)', () => {
  const sp = `<b>"x" & 'y'</b>`;
  const c = cells(requestRows(view([{ ...sampleReq(), id: sp, target: sp, summary: sp, at: sp }]))[0] ?? '');
  for (const i of [0, 2, 3, 6]) {
    assert.equal(c[i]?.title, sp, String(i));
    assert.match(c[i]?.attrs ?? '', /title="&lt;b&gt;&quot;x&quot; &amp; &#39;y&#39;&lt;\/b&gt;"/);
  }
});

// ---- 6장 ----

test('6장: 요청 목록이 비어 있으면 Lending · 0, No requests, 오류 없음', () => {
  for (const f of APR_FILTERS) {
    const html = view([], 'ops', f);
    assert.equal(h2(html), 'Lending · 0');
    assert.match(html, /No requests/);
    assert.match(html, new RegExp(`<option value="${f}" selected>`));
  }
});

test('6장: ops, appr, co 모두 같은 목록을 보고 다른 점은 배지뿐이다', () => {
  const d = dataD();
  const strip = (h: string): string => h.replace(/ <span class="badge info">Your request<\/span>/g, '');
  const ops = strip(view(d, 'ops', 'All'));
  assert.equal(strip(view(d, 'appr', 'All')), ops);
  assert.equal(strip(view(d, 'co', 'All')), ops);
});

// ---- 스펙 변경(Q15~Q22) ----

test('AC2(Q21): 선택 탭에만 class tab on과 aria-selected="true"가 둘 다 있고 공통 tabs() 출력은 바뀌지 않는다', () => {
  const html = view([sampleReq()]);
  const btns = [...html.matchAll(/<button[^>]*role="tab"[^>]*>/g)].map((m) => m[0]);
  assert.equal(btns.length, 1);
  assert.match(btns[0] ?? '', /class="tab on"/);
  assert.match(btns[0] ?? '', /aria-selected="true"/);
  assert.doesNotMatch(tabs(['Lending'], 'Lending'), /class="tab on"/);
});

test('AC40(Q20): #apf와 카드 제목 h2(Lending · N)는 카드 안 같은 머리 요소(.apr-head)에 있다', () => {
  for (const f of APR_FILTERS) {
    const html = view(dataD(), 'ops', f);
    const head = /<section class="card[^"]*"><div class="apr-head">(.*?)<\/div>/.exec(html)?.[1] ?? '';
    assert.match(head, /^<h2>Lending · \d+<\/h2><select id="apf"[^>]*aria-label="Status"[^>]*>.*<\/select>$/, f);
  }
});
