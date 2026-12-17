// BRW-001 검증(보강 차수 1): AC47 상태가 된 뒤 사용자가 선택 상자를 다시 고르는 흐름. AC15 · AC16 · AC47을 실제 브라우저로 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp } from './helpers.ts';

const rowIds = (page: Page): Promise<string[]> => page.locator('#view tbody tr.click').evaluateAll((rs) => rs.map((r) => (r as HTMLElement).dataset['value'] ?? ''));
const grades = (page: Page): Promise<string[]> => page.locator('#view tbody tr.click td.c-grade').evaluateAll((ts) => ts.map((t) => (t as HTMLElement).innerText.trim()));
const statuses = (page: Page): Promise<string[]> =>
  page.locator('#view tbody tr.click').evaluateAll((rs) => rs.map((r) => (r as HTMLElement).innerText));

/** 고른 마켓(ACRED · 2026-11-20)을 데이터에서 Unregistered로 바꿔 선택지에서 없애고 다시 그린다(AC47 조건). */
async function dropMarket(page: Page): Promise<void> {
  await page.evaluate(async (u) => {
    const m = (await import(u)) as { state: { data: { markets: { mat: string; status: string }[] } }; refresh: () => void };
    for (const k of m.state.data.markets) if (k.mat === '2026-11-20') k.status = 'Unregistered';
    m.refresh();
  }, '/dist/app.js');
}

test('AC47 AC11: 고른 마켓이 사라진 뒤 Market · Grade · Status 선택 상자는 "All"을 보인다', async () => {
  const app = await openApp({ hash: '/borrow' });
  try {
    const { page, errors } = app;
    await page.selectOption('#bm', 'ACRED · 2026-11-20');
    await page.selectOption('#bg', 'Caution');
    await page.selectOption('#bs', 'Active');
    await dropMarket(page);
    assert.equal(await page.locator('#bm').inputValue(), 'All');
    assert.equal(await page.locator('#bg').inputValue(), 'All');
    assert.equal(await page.locator('#bs').inputValue(), 'All');
    assert.deepEqual(errors, []);
  } finally {
    await app.close();
  }
});

test('AC47 AC15: 고른 마켓이 사라진 뒤 Grade 선택 상자에서 Caution을 고르면 Grade가 Caution인 포지션만 남는다', async () => {
  const app = await openApp({ hash: '/borrow' });
  try {
    const { page, errors } = app;
    await page.selectOption('#bm', 'ACRED · 2026-11-20');
    await dropMarket(page);
    const all = await rowIds(page);
    await page.selectOption('#bg', 'Caution');
    const gs = await grades(page);
    assert.ok(gs.length > 0, '행 없음');
    assert.ok(gs.length < all.length, `행 수 ${gs.length} / 전체 ${all.length}`);
    assert.ok(gs.every((g) => g.includes('Caution')), gs.join(','));
    assert.deepEqual(errors, []);
  } finally {
    await app.close();
  }
});

test('AC47 AC16: 고른 마켓이 사라진 뒤 Status 선택 상자에서 Repaid를 고르면 status가 Repaid인 포지션만 남는다', async () => {
  const app = await openApp({ hash: '/borrow' });
  try {
    const { page } = app;
    await page.selectOption('#bm', 'ACRED · 2026-11-20');
    await dropMarket(page);
    const all = await rowIds(page);
    await page.selectOption('#bs', 'Repaid');
    const rs = await statuses(page);
    assert.ok(rs.length < all.length, `행 수 ${rs.length} / 전체 ${all.length}`);
    assert.ok(rs.every((t) => t.includes('Repaid')), rs.join(' | '));
  } finally {
    await app.close();
  }
});
