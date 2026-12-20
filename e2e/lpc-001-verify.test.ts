// LPC-001 검증 E2E(검증 담당 1회차). 실제 Chrome으로 AC13(배너 톤과 버튼 위치), AC18(남은 조작 조합),
// 6장(같은 버튼 반복), 공통 기준 B10 · B11 · B12 · B13 · B14를 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App, type OpenOptions } from './helpers.ts';

async function withLpHome(opts: OpenOptions, fn: (app: App) => Promise<void>): Promise<void> {
  const app = await openApp(opts);
  // tsx가 evaluate 함수에 넣는 __name 도우미를 브라우저에도 둔다.
  const shim = 'globalThis.__name = globalThis.__name || ((f) => f);';
  await app.page.addInitScript(shim);
  await app.page.evaluate(shim);
  try {
    await app.page.selectOption('#role', 'lp');
    await app.page.waitForTimeout(50);
    assert.equal(await app.page.evaluate(() => location.hash), '#/lp_home');
    await app.page.waitForSelector('#view .lp-stats');
    await fn(app);
  } finally {
    await app.close();
  }
}

const hash = (page: Page): Promise<string> => page.evaluate(() => location.hash);

async function backHome(page: Page): Promise<void> {
  await page.evaluate(() => {
    location.hash = '#/lp_home';
  });
  await page.waitForSelector('#view .lp-stats');
}

// ---- AC13: 배너 톤(--warn, --warn-bg)과 같은 배너 요소 안의 .btn.sm ----

for (const colorScheme of ['light', 'dark'] as const) {
  test(`AC13: 수령 안내 배너는 --warn 글자색 · --warn-bg 배경이고 [Go to Positions](.btn.sm)가 같은 배너 요소 안에 있다(${colorScheme})`, async () => {
    await withLpHome({ colorScheme }, async ({ page, errors }) => {
      const r = await page.evaluate(() => {
        const css = (name: string, prop: 'color' | 'backgroundColor'): string => {
          const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
          const p = document.createElement('span');
          p.style[prop] = v;
          document.body.append(p);
          const out = getComputedStyle(p)[prop];
          p.remove();
          return out;
        };
        const b = document.querySelector<HTMLElement>('#view .banner')!;
        const btn = document.getElementById('lp-home-go-positions')!;
        const text = document.querySelector<HTMLElement>('#view .banner .banner-text');
        return {
          warn: css('--warn', 'color'),
          warnBg: css('--warn-bg', 'backgroundColor'),
          color: getComputedStyle(text ?? b).color,
          bg: getComputedStyle(b).backgroundColor,
          inside: b.contains(btn),
          btnCls: [...btn.classList].sort(),
          text: b.innerText.replace(/\s+/g, ' ').trim(),
        };
      });
      assert.equal(r.color, r.warn);
      assert.equal(r.bg, r.warnBg);
      assert.ok(r.inside);
      assert.ok(r.btnCls.includes('btn') && r.btnCls.includes('sm'), String(r.btnCls));
      assert.equal(r.text, 'Repayment is ready to claim in 1 market(s). It is not paid out automatically. Go to Positions');
      assert.deepEqual(errors, []);
    });
  });
}

// ---- AC6 AC15 AC18: 개발 테스트가 보지 않은 조작 조합. 6장: 같은 버튼을 여러 번 눌러도 매번 같은 화면 ----

for (const [sel, want, how] of [
  ['#lp-home-sc-positions', '#/lp_lending', 'click'],
  ['#lp-home-sc-wallet', '#/lp_wallet', 'Enter'],
  ['#lp-home-sc-offers', '#/lp_offers', 'Enter'],
  ['#lp-home-go-positions', '#/lp_lending', 'Space'],
  ['#lp-home-sc-positions', '#/lp_lending', 'Space'],
  ['#lp-home-sc-wallet', '#/lp_wallet', 'Space'],
] as const) {
  test(`AC15 AC18 6장: ${sel}를 ${how}로 세 번 실행해도 매번 ${want}로 이동한다`, async () => {
    await withLpHome({}, async ({ page, errors }) => {
      for (let i = 0; i < 3; i++) {
        if (how === 'click') await page.locator(sel).click();
        else {
          await page.locator(sel).focus();
          await page.keyboard.press(how);
        }
        await page.waitForTimeout(80);
        assert.equal(await hash(page), want, `회 ${i + 1}`);
        await backHome(page);
      }
      assert.deepEqual(errors, []);
    });
  });
}

