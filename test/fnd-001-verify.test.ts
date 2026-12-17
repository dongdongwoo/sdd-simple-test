// FND-001 검증 담당이 더한 단위 테스트. 임의 입력에 대한 불변식과 스펙 항목(AC, EX) 경계값을 본다.
// 난수 씨앗을 고정하고, 실패하면 그 입력을 메시지에 넣는다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE, ROLES, LPA, REASONS } from '../web/data/sample.ts';
import { auditTime, addAudit, claimableCount, countLabel, createState, matchText, pendingCount, reasonText, ROLE_KEYS } from '../web/lib/state.ts';
import type { RoleKey } from '../web/lib/state.ts';
import { SCREENS, crumbText, formatHash, parseHash, resolveRoute, resolveTab } from '../web/lib/route.ts';
import type { ScreenKey } from '../web/lib/route.ts';
import { crumbHtml, navHtml, notFoundHtml } from '../web/views/shell.ts';
import { filters, tabs as tabsHtml, select, table } from '../web/views/components.ts';

// ---- 고정 씨앗 난수 ----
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
const R = rng(20261216);
const int = (n: number): number => Math.floor(R() * n);
const pick = <T>(xs: readonly T[]): T => xs[int(xs.length)] as T;
const CHARS = ['a', 'B', 'c', 'Z', ' ', '  ', '+', '%', '&', '=', '?', '#', '/', '<', '>', '"', "'", '가', '한', 'é', '1', '-', '\t', '%20', '~'];
const str = (max: number): string => Array.from({ length: int(max + 1) }, () => pick(CHARS)).join('');
const shuffle = <T>(xs: readonly T[]): T[] => {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = int(i + 1);
    [a[i], a[j]] = [a[j] as T, a[i] as T];
  }
  return a;
};
const N = 300;
const WS = [' ', '  ', '\t', '\n', ' ', ' \t '];

// ---- AC76 R23: 텍스트 필터 비교 ----

test('AC76 R23 불변식: 앞뒤 공백을 붙여도, 대소문자를 바꿔도 결과가 같고, 포함하면 일치한다', () => {
  for (let i = 0; i < N; i++) {
    const s = str(12);
    const q = str(4);
    const base = matchText(q, s);
    const padded = pick(WS) + q + pick(WS);
    assert.equal(matchText(padded, s), base, JSON.stringify({ q, s, padded }));
    assert.equal(matchText(q.toUpperCase(), s), base, JSON.stringify({ q, s }));
    assert.equal(matchText(q, s.toUpperCase()), matchText(q.toLowerCase(), s.toLowerCase()), JSON.stringify({ q, s }));
    // s의 아무 부분 문자열(앞뒤 공백 제거)은 s와 일치한다
    const a = int(s.length + 1);
    const b = a + int(s.length - a + 1);
    const sub = s.slice(a, b);
    assert.equal(matchText(sub, s), true, JSON.stringify({ sub, s }));
    assert.equal(matchText(sub.toUpperCase(), s), true, JSON.stringify({ sub, s }));
    // 정의대로의 기대값
    assert.equal(base, s.toLowerCase().includes(q.trim().toLowerCase()), JSON.stringify({ q, s }));
  }
});

test('AC76 EX27~EX29 고정 입력: 공백, 가운데 공백, 빈 값', () => {
  assert.equal(matchText('  abc ', 'xABCy'), true);
  assert.equal(matchText('ab c', 'abc'), false);
  assert.equal(matchText('   ', 'VLT-001'), true);
  assert.equal(matchText('', ''), true);
  assert.equal(matchText('vlt', 'VLT-001'), true);
  assert.equal(matchText('VLT-002', 'VLT-001'), false);
  assert.equal(matchText('\tvlt\n', 'xVlT'), true);
});

// ---- AC12~AC14 R5: Approvals 숫자 ----

const STATUSES = ['In Review', 'Approved', 'Rejected', 'Applied', 'in review', 'In review'];
const BYS = [...ROLE_KEYS, 'other'];

