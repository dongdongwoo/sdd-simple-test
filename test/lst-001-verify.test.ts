// LST-001 검증 담당 단위 테스트. 스펙 항목(AC, EX, 6절)의 빈 칸과 settingsCheck · 화면 함수의 불변식을 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE } from '../web/data/sample.ts';
import type { LstCollat, LstData, LstGlobals, LstHist, LstMarket, LstRequest, LstWallet, SettingsPayload, SettingsState } from '../web/lib/settings.ts';
import { settingsCheck } from '../web/lib/settings.ts';
import { fmt } from '../web/lib/format.ts';
import { settingsHtml } from '../web/views/settings.ts';

const unesc = (s: string): string =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = (s: string): string => unesc(s.replace(/<[^>]+>/g, ''));

interface MutData {
  collat: LstCollat[];
  markets: LstMarket[];
  requests: LstRequest[];
  globals: LstGlobals;
  treasury: LstWallet[];
  setHist: LstHist[];
  limits: Record<string, number>;
}

function data(patch: (d: MutData) => void = () => undefined): MutData {
  const d = structuredClone(SAMPLE) as unknown as MutData;
  patch(d);
  return d;
}

function state(d: MutData = data()): SettingsState {
  return { globals: d.globals, limits: d.limits, treasury: d.treasury, markets: d.markets };
}

const html = (d: LstData = data()): string => settingsHtml(d);

function section(h: string, cls: string): string {
  const i = h.indexOf(`<section class="card lst-card ${cls}"`);
  if (i < 0) throw new Error(`카드 없음 ${cls}`);
  return h.slice(i, h.indexOf('</section>', i) + 10);
}

function bodyRows(cardHtml: string): string[][] {
  const body = cardHtml.slice(cardHtml.indexOf('<tbody>') + 7, cardHtml.indexOf('</tbody>'));
  return body
    .split('<tr')
    .slice(1)
    .filter((r) => !r.includes('class="empty"'))
    .map((r) => r.split('<td').slice(1).map((c) => text(c.slice(c.indexOf('>') + 1, c.lastIndexOf('</td>')))));
}

function kv(cardHtml: string, label: string): string {
  const m = new RegExp(`<span class="k">${label}</span><span class="v">(.*?)</span></div>`).exec(cardHtml);
  if (!m) throw new Error(`kv 없음 ${label}`);
  return text(m[1] ?? '');
}

function banners(h: string): string[] {
  return [...h.matchAll(/<div class="banner info">(.*?)<\/div>/g)].map((m) => unesc(m[1] ?? ''));
}

// ---- 고정 입력 ----

test('AC24: fee가 -0이면 0 이상이라 통과한다', () => {
  assert.deepEqual(settingsCheck({ kind: 'fees', g: { fee: -0, lenderFee: -0 } }, state())[0], ['Fee rates are between 0% and 5%', true]);
});

test('AC24: lenderFee만 5 초과여도 실패, 두 요율 모두 경계 5이면 통과', () => {
  assert.equal(settingsCheck({ kind: 'fees', g: { lenderFee: 5.0001 } }, state())[0]?.[1], false);
  assert.equal(settingsCheck({ kind: 'fees', g: { fee: 5, lenderFee: 5 } }, state())[0]?.[1], true);
  assert.equal(settingsCheck({ kind: 'fees', g: { fee: -0.0001 } }, state())[0]?.[1], false);
});

test('AC17 AC25: 지갑 addr 앞뒤의 공백은 지우지 않으므로 맞지 않는다(feeTo만 지운다)', () => {
  const d = data((x) => {
    x.treasury = [{ addr: ' 0x7d1e…a930 ', label: 'W1' }];
  });
  assert.equal(kv(section(html(d), 'lst-fees'), 'Wallet'), '—');
  assert.deepEqual(settingsCheck({ kind: 'fees' }, state(d))[1], ['Fee recipient is not a registered DAP fee wallet', false]);
});

test('AC17 AC25: treasury가 빈 배열이면 Wallet —, 둘째 원소 실패', () => {
  const d = data((x) => (x.treasury = []));
  assert.equal(kv(section(html(d), 'lst-fees'), 'Wallet'), '—');
  assert.deepEqual(settingsCheck({ kind: 'fees' }, state(d))[1], ['Fee recipient is not a registered DAP fee wallet', false]);
});

