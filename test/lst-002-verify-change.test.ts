// LST-002 검증 담당 단위 테스트(보강 차수 1). 스펙 변경으로 정해진 AC48~AC50, AC53, AC54, AC56을
// 개발 담당 테스트(test/lst-002-change.test.ts)가 보지 않은 입력과 불변식으로 본다.
// 각 테스트 이름에 검사하는 스펙 항목(AC, EX)을 적는다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createState } from '../web/lib/state.ts';
import type { AppState } from '../web/lib/state.ts';
import type { RcForm } from '../web/lib/requestChange.ts';
import { decimalCount, initialForm, rcEval, submitRc } from '../web/lib/requestChange.ts';

type Data = AppState['data'];
const NOW = Date.parse('2026-12-19T10:15:00.000Z');
const ENTER = 'Save check fails · Enter a value';
const DEC = 'Save check fails · Up to 6 decimal places';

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
const digits = (r: () => number, n: number): string => Array.from({ length: n }, () => String(int(r, 0, 9))).join('');

function mins(d: Data, o: Partial<{ minBorrow: string; minLend: string }>): RcForm {
  return { ...initialForm('mins', d), ...o } as RcForm;
}
function fees(d: Data, o: Partial<{ fee: string; lenderFee: string; feeTo: string }>): RcForm {
  return { ...initialForm('fees', d), ...o } as RcForm;
}

/**
 * 스펙이 정한 자릿수(AC32, AC50)를 글자 계산으로 구한다(부동소수 계산을 쓰지 않는다).
 * 지수 표기가 없으면 입력 글자의 소수점 뒤 숫자 개수, 있으면 값을 풀어 쓴 소수점 뒤 숫자 개수(끝 0 제외, 값 0이면 0).
 */
function specDecimals(raw: string): number {
  const m = /^[+-]?(\d*)(?:\.(\d*))?[eE]([+-]?\d+)$/.exec(raw);
  if (!m) {
    const p = /\.(\d*)/.exec(raw);
    return p ? (p[1] as string).length : 0;
  }
  const ip = m[1] ?? '';
  const fp = m[2] ?? '';
  const point = ip.length + Number(m[3]);
  const ds = (ip + fp).replace(/0+$/, '');
  // 값이 0이 되는 입력(모든 숫자가 0이거나 "1e-400"처럼 0으로 읽히는 값)은 0자리(AC50)
  if (!/[1-9]/.test(ds) || Number(raw) === 0) return 0;
  return Math.max(0, ds.length - point);
}

/** 지수 표기 입력을 만든다. 유효 숫자는 15개 이하, 지수는 -12~12라 값이 정확히 읽힌다. */
function expInput(r: () => number): string {
  const sign = pick(r, ['', '', '-', '+']);
  const ip = r() < 0.2 ? '0' : String(int(r, 1, 999));
  const fp = r() < 0.4 ? '' : digits(r, int(r, 1, 6)) + (r() < 0.4 ? '0'.repeat(int(r, 1, 3)) : '');
  const e = pick(r, ['e', 'E']);
  const x = int(r, -12, 12);
  const xs = x >= 0 && r() < 0.3 ? `+${x}` : String(x);
  return `${sign}${ip}${fp ? '.' + fp : ''}${e}${xs}`;
}

// ---------- 고정 입력 ----------

test('AC50: 지수 표기는 입력 글자가 아니라 값의 자릿수로 센다(소수점 뒤 7글자여도 값이 6자리면 받는다)', () => {
  const d = createState().data;
  const pass = 'Save check passes · Minimums are positive';
  // 글자로는 소수점 뒤 7자리지만 값은 0.000001(6자리)
  assert.equal(decimalCount('0.0000001e1'), 6);
  assert.equal(rcEval(mins(d, { minBorrow: '0.0000001e1' }), d).check?.text, pass);
  // 정수부 끝 0: 100e-8 = 0.000001(6자리), 100e-9 = 0.0000001(7자리)
  assert.equal(rcEval(mins(d, { minLend: '100e-8' }), d).check?.text, pass);
  assert.equal(rcEval(mins(d, { minLend: '100e-9' }), d).check?.text, DEC);
  // 값 123.456789(6자리)는 받고 123.4567891(7자리)은 거절
  assert.equal(rcEval(mins(d, { minLend: '1.23456789e2' }), d).check?.text, pass);
  assert.equal(rcEval(mins(d, { minLend: '1.234567891E2' }), d).check?.text, DEC);
  assert.equal(rcEval(mins(d, { minLend: '1.234567891E2' }), d).request, null);
  // 받은 지수 표기 값은 payload · 요약에 숫자 값으로 담긴다(AC20, AC21)
  const s = createState();
  assert.deepEqual(submitRc(s, mins(s.data, { minLend: '2.5E4' }), NOW), { kind: 'created', id: 'REQ-L-0013' });
  assert.deepEqual(s.data.requests[0]?.payload, { kind: 'mins', g: { minLend: 25000 } });
  assert.equal(s.data.requests[0]?.summary, 'Min Lend Amount 10,000 USDC → 25,000 USDC');
  // 현재 값과 같은 값의 지수 표기는 변경 없음(AC15)
  const e = rcEval(mins(d, { minBorrow: '1E3', minLend: '1.0e4' }), d);
  assert.equal(e.check?.text, pass);
  assert.equal(e.request, null);
});

