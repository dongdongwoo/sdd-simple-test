// BRW-003 검증 담당 E2E 테스트(보강 차수 1). 스펙 변경으로 정해진 AC33 EX20(liqEvents 필드 없음),
// AC11 EX21(아주 작은 lltv의 지수 표기)을 실제 브라우저 화면으로 본다. 콘솔 오류 없음(B12)도 함께 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp } from './helpers.ts';

const M = '/dist/app.js';
const HASH = '/borrow?tab=Liquidation';

async function mutate(page: Page, body: string): Promise<void> {
  await page.evaluate(
    async ([u, b]) => {
      const m = (await import(u as string)) as { state: { data: unknown }; refresh: () => void };
      new Function('data', b as string)(m.state.data);
      m.refresh();
    },
    [M, body] as const,
  );
}

test('verify AC33 EX20 6장: liqEvents 필드를 지우면 이벤트 카드는 0건 빈 표이고 Waiting for liquidation은 EX1과 같다', async () => {
  const app = await openApp({ hash: HASH });
  try {
    const { page, errors } = app;
    const cards = page.locator('#view section.card');
    await cards.first().locator('tbody tr').first().waitFor();
    const waitBefore = await cards.first().innerHTML();
    await mutate(page, 'delete data.liqEvents;');
    assert.equal(await cards.count(), 2);
    assert.equal((await cards.nth(1).locator('h2').innerText()).trim(), 'Liquidation events · Last 30 days · 0');
    const evRows = cards.nth(1).locator('tbody tr');
    assert.equal(await evRows.count(), 1);
    assert.equal(await evRows.first().locator('td.empty').count(), 1);
    assert.equal(await cards.first().innerHTML(), waitBefore);
    assert.equal((await cards.first().locator('h2').innerText()).trim(), 'Waiting for liquidation · 1');
    assert.deepEqual(await cards.first().locator('tbody tr').first().locator('td').allInnerTexts(), [
      'POS-0091',
      'INV-0201 · Investor B',
      '56.9%',
      '55%',
      'No',
      'Alert 2 · 11-16 18:02',
    ]);
    assert.deepEqual(errors, []);
  } finally {
    await app.close();
  }
});

test('verify AC2 AC11 EX21 6장: POS-0091 마켓 lltv를 0.0000001로 바꾸면 행이 보이고 LLTV 칸은 1e-7%', async () => {
  const app = await openApp({ hash: HASH });
  try {
    const { page, errors } = app;
    await mutate(page, `data.markets.find((m) => m.id === 'MKT-1209').lltv = 0.0000001;`);
    const row = page.locator('#view section.card').first().locator('tbody tr[data-value="POS-0091"]');
    assert.equal(await row.count(), 1);
    assert.equal((await row.locator('td').nth(3).innerText()).trim(), '1e-7%');
    assert.deepEqual(errors, []);
  } finally {
    await app.close();
  }
});