test('AC17 AC25: 대문자 지갑 주소와 소문자 feeTo도 일치한다, 뒤에 글자가 더 붙으면 불일치', () => {
  const d = data((x) => {
    x.treasury = [{ addr: '0xABCDEF', label: 'Upper' }];
    x.globals.feeTo = '0xabcdef';
  });
  assert.equal(kv(section(html(d), 'lst-fees'), 'Wallet'), 'Upper');
  assert.equal(kv(section(html(d), 'lst-fees'), 'Fee recipient'), '0xabcdef');
  assert.deepEqual(settingsCheck({ kind: 'fees' }, state(d))[1], ['Fee recipient is a registered DAP fee wallet (Upper)', true]);
  assert.deepEqual(settingsCheck({ kind: 'fees', g: { feeTo: '0xabcdef0' } }, state(d))[1], ['Fee recipient is not a registered DAP fee wallet', false]);
  assert.deepEqual(settingsCheck({ kind: 'fees', g: { feeTo: '0xabcde' } }, state(d))[1], ['Fee recipient is not a registered DAP fee wallet', false]);
});

test('AC22: g가 빈 객체면 g가 없을 때와 같다', () => {
  assert.deepEqual(settingsCheck({ kind: 'fees', g: {} }, state()), settingsCheck({ kind: 'fees' }, state()));
  assert.deepEqual(settingsCheck({ kind: 'mins', g: {} }, state()), settingsCheck({ kind: 'mins' }, state()));
});

test('AC26: 음수 최소 금액은 실패, 아주 작은 양수는 통과', () => {
  assert.deepEqual(settingsCheck({ kind: 'mins', g: { minBorrow: -1 } }, state()), [['Minimums are positive', false]]);
  assert.deepEqual(settingsCheck({ kind: 'mins', g: { minBorrow: 0.0001, minLend: 0.0001 } }, state()), [['Minimums are positive', true]]);
});

test('AC27 6절: state.limits가 없어도 결과가 같다', () => {
  const d = data();
  const noLimits: SettingsState = { globals: d.globals, treasury: d.treasury, markets: d.markets };
  assert.deepEqual(settingsCheck({ kind: 'mins', g: { minBorrow: 2000 } }, noLimits), [['Minimums are positive', true]]);
});

test('AC32: 단계 값 -0은 0 이하라 범위 실패 원소가 붙는다', () => {
  const out = settingsCheck({ kind: 'collat', a: 'ACRED', max: -0, a1: 10, a2: 20 }, state());
  assert.equal(out.length, 2);
  assert.deepEqual(out[1], ['LTV steps are between 0% and 100%', false]);
});

test('AC32: 순서도 범위도 실패면 순서 원소가 먼저, 범위 원소 1개', () => {
  assert.deepEqual(settingsCheck({ kind: 'collat', a: 'ACRED', max: 120, a1: 0, a2: -3 }, state()), [
    ['Max Borrow 120% < Alert 1 0% < Alert 2 -3% < lowest LLTV 55%', false],
    ['LTV steps are between 0% and 100%', false],
  ]);
});

test('AC23 AC33: 자릿수는 바꾸지 않고 문구에 쓰며 범위 안이면 원소 1개', () => {
  assert.deepEqual(settingsCheck({ kind: 'collat', a: 'ACRED', max: 40.125, a1: 45.5, a2: 54.999 }, state()), [
    ['Max Borrow 40.125% < Alert 1 45.5% < Alert 2 54.999% < lowest LLTV 55%', true],
  ]);
});

test('AC23 AC32: LLTV가 100을 넘는 마켓만 있으면 a2 99.9는 순서 통과, 범위 안', () => {
  const d = data((x) => {
    x.markets = [{ col: 'ZZ', lltv: 120, status: 'Active' } as LstMarket];
  });
  assert.deepEqual(settingsCheck({ kind: 'collat', a: 'ZZ', max: 10, a1: 20, a2: 99.9 }, state(d)), [
    ['Max Borrow 10% < Alert 1 20% < Alert 2 99.9% < lowest LLTV 120%', true],
  ]);
});

