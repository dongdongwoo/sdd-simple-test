// FND-001 검증 4회차에 더한 E2E 테스트. 추적 검사에서 테스트가 없다고 나온 EX24, EX28을 브라우저 흐름으로 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App } from './helpers.ts';

type Mod = typeof import('../web/app.ts');
const M = '/dist/app.js';

async function withApp(fn: (app: App) => Promise<void>): Promise<void> {
  const app = await openApp({});
  const shim = 'globalThis.__name = globalThis.__name || ((f) => f);';
  await app.page.addInitScript(shim);
  await app.page.evaluate(shim);
  try {
    await fn(app);
  } finally {
    await app.close();
  }
}

type W = { calls: string[]; q: string };
const calls = (page: Page): Promise<string[]> => page.evaluate(() => (window as unknown as W).calls);

/** settings 자리에 사유 입력 모달을 여는 버튼을 두고, onApply가 받은 사유 문자열을 window.calls에 모은다. */
async function mountReason(page: Page): Promise<void> {
  await page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    const w = window as unknown as W;
    w.calls = [];
    m.registerAction('openReason', () => m.reasonModal('Exposed OFF', 'Hidden right away', (r: string) => w.calls.push(r)));
    m.registerView('settings', { render: () => m.pageHead({ title: 'S' }) + m.button('Open reason', { action: 'openReason', id: 'open-reason' }) });
    m.navigate('settings');
  }, M);
}

/** settings 자리에 텍스트 필터와 결과 영역을 두고, 결과는 matchText(필터 값, 대상)로 거른다. */
async function mountFilter(page: Page, targets: string[]): Promise<void> {
  await page.evaluate(
    async ([u, list]) => {
      const m = (await import(u as string)) as Mod;
      const w = window as unknown as W;
      w.calls = [];
      w.q = '';
      m.registerAction('q', (v) => {
        w.calls.push(v);
        w.q = v;
      });
      const res = (): string =>
        `<ul id="res">${(list as string[])
          .filter((x) => m.matchText(w.q, x))
          .map((x) => `<li>${x}</li>`)
          .join('')}</ul>`;
      m.registerView('settings', {
        render: () => m.pageHead({ title: 'S' }) + m.filters([{ kind: 'text', id: 'fq', label: 'Search', value: '', on: 'q' }]) + m.results(res()),
        results: res,
      });
      m.navigate('settings');
    },
    [M, targets],
  );
}

test('EX24 AC35: 사유 Other, 메모 "   "로 Apply now를 누르면 받은 사유 문자열이 "Other"다', async () => {
  await withApp(async ({ page, errors }) => {
    await mountReason(page);
    await page.locator('#open-reason').click();
    await page.selectOption('#rcode', 'Other');
    await page.locator('#rmemo').click();
    await page.keyboard.type('   ');
    assert.equal(await page.locator('#rmemo').inputValue(), '   ');
    await page.locator('[data-modal="apply"]').click();
    assert.deepEqual(await calls(page), ['Other']);
    assert.equal(await page.locator('.modal').count(), 0);
    assert.deepEqual(errors, []);
  });
});

test('EX28 AC76: 필터 칸에 "ab c"를 넣으면 대상 "abc"는 일치하지 않아 결과에서 빠진다', async () => {
  await withApp(async ({ page, errors }) => {
    await mountFilter(page, ['abc', 'xab cy']);
    assert.deepEqual(await page.locator('#res li').allInnerTexts(), ['abc', 'xab cy']);
    await page.locator('#fq').click();
    await page.keyboard.type('ab c');
    assert.equal((await calls(page)).at(-1), 'ab c');
    // 가운데 공백은 지우지 않으므로 "abc"는 빠지고, "ab c"를 포함한 대상만 남는다.
    assert.deepEqual(await page.locator('#res li').allInnerTexts(), ['xab cy']);
    assert.deepEqual(errors, []);
  });
});
