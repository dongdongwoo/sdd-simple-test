// LST-002 스펙 변경(Q21~Q31 답 반영) 개발 담당 E2E 테스트. 새로 정해진 AC42 · AC47~AC56 동작을 실제 브라우저로 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App, type OpenOptions } from './helpers.ts';

type Mod = typeof import('../web/app.ts');
const M = '/dist/app.js';

async function withApp(opts: OpenOptions, fn: (app: App) => Promise<void>): Promise<void> {
  const app = await openApp({ hash: '/settings', ...opts });
  const shim = 'globalThis.__name = globalThis.__name || ((f) => f);';
  await app.page.addInitScript(shim);
  await app.page.evaluate(shim);
  try {
    await fn(app);
  } finally {
    await app.close();
  }
}
async function mutate(page: Page, code: string): Promise<void> {
  await page.evaluate(
    async ([u, c]) => {
      const m = (await import(u)) as Mod;
      new Function('d', c)(m.state.data);
    },
    [M, code] as const,
  );
}
async function firstRequest(page: Page): Promise<{ summary: string; payload: unknown; payloadJson: string }> {
  return page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    const r = m.state.data.requests[0]!;
    return { summary: r.summary, payload: JSON.parse(JSON.stringify(r.payload)) as unknown, payloadJson: String(Object.is((r.payload as { g?: { fee?: number } }).g?.fee, -0)) };
  }, M);
}
const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');
const focusInModal = (page: Page): Promise<boolean> => page.evaluate(() => !!document.activeElement?.closest('#modal-root'));
const submitOff = (page: Page): Promise<boolean> => page.locator('#rc-submit').isDisabled();
const checkBanners = (page: Page): Promise<string[]> => page.locator('#rc-check .banner').allInnerTexts();
const lockCount = (page: Page): Promise<number> => page.locator('#rc-pane .banner.info').count();

async function open(page: Page): Promise<void> {
  await page.locator('#lst-request-change').click();
  await page.waitForSelector('#modal-root .modal');
}
/** 칸을 비우고 키보드로 글자를 친다(브라우저가 숫자 칸 값을 정한다). */
async function typeInto(page: Page, id: string, v: string): Promise<void> {
  await page.locator(`#${id}`).focus();
  await page.keyboard.press('Control+A');
  await page.keyboard.press('Backspace');
  await page.keyboard.type(v);
}

test('AC42 AC47 AC55 (가): 승인 담보가 없으면 열린 직후 ✕에 포커스, 선택 상자 · 검사 배너 · 잠금 배너 없음', async () => {
  await withApp({}, async ({ page, errors }) => {
    await mutate(page, "for (const c of d.collat) c.status = 'Pending';");
    await open(page);
    assert.equal(await activeId(page), 'rc-close');
    assert.equal(await page.locator('#rca').count(), 0);
    assert.ok((await page.locator('#rc-pane').innerText()).includes('No approved collateral'));
    assert.deepEqual(await checkBanners(page), []);
    assert.equal(await lockCount(page), 0);
    assert.equal(await submitOff(page), true);
    await page.locator('#rc-tab-mins').click();
    assert.equal(await page.locator('#rc-tab-mins').getAttribute('aria-selected'), 'true');
    assert.deepEqual(errors, []);
  });
});

test('AC42 AC51: 열면 rca에 포커스, 탭을 바꾸면 새 탭 버튼, 담보를 바꾸면 rca', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    assert.equal(await activeId(page), 'rca');
    await page.locator('#rc-tab-fees').click();
    assert.equal(await activeId(page), 'rc-tab-fees');
    await page.locator('#rc-tab-collat').click();
    assert.equal(await activeId(page), 'rc-tab-collat');
    await page.locator('#rca').selectOption('tAAPL');
    assert.equal(await activeId(page), 'rca');
  });
});

test('AC52: 탭 버튼은 role="tab" · aria-selected, Tab으로 옮기고 Enter · Space로 누른다, 본문은 바뀌지 않는다', async () => {
  await withApp({}, async ({ page }) => {
    const hash = await page.evaluate(() => location.hash);
    const view = await page.locator('#view').innerHTML();
    await open(page);
    for (const k of ['collat', 'fees', 'mins']) assert.equal(await page.locator(`#rc-tab-${k}`).getAttribute('role'), 'tab');
    await page.locator('#rc-tab-collat').focus();
    await page.keyboard.press('Tab');
    assert.equal(await activeId(page), 'rc-tab-fees');
    await page.keyboard.press('Space');
    assert.equal(await page.locator('#rc-tab-fees').getAttribute('aria-selected'), 'true');
    assert.equal(await page.locator('#rc-tab-collat').getAttribute('aria-selected'), 'false');
    await page.keyboard.press('Tab');
    assert.equal(await activeId(page), 'rc-tab-mins');
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#rc-tab-mins').getAttribute('aria-selected'), 'true');
    assert.equal(await page.evaluate(() => location.hash), hash);
    assert.equal(await page.locator('#view').innerHTML(), view);
  });
});

