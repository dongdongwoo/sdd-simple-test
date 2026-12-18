// APR-002 검증 담당 추가 단위 테스트. 개발 담당 테스트(test/apr-002.test.ts)가 덜 본 스펙 항목,
// 스펙 검토 부록 A · B의 칸, 판정 · 채번 · 사유 정리 함수의 불변식을 검사한다. 테스트 이름에 스펙 항목 ID를 적는다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { GL, MANCK, ROLES, RT } from '../web/data/sample.ts';
import type { AppState, Data, RoleKey } from '../web/lib/state.ts';
import { createState } from '../web/lib/state.ts';
import type { ReviewData, RvRequest } from '../web/lib/review.ts';
import {
  AUTO_FAIL_TOAST,
  SHORT_REASON_TOAST,
  STALE_TOAST,
  approveRequest,
  approvedToast,
  checksOf,
  detailTable,
  nextGateId,
  nextVaultId,
  normalizeReason,
  recalcGrades,
  rejectRequest,
  rejectedToast,
  reviewGate,
  snapGrades,
} from '../web/lib/review.ts';
import { alertLevel, fmtRatio, gradeOfPosition, ltvOf } from '../web/lib/borrow.ts';
import { newReq, requestCreatedToast, requestId } from '../web/lib/requests.ts';
import { REVIEW_IDS, reviewHtml } from '../web/views/review.ts';

const unesc = (s: string): string =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = (s: string): string => unesc(s.replace(/<[^>]+>/g, ''));

// 기준 시각 2026-11-17 08:00 UTC에 더해지는 경과분이 0이 되도록 한 시간의 배수를 쓴다.
const NOW = 3600000 * 3;

type Rd = ReviewData & Pick<Data, 'audit' | 'seq'>;

function st(role: RoleKey = 'appr'): AppState {
  const s = createState();
  s.role = role;
  return s;
}
const rd = (s: AppState): Rd => s.data;
const snapshot = (s: AppState): string => JSON.stringify(s.data);

function addReq(s: AppState, r: Partial<RvRequest> & { type: string; payload: Record<string, unknown> }): RvRequest {
  const req: RvRequest = {
    id: r.id ?? 'REQ-L-0500',
    type: r.type,
    target: r.target ?? 'Target X',
    summary: r.summary ?? 'Summary X',
    payload: r.payload,
    by: r.by ?? 'ops',
    at: r.at ?? '11-17 09:00',
    status: r.status ?? 'In Review',
  };
  rd(s).requests.unshift(req);
  return req;
}
const all = (type: string): boolean[] => RT[type as keyof typeof RT].checks.map(() => true);
const roleOf = (type: string): RoleKey => RT[type as keyof typeof RT].role as RoleKey;
function html(s: AppState, id: string, checks?: readonly boolean[]): string {
  const r = rd(s).requests.find((x) => x.id === id);
  if (!r) throw new Error(id);
  return reviewHtml({ req: r, role: s.role, checks: checks ?? checksOf({}, r), data: rd(s) });
}
const h1 = (h: string): string => text(/<h1[^>]*>(.*?)<\/h1>/.exec(h)?.[1] ?? '');
const kv = (h: string): Record<string, string> =>
  Object.fromEntries([...h.matchAll(/<div class="kv-row"><span class="k">(.*?)<\/span><span class="v">(.*?)<\/span><\/div>/g)].map((m) => [text(m[1] ?? ''), text(m[2] ?? '')]));
const checkInputs = (h: string): string[] => [...h.matchAll(/<input type="checkbox"[^>]*>/g)].map((m) => m[0]);
const checkLabelTexts = (h: string): string[] => [...h.matchAll(/<label class="chk"[^>]*><input[^>]*><span>(.*?)<\/span><\/label>/g)].map((m) => text(m[1] ?? ''));
const btnTag = (h: string, id: string): string | null => new RegExp(`<button[^>]*id="${id}"[^>]*>`).exec(h)?.[0] ?? null;
const banners = (h: string): { tone: string; text: string }[] =>
  [...h.matchAll(/<div class="banner (\w+)">(.*?)<\/div>/g)].map((m) => ({ tone: m[1] ?? '', text: text(m[2] ?? '') }));
const whyTexts = (h: string): string[] => [...h.matchAll(/<span class="why">(.*?)<\/span>/g)].map((m) => text(m[1] ?? ''));
const detailRows = (h: string): string[] => [...(/<tbody>(.*?)<\/tbody>/s.exec(h)?.[1] ?? '').matchAll(/<tr[^>]*>.*?<\/tr>/g)].map((m) => m[0]);
const cells = (row: string): string[] => [...row.matchAll(/<td[^>]*>(.*?)<\/td>/g)].map((m) => text(m[1] ?? ''));

/** 시드를 고정한 의사 난수(mulberry32). */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = <T>(r: () => number, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)] as T;

/**
 * 1단계 요청 유형마다 예시 데이터에서 승인할 수 있는 요청 한 건(5.1: gate_remove는 1단계에 생기지 않는다).
 * `prep`은 승인할 수 있도록 데이터를 맞춘다(mkt_register는 대상 마켓이 Active가 아니어야 한다, AC46).
 */
const CASES: { type: string; payload: Record<string, unknown>; prep?: (d: Rd) => void }[] = [
  {
    type: 'mkt_register',
    payload: { id: 'MKT-0909' },
    prep: (d) => {
      const m = d.markets.find((x) => x.id === 'MKT-0909');
      if (m) m.status = 'Unregistered';
    },
  },
  { type: 'toggle_on', payload: { kind: 'mblk', id: 'MKT-0309B' } },
  { type: 'vault_register', payload: { name: 'V3', addr: '0xv3', vg: '0xvg3', min: 100, expose: true, curator: 'C', alloc: [] } },
  { type: 'vault_change', payload: { id: 'VLT-002', name: 'Renamed', min: 7 } },
  { type: 'settings', payload: { kind: 'mins', g: { minLend: 20000 } } },
  { type: 'collat_add', payload: { a: 'XAU', type: 'External', issuer: 'I', oracle: 'O', max: 30, a1: 35, a2: 40 } },
  { type: 'collat_remove', payload: { a: 'ACRED' } },
  { type: 'liq_add', payload: { n: 'L', addr: '0xl' } },
  { type: 'liq_remove', payload: { addr: '0x0c3e…19d4' } },
  { type: 'gate_register', payload: { kind: 'Enter', name: 'G', addr: '0xg' } },
  { type: 'lp_register', payload: { inv: 'INV-L009', name: 'Inst Z', show: 'Z', kyb: 'Completed · 2026-11-01', wallet: '0xw' } },
  { type: 'lp_revoke', payload: { inv: 'INV-L001' } },
];

// ---- 머리와 카드(R1, R4, R5) ----

test('AC1 AC12 AC19 AC43: 1단계 모든 요청 유형의 H1, Request 카드 세 값, 확인 항목 체크 상자(순서 · 문구 · 해제)', () => {
  const man: Record<string, string> = MANCK;
  for (const c of CASES) {
    const s = st(roleOf(c.type));
    addReq(s, { type: c.type, target: `T-${c.type}`, summary: `S-${c.type}`, payload: c.payload });
    const h = html(s, 'REQ-L-0500');
    const t = RT[c.type as keyof typeof RT];
    assert.equal(h1(h), `Review · ${t.label}`, c.type);
    const k = kv(h);
    assert.deepEqual([k['Type'], k['Target'], k['Change']], [t.label, `T-${c.type}`, `S-${c.type}`], c.type);
    const want = t.checks.map((x) => (x.startsWith('Auto checks pass') && man[c.type] ? man[c.type] : x));
    assert.deepEqual(checkLabelTexts(h), want, c.type);
    assert.ok(checkInputs(h).every((x) => !/ checked/.test(x)), c.type);
    assert.ok(h.indexOf('<h2>Request</h2>') < h.indexOf('<h2>Approval checks'), c.type);
  }
});

