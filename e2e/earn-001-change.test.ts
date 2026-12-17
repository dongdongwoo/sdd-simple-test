// EARN-001 스펙 변경(Q30–Q42) E2E 테스트. 실제 브라우저로 AC19(토큰 색), AC39, AC42–AC46, AC50, AC51과 EX19, EX20을 본다.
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

const hash = (page: Page): Promise<string> => page.evaluate(() => location.hash);
const csvDisabled = (page: Page): Promise<boolean> => page.locator('#earn-csv').isDisabled();
const sleepUntil = async (t0: number, ms: number): Promise<void> => {
  const left = t0 + ms - Date.now();
  if (left > 0) await new Promise((r) => setTimeout(r, left));
};

/** 토큰 색을 계산된 rgb 값으로 바꾼다. */
function tokenColor(page: Page, token: string): Promise<string> {
  return page.evaluate((t) => {
    const e = document.createElement('div');
    e.style.color = `var(${t})`;
    document.body.appendChild(e);
    const c = getComputedStyle(e).color;
    e.remove();
    return c;
  }, token);
}

async function setVault2(page: Page, patch: { avail: number; tvl: number }): Promise<void> {
  await page.evaluate(
    async ([u, p]) => {
      const m = (await import(u)) as Mod;
      const v = m.state.data.vaults[1];
      if (!v) throw new Error('VLT-002 없음');
      v.avail = p.avail;
      v.tvl = p.tvl;
      m.refresh();
    },
    [M, patch] as const,
  );
}

test('AC19 (Q40): 경고 행 전체 칸 배경은 --warn-bg, Available liquidity 글자는 --warn 색 굵은 글자(라이트, 다크)', async () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    await withApp({ hash: '/earn', colorScheme }, async ({ page, errors }) => {
      const warnBg = await page.evaluate(() => {
        const e = document.createElement('div');
        e.style.backgroundColor = 'var(--warn-bg)';
        document.body.appendChild(e);
        const c = getComputedStyle(e).backgroundColor;
        e.remove();
        return c;
      });
      const warn = await tokenColor(page, '--warn');
      const row = page.locator('#view tbody tr.click').nth(1);
      const bgs = await row.locator('td').evaluateAll((tds) => tds.map((td) => getComputedStyle(td).backgroundColor));
      assert.equal(bgs.length, 10);
      for (const bg of bgs) assert.equal(bg, warnBg, colorScheme);
      const [color, weight] = await row.locator('td.c-avail').evaluate((e) => [getComputedStyle(e).color, getComputedStyle(e).fontWeight]);
      assert.equal(color, warn, colorScheme);
      assert.equal(weight, '700');
      // 경고가 아닌 행은 경고 배경이 아니다.
      const okBg = await page.locator('#view tbody tr.click').nth(0).locator('td').first().evaluate((e) => getComputedStyle(e).backgroundColor);
      assert.notEqual(okBg, warnBg);
      assert.deepEqual(errors, []);
    });
  }
});

test('AC18 AC19 EX19 (Q30): avail 0.29, tvl 4면 "0.29M · 7.3%"와 Low, 요약 16.4M / 1', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await setVault2(page, { avail: 0.29, tvl: 4 });
    const row = page.locator('#view tbody tr.click').nth(1);
    assert.equal((await row.locator('td.c-avail').innerText()).replace(/\s+/g, ' '), '0.29M · 7.3% Low');
    assert.match((await row.getAttribute('class')) ?? '', /hl-warn/);
    assert.deepEqual(await page.locator('#view .stat .v').allInnerTexts(), ['USDC 16.4M', '184', '1']);
    assert.deepEqual(errors, []);
  });
});

