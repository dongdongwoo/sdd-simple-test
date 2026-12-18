// BRW-004 Borrow › Position Detail E2E 테스트. 탭, 이동, [Resend notice] 모달과 기록, 포커스, 폭을 실제 브라우저로 본다.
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
const histLen = (page: Page): Promise<number> => page.evaluate(() => history.length);
const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');
const bannerText = (page: Page): Promise<string> => page.locator('#view > .banner').innerText();
const toastText = (page: Page): Promise<string> => page.locator('#toast').innerText();

interface Snap {
  notice: unknown;
  events: unknown;
  audit: unknown;
}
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

test('AC1 AC4 AC13 AC18 AC20 EX1~EX4: POS-0084 화면', async () => {
  await withApp({ hash: '/position/POS-0084' }, async ({ page, errors }) => {
    assert.equal(await page.locator('#view h1').innerText(), 'POS-0084');
    assert.deepEqual(await page.locator('#view .ph-title .badge').allInnerTexts(), ['Active', 'Caution']);
    assert.equal(await page.locator('#view .sub').innerText(), 'INV-0176 · Investor A · ACRED · matures 2026-12-09 (D-22) · opened 2026-10-30 14:02');
    assert.equal(
      await bannerText(page),
      'Caution · LTV 50.5% · Last notice Alert 1 · 11-15 09:12 · sent · Liquidation price 8.371 USD (-8.2%) · To return to Max Borrow LTV 40%: repay 956.30 USDC or add 263 ACRED',
    );
    assert.deepEqual(await page.locator('#view [role="tab"]').allInnerTexts(), ['Overview', 'History']);
    assert.equal(await page.locator('#pos-tab-overview').getAttribute('aria-selected'), 'true');
    assert.equal(await page.locator('#view .pos-card h2').innerText(), 'Position');
    assert.equal(await page.locator('#view .gauge .g-now').count(), 1);
    assert.equal(await page.locator('#crumb').innerText(), 'Home / Borrow / Positions / POS-0084');
    assert.deepEqual(errors, []);
  });
});

test('AC19 AC50 AC53: 탭을 누르면 본문만 바뀌고 주소를 replace로 바꾸며 포커스는 누른 탭', async () => {
  await withApp({ hash: '/position/POS-0084' }, async ({ page, errors }) => {
    const base = await histLen(page);
    const head = await page.locator('#view .page-head').innerHTML();
    const ban = await bannerText(page);
    await page.locator('#pos-tab-history').click();
    assert.equal(await hash(page), '#/position/POS-0084?tab=History');
    assert.equal(await page.locator('#view .pos-history h2').innerText(), 'History');
    assert.equal(await page.locator('#view tbody tr').count(), 3);
    assert.equal(await page.locator('#view .page-head').innerHTML(), head);
    assert.equal(await bannerText(page), ban);
    assert.equal(await activeId(page), 'pos-tab-history');
    assert.equal(await histLen(page), base);
    // 키보드: Tab 이동, Enter · Space 선택, 같은 탭을 다시 골라도 포커스는 그 탭
    await page.locator('#pos-tab-overview').focus();
    await page.keyboard.press('Enter');
    assert.equal(await hash(page), '#/position/POS-0084?tab=Overview');
    assert.equal(await activeId(page), 'pos-tab-overview');
    await page.keyboard.press('Space');
    assert.equal(await activeId(page), 'pos-tab-overview');
    await page.keyboard.press('Tab');
    assert.equal(await activeId(page), 'pos-tab-history');
    await page.keyboard.press('Space');
    assert.equal(await page.locator('#pos-tab-history').getAttribute('aria-selected'), 'true');
    assert.equal(await activeId(page), 'pos-tab-history');
    // 화살표 키 조작은 없다
    await page.keyboard.press('ArrowLeft');
    assert.equal(await page.locator('#pos-tab-history').getAttribute('aria-selected'), 'true');
    assert.equal(await histLen(page), base);
    assert.deepEqual(errors, []);
  });
});

