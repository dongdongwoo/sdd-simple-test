// EARN-004 Earn › Vault Detail E2E 테스트. 탭과 주소, 필터 조작, 머리 버튼, Edit vault 모달, 포커스, 폭을 실제 브라우저로 본다.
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
const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');
const toastText = (page: Page): Promise<string | null> => page.evaluate(() => document.getElementById('toast')?.textContent ?? null);
const selectedTab = (page: Page): Promise<string> => page.locator('#view [role="tab"][aria-selected="true"]').innerText();
const depTitle = (page: Page): Promise<string> => page.locator('#view .results h2').innerText();
const modalOpen = (page: Page): Promise<boolean> => page.evaluate(() => document.querySelector('#modal-root .modal') !== null);
const reqState = (page: Page): Promise<{ n: number; seq: number; first: string }> =>
  page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    return { n: m.state.data.requests.length, seq: m.state.data.seq.req, first: m.state.data.requests[0]?.id ?? '' };
  }, M);

async function mark(page: Page, sel: string): Promise<void> {
  await page.locator(sel).evaluate((e) => {
    (e as HTMLElement).dataset['old'] = '1';
  });
}
const marked = (page: Page, sel: string): Promise<boolean> => page.locator(sel).evaluate((e) => (e as HTMLElement).dataset['old'] === '1');

async function openEdit(page: Page): Promise<void> {
  await page.locator('#vault-edit').click();
  await page.waitForSelector('#modal-root .modal');
}

async function fillEdit(page: Page, name: string, min: string): Promise<void> {
  await page.locator('#en').fill(name);
  await page.locator('#em').fill(min);
}

test('AC1: ← Vaults를 누르면 Earn › Vault List로 이동', async () => {
  await withApp({ hash: '/vault/VLT-001' }, async ({ page, errors }) => {
    await page.locator('#view .back').click();
    assert.equal(await hash(page), '#/earn');
    assert.equal(await page.locator('#view h1').innerText(), 'Earn — Vaults');
    assert.deepEqual(errors, []);
  });
});

test('AC13 AC44: 목록에서 들어오면 Overview, 탭을 누르면 내용과 주소가 바뀌고 history.length는 그대로', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await page.locator('#view tr[data-value="VLT-001"] td').nth(1).click();
    assert.equal(await hash(page), '#/vault/VLT-001');
    assert.equal(await selectedTab(page), 'Overview');
    assert.match(await page.locator('#view').innerText(), /Allocation by market/);
    const len = await histLen(page);
    await page.locator('#view [data-tab="Depositors"]').click();
    assert.equal(await selectedTab(page), 'Depositors');
    assert.equal(await hash(page), '#/vault/VLT-001?tab=Depositors');
    assert.equal(await depTitle(page), 'Depositors · 3');
    await page.locator('#view [data-tab="Overview"]').click();
    assert.equal(await hash(page), '#/vault/VLT-001?tab=Overview');
    assert.equal(await selectedTab(page), 'Overview');
    assert.equal(await histLen(page), len);
    assert.deepEqual(errors, []);
  });
});

test('AC14 AC38 EX20 EX21: History, overview, 모르는 탭 값은 Overview로 바꿔 쓰고 이력은 그대로. 탭 값이 없으면 Overview', async () => {
  await withApp({ hash: '/vault/VLT-001' }, async ({ page, errors }) => {
    assert.equal(await selectedTab(page), 'Overview');
    assert.equal(await hash(page), '#/vault/VLT-001');
    for (const t of ['History', 'overview', 'X']) {
      await page.evaluate((h) => {
        location.hash = h;
      }, `#/vault/VLT-001?tab=${t}`);
      await page.waitForFunction(() => location.hash.endsWith('tab=Overview'));
      const len = await histLen(page);
      assert.equal(await selectedTab(page), 'Overview', t);
      assert.equal(await hash(page), '#/vault/VLT-001?tab=Overview');
      await page.waitForTimeout(50);
      assert.equal(await histLen(page), len);
    }
    assert.deepEqual(errors, []);
  });
  await withApp({ hash: '/vault/VLT-001?tab=History' }, async ({ page }) => {
    assert.equal(await hash(page), '#/vault/VLT-001?tab=Overview');
    assert.equal(await selectedTab(page), 'Overview');
  });
});

