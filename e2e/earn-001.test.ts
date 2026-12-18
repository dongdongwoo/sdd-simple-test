// EARN-001 Earn › Vault List E2E 테스트. 필터 조작, 이동, 키보드, 머리 버튼, 폭을 실제 브라우저로 본다.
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
const histLen = (page: Page): Promise<number> => page.evaluate(() => history.length);
const h2 = (page: Page): Promise<string> => page.locator('#view .results h2').innerText();
const rowIds = (page: Page): Promise<string[]> => page.locator('#view tbody tr.click').evaluateAll((rs) => rs.map((r) => (r as HTMLElement).dataset['value'] ?? ''));
const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');
const docScrollX = (page: Page): Promise<number> => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/** 요소에 표식을 달아 다시 만들어졌는지 확인한다. */
async function mark(page: Page, sel: string): Promise<void> {
  await page.locator(sel).evaluate((e) => {
    (e as HTMLElement).dataset['old'] = '1';
  });
}
const marked = (page: Page, sel: string): Promise<boolean> => page.locator(sel).evaluate((e) => (e as HTMLElement).dataset['old'] === '1');

test('AC1 AC32: ops, appr, co 모두 제목과 머리 버튼 Export CSV, + Register vault(이 순서)', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    for (const role of ['ops', 'appr', 'co']) {
      await page.selectOption('#role', role);
      assert.equal(await hash(page), '#/earn');
      assert.equal(await page.locator('#view h1').innerText(), 'Earn — Vaults');
      assert.deepEqual(await page.locator('#view .page-head .acts button').allInnerTexts(), ['Export CSV', '+ Register vault']);
    }
    assert.deepEqual(errors, []);
  });
});

test('AC2 AC3 AC4 AC12 EX1 EX2: 요약 3칸과 표 제목(초기 데이터)', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    assert.deepEqual(await page.locator('#view .stat').allInnerTexts(), ['Total TVL\nUSDC 15.5M\n2 vaults', 'Depositors\n184\nAll via DAP (deposit gate)', 'Liquidity warnings\n1']);
    assert.equal(await h2(page), 'Vaults · 2');
    assert.deepEqual(await rowIds(page), ['VLT-001', 'VLT-002']);
    assert.deepEqual(errors, []);
  });
});

test('AC7 EX5: 한 글자마다 다시 거르고 검색 칸 요소, 포커스, 커서가 유지된다. 요약은 그대로(AC5)', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await mark(page, '#eq');
    await page.locator('#eq').focus();
    await page.keyboard.type('v');
    assert.equal(await h2(page), 'Vaults · 2');
    await page.keyboard.press('Backspace');
    await page.keyboard.type('i');
    assert.equal(await h2(page), 'Vaults · 1');
    await page.keyboard.type('i');
    assert.equal(await h2(page), 'Vaults · 1');
    assert.deepEqual(await rowIds(page), ['VLT-002']);
    assert.equal(await marked(page, '#eq'), true);
    assert.equal(await activeId(page), 'eq');
    assert.equal(await page.locator('#eq').evaluate((e) => (e as HTMLInputElement).selectionStart), 2);
    assert.equal(await page.locator('#view .stat .v').first().innerText(), 'USDC 15.5M');
    await page.keyboard.press('Backspace');
    await page.keyboard.press('Backspace');
    assert.equal(await h2(page), 'Vaults · 2');
    assert.deepEqual(errors, []);
  });
});

test('EX17: 앞뒤 공백을 지우고 거른다', async () => {
  await withApp({ hash: '/earn' }, async ({ page }) => {
    await page.locator('#eq').fill('  VLT-002  ');
    assert.equal(await h2(page), 'Vaults · 1');
    await page.locator('#eq').fill('   ');
    assert.equal(await h2(page), 'Vaults · 2');
  });
});

