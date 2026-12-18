// MKT-005 검증 담당 단위 테스트. Retry sync · 청산자 수 판정 · 입력 정리 · 두 제출 함수의 불변식(씨앗 고정 임의 입력)과
// 개발 담당 테스트가 약한 항목(EX2 행 이름 대조, AC33 · AC34의 LG-02 대상, AC44의 Registered가 아닌 여러 상태)을 검사한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LIQ_INST, RT, SAMPLE } from '../web/data/sample.ts';
import type { AppState } from '../web/lib/state.ts';
import { auditTime, createState } from '../web/lib/state.ts';
import { activeLiqCount, canRemoveLiq, cleanInput, liqGate, retrySync, submitAddLiq, submitRemoveLiq } from '../web/lib/gateActions.ts';
import type { ActGate, ActLiq, ActMemberRow, LiqInst } from '../web/lib/gateActions.ts';
import type { GateData } from '../web/lib/gates.ts';
import { gatesHtml } from '../web/views/gates.ts';
import { approveRequest } from '../web/lib/review.ts';

const NOW = Date.parse('2026-12-18T03:04:05Z');
const AT = auditTime(SAMPLE.today, NOW);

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
const shuffle = <T>(r: () => number, xs: readonly T[]): T[] => {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j] as T, a[i] as T];
  }
  return a;
};

function st(): AppState {
  return createState();
}
const gates = (s: AppState): ActGate[] => s.data.gates;
const enter = (s: AppState): Array<ActMemberRow & { inv?: string }> => s.data.enter;
const liqs = (s: AppState): ActLiq[] => s.data.liqs;
const inst = (i: number): LiqInst => {
  const x = LIQ_INST[i];
  if (!x) throw new Error(String(i));
  return x;
};

const ROW_ST = ['Member', 'Removed', 'Add pending', 'Removal pending', 'Add failed', 'Removal failed'];
const ROW_NOW = ['ok', 'remove', 'kyc', ''];
const ROW_GATE: Array<string | null | undefined> = ['EG-01', 'VG-01', 'EG-09', undefined, null, ''];

// ---- Retry sync 불변식 ----

test('AC1 AC3 AC4 AC5 AC6 AC7 AC10 AC11 AC12 불변식: 임의 명단에서 선택 게이트의 Member · Removed가 아닌 행만 now대로 확정되고 나머지는 그대로다', () => {
  const r = rng(5005);
  for (let k = 0; k < 200; k++) {
    const s = st();
    gates(s).push({ id: 'EG-09', kind: 'Enter', name: 'Extra Enter 09', st: 'Registered', initial: r() < 0.5 });
    const rows = enter(s);
    rows.length = 0;
    const n = Math.floor(r() * 8);
    for (let i = 0; i < n; i++) {
      const row: ActMemberRow & { inv: string; wallet: string } = { inv: `INV-${i}`, wallet: `0x${i}`, st: pick(r, ROW_ST), req: `r${i}`, chain: `c${i}`, now: pick(r, ROW_NOW) };
      const g = pick(r, ROW_GATE);
      if (g !== undefined) row.gate = g;
      rows.push(row);
    }
    const gid = pick(r, ['EG-01', 'VG-01', 'EG-09']);
    const before = structuredClone(s.data);
    const res = retrySync(s, gid, NOW);
    const input = JSON.stringify({ gid, rows: before.enter });
    assert.ok(res, input);
    const g = before.gates.find((x) => x.id === gid) as ActGate;
    // AC1: Tx 한 건, seq.tx + 1
    assert.equal(s.data.txs.length, before.txs.length + 1, input);
    assert.equal(s.data.seq.tx, before.seq.tx + 1, input);
    assert.equal(s.data.txs[0]?.id, `TX-${before.seq.tx}`, input);
    assert.deepEqual(s.data.txs.slice(1), before.txs, input);
    // AC7: 감사 기록 한 건
    assert.equal(s.data.audit.length, before.audit.length + 1, input);
    assert.equal(s.data.audit[0]?.target, g.name, input);
    // 요청 · 청산자 · seq.req는 바뀌지 않는다
    assert.deepEqual(s.data.requests, before.requests, input);
    assert.deepEqual(s.data.liqs, before.liqs, input);
    assert.equal(s.data.seq.req, before.seq.req, input);
    // AC3~AC6, AC10, AC11
    before.enter.forEach((b: ActMemberRow, i: number) => {
      const a = s.data.enter[i];
      const mine = (b.gate || 'EG-01') === gid;
      if (!mine || b.st === 'Member' || b.st === 'Removed') assert.deepEqual(a, b, `${input} #${i}`);
      else assert.deepEqual(a, { ...b, st: b.now === 'ok' ? 'Member' : 'Removed', req: AT, chain: AT }, `${input} #${i}`);
    });
    // AC12: 재시도한 게이트의 initial만 꺼지고 base와 다른 게이트는 그대로
    before.gates.forEach((bg: ActGate & { base?: number }, i: number) => {
      const ag = s.data.gates[i] as ActGate & { base?: number };
      if (bg.id === gid && bg.initial) assert.deepEqual(ag, { ...bg, initial: false }, input);
      else assert.deepEqual(ag, bg, input);
    });
    // 같은 게이트를 한 번 더 재시도해도 명단 행은 더 바뀌지 않는다(AC5: 모두 Member · Removed)
    const after1 = structuredClone(s.data.enter);
    retrySync(s, gid, NOW + 60_000);
    assert.deepEqual(s.data.enter, after1, input);
  }
});

