// MKT-004 Markets › Gates 탭 E2E 테스트. 게이트 선택(마우스 · 키보드), 포커스, 선택 표시 색, 버튼 무동작, 선택 초기화, 폭을 실제 브라우저로 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App, type OpenOptions } from './helpers.ts';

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

const GATES = '/markets?tab=Gates';
const hash = (page: Page): Promise<string> => page.evaluate(() => location.hash);
const histLen = (page: Page): Promise<number> => page.evaluate(() => history.length);
const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');
const membersTitle = (page: Page): Promise<string> => page.locator('#view .gate-members h2').innerText();
const selectedRows = (page: Page): Promise<string[]> =>
  page.locator('#view .gate-card tbody tr[aria-selected="true"]').evaluateAll((rs) => rs.map((r) => (r as HTMLElement).dataset['value'] ?? ''));
const markedRows = (page: Page): Promise<string[]> =>
  page.locator('#view .gate-card tbody tr').evaluateAll((rs) => rs.filter((r) => (r.querySelector('td')?.textContent ?? '').startsWith('▸')).map((r) => (r as HTMLElement).dataset['value'] ?? ''));

async function bgOf(page: Page, id: string, cell: number): Promise<string> {
  return page.locator(`#view .gate-card tbody tr[data-value="${id}"] td`).nth(cell).evaluate((e) => getComputedStyle(e).backgroundColor);
}

async function tokenColor(page: Page, name: string): Promise<string> {
  return page.evaluate((n) => {
    const d = document.createElement('div');
    d.style.backgroundColor = `var(${n})`;
    document.body.appendChild(d);
    const c = getComputedStyle(d).backgroundColor;
    d.remove();
    return c;
  }, name);
}

test('AC19 AC23 AC38 EX1: 처음 열면 EG-01이 선택되고 명단 카드 하나가 보인다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    assert.equal(await page.locator('#view .gate-card h2').innerText(), 'Gates · 3');
    assert.deepEqual(await selectedRows(page), ['EG-01']);
    assert.deepEqual(await markedRows(page), ['EG-01']);
    assert.equal(await page.locator('#view .gate-members').count(), 1);
    assert.equal(await membersTitle(page), 'Members · DAP Enter Gate 01');
    assert.equal((await page.locator('#view .gate-members .gate-sync').textContent())?.replace(/\s+/g, ' ').trim(), 'Sync Out of sync');
    assert.equal(await page.locator('#gate-retry-sync').isEnabled(), true);
    assert.deepEqual(errors, []);
  });
});

test('AC20 AC37 EX11 EX15: 행의 다른 칸을 눌러 선택하고, 주소와 이력은 바뀌지 않는다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    const h0 = await hash(page);
    const len = await histLen(page);
    await page.locator('#view .gate-card tbody tr[data-value="VG-01"] td').nth(3).click();
    assert.equal(await membersTitle(page), 'Members · DAP Vault Gate 01');
    assert.deepEqual(await selectedRows(page), ['VG-01']);
    assert.deepEqual(await markedRows(page), ['VG-01']);
    assert.equal(await page.locator('#gate-retry-sync').isDisabled(), true);
    assert.equal(await page.locator('#view .gate-members .why').innerText(), 'Synced');
    await page.locator('#view .gate-card tbody tr[data-value="LG-01"] td').nth(6).click();
    assert.equal(await membersTitle(page), 'Members · DAP Liquidator Gate 01');
    assert.equal(await page.locator('#gate-add-liquidator').count(), 1);
    assert.equal(await page.locator('#view .gate-members tbody tr').count(), 2);
    // 같은 행을 빠르게 두 번 눌러도 선택은 그대로, 명단 카드는 하나
    await page.locator('#view .gate-card tbody tr[data-value="LG-01"] td').nth(2).dblclick();
    assert.equal(await page.locator('#view .gate-members').count(), 1);
    assert.deepEqual(await selectedRows(page), ['LG-01']);
    assert.equal(await hash(page), h0);
    assert.equal(await histLen(page), len);
    assert.deepEqual(errors, []);
  });
});

test('AC40 B13: Tab으로 Gate 칸 링크에 가서 Enter로 선택하고 포커스는 그 링크에 남는다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await page.locator('#gate-register').focus();
    const order: string[] = [];
    for (let i = 0; i < 3; i++) {
      await page.keyboard.press('Tab');
      order.push(await activeId(page));
    }
    assert.deepEqual(order, ['gate-select-EG-01', 'gate-select-LG-01', 'gate-select-VG-01']);
    await page.keyboard.press('Enter');
    assert.equal(await membersTitle(page), 'Members · DAP Vault Gate 01');
    assert.equal(await activeId(page), 'gate-select-VG-01');
    await page.keyboard.press('Shift+Tab');
    assert.equal(await activeId(page), 'gate-select-LG-01');
    await page.keyboard.press('Enter');
    assert.equal(await membersTitle(page), 'Members · DAP Liquidator Gate 01');
    assert.equal(await activeId(page), 'gate-select-LG-01');
    assert.equal(await hash(page), `#${GATES}`);
    assert.deepEqual(errors, []);
  });
});

test('AC25 B13: 비활성 [Retry sync]에는 Tab 포커스가 가지 않는다', async () => {
  await withApp({ hash: GATES }, async ({ page }) => {
    await page.locator('#gate-select-VG-01').click();
    await page.locator('#gate-select-VG-01').focus();
    const seen: string[] = [];
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press('Tab');
      seen.push(await activeId(page));
    }
    assert.ok(!seen.includes('gate-retry-sync'));
  });
});