test('AC24 EX11: 검색 칸에 한 글자씩 입력하면 표와 건수가 바로 바뀌고 검색 칸 요소와 포커스가 유지된다', async () => {
  await withApp({ hash: '/vault/VLT-001?tab=Depositors' }, async ({ page, errors }) => {
    await mark(page, '#dq');
    await page.locator('#dq').focus();
    await page.keyboard.type('investor');
    assert.equal(await depTitle(page), 'Depositors · 3');
    await page.keyboard.type(' c');
    assert.equal(await depTitle(page), 'Depositors · 1');
    assert.equal(await marked(page, '#dq'), true);
    assert.equal(await activeId(page), 'dq');
    assert.deepEqual(await page.locator('#view .stat .v').allInnerTexts(), ['142', '1']);
    assert.deepEqual(errors, []);
  });
});

test('AC50: IME 조합 중에는 거르지 않고 compositionend 뒤에 거른다', async () => {
  await withApp({ hash: '/vault/VLT-001?tab=Depositors' }, async ({ page }) => {
    await page.evaluate(() => {
      const q = document.getElementById('dq') as HTMLInputElement;
      q.focus();
      q.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
      q.value = 'investor c';
      q.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }));
    });
    assert.equal(await depTitle(page), 'Depositors · 3');
    await page.evaluate(() => {
      document.getElementById('dq')?.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: 'c' }));
    });
    assert.equal(await depTitle(page), 'Depositors · 1');
  });
});

test('AC50 AC22 EX10: Hold를 바꾸면 표와 건수만 다시 그리고 포커스는 dh에 남는다', async () => {
  await withApp({ hash: '/vault/VLT-001?tab=Depositors' }, async ({ page, errors }) => {
    await mark(page, '#dh');
    await page.locator('#dh').focus();
    await page.selectOption('#dh', 'Hold only');
    assert.equal(await depTitle(page), 'Depositors · 1');
    assert.equal(await marked(page, '#dh'), true);
    assert.equal(await activeId(page), 'dh');
    assert.deepEqual(await page.locator('#view tbody td.b').allInnerTexts(), ['INV-0201 · Investor B']);
    assert.deepEqual(errors, []);
  });
});

test('AC53: 검색 칸은 500자를 넘게 입력할 수 없다', async () => {
  await withApp({ hash: '/vault/VLT-001?tab=Depositors' }, async ({ page }) => {
    await page.locator('#dq').focus();
    await page.keyboard.insertText('x'.repeat(600));
    assert.equal((await page.locator('#dq').inputValue()).length, 500);
  });
});

test('AC43: 메뉴를 다시 눌렀다가 돌아오면 필터가 처음 값', async () => {
  await withApp({ hash: '/vault/VLT-001?tab=Depositors' }, async ({ page, errors }) => {
    await page.locator('#dq').fill('investor');
    await page.selectOption('#dh', 'Hold only');
    await page.locator('#nav a[data-key="dashboard"]').click();
    await page.evaluate((h) => {
      location.hash = h;
    }, '#/vault/VLT-001?tab=Depositors');
    await page.waitForSelector('#dq');
    assert.equal(await page.locator('#dq').inputValue(), '');
    assert.equal(await page.locator('#dh').inputValue(), 'All');
    // Earn 메뉴를 누른 뒤 같은 볼트를 연다
    await page.locator('#dq').fill('zzz');
    await page.locator('#nav a[data-key="earn"]').click();
    await page.locator('#view tr[data-value="VLT-001"] td').nth(1).click();
    await page.locator('#view [data-tab="Depositors"]').click();
    assert.equal(await page.locator('#dq').inputValue(), '');
    assert.equal(await depTitle(page), 'Depositors · 3');
    assert.deepEqual(errors, []);
  });
});

test('AC28: 예치자 행을 눌러도 주소와 내용이 바뀌지 않는다', async () => {
  await withApp({ hash: '/vault/VLT-001?tab=Depositors' }, async ({ page }) => {
    const before = [await hash(page), await page.locator('#view').innerText()];
    await page.locator('#view tbody tr').first().click();
    assert.deepEqual([await hash(page), await page.locator('#view').innerText()], before);
  });
});

