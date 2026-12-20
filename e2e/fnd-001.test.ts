// FND-001 화면 틀, 역할, 주소, 공통 부품, 감사 기록 E2E 테스트.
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
const ADMIN_ITEMS = ['Dashboard', 'Approvals', 'Earn', 'Borrow', 'Markets', 'Liquidity Providers', 'Lending Settings'];

async function setRole(page: Page, role: string): Promise<void> {
  await page.selectOption('#role', role);
}

async function setHash(page: Page, h: string): Promise<void> {
  await page.evaluate((x) => {
    location.hash = x;
  }, h);
  await page.waitForTimeout(50);
}

/** 테스트용 화면: 모달을 여는 버튼과 긴 본문. */
async function mountModalView(page: Page): Promise<void> {
  await page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    m.registerAction('openInput', () => m.openModal('Input modal', '<input type="text" id="mi1"><input type="text" id="mi2"><div class="mf"><button type="button" class="btn" id="mb1">OK</button></div>'));
    m.registerAction('openButtons', () => m.openModal('Button modal', '<p>Text</p><button type="button" class="btn" id="bb1">One</button><button type="button" class="btn" id="bb2">Two</button>'));
    m.registerAction('openReason', () =>
      m.reasonModal('Exposed OFF', 'Hidden right away', (r: string) => {
        const w = window as unknown as { calls: string[]; disabledAtCall: boolean[] };
        w.calls = [...(w.calls ?? []), r];
        const b = document.querySelector<HTMLButtonElement>('[data-modal="apply"]');
        w.disabledAtCall = [...(w.disabledAtCall ?? []), !!b?.disabled];
      }),
    );
    m.registerView('settings', {
      render: () =>
        m.pageHead({ title: 'Lending Settings' }) +
        m.button('Open input', { action: 'openInput', id: 'open-input' }) +
        m.button('Open buttons', { action: 'openButtons', id: 'open-buttons' }) +
        m.button('Open reason', { action: 'openReason', id: 'open-reason' }),
    });
    m.navigate('settings');
  }, M);
}

// ---- 화면 틀 ----

test('AC1 AC2 AC5 AC46 AC51 AC55 AC56 AC58 EX1: Admin Portal 화면 틀', async () => {
  await withApp({}, async ({ page, errors }) => {
    assert.deepEqual(await texts(page, '#nav .grp'), ['OVERVIEW', 'LENDING']);
    assert.deepEqual(await texts(page, '#nav a .lbl'), ADMIN_ITEMS);
    for (const l of ['Home', 'Offers', 'Positions', 'Wallet']) assert.equal(await page.locator('#nav a', { hasText: new RegExp(`^${l}$`) }).count(), 0);
    assert.equal(await page.locator('#brand b').innerText(), 'DAP');
    assert.equal(await page.locator('#brand small').innerText(), 'Admin Portal');
    const body = await page.locator('body').innerText();
    assert.ok(!body.includes('(To-Be)'));
    assert.ok(!body.includes('TO-BE · policy v0.1'));
    assert.ok((await page.locator('.side').innerText()).includes('Sample data'));
    assert.equal(await page.locator('#role').inputValue(), 'ops');
    assert.equal(await page.locator('#role option:checked').innerText(), 'Ops Lee — Ops · requester');
    assert.equal(await page.locator('#audit-btn').innerText(), 'Audit log');
    assert.equal(await h1(page), 'Dashboard');
    assert.deepEqual(errors, []);
  });
});

test('AC3 AC4 AC38 AC51 AC57 AC58 AC90 EX8: LP Console 화면 틀', async () => {
  await withApp({}, async ({ page, errors }) => {
    await setRole(page, 'lp');
    assert.deepEqual(await texts(page, '#nav a .lbl'), ['Home', 'Offers', 'Positions', 'Wallet']);
    assert.equal(await page.locator('#brand b').innerText(), 'DAP Lending');
    assert.equal(await page.locator('#brand small').innerText(), 'LP Console · Institution A');
    assert.deepEqual(await texts(page, '#signed .line'), ['Mira Hassan', 'Institution A · approved LP', '0x5c3d…71a0']);
    assert.equal(await page.locator('#console-tag').innerText(), 'LP CONSOLE · approved LP only');
    const body = await page.locator('body').innerText();
    assert.ok(!body.includes('(To-Be)'));
    assert.ok(!body.includes('TO-BE · policy v0.1'));
    assert.ok(!body.includes('Activity'));
    assert.ok((await page.locator('.side').innerText()).includes('Sample data'));
    assert.equal(await page.locator('#audit-btn').count(), 0);
    assert.equal(await page.locator('#audit-panel').count(), 0);
    assert.ok(await page.locator('#role').isVisible());
    // AC90: 키보드로 역할 선택 상자를 조작한다
    await page.locator('#role').focus();
    await page.keyboard.press('ArrowUp');
    assert.equal(await page.locator('#role').inputValue(), 'co');
    assert.equal(await h1(page), 'Dashboard');
    assert.deepEqual(errors, []);
  });
});

test('AC58: 4개 역할 모두 Sample data가 보인다', async () => {
  await withApp({}, async ({ page }) => {
    for (const r of ['ops', 'appr', 'co', 'lp']) {
      await setRole(page, r);
      assert.ok(await page.locator('.sample-note', { hasText: 'Sample data' }).isVisible(), r);
    }
  });
});

// ---- 역할 ----

test('AC7 AC62: ops에서 lp로 바꾸면 Home이 열리고 이력 항목이 늘지 않는다', async () => {
  await withApp({ hash: '/markets' }, async ({ page }) => {
    const before = await histLen(page);
    await setRole(page, 'lp');
    assert.equal(await hash(page), '#/lp_home');
    assert.equal(await histLen(page), before);
    assert.equal(await h1(page), 'Home');
    assert.equal(await crumb(page), 'Institution A / Home');
  });
});

test('AC8: lp에서 Admin 역할로 바꾸면 Dashboard가 열린다', async () => {
  for (const r of ['ops', 'appr', 'co']) {
    await withApp({}, async ({ page }) => {
      await setRole(page, 'lp');
      await page.locator('#nav a', { hasText: 'Wallet' }).click();
      await setRole(page, r);
      assert.equal(await hash(page), '#/dashboard');
      assert.deepEqual(await texts(page, '#nav a .lbl'), ADMIN_ITEMS);
      assert.equal(await h1(page), 'Dashboard');
    });
  }
});

test('AC9: Admin 역할끼리 바꾸면 화면, 탭, 주소가 그대로다', async () => {
  await withApp({ hash: '/markets' }, async ({ page }) => {
    const tabs = await texts(page, '#view [data-tab]');
    const second = tabs[1];
    assert.ok(second);
    await page.locator(`#view [data-tab="${second}"]`).click();
    const h = await hash(page);
    const len = await histLen(page);
    await setRole(page, 'co');
    assert.equal(await hash(page), h);
    assert.equal(await histLen(page), len);
    assert.equal(await h1(page), 'Markets');
    assert.equal(await page.locator('#view [data-tab][aria-selected="true"]').innerText(), second);
    assert.equal(await page.locator('#role').inputValue(), 'co');
  });
});

