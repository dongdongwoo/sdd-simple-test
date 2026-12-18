// EARN-001 검증 담당이 더한 E2E 테스트. 개발 테스트가 보지 않은 흐름(데이터를 바꾼 예시, 특수 문자, 키보드 조작, 권한)과
// 공통 기준(B13, B14)을 실제 Chrome에서 본다.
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
const h2 = (page: Page): Promise<string> => page.locator('#view .results h2').innerText();
const statValues = (page: Page): Promise<string[]> => page.locator('#view .stat .v').allInnerTexts();
const rowIds = (page: Page): Promise<string[]> => page.locator('#view tbody tr.click').evaluateAll((rs) => rs.map((r) => (r as HTMLElement).dataset['value'] ?? ''));
const activeKey = (page: Page): Promise<string> => page.evaluate(() => {
  const e = document.activeElement;
  return e?.id || e?.getAttribute('href') || e?.tagName || '';
});

/** 예시 데이터의 VLT-002를 바꾸고 화면을 다시 그린다. */
async function patchV2(page: Page, patch: Record<string, unknown>): Promise<void> {
  await page.evaluate(
    async ([u, p]) => {
      const m = (await import(u as string)) as Mod;
      const v = m.state.data.vaults[1];
      if (!v) throw new Error('VLT-002 없음');
      Object.assign(v, p);
      m.refresh();
    },
    [M, patch] as const,
  );
}

// ---- 4.1 예시를 실제 화면에서 ----

test('EX11 AC2 AC4 AC16 AC18 AC20: VLT-002 tvl 0, curatorChanged true', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await patchV2(page, { tvl: 0, curatorChanged: true });
    assert.deepEqual(await statValues(page), ['USDC 12.4M', '184', '0']);
    const row = page.locator('#view tbody tr.click').nth(1);
    assert.equal(await row.locator('td.c-avail').innerText(), '0.25M · 0.0%');
    assert.equal(await row.locator('.badge', { hasText: 'Low' }).count(), 0);
    assert.doesNotMatch((await row.getAttribute('class')) ?? '', /hl-warn/);
    assert.equal(await row.locator('td').nth(0).locator('.badge.warn').innerText(), 'Curator changed');
    assert.deepEqual(errors, []);
  });
});

test('EX12 AC4 AC19: VLT-002 avail 0이면 강조와 Low 배지, Liquidity warnings 1', async () => {
  await withApp({ hash: '/earn' }, async ({ page }) => {
    await patchV2(page, { avail: 0 });
    assert.equal((await statValues(page))[2], '1');
    const row = page.locator('#view tbody tr.click').nth(1);
    assert.match((await row.getAttribute('class')) ?? '', /hl-warn/);
    assert.equal((await row.locator('td.c-avail').innerText()).replace(/\s+/g, ' '), '0.00M · 0.0% Low');
  });
});

test('EX13 EX14 AC4 AC19 AC20 6장 비율 10% 행: 정확히 10%는 강조 없음, 9.96%는 "10.0%"로 보여도 강조', async () => {
  await withApp({ hash: '/earn' }, async ({ page }) => {
    const row = page.locator('#view tbody tr.click').nth(1);
    await patchV2(page, { avail: 0.3, tvl: 3 });
    assert.deepEqual(await statValues(page), ['USDC 15.4M', '184', '0']);
    assert.equal(await row.locator('td.c-avail').innerText(), '0.30M · 10.0%');
    assert.doesNotMatch((await row.getAttribute('class')) ?? '', /hl-warn/);
    await patchV2(page, { avail: 0.2988, tvl: 3 });
    assert.deepEqual(await statValues(page), ['USDC 15.4M', '184', '1']);
    assert.equal((await row.locator('td.c-avail').innerText()).replace(/\s+/g, ' '), '0.30M · 10.0% Low');
    assert.match((await row.getAttribute('class')) ?? '', /hl-warn/);
  });
});

