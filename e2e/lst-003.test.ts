// LST-003 Lending Settings › Add collateral · Remove 모달 E2E 테스트. 열기 · 닫기, Issuer 칸, 제출, 키보드 · 포커스, 긴 값, 폭을 실제 브라우저로 본다.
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

interface Snap {
  requests: Array<{ id: string; type: string; target: string; summary: string; payload: Record<string, unknown>; by: string; status: string }>;
  audit: Array<{ who: string; action: string; target: string; reason: string }>;
  seq: { req: number };
}
async function snap(page: Page): Promise<Snap> {
  return page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    const d = m.state.data;
    return JSON.parse(JSON.stringify({ requests: d.requests, audit: d.audit, seq: d.seq })) as Snap;
  }, M);
}
/** 화면 상태를 바꾸고 다시 그린다. `code`는 `d`(state.data)를 받는 함수 본문이다. */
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
const modalCount = (page: Page): Promise<number> => page.locator('#modal-root .modal').count();
const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');
const val = (page: Page, id: string): Promise<string> => page.locator(`#${id}`).inputValue();
const toastText = (page: Page): Promise<string> => page.locator('#toast').innerText();
const unchanged = { requests: 1, seq: 13, audit: 0 };
async function counts(page: Page): Promise<typeof unchanged> {
  const s = await snap(page);
  return { requests: s.requests.length, seq: s.seq.req, audit: s.audit.length };
}

async function openAdd(page: Page): Promise<void> {
  await page.locator('#lst-add-collateral').click();
  await page.waitForSelector('#modal-root #ca');
}
async function openRemove(page: Page, n: number): Promise<void> {
  await page.locator(`#lst-remove-${n}`).click();
  await page.waitForSelector('#modal-root #cr');
}
async function fillEx1(page: Page): Promise<void> {
  await page.locator('#ca').fill('APLD');
  await page.locator('#ct').selectOption('External');
  await page.locator('#ci').fill('Ondo');
  await page.locator('#co').fill('Chainlink · 0x88a1…');
  await page.locator('#cm').fill('35');
  await page.locator('#c1').fill('40');
  await page.locator('#c2').fill('45');
}
/** 모달이 열려 있으면 화면 틀이 inert라 선택 상자 값을 바꾸고 change를 보낸다(역할 변경, AC36). */
async function setRole(page: Page, role: string): Promise<void> {
  await page.evaluate((r) => {
    const sel = document.getElementById('role') as HTMLSelectElement;
    sel.value = r;
    sel.dispatchEvent(new Event('change', { bubbles: true }));
  }, role);
}
const issuerReq = (page: Page): Promise<number> => page.locator('label[for="ci"] .req').count();

test('AC1 AC2 AC3 AC32 EX19: [+ Add collateral]로 빈 칸 모달이 열리고 포커스는 Collateral', async () => {
  await withApp({}, async ({ page, errors }) => {
    await openAdd(page);
    assert.equal(await page.locator('#modal-title').innerText(), 'Add collateral');
    assert.equal(await page.locator('#ca-close').innerText(), '✕');
    assert.equal(await page.locator('#ca-cancel').innerText(), 'Cancel');
    assert.equal(await page.locator('#ca-submit').innerText(), 'Submit for approval');
    for (const id of ['ca', 'ci', 'co', 'cm', 'c1', 'c2']) assert.equal(await val(page, id), '', id);
    assert.equal(await val(page, 'ct'), '');
    assert.deepEqual(await page.locator('#ct option').allInnerTexts(), ['Select…', 'DAP-issued', 'External']);
    assert.equal(await page.locator('#ci').isDisabled(), false);
    assert.equal(await issuerReq(page), 0);
    assert.equal(await activeId(page), 'ca');
    assert.deepEqual(errors, []);
  });
});

test('AC6 AC11 AC41 EX1 EX2: EX1 제출로 요청이 생기고 토스트, 모달 닫힘, 포커스는 [+ Add collateral]', async () => {
  await withApp({}, async ({ page, errors }) => {
    await openAdd(page);
    await fillEx1(page);
    await page.locator('#ca-submit').click();
    assert.equal(await modalCount(page), 0);
    assert.equal(await toastText(page), 'REQ-L-0013 created — waiting in Approvals › Lending');
    const s = await snap(page);
    assert.equal(s.requests[0]?.id, 'REQ-L-0013');
    assert.equal(s.requests[0]?.summary, 'Add APLD · External · 35/40/45');
    assert.deepEqual(s.requests[0]?.payload, { a: 'APLD', type: 'External', issuer: 'Ondo', oracle: 'Chainlink · 0x88a1…', max: 35, a1: 40, a2: 45 });
    assert.equal(s.seq.req, 14);
    assert.equal(s.audit[0]?.action, 'Request created · Approved collateral add');
    assert.equal(await activeId(page), 'lst-add-collateral');
    assert.deepEqual(errors, []);
  });
});

