// MKT-001 스펙 변경(Q16–Q27 답 반영) E2E 테스트. 새로 정해진 AC50~AC53, AC55, AC56을 실제 브라우저로 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App, type OpenOptions } from './helpers.ts';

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
const histLen = (page: Page): Promise<number> => page.evaluate(() => history.length);
const h2 = (page: Page): Promise<string> => page.locator('#view .results h2').innerText();

/** 토큰 값을 계산된 색으로 바꾼다. */
function tokenColor(page: Page, token: string): Promise<string> {
  return page.evaluate((t) => {
    const probe = document.createElement('div');
    probe.style.color = `var(${t})`;
    document.body.appendChild(probe);
    const c = getComputedStyle(probe).color;
    probe.remove();
    return c;
  }, token);
}

/** EX20처럼 MKT-0909 등록 요청(In Review)을 더하고, EX25처럼 MKT-1120 대상 요청을 더한다. */
async function addPending(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const app = (await import('/dist/app.js' as string)) as typeof import('../web/app.ts');
    const base = app.state.data.requests[0]!;
    app.state.data.requests.push({ ...base, id: 'REQ-T1', type: 'mkt_register', target: 'MKT-0909', payload: { id: 'MKT-0909' } as never, status: 'In Review' });
    app.state.data.requests.push({ ...base, id: 'REQ-T2', type: 'settings', target: 'MKT-1120', status: 'In Review' });
    app.refresh();
  });
}

test('AC50 5.2: 버튼 id mkt-register, Active 행 스위치의 id와 접근 이름', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    assert.equal(await page.locator('#mkt-register').innerText(), '+ Register market');
    assert.equal(await page.locator('#mq').getAttribute('placeholder'), '0x…');
    const blk = page.locator('#mblk-MKT-1120');
    const exp = page.locator('#mexp-MKT-1120');
    assert.equal(await blk.getAttribute('aria-label'), 'New Borrow Blocked · MKT-1120');
    assert.equal(await exp.getAttribute('aria-label'), 'Exposed · MKT-1120');
    assert.equal(await page.getByRole('switch', { name: 'New Borrow Blocked · MKT-1120' }).count(), 1);
    assert.equal(await page.getByRole('switch', { name: 'Exposed · MKT-1120' }).count(), 1);
    assert.equal(await page.locator('#mblk-MKT-1031').count(), 0);
    assert.deepEqual(errors, []);
  });
});

test('AC51 AC54 EX20: Pending이 아닌 행은 포인터와 --head hover 배경, Pending 행은 둘 다 없다(라이트 · 다크)', async () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    await withApp({ hash: '/markets', colorScheme }, async ({ page, errors }) => {
      await addPending(page);
      assert.equal(await h2(page), 'Markets · 7');
      const head = await page.evaluate(() => {
        const probe = document.createElement('div');
        probe.style.background = 'var(--head)';
        document.body.appendChild(probe);
        const c = getComputedStyle(probe).backgroundColor;
        probe.remove();
        return c;
      });
      for (const id of ['MKT-1209', 'MKT-T1231']) {
        const row = page.locator(`#view tr[data-value="${id}"]`);
        await row.locator('td').nth(4).hover();
        const tds = await row.locator('td').evaluateAll((xs) => xs.map((td) => ({ cursor: getComputedStyle(td).cursor, bg: getComputedStyle(td).backgroundColor })));
        for (const td of tds) {
          assert.equal(td.cursor, 'pointer', `${colorScheme} ${id}`);
          assert.equal(td.bg, head, `${colorScheme} ${id}`);
        }
      }
      const pend = page.locator('#view tbody tr').nth(6);
      assert.equal(await pend.getAttribute('class'), null);
      await page.mouse.move(0, 0);
      const before = await pend.locator('td').first().evaluate((td) => getComputedStyle(td).backgroundColor);
      await pend.locator('td').nth(4).hover();
      const tds = await pend.locator('td').evaluateAll((xs) => xs.map((td) => ({ cursor: getComputedStyle(td).cursor, bg: getComputedStyle(td).backgroundColor })));
      for (const td of tds) {
        assert.notEqual(td.cursor, 'pointer', colorScheme);
        assert.notEqual(td.bg, head, colorScheme);
        assert.equal(td.bg, before, colorScheme);
      }
      assert.deepEqual(errors, []);
    });
  }
});