test('AC23 6절: 만기가 지났어도 저장된 status가 Active인 마켓은 minL에 들어간다(MKT-1031)', () => {
  const d = data((x) => {
    x.markets = x.markets.filter((m) => m.col !== 'ACRED' || (m as unknown as { id: string }).id === 'MKT-1031');
    const m = x.markets.find((k) => (k as unknown as { id: string }).id === 'MKT-1031');
    if (m) m.lltv = 53;
  });
  assert.equal(settingsCheck({ kind: 'collat', a: 'ACRED', max: 40, a1: 45, a2: 52 }, state(d))[0]?.[0], 'Max Borrow 40% < Alert 1 45% < Alert 2 52% < lowest LLTV 53%');
  assert.equal(section(html(d), 'lst-collat').includes('1 · lowest LLTV 53%'), true);
});

test('AC12: 제거 대기 중이면 status가 Approved가 아니어도 Removal pending warn 배지, 8번째 칸 비어 있음', () => {
  const d = data((x) => {
    const t = x.collat.find((c) => c.a === 'tAAPL');
    if (t) t.status = 'Suspended';
    x.requests.push({ id: 'R-X', type: 'collat_remove', target: 'tAAPL', summary: 's', status: 'In Review', payload: { a: 'tAAPL' } });
  });
  const row = section(html(d), 'lst-collat').split('<tr').find((r) => r.includes('>tAAPL<')) ?? '';
  assert.match(row, /class="badge warn"[^>]*>Removal pending</);
  assert.doesNotMatch(row, /Suspended/);
  assert.doesNotMatch(row, /<button/);
});

test('AC12: collat_remove가 아닌 유형의 요청 payload.a가 담보와 같아도 제거 대기로 보지 않는다', () => {
  const d = data((x) => {
    x.requests.push({ id: 'R-Y', type: 'collat_add', target: 'BUIDL', summary: 's', status: 'In Review', payload: { a: 'BUIDL' } });
  });
  assert.deepEqual(bodyRows(section(html(d), 'lst-collat')), bodyRows(section(html(), 'lst-collat')));
});

test('AC5: Fees·Minimums 대상 settings 요청이 대기 중이어도 배너를 뺀 화면은 같다', () => {
  const none = html(data((x) => (x.requests = [])));
  for (const target of ['Fees', 'Minimums', 'ACRED LTV steps', 'BUIDL']) {
    const h = html(data((x) => (x.requests = [{ id: 'R-1', type: 'settings', target, summary: 'x', status: 'In Review' }])));
    assert.equal(h.replace(/<div class="banner info">.*?<\/div>/g, ''), none, target);
  }
});

test('AC3 AC5 EX2: 대기 settings 요청이 2건이면 배너 2개가 바로 이어지고, 배너를 뺀 화면은 대기 요청이 없을 때와 같다', () => {
  const none = html(data((x) => (x.requests = [])));
  const two = html(
    data((x) => {
      x.requests.push({ id: 'REQ-L-0013', type: 'settings', target: 'Fees', summary: 'Borrower Fee 0.50% → 0.60%', status: 'In Review' });
    }),
  );
  assert.equal(banners(two).length, 2);
  assert.equal(two.replace(/<div class="banner info">.*?<\/div>/g, ''), none);
});

test('AC16: 설명 문구는 lenderFee를 바꿔도 같다', () => {
  const note = (d: LstData): string => /<p class="muted lst-note">(.*?)<\/p>/.exec(section(html(d), 'lst-fees'))?.[1] ?? '';
  const base = note(data());
  assert.ok(base.includes('DAP 50 at 0.50%'));
  assert.equal(note(data((x) => (x.globals.lenderFee = 1.25))), base);
  assert.equal(note(data((x) => ((x.globals.fee = 2), (x.globals.lenderFee = 3)))), base);
});

test('AC11: lowest LLTV는 소수 값을 자릿수 그대로 보인다', () => {
  const d = data((x) => {
    x.markets = [
      { col: 'BUIDL', lltv: 62.5, status: 'Active' } as LstMarket,
      { col: 'BUIDL', lltv: 70, status: 'Active' } as LstMarket,
    ];
  });
  const r = bodyRows(section(html(d), 'lst-collat')).find((c) => c[0] === 'BUIDL');
  assert.equal(r?.[5], '2 · lowest LLTV 62.5%');
});

