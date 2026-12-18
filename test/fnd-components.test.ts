// FND-001 공통 부품과 화면 틀 단위 테스트. HTML 문자열을 검사한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { REASONS, ROLES, LPA } from '../web/data/sample.ts';
import { badge, button, field, filters, modalFrame, pageHead, reasonModalBody, results, select, table, tabs, toastMessage } from '../web/views/components.ts';
import {
  auditButtonHtml,
  auditListHtml,
  auditPanelHtml,
  brandHtml,
  consoleTagHtml,
  crumbHtml,
  navHtml,
  notFoundHtml,
  placeholderHtml,
  roleOptions,
  signedInHtml,
} from '../web/views/shell.ts';
import { addAudit, createState } from '../web/lib/state.ts';
import type { AuditEntry } from '../web/lib/state.ts';
import { resolveRoute } from '../web/lib/route.ts';

const X = '<b>x</b>';
const EX = '&lt;b&gt;x&lt;/b&gt;';
const count = (s: string, sub: string) => s.split(sub).length - 1;
const texts = (html: string, tag: string) => [...html.matchAll(new RegExp(`<${tag}[^>]*>(.*?)</${tag}>`, 'g'))].map((m) => (m[1] ?? '').replace(/<[^>]+>/g, ''));

// ---- 페이지 머리 ----
test('AC23: 제목만 주면 제목만 그린다', () => {
  const h = pageHead({ title: 'Dash' });
  assert.match(h, /<h1[^>]*>Dash<\/h1>/);
  assert.ok(!h.includes('class="sub"'));
  assert.ok(!h.includes('class="acts"'));
  assert.ok(!h.includes('class="back"'));
  assert.ok(!h.includes('badge'));
});

test('AC24: 제목, 배지, 부제, 버튼, 뒤로 가기를 모두 그린다', () => {
  const h = pageHead({ title: 'Vault', badges: [{ text: 'Active', tone: 'ok' }], sub: 'Sub text', actions: '<button id="b1">Do</button>', back: { label: 'Vaults', action: 'goBack' } });
  assert.match(h, /<button type="button" class="back" data-action="goBack">← Vaults<\/button>/);
  assert.ok(h.indexOf('Vault</h1>') < h.indexOf('badge ok'));
  assert.ok(h.includes('<div class="sub">Sub text</div>'));
  assert.ok(h.includes('<button id="b1">Do</button>'));
});

test('AC87: 페이지 제목 요소의 title 속성이 전체 값이다', () => {
  const long = 'A very long title '.repeat(10);
  assert.ok(pageHead({ title: long }).includes(`title="${long}"`));
});

// ---- 탭 ----
test('AC25: 탭은 준 순서로 보이고 현재 탭 하나만 선택 상태다', () => {
  const h = tabs(['A', 'B', 'C'], 'B');
  assert.deepEqual(texts(h, 'button'), ['A', 'B', 'C']);
  assert.equal(count(h, 'aria-selected="true"'), 1);
  assert.match(h, /data-tab="B" aria-selected="true"/);
  assert.match(h, /data-tab="A" aria-selected="false"/);
});

// ---- 표 ----
test('AC26: 행이 없으면 colspan n칸에 빈 목록 문구', () => {
  const h = table(['A', 'B', 'C'], []);
  assert.equal(count(h, '<th>'), 3);
  assert.ok(h.includes('<td colspan="3" class="empty">No results</td>'));
  assert.ok(table(['A'], [], 'Nothing here').includes('<td colspan="1" class="empty">Nothing here</td>'));
});

test('AC27: 표는 .table-wrap 안에 있다', () => {
  assert.match(table(['A'], []), /^<div class="table-wrap"><table>/);
});

test('AC78: HTML 인자(버튼 영역, 표 행, 입력 칸 안쪽 컨트롤)는 그대로 넣는다', () => {
  assert.ok(table(['A'], ['<tr><td><button>Go</button></td></tr>']).includes('<tr><td><button>Go</button></td></tr>'));
  assert.ok(pageHead({ title: 't', actions: '<button>Go</button>' }).includes('<button>Go</button>'));
  assert.ok(field('L', '<input id="q">').includes('<input id="q">'));
});

