// EARN-004 Earn › Vault Detail 단위 테스트. 화면 HTML 문자열과 계산 함수, 요청 생성 함수를 검사한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DEF_VG, SAMPLE } from '../web/data/sample.ts';
import { createState } from '../web/lib/state.ts';
import type { AppState } from '../web/lib/state.ts';
import type { Depositor, DepositorFilter, VaultDetail, VaultRequest } from '../web/lib/vault.ts';
import {
  accruedYield,
  availPctText,
  defaultDepositorFilter,
  depositorFilterFromUi,
  depositorsOf,
  filterDepositors,
  normalizeName,
  parseMinDeposit,
  pendingFor,
  plainNumber,
  submitVaultEdit,
  vaultGateText,
} from '../web/lib/vault.ts';
import { createRequest, requestCreatedAction, requestCreatedToast, requestId } from '../web/lib/requests.ts';
import type { ApprovalRequest } from '../web/lib/requests.ts';
import { auditTime } from '../web/lib/state.ts';
import { ALLOC_COLUMNS, DEPOSITOR_COLUMNS, VAULT_TABS, VAULT_TEXT, depositorsResultsHtml, vaultEditBody, vaultHtml, vaultResultsHtml } from '../web/views/vault.ts';
import type { VaultViewInput } from '../web/views/vault.ts';

const unesc = (s: string): string =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = (s: string): string => unesc(s.replace(/<[^>]+>/g, ''));

type Sample = typeof SAMPLE;
const clone = (): Sample => structuredClone(SAMPLE);

function input(patch: Partial<VaultViewInput> = {}, d: Sample = clone()): VaultViewInput {
  return {
    id: 'VLT-001',
    vaults: d.vaults,
    depositors: d.depositors,
    gates: d.gates,
    requests: d.requests,
    tab: 'Overview',
    filter: defaultDepositorFilter(),
    ...patch,
  };
}

function withVault(patch: Partial<VaultDetail>, d: Sample = clone()): VaultViewInput {
  const vaults: VaultDetail[] = d.vaults.map((v) => (v.id === 'VLT-001' ? { ...v, ...patch } : v));
  return input({ vaults }, d);
}

/** 정규식에 맞는 모든 첫 그룹. */
function all(html: string, re: RegExp): string[] {
  return Array.from(html.matchAll(re), (m) => m[1] ?? '');
}
const h1 = (html: string): string => text(/<h1[^>]*>(.*?)<\/h1>/.exec(html)?.[1] ?? '');
const sub = (html: string): string => text(/<div class="sub">(.*?)<\/div>/.exec(html)?.[1] ?? '');
const headBadges = (html: string): string[] => all(/<div class="ph-title">(.*?)<\/div>/.exec(html)?.[1] ?? '', /<span class="badge (\w+)">/g);
const headBadgeTexts = (html: string): string[] => all(/<div class="ph-title">(.*?)<\/div>/.exec(html)?.[1] ?? '', /<span class="badge \w+">(.*?)<\/span>/g).map(unesc);
const actButtons = (html: string): Array<{ label: string; disabled: boolean; id: string }> =>
  Array.from((/<div class="acts">(.*?)<\/div><\/header>/.exec(html)?.[1] ?? '').matchAll(/<button[^>]*id="([^"]*)"[^>]*?( disabled)?>(.*?)<\/button>/g), (m) => ({
    id: m[1] ?? '',
    disabled: m[2] !== undefined,
    label: unesc(m[3] ?? ''),
  }));
const stats = (html: string): string[] => all(html, /<div class="stat">(.*?)<\/div><\/div>/g).map((s) => text(s.replace('</div><div class="v">', ': ')));
const banner = (html: string): string | null => {
  const m = /<div class="banner warn">(.*?)<\/div>/.exec(html);
  return m ? unesc(m[1] ?? '') : null;
};
const rows = (html: string): string[][] =>
  all(html, /<tr>(<td.*?)<\/tr>/g).map((r) => all(r, /<td[^>]*>(.*?)<\/td>/g).map((c) => text(c)));
const heads = (html: string): string[] => all(html, /<th>(.*?)<\/th>/g).map(unesc);
const h2s = (html: string): string[] => all(html, /<h2>(.*?)<\/h2>/g).map(unesc);

const V1dep = (d: Sample): Depositor[] => d.depositors['VLT-001'];

// ---- 머리 ----

test('AC1: 뒤로 가기 버튼 "← Vaults"가 머리에 있다(동작 vault-back)', () => {
  const html = vaultHtml(input());
  assert.match(html, /<button type="button" class="back" data-action="vault-back">← Vaults<\/button>/);
});

