// LPC-001 스펙 변경(Q13~Q18) 단위 테스트. AC21(건수·마켓 수 쉼표), AC29~AC33, EX18, IF1~IF5 확정 항목을 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LPA, SAMPLE } from '../web/data/sample.ts';
import type { LpRow } from '../web/lib/lp.ts';
import { lpOpen, lpUnf, myLp } from '../web/lib/lp.ts';
import { bannerWithAction, stat } from '../web/views/components.ts';
import { claimBannerText, LP_HOME_IDS, lpHome } from '../web/views/lp-home.ts';
import { LP_STATS_IDS, lpStats } from '../web/views/lp-stats.ts';

type Data = typeof SAMPLE;
const clone = (): Data => structuredClone(SAMPLE);
const ME = LPA.lp;
const textOf = (html: string): string => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

function stats(html: string): Array<{ l: string; v: string; cls: string; x: string }> {
  const re = /<div class="stat"><div class="l">([^<]*)<\/div><div class="([^"]*)">([^<]*)<\/div><div class="x">([\s\S]*?)<\/div><\/div>/g;
  return [...html.matchAll(re)].map((m) => ({ l: m[1] ?? '', cls: m[2] ?? '', v: m[3] ?? '', x: m[4] ?? '' }));
}
function statOf(html: string, label: string): { v: string; xt: string } {
  const s = stats(html).find((x) => x.l === label);
  assert.ok(s, `칸 ${label}이 없다`);
  return { v: s.v, xt: textOf(s.x) };
}
function rows(d: Data): Record<string, LpRow[]> {
  return d.lps as unknown as Record<string, LpRow[]>;
}
const base = (o: Partial<LpRow>): LpRow => ({ lp: ME, order: null, sup: 0, recv: 0, st: null, ...o });

// ---- AC21, EX18: 건수와 마켓 수의 천 단위 쉼표 ----

test('AC21 EX18: 건수와 마켓 수 1,000은 쉼표를 붙여 표시한다', () => {
  const d = clone();
  const lps = rows(d);
  const t = lps['MKT-T1231'] ?? [];
  for (let i = 0; i < 999; i++) t.push(base({ order: { st: 'Open', tot: 1, fill: 0 } }));
  lps['MKT-T1231'] = t;
  for (let i = 0; i < 999; i++) lps[`MKT-X${i}`] = [base({ st: 'Matured', recv: 1 })];
  const h = lpHome(d, LPA);
  assert.equal(statOf(h, 'Open offers').v, '300,999');
  assert.equal(statOf(h, 'Open offers').xt, 'USDC not yet taken · 1,000 open offer(s)');
  assert.equal(statOf(h, 'Claimable').v, '303,449');
  assert.equal(statOf(h, 'Claimable').xt, 'USDC · 1,000 market(s) · ready to claim');
  assert.ok(h.includes('Repayment is ready to claim in 1,000 market(s). It is not paid out automatically.'));
});

test('AC21: 배너 문구의 마켓 수도 쉼표를 붙인다(999는 그대로, 1000은 1,000)', () => {
  assert.equal(claimBannerText(999), 'Repayment is ready to claim in 999 market(s). It is not paid out automatically.');
  assert.equal(claimBannerText(1000), 'Repayment is ready to claim in 1,000 market(s). It is not paid out automatically.');
});

// ---- AC29: 컨트롤별 이동 방식 ----

test('AC29: Deposit / Withdraw는 href #/lp_wallet 링크이고 버튼은 type=button과 data-nav로 이동한다', () => {
  const s = lpStats(SAMPLE, LPA);
  assert.ok(s.includes(`<a href="#/lp_wallet" id="${LP_STATS_IDS.walletLink}">Deposit / Withdraw</a>`));
  assert.ok(!/<a [^>]*data-nav/.test(s));
  const h = lpHome(SAMPLE, LPA);
  for (const [id, key, label] of [
    [LP_HOME_IDS.goPositions, 'lp_lending', 'Go to Positions'],
    [LP_HOME_IDS.scOffers, 'lp_offers', 'Post or manage offers'],
    [LP_HOME_IDS.scPositions, 'lp_lending', 'Positions and claims'],
    [LP_HOME_IDS.scWallet, 'lp_wallet', 'Deposit or withdraw'],
  ] as const) {
    const m = h.match(new RegExp(`<button type="button" class="[^"]*" id="${id}" data-nav="([^"]*)">([^<]*)</button>`));
    assert.ok(m, id);
    assert.equal(m[1], key);
    assert.equal(m[2], label);
  }
});

