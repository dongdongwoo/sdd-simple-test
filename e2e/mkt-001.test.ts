// MKT-001 Markets › Market List E2E 테스트. 탭 전환, 필터 조작과 유지, 행 이동, 키보드, 강조 색, 폭을 실제 브라우저로 본다.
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

const hash = (page: Page): Promise<string> => page.evaluate(() => location.hash);
const histLen = (page: Page): Promise<number> => page.evaluate(() => history.length);
const h2 = (page: Page): Promise<string> => page.locator('#view .results h2').innerText();
const rowIds = (page: Page): Promise<string[]> => page.locator('#view tbody tr.click').evaluateAll((rs) => rs.map((r) => (r as HTMLElement).dataset['value'] ?? ''));
const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');
const selectedTab = (page: Page): Promise<string> => page.locator('#view [data-tab][aria-selected="true"]').innerText();
const EX1 = ['MKT-1031', 'MKT-T1231', 'MKT-1120', 'MKT-1209', 'MKT-0309A', 'MKT-0309B'];

async function mark(page: Page, sel: string): Promise<void> {
  await page.locator(sel).evaluate((e) => {
    (e as HTMLElement).dataset['old'] = '1';
  });
}
const marked = (page: Page, sel: string): Promise<boolean> => page.locator(sel).evaluate((e) => (e as HTMLElement).dataset['old'] === '1');

async function setHash(page: Page, h: string): Promise<void> {
  await page.evaluate((x) => {
    location.hash = x;
  }, h);
  await page.waitForTimeout(50);
}

async function filtersAreDefault(page: Page): Promise<void> {
  assert.equal(await page.locator('#mq').inputValue(), '');
  for (const id of ['mc', 'ms', 'me', 'mb']) assert.equal(await page.locator(`#${id}`).inputValue(), 'All', id);
  assert.deepEqual(await rowIds(page), EX1);
  assert.equal(await h2(page), 'Markets · 6');
}

async function changeFilters(page: Page): Promise<void> {
  await page.locator('#mc').selectOption('ACRED');
  await page.locator('#ms').selectOption('Active');
  await page.locator('#mq').fill('0x');
  assert.equal(await h2(page), 'Markets · 3');
}

test('AC1 AC20 EX1: 머리, 탭, 처음 필터와 목록', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    assert.equal(await page.locator('#view h1').innerText(), 'Markets');
    assert.deepEqual(await page.locator('#view .page-head .acts button').allInnerTexts(), ['+ Register market']);
    assert.deepEqual(await page.locator('#view [data-tab]').allInnerTexts(), ['Markets', 'Gates']);
    assert.equal(await selectedTab(page), 'Markets');
    assert.equal(await page.locator('#mq').getAttribute('placeholder'), '0x…');
    await filtersAreDefault(page);
    assert.deepEqual(errors, []);
  });
});

test('AC2: [+ Register market]을 누르면 Register market 모달이 열리고(MKT-003 Q21) 주소, 토스트는 바뀌지 않는다', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    const btn = page.locator('#mkt-register');
    assert.equal(await btn.isDisabled(), false);
    const len = await histLen(page);
    await btn.click();
    assert.equal(await page.locator('#modal-root #modal-title').innerText(), 'Register market');
    await page.keyboard.press('Escape');
    await btn.focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
    assert.equal(await hash(page), '#/markets');
    assert.equal(await histLen(page), len);
    assert.equal(await page.locator('#modal-root #modal-title').innerText(), 'Register market');
    assert.equal(await page.locator('#toast').count(), 0);
    assert.deepEqual(errors, []);
  });
});