test('AC12 AC14 R5 불변식: 순서를 섞어도 같고, 정의대로 세며, In Review 아닌 요청과 내 요청을 더해도 바뀌지 않는다', () => {
  for (let i = 0; i < N; i++) {
    const reqs = Array.from({ length: int(12) }, () => ({ status: pick(STATUSES), by: pick(BYS) }));
    const role = pick(ROLE_KEYS);
    const c = pendingCount(reqs, role);
    const msg = JSON.stringify({ reqs, role });
    assert.equal(pendingCount(shuffle(reqs), role), c, msg);
    assert.equal(c, reqs.filter((r) => r.status === 'In Review' && r.by !== role).length, msg);
    assert.equal(pendingCount([...reqs, { status: 'Approved', by: 'other' }], role), c, msg);
    assert.equal(pendingCount([...reqs, { status: 'In Review', by: role }], role), c, msg);
    const other = ROLE_KEYS.find((k) => k !== role) as RoleKey;
    assert.equal(pendingCount([...reqs, { status: 'In Review', by: other }], role), c + 1, msg);
    assert.ok(c >= 0 && c <= reqs.length, msg);
  }
});

test('EX2~EX6 고정 입력: 예시 데이터와 요청 추가', () => {
  const s = createState();
  assert.deepEqual(ROLE_KEYS.map((r) => pendingCount(s.data.requests, r)), [0, 1, 1, 1].slice(0, ROLE_KEYS.length));
  assert.equal(pendingCount([...s.data.requests, { status: 'In Review', by: 'ops' }], 'appr'), 2);
  assert.equal(pendingCount([...s.data.requests, { status: 'In Review', by: 'appr' }], 'appr'), 1);
});

// ---- AC15 R6: LP Positions 숫자 ----

test('AC15 R6 불변식: 마켓 수 이하이고, 행 순서와 마켓 순서를 섞어도 같고, 다른 LP나 Matured 아닌 행을 더해도 같다', () => {
  const lps = ['LP-A', 'LP-B', LPA.lp];
  const sts = ['Matured', 'Active', 'Claimed', null, 'matured'];
  for (let i = 0; i < N; i++) {
    const book: Record<string, { lp: string; st: string | null }[]> = {};
    const nm = int(6);
    for (let m = 0; m < nm; m++) book[`M${m}`] = Array.from({ length: int(5) }, () => ({ lp: pick(lps), st: pick(sts) }));
    const c = claimableCount(book);
    const msg = JSON.stringify(book);
    const expect = Object.values(book).filter((rows) => rows.some((x) => x.lp === LPA.lp && x.st === 'Matured')).length;
    assert.equal(c, expect, msg);
    assert.ok(c <= nm, msg);
    const shuffled: Record<string, { lp: string; st: string | null }[]> = {};
    for (const k of shuffle(Object.keys(book))) shuffled[k] = shuffle(book[k] ?? []);
    assert.equal(claimableCount(shuffled), c, msg);
    const more: Record<string, { lp: string; st: string | null }[]> = {};
    for (const [k, rows] of Object.entries(book)) more[k] = [...rows, { lp: 'LP-B', st: 'Matured' }, { lp: LPA.lp, st: 'Active' }];
    assert.equal(claimableCount(more), c, msg);
  }
});

test('AC15 EX7 고정 입력: 한 마켓에 Matured 행이 여러 개여도 1이다', () => {
  assert.equal(claimableCount({ A: [{ lp: LPA.lp, st: 'Matured' }, { lp: LPA.lp, st: 'Matured' }] }), 1);
  assert.equal(claimableCount({}), 0);
  assert.equal(claimableCount(createState().data.lps), 1);
});

// ---- AC88 R27: 메뉴 숫자 ----

test('AC88 AC13 R27 불변식: 1~99는 그대로, 99를 넘으면 99+, 0이면 보이지 않는다', () => {
  for (let i = 0; i < N; i++) {
    const n = 1 + int(5000);
    assert.equal(countLabel(n), n > 99 ? '99+' : String(n), String(n));
  }
  assert.equal(countLabel(0), '');
  assert.equal(countLabel(98), '98');
  assert.equal(countLabel(99), '99');
  assert.equal(countLabel(100), '99+');
  assert.equal(countLabel(101), '99+');
});

test('AC88 AC13: 메뉴 HTML에 숫자 99+ 또는 숫자 없음이 그대로 보인다', () => {
  const s = createState();
  const base = s.data.requests[0];
  assert.ok(base);
  const many = Array.from({ length: 120 }, (_, i) => ({ ...base, id: `R${i}`, by: 'ops' }));
  const html = navHtml('appr', { ...s.data, requests: many }, 'dashboard');
  assert.match(html, /data-key="approvals"[^>]*><span class="lbl">Approvals<\/span><span class="cnt">99\+<\/span>/);
  const html0 = navHtml('ops', s.data, 'dashboard');
  assert.match(html0, /data-key="approvals"[^>]*><span class="lbl">Approvals<\/span><\/a>/);
});

