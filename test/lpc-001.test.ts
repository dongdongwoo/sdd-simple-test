// LPC-001 LP Console › Home 단위 테스트. 자기 행 계산(IF1), 요약 4칸(IF2), Home(IF3), 새 공통 부품(IF5)을 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LPA, SAMPLE } from '../web/data/sample.ts';
import type { LpAccount, LpData, LpRow } from '../web/lib/lp.ts';
import { fmtMicro, lpOpen, lpSummary, lpUnf, myLp, toMicroNum } from '../web/lib/lp.ts';
import { banner, bannerWithAction, stat } from '../web/views/components.ts';
import { LP_HOME_IDS, lpHome } from '../web/views/lp-home.ts';
import { LP_STATS_IDS, lpStats } from '../web/views/lp-stats.ts';

type Data = typeof SAMPLE;
const clone = (): Data => structuredClone(SAMPLE);
const ME = LPA.lp;
const OTHER = 'INV-L003 · Institution C';
const textOf = (html: string): string => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

/** 요약 칸 HTML 목록(라벨, 값 HTML, 값 class, 보조 줄 HTML). */
function stats(html: string): Array<{ l: string; v: string; cls: string; x: string }> {
  const re = /<div class="stat"><div class="l">([^<]*)<\/div><div class="([^"]*)">([^<]*)<\/div><div class="x">([\s\S]*?)<\/div><\/div>/g;
  return [...html.matchAll(re)].map((m) => ({ l: m[1] ?? '', cls: m[2] ?? '', v: m[3] ?? '', x: m[4] ?? '' }));
}
function statOf(html: string, label: string): { v: string; cls: string; x: string; xt: string } {
  const s = stats(html).find((x) => x.l === label);
  assert.ok(s, `칸 ${label}이 없다`);
  return { v: s.v, cls: s.cls, x: s.x, xt: textOf(s.x).replace(/&amp;/g, '&') };
}
function row(o: Partial<LpRow> & { lp: string }): LpRow {
  return { order: null, sup: 0, recv: 0, st: null, ...o };
}
function push(d: Data, mid: string, rows: LpRow[]): void {
  const lps = d.lps as unknown as Record<string, LpRow[]>;
  lps[mid] = [...(lps[mid] ?? []), ...rows];
}
const matured = (recv: number): LpRow => row({ lp: ME, st: 'Matured', recv });
const openOrder = (tot: number, fill = 0): LpRow => row({ lp: ME, order: { st: 'Open', tot, fill } });
function setMaturedRecv(d: Data, recv: number): void {
  for (const rows of Object.values(d.lps)) for (const r of rows) if (r.lp === ME && r.st === 'Matured') r.recv = recv;
}
const BANNER_RE = /Repayment is ready to claim in (\d+) market\(s\)\. It is not paid out automatically\./;

// ---- IF1 자기 행 ----

test('AC1 EX8: 다른 기관 행을 추가, 삭제, 변경해도 4칸과 배너가 바뀌지 않는다', () => {
  const base = lpHome(SAMPLE, LPA);
  const add = clone();
  push(add, 'MKT-1031', [row({ lp: OTHER, st: 'Matured', recv: 999999 })]);
  push(add, 'MKT-1120', [row({ lp: OTHER, order: { st: 'Open', tot: 5, fill: 0 }, st: 'Active', sup: 7 })]);
  assert.equal(lpHome(add, LPA), base);
  assert.equal(statOf(lpHome(add, LPA), 'Claimable').v, '302,450');
  assert.equal(statOf(lpHome(add, LPA), 'Claimable').xt, 'USDC · 1 market(s) · ready to claim');
  const del = clone();
  for (const k of Object.keys(del.lps) as Array<keyof Data['lps']>) {
    (del.lps as unknown as Record<string, LpRow[]>)[k] = (del.lps[k] as LpRow[]).filter((r) => r.lp === ME);
  }
  assert.equal(lpHome(del, LPA), base);
  const chg = clone();
  for (const rows of Object.values(chg.lps)) for (const r of rows) if (r.lp !== ME) Object.assign(r, { st: 'Matured', recv: 123 });
  assert.equal(lpHome(chg, LPA), base);
});

