// MKT-004 검증 담당 불변식 테스트. 임의 데이터(씨앗 고정)에 대해 스펙에서 따라 나오는 성질을 본다. 실패하면 입력을 출력한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE } from '../web/data/sample.ts';
import { fmt } from '../web/lib/format.ts';
import type { Gate, GateData, GateMemberRow, Liquidator } from '../web/lib/gates.ts';
import { gateMembers, gatePendingFailed, gateRows, gateSync, gateUseCount, isAutoGate, selectedGate } from '../web/lib/gates.ts';
import { gatesHtml } from '../web/views/gates.ts';

function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ROW_ST = ['Member', 'Removed', 'Add failed', 'Removal pending', 'Add pending', 'Removal failed', 'ADD PENDING', 'add Failed', 'Add requested'];
const LIQ_ST = ['Member', 'Removed', 'Suspended'];
const REQ_TYPE = ['liq_add', 'liq_remove', 'mkt_register', 'gate_register', 'vault_register'];
const REQ_ST = ['In Review', 'Approved', 'Rejected'];

type Data = GateData & { gates: Gate[]; enter: GateMemberRow[]; liqs: Liquidator[] };

function pick<T>(r: () => number, xs: readonly T[]): T {
  return xs[Math.floor(r() * xs.length)] as T;
}

function shuffle<T>(r: () => number, xs: readonly T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j] as T, a[i] as T];
  }
  return a;
}

/** 형식이 맞는 임의 데이터(5.1 계약 안). markets · today는 예시 데이터를 쓴다. */
function randomData(seed: number): Data {
  const r = rng(seed);
  const base = structuredClone(SAMPLE) as unknown as Data;
  const kinds = ['Enter', 'Vault', 'Liquidator'];
  const n = Math.floor(r() * 6);
  const gates: Gate[] = [];
  for (let i = 0; i < n; i++) {
    const kind = pick(r, kinds);
    const g: Gate = { id: `G-${i}`, kind, name: `Gate ${i}`, addr: `0xaddr${i}`, st: r() < 0.7 ? 'Registered' : 'Pending' };
    if (r() < 0.6) g.base = Math.floor(r() * 3000);
    if (r() < 0.3) g.initial = r() < 0.5;
    gates.push(g);
  }
  if (r() < 0.5) gates.push({ id: 'EG-01', kind: 'Enter', name: 'Default', addr: '0xdef', st: 'Registered', base: 5 });
  const enter: GateMemberRow[] = [];
  const ids = gates.map((g) => g.id);
  for (let i = 0, m = Math.floor(r() * 12); i < m; i++) {
    const row: GateMemberRow = { inv: `INV-${i}`, wallet: `0xw${i}`, st: pick(r, ROW_ST), reason: '—', req: '—', chain: '—' };
    const x = r();
    if (x < 0.15) row.gate = null;
    else if (x < 0.25) row.gate = '';
    else if (x < 0.35) {
      /* gate 없음 */
    } else if (ids.length > 0) row.gate = pick(r, ids);
    enter.push(row);
  }
  const liqs: Liquidator[] = [];
  for (let i = 0, m = Math.floor(r() * 4); i < m; i++) liqs.push({ n: `L${i}`, addr: `0xl${i}`, st: pick(r, LIQ_ST), added: '—', n30: i, last: '—' });
  const requests = [];
  for (let i = 0, m = Math.floor(r() * 5); i < m; i++)
    requests.push({ type: pick(r, REQ_TYPE), status: pick(r, REQ_ST), target: '', payload: { addr: r() < 0.5 ? `0xl${i}` : 'x', gate: r() < 0.5 ? 'LG-99' : undefined, id: 'MKT-0909' } });
  return { ...base, gates, enter, liqs, requests: requests as unknown as Data['requests'] };
}

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);

function cells(d: Data, g: Gate): [number, string, string] {
  return [gateMembers(g, d), gatePendingFailed(g, d), gateSync(g, d.enter)];
}

test('불변식 AC6 AC8 AC13~AC16: 명단 행 순서를 섞어도 Members · Pending / Failed · Sync가 같다', () => {
  for (const seed of SEEDS) {
    const d = randomData(seed);
    const s = { ...d, enter: shuffle(rng(seed * 7), d.enter) };
    for (const g of d.gates) assert.deepEqual(cells(s, g), cells(d, g), `seed ${seed} ${JSON.stringify(d.gates)} ${JSON.stringify(d.enter)}`);
  }
});

test('불변식 용어 "게이트의 명단 행" AC6: 각 명단 행은 정확히 한 게이트 id(gate 없음 · null · 빈 문자열은 EG-01)에 속한다', () => {
  for (const seed of SEEDS) {
    const d = randomData(seed);
    const auto = d.gates.filter(isAutoGate);
    const uniq = [...new Map(auto.map((g) => [g.id, g])).values()];
    const covered = uniq.reduce((a, g) => a + gateRows(g, d.enter).length, 0);
    const expected = d.enter.filter((row) => uniq.some((g) => g.id === (row.gate === undefined || row.gate === null || row.gate === '' ? 'EG-01' : row.gate))).length;
    assert.equal(covered, expected, `seed ${seed} ${JSON.stringify(d.enter)}`);
    for (const g of uniq) {
      const members = gateRows(g, d.enter).filter((r) => r.st === 'Member').length;
      assert.equal(gateMembers(g, d), (g.base ?? 0) + members, `seed ${seed} ${g.id}`);
    }
  }
});

