// FND-001 검증 담당이 더한 E2E 테스트. 공통 기준(B10~B14)과 개발 테스트가 약한 흐름을 실제 Chrome에서 본다.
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
const h1 = (page: Page): Promise<string> => page.locator('#view h1').innerText();
const activeText = (page: Page): Promise<string> => page.evaluate(() => (document.activeElement as HTMLElement | null)?.innerText ?? '');
const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');

async function setHash(page: Page, h: string): Promise<void> {
  await page.evaluate((x) => {
    location.hash = x;
  }, h);
  await page.waitForTimeout(60);
}

const ADMIN_HASHES = ['/dashboard', '/approvals', '/review/REQ-L-0012', '/review/REQ-L-9999', '/earn', '/vault/VLT-001', '/vault/VLT-999', '/borrow', '/borrow?tab=Maturity', '/position/POS-0091', '/position/POS-9999', '/markets', '/market/MKT-1209', '/market/MKT-9999', '/lps', '/settings'];
const LP_HASHES = ['/lp_home', '/lp_offers', '/lp_lending', '/lp_wallet'];

/** 문서 전체의 가로 넘침(px). */
const docOverflow = (page: Page): Promise<number> => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/** 화면 틀과 패널 안에서 글자가 잘리거나 가로 스크롤이 생긴 요소(B10). */
const clipped = (page: Page): Promise<string[]> =>
  page.evaluate(() => {
    const out: string[] = [];
    for (const e of Array.from(document.querySelectorAll<HTMLElement>('#shell *, #audit-root *'))) {
      if (e.getClientRects().length === 0) continue;
      const cs = getComputedStyle(e);
      if (cs.overflowX === 'visible' && cs.textOverflow !== 'ellipsis') continue;
      if (e.scrollWidth > e.clientWidth + 1) out.push(`${e.tagName}.${e.className}#${e.id}: ${e.scrollWidth}>${e.clientWidth} "${e.innerText.slice(0, 40)}"`);
    }
    return out;
  });

// ---- B10 B11 B12: 모든 화면, 두 폭, 두 화면 틀 ----

test('B10 B11 B12 AC16: 5.4 표의 모든 화면(없는 ID 포함)을 1280px과 400px에서 열면 문서 가로 넘침과 콘솔 오류가 없고, 1280px에서는 잘린 요소가 없다', async () => {
  for (const width of [1280, 400]) {
    await withApp({ width }, async ({ page, errors }) => {
      await page.evaluate(async (u) => {
        const m = (await import(u)) as Mod;
        for (let i = 0; i < 5; i++) m.audit(`Action ${i}`, `TARGET-${i}`, 'Oracle issue · feed stale');
      }, M);
      await page.locator('#audit-btn').click();
      for (const h of ADMIN_HASHES) {
        await setHash(page, `#${h}`);
        assert.ok((await docOverflow(page)) <= 0, `${width} ${h} 가로 넘침`);
        if (width === 1280) assert.deepEqual(await clipped(page), [], `${width} ${h}`);
      }
      await page.selectOption('#role', 'lp');
      for (const h of LP_HASHES) {
        await setHash(page, `#${h}`);
        assert.ok((await docOverflow(page)) <= 0, `${width} lp ${h} 가로 넘침`);
        if (width === 1280) assert.deepEqual(await clipped(page), [], `${width} lp ${h}`);
      }
      assert.deepEqual(errors, []);
    });
  }
});

test('B12 AC53 AC107 AC108 5.1: 형식이 틀린 상세 주소(해독할 수 없는 퍼센트, ID 안의 /, 빈 ID)도 콘솔 오류 없이 Admin 화면 틀로 열리고 R7대로 읽은 ID의 not found가 보인다', async () => {
  // 보강 차수 1: Q30 답(AC107, AC108)으로 ID 읽기가 정해져 안내 문구까지 본다.
  const cases: Array<[string, string]> = [
    ['/vault/%E0%A4', 'Vault %E0%A4 not found'],
    ['/market/a/b', 'Market a/b not found'],
    ['/position/', 'Position  not found'],
    ['/review', 'Request  not found'],
    ['/vault/%', 'Vault % not found'],
    ['/market/%3Cb%3Ex%3C%2Fb%3E', 'Market <b>x</b> not found'],
  ];
  for (const [h, msg] of cases) {
    await withApp({ hash: h }, async ({ page, errors }) => {
      assert.equal(await page.locator('#brand b').innerText(), 'DAP', h);
      assert.equal(await page.locator('#view b, #crumb b').count(), 0, h);
      assert.equal(await page.locator('#view .notfound p').evaluate((e) => e.textContent ?? ''), msg, h);
      assert.deepEqual(errors, [], h);
    });
  }
});