test('AC3 AC4 AC21 AC44(1): 탭 전환. Gates는 Gates 탭 내용(MKT-004), 필터는 탭을 오가도 유지, 이력은 바꿔 쓴다', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    await changeFilters(page);
    const len = await histLen(page);
    await page.locator('#view [data-tab="Gates"]').click();
    assert.equal(await selectedTab(page), 'Gates');
    assert.equal(await hash(page), '#/markets?tab=Gates');
    assert.equal(await histLen(page), len);
    assert.equal(await page.locator('#view h1').innerText(), 'Markets');
    assert.equal(await page.locator('#mkt-register').count(), 1);
    assert.equal(await page.locator('#view .mkt-card').count(), 0);
    assert.equal(await page.locator('#mq').count(), 0);
    assert.equal(await page.locator('#view .gate-card').count(), 1);
    await page.locator('#view [data-tab="Markets"]').click();
    assert.equal(await selectedTab(page), 'Markets');
    assert.equal(await hash(page), '#/markets?tab=Markets');
    assert.equal(await histLen(page), len);
    assert.equal(await page.locator('#mq').inputValue(), '0x');
    assert.equal(await page.locator('#mc').inputValue(), 'ACRED');
    assert.equal(await page.locator('#ms').inputValue(), 'Active');
    assert.deepEqual(await rowIds(page), ['MKT-1120', 'MKT-1209', 'MKT-0309A']);
    assert.deepEqual(errors, []);
  });
});

test('AC12: 입력할 때마다 결과만 다시 그리고 입력 칸 요소 · 포커스 · 커서가 유지된다', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    await mark(page, '#mq');
    await page.locator('#mq').focus();
    await page.keyboard.type('0x7');
    assert.equal(await h2(page), 'Markets · 1');
    assert.deepEqual(await rowIds(page), ['MKT-0309B']);
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.type('Z');
    assert.equal(await h2(page), 'Markets · 0');
    assert.equal(await page.locator('#mq').evaluate((e) => (e as HTMLInputElement).selectionStart), 3);
    await page.keyboard.press('Backspace');
    assert.equal(await h2(page), 'Markets · 1');
    assert.equal(await marked(page, '#mq'), true);
    assert.equal(await activeId(page), 'mq');
    assert.deepEqual(errors, []);
  });
});

test('AC45: 선택 상자를 키보드로 바꾸면 결과만 다시 그리고 선택 상자 요소와 포커스가 남는다', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    for (const [id, want] of [['mc', 'ACRED'], ['ms', 'Pending'], ['me', 'On'], ['mb', 'On']] as const) {
      await mark(page, `#${id}`);
      await page.locator(`#${id}`).focus();
      await page.keyboard.press('ArrowDown');
      await page.waitForTimeout(30);
      assert.equal(await page.locator(`#${id}`).inputValue(), want, id);
      assert.equal(await marked(page, `#${id}`), true, id);
      assert.equal(await activeId(page), id);
      await page.locator(`#${id}`).selectOption('All');
    }
    await page.locator('#mb').selectOption('On');
    assert.deepEqual(await rowIds(page), ['MKT-0309B']);
    assert.deepEqual(errors, []);
  });
});

test('AC46: IME 조합 중에는 거르지 않고 compositionend 뒤에 거른다', async () => {
  await withApp({ hash: '/markets' }, async ({ page }) => {
    await page.evaluate(() => {
      const q = document.getElementById('mq') as HTMLInputElement;
      q.focus();
      q.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
      q.value = '0x7';
      q.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }));
    });
    assert.equal(await h2(page), 'Markets · 6');
    await page.evaluate(() => {
      document.getElementById('mq')?.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '0x7' }));
    });
    assert.equal(await h2(page), 'Markets · 1');
  });
});

test('AC42: 메뉴 이동, 같은 메뉴, Market Detail 뒤로 가기, 새로 고침 뒤 필터가 처음 값', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    // (1) 다른 메뉴 → Markets 메뉴
    await changeFilters(page);
    await page.locator('#nav a[data-key="earn"]').click();
    await page.locator('#nav a[data-key="markets"]').click();
    await filtersAreDefault(page);
    // (2) 같은 메뉴 다시
    await changeFilters(page);
    await page.locator('#nav a[data-key="markets"]').click();
    await filtersAreDefault(page);
    // (3) 행 → Market Detail → 뒤로 가기
    await changeFilters(page);
    await page.locator('#view tr[data-value="MKT-1209"] td').nth(2).click();
    await page.waitForFunction(() => location.hash === '#/market/MKT-1209');
    await page.goBack();
    await page.waitForFunction(() => location.hash === '#/markets');
    await filtersAreDefault(page);
    // (4) 새로 고침
    await changeFilters(page);
    await page.reload();
    await page.waitForSelector('#mq');
    await filtersAreDefault(page);
    assert.deepEqual(errors, []);
  });
});

