// LST-001 검증 담당 E2E. 사용자 흐름(메뉴로 열기, 역할, 키보드)과 공통 기준 B10 B11 B12 B13 B14를 실제 브라우저로 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App, type OpenOptions } from './helpers.ts';

type Mod = typeof import('../web/app.ts');
const M = '/dist/app.js';

async function withApp(opts: OpenOptions, fn: (app: App) => Promise<void>): Promise<void> {
  const app = await openApp(opts);
  await app.page.evaluate('globalThis.__name = globalThis.__name || ((f) => f);');
  try {
    await fn(app);
  } finally {
    await app.close();
  }
}

const h1 = (page: Page): Promise<string> => page.locator('#view h1').innerText();

/** 데이터에 EX2(대기 settings 요청 추가)와 EX11(BUIDL 제거 대기)을 더하고 다시 그린다. */
async function addPending(page: Page): Promise<void> {
  await page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    const reqs = m.state.data.requests as unknown as Array<Record<string, unknown>>;
    reqs.push({ id: 'REQ-L-0013', type: 'settings', target: 'Fees', summary: 'Borrower Fee 0.50% → 0.60%', status: 'In Review' });
    reqs.push({ id: 'REQ-L-0015', type: 'collat_remove', target: 'BUIDL', summary: 'Remove BUIDL', payload: { a: 'BUIDL' }, status: 'In Review' });
    m.refresh();
  }, M);
}

function contrasts(page: Page, selector: string): Promise<Array<[string, number]>> {
  const script = `(() => {
    const rgb = (s) => { const m = /rgba?\\(([^)]+)\\)/.exec(s); const p = (m ? m[1] : '0,0,0,0').split(',').map((x) => Number(x.trim())); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
    const f = (v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
    const lum = (c) => 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
    const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c[3] > 0) return c; } return [255, 255, 255, 1]; };
    return [...document.querySelectorAll(${JSON.stringify(selector)})].filter((el) => el.innerText.trim() !== '').map((el) => {
      const a = lum(rgb(getComputedStyle(el).color));
      const b = lum(bgOf(el));
      return [el.innerText.slice(0, 40), (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)];
    });
  })()`;
  return page.evaluate(script) as Promise<Array<[string, number]>>;
}

test('AC1 AC3 AC6 AC11 AC13 AC15 AC17 AC18 AC19 EX1 EX5~EX8 EX13 EX15 EX17 EX18: 메뉴로 Lending Settings를 열면 SAMPLE 값이 보인다', async () => {
  await withApp({}, async ({ page, errors }) => {
    await page.locator('#nav a', { hasText: 'Lending Settings' }).click();
    assert.equal(await page.evaluate(() => location.hash), '#/settings');
    assert.equal(await page.locator('#crumb').innerText(), 'Home / Lending Settings');
    assert.equal(await h1(page), 'Lending Settings');
    assert.deepEqual(await page.locator('#view .banner').allInnerTexts(), ['Pending REQ-L-0012 · ACRED Alert 2 52% → 50% — only ACRED LTV steps is locked until it is resolved']);
    const rows = await page.locator('#view .lst-collat tbody tr').evaluateAll((trs) => trs.map((tr) => [...tr.querySelectorAll('td')].map((td) => (td as HTMLElement).innerText.trim())));
    assert.deepEqual(rows, [
      ['ACRED', 'DAP-issued', '40%', '45%', '52%', '4 · lowest LLTV 55%', 'Approved', 'Remove'],
      ['BUIDL', 'External · Securitize', '35%', '40%', '46%', '1 · lowest LLTV 50%', 'Approved', 'Remove'],
      ['tAAPL', 'DAP-issued', '40%', '45%', '50%', '1 · lowest LLTV 55%', 'Approved', 'Remove'],
    ]);
    const rates = await page.locator('#view .lst-fees tbody tr td:nth-child(2)').allInnerTexts();
    assert.deepEqual(rates, ['0.50%', '0.00% · not charged for now']);
    const fees = await page.locator('#view .lst-fees .kv').innerText();
    assert.match(fees, /Fee recipient\s*0x7d1e…a930/);
    assert.match(fees, /Wallet\s*DAP Fee Wallet 1 · BitGo/);
    const mins = await page.locator('#view .lst-mins').innerText();
    assert.match(mins, /Min Borrow Amount\s*1,000 USDC/);
    assert.match(mins, /Min Lend Amount\s*10,000 USDC/);
    assert.equal(await page.locator('#view .lst-hist h2').innerText(), 'Change history · 3');
    const ids = await page.locator('#view .lst-hist tbody tr td:nth-child(2)').allInnerTexts();
    assert.deepEqual(ids, ['REQ-L-0011', 'REQ-L-0009', 'REQ-L-0006']);
    assert.ok(!(await page.locator('#view').innerText()).includes('Borrow limits'));
    assert.deepEqual(errors, []);
  });
});

