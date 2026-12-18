// EARN-001 검증 단위 테스트(검증 담당). 스펙 식을 BigInt로 따로 계산한 기준값과 화면 값을 임의 입력에서 비교하고,
// 스펙에서 따라 나오는 불변식(거른 목록은 부분집합이고 순서 유지, 필터는 AND, 요약은 순서·필터와 무관,
// 요약의 Liquidity warnings = 강조된 행 수)을 검사한다. 난수 씨앗은 고정하고 실패하면 입력을 출력한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE } from '../web/data/sample.ts';
import type { EarnFilter, EarnRequest, EarnVault } from '../web/lib/earn.ts';
import { EARN_STATUSES, defaultFilter, earnSummary, filterVaults, isLiqWarn, pctText } from '../web/lib/earn.ts';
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

// ---- 기준 계산(스펙 식 그대로, BigInt, 백만 USDC × 10^6 = USDC 최소 단위) ----
function micro(n: number): bigint {
  const s = String(n);
  const [i = '0', f = ''] = s.split('.');
  if (/e/i.test(s) || f.length > 6) throw new Error(`기준 계산 범위 밖 ${n}`);
  return BigInt(i + f.padEnd(6, '0'));
}
/** 10^6 배 정수를 숫자로(소수 6자리 이내라 정확한 십진 표기를 그대로 읽는다). */
function fromMicro(x: bigint): number {
  const s = x.toString().padStart(7, '0');
  return Number(`${s.slice(0, -6)}.${s.slice(-6)}`);
}
const commas = (x: string): string => x.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
/** 10^scale 배 정수를 소수 digits자리로 반올림(절반 올림, 양수)해 천 단위 구분을 넣는다. */
function show(x: bigint, scale: number, digits: number): string {
  const unit = 10n ** BigInt(scale - digits);
  const q = x / unit;
  const v = (x % unit) * 2n >= unit ? q + 1n : q;
  const s = v.toString().padStart(digits + 1, '0');
  return digits === 0 ? commas(s) : `${commas(s.slice(0, -digits))}.${s.slice(-digits)}`;
}
/** 4장 머리말: tvl > 0 이고 avail × 100 < tvl × 10(정수 비교). */
const refWarn = (v: Pick<EarnVault, 'tvl' | 'avail'>): boolean => micro(v.tvl) > 0n && micro(v.avail) * 100n < micro(v.tvl) * 10n;
/** AC18 pct = avail / tvl × 100(tvl 0이면 0)을 소수 1자리로 한 번 반올림한 값(유리수로 정확히). */
function refPct(v: Pick<EarnVault, 'tvl' | 'avail'>): string {
  const t = micro(v.tvl);
  if (t === 0n) return '0.0';
  const num = micro(v.avail) * 1000n; // pct × 10 = avail × 1000 / tvl
  const q = num / t;
  const r = num % t;
  const tenths = r * 2n >= t ? q + 1n : q;
  return show(tenths, 1, 1);
}

// ---- 임의 볼트 ----
const CURATORS = ['Steakhouse', 'Gauntlet', 'Re7', 'MEV'];
const NAMES = ['Hanwha Earn Vault', 'Alpha', 'Beta II', 'Gamma Vault', 'Delta'];
const STATUSES = EARN_STATUSES.map((s) => s.value);
/** 소수 0~6자리 값(0 포함). 소수 12자리를 넘는 값(Q31)은 test/earn-001-verify-2.test.ts에서 본다. */
function amount(r: () => number, maxInt: number): number {
  const d = Math.floor(r() * 7);
  const scaled = Math.floor(r() * maxInt * 10 ** d);
  return Number((scaled / 10 ** d).toFixed(d));
}
function randomVaults(r: () => number, n: number): EarnVault[] {
  const out: EarnVault[] = [];
  for (let i = 0; i < n; i += 1) {
    const tvl = r() < 0.1 ? 0 : amount(r, 50);
    // 입력 계약(5.1): avail ≤ tvl, 음수 없음
    let avail = r() < 0.1 ? 0 : amount(r, Math.max(1, Math.ceil(tvl)));
    if (avail > tvl) avail = tvl;
    // 경계 근처 값을 일부러 섞는다(정확히 10%, 10% 바로 아래)
    const edge = r();
    const t = micro(tvl);
    if (t > 0n && t % 10n === 0n && edge < 0.2) avail = fromMicro(t / 10n - (edge < 0.1 ? 0n : 1n));
    const v: EarnVault = {
      id: `VLT-${String(i + 1).padStart(3, '0')}`,
      name: pick(r, NAMES),
      curator: pick(r, CURATORS),
      addr: '0xabc…def',
      tvl,
      avail,
      apy: amount(r, 20),
      min: Math.floor(r() * 100000),
      dapN: Math.floor(r() * 5000),
      newDep: r() < 0.5,
      exposed: r() < 0.5,
      status: pick(r, STATUSES),
    };
    if (r() < 0.5) v.curatorChanged = r() < 0.5;
    out.push(v);
  }
  return out;
}
// Curator 값은 화면 선택지(AC6: 데이터의 curator 값)에서만 고른다. 선택지 밖 값(AC48)은 test/earn-001-verify-2.test.ts에서 본다.
function randomFilter(r: () => number, vaults: readonly EarnVault[]): EarnFilter {
  const st = STATUSES.filter(() => r() < 0.35);
  const qs = ['', '  ', 'vlt', 'VLT-00', 'ii', 'vault', '001', ' Alpha ', 'zzz', ...vaults.map((v) => v.id.slice(-3))];
  return { q: pick(r, qs), cur: r() < 0.5 || vaults.length === 0 ? 'All' : pick(r, vaults.map((v) => v.curator)), st, ex: pick(r, ['All', 'On', 'Off']) };
}
function shuffle<T>(r: () => number, xs: readonly T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j] as T, a[i] as T];
  }
  return a;
}

