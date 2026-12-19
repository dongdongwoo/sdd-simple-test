// EARN-001 Earn › Vault List 단위 테스트. 화면 HTML 문자열과 계산 함수를 검사한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE, LIQ_WARN_PCT } from '../web/data/sample.ts';
import type { EarnFilter, EarnRequest, EarnVault } from '../web/lib/earn.ts';
import {
  EARN_STATUSES,
  EXPOSED_OPTIONS,
  curatorOptions,
  defaultFilter,
  earnSummary,
  filterFromUi,
  filterVaults,
  hasPending,
  isLiqWarn,
  pctText,
  toggleStatus,
} from '../web/lib/earn.ts';
import { EARN_COLUMNS, EARN_CSV_TOAST, EARN_IDS, EARN_Q_MAX, earnHtml, earnResultsHtml } from '../web/views/earn.ts';
import { roundFixed } from '../web/lib/dashboard.ts';

const unesc = (s: string): string =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = (s: string): string => unesc(s.replace(/<br>/g, '\n').replace(/<[^>]+>/g, ''));

const V1 = SAMPLE.vaults[0] as EarnVault;
const V2 = SAMPLE.vaults[1] as EarnVault;
const VAULTS: EarnVault[] = [V1, V2];
const NOREQ: EarnRequest[] = [];

function f(patch: Partial<EarnFilter> = {}): EarnFilter {
  return { ...defaultFilter(), ...patch };
}

function page(o: { vaults?: readonly EarnVault[]; requests?: readonly EarnRequest[]; filter?: EarnFilter; csvBusy?: boolean } = {}): string {
  return earnHtml({ vaults: o.vaults ?? VAULTS, requests: o.requests ?? NOREQ, filter: o.filter ?? f(), csvBusy: o.csvBusy ?? false });
}

function v2(patch: Partial<EarnVault>): EarnVault[] {
  return [V1, { ...V2, ...patch }];
}

function bodyRows(html: string): string[] {
  const body = /<tbody>(.*)<\/tbody>/s.exec(html)?.[1] ?? '';
  return [...body.matchAll(/<tr[^>]*>.*?<\/tr>/gs)].map((m) => m[0]);
}

function cells(row: string): Array<{ attrs: string; inner: string; text: string }> {
  return [...row.matchAll(/<td([^>]*)>(.*?)<\/td>/gs)].map((m) => ({ attrs: m[1] ?? '', inner: m[2] ?? '', text: text(m[2] ?? '') }));
}

function rowOf(html: string, id: string): string {
  const r = bodyRows(html).find((x) => x.includes(`data-value="${id}"`));
  assert.ok(r, `${id} 행이 없다`);
  return r;
}

function stats(html: string): Array<{ l: string; v: string; x: string | null }> {
  const box = /<div class="stats">(.*?)<\/div><section/s.exec(html)?.[1] ?? '';
  return [...box.matchAll(/<div class="stat"><div class="l">(.*?)<\/div><div class="v">(.*?)<\/div>(?:<div class="x">(.*?)<\/div>)?<\/div>/g)].map((m) => ({
    l: unesc(m[1] ?? ''),
    v: unesc(m[2] ?? ''),
    x: m[3] !== undefined ? unesc(m[3]) : null,
  }));
}

function h2(html: string): string {
  return text(/<h2>(.*?)<\/h2>/.exec(html)?.[1] ?? '');
}

function rowIds(html: string): string[] {
  return bodyRows(html).map((r) => /data-value="([^"]*)"/.exec(r)?.[1] ?? '');
}

// ---- R1 ----

test('AC1: 제목 "Earn — Vaults"와 머리 버튼 Export CSV, + Register vault가 이 순서로 있다', () => {
  const html = page();
  assert.match(html, /<h1[^>]*>Earn — Vaults<\/h1>/);
  const acts = /<div class="acts">(.*?)<\/div>/s.exec(html)?.[1] ?? '';
  const labels = [...acts.matchAll(/<button[^>]*>(.*?)<\/button>/g)].map((m) => unesc(m[1] ?? ''));
  assert.deepEqual(labels, ['Export CSV', '+ Register vault']);
  assert.match(acts, /id="earn-csv"/);
  assert.match(acts, /<button type="button" class="btn" id="earn-csv"/);
  // EARN-003 Q24: 버튼에 Register vault 모달을 여는 동작(EARN-003 AC38)이 붙어 그 속성을 함께 본다.
  assert.match(acts, /<button type="button" class="btn p" id="earn-register" data-action="earn-register">/);
});

