// BRW-001 스펙 변경(Q25~Q31 답변 반영) E2E 테스트. 카드 누름 뒤 포커스, 버튼 id, 선택지에 없는 Market 값, 칸 폭, LTV 굵기를 실제 브라우저로 본다.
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

const h2 = (page: Page): Promise<string> => page.locator('#view .results h2').innerText();
const rowIds = (page: Page): Promise<string[]> => page.locator('#view tbody tr.click').evaluateAll((rs) => rs.map((r) => (r as HTMLElement).dataset['value'] ?? ''));
const docScrollX = (page: Page): Promise<number> => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const focusedCard = (page: Page): Promise<string> =>
  page.evaluate(() => {
    const a = document.activeElement as HTMLElement | null;
    return a && a.classList.contains('stat') ? (a.dataset['value'] ?? '') : '';
  });

/** 화면의 요소마다 표시를 달아 다시 만들어졌는지 본다. */
async function markAll(page: Page, sels: readonly string[]): Promise<void> {
  for (const sel of sels)
    await page.locator(sel).evaluateAll((es) => {
      for (const e of es) (e as HTMLElement).dataset['old'] = '1';
    });
}
const allMarked = (page: Page, sel: string): Promise<boolean> =>
  page.locator(sel).evaluateAll((es) => es.length > 0 && es.every((e) => (e as HTMLElement).dataset['old'] === '1'));

/** 앱 상태 데이터를 바꾸고 다시 그린다. */
async function mutate(page: Page, body: string): Promise<void> {
  await page.evaluate(
    async ([u, b]) => {
      const m = (await import(u as string)) as { state: { data: unknown }; refresh: () => void };
      new Function('data', b as string)(m.state.data);
      m.refresh();
    },
    ['/dist/app.js', body] as const,
  );
}

test('AC45: 카드를 Enter · Space · 마우스로 눌러도 카드 버튼은 그대로이고 포커스가 누른 카드에 남는다. 바뀌는 것은 #bg 값과 결과 영역뿐', async () => {
  await withApp({ hash: '/borrow' }, async ({ page, errors }) => {
    await page.locator('#bq').fill('pos');
    await page.locator('#binv').fill('inv');
    await page.selectOption('#bs', 'Active');
    const keep = ['#view h1', '#view [role="tablist"]', '#brw-csv', '#view button.stat', '#view [data-filters]', '#bq', '#binv', '#bm', '#bg', '#bs'];
    await markAll(page, keep);
    const press = [
      ['Caution', async (): Promise<void> => page.keyboard.press('Enter')],
      ['Liquidatable', async (): Promise<void> => page.keyboard.press('Space')],
      ['Safe', async (): Promise<void> => page.locator('#view button.stat[data-value="Safe"]').click()],
    ] as const;
    for (const [grade, act] of press) {
      await page.locator(`#view button.stat[data-value="${grade}"]`).focus();
      await page.locator('#view .results').evaluate((e) => {
        (e.querySelector('h2') as HTMLElement).dataset['before'] = '1';
      });
      await act();
      assert.equal(await focusedCard(page), grade, grade);
      assert.equal(await page.locator('#bg').inputValue(), grade);
      for (const sel of keep) assert.equal(await allMarked(page, sel), true, `${grade} ${sel}`);
      assert.equal(await page.locator('#bq').inputValue(), 'pos');
      assert.equal(await page.locator('#binv').inputValue(), 'inv');
      assert.equal(await page.locator('#bm').inputValue(), 'All');
      assert.equal(await page.locator('#bs').inputValue(), 'Active');
      // 결과 영역(표 제목과 표)은 다시 그려진다
      assert.equal(await page.locator('#view .results h2[data-before]').count(), 0, grade);
    }
    assert.equal(await h2(page), 'Positions · 3');
    assert.deepEqual(await rowIds(page), ['POS-0110', 'POS-0077', 'POS-0102']);
    assert.deepEqual(errors, []);
  });
});

test('AC46: All, Maturity, Liquidation 탭 모두 [Export CSV] 버튼의 id는 brw-csv', async () => {
  for (const tab of ['All', 'Maturity', 'Liquidation']) {
    await withApp({ hash: `/borrow?tab=${tab}` }, async ({ page }) => {
      assert.deepEqual(await page.locator('#view .page-head .acts button').evaluateAll((bs) => bs.map((b) => [b.id, (b as HTMLElement).innerText])), [['brw-csv', 'Export CSV']], tab);
    });
  }
});

