// LST-003 검증 담당 E2E 테스트. 키보드만으로 하는 제출(B13), 승인 화면을 거친 반영 흐름(EX13 · EX14 · EX38 · EX39),
// 두 테마 대비(B14), 연달아 누름, Reason 500자, BUIDL · tAAPL 배너를 실제 브라우저로 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App, type OpenOptions } from './helpers.ts';

type Mod = typeof import('../web/app.ts');
const M = '/dist/app.js';

async function withApp(opts: OpenOptions, fn: (app: App) => Promise<void>): Promise<void> {
  const app = await openApp({ hash: '/settings', ...opts });
  const shim = 'globalThis.__name = globalThis.__name || ((f) => f);';
  await app.page.addInitScript(shim);
  await app.page.evaluate(shim);
  try {
    await fn(app);
  } finally {
    await app.close();
  }
}

interface Data {
  requests: Array<{ id: string; type: string; target: string; summary: string; payload: Record<string, unknown>; by: string; status: string }>;
  audit: Array<{ who: string; action: string }>;
  seq: { req: number };
  collat: Array<Record<string, unknown>>;
  markets: Array<{ id: string; blocked: boolean }>;
  setHist: Array<{ id: string; item: string; chg: string; by: string; ap: string; from: string }>;
}
async function data(page: Page): Promise<Data> {
  return page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    return JSON.parse(JSON.stringify(m.state.data)) as Data;
  }, M);
}
const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');
const toastText = (page: Page): Promise<string> => page.evaluate(() => document.getElementById('toast')?.textContent ?? '');
const modalCount = (page: Page): Promise<number> => page.locator('#modal-root .modal').count();

async function go(page: Page, h: string, sel: string): Promise<void> {
  await page.evaluate((x) => {
    location.hash = x;
  }, h);
  await page.waitForSelector(sel);
}

/** 승인 담보 표의 행: [Collateral, Status, [Remove] 유무]. */
async function collatRows(page: Page): Promise<Array<[string, string, boolean]>> {
  return page.evaluate(() =>
    [...document.querySelectorAll('#view .lst-collat tbody tr')].map((tr) => {
      const td = [...tr.querySelectorAll('td')];
      return [td[0]?.textContent ?? '', td[6]?.textContent ?? '', tr.querySelector('[data-action="lst-remove-collateral"]') !== null] as [string, string, boolean];
    }),
  );
}

/** 지금 역할로 승인 화면에서 확인 항목을 모두 체크하고 [Approve]를 누른다. */
async function approveUi(page: Page, id: string): Promise<void> {
  await page.selectOption('#role', 'co');
  await go(page, `#/review/${id}`, '#rv-approve');
  for (const el of await page.locator('#view input[id^="rv-ck-"]').all()) await el.check();
  await page.click('#rv-approve');
}

async function submitAddUi(page: Page, v: { a: string; type: string; issuer?: string; oracle: string; max: string; a1: string; a2: string }): Promise<void> {
  await page.locator('#lst-add-collateral').click();
  await page.waitForSelector('#modal-root #ca');
  await page.locator('#ca').fill(v.a);
  await page.locator('#ct').selectOption(v.type);
  if (v.issuer !== undefined) await page.locator('#ci').fill(v.issuer);
  await page.locator('#co').fill(v.oracle);
  await page.locator('#cm').fill(v.max);
  await page.locator('#c1').fill(v.a1);
  await page.locator('#c2').fill(v.a2);
  await page.locator('#ca-submit').click();
}

async function submitRemoveUi(page: Page, removeId: string, reason: string): Promise<void> {
  await page.locator(`#${removeId}`).click();
  await page.waitForSelector('#modal-root #cr');
  await page.locator('#cr').fill(reason);
  await page.locator('#cr-submit').click();
}