test('AC43: Gates 탭 → 다른 메뉴 → Markets 메뉴는 Markets 탭, 뒤로 가기로 Gates 탭 이력에 가면 Gates 탭', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    await page.locator('#view [data-tab="Gates"]').click();
    await page.locator('#nav a[data-key="earn"]').click();
    await page.locator('#nav a[data-key="markets"]').click();
    assert.equal(await hash(page), '#/markets');
    assert.equal(await selectedTab(page), 'Markets');
    await page.goBack();
    await page.waitForFunction(() => location.hash === '#/earn');
    await page.goBack();
    await page.waitForFunction(() => location.hash === '#/markets?tab=Gates');
    assert.equal(await selectedTab(page), 'Gates');
    assert.deepEqual(errors, []);
  });
});

test('AC44(2): 없는 탭 값(대소문자만 다른 gates 포함)은 Markets 탭을 열고 주소를 고친다. 이력은 그대로', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    for (const bad of ['gates', 'Nope']) {
      const len = await histLen(page);
      await page.evaluate((b) => {
        history.replaceState(null, '', `#/markets?tab=${b}`);
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      }, bad);
      await page.waitForTimeout(50);
      assert.equal(await selectedTab(page), 'Markets', bad);
      assert.equal(await hash(page), '#/markets?tab=Markets', bad);
      assert.equal(await histLen(page), len, bad);
    }
    assert.deepEqual(errors, []);
  });
});

test('AC37 AC36: 행을 누르면 Market Detail 주소로 이동, 토글 칸이나 스위치를 누르면 이동하지 않는다', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    const row = page.locator('#view tr[data-value="MKT-0309B"]');
    await row.locator('td').nth(7).click();
    await row.locator('td').nth(8).click();
    await row.locator('td').nth(7).locator('button').click({ force: true });
    await page.locator('#view tr[data-value="MKT-1031"] td').nth(7).click();
    await page.waitForTimeout(100);
    assert.equal(await hash(page), '#/markets');
    assert.equal(await row.locator('td').nth(7).locator('button').getAttribute('aria-checked'), 'true');
    assert.equal(await row.locator('td').nth(7).locator('button').isDisabled(), true);
    await row.locator('td').nth(4).click();
    await page.waitForFunction(() => location.hash === '#/market/MKT-0309B');
    assert.equal(await page.locator('#view p.empty').innerText(), 'Not built yet.');
    assert.deepEqual(errors, []);
  });
});

test('AC38 AC47 EX20: Pending 행은 눌러도 화면이 바뀌지 않고 이름은 링크가 아니다', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    await page.evaluate(async () => {
      const app = (await import('/dist/app.js' as string)) as typeof import('../web/app.ts');
      app.state.data.requests.push({ ...app.state.data.requests[0]!, id: 'REQ-T', type: 'mkt_register', target: 'MKT-0909', payload: { id: 'MKT-0909' } as never, status: 'In Review' });
      app.refresh();
    });
    assert.equal(await h2(page), 'Markets · 7');
    const row = page.locator('#view tbody tr').nth(6);
    assert.equal(await row.locator('td').nth(0).innerText(), 'ACRED · 2027-09-09\n0x9a0b…cc12');
    assert.equal(await row.locator('a').count(), 0);
    await row.locator('td').nth(0).click();
    await row.locator('td').nth(4).click();
    await page.waitForTimeout(100);
    assert.equal(await hash(page), '#/markets');
    assert.equal(await row.locator('td').nth(7).innerText(), '— Pending');
    assert.deepEqual(errors, []);
  });
});

