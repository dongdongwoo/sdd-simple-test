// BRW-002 검증 담당 E2E 테스트(보강 차수 1). 누르는 순간 판정(AC46)의 나머지 조건과 확인 뒤 포커스 돌리기(AC47)를 실제 브라우저로 본다.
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
const HASH = '/borrow?tab=Maturity';

/** 앱 상태 데이터를 바꾼다. 다시 그리지 않는다(그린 뒤 데이터가 바뀐 상황). */
async function mutate(page: Page, body: string): Promise<void> {
  await page.evaluate(
    async ([u, b]) => {
      const m = (await import(u as string)) as { state: { data: unknown } };
      new Function('data', b as string)(m.state.data);
    },
    [M, body] as const,
  );
}
/** 앱 상태 데이터 전체(JSON). */
async function whole(page: Page): Promise<string> {
  return page.evaluate(async (u) => {
    const m = (await import(u)) as { state: { data: unknown } };
    return JSON.stringify(m.state.data);
  }, M);
}
const rowIds = (page: Page): Promise<string[]> => page.locator('#view tbody tr.click').evaluateAll((rs) => rs.map((r) => (r as HTMLElement).dataset['value'] ?? ''));
const P61 = "data.positions.find((p) => p.id === 'POS-0061')";

/** 그린 뒤 `body`로 데이터를 바꾸고 POS-0061 버튼을 누르면 모달 · 토스트가 없고 데이터가 그대로이며, 다시 그린 화면에 버튼이 없다. */
async function staleClick(page: Page, body: string): Promise<void> {
  await mutate(page, body);
  const before = await whole(page);
  assert.equal(await page.locator('#brw-resend-POS-0061').count(), 1, body);
  await page.locator('#brw-resend-POS-0061').click();
  assert.equal(await page.locator('#modal-root .modal').count(), 0, body);
  assert.equal(await page.locator('#toast').count(), 0, body);
  assert.equal(await page.locator('#brw-resend-POS-0061').count(), 0, body);
  assert.equal(await whole(page), before, body);
  assert.equal(await page.evaluate(() => location.hash), `#${HASH}`, body);
}

test('verify AC46: 그린 뒤 POS-0061이 Repaid가 되면 누를 때 모달 · 토스트 없이 다시 그리고 그 행이 목록에서 빠진다', async () => {
  await withApp({ hash: HASH }, async ({ page, errors }) => {
    await staleClick(page, `${P61}.status = 'Repaid';`);
    assert.deepEqual(await rowIds(page), ['POS-0066']);
    assert.equal(await page.locator('#view h2').innerText(), 'Due within 7 days or past due · 1');
    assert.deepEqual(errors, []);
  });
});

test('verify AC46 AC22: 그린 뒤 POS-0061의 notice가 null이 되면 누를 때 모달 없이 다시 그리고 Last Notice "—", 동작 열이 빈다', async () => {
  await withApp({ hash: HASH }, async ({ page, errors }) => {
    await staleClick(page, `${P61}.notice = null;`);
    const cells = await page.locator('#view tr[data-value="POS-0061"] td').allInnerTexts();
    assert.equal(cells[5], '—');
    assert.equal(cells[7], '');
    assert.deepEqual(errors, []);
  });
});

test('verify AC46 AC24: 그린 뒤 POS-0061(Grade Caution)의 notice.t가 "Liquidatable"이 되면 누를 때 모달 없이 다시 그린다', async () => {
  await withApp({ hash: HASH }, async ({ page, errors }) => {
    await staleClick(page, `${P61}.notice.t = 'Liquidatable';`);
    assert.deepEqual(errors, []);
  });
});

test('verify AC46 AC23 EX22: 그린 뒤 POS-0061의 notice.t가 "Alert 2x"(NaN)가 되면 누를 때 모달 없이 다시 그린다', async () => {
  await withApp({ hash: HASH }, async ({ page, errors }) => {
    await staleClick(page, `${P61}.notice.t = 'Alert 2x';`);
    assert.deepEqual(errors, []);
  });
});

test('verify AC46 AC25 AC27: 그린 뒤 notice.t가 "xAlert 1"로 바뀌어도 표시 조건이 맞으면 누를 때 모달을 열고 설명에 바뀐 값이 보인다', async () => {
  await withApp({ hash: HASH }, async ({ page, errors }) => {
    await mutate(page, `${P61}.notice.t = 'xAlert 1';`);
    await page.locator('#brw-resend-POS-0061').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#modal-root .modal').count(), 1);
    assert.equal(await page.locator('#modal-root .banner').innerText(), 'Resend the last notice (xAlert 1) to INV-0150.');
    assert.equal(await page.locator('#toast').count(), 0);
    assert.deepEqual(errors, []);
  });
});

test('verify AC47 AC32: [Apply now]로 모달이 닫히고 표를 다시 그린 뒤 포커스가 같은 id의 새 버튼(brw-resend-POS-0066)으로 돌아온다', async () => {
  await withApp({ hash: HASH }, async ({ page, errors }) => {
    await page.locator('#brw-resend-POS-0066').click();
    const old = await page.locator('#brw-resend-POS-0066').elementHandle();
    await page.locator('#modal-root [data-modal="apply"]').click();
    assert.equal(await page.locator('#modal-root .modal').count(), 0);
    assert.equal(await page.locator('#toast').innerText(), 'Notice resent');
    assert.equal(await page.evaluate((e) => (e as Element).isConnected, old), false);
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'brw-resend-POS-0066');
    assert.deepEqual(errors, []);
  });
});