// ---- 입력 칸, 선택 상자 ----
test('AC28: 필수, 도움말, 오류를 그리고 주지 않은 것은 그리지 않는다', () => {
  const h = field('Name', '<input id="n">', { req: true, help: 'Help', err: 'Bad' });
  assert.ok(h.indexOf('Name') < h.indexOf('*'));
  assert.ok(h.indexOf('<input id="n">') < h.indexOf('Help'));
  assert.ok(h.includes('<div class="h">Help</div>'));
  assert.ok(h.includes('<div class="err">Bad</div>'));
  const plain = field('Name', '<input id="n">');
  assert.ok(!plain.includes('*'));
  assert.ok(!plain.includes('class="h"'));
  assert.ok(!plain.includes('class="err"'));
});

test('AC29: 선택 상자의 id, 선택지 순서, 선택값', () => {
  const h = select('s1', ['One', 'Two', 'Three'], 'Two');
  assert.match(h, /^<select id="s1">/);
  assert.deepEqual(texts(h, 'option'), ['One', 'Two', 'Three']);
  assert.equal(count(h, ' selected'), 1);
  assert.ok(h.includes('<option value="Two" selected>Two</option>'));
});

test('AC44 R14: 처리를 주면 data-on으로 동작 이름이 붙고 주지 않으면 없다', () => {
  assert.ok(select('s1', ['A'], 'A', 'pick').includes('data-on="pick"'));
  assert.ok(!select('s1', ['A'], 'A').includes('data-on'));
});

// ---- 배지 ----
test('AC30: 배지 색조와 기본 neu, 이스케이프', () => {
  for (const t of ['ok', 'neu', 'warn', 'bad', 'info'] as const) assert.equal(badge('T', t), `<span class="badge ${t}">T</span>`);
  assert.equal(badge('T'), '<span class="badge neu">T</span>');
  assert.equal(badge(X), `<span class="badge neu">${EX}</span>`);
});

// ---- 필터 ----
test('AC43: 필터 묶음 안에 준 순서대로 이름 붙은 입력 칸 1개, 선택 상자 2개와 고정 id', () => {
  const h = filters([
    { kind: 'text', id: 'fq', label: 'Search', value: '', on: 'q' },
    { kind: 'select', id: 'fs1', label: 'Status', value: 'All', options: ['All', 'Active'], on: 's1' },
    { kind: 'select', id: 'fs2', label: 'Exposed', value: 'On', options: ['On', 'Off'], on: 's2' },
  ]);
  assert.match(h, /^<div class="filters" data-filters>/);
  assert.deepEqual(texts(h, 'label'), ['Search', 'Status', 'Exposed']);
  assert.ok(h.indexOf('id="fq"') < h.indexOf('id="fs1"'));
  assert.ok(h.indexOf('id="fs1"') < h.indexOf('id="fs2"'));
  assert.ok(h.includes('<label for="fq">'));
  assert.ok(h.includes('<input type="text" id="fq" value="" data-on="q">'));
  assert.equal(count(h, '<select'), 2);
});

test('R23: 결과 영역 표시', () => {
  assert.equal(results('<p>r</p>'), '<div class="results" data-results><p>r</p></div>');
});

// ---- 비활성 ----
test('AC80 R25: 비활성 컨트롤은 disabled 속성과 이유 글자', () => {
  const h = button('Approve', { disabled: true, reason: 'Pending' });
  assert.ok(h.includes(' disabled>Approve</button>'));
  assert.ok(h.includes('<span class="why">Pending</span>'));
  assert.ok(!button('Approve').includes('disabled'));
  assert.ok(!button('Approve', { reason: 'Pending' }).includes('Pending'));
});

// ---- 모달 ----
test('R16: 모달 틀은 머리에 ✕ 버튼이 있다', () => {
  const h = modalFrame('T', '<p>b</p>');
  assert.ok(h.includes('role="dialog"'));
  assert.ok(h.includes('data-modal="close"'));
  assert.ok(h.includes('<p>b</p>'));
});

