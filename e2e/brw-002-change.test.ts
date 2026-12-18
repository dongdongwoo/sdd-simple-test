// BRW-002 스펙 변경(Q25~Q27 답변 반영) E2E 테스트. 누르는 순간 판정(AC46, EX23)과 버튼 id로 포커스 돌리기(AC47)를 실제 브라우저로 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App, type OpenOptions } from './helpers.ts';

async function withApp(opts: OpenOptions, fn: (app: App) => Promise<void>): Promise<void> {
  const app = await openApp(opts);
  try {
    await fn(app);
  } finally {
    await app.close();
  }
}

const M = '/dist/app.js';

/** 앱 상태 데이터를 바꾼다. 다시 그리지 않는다. */
async function mutate(page: Page, body: string): Promise<void> {
  await page.evaluate(
    async ([u, b]) => {
      const m = (await import(u as string)) as { state: { data: unknown } };
      new Function('data', b as string)(m.state.data);
    },
    [M, body] as const,
  );
}
/** 앱 상태에서 notice, posEvents, 감사 기록을 읽는다. */
async function snap(page: Page, id: string): Promise<unknown> {
  return page.evaluate(
    async ([u, pid]) => {
      const m = (await import(u as string)) as { state: { data: { positions: Array<{ id: string; notice: unknown }>; posEvents: Record<string, unknown>; audit: unknown } } };
      const d = m.state.data;
      return JSON.parse(JSON.stringify({ notice: d.positions.find((p) => p.id === pid)?.notice ?? null, events: d.posEvents[pid as string] ?? null, audit: d.audit })) as unknown;
    },
    [M, id] as const,
  );
}

test('AC46 EX23: 그린 뒤 POS-0061 debt를 0으로 바꾸고 그 행의 [Resend notice]를 누르면 모달 · 토스트 없이 다시 그리고 버튼이 없어진다', async () => {
  await withApp({ hash: '/borrow?tab=Maturity' }, async ({ page, errors }) => {
    await mutate(page, "data.positions.find((p) => p.id === 'POS-0061').debt = 0;");
    const before = await snap(page, 'POS-0061');
    assert.equal(await page.locator('#brw-resend-POS-0061').count(), 1);
    await page.locator('#brw-resend-POS-0061').click();
    assert.equal(await page.locator('#modal-root .modal').count(), 0);
    assert.equal(await page.locator('#toast').count(), 0);
    assert.equal(await page.locator('#brw-resend-POS-0061').count(), 0);
    assert.equal((await page.locator('#view tr[data-value="POS-0061"] td').allInnerTexts())[4], '0.00');
    assert.equal(await page.locator('#brw-resend-POS-0066').count(), 1);
    assert.deepEqual(await snap(page, 'POS-0061'), before);
    assert.equal(await page.evaluate(() => location.hash), '#/borrow?tab=Maturity');
    assert.deepEqual(errors, []);
  });
});

test('AC46: 그린 뒤 포지션이 없어지거나(POS-0066), 알림 조건이 사라지면(POS-0061 "Alert 2") Enter로 눌러도 모달 없이 다시 그린다', async () => {
  await withApp({ hash: '/borrow?tab=Maturity' }, async ({ page, errors }) => {
    await mutate(page, "data.positions = data.positions.filter((p) => p.id !== 'POS-0066');");
    await page.locator('#brw-resend-POS-0066').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#modal-root .modal').count(), 0);
    assert.equal(await page.locator('#toast').count(), 0);
    assert.equal(await page.locator('#view tr[data-value="POS-0066"]').count(), 0);
    assert.equal(await page.locator('#view h2').innerText(), 'Due within 7 days or past due · 1');

    // POS-0061은 LTV 50.78%(알림 단계 1)라 "Alert 2"는 표시 조건이 맞지 않는다(AC23)
    await mutate(page, "data.positions.find((p) => p.id === 'POS-0061').notice.t = 'Alert 2';");
    await page.locator('#brw-resend-POS-0061').click();
    assert.equal(await page.locator('#modal-root .modal').count(), 0);
    assert.equal(await page.locator('#toast').count(), 0);
    assert.equal(await page.locator('#brw-resend-POS-0061').count(), 0);
    assert.deepEqual(errors, []);
  });
});

test('AC46: 누르는 순간 표시 조건이 맞으면(그린 뒤 바뀌었어도 여전히 맞음) 모달을 연다', async () => {
  await withApp({ hash: '/borrow?tab=Maturity' }, async ({ page, errors }) => {
    await mutate(page, "data.positions.find((p) => p.id === 'POS-0061').notice.t = 'Alert 1';");
    await page.locator('#brw-resend-POS-0061').click();
    assert.equal(await page.locator('#modal-root .modal').count(), 1);
    assert.equal(await page.locator('#modal-root .banner').innerText(), 'Resend the last notice (Alert 1) to INV-0150.');
    assert.deepEqual(errors, []);
  });
});

test('AC47: 버튼 id는 brw-resend-<포지션 id>이고, Cancel · ✕ · Esc로 모달을 닫으면 포커스가 그 버튼으로 돌아온다', async () => {
  await withApp({ hash: '/borrow?tab=Maturity' }, async ({ page, errors }) => {
    const ids = await page.locator('#view button[data-action="brw-resend"]').evaluateAll((bs) => bs.map((b) => b.id));
    assert.deepEqual(ids, ['brw-resend-POS-0061', 'brw-resend-POS-0066']);
    const closers: Array<(p: Page) => Promise<void>> = [
      (p) => p.locator('#modal-root [data-modal="cancel"]').click(),
      (p) => p.locator('#modal-root [data-modal="close"]').click(),
      (p) => p.keyboard.press('Escape'),
    ];
    for (const [i, close] of closers.entries()) {
      await page.locator('#brw-resend-POS-0061').click();
      assert.equal(await page.locator('#modal-root .modal').count(), 1, String(i));
      await close(page);
      assert.equal(await page.locator('#modal-root .modal').count(), 0, String(i));
      assert.equal(await page.evaluate(() => document.activeElement?.id), 'brw-resend-POS-0061', String(i));
    }
    assert.deepEqual(errors, []);
  });
});
