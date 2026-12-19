// LST-002 스펙 변경(Q21~Q31 답 반영) 개발 담당 단위 테스트. 새로 정해진 AC47~AC56, EX30~EX39와 바뀐 AC32 · AC33을 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createState } from '../web/lib/state.ts';
import type { AppState } from '../web/lib/state.ts';
import type { RcForm } from '../web/lib/requestChange.ts';
import { decimalCount, initialForm, isBlankNum, rcEval, submitRc } from '../web/lib/requestChange.ts';
import { rcBody, rcCheckHtml, rcPaneHtml } from '../web/views/requestChange.ts';

const NOW = Date.parse('2026-12-19T10:15:00.000Z');
type Data = AppState['data'];

function fees(d: Data, o: Partial<{ fee: string; lenderFee: string; feeTo: string }>): RcForm {
  return { ...initialForm('fees', d), ...o } as RcForm;
}
function mins(d: Data, o: Partial<{ minBorrow: string; minLend: string }>): RcForm {
  return { ...initialForm('mins', d), ...o } as RcForm;
}
function collat(max: string, a1: string, a2: string, a = 'BUIDL'): RcForm {
  return { kind: 'collat', a, max, a1, a2 };
}
function bannerText(f: RcForm, d: Data): string | undefined {
  return rcEval(f, d).check?.text;
}

const FEES_PASS = 'Save check passes · Fee rates are between 0% and 5% · Fee recipient is a registered DAP fee wallet (DAP Fee Wallet 1 · BitGo)';

test('AC47: 승인 담보가 없으면 검사 배너(통과 · 실패 모두)가 없고 No approved collateral이 보인다', () => {
  const d = createState().data;
  for (const c of d.collat) c.status = 'Pending';
  const f = initialForm('collat', d);
  const e = rcEval(f, d);
  assert.equal(e.check, null);
  const h = rcBody(f, d, e);
  assert.ok(!h.includes('rc-banner'));
  assert.ok(h.includes('No approved collateral'));
});

test('AC48 EX30 EX38: "-0", "-0.0", "-0e0"은 0으로 읽어 배너 · 요약 · payload 모두 0', () => {
  for (const v of ['-0', '-0.0', '-0e0']) {
    const s = createState();
    const f = fees(s.data, { fee: v });
    assert.equal(bannerText(f, s.data), FEES_PASS, v);
    const r = rcEval(f, s.data).request;
    assert.equal(r?.summary, 'Borrower Fee Rate 0.50% → 0.00%', v);
    assert.deepEqual(r?.payload, { kind: 'fees', g: { fee: 0 } }, v);
    assert.equal(Object.is((r?.payload as { g: { fee: number } }).g.fee, 0), true, v);
    assert.deepEqual(submitRc(s, f, NOW), { kind: 'created', id: 'REQ-L-0013' }, v);
    assert.equal(Object.is((s.data.requests[0]?.payload as unknown as { g: { fee: number } }).g.fee, 0), true, v);
  }
  // 변경 판정도 0으로 본다: Lender Fee 현재 값 0에 "-0"을 넣으면 변경 없음
  const d = createState().data;
  const e = rcEval(fees(d, { lenderFee: '-0.0' }), d);
  assert.equal(e.changed, false);
  assert.equal(e.request, null);
  // LTV 칸: -0은 0이라 범위 실패
  const p = rcEval(collat('-0', '40', '46'), d).request;
  assert.equal(p, null);
  assert.equal(bannerText(collat('-0e0', '40', '46'), d), 'Save check fails · LTV steps are between 0% and 100%');
});

test('AC49 EX37: 숫자로 읽을 수 없거나 유한하지 않은 입력은 빈 칸과 같이 Enter a value', () => {
  const d = createState().data;
  for (const v of ['1.2.3', 'abc', '1e400', '-1e400', 'Infinity', 'NaN']) {
    assert.equal(isBlankNum(v), true, v);
    assert.equal(bannerText(mins(d, { minLend: v }), d), 'Save check fails · Enter a value', v);
    assert.equal(bannerText(fees(d, { fee: v }), d), 'Save check fails · Enter a value', v);
    assert.equal(bannerText(collat('35', v, '46'), d), 'Save check fails · Enter a value', v);
    assert.equal(rcEval(mins(d, { minLend: v }), d).request, null, v);
  }
  for (const v of ['0', '1e2', '-0', '1e-400']) assert.equal(isBlankNum(v), false, v);
  const s = createState();
  assert.deepEqual(submitRc(s, mins(s.data, { minLend: '1e400' }), NOW), { kind: 'stale' });
});

