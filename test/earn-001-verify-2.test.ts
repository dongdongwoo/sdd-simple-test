// EARN-001 검증 단위 테스트 2(검증 담당, 보강 차수 1). 스펙 보강(Q30, Q31, Q36)으로 정해진 항목을 본다.
// - 4장 머리말, 5.1, 6장 소수 자릿수 행(Q31): 소수 12자리를 넘는 tvl, avail도 자르지 않고 합산·비교한다.
//   test/earn-001-verify.test.ts의 임의 입력은 소수 6자리까지만 만들어 이 경우를 보지 않는다. 여기서는 소수 0~15자리 값으로
//   String(n)의 정확한 십진 값을 BigInt로 따로 계산한 기준값과 화면 값을 비교한다.
// - AC18, 6장 비율 표시 행(Q30): 비율은 정확한 몫을 소수 1자리에서 한 번 절반 올림한다.
// - AC48, 6장 선택지에서 빠진 값 행(Q36): 선택지에 없는 Curator, Exposed 값은 "All"로 본다.
// 난수 씨앗은 고정하고, 실패하면 그 입력을 메시지로 출력한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE } from '../web/data/sample.ts';
import type { EarnFilter, EarnVault } from '../web/lib/earn.ts';
import { EARN_STATUSES, curatorOptions, defaultFilter, isLiqWarn, pctText } from '../web/lib/earn.ts';
import { earnHtml, earnResultsHtml } from '../web/views/earn.ts';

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
const pick = <T>(r: () => number, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)] as T;

// ---- 기준 계산: String(n)이 나타내는 정확한 십진 값(4장 머리말)을 SCALE자리 고정 정수로 ----
const SCALE = 40;
/** String(n)을 직접 읽어 n × 10^SCALE을 정확한 BigInt로 만든다(지수 표기 포함). 구현의 dec와 따로 쓴다. */
function exact(n: number): bigint {
  const s = String(n);
  const m = /^(\d+)(?:\.(\d+))?(?:e([+-]\d+))?$/.exec(s);
  if (!m) throw new Error(`기준 계산 범위 밖 ${s}`);
  const digits = (m[1] ?? '0') + (m[2] ?? '');
  const shift = SCALE - (m[2] ?? '').length + Number(m[3] ?? '0');
  if (shift < 0) throw new Error(`기준 계산 범위 밖 ${s}`);
  return BigInt(digits) * 10n ** BigInt(shift);
}
const commas = (x: string): string => x.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
/** 음이 아닌 유리수 num/den을 소수 digits자리에서 한 번 절반 올림한 글자(천 단위 구분 포함). */
function roundHalfUp(num: bigint, den: bigint, digits: number): string {
  const scaled = num * 10n ** BigInt(digits);
  const q = scaled / den;
  const v = (scaled % den) * 2n >= den ? q + 1n : q;
  const s = v.toString().padStart(digits + 1, '0');
  return digits === 0 ? commas(s) : `${commas(s.slice(0, -digits))}.${s.slice(-digits)}`;
}
const ONE = 10n ** BigInt(SCALE);
/** 4장 머리말: tvl > 0 이고 avail × 100 < tvl × LIQ_WARN_PCT(10). */
const refWarn = (v: Pick<EarnVault, 'tvl' | 'avail'>): boolean => exact(v.tvl) > 0n && exact(v.avail) * 100n < exact(v.tvl) * 10n;
/** AC18: pct = avail / tvl × 100(tvl 0이면 0)을 정확한 몫으로 소수 1자리에서 절반 올림. */
const refPct = (v: Pick<EarnVault, 'tvl' | 'avail'>): string => (exact(v.tvl) === 0n ? '0.0' : roundHalfUp(exact(v.avail) * 100n, exact(v.tvl), 1));