test('AC35 AC9 EX8: Status 체크박스를 키보드(Space)로 바꾸면 결과 영역만 다시 그리고 포커스가 남는다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await mark(page, '#est-deactivated');
    await mark(page, '#view .stats');
    await page.locator('#est-deactivated').focus();
    await page.keyboard.press('Space');
    assert.equal(await page.locator('#est-deactivated').isChecked(), true);
    assert.equal(await h2(page), 'Vaults · 0');
    assert.equal(await page.locator('#view tbody td.empty').innerText(), 'No results');
    assert.equal(await page.locator('#view th').count(), 10);
    assert.equal(await marked(page, '#est-deactivated'), true);
    assert.equal(await marked(page, '#view .stats'), true);
    assert.equal(await activeId(page), 'est-deactivated');
    assert.equal(await page.locator('#view .stat .v').nth(2).innerText(), '1');
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Shift+Tab');
    assert.equal(await activeId(page), 'est-active');
    await page.keyboard.press('Space');
    assert.equal(await h2(page), 'Vaults · 2');
    await page.keyboard.press('Space');
    assert.equal(await h2(page), 'Vaults · 0');
    await page.locator('#est-deactivated').click();
    assert.equal(await h2(page), 'Vaults · 2');
    await page.locator('#est-active').click();
    assert.equal(await h2(page), 'Vaults · 2');
    assert.deepEqual(errors, []);
  });
});

test('AC35 AC8 AC10 EX9: 선택 상자를 키보드로 바꾸면 결과 영역만 다시 그리고 포커스가 남는다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    for (const id of ['ecur', 'eex']) await mark(page, `#${id}`);
    await page.locator('#eex').focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    assert.equal(await page.locator('#eex').inputValue(), 'Off');
    assert.equal(await h2(page), 'Vaults · 0');
    assert.equal(await activeId(page), 'eex');
    assert.equal(await marked(page, '#eex'), true);
    await page.keyboard.press('ArrowUp');
    assert.equal(await h2(page), 'Vaults · 2');
    await page.locator('#ecur').focus();
    await page.keyboard.press('ArrowDown');
    assert.equal(await page.locator('#ecur').inputValue(), 'Steakhouse');
    assert.equal(await h2(page), 'Vaults · 2');
    assert.equal(await activeId(page), 'ecur');
    assert.equal(await marked(page, '#ecur'), true);
    assert.deepEqual(errors, []);
  });
});

test('AC11 EX10: 필터를 함께 적용한다', async () => {
  await withApp({ hash: '/earn' }, async ({ page }) => {
    await page.selectOption('#ecur', 'Steakhouse');
    await page.locator('#est-active').check();
    await page.selectOption('#eex', 'On');
    await page.locator('#eq').fill('Earn Vault II');
    assert.equal(await h2(page), 'Vaults · 1');
    assert.deepEqual(await rowIds(page), ['VLT-002']);
  });
});

test('AC36: IME 조합 중에는 거르지 않고 compositionend 뒤에 거른다', async () => {
  await withApp({ hash: '/earn' }, async ({ page }) => {
    await page.evaluate(() => {
      const q = document.getElementById('eq') as HTMLInputElement;
      q.focus();
      q.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
      q.value = 'ii';
      q.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }));
    });
    assert.equal(await h2(page), 'Vaults · 2');
    await page.evaluate(() => {
      document.getElementById('eq')?.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: 'ii' }));
    });
    assert.equal(await h2(page), 'Vaults · 1');
  });
});

test('AC37: 500자를 넘게 붙여 넣어도 값은 500자', async () => {
  await withApp({ hash: '/earn' }, async ({ page }) => {
    assert.equal(await page.locator('#eq').getAttribute('maxlength'), '500');
    await page.locator('#eq').focus();
    await page.keyboard.insertText('x'.repeat(600));
    assert.equal((await page.locator('#eq').inputValue()).length, 500);
    await page.keyboard.type('y');
    assert.equal((await page.locator('#eq').inputValue()).length, 500);
  });
});

async function changeFilters(page: Page): Promise<void> {
  await page.locator('#eq').fill('zzz');
  await page.selectOption('#ecur', 'Steakhouse');
  await page.selectOption('#eex', 'Off');
  await page.locator('#est-closed').check();
  assert.equal(await h2(page), 'Vaults · 0');
}