test('AC18 AC50 EX32: 주소의 탭 값 "history"는 Overview로 열고 주소를 고치며 이력은 그대로', async () => {
  await withApp({ hash: '/position/POS-0084?tab=history' }, async ({ page, errors }) => {
    assert.equal(await hash(page), '#/position/POS-0084?tab=Overview');
    assert.equal(await page.locator('#pos-tab-overview').getAttribute('aria-selected'), 'true');
    assert.equal(await page.locator('#view .pos-card h2').innerText(), 'Position');
    assert.deepEqual(errors, []);
  });
  await withApp({}, async ({ page }) => {
    const base = await histLen(page);
    await page.evaluate(() => history.replaceState(null, '', '#/dashboard'));
    await page.evaluate(() => {
      location.hash = '#/position/POS-0084?tab=HISTORY';
    });
    await page.waitForFunction(() => location.hash === '#/position/POS-0084?tab=Overview');
    // hashchange로 생긴 한 항목만 있고, 주소 고침은 replace다
    assert.equal(await histLen(page), base + 1);
  });
});

test('AC6 AC52: ← Positions는 Borrow 화면 All 탭, 필터는 처음 값', async () => {
  await withApp({ hash: '/borrow' }, async ({ page, errors }) => {
    await page.locator('#bg').selectOption('Caution');
    await page.locator('#view tr[data-value="POS-0084"] a').click();
    await page.waitForFunction(() => location.hash === '#/position/POS-0084');
    await page.locator('#pos-back').click();
    assert.equal(await hash(page), '#/borrow');
    assert.equal(await page.locator('#view [data-tab="All"]').getAttribute('aria-selected'), 'true');
    assert.equal(await page.locator('#bg').inputValue(), 'All');
    assert.deepEqual(errors, []);
  });
});

test('AC30~AC36 EX19: POS-0066 재발송', async () => {
  await withApp({ hash: '/position/POS-0066' }, async ({ page, errors }) => {
    await page.locator('#pos-resend').click();
    assert.equal(await page.locator('#modal-title').innerText(), 'Resend notice');
    assert.equal(await page.locator('.modal .banner').innerText(), 'Resend the last notice (D-7) to INV-0201.');
    assert.equal(await activeId(page), 'rcode');
    assert.equal(await page.locator('#rcode').inputValue(), 'Protocol incident');
    assert.equal(await page.locator('#rmemo').getAttribute('maxlength'), null);
    await page.locator('.modal [data-modal="apply"]').click();
    assert.equal(await page.locator('.modal').count(), 0);
    assert.equal(await toastText(page), 'Notice resent');
    const s = await snap(page, 'POS-0066');
    const n = s.notice as { t: string; at: string; ok: boolean };
    assert.equal(n.t, 'D-7');
    assert.equal(n.ok, true);
    assert.match(n.at, /^\d\d-\d\d \d\d:\d\d$/);
    assert.deepEqual((s.events as string[][])[0], [n.at, 'Admin', 'Notice resent', 'Protocol incident']);
    const audit = s.audit as Array<{ action: string; target: string; reason: string }>;
    assert.equal(audit.length, 1);
    assert.deepEqual([audit[0]?.action, audit[0]?.target, audit[0]?.reason], ['Resend notice', 'POS-0066', 'Protocol incident']);
    assert.match(await bannerText(page), new RegExp(`Last notice D-7 · ${n.at} · sent`));
    assert.equal(await activeId(page), 'pos-resend');
    await page.locator('#pos-tab-history').click();
    assert.deepEqual(await page.locator('#view tbody tr').first().locator('td').allInnerTexts(), [n.at, 'Admin', 'Notice resent', 'Protocol incident']);
    assert.deepEqual(errors, []);
  });
});