test('AC10 AC11 AC54 EX22: 역할이 열 수 없는 주소는 기본 화면, 역할은 그대로', async () => {
  await withApp({}, async ({ page, errors }) => {
    await setRole(page, 'lp');
    await setHash(page, '#/markets');
    assert.equal(await page.locator('#role').inputValue(), 'lp');
    assert.equal(await h1(page), 'Home');
    await setHash(page, '#/vault/VLT-999');
    assert.equal(await page.locator('#role').inputValue(), 'lp');
    assert.equal(await h1(page), 'Home');
    assert.ok(!(await page.locator('#view').innerText()).includes('not found'));
    await setRole(page, 'appr');
    await setHash(page, '#/lp_wallet');
    assert.equal(await page.locator('#role').inputValue(), 'appr');
    assert.equal(await h1(page), 'Dashboard');
    assert.deepEqual(errors, []);
  });
});

test('AC41: 바꾼 역할이 메뉴 이동 뒤에도 유지된다', async () => {
  await withApp({}, async ({ page }) => {
    await setRole(page, 'co');
    await page.locator('#nav a', { hasText: 'Earn' }).click();
    await page.locator('#nav a', { hasText: 'Markets' }).click();
    assert.equal(await page.locator('#role').inputValue(), 'co');
  });
});

// ---- 메뉴 숫자 ----

test('AC12 AC13 AC14 EX2~EX5: Approvals 숫자', async () => {
  await withApp({}, async ({ page }) => {
    assert.equal(await page.locator('#nav a[data-key="approvals"] .cnt').count(), 0);
    await setRole(page, 'appr');
    assert.equal(await page.locator('#nav a[data-key="approvals"] .cnt').innerText(), '1');
    await setRole(page, 'co');
    assert.equal(await page.locator('#nav a[data-key="approvals"] .cnt').innerText(), '1');
    await setRole(page, 'appr');
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const r = m.state.data.requests[0];
      if (r) m.state.data.requests.push({ ...r, id: 'REQ-L-0013', by: 'ops' });
      m.refresh();
    }, M);
    assert.equal(await page.locator('#nav a[data-key="approvals"] .cnt').innerText(), '2');
  });
});

test('AC15 EX7: LP Positions 숫자', async () => {
  await withApp({}, async ({ page }) => {
    await setRole(page, 'lp');
    assert.equal(await page.locator('#nav a[data-key="lp_lending"] .cnt').innerText(), '1');
    assert.equal(await page.locator('#nav .cnt').count(), 1);
  });
});

// ---- 주소 ----

const SCREEN_CASES: Array<[string, string, string]> = [
  ['/dashboard', 'Dashboard', 'Home / Dashboard'],
  ['/approvals', 'Approvals', 'Home / Approvals'],
  ['/review/REQ-L-0012', 'Approvals', 'Home / Approvals / Request'],
  ['/earn', 'Earn', 'Home / Earn / Vaults'],
  ['/vault/VLT-001', 'Earn', 'Home / Earn / Vaults / VLT-001'],
  ['/borrow', 'Borrow', 'Home / Borrow / Positions'],
  ['/position/POS-0091', 'Borrow', 'Home / Borrow / Positions / POS-0091'],
  ['/markets', 'Markets', 'Home / Markets'],
  ['/market/MKT-1209', 'Markets', 'Home / Markets / ACRED · 2026-12-09'],
  ['/lps', 'Liquidity Providers', 'Home / Liquidity Providers'],
  ['/settings', 'Lending Settings', 'Home / Lending Settings'],
];

test('AC16 AC17 AC20 AC21 AC81 EX9~EX12: 5.4 표의 Admin 화면 주소를 열면 그 화면, 선택 메뉴, 위치 표시', async () => {
  for (const [h, menu, c] of SCREEN_CASES) {
    await withApp({ hash: h }, async ({ page, errors }) => {
      assert.equal(await crumb(page), c, h);
      assert.equal(await page.locator('#nav a[aria-current="page"]').count(), 1);
      assert.equal(await page.locator('#nav a[aria-current="page"] .lbl').innerText(), menu, h);
      // EARN-001 AC1이 Earn 화면 제목을 "Earn — Vaults"로 정했다.
      // EARN-004 AC2(EX1)가 Vault Detail 제목을 볼트 name으로 정했다.
      // BRW-001 AC1이 Borrow 화면 제목을 "Borrow — Positions"로 정했다.
      // BRW-004 AC1(EX1)이 Position Detail 제목을 포지션 id로 정했다.
      // APR-002 AC1(EX1)이 Request 검토 화면 제목을 "Review · " + 요청 유형 label로 정했다.
      const title =
        h === '/earn'
          ? 'Earn — Vaults'
          : h === '/vault/VLT-001'
            ? 'Hanwha Earn Vault'
            : h === '/borrow'
              ? 'Borrow — Positions'
              : h === '/position/POS-0091'
                ? 'POS-0091'
                : h === '/review/REQ-L-0012'
                  ? 'Review · Lending Settings change'
                  : menu;
      assert.equal(await h1(page), title, h);
      assert.deepEqual(errors, []);
    });
  }
});

test('AC20 AC21 EX13: LP 화면의 선택 메뉴와 위치 표시', async () => {
  await withApp({}, async ({ page }) => {
    await setRole(page, 'lp');
    for (const [label, key] of [['Home', 'lp_home'], ['Offers', 'lp_offers'], ['Positions', 'lp_lending'], ['Wallet', 'lp_wallet']] as const) {
      await page.locator(`#nav a[data-key="${key}"]`).click();
      assert.equal(await hash(page), `#/${key}`);
      assert.equal(await crumb(page), `Institution A / ${label}`);
      assert.equal(await page.locator('#nav a[aria-current="page"] .lbl').innerText(), label);
    }
  });
});

test('AC18 AC52 EX20: 탭을 바꾸면 주소에 담기고 주소를 다시 열면 그 탭이 열린다', async () => {
  await withApp({ hash: '/borrow' }, async ({ page }) => {
    const tabs = await texts(page, '#view [data-tab]');
    const last = tabs[tabs.length - 1];
    assert.ok(last && tabs.length > 1);
    await page.locator(`#view [data-tab="${last}"]`).click();
    assert.equal(await hash(page), `#/borrow?tab=${encodeURIComponent(last)}`);
    await page.reload();
    await page.waitForSelector('#view h1');
    assert.equal(await page.locator('#view [aria-selected="true"]').innerText(), last);
  });
});