test('AC32: 역할과 관계없이 화면이 같다(버튼 둘이 늘 있다)', () => {
  // 화면 함수는 역할을 받지 않는다. ops, appr, co 모두 같은 HTML이다.
  const html = page();
  assert.ok(html.includes('>Export CSV</button>'));
  assert.ok(html.includes('>+ Register vault</button>'));
});

// EARN-003 Q24: "아무 일도 없다" 단언을 Register vault 모달을 여는 동작(EARN-003 AC38)에 맞게 고쳤다.
test('AC27: + Register vault 버튼은 disabled가 아니고 Register vault 모달을 여는 동작이 붙어 있다(EARN-003 AC38)', () => {
  const btn = /<button[^>]*id="earn-register"[^>]*>/.exec(page())?.[0] ?? '';
  assert.ok(btn);
  assert.doesNotMatch(btn, /disabled/);
  assert.match(btn, /data-action="earn-register"/);
});

test('AC38 AC39: Export CSV 버튼은 csvBusy일 때만 disabled이고 알림 문구는 프로토타입 문구다', () => {
  const free = /<button[^>]*id="earn-csv"[^>]*>/.exec(page())?.[0] ?? '';
  const busy = /<button[^>]*id="earn-csv"[^>]*>/.exec(page({ csvBusy: true }))?.[0] ?? '';
  assert.doesNotMatch(free, /disabled/);
  assert.match(free, /data-action="earn-csv"/);
  assert.match(busy, /disabled/);
  assert.equal(EARN_CSV_TOAST, 'CSV exported — current filter');
});

// ---- R2 요약 ----

test('AC2 AC3 AC4 EX1 EX2: 요약 3칸(초기 데이터)', () => {
  assert.deepEqual(stats(page()), [
    { l: 'Total TVL', v: 'USDC 15.5M', x: '2 vaults' },
    { l: 'Depositors', v: '184', x: 'All via DAP (deposit gate)' },
    { l: 'Liquidity warnings', v: '1', x: null },
  ]);
});

test('AC2: TVL은 tvl을 쓰고 dapAmt는 쓰지 않으며 합은 정확한 십진 값이다', () => {
  // 0.1 + 0.2 처럼 부동소수 합이 어긋나는 값도 정확히 더한다(부동소수 합은 0.30000000000000004).
  const s = earnSummary([{ ...V1, tvl: 0.1, dapAmt: 99 } as EarnVault, { ...V2, tvl: 0.2 }]);
  assert.equal(roundFixed(s.tvl, 12), '0.300000000000');
  assert.equal(s.count, 2);
  const html = page({ vaults: [{ ...V1, tvl: 1.05 }, { ...V2, tvl: 0 }] });
  // 1.05는 부동소수로 1.0500000000000000444지만 십진 값 1.05를 한 번 반올림해 1.1이다.
  assert.equal(stats(html)[0]?.v, 'USDC 1.1M');
});

test('AC3: Depositors는 천 단위 구분 기호 없이 쓴다', () => {
  const html = page({ vaults: v2({ dapN: 1092 }) });
  assert.equal(stats(html)[1]?.v, '1234');
});

test('AC4 EX12: avail 0인 볼트도 tvl > 0이면 센다', () => {
  assert.equal(stats(page({ vaults: v2({ avail: 0 }) }))[2]?.v, '1');
  assert.equal(earnSummary(v2({ avail: 0 })).liquidityWarnings, 1);
});

test('AC5 EX5 EX8: 요약은 필터와 관계없이 전체 볼트로 계산한다', () => {
  const base = stats(page());
  for (const filter of [f({ q: 'ii' }), f({ st: ['Deactivated'] }), f({ cur: 'Steakhouse' }), f({ ex: 'Off' })]) {
    assert.deepEqual(stats(page({ filter })), base);
  }
});

test('EX11: VLT-002 tvl 0, curatorChanged true', () => {
  const html = page({ vaults: v2({ tvl: 0, curatorChanged: true }) });
  const s = stats(html);
  assert.equal(s[0]?.v, 'USDC 12.4M');
  assert.equal(s[2]?.v, '0');
  const c = cells(rowOf(html, 'VLT-002'));
  assert.equal(c[3]?.text, '0.25M · 0.0%');
  assert.doesNotMatch(rowOf(html, 'VLT-002'), /hl-warn|Low/);
  assert.match(c[0]?.inner ?? '', /<span class="badge warn">Curator changed<\/span>/);
});

