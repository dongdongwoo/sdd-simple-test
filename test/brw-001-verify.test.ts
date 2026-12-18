// BRW-001 검증 담당 단위 테스트. 임의 입력에 대한 불변식과 예시 행을 스펙에서 따로 계산한 값과 맞춰 본다.
// 불변식 테스트는 난수 씨앗을 고정하고, 실패하면 그 입력을 메시지에 담는다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE } from '../web/data/sample.ts';
import type { BrwData, BrwFilter, BrwMarket, BrwPosition } from '../web/lib/borrow.ts';
import { defaultFilter, filterPositions, gradeCards, gradeOfPosition, marketOptions, visiblePositions } from '../web/lib/borrow.ts';
import { borrowHtml, borrowResultsHtml } from '../web/views/borrow.ts';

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

const unesc = (s: string): string =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = (s: string): string => unesc(s.replace(/<br>/g, '\n').replace(/<[^>]+>/g, '')).trim();

/** 표의 행: id와 칸 글자. 표 순서 그대로. */
function tableRows(html: string): Array<{ id: string; cells: string[] }> {
  return (html.match(/<tr class="click[^"]*"[^>]*>.*?<\/tr>/g) ?? []).map((tr) => ({
    id: unesc(/data-value="([^"]+)"/.exec(tr)?.[1] ?? ''),
    cells: (tr.match(/<td[^>]*>.*?<\/td>/g) ?? []).map((td) => text(td)),
  }));
}
function cardTexts(d: BrwData, filter: BrwFilter): string[] {
  const h = borrowHtml({ data: d, tab: 'All', filter });
  return (h.match(/<button type="button" class="stat[^"]*"[^>]*>.*?<\/button>/g) ?? []).map((b) =>
    (b.match(/<span[^>]*>(.*?)<\/span>/g) ?? []).map((s) => text(s)).join(' | '),
  );
}

/** 스펙(AC37)의 표시 반올림을 따로 구현한다: 정확한 유리수 num/den(den > 0)을 소수 digits자리, 절반은 0에서 먼 쪽, 0이면 부호 없음, 천 단위 구분. */
function show(num: bigint, den: bigint, digits: number): string {
  const neg = num < 0n;
  const a = neg ? -num : num;
  const s = a * 10n ** BigInt(digits);
  let q = s / den;
  if ((s % den) * 2n >= den) q += 1n;
  const str = q.toString().padStart(digits + 1, '0');
  const int = digits ? str.slice(0, -digits) : str;
  const frac = digits ? `.${str.slice(-digits)}` : '';
  const body = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + frac;
  return neg && q !== 0n ? `-${body}` : body;
}

const U = 1_000_000n; // 소수 6자리 최소 단위
const num = (micro: bigint): number => Number(micro) / 1e6;

/** 임의 입력 하나. 숫자는 최소 단위 정수(BigInt)를 함께 갖고 다녀 기대값을 정확히 계산한다. */
interface Case {
  data: BrwData;
  qtyU: Map<string, bigint>;
  debtU: Map<string, bigint>;
  priceU: Record<string, bigint>;
}

const COLS = ['ACRED', 'BUIDL', 'tAAPL'];
const MATS = ['2026-11-16', '2026-11-17', '2026-11-18', '2026-12-31', '2027-03-09'];
const STATUSES = ['Active', 'Active', 'Active', 'Repaid', 'Liquidated'];