// ---- B13: Tab 키만으로 Home의 링크와 버튼 5개에 모두 닿는다 ----

test('B13 AC6 AC15 AC18: Tab 키로 Deposit / Withdraw → Go to Positions → Shortcuts 3개 순서로 포커스가 간다', async () => {
  await withLpHome({}, async ({ page, errors }) => {
    await page.locator('#view h1').click();
    const seen: string[] = [];
    for (let i = 0; i < 80; i++) {
      await page.keyboard.press('Tab');
      const id = await page.evaluate(() => (document.activeElement && document.getElementById('view')?.contains(document.activeElement) ? document.activeElement.id : ''));
      if (id && !seen.includes(id)) seen.push(id);
      if (seen.length === 5) break;
    }
    assert.deepEqual(seen, ['lp-stat-wallet-link', 'lp-home-go-positions', 'lp-home-sc-offers', 'lp-home-sc-positions', 'lp-home-sc-wallet']);
    assert.deepEqual(errors, []);
  });
});

// ---- B10 B11: 내용이 잘리거나 영역 안 가로 스크롤, 문서 가로 스크롤이 없다 ----

const overflowing = (page: Page): Promise<string[]> =>
  page.evaluate(() => {
    const out: string[] = [];
    const view = document.getElementById('view')!;
    const vr = view.getBoundingClientRect();
    for (const e of Array.from(view.querySelectorAll<HTMLElement>('*'))) {
      if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== 'visible') out.push(`scroll:${e.tagName}.${e.className}#${e.id}`);
      const r = e.getBoundingClientRect();
      if (r.width > 0 && (r.right > vr.right + 1 || r.left < vr.left - 1)) out.push(`out:${e.tagName}.${e.className}#${e.id}`);
      const p = e.parentElement;
      if (p && p !== view && r.width > 0) {
        const pr = p.getBoundingClientRect();
        if (r.right > pr.right + 1) out.push(`parent:${e.tagName}.${e.className}#${e.id}`);
      }
    }
    if (document.documentElement.scrollWidth > document.documentElement.clientWidth) out.push('document');
    return out;
  });

for (const width of [1280, 400]) {
  test(`B10 B11: 폭 ${width}px에서 Home의 요약 4칸 · 배너 · Shortcuts가 영역 밖으로 넘치거나 가로 스크롤이 생기지 않는다`, async () => {
    await withLpHome({ width }, async ({ page, errors }) => {
      assert.deepEqual(await overflowing(page), []);
      assert.deepEqual(errors, []);
    });
  });
}

// ---- B14: 명도 대비(earn-003-verify.test.ts와 같은 측정 방식) ----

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
        const l1 = lum(fg);
        const l2 = lum(bg);
        const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        if (ratio < 4.5) out.push(`${e.tagName}.${(e as HTMLElement).className} "${(e.textContent ?? '').trim().slice(0, 30)}" ${ratio.toFixed(2)}`);
      }
    }
    return out;
  }, scope);

for (const colorScheme of ['light', 'dark'] as const) {
  test(`B14 AC12 AC13: ${colorScheme} 테마에서 Home 글자(경고 색조 값, 보조 줄, 배너, 버튼, 안내 문구)의 명도 대비가 4.5:1 이상이다`, async () => {
    await withLpHome({ colorScheme }, async ({ page, errors }) => {
      assert.deepEqual(await lowContrast(page, '#view'), []);
      assert.deepEqual(errors, []);
    });
  });
}
