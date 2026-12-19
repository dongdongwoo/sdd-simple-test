// MKT-006 검증 담당 E2E. 키보드만으로 하는 등록 흐름(B13), 넘침(B10 B11), 대비(B14), 누르는 순간 재판정(AC34),
// 게이트 수에 따른 기본 이름(AC8 AC10), 유형을 여러 번 바꿀 때 주소 유지(AC46)와 사유 순서(AC47)를 실제 브라우저로 본다.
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

const GATES = '/markets?tab=Gates';
const modalCount = (page: Page): Promise<number> => page.locator('#modal-root .modal').count();
const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');
const val = (page: Page, id: string): Promise<string> => page.locator(`#${id}`).inputValue();
const submitOff = (page: Page): Promise<boolean> => page.locator('#rg-submit').isDisabled();
const whyTexts = (page: Page): Promise<string[]> => page.locator('#modal-root .mf .why').allInnerTexts();

interface Snap {
  requests: Array<Record<string, unknown>>;
  audit: Array<Record<string, unknown>>;
  seq: { req: number };
  gates: Array<Record<string, unknown>>;
}
async function snap(page: Page): Promise<Snap> {
  return page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    const d = m.state.data;
    return JSON.parse(JSON.stringify({ requests: d.requests, audit: d.audit, seq: d.seq, gates: d.gates })) as Snap;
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
async function open(page: Page): Promise<void> {
  await page.locator('#gate-register').click();
  await page.waitForSelector('#rg-kind');
}
async function readAddr(page: Page, addr: string): Promise<void> {
  await page.locator('#rg-addr').fill(addr);
  await page.locator('#rg-read').click();
}
async function tabTo(page: Page, id: string, max = 300): Promise<void> {
  for (let i = 0; i < max; i++) {
    if ((await activeId(page)) === id) return;
    await page.keyboard.press('Tab');
  }
  assert.fail(`Tab으로 #${id}에 닿지 못했다`);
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

/** 모달 안에서 잘리거나 가로로 넘치는 요소, 문서 전체 가로 스크롤, 모달이 화면 밖으로 나가는지. */
async function overflow(page: Page): Promise<{ over: string[]; docScroll: boolean; out: boolean }> {
  return page.evaluate(() => ({
    over: [...document.querySelectorAll('#modal-root *')]
      .filter((e) => {
        const h = e as HTMLElement;
        if (h.tagName === 'INPUT' || h.tagName === 'SELECT') return false;
        return h.clientWidth > 0 && h.scrollWidth > h.clientWidth + 1;
      })
      .map((e) => `${e.tagName}#${e.id}.${(e as HTMLElement).className}`),
    docScroll: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    out: [...document.querySelectorAll('#modal-root .modal')].some((m) => {
      const r = m.getBoundingClientRect();
      return r.left < 0 || r.right > document.documentElement.clientWidth + 1;
    }),
  }));
}

test('B13 AC1 AC37 AC19 EX14: 키보드만으로 모달을 열고 Vault를 골라 읽고 제출한다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await tabTo(page, 'gate-register');
    await page.keyboard.press('Enter');
    await page.waitForSelector('#rg-kind');
    assert.equal(await activeId(page), 'rg-kind');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    assert.equal(await val(page, 'rg-kind'), 'Vault');
    assert.equal(await val(page, 'rg-name'), 'DAP Vault Gate 02');
    assert.ok((await page.locator('#modal-root .modal').innerText()).includes('After approval, send the contract address'));
    await tabTo(page, 'rg-addr', 10);
    await page.keyboard.type('0x5b80');
    await tabTo(page, 'rg-read', 5);
    await page.keyboard.press('Enter');
    assert.equal(await val(page, 'rg-addr'), '0x5b80…d2f4');
    await tabTo(page, 'rg-submit', 10);
    await page.keyboard.press('Enter');
    assert.equal(await modalCount(page), 0);
    const q = (await snap(page)).requests[0] ?? {};
    assert.deepEqual([q['type'], q['target'], q['summary'], q['payload']], [
      'gate_register',
      'DAP Vault Gate 02',
      'Register Vault gate · 0x5b80…d2f4',
      { kind: 'Vault', addr: '0x5b80…d2f4', name: 'DAP Vault Gate 02' },
    ]);
    assert.equal(await activeId(page), 'gate-register');
    assert.deepEqual(errors, []);
  });
});

test('B13 AC3: 키보드로 [Cancel]을 누르면 닫히고 데이터는 그대로', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    const before = await snap(page);
    await open(page);
    await readAddr(page, '0xE62B');
    await page.locator('#rg-cancel').focus();
    await page.keyboard.press('Space');
    assert.equal(await modalCount(page), 0);
    assert.deepEqual(await snap(page), before);
    assert.equal(await activeId(page), 'gate-register');
    assert.deepEqual(errors, []);
  });
});

