// BRW-001 Borrow › Position List — All 뷰 E2E 테스트. 탭, 요약 카드, 필터, 이동, 키보드, 폭을 실제 브라우저로 본다.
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

const hash = (page: Page): Promise<string> => page.evaluate(() => location.hash);
const histLen = (page: Page): Promise<number> => page.evaluate(() => history.length);
const h2 = (page: Page): Promise<string> => page.locator('#view .results h2').innerText();
const rowIds = (page: Page): Promise<string[]> => page.locator('#view tbody tr.click').evaluateAll((rs) => rs.map((r) => (r as HTMLElement).dataset['value'] ?? ''));
const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');
const selectedTab = (page: Page): Promise<string> => page.locator('#view [data-tab][aria-selected="true"]').innerText();
const docScrollX = (page: Page): Promise<number> => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const cardTexts = (page: Page): Promise<string[]> => page.locator('#view button.stat').evaluateAll((bs) => bs.map((b) => Array.from(b.children).map((c) => (c as HTMLElement).innerText).join(' ')));

async function mark(page: Page, sel: string): Promise<void> {
  await page.locator(sel).evaluate((e) => {
    (e as HTMLElement).dataset['old'] = '1';
  });
}
const marked = (page: Page, sel: string): Promise<boolean> => page.locator(sel).evaluate((e) => (e as HTMLElement).dataset['old'] === '1');

const EX2 = ['POS-0091', 'POS-0066', 'POS-0061', 'POS-0084', 'POS-0110', 'POS-0077', 'POS-0102', 'POS-0070'];
const EX1 = ['Safe 3 USDC 20,300', 'Normal 0 USDC 0', 'Caution 3 USDC 19,955', 'Liquidatable 1 USDC 2,700'];

test('AC1 EX1 EX2: ops, appr, co 모두 제목, Export CSV 1개, 탭 3개(All 선택), 요약 카드, 목록', async () => {
  await withApp({ hash: '/borrow' }, async ({ page, errors }) => {
    for (const role of ['ops', 'appr', 'co']) {
      await page.selectOption('#role', role);
      assert.equal(await page.locator('#view h1').innerText(), 'Borrow — Positions', role);
      assert.deepEqual(await page.locator('#view .page-head .acts button').allInnerTexts(), ['Export CSV']);
      assert.deepEqual(await page.locator('#view [data-tab]').allInnerTexts(), ['All', 'Maturity', 'Liquidation']);
      assert.equal(await selectedTab(page), 'All');
      assert.deepEqual(await cardTexts(page), EX1);
      assert.equal(await h2(page), 'Positions · 8');
      assert.deepEqual(await rowIds(page), EX2);
    }
    assert.deepEqual(errors, []);
  });
});

test('AC2 AC44: Maturity · Liquidation 탭은 replace로 주소를 바꾸고 머리 한 벌 + "Not built yet." 하나. All을 다시 누르면 All 뷰', async () => {
  await withApp({ hash: '/borrow' }, async ({ page, errors }) => {
    const len = await histLen(page);
    for (const tab of ['Maturity', 'Liquidation']) {
      await page.locator(`#view [data-tab="${tab}"]`).click();
      assert.equal(await hash(page), `#/borrow?tab=${tab}`);
      assert.equal(await histLen(page), len);
      assert.equal(await selectedTab(page), tab);
      assert.equal(await page.locator('#view h1').count(), 1);
      assert.equal(await page.locator('#view h1').innerText(), 'Borrow — Positions');
      assert.equal(await page.locator('#view [role="tablist"]').count(), 1);
      assert.deepEqual(await page.locator('#view .page-head .acts button').allInnerTexts(), ['Export CSV']);
      // BRW-002가 Maturity 본문을 채웠다. "Not built yet."은 Liquidation만 본다.
      if (tab === 'Liquidation') assert.deepEqual(await page.locator('#view > p.empty').allInnerTexts(), ['Not built yet.']);
      assert.equal(await page.locator('#view [data-filters]').count(), 0);
      await page.locator('#brw-csv').click();
      assert.equal(await page.locator('#toast').innerText(), 'CSV exported');
    }
    await page.locator('#view [data-tab="All"]').click();
    assert.equal(await hash(page), '#/borrow?tab=All');
    assert.equal(await histLen(page), len);
    assert.equal(await h2(page), 'Positions · 8');
    assert.deepEqual(errors, []);
  });
});

