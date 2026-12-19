// LPS-001 검증 담당 추가 단위 테스트. 요약 · 행 · 해제 대기 판정의 불변식(임의 입력, 씨앗 고정)과 표시 반올림을 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { LpItem, LpRequest, LpSupplyRow, LpsData } from '../web/lib/lps.ts';
import { lendingMText, lendingText, lpStat, lpsSummary } from '../web/lib/lps.ts';
import { lpsHtml } from '../web/views/lps.ts';

// ---- 도우미 ----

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
function shuffle<T>(r: () => number, xs: readonly T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j] as T, a[i] as T];
  }
  return a;
}
/** 천 단위 구분(en-US) — bigint 정수 부분. */
function commas(n: bigint): string {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
/** 소수 6자리 이하 금액을 최소 단위(bigint)와 숫자(sup)로 같이 만든다. 유효 자리 15자리 이하라 숫자 표기가 같은 십진수로 돌아온다. */
function money(r: () => number): { micro: bigint; sup: number } {
  const kind = r();
  let micro: bigint;
  if (kind < 0.3) micro = BigInt(Math.floor(r() * 10_000)) * 100_000_000_000n; // 100,000 USDC 단위
  else if (kind < 0.6) micro = BigInt(Math.floor(r() * 100_000_000)) * 1_000_000n; // 정수 USDC
  else micro = BigInt(Math.floor(r() * 100_000_000)) * 1_000_000n + BigInt(Math.floor(r() * 1_000_000)); // 소수 6자리
  const int = micro / 1_000_000n;
  const frac = (micro % 1_000_000n).toString().padStart(6, '0');
  return { micro, sup: Number(`${int}.${frac}`) };
}

const ORDER_ST = ['Open', 'Partially Filled', 'Filled', 'Cancelled', 'Expired'];
const ROW_ST: Array<string | null> = ['Active', 'Matured', 'Repaid', null, 'Pending'];
const LP_ST = ['Approved', 'Revoked'];
const REQ_TYPES = ['lp_revoke', 'settings', 'lp_register'];
const REQ_STATUS = ['In Review', 'Approved', 'Rejected'];

interface Gen {
  d: LpsData;
  /** 행의 lp 값 → 그 행의 최소 단위 금액. */
  micro: Map<LpSupplyRow, bigint>;
}

function gen(seed: number): Gen {
  const r = rng(seed);
  const n = Math.floor(r() * 7);
  const lpList: LpItem[] = [];
  for (let i = 0; i < n; i++) {
    lpList.push({ inv: `INV-R${seed}-${i}`, name: `Inst ${i}`, show: `Show ${i}`, kyb: '2026-01-01', st: pick(r, LP_ST), wallet: `0x${i}` });
  }
  const keys = [...lpList.map((x) => `${x.inv} · ${x.name}`), 'INV-X · Outsider', 'INV-Y · Other'];
  const micro = new Map<LpSupplyRow, bigint>();
  const lps: Record<string, LpSupplyRow[]> = {};
  const mkts = 1 + Math.floor(r() * 4);
  for (let m = 0; m < mkts; m++) {
    const rows: LpSupplyRow[] = [];
    const k = Math.floor(r() * 8);
    for (let i = 0; i < k; i++) {
      const v = money(r);
      const row: LpSupplyRow = { lp: pick(r, keys), order: r() < 0.3 ? null : { st: pick(r, ORDER_ST) }, sup: v.sup, st: pick(r, ROW_ST) };
      micro.set(row, v.micro);
      rows.push(row);
    }
    lps[`MKT-${m}`] = rows;
  }
  const requests: LpRequest[] = [];
  const q = Math.floor(r() * 5);
  for (let i = 0; i < q; i++) {
    const inv = lpList.length > 0 && r() < 0.8 ? pick(r, lpList).inv : 'INV-NONE';
    requests.push({ type: pick(r, REQ_TYPES), payload: { inv }, status: pick(r, REQ_STATUS) });
  }
  return { d: { lpList, lps, requests }, micro };
}

/** 스펙 용어대로 따로 계산한 기대값(4장 용어, AC2~AC4, AC11). */
function expected(g: Gen): { approved: number; open: number; lentMicro: bigint; per: Map<string, { open: number; lentMicro: bigint }> } {
  const per = new Map<string, { open: number; lentMicro: bigint }>();
  let open = 0;
  let lentMicro = 0n;
  for (const x of g.d.lpList) {
    const key = `${x.inv} · ${x.name}`;
    let o = 0;
    let l = 0n;
    for (const rows of Object.values(g.d.lps)) {
      for (const row of rows) {
        if (row.lp !== key) continue;
        if (row.order !== null && (row.order.st === 'Open' || row.order.st === 'Partially Filled')) o++;
        if (row.st === 'Active' || row.st === 'Matured') l += g.micro.get(row) ?? 0n;
      }
    }
    per.set(x.inv, { open: o, lentMicro: l });
    open += o;
    lentMicro += l;
  }
  return { approved: g.d.lpList.filter((x) => x.st === 'Approved').length, open, lentMicro, per };
}

/** 정확히 절반이면 0에서 먼 쪽(양수는 올림)으로 반올림한 기대 표시(4장 용어 "fmt"). */
function expLendingText(micro: bigint): string {
  return commas((micro + 500_000n) / 1_000_000n);
}
function expLendingMText(micro: bigint): string {
  const q = (micro + 5_000_000_000n) / 10_000_000_000n; // 백분의 일 M 단위
  return `USDC ${commas(q / 100n)}.${(q % 100n).toString().padStart(2, '0')}M`;
}

const textOf = (html: string): string => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
function rowsOf(html: string): string[] {
  const body = /<tbody>([\s\S]*)<\/tbody>/.exec(html)?.[1] ?? '';
  return body.split('</tr>').filter((x) => x.includes('<tr')).map((x) => `${x}</tr>`);
}
const cellTexts = (row: string): string[] => Array.from(row.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)).map((m) => textOf(m[0]));
const statVals = (html: string): string[] => Array.from(html.matchAll(/<div class="v">([^<]*)<\/div>/g)).map((m) => m[1] ?? '');

