// FND-001 검증 담당이 보강 차수 1에서 더한 단위 테스트.
// 스펙 변경(Q29~Q51 답)으로 정해진 AC105~AC131, EX40~EX51 중 개발 테스트가 보지 않은 경우와 불변식을 본다.
// 난수 씨앗을 고정하고, 실패하면 그 입력을 메시지에 넣는다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ROLE_KEYS, createState, matchText } from '../web/lib/state.ts';
import type { RoleKey } from '../web/lib/state.ts';
import { SCREENS, crumbText, formatHash, resolveRoute } from '../web/lib/route.ts';
import type { ScreenKey } from '../web/lib/route.ts';
import { notFoundHtml, placeholderHtml } from '../web/views/shell.ts';

function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const R = rng(20261217);
const int = (n: number): number => Math.floor(R() * n);
const pick = <T>(xs: readonly T[]): T => xs[int(xs.length)] as T;
const N = 300;

const data = createState().data;
const KEYS = Object.keys(SCREENS) as ScreenKey[];
const DETAIL: ScreenKey[] = ['review', 'vault', 'position', 'market'];
const frameOfRole = (r: RoleKey): 'lp' | 'admin' => (r === 'lp' ? 'lp' : 'admin');
const defaultOf = (r: RoleKey): ScreenKey => (r === 'lp' ? 'lp_home' : 'dashboard');

