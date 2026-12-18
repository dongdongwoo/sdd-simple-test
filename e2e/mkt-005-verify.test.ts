// MKT-005 검증 담당 E2E. 6장(빠르게 두 번 누름, 해제 검토 중인 다른 청산자), AC43(IME 조합 중 Enter), 공통 기준 B10 B11 B12 B13 B14를
// 실제 브라우저로 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App, type OpenOptions } from './helpers.ts';
import { LIQ_INST } from '../web/data/sample.ts';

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

const GATES = '/markets?tab=Gates';
const modalCount = (page: Page): Promise<number> => page.locator('#modal-root .modal').count();
const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');

interface Snap {
  txs: Array<Record<string, unknown>>;
  requests: Array<Record<string, unknown>>;
  audit: Array<Record<string, unknown>>;
  seq: { req: number; tx: number };
  liqs: Array<Record<string, unknown>>;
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
      m.refresh();
    },
    [M, code] as const,
  );
}

function contrasts(page: Page, selector: string): Promise<Array<[string, number]>> {
  const script = `(() => {
    const rgb = (s) => { const m = /rgba?\\(([^)]+)\\)/.exec(s); const p = (m ? m[1] : '0,0,0,0').split(',').map((x) => Number(x.trim())); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
    const f = (v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
    const lum = (c) => 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
    const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c[3] > 0) return c; } return [255, 255, 255, 1]; };
    return [...document.querySelectorAll(${JSON.stringify(selector)})].filter((el) => (el.innerText || el.value || '').trim() !== '').map((el) => {
      const a = lum(rgb(getComputedStyle(el).color));
      const b = lum(bgOf(el));
      return [(el.innerText || el.value).slice(0, 40), (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)];
    });
  })()`;
  return page.evaluate(script) as Promise<Array<[string, number]>>;
}

/** 모달 안에서 잘리거나 가로로 넘치는 요소와 문서 전체 가로 스크롤 여부. */
async function overflow(page: Page): Promise<{ over: string[]; docScroll: boolean; out: boolean }> {
  return page.evaluate(() => ({
    over: [...document.querySelectorAll('#modal-root *')]
      .filter((e) => {
        const h = e as HTMLElement;
        const s = getComputedStyle(h);
        // 입력 칸 안의 긴 값은 칸 안에서 스크롤되는 것이 정상이라 뺀다.
        if (h.tagName === 'INPUT' || h.tagName === 'TEXTAREA') return false;
        return h.clientWidth > 0 && h.scrollWidth > h.clientWidth + 1 && s.overflowX !== 'visible';
      })
      .map((e) => `${e.tagName}#${e.id}.${(e as HTMLElement).className}`),
    docScroll: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    // 모달 상자가 화면 폭 안에 들어온다
    out: [...document.querySelectorAll('#modal-root .modal')].some((m) => { const r = m.getBoundingClientRect(); return r.left < 0 || r.right > document.documentElement.clientWidth + 1; }),
  }));
}

test('6장 "빠르게 두 번": [Submit for approval]을 두 번 눌러도 liq_add · liq_remove 요청은 한 건씩만 생긴다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await page.locator('#gate-select-LG-01').click();
    await page.locator('#gate-add-liquidator').click();
    await page.locator('#la').fill('0x3b9e…77c2');
    await page.locator('#ld').fill('letter-D.pdf');
    await page.locator('#al-submit').dblclick();
    let d = await snap(page);
    assert.equal(d.requests.length, 2);
    assert.equal(d.seq.req, 14);
    assert.equal(d.audit.length, 1);
    assert.equal(await modalCount(page), 0);
    await page.locator('#liq-remove-2').click();
    await page.locator('#lr').fill('Agreement ended');
    await page.locator('#lr-submit').dblclick();
    d = await snap(page);
    assert.equal(d.requests.length, 3);
    assert.deepEqual(d.requests.slice(0, 2).map((r) => r['type']), ['liq_remove', 'liq_add']);
    assert.equal(d.seq.req, 15);
    assert.equal(d.audit.length, 2);
    assert.equal(await modalCount(page), 0);
    assert.deepEqual(errors, []);
  });
});

test('6장 Q4 AC9: [Retry sync]를 빠르게 두 번 눌러도 재시도 Tx는 한 건이고 버튼은 비활성이 된다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await page.locator('#gate-retry-sync').dblclick();
    const d = await snap(page);
    assert.equal(d.txs.length, 6);
    assert.equal(d.seq.tx, 90422);
    assert.equal(d.txs[0]?.['st'], 'Confirmed');
    assert.equal(await page.locator('#gate-retry-sync').isDisabled(), true);
    assert.deepEqual(errors, []);
  });
});

