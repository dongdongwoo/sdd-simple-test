// EARN-001 스펙 변경(Q30–Q42) 단위 테스트. 바뀌거나 새로 정해진 항목을 화면 HTML, 계산 함수, styles.css 규칙으로 본다.
// 브라우저 동작(AC19 계산된 색, AC39 AC42–AC46 AC50 AC51)은 e2e/earn-001-change.test.ts에서 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SAMPLE } from '../web/data/sample.ts';
import type { EarnFilter, EarnRequest, EarnVault } from '../web/lib/earn.ts';
import { curatorOptions, defaultFilter, earnSummary, isLiqWarn, pctText } from '../web/lib/earn.ts';
import { EARN_IDS, earnHtml, earnResultsHtml } from '../web/views/earn.ts';
import { roundFixed } from '../web/lib/dashboard.ts';

const unesc = (s: string): string =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = (s: string): string => unesc(s.replace(/<br>/g, '\n').replace(/<[^>]+>/g, ''));

const V1 = SAMPLE.vaults[0] as EarnVault;
const V2 = SAMPLE.vaults[1] as EarnVault;
const NOREQ: EarnRequest[] = [];

function f(patch: Partial<EarnFilter> = {}): EarnFilter {
  return { ...defaultFilter(), ...patch };
}
function page(vaults: readonly EarnVault[], filter: EarnFilter = f(), requests: readonly EarnRequest[] = NOREQ): string {
  return earnHtml({ vaults, requests, filter, csvBusy: false });
}
function v2(patch: Partial<EarnVault>): EarnVault[] {
  return [V1, { ...V2, ...patch }];
}
function rowOf(html: string, id: string): string {
  const r = [...html.matchAll(/<tr[^>]*>.*?<\/tr>/gs)].map((m) => m[0]).find((x) => x.includes(`data-value="${id}"`));
  assert.ok(r, `${id} 행이 없다`);
  return r;
}
function cells(row: string): Array<{ attrs: string; inner: string; text: string }> {
  return [...row.matchAll(/<td([^>]*)>(.*?)<\/td>/gs)].map((m) => ({ attrs: m[1] ?? '', inner: m[2] ?? '', text: text(m[2] ?? '') }));
}
function statValues(html: string): string[] {
  return [...html.matchAll(/<div class="stat"><div class="l">[^<]*<\/div><div class="v">(.*?)<\/div>/g)].map((m) => unesc(m[1] ?? ''));
}
function filterBox(html: string): string {
  return /<div class="filters" data-filters>(.*?)<\/div><\/section>/s.exec(html)?.[1] ?? '';
}
function selected(html: string, id: string): string[] {
  const sel = new RegExp(`<select id="${id}"[^>]*>(.*?)</select>`).exec(html)?.[1] ?? '';
  return [...sel.matchAll(/<option value="([^"]*)" selected>/g)].map((m) => m[1] ?? '');
}

// ---- Q30: AC18, EX19 ----

test('AC18 EX19 (Q30): avail 0.29, tvl 4면 정확한 몫 7.25를 절반 올림해 7.3%, 경고와 Low, 요약 16.4M / 1', () => {
  const html = page(v2({ avail: 0.29, tvl: 4 }));
  const row = rowOf(html, 'VLT-002');
  assert.match(row, /^<tr class="click hl-warn"/);
  const c = cells(row)[3];
  assert.equal(c?.inner, '0.29M · 7.3% <span class="badge warn">Low</span>');
  assert.equal(statValues(html)[0], 'USDC 16.4M');
  assert.equal(statValues(html)[2], '1');
  // 부동소수 나눗셈 0.29 / 4 × 100 = 7.249999… 를 fmt로 반올림하면 "7.2"가 된다. 정확한 몫으로 계산해야 7.3이다.
  assert.equal(pctText({ avail: 0.29, tvl: 4 }), '7.3');
});

test('AC18 (Q30): 비율은 버리는 부분이 정확히 절반이면 올리고 절반 미만이면 버린다', () => {
  assert.equal(pctText({ avail: 0.0105, tvl: 1 }), '1.1'); // 1.05 → 1.1
  assert.equal(pctText({ avail: 0.01049999, tvl: 1 }), '1.0'); // 1.049999 → 1.0
  assert.equal(pctText({ avail: 1, tvl: 3 }), '33.3'); // 33.333… → 33.3
  assert.equal(pctText({ avail: 2, tvl: 3 }), '66.7'); // 66.666… → 66.7
  assert.equal(pctText({ avail: 0.00145, tvl: 0.01 }), '14.5');
});

