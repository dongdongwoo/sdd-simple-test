// FND-001 공통 부품, 화면 틀, 주소 해석의 정확한 출력 단위 테스트.
import test from 'node:test';
import assert from 'node:assert/strict';
import { badge, button, field, filters, pageHead, reasonModalBody, select, table, tabs } from '../web/views/components.ts';
import { auditListHtml, navHtml, notFoundHtml, placeholderHtml, roleOptions } from '../web/views/shell.ts';
import { createState } from '../web/lib/state.ts';
import { SCREENS, crumbText, frameOf, parseHash, resolveRoute, resolveTab } from '../web/lib/route.ts';
import type { ScreenKey } from '../web/lib/route.ts';

const data = createState().data;

test('AC23 AC24 R11: 페이지 머리 출력', () => {
  assert.equal(pageHead({ title: 'Dash' }), '<header class="page-head"><div class="ph-main"><div class="ph-title"><h1 title="Dash">Dash</h1></div></div></header>');
  assert.equal(
    pageHead({ title: 'V', badges: [{ text: 'A', tone: 'ok' }, { text: 'B' }], sub: 'S', actions: '<i>x</i>', back: { label: 'L', action: 'go' } }),
    '<header class="page-head"><div class="ph-main"><button type="button" class="back" data-action="go">← L</button><div class="ph-title"><h1 title="V">V</h1><span class="badge ok">A</span><span class="badge neu">B</span></div><div class="sub">S</div></div><div class="acts"><i>x</i></div></header>',
  );
});

test('AC25 R12: 탭 줄 출력', () => {
  assert.equal(
    tabs(['A', 'B'], 'A'),
    '<div class="tabs" role="tablist"><button type="button" class="tab" role="tab" data-tab="A" aria-selected="true">A</button><button type="button" class="tab" role="tab" data-tab="B" aria-selected="false">B</button></div>',
  );
});

test('AC26 R13: 표 출력', () => {
  assert.equal(table(['A', 'B'], ['<tr>1</tr>', '<tr>2</tr>']), '<div class="table-wrap"><table><thead><tr><th>A</th><th>B</th></tr></thead><tbody><tr>1</tr><tr>2</tr></tbody></table></div>');
});

test('AC28 AC29 R14: 입력 칸과 선택 상자 출력', () => {
  assert.equal(field('N', '<input>'), '<div class="f"><label>N</label><input></div>');
  assert.equal(field('N', '<input>', { for: 'i', req: true, help: 'H', err: 'E' }), '<div class="f"><label for="i">N <span class="req">*</span></label><input><div class="h">H</div><div class="err">E</div></div>');
  assert.equal(select('s', ['A', 'B'], 'B'), '<select id="s"><option value="A">A</option><option value="B" selected>B</option></select>');
  assert.equal(select('s', ['A'], 'A', 'go'), '<select id="s" data-on="go"><option value="A" selected>A</option></select>');
});

test('AC80 R25: 버튼 출력', () => {
  assert.equal(button('Go'), '<button type="button" class="btn">Go</button>');
  assert.equal(button('Go', { primary: true, id: 'g', action: 'a' }), '<button type="button" class="btn p" id="g" data-action="a">Go</button>');
  assert.equal(button('Go', { disabled: true }), '<button type="button" class="btn" disabled>Go</button>');
  assert.equal(button('Go', { disabled: true, reason: 'Pending' }), '<button type="button" class="btn" disabled>Go</button> <span class="why">Pending</span>');
});

test('AC43 R23: 필터 묶음 출력', () => {
  assert.equal(
    filters([
      { kind: 'text', id: 'q', label: 'Q', value: 'v', on: 'oq', placeholder: 'P' },
      { kind: 'select', id: 's', label: 'S', value: 'A', options: ['A'], on: 'os' },
    ]),
    '<div class="filters" data-filters><div class="f"><label for="q">Q</label><input type="text" id="q" value="v" data-on="oq" placeholder="P"></div><div class="f"><label for="s">S</label><select id="s" data-on="os"><option value="A" selected>A</option></select></div></div>',
  );
  assert.throws(() => filters([{ kind: 'select', id: 's', label: 'S', value: 'A', on: 'o' }]));
});

test('AC34 AC47 R18: 사유 입력 모달 본문의 이름 연결', () => {
  const h = reasonModalBody('D');
  assert.ok(h.includes('<label for="rcode">Reason code <span class="req">*</span></label><select id="rcode" data-on="noop">'));
  assert.ok(h.includes('<label for="rmemo">Memo</label><input type="text" id="rmemo"'));
});

