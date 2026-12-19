// BRW-001 검증 담당 E2E 테스트. 명도 대비, 콘솔 오류, 긴 마켓 이름, 같은 카드 반복, 특수 문자, 반복 내보내기, 선택 상자 포커스를 실제 브라우저로 본다.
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
const h2 = (page: Page): Promise<string> => page.locator('#view .results h2').innerText();
const rowIds = (page: Page): Promise<string[]> => page.locator('#view tbody tr.click').evaluateAll((rs) => rs.map((r) => (r as HTMLElement).dataset['value'] ?? ''));
const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');
const cardTexts = (page: Page): Promise<string[]> => page.locator('#view button.stat').evaluateAll((bs) => bs.map((b) => Array.from(b.children).map((c) => (c as HTMLElement).innerText).join(' ')));
const EX1 = ['Safe 3 USDC 20,300', 'Normal 0 USDC 0', 'Caution 3 USDC 19,955', 'Liquidatable 1 USDC 2,700'];
const EX2 = ['POS-0091', 'POS-0066', 'POS-0061', 'POS-0084', 'POS-0110', 'POS-0077', 'POS-0102', 'POS-0070'];

// ---- B14: 명도 대비(earn-001-verify.test.ts와 같은 측정 방식) ----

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
        if (e.closest(':disabled') && !e.closest('[role="switch"]')) continue;
        const cs = getComputedStyle(e);
        if (cs.visibility === 'hidden') continue;
        const bg = bgOf(e);
        const fgRaw = parse(cs.color);
        const fg = over([fgRaw[0], fgRaw[1], fgRaw[2], fgRaw[3] * opacityOf(e)], bg);
        const l1 = lum(fg);
        const l2 = lum(bg);
        const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        if (ratio < 4.5) out.push(`${e.tagName}.${(e as HTMLElement).className} "${(e.textContent ?? '').trim().slice(0, 30)}" ${ratio.toFixed(2)}`);
      }
    }
    return out;
  }, scope);


for (const colorScheme of ['light', 'dark'] as const) {
  test(`verify B14: ${colorScheme} 테마에서 Borrow 화면 글자(카드 금액 warn · bad, 위험 · 경고 강조 행, 배지, 흐린 글자, 마우스를 올린 행 · 카드, No results, Maturity 탭)의 명도 대비가 4.5:1 이상이다`, async () => {
    await withApp({ hash: '/borrow', colorScheme }, async ({ page, errors }) => {
      assert.deepEqual(await lowContrast(page, '#view'), [], `${colorScheme} 기본`);
      await page.locator('#view tr[data-value="POS-0091"] td').nth(5).hover();
      assert.deepEqual(await lowContrast(page, '#view'), [], `${colorScheme} 위험 행에 마우스`);
      await page.locator('#view tr[data-value="POS-0066"] td').nth(5).hover();
      assert.deepEqual(await lowContrast(page, '#view'), [], `${colorScheme} 경고 행에 마우스`);
      await page.locator('#view button.stat').nth(3).hover();
      assert.deepEqual(await lowContrast(page, '#view'), [], `${colorScheme} 카드에 마우스`);
      await page.locator('#view button.stat').nth(1).click();
      assert.equal(await h2(page), 'Positions · 0');
      assert.deepEqual(await lowContrast(page, '#view'), [], `${colorScheme} No results`);
      await page.locator('#view [data-tab="Maturity"]').click();
      assert.deepEqual(await lowContrast(page, '#view'), [], `${colorScheme} Maturity`);
      assert.deepEqual(errors, []);
    });
  });
}

// ---- B12: 콘솔 오류 ----

test('verify B12: 카드, 필터 5개, 탭, Export CSV, 행 이동을 차례로 해도 콘솔 오류가 없다', async () => {
  await withApp({ hash: '/borrow' }, async ({ page, errors }) => {
    await page.locator('#view button.stat').nth(2).click();
    await page.locator('#bq').pressSequentially('pos-0');
    await page.locator('#binv').pressSequentially('investor');
    await page.locator('#bm').selectOption('ACRED · 2026-11-20');
    await page.locator('#bs').selectOption('Active');
    await page.locator('#bg').selectOption('All');
    assert.deepEqual(await rowIds(page), ['POS-0066', 'POS-0061']);
    await page.locator('#brw-csv').click();
    await page.locator('#view [data-tab="Liquidation"]').click();
    await page.locator('#brw-csv').click();
    await page.locator('#view [data-tab="All"]').click();
    await page.locator('#view tr[data-value="POS-0066"] td').nth(5).click();
    assert.equal(await page.evaluate(() => location.hash), '#/position/POS-0066');
    assert.deepEqual(errors, []);
  });
});