// ---- Q31: 4장 머리말, 5.1, 6장 소수 자릿수 행, EX20 ----

test('AC2 AC4 AC17 AC18 AC19 EX20 (Q31): tvl 소수 13자리는 자르지 않고 비교해 경고, 표시는 한 번 반올림', () => {
  const html = page(v2({ avail: 0.3, tvl: 3.0000000000001 }));
  const row = rowOf(html, 'VLT-002');
  assert.match(row, /^<tr class="click hl-warn"/);
  const c = cells(row);
  assert.equal(c[2]?.text, '3.0M');
  assert.equal(c[3]?.inner, '0.30M · 10.0% <span class="badge warn">Low</span>');
  assert.equal(c[3]?.attrs, ' class="c-avail t-warn b"');
  assert.deepEqual(statValues(html), ['USDC 15.4M', '184', '1']);
  assert.equal(isLiqWarn({ avail: 0.3, tvl: 3.0000000000001 }), true);
});

test('6장 소수 자릿수 행 (Q31): 12자리를 넘는 avail, tvl의 합과 비교도 자르지 않는다', () => {
  // 합: 0.1234567890123 + 0.0000000000001 = 0.1234567890124 (12자리에서 잘랐다면 0.123456789012)
  const s = earnSummary([{ ...V1, tvl: 0.1234567890123 }, { ...V2, tvl: 0.0000000000001 }]);
  assert.equal(roundFixed(s.tvl, 13), '0.1234567890124');
  // 0.29999999999999 × 100 = 29.999999999999 < 30 → 경고. 0.3000000000001 × 100 = 30.00000000001 ≥ 30 → 경고 아님
  assert.equal(isLiqWarn({ avail: 0.29999999999999, tvl: 3 }), true);
  assert.equal(isLiqWarn({ avail: 0.3000000000001, tvl: 3 }), false);
});

// ---- Q40: AC19 ----

test('AC19 (Q40): 경고 행 전체 배경은 --warn-bg, Available liquidity 칸 글자는 --warn 색의 굵은 글자(styles.css 규칙)', () => {
  const css = readFileSync(new URL('../web/styles.css', import.meta.url), 'utf8');
  assert.match(css, /tr\.hl-warn td\{background:var\(--warn-bg\)\}/);
  assert.match(css, /tr\.hl-warn td\.t-warn\{color:var\(--warn\)\}/);
  const row = rowOf(page([V1, V2]), 'VLT-002');
  assert.match(row, /^<tr class="click hl-warn"/);
  assert.equal(cells(row)[3]?.attrs, ' class="c-avail t-warn b"');
});

// ---- Q35: AC47 ----

test('AC47 (Q35): 스위치 aria-label은 "New deposits · id", "Exposed · id"이고 상태는 aria-checked', () => {
  const c = cells(rowOf(page(v2({ newDep: false, exposed: true })), 'VLT-002'));
  assert.match(c[7]?.inner ?? '', /<button[^>]* id="vdep-VLT-002" aria-checked="false" aria-label="New deposits · VLT-002" disabled>Off<\/button>/);
  assert.match(c[8]?.inner ?? '', /<button[^>]* id="vexp-VLT-002" aria-checked="true" aria-label="Exposed · VLT-002" disabled>On<\/button>/);
  const odd = cells(rowOf(page([{ ...V1, id: 'a"<b>' }]), 'a&quot;&lt;b&gt;'));
  assert.match(odd[7]?.inner ?? '', /aria-label="New deposits · a&quot;&lt;b&gt;"/);
});

// ---- Q36: AC48 ----

test('AC48 (Q36): 고른 Curator 값이 선택지에서 빠지면 선택 상자는 All이고 거르지 않는다', () => {
  const html = page([V1, V2], f({ cur: 'Gauntlet' }));
  assert.deepEqual(selected(html, 'ecur'), ['All']);
  assert.match(html, /<h2>Vaults · 2<\/h2>/);
  // 선택지에 있으면 그대로 거른다.
  const kept = page([V1, { ...V2, curator: 'Gauntlet' }], f({ cur: 'Gauntlet' }));
  assert.deepEqual(selected(kept, 'ecur'), ['Gauntlet']);
  assert.match(kept, /<h2>Vaults · 1<\/h2>/);
  assert.deepEqual(curatorOptions([V1, V2]), ['All', 'Steakhouse']);
});