// ---- 임의 값: 소수 0~15자리(유효 숫자 15자리 이내라 String(n)이 만든 글자 그대로 돌아온다) ----
function amount(r: () => number, maxInt: number): number {
  const d = Math.floor(r() * 16);
  const intDigits = String(maxInt).length;
  const dd = Math.min(d, 15 - intDigits);
  const scaled = BigInt(Math.floor(r() * maxInt * 10 ** Math.min(dd, 6))) * 10n ** BigInt(Math.max(0, dd - 6)) + BigInt(Math.floor(r() * 10 ** Math.max(0, dd - 6)));
  const s = scaled.toString().padStart(dd + 1, '0');
  return Number(dd === 0 ? s : `${s.slice(0, -dd)}.${s.slice(-dd)}`);
}
/** 10% 경계 바로 근처: avail = tvl / 10 ± 10^-k (k = 13~15). 정확히 10%도 섞는다. */
function nearEdge(r: () => number, tvl: number): number {
  const t = exact(tvl);
  const k = 13 + Math.floor(r() * 3);
  const delta = 10n ** BigInt(SCALE - k);
  const pickD = r();
  const a = t / 10n + (pickD < 0.34 ? 0n : pickD < 0.67 ? -delta : delta);
  if (a < 0n) return 0;
  const s = a.toString().padStart(SCALE + 1, '0');
  const str = `${s.slice(0, -SCALE)}.${s.slice(-SCALE)}`.replace(/\.?0+$/, '');
  return Number(str);
}
const CURATORS = ['Steakhouse', 'Gauntlet', 'Re7'];
function randomVaults(r: () => number, n: number): EarnVault[] {
  const out: EarnVault[] = [];
  for (let i = 0; i < n; i += 1) {
    const tvl = r() < 0.08 ? 0 : amount(r, 50);
    let avail = r() < 0.08 ? 0 : r() < 0.4 && tvl > 0 ? nearEdge(r, tvl) : amount(r, Math.max(1, Math.ceil(tvl)));
    // 입력 계약(5.1): 0 ≤ avail ≤ tvl
    if (exact(avail) > exact(tvl)) avail = tvl;
    out.push({
      id: `VLT-${String(i + 1).padStart(3, '0')}`,
      name: `Vault ${i + 1}`,
      curator: pick(r, CURATORS),
      addr: '0xabc…def',
      tvl,
      avail,
      apy: 4.1,
      min: 10000,
      dapN: Math.floor(r() * 500),
      newDep: r() < 0.5,
      exposed: r() < 0.5,
      status: pick(r, EARN_STATUSES.map((s) => s.value)),
    });
  }
  return out;
}

// ---- HTML 읽기 ----
const unesc = (s: string): string => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
function statValues(html: string): string[] {
  return [...html.matchAll(/<div class="stat"><div class="l">[^<]*<\/div><div class="v">(.*?)<\/div>/g)].map((m) => unesc(m[1] ?? ''));
}
function rows(html: string): string[] {
  const body = /<tbody>(.*)<\/tbody>/s.exec(html)?.[1] ?? '';
  return [...body.matchAll(/<tr[^>]*>.*?<\/tr>/gs)].map((m) => m[0]);
}
const rowId = (row: string): string => unesc(/data-value="([^"]*)"/.exec(row)?.[1] ?? '');
function cellTexts(row: string): string[] {
  return [...row.matchAll(/<td[^>]*>(.*?)<\/td>/gs)].map((m) => unesc((m[1] ?? '').replace(/<br>/g, '\n').replace(/<[^>]+>/g, '')));
}
function selected(html: string, id: string): string[] {
  const sel = new RegExp(`<select id="${id}"[^>]*>(.*?)</select>`, 's').exec(html)?.[1] ?? '';
  return [...sel.matchAll(/<option value="([^"]*)" selected>/g)].map((m) => unesc(m[1] ?? ''));
}

const N = 400;

