// FND-001 검증 담당이 보강 차수 1에서 더한 E2E 테스트.
// 스펙 변경(Q29~Q51 답)으로 정해진 동작 중 개발 테스트가 보지 않은 경우를 실제 브라우저 흐름으로 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App, type OpenOptions } from './helpers.ts';

type Mod = typeof import('../web/app.ts');
const M = '/dist/app.js';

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

const hash = (page: Page): Promise<string> => page.evaluate(() => location.hash);
const histLen = (page: Page): Promise<number> => page.evaluate(() => history.length);
const crumb = (page: Page): Promise<string> => page.locator('#crumb').evaluate((e) => e.textContent ?? '');
const h1 = (page: Page): Promise<string> => page.locator('#view h1').innerText();
const selectedTab = (page: Page): Promise<string> => page.locator('#view [aria-selected="true"]').innerText();
/** 지금 포커스가 있는 요소의 data-pos 값. 본문(body)이면 'body', 그 밖에는 ''. */
const activePos = (page: Page): Promise<string> =>
  page.evaluate(() => {
    const a = document.activeElement;
    if (a === document.body) return 'body';
    return a instanceof HTMLElement ? (a.dataset['pos'] ?? '') : '';
  });

/**
 * settings 자리에 id와 data-value가 없는 같은 동작(openM) 버튼 window.n개를 그린다.
 * openM은 버튼만 있는 모달을 열고, 모달 안의 #inner 버튼(openR)은 사유 입력 모달을 연다.
 */
async function mountSame(page: Page, n: number): Promise<void> {
  await page.evaluate(
    async ([u, k]) => {
      const m = (await import(u as string)) as Mod;
      const w = window as unknown as { n: number };
      w.n = k as number;
      m.registerAction('openM', () => m.openModal('M', '<button type="button" class="btn" id="inner" data-action="openR">Next</button>'));
      m.registerAction('openR', () => m.reasonModal('R', 'D', () => undefined));
      m.registerView('settings', {
        render: () =>
          m.pageHead({ title: 'S' }) +
          Array.from({ length: w.n }, (_, i) => `<button type="button" class="btn" data-pos="${i}" data-action="openM">Same</button>`).join(''),
      });
      m.navigate('settings');
    },
    [M, n],
  );
}

async function redraw(page: Page, n: number): Promise<void> {
  await page.evaluate(
    async ([u, k]) => {
      const m = (await import(u as string)) as Mod;
      (window as unknown as { n: number }).n = k as number;
      m.refresh();
    },
    [M, n],
  );
}

async function closeBy(page: Page, how: string): Promise<void> {
  if (how === 'X') await page.locator('[data-modal="close"]').click();
  else if (how === 'Escape') await page.keyboard.press('Escape');
  else await page.locator('[data-modal="cancel"]').click();
  assert.equal(await page.locator('.modal').count(), 0, how);
}

// ---- R16 AC120: 다시 그린 뒤 같은 종류가 하나만 남음 ----

test('AC120 R16: 같은 종류 버튼 셋 중 하나로 모달을 연 뒤 다시 그려 같은 종류가 하나만 남으면 그 요소에 포커스가 간다', async () => {
  await withApp({}, async ({ page, errors }) => {
    for (const how of ['X', 'Escape']) {
      await mountSame(page, 3);
      await page.locator('#view [data-pos="2"]').click();
      await redraw(page, 1);
      await closeBy(page, how);
      assert.equal(await activePos(page), '0', how);
    }
    assert.deepEqual(errors, []);
  });
});

// ---- R16 AC119 AC120: 겹쳐 연 모달과 다시 그리기 ----

test('AC119 AC120 R16: 같은 종류 버튼으로 연 모달 안에서 다른 모달을 연 뒤 다시 그리고 닫으면 처음 모달을 연 버튼과 같은 순서의 요소로 간다', async () => {
  await withApp({}, async ({ page, errors }) => {
    for (const how of ['X', 'Escape', 'Cancel']) {
      await mountSame(page, 3);
      await page.locator('#view [data-pos="1"]').click();
      await page.locator('#inner').click();
      assert.equal(await page.locator('.modal h2').innerText(), 'R', how);
      // 개수가 열 때(3)와 같게 다시 그린다.
      await redraw(page, 3);
      await closeBy(page, how);
      assert.equal(await activePos(page), '1', how);
    }
    assert.deepEqual(errors, []);
  });
});

test('AC119 AC120 R16: 겹쳐 연 모달이 열린 사이 같은 종류 개수가 처음 열 때와 달라지면(2개 이상) 포커스는 document.body다', async () => {
  await withApp({}, async ({ page, errors }) => {
    await mountSame(page, 3);
    await page.locator('#view [data-pos="1"]').click();
    await page.locator('#inner').click();
    await redraw(page, 2);
    await closeBy(page, 'X');
    assert.equal(await activePos(page), 'body');
    assert.deepEqual(errors, []);
  });
});

// ---- AC107 AC108 AC104: market 상세 ID ----

