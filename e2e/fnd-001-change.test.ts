// FND-001 스펙 변경(Q29~Q51 답 반영)으로 새로 정해진 AC105~AC132, EX40~EX51 E2E 테스트.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App, type OpenOptions } from './helpers.ts';

type Mod = typeof import('../web/app.ts');
const M = '/dist/app.js';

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

const texts = (page: Page, sel: string): Promise<string[]> => page.locator(sel).allInnerTexts();
const hash = (page: Page): Promise<string> => page.evaluate(() => location.hash);
const histLen = (page: Page): Promise<number> => page.evaluate(() => history.length);
const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');
const crumb = (page: Page): Promise<string> => page.locator('#crumb').innerText();
const h1 = (page: Page): Promise<string> => page.locator('#view h1').innerText();
const notFound = (page: Page): Promise<string> => page.locator('#view .notfound p').evaluate((e) => e.textContent ?? '');
const selectedTab = (page: Page): Promise<string> => page.locator('#view [aria-selected="true"]').innerText();

async function setHash(page: Page, h: string): Promise<void> {
  await page.evaluate((x) => {
    location.hash = x;
  }, h);
  await page.waitForTimeout(50);
}

async function setRole(page: Page, role: string): Promise<void> {
  await page.selectOption('#role', role);
}

/** 새로 연 페이지의 이력 길이(바꿔 쓰기만 했으면 이 값과 같다). */
async function baseLen(): Promise<number> {
  let n = 0;
  await withApp({ hash: '/dashboard' }, async ({ page }) => {
    n = await histLen(page);
  });
  return n;
}

// ---- 탭 목록과 빈 자리 ----

test('AC105 AC112 EX40 EX41: 화면 스펙이 탭을 등록하지 않은 빈 자리의 탭 줄', async () => {
  const base = await baseLen();
  await withApp({ hash: '/borrow' }, async ({ page, errors }) => {
    assert.deepEqual(await texts(page, '#view [data-tab]'), ['All', 'Maturity', 'Liquidation']);
    assert.equal(await selectedTab(page), 'All');
    assert.equal(await hash(page), '#/borrow');
    assert.equal(await histLen(page), base);
    assert.deepEqual(errors, []);
  });
  await withApp({ hash: '/markets' }, async ({ page }) => {
    assert.deepEqual(await texts(page, '#view [data-tab]'), ['Markets', 'Gates']);
    assert.equal(await selectedTab(page), 'Markets');
    assert.equal(await hash(page), '#/markets');
    assert.equal(await histLen(page), base);
  });
  await withApp({}, async ({ page }) => {
    // '#/approvals'는 APR-001이 registerView로 Lending 탭을 등록해 이 AC의 조건(탭 등록 없음)에서 빠졌다.
    // '#/vault/VLT-001'은 EARN-004 AC12가 Overview, Depositors 탭을 등록해 같은 이유로 빠졌다.
    // '#/position/POS-0091'은 BRW-004 AC18이 Overview, History 탭을 등록해 같은 이유로 빠졌다.
    for (const h of ['#/dashboard', '#/review/REQ-L-0012', '#/earn', '#/market/MKT-1209', '#/lps', '#/settings']) {
      await setHash(page, h);
      assert.equal(await page.locator('#view [role="tablist"]').count(), 0, h);
    }
  });
});

test('AC106: registerView의 tabs T가 탭 줄과 주소의 탭 값 검사에 쓰인다', async () => {
  await withApp({}, async ({ page }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const T = ['Zeta', 'Eta', 'Theta'];
      m.registerView('borrow', { tabs: T, render: (c) => m.pageHead({ title: 'Borrow' }) + m.tabs(T, c.tab ?? 'Zeta') });
    }, M);
    await setHash(page, '#/borrow');
    assert.deepEqual(await texts(page, '#view [data-tab]'), ['Zeta', 'Eta', 'Theta']);
    assert.equal(await selectedTab(page), 'Zeta');
    await setHash(page, '#/borrow?tab=Eta');
    assert.equal(await selectedTab(page), 'Eta');
    const len = await histLen(page);
    // 기본 목록의 Maturity는 T에 없다.
    await setHash(page, '#/borrow?tab=Maturity');
    assert.equal(await selectedTab(page), 'Zeta');
    assert.equal(await hash(page), '#/borrow?tab=Zeta');
    assert.equal(await histLen(page), len + 1);
  });
});