test('6장 AC26: Member 2명 중 1명이 해제 검토 중이어도 나머지 1명의 [Remove]는 모달을 열고 요청을 만든다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await page.locator('#gate-select-LG-01').click();
    await page.locator('#liq-remove-2').click();
    await page.locator('#lr').fill('Agreement ended');
    await page.locator('#lr-submit').click();
    assert.equal(await page.locator('#liq-remove-2').count(), 0);
    await page.locator('#liq-remove-1').click();
    assert.equal(await modalCount(page), 1);
    assert.equal(await page.locator('#modal-title').innerText(), 'Remove liquidator · DAP Liquidator Gate 01');
    await page.locator('#lr').fill('Second');
    await page.locator('#lr-submit').click();
    const d = await snap(page);
    assert.deepEqual(d.requests.slice(0, 2).map((r) => [r['type'], (r['payload'] as Record<string, unknown>)['addr']]), [
      ['liq_remove', '0x0c3e…19d4'],
      ['liq_remove', '0x77ab…e012'],
    ]);
    assert.deepEqual(d.liqs.map((l) => l['st']), ['Member', 'Member']);
    assert.deepEqual(errors, []);
  });
});

test('AC43: IME 조합 중 Enter는 la · ld · lr에서 제출하지 않는다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await page.locator('#gate-select-LG-01').click();
    await page.locator('#gate-add-liquidator').click();
    await page.locator('#la').fill('0x1');
    await page.locator('#ld').fill('a.pdf');
    for (const id of ['la', 'ld']) {
      await page.locator(`#${id}`).dispatchEvent('compositionstart');
      await page.locator(`#${id}`).evaluate((el) => el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 229, isComposing: true, bubbles: true })));
      await page.locator(`#${id}`).dispatchEvent('compositionend');
      assert.equal(await modalCount(page), 1, id);
    }
    await page.keyboard.press('Escape');
    await page.locator('#liq-remove-1').click();
    await page.locator('#lr').fill('r');
    await page.locator('#lr').evaluate((el) => el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 229, isComposing: true, bubbles: true })));
    assert.equal(await modalCount(page), 1);
    const d = await snap(page);
    assert.equal(d.requests.length, 1);
    assert.equal(d.seq.req, 13);
    assert.deepEqual(errors, []);
  });
});

test('B13 R1 R5 R11: [Retry sync], Add liquidator 제출(기관 바꾸기 포함), Remove liquidator 제출을 키보드만으로 한다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    // Retry sync: EG-01이 열린 처음 화면에서 버튼에 포커스를 두고 Enter
    await page.locator('#gate-retry-sync').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#toast').innerText(), 'TX-90421 confirmed — DAP Enter Gate 01 in sync');
    // LG-01을 키보드로 고른다
    await page.locator('#gate-select-LG-01').focus();
    await page.keyboard.press('Enter');
    await page.locator('#gate-add-liquidator').focus();
    await page.keyboard.press('Enter');
    assert.equal(await modalCount(page), 1);
    assert.equal(await activeId(page), 'al-inst');
    // 기관 선택을 키보드로 바꾼다(E → D로 되돌림), KYB 값이 따라 바뀐다
    await page.keyboard.press('ArrowDown');
    assert.equal(await page.locator('#al-inst').inputValue(), 'Institution E');
    assert.equal(await page.locator('#al-kyb').inputValue(), LIQ_INST[1]?.kyb);
    await page.keyboard.press('ArrowUp');
    assert.equal(await page.locator('#al-inst').inputValue(), 'Institution D · Liquidation desk');
    assert.equal(await page.locator('#al-kyb').inputValue(), 'Completed · 2026-10-14');
    const tabTo = async (id: string): Promise<void> => {
      for (let i = 0; i < 12 && (await activeId(page)) !== id; i++) await page.keyboard.press('Tab');
      assert.equal(await activeId(page), id);
    };
    await tabTo('la');
    await page.keyboard.type('0x3b9e…77c2');
    await tabTo('ld');
    await page.keyboard.type('letter-D.pdf');
    await tabTo('al-submit');
    await page.keyboard.press('Enter');
    assert.equal(await modalCount(page), 0);
    assert.equal(await page.locator('#toast').innerText(), 'REQ-L-0013 created — waiting in Approvals › Lending');
    // Remove: 버튼에 Tab으로 가서 Enter, Reason 입력, 제출 버튼에서 Enter
    await page.locator('#liq-remove-2').focus();
    await page.keyboard.press('Enter');
    assert.equal(await activeId(page), 'lr');
    await page.keyboard.type('Agreement ended');
    await tabTo('lr-submit');
    await page.keyboard.press('Enter');
    assert.equal(await modalCount(page), 0);
    const d = await snap(page);
    assert.deepEqual(d.requests.slice(0, 2).map((r) => [r['id'], r['type'], r['summary']]), [
      ['REQ-L-0014', 'liq_remove', 'Remove Liquidator B · Agreement ended'],
      ['REQ-L-0013', 'liq_add', 'Add Institution D · Liquidation desk · 0x3b9e…77c2'],
    ]);
    assert.equal(d.txs.length, 6);
    assert.deepEqual(errors, []);
  });
});