async function assertInitial(page: Page): Promise<void> {
  assert.equal(await page.locator('#eq').inputValue(), '');
  assert.equal(await page.locator('#ecur').inputValue(), 'All');
  assert.equal(await page.locator('#eex').inputValue(), 'All');
  for (const id of ['est-active', 'est-closed', 'est-deactivated']) assert.equal(await page.locator(`#${id}`).isChecked(), false);
  assert.equal(await h2(page), 'Vaults · 2');
}

test('AC34: 다른 메뉴 다녀오기, 상세 갔다 뒤로 가기, 새로 고침이면 필터가 처음 상태', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await changeFilters(page);
    await page.locator('#nav a[data-key="dashboard"]').click();
    await page.locator('#nav a[data-key="earn"]').click();
    await assertInitial(page);

    await page.locator('#eq').fill('VLT-001');
    await page.selectOption('#eex', 'On');
    await page.locator('#est-active').check();
    await page.locator('#view tbody tr.click td').nth(1).click();
    assert.equal(await hash(page), '#/vault/VLT-001');
    await page.goBack();
    await page.waitForFunction(() => location.hash === '#/earn');
    await assertInitial(page);

    await changeFilters(page);
    await page.reload();
    await page.waitForSelector('#eq');
    await assertInitial(page);
    assert.deepEqual(errors, []);
  });
});

test('AC24: New deposits, Exposed 칸 밖의 행 영역을 누르면 #/vault/<id>로 이동하고 Vault Detail이 열린다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    for (const i of [0, 1, 2, 3, 4, 5, 6, 9]) {
      await page.goto(page.url().replace(/#.*$/, '#/earn'));
      await page.waitForSelector('#view tbody tr.click');
      await page.locator('#view tbody tr.click').nth(1).locator('td').nth(i).click({ position: { x: 2, y: 2 } });
      assert.equal(await hash(page), '#/vault/VLT-002', `칸 ${i}`);
    }
    // EARN-004 AC2: 빈 자리 대신 Vault Detail이 열리고 H1은 볼트 name이다.
    assert.equal((await page.locator('#view h1').innerText()).trim(), 'Hanwha Earn Vault II');
    assert.deepEqual(errors, []);
  });
});

test('AC23: New deposits, Exposed 칸(스위치 포함)을 눌러도 이동하지 않고 데이터가 바뀌지 않는다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    const before = await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      return JSON.stringify([m.state.data.vaults, m.state.data.requests]);
    }, M);
    const len = await histLen(page);
    for (const id of ['vdep-VLT-001', 'vexp-VLT-001']) {
      // EARN-002 연결 뒤: 스위치를 누르면 모달만 열린다(EARN-002 AC1, AC4). 닫으면 값은 그대로다.
      await page.locator(`#${id}`).click({ force: true });
      assert.equal(await page.locator('#modal-root .modal').count(), 1);
      await page.keyboard.press('Escape');
      const td = page.locator(`#${id}`).locator('xpath=..');
      await td.click({ position: { x: 2, y: 2 } });
    }
    assert.equal(await hash(page), '#/earn');
    assert.equal(await histLen(page), len);
    const after = await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      return JSON.stringify([m.state.data.vaults, m.state.data.requests]);
    }, M);
    assert.equal(after, before);
    assert.deepEqual(errors, []);
  });
});

test('AC22 AC30: 스위치는 role switch, aria-checked, 글자 On/Off이고 잠기지 않으면 Tab 포커스를 받는다(EARN-002 R8)', async () => {
  await withApp({ hash: '/earn' }, async ({ page }) => {
    const sw = page.locator('#vdep-VLT-001');
    assert.equal(await sw.getAttribute('role'), 'switch');
    assert.equal(await sw.isDisabled(), false);
    assert.equal(await sw.getAttribute('aria-checked'), 'true');
    assert.equal(await sw.innerText(), 'On');
    await page.locator('a[href="#/vault/VLT-001"]').focus();
    await page.keyboard.press('Tab');
    assert.equal(await activeId(page), 'vdep-VLT-001');
    await page.keyboard.press('Tab');
    assert.equal(await activeId(page), 'vexp-VLT-001');
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('href')), '#/vault/VLT-002');
  });
});