// ---- HTML 읽기 ----
const unesc = (s: string): string => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
function stats(html: string): string[] {
  return [...html.matchAll(/<div class="stat"><div class="l">.*?<\/div><div class="v">(.*?)<\/div>(?:<div class="x">(.*?)<\/div>)?<\/div>/g)].map((m) => unesc(`${m[1]}|${m[2] ?? ''}`));
}
function rows(html: string): string[] {
  const body = /<tbody>(.*)<\/tbody>/s.exec(html)?.[1] ?? '';
  return [...body.matchAll(/<tr[^>]*>.*?<\/tr>/gs)].map((m) => m[0]);
}
const rowId = (row: string): string => unesc(/data-value="([^"]*)"/.exec(row)?.[1] ?? '');
function cellTexts(row: string): string[] {
  return [...row.matchAll(/<td[^>]*>(.*?)<\/td>/gs)].map((m) => unesc((m[1] ?? '').replace(/<br>/g, '\n').replace(/<[^>]+>/g, '')));
}

const N = 300;

test('AC2 AC3 AC4 (불변식): 요약 3칸은 BigInt 기준값과 같고, 볼트 순서를 섞어도 필터를 바꿔도 같다', () => {
  const r = rng(20261216);
  for (let k = 0; k < N; k += 1) {
    const vaults = randomVaults(r, Math.floor(r() * 7));
    const ctx = JSON.stringify(vaults);
    const tvlSum = vaults.reduce((a, v) => a + micro(v.tvl), 0n);
    const expected = [
      `USDC ${show(tvlSum, 6, 1)}M|${vaults.length} vaults`,
      `${vaults.reduce((a, v) => a + v.dapN, 0)}|All via DAP (deposit gate)`,
      `${vaults.filter(refWarn).length}|`,
    ];
    const html = earnHtml({ vaults, requests: [], filter: defaultFilter() });
    assert.deepEqual(stats(html), expected, ctx);
    // AC5: 필터와 무관
    const filter = randomFilter(r, vaults);
    assert.deepEqual(stats(earnHtml({ vaults, requests: [], filter })), expected, `${ctx} ${JSON.stringify(filter)}`);
    // 순서와 무관
    assert.deepEqual(stats(earnHtml({ vaults: shuffle(r, vaults), requests: [], filter: defaultFilter() })), expected, ctx);
  }
});

test('AC4 AC19 AC20 R7 (불변식): 경고 판정은 정수 비교 기준값과 같고, 요약의 Liquidity warnings = 강조(hl-warn)와 Low 배지가 있는 행 수', () => {
  const r = rng(7);
  for (let k = 0; k < N; k += 1) {
    const vaults = randomVaults(r, 1 + Math.floor(r() * 6));
    const ctx = JSON.stringify(vaults);
    for (const v of vaults) assert.equal(isLiqWarn(v), refWarn(v), JSON.stringify(v));
    const html = earnHtml({ vaults, requests: [], filter: defaultFilter() });
    const rs = rows(html);
    const warnRows = rs.filter((x) => /^<tr class="click hl-warn"/.test(x));
    const lowRows = rs.filter((x) => />Low<\/span>/.test(x));
    assert.equal(String(warnRows.length), stats(html)[2]?.split('|')[0], ctx);
    assert.deepEqual(lowRows.map(rowId), warnRows.map(rowId), ctx);
    assert.deepEqual(warnRows.map(rowId), vaults.filter(refWarn).map((v) => v.id), ctx);
  }
});

