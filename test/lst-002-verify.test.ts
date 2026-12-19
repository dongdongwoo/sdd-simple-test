// LST-002 검증 담당 단위 테스트. 개발 담당 테스트(test/lst-002.test.ts)가 덜 본 경우와 불변식을 본다.
// 각 테스트 이름에 검사하는 스펙 항목(AC, EX)을 적는다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createState } from '../web/lib/state.ts';
import type { AppState } from '../web/lib/state.ts';
import type { RcForm } from '../web/lib/requestChange.ts';
import { approvedCollat, checkBanner, decimalCount, defaultCollat, feeToValue, initialForm, rcEval, rcLock, submitRc } from '../web/lib/requestChange.ts';
import { rcBody } from '../web/views/requestChange.ts';
import { glv } from '../web/lib/review.ts';
import { GL } from '../web/data/sample.ts';

type Data = AppState['data'];
const NOW = Date.parse('2026-12-19T10:15:00.000Z');

/** 고정 씨앗 난수(mulberry32). */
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
const int = (r: () => number, lo: number, hi: number): number => lo + Math.floor(r() * (hi - lo + 1));
const pick = <T>(r: () => number, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)] as T;

function fees(d: Data, o: Partial<{ fee: string; lenderFee: string; feeTo: string }>): RcForm {
  return { ...initialForm('fees', d), ...o } as RcForm;
}
function mins(d: Data, o: Partial<{ minBorrow: string; minLend: string }>): RcForm {
  return { ...initialForm('mins', d), ...o } as RcForm;
}
function lowestLltv(d: Data, a: string): number {
  const ls = d.markets.filter((m) => m.col === a && m.status === 'Active').map((m) => m.lltv);
  return ls.length ? Math.min(...ls) : 100;
}

// ---------- 고정 입력 ----------

