// BRW-002 Borrow › Position List — Maturity 뷰 E2E 테스트. 표, 이동, [Resend notice] 모달과 기록을 실제 브라우저로 본다.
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
const hash = (page: Page): Promise<string> => page.evaluate(() => location.hash);
const rowIds = (page: Page): Promise<string[]> => page.locator('#view tbody tr.click').evaluateAll((rs) => rs.map((r) => (r as HTMLElement).dataset['value'] ?? ''));
const rowCells = (page: Page, id: string): Promise<string[]> => page.locator(`#view tr[data-value="${id}"] td`).allInnerTexts();

interface Snap {
  notice: unknown;
  events: unknown;
  audit: unknown;
}
/** 앱 상태에서 포지션의 notice, posEvents, 감사 기록을 읽는다. */
async function snap(page: Page, id: string): Promise<Snap> {
  return page.evaluate(
    async ([u, pid]) => {
      const m = (await import(u as string)) as { state: { data: { positions: Array<{ id: string; notice: unknown }>; posEvents: Record<string, unknown>; audit: unknown } } };
      const d = m.state.data;
      return JSON.parse(JSON.stringify({ notice: d.positions.find((p) => p.id === pid)?.notice ?? null, events: d.posEvents[pid as string] ?? null, audit: d.audit })) as Snap;
    },
    [M, id] as const,
  );
}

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

test('AC1 AC8 AC9 AC10~AC19 AC36 EX1 EX2 EX3: Maturity 탭은 카드 하나, 제목, 열 8개, POS-0061 · POS-0066 행', async () => {
  await withApp({ hash: '/borrow?tab=Maturity' }, async ({ page, errors }) => {
    assert.equal(await page.locator('#view h2').innerText(), 'Due within 7 days or past due · 2');
    assert.deepEqual(await page.locator('#view thead th').allTextContents(), ['Position', 'Investor', 'Market', 'D-day', 'Repayment Due', 'Last Notice', 'Grade', '']);
    assert.deepEqual(await rowIds(page), ['POS-0061', 'POS-0066']);
    assert.deepEqual(await rowCells(page, 'POS-0061'), ['POS-0061', 'INV-0150 · Investor E', 'ACRED · 2026-11-20', 'D-3', '12,040.00', 'D-7 · Sent', 'Caution', 'Resend notice']);
    assert.deepEqual(await rowCells(page, 'POS-0066'), ['POS-0066', 'INV-0201 · Investor B', 'ACRED · 2026-11-20', 'D-3', '3,310.50', 'D-7 · Failed', 'Caution', 'Resend notice']);
    const bg = (id: string): Promise<string> => page.locator(`#view tr[data-value="${id}"] td`).first().evaluate((e) => getComputedStyle(e).backgroundColor);
    assert.notEqual(await bg('POS-0066'), await bg('POS-0061'));
    assert.equal(await page.locator('#view section.card').count(), 1);
    assert.equal(await page.locator('#view [data-filters]').count(), 0);
    assert.equal(await page.locator('#view button.stat').count(), 0);
    assert.deepEqual(errors, []);
  });
});

test('AC20: Position 링크 클릭, Tab+Enter, 동작 열 밖 행 클릭은 Position Detail로 이동. 동작 열의 빈 곳을 눌러도 이동하지 않는다', async () => {
  await withApp({ hash: '/borrow?tab=Maturity' }, async ({ page, errors }) => {
    await page.locator('#view tr[data-value="POS-0066"] a').click();
    await page.waitForFunction(() => location.hash === '#/position/POS-0066');
    await page.goBack();
    await page.waitForFunction(() => location.hash === '#/borrow?tab=Maturity');
    await page.locator('#view tr[data-value="POS-0061"] a').focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => location.hash === '#/position/POS-0061');
    await page.goBack();
    await page.waitForFunction(() => location.hash === '#/borrow?tab=Maturity');
    await page.locator('#view tr[data-value="POS-0066"] td').nth(1).click();
    await page.waitForFunction(() => location.hash === '#/position/POS-0066');
    await page.goBack();
    await page.waitForFunction(() => location.hash === '#/borrow?tab=Maturity');
    await page.locator('#view tr[data-value="POS-0066"] td.c-act').click({ position: { x: 1, y: 1 } });
    assert.equal(await hash(page), '#/borrow?tab=Maturity');
    assert.equal(await page.locator('#modal-root .modal').count(), 0);
    assert.deepEqual(errors, []);
  });
});

test('AC21 AC26 AC27 EX10: 버튼 클릭과 Enter는 이동 없이 모달만 연다. 제목, 설명, Reason code, Memo, Cancel · Apply now', async () => {
  await withApp({ hash: '/borrow?tab=Maturity' }, async ({ page, errors }) => {
    await page.locator('#brw-resend-POS-0066').click();
    assert.equal(await hash(page), '#/borrow?tab=Maturity');
    assert.equal(await page.locator('#modal-title').innerText(), 'Resend notice');
    assert.equal(await page.locator('#modal-root .banner').innerText(), 'Resend the last notice (D-7) to INV-0201.');
    assert.deepEqual(await page.locator('#rcode option').allInnerTexts(), ['Protocol incident', 'Oracle issue', 'Curator issue', 'Cap exhausted', 'Regulatory request', 'Other']);
    assert.equal(await page.locator('#rcode').inputValue(), 'Protocol incident');
    assert.equal(await page.locator('#rmemo').getAttribute('placeholder'), 'Shown in the audit log');
    assert.deepEqual(await page.locator('#modal-root .mf button').allInnerTexts(), ['Cancel', 'Apply now']);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#modal-root .modal').count(), 0);
    await page.locator('#brw-resend-POS-0061').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#modal-root .banner').innerText(), 'Resend the last notice (D-7) to INV-0150.');
    assert.equal(await hash(page), '#/borrow?tab=Maturity');
    assert.deepEqual(errors, []);
  });
});

