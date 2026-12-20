// LPC-002 LP Console › Offers E2E 테스트. 보기 전환, 취소 모달, 실행 결과, 포커스, 연타, 새로 고침, 폭을 실제 브라우저로 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App, type OpenOptions } from './helpers.ts';

type Mod = typeof import('../web/app.ts');
const M = '/dist/app.js';

async function withOffers(opts: OpenOptions, fn: (app: App) => Promise<void>): Promise<void> {
  const app = await openApp(opts);
  const shim = 'globalThis.__name = globalThis.__name || ((f) => f);';
  await app.page.addInitScript(shim);
  await app.page.evaluate(shim);
  try {
    await app.page.selectOption('#role', 'lp');
    await app.page.waitForTimeout(50);
    await app.page.locator('#nav a[data-key="lp_offers"]').click();
    await app.page.waitForTimeout(50);
    assert.equal(await app.page.evaluate(() => location.hash), '#/lp_offers');
    await fn(app);
  } finally {
    await app.close();
  }
}

interface Snap {
  lps: Record<string, Array<{ lp: string; order: { id: string; st: string; fill: number; tot: number } | null; sup: number; recv: number; st: string | null }>>;
  lpBal: number;
  audit: Array<{ action: string; target: string; reason: string }>;
  lpEvents: string[][];
}
async function snap(page: Page): Promise<Snap> {
  return page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    return JSON.parse(JSON.stringify(m.state.data)) as Snap;
  }, M);
}
async function mutate(page: Page, code: string): Promise<void> {
  await page.evaluate(
    async ([u, c]) => {
      const m = (await import(u)) as Mod;
      new Function('d', c)(m.state.data);
    },
    [M, code] as const,
  );
}
const ORD = "d.lps['MKT-1209'].find((z) => z.order && z.order.id === 'ORD-2207').order";
const offersTitle = (page: Page): Promise<string> => page.locator('#view .lpo-offers h2').innerText();
const offerIds = (page: Page): Promise<string[]> => page.locator('#view .lpo-offers tbody tr td:first-child').allInnerTexts();
const postCard = (page: Page): Promise<string> => page.locator('#view .lpo-post').innerHTML();
const pressed = (page: Page): Promise<[string | null, string | null]> =>
  Promise.all([page.locator('#lpo-view-open').getAttribute('aria-pressed'), page.locator('#lpo-view-all').getAttribute('aria-pressed')]);
const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');
const modalCount = (page: Page): Promise<number> => page.locator('#modal-root .modal').count();
const toastText = (page: Page): Promise<string> => page.locator('#toast').innerText();
/** 새로 고침하면 역할도 예시 데이터 초기값(ops)으로 돌아가므로 lp 역할로 바꾸고 Offers 메뉴로 들어간다. */
async function reloadOffers(page: Page): Promise<void> {
  await page.reload();
  await page.waitForSelector('#view h1');
  await page.selectOption('#role', 'lp');
  await page.waitForTimeout(50);
  await page.locator('#nav a[data-key="lp_offers"]').click();
  await page.waitForSelector('#lpo-view-open');
}
const order207 = (s: Snap) => s.lps['MKT-1209']?.find((z) => z.order?.id === 'ORD-2207')?.order;

test('AC1: 머리, 요약 4칸, Your offers, Post offer가 이 순서로 보인다', async () => {
  await withOffers({}, async ({ page, errors }) => {
    assert.equal(await page.locator('#view h1').innerText(), 'Offers');
    const order = await page.evaluate(() => [...document.getElementById('view')!.children].map((e) => e.className));
    assert.deepEqual(order, ['page-head', 'stats lp-stats', 'card lpo-card lpo-offers', 'card lpo-card lpo-post']);
    assert.deepEqual(errors, []);
  });
});