test('AC39: 세 탭 밖의 탭 값(대소문자 다름 포함)이면 All 뷰를 열고 주소를 replace로 고친다', async () => {
  await withApp({ hash: '/borrow?tab=maturity' }, async ({ page }) => {
    assert.equal(await hash(page), '#/borrow?tab=All');
    assert.equal(await selectedTab(page), 'All');
    assert.equal(await h2(page), 'Positions · 8');
    const len = await histLen(page);
    await page.evaluate(() => {
      location.hash = '#/borrow?tab=Nope';
    });
    await page.waitForFunction(() => location.hash === '#/borrow?tab=All');
    assert.equal(await histLen(page), len + 1);
    assert.equal(await selectedTab(page), 'All');
  });
});

test('AC3: 버튼은 Export CSV, 탭 3개, 요약 카드 4개뿐이고 Repay 등이 없다', async () => {
  await withApp({ hash: '/borrow' }, async ({ page }) => {
    const all = await page.locator('#view button').evaluateAll((bs) => bs.filter((b) => !b.classList.contains('stat')).map((b) => (b as HTMLElement).innerText));
    assert.deepEqual(all, ['Export CSV', 'All', 'Maturity', 'Liquidation']);
    assert.equal(await page.locator('#view button.stat').count(), 4);
    const t = await page.locator('#view').innerText();
    for (const w of ['Repay', 'Add collateral', 'Borrow more', 'Resend notice']) assert.ok(!t.includes(w), w);
  });
});

test('AC10 AC9 EX15 EX16: 카드를 누르면 Grade 선택 상자 값만 바뀌고 결과가 다시 그려진다. 카드 값은 그대로', async () => {
  await withApp({ hash: '/borrow' }, async ({ page, errors }) => {
    await page.locator('#binv').fill('investor');
    await page.selectOption('#bs', 'Active');
    await mark(page, '#bg');
    await page.locator('#view button.stat', { hasText: 'Caution' }).click();
    assert.equal(await page.locator('#bg').inputValue(), 'Caution');
    assert.equal(await page.locator('#binv').inputValue(), 'investor');
    assert.equal(await page.locator('#bs').inputValue(), 'Active');
    assert.equal(await marked(page, '#bg'), true);
    assert.equal(await h2(page), 'Positions · 3');
    assert.deepEqual(await rowIds(page), ['POS-0066', 'POS-0061', 'POS-0084']);
    assert.deepEqual(await cardTexts(page), EX1);
    await page.locator('#view button.stat', { hasText: 'Caution' }).click();
    assert.equal(await page.locator('#bg').inputValue(), 'Caution');
    assert.equal(await h2(page), 'Positions · 3');
    await page.locator('#view button.stat', { hasText: 'Normal' }).click();
    assert.equal(await page.locator('#bg').inputValue(), 'Normal');
    assert.equal(await h2(page), 'Positions · 0');
    assert.deepEqual(await page.locator('#view tbody tr').allInnerTexts(), ['No results']);
    assert.deepEqual(errors, []);
  });
});

test('AC40: 카드는 Tab으로 차례로 가고 Enter · Space로 누른다. 선택 상태 표시 없음, Grade 선택 상자 All로만 풀린다', async () => {
  await withApp({ hash: '/borrow' }, async ({ page }) => {
    await page.locator('#brw-csv').focus();
    for (let i = 0; i < 20 && !(await page.evaluate(() => document.activeElement?.classList.contains('stat') ?? false)); i++) await page.keyboard.press('Tab');
    const focused = (): Promise<string> => page.evaluate(() => (document.activeElement as HTMLElement).dataset['value'] ?? '');
    assert.equal(await focused(), 'Safe');
    await page.keyboard.press('Tab');
    assert.equal(await focused(), 'Normal');
    await page.keyboard.press('Tab');
    assert.equal(await focused(), 'Caution');
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#bg').inputValue(), 'Caution');
    assert.equal(await h2(page), 'Positions · 3');
    assert.equal(await focused(), 'Caution');
    await page.keyboard.press('Tab');
    assert.equal(await focused(), 'Liquidatable');
    await page.keyboard.press('Space');
    assert.equal(await page.locator('#bg').inputValue(), 'Liquidatable');
    assert.equal(await h2(page), 'Positions · 1');
    const attrs = await page.locator('#view button.stat').evaluateAll((bs) => bs.map((b) => [b.getAttribute('aria-pressed'), b.getAttribute('aria-selected'), b.className]));
    assert.deepEqual(attrs, Array(4).fill([null, null, 'stat link']));
    await page.selectOption('#bg', 'All');
    assert.equal(await h2(page), 'Positions · 8');
  });
});