test('EX13: avail 0.3, tvl 3이면 정확히 10%라 강조하지 않는다', () => {
  const html = page({ vaults: v2({ avail: 0.3, tvl: 3 }) });
  const s = stats(html);
  assert.equal(s[0]?.v, 'USDC 15.4M');
  assert.equal(s[2]?.v, '0');
  const row = rowOf(html, 'VLT-002');
  assert.equal(cells(row)[3]?.text, '0.30M · 10.0%');
  assert.doesNotMatch(row, /hl-warn/);
  assert.doesNotMatch(row, />Low</);
});

test('EX14: avail 0.2988, tvl 3이면 "10.0%"로 보여도 강조한다', () => {
  const html = page({ vaults: v2({ avail: 0.2988, tvl: 3 }) });
  const s = stats(html);
  assert.equal(s[0]?.v, 'USDC 15.4M');
  assert.equal(s[2]?.v, '1');
  const row = rowOf(html, 'VLT-002');
  const c = cells(row)[3];
  assert.equal(c?.text, '0.30M · 10.0% Low');
  assert.match(row, /^<tr class="click hl-warn"/);
});

test('6장 빈 볼트 목록: 요약 0, 표 제목 Vaults · 0, No results', () => {
  const html = page({ vaults: [] });
  assert.deepEqual(stats(html), [
    { l: 'Total TVL', v: 'USDC 0.0M', x: '0 vaults' },
    { l: 'Depositors', v: '0', x: 'All via DAP (deposit gate)' },
    { l: 'Liquidity warnings', v: '0', x: null },
  ]);
  assert.equal(h2(html), 'Vaults · 0');
  assert.match(html, /<td colspan="10" class="empty">No results<\/td>/);
  // Curator 선택지는 All만
  assert.deepEqual(curatorOptions([]), ['All']);
});

// ---- R7 판정 ----

test('AC4 AC19 AC20: 유동성 경고 판정(정확한 십진 값, tvl 0 제외, avail 0 포함)', () => {
  assert.equal(LIQ_WARN_PCT, 10);
  assert.equal(isLiqWarn({ tvl: 3.1, avail: 0.25 }), true);
  assert.equal(isLiqWarn({ tvl: 12.4, avail: 2.3 }), false);
  assert.equal(isLiqWarn({ tvl: 3, avail: 0.3 }), false);
  assert.equal(isLiqWarn({ tvl: 3, avail: 0.2988 }), true);
  assert.equal(isLiqWarn({ tvl: 3, avail: 0.299999999999 }), true);
  assert.equal(isLiqWarn({ tvl: 5, avail: 0 }), true);
  assert.equal(isLiqWarn({ tvl: 0, avail: 0 }), false);
  assert.equal(isLiqWarn({ tvl: 0, avail: 0.25 }), false);
  // 부동소수로는 0.7 / 7 = 0.09999999999999999 < 0.1 이지만 정확히는 10%다.
  assert.equal(isLiqWarn({ tvl: 7, avail: 0.7 }), false);
});

test('AC18: 비율 표시는 avail / tvl × 100을 소수 1자리로 한 번 반올림한다', () => {
  assert.equal(pctText({ tvl: 12.4, avail: 2.3 }), '18.5');
  assert.equal(pctText({ tvl: 3.1, avail: 0.25 }), '8.1');
  assert.equal(pctText({ tvl: 3, avail: 0.2988 }), '10.0');
  assert.equal(pctText({ tvl: 0, avail: 0.25 }), '0.0');
  assert.equal(pctText({ tvl: 1, avail: 0.0125 }), '1.3');
  assert.equal(pctText({ tvl: 1, avail: 0.01249 }), '1.2');
  assert.equal(pctText({ tvl: 2, avail: 2 }), '100.0');
  assert.equal(pctText({ tvl: 4, avail: 0 }), '0.0');
  // avail과 tvl의 소수 자릿수가 달라도 같은 단위로 맞춰 나눈다.
  assert.equal(pctText({ tvl: 2.5, avail: 1 }), '40.0');
  assert.equal(pctText({ tvl: 8, avail: 0.25 }), '3.1');
});

// ---- R3 필터 ----

