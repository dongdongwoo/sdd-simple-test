// LPS-001 스펙 변경(Q18, Q20, Q21 답) E2E 테스트. 누르는 순간 대상 변경(AC45, EX29), 요약 격자(AC47), 칸 말줄임 폭(AC48)을 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App, type OpenOptions } from './helpers.ts';

type Mod = typeof import('../web/app.ts');
const M = '/dist/app.js';

async function withApp(opts: OpenOptions, fn: (app: App) => Promise<void>): Promise<void> {
  const app = await openApp({ hash: '/lps', ...opts });
  const shim = 'globalThis.__name = globalThis.__name || ((f) => f);';
  await app.page.addInitScript(shim);
  await app.page.evaluate(shim);
  try {
    await fn(app);
  } finally {
    await app.close();
  }
}
/** 화면 상태를 바꾼다. 다시 그리지 않는다. */
async function mutate(page: Page, code: string): Promise<void> {
  await page.evaluate(
    async ([u, c]) => {
      const m = (await import(u)) as Mod;
      new Function('d', c)(m.state.data);
    },
    [M, code] as const,
  );
}
const revokeBtn = (page: Page, inv: string) => page.locator(`#view button[data-action="lps-revoke"][data-value="${inv}"]`);
const modalCount = (page: Page): Promise<number> => page.locator('#modal-root .modal').count();
const activeIsBody = (page: Page): Promise<boolean> => page.evaluate(() => document.activeElement === document.body);
const rowCells = (page: Page, inv: string): Promise<string[]> => page.locator('#view tbody tr', { hasText: `${inv} · ` }).locator('td').allInnerTexts();
const reqCount = (page: Page): Promise<number> =>
  page.evaluate(async (u) => ((await import(u)) as Mod).state.data.requests.length, M);

test('AC45 EX29: 누르는 순간 Revoked면 모달 · 토스트 없이 다시 그리고 포커스는 body', async () => {
  await withApp({}, async ({ page, errors }) => {
    await mutate(page, "d.lpList[0].st = 'Revoked';");
    await revokeBtn(page, 'INV-L001').click();
    await page.waitForTimeout(100);
    assert.equal(await modalCount(page), 0);
    assert.equal(await page.locator('#toast').count(), 0);
    const c = await rowCells(page, 'INV-L001');
    assert.equal(c[1]?.trim(), 'Not shown');
    assert.equal(c[4]?.trim(), 'Removed');
    assert.equal(c[7]?.trim(), 'Revoked');
    assert.equal(c[8]?.trim(), '');
    assert.equal(await revokeBtn(page, 'INV-L001').count(), 0);
    assert.deepEqual(await page.locator('#view .stats .stat .v').allInnerTexts(), ['1', '2', 'USDC 4.00M']);
    assert.equal(await activeIsBody(page), true);
    assert.equal(await reqCount(page), 1);
    assert.deepEqual(errors, []);
  });
});

test('AC45: 누르는 순간 LP가 lpList에 없으면 모달 없이 다시 그리고 포커스 body', async () => {
  await withApp({}, async ({ page }) => {
    await mutate(page, "d.lpList = d.lpList.filter((x) => x.inv !== 'INV-L003');");
    await revokeBtn(page, 'INV-L003').click();
    await page.waitForTimeout(100);
    assert.equal(await modalCount(page), 0);
    assert.equal(await page.locator('#toast').count(), 0);
    assert.equal(await page.locator('#view tbody tr', { hasText: 'INV-L003 · ' }).count(), 0);
    assert.equal(await activeIsBody(page), true);
  });
});

test('AC45: 누르는 순간 해제 대기가 되었으면 모달 없이 다시 그린다', async () => {
  await withApp({}, async ({ page }) => {
    await mutate(page, "d.requests.unshift({ id: 'REQ-L-0013', type: 'lp_revoke', target: '', summary: '', payload: { inv: 'INV-L001' }, by: 'co', at: '', status: 'In Review' }); d.seq.req = 14;");
    await revokeBtn(page, 'INV-L001').click();
    await page.waitForTimeout(100);
    assert.equal(await modalCount(page), 0);
    assert.equal(await page.locator('#toast').count(), 0);
    assert.equal(await revokeBtn(page, 'INV-L001').count(), 0);
    assert.equal(await activeIsBody(page), true);
  });
});

test('AC45: 누르기 전 포커스가 #role에 있었어도 body로 옮겨진다', async () => {
  await withApp({}, async ({ page }) => {
    await mutate(page, "d.lpList[0].st = 'Revoked';");
    await page.locator('#role').focus();
    // 포커스를 옮기지 않고 클릭 이벤트만 보낸다
    await revokeBtn(page, 'INV-L001').dispatchEvent('click');
    await page.waitForTimeout(100);
    assert.equal(await modalCount(page), 0);
    assert.equal(await activeIsBody(page), true);
  });
});

test('AC47: 요약 3칸은 .stats 격자 하나 안에 순서대로, 1280px에서 한 줄', async () => {
  await withApp({ width: 1280 }, async ({ page }) => {
    assert.equal(await page.locator('#view .stats').count(), 1);
    assert.deepEqual(await page.locator('#view .stats > .stat > .l').allInnerTexts(), ['Approved LPs', 'Open offers', 'Lending (active)']);
    const info = await page.evaluate(() => {
      const s = document.querySelector<HTMLElement>('#view .stats');
      const tops = Array.from(document.querySelectorAll<HTMLElement>('#view .stats > .stat')).map((e) => e.getBoundingClientRect().top);
      return { display: s ? getComputedStyle(s).display : '', tops };
    });
    assert.equal(info.display, 'grid');
    assert.equal(new Set(info.tops).size, 1);
  });
});

test('AC48: 말줄임 최대 폭 LP · Shown 200px, KYB 120px, Wallet 160px, 1280px 초기 데이터는 잘리지 않는다', async () => {
  await withApp({ width: 1280 }, async ({ page }) => {
    const widths = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>('#view tbody tr')).map((tr) =>
        [0, 1, 2, 3].map((i) => {
          const c = tr.querySelectorAll('td')[i]?.querySelector<HTMLElement>('.clip');
          return c ? getComputedStyle(c).maxWidth : '';
        }),
      ),
    );
    assert.ok(widths.length > 0);
    for (const w of widths) assert.deepEqual(w, ['200px', '200px', '120px', '160px']);
    const clipped = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>('#view tbody .clip')).filter((e) => e.scrollWidth > e.clientWidth).length,
    );
    assert.equal(clipped, 0);
  });
});