test('AC52 EX20 EX25: "Pending" 잠금 글자는 칸 내용 뒤 공백 하나, warn 색 · 11px · 굵게 · 왼쪽 여백 6px', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    await addPending(page);
    assert.equal(await page.locator('#view tbody tr').nth(6).locator('td').nth(7).innerText(), '— Pending');
    assert.equal(await page.locator('#view tr[data-value="MKT-1120"] td').nth(7).innerText(), 'Off Pending');
    const warn = await tokenColor(page, '--warn');
    const pends = page.locator('#view .pend');
    assert.equal(await pends.count(), 2);
    for (const s of await pends.evaluateAll((xs) => xs.map((x) => {
      const c = getComputedStyle(x);
      return { color: c.color, size: c.fontSize, weight: c.fontWeight, ml: c.marginLeft };
    }))) {
      assert.deepEqual(s, { color: warn, size: '11px', weight: '700', ml: '6px' });
    }
    assert.deepEqual(errors, []);
  });
});

test('AC53(1): 고른 담보가 데이터에서 사라지면 화면은 Collateral을 All로 보고 거른다', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    await page.locator('#mc').selectOption('BUIDL');
    assert.equal(await h2(page), 'Markets · 1');
    await page.evaluate(async () => {
      const app = (await import('/dist/app.js' as string)) as typeof import('../web/app.ts');
      const ms = app.state.data.markets;
      for (let i = ms.length - 1; i >= 0; i--) if (ms[i]!.col === 'BUIDL') ms.splice(i, 1);
      app.refresh();
    });
    assert.equal(await page.locator('#mc').inputValue(), 'All');
    assert.equal(await h2(page), 'Markets · 5');
    assert.deepEqual(errors, []);
  });
});

test('AC55: 1280px 기본 입력에서 표가 .table-wrap 안에 가로 스크롤 없이 들어가고 칸 모양이 정해진 값이다', async () => {
  await withApp({ hash: '/markets', width: 1280 }, async ({ page, errors }) => {
    const wrap = page.locator('#view .mkt-card .table-wrap');
    assert.equal(await wrap.count(), 1);
    const sz = await wrap.evaluate((w) => ({ sw: w.scrollWidth, cw: w.clientWidth }));
    assert.ok(sz.sw <= sz.cw, `${sz.sw} > ${sz.cw}`);
    const tds = await page.locator('#view .mkt-card tbody td').evaluateAll((xs) => xs.map((x) => {
      const c = getComputedStyle(x);
      return { size: c.fontSize, pad: `${c.paddingTop} ${c.paddingRight} ${c.paddingBottom} ${c.paddingLeft}` };
    }));
    for (const td of tds) assert.deepEqual(td, { size: '12px', pad: '8px 6px 8px 6px' });
    const ths = await page.locator('#view .mkt-card th').evaluateAll((xs) => xs.map((x) => getComputedStyle(x).whiteSpace));
    for (const ws of ths) assert.equal(ws, 'normal');
    for (const n of [1, 3, 5]) {
      const cs = await page.locator('#view .mkt-card tbody tr').first().locator('td').nth(n).evaluate((x) => ({ ws: getComputedStyle(x).whiteSpace, min: getComputedStyle(x).minWidth }));
      assert.deepEqual(cs, { ws: 'normal', min: '90px' }, String(n));
    }
    const badges = await page.locator('#view .mkt-card td.c-oracle .badge').evaluateAll((xs) => xs.map((x) => getComputedStyle(x).whiteSpace));
    assert.ok(badges.length > 0);
    for (const ws of badges) assert.equal(ws, 'nowrap');
    const link = await page.locator('#view a[href="#/market/MKT-1209"]').evaluate((a) => ({
      color: getComputedStyle(a).color,
      tdColor: getComputedStyle(a.closest('td')!).color,
      deco: getComputedStyle(a).textDecorationLine,
    }));
    assert.equal(link.color, link.tdColor);
    assert.equal(link.deco, 'underline');
    assert.deepEqual(errors, []);
  });
});