test('AC19 AC52 EX18: 화면을 두 번 옮기고 뒤로 가면 바로 앞 화면', async () => {
  await withApp({}, async ({ page }) => {
    await page.locator('#nav a', { hasText: 'Earn' }).click();
    assert.equal(await hash(page), '#/earn');
    await page.locator('#nav a', { hasText: 'Markets' }).click();
    await page.goBack();
    await page.waitForTimeout(50);
    assert.equal(await hash(page), '#/earn');
    assert.equal(await h1(page), 'Earn — Vaults');
    await page.goBack();
    await page.waitForTimeout(50);
    assert.equal(await hash(page), '#/dashboard');
  });
});

test('AC52 EX19: 상세 화면으로 옮기면 #/vault/VLT-001', async () => {
  await withApp({}, async ({ page }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      m.navigate('vault', 'VLT-001');
    }, M);
    assert.equal(await hash(page), '#/vault/VLT-001');
  });
});

test('AC22: 아직 구현되지 않은 화면은 메뉴 이름을 h1로 연다', async () => {
  await withApp({}, async ({ page, errors }) => {
    // Earn은 EARN-001, Borrow는 BRW-001이 구현해 이 AC의 조건(아직 구현되지 않은 화면)에서 빠졌다.
    for (const l of ADMIN_ITEMS.filter((x) => x !== 'Earn' && x !== 'Borrow')) {
      await page.locator('#nav a', { hasText: l }).click();
      assert.equal(await h1(page), l);
    }
    assert.deepEqual(errors, []);
  });
});

test('AC42: 화면을 옮기면 맨 위에서 시작한다', async () => {
  await withApp({ height: 500 }, async ({ page }) => {
    await page.evaluate(() => {
      document.getElementById('view')!.style.minHeight = '3000px';
      window.scrollTo(0, 1200);
    });
    assert.ok((await page.evaluate(() => window.scrollY)) > 0);
    await page.locator('#nav a', { hasText: 'Earn' }).click();
    assert.equal(await page.evaluate(() => window.scrollY), 0);
  });
});

test('AC63: 탭을 바꾸면 주소의 탭이 바뀌고 이력과 스크롤은 그대로다', async () => {
  await withApp({ hash: '/markets', height: 500 }, async ({ page }) => {
    await page.evaluate(() => {
      document.getElementById('view')!.style.minHeight = '3000px';
    });
    const tabs = await texts(page, '#view [data-tab]');
    const second = tabs[1];
    assert.ok(second);
    await page.locator(`#view [data-tab="${second}"]`).scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollTo(0, 40));
    const y = await page.evaluate(() => window.scrollY);
    const len = await histLen(page);
    await page.locator(`#view [data-tab="${second}"]`).click();
    assert.equal(await hash(page), `#/markets?tab=${encodeURIComponent(second)}`);
    assert.equal(await histLen(page), len);
    assert.equal(await page.evaluate(() => window.scrollY), y);
  });
});

test('AC50 AC64: 같은 메뉴를 다시 누르면 화면 상태와 이력이 그대로다', async () => {
  await withApp({}, async ({ page }) => {
    await page.locator('#nav a', { hasText: 'Earn' }).click();
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      m.audit('Act', 'T');
    }, M);
    const len = await histLen(page);
    const before = await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      return [m.state.data.audit.length, m.state.data.requests.length, m.state.role];
    }, M);
    await page.locator('#nav a', { hasText: 'Earn' }).click();
    assert.equal(await histLen(page), len);
    assert.equal(await hash(page), '#/earn');
    assert.equal(await h1(page), 'Earn — Vaults');
    const after = await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      return [m.state.data.audit.length, m.state.data.requests.length, m.state.role];
    }, M);
    assert.deepEqual(after, before);
  });
});

test('AC48: 모르는 화면 키는 역할의 기본 화면, 콘솔 오류 없음', async () => {
  await withApp({ hash: '/nope' }, async ({ page, errors }) => {
    assert.equal(await h1(page), 'Dashboard');
    assert.equal(await page.locator('#role').inputValue(), 'ops');
    await setRole(page, 'lp');
    await setHash(page, '#/nope');
    assert.equal(await h1(page), 'Home');
    assert.equal(await page.locator('#role').inputValue(), 'lp');
    assert.deepEqual(errors, []);
  });
});

test('AC49 EX17: 위치 표시의 ID는 글자 그대로', async () => {
  await withApp({ hash: '/vault/<b>x</b>' }, async ({ page }) => {
    assert.equal(await crumb(page), 'Home / Earn / Vaults / <b>x</b>');
    assert.equal(await page.locator('#crumb b').count(), 0);
  });
});

test('AC53 AC93 AC95 AC103 AC104 EX21 EX36 EX37 EX39: 없는 ID의 상세 주소', async () => {
  const cases: Array<[string, string, string, string, string]> = [
    ['/vault/VLT-999', 'Vault VLT-999 not found', '← Vaults', 'Home / Earn / Vaults / VLT-999', '#/earn'],
    ['/review/REQ-L-9999', 'Request REQ-L-9999 not found', '← Approvals', 'Home / Approvals / Request', '#/approvals'],
    ['/position/POS-9999', 'Position POS-9999 not found', '← Positions', 'Home / Borrow / Positions / POS-9999', '#/borrow'],
    ['/market/MKT-9999', 'Market MKT-9999 not found', '← Markets', 'Home / Markets / MKT-9999', '#/markets'],
  ];
  for (const [h, msg, btn, c, back] of cases) {
    await withApp({ hash: h }, async ({ page, errors }) => {
      assert.equal(await page.locator('#view .notfound p').innerText(), msg);
      assert.equal(await page.locator('#view .notfound button').innerText(), btn);
      assert.equal(await crumb(page), c);
      await page.locator('#view .notfound button').click();
      assert.equal(await hash(page), back);
      assert.ok(!(await page.locator('#view').innerText()).includes('not found'));
      assert.deepEqual(errors, []);
    });
  }
});

test('AC94 AC104 EX38: not found 안내와 market 위치 표시의 HTML 특수 문자', async () => {
  await withApp({ hash: '/vault/<b>x</b>' }, async ({ page }) => {
    assert.equal(await page.locator('#view .notfound p').innerText(), 'Vault <b>x</b> not found');
    assert.equal(await page.locator('#view b').count(), 0);
  });
  await withApp({ hash: '/market/<i>m</i>' }, async ({ page }) => {
    assert.equal(await crumb(page), 'Home / Markets / <i>m</i>');
    assert.equal(await page.locator('#crumb i, #view i').count(), 0);
  });
});

test('AC91 EX31: 없는 탭 값(대소문자만 다름)은 첫 탭, 주소를 고치고 이력은 그대로', async () => {
  let base = 0;
  await withApp({ hash: '/borrow' }, async ({ page }) => {
    base = await histLen(page);
  });
  await withApp({ hash: '/borrow?tab=maturity' }, async ({ page }) => {
    const tabs = await texts(page, '#view [data-tab]');
    const first = tabs[0] ?? '';
    assert.equal(await page.locator('#view [aria-selected="true"]').innerText(), first);
    assert.equal(await hash(page), `#/borrow?tab=${encodeURIComponent(first)}`);
    assert.equal(await histLen(page), base);
  });
});

