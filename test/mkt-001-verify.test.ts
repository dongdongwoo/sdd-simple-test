// MKT-001 검증 담당이 더한 단위 테스트. 고정 입력으로 개발 테스트가 약한 항목을 보고,
// 씨앗을 고정한 임의 입력으로 스펙에서 따라 나오는 불변식(AC5~AC19, AC27, AC28, AC33~AC35, AC40)을 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE } from '../web/data/sample.ts';
import { fmt } from '../web/lib/format.ts';
import type { MktData, MktFilter, MktMarket, MktRequest } from '../web/lib/markets.ts';
import { collateralOptions, defaultMktFilter, filterMarkets, mktDdl, utilizationText } from '../web/lib/markets.ts';
import { marketsHtml, marketsResultsHtml } from '../web/views/markets.ts';

const unesc = (s: string): string =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = (s: string): string => unesc(s.replace(/<br>/g, '\n').replace(/<[^>]+>/g, ''));

interface Row {
  open: string;
  cells: string[];
  cellHtml: string[];
}

function rows(html: string): Row[] {
  const body = html.slice(html.indexOf('<tbody>') + 7, html.indexOf('</tbody>'));
  return body
    .split('<tr')
    .slice(1)
    .filter((r) => !r.includes('class="empty"'))
    .map((r) => {
      const cellHtml = r.split('<td').slice(1).map((c) => c.slice(c.indexOf('>') + 1, c.lastIndexOf('</td>')));
      return { open: `<tr${r.slice(0, r.indexOf('>') + 1)}`, cells: cellHtml.map(text), cellHtml };
    });
}
const h2 = (html: string): string => text(/<h2>(.*?)<\/h2>/.exec(html)?.[1] ?? '');
const C = { market: 0, collat: 1, lltv: 2, oracle: 3, maturity: 4, bs: 5, pos: 6, blk: 7, exp: 8, status: 9 };

// ---- 씨앗 고정 난수 ----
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
const int = (r: () => number, lo: number, hi: number): number => lo + Math.floor(r() * (hi - lo + 1));

// ---- 스펙에서 바로 옮긴 참조 판정(공통 문서 8장) ----
const DAY = 864e5;
const refDday = (mat: string, today: string): number => Math.round((new Date(`${mat}T00:00:00Z`).getTime() - new Date(today).getTime()) / DAY);
function refStatus(m: MktMarket, d: MktData): string {
  if (m.status === 'Unregistered' && d.requests.some((r) => r.type === 'mkt_register' && r.payload['id'] === m.id && r.status === 'In Review')) return 'Pending';
  if (m.status === 'Active' && refDday(m.mat, d.today) < 0) return 'Matured';
  return m.status;
}
function refIssue(col: string, d: MktData): boolean {
  if (d.oraclePaused[col] === true) return true;
  const c = d.collat.find((x) => x.a === col);
  const is245 = !!c && c.feed === '24/5';
  return d.oracleDelay[col] === true && !(is245 && !d.equityOpen);
}
/** 정확한 몫을 소수 0자리에서 절반 올림(AC27). b, s는 같은 자릿수 k의 정수 표기다. */
function refUtil(bi: bigint, si: bigint): string {
  const num = bi * 100n;
  const q = num / si;
  const rem = num - q * si;
  return (rem * 2n >= si ? q + 1n : q).toString();
}

const COLS = ['ACRED', 'BUIDL', 'tAAPL', 'ZZZ'];
const HEX = '0123456789abcdefABCDEF';

