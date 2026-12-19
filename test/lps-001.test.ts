// LPS-001 Liquidity Providers › LP List 단위 테스트. 요약, 표 행, 해제 대기, Revoke 모달 본문, 요청 생성을 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { AppState, RoleKey } from '../web/lib/state.ts';
import { createState } from '../web/lib/state.ts';
import type { LpsData } from '../web/lib/lps.ts';
import {
  LPS_TEXT,
  canRevoke,
  isBlankReason,
  isOpenOffer,
  lendingMText,
  lendingText,
  lpKey,
  lpStat,
  lpsSummary,
  revokeBanner,
  revokePending,
  revokeSummary,
  revokeTitle,
  submitRevoke,
  toMicro,
} from '../web/lib/lps.ts';
import { LPS_COLUMNS, LPS_IDS, lpsHtml, revokeBody } from '../web/views/lps.ts';

const NOW = Date.parse('2026-12-18T00:12:34Z');

function st(role: RoleKey = 'ops'): AppState {
  const s = createState();
  s.role = role;
  return s;
}
const textOf = (html: string): string => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
/** 표 몸통의 행 HTML 목록. */
function rows(html: string): string[] {
  const body = /<tbody>([\s\S]*)<\/tbody>/.exec(html)?.[1] ?? '';
  return body.split('</tr>').filter((x) => x.includes('<tr')).map((x) => `${x}</tr>`);
}
/** 행의 칸 HTML 목록. */
function cells(row: string): string[] {
  return Array.from(row.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)).map((m) => m[0]);
}
const cellText = (row: string): string[] => cells(row).map(textOf);
function rowOf(html: string, inv: string): string {
  const r = rows(html).find((x) => x.includes(`${inv} · `));
  if (!r) throw new Error(`행 ${inv} 없음`);
  return r;
}
const statVals = (html: string): string[] => Array.from(html.matchAll(/<div class="v">([^<]*)<\/div>/g)).map((m) => m[1] ?? '');
const page = (s: AppState): string => lpsHtml(s.data);

// ---- 머리 ----

test('AC1: H1, 설명, [Export CSV], [+ Register LP](주 버튼)가 이 순서로 화면 머리 부품 안에 있다', () => {
  const h = page(st());
  const head = /<header class="page-head">[\s\S]*?<\/header>/.exec(h)?.[0] ?? '';
  assert.match(head, /<h1[^>]*>Liquidity Providers<\/h1>/);
  assert.match(head, /<div class="sub">Approved LP institutions that lend through the LP Console<\/div>/);
  const csv = head.indexOf('>Export CSV</button>');
  const reg = head.indexOf('>+ Register LP</button>');
  assert.ok(csv > 0 && reg > csv);
  assert.match(head, /<button type="button" class="btn p" id="lps-register"[^>]*>\+ Register LP<\/button>/);
  assert.match(head, /<button type="button" class="btn" id="lps-csv"[^>]*>Export CSV<\/button>/);
  assert.ok(!/id="lps-register"[^>]*disabled/.test(head), 'AC28: 비활성이 아니다');
});

// ---- 요약 ----

test('AC2 AC3 AC4 EX1: 초기 데이터 요약은 "2" / "2" / "USDC 4.00M"', () => {
  const s = st();
  assert.deepEqual(statVals(page(s)), ['2', '2', 'USDC 4.00M']);
  assert.match(page(s), /<div class="l">Approved LPs<\/div>[\s\S]*<div class="l">Open offers<\/div>[\s\S]*<div class="l">Lending \(active\)<\/div>/);
  const sum = lpsSummary(s.data);
  assert.equal(sum.lentMicro, 4_000_000_000_000n);
});

test('AC2: 검토 중 해제 요청이 있어도 st가 Approved면 Approved LPs에 센다', () => {
  const s = st();
  submitRevoke(s, 'INV-L001', 'x', NOW);
  assert.equal(lpsSummary(s.data).approved, 2);
});

test('AC3 EX16: lpList에 없는 lp 값의 공급 행은 세지 않는다', () => {
  const s = st();
  s.data.lpList.splice(0);
  assert.deepEqual(statVals(page(s)), ['0', '0', 'USDC 0.00M']);
});

