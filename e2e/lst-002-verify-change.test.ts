// LST-002 검증 담당 E2E 테스트(보강 차수 1). 스펙 변경으로 정해진 AC50~AC55를
// 개발 담당 E2E(e2e/lst-002-change.test.ts)가 보지 않은 흐름으로 실제 브라우저에서 본다.
// 각 테스트 이름에 검사하는 스펙 항목(AC, EX, 공통 기준 B)을 적는다.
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
async function requests(page: Page): Promise<Array<{ summary: string; payload: unknown }>> {
  return page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    return JSON.parse(JSON.stringify(m.state.data.requests)) as Array<{ summary: string; payload: unknown }>;
  }, M);
}
const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');
const val = (page: Page, id: string): Promise<string> => page.locator(`#${id}`).inputValue();
const submitOff = (page: Page): Promise<boolean> => page.locator('#rc-submit').isDisabled();
const checkBanners = (page: Page): Promise<string[]> => page.locator('#rc-check .banner').allInnerTexts();
const lockTexts = (page: Page): Promise<string[]> => page.locator('#rc-pane .banner.info').allInnerTexts();

async function open(page: Page): Promise<void> {
  await page.locator('#lst-request-change').click();
  await page.waitForSelector('#modal-root .modal');
}
async function typeInto(page: Page, id: string, v: string): Promise<void> {
  await page.locator(`#${id}`).focus();
  await page.keyboard.press('Control+A');
  await page.keyboard.press('Backspace');
  await page.keyboard.type(v);
}

test('AC52 AC40: 선택된 탭 버튼에서 Enter · Space를 눌러도 고른 담보 · 입력 · 배너 · Submit이 그대로다', async () => {
  await withApp({}, async ({ page, errors }) => {
    await open(page);
    await page.locator('#rca').selectOption('tAAPL');
    await typeInto(page, 'rc-a2', '52');
    const before = { a: await val(page, 'rca'), a2: await val(page, 'rc-a2'), banner: await checkBanners(page), off: await submitOff(page) };
    assert.deepEqual(before, { a: 'tAAPL', a2: '52', banner: ['Save check passes · Max Borrow 40% < Alert 1 45% < Alert 2 52% < lowest LLTV 55%'], off: false });
    for (const key of ['Enter', 'Space']) {
      await page.locator('#rc-tab-collat').focus();
      await page.keyboard.press(key);
      const after = { a: await val(page, 'rca'), a2: await val(page, 'rc-a2'), banner: await checkBanners(page), off: await submitOff(page) };
      assert.deepEqual(after, before, key);
      assert.equal(await page.locator('#rc-tab-collat').getAttribute('aria-selected'), 'true', key);
    }
    // Fees 탭에서도 같다
    await page.locator('#rc-tab-fees').click();
    await typeInto(page, 'rc-fee', '0.75');
    await page.locator('#rc-tab-fees').focus();
    await page.keyboard.press('Space');
    assert.equal(await val(page, 'rc-fee'), '0.75');
    assert.equal(await submitOff(page), false);
    assert.deepEqual(errors, []);
  });
});

test('AC53 AC55 (나) AC26: 빈 상태가 된 뒤에도 탭 버튼으로 Fees · Minimums로 옮길 수 있고, 돌아오면 기본 담보로 열린다', async () => {
  await withApp({}, async ({ page, errors }) => {
    await open(page);
    await mutate(page, "d.collat.splice(d.collat.findIndex((c) => c.a === 'ACRED'), 1);");
    await page.locator('#rca').selectOption('ACRED');
    // collat에서 빠진 경우도 빈 상태(AC53)
    assert.equal(await page.locator('#rca').count(), 0);
    assert.ok((await page.locator('#rc-pane').innerText()).includes('No approved collateral'));
    assert.deepEqual(await lockTexts(page), []);
    assert.deepEqual(await checkBanners(page), []);
    for (const id of ['rc-max', 'rc-a1', 'rc-a2']) {
      assert.equal(await val(page, id), '', id);
      assert.equal(await page.locator(`#${id}`).isDisabled(), true, id);
    }
    assert.equal(await submitOff(page), true);
    await page.locator('#rc-tab-fees').click();
    assert.equal(await val(page, 'rc-fee'), '0.5');
    assert.equal(await page.locator('#rc-tab-fees').getAttribute('aria-selected'), 'true');
    await page.locator('#rc-tab-mins').click();
    assert.equal(await val(page, 'rc-minBorrow'), '1000');
    await page.locator('#rc-tab-collat').click();
    // 남은 승인 담보 BUIDL(잠기지 않은 첫 담보)로 연다(AC4, AC26)
    assert.equal(await val(page, 'rca'), 'BUIDL');
    assert.deepEqual([await val(page, 'rc-max'), await val(page, 'rc-a1'), await val(page, 'rc-a2')], ['35', '40', '46']);
    assert.deepEqual(errors, []);
  });
});