// ---- AC30, IF5: 더한 CSS 규칙 ----

test('AC30 IF5: 배너 안 버튼 글자색은 --ink, 링크는 색을 이어받고 밑줄, 더한 규칙이 모두 있다', () => {
  const css = readFileSync(new URL('../web/styles.css', import.meta.url), 'utf8');
  assert.ok(css.includes('.banner-act .btn:not(.p){color:var(--ink)}'));
  assert.ok(css.includes('.lp-stats .x a{color:inherit;text-decoration:underline}'));
  for (const sel of ['.stat .v.t-warn{', '.banner-act{', '.banner-act .btn{', '.lp-stats .x{', '.lp-sc .row{', '.lp-sc .muted{']) {
    assert.ok(css.includes(sel), sel);
  }
  assert.ok((css.match(/--ink:#/g) ?? []).length >= 2);
  const h = lpHome(SAMPLE, LPA);
  assert.ok(h.includes(`class="btn sm" id="${LP_HOME_IDS.goPositions}"`));
});

// ---- AC31, AC33: bannerWithAction 구조 ----

test('AC31: bannerWithAction는 banner <tone> banner-act 안에 span.banner-text, 공백 하나, actionHtml 순서', () => {
  for (const tone of ['ok', 'neu', 'warn', 'bad'] as const) {
    assert.equal(
      bannerWithAction('a & <b>', tone, '<button type="button">Go</button>'),
      `<div class="banner ${tone} banner-act"><span class="banner-text">a &amp; &lt;b&gt;</span> <button type="button">Go</button></div>`,
    );
  }
});

test('AC33: actionHtml이 빈 문자열이면 버튼 없이 배너 글자만 있다', () => {
  assert.equal(bannerWithAction('Note', 'warn', ''), '<div class="banner warn banner-act"><span class="banner-text">Note</span> </div>');
});

test('AC33: 범위 밖 tone은 타입체크가 거부한다', () => {
  const never = (): void => {
    // @ts-expect-error AC33: info는 banner()와 같은 범위 밖이다
    bannerWithAction('x', 'info', '');
    // @ts-expect-error AC33: 정한 색조가 아니다
    bannerWithAction('x', 'red', '');
  };
  assert.equal(typeof never, 'function');
});

// ---- AC32: stat 인자 생략 ----

test('AC32: stat의 o를 생략하면 warn이 거짓일 때와 같아 t-warn이 없다', () => {
  assert.equal(stat('L', 'V', 'S'), stat('L', 'V', 'S', { warn: false }));
  assert.equal(stat('L', 'V', 'S'), '<div class="stat"><div class="l">L</div><div class="v">V</div><div class="x">S</div></div>');
  assert.ok(!stat('L', 'V', 'S').includes('t-warn'));
});

test('AC32: stat의 sub를 생략하면 타입체크가 거부한다', () => {
  const never = (): void => {
    // @ts-expect-error AC32: sub는 필수 인자다
    stat('L', 'V');
  };
  assert.equal(typeof never, 'function');
});

// ---- IF1~IF4: 이름, 위치, id 확정(Q18) ----

test('IF1 IF2 IF3 IF4: 확정된 모듈, 함수, id가 있다', () => {
  assert.equal(typeof myLp, 'function');
  assert.equal(typeof lpOpen, 'function');
  assert.equal(typeof lpUnf, 'function');
  assert.equal(lpUnf(SAMPLE, LPA), 300000);
  assert.deepEqual(LP_STATS_IDS, { walletLink: 'lp-stat-wallet-link' });
  assert.deepEqual(LP_HOME_IDS, {
    goPositions: 'lp-home-go-positions',
    scOffers: 'lp-home-sc-offers',
    scPositions: 'lp-home-sc-positions',
    scWallet: 'lp-home-sc-wallet',
  });
  // IF3: 화면 함수가 있다. lp_home 연결은 소스 글자가 아니라 동작으로 본다
  // (e2e/lpc-001.test.ts "AC3 AC19"가 lp 역할의 #/lp_home에서 Home이 그려지는 것을 확인한다).
  assert.equal(typeof lpHome, 'function');
});
