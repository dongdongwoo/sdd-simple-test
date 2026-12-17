// BRW-003 검증 담당 E2E 테스트. 데이터를 바꾼 화면(배지, 평가액 0, 특수 문자), 명도 대비, 표준 폭, 링크 이동 한 번(행 처리기 미호출),
// 같은 행 반복 이동, 특수 문자 id의 이동 주소를 실제 브라우저로 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App, type OpenOptions } from './helpers.ts';

async function withApp(opts: OpenOptions, fn: (app: App) => Promise<void>): Promise<void> {
  const app = await openApp(opts);
  // tsx가 evaluate 함수에 넣는 __name 도우미를 브라우저에도 둔다.
  const shim = 'globalThis.__name = globalThis.__name || ((f) => f);';
  await app.page.addInitScript(shim);
  await app.page.evaluate(shim);
  try {
    await fn(app);
  } finally {
    await app.close();
  }
}

const M = '/dist/app.js';
const HASH = '/borrow?tab=Liquidation';
const ROW = '#view tr[data-value="POS-0091"]';

/** 앱 상태 데이터를 바꾸고 다시 그린다. */
async function mutate(page: Page, body: string): Promise<void> {
  await page.evaluate(
    async ([u, b]) => {
      const m = (await import(u as string)) as { state: { data: unknown }; refresh: () => void };
      new Function('data', b as string)(m.state.data);
      m.refresh();
    },
    [M, body] as const,
  );
}
const dataJson = (page: Page): Promise<string> =>
  page.evaluate(async (u) => {
    const m = (await import(u)) as { state: { data: unknown } };
    return JSON.stringify(m.state.data);
  }, M);

const lowContrast = (page: Page, scope: string): Promise<string[]> =>
  page.evaluate((sel) => {
    type C = [number, number, number, number];
    const parse = (s: string): C => {
      const m = s.match(/rgba?\(([^)]+)\)/);
      if (!m) return [0, 0, 0, 0];
      const p = (m[1] ?? '').split(/[ ,/]+/).filter(Boolean).map(Number);
      return [p[0] ?? 0, p[1] ?? 0, p[2] ?? 0, p[3] ?? 1];
    };
    const over = (top: C, bottom: C): C => {
      const a = top[3];
      return [top[0] * a + bottom[0] * (1 - a), top[1] * a + bottom[1] * (1 - a), top[2] * a + bottom[2] * (1 - a), 1];
    };
    const lum = (c: C): number => {
      const f = (v: number): number => {
        const x = v / 255;
        return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
    };
    const dark = matchMedia('(prefers-color-scheme: dark)').matches;
    const canvas: C = dark ? [18, 18, 18, 1] : [255, 255, 255, 1];
    const bgOf = (e: Element): C => {
      const layers: C[] = [];
      for (let x: Element | null = e; x; x = x.parentElement) {
        const c = parse(getComputedStyle(x).backgroundColor);
        if (c[3] > 0) layers.push(c);
        if (c[3] >= 1) break;
      }
      let acc = canvas;
      for (let i = layers.length - 1; i >= 0; i--) acc = over(layers[i] as C, acc);
      return acc;
    };
    const opacityOf = (e: Element): number => {
      let o = 1;
      for (let x: Element | null = e; x; x = x.parentElement) o *= Number(getComputedStyle(x).opacity);
      return o;
    };
    const out: string[] = [];
    for (const root of Array.from(document.querySelectorAll(sel))) {
      for (const e of [root, ...Array.from(root.querySelectorAll('*'))]) {
        const hasText = Array.from(e.childNodes).some((n) => n.nodeType === 3 && (n.textContent ?? '').trim() !== '');
        if (!hasText || (e as HTMLElement).getClientRects().length === 0) continue;
        const cs = getComputedStyle(e);
        if (cs.visibility === 'hidden') continue;
        const bg = bgOf(e);
        const fgRaw = parse(cs.color);
        const fg = over([fgRaw[0], fgRaw[1], fgRaw[2], fgRaw[3] * opacityOf(e)], bg);
        const ratio = (Math.max(lum(fg), lum(bg)) + 0.05) / (Math.min(lum(fg), lum(bg)) + 0.05);
        if (ratio < 4.5) out.push(`${e.tagName}.${(e as HTMLElement).className} "${(e.textContent ?? '').trim().slice(0, 30)}" ${ratio.toFixed(2)}`);
      }
    }
    return out;
  }, scope);

