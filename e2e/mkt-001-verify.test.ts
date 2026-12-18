// MKT-001 검증 담당이 더한 E2E 테스트. 필터 예시를 실제 화면 조작으로 보고, 공통 기준(B10~B14)을 Markets 화면에서 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App, type OpenOptions } from './helpers.ts';
import { SAMPLE } from '../web/data/sample.ts';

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
const h2 = (page: Page): Promise<string> => page.locator('#view .results h2').innerText();
const addrs = (page: Page): Promise<string[]> => page.locator('#view tbody tr td:first-child .mono').allInnerTexts();
const selectedTab = (page: Page): Promise<string> => page.locator('#view [data-tab][aria-selected="true"]').innerText();
const ADDR: Record<string, string> = Object.fromEntries(SAMPLE.markets.map((m) => [m.id, m.addr]));
const A = (ids: string[]): string[] => ids.map((i) => ADDR[i] ?? i);

async function reset(page: Page): Promise<void> {
  await page.locator('#mq').fill('');
  for (const id of ['mc', 'ms', 'me', 'mb']) await page.locator(`#${id}`).selectOption('All');
}

/** 예시 데이터에 요청을 더하고 다시 그린다. */
async function addRequests(page: Page, reqs: Array<Record<string, unknown>>): Promise<void> {
  await page.evaluate(
    async ([u, rs]) => {
      const m = (await import(u as string)) as Mod;
      const base = m.state.data.requests[0];
      if (!base) throw new Error('예시 요청 없음');
      for (const r of rs as Array<Record<string, unknown>>) m.state.data.requests.push({ ...base, ...r } as typeof base);
      m.refresh();
    },
    [M, reqs] as const,
  );
}
const EX20_REQ = { id: 'REQ-T-0909', type: 'mkt_register', target: 'MKT-0909', payload: { id: 'MKT-0909' }, status: 'In Review' };

test('EX9 EX10 EX11 EX12 EX13 EX14 EX15 EX19 AC14~AC19: 선택 상자를 실제로 바꾸면 예시대로 걸러지고 카드 제목이 건수를 보인다', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    const cases: Array<[Record<string, string>, string[]]> = [
      [{ mc: 'BUIDL' }, ['MKT-0309B']],
      [{ ms: 'Matured' }, ['MKT-1031']],
      [{ ms: 'Active' }, ['MKT-T1231', 'MKT-1120', 'MKT-1209', 'MKT-0309A', 'MKT-0309B']],
      [{ ms: 'Pending' }, []],
      [{ mb: 'On' }, ['MKT-0309B']],
      [{ mb: 'Off' }, ['MKT-1031', 'MKT-T1231', 'MKT-1120', 'MKT-1209', 'MKT-0309A']],
      [{ me: 'Off' }, []],
      [{ me: 'On' }, ['MKT-1031', 'MKT-T1231', 'MKT-1120', 'MKT-1209', 'MKT-0309A', 'MKT-0309B']],
      [{ mc: 'ACRED', ms: 'Active' }, ['MKT-1120', 'MKT-1209', 'MKT-0309A']],
    ];
    for (const [sel, want] of cases) {
      await reset(page);
      for (const [id, v] of Object.entries(sel)) await page.locator(`#${id}`).selectOption(v);
      const ctx = JSON.stringify(sel);
      assert.deepEqual(await addrs(page), A(want), ctx);
      assert.equal(await h2(page), `Markets · ${want.length}`, ctx);
    }
    assert.deepEqual(errors, []);
  });
});

test('EX16 EX17 EX18 EX26 AC11: Market ID 입력 칸에 글자를 쳐 넣으면 addr만 대소문자 무시로 찾고 공백을 자르지 않는다', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    const cases: Array<[string, string[]]> = [
      ['0x7E8F', ['MKT-0309B']],
      ['0x9a0b', []],
      [' 0x7e8f', []],
      ['MKT-1120', []],
      ['MKT', []],
    ];
    for (const [q, want] of cases) {
      await page.locator('#mq').fill('');
      await page.locator('#mq').focus();
      await page.keyboard.type(q);
      assert.equal(await page.locator('#mq').inputValue(), q);
      assert.deepEqual(await addrs(page), A(want), q);
      assert.equal(await h2(page), `Markets · ${want.length}`, q);
    }
    assert.deepEqual(errors, []);
  });
});