function makeCase(seed: number): Case {
  const r = rng(seed);
  const pick = <T>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)] as T;
  const int = (n: number): bigint => BigInt(Math.floor(r() * n));
  const priceU: Record<string, bigint> = {};
  for (const c of COLS) priceU[c] = r() < 0.08 ? 0n : (1n + int(300)) * 10_000n + (r() < 0.5 ? int(10_000) : 0n);
  const collat = COLS.map((a) => {
    const max = 20 + Math.floor(r() * 30);
    return { a, max, a1: max + Math.floor(r() * 15), feed: a === 'tAAPL' ? '24/5' : undefined };
  });
  const markets: BrwMarket[] = [];
  const nm = 2 + Math.floor(r() * 4);
  for (let i = 0; i < nm; i++) {
    markets.push({ id: `MKT-${i}`, col: pick(COLS), mat: pick(MATS), lltv: 40 + Math.floor(r() * 61), status: r() < 0.15 ? 'Unregistered' : 'Active' });
  }
  const qtyU = new Map<string, bigint>();
  const debtU = new Map<string, bigint>();
  const positions: BrwPosition[] = [];
  const np = Math.floor(r() * 14);
  for (let i = 0; i < np; i++) {
    const m = pick(markets);
    const c = collat.find((x) => x.a === m.col)!;
    const id = `POS-${String(i).padStart(3, '0')}${r() < 0.3 ? 'a' : 'B'}`;
    const q = r() < 0.1 ? 0n : r() < 0.5 ? (1n + int(5000)) * U : 1n + int(5_000_000_000);
    const p = priceU[m.col] as bigint;
    let dU: bigint;
    const mode = r();
    if (mode < 0.1) dU = 0n;
    else if (mode < 0.45 && q % U === 0n && p % 100n === 0n) {
      // 경계값 정확히: debt × 100 = 평가액 × k (k는 lltv, a1, max 중 하나)
      const k = BigInt(pick([m.lltv, c.a1, c.max]));
      dU = ((q / U) * p * k) / 100n;
    } else dU = int(Number(q === 0n ? 5_000_000_000n : (q * (p === 0n ? U : p)) / U)) + int(1000);
    qtyU.set(id, q);
    debtU.set(id, dU);
    positions.push({
      id,
      inv: `INV-${pick(['0201', '0150', '0233'])}`,
      name: pick(['Investor B', 'Investor E', 'investor c']),
      hold: r() < 0.3,
      mkt: m.id,
      qty: num(q),
      debt: num(dU),
      rate: r() < 0.2 ? 0 : 8 + Math.floor(r() * 20) / 10,
      status: pick(STATUSES),
      liqN: Math.floor(r() * 3),
    });
  }
  const price: Record<string, number> = {};
  for (const c of COLS) price[c] = num(priceU[c] as bigint);
  const data: BrwData = {
    today: SAMPLE.today,
    price,
    oracleDelay: { ...SAMPLE.oracleDelay },
    oraclePaused: { ...SAMPLE.oraclePaused },
    equityOpen: r() < 0.5,
    collat,
    markets,
    positions,
  };
  return { data, qtyU, debtU, priceU };
}

/** 스펙 AC5, AC6에서 따로 구한 Grade. */
function expGrade(c: Case, p: BrwPosition): string | null {
  const d = c.debtU.get(p.id) as bigint;
  if (p.status !== 'Active' || d <= 0n) return null;
  const m = c.data.markets.find((x) => x.id === p.mkt)!;
  const col = c.data.collat.find((x) => x.a === m.col)!;
  const v = (c.qtyU.get(p.id) as bigint) * (c.priceU[m.col] as bigint); // 평가액 × 10^12
  const lhs = d * 100n * U; // debt × 100 × 10^12
  const matured = m.mat <= c.data.today.slice(0, 10);
  if (v === 0n || lhs >= v * BigInt(m.lltv) || matured) return 'Liquidatable';
  if (lhs >= v * BigInt(col.a1)) return 'Caution';
  if (lhs > v * BigInt(col.max)) return 'Normal';
  return 'Safe';
}

/** 청산가와 현재 가격의 차이 %(AC24)를 유리수로: 없으면 null. */
function expGap(c: Case, p: BrwPosition): { n: bigint; d: bigint } | null {
  const dU = c.debtU.get(p.id) as bigint;
  const q = c.qtyU.get(p.id) as bigint;
  const m = c.data.markets.find((x) => x.id === p.mkt)!;
  const pr = c.priceU[m.col] as bigint;
  if (dU <= 0n || q * pr === 0n) return null;
  const L = BigInt(m.lltv);
  return { n: (dU * 100n * U - pr * q * L) * 100n, d: pr * q * L };
}

