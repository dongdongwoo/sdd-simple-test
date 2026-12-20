// LPC-001 검증 테스트(보강 차수 1, 1회차). 스펙 변경(Q13~Q17)으로 확정된 AC21(건수·마켓 수의 천 단위 쉼표),
// AC31·AC28(bannerWithAction 구조와 tone 범위), AC32·AC33(인자 생략·빈 값)을 임의 입력으로 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LPA } from '../web/data/sample.ts';
import type { LpData, LpRow } from '../web/lib/lp.ts';
import { esc } from '../web/lib/format.ts';
import { bannerWithAction, stat } from '../web/views/components.ts';
import { lpHome } from '../web/views/lp-home.ts';

const ME = LPA.lp;
const OTHER = 'INV-L003 · Institution C';

/** 씨앗 고정 난수(mulberry32). */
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
const cnt = (n: number): string => new Intl.NumberFormat('en-US').format(n);

function statOf(html: string, label: string): { v: string; x: string } {
  const re = /<div class="stat"><div class="l">([^<]*)<\/div><div class="[^"]*">([^<]*)<\/div><div class="x">([\s\S]*?)<\/div><\/div>/g;
  const m = [...html.matchAll(re)].find((x) => x[1] === label);
  assert.ok(m, `칸 ${label}이 없다`);
  return { v: m[2] ?? '', x: m[3] ?? '' };
}

// ---- AC21(Q13), AC7, AC11, AC13: 건수와 마켓 수는 en-US 천 단위 쉼표 ----

interface CountCase {
  open: number;
  markets: number;
  /** 마켓 중 Matured 자기 행이 2건인 마켓 수(서로 다른 마켓만 센다, AC11). */
  doubled: number;
}

function countData(c: CountCase): LpData {
  const lps: Record<string, LpRow[]> = {};
  const o: LpRow[] = [];
  for (let i = 0; i < c.open; i++) {
    o.push({ lp: ME, order: { st: i % 2 ? 'Open' : 'Partially Filled', tot: 2, fill: 1 }, sup: 0, recv: 0, st: null });
    if (i % 7 === 0) o.push({ lp: OTHER, order: { st: 'Open', tot: 5, fill: 0 }, sup: 0, recv: 0, st: null });
  }
  lps['MKT-OPEN'] = o;
  for (let i = 0; i < c.markets; i++) {
    const rows: LpRow[] = [{ lp: ME, order: null, sup: 0, recv: 1, st: 'Matured' }];
    if (i < c.doubled) rows.push({ lp: ME, order: null, sup: 0, recv: 1, st: 'Matured' });
    if (i % 5 === 0) rows.push({ lp: OTHER, order: null, sup: 0, recv: 9, st: 'Matured' });
    lps[`MKT-M${i}`] = rows;
  }
  return { lps, lpBal: 0 };
}

function checkCounts(c: CountCase): void {
  const h = lpHome(countData(c), LPA);
  const msg = JSON.stringify(c);
  const open = statOf(h, 'Open offers');
  assert.equal(open.v, cnt(c.open), msg);
  assert.equal(open.x, `USDC not yet taken · ${cnt(c.open)} open offer(s)`, msg);
  const cl = statOf(h, 'Claimable');
  assert.equal(cl.v, cnt(c.markets + Math.min(c.doubled, c.markets)), msg);
  assert.equal(cl.x, c.markets > 0 ? `USDC · ${cnt(c.markets)} market(s) · ready to claim` : 'USDC · 0 market(s)', msg);
  const banner = `Repayment is ready to claim in ${cnt(c.markets)} market(s). It is not paid out automatically.`;
  assert.equal(h.includes(banner), c.markets > 0, msg);
}

test('AC21 AC7 AC11 AC13 고정: 건수·마켓 수 999, 1,000, 1,001 경계에서 쉼표', () => {
  for (const n of [0, 1, 999, 1000, 1001]) checkCounts({ open: n, markets: n, doubled: Math.min(n, 3) });
});

test('AC21 AC7 AC11 AC13 불변식: 임의의 건수·마켓 수는 보조 줄과 배너에서 en-US 천 단위로 표시된다', () => {
  for (let seed = 1; seed <= 12; seed++) {
    const r = rng(seed);
    const n = (): number => pick(r, [0, 1, 999, 1000, 1001, Math.floor(r() * 2600)]);
    const markets = n();
    checkCounts({ open: n(), markets, doubled: Math.floor(r() * (markets + 1)) });
  }
});

// ---- AC31, AC28, AC33: bannerWithAction ----

const CH = ['a', 'Z', '0', ' ', '<', '>', '&', '"', "'", '·', '—', '한', '\n'];
function str(r: () => number, max: number): string {
  const n = Math.floor(r() * (max + 1));
  let s = '';
  for (let i = 0; i < n; i++) s += pick(r, CH);
  return s;
}
const ACTIONS = ['', '<button type="button" class="btn sm" id="x" data-nav="lp_lending">Go</button>', '<a href="#/x">k</a>', 'plain'];
const TONES = ['ok', 'neu', 'warn', 'bad'] as const;

test('AC31 AC28 불변식: 바깥 요소 하나(class banner <tone> banner-act) 안에 esc(text)의 span.banner-text, 공백 하나, actionHtml 순서', () => {
  const r = rng(77);
  for (let i = 0; i < 400; i++) {
    const text = str(r, 12);
    const tone = pick(r, TONES);
    const act = pick(r, ACTIONS);
    const got = bannerWithAction(text, tone, act);
    const msg = JSON.stringify({ text, tone, act });
    assert.equal(got, `<div class="banner ${tone} banner-act"><span class="banner-text">${esc(text)}</span> ${act}</div>`, msg);
    // 데이터 글자가 HTML로 해석되지 않으므로 바깥 div는 하나다.
    assert.equal((got.match(/<div\b/g) ?? []).length, 1, msg);
    assert.equal((got.match(/<span\b/g) ?? []).length, 1, msg);
  }
});

test('AC33: 네 tone 모두 actionHtml이 빈 문자열이면 버튼 없이 배너 글자만 있다', () => {
  for (const tone of TONES) {
    const got = bannerWithAction('Note <x>', tone, '');
    assert.equal(got, `<div class="banner ${tone} banner-act"><span class="banner-text">Note &lt;x&gt;</span> </div>`);
    assert.ok(!/<button|<a /.test(got));
  }
});

// ---- AC32: stat의 o 생략 ----

test('AC32 불변식: o를 생략하면 {warn:false}, {}와 같고 t-warn이 없다. warn이 참일 때만 값 class가 v t-warn이다', () => {
  const r = rng(91);
  for (let i = 0; i < 300; i++) {
    const l = str(r, 8);
    const v = str(r, 8);
    const sub = pick(r, ['', 'USDC · 1 market(s)', '<a href="#/lp_wallet">Deposit / Withdraw</a>']);
    const msg = JSON.stringify({ l, v, sub });
    const plain = stat(l, v, sub);
    assert.equal(plain, stat(l, v, sub, { warn: false }), msg);
    assert.equal(plain, stat(l, v, sub, {}), msg);
    assert.ok(!plain.includes('t-warn'), msg);
    assert.equal(plain, `<div class="stat"><div class="l">${esc(l)}</div><div class="v">${esc(v)}</div><div class="x">${sub}</div></div>`, msg);
    assert.equal(stat(l, v, sub, { warn: true }), plain.replace('<div class="v">', '<div class="v t-warn">'), msg);
  }
});