test('AC17: 지갑 label이 빈 문자열이면 Wallet 값은 빈 글자다(— 아님)', () => {
  const d = data((x) => (x.treasury = [{ addr: '0x7d1e…a930', label: '' }]));
  assert.equal(kv(section(html(d), 'lst-fees'), 'Wallet'), '');
});

test('AC6 6절: markets·requests·setHist·treasury가 모두 빈 배열이어도 화면을 그린다', () => {
  const h = html(data((x) => ((x.markets = []), (x.requests = []), (x.setHist = []), (x.treasury = []))));
  assert.deepEqual(
    bodyRows(section(h, 'lst-collat')).map((r) => r[5]),
    ['0', '0', '0'],
  );
  assert.deepEqual(banners(h), []);
  assert.ok(section(h, 'lst-hist').includes('No approved changes yet'));
});

// ---- 불변식 ----

/** 고정 씨앗 난수(mulberry32). */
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

function shuffle<T>(r: () => number, xs: readonly T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j] as T, a[i] as T];
  }
  return a;
}

const COLS = ['ACRED', 'BUIDL', 'tAAPL', 'tMSFT', 'ZZ'];
const STATUSES = ['Active', 'Unregistered', 'Matured', 'Paused'];
const LLTVS = [30, 50, 50, 55, 62.5, 77, 86, 100, 120];
const STEPS = [-5, -0, 0, 0.5, 10, 40, 40, 45, 50, 52.5, 55, 77, 99.9, 100, 120];

function randMarkets(r: () => number): LstMarket[] {
  const n = Math.floor(r() * 7);
  return Array.from({ length: n }, () => ({ col: pick(r, COLS), lltv: pick(r, LLTVS), status: pick(r, STATUSES) }));
}

const N = 400;

test('AC23 AC32 AC33 불변식: collat 결과는 스펙 식과 같고, 마켓 순서·다른 마켓·결정성에 영향받지 않는다', () => {
  const r = rng(20261217);
  for (let i = 0; i < N; i++) {
    const markets = randMarkets(r);
    const p: SettingsPayload = { kind: 'collat', a: pick(r, COLS), max: pick(r, STEPS), a1: pick(r, STEPS), a2: pick(r, STEPS) };
    if (p.kind !== 'collat') throw new Error('unreachable');
    const st: SettingsState = { ...state(), markets };
    const ctx = JSON.stringify({ p, markets });
    const out = settingsCheck(p, st);
    const ls = markets.filter((m) => m.col === p.a && m.status === 'Active').map((m) => m.lltv);
    const minL = ls.length ? Math.min(...ls) : 100;
    assert.deepEqual(out[0], [`Max Borrow ${p.max}% < Alert 1 ${p.a1}% < Alert 2 ${p.a2}% < lowest LLTV ${minL}%`, p.max < p.a1 && p.a1 < p.a2 && p.a2 < minL], ctx);
    const inRange = [p.max, p.a1, p.a2].every((v) => v > 0 && v < 100);
    assert.equal(out.length, inRange ? 1 : 2, ctx);
    if (!inRange) assert.deepEqual(out[1], ['LTV steps are between 0% and 100%', false], ctx);
    // 마켓 순서를 섞어도 같다
    assert.deepEqual(settingsCheck(p, { ...st, markets: shuffle(r, markets) }), out, ctx);
    // 다른 담보나 Active가 아닌 마켓을 더해도 같다
    const extra = [...markets, { col: p.a, lltv: 1, status: 'Unregistered' }, { col: `${p.a}-other`, lltv: 1, status: 'Active' }];
    assert.deepEqual(settingsCheck(p, { ...st, markets: extra }), out, ctx);
    // 같은 입력은 같은 결과
    assert.deepEqual(settingsCheck(structuredClone(p), structuredClone(st)), out, ctx);
  }
});