test('B13 AC1 AC6 AC11 AC41 EX1: 키보드만으로 Add collateral 모달을 열고 채워 제출한다', async () => {
  await withApp({}, async ({ page, errors }) => {
    await page.locator('#lst-add-collateral').focus();
    await page.keyboard.press('Enter');
    await page.waitForSelector('#modal-root #ca');
    assert.equal(await activeId(page), 'ca');
    await page.keyboard.type('APLD');
    await page.keyboard.press('Tab');
    assert.equal(await activeId(page), 'ct');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    assert.equal(await page.locator('#ct').inputValue(), 'External');
    await page.keyboard.press('Tab');
    assert.equal(await activeId(page), 'ci');
    await page.keyboard.type('Ondo');
    const steps: Array<[string, string]> = [
      ['co', 'Chainlink · 0x88a1…'],
      ['cm', '35'],
      ['c1', '40'],
      ['c2', '45'],
    ];
    for (const [id, v] of steps) {
      await page.keyboard.press('Tab');
      assert.equal(await activeId(page), id);
      await page.keyboard.type(v);
    }
    // Cancel 다음이 Submit for approval
    await page.keyboard.press('Tab');
    assert.equal(await activeId(page), 'ca-cancel');
    await page.keyboard.press('Tab');
    assert.equal(await activeId(page), 'ca-submit');
    await page.keyboard.press('Enter');
    assert.equal(await modalCount(page), 0);
    assert.equal(await toastText(page), 'REQ-L-0013 created — waiting in Approvals › Lending');
    const d = await data(page);
    assert.deepEqual(d.requests[0]?.payload, { a: 'APLD', type: 'External', issuer: 'Ondo', oracle: 'Chainlink · 0x88a1…', max: 35, a1: 40, a2: 45 });
    assert.equal(d.requests[0]?.summary, 'Add APLD · External · 35/40/45');
    assert.equal(await activeId(page), 'lst-add-collateral');
    assert.deepEqual(errors, []);
  });
});

test('B13 AC33: DAP-issued를 키보드로 고르면 비활성 Issuer 칸은 Tab으로 건너뛴다', async () => {
  await withApp({}, async ({ page }) => {
    await page.locator('#lst-add-collateral').focus();
    await page.keyboard.press('Enter');
    await page.waitForSelector('#modal-root #ca');
    await page.keyboard.press('Tab');
    await page.keyboard.press('ArrowDown');
    assert.equal(await page.locator('#ct').inputValue(), 'DAP-issued');
    assert.equal(await page.locator('#ci').isDisabled(), true);
    await page.keyboard.press('Tab');
    assert.equal(await activeId(page), 'co');
  });
});

test('B13 AC13 AC17 AC41 EX11 EX35: 키보드만으로 BUIDL Remove 모달을 열고 제출한다', async () => {
  await withApp({}, async ({ page, errors }) => {
    await page.locator('#lst-remove-2').focus();
    await page.keyboard.press('Enter');
    await page.waitForSelector('#modal-root #cr');
    assert.equal(await page.locator('#modal-title').innerText(), 'Remove BUIDL');
    assert.equal(await activeId(page), 'cr');
    await page.keyboard.type('Issuer terms ended');
    await page.keyboard.press('Tab');
    assert.equal(await activeId(page), 'cr-cancel');
    await page.keyboard.press('Tab');
    assert.equal(await activeId(page), 'cr-submit');
    await page.keyboard.press('Enter');
    assert.equal(await modalCount(page), 0);
    const d = await data(page);
    assert.equal(d.requests[0]?.summary, 'Remove BUIDL · Issuer terms ended');
    assert.equal(await activeId(page), 'lst-add-collateral');
    assert.deepEqual(errors, []);
  });
});

test('AC14 EX8 EX9: BUIDL · tAAPL 배너는 1 market(s)', async () => {
  await withApp({}, async ({ page }) => {
    for (const [n, a] of [
      [2, 'BUIDL'],
      [3, 'tAAPL'],
    ] as const) {
      await page.locator(`#lst-remove-${n}`).click();
      await page.waitForSelector('#modal-root #cr');
      assert.equal(await page.locator('#modal-root .banner.warn').innerText(), `On approval, 1 market(s) using ${a} switch to New Borrow Blocked. Existing positions stay.`);
      // 수만 보이고 마켓 이름은 없다
      assert.doesNotMatch(await page.locator('#modal-root .banner.warn').innerText(), /MKT-/);
      await page.keyboard.press('Escape');
    }
  });
});

