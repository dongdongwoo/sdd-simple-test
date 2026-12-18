// LPS-002 검증 담당 추가 E2E 테스트. 키보드만으로 하는 흐름(B13), 명도 대비(B14), 1280px · 400px 넘침(B10 B11),
// Esc · 포커스(Q6 답 D5, 부록 A8), 기관을 되돌릴 때 사유 갱신(R6 부록 B6), 붙여 넣기 500자(AC33), 실제 두 번 누름(AC19),
// 비활성 상태에서 누름(AC13)을 실제 브라우저로 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App, type OpenOptions } from './helpers.ts';

type Mod = typeof import('../web/app.ts');
const M = '/dist/app.js';
type Patch = (src: string) => string;

async function withApp(opts: OpenOptions & { patch?: Patch }, fn: (app: App) => Promise<void>): Promise<void> {
  const { patch, ...rest } = opts;
  const app = await openApp({ hash: '/lps', ...rest });
  const shim = 'globalThis.__name = globalThis.__name || ((f) => f);';
  await app.page.addInitScript(shim);
  await app.page.evaluate(shim);
  if (patch) {
    await app.page.route('**/dist/app.js', async (route) => {
      const res = await route.fetch();
      const src = await res.text();
      const next = patch(src);
      assert.notEqual(next, src, '번들 바꾸기가 맞지 않는다');
      await route.fulfill({ response: res, body: next });
    });
    await app.page.reload();
    await app.page.waitForSelector('#lps-register');
  }
  try {
    await fn(app);
  } finally {
    await app.close();
  }
}

// 후보 0건(R14)으로 바꾸는 번들 패치(e2e/lps-002.test.ts와 같은 방식).
const NO_CAND: Patch = (src) => src.replace('var LP_CAND = [', 'var LP_CAND = [][0] || [];\nvar LP_CAND_UNUSED = [');

interface Snap {
  requests: Array<{ id: string; target: string; summary: string; payload: Record<string, string>; by: string }>;
  audit: unknown[];
  seq: { req: number };
  lpList: unknown[];
}
async function snap(page: Page): Promise<Snap> {
  return page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    const d = m.state.data;
    return JSON.parse(JSON.stringify({ requests: d.requests, audit: d.audit, seq: d.seq, lpList: d.lpList })) as Snap;
  }, M);
}
const modalCount = (page: Page): Promise<number> => page.locator('#modal-root .modal').count();
const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');
const val = (page: Page, id: string): Promise<string> => page.locator(`#${id}`).inputValue();
const submitOff = (page: Page): Promise<boolean> => page.locator('#rl-submit').isDisabled();
const whyTexts = (page: Page): Promise<string[]> => page.locator('#modal-root .mf .why').allInnerTexts();
async function open(page: Page): Promise<void> {
  await page.locator('#lps-register').click();
  await page.waitForSelector('#modal-root .modal');
}

/** Tab을 눌러 조건에 맞는 요소에 포커스가 갈 때까지 이동한다. */
async function tabTo(page: Page, sel: string, max = 80): Promise<void> {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    const ok = await page.evaluate((p) => {
      const a = document.activeElement;
      return a instanceof HTMLElement && a.matches(p);
    }, sel);
    if (ok) return;
  }
  throw new Error(`Tab으로 ${sel}에 닿지 못했다`);
}

// ---- B13: 키보드만으로 ----

test('verify B13 AC14 AC15 AC18: 키보드만으로 모달을 열고 표시 이름을 고쳐 제출한다', async () => {
  await withApp({}, async ({ page, errors }) => {
    await tabTo(page, '#lps-register');
    await page.keyboard.press('Enter');
    await page.waitForSelector('#rl-inst');
    await tabTo(page, '#rl-show', 10);
    await page.keyboard.press('Control+A');
    await page.keyboard.type('Inst D Capital');
    await tabTo(page, '#rl-submit', 10);
    await page.keyboard.press('Enter');
    assert.equal(await modalCount(page), 0);
    const d = await snap(page);
    assert.equal(d.requests[0]?.id, 'REQ-L-0013');
    assert.equal(d.requests[0]?.summary, 'Register LP · shown as Inst D Capital');
    assert.equal(await page.locator('#toast').innerText(), 'REQ-L-0013 created — waiting in Approvals › Lending');
    assert.deepEqual(errors, []);
  });
});

