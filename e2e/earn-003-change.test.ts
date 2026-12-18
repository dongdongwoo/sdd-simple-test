// EARN-003 스펙 변경(Q27~Q35 "현재 구현대로") E2E 테스트. AC41~AC45, AC47, AC48, EX28, EX29를 실제 브라우저로 본다.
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

const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');
const toastText = (page: Page): Promise<string | null> => page.evaluate(() => document.getElementById('toast')?.textContent ?? null);
const reqInfo = (page: Page): Promise<{ n: number; min: number | null; inf: boolean; summary: string; expose: boolean }> =>
  page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    const r = m.state.data.requests[0] as unknown as { summary: string; payload?: { min?: number; expose?: boolean } };
    const min = r.payload?.min;
    return { n: m.state.data.requests.length, min: min ?? null, inf: min === Infinity, summary: r.summary, expose: r.payload?.expose === true };
  }, M);

async function open(page: Page): Promise<void> {
  await page.locator('#earn-register').click();
  await page.waitForSelector('#modal-root #va');
}
async function read(page: Page, addr: string): Promise<void> {
  await page.locator('#va').fill(addr);
  await page.locator('#rv-read').click();
}
/** 요소에 표시를 달아 두고, 나중에 같은 요소인지(다시 그려지지 않았는지) 본다. */
const mark = (page: Page, sel: string): Promise<void> =>
  page.evaluate((s) => {
    const e = document.querySelector(s) as (Element & { __mark?: boolean }) | null;
    if (e) e.__mark = true;
  }, sel);
const marked = (page: Page, sel: string): Promise<boolean> =>
  page.evaluate((s) => (document.querySelector(s) as (Element & { __mark?: boolean }) | null)?.__mark === true, sel);

test('AC41 EX28: 정밀도를 넘는 Min Deposit도 요청이 만들어지고 payload.min과 summary는 숫자로 바꾼 값', async () => {
  const cases: [string, number | null, string][] = [
    ['12345678901.123456', 12345678901.123455, 'min 12,345,678,901.123455'],
    ['9007199254740993', 9007199254740992, 'min 9,007,199,254,740,992'],
    ['1' + '0'.repeat(400), null, 'min ∞'],
  ];
  for (const [raw, min, tail] of cases) {
    await withApp({ hash: '/earn' }, async ({ page, errors }) => {
      await open(page);
      await read(page, '0x9b2d');
      await page.locator('#vn').fill('Vault X');
      await page.locator('#vm').fill(raw);
      await page.locator('#rv-submit').click();
      const r = await reqInfo(page);
      assert.equal(r.n, 2, raw);
      assert.ok(r.summary.endsWith(tail), r.summary);
      if (min !== null) assert.equal(r.min, min);
      else assert.equal(r.inf, true);
      assert.deepEqual(errors, []);
    });
  }
});

test('AC42: 거절 토스트 때 모달 안을 다시 그리지 않아 세 칸 값이 그대로이고 포커스는 Submit', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await open(page);
    await read(page, '0x9b2d');
    await page.locator('#vn').fill('Vault Q');
    await page.locator('#vm').fill('5.');
    await page.locator('#vx').selectOption('Off');
    await mark(page, '#vn');
    await mark(page, '#rv-submit');
    await page.locator('#rv-submit').click();
    assert.equal(await toastText(page), 'Enter a positive amount');
    assert.equal(await marked(page, '#vn'), true);
    assert.equal(await marked(page, '#rv-submit'), true);
    assert.equal(await page.locator('#vn').inputValue(), 'Vault Q');
    assert.equal(await page.locator('#vm').inputValue(), '5.');
    assert.equal(await page.locator('#vx').inputValue(), 'Off');
    assert.equal(await activeId(page), 'rv-submit');
    // Display Name 거절(AC14)도 같다
    await page.locator('#vn').fill('  ');
    await page.locator('#vm').fill('100');
    await page.locator('#rv-submit').click();
    assert.equal(await toastText(page), 'Fill the required fields');
    assert.equal(await marked(page, '#vn'), true);
    assert.equal(await page.locator('#vn').inputValue(), '  ');
    assert.equal(await page.locator('#vm').inputValue(), '100');
    assert.equal(await page.locator('#vx').inputValue(), 'Off');
    assert.equal(await activeId(page), 'rv-submit');
    assert.deepEqual(errors, []);
  });
});