test('AC21 AC26 EX13: EX1 제출 뒤 co가 승인 화면에서 승인하면 표 마지막 행이 APLD, Change history 맨 앞이 그 요청', async () => {
  await withApp({}, async ({ page, errors }) => {
    await submitAddUi(page, { a: 'APLD', type: 'External', issuer: 'Ondo', oracle: 'Chainlink · 0x88a1…', max: '35', a1: '40', a2: '45' });
    await approveUi(page, 'REQ-L-0013');
    assert.equal(await toastText(page), 'REQ-L-0013 approved — applied');
    await go(page, '#/settings', '#lst-add-collateral');
    const last = await page.evaluate(() => [...document.querySelectorAll('#view .lst-collat tbody tr:last-child td')].map((td) => td.textContent ?? ''));
    assert.deepEqual(last.slice(0, 7), ['APLD', 'External · Ondo', '35%', '40%', '45%', '0', 'Approved']);
    assert.equal(last[7], 'Remove');
    const d = await data(page);
    assert.equal(d.collat.length, 4);
    assert.deepEqual(d.collat[3], { a: 'APLD', type: 'External', issuer: 'Ondo', oracle: 'Chainlink · 0x88a1…', max: 35, a1: 40, a2: 45, status: 'Approved' });
    assert.equal(d.setHist.length, 4);
    assert.deepEqual(
      { id: d.setHist[0]?.id, item: d.setHist[0]?.item, chg: d.setHist[0]?.chg, by: d.setHist[0]?.by, ap: d.setHist[0]?.ap },
      { id: 'REQ-L-0013', item: 'Approved collateral', chg: 'Add APLD · External · 35/40/45', by: 'Ops Lee', ap: 'Dana Park' },
    );
    assert.ok((await page.locator('#view .lst-hist').innerText()).includes('Add APLD · External · 35/40/45'));
    assert.deepEqual(errors, []);
  });
});

test('AC22 AC25 EX14: BUIDL 제거 요청을 co가 승인하면 BUIDL 행은 Removed로 남고 [Remove]가 없다', async () => {
  await withApp({}, async ({ page, errors }) => {
    await submitRemoveUi(page, 'lst-remove-2', 'Issuer terms ended');
    await approveUi(page, 'REQ-L-0013');
    assert.equal(await toastText(page), 'REQ-L-0013 approved — applied');
    await go(page, '#/settings', '#lst-add-collateral');
    assert.deepEqual((await collatRows(page))[1], ['BUIDL', 'Removed', false]);
    const d = await data(page);
    assert.equal(d.markets.find((m) => m.id === 'MKT-0309B')?.blocked, true);
    assert.equal(d.setHist[0]?.chg, 'Remove BUIDL · Issuer terms ended');
    assert.deepEqual(errors, []);
  });
});

test('AC27 AC48 AC49 EX25 EX38 EX39: 같은 이름 ACRED 추가 · 제거 · 다시 제거를 화면으로 진행한다', async () => {
  await withApp({}, async ({ page, errors }) => {
    // EX25
    await submitAddUi(page, { a: 'ACRED', type: 'DAP-issued', oracle: 'Chainlink NAV', max: '40', a1: '45', a2: '50' });
    assert.equal((await data(page)).requests[0]?.summary, 'Add ACRED · DAP-issued · 40/45/50');
    await approveUi(page, 'REQ-L-0013');
    // EX38
    await page.selectOption('#role', 'ops');
    await go(page, '#/settings', '#lst-add-collateral');
    assert.deepEqual(
      (await collatRows(page)).map((r) => r[0]),
      ['ACRED', 'BUIDL', 'tAAPL', 'ACRED'],
    );
    await page.locator('#lst-remove-4').click();
    await page.waitForSelector('#modal-root #cr');
    assert.equal(await page.locator('#modal-root .banner.warn').innerText(), 'On approval, 4 market(s) using ACRED switch to New Borrow Blocked. Existing positions stay.');
    await page.locator('#cr').fill('Duplicate');
    await page.locator('#cr-submit').click();
    let rows = await collatRows(page);
    assert.deepEqual([rows[0], rows[3]], [
      ['ACRED', 'Removal pending', false],
      ['ACRED', 'Removal pending', false],
    ]);
    await approveUi(page, 'REQ-L-0014');
    assert.equal(await toastText(page), 'REQ-L-0014 approved — applied');
    await page.selectOption('#role', 'ops');
    await go(page, '#/settings', '#lst-add-collateral');
    rows = await collatRows(page);
    assert.deepEqual([rows[0], rows[3]], [
      ['ACRED', 'Removed', false],
      ['ACRED', 'Approved', true],
    ]);
    let d = await data(page);
    for (const id of ['MKT-1031', 'MKT-1120', 'MKT-1209', 'MKT-0309A']) assert.equal(d.markets.find((m) => m.id === id)?.blocked, true, id);
    // EX39
    await page.locator('#lst-remove-4').click();
    await page.waitForSelector('#modal-root #cr');
    await page.locator('#cr').fill('Duplicate 2');
    await page.locator('#cr-submit').click();
    d = await data(page);
    assert.equal(d.requests[0]?.id, 'REQ-L-0015');
    assert.equal(d.requests[0]?.summary, 'Remove ACRED · Duplicate 2');
    rows = await collatRows(page);
    assert.deepEqual([rows[0], rows[3]], [
      ['ACRED', 'Removal pending', false],
      ['ACRED', 'Removal pending', false],
    ]);
    const before = JSON.stringify({ c: d.collat, m: d.markets, h: d.setHist, a: d.audit });
    await approveUi(page, 'REQ-L-0015');
    assert.equal(await toastText(page), 'Changed by another action. Try again.');
    d = await data(page);
    assert.equal(d.requests.find((r) => r.id === 'REQ-L-0015')?.status, 'In Review');
    assert.equal(JSON.stringify({ c: d.collat, m: d.markets, h: d.setHist, a: d.audit }), before);
    assert.deepEqual(errors, []);
  });
});

