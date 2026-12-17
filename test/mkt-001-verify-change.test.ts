// MKT-001 검증(보강 차수 1). 스펙 변경(Q16–Q27)으로 새로 정해진 AC50, AC53, AC57과 6장 행을 검사한다.
// 불변식 테스트는 씨앗을 고정하고, 실패하면 그 입력을 메시지에 출력한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE } from '../web/data/sample.ts';
import type { MktData, MktFilter, MktMarket, MktRequest } from '../web/lib/markets.ts';
import { collateralOptions, defaultMktFilter, filterMarkets, utilizationText } from '../web/lib/markets.ts';
import { marketsHtml, marketsResultsHtml } from '../web/views/markets.ts';

const unesc = (s: string): string =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = (s: string): string => unesc(s.replace(/<br>/g, '\n').replace(/<[^>]+>/g, ''));

function rowCells(html: string): string[][] {
  const body = html.slice(html.indexOf('<tbody>') + 7, html.indexOf('</tbody>'));
  return body
    .split('<tr')
    .slice(1)
    .filter((r) => !r.includes('class="empty"'))
    .map((r) => r.split('<td').slice(1).map((c) => c.slice(c.indexOf('>') + 1, c.lastIndexOf('</td>'))));
}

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

// ---- 공통 문서 8장 판정을 그대로 옮긴 참조 ----
const DAY = 864e5;
const refDday = (mat: string, today: string): number => Math.round((new Date(`${mat}T00:00:00Z`).getTime() - new Date(today).getTime()) / DAY);
function refStatus(m: MktMarket, d: MktData): string {
  if (m.status === 'Unregistered' && d.requests.some((x) => x.type === 'mkt_register' && x.payload['id'] === m.id && x.status === 'In Review')) return 'Pending';
  if (m.status === 'Active' && refDday(m.mat, d.today) < 0) return 'Matured';
  return m.status;
}

const COLS = ['ACRED', 'BUIDL', 'tAAPL', 'ZZZ'];

function randomData(r: () => number): MktData {
  const n = int(r, 0, 9);
  const markets: MktMarket[] = [];
  for (let i = 0; i < n; i++) {
    markets.push({
      id: `MKT-${i}`,
      addr: `0x${int(r, 0, 0xffff).toString(16).padStart(4, '0')}…${String(i).padStart(4, '0')}`,
      col: pick(r, COLS),
      mat: new Date(Date.UTC(2026, 10, 17) + int(r, -20, 20) * DAY).toISOString().slice(0, 10),
      lltv: 55,
      status: pick(r, ['Active', 'Active', 'Unregistered', 'Matured', 'Closed']),
      exposed: r() < 0.5,
      blocked: r() < 0.5,
      borrowed: int(r, 0, 5000) / 1000,
      supplied: int(r, 0, 3) === 0 ? 0 : int(r, 1, 5000) / 1000,
    });
  }
  const requests: MktRequest[] = [];
  for (let i = int(r, 0, 4); i > 0; i--) {
    const t = n > 0 ? `MKT-${int(r, 0, n - 1)}` : 'MKT-0';
    requests.push({ type: pick(r, ['mkt_register', 'settings']), target: t, payload: { id: t }, status: pick(r, ['In Review', 'Rejected']) });
  }
  return { today: '2026-11-17T08:00:00Z', oracleDelay: {}, oraclePaused: {}, equityOpen: false, markets, collat: SAMPLE.collat, positions: [], requests };
}

const ST_OPTS = ['All', 'Pending', 'Active', 'Matured'];
const ONOFF = ['All', 'On', 'Off'];

