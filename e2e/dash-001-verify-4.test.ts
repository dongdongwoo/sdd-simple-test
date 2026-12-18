// DASH-001 검증 E2E 테스트(검증 담당, 보강 차수 2).
// AC35: 400px 1열에서 Grade 배지 줄 자체가 카드 안쪽 폭보다 길 때 배지끼리 여러 줄로 내려가고,
// 말줄임·카드 안 가로 스크롤·카드 밖 글자 없이 모든 글자가 보이며, 본문 가로 스크롤이 없다.
// 개발 담당 AC35 테스트는 배지 줄이 라벨 아래 한 줄에 들어가는 데이터(333,333건대)라 배지끼리의 줄바꿈은 보지 않는다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App, type OpenOptions } from './helpers.ts';
import { SAMPLE } from '../web/data/sample.ts';
import { dashboardHtml } from '../web/views/dashboard.ts';

async function withApp(opts: OpenOptions, fn: (app: App) => Promise<void>): Promise<void> {
  const app = await openApp(opts);
  const shim = 'globalThis.__name = globalThis.__name || ((f) => f);';
  await app.page.addInitScript(shim);
  await app.page.evaluate(shim);
  try {
    await fn(app);
  } finally {
    await app.close();
  }
}

/**
 * Grade 네 등급이 모두 백만 건대(배지 "S 1,111,111" 등)이고 금액이 매우 큰 데이터.
 * 같은 포지션 객체를 반복해 넣어 메모리를 줄인다(집계는 행 수만 센다).
 */
function widestData(): typeof SAMPLE {
  const d = structuredClone(SAMPLE);
  const p = d.positions.find((x) => x.id === 'POS-0110')!; // MKT-T1231, tAAPL, lltv 55, a1 45, max 40
  d.price.tAAPL = 1;
  const debts = [30, 42, 50, 60]; // 평가액 100 → S, N, C, L
  d.positions = debts.flatMap((debt, g) => new Array(1_111_111 + g).fill({ ...p, id: `G${g}`, qty: 100, debt }));
  d.vaults = d.vaults.map((v) => ({ ...v, tvl: 987654321098765, avail: 987654321098765, dapN: 987654321 }));
  for (const rows of Object.values(d.lps)) for (const l of rows) l.sup = 987654321098765;
  return d;
}

async function inject(page: Page, html: string): Promise<void> {
  await page.evaluate((h) => {
    const v = document.getElementById('view');
    if (v) v.innerHTML = h;
  }, html);
}

/** 카드 밖으로 나간 글자, 카드 안 가로 스크롤, 말줄임을 찾는다. */
async function overflowProblems(page: Page): Promise<string[]> {
  return page.locator('#view .dash-card').evaluateAll((cards) => {
    const out: string[] = [];
    for (const c of cards) {
      const cr = c.getBoundingClientRect();
      for (const e of [c, ...Array.from(c.querySelectorAll('*'))]) {
        const cs = getComputedStyle(e);
        if (e.scrollWidth > e.clientWidth + 1 && cs.display !== 'inline') out.push(`scroll ${e.tagName}.${e.className}`);
        if (cs.textOverflow === 'ellipsis') out.push(`ellipsis ${e.className}`);
      }
      const walker = document.createTreeWalker(c, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if ((n.textContent ?? '').trim() === '') continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        for (const rr of Array.from(range.getClientRects())) {
          if (rr.right > cr.right + 0.5 || rr.left < cr.left - 0.5) out.push(`text "${n.textContent}"`);
        }
      }
    }
    return out;
  });
}

