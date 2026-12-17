// BRW-002 스펙 변경(Q28, Q29 답변 반영) E2E 테스트. 누른 순간 조건이 어긋나 다시 그린 뒤의 포커스(AC48, EX24)와
// 목록 대상에서 빠진 포지션의 재발송(AC49, EX25)을 실제 브라우저로 본다.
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

const active = (page: Page): Promise<{ tag: string; id: string; text: string; row: string | null }> =>
  page.evaluate(() => {
    const a = document.activeElement as HTMLElement | null;
    return { tag: a?.tagName ?? '', id: a?.id ?? '', text: a?.textContent ?? '', row: a?.closest('tr')?.getAttribute('data-value') ?? null };
  });

test('AC46 AC48 EX24: debt를 0으로 바꾸고 #brw-resend-POS-0061에서 Enter → 버튼이 없으므로 POS-0061 행의 Position 링크에 포커스', async () => {
  await withApp({ hash: '/borrow?tab=Maturity' }, async ({ page, errors }) => {
    await mutate(page, "data.positions.find((p) => p.id === 'POS-0061').debt = 0;");
    await page.locator('#brw-resend-POS-0061').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#modal-root .modal').count(), 0);
    assert.equal(await page.locator('#toast').count(), 0);
    assert.equal(await page.locator('#brw-resend-POS-0061').count(), 0);
    assert.deepEqual(await active(page), { tag: 'A', id: '', text: 'POS-0061', row: 'POS-0061' });
    assert.equal(await page.evaluate(() => location.hash), '#/borrow?tab=Maturity');
    assert.deepEqual(errors, []);
  });
});

test('AC48 EX24: status를 Repaid로 바꾸고 같은 조작 → 행이 표에 없고 포커스를 옮기지 않는다(본문에 남음)', async () => {
  await withApp({ hash: '/borrow?tab=Maturity' }, async ({ page, errors }) => {
    await mutate(page, "data.positions.find((p) => p.id === 'POS-0061').status = 'Repaid';");
    await page.locator('#brw-resend-POS-0061').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#modal-root .modal').count(), 0);
    assert.equal(await page.locator('#view tr[data-value="POS-0061"]').count(), 0);
    assert.equal(await page.evaluate(() => document.activeElement?.tagName), 'BODY');
    assert.deepEqual(errors, []);
  });
});

test('AC48: 행이 표에서 사라지면 다른 행(POS-0066)의 링크나 버튼으로 포커스를 옮기지 않는다', async () => {
  await withApp({ hash: '/borrow?tab=Maturity' }, async ({ page, errors }) => {
    await mutate(page, "data.positions = data.positions.filter((p) => p.id !== 'POS-0061');");
    await page.locator('#brw-resend-POS-0061').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#view tr[data-value="POS-0061"]').count(), 0);
    const a = await active(page);
    assert.notEqual(a.row, 'POS-0066');
    assert.equal(a.tag, 'BODY');
    assert.deepEqual(errors, []);
  });
});

test('AC46 AC49 EX25: MKT-1120 만기를 2026-11-25로 바꾸고 POS-0061 [Resend notice] → 모달, Other · Memo 비움 · Apply now → 반영, 다시 그린 표는 0행', async () => {
  await withApp({ hash: '/borrow?tab=Maturity' }, async ({ page, errors }) => {
    await mutate(page, "data.markets.find((m) => m.id === 'MKT-1120').mat = '2026-11-25';");
    await page.locator('#brw-resend-POS-0061').click();
    assert.equal(await page.locator('#modal-root .modal').count(), 1);
    assert.equal(await page.locator('#modal-root .banner').innerText(), 'Resend the last notice (D-7) to INV-0150.');
    await page.locator('#rcode').selectOption('Other');
    await page.locator('#modal-root [data-modal="apply"]').click();
    assert.equal(await page.locator('#modal-root .modal').count(), 0);
    assert.equal(await page.locator('#toast').innerText(), 'Notice resent');
    const got = await page.evaluate(async (u) => {
      const m = (await import(u)) as { state: { data: { positions: Array<{ id: string; notice: { ok: boolean } | null }>; posEvents: Record<string, string[][]>; audit: Array<{ target: string; reason: string }> } } };
      const d = m.state.data;
      return { ok: d.positions.find((p) => p.id === 'POS-0061')?.notice?.ok, ev: d.posEvents['POS-0061']?.[0]?.[2], target: d.audit[0]?.target, reason: d.audit[0]?.reason };
    }, M);
    assert.deepEqual(got, { ok: true, ev: 'Notice resent', target: 'POS-0061', reason: 'Other' });
    assert.equal(await page.locator('#view tr[data-value="POS-0061"]').count(), 0);
    assert.equal(await page.locator('#view tr[data-value="POS-0066"]').count(), 0);
    assert.equal(await page.locator('#view h2').innerText(), 'Due within 7 days or past due · 0');
    assert.deepEqual(errors, []);
  });
});