/** 세 담보(ACRED 정지, BUIDL 지연, tAAPL 장외)의 Liquidatable 행을 더한다. */
const THREE_BADGES = `
  const base = data.markets.find((x) => x.id === 'MKT-1209');
  const p0 = data.positions.find((p) => p.id === 'POS-0091');
  for (const [id, col] of [['MKT-V1', 'BUIDL'], ['MKT-V2', 'tAAPL']]) {
    const m = structuredClone(base); m.id = id; m.col = col; m.mat = '2026-11-01'; data.markets.push(m);
  }
  data.positions.push({ ...structuredClone(p0), id: 'POS-V1', mkt: 'MKT-V1', notice: null });
  data.positions.push({ ...structuredClone(p0), id: 'POS-V2', mkt: 'MKT-V2', qty: 0 });
  data.oraclePaused = { ...data.oraclePaused, ACRED: true, BUIDL: false, tAAPL: false };
  data.oracleDelay = { ...data.oracleDelay, BUIDL: true, tAAPL: true };
  data.equityOpen = false;
  data.collat.find((c) => c.a === 'tAAPL').feed = '24/5';
  data.collat.find((c) => c.a === 'BUIDL').feed = undefined;`;

// ---- AC27 AC28 EX16 EX17 AC26 EX15: 브라우저 화면 ----

test('verify AC26 AC27 AC28 EX15 EX16 EX17: 정지 · 지연 · 장외 담보의 행은 LTV 칸 값 뒤에 배지 하나, 평가액 0 행은 — 뒤에 배지', async () => {
  await withApp({ hash: HASH }, async ({ page, errors }) => {
    await mutate(page, THREE_BADGES);
    assert.equal(await page.locator('#view section.card h2').first().innerText(), 'Waiting for liquidation · 3');
    const ltv = (id: string): Promise<string> => page.locator(`#view tr[data-value="${id}"] td.c-ltv`).innerText();
    assert.equal(await ltv('POS-0091'), '56.9% Price paused');
    assert.match(await ltv('POS-V1'), /^\d[\d,]*\.\d% Price delayed$/);
    assert.equal(await ltv('POS-V2'), '— Market closed');
    for (const [id, tone] of [['POS-0091', 'bad'], ['POS-V1', 'warn'], ['POS-V2', 'neu']] as const) {
      assert.equal(await page.locator(`#view tr[data-value="${id}"] .badge`).count(), 1, id);
      assert.equal(await page.locator(`#view tr[data-value="${id}"] td.c-ltv .badge.${tone}`).count(), 1, id);
    }
    assert.equal(await page.locator('#view section.card').first().locator('thead th').count(), 6);
    assert.deepEqual(errors, []);
  });
});

// ---- B14 ----

for (const colorScheme of ['light', 'dark'] as const) {
  test(`verify B14 AC15 AC27: ${colorScheme} 테마에서 Liquidation 두 카드(강조 행, 굵은 LTV, 세 배지, 마우스를 올린 행)의 명도 대비가 4.5:1 이상이다`, async () => {
    await withApp({ hash: HASH, colorScheme }, async ({ page, errors }) => {
      await mutate(page, THREE_BADGES);
      assert.deepEqual(await lowContrast(page, '#view'), [], `${colorScheme} 기본`);
      await page.locator(`${ROW} td`).nth(1).hover();
      assert.deepEqual(await lowContrast(page, '#view'), [], `${colorScheme} 행에 마우스`);
      await page.locator(`${ROW} a`).focus();
      assert.deepEqual(await lowContrast(page, '#view'), [], `${colorScheme} 링크 포커스`);
      assert.deepEqual(errors, []);
    });
  });
}

// ---- B10 ----

test('verify B10: 폭 1280px에서 두 표 영역 안에 가로 스크롤이 없고 칸 · 제목이 잘리지 않는다(배지가 붙은 LTV 칸 포함)', async () => {
  await withApp({ hash: HASH, width: 1280 }, async ({ page, errors }) => {
    await mutate(page, THREE_BADGES);
    const r = await page.evaluate(() => {
      const wraps = Array.from(document.querySelectorAll('#view section.card .table-wrap')).map((w) => (w as HTMLElement).scrollWidth - (w as HTMLElement).clientWidth);
      const clipped = Array.from(document.querySelectorAll('#view section.card td, #view section.card th, #view section.card h2'))
        .filter((e) => (e as HTMLElement).scrollWidth > (e as HTMLElement).clientWidth + 1)
        .map((e) => (e as HTMLElement).innerText);
      return { wraps, doc: document.documentElement.scrollWidth - document.documentElement.clientWidth, clipped };
    });
    assert.equal(r.wraps.length, 2);
    for (const w of r.wraps) assert.ok(w <= 0, `표 안 가로 넘침 ${w}`);
    assert.ok(r.doc <= 0, `문서 가로 넘침 ${r.doc}`);
    assert.deepEqual(r.clipped, []);
    assert.deepEqual(errors, []);
  });
});