test('EX2: EX1 직후 enter 행을 inv로 대조한다', () => {
  const s = st();
  retrySync(s, 'EG-01', NOW);
  const by = (inv: string, gate?: string): ActMemberRow => {
    const x = enter(s).find((r) => (r.inv ?? '').startsWith(inv) && (gate === undefined || (r.gate || 'EG-01') === gate));
    if (!x) throw new Error(inv);
    return x;
  };
  for (const inv of ['INV-0240', 'INV-L002']) assert.deepEqual([by(inv).st, by(inv).req, by(inv).chain], ['Removed', AT, AT], inv);
  assert.deepEqual([by('INV-0201').st, by('INV-0201').req, by('INV-0201').chain], ['Member', AT, AT]);
  const orig = (inv: string, gate: string): unknown =>
    SAMPLE.enter.find((r: ActMemberRow & { inv?: string }) => (r.inv ?? '').startsWith(inv) && (r.gate || 'EG-01') === gate);
  assert.deepEqual(by('INV-0233', 'EG-01'), orig('INV-0233', 'EG-01'));
  assert.deepEqual(by('INV-0176', 'VG-01'), orig('INV-0176', 'VG-01'));
  assert.deepEqual(by('INV-0233', 'VG-01'), orig('INV-0233', 'VG-01'));
});

// ---- 청산자 수 판정 불변식 ----

test('AC25 AC26 불변식: 활성 청산자 수는 순서 · gate와 관계없이 Member 행 수이고, [Remove] 모달은 2명 이상일 때만 열린다', () => {
  const r = rng(26);
  for (let k = 0; k < 300; k++) {
    const n = Math.floor(r() * 6);
    const ls: ActLiq[] = [];
    for (let i = 0; i < n; i++) {
      const l: ActLiq = { n: `L${i}`, addr: `0x${i}`, st: pick(r, ['Member', 'Removed', 'Paused', 'member']) };
      const g = pick(r, ['LG-01', 'LG-02', undefined, null]);
      if (g !== undefined) l.gate = g;
      ls.push(l);
    }
    const input = JSON.stringify(ls);
    const members = ls.filter((l) => l.st === 'Member').length;
    assert.equal(activeLiqCount(ls), members, input);
    assert.equal(activeLiqCount(shuffle(r, ls)), members, input);
    assert.equal(activeLiqCount(ls.map((l) => ({ ...l, gate: 'LG-02' }))), members, input);
    assert.equal(canRemoveLiq(ls), members >= 2, input);
  }
});

// ---- 입력 정리 불변식 ----

test('AC41 불변식: 정리한 값은 줄바꿈이 없고 앞뒤가 trim()된 값이며, 다시 정리해도 같다. 줄바꿈 · 앞뒤 공백이 없는 값은 그대로다', () => {
  const r = rng(41);
  const parts = ['a', 'B', ' ', '  ', '\n', '\r\n', '\t', '0x3b', '…', '·'];
  for (let k = 0; k < 500; k++) {
    let raw = '';
    const n = Math.floor(r() * 10);
    for (let i = 0; i < n; i++) raw += pick(r, parts);
    const input = JSON.stringify(raw);
    const c = cleanInput(raw);
    assert.ok(!/[\r\n]/.test(c), input);
    assert.equal(c, c.trim(), input);
    assert.equal(cleanInput(c), c, input);
    // 줄바꿈 하나를 공백 하나로: 정리 결과는 줄바꿈을 공백 하나로 바꾼 값의 trim()과 같다
    assert.equal(c, raw.replace(/\r\n|\n|\r/g, ' ').trim(), input);
  }
  assert.equal(cleanInput('a  b'), 'a  b');
  assert.equal(cleanInput('a\n\nb'), 'a  b');
});

// ---- Add liquidator 제출 불변식 ----

