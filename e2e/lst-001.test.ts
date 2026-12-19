// LST-001 Lending Settings E2E 테스트. 버튼 연결, 배너 색조, 칸 강조, 폭과 테마를 실제 브라우저로 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App, type OpenOptions } from './helpers.ts';
import { LST_IDS, lstRemoveId } from '../web/views/settings.ts';

async function withApp(opts: OpenOptions, fn: (app: App) => Promise<void>): Promise<void> {
  const app = await openApp(opts);
  try {
    await fn(app);
  } finally {
    await app.close();
  }
}

const viewHtml = (page: Page): Promise<string> => page.locator('#view').innerHTML();

test('AC1 AC2 AC7 AC13: 세 버튼은 키보드로 누를 수 있고 대상 스펙 구현 전에는 아무 동작이 없다', async () => {
  await withApp({ hash: '/settings' }, async ({ page, errors }) => {
    assert.equal(await page.locator('#view h1').innerText(), 'Lending Settings');
    const before = await viewHtml(page);
    const hash = await page.evaluate(() => location.hash);
    // [Request change]는 LST-002가 모달을 열게 했으므로 빼고 e2e/lst-002.test.ts에서 본다.
    for (const sel of [LST_IDS.addCollat, lstRemoveId(1), lstRemoveId(2), lstRemoveId(3)].map((id) => `#${id}`)) {
      await page.locator(sel).click();
      await page.locator(sel).focus();
      await page.keyboard.press('Enter');
      await page.keyboard.press('Space');
    }
    assert.equal(await page.locator('.modal').count(), 0);
    assert.equal(await viewHtml(page), before);
    assert.equal(await page.evaluate(() => location.hash), hash);
    assert.deepEqual(errors, []);
  });
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`AC30 AC31: 배너 info 색조, 굵게와 고정폭(${colorScheme})`, async () => {
    await withApp({ hash: '/settings', colorScheme }, async ({ page, errors }) => {
      const banner = page.locator('#view .banner').first();
      const [bg, fg, infoBg, info] = await banner.evaluate((e) => {
        const probe = document.createElement('span');
        probe.style.backgroundColor = 'var(--info-bg)';
        probe.style.color = 'var(--info)';
        document.body.append(probe);
        const p = getComputedStyle(probe);
        const out = [getComputedStyle(e).backgroundColor, getComputedStyle(e).color, p.backgroundColor, p.color];
        probe.remove();
        return out;
      });
      assert.equal(bg, infoBg);
      assert.equal(fg, info);
      const weight = (sel: string): Promise<number> => page.locator(sel).first().evaluate((e) => Number(getComputedStyle(e).fontWeight));
      assert.ok((await weight('#view .lst-collat tbody td:first-child')) >= 600);
      assert.ok((await weight('#view .lst-fees tbody td:first-child')) >= 600);
      assert.ok((await weight('#view .lst-hist tbody td:nth-child(3)')) >= 600);
      const mono = await page.evaluate(() => getComputedStyle(document.body).getPropertyValue('--font-mono').trim());
      const family = (sel: string): Promise<string> => page.locator(sel).first().evaluate((e) => getComputedStyle(e).fontFamily);
      assert.ok(mono.length > 0);
      assert.equal((await family('#view .lst-hist tbody td:nth-child(2)')).replace(/\s/g, ''), mono.replace(/\s/g, ''));
      assert.equal((await family('#view .lst-fees .kv-row .v .mono')).replace(/\s/g, ''), mono.replace(/\s/g, ''));
      assert.deepEqual(errors, []);
    });
  });
}

test('폭 400px에서 문서 전체에 가로 스크롤이 없다', async () => {
  await withApp({ hash: '/settings', width: 400 }, async ({ page, errors }) => {
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert.ok(over <= 0, `넘침 ${over}px`);
    assert.deepEqual(errors, []);
  });
});

test('폭 1280px에서 표 영역 안에 가로 스크롤이 없다', async () => {
  await withApp({ hash: '/settings', width: 1280 }, async ({ page, errors }) => {
    const over = await page.evaluate(() => [...document.querySelectorAll('#view .table-wrap')].map((e) => e.scrollWidth - e.clientWidth));
    assert.equal(over.length, 3);
    assert.ok(over.every((x) => x <= 0), JSON.stringify(over));
    assert.deepEqual(errors, []);
  });
});