test('AC43: 주소 칸 요소는 열 때 한 번만 만들어지고, 주소 수정 때 커서 위치와 선택 영역이 유지된다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await open(page);
    await mark(page, '#va');
    await mark(page, '#rv-submit');
    // 결과가 없을 때 입력: 결과 영역과 버튼 줄도 다시 그리지 않는다
    await page.locator('#va').focus();
    await page.keyboard.type('0x9b');
    assert.equal(await marked(page, '#rv-submit'), true);
    await page.locator('#rv-read').click();
    assert.equal(await page.locator('#modal-root .banner.bad').count(), 1);
    assert.equal(await marked(page, '#va'), true);
    // 실패 결과 뒤 가운데에 글자를 넣으면 결과가 지워지고 커서는 넣은 글자 뒤
    await page.locator('#va').focus();
    await page.evaluate(() => (document.getElementById('va') as HTMLInputElement).setSelectionRange(2, 2));
    await page.keyboard.type('9b2d');
    assert.equal(await page.locator('#va').inputValue(), '0x9b2d9b');
    assert.equal(await page.locator('#modal-root .banner').count(), 0);
    assert.deepEqual(await page.evaluate(() => {
      const v = document.getElementById('va') as HTMLInputElement;
      return [v.selectionStart, v.selectionEnd];
    }), [6, 6]);
    assert.equal(await marked(page, '#va'), true);
    // 읽기 성공 때 주소 칸 값은 키로 바뀐다(AC6), 같은 요소
    await page.locator('#rv-read').click();
    assert.equal(await page.locator('#va').inputValue(), '0x9b2d…c7e1');
    assert.equal(await marked(page, '#va'), true);
    // 성공 결과 뒤 영역을 선택한 채 Backspace: 선택 영역만 지워지고 커서는 그 자리
    await page.locator('#va').focus();
    await page.evaluate(() => (document.getElementById('va') as HTMLInputElement).setSelectionRange(2, 4));
    await page.keyboard.press('Backspace');
    assert.equal(await page.locator('#va').inputValue(), '0x2d…c7e1');
    assert.deepEqual(await page.evaluate(() => {
      const v = document.getElementById('va') as HTMLInputElement;
      return [v.selectionStart, v.selectionEnd];
    }), [2, 2]);
    assert.equal(await page.locator('#vn').count(), 0);
    assert.equal(await marked(page, '#va'), true);
    assert.equal(await activeId(page), 'va');
    assert.deepEqual(errors, []);
  });
});

test('AC44 EX29: minLend 0.1234567 / 1e21이면 Min Deposit 초기값은 지수 표기 없는 글자이고 0.1234567은 제출 때 거절', async () => {
  for (const [v, txt] of [[0.1234567, '0.1234567'], [1e21, '1000000000000000000000']] as const) {
    await withApp({ hash: '/earn' }, async ({ page, errors }) => {
      await page.evaluate(async ([u, n]) => {
        const m = (await import(u as string)) as Mod;
        m.state.data.globals.minLend = n as number;
      }, [M, v]);
      await open(page);
      await read(page, '0x9b2d');
      assert.equal(await page.locator('#vm').inputValue(), txt);
      if (v === 0.1234567) {
        await page.locator('#vn').fill('Vault X');
        await page.locator('#rv-submit').click();
        assert.equal(await toastText(page), 'Enter a positive amount');
        assert.equal((await reqInfo(page)).n, 1);
      }
      assert.deepEqual(errors, []);
    });
  }
});

test('AC45: + Register vault로 모달을 열어도 화면 주소와 history.length가 그대로', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    const before = await page.evaluate(() => [location.href, history.length] as const);
    await open(page);
    const after = await page.evaluate(() => [location.href, history.length] as const);
    assert.deepEqual(after, before);
    assert.deepEqual(errors, []);
  });
});

test('AC47: Expose on approval을 바꾸면 값만 바뀌고 다시 그리지 않으며 토스트가 없고, 제출에 쓰인다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await open(page);
    await read(page, '0x9b2d');
    await mark(page, '#vx');
    await mark(page, '#vn');
    await page.locator('#vx').focus();
    await page.locator('#vx').selectOption('Off');
    assert.equal(await page.locator('#vx').inputValue(), 'Off');
    assert.equal(await marked(page, '#vx'), true);
    assert.equal(await marked(page, '#vn'), true);
    assert.equal(await toastText(page), null);
    assert.equal(await activeId(page), 'vx');
    await page.locator('#vn').fill('Vault X');
    await page.locator('#rv-submit').click();
    const r = await reqInfo(page);
    assert.equal(r.n, 2);
    assert.equal(r.expose, false);
    assert.deepEqual(errors, []);
  });
});

test('AC48: 주소 칸과 Read from chain은 한 줄(flex), 결과 영역과 버튼 줄은 그 아래, 세 칸은 격자', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await open(page);
    await read(page, '0x9b2d');
    const g = await page.evaluate(() => {
      const box = (id: string): DOMRect => (document.getElementById(id) as HTMLElement).getBoundingClientRect();
      const row = document.querySelector('#modal-root .rv-addr') as HTMLElement;
      const fields = document.querySelector('#modal-root .filters.rv-fields') as HTMLElement | null;
      const va = box('va');
      const rd = box('rv-read');
      return {
        rowDisplay: getComputedStyle(row).display,
        inRow: row.contains(document.getElementById('va')) && row.contains(document.getElementById('rv-read')),
        sameLine: rd.top < va.bottom && rd.bottom > va.top,
        rowBottom: row.getBoundingClientRect().bottom,
        resultTop: box('rv-result').top,
        footTop: box('rv-foot').top,
        resultBottom: box('rv-result').bottom,
        gridDisplay: fields ? getComputedStyle(fields).display : '',
        inGrid: ['vn', 'vm', 'vx'].every((id) => fields?.contains(document.getElementById(id)) === true),
      };
    });
    assert.equal(g.rowDisplay, 'flex');
    assert.equal(g.inRow, true);
    assert.equal(g.sameLine, true);
    assert.ok(g.resultTop >= g.rowBottom);
    assert.ok(g.footTop >= g.resultBottom);
    assert.equal(g.gridDisplay, 'grid');
    assert.equal(g.inGrid, true);
    assert.deepEqual(errors, []);
  });
});
