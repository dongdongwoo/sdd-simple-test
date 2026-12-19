// LPS-001 검증 담당 추가 E2E 테스트. 키보드 조작(B13), 명도 대비(B14), 두 번 누름의 비활성(AC35), IME Enter(AC39),
// 모달을 연 시점의 배너 값(AC17), 마지막 LP가 사라진 뒤 빈 표(AC30 AC33 AC42), 내려받기 없음(AC27), 모달 열린 채 새로 고침(AC38).
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App, type OpenOptions } from './helpers.ts';

type Mod = typeof import('../web/app.ts');
const M = '/dist/app.js';

async function withApp(opts: OpenOptions, fn: (app: App) => Promise<void>): Promise<void> {
  const app = await openApp({ hash: '/lps', ...opts });
  const shim = 'globalThis.__name = globalThis.__name || ((f) => f);';
  await app.page.addInitScript(shim);
  await app.page.evaluate(shim);
  try {
    await fn(app);
  } finally {
    await app.close();
  }
}

interface Snap {
  requests: Array<{ id: string; type: string; target: string; summary: string; payload: Record<string, unknown>; by: string; status: string }>;
  audit: Array<{ action: string; target: string; reason: string }>;
  seq: { req: number };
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
    },
    [M, code] as const,
  );
}
const revokeBtn = (page: Page, inv: string) => page.locator(`#view button[data-action="lps-revoke"][data-value="${inv}"]`);
const modalCount = (page: Page): Promise<number> => page.locator('#modal-root .modal').count();
const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');
const activeIsRevoke = (page: Page, inv: string): Promise<boolean> =>
  page.evaluate((v) => {
    const a = document.activeElement;
    return a instanceof HTMLElement && a.dataset['action'] === 'lps-revoke' && a.dataset['value'] === v;
  }, inv);

/** Tab을 눌러 조건에 맞는 요소에 포커스가 갈 때까지 이동한다. */
async function tabTo(page: Page, pred: string, max = 80): Promise<void> {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    const ok = await page.evaluate((p) => {
      const a = document.activeElement;
      return a instanceof HTMLElement && a.matches(p);
    }, pred);
    if (ok) return;
  }
  throw new Error(`Tab으로 ${pred}에 닿지 못했다`);
}

// ---- B13: 키보드만으로 조작 ----

test('verify B13 AC27 AC16 AC20 AC21: 키보드만으로 [Export CSV], [Revoke] 열기, 사유 입력, 제출', async () => {
  await withApp({}, async ({ page, errors }) => {
    await tabTo(page, '#lps-csv');
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#toast').innerText(), 'CSV exported');
    await tabTo(page, 'button[data-action="lps-revoke"][data-value="INV-L003"]');
    await page.keyboard.press('Enter');
    assert.equal(await modalCount(page), 1);
    assert.equal(await page.locator('#modal-title').innerText(), 'Revoke LP · Institution C');
    assert.equal(await activeId(page), 'lr2');
    await page.keyboard.type('Regulatory review');
    await tabTo(page, '#lr2-submit', 10);
    await page.keyboard.press('Enter');
    assert.equal(await modalCount(page), 0);
    assert.equal(await page.locator('#toast').innerText(), 'REQ-L-0013 created — waiting in Approvals › Lending');
    const d = await snap(page);
    const q = d.requests[0];
    assert.deepEqual(q && [q.id, q.target, q.summary, q.payload], ['REQ-L-0013', 'INV-L003 · Institution C', 'Revoke LP · Regulatory review', { inv: 'INV-L003' }]);
    assert.deepEqual(errors, []);
  });
});

test('verify B13 AC24 AC39: 키보드로 [Cancel]을 눌러 닫으면 요청이 없고 포커스는 연 [Revoke], Space로도 열린다', async () => {
  await withApp({}, async ({ page, errors }) => {
    await tabTo(page, 'button[data-action="lps-revoke"][data-value="INV-L001"]');
    await page.keyboard.press('Space');
    assert.equal(await modalCount(page), 1);
    await page.keyboard.type('x');
    await tabTo(page, '#modal-root [data-modal="cancel"]', 10);
    await page.keyboard.press('Enter');
    assert.equal(await modalCount(page), 0);
    assert.equal((await snap(page)).requests.length, 1);
    assert.equal(await activeIsRevoke(page, 'INV-L001'), true);
    assert.deepEqual(errors, []);
  });
});

