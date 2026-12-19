// LST-003 검증 담당 E2E 테스트(보강 차수 1). 스펙 변경(Q20~Q24)으로 더해진 AC50 · AC51 · AC53과 EX40 · EX41을
// 키보드 조작과 실제 글자 조합(IME, Chrome DevTools 프로토콜)으로 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App } from './helpers.ts';

type Mod = typeof import('../web/app.ts');
const M = '/dist/app.js';

async function withApp(fn: (app: App) => Promise<void>): Promise<void> {
  const app = await openApp({ hash: '/settings' });
  const shim = 'globalThis.__name = globalThis.__name || ((f) => f);';
  await app.page.addInitScript(shim);
  await app.page.evaluate(shim);
  try {
    await fn(app);
  } finally {
    await app.close();
  }
}

interface Snap {
  requests: Array<{ id: string; summary: string; payload: Record<string, unknown> }>;
  audit: unknown[];
  seq: { req: number };
}
async function snap(page: Page): Promise<Snap> {
  return page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    const d = m.state.data;
    return JSON.parse(JSON.stringify({ requests: d.requests, audit: d.audit, seq: d.seq })) as Snap;
  }, M);
}
const unchanged = { requests: 1, seq: 13, audit: 0 };
async function counts(page: Page): Promise<typeof unchanged> {
  const s = await snap(page);
  return { requests: s.requests.length, seq: s.seq.req, audit: s.audit.length };
}
const modalCount = (page: Page): Promise<number> => page.locator('#modal-root .modal').count();
const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');
const toastText = (page: Page): Promise<string> => page.evaluate(() => document.getElementById('toast')?.textContent ?? '');
const issuerReq = (page: Page): Promise<number> => page.locator('label[for="ci"] .req').count();
const whyCount = (page: Page): Promise<number> => page.locator('#ca-issuer .why').count();

/** Issuer 칸 상태: [Issuer type 값, Issuer 글자, disabled, 필수 표시 수, "DAP-issued" 글자 수]. */
async function issuerState(page: Page): Promise<[string, string, boolean, number, number]> {
  return [await page.locator('#ct').inputValue(), await page.locator('#ci').inputValue(), await page.locator('#ci').isDisabled(), await issuerReq(page), await whyCount(page)];
}

async function openAddByKeyboard(page: Page): Promise<void> {
  await page.locator('#lst-add-collateral').focus();
  await page.keyboard.press('Enter');
  await page.waitForSelector('#modal-root #ca');
}

/** 칸에 포커스를 두고 키보드로 글자를 친다. */
async function typeInto(page: Page, id: string, text: string): Promise<void> {
  await page.locator(`#${id}`).focus();
  await page.keyboard.press('Control+A');
  await page.keyboard.press('Delete');
  if (text !== '') await page.keyboard.type(text);
}

test('AC50 EX40 (검증): 키보드 화살표로 "Select…"를 다시 고를 수 있고, External → "Select…" → External에서 특수 문자가 든 Issuer 글자가 그대로 남는다', async () => {
  await withApp(async ({ page, errors }) => {
    await openAddByKeyboard(page);
    const issuer = ' <b>On&do</b> "x" \'y\' ';
    await page.locator('#ct').focus();
    await page.keyboard.press('ArrowDown'); // DAP-issued
    await page.keyboard.press('ArrowDown'); // External
    assert.deepEqual(await issuerState(page), ['External', '', false, 1, 0]);
    await typeInto(page, 'ci', issuer);
    await page.locator('#ct').focus();
    await page.keyboard.press('ArrowUp'); // DAP-issued
    await page.keyboard.press('ArrowUp'); // Select…
    // ArrowUp 두 번은 DAP-issued를 거치므로 글자가 지워진다(AC33). External에서 바로 Select…로 가는 경우는 아래에서 본다.
    assert.deepEqual(await issuerState(page), ['', '', false, 0, 0]);
    // External → Select… 바로 바꿈(선택 상자 값을 한 번에 바꾼다).
    await page.locator('#ct').selectOption('External');
    await typeInto(page, 'ci', issuer);
    await page.locator('#ct').selectOption('');
    assert.deepEqual(await issuerState(page), ['', issuer, false, 0, 0]);
    // "Select…"에서 Issuer 칸은 활성이라 Tab이 Issuer 칸으로 간다.
    await page.locator('#ct').focus();
    await page.keyboard.press('Tab');
    assert.equal(await activeId(page), 'ci');
    await page.locator('#ct').selectOption('External');
    assert.deepEqual(await issuerState(page), ['External', issuer, false, 1, 0]);
    assert.deepEqual(await counts(page), unchanged);
    assert.deepEqual(errors, []);
  });
});

test('AC50 AC33 (검증): External(글자) → "Select…" → DAP-issued → "Select…" → External이면 Issuer 칸은 빈 칸 · 활성이다', async () => {
  await withApp(async ({ page, errors }) => {
    await openAddByKeyboard(page);
    await page.locator('#ct').selectOption('External');
    await typeInto(page, 'ci', 'Ondo');
    await page.locator('#ct').selectOption('');
    assert.deepEqual(await issuerState(page), ['', 'Ondo', false, 0, 0]);
    await page.locator('#ct').selectOption('DAP-issued');
    assert.deepEqual(await issuerState(page), ['DAP-issued', '', true, 0, 1]);
    await page.locator('#ct').selectOption('');
    assert.deepEqual(await issuerState(page), ['', '', false, 0, 0]);
    await page.locator('#ct').selectOption('External');
    assert.deepEqual(await issuerState(page), ['External', '', false, 1, 0]);
    assert.deepEqual(errors, []);
  });
});

