// LST-002 검증 담당 E2E 테스트. 개발 담당 E2E(e2e/lst-002.test.ts)가 보지 않은 흐름을 실제 브라우저로 본다.
// 각 테스트 이름에 검사하는 스펙 항목(AC, EX, 공통 기준 B)을 적는다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App, type OpenOptions } from './helpers.ts';

type Mod = typeof import('../web/app.ts');
const M = '/dist/app.js';

async function withApp(opts: OpenOptions, fn: (app: App) => Promise<void>): Promise<void> {
  const app = await openApp({ hash: '/settings', ...opts });
  const shim = 'globalThis.__name = globalThis.__name || ((f) => f);';
  await app.page.addInitScript(shim);
  await app.page.evaluate(shim);
  try {
    await fn(app);
  } finally {
    await app.close();
  }
}

interface Req {
  id: string;
  target: string;
  summary: string;
  payload: Record<string, unknown>;
}
async function requests(page: Page): Promise<Req[]> {
  return page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    return JSON.parse(JSON.stringify(m.state.data.requests)) as Req[];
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
const modalCount = (page: Page): Promise<number> => page.locator('#modal-root .modal').count();
const val = (page: Page, id: string): Promise<string> => page.locator(`#${id}`).inputValue();
const submitOff = (page: Page): Promise<boolean> => page.locator('#rc-submit').isDisabled();
const checkText = (page: Page): Promise<string> => page.locator('#rc-check .banner').innerText();
const lockTexts = (page: Page): Promise<string[]> => page.locator('#rc-pane .banner.info').allInnerTexts();
const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');

async function open(page: Page): Promise<void> {
  await page.locator('#lst-request-change').click();
  await page.waitForSelector('#modal-root .modal');
}
async function setVal(page: Page, id: string, v: string): Promise<void> {
  await page.locator(`#${id}`).fill(v);
}

function contrasts(page: Page, selector: string): Promise<Array<[string, number]>> {
  const script = `(() => {
    const rgb = (s) => { const m = /rgba?\\(([^)]+)\\)/.exec(s); const p = (m ? m[1] : '0,0,0,0').split(',').map((x) => Number(x.trim())); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
    const f = (v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
    const lum = (c) => 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
    const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c[3] > 0) return c; } return [255, 255, 255, 1]; };
    return [...document.querySelectorAll(${JSON.stringify(selector)})].filter((el) => el.innerText.trim() !== '').map((el) => {
      const a = lum(rgb(getComputedStyle(el).color));
      const b = lum(bgOf(el));
      return [el.innerText.slice(0, 40), (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)];
    });
  })()`;
  return page.evaluate(script) as Promise<Array<[string, number]>>;
}

test('AC34 EX6 EX25: BUIDL, tAAPL을 차례로 제출하면 다시 열 때 ACRED가 잠금 배너와 함께 선택된다', async () => {
  await withApp({}, async ({ page, errors }) => {
    await open(page);
    await setVal(page, 'rc-a2', '48');
    await page.locator('#rc-submit').click();
    await open(page);
    assert.equal(await val(page, 'rca'), 'tAAPL');
    assert.deepEqual([await val(page, 'rc-max'), await val(page, 'rc-a1'), await val(page, 'rc-a2')], ['40', '45', '50']);
    await setVal(page, 'rc-a2', '52');
    assert.equal(await submitOff(page), false);
    await page.locator('#rc-submit').click();
    const q = (await requests(page))[0]!;
    assert.deepEqual([q.target, q.summary], ['tAAPL LTV steps', 'tAAPL steps 40/45/50 → 40/45/52']);
    await open(page);
    assert.equal(await val(page, 'rca'), 'ACRED');
    assert.deepEqual(await lockTexts(page), ['REQ-L-0012 is pending for ACRED LTV steps (ACRED Alert 2 52% → 50%) — approve or reject it first']);
    assert.deepEqual([await val(page, 'rc-max'), await val(page, 'rc-a1'), await val(page, 'rc-a2')], ['40', '45', '52']);
    assert.equal(await submitOff(page), true);
    // AC26: 다른 탭에 갔다가 돌아와도 같은 기본 담보
    await page.locator('#rc-tab-fees').click();
    await page.locator('#rc-tab-collat').click();
    assert.equal(await val(page, 'rca'), 'ACRED');
    assert.equal(await submitOff(page), true);
    assert.deepEqual(errors, []);
  });
});

test('AC39: 선택 담보에 Active 마켓이 없으면 배너의 lowest LLTV가 100이고 Alert 2 99가 통과한다', async () => {
  await withApp({}, async ({ page }) => {
    await mutate(page, "for (const m of d.markets) if (m.col === 'BUIDL') m.status = 'Paused';");
    await open(page);
    assert.equal(await checkText(page), 'Save check passes · Max Borrow 35% < Alert 1 40% < Alert 2 46% < lowest LLTV 100%');
    await setVal(page, 'rc-a2', '99');
    assert.equal(await checkText(page), 'Save check passes · Max Borrow 35% < Alert 1 40% < Alert 2 99% < lowest LLTV 100%');
    assert.equal(await submitOff(page), false);
  });
});

test('AC23 (다) 검사 실패 · (가) Fees 잠금: 연 뒤 데이터가 바뀌면 누르는 순간 거절하고 토스트', async () => {
  const cases: Array<[string, (p: Page) => Promise<void>]> = [
    [
      "d.markets.push({ ...d.markets[0], col: 'BUIDL', lltv: 47, status: 'Active' });",
      async (p) => {
        await setVal(p, 'rc-a2', '48');
      },
    ],
    [
      "d.requests.push({ ...d.requests[0], id: 'REQ-L-0099', target: 'Fees' });",
      async (p) => {
        await p.locator('#rc-tab-fees').click();
        await setVal(p, 'rc-fee', '0.75');
      },
    ],
    [
      'd.globals.minLend = 20000;',
      async (p) => {
        await p.locator('#rc-tab-mins').click();
        await setVal(p, 'rc-minLend', '20000');
      },
    ],
  ];
  for (const [code, prep] of cases) {
    await withApp({}, async ({ page, errors }) => {
      await open(page);
      await prep(page);
      assert.equal(await submitOff(page), false, code);
      await mutate(page, code);
      await page.locator('#rc-submit').click();
      assert.equal(await modalCount(page), 0, code);
      assert.equal(await page.locator('#toast').innerText(), 'Changed by another action. Try again.', code);
      assert.equal((await requests(page)).some((r) => r.id === 'REQ-L-0013'), false, code);
      assert.deepEqual(errors, []);
    });
  }
});

test('AC28 AC6 B13: Collateral 선택 상자를 키보드 화살표로 바꾸면 새 담보 값으로 채워진다', async () => {
  await withApp({}, async ({ page }) => {
    await page.locator('#lst-request-change').focus();
    await page.keyboard.press('Enter');
    await page.waitForSelector('#modal-root .modal');
    assert.equal(await activeId(page), 'rca');
    await page.keyboard.press('ArrowDown');
    assert.equal(await val(page, 'rca'), 'tAAPL');
    assert.deepEqual([await val(page, 'rc-max'), await val(page, 'rc-a1'), await val(page, 'rc-a2')], ['40', '45', '50']);
    assert.equal(await checkText(page), 'Save check passes · Max Borrow 40% < Alert 1 45% < Alert 2 50% < lowest LLTV 55%');
    assert.equal(await activeId(page), 'rca');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowUp');
    assert.equal(await val(page, 'rca'), 'ACRED');
    assert.equal((await lockTexts(page)).length, 1);
    // 키보드로 값을 바꾸고 Tab으로 Submit까지 가서 Enter로 낸다
    await page.keyboard.press('ArrowDown');
    assert.equal(await val(page, 'rca'), 'BUIDL');
    await page.locator('#rc-a2').focus();
    await page.keyboard.press('Control+A');
    await page.keyboard.type('48');
    for (let i = 0; i < 10 && (await activeId(page)) !== 'rc-submit'; i++) await page.keyboard.press('Tab');
    assert.equal(await activeId(page), 'rc-submit');
    await page.keyboard.press('Enter');
    assert.equal(await modalCount(page), 0);
    assert.equal((await requests(page))[0]?.summary, 'BUIDL steps 35/40/46 → 35/40/48');
  });
});

test('AC29: 모달의 컨트롤이 5.3 표의 고정 id를 가진다', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    const has = (id: string): Promise<number> => page.locator(`#modal-root #${id}`).count();
    for (const id of ['rca', 'rc-max', 'rc-a1', 'rc-a2', 'rc-tab-collat', 'rc-tab-fees', 'rc-tab-mins', 'rc-close', 'rc-cancel', 'rc-submit']) assert.equal(await has(id), 1, id);
    await page.locator('#rc-tab-fees').click();
    for (const id of ['rc-fee', 'rc-lenderFee', 'rc-feeTo']) assert.equal(await has(id), 1, id);
    assert.equal(await page.locator('#rc-feeTo').getAttribute('maxlength'), '500');
    assert.equal(await page.locator('#rc-fee').getAttribute('type'), 'number');
    assert.equal(await page.locator('#rc-lenderFee').getAttribute('type'), 'number');
    await page.locator('#rc-tab-mins').click();
    for (const id of ['rc-minBorrow', 'rc-minLend']) assert.equal(await has(id), 1, id);
  });
});