test('AC6: 선택 상자의 선택지는 Enter, Liquidator, Vault 순서이고 처음은 Enter', async () => {
  await withApp({ hash: GATES }, async ({ page }) => {
    await open(page);
    assert.deepEqual(await page.locator('#rg-kind option').allInnerTexts(), ['Enter', 'Liquidator', 'Vault']);
    assert.equal(await val(page, 'rg-kind'), 'Enter');
  });
});

test('AC34: 이름 칸 값이 input 이벤트 없이 비었을 때 누르면 다시 판정해 요청을 만들지 않는다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    const before = await snap(page);
    await open(page);
    await readAddr(page, '0xE62B');
    assert.equal(await submitOff(page), false);
    await page.evaluate(() => {
      (document.getElementById('rg-name') as HTMLInputElement).value = '   ';
    });
    await page.locator('#rg-submit').click();
    assert.deepEqual(await snap(page), before);
    assert.equal(await modalCount(page), 1);
    assert.equal(await page.locator('#toast').count(), 0);
    assert.deepEqual(errors, []);
  });
});

test('AC34: IME 조합 중 이름을 비운 채 누르면 다시 판정해 요청을 만들지 않는다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    const before = await snap(page);
    await open(page);
    await readAddr(page, '0xE62B');
    await page.evaluate(() => {
      const box = document.getElementById('rg-name') as HTMLInputElement;
      box.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
      box.value = '';
      box.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }));
      (document.getElementById('rg-submit') as HTMLButtonElement).click();
    });
    assert.deepEqual(await snap(page), before);
    assert.equal(await modalCount(page), 1);
    assert.deepEqual(errors, []);
  });
});

test('AC24: 실제 더블클릭에도 요청은 한 건, seq.req는 1만 늘어난다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await open(page);
    await readAddr(page, '0xE62B');
    await page.locator('#rg-submit').dblclick();
    const d = await snap(page);
    assert.equal(d.requests.length, 2);
    assert.equal(d.seq.req, 14);
    assert.equal(d.audit.filter((a) => a['action'] === 'Request created · Gate registration').length, 1);
    assert.equal(await modalCount(page), 0);
    assert.deepEqual(errors, []);
  });
});

test('AC10 AC8 R4: 같은 유형 행 수(st 무관)로 nn을 세고, 0건이면 01, 99건을 넘으면 자르지 않는다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await mutate(
      page,
      "for (let i = 0; i < 99; i++) d.gates.push({ id: 'EG-x' + i, kind: 'Enter', name: 'x' + i, addr: '0x' + i, st: i % 2 ? 'Deregistered' : 'Registered', since: '2026-01-01' }); d.gates.splice(d.gates.findIndex((g) => g.kind === 'Liquidator'), 1);",
    );
    await open(page);
    assert.equal(await val(page, 'rg-name'), 'DAP Enter Gate 101');
    await page.locator('#rg-kind').selectOption('Liquidator');
    assert.equal(await val(page, 'rg-name'), 'DAP Liquidator Gate 01');
    await page.locator('#rg-kind').selectOption('Vault');
    assert.equal(await val(page, 'rg-name'), 'DAP Vault Gate 02');
    assert.deepEqual(errors, []);
  });
});

test('AC46 AC7 AC47: 빈 주소 · 후보에 없는 주소는 유형을 여러 번 바꿔도 그대로이고 읽기 결과는 매번 지워진다', async () => {
  await withApp({ hash: GATES }, async ({ page }) => {
    await open(page);
    for (const k of ['Liquidator', 'Vault', 'Enter']) {
      await page.locator('#rg-kind').selectOption(k);
      assert.equal(await val(page, 'rg-addr'), '', k);
    }
    await readAddr(page, ' 0xabcdef12 ');
    assert.equal(await submitOff(page), false);
    for (const k of ['Vault', 'Liquidator', 'Enter']) {
      await page.locator('#rg-kind').selectOption(k);
      assert.equal(await val(page, 'rg-addr'), '0xabcdef12', k);
      assert.equal(await submitOff(page), true, k);
      assert.deepEqual(await whyTexts(page), ['Read from chain first'], k);
      await page.locator('#rg-read').click();
      assert.equal(await submitOff(page), false, k);
    }
  });
});

test('AC47 AC18: 읽은 뒤 이름을 비우고 주소를 고치면 사유는 "Read from chain first" 하나, 다시 읽으면 "Enter a gate name"', async () => {
  await withApp({ hash: GATES }, async ({ page }) => {
    await open(page);
    await readAddr(page, '0xE62B');
    await page.locator('#rg-name').fill('');
    assert.deepEqual(await whyTexts(page), ['Enter a gate name']);
    await page.locator('#rg-addr').fill('');
    assert.deepEqual(await whyTexts(page), ['Read from chain first']);
    await page.locator('#rg-addr').fill('0x7f00');
    assert.deepEqual(await whyTexts(page), ['Read from chain first']);
    await page.locator('#rg-read').click();
    assert.deepEqual(await whyTexts(page), ['Enter a gate name']);
    assert.equal(await submitOff(page), true);
    // 사유 글자는 버튼 바로 왼쪽에 있다
    const prevIsWhy = await page.evaluate(() => document.getElementById('rg-submit')?.previousElementSibling?.classList.contains('why') ?? false);
    assert.equal(prevIsWhy, true);
  });
});

