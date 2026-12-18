// DASH-001 검증 E2E 테스트(검증 담당). 실제 브라우저에서 사용자 흐름과 공통 기준(B10~B14)을 본다.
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

const hash = (page: Page): Promise<string> => page.evaluate(() => location.hash);

async function setHash(page: Page, h: string): Promise<void> {
  await page.evaluate((x) => {
    location.hash = x;
  }, h);
  await page.waitForTimeout(60);
}

/** 화면의 카드 수치(라벨 → 값). */
const cardValues = (page: Page): Promise<Record<string, string>> =>
  page.locator('#view .dash-card .kv-row').evaluateAll((rows) =>
    Object.fromEntries(rows.map((r) => [r.querySelector('.k')?.textContent ?? '', (r.querySelector('.v') as HTMLElement | null)?.innerText.replace(/\s+/g, ' ').trim() ?? ''])),
  );

const SAMPLE_VALUES: Record<string, string> = {
  TVL: 'USDC 15.5M',
  Depositors: '184',
  'Liquidity warnings': '1',
  Borrowed: 'USDC 42,955',
  'Active positions': '7',
  Grade: 'S 3 N 0 C 3 L 1',
  'LP supplied': 'USDC 3,700,000',
  'Active markets': '5',
  'Pending registration': '0',
  'New borrow blocked': '1',
  'Maturing in 7 days': '1',
  'Oracle delayed · paused': '2',
};

test('AC1 AC2 EX1~EX5 B12: Dashboard를 열면 제목, 부제, 카드 3개와 SAMPLE 수치가 보이고 콘솔 오류가 없다', async () => {
  await withApp({ hash: '/dashboard' }, async ({ page, errors }) => {
    assert.equal(await page.locator('#view h1').innerText(), 'Dashboard');
    assert.ok((await page.locator('#view').innerText()).includes('Earn · Borrow · Markets'));
    assert.deepEqual(await page.locator('#view .dash-card h2').allInnerTexts(), ['Earn', 'Borrow', 'Markets']);
    for (const card of await page.locator('#view .dash-card').all()) {
      assert.deepEqual(await card.locator('button').allInnerTexts(), ['Open']);
    }
    assert.deepEqual(await cardValues(page), SAMPLE_VALUES);
    const text = await page.locator('#view').innerText();
    assert.ok(!text.includes('Needs attention'), 'AC18');
    assert.ok(!text.includes('Market closed'), 'AC20');
    assert.equal(await page.locator('#view .dash-card .badge').count(), 4, 'AC25');
    assert.deepEqual(errors, []);
  });
});

test('E7: ops, appr, co 역할로 바꿔도 같은 수치와 같은 [Open] 버튼이 보인다', async () => {
  await withApp({ hash: '/dashboard' }, async ({ page, errors }) => {
    for (const role of ['ops', 'appr', 'co']) {
      await page.selectOption('#role', role);
      await setHash(page, '#/dashboard');
      assert.equal(await hash(page), '#/dashboard', role);
      assert.deepEqual(await cardValues(page), SAMPLE_VALUES, role);
      assert.deepEqual(await page.locator('#view .dash-card button').evaluateAll((bs) => bs.map((b) => `${b.id}:${b.textContent}`)), [
        'dash-open-earn:Open',
        'dash-open-borrow:Open',
        'dash-open-markets:Open',
      ], role);
    }
    assert.deepEqual(errors, []);
  });
});

test('E6: lp 역할에는 Dashboard가 보이지 않는다(주소로 열어도 Dashboard가 열리지 않는다)', async () => {
  await withApp({ hash: '/dashboard' }, async ({ page, errors }) => {
    await page.selectOption('#role', 'lp');
    await setHash(page, '#/dashboard');
    assert.notEqual(await hash(page), '#/dashboard');
    assert.equal(await page.locator('#view .dash-card').count(), 0);
    assert.notEqual(await page.locator('#view h1').innerText(), 'Dashboard');
    assert.equal(await page.locator('#nav').getByText('Dashboard', { exact: true }).count(), 0);
    assert.deepEqual(errors, []);
  });
});