test('verify B13 AC20: 키보드로 [Cancel]을 누르면 요청 없이 닫히고 포커스는 [+ Register LP]로 돌아간다(D5)', async () => {
  await withApp({}, async ({ page }) => {
    const before = await snap(page);
    await tabTo(page, '#lps-register');
    await page.keyboard.press('Enter');
    await page.waitForSelector('#rl-inst');
    await tabTo(page, '#rl-cancel', 10);
    await page.keyboard.press('Enter');
    assert.equal(await modalCount(page), 0);
    assert.deepEqual(await snap(page), before);
    assert.equal(await activeId(page), 'lps-register');
  });
});

// ---- Q6 답(D5) · 부록 A8: Esc와 포커스 ----

test('verify Q6(D5) A8 AC20: Esc로 닫으면 Cancel과 같이 요청 · 감사 기록 · seq.req가 그대로이고 포커스가 돌아간다', async () => {
  await withApp({}, async ({ page, errors }) => {
    const before = await snap(page);
    await open(page);
    await page.locator('#rl-show').fill('changed');
    await page.keyboard.press('Escape');
    assert.equal(await modalCount(page), 0);
    assert.deepEqual(await snap(page), before);
    assert.equal(await activeId(page), 'lps-register');
    assert.deepEqual(errors, []);
  });
});

test('verify Q6(D5): Tab 포커스는 모달 밖으로 나가지 않는다', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    for (let i = 0; i < 15; i++) {
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(() => document.activeElement?.closest('#modal-root .modal') !== null), true, `Tab ${i + 1}`);
    }
    for (let i = 0; i < 15; i++) {
      await page.keyboard.press('Shift+Tab');
      assert.equal(await page.evaluate(() => document.activeElement?.closest('#modal-root .modal') !== null), true, `Shift+Tab ${i + 1}`);
    }
  });
});

test('verify R14 A8 AC44 Q6(D5): 후보 0건 모달은 첫 포커스가 모달 안 버튼이고, Esc · [✕]로 요청 없이 닫힌다', async () => {
  await withApp({ patch: NO_CAND }, async ({ page, errors }) => {
    const before = await snap(page);
    await open(page);
    const focus = await page.evaluate(() => {
      const a = document.activeElement;
      return a instanceof HTMLButtonElement && a.closest('#modal-root .modal') !== null && !a.disabled;
    });
    assert.equal(focus, true);
    await page.keyboard.press('Escape');
    assert.equal(await modalCount(page), 0);
    assert.deepEqual(await snap(page), before);
    await open(page);
    await page.locator('#rl-close').click();
    assert.equal(await modalCount(page), 0);
    assert.deepEqual(await snap(page), before);
    assert.deepEqual(errors, []);
  });
});

// ---- R6 · 부록 B6: 기관을 바꿀 때마다 다시 판정 ----

test('verify R6 B6 AC10 AC26: F로 바꿨다가 D · E로 돌아오면 사유가 사라지고 활성이 된다', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    await page.locator('#rl-inst').selectOption('INV-L006 · Institution F');
    assert.equal(await submitOff(page), true);
    assert.deepEqual(await whyTexts(page), ['KYB not completed']);
    await page.locator('#rl-inst').selectOption('INV-L004 · Institution D');
    assert.equal(await submitOff(page), false);
    assert.deepEqual(await whyTexts(page), []);
    assert.equal(await val(page, 'rl-show'), 'Institution D');
    // 표시 이름을 비운 상태에서 기관을 바꾸면 새 기관 name이 들어와 다시 활성
    await page.locator('#rl-show').fill('');
    assert.deepEqual(await whyTexts(page), ['Display name required']);
    await page.locator('#rl-inst').selectOption('INV-L005 · Institution E');
    assert.equal(await val(page, 'rl-show'), 'Institution E');
    assert.equal(await submitOff(page), false);
    assert.deepEqual(await whyTexts(page), []);
  });
});

test('verify AC13: 표시 이름을 비워 비활성이 된 버튼을 눌러도 요청이 생기지 않고 모달이 열려 있다', async () => {
  await withApp({}, async ({ page }) => {
    const before = await snap(page);
    await open(page);
    await page.locator('#rl-show').fill('   ');
    assert.equal(await submitOff(page), true);
    await page.locator('#rl-submit').click({ force: true });
    assert.deepEqual(await snap(page), before);
    assert.equal(await modalCount(page), 1);
  });
});

// ---- AC33: 붙여 넣기 ----

test('verify AC33: 600자를 한 번에 붙여 넣어도(insertText) 칸 값은 500자', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    await page.locator('#rl-show').fill('');
    await page.locator('#rl-show').focus();
    await page.keyboard.insertText('b'.repeat(600));
    assert.equal((await val(page, 'rl-show')).length, 500);
    await page.locator('#rl-submit').click();
    const d = await snap(page);
    assert.equal(d.requests[0]?.payload['show']?.length, 500);
  });
});