test('AC92: 탭 없는 화면의 탭 값은 주소에서 지운다', async () => {
  let base = 0;
  await withApp({ hash: '/earn' }, async ({ page }) => {
    base = await histLen(page);
  });
  await withApp({ hash: '/earn?tab=X' }, async ({ page }) => {
    assert.equal(await h1(page), 'Earn — Vaults');
    assert.equal(await hash(page), '#/earn');
    assert.equal(await histLen(page), base);
  });
});

test('AC100 AC101 AC102 EX32~EX35: 공백이 든 탭 이름', async () => {
  await withApp({}, async ({ page }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      m.registerView('settings', { tabs: ['Alpha', 'Beta Gamma'], render: (c) => m.pageHead({ title: 'S' }) + m.tabs(['Alpha', 'Beta Gamma'], c.tab ?? 'Alpha') });
    }, M);
    await setHash(page, '#/settings?tab=Beta%20Gamma');
    assert.equal(await page.locator('#view [aria-selected="true"]').innerText(), 'Beta Gamma');
    await setHash(page, '#/settings?tab=Beta+Gamma');
    assert.equal(await page.locator('#view [aria-selected="true"]').innerText(), 'Beta Gamma');
    await setHash(page, '#/settings?tab=%20Beta%20Gamma');
    const len = await histLen(page);
    assert.equal(await page.locator('#view [aria-selected="true"]').innerText(), 'Alpha');
    assert.equal(await hash(page), '#/settings?tab=Alpha');
    assert.equal(await histLen(page), len);
    await page.locator('#view [data-tab="Beta Gamma"]').click();
    assert.equal(await hash(page), '#/settings?tab=Beta%20Gamma');
  });
});

// ---- 공통 부품 ----

test('AC24: 뒤로 가기 버튼을 누르면 준 동작이 실행된다', async () => {
  await withApp({}, async ({ page }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      m.registerAction('goEarn', () => m.navigate('earn'));
      m.registerView('settings', { render: () => m.pageHead({ title: 'T', badges: [{ text: 'B', tone: 'info' }], sub: 'S', actions: '<button type="button" id="act">Act</button>', back: { label: 'Vaults', action: 'goEarn' } }) });
      m.navigate('settings');
    }, M);
    assert.equal(await page.locator('#view .back').innerText(), '← Vaults');
    assert.ok(await page.locator('#view .badge.info').isVisible());
    assert.ok(await page.locator('#act').isVisible());
    await page.locator('#view .back').click();
    assert.equal(await hash(page), '#/earn');
  });
});

test('AC30: 다섯 색조는 서로 다른 색이다', async () => {
  await withApp({}, async ({ page }) => {
    const colors = await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const v = document.getElementById('view')!;
      v.innerHTML = (['ok', 'neu', 'warn', 'bad', 'info'] as const).map((t) => m.badge(t, t)).join('');
      return Array.from(v.querySelectorAll('.badge')).map((b) => getComputedStyle(b).color + getComputedStyle(b).backgroundColor);
    }, M);
    assert.equal(new Set(colors).size, 5);
  });
});

test('AC44: 선택 상자 처리(필터 밖은 화면 다시 그림, 안은 결과 영역만)', async () => {
  await withApp({}, async ({ page }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const w = window as unknown as { log: string[] };
      w.log = [];
      m.registerAction('outer', (v) => {
        w.log.push(`outer:${v}`);
      });
      m.registerAction('inner', (v) => {
        w.log.push(`inner:${v}`);
      });
      m.registerView('settings', {
        render: (c) =>
          m.pageHead({ title: 'S' }) +
          m.select('s-out', ['A', 'B'], 'A', 'outer') +
          m.select('s-plain', ['A', 'B'], 'A') +
          m.filters([{ kind: 'select', id: 's-in', label: 'In', value: 'A', options: ['A', 'B'], on: 'inner' }]) +
          m.results(`<p id="res">${String(c.ui['n'] ?? 0)}</p>`),
        results: () => `<p id="res">again</p>`,
      });
      m.navigate('settings');
    }, M);
    await page.evaluate(() => document.getElementById('view')!.setAttribute('data-mark', '1'));
    await page.evaluate(() => (document.getElementById('s-out') as HTMLElement & { mark?: number }).dataset['old'] = '1');
    await page.selectOption('#s-out', 'B');
    assert.deepEqual(await page.evaluate(() => (window as unknown as { log: string[] }).log), ['outer:B']);
    assert.equal(await page.locator('#s-out').inputValue(), 'B');
    assert.equal(await page.evaluate(() => document.getElementById('s-out')?.dataset['old'] ?? null), null);
    await page.evaluate(() => (document.getElementById('s-plain') as HTMLElement).dataset['old'] = '1');
    await page.selectOption('#s-plain', 'B');
    assert.equal(await page.evaluate(() => document.getElementById('s-plain')?.dataset['old'] ?? null), null);
    await page.evaluate(() => (document.getElementById('s-in') as HTMLElement).dataset['old'] = '1');
    await page.locator('#s-in').focus();
    await page.selectOption('#s-in', 'B');
    assert.deepEqual(await page.evaluate(() => (window as unknown as { log: string[] }).log), ['outer:B', 'inner:B']);
    assert.equal(await page.evaluate(() => document.getElementById('s-in')?.dataset['old'] ?? null), '1');
    assert.equal(await page.locator('#s-in').inputValue(), 'B');
    assert.equal(await activeId(page), 's-in');
    assert.equal(await page.locator('#res').innerText(), 'again');
  });
});

async function mountTextFilter(page: Page): Promise<void> {
  await page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    const w = window as unknown as { calls: string[]; q: string };
    w.calls = [];
    w.q = '';
    m.registerAction('q', (v) => {
      w.calls.push(v);
      w.q = v;
    });
    m.registerView('settings', {
      render: () => m.pageHead({ title: 'S' }) + m.filters([{ kind: 'text', id: 'fq', label: 'Search', value: '', on: 'q' }]) + m.results('<p id="res"></p>'),
      results: () => `<p id="res">${['VLT-001', 'VLT-002'].filter((x) => m.matchText(w.q, x)).join(',')}</p>`,
    });
    m.navigate('settings');
  }, M);
}