function randomData(r: () => number): MktData {
  const n = int(r, 0, 9);
  const markets: MktMarket[] = [];
  for (let i = 0; i < n; i++) {
    const addr = `0x${Array.from({ length: 4 }, () => pick(r, HEX.split(''))).join('')}…${Array.from({ length: 4 }, () => pick(r, HEX.split(''))).join('')}`;
    const mat = new Date(Date.UTC(2026, 10, 17) + int(r, -20, 20) * DAY).toISOString().slice(0, 10);
    const sup = int(r, 0, 3) === 0 ? 0 : int(r, 1, 5_000_000) / 1e6;
    markets.push({
      id: `MKT-${i}`,
      addr,
      col: pick(r, COLS),
      mat,
      lltv: pick(r, [50, 55, 62.5]),
      status: pick(r, ['Active', 'Active', 'Active', 'Unregistered', 'Matured', 'Closed']),
      exposed: r() < 0.5,
      blocked: r() < 0.5,
      borrowed: int(r, 0, 5_000_000) / 1e6,
      supplied: sup,
    });
  }
  const requests: MktRequest[] = [];
  for (let i = int(r, 0, 5); i > 0; i--) {
    const t = n > 0 ? `MKT-${int(r, 0, n - 1)}` : 'MKT-0';
    requests.push({ type: pick(r, ['mkt_register', 'settings']), target: t, payload: { id: pick(r, [t, 'MKT-x']) }, status: pick(r, ['In Review', 'Approved', 'Rejected']) });
  }
  const positions: Array<{ mkt: string; status: string }> = [];
  for (let i = int(r, 0, 8); i > 0; i--) positions.push({ mkt: `MKT-${int(r, 0, Math.max(0, n - 1))}`, status: pick(r, ['Active', 'Repaid', 'Liquidated']) });
  const flags = (): Record<string, boolean> => Object.fromEntries(COLS.filter(() => r() < 0.7).map((c) => [c, r() < 0.4]));
  return {
    today: `2026-11-17T${String(int(r, 0, 23)).padStart(2, '0')}:00:00Z`,
    oracleDelay: flags(),
    oraclePaused: flags(),
    equityOpen: r() < 0.5,
    markets,
    collat: SAMPLE.collat,
    positions,
    requests,
  };
}

function randomFilter(r: () => number, d: MktData): MktFilter {
  const someAddr = d.markets.length ? pick(r, d.markets).addr : '0x';
  const a = int(r, 0, someAddr.length - 1);
  const sub = someAddr.slice(a, a + int(r, 0, 4));
  const q = r() < 0.4 ? '' : Array.from(sub).map((ch) => (r() < 0.5 ? ch.toUpperCase() : ch.toLowerCase())).join('');
  return {
    q,
    // 사용자는 선택지에 있는 값만 고를 수 있다(AC13). 선택지에 없는 값(AC53)은 test/mkt-001-verify-change.test.ts가 본다.
    col: pick(r, collateralOptions(d.markets)),
    st: pick(r, ['All', 'Pending', 'Active', 'Matured']),
    ex: pick(r, ['All', 'On', 'Off']),
    bl: pick(r, ['All', 'On', 'Off']),
  };
}

function refKeep(m: MktMarket, d: MktData, f: MktFilter): boolean {
  const st = refStatus(m, d);
  return (
    st !== 'Unregistered' &&
    (f.q === '' || m.addr.toLowerCase().includes(f.q.toLowerCase())) &&
    (f.col === 'All' || m.col === f.col) &&
    (f.st === 'All' || st === f.st) &&
    (f.ex === 'All' || (f.ex === 'On') === m.exposed) &&
    (f.bl === 'All' || (f.bl === 'On') === m.blocked)
  );
}

const ids = (d: MktData, f: MktFilter): string[] => filterMarkets(d, f).map((m) => m.id);
const N = 400;

// ---- 고정 입력 ----

test('AC6: 마켓이 많아도 페이지를 나누지 않고 한 표에 모두 데이터 순서로 보인다', () => {
  const base = SAMPLE.markets[1] as MktMarket;
  const markets: MktMarket[] = Array.from({ length: 120 }, (_, i) => ({ ...base, id: `M-${119 - i}`, addr: `0x${String(i).padStart(4, '0')}…0000` }));
  const d: MktData = { ...(SAMPLE as unknown as MktData), markets, requests: [] };
  const html = marketsResultsHtml({ data: d, filter: defaultMktFilter() });
  assert.equal(h2(html), 'Markets · 120');
  const rs = rows(html);
  assert.equal(rs.length, 120);
  assert.deepEqual(rs.map((x) => /data-value="([^"]*)"/.exec(x.open)?.[1]), markets.map((m) => m.id));
  assert.equal((html.match(/<table/g) ?? []).length, 1);
});