// MKT-005 구현 뒤: [Retry sync] · [+ Add liquidator] · [Remove]는 MKT-005가 동작을 단다(e2e/mkt-005.test.ts). [+ Register gate]만 아직 무동작이다(MKT-006).
test('AC34: [+ Register gate]를 눌러도 모달 · 주소 · 선택 · 명단 카드 · 토스트가 바뀌지 않는다. MKT-005 버튼도 선택 · 주소를 바꾸지 않는다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    const h0 = await hash(page);
    const check = async (sel: string): Promise<void> => {
      const before = await page.locator('#view').innerHTML();
      await page.locator(sel).click();
      await page.waitForTimeout(50);
      assert.equal(await page.locator('#view').innerHTML(), before, sel);
      assert.equal(await page.locator('.modal').count(), 0, sel);
      assert.equal(await page.locator('#toast').count(), 0, sel);
      assert.equal(await hash(page), h0, sel);
    };
    await check('#gate-register');
    await page.locator('#gate-select-LG-01').click();
    await check('#gate-register');
    for (const sel of ['#gate-add-liquidator', '#liq-remove-1']) {
      await page.locator(sel).click();
      assert.equal(await page.locator('.modal').count(), 1, sel);
      await page.keyboard.press('Escape');
      assert.deepEqual(await selectedRows(page), ['LG-01'], sel);
      assert.equal(await hash(page), h0, sel);
    }
    await page.locator('#liq-remove-2').focus();
    await page.keyboard.press('Enter');
    assert.deepEqual(await selectedRows(page), ['LG-01']);
    assert.equal(await page.locator('.modal').count(), 1);
    assert.deepEqual(errors, []);
  });
});

test('AC37: 메뉴를 누르거나 새로 고치면 처음 선택으로 돌아가고 Gates 탭은 주소로 복원된다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await page.locator('#gate-select-VG-01').click();
    assert.deepEqual(await selectedRows(page), ['VG-01']);
    await page.reload();
    await page.waitForSelector('#view .gate-card');
    assert.deepEqual(await selectedRows(page), ['EG-01']);
    await page.locator('#gate-select-VG-01').click();
    await page.locator('#nav a[data-key="dashboard"]').click();
    await page.locator('#nav a[data-key="markets"]').click();
    await page.locator('#view [data-tab="Gates"]').click();
    assert.deepEqual(await selectedRows(page), ['EG-01']);
    await page.locator('#gate-select-VG-01').click();
    await page.locator('#nav a[data-key="markets"]').click();
    await page.locator('#view [data-tab="Gates"]').click();
    assert.deepEqual(await selectedRows(page), ['EG-01']);
    assert.deepEqual(errors, []);
  });
});

for (const scheme of ['light', 'dark'] as const) {
  test(`AC23 6장 (${scheme}): 선택 행의 보이는 배경은 선택 배경(경고 강조 위), 막대가 있고 Out of sync 배지 글자는 남는다`, async () => {
    await withApp({ hash: GATES, colorScheme: scheme }, async ({ page }) => {
      const sel = await tokenColor(page, '--accent-soft');
      const warn = await tokenColor(page, '--warn-bg');
      assert.equal(await bgOf(page, 'EG-01', 1), sel);
      assert.notEqual(sel, warn);
      const shadow = await page.locator('#view .gate-card tbody tr[data-value="EG-01"] td').first().evaluate((e) => getComputedStyle(e).boxShadow);
      assert.match(shadow, /inset/);
      assert.equal(await page.locator('#view .gate-card tbody tr[data-value="EG-01"] td').nth(6).innerText(), 'Out of sync');
      assert.notEqual(await bgOf(page, 'LG-01', 1), sel);
      const other = await page.locator('#view .gate-card tbody tr[data-value="LG-01"] td').first().evaluate((e) => getComputedStyle(e).boxShadow);
      assert.equal(other, 'none');
      // 선택을 옮기면 EG-01은 경고 강조 배경으로 돌아간다
      await page.locator('#gate-select-LG-01').click();
      await page.mouse.move(0, 0);
      assert.equal(await bgOf(page, 'EG-01', 1), warn);
      assert.equal(await bgOf(page, 'LG-01', 1), sel);
    });
  });
}

test('B11: 폭 400px에서 문서 전체에 가로 스크롤이 없다', async () => {
  await withApp({ hash: GATES, width: 400 }, async ({ page, errors }) => {
    for (const id of ['EG-01', 'LG-01', 'VG-01']) {
      await page.locator(`#gate-select-${id}`).evaluate((e) => (e as HTMLElement).click());
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert.equal(over, 0, id);
    }
    assert.deepEqual(errors, []);
  });
});

test('B10: 폭 1280px에서 게이트 카드 안 표 영역이 가로로 넘치지 않는다', async () => {
  await withApp({ hash: GATES }, async ({ page }) => {
    for (const id of ['EG-01', 'LG-01']) {
      await page.locator(`#gate-select-${id}`).click();
      const over = await page.locator('#view .table-wrap').evaluateAll((ws) => ws.map((w) => w.scrollWidth - w.clientWidth));
      assert.deepEqual(over, over.map(() => 0), id);
    }
  });
});
