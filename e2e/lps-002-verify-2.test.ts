// LPS-002 검증 담당 추가 E2E 테스트(보강 차수 1). 버튼 줄을 다시 그린 뒤의 포커스(R15 · AC46~AC48, Q16 답)를
// 개발 담당 테스트가 보지 않은 경로(입력으로 버튼이 비활성이 됨, 마우스로 누른 제출이 막힘, 포커스가 표시 이름 칸)로 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App } from './helpers.ts';

type Mod = typeof import('../web/app.ts');
const M = '/dist/app.js';

async function withApp(fn: (app: App) => Promise<void>): Promise<void> {
  const app = await openApp({ hash: '/lps' });
  const shim = 'globalThis.__name = globalThis.__name || ((f) => f);';
  await app.page.addInitScript(shim);
  await app.page.evaluate(shim);
  try {
    await fn(app);
  } finally {
    await app.close();
  }
}

async function snap(page: Page): Promise<unknown> {
  return page.evaluate(async (u) => {
    const d = ((await import(u)) as Mod).state.data;
    return JSON.parse(JSON.stringify({ requests: d.requests, audit: d.audit, seq: d.seq })) as unknown;
  }, M);
}
const modalCount = (page: Page): Promise<number> => page.locator('#modal-root .modal').count();
const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');
const whyTexts = (page: Page): Promise<string[]> => page.locator('#modal-root .mf .why').allInnerTexts();
async function open(page: Page): Promise<void> {
  await page.locator('#lps-register').click();
  await page.waitForSelector('#modal-root .modal');
}

test('verify R15 AC48 6장 버튼 줄 다시 그림: 포커스가 활성 [Submit for approval]에 있을 때 입력으로 버튼이 비활성이 되면 포커스는 표시 이름 칸', async () => {
  await withApp(async ({ page, errors }) => {
    const before = await snap(page);
    await open(page);
    await page.locator('#rl-submit').focus();
    assert.equal(await activeId(page), 'rl-submit');
    await page.evaluate(() => {
      const box = document.getElementById('rl-show') as HTMLInputElement;
      box.value = '';
      box.dispatchEvent(new Event('input', { bubbles: true }));
    });
    assert.equal(await page.locator('#rl-submit').isDisabled(), true);
    assert.deepEqual(await whyTexts(page), ['Display name required']);
    assert.equal(await activeId(page), 'rl-show');
    assert.equal(await modalCount(page), 1);
    assert.deepEqual(await snap(page), before);
    assert.deepEqual(errors, []);
  });
});

test('verify R15: 포커스가 버튼 줄 밖(표시 이름 칸)이면 입력으로 버튼이 비활성 · 활성으로 바뀌어도 포커스는 표시 이름 칸에 남는다', async () => {
  await withApp(async ({ page, errors }) => {
    await open(page);
    await page.locator('#rl-show').focus();
    await page.keyboard.press('Control+A');
    await page.keyboard.press('Backspace');
    assert.equal(await page.locator('#rl-submit').isDisabled(), true);
    assert.equal(await activeId(page), 'rl-show');
    await page.keyboard.type('Inst D Capital');
    assert.equal(await page.locator('#rl-submit').isDisabled(), false);
    assert.equal(await activeId(page), 'rl-show');
    assert.equal(await page.locator('#rl-show').inputValue(), 'Inst D Capital');
    assert.deepEqual(errors, []);
  });
});

test('verify R15 AC31 AC48: 마우스로 누른 제출이 누르는 순간 판정에 막히면 모달 유지, disabled, 사유 글자, 포커스는 표시 이름 칸, 데이터 그대로', async () => {
  await withApp(async ({ page, errors }) => {
    const before = await snap(page);
    await open(page);
    await page.evaluate(() => {
      (document.getElementById('rl-show') as HTMLInputElement).value = ' \t ';
    });
    assert.equal(await page.locator('#rl-submit').isDisabled(), false, '아직 다시 그리지 않아 활성');
    await page.locator('#rl-submit').click();
    assert.equal(await modalCount(page), 1);
    assert.equal(await page.locator('#rl-submit').getAttribute('disabled'), '');
    assert.deepEqual(await whyTexts(page), ['Display name required']);
    assert.equal(await activeId(page), 'rl-show');
    assert.deepEqual(await snap(page), before);
    // 막힌 뒤 값을 고치면 다시 활성이고 제출된다(모달을 다시 열 필요 없음).
    await page.keyboard.type('Inst D Capital');
    assert.equal(await page.locator('#rl-submit').isDisabled(), false);
    await page.locator('#rl-submit').click();
    assert.equal(await modalCount(page), 0);
    const after = (await snap(page)) as { requests: Array<{ id: string; payload: Record<string, string> }> };
    assert.equal(after.requests[0]?.id, 'REQ-L-0013');
    assert.equal(after.requests[0]?.payload['show'], 'Inst D Capital');
    assert.deepEqual(errors, []);
  });
});

test('verify R15 AC46: 포커스가 Institution 선택 상자에 있을 때 키보드로 F(비활성) → D(활성)로 돌아와도 포커스는 선택 상자에 남는다', async () => {
  await withApp(async ({ page, errors }) => {
    await open(page);
    await page.locator('#rl-inst').focus();
    await page.keyboard.press('End');
    assert.equal(await page.locator('#rl-inst').inputValue(), 'INV-L006 · Institution F');
    assert.deepEqual(await whyTexts(page), ['KYB not completed']);
    assert.equal(await activeId(page), 'rl-inst');
    await page.keyboard.press('Home');
    assert.equal(await page.locator('#rl-inst').inputValue(), 'INV-L004 · Institution D');
    assert.equal(await page.locator('#rl-submit').isDisabled(), false);
    assert.equal(await activeId(page), 'rl-inst');
    assert.deepEqual(errors, []);
  });
});