test('AC11 AC35 AC43: 필터 5개, id, placeholder, 처음 값, maxlength 500', async () => {
  await withApp({ hash: '/borrow' }, async ({ page }) => {
    assert.deepEqual(await page.locator('#view [data-filters] label').allInnerTexts(), ['Position ID', 'Investor ID / Name', 'Market', 'Grade', 'Status']);
    const ids = await page.locator('#view [data-filters] input, #view [data-filters] select').evaluateAll((es) => es.map((e) => e.id));
    assert.deepEqual(ids, ['bq', 'binv', 'bm', 'bg', 'bs']);
    assert.equal(await page.locator('#bq').getAttribute('placeholder'), 'POS-');
    assert.equal(await page.locator('#binv').getAttribute('placeholder'), 'Search investor');
    for (const id of ['bq', 'binv']) {
      assert.equal(await page.locator(`#${id}`).inputValue(), '');
      assert.equal(await page.locator(`#${id}`).getAttribute('maxlength'), '500');
      await page.locator(`#${id}`).focus();
      await page.keyboard.insertText('x'.repeat(600));
      assert.equal((await page.locator(`#${id}`).inputValue()).length, 500);
    }
    await page.locator('#bq').fill('');
    await page.locator('#binv').fill('');
    for (const id of ['bm', 'bg', 'bs']) assert.equal(await page.locator(`#${id}`).inputValue(), 'All');
  });
});

test('AC12 AC18 EX11 EX30: 한 글자마다 결과만 다시 그리고 입력 칸 요소 · 포커스 · 커서가 유지된다. 앞뒤 공백 무시', async () => {
  await withApp({ hash: '/borrow' }, async ({ page, errors }) => {
    await mark(page, '#bq');
    await mark(page, '#view .stats');
    await page.locator('#bq').focus();
    await page.keyboard.type('pos-01');
    assert.equal(await h2(page), 'Positions · 2');
    assert.deepEqual(await rowIds(page), ['POS-0110', 'POS-0102']);
    assert.equal(await marked(page, '#bq'), true);
    assert.equal(await marked(page, '#view .stats'), true);
    assert.equal(await activeId(page), 'bq');
    assert.equal(await page.locator('#bq').evaluate((e) => (e as HTMLInputElement).selectionStart), 6);
    await page.locator('#bq').fill('  pos-01  ');
    assert.equal(await h2(page), 'Positions · 2');
    await page.locator('#bq').fill('   ');
    assert.equal(await h2(page), 'Positions · 8');
    assert.deepEqual(errors, []);
  });
});

test('AC13 EX12: Investor ID / Name으로 거른다', async () => {
  await withApp({ hash: '/borrow' }, async ({ page }) => {
    await page.locator('#binv').fill('investor c');
    assert.deepEqual(await rowIds(page), ['POS-0077', 'POS-0070']);
  });
});

test('AC14 AC18 EX13 EX14: Market 선택지와 선택. 선택 상자는 그대로이고 포커스가 남는다', async () => {
  await withApp({ hash: '/borrow' }, async ({ page }) => {
    assert.deepEqual(await page.locator('#bm option').allInnerTexts(), ['All', 'ACRED · 2026-10-31', 'tAAPL · 2026-12-31', 'ACRED · 2026-11-20', 'ACRED · 2026-12-09', 'ACRED · 2027-03-09', 'BUIDL · 2027-03-09']);
    await mark(page, '#bm');
    await page.locator('#bm').focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    assert.equal(await page.locator('#bm').inputValue(), 'ACRED · 2026-11-20');
    assert.deepEqual(await rowIds(page), ['POS-0066', 'POS-0061', 'POS-0070']);
    assert.equal(await activeId(page), 'bm');
    assert.equal(await marked(page, '#bm'), true);
  });
});

