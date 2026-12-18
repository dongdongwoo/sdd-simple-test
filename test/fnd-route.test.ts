// FND-001 화면 키, 주소, 위치 표시 단위 테스트.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createState } from '../web/lib/state.ts';
import type { RoleKey } from '../web/lib/state.ts';
import { SCREENS, crumbText, formatHash, menuLabel, parseHash, resolveRoute, resolveTab } from '../web/lib/route.ts';
import type { ScreenKey } from '../web/lib/route.ts';

const data = createState().data;
const ADMIN: RoleKey[] = ['ops', 'appr', 'co'];
const tabsAB = (list: string[]) => () => list;

test('AC52 EX18~EX20: 주소 해시 형식', () => {
  assert.equal(formatHash('dashboard'), '#/dashboard');
  assert.equal(formatHash('vault', 'VLT-001'), '#/vault/VLT-001');
  assert.equal(formatHash('borrow', undefined, 'Maturity'), '#/borrow?tab=Maturity');
  assert.equal(formatHash('vault', 'VLT-001', 'X'), '#/vault/VLT-001?tab=X');
});

test('AC102 EX35: 탭 값은 encodeURIComponent로 쓴다', () => {
  assert.equal(formatHash('borrow', undefined, 'Beta Gamma'), '#/borrow?tab=Beta%20Gamma');
  assert.equal(formatHash('borrow', undefined, 'a&b'), `#/borrow?tab=${encodeURIComponent('a&b')}`);
});

test('AC17: 상세 주소의 ID를 읽는다(퍼센트 인코딩과 / 포함)', () => {
  assert.deepEqual(parseHash('#/vault/VLT-001'), { key: 'vault', id: 'VLT-001', tab: null });
  assert.equal(parseHash('#/vault/%3Cb%3Ex%3C/b%3E').id, '<b>x</b>');
  assert.equal(parseHash('#/vault/<b>x</b>').id, '<b>x</b>');
  assert.equal(parseHash('#/vault/%E0%A4%A').id, '%E0%A4%A');
  assert.deepEqual(parseHash(''), { key: '', tab: null });
});

test('AC100 EX32 EX33: 탭 값은 URLSearchParams로 읽어 %20과 +가 공백이다', () => {
  assert.equal(parseHash('#/k?tab=Beta%20Gamma').tab, 'Beta Gamma');
  assert.equal(parseHash('#/k?tab=Beta+Gamma').tab, 'Beta Gamma');
  assert.deepEqual(resolveTab(['Alpha', 'Beta Gamma'], parseHash('#/k?tab=Beta+Gamma').tab), { tab: 'Beta Gamma', urlTab: 'Beta Gamma' });
});

test('AC91 EX31: 없는 탭 값(대소문자만 다름 포함)은 첫 탭', () => {
  assert.deepEqual(resolveTab(['Alpha', 'Beta'], 'beta'), { tab: 'Alpha', urlTab: 'Alpha' });
  assert.deepEqual(resolveTab(['Alpha', 'Beta'], 'Nope'), { tab: 'Alpha', urlTab: 'Alpha' });
  assert.deepEqual(resolveTab(['Alpha', 'Beta'], 'Beta'), { tab: 'Beta', urlTab: 'Beta' });
});

test('AC101 EX34: 앞뒤 공백은 지우지 않아 첫 탭', () => {
  assert.deepEqual(resolveTab(['Alpha', 'Beta Gamma'], parseHash('#/k?tab=%20Beta%20Gamma').tab), { tab: 'Alpha', urlTab: 'Alpha' });
});

test('AC92: 탭 없는 화면의 탭 값은 무시하고 주소에서 지운다', () => {
  assert.deepEqual(resolveTab(undefined, 'X'), {});
  const r = resolveRoute('#/dashboard?tab=X', 'ops', data);
  assert.equal(r.key, 'dashboard');
  assert.equal(r.tab, undefined);
  assert.equal(r.hash, '#/dashboard');
});

test('AC18 AC91: 탭이 있는 화면은 주소의 탭을 연다', () => {
  const r = resolveRoute('#/k?tab=Beta', 'ops', data);
  assert.equal(r.key, 'dashboard');
  const t = resolveRoute('#/settings?tab=Beta', 'ops', data, tabsAB(['Alpha', 'Beta']));
  assert.equal(t.tab, 'Beta');
  assert.equal(t.hash, '#/settings?tab=Beta');
  const bad = resolveRoute('#/settings?tab=beta', 'ops', data, tabsAB(['Alpha', 'Beta']));
  assert.equal(bad.tab, 'Alpha');
  assert.equal(bad.hash, '#/settings?tab=Alpha');
  const none = resolveRoute('#/settings', 'ops', data, tabsAB(['Alpha', 'Beta']));
  assert.equal(none.tab, 'Alpha');
});

test('AC48 5.1: 모르는 화면 키나 빈 주소는 역할의 기본 화면', () => {
  assert.equal(resolveRoute('#/nope', 'ops', data).key, 'dashboard');
  assert.equal(resolveRoute('', 'ops', data).key, 'dashboard');
  assert.equal(resolveRoute('#/nope', 'lp', data).key, 'lp_home');
  assert.equal(resolveRoute('#/__proto__', 'ops', data).key, 'dashboard');
  assert.equal(resolveRoute('#/nope', 'ops', data).hash, '#/dashboard');
});

