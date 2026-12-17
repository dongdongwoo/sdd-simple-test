// BRW-002 검증 담당 단위 테스트. 불변식(임의 입력), 부록 A · B의 경계 칸, 오라클 배지 우선순위, 반복 재발송을 검사한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE } from '../web/data/sample.ts';
import type { AppState } from '../web/lib/state.ts';
import { createState } from '../web/lib/state.ts';
import type { BrwData } from '../web/lib/borrow.ts';
import { alertLevel, applyResend, canResend, defaultFilter, gradeOfPosition, maturityPositions } from '../web/lib/borrow.ts';
import { borrowHtml } from '../web/views/borrow.ts';

type Pos = (typeof SAMPLE.positions)[number];
type Mkt = (typeof SAMPLE.markets)[number];
type MData = Omit<typeof SAMPLE, 'positions' | 'markets'> & { positions: Pos[]; markets: Mkt[] };

const DAY = 86400000;
const unesc = (s: string): string =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = (s: string): string => unesc(s.replace(/<[^>]+>/g, ''));
const page = (d: BrwData): string => borrowHtml({ data: d, tab: 'Maturity', filter: defaultFilter() });
const trs = (html: string): string[] => html.match(/<tr class="click[^"]*"[^>]*>.*?<\/tr>/g) ?? [];
const rowIds = (d: BrwData): string[] => trs(page(d)).map((t) => unesc(/data-value="([^"]+)"/.exec(t)?.[1] ?? ''));
const tds = (t: string): string[] => t.match(/<td[^>]*>.*?<\/td>/g) ?? [];
function tr(d: BrwData, id: string): string {
  const t = trs(page(d)).find((x) => x.includes(`data-value="${id}"`));
  if (!t) throw new Error(`${id} 행이 없다`);
  return t;
}
const cells = (d: BrwData, id: string): string[] => tds(tr(d, id)).map(text);

function data(): MData {
  return structuredClone(SAMPLE) as MData;
}
function base(): Pos {
  const p = SAMPLE.positions.find((x) => x.id === 'POS-0061');
  if (!p) throw new Error('POS-0061');
  return structuredClone(p) as Pos;
}
function only(patch: Partial<Pos>): MData {
  const d = data();
  d.positions = [{ ...base(), id: 'POS-X', ...patch } as Pos];
  return d;
}

// ---- 난수(씨앗 고정) ----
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
const int = (r: () => number, lo: number, hi: number): number => lo + Math.floor(r() * (hi - lo + 1));
/** 소수 6자리 이하의 0 이상 수(입력 계약 5.1). */
const dec6 = (r: () => number, maxInt: number): number => {
  const k = int(r, 0, 3);
  const scale = [1, 100, 10000, 1000000][k] as number;
  return Number((int(r, 0, maxInt * scale) / scale).toFixed(k * 2));
};
const isoDay = (ms: number): string => new Date(ms).toISOString().slice(0, 10);

// ---- 정확한 기준 계산(테스트 쪽, BigInt 정수) ----
/** 소수 6자리 이하 수를 1e6배 정수로. */
const big6 = (x: number): bigint => {
  const [i, f = ''] = x.toFixed(6).split('.');
  return BigInt(i as string) * 1000000n + BigInt(f.padEnd(6, '0'));
};
/** 스펙 AC17, AC43, AC45, 4장 서두대로의 Grade. */
function refGrade(p: Pos, d: MData): string | null {
  if (p.status !== 'Active' || !(p.debt > 0)) return null;
  const m = d.markets.find((x) => x.id === p.mkt) as Mkt;
  const c = d.collat.find((x) => x.a === m.col) as (typeof SAMPLE.collat)[number];
  const price = d.price[m.col as keyof typeof d.price] as number;
  // debt × 100 과 qty × price × 경계값을 1e12 단위로 비교
  const lhs = big6(p.debt) * 1000000n * 100n;
  const v = big6(p.qty) * big6(price);
  const ddayV = Math.round((Date.parse(`${m.mat}T00:00:00Z`) - Math.floor(Date.parse(d.today) / DAY) * DAY) / DAY);
  if (ddayV <= 0 || lhs * 1000000n >= v * big6(m.lltv)) return 'Liquidatable';
  if (lhs * 1000000n >= v * big6(c.a1)) return 'Caution';
  if (lhs * 1000000n > v * big6(c.max)) return 'Normal';
  return 'Safe';
}
function refAlert(p: Pos, d: MData): number {
  if (p.status !== 'Active' || !(p.debt > 0)) return 0;
  const m = d.markets.find((x) => x.id === p.mkt) as Mkt;
  const c = d.collat.find((x) => x.a === m.col) as (typeof SAMPLE.collat)[number];
  const price = d.price[m.col as keyof typeof d.price] as number;
  const lhs = big6(p.debt) * 1000000n * 100n;
  const v = big6(p.qty) * big6(price);
  if (lhs * 1000000n >= v * big6(c.a2)) return 2;
  if (lhs * 1000000n >= v * big6(c.a1)) return 1;
  return 0;
}

