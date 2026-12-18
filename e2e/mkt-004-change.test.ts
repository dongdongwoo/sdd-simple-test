// MKT-004 스펙 변경(Q18~Q20 답 반영) E2E 테스트. 새로 정해진 AC41(마우스 선택 뒤 포커스), AC42(Gate 칸 링크가 아닌 요소의 Enter),
// AC43(같은 Markets 화면 안 탭 전환 동안 선택 유지)을 실제 브라우저로 본다.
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
const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');
const activeTag = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.tagName ?? '');
const membersTitle = (page: Page): Promise<string> => page.locator('#view .gate-members h2').innerText();
const selectedRows = (page: Page): Promise<string[]> =>
  page.locator('#view .gate-card tbody tr[aria-selected="true"]').evaluateAll((rs) => rs.map((r) => (r as HTMLElement).dataset['value'] ?? ''));

/** 문서의 모든 처리 뒤(window 거품 단계)에 Enter keydown의 defaultPrevented 값을 기록한다. */
async function watchEnter(page: Page): Promise<void> {
  await page.evaluate(() => {
    const w = window as unknown as { __enter: boolean[] };
    w.__enter = [];
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') w.__enter.push(e.defaultPrevented);
    });
  });
}
const enterLog = (page: Page): Promise<boolean[]> => page.evaluate(() => (window as unknown as { __enter: boolean[] }).__enter);

test('AC41: 마우스로 Gate 칸 링크를 누르면 선택되고 다시 그린 뒤 포커스가 그 링크에 있다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await page.locator('#gate-select-VG-01').click();
    assert.deepEqual(await selectedRows(page), ['VG-01']);
    assert.equal(await membersTitle(page), 'Members · DAP Vault Gate 01');
    assert.equal(await activeId(page), 'gate-select-VG-01');
    await page.locator('#gate-select-LG-01').click();
    assert.deepEqual(await selectedRows(page), ['LG-01']);
    assert.equal(await activeId(page), 'gate-select-LG-01');
    assert.deepEqual(errors, []);
  });
});

test('AC41: 마우스로 행의 링크가 아닌 칸을 누르면 선택되고 포커스는 옮기지 않는다(activeElement가 body)', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    for (const [id, cell] of [['VG-01', 3], ['LG-01', 7], ['EG-01', 1]] as const) {
      await page.locator(`#view .gate-card tbody tr[data-value="${id}"] td`).nth(cell).click();
      assert.deepEqual(await selectedRows(page), [id]);
      assert.equal(await activeTag(page), 'BODY', id);
    }
    // 링크로 포커스를 둔 뒤 다른 칸을 눌러도 링크로 옮기지 않는다
    await page.locator('#gate-select-VG-01').click();
    assert.equal(await activeId(page), 'gate-select-VG-01');
    await page.locator('#view .gate-card tbody tr[data-value="LG-01"] td').nth(2).click();
    assert.deepEqual(await selectedRows(page), ['LG-01']);
    assert.equal(await activeTag(page), 'BODY');
    assert.deepEqual(errors, []);
  });
});

test('AC42: Gates 탭의 버튼 · 탭에서 Enter는 기본 동작이 막히지 않고 게이트 선택이 바뀌지 않는다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await page.locator('#gate-select-LG-01').click();
    await watchEnter(page);
    for (const sel of ['#gate-register', '#gate-add-liquidator', '#liq-remove-1']) {
      await page.locator(sel).focus();
      await page.keyboard.press('Enter');
      // MKT-005 구현 뒤 [+ Add liquidator] · [Remove]는 모달을 연다. Esc로 닫고 다음 버튼으로 간다.
      if ((await page.locator('#modal-root .modal').count()) > 0) await page.keyboard.press('Escape');
      assert.deepEqual(await selectedRows(page), ['LG-01'], sel);
      assert.equal(await membersTitle(page), 'Members · DAP Liquidator Gate 01', sel);
    }
    await page.locator('#view [data-tab="Gates"]').focus();
    await page.keyboard.press('Enter');
    assert.deepEqual(await selectedRows(page), ['LG-01']);
    assert.deepEqual(await enterLog(page), [false, false, false, false]);
    // 견줌: Gate 칸 링크의 Enter만 기본 동작을 막는다
    await page.locator('#gate-select-VG-01').focus();
    await page.keyboard.press('Enter');
    assert.deepEqual(await selectedRows(page), ['VG-01']);
    assert.deepEqual(await enterLog(page), [false, false, false, false, true]);
    assert.deepEqual(errors, []);
  });
});

test('AC42: 다른 화면의 체크박스 · 메뉴 링크에서 Enter는 기본 동작이 막히지 않는다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await watchEnter(page);
    const before = await page.locator('#est-active').isChecked();
    await page.locator('#est-active').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#est-active').isChecked(), before);
    await page.locator('#nav a[data-key="markets"]').focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => location.hash.startsWith('#/markets'));
    assert.deepEqual(await enterLog(page), [false, false]);
    assert.deepEqual(errors, []);
  });
});

test('AC43: 같은 Markets 화면에서 Markets 탭에 갔다가 Gates 탭으로 돌아오면 선택이 VG-01 그대로다. 메뉴 · 다른 화면 뒤에는 처음 선택', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await page.locator('#gate-select-VG-01').click();
    await page.locator('#view [data-tab="Markets"]').click();
    assert.equal(await page.locator('#view .gate-card').count(), 0);
    await page.locator('#view [data-tab="Gates"]').click();
    assert.deepEqual(await selectedRows(page), ['VG-01']);
    assert.equal(await membersTitle(page), 'Members · DAP Vault Gate 01');
    // 키보드로 탭을 오가도 같다
    await page.locator('#view [data-tab="Markets"]').focus();
    await page.keyboard.press('Enter');
    await page.locator('#view [data-tab="Gates"]').focus();
    await page.keyboard.press('Enter');
    assert.deepEqual(await selectedRows(page), ['VG-01']);
    // 메뉴를 누르면 처음 선택
    await page.locator('#nav a[data-key="markets"]').click();
    await page.locator('#view [data-tab="Gates"]').click();
    assert.deepEqual(await selectedRows(page), ['EG-01']);
    // 다른 화면에 갔다 오면 처음 선택
    await page.locator('#gate-select-VG-01').click();
    await page.locator('#nav a[data-key="earn"]').click();
    await page.locator('#nav a[data-key="markets"]').click();
    await page.locator('#view [data-tab="Gates"]').click();
    assert.deepEqual(await selectedRows(page), ['EG-01']);
    assert.equal(await membersTitle(page), 'Members · DAP Enter Gate 01');
    assert.deepEqual(errors, []);
  });
});