test('AC2: 요약 줄은 "{id} · {target} · requested by {ROLES[by].name} · {at}"(요청자 co)', () => {
  const s = st('appr');
  addReq(s, { type: 'toggle_on', target: 'MKT-0309B', by: 'co', at: '11-16 07:05', payload: { kind: 'mblk', id: 'MKT-0309B' } });
  const h = html(s, 'REQ-L-0500');
  assert.equal(text(/<div class="sub">(.*?)<\/div>/.exec(h)?.[1] ?? ''), 'REQ-L-0500 · MKT-0309B · requested by Dana Park · 11-16 07:05');
});

test('AC14: fees 표 Value는 GL[key][0], 5개 키 모두 glv로 표시', () => {
  const s = st('appr');
  addReq(s, { type: 'settings', payload: { kind: 'fees', g: { minBorrow: 1500, fee: 1, lenderFee: 0.25, feeTo: '0xAB', minLend: 10000 } } });
  const rows = detailRows(html(s, 'REQ-L-0500'));
  const gl: Record<string, readonly string[]> = GL;
  assert.deepEqual(rows.map(cells), [
    [gl['minBorrow']![0], '1,000 USDC', '1,500 USDC Changed'],
    [gl['fee']![0], '0.50%', '1.00% Changed'],
    [gl['lenderFee']![0], '0.00%', '0.25% Changed'],
    [gl['feeTo']![0], '0x7d1e…a930', '0xAB Changed'],
    [gl['minLend']![0], '10,000 USDC', '10,000 USDC'],
  ]);
  assert.deepEqual(rows.map((r) => r.includes('hl-warn')), [true, true, true, true, false]);
});

test('AC14 (검토 2 부록 A2): payload.g 값 0과 globals 0은 같은 값이라 강조 · 배지가 없다', () => {
  const s = st('appr');
  addReq(s, { type: 'settings', payload: { kind: 'fees', g: { lenderFee: 0, fee: 0 } } });
  const rows = detailRows(html(s, 'REQ-L-0500'));
  assert.deepEqual(rows.map(cells), [
    ['Lender Fee Rate', '0.00%', '0.00%'],
    ['Borrower Fee Rate', '0.50%', '0.00% Changed'],
  ]);
  assert.ok(!rows[0]!.includes('hl-warn'));
});

test('AC13: 표의 Current는 대상 담보(payload.a) 값이다(ACRED가 아닌 담보)', () => {
  const s = st('appr');
  const other = rd(s).collat.find((c) => c.a !== 'ACRED')!;
  addReq(s, { type: 'settings', payload: { kind: 'collat', a: other.a, max: other.max, a1: other.a1 + 1, a2: other.a2 } });
  const rows = detailRows(html(s, 'REQ-L-0500'));
  assert.deepEqual(rows.map(cells), [
    ['Max Borrow LTV', `${other.max}%`, `${other.max}%`],
    ['Alert 1 LTV', `${other.a1}%`, `${other.a1 + 1}% Changed`],
    ['Alert 2 LTV', `${other.a2}%`, `${other.a2}%`],
  ]);
});

test('AC17: mkt_register 표는 대상 마켓(payload.id)의 담보 · LLTV · 인센티브 · 만기다', () => {
  const s = st('appr');
  const m = rd(s).markets.find((x) => x.id === 'MKT-0309B')!;
  addReq(s, { type: 'mkt_register', payload: { id: 'MKT-0309B' } });
  assert.deepEqual(detailTable(rd(s).requests[0]!, rd(s))?.rows.map((r) => r.cells), [
    ['Loan token · Collateral', `USDC · ${m.col}`],
    ['LLTV · Liquidation incentive', `${m.lltv}% · ${m.inc}%`],
    ['Maturity', `${m.mat} 00:00 UTC · unpaid debt can be liquidated in full`],
  ]);
});

// ---- 판정 순서(R2, R3) ----

test('AC10 AC11 AC55: 본인 요청이 역할 불일치보다 먼저(승인 역할 co 요청을 요청자 appr가 연다)', () => {
  const s = st('appr');
  addReq(s, { type: 'collat_remove', by: 'appr', payload: { a: 'ACRED' } });
  const h = html(s, 'REQ-L-0500');
  assert.deepEqual(banners(h), [{ tone: 'info', text: 'You cannot approve your own request.' }]);
  assert.deepEqual(whyTexts(h), ['Own request', 'Own request', 'Own request', 'Own request']);
});

test('AC10 AC11 AC55: 역할 불일치가 저장 검사 실패보다 먼저', () => {
  const s = st('co');
  rd(s).requests[0]!.payload = { kind: 'collat', a: 'ACRED', max: 40, a1: 45, a2: 56 };
  const h = html(s, 'REQ-L-0012', [true, true, true]);
  assert.deepEqual(banners(h), [{ tone: 'info', text: 'Needs Approver — switch the account at the top.' }]);
  assert.ok(whyTexts(h).every((w) => w === 'Needs Approver'));
});

test('AC10 AC11 AC55: 저장 검사 실패는 체크하지 않은 항목보다 먼저, 체크 상자는 활성이라 옆 글자가 없다', () => {
  const s = st('appr');
  rd(s).requests[0]!.payload = { kind: 'collat', a: 'ACRED', max: 40, a1: 45, a2: 56 };
  const h = html(s, 'REQ-L-0012', [true, false, false]);
  assert.deepEqual(banners(h), [{ tone: 'neu', text: 'Auto checks failing.' }]);
  assert.deepEqual(whyTexts(h), ['Checks failing']);
  assert.ok(checkInputs(h).every((x) => !/ disabled/.test(x)));
});

test('AC10 AC24: settings가 아닌 요청은 항상 저장 검사 통과로 본다', () => {
  for (const c of CASES.filter((x) => x.type !== 'settings')) {
    const s = st(roleOf(c.type));
    addReq(s, { type: c.type, payload: c.payload });
    const g = reviewGate(rd(s).requests[0]!, s.role, all(c.type), rd(s));
    assert.equal(g.saveOk, true, c.type);
    assert.equal(g.canApprove, true, c.type);
    assert.equal(g.why, null, c.type);
  }
});