test('AC3: 상태 무관 모든 lpList 항목의 열린 오퍼를 더한다(Revoked B의 Open 1건 포함)', () => {
  const s = st();
  assert.equal(lpsSummary(s.data).open, 2);
  s.data.lpList.splice(2, 1); // INV-L002 제거
  assert.equal(lpsSummary(s.data).open, 1);
});

test('AC4 AC11 EX15: 대여 잔액 4,005,000 → "USDC 4.01M"(정확히 절반은 0에서 먼 쪽), 행 Lending "2,005,000"', () => {
  const s = st();
  const row = s.data.lps['MKT-1209'].find((r) => r.lp === 'INV-L003 · Institution C' && r.order === null);
  assert.ok(row);
  row.sup = 705000;
  const h = page(s);
  assert.equal(statVals(h)[2], 'USDC 4.01M');
  assert.equal(cellText(rowOf(h, 'INV-L003'))[6], '2,005,000');
});

test('AC4 AC11: 합산은 최소 단위 정수로 한다(0.1 + 0.2 같은 부동소수 오차가 없다)', () => {
  assert.equal(toMicro(0.1) + toMicro(0.2), toMicro(0.3));
  assert.equal(toMicro(1500000), 1_500_000_000_000n);
  assert.equal(toMicro(0.000001), 1n);
  assert.equal(lendingText(1_500_000n), '2'); // 1.5 USDC → 2
  assert.equal(lendingText(1_499_999n), '1');
  assert.equal(lendingMText(4_004_999_999_999n), 'USDC 4.00M');
  assert.equal(lendingMText(4_005_000_000_000n), 'USDC 4.01M');
  assert.equal(lendingMText(1_234_567_890_000_000n), 'USDC 1,234.57M');
});

test('AC4 AC11: Matured 행은 recv가 아니라 sup을 더하고, st null · Repaid는 빼며, Active · Matured만 더한다', () => {
  const s = st();
  const a = lpStat(s.data.lps, { inv: 'INV-L001', name: 'Institution A' });
  assert.equal(a.lentMicro, 2_000_000_000_000n);
  const c = lpStat(s.data.lps, { inv: 'INV-L003', name: 'Institution C' });
  assert.equal(c.lentMicro, 2_000_000_000_000n);
  const none = lpStat(s.data.lps, { inv: 'INV-X', name: 'Nobody' });
  assert.deepEqual(none, { open: 0, lentMicro: 0n });
});

test('AC3 용어: 열린 오퍼는 Open과 Partially Filled만', () => {
  assert.equal(isOpenOffer(null), false);
  for (const x of ['Open', 'Partially Filled']) assert.equal(isOpenOffer({ st: x }), true, x);
  for (const x of ['Filled', 'Cancelled', 'Expired', 'open']) assert.equal(isOpenOffer({ st: x }), false, x);
});

// ---- 표 ----

test('AC5 AC6 AC7 EX2: 카드 제목 "LPs · 3", 열 9개 순서, lpList 순서의 행, .table-wrap 안의 표', () => {
  const h = page(st());
  assert.match(h, /<h2>LPs · 3<\/h2>/);
  const ths = Array.from(h.matchAll(/<th>([^<]*)<\/th>/g)).map((m) => m[1]);
  assert.deepEqual(ths, ['LP', 'Shown to borrowers as', 'KYB', 'Wallet', 'Enter Gate', 'Open offers', 'Lending', 'Status', '']);
  assert.deepEqual(LPS_COLUMNS, ths);
  assert.deepEqual(rows(h).map((r) => /INV-L\d+/.exec(r)?.[0]), ['INV-L001', 'INV-L003', 'INV-L002']);
  assert.match(h, /<div class="table-wrap"><table>/);
});

test('AC8~AC14 EX3: INV-L001 행', () => {
  const r = rowOf(page(st()), 'INV-L001');
  assert.deepEqual(cellText(r), ['INV-L001 · Institution A', 'Institution A', '2026-09-12', '0x5c3d…71a0', 'Member', '1', '2,000,000', 'Approved', 'Revoke']);
  const c = cells(r);
  assert.match(c[0] ?? '', /<td class="[^"]*\bb\b/);
  assert.match(c[3] ?? '', /<td class="[^"]*\bmono\b/);
  assert.match(c[4] ?? '', /badge ok">Member/);
  assert.match(c[7] ?? '', /badge ok">Approved/);
  assert.match(c[8] ?? '', /<button type="button" class="btn sm" data-action="lps-revoke" data-value="INV-L001">Revoke<\/button>/);
});