const SEEDS = Array.from({ length: 300 }, (_, i) => 1000 + i);
const dump = (g: Gen): string => JSON.stringify(g.d);

// ---- 불변식 ----

test('verify AC2 AC3 AC4: 요약은 스펙 용어대로 따로 센 값과 같다(임의 입력 300개)', () => {
  for (const seed of SEEDS) {
    const g = gen(seed);
    const e = expected(g);
    const s = lpsSummary(g.d);
    assert.deepEqual(s, { approved: e.approved, open: e.open, lentMicro: e.lentMicro }, `seed ${seed}: ${dump(g)}`);
    assert.deepEqual(statVals(lpsHtml(g.d)), [String(e.approved), String(e.open), expLendingMText(e.lentMicro)], `seed ${seed}: ${dump(g)}`);
  }
});

test('verify AC3 AC4 AC11: 요약 Open offers · 대여 잔액은 LP별 값의 합과 같다', () => {
  for (const seed of SEEDS) {
    const g = gen(seed);
    const s = lpsSummary(g.d);
    let open = 0;
    let lent = 0n;
    for (const x of g.d.lpList) {
      const p = lpStat(g.d.lps, x);
      open += p.open;
      lent += p.lentMicro;
    }
    assert.equal(s.open, open, `seed ${seed}: ${dump(g)}`);
    assert.equal(s.lentMicro, lent, `seed ${seed}: ${dump(g)}`);
  }
});

test('verify AC2~AC4: lpList 순서와 공급 행 순서 · 마켓 배치를 섞어도 요약이 같다', () => {
  for (const seed of SEEDS) {
    const g = gen(seed);
    const r = rng(seed * 7 + 1);
    const before = lpsSummary(g.d);
    const allRows = shuffle(r, Object.values(g.d.lps).flat());
    const lps: Record<string, LpSupplyRow[]> = {};
    for (const row of allRows) (lps[`M-${Math.floor(r() * 3)}`] ??= []).push(row);
    const mixed: LpsData = { lpList: shuffle(r, g.d.lpList), lps, requests: shuffle(r, g.d.requests) };
    assert.deepEqual(lpsSummary(mixed), before, `seed ${seed}: ${dump(g)}`);
  }
});

test('verify AC3 AC4 5.1: lpList에 없는 lp 값의 공급 행을 더해도 요약과 표가 같다', () => {
  for (const seed of SEEDS) {
    const g = gen(seed);
    const before = lpsHtml(g.d);
    const extra: LpsData = {
      ...g.d,
      lps: { ...g.d.lps, 'MKT-EXTRA': [{ lp: 'INV-ZZ · Ghost', order: { st: 'Open' }, sup: 123456.5, st: 'Active' }, { lp: 'INV-ZZ · Ghost', order: null, sup: 5, st: 'Matured' }] },
    };
    assert.equal(lpsHtml(extra), before, `seed ${seed}: ${dump(g)}`);
  }
});

test('verify AC2 AC12: 요청을 바꿔도 Approved LPs · Open offers · Lending (active)는 같다(해제 대기는 요약에 영향 없음)', () => {
  for (const seed of SEEDS) {
    const g = gen(seed);
    const before = statVals(lpsHtml(g.d));
    const all: LpRequest[] = g.d.lpList.map((x) => ({ type: 'lp_revoke', payload: { inv: x.inv }, status: 'In Review' }));
    assert.deepEqual(statVals(lpsHtml({ ...g.d, requests: all })), before, `seed ${seed}: ${dump(g)}`);
  }
});

test('verify AC5 AC7 AC31: 행 수 = lpList 항목 수 = 카드 제목 건수, 행 순서는 lpList 순서', () => {
  for (const seed of SEEDS) {
    const g = gen(seed);
    const h = lpsHtml(g.d);
    const rows = g.d.lpList.length === 0 ? [] : rowsOf(h);
    assert.equal(rows.length, g.d.lpList.length, `seed ${seed}`);
    assert.ok(h.includes(`<h2>LPs · ${g.d.lpList.length}</h2>`), `seed ${seed}`);
    assert.deepEqual(rows.map((row) => cellTexts(row)[0]), g.d.lpList.map((x) => `${x.inv} · ${x.name}`), `seed ${seed}`);
    if (g.d.lpList.length === 0) assert.ok(h.includes('No results'), `seed ${seed}`);
  }
});

