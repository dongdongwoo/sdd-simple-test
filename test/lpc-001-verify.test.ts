// LPC-001 검증 테스트(검증 담당 1회차). 불변식(AC1, AC7, AC10, AC11, AC12, AC13, AC14, AC20, AC22, AC23, AC25)과
// 개발 테스트가 보지 않던 경우(6장 order null + Active, AC19 배너 없음)를 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LPA, SAMPLE } from '../web/data/sample.ts';
import type { LpData, LpRow } from '../web/lib/lp.ts';
import { lpSummary, lpUnf } from '../web/lib/lp.ts';
import { lpHome } from '../web/views/lp-home.ts';
import { lpStats } from '../web/views/lp-stats.ts';

const ME = LPA.lp;
const LP_POOL = [ME, ME, ME, 'INV-L003 · Institution C', 'INV-L001', 'inv-l001 · institution a', `${ME} `, 'INV-L002 · Institution B'];
const ROW_ST = ['Active', 'Matured', 'Repaid', null] as const;
const ORDER_ST = ['Open', 'Partially Filled', 'Filled', 'Cancelled', 'Expired'] as const;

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

/** 최소 단위 정수(0 이상, 1e15 미만)를 USDC 금액 Number로. 소수 6자리 이내이고 가장 짧은 표기가 그 값이다(5.1 계약 안). */
function micro(r: () => number): number {
  const kind = r();
  if (kind < 0.2) return 0;
  if (kind < 0.5) return Math.floor(r() * 10) * 100000; // 0.1 단위
  if (kind < 0.8) return Math.floor(r() * 1e6); // 1 USDC 미만
  return Math.floor(r() * 1e12) + Math.floor(r() * 1e6); // 큰 금액 + 소수
}
const usdc = (m: number): number => m / 1e6;

interface Gen {
  data: LpData;
  exp: { openCount: number; openMicro: bigint; actSup: bigint; actRecv: bigint; claim: bigint; claimRows: number; claimMarkets: number };
}

function gen(seed: number): Gen {
  const r = rng(seed);
  const lps: Record<string, LpRow[]> = {};
  const exp = { openCount: 0, openMicro: 0n, actSup: 0n, actRecv: 0n, claim: 0n, claimRows: 0, claimMarkets: 0 };
  const claimM = new Set<string>();
  const nm = Math.floor(r() * 5);
  for (let i = 0; i < nm; i++) {
    const mid = `MKT-${seed}-${i}`;
    const rows: LpRow[] = [];
    const nr = Math.floor(r() * 6);
    for (let j = 0; j < nr; j++) {
      const lp = pick(r, LP_POOL);
      const st = pick(r, ROW_ST);
      const sup = micro(r);
      const recv = micro(r);
      let order: LpRow['order'] = null;
      if (r() < 0.6) {
        const tot = micro(r);
        const fill = r() < 0.4 ? 0 : Math.floor(r() * (tot + 1));
        order = { st: pick(r, ORDER_ST), tot: usdc(tot), fill: usdc(fill) };
        if (lp === ME && (order.st === 'Open' || order.st === 'Partially Filled')) {
          exp.openCount++;
          exp.openMicro += BigInt(tot) - BigInt(fill);
        }
      }
      if (lp === ME && st === 'Active') {
        exp.actSup += BigInt(sup);
        exp.actRecv += BigInt(recv);
      }
      if (lp === ME && st === 'Matured') {
        exp.claim += BigInt(recv);
        exp.claimRows++;
        claimM.add(mid);
      }
      rows.push({ lp, order, sup: usdc(sup), recv: usdc(recv), st });
    }
    lps[mid] = rows;
  }
  exp.claimMarkets = claimM.size;
  return { data: { lps, lpBal: usdc(micro(r)) }, exp };
}

/** 정확한 최소 단위 정수를 소수 첫째 자리에서 0에서 먼 쪽으로 반올림한 en-US 표시(AC21). */
function disp(m: bigint): string {
  const q = m / 1000000n;
  const rem = m % 1000000n;
  return new Intl.NumberFormat('en-US').format(rem * 2n >= 1000000n ? q + 1n : q);
}

/** 건수와 마켓 수의 en-US 천 단위 표시(AC21, Q13). */
const cnt = (n: number): string => new Intl.NumberFormat('en-US').format(n);

function statOf(html: string, label: string): { v: string; cls: string; x: string } {
  const re = /<div class="stat"><div class="l">([^<]*)<\/div><div class="([^"]*)">([^<]*)<\/div><div class="x">([\s\S]*?)<\/div><\/div>/g;
  const m = [...html.matchAll(re)].find((x) => x[1] === label);
  assert.ok(m, `칸 ${label}이 없다`);
  return { cls: m[2] ?? '', v: m[3] ?? '', x: m[4] ?? '' };
}