test('AC31 EX16: 검토 중 요청이 있는 볼트는 Pending이 칸마다 하나', async () => {
  await withApp({ hash: '/earn' }, async ({ page }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const base = m.state.data.requests[0];
      if (!base) throw new Error('예시 요청 없음');
      m.state.data.requests = [...m.state.data.requests, { ...base, id: 'REQ-X', target: 'VLT-001', status: 'In Review' }];
      m.refresh();
    }, M);
    const row = page.locator('#view tbody tr.click').nth(0);
    assert.equal((await row.locator('td').nth(7).innerText()).replace(/\s+/g, ' '), 'On Pending');
    assert.equal((await row.locator('td').nth(8).innerText()).replace(/\s+/g, ' '), 'On Pending');
    assert.equal(await page.locator('#view tbody tr.click').nth(1).locator('.pend').count(), 0);
  });
});

test('AC25: Tab으로 id 링크에 가서 Enter면 이동, Space면 이동하지 않음. 행은 포커스를 받지 않는다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    assert.equal(await page.locator('#view tbody tr[tabindex]').count(), 0);
    await page.locator('#est-deactivated').focus();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('href')), '#/vault/VLT-001');
    await page.keyboard.press('Space');
    await page.waitForTimeout(50);
    assert.equal(await hash(page), '#/earn');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => location.hash === '#/vault/VLT-001');
    assert.deepEqual(errors, []);
  });
});

test('AC40: id 링크를 누르면 한 번만 이동하고 이력은 하나만 더해진다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    const len = await histLen(page);
    await page.locator('a[href="#/vault/VLT-002"]').click();
    await page.waitForFunction(() => location.hash === '#/vault/VLT-002');
    await page.waitForTimeout(50);
    assert.equal(await histLen(page), len + 1);
    await page.goBack();
    await page.waitForFunction(() => location.hash === '#/earn');
    assert.equal(await page.locator('#view h1').innerText(), 'Earn — Vaults');
    assert.deepEqual(errors, []);
  });
});

test('AC41: 수정 키와 함께 또는 가운데 버튼으로 id 링크를 누르면 현재 탭은 이동하지 않는다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    const ctx = page.context();
    ctx.on('page', (p) => {
      void p.close();
    });
    const link = page.locator('a[href="#/vault/VLT-001"]');
    // Cmd(Meta)는 macOS의 새 탭 수정 키다. 다른 OS에서는 Meta 클릭이 보통 클릭이라 macOS에서만 본다.
    const mods: ReadonlyArray<ReadonlyArray<'Control' | 'Meta' | 'Shift'>> = [['Control'], ...(process.platform === 'darwin' ? [['Meta'] as const] : []), ['Shift']];
    for (const modifiers of mods) {
      await link.click({ modifiers: [...modifiers] });
      await page.waitForTimeout(100);
      assert.equal(await hash(page), '#/earn', modifiers.join());
    }
    await link.click({ button: 'middle' });
    await page.waitForTimeout(100);
    assert.equal(await hash(page), '#/earn');
    assert.deepEqual(errors, []);
  });
});

test('AC26 AC38 AC39 EX18: Export CSV는 알림 한 번, 버튼 disabled, 3200ms 뒤 다시 누를 수 있다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    let downloads = 0;
    page.on('download', () => {
      downloads += 1;
    });
    await page.evaluate(() => {
      const w = window as unknown as { shown: number };
      w.shown = 0;
      new MutationObserver((list) => {
        for (const r of list) for (const n of r.addedNodes) if (n instanceof HTMLElement && n.id === 'toast') w.shown += 1;
      }).observe(document.body, { childList: true });
    });
    await page.locator('#earn-csv').dblclick();
    assert.equal(await page.locator('#earn-csv').isDisabled(), true);
    assert.equal(await page.locator('#toast').innerText(), 'CSV exported — current filter');
    assert.equal(await page.locator('.toast').count(), 1);
    assert.equal(await page.evaluate(() => (window as unknown as { shown: number }).shown), 1);
    await page.waitForSelector('#toast', { state: 'detached', timeout: 5000 });
    await page.waitForTimeout(50);
    assert.equal(await page.locator('#earn-csv').isDisabled(), false);
    await page.locator('#est-deactivated').check();
    await page.locator('#earn-csv').click();
    assert.equal(await page.locator('#toast').innerText(), 'CSV exported — current filter');
    assert.equal(await page.evaluate(() => (window as unknown as { shown: number }).shown), 2);
    assert.equal(downloads, 0);
    assert.deepEqual(errors, []);
  });
});