/** 불변식: 4장 용어와 AC6~AC11, AC20, AC55의 규칙에서 바로 따라 나오는 성질. */
test('AC6~AC11 AC20 AC55 AC56 불변식: 임의 역할 · 요청자 · 상태 · 체크 · 저장 검사에 대해 판정과 화면이 규칙과 같다', () => {
  const r = rng(20261217);
  const roles = ['ops', 'appr', 'co'] as const;
  const statuses = ['In Review', 'Approved', 'Rejected'] as const;
  for (let i = 0; i < 400; i++) {
    const c = pick(r, CASES);
    const role = pick(r, roles);
    const by = pick(r, roles);
    const status = pick(r, statuses);
    const failSave = c.type === 'settings' && r() < 0.5;
    const s = st(role);
    const payload = failSave ? { kind: 'collat', a: 'ACRED', max: 40, a1: 45, a2: 56 } : c.payload;
    addReq(s, { type: c.type, by, status, payload });
    const n = RT[c.type as keyof typeof RT].checks.length;
    const checks = Array.from({ length: n }, () => r() < 0.6);
    const label = JSON.stringify({ i, type: c.type, role, by, status, failSave, checks });
    const g = reviewGate(rd(s).requests[0]!, role, checks, rd(s));
    const inReview = status === 'In Review';
    const own = by === role;
    const roleOk = role === roleOf(c.type);
    const allChecked = checks.every(Boolean);
    assert.equal(g.canReject, inReview && !own && roleOk, label);
    assert.equal(g.canApprove, inReview && !own && roleOk && !failSave && allChecked, label);
    const need = roleOf(c.type) === 'co' ? 'Compliance Officer' : 'Approver';
    const want = !inReview
      ? null
      : own
        ? ['You cannot approve your own request.', 'info', 'Own request']
        : !roleOk
          ? [`Needs ${need} — switch the account at the top.`, 'info', `Needs ${need}`]
          : failSave
            ? ['Auto checks failing.', 'neu', 'Checks failing']
            : !allChecked
              ? ['Check every item to approve.', 'neu', 'Check all items']
              : null;
    const h = html(s, 'REQ-L-0500', checks);
    assert.deepEqual(banners(h).filter((b) => b.tone !== 'bad'), want ? [{ text: want[0], tone: want[1] }] : [], label);
    const disabledCount = (inReview ? [btnTag(h, REVIEW_IDS.reject), btnTag(h, REVIEW_IDS.approve)] : []).filter((t) => t !== null && / disabled/.test(t)).length;
    const disabledChecks = checkInputs(h).filter((x) => / disabled/.test(x)).length;
    assert.equal(disabledChecks, g.canReject ? 0 : n, label);
    // AC55: In Review이면 비활성 컨트롤마다 글자 하나, AC56: 처리된 요청에는 글자가 없다
    assert.deepEqual(whyTexts(h), inReview && want ? Array.from({ length: disabledCount + disabledChecks }, () => want[2]) : [], label);
    if (!inReview) assert.equal(btnTag(h, REVIEW_IDS.approve), null, label);
    // 같은 입력은 같은 결과
    assert.equal(html(s, 'REQ-L-0500', checks), h, label);
  }
});

// ---- 승인(R6~R12) ----

test('AC22 AC23: 1단계 모든 유형 승인 — 상태 Approved, 감사 기록 맨 앞 한 건, setHist는 settings · collat_add · collat_remove만', () => {
  for (const c of CASES) {
    const role = roleOf(c.type);
    const s = st(role);
    c.prep?.(rd(s));
    addReq(s, { type: c.type, target: `T-${c.type}`, summary: `S-${c.type}`, payload: c.payload });
    const histBefore = JSON.stringify(rd(s).setHist);
    assert.deepEqual(approveRequest(s, 'REQ-L-0500', all(c.type), NOW), { kind: 'ok' }, c.type);
    assert.equal(rd(s).requests[0]!.status, 'Approved', c.type);
    assert.equal(rd(s).audit.length, 1, c.type);
    assert.deepEqual(
      rd(s).audit[0],
      { at: '11-17 08:00', who: ROLES[role].name, role: ROLES[role].label, action: `Approved · ${RT[c.type as keyof typeof RT].label}`, target: `T-${c.type}`, reason: `S-${c.type}` },
      c.type,
    );
    if (['settings', 'collat_add', 'collat_remove'].includes(c.type)) {
      assert.equal(rd(s).setHist.length, 4, c.type);
      assert.equal(JSON.stringify(rd(s).setHist.slice(1)), histBefore, c.type);
      assert.deepEqual([rd(s).setHist[0]!.id, rd(s).setHist[0]!.chg, rd(s).setHist[0]!.by, rd(s).setHist[0]!.ap], ['REQ-L-0500', `S-${c.type}`, 'Ops Lee', ROLES[role].name], c.type);
      assert.equal(rd(s).setHist[0]!.item, c.type === 'settings' ? `T-${c.type}` : 'Approved collateral', c.type);
    } else {
      assert.equal(JSON.stringify(rd(s).setHist), histBefore, c.type);
    }
  }
});

test('AC23: collat_add setHist by는 요청자 이름, ap는 승인자 이름, at은 현재 시각', () => {
  const s = st('co');
  addReq(s, { type: 'collat_add', by: 'appr', summary: 'Add XAU', payload: { a: 'XAU', type: 't', issuer: 'i', oracle: 'o', max: 1, a1: 2, a2: 3 } });
  assert.deepEqual(approveRequest(s, 'REQ-L-0500', all('collat_add'), NOW + 42 * 60000), { kind: 'ok' });
  assert.deepEqual(rd(s).setHist[0], {
    at: '11-17 08:42',
    id: 'REQ-L-0500',
    item: 'Approved collateral',
    chg: 'Add XAU',
    by: 'Sara Kim',
    ap: 'Dana Park',
    from: 'Max Borrow: takes after approval · Grade and alerts: after customer notice',
  });
});

test('AC23: settings fees의 setHist 행 item은 target, from은 fees 문구', () => {
  const s = st('appr');
  addReq(s, { type: 'settings', target: 'Fees', summary: 'fee 0.5 → 0.6', payload: { kind: 'fees', g: { fee: 0.6 } } });
  approveRequest(s, 'REQ-L-0500', all('settings'), NOW);
  assert.deepEqual(rd(s).setHist[0], {
    at: '11-17 08:00',
    id: 'REQ-L-0500',
    item: 'Fees',
    chg: 'fee 0.5 → 0.6',
    by: 'Ops Lee',
    ap: 'Sara Kim',
    from: 'Borrower fee: takes · Lender fee: offers posted after approval · recipient: fills after approval',
  });
});

test('AC31: Registered Enter 게이트가 없으면 enter에 행을 더하지 않는다', () => {
  const s = st('co');
  for (const g of rd(s).gates) if (g.kind === 'Enter') g.st = 'Removed';
  const before = JSON.stringify(rd(s).enter);
  addReq(s, { type: 'lp_register', payload: { inv: 'INV-L009', name: 'Z', show: 'Z', kyb: 'Completed · 2026-11-01', wallet: '0xw' } });
  assert.deepEqual(approveRequest(s, 'REQ-L-0500', all('lp_register'), NOW), { kind: 'ok' });
  assert.equal(JSON.stringify(rd(s).enter), before);
  assert.equal(rd(s).lpList.at(-1)!.inv, 'INV-L009');
});

test('AC31: Liquidator · Vault 게이트에는 행을 만들지 않는다(Enter 게이트만)', () => {
  const s = st('co');
  addReq(s, { type: 'lp_register', payload: { inv: 'INV-L009', name: 'Z', show: 'Z', kyb: 'Completed · 2026-11-01', wallet: '0xw' } });
  approveRequest(s, 'REQ-L-0500', all('lp_register'), NOW);
  assert.deepEqual(rd(s).enter.filter((e) => e.inv === 'INV-L009 · Z').map((e) => e.gate), ['EG-01']);
});