test('AC45: 텍스트 필터에 글자를 넣으면 결과 영역만 다시 그리고 입력 칸, 포커스, 커서가 남는다', async () => {
  await withApp({}, async ({ page }) => {
    await mountTextFilter(page);
    await page.locator('#fq').click();
    await page.keyboard.type('abc');
    await page.evaluate(() => (document.getElementById('fq') as HTMLElement).dataset['old'] = '1');
    await page.keyboard.type('d');
    const calls = await page.evaluate(() => (window as unknown as { calls: string[] }).calls);
    assert.equal(calls[calls.length - 1], 'abcd');
    assert.equal(await page.evaluate(() => document.getElementById('fq')?.dataset['old'] ?? null), '1');
    assert.equal(await activeId(page), 'fq');
    assert.equal(await page.evaluate(() => (document.getElementById('fq') as HTMLInputElement).selectionStart), 4);
    await page.keyboard.type('e');
    assert.equal(await page.locator('#fq').inputValue(), 'abcde');
    await page.locator('#fq').fill('vlt-001');
    assert.equal(await page.locator('#res').innerText(), 'VLT-001');
  });
});

test('AC75: IME 조합 중에는 처리를 부르지 않고 compositionend 뒤 한 번 부른다', async () => {
  await withApp({}, async ({ page }) => {
    await mountTextFilter(page);
    await page.locator('#fq').focus();
    const cdp = await page.context().newCDPSession(page);
    await page.evaluate(() => (document.getElementById('fq') as HTMLElement).dataset['old'] = '1');
    await cdp.send('Input.imeSetComposition', { text: 'ㅎ', selectionStart: 1, selectionEnd: 1 });
    await cdp.send('Input.imeSetComposition', { text: '하', selectionStart: 1, selectionEnd: 1 });
    await cdp.send('Input.imeSetComposition', { text: '한', selectionStart: 1, selectionEnd: 1 });
    assert.deepEqual(await page.evaluate(() => (window as unknown as { calls: string[] }).calls), []);
    await cdp.send('Input.insertText', { text: '한' });
    await page.waitForTimeout(50);
    assert.deepEqual(await page.evaluate(() => (window as unknown as { calls: string[] }).calls), ['한']);
    assert.equal(await page.evaluate(() => document.getElementById('fq')?.dataset['old'] ?? null), '1');
  });
});

test('AC74: 메뉴를 옮겼다 돌아오면 화면 조작 상태가 초기값이다', async () => {
  await withApp({}, async ({ page }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      m.registerAction('sel', (_v, el) => {
        (window as unknown as { ui: Record<string, unknown> }).ui['picked'] = el.dataset['value'];
      });
      m.registerView('settings', {
        tabs: ['One', 'Two'],
        render: (c) => {
          (window as unknown as { ui: Record<string, unknown> }).ui = c.ui;
          return m.pageHead({ title: 'S' }) + m.tabs(['One', 'Two'], c.tab ?? 'One') + `<p id="picked">${String(c.ui['picked'] ?? 'none')}</p>` + m.button('Row 1', { action: 'sel', id: 'row1' }).replace('<button', '<button data-value="r1"');
        },
      });
      m.navigate('settings');
    }, M);
    await page.locator('#row1').click();
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      m.refresh();
    }, M);
    assert.equal(await page.locator('#picked').innerText(), 'r1');
    await page.locator('#view [data-tab="Two"]').click();
    assert.equal(await page.locator('#picked').innerText(), 'r1');
    await page.locator('#nav a', { hasText: 'Earn' }).click();
    await page.goBack();
    await page.waitForTimeout(50);
    assert.equal(await hash(page), '#/settings?tab=Two');
    assert.equal(await page.locator('#view [aria-selected="true"]').innerText(), 'Two');
    assert.equal(await page.locator('#picked').innerText(), 'none');
    await page.locator('#row1').click();
    await page.locator('#nav a', { hasText: 'Lending Settings' }).click();
    assert.equal(await page.locator('#picked').innerText(), 'none');
  });
});

test('AC80: 비활성 컨트롤은 disabled이고 이유 글자가 보이며 Tab 포커스가 가지 않는다', async () => {
  await withApp({}, async ({ page }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      m.registerView('settings', { render: () => m.pageHead({ title: 'S' }) + m.button('Before', { id: 'b0' }) + m.button('Approve', { id: 'bd', disabled: true, reason: 'Pending' }) + m.button('After', { id: 'b2' }) });
      m.navigate('settings');
    }, M);
    assert.ok(await page.locator('#bd').isDisabled());
    assert.equal(await page.locator('#view .why').innerText(), 'Pending');
    await page.locator('#b0').focus();
    await page.keyboard.press('Tab');
    assert.equal(await activeId(page), 'b2');
  });
});

test('AC27 AC85 AC87: 폭 400px에서 넓은 표, 많은 탭, 긴 제목', async () => {
  await withApp({ width: 400 }, async ({ page }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const cols = Array.from({ length: 14 }, (_, i) => `Column ${i}`);
      const tabList = Array.from({ length: 14 }, (_, i) => `Tab number ${i}`);
      m.registerView('settings', {
        tabs: tabList,
        render: (c) =>
          m.pageHead({ title: 'A very long page title that does not fit in one line at all' }) +
          m.tabs(tabList, c.tab ?? 'Tab number 0') +
          m.table(cols, [`<tr>${cols.map((x) => `<td>${x} value value</td>`).join('')}</tr>`]),
      });
      m.navigate('settings');
    }, M);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert.ok(over <= 0, `가로 넘침 ${over}`);
    const tw = await page.evaluate(() => {
      const e = document.querySelector('.table-wrap')!;
      return [e.scrollWidth > e.clientWidth, getComputedStyle(e).overflowX];
    });
    assert.deepEqual(tw, [true, 'auto']);
    const tb = await page.evaluate(() => {
      const e = document.querySelector('.tabs')!;
      return [e.scrollWidth > e.clientWidth, getComputedStyle(e).overflowX];
    });
    assert.deepEqual(tb, [true, 'auto']);
    const h = await page.evaluate(() => {
      const e = document.querySelector('#view h1') as HTMLElement;
      return [e.scrollWidth > e.clientWidth, getComputedStyle(e).textOverflow, e.title];
    });
    assert.deepEqual(h, [true, 'ellipsis', 'A very long page title that does not fit in one line at all']);
  });
  await withApp({ width: 400, hash: `/vault/${'LONG-ID-'.repeat(12)}` }, async ({ page }) => {
    const c = await page.evaluate(() => {
      const e = document.getElementById('crumb')!;
      return [e.scrollWidth > e.clientWidth, getComputedStyle(e).textOverflow, e.title, getComputedStyle(e).whiteSpace];
    });
    assert.deepEqual(c, [true, 'ellipsis', `Home / Earn / Vaults / ${'LONG-ID-'.repeat(12)}`, 'nowrap']);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert.ok(over <= 0);
    await setRole(page, 'lp');
    for (const sel of ['#signed .line.mono', '#brand small']) {
      const s = await page.evaluate((x) => {
        const e = document.querySelector(x) as HTMLElement;
        return [getComputedStyle(e).textOverflow, getComputedStyle(e).whiteSpace, e.title.length > 0];
      }, sel);
      assert.deepEqual(s, ['ellipsis', 'nowrap', true], sel);
    }
  });
});