// ---- 상세 ID 읽기 ----

test('AC107 EX42~EX45: 상세 주소의 ID(퍼센트 인코딩, 풀 수 없는 인코딩, /, 대소문자)', async () => {
  await withApp({ hash: '/vault/VLT%2D001' }, async ({ page, errors }) => {
    assert.equal(await page.locator('#view .notfound').count(), 0);
    // EARN-004 AC2(EX1): Vault Detail의 H1은 볼트 name이다.
    assert.equal(await h1(page), 'Hanwha Earn Vault');
    assert.equal(await crumb(page), 'Home / Earn / Vaults / VLT-001');
    assert.deepEqual(errors, []);
  });
  const cases: Array<[string, string]> = [
    ['/vault/%E0%A4%A', 'Vault %E0%A4%A not found'],
    ['/vault/VLT-001/x', 'Vault VLT-001/x not found'],
    ['/vault/vlt-001', 'Vault vlt-001 not found'],
  ];
  for (const [h, msg] of cases) {
    await withApp({ hash: h }, async ({ page, errors }) => {
      assert.equal(await notFound(page), msg, h);
      assert.deepEqual(errors, [], h);
    });
  }
});

test('AC108 EX46: ID가 없는 상세 주소는 "Vault  not found"', async () => {
  for (const h of ['/vault', '/vault/']) {
    await withApp({ hash: h }, async ({ page, errors }) => {
      assert.equal(await notFound(page), 'Vault  not found', h);
      assert.deepEqual(errors, [], h);
    });
  }
});

test('AC109 EX47: 없는 ID의 market 주소의 탭 값은 지우고 이력은 그대로', async () => {
  const base = await baseLen();
  await withApp({ hash: '/market/MKT-9999?tab=Gates' }, async ({ page }) => {
    assert.equal(await notFound(page), 'Market MKT-9999 not found');
    assert.equal(await hash(page), '#/market/MKT-9999');
    assert.equal(await histLen(page), base);
  });
});

// ---- 바른 주소로 바꿔 쓰기 ----

test('AC110 EX48 EX49: 바른 형식이 아닌 주소는 연 화면의 바른 주소로 바꾸고 이력은 그대로', async () => {
  const base = await baseLen();
  const cases: Array<[string, string, string]> = [
    ['/foo', '#/dashboard', 'Dashboard'],
    ['', '#/dashboard', 'Dashboard'],
    ['/earn/VLT-001', '#/earn', 'Earn — Vaults'],
    // BRW-001 AC1, AC44: Borrow 화면 제목은 어느 탭에서도 "Borrow — Positions"다.
    ['/borrow?tab=Maturity&x=1', '#/borrow?tab=Maturity', 'Borrow — Positions'],
    ['/lp_home', '#/dashboard', 'Dashboard'],
  ];
  for (const [h, want, title] of cases) {
    await withApp({ hash: h }, async ({ page, errors }) => {
      assert.equal(await hash(page), want, h);
      assert.equal(await h1(page), title, h);
      assert.equal(await histLen(page), base, h);
      assert.deepEqual(errors, [], h);
    });
  }
  // EX49: lp 역할로 #/dashboard
  await withApp({}, async ({ page }) => {
    await setRole(page, 'lp');
    await setHash(page, '#/dashboard');
    const len = await histLen(page);
    assert.equal(await h1(page), 'Home');
    assert.equal(await hash(page), '#/lp_home');
    assert.equal(await page.locator('#role').inputValue(), 'lp');
    assert.equal(await histLen(page), len);
  });
});