test('verify B11: 폭 400px에서 배지가 붙은 행이 있어도 문서 전체 가로 스크롤이 없다', async () => {
  await withApp({ hash: HASH, width: 400 }, async ({ page, errors }) => {
    await mutate(page, THREE_BADGES);
    assert.ok((await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)) <= 0);
    assert.deepEqual(errors, []);
  });
});

// ---- AC32: 링크를 누르면 행 처리기가 다시 이동하지 않는다 ----

test('verify AC32 EX19: Position 링크 클릭과 Enter는 본문을 한 번만 다시 그린다(행 클릭 처리가 navigate를 다시 부르지 않는다)', async () => {
  await withApp({ hash: HASH }, async ({ page, errors }) => {
    // #view 안 내용 교체 횟수로 화면 열기 횟수를 센다. 같은 주소로 navigate가 한 번 더 불리면 주소는 그대로지만 다시 그리기가 한 번 더 일어난다.
    const arm = (): Promise<void> =>
      page.evaluate(`(() => {
        window.__renders = 0;
        if (window.__obs) window.__obs.disconnect();
        window.__obs = new MutationObserver((ms) => { if (ms.some((m) => m.type === 'childList')) window.__renders += 1; });
        window.__obs.observe(document.getElementById('view'), { childList: true });
      })()`);
    const renders = (): Promise<number> => page.evaluate(() => (window as unknown as { __renders: number }).__renders);
    // 기준: 행의 다른 곳을 누르면 한 번 그린다
    await arm();
    await page.locator(`${ROW} td`).nth(3).click();
    await page.waitForFunction(() => location.hash === '#/position/POS-0091');
    await page.waitForTimeout(150);
    const rowRenders = await renders();
    assert.ok(rowRenders >= 1);
    await page.goBack();
    await page.waitForFunction(() => location.hash === '#/borrow?tab=Liquidation');
    await page.waitForTimeout(150);
    // 링크 클릭
    await arm();
    await page.locator(`${ROW} a`).click();
    await page.waitForFunction(() => location.hash === '#/position/POS-0091');
    await page.waitForTimeout(150);
    assert.equal(await renders(), rowRenders, '링크 클릭');
    await page.goBack();
    await page.waitForFunction(() => location.hash === '#/borrow?tab=Liquidation');
    await page.waitForTimeout(150);
    // Enter
    await page.locator(`${ROW} a`).focus();
    await arm();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => location.hash === '#/position/POS-0091');
    await page.waitForTimeout(150);
    assert.equal(await renders(), rowRenders, 'Enter');
    assert.deepEqual(errors, []);
  });
});

// ---- 6장 중복 요청 ----

test('verify 6장 AC16: 같은 행을 여러 번 열어도 매번 같은 주소로 가고 데이터는 바뀌지 않는다', async () => {
  await withApp({ hash: HASH }, async ({ page, errors }) => {
    const before = await dataJson(page);
    for (let i = 0; i < 3; i++) {
      await page.locator(`${ROW} td`).nth(4).click();
      await page.waitForFunction(() => location.hash === '#/position/POS-0091');
      assert.equal(await dataJson(page), before);
      await page.goBack();
      await page.waitForFunction(() => location.hash === '#/borrow?tab=Liquidation');
      await page.locator(ROW).waitFor();
    }
    assert.equal(await dataJson(page), before);
    assert.deepEqual(errors, []);
  });
});

// ---- AC24 A-6: 특수 문자 ----

test('verify AC24 AC16 AC30 EX11 A-6: 특수 문자 이름은 글자 그대로, 특수 문자 id 행은 FND-001 형식 주소로 이동한다', async () => {
  await withApp({ hash: HASH }, async ({ page, errors }) => {
    await mutate(page, `const p = data.positions.find((x) => x.id === 'POS-0091'); p.name = '<b>X</b>'; p.id = 'P<&"1>';`);
    const row = page.locator('#view section.card').first().locator('tbody tr').first();
    assert.deepEqual((await row.locator('td').allInnerTexts()).slice(0, 2), ['P<&"1>', 'INV-0201 · <b>X</b>']);
    assert.equal(await page.locator('#view section.card b').count(), 0);
    const want = `#/position/${encodeURIComponent('P<&"1>')}`;
    await row.locator('td').nth(3).click();
    await page.waitForFunction((h) => location.hash === h, want);
    await page.goBack();
    await page.waitForFunction(() => location.hash === '#/borrow?tab=Liquidation');
    await page.locator('#view section.card').first().locator('tbody tr a').click();
    await page.waitForFunction((h) => location.hash === h, want);
    assert.deepEqual(errors, []);
  });
});