test('AC53 AC55 (나) EX39: 열린 뒤 승인이 아니게 된 ACRED를 고르면 빈 상태, 포커스 없음, Tab은 ✕ · Shift+Tab은 Cancel', async () => {
  for (const key of ['Tab', 'Shift+Tab']) {
    await withApp({}, async ({ page, errors }) => {
      await open(page);
      await mutate(page, "d.collat.find((c) => c.a === 'ACRED').status = 'Pending';");
      await page.locator('#rca').selectOption('ACRED');
      assert.equal(await page.locator('#rca').count(), 0);
      assert.ok((await page.locator('#rc-pane').innerText()).includes('No approved collateral'));
      for (const id of ['rc-max', 'rc-a1', 'rc-a2']) {
        assert.equal(await page.locator(`#${id}`).inputValue(), '');
        assert.equal(await page.locator(`#${id}`).isDisabled(), true);
      }
      assert.equal(await lockCount(page), 0);
      assert.deepEqual(await checkBanners(page), []);
      assert.equal(await submitOff(page), true);
      assert.equal(await focusInModal(page), false);
      await page.keyboard.press(key);
      assert.equal(await activeId(page), key === 'Tab' ? 'rc-close' : 'rc-cancel');
      assert.deepEqual(errors, []);
    });
  }
});

test('AC48 EX30 EX38: 숫자 칸의 -0 · -0.0 · -0e0은 0으로 제출된다', async () => {
  for (const v of ['-0', '-0.0', '-0e0']) {
    await withApp({}, async ({ page }) => {
      await open(page);
      await page.locator('#rc-tab-fees').click();
      await typeInto(page, 'rc-fee', v);
      assert.deepEqual(await checkBanners(page), ['Save check passes · Fee rates are between 0% and 5% · Fee recipient is a registered DAP fee wallet (DAP Fee Wallet 1 · BitGo)'], v);
      assert.equal(await submitOff(page), false, v);
      await page.locator('#rc-submit').click();
      const r = await firstRequest(page);
      assert.equal(r.summary, 'Borrower Fee Rate 0.50% → 0.00%', v);
      assert.deepEqual(r.payload, { kind: 'fees', g: { fee: 0 } }, v);
      assert.equal(r.payloadJson, 'false', v);
    });
  }
});

test('AC49 EX37: 숫자로 읽을 수 없는 입력(1e, 1-)과 1e400은 Enter a value', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    await page.locator('#rc-tab-mins').click();
    assert.equal(await page.locator('#rc-minLend').getAttribute('type'), 'number');
    assert.equal(await page.locator('#rc-minLend').getAttribute('step'), 'any');
    // Chrome은 "1.2.3"의 두 번째 "."을 받지 않아 "1.23"이 되므로, 숫자로 읽을 수 없는 입력은 "1e" · "1-"로 본다
    for (const v of ['1e400', '1e', '1-']) {
      await typeInto(page, 'rc-minLend', v);
      assert.deepEqual(await checkBanners(page), ['Save check fails · Enter a value'], v);
      assert.equal(await submitOff(page), true, v);
    }
    await page.locator('#rc-tab-collat').click();
    await typeInto(page, 'rc-a1', '1-');
    assert.deepEqual(await checkBanners(page), ['Save check fails · Enter a value']);
  });
});

test('AC50 EX31 EX32 EX34 EX35: Min Borrow 지수 표기 자릿수', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    await page.locator('#rc-tab-mins').click();
    const fail = 'Save check fails · Up to 6 decimal places';
    const pass = 'Save check passes · Minimums are positive';
    const cases: Array<[string, string, boolean]> = [
      ['1e-7', fail, true],
      ['1.5e-6', fail, true],
      ['1E-7', fail, true],
      ['1.5e-5', pass, false],
      ['1.50e-5', pass, false],
      ['1e-400', 'Save check fails · Minimums are positive', true],
      ['1e2', pass, false],
    ];
    for (const [v, banner, off] of cases) {
      await typeInto(page, 'rc-minBorrow', v);
      assert.deepEqual(await checkBanners(page), [banner], v);
      assert.equal(await submitOff(page), off, v);
    }
    await page.locator('#rc-submit').click();
    const r = await firstRequest(page);
    assert.equal(r.summary, 'Min Borrow Amount 1,000 USDC → 100 USDC');
    assert.deepEqual(r.payload, { kind: 'mins', g: { minBorrow: 100 } });
  });
});

test('AC54 AC56 EX33 EX36: 빈 Fee recipient는 등록 지갑 불일치, 숫자 칸이 비면 Enter a value만', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    await page.locator('#rc-tab-fees').click();
    await page.locator('#rc-feeTo').fill('   ');
    assert.deepEqual(await checkBanners(page), ['Save check fails · Fee recipient is not a registered DAP fee wallet']);
    assert.equal(await submitOff(page), true);
    await typeInto(page, 'rc-fee', '');
    assert.deepEqual(await checkBanners(page), ['Save check fails · Enter a value']);
    assert.equal(await submitOff(page), true);
  });
});