test('EX15 AC9 AC21: Closed to New Deposits 볼트를 체크박스로 거른다', async () => {
  await withApp({ hash: '/earn' }, async ({ page }) => {
    await patchV2(page, { status: 'Closed to New Deposits' });
    assert.equal(await page.locator('#view tbody tr.click').nth(1).locator('td').nth(9).locator('.badge.warn').innerText(), 'Closed to New Deposits');
    await page.locator('#est-active').check();
    await page.locator('#est-deactivated').check();
    assert.equal(await h2(page), 'Vaults · 1');
    assert.deepEqual(await rowIds(page), ['VLT-001']);
    await page.locator('#est-active').uncheck();
    await page.locator('#est-deactivated').uncheck();
    await page.locator('#est-closed').check();
    assert.deepEqual(await rowIds(page), ['VLT-002']);
    await page.locator('#est-closed').uncheck();
    assert.deepEqual(await rowIds(page), ['VLT-001', 'VLT-002']);
  });
});

test('EX3 AC6 AC17 AC21 AC30: 초기 화면의 필터 처음 상태와 VLT-001 행 글자', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    assert.equal(await page.locator('#eq').getAttribute('placeholder'), 'Search vault');
    assert.deepEqual(await page.locator('#ecur option').allInnerTexts(), ['All', 'Steakhouse']);
    assert.deepEqual(await page.locator('#eex option').allInnerTexts(), ['All', 'On', 'Off']);
    assert.deepEqual(await page.locator('#view fieldset input[type="checkbox"]').evaluateAll((xs) => xs.map((x) => (x as HTMLInputElement).id)), ['est-active', 'est-closed', 'est-deactivated']);
    const cells = (await page.locator('#view tbody tr.click').nth(0).locator('td').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
    assert.deepEqual(cells, ['Hanwha Earn Vault VLT-001 · 0x7a3f…6a90', 'Steakhouse', '12.4M', '2.30M · 18.5%', '4.35%', '10,000', '142', 'On', 'On', 'Active']);
    assert.equal(await page.locator('#view tbody tr.click').nth(0).locator('td').nth(9).locator('.badge.ok').count(), 1);
    assert.deepEqual(errors, []);
  });
});

test('AC29: 볼트를 하나 더하면 요약, Curator 선택지, 표가 반영하고 새 Curator로 거를 수 있다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const base = m.state.data.vaults[0];
      if (!base) throw new Error('볼트 없음');
      m.state.data.vaults.push({ ...base, id: 'VLT-003', name: 'Third', curator: 'Gauntlet', tvl: 1, avail: 0.05, dapN: 10 });
      m.refresh();
    }, M);
    assert.deepEqual(await statValues(page), ['USDC 16.5M', '194', '2']);
    assert.equal(await page.locator('#view .stat .x').first().innerText(), '3 vaults');
    assert.deepEqual(await page.locator('#ecur option').allInnerTexts(), ['All', 'Steakhouse', 'Gauntlet']);
    await page.selectOption('#ecur', 'Gauntlet');
    assert.equal(await h2(page), 'Vaults · 1');
    assert.deepEqual(await rowIds(page), ['VLT-003']);
    assert.deepEqual(errors, []);
  });
});

test('6장 빈 볼트 목록 AC33: 요약 0, Vaults · 0, No results', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      m.state.data.vaults.splice(0);
      m.refresh();
    }, M);
    assert.deepEqual(await page.locator('#view .stat').allInnerTexts(), ['Total TVL\nUSDC 0.0M\n0 vaults', 'Depositors\n0\nAll via DAP (deposit gate)', 'Liquidity warnings\n0']);
    assert.equal(await h2(page), 'Vaults · 0');
    assert.equal(await page.locator('#view th').count(), 10);
    assert.equal(await page.locator('#view tbody td.empty').innerText(), 'No results');
    assert.deepEqual(await page.locator('#ecur option').allInnerTexts(), ['All']);
    assert.deepEqual(errors, []);
  });
});

