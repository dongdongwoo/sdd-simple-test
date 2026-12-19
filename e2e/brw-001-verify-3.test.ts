// BRW-001 검증(보강 차수 2): AC50 저장된 필터 값을 "All"로 바꾸는 시점을 실제 브라우저로 본다.
// AC49는 화면의 선택 상자와 카드로 만들 수 없는 값이라 단위 테스트(test/brw-001-change-2.test.ts)로 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App } from './helpers.ts';

async function withApp(fn: (app: App) => Promise<void>): Promise<void> {
  const app = await openApp({ hash: '/borrow' });
  try {
    await fn(app);
  } finally {
    await app.close();
  }
}

const rowIds = (page: Page): Promise<string[]> => page.locator('#view tbody tr.click').evaluateAll((rs) => rs.map((r) => (r as HTMLElement).dataset['value'] ?? ''));

/** 마켓 ACRED · 2026-11-20을 데이터에서 없애거나(Unregistered) 되돌리고(Active) 다시 그린다. */
async function setMarketGone(page: Page, gone: boolean): Promise<void> {
  await page.evaluate(
    async ([u, g]) => {
      const m = (await import(u as string)) as { state: { data: { markets: { mat: string; status: string }[] } }; refresh: () => void };
      for (const k of m.state.data.markets) if (k.mat === '2026-11-20') k.status = g ? 'Unregistered' : 'Active';
      m.refresh();
    },
    ['/dist/app.js', gone] as const,
  );
}

async function pickMarketCautionActive(page: Page): Promise<void> {
  await page.selectOption('#bm', 'ACRED · 2026-11-20');
  await page.selectOption('#bg', 'Caution');
  await page.selectOption('#bs', 'Active');
  assert.deepEqual(await rowIds(page), ['POS-0066', 'POS-0061']);
}

test('AC50 ①: 필터를 바꾸지 않은 채 사라진 마켓이 선택지에 돌아오면 예전 Market · Grade · Status 값이 다시 적용된다', async () => {
  await withApp(async ({ page, errors }) => {
    await pickMarketCautionActive(page);
    await setMarketGone(page, true);
    assert.equal(await page.locator('#bm').inputValue(), 'All');
    assert.equal(await page.locator('#bg').inputValue(), 'All');
    assert.equal(await page.locator('#bs').inputValue(), 'All');
    assert.ok((await rowIds(page)).length > 2);
    await setMarketGone(page, false);
    assert.equal(await page.locator('#bm').inputValue(), 'ACRED · 2026-11-20');
    assert.equal(await page.locator('#bg').inputValue(), 'Caution');
    assert.equal(await page.locator('#bs').inputValue(), 'Active');
    assert.deepEqual(await rowIds(page), ['POS-0066', 'POS-0061']);
    assert.deepEqual(errors, []);
  });
});

test('AC50 ②: 마켓이 사라진 동안 텍스트 입력 칸을 바꾸면 저장 값이 All로 확정되어 마켓이 돌아와도 예전 값이 다시 적용되지 않는다', async () => {
  await withApp(async ({ page, errors }) => {
    await pickMarketCautionActive(page);
    await setMarketGone(page, true);
    await page.locator('#bq').fill('pos-00');
    await setMarketGone(page, false);
    assert.equal(await page.locator('#bm').inputValue(), 'All');
    assert.equal(await page.locator('#bg').inputValue(), 'All');
    assert.equal(await page.locator('#bs').inputValue(), 'All');
    assert.equal(await page.locator('#bq').inputValue(), 'pos-00');
    const ids = await rowIds(page);
    assert.ok(ids.length > 2 && ids.every((id) => id.toLowerCase().includes('pos-00')), ids.join(','));
    assert.deepEqual(errors, []);
  });
});

test('AC50 ②: 마켓이 사라진 동안 요약 카드를 누르면 Grade만 그 값이고 Market · Status는 All로 확정된다', async () => {
  await withApp(async ({ page, errors }) => {
    await pickMarketCautionActive(page);
    await setMarketGone(page, true);
    await page.locator('#view button.stat[data-value="Safe"]').click();
    await setMarketGone(page, false);
    assert.equal(await page.locator('#bm').inputValue(), 'All');
    assert.equal(await page.locator('#bg').inputValue(), 'Safe');
    assert.equal(await page.locator('#bs').inputValue(), 'All');
    assert.deepEqual(errors, []);
  });
});