test('AC6: 필터 라벨 순서, 검색 칸, Curator, Status 체크박스, Exposed 선택지와 처음 값', () => {
  const html = page();
  const box = /<div class="filters" data-filters>(.*?)<\/div><\/section>/s.exec(html)?.[1] ?? '';
  const labels = [...box.matchAll(/<label for="[^"]*">(.*?)<\/label>|<legend>(.*?)<\/legend>/g)].map((m) => unesc(m[1] ?? m[2] ?? ''));
  assert.deepEqual(labels, ['Vault ID / Name', 'Curator', 'Status', 'Exposed']);
  const q = /<input type="text"[^>]*>/.exec(box)?.[0] ?? '';
  assert.match(q, /id="eq"/);
  assert.match(q, /value=""/);
  assert.match(q, /placeholder="Search vault"/);
  assert.deepEqual([...(/<select id="ecur".*?<\/select>/.exec(box)?.[0] ?? '').matchAll(/<option value="([^"]*)"( selected)?>/g)].map((m) => [m[1], m[2] !== undefined]), [
    ['All', true],
    ['Steakhouse', false],
  ]);
  assert.deepEqual([...(/<select id="eex".*?<\/select>/.exec(box)?.[0] ?? '').matchAll(/<option value="([^"]*)"( selected)?>/g)].map((m) => [m[1], m[2] !== undefined]), [
    ['All', true],
    ['On', false],
    ['Off', false],
  ]);
  const checks = [...box.matchAll(/<label class="chk"><input type="checkbox" id="([^"]*)" value="([^"]*)"[^>]*?( checked)?>(.*?)<\/label>/g)].map((m) => [m[1], m[2], m[3] !== undefined, m[4]]);
  assert.deepEqual(checks, [
    ['est-active', 'Active', false, 'Active'],
    ['est-closed', 'Closed to New Deposits', false, 'Closed to New Deposits'],
    ['est-deactivated', 'Deactivated', false, 'Deactivated'],
  ]);
  assert.match(box, /<fieldset class="f checks"><legend>Status<\/legend><div class="chk-row"><label class="chk">(?:(?!<\/label>).)*<\/label><label class="chk">(?:(?!<\/label>).)*<\/label><label class="chk">(?:(?!<\/label>).)*<\/label><\/div><\/fieldset><div class="f"><label for="eex">/);
  assert.ok(html.includes('</select></div></div></section>'));
  assert.deepEqual(EXPOSED_OPTIONS, ['All', 'On', 'Off']);
});

test('AC6 AC29: Curator 선택지는 데이터의 curator 값(중복 없이 처음 나온 순서)', () => {
  const list: EarnVault[] = [V1, { ...V2, id: 'VLT-003', curator: 'Gauntlet' }, V2, { ...V2, id: 'VLT-004', curator: 'Gauntlet' }];
  assert.deepEqual(curatorOptions(list), ['All', 'Steakhouse', 'Gauntlet']);
  const html = page({ vaults: list });
  assert.match(html, /<select id="ecur"[^>]*><option value="All" selected>All<\/option><option value="Steakhouse">Steakhouse<\/option><option value="Gauntlet">Gauntlet<\/option><\/select>/);
});

test('AC7 EX5 EX6 EX7 EX17: 검색어는 id+name에 대해 앞뒤 공백을 지우고 대소문자 없이 포함 검색', () => {
  const ids = (q: string): string[] => filterVaults(VAULTS, f({ q })).map((v) => v.id);
  assert.deepEqual(ids('ii'), ['VLT-002']);
  assert.deepEqual(ids('VLT-001'), ['VLT-001']);
  assert.deepEqual(ids('vlt-00'), ['VLT-001', 'VLT-002']);
  assert.deepEqual(ids('  VLT-002  '), ['VLT-002']);
  assert.deepEqual(ids('   '), ['VLT-001', 'VLT-002']);
  assert.deepEqual(ids(''), ['VLT-001', 'VLT-002']);
  // id와 name을 이어 붙인 문자열로 비교한다("001Hanwha").
  assert.deepEqual(ids('001hanwha'), ['VLT-001']);
  assert.deepEqual(ids('nothing'), []);
  assert.equal(h2(page({ filter: f({ q: 'ii' }) })), 'Vaults · 1');
  assert.equal(h2(page({ filter: f({ q: '  VLT-002  ' }) })), 'Vaults · 1');
  assert.equal(h2(page({ filter: f({ q: '   ' }) })), 'Vaults · 2');
});

test('AC7: 검색 칸에 현재 검색어를 이스케이프해 넣는다', () => {
  const html = page({ filter: f({ q: '"<a>&' }) });
  assert.match(html, /<input type="text" id="eq" value="&quot;&lt;a&gt;&amp;"/);
});