// ---- B14: 명도 대비 ----

/** 보이는 글자마다 글자색과 실제 배경색의 명도 대비를 잰다. 4.5 미만인 것을 돌려준다. 비활성 컨트롤(WCAG 예외)은 뺀다. */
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

/** 이 스펙의 공통 부품을 모두 그리는 시험 화면. */
async function mountAllParts(page: Page): Promise<void> {
  await page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    m.registerAction('noop2', () => undefined);
    m.registerView('settings', {
      tabs: ['One', 'Two'],
      render: (c) =>
        m.pageHead({ title: 'Lending Settings', badges: (['ok', 'neu', 'warn', 'bad', 'info'] as const).map((t) => ({ text: t, tone: t })), sub: 'Subtitle text', actions: m.button('Primary', { primary: true }) + m.button('Plain'), back: { label: 'Vaults', action: 'noop2' } }) +
        m.tabs(['One', 'Two'], c.tab ?? 'One') +
        m.filters([
          { kind: 'text', id: 'vq', label: 'Search', value: '', on: 'noop2', placeholder: 'Search' },
          { kind: 'select', id: 'vs', label: 'Status', value: 'All', options: ['All', 'Open'], on: 'noop2' },
        ]) +
        m.field('Amount', '<input type="text" id="va">', { req: true, help: 'Help text', err: 'Error text', for: 'va' }) +
        m.button('Approve', { disabled: true, reason: 'Pending' }) +
        m.results(m.table(['Col A', 'Col B'], [])),
    });
    m.navigate('settings');
  }, M);
}

test('B14: 라이트와 다크 테마에서 화면 틀, 공통 부품, Audit log 패널, LP Console, not found의 글자 명도 대비가 4.5:1 이상이다', async () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    await withApp({ colorScheme }, async ({ page }) => {
      await page.mouse.move(1270, 790);
      await page.evaluate(async (u) => {
        const m = (await import(u)) as Mod;
        m.audit('Gate OFF', 'EG-01', 'Oracle issue');
        const r = m.state.data.requests[0];
        if (r) m.state.data.requests.push({ ...r, id: 'REQ-L-0099', by: 'appr' });
      }, M);
      await page.selectOption('#role', 'co');
      await page.locator('#audit-btn').click();
      await mountAllParts(page);
      assert.deepEqual(await lowContrast(page, '#shell, #audit-root'), [], `${colorScheme} Admin`);
      await setHash(page, '#/vault/VLT-999');
      assert.deepEqual(await lowContrast(page, '#shell'), [], `${colorScheme} not found`);
      await page.selectOption('#role', 'lp');
      assert.deepEqual(await lowContrast(page, '#shell'), [], `${colorScheme} LP`);
    });
  }
});

test('B14: 라이트와 다크 테마에서 사유 입력 모달과 토스트의 글자 명도 대비가 4.5:1 이상이다', async () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    await withApp({ colorScheme }, async ({ page }) => {
      await page.mouse.move(1270, 790);
      await page.evaluate(async (u) => {
        const m = (await import(u)) as Mod;
        m.reasonModal('Exposed OFF', 'Hidden right away', () => undefined);
        m.toast('Saved');
      }, M);
      assert.deepEqual(await lowContrast(page, '#modal-root .modal, #toast'), [], colorScheme);
    });
  }
});

// ---- B13: 키보드 ----

async function tabTo(page: Page, pred: (p: Page) => Promise<boolean>, max = 60): Promise<void> {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    if (await pred(page)) return;
  }
  throw new Error('Tab으로 대상에 가지 못했다');
}

