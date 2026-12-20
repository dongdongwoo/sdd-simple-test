// LPS-001 검증(보강 차수 1) E2E 테스트. 스펙 보강으로 생긴 AC45, AC46, AC48을 개발 담당 테스트보다 넓게 본다.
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
/** 화면 상태를 바꾼다. `redraw`가 참이면 바꾼 뒤 다시 그린다. */
async function mutate(page: Page, code: string, redraw = false): Promise<void> {
  await page.evaluate(
    async ([u, c, r]) => {
      const m = (await import(u)) as Mod;
      new Function('d', c)(m.state.data);
      if (r) m.refresh();
    },
    [M, code, redraw] as const,
  );
}
const revokeBtn = (page: Page, inv: string) => page.locator(`#view button[data-action="lps-revoke"][data-value="${inv}"]`);
const modalCount = (page: Page): Promise<number> => page.locator('#modal-root .modal').count();
const activeIsBody = (page: Page): Promise<boolean> => page.evaluate(() => document.activeElement === document.body);
const stats = (page: Page): Promise<string[]> => page.locator('#view .stats .stat .v').allInnerTexts();
const rowCells = (page: Page, inv: string): Promise<string[]> =>
  page.locator('#view tbody tr', { hasText: `${inv} · ` }).locator('td').allInnerTexts();
const dataCounts = (page: Page): Promise<{ req: number; seq: number; audit: number }> =>
  page.evaluate(async (u) => {
    const d = ((await import(u)) as Mod).state.data;
    return { req: d.requests.length, seq: d.seq.req, audit: d.audit.length };
  }, M);

test('AC45: 누르는 순간 LP가 lpList에서 빠졌으면 목록과 요약을 누른 순간의 데이터로 다시 그린다(제목 건수, 3칸 모두)', async () => {
  await withApp({}, async ({ page, errors }) => {
    const before = await dataCounts(page);
    await mutate(page, "d.lpList = d.lpList.filter((x) => x.inv !== 'INV-L003');");
    // 다시 그리지 않았으므로 화면은 아직 옛 값이다
    assert.deepEqual(await stats(page), ['2', '2', 'USDC 4.00M']);
    await revokeBtn(page, 'INV-L003').click();
    await page.waitForTimeout(100);
    assert.equal(await modalCount(page), 0);
    assert.equal(await page.locator('#toast').count(), 0);
    // A 2,000,000 + B 0 = 2.00M, 열린 오퍼 A 1 + B 1 = 2, Approved는 A 하나
    assert.deepEqual(await stats(page), ['1', '2', 'USDC 2.00M']);
    assert.equal((await page.locator('#view .lps-card h2').innerText()).trim(), 'LPs · 2');
    assert.equal(await page.locator('#view tbody tr').count(), 2);
    assert.equal(await activeIsBody(page), true);
    assert.deepEqual(await dataCounts(page), before);
    assert.deepEqual(errors, []);
  });
});

test('AC45: 누르는 순간 해제 대기가 되었으면 다시 그린 행은 Revoke pending이고 요약은 그대로, #role에 있던 포커스도 body로', async () => {
  await withApp({}, async ({ page, errors }) => {
    const before = await dataCounts(page);
    await mutate(
      page,
      "d.requests.unshift({ id: 'REQ-L-0013', type: 'lp_revoke', target: 'INV-L003 · Institution C', summary: 'Revoke LP · x', payload: { inv: 'INV-L003' }, by: 'co', at: '11-17 08:00', status: 'In Review' }); d.seq.req = 14;",
    );
    await page.locator('#role').focus();
    await revokeBtn(page, 'INV-L003').dispatchEvent('click');
    await page.waitForTimeout(100);
    assert.equal(await modalCount(page), 0);
    assert.equal(await page.locator('#toast').count(), 0);
    const c = await rowCells(page, 'INV-L003');
    assert.equal(c[1]?.trim(), 'Institution C');
    assert.equal(c[4]?.trim(), 'Member');
    assert.equal(c[7]?.trim(), 'Revoke pending');
    assert.equal(c[8]?.trim(), '');
    assert.deepEqual(await stats(page), ['2', '2', 'USDC 4.00M']);
    // 다른 LP의 [Revoke]는 그대로 있다
    assert.equal(await revokeBtn(page, 'INV-L001').count(), 1);
    assert.equal(await activeIsBody(page), true);
    assert.deepEqual(await dataCounts(page), { req: 2, seq: 14, audit: before.audit });
    assert.deepEqual(errors, []);
  });
});