test('AC30 EX15: Vault 게이트 등록은 VG-01 Member 행만 원래 순서대로 끝에 복사한다', () => {
  const s = st('co');
  addReq(s, { type: 'gate_register', payload: { kind: 'Vault', name: 'V2', addr: '0xv2' } });
  approveRequest(s, 'REQ-L-0500', all('gate_register'), NOW);
  assert.deepEqual(
    rd(s).enter.slice(6).map((e) => [e.inv, e.gate, e.st]),
    [
      ['INV-0176 · Investor A', 'VG-02', 'Add pending'],
      ['INV-0233 · Investor C', 'VG-02', 'Add pending'],
    ],
  );
});

test('AC30 EX15: Enter 게이트 등록은 gate가 없는(EG-01) Member 행만 복사하고 Member가 아닌 행은 복사하지 않는다', () => {
  const s = st('co');
  addReq(s, { type: 'gate_register', payload: { kind: 'Enter', name: 'E2', addr: '0xe2' } });
  approveRequest(s, 'REQ-L-0500', all('gate_register'), NOW);
  assert.deepEqual(
    rd(s).enter.slice(6).map((e) => [e.inv, e.gate, e.reason, e.now, e.chain]),
    [['INV-0233 · Investor C', 'EG-02', 'Initial load · 4 items complete', 'ok', '—']],
  );
});

test('AC35: 같은 담보라도 Active가 아닌 마켓의 blocked는 바뀌지 않는다', () => {
  const s = st('co');
  const m = rd(s).markets.find((x) => x.col === 'ACRED' && x.status === 'Active')!;
  m.status = 'Matured';
  m.blocked = false;
  addReq(s, { type: 'collat_remove', payload: { a: 'ACRED' } });
  approveRequest(s, 'REQ-L-0500', all('collat_remove'), NOW);
  assert.equal(m.blocked, false);
});

test('AC37: payload.gate가 있으면 그 게이트의 행만 Removed, gate 없는 같은 addr 행(LG-01)은 그대로', () => {
  const s = st('co');
  rd(s).liqs.push({ n: 'X', addr: '0x0c3e…19d4', st: 'Member', added: '2026-11-01', n30: 0, last: '—', gate: 'LG-02' });
  addReq(s, { type: 'liq_remove', payload: { addr: '0x0c3e…19d4', gate: 'LG-02' } });
  assert.deepEqual(approveRequest(s, 'REQ-L-0500', all('liq_remove'), NOW), { kind: 'ok' });
  assert.deepEqual(rd(s).liqs.map((l) => l.st), ['Member', 'Member', 'Removed']);
});

test('AC36: liq_add의 payload.gate가 있으면 그 값을 gate로 쓴다', () => {
  const s = st('co');
  addReq(s, { type: 'liq_add', payload: { n: 'Y', addr: '0xy', gate: 'LG-07' } });
  approveRequest(s, 'REQ-L-0500', all('liq_add'), NOW);
  assert.deepEqual(rd(s).liqs.at(-1), { n: 'Y', addr: '0xy', st: 'Member', added: '2026-11-17', n30: 0, last: '—', gate: 'LG-07' });
});

test('AC27: 볼트 번호 사이가 빈 데이터에서도 가장 큰 번호 + 1, expose false면 exposed false', () => {
  const s = st('appr');
  rd(s).vaults[1]!.id = 'VLT-009';
  addReq(s, { type: 'vault_register', payload: { name: 'N', addr: '0xn', vg: '0xg', min: 1, expose: false, curator: 'c', alloc: [] } });
  approveRequest(s, 'REQ-L-0500', all('vault_register'), NOW);
  assert.equal(rd(s).vaults.at(-1)!.id, 'VLT-010');
  assert.equal(rd(s).vaults.at(-1)!.exposed, false);
  assert.deepEqual(rd(s).depositors['VLT-010'], []);
});

// ---- 실행 시점 확인(AC46, AC48, AC54, AC57)과 스펙 검토 부록 A ----

function expectStale(s: AppState, id: string, type: string): void {
  const before = snapshot(s);
  assert.deepEqual(approveRequest(s, id, all(type), NOW), { kind: 'stale' }, type);
  assert.equal(snapshot(s), before, type);
}

test('AC46: toggle_on mexp 대상 마켓 없음, vdep 대상 볼트 없음은 아무것도 바꾸지 않는다', () => {
  for (const payload of [
    { kind: 'mexp', id: 'MKT-NONE' },
    { kind: 'vdep', id: 'VLT-NONE' },
  ]) {
    const s = st('appr');
    addReq(s, { type: 'toggle_on', payload });
    expectStale(s, 'REQ-L-0500', 'toggle_on');
  }
});

test('AC54: settings fees의 payload.g 모든 키가 이미 globals와 같으면 막는다', () => {
  const s = st('appr');
  addReq(s, { type: 'settings', payload: { kind: 'fees', g: { fee: 0.5, lenderFee: 0, feeTo: '0x7d1e…a930' } } });
  expectStale(s, 'REQ-L-0500', 'settings');
});

test('AC57 (1): settings fees 키 일부만 같으면 반영한다', () => {
  const s = st('appr');
  addReq(s, { type: 'settings', payload: { kind: 'fees', g: { fee: 0.5, lenderFee: 0.1 } } });
  assert.deepEqual(approveRequest(s, 'REQ-L-0500', all('settings'), NOW), { kind: 'ok' });
  assert.deepEqual([rd(s).globals.fee, rd(s).globals.lenderFee], [0.5, 0.1]);
});

test('AC57 (3) (검토 부록 A): vault_change 대상 볼트 status가 빈 값 · 대소문자 다른 값 · 없음이면 Deactivated가 아니므로 반영', () => {
  for (const status of ['', 'deactivated', 'Deactivated ', undefined]) {
    const s = st('appr');
    const v = rd(s).vaults[0]!;
    (v as { status?: string }).status = status;
    addReq(s, { type: 'vault_change', payload: { id: v.id, name: 'NN', min: 3 } });
    assert.deepEqual(approveRequest(s, 'REQ-L-0500', all('vault_change'), NOW), { kind: 'ok' }, String(status));
    assert.deepEqual([v.name, v.min, v.status], ['NN', 3, status], String(status));
  }
});

test('AC28 (검토 부록 A): vault_change name · min이 이미 볼트 값과 같아도 반영(Approved)한다', () => {
  const s = st('appr');
  const v = rd(s).vaults[0]!;
  addReq(s, { type: 'vault_change', payload: { id: v.id, name: v.name, min: v.min } });
  assert.deepEqual(approveRequest(s, 'REQ-L-0500', all('vault_change'), NOW), { kind: 'ok' });
  assert.equal(rd(s).requests[0]!.status, 'Approved');
});

test('AC54 AC57 (검토 부록 A): 같은 볼트 대상 vault_change 두 건은 각 승인 시점의 status로 판정한다', () => {
  const s = st('appr');
  addReq(s, { id: 'REQ-L-0601', type: 'vault_change', payload: { id: 'VLT-001', name: 'A', min: 1 } });
  addReq(s, { id: 'REQ-L-0602', type: 'vault_change', payload: { id: 'VLT-001', name: 'B', min: 2 } });
  assert.deepEqual(approveRequest(s, 'REQ-L-0601', all('vault_change'), NOW), { kind: 'ok' });
  rd(s).vaults[0]!.status = 'Deactivated';
  expectStale(s, 'REQ-L-0602', 'vault_change');
  assert.equal(rd(s).vaults[0]!.name, 'A');
});

