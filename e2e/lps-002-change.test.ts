// LPS-002 스펙 변경(Q15, Q16 답) E2E 테스트. 후보 0개일 때 라벨 · 도움말 · 안내 문장(AC45), 버튼 줄을 다시 그린 뒤의 포커스와 막힌 제출(AC46~AC48)을 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App } from './helpers.ts';

type Mod = typeof import('../web/app.ts');
const M = '/dist/app.js';

async function withApp(patch: ((src: string) => string) | null, fn: (app: App) => Promise<void>): Promise<void> {
  const app = await openApp({ hash: '/lps' });
  const shim = 'globalThis.__name = globalThis.__name || ((f) => f);';
  await app.page.addInitScript(shim);
  await app.page.evaluate(shim);
  if (patch) {
    await app.page.route('**/dist/app.js', async (route) => {
      const res = await route.fetch();
      const src = await res.text();
      const next = patch(src);
      assert.notEqual(next, src, '번들 바꾸기가 맞지 않는다');
      await route.fulfill({ response: res, body: next });
    });
    await app.page.reload();
    await app.page.waitForSelector('#lps-register');
  }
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
async function open(page: Page): Promise<void> {
  await page.locator('#lps-register').click();
  await page.waitForSelector('#modal-root .modal');
}

test('AC45: 후보 0개면 "Institution" · "*" → "No results" → 도움말 순서, 버튼 줄 위에 안내 문장', async () => {
  const patch = (src: string): string => src.replace('var LP_CAND = [', 'var LP_CAND = [][0] || [];\nvar LP_CAND_UNUSED = [');
  await withApp(patch, async ({ page, errors }) => {
    await open(page);
    const t = await page.locator('#modal-root .modal').innerText();
    const label = t.indexOf('Institution');
    const star = t.indexOf('*', label);
    const empty = t.indexOf('No results');
    const help = t.indexOf('Institutional investors onboarded in Investors');
    const notice = t.indexOf('LP Console login accounts for this institution are issued in the existing Admin account management, not here.');
    const submit = t.indexOf('Submit for approval');
    assert.ok(label >= 0 && star > label && star < empty, '라벨과 * 다음에 No results');
    assert.ok(empty < help, 'No results 다음에 도움말');
    assert.ok(help < notice && notice < submit, '안내 문장은 버튼 줄 위');
    assert.equal(await page.locator('#modal-root .req').first().isVisible(), true);
    assert.deepEqual(errors, []);
  });
});

test('AC46: 포커스가 Institution 선택 상자에 있을 때 키보드로 기관을 바꾸면 포커스가 선택 상자에 남는다', async () => {
  await withApp(null, async ({ page, errors }) => {
    await open(page);
    await page.locator('#rl-inst').focus();
    await page.keyboard.press('ArrowDown');
    assert.equal(await page.locator('#rl-show').inputValue(), 'Institution E');
    assert.equal(await activeId(page), 'rl-inst');
    await page.keyboard.press('ArrowDown');
    assert.equal(await page.locator('#rl-submit').isDisabled(), true);
    assert.equal(await activeId(page), 'rl-inst');
    assert.deepEqual(errors, []);
  });
});

test('AC47: 포커스가 활성 [Submit for approval]에 있고 다시 그린 뒤에도 활성이면 포커스는 다시 그린 버튼에 있다', async () => {
  await withApp(null, async ({ page, errors }) => {
    await open(page);
    await page.locator('#rl-submit').focus();
    const before = await page.locator('#rl-submit').elementHandle();
    await page.evaluate(() => {
      const box = document.getElementById('rl-show') as HTMLInputElement;
      box.value = 'Institution D2';
      box.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const same = await page.evaluate((b) => b === document.getElementById('rl-submit'), before);
    assert.equal(same, false, '버튼 줄이 다시 그려졌다');
    assert.equal(await page.locator('#rl-submit').isDisabled(), false);
    assert.equal(await activeId(page), 'rl-submit');
    assert.deepEqual(errors, []);
  });
});

test('AC48: 포커스가 [Submit for approval]에 있고 누르는 순간 판정에 막히면 모달 유지, disabled, 포커스는 표시 이름 칸, 데이터 그대로', async () => {
  await withApp(null, async ({ page, errors }) => {
    const before = await snap(page);
    await open(page);
    await page.locator('#rl-submit').focus();
    await page.evaluate(() => {
      (document.getElementById('rl-show') as HTMLInputElement).value = '   ';
    });
    await page.keyboard.press('Enter');
    assert.equal(await modalCount(page), 1);
    assert.equal(await page.locator('#rl-submit').getAttribute('disabled'), '');
    assert.equal(await activeId(page), 'rl-show');
    assert.deepEqual(await snap(page), before);
    assert.deepEqual(errors, []);
  });
});
