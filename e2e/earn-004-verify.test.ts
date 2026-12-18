// EARN-004 검증 담당 E2E 테스트. 공통 기준(B10, B11, B13, B14)과 개발 E2E가 비워 둔 흐름(AC46 lp, AC4 고정폭 글꼴)을 실제 Chrome에서 본다.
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

const hash = (page: Page): Promise<string> => page.evaluate(() => location.hash);
const docScrollX = (page: Page): Promise<number> => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/** VLT-001 대상 "In Review" 요청을 넣고, 예치자 값을 바꿔 세 가지 색(ok, neu, bad)과 Hold 배지가 모두 보이게 한다. */
async function lockAndTones(page: Page): Promise<void> {
  await page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    const base = m.state.data.requests[0];
    if (!base) throw new Error('예시 요청 없음');
    m.state.data.requests.unshift({ ...base, id: 'REQ-X', target: 'VLT-001', status: 'In Review' });
    const list = m.state.data.depositors['VLT-001'];
    if (!list?.[1] || !list[2]) throw new Error('예치자 없음');
    list[1].cur = list[1].prin;
    list[2].cur = 9700;
    m.refresh();
  }, M);
}

/** 영역 안 가로 넘침: 스크롤 폭이 보이는 폭보다 큰 요소(표 감싸개 포함). */
const overflowing = (page: Page, sel: string): Promise<string[]> =>
  page.evaluate((s) => {
    const out: string[] = [];
    for (const e of Array.from(document.querySelectorAll(s))) {
      for (const x of [e, ...Array.from(e.querySelectorAll('*'))]) {
        const h = x as HTMLElement;
        if (h.getClientRects().length === 0) continue;
        if (h.scrollWidth > h.clientWidth + 1 && getComputedStyle(h).overflowX !== 'visible') out.push(`${h.tagName}.${h.className} ${h.scrollWidth}>${h.clientWidth}`);
        if (h.scrollWidth > h.clientWidth + 1 && h.classList.contains('table-wrap')) out.push(`table-wrap ${h.scrollWidth}>${h.clientWidth}`);
      }
    }
    return out;
  }, sel);

/** 글자가 잘린 요소: 넘침을 숨기는(hidden, clip, ellipsis) 요소 중 내용이 더 넓은 것. */
const clipped = (page: Page, sel: string): Promise<string[]> =>
  page.evaluate((s) => {
    const out: string[] = [];
    for (const e of Array.from(document.querySelectorAll(s))) {
      for (const x of [e, ...Array.from(e.querySelectorAll('*'))]) {
        const h = x as HTMLElement;
        if (h.getClientRects().length === 0) continue;
        const cs = getComputedStyle(h);
        if ((cs.overflowX === 'hidden' || cs.overflowX === 'clip' || cs.textOverflow === 'ellipsis') && h.scrollWidth > h.clientWidth + 1) out.push(`${h.tagName}.${h.className} "${(h.textContent ?? '').trim().slice(0, 30)}"`);
      }
    }
    return out;
  }, sel);

test('B10: 1280px에서 Overview, Depositors(잠금, Pending, 배너, Hold, 손실 값), Edit 모달의 내용이 잘리지 않고 영역 안 가로 스크롤이 없다', async () => {
  await withApp({ hash: '/vault/VLT-001' }, async ({ page, errors }) => {
    assert.deepEqual(await overflowing(page, '#view'), [], 'Overview');
    assert.deepEqual(await clipped(page, '#view'), [], 'Overview');
    await lockAndTones(page);
    assert.deepEqual(await overflowing(page, '#view'), [], 'Overview 잠금');
    assert.deepEqual(await clipped(page, '#view'), [], 'Overview 잠금');
    await page.locator('#view [data-tab="Depositors"]').click();
    assert.equal(await page.locator('#view .page-head .why').count(), 3);
    assert.deepEqual(await overflowing(page, '#view'), [], 'Depositors 잠금');
    assert.deepEqual(await clipped(page, '#view'), [], 'Depositors 잠금');
    assert.ok((await docScrollX(page)) <= 0);
    assert.deepEqual(errors, []);
  });
  await withApp({ hash: '/vault/VLT-001' }, async ({ page, errors }) => {
    await page.locator('#vault-edit').click();
    await page.waitForSelector('#modal-root .modal');
    assert.deepEqual(await overflowing(page, '#modal-root'), [], 'Edit 모달');
    assert.deepEqual(await clipped(page, '#modal-root'), [], 'Edit 모달');
    assert.deepEqual(errors, []);
  });
});

test('B11: 폭 400px에서 잠긴 머리, 배너, Depositors 표가 있어도 문서 전체 가로 스크롤이 없고 넓은 표는 .table-wrap 안에서만 스크롤된다', async () => {
  await withApp({ hash: '/vault/VLT-001?tab=Depositors', width: 400 }, async ({ page, errors }) => {
    await lockAndTones(page);
    assert.equal(await page.locator('#view .banner.warn').count(), 1);
    assert.ok((await docScrollX(page)) <= 0);
    const wraps = await page.locator('#view table').evaluateAll((ts) => ts.map((t) => t.parentElement?.classList.contains('table-wrap') ?? false));
    assert.ok(wraps.length > 0 && wraps.every(Boolean));
    await page.locator('#view [data-tab="Overview"]').click();
    assert.ok((await docScrollX(page)) <= 0);
    await page.evaluate(() => {
      location.hash = '#/vault/VLT-999';
    });
    await page.waitForSelector('#view .notfound');
    assert.ok((await docScrollX(page)) <= 0);
    assert.deepEqual(errors, []);
  });
});