test('AC2 AC3 AC4 EX1: H1, 상태 배지, Exposed 배지, 아래 줄과 고정폭 주소', () => {
  const html = vaultHtml(input());
  assert.equal(h1(html), 'Hanwha Earn Vault');
  assert.deepEqual(headBadgeTexts(html), ['Active', 'Exposed']);
  assert.deepEqual(headBadges(html), ['ok', 'ok']);
  assert.equal(sub(html), 'VLT-001 · Curator Steakhouse · 0x7a3f…6a90 · Min deposit 10,000 USDC');
  assert.match(html, /<span class="mono">0x7a3f…6a90<\/span>/);
});

test('AC2: status가 Active가 아니면 warn 색조, 글자는 status 그대로', () => {
  const html = vaultHtml(withVault({ status: 'Closed to New Deposits' }));
  assert.deepEqual(headBadgeTexts(html)[0], 'Closed to New Deposits');
  assert.deepEqual(headBadges(html)[0], 'warn');
});

test('AC3 AC6 EX8: exposed 거짓이면 Hidden(neu), 버튼 Exposed ON', () => {
  const html = vaultHtml(withVault({ exposed: false }));
  assert.deepEqual(headBadgeTexts(html), ['Active', 'Hidden']);
  assert.deepEqual(headBadges(html), ['ok', 'neu']);
  assert.equal(actButtons(html)[2]?.label, 'Exposed ON');
});

test('AC5 AC6 AC7 AC8 AC11 EX2: 버튼 4개 순서와 글자, 모두 활성, 배너 없음', () => {
  const html = vaultHtml(input());
  assert.deepEqual(
    actButtons(html).map((b) => [b.label, b.disabled]),
    [
      ['Export CSV', false],
      ['Edit', false],
      ['Exposed OFF', false],
      ['Close to new deposits', false],
    ],
  );
  assert.equal(banner(html), null);
  assert.doesNotMatch(html, /class="why"/);
});

test('AC7 EX19: newDep 거짓이면 Reopen', () => {
  assert.equal(actButtons(vaultHtml(withVault({ newDep: false })))[3]?.label, 'Reopen');
});

test('AC52: Exposed, New deposits 버튼에는 EARN-002 토글 동작만 붙는다(EARN-002 연결 뒤, EARN-004 AC8)', () => {
  const html = vaultHtml(input());
  assert.match(html, /<button type="button" class="btn" id="vault-exposed" data-action="vault-vexp">Exposed OFF<\/button>/);
  assert.match(html, /<button type="button" class="btn" id="vault-newdep" data-action="vault-vdep">Close to new deposits<\/button>/);
});

function pendingReq(target: string, id = 'REQ-X', summary = 'S', status = 'In Review'): VaultRequest {
  return { id, target, summary, status };
}

test('AC9 AC10: 이 볼트 대상 In Review 요청이면 세 버튼 disabled와 Pending 글자 3개, Export CSV 활성, 배너', () => {
  const d = clone();
  const html = vaultHtml(input({ requests: [pendingReq('VLT-001', 'REQ-L-0099', 'Hanwha · name X'), ...d.requests] }, d));
  assert.deepEqual(
    actButtons(html).map((b) => [b.label, b.disabled]),
    [
      ['Export CSV', false],
      ['Edit', true],
      ['Exposed OFF', true],
      ['Close to new deposits', true],
    ],
  );
  assert.equal(all(html, /<span class="why">(Pending)<\/span>/g).length, 3);
  // 각 잠긴 버튼 바로 옆에 Pending
  for (const id of ['vault-edit', 'vault-exposed', 'vault-newdep']) assert.match(html, new RegExp(`id="${id}"[^>]*disabled>[^<]*</button> <span class="why">Pending</span>`));
  assert.equal(banner(html), 'Pending REQ-L-0099 · Hanwha · name X — edits locked until it is resolved');
  // 배너는 머리와 탭 사이
  assert.ok(html.indexOf('</header>') < html.indexOf('banner warn'));
  assert.ok(html.indexOf('banner warn') < html.indexOf('class="tabs"'));
});

test('AC10: 여러 건이면 목록에서 가장 앞의 요청', () => {
  const html = vaultHtml(input({ requests: [pendingReq('VLT-002', 'A'), pendingReq('VLT-001', 'B', 'first'), pendingReq('VLT-001', 'C', 'second')] }));
  assert.equal(banner(html), 'Pending B · first — edits locked until it is resolved');
  assert.equal(pendingFor([pendingReq('VLT-001', 'B'), pendingReq('VLT-001', 'C')], 'VLT-001')?.id, 'B');
});

