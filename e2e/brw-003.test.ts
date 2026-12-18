// BRW-003 Borrow › Position List — Liquidation 뷰 E2E 테스트. 두 카드, 강조 색, 이동, 폭을 실제 브라우저로 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App, type OpenOptions } from './helpers.ts';

async function withApp(opts: OpenOptions, fn: (app: App) => Promise<void>): Promise<void> {
  const app = await openApp(opts);
  try {
    await fn(app);
  } finally {
    await app.close();
  }
}

const hash = (page: Page): Promise<string> => page.evaluate(() => location.hash);
const histLen = (page: Page): Promise<number> => page.evaluate(() => history.length);
const docScrollX = (page: Page): Promise<number> => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/** 주소 변경 횟수를 세기 시작한다(hashchange와 history.pushState · replaceState로 주소가 바뀐 횟수). 다시 부르면 0부터 센다. */
async function countHash(page: Page): Promise<void> {
  // 함수 대신 문자열로 넘긴다(tsx가 넣는 이름 도우미가 브라우저에 없다).
  await page.evaluate(`(() => {
    const w = window;
    w.__n = 0;
    w.__last = location.href;
    if (w.__hooked) return;
    w.__hooked = true;
    const seen = () => {
      if (location.href !== w.__last) {
        w.__last = location.href;
        w.__n += 1;
      }
    };
    window.addEventListener('hashchange', seen);
    for (const k of ['pushState', 'replaceState']) {
      const orig = history[k].bind(history);
      history[k] = (...a) => {
        orig(...a);
        seen();
      };
    }
  })()`);
}
const hashCount = (page: Page): Promise<number> => page.evaluate(() => (window as unknown as { __n: number }).__n);

const ROW = '#view tr[data-value="POS-0091"]';

test('AC1 AC8 AC22 EX1 EX3: Liquidation 탭은 두 카드를 순서대로 보이고 표 머리와 행이 맞다', async () => {
  await withApp({ hash: '/borrow' }, async ({ page, errors }) => {
    await page.locator('#view [data-tab="Liquidation"]').click();
    assert.equal(await hash(page), '#/borrow?tab=Liquidation');
    assert.deepEqual(await page.locator('#view section.card h2').allInnerTexts(), ['Waiting for liquidation · 1', 'Liquidation events · Last 30 days · 2']);
    const wait = page.locator('#view section.card').nth(0);
    const ev = page.locator('#view section.card').nth(1);
    assert.deepEqual(await wait.locator('thead th').allTextContents(), ['Position', 'Investor', 'LTV', 'LLTV', 'Past maturity', 'Last notice']);
    assert.deepEqual(await wait.locator('tbody tr td').allInnerTexts(), ['POS-0091', 'INV-0201 · Investor B', '56.9%', '55%', 'No', 'Alert 2 · 11-16 18:02']);
    assert.deepEqual(await ev.locator('thead th').allTextContents(), ['Time', 'Position', 'Type', 'LTV before → after', 'Collateral seized', 'Debt repaid', 'Shortfall', 'After']);
    assert.deepEqual(await ev.locator('tbody tr').nth(0).locator('td').allInnerTexts(), ['2026-11-02 16:40', 'POS-0084', 'Before maturity · partial', '58.1% → 54.6%', '40 ACRED', '330.12', '0.00', 'Active']);
    assert.equal(await ev.locator('tbody tr').count(), 2);
    assert.equal(await page.locator('#view p.empty').count(), 0);
    assert.deepEqual(errors, []);
  });
});

test('AC23: 두 카드 안에 button, input, select가 없다', async () => {
  await withApp({ hash: '/borrow?tab=Liquidation' }, async ({ page, errors }) => {
    assert.equal(await page.locator('#view section.card :is(button, input, select, textarea)').count(), 0);
    assert.deepEqual(errors, []);
  });
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`AC15: ${colorScheme} 테마에서 행 배경은 --bad-bg, LTV 글자는 --bad 색 · 굵기 700`, async () => {
    await withApp({ hash: '/borrow?tab=Liquidation', colorScheme }, async ({ page, errors }) => {
      const tok = await page.evaluate(() => {
        const probe = document.createElement('div');
        probe.style.color = 'var(--bad)';
        probe.style.backgroundColor = 'var(--bad-bg)';
        document.body.appendChild(probe);
        const cs = getComputedStyle(probe);
        const r = { fg: cs.color, bg: cs.backgroundColor };
        probe.remove();
        return r;
      });
      const td = page.locator(`${ROW} td`).first();
      assert.equal(await td.evaluate((e) => getComputedStyle(e).backgroundColor), tok.bg);
      const ltv = page.locator(`${ROW} td.c-ltv`);
      assert.equal(await ltv.evaluate((e) => getComputedStyle(e).color), tok.fg);
      assert.equal(await ltv.evaluate((e) => getComputedStyle(e).fontWeight), '700');
      assert.deepEqual(errors, []);
    });
  });
}

test('AC16 AC30 EX19: 행의 다른 곳을 누르면 #/position/POS-0091', async () => {
  await withApp({ hash: '/borrow?tab=Liquidation' }, async ({ page, errors }) => {
    await countHash(page);
    await page.locator(`${ROW} td`).nth(3).click();
    await page.waitForFunction(() => location.hash === '#/position/POS-0091');
    assert.equal(await hashCount(page), 1);
    assert.deepEqual(errors, []);
  });
});

test('AC30 AC32 EX19: Position 링크 클릭과 Tab → Enter는 각각 주소 변경 한 번', async () => {
  await withApp({ hash: '/borrow?tab=Liquidation' }, async ({ page, errors }) => {
    await countHash(page);
    const len = await histLen(page);
    await page.locator(`${ROW} a`).click();
    await page.waitForFunction(() => location.hash === '#/position/POS-0091');
    await page.waitForTimeout(100);
    assert.equal(await hashCount(page), 1);
    assert.equal(await histLen(page), len + 1);
    await page.goBack();
    await page.waitForFunction(() => location.hash === '#/borrow?tab=Liquidation');
    await countHash(page);
    // Tab으로 링크까지 간다
    await page.locator('#view [data-tab="Liquidation"]').focus();
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press('Tab');
      const onLink = await page.evaluate(() => document.activeElement?.getAttribute('href') === '#/position/POS-0091');
      if (onLink) break;
    }
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('href')), '#/position/POS-0091');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => location.hash === '#/position/POS-0091');
    await page.waitForTimeout(100);
    assert.equal(await hashCount(page), 1);
    assert.deepEqual(errors, []);
  });
});

test('6장: Liquidation events 행을 눌러도 주소가 바뀌지 않는다', async () => {
  await withApp({ hash: '/borrow?tab=Liquidation' }, async ({ page, errors }) => {
    await page.locator('#view section.card').nth(1).locator('tbody tr').nth(1).locator('td').nth(1).click();
    await page.waitForTimeout(100);
    assert.equal(await hash(page), '#/borrow?tab=Liquidation');
    assert.deepEqual(errors, []);
  });
});

test('B11: 폭 400px에서 문서 전체 가로 스크롤이 없다', async () => {
  await withApp({ hash: '/borrow?tab=Liquidation', width: 400 }, async ({ page, errors }) => {
    assert.ok((await docScrollX(page)) <= 0);
    assert.equal(await page.locator('#view section.card .table-wrap').count(), 2);
    assert.deepEqual(errors, []);
  });
});