test('AC30: 배지 출력', () => {
  assert.equal(badge('A', 'warn'), '<span class="badge warn">A</span>');
});

test('AC1 AC3 AC12 AC20: 메뉴 출력', () => {
  const d = createState().data;
  assert.equal(
    navHtml('lp', d, 'lp_offers'),
    '<div class="grp">LENDING</div>' +
      '<a href="#/lp_home" data-key="lp_home"><span class="lbl">Home</span></a>' +
      '<a href="#/lp_offers" data-key="lp_offers" class="on" aria-current="page"><span class="lbl">Offers</span></a>' +
      '<a href="#/lp_lending" data-key="lp_lending"><span class="lbl">Positions</span><span class="cnt">1</span></a>' +
      '<a href="#/lp_wallet" data-key="lp_wallet"><span class="lbl">Wallet</span></a>',
  );
  const admin = navHtml('ops', d, 'dashboard');
  assert.ok(admin.startsWith('<div class="grp">OVERVIEW</div><a href="#/dashboard" data-key="dashboard" class="on" aria-current="page"><span class="lbl">Dashboard</span></a><a href="#/approvals" data-key="approvals"><span class="lbl">Approvals</span></a><div class="grp">LENDING</div>'));
});

test('AC6: 역할 선택지 출력', () => {
  assert.ok(roleOptions('appr').startsWith('<option value="ops">Ops Lee — Ops · requester</option><option value="appr" selected>'));
});

test('AC37: 감사 목록 출력', () => {
  const e = { at: 'T', who: 'W', role: 'R', action: 'A', target: 'G', reason: '' };
  assert.equal(auditListHtml([e, { ...e, reason: 'X' }]), '<ol class="audit-list"><li class="it"><b>A</b> · G<br><span class="muted">T · W (R)</span></li><li class="it"><b>A</b> · G<br><span class="muted">T · W (R) · X</span></li></ol>');
});

test('AC22 R10: 탭 없는 화면의 빈 자리 출력', () => {
  assert.equal(placeholderHtml('earn'), '<header class="page-head"><div class="ph-main"><div class="ph-title"><h1 title="Earn">Earn</h1></div></div></header><p class="empty">Not built yet.</p>');
  assert.throws(() => notFoundHtml('earn' as 'vault', 'x'));
});

test('AC10 AC11 R4: 각 화면은 자기 화면 틀의 역할에게만 열린다', () => {
  for (const k of Object.keys(SCREENS) as ScreenKey[]) {
    const id = k === 'review' ? '/REQ-L-0012' : k === 'vault' ? '/VLT-001' : k === 'position' ? '/POS-0091' : k === 'market' ? '/MKT-1209' : '';
    const admin = SCREENS[k].frame === 'admin';
    assert.equal(resolveRoute(`#/${k}${id}`, 'ops', data).key, admin ? k : 'dashboard', k);
    assert.equal(resolveRoute(`#/${k}${id}`, 'lp', data).key, admin ? 'lp_home' : k, k);
  }
  assert.equal(frameOf('lp'), 'lp');
  assert.equal(frameOf('co'), 'admin');
});

test('R7: 주소 해석의 경계', () => {
  assert.equal(parseHash('/vault/a#b').id, 'a#b');
  assert.deepEqual(parseHash('#?tab=X'), { key: '', tab: 'X' });
  assert.equal(parseHash('#tab=Y').tab, null);
  assert.deepEqual(parseHash('#vault/a'), { key: 'vault', id: 'a', tab: null });
  assert.deepEqual(parseHash('#//x'), { key: '', id: 'x', tab: null });
  assert.deepEqual(resolveTab([], 'X'), {});
  assert.deepEqual(resolveTab(['A', 'B'], null), { tab: 'A' });
});

test('AC48 R7: 상세가 아닌 화면의 경로는 key, notFound, hash만 갖는다', () => {
  assert.deepEqual(resolveRoute('#/dashboard/extra', 'ops', data), { key: 'dashboard', notFound: false, hash: '#/dashboard' });
  assert.deepEqual(resolveRoute('#/vault', 'ops', data), { key: 'vault', id: '', notFound: true, hash: '#/vault/' });
  assert.equal(crumbText({ key: 'vault' }, data), 'Home / Earn / Vaults / ');
});

test('AC53: 요청이 여러 건이어도 해당 ID로 찾는다', () => {
  const d = createState().data;
  const r = d.requests[0];
  assert.ok(r);
  d.requests.push({ ...r, id: 'REQ-L-0013' });
  assert.equal(resolveRoute('#/review/REQ-L-0013', 'ops', d).notFound, false);
});