// AC23 · AC25 · EX22(보강 차수 1): "Alert n" 형식에서 벗어난 값도 섞는다.
const NOTICES = [
  'Alert 1', 'Alert 2', 'Alert 3', 'Liquidatable', 'D-7', 'D-1', null,
  'Alert 2x', 'Alert 1.5', 'Alert 1 ', 'xAlert 1', 'Alert 0', 'Alert 1e0', 'Alert 0x2', 'Alert x', 'Liquidatable ', 'alert 1',
] as const;

/** 임의 데이터: 마켓 몇 개(만기일 today 기준 −20 ~ +20일), 포지션 여러 개. */
function randomData(r: () => number): MData {
  const d = data();
  const todayMs = Date.parse('2026-11-17T00:00:00Z') + int(r, 0, DAY - 1);
  d.today = new Date(todayMs).toISOString();
  const cols = ['ACRED', 'BUIDL', 'tAAPL'];
  const proto = d.markets.find((x) => x.id === 'MKT-1120') as Mkt;
  d.markets = [];
  const nm = int(r, 1, 6);
  for (let i = 0; i < nm; i++) {
    const m = structuredClone(proto);
    m.id = `MKT-R${i}`;
    m.col = cols[int(r, 0, 2)] as string;
    m.mat = isoDay(Date.parse('2026-11-17T00:00:00Z') + int(r, -20, 20) * DAY);
    d.markets.push(m);
  }
  d.price = { ...d.price, ACRED: dec6(r, 20), BUIDL: dec6(r, 2), tAAPL: dec6(r, 300) };
  d.positions = [];
  const np = int(r, 0, 12);
  for (let i = 0; i < np; i++) {
    const t = NOTICES[int(r, 0, NOTICES.length - 1)];
    d.positions.push({
      ...base(),
      id: `POS-R${i}`,
      mkt: (d.markets[int(r, 0, nm - 1)] as Mkt).id,
      status: (['Active', 'Active', 'Active', 'Repaid', 'Liquidated'] as const)[int(r, 0, 4)] as string,
      qty: r() < 0.1 ? 0 : dec6(r, 5000),
      debt: r() < 0.15 ? 0 : dec6(r, 60000),
      notice: t === null ? null : { t, at: '11-16 10:00', ok: r() < 0.5 },
    } as Pos);
  }
  return d;
}
const ddayOf = (p: Pos, d: MData): number => {
  const m = d.markets.find((x) => x.id === p.mkt) as Mkt;
  return Math.round((Date.parse(`${m.mat}T00:00:00Z`) - Math.floor(Date.parse(d.today) / DAY) * DAY) / DAY);
};
const matOf = (p: Pos, d: MData): string => (d.markets.find((x) => x.id === p.mkt) as Mkt).mat;

// ---- 불변식 ----