/** AC53(1): 선택지에 없는 선택 상자 값은 All로 본다. */
function refNormalize(f: MktFilter, d: MktData): MktFilter {
  const colOpts = ['All', ...new Set(d.markets.map((m) => m.col))];
  return {
    q: f.q,
    col: colOpts.includes(f.col) ? f.col : 'All',
    st: ST_OPTS.includes(f.st) ? f.st : 'All',
    ex: ONOFF.includes(f.ex) ? f.ex : 'All',
    bl: ONOFF.includes(f.bl) ? f.bl : 'All',
  };
}
function refKeep(m: MktMarket, d: MktData, f: MktFilter): boolean {
  const st = refStatus(m, d);
  return (
    st !== 'Unregistered' &&
    (f.q === '' || m.addr.toLowerCase().includes(f.q.toLowerCase())) &&
    (f.col === 'All' || m.col === f.col) &&
    (f.st === 'All' || st === f.st) &&
    (f.ex === 'All' || (f.ex === 'On' ? m.exposed : !m.exposed)) &&
    (f.bl === 'All' || (f.bl === 'On' ? m.blocked : !m.blocked))
  );
}

/** 선택지 안팎의 값을 섞은 필터. 선택지 밖 값은 대소문자만 다른 값, 저장 상태 값, 사라진 담보 등. */
function randomWildFilter(r: () => number, d: MktData): MktFilter {
  return {
    q: '',
    col: pick(r, [...collateralOptions(d.markets), 'GONE', 'acred', '', 'ZZZ', 'BUIDL']),
    st: pick(r, [...ST_OPTS, 'Closed', 'Unregistered', 'active', 'all', '']),
    ex: pick(r, [...ONOFF, 'on', 'off', 'x', '', 'true']),
    bl: pick(r, [...ONOFF, 'on', 'OFF', 'x', '', 'false']),
  };
}

function shownIds(d: MktData, f: MktFilter): string[] {
  return rowCells(marketsResultsHtml({ data: d, filter: f })).map((cells) => {
    const first = text(cells[0] ?? '');
    return d.markets.find((m) => first.endsWith(m.addr))?.id ?? '?';
  });
}

function selectedOf(html: string, id: string): string {
  const sel = new RegExp(`<select id="${id}"[^>]*>(.*?)</select>`).exec(html)?.[1] ?? '';
  return unesc(/<option value="([^"]*)" selected>/.exec(sel)?.[1] ?? '?');
}

// ---- AC53(1) ----

test('불변식 AC53(1) 6장: 선택지 밖 선택 상자 값은 화면에서 그 칸만 All로 보고 거르며, 선택 상자도 All을 보인다', () => {
  const r = rng(53);
  for (let i = 0; i < 600; i++) {
    const d = randomData(r);
    const f = randomWildFilter(r, d);
    const nf = refNormalize(f, d);
    const want = d.markets.filter((m) => refKeep(m, d, nf)).map((m) => m.id);
    const input = JSON.stringify({ f, markets: d.markets.map((m) => [m.id, m.col, m.status, m.exposed, m.blocked]), requests: d.requests });
    assert.deepEqual(shownIds(d, f), want, input);
    const h = marketsHtml({ data: d, tab: 'Markets', filter: f });
    assert.equal(selectedOf(h, 'mc'), nf.col, input);
    assert.equal(selectedOf(h, 'ms'), nf.st, input);
    assert.equal(selectedOf(h, 'me'), nf.ex, input);
    assert.equal(selectedOf(h, 'mb'), nf.bl, input);
    // 카드 제목은 걸러진 행 수(AC19)
    assert.match(h, new RegExp(`<h2>Markets · ${want.length}</h2>`), input);
  }
});

test('AC53(1): 대소문자만 다른 값(on, OFF, active)은 선택지 밖이므로 All로 본다(기본 입력)', () => {
  const d = SAMPLE as unknown as MktData;
  const all = ['MKT-1031', 'MKT-T1231', 'MKT-1120', 'MKT-1209', 'MKT-0309A', 'MKT-0309B'];
  assert.deepEqual(shownIds(d, { ...defaultMktFilter(), bl: 'on' }), all);
  assert.deepEqual(shownIds(d, { ...defaultMktFilter(), bl: 'OFF' }), all);
  assert.deepEqual(shownIds(d, { ...defaultMktFilter(), ex: 'off' }), all);
  assert.deepEqual(shownIds(d, { ...defaultMktFilter(), st: 'active' }), all);
});