test('E9 AC17: [Open]을 연달아 두 번 눌러도 같은 화면으로 이동하고, 돌아오면 수치가 그대로다', async () => {
  const cases: Array<[string, string]> = [
    ['dash-open-earn', '#/earn'],
    ['dash-open-borrow', '#/borrow'],
    ['dash-open-markets', '#/markets'],
  ];
  for (const [id, want] of cases) {
    await withApp({ hash: '/dashboard' }, async ({ page, errors }) => {
      await page.evaluate((x) => {
        const b = document.getElementById(x);
        b?.click();
        b?.click();
      }, id);
      await page.waitForTimeout(80);
      assert.equal(await hash(page), want, id);
      await setHash(page, '#/dashboard');
      assert.deepEqual(await cardValues(page), SAMPLE_VALUES, id);
      assert.deepEqual(errors, []);
    });
  }
});

test('B13 AC17: 키보드(Tab으로 포커스, Enter와 Space)만으로 [Open] 3개를 각각 누를 수 있다', async () => {
  const cases: Array<[string, string]> = [
    ['dash-open-earn', '#/earn'],
    ['dash-open-borrow', '#/borrow'],
    ['dash-open-markets', '#/markets'],
  ];
  for (const key of ['Enter', ' ']) {
    for (const [id, want] of cases) {
      await withApp({ hash: '/dashboard' }, async ({ page }) => {
        let reached = false;
        for (let i = 0; i < 60 && !reached; i++) {
          await page.keyboard.press('Tab');
          reached = await page.evaluate((x) => document.activeElement?.id === x, id);
        }
        assert.ok(reached, `Tab으로 ${id}에 닿지 못했다`);
        await page.keyboard.press(key === ' ' ? 'Space' : key);
        await page.waitForTimeout(80);
        assert.equal(await hash(page), want, `${id} ${key}`);
      });
    }
  }
});

for (const width of [320, 2560]) {
  test(`R9: 폭 ${width}px에서도 R9 배치(${width < 768 ? '1열' : '3열'})이고 본문 가로 스크롤이 없다`, async () => {
    await withApp({ hash: '/dashboard', width }, async ({ page, errors }) => {
      const b = await page.locator('#view .dash-card').evaluateAll((els) => els.map((e) => {
        const r = e.getBoundingClientRect();
        return { top: r.top, bottom: r.bottom, left: r.left, right: r.right };
      }));
      assert.equal(b.length, 3);
      for (let i = 1; i < 3; i++) {
        const p = b[i - 1]!;
        const c = b[i]!;
        if (width < 768) assert.ok(c.top >= p.bottom, `${width} ${i}`);
        else {
          assert.equal(c.top, b[0]!.top, `${width} ${i}`);
          assert.ok(c.left >= p.right, `${width} ${i}`);
        }
      }
      if (width >= 400) assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
      assert.deepEqual(errors, []);
    });
  });
}

test('B10: 표준 폭 1280px에서 카드 안 내용이 잘리지 않고 카드 안 가로 스크롤이 없다', async () => {
  for (const width of [1280]) {
    await withApp({ hash: '/dashboard', width }, async ({ page, errors }) => {
      const bad = await page.locator('#view .dash-card, #view .dash-card *').evaluateAll((els) =>
        els.filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline').map((e) => `${e.tagName}.${e.className} ${e.scrollWidth}>${e.clientWidth}`),
      );
      assert.deepEqual(bad, [], String(width));
      // 카드 안 모든 글자 요소가 카드 경계 안에 있다
      const out = await page.locator('#view .dash-card').evaluateAll((cards) => {
        const res: string[] = [];
        for (const c of cards) {
          const cr = c.getBoundingClientRect();
          for (const e of Array.from(c.querySelectorAll('h2, button, .k, .v, .badge'))) {
            const r = e.getBoundingClientRect();
            if (r.left < cr.left - 0.5 || r.right > cr.right + 0.5) res.push(`${e.className || e.tagName} "${e.textContent}"`);
          }
        }
        return res;
      });
      assert.deepEqual(out, [], String(width));
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), String(width));
      assert.deepEqual(errors, []);
    });
  }
});

// ---- B14: 명도 대비(fnd-001-verify.test.ts와 같은 측정 방식) ----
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
      const f = (v: number) => {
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
        if (e.closest(':disabled')) continue;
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
  test(`B14: ${colorScheme} 테마에서 Dashboard 글자(라벨, 값, Grade 배지, Open)의 명도 대비가 4.5:1 이상이다`, async () => {
    await withApp({ hash: '/dashboard', colorScheme }, async ({ page, errors }) => {
      assert.equal(await page.locator('#view .dash-card').count(), 3);
      assert.deepEqual(await lowContrast(page, '#view'), [], colorScheme);
      assert.deepEqual(errors, []);
    });
  });
}
