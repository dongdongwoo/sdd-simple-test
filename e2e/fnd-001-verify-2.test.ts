// FND-001 검증 2회차에 더한 E2E 테스트. 재작업 1회차가 고친 모달 포커스 복귀(R16, AC72)와
// 그 수정(web/app.ts closeModalInternal, findAgain)이 바꾼 동작을 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App } from './helpers.ts';

type Mod = typeof import('../web/app.ts');
const M = '/dist/app.js';

async function withApp(fn: (app: App) => Promise<void>): Promise<void> {
  const app = await openApp({});
  const shim = 'globalThis.__name = globalThis.__name || ((f) => f);';
  await app.page.addInitScript(shim);
  await app.page.evaluate(shim);
  try {
    await fn(app);
  } finally {
    await app.close();
  }
}

/** settings 자리에 html을 그리고 openR 동작으로 사유 입력 모달을 연다. onApply는 아무것도 하지 않는다. */
async function mount(page: Page, html: string): Promise<void> {
  await page.evaluate(
    async ([u, body]) => {
      const m = (await import(u as string)) as Mod;
      m.registerAction('openR', () => m.reasonModal('Exposed OFF', 'Hidden right away', () => undefined));
      m.registerView('settings', { render: () => m.pageHead({ title: 'S' }) + (body as string) });
      m.navigate('settings');
    },
    [M, html],
  );
}

/** 지금 포커스가 있는 요소의 data-mark 값. 없으면 ''. */
const activeMark = (page: Page): Promise<string> =>
  page.evaluate(() => (document.activeElement instanceof HTMLElement ? (document.activeElement.dataset['mark'] ?? '') : ''));

/** 연 버튼을 눌러 모달을 열고, 사유 코드를 바꿔 본문을 다시 그린 뒤(구현 결정 15), how로 닫는다. */
async function openChangeClose(page: Page, opener: string, how: string): Promise<void> {
  await page.locator(opener).click();
  assert.equal(await page.locator('.modal').count(), 1, how);
  await page.keyboard.press('ArrowDown');
  if (how === 'X') await page.locator('[data-modal="close"]').click();
  else if (how === 'Escape') await page.keyboard.press('Escape');
  else if (how === 'Cancel') await page.locator('[data-modal="cancel"]').click();
  else await page.locator('[data-modal="apply"]').click();
  assert.equal(await page.locator('.modal').count(), 0, how);
}

const HOWS = ['X', 'Escape', 'Cancel', 'Apply now'];

test('AC72 R16: id가 다른 두 버튼이 같은 동작(data-action)을 쓸 때, 다시 그린 뒤 닫으면 실제로 연 버튼으로 포커스가 돌아온다', async () => {
  await withApp(async ({ page, errors }) => {
    await mount(
      page,
      '<button type="button" class="btn" id="open-a" data-mark="a" data-action="openR">Open A</button>' +
        '<button type="button" class="btn" id="open-b" data-mark="b" data-action="openR">Open B</button>',
    );
    for (const how of HOWS) {
      await openChangeClose(page, '#open-b', how);
      assert.equal(await activeMark(page), 'b', how);
      await openChangeClose(page, '#open-a', how);
      assert.equal(await activeMark(page), 'a', how);
    }
    assert.deepEqual(errors, []);
  });
});

test('AC72 R16: 같은 행의 다른 동작 버튼(같은 data-value)이 있어도, 다시 그린 뒤 닫으면 모달을 연 버튼으로 포커스가 돌아온다', async () => {
  await withApp(async ({ page, errors }) => {
    await mount(
      page,
      '<table><tbody><tr><td>row 1</td><td>' +
        '<button type="button" class="btn" data-mark="edit" data-action="noop" data-value="r1">Edit</button>' +
        '<button type="button" class="btn" data-mark="open" data-action="openR" data-value="r1">Exposed OFF</button>' +
        '</td></tr></tbody></table>',
    );
    for (const how of HOWS) {
      await openChangeClose(page, '[data-mark="open"]', how);
      assert.equal(await activeMark(page), 'open', how);
    }
    assert.deepEqual(errors, []);
  });
});

test('AC72 R16: 연 버튼과 같은 동작·값을 가진 버튼 아닌 요소(표 행)가 있어도, 다시 그린 뒤 닫으면 모달을 연 버튼으로 포커스가 돌아온다', async () => {
  await withApp(async ({ page, errors }) => {
    await mount(
      page,
      '<table><tbody><tr data-mark="row" data-action="openR" data-value="r1"><td>row 1</td><td>' +
        '<button type="button" class="btn" data-mark="open" data-action="openR" data-value="r1">Exposed OFF</button>' +
        '</td></tr></tbody></table>',
    );
    for (const how of HOWS) {
      await openChangeClose(page, 'button[data-mark="open"]', how);
      assert.equal(await activeMark(page), 'open', how);
    }
    assert.deepEqual(errors, []);
  });
});