/** 스펙 AC29의 기대 순서: ① Active·debt>0·평가액 0 ② 청산가 있음(거리 오름차순 = 차이 % 내림차순) ③ 그 밖. 같은 값은 배열 순서. */
function expOrder(c: Case, list: readonly BrwPosition[]): string[] {
  const g0: BrwPosition[] = [];
  const g1: Array<{ p: BrwPosition; gap: { n: bigint; d: bigint } }> = [];
  const g2: BrwPosition[] = [];
  for (const p of list) {
    const gap = expGap(c, p);
    if (gap) g1.push({ p, gap });
    else if (p.status === 'Active' && (c.debtU.get(p.id) as bigint) > 0n) g0.push(p);
    else g2.push(p);
  }
  // 삽입 정렬(안정): 차이 %가 큰 쪽(청산가에 가까운 쪽)이 앞
  const sorted: typeof g1 = [];
  for (const x of g1) {
    let i = sorted.length;
    while (i > 0) {
      const y = sorted[i - 1]!;
      if (y.gap.n * x.gap.d < x.gap.n * y.gap.d) i--;
      else break;
    }
    sorted.splice(i, 0, x);
  }
  return [...g0.map((p) => p.id), ...sorted.map((x) => x.p.id), ...g2.map((p) => p.id)];
}

const describe = (c: Case): string =>
  JSON.stringify({ price: c.data.price, collat: c.data.collat, markets: c.data.markets, equityOpen: c.data.equityOpen, positions: c.data.positions.map((p) => [p.id, p.mkt, p.qty, p.debt, p.status]) });

const SEEDS = Array.from({ length: 300 }, (_, i) => 20261216 + i);

// ---- 불변식 ----

test('verify AC4 AC5 AC6 AC22 AC23 AC24 AC37 불변식: 임의 입력의 행마다 Collateral · Debt · LTV · Liq. price · Grade 칸이 정확한 계산과 같다', () => {
  for (const seed of SEEDS) {
    const c = makeCase(seed);
    const rows = tableRows(borrowResultsHtml({ data: c.data, filter: defaultFilter() }));
    for (const p of c.data.positions) {
      const r = rows.find((x) => x.id === p.id);
      assert.ok(r, `seed ${seed} ${p.id} 행 없음 ${describe(c)}`);
      const m = c.data.markets.find((x) => x.id === p.mkt)!;
      const q = c.qtyU.get(p.id) as bigint;
      const dU = c.debtU.get(p.id) as bigint;
      const pr = c.priceU[m.col] as bigint;
      const v = q * pr;
      const g = expGrade(c, p);
      const gap = expGap(c, p);
      const ltv = dU > 0n && v > 0n ? `${show(dU * 100n * U, v, 1)}%` : '—';
      const liq = gap ? `${show(dU * 100n, q * BigInt(m.lltv), 3)} · ${show(gap.n, gap.d, 1)}%` : '—';
      const want = [`${show(q, U, 0)} · ${show(v, U * U, 0)} USD`, show(dU, U, 2), ltv, liq];
      const msg = `seed ${seed} ${p.id} ${describe(c)}`;
      assert.deepEqual([r.cells[4], r.cells[5], r.cells[6], r.cells[7]], want, msg);
      const gradeCell = r.cells[8] ?? '';
      if (g === null) assert.equal(gradeCell, '—', msg);
      else assert.equal(gradeCell.split(' ')[0], g, msg);
      assert.equal(gradeOfPosition(p, c.data), g, msg);
    }
  }
});

test('verify AC29 불변식: 표 순서는 묶음 ① · ② · ③과 정확한 거리 오름차순, 같은 값은 배열 순서다', () => {
  for (const seed of SEEDS) {
    const c = makeCase(seed);
    const got = tableRows(borrowResultsHtml({ data: c.data, filter: defaultFilter() })).map((x) => x.id);
    assert.deepEqual(got, expOrder(c, c.data.positions), `seed ${seed} ${describe(c)}`);
  }
});