test('AC37: Fees 탭에 프로토타입 도움말(Examples)이 없다', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    await page.locator('#rc-tab-fees').click();
    const t = await page.locator('#modal-root .modal').innerText();
    assert.ok(!t.includes('Examples'), t);
    assert.ok(!t.includes('0x9f00'), t);
  });
});

test('AC41 AC9: 줄바꿈이 든 값을 붙여 넣으면 공백 하나로 바뀌고 앞뒤 공백을 뺀 값으로 판정한다', async () => {
  await withApp({}, async ({ page }) => {
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
    await open(page);
    await page.locator('#rc-tab-fees').click();
    const box = page.locator('#rc-feeTo');
    await box.fill('');
    await box.focus();
    await page.evaluate(() => navigator.clipboard.writeText('\n0x51AB…0E77\n'));
    await page.keyboard.press('Control+V');
    assert.ok(!(await val(page, 'rc-feeTo')).includes('\n'));
    assert.equal(await checkText(page), 'Save check passes · Fee rates are between 0% and 5% · Fee recipient is a registered DAP fee wallet (DAP Fee Wallet 2 · BitGo)');
    assert.equal(await submitOff(page), false);
    await page.keyboard.press('Tab');
    assert.equal(await val(page, 'rc-feeTo'), '0x51ab…0e77');
    await box.fill('');
    await box.focus();
    await page.evaluate(() => navigator.clipboard.writeText('ab\ncd'));
    await page.keyboard.press('Control+V');
    await page.keyboard.press('Tab');
    assert.equal(await val(page, 'rc-feeTo'), 'ab cd');
  });
});