test('AC107 AC108 AC103 AC104 spec-review A1: market 상세 주소의 빈 ID, 퍼센트 인코딩, ID 안의 /', async () => {
  for (const h of ['/market', '/market/']) {
    await withApp({ hash: h }, async ({ page, errors }) => {
      assert.equal(await page.locator('#view .notfound p').evaluate((e) => e.textContent ?? ''), 'Market  not found', h);
      assert.equal(await page.locator('#view .notfound button').innerText(), '← Markets', h);
      assert.equal(await crumb(page), 'Home / Markets / ', h);
      assert.equal(await page.locator('#nav a[aria-current="page"]').innerText(), 'Markets', h);
      assert.deepEqual(errors, [], h);
    });
  }
  await withApp({ hash: '/market/MKT%2D1209' }, async ({ page, errors }) => {
    assert.equal(await page.locator('#view .notfound').count(), 0);
    assert.equal(await h1(page), 'Markets');
    assert.equal(await crumb(page), 'Home / Markets / ACRED · 2026-12-09');
    assert.deepEqual(errors, []);
  });
  await withApp({ hash: '/market/MKT-1209/x' }, async ({ page, errors }) => {
    assert.equal(await page.locator('#view .notfound p').evaluate((e) => e.textContent ?? ''), 'Market MKT-1209/x not found');
    assert.equal(await crumb(page), 'Home / Markets / MKT-1209/x');
    await page.locator('#view .notfound button').click();
    assert.equal(await hash(page), '#/markets');
    assert.deepEqual(errors, []);
  });
});

test('AC109 spec-review A3: 데이터에 없는 market 주소에 빈 탭 값(?tab=)이 붙어도 주소에서 지우고 이력은 그대로다', async () => {
  let base = 0;
  await withApp({ hash: '/dashboard' }, async ({ page }) => {
    base = await histLen(page);
  });
  await withApp({ hash: '/market/MKT-9999?tab=' }, async ({ page, errors }) => {
    assert.equal(await page.locator('#view .notfound p').evaluate((e) => e.textContent ?? ''), 'Market MKT-9999 not found');
    assert.equal(await hash(page), '#/market/MKT-9999');
    assert.equal(await histLen(page), base);
    assert.deepEqual(errors, []);
  });
});

// ---- AC111: lp 역할 ----

test('AC111 R7: lp 역할로 열 수 없는 화면 주소에 탭 값이 있으면 Home이 열리고, Home에 탭이 있어도 첫 탭이며 주소에 ?tab=이 없다', async () => {
  await withApp({}, async ({ page, errors }) => {
    await page.selectOption('#role', 'lp');
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      m.registerView('lp_home', { tabs: ['One', 'Two'], render: (c) => m.pageHead({ title: 'Home' }) + m.tabs(['One', 'Two'], c.tab ?? 'One') });
    }, M);
    for (const h of ['#/dashboard?tab=Two', '#/borrow?tab=Two', '#/nope?tab=Two']) {
      await page.evaluate((x) => {
        location.hash = x;
      }, h);
      await page.waitForTimeout(50);
      assert.equal(await page.locator('#role').inputValue(), 'lp', h);
      assert.equal(await selectedTab(page), 'One', h);
      assert.equal(await hash(page), '#/lp_home', h);
    }
    assert.deepEqual(errors, []);
  });
});

// ---- AC132 R22: 뒤로 가기의 스크롤 ----

test('AC132 R22: LP Console과 탭이 있는 화면에서도 스크롤한 화면 A로 뒤로 가면 맨 위에서 시작한다', async () => {
  const cases: Array<[string, string | null, string, string]> = [
    ['/lp_home', 'lp', 'Wallet', '#/lp_home'],
    ['/lp_wallet', 'lp', 'Home', '#/lp_wallet'],
    ['/borrow?tab=Maturity', null, 'Lending Settings', '#/borrow?tab=Maturity'],
    ['/settings', null, 'Dashboard', '#/settings'],
  ];
  for (const [start, role, menu, want] of cases) {
    await withApp({ hash: start, height: 500 }, async ({ page }) => {
      if (role) {
        await page.selectOption('#role', role);
        await page.evaluate((h) => {
          location.hash = h;
        }, `#${start}`);
        await page.waitForTimeout(50);
      }
      assert.equal(await hash(page), want, start);
      await page.evaluate(() => {
        document.getElementById('view')!.style.minHeight = '3000px';
      });
      await page.evaluate(() => window.scrollTo(0, 1200));
      assert.ok((await page.evaluate(() => window.scrollY)) > 0, start);
      await page.locator('#nav a', { hasText: menu }).click();
      await page.goBack();
      await page.waitForTimeout(300);
      assert.equal(await hash(page), want, start);
      if (want.startsWith('#/borrow')) assert.equal(await selectedTab(page), 'Maturity');
      assert.equal(await page.evaluate(() => window.scrollY), 0, `${start} -> ${menu}`);
    });
  }
});