test('AC8~AC14 EX4: INV-L003 행', () => {
  const r = rowOf(page(st()), 'INV-L003');
  assert.deepEqual(cellText(r), ['INV-L003 · Institution C', 'Institution C', '2026-10-02', '0x0e9d…54ab', 'Member', '0', '2,000,000', 'Approved', 'Revoke']);
});

test('AC9 AC10 AC13 AC14 EX5: INV-L002(Revoked) 행', () => {
  const r = rowOf(page(st()), 'INV-L002');
  assert.deepEqual(cellText(r), ['INV-L002 · Institution B', 'Not shown', '2026-09-30', '0x51c0…aa39', 'Removed', '1', '0', 'Revoked', '']);
  const c = cells(r);
  assert.match(c[1] ?? '', /<span class="muted">Not shown<\/span>/);
  assert.match(c[4] ?? '', /badge neu">Removed/);
  assert.match(c[7] ?? '', /badge neu">Revoked/);
  assert.ok(!/<button/.test(c[8] ?? ''));
});

test('AC10: enter 명단은 읽지 않는다(바꿔도 Enter Gate 칸이 같다)', () => {
  const s = st();
  const before = page(s);
  for (const e of s.data.enter) e.st = 'Add failed';
  assert.equal(page(s), before);
});

test('AC12 EX6: 다른 유형 · Approved · Rejected · 다른 inv 요청은 해제 대기가 아니다', () => {
  const reqs = [
    { type: 'settings', payload: { inv: 'INV-L001' }, status: 'In Review' },
    { type: 'lp_revoke', payload: { inv: 'INV-L001' }, status: 'Approved' },
    { type: 'lp_revoke', payload: { inv: 'INV-L001' }, status: 'Rejected' },
    { type: 'lp_revoke', payload: { inv: 'INV-L003' }, status: 'In Review' },
  ];
  assert.equal(revokePending(reqs, 'INV-L001'), false);
  assert.equal(revokePending(reqs, 'INV-L003'), true);
  const s = st();
  for (const x of s.data.lpList) assert.equal(revokePending(s.data.requests, x.inv), false);
});

test('AC13 AC14 AC23 EX11: 해제 대기면 "Revoke pending"(warn), 조작 열 비어 있음, 다른 칸과 요약은 그대로', () => {
  const s = st();
  const before = page(s);
  const r = submitRevoke(s, 'INV-L001', 'Regulatory review', NOW);
  assert.equal(r.kind, 'created');
  const after = page(s);
  const row = rowOf(after, 'INV-L001');
  assert.match(cells(row)[7] ?? '', /badge warn">Revoke pending/);
  assert.equal(cellText(row)[8], '');
  assert.deepEqual(cellText(row).slice(0, 7), cellText(rowOf(before, 'INV-L001')).slice(0, 7));
  assert.deepEqual(statVals(after), ['2', '2', 'USDC 4.00M']);
  assert.equal(canRevoke(s.data.lpList[0] ?? { inv: '', st: '' }, s.data.requests), false);
});

test('AC15: 카드 안, 표 아래 흐린 글자 안내 문구', () => {
  const h = page(st());
  const card = /<section class="card lps-card">([\s\S]*)<\/section>/.exec(h)?.[1] ?? '';
  const note = `<p class="muted lps-note">${LPS_TEXT.note.replace('—', '—')}</p>`;
  assert.ok(card.includes(note));
  assert.ok(card.indexOf('</table>') < card.indexOf(note));
  assert.equal(
    LPS_TEXT.note,
    'Revoke stops new offers only — open offers stay until they expire or the LP cancels, and the LP can still see its lending and claim. Register and revoke need Compliance Officer approval. LP Console login accounts are issued in the existing Admin account management.',
  );
});

test('AC25 EX12: 승인 반영 뒤(INV-L001 Revoked) 행과 요약', () => {
  const s = st();
  submitRevoke(s, 'INV-L001', 'Regulatory review', NOW);
  const req = s.data.requests[0];
  assert.ok(req);
  req.status = 'Approved';
  const lp = s.data.lpList[0];
  assert.ok(lp);
  lp.st = 'Revoked';
  const h = page(s);
  assert.deepEqual(cellText(rowOf(h, 'INV-L001')).slice(1), ['Not shown', '2026-09-12', '0x5c3d…71a0', 'Removed', '1', '2,000,000', 'Revoked', '']);
  assert.deepEqual(statVals(h), ['1', '2', 'USDC 4.00M']);
});

test('AC26 EX13: 반려 반영 뒤 Approved 배지와 [Revoke]가 다시 보인다', () => {
  const s = st();
  submitRevoke(s, 'INV-L001', 'Regulatory review', NOW);
  const req = s.data.requests[0];
  assert.ok(req);
  req.status = 'Rejected';
  const c = cellText(rowOf(page(s), 'INV-L001'));
  assert.equal(c[7], 'Approved');
  assert.equal(c[8], 'Revoke');
});

test('AC29 EX14: 데이터 값의 HTML 특수 문자는 글자 그대로', () => {
  const s = st();
  const lp = s.data.lpList[0];
  assert.ok(lp);
  lp.show = '<b>A</b>';
  lp.wallet = `0x"'&<>`;
  const h = page(s);
  assert.ok(!h.includes('<b>A</b>'));
  assert.ok(h.includes('&lt;b&gt;A&lt;/b&gt;'));
  assert.ok(h.includes('0x&quot;&#39;&amp;&lt;&gt;'));
  assert.equal(textOf(revokeBody({ open: 0, lentMicro: 0n })).includes('<'), false);
});

test('AC30 EX16: lpList 빈 배열이면 "No results", "LPs · 0"', () => {
  const s = st();
  s.data.lpList.splice(0);
  const h = page(s);
  assert.match(h, /<td colspan="9" class="empty">No results<\/td>/);
  assert.match(h, /<h2>LPs · 0<\/h2>/);
});

test('AC31: 항목이 많아도 한 표에 모두 그리고 제목 건수는 행 수와 같다. 페이지 나눔 · 정렬 · 검색 컨트롤이 없다', () => {
  const s = st();
  const base = s.data.lpList[0];
  assert.ok(base);
  for (let i = 0; i < 250; i++) s.data.lpList.push({ ...base, inv: `INV-Z${i}`, name: `Z${i}` });
  const h = page(s);
  assert.equal(rows(h).length, 253);
  assert.match(h, /<h2>LPs · 253<\/h2>/);
  assert.ok(!/<input|<select|data-filters|data-tab/.test(h));
});

test('AC40: LP, Shown, KYB, Wallet 칸은 말줄임 .clip과 전체 값 title(특수 문자도 글자 그대로)', () => {
  const s = st();
  const lp = s.data.lpList[0];
  assert.ok(lp);
  lp.name = 'N'.repeat(300) + '<&>';
  const c = cells(rowOf(page(s), 'INV-L001'));
  assert.ok((c[0] ?? '').includes(`title="INV-L001 · ${'N'.repeat(300)}&lt;&amp;&gt;"`));
  for (const i of [0, 1, 2, 3]) assert.match(c[i] ?? '', /title="[^"]+"><span class="clip">/, String(i));
  assert.match(c[2] ?? '', /title="2026-09-12"/);
  assert.match(c[3] ?? '', /title="0x5c3d…71a0"/);
});

// ---- Revoke 모달 ----

test('AC16 AC17 EX7: INV-L001 제목과 배너', () => {
  const s = st();
  const x = s.data.lpList[0];
  assert.ok(x);
  assert.equal(revokeTitle(x.name), 'Revoke LP · Institution A');
  const b = revokeBanner(lpStat(s.data.lps, x));
  assert.equal(
    b,
    'On approval: LP Console blocks new offers, the name is no longer shown to borrowers and the wallet leaves the Enter Gate. 1 open offer(s) stay until expiry or cancel — fills revert once the wallet leaves the gate. Lending (2,000,000 USDC) and claims are unaffected.',
  );
  assert.ok(revokeBody(lpStat(s.data.lps, x)).includes(`<div class="banner warn lps-banner">${b}</div>`));
});

test('AC16 AC17 EX8: INV-L003 제목과 배너', () => {
  const s = st();
  const x = s.data.lpList[1];
  assert.ok(x);
  assert.equal(revokeTitle(x.name), 'Revoke LP · Institution C');
  const b = revokeBanner(lpStat(s.data.lps, x));
  assert.ok(b.includes('0 open offer(s) stay until expiry or cancel'));
  assert.ok(b.includes('Lending (2,000,000 USDC) and claims are unaffected.'));
});

test('AC18: 필수 표시 Reason 여러 줄 칸 lr2(maxlength 500)와 [Cancel], [Submit for approval](주 버튼)', () => {
  const h = revokeBody({ open: 1, lentMicro: 0n });
  assert.match(h, /<label for="lr2">Reason <span class="req">\*<\/span><\/label><textarea id="lr2"[^>]*maxlength="500"/);
  assert.match(h, /<div class="mf"><button type="button" class="btn" data-modal="cancel">Cancel<\/button><button type="button" class="btn p" id="lr2-submit" data-action="lps-revoke-submit">Submit for approval<\/button><\/div>/);
  assert.equal(LPS_IDS.reason, 'lr2');
  assert.ok(h.indexOf('lr2"') < h.indexOf('Cancel'));
});

// ---- 요청 생성 ----

test('AC19 EX9: 빈 사유 · 공백만이면 invalid, 요청 · 감사 기록 · seq.req 그대로', () => {
  for (const raw of ['', '   ', '\n\t ']) {
    const s = st();
    assert.deepEqual(submitRevoke(s, 'INV-L001', raw, NOW), { kind: 'invalid' });
    assert.equal(s.data.requests.length, 1);
    assert.equal(s.data.audit.length, 0);
    assert.equal(s.data.seq.req, 13);
  }
  assert.equal(isBlankReason(' a '), false);
});

test('AC20 AC21 AC22 EX10: 요청 REQ-L-0013과 감사 기록', () => {
  const s = st();
  const r = submitRevoke(s, 'INV-L001', 'Regulatory review', NOW);
  assert.deepEqual(r, { kind: 'created', id: 'REQ-L-0013' });
  assert.equal(s.data.seq.req, 14);
  assert.equal(s.data.requests.length, 2);
  const q = s.data.requests[0];
  assert.deepEqual(q, {
    id: 'REQ-L-0013',
    type: 'lp_revoke',
    target: 'INV-L001 · Institution A',
    summary: 'Revoke LP · Regulatory review',
    payload: { inv: 'INV-L001' },
    by: 'ops',
    at: '11-17 08:12',
    status: 'In Review',
  });
  assert.equal(s.data.audit.length, 1);
  const a = s.data.audit[0];
  assert.deepEqual(a && [a.action, a.target, a.reason, a.at], ['Request created · LP revoke', 'INV-L001 · Institution A', 'Revoke LP · Regulatory review', '11-17 08:12']);
});

test('AC20 EX17: 줄바꿈 하나마다 공백 하나, 그 밖은 앞뒤 공백 포함 입력 그대로', () => {
  assert.equal(revokeSummary('Line1\nLine2'), 'Revoke LP · Line1 Line2');
  assert.equal(revokeSummary('a\n\nb'), 'Revoke LP · a  b');
  assert.equal(revokeSummary('a\r\nb'), 'Revoke LP · a b');
  assert.equal(revokeSummary('  x  '), 'Revoke LP ·   x  ');
  const s = st();
  submitRevoke(s, 'INV-L001', 'Line1\nLine2', NOW);
  assert.equal(s.data.requests[0]?.summary, 'Revoke LP · Line1 Line2');
});

test('AC20: target과 payload는 제출 순간의 lpList 값', () => {
  const s = st();
  const lp = s.data.lpList[0];
  assert.ok(lp);
  lp.name = 'Renamed A';
  submitRevoke(s, 'INV-L001', 'x', NOW);
  assert.equal(s.data.requests[0]?.target, 'INV-L001 · Renamed A');
  assert.deepEqual(s.data.requests[0]?.payload, { inv: 'INV-L001' });
});

test('AC29: 사유의 HTML 특수 문자는 summary에 입력 그대로 저장한다', () => {
  const s = st();
  submitRevoke(s, 'INV-L001', `<b>"x"&'</b>`, NOW);
  assert.equal(s.data.requests[0]?.summary, `Revoke LP · <b>"x"&'</b>`);
});

test('AC32 EX18: 500자 사유면 summary는 512자', () => {
  const s = st();
  submitRevoke(s, 'INV-L001', 'a'.repeat(500), NOW);
  const sum = s.data.requests[0]?.summary ?? '';
  assert.equal(sum, `Revoke LP · ${'a'.repeat(500)}`);
  assert.equal(sum.length, 512);
});

test('AC33 EX19: 대상이 Revoked이거나 lpList에서 사라졌으면 stale(빈 사유여도 stale이 먼저)', () => {
  for (const raw of ['Regulatory review', '', '  ']) {
    const s = st();
    const lp = s.data.lpList[0];
    assert.ok(lp);
    lp.st = 'Revoked';
    assert.deepEqual(submitRevoke(s, 'INV-L001', raw, NOW), { kind: 'stale' });
    assert.equal(s.data.requests.length, 1);
    assert.equal(s.data.audit.length, 0);
    assert.equal(s.data.seq.req, 13);
    const h = page(s);
    assert.deepEqual(cellText(rowOf(h, 'INV-L001')).slice(1, 9).filter((_, i) => [0, 3, 6, 7].includes(i)), ['Not shown', 'Removed', 'Revoked', '']);
    assert.equal(statVals(h)[0], '1');
  }
  const s = st();
  s.data.lpList.splice(0, 1);
  assert.deepEqual(submitRevoke(s, 'INV-L001', 'x', NOW), { kind: 'stale' });
  assert.equal(s.data.seq.req, 13);
});

test('AC34 EX20: 같은 LP의 검토 중 해제 요청이 이미 있어도 막지 않는다', () => {
  const s = st();
  // 모달을 연 뒤 다른 사용자가 같은 LP의 해제 요청 REQ-L-0013을 올려 seq.req가 14가 된 상태.
  submitRevoke(s, 'INV-L001', 'Other user', NOW);
  assert.equal(s.data.requests[0]?.id, 'REQ-L-0013');
  assert.equal(s.data.seq.req, 14);
  const r = submitRevoke(s, 'INV-L001', 'Regulatory review', NOW);
  assert.deepEqual(r, { kind: 'created', id: 'REQ-L-0014' });
  assert.equal(s.data.requests.length, 3);
  assert.equal(s.data.seq.req, 15);
  assert.equal(s.data.audit.length, 2);
  assert.equal(cellText(rowOf(page(s), 'INV-L001'))[7], 'Revoke pending');
});

test('AC34: 열린 오퍼 수 · 대여액이 바뀌어도 막지 않는다', () => {
  const s = st();
  for (const rowsOf of Object.values(s.data.lps)) for (const r of rowsOf) r.sup = 1;
  assert.equal(submitRevoke(s, 'INV-L001', 'x', NOW).kind, 'created');
});

test('AC36 EX21: ops · appr · co 모두 [Revoke]가 보이고 요청을 낼 수 있으며 by는 역할 키', () => {
  for (const role of ['ops', 'appr', 'co'] as const) {
    const s = st(role);
    assert.match(cells(rowOf(page(s), 'INV-L003'))[8] ?? '', /<button[^>]*data-value="INV-L003"[^>]*>Revoke<\/button>/);
    assert.ok(!/data-value="INV-L003" disabled/.test(page(s)));
    const r = submitRevoke(s, 'INV-L003', 'Regulatory review', NOW);
    assert.deepEqual(r, { kind: 'created', id: 'REQ-L-0013' });
    const q = s.data.requests[0];
    assert.deepEqual(q && [q.target, q.payload, q.by], ['INV-L003 · Institution C', { inv: 'INV-L003' }, role]);
  }
});

test('lpKey: inv · name', () => {
  assert.equal(lpKey({ inv: 'INV-L001', name: 'Institution A' }), 'INV-L001 · Institution A');
});

test('AC4 타입: lpsSummary는 LpsData 모양의 값을 받는다', () => {
  const d: LpsData = { lpList: [], lps: {}, requests: [] };
  assert.deepEqual(lpsSummary(d), { approved: 0, open: 0, lentMicro: 0n });
});