// ---- AC36 R19: 감사 기록 시각 ----

test('AC36 R19 불변식: at은 today에 현재 시각의 한 시간 미만 경과분을 더한 UTC MM-DD HH:mm이다', () => {
  for (let i = 0; i < N; i++) {
    const now = Math.floor(R() * 4102444800000);
    const at = auditTime(SAMPLE.today, now);
    const ms = now % 3600000;
    const mm = String(Math.floor(ms / 60000)).padStart(2, '0');
    assert.equal(at, `11-17 08:${mm}`, String(now));
  }
  // 경계: 정각, 59분 59.999초, 날짜를 넘는 기준 시각
  assert.equal(auditTime(SAMPLE.today, Date.UTC(2026, 0, 1, 3, 0, 0)), '11-17 08:00');
  assert.equal(auditTime(SAMPLE.today, Date.UTC(2026, 0, 1, 3, 59, 59, 999)), '11-17 08:59');
  assert.equal(auditTime('2026-12-31T23:30:00.000Z', Date.UTC(2026, 0, 1, 3, 45)), '01-01 00:15');
});

test('AC36 EX16: 사유를 주지 않으면 reason은 빈 문자열, 역할 표시 이름과 사용자 이름', () => {
  const s = createState();
  s.role = 'co';
  const before = s.data.audit.length;
  const e = addAudit(s, 'Gate OFF', 'EG-01');
  assert.deepEqual({ who: e.who, role: e.role, reason: e.reason, action: e.action, target: e.target }, { who: 'Dana Park', role: 'Compliance Officer', reason: '', action: 'Gate OFF', target: 'EG-01' });
  assert.equal(s.data.audit.length, before + 1);
  assert.equal(s.data.audit[0], e);
  assert.equal(SAMPLE.audit.length, 0);
  for (const r of ROLE_KEYS) {
    s.role = r;
    const x = addAudit(s, 'A', 'T', 'why');
    assert.equal(x.who, ROLES[r].name);
    assert.equal(x.role, ROLES[r].label);
    assert.equal(x.reason, 'why');
    assert.equal(s.data.audit[0], x);
  }
});

// ---- AC35 R18: 사유 문자열 ----

test('AC35 R18 불변식: 메모 앞뒤 공백은 결과를 바꾸지 않고, 공백만이면 사유 코드만 남는다', () => {
  for (let i = 0; i < N; i++) {
    const code = pick(REASONS);
    const memo = str(6).trim();
    const padded = pick(WS) + memo + pick(WS);
    const msg = JSON.stringify({ code, memo, padded });
    assert.equal(reasonText(code, padded), reasonText(code, memo), msg);
    assert.equal(reasonText(code, memo), memo === '' ? code : `${code} · ${memo}`, msg);
    assert.equal(reasonText(code, pick(WS) + pick(WS)), code, msg);
  }
});

// ---- R7 AC18 AC100~AC102: 탭 값 쓰기와 읽기 ----

test('AC18 AC100 AC102 R7 불변식: 탭 t로 옮긴 주소를 다시 열면 같은 탭 t가 열린다(공백, +, %, &, 한글 포함)', () => {
  for (let i = 0; i < N; i++) {
    const list = Array.from(new Set(Array.from({ length: 1 + int(4) }, () => str(6)).filter((t) => t !== '')));
    if (list.length === 0) continue;
    const t = pick(list);
    const h = formatHash('borrow', undefined, t);
    const msg = JSON.stringify({ list, t, h });
    assert.ok(h.startsWith(`#/borrow?tab=${encodeURIComponent(t)}`), msg);
    assert.equal(parseHash(h).tab, t, msg);
    const r = resolveRoute(h, 'ops', createState().data, () => list);
    assert.equal(r.tab, t, msg);
    assert.equal(r.hash, h, msg);
  }
});