test('B13 AC1 AC12 R10 R12: 키보드만으로 메뉴를 옮기고 탭을 바꾸고 Audit log 패널을 열고 닫는다', async () => {
  await withApp({}, async ({ page }) => {
    await tabTo(page, async (p) => (await activeText(p)).trim() === 'Markets');
    await page.keyboard.press('Enter');
    assert.equal(await h1(page), 'Markets');
    assert.equal(await hash(page), '#/markets');
    // 탭 줄의 두 번째 탭
    const second = (await page.locator('#view [data-tab]').allInnerTexts())[1] ?? '';
    await tabTo(page, async (p) => (await activeText(p)) === second);
    await page.keyboard.press('Enter');
    // MKT-004 AC23: Gates 탭에서는 선택 게이트 행에도 aria-selected="true"가 있어 탭으로 좁힌다.
    assert.equal(await page.locator('#view [data-tab][aria-selected="true"]').innerText(), second);
    assert.equal(await hash(page), `#/markets?tab=${encodeURIComponent(second)}`);
    // 역할 선택 상자와 Audit log 버튼
    await tabTo(page, async (p) => (await activeId(p)) === 'role');
    await page.keyboard.press('Tab');
    assert.equal(await activeId(page), 'audit-btn');
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#audit-panel').count(), 1);
    assert.equal(await activeId(page), 'audit-title');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#audit-panel').count(), 0);
    await page.keyboard.press('Space');
    assert.equal(await page.locator('#audit-panel').count(), 1);
  });
});

test('B13 AC53 R24: not found 안내의 버튼을 키보드로 눌러 상위 목록으로 간다', async () => {
  await withApp({ hash: '/position/POS-9999' }, async ({ page }) => {
    await tabTo(page, async (p) => (await activeText(p)) === '← Positions');
    await page.keyboard.press('Enter');
    assert.equal(await hash(page), '#/borrow');
    // BRW-001 AC1: Borrow 화면 제목은 "Borrow — Positions"다(BRW-001 검증 1회차, 테스트 이의 반영).
    assert.equal(await h1(page), 'Borrow — Positions');
  });
});

test('B13 AC34 AC35 R18: 사유 입력 모달을 키보드만으로 열고 사유 코드와 메모를 넣어 Apply now 한다', async () => {
  await withApp({}, async ({ page }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      m.registerAction('openReason', () =>
        m.reasonModal('Exposed OFF', 'Hidden right away', (r: string) => {
          (window as unknown as { got: string[] }).got = [...((window as unknown as { got?: string[] }).got ?? []), r];
        }),
      );
      m.registerView('settings', { render: () => m.pageHead({ title: 'S' }) + m.button('Open reason', { action: 'openReason', id: 'open-reason' }) });
      m.navigate('settings');
    }, M);
    await page.locator('#open-reason').focus();
    await page.keyboard.press('Enter');
    assert.equal(await activeId(page), 'rcode');
    await page.keyboard.press('ArrowDown');
    const code = await page.locator('#rcode').inputValue();
    await page.keyboard.press('Tab');
    assert.equal(await activeId(page), 'rmemo');
    await page.keyboard.type('  feed  stale ');
    await tabTo(page, async (p) => (await activeText(p)) === 'Apply now', 6);
    await page.keyboard.press('Enter');
    assert.deepEqual(await page.evaluate(() => (window as unknown as { got: string[] }).got), [`${code} · feed  stale`]);
    assert.equal(await page.locator('.modal').count(), 0);
  });
});

test('결함 AC72 R16: 사유 코드를 바꾼 뒤 Cancel, ✕, Esc, Apply now로 닫아도 포커스가 모달을 연 버튼에 있다', async () => {
  await withApp({}, async ({ page }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      m.registerAction('openReason', () => m.reasonModal('Exposed OFF', 'Hidden right away', () => undefined));
      m.registerView('settings', { render: () => m.pageHead({ title: 'S' }) + m.button('Open reason', { action: 'openReason', id: 'open-reason' }) });
      m.navigate('settings');
    }, M);
    const got: Record<string, string> = {};
    for (const how of ['Cancel', 'X', 'Escape', 'Apply now']) {
      await page.locator('#open-reason').click();
      assert.equal(await activeId(page), 'rcode', how);
      await page.keyboard.press('ArrowDown');
      if (how === 'Cancel') await page.locator('[data-modal="cancel"]').click();
      else if (how === 'X') await page.locator('[data-modal="close"]').click();
      else if (how === 'Escape') await page.keyboard.press('Escape');
      else await page.locator('[data-modal="apply"]').click();
      assert.equal(await page.locator('.modal').count(), 0, how);
      got[how] = await activeId(page);
    }
    assert.deepEqual(got, { Cancel: 'open-reason', X: 'open-reason', Escape: 'open-reason', 'Apply now': 'open-reason' });
  });
});