test('AC37: 검색 칸 maxlength는 500', () => {
  assert.equal(EARN_Q_MAX, 500);
  assert.match(page(), /<input type="text" id="eq"[^>]* maxlength="500">/);
});

test('AC8: Curator 선택값으로 거른다', () => {
  const list: EarnVault[] = [V1, { ...V2, curator: 'Gauntlet' }];
  assert.deepEqual(filterVaults(list, f({ cur: 'All' })).map((v) => v.id), ['VLT-001', 'VLT-002']);
  assert.deepEqual(filterVaults(list, f({ cur: 'Gauntlet' })).map((v) => v.id), ['VLT-002']);
  assert.deepEqual(filterVaults(list, f({ cur: 'Steakhouse' })).map((v) => v.id), ['VLT-001']);
});

test('AC9 EX8 EX15: Status 체크 집합으로 거른다(비면 전체)', () => {
  const list = v2({ status: 'Closed to New Deposits' });
  const ids = (st: string[]): string[] => filterVaults(list, f({ st })).map((v) => v.id);
  assert.deepEqual(ids([]), ['VLT-001', 'VLT-002']);
  assert.deepEqual(ids(['Active', 'Deactivated']), ['VLT-001']);
  assert.deepEqual(ids(['Closed to New Deposits']), ['VLT-002']);
  assert.deepEqual(ids(['Active', 'Closed to New Deposits']), ['VLT-001', 'VLT-002']);
  assert.deepEqual(filterVaults(VAULTS, f({ st: ['Deactivated'] })), []);
  const html = page({ filter: f({ st: ['Deactivated'] }) });
  assert.equal(h2(html), 'Vaults · 0');
  assert.match(html, /class="empty">No results</);
  assert.equal(h2(page({ vaults: list, filter: f({ st: ['Active', 'Deactivated'] }) })), 'Vaults · 1');
});

test('AC9: 체크된 Status 체크박스는 checked로 그린다', () => {
  const html = page({ filter: f({ st: ['Closed to New Deposits'] }) });
  assert.match(html, /id="est-closed" value="Closed to New Deposits" data-on="earn-st" checked>/);
  assert.match(html, /id="est-active" value="Active" data-on="earn-st">/);
});

test('AC9: toggleStatus는 고정 목록 순서로 넣고 뺀다', () => {
  assert.deepEqual(toggleStatus([], 'Deactivated', true), ['Deactivated']);
  assert.deepEqual(toggleStatus(['Deactivated'], 'Active', true), ['Active', 'Deactivated']);
  assert.deepEqual(toggleStatus(['Active', 'Deactivated'], 'Active', false), ['Deactivated']);
  assert.deepEqual(toggleStatus(['Active'], 'Active', true), ['Active']);
  assert.deepEqual(toggleStatus(['Active', 'Other'], 'Nope', true), ['Active']);
  assert.deepEqual(EARN_STATUSES.map((s) => s.id), ['est-active', 'est-closed', 'est-deactivated']);
});

test('AC10 EX9: Exposed 선택값으로 거른다', () => {
  const ids = (ex: string, list: EarnVault[] = VAULTS): string[] => filterVaults(list, f({ ex })).map((v) => v.id);
  assert.deepEqual(ids('Off'), []);
  assert.deepEqual(ids('On'), ['VLT-001', 'VLT-002']);
  assert.deepEqual(ids('All'), ['VLT-001', 'VLT-002']);
  const mixed = v2({ exposed: false });
  assert.deepEqual(ids('Off', mixed), ['VLT-002']);
  assert.deepEqual(ids('On', mixed), ['VLT-001']);
});

test('AC11 EX10: 모든 필터를 함께(AND) 적용한다', () => {
  const html = page({ filter: f({ cur: 'Steakhouse', st: ['Active'], ex: 'On', q: 'Earn Vault II' }) });
  assert.equal(h2(html), 'Vaults · 1');
  assert.deepEqual(rowIds(html), ['VLT-002']);
  const list: EarnVault[] = [V1, { ...V2, curator: 'G' }];
  assert.deepEqual(filterVaults(list, f({ cur: 'G', q: 'VLT-001' })), []);
  assert.deepEqual(filterVaults(v2({ exposed: false }), f({ st: ['Active'], ex: 'Off', q: 'vlt-001' })), []);
  assert.deepEqual(filterVaults(v2({ status: 'Deactivated' }), f({ st: ['Deactivated'], cur: 'Steakhouse', q: '001' })), []);
});