test('AC111 EX50: 모르는 화면이나 열 수 없는 화면 주소의 탭 값은 버린다', async () => {
  await withApp({ hash: '/foo?tab=X' }, async ({ page }) => {
    assert.equal(await h1(page), 'Dashboard');
    assert.equal(await hash(page), '#/dashboard');
  });
  await withApp({}, async ({ page }) => {
    // 기본 화면에 탭이 있어도 주소의 탭 값을 쓰지 않고 첫 탭을 연다.
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      m.registerView('dashboard', { tabs: ['One', 'Two'], render: (c) => m.pageHead({ title: 'Dashboard' }) + m.tabs(['One', 'Two'], c.tab ?? 'One') });
    }, M);
    for (const h of ['#/foo?tab=Two', '#/lp_wallet?tab=Two']) {
      await setHash(page, h);
      assert.equal(await selectedTab(page), 'One', h);
      assert.equal(await hash(page), '#/dashboard', h);
    }
  });
});

// ---- 메뉴 누르기와 탭, 화면 조작 상태 ----

test('AC113: 다른 메뉴를 눌렀다 돌아오면 첫 탭, 뒤로 가기로 처음 항목에 오면 그 주소의 탭', async () => {
  await withApp({ hash: '/borrow' }, async ({ page }) => {
    await page.locator('#view [data-tab="Maturity"]').click();
    assert.equal(await hash(page), '#/borrow?tab=Maturity');
    await page.locator('#nav a', { hasText: 'Earn' }).click();
    await page.locator('#nav a', { hasText: 'Borrow' }).click();
    assert.equal(await hash(page), '#/borrow');
    assert.equal(await selectedTab(page), 'All');
    await page.goBack();
    await page.waitForTimeout(50);
    assert.equal(await hash(page), '#/earn');
    await page.goBack();
    await page.waitForTimeout(50);
    assert.equal(await hash(page), '#/borrow?tab=Maturity');
    assert.equal(await selectedTab(page), 'Maturity');
  });
});

/** 탭, 텍스트 필터, 표의 선택(누르면 ui.picked)이 있는 화면. 화면이 그릴 때 받은 ui를 window.lastUi에 둔다. */
async function mountStateView(page: Page): Promise<void> {
  await page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    const w = window as unknown as { lastUi: Record<string, unknown> };
    m.registerAction('pick', (_v, el) => {
      w.lastUi['picked'] = el.dataset['value'];
      m.refresh();
    });
    m.registerAction('fq', (v) => {
      w.lastUi['q'] = v;
    });
    m.registerView('settings', {
      tabs: ['One', 'Two'],
      render: (c) => {
        w.lastUi = c.ui;
        return (
          m.pageHead({ title: 'S' }) +
          m.tabs(['One', 'Two'], c.tab ?? 'One') +
          m.filters([{ kind: 'text', id: 'fq', label: 'Search', value: String(c.ui['q'] ?? ''), on: 'fq' }]) +
          `<p id="picked">${String(c.ui['picked'] ?? 'none')}</p>` +
          '<button type="button" class="btn" id="row1" data-action="pick" data-value="r1">Row 1</button>'
        );
      },
    });
    for (const k of ['earn', 'lp_home'] as const) {
      m.registerView(k, {
        render: (c) => {
          w.lastUi = c.ui;
          return m.pageHead({ title: k });
        },
      });
    }
    m.navigate('settings');
  }, M);
}

const lastUi = (page: Page): Promise<Record<string, unknown>> => page.evaluate(() => ({ ...(window as unknown as { lastUi: Record<string, unknown> }).lastUi }));

async function dirty(page: Page): Promise<void> {
  await page.locator('#fq').fill('abc');
  await page.locator('#row1').click();
  assert.deepEqual(await lastUi(page), { q: 'abc', picked: 'r1' });
}