test('AC4 AC19 AC20 6장 비율 10% 행(고정 입력): 정확히 10%와 바로 아래', () => {
  for (const [tvl, avail, warn] of [
    [0.000001, 0, true],
    [0.00001, 0.000001, false], // 정확히 10%
    [0.00001, 0, true],
    [1000000, 100000, false],
    [1000000, 99999.999999, true],
    [0.3, 0.03, false],
    [0.7, 0.07, false],
    [12.345678, 1.234567, true], // 1234567×100 < 12345678×10
    [12.34567, 1.234567, false], // 정확히 10%
  ] as const) {
    assert.equal(isLiqWarn({ tvl, avail }), warn, `${tvl} ${avail}`);
    assert.equal(refWarn({ tvl, avail }), warn, `기준 ${tvl} ${avail}`);
  }
});

test('AC17 AC18 (불변식): 행의 TVL, Available liquidity, APY, Min deposit, Depositors 글자는 스펙 식의 기준값과 같다', () => {
  const r = rng(99);
  for (let k = 0; k < N; k += 1) {
    const vaults = randomVaults(r, 1 + Math.floor(r() * 4));
    const html = earnResultsHtml({ vaults, requests: [], filter: defaultFilter() });
    const rs = rows(html);
    vaults.forEach((v, i) => {
      const c = cellTexts(rs[i] ?? '');
      const ctx = JSON.stringify(v);
      assert.equal(c[1], v.curator, ctx);
      assert.equal(c[2], `${show(micro(v.tvl), 6, 1)}M`, ctx);
      const low = refWarn(v) ? ' Low' : '';
      assert.equal(c[3], `${show(micro(v.avail), 6, 2)}M · ${refPct(v)}%${low}`, ctx);
      assert.equal(c[4], `${show(micro(v.apy), 6, 2)}%`, ctx);
      assert.equal(c[5], show(BigInt(v.min), 0, 0), ctx);
      assert.equal(c[6], String(v.dapN), ctx);
      assert.equal(pctText(v), refPct(v), ctx);
    });
  }
});

test('AC18 6장 tvl 0 행(고정 입력): 비율의 반올림 경계', () => {
  for (const [tvl, avail, pct] of [
    [8, 0.1, '1.3'], // 1.25 → 1.3
    [8, 0.0996, '1.2'], // 1.245 → 1.2
    [3, 1, '33.3'],
    [3, 2, '66.7'],
    [0, 0, '0.0'],
    [7, 7, '100.0'],
    [0.000003, 0.000001, '33.3'],
  ] as const) {
    assert.equal(pctText({ tvl, avail }), pct, `${tvl} ${avail}`);
    assert.equal(refPct({ tvl, avail }), pct, `기준 ${tvl} ${avail}`);
  }
});

test('AC7~AC11 AC12 AC14 (불변식): 거른 목록은 각 필터 조건을 모두 만족하는 볼트 전부이고, 볼트 목록의 부분집합이며 순서를 지킨다', () => {
  const r = rng(424242);
  for (let k = 0; k < N; k += 1) {
    const vaults = randomVaults(r, Math.floor(r() * 8));
    const filter = randomFilter(r, vaults);
    const ctx = `${JSON.stringify(vaults)} ${JSON.stringify(filter)}`;
    const q = filter.q.trim().toLowerCase();
    const expected = vaults.filter(
      (v) =>
        (v.id + v.name).toLowerCase().includes(q) &&
        (filter.cur === 'All' || v.curator === filter.cur) &&
        (filter.st.length === 0 || filter.st.includes(v.status)) &&
        (filter.ex === 'All' || (filter.ex === 'On' ? v.exposed : !v.exposed)),
    );
    const got = filterVaults(vaults, filter);
    assert.deepEqual(got.map((v) => v.id), expected.map((v) => v.id), ctx);
    // AND: 각 필터 하나만 건 결과의 교집합과 같다(AC11)
    const one = (p: Partial<EarnFilter>): Set<string> => new Set(filterVaults(vaults, { ...defaultFilter(), ...p }).map((v) => v.id));
    const sets = [one({ q: filter.q }), one({ cur: filter.cur }), one({ st: filter.st }), one({ ex: filter.ex })];
    assert.deepEqual(got.map((v) => v.id), vaults.map((v) => v.id).filter((id) => sets.every((s) => s.has(id))), ctx);
    // AC9: 체크 집합 S의 결과 = 각 값 하나만 체크한 결과의 합집합
    if (filter.st.length > 0) {
      const union = new Set(filter.st.flatMap((s) => filterVaults(vaults, { ...defaultFilter(), st: [s] }).map((v) => v.id)));
      assert.deepEqual([...one({ st: filter.st })].sort(), [...union].sort(), ctx);
    }
    // 화면: 표 제목 건수와 행 순서(AC12, AC14)
    const html = earnResultsHtml({ vaults, requests: [], filter });
    assert.equal(/<h2>Vaults · (\d+)<\/h2>/.exec(html)?.[1], String(expected.length), ctx);
    const ids = rows(html).map(rowId).filter((x) => x !== '');
    assert.deepEqual(ids, expected.map((v) => v.id), ctx);
    if (expected.length === 0) assert.match(html, /<td colspan="10" class="empty">No results<\/td>/, ctx);
    // 같은 입력은 같은 결과
    assert.equal(earnResultsHtml({ vaults, requests: [], filter }), html, ctx);
  }
});