test('AC4 AC28 AC29 AC30 EX3 EX17 EX20 EX23: 검사에 걸리면 토스트 하나, 모달과 입력값 유지', async () => {
  await withApp({}, async ({ page }) => {
    await openAdd(page);
    await fillEx1(page);
    await page.locator('#cm').fill('40');
    await page.locator('#ca-submit').click();
    assert.equal(await toastText(page), 'Steps must increase: Max < Alert 1 < Alert 2');
    assert.equal(await modalCount(page), 1);
    assert.equal(await val(page, 'cm'), '40');
    await page.locator('#cm').fill('0');
    await page.locator('#ca-submit').click();
    assert.equal(await toastText(page), 'LTV steps must be above 0% and below 100%');
    await page.locator('#ca').fill('');
    await page.locator('#cm').fill('120');
    await page.locator('#ca-submit').click();
    assert.equal(await toastText(page), 'Fill in all required fields');
    assert.equal(await modalCount(page), 1);
    assert.equal(await val(page, 'cm'), '120');
    assert.equal(await val(page, 'ci'), 'Ondo');
    assert.deepEqual(await counts(page), unchanged);
  });
});

test('AC29 EX21 EX22: 브라우저에서 1e309 · 100 입력은 범위 토스트, 35.5는 통과', async () => {
  await withApp({}, async ({ page }) => {
    await openAdd(page);
    await fillEx1(page);
    await page.locator('#c2').fill('');
    await page.locator('#c2').focus();
    await page.keyboard.type('1e309');
    await page.locator('#ca-submit').click();
    assert.equal(await toastText(page), 'LTV steps must be above 0% and below 100%');
    await page.locator('#c2').fill('100');
    await page.locator('#ca-submit').click();
    assert.equal(await toastText(page), 'LTV steps must be above 0% and below 100%');
    assert.equal(await modalCount(page), 1);
    assert.deepEqual(await counts(page), unchanged);
    await page.locator('#c2').fill('45');
    await page.locator('#cm').fill('35.5');
    await page.locator('#ca-submit').click();
    const s = await snap(page);
    assert.equal(s.requests[0]?.summary, 'Add APLD · External · 35.5/40/45');
    assert.equal(s.requests[0]?.payload['max'], 35.5);
  });
});

test('AC33 AC46 AC47 EX34: Issuer type에 따라 Issuer 칸 비활성 · 옆 글자 · 필수 표시가 바뀌고 글자는 돌아오지 않는다', async () => {
  await withApp({}, async ({ page, errors }) => {
    await openAdd(page);
    await fillEx1(page);
    assert.equal(await issuerReq(page), 1);
    await page.locator('#ct').selectOption('DAP-issued');
    assert.equal(await val(page, 'ci'), '');
    assert.equal(await page.locator('#ci').isDisabled(), true);
    assert.equal(await page.locator('#ca-issuer .why').innerText(), 'DAP-issued');
    assert.equal(await issuerReq(page), 0);
    await page.locator('#ct').selectOption('External');
    assert.equal(await val(page, 'ci'), '');
    assert.equal(await page.locator('#ci').isDisabled(), false);
    assert.equal(await page.locator('#ca-issuer .why').count(), 0);
    assert.equal(await issuerReq(page), 1);
    await page.locator('#ca-submit').click();
    assert.equal(await toastText(page), 'Fill in all required fields');
    await page.locator('#ci').fill('X');
    await page.locator('#ct').selectOption('');
    assert.equal(await page.locator('#ci').isDisabled(), false);
    assert.equal(await issuerReq(page), 0);
    // 다른 칸 값은 그대로다.
    assert.equal(await val(page, 'ca'), 'APLD');
    assert.equal(await val(page, 'cm'), '35');
    assert.deepEqual(await counts(page), unchanged);
    assert.deepEqual(errors, []);
  });
});

test('AC6 AC33 EX6: DAP-issued로 제출하면 issuer는 빈 문자열', async () => {
  await withApp({}, async ({ page }) => {
    await openAdd(page);
    await fillEx1(page);
    await page.locator('#ca').fill('XYZ');
    await page.locator('#ct').selectOption('DAP-issued');
    await page.locator('#co').fill('Chainlink NAV');
    await page.locator('#cm').fill('40');
    await page.locator('#c1').fill('45');
    await page.locator('#c2').fill('50');
    await page.locator('#ca-submit').click();
    const s = await snap(page);
    assert.equal(s.requests[0]?.summary, 'Add XYZ · DAP-issued · 40/45/50');
    assert.equal(s.requests[0]?.payload['issuer'], '');
  });
});

