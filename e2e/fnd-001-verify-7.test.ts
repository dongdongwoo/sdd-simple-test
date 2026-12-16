// FND-001 검증 담당이 보강 차수 2에서 더한 E2E 테스트.
// 스펙 변경 2회(Q52~Q55 답)로 정해진 AC133~AC136, EX52 중 개발 테스트가 보지 않은 경우를 실제 브라우저 흐름으로 본다.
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
const tablists = (page: Page): Promise<number> => page.locator('#view [role="tablist"]').count();
const tabNames = (page: Page): Promise<string[]> => page.locator('#view [data-tab]').allInnerTexts();

async function setHash(page: Page, h: string): Promise<void> {
  await page.evaluate((x) => {
    location.hash = x;
  }, h);
  await page.waitForTimeout(80);
}

async function baseLen(): Promise<number> {
  let n = 0;
  await withApp({ hash: '/dashboard' }, async ({ page }) => {
    n = await histLen(page);
  });
  return n;
}

// ---- AC133 EX52 R7 ----

test('AC133 EX52 R7: 네 상세 화면 모두 ID 없는 주소와 인코딩된 일반 글자가 든 주소를 열면 바른 주소로 바꿔 쓰고 이력은 그대로다', async () => {
  const base = await baseLen();
  const cases: Array<[string, string]> = [];
  for (const k of ['review', 'vault', 'position', 'market']) {
    cases.push([`/${k}`, `#/${k}/`], [`/${k}/A%2DB`, `#/${k}/A-B`], [`/${k}/a+b/c`, `#/${k}/a%2Bb%2Fc`]);
  }
  for (const [h, want] of cases) {
    await withApp({ hash: h }, async ({ page, errors }) => {
      assert.equal(await hash(page), want, h);
      assert.equal(await histLen(page), base, h);
      assert.deepEqual(errors, [], h);
    });
  }
});

test('AC133 EX52 R7 R24: 데이터에 있는 마켓 ID를 인코딩해 쓴 주소는 그 마켓이 열리고 주소는 원래 ID 모양이 된다', async () => {
  await withApp({ hash: '/market/%4D%4B%54%2D1209' }, async ({ page, errors }) => {
    assert.equal(await hash(page), '#/market/MKT-1209');
    assert.equal(await page.locator('#view .notfound').count(), 0);
    assert.equal(await crumb(page), 'Home / Markets / ACRED · 2026-12-09');
    assert.deepEqual(errors, []);
  });
});

test('AC133 R7: 앱이 열린 뒤 주소를 인코딩 형태만 다르게 고치면 바꿔 쓰고, 뒤로 가기는 고치기 전 화면으로 간다', async () => {
  await withApp({ hash: '/dashboard' }, async ({ page, errors }) => {
    const len = await histLen(page);
    await setHash(page, '#/market/MKT%2D1209');
    assert.equal(await hash(page), '#/market/MKT-1209');
    assert.equal(await crumb(page), 'Home / Markets / ACRED · 2026-12-09');
    // 주소 변경으로 더해진 항목 하나뿐이고 바꿔 쓰기는 항목을 더하지 않는다.
    assert.equal(await histLen(page), len + 1);
    await page.goBack();
    await page.waitForTimeout(150);
    assert.equal(await hash(page), '#/dashboard');
    assert.equal(await h1(page), 'Dashboard');
    await page.goForward();
    await page.waitForTimeout(150);
    assert.equal(await hash(page), '#/market/MKT-1209');
    assert.equal(await histLen(page), len + 1);
    assert.deepEqual(errors, []);
  });
});

test('AC133 AC134 R7 R12: 탭을 등록한 상세 화면도 ID는 바른 모양으로, 탭 값은 그대로 두고 바꿔 쓴다', async () => {
  await withApp({}, async ({ page, errors }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const T = ['One', 'Two words'];
      m.registerView('vault', { tabs: T, render: (c) => m.pageHead({ title: 'V' }) + m.tabs(T, c.tab ?? 'One') });
    }, M);
    const len = await histLen(page);
    await setHash(page, '#/vault/VLT%2D001?tab=Two%20words');
    assert.equal(await hash(page), '#/vault/VLT-001?tab=Two%20words');
    assert.equal(await histLen(page), len + 1);
    assert.equal(await page.locator('#view [aria-selected="true"]').innerText(), 'Two words');
    assert.deepEqual(errors, []);
  });
});

// ---- AC134 R12 R10 ----