test('verify AC1 AC2 AC3 AC4 AC5 AC6 AC7 AC8 R1 R2: 임의 입력 300개에서 대상 선별과 정렬의 불변식', () => {
  const r = rng(20261217);
  for (let n = 0; n < 300; n++) {
    const d = randomData(r);
    const ctx = (): string => `입력 #${n}: ${JSON.stringify({ today: d.today, markets: d.markets.map((m) => [m.id, m.mat]), positions: d.positions.map((p) => [p.id, p.mkt, p.status, p.debt]) })}`;
    const out = maturityPositions(d.positions, d).map((p) => p.id);
    // 완전성과 정확성: Active이고 D-day ≤ 7이면 debt와 관계없이 있고, 아니면 없다
    const expectSet = d.positions.filter((p) => p.status === 'Active' && ddayOf(p, d) <= 7).map((p) => p.id);
    assert.deepEqual([...out].sort(), [...expectSet].sort(), ctx());
    // 정렬: 만기일 오름차순, 같은 만기는 배열 순서
    const idx = new Map(d.positions.map((p, i) => [p.id, i]));
    const byId = new Map(d.positions.map((p) => [p.id, p]));
    for (let i = 1; i < out.length; i++) {
      const a = byId.get(out[i - 1] as string) as Pos;
      const b = byId.get(out[i] as string) as Pos;
      const ma = matOf(a, d);
      const mb = matOf(b, d);
      assert.ok(ma < mb || (ma === mb && (idx.get(a.id) as number) < (idx.get(b.id) as number)), ctx());
    }
    // 화면: 행 순서 = 계산 결과, 제목 숫자 = 행 수
    assert.deepEqual(rowIds(d), out, ctx());
    assert.ok(page(d).includes(`<h2>Due within 7 days or past due · ${out.length}</h2>`), ctx());
    // 같은 입력은 같은 결과
    assert.deepEqual(maturityPositions(structuredClone(d.positions), d).map((p) => p.id), out, ctx());
    // debt를 바꿔도 대상은 같다(R1 debt 무관)
    const d2 = structuredClone(d);
    for (const p of d2.positions) p.debt = p.debt > 0 ? 0 : 123.45;
    assert.deepEqual(maturityPositions(d2.positions, d2).map((p) => p.id), out, ctx());
    // 입력 순서를 뒤집으면 같은 만기 안의 순서만 뒤집힌다(집합과 만기 순서는 같다)
    const rev = [...d.positions].reverse();
    const outRev = maturityPositions(rev, d);
    assert.deepEqual(outRev.map((p) => matOf(p, d)), out.map((id) => matOf(byId.get(id) as Pos, d)), ctx());
    assert.deepEqual(outRev.map((p) => p.id).sort(), [...out].sort(), ctx());
  }
});

test('verify AC17 AC23 AC43 AC45 AC39: 임의 입력(소수 6자리 이하)에서 Grade와 알림 단계가 정확한 정수 비교 결과와 같다', () => {
  const r = rng(424242);
  for (let n = 0; n < 300; n++) {
    const d = randomData(r);
    for (const p of d.positions) {
      const ctx = `입력 #${n} ${JSON.stringify({ today: d.today, p, mkt: d.markets.find((m) => m.id === p.mkt), price: d.price })}`;
      assert.equal(gradeOfPosition(p, d), refGrade(p, d), ctx);
      assert.equal(alertLevel(p, d), refAlert(p, d), ctx);
    }
  }
});

test('verify AC22 AC23 AC24 AC25 AC39 AC47 R7 EX22: 임의 입력에서 [Resend notice] 표시가 스펙 규칙과 같고, 화면 버튼 유무와 일치한다', () => {
  const r = rng(777);
  for (let n = 0; n < 300; n++) {
    const d = randomData(r);
    const shown = new Set(rowIds(d));
    for (const p of d.positions) {
      const ctx = `입력 #${n} ${JSON.stringify({ today: d.today, p, mkt: d.markets.find((m) => m.id === p.mkt), price: d.price })}`;
      let expect: boolean;
      if (!p.notice || p.status !== 'Active' || !(p.debt > 0)) expect = false;
      // AC23(보강): /^Alert \d/에 맞으면 n = Number(일곱째 글자부터 끝), NaN이면 버튼 없음
      else if (/^Alert \d/.test(p.notice.t)) {
        const k = Number(p.notice.t.slice(6));
        expect = Number.isNaN(k) ? false : refAlert(p, d) >= k;
      }
      else if (p.notice.t === 'Liquidatable') expect = refGrade(p, d) === 'Liquidatable';
      else expect = true;
      assert.equal(canResend(p, d), expect, ctx);
      if (shown.has(p.id)) assert.equal(tr(d, p.id).includes('data-action="brw-resend"'), expect, ctx);
      // AC47: 보이는 버튼의 id는 brw-resend-<포지션 id>
      if (shown.has(p.id) && expect) assert.ok(tr(d, p.id).includes(` id="brw-resend-${p.id}"`), ctx);
    }
    // AC47: 화면의 버튼 id는 모두 서로 다르다(고정 id)
    const ids = page(d).match(/id="brw-resend-[^"]*"/g) ?? [];
    assert.equal(new Set(ids).size, ids.length, `입력 #${n}`);
  }
});

test('verify AC13: 임의 debt(소수 6자리 이하)의 Repayment Due는 en-US 소수 둘째 자리 표기와 같다', () => {
  const r = rng(9);
  for (let n = 0; n < 400; n++) {
    const debt = dec6(r, 9999999);
    const want = debt.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    assert.equal(cells(only({ debt }), 'POS-X')[4], want, `debt ${debt}`);
  }
  // 정확히 절반인 고정 입력
  for (const [debt, want] of [[1.005, '1.01'], [2.675, '2.68'], [0.005, '0.01'], [0.004999, '0.00'], [999.995, '1,000.00']] as const) {
    assert.equal(cells(only({ debt }), 'POS-X')[4], want, String(debt));
  }
});