test('AC35: Overview와 Depositors에서 Export CSV는 토스트만', async () => {
  for (const tab of ['Overview', 'Depositors']) {
    await withApp({ hash: `/vault/VLT-001?tab=${tab}` }, async ({ page, errors }) => {
      const before = [await hash(page), await reqState(page)];
      let downloaded = false;
      page.on('download', () => {
        downloaded = true;
      });
      await page.locator('#vault-csv').click();
      assert.equal(await toastText(page), 'CSV exported');
      assert.deepEqual([await hash(page), await reqState(page)], before);
      await page.waitForTimeout(200);
      assert.equal(downloaded, false);
      assert.deepEqual(errors, []);
    });
  }
});

test('AC52 AC8: Exposed, New deposits 버튼은 활성이고 누르면 EARN-002 모달만 열린다(EARN-002 연결 뒤)', async () => {
  await withApp({ hash: '/vault/VLT-001' }, async ({ page, errors }) => {
    const before = await hash(page);
    for (const id of ['#vault-exposed', '#vault-newdep']) {
      assert.equal(await page.locator(id).isEnabled(), true);
      await page.locator(id).click();
      assert.equal(await modalOpen(page), true);
      await page.keyboard.press('Escape');
      assert.equal(await modalOpen(page), false);
      assert.equal(await toastText(page), null);
      assert.equal(await hash(page), before);
    }
    assert.deepEqual(errors, []);
  });
});

test('AC9: 잠기면 세 버튼이 disabled라 Tab 순서에서 빠지고 Export CSV는 활성', async () => {
  await withApp({ hash: '/vault/VLT-001' }, async ({ page, errors }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const base = m.state.data.requests[0];
      if (!base) throw new Error('예시 요청 없음');
      m.state.data.requests.unshift({ ...base, id: 'REQ-X', target: 'VLT-001', status: 'In Review' });
      m.refresh();
    }, M);
    await page.locator('#vault-csv').focus();
    await page.keyboard.press('Tab');
    const next = await page.evaluate(() => document.activeElement?.closest('#view .page-head') !== null);
    assert.equal(next, false);
    await page.locator('#vault-edit').click({ force: true });
    assert.equal(await modalOpen(page), false);
    assert.equal(await page.locator('#vault-csv').isEnabled(), true);
    assert.deepEqual(await page.locator('#view .page-head .why').allInnerTexts(), ['Pending', 'Pending', 'Pending']);
    assert.match(await page.locator('#view .banner.warn').innerText(), /^Pending REQ-X · /);
    assert.deepEqual(errors, []);
  });
});

test('AC29 AC49: Edit 모달 열기, 포커스 en, 미리 채운 값, Esc는 Cancel과 같고 포커스는 Edit', async () => {
  await withApp({ hash: '/vault/VLT-001' }, async ({ page, errors }) => {
    await page.locator('#vault-edit').focus();
    await page.keyboard.press('Enter');
    await page.waitForSelector('#modal-root .modal');
    assert.equal(await page.locator('#modal-title').innerText(), 'Edit vault');
    assert.equal(await activeId(page), 'en');
    assert.equal(await page.locator('#en').inputValue(), 'Hanwha Earn Vault');
    assert.equal(await page.locator('#em').inputValue(), '10000');
    assert.equal(await page.locator('#em').getAttribute('type'), 'text');
    assert.equal(await page.locator('#em').getAttribute('inputmode'), 'decimal');
    // Enter는 제출하지 않는다
    await page.keyboard.press('Enter');
    assert.equal(await modalOpen(page), true);
    // 모달 바깥을 눌러도 닫히지 않는다
    await page.mouse.click(5, 5);
    assert.equal(await modalOpen(page), true);
    // Tab은 모달 안에 머문다
    for (let i = 0; i < 6; i += 1) {
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(() => document.querySelector('#modal-root .modal')?.contains(document.activeElement) ?? false), true);
    }
    await page.keyboard.press('Escape');
    assert.equal(await modalOpen(page), false);
    assert.equal(await activeId(page), 'vault-edit');
    assert.deepEqual((await reqState(page)).n, 1);
    assert.deepEqual(errors, []);
  });
});