test('AC2: 승인 해제면 요약 4칸과 Your offers 사이에 배너', async () => {
  await withOffers({}, async ({ page }) => {
    await mutate(page, "d.lpList.find((z) => z.inv === 'INV-L001').st = 'Revoked'");
    await page.evaluate(async (u) => ((await import(u)) as Mod).refresh(), M);
    const order = await page.evaluate(() => [...document.getElementById('view')!.children].map((e) => e.className));
    assert.deepEqual(order, ['page-head', 'stats lp-stats', 'banner bad', 'card lpo-card lpo-offers', 'card lpo-card lpo-post']);
    assert.equal(await page.locator('#view .banner.bad').innerText(), "Your institution's LP approval was revoked — new offers are off.");
  });
});

test('AC7 AC9 AC10 AC11: 보기 전환(클릭, 키보드), 다시 누름, Post offer 카드 그대로', async () => {
  await withOffers({}, async ({ page, errors }) => {
    assert.deepEqual(await pressed(page), ['true', 'false']);
    assert.equal(await offersTitle(page), 'Your offers · 1');
    const postBefore = await postCard(page);
    await page.locator('#lpo-view-all').click();
    assert.deepEqual(await pressed(page), ['false', 'true']);
    assert.equal(await offersTitle(page), 'Your offers · 4');
    assert.deepEqual(await offerIds(page), ['ORD-2101', 'ORD-2207', 'ORD-2195', 'ORD-2040']);
    assert.equal(await activeId(page), 'lpo-view-all');
    await page.locator('#lpo-view-all').click();
    assert.deepEqual(await pressed(page), ['false', 'true']);
    assert.equal(await offersTitle(page), 'Your offers · 4');
    assert.equal(await postCard(page), postBefore);
    await page.locator('#lpo-view-open').focus();
    await page.keyboard.press('Enter');
    assert.deepEqual(await pressed(page), ['true', 'false']);
    assert.deepEqual(await offerIds(page), ['ORD-2207']);
    await page.keyboard.press('Tab');
    await page.keyboard.press('Space');
    assert.deepEqual(await pressed(page), ['false', 'true']);
    assert.equal(await postCard(page), postBefore);
    assert.deepEqual(errors, []);
  });
});

test('AC7: 다른 메뉴에서 All을 고른 뒤 메뉴로 돌아오거나 새로 고침하면 Open only', async () => {
  await withOffers({}, async ({ page }) => {
    await page.locator('#lpo-view-all').click();
    await page.locator('#nav a[data-key="lp_home"]').click();
    await page.locator('#nav a[data-key="lp_offers"]').click();
    assert.deepEqual(await pressed(page), ['true', 'false']);
    await page.locator('#lpo-view-all').click();
    await reloadOffers(page);
    assert.deepEqual(await pressed(page), ['true', 'false']);
    assert.equal(await offersTitle(page), 'Your offers · 1');
  });
});

test('AC23 AC24 AC25 E8: 모달 열기, 첫 버튼 포커스, Tab 가둠, Back·✕·Esc로 닫고 [Cancel]로 포커스, 바깥 클릭으로 닫히지 않음', async () => {
  await withOffers({}, async ({ page, errors }) => {
    const before = await snap(page);
    for (const how of ['back', 'close', 'esc'] as const) {
      await page.locator('#lpo-cancel-ORD-2207').click();
      assert.equal(await modalCount(page), 1);
      assert.equal(await page.locator('#modal-title').innerText(), 'Cancel offer · ORD-2207');
      assert.equal(
        await page.locator('#modal-root .banner.warn').innerText(),
        'Cancelling cannot be undone. 300,000 USDC not yet taken will no longer be available to borrowers. The 200,000 USDC already taken stays in Positions.',
      );
      assert.equal(await activeId(page), 'lpo-cancel-close');
      await page.keyboard.press('Tab');
      assert.equal(await activeId(page), 'lpo-cancel-back');
      await page.keyboard.press('Tab');
      assert.equal(await activeId(page), 'lpo-cancel-sign');
      await page.keyboard.press('Tab');
      assert.equal(await activeId(page), 'lpo-cancel-close');
      await page.mouse.click(5, 5);
      assert.equal(await modalCount(page), 1);
      if (how === 'back') await page.locator('#lpo-cancel-back').click();
      else if (how === 'close') await page.locator('#lpo-cancel-close').click();
      else await page.keyboard.press('Escape');
      assert.equal(await modalCount(page), 0);
      assert.equal(await activeId(page), 'lpo-cancel-ORD-2207');
    }
    assert.deepEqual(await snap(page), before);
    assert.deepEqual(errors, []);
  });
});