test('AC10 AC11 R4: 역할이 열 수 없는 화면은 그 역할의 기본 화면', () => {
  assert.equal(resolveRoute('#/markets', 'lp', data).key, 'lp_home');
  for (const r of ADMIN) assert.equal(resolveRoute('#/lp_wallet', r, data).key, 'dashboard');
});

test('AC54 EX22: lp 역할로 없는 ID의 Admin 상세 주소는 Home이고 not found가 아니다', () => {
  const r = resolveRoute('#/vault/VLT-999', 'lp', data);
  assert.equal(r.key, 'lp_home');
  assert.equal(r.notFound, false);
});

test('AC53 AC17: 상세 대상이 데이터에 있는지', () => {
  assert.equal(resolveRoute('#/vault/VLT-001', 'ops', data).notFound, false);
  assert.equal(resolveRoute('#/vault/VLT-001', 'ops', data).id, 'VLT-001');
  assert.equal(resolveRoute('#/review/REQ-L-0012', 'ops', data).notFound, false);
  assert.equal(resolveRoute('#/position/POS-0091', 'ops', data).notFound, false);
  assert.equal(resolveRoute('#/market/MKT-1209', 'ops', data).notFound, false);
  for (const h of ['#/vault/VLT-999', '#/review/REQ-L-9999', '#/position/POS-9999', '#/market/MKT-9999']) {
    assert.equal(resolveRoute(h, 'ops', data).notFound, true, h);
  }
});

test('AC20 5.4: 선택 메뉴', () => {
  const expected: Record<ScreenKey, string> = {
    dashboard: 'Dashboard', approvals: 'Approvals', review: 'Approvals', earn: 'Earn', vault: 'Earn', borrow: 'Borrow',
    position: 'Borrow', markets: 'Markets', market: 'Markets', lps: 'Liquidity Providers', settings: 'Lending Settings',
    lp_home: 'Home', lp_offers: 'Offers', lp_lending: 'Positions', lp_wallet: 'Wallet',
  };
  for (const k of Object.keys(SCREENS) as ScreenKey[]) assert.equal(menuLabel(k), expected[k], k);
});

test('AC21 EX9~EX13 5.4: 위치 표시', () => {
  assert.equal(crumbText({ key: 'dashboard' }, data), 'Home / Dashboard');
  assert.equal(crumbText({ key: 'approvals' }, data), 'Home / Approvals');
  assert.equal(crumbText({ key: 'review', id: 'REQ-L-0012' }, data), 'Home / Approvals / Request');
  assert.equal(crumbText({ key: 'earn' }, data), 'Home / Earn / Vaults');
  assert.equal(crumbText({ key: 'vault', id: 'VLT-001' }, data), 'Home / Earn / Vaults / VLT-001');
  assert.equal(crumbText({ key: 'borrow' }, data), 'Home / Borrow / Positions');
  assert.equal(crumbText({ key: 'position', id: 'POS-0091' }, data), 'Home / Borrow / Positions / POS-0091');
  assert.equal(crumbText({ key: 'markets' }, data), 'Home / Markets');
  assert.equal(crumbText({ key: 'market', id: 'MKT-1209' }, data), 'Home / Markets / ACRED · 2026-12-09');
  assert.equal(crumbText({ key: 'lps' }, data), 'Home / Liquidity Providers');
  assert.equal(crumbText({ key: 'settings' }, data), 'Home / Lending Settings');
  assert.equal(crumbText({ key: 'lp_home' }, data), 'Institution A / Home');
  assert.equal(crumbText({ key: 'lp_offers' }, data), 'Institution A / Offers');
  assert.equal(crumbText({ key: 'lp_lending' }, data), 'Institution A / Positions');
  assert.equal(crumbText({ key: 'lp_wallet' }, data), 'Institution A / Wallet');
});

test('AC95 AC104 EX21 EX36 EX37 EX39: 없는 ID의 위치 표시', () => {
  assert.equal(crumbText(resolveRoute('#/vault/VLT-999', 'ops', data), data), 'Home / Earn / Vaults / VLT-999');
  assert.equal(crumbText(resolveRoute('#/review/REQ-L-9999', 'ops', data), data), 'Home / Approvals / Request');
  assert.equal(crumbText(resolveRoute('#/position/POS-9999', 'ops', data), data), 'Home / Borrow / Positions / POS-9999');
  assert.equal(crumbText(resolveRoute('#/market/MKT-9999', 'ops', data), data), 'Home / Markets / MKT-9999');
});

test('AC49 EX17: 위치 표시 글자에 ID가 그대로 들어간다(HTML로 넣을 때 이스케이프는 crumbHtml)', () => {
  assert.equal(crumbText(resolveRoute('#/vault/%3Cb%3Ex%3C%2Fb%3E', 'ops', data), data), 'Home / Earn / Vaults / <b>x</b>');
});

test('AC9: Admin 역할끼리는 같은 주소가 같은 화면이다', () => {
  for (const r of ADMIN) {
    const x = resolveRoute('#/vault/VLT-001', r, data);
    assert.equal(x.key, 'vault');
    assert.equal(x.hash, '#/vault/VLT-001');
  }
});

test('AC7 AC8 AC62: 역할을 바꾸면 기본 화면 주소로', () => {
  assert.equal(resolveRoute('#/dashboard', 'lp', data).hash, '#/lp_home');
  assert.equal(resolveRoute('#/lp_offers', 'appr', data).hash, '#/dashboard');
});