test('AC31 (불변식): Pending은 In Review이고 target이 볼트 id인 요청이 있는 볼트에만, 칸마다 한 번', () => {
  const r = rng(31);
  for (let k = 0; k < N; k += 1) {
    const vaults = randomVaults(r, 1 + Math.floor(r() * 4));
    const requests: EarnRequest[] = Array.from({ length: Math.floor(r() * 5) }, () => ({
      status: pick(r, ['In Review', 'Approved', 'Rejected']),
      target: pick(r, [...vaults.map((v) => v.id), 'VLT-999', 'MKT-1']),
    }));
    const ctx = `${JSON.stringify(vaults.map((v) => v.id))} ${JSON.stringify(requests)}`;
    const rs = rows(earnResultsHtml({ vaults, requests, filter: defaultFilter() }));
    vaults.forEach((v, i) => {
      const pend = requests.some((q) => q.status === 'In Review' && q.target === v.id);
      const c = cellTexts(rs[i] ?? '');
      assert.equal(c[7], `${v.newDep ? 'On' : 'Off'}${pend ? ' Pending' : ''}`, ctx);
      assert.equal(c[8], `${v.exposed ? 'On' : 'Off'}${pend ? ' Pending' : ''}`, ctx);
      assert.equal([...(rs[i] ?? '').matchAll(/Pending/g)].length, pend ? 2 : 0, ctx);
      // AC30 + EARN-002 R8, AC1, AC2, AC27: 스위치는 승인 대기로 잠긴 볼트에서만 disabled(EARN-002 이전의 "늘 disabled"는 D47의 임시 상태)
      assert.equal([...(rs[i] ?? '').matchAll(/role="switch"[^>]* disabled>/g)].length, pend ? 2 : 0, ctx);
      assert.equal([...(rs[i] ?? '').matchAll(/role="switch"/g)].length, 2, ctx);
    });
  }
});

test('AC6 AC29: 초기 데이터에 볼트를 더하면 Curator 선택지가 처음 나온 순서로 늘어난다(예시 데이터 기반)', () => {
  const extra: EarnVault[] = [
    { ...(SAMPLE.vaults[0] as EarnVault), id: 'VLT-009', curator: 'Zeta' },
    { ...(SAMPLE.vaults[0] as EarnVault), id: 'VLT-010', curator: 'Alpha' },
    { ...(SAMPLE.vaults[0] as EarnVault), id: 'VLT-011', curator: 'Zeta' },
  ];
  const html = earnHtml({ vaults: [...(SAMPLE.vaults as EarnVault[]), ...extra], requests: [], filter: defaultFilter() });
  const opts = [...(/<select id="ecur"[^>]*>(.*?)<\/select>/.exec(html)?.[1] ?? '').matchAll(/<option value="([^"]*)"/g)].map((m) => m[1]);
  assert.deepEqual(opts, ['All', 'Steakhouse', 'Zeta', 'Alpha']);
});

test('AC33 6장 빈 볼트 목록: 필터 값이 있어도 표 머리 10개와 No results', () => {
  const html = earnResultsHtml({ vaults: [], requests: [], filter: { q: 'x', cur: 'All', st: ['Active'], ex: 'On' } });
  assert.equal([...html.matchAll(/<th>/g)].length, 10);
  assert.match(html, /^<h2>Vaults · 0<\/h2>/);
  assert.match(html, /<td colspan="10" class="empty">No results<\/td>/);
});