test('AC11: 다른 대상 요청이나 In Review가 아닌 요청만 있으면 배너 없고 모두 활성', () => {
  const html = vaultHtml(input({ requests: [pendingReq('VLT-002'), pendingReq('VLT-001', 'R', 'x', 'Approved'), pendingReq('VLT-001', 'R2', 'x', 'Rejected')] }));
  assert.equal(banner(html), null);
  assert.ok(actButtons(html).every((b) => !b.disabled));
});

test('AC12: 탭은 Overview, Depositors 두 개만', () => {
  assert.deepEqual([...VAULT_TABS], ['Overview', 'Depositors']);
  const html = vaultHtml(input());
  assert.deepEqual(all(html, /data-tab="([^"]+)"/g), ['Overview', 'Depositors']);
  assert.doesNotMatch(html, /History/);
});

test('AC13: Overview 탭 선택 상태와 Depositors 탭 선택 상태', () => {
  assert.match(vaultHtml(input()), /data-tab="Overview" aria-selected="true"/);
  const dep = vaultHtml(input({ tab: 'Depositors' }));
  assert.match(dep, /data-tab="Depositors" aria-selected="true"/);
  assert.match(dep, /Depositors · 3/);
});

// ---- Overview ----

test('AC15 AC17 EX3: VLT-001 요약 카드', () => {
  assert.deepEqual(stats(vaultHtml(input())), ['TVL: USDC 12.4M', 'Available liquidity: USDC 2.30M · 18.5%', 'APY: 4.35%', 'Depositors: 142', 'Vault gate: DAP Vault Gate 01']);
});

test('AC15 AC17 EX4: VLT-002 요약 카드', () => {
  assert.deepEqual(stats(vaultHtml(input({ id: 'VLT-002' }))), ['TVL: USDC 3.1M', 'Available liquidity: USDC 0.25M · 8.1%', 'APY: 4.10%', 'Depositors: 42', 'Vault gate: DAP Vault Gate 01']);
});

test('AC16 EX7: tvl 0이면 비율 0%', () => {
  assert.deepEqual(stats(vaultHtml(withVault({ tvl: 0, avail: 0 }))).slice(0, 2), ['TVL: USDC 0.0M', 'Available liquidity: USDC 0.00M · 0%']);
  assert.equal(availPctText({ tvl: 0, avail: 1 }), '0');
});

test('AC17 EX17 EX18: vg가 미등록 주소면 (not registered), null이면 not set, 없으면 DEF_VG', () => {
  const gates = SAMPLE.gates;
  assert.equal(vaultGateText({ vg: '0x9999…0001' }, gates), '0x9999…0001 (not registered)');
  assert.equal(vaultGateText({ vg: null }, gates), 'not set');
  assert.equal(vaultGateText({}, gates), 'DAP Vault Gate 01');
  assert.equal(vaultGateText({}, gates, DEF_VG), 'DAP Vault Gate 01');
  assert.equal(vaultGateText({}, [{ addr: DEF_VG, name: 'A' }, { addr: DEF_VG, name: 'B' }]), 'A');
  assert.equal(vaultGateText({ vg: DEF_VG }, []), `${DEF_VG} (not registered)`);
  assert.equal(stats(vaultHtml(withVault({ vg: '0x9999…0001' })))[4], 'Vault gate: 0x9999…0001 (not registered)');
  assert.equal(stats(vaultHtml(withVault({ vg: null })))[4], 'Vault gate: not set');
});

test('AC18 AC19 EX5: VLT-001 Allocation by market', () => {
  const html = vaultHtml(input());
  assert.deepEqual(heads(html), [...ALLOC_COLUMNS]);
  assert.deepEqual(heads(html), ['Market', 'Share', 'Supply cap']);
  assert.deepEqual(rows(html), [
    ['ACRED · 2026-12-09', '52% Concentration', '2.40M cap'],
    ['BUIDL · 2027-03-09', '31%', '4.00M cap'],
    ['ACRED · 2027-03-09', '11%', '1.60M cap'],
    ['Idle', '6%', '—'],
  ]);
  assert.equal(all(html, /<span class="badge warn">(Concentration)<\/span>/g).length, 1);
});

test('AC18 AC19 EX6: VLT-002, 50 경계', () => {
  assert.deepEqual(rows(vaultHtml(input({ id: 'VLT-002' }))), [
    ['ACRED · 2026-12-09', '70% Concentration', '2.40M cap'],
    ['Idle', '30%', '—'],
  ]);
  const html = vaultHtml(withVault({ alloc: [['A', 50, 'x'], ['B', 49.9, 'y']] }));
  assert.deepEqual(rows(html), [
    ['A', '50% Concentration', 'x'],
    ['B', '49.9%', 'y'],
  ]);
});