/** 클릭이 끝난 뒤(앱의 document 처리 다음) 기본 동작이 막혔는지 기록한다. */
async function watchDefault(page: Page): Promise<void> {
  await page.evaluate(() => {
    const w = window as unknown as { __prevented: boolean[] };
    w.__prevented = [];
    const rec = (e: Event): void => {
      w.__prevented.push(e.defaultPrevented);
    };
    window.addEventListener('click', rec);
    window.addEventListener('keydown', rec);
  });
}
const prevented = (page: Page): Promise<boolean[]> => page.evaluate(() => (window as unknown as { __prevented: boolean[] }).__prevented);

test('AC56(1)~(4): 링크를 Alt, 수정 키 둘 이상, (macOS) Ctrl과 누르거나 Ctrl · Shift + Enter면 앱은 행 이동을 일으키지 않고 기본 동작에 맡긴다', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    page.context().on('page', (p) => {
      void p.close();
    });
    const target = '#/market/MKT-1209';
    const link = page.locator(`a[href="${target}"]`);
    type Mod = 'Alt' | 'Control' | 'Meta' | 'Shift';
    const cases: Array<{ name: string; act: () => Promise<void> }> = [
      { name: 'Alt', act: () => link.click({ modifiers: ['Alt'] }) },
      { name: 'Control+Shift', act: () => link.click({ modifiers: ['Control', 'Shift'] as Mod[] }) },
      { name: 'Control+Alt', act: () => link.click({ modifiers: ['Control', 'Alt'] as Mod[] }) },
      { name: 'Shift+Alt', act: () => link.click({ modifiers: ['Shift', 'Alt'] as Mod[] }) },
      ...(process.platform === 'darwin' ? [{ name: 'mac Control', act: () => link.click({ modifiers: ['Control'] as Mod[] }) }] : []),
      { name: 'Control+Enter', act: async () => { await link.focus(); await page.keyboard.press('Control+Enter'); } },
      { name: 'Shift+Enter', act: async () => { await link.focus(); await page.keyboard.press('Shift+Enter'); } },
    ];
    for (const c of cases) {
      if ((await hash(page)) !== '#/markets') {
        await page.evaluate(() => {
          location.hash = '#/markets';
        });
        await page.waitForFunction(() => location.hash === '#/markets' && document.querySelector('a[href="#/market/MKT-1209"]') !== null);
      }
      await watchDefault(page);
      const len = await histLen(page);
      await c.act();
      await page.waitForTimeout(150);
      // 앱은 기본 동작을 막지 않는다.
      for (const p of await prevented(page)) assert.equal(p, false, c.name);
      // 앱이 행 이동을 더하지 않는다: 현재 탭은 그대로이거나 브라우저 링크 이동 한 번뿐이다.
      const h = await hash(page);
      assert.ok(h === '#/markets' || h === target, `${c.name} ${h}`);
      assert.ok((await histLen(page)) <= len + 1, c.name);
    }
    assert.deepEqual(errors, []);
  });
});

test('AC56(5): 링크 밖 행 영역을 수정 키와 함께 누르면 수정 키와 무관하게 현재 탭에서 Market Detail 주소로 간다', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    page.context().on('page', (p) => {
      void p.close();
    });
    const mods: ReadonlyArray<ReadonlyArray<'Alt' | 'Control' | 'Meta' | 'Shift'>> = [['Control'], ['Shift'], ['Alt'], ['Meta'], ['Control', 'Shift']];
    for (const modifiers of mods) {
      await page.locator('#view tr[data-value="MKT-1209"] td').nth(4).click({ modifiers: [...modifiers] });
      await page.waitForFunction(() => location.hash === '#/market/MKT-1209');
      await page.goBack();
      await page.waitForFunction(() => location.hash === '#/markets' && document.querySelector('#view tr[data-value="MKT-1209"]') !== null);
    }
    assert.deepEqual(errors, []);
  });
});

test('AC56(6): 행 영역을 가운데 버튼으로 누르면 현재 탭의 해시가 바뀌지 않는다', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    const len = await histLen(page);
    await page.locator('#view tr[data-value="MKT-1209"] td').nth(4).click({ button: 'middle' });
    await page.waitForTimeout(150);
    assert.equal(await hash(page), '#/markets');
    assert.equal(await histLen(page), len);
    assert.deepEqual(errors, []);
  });
});