const ADDRS = ['0x7d1e…a930', '0x7D1E…A930', '  0x7d1e…a930 ', '0x51AB…0e77', '0x7d1e…0000', '0x7d1e', '0x9999…0000', ''];
const RATES = [-0.1, -0, 0, 0.001, 0.5, 2.5, 5, 5.01, 7];

test('AC22 AC24 AC25 불변식: fees 결과는 덮어쓴 값의 스펙 식과 같고 입력을 바꾸지 않는다', () => {
  const r = rng(77);
  for (let i = 0; i < N; i++) {
    const g: { fee?: number; lenderFee?: number; feeTo?: string } = {};
    if (r() < 0.6) g.fee = pick(r, RATES);
    if (r() < 0.6) g.lenderFee = pick(r, RATES);
    if (r() < 0.6) g.feeTo = pick(r, ADDRS);
    const base = data((x) => {
      x.globals.fee = pick(r, RATES);
      x.globals.lenderFee = pick(r, RATES);
      x.globals.feeTo = pick(r, ADDRS);
    });
    const st = state(base);
    const before = structuredClone(st);
    const p: SettingsPayload = { kind: 'fees', g };
    const pb = structuredClone(p);
    const ctx = JSON.stringify({ g, globals: base.globals });
    const out = settingsCheck(p, st);
    const fee = g.fee ?? base.globals.fee;
    const lenderFee = g.lenderFee ?? base.globals.lenderFee;
    const feeTo = g.feeTo ?? base.globals.feeTo;
    assert.equal(out.length, 2, ctx);
    assert.deepEqual(out[0], ['Fee rates are between 0% and 5%', fee >= 0 && fee <= 5 && lenderFee >= 0 && lenderFee <= 5], ctx);
    const w = base.treasury.find((t) => t.addr.toLowerCase() === feeTo.trim().toLowerCase());
    assert.deepEqual(out[1], w ? [`Fee recipient is a registered DAP fee wallet (${w.label})`, true] : ['Fee recipient is not a registered DAP fee wallet', false], ctx);
    // 지갑 순서를 섞어도 통과 여부는 같다
    assert.equal(settingsCheck(p, { ...st, treasury: shuffle(r, st.treasury) })[1]?.[1], out[1]?.[1], ctx);
    // limits는 결과에 영향이 없다
    assert.deepEqual(settingsCheck(p, { ...st, limits: undefined }), out, ctx);
    assert.deepEqual(p, pb, ctx);
    assert.deepEqual(st, before, ctx);
  }
});

const MINS = [-1, -0, 0, 0.0001, 1, 1000, 10000];

test('AC22 AC26 AC27 불변식: mins 결과는 원소 1개, 두 값이 모두 0보다 클 때만 통과, limits와 무관', () => {
  const r = rng(4242);
  for (let i = 0; i < N; i++) {
    const g: { minBorrow?: number; minLend?: number } = {};
    if (r() < 0.6) g.minBorrow = pick(r, MINS);
    if (r() < 0.6) g.minLend = pick(r, MINS);
    const base = data((x) => {
      x.globals.minBorrow = pick(r, MINS);
      x.globals.minLend = pick(r, MINS);
    });
    const st = state(base);
    const ctx = JSON.stringify({ g, globals: base.globals });
    const out = settingsCheck({ kind: 'mins', g }, st);
    const mb = g.minBorrow ?? base.globals.minBorrow;
    const ml = g.minLend ?? base.globals.minLend;
    assert.deepEqual(out, [['Minimums are positive', mb > 0 && ml > 0]], ctx);
    assert.deepEqual(settingsCheck({ kind: 'mins', g }, { ...st, limits: { ap: -1, dp: 0 } }), out, ctx);
  }
});

const REQ_TYPES = ['settings', 'collat_add', 'collat_remove', 'mkt_reg'];
const REQ_STATUSES = ['In Review', 'Approved', 'Rejected'];