test('AC30 AC51 EX36: Cancel, ✕는 요청 없이 닫고 포커스는 Edit', async () => {
  await withApp({ hash: '/vault/VLT-001' }, async ({ page, errors }) => {
    for (const sel of ['#modal-root [data-modal="cancel"]', '#modal-root [data-modal="close"]']) {
      await openEdit(page);
      await page.locator(sel).click();
      assert.equal(await modalOpen(page), false);
      assert.equal(await activeId(page), 'vault-edit');
    }
    assert.deepEqual(await reqState(page), { n: 1, seq: 13, first: 'REQ-L-0012' });
    assert.deepEqual(errors, []);
  });
});

test('AC31 AC57 EX24 EX31 EX42: 검사에 걸리면 토스트 하나, 모달과 입력값 유지, 포커스는 처음 걸린 칸', async () => {
  await withApp({ hash: '/vault/VLT-001' }, async ({ page, errors }) => {
    await openEdit(page);
    await fillEdit(page, '   ', '0');
    await page.locator('#vault-edit-submit').click();
    assert.equal(await toastText(page), 'Fill the required fields');
    assert.equal(await page.locator('.toast').count(), 1);
    assert.equal(await activeId(page), 'en');
    assert.equal(await modalOpen(page), true);
    for (const m of ['0', '1.1234567', '+5', '0.0', '020000', '2e4']) {
      await fillEdit(page, 'Vault X', m);
      await page.locator('#vault-edit-submit').click();
      assert.equal(await toastText(page), 'Enter a positive amount', m);
      assert.equal(await activeId(page), 'em');
      assert.equal(await modalOpen(page), true);
      assert.equal(await page.locator('#en').inputValue(), 'Vault X');
      assert.equal(await page.locator('#em').inputValue(), m);
    }
    assert.deepEqual(await reqState(page), { n: 1, seq: 13, first: 'REQ-L-0012' });
    assert.deepEqual(errors, []);
  });
});

test('AC48: Display Name은 500자를 넘게 입력할 수 없다', async () => {
  await withApp({ hash: '/vault/VLT-001' }, async ({ page }) => {
    await openEdit(page);
    await page.locator('#en').fill('');
    await page.keyboard.insertText('y'.repeat(600));
    assert.equal((await page.locator('#en').inputValue()).length, 500);
  });
});

test('AC32 AC33 AC51 AC56 EX14 EX15 EX36: 제출하면 요청, 감사 기록, 토스트, 배너와 잠금, 포커스는 H1', async () => {
  await withApp({ hash: '/vault/VLT-001' }, async ({ page, errors }) => {
    await page.locator('#audit-btn').click();
    // 열린 Audit log 패널이 오른쪽 버튼을 가리므로 키보드로 연다.
    await page.locator('#vault-edit').focus();
    await page.keyboard.press('Enter');
    await page.waitForSelector('#modal-root .modal');
    await fillEdit(page, 'Hanwha Earn Vault Prime', '20000');
    await page.locator('#vault-edit-submit').click();
    assert.equal(await modalOpen(page), false);
    assert.equal(await toastText(page), 'REQ-L-0013 created — waiting in Approvals › Lending');
    const req = await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const r = m.state.data.requests[0];
      return { r, seq: m.state.data.seq.req, audit: m.state.data.audit[0] };
    }, M);
    assert.equal(req.r?.id, 'REQ-L-0013');
    assert.equal(req.r?.summary, 'Hanwha Earn Vault · name Hanwha Earn Vault Prime · min 20,000');
    assert.deepEqual(req.r?.payload, { id: 'VLT-001', name: 'Hanwha Earn Vault Prime', min: 20000 });
    assert.equal(req.r?.by, 'ops');
    assert.equal(req.r?.status, 'In Review');
    assert.equal(req.seq, 14);
    assert.equal(req.audit?.action, 'Request created · Vault change');
    assert.equal(req.audit?.target, 'VLT-001');
    assert.equal(req.audit?.reason, 'Hanwha Earn Vault · name Hanwha Earn Vault Prime · min 20,000');
    assert.match(await page.locator('#audit-list').innerText(), /^Request created · Vault change · VLT-001/);
    assert.equal(
      await page.locator('#view .banner.warn').innerText(),
      'Pending REQ-L-0013 · Hanwha Earn Vault · name Hanwha Earn Vault Prime · min 20,000 — edits locked until it is resolved',
    );
    for (const id of ['#vault-edit', '#vault-exposed', '#vault-newdep']) assert.equal(await page.locator(id).isDisabled(), true);
    assert.equal(await page.locator('#vault-csv').isEnabled(), true);
    const focus = await page.evaluate(() => {
      const a = document.activeElement as HTMLElement | null;
      return { tag: a?.tagName, text: a?.textContent, tabindex: a?.getAttribute('tabindex') };
    });
    assert.deepEqual(focus, { tag: 'H1', text: 'Hanwha Earn Vault', tabindex: '-1' });
    assert.deepEqual(errors, []);
  });
});