test('AC2 AC4 AC17 AC18 AC19 EX20 (Q31): tvl 3.0000000000001이면 TVL 3.0M, 0.30M · 10.0%와 Low, 요약 15.4M / 1', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await setVault2(page, { avail: 0.3, tvl: 3.0000000000001 });
    const row = page.locator('#view tbody tr.click').nth(1);
    assert.equal(await row.locator('td').nth(2).innerText(), '3.0M');
    assert.equal((await row.locator('td.c-avail').innerText()).replace(/\s+/g, ' '), '0.30M · 10.0% Low');
    assert.match((await row.getAttribute('class')) ?? '', /hl-warn/);
    assert.deepEqual(await page.locator('#view .stat .v').allInnerTexts(), ['USDC 15.4M', '184', '1']);
    assert.deepEqual(errors, []);
  });
});

test('AC39 (Q32): 누른 때부터 3200ms 전에는 disabled이고 3200ms가 지나면 풀린다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    const t0 = Date.now();
    await page.locator('#earn-csv').click();
    await sleepUntil(t0, 2800);
    assert.equal(await csvDisabled(page), true);
    await sleepUntil(t0, 3500);
    assert.equal(await csvDisabled(page), false);
    assert.deepEqual(errors, []);
  });
});

test('AC42 (Q32): 3200ms 안에 역할을 바꾸거나 다른 메뉴에 갔다 오면 다시 그린 버튼도 disabled이고 3200ms에 풀린다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    const t0 = Date.now();
    await page.locator('#earn-csv').click();
    await page.selectOption('#role', 'appr');
    assert.equal(await hash(page), '#/earn');
    assert.equal(await csvDisabled(page), true);
    await page.locator('#nav a[data-key="dashboard"]').click();
    await page.locator('#nav a[data-key="earn"]').click();
    await page.waitForSelector('#earn-csv');
    assert.equal(await csvDisabled(page), true);
    await sleepUntil(t0, 2800);
    assert.equal(await csvDisabled(page), true);
    await sleepUntil(t0, 3500);
    assert.equal(await csvDisabled(page), false);
    assert.deepEqual(errors, []);
  });
});

test('AC43 (Q32): 그 사이 다른 토스트가 표시 시간을 다시 세도 버튼은 처음 누른 때부터 3200ms에 풀린다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    const t0 = Date.now();
    await page.locator('#earn-csv').click();
    await sleepUntil(t0, 1500);
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      m.toast('Other notice');
    }, M);
    await sleepUntil(t0, 3600);
    assert.equal(await csvDisabled(page), false);
    // 다른 토스트는 아직 보인다(1500 + 3200 = 4700ms까지).
    assert.equal(await page.locator('#toast').innerText(), 'Other notice');
    assert.deepEqual(errors, []);
  });
});

for (const key of ['Enter', 'Space'] as const) {
  test(`AC44 (Q33): 키보드 ${key}로 Export CSV를 누르면 알림과 disabled, 포커스는 다른 컨트롤로 가지 않고 비활성 이유 글자가 없다`, async () => {
    await withApp({ hash: '/earn' }, async ({ page, errors }) => {
      await page.locator('#earn-csv').focus();
      const before = await page.locator('#view').innerText();
      await page.keyboard.press(key);
      assert.equal(await page.locator('#toast').innerText(), 'CSV exported — current filter');
      assert.equal(await csvDisabled(page), true);
      const active = await page.evaluate(() => {
        const a = document.activeElement;
        return a === null ? '' : a === document.body ? 'body' : a.id || a.tagName;
      });
      assert.ok(active === 'earn-csv' || active === 'body', active);
      assert.equal(await page.locator('#view').innerText(), before);
      assert.deepEqual(errors, []);
    });
  });
}

/** 창(window) 단계에서 클릭의 defaultPrevented를 적고 기본 동작을 막아 새 탭·내려받기가 테스트를 흔들지 않게 한다. */
async function watchClicks(page: Page): Promise<void> {
  await page.evaluate(() => {
    const w = window as unknown as { prevented: boolean[] };
    w.prevented = [];
    const rec = (e: Event): void => {
      w.prevented.push(e.defaultPrevented);
      e.preventDefault();
    };
    window.addEventListener('click', rec);
    window.addEventListener('auxclick', rec);
  });
}
const prevented = (page: Page): Promise<boolean[]> => page.evaluate(() => (window as unknown as { prevented: boolean[] }).prevented);

