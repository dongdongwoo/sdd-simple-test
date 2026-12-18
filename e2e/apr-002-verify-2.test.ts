// APR-002 검증 2(보강 차수 1) E2E: AC59(상세 표 대상 없음), AC14 · AC57 Q36(표시가 같아도 원래 값이 다르면 강조 · 반영).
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

const toastText = (page: Page): Promise<string | null> => page.evaluate(() => document.getElementById('toast')?.textContent ?? null);

async function setPayload(page: Page, payload: Record<string, unknown>): Promise<void> {
  await page.evaluate(
    async ([u, p]) => {
      const m = (await import(u as string)) as Mod;
      const r = m.state.data.requests.find((x) => x.id === 'REQ-L-0012');
      if (r) r.payload = p as typeof r.payload;
    },
    [M, payload] as const,
  );
}

async function openReview(page: Page): Promise<void> {
  await page.selectOption('#role', 'appr');
  await page.waitForTimeout(30);
  await page.evaluate(() => {
    location.hash = '#/review/REQ-L-0012';
  });
  await page.waitForSelector('#rv-back');
}

test('AC59 AC46: 상세 표 대상 담보가 없으면 Request 카드는 세 값만 보이고 승인은 "Changed by another action. Try again."으로 막힌다', async () => {
  await withApp({}, async ({ page, errors }) => {
    await setPayload(page, { kind: 'collat', a: 'NOPE', max: 40, a1: 45, a2: 49 });
    await openReview(page);
    const card = await page.evaluate(() => {
      const c = document.querySelector('.rv-request');
      return { tables: c?.querySelectorAll('table').length ?? -1, text: c?.textContent ?? '' };
    });
    assert.equal(card.tables, 0);
    assert.match(card.text, /Type/);
    assert.match(card.text, /Target/);
    assert.match(card.text, /Change/);
    const n = await page.locator('[id^="rv-ck-"]').count();
    for (let i = 0; i < n; i++) await page.check(`#rv-ck-${i}`);
    assert.equal(await page.locator('#rv-approve').isEnabled(), true);
    await page.click('#rv-approve');
    assert.equal(await toastText(page), 'Changed by another action. Try again.');
    const status = await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      return m.state.data.requests.find((x) => x.id === 'REQ-L-0012')?.status ?? '';
    }, M);
    assert.equal(status, 'In Review');
    assert.deepEqual(errors, []);
  });
});

test('AC14 AC57 Q36: fee 0.5 → 0.501은 표시가 둘 다 0.50%여도 강조 · "Changed" 배지가 있고 승인하면 반영된다', async () => {
  await withApp({}, async ({ page, errors }) => {
    await setPayload(page, { kind: 'fees', g: { fee: 0.501, lenderFee: 0 } });
    await openReview(page);
    const rows = await page.evaluate(() =>
      [...document.querySelectorAll('.rv-request tbody tr')].map((tr) => ({ hl: tr.className, text: tr.textContent ?? '' })),
    );
    assert.equal(rows.length, 2);
    assert.match(rows[0]!.text, /0\.50%.*0\.50%.*Changed/);
    assert.notEqual(rows[0]!.hl, '');
    assert.equal(rows[1]!.hl, '');
    assert.doesNotMatch(rows[1]!.text, /Changed/);
    const n = await page.locator('[id^="rv-ck-"]').count();
    for (let i = 0; i < n; i++) await page.check(`#rv-ck-${i}`);
    await page.click('#rv-approve');
    assert.equal(await toastText(page), 'REQ-L-0012 approved — applied');
    const fee = await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      return m.state.data.globals.fee;
    }, M);
    assert.equal(fee, 0.501);
    assert.deepEqual(errors, []);
  });
});