test('AC34: 화면 조작 상태가 비면(메뉴 이동, 뒤로 가기, 새로 고침) 필터는 처음 상태', () => {
  assert.deepEqual(filterFromUi(undefined), { q: '', cur: 'All', st: [], ex: 'All' });
  assert.deepEqual(defaultFilter(), { q: '', cur: 'All', st: [], ex: 'All' });
  assert.deepEqual(filterFromUi({ q: 'a', cur: 'S', st: ['Active'], ex: 'On' }), { q: 'a', cur: 'S', st: ['Active'], ex: 'On' });
});

// ---- R4 표 ----

test('AC12 AC13 AC14 EX1: 표 제목, 열 10개, 행 순서', () => {
  const html = page();
  assert.equal(h2(html), 'Vaults · 2');
  const head = [...html.matchAll(/<th>(.*?)<\/th>/g)].map((m) => m[1]);
  assert.deepEqual(head, ['Vault', 'Curator', 'TVL', 'Available liquidity', 'APY', 'Min deposit', 'Depositors', 'New deposits', 'Exposed', 'Status']);
  assert.deepEqual(EARN_COLUMNS, head);
  assert.deepEqual(rowIds(html), ['VLT-001', 'VLT-002']);
  assert.deepEqual(rowIds(page({ vaults: [V2, V1] })), ['VLT-002', 'VLT-001']);
});

test('AC12 6장 볼트가 매우 많음: 모두 한 표에 그리고 제목 건수는 거른 건수', () => {
  const many: EarnVault[] = Array.from({ length: 1234 }, (_, i) => ({ ...V1, id: `VLT-${i}` }));
  const html = earnResultsHtml({ vaults: many, requests: NOREQ, filter: f() });
  assert.equal(h2(html), 'Vaults · 1234');
  assert.equal(bodyRows(html).length, 1234);
});

test('AC33 EX8: 거른 결과 0건이면 열 10개 머리와 No results 한 칸', () => {
  const html = earnResultsHtml({ vaults: VAULTS, requests: NOREQ, filter: f({ q: 'zzz' }) });
  assert.equal([...html.matchAll(/<th>/g)].length, 10);
  assert.deepEqual(bodyRows(html), ['<tr><td colspan="10" class="empty">No results</td></tr>']);
});

test('AC35: 결과 영역 HTML은 표 제목과 표뿐이고 필터 컨트롤이 없다', () => {
  const html = earnResultsHtml({ vaults: VAULTS, requests: NOREQ, filter: f() });
  assert.match(html, /^<h2>Vaults · 2<\/h2><div class="table-wrap">/);
  assert.doesNotMatch(html, /<input|<select/);
  const full = page();
  assert.ok(full.includes(`<div class="results" data-results>${html}</div>`));
});

// ---- R5, R6 행 ----

test('AC15 AC16 AC17 AC18 AC20 AC21 AC22 AC30 AC31 EX3: VLT-001 행', () => {
  const row = rowOf(page(), 'VLT-001');
  assert.match(row, /^<tr class="click" data-action="earn-open" data-value="VLT-001">/);
  const c = cells(row);
  assert.equal(c.length, 10);
  assert.equal(c[0]?.text, 'Hanwha Earn Vault\nVLT-001 · 0x7a3f…6a90');
  assert.match(c[0]?.inner ?? '', /^<span class="b">Hanwha Earn Vault<\/span><br><span class="muted mono"><a href="#\/vault\/VLT-001">VLT-001<\/a> · 0x7a3f…6a90<\/span>$/);
  assert.equal(c[1]?.text, 'Steakhouse');
  assert.equal(c[2]?.text, '12.4M');
  assert.equal(c[3]?.text, '2.30M · 18.5%');
  assert.doesNotMatch(c[3]?.attrs ?? '', /t-warn/);
  assert.equal(c[4]?.text, '4.35%');
  assert.equal(c[5]?.text, '10,000');
  assert.equal(c[6]?.text, '142');
  assert.equal(c[7]?.text, 'On');
  // EARN-002 R1, R8: 잠기지 않은 스위치는 토글 동작을 달고 disabled가 아니다.
  assert.match(c[7]?.inner ?? '', /^<button type="button" class="sw on" role="switch" id="vdep-VLT-001" aria-checked="true"[^>]* data-value="VLT-001">On<\/button>$/);
  assert.equal(c[8]?.text, 'On');
  assert.match(c[8]?.inner ?? '', /id="vexp-VLT-001" aria-checked="true"[^>]* data-value="VLT-001">On</);
  assert.equal(c[9]?.inner, '<span class="badge ok">Active</span>');
  assert.doesNotMatch(row, /Pending|Curator changed|Low/);
});