test('AC27 6장: 금액 표시는 fmt(toLocaleString) 결과 그대로(1.005 경계 포함), 이용률만 정확한 값으로 반올림', () => {
  const d: MktData = {
    ...(SAMPLE as unknown as MktData),
    markets: [{ ...(SAMPLE.markets[2] as MktMarket), borrowed: 1.005, supplied: 2.01 }],
  };
  const r = rows(marketsResultsHtml({ data: d, filter: defaultMktFilter() }))[0];
  assert.equal(r?.cells[C.bs], `${fmt(1.005)}M / ${fmt(2.01)}M · 50%`);
});

test('AC27 EX27 6장: 부동소수 계산값이 x.4999…인 x.5 경계는 모두 올린다', () => {
  // 부동소수로 계산하면 반올림이 내려가는 x.5 경계를 찾아 고정 입력으로 둔다.
  const cases: Array<[number, number, string]> = [];
  for (let s = 1; s <= 400 && cases.length < 30; s++) {
    for (let b = 1; b < 2 * s && cases.length < 30; b++) {
      // b*100/s 가 정확히 x.5 인 경우
      if ((b * 200) % s !== 0 || ((b * 200) / s) % 2 !== 1) continue;
      const bn = b / 100;
      const sn = s / 100;
      const exact = refUtil(BigInt(b), BigInt(s));
      if (Math.round((bn / sn) * 100) !== Number(exact)) cases.push([bn, sn, exact]);
    }
  }
  assert.ok(cases.length > 0);
  for (const [b, s, want] of cases) assert.equal(utilizationText(b, s), want, `${b} / ${s}`);
  assert.equal(utilizationText(0.09, 0.4), '23');
  assert.equal(utilizationText(0.0000001, 0.0000008), '13');
});

test('AC26 AC8: 기준 시각이 만기일 12:00Z(dday = round(-0.5))이면 D-0이고 Active다', () => {
  assert.equal(mktDdl('2026-11-20', '2026-11-20T12:00:00Z'), 'D-0');
  const d: MktData = { ...(SAMPLE as unknown as MktData), today: '2026-11-20T12:00:00Z' };
  const r = rows(marketsResultsHtml({ data: d, filter: defaultMktFilter() })).find((x) => x.cells[C.market]?.startsWith('ACRED · 2026-11-20'));
  assert.equal(r?.cells[C.maturity], '2026-11-20 · D-0');
  assert.equal(r?.cells[C.status], 'Active');
});

test('AC11 6장: 빈 문자열이 아닌 공백만 입력하면 공백을 자르지 않으므로 0행', () => {
  const d = SAMPLE as unknown as MktData;
  assert.deepEqual(ids(d, { ...defaultMktFilter(), q: ' ' }), []);
  assert.equal(h2(marketsResultsHtml({ data: d, filter: { ...defaultMktFilter(), q: ' ' } })), 'Markets · 0');
});

test('AC40: Pending(등록 신청) 행에 등록 요청 자신이 target이면 "— Pending"이고 Exposed 칸은 "—"뿐', () => {
  const d: MktData = {
    ...(SAMPLE as unknown as MktData),
    requests: [...(SAMPLE.requests as unknown as MktRequest[]), { type: 'mkt_register', target: 'MKT-0909', payload: { id: 'MKT-0909' }, status: 'In Review' }],
  };
  const r = rows(marketsResultsHtml({ data: d, filter: defaultMktFilter() })).find((x) => x.cells[C.market]?.endsWith('0x9a0b…cc12'));
  assert.equal(r?.cells[C.blk], '— Pending');
  assert.equal(r?.cells[C.exp], '—');
});

