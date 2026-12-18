// DASH-001 검증 E2E 테스트(검증 담당, 보강 차수 1).
// AC29: Grade 배지 줄 자체가 카드 폭보다 길 때 배지가 여러 줄로 내려가고 카드 밖으로 나가지 않는다.
// B10(1280px), B11(400px)을 카드 폭보다 긴 값의 데이터로 본다.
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

/** Grade 네 등급이 모두 천 단위 이상이고 금액이 매우 큰 데이터. */
function wideData(): typeof SAMPLE {
  const d = structuredClone(SAMPLE);
  const p = d.positions.find((x) => x.id === 'POS-0110')!; // MKT-T1231, tAAPL, lltv 55, a1 45, max 40
  d.price.tAAPL = 1;
  const debts = [30, 42, 50, 60]; // 평가액 100 → S, N, C, L
  d.positions = debts.flatMap((debt, g) => Array.from({ length: 1234 + g }, (_, i) => ({ ...p, id: `G${g}-${i}`, qty: 100, debt })));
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

test('AC29 AC8: 768px에서 Grade 배지 줄이 카드 폭보다 길면 배지가 여러 줄로 내려가고 네 배지 글자가 모두 카드 안에 보인다', async () => {
  const html = dashboardHtml(wideData());
  await withApp({ hash: '/dashboard', width: 768 }, async ({ page, errors }) => {
    await inject(page, html);
    const r = await page.locator('#view .dash-card[data-card="borrow"]').evaluate((card) => {
      const cr = card.getBoundingClientRect();
      const grades = card.querySelector('.grades') as HTMLElement;
      const badges = Array.from(grades.querySelectorAll('.badge')).map((b) => {
        const br = b.getBoundingClientRect();
        return { text: b.textContent ?? '', top: br.top, left: br.left, right: br.right };
      });
      // 배지를 한 줄로 놓았을 때의 폭 합
      const oneLine = badges.reduce((a, b) => a + (b.right - b.left), 0);
      return { cardWidth: cr.width, cardLeft: cr.left, cardRight: cr.right, badges, oneLine };
    });
    assert.deepEqual(r.badges.map((b) => b.text), ['S 1,234', 'N 1,235', 'C 1,236', 'L 1,237']);
    assert.ok(r.oneLine > r.cardWidth, `전제: 배지 줄(${r.oneLine})이 카드 폭(${r.cardWidth})보다 길다`);
    const tops = new Set(r.badges.map((b) => Math.round(b.top)));
    assert.ok(tops.size >= 2, `배지가 여러 줄로 내려가야 한다 ${JSON.stringify(r.badges)}`);
    for (const b of r.badges) assert.ok(b.left >= r.cardLeft - 0.5 && b.right <= r.cardRight + 0.5, `${b.text} ${b.left}-${b.right} / 카드 ${r.cardLeft}-${r.cardRight}`);
    assert.deepEqual(await overflowProblems(page), []);
    // 세 카드 폭이 같다
    const widths = await page.locator('#view .dash-card').evaluateAll((cs) => cs.map((c) => c.getBoundingClientRect().width));
    for (const w of widths) assert.ok(Math.abs(w - (widths[0] ?? 0)) < 0.5, widths.join(','));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
    assert.deepEqual(errors, []);
  });
});

test('B10: 1280px에서 카드 폭보다 긴 값(큰 금액, 천 단위 Grade 건수)도 잘리지 않고 카드 안 가로 스크롤이 없다', async () => {
  const html = dashboardHtml(wideData());
  await withApp({ hash: '/dashboard', width: 1280 }, async ({ page, errors }) => {
    await inject(page, html);
    assert.deepEqual(await overflowProblems(page), []);
    // 화면 HTML의 값 글자가 그대로 보인다
    const tvl = await page.locator('#view .dash-card[data-card="earn"] .kv-row .v').first().innerText();
    // 볼트 2개 × 987,654,321,098,765
    assert.equal(tvl.replace(/\s+/g, ''), 'USDC1,975,308,642,197,530.0M');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
    assert.deepEqual(errors, []);
  });
});

test('B11 AC24: 400px에서 카드 폭보다 긴 값의 데이터도 문서 전체에 가로 스크롤이 없고 카드가 1열이다', async () => {
  const html = dashboardHtml(wideData());
  await withApp({ hash: '/dashboard', width: 400 }, async ({ page, errors }) => {
    await inject(page, html);
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth && document.body.scrollWidth <= document.documentElement.clientWidth),
      '문서 가로 스크롤',
    );
    const b = await page.locator('#view .dash-card').evaluateAll((cs) => cs.map((c) => ({ t: c.querySelector('h2')?.textContent ?? '', top: c.getBoundingClientRect().top, bottom: c.getBoundingClientRect().bottom })));
    assert.deepEqual(b.map((x) => x.t), ['Earn', 'Borrow', 'Markets']);
    for (let i = 1; i < b.length; i++) assert.ok(b[i]!.top >= b[i - 1]!.bottom, `AC24 ${i}`);
    assert.deepEqual(errors, []);
  });
});