test('AC17 AC18 AC19 EX4: VLT-002 행(경고 강조와 Low 배지)', () => {
  const row = rowOf(page(), 'VLT-002');
  assert.match(row, /^<tr class="click hl-warn" data-action="earn-open" data-value="VLT-002">/);
  const c = cells(row);
  assert.equal(c[0]?.text, 'Hanwha Earn Vault II\nVLT-002 · 0x4c1e…1e05');
  assert.equal(c[2]?.text, '3.1M');
  assert.equal(c[3]?.inner, '0.25M · 8.1% <span class="badge warn">Low</span>');
  assert.equal(c[3]?.attrs, ' class="c-avail t-warn b"');
  assert.equal([...row.matchAll(/>Low</g)].length, 1);
  assert.equal(c[4]?.text, '4.10%');
  assert.equal(c[5]?.text, '10,000');
  assert.equal(c[6]?.text, '42');
});

test('AC19 EX12: avail 0이면 강조와 Low 배지', () => {
  const row = rowOf(page({ vaults: v2({ avail: 0 }) }), 'VLT-002');
  assert.match(row, /class="click hl-warn"/);
  assert.equal(cells(row)[3]?.text, '0.00M · 0.0% Low');
});

test('AC20: 경고가 아닌 행에는 강조와 Low 배지가 없다', () => {
  const html = page({ vaults: v2({ avail: 0.31 }) });
  const row = rowOf(html, 'VLT-002');
  assert.match(row, /^<tr class="click" /);
  assert.equal(cells(row)[3]?.attrs, ' class="c-avail"');
  assert.doesNotMatch(row, /Low/);
});

test('AC16: curatorChanged가 true면 Curator changed 배지, false거나 없으면 없음', () => {
  const on = cells(rowOf(page({ vaults: v2({ curatorChanged: true }) }), 'VLT-002'))[0]?.inner ?? '';
  assert.ok(on.endsWith('</span><br><span class="badge warn">Curator changed</span>'));
  const { curatorChanged: _omit, ...rest } = V2;
  const none = rowOf(page({ vaults: [rest as EarnVault] }), 'VLT-002');
  assert.doesNotMatch(none, /Curator changed/);
  assert.doesNotMatch(rowOf(page(), 'VLT-002'), /Curator changed/);
});

test('AC17: APY, Min deposit, TVL 형식', () => {
  const row = rowOf(page({ vaults: v2({ apy: 12, min: 1234567, tvl: 1234.56, dapN: 5000 }) }), 'VLT-002');
  const c = cells(row);
  assert.equal(c[2]?.text, '1,234.6M');
  assert.equal(c[4]?.text, '12.00%');
  assert.equal(c[5]?.text, '1,234,567');
  assert.equal(c[6]?.text, '5000');
});

test('AC21 EX15: Status 배지 톤(Active ok, 그 밖 warn)', () => {
  const html = page({ vaults: v2({ status: 'Closed to New Deposits' }) });
  assert.equal(cells(rowOf(html, 'VLT-002'))[9]?.inner, '<span class="badge warn">Closed to New Deposits</span>');
  assert.equal(cells(rowOf(page({ vaults: v2({ status: 'Deactivated' }) }), 'VLT-002'))[9]?.inner, '<span class="badge warn">Deactivated</span>');
});

test('AC22 AC30: false면 Off, aria-checked false, class on 없음(EARN-002 R8: 잠기지 않으면 disabled 아님)', () => {
  const row = rowOf(page({ vaults: v2({ newDep: false, exposed: false }) }), 'VLT-002');
  const c = cells(row);
  assert.match(c[7]?.inner ?? '', /^<button type="button" class="sw" role="switch" id="vdep-VLT-002" aria-checked="false"[^>]* data-value="VLT-002">Off<\/button>$/);
  assert.match(c[8]?.inner ?? '', /^<button type="button" class="sw" role="switch" id="vexp-VLT-002" aria-checked="false"[^>]* data-value="VLT-002">Off<\/button>$/);
  const mixed = cells(rowOf(page({ vaults: v2({ newDep: true, exposed: false }) }), 'VLT-002'));
  assert.equal(mixed[7]?.text, 'On');
  assert.equal(mixed[8]?.text, 'Off');
});