test('AC26 AC57 (2) (검토 부록 A): toggle_on vdep 대상 볼트가 Deactivated면 newDep와 관계없이 반영해 Active로 바꾼다', () => {
  for (const newDep of [true, false]) {
    const s = st('appr');
    const v = rd(s).vaults[0]!;
    v.status = 'Deactivated';
    v.newDep = newDep;
    addReq(s, { type: 'toggle_on', payload: { kind: 'vdep', id: v.id } });
    assert.deepEqual(approveRequest(s, 'REQ-L-0500', all('toggle_on'), NOW), { kind: 'ok' }, String(newDep));
    assert.deepEqual([v.newDep, v.status], [true, 'Active'], String(newDep));
  }
});

test('AC26 AC54: toggle_on vdep newDep false이고 Active면 반영한다(이미 그 상태가 아님)', () => {
  const s = st('appr');
  const v = rd(s).vaults[0]!;
  v.newDep = false;
  v.status = 'Active';
  addReq(s, { type: 'toggle_on', payload: { kind: 'vdep', id: v.id } });
  assert.deepEqual(approveRequest(s, 'REQ-L-0500', all('toggle_on'), NOW), { kind: 'ok' });
  assert.equal(v.newDep, true);
});

/** 불변식: 승인이 ok가 아니면 데이터가 하나도 바뀌지 않는다(AC24, AC46, AC48, AC54). ok면 상태 Approved와 감사 기록 한 건. */
test('AC24 AC46 AC48 AC54 불변식: 임의로 흔든 데이터에서 승인이 ok가 아니면 아무것도 바뀌지 않는다', () => {
  const r = rng(424242);
  const shakers: ((d: Rd) => void)[] = [
    (d) => (d.markets.find((x) => x.id === 'MKT-0309B')!.blocked = false),
    (d) => (d.collat[0]!.status = 'Removed'),
    (d) => (d.vaults[1]!.status = 'Deactivated'),
    (d) => (d.liqs[0]!.st = 'Removed'),
    (d) => (d.lpList[0]!.st = 'Revoked'),
    (d) => (d.globals.minLend = 20000),
    (d) => d.vaults.splice(1, 1),
    (d) => (d.requests[0]!.status = pick(r, ['Approved', 'Rejected'])),
    (d) => (d.requests[0]!.by = pick(r, ['appr', 'co'])),
  ];
  let ok = 0;
  let notOk = 0;
  for (let i = 0; i < 300; i++) {
    const c = pick(r, CASES);
    const s = st(r() < 0.8 ? roleOf(c.type) : pick(r, ['ops', 'appr', 'co'] as const));
    c.prep?.(rd(s));
    addReq(s, { type: c.type, payload: c.payload });
    const used: number[] = [];
    for (const [k, f] of shakers.entries()) if (r() < 0.15) {
      f(rd(s));
      used.push(k);
    }
    const checks = all(c.type).map(() => r() < 0.9);
    const label = JSON.stringify({ i, type: c.type, role: s.role, used, checks });
    const before = snapshot(s);
    const res = approveRequest(s, 'REQ-L-0500', checks, NOW);
    if (res.kind === 'ok') {
      ok++;
      assert.equal(rd(s).requests[0]!.status, 'Approved', label);
      assert.equal(rd(s).audit.length, 1, label);
      // 같은 요청을 다시 승인하면 이미 처리된 요청이라 아무것도 바뀌지 않는다(AC48)
      const after = snapshot(s);
      assert.deepEqual(approveRequest(s, 'REQ-L-0500', checks, NOW), { kind: 'stale' }, label);
      assert.equal(snapshot(s), after, label);
    } else {
      notOk++;
      assert.equal(snapshot(s), before, label);
    }
  }
  assert.ok(ok > 20 && notOk > 20, `ok ${ok} notOk ${notOk}`);
});

// ---- 반려(R13) ----

/** 불변식: AC39 · AC40의 길이 규칙. 정리한 사유에는 줄바꿈과 앞뒤 공백이 없고, 길이가 10 이상일 때만 반려된다. */
test('AC39 AC40 불변식: 임의 사유에 대해 정리 규칙과 10자 경계가 지켜진다', () => {
  const r = rng(7);
  const alphabet = ['a', 'B', ' ', '\n', '\r\n', '\t', '가', '😀', '.', '  '];
  for (let i = 0; i < 400; i++) {
    const raw = Array.from({ length: Math.floor(r() * 16) }, () => pick(r, alphabet)).join('');
    const label = JSON.stringify(raw);
    const norm = normalizeReason(raw);
    assert.ok(!/[\r\n]/.test(norm), label);
    assert.equal(norm, norm.trim(), label);
    assert.equal(normalizeReason(norm), norm, label);
    const s = st('appr');
    const before = snapshot(s);
    const res = rejectRequest(s, 'REQ-L-0012', raw, NOW);
    if (norm.length >= 10) {
      assert.deepEqual(res, { kind: 'ok', reason: norm }, label);
      assert.equal(rd(s).requests[0]!.reason, norm, label);
      assert.equal(rd(s).audit[0]!.reason, norm, label);
    } else {
      assert.deepEqual(res, { kind: 'short' }, label);
      assert.equal(snapshot(s), before, label);
    }
  }
});

test('AC39 AC40: 경계 — 정리 뒤 정확히 9자는 short, 10자는 ok, CRLF 줄바꿈도 공백 하나', () => {
  assert.equal(rejectRequest(st('appr'), 'REQ-L-0012', ' 123456789 ', NOW).kind, 'short');
  assert.deepEqual(rejectRequest(st('appr'), 'REQ-L-0012', ' 1234\r\n56789 ', NOW), { kind: 'ok', reason: '1234 56789' });
  assert.deepEqual(rejectRequest(st('appr'), 'REQ-L-0012', '12345\n\n678', NOW), { kind: 'ok', reason: '12345  678' });
});

test('AC40: 반려 감사 기록은 현재 역할(co) 이름과 역할, 요청 유형 label', () => {
  const s = st('co');
  addReq(s, { type: 'lp_revoke', target: 'INV-L001', payload: { inv: 'INV-L001' } });
  assert.equal(rejectRequest(s, 'REQ-L-0500', 'Not enough evidence', NOW + 9 * 60000).kind, 'ok');
  assert.deepEqual(rd(s).audit[0], { at: '11-17 08:09', who: 'Dana Park', role: 'Compliance Officer', action: 'Rejected · LP revoke', target: 'INV-L001', reason: 'Not enough evidence' });
  assert.equal(rd(s).lpList[0]!.st, 'Approved');
});

test('AC49: 반려 실행 시점에 요청이 없으면 아무것도 바꾸지 않는다', () => {
  const s = st('appr');
  const before = snapshot(s);
  assert.equal(rejectRequest(s, 'REQ-L-9999', 'Long enough reason', NOW).kind, 'stale');
  assert.equal(snapshot(s), before);
});

// ---- 요청 생성(R14) ----

test('AC41: 토스트 문구, 다른 유형 label의 감사 기록, 요청 필드', () => {
  const s = st('co');
  const id = newReq(s, 'collat_add', 'XAU', 'Add XAU', { a: 'XAU' }, NOW + 61 * 60000);
  assert.equal(requestCreatedToast(id), 'REQ-L-0013 created — waiting in Approvals › Lending');
  assert.deepEqual(rd(s).requests[0], { id: 'REQ-L-0013', type: 'collat_add', target: 'XAU', summary: 'Add XAU', payload: { a: 'XAU' }, by: 'co', at: '11-17 08:01', status: 'In Review' });
  assert.deepEqual(rd(s).audit[0], { at: '11-17 08:01', who: 'Dana Park', role: 'Compliance Officer', action: 'Request created · Approved collateral add', target: 'XAU', reason: 'Add XAU' });
});

