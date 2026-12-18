// LST-001 스펙 변경(Q12~Q17 답 반영) 단위 테스트. 새로 정해진 AC36~AC39, EX37~EX39와 바뀐 AC30, 5.2, 5.3을 검사한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SAMPLE } from '../web/data/sample.ts';
import type { LstCollat, LstData, LstGlobals, LstHist, LstMarket, LstRequest, LstWallet, SettingsPayload, SettingsState } from '../web/lib/settings.ts';
import { settingsCheck } from '../web/lib/settings.ts';
import { settingsHtml } from '../web/views/settings.ts';

const CSS = readFileSync(new URL('../web/styles.css', import.meta.url), 'utf8');
const APP = readFileSync(new URL('../web/app.ts', import.meta.url), 'utf8');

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

/** 카드(section) HTML. 제목 h2 글자로 찾는다. */
function card(h: string, title: string): string {
  const parts = h.split('<section').slice(1).map((s) => `<section${s.slice(0, s.indexOf('</section>'))}</section>`);
  const found = parts.find((p) => text(/<h2>(.*?)<\/h2>/.exec(p)?.[1] ?? '').startsWith(title));
  if (!found) throw new Error(`카드 없음 ${title}`);
  return found;
}

/** 카드 안 표 행의 칸 글자. */
function cells(cardHtml: string): string[][] {
  const body = cardHtml.slice(cardHtml.indexOf('<tbody>') + 7, cardHtml.indexOf('</tbody>'));
  return body
    .split('<tr')
    .slice(1)
    .map((r) => r.split('<td').slice(1).map((c) => text(c.slice(c.indexOf('>') + 1, c.lastIndexOf('</td>')))));
}

function kv(h: string, label: string): string {
  const m = new RegExp(`<div class="kv-row"><span class="k">${label}</span><span class="v">(.*?)</span></div>`).exec(h);
  if (!m) throw new Error(`kv-row 없음 ${label}`);
  return text(m[1] ?? '');
}

// ---- AC36 / EX37 (Q12) ----

test('AC36 EX37: lenderFee -0.001은 "-0.00%"이고 not charged 문구가 없다. minBorrow -0.4는 "-0 USDC"', () => {
  const h = settingsHtml(
    data((d) => {
      d.globals.lenderFee = -0.001;
      d.globals.minBorrow = -0.4;
    }),
  );
  const fees = cells(card(h, 'Fees'));
  assert.equal(fees[1]?.[1], '-0.00%');
  assert.equal(kv(h, 'Min Borrow Amount'), '-0 USDC');
});

test('AC36: fee, minLend도 반올림해 0이 되는 음수는 - 붙은 0', () => {
  const h = settingsHtml(
    data((d) => {
      d.globals.fee = -0.004;
      d.globals.minLend = -0.2;
    }),
  );
  assert.equal(cells(card(h, 'Fees'))[0]?.[1], '-0.00%');
  assert.equal(kv(h, 'Min Lend Amount'), '-0 USDC');
});

test('AC36: not charged 문구는 값이 0 또는 -0일 때만 붙는다', () => {
  const rate = (v: number): string =>
    cells(
      card(
        settingsHtml(
          data((d) => {
            d.globals.lenderFee = v;
          }),
        ),
        'Fees',
      ),
    )[1]?.[1] ?? '';
  assert.equal(rate(0), '0.00% · not charged for now');
  assert.equal(rate(-0), '0.00% · not charged for now');
  assert.equal(rate(0.001), '0.00%');
  assert.equal(rate(-0.001), '-0.00%');
});

// ---- AC37 (Q13) ----

test('AC37: 네 카드는 각각 section이고 서로 형제다(중첩 없음)', () => {
  const h = settingsHtml(data());
  const titles = ['Approved collateral', 'Fees', 'Minimums', 'Change history'];
  // 최상위 section만 열고 닫으며 깊이를 센다.
  const tags = [...h.matchAll(/<(\/?)section\b[^>]*>/g)];
  let depth = 0;
  let maxDepth = 0;
  const tops: number[] = [];
  for (const t of tags) {
    if (t[1] === '/') depth -= 1;
    else {
      if (depth === 0) tops.push(t.index ?? 0);
      depth += 1;
      maxDepth = Math.max(maxDepth, depth);
    }
    assert.ok(depth >= 0);
  }
  assert.equal(depth, 0);
  assert.equal(maxDepth, 1, '다른 section 안에 들어간 section이 없다');
  assert.equal(tops.length, 4);
  const order = titles.map((t) => h.indexOf(card(h, t)));
  for (const i of order) assert.ok(i >= 0);
  assert.deepEqual([...order].sort((a, b) => a - b), order);
  assert.deepEqual(tops, order);
});

// ---- AC38 / EX38 / EX39 (Q14, 5.3) ----

function buttons(h: string): { id: string; action: string; value: string | null }[] {
  return [...h.matchAll(/<button\b([^>]*)>/g)].map((m) => {
    const attrs = m[1] ?? '';
    const get = (n: string): string | null => new RegExp(`${n}="([^"]*)"`).exec(attrs)?.[1] ?? null;
    return { id: get('id') ?? '', action: get('data-action') ?? '', value: get('data-value') };
  });
}

