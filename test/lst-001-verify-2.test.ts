// LST-001 검증 담당 단위 테스트(보강 1차). 스펙 보강으로 정해진 AC36~AC39, EX37~EX39와 바뀐 AC30을 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE } from '../web/data/sample.ts';
import type { LstCollat, LstData, LstGlobals, LstHist, LstMarket, LstRequest, LstWallet } from '../web/lib/settings.ts';
import { settingsHtml } from '../web/views/settings.ts';
import { dashboardHtml } from '../web/views/dashboard.ts';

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
}

function data(patch: (d: MutData) => void = () => undefined): LstData {
  const d = structuredClone(SAMPLE) as unknown as MutData;
  patch(d);
  return d as unknown as LstData;
}

/** 최상위 section 목록과 최대 깊이(AC37). */
function topSections(h: string): { tops: string[]; maxDepth: number; balanced: boolean } {
  const tags = [...h.matchAll(/<(\/?)section\b[^>]*>/g)];
  let depth = 0;
  let maxDepth = 0;
  let start = -1;
  const tops: string[] = [];
  let balanced = true;
  for (const t of tags) {
    const i = t.index ?? 0;
    if (t[1] === '/') {
      depth -= 1;
      if (depth < 0) balanced = false;
      if (depth === 0 && start >= 0) tops.push(h.slice(start, i + t[0].length));
    } else {
      if (depth === 0) start = i;
      depth += 1;
      maxDepth = Math.max(maxDepth, depth);
    }
  }
  return { tops, maxDepth, balanced: balanced && depth === 0 };
}

const title = (sec: string): string => text(/<h2>(.*?)<\/h2>/.exec(sec)?.[1] ?? '');

interface Btn {
  id: string | null;
  action: string | null;
  value: string | null;
  label: string;
}

function buttons(h: string): Btn[] {
  return [...h.matchAll(/<button\b([^>]*)>(.*?)<\/button>/g)].map((m) => {
    const attrs = m[1] ?? '';
    const get = (n: string): string | null => {
      const v = new RegExp(`\\s${n}="([^"]*)"`).exec(attrs)?.[1];
      return v === undefined ? null : unesc(v);
    };
    return { id: get('id'), action: get('data-action'), value: get('data-value'), label: text(m[2] ?? '') };
  });
}

/** div 태그의 열고 닫음이 맞는지. */
function divBalanced(s: string): boolean {
  let d = 0;
  for (const t of s.matchAll(/<(\/?)div\b[^>]*>/g)) {
    d += t[1] === '/' ? -1 : 1;
    if (d < 0) return false;
  }
  return d === 0;
}

// ---- AC37 ----

test('AC37: 대기 배너·제거 대기·빈 목록 등 데이터가 달라도 네 카드는 최상위 형제 section이고 순서는 승인 담보, Fees, Minimums, Change history', () => {
  const cases: LstData[] = [
    data(),
    data((x) => ((x.collat = []), (x.markets = []), (x.requests = []), (x.setHist = []), (x.treasury = []))),
    data((x) => {
      x.requests.push({ id: 'REQ-L-0013', type: 'settings', target: 'Fees', summary: 'x', status: 'In Review' });
      x.requests.push({ id: 'REQ-L-0015', type: 'collat_remove', target: 'BUIDL', summary: 'r', payload: { a: 'BUIDL' }, status: 'In Review' });
    }),
  ];
  for (const d of cases) {
    const s = topSections(settingsHtml(d));
    assert.ok(s.balanced);
    assert.equal(s.maxDepth, 1);
    assert.deepEqual(
      s.tops.map(title).map((t) => t.replace(/ · \d+$/, '')),
      ['Approved collateral', 'Fees', 'Minimums', 'Change history'],
    );
    // 각 카드 안의 div 태그가 카드 안에서 닫혀 다른 카드를 감싸지 않는다
    for (const sec of s.tops) assert.ok(divBalanced(sec), title(sec));
  }
});

// ---- AC38 / EX38 / EX39 ----

test('AC38 EX38: 화면의 버튼은 [Request change] 1, [+ Add collateral] 1, [Remove] 3이고 id가 서로 다르다', () => {
  const b = buttons(settingsHtml(data()));
  assert.deepEqual(
    b.map((x) => [x.label, x.id, x.action, x.value]),
    [
      ['Request change', 'lst-request-change', 'lst-request-change', null],
      ['+ Add collateral', 'lst-add-collateral', 'lst-add-collateral', null],
      ['Remove', 'lst-remove-1', 'lst-remove-collateral', 'ACRED'],
      ['Remove', 'lst-remove-2', 'lst-remove-collateral', 'BUIDL'],
      ['Remove', 'lst-remove-3', 'lst-remove-collateral', 'tAAPL'],
    ],
  );
});