test('AC53 EX41 (검증): 키보드 Enter로 누른 Submit for approval이 입력 검사에 걸리면 포커스가 그 버튼에 남는다(Add 세 검사, Remove 공백뿐 Reason)', async () => {
  await withApp(async ({ page, errors }) => {
    await openAddByKeyboard(page);
    await typeInto(page, 'ca', 'APLD');
    await page.locator('#ct').selectOption('External');
    await typeInto(page, 'ci', 'Ondo');
    await typeInto(page, 'co', 'Chainlink · 0x88a1…');
    await typeInto(page, 'cm', '40');
    await typeInto(page, 'c1', '40');
    await typeInto(page, 'c2', '45');
    const press = async (): Promise<void> => {
      await page.locator('#ca-submit').focus();
      await page.keyboard.press('Enter');
    };
    // EX3 · EX41: 순서 검사.
    await press();
    assert.equal(await toastText(page), 'Steps must increase: Max < Alert 1 < Alert 2');
    assert.equal(await activeId(page), 'ca-submit');
    // EX21: 키보드로 친 1e309(범위 검사).
    await typeInto(page, 'cm', '35');
    await typeInto(page, 'c2', '1e309');
    await press();
    assert.equal(await toastText(page), 'LTV steps must be above 0% and below 100%');
    assert.equal(await activeId(page), 'ca-submit');
    // EX17: Oracle 공백뿐(필수 칸 검사).
    await typeInto(page, 'c2', '45');
    await typeInto(page, 'co', '   ');
    await press();
    assert.equal(await toastText(page), 'Fill in all required fields');
    assert.equal(await activeId(page), 'ca-submit');
    assert.equal(await modalCount(page), 1);
    assert.equal(await page.locator('#ca').inputValue(), 'APLD');
    await page.keyboard.press('Escape');
    // EX28 방식: Reason에 공백과 줄바꿈만.
    await page.locator('#lst-remove-2').focus();
    await page.keyboard.press('Enter');
    await page.waitForSelector('#modal-root #cr');
    await page.keyboard.type('   ');
    await page.keyboard.press('Enter');
    await page.locator('#cr-submit').focus();
    await page.keyboard.press('Enter');
    assert.equal(await toastText(page), 'Enter a reason');
    assert.equal(await activeId(page), 'cr-submit');
    assert.equal(await modalCount(page), 1);
    assert.deepEqual(await counts(page), unchanged);
    assert.deepEqual(errors, []);
  });
});

test('AC51 (검증): Reason에서 실제 글자 조합(IME)을 Enter로 확정해도 제출 · 닫기가 없고 요청이 생기지 않는다', async () => {
  await withApp(async ({ page, errors }) => {
    await page.locator('#lst-remove-2').click();
    await page.waitForSelector('#modal-root #cr');
    assert.equal(await activeId(page), 'cr');
    // 조합 중 Enter keydown이 막혔는지(defaultPrevented)를 기록한다.
    await page.locator('#cr').evaluate((el) => {
      const w = window as unknown as { __imeEnter: Array<{ composing: boolean; prevented: boolean }> };
      w.__imeEnter = [];
      el.addEventListener('keydown', (ev) => {
        const e = ev as KeyboardEvent;
        if (e.key === 'Enter' || e.keyCode === 229) setTimeout(() => w.__imeEnter.push({ composing: e.isComposing, prevented: e.defaultPrevented }), 0);
      });
    });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.imeSetComposition', { text: '사', selectionStart: 1, selectionEnd: 1 });
    await cdp.send('Input.imeSetComposition', { text: '사유', selectionStart: 2, selectionEnd: 2 });
    // 조합 중 Enter(확정 키). IME는 keyCode 229로 보낸다.
    await cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 229 });
    await cdp.send('Input.insertText', { text: '사유' });
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
    await page.waitForTimeout(50);
    const seen = await page.evaluate(() => (window as unknown as { __imeEnter: Array<{ composing: boolean; prevented: boolean }> }).__imeEnter);
    assert.ok(seen.some((x) => x.composing), `조합 중 Enter가 일어났다: ${JSON.stringify(seen)}`);
    assert.ok(seen.length >= 1, 'Enter keydown이 Reason에 닿았다');
    assert.ok(seen.every((x) => !x.prevented), `막힌 Enter가 없다: ${JSON.stringify(seen)}`);
    assert.equal(await page.locator('#cr').inputValue(), '사유');
    assert.equal(await modalCount(page), 1);
    assert.equal(await activeId(page), 'cr');
    assert.deepEqual(await counts(page), unchanged);
    // 확정한 글자로 제출하면 그 글자가 summary에 들어간다(AC18).
    await page.locator('#cr-submit').click();
    assert.equal(await modalCount(page), 0);
    const s = await snap(page);
    assert.equal(s.requests[0]?.summary, 'Remove BUIDL · 사유');
    assert.deepEqual(errors, []);
  });
});