test('6장 연달아 누름: Add collateral의 Submit for approval을 두 번 눌러도 요청은 하나', async () => {
  await withApp({}, async ({ page }) => {
    await page.locator('#lst-add-collateral').click();
    await page.waitForSelector('#modal-root #ca');
    await page.locator('#ca').fill('APLD');
    await page.locator('#ct').selectOption('External');
    await page.locator('#ci').fill('Ondo');
    await page.locator('#co').fill('O');
    await page.locator('#cm').fill('35');
    await page.locator('#c1').fill('40');
    await page.locator('#c2').fill('45');
    await page.evaluate(() => {
      const b = document.getElementById('ca-submit');
      b?.click();
      b?.click();
    });
    const d = await data(page);
    assert.equal(d.requests.length, 2);
    assert.equal(d.seq.req, 14);
    assert.equal(d.audit.length, 1);
  });
});

test('AC38 AC45: 500자가 찬 Reason에서 Enter를 눌러도 글자가 늘지 않고 제출되지 않는다', async () => {
  await withApp({}, async ({ page }) => {
    await page.locator('#lst-remove-1').click();
    await page.waitForSelector('#modal-root #cr');
    await page.keyboard.insertText('a'.repeat(500));
    await page.keyboard.press('Enter');
    assert.equal((await page.locator('#cr').inputValue()).length, 500);
    assert.equal(await modalCount(page), 1);
    assert.equal((await data(page)).requests.length, 1);
  });
});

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

for (const colorScheme of ['light', 'dark'] as const) {
  test(`B14 AC33 AC14: 두 모달의 글자 대비가 4.5:1 이상(${colorScheme})`, async () => {
    await withApp({ colorScheme }, async ({ page, errors }) => {
      await page.locator('#lst-add-collateral').click();
      await page.waitForSelector('#modal-root #ca');
      await page.locator('#ct').selectOption('DAP-issued');
      await page.mouse.move(0, 0);
      const sels = ['#modal-root h2', '#modal-root label', '#modal-root .why', '#modal-root button', '#modal-root .req'];
      let seen = 0;
      for (const sel of sels)
        for (const [t, r] of await contrasts(page, sel)) {
          seen += 1;
          assert.ok(r >= 4.5, `${colorScheme} ${sel} "${t}" 대비 ${r.toFixed(2)}`);
        }
      assert.ok((await contrasts(page, '#modal-root .why')).length === 1);
      await page.keyboard.press('Escape');
      await page.locator('#lst-remove-1').click();
      await page.waitForSelector('#modal-root #cr');
      await page.mouse.move(0, 0);
      for (const sel of ['#modal-root h2', '#modal-root .banner', '#modal-root label', '#modal-root button'])
        for (const [t, r] of await contrasts(page, sel)) {
          seen += 1;
          assert.ok(r >= 4.5, `${colorScheme} ${sel} "${t}" 대비 ${r.toFixed(2)}`);
        }
      assert.ok(seen > 10);
      assert.deepEqual(errors, []);
    });
  });
}