test('AC2 EX9: lp 문자열 전체가 같을 때만 자기 행이다', () => {
  const d = clone();
  push(d, 'MKT-T1231', [
    row({ lp: 'INV-L001', order: { st: 'Open', tot: 400000, fill: 0 } }),
    row({ lp: 'inv-l001 · institution a', order: { st: 'Open', tot: 400000, fill: 0 } }),
    row({ lp: `${ME} `, order: { st: 'Open', tot: 400000, fill: 0 } }),
  ]);
  assert.equal(myLp(d, LPA).length, myLp(SAMPLE, LPA).length);
  const h = lpHome(d, LPA);
  assert.equal(statOf(h, 'Open offers').v, '300,000');
  assert.equal(statOf(h, 'Open offers').xt, 'USDC not yet taken · 1 open offer(s)');
});

test('IF1: myLp는 자기 행마다 마켓 ID mid를 단다', () => {
  const my = myLp(SAMPLE, LPA);
  assert.deepEqual(
    my.map((x) => x.mid),
    ['MKT-1209', 'MKT-1209', 'MKT-1209', 'MKT-1031'],
  );
  assert.ok(my.every((x) => x.lp === ME));
});

// ---- R2 머리 ----

test('AC3: 제목 Home과 고정 부제', () => {
  const h = lpHome(SAMPLE, LPA);
  assert.match(h, /<h1[^>]*>Home<\/h1>/);
  assert.ok(h.includes(`<div class="sub">Institution A · approved LP · you see only your institution&#39;s offers and positions</div>`));
});

test('6장: LPA.name, LPA.wallet의 HTML 특수 문자는 글자 그대로 넣는다', () => {
  const lpa: LpAccount = { lp: ME, name: '<b>A</b>', wallet: '<i>&w</i>' };
  const h = lpHome(SAMPLE, lpa);
  assert.ok(!h.includes('<b>A</b>'));
  assert.ok(h.includes('&lt;b&gt;A&lt;/b&gt; · approved LP'));
  assert.ok(!h.includes('<i>'));
  assert.ok(h.includes('&lt;i&gt;&amp;w&lt;/i&gt; · debited'));
});

// ---- R3 지갑 ----

test('AC4 AC5 EX1: USDC in wallet 값과 보조 줄, 링크', () => {
  const s = statOf(lpHome(SAMPLE, LPA), 'USDC in wallet');
  assert.equal(s.v, '420,000');
  assert.equal(s.xt, '0x5c3d…71a0 · debited only when a borrower takes your offer · Deposit / Withdraw');
  assert.match(s.x, /<a href="#\/lp_wallet" id="lp-stat-wallet-link">Deposit \/ Withdraw<\/a>$/);
});

test('AC6 IF4: Deposit / Withdraw 링크는 lp_wallet 주소로 가는 링크다(고정 id)', () => {
  assert.equal(LP_STATS_IDS.walletLink, 'lp-stat-wallet-link');
  const html = lpStats(SAMPLE, LPA);
  assert.equal(html.match(/<a href="([^"]*)" id="lp-stat-wallet-link">/)?.[1], '#/lp_wallet');
});

test('AC27: sub는 HTML로 넣고, 보조 줄의 LPA.wallet은 esc()를 거친다', () => {
  const html = lpStats(SAMPLE, { ...LPA, wallet: '<a href="x">w</a>' });
  const s = statOf(html, 'USDC in wallet');
  assert.ok(s.x.startsWith('&lt;a href=&quot;x&quot;&gt;w&lt;/a&gt; · '));
  assert.equal((s.x.match(/<a /g) ?? []).length, 1);
  assert.equal(stat('L', 'V', '<a href="#">k</a>'), '<div class="stat"><div class="l">L</div><div class="v">V</div><div class="x"><a href="#">k</a></div></div>');
  assert.ok(stat('<L>', '<V>', '').includes('<div class="l">&lt;L&gt;</div><div class="v">&lt;V&gt;</div>'));
});

// ---- R4 열린 오퍼 ----