test('AC114: 같은 메뉴를 다시 누르면 주소(탭 포함)와 탭은 그대로, 필터와 선택은 초기값, 맨 위', async () => {
  await withApp({ height: 500 }, async ({ page }) => {
    await mountStateView(page);
    await page.evaluate(() => {
      document.getElementById('view')!.style.minHeight = '3000px';
    });
    await page.locator('#view [data-tab="Two"]').click();
    await dirty(page);
    await page.evaluate(() => window.scrollTo(0, 1200));
    assert.ok((await page.evaluate(() => window.scrollY)) > 0);
    const len = await histLen(page);
    await page.locator('#nav a', { hasText: 'Lending Settings' }).click();
    assert.equal(await hash(page), '#/settings?tab=Two');
    assert.equal(await selectedTab(page), 'Two');
    assert.equal(await histLen(page), len);
    assert.deepEqual(await lastUi(page), {});
    assert.equal(await page.locator('#fq').inputValue(), '');
    assert.equal(await page.locator('#picked').innerText(), 'none');
    assert.equal(await page.evaluate(() => window.scrollY), 0);
  });
});

test('AC115: 화면이 바뀌면 화면 조작 상태를 비우고, 탭 변경과 같은 화면의 Admin 역할 변경은 유지한다', async () => {
  await withApp({}, async ({ page }) => {
    await mountStateView(page);
    // (2) 탭 변경
    await dirty(page);
    await page.locator('#view [data-tab="Two"]').click();
    assert.deepEqual(await lastUi(page), { q: 'abc', picked: 'r1' });
    assert.equal(await page.locator('#picked').innerText(), 'r1');
    // (3) 같은 화면에 머무는 Admin 역할 변경
    await setRole(page, 'appr');
    assert.equal(await hash(page), '#/settings?tab=Two');
    assert.deepEqual(await lastUi(page), { q: 'abc', picked: 'r1' });
    assert.equal(await page.locator('#picked').innerText(), 'r1');
    // (1) 주소 수정
    await setHash(page, '#/earn');
    assert.deepEqual(await lastUi(page), {});
    await setHash(page, '#/settings');
    assert.deepEqual(await lastUi(page), {});
    // (1) 뒤로 가기
    await dirty(page);
    await page.goBack();
    await page.waitForTimeout(50);
    assert.equal(await hash(page), '#/earn');
    assert.deepEqual(await lastUi(page), {});
    await page.goForward();
    await page.waitForTimeout(50);
    assert.deepEqual(await lastUi(page), {});
    assert.equal(await page.locator('#picked').innerText(), 'none');
    // (1) 역할 변경으로 다른 화면
    await dirty(page);
    await setRole(page, 'lp');
    assert.equal(await h1(page), 'lp_home');
    assert.deepEqual(await lastUi(page), {});
  });
});

// ---- 모달 ----

/** 모달을 여는 버튼들이 있는 화면. */
async function mountModalView(page: Page): Promise<void> {
  await page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    const w = window as unknown as { calls: string[]; log: string[] };
    w.calls = [];
    w.log = [];
    m.registerAction('openButtons', () => m.openModal('Button modal', '<p>Text</p><button type="button" class="btn" id="bb1">One</button>'));
    m.registerAction('openReason', () => m.reasonModal('Exposed OFF', 'Hidden right away', (r: string) => w.calls.push(r)));
    m.registerAction('openChain', () => m.openModal('First', '<button type="button" class="btn" id="chain-b" data-action="openReason">Next</button>'));
    m.registerAction('openSel', () => m.openModal('Select modal', m.select('msel', ['A', 'B', 'C'], 'A', 'mlog')));
    m.registerAction('mlog', (v) => w.log.push(v));
    m.registerAction('openThrow', () =>
      m.reasonModal('T', 'D', () => {
        throw new Error('boom-from-apply');
      }),
    );
    m.registerView('settings', {
      render: () =>
        m.pageHead({ title: 'Lending Settings' }) +
        m.button('Open buttons', { action: 'openButtons', id: 'open-buttons' }) +
        m.button('Open reason', { action: 'openReason', id: 'open-reason' }) +
        m.button('Open chain', { action: 'openChain', id: 'open-chain' }) +
        m.button('Open select', { action: 'openSel', id: 'open-sel' }) +
        m.button('Open throw', { action: 'openThrow', id: 'open-throw' }),
    });
    m.navigate('settings');
  }, M);
}