test('verify AC9~AC14: 행마다 Shown · Enter Gate · Open offers · Lending · Status · 조작 열이 스펙 규칙과 같다', () => {
  for (const seed of SEEDS) {
    const g = gen(seed);
    const e = expected(g);
    const rows = g.d.lpList.length === 0 ? [] : rowsOf(lpsHtml(g.d));
    g.d.lpList.forEach((x, i) => {
      const c = cellTexts(rows[i] ?? '');
      const p = e.per.get(x.inv) ?? { open: -1, lentMicro: -1n };
      const pending = g.d.requests.some((q) => q.type === 'lp_revoke' && q.payload['inv'] === x.inv && q.status === 'In Review');
      const approved = x.st === 'Approved';
      const msg = `seed ${seed} ${x.inv}: ${dump(g)}`;
      assert.equal(c[1], approved ? x.show : 'Not shown', msg);
      assert.equal(c[4], approved ? 'Member' : 'Removed', msg);
      assert.equal(c[5], String(p.open), msg);
      assert.equal(c[6], expLendingText(p.lentMicro), msg);
      assert.equal(c[7], pending ? 'Revoke pending' : x.st, msg);
      assert.equal(c[8], approved && !pending ? 'Revoke' : '', msg);
    });
  }
});

test('verify AC2~AC14: 같은 입력은 같은 화면을 낸다', () => {
  for (const seed of SEEDS.slice(0, 50)) {
    assert.equal(lpsHtml(gen(seed).d), lpsHtml(gen(seed).d), `seed ${seed}`);
  }
});

// ---- 표시 반올림(AC4, AC11, AC17, Q8) ----

test('verify AC4 AC11: 표시 반올림은 정확히 절반이면 0에서 먼 쪽, 그 밖은 가까운 쪽(임의 최소 단위 값)', () => {
  const r = rng(42);
  for (let i = 0; i < 2000; i++) {
    const micro = BigInt(Math.floor(r() * 1e9)) * 1_000_000n + BigInt(Math.floor(r() * 1e6));
    assert.equal(lendingText(micro), expLendingText(micro), `micro ${micro}`);
    assert.equal(lendingMText(micro), expLendingMText(micro), `micro ${micro}`);
  }
});

test('verify AC4 AC11: 반올림 경계 고정 값', () => {
  // 행 Lending: fmt(대여액, 0)
  assert.equal(lendingText(0n), '0');
  assert.equal(lendingText(499_999n), '0');
  assert.equal(lendingText(500_000n), '1');
  assert.equal(lendingText(2_000_000_500_000n), '2,000,001');
  assert.equal(lendingText(999_999_499_999n), '999,999');
  assert.equal(lendingText(999_999_500_000n), '1,000,000');
  // 요약: fmt(합 / 1,000,000, 2)
  assert.equal(lendingMText(0n), 'USDC 0.00M');
  assert.equal(lendingMText(4_994_999_999_999n), 'USDC 4.99M');
  assert.equal(lendingMText(4_995_000_000_000n), 'USDC 5.00M');
  assert.equal(lendingMText(999_999_995_000_000_000n), 'USDC 1,000,000.00M');
  assert.equal(lendingMText(5_000_000_000n), 'USDC 0.01M');
  assert.equal(lendingMText(4_999_999_999n), 'USDC 0.00M');
});

test('verify AC4 Q8: 반올림은 표시할 때 한 번만 한다(행마다 반올림해 더하지 않는다)', () => {
  // 행 3개가 각각 0.4 USDC: 행마다 반올림하면 0, 합을 반올림하면 1(1.2 → 1). 요약 M 단위: 3 × 1,666.67 = 5,000.01 → 0.01M
  const d: LpsData = {
    lpList: [{ inv: 'INV-A', name: 'A', show: 'A', kyb: 'k', st: 'Approved', wallet: 'w' }],
    lps: {
      M1: [
        { lp: 'INV-A · A', order: null, sup: 0.4, st: 'Active' },
        { lp: 'INV-A · A', order: null, sup: 0.4, st: 'Matured' },
      ],
      M2: [{ lp: 'INV-A · A', order: null, sup: 0.4, st: 'Active' }],
    },
    requests: [],
  };
  assert.equal(cellTexts(rowsOf(lpsHtml(d))[0] ?? '')[6], '1');
  const d2: LpsData = {
    ...d,
    lps: {
      M1: [
        { lp: 'INV-A · A', order: null, sup: 1666.67, st: 'Active' },
        { lp: 'INV-A · A', order: null, sup: 1666.67, st: 'Active' },
        { lp: 'INV-A · A', order: null, sup: 1666.67, st: 'Matured' },
      ],
    },
  };
  assert.equal(statVals(lpsHtml(d2))[2], 'USDC 0.01M');
  assert.equal(lpsSummary(d2).lentMicro, 5_000_010_000n);
});