test('AC32 EX20 EX30: Memo 앞뒤 공백 정리, History 4행, notice.t 그대로', async () => {
  await withApp({ hash: '/position/POS-0084?tab=History' }, async ({ page, errors }) => {
    await page.locator('#pos-resend').click();
    await page.locator('#rcode').selectOption('Other');
    await page.locator('#rmemo').fill('  Customer asked  ');
    await page.locator('.modal [data-modal="apply"]').click();
    assert.equal(await page.locator('#view tbody tr').count(), 4);
    assert.equal(await page.locator('#view tbody tr').first().locator('td').nth(3).innerText(), 'Other · Customer asked');
    assert.equal(((await snap(page, 'POS-0084')).notice as { t: string }).t, 'Alert 1');
    await page.locator('#pos-resend').click();
    await page.locator('#rcode').selectOption('Other');
    await page.locator('#rmemo').fill('   ');
    await page.locator('.modal [data-modal="apply"]').click();
    assert.equal(await page.locator('#view tbody tr').first().locator('td').nth(3).innerText(), 'Other');
    assert.deepEqual(errors, []);
  });
});

test('AC37 AC54: Cancel, ✕, Esc는 아무것도 바꾸지 않고 포커스는 pos-resend, 바깥 클릭 · Enter로 닫히지 않는다', async () => {
  await withApp({ hash: '/position/POS-0084' }, async ({ page, errors }) => {
    const before = await snap(page, 'POS-0084');
    for (const close of ['cancel', 'x', 'esc'] as const) {
      await page.locator('#pos-resend').click();
      if (close === 'cancel') await page.locator('.modal [data-modal="cancel"]').click();
      else if (close === 'x') await page.locator('.modal .x').click();
      else await page.keyboard.press('Escape');
      assert.equal(await page.locator('.modal').count(), 0, close);
      assert.equal(await activeId(page), 'pos-resend', close);
    }
    await page.locator('#pos-resend').click();
    await page.mouse.click(5, 5);
    assert.equal(await page.locator('.modal').count(), 1);
    await page.locator('#rmemo').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('.modal').count(), 1);
    // Tab 포커스는 모달 안에 갇힌다
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(() => !!document.activeElement?.closest('.modal')), true);
    }
    await page.keyboard.press('Escape');
    assert.deepEqual(await snap(page, 'POS-0084'), before);
    assert.deepEqual(errors, []);
  });
});

test('AC38: Apply now 연타는 한 건, 모달을 다시 열어 적용하면 또 한 건', async () => {
  await withApp({ hash: '/position/POS-0084' }, async ({ page, errors }) => {
    await page.locator('#pos-resend').click();
    await page.evaluate(() => {
      const b = document.querySelector<HTMLButtonElement>('.modal [data-modal="apply"]');
      b?.click();
      b?.click();
      b?.click();
    });
    assert.equal(((await snap(page, 'POS-0084')).audit as unknown[]).length, 1);
    assert.equal(((await snap(page, 'POS-0084')).events as unknown[]).length, 4);
    await page.locator('#pos-resend').click();
    await page.locator('.modal [data-modal="apply"]').click();
    assert.equal(((await snap(page, 'POS-0084')).audit as unknown[]).length, 2);
    assert.equal(((await snap(page, 'POS-0084')).events as unknown[]).length, 5);
    assert.deepEqual(errors, []);
  });
});

test('AC43 AC59 EX31: 모달을 연 뒤 debt 0으로 바꾸고 Apply now — 바뀌지 않음, 토스트, 버튼 없어 포커스 pos-back', async () => {
  await withApp({ hash: '/position/POS-0066' }, async ({ page, errors }) => {
    const before = await snap(page, 'POS-0066');
    await page.locator('#pos-resend').click();
    await mutate(page, "data.positions.find((p) => p.id === 'POS-0066').debt = 0;");
    await page.locator('.modal [data-modal="apply"]').click();
    assert.equal(await page.locator('.modal').count(), 0);
    assert.equal(await toastText(page), 'Changed by another action. Try again.');
    const after = await snap(page, 'POS-0066');
    assert.deepEqual([after.notice, after.events, after.audit], [before.notice, before.events, before.audit]);
    assert.equal(await page.locator('#pos-resend').count(), 0);
    assert.equal(await activeId(page), 'pos-back');
    assert.deepEqual(errors, []);
  });
});