// ---- AC57, AC27, 4장 머리말 ----

/** String(n)을 직접 읽어 (정수 가수, 10의 지수)로 만든다. dec와 다른 방법으로 만든 참조. */
function refParse(n: number): { m: bigint; e: number } {
  const s = String(n);
  const [mant = '', ex = '0'] = s.split('e');
  const dot = mant.indexOf('.');
  const digits = dot < 0 ? mant : mant.slice(0, dot) + mant.slice(dot + 1);
  const fracLen = dot < 0 ? 0 : mant.length - dot - 1;
  return { m: BigInt(digits), e: Number(ex) - fracLen };
}
/** borrowed ÷ supplied × 100의 정확한 몫을 소수 0자리에서 절반 올림(AC27). */
function refUtil(b: number, s: number): string | null {
  const B = refParse(b);
  const S = refParse(s);
  if (S.m === 0n) return null;
  let num = B.m * 100n;
  let den = S.m;
  const k = B.e - S.e;
  if (k >= 0) num *= 10n ** BigInt(k);
  else den *= 10n ** BigInt(-k);
  const q = num / den;
  return (2n * (num - q * den) >= den ? q + 1n : q).toString();
}

/** 지수 표기가 되는 작은 수, 2^53을 넘는 정수, 지수 표기가 되는 큰 수, 보통 수. 소수 자릿수는 12자리 이하(5.1). */
function randomAmount(r: () => number): number {
  const kind = int(r, 0, 3);
  if (kind === 0) {
    // 1e-7 ~ 1e-12 근처: String 표기가 지수 표기다. 가수 자릿수 + 지수가 소수 12자리를 넘지 않게 한다.
    const digits = int(r, 1, 4);
    const mant = int(r, 10 ** (digits - 1), 10 ** digits - 1);
    // 값 < 1e-6이 되도록 지수를 고른다: mant × 10^exp, exp ∈ [-12, -6 - digits]
    const exp = int(r, -12, -6 - digits);
    return Number(`${mant}e${exp}`);
  }
  if (kind === 1) {
    // 2^53 초과 ~ 1e21 미만 정수
    const len = int(r, 16, 21);
    let s = String(int(r, 1, 9));
    while (s.length < len) s += String(int(r, 0, 9));
    return Number(s);
  }
  if (kind === 2) return Number(`${int(r, 1, 99999)}e${int(r, 21, 30)}`);
  return int(r, 0, 9_999_999) / 10 ** int(r, 0, 6);
}

test('불변식 AC57 AC27 4장: 지수 표기 · 2^53 초과 값도 String(n) 표기의 정확한 값으로 구한 몫을 절반 올림한다', () => {
  const r = rng(57);
  let expo = 0;
  let big = 0;
  for (let i = 0; i < 4000; i++) {
    const b = randomAmount(r);
    const s = int(r, 0, 9) === 0 ? 0 : randomAmount(r);
    if (/e/.test(String(b)) || /e/.test(String(s))) expo++;
    if (b > 2 ** 53 || s > 2 ** 53) big++;
    assert.equal(utilizationText(b, s), refUtil(b, s), `borrowed ${String(b)} supplied ${String(s)}`);
  }
  // 생성한 입력이 실제로 지수 표기와 2^53 초과 값을 포함하는지 확인한다.
  assert.ok(expo > 500 && big > 500, `${expo} ${big}`);
});