test('AC19 AC20 AC21 AC32 AC37 AC41 불변식: 판정 순서는 KYB → 주소 → 문서이고, 만들어진 요청은 정리한 주소만 담으며 liqs는 바뀌지 않는다', () => {
  const r = rng(21);
  const vals = ['', '   ', '\n', ' 0xabc ', '0x3b9e…77c2', 'a\nb', 'letter.pdf', ' x '];
  for (let k = 0; k < 300; k++) {
    const i = Math.floor(r() * LIQ_INST.length);
    const addr = pick(r, vals);
    const letter = pick(r, vals);
    const s = st();
    if (r() < 0.3) gates(s).push({ id: 'LG-02', kind: 'Liquidator', name: 'DAP Liquidator Gate 02', st: 'Registered' });
    const gate = r() < 0.5 ? { id: 'LG-01', name: 'DAP Liquidator Gate 01' } : { id: 'LG-02', name: 'DAP Liquidator Gate 02' };
    const before = structuredClone(s.data);
    const res = submitAddLiq(s, gate, inst(i), addr, letter, NOW);
    const input = JSON.stringify({ i, addr, letter, gate });
    const exp =
      !inst(i).kyb.startsWith('Completed') ? 'KYB not completed'
      : addr.trim() === '' ? 'Enter the liquidator address'
      : letter.trim() === '' ? 'Attach the address designation letter'
      : null;
    assert.deepEqual(s.data.liqs, before.liqs, input);
    if (exp) {
      assert.deepEqual(res, { kind: 'invalid', message: exp }, input);
      assert.deepEqual(s.data, before, input);
      continue;
    }
    const clean = addr.replace(/\r\n|\n|\r/g, ' ').trim();
    const id = `REQ-L-${String(before.seq.req).padStart(4, '0')}`;
    assert.deepEqual(res, { kind: 'created', id }, input);
    assert.equal(s.data.seq.req, before.seq.req + 1, input);
    assert.deepEqual(s.data.requests.slice(1), before.requests, input);
    assert.deepEqual(s.data.requests[0], {
      id,
      type: 'liq_add',
      target: gate.name,
      summary: `Add ${inst(i).n} · ${clean}`,
      payload: { n: inst(i).n, addr: clean, gate: gate.id },
      by: 'ops',
      at: AT,
      status: 'In Review',
    }, input);
    assert.equal(s.data.audit.length, before.audit.length + 1, input);
    assert.deepEqual([s.data.audit[0]?.action, s.data.audit[0]?.target, s.data.audit[0]?.reason], ['Request created · Liquidator add', gate.name, `Add ${inst(i).n} · ${clean}`], input);
  }
});

// ---- Remove liquidator 제출 불변식 ----

test('AC28 AC29 AC31 AC40 AC45 불변식: 제출 순간 대상이 Member가 아니거나 Member가 1명 이하면 Reason과 관계없이 stale, 그 밖에는 Reason 검사 뒤 요청. liqs는 바뀌지 않는다', () => {
  const r = rng(40);
  for (let k = 0; k < 300; k++) {
    const s = st();
    gates(s).push({ id: 'LG-02', kind: 'Liquidator', name: 'DAP Liquidator Gate 02', st: 'Registered' });
    const ls = liqs(s);
    ls.length = 0;
    const n = 1 + Math.floor(r() * 4);
    for (let i = 0; i < n; i++) {
      const l: ActLiq = { n: `Liq ${i}`, addr: `0x${i}`, st: pick(r, ['Member', 'Member', 'Removed']) };
      const g = pick(r, ['LG-01', 'LG-02', undefined]);
      if (g !== undefined) l.gate = g;
      ls.push(l);
    }
    const t = pick(r, ls);
    const target = { addr: t.addr, gate: liqGate(t) };
    const reason = pick(r, ['', '  ', '\n', 'Agreement ended', ' a\nb ']);
    const before = structuredClone(s.data);
    const res = submitRemoveLiq(s, target, reason, NOW);
    const input = JSON.stringify({ ls: before.liqs, target, reason });
    assert.deepEqual(s.data.liqs, before.liqs, input);
    const members = before.liqs.filter((l: ActLiq) => l.st === 'Member').length;
    if (t.st !== 'Member' || members < 2) {
      assert.deepEqual(res, { kind: 'stale' }, input);
      assert.deepEqual(s.data, before, input);
      continue;
    }
    if (reason.trim() === '') {
      assert.deepEqual(res, { kind: 'invalid', message: 'Enter a reason' }, input);
      assert.deepEqual(s.data, before, input);
      continue;
    }
    const clean = reason.replace(/\n/g, ' ').trim();
    const gname = target.gate === 'LG-02' ? 'DAP Liquidator Gate 02' : 'DAP Liquidator Gate 01';
    const id = `REQ-L-${String(before.seq.req).padStart(4, '0')}`;
    assert.deepEqual(res, { kind: 'created', id }, input);
    assert.deepEqual(s.data.requests[0], {
      id,
      type: 'liq_remove',
      target: gname,
      summary: `Remove ${t.n} · ${clean}`,
      payload: { addr: t.addr, gate: target.gate },
      by: 'ops',
      at: AT,
      status: 'In Review',
    }, input);
    assert.deepEqual([s.data.audit[0]?.action, s.data.audit[0]?.target, s.data.audit[0]?.reason], ['Request created · Liquidator remove', gname, `Remove ${t.n} · ${clean}`], input);
    assert.equal(s.data.seq.req, before.seq.req + 1, input);
  }
});