// ---- 불변식(씨앗 고정, 실패하면 입력을 출력한다) ----

test('불변식 AC5 AC6 AC11 AC14~AC18: 걸러진 목록은 스펙 판정을 그대로 따른 참조 결과와 같고, 데이터 순서를 지킨다', () => {
  const r = rng(20261217);
  for (let i = 0; i < N; i++) {
    const d = randomData(r);
    const f = randomFilter(r, d);
    const got = ids(d, f);
    const want = d.markets.filter((m) => refKeep(m, d, f)).map((m) => m.id);
    assert.deepEqual(got, want, JSON.stringify({ d, f }));
  }
});

test('불변식 AC18: 필터 결과는 거르지 않은 목록의 부분집합이고, 각 필터 하나씩 건 결과들의 교집합과 같다', () => {
  const r = rng(7);
  for (let i = 0; i < N; i++) {
    const d = randomData(r);
    const f = randomFilter(r, d);
    const all = ids(d, defaultMktFilter());
    const got = ids(d, f);
    const ctx = JSON.stringify({ d, f });
    assert.ok(got.every((x) => all.includes(x)), ctx);
    // 순서도 거르지 않은 목록의 부분열이다.
    assert.deepEqual(all.filter((x) => got.includes(x)), got, ctx);
    const singles = (['q', 'col', 'st', 'ex', 'bl'] as const).map((k) => new Set(ids(d, { ...defaultMktFilter(), [k]: f[k] })));
    assert.deepEqual(all.filter((x) => singles.every((s) => s.has(x))), got, ctx);
  }
});

test('불변식 AC14~AC17 AC19: On+Off, 담보별, 상태별 건수의 합은 All 건수와 같고, 카드 제목은 행 수와 같다', () => {
  const r = rng(99);
  for (let i = 0; i < N; i++) {
    const d = randomData(r);
    const ctx = JSON.stringify(d);
    const all = ids(d, defaultMktFilter()).length;
    const one = (p: Partial<MktFilter>): number => ids(d, { ...defaultMktFilter(), ...p }).length;
    assert.equal(one({ ex: 'On' }) + one({ ex: 'Off' }), all, ctx);
    assert.equal(one({ bl: 'On' }) + one({ bl: 'Off' }), all, ctx);
    assert.equal(collateralOptions(d.markets).slice(1).reduce((a, c) => a + one({ col: c }), 0), all, ctx);
    const other = d.markets.filter((m) => !['Unregistered', 'Pending', 'Active', 'Matured'].includes(refStatus(m, d))).length;
    assert.equal(one({ st: 'Pending' }) + one({ st: 'Active' }) + one({ st: 'Matured' }) + other, all, ctx);
    const f = randomFilter(r, d);
    const html = marketsResultsHtml({ data: d, filter: f });
    assert.equal(h2(html), `Markets · ${rows(html).length}`, ctx);
    assert.equal(rows(html).length, ids(d, f).length, ctx);
    // 같은 입력은 같은 결과
    assert.equal(marketsResultsHtml({ data: d, filter: f }), html, ctx);
  }
});

test('불변식 AC11: addr의 아무 부분 문자열을 대소문자를 섞어 넣어도 그 행이 남고, 앞에 공백을 붙이면 남지 않는다', () => {
  const r = rng(31337);
  for (let i = 0; i < N; i++) {
    const d = randomData(r);
    const visible = filterMarkets(d, defaultMktFilter());
    if (visible.length === 0) continue;
    const m = pick(r, visible);
    const a = int(r, 0, m.addr.length - 1);
    const sub = m.addr.slice(a, a + int(r, 1, m.addr.length));
    const q = Array.from(sub).map((ch) => (r() < 0.5 ? ch.toUpperCase() : ch.toLowerCase())).join('');
    assert.ok(ids(d, { ...defaultMktFilter(), q }).includes(m.id), JSON.stringify({ addr: m.addr, q }));
    assert.ok(!ids(d, { ...defaultMktFilter(), q: ` ${m.addr}` }).includes(m.id), m.addr);
    // 내부 id는 찾지 않는다(addr에 들어 있지 않은 한).
    if (!m.addr.toLowerCase().includes(m.id.toLowerCase())) assert.ok(!ids(d, { ...defaultMktFilter(), q: m.id }).includes(m.id), m.id);
  }
});