// ---- 모달 ----

test('AC31 AC72: ✕, Esc로 닫고 연 버튼으로 포커스가 돌아온다. 바깥과 안쪽 누르기는 닫지 않는다', async () => {
  await withApp({}, async ({ page }) => {
    await mountModalView(page);
    await page.locator('#open-input').click();
    assert.equal(await page.locator('.modal').count(), 1);
    await page.mouse.click(5, 5);
    assert.equal(await page.locator('.modal').count(), 1);
    await page.locator('.modal .mb').click({ position: { x: 2, y: 2 } });
    assert.equal(await page.locator('.modal').count(), 1);
    await page.locator('.modal [data-modal="close"]').click();
    assert.equal(await page.locator('.modal').count(), 0);
    assert.equal(await activeId(page), 'open-input');
    await page.locator('#open-input').click();
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.modal').count(), 0);
    assert.equal(await activeId(page), 'open-input');
  });
});

test('AC72 R16 재작업 1회차 결함 1: 모달이 열린 사이 화면을 다시 그려도 닫으면 연 버튼(id 없는 버튼 포함)으로 포커스가 돌아온다', async () => {
  await withApp({}, async ({ page }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      m.registerAction('openRefresh', () => m.reasonModal('Exposed OFF', 'Hidden right away', () => m.refresh()));
      m.registerView('settings', {
        render: () =>
          m.pageHead({ title: 'S' }) +
          m.button('Open by id', { action: 'openRefresh', id: 'open-by-id' }) +
          '<button type="button" class="btn" data-action="openRefresh" data-value="row-7">Open no id</button>',
      });
      m.navigate('settings');
    }, M);
    const noId = page.locator('#view [data-action="openRefresh"][data-value="row-7"]');
    const isNoId = (): Promise<boolean> =>
      page.evaluate(() => {
        const a = document.activeElement;
        return a instanceof HTMLElement && a.dataset['value'] === 'row-7' && a.id === '';
      });
    // onApply 안에서 refresh()로 본문을 다시 그린다.
    await page.locator('#open-by-id').click();
    await page.locator('[data-modal="apply"]').click();
    assert.equal(await page.locator('.modal').count(), 0);
    assert.equal(await activeId(page), 'open-by-id');
    // id 없는 버튼: 사유 코드를 바꿔 본문을 다시 그린 뒤 ✕, Esc, Cancel, Apply now로 닫는다.
    for (const how of ['X', 'Escape', 'Cancel', 'Apply now']) {
      await noId.click();
      await page.keyboard.press('ArrowDown');
      if (how === 'X') await page.locator('[data-modal="close"]').click();
      else if (how === 'Escape') await page.keyboard.press('Escape');
      else if (how === 'Cancel') await page.locator('[data-modal="cancel"]').click();
      else await page.locator('[data-modal="apply"]').click();
      assert.equal(await page.locator('.modal').count(), 0, how);
      assert.equal(await isNoId(), true, how);
    }
  });
});

test('AC72 R16 재작업 2회차 결함 2: id와 data-value가 없는 같은 동작 버튼이 여럿이어도 다시 그린 뒤 닫으면 실제로 연 버튼으로 포커스가 돌아온다', async () => {
  await withApp({}, async ({ page }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      m.registerAction('openSame', () => m.reasonModal('Exposed OFF', 'Hidden right away', () => m.refresh()));
      m.registerView('settings', {
        render: () =>
          m.pageHead({ title: 'S' }) +
          '<button type="button" class="btn" data-pos="1" data-action="openSame">Same</button>' +
          '<button type="button" class="btn" data-pos="2" data-action="openSame">Same</button>' +
          '<button type="button" class="btn" data-pos="3" data-action="openSame">Same</button>',
      });
      m.navigate('settings');
    }, M);
    const pos = (): Promise<string> =>
      page.evaluate(() => {
        const a = document.activeElement;
        return a instanceof HTMLElement ? (a.dataset['pos'] ?? '') : '';
      });
    for (const p of ['1', '2', '3']) {
      for (const how of ['X', 'Escape', 'Cancel', 'Apply now']) {
        await page.locator(`#view [data-pos="${p}"]`).click();
        await page.keyboard.press('ArrowDown');
        if (how === 'X') await page.locator('[data-modal="close"]').click();
        else if (how === 'Escape') await page.keyboard.press('Escape');
        else if (how === 'Cancel') await page.locator('[data-modal="cancel"]').click();
        else await page.locator('[data-modal="apply"]').click();
        assert.equal(await page.locator('.modal').count(), 0, `${p} ${how}`);
        assert.equal(await pos(), p, `${p} ${how}`);
      }
    }
  });
});

test('AC31 AC60: 화면 이동, 뒤로 가기, 주소 수정, 역할 변경으로 모달이 닫힌다', async () => {
  await withApp({}, async ({ page }) => {
    await mountModalView(page);
    await page.locator('#open-input').click();
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      m.navigate('earn');
    }, M);
    assert.equal(await page.locator('.modal').count(), 0);
    await page.goBack();
    await page.waitForTimeout(50);
    await page.locator('#open-input').click();
    await page.goBack();
    await page.waitForTimeout(50);
    assert.equal(await page.locator('.modal').count(), 0);
    await page.goForward();
    await page.waitForTimeout(50);
    await page.locator('#open-input').click();
    await setHash(page, '#/markets');
    assert.equal(await page.locator('.modal').count(), 0);
    await mountModalView(page);
    await page.locator('#open-input').click();
    await page.evaluate(() => {
      const s = document.getElementById('role') as HTMLSelectElement;
      s.value = 'appr';
      s.dispatchEvent(new Event('change', { bubbles: true }));
    });
    assert.equal(await page.locator('.modal').count(), 0);
  });
});

test('AC32: 다른 모달을 열면 새 모달 하나만 보인다', async () => {
  await withApp({}, async ({ page }) => {
    await mountModalView(page);
    await page.locator('#open-input').click();
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      m.openModal('Second', '<p>two</p>');
    }, M);
    assert.equal(await page.locator('.modal').count(), 1);
    assert.equal(await page.locator('.modal h2').innerText(), 'Second');
  });
});

test('AC70: 입력 칸이 있으면 첫 입력 칸, 없으면 첫 버튼에 포커스', async () => {
  await withApp({}, async ({ page }) => {
    await mountModalView(page);
    await page.locator('#open-input').click();
    assert.equal(await activeId(page), 'mi1');
    await page.keyboard.press('Escape');
    await page.locator('#open-buttons').click();
    const first = await page.evaluate(() => document.querySelector('.modal button') === document.activeElement);
    assert.ok(first);
  });
});