test('B13 AC24 AC36: 머리 버튼, 탭, 검색 칸, Hold 선택 상자를 키보드만으로 다룬다', async () => {
  await withApp({ hash: '/vault/VLT-001' }, async ({ page, errors }) => {
    const reached = new Set<string>();
    await page.locator('#view .back').focus();
    for (let i = 0; i < 12; i += 1) {
      reached.add(await page.evaluate(() => document.activeElement?.id || document.activeElement?.getAttribute('data-tab') || document.activeElement?.textContent || ''));
      await page.keyboard.press('Tab');
    }
    for (const id of ['← Vaults', 'vault-csv', 'vault-edit', 'vault-exposed', 'vault-newdep']) assert.ok(reached.has(id), `${id} ${[...reached].join('|')}`);
    // 탭을 키보드로 고른다
    await page.locator('#view [data-tab="Depositors"]').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#view [role="tab"][aria-selected="true"]').innerText(), 'Depositors');
    assert.equal(await hash(page), '#/vault/VLT-001?tab=Depositors');
    // 검색 칸과 Hold
    await page.locator('#dq').focus();
    await page.keyboard.type('investor b');
    assert.equal(await page.locator('#view .results h2').innerText(), 'Depositors · 1');
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'dh');
    await page.keyboard.press('ArrowDown');
    assert.equal(await page.locator('#dh').inputValue(), 'Hold only');
    assert.equal(await page.locator('#view .results h2').innerText(), 'Depositors · 1');
    assert.deepEqual(errors, []);
  });
});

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
  test(`B14 AC37 AC55: ${colorScheme} 테마에서 Vault Detail 글자(머리, 배지, 배너, Pending, 요약, 표, Accrued yield ok/neu/bad, Hold, 모달, not found)의 명도 대비가 4.5:1 이상이다`, async () => {
    await withApp({ hash: '/vault/VLT-001', colorScheme }, async ({ page, errors }) => {
      assert.deepEqual(await lowContrast(page, '#view'), [], `${colorScheme} Overview`);
      await page.locator('#vault-edit').click();
      await page.waitForSelector('#modal-root .modal');
      assert.deepEqual(await lowContrast(page, '#modal-root .modal'), [], `${colorScheme} 모달`);
      await page.keyboard.press('Escape');
      await page.evaluate(async (u) => {
        const m = (await import(u)) as Mod;
        const v = m.state.data.vaults[0];
        if (!v) throw new Error('VLT-001 없음');
        v.status = 'Closed to New Deposits';
        v.exposed = false;
        m.refresh();
      }, M);
      await lockAndTones(page);
      assert.deepEqual(await lowContrast(page, '#view'), [], `${colorScheme} 잠금, Hidden, warn 상태`);
      await page.locator('#view [data-tab="Depositors"]').click();
      const tones = await page.locator('#view tbody td:nth-child(6)').evaluateAll((tds) => tds.map((t) => t.className));
      assert.deepEqual(tones, ['t-ok', 't-neu', 't-bad']);
      assert.deepEqual(await lowContrast(page, '#view'), [], `${colorScheme} Depositors`);
      await page.locator('#vault-csv').click();
      assert.deepEqual(await lowContrast(page, '#toast'), [], `${colorScheme} toast`);
      await page.evaluate(() => {
        location.hash = '#/vault/VLT-999';
      });
      await page.waitForSelector('#view .notfound');
      assert.deepEqual(await lowContrast(page, '#view'), [], `${colorScheme} not found`);
      assert.deepEqual(errors, []);
    });
  });
}

test('AC46: lp 역할이면 FND-001 역할 규칙을 먼저 적용해 없는 볼트 주소에서도 not found 안내를 보이지 않는다', async () => {
  await withApp({ hash: '/dashboard' }, async ({ page, errors }) => {
    await page.selectOption('#role', 'lp');
    await page.evaluate(() => {
      location.hash = '#/vault/VLT-999';
    });
    await page.waitForTimeout(200);
    assert.doesNotMatch(await page.locator('#view').innerText(), /Vault VLT-999 not found/);
    await page.evaluate(() => {
      location.hash = '#/vault/VLT-001';
    });
    await page.waitForTimeout(200);
    assert.equal(await page.locator('#vault-edit').count(), 0);
    assert.deepEqual(errors, []);
  });
});

test('AC4 EX1: 제목 아래 줄의 주소만 고정폭 글꼴로 보인다', async () => {
  await withApp({ hash: '/vault/VLT-001' }, async ({ page, errors }) => {
    assert.equal(await page.locator('#view .page-head .sub').innerText(), 'VLT-001 · Curator Steakhouse · 0x7a3f…6a90 · Min deposit 10,000 USDC');
    const [mono, sub] = await page.locator('#view .page-head .sub .mono').evaluate((e) => [getComputedStyle(e).fontFamily, getComputedStyle(e.parentElement as Element).fontFamily]);
    assert.equal(await page.locator('#view .page-head .sub .mono').innerText(), '0x7a3f…6a90');
    assert.match(mono ?? '', /mono/i);
    assert.notEqual(mono, sub);
    assert.deepEqual(errors, []);
  });
});

test('AC29: VLT-002 화면에서 Edit을 누르면 그 볼트의 현재 name과 min이 미리 채워진다', async () => {
  await withApp({ hash: '/vault/VLT-002' }, async ({ page, errors }) => {
    const v = await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const x = m.state.data.vaults.find((y) => y.id === 'VLT-002');
      return { name: x?.name ?? '', min: String(x?.min ?? '') };
    }, M);
    await page.locator('#vault-edit').click();
    await page.waitForSelector('#modal-root .modal');
    assert.equal(await page.locator('#en').inputValue(), v.name);
    assert.equal(await page.locator('#en').inputValue(), 'Hanwha Earn Vault II');
    assert.equal(await page.locator('#em').inputValue(), v.min);
    assert.deepEqual(errors, []);
  });
});