test('6장: Market ID 입력값의 HTML 특수 문자는 글자 그대로이고 해석되지 않으며 0행', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    const q = '<img src=x onerror="window.__x=1">"\'&';
    await page.locator('#mq').focus();
    await page.keyboard.type(q);
    assert.equal(await page.locator('#mq').inputValue(), q);
    assert.equal(await h2(page), 'Markets · 0');
    assert.equal(await page.locator('#view img').count(), 0);
    assert.equal(await page.evaluate(() => (window as unknown as { __x?: number }).__x), undefined);
    assert.deepEqual(errors, []);
  });
});

test('EX3 EX7 AC30 AC31 AC34: 브라우저에서 스위치는 role switch · aria-checked · On/Off 글자 · disabled이고 오라클 배지가 보인다', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    const t = page.locator('#view tr[data-value="MKT-T1231"]');
    assert.equal(await t.locator('td').nth(3).innerText(), 'Chainlink Price Feed Paused');
    const tb = t.locator('td').nth(7).getByRole('switch');
    assert.equal(await tb.getAttribute('aria-checked'), 'false');
    assert.equal(await tb.innerText(), 'Off');
    assert.equal(await tb.isDisabled(), true);
    const te = t.locator('td').nth(8).getByRole('switch');
    assert.equal(await te.getAttribute('aria-checked'), 'true');
    assert.equal(await te.innerText(), 'On');
    const b = page.locator('#view tr[data-value="MKT-0309B"]');
    assert.equal(await b.locator('td').nth(3).innerText(), 'Chainlink NAV Delayed');
    assert.equal(await b.locator('td').nth(5).innerText(), '3.10M / 4.00M · 78%');
    assert.equal(await b.locator('td').nth(7).getByRole('switch').getAttribute('aria-checked'), 'true');
    assert.deepEqual(errors, []);
  });
});

test('EX25 AC40: 같은 마켓 대상 In Review 요청 2건이면 New Borrow Blocked 칸에만 "Pending" 한 번, 요청 번호 없음', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    await addRequests(page, [
      { id: 'REQ-T-1', type: 'settings', target: 'MKT-1120', status: 'In Review' },
      { id: 'REQ-T-2', type: 'settings', target: 'MKT-1120', status: 'In Review' },
    ]);
    const r = page.locator('#view tr[data-value="MKT-1120"]');
    assert.equal(await r.locator('td').nth(7).innerText(), 'Off Pending');
    assert.equal(await r.locator('td').nth(8).innerText(), 'On');
    assert.equal(await r.locator('td').nth(9).innerText(), 'Active');
    assert.equal(await page.locator('#view .pend').count(), 1);
    assert.ok(!(await page.locator('#view').innerText()).includes('REQ-T'));
    assert.deepEqual(errors, []);
  });
});

test('AC47 B13: Pending 행이 있어도 Tab은 Pending이 아닌 행의 이름 링크만 지나간다', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    await addRequests(page, [EX20_REQ]);
    assert.equal(await h2(page), 'Markets · 7');
    await page.locator('#mb').focus();
    const seen: string[] = [];
    for (let i = 0; i < 7; i++) {
      await page.keyboard.press('Tab');
      seen.push(await page.evaluate(() => {
        const a = document.activeElement as HTMLElement | null;
        return a ? `${a.tagName}:${a.getAttribute('href') ?? a.id}` : '';
      }));
    }
    const links = ['MKT-1031', 'MKT-T1231', 'MKT-1120', 'MKT-1209', 'MKT-0309A', 'MKT-0309B'].map((id) => `A:#/market/${id}`);
    assert.deepEqual(seen.slice(0, 6), links);
    assert.ok(!seen.includes('A:#/market/MKT-0909'));
    assert.deepEqual(errors, []);
  });
});