test('AC41: 네 자리로 채운다(seq 7 → REQ-L-0007), 바로 다음 번호가 비어 있으면 건너뛰지 않는다', () => {
  const s = st('ops');
  rd(s).seq.req = 7;
  addReq(s, { id: 'REQ-L-0009', type: 'toggle_on', payload: {} });
  assert.equal(newReq(s, 'toggle_on', 'T', 'S', {}, NOW), 'REQ-L-0007');
  assert.equal(rd(s).seq.req, 8);
  assert.equal(newReq(s, 'toggle_on', 'T', 'S', {}, NOW), 'REQ-L-0008');
  assert.equal(newReq(s, 'toggle_on', 'T', 'S', {}, NOW), 'REQ-L-0010');
  assert.equal(rd(s).seq.req, 11);
});

/** 불변식: AC41 채번. 돌려준 id는 이전에 없던 id이고, seq.req 이상 번호 중 비어 있는 첫 번호이며, seq.req는 그 번호 + 1이다. */
test('AC41 불변식: 임의의 기존 요청 id에 대해 채번이 겹치지 않고 비어 있는 첫 번호를 쓴다', () => {
  const r = rng(99);
  for (let i = 0; i < 200; i++) {
    const s = st('ops');
    const start = 1 + Math.floor(r() * 30);
    rd(s).seq.req = start;
    const taken = new Set<number>();
    for (let k = 0; k < 12; k++) taken.add(1 + Math.floor(r() * 45));
    for (const n of taken) addReq(s, { id: requestId(n), type: 'toggle_on', payload: {} });
    const label = JSON.stringify({ start, taken: [...taken].sort((a, b) => a - b) });
    const ids = new Set(rd(s).requests.map((x) => x.id));
    const id = newReq(s, 'toggle_on', 'T', 'S', {}, NOW);
    let want = start;
    while (taken.has(want) || ids.has(requestId(want))) want++;
    assert.equal(id, requestId(want), label);
    assert.ok(!ids.has(id), label);
    assert.equal(rd(s).seq.req, want + 1, label);
    assert.equal(rd(s).requests.filter((x) => x.id === id).length, 1, label);
  }
});

/** 불변식: AC27 볼트 번호, AC29 게이트 번호. */
test('AC27 AC29 불변식: 임의의 기존 id에 대해 새 볼트 · 게이트 id가 겹치지 않고 규칙대로다', () => {
  const r = rng(31337);
  for (let i = 0; i < 300; i++) {
    const nums = Array.from({ length: Math.floor(r() * 6) }, () => 1 + Math.floor(r() * 1200));
    const vaults = nums.map((n) => ({ id: `VLT-${String(n).padStart(3, '0')}` }));
    const vid = nextVaultId(vaults);
    const vmax = nums.length ? Math.max(...nums) : 0;
    assert.equal(vid, `VLT-${String(vmax + 1).padStart(3, '0')}`, JSON.stringify(nums));
    assert.ok(!vaults.some((v) => v.id === vid), JSON.stringify(nums));

    const kinds = ['Enter', 'Liquidator', 'Vault'] as const;
    const pre: Record<string, string> = { Enter: 'EG-', Liquidator: 'LG-', Vault: 'VG-' };
    const gates = Array.from({ length: Math.floor(r() * 10) }, () => {
      const kind = pick(r, kinds);
      const idKind = r() < 0.8 ? kind : pick(r, kinds);
      return { kind, id: `${pre[idKind]}${String(1 + Math.floor(r() * 12)).padStart(2, '0')}` };
    });
    const kind = pick(r, kinds);
    const label = JSON.stringify({ gates, kind });
    const gid = nextGateId(gates, kind);
    let n = gates.filter((g) => g.kind === kind).length + 1;
    while (gates.some((g) => g.id === `${pre[kind]}${String(n).padStart(2, '0')}`)) n++;
    assert.equal(gid, `${pre[kind]}${String(n).padStart(2, '0')}`, label);
    assert.ok(!gates.some((g) => g.id === gid), label);
  }
});

test('AC29: 같은 kind 수 + 1의 id가 이미 있으면 다음 번호(EG-02가 있으면 EG-03), 승인 결과에도 적용', () => {
  const s = st('co');
  rd(s).gates.push({ id: 'EG-02', kind: 'Vault', name: 'odd', addr: '0xo', st: 'Registered', since: '11-01 00:00' });
  addReq(s, { type: 'gate_register', payload: { kind: 'Enter', name: 'E', addr: '0xe' } });
  approveRequest(s, 'REQ-L-0500', all('gate_register'), NOW);
  assert.equal(rd(s).gates.at(-1)!.id, 'EG-03');
});

// ---- 2차 추가: 변이 테스트에서 살아남은 변이 중 스펙이 정한 동작(분류 "가") ----

test('AC22 AC24 AC39 AC40 AC48: 토스트 문구가 스펙과 같다', () => {
  assert.equal(STALE_TOAST, 'Changed by another action. Try again.');
  assert.equal(AUTO_FAIL_TOAST, 'Auto checks failed on re-run');
  assert.equal(SHORT_REASON_TOAST, 'Reason must be at least 10 characters');
  assert.equal(approvedToast('REQ-L-0012'), 'REQ-L-0012 approved — applied');
  assert.equal(rejectedToast('REQ-L-0012'), 'REQ-L-0012 rejected');
});

test('AC49: 반려 실행 시점에 본인 요청이면(요청자 appr, 현재 역할 appr) 아무것도 바꾸지 않는다', () => {
  const s = st('appr');
  rd(s).requests[0]!.by = 'appr';
  const before = snapshot(s);
  assert.equal(rejectRequest(s, 'REQ-L-0012', 'Long enough reason', NOW).kind, 'stale');
  assert.equal(snapshot(s), before);
});

test('AC9 AC10 AC24: settings fees 저장 검사 항목 중 하나라도 실패하면 통과가 아니다(수수료율 6%)', () => {
  const s = st('appr');
  addReq(s, { type: 'settings', payload: { kind: 'fees', g: { fee: 6 } } });
  const h = html(s, 'REQ-L-0500', all('settings'));
  assert.deepEqual(banners(h), [{ tone: 'neu', text: 'Auto checks failing.' }]);
  assert.ok(/ disabled/.test(btnTag(h, REVIEW_IDS.approve) ?? ''));
  const before = snapshot(s);
  assert.deepEqual(approveRequest(s, 'REQ-L-0500', all('settings'), NOW), { kind: 'autofail' });
  assert.equal(snapshot(s), before);
});

test('AC14 AC16: fees · mins 표 열은 Value · Current · Requested, gate_register 표 열은 Field · Value', () => {
  const s = st('appr');
  addReq(s, { type: 'settings', payload: { kind: 'mins', g: { minBorrow: 5 } } });
  assert.match(html(s, 'REQ-L-0500'), /<thead><tr><th>Value<\/th><th>Current<\/th><th>Requested<\/th><\/tr><\/thead>/);
  const s2 = st('co');
  addReq(s2, { type: 'gate_register', payload: { kind: 'Vault', name: 'N', addr: '0xa' } });
  assert.match(html(s2, 'REQ-L-0500'), /<thead><tr><th>Field<\/th><th>Value<\/th><\/tr><\/thead>/);
});