test('AC47 EX23: alloc이 비면 머리 그대로, No results', () => {
  const html = vaultHtml(withVault({ alloc: [] }));
  assert.deepEqual(heads(html), ['Market', 'Share', 'Supply cap']);
  assert.match(html, /<td colspan="3" class="empty">No results<\/td>/);
});

// ---- Depositors ----

function dep(patch: Partial<VaultViewInput> = {}, d: Sample = clone()): string {
  return vaultHtml(input({ tab: 'Depositors', ...patch }, d));
}
const f = (p: Partial<DepositorFilter>): DepositorFilter => ({ ...defaultDepositorFilter(), ...p });

test('AC20 AC25 AC26 AC27 EX9: VLT-001 Depositors 필터 없음', () => {
  const html = dep();
  assert.deepEqual(stats(html), ['Depositors: 142', 'On hold: 1']);
  assert.deepEqual(h2s(html), ['Depositors · 3']);
  assert.deepEqual(heads(html), [...DEPOSITOR_COLUMNS]);
  assert.deepEqual(heads(html), ['Investor', 'Hold', 'Shares', 'Principal', 'Current value', 'Accrued yield', 'Since', 'Last activity']);
  assert.deepEqual(rows(html), [
    ['INV-0176 · Investor A', '—', '1,652.31', '170,000.00', '173,912.30', '+3,912.30', '2026-07-02', 'Deposit 50,000 · 10-30'],
    ['INV-0201 · Investor B', 'Hold', '512.10', '50,000.00', '51,410.20', '+1,410.20', '2026-08-15', 'Withdraw 20,000 · 11-12'],
    ['INV-0233 · Investor C', '—', '98.44', '10,000.00', '10,036.10', '+36.10', '2026-11-01', 'Deposit 10,000 · 11-01'],
  ]);
  assert.match(html, /<span class="badge bad">Hold<\/span>/);
});

test('AC20 AC22 AC25 EX10: Hold only', () => {
  const html = dep({ filter: f({ hold: 'Hold only' }) });
  assert.deepEqual(rows(html).map((r) => r[0]), ['INV-0201 · Investor B']);
  assert.deepEqual(h2s(html), ['Depositors · 1']);
  assert.deepEqual(stats(html), ['Depositors: 142', 'On hold: 1']);
});

test('AC21 AC25 EX11 EX34: 검색 investor c, 앞뒤 공백', () => {
  for (const q of ['investor c', '  investor c  ', 'INV-0233']) {
    const html = dep({ filter: f({ q }) });
    assert.deepEqual(rows(html).map((r) => r[0]), ['INV-0233 · Investor C'], q);
    assert.deepEqual(h2s(html), ['Depositors · 1']);
  }
  // inv와 name을 이어 붙인 문자열
  assert.equal(filterDepositors(V1dep(clone()), f({ q: '0176investor a' })).length, 1);
  assert.equal(filterDepositors(V1dep(clone()), f({ q: '   ' })).length, 3);
});

test('AC22: Hold 선택지 All, Hold only, 처음 값 All', () => {
  const html = dep();
  assert.match(html, /<select id="dh" data-on="vault-dh"><option value="All" selected>All<\/option><option value="Hold only">Hold only<\/option><\/select>/);
  assert.deepEqual(defaultDepositorFilter(), { q: '', hold: 'All' });
});

test('AC23 AC47 EX12: 검색 0176 + Hold only → 0건, No results', () => {
  const html = dep({ filter: f({ q: '0176', hold: 'Hold only' }) });
  assert.deepEqual(h2s(html), ['Depositors · 0']);
  assert.match(html, /<td colspan="8" class="empty">No results<\/td>/);
});

test('AC20 AC47 EX30: 검색 zzz', () => {
  const html = dep({ filter: f({ q: 'zzz' }) });
  assert.deepEqual(h2s(html), ['Depositors · 0']);
  assert.match(html, /No results/);
  assert.deepEqual(stats(html), ['Depositors: 142', 'On hold: 1']);
});

test('AC47 5.1: depositors에 볼트 항목이 없으면 0명', () => {
  const html = dep({ depositors: {} });
  assert.deepEqual(stats(html), ['Depositors: 142', 'On hold: 0']);
  assert.deepEqual(h2s(html), ['Depositors · 0']);
  assert.deepEqual(depositorsOf({}, 'VLT-001'), []);
});

test('AC20 AC27 EX13: VLT-002 Depositors', () => {
  const html = dep({ id: 'VLT-002' });
  assert.deepEqual(stats(html), ['Depositors: 42', 'On hold: 0']);
  assert.deepEqual(rows(html), [['INV-0150 · Investor E', '—', '402.00', '40,000.00', '40,310.00', '+310.00', '2026-09-20', 'Deposit 40,000 · 09-20']]);
});