test('B13 AC2 AC3 AC4: 키보드만으로 [+ Register market]을 누르고(MKT-003 Q21: 모달이 열리고 Escape로 닫는다) 탭을 Gates · Markets로 바꾼다', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    await page.locator('#mkt-register').focus();
    await page.keyboard.press('Space');
    await page.waitForTimeout(50);
    assert.equal(await hash(page), '#/markets');
    assert.equal(await page.locator('#modal-root #modal-title').innerText(), 'Register market');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#modal-root .modal').count(), 0);
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset['tab'] ?? ''), 'Markets');
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset['tab'] ?? ''), 'Gates');
    await page.keyboard.press('Enter');
    assert.equal(await selectedTab(page), 'Gates');
    // MKT-001 AC3 "MKT-004 구현 전에는" 빈 자리였다. MKT-004 R1 이후 Gates 탭은 게이트 목록 카드를 그린다.
    assert.equal(await page.locator('#view .gate-card').count(), 1);
    assert.equal(await page.locator('#view .mkt-card').count(), 0);
    await page.locator('#view [data-tab="Markets"]').focus();
    await page.keyboard.press('Enter');
    assert.equal(await selectedTab(page), 'Markets');
    assert.equal(await page.locator('#mq').count(), 1);
    assert.deepEqual(errors, []);
  });
});

/** #view 안에서 글자가 잘리거나 가로 스크롤이 생긴 요소(.table-wrap 제외, B10). */
const clipped = (page: Page): Promise<string[]> =>
  page.evaluate(() => {
    const out: string[] = [];
    for (const e of Array.from(document.querySelectorAll<HTMLElement>('#view, #view *'))) {
      if (e.getClientRects().length === 0) continue;
      const cs = getComputedStyle(e);
      if (cs.overflowX === 'visible' && cs.textOverflow !== 'ellipsis') continue;
      if (e.scrollWidth > e.clientWidth + 1) out.push(`${e.tagName}.${e.className}: ${e.scrollWidth}>${e.clientWidth}`);
    }
    return out;
  });

test('B10 B11 B12: Pending 행과 잠금 표시가 있는 목록도 1280px에서 잘리지 않고 400px에서 문서 가로 스크롤이 없다', async () => {
  for (const width of [1280, 400]) {
    await withApp({ hash: '/markets', width }, async ({ page, errors }) => {
      await addRequests(page, [EX20_REQ, { id: 'REQ-T-1', type: 'settings', target: 'MKT-1120', status: 'In Review' }]);
      assert.equal(await h2(page), 'Markets · 7');
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert.ok(over <= 0, `${width} ${over}`);
      if (width === 1280) assert.deepEqual(await clipped(page), []);
      assert.deepEqual(errors, []);
    });
  }
});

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
  test(`B14: ${colorScheme} 테마에서 Markets 화면 글자(머리, 필터, 표, 경고 행, 배지, 스위치 On/Off, Pending, 링크, 마우스를 올린 행, No results, Gates 탭)의 명도 대비가 4.5:1 이상이다`, async () => {
    await withApp({ hash: '/markets', colorScheme }, async ({ page, errors }) => {
      assert.deepEqual(await lowContrast(page, '#view'), [], `${colorScheme} 기본`);
      await addRequests(page, [EX20_REQ, { id: 'REQ-T-1', type: 'settings', target: 'MKT-T1231', status: 'In Review' }]);
      assert.equal(await page.locator('#view .pend').count(), 2);
      assert.deepEqual(await lowContrast(page, '#view'), [], `${colorScheme} Pending 행, 잠금 표시`);
      for (const id of ['MKT-T1231', 'MKT-1120']) {
        await page.locator(`#view tr[data-value="${id}"] td`).nth(4).hover();
        assert.deepEqual(await lowContrast(page, `#view tr[data-value="${id}"]`), [], `${colorScheme} hover ${id}`);
      }
      await page.locator('#mq').fill('zzz');
      assert.deepEqual(await lowContrast(page, '#view .results'), [], `${colorScheme} No results`);
      await page.locator('#view [data-tab="Gates"]').click();
      assert.deepEqual(await lowContrast(page, '#view'), [], `${colorScheme} Gates`);
      assert.deepEqual(errors, []);
    });
  });
}