test('AC26: toggle_on은 kind가 정한 필드만 바꾼다(첫 번째가 아닌 마켓 · 볼트 대상)', () => {
  const run = (payload: Record<string, unknown>, prep: (d: Rd) => void): Rd => {
    const s = st('appr');
    prep(rd(s));
    addReq(s, { type: 'toggle_on', payload });
    assert.deepEqual(approveRequest(s, 'REQ-L-0500', all('toggle_on'), NOW), { kind: 'ok' }, JSON.stringify(payload));
    return rd(s);
  };
  const mk = (d: Rd): Rd['markets'][number] => d.markets.find((m) => m.id === 'MKT-0309B')!;
  const v2 = (d: Rd): Rd['vaults'][number] => d.vaults.find((v) => v.id === 'VLT-002')!;
  {
    const base = st().data as Rd;
    const want = { ...mk(base), blocked: false, exposed: false };
    const d = run({ kind: 'mblk', id: 'MKT-0309B' }, (x) => (mk(x).exposed = false));
    assert.deepEqual(mk(d), want);
  }
  {
    const base = st().data as Rd;
    const want = { ...mk(base), exposed: true };
    const d = run({ kind: 'mexp', id: 'MKT-0309B' }, (x) => (mk(x).exposed = false));
    assert.deepEqual(mk(d), want);
  }
  {
    const base = st().data as Rd;
    const want = { ...v2(base), exposed: true, newDep: false, status: 'Closed to New Deposits' };
    const d = run({ kind: 'vexp', id: 'VLT-002' }, (x) => {
      v2(x).exposed = false;
      v2(x).newDep = false;
      v2(x).status = 'Closed to New Deposits';
    });
    assert.deepEqual(v2(d), want);
    assert.deepEqual(d.vaults[0], (st().data as Rd).vaults[0]);
  }
  {
    const base = st().data as Rd;
    const want = { ...v2(base), exposed: false, newDep: true, status: 'Active' };
    const d = run({ kind: 'vdep', id: 'VLT-002' }, (x) => {
      v2(x).exposed = false;
      v2(x).newDep = false;
      v2(x).status = 'Closed to New Deposits';
    });
    assert.deepEqual(v2(d), want);
    assert.deepEqual(d.vaults[0], (st().data as Rd).vaults[0]);
  }
});

test('AC27: payload.expose가 true면 새 볼트 exposed true', () => {
  const s = st('appr');
  addReq(s, { type: 'vault_register', payload: { name: 'N', addr: '0xn', vg: '0xg', min: 1, expose: true, curator: 'c', alloc: [] } });
  approveRequest(s, 'REQ-L-0500', all('vault_register'), NOW);
  assert.equal(rd(s).vaults.at(-1)!.exposed, true);
});

test('AC32: lp_revoke는 inv가 맞는 LP 행만 Revoked(첫 행이 아닌 INV-L003)', () => {
  const s = st('co');
  addReq(s, { type: 'lp_revoke', payload: { inv: 'INV-L003' } });
  assert.deepEqual(approveRequest(s, 'REQ-L-0500', all('lp_revoke'), NOW), { kind: 'ok' });
  assert.deepEqual(rd(s).lpList.map((x) => [x.inv, x.st]), [
    ['INV-L001', 'Approved'],
    ['INV-L003', 'Revoked'],
    ['INV-L002', 'Revoked'],
  ]);
  const l3 = rd(s).lpList[1]!;
  assert.deepEqual(rd(s).enter[0], { inv: `INV-L003 · ${l3.name}`, wallet: l3.wallet, st: 'Removal pending', reason: 'LP revoked', req: '11-17 08:00', chain: '—', now: 'remove', gate: 'EG-01' });
});

test('AC33: settings collat은 대상 담보(첫 번째가 아닌 BUIDL)의 max · a1 · a2만 바꾼다', () => {
  const s = st('appr');
  const acred = JSON.stringify(rd(s).collat[0]);
  addReq(s, { type: 'settings', payload: { kind: 'collat', a: 'BUIDL', max: 20, a1: 30, a2: 40 } });
  assert.deepEqual(approveRequest(s, 'REQ-L-0500', all('settings'), NOW), { kind: 'ok' });
  const b = rd(s).collat.find((c) => c.a === 'BUIDL')!;
  assert.deepEqual([b.max, b.a1, b.a2], [20, 30, 40]);
  assert.equal(JSON.stringify(rd(s).collat[0]), acred);
});

test('AC35: collat_remove는 대상 담보(BUIDL)만 Removed, 그 담보의 Active 마켓만 차단', () => {
  const s = st('co');
  const before = (st().data as Rd).markets.map((m) => [m.id, m.blocked] as const);
  addReq(s, { type: 'collat_remove', payload: { a: 'BUIDL' } });
  assert.deepEqual(approveRequest(s, 'REQ-L-0500', all('collat_remove'), NOW), { kind: 'ok' });
  assert.deepEqual(rd(s).collat.map((c) => [c.a, c.status === 'Removed']), rd(s).collat.map((c) => [c.a, c.a === 'BUIDL']));
  for (const m of rd(s).markets) {
    const was = before.find((x) => x[0] === m.id)![1];
    assert.equal(m.blocked, m.col === 'BUIDL' && m.status === 'Active' ? true : was, m.id);
  }
});

/** 공통 문서 8장 `snapGrades` · `recalcGrades` 프로토타입을 그대로 옮긴 기대값 계산(AC33). */
type Snap = Map<string, { g: ReturnType<typeof gradeOfPosition>; a: number }>;
function oracleSnap(d: Rd): Snap {
  const out: Snap = new Map();
  for (const p of d.positions) out.set(p.id, { g: gradeOfPosition(p, d), a: alertLevel(p, d) });
  return out;
}
function oracleRecalc(d: Rd, before: Snap, src: string, at: string): void {
  const ltvT = (p: Rd['positions'][number]): string => {
    const l = ltvOf(p, d);
    return l ? fmtRatio(l, 1) : '0.0';
  };
  for (const p of d.positions) {
    const g = gradeOfPosition(p, d);
    const o = before.get(p.id)?.g ?? null;
    const a = alertLevel(p, d);
    const ao = before.get(p.id)?.a ?? 0;
    const m = d.markets.find((x) => x.id === p.mkt)!;
    const c = d.collat.find((x) => x.a === m.col)!;
    const ev = (d.posEvents[p.id] = d.posEvents[p.id] ?? []);
    if (g && o && g !== o) ev.unshift([at, 'DAP', `Grade ${o} → ${g}`, `LTV ${ltvT(p)}% · source: ${src}`]);
    if (a > ao) {
      for (let k = ao + 1; k <= a; k++) {
        ev.unshift([at, 'Notice', k === 1 ? '1st alert sent · Alert 1 (email)' : '2nd alert sent · Alert 2 (email)', `LTV ${ltvT(p)}% reached Alert ${k} ${k === 1 ? c.a1 : c.a2}%`]);
        p.notice = { t: `Alert ${k}`, at, ok: true };
      }
    }
    if (g === 'Liquidatable' && o && o !== 'Liquidatable') {
      ev.unshift([at, 'Notice', 'Liquidatable notice sent', `LTV ${ltvT(p)}% reached LLTV ${m.lltv}%`]);
      p.notice = { t: 'Liquidatable', at, ok: true };
    }
  }
}