test('불변식 AC13: Collateral 선택지는 All 뒤에 markets 전체 col을 처음 나온 순서로 중복 없이(입력 순서를 바꾸면 순서만 따라간다)', () => {
  const r = rng(5);
  for (let i = 0; i < N; i++) {
    const d = randomData(r);
    const want = ['All'];
    for (const m of d.markets) if (!want.includes(m.col)) want.push(m.col);
    assert.deepEqual(collateralOptions(d.markets), want, JSON.stringify(d.markets.map((m) => m.col)));
    const shuffled = [...d.markets].sort(() => r() - 0.5);
    assert.deepEqual(new Set(collateralOptions(shuffled)), new Set(want));
  }
});

test('불변식 AC27: 이용률은 USDC 최소 단위 정수의 정확한 몫을 절반 올림한 값이고, supplied가 0이면 "—"', () => {
  const r = rng(2718);
  for (let i = 0; i < 3000; i++) {
    const k = int(r, 0, 6);
    const scale = 10 ** k;
    const si = int(r, 0, 3) === 0 ? 0 : int(r, 1, 9_999_999);
    const bi = int(r, 0, 9_999_999);
    const b = bi / scale;
    const s = si / scale;
    // 표기 자릿수를 정확히 맞추려고 문자열에서 정수를 다시 만든다.
    const toInt = (n: number): bigint => {
      const [ip, fp = ''] = n.toFixed(k).split('.');
      return BigInt(`${ip}${fp}`);
    };
    const got = utilizationText(b, s);
    if (si === 0) {
      assert.equal(got, null, `${b} / ${s}`);
      continue;
    }
    assert.equal(got, refUtil(toInt(b), toInt(s)), `${b} / ${s}`);
  }
});

test('불변식 AC10 AC28 AC33 AC34 AC35 AC40 AC41: 행마다 상태 배지, Positions, 강조, 스위치, Pending, 링크가 스펙 판정과 같다', () => {
  const r = rng(4242);
  for (let i = 0; i < N; i++) {
    const d = randomData(r);
    const list = filterMarkets(d, defaultMktFilter());
    const rs = rows(marketsResultsHtml({ data: d, filter: defaultMktFilter() }));
    assert.equal(rs.length, list.length);
    list.forEach((m, j) => {
      const row = rs[j] as Row;
      const ctx = JSON.stringify({ m, d });
      const st = refStatus(m, d);
      const tone = st === 'Active' ? 'ok' : st === 'Pending' ? 'warn' : 'neu';
      assert.equal(row.cellHtml[C.status], `<span class="badge ${tone}">${st}</span>`, ctx);
      assert.equal(row.cells[C.pos], String(d.positions.filter((p) => p.mkt === m.id && p.status === 'Active').length), ctx);
      assert.equal(/\bhl-warn\b/.test(row.open), st === 'Active' && refIssue(m.col, d), ctx);
      const pend = d.requests.some((q) => q.status === 'In Review' && q.target === m.id);
      const blk = st === 'Active' ? (m.blocked ? 'On' : 'Off') : '—';
      const exp = st === 'Active' ? (m.exposed ? 'On' : 'Off') : '—';
      assert.equal(row.cells[C.blk], pend ? `${blk} Pending` : blk, ctx);
      assert.equal(row.cells[C.exp], exp, ctx);
      if (st === 'Active') {
        assert.match(row.cellHtml[C.blk] ?? '', new RegExp(`role="switch"[^>]*aria-checked="${m.blocked}"[^>]* disabled>`), ctx);
        assert.match(row.cellHtml[C.exp] ?? '', new RegExp(`role="switch"[^>]*aria-checked="${m.exposed}"[^>]* disabled>`), ctx);
      }
      const link = `<a href="#/market/${encodeURIComponent(m.id)}">`;
      assert.equal((row.cellHtml[C.market] ?? '').includes(link), st !== 'Pending', ctx);
      assert.equal(/data-action="mkt-open"/.test(row.open), st !== 'Pending', ctx);
      assert.equal(row.cells[C.maturity], `${m.mat} · ${refDday(m.mat, d.today) >= 0 ? `D-${refDday(m.mat, d.today)}` : `D+${-refDday(m.mat, d.today)}`}`, ctx);
    });
  }
});