test('AC3 AC4: 승인이 아닌 담보가 앞에 있어도 옵션은 승인 담보만 collat 순서, 기본은 잠기지 않은 첫 승인 담보', () => {
  const s = createState();
  const d = s.data;
  d.collat[1] = { ...d.collat[1]!, status: 'Pending' }; // BUIDL
  assert.deepEqual(approvedCollat(d.collat).map((c) => c.a), ['ACRED', 'tAAPL']);
  assert.equal(defaultCollat(d.collat, d.requests)?.a, 'tAAPL');
  const h = rcBody(initialForm('collat', d), d, rcEval(initialForm('collat', d), d));
  assert.deepEqual([...h.matchAll(/<option value="([^"]*)"/g)].map((m) => m[1]), ['ACRED', 'tAAPL']);
  assert.match(h, /<option value="tAAPL" selected>/);
});

test('AC34: 모두 잠겼고 승인이 아닌 담보가 맨 앞에 있으면 첫 "승인" 담보를 고른다', () => {
  const d = createState().data;
  d.collat.unshift({ ...d.collat[1]!, a: 'ZZZ', status: 'Pending' });
  for (const a of ['BUIDL', 'tAAPL']) d.requests.push({ ...d.requests[0]!, id: `REQ-${a}`, target: `${a} LTV steps` });
  assert.equal(defaultCollat(d.collat, d.requests)?.a, 'ACRED');
  const f = initialForm('collat', d);
  const e = rcEval(f, d);
  assert.equal(e.lock?.id, 'REQ-L-0012');
  assert.equal(e.request, null);
});

test('AC16 AC17: 잠금은 status "In Review"인 settings 요청만, Rejected · Approved와 다른 type은 무시', () => {
  const d = createState().data;
  const base = d.requests[0]!;
  d.requests.length = 0;
  d.requests.push({ ...base, id: 'R1', target: 'Fees', status: 'Rejected' });
  d.requests.push({ ...base, id: 'R2', target: 'Fees', status: 'Approved' });
  d.requests.push({ ...base, id: 'R3', target: 'Fees', type: 'lp_register' });
  assert.equal(rcLock(d.requests, 'Fees'), undefined);
  assert.notEqual(rcEval(fees(d, { fee: '0.75' }), d).request, null);
  d.requests.push({ ...base, id: 'R4', target: 'Fees' });
  d.requests.push({ ...base, id: 'R5', target: 'Fees' });
  assert.equal(rcLock(d.requests, 'Fees')?.id, 'R4');
  assert.equal(rcEval(fees(d, { fee: '0.75' }), d).request, null);
  // 빈 requests는 잠금 없음(5.1).
  d.requests.length = 0;
  assert.equal(defaultCollat(d.collat, d.requests)?.a, 'ACRED');
});

test('AC21: Fees 세 항목을 모두 바꾸면 fee, lenderFee, feeTo 순서로 ", "로 잇는다', () => {
  const s = createState();
  const r = submitRc(s, fees(s.data, { feeTo: '0x51AB…0E77', lenderFee: '0.1', fee: '1' }), NOW);
  assert.equal(r.kind, 'created');
  const q = s.data.requests[0]!;
  assert.equal(q.summary, 'Borrower Fee Rate 0.50% → 1.00%, Lender Fee Rate 0.00% → 0.10%, Fee recipient 0x7d1e…a930 → 0x51ab…0e77');
  assert.deepEqual(q.payload, { kind: 'fees', g: { fee: 1, lenderFee: 0.1, feeTo: '0x51ab…0e77' } });
});

test('AC23 (가)(다): Fees 탭에서 연 뒤 잠금이 생기거나 현재 값이 바뀌면 거절, seq.req 그대로', () => {
  const muts: Array<(d: Data) => void> = [
    (d) => void d.requests.push({ ...d.requests[0]!, id: 'REQ-L-0099', target: 'Fees' }),
    (d) => void (d.globals.fee = 0.75), // 변경 없음이 됨
  ];
  for (const m of muts) {
    const s = createState();
    const f = fees(s.data, { fee: '0.75' });
    assert.notEqual(rcEval(f, s.data).request, null);
    m(s.data);
    const before = s.data.requests.length;
    assert.deepEqual(submitRc(s, f, NOW), { kind: 'stale' });
    assert.equal(s.data.requests.length, before);
    assert.equal(s.data.seq.req, 13);
    assert.equal(s.data.audit.length, 0);
  }
});

test('AC23: 어긋나지 않으면 id와 at은 누른 시점의 값(seq.req, 시각)', () => {
  const s = createState();
  const f = mins(s.data, { minLend: '20000' });
  s.data.seq.req = 40;
  const t = Date.parse('2026-12-20T01:02:00.000Z');
  assert.deepEqual(submitRc(s, f, t), { kind: 'created', id: 'REQ-L-0040' });
  const plain = createState();
  submitRc(plain, mins(plain.data, { minLend: '20000' }), t);
  assert.equal(s.data.requests[0]?.at, plain.data.requests[0]?.at);
  const other = createState();
  submitRc(other, mins(other.data, { minLend: '20000' }), NOW);
  assert.notEqual(other.data.requests[0]?.at, s.data.requests[0]?.at);
});

test('AC32: 소수점 뒤 숫자 개수는 글자로 센다(1000.0000000은 값이 같아도 7자리라 거절, 6자리는 받음)', () => {
  const d = createState().data;
  assert.equal(rcEval(mins(d, { minBorrow: '1000.0000000' }), d).check?.text, 'Save check fails · Up to 6 decimal places');
  assert.equal(rcEval(mins(d, { minBorrow: '1000.000000' }), d).check?.text, 'Save check passes · Minimums are positive');
  assert.equal(rcEval(mins(d, { minLend: '0.0000001' }), d).check?.text, 'Save check fails · Up to 6 decimal places');
  const ok = rcEval(mins(d, { minLend: '10000.000001' }), d);
  assert.deepEqual(ok.request?.payload, { kind: 'mins', g: { minLend: 10000.000001 } });
  // Fees 탭의 요율은 자릿수 제한이 없다(AC33).
  assert.equal(rcEval(fees(d, { fee: '0.12345678' }), d).check?.ok, true);
});

test('AC31 AC32: 빈 칸 → 자릿수 → settingsCheck 순서(자릿수 초과 + 0 이하 값이면 자릿수 문구)', () => {
  const d = createState().data;
  assert.equal(rcEval(mins(d, { minBorrow: '0', minLend: '1.1234567' }), d).check?.text, 'Save check fails · Up to 6 decimal places');
  assert.equal(rcEval(mins(d, { minBorrow: '', minLend: '0' }), d).check?.text, 'Save check fails · Enter a value');
  assert.equal(rcEval({ kind: 'collat', a: 'BUIDL', max: '-5', a1: '', a2: '46' }, d).check?.text, 'Save check fails · Enter a value');
  assert.equal(rcEval(fees(d, { fee: '', feeTo: '0x9f00…' }), d).check?.text, 'Save check fails · Enter a value');
});

test('AC38: 경계값 0과 100은 실패, 0.0001과 99.9999는 범위 안', () => {
  const d = createState().data;
  d.markets.forEach((m) => { if (m.col === 'BUIDL') m.status = 'Paused'; }); // lowest LLTV 100
  const t = (max: string, a1: string, a2: string): string | undefined => rcEval({ kind: 'collat', a: 'BUIDL', max, a1, a2 }, d).check?.text;
  assert.equal(t('0.0001', '40', '99.9999'), 'Save check passes · Max Borrow 0.0001% < Alert 1 40% < Alert 2 99.9999% < lowest LLTV 100%');
  assert.equal(t('0', '40', '46'), 'Save check fails · LTV steps are between 0% and 100%');
  assert.equal(t('35', '40', '100'), 'Save check fails · Max Borrow 35% < Alert 1 40% < Alert 2 100% < lowest LLTV 100% · LTV steps are between 0% and 100%');
});

test('AC39 EX2: 선택 담보의 Active 마켓 중 가장 낮은 LLTV(ACRED 55), Paused는 빠진다', () => {
  const d = createState().data;
  assert.equal(lowestLltv(d, 'ACRED'), 55);
  const e = rcEval({ kind: 'collat', a: 'ACRED', max: '40', a1: '45', a2: '54' }, d);
  assert.equal(e.check?.text, 'Save check passes · Max Borrow 40% < Alert 1 45% < Alert 2 54% < lowest LLTV 55%');
  d.markets.push({ ...d.markets[0]!, col: 'ACRED', lltv: 30, status: 'Paused' });
  assert.equal(rcEval({ kind: 'collat', a: 'ACRED', max: '40', a1: '45', a2: '54' }, d).check?.ok, true);
});

test('AC41 AC9: 줄바꿈을 공백으로 바꾼 뒤 앞뒤 공백을 빼고 비교한다', () => {
  const t = createState().data.treasury;
  assert.equal(feeToValue(t, '\n0x51AB…0E77\r\n'), '0x51ab…0e77');
  assert.equal(feeToValue(t, '0x51ab\n…0e77'), '0x51ab …0e77');
});

test('AC21 AC33 Q2(D14 "음수 0은 0으로 보인다"): Borrower Fee Rate에 -0을 넣고 제출하면 요약의 새 값은 0.00%', () => {
  const s = createState();
  const f = fees(s.data, { fee: '-0' });
  const e = rcEval(f, s.data);
  assert.equal(e.check?.ok, true);
  assert.equal(e.request?.summary, 'Borrower Fee Rate 0.50% → 0.00%');
  submitRc(s, f, NOW);
  assert.equal(s.data.requests[0]?.summary, 'Borrower Fee Rate 0.50% → 0.00%');
});

// ---------- 불변식 ----------

const N = 400;

test('불변식 AC7 AC13 AC14 AC38 AC39: Collateral 탭 판정은 스펙 공식과 같고, 같은 입력은 같은 결과, 데이터를 바꾸지 않는다', () => {
  const r = rng(20261219);
  const vals = ['-5', '0', '0.5', '1', '20', '35', '35.0', '39.99', '40', '45', '46', '48', '50', '52', '54.5', '55', '60', '99', '99.9', '100', '120'];
  for (let i = 0; i < N; i++) {
    const d = createState().data;
    if (r() < 0.3) d.markets.forEach((m) => { if (m.col === 'BUIDL' && r() < 0.7) m.status = 'Paused'; });
    if (r() < 0.3) d.requests.push({ ...d.requests[0]!, id: 'REQ-X', target: 'BUIDL LTV steps' });
    const a = pick(r, ['ACRED', 'BUIDL', 'tAAPL']);
    const f: RcForm = { kind: 'collat', a, max: pick(r, vals), a1: pick(r, vals), a2: pick(r, vals) };
    const snap = JSON.stringify(d);
    const e = rcEval(f, d);
    const msg = JSON.stringify(f) + ' ' + JSON.stringify(d.requests.map((q) => q.target));
    assert.equal(JSON.stringify(d), snap, msg);
    assert.deepEqual(rcEval(f, d), e, msg);
    const c = d.collat.find((x) => x.a === a)!;
    const [mx, x1, x2] = [Number(f.max), Number(f.a1), Number(f.a2)];
    const L = lowestLltv(d, a);
    const ordered = mx < x1 && x1 < x2 && x2 < L;
    const inRange = [mx, x1, x2].every((v) => v > 0 && v < 100);
    const ord = `Max Borrow ${mx}% < Alert 1 ${x1}% < Alert 2 ${x2}% < lowest LLTV ${L}%`;
    const want = ordered && inRange ? `Save check passes · ${ord}` : `Save check fails · ${[...(ordered ? [] : [ord]), ...(inRange ? [] : ['LTV steps are between 0% and 100%'])].join(' · ')}`;
    assert.equal(e.check?.text, want, msg);
    assert.equal(e.check?.ok, ordered && inRange, msg);
    const changed = mx !== c.max || x1 !== c.a1 || x2 !== c.a2;
    assert.equal(e.changed, changed, msg);
    const locked = d.requests.some((q) => q.type === 'settings' && q.status === 'In Review' && q.target === `${a} LTV steps`);
    assert.equal(e.lock !== undefined, locked, msg);
    assert.equal(e.request !== null, changed && ordered && inRange && !locked, msg);
    if (e.request) {
      assert.deepEqual(e.request.payload, { kind: 'collat', a, max: mx, a1: x1, a2: x2 }, msg);
      assert.equal(e.request.target, `${a} LTV steps`, msg);
      assert.equal(e.request.summary, `${a} steps ${c.max}/${c.a1}/${c.a2} → ${mx}/${x1}/${x2}`, msg);
    }
  }
});

test('불변식 AC11 AC15 AC20 AC21: Fees · Minimums의 g는 바뀐 항목만, 요약은 g의 항목을 탭 순서로, 제출 가능은 변경·통과·잠금 없음', () => {
  const r = rng(7);
  const feeVals = ['0', '0.5', '0.50', '0.75', '0.1', '5', '5.01', '6', '-1', '0.125'];
  const toVals = ['0x7d1e…a930', ' 0X7D1E…A930 ', '0x51AB…0E77', '0x51ab', '0x9f00…', ''];
  const minVals = ['1000', '1000.0', '999', '0', '-1', '10000', '20000', '1000.123456', '0.000001'];
  const order = { fees: ['fee', 'lenderFee', 'feeTo'], mins: ['minBorrow', 'minLend'] } as const;
  for (let i = 0; i < N; i++) {
    const d = createState().data;
    const kind = r() < 0.5 ? 'fees' : 'mins';
    if (r() < 0.25) d.requests.push({ ...d.requests[0]!, id: 'REQ-X', target: kind === 'fees' ? 'Fees' : 'Minimums' });
    const f: RcForm =
      kind === 'fees'
        ? { kind, fee: pick(r, feeVals), lenderFee: pick(r, feeVals), feeTo: pick(r, toVals) }
        : { kind, minBorrow: pick(r, minVals), minLend: pick(r, minVals) };
    const msg = JSON.stringify(f) + ' locked=' + d.requests.length;
    const e = rcEval(f, d);
    assert.deepEqual(rcEval(f, d), e, msg);
    const raw = f as unknown as Record<string, string>;
    const gl = d.globals as unknown as Record<string, number | string>;
    const newVal = (k: string): number | string => (k === 'feeTo' ? feeToValue(d.treasury, raw[k]!) : Number(raw[k]));
    const diff = order[kind].filter((k) => newVal(k) !== gl[k]);
    assert.equal(e.changed, diff.length > 0, msg);
    const locked = d.requests.length > 1;
    assert.equal(e.request !== null, diff.length > 0 && e.check?.ok === true && !locked, msg);
    // 통과 배너는 모든 문구, 실패 배너는 실패 문구만(AC11).
    const parts = (e.check?.text ?? '').split(' · ');
    assert.ok(parts[0] === 'Save check passes' || parts[0] === 'Save check fails', msg);
    assert.equal(parts[0] === 'Save check passes', e.check?.ok, msg);
    if (e.request) {
      const g = (e.request.payload as { g: Record<string, unknown> }).g;
      assert.deepEqual(Object.keys(g), diff, msg);
      for (const k of diff) assert.equal(g[k], newVal(k), msg);
      const names = GL as unknown as Record<string, readonly string[]>;
      assert.equal(e.request.summary, diff.map((k) => `${names[k]![0]} ${glv(k, gl[k]!)} → ${glv(k, newVal(k))}`).join(', '), msg);
      assert.equal(e.request.target, kind === 'fees' ? 'Fees' : 'Minimums', msg);
    }
  }
});

test('불변식 AC31 AC32: Minimums 자릿수 판정은 입력 글자의 소수점 뒤 숫자 개수 > 6, 빈 칸이 먼저', () => {
  const r = rng(32);
  const digits = (n: number): string => Array.from({ length: n }, () => String(int(r, 0, 9))).join('');
  for (let i = 0; i < N; i++) {
    const mk = (): [string, number] => {
      if (r() < 0.1) return ['', -1];
      const k = int(r, 0, 9);
      return [`${int(r, 1, 50000)}${k ? '.' + digits(k) : ''}`, k];
    };
    const [b, kb] = mk();
    const [l, kl] = mk();
    const d = createState().data;
    const e = rcEval(mins(d, { minBorrow: b, minLend: l }), d);
    const msg = JSON.stringify([b, l]);
    if (b === '' || l === '') assert.equal(e.check?.text, 'Save check fails · Enter a value', msg);
    else if (kb > 6 || kl > 6) assert.equal(e.check?.text, 'Save check fails · Up to 6 decimal places', msg);
    else assert.equal(e.check?.text, 'Save check passes · Minimums are positive', msg);
    if (b !== '') assert.equal(decimalCount(b), Math.max(kb, 0), msg);
    if (e.check?.ok !== true) assert.equal(e.request, null, msg);
  }
});

test('불변식 AC9: 등록 지갑 주소는 대소문자를 섞고 앞뒤 공백을 붙여도 그 addr, 앞 일부만은 일치가 아니다, 두 번 적용해도 같다', () => {
  const r = rng(9);
  const t = createState().data.treasury;
  const ws = [' ', '  ', '\t', ''];
  for (let i = 0; i < N; i++) {
    const w = pick(r, t);
    const mixed = [...w.addr].map((ch) => (r() < 0.5 ? ch.toUpperCase() : ch.toLowerCase())).join('');
    const input = pick(r, ws) + mixed + pick(r, ws);
    const v = feeToValue(t, input);
    const exp = t.find((x) => x.addr.toLowerCase() === mixed.toLowerCase())!.addr;
    assert.equal(v, exp, JSON.stringify(input));
    assert.equal(feeToValue(t, v), v, JSON.stringify(input));
    const cut = [...w.addr].slice(0, int(r, 1, [...w.addr].length - 1)).join('');
    if (!t.some((x) => x.addr.toLowerCase() === cut.toLowerCase())) {
      assert.equal(feeToValue(t, ` ${cut} `), cut, JSON.stringify(cut));
    }
  }
});

test('불변식 AC7 AC11: checkBanner는 모두 통과면 모든 문구, 아니면 실패 문구만 원래 순서', () => {
  const r = rng(11);
  for (let i = 0; i < N; i++) {
    const items = Array.from({ length: int(r, 1, 5) }, (_, j) => [`m${j}`, r() < 0.6] as [string, boolean]);
    const b = checkBanner(items);
    const ok = items.every((x) => x[1]);
    assert.equal(b.ok, ok, JSON.stringify(items));
    const shown = ok ? items : items.filter((x) => !x[1]);
    assert.equal(b.text, `${ok ? 'Save check passes' : 'Save check fails'} · ${shown.map((x) => x[0]).join(' · ')}`, JSON.stringify(items));
  }
});

test('불변식 AC18 AC22 AC24 R14: 제출을 여러 번 해도 요청은 판정이 통과한 때만 1건씩 늘고, collat · globals · setHist는 그대로', () => {
  const r = rng(18);
  const s = createState();
  const keep = JSON.stringify({ c: s.data.collat, g: s.data.globals, h: s.data.setHist });
  for (let i = 0; i < 120; i++) {
    const kind = pick(r, ['collat', 'fees', 'mins'] as const);
    let f: RcForm;
    if (kind === 'collat') f = { ...initialForm('collat', s.data, pick(r, ['ACRED', 'BUIDL', 'tAAPL'])), a2: pick(r, ['46', '47', '48', '50', '51', '52', '53']) } as RcForm;
    else if (kind === 'fees') f = fees(s.data, { fee: pick(r, ['0.5', '0.6', '0.7', '6']) });
    else f = mins(s.data, { minLend: pick(r, ['10000', '20000', '30000', '0']) });
    const can = rcEval(f, s.data).request !== null;
    const n = s.data.requests.length;
    const seq = s.data.seq.req;
    const res = submitRc(s, f, NOW + i * 60000);
    const msg = `${i} ${JSON.stringify(f)}`;
    assert.equal(res.kind, can ? 'created' : 'stale', msg);
    assert.equal(s.data.requests.length, n + (can ? 1 : 0), msg);
    assert.equal(s.data.seq.req, seq + (can ? 1 : 0), msg);
    if (can) {
      assert.equal(s.data.requests[0]?.status, 'In Review', msg);
      assert.equal(s.data.requests[0]?.type, 'settings', msg);
      // 같은 대상은 이제 잠겨 다시 낼 수 없다(AC16, AC22).
      assert.equal(rcEval(f, s.data).request, null, msg);
    }
    assert.equal(JSON.stringify({ c: s.data.collat, g: s.data.globals, h: s.data.setHist }), keep, msg);
  }
  // 세 대상 모두 잠김 + 담보 셋 = 최대 5건 추가
  assert.ok(s.data.requests.length <= 1 + 5);
});