function shuffle<T>(r: () => number, xs: readonly T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j] as T, a[i] as T];
  }
  return a;
}
function permuted(r: () => number, d: LpData): LpData {
  const lps: Record<string, LpRow[]> = {};
  for (const k of shuffle(r, Object.keys(d.lps))) lps[k] = shuffle(r, d.lps[k] ?? []);
  return { lps, lpBal: d.lpBal };
}
function onlyMine(d: LpData): LpData {
  const lps: Record<string, LpRow[]> = {};
  for (const [k, rows] of Object.entries(d.lps)) lps[k] = rows.filter((x) => x.lp === ME);
  return { lps, lpBal: d.lpBal };
}

const N = 300;
const SEEDS = Array.from({ length: N }, (_, i) => 1000 + i);
const dump = (g: Gen): string => JSON.stringify(g.data);

test('AC7 AC10 AC11 AC21 AC22 AC25 불변식: 임의 입력의 4칸 값은 정확한 최소 단위 합계를 한 번 반올림한 값이다', () => {
  for (const seed of SEEDS) {
    const g = gen(seed);
    const s = lpSummary(g.data, LPA);
    const msg = `seed ${seed} ${dump(g)}`;
    assert.equal(s.openCount, g.exp.openCount, msg);
    assert.equal(BigInt(s.openMicro), g.exp.openMicro, msg);
    assert.equal(BigInt(s.activeSupMicro), g.exp.actSup, msg);
    assert.equal(BigInt(s.activeRecvMicro), g.exp.actRecv, msg);
    assert.equal(BigInt(s.claimMicro), g.exp.claim, msg);
    assert.equal(s.claimRows, g.exp.claimRows, msg);
    assert.equal(s.claimMarkets, g.exp.claimMarkets, msg);
    assert.equal(lpUnf(g.data, LPA), Number(g.exp.openMicro) / 1e6, msg);
    const h = lpHome(g.data, LPA);
    assert.equal(statOf(h, 'Open offers').v, disp(g.exp.openMicro), msg);
    assert.equal(statOf(h, 'Open offers').x, `USDC not yet taken · ${cnt(g.exp.openCount)} open offer(s)`, msg);
    assert.equal(statOf(h, 'Positions (active)').v, disp(g.exp.actSup), msg);
    assert.equal(statOf(h, 'Positions (active)').x, `USDC lent · ${disp(g.exp.actRecv)} due at maturity`, msg);
    assert.equal(statOf(h, 'Claimable').v, disp(g.exp.claim), msg);
    const ready = g.exp.claimRows > 0;
    assert.equal(statOf(h, 'Claimable').x, `USDC · ${cnt(g.exp.claimMarkets)} market(s)${ready ? ' · ready to claim' : ''}`, msg);
    assert.equal(statOf(h, 'Claimable').cls, ready ? 'v t-warn' : 'v', msg);
    // AC13, AC14: 배너는 합계 > 0일 때만, N은 AC11과 같다.
    const banner = `Repayment is ready to claim in ${cnt(g.exp.claimMarkets)} market(s). It is not paid out automatically.`;
    assert.equal(h.includes(banner), g.exp.claim > 0n, msg);
    assert.equal(h.includes('id="lp-home-go-positions"'), g.exp.claim > 0n, msg);
    assert.equal(h.includes('Repayment is ready'), g.exp.claim > 0n, msg);
  }
});

test('AC22 AC1 AC20 불변식: 마켓·행 순서를 섞거나 다른 기관 행을 빼도 Home HTML이 같고, Home은 4칸 부품 결과를 그대로 담는다', () => {
  const r = rng(42);
  for (const seed of SEEDS) {
    const g = gen(seed);
    const base = lpHome(g.data, LPA);
    const msg = `seed ${seed} ${dump(g)}`;
    assert.equal(lpHome(permuted(r, g.data), LPA), base, `순서 ${msg}`);
    assert.equal(lpHome(onlyMine(g.data), LPA), base, `다른 기관 ${msg}`);
    assert.equal(lpHome(g.data, LPA), base, `같은 입력 ${msg}`);
    assert.ok(base.includes(lpStats(g.data, LPA)), `AC20 ${msg}`);
  }
});

test('AC7 AC11 AC22 불변식: 마켓별로 나눠 구한 잔량·수령 합계의 합은 전체 합계와 같다', () => {
  for (const seed of SEEDS) {
    const g = gen(seed);
    const all = lpSummary(g.data, LPA);
    let open = 0;
    let claim = 0;
    let rows = 0;
    let markets = 0;
    for (const [k, v] of Object.entries(g.data.lps)) {
      const one = lpSummary({ lps: { [k]: v }, lpBal: g.data.lpBal }, LPA);
      open += one.openMicro;
      claim += one.claimMicro;
      rows += one.claimRows;
      markets += one.claimMarkets;
    }
    const msg = `seed ${seed} ${dump(g)}`;
    assert.equal(open, all.openMicro, msg);
    assert.equal(claim, all.claimMicro, msg);
    assert.equal(rows, all.claimRows, msg);
    assert.equal(markets, all.claimMarkets, msg);
  }
});