test('AC43 AC59: 모달을 연 뒤 포지션이 없어지면 not found 화면, 포커스를 옮기지 않는다', async () => {
  await withApp({ hash: '/position/POS-0066' }, async ({ page, errors }) => {
    await page.locator('#pos-resend').click();
    await mutate(page, "data.positions = data.positions.filter((p) => p.id !== 'POS-0066');");
    await page.locator('.modal [data-modal="apply"]').click();
    assert.equal(await toastText(page), 'Changed by another action. Try again.');
    assert.equal((await page.locator('#view').innerText()).includes('Position POS-0066 not found'), true);
    assert.equal(await page.evaluate(() => document.activeElement === document.body || document.activeElement === null), true);
    assert.equal(((await snap(page, 'POS-0066')).audit as unknown[]).length, 0);
    assert.deepEqual(errors, []);
  });
});

test('AC58 AC59 EX37: 그린 뒤 조건이 깨진 버튼을 Enter — 모달 · 토스트 없음, 포커스 pos-back / not found면 옮기지 않음', async () => {
  await withApp({ hash: '/position/POS-0066' }, async ({ page, errors }) => {
    await mutate(page, "data.positions.find((p) => p.id === 'POS-0066').debt = 0;");
    await page.locator('#pos-resend').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('.modal').count(), 0);
    assert.equal(await page.locator('#toast').count(), 0);
    assert.equal(await page.locator('#pos-resend').count(), 0);
    assert.equal(await activeId(page), 'pos-back');
    assert.deepEqual(errors, []);
  });
  await withApp({ hash: '/position/POS-0066' }, async ({ page, errors }) => {
    await mutate(page, "data.positions = data.positions.filter((p) => p.id !== 'POS-0066');");
    await page.locator('#pos-resend').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('.modal').count(), 0);
    assert.equal(await page.locator('#toast').count(), 0);
    assert.equal((await page.locator('#view').innerText()).includes('Position POS-0066 not found'), true);
    assert.equal(await page.evaluate(() => document.activeElement === document.body || document.activeElement === null), true);
    assert.deepEqual(errors, []);
  });
});

test('AC57 EX36: posEvents 키가 없어도 적용되어 History 1행', async () => {
  await withApp({ hash: '/position/POS-0066?tab=History' }, async ({ page, errors }) => {
    await mutate(page, "delete data.posEvents['POS-0066'];");
    await page.locator('#pos-resend').click();
    await page.locator('#rcode').selectOption('Other');
    await page.locator('.modal [data-modal="apply"]').click();
    assert.equal(await toastText(page), 'Notice resent');
    assert.equal(await page.locator('#view tbody tr').count(), 1);
    assert.equal(await page.locator('#view tbody tr td').nth(3).innerText(), 'Other');
    assert.equal(((await snap(page, 'POS-0066')).audit as unknown[]).length, 1);
    assert.deepEqual(errors, []);
  });
});

test('AC42: appr, co 역할도 버튼을 보고 실행한다', async () => {
  for (const role of ['appr', 'co']) {
    await withApp({ hash: '/position/POS-0084' }, async ({ page, errors }) => {
      await page.locator('#role').selectOption(role);
      await page.locator('#pos-resend').click();
      await page.locator('.modal [data-modal="apply"]').click();
      assert.equal(((await snap(page, 'POS-0084')).audit as unknown[]).length, 1, role);
      assert.deepEqual(errors, []);
    });
  }
});