test('verify AC39: Shift+Tab도 모달 밖으로 나가지 않는다', async () => {
  await withApp({}, async ({ page }) => {
    await revokeBtn(page, 'INV-L001').click();
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('Shift+Tab');
      assert.equal(await page.evaluate(() => !!document.activeElement?.closest('#modal-root .modal')), true, String(i));
    }
  });
});

// ---- AC39: IME 조합 중 Enter ----

test('verify AC39: 사유 칸에서 IME 조합 중 Enter는 제출하지 않는다', async () => {
  await withApp({}, async ({ page, errors }) => {
    await revokeBtn(page, 'INV-L001').click();
    await page.locator('#lr2').fill('사유');
    await page.evaluate(() => {
      const t = document.getElementById('lr2');
      if (!t) return;
      t.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true, data: '' }));
      t.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true }));
      t.dispatchEvent(new KeyboardEvent('keydown', { key: 'Process', keyCode: 229, bubbles: true, cancelable: true }));
      t.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '사유' }));
    });
    assert.equal(await modalCount(page), 1);
    const d = await snap(page);
    assert.equal(d.requests.length, 1);
    assert.equal(d.seq.req, 13);
    assert.deepEqual(errors, []);
  });
});

// ---- AC35: 첫 누름에서 비활성 ----

test('verify AC35 EX22: 첫 누름에서 [Submit for approval]이 disabled가 되고, 두 번째 누름은 요청을 더 만들지 않는다', async () => {
  await withApp({}, async ({ page, errors }) => {
    await revokeBtn(page, 'INV-L001').click();
    await page.locator('#lr2').fill('Regulatory review');
    const r = await page.evaluate(() => {
      const b = document.getElementById('lr2-submit');
      if (!(b instanceof HTMLButtonElement)) return { first: false, second: false };
      b.click();
      const first = b.disabled;
      b.click();
      return { first, second: b.disabled };
    });
    assert.deepEqual(r, { first: true, second: true });
    const d = await snap(page);
    assert.equal(d.requests.length, 2);
    assert.deepEqual(d.requests.map((q) => q.id), ['REQ-L-0013', 'REQ-L-0012']);
    assert.equal(d.seq.req, 14);
    assert.equal(d.audit.length, 1);
    assert.equal(await modalCount(page), 0);
    assert.deepEqual(errors, []);
  });
});

// ---- AC17: 모달을 연 시점의 값 ----

test('verify AC17: 배너 값은 모달을 연 시점의 그 LP 기준이다(연 뒤 데이터가 바뀌어도 배너는 그대로)', async () => {
  await withApp({}, async ({ page }) => {
    await revokeBtn(page, 'INV-L001').click();
    const before = await page.locator('#modal-root .banner.warn').innerText();
    assert.ok(before.includes('1 open offer(s) stay until expiry or cancel'));
    assert.ok(before.includes('Lending (2,000,000 USDC) and claims are unaffected.'));
    await mutate(page, "for (const rows of Object.values(d.lps)) for (const r of rows) if (r.lp === 'INV-L001 · Institution A') { r.sup = 1; if (r.order) r.order.st = 'Open'; }");
    await page.locator('#lr2').fill(' ');
    await page.locator('#lr2-submit').click();
    assert.equal(await page.locator('#modal-root .banner.warn').innerText(), before);
  });
});

test('verify AC17 AC11: 모달을 다시 열면 그때의 값(Matured 포함 sup 합)으로 배너를 그린다', async () => {
  await withApp({}, async ({ page }) => {
    await mutate(page, "const r = d.lps['MKT-1209'].find((x) => x.lp === 'INV-L003 · Institution C' && x.order === null); r.sup = 705000;");
    await page.evaluate(async (u) => ((await import(u)) as Mod).refresh(), M);
    await revokeBtn(page, 'INV-L003').click();
    const b = await page.locator('#modal-root .banner.warn').innerText();
    assert.ok(b.includes('Lending (2,005,000 USDC) and claims are unaffected.'), b);
    assert.ok(b.includes('0 open offer(s) stay until expiry or cancel'), b);
  });
});

// ---- AC30 AC33 AC42: 마지막 LP가 사라짐 ----