test('AC43: IME 조합 중 Enter와 일반 Enter는 아무 일도 하지 않는다', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    await page.locator('#rc-tab-fees').click();
    await setVal(page, 'rc-fee', '0.75');
    assert.equal(await submitOff(page), false);
    await page.locator('#rc-feeTo').focus();
    await page.locator('#rc-feeTo').evaluate((e) => {
      e.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
      e.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true, isComposing: true }));
      e.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }));
    });
    await page.keyboard.press('Enter');
    for (const id of ['rc-fee', 'rc-lenderFee']) {
      await page.locator(`#${id}`).focus();
      await page.keyboard.press('Enter');
    }
    assert.equal(await modalCount(page), 1);
    assert.equal((await requests(page)).length, 1);
    assert.equal(await submitOff(page), false);
  });
});

test('AC40: 기본이 아닌 담보를 고르고 값을 바꾼 뒤 선택된 탭을 키보드로 다시 눌러도 그대로다', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    await page.locator('#rca').selectOption('ACRED');
    await setVal(page, 'rc-a2', '50');
    const before = [await checkText(page), await lockTexts(page), await submitOff(page)];
    await page.locator('#rc-tab-collat').focus();
    await page.keyboard.press('Enter');
    assert.equal(await val(page, 'rca'), 'ACRED');
    assert.equal(await val(page, 'rc-a2'), '50');
    assert.deepEqual([await checkText(page), await lockTexts(page), await submitOff(page)], before);
  });
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`B14: ${colorScheme} 테마에서 모달의 배너 · 라벨 · 탭 · 버튼 글자 대비가 4.5:1 이상`, async () => {
    await withApp({ colorScheme }, async ({ page, errors }) => {
      await open(page);
      await page.locator('#rca').selectOption('ACRED'); // 잠금 배너(info) + 통과 배너(ok)
      await page.mouse.move(0, 0);
      const sels = ['#modal-root .banner', '#modal-root label', '#modal-root [role="tab"]', '#modal-root button', '#modal-root h2'];
      for (const sel of sels) for (const [t, r] of await contrasts(page, sel)) assert.ok(r >= 4.5, `${colorScheme} ${sel} "${t}" 대비 ${r.toFixed(2)}`);
      await setVal(page, 'rc-a2', '60'); // 실패 배너(bad)
      for (const [t, r] of await contrasts(page, '#modal-root .banner')) assert.ok(r >= 4.5, `${colorScheme} bad "${t}" 대비 ${r.toFixed(2)}`);
      await mutate(page, "for (const c of d.collat) c.status = 'Pending';");
      await page.locator('#rc-tab-fees').click();
      await page.locator('#rc-tab-collat').click();
      for (const [t, r] of await contrasts(page, '#modal-root .rc-empty')) assert.ok(r >= 4.5, `${colorScheme} empty "${t}" 대비 ${r.toFixed(2)}`);
      assert.deepEqual(errors, []);
    });
  });
}