test('AC71: Tab과 Shift+Tab 포커스가 모달 밖으로 나가지 않는다', async () => {
  await withApp({}, async ({ page }) => {
    await mountModalView(page);
    await page.locator('#open-input').click();
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('Tab');
      assert.ok(await page.evaluate(() => !!document.activeElement?.closest('.modal')));
    }
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('Shift+Tab');
      assert.ok(await page.evaluate(() => !!document.activeElement?.closest('.modal')));
    }
  });
});

test('AC86: 긴 모달과 많은 기록의 패널은 화면 높이 안에서 세로로 스크롤한다', async () => {
  await withApp({ height: 500 }, async ({ page }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      for (let i = 0; i < 80; i++) m.audit(`A${i}`, 'T');
    }, M);
    await page.locator('#audit-btn').click();
    const p = await page.evaluate(() => {
      const panel = document.getElementById('audit-panel')!;
      const list = document.getElementById('audit-list')!;
      list.scrollTop = list.scrollHeight;
      const last = list.querySelector('li:last-child')!.getBoundingClientRect();
      return [panel.getBoundingClientRect().height <= window.innerHeight, list.scrollHeight > list.clientHeight, last.bottom <= window.innerHeight + 1];
    });
    assert.deepEqual(p, [true, true, true]);
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      m.openModal('Long', Array.from({ length: 60 }, (_, i) => `<p id="p${i}">Line ${i}</p>`).join(''));
    }, M);
    const md = await page.evaluate(() => {
      const e = document.querySelector('.modal') as HTMLElement;
      e.scrollTop = e.scrollHeight;
      const last = document.getElementById('p59')!.getBoundingClientRect();
      return [e.getBoundingClientRect().height <= window.innerHeight, e.scrollHeight > e.clientHeight, last.bottom <= window.innerHeight];
    });
    assert.deepEqual(md, [true, true, true]);
  });
});

// ---- 사유 입력 모달 ----

test('AC34 AC47: 사유 입력 모달의 컨트롤', async () => {
  await withApp({}, async ({ page }) => {
    await mountModalView(page);
    await page.locator('#open-reason').click();
    assert.deepEqual(await texts(page, '#rcode option'), ['Protocol incident', 'Oracle issue', 'Curator issue', 'Cap exhausted', 'Regulatory request', 'Other']);
    assert.equal(await page.locator('#rcode').inputValue(), 'Protocol incident');
    assert.equal(await page.locator('#rmemo').getAttribute('placeholder'), 'Shown in the audit log');
    assert.equal(await activeId(page), 'rcode');
  });
});

test('AC35 EX14 EX23: Apply now는 사유 문자열을 넘기고, Cancel은 넘기지 않는다', async () => {
  await withApp({}, async ({ page }) => {
    await mountModalView(page);
    await page.locator('#open-reason').click();
    await page.selectOption('#rcode', 'Oracle issue');
    await page.locator('#rmemo').fill('  feed stale  ');
    await page.locator('[data-modal="apply"]').click();
    assert.deepEqual(await page.evaluate(() => (window as unknown as { calls: string[] }).calls), ['Oracle issue · feed stale']);
    assert.equal(await page.locator('.modal').count(), 0);
    await page.locator('#open-reason').click();
    await page.locator('[data-modal="cancel"]').click();
    assert.equal(await page.locator('.modal').count(), 0);
    assert.equal(await activeId(page), 'open-reason');
    assert.deepEqual(await page.evaluate(() => (window as unknown as { calls: string[] }).calls), ['Oracle issue · feed stale']);
  });
});

test('AC61: Apply now를 빠르게 두 번 눌러도 한 번만 부르고 스스로 닫힌다', async () => {
  await withApp({}, async ({ page }) => {
    await mountModalView(page);
    await page.locator('#open-reason').click();
    await page.evaluate(() => {
      const b = document.querySelector<HTMLButtonElement>('[data-modal="apply"]')!;
      b.click();
      b.click();
    });
    assert.deepEqual(await page.evaluate(() => (window as unknown as { calls: string[] }).calls), ['Protocol incident']);
    assert.deepEqual(await page.evaluate(() => (window as unknown as { disabledAtCall: boolean[] }).disabledAtCall), [true]);
    assert.equal(await page.locator('.modal').count(), 0);
  });
});

test('AC69 AC73: Esc는 Cancel과 같고, Memo에서 Enter는 아무 동작도 하지 않는다', async () => {
  await withApp({}, async ({ page }) => {
    await mountModalView(page);
    await page.locator('#open-reason').click();
    await page.locator('#rmemo').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('.modal').count(), 1);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.imeSetComposition', { text: '메', selectionStart: 1, selectionEnd: 1 });
    await page.keyboard.press('Enter');
    await cdp.send('Input.insertText', { text: '메' });
    assert.equal(await page.locator('.modal').count(), 1);
    assert.equal(await page.evaluate(() => (window as unknown as { calls?: string[] }).calls ?? null), null);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.modal').count(), 0);
    assert.equal(await page.evaluate(() => (window as unknown as { calls?: string[] }).calls ?? null), null);
    assert.equal(await activeId(page), 'open-reason');
  });
});

// ---- 토스트 ----

test('AC33 AC77: 토스트는 3200ms 뒤 사라지고, 새 토스트는 문구를 바꾸고 다시 센다', async () => {
  await withApp({}, async ({ page }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      m.toast('<b>x</b>');
    }, M);
    assert.equal(await page.locator('#toast').innerText(), '<b>x</b>');
    await page.waitForTimeout(2000);
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      m.toast('Second');
    }, M);
    assert.equal(await page.locator('.toast').count(), 1);
    assert.equal(await page.locator('#toast').innerText(), 'Second');
    await page.waitForTimeout(2000);
    assert.equal(await page.locator('#toast').count(), 1);
    await page.waitForTimeout(1500);
    assert.equal(await page.locator('#toast').count(), 0);
  });
});

test('AC79: 빈 토스트 문구는 예외', async () => {
  await withApp({}, async ({ page }) => {
    const threw = await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      try {
        m.toast('');
        return false;
      } catch {
        return true;
      }
    }, M);
    assert.ok(threw);
  });
});

test('AC84: 화면을 옮겨도 토스트는 남은 시간 동안 보인다', async () => {
  await withApp({}, async ({ page }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      m.toast('Saved');
    }, M);
    await page.locator('#nav a', { hasText: 'Earn' }).click();
    assert.ok(await page.locator('#toast').isVisible());
    await page.waitForTimeout(3600);
    assert.equal(await page.locator('#toast').count(), 0);
  });
});