test('6절 권한: ops, appr, co는 같은 화면을 보고, lp는 Lending Settings를 열 수 없다', async () => {
  await withApp({ hash: '/settings' }, async ({ page, errors }) => {
    const views: string[] = [];
    for (const role of ['ops', 'appr', 'co']) {
      await page.selectOption('#role', role);
      await page.evaluate(() => (location.hash = '#/settings'));
      await page.waitForTimeout(50);
      assert.equal(await h1(page), 'Lending Settings', role);
      views.push(await page.locator('#view').innerHTML());
    }
    assert.equal(views[1], views[0]);
    assert.equal(views[2], views[0]);
    await page.selectOption('#role', 'lp');
    await page.evaluate(() => (location.hash = '#/settings'));
    await page.waitForTimeout(50);
    assert.notEqual(await h1(page), 'Lending Settings');
    assert.equal(await page.locator('#nav a', { hasText: 'Lending Settings' }).count(), 0);
    assert.deepEqual(errors, []);
  });
});

test('B13 AC2 AC7 AC13: Tab만으로 세 종류 버튼에 닿고 Enter를 눌러도 화면이 바뀌지 않는다', async () => {
  await withApp({ hash: '/settings' }, async ({ page, errors }) => {
    const want = ['lst-request-change', 'lst-add-collateral', 'lst-remove-1', 'lst-remove-2', 'lst-remove-3'];
    const seen: string[] = [];
    await page.locator('body').focus();
    for (let i = 0; i < 80 && seen.length < want.length; i++) {
      await page.keyboard.press('Tab');
      const id = await page.evaluate(() => document.activeElement?.id ?? '');
      if (want.includes(id) && !seen.includes(id)) seen.push(id);
    }
    assert.deepEqual(seen, want);
    const before = await page.locator('#view').innerHTML();
    for (const id of want) {
      await page.locator(`#${id}`).focus();
      await page.keyboard.press('Enter');
    }
    assert.equal(await page.locator('#view').innerHTML(), before);
    assert.equal(await page.evaluate(() => location.hash), '#/settings');
    assert.deepEqual(errors, []);
  });
});

test('B14 AC30: 라이트·다크에서 화면 글자(배너, 배지, 표, 설명 문구)의 명도 대비 4.5:1 이상', async () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    await withApp({ hash: '/settings', colorScheme }, async ({ page, errors }) => {
      await addPending(page);
      await page.mouse.move(0, 0);
      const sels = ['#view h1', '#view h2', '#view .banner', '#view th', '#view td', '#view .badge', '#view .muted', '#view .kv-row .k', '#view .kv-row .v', '#view button'];
      for (const sel of sels) {
        for (const [t, r] of await contrasts(page, sel)) assert.ok(r >= 4.5, `${colorScheme} ${sel} "${t}" 대비 ${r.toFixed(2)}`);
      }
      assert.deepEqual(errors, []);
    });
  }
});

test('B10 B12: 1280px에서 배너 2개와 제거 대기 행이 있어도 #view 안 요소가 잘리거나 넘치지 않는다', async () => {
  await withApp({ hash: '/settings', width: 1280 }, async ({ page, errors }) => {
    await addPending(page);
    assert.equal(await page.locator('#view .banner').count(), 2);
    const over = await page.evaluate(() =>
      [...document.querySelectorAll('#view *')]
        .filter((e) => {
          const h = e as HTMLElement;
          return h.clientWidth > 0 && h.scrollWidth > h.clientWidth + 1;
        })
        .map((e) => `${e.tagName}.${(e as HTMLElement).className}`),
    );
    assert.deepEqual(over, []);
    const docOver = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert.ok(docOver <= 0, `문서 넘침 ${docOver}px`);
    assert.deepEqual(errors, []);
  });
});

test('B11 B12: 400px에서 배너 2개와 제거 대기 행이 있어도 문서 전체에 가로 스크롤이 없다', async () => {
  await withApp({ hash: '/settings', width: 400 }, async ({ page, errors }) => {
    await addPending(page);
    assert.equal(await page.locator('#view .banner').count(), 2);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert.ok(over <= 0, `넘침 ${over}px`);
    const rows = await page.locator('#view .lst-collat tbody tr').evaluateAll((trs) => trs.map((tr) => (tr.querySelector('td:nth-child(7)') as HTMLElement).innerText.trim()));
    assert.deepEqual(rows, ['Approved', 'Removal pending', 'Approved']);
    assert.deepEqual(errors, []);
  });
});