test('AC24 AC36 AC53: 검색 칸 dq, 이름, placeholder, 처음 값, maxlength 500. Hold 이름', () => {
  const html = dep();
  assert.match(html, /<label for="dq">Investor ID \/ Name<\/label><input type="text" id="dq" value="" data-on="vault-dq" placeholder="Search investor" maxlength="500">/);
  assert.match(html, /<label for="dh">Hold<\/label>/);
  assert.match(html, /data-filters/);
  assert.match(html, /data-results/);
});

test('AC24 AC50: 결과 영역 함수는 제목과 표만 돌려준다', () => {
  const r = vaultResultsHtml(input({ tab: 'Depositors', filter: f({ q: 'investor c' }) }));
  assert.deepEqual(h2s(r), ['Depositors · 1']);
  assert.doesNotMatch(r, /id="dq"/);
  assert.equal(vaultResultsHtml(input({ tab: 'Overview' })), '');
  assert.equal(vaultResultsHtml(input({ id: 'VLT-999', tab: 'Depositors' })), '');
});

test('AC28: 예치자 행에는 동작과 클릭 표시가 없다', () => {
  const r = depositorsResultsHtml(V1dep(clone()), defaultDepositorFilter());
  assert.doesNotMatch(r, /data-action|class="click"|<a /);
});

test('AC27 AC37 EX22: 손실은 "-300.00" bad 색', () => {
  const d = clone();
  const c = V1dep(d)[2];
  if (!c) throw new Error('INV-0233 없음');
  c.cur = 9700;
  const html = dep({}, d);
  assert.equal(rows(html)[2]?.[5], '-300.00');
  assert.match(html, /<td class="t-bad">-300.00<\/td>/);
  assert.deepEqual(rows(html)[0]?.[5], '+3,912.30');
});

test('AC37: Investor 칸 굵게, 양수는 t-ok', () => {
  const html = dep();
  assert.match(html, /<td class="b">INV-0176 · Investor A<\/td>/);
  assert.match(html, /<td class="t-ok">\+3,912.30<\/td>/);
});

test('AC27 AC55 EX35 EX38 EX40: 정확한 십진 차와 0 처리', () => {
  assert.deepEqual(accruedYield(9999.996, 10000), { text: '0.00', tone: 'neu' });
  assert.deepEqual(accruedYield(10000, 10000), { text: '0.00', tone: 'neu' });
  assert.deepEqual(accruedYield(10000.004, 10000), { text: '0.00', tone: 'neu' });
  assert.deepEqual(accruedYield(9999.995, 10000), { text: '-0.01', tone: 'bad' });
  assert.deepEqual(accruedYield(10000.005, 10000), { text: '+0.01', tone: 'ok' });
  assert.deepEqual(accruedYield(173912.3, 170000), { text: '+3,912.30', tone: 'ok' });
  const d = clone();
  const c = V1dep(d)[2];
  if (!c) throw new Error('INV-0233 없음');
  c.cur = 9999.996;
  assert.match(dep({}, d), /<td class="t-neu">0.00<\/td>/);
});

// ---- not found ----

test('AC46 EX29: 볼트가 없으면 not found 안내와 ← Vaults', () => {
  const html = vaultHtml(input({ id: 'VLT-999' }));
  assert.equal(text(html), 'Vault VLT-999 not found← Vaults');
  assert.match(html, /data-nav="earn"/);
});

// ---- 이스케이프 ----

