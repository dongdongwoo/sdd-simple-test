// LPS-001 검증(보강 차수 1) 단위 테스트. AC46(sup 자릿수 형식 이탈)의 경계와 불변식, AC47(요약 격자) 위치를 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createState } from '../web/lib/state.ts';
import type { AppState } from '../web/lib/state.ts';
import { lpStat, lpsSummary, toMicro } from '../web/lib/lps.ts';
import { lpsHtml } from '../web/views/lps.ts';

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
function st(): AppState {
  const s = createState();
  s.role = 'ops';
  return s;
}
/** 최소 단위 정수를 "정수.소수6자리" 십진 문자열로 쓴다(끝 0은 지운다). */
function microStr(m: bigint): string {
  const i = m / 1_000_000n;
  const f = (m % 1_000_000n).toString().padStart(6, '0').replace(/0+$/, '');
  return f ? `${i}.${f}` : `${i}`;
}

test('AC46 불변식: 소수 6자리 이하 sup은 예외 없이 그 최소 단위 정수가 된다(반올림 · 버림 없음, 씨앗 4600~4609)', () => {
  for (let seed = 4600; seed < 4610; seed++) {
    const r = rng(seed);
    for (let k = 0; k < 500; k++) {
      // 유효 자리 15자리 이하: 정수 부분 최대 9자리 + 소수 6자리
      const m = BigInt(Math.floor(r() * 1_000_000_000)) * 1_000_000n + BigInt(Math.floor(r() * 1_000_000));
      const n = Number(microStr(m));
      let got: bigint | string;
      try {
        got = toMicro(n);
      } catch (e) {
        got = String(e);
      }
      assert.equal(got, m, `seed ${seed} 입력 sup=${microStr(m)}`);
    }
  }
});

test('AC46 불변식: 소수 7~9자리(끝자리 0 아님) sup은 반올림 · 버림하지 않고 예외를 던진다(씨앗 4610~4619)', () => {
  let checked = 0;
  for (let seed = 4610; seed < 4620; seed++) {
    const r = rng(seed);
    for (let k = 0; k < 300; k++) {
      const extra = 1 + Math.floor(r() * 3); // 7~9자리
      const scale = 10n ** BigInt(6 + extra);
      const int = BigInt(Math.floor(r() * 1_000_000));
      let frac = BigInt(Math.floor(r() * Number(scale)));
      if (frac % 10n === 0n) frac += 1n;
      const text = `${int}.${frac.toString().padStart(6 + extra, '0')}`;
      const n = Number(text);
      // 숫자로 바꾼 표기가 소수 7자리 이상인 값만 검사한다
      if (!/\.\d{7,}$/.test(String(n))) continue;
      checked++;
      assert.throws(() => toMicro(n), Error, `seed ${seed} 입력 sup=${text}`);
    }
  }
  assert.ok(checked > 2000, `검사한 입력 ${checked}개`);
});

test('AC46 EX30: Active · Matured 행마다 소수 7자리 sup을 넣으면 요약 · LP 행 계산과 화면이 모두 예외(INV-L003 행으로도 같다)', () => {
  for (const lpSt of ['Active', 'Matured']) {
    const s = st();
    const row = s.data.lps['MKT-T1231']?.find((x) => x.lp === 'INV-L003 · Institution C' && x.st === 'Active');
    assert.ok(row, 'MKT-T1231의 INV-L003 Active 행');
    row.st = lpSt;
    row.sup = 1_300_000.0000001;
    assert.throws(() => lpStat(s.data.lps, { inv: 'INV-L003', name: 'Institution C' }), Error, lpSt);
    assert.throws(() => lpsSummary(s.data), Error, lpSt);
    assert.throws(() => lpsHtml(s.data), Error, lpSt);
  }
});

test('AC47: .stats 격자는 화면 머리 뒤, LP 표 카드 앞에 하나 있고 세 칸 말고 다른 칸이 없다', () => {
  const h = lpsHtml(st().data);
  const iStats = h.indexOf('<div class="stats">');
  const iCard = h.indexOf('lps-card');
  const iTitle = h.indexOf('Liquidity Providers');
  assert.ok(iTitle >= 0 && iTitle < iStats, '머리 뒤');
  assert.ok(iStats >= 0 && iStats < iCard, '카드 앞');
  const inside = h.slice(iStats, iCard);
  assert.equal(inside.match(/class="stat"/g)?.length, 3);
  assert.deepEqual(
    Array.from(inside.matchAll(/<div class="v">([^<]*)<\/div>/g)).map((m) => m[1]),
    ['2', '2', 'USDC 4.00M'],
  );
});