test('AC40: 사유가 "Enter a gate name"일 때도 비활성 버튼에 disabled 속성이 있고 Tab 포커스가 가지 않는다', async () => {
  await withApp({ hash: GATES }, async ({ page }) => {
    await open(page);
    await readAddr(page, '0xE62B');
    await page.locator('#rg-name').fill('');
    assert.equal(await page.locator('#rg-submit').getAttribute('disabled'), '');
    const seen = new Set<string>();
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      seen.add(await activeId(page));
    }
    assert.ok(!seen.has('rg-submit'));
  });
});

for (const width of [1280, 400] as const) {
  test(`B10 B11 R8 AC47: 폭 ${width}px에서 긴 입력 · Vault 안내 · 사유 글자가 있어도 모달 안이 넘치지 않고 문서 가로 스크롤이 없다`, async () => {
    await withApp({ hash: GATES, width }, async ({ page, errors }) => {
      await open(page);
      assert.deepEqual(await overflow(page), { over: [], docScroll: false, out: false }, 'open');
      await page.locator('#rg-kind').selectOption('Vault');
      await page.locator('#rg-name').fill('N'.repeat(300));
      await readAddr(page, '0x' + 'f'.repeat(300));
      await page.locator('#rg-name').fill('');
      assert.deepEqual(await whyTexts(page), ['Enter a gate name']);
      assert.deepEqual(await overflow(page), { over: [], docScroll: false, out: false }, 'filled');
      assert.deepEqual(errors, []);
    });
  });
}

test('B14: 모달의 제목 · 안내 · 라벨 · 입력값 · 버튼 · 사유 글자 대비 4.5:1 이상(라이트 · 다크)', async () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    await withApp({ hash: GATES, colorScheme }, async ({ page, errors }) => {
      await open(page);
      await page.locator('#rg-kind').selectOption('Vault');
      await page.locator('#rg-addr').fill('0xabc');
      await page.mouse.move(0, 0);
      const sels = ['#modal-root #modal-title', '#modal-root .banner', '#modal-root .muted', '#modal-root label', '#modal-root .h', '#modal-root input', '#modal-root select', '#modal-root button:not([disabled])', '#modal-root .why'];
      for (const sel of sels) for (const [t, r] of await contrasts(page, sel)) assert.ok(r >= 4.5, `${colorScheme} ${sel} "${t}" 대비 ${r.toFixed(2)}`);
      assert.equal((await contrasts(page, '#modal-root .why')).length, 1);
      assert.deepEqual(errors, []);
    });
  }
});

test('AC24: 첫 누름에서 [Submit for approval] 버튼 자체가 비활성이 되고 모달이 닫힌다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await open(page);
    await readAddr(page, '0xE62B');
    const r = await page.evaluate(() => {
      const b = document.getElementById('rg-submit') as HTMLButtonElement;
      const before = b.disabled;
      b.click();
      return { before, after: b.disabled, open: document.querySelector('#modal-root .modal') !== null };
    });
    assert.deepEqual(r, { before: false, after: true, open: false });
    assert.equal((await snap(page)).requests.length, 2);
    assert.deepEqual(errors, []);
  });
});

test('AC34: compositionstart 뒤 compositionend 전(조합 중)의 input은 isComposing 표시와 관계없이 판정하지 않는다', async () => {
  await withApp({ hash: GATES }, async ({ page }) => {
    await open(page);
    await readAddr(page, '0xE62B');
    await page.evaluate(() => {
      const box = document.getElementById('rg-name') as HTMLInputElement;
      box.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
      box.value = '';
      box.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: false }));
    });
    assert.equal(await submitOff(page), false);
    assert.deepEqual(await whyTexts(page), []);
    await page.evaluate(() => {
      document.getElementById('rg-name')?.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }));
    });
    assert.equal(await submitOff(page), true);
    assert.deepEqual(await whyTexts(page), ['Enter a gate name']);
  });
});

test('AC34: 조합 중임을 알리는 input(isComposing true)에서는 판정하지 않는다', async () => {
  await withApp({ hash: GATES }, async ({ page }) => {
    await open(page);
    await readAddr(page, '0xE62B');
    await page.evaluate(() => {
      const box = document.getElementById('rg-name') as HTMLInputElement;
      box.value = '';
      box.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }));
    });
    assert.equal(await submitOff(page), false);
    assert.deepEqual(await whyTexts(page), []);
  });
});
