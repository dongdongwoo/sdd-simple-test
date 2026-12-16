// DASH-001 Dashboard E2E 테스트. 이동(AC17)과 폭별 카드 배치(AC24, AC27, AC28)를 실제 브라우저로 본다.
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

interface Box {
  top: number;
  bottom: number;
  left: number;
  right: number;
  title: string;
}

async function cardBoxes(page: Page): Promise<Box[]> {
  return page.locator('#view .dash-card').evaluateAll((els) =>
    els.map((e) => {
      const r = e.getBoundingClientRect();
      return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, title: e.querySelector('h2')?.textContent ?? '' };
    }),
  );
}

async function noPageScrollX(page: Page): Promise<boolean> {
  return page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
}

test('AC17 E9: 각 카드의 [Open]은 earn, borrow(All), markets(Markets) 화면으로 이동한다', async () => {
  const cases: Array<[string, string, string]> = [
    // EARN-001 AC1이 Earn 화면 제목을 "Earn — Vaults"로 정했다.
    ['#dash-open-earn', '#/earn', 'Earn — Vaults'],
    // BRW-001 AC1이 Borrow 화면 제목을 "Borrow — Positions"로 정했다.
    ['#dash-open-borrow', '#/borrow', 'Borrow — Positions'],
    ['#dash-open-markets', '#/markets', 'Markets'],
  ];
  for (const [btn, want, title] of cases) {
    await withApp({ hash: '/dashboard' }, async ({ page, errors }) => {
      await page.locator(btn).click();
      await page.waitForTimeout(80);
      assert.equal(await page.evaluate(() => location.hash), want);
      assert.equal(await page.locator('#view h1').innerText(), title);
      if (want === '#/borrow') assert.equal(await page.locator('#view [data-tab][aria-selected="true"]').innerText(), 'All');
      if (want === '#/markets') assert.equal(await page.locator('#view [data-tab][aria-selected="true"]').innerText(), 'Markets');
      assert.deepEqual(errors, []);
    });
  }
});

test('AC17: [Open]은 키보드(Enter)로도 누를 수 있다', async () => {
  await withApp({ hash: '/dashboard' }, async ({ page }) => {
    await page.locator('#dash-open-borrow').focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(80);
    assert.equal(await page.evaluate(() => location.hash), '#/borrow');
  });
});

for (const width of [400, 767]) {
  test(`AC24 AC28: 폭 ${width}px에서 카드 3개가 Earn, Borrow, Markets 순서로 1열로 쌓인다`, async () => {
    await withApp({ hash: '/dashboard', width }, async ({ page, errors }) => {
      const b = await cardBoxes(page);
      assert.deepEqual(b.map((x) => x.title), ['Earn', 'Borrow', 'Markets']);
      for (let i = 1; i < b.length; i++) assert.ok((b[i]?.top ?? 0) >= (b[i - 1]?.bottom ?? 0), `${width} ${i}`);
      assert.ok(await noPageScrollX(page));
      assert.deepEqual(errors, []);
    });
  });
}

for (const width of [768, 1280]) {
  test(`AC27: 폭 ${width}px에서 카드 3개가 Earn, Borrow, Markets 순서로 한 줄에 3열로 놓인다`, async () => {
    await withApp({ hash: '/dashboard', width }, async ({ page, errors }) => {
      const b = await cardBoxes(page);
      assert.deepEqual(b.map((x) => x.title), ['Earn', 'Borrow', 'Markets']);
      for (let i = 1; i < b.length; i++) {
        assert.equal(b[i]?.top, b[0]?.top, `${width} ${i}`);
        assert.ok((b[i]?.left ?? 0) >= (b[i - 1]?.right ?? 0), `${width} ${i}`);
      }
      assert.ok(await noPageScrollX(page));
      assert.deepEqual(errors, []);
    });
  });
}