test('AC48 (Q36): Exposed 값이 선택지 밖이면 선택 상자는 All이고 거르지 않는다(결과 영역만 그릴 때도 같다)', () => {
  const html = page([V1, V2], f({ ex: 'Maybe' }));
  assert.deepEqual(selected(html, 'eex'), ['All']);
  assert.match(html, /<h2>Vaults · 2<\/h2>/);
  assert.match(earnResultsHtml({ vaults: [V1, V2], requests: NOREQ, filter: f({ ex: 'Maybe', cur: 'Gone' }) }), /^<h2>Vaults · 2<\/h2>/);
});

// ---- Q38: AC49 ----

test('AC49 (Q38): Status 체크박스는 fieldset/legend 안, 각 체크박스는 글자를 감싼 label 안, 나머지 셋은 label for', () => {
  const box = filterBox(page([V1, V2]));
  const fs = /<fieldset[^>]*><legend>Status<\/legend>(.*?)<\/fieldset>/s.exec(box)?.[1] ?? '';
  const labels = [...fs.matchAll(/<label[^>]*><input type="checkbox" id="(est-[a-z]+)"[^>]*>([^<]*)<\/label>/g)].map((m) => [m[1], m[2]]);
  assert.deepEqual(labels, [
    ['est-active', 'Active'],
    ['est-closed', 'Closed to New Deposits'],
    ['est-deactivated', 'Deactivated'],
  ]);
  assert.equal([...box.matchAll(/type="checkbox"/g)].length, 3);
  for (const [lab, id] of [
    ['Vault ID / Name', 'eq'],
    ['Curator', 'ecur'],
    ['Exposed', 'eex'],
  ] as const) {
    assert.ok(box.includes(`<label for="${id}">${lab}</label>`), lab);
    assert.match(box, new RegExp(`<(input|select)[^>]* id="${id}"|<select id="${id}"`));
  }
});

// ---- Q39: AC50 (문서 순서) ----

test('AC50 (Q39): Pending은 문서 순서상 스위치 뒤에 있고 CSS로 아래 줄(block)에 보인다', () => {
  const html = page([V1, V2], f(), [{ status: 'In Review', target: 'VLT-001' }]);
  const c = cells(rowOf(html, 'VLT-001'));
  for (const i of [7, 8]) assert.match(c[i]?.inner ?? '', /<\/button> <span class="pend">Pending<\/span>$/);
  const css = readFileSync(new URL('../web/styles.css', import.meta.url), 'utf8');
  assert.match(css, /\.earn-card \.c-sw \.pend\{display:block/);
});

// ---- Q37, Q41: 5.2, AC6 ----

test('5.2 (Q37 Q41): 머리 버튼 id earn-csv, earn-register와 검색 칸 id eq', () => {
  assert.equal(EARN_IDS.csv, 'earn-csv');
  assert.equal(EARN_IDS.register, 'earn-register');
  assert.equal(EARN_IDS.q, 'eq');
  const html = page([V1, V2]);
  assert.match(html, /<button[^>]* id="earn-csv"[^>]*>Export CSV<\/button>/);
  assert.match(html, /<button[^>]* id="earn-register"[^>]*>\+ Register vault<\/button>/);
  assert.match(html, /<input type="text" id="eq"/);
});

test('AC6 (Q41): Curator 선택지는 All 뒤에 볼트 목록에서 처음 나온 순서로 중복 없이', () => {
  const list: EarnVault[] = [
    { ...V1, curator: 'Zeta' },
    { ...V2, curator: 'Alpha' },
    { ...V2, id: 'VLT-003', curator: 'Zeta' },
    { ...V2, id: 'VLT-004', curator: 'Mid' },
  ];
  assert.deepEqual(curatorOptions(list), ['All', 'Zeta', 'Alpha', 'Mid']);
  const opts = [...(/<select id="ecur"[^>]*>(.*?)<\/select>/.exec(page(list))?.[1] ?? '').matchAll(/<option value="([^"]*)"/g)].map((m) => m[1]);
  assert.deepEqual(opts, ['All', 'Zeta', 'Alpha', 'Mid']);
});