test('AC23: New deposits, Exposed 칸은 행 이동 대신 빈 동작(noop)을 단다', () => {
  const c = cells(rowOf(page(), 'VLT-001'));
  assert.equal(c[7]?.attrs, ' class="c-sw" data-action="noop"');
  assert.equal(c[8]?.attrs, ' class="c-sw" data-action="noop"');
  for (const i of [0, 1, 2, 3, 4, 5, 6, 9]) assert.doesNotMatch(c[i]?.attrs ?? '', /data-action/);
});

test('AC31 EX16: In Review이고 target이 볼트 id인 요청이 있으면 칸마다 Pending 한 번', () => {
  const reqs: EarnRequest[] = [...SAMPLE.requests, { status: 'In Review', target: 'VLT-001' }];
  const html = page({ requests: reqs });
  const c = cells(rowOf(html, 'VLT-001'));
  assert.equal(c[7]?.text, 'On Pending');
  assert.equal(c[8]?.text, 'On Pending');
  assert.match(c[7]?.inner ?? '', /id="vdep-VLT-001"[^>]* disabled>On<\/button> <span class="pend">Pending<\/span>$/);
  assert.match(c[8]?.inner ?? '', /id="vexp-VLT-001"[^>]* disabled>On<\/button> <span class="pend">Pending<\/span>$/);
  assert.equal([...rowOf(html, 'VLT-001').matchAll(/Pending/g)].length, 2);
  assert.doesNotMatch(rowOf(html, 'VLT-002'), /Pending/);
  assert.doesNotMatch(html, /REQ-/);
});

test('AC31: 요청 판정은 status In Review와 target이 모두 맞아야 한다', () => {
  assert.equal(hasPending('VLT-001', [{ status: 'In Review', target: 'VLT-001' }]), true);
  assert.equal(hasPending('VLT-001', [{ status: 'Approved', target: 'VLT-001' }]), false);
  assert.equal(hasPending('VLT-001', [{ status: 'In Review', target: 'VLT-002' }]), false);
  assert.equal(hasPending('VLT-001', []), false);
  assert.doesNotMatch(page({ requests: [{ status: 'Approved', target: 'VLT-001' }] }), /Pending/);
});

test('AC15 AC24: id 링크 주소는 #/vault/ + encodeURIComponent(id)', () => {
  const html = page({ vaults: [{ ...V1, id: 'V 1/é' }] });
  assert.ok(html.includes('<a href="#/vault/V%201%2F%C3%A9">V 1/é</a>'));
  assert.ok(html.includes('data-value="V 1/é"'));
});

test('AC28: 예치, 인출 버튼이 없다', () => {
  const html = page();
  const labels = [...html.matchAll(/<button[^>]*>(.*?)<\/button>/g)].map((m) => m[1] ?? '');
  assert.ok(labels.length > 0);
  for (const l of labels) assert.doesNotMatch(l, /deposit$|withdraw/i);
  assert.doesNotMatch(html, />\s*(Deposit|Withdraw)\s*</);
});

test('AC29: 볼트를 하나 더하면 요약, Curator 선택지, 표가 반영한다', () => {
  const v3: EarnVault = { ...V1, id: 'VLT-003', name: 'Third', curator: 'Gauntlet', tvl: 1, avail: 0.05, dapN: 10 };
  const html = page({ vaults: [V1, V2, v3] });
  assert.deepEqual(stats(html).map((s) => [s.v, s.x]), [
    ['USDC 16.5M', '3 vaults'],
    ['194', 'All via DAP (deposit gate)'],
    ['2', null],
  ]);
  assert.match(html, /<option value="Gauntlet">Gauntlet<\/option>/);
  assert.deepEqual(rowIds(html), ['VLT-001', 'VLT-002', 'VLT-003']);
  assert.equal(h2(html), 'Vaults · 3');
});

test('6장 HTML 특수 문자는 글자 그대로 이스케이프한다', () => {
  const html = page({ vaults: [{ ...V1, id: 'a"<b>', name: '<i>&', curator: '<c>', addr: '"x"', status: '<s>' }] });
  assert.doesNotMatch(html, /<i>|<b>|<c>|<s>/);
  assert.ok(html.includes('&lt;i&gt;&amp;'));
  assert.ok(html.includes('<option value="&lt;c&gt;">&lt;c&gt;</option>'));
  assert.ok(html.includes('&quot;x&quot;'));
  assert.ok(html.includes('data-value="a&quot;&lt;b&gt;"'));
  assert.ok(html.includes('id="vdep-a&quot;&lt;b&gt;"'));
});