test('AC7 AC8 EX2: Open offers 값은 잔량 합계, 보조 줄은 건수', () => {
  const s = statOf(lpHome(SAMPLE, LPA), 'Open offers');
  assert.equal(s.v, '300,000');
  assert.equal(s.xt, 'USDC not yet taken · 1 open offer(s)');
});

test('AC8: order가 null이거나 Open, Partially Filled가 아닌 행은 빠진다', () => {
  assert.equal(lpOpen(null), false);
  for (const st of ['Filled', 'Cancelled', 'Expired', 'open', 'Partially filled', '']) assert.equal(lpOpen({ st }), false, st);
  assert.equal(lpOpen({ st: 'Open' }), true);
  assert.equal(lpOpen({ st: 'Partially Filled' }), true);
  const d = clone();
  push(d, 'MKT-1120', [
    row({ lp: ME, order: null, st: 'Active', sup: 1 }),
    row({ lp: ME, order: { st: 'Filled', tot: 10, fill: 10 } }),
    row({ lp: ME, order: { st: 'Expired', tot: 10, fill: 0 } }),
  ]);
  const s = lpSummary(d, LPA);
  assert.equal(s.openCount, 1);
  assert.equal(s.openMicro, 300000e6);
});

test('AC7 AC9 EX10: 만료일이 지난 Open 오퍼도 열린 오퍼다. 문구는 건수와 관계없이 open offer(s)', () => {
  const d = clone();
  push(d, 'MKT-T1231', [{ ...openOrder(400000), order: { st: 'Open', tot: 400000, fill: 0, exp: '11-01' } as LpRow['order'] }]);
  const s = statOf(lpHome(d, LPA), 'Open offers');
  assert.equal(s.v, '700,000');
  assert.equal(s.xt, 'USDC not yet taken · 2 open offer(s)');
});

test('AC25 EX17: lpUnf는 USDC 단위 Number(최소 단위 정수 합 ÷ 1e6)', () => {
  assert.equal(lpUnf(SAMPLE, LPA), 300000);
  const d = clone();
  push(d, 'MKT-T1231', [openOrder(0.6), openOrder(0.6), openOrder(0.3)]);
  assert.equal(lpUnf(d, LPA), 300001.5);
  const s = statOf(lpHome(d, LPA), 'Open offers');
  assert.equal(s.v, '300,002');
  assert.equal(s.xt, 'USDC not yet taken · 4 open offer(s)');
  const none = clone();
  for (const rows of Object.values(none.lps)) rows.splice(0);
  assert.equal(lpUnf(none, LPA), 0);
  const frac = clone();
  push(frac, 'MKT-1120', [openOrder(0.000003, 0.000001)]);
  assert.equal(lpUnf(frac, LPA), 300000.000002);
});

// ---- R5 대여 중 ----

test('AC10 EX3: Positions (active)는 Active 행의 sup 합계와 recv 합계', () => {
  const s = statOf(lpHome(SAMPLE, LPA), 'Positions (active)');
  assert.equal(s.v, '1,700,000');
  assert.equal(s.xt, 'USDC lent · 1,717,920 due at maturity');
  const d = clone();
  push(d, 'MKT-1120', [row({ lp: ME, st: 'Repaid', sup: 5, recv: 6 }), row({ lp: ME, st: null, sup: 5, recv: 6 }), row({ lp: ME, st: 'Matured', sup: 5, recv: 0 })]);
  assert.equal(statOf(lpHome(d, LPA), 'Positions (active)').v, '1,700,000');
  assert.equal(statOf(lpHome(d, LPA), 'Positions (active)').xt, 'USDC lent · 1,717,920 due at maturity');
});

// ---- R6 Claimable ----

test('AC11 AC12 AC23 EX4: Claimable 값, 보조 줄, 경고 색조', () => {
  const s = statOf(lpHome(SAMPLE, LPA), 'Claimable');
  assert.equal(s.v, '302,450');
  assert.equal(s.xt, 'USDC · 1 market(s) · ready to claim');
  assert.equal(s.cls, 'v t-warn');
});