test('AC47: 고른 마켓이 데이터 변경으로 사라지면 Market · Grade · Status를 All로 보고 텍스트 필터는 그대로 적용한다', async () => {
  await withApp({ hash: '/borrow' }, async ({ page, errors }) => {
    await page.selectOption('#bm', 'ACRED · 2026-11-20');
    await page.selectOption('#bs', 'Active');
    await page.selectOption('#bg', 'Caution');
    assert.deepEqual(await rowIds(page), ['POS-0066', 'POS-0061']);
    await page.locator('#bq').fill('pos-00');
    assert.deepEqual(await rowIds(page), ['POS-0066', 'POS-0061']);
    await mutate(page, "for (const m of data.markets) if (m.mat === '2026-11-20') m.status = 'Unregistered';");
    assert.deepEqual(await rowIds(page), ['POS-0091', 'POS-0066', 'POS-0061', 'POS-0084', 'POS-0077', 'POS-0070']);
    assert.equal(await h2(page), 'Positions · 6');
    assert.equal(await page.locator('#bq').inputValue(), 'pos-00');
    assert.deepEqual(errors, []);
  });
});

test('AC48: 말줄임 칸 최대 폭 Position 90px · Investor 150px · Market 150px, Collateral · Liq. price · Grade 칸은 줄바꿈 허용, 배지는 줄바꿈 없음', async () => {
  await withApp({ hash: '/borrow', width: 1280 }, async ({ page }) => {
    for (const [cls, w] of [['c-pos', '90px'], ['c-inv', '150px'], ['c-mkt', '150px']] as const) {
      const ws = await page.locator(`#view td.${cls} .clip`).evaluateAll((es) => es.map((e) => getComputedStyle(e).maxWidth));
      assert.ok(ws.length > 0 && ws.every((x) => x === w), `${cls} ${ws.join(',')}`);
    }
    for (const cls of ['c-coll', 'c-liq', 'c-grade']) {
      const ws = await page.locator(`#view td.${cls}`).evaluateAll((es) => es.map((e) => getComputedStyle(e).whiteSpace));
      assert.ok(ws.length > 0 && ws.every((x) => x === 'normal'), `${cls} ${ws.join(',')}`);
    }
    const bws = await page.locator('#view td.c-grade .badge').evaluateAll((es) => es.map((e) => getComputedStyle(e).whiteSpace));
    assert.ok(bws.length > 0 && bws.every((x) => x === 'nowrap'));
    // 1280px에서 SAMPLE 표는 가로 스크롤 없이 표 영역에 들어온다
    assert.ok((await page.locator('#view .table-wrap').evaluate((e) => e.scrollWidth - e.clientWidth)) <= 0);
    assert.ok((await docScrollX(page)) <= 0);
  });
});

test('AC48: 긴 값이 오면 말줄임 칸은 최대 폭을 넘지 않고, 표는 .table-wrap 안에서만 가로로 스크롤된다', async () => {
  await withApp({ hash: '/borrow', width: 1280 }, async ({ page, errors }) => {
    const long = 'X'.repeat(200);
    await mutate(page, `const p = data.positions.find((x) => x.id === 'POS-0102'); p.id = 'POS-${long}'; p.name = 'N${long}'; p.debt = 123456789012345678; p.qty = 987654321098765;`);
    for (const [cls, max] of [['c-pos', 90], ['c-inv', 150], ['c-mkt', 150]] as const) {
      const w = await page.locator(`#view td.${cls} .clip`).evaluateAll((es) => Math.max(...es.map((e) => e.getBoundingClientRect().width)));
      assert.ok(w <= max + 0.5, `${cls} ${w}`);
    }
    const over = await page.locator('#view .table-wrap').evaluate((e) => e.scrollWidth - e.clientWidth);
    assert.ok(over > 0, `표 영역 넘침 ${over}`);
    assert.ok((await docScrollX(page)) <= 0);
    assert.deepEqual(errors, []);
  });
});

test('AC31: Liquidatable · Caution 행의 LTV 칸 글자 굵기는 700, 다른 행은 700이 아니다', async () => {
  await withApp({ hash: '/borrow' }, async ({ page }) => {
    const weights = await page.locator('#view tbody tr.click').evaluateAll((rs) =>
      rs.map((r) => [(r as HTMLElement).dataset['value'] ?? '', r.className, getComputedStyle(r.querySelector('td.c-ltv') as Element).fontWeight]),
    );
    let strong = 0;
    for (const [id, cls, w] of weights) {
      if (cls?.includes('hl-bad') || cls?.includes('hl-warn')) {
        strong++;
        assert.equal(w, '700', id);
      } else assert.notEqual(w, '700', id);
    }
    assert.equal(strong, 4);
  });
});
