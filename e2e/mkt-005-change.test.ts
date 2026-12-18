// MKT-005 스펙 변경(Q20~Q24 "현재 구현대로") E2E 테스트. AC46 · AC47 포커스, AC45 대상 게이트를 정하는 시점, AC40 · AC48 화면 흐름을 본다.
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

const GATES = '/markets?tab=Gates';
const toastText = (page: Page): Promise<string> => page.locator('#toast').innerText();
const modalCount = (page: Page): Promise<number> => page.locator('#modal-root .modal').count();
const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');

interface Snap {
  requests: Array<Record<string, unknown>>;
  audit: Array<Record<string, unknown>>;
  seq: { req: number; tx: number };
}
async function snap(page: Page): Promise<Snap> {
  return page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    return JSON.parse(JSON.stringify(m.state.data)) as Snap;
  }, M);
}
/** 데이터만 바꾼다(다시 그리지 않는다). 모달이 열린 사이의 동시 변경을 재현한다. `code`는 `d`(state.data)를 받는 함수 본문이다. */
async function change(page: Page, code: string): Promise<void> {
  await page.evaluate(
    async ([u, c]) => {
      const m = (await import(u)) as Mod;
      new Function('d', c)(m.state.data);
    },
    [M, code] as const,
  );
}
/** 데이터를 바꾸고 다시 그린다. */
async function mutate(page: Page, code: string): Promise<void> {
  await page.evaluate(
    async ([u, c]) => {
      const m = (await import(u)) as Mod;
      new Function('d', c)(m.state.data);
      m.refresh();
    },
    [M, code] as const,
  );
}
const ADD_LG02 = "d.gates.push({ id: 'LG-02', kind: 'Liquidator', name: 'DAP Liquidator Gate 02', addr: '0x2e2e…0b02', st: 'Registered' });";

test('AC46 EX27 (Q22): [Retry sync] 뒤 다시 그린 버튼이 비활성이면 그 게이트의 Gate 칸 링크에 포커스', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await page.locator('#gate-select-EG-01').click();
    await page.locator('#gate-retry-sync').click();
    assert.equal(await page.locator('#gate-retry-sync').isDisabled(), true);
    assert.equal(await activeId(page), 'gate-select-EG-01');
    assert.deepEqual(errors, []);
  });
});

test('AC46 (Q22): 키보드로 [Retry sync]를 눌러도 포커스는 gate-select-EG-01', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await page.locator('#gate-select-EG-01').click();
    await page.locator('#gate-retry-sync').focus();
    await page.keyboard.press('Enter');
    assert.equal(await toastText(page), 'TX-90421 confirmed — DAP Enter Gate 01 in sync');
    assert.equal(await activeId(page), 'gate-select-EG-01');
    assert.deepEqual(errors, []);
  });
});

test('AC47 EX28 (Q23): Add 제출 뒤 [+ Add liquidator], Remove 제출 뒤 [Remove]가 사라졌으면 [+ Add liquidator]', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await page.locator('#gate-select-LG-01').click();
    await page.locator('#gate-add-liquidator').click();
    await page.locator('#la').fill('0x3b9e…77c2');
    await page.locator('#ld').fill('letter-D.pdf');
    await page.locator('#al-submit').click();
    assert.equal(await modalCount(page), 0);
    assert.equal(await activeId(page), 'gate-add-liquidator');
    assert.deepEqual(errors, []);
  });
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await page.locator('#gate-select-LG-01').click();
    await page.locator('#liq-remove-2').click();
    await page.locator('#lr').fill('Agreement ended');
    await page.locator('#lr-submit').click();
    assert.equal(await modalCount(page), 0);
    assert.equal(await page.locator('#liq-remove-2').count(), 0);
    assert.equal(await activeId(page), 'gate-add-liquidator');
    assert.deepEqual(errors, []);
  });
});