/** 불변식: AC33 recalcGrades는 공통 문서 8장 정의와 같은 posEvents · notice를 만든다. 담보 단계값과 LLTV를 임의로 바꿔 본다. */
test('AC33 불변식: 임의로 바꾼 담보 단계값 · LLTV에서 recalcGrades 결과가 공통 문서 8장 정의와 같다', () => {
  const seen = { dap: 0, a1: 0, a2: 0, liq: 0 };
  for (let i = 0; i < 150; i++) {
    const shake = (d: Rd): void => {
      const r = rng(1000 + i);
      for (const c of d.collat) {
        if (r() < 0.6) {
          const xs = [0, 0, 0].map(() => 5 + Math.floor(r() * 90)).sort((a, b) => a - b);
          c.max = xs[0]!;
          c.a1 = xs[1]!;
          c.a2 = xs[2]!;
        }
      }
      for (const m of d.markets) if (r() < 0.3) m.lltv = 20 + Math.floor(r() * 75);
      for (const k of Object.keys(d.posEvents)) if (r() < 0.3) delete d.posEvents[k];
    };
    const s1 = st('appr');
    const s2 = st('appr');
    const before1 = snapGrades(rd(s1));
    const before2 = oracleSnap(rd(s2));
    shake(rd(s1));
    shake(rd(s2));
    recalcGrades(rd(s1), before1, 'settings', '11-17 08:30');
    oracleRecalc(rd(s2), before2, 'settings', '11-17 08:30');
    assert.deepEqual(rd(s1).posEvents, rd(s2).posEvents, `seed ${1000 + i}`);
    assert.deepEqual(
      rd(s1).positions.map((p) => p.notice),
      rd(s2).positions.map((p) => p.notice),
      `seed ${1000 + i}`,
    );
    for (const evs of Object.values(rd(s2).posEvents))
      for (const e of evs) {
        if (e[0] !== '11-17 08:30') continue;
        if (e[1] === 'DAP') seen.dap++;
        else if (e[2]?.startsWith('1st')) seen.a1++;
        else if (e[2]?.startsWith('2nd')) seen.a2++;
        else if (e[2]?.startsWith('Liquidatable')) seen.liq++;
      }
  }
  assert.ok(seen.dap > 0 && seen.a1 > 0 && seen.a2 > 0 && seen.liq > 0, JSON.stringify(seen));
});

test('AC33: settings 승인 경로의 recalcGrades는 source "settings"와 반영 직전 값을 쓴다(공통 문서 8장)', () => {
  const s1 = st('appr');
  const s2 = st('appr');
  addReq(s1, { type: 'settings', payload: { kind: 'collat', a: 'ACRED', max: 10, a1: 30, a2: 40 } });
  assert.deepEqual(approveRequest(s1, 'REQ-L-0500', all('settings'), NOW), { kind: 'ok' });
  const before = oracleSnap(rd(s2));
  const c = rd(s2).collat[0]!;
  c.max = 10;
  c.a1 = 30;
  c.a2 = 40;
  oracleRecalc(rd(s2), before, 'settings', '11-17 08:00');
  assert.deepEqual(rd(s1).posEvents, rd(s2).posEvents);
  assert.ok(Object.values(rd(s1).posEvents).some((evs) => evs.some((e) => e[1] === 'DAP' && e[3]?.endsWith('· source: settings'))));
});

// ---- 화면에 보이는 글자 전체(R1~R5, AC1, AC5, AC10, AC12, AC13, AC18, AC19, AC40, AC42, AC43, AC55) ----

const vis = (h: string): string => text(h).replace(/\s+/g, '');
const join = (xs: readonly string[]): string => xs.join('').replace(/\s+/g, '');
const HEAD = ['← Approvals', 'Review · Lending Settings change'];
const SUB = 'REQ-L-0012 · ACRED LTV steps · requested by Ops Lee · 11-17 09:20';
const CARD = (a2: string, changed: boolean): string[] => [
  'Request',
  'Type',
  'Lending Settings change',
  'Target',
  'ACRED LTV steps',
  'Change',
  'ACRED Alert 2 52% → 50%',
  'Value',
  'Current',
  'Requested',
  'Max Borrow LTV',
  '40%',
  '40%',
  'Alert 1 LTV',
  '45%',
  '45%',
  'Alert 2 LTV',
  a2,
  '50%',
  ...(changed ? ['Changed'] : []),
];
const CHECKS = ['Approval checks', 'all required', 'Save check passes', 'Impact preview reviewed', 'Customer notice schedule checked'];

test('AC1 AC10 AC13 AC19 AC42 AC43 AC55 EX3: 역할 appr · 체크 없음 화면의 보이는 글자는 스펙 항목뿐이다', () => {
  const h = html(st('appr'), 'REQ-L-0012');
  assert.equal(vis(h), join([...HEAD, 'In Review', SUB, 'Reject', 'Approve', 'Check all items', 'Check every item to approve.', ...CARD('52%', true), ...CHECKS]));
});

test('AC9 AC10 AC55 EX5: 모두 체크한 화면에는 안내 배너와 옆 글자가 없다(보이는 글자 전체)', () => {
  const h = html(st('appr'), 'REQ-L-0012', [true, true, true]);
  assert.equal(vis(h), join([...HEAD, 'In Review', SUB, 'Reject', 'Approve', ...CARD('52%', true), ...CHECKS]));
});

test('AC5 AC40 AC56 EX10: 반려된 요청 화면의 보이는 글자는 머리 · 카드 · 반려 배너뿐이다', () => {
  const s = st('appr');
  rejectRequest(s, 'REQ-L-0012', 'Missing impact memo', NOW);
  const h = html(s, 'REQ-L-0012');
  assert.equal(vis(h), join([...HEAD, 'Rejected', SUB, ...CARD('52%', true), ...CHECKS, 'Rejected · Missing impact memo']));
});

test('AC5 AC18 AC56: 승인된 toggle_on 요청 화면은 Request 카드에 세 값만 있고 다른 글자가 없다', () => {
  const s = st('appr');
  addReq(s, { type: 'toggle_on', target: 'MKT-0309B', summary: 'Unblock', status: 'Approved', payload: { kind: 'mblk', id: 'MKT-0309B' } });
  const h = html(s, 'REQ-L-0500');
  assert.equal(
    vis(h),
    join([
      '← Approvals',
      'Review · Re-enable',
      'Approved',
      'REQ-L-0500 · MKT-0309B · requested by Ops Lee · 11-17 09:00',
      'Request',
      'Type',
      'Re-enable',
      'Target',
      'MKT-0309B',
      'Change',
      'Unblock',
      'Approval checks',
      'all required',
      ...RT.toggle_on.checks,
    ]),
  );
});

test('AC30: gate 필드가 "EG-01"로 적힌 Member 행도 기본 Enter 게이트 행으로 복사한다', () => {
  const s = st('co');
  rd(s).enter.push({ inv: 'INV-0300 · Investor E', wallet: '0xe', st: 'Member', reason: '', req: '11-01 00:00', chain: 'ok', now: 'ok', gate: 'EG-01' });
  addReq(s, { type: 'gate_register', payload: { kind: 'Enter', name: 'E2', addr: '0xe2' } });
  approveRequest(s, 'REQ-L-0500', all('gate_register'), NOW);
  assert.deepEqual(
    rd(s).enter.slice(7).map((e) => [e.inv, e.gate]),
    [
      ['INV-0233 · Investor C', 'EG-02'],
      ['INV-0300 · Investor E', 'EG-02'],
    ],
  );
});