test('AC116: 입력 칸이 없는 모달은 머리의 ✕ 버튼에 포커스', async () => {
  await withApp({}, async ({ page }) => {
    await mountModalView(page);
    await page.locator('#open-buttons').click();
    assert.ok(await page.evaluate(() => document.activeElement === document.querySelector('.modal .mh [data-modal="close"]')));
  });
});

test('AC117: Memo는 input type=text이고 Enter는 줄바꿈도, 적용도 하지 않는다', async () => {
  await withApp({}, async ({ page }) => {
    await mountModalView(page);
    await page.locator('#open-reason').click();
    assert.deepEqual(await page.locator('#rmemo').evaluate((e) => [e.tagName, (e as HTMLInputElement).type]), ['INPUT', 'text']);
    await page.locator('#rmemo').focus();
    await page.keyboard.type('ab');
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#rmemo').inputValue(), 'ab');
    assert.equal(await page.locator('.modal').count(), 1);
    assert.deepEqual(await page.evaluate(() => (window as unknown as { calls: string[] }).calls), []);
  });
});

test('AC118: Apply now로 닫으면 연 버튼으로, 화면 이동·주소 변경·역할 변경으로 닫히면 돌리지 않는다', async () => {
  await withApp({}, async ({ page }) => {
    await mountModalView(page);
    await page.locator('#open-reason').click();
    await page.locator('[data-modal="apply"]').click();
    assert.equal(await page.locator('.modal').count(), 0);
    assert.equal(await activeId(page), 'open-reason');
    // 같은 화면으로 다시 그려 연 버튼(같은 id)이 남아 있어도 포커스를 옮기지 않는다.
    const closers: Array<[string, () => Promise<void>]> = [
      ['navigate', () => page.evaluate(async (u) => { const m = (await import(u)) as Mod; m.navigate('settings'); }, M)],
      ['address', () => setHash(page, '#/settings?x=1')],
      // 모달이 열린 사이 화면 틀은 inert라 역할 선택 상자에 change를 직접 보낸다.
      [
        'role',
        () =>
          page.evaluate(() => {
            const s = document.getElementById('role') as HTMLSelectElement;
            s.value = 'appr';
            s.dispatchEvent(new Event('change', { bubbles: true }));
          }),
      ],
    ];
    for (const [name, close] of closers) {
      await page.locator('#open-reason').click();
      await close();
      assert.equal(await page.locator('.modal').count(), 0, name);
      assert.equal(await page.locator('#open-reason').count(), 1, name);
      assert.notEqual(await activeId(page), 'open-reason', name);
    }
  });
});

test('AC119: 모달 안 버튼으로 다른 모달을 열고 닫으면 처음 모달을 연 버튼으로', async () => {
  await withApp({}, async ({ page }) => {
    await mountModalView(page);
    for (const how of ['X', 'Escape', 'Cancel']) {
      await page.locator('#open-chain').click();
      await page.locator('#chain-b').click();
      assert.equal(await page.locator('.modal h2').innerText(), 'Exposed OFF', how);
      if (how === 'X') await page.locator('[data-modal="close"]').click();
      else if (how === 'Escape') await page.keyboard.press('Escape');
      else await page.locator('[data-modal="cancel"]').click();
      assert.equal(await page.locator('.modal').count(), 0, how);
      assert.equal(await activeId(page), 'open-chain', how);
    }
  });
});