test('AC38 AC28: [Remove]의 data-value는 특수 문자가 든 담보 a를 글자 그대로 담고 요소를 만들지 않는다', () => {
  const a = `A"<b>&'x`;
  const d = data((x) => {
    const c = x.collat[1];
    if (c) c.a = a;
  });
  const h = settingsHtml(d);
  const rm = buttons(h).filter((x) => x.action === 'lst-remove-collateral');
  assert.deepEqual(
    rm.map((x) => [x.id, x.value]),
    [
      ['lst-remove-1', 'ACRED'],
      ['lst-remove-2', a],
      ['lst-remove-3', 'tAAPL'],
    ],
  );
  assert.doesNotMatch(h, /<b>/);
});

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

test('AC38 AC12 AC13 불변식: [Remove] id는 버튼이 있는 행의 collat 순번(1부터), 버튼 없는 행도 순번을 차지한다', () => {
  const r = rng(20261217);
  const NAMES = ['ACRED', 'BUIDL', 'tAAPL', 'tMSFT', 'ZZ', 'QQ'];
  const STATUSES = ['Approved', 'Approved', 'Suspended', 'Pending'];
  for (let i = 0; i < 200; i++) {
    const n = Math.floor(r() * 6);
    const collat: LstCollat[] = Array.from({ length: n }, (_, k) => ({
      a: NAMES[k] ?? `C${k}`,
      type: 'DAP-issued',
      issuer: '',
      max: 40,
      a1: 45,
      a2: 50,
      status: pick(r, STATUSES),
    }));
    const requests: LstRequest[] = Array.from({ length: Math.floor(r() * 4) }, (_, k) => ({
      id: `R-${k}`,
      type: pick(r, ['collat_remove', 'settings', 'collat_add']),
      target: 't',
      summary: 's',
      status: pick(r, ['In Review', 'Approved']),
      payload: { a: pick(r, NAMES) },
    }));
    const d = data((x) => ((x.collat = collat), (x.requests = requests)));
    const ctx = JSON.stringify({ collat: collat.map((c) => [c.a, c.status]), requests });
    const want = collat
      .map((c, k) => ({ c, k }))
      .filter(({ c }) => c.status === 'Approved' && !requests.some((q) => q.type === 'collat_remove' && q.status === 'In Review' && q.payload?.['a'] === c.a))
      .map(({ c, k }) => ({ id: `lst-remove-${k + 1}`, action: 'lst-remove-collateral', value: c.a, label: 'Remove' }));
    assert.deepEqual(
      buttons(settingsHtml(d)).filter((x) => x.label === 'Remove'),
      want,
      ctx,
    );
  }
});

// ---- AC39 ----

test('AC39: Fees·Minimums의 kv-row는 Dashboard와 같은 마크업이고, Dashboard처럼 <div class="kv"> 안에 바로 놓인다', () => {
  const kvBlocks = (h: string): string[] => [...h.matchAll(/<div class="kv">((?:<div class="kv-row">.*?<\/div>)+)<\/div>/g)].map((m) => m[1] ?? '');
  // kv-row 한 줄: 라벨 span.k 하나와 값 span.v 하나(값 안의 span은 허용)
  const SHAPE = /^<div class="kv-row"><span class="k">[^<]*<\/span><span class="v">(?:[^<]|<span class="mono">[^<]*<\/span>)*<\/span><\/div>$/;
  const rowsOf = (blk: string): string[] => blk.match(/<div class="kv-row">.*?<\/div>/g) ?? [];
  const dash = kvBlocks(dashboardHtml(SAMPLE as unknown as Parameters<typeof dashboardHtml>[0]));
  assert.ok(dash.length > 0, 'Dashboard kv 블록');
  const dashRows = dash.flatMap(rowsOf);
  assert.ok(dashRows.length > 0);
  for (const row of dashRows.filter((x) => !x.includes('<span class="v"><'))) assert.match(row, SHAPE, 'Dashboard');
  const h = settingsHtml(data());
  const fees = topSections(h).tops[1] ?? '';
  const mins = topSections(h).tops[2] ?? '';
  const fb = kvBlocks(fees);
  const mb = kvBlocks(mins);
  assert.equal(fb.length, 1);
  assert.equal(mb.length, 1);
  const labels = (blk: string): string[] => [...blk.matchAll(/<span class="k">(.*?)<\/span>/g)].map((m) => m[1] ?? '');
  assert.deepEqual(labels(fb[0] ?? ''), ['Fee recipient', 'Wallet']);
  assert.deepEqual(labels(mb[0] ?? ''), ['Min Borrow Amount', 'Min Lend Amount']);
  const mine = [...rowsOf(fb[0] ?? ''), ...rowsOf(mb[0] ?? '')];
  assert.equal(mine.length, 4);
  for (const row of mine) assert.match(row, SHAPE);
});

test('AC39 AC16 AC21: 두 설명 문구는 class muted인 p이고 Fees 표 바로 아래, 이력 표 바로 아래에 있다', () => {
  const h = settingsHtml(data());
  const { tops } = topSections(h);
  const fees = tops[1] ?? '';
  const hist = tops[3] ?? '';
  assert.match(fees, /<\/table><\/div><p class="[^"]*\bmuted\b[^"]*">Borrower Fee is taken[^<]*<\/p>/);
  assert.match(hist, /<\/table><\/div><p class="[^"]*\bmuted\b[^"]*">Approved changes to collateral[^<]*<\/p><\/section>$/);
});