test('AC41: appr, co 역할도 Edit과 Export CSV를 쓰고 by는 그 역할', async () => {
  for (const role of ['appr', 'co']) {
    await withApp({ hash: '/vault/VLT-001' }, async ({ page, errors }) => {
      await page.selectOption('#role', role);
      await page.locator('#vault-csv').click();
      assert.equal(await toastText(page), 'CSV exported');
      await openEdit(page);
      await fillEdit(page, 'Vault X', '5');
      await page.locator('#vault-edit-submit').click();
      const by = await page.evaluate(async (u) => ((await import(u)) as Mod).state.data.requests[0]?.by, M);
      assert.equal(by, role);
      assert.deepEqual(errors, []);
    });
  }
});

test('AC39: Submit for approval을 빠르게 두 번 눌러도 요청은 한 건', async () => {
  await withApp({ hash: '/vault/VLT-001' }, async ({ page, errors }) => {
    await openEdit(page);
    await fillEdit(page, 'Vault X', '20000');
    await page.locator('#vault-edit-submit').dblclick();
    assert.equal(await modalOpen(page), false);
    assert.deepEqual(await reqState(page), { n: 2, seq: 14, first: 'REQ-L-0013' });
    await page.evaluate(() => {
      const b = document.getElementById('vault-edit-submit');
      b?.click();
    });
    assert.deepEqual(await reqState(page), { n: 2, seq: 14, first: 'REQ-L-0013' });
    assert.deepEqual(errors, []);
  });
});

test('AC42 AC51 EX28 EX33: 모달이 열린 사이 같은 볼트 요청이 생기면 거절하고 포커스는 H1', async () => {
  for (const name of ['Vault X', '']) {
    await withApp({ hash: '/vault/VLT-001' }, async ({ page, errors }) => {
      await openEdit(page);
      await page.locator('#en').fill(name);
      await page.evaluate(async (u) => {
        const m = (await import(u)) as Mod;
        const base = m.state.data.requests[0];
        if (!base) throw new Error('예시 요청 없음');
        m.state.data.requests.unshift({ ...base, id: 'REQ-X', target: 'VLT-001', status: 'In Review' });
      }, M);
      await page.locator('#vault-edit-submit').click();
      assert.equal(await modalOpen(page), false);
      assert.equal(await toastText(page), 'Changed by another action. Try again.');
      assert.deepEqual(await reqState(page), { n: 2, seq: 13, first: 'REQ-X' });
      assert.equal(await page.evaluate(() => document.activeElement?.tagName), 'H1');
      assert.equal(await page.locator('#view h1').getAttribute('tabindex'), '-1');
      assert.deepEqual(errors, []);
    });
  }
});