test('AC11 AC13 AC23 EX7: Matured 행의 서로 다른 마켓 수를 센다', () => {
  const d = clone();
  push(d, 'MKT-1120', [matured(100000), matured(50000)]);
  const h = lpHome(d, LPA);
  assert.equal(statOf(h, 'Claimable').v, '452,450');
  assert.equal(statOf(h, 'Claimable').xt, 'USDC · 2 market(s) · ready to claim');
  assert.equal(h.match(BANNER_RE)?.[1], '2');
});

test('AC11: recv 0인 Matured 행의 마켓도 센다', () => {
  const d = clone();
  push(d, 'MKT-1120', [matured(0)]);
  const h = lpHome(d, LPA);
  assert.equal(statOf(h, 'Claimable').xt, 'USDC · 2 market(s) · ready to claim');
  assert.equal(h.match(BANNER_RE)?.[1], '2');
});

test('AC12 AC14 AC23 EX13: Matured 행이 있고 recv 합계가 0이면 색조와 글자는 있고 배너는 없다', () => {
  const d = clone();
  setMaturedRecv(d, 0);
  const h = lpHome(d, LPA);
  const s = statOf(h, 'Claimable');
  assert.equal(s.v, '0');
  assert.equal(s.xt, 'USDC · 1 market(s) · ready to claim');
  assert.equal(s.cls, 'v t-warn');
  assert.doesNotMatch(h, /Repayment is ready/);
  assert.ok(!h.includes(LP_HOME_IDS.goPositions));
  assert.ok(!h.includes('Go to Positions'));
});