test('AC20 AC1: 화면 첫 그림은 필터 초기값이고 Markets 탭 선택', () => {
  const h = marketsHtml({ data: SAMPLE as unknown as MktData, tab: 'Markets', filter: defaultMktFilter() });
  assert.match(h, /<input type="text" id="mq" value=""/);
  assert.match(h, /data-tab="Markets" aria-selected="true"/);
});

// ---- 변이 테스트에서 살아남은 변이를 잡는 고정 입력 ----

test('AC7 AC9: 저장 상태가 Unregistered가 아니면 In Review 등록 요청이 있어도 Pending이 아니고, Active가 아닌 저장 상태는 만기가 지나도 그대로다', () => {
  const base = SAMPLE as unknown as MktData;
  const m0 = SAMPLE.markets[2] as MktMarket; // MKT-1120, Active
  const d: MktData = {
    ...base,
    markets: [
      { ...m0, id: 'A1', addr: '0xa1', status: 'Active' },
      { ...m0, id: 'M1', addr: '0xm1', status: 'Matured', mat: '2026-12-31' },
      { ...m0, id: 'C1', addr: '0xc1', status: 'Closed', mat: '2026-10-01' },
      { ...m0, id: 'U1', addr: '0xu1', status: 'Unregistered', mat: '2026-10-01' },
    ],
    requests: [{ type: 'mkt_register', target: 'A1', payload: { id: 'A1' }, status: 'In Review' }],
  };
  const rs = rows(marketsResultsHtml({ data: d, filter: defaultMktFilter() }));
  assert.deepEqual(rs.map((r) => r.cells[C.status]), ['Active', 'Matured', 'Closed']);
  assert.deepEqual(ids(d, { ...defaultMktFilter(), st: 'Pending' }), []);
  assert.deepEqual(ids(d, { ...defaultMktFilter(), st: 'Matured' }), ['M1']);
});

test('AC27: borrowed와 supplied의 소수 자릿수가 달라도 정확한 몫이다(3.1 / 4.25 = 72.94… → 73)', () => {
  assert.equal(utilizationText(3.1, 4.25), '73');
  assert.equal(utilizationText(0.5, 0.123456), '405');
  assert.equal(utilizationText(1, 0.75), '133');
});

test('EX20 AC38: Pending 행도 다른 행과 같은 <tr> 요소로 그려진다(행 시작 태그가 올바르다)', () => {
  const d: MktData = {
    ...(SAMPLE as unknown as MktData),
    requests: [{ type: 'mkt_register', target: 'MKT-0909', payload: { id: 'MKT-0909' }, status: 'In Review' }],
  };
  for (const r of rows(marketsResultsHtml({ data: d, filter: defaultMktFilter() }))) {
    assert.match(r.open, /^<tr(?: class="[^"]*")?(?: data-action="mkt-open" data-value="[^"]*")?>$/, r.open);
  }
  const html = marketsResultsHtml({ data: d, filter: defaultMktFilter() });
  assert.equal((html.match(/<tr[ >]/g) ?? []).length, (html.match(/<\/tr>/g) ?? []).length);
});