test('AC47 AC40 (Q23, Q20): 대상 행의 gate가 바뀌어 AC40 안내로 닫히고 연 [Remove]가 남아 있으면 그 버튼으로 포커스', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await mutate(page, ADD_LG02);
    await page.locator('#gate-select-LG-01').click();
    await page.locator('#liq-remove-1').click();
    await change(page, "d.liqs[0].gate = 'LG-02';");
    await page.locator('#lr').fill('Agreement ended');
    await page.locator('#lr-submit').click();
    assert.equal(await modalCount(page), 0);
    assert.equal(await toastText(page), 'Changed by another action. Try again.');
    const d = await snap(page);
    assert.equal(d.requests.length, 1);
    assert.equal(d.seq.req, 13);
    assert.equal(d.audit.length, 0);
    assert.equal(await page.locator('#liq-remove-1').count(), 1);
    assert.equal(await activeId(page), 'liq-remove-1');
    assert.deepEqual(errors, []);
  });
});

test('AC40 EX25 (Q20): 같은 주소의 LG-02 Member 행이 남아도 연 행이 Removed가 되면 안내하고 요청을 만들지 않는다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await mutate(page, "d.liqs.push({ n: 'Liquidator A · SPV manager', addr: '0x0c3e…19d4', st: 'Member', gate: 'LG-02' });");
    await page.locator('#gate-select-LG-01').click();
    await page.locator('#liq-remove-1').click();
    await change(page, "d.liqs[0].st = 'Removed';");
    await page.locator('#lr').fill('Agreement ended');
    await page.locator('#lr-submit').click();
    assert.equal(await modalCount(page), 0);
    assert.equal(await toastText(page), 'Changed by another action. Try again.');
    const d = await snap(page);
    assert.equal(d.requests.length, 1);
    assert.equal(d.seq.req, 13);
    assert.equal(d.audit.length, 0);
    assert.deepEqual(errors, []);
  });
});

test('AC45 (Q21): 대상 게이트는 모달을 열 때 정하고, 열린 사이 행의 gate가 바뀌어도 제출 때 다시 정하지 않는다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await mutate(page, ADD_LG02 + "d.liqs.push({ n: 'Liquidator A · SPV manager', addr: '0x0c3e…19d4', st: 'Member', gate: 'LG-02' });");
    await page.locator('#gate-select-LG-01').click();
    await page.locator('#liq-remove-1').click();
    // 연 행(gate 없음 = LG-01)과 같은 주소의 LG-02 행의 gate를 서로 바꾼다
    await change(page, "d.liqs[0].gate = 'LG-02'; delete d.liqs[2].gate;");
    await page.locator('#lr').fill('Agreement ended');
    await page.locator('#lr-submit').click();
    assert.equal(await modalCount(page), 0);
    const d = await snap(page);
    assert.equal(d.requests[0]?.['target'], 'DAP Liquidator Gate 01');
    assert.deepEqual(d.requests[0]?.['payload'], { addr: '0x0c3e…19d4', gate: 'LG-01' });
    assert.deepEqual(errors, []);
  });
});

test('AC48 (Q24): Add 모달이 열린 사이 게이트가 Registered가 아니게 되어도 요청을 만들고 모달을 닫는다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await page.locator('#gate-select-LG-01').click();
    await page.locator('#gate-add-liquidator').click();
    await change(page, "d.gates.find((g) => g.id === 'LG-01').st = 'Paused';");
    await page.locator('#la').fill('0x3b9e…77c2');
    await page.locator('#ld').fill('letter-D.pdf');
    await page.locator('#al-submit').click();
    assert.equal(await modalCount(page), 0);
    assert.equal(await toastText(page), 'REQ-L-0013 created — waiting in Approvals › Lending');
    const d = await snap(page);
    assert.equal(d.requests[0]?.['type'], 'liq_add');
    assert.deepEqual(d.requests[0]?.['payload'], { n: 'Institution D · Liquidation desk', addr: '0x3b9e…77c2', gate: 'LG-01' });
    assert.equal(d.seq.req, 14);
    assert.deepEqual(errors, []);
  });
});