test('AC15 AC16 AC17 EX17 EX18: Grade, Status, 여러 필터 AND', async () => {
  await withApp({ hash: '/borrow' }, async ({ page }) => {
    await page.selectOption('#bs', 'Repaid');
    assert.deepEqual(await rowIds(page), ['POS-0070']);
    await page.selectOption('#bs', 'Active');
    await page.selectOption('#bg', 'Safe');
    await page.locator('#binv').fill('investor d');
    assert.deepEqual(await rowIds(page), ['POS-0102']);
    assert.equal(await h2(page), 'Positions · 1');
  });
});

test('AC41: IME 조합 중에는 거르지 않고 compositionend 뒤에 거른다. 입력 칸은 다시 만들지 않는다', async () => {
  await withApp({ hash: '/borrow' }, async ({ page }) => {
    await mark(page, '#binv');
    await page.evaluate(() => {
      const q = document.getElementById('binv') as HTMLInputElement;
      q.focus();
      q.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
      q.value = 'investor c';
      q.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }));
    });
    assert.equal(await h2(page), 'Positions · 8');
    await page.evaluate(() => {
      document.getElementById('binv')?.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: 'c' }));
    });
    assert.equal(await h2(page), 'Positions · 2');
    assert.equal(await marked(page, '#binv'), true);
  });
});

test('AC38: 필터를 바꾼 뒤 다른 메뉴를 다녀오면 필터 5개가 처음 값이다', async () => {
  await withApp({ hash: '/borrow' }, async ({ page }) => {
    await page.locator('#bq').fill('pos');
    await page.locator('#binv').fill('inv');
    await page.selectOption('#bm', 'ACRED · 2026-11-20');
    await page.locator('#view button.stat', { hasText: 'Caution' }).click();
    await page.selectOption('#bs', 'Active');
    await page.locator('#nav a[data-key="earn"]').click();
    await page.locator('#nav a[data-key="borrow"]').click();
    assert.equal(await page.locator('#bq').inputValue(), '');
    assert.equal(await page.locator('#binv').inputValue(), '');
    for (const id of ['bm', 'bg', 'bs']) assert.equal(await page.locator(`#${id}`).inputValue(), 'All');
    assert.equal(await h2(page), 'Positions · 8');
  });
});

test('AC20 AC25 AC27 AC31 EX3 EX6 EX7: 행 표시(Hold 배지, liquidated ×1, 오라클 배지, 강조)', async () => {
  await withApp({ hash: '/borrow' }, async ({ page }) => {
    const r91 = page.locator('#view tr[data-value="POS-0091"] td');
    assert.deepEqual(await r91.allInnerTexts(), ['POS-0091', 'INV-0201 · Investor B', 'Hold', 'ACRED · 12-09 · D-22', '520 · 4,742 USD', '2,700.00', '56.9%', '9.441 · 3.5%', 'Liquidatable', 'Active', '9.2%']);
    assert.equal(await page.locator('#view tr[data-value="POS-0091"]').getAttribute('class'), 'click hl-bad');
    assert.equal(await page.locator('#view tr[data-value="POS-0066"]').getAttribute('class'), 'click hl-warn');
    assert.equal(await page.locator('#view tr[data-value="POS-0084"] td').nth(9).innerText(), 'Active\nliquidated ×1');
    assert.equal(await page.locator('#view tr[data-value="POS-0084"] td .muted').innerText(), 'liquidated ×1');
    assert.deepEqual(await page.locator('#view tr[data-value="POS-0110"] td.c-grade .badge').allInnerTexts(), ['Safe', 'Price paused']);
    assert.deepEqual(await page.locator('#view tr[data-value="POS-0077"] td.c-grade .badge').allInnerTexts(), ['Safe', 'Price delayed']);
    // 강조 색은 행 배경과 LTV 글자에 적용된다(색 토큰)
    const bg = await page.locator('#view tr[data-value="POS-0091"] td').first().evaluate((e) => getComputedStyle(e).backgroundColor);
    const norm = await page.locator('#view tr[data-value="POS-0102"] td').first().evaluate((e) => getComputedStyle(e).backgroundColor);
    assert.notEqual(bg, norm);
    const w = await page.locator('#view tr[data-value="POS-0066"] td.c-ltv').evaluate((e) => getComputedStyle(e).fontWeight);
    assert.equal(w, '700');
  });
});

