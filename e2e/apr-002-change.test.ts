// APR-002 스펙 변경(Q26~Q36 답 반영) E2E 테스트. Reason 칸 Enter(AC38), 승인 토스트(AC58), 반려 재확인 순서(AC61), 포커스(AC62).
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
const toastText = (page: Page): Promise<string | null> => page.evaluate(() => document.getElementById('toast')?.textContent ?? null);
const modalOpen = (page: Page): Promise<boolean> => page.evaluate(() => document.querySelector('#modal-root .modal') !== null);
const reqState = (page: Page): Promise<{ status: string; reason: string | null; audit: number }> =>
  page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    const r = m.state.data.requests.find((x) => x.id === 'REQ-L-0012') as { status: string; reason?: string } | undefined;
    return { status: r?.status ?? '', reason: r?.reason ?? null, audit: m.state.data.audit.length };
  }, M);

async function openReview(page: Page, role: string): Promise<void> {
  await page.selectOption('#role', role);
  await page.waitForTimeout(30);
  await page.evaluate(() => {
    location.hash = '#/review/REQ-L-0012';
  });
  await page.waitForSelector('#rv-back');
}

/** 토스트에 쓰인 글자를 모두 기록한다. */
async function recordToasts(page: Page): Promise<void> {
  await page.evaluate(() => {
    const w = window as unknown as { __toasts: string[] };
    w.__toasts = [];
    const seen = (): void => {
      const t = document.getElementById('toast');
      if (t && t.textContent) w.__toasts.push(t.textContent);
    };
    new MutationObserver(seen).observe(document.body, { subtree: true, childList: true, characterData: true });
  });
}
const toasts = (page: Page): Promise<string[]> => page.evaluate(() => (window as unknown as { __toasts: string[] }).__toasts);

test('AC38 Q35: Reason 칸에서 Enter는 줄바꿈을 넣고 제출하지 않는다', async () => {
  await withApp({}, async ({ page, errors }) => {
    await openReview(page, 'appr');
    await page.click('#rv-reject');
    await page.keyboard.type('Missing');
    await page.keyboard.press('Enter');
    await page.keyboard.type('impact memo');
    assert.equal(await modalOpen(page), true);
    assert.equal(await page.locator('#rv-reason').inputValue(), 'Missing\nimpact memo');
    assert.equal(await activeId(page), 'rv-reason');
    assert.equal((await reqState(page)).status, 'In Review');
    await page.click('#rv-reject-submit');
    assert.equal((await reqState(page)).reason, 'Missing impact memo');
    assert.deepEqual(errors, []);
  });
});

test('AC58 Q27: settings 승인 뒤 토스트는 "{id} approved — applied" 하나이고 "Notices sent"는 뜨지 않는다', async () => {
  await withApp({}, async ({ page, errors }) => {
    await openReview(page, 'appr');
    for (const i of [0, 1, 2]) await page.check(`#rv-ck-${i}`);
    await recordToasts(page);
    await page.click('#rv-approve');
    await page.waitForTimeout(50);
    const seen = [...new Set(await toasts(page))];
    assert.deepEqual(seen, ['REQ-L-0012 approved — applied']);
    // 알릴 포지션이 실제로 있었다(AC33).
    const notice = await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      return m.state.data.positions.find((p) => p.id === 'POS-0084')?.notice?.t ?? null;
    }, M);
    assert.equal(notice, 'Alert 2');
    assert.deepEqual(errors, []);
  });
});

test('AC61 Q31: 반려 시점에 조건이 깨졌고 사유도 짧으면 모달을 닫고 "Changed by another action. Try again."', async () => {
  await withApp({}, async ({ page }) => {
    await openReview(page, 'appr');
    await page.click('#rv-reject');
    await page.fill('#rv-reason', 'short');
    await recordToasts(page);
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const r = m.state.data.requests.find((x) => x.id === 'REQ-L-0012');
      if (r) r.status = 'Approved';
    }, M);
    await page.click('#rv-reject-submit');
    assert.equal(await modalOpen(page), false);
    assert.equal(await toastText(page), 'Changed by another action. Try again.');
    assert.ok(!(await toasts(page)).includes('Reason must be at least 10 characters'));
    const s = await reqState(page);
    assert.equal(s.audit, 0);
    assert.equal(s.reason, null);
  });
});

test('AC62 Q32: 승인이 대상 깨짐으로 끝나고 [Approve]가 다시 활성이면 포커스는 [Approve]', async () => {
  await withApp({}, async ({ page }) => {
    await openReview(page, 'appr');
    for (const i of [0, 1, 2]) await page.check(`#rv-ck-${i}`);
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const c = m.state.data.collat.find((x) => x.a === 'ACRED');
      if (c) c.status = 'Removed';
    }, M);
    await page.click('#rv-approve');
    assert.equal(await toastText(page), 'Changed by another action. Try again.');
    assert.equal(await page.locator('#rv-approve').isDisabled(), false);
    assert.equal(await activeId(page), 'rv-approve');
  });
});

test('AC62 Q32: 승인이 저장 검사 실패로 끝나고 [Approve]가 비활성이면 포커스는 [← Approvals]', async () => {
  await withApp({}, async ({ page }) => {
    await openReview(page, 'appr');
    for (const i of [0, 1, 2]) await page.check(`#rv-ck-${i}`);
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const r = m.state.data.requests.find((x) => x.id === 'REQ-L-0012');
      if (r) r.payload = { ...r.payload, a2: 99 };
    }, M);
    await page.click('#rv-approve');
    assert.equal(await toastText(page), 'Auto checks failed on re-run');
    assert.equal(await page.locator('#rv-approve').isDisabled(), true);
    assert.equal(await activeId(page), 'rv-back');
  });
});

test('AC62 Q32: 승인이 상태 깨짐으로 끝나 버튼이 없으면 포커스는 [← Approvals]', async () => {
  await withApp({}, async ({ page }) => {
    await openReview(page, 'appr');
    for (const i of [0, 1, 2]) await page.check(`#rv-ck-${i}`);
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const r = m.state.data.requests.find((x) => x.id === 'REQ-L-0012');
      if (r) r.status = 'Rejected';
    }, M);
    await page.click('#rv-approve');
    assert.equal(await toastText(page), 'Changed by another action. Try again.');
    assert.equal(await page.locator('#rv-approve').count(), 0);
    assert.equal(await activeId(page), 'rv-back');
  });
});

test('AC62 Q32: 반려가 조건 깨짐으로 끝나 머리의 [Reject]가 비활성이면 포커스는 [← Approvals]', async () => {
  await withApp({}, async ({ page }) => {
    await openReview(page, 'appr');
    await page.click('#rv-reject');
    await page.fill('#rv-reason', 'Long enough reason');
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const r = m.state.data.requests.find((x) => x.id === 'REQ-L-0012');
      if (r) r.by = 'appr';
    }, M);
    await page.click('#rv-reject-submit');
    assert.equal(await toastText(page), 'Changed by another action. Try again.');
    assert.equal(await page.locator('#rv-reject').isDisabled(), true);
    assert.equal(await activeId(page), 'rv-back');
  });
});