test('verify AC30 AC33 AC42: 모달을 연 뒤 lpList가 비면 stale 토스트, 다시 그린 표는 "No results"와 "LPs · 0", 포커스 body', async () => {
  await withApp({}, async ({ page, errors }) => {
    await revokeBtn(page, 'INV-L001').click();
    await mutate(page, 'd.lpList.splice(0);');
    await page.locator('#lr2').fill('Regulatory review');
    await page.locator('#lr2-submit').click();
    assert.equal(await modalCount(page), 0);
    assert.equal(await page.locator('#toast').innerText(), 'Changed by another action. Try again.');
    assert.equal(await page.locator('#view td.empty').innerText(), 'No results');
    assert.equal(await page.locator('#view h2', { hasText: 'LPs · ' }).innerText(), 'LPs · 0');
    assert.deepEqual(await page.locator('#view .stat .v').allInnerTexts(), ['0', '0', 'USDC 0.00M']);
    assert.equal(await page.evaluate(() => document.activeElement === document.body), true);
    const d = await snap(page);
    assert.equal(d.requests.length, 1);
    assert.equal(d.audit.length, 0);
    assert.equal(d.seq.req, 13);
    assert.deepEqual(errors, []);
  });
});

test('verify AC33 AC42: 모달을 연 뒤 다른 LP만 바뀌면 그 LP 행은 그대로, 대상 LP만 stale 판정한다', async () => {
  await withApp({}, async ({ page }) => {
    await revokeBtn(page, 'INV-L003').click();
    await mutate(page, "d.lpList[0].st = 'Revoked';");
    await page.locator('#lr2').fill('Regulatory review');
    await page.locator('#lr2-submit').click();
    const d = await snap(page);
    assert.equal(d.requests[0]?.id, 'REQ-L-0013');
    assert.equal(d.requests[0]?.target, 'INV-L003 · Institution C');
    // 다시 그린 요약은 닫힌 시점 데이터(INV-L001 Revoked)
    assert.equal((await page.locator('#view .stat .v').allInnerTexts())[0], '1');
  });
});

// ---- AC27: 내려받기 없음 ----

test('verify AC27 EX23: [Export CSV]를 연달아 눌러도 내려받기가 일어나지 않고 데이터가 바뀌지 않는다', async () => {
  await withApp({}, async ({ page, errors }) => {
    let downloads = 0;
    page.on('download', () => {
      downloads++;
    });
    const hash = await page.evaluate(() => location.hash);
    await page.locator('#lps-csv').click();
    await page.locator('#lps-csv').click();
    await page.waitForTimeout(300);
    assert.equal(downloads, 0);
    assert.equal(await page.locator('#toast').innerText(), 'CSV exported');
    assert.equal(await page.evaluate(() => location.hash), hash);
    const d = await snap(page);
    assert.equal(d.requests.length, 1);
    assert.equal(d.seq.req, 13);
    assert.equal(d.audit.length, 0);
    assert.deepEqual(errors, []);
  });
});

// ---- AC38: 모달이 열린 채 새로 고침 ----

test('verify AC38: 모달이 열린 채 새로 고치면 모달이 없고 데이터는 초기값', async () => {
  await withApp({}, async ({ page }) => {
    await revokeBtn(page, 'INV-L001').click();
    await page.locator('#lr2').fill('Regulatory review');
    await page.reload();
    await page.waitForSelector('#view tbody tr');
    assert.equal(await modalCount(page), 0);
    const d = await snap(page);
    assert.equal(d.requests.length, 1);
    assert.equal(d.seq.req, 13);
    assert.equal(d.audit.length, 0);
  });
});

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
  test(`verify B14: ${colorScheme} 테마에서 LP 목록(요약, 표, 배지, Not shown, 안내 문구), Revoke 모달, 토스트 글자의 명도 대비가 4.5:1 이상이다`, async () => {
    await withApp({ colorScheme }, async ({ page, errors }) => {
      // Revoke pending(warn) 배지도 보이게 INV-L003에 해제 요청을 하나 만든다.
      await revokeBtn(page, 'INV-L003').click();
      await page.locator('#lr2').fill('Regulatory review');
      await page.locator('#lr2-submit').click();
      assert.deepEqual(await lowContrast(page, '#view'), [], `${colorScheme} view`);
      assert.deepEqual(await lowContrast(page, '#toast'), [], `${colorScheme} toast`);
      await revokeBtn(page, 'INV-L001').click();
      assert.deepEqual(await lowContrast(page, '#modal-root'), [], `${colorScheme} modal`);
      assert.deepEqual(errors, []);
    });
  });
}