test('AC41 AC47: Tab으로 이름 링크에 가서 Enter로 이동. 행과 비활성 스위치는 Tab 포커스를 받지 않는다', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    await page.locator('#mb').focus();
    const seen: string[] = [];
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press('Tab');
      seen.push(await page.evaluate(() => {
        const a = document.activeElement as HTMLElement | null;
        return a ? `${a.tagName}:${a.getAttribute('href') ?? a.id}` : '';
      }));
    }
    assert.deepEqual(seen, EX1.map((id) => `A:#/market/${id}`));
    await page.locator('a[href="#/market/MKT-1120"]').focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => location.hash === '#/market/MKT-1120');
    assert.deepEqual(errors, []);
  });
});

test('AC48: 이름 링크를 누르면 이동은 한 번, 이력은 하나만 더해진다', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    const len = await histLen(page);
    await page.locator('a[href="#/market/MKT-1209"]').click();
    await page.waitForFunction(() => location.hash === '#/market/MKT-1209');
    await page.waitForTimeout(50);
    assert.equal(await histLen(page), len + 1);
    await page.goBack();
    await page.waitForFunction(() => location.hash === '#/markets');
    assert.equal(await page.locator('#view h1').innerText(), 'Markets');
    assert.deepEqual(errors, []);
  });
});

test('AC49: 수정 키와 함께 또는 가운데 버튼으로 이름 링크를 누르면 현재 탭의 주소와 이력이 그대로', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    page.context().on('page', (p) => {
      void p.close();
    });
    const link = page.locator('a[href="#/market/MKT-1209"]');
    const len = await histLen(page);
    const mods: ReadonlyArray<ReadonlyArray<'Control' | 'Meta' | 'Shift'>> = [['Control'], ...(process.platform === 'darwin' ? [['Meta'] as const] : []), ['Shift']];
    for (const modifiers of mods) {
      await link.click({ modifiers: [...modifiers] });
      await page.waitForTimeout(100);
      assert.equal(await hash(page), '#/markets', modifiers.join());
      assert.equal(await histLen(page), len, modifiers.join());
    }
    await link.click({ button: 'middle' });
    await page.waitForTimeout(100);
    assert.equal(await hash(page), '#/markets');
    assert.equal(await histLen(page), len);
    assert.deepEqual(errors, []);
  });
});

test('AC33 AC39: 강조 행의 모든 칸 배경이 --warn-bg(라이트 · 다크)', async () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    await withApp({ hash: '/markets', colorScheme }, async ({ page, errors }) => {
      const want = await page.evaluate(() => {
        const probe = document.createElement('div');
        probe.style.background = 'var(--warn-bg)';
        document.body.appendChild(probe);
        const c = getComputedStyle(probe).backgroundColor;
        probe.remove();
        return c;
      });
      const warned = await page.locator('#view tbody tr.hl-warn').evaluateAll((rs) => rs.map((r) => (r as HTMLElement).dataset['value'] ?? ''));
      assert.deepEqual(warned, ['MKT-T1231', 'MKT-0309B']);
      await page.mouse.move(0, 0);
      const bgs = await page.locator('#view tr[data-value="MKT-T1231"] td').evaluateAll((tds) => tds.map((td) => getComputedStyle(td).backgroundColor));
      assert.equal(bgs.length, 10);
      for (const bg of bgs) assert.equal(bg, want, colorScheme);
      const plain = await page.locator('#view tr[data-value="MKT-1120"] td').first().evaluate((td) => getComputedStyle(td).backgroundColor);
      assert.notEqual(plain, want);
      assert.deepEqual(errors, []);
    });
  }
});

test('B11: 폭 400px에서 문서 전체에 가로 스크롤이 없다', async () => {
  await withApp({ hash: '/markets', width: 400 }, async ({ page, errors }) => {
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert.ok(over <= 0, String(over));
    assert.deepEqual(errors, []);
  });
});