test('AC26~AC30 EX8: [Sign and cancel] → Cancelled, 기록, 알림, 현재 보기 유지, 포커스는 보기 버튼', async () => {
  await withOffers({}, async ({ page, errors }) => {
    const before = await snap(page);
    await page.locator('#lpo-cancel-ORD-2207').click();
    await page.locator('#lpo-cancel-sign').click();
    assert.equal(await modalCount(page), 0);
    assert.equal(await toastText(page), 'Offer cancelled');
    const s = await snap(page);
    assert.equal(order207(s)?.st, 'Cancelled');
    assert.equal(order207(s)?.fill, 200000);
    assert.equal(s.lpBal, 420000);
    const reason = 'ORD-2207 · ACRED · 2026-12-09 · 300,000 USDC not taken · 1 tx';
    assert.equal(s.audit.length, 1);
    assert.deepEqual([s.audit[0]?.action, s.audit[0]?.target, s.audit[0]?.reason], ['LP · Offer cancelled', 'INV-L001', reason]);
    assert.equal(s.lpEvents.length, before.lpEvents.length + 1);
    assert.deepEqual(s.lpEvents[0]?.slice(1), ['Offer cancelled', reason]);
    assert.equal(await offersTitle(page), 'Your offers · 0');
    assert.equal(await page.locator('#view .lpo-offers td.empty').innerText(), 'No offers');
    assert.equal(await activeId(page), 'lpo-view-open');
    await page.locator('#lpo-view-all').click();
    assert.equal(await offersTitle(page), 'Your offers · 4');
    const row = page.locator('#view .lpo-offers tbody tr', { hasText: 'ORD-2207' });
    assert.equal(await row.locator('td').nth(7).innerText(), 'Cancelled');
    assert.equal(await row.locator('button').count(), 0);
    assert.deepEqual(errors, []);
  });
});

test('AC30: All 보기에서 취소하면 All을 유지하고 포커스는 [All]', async () => {
  await withOffers({}, async ({ page }) => {
    await page.locator('#lpo-view-all').click();
    await page.locator('#lpo-cancel-ORD-2207').click();
    await page.locator('#lpo-cancel-sign').click();
    assert.deepEqual(await pressed(page), ['false', 'true']);
    assert.equal(await offersTitle(page), 'Your offers · 4');
    assert.equal(await activeId(page), 'lpo-view-all');
  });
});

for (const [name, code] of [
  ['Filled', `${ORD}.st = 'Filled'; ${ORD}.fill = 500000;`],
  ['Cancelled', `${ORD}.st = 'Cancelled';`],
  ['삭제', "d.lps['MKT-1209'] = d.lps['MKT-1209'].filter((z) => !z.order || z.order.id !== 'ORD-2207');"],
] as const) {
  test(`AC39 EX17: 모달을 연 뒤 오퍼가 ${name}이면 바꾸지 않고 알림`, async () => {
    await withOffers({}, async ({ page, errors }) => {
      await page.locator('#lpo-cancel-ORD-2207').click();
      await mutate(page, code);
      const before = await snap(page);
      await page.locator('#lpo-cancel-sign').click();
      assert.equal(await modalCount(page), 0);
      assert.equal(await toastText(page), 'Changed by another action. Try again.');
      assert.deepEqual(await snap(page), before);
      assert.deepEqual(errors, []);
    });
  });
}