test('AC53 AC6 AC51: 연 뒤 승인 담보의 현재 값이 바뀌었으면 그 담보를 고를 때 바뀐 값으로 채우고 rca에 포커스', async () => {
  await withApp({}, async ({ page, errors }) => {
    await open(page);
    await mutate(page, "const t = d.collat.find((c) => c.a === 'tAAPL'); t.max = 41; t.a2 = 51;");
    await page.locator('#rca').selectOption('tAAPL');
    assert.deepEqual([await val(page, 'rc-max'), await val(page, 'rc-a1'), await val(page, 'rc-a2')], ['41', '45', '51']);
    assert.deepEqual(await checkBanners(page), ['Save check passes · Max Borrow 41% < Alert 1 45% < Alert 2 51% < lowest LLTV 55%']);
    assert.equal(await submitOff(page), true);
    assert.equal(await activeId(page), 'rca');
    assert.deepEqual(errors, []);
  });
});

test('AC50 AC32: Min Lend에 키보드로 친 지수 표기는 값의 자릿수로 판정하고, 받은 값은 숫자로 제출된다', async () => {
  await withApp({}, async ({ page, errors }) => {
    await open(page);
    await page.locator('#rc-tab-mins').click();
    const pass = 'Save check passes · Minimums are positive';
    const cases: Array<[string, string, boolean]> = [
      ['1.234567891E2', 'Save check fails · Up to 6 decimal places', true],
      ['100e-9', 'Save check fails · Up to 6 decimal places', true],
      ['0.0000001e1', pass, false],
      ['1.23456789e2', pass, false],
      ['2.5E4', pass, false],
    ];
    for (const [v, banner, off] of cases) {
      await typeInto(page, 'rc-minLend', v);
      assert.deepEqual(await checkBanners(page), [banner], v);
      assert.equal(await submitOff(page), off, v);
    }
    await page.locator('#rc-submit').click();
    const r = (await requests(page))[0]!;
    assert.equal(r.summary, 'Min Lend Amount 10,000 USDC → 25,000 USDC');
    assert.deepEqual(r.payload, { kind: 'mins', g: { minLend: 25000 } });
    assert.deepEqual(errors, []);
  });
});

test('AC42 AC55 (가) B13: 승인 담보가 없을 때 Tab · Shift+Tab을 여러 번 눌러도 포커스가 모달 밖으로 가지 않는다', async () => {
  await withApp({}, async ({ page, errors }) => {
    await mutate(page, "for (const c of d.collat) c.status = 'Pending';");
    await open(page);
    assert.equal(await activeId(page), 'rc-close');
    for (const key of ['Tab', 'Shift+Tab']) {
      for (let i = 0; i < 12; i++) {
        await page.keyboard.press(key);
        assert.equal(await page.evaluate(() => !!document.activeElement?.closest('#modal-root')), true, `${key} ${i}`);
      }
    }
    // Esc는 Cancel과 같이 닫고 [Request change]로 포커스를 돌린다
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#modal-root .modal').count(), 0);
    assert.equal(await activeId(page), 'lst-request-change');
    assert.equal((await requests(page)).length, 1);
    assert.deepEqual(errors, []);
  });
});