test('AC120: 모달이 열린 사이 다시 그렸을 때 포커스를 돌릴 요소', async () => {
  await withApp({}, async ({ page }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const w = window as unknown as { n: number; withId: boolean };
      w.n = 3;
      w.withId = true;
      m.registerAction('openM', () => m.openModal('M', '<p>x</p>'));
      m.registerView('settings', {
        render: () =>
          m.pageHead({ title: 'S' }) +
          (w.withId ? m.button('By id', { action: 'openM', id: 'by-id' }) : '') +
          '<button type="button" class="btn" data-action="openM" data-value="solo">Solo</button>' +
          Array.from({ length: w.n }, (_, i) => `<button type="button" class="btn" data-pos="${i}" data-action="openM">Same</button>`).join(''),
      });
      m.navigate('settings');
    }, M);
    const redraw = (n: number, withId = true): Promise<void> =>
      page.evaluate(
        async ([u, k, wi]) => {
          const m = (await import(u as string)) as Mod;
          const w = window as unknown as { n: number; withId: boolean };
          w.n = k as number;
          w.withId = wi as boolean;
          m.refresh();
        },
        [M, n, withId] as const,
      );
    const close = (): Promise<void> => page.locator('[data-modal="close"]').click();
    // 같은 id
    await page.locator('#by-id').click();
    await redraw(3);
    await close();
    assert.equal(await activeId(page), 'by-id');
    // id 없고 같은 종류가 하나
    await page.locator('#view [data-value="solo"]').click();
    await redraw(3);
    await close();
    assert.ok(await page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset['value'] === 'solo'));
    // 같은 종류가 여럿이고 개수가 같다
    await page.locator('#view [data-pos="1"]').click();
    await redraw(3);
    await close();
    assert.ok(await page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset['pos'] === '1'));
    // 같은 종류가 여럿이고 개수가 다르다
    await page.locator('#view [data-pos="1"]').click();
    await redraw(2);
    await close();
    assert.ok(await page.evaluate(() => document.activeElement === document.body));
    // 같은 id의 요소가 사라졌다
    await page.locator('#by-id').click();
    await redraw(2, false);
    await close();
    assert.ok(await page.evaluate(() => document.activeElement === document.body));
  });
});

test('AC121: 넘긴 함수가 예외를 던져도 모달은 닫히고 예외는 그대로 올라간다', async () => {
  await withApp({}, async ({ page, errors }) => {
    await mountModalView(page);
    await page.locator('#open-throw').click();
    await page.locator('[data-modal="apply"]').click();
    await page.waitForTimeout(50);
    assert.equal(await page.locator('.modal').count(), 0);
    assert.ok(errors.some((e) => e.includes('boom-from-apply')), errors.join('\n'));
  });
});

test('AC127: 모달 안 선택 상자(rcode 포함)는 처리를 실행하고 모달을 다시 만들지 않는다', async () => {
  await withApp({}, async ({ page }) => {
    await mountModalView(page);
    for (const [opener, id, want] of [['#open-sel', 'msel', 'B'], ['#open-reason', 'rcode', 'Oracle issue']] as const) {
      await page.locator(opener).click();
      await page.evaluate(() => ((document.querySelector('.modal') as HTMLElement).dataset['mark'] = '1'));
      await page.locator(`#${id}`).focus();
      await page.keyboard.press('ArrowDown');
      assert.equal(await page.locator(`#${id}`).inputValue(), want, id);
      assert.equal(await activeId(page), id, id);
      assert.equal(await page.evaluate(() => (document.querySelector('.modal') as HTMLElement).dataset['mark'] ?? null), '1', id);
      await page.keyboard.press('Escape');
    }
    assert.deepEqual(await page.evaluate(() => (window as unknown as { log: string[] }).log), ['B']);
  });
});

// ---- 선택 상자, 필터 ----