test('6장 HTML 특수 문자: 검색어와 데이터의 <, &, "는 글자 그대로 보이고 HTML로 해석되지 않는다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await patchV2(page, { name: '<img src=x onerror="window.__x=1">&"', curator: '<b>C&"</b>' });
    assert.equal(await page.locator('#view tbody img').count(), 0);
    assert.equal(await page.locator('#view tbody b').count(), 0);
    assert.match(await page.locator('#view tbody tr.click').nth(1).locator('td').nth(0).innerText(), /^<img src=x onerror="window.__x=1">&"/);
    assert.equal(await page.locator('#view tbody tr.click').nth(1).locator('td').nth(1).innerText(), '<b>C&"</b>');
    assert.ok((await page.locator('#ecur option').allInnerTexts()).includes('<b>C&"</b>'));
    await page.selectOption('#ecur', '<b>C&"</b>');
    assert.deepEqual(await rowIds(page), ['VLT-002']);
    await page.selectOption('#ecur', 'All');
    await page.locator('#eq').fill('<img');
    assert.deepEqual(await rowIds(page), ['VLT-002']);
    await page.locator('#eq').fill('&"');
    assert.deepEqual(await rowIds(page), ['VLT-002']);
    assert.equal(await page.evaluate(() => (window as unknown as { __x?: number }).__x), undefined);
    assert.deepEqual(errors, []);
  });
});

test('B12 AC39: Export CSV를 누르고 알림이 사라지기 전에 다른 화면으로 옮겨도 콘솔 오류가 없고, 돌아오면 다시 누를 수 있다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await page.locator('#earn-csv').click();
    assert.equal(await page.locator('#earn-csv').isDisabled(), true);
    await page.locator('#nav a[data-key="dashboard"]').click();
    assert.equal(await hash(page), '#/dashboard');
    await page.waitForSelector('#toast', { state: 'detached', timeout: 5000 });
    await page.waitForTimeout(200);
    assert.deepEqual(errors, []);
    await page.locator('#nav a[data-key="earn"]').click();
    assert.equal(await page.locator('#earn-csv').isDisabled(), false);
    await page.locator('#earn-csv').click();
    assert.equal(await page.locator('#toast').innerText(), 'CSV exported — current filter');
    assert.deepEqual(errors, []);
  });
});

// ---- B13: 키보드 ----

test('B13 AC26 AC38: Export CSV를 키보드(Tab, Enter)로 누르면 알림 하나와 disabled, 3200ms 뒤 다시 누를 수 있다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await page.locator('#earn-csv').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#toast').innerText(), 'CSV exported — current filter');
    assert.equal(await page.locator('#earn-csv').isDisabled(), true);
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('.toast').count(), 1);
    await page.waitForSelector('#toast', { state: 'detached', timeout: 5000 });
    await page.waitForTimeout(50);
    assert.equal(await page.locator('#earn-csv').isDisabled(), false);
    await page.locator('#earn-csv').focus();
    await page.keyboard.press('Space');
    assert.equal(await page.locator('#toast').innerText(), 'CSV exported — current filter');
    assert.equal(await hash(page), '#/earn');
    assert.deepEqual(errors, []);
  });
});

// EARN-002 R8, AC1, AC2, B13: 잠기지 않은 스위치는 조작 대상이라 Tab 순서에 든다(EARN-002 이전의 "스위치는 건너뛴다"는 D47의 임시 상태).
test('B13 AC25 AC30: Tab만으로 머리 버튼, 필터 컨트롤 전부, 볼트 id 링크, 잠기지 않은 스위치에 갈 수 있다', async () => {
  await withApp({ hash: '/earn' }, async ({ page }) => {
    await page.locator('#earn-csv').focus();
    const seen: string[] = [await activeKey(page)];
    for (let i = 0; i < 16; i += 1) {
      await page.keyboard.press('Tab');
      seen.push(await activeKey(page));
    }
    for (const k of ['earn-csv', 'earn-register', 'eq', 'ecur', 'est-active', 'est-closed', 'est-deactivated', 'eex', '#/vault/VLT-001', '#/vault/VLT-002', 'vdep-VLT-001', 'vexp-VLT-001', 'vdep-VLT-002', 'vexp-VLT-002']) {
      assert.ok(seen.includes(k), `${k} 없음: ${seen.join(', ')}`);
    }
  });
});