test('verify AC29 불변식: 같은 입력은 같은 결과이고, 정렬 결과를 다시 넣어도 순서가 같다', () => {
  for (const seed of SEEDS.slice(0, 100)) {
    const c = makeCase(seed);
    const a = visiblePositions(c.data, defaultFilter()).map((p) => p.id);
    const b = visiblePositions(c.data, defaultFilter()).map((p) => p.id);
    assert.deepEqual(a, b, `seed ${seed}`);
    const resorted = visiblePositions({ ...c.data, positions: visiblePositions(c.data, defaultFilter()) }, defaultFilter()).map((p) => p.id);
    assert.deepEqual(resorted, a, `seed ${seed} ${describe(c)}`);
  }
});

function randomFilter(r: () => number, c: Case): BrwFilter {
  const pick = <T>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)] as T;
  const sub = (s: string): string => {
    const i = Math.floor(r() * s.length);
    const j = i + Math.floor(r() * (s.length - i + 1));
    const t = s.slice(i, j);
    return (r() < 0.3 ? ' ' : '') + (r() < 0.5 ? t.toUpperCase() : t.toLowerCase()) + (r() < 0.3 ? '  ' : '');
  };
  const ps = c.data.positions;
  const anyP = ps.length ? pick(ps) : null;
  return {
    q: r() < 0.5 || !anyP ? '' : sub(anyP.id),
    inv: r() < 0.5 || !anyP ? '' : sub(anyP.inv + anyP.name),
    mk: r() < 0.5 ? 'All' : pick(['All', ...marketOptions(c.data.markets).map((o) => o.label)]),
    gr: pick(['All', 'All', 'Safe', 'Normal', 'Caution', 'Liquidatable']),
    st: pick(['All', 'All', 'Active', 'Repaid', 'Liquidated']),
  };
}

test('verify AC12~AC17 AC30 불변식: 필터 결과는 전체의 부분집합이고 조건 하나씩 건 결과의 교집합이며, 제목 건수는 행 수와 같다', () => {
  const r = rng(77);
  for (const seed of SEEDS) {
    const c = makeCase(seed);
    for (let k = 0; k < 4; k++) {
      const fl = randomFilter(r, c);
      const msg = `seed ${seed} filter ${JSON.stringify(fl)} ${describe(c)}`;
      const all = c.data.positions.map((p) => p.id);
      const got = filterPositions(c.data.positions, fl, c.data).map((p) => p.id);
      for (const id of got) assert.ok(all.includes(id), msg);
      const d = defaultFilter();
      const singles = (['q', 'inv', 'mk', 'gr', 'st'] as const).map((key) => new Set(filterPositions(c.data.positions, { ...d, [key]: fl[key] }, c.data).map((p) => p.id)));
      const inter = all.filter((id) => singles.every((s) => s.has(id)));
      assert.deepEqual(got, inter, msg);
      // 각 조건의 뜻(AC12~AC16)을 따로 확인한다
      const mkId = marketOptions(c.data.markets).find((o) => o.label === fl.mk)?.id;
      const want = c.data.positions
        .filter(
          (p) =>
            p.id.toLowerCase().includes(fl.q.trim().toLowerCase()) &&
            (p.inv + p.name).toLowerCase().includes(fl.inv.trim().toLowerCase()) &&
            (fl.mk === 'All' || p.mkt === mkId) &&
            (fl.gr === 'All' || expGrade(c, p) === fl.gr) &&
            (fl.st === 'All' || p.status === fl.st),
        )
        .map((p) => p.id);
      assert.deepEqual(got, want, msg);
      const html = borrowResultsHtml({ data: c.data, filter: fl });
      const rows = tableRows(html).map((x) => x.id);
      assert.equal(/<h2>(.*?)<\/h2>/.exec(html)?.[1], `Positions · ${rows.length}`, msg);
      assert.deepEqual(rows, expOrder(c, filterPositions(c.data.positions, fl, c.data)), msg);
      if (rows.length === 0) assert.match(html, /No results/, msg);
    }
  }
});