test('AC2 AC4 AC17 AC18 AC19 AC20 4장 머리말 5.1 6장 소수 자릿수 행 (불변식, Q31): 소수 12자리를 넘는 값도 자르지 않은 기준값과 같다', () => {
  const r = rng(31);
  let deep = 0;
  for (let k = 0; k < N; k += 1) {
    const vaults = randomVaults(r, 1 + Math.floor(r() * 5));
    const ctx = JSON.stringify(vaults.map((v) => [String(v.tvl), String(v.avail)]));
    for (const v of vaults) if (/\.\d{13,}|e-/.test(String(v.tvl)) || /\.\d{13,}|e-/.test(String(v.avail))) deep += 1;
    const html = earnHtml({ vaults, requests: [], filter: defaultFilter() });
    // AC2: Total TVL = 정확한 합을 표시할 때 한 번 반올림. AC4: 경고 수.
    const sum = vaults.reduce((a, v) => a + exact(v.tvl), 0n);
    assert.deepEqual(statValues(html), [`USDC ${roundHalfUp(sum, ONE, 1)}M`, String(vaults.reduce((a, v) => a + v.dapN, 0)), String(vaults.filter(refWarn).length)], ctx);
    const rs = rows(html);
    assert.equal(rs.length, vaults.length, ctx);
    for (const [i, v] of vaults.entries()) {
      const row = rs[i] ?? '';
      const c = cellTexts(row);
      const vctx = `${ctx} ${String(v.tvl)} ${String(v.avail)}`;
      assert.equal(rowId(row), v.id, vctx);
      // AC17 TVL 칸, AC18 Available liquidity 칸(배지 글자 앞)
      assert.equal(c[2], `${roundHalfUp(exact(v.tvl), ONE, 1)}M`, vctx);
      const low = refWarn(v) ? ' Low' : '';
      assert.equal(c[3], `${roundHalfUp(exact(v.avail), ONE, 2)}M · ${refPct(v)}%${low}`, vctx);
      // AC19, AC20: 행 강조와 글자 강조
      assert.equal(/^<tr class="click hl-warn"/.test(row), refWarn(v), vctx);
      assert.equal(/<td class="c-avail t-warn b">/.test(row), refWarn(v), vctx);
      assert.equal(isLiqWarn(v), refWarn(v), vctx);
      assert.equal(pctText(v), refPct(v), vctx);
    }
  }
  // 임의 입력이 실제로 12자리를 넘는 값을 충분히 만들었는지(테스트가 약해지지 않게)
  assert.ok(deep > N / 2, `소수 13자리 이상 값 ${deep}개`);
});