// ---- AC19: 실제 마우스 두 번 누름 ----

test('verify AC19: 마우스로 [Submit for approval]을 두 번 눌러도(dblclick) 요청은 한 건, seq.req는 14', async () => {
  await withApp({}, async ({ page, errors }) => {
    await open(page);
    await page.locator('#rl-submit').dblclick();
    await page.waitForTimeout(100);
    const d = await snap(page);
    assert.equal(d.requests.length, 2);
    assert.equal(d.seq.req, 14);
    assert.equal(d.audit.length, 1);
    assert.equal(await modalCount(page), 0);
    assert.deepEqual(errors, []);
  });
});

test('verify AC19 Q12: 첫 누름 직후 잡아 둔 [Submit for approval] 요소가 비활성이고, 다시 눌러도 요청은 한 건', async () => {
  await withApp({}, async ({ page, errors }) => {
    await open(page);
    const r = await page.evaluate(() => {
      const b = document.getElementById('rl-submit');
      if (!(b instanceof HTMLButtonElement)) return { ok: false, before: false, after: false, connected: true };
      const before = b.disabled;
      b.click();
      const after = b.disabled;
      const connected = b.isConnected;
      // 같은 요소를 한 번 더 누른다(빠른 두 번째 누름).
      b.click();
      return { ok: true, before, after, connected };
    });
    assert.equal(r.ok, true);
    assert.equal(r.before, false, '누르기 전에는 활성');
    assert.equal(r.after, true, '첫 누름에서 버튼이 비활성이 된다(AC19)');
    assert.equal(r.connected, false, '모달이 닫혀 버튼이 문서에서 빠진다');
    const d = await snap(page);
    assert.equal(d.requests.length, 2);
    assert.equal(d.seq.req, 14);
    assert.equal(d.audit.length, 1);
    assert.equal(await modalCount(page), 0);
    assert.deepEqual(errors, []);
  });
});

// ---- B10 · B11: 넘침 ----

const overflowIn = (page: Page): Promise<string[]> =>
  page.evaluate(() => {
    const out: string[] = [];
    const root = document.querySelector('#modal-root .modal');
    if (!root) return ['no modal'];
    for (const e of [root, ...Array.from(root.querySelectorAll('*'))]) {
      if (!(e instanceof HTMLElement) || e.getClientRects().length === 0) continue;
      if (e instanceof HTMLInputElement || e instanceof HTMLSelectElement || e instanceof HTMLOptionElement) continue;
      if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== 'visible') out.push(`${e.tagName}#${e.id}.${e.className} scroll ${e.scrollWidth}>${e.clientWidth}`);
    }
    const box = root.getBoundingClientRect();
    for (const e of Array.from(root.querySelectorAll('label, .h, .why, .rl-notice, .rl-empty, button, input, select'))) {
      const r = e.getBoundingClientRect();
      if (r.width === 0) continue;
      if (r.left < box.left - 1 || r.right > box.right + 1) out.push(`${e.tagName}#${e.id}.${e.className} outside ${r.left}-${r.right} / ${box.left}-${box.right}`);
    }
    if (document.documentElement.scrollWidth > document.documentElement.clientWidth) out.push('document scroll');
    return out;
  });

for (const width of [1280, 400] as const) {
  test(`verify B10 B11: 폭 ${width}px에서 모달(D, F, 빈 표시 이름) 안 내용이 잘리거나 넘치지 않고 문서 가로 스크롤이 없다`, async () => {
    await withApp({ width }, async ({ page, errors }) => {
      await open(page);
      assert.deepEqual(await overflowIn(page), [], 'D');
      await page.locator('#rl-inst').selectOption('INV-L006 · Institution F');
      assert.deepEqual(await overflowIn(page), [], 'F');
      await page.locator('#rl-inst').selectOption('INV-L004 · Institution D');
      await page.locator('#rl-show').fill('');
      assert.deepEqual(await overflowIn(page), [], 'empty show');
      assert.deepEqual(errors, []);
    });
  });

  test(`verify B10 B11 R14: 폭 ${width}px에서 후보 0건 모달 안 내용이 잘리거나 넘치지 않는다`, async () => {
    await withApp({ width, patch: NO_CAND }, async ({ page, errors }) => {
      await open(page);
      assert.deepEqual(await overflowIn(page), []);
      assert.deepEqual(errors, []);
    });
  });
}