test('B13 AC24 AC43: 두 모달에서 Tab 포커스가 모달 안에 머문다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await page.locator('#gate-select-LG-01').click();
    for (const opener of ['#gate-add-liquidator', '#liq-remove-1']) {
      await page.locator(opener).click();
      for (let i = 0; i < 12; i++) {
        await page.keyboard.press('Tab');
        assert.equal(await page.evaluate(() => !!document.activeElement?.closest('#modal-root .modal')), true, `${opener} Tab ${i}`);
      }
      await page.keyboard.press('Escape');
      assert.equal(await modalCount(page), 0);
    }
    assert.deepEqual(errors, []);
  });
});

for (const width of [1280, 400]) {
  test(`B10 B11 B12: 폭 ${width}px에서 두 모달과 재시도 뒤 화면이 잘리거나 가로로 넘치지 않고 콘솔 오류가 없다`, async () => {
    await withApp({ hash: GATES, width }, async ({ page, errors }) => {
      await page.locator('#gate-retry-sync').click();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true, 'retry');
      await page.locator('#gate-select-LG-01').click();
      await page.locator('#gate-add-liquidator').click();
      await page.locator('#la').fill('0x' + 'a'.repeat(120));
      await page.locator('#al-inst').selectOption('Institution F');
      assert.deepEqual(await overflow(page), { over: [], docScroll: false, out: false }, 'add');
      await page.keyboard.press('Escape');
      await page.locator('#liq-remove-1').click();
      await page.locator('#lr').fill('x '.repeat(200));
      assert.deepEqual(await overflow(page), { over: [], docScroll: false, out: false }, 'remove');
      await page.keyboard.press('Escape');
      await mutate(page, "d.gates.push({ id: 'LG-02', kind: 'Liquidator', name: 'DAP Liquidator Gate 02', addr: '0x2e2e…0b02', st: 'Registered' });");
      await page.locator('#gate-select-LG-02').click();
      await page.locator('#liq-remove-2').click();
      assert.deepEqual(await overflow(page), { over: [], docScroll: false, out: false }, 'remove LG-02');
      assert.deepEqual(errors, []);
    });
  });
}

test('B14: 두 모달의 제목 · 라벨 · 도움말 · 안내 · 입력값 · 버튼 글자 대비 4.5:1 이상(라이트 · 다크)', async () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    await withApp({ hash: GATES, colorScheme }, async ({ page, errors }) => {
      await page.locator('#gate-select-LG-01').click();
      const sels = ['#modal-root #modal-title', '#modal-root label', '#modal-root .h', '#modal-root p', '#modal-root input', '#modal-root select', '#modal-root textarea', '#modal-root button'];
      await page.locator('#gate-add-liquidator').click();
      await page.locator('#la').fill('0xabc');
      await page.mouse.move(0, 0);
      for (const sel of sels) for (const [t, r] of await contrasts(page, sel)) assert.ok(r >= 4.5, `${colorScheme} add ${sel} "${t}" 대비 ${r.toFixed(2)}`);
      await page.keyboard.press('Escape');
      await page.locator('#liq-remove-1').click();
      await page.locator('#lr').fill('Agreement ended');
      await page.mouse.move(0, 0);
      for (const sel of sels) for (const [t, r] of await contrasts(page, sel)) assert.ok(r >= 4.5, `${colorScheme} remove ${sel} "${t}" 대비 ${r.toFixed(2)}`);
      assert.deepEqual(errors, []);
    });
  }
});

test('R11 AC27 AC29 AC45: 청산자가 10명을 넘을 때 11번째 행의 [Remove]도 모달을 열고 그 청산자의 요청을 만든다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await mutate(page, "for (let i = 3; i <= 11; i++) d.liqs.push({ n: 'Liquidator ' + i, addr: '0x' + i + '…' + i, st: 'Member', added: '2026-01-01', n30: 0, last: '—', gate: i === 11 ? 'LG-01' : undefined });");
    await page.locator('#gate-select-LG-01').click();
    await page.locator('#liq-remove-11').click();
    assert.equal(await modalCount(page), 1);
    assert.equal(await page.locator('#modal-title').innerText(), 'Remove liquidator · DAP Liquidator Gate 01');
    await page.locator('#lr').fill('Agreement ended');
    await page.locator('#lr-submit').click();
    const d = await snap(page);
    assert.deepEqual([d.requests[0]?.['type'], d.requests[0]?.['summary'], d.requests[0]?.['payload']], [
      'liq_remove',
      'Remove Liquidator 11 · Agreement ended',
      { addr: '0x11…11', gate: 'LG-01' },
    ]);
    assert.deepEqual(errors, []);
  });
});