test('AC12 AC32 AC41 EX32: Cancel · ✕ · Esc로 닫으면 요청 없이 닫히고 포커스는 연 버튼, 다시 열면 빈 칸', async () => {
  await withApp({}, async ({ page }) => {
    for (const how of ['cancel', 'close', 'esc'] as const) {
      await openAdd(page);
      await fillEx1(page);
      if (how === 'cancel') await page.locator('#ca-cancel').click();
      else if (how === 'close') await page.locator('#ca-close').click();
      else await page.keyboard.press('Escape');
      assert.equal(await modalCount(page), 0, how);
      assert.equal(await activeId(page), 'lst-add-collateral', how);
      await openAdd(page);
      for (const id of ['ca', 'ci', 'co', 'cm', 'c1', 'c2']) assert.equal(await val(page, id), '', `${how} ${id}`);
      assert.equal(await val(page, 'ct'), '');
      assert.equal(await activeId(page), 'ca');
      await page.keyboard.press('Escape');
    }
    assert.deepEqual(await counts(page), unchanged);
  });
});

test('AC13 AC14 AC15 EX7: ACRED [Remove]로 제목 · 배너 4 · Reason 칸, 포커스는 Reason', async () => {
  await withApp({}, async ({ page, errors }) => {
    await openRemove(page, 1);
    assert.equal(await page.locator('#modal-title').innerText(), 'Remove ACRED');
    assert.equal(await page.locator('#modal-root .banner.warn').innerText(), 'On approval, 4 market(s) using ACRED switch to New Borrow Blocked. Existing positions stay.');
    assert.equal(await page.locator('#cr-close').innerText(), '✕');
    assert.equal(await page.locator('#cr-cancel').innerText(), 'Cancel');
    assert.equal(await page.locator('#cr-submit').innerText(), 'Submit for approval');
    assert.equal(await page.locator('label[for="cr"] .req').count(), 1);
    assert.equal(await activeId(page), 'cr');
    assert.deepEqual(errors, []);
  });
});

test('AC16 AC17 AC27 AC41 EX10 EX11 EX35: Remove 검사 · 제출, 제출 뒤 BUIDL 행에 [Remove] 없음, 포커스는 [+ Add collateral]', async () => {
  await withApp({}, async ({ page, errors }) => {
    await openRemove(page, 2);
    await page.locator('#cr').fill('   ');
    await page.locator('#cr-submit').click();
    assert.equal(await toastText(page), 'Enter a reason');
    assert.equal(await modalCount(page), 1);
    assert.deepEqual(await counts(page), unchanged);
    await page.locator('#cr').fill('Issuer terms ended');
    await page.locator('#cr-submit').click();
    assert.equal(await modalCount(page), 0);
    assert.equal(await toastText(page), 'REQ-L-0013 created — waiting in Approvals › Lending');
    const s = await snap(page);
    assert.deepEqual(
      { type: s.requests[0]?.type, target: s.requests[0]?.target, summary: s.requests[0]?.summary, payload: s.requests[0]?.payload },
      { type: 'collat_remove', target: 'BUIDL', summary: 'Remove BUIDL · Issuer terms ended', payload: { a: 'BUIDL' } },
    );
    assert.equal(await page.locator('[data-action="lst-remove-collateral"][data-value="BUIDL"]').count(), 0);
    assert.ok((await page.locator('#view tbody tr', { hasText: 'BUIDL' }).first().innerText()).includes('Removal pending'));
    assert.equal(await page.locator('[data-action="lst-remove-collateral"][data-value="ACRED"]').count(), 1);
    assert.equal(await activeId(page), 'lst-add-collateral');
    assert.deepEqual(errors, []);
  });
});