// ---- AC42: 긴 마켓 이름 ----

test('verify AC42: 마켓 이름(col)이 칸 폭보다 길면 Market 칸은 줄바꿈 없이 말줄임하고 title에 전체 값을 담는다', async () => {
  await withApp({ hash: '/borrow' }, async ({ page, errors }) => {
    const long = `ACRED${'Z'.repeat(100)}`;
    await page.evaluate(
      async ([u, l]) => {
        type D = { markets: Array<{ id: string; col: string }>; price: Record<string, number>; collat: Array<{ a: string }> };
        const m = (await import(u as string)) as { state: { data: D }; refresh: () => void };
        const d = m.state.data;
        const mk = d.markets.find((x) => x.id === 'MKT-0309A');
        const c = d.collat.find((x) => x.a === 'ACRED');
        if (!mk || !c) throw new Error('no');
        mk.col = l as string;
        d.price[l as string] = 9.12;
        d.collat.push({ ...c, a: l as string });
        m.refresh();
      },
      [M, long] as const,
    );
    const td = page.locator('#view tr[data-value="POS-0102"] td.c-mkt');
    assert.equal(await td.getAttribute('title'), `${long} · 03-09 · D-112`);
    const r = await td.locator('.clip').evaluate((e) => ({ ws: getComputedStyle(e).whiteSpace, to: getComputedStyle(e).textOverflow, over: e.scrollWidth > e.clientWidth, h: e.getBoundingClientRect().height }));
    assert.equal(r.ws, 'nowrap');
    assert.equal(r.to, 'ellipsis');
    assert.equal(r.over, true);
    assert.ok(r.h < 24, `높이 ${r.h}`);
    assert.ok((await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)) <= 0);
    assert.deepEqual(errors, []);
  });
});

// ---- AC10, 6장: 같은 카드를 여러 번 ----

test('verify AC10 6장: 같은 요약 카드를 세 번 눌러도 한 번 누른 것과 같은 상태이고, 다른 필터 값은 그대로다', async () => {
  await withApp({ hash: '/borrow' }, async ({ page, errors }) => {
    await page.locator('#bs').selectOption('Active');
    await page.locator('#bq').fill('pos-00');
    const card = page.locator('#view button.stat').nth(2);
    await card.click();
    const once = { ids: await rowIds(page), h2: await h2(page), gr: await page.locator('#bg').inputValue(), cards: await cardTexts(page) };
    assert.deepEqual(once.ids, ['POS-0066', 'POS-0061', 'POS-0084']);
    assert.equal(once.gr, 'Caution');
    await card.click();
    await card.click();
    assert.deepEqual({ ids: await rowIds(page), h2: await h2(page), gr: await page.locator('#bg').inputValue(), cards: await cardTexts(page) }, once);
    assert.equal(await page.locator('#bs').inputValue(), 'Active');
    assert.equal(await page.locator('#bq').inputValue(), 'pos-00');
    assert.deepEqual(once.cards, EX1);
    assert.deepEqual(errors, []);
  });
});

// ---- 6장: 특수 문자 ----

test('verify 6장: 입력 칸에 <, ", & 를 입력하면 글자 그대로 비교하고 HTML로 해석되지 않는다', async () => {
  await withApp({ hash: '/borrow' }, async ({ page, errors }) => {
    await page.locator('#binv').pressSequentially('<img src=x onerror=alert(1)>"&');
    assert.equal(await h2(page), 'Positions · 0');
    assert.equal(await page.locator('#view tbody td').innerText(), 'No results');
    assert.equal(await page.locator('#view img').count(), 0);
    assert.equal(await page.locator('#binv').inputValue(), '<img src=x onerror=alert(1)>"&');
    // 이름에 같은 글자가 있는 포지션은 글자 그대로 맞는다
    await page.evaluate(async (u) => {
      const m = (await import(u)) as { state: { data: { positions: Array<{ id: string; name: string }> } }; refresh: () => void };
      const p = m.state.data.positions.find((x) => x.id === 'POS-0077');
      if (!p) throw new Error('no');
      p.name = 'C<b>"&D';
      m.refresh();
    }, M);
    await page.locator('#binv').fill('');
    await page.locator('#binv').pressSequentially('<b>"&');
    assert.deepEqual(await rowIds(page), ['POS-0077']);
    assert.equal(await page.locator('#view tr[data-value="POS-0077"] td.c-inv').innerText(), 'INV-0233 · C<b>"&D');
    assert.equal(await page.locator('#view tbody b').count(), 0);
    assert.deepEqual(errors, []);
  });
});