test('AC50 AC48: 값이 음수 0이 되는 지수 표기("-1e-400")도 0으로 보아 자릿수 통과 후 Minimums are positive 실패', () => {
  const d = createState().data;
  const e = rcEval(mins(d, { minBorrow: '-1e-400' }), d);
  assert.equal(e.check?.text, 'Save check fails · Minimums are positive');
  assert.equal(e.request, null);
});

test('AC56 AC33: Fees · Collateral 탭은 자릿수 단계가 없어 소수 7자리 이상도 settingsCheck로 간다', () => {
  const d = createState().data;
  assert.equal(
    rcEval(fees(d, { fee: '0.1234567', lenderFee: '1e-9' }), d).check?.text,
    'Save check passes · Fee rates are between 0% and 5% · Fee recipient is a registered DAP fee wallet (DAP Fee Wallet 1 · BitGo)',
  );
  assert.equal(
    rcEval({ kind: 'collat', a: 'BUIDL', max: '35.1234567', a1: '40', a2: '46' }, d).check?.text,
    'Save check passes · Max Borrow 35.1234567% < Alert 1 40% < Alert 2 46% < lowest LLTV 50%',
  );
});

test('AC54 AC56: Fee recipient가 비었어도 숫자 칸이 유한하지 않으면(1e400) Enter a value만', () => {
  const d = createState().data;
  assert.equal(rcEval(fees(d, { lenderFee: '1e400', feeTo: '' }), d).check?.text, ENTER);
  assert.equal(rcEval(fees(d, { lenderFee: '1', feeTo: '' }), d).check?.text, 'Save check fails · Fee recipient is not a registered DAP fee wallet');
});

test('AC53 AC6: 연 뒤 승인 담보의 현재 값이 바뀌었으면 그 담보를 고를 때 바뀐 현재 값과 그 대상의 잠금으로 다시 채운다', () => {
  const d = createState().data;
  const t = d.collat.find((c) => c.a === 'tAAPL')!;
  t.max = 41;
  t.a2 = 51;
  d.requests.push({ ...d.requests[0]!, id: 'REQ-L-0099', target: 'tAAPL LTV steps' });
  const f = initialForm('collat', d, 'tAAPL');
  assert.deepEqual(f, { kind: 'collat', a: 'tAAPL', max: '41', a1: '45', a2: '51' });
  const e = rcEval(f, d);
  assert.equal(e.lock?.id, 'REQ-L-0099');
  assert.equal(e.check?.text, 'Save check passes · Max Borrow 41% < Alert 1 45% < Alert 2 51% < lowest LLTV 55%');
  assert.equal(e.request, null);
});

// ---------- 불변식 ----------

const N = 500;

test('불변식 AC32 AC50 AC31 AC49 AC56: Minimums 판정은 빈 칸 → 스펙 자릿수 > 6 → Minimums are positive 순서', () => {
  const r = rng(5050);
  const junk = ['', 'abc', '1.2.3', '1e400', '-1e400', '1e', '.'];
  const gen = (): string => {
    const u = r();
    if (u < 0.12) return pick(r, junk);
    if (u < 0.6) return expInput(r);
    const k = int(r, 0, 9);
    return `${pick(r, ['', '', '-'])}${int(r, 0, 30000)}${k ? '.' + digits(r, k) : ''}`;
  };
  const fixed: Array<[string, string]> = [
    ['1e-400', '10000'],
    ['1.50e-5', '1E-7'],
    ['100e-9', '10000'],
    ['0.0000001e1', '10000'],
  ];
  for (let i = 0; i < N + fixed.length; i++) {
    const [b, l] = i < fixed.length ? fixed[i]! : [gen(), gen()];
    const d = createState().data;
    const e = rcEval(mins(d, { minBorrow: b, minLend: l }), d);
    const msg = JSON.stringify([b, l]);
    const blank = (v: string): boolean => v.trim() === '' || !Number.isFinite(Number(v));
    for (const v of [b, l]) if (!blank(v)) assert.equal(decimalCount(v), specDecimals(v), JSON.stringify(v));
    if (blank(b) || blank(l)) {
      assert.equal(e.check?.text, ENTER, msg);
    } else if (specDecimals(b) > 6 || specDecimals(l) > 6) {
      assert.equal(e.check?.text, DEC, msg);
    } else {
      const pos = Number(b) > 0 && Number(l) > 0;
      assert.equal(e.check?.text, `Save check ${pos ? 'passes' : 'fails'} · Minimums are positive`, msg);
      const changed = Number(b) !== d.globals.minBorrow || Number(l) !== d.globals.minLend;
      assert.equal(e.request !== null, pos && changed, msg);
      if (e.request) {
        const g = (e.request.payload as { g: Record<string, number> }).g;
        for (const [k, v] of [['minBorrow', b], ['minLend', l]] as const) {
          if (Number(v) !== d.globals[k]) assert.ok(Object.is(g[k], Number(v) === 0 ? 0 : Number(v)), msg);
          else assert.equal(k in g, false, msg);
        }
      }
    }
    if (e.check?.ok !== true) assert.equal(e.request, null, msg);
  }
});