for (const width of [1280, 400] as const) {
  test(`B10 B11 AC27: 폭 ${width}에서 긴 Fee recipient(500자)와 긴 잠금 요약이 있어도 모달 안이 넘치지 않고 문서 가로 스크롤이 없다`, async () => {
    await withApp({ width }, async ({ page, errors }) => {
      await mutate(page, `d.requests.push({ ...d.requests[0], id: 'REQ-L-0013', target: 'Fees', summary: '${'Ab'.repeat(200)}' });`);
      await open(page);
      await page.locator('#rc-tab-fees').click();
      await setVal(page, 'rc-feeTo', 'x'.repeat(500));
      await page.locator('#rc-fee').focus();
      const over = await page.evaluate(() => {
        const m = document.querySelector('#modal-root .modal') as HTMLElement;
        const inner = [...m.querySelectorAll('*')]
          .filter((e) => {
            const h = e as HTMLElement;
            return h.tagName !== 'INPUT' && h.clientWidth > 0 && h.scrollWidth > h.clientWidth + 1;
          })
          .map((e) => `${e.tagName}.${(e as HTMLElement).className}`);
        return { doc: document.documentElement.scrollWidth - document.documentElement.clientWidth, modal: m.scrollWidth - m.clientWidth, inner };
      });
      assert.ok(over.doc <= 0, `문서 넘침 ${over.doc}`);
      assert.ok(over.modal <= 0, `모달 넘침 ${over.modal}`);
      assert.deepEqual(over.inner, []);
      // 모달이 화면 폭 안에 있다
      const box = await page.locator('#modal-root .modal').boundingBox();
      assert.ok(box && box.x >= 0 && box.x + box.width <= width, JSON.stringify(box));
      assert.deepEqual(errors, []);
    });
  });
}

test('AC42 Q16 "닫으면 연 버튼으로 포커스": 제출(생성 · 거절) · Cancel · ✕로 닫아도 포커스가 [Request change]로 돌아온다', async () => {
  await withApp({}, async ({ page }) => {
    // 생성
    await open(page);
    await setVal(page, 'rc-a2', '48');
    await page.locator('#rc-submit').click();
    assert.equal(await modalCount(page), 0);
    assert.equal(await activeId(page), 'lst-request-change');
    // 거절(AC23)
    await open(page);
    await page.locator('#rc-tab-mins').click();
    await setVal(page, 'rc-minLend', '20000');
    await mutate(page, 'd.globals.minLend = 20000;');
    await page.locator('#rc-submit').click();
    assert.equal(await page.locator('#toast').innerText(), 'Changed by another action. Try again.');
    assert.equal(await activeId(page), 'lst-request-change');
    for (const id of ['rc-cancel', 'rc-close']) {
      await open(page);
      await page.locator(`#${id}`).click();
      assert.equal(await modalCount(page), 0);
      assert.equal(await activeId(page), 'lst-request-change', id);
    }
  });
});