/** R7: decodeURIComponent로 풀고 실패하면 원문. */
function specDecode(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

// ---- AC107 AC108 R7: 상세 ID 읽기 ----

// ID에 들어갈 글자. '?'와 '#'은 주소에서 쿼리와 해시를 나누므로 원문 그대로는 넣지 않는다(인코딩한 경우에만).
const ID_CHARS = ['V', 'L', 'T', '-', '0', '1', '/', '%', '%2F', '%2D', '%E0%A4%A', '%41', '%', 'a', 'Z', ' ', '가', 'é', '<', '>', '&', '+', '~', '.', '%3F'];
const idRaw = (max: number): string => Array.from({ length: int(max + 1) }, () => pick(ID_CHARS)).join('');

test('AC107 R7 불변식: 상세 주소의 #/<키>/ 뒤 글자(/ 포함)를 decodeURIComponent로 풀고, 실패하면 원문을 ID로 쓴다', () => {
  for (let i = 0; i < N; i++) {
    const k = pick(DETAIL);
    const raw = idRaw(8);
    const h = `#/${k}/${raw}`;
    const r = resolveRoute(h, pick(['ops', 'appr', 'co'] as const), data);
    const msg = JSON.stringify({ h, r });
    assert.equal(r.key, k, msg);
    assert.equal(r.id, specDecode(raw), msg);
  }
});

test('AC107 AC52 R7 불변식: 어떤 ID로 옮긴 주소를 다시 열어도 같은 ID의 같은 화면이 열린다(/, %, 공백, ?, # 포함)', () => {
  const chars = [...ID_CHARS, '?', '#', '?tab=x', '&'];
  for (let i = 0; i < N; i++) {
    const k = pick(DETAIL);
    const id = Array.from({ length: int(9) }, () => pick(chars)).join('');
    const h = formatHash(k, id);
    const r = resolveRoute(h, 'ops', data);
    const msg = JSON.stringify({ k, id, h, r });
    assert.equal(r.key, k, msg);
    assert.equal(r.id, id, msg);
    assert.equal(r.hash, h, msg);
  }
});

test('AC107 R7 불변식: ID는 대소문자를 구분한다. 데이터 ID의 대소문자를 바꾸면 데이터에 없는 ID다', () => {
  const ids: Array<[ScreenKey, string]> = [
    ...data.requests.map((x) => ['review', x.id] as [ScreenKey, string]),
    ...data.vaults.map((x) => ['vault', x.id] as [ScreenKey, string]),
    ...data.positions.map((x) => ['position', x.id] as [ScreenKey, string]),
    ...data.markets.map((x) => ['market', x.id] as [ScreenKey, string]),
  ];
  for (let i = 0; i < N; i++) {
    const [k, id] = pick(ids);
    const flipped = Array.from(id, (c) => (R() < 0.5 ? c.toLowerCase() : c.toUpperCase())).join('');
    const r = resolveRoute(`#/${k}/${flipped}`, 'ops', data);
    const msg = JSON.stringify({ k, id, flipped });
    assert.equal(r.id, flipped, msg);
    assert.equal(r.notFound, flipped !== id, msg);
  }
});

test('AC108 R7 R24: 네 상세 화면 모두 ID가 없거나 빈 주소는 빈 ID의 not found이고 안내는 "<대상 종류>  not found"다', () => {
  const kinds: Record<string, string> = { review: 'Request', vault: 'Vault', position: 'Position', market: 'Market' };
  for (const k of DETAIL) {
    for (const h of [`#/${k}`, `#/${k}/`, `#/${k}?tab=Gates`, `#/${k}/?tab=`]) {
      const r = resolveRoute(h, 'ops', data);
      assert.equal(r.key, k, h);
      assert.equal(r.id, '', h);
      assert.equal(r.notFound, true, h);
      assert.equal(r.tab, undefined, h);
      assert.ok(notFoundHtml(k as 'vault', '').includes(`${kinds[k]}  not found`), h);
    }
  }
});

test('AC108 AC95 AC104 5.4 spec-review A1: 빈 ID의 위치 표시는 5.4 표의 앞부분 뒤에 빈 ID다', () => {
  const open = (h: string) => crumbText(resolveRoute(h, 'ops', data), data);
  assert.equal(open('#/vault/'), 'Home / Earn / Vaults / ');
  assert.equal(open('#/position'), 'Home / Borrow / Positions / ');
  assert.equal(open('#/market/'), 'Home / Markets / ');
  assert.equal(open('#/review'), 'Home / Approvals / Request');
});

test('AC107 EX11 spec-review A1: market 상세 ID의 퍼센트 인코딩을 풀면 데이터의 마켓이고 위치 표시는 "<담보> · <만기일>"이다', () => {
  const r = resolveRoute('#/market/MKT%2D1209', 'ops', data);
  assert.equal(r.id, 'MKT-1209');
  assert.equal(r.notFound, false);
  assert.equal(crumbText(r, data), 'Home / Markets / ACRED · 2026-12-09');
  const slash = resolveRoute('#/market/MKT-1209/x', 'ops', data);
  assert.equal(slash.id, 'MKT-1209/x');
  assert.equal(slash.notFound, true);
  assert.equal(crumbText(slash, data), 'Home / Markets / MKT-1209/x');
  const bad = resolveRoute('#/market/%E0%A4%A', 'ops', data);
  assert.equal(bad.id, '%E0%A4%A');
  assert.equal(bad.notFound, true);
  assert.equal(crumbText(bad, data), 'Home / Markets / %E0%A4%A');
});

// ---- AC109 AC92: 탭 없는 상세 화면의 탭 값 ----

test('AC109 AC92 5.4 spec-review A3: market 상세(데이터에 있든 없든)의 탭 값은 빈 값이든 무엇이든 주소에서 지운다', () => {
  for (const id of ['MKT-9999', 'MKT-1209']) {
    for (const t of ['', 'Gates', 'Markets', 'x y']) {
      const h = `#/market/${id}?tab=${encodeURIComponent(t)}`;
      const r = resolveRoute(h, 'ops', data);
      assert.equal(r.key, 'market', h);
      assert.equal(r.tab, undefined, h);
      assert.equal(r.hash, `#/market/${id}`, h);
      assert.equal(r.notFound, id === 'MKT-9999', h);
    }
  }
});

// ---- AC110 AC111 R7: 바른 주소로 바꿔 쓰기 ----

test('AC110 R7 불변식: 상세가 아닌 화면에 붙은 ID와 탭 이외의 쿼리는 바른 주소에서 빠진다', () => {
  const extras = ['x=1', 'a=b', 'tabs=All', 'Tab=All', 'foo', '=', 'x=%20'];
  for (let i = 0; i < N; i++) {
    const role = pick(ROLE_KEYS);
    const own = KEYS.filter((k) => SCREENS[k].frame === frameOfRole(role) && SCREENS[k].detail === undefined);
    const k = pick(own);
    const list = SCREENS[k].tabs;
    const id = R() < 0.5 ? undefined : pick(['VLT-001', '', 'x/y', '%E0%A4%A']);
    const tab = list && R() < 0.6 ? pick(list) : undefined;
    const params: string[] = [];
    if (tab !== undefined) params.push(`tab=${encodeURIComponent(tab)}`);
    const n = int(3);
    for (let j = 0; j < n; j++) params.splice(int(params.length + 1), 0, pick(extras));
    let h = `#/${k}`;
    if (id !== undefined) h += `/${id}`;
    if (params.length) h += `?${params.join('&')}`;
    const r = resolveRoute(h, role, data);
    const msg = JSON.stringify({ h, role, r });
    assert.equal(r.key, k, msg);
    assert.equal(r.id, undefined, msg);
    assert.equal(r.hash, formatHash(k, undefined, tab), msg);
  }
});

test('AC111 R7 불변식: 모르는 화면이나 역할이 열 수 없는 화면의 탭 값은 버리고, 기본 화면에 탭이 있으면 첫 탭이다', () => {
  const T = ['One', 'Two', 'Three'];
  const tabsOf = (k: ScreenKey): readonly string[] | undefined => (k === 'dashboard' || k === 'lp_home' ? T : SCREENS[k].tabs);
  for (let i = 0; i < N; i++) {
    const role = pick(ROLE_KEYS);
    const other = KEYS.filter((k) => SCREENS[k].frame !== frameOfRole(role));
    const k = pick([...other, 'foo', 'Dashboard', 'LP_HOME', 'lpd', 'lp_activity', '__proto__']);
    const t = pick([...T, 'All', 'Maturity', 'x']);
    const h = `#/${k}${R() < 0.5 ? '/VLT-001' : ''}?tab=${encodeURIComponent(t)}`;
    const r = resolveRoute(h, role, data, tabsOf);
    const msg = JSON.stringify({ h, role, r });
    assert.equal(r.key, defaultOf(role), msg);
    assert.equal(r.tab, 'One', msg);
    assert.equal(r.hash, `#/${defaultOf(role)}`, msg);
  }
});

test('AC111 EX50 AC112: lp 역할의 열 수 없는 화면 주소의 탭 값도 버리고 Home의 첫 탭을 열며 주소에 탭을 더하지 않는다', () => {
  const r = resolveRoute('#/dashboard?tab=Two', 'lp', data, () => ['One', 'Two']);
  assert.equal(r.key, 'lp_home');
  assert.equal(r.tab, 'One');
  assert.equal(r.hash, '#/lp_home');
});

// ---- AC105 AC106 R12 5.4: 탭 목록 ----

test('AC105 5.4 EX40 EX41: 기본 탭 목록은 borrow All, Maturity, Liquidation과 markets Markets, Gates이고 나머지 화면은 탭이 없다', () => {
  for (const k of KEYS) {
    const want = k === 'borrow' ? ['All', 'Maturity', 'Liquidation'] : k === 'markets' ? ['Markets', 'Gates'] : undefined;
    assert.deepEqual(SCREENS[k].tabs, want, k);
    const role: RoleKey = SCREENS[k].frame === 'lp' ? 'lp' : 'ops';
    const r = resolveRoute(`#/${k}${SCREENS[k].detail ? '/X' : ''}`, role, data);
    assert.equal(r.tab, want?.[0], k);
    const html = placeholderHtml(r.key, r.tab);
    const names = [...html.matchAll(/data-tab="([^"]*)"/g)].map((m) => m[1]);
    assert.deepEqual(names, want ?? [], k);
  }
});

test('AC105 AC106 AC112 R12 불변식: 탭 목록이 있는 화면을 탭 값 없이 열면 그 목록의 첫 탭이고 주소에 탭을 더하지 않는다', () => {
  for (let i = 0; i < N; i++) {
    const role = pick(ROLE_KEYS);
    const own = KEYS.filter((k) => SCREENS[k].frame === frameOfRole(role));
    const k = pick(own);
    const T = Array.from(new Set(Array.from({ length: 1 + int(4) }, () => `T${int(9)}${pick(['', ' x', '+', '%'])}`)));
    const registered = R() < 0.5;
    const tabsOf = (x: ScreenKey): readonly string[] | undefined => (registered && x === k ? T : SCREENS[x].tabs);
    const id = SCREENS[k].detail ? '/VLT-001' : '';
    const r = resolveRoute(`#/${k}${id}`, role, data, tabsOf);
    const list = tabsOf(k);
    const msg = JSON.stringify({ k, role, T, registered, r });
    assert.equal(r.tab, list?.[0], msg);
    assert.ok(!r.hash.includes('?'), msg);
  }
});

// ---- AC131 AC76 R23: toLowerCase 비교 ----

test('AC131 R23 불변식: 일치는 q.trim().toLowerCase()가 s.toLowerCase()에 포함되는 것과 같다(유니코드 대소문자 포함)', () => {
  const chars = ['İ', 'i', 'I', 'ı', 'ß', 'SS', 'ss', 'ẞ', 'Σ', 'σ', 'ς', 'K', 'k', 'Å', 'å', 'Å', ' ', ' ', '　', '\t', 'a', 'B', '가', 'Ǆ', 'ǅ', 'ǆ'];
  const s8 = (n: number): string => Array.from({ length: int(n + 1) }, () => pick(chars)).join('');
  for (let i = 0; i < N * 3; i++) {
    const q = s8(3);
    const s = s8(8);
    assert.equal(matchText(q, s), s.toLowerCase().includes(q.trim().toLowerCase()), JSON.stringify({ q, s }));
  }
});

test('AC131 EX51 고정 입력: İ와 i, ß와 SS, 전각 공백 앞뒤', () => {
  assert.equal(matchText('İ', 'i'), false);
  assert.equal(matchText('i', 'İ'), true);
  assert.equal(matchText('ß', 'SS'), false);
  assert.equal(matchText('SS', 'ß'), false);
  // JS trim()은 전각 공백과 줄바꿈 없는 공백도 지운다.
  assert.equal(matchText('　abc ', 'xABCy'), true);
});