test('B12 R16 R18: 처리 함수가 연 버튼을 화면에서 없애도(Apply now 뒤 다시 그리기) 모달이 닫히고 콘솔 오류가 없다', async () => {
  await withApp(async ({ page, errors }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      let done: string[] = [];
      const w = window as unknown as { __done: string[] };
      w.__done = done;
      m.registerAction('openGone', (v) =>
        m.reasonModal('Exposed OFF', 'Hidden right away', () => {
          done = [...done, String(v)];
          w.__done = done;
          m.refresh();
        }),
      );
      m.registerView('settings', {
        render: () =>
          m.pageHead({ title: 'S' }) +
          (done.includes('x1') ? '' : '<button type="button" class="btn" id="gone-id" data-action="openGone" data-value="x1">With id</button>') +
          (done.includes('x2') ? '' : '<button type="button" class="btn" data-mark="gone" data-action="openGone" data-value="x2">No id</button>'),
      });
      m.navigate('settings');
    }, M);
    await page.locator('#gone-id').click();
    await page.locator('[data-modal="apply"]').click();
    assert.equal(await page.locator('.modal').count(), 0);
    assert.equal(await page.locator('#gone-id').count(), 0);
    await page.locator('[data-mark="gone"]').click();
    await page.locator('[data-modal="apply"]').click();
    assert.equal(await page.locator('.modal').count(), 0);
    assert.equal(await page.locator('[data-mark="gone"]').count(), 0);
    assert.deepEqual(await page.evaluate(() => (window as unknown as { __done: string[] }).__done), ['x1', 'x2']);
    assert.deepEqual(errors, []);
  });
});

test('B12 R16: 버튼을 누르지 않고 코드로 연 모달(openModal, reasonModal)을 ✕, Esc, Cancel로 닫아도 콘솔 오류가 없다', async () => {
  await withApp(async ({ page, errors }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      m.registerView('settings', { render: () => m.pageHead({ title: 'S' }) });
      m.navigate('settings');
    }, M);
    const openByCode = (kind: string): Promise<void> =>
      page.evaluate(
        async ([u, k]) => {
          const m = (await import(u as string)) as Mod;
          (document.activeElement as HTMLElement | null)?.blur();
          if (k === 'plain') m.openModal('Info', '<p>Body</p>');
          else m.reasonModal('Exposed OFF', 'Hidden right away', () => undefined);
        },
        [M, kind],
      );
    for (const [kind, how] of [
      ['plain', 'X'],
      ['plain', 'Escape'],
      ['reason', 'Cancel'],
      ['reason', 'Escape'],
      ['reason', 'Apply now'],
    ] as const) {
      await openByCode(kind);
      assert.equal(await page.locator('.modal').count(), 1, `${kind} ${how}`);
      if (how === 'X') await page.locator('[data-modal="close"]').click();
      else if (how === 'Escape') await page.keyboard.press('Escape');
      else if (how === 'Cancel') await page.locator('[data-modal="cancel"]').click();
      else await page.locator('[data-modal="apply"]').click();
      assert.equal(await page.locator('.modal').count(), 0, `${kind} ${how}`);
    }
    assert.deepEqual(errors, []);
  });
});

test('결함 2 AC72 R16: id와 data-value가 없는 같은 동작 버튼이 둘일 때, 다시 그린 뒤 닫으면 실제로 연 버튼으로 포커스가 돌아온다', async () => {
  await withApp(async ({ page, errors }) => {
    await mount(
      page,
      '<button type="button" class="btn" data-mark="top" data-action="openR">Exposed OFF</button>' +
        '<p>Body</p>' +
        '<button type="button" class="btn" data-mark="bottom" data-action="openR">Exposed OFF</button>',
    );
    const got: Record<string, string> = {};
    for (const how of HOWS) {
      await openChangeClose(page, '[data-mark="top"]', how);
      got[`top ${how}`] = await activeMark(page);
      await openChangeClose(page, '[data-mark="bottom"]', how);
      got[`bottom ${how}`] = await activeMark(page);
    }
    const want: Record<string, string> = {};
    for (const how of HOWS) {
      want[`top ${how}`] = 'top';
      want[`bottom ${how}`] = 'bottom';
    }
    assert.deepEqual(got, want);
    assert.deepEqual(errors, []);
  });
});