test('불변식 AC7 AC9 6장: 모든 Liquidator 게이트는 같은 Members와 같은 Pending / Failed(… / 0)를 보인다', () => {
  for (const seed of SEEDS) {
    const d = randomData(seed);
    const lg = [...d.gates.filter((g) => g.kind === 'Liquidator'), { id: 'LG-A', kind: 'Liquidator', name: 'A', addr: '0xa', st: 'Registered' }, { id: 'LG-B', kind: 'Liquidator', name: 'B', addr: '0xb', st: 'Registered' }];
    const vals = lg.map((g) => `${gateMembers(g, d)}|${gatePendingFailed(g, d)}`);
    assert.equal(new Set(vals).size, 1, `seed ${seed} ${JSON.stringify(d.requests)}`);
    assert.match(gatePendingFailed(lg[0] as Gate, d), / \/ 0$/);
    assert.ok(gateMembers(lg[0] as Gate, d) <= d.liqs.length);
  }
});

test('불변식 AC8 AC14: Registered 자동 게이트에 pending · failed 행이 있으면 Out of sync, Synced이면 Pending / Failed는 0 / 0', () => {
  for (const seed of SEEDS) {
    const d = randomData(seed);
    for (const g of d.gates.filter((x) => isAutoGate(x) && x.st === 'Registered')) {
      const pf = gatePendingFailed(g, d);
      const sync = gateSync(g, d.enter);
      assert.ok(sync === 'Synced' || sync === 'Out of sync', `seed ${seed}`);
      if (pf !== '0 / 0') assert.equal(sync, 'Out of sync', `seed ${seed} ${g.id} ${JSON.stringify(gateRows(g, d.enter))}`);
      if (sync === 'Synced') assert.equal(pf, '0 / 0', `seed ${seed} ${g.id}`);
    }
    for (const g of d.gates.filter((x) => x.st !== 'Registered')) assert.equal(gateSync(g, d.enter), '—', `seed ${seed}`);
  }
});

test('불변식 AC10 AC11: Active 포지션을 더하면 Used by는 줄지 않고, 볼트를 빼면 늘지 않는다. 마켓 순서를 섞어도 같다', () => {
  const pool = SAMPLE.markets.map((m) => m.id);
  for (const seed of SEEDS.slice(0, 60)) {
    const r = rng(seed * 13);
    const d = randomData(seed);
    const gs: Gate[] = [...d.gates, ...(SAMPLE.gates as unknown as Gate[])];
    const more = { ...d, positions: [...d.positions, { mkt: pick(r, pool), status: 'Active' }] };
    const fewer = { ...d, vaults: d.vaults.filter(() => r() < 0.5) };
    const mixed = { ...d, markets: shuffle(r, d.markets) };
    for (const g of gs) {
      const n = gateUseCount(g, d);
      assert.ok(gateUseCount(g, more) >= n, `seed ${seed} ${g.id} ${JSON.stringify(more.positions.at(-1))}`);
      assert.ok(gateUseCount(g, fewer) <= n, `seed ${seed} ${g.id}`);
      assert.equal(gateUseCount(g, mixed), n, `seed ${seed} ${g.id}`);
      if (g.kind === 'Vault') assert.ok(n <= d.vaults.length);
      else assert.ok(n <= d.markets.length);
    }
  }
});

const rowsOf = (h: string): string[] => [...h.split('<section class="card gate-card">')[1]!.split('</section>')[0]!.matchAll(/<tbody>([\s\S]*?)<\/tbody>/g)].flatMap((m) => [...(m[1] ?? '').matchAll(/<tr[^>]*>/g)].map((x) => x[0]));

test('불변식 AC1 AC2 AC14 AC19 AC20 AC22 AC23 AC25 AC31: 화면 HTML 성질(같은 입력은 같은 결과)', () => {
  for (const seed of SEEDS) {
    const d = randomData(seed);
    const ids: Array<string | undefined> = [undefined, 'nope', ...d.gates.map((g) => g.id)];
    for (const id of ids) {
      const h = gatesHtml(d, id);
      const ctx = `seed ${seed} sel ${String(id)} ${JSON.stringify(d.gates)} ${JSON.stringify(d.enter)}`;
      assert.equal(h, gatesHtml(structuredClone(d), id), ctx);
      assert.ok(h.includes(`<h2>Gates · ${fmt(d.gates.length, 0)}</h2>`), ctx);
      const sel = selectedGate(d.gates, id);
      const cards = h.split('class="card gate-members"').length - 1;
      assert.equal(cards, sel ? 1 : 0, ctx);
      const trs = d.gates.length === 0 ? [] : rowsOf(h);
      assert.equal(trs.length, d.gates.length, ctx);
      trs.forEach((tr, i) => {
        const g = d.gates[i] as Gate;
        assert.ok(tr.includes(`data-value="${g.id}"`), ctx);
        assert.equal(/\bhl-warn\b/.test(tr), gateSync(g, d.enter) === 'Out of sync', ctx);
      });
      assert.equal((h.match(/aria-selected="true"/g) ?? []).length, sel ? 1 : 0, ctx);
      if (sel && isAutoGate(sel)) {
        assert.ok(h.includes(`Showing recent changes and exceptions. ${fmt(gateMembers(sel, d), 0)} members in total.`), ctx);
        const btn = /<button[^>]*id="gate-retry-sync"[^>]*>/.exec(h)?.[0] ?? '';
        assert.equal(/\bdisabled\b/.test(btn), gateSync(sel, d.enter) !== 'Out of sync', `${ctx} ${btn}`);
        assert.equal(h.includes('Initial load —'), sel.initial === true, ctx);
      }
    }
  }
});
