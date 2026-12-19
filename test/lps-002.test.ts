// LPS-002 Liquidity Providers › Register LP 모달 단위 테스트. 활성 판정과 사유, 표시 이름 정리, 요청 생성, 승인 반영, 모달 HTML을 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LP_CAND, ROLES } from '../web/data/sample.ts';
import type { AppState, RoleKey } from '../web/lib/state.ts';
import { createState } from '../web/lib/state.ts';
import type { LpCand } from '../web/lib/registerLp.ts';
import { RL_SHOW_MAX, RL_TEXT, buildLpRequest, candByLabel, candLabel, normalizeShow, rlBlock, submitLp } from '../web/lib/registerLp.ts';
import { RL_ACTIONS, RL_IDS, rlBody, rlFootHtml } from '../web/views/registerLp.ts';
import { modalFrame } from '../web/views/components.ts';
import { approveRequest } from '../web/lib/review.ts';

const NOW = Date.parse('2026-12-18T00:12:34Z');
const D = LP_CAND[0] as LpCand;
const E = LP_CAND[1] as LpCand;
const F = LP_CAND[2] as LpCand;
const KYB_OK_NO_WALLET: LpCand = { inv: 'INV-X1', name: 'Inst X', kyb: 'Completed · 2026-12-01', wallet: '—' };
const KYB_NG_WALLET: LpCand = { inv: 'INV-X2', name: 'Inst Y', kyb: 'Pending', wallet: '0xabc' };

function st(role: RoleKey = 'ops'): AppState {
  const s = createState();
  s.role = role;
  return s;
}
const body = (cand: LpCand | undefined = D, show: string = cand?.name ?? '', cands: readonly LpCand[] = LP_CAND): string =>
  rlBody({ cands, cand, show, block: rlBlock(cand, show) });
const submitTag = (html: string): string => /<button[^>]*id="rl-submit"[^>]*>/.exec(html)?.[0] ?? '';
const whys = (html: string): string[] => [...html.matchAll(/<span class="why">([^<]*)<\/span>/g)].map((m) => m[1] ?? '');
const showOf = (req: { payload: unknown } | undefined): string => String((req?.payload as Record<string, unknown> | undefined)?.['show']);
const textOf = (html: string): string => html.replace(/<[^>]*>/g, ' ');

// ---- 모달 표시 ----

test('AC1: 제목 "Register LP"와 [✕]', () => {
  assert.equal(RL_TEXT.title, 'Register LP');
  const h = modalFrame(RL_TEXT.title, body());
  assert.match(h, /<h2 id="modal-title">Register LP<\/h2>/);
  assert.match(h, /data-modal="close"[^>]*>✕<\/button>/);
  assert.equal(RL_IDS.close, 'rl-close');
});