test('verify AC8 AC9 AC37 불변식: 카드 건수 합은 Grade가 있는 포지션 수, 금액은 debt 정확한 합의 표시 반올림이고 필터와 무관하다', () => {
  const r = rng(99);
  for (const seed of SEEDS) {
    const c = makeCase(seed);
    const order = ['Safe', 'Normal', 'Caution', 'Liquidatable'];
    const want = order.map((g) => {
      const ps = c.data.positions.filter((p) => expGrade(c, p) === g);
      const sum = ps.reduce((s, p) => s + (c.debtU.get(p.id) as bigint), 0n);
      return `${g} | ${ps.length} | USDC ${show(sum, U, 0)}`;
    });
    const msg = `seed ${seed} ${describe(c)}`;
    assert.deepEqual(cardTexts(c.data, defaultFilter()), want, msg);
    assert.deepEqual(cardTexts(c.data, randomFilter(r, c)), want, msg);
    const cards = gradeCards(c.data);
    assert.equal(
      cards.reduce((s, x) => s + x.count, 0),
      c.data.positions.filter((p) => p.status === 'Active' && (c.debtU.get(p.id) as bigint) > 0n).length,
      msg,
    );
  }
});

test('verify AC15 불변식: Grade 4개로 각각 거른 결과의 합집합은 Grade가 있는 포지션 전체이고 서로 겹치지 않는다', () => {
  for (const seed of SEEDS.slice(0, 150)) {
    const c = makeCase(seed);
    const seen: string[] = [];
    for (const g of ['Safe', 'Normal', 'Caution', 'Liquidatable']) seen.push(...filterPositions(c.data.positions, { ...defaultFilter(), gr: g }, c.data).map((p) => p.id));
    const withGrade = c.data.positions.filter((p) => expGrade(c, p) !== null).map((p) => p.id);
    assert.deepEqual([...seen].sort(), [...withGrade].sort(), `seed ${seed} ${describe(c)}`);
  }
});

// ---- 고정 입력(예시 행) ----

function sample(): BrwData & { positions: BrwPosition[]; markets: BrwMarket[] } {
  return structuredClone(SAMPLE) as unknown as BrwData & { positions: BrwPosition[]; markets: BrwMarket[] };
}
const ids = (d: BrwData): string[] => tableRows(borrowResultsHtml({ data: d, filter: defaultFilter() })).map((x) => x.id);
const rowOf = (d: BrwData, id: string): string[] => tableRows(borrowResultsHtml({ data: d, filter: defaultFilter() })).find((x) => x.id === id)?.cells ?? [];

test('verify EX24 AC5 AC8 AC29: POS-0102 qty 0이면 맨 앞, 카드 Safe 2 · 19,300 / Liquidatable 2 · 3,700', () => {
  const d = sample();
  d.positions.find((p) => p.id === 'POS-0102')!.qty = 0;
  assert.deepEqual(ids(d), ['POS-0102', 'POS-0091', 'POS-0066', 'POS-0061', 'POS-0084', 'POS-0110', 'POS-0077', 'POS-0070']);
  assert.deepEqual(rowOf(d, 'POS-0102').slice(4, 9), ['0 · 0 USD', '1,000.00', '—', '—', 'Liquidatable']);
  assert.deepEqual(cardTexts(d, defaultFilter()), ['Safe | 2 | USDC 19,300', 'Normal | 0 | USDC 0', 'Caution | 3 | USDC 19,955', 'Liquidatable | 2 | USDC 3,700']);
});

test('verify EX25 AC24 AC29: Liquidated · debt 500 · qty 100은 두 번째, qty 0이면 맨 뒤', () => {
  const d = sample();
  const p = d.positions.find((x) => x.id === 'POS-0070')!;
  p.status = 'Liquidated';
  p.debt = 500;
  assert.equal(ids(d).at(-1), 'POS-0070');
  assert.deepEqual(rowOf(d, 'POS-0070').slice(5, 9), ['500.00', '—', '—', '—']);
  p.qty = 100;
  assert.deepEqual(ids(d), ['POS-0091', 'POS-0070', 'POS-0066', 'POS-0061', 'POS-0084', 'POS-0110', 'POS-0077', 'POS-0102']);
  assert.deepEqual(rowOf(d, 'POS-0070').slice(4, 9), ['100 · 912 USD', '500.00', '54.8%', '9.091 · -0.3%', '—']);
});

