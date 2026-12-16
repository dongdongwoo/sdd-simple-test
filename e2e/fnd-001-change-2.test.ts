// FND-001 스펙 변경 2회(Q52~Q55 답 반영)로 새로 정해진 AC133~AC136, EX52 E2E 테스트.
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
const h1 = (page: Page): Promise<string> => page.locator('#view h1').innerText();

async function baseLen(): Promise<number> {
  let n = 0;
  await withApp({ hash: '/dashboard' }, async ({ page }) => {
    n = await histLen(page);
  });
  return n;
}

// ---- AC133 EX52: 상세 ID의 인코딩 형태 바꿔 쓰기 ----

test('AC133 EX52: 인코딩 형태만 다른 상세 주소는 encodeURIComponent 모양으로 바꾸고 이력은 그대로', async () => {
  const base = await baseLen();
  const cases: Array<[string, string]> = [
    ['/vault/VLT%2D001', '#/vault/VLT-001'],
    ['/vault/VLT-001/x', '#/vault/VLT-001%2Fx'],
    ['/vault/%E0%A4%A', '#/vault/%25E0%25A4%25A'],
    ['/vault/a b', '#/vault/a%20b'],
    ['/vault', '#/vault/'],
    ['/vault/VLT-001', '#/vault/VLT-001'],
  ];
  for (const [h, want] of cases) {
    await withApp({ hash: h }, async ({ page, errors }) => {
      assert.equal(await hash(page), want, h);
      assert.equal(await histLen(page), base, h);
      assert.deepEqual(errors, [], h);
    });
  }
  // 앱이 열린 뒤 주소를 고쳐도 바꿔 쓰기만 한다(주소 변경 1개만 이력에 더해진다).
  await withApp({}, async ({ page }) => {
    const len = await histLen(page);
    await page.evaluate(() => {
      location.hash = '#/vault/VLT%2D001';
    });
    await page.waitForTimeout(50);
    assert.equal(await hash(page), '#/vault/VLT-001');
    assert.equal(await histLen(page), len + 1);
  });
});

test('AC133 AC52: navigate()로 쓴 상세 주소는 ID를 encodeURIComponent로 인코딩한다', async () => {
  await withApp({}, async ({ page }) => {
    const got = await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const out: string[] = [];
      for (const id of ['VLT-001', 'a b', 'x/y']) {
        m.navigate('vault', id);
        out.push(location.hash);
      }
      return out;
    }, M);
    assert.deepEqual(got, ['#/vault/VLT-001', '#/vault/a%20b', '#/vault/x%2Fy']);
  });
});

// ---- AC134: 등록한 화면의 탭 줄은 render가 그린다 ----

test('AC134: registerView로 tabs를 준 화면의 탭 줄은 render가 그린 것뿐이다', async () => {
  await withApp({}, async ({ page }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const T = ['Zeta', 'Eta'];
      m.registerView('borrow', { tabs: T, render: (c) => m.pageHead({ title: 'Borrow' }) + m.tabs(T, c.tab ?? 'Zeta') });
      m.registerView('markets', { tabs: ['P', 'Q'], render: () => m.pageHead({ title: 'Markets' }) + '<p id="no-tabs">body</p>' });
    }, M);
    await page.evaluate(() => {
      location.hash = '#/borrow?tab=Eta';
    });
    await page.waitForTimeout(50);
    assert.equal(await page.locator('#view [role="tablist"]').count(), 1);
    assert.deepEqual(await page.locator('#view [data-tab]').allInnerTexts(), ['Zeta', 'Eta']);
    await page.evaluate(() => {
      location.hash = '#/markets?tab=Q';
    });
    await page.waitForTimeout(50);
    assert.equal(await page.locator('#no-tabs').count(), 1);
    assert.equal(await page.locator('#view [role="tablist"]').count(), 0);
    assert.equal(await page.locator('#view [data-tab]').count(), 0);
    // 주소의 탭 값은 등록한 T로 검사한다(Q는 T에 있어 그대로, Gates는 없어 첫 탭).
    assert.equal(await hash(page), '#/markets?tab=Q');
    await page.evaluate(() => {
      location.hash = '#/markets?tab=Gates';
    });
    await page.waitForTimeout(50);
    assert.equal(await hash(page), '#/markets?tab=P');
  });
});