// ---- R7 AC19: 뒤로 가기 ----

test('AC19 R7: 뒤로 가기를 하면 앞 화면이 그 탭으로 열린다', async () => {
  await withApp({ hash: '/borrow' }, async ({ page }) => {
    await page.locator('#view [data-tab="Maturity"]').click();
    assert.equal(await hash(page), '#/borrow?tab=Maturity');
    await page.locator('#nav a', { hasText: 'Earn' }).click();
    await page.goBack();
    await page.waitForTimeout(60);
    assert.equal(await hash(page), '#/borrow?tab=Maturity');
    // BRW-001 AC44: Maturity 탭에서도 제목은 "Borrow — Positions"다(BRW-001 검증 1회차, 테스트 이의 반영).
    assert.equal(await h1(page), 'Borrow — Positions');
    assert.equal(await page.locator('#view [aria-selected="true"]').innerText(), 'Maturity');
  });
});

test('AC19 AC53 R7 R24: not found 버튼으로 목록에 간 뒤 뒤로 가기를 하면 not found 주소가 다시 열린다', async () => {
  await withApp({}, async ({ page }) => {
    await setHash(page, '#/vault/VLT-999');
    await page.locator('#view .notfound button').click();
    assert.equal(await hash(page), '#/earn');
    await page.goBack();
    await page.waitForTimeout(60);
    assert.equal(await hash(page), '#/vault/VLT-999');
    assert.equal(await page.locator('#view .notfound p').innerText(), 'Vault VLT-999 not found');
  });
});

test('AC8 AC62 R7: lp에서 Admin 역할로 바꿔 Dashboard로 갈 때도 이력 항목이 늘지 않는다', async () => {
  await withApp({}, async ({ page }) => {
    await page.selectOption('#role', 'lp');
    await page.locator('#nav a', { hasText: 'Wallet' }).click();
    const len = await histLen(page);
    await page.selectOption('#role', 'appr');
    assert.equal(await hash(page), '#/dashboard');
    assert.equal(await histLen(page), len);
  });
});

test('AC101 AC91 R7: 주소를 고쳐 없는 탭 값을 넣으면 사용자가 바꾼 한 항목 말고는 이력이 늘지 않는다', async () => {
  await withApp({ hash: '/borrow' }, async ({ page }) => {
    const len = await histLen(page);
    await setHash(page, '#/borrow?tab=%20Maturity');
    assert.equal(await page.locator('#view [aria-selected="true"]').innerText(), 'All');
    assert.equal(await hash(page), '#/borrow?tab=All');
    assert.equal(await histLen(page), len + 1);
    await setHash(page, '#/earn?tab=X');
    assert.equal(await hash(page), '#/earn');
    assert.equal(await histLen(page), len + 2);
  });
});

test('AC9 R3: Admin 역할끼리 바꿔도 상세 화면과 not found 화면이 그대로다', async () => {
  for (const h of ['/vault/VLT-001', '/market/MKT-9999']) {
    await withApp({ hash: h }, async ({ page }) => {
      const before = [await hash(page), await page.locator('#crumb').innerText(), await page.locator('#view').innerText()];
      const len = await histLen(page);
      await page.selectOption('#role', 'appr');
      assert.deepEqual([await hash(page), await page.locator('#crumb').innerText(), await page.locator('#view').innerText()], before, h);
      assert.equal(await histLen(page), len);
    });
  }
});

// ---- R20 AC65: 패널 유지 ----