// ---- 명단 카드 표시 ----

function view(s: AppState, sel: string): string {
  return gatesHtml(s.data as unknown as GateData, sel);
}

test('AC44 R14: Registered가 아닌 여러 상태(Pending · Paused · Removed · In review)의 Liquidator 카드에는 [+ Add liquidator] · [Remove]가 없다', () => {
  for (const gst of ['Pending', 'Paused', 'Removed', 'In review', 'registered']) {
    const s = st();
    gates(s).push({ id: 'LG-02', kind: 'Liquidator', name: 'DAP Liquidator Gate 02', st: gst });
    const h = view(s, 'LG-02');
    if (!h.includes('Members · DAP Liquidator Gate 02')) continue; // MKT-004가 이 상태의 카드를 열지 않으면 버튼도 없다
    assert.ok(!h.includes('id="gate-add-liquidator"'), gst);
    assert.ok(!/id="liq-remove-\d+"/.test(h), gst);
  }
  // 같은 데이터에서 Registered인 LG-01 카드는 버튼이 그대로다
  const s = st();
  gates(s).push({ id: 'LG-02', kind: 'Liquidator', name: 'DAP Liquidator Gate 02', st: 'Pending' });
  const h = view(s, 'LG-01');
  assert.ok(h.includes('id="gate-add-liquidator"') && h.includes('id="liq-remove-1"') && h.includes('id="liq-remove-2"'));
});

test('AC33 AC17 EX23: LG-02 카드에서 올린 liq_add가 승인 반영되면 gate LG-02 행이 더해지고 LG-01 · LG-02 카드 모두에 Member로 보인다', () => {
  const s = st();
  gates(s).push({ id: 'LG-02', kind: 'Liquidator', name: 'DAP Liquidator Gate 02', st: 'Registered' });
  submitAddLiq(s, { id: 'LG-02', name: 'DAP Liquidator Gate 02' }, inst(0), '0x3b9e…77c2', 'letter-D.pdf', NOW);
  s.role = 'co';
  assert.deepEqual(approveRequest(s, 'REQ-L-0013', RT.liq_add.checks.map(() => true), NOW), { kind: 'ok' });
  const added = s.data.liqs[2] as ActLiq;
  assert.deepEqual([added.n, added.addr, added.st, added.gate], ['Institution D · Liquidation desk', '0x3b9e…77c2', 'Member', 'LG-02']);
  for (const g of ['LG-01', 'LG-02']) {
    assert.match(view(s, g), /<td class="b">Institution D · Liquidation desk<\/td><td class="mono">0x3b9e…77c2<\/td><td><span class="badge ok">Member<\/span><\/td>/, g);
  }
});

test('AC34 AC45: gate LG-02 청산자의 liq_remove(대상 LG-02)가 승인 반영되면 그 행이 Removed로 남고 두 카드 모두에서 [Remove]가 없다', () => {
  const s = st();
  gates(s).push({ id: 'LG-02', kind: 'Liquidator', name: 'DAP Liquidator Gate 02', st: 'Registered' });
  (liqs(s)[0] as ActLiq).gate = 'LG-02';
  assert.equal(submitRemoveLiq(s, { addr: '0x0c3e…19d4', gate: 'LG-02' }, 'Agreement ended', NOW).kind, 'created');
  assert.equal(s.data.requests[0]?.target, 'DAP Liquidator Gate 02');
  s.role = 'co';
  assert.deepEqual(approveRequest(s, 'REQ-L-0013', RT.liq_remove.checks.map(() => true), NOW), { kind: 'ok' });
  assert.equal(s.data.liqs.length, 2);
  assert.equal(s.data.liqs[0]?.st, 'Removed');
  for (const g of ['LG-01', 'LG-02']) {
    const h = view(s, g);
    assert.ok(h.includes('<td class="b">Liquidator A · SPV manager</td><td class="mono">0x0c3e…19d4</td><td><span class="badge neu">Removed</span></td>'), g);
    assert.ok(!h.includes('id="liq-remove-1"'), g);
  }
});