// EARN-003 Q24: "모달이 없다" 단언을 Register vault 모달이 열리는 동작(EARN-003 AC38)에 맞게 고쳤다.
test('AC27: + Register vault를 누르면 주소, 토스트는 그대로이고 Register vault 모달이 열린다(EARN-003 AC38)', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    const len = await histLen(page);
    for (let i = 0; i < 2; i += 1) {
      assert.equal(await page.locator('#earn-register').isDisabled(), false);
      await page.locator('#earn-register').click();
      assert.equal(await hash(page), '#/earn');
      assert.equal(await page.locator('#modal-root #modal-title').innerText(), 'Register vault');
      assert.equal(await page.locator('#toast').count(), 0);
      await page.keyboard.press('Escape');
    }
    await page.locator('#earn-register').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#modal-root #modal-title').innerText(), 'Register vault');
    assert.equal(await histLen(page), len);
    assert.deepEqual(errors, []);
  });
});

test('AC19: 경고 행은 경고 배경, Available liquidity 칸은 경고 색, 굵은 글자, Low 배지', async () => {
  await withApp({ hash: '/earn' }, async ({ page }) => {
    const style = (sel: string): Promise<[string, string, string]> =>
      page.locator(sel).evaluate((e) => {
        const s = getComputedStyle(e);
        return [s.backgroundColor, s.color, s.fontWeight];
      });
    const warnCell = await style('#view tbody tr.click:nth-child(2) td.c-avail');
    const okCell = await style('#view tbody tr.click:nth-child(1) td.c-avail');
    assert.notEqual(warnCell[0], okCell[0]);
    assert.notEqual(warnCell[1], okCell[1]);
    assert.equal(warnCell[2], '700');
    assert.equal(await page.locator('#view tbody tr.click:nth-child(2) td.c-avail .badge.warn').innerText(), 'Low');
    assert.equal(await page.locator('#view tbody tr.click:nth-child(1) .badge').count(), 1);
  });
});

test('B11: 폭 400px에서 문서 전체에 가로 스크롤이 없고 표는 table-wrap 안에서 스크롤된다', async () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    await withApp({ hash: '/earn', width: 400, colorScheme }, async ({ page, errors }) => {
      assert.ok((await docScrollX(page)) <= 0);
      const wrap = await page.locator('#view .table-wrap').evaluate((e) => e.scrollWidth > e.clientWidth);
      assert.equal(wrap, true);
      assert.deepEqual(errors, []);
    });
  }
});

test('B10: 1280px에서 배지(Curator changed, Low, Pending)가 모두 있어도 표 영역에 가로 스크롤이 없다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const base = m.state.data.requests[0];
      if (!base) throw new Error('예시 요청 없음');
      for (const v of m.state.data.vaults) {
        m.state.data.requests.push({ ...base, target: v.id, status: 'In Review' });
        v.curatorChanged = true;
        v.avail = 0;
        v.status = 'Closed to New Deposits';
      }
      m.refresh();
    }, M);
    assert.equal(await page.locator('#view .pend').count(), 4);
    const [sw, cw] = await page.locator('#view .table-wrap').evaluate((e) => [e.scrollWidth, e.clientWidth]);
    assert.ok(sw <= cw, `${sw} > ${cw}`);
    assert.ok((await docScrollX(page)) <= 0);
    assert.deepEqual(errors, []);
  });
});