test('AC38 EX38: SAMPLE 버튼 id, data-action, data-value', () => {
  const b = buttons(settingsHtml(data()));
  const find = (id: string): { id: string; action: string; value: string | null } => {
    const x = b.find((y) => y.id === id);
    if (!x) throw new Error(id);
    return x;
  };
  assert.deepEqual(find('lst-request-change'), { id: 'lst-request-change', action: 'lst-request-change', value: null });
  assert.deepEqual(find('lst-add-collateral'), { id: 'lst-add-collateral', action: 'lst-add-collateral', value: null });
  const removes = b.filter((x) => x.action === 'lst-remove-collateral');
  assert.deepEqual(removes, [
    { id: 'lst-remove-1', action: 'lst-remove-collateral', value: 'ACRED' },
    { id: 'lst-remove-2', action: 'lst-remove-collateral', value: 'BUIDL' },
    { id: 'lst-remove-3', action: 'lst-remove-collateral', value: 'tAAPL' },
  ]);
});

test('AC38 EX39: 제거 대기 행은 버튼 없이 순번을 차지한다', () => {
  const d = data((x) => {
    x.requests.push({ id: 'REQ-L-0015', type: 'collat_remove', target: 'BUIDL', summary: 'Remove BUIDL', payload: { a: 'BUIDL' }, status: 'In Review' });
  });
  const removes = buttons(settingsHtml(d)).filter((x) => x.action === 'lst-remove-collateral');
  assert.deepEqual(removes, [
    { id: 'lst-remove-1', action: 'lst-remove-collateral', value: 'ACRED' },
    { id: 'lst-remove-3', action: 'lst-remove-collateral', value: 'tAAPL' },
  ]);
});

test('AC38: Approved가 아닌 행도 순번을 차지한다', () => {
  const d = data((x) => {
    const c = x.collat[0];
    if (c) c.status = 'Pending';
  });
  const ids = buttons(settingsHtml(d))
    .filter((x) => x.action === 'lst-remove-collateral')
    .map((x) => x.id);
  assert.deepEqual(ids, ['lst-remove-2', 'lst-remove-3']);
});

test('AC38 5.3: app.ts가 세 동작을 등록해 둔다', () => {
  assert.match(APP, /registerAction\(LST_ACTIONS\.request,/);
  assert.match(APP, /registerAction\(LST_ACTIONS\.addCollat,/);
  assert.match(APP, /registerAction\(LST_ACTIONS\.remove,/);
});

// ---- AC30 (Q15, 5.3) ----

test('AC30: 배너는 class "banner info" 요소이고 styles.css .banner.info가 --info-bg 배경, --info 글자', () => {
  assert.match(settingsHtml(data()), /<div class="banner info">Pending REQ-L-0012 /);
  const rule = /\.banner\.info\{([^}]*)\}/.exec(CSS)?.[1] ?? '';
  assert.match(rule, /background:var\(--info-bg\)/);
  assert.match(rule, /(^|;)color:var\(--info\)/);
});

// ---- AC39 (Q16) ----

test('AC39: Fee recipient, Wallet, Min Borrow, Min Lend는 kv-row 줄', () => {
  const h = settingsHtml(data());
  assert.equal(kv(h, 'Fee recipient'), SAMPLE.globals.feeTo);
  assert.ok(kv(h, 'Wallet').length > 0);
  assert.match(kv(h, 'Min Borrow Amount'), / USDC$/);
  assert.match(kv(h, 'Min Lend Amount'), / USDC$/);
});

test('AC39: Fees 설명 문구와 이력 안내 문구는 class muted인 p 요소', () => {
  const h = settingsHtml(data());
  assert.match(card(h, 'Fees'), /<p class="[^"]*\bmuted\b[^"]*">Borrower Fee is taken /);
  assert.match(card(h, 'Change history'), /<p class="[^"]*\bmuted\b[^"]*">Approved changes to collateral/);
});

test('AC39: Fees 표 Charged on·Paid by, 이력 표 Change·Applies from 칸만 줄바꿈 허용, 최소 폭 140px', () => {
  const m = /([^{}]*)\{([^}]*white-space:normal[^}]*)\}/g;
  const rules = [...CSS.matchAll(m)].filter((r) => (r[1] ?? '').includes('.lst-'));
  assert.equal(rules.length, 1);
  const sel = (rules[0]?.[1] ?? '').split(',').map((s) => s.trim()).sort();
  assert.deepEqual(sel, ['.lst-fees td:nth-child(3)', '.lst-fees td:nth-child(4)', '.lst-hist td:nth-child(4)', '.lst-hist td:nth-child(7)'].sort());
  assert.match(rules[0]?.[2] ?? '', /min-width:140px/);
  // 열 번호가 가리키는 머리 글자
  const h = settingsHtml(data());
  const th = (c: string): string[] => [...c.matchAll(/<th>(.*?)<\/th>/g)].map((x) => x[1] ?? '');
  const fees = th(card(h, 'Fees'));
  const hist = th(card(h, 'Change history'));
  assert.deepEqual([fees[2], fees[3]], ['Charged on', 'Paid by']);
  assert.deepEqual([hist[3], hist[6]], ['Change', 'Applies from']);
  assert.match(h, /class="card lst-card lst-fees"/);
  assert.match(h, /class="card lst-card lst-hist"/);
});

// ---- 5.2 (Q17) ----

test('5.2: settingsCheck(payload, state)는 web/lib/settings.ts에 있고 state.limits 없이 부를 수 있다', () => {
  const st: SettingsState = { globals: SAMPLE.globals, treasury: SAMPLE.treasury, markets: SAMPLE.markets };
  const p: SettingsPayload = { kind: 'mins', g: { minBorrow: 100, minLend: 100 } };
  const r = settingsCheck(p, st);
  assert.ok(Array.isArray(r));
  assert.equal(r.length, 1);
  assert.equal(typeof r[0]?.[0], 'string');
  assert.equal(r[0]?.[1], true);
});