test('AC32: Position 링크 클릭, Tab+Enter, 행의 다른 곳 클릭은 #/position/<id>로 이동한다', async () => {
  await withApp({ hash: '/borrow' }, async ({ page, errors }) => {
    await page.locator('#view tr[data-value="POS-0066"] a').click();
    await page.waitForFunction(() => location.hash === '#/position/POS-0066');
    assert.equal(await page.locator('#view').innerText().then((t) => t.includes('Not built yet.')), true);
    await page.goBack();
    await page.waitForFunction(() => location.hash.startsWith('#/borrow'));
    await page.locator('#view tr[data-value="POS-0102"] a').focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => location.hash === '#/position/POS-0102');
    await page.goBack();
    await page.waitForFunction(() => location.hash.startsWith('#/borrow'));
    await page.locator('#view tr[data-value="POS-0110"] td').nth(5).click();
    assert.equal(await hash(page), '#/position/POS-0110');
    assert.deepEqual(errors, []);
  });
});

test('AC33: Export CSV를 누를 때마다 토스트 "CSV exported", 필터 · 목록 · 카드는 그대로', async () => {
  await withApp({ hash: '/borrow' }, async ({ page, errors }) => {
    await page.locator('#bq').fill('pos-01');
    await page.locator('#brw-csv').click();
    assert.equal(await page.locator('#toast').innerText(), 'CSV exported');
    await page.locator('#brw-csv').click();
    assert.equal(await page.locator('#toast').innerText(), 'CSV exported');
    assert.equal(await page.locator('#bq').inputValue(), 'pos-01');
    assert.equal(await h2(page), 'Positions · 2');
    assert.deepEqual(await cardTexts(page), EX1);
    assert.deepEqual(errors, []);
  });
});

test('AC42: 긴 id · inv · name은 줄바꿈 없이 말줄임하고 title에 전체 값', async () => {
  await withApp({ hash: '/borrow' }, async ({ page }) => {
    const long = 'X'.repeat(120);
    await page.evaluate(async ([u, l]) => {
      const m = (await import(u as string)) as { state: { data: { positions: Array<{ id: string; inv: string; name: string }> } }; refresh: () => void };
      const p = m.state.data.positions.find((x) => x.id === 'POS-0102');
      if (!p) throw new Error('no');
      p.id = `POS-${l}`;
      p.inv = `INV-${l}`;
      p.name = `N${l}`;
      m.refresh();
    }, ['/dist/app.js', long] as const);
    for (const [cls, full] of [['c-pos', `POS-${long}`], ['c-inv', `INV-${long} · N${long}`]] as const) {
      const td = page.locator(`#view tr[data-value="POS-${long}"] td.${cls}`);
      assert.equal(await td.getAttribute('title'), full);
      const r = await td.locator('.clip').evaluate((e) => ({ ws: getComputedStyle(e).whiteSpace, to: getComputedStyle(e).textOverflow, over: e.scrollWidth > e.clientWidth, h: e.getBoundingClientRect().height }));
      assert.equal(r.ws, 'nowrap');
      assert.equal(r.to, 'ellipsis');
      assert.equal(r.over, true);
      assert.ok(r.h < 24);
    }
    assert.ok((await docScrollX(page)) <= 0);
  });
});

for (const width of [1280, 400]) {
  test(`B10 B11: 폭 ${width}px에서 문서 가로 스크롤이 없고, 1280px에서는 표 영역 가로 스크롤과 잘린 칸이 없다`, async () => {
    await withApp({ hash: '/borrow', width }, async ({ page, errors }) => {
      assert.ok((await docScrollX(page)) <= 0);
      if (width === 1280) {
        const wrap = await page.locator('#view .table-wrap').evaluate((e) => e.scrollWidth - e.clientWidth);
        assert.ok(wrap <= 0, `표 영역 넘침 ${wrap}`);
        const clipped = await page.locator('#view .clip').evaluateAll((es) => es.filter((e) => e.scrollWidth > e.clientWidth + 1).length);
        assert.equal(clipped, 0);
      }
      assert.deepEqual(errors, []);
    });
  });
}