test('AC91 AC101 R7 불변식: 탭 이름과 정확히 같지 않은 값은 첫 탭이고 주소의 탭 값이 첫 탭이다', () => {
  for (let i = 0; i < N; i++) {
    const list = Array.from(new Set(Array.from({ length: 1 + int(4) }, () => str(6)).filter((t) => t !== '')));
    if (list.length === 0) continue;
    const v = pick([str(6), ` ${pick(list)}`, `${pick(list)} `, pick(list).toUpperCase(), pick(list).toLowerCase()]);
    const c = resolveTab(list, v);
    const msg = JSON.stringify({ list, v });
    if (list.includes(v)) assert.deepEqual(c, { tab: v, urlTab: v }, msg);
    else assert.deepEqual(c, { tab: list[0], urlTab: list[0] }, msg);
  }
});

test('AC100 AC101 EX32~EX34 고정 입력: %20, +, 앞뒤 %20', () => {
  const list = ['Alpha', 'Beta Gamma'];
  const data = createState().data;
  const open = (h: string) => resolveRoute(h, 'ops', data, () => list);
  assert.equal(open('#/borrow?tab=Beta%20Gamma').tab, 'Beta Gamma');
  assert.equal(open('#/borrow?tab=Beta+Gamma').tab, 'Beta Gamma');
  assert.equal(open('#/borrow?tab=Beta+Gamma').hash, '#/borrow?tab=Beta%20Gamma');
  const x = open('#/borrow?tab=%20Beta%20Gamma');
  assert.equal(x.tab, 'Alpha');
  assert.equal(x.hash, '#/borrow?tab=Alpha');
  assert.equal(open('#/borrow?tab=beta').tab, 'Alpha');
  assert.equal(formatHash('borrow' as ScreenKey, undefined, 'Beta Gamma'), '#/borrow?tab=Beta%20Gamma');
});

// ---- R4 R7 R24 5.1: 주소 해석 ----

const KEYS = Object.keys(SCREENS) as ScreenKey[];
const HASH_KEYS = [...KEYS, 'foo', '', 'Dashboard', '__proto__', 'constructor', 'lp_activity', 'lpd'];

test('R4 R7 5.1 불변식: 어떤 주소든 그 역할의 화면 틀 화면이 열리고, 바꿔 쓴 주소를 다시 열면 같은 화면이 열린다', () => {
  const data = createState().data;
  for (let i = 0; i < N; i++) {
    const k = pick(HASH_KEYS);
    const id = R() < 0.5 ? undefined : pick(['VLT-001', 'VLT-999', 'MKT-1209', 'POS-0091', 'REQ-L-0012', '', str(5)]);
    const tab = R() < 0.5 ? undefined : pick(['All', 'Maturity', 'Gates', 'Markets', 'x', str(4)]);
    let h = `#/${k}`;
    if (id !== undefined) h += `/${encodeURIComponent(id)}`;
    if (tab !== undefined) h += `?tab=${encodeURIComponent(tab)}`;
    const role = pick(ROLE_KEYS);
    const r = resolveRoute(h, role, data);
    const msg = JSON.stringify({ h, role, r });
    assert.equal(SCREENS[r.key].frame, role === 'lp' ? 'lp' : 'admin', msg);
    // 모르는 키나 열 수 없는 화면은 기본 화면
    if (!(KEYS as string[]).includes(k) || SCREENS[k as ScreenKey].frame !== (role === 'lp' ? 'lp' : 'admin')) {
      assert.equal(r.key, role === 'lp' ? 'lp_home' : 'dashboard', msg);
      assert.equal(r.notFound, false, msg);
    } else assert.equal(r.key, k, msg);
    const again = resolveRoute(r.hash, role, data);
    assert.deepEqual(again, r, msg);
    // 탭이 있는 화면이면 탭은 목록 안의 값, 없는 화면이면 주소에 탭이 없다
    const list = SCREENS[r.key].tabs;
    if (list) assert.ok(r.tab !== undefined && list.includes(r.tab), msg);
    else assert.ok(!r.hash.includes('?tab='), msg);
  }
});

test('AC54 R4 R24: lp 역할은 어떤 Admin 상세 주소(없는 ID 포함)에서도 not found 없이 Home이다', () => {
  const data = createState().data;
  for (const k of ['review', 'vault', 'position', 'market']) {
    for (const id of ['X-9999', '<b>x</b>', 'VLT-001', '']) {
      const r = resolveRoute(`#/${k}/${encodeURIComponent(id)}`, 'lp', data);
      assert.equal(r.key, 'lp_home', `${k}/${id}`);
      assert.equal(r.notFound, false, `${k}/${id}`);
      assert.equal(r.hash, '#/lp_home');
    }
  }
});