const NEG_ZERO = ['-0', '-0.0', '-0.000000', '-0e0', '-0E5', '-0.0e-3', '-00', '-1e-400'];
const JUNK = ['abc', '1.2.3', '1e400', '-1e400', 'Infinity', '-Infinity', 'NaN', '1e', '--1', '.', '+'];

function setField(f: RcForm, k: string, v: string): RcForm {
  return { ...f, [k]: v } as RcForm;
}

function randomForm(r: () => number, d: Data): RcForm {
  const kind = pick(r, ['collat', 'fees', 'mins'] as const);
  if (kind === 'collat') {
    const vs = ['-5', '0', '20', '35', '40', '45', '46', '48', '50', '52', '100', '1e1', '4.5E1'];
    return { kind, a: pick(r, ['ACRED', 'BUIDL', 'tAAPL']), max: pick(r, vs), a1: pick(r, vs), a2: pick(r, vs) };
  }
  if (kind === 'fees') {
    const vs = ['0', '0.5', '0.75', '6', '-1', '0.1234567', '5e-1'];
    return { kind, fee: pick(r, vs), lenderFee: pick(r, vs), feeTo: pick(r, [d.globals.feeTo, '0x51AB…0E77', '0x9f00…', '', '   ']) };
  }
  const vs = ['0', '1000', '10000', '20000', '-1', '1e3', '0.5', '1000.1234567', '1e-7'];
  return { kind, minBorrow: pick(r, vs), minLend: pick(r, vs) };
}

test('불변식 AC48: 어느 탭 어느 숫자 칸이든 값이 음수 0인 입력은 "0"을 넣은 것과 판정 · payload · 요약이 같다', () => {
  const r = rng(4848);
  const keys = { collat: ['max', 'a1', 'a2'], fees: ['fee', 'lenderFee'], mins: ['minBorrow', 'minLend'] } as const;
  for (let i = 0; i < N; i++) {
    const d = createState().data;
    const f = randomForm(r, d);
    const k = pick(r, keys[f.kind]);
    const nz = pick(r, NEG_ZERO);
    const msg = `${JSON.stringify(f)} ${k}=${nz}`;
    const a = rcEval(setField(f, k, nz), d);
    const b = rcEval(setField(f, k, '0'), d);
    assert.deepEqual(a, b, msg);
    if (a.request) {
      const p = a.request.payload as Record<string, unknown> & { g?: Record<string, unknown> };
      const v = f.kind === 'collat' ? p[k] : p.g?.[k];
      if (v !== undefined) assert.ok(Object.is(v, 0), msg);
    }
  }
});

test('불변식 AC49 AC31 AC56: 어느 탭 어느 숫자 칸이든 숫자로 읽을 수 없거나 유한하지 않은 입력은 빈 칸과 같고 Enter a value만 보인다', () => {
  const r = rng(4949);
  const keys = { collat: ['max', 'a1', 'a2'], fees: ['fee', 'lenderFee'], mins: ['minBorrow', 'minLend'] } as const;
  for (let i = 0; i < N; i++) {
    const d = createState().data;
    const f = randomForm(r, d);
    const k = pick(r, keys[f.kind]);
    const j = pick(r, JUNK);
    const msg = `${JSON.stringify(f)} ${k}=${j}`;
    const a = rcEval(setField(f, k, j), d);
    assert.deepEqual(a, rcEval(setField(f, k, ''), d), msg);
    assert.equal(a.check?.text, ENTER, msg);
    assert.equal(a.request, null, msg);
    const s = createState();
    assert.deepEqual(submitRc(s, setField(f, k, j), NOW), { kind: 'stale' }, msg);
  }
});