test('AC45 대조: 누르는 순간에도 AC14 조건이 맞으면 모달이 열린다(데이터가 바뀌어도 조건과 무관하면 막지 않는다)', async () => {
  await withApp({}, async ({ page }) => {
    // 다른 LP(INV-L001)만 Revoked로 바꾼다. INV-L003은 조건을 잃지 않는다
    await mutate(page, "d.lpList[0].st = 'Revoked';");
    await revokeBtn(page, 'INV-L003').click();
    await page.waitForSelector('#modal-root .modal');
    assert.equal(await modalCount(page), 1);
    assert.match(await page.locator('#modal-title').innerText(), /Revoke LP · Institution C/);
  });
});

test('AC46 EX30: sup이 소수 6자리를 넘으면 화면 lps의 요약과 표가 그려지지 않는다', async () => {
  const app = await openApp({ hash: '' });
  try {
    const { page } = app;
    await page.evaluate("globalThis.__name = globalThis.__name || ((f) => f);");
    await mutate(
      page,
      "const r = d.lps['MKT-1209'].find((x) => x.lp === 'INV-L001 · Institution A' && x.st === 'Active'); r.sup = 0.0000001;",
    );
    await page.evaluate(() => { location.hash = '#/lps'; });
    await page.waitForTimeout(300);
    assert.equal(await page.locator('#view .stats').count(), 0);
    assert.equal(await page.locator('#view table').count(), 0);
    assert.equal(await page.locator('#view', { hasText: 'Lending (active)' }).count(), 0);
    assert.equal(await page.locator('#view', { hasText: 'INV-L001 · Institution A' }).count(), 0);
  } finally {
    await app.close();
  }
});

test('AC48 AC40: 긴 값은 LP · Shown 200px, KYB 120px, Wallet 160px에서 말줄임이 시작되고 title은 전체 값', async () => {
  await withApp({ width: 1280 }, async ({ page }) => {
    const long = 'W'.repeat(120);
    await mutate(
      page,
      `const x = d.lpList[0]; x.inv = 'INV-${long}'; x.name = 'N${long}'; x.show = 'S${long}'; x.kyb = 'K${long}'; x.wallet = '0x${long}';`,
      true,
    );
    const r = await page.evaluate(() => {
      const tr = document.querySelector<HTMLElement>('#view tbody tr');
      const tds = tr ? Array.from(tr.querySelectorAll<HTMLElement>('td')).slice(0, 4) : [];
      return tds.map((td) => {
        const c = td.querySelector<HTMLElement>('.clip');
        const cs = c ? getComputedStyle(c) : null;
        return {
          w: c ? Math.round(c.getBoundingClientRect().width) : -1,
          over: c ? c.scrollWidth > c.clientWidth : false,
          ellipsis: cs?.textOverflow ?? '',
          ws: cs?.whiteSpace ?? '',
          title: td.title,
          h: c ? Math.round(c.getBoundingClientRect().height) : -1,
        };
      });
    });
    assert.deepEqual(r.map((x) => x.w), [200, 200, 120, 160]);
    for (const x of r) {
      assert.equal(x.over, true);
      assert.equal(x.ellipsis, 'ellipsis');
      assert.equal(x.ws, 'nowrap');
    }
    assert.deepEqual(r.map((x) => x.title), [`INV-${long} · N${long}`, `S${long}`, `K${long}`, `0x${long}`]);
    // 한 줄: 네 칸의 높이가 같다
    assert.equal(new Set(r.map((x) => x.h)).size, 1);
    const docScroll = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    assert.equal(docScroll, false);
  });
});
