// FND-001 스펙 변경(Q29~Q51 답 반영)으로 새로 정해진 AC105~AC132, EX40~EX51 단위 테스트.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createState, matchText } from '../web/lib/state.ts';
import type { RoleKey } from '../web/lib/state.ts';
import { ADMIN_MENU, LP_MENU, SCREENS, crumbText, resolveRoute } from '../web/lib/route.ts';
import type { ScreenKey } from '../web/lib/route.ts';
import { placeholderHtml, navHtml } from '../web/views/shell.ts';
import { toastMessage, reasonModalBody } from '../web/views/components.ts';

const data = createState().data;
const ROLES_ALL: RoleKey[] = ['ops', 'appr', 'co', 'lp'];

/** 탭 줄 HTML에서 탭 이름과 선택된 탭을 읽는다. */
function tabsIn(html: string): { names: string[]; selected: string[] } {
  const names = [...html.matchAll(/data-tab="([^"]*)"/g)].map((m) => m[1] ?? '');
  const selected = [...html.matchAll(/data-tab="([^"]*)" aria-selected="true"/g)].map((m) => m[1] ?? '');
  return { names, selected };
}

test('AC105 AC112 EX40: borrow를 탭 값 없이 열면 탭 줄 All, Maturity, Liquidation, 선택 All, 주소 #/borrow 그대로', () => {
  const r = resolveRoute('#/borrow', 'ops', data);
  assert.equal(r.key, 'borrow');
  assert.equal(r.tab, 'All');
  assert.equal(r.hash, '#/borrow');
  const html = placeholderHtml(r.key, r.tab);
  assert.deepEqual(tabsIn(html), { names: ['All', 'Maturity', 'Liquidation'], selected: ['All'] });
});

test('AC105 EX41: markets 빈 자리의 탭 줄 Markets, Gates, 선택 Markets', () => {
  const r = resolveRoute('#/markets', 'ops', data);
  assert.equal(r.tab, 'Markets');
  assert.equal(r.hash, '#/markets');
  assert.deepEqual(tabsIn(placeholderHtml(r.key, r.tab)), { names: ['Markets', 'Gates'], selected: ['Markets'] });
});

test('AC105 5.4: 탭 목록이 없는 화면(상세 market 포함)의 빈 자리에는 탭 줄이 없다', () => {
  const withTabs: ScreenKey[] = ['borrow', 'markets'];
  for (const k of Object.keys(SCREENS) as ScreenKey[]) {
    if (withTabs.includes(k)) continue;
    assert.equal(SCREENS[k].tabs, undefined, k);
    const role: RoleKey = SCREENS[k].frame === 'lp' ? 'lp' : 'ops';
    const r = resolveRoute(`#/${k}`, role, data);
    assert.equal(r.tab, undefined, k);
    assert.ok(!placeholderHtml(r.key, r.tab).includes('role="tablist"'), k);
  }
});

test('AC106: registerView의 tabs T로 주소의 탭 값을 검사하고 T에 없으면 T의 첫 탭', () => {
  const T = ['One', 'Two'];
  const ok = resolveRoute('#/borrow?tab=Two', 'ops', data, () => T);
  assert.equal(ok.tab, 'Two');
  assert.equal(ok.hash, '#/borrow?tab=Two');
  // 기본 탭 이름 Maturity는 T에 없으므로 T의 첫 탭이다.
  const bad = resolveRoute('#/borrow?tab=Maturity', 'ops', data, () => T);
  assert.equal(bad.tab, 'One');
  assert.equal(bad.hash, '#/borrow?tab=One');
  // 탭 목록이 없던 화면에도 T를 줄 수 있다.
  const set = resolveRoute('#/settings?tab=Two', 'ops', data, () => T);
  assert.equal(set.tab, 'Two');
});

test('AC107 EX42: 퍼센트 인코딩한 ID는 풀어서 쓴다', () => {
  const r = resolveRoute('#/vault/VLT%2D001', 'ops', data);
  assert.equal(r.id, 'VLT-001');
  assert.equal(r.notFound, false);
  assert.equal(crumbText(r, data), 'Home / Earn / Vaults / VLT-001');
});

test('AC107 EX43: 풀 수 없는 퍼센트 인코딩은 원문을 ID로 쓰고 예외가 없다', () => {
  const r = resolveRoute('#/vault/%E0%A4%A', 'ops', data);
  assert.equal(r.id, '%E0%A4%A');
  assert.equal(r.notFound, true);
});

test('AC107 EX44: ID 안의 /는 ID의 일부다', () => {
  const r = resolveRoute('#/vault/VLT-001/x', 'ops', data);
  assert.equal(r.key, 'vault');
  assert.equal(r.id, 'VLT-001/x');
  assert.equal(r.notFound, true);
});