test('AC134 R12 R10: 화면 정의가 없는 Borrow 빈 자리는 틀이 탭 줄을 그리고, 탭 없이 그리는 화면 정의를 등록하면 탭 줄이 없어진다', async () => {
  await withApp({ hash: '/borrow?tab=Maturity' }, async ({ page, errors }) => {
    assert.equal(await tablists(page), 1);
    assert.deepEqual(await tabNames(page), ['All', 'Maturity', 'Liquidation']);
    // 열린 화면에 화면 정의를 등록하면 다시 그려지고, render가 탭 줄을 그리지 않으므로 탭 줄이 없다.
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      m.registerView('borrow', { render: (c) => m.pageHead({ title: 'Borrow' }) + `<p id="cur-tab">${c.tab ?? ''}</p>` });
    }, M);
    assert.equal(await tablists(page), 0);
    assert.equal(await page.locator('#view [data-tab]').count(), 0);
    // tabs를 주지 않았으므로 주소의 탭 값은 5.4의 기본 목록으로 검사한다.
    assert.equal(await page.locator('#cur-tab').innerText(), 'Maturity');
    assert.equal(await hash(page), '#/borrow?tab=Maturity');
    await setHash(page, '#/borrow?tab=Gates');
    assert.equal(await hash(page), '#/borrow?tab=All');
    assert.equal(await tablists(page), 0);
    assert.deepEqual(errors, []);
  });
});

test('AC134 R12: 기본 탭이 없는 화면에 tabs를 준 화면 정의를 등록하면 탭 줄은 render가 그린 하나뿐이고 탭을 눌러도 하나다', async () => {
  await withApp({}, async ({ page, errors }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const T = ['One', 'Two'];
      m.registerView('earn', { tabs: T, render: (c) => m.pageHead({ title: 'Earn' }) + m.tabs(T, c.tab ?? 'One') });
      m.navigate('earn');
    }, M);
    assert.equal(await hash(page), '#/earn');
    assert.equal(await tablists(page), 1);
    assert.deepEqual(await tabNames(page), ['One', 'Two']);
    await page.locator('#view [data-tab="Two"]').click();
    assert.equal(await hash(page), '#/earn?tab=Two');
    assert.equal(await tablists(page), 1);
    assert.equal(await page.locator('#view [aria-selected="true"]').innerText(), 'Two');
    await setHash(page, '#/earn?tab=Markets');
    assert.equal(await hash(page), '#/earn?tab=One');
    assert.equal(await tablists(page), 1);
    assert.deepEqual(errors, []);
  });
});

// ---- AC135 R16 ----

async function mountModal(page: Page): Promise<void> {
  await page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    m.registerAction('openM', () => m.openModal('M', '<p>x</p><button type="button" class="btn" id="m-next" data-action="openR">Next</button>'));
    m.registerAction('openR', () => m.reasonModal('R', 'D', () => undefined));
    m.registerView('settings', {
      render: () => m.pageHead({ title: 'Lending Settings' }) + m.button('Open', { action: 'openM', id: 'open-m' }) + m.button('Reason', { action: 'openR', id: 'open-r' }),
    });
    m.navigate('settings');
  }, M);
}

const inert = (page: Page): Promise<boolean[]> =>
  page.evaluate(() => [document.getElementById('shell')!.inert, document.getElementById('audit-root')!.inert]);

test('AC135 R16: 모달을 닫는 모든 경로(✕, Esc, Cancel, Apply now, closeModal, navigate, 주소 변경, 역할 변경) 뒤에 inert가 없어진다', async () => {
  await withApp({}, async ({ page, errors }) => {
    await mountModal(page);
    const closers: Array<[string, string, () => Promise<void>]> = [
      ['x', '#open-m', () => page.locator('[data-modal="close"]').click()],
      ['esc', '#open-m', () => page.keyboard.press('Escape')],
      ['cancel', '#open-r', () => page.locator('[data-modal="cancel"]').click()],
      ['apply', '#open-r', () => page.locator('[data-modal="apply"]').click()],
      ['closeModal', '#open-m', () => page.evaluate(async (u) => { const m = (await import(u)) as Mod; m.closeModal(); }, M)],
      ['navigate', '#open-m', () => page.evaluate(async (u) => { const m = (await import(u)) as Mod; m.navigate('settings'); }, M)],
      ['address', '#open-m', () => setHash(page, '#/settings?x=1')],
      [
        'role',
        '#open-m',
        () =>
          page.evaluate(() => {
            const s = document.getElementById('role') as HTMLSelectElement;
            s.value = s.value === 'ops' ? 'appr' : 'ops';
            s.dispatchEvent(new Event('change', { bubbles: true }));
          }),
      ],
    ];
    for (const [name, opener, close] of closers) {
      if ((await h1(page)) !== 'Lending Settings') {
        await page.evaluate(async (u) => { const m = (await import(u)) as Mod; m.navigate('settings'); }, M);
      }
      await page.locator(opener).click();
      assert.equal(await page.locator('.modal').count(), 1, name);
      assert.deepEqual(await inert(page), [true, true], name);
      // 모달 자체는 inert가 아니고 포커스는 모달 안에 있다.
      assert.ok(await page.evaluate(() => !document.querySelector<HTMLElement>('.modal')!.closest('[inert]')), name);
      assert.ok(await page.evaluate(() => !!document.querySelector('.modal')!.contains(document.activeElement)), name);
      await close();
      assert.equal(await page.locator('.modal').count(), 0, name);
      assert.deepEqual(await inert(page), [false, false], name);
    }
    // inert가 풀린 뒤에는 메뉴를 눌러 화면을 옮길 수 있다.
    await page.locator('#nav a[data-key="dashboard"]').click();
    assert.equal(await hash(page), '#/dashboard');
    assert.deepEqual(errors, []);
  });
});

