// EARN-002 스펙 변경(Q24, Q25) E2E 테스트. AC47(모달을 열기 전 잠김·없어짐), AC48(돌릴 곳이 없으면 포커스를 옮기지 않음)을 실제 브라우저로 본다.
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

const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');
const activeHref = (page: Page): Promise<string | null> => page.evaluate(() => document.activeElement?.getAttribute('href') ?? null);
const activeIsBody = (page: Page): Promise<boolean> => page.evaluate(() => document.activeElement === document.body);
const toastText = (page: Page): Promise<string | null> => page.evaluate(() => document.getElementById('toast')?.textContent ?? null);
const modalOpen = (page: Page): Promise<boolean> => page.evaluate(() => document.querySelector('#modal-root .modal') !== null);

const snap = (page: Page): Promise<unknown> =>
  page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    const d = m.state.data;
    return JSON.parse(JSON.stringify({ vaults: d.vaults, requests: d.requests, seq: d.seq.req, audit: d.audit, events: d.vaultEvents })) as unknown;
  }, M);

/** 데이터를 직접 바꾼다(다시 그리지 않음). */
async function mutate(page: Page, code: string): Promise<void> {
  await page.evaluate(
    async ([u, c]) => {
      const m = (await import(u as string)) as Mod;
      new Function('d', c as string)(m.state.data);
    },
    [M, code],
  );
}

/** 볼트를 대상으로 하는 In Review 요청을 더한다(다시 그리지 않음). */
const LOCK = (id: string): string => `d.requests.unshift({ ...d.requests[0], id: 'REQ-X', target: '${id}', status: 'In Review' });`;
const REMOVE = (id: string): string => `d.vaults.splice(d.vaults.findIndex((v) => v.id === '${id}'), 1);`;

test('AC47 (Q24) (a) 목록: 그린 뒤 잠긴 볼트의 스위치를 누르면 모달·토스트 없이 다시 그리고 포커스는 같은 행 볼트 id 링크', async () => {
  for (const sw of ['vdep', 'vexp']) {
    await withApp({ hash: '/earn' }, async ({ page, errors }) => {
      await mutate(page, LOCK('VLT-001'));
      const before = await snap(page);
      await page.locator(`#${sw}-VLT-001`).click();
      assert.equal(await modalOpen(page), false);
      assert.equal(await toastText(page), null);
      assert.deepEqual(await snap(page), before);
      // 다시 그려 스위치가 disabled이고 Pending이 보인다
      assert.equal(await page.locator(`#${sw}-VLT-001`).isDisabled(), true);
      assert.match(await page.locator('#view tr[data-value="VLT-001"]').innerText(), /Pending/);
      assert.equal(await activeHref(page), '#/vault/VLT-001');
      assert.deepEqual(errors, []);
    });
  }
});

test('AC47 (Q24) (b) 목록: 그린 뒤 없어진 볼트의 스위치를 누르면 모달·토스트 없이 다시 그려 그 행이 사라진다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await mutate(page, REMOVE('VLT-002'));
    const before = await snap(page);
    await page.locator('#vexp-VLT-002').click();
    assert.equal(await modalOpen(page), false);
    assert.equal(await toastText(page), null);
    assert.deepEqual(await snap(page), before);
    assert.equal(await page.locator('#view tr[data-value="VLT-002"]').count(), 0);
    assert.equal(await page.locator('#vexp-VLT-002').count(), 0);
    assert.deepEqual(errors, []);
  });
});

test('AC47 (Q24) (a) 상세: 그린 뒤 잠긴 볼트의 버튼을 누르면 모달·토스트 없이 다시 그리고 포커스는 Export CSV', async () => {
  for (const btn of ['vault-newdep', 'vault-exposed']) {
    await withApp({ hash: '/vault/VLT-001' }, async ({ page, errors }) => {
      await mutate(page, LOCK('VLT-001'));
      const before = await snap(page);
      await page.locator(`#${btn}`).click();
      assert.equal(await modalOpen(page), false);
      assert.equal(await toastText(page), null);
      assert.deepEqual(await snap(page), before);
      assert.equal(await page.locator(`#${btn}`).isDisabled(), true);
      assert.equal(await activeId(page), 'vault-csv');
      assert.deepEqual(errors, []);
    });
  }
});

test('AC47 (Q24) (b) 상세: 그린 뒤 없어진 볼트의 버튼을 누르면 모달·토스트 없이 not found로 다시 그린다', async () => {
  await withApp({ hash: '/vault/VLT-001' }, async ({ page, errors }) => {
    await mutate(page, REMOVE('VLT-001'));
    const before = await snap(page);
    await page.locator('#vault-newdep').click();
    assert.equal(await modalOpen(page), false);
    assert.equal(await toastText(page), null);
    assert.deepEqual(await snap(page), before);
    assert.equal(await page.locator('#vault-newdep').count(), 0);
    assert.match((await page.locator('#view').innerText()).toLowerCase(), /not found/);
    assert.deepEqual(errors, []);
  });
});

test('AC48 (Q25) R13: 필터 때문에 끄기 반영 뒤 그 행이 빠지면 포커스를 옮기지 않는다(document.body)', async () => {
  for (const setup of ['status', 'exposed'] as const) {
    await withApp({ hash: '/earn' }, async ({ page, errors }) => {
      if (setup === 'status') await page.locator('#est-active').check();
      else await page.locator('#eex').selectOption('On');
      const sw = setup === 'status' ? 'vdep' : 'vexp';
      await page.locator(`#${sw}-VLT-001`).click();
      await page.locator('.modal [data-modal="apply"]').click();
      assert.equal(await modalOpen(page), false);
      assert.equal(await page.locator('#view tr[data-value="VLT-001"]').count(), 0);
      assert.equal(await activeIsBody(page), true);
      assert.deepEqual(errors, []);
    });
  }
});