test('AC40: [Sign and cancel]을 빠르게 여러 번 눌러도 한 번만 반영', async () => {
  await withOffers({}, async ({ page }) => {
    const n = (await snap(page)).lpEvents.length;
    await page.locator('#lpo-cancel-ORD-2207').click();
    await page.evaluate(() => {
      const b = document.getElementById('lpo-cancel-sign')!;
      b.click();
      b.click();
      b.click();
    });
    const s = await snap(page);
    assert.equal(s.audit.length, 1);
    assert.equal(s.lpEvents.length, n + 1);
    assert.equal(await toastText(page), 'Offer cancelled');
  });
});

test('AC40: 첫 누름에서 버튼이 비활성이 된다', async () => {
  await withOffers({}, async ({ page }) => {
    await page.locator('#lpo-cancel-ORD-2207').click();
    const disabled = await page.evaluate(() => {
      const b = document.getElementById('lpo-cancel-sign') as HTMLButtonElement;
      b.click();
      return b.disabled;
    });
    assert.equal(disabled, true);
  });
});

test('AC41 EX18: 모달을 연 뒤 fill이 바뀌면 실행 시점 금액으로 기록', async () => {
  await withOffers({}, async ({ page }) => {
    await page.locator('#lpo-cancel-ORD-2207').click();
    await mutate(page, `${ORD}.fill = 250000;`);
    await page.locator('#lpo-cancel-sign').click();
    const s = await snap(page);
    const reason = 'ORD-2207 · ACRED · 2026-12-09 · 250,000 USDC not taken · 1 tx';
    assert.equal(order207(s)?.st, 'Cancelled');
    assert.equal(s.audit[0]?.reason, reason);
    assert.equal(s.lpEvents[0]?.[2], reason);
  });
});

test('AC42 E15: 취소 뒤 새로 고침하면 초기값, 모달이 열린 채 주소가 바뀌거나 새로 고침하면 닫히고 데이터 그대로', async () => {
  await withOffers({}, async ({ page }) => {
    const init = await snap(page);
    await page.locator('#lpo-cancel-ORD-2207').click();
    await page.locator('#lpo-cancel-sign').click();
    await reloadOffers(page);
    const s = await snap(page);
    assert.equal(order207(s)?.st, 'Partially Filled');
    assert.equal(s.audit.length, 0);
    assert.deepEqual(s.lpEvents, init.lpEvents);
    await page.locator('#lpo-cancel-ORD-2207').click();
    await page.evaluate(() => {
      location.hash = '#/lp_home';
    });
    await page.waitForTimeout(60);
    assert.equal(await modalCount(page), 0);
    assert.deepEqual(await snap(page), s);
    await page.locator('#nav a[data-key="lp_offers"]').click();
    await page.locator('#lpo-cancel-ORD-2207').click();
    await reloadOffers(page);
    assert.equal(await modalCount(page), 0);
    assert.deepEqual(await snap(page), init);
  });
});

test('AC37: [Post offer]는 키보드로 누를 수 있고 오류가 없다(모달 내용은 LPC-003)', async () => {
  await withOffers({}, async ({ page, errors }) => {
    assert.equal(await page.locator('#view .lpo-post button').count(), 4);
    await page.locator('#lpo-post-MKT-1120').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#lpo-post-MKT-0309B').count(), 0);
    assert.deepEqual(errors, []);
  });
});

for (const scheme of ['light', 'dark'] as const) {
  test(`B10 B11: 1280px에서 카드 안 가로 스크롤 없음, 400px에서 문서 가로 스크롤 없음(${scheme})`, async () => {
    for (const width of [1280, 400]) {
      await withOffers({ width, colorScheme: scheme }, async ({ page }) => {
        await page.locator('#lpo-view-all').click();
        await mutate(page, 'd.lpBal = 1;');
        await page.evaluate(async (u) => ((await import(u)) as Mod).refresh(), M);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `${width}`);
        if (width === 1280) {
          const over = await page.evaluate(() =>
            [...document.querySelectorAll<HTMLElement>('#view .table-wrap')].filter((e) => e.scrollWidth > e.clientWidth + 1).length,
          );
          assert.equal(over, 0);
        }
      });
    }
  });
}