test('AC135 R16: 모달 안에서 다른 모달을 열어도 inert가 유지되고, 닫으면 풀린다. Shift+Tab으로도 틀과 패널에 포커스가 가지 않는다', async () => {
  await withApp({}, async ({ page, errors }) => {
    await mountModal(page);
    await page.locator('#audit-btn').click();
    assert.equal(await page.locator('#audit-panel').count(), 1);
    await page.locator('#open-m').click();
    await page.locator('#m-next').click();
    assert.equal(await page.locator('.modal h2').innerText(), 'R');
    assert.deepEqual(await inert(page), [true, true]);
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press('Shift+Tab');
      const where = await page.evaluate(() => {
        const a = document.activeElement;
        return [!!a && document.getElementById('shell')!.contains(a), !!a && document.getElementById('audit-root')!.contains(a)];
      });
      assert.deepEqual(where, [false, false], `Shift+Tab ${i}`);
    }
    // 패널의 Close를 눌러도 패널은 그대로다.
    const b = await page.locator('[data-audit="close"]').boundingBox();
    assert.ok(b);
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    assert.equal(await page.locator('#audit-panel').count(), 1);
    await page.locator('[data-modal="close"]').click();
    assert.equal(await page.locator('.modal').count(), 0);
    assert.deepEqual(await inert(page), [false, false]);
    // 풀린 뒤에는 패널의 Close가 동작한다.
    await page.locator('[data-audit="close"]').click();
    assert.equal(await page.locator('#audit-panel').count(), 0);
    assert.deepEqual(errors, []);
  });
});

// ---- AC136 R22 ----

test('AC136 R22: 스크립트 navigate()로 상세 화면으로 옮긴 뒤 뒤로 가면 앞 화면이 맨 위에서 시작한다', async () => {
  const paths: Array<[string, string, [string, string?]]> = [
    // EARN-001 AC1: Earn 화면 제목은 "Earn — Vaults"다(EARN-001 검증 1회차, 테스트 이의 반영).
    ['/earn', 'Earn — Vaults', ['vault', 'VLT-001']],
    // BRW-001 AC1: Borrow 화면 제목은 "Borrow — Positions"다(BRW-001 검증 1회차, 테스트 이의 반영).
    ['/borrow', 'Borrow — Positions', ['market', 'MKT-1209']],
    ['/vault/VLT-001', '', ['earn']],
  ];
  for (const [a, aTitle, [k, id]] of paths) {
    await withApp({ hash: a, height: 500 }, async ({ page, errors }) => {
      await page.evaluate(() => {
        document.getElementById('view')!.style.minHeight = '3000px';
      });
      await page.evaluate(() => window.scrollTo(0, 1500));
      assert.ok((await page.evaluate(() => window.scrollY)) > 0);
      const before = await page.locator('#view').innerText();
      await page.evaluate(
        async ([u, kk, ii]) => {
          const m = (await import(u as string)) as Mod;
          m.navigate(kk as Parameters<Mod['navigate']>[0], ii ?? undefined);
        },
        [M, k, id ?? null] as const,
      );
      assert.notEqual(await hash(page), `#${a}`);
      // B에서도 아래로 스크롤해 둔다.
      await page.evaluate(() => {
        document.getElementById('view')!.style.minHeight = '3000px';
        window.scrollTo(0, 900);
      });
      await page.goBack();
      await page.waitForTimeout(300);
      assert.equal(await hash(page), `#${a}`);
      if (aTitle) assert.equal(await h1(page), aTitle);
      else assert.equal(await page.locator('#view').innerText(), before);
      assert.equal(await page.evaluate(() => window.scrollY), 0, `${a} -> ${k}`);
      assert.deepEqual(errors, []);
    });
  }
});