test('AC17 AC53 R24: 데이터에 있는 ID는 not found가 아니고 없는 ID는 not found다(모든 상세 화면과 예시 데이터의 모든 ID)', () => {
  const data = createState().data;
  const ids: Record<string, string[]> = {
    review: data.requests.map((x) => x.id),
    vault: data.vaults.map((x) => x.id),
    position: data.positions.map((x) => x.id),
    market: data.markets.map((x) => x.id),
  };
  for (const [k, list] of Object.entries(ids)) {
    assert.ok(list.length > 0, k);
    for (const id of list) {
      const r = resolveRoute(`#/${k}/${encodeURIComponent(id)}`, 'ops', data);
      assert.equal(r.key, k);
      assert.equal(r.id, id);
      assert.equal(r.notFound, false, `${k}/${id}`);
      // 다른 상세 화면의 ID는 이 화면에서는 없는 ID다
      for (const [k2, list2] of Object.entries(ids)) {
        if (k2 === k || list.includes(list2[0] as string)) continue;
        assert.equal(resolveRoute(`#/${k}/${encodeURIComponent(list2[0] as string)}`, 'ops', data).notFound, true, `${k}/${list2[0]}`);
      }
    }
  }
});

// ---- AC20 R8: 선택 메뉴 ----

test('AC20 R8: 5.4 표의 모든 화면에서 선택 메뉴는 하나이고 aria-current="page"다', () => {
  const data = createState().data;
  const expectMenu: Record<ScreenKey, string> = {
    dashboard: 'Dashboard', approvals: 'Approvals', review: 'Approvals', earn: 'Earn', vault: 'Earn', borrow: 'Borrow', position: 'Borrow',
    markets: 'Markets', market: 'Markets', lps: 'Liquidity Providers', settings: 'Lending Settings',
    lp_home: 'Home', lp_offers: 'Offers', lp_lending: 'Positions', lp_wallet: 'Wallet',
  };
  for (const k of KEYS) {
    const role: RoleKey = SCREENS[k].frame === 'lp' ? 'lp' : 'appr';
    const html = navHtml(role, data, k);
    const on = html.match(/aria-current="page"/g) ?? [];
    assert.equal(on.length, 1, k);
    const m = html.match(/<a [^>]*aria-current="page"[^>]*><span class="lbl">([^<]*)<\/span>/);
    assert.equal(m?.[1], expectMenu[k], k);
  }
});

// ---- AC21 AC49 AC104 R9 5.4: 위치 표시 ----