// 고정 입력: 임의 입력이 잡는 부동소수 경계를 고정해 둔다.
test('AC22 고정: 0.1 + 0.2 잔량과 큰 금액 + 소수 합계', () => {
  const d: LpData = {
    lps: {
      A: [
        { lp: ME, order: { st: 'Open', tot: 0.1, fill: 0 }, sup: 0.1, recv: 0.1, st: 'Matured' },
        { lp: ME, order: { st: 'Partially Filled', tot: 0.3, fill: 0.1 }, sup: 0.2, recv: 0.4, st: 'Matured' },
      ],
      B: [{ lp: ME, order: null, sup: 999999999.499999, recv: 0.000001, st: 'Active' }],
    },
    lpBal: 0,
  };
  const s = lpSummary(d, LPA);
  assert.equal(s.openMicro, 300000);
  assert.equal(lpUnf(d, LPA), 0.3);
  assert.equal(s.claimMicro, 500000);
  const h = lpHome(d, LPA);
  assert.equal(statOf(h, 'Claimable').v, '1');
  assert.equal(statOf(h, 'Positions (active)').v, '999,999,999');
  assert.equal(statOf(h, 'Positions (active)').x, 'USDC lent · 0 due at maturity');
});

// 6장 "자기 행의 order가 null이다": 열린 오퍼에서 빼고 st에 따라 Positions (active) 또는 Claimable에 들어간다.
test('6장 AC8 AC10 AC11: order가 null인 Active, Matured 자기 행은 열린 오퍼에서 빠지고 Positions (active), Claimable에 들어간다', () => {
  const d = structuredClone(SAMPLE) as unknown as { lps: Record<string, LpRow[]>; lpBal: number };
  d.lps['MKT-1120'] = [
    { lp: ME, order: null, sup: 1000, recv: 1010, st: 'Active' },
    { lp: ME, order: null, sup: 0, recv: 5, st: 'Matured' },
  ];
  const h = lpHome(d, LPA);
  assert.equal(statOf(h, 'Open offers').v, '300,000');
  assert.equal(statOf(h, 'Open offers').x, 'USDC not yet taken · 1 open offer(s)');
  assert.equal(statOf(h, 'Positions (active)').v, '1,701,000');
  assert.equal(statOf(h, 'Positions (active)').x, 'USDC lent · 1,718,930 due at maturity');
  assert.equal(statOf(h, 'Claimable').v, '302,455');
  assert.equal(statOf(h, 'Claimable').x, 'USDC · 2 market(s) · ready to claim');
});

test('AC19 AC14: 배너가 없을 때는 머리 → 요약 4칸 → Shortcuts 순서이고 그 사이에 다른 요소가 없다', () => {
  const d = structuredClone(SAMPLE);
  for (const rows of Object.values(d.lps)) for (const x of rows) if (x.lp === ME && x.st === 'Matured') x.recv = 0;
  const h = lpHome(d, LPA);
  const head = h.indexOf('<header class="page-head">');
  const stats = h.indexOf('<div class="stats lp-stats">');
  const sc = h.indexOf('<section class="card lp-sc">');
  assert.ok(head === 0 && stats > head && sc > stats);
  assert.equal(h.slice(stats, sc), lpStats(d, LPA));
  assert.ok(!h.includes('class="banner'));
});

test('AC16 AC19 EX11: 승인 해제 상태에서도 배너가 있는 순서 머리 → 4칸 → 수령 안내 배너 → Shortcuts가 같다', () => {
  const d = structuredClone(SAMPLE);
  for (const x of d.lpList) if (x.inv === LPA.inv) x.st = 'Revoked';
  const h = lpHome(d, LPA);
  const at = [h.indexOf('<header class="page-head">'), h.indexOf('<div class="stats lp-stats">'), h.indexOf('<div class="banner warn'), h.indexOf('<section class="card lp-sc">')];
  assert.ok(at.every((x, i) => x >= 0 && (i === 0 || x > (at[i - 1] ?? -1))), String(at));
  assert.equal((h.match(/class="banner /g) ?? []).length, 1);
});

// R10 AC20 AC19: 4칸 부품은 닫힌 하나의 요소이고, Home의 다음 요소(배너, Shortcuts)가 4칸 격자 안으로 들어가지 않는다.
test('R10 AC20 AC19: lpStats와 lpHome의 div 여닫음이 맞고, 4칸 부품은 하나의 닫힌 .stats 요소다', () => {
  const balanced = (h: string): boolean => {
    let depth = 0;
    for (const m of h.matchAll(/<(\/?)div\b/g)) {
      depth += m[1] ? -1 : 1;
      if (depth < 0) return false;
    }
    return depth === 0;
  };
  const noBanner = structuredClone(SAMPLE);
  for (const rows of Object.values(noBanner.lps)) for (const x of rows) if (x.lp === ME && x.st === 'Matured') x.recv = 0;
  for (const d of [SAMPLE, noBanner]) {
    const part = lpStats(d, LPA);
    assert.ok(balanced(part), part);
    assert.ok(part.startsWith('<div class="stats lp-stats">') && part.endsWith('</div></div></div>'));
    assert.equal(part.match(/<div class="stats lp-stats">([\s\S]*)<\/div>$/)?.[1]?.split('<div class="stat">').length, 5);
    assert.ok(balanced(lpHome(d, LPA)));
  }
});