test('AC42 AC46 AC51 EX41: 모달이 열린 사이 볼트가 없어지면 거절하고 not found 안내의 ← Vaults에 포커스', async () => {
  await withApp({ hash: '/vault/VLT-001' }, async ({ page, errors }) => {
    await openEdit(page);
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      m.state.data.vaults = m.state.data.vaults.filter((v) => v.id !== 'VLT-001');
    }, M);
    await page.locator('#vault-edit-submit').click();
    assert.equal(await modalOpen(page), false);
    assert.equal(await toastText(page), 'Changed by another action. Try again.');
    assert.deepEqual(await reqState(page), { n: 1, seq: 13, first: 'REQ-L-0012' });
    assert.equal(await page.locator('#view .notfound p').innerText(), 'Vault VLT-001 not found');
    const focus = await page.evaluate(() => document.activeElement?.textContent);
    assert.equal(focus, '← Vaults');
    await page.keyboard.press('Enter');
    assert.equal(await hash(page), '#/earn');
    assert.deepEqual(errors, []);
  });
});

test('AC45: 요청을 만든 뒤 새로 고치면 초기값, 모달이 열린 채 주소가 바뀌면 모달이 닫힌다', async () => {
  await withApp({ hash: '/vault/VLT-001' }, async ({ page, errors }) => {
    await openEdit(page);
    await fillEdit(page, 'Vault X', '20000');
    await page.locator('#vault-edit-submit').click();
    await page.reload();
    await page.waitForSelector('#view h1');
    assert.equal(await page.locator('#view .banner.warn').count(), 0);
    assert.equal(await page.locator('#vault-edit').isEnabled(), true);
    await openEdit(page);
    await page.evaluate(() => {
      location.hash = '#/vault/VLT-002';
    });
    await page.waitForFunction(() => document.querySelector('#modal-root .modal') === null);
    assert.equal(await page.locator('#view h1').innerText(), 'Hanwha Earn Vault II');
    assert.deepEqual(errors, []);
  });
});

test('AC46 EX29: 없는 볼트 id는 not found 안내, 버튼으로 Vault List', async () => {
  await withApp({ hash: '/vault/VLT-999' }, async ({ page, errors }) => {
    assert.equal(await page.locator('#view .notfound p').innerText(), 'Vault VLT-999 not found');
    await page.locator('#view .notfound button').click();
    assert.equal(await hash(page), '#/earn');
    assert.deepEqual(errors, []);
  });
});

test('AC37 AC55: Accrued yield 색은 토큰 색(양수 ok, 0 neu, 음수 bad)', async () => {
  await withApp({ hash: '/vault/VLT-001?tab=Depositors' }, async ({ page }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const list = m.state.data.depositors['VLT-001'];
      if (!list?.[1] || !list[2]) throw new Error('예치자 없음');
      list[1].cur = 9999.996;
      list[1].prin = 10000;
      list[2].cur = 9700;
      m.refresh();
    }, M);
    const got = await page.locator('#view tbody tr td:nth-child(6)').evaluateAll((tds) =>
      tds.map((td) => {
        const probe = (v: string): string => {
          const s = document.createElement('span');
          s.style.color = `var(${v})`;
          document.body.appendChild(s);
          const c = getComputedStyle(s).color;
          s.remove();
          return c;
        };
        const c = getComputedStyle(td).color;
        return { text: (td as HTMLElement).innerText, tone: c === probe('--ok') ? 'ok' : c === probe('--neu') ? 'neu' : c === probe('--bad') ? 'bad' : c };
      }),
    );
    assert.deepEqual(got, [
      { text: '+3,912.30', tone: 'ok' },
      { text: '0.00', tone: 'neu' },
      { text: '-300.00', tone: 'bad' },
    ]);
  });
});

test('B11 B12: 폭 400px에서 문서 전체 가로 스크롤 없음(두 탭, 잠금, 모달)', async () => {
  await withApp({ hash: '/vault/VLT-001', width: 400 }, async ({ page, errors }) => {
    const over = (): Promise<number> => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert.ok((await over()) <= 0);
    await page.locator('#view [data-tab="Depositors"]').click();
    assert.ok((await over()) <= 0);
    await openEdit(page);
    assert.ok((await over()) <= 0);
    await fillEdit(page, 'Vault X', '20000');
    await page.locator('#vault-edit-submit').click();
    assert.ok((await over()) <= 0);
    assert.deepEqual(errors, []);
  });
});