test('AC126: 필터 밖, 모달 밖 선택 상자를 키보드로 바꾸면 다시 그린 뒤 같은 id에 값과 포커스', async () => {
  await withApp({}, async ({ page }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const w = window as unknown as { log: string[] };
      w.log = [];
      m.registerAction('outer', (v) => w.log.push(v));
      m.registerView('settings', { render: () => m.pageHead({ title: 'S' }) + m.select('s-out', ['A', 'B', 'C'], 'A', 'outer') });
      m.navigate('settings');
    }, M);
    await page.evaluate(() => ((document.getElementById('s-out') as HTMLElement).dataset['old'] = '1'));
    await page.locator('#s-out').focus();
    await page.keyboard.press('ArrowDown');
    assert.deepEqual(await page.evaluate(() => (window as unknown as { log: string[] }).log), ['B']);
    assert.equal(await page.evaluate(() => document.getElementById('s-out')?.dataset['old'] ?? null), null);
    assert.equal(await page.locator('#s-out').inputValue(), 'B');
    assert.equal(await activeId(page), 's-out');
  });
});

test('AC128: 텍스트 필터에 직전과 같은 값이 다시 오면 처리를 부르지 않는다', async () => {
  await withApp({}, async ({ page }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const w = window as unknown as { calls: string[] };
      w.calls = [];
      m.registerAction('q', (v) => w.calls.push(v));
      m.registerView('settings', { render: () => m.pageHead({ title: 'S' }) + m.filters([{ kind: 'text', id: 'fq', label: 'Search', value: '', on: 'q' }]) });
      m.navigate('settings');
    }, M);
    await page.locator('#fq').focus();
    await page.keyboard.type('a');
    assert.deepEqual(await page.evaluate(() => (window as unknown as { calls: string[] }).calls), ['a']);
    await page.evaluate(() => {
      const f = document.getElementById('fq')!;
      f.dispatchEvent(new Event('input', { bubbles: true }));
      f.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '' }));
    });
    assert.deepEqual(await page.evaluate(() => (window as unknown as { calls: string[] }).calls), ['a']);
  });
});

// ---- Audit log 패널 ----

test('AC123: Close 버튼으로 닫으면 포커스가 Audit log 버튼', async () => {
  await withApp({}, async ({ page }) => {
    await page.locator('#audit-btn').click();
    await page.locator('[data-audit="close"]').click();
    assert.equal(await page.locator('#audit-panel').count(), 0);
    assert.equal(await activeId(page), 'audit-btn');
  });
});

/** 패널 오른쪽 끝, 위쪽이 머리 아래인지, 버튼 가운데의 맨 위 요소가 버튼인지. */
function panelPlace(page: Page): Promise<[boolean, boolean, boolean]> {
  return page.evaluate(() => {
    const p = document.getElementById('audit-panel')!.getBoundingClientRect();
    const head = document.querySelector('.top')!.getBoundingClientRect();
    const btn = document.getElementById('audit-btn')!;
    const b = btn.getBoundingClientRect();
    const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
    return [Math.abs(p.right - document.documentElement.clientWidth) <= 1, p.top >= head.bottom - 1, hit === btn || btn.contains(hit)];
  });
}

test('AC124: 패널은 오른쪽에 붙고 머리 아래에서 시작해 버튼을 가리지 않는다(400px, 1280px, 스크롤, 창 크기 변경)', async () => {
  for (const width of [400, 1280]) {
    await withApp({ width, height: 700 }, async ({ page }) => {
      await page.evaluate(() => {
        document.getElementById('view')!.style.minHeight = '3000px';
      });
      await page.locator('#audit-btn').click();
      assert.deepEqual(await panelPlace(page), [true, true, true], `${width} open`);
      // 버튼이 화면 안에 남을 만큼 스크롤한다.
      await page.evaluate(() => {
        const b = document.getElementById('audit-btn')!.getBoundingClientRect();
        window.scrollBy(0, Math.max(0, Math.floor(b.top) - 5));
      });
      await page.waitForTimeout(50);
      assert.deepEqual(await panelPlace(page), [true, true, true], `${width} scroll`);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.setViewportSize({ width: width === 400 ? 900 : 500, height: 600 });
      await page.waitForTimeout(50);
      assert.deepEqual(await panelPlace(page), [true, true, true], `${width} resize`);
    });
  }
});