test('AC51: 새로 고침하면 재발송 기록이 사라지고 열린 모달은 닫힌다', async () => {
  await withApp({ hash: '/position/POS-0084' }, async ({ page, errors }) => {
    await page.locator('#pos-resend').click();
    await page.locator('.modal [data-modal="apply"]').click();
    await page.locator('#pos-resend').click();
    await page.reload();
    await page.waitForSelector('#pos-resend');
    assert.equal(await page.locator('.modal').count(), 0);
    const s = await snap(page, 'POS-0084');
    assert.deepEqual(s.notice, { t: 'Alert 1', at: '11-15 09:12', ok: true });
    assert.equal((s.events as unknown[]).length, 3);
    assert.deepEqual(s.audit, []);
    // 주소 변경 때도 모달이 닫힌다
    await page.locator('#pos-resend').click();
    await page.evaluate(() => {
      location.hash = '#/position/POS-0091';
    });
    await page.waitForFunction(() => document.querySelector('#view h1')?.textContent === 'POS-0091');
    assert.equal(await page.locator('.modal').count(), 0);
    assert.deepEqual(errors, []);
  });
});

test('AC56 EX33: 없는 ID는 not found, 버튼을 누르면 Borrow', async () => {
  await withApp({ hash: '/position/POS-9999' }, async ({ page, errors }) => {
    assert.equal((await page.locator('#view').innerText()).includes('Position POS-9999 not found'), true);
    assert.equal(await page.locator('#view .page-head').count(), 0);
    await page.locator('#view .notfound button').click();
    assert.equal(await hash(page), '#/borrow');
    assert.deepEqual(errors, []);
  });
});

test('AC46 B14: 게이지 구간 색은 토큰 색(라이트 · 다크)', async () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    await withApp({ hash: '/position/POS-0084', colorScheme }, async ({ page, errors }) => {
      const got = await page.evaluate((tones) => {
        const cs = getComputedStyle(document.documentElement);
        const probe = document.createElement('div');
        document.body.appendChild(probe);
        const out: Record<string, [string, string]> = {};
        for (const k of tones) {
          probe.style.backgroundColor = cs.getPropertyValue(`--${k}`).trim();
          out[k] = [getComputedStyle(document.querySelector(`.g-seg.${k}`) as Element).backgroundColor, getComputedStyle(probe).backgroundColor];
        }
        return out;
      }, ['ok', 'neu', 'warn', 'bad']);
      for (const [k, [a, b]] of Object.entries(got)) assert.equal(a, b, `${colorScheme} ${k}`);
      assert.deepEqual(errors, []);
    });
  }
});

test('AC60 B10 B11: Detail 칸의 공백 없는 긴 문자열은 칸 안에서 끊고 카드 · 본문 가로 스크롤 없음(1280px, 400px)', async () => {
  for (const width of [1280, 400]) {
    await withApp({ hash: '/position/POS-0084?tab=History', width }, async ({ page, errors }) => {
      await mutate(page, "data.posEvents['POS-0084'][0][3] = 'x'.repeat(600);");
      await page.locator('#pos-tab-history').click();
      const r = await page.evaluate(() => {
        const card = document.querySelector('.pos-history') as HTMLElement;
        const wrap = card.querySelector('.table-wrap') as HTMLElement;
        const td = card.querySelector('td.c-detail') as HTMLElement;
        const main = document.querySelector('.main') as HTMLElement;
        return {
          doc: document.documentElement.scrollWidth <= document.documentElement.clientWidth,
          card: card.scrollWidth <= card.clientWidth,
          main: main.scrollWidth <= main.clientWidth,
          wrap: wrap.scrollWidth <= wrap.clientWidth,
          lines: td.getBoundingClientRect().height > 40,
        };
      });
      assert.equal(r.doc, true, `${width} doc`);
      assert.equal(r.card, true, `${width} card`);
      assert.equal(r.main, true, `${width} main`);
      assert.equal(r.lines, true, `${width} lines`);
      if (width === 1280) assert.equal(r.wrap, true, 'table-wrap 1280');
      assert.deepEqual(errors, []);
    });
  }
});

test('B11: 400px에서 Overview도 문서 가로 스크롤 없음', async () => {
  for (const id of ['POS-0084', 'POS-0110', 'POS-0070']) {
    await withApp({ hash: `/position/${id}`, width: 400 }, async ({ page, errors }) => {
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true, id);
      assert.deepEqual(errors, []);
    });
  }
});