test('AC34 R10: Cancel, ✕를 누르면 모달이 닫히고 notice, posEvents, 감사 기록이 그대로다', async () => {
  await withApp({ hash: '/borrow?tab=Maturity' }, async ({ page, errors }) => {
    const before = await snap(page, 'POS-0066');
    for (const sel of ['#modal-root [data-modal="cancel"]', '#modal-root [data-modal="close"]']) {
      await page.locator('#brw-resend-POS-0066').click();
      await page.locator('#rmemo').fill('x');
      await page.locator(sel).click();
      assert.equal(await page.locator('#modal-root .modal').count(), 0, sel);
      assert.deepEqual(await snap(page, 'POS-0066'), before, sel);
    }
    assert.deepEqual(errors, []);
  });
});

test('AC28~AC33 AC31 AC44 EX17 EX18: POS-0066 Other + "  Called customer  " 확인 → 기록, 토스트, Sent로 다시 그림', async () => {
  await withApp({ hash: '/borrow?tab=Maturity' }, async ({ page, errors }) => {
    const before = await snap(page, 'POS-0066');
    await page.locator('#brw-resend-POS-0066').click();
    await page.locator('#rcode').selectOption('Other');
    await page.locator('#rmemo').fill('  Called customer  ');
    await page.locator('#modal-root [data-modal="apply"]').click();
    assert.equal(await page.locator('#modal-root .modal').count(), 0);
    assert.equal(await page.locator('#toast').innerText(), 'Notice resent');
    const after = await snap(page, 'POS-0066');
    const n = after.notice as { t: string; at: string; ok: boolean };
    assert.equal(n.t, 'D-7');
    assert.equal(n.ok, true);
    assert.match(n.at, /^11-17 08:\d\d$/);
    const ev = after.events as string[][];
    assert.equal(ev.length, (before.events as string[][]).length + 1);
    assert.deepEqual(ev[0], [n.at, 'Admin', 'Notice resent', 'Other · Called customer']);
    const audit = after.audit as Array<Record<string, string>>;
    assert.equal(audit.length, 1);
    assert.deepEqual(audit[0], { at: n.at, who: 'Ops Lee', role: 'Ops · requester', action: 'Resend notice', target: 'POS-0066', reason: 'Other · Called customer' });
    assert.equal((await rowCells(page, 'POS-0066'))[5], 'D-7 · Sent');
    assert.equal(await page.locator('#view tr[data-value="POS-0066"]').getAttribute('class'), 'click');
    assert.equal(await page.locator('#brw-resend-POS-0066').count(), 1);
    // 포커스는 연 버튼으로 돌아온다
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'brw-resend-POS-0066');
    assert.deepEqual(errors, []);
  });
});

test('AC40 EX16: 모달을 연 뒤 POS-0061 debt를 0으로 바꾸고 확인하면 아무것도 바뀌지 않고 모달이 닫히며 "Changed by another action. Try again."', async () => {
  await withApp({ hash: '/borrow?tab=Maturity' }, async ({ page, errors }) => {
    await page.locator('#brw-resend-POS-0061').click();
    await mutate(page, "data.positions.find((p) => p.id === 'POS-0061').debt = 0;");
    const before = await snap(page, 'POS-0061');
    await page.locator('#modal-root [data-modal="apply"]').click();
    assert.equal(await page.locator('#modal-root .modal').count(), 0);
    assert.equal(await page.locator('#toast').innerText(), 'Changed by another action. Try again.');
    assert.deepEqual(await snap(page, 'POS-0061'), before);
    assert.equal(await page.locator('#brw-resend-POS-0061').count(), 0);
    assert.deepEqual(errors, []);
  });
});

test('AC37 AC41: appr, co도 버튼이 보이고 실행된다. 차례로 두 번 확인하면 기록 2건', async () => {
  await withApp({ hash: '/borrow?tab=Maturity' }, async ({ page, errors }) => {
    for (const role of ['appr', 'co']) {
      await page.selectOption('#role', role);
      await page.locator('#brw-resend-POS-0061').click();
      await page.locator('#modal-root [data-modal="apply"]').click();
      assert.equal(await page.locator('#toast').innerText(), 'Notice resent');
    }
    const audit = (await snap(page, 'POS-0061')).audit as Array<Record<string, string>>;
    assert.deepEqual(audit.map((a) => [a.who, a.role, a.target, a.reason]), [
      ['Dana Park', 'Compliance Officer', 'POS-0061', 'Protocol incident'],
      ['Sara Kim', 'Approver', 'POS-0061', 'Protocol incident'],
    ]);
    assert.deepEqual(errors, []);
  });
});

test('B11: 폭 400px에서 문서 전체에 가로 스크롤이 없다', async () => {
  await withApp({ hash: '/borrow?tab=Maturity', width: 400 }, async ({ page, errors }) => {
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert.ok(over <= 0, String(over));
    assert.deepEqual(errors, []);
  });
});