test('AC2 AC4 AC18 AC19 6장 소수 자릿수 행 (고정 입력, Q31): 12자리를 넘는 자리에서만 갈리는 경계', () => {
  const V1 = SAMPLE.vaults[0] as EarnVault;
  const V2 = SAMPLE.vaults[1] as EarnVault;
  const cases: Array<{ avail: number; tvl: number; warn: boolean; pct: string }> = [
    // avail × 100 = 29.99999999999990 < 30 → 경고(12자리에서 자르면 0.299999999999 × 100 = 29.9999999999도 경고라 같은 쪽)
    { avail: 0.2999999999999999, tvl: 3, warn: true, pct: '10.0' },
    // avail이 13자리: 0.3000000000001 × 100 = 30.00000000001 ≥ 30 → 경고 아님(12자리에서 자르면 30 = 30, 역시 경고 아님)
    { avail: 0.3000000000001, tvl: 3, warn: false, pct: '10.0' },
    // tvl 13자리(EX20과 같은 방향): 30 < 30.000000000001 → 경고(12자리에서 자르면 30 = 30이라 경고 아님)
    { avail: 0.3, tvl: 3.0000000000001, warn: true, pct: '10.0' },
    // avail 14자리, tvl 15자리: 0.10000000000001 × 100 = 10.000000000001 ≥ 1.000000000000001 × 10 = 10.00000000000001 → 경고 아님
    { avail: 0.10000000000001, tvl: 1.000000000000001, warn: false, pct: '10.0' },
    // 정확한 몫 10.49999999999990은 소수 1자리에서 10.5
    { avail: 0.0104999999999999, tvl: 0.1, warn: false, pct: '10.5' },
    // 정확한 몫 10.449999999999은 버리는 부분이 절반 미만이라 10.4(13자리 아래까지 보고 판정)
    { avail: 0.010449999999999, tvl: 0.1, warn: false, pct: '10.4' },
    // 정확한 몫 10.45는 절반이라 올림 10.5
    { avail: 0.01045, tvl: 0.1, warn: false, pct: '10.5' },
  ];
  for (const c of cases) {
    const ctx = JSON.stringify(c);
    assert.equal(isLiqWarn(c), c.warn, ctx);
    assert.equal(refWarn(c), c.warn, ctx);
    assert.equal(pctText(c), c.pct, ctx);
    assert.equal(refPct(c), c.pct, ctx);
  }
  // Total TVL: 1.04999999999999 + 0.00000000000001 = 1.05 정확히 → 표시할 때 한 번 반올림해 1.1(부동소수 합 1.0499999999999998이면 1.0)
  const html = earnHtml({ vaults: [{ ...V1, tvl: 1.04999999999999 }, { ...V2, tvl: 0.00000000000001 }], requests: [], filter: defaultFilter() });
  assert.equal(statValues(html)[0], 'USDC 1.1M');
  // 합 0.0499999999999 + 0.00000000000009 = 0.04999999999999(14자리)는 반올림 경계 바로 아래라 0.0
  const html2 = earnHtml({ vaults: [{ ...V1, tvl: 0.0499999999999 }, { ...V2, tvl: 0.00000000000009 }], requests: [], filter: defaultFilter() });
  assert.equal(statValues(html2)[0], 'USDC 0.0M');
  // 합 0.0499999999999 + 0.0000000000001 = 0.05 정확히 → 0.1
  const html3 = earnHtml({ vaults: [{ ...V1, tvl: 0.0499999999999 }, { ...V2, tvl: 0.0000000000001 }], requests: [], filter: defaultFilter() });
  assert.equal(statValues(html3)[0], 'USDC 0.1M');
});

test('AC48 6장 선택지에서 빠진 값 행 (불변식, Q36): 선택지에 없는 Curator, Exposed 값은 "All"과 같은 결과이고 선택 상자는 All이다', () => {
  const r = rng(36);
  for (let k = 0; k < N; k += 1) {
    const vaults = randomVaults(r, Math.floor(r() * 6));
    const opts = curatorOptions(vaults);
    const st = EARN_STATUSES.map((s) => s.value).filter(() => r() < 0.3);
    const q = pick(r, ['', 'vault 1', '00', 'zzz']);
    const goneCur = pick(r, ['Gone', 'MEV', 'steakhouse', ...CURATORS]);
    const goneEx = pick(r, ['Maybe', 'on', '', 'All', 'On', 'Off']);
    const f: EarnFilter = { q, cur: goneCur, st, ex: goneEx };
    const curIn = opts.includes(goneCur);
    const exIn = ['All', 'On', 'Off'].includes(goneEx);
    const norm: EarnFilter = { q, cur: curIn ? goneCur : 'All', st, ex: exIn ? goneEx : 'All' };
    const ctx = `${JSON.stringify(vaults.map((v) => [v.id, v.curator, v.exposed, v.status]))} ${JSON.stringify(f)}`;
    const a = earnResultsHtml({ vaults, requests: [], filter: f });
    const b = earnResultsHtml({ vaults, requests: [], filter: norm });
    assert.equal(a, b, ctx);
    const page = earnHtml({ vaults, requests: [], filter: f });
    assert.deepEqual(selected(page, 'ecur'), [norm.cur], ctx);
    assert.deepEqual(selected(page, 'eex'), [norm.ex], ctx);
  }
});