test('verify EX31 AC8 AC29 AC37: debt 4099.44는 Normal 1 · USDC 4,099, 순서는 EX2와 같다', () => {
  const d = sample();
  d.positions.find((x) => x.id === 'POS-0084')!.debt = 4099.44;
  assert.deepEqual(ids(d), ['POS-0091', 'POS-0066', 'POS-0061', 'POS-0084', 'POS-0110', 'POS-0077', 'POS-0102', 'POS-0070']);
  assert.deepEqual(rowOf(d, 'POS-0084').slice(6, 9), ['45.0%', '7.454 · -18.3%', 'Normal']);
  assert.deepEqual(cardTexts(d, defaultFilter()), ['Safe | 3 | USDC 20,300', 'Normal | 1 | USDC 4,099', 'Caution | 2 | USDC 15,351', 'Liquidatable | 1 | USDC 2,700']);
});

test('verify EX20 AC5 AC8 AC21: 만기 지난 MKT-1031의 Active 포지션은 D+17 · 30.0% · Liquidatable, 카드 +1 · +2,736', () => {
  const d = sample();
  const base = d.positions[0]!;
  d.positions.push({ ...base, id: 'POS-9001', mkt: 'MKT-1031', qty: 1000, debt: 2736, status: 'Active', liqN: 0 });
  const r = rowOf(d, 'POS-9001');
  assert.equal(r[3], 'ACRED · 10-31 · D+17');
  assert.equal(r[6], '30.0%');
  assert.equal((r[8] ?? '').split(' ')[0], 'Liquidatable');
  assert.equal(cardTexts(d, defaultFilter())[3], 'Liquidatable | 2 | USDC 5,436');
});

test('verify EX29 AC14: MKT-1209B를 더하면 선택지에 id가 붙고 MKT-1209B는 0건, MKT-1209는 POS-0091 · POS-0084', () => {
  const d = sample();
  const i = d.markets.findIndex((m) => m.id === 'MKT-1209');
  d.markets.splice(i + 1, 0, { ...d.markets[i]!, id: 'MKT-1209B', lltv: 60, status: 'Active' });
  assert.deepEqual(['All', ...marketOptions(d.markets).map((o) => o.label)], [
    'All',
    'ACRED · 2026-10-31',
    'tAAPL · 2026-12-31',
    'ACRED · 2026-11-20',
    'ACRED · 2026-12-09 · MKT-1209',
    'ACRED · 2026-12-09 · MKT-1209B',
    'ACRED · 2027-03-09',
    'BUIDL · 2027-03-09',
  ]);
  const by = (mk: string): string[] => tableRows(borrowResultsHtml({ data: d, filter: { ...defaultFilter(), mk } })).map((x) => x.id);
  assert.deepEqual(by('ACRED · 2026-12-09 · MKT-1209'), ['POS-0091', 'POS-0084']);
  assert.deepEqual(by('ACRED · 2026-12-09 · MKT-1209B'), []);
});

test('verify 6장 특수 문자: 입력 값 `<b>"&` 는 글자 그대로 비교하고 결과 HTML에 태그로 들어가지 않는다', () => {
  const d = sample();
  d.positions[0]!.name = 'A<b>"&x';
  const fl = { ...defaultFilter(), inv: '<b>"&' };
  const html = borrowResultsHtml({ data: d, filter: fl });
  assert.deepEqual(tableRows(html).map((x) => x.id), ['POS-0091']);
  assert.ok(!html.includes('<b>'));
  const page = borrowHtml({ data: d, tab: 'All', filter: fl });
  assert.ok(page.includes('value="&lt;b&gt;&quot;&amp;"'));
});