test('B13 AC8 AC10 AC34: 키보드로 필터를 바꾸고 id 링크 Enter로 상세에 갔다가 뒤로 오면 처음 상태', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await page.locator('#eq').focus();
    await page.keyboard.type('vlt-002');
    await page.keyboard.press('Tab');
    assert.equal(await activeKey(page), 'ecur');
    await page.keyboard.press('ArrowDown');
    assert.equal(await h2(page), 'Vaults · 1');
    await page.locator('#view a[href="#/vault/VLT-002"]').focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => location.hash === '#/vault/VLT-002');
    await page.goBack();
    await page.waitForFunction(() => location.hash === '#/earn');
    assert.equal(await page.locator('#eq').inputValue(), '');
    assert.equal(await page.locator('#ecur').inputValue(), 'All');
    assert.equal(await h2(page), 'Vaults · 2');
    assert.deepEqual(errors, []);
  });
});

// ---- 6장 권한 없음 ----

test('6장 권한 없음: lp 역할은 Earn 화면에 들어올 수 없다', async () => {
  await withApp({ hash: '/earn' }, async ({ page }) => {
    await page.selectOption('#role', 'lp');
    await page.evaluate(() => {
      location.hash = '#/earn';
    });
    await page.waitForTimeout(100);
    assert.equal(await page.locator('#earn-csv').count(), 0);
    assert.notEqual(await page.locator('#view h1').first().innerText().catch(() => ''), 'Earn — Vaults');
    assert.equal(await page.locator('#nav a[data-key="earn"]').count(), 0);
  });
});

// ---- B14: 명도 대비(apr-001-verify.test.ts와 같은 측정 방식. 비활성 스위치의 On/Off 글자도 상태 표시라 함께 잰다) ----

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
  test(`B14: ${colorScheme} 테마에서 Earn 화면 글자(요약, 필터, 표, 경고 행, 배지, 스위치 On/Off, Pending, 마우스를 올린 행, No results)의 명도 대비가 4.5:1 이상이다`, async () => {
    await withApp({ hash: '/earn', colorScheme }, async ({ page, errors }) => {
      assert.deepEqual(await lowContrast(page, '#view'), [], `${colorScheme} 기본`);
      await page.evaluate(async (u) => {
        const m = (await import(u)) as Mod;
        const base = m.state.data.requests[0];
        if (!base) throw new Error('예시 요청 없음');
        m.state.data.requests.push({ ...base, target: 'VLT-002', status: 'In Review' });
        const v = m.state.data.vaults[1];
        if (!v) throw new Error('VLT-002 없음');
        v.curatorChanged = true;
        v.newDep = false;
        v.exposed = false;
        v.status = 'Closed to New Deposits';
        m.refresh();
      }, M);
      assert.equal(await page.locator('#view .pend').count(), 2);
      assert.deepEqual(await lowContrast(page, '#view'), [], `${colorScheme} 경고 행, Pending, Off`);
      for (const i of [0, 1]) {
        await page.locator('#view tbody tr.click').nth(i).locator('td').nth(2).hover();
        assert.deepEqual(await lowContrast(page, '#view tbody tr.click:hover'), [], `${colorScheme} hover ${i}`);
      }
      await page.locator('#eq').fill('zzz');
      assert.deepEqual(await lowContrast(page, '#view .results'), [], `${colorScheme} No results`);
      await page.locator('#earn-csv').click();
      assert.deepEqual(await lowContrast(page, '#toast'), [], `${colorScheme} toast`);
      assert.deepEqual(errors, []);
    });
  });
}