// ---- B14: 명도 대비(e2e/lps-001-verify.test.ts와 같은 측정 방식) ----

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
    const ratioOf = (fgCss: string, e: Element): number => {
      const bg = bgOf(e);
      const fgRaw = parse(fgCss);
      const fg = over([fgRaw[0], fgRaw[1], fgRaw[2], fgRaw[3] * opacityOf(e)], bg);
      const l1 = lum(fg);
      const l2 = lum(bg);
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    };
    const out: string[] = [];
    for (const root of Array.from(document.querySelectorAll(sel))) {
      for (const e of [root, ...Array.from(root.querySelectorAll('*'))]) {
        if ((e as HTMLElement).getClientRects().length === 0) continue;
        const cs = getComputedStyle(e);
        if (cs.visibility === 'hidden') continue;
        // 입력 칸 값(읽기 전용 칸 포함)도 글자로 본다.
        const isField = e instanceof HTMLInputElement || e instanceof HTMLSelectElement;
        const hasText = Array.from(e.childNodes).some((n) => n.nodeType === 3 && (n.textContent ?? '').trim() !== '');
        if (!hasText && !isField) continue;
        if (e.closest(':disabled')) continue;
        const ratio = ratioOf(cs.color, e);
        if (ratio < 4.5) out.push(`${e.tagName}#${e.id}.${(e as HTMLElement).className} "${(e.textContent ?? '').trim().slice(0, 30)}" ${ratio.toFixed(2)}`);
      }
    }
    return out;
  }, scope);

for (const colorScheme of ['light', 'dark'] as const) {
  test(`verify B14: ${colorScheme} 테마에서 Register LP 모달(라벨, 도움말, 읽기 전용 칸, 안내 문장, 사유 글자 셋)의 명도 대비가 4.5:1 이상이다`, async () => {
    await withApp({ colorScheme }, async ({ page, errors }) => {
      await open(page);
      assert.deepEqual(await lowContrast(page, '#modal-root'), [], `${colorScheme} D`);
      await page.locator('#rl-show').fill('');
      assert.deepEqual(await whyTexts(page), ['Display name required']);
      assert.deepEqual(await lowContrast(page, '#modal-root'), [], `${colorScheme} Display name required`);
      await page.locator('#rl-inst').selectOption('INV-L006 · Institution F');
      assert.deepEqual(await whyTexts(page), ['KYB not completed']);
      assert.deepEqual(await lowContrast(page, '#modal-root'), [], `${colorScheme} KYB not completed`);
      await page.locator('#rl-inst').selectOption('INV-L004 · Institution D');
      await page.locator('#rl-submit').click();
      assert.deepEqual(await lowContrast(page, '#toast'), [], `${colorScheme} toast`);
      assert.deepEqual(errors, []);
    });
  });

  test(`verify B14: ${colorScheme} 테마에서 "No lending wallet" 사유와 후보 0건 "No results"의 명도 대비가 4.5:1 이상이다`, async () => {
    const noWallet: Patch = (src) => src.replace('"wallet": "0x9ab1\\u20263f20"', '"wallet": "\\u2014"');
    await withApp({ colorScheme, patch: noWallet }, async ({ page }) => {
      await open(page);
      assert.deepEqual(await whyTexts(page), ['No lending wallet']);
      assert.deepEqual(await lowContrast(page, '#modal-root'), [], `${colorScheme} No lending wallet`);
    });
    await withApp({ colorScheme, patch: NO_CAND }, async ({ page }) => {
      await open(page);
      assert.ok((await page.locator('#modal-root .modal').innerText()).includes('No results'));
      assert.deepEqual(await lowContrast(page, '#modal-root'), [], `${colorScheme} No results`);
    });
  });
}

// ---- AC31 + Q6 답(D5): 누르는 순간 막힌 뒤에도 Tab 포커스는 모달 안에 있다 ----

test('verify AC31 Q6(D5): 키보드로 누른 제출이 누르는 순간 판정에 막혀도 Tab 포커스는 모달 안에 머문다', async () => {
  await withApp({}, async ({ page }) => {
    const before = await snap(page);
    await open(page);
    await page.locator('#rl-submit').focus();
    await page.evaluate(() => {
      (document.getElementById('rl-show') as HTMLInputElement).value = '   ';
    });
    await page.keyboard.press('Enter');
    assert.deepEqual(await snap(page), before);
    assert.equal(await modalCount(page), 1);
    assert.deepEqual(await whyTexts(page), ['Display name required']);
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(() => document.activeElement?.closest('#modal-root .modal') !== null), true, `Tab ${i + 1}`);
    }
  });
});