test('AC65 R20: 뒤로 가기와 주소 수정으로 화면을 옮겨도 Audit log 패널이 열린 채다', async () => {
  await withApp({}, async ({ page }) => {
    await page.locator('#nav a', { hasText: 'Earn' }).click();
    await page.locator('#audit-btn').click();
    await page.goBack();
    await page.waitForTimeout(60);
    assert.equal(await h1(page), 'Dashboard');
    assert.equal(await page.locator('#audit-panel').count(), 1);
    await setHash(page, '#/markets');
    assert.equal(await page.locator('#audit-panel').count(), 1);
    assert.equal(await page.locator('#audit-btn').getAttribute('aria-expanded'), 'true');
  });
});

test('AC37 AC40 R20: 패널이 열린 채 감사 기록을 더하면 목록 맨 위에 보이고 화면을 옮겨도 남는다', async () => {
  await withApp({}, async ({ page }) => {
    await page.locator('#audit-btn').click();
    assert.equal(await page.locator('#audit-list').innerText(), 'No actions yet');
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      m.audit('First', 'A');
      m.audit('Second', 'B', 'Other');
    }, M);
    const items = await page.locator('#audit-list li').allInnerTexts();
    assert.equal(items.length, 2);
    assert.ok(items[0]?.startsWith('Second · B'), items[0]);
    assert.ok(items[0]?.includes('Ops Lee (Ops · requester) · Other'), items[0]);
    assert.ok(items[1]?.startsWith('First · A'), items[1]);
    await page.locator('#nav a', { hasText: 'Borrow' }).click();
    assert.equal(await page.locator('#audit-list li').count(), 2);
  });
});

// ---- R5 R27 AC14 AC88: 메뉴 숫자 ----

test('AC14 AC88 R5 R27: 요청 상태가 바뀌면 숫자가 다시 계산되고, 99를 넘으면 99+다', async () => {
  await withApp({}, async ({ page }) => {
    await page.selectOption('#role', 'appr');
    const cnt = page.locator('#nav a[data-key="approvals"] .cnt');
    assert.equal(await cnt.innerText(), '1');
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const r = m.state.data.requests[0];
      if (r) r.status = 'Approved';
      m.refresh();
    }, M);
    assert.equal(await cnt.count(), 0);
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const r = m.state.data.requests[0];
      if (r) for (let i = 0; i < 120; i++) m.state.data.requests.push({ ...r, id: `REQ-X-${i}`, status: 'In Review', by: 'ops' });
      m.refresh();
    }, M);
    assert.equal(await cnt.innerText(), '99+');
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      m.state.data.requests.splice(100);
      m.refresh();
    }, M);
    assert.equal(await cnt.innerText(), '99');
  });
});

// ---- R22: 화면 이동 때 맨 위 ----

async function tall(page: Page): Promise<void> {
  await page.addStyleTag({ content: '#view{min-height:3000px}' });
}

test('R22 AC42: not found 버튼과 주소 수정으로 화면을 옮기면 맨 위에서 시작한다', async () => {
  await withApp({ height: 500, hash: '/vault/VLT-999' }, async ({ page }) => {
    await tall(page);
    await page.evaluate(() => window.scrollTo(0, 800));
    await page.locator('#view .notfound button').evaluate((b) => (b as HTMLButtonElement).click());
    assert.equal(await hash(page), '#/earn');
    assert.equal(await page.evaluate(() => window.scrollY), 0);
    await page.evaluate(() => window.scrollTo(0, 900));
    await setHash(page, '#/markets');
    assert.equal(await page.evaluate(() => window.scrollY), 0);
  });
});

test('R22 AC19: 브라우저 뒤로 가기로 화면을 옮겨도 맨 위에서 시작한다', async () => {
  await withApp({ height: 500 }, async ({ page }) => {
    await tall(page);
    await page.evaluate(() => window.scrollTo(0, 800));
    await page.locator('#nav a', { hasText: 'Earn' }).click();
    assert.equal(await page.evaluate(() => window.scrollY), 0);
    await page.evaluate(() => window.scrollTo(0, 900));
    await page.goBack();
    await page.waitForTimeout(300);
    assert.equal(await hash(page), '#/dashboard');
    assert.equal(await h1(page), 'Dashboard');
    assert.equal(await page.evaluate(() => window.scrollY), 0);
  });
});