test('AC21 AC95 AC104 R9 5.4 불변식: 상세 위치 표시는 정한 앞부분 뒤에 주소의 ID(market은 데이터에 없을 때)가 오고, HTML로 넣을 때 태그가 생기지 않는다', () => {
  const data = createState().data;
  for (let i = 0; i < N; i++) {
    const id = `X${str(8)}`;
    const msg = JSON.stringify(id);
    assert.equal(crumbText({ key: 'vault', id }, data), `Home / Earn / Vaults / ${id}`, msg);
    assert.equal(crumbText({ key: 'position', id }, data), `Home / Borrow / Positions / ${id}`, msg);
    assert.equal(crumbText({ key: 'review', id }, data), 'Home / Approvals / Request', msg);
    if (!data.markets.some((m) => m.id === id)) assert.equal(crumbText({ key: 'market', id }, data), `Home / Markets / ${id}`, msg);
    for (const k of ['vault', 'position', 'market'] as const) {
      const h = crumbHtml({ key: k, id }, data);
      assert.ok(!/[<>"]/.test(h.replace(/&lt;|&gt;|&quot;|&amp;|&#39;/g, '')), `${k} ${msg} ${h}`);
    }
  }
});

test('EX11 5.4: 데이터에 있는 모든 마켓의 위치 표시는 "<담보> · <만기일>"이다', () => {
  const data = createState().data;
  for (const m of data.markets) assert.equal(crumbText({ key: 'market', id: m.id }, data), `Home / Markets / ${m.col} · ${m.mat}`);
  assert.equal(crumbText({ key: 'market', id: 'MKT-1209' }, data), 'Home / Markets / ACRED · 2026-12-09');
});

test('R9 5.4: LP Console 위치 표시는 "<기관 이름> / <메뉴 이름>"이다', () => {
  const data = createState().data;
  assert.equal(crumbText({ key: 'lp_home' }, data), `${LPA.name} / Home`);
  assert.equal(crumbText({ key: 'lp_offers' }, data), `${LPA.name} / Offers`);
  assert.equal(crumbText({ key: 'lp_lending' }, data), `${LPA.name} / Positions`);
  assert.equal(crumbText({ key: 'lp_wallet' }, data), `${LPA.name} / Wallet`);
  assert.equal(crumbText({ key: 'lps' }, data), 'Home / Liquidity Providers');
  assert.equal(crumbText({ key: 'settings' }, data), 'Home / Lending Settings');
  assert.equal(crumbText({ key: 'markets' }, data), 'Home / Markets');
  assert.equal(crumbText({ key: 'approvals' }, data), 'Home / Approvals');
});

// ---- AC93 AC94 AC103 R24: not found 안내 ----

test('AC93 AC94 AC103 R24 불변식: 안내는 "<대상 종류> <ID> not found", 버튼은 "← <목록 이름>"이고 ID의 HTML은 이스케이프된다', () => {
  const kinds = { review: ['Request', 'Approvals', 'approvals'], vault: ['Vault', 'Vaults', 'earn'], position: ['Position', 'Positions', 'borrow'], market: ['Market', 'Markets', 'markets'] } as const;
  for (let i = 0; i < N; i++) {
    const k = pick(Object.keys(kinds) as (keyof typeof kinds)[]);
    const id = str(8);
    const html = notFoundHtml(k, id);
    const [kind, list, parent] = kinds[k];
    const esc = id.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    const msg = JSON.stringify({ k, id, html });
    assert.ok(html.includes(`<p>${kind} ${esc} not found</p>`), msg);
    assert.ok(html.includes(`data-nav="${parent}">← ${list}</button>`), msg);
    assert.equal((html.match(/<b>/g) ?? []).length, 0, msg);
  }
});

// ---- AC79 R12 R13 R14: 범위 밖 인자 ----

test('AC79 R12 R14: 탭과 선택 상자는 목록 안 값이면 그리고 밖이면 예외다(임의 값)', () => {
  for (let i = 0; i < N; i++) {
    const list = Array.from(new Set(Array.from({ length: 1 + int(4) }, () => str(5))));
    const v = R() < 0.5 ? pick(list) : str(5);
    const msg = JSON.stringify({ list, v });
    if (list.includes(v)) {
      assert.doesNotThrow(() => tabsHtml(list, v), msg);
      assert.doesNotThrow(() => select('x', list, v), msg);
      const sel = tabsHtml(list, v).match(/aria-selected="true"/g) ?? [];
      assert.equal(sel.length, 1, msg);
    } else {
      assert.throws(() => tabsHtml(list, v), msg);
      assert.throws(() => select('x', list, v), msg);
    }
  }
  assert.throws(() => tabsHtml([], ''));
  assert.throws(() => select('x', [], ''));
  assert.throws(() => table([], []));
});

test('AC26 R13 불변식: 열 n개, 행 0개면 colspan n 한 칸이다', () => {
  for (let n = 1; n <= 12; n++) {
    const cols = Array.from({ length: n }, (_, i) => `C${i}`);
    const html = table(cols, []);
    assert.equal((html.match(/<th>/g) ?? []).length, n);
    assert.ok(html.includes(`<td colspan="${n}" class="empty">No results</td>`), String(n));
    assert.equal((html.match(/<td/g) ?? []).length, 1);
  }
});

test('EX20 AC52 AC18: borrow 화면의 Maturity 탭으로 옮긴 주소는 #/borrow?tab=Maturity이고 다시 열면 Maturity 탭이다', () => {
  const r = resolveRoute(formatHash('borrow', undefined, 'Maturity'), 'ops', createState().data);
  assert.equal(r.hash, '#/borrow?tab=Maturity');
  assert.equal(r.key, 'borrow');
  assert.equal(r.tab, 'Maturity');
});

test('AC79 R14 R23: 필터 묶음의 선택 상자에 선택지를 주지 않으면(선택지 0개) 선택값이 무엇이든 예외다', () => {
  for (const value of ['', 'A', 'All', 'Stryker was here', str(5)]) {
    assert.throws(() => filters([{ kind: 'select', id: 'fs', label: 'S', value, on: 'x' }]), JSON.stringify(value));
  }
  assert.doesNotThrow(() => filters([{ kind: 'select', id: 'fs', label: 'S', value: 'A', options: ['A'], on: 'x' }]));
});