test('불변식 AC57: 같은 가수를 같은 10의 거듭제곱으로 옮겨도(지수 표기 포함) 이용률이 같다', () => {
  const r = rng(5757);
  for (let i = 0; i < 2000; i++) {
    const bm = int(r, 0, 99_999);
    const sm = int(r, 1, 99_999);
    const x = int(r, -12, 25);
    const want = refUtil(bm, sm);
    assert.equal(utilizationText(Number(`${bm}e${x}`), Number(`${sm}e${x}`)), want, `${bm}e${x} / ${sm}e${x}`);
  }
});

test('AC57 EX28: 1e-7 / 2e-7 = 50, 1.5e-7 / 4e-7 = 37.5 → 38, 2^53 + 1 표기 그대로', () => {
  assert.equal(utilizationText(1e-7, 2e-7), '50');
  assert.equal(utilizationText(1.5e-7, 4e-7), '38');
  // String(2**53 + 1)은 "9007199254740992"(Number로 표현되지 않으므로 표기 그대로 2^53). 2^53 ÷ (2^53 × 2) = 50
  assert.equal(utilizationText(2 ** 53 + 1, 2 ** 54), '50');
  // 정확한 몫 x.5 경계(지수 표기): 1e-12 ÷ 8e-12 × 100 = 12.5 → 13
  assert.equal(utilizationText(1e-12, 8e-12), '13');
  // 0.000001(String "0.000001")과 1e-7(String "1e-7")을 섞음: 1e-7 ÷ 0.000001 × 100 = 10
  assert.equal(utilizationText(1e-7, 0.000001), '10');
});

// ---- AC50 + 6장 데이터 값의 HTML 특수 문자 ----

test('AC50 6장: 마켓 id에 HTML 특수 문자가 있어도 스위치 id와 접근 이름은 글자 그대로("mblk-"/"mexp-" + id, "… · " + id)', () => {
  const d = structuredClone(SAMPLE) as unknown as MktData & { markets: MktMarket[] };
  const weird = `M<b>"&'1`;
  const m = d.markets.find((x) => x.id === 'MKT-1209');
  if (!m) throw new Error('MKT-1209');
  m.id = weird;
  const cells = rowCells(marketsResultsHtml({ data: d, filter: defaultMktFilter() })).find((c) => text(c[0] ?? '').endsWith(m.addr));
  assert.ok(cells);
  const attrs = (html: string): Record<string, string> => {
    const tag = /<button[^>]*>/.exec(html)?.[0] ?? '';
    const out: Record<string, string> = {};
    for (const a of tag.matchAll(/ ([a-z-]+)="([^"]*)"/g)) out[a[1] as string] = unesc(a[2] as string);
    return out;
  };
  const blk = attrs(cells[7] ?? '');
  const exp = attrs(cells[8] ?? '');
  assert.equal(blk['id'], `mblk-${weird}`);
  assert.equal(blk['aria-label'], `New Borrow Blocked · ${weird}`);
  assert.equal(exp['id'], `mexp-${weird}`);
  assert.equal(exp['aria-label'], `Exposed · ${weird}`);
  assert.ok(!(cells[7] ?? '').includes('<b>'));
});

// ---- 6장 선택지 밖 필터 값 행(Q19): 내보낸 filterMarkets ----

test('6장 Q19: 내보낸 filterMarkets는 Exposed · New Borrow Blocked 값이 선택지 밖(on, off, x)이면 0행', () => {
  const d = structuredClone(SAMPLE) as unknown as MktData & { markets: MktMarket[] };
  // Exposed가 true인 행과 false인 행이 모두 있게 한다.
  const m = d.markets.find((x) => x.id === 'MKT-1209');
  if (!m) throw new Error('MKT-1209');
  m.exposed = false;
  for (const v of ['on', 'off', 'x', 'OFF', '']) {
    assert.deepEqual(filterMarkets(d, { ...defaultMktFilter(), ex: v }).map((x) => x.id), [], `ex ${JSON.stringify(v)}`);
    assert.deepEqual(filterMarkets(d, { ...defaultMktFilter(), bl: v }).map((x) => x.id), [], `bl ${JSON.stringify(v)}`);
  }
});