test('AC35 AC8 AC23: 400px 1열에서 Grade 배지 줄이 카드 안쪽 폭보다 길면 배지끼리 여러 줄로 내려가고 네 배지 글자가 모두 카드 안에 보인다', async () => {
  const html = dashboardHtml(widestData());
  await withApp({ hash: '/dashboard', width: 400 }, async ({ page, errors }) => {
    await inject(page, html);
    // 1열(AC24)
    const boxes = await page.locator('#view .dash-card').evaluateAll((cs) =>
      cs.map((c) => ({ t: c.querySelector('h2')?.textContent ?? '', top: c.getBoundingClientRect().top, bottom: c.getBoundingClientRect().bottom })),
    );
    assert.deepEqual(boxes.map((x) => x.t), ['Earn', 'Borrow', 'Markets']);
    for (let i = 1; i < boxes.length; i++) assert.ok(boxes[i]!.top >= boxes[i - 1]!.bottom, `1열 ${i}`);

    const r = await page.locator('#view .dash-card[data-card="borrow"]').evaluate((card) => {
      const cr = card.getBoundingClientRect();
      const cs = getComputedStyle(card);
      const inner = cr.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - parseFloat(cs.borderLeftWidth) - parseFloat(cs.borderRightWidth);
      const badges = Array.from(card.querySelectorAll('.grades .badge')).map((b) => {
        const br = b.getBoundingClientRect();
        return { text: b.textContent ?? '', top: br.top, left: br.left, right: br.right };
      });
      const oneLine = badges.reduce((a, b) => a + (b.right - b.left), 0) + 4 * Math.max(0, badges.length - 1);
      return { inner, cardLeft: cr.left, cardRight: cr.right, badges, oneLine };
    });
    assert.deepEqual(r.badges.map((b) => b.text), ['S 1,111,111', 'N 1,111,112', 'C 1,111,113', 'L 1,111,114']);
    assert.ok(r.oneLine > r.inner, `전제: 배지 줄(${r.oneLine})이 카드 안쪽 폭(${r.inner})보다 길다`);
    const tops = new Set(r.badges.map((b) => Math.round(b.top)));
    assert.ok(tops.size >= 2, `배지가 여러 줄로 내려가야 한다 ${JSON.stringify(r.badges)}`);
    for (const b of r.badges) assert.ok(b.left >= r.cardLeft - 0.5 && b.right <= r.cardRight + 0.5, `${b.text} ${b.left}-${b.right} / 카드 ${r.cardLeft}-${r.cardRight}`);

    assert.deepEqual(await overflowProblems(page), []);
    // 큰 금액 값 글자가 그대로 보인다(볼트 2개 × 987,654,321,098,765)
    const tvl = await page.locator('#view .dash-card[data-card="earn"] .kv-row .v').first().innerText();
    assert.equal(tvl.replace(/\s+/g, ''), 'USDC1,975,308,642,197,530.0M');
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth && document.body.scrollWidth <= document.documentElement.clientWidth),
      '본문 가로 스크롤',
    );
    assert.deepEqual(errors, []);
  });
});

/** 띄어 쓸 곳이 없는 숫자 한 덩어리가 400px 카드 안쪽 폭보다 긴 값(E12: 금액 상한 없음). */
function hugeTokenData(): typeof SAMPLE {
  const d = structuredClone(SAMPLE);
  d.vaults = d.vaults.map((v) => ({ ...v, tvl: 1e45, avail: 1e45 }));
  return d;
}

test('AC35 E12: 400px 1열에서 숫자 한 덩어리가 카드 안쪽 폭보다 긴 값도 카드 안에서 줄바꿈되어 모든 글자가 보이고 카드 오른쪽 끝을 넘지 않는다', async () => {
  const data = hugeTokenData();
  const html = dashboardHtml(data);
  const expected = /<span class="k">TVL<\/span><span class="v">([^<]*)<\/span>/.exec(html)?.[1] ?? '';
  assert.match(expected, /^USDC [\d,]+\.\dM$/);
  await withApp({ hash: '/dashboard', width: 400 }, async ({ page, errors }) => {
    await inject(page, html);
    const r = await page.locator('#view .dash-card[data-card="earn"]').evaluate((card) => {
      const cs = getComputedStyle(card);
      const cr = card.getBoundingClientRect();
      const inner = cr.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - parseFloat(cs.borderLeftWidth) - parseFloat(cs.borderRightWidth);
      const v = card.querySelector('.kv-row .v') as HTMLElement;
      // 숫자 덩어리를 한 줄로 놓았을 때의 폭
      const probe = document.createElement('span');
      probe.style.whiteSpace = 'nowrap';
      probe.style.font = getComputedStyle(v).font;
      probe.textContent = (v.textContent ?? '').split(' ').reduce((a, b) => (b.length > a.length ? b : a), '');
      document.body.appendChild(probe);
      const tokenWidth = probe.getBoundingClientRect().width;
      probe.remove();
      const lines = new Set<number>();
      const range = document.createRange();
      range.selectNodeContents(v);
      for (const rr of Array.from(range.getClientRects())) lines.add(Math.round(rr.top));
      return { inner, tokenWidth, lines: lines.size, text: v.innerText };
    });
    assert.ok(r.tokenWidth > r.inner, `전제: 숫자 덩어리(${r.tokenWidth})가 카드 안쪽 폭(${r.inner})보다 길다`);
    assert.ok(r.lines >= 2, `값이 여러 줄로 줄바꿈되어야 한다 (${r.lines})`);
    assert.equal(r.text.replace(/\s+/g, ''), expected.replace(/\s+/g, ''));
    assert.deepEqual(await overflowProblems(page), []);
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth && document.body.scrollWidth <= document.documentElement.clientWidth),
      '본문 가로 스크롤',
    );
    assert.deepEqual(errors, []);
  });
});