test('verify AC23 AC43: debt를 늘리면 알림 단계와 Grade 순위는 줄지 않는다(단조성)', () => {
  const order = ['Safe', 'Normal', 'Caution', 'Liquidatable'];
  const r = rng(31337);
  for (let n = 0; n < 200; n++) {
    const qty = dec6(r, 3000);
    let prevA = -1;
    let prevG = -1;
    for (let debt = 0.000001; debt < 20000; debt = Number((debt * 1.7 + 0.13).toFixed(6))) {
      const d = only({ qty, debt });
      const p = d.positions[0] as Pos;
      const a = alertLevel(p, d);
      const g = order.indexOf(gradeOfPosition(p, d) as string);
      assert.ok(a >= prevA && g >= prevG, `qty ${qty}, debt ${debt}`);
      prevA = a;
      prevG = g;
    }
  }
});

// ---- 부록 A · B의 경계 칸 (고정 입력) ----

test('verify AC17 AC43: LTV가 a1과 같으면 Grade Caution, a1보다 조금 작으면 Normal (ACRED, 평가액 9120)', () => {
  assert.equal(cells(only({ qty: 1000, debt: 4104 }), 'POS-X')[6], 'Caution');
  assert.equal(cells(only({ qty: 1000, debt: 4103.999999 }), 'POS-X')[6], 'Normal');
});

test('verify AC17 AC43: LTV가 LLTV와 같으면 Liquidatable (만기 전, D-3)', () => {
  assert.equal(cells(only({ qty: 1000, debt: 5016 }), 'POS-X')[6], 'Liquidatable');
  assert.equal(cells(only({ qty: 1000, debt: 5015.999999 }), 'POS-X')[6], 'Caution');
});

test('verify AC43 부록 A: max 0이면 debt > 0인 포지션은 Normal 이상, LLTV 0이면 Liquidatable', () => {
  const d = only({ qty: 1000, debt: 0.000001 });
  const c = d.collat.find((x) => x.a === 'ACRED') as (typeof SAMPLE.collat)[number];
  assert.equal(cells(d, 'POS-X')[6], 'Safe');
  c.max = 0;
  assert.equal(cells(d, 'POS-X')[6], 'Normal');
  (d.markets.find((m) => m.id === 'MKT-1120') as Mkt).lltv = 0;
  assert.equal(cells(d, 'POS-X')[6], 'Liquidatable');
});

test('verify AC23 AC45 부록 A: 평가액 0 행에서 "Alert 3"은 알림 단계 2 < 3이라 버튼이 없다', () => {
  const d = only({ qty: 0, debt: 100, notice: { t: 'Alert 3', at: '11-16 10:00', ok: false } });
  assert.equal(alertLevel(d.positions[0] as Pos, d), 2);
  assert.ok(!tr(d, 'POS-X').includes('data-action="brw-resend"'));
});

test('verify AC17 AC45 부록 B: 평가액 0과 만기 경과가 함께 맞아도 Liquidatable', () => {
  const d = only({ qty: 0, debt: 100 });
  (d.markets.find((m) => m.id === 'MKT-1120') as Mkt).mat = '2026-11-10';
  assert.equal(cells(d, 'POS-X')[6], 'Liquidatable');
  assert.equal(cells(d, 'POS-X')[3], 'D+7');
});

test('verify AC38: 같은 담보가 정지이면서 지연이면 "Price paused" 하나만, 24/5 장중 지연이면 "Price delayed"', () => {
  const d = only({ qty: 1000, debt: 100 });
  d.oraclePaused = { ...d.oraclePaused, ACRED: true };
  d.oracleDelay = { ...d.oracleDelay, ACRED: true };
  const g = tds(tr(d, 'POS-X'))[6] ?? '';
  assert.equal(g, '<td class="c-grade"><span class="badge ok">Safe</span> <span class="badge bad">Price paused</span></td>');
  d.oraclePaused = { ...d.oraclePaused, ACRED: false };
  assert.equal(text(tds(tr(d, 'POS-X'))[6] ?? ''), 'Safe Price delayed');
});