test('AC2 AC4 EX1: 선택지는 후보마다 "<inv> · <name>" 데이터 순서, 첫 후보가 선택값, 표시 이름은 그 name', () => {
  const h = body();
  const sel = /<select id="rl-inst"[^>]*>(.*?)<\/select>/.exec(h)?.[1] ?? '';
  const opts = [...sel.matchAll(/<option value="[^"]*"(?: selected)?>([^<]*)<\/option>/g)].map((m) => m[1]);
  assert.deepEqual(opts, ['INV-L004 · Institution D', 'INV-L005 · Institution E', 'INV-L006 · Institution F']);
  assert.deepEqual(opts, LP_CAND.map((c) => `${c.inv} · ${c.name}`));
  assert.match(sel, /<option value="INV-L004 · Institution D" selected>/);
  assert.equal((sel.match(/ selected/g) ?? []).length, 1);
  assert.match(h, /id="rl-show" value="Institution D"/);
  assert.equal(candLabel(D), 'INV-L004 · Institution D');
});

test('AC4: 후보 n개면 선택지 n개', () => {
  for (const n of [1, 2, 3]) {
    const cands = LP_CAND.slice(0, n);
    const sel = /<select id="rl-inst"[^>]*>(.*?)<\/select>/.exec(body(D, 'x', cands))?.[1] ?? '';
    assert.equal((sel.match(/<option /g) ?? []).length, n);
  }
});

test('AC5 AC8 AC9: 라벨의 * 표시와 도움말 글자', () => {
  const h = body();
  assert.match(h, /<label for="rl-inst">Institution <span class="req">\*<\/span><\/label><select[^>]*>.*?<\/select><div class="h">Institutional investors onboarded in Investors<\/div>/);
  assert.match(h, /<label for="rl-kyb">KYB<\/label><input[^>]*>(?!<div class="h">)/);
  assert.match(h, /<label for="rl-wallet">Lending wallet<\/label><input[^>]*><div class="h">The institution&#39;s BitGo wallet from its investor record<\/div>/);
  assert.match(h, /<label for="rl-show">Shown to borrowers as <span class="req">\*<\/span><\/label><input[^>]*><div class="h">Display name borrowers see when they take an offer<\/div>/);
});

test('AC6 AC7 EX1 EX2 EX3: KYB · Lending wallet은 선택한 후보 값이고 readonly', () => {
  for (const c of LP_CAND) {
    const h = body(c);
    assert.match(h, new RegExp(`<input type="text" id="rl-kyb" value="${c.kyb}" readonly>`));
    assert.match(h, new RegExp(`<input type="text" id="rl-wallet" value="${c.wallet}" readonly>`));
    assert.ok(!/id="rl-show"[^>]*readonly/.test(h));
  }
  assert.match(body(E), /id="rl-kyb" value="Completed · 2026-11-25"/);
  assert.match(body(F), /id="rl-wallet" value="—"/);
});

test('AC11 AC33: 표시 이름 칸은 편집 가능한 text 칸이고 maxlength 500', () => {
  assert.equal(RL_SHOW_MAX, 500);
  assert.match(body(), /<input type="text" id="rl-show" value="Institution D" maxlength="500" required>/);
});

test('AC12: 안내 문장은 입력 칸들 아래, 버튼 줄 위에 있다', () => {
  const h = body();
  const notice = 'LP Console login accounts for this institution are issued in the existing Admin account management, not here.';
  const at = h.indexOf(notice);
  assert.ok(at > h.indexOf('id="rl-show"'));
  assert.ok(at < h.indexOf('id="rl-foot"'));
  assert.ok(at < h.indexOf('id="rl-cancel"'));
});

test('AC21 R9: 어떤 기관을 골라도 자동 확인 표와 Pass · Fail 배지가 없다', () => {
  for (const c of LP_CAND) {
    const h = body(c);
    assert.ok(!/Auto check|Pass|Fail|<table|badge/.test(h), c.inv);
  }
});

test('AC22 EX10: 표시 이름의 HTML 특수 문자는 글자 그대로 들어간다', () => {
  const h = body(D, 'a"><b>D</b>');
  assert.ok(!h.includes('<b>'));
  assert.match(h, /id="rl-show" value="a&quot;&gt;&lt;b&gt;D&lt;\/b&gt;"/);
  const h2 = body(D, '<x>&"');
  assert.match(h2, /id="rl-show" value="&lt;x&gt;&amp;&quot;"/);
});

test('UI1~UI7 5.3: id가 본문에 하나씩 있다(rl-close는 app.ts가 공통 틀에 단다)', () => {
  const h = body();
  for (const id of ['rl-inst', 'rl-kyb', 'rl-wallet', 'rl-show', 'rl-cancel', 'rl-submit']) {
    assert.equal(h.split(`id="${id}"`).length - 1, 1, id);
  }
  assert.match(h, /<button type="button" class="btn" id="rl-cancel" data-modal="cancel">Cancel<\/button>/);
  assert.match(h, /id="rl-submit" data-action="rl-submit"[^>]*>Submit for approval<\/button>/);
  assert.equal(RL_ACTIONS.submit, 'rl-submit');
});

// ---- 활성 판정과 비활성 이유 ----

test('AC14 EX1 EX2: KYB 완료 · 지갑 있음 · 표시 이름 있음이면 활성, 사유 글자 없음', () => {
  assert.equal(rlBlock(D, 'Institution D'), null);
  assert.equal(rlBlock(E, 'Institution E'), null);
  assert.equal(rlBlock(D, '   x  '), null);
  const h = body(D);
  assert.ok(!/ disabled/.test(submitTag(h)));
  assert.deepEqual(whys(h), []);
});

test('AC13 AC41 EX5 EX6: 표시 이름이 빈 값 · 공백만이면 비활성, 사유는 "Display name required" 하나', () => {
  for (const s of ['', '   ', '\t', ' \n ', '\u3000']) {
    assert.equal(rlBlock(D, s), 'Display name required', JSON.stringify(s));
    const h = body(D, s);
    assert.match(submitTag(h), / disabled/);
    assert.deepEqual(whys(h), ['Display name required']);
  }
});

test('AC26 AC43 EX3: KYB가 "Completed"로 시작하지 않으면 비활성, 사유는 "KYB not completed" 하나(지갑 없음이 함께여도)', () => {
  assert.equal(rlBlock(F, 'Institution F'), 'KYB not completed');
  assert.equal(rlBlock(KYB_NG_WALLET, 'x'), 'KYB not completed');
  assert.equal(rlBlock({ ...D, kyb: 'completed · 2026-11-20' }, 'x'), 'KYB not completed');
  const h = body(F);
  assert.match(h, /<option value="INV-L006 · Institution F" selected>/);
  assert.match(submitTag(h), / disabled/);
  assert.deepEqual(whys(h), ['KYB not completed']);
});

test('AC28 EX12: KYB 미완료와 빈 표시 이름이 함께면 "KYB not completed" 하나', () => {
  assert.equal(rlBlock(F, ''), 'KYB not completed');
  assert.deepEqual(whys(body(F, '  ')), ['KYB not completed']);
});

test('AC27 AC42: KYB 완료 · 지갑 "—"이면 "No lending wallet" 하나(표시 이름이 비어도)', () => {
  assert.equal(rlBlock(KYB_OK_NO_WALLET, 'Inst X'), 'No lending wallet');
  assert.equal(rlBlock(KYB_OK_NO_WALLET, ''), 'No lending wallet');
  const h = body(KYB_OK_NO_WALLET, '', [KYB_OK_NO_WALLET]);
  assert.match(submitTag(h), / disabled/);
  assert.deepEqual(whys(h), ['No lending wallet']);
});

test('AC34 EX14: 제로폭 공백(U+200B)만 있는 값은 활성이고 그 값으로 요청이 생긴다', () => {
  assert.equal(rlBlock(D, '\u200b'), null);
  const s = st();
  const r = submitLp(s, D, '\u200b', NOW);
  assert.deepEqual(r, { kind: 'created', id: 'REQ-L-0013' });
  const req = s.data.requests[0];
  assert.equal(showOf(req), '\u200b');
  assert.equal(showOf(req).length, 1);
});

test('AC39 R14: 후보 0개면 "No results"를 선택 상자 자리에 보이고 칸들은 없으며 제출은 사유 글자 없이 비활성', () => {
  assert.equal(rlBlock(undefined, ''), '');
  // 기본값이 있는 body()는 undefined를 D로 바꾸므로 rlBody를 바로 부른다.
  const h = rlBody({ cands: [], cand: undefined, show: '', block: rlBlock(undefined, '') });
  assert.ok(textOf(h).includes('No results'));
  for (const id of ['rl-inst', 'rl-kyb', 'rl-wallet', 'rl-show']) assert.ok(!h.includes(`id="${id}"`), id);
  assert.ok(!/<select|<input/.test(h));
  assert.match(submitTag(h), / disabled/);
  assert.deepEqual(whys(h), []);
  assert.match(h, /id="rl-cancel" data-modal="cancel"/);
  const at = h.indexOf('No results');
  assert.ok(at > h.indexOf('Institution') && at < h.indexOf('id="rl-foot"'));
});

test('AC40: 첫 후보의 name이 빈 값이면 표시 이름 칸이 빈 값이고 제출 비활성', () => {
  const blank: LpCand = { ...D, name: '' };
  const h = body(blank, blank.name, [blank, E]);
  assert.match(h, /id="rl-show" value=""/);
  assert.match(submitTag(h), / disabled/);
});

test('R6: 활성 버튼 줄은 disabled와 사유 글자가 없다', () => {
  assert.equal(
    rlFootHtml(null),
    '<button type="button" class="btn" id="rl-cancel" data-modal="cancel">Cancel</button><button type="button" class="btn p" id="rl-submit" data-action="rl-submit">Submit for approval</button>',
  );
  assert.equal(
    rlFootHtml('KYB not completed'),
    '<button type="button" class="btn" id="rl-cancel" data-modal="cancel">Cancel</button><span class="why">KYB not completed</span><button type="button" class="btn p" id="rl-submit" data-action="rl-submit" disabled>Submit for approval</button>',
  );
});

// ---- 요청 생성 ----

test('AC15 AC16 AC25 EX7: 요청 한 건을 맨 앞에 만들고 seq.req가 1 늘어난다', () => {
  const s = st();
  const r = submitLp(s, D, 'Inst D Capital', NOW);
  assert.deepEqual(r, { kind: 'created', id: 'REQ-L-0013' });
  assert.equal(s.data.requests.length, 2);
  assert.deepEqual(s.data.requests[0], {
    id: 'REQ-L-0013',
    type: 'lp_register',
    target: 'INV-L004 · Institution D',
    summary: 'Register LP · shown as Inst D Capital',
    payload: { inv: 'INV-L004', name: 'Institution D', kyb: 'Completed · 2026-11-20', wallet: '0x9ab1…3f20', show: 'Inst D Capital' },
    by: 'ops',
    at: '11-17 08:12',
    status: 'In Review',
  });
  assert.equal(s.data.seq.req, 14);
});

test('AC25: at은 기준 시각 이상 + 1시간 미만의 "MM-DD HH:MM"', () => {
  for (const t of [0, 3599999, NOW]) {
    const s = st();
    submitLp(s, D, 'x', t);
    const at = s.data.requests[0]?.at ?? '';
    assert.match(at, /^11-17 08:[0-5]\d$/);
    assert.equal(s.data.audit[0]?.at, at);
  }
});

test('AC17 EX8: 감사 기록 맨 앞에 "Request created · LP registration" 한 건', () => {
  const s = st();
  submitLp(s, D, 'Inst D Capital', NOW);
  assert.equal(s.data.audit.length, 1);
  assert.deepEqual(s.data.audit[0], {
    at: '11-17 08:12',
    who: 'Ops Lee',
    role: 'Ops · requester',
    action: 'Request created · LP registration',
    target: 'INV-L004 · Institution D',
    reason: 'Register LP · shown as Inst D Capital',
  });
});

test('AC24 EX8: 제출만으로는 lpList가 바뀌지 않는다', () => {
  const s = st();
  const before = structuredClone(s.data.lpList);
  submitLp(s, D, 'Inst D Capital', NOW);
  assert.deepEqual(s.data.lpList, before);
  assert.equal(s.data.lpList.length, 3);
});

test('AC35 EX13: 줄바꿈은 공백 하나로, 앞뒤 공백은 지우고 가운데 공백은 그대로', () => {
  assert.equal(normalizeShow('  Inst  D Capital  '), 'Inst  D Capital');
  assert.equal(normalizeShow('Inst\nD'), 'Inst D');
  assert.equal(normalizeShow('\nInst\n\nD\n'), 'Inst  D');
  const s = st();
  submitLp(s, D, '  Inst  D Capital  ', NOW);
  const req = s.data.requests[0];
  assert.equal(showOf(req), 'Inst  D Capital');
  assert.equal(req?.summary, 'Register LP · shown as Inst  D Capital');
  assert.equal(buildLpRequest(D, 'a\nb').payload.show, 'a b');
});

test('AC13 AC26 AC27 AC31: 누르는 순간 판정에 걸리면 요청 · 감사 기록 · seq.req가 그대로', () => {
  const cases: Array<[LpCand | undefined, string]> = [
    [D, ''],
    [D, '   '],
    [F, 'Institution F'],
    [KYB_OK_NO_WALLET, 'Inst X'],
    [undefined, 'x'],
  ];
  for (const [c, show] of cases) {
    const s = st();
    assert.deepEqual(submitLp(s, c, show, NOW), { kind: 'invalid' });
    assert.equal(s.data.requests.length, 1);
    assert.equal(s.data.audit.length, 0);
    assert.equal(s.data.seq.req, 13);
  }
});

test('AC29 EX18: 같은 기관 · 같은 표시 이름 · 기존 LP와 같은 이름이나 지갑이어도 막지 않는다', () => {
  const s = st();
  assert.equal(submitLp(s, D, 'Inst D Capital', NOW).kind, 'created');
  const r = submitLp(s, D, 'Institution D', NOW);
  assert.deepEqual(r, { kind: 'created', id: 'REQ-L-0014' });
  assert.equal(s.data.requests.length, 3);
  assert.equal(s.data.requests[0]?.summary, 'Register LP · shown as Institution D');
  assert.equal(s.data.requests[1]?.id, 'REQ-L-0013');
  assert.equal(s.data.requests[1]?.status, 'In Review');
  assert.equal(s.data.seq.req, 15);
  const lp = s.data.lpList[0];
  assert.ok(lp);
  const twin: LpCand = { inv: lp.inv, name: lp.name, kyb: 'Completed · 2026-09-12', wallet: lp.wallet };
  assert.equal(rlBlock(twin, lp.show), null);
  assert.equal(submitLp(s, twin, lp.show, NOW).kind, 'created');
  assert.equal(rlBlock(D, E.name), null);
});

test('AC36 EX16: ops · appr · co 모두 제출할 수 있고 by · who · role은 그 역할', () => {
  for (const role of ['ops', 'appr', 'co'] as const) {
    const s = st(role);
    const r = submitLp(s, D, 'Inst D Capital', NOW);
    assert.deepEqual(r, { kind: 'created', id: 'REQ-L-0013' }, role);
    assert.equal(s.data.requests[0]?.by, role);
    assert.equal(s.data.audit[0]?.who, ROLES[role].name);
    assert.equal(s.data.audit[0]?.role, ROLES[role].label);
    assert.equal(s.data.seq.req, 14);
  }
  const s = st('appr');
  submitLp(s, D, 'Inst D Capital', NOW);
  assert.equal(s.data.audit[0]?.who, 'Sara Kim');
  assert.equal(s.data.audit[0]?.role, 'Approver');
});

test('AC23 EX11: co가 승인하면 lpList 끝에 R11 규칙의 행 한 건이 더해지고 기존 행은 그대로', () => {
  const s = st('ops');
  submitLp(s, D, 'Inst D Capital', NOW);
  const before = structuredClone(s.data.lpList);
  s.role = 'co';
  assert.deepEqual(approveRequest(s, 'REQ-L-0013', [true, true, true], NOW), { kind: 'ok' });
  assert.equal(s.data.lpList.length, 4);
  assert.deepEqual(s.data.lpList.slice(0, 3), before);
  const last = s.data.lpList[3];
  assert.ok(last);
  assert.deepEqual(
    { inv: last.inv, name: last.name, show: last.show, kyb: last.kyb, st: last.st, wallet: last.wallet },
    { inv: 'INV-L004', name: 'Institution D', show: 'Inst D Capital', kyb: '2026-11-20', st: 'Approved', wallet: '0x9ab1…3f20' },
  );
});

test('candByLabel: 선택지 글자로 후보를 찾고 없으면 undefined', () => {
  assert.equal(candByLabel(LP_CAND, 'INV-L005 · Institution E'), E);
  assert.equal(candByLabel(LP_CAND, 'nope'), undefined);
});