test('AC107 EX45: ID는 대소문자를 구분한다', () => {
  const r = resolveRoute('#/vault/vlt-001', 'ops', data);
  assert.equal(r.id, 'vlt-001');
  assert.equal(r.notFound, true);
});

test('AC108 EX46: ID가 없거나 빈 상세 주소는 빈 ID의 not found', () => {
  for (const h of ['#/vault', '#/vault/']) {
    const r = resolveRoute(h, 'ops', data);
    assert.equal(r.key, 'vault', h);
    assert.equal(r.id, '', h);
    assert.equal(r.notFound, true, h);
  }
});

test('AC109 EX47: 없는 ID의 market 상세 주소의 탭 값은 주소에서 지운다', () => {
  const r = resolveRoute('#/market/MKT-9999?tab=Gates', 'ops', data);
  assert.equal(r.key, 'market');
  assert.equal(r.notFound, true);
  assert.equal(r.tab, undefined);
  assert.equal(r.hash, '#/market/MKT-9999');
});

test('AC110 EX48: 바른 형식이 아닌 주소는 연 화면의 바른 주소', () => {
  assert.equal(resolveRoute('#/foo', 'ops', data).hash, '#/dashboard');
  assert.equal(resolveRoute('', 'ops', data).hash, '#/dashboard');
  assert.equal(resolveRoute('#/earn/VLT-001', 'ops', data).hash, '#/earn');
  assert.equal(resolveRoute('#/borrow?tab=Maturity&x=1', 'ops', data).hash, '#/borrow?tab=Maturity');
});

test('AC110 EX49: lp 역할로 #/dashboard는 LP Console Home, 주소 #/lp_home', () => {
  const r = resolveRoute('#/dashboard', 'lp', data);
  assert.equal(r.key, 'lp_home');
  assert.equal(r.hash, '#/lp_home');
});

test('AC111 EX50: 모르는 화면이나 열 수 없는 화면의 탭 값은 버린다', () => {
  const r = resolveRoute('#/foo?tab=X', 'ops', data);
  assert.equal(r.key, 'dashboard');
  assert.equal(r.hash, '#/dashboard');
  // 기본 화면에 탭이 있어도 주소의 탭 값을 쓰지 않고 첫 탭을 연다.
  const withTabs = resolveRoute('#/foo?tab=Two', 'ops', data, () => ['One', 'Two']);
  assert.equal(withTabs.tab, 'One');
  assert.equal(withTabs.hash, '#/dashboard');
  const lp = resolveRoute('#/lp_wallet?tab=Two', 'ops', data, () => ['One', 'Two']);
  assert.equal(lp.key, 'dashboard');
  assert.equal(lp.tab, 'One');
  assert.equal(lp.hash, '#/dashboard');
});

test('AC112: 탭이 있는 화면을 탭 값 없이 열면 첫 탭이고 주소에 탭을 더하지 않는다', () => {
  const r = resolveRoute('#/settings', 'ops', data, () => ['Alpha', 'Beta']);
  assert.equal(r.tab, 'Alpha');
  assert.equal(r.hash, '#/settings');
});

test('AC117: 사유 입력 모달의 Memo는 한 줄 input type=text', () => {
  const html = reasonModalBody('desc');
  assert.match(html, /<input type="text" id="rmemo"/);
  assert.ok(!html.includes('<textarea'));
});

test('AC122: 빈 토스트 문구는 예외, 공백만 있는 문구는 그대로', () => {
  assert.throws(() => toastMessage(''));
  assert.equal(toastMessage('   '), '   ');
});

test('AC129: 4개 역할 모두 메뉴 항목이 href #/<화면 키>인 링크', () => {
  for (const role of ROLES_ALL) {
    const groups = role === 'lp' ? LP_MENU : ADMIN_MENU;
    const keys = groups.flatMap((g) => g.items.map((i) => i.key));
    const html = navHtml(role, data, role === 'lp' ? 'lp_home' : 'dashboard');
    const hrefs = [...html.matchAll(/<a href="([^"]*)"/g)].map((m) => m[1]);
    assert.deepEqual(hrefs, keys.map((k) => `#/${k}`), role);
  }
});

test('AC130: index.html의 문서 제목은 DAP', () => {
  const html = readFileSync(new URL('../web/index.html', import.meta.url), 'utf8');
  assert.match(html, /<title>DAP<\/title>/);
});

test('AC131 EX51: 텍스트 필터 비교는 양쪽 toLowerCase()', () => {
  assert.equal(matchText('İ', 'i'), false);
  assert.equal(matchText('i', 'İ'), true);
  assert.equal(matchText('ß', 'SS'), false);
  assert.equal(matchText('  AbC ', 'xabcy'), true);
});