test('AC82: 모달과 패널 위에 토스트가 보이고 role=status다', async () => {
  await withApp({}, async ({ page }) => {
    await page.locator('#audit-btn').click();
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      m.openModal('M', '<p>x</p>');
      m.toast('Hello');
    }, M);
    assert.equal(await page.locator('#toast').getAttribute('role'), 'status');
    const top = await page.evaluate(() => {
      const r = document.getElementById('toast')!.getBoundingClientRect();
      const t = document.getElementById('toast')!;
      t.style.pointerEvents = 'auto';
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      t.style.pointerEvents = '';
      return hit === t || t.contains(hit);
    });
    assert.ok(top);
  });
});

test('AC83: 폭 400px에서 토스트는 아래 가운데에 고정되고 누르기를 아래로 보낸다', async () => {
  await withApp({ width: 400 }, async ({ page }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const w = window as unknown as { hit: number };
      w.hit = 0;
      m.registerAction('hit', () => {
        w.hit += 1;
      });
      m.toast('Something happened');
      const b = document.createElement('button');
      b.id = 'under';
      b.dataset['action'] = 'hit';
      b.textContent = 'Under';
      b.style.cssText = 'position:fixed;left:0;right:0;bottom:20px;height:40px;';
      document.getElementById('view')!.appendChild(b);
    }, M);
    const pos = await page.evaluate(() => {
      const r = document.getElementById('toast')!.getBoundingClientRect();
      return [getComputedStyle(document.getElementById('toast')!).position, Math.round(r.left + r.width / 2), window.innerHeight - r.bottom < 60];
    });
    assert.deepEqual(pos, ['fixed', 200, true]);
    const box = await page.locator('#toast').boundingBox();
    assert.ok(box);
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    assert.equal(await page.evaluate(() => (window as unknown as { hit: number }).hit), 1);
  });
});

// ---- 감사 기록, Audit log 패널 ----

test('AC36 AC37 AC40: 감사 기록 함수와 패널, 메뉴 이동 뒤에도 남음', async () => {
  await withApp({}, async ({ page }) => {
    await setRole(page, 'co');
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      m.audit('Gate OFF', 'EG-01');
      m.audit('Exposed OFF', 'VLT-001', 'Other · memo');
    }, M);
    await page.locator('#nav a', { hasText: 'Earn' }).click();
    await page.locator('#nav a', { hasText: 'Dashboard' }).click();
    await page.locator('#audit-btn').click();
    const items = await texts(page, '#audit-list li');
    assert.equal(items.length, 2);
    assert.match(items[0] ?? '', /^Exposed OFF · VLT-001\n\d\d-\d\d \d\d:\d\d · Dana Park \(Compliance Officer\) · Other · memo$/);
    assert.match(items[1] ?? '', /^Gate OFF · EG-01\n\d\d-\d\d \d\d:\d\d · Dana Park \(Compliance Officer\)$/);
    assert.equal(await page.locator('#audit-list li b').first().innerText(), 'Exposed OFF');
    await page.locator('[data-audit="close"]').click();
    assert.equal(await page.locator('#audit-panel').count(), 0);
  });
});

test('AC39 AC55 AC96: 기록이 없으면 No actions yet, 열면 포커스가 패널 제목', async () => {
  await withApp({}, async ({ page }) => {
    await page.locator('#audit-btn').click();
    assert.equal(await page.locator('#audit-panel .empty').innerText(), 'No actions yet');
    assert.equal(await activeId(page), 'audit-title');
  });
});

test('AC65 AC68: 패널은 메뉴 이동과 Admin 역할끼리 변경에 열린 채, 버튼을 다시 누르면 닫힌다', async () => {
  await withApp({}, async ({ page }) => {
    await page.locator('#audit-btn').click();
    await page.locator('#nav a', { hasText: 'Borrow' }).click();
    assert.ok(await page.locator('#audit-panel').isVisible());
    await setRole(page, 'appr');
    assert.ok(await page.locator('#audit-panel').isVisible());
    await page.locator('#audit-btn').click();
    assert.equal(await page.locator('#audit-panel').count(), 0);
  });
});

test('AC66: lp에서는 버튼과 패널이 DOM에 없고 Admin 역할로 돌아오면 열린 채 보인다', async () => {
  await withApp({}, async ({ page }) => {
    await page.locator('#audit-btn').click();
    await setRole(page, 'lp');
    assert.equal(await page.locator('#audit-btn').count(), 0);
    assert.equal(await page.locator('#audit-panel').count(), 0);
    await setRole(page, 'co');
    assert.ok(await page.locator('#audit-panel').isVisible());
  });
});

test('AC38: lp에서는 Tab 키로 Audit log 버튼에 포커스가 가지 않는다', async () => {
  await withApp({}, async ({ page }) => {
    await setRole(page, 'lp');
    await page.locator('#role').focus();
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      const t = await page.evaluate(() => document.activeElement?.textContent ?? '');
      assert.ok(!t.includes('Audit log'));
    }
  });
});

test('AC67 AC99: 패널과 모달이 함께 열리면 모달이 위, 바깥 누르기는 아무것도 닫지 않고, Esc는 모달만 닫는다', async () => {
  await withApp({}, async ({ page }) => {
    await page.locator('#audit-btn').click();
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      m.openModal('M', '<p>x</p>');
    }, M);
    const onTop = await page.evaluate(() => {
      const r = document.getElementById('audit-panel')!.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + 10, r.top + 10);
      return !!hit?.closest('#modal-root');
    });
    assert.ok(onTop);
    await page.mouse.click(5, 790);
    assert.equal(await page.locator('.modal').count(), 1);
    assert.equal(await page.locator('#audit-panel').count(), 1);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.modal').count(), 0);
    assert.ok(await page.locator('#audit-panel').isVisible());
  });
});

test('AC97: Esc나 Audit log 버튼으로 닫으면 포커스가 버튼으로 돌아온다', async () => {
  await withApp({}, async ({ page }) => {
    await page.locator('#audit-btn').click();
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#audit-panel').count(), 0);
    assert.equal(await activeId(page), 'audit-btn');
    await page.locator('#audit-btn').click();
    await page.locator('#audit-btn').click();
    assert.equal(await page.locator('#audit-panel').count(), 0);
    assert.equal(await activeId(page), 'audit-btn');
  });
});

test('AC98: 패널에서 Tab을 여러 번 누르면 포커스가 패널 밖으로 간다', async () => {
  await withApp({}, async ({ page }) => {
    await page.locator('#audit-btn').click();
    let outside = false;
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press('Tab');
      if (await page.evaluate(() => !!document.activeElement?.closest('#nav'))) outside = true;
    }
    assert.ok(outside);
  });
});

test('AC59: 새로 고침하면 역할과 감사 기록이 예시 데이터 초기값이다', async () => {
  await withApp({}, async ({ page }) => {
    await setRole(page, 'co');
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      m.audit('X', 'Y');
    }, M);
    await page.reload();
    await page.waitForSelector('#view h1');
    assert.equal(await page.locator('#role').inputValue(), 'ops');
    const n = await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      return m.state.data.audit.length;
    }, M);
    assert.equal(n, 0);
  });
});
