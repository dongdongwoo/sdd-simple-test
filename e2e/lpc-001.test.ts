// LPC-001 LP Console › Home E2E 테스트. 이동(AC6, AC15, AC18), 경고 색조(AC12), 좁은 폭을 실제 브라우저로 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App, type OpenOptions } from './helpers.ts';

async function withLpHome(opts: OpenOptions, fn: (app: App) => Promise<void>): Promise<void> {
  const app = await openApp(opts);
  try {
    await app.page.selectOption('#role', 'lp');
    await app.page.waitForTimeout(50);
    assert.equal(await app.page.evaluate(() => location.hash), '#/lp_home');
    await fn(app);
  } finally {
    await app.close();
  }
}

const hash = (page: Page): Promise<string> => page.evaluate(() => location.hash);

test('AC3 AC19: lp 역할의 Home에 제목, 요약 4칸, 배너, Shortcuts가 이 순서로 보인다', async () => {
  await withLpHome({}, async ({ page, errors }) => {
    assert.equal(await page.locator('#view h1').innerText(), 'Home');
    const order = await page.evaluate(() => {
      const v = document.getElementById('view')!;
      return [...v.children].map((e) => e.className);
    });
    assert.deepEqual(order, ['page-head', 'stats lp-stats', 'banner warn banner-act', 'card lp-sc']);
    assert.deepEqual(errors, []);
  });
});

for (const [sel, want, how] of [
  ['#lp-stat-wallet-link', '#/lp_wallet', 'click'],
  ['#lp-stat-wallet-link', '#/lp_wallet', 'Enter'],
  ['#lp-home-go-positions', '#/lp_lending', 'click'],
  ['#lp-home-go-positions', '#/lp_lending', 'Enter'],
  ['#lp-home-sc-offers', '#/lp_offers', 'click'],
  ['#lp-home-sc-positions', '#/lp_lending', 'Enter'],
  ['#lp-home-sc-wallet', '#/lp_wallet', 'click'],
  ['#lp-home-sc-offers', '#/lp_offers', 'Space'],
] as const) {
  test(`AC6 AC15 AC18: ${sel}를 ${how}하면 ${want}로 이동한다`, async () => {
    await withLpHome({}, async ({ page, errors }) => {
      if (how === 'click') await page.locator(sel).click();
      else {
        await page.locator(sel).focus();
        await page.keyboard.press(how);
      }
      await page.waitForTimeout(80);
      assert.equal(await hash(page), want);
      assert.deepEqual(errors, []);
    });
  });
}

for (const scheme of ['light', 'dark'] as const) {
  test(`AC12 AC26: Claimable 값은 --warn 색이고 보조 줄은 기본색이다(${scheme})`, async () => {
    await withLpHome({ colorScheme: scheme }, async ({ page }) => {
      const r = await page.evaluate(() => {
        const warn = getComputedStyle(document.documentElement).getPropertyValue('--warn').trim();
        const probe = document.createElement('span');
        probe.style.color = warn;
        document.body.append(probe);
        const want = getComputedStyle(probe).color;
        probe.remove();
        const vs = [...document.querySelectorAll<HTMLElement>('.lp-stats .stat .v')].map((e) => getComputedStyle(e).color);
        const xs = [...document.querySelectorAll<HTMLElement>('.lp-stats .stat .x')].map((e) => getComputedStyle(e).color);
        return { want, vs, xs };
      });
      assert.equal(r.vs[3], r.want);
      assert.notEqual(r.vs[0], r.want);
      assert.equal(r.xs[3], r.xs[1]);
    });
  });
}

test('B11: 폭 400px에서 문서 전체에 가로 스크롤이 없다', async () => {
  await withLpHome({ width: 400 }, async ({ page }) => {
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
  });
});