test('AC125: 패널의 마지막 포커스 요소에서 Tab을 누르면 왼쪽 메뉴 항목', async () => {
  await withApp({}, async ({ page }) => {
    await page.locator('#audit-btn').click();
    await page.locator('[data-audit="close"]').focus();
    await page.keyboard.press('Tab');
    assert.ok(await page.evaluate(() => !!document.activeElement?.closest('#nav a')));
  });
});

// ---- 메뉴 링크, 문서 제목, 스크롤 ----

test('AC129: 4개 역할의 메뉴 항목은 href #/<키> 링크이고 누르면 새로 읽지 않고 이력 규칙대로 연다', async () => {
  await withApp({}, async ({ page }) => {
    for (const role of ['ops', 'appr', 'co', 'lp']) {
      await setRole(page, role);
      await page.evaluate(() => ((window as unknown as { marker: number }).marker = 1));
      const n = await page.locator('#nav a').count();
      for (let i = 0; i < n; i++) {
        const a = page.locator('#nav a').nth(i);
        const href = (await a.getAttribute('href')) ?? '';
        const key = (await a.getAttribute('data-key')) ?? '';
        assert.equal(href, `#/${key}`, role);
        const before = await hash(page);
        const len = await histLen(page);
        await a.click();
        assert.equal(await hash(page), href, role);
        assert.equal(await histLen(page), before === href ? len : len + 1, `${role} ${href}`);
      }
      assert.equal(await page.evaluate(() => (window as unknown as { marker?: number }).marker ?? 0), 1, role);
    }
  });
});

test('AC130: 4개 역할 모두 문서 제목이 DAP', async () => {
  await withApp({}, async ({ page }) => {
    for (const role of ['ops', 'appr', 'co', 'lp']) {
      await setRole(page, role);
      assert.equal(await page.title(), 'DAP', role);
    }
  });
});

test('AC132: 화면 A를 스크롤하고 메뉴로 B로 옮긴 뒤 뒤로 가면 A가 맨 위에서 시작한다', async () => {
  for (const [a, aTitle, b] of [['/earn', 'Earn — Vaults', 'Borrow'], ['/earn', 'Earn — Vaults', 'Lending Settings'], ['/dashboard', 'Dashboard', 'Earn']] as const) {
    await withApp({ hash: a, height: 500 }, async ({ page }) => {
      await page.evaluate(() => {
        document.getElementById('view')!.style.minHeight = '3000px';
      });
      await page.evaluate(() => window.scrollTo(0, 1200));
      assert.ok((await page.evaluate(() => window.scrollY)) > 0);
      await page.locator('#nav a', { hasText: b }).click();
      await page.goBack();
      await page.waitForTimeout(300);
      assert.equal(await hash(page), `#${a}`);
      assert.equal(await h1(page), aTitle);
      assert.equal(await page.evaluate(() => window.scrollY), 0, `${a} -> ${b}`);
    });
  }
});

// ---- 토스트 ----

test('AC122: 빈 토스트 문구는 예외, 공백만 있는 문구는 토스트로 보인다', async () => {
  await withApp({}, async ({ page }) => {
    const r = await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      let threw = false;
      try {
        m.toast('');
      } catch {
        threw = true;
      }
      m.toast('   ');
      return [threw, document.getElementById('toast')?.textContent ?? null];
    }, M);
    assert.deepEqual(r, [true, '   ']);
    assert.ok(await page.locator('#toast').isVisible());
  });
});

// ---- 재작업(정합 체크 회차 1, 수정 사항 1) ----

test('5.2 Q46: web/app.ts가 toastMessage를 내보낸다', async () => {
  await withApp({}, async ({ page }) => {
    const r = await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      let threw = false;
      try {
        m.toastMessage('');
      } catch {
        threw = true;
      }
      return [typeof m.toastMessage, m.toastMessage('Saved'), m.toastMessage('   '), threw];
    }, M);
    assert.deepEqual(r, ['function', 'Saved', '   ', true]);
  });
});