test('AC19 AC40 AC41: Remove를 Cancel · ✕ · Esc로 닫으면 요청 없고 포커스는 그 행의 [Remove], 바깥 누름은 닫지 않는다', async () => {
  await withApp({}, async ({ page }) => {
    for (const how of ['cancel', 'close', 'esc'] as const) {
      await openRemove(page, 3);
      await page.locator('#cr').fill('x');
      if (how === 'cancel') await page.locator('#cr-cancel').click();
      else if (how === 'close') await page.locator('#cr-close').click();
      else await page.keyboard.press('Escape');
      assert.equal(await modalCount(page), 0, how);
      assert.equal(await activeId(page), 'lst-remove-3', how);
    }
    await openRemove(page, 3);
    await page.locator('#cr').fill('keep');
    await page.mouse.click(5, 5);
    assert.equal(await modalCount(page), 1);
    assert.equal(await val(page, 'cr'), 'keep');
    await page.keyboard.press('Escape');
    await openAdd(page);
    await page.locator('#ca').fill('keep');
    await page.mouse.click(5, 5);
    assert.equal(await modalCount(page), 1);
    assert.equal(await val(page, 'ca'), 'keep');
    assert.deepEqual(await counts(page), unchanged);
  });
});

test('AC41: Tab · Shift+Tab은 모달 안에서만 돈다', async () => {
  await withApp({}, async ({ page }) => {
    for (const open of [() => openAdd(page), () => openRemove(page, 1)]) {
      await open();
      const inside = async (): Promise<boolean> => page.evaluate(() => Boolean(document.activeElement?.closest('#modal-root .modal')));
      for (let i = 0; i < 12; i += 1) {
        await page.keyboard.press('Tab');
        assert.ok(await inside());
      }
      for (let i = 0; i < 12; i += 1) {
        await page.keyboard.press('Shift+Tab');
        assert.ok(await inside());
      }
      await page.keyboard.press('Escape');
    }
  });
});

test('AC42: Add 모달 입력 칸의 Enter(IME 조합 중 포함)는 제출하지 않는다', async () => {
  await withApp({}, async ({ page }) => {
    await openAdd(page);
    await fillEx1(page);
    for (const id of ['ca', 'ct', 'ci', 'co', 'cm', 'c1', 'c2']) {
      await page.locator(`#${id}`).focus();
      await page.keyboard.press('Enter');
      assert.equal(await modalCount(page), 1, id);
    }
    await page.locator('#ca').evaluate((e) => {
      e.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true }));
    });
    assert.equal(await modalCount(page), 1);
    assert.deepEqual(await counts(page), unchanged);
  });
});

test('AC45 EX37: Reason의 Enter는 줄바꿈을 넣고 제출하지 않는다', async () => {
  await withApp({}, async ({ page }) => {
    await openRemove(page, 2);
    await page.keyboard.type('a');
    await page.keyboard.press('Enter');
    await page.keyboard.type('b');
    assert.equal(await modalCount(page), 1);
    assert.equal(await val(page, 'cr'), 'a\nb');
    assert.deepEqual(await counts(page), unchanged);
    await page.locator('#cr-submit').click();
    assert.equal((await snap(page)).requests[0]?.summary, 'Remove BUIDL · a b');
  });
});

test('AC36 EX30: 모달이 열린 채 역할을 바꾸면 닫히고 아무것도 바뀌지 않는다', async () => {
  await withApp({}, async ({ page }) => {
    await openAdd(page);
    await fillEx1(page);
    await setRole(page, 'appr');
    assert.equal(await modalCount(page), 0);
    assert.deepEqual(await counts(page), unchanged);
    await setRole(page, 'ops');
    await openRemove(page, 2);
    await page.locator('#cr').fill('x');
    await setRole(page, 'co');
    assert.equal(await modalCount(page), 0);
    assert.deepEqual(await counts(page), unchanged);
  });
});

test('AC35 EX29: appr · co도 [+ Add collateral] · [Remove]로 요청을 만든다', async () => {
  for (const role of ['appr', 'co']) {
    await withApp({}, async ({ page }) => {
      await page.locator('#role').selectOption(role);
      assert.equal(await page.locator('#lst-add-collateral').isDisabled(), false);
      assert.equal(await page.locator('#lst-remove-1').isDisabled(), false);
      await openAdd(page);
      await fillEx1(page);
      await page.locator('#ca-submit').click();
      assert.equal((await snap(page)).requests[0]?.by, role);
    });
  }
});

test('AC38: Collateral · Issuer · Oracle · Reason은 500자까지만 들어간다', async () => {
  await withApp({}, async ({ page }) => {
    await openAdd(page);
    for (const id of ['ca', 'ci', 'co']) {
      await page.locator(`#${id}`).focus();
      await page.keyboard.insertText('a'.repeat(600));
      assert.equal((await val(page, id)).length, 500, id);
    }
    await page.keyboard.press('Escape');
    await openRemove(page, 1);
    await page.keyboard.insertText('a'.repeat(600));
    assert.equal((await val(page, 'cr')).length, 500);
  });
});