// ---- AC135: 모달이 열린 동안 화면 틀과 패널은 inert ----

test('AC135: 모달이 열린 동안 #shell과 Audit log 패널은 inert라 누르기와 포커스를 받지 않는다', async () => {
  await withApp({}, async ({ page }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      m.registerAction('openM', () => m.openModal('M', '<p>x</p><button type="button" class="btn" id="m-b">B</button>'));
      m.registerView('settings', { render: () => m.pageHead({ title: 'Lending Settings' }) + m.button('Open', { action: 'openM', id: 'open-m' }) });
      m.navigate('settings');
    }, M);
    await page.locator('#audit-btn').click();
    assert.equal(await page.locator('#audit-panel').count(), 1);
    await page.locator('#open-m').click();
    assert.equal(await page.locator('.modal').count(), 1);
    const inert = (): Promise<boolean[]> =>
      page.evaluate(() => [document.getElementById('shell')!.inert, document.getElementById('audit-root')!.inert]);
    assert.deepEqual(await inert(), [true, true]);
    assert.ok(await page.evaluate(() => document.getElementById('audit-root')!.contains(document.getElementById('audit-panel'))));

    const box = async (sel: string): Promise<{ x: number; y: number }> => {
      const b = await page.locator(sel).first().boundingBox();
      assert.ok(b, sel);
      return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
    };
    // 메뉴 항목, 역할 선택 상자, 패널의 Close 버튼을 눌러도 바뀌지 않는다.
    const navPt = await box('#nav a[data-key="dashboard"]');
    const rolePt = await box('#role');
    const closePt = await box('[data-audit="close"]');
    await page.mouse.click(navPt.x, navPt.y);
    await page.mouse.click(rolePt.x, rolePt.y);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await page.mouse.click(closePt.x, closePt.y);
    assert.equal(await hash(page), '#/settings');
    assert.equal(await h1(page), 'Lending Settings');
    assert.equal(await page.locator('#role').inputValue(), 'ops');
    assert.equal(await page.locator('#audit-panel').count(), 1);
    assert.equal(await page.locator('.modal').count(), 1);

    // Tab으로 옮겨도 포커스가 화면 틀이나 패널 안으로 가지 않는다.
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('Tab');
      const where = await page.evaluate(() => {
        const a = document.activeElement;
        return [
          !!a && !!document.getElementById('shell')!.contains(a),
          !!a && !!document.getElementById('audit-root')!.contains(a),
        ];
      });
      assert.deepEqual(where, [false, false], `Tab ${i}`);
    }

    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.modal').count(), 0);
    assert.deepEqual(await inert(), [false, false]);
  });
});

// ---- AC136: 스크립트 navigate()로 쌓인 이력 항목의 뒤로 가기 ----

test('AC136: 화면 A를 스크롤한 뒤 navigate()로 B로 옮기고 뒤로 가면 A가 맨 위에서 시작한다', async () => {
  for (const [a, aTitle, b] of [['/earn', 'Earn — Vaults', 'borrow'], ['/earn', 'Earn — Vaults', 'settings'], ['/dashboard', 'Dashboard', 'earn']] as const) {
    await withApp({ hash: a, height: 500 }, async ({ page }) => {
      assert.equal(await page.evaluate(() => history.scrollRestoration), 'manual');
      await page.evaluate(() => {
        document.getElementById('view')!.style.minHeight = '3000px';
      });
      await page.evaluate(() => window.scrollTo(0, 1200));
      assert.ok((await page.evaluate(() => window.scrollY)) > 0);
      await page.evaluate(
        async ([u, k]) => {
          const m = (await import(u)) as Mod;
          m.navigate(k as Parameters<Mod['navigate']>[0]);
        },
        [M, b] as const,
      );
      assert.equal(await hash(page), `#/${b}`);
      await page.goBack();
      await page.waitForTimeout(300);
      assert.equal(await hash(page), `#${a}`);
      assert.equal(await h1(page), aTitle);
      assert.equal(await page.evaluate(() => window.scrollY), 0, `${a} -> ${b}`);
    });
  }
});