test('AC50 EX31 EX32 EX34 EX35: 지수 표기는 숫자 값을 풀어 쓴 소수 자릿수로 센다(e · E, 가수 끝 0 제외)', () => {
  assert.equal(decimalCount('1e-7'), 7);
  assert.equal(decimalCount('1.5e-6'), 7);
  assert.equal(decimalCount('1.5e-5'), 6);
  assert.equal(decimalCount('1.50e-5'), 6);
  assert.equal(decimalCount('1E-7'), 7);
  assert.equal(decimalCount('1e2'), 0);
  assert.equal(decimalCount('1.2345e2'), 2);
  assert.equal(decimalCount('1e-400'), 0);
  assert.equal(decimalCount('1e25'), 0);
  assert.equal(decimalCount('1.5e-15'), 16);
  assert.equal(decimalCount('12.5E1'), 0);
  assert.equal(decimalCount('-2.25e-1'), 3);
  assert.equal(decimalCount('1e400'), 0);
  // 지수 표기가 없으면 입력 글자로 센다(AC32)
  assert.equal(decimalCount('10000.1200000'), 7);

  const d = createState().data;
  const fail = 'Save check fails · Up to 6 decimal places';
  const pass = 'Save check passes · Minimums are positive';
  for (const v of ['1e-7', '1.5e-6', '1E-7']) {
    assert.equal(bannerText(mins(d, { minBorrow: v }), d), fail, v);
    assert.equal(rcEval(mins(d, { minBorrow: v }), d).request, null, v);
  }
  assert.equal(bannerText(mins(d, { minLend: '1E-7' }), d), fail);
  for (const v of ['1.5e-5', '1.50e-5', '1e2']) {
    assert.equal(bannerText(mins(d, { minBorrow: v }), d), pass, v);
    assert.notEqual(rcEval(mins(d, { minBorrow: v }), d).request, null, v);
  }
  assert.equal(bannerText(mins(d, { minBorrow: '1e-400' }), d), 'Save check fails · Minimums are positive');
  assert.equal(rcEval(mins(d, { minBorrow: '1e-400' }), d).request, null);

  const s = createState();
  assert.deepEqual(submitRc(s, mins(s.data, { minBorrow: '1e2' }), NOW), { kind: 'created', id: 'REQ-L-0013' });
  assert.equal(s.data.requests[0]?.summary, 'Min Borrow Amount 1,000 USDC → 100 USDC');
  assert.deepEqual(s.data.requests[0]?.payload, { kind: 'mins', g: { minBorrow: 100 } });
});

test('AC53 AC55 EX39: 열린 뒤 승인이 아니게 된 담보를 고르면 빈 상태(선택 상자 · 잠금 · 검사 배너 없음, 칸 비활성)', () => {
  const d = createState().data;
  d.collat.find((c) => c.a === 'ACRED')!.status = 'Pending';
  const f = initialForm('collat', d, 'ACRED');
  assert.deepEqual(f, { kind: 'collat', a: undefined, max: '', a1: '', a2: '' });
  const e = rcEval(f, d);
  assert.equal(e.check, null);
  assert.equal(e.lock, undefined);
  assert.equal(e.request, null);
  const h = rcPaneHtml(f, d, e);
  assert.ok(h.includes('No approved collateral'));
  assert.ok(!h.includes('<select'));
  assert.ok(!h.includes('banner'));
  for (const id of ['rc-max', 'rc-a1', 'rc-a2']) assert.match(h, new RegExp(`id="${id}" value="" disabled`));
  // collat에서 빠진 경우도 같다
  const d2 = createState().data;
  d2.collat.splice(d2.collat.findIndex((c) => c.a === 'tAAPL'), 1);
  assert.deepEqual(initialForm('collat', d2, 'tAAPL'), { kind: 'collat', a: undefined, max: '', a1: '', a2: '' });
  // 승인 담보면 그 값으로 채운다
  assert.deepEqual(initialForm('collat', d, 'tAAPL'), { kind: 'collat', a: 'tAAPL', max: '40', a1: '45', a2: '50' });
});

test('AC54 EX33: Fee recipient를 비우거나 공백만 넣으면 등록 지갑 불일치 실패', () => {
  const d = createState().data;
  for (const v of ['', '   ', '\n']) {
    const e = rcEval(fees(d, { feeTo: v }), d);
    assert.equal(e.check?.text, 'Save check fails · Fee recipient is not a registered DAP fee wallet', JSON.stringify(v));
    assert.equal(e.request, null);
  }
  assert.equal(
    bannerText(fees(d, { feeTo: '   ', fee: '6' }), d),
    'Save check fails · Fee rates are between 0% and 5% · Fee recipient is not a registered DAP fee wallet',
  );
});

test('AC56 EX36 EX29 EX37: 판정 순서는 세 탭 모두 빈 칸 → 자릿수 → settingsCheck', () => {
  const d = createState().data;
  const enter = 'Save check fails · Enter a value';
  assert.equal(bannerText(fees(d, { fee: '', feeTo: '   ' }), d), enter);
  assert.equal(bannerText(fees(d, { lenderFee: 'abc', feeTo: '0x9f00…' }), d), enter);
  assert.equal(bannerText(fees(d, { fee: '6', lenderFee: '' }), d), enter);
  assert.equal(bannerText(mins(d, { minBorrow: '', minLend: '10000.1234567' }), d), enter);
  assert.equal(bannerText(mins(d, { minBorrow: '0.1234567', minLend: '1e400' }), d), enter);
  assert.equal(bannerText(mins(d, { minBorrow: '0', minLend: '1e-7' }), d), 'Save check fails · Up to 6 decimal places');
  assert.equal(bannerText(collat('', '40', '100'), d), enter);
  assert.equal(rcCheckHtml(rcEval(fees(d, { fee: '', feeTo: '' }), d).check), '<div class="banner bad rc-banner">Save check fails · Enter a value</div>');
});