test('AC39 AC44 AC20: 긴 담보 이름은 제목 한 줄 말줄임 · title 전체, 배너는 여러 줄로 감싸 넘치지 않는다', async () => {
  for (const width of [1280, 400]) {
    await withApp({ width }, async ({ page, errors }) => {
      const name = `<b>&"'${'X'.repeat(300)}`;
      await mutate(page, `d.collat.push({ a: ${JSON.stringify(name)}, type: 'External', issuer: 'I', oracle: 'O', max: 30, a1: 40, a2: 50, status: 'Approved' });`);
      await openRemove(page, 4);
      const h = page.locator('#modal-title');
      assert.equal(await h.getAttribute('title'), `Remove ${name}`);
      const t = await h.evaluate((e) => {
        const cs = getComputedStyle(e);
        return { ws: cs.whiteSpace, to: cs.textOverflow, over: e.scrollWidth > e.clientWidth };
      });
      assert.equal(t.ws, 'nowrap');
      assert.equal(t.to, 'ellipsis');
      assert.equal(t.over, true);
      const b = page.locator('#modal-root .banner.warn');
      assert.equal(await b.innerText(), `On approval, 0 market(s) using ${name} switch to New Borrow Blocked. Existing positions stay.`);
      const over = await page.evaluate(() => {
        const m = document.querySelector('#modal-root .modal') as HTMLElement;
        const ban = document.querySelector('#modal-root .banner.warn') as HTMLElement;
        return {
          banner: ban.scrollWidth > ban.clientWidth,
          ellipsis: getComputedStyle(ban).textOverflow,
          modal: m.scrollWidth > m.clientWidth,
          doc: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        };
      });
      assert.deepEqual(over, { banner: false, ellipsis: 'clip', modal: false, doc: false });
      assert.deepEqual(errors, []);
    });
  }
});

test('AC44 EX36: 폭 1280에서 EX7 배너는 말줄임 없이 전체가 보인다', async () => {
  await withApp({}, async ({ page }) => {
    await openRemove(page, 1);
    const r = await page.locator('#modal-root .banner.warn').evaluate((e) => ({ over: e.scrollWidth > e.clientWidth, text: (e as HTMLElement).innerText }));
    assert.deepEqual(r, { over: false, text: 'On approval, 4 market(s) using ACRED switch to New Borrow Blocked. Existing positions stay.' });
  });
});

test('AC43 EX31: 새로 고침하면 만든 요청이 사라지고, 주소 변경 · 새로 고침 때 열린 모달은 닫힌다', async () => {
  await withApp({}, async ({ page }) => {
    await openAdd(page);
    await fillEx1(page);
    await page.locator('#ca-submit').click();
    assert.equal((await snap(page)).requests.length, 2);
    await page.reload();
    await page.waitForSelector('#lst-add-collateral');
    assert.deepEqual(await counts(page), unchanged);
    await openRemove(page, 1);
    await page.evaluate(() => {
      location.hash = '#/dashboard';
    });
    await page.waitForFunction(() => !document.querySelector('#modal-root .modal'));
    await page.evaluate(() => {
      location.hash = '#/settings';
    });
    await page.waitForSelector('#lst-add-collateral');
    await openAdd(page);
    await page.reload();
    await page.waitForSelector('#lst-add-collateral');
    assert.equal(await modalCount(page), 0);
  });
});

test('6장 연달아 누름: Submit for approval을 두 번 눌러도 요청은 하나', async () => {
  await withApp({}, async ({ page }) => {
    await openRemove(page, 2);
    await page.locator('#cr').fill('r');
    await page.locator('#cr-submit').dblclick();
    assert.equal((await snap(page)).requests.length, 2);
  });
});

for (const [width, colorScheme] of [[1280, 'light'], [400, 'dark']] as const) {
  test(`B10 B11: 폭 ${width}에서 두 모달에 가로 스크롤이 없다(${colorScheme})`, async () => {
    await withApp({ width, colorScheme }, async ({ page, errors }) => {
      for (const open of [() => openAdd(page), () => openRemove(page, 1)]) {
        await open();
        if (await page.locator('#ct').count()) await page.locator('#ct').selectOption('DAP-issued');
        const over = await page.evaluate(() => {
          const m = document.querySelector('#modal-root .modal') as HTMLElement;
          return { doc: document.documentElement.scrollWidth > document.documentElement.clientWidth, modal: m.scrollWidth > m.clientWidth };
        });
        assert.deepEqual(over, { doc: false, modal: false });
        await page.keyboard.press('Escape');
      }
      assert.deepEqual(errors, []);
    });
  });
}