test('verify AC12 AC18: D-1은 강조 없음, D-0 · D+1은 굵게 bad 강조 (today 23:59:59Z)', () => {
  const at = (mat: string): MData => {
    const d = only({});
    d.today = '2026-11-17T23:59:59.999Z';
    (d.markets.find((m) => m.id === 'MKT-1120') as Mkt).mat = mat;
    return d;
  };
  assert.equal(tds(tr(at('2026-11-18'), 'POS-X'))[3], '<td class="c-dday">D-1</td>');
  assert.equal(tds(tr(at('2026-11-17'), 'POS-X'))[3], '<td class="c-dday t-bad b">D-0</td>');
  assert.equal(tds(tr(at('2026-11-16'), 'POS-X'))[3], '<td class="c-dday t-bad b">D+1</td>');
});

test('verify AC19: 행 강조는 notice.ok false일 때만이며 Grade · 만기와 무관하다', () => {
  const d = only({ qty: 0, debt: 100, notice: { t: 'D-7', at: 'x', ok: true } });
  (d.markets.find((m) => m.id === 'MKT-1120') as Mkt).mat = '2026-11-10';
  assert.match(tr(d, 'POS-X'), /^<tr class="click" /);
  const f = only({ debt: 0, notice: { t: 'D-7', at: 'x', ok: false } });
  assert.match(tr(f, 'POS-X'), /^<tr class="click hl-bad" /);
});

// ---- R9 반복 · 재판정 ----

function st(): AppState {
  const s = createState();
  s.role = 'ops';
  return s;
}

test('verify 6장 AC41: 같은 포지션을 세 번 재발송하면 이력 · 감사 기록이 3건 더해지고 버튼은 계속 보인다', () => {
  const s = st();
  const ev0 = s.data.posEvents['POS-0066'].length;
  for (let i = 0; i < 3; i++) {
    assert.deepEqual(applyResend(s, 'POS-0066', `Other · ${i}`, i * 60000), { ok: true, at: `11-17 08:0${i}` });
    assert.ok(tr(s.data, 'POS-0066').includes('id="brw-resend-POS-0066"'));
  }
  assert.equal(s.data.posEvents['POS-0066'].length, ev0 + 3);
  assert.deepEqual(s.data.audit.map((a) => a.reason), ['Other · 2', 'Other · 1', 'Other · 0']);
  assert.deepEqual(s.data.posEvents['POS-0066'].slice(0, 3).map((e) => e[3]), ['Other · 2', 'Other · 1', 'Other · 0']);
});

test('verify AC28 R9 5장: 재발송은 다른 포지션과 다른 필드를 바꾸지 않는다', () => {
  const s = st();
  const before = structuredClone(s.data);
  applyResend(s, 'POS-0066', 'Other', 0);
  const after = structuredClone(s.data);
  const p = after.positions.find((x) => x.id === 'POS-0066') as Pos;
  const q = before.positions.find((x) => x.id === 'POS-0066') as Pos;
  assert.deepEqual({ ...p, notice: null }, { ...q, notice: null });
  assert.deepEqual(p.notice, { t: 'D-7', at: '11-17 08:00', ok: true });
  for (const k of Object.keys(before) as Array<keyof typeof before>) {
    if (k === 'positions' || k === 'posEvents' || k === 'audit') continue;
    assert.deepEqual(after[k], before[k], k);
  }
  assert.deepEqual(after.positions.filter((x) => x.id !== 'POS-0066'), before.positions.filter((x) => x.id !== 'POS-0066'));
  const ev = after.posEvents as Record<string, unknown>;
  const ev0 = before.posEvents as Record<string, unknown>;
  for (const k of Object.keys(ev0)) if (k !== 'POS-0066') assert.deepEqual(ev[k], ev0[k], k);
});

test('verify AC40 AC45: 모달을 연 뒤 가격이 0이 되어 "Alert 2" 조건이 생기면 실행 시점 값으로 반영한다. qty가 늘어 단계가 떨어지면 거절한다', () => {
  const s = st();
  const p = s.data.positions.find((x) => x.id === 'POS-0061') as Pos;
  p.notice = { t: 'Alert 2', at: '11-16 10:00', ok: false };
  assert.equal(canResend(p, s.data), false);
  (s.data.price as Record<string, number>)['ACRED'] = 0;
  assert.equal(applyResend(s, 'POS-0061', 'Other', 0).ok, true);
  assert.equal(p.notice.ok, true);
  const s2 = st();
  const p2 = s2.data.positions.find((x) => x.id === 'POS-0061') as Pos;
  p2.notice = { t: 'Alert 1', at: '11-16 10:00', ok: false };
  p2.qty = 100000;
  const snap = JSON.stringify(s2.data);
  assert.deepEqual(applyResend(s2, 'POS-0061', 'Other', 0), { ok: false });
  assert.equal(JSON.stringify(s2.data), snap);
});