test('AC40: 볼트 이름·Curator, 요청 summary, 예치자, 게이트 이름, 검색어의 특수 문자', () => {
  const d = clone();
  const bad = '<b>"&x';
  const vaults: VaultDetail[] = d.vaults.map((v) => (v.id === 'VLT-001' ? { ...v, name: bad, curator: bad } : v));
  const gates = [{ addr: DEF_VG, name: bad }];
  const deps = { 'VLT-001': [{ ...V1dep(d)[0]!, inv: bad, name: bad }] };
  const o = input({ vaults, gates, requests: [pendingReq('VLT-001', 'R', bad)], depositors: deps }, d);
  for (const html of [vaultHtml(o), vaultHtml({ ...o, tab: 'Depositors', filter: f({ q: bad }) })]) {
    assert.doesNotMatch(html, /<b>/);
  }
  const ov = vaultHtml(o);
  assert.equal(h1(ov), bad);
  assert.match(banner(ov) ?? '', /<b>"&x/);
  assert.match(ov, /&lt;b&gt;&quot;&amp;x \(?/);
  const dp = vaultHtml({ ...o, tab: 'Depositors', filter: f({ q: bad }) });
  assert.match(dp, /value="&lt;b&gt;&quot;&amp;x"/);
  assert.equal(rows(dp)[0]?.[0], `${bad} · ${bad}`);
  assert.match(vaultEditBody({ name: bad, min: 1 }), /value="&lt;b&gt;&quot;&amp;x"/);
});

// ---- Edit vault ----

test('AC29 AC48: 모달 본문 en, em(text, decimal), 필수 표시, 안내, 버튼', () => {
  const body = vaultEditBody({ name: 'Hanwha Earn Vault', min: 10000 });
  assert.match(body, /<label for="en">Display Name <span class="req">\*<\/span><\/label><input type="text" id="en" value="Hanwha Earn Vault" maxlength="500"/);
  assert.match(body, /<label for="em">Min Deposit \(USDC\) <span class="req">\*<\/span><\/label><input type="text" id="em" inputmode="decimal" value="10000"/);
  assert.match(body, /<div class="h">New value applies to new deposits after approval<\/div>/);
  assert.match(body, /data-modal="cancel">Cancel<\/button>/);
  assert.match(body, /data-action="vault-edit-submit">Submit for approval<\/button>/);
  assert.equal(VAULT_TEXT.editTitle, 'Edit vault');
});

test('AC31 EX25 EX31 EX42: Min Deposit 검사', () => {
  for (const s of ['', ' ', '0', '0.0', '-5', '+5', '2e4', '020000', '1.1234567', '00', '0.000000', '1.', '.5', 'abc', '1,000', '0x10', 'Infinity']) assert.equal(parseMinDeposit(s), null, JSON.stringify(s));
  assert.deepEqual(parseMinDeposit(' 0.5 '), { value: 0.5, text: '0.5' });
  assert.deepEqual(parseMinDeposit('20000'), { value: 20000, text: '20,000' });
  assert.deepEqual(parseMinDeposit('20000.123456'), { value: 20000.123456, text: '20,000.123456' });
  assert.deepEqual(parseMinDeposit('20000.50'), { value: 20000.5, text: '20,000.50' });
  assert.deepEqual(parseMinDeposit('20000.0'), { value: 20000, text: '20,000.0' });
  assert.deepEqual(parseMinDeposit('1000000000'), { value: 1000000000, text: '1,000,000,000' });
  assert.deepEqual(parseMinDeposit('0.000001'), { value: 0.000001, text: '0.000001' });
  assert.deepEqual(parseMinDeposit('123456789012345'), { value: 123456789012345, text: '123,456,789,012,345' });
});

test('AC48: Display Name 정리', () => {
  assert.equal(normalizeName('  Hanwha Earn Vault Prime  '), 'Hanwha Earn Vault Prime');
  assert.equal(normalizeName('a\nb\r\nc\rd'), 'a b c d');
  assert.equal(normalizeName('a  b'), 'a  b');
  assert.equal(normalizeName('   '), '');
  assert.equal(normalizeName('\n'), '');
});

const NOW = Date.parse('2026-12-16T00:12:34Z');

function app(role: AppState['role'] = 'ops'): AppState {
  return { ...createState(), role };
}

test('AC32 AC54 EX14: 역할 ops, seq 13, 이름과 20000 제출', () => {
  const s = app('ops');
  const before = s.data.requests.length;
  const r = submitVaultEdit(s, 'VLT-001', 'Hanwha Earn Vault Prime', '20000', NOW);
  assert.deepEqual(r, { kind: 'created', id: 'REQ-L-0013', type: 'vault_change', target: 'VLT-001', summary: 'Hanwha Earn Vault · name Hanwha Earn Vault Prime · min 20,000' });
  assert.equal(s.data.requests.length, before + 1);
  assert.deepEqual(s.data.requests[0], {
    id: 'REQ-L-0013',
    type: 'vault_change',
    target: 'VLT-001',
    summary: 'Hanwha Earn Vault · name Hanwha Earn Vault Prime · min 20,000',
    payload: { id: 'VLT-001', name: 'Hanwha Earn Vault Prime', min: 20000 },
    by: 'ops',
    at: auditTime(s.data.today, NOW),
    status: 'In Review',
  });
  assert.equal(s.data.seq.req, 14);
  // 볼트 값은 바꾸지 않는다(승인 전).
  assert.equal(s.data.vaults[0]?.name, 'Hanwha Earn Vault');
});

test('AC33 EX15: 만든 뒤 다시 그린 화면은 배너와 잠금', () => {
  const s = app('ops');
  submitVaultEdit(s, 'VLT-001', 'Hanwha Earn Vault Prime', '20000', NOW);
  const html = vaultHtml({ ...input(), vaults: s.data.vaults, requests: s.data.requests });
  assert.equal(banner(html), 'Pending REQ-L-0013 · Hanwha Earn Vault · name Hanwha Earn Vault Prime · min 20,000 — edits locked until it is resolved');
  assert.deepEqual(actButtons(html).map((b) => b.disabled), [false, true, true, true]);
});

test('AC31 AC32 AC41 AC48 EX26: appr, 앞뒤 공백 이름과 소수 6자리', () => {
  const s = app('appr');
  const r = submitVaultEdit(s, 'VLT-001', '  Hanwha Earn Vault Prime  ', '20000.123456', NOW);
  assert.equal(r.kind, 'created');
  const q = s.data.requests[0];
  assert.equal(q?.id, 'REQ-L-0013');
  assert.equal(q?.summary, 'Hanwha Earn Vault · name Hanwha Earn Vault Prime · min 20,000.123456');
  assert.deepEqual(q?.payload, { id: 'VLT-001', name: 'Hanwha Earn Vault Prime', min: 20000.123456 });
  assert.equal(q?.by, 'appr');
});

test('AC41: co 역할도 요청을 만들고 by는 co', () => {
  const s = app('co');
  assert.equal(submitVaultEdit(s, 'VLT-001', 'X', '1', NOW).kind, 'created');
  assert.equal(s.data.requests[0]?.by, 'co');
});

test('AC48 EX27: 다른 볼트와 같은 이름, 현재 값과 같은 값도 통과', () => {
  const s = app('ops');
  assert.equal(submitVaultEdit(s, 'VLT-001', 'Hanwha Earn Vault II', '10000', NOW).kind, 'created');
  assert.equal((s.data.requests as ApprovalRequest[])[0]?.payload['name'], 'Hanwha Earn Vault II');
  const s2 = app('ops');
  assert.equal(submitVaultEdit(s2, 'VLT-001', 'Hanwha Earn Vault', '10000', NOW).kind, 'created');
  // globals.minLend(10000)보다 작아도 통과
  const s3 = app('ops');
  assert.equal(submitVaultEdit(s3, 'VLT-001', 'X', '1', NOW).kind, 'created');
});

test('AC32 EX32 EX37 EX39: summary의 min 자릿수', () => {
  const cases: Array<[string, string, number]> = [
    [' 0.5 ', '0.5', 0.5],
    ['1000000000', '1,000,000,000', 1000000000],
    ['20000.50', '20,000.50', 20000.5],
    ['20000.0', '20,000.0', 20000],
  ];
  for (const [m, t, v] of cases) {
    const s = app('ops');
    submitVaultEdit(s, 'VLT-001', 'Vault X', m, NOW);
    assert.equal(s.data.requests[0]?.summary, `Hanwha Earn Vault · name Vault X · min ${t}`, m);
    assert.deepEqual(s.data.requests[0]?.payload, { id: 'VLT-001', name: 'Vault X', min: v });
  }
});

test('AC32: summary의 앞 이름은 제출 시점의 현재 name', () => {
  const s = app('ops');
  const v = s.data.vaults[0];
  if (!v) throw new Error('VLT-001 없음');
  v.name = 'Renamed';
  submitVaultEdit(s, 'VLT-001', 'Vault X', '5', NOW);
  assert.equal(s.data.requests[0]?.summary, 'Renamed · name Vault X · min 5');
});

test('AC31 AC57 EX24 EX25 EX31 EX42: 검사 순서와 처음 걸린 칸, 요청 없음', () => {
  const cases: Array<[string, string, 'en' | 'em']> = [
    ['   ', '0', 'en'],
    ['', '0', 'en'],
    ['', '20000', 'en'],
    ['Vault X', '0', 'em'],
    ['Vault X', '2e4', 'em'],
    ['Vault X', '1.1234567', 'em'],
    ['Vault X', '+5', 'em'],
    ['Vault X', '0.0', 'em'],
    ['Vault X', '020000', 'em'],
    ['Vault X', '', 'em'],
    ['Vault X', '-1', 'em'],
  ];
  for (const [n, m, field] of cases) {
    const s = app('ops');
    const before = JSON.stringify(s.data.requests);
    assert.deepEqual(submitVaultEdit(s, 'VLT-001', n, m, NOW), { kind: 'invalid', field }, `${n}/${m}`);
    assert.equal(JSON.stringify(s.data.requests), before);
    assert.equal(s.data.seq.req, 13);
  }
  assert.equal(VAULT_TEXT.required, 'Fill the required fields');
  assert.equal(VAULT_TEXT.amount, 'Enter a positive amount');
});

test('AC42 EX28 EX33 EX41: 같은 볼트 In Review 요청이 생겼거나 볼트가 없으면 stale(입력 검사보다 먼저)', () => {
  const pend: ApprovalRequest = { id: 'REQ-X', type: 'toggle_on', target: 'VLT-001', summary: 's', payload: {}, by: 'ops', at: '', status: 'In Review' };
  for (const name of ['Vault X', '']) {
    const s = app('ops');
    (s.data.requests as ApprovalRequest[]).unshift(pend);
    const before = s.data.requests.length;
    assert.deepEqual(submitVaultEdit(s, 'VLT-001', name, '20000', NOW), { kind: 'stale' });
    assert.equal(s.data.requests.length, before);
    assert.equal(s.data.seq.req, 13);
  }
  const s = app('ops');
  s.data.vaults = s.data.vaults.filter((v) => v.id !== 'VLT-001');
  assert.deepEqual(submitVaultEdit(s, 'VLT-001', 'Vault X', '0', NOW), { kind: 'stale' });
  assert.equal(s.data.seq.req, 13);
  // 다른 볼트 대상 요청은 막지 않는다.
  const s2 = app('ops');
  (s2.data.requests as ApprovalRequest[]).unshift({ ...pend, target: 'VLT-002' });
  assert.equal(submitVaultEdit(s2, 'VLT-001', 'Vault X', '1', NOW).kind, 'created');
  assert.equal(VAULT_TEXT.stale, 'Changed by another action. Try again.');
});

test('AC54: 요청 생성 함수는 vault_change가 아닌 type에도 같은 규칙, id를 돌려준다', () => {
  const data = { requests: [] as ApprovalRequest[], seq: { req: 7 }, today: '2026-11-17T08:00:00.000Z' };
  const id = createRequest({ data, role: 'appr' }, { type: 'mkt_register', target: 'MKT-1', summary: 'sum', payload: { id: 'MKT-1' } }, NOW);
  assert.equal(id, 'REQ-L-0007');
  assert.equal(data.seq.req, 8);
  const id2 = createRequest({ data, role: 'ops' }, { type: 'toggle_on', target: 'T', summary: 's2', payload: {} }, NOW);
  assert.equal(id2, 'REQ-L-0008');
  assert.deepEqual(
    data.requests.map((r) => r.id),
    ['REQ-L-0008', 'REQ-L-0007'],
  );
  assert.deepEqual(data.requests[1], { id: 'REQ-L-0007', type: 'mkt_register', target: 'MKT-1', summary: 'sum', payload: { id: 'MKT-1' }, by: 'appr', at: auditTime(data.today, NOW), status: 'In Review' });
  assert.equal(data.requests[1]?.at, '11-17 08:12');
  assert.equal(requestId(13), 'REQ-L-0013');
  assert.equal(requestId(12345), 'REQ-L-12345');
});

test('AC56: 감사 기록 동작 글자와 토스트 글자', () => {
  assert.equal(requestCreatedAction('vault_change'), 'Request created · Vault change');
  assert.equal(requestCreatedToast('REQ-L-0013'), 'REQ-L-0013 created — waiting in Approvals › Lending');
});

test('AC43: ui 값이 없거나 모양이 다르면 처음 필터', () => {
  assert.deepEqual(depositorFilterFromUi(undefined), { q: '', hold: 'All' });
  assert.deepEqual(depositorFilterFromUi({ q: 'a', hold: 'Hold only' }), { q: 'a', hold: 'Hold only' });
  assert.deepEqual(depositorFilterFromUi({ q: 1, hold: 'X' }), { q: '', hold: 'All' });
});

test('AC34 EX16: 승인 반영 뒤 값으로 그리고 배너 없이 모두 활성', () => {
  const d = clone();
  const vaults: VaultDetail[] = d.vaults.map((v) => (v.id === 'VLT-001' ? { ...v, name: 'Hanwha Earn Vault Prime', min: 20000 } : v));
  const requests: VaultRequest[] = [{ id: 'REQ-L-0013', target: 'VLT-001', summary: 'Hanwha Earn Vault · name Hanwha Earn Vault Prime · min 20,000', status: 'Approved' }, ...d.requests];
  const html = vaultHtml(input({ vaults, requests }, d));
  assert.equal(h1(html), 'Hanwha Earn Vault Prime');
  assert.equal(sub(html), 'VLT-001 · Curator Steakhouse · 0x7a3f…6a90 · Min deposit 20,000 USDC');
  assert.equal(banner(html), null);
  assert.deepEqual(actButtons(html).map((b) => [b.label, b.disabled]), [
    ['Export CSV', false],
    ['Edit', false],
    ['Exposed OFF', false],
    ['Close to new deposits', false],
  ]);
});

test('AC29: 미리 채우는 min은 현재 min 값', () => {
  assert.equal(plainNumber(10000), '10000');
  assert.equal(plainNumber(20000.5), '20000.5');
});