test('AC34 AC47: 사유 입력 모달의 선택지, 기본값, id, 안내 문구', () => {
  const h = reasonModalBody('Desc');
  assert.equal(REASONS.length, 6);
  const sel = h.slice(h.indexOf('<select'), h.indexOf('</select>'));
  assert.deepEqual(texts(sel + '</select>', 'option'), REASONS);
  assert.ok(sel.includes(`<option value="${REASONS[0]}" selected>`));
  assert.equal(count(sel, ' selected'), 1);
  assert.ok(h.includes('id="rcode"'));
  assert.ok(h.includes('id="rmemo"'));
  assert.ok(h.includes('placeholder="Shown in the audit log"'));
  assert.ok(h.includes('Reason code <span class="req">*</span>'));
  assert.ok(h.includes('>Cancel</button>'));
  assert.ok(h.includes('>Apply now</button>'));
});

// ---- 이스케이프(AC77) ----
test('AC77: 글자 인자는 모두 이스케이프한다', () => {
  const cases = [
    pageHead({ title: X }),
    pageHead({ title: 't', sub: X }),
    pageHead({ title: 't', back: { label: X, action: 'a' } }),
    tabs([X, 'b'], X),
    table([X], []),
    table(['a'], [], X),
    field(X, ''),
    field('a', '', { help: X }),
    field('a', '', { err: X }),
    select('s', [X], X),
    modalFrame(X, ''),
    reasonModalBody(X),
    badge(X),
    button(X),
  ];
  for (const h of cases) {
    assert.ok(!h.includes('<b>'), h);
    assert.ok(h.includes(EX), h);
  }
  assert.equal(toastMessage(X), X);
});

// ---- 범위 밖 인자(AC79) ----
test('AC79: 범위 밖 인자는 예외를 던진다', () => {
  assert.throws(() => select('s', ['A', 'B'], 'C'));
  assert.throws(() => select('s', [], ''));
  assert.throws(() => tabs(['A', 'B'], 'C'));
  assert.throws(() => tabs([], ''));
  assert.throws(() => table([], []));
  assert.throws(() => toastMessage(''));
  assert.doesNotThrow(() => toastMessage('ok'));
  // 배지 색조는 타입 검사에서 막는다.
  // @ts-expect-error AC79: ok, neu, warn, bad, info 밖의 색조
  badge('x', 'red');
});

// ---- 화면 틀 ----
const data = createState().data;

test('AC1: Admin Portal 메뉴 묶음과 항목 7개', () => {
  for (const r of ['ops', 'appr', 'co'] as const) {
    const h = navHtml(r, data, 'dashboard');
    assert.deepEqual(texts(h, 'div'), ['OVERVIEW', 'LENDING']);
    assert.deepEqual(
      [...h.matchAll(/<span class="lbl">(.*?)<\/span>/g)].map((m) => m[1]),
      ['Dashboard', 'Approvals', 'Earn', 'Borrow', 'Markets', 'Liquidity Providers', 'Lending Settings'],
    );
  }
});

test('AC2 AC3: 역할에 따라 다른 메뉴만 보인다', () => {
  const admin = navHtml('ops', data, 'dashboard');
  for (const l of ['Home', 'Offers', 'Positions', 'Wallet']) assert.ok(!admin.includes(`>${l}<`), l);
  const lp = navHtml('lp', data, 'lp_home');
  assert.deepEqual([...lp.matchAll(/<span class="lbl">(.*?)<\/span>/g)].map((m) => m[1]), ['Home', 'Offers', 'Positions', 'Wallet']);
  assert.ok(!lp.includes('Activity'));
  assert.ok(!lp.includes('Dashboard'));
});