test('AC12: 경고 색조는 새 CSS 규칙 .stat .v.t-warn으로 --warn 토큰 색을 쓴다(라이트·다크)', () => {
  const css = readFileSync(new URL('../web/styles.css', import.meta.url), 'utf8');
  assert.ok(css.includes('.stat .v.t-warn{color:var(--warn)}'));
  assert.equal((css.match(/--warn:#/g) ?? []).length >= 2, true);
  assert.equal(stat('a', 'b', 'c', { warn: true }).includes('<div class="v t-warn">b</div>'), true);
  assert.equal(stat('a', 'b', 'c', { warn: false }).includes('<div class="v">b</div>'), true);
});

test('AC26: ready to claim 글자는 보조 줄 안의 맨 글자이고 따로 색을 주지 않는다', () => {
  const s = statOf(lpHome(SAMPLE, LPA), 'Claimable');
  assert.equal(s.x, 'USDC · 1 market(s) · ready to claim');
});

test('AC7 AC10 AC11 AC12 AC14 AC23 EX6: 자기 행이 없으면 0과 문구, 색조·글자·배너 없음', () => {
  const d = clone();
  for (const rows of Object.values(d.lps)) {
    const keep = rows.filter((r) => r.lp !== ME);
    rows.splice(0, rows.length, ...keep);
  }
  const h = lpHome(d, LPA);
  assert.deepEqual(
    stats(h).map((s) => [s.l, s.v, textOf(s.x), s.cls]),
    [
      ['USDC in wallet', '420,000', '0x5c3d…71a0 · debited only when a borrower takes your offer · Deposit / Withdraw', 'v'],
      ['Open offers', '0', 'USDC not yet taken · 0 open offer(s)', 'v'],
      ['Positions (active)', '0', 'USDC lent · 0 due at maturity', 'v'],
      ['Claimable', '0', 'USDC · 0 market(s)', 'v'],
    ],
  );
  assert.doesNotMatch(h, /Repayment is ready|Go to Positions|ready to claim/);
  const empty = { lps: {}, lpBal: 0 };
  assert.equal(stats(lpStats(empty, LPA)).length, 4);
});

// ---- R7 수령 안내 배너 ----

test('AC13 AC15 AC16 EX5: 배너와 그 안의 Go to Positions(.btn.sm, lp_lending)', () => {
  const h = lpHome(SAMPLE, LPA);
  const b = h.match(/<div class="banner warn[^"]*">([\s\S]*?)<\/div>/);
  assert.ok(b);
  assert.equal(textOf(b[1] ?? ''), 'Repayment is ready to claim in 1 market(s). It is not paid out automatically. Go to Positions');
  assert.ok((b[1] ?? '').includes('<button type="button" class="btn sm" id="lp-home-go-positions" data-nav="lp_lending">Go to Positions</button>'));
  assert.doesNotMatch(h, /revoked/i);
});

test('AC13 AC21 AC22 EX15: 부동소수로 1.4999…가 되는 합계도 정확히 1.5 → "2"이고 배너가 보인다', () => {
  for (const order of [
    [0.6, 0.7, 0.2],
    [0.2, 0.6, 0.7],
  ]) {
    const d = clone();
    setMaturedRecv(d, 0);
    push(d, 'MKT-1120', order.map(matured));
    const h = lpHome(d, LPA);
    assert.equal(statOf(h, 'Claimable').v, '2', String(order));
    assert.equal(statOf(h, 'Claimable').xt, 'USDC · 2 market(s) · ready to claim');
    assert.equal(h.match(BANNER_RE)?.[0], 'Repayment is ready to claim in 2 market(s). It is not paid out automatically.');
  }
});

test('AC13 AC22 EX16: 행마다 반올림하지 않는다(0.3 + 0.3 → "1"), 합계가 0보다 크면 배너', () => {
  const d = clone();
  setMaturedRecv(d, 0);
  push(d, 'MKT-1120', [matured(0.3), matured(0.3)]);
  const h = lpHome(d, LPA);
  assert.equal(statOf(h, 'Claimable').v, '1');
  assert.equal(statOf(h, 'Claimable').xt, 'USDC · 2 market(s) · ready to claim');
  assert.equal(h.match(BANNER_RE)?.[1], '2');
});

test('AC14: 아주 작은 양수 합계(0.000001)도 0보다 크므로 배너가 보인다', () => {
  const d = clone();
  setMaturedRecv(d, 0.000001);
  const h = lpHome(d, LPA);
  assert.equal(statOf(h, 'Claimable').v, '0');
  assert.match(h, BANNER_RE);
});

test('AC21 AC22 EX14: 정확한 합계 302,451.5를 한 번 반올림해 "302,452", 순서를 바꿔도 같다', () => {
  for (const order of [
    [0.7, 0.1, 0.7],
    [0.1, 0.7, 0.7],
    [0.7, 0.7, 0.1],
  ]) {
    const d = clone();
    push(d, 'MKT-1120', order.map(matured));
    const s = statOf(lpHome(d, LPA), 'Claimable');
    assert.equal(s.v, '302,452');
    assert.equal(s.xt, 'USDC · 2 market(s) · ready to claim');
  }
});

// ---- R8 승인 해제 ----

test('AC16 AC19 EX11: lpList의 st가 Revoked이거나 항목이 없어도 승인 해제 배너가 없고 화면이 같다', () => {
  const base = lpHome(SAMPLE, LPA);
  const rev = clone();
  for (const x of rev.lpList) if (x.inv === LPA.inv) x.st = 'Revoked';
  assert.equal(lpHome(rev, LPA), base);
  const gone = clone();
  gone.lpList = gone.lpList.filter((x) => x.inv !== LPA.inv);
  assert.equal(lpHome(gone, LPA), base);
  assert.doesNotMatch(base, /revoked/i);
});

// ---- R9 Shortcuts ----

test('AC17 AC18 IF4: Shortcuts 카드의 버튼 3개, 순서, 모양, 이동, 안내 문구', () => {
  const h = lpHome(SAMPLE, LPA);
  const card = h.match(/<section class="card lp-sc">([\s\S]*?)<\/section>/)?.[1] ?? '';
  assert.match(card, /^<h2>Shortcuts<\/h2>/);
  const btns = [...card.matchAll(/<button type="button" class="([^"]*)" id="([^"]*)" data-nav="([^"]*)">([^<]*)<\/button>/g)].map((m) => [m[4], m[1], m[2], m[3]]);
  assert.deepEqual(btns, [
    ['Post or manage offers', 'btn p', 'lp-home-sc-offers', 'lp_offers'],
    ['Positions and claims', 'btn', 'lp-home-sc-positions', 'lp_lending'],
    ['Deposit or withdraw', 'btn', 'lp-home-sc-wallet', 'lp_wallet'],
  ]);
  assert.ok(card.endsWith('<div class="muted">Offers are posted from the Offers menu. Borrowers only take offers; approved LPs and Earn vaults only post them.</div>'));
});

// ---- 순서와 부품 ----

test('AC19: 머리 → 요약 4칸 → 배너 → Shortcuts 순서', () => {
  const h = lpHome(SAMPLE, LPA);
  const at = [h.indexOf('<header class="page-head">'), h.indexOf('<div class="stats lp-stats">'), h.indexOf('Repayment is ready'), h.indexOf('<section class="card lp-sc">')];
  assert.ok(at.every((x) => x >= 0), String(at));
  assert.deepEqual([...at].sort((a, b) => a - b), at);
  assert.ok(h.startsWith('<header class="page-head">'));
  assert.deepEqual(
    stats(h).map((s) => s.l),
    ['USDC in wallet', 'Open offers', 'Positions (active)', 'Claimable'],
  );
});

test('AC20: Home은 요약 4칸 부품의 결과를 그대로 넣는다', () => {
  for (const d of [SAMPLE, clone()]) {
    const part = lpStats(d, LPA);
    const h = lpHome(d, LPA);
    assert.ok(h.includes(part));
    assert.equal(h.split('<div class="stat">').length - 1, 4);
  }
});

test('AC21 EX12: lpBal 1234.5 → "1,235", 1234.4 → "1,234"', () => {
  for (const [bal, want] of [
    [1234.5, '1,235'],
    [1234.4, '1,234'],
    [0.5, '1'],
    [0.499999, '0'],
    [1234567.5, '1,234,568'],
  ] as const) {
    const d: LpData = { lps: SAMPLE.lps, lpBal: bal };
    assert.equal(statOf(lpStats(d, LPA), 'USDC in wallet').v, want, String(bal));
  }
});

test('AC21: fmtMicro는 소수 첫째 자리에서 한 번 반올림하고 .5는 0에서 먼 쪽', () => {
  assert.equal(fmtMicro(0), '0');
  assert.equal(fmtMicro(499999), '0');
  assert.equal(fmtMicro(500000), '1');
  assert.equal(fmtMicro(1499999), '1');
  assert.equal(fmtMicro(1500000), '2');
  assert.equal(fmtMicro(1000000000000), '1,000,000');
  assert.equal(fmtMicro(-1500000), '-2');
  assert.equal(fmtMicro(-400000), '0');
});

test('AC22: toMicroNum은 소수 6자리 이내 금액을 정확한 최소 단위 정수로 바꾼다', () => {
  assert.equal(toMicroNum(0.6), 600000);
  assert.equal(toMicroNum(0.000001), 1);
  assert.equal(toMicroNum(300000), 300000000000);
  assert.equal(toMicroNum(1234.123456), 1234123456);
  assert.throws(() => toMicroNum(0.0000001));
});

// ---- 새 공통 부품 ----

test('AC28: bannerWithAction의 tone은 banner()와 같은 범위이고 text는 esc()를 거친다', () => {
  for (const tone of ['ok', 'neu', 'warn', 'bad'] as const) {
    const b = bannerWithAction('<t>', tone, '<button>x</button>');
    assert.ok(b.startsWith(`<div class="banner ${tone} `), b);
    assert.ok(b.includes('&lt;t&gt;'));
    assert.ok(b.includes('<button>x</button>'));
  }
});

test('AC24: 기존 banner()의 반환 문자열과 기존 CSS 규칙이 그대로다', () => {
  assert.equal(banner('a <b>', 'warn'), '<div class="banner warn">a &lt;b&gt;</div>');
  assert.equal(banner('x', 'bad'), '<div class="banner bad">x</div>');
  const css = readFileSync(new URL('../web/styles.css', import.meta.url), 'utf8');
  for (const rule of [
    '.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px}',
    '.stat{min-width:0;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px 16px}',
    '.stat .v{font-size:18px;font-weight:800;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}',
    '.stat .x{color:var(--mute);font-size:11.5px}',
    '.banner.warn{background:var(--warn-bg);color:var(--warn)}',
    '.btn.sm{padding:4px 10px;font-size:12px}',
  ]) {
    assert.ok(css.includes(rule), rule);
  }
});