// ---- AC33 AC44 6장: 반복 내보내기, 파일 없음 ----

test('verify AC33 AC44 6장: Export CSV를 All · Maturity · Liquidation 탭에서 연달아 눌러도 토스트만 보이고 내려받기가 없다', async () => {
  await withApp({ hash: '/borrow' }, async ({ page, errors }) => {
    let downloads = 0;
    page.on('download', () => {
      downloads++;
    });
    for (const tab of ['All', 'Maturity', 'Liquidation']) {
      await page.locator(`#view [data-tab="${tab}"]`).click();
      const before = await page.locator('#view').innerHTML();
      for (let i = 0; i < 3; i++) {
        await page.evaluate(() => document.getElementById('toast')?.remove());
        await page.locator('#brw-csv').click();
        assert.equal(await page.locator('#toast').innerText(), 'CSV exported', `${tab} ${i}`);
      }
      assert.equal(await page.locator('#view').innerHTML(), before, tab);
      assert.equal(await page.locator('#view h1').count(), 1);
      assert.equal(await page.locator('#view #brw-csv').count(), 1);
    }
    await page.waitForTimeout(200);
    assert.equal(downloads, 0);
    assert.deepEqual(errors, []);
  });
});

// ---- AC18: Grade, Status 선택 상자 ----

test('verify AC18: Grade · Status 선택 상자를 키보드로 바꾸면 결과만 다시 그리고 선택 상자 요소와 포커스가 남는다', async () => {
  await withApp({ hash: '/borrow' }, async ({ page, errors }) => {
    for (const [id, value, want] of [
      ['bs', 'Repaid', ['POS-0070']],
      ['bg', 'Safe', []],
    ] as const) {
      await page.locator(`#${id}`).evaluate((e) => {
        (e as HTMLElement).dataset['old'] = '1';
      });
      await page.locator('#view tbody').evaluate((e) => {
        (e as HTMLElement).dataset['old'] = '1';
      });
      await page.locator(`#${id}`).focus();
      await page.locator(`#${id}`).selectOption(value);
      assert.deepEqual(await rowIds(page), want, id);
      assert.equal(await page.locator(`#${id}`).evaluate((e) => (e as HTMLElement).dataset['old']), '1', id);
      assert.equal(await page.locator('#view tbody').evaluate((e) => (e as HTMLElement).dataset['old'] ?? ''), '', `${id} 표는 다시 그려진다`);
      assert.equal(await activeId(page), id);
    }
    assert.equal(await h2(page), 'Positions · 0');
    await page.locator('#bs').selectOption('All');
    await page.locator('#bg').selectOption('All');
    assert.deepEqual(await rowIds(page), EX2);
    assert.deepEqual(errors, []);
  });
});

// ---- AC2: 같은 탭을 다시 누름(spec-review-2 부록 A9) ----

test('verify AC2: 같은 탭을 다시 눌러도 주소는 같고 브라우저 이력이 늘지 않는다. 페이지 머리는 한 벌이다', async () => {
  await withApp({ hash: '/borrow' }, async ({ page, errors }) => {
    const len0 = await page.evaluate(() => history.length);
    for (const tab of ['Maturity', 'Maturity', 'Liquidation', 'Liquidation', 'All', 'All']) {
      await page.locator(`#view [data-tab="${tab}"]`).click();
      assert.equal(await page.evaluate(() => location.hash), tab === 'All' ? '#/borrow?tab=All' : `#/borrow?tab=${tab}`, tab);
      assert.equal(await page.locator('#view [data-tab][aria-selected="true"]').innerText(), tab);
      assert.equal(await page.locator('#view h1').count(), 1);
      assert.equal(await page.evaluate(() => history.length), len0, tab);
    }
    assert.deepEqual(await rowIds(page), EX2);
    assert.deepEqual(errors, []);
  });
});