test('AC45 (Q34): id 링크를 Alt, 수정 키 둘 이상, Ctrl과 함께 누르면 화면 코드는 기본 동작을 막지 않고 행 클릭으로 옮기지 않는다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await watchClicks(page);
    const link = page.locator('a[href="#/vault/VLT-001"]');
    type Key = 'Alt' | 'Control' | 'Meta' | 'Shift';
    const combos: Key[][] = [['Alt'], ['Control'], ['Control', 'Shift'], ['Alt', 'Shift'], ['Control', 'Alt'], ['Meta', 'Shift'], ['Control', 'Alt', 'Shift']];
    for (const modifiers of combos) {
      await link.click({ modifiers });
      await page.waitForTimeout(80);
      assert.equal(await hash(page), '#/earn', modifiers.join('+'));
    }
    assert.deepEqual(await prevented(page), combos.map(() => false));
    assert.deepEqual(errors, []);
  });
});

test('AC46 (Q34): 링크와 스위치 칸 밖의 행 영역을 수정 키와 함께 왼쪽 버튼으로 누르면 Vault Detail 주소로 옮긴다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    type Key = 'Alt' | 'Control' | 'Meta' | 'Shift';
    const combos: Key[][] = [['Control'], ['Meta'], ['Shift'], ['Alt'], ['Control', 'Shift', 'Alt']];
    for (const modifiers of combos) {
      await page.goto(page.url().replace(/#.*$/, '#/earn'));
      await page.waitForSelector('#view tbody tr.click');
      await page.locator('#view tbody tr.click').nth(1).locator('td').nth(1).click({ modifiers, position: { x: 2, y: 2 } });
      await page.waitForTimeout(50);
      assert.equal(await hash(page), '#/vault/VLT-002', modifiers.join('+'));
    }
    assert.deepEqual(errors, []);
  });
});

test('AC51 (Q42): 링크와 스위치 칸 밖의 행 영역을 가운데 버튼으로 누르면 현재 탭 주소가 그대로다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await watchClicks(page);
    for (const i of [0, 1, 2, 3, 4, 5, 6, 9]) {
      await page.locator('#view tbody tr.click').nth(1).locator('td').nth(i).click({ button: 'middle', position: { x: 2, y: 2 } });
      await page.waitForTimeout(50);
      assert.equal(await hash(page), '#/earn', `칸 ${i}`);
    }
    assert.deepEqual(errors, []);
  });
});

test('AC50 (Q39): Pending은 스위치 뒤 문서 순서이고 스위치 아래 줄에 보이며, 1280px에서 표가 가로로 넘치지 않는다', async () => {
  await withApp({ hash: '/earn', width: 1280 }, async ({ page, errors }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const base = m.state.data.requests[0];
      if (!base) throw new Error('예시 요청 없음');
      m.state.data.requests = [...m.state.data.requests, { ...base, id: 'REQ-X', target: 'VLT-001', status: 'In Review' }];
      m.refresh();
    }, M);
    for (const id of ['vdep-VLT-001', 'vexp-VLT-001']) {
      const r = await page.locator(`#${id}`).evaluate((sw) => {
        const td = sw.parentElement as HTMLElement;
        const pend = td.querySelector('.pend') as HTMLElement;
        const a = sw.getBoundingClientRect();
        const b = pend.getBoundingClientRect();
        return { after: (sw.compareDocumentPosition(pend) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0, below: b.top >= a.bottom - 0.5, text: pend.innerText };
      });
      assert.deepEqual(r, { after: true, below: true, text: 'Pending' }, id);
    }
    const [sw, cw] = await page.locator('#view .table-wrap').evaluate((e) => [e.scrollWidth, e.clientWidth]);
    assert.ok(sw <= cw, `${sw} > ${cw}`);
    assert.deepEqual(errors, []);
  });
});