test('AC4 EX8: SIGNED IN 묶음과 LP 브랜드', () => {
  const h = signedInHtml('lp');
  assert.ok(h.includes('SIGNED IN'));
  const lines = [...h.matchAll(/<div class="line[^"]*"[^>]*>(.*?)<\/div>/g)].map((m) => m[1]);
  assert.deepEqual(lines, [ROLES.lp.name, `${LPA.name} · approved LP`, LPA.wallet]);
  assert.deepEqual(lines, ['Mira Hassan', 'Institution A · approved LP', '0x5c3d…71a0']);
  assert.ok(brandHtml('lp').includes('LP Console · Institution A'));
  assert.equal(signedInHtml('ops'), '');
});

test('AC87: 기관 이름, 지갑 주소는 title 속성에 전체 값', () => {
  const h = signedInHtml('lp');
  assert.ok(h.includes(`title="${LPA.wallet}"`));
  assert.ok(h.includes(`title="${LPA.name} · approved LP"`));
  assert.ok(brandHtml('lp').includes(`title="LP Console · ${LPA.name}"`));
});

test('AC51 AC56: 브랜드 글자', () => {
  assert.equal(brandHtml('ops'), '<b>DAP</b><small>Admin Portal</small>');
  assert.ok(brandHtml('lp').startsWith('<b>DAP Lending</b>'));
});

test('AC56 AC57 R26: (To-Be), TO-BE · policy v0.1 글자가 없고 LP 표지가 있다', () => {
  for (const r of ['ops', 'appr', 'co', 'lp'] as const) {
    const all = brandHtml(r) + navHtml(r, data, r === 'lp' ? 'lp_home' : 'dashboard') + signedInHtml(r) + consoleTagHtml(r);
    assert.ok(!all.includes('(To-Be)'));
    assert.ok(!all.includes('TO-BE'));
  }
  assert.ok(consoleTagHtml('lp').includes('LP CONSOLE · approved LP only'));
  assert.equal(consoleTagHtml('ops'), '');
});

test('AC6 EX1: 역할 선택지는 ROLES 4개이고 글자는 "<name> — <label>"', () => {
  const h = roleOptions('ops');
  assert.deepEqual(texts(h, 'option'), ['Ops Lee — Ops · requester', 'Sara Kim — Approver', 'Dana Park — Compliance Officer', 'Mira Hassan — LP user · Institution A']);
  assert.ok(h.includes('<option value="ops" selected>'));
  assert.equal(count(h, ' selected'), 1);
});

test('AC12 AC13 EX2 EX3: Approvals 메뉴 숫자', () => {
  assert.ok(!navHtml('ops', data, 'dashboard').includes('class="cnt"'));
  assert.ok(navHtml('appr', data, 'dashboard').includes('<span class="lbl">Approvals</span><span class="cnt">1</span>'));
});

test('AC88: 메뉴 숫자 100이면 99+', () => {
  const d = createState().data;
  const base = d.requests[0];
  assert.ok(base);
  for (let i = 0; i < 99; i++) d.requests.push({ ...base, id: `R${i}` });
  assert.ok(navHtml('appr', d, 'dashboard').includes('<span class="cnt">99+</span>'));
  d.requests.pop();
  assert.ok(navHtml('appr', d, 'dashboard').includes('<span class="cnt">99</span>'));
});

test('AC15 EX7: LP Positions 숫자 1, 나머지 숫자 없음', () => {
  const h = navHtml('lp', data, 'lp_home');
  assert.equal(count(h, 'class="cnt"'), 1);
  assert.ok(h.includes('<span class="lbl">Positions</span><span class="cnt">1</span>'));
});

test('AC20 EX9 EX10 EX13: 선택 메뉴 하나만 aria-current', () => {
  const cases: Array<[Parameters<typeof navHtml>[0], Parameters<typeof navHtml>[2], string]> = [
    ['ops', 'dashboard', 'Dashboard'],
    ['ops', 'vault', 'Earn'],
    ['ops', 'position', 'Borrow'],
    ['ops', 'market', 'Markets'],
    ['ops', 'review', 'Approvals'],
    ['lp', 'lp_lending', 'Positions'],
  ];
  for (const [r, k, label] of cases) {
    const h = navHtml(r, data, k);
    assert.equal(count(h, 'aria-current="page"'), 1);
    assert.match(h, new RegExp(`aria-current="page"><span class="lbl">${label}</span>`));
  }
});

test('AC49 EX17: 위치 표시 HTML은 ID를 이스케이프한다', () => {
  const r = resolveRoute('#/vault/%3Cb%3Ex%3C%2Fb%3E', 'ops', data);
  assert.equal(crumbHtml(r, data), `Home / Earn / Vaults / ${EX}`);
  const m = resolveRoute('#/market/%3Cb%3Ex%3C%2Fb%3E', 'ops', data);
  assert.equal(crumbHtml(m, data), `Home / Markets / ${EX}`);
});

test('AC22 AC81 R10: 빈 자리 제목은 메뉴 이름, 상세는 상위 메뉴 이름', () => {
  assert.match(placeholderHtml('lps'), /<h1[^>]*>Liquidity Providers<\/h1>/);
  assert.match(placeholderHtml('lp_lending'), /<h1[^>]*>Positions<\/h1>/);
  assert.match(placeholderHtml('review'), /<h1[^>]*>Approvals<\/h1>/);
  assert.match(placeholderHtml('vault'), /<h1[^>]*>Earn<\/h1>/);
  assert.match(placeholderHtml('position'), /<h1[^>]*>Borrow<\/h1>/);
  assert.match(placeholderHtml('market'), /<h1[^>]*>Markets<\/h1>/);
});

test('AC93 AC103 EX21 EX36 EX37 EX39: not found 안내와 버튼', () => {
  const cases = [
    ['vault', 'VLT-999', 'Vault VLT-999 not found', '← Vaults', 'earn'],
    ['review', 'REQ-L-9999', 'Request REQ-L-9999 not found', '← Approvals', 'approvals'],
    ['position', 'POS-9999', 'Position POS-9999 not found', '← Positions', 'borrow'],
    ['market', 'MKT-9999', 'Market MKT-9999 not found', '← Markets', 'markets'],
  ] as const;
  for (const [k, id, msg, btn, parent] of cases) {
    const h = notFoundHtml(k, id);
    assert.ok(h.includes(`<p>${msg}</p>`), h);
    assert.ok(h.includes(`data-nav="${parent}">${btn}</button>`), h);
  }
});

test('AC94 EX38: not found 안내의 ID는 이스케이프한다', () => {
  const h = notFoundHtml('vault', X);
  assert.ok(h.includes(`<p>Vault ${EX} not found</p>`));
  assert.ok(!h.includes('<b>'));
});

test('AC55 AC38: Audit log 버튼은 Admin 역할에만', () => {
  for (const r of ['ops', 'appr', 'co'] as const) assert.match(auditButtonHtml(r, false), /id="audit-btn"[^>]*>Audit log<\/button>/);
  assert.equal(auditButtonHtml('lp', true), '');
});

test('AC37: 감사 기록은 최신 순, 굵은 조치 · 대상, 시각 · 사용자 (역할) · 사유', () => {
  const s = createState();
  s.role = 'co';
  addAudit(s, 'Gate OFF', 'EG-01', '', Date.UTC(2026, 0, 1, 0, 5));
  addAudit(s, 'Exposed OFF', 'VLT-001', 'Other · x', Date.UTC(2026, 0, 1, 0, 10));
  const h = auditListHtml(s.data.audit);
  assert.ok(h.indexOf('Exposed OFF') < h.indexOf('Gate OFF'));
  assert.ok(h.includes('<b>Exposed OFF</b> · VLT-001<br><span class="muted">11-17 08:10 · Dana Park (Compliance Officer) · Other · x</span>'));
  assert.ok(h.includes('<b>Gate OFF</b> · EG-01<br><span class="muted">11-17 08:05 · Dana Park (Compliance Officer)</span>'));
  assert.ok(auditPanelHtml(s.data.audit).includes('data-audit="close">Close</button>'));
});

test('AC39: 기록이 없으면 No actions yet', () => {
  assert.equal(auditListHtml([]), '<div class="empty">No actions yet</div>');
});

test('AC89: 1000건이 모두 한 목록에 있다', () => {
  const list: AuditEntry[] = Array.from({ length: 1000 }, (_, i) => ({ at: '11-17 08:00', who: 'w', role: 'r', action: `A${i}`, target: 't', reason: '' }));
  const h = auditListHtml(list);
  assert.equal(count(h, '<ol'), 1);
  assert.equal(count(h, '<li class="it">'), 1000);
});

test('AC77: 감사 기록 값은 이스케이프한다', () => {
  const h = auditListHtml([{ at: X, who: X, role: X, action: X, target: X, reason: X }]);
  assert.ok(!h.includes('<b>x'));
});