test('AC3 AC4 AC6 AC11 AC12 불변식: 배너는 settings·In Review 요청의 순서, 행은 collat 순서, 마켓 순서와 무관', () => {
  const r = rng(9001);
  for (let i = 0; i < 150; i++) {
    const requests: LstRequest[] = Array.from({ length: Math.floor(r() * 6) }, (_, k) => {
      const type = pick(r, REQ_TYPES);
      return { id: `R-${k}`, type, target: `T${k}`, summary: `S${k}`, status: pick(r, REQ_STATUSES), payload: { a: pick(r, COLS) } };
    });
    const markets = randMarkets(r);
    const collat = shuffle(r, structuredClone(SAMPLE.collat) as unknown as LstCollat[]).slice(0, Math.floor(r() * 4));
    const d = data((x) => ((x.requests = requests), (x.markets = markets), (x.collat = collat)));
    const ctx = JSON.stringify({ requests, markets, collat: collat.map((c) => c.a) });
    const h = html(d);
    assert.deepEqual(
      banners(h),
      requests.filter((q) => q.type === 'settings' && q.status === 'In Review').map((q) => `Pending ${q.id} · ${q.summary} — only ${q.target} is locked until it is resolved`),
      ctx,
    );
    const rowsNow = bodyRows(section(h, 'lst-collat'));
    assert.deepEqual(rowsNow.map((c) => c[0]), collat.map((c) => c.a), ctx);
    for (const [k, c] of collat.entries()) {
      const ls = markets.filter((m) => m.col === c.a && m.status === 'Active').map((m) => m.lltv);
      assert.equal(rowsNow[k]?.[5], ls.length ? `${ls.length} · lowest LLTV ${Math.min(...ls)}%` : '0', ctx);
      const rp = requests.some((q) => q.type === 'collat_remove' && q.status === 'In Review' && q.payload?.['a'] === c.a);
      assert.equal(rowsNow[k]?.[6], rp ? 'Removal pending' : c.status, ctx);
      assert.equal(rowsNow[k]?.[7], !rp && c.status === 'Approved' ? 'Remove' : '', ctx);
    }
    // 마켓 순서를 섞어도 화면이 같다
    assert.equal(html(data((x) => ((x.requests = requests), (x.markets = shuffle(r, markets)), (x.collat = collat)))), h, ctx);
  }
});

// AC36(보강 1차): -0이 아닌 음수(반올림하면 0이 되는 값 포함)도 넣는다.
const SHOW = [0, -0, 0.004, 0.005, 0.125, 0.5, 1.005, 1234.5678, 1000.5, 999999.995, -0.001, -0.004, -0.4, -0.005, -1.5, -1234.5];

test('AC15 AC18 AC34 AC35 AC36 불변식: 요율과 최소 금액은 fmt 그대로이고 -0만 0과 같은 글자, not charged는 값 0일 때만', () => {
  const r = rng(31337);
  for (let i = 0; i < 200; i++) {
    const g = { fee: pick(r, SHOW), lenderFee: pick(r, SHOW), minBorrow: pick(r, SHOW), minLend: pick(r, SHOW) };
    const d = data((x) => Object.assign(x.globals, g));
    const ctx = JSON.stringify(g);
    const h = html(d);
    const rates = bodyRows(section(h, 'lst-fees')).map((c) => c[1]);
    const z = (v: number): number => (Object.is(v, -0) ? 0 : v);
    assert.deepEqual(rates, [`${fmt(z(g.fee), 2)}%`, `${fmt(z(g.lenderFee), 2)}%${g.lenderFee === 0 ? ' · not charged for now' : ''}`], ctx);
    assert.equal(kv(section(h, 'lst-mins'), 'Min Borrow Amount'), `${fmt(z(g.minBorrow), 0)} USDC`, ctx);
    assert.equal(kv(section(h, 'lst-mins'), 'Min Lend Amount'), `${fmt(z(g.minLend), 0)} USDC`, ctx);
    // -0이 아닌 음수만 - 가 붙는다(AC34, AC36)
    assert.equal(rates[0]?.startsWith('-'), g.fee < 0, ctx);
    assert.equal(rates[1]?.startsWith('-'), g.lenderFee < 0, ctx);
    assert.equal(kv(section(h, 'lst-mins'), 'Min Borrow Amount').startsWith('-'), g.minBorrow < 0, ctx);
    assert.equal(kv(section(h, 'lst-mins'), 'Min Lend Amount').startsWith('-'), g.minLend < 0, ctx);
  }
});
