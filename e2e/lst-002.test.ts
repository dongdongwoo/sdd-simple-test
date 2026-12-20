// LST-002 Lending Settings › Request change 모달 E2E 테스트. 열기 · 닫기, 탭, 입력 반영, 제출, 키보드, 폭을 실제 브라우저로 본다.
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
  audit: Array<{ action: string; target: string; reason: string }>;
  seq: { req: number };
  collat: unknown;
  globals: unknown;
  setHist: unknown;
}
async function snap(page: Page): Promise<Snap> {
  return page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    const d = m.state.data;
    return JSON.parse(JSON.stringify({ requests: d.requests, audit: d.audit, seq: d.seq, collat: d.collat, globals: d.globals, setHist: d.setHist })) as Snap;
  }, M);
}
/** 화면 상태를 바꾼다. `code`는 `d`(state.data)를 받는 함수 본문이다. 다시 그리지 않는다. */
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
const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');
const val = (page: Page, id: string): Promise<string> => page.locator(`#${id}`).inputValue();
const submitOff = (page: Page): Promise<boolean> => page.locator('#rc-submit').isDisabled();
const checkText = (page: Page): Promise<string> => page.locator('#rc-check .banner').innerText();
const lockTexts = (page: Page): Promise<string[]> => page.locator('#rc-pane .banner.info').allInnerTexts();
const toastText = (page: Page): Promise<string> => page.locator('#toast').innerText();

async function open(page: Page): Promise<void> {
  await page.locator('#lst-request-change').click();
  await page.waitForSelector('#modal-root .modal');
}
async function setVal(page: Page, id: string, v: string): Promise<void> {
  await page.locator(`#${id}`).fill(v);
}

test('AC1 AC3 AC4 AC5 AC7 AC13 EX1: 모달을 열면 제목 · 탭 · 버튼 · BUIDL 35/40/46', async () => {
  await withApp({}, async ({ page, errors }) => {
    await open(page);
    assert.equal(await modalCount(page), 1);
    assert.equal(await page.locator('#modal-title').innerText(), 'Request change');
    assert.equal(await page.locator('#rc-close').innerText(), '✕');
    assert.deepEqual(await page.locator('#modal-root [role="tab"]').allInnerTexts(), ['Collateral LTV steps', 'Fees', 'Minimums']);
    assert.equal(await page.locator('#rc-tab-collat').getAttribute('aria-selected'), 'true');
    assert.equal(await page.locator('#modal-root', { hasText: 'Borrow limits' }).count(), 0);
    assert.equal(await page.locator('#rc-cancel').innerText(), 'Cancel');
    assert.equal(await page.locator('#rc-submit').innerText(), 'Submit for approval');
    assert.deepEqual(await page.locator('#rca option').allInnerTexts(), ['ACRED', 'BUIDL', 'tAAPL']);
    assert.equal(await val(page, 'rca'), 'BUIDL');
    assert.deepEqual([await val(page, 'rc-max'), await val(page, 'rc-a1'), await val(page, 'rc-a2')], ['35', '40', '46']);
    assert.equal(await checkText(page), 'Save check passes · Max Borrow 35% < Alert 1 40% < Alert 2 46% < lowest LLTV 50%');
    assert.equal(await submitOff(page), true);
    assert.deepEqual(errors, []);
  });
});

test('AC2: 세 탭 모두 Impact preview가 없다', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    for (const k of ['collat', 'fees', 'mins']) {
      await page.locator(`#rc-tab-${k}`).click();
      assert.equal(await page.locator('#modal-root', { hasText: /Impact preview/i }).count(), 0);
    }
  });
});

test('AC6 AC16 EX2 EX3: ACRED로 바꾸면 값과 잠금 배너, 입력은 가능하고 Submit 비활성', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    await setVal(page, 'rc-a2', '44');
    await page.locator('#rca').selectOption('ACRED');
    assert.deepEqual([await val(page, 'rc-max'), await val(page, 'rc-a1'), await val(page, 'rc-a2')], ['40', '45', '52']);
    assert.deepEqual(await lockTexts(page), ['REQ-L-0012 is pending for ACRED LTV steps (ACRED Alert 2 52% → 50%) — approve or reject it first']);
    assert.equal(await checkText(page), 'Save check passes · Max Borrow 40% < Alert 1 45% < Alert 2 52% < lowest LLTV 55%');
    assert.equal(await submitOff(page), true);
    await setVal(page, 'rc-a2', '50');
    assert.equal(await checkText(page), 'Save check passes · Max Borrow 40% < Alert 1 45% < Alert 2 50% < lowest LLTV 55%');
    assert.equal(await submitOff(page), true);
    await page.locator('#rca').selectOption('BUIDL');
    assert.deepEqual(await lockTexts(page), []);
    assert.equal(await val(page, 'rc-a2'), '46');
  });
});

test('AC7 AC12 AC13 AC14 EX4 EX7 EX9: 입력할 때마다 배너와 Submit이 바뀐다', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    await page.locator('#rc-a2').focus();
    await page.keyboard.press('Control+A');
    await page.keyboard.type('48');
    assert.equal(await checkText(page), 'Save check passes · Max Borrow 35% < Alert 1 40% < Alert 2 48% < lowest LLTV 50%');
    assert.equal(await page.locator('#rc-check .banner.ok').count(), 1);
    assert.equal(await submitOff(page), false);
    await setVal(page, 'rc-a2', '50');
    assert.equal(await checkText(page), 'Save check fails · Max Borrow 35% < Alert 1 40% < Alert 2 50% < lowest LLTV 50%');
    assert.equal(await page.locator('#rc-check .banner.bad').count(), 1);
    assert.equal(await submitOff(page), true);
    await setVal(page, 'rc-a2', '46');
    assert.equal(await submitOff(page), true);
  });
});

test('AC18 AC19 AC20 AC21 AC22 AC24 EX5 EX6: 제출하면 요청 1건, 모달 닫힘, 토스트, 다시 열면 tAAPL', async () => {
  await withApp({}, async ({ page, errors }) => {
    const before = await snap(page);
    await open(page);
    await setVal(page, 'rc-a2', '48');
    await page.locator('#rc-submit').dblclick();
    assert.equal(await modalCount(page), 0);
    const d = await snap(page);
    assert.equal(d.requests.length, 2);
    const q = d.requests[0]!;
    assert.deepEqual(
      { id: q.id, type: q.type, target: q.target, summary: q.summary, payload: q.payload, by: q.by, status: q.status },
      { id: 'REQ-L-0013', type: 'settings', target: 'BUIDL LTV steps', summary: 'BUIDL steps 35/40/46 → 35/40/48', payload: { kind: 'collat', a: 'BUIDL', max: 35, a1: 40, a2: 48 }, by: 'ops', status: 'In Review' },
    );
    assert.equal(d.seq.req, 14);
    assert.equal(d.audit.length, 1);
    assert.deepEqual([d.collat, d.globals, d.setHist], [before.collat, before.globals, before.setHist]);
    assert.equal(await toastText(page), 'REQ-L-0013 created — waiting in Approvals › Lending');
    await open(page);
    assert.equal(await val(page, 'rca'), 'tAAPL');
    assert.equal(await checkText(page), 'Save check passes · Max Borrow 40% < Alert 1 45% < Alert 2 50% < lowest LLTV 55%');
    assert.deepEqual(errors, []);
  });
});

test('AC8 AC11 AC15 EX10 EX11 EX12: Fees 탭 값, 배너, 제출', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    await page.locator('#rc-tab-fees').click();
    assert.deepEqual([await val(page, 'rc-fee'), await val(page, 'rc-lenderFee'), await val(page, 'rc-feeTo')], ['0.5', '0', '0x7d1e…a930']);
    assert.equal(await checkText(page), 'Save check passes · Fee rates are between 0% and 5% · Fee recipient is a registered DAP fee wallet (DAP Fee Wallet 1 · BitGo)');
    assert.equal(await submitOff(page), true);
    await setVal(page, 'rc-fee', '0.75');
    await setVal(page, 'rc-lenderFee', '0.1');
    await page.locator('#rc-submit').click();
    const q = (await snap(page)).requests[0]!;
    assert.deepEqual({ t: q.target, s: q.summary, p: q.payload }, { t: 'Fees', s: 'Borrower Fee Rate 0.50% → 0.75%, Lender Fee Rate 0.00% → 0.10%', p: { kind: 'fees', g: { fee: 0.75, lenderFee: 0.1 } } });
  });
});

test('AC9 AC30 AC46 EX13: Fee recipient 입력 중에는 글자 그대로, 칸을 벗어나면 정한 값', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    await page.locator('#rc-tab-fees').click();
    await page.locator('#rc-feeTo').focus();
    await page.keyboard.press('Control+A');
    await page.keyboard.type('0x51AB…0E77');
    assert.equal(await val(page, 'rc-feeTo'), '0x51AB…0E77');
    assert.equal(await activeId(page), 'rc-feeTo');
    assert.equal(await checkText(page), 'Save check passes · Fee rates are between 0% and 5% · Fee recipient is a registered DAP fee wallet (DAP Fee Wallet 2 · BitGo)');
    assert.equal(await submitOff(page), false);
    await page.keyboard.press('Tab');
    assert.equal(await val(page, 'rc-feeTo'), '0x51ab…0e77');
    await page.locator('#rc-submit').click();
    const q = (await snap(page)).requests[0]!;
    assert.deepEqual({ s: q.summary, p: q.payload }, { s: 'Fee recipient 0x7d1e…a930 → 0x51ab…0e77', p: { kind: 'fees', g: { feeTo: '0x51ab…0e77' } } });
  });
});

test('AC46: 칸 중간에 입력해도 포커스와 커서가 유지된다', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    await page.locator('#rc-tab-fees').click();
    const box = page.locator('#rc-feeTo');
    await box.focus();
    await box.evaluate((e) => (e as HTMLInputElement).setSelectionRange(4, 4));
    await page.keyboard.type('ZZ');
    assert.equal(await val(page, 'rc-feeTo'), '0x7dZZ1e…a930');
    assert.equal(await activeId(page), 'rc-feeTo');
    assert.equal(await box.evaluate((e) => (e as HTMLInputElement).selectionStart), 6);
    assert.equal(await checkText(page), 'Save check fails · Fee recipient is not a registered DAP fee wallet');
    await page.locator('#rc-tab-collat').click();
    const a2 = page.locator('#rc-a2');
    await a2.focus();
    await page.keyboard.press('End');
    await page.keyboard.press('Backspace');
    assert.equal(await val(page, 'rc-a2'), '4');
    assert.equal(await activeId(page), 'rc-a2');
    assert.equal(await checkText(page), 'Save check fails · Max Borrow 35% < Alert 1 40% < Alert 2 4% < lowest LLTV 50%');
  });
});

test('AC10 AC11 AC32 EX17 EX18 EX26 EX28: Minimums 탭', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    await page.locator('#rc-tab-mins').click();
    assert.deepEqual([await val(page, 'rc-minBorrow'), await val(page, 'rc-minLend')], ['1000', '10000']);
    assert.equal(await checkText(page), 'Save check passes · Minimums are positive');
    await setVal(page, 'rc-minBorrow', '1000.1234567');
    assert.equal(await val(page, 'rc-minBorrow'), '1000.1234567');
    assert.equal(await checkText(page), 'Save check fails · Up to 6 decimal places');
    assert.equal(await submitOff(page), true);
    await setVal(page, 'rc-minBorrow', '1000.123456');
    assert.equal(await checkText(page), 'Save check passes · Minimums are positive');
    assert.equal(await submitOff(page), false);
    await setVal(page, 'rc-minBorrow', '1000');
    await setVal(page, 'rc-minLend', '10000.1200000');
    assert.equal(await checkText(page), 'Save check fails · Up to 6 decimal places');
    await setVal(page, 'rc-minLend', '20000');
    await page.locator('#rc-submit').click();
    const q = (await snap(page)).requests[0]!;
    assert.deepEqual({ t: q.target, s: q.summary, p: q.payload }, { t: 'Minimums', s: 'Min Lend Amount 10,000 USDC → 20,000 USDC', p: { kind: 'mins', g: { minLend: 20000 } } });
  });
});

test('AC31 EX22 EX29: 빈 칸은 Enter a value, 다시 채우면 원래 배너', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    await setVal(page, 'rc-a2', '');
    assert.equal(await checkText(page), 'Save check fails · Enter a value');
    assert.equal(await page.locator('#rc-check .banner.bad').count(), 1);
    assert.equal(await submitOff(page), true);
    await setVal(page, 'rc-a2', '46');
    assert.equal(await checkText(page), 'Save check passes · Max Borrow 35% < Alert 1 40% < Alert 2 46% < lowest LLTV 50%');
    assert.equal(await submitOff(page), true);
    await page.locator('#rc-tab-mins').click();
    await setVal(page, 'rc-minBorrow', '');
    await setVal(page, 'rc-minLend', '10000.1234567');
    assert.equal(await checkText(page), 'Save check fails · Enter a value');
  });
});

test('AC38 EX24 EX27: LTV 범위 실패 배너', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    await setVal(page, 'rc-max', '-5');
    assert.equal(await checkText(page), 'Save check fails · LTV steps are between 0% and 100%');
    assert.equal(await submitOff(page), true);
    await setVal(page, 'rc-max', '35');
    await setVal(page, 'rc-a2', '100');
    assert.equal(await checkText(page), 'Save check fails · Max Borrow 35% < Alert 1 40% < Alert 2 100% < lowest LLTV 50% · LTV steps are between 0% and 100%');
  });
});

test('AC16 AC17 EX20: Fees 대상 잠금, Minimums는 잠금 없음', async () => {
  await withApp({}, async ({ page }) => {
    await mutate(page, "d.requests.push({ ...d.requests[0], id: 'REQ-L-0013', target: 'Fees', summary: 'Borrower Fee Rate 0.50% → 0.60%' });");
    await open(page);
    await page.locator('#rc-tab-fees').click();
    await setVal(page, 'rc-fee', '0.75');
    assert.deepEqual(await lockTexts(page), ['REQ-L-0013 is pending for Fees (Borrower Fee Rate 0.50% → 0.60%) — approve or reject it first']);
    assert.equal(await submitOff(page), true);
    await page.locator('#rc-tab-mins').click();
    assert.deepEqual(await lockTexts(page), []);
    await setVal(page, 'rc-minLend', '20000');
    assert.equal(await submitOff(page), false);
  });
});

test('AC23: 모달을 연 뒤 데이터가 바뀌면 제출 순간 거절하고 토스트', async () => {
  const muts = [
    "d.requests.push({ ...d.requests[0], id: 'REQ-L-0099', target: 'BUIDL LTV steps' });",
    "d.collat.splice(1, 1);",
    "d.collat[1].status = 'Removed';",
    'd.collat[1].a2 = 48;',
  ];
  for (const code of muts) {
    await withApp({}, async ({ page, errors }) => {
      await open(page);
      await setVal(page, 'rc-a2', '48');
      assert.equal(await submitOff(page), false);
      await mutate(page, code);
      await page.locator('#rc-submit').click();
      assert.equal(await modalCount(page), 0);
      assert.equal(await toastText(page), 'Changed by another action. Try again.');
      const d = await snap(page);
      assert.equal(d.requests.some((r) => r.id === 'REQ-L-0013'), false, code);
      assert.equal(d.seq.req, 13);
      assert.deepEqual(errors, []);
    });
  }
});

test('AC25: Cancel · ✕는 요청을 만들지 않고 닫는다', async () => {
  for (const id of ['rc-cancel', 'rc-close']) {
    await withApp({}, async ({ page }) => {
      const before = await snap(page);
      await open(page);
      await setVal(page, 'rc-a2', '48');
      await page.locator(`#${id}`).click();
      assert.equal(await modalCount(page), 0);
      const d = await snap(page);
      assert.deepEqual([d.requests, d.collat, d.globals, d.seq], [before.requests, before.collat, before.globals, before.seq]);
    });
  }
});

test('AC26 AC40: 탭을 바꾸면 입력을 버리고, 선택된 탭을 다시 누르면 아무 일도 없다', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    await page.locator('#rca').selectOption('tAAPL');
    await setVal(page, 'rc-a2', '52');
    await page.locator('#rc-tab-collat').click();
    assert.equal(await val(page, 'rca'), 'tAAPL');
    assert.equal(await val(page, 'rc-a2'), '52');
    assert.equal(await submitOff(page), false);
    await page.locator('#rc-tab-fees').click();
    await setVal(page, 'rc-fee', '1');
    await page.locator('#rc-tab-fees').click();
    assert.equal(await val(page, 'rc-fee'), '1');
    await page.locator('#rc-tab-mins').click();
    await page.locator('#rc-tab-fees').click();
    assert.equal(await val(page, 'rc-fee'), '0.5');
    await page.locator('#rc-tab-collat').click();
    assert.equal(await val(page, 'rca'), 'BUIDL');
    assert.equal(await val(page, 'rc-a2'), '46');
  });
});

test('AC27: HTML 특수 문자는 글자 그대로', async () => {
  await withApp({}, async ({ page }) => {
    await mutate(page, "d.requests.push({ ...d.requests[0], id: 'REQ-L-0013', target: 'Fees', summary: '<b>s</b>' });");
    await open(page);
    await page.locator('#rc-tab-fees').click();
    await setVal(page, 'rc-feeTo', '<b>x</b>');
    await page.locator('#rc-fee').focus();
    assert.equal(await val(page, 'rc-feeTo'), '<b>x</b>');
    assert.ok((await lockTexts(page))[0]?.includes('(<b>s</b>)'));
    assert.equal(await page.locator('#modal-root b').count(), 0);
  });
});

test('AC28 AC42 AC43: 키보드만으로 조작, 포커스 가두기, Enter 무시, Esc로 닫기', async () => {
  await withApp({}, async ({ page }) => {
    await page.locator('#lst-request-change').focus();
    await page.keyboard.press('Enter');
    await page.waitForSelector('#modal-root .modal');
    assert.equal(await activeId(page), 'rca');
    for (let i = 0; i < 20; i++) {
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(() => !!document.activeElement?.closest('#modal-root')), true);
    }
    for (let i = 0; i < 20; i++) {
      await page.keyboard.press('Shift+Tab');
      assert.equal(await page.evaluate(() => !!document.activeElement?.closest('#modal-root')), true);
    }
    await page.locator('#rc-tab-fees').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#rc-tab-fees').getAttribute('aria-selected'), 'true');
    await page.locator('#rc-fee').focus();
    await page.keyboard.press('Control+A');
    await page.keyboard.type('0.75');
    assert.equal(await submitOff(page), false);
    await page.keyboard.press('Enter');
    assert.equal(await modalCount(page), 1);
    assert.equal((await snap(page)).requests.length, 1);
    await page.locator('#rc-submit').focus();
    await page.keyboard.press('Enter');
    assert.equal(await modalCount(page), 0);
    assert.equal((await snap(page)).requests.length, 2);
    await page.locator('#lst-request-change').focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Escape');
    assert.equal(await modalCount(page), 0);
    assert.equal(await activeId(page), 'lst-request-change');
    assert.equal((await snap(page)).requests.length, 2);
    await page.keyboard.press('Enter');
    await page.locator('#rc-cancel').focus();
    await page.keyboard.press('Space');
    assert.equal(await modalCount(page), 0);
  });
});

test('AC42: 모달 바깥을 눌러도 닫히지 않는다', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    await page.mouse.click(5, 5);
    assert.equal(await modalCount(page), 1);
  });
});

test('AC45: IME 조합 중에는 판정하지 않고 compositionend 뒤 판정한다', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    await page.locator('#rc-tab-fees').click();
    await page.locator('#rc-feeTo').evaluate((e) => {
      const box = e as HTMLInputElement;
      box.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
      box.value = '0x51ab…0e77';
      box.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }));
    });
    assert.equal(await submitOff(page), true);
    assert.ok((await checkText(page)).includes('DAP Fee Wallet 1'));
    await page.locator('#rc-feeTo').evaluate((e) => e.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true })));
    assert.ok((await checkText(page)).includes('DAP Fee Wallet 2'));
    assert.equal(await submitOff(page), false);
  });
});

test('AC35: 승인 담보가 없으면 No approved collateral', async () => {
  await withApp({}, async ({ page, errors }) => {
    await mutate(page, "for (const c of d.collat) c.status = 'Pending';");
    await open(page);
    assert.ok((await page.locator('#rc-pane').innerText()).includes('No approved collateral'));
    for (const id of ['rc-max', 'rc-a1', 'rc-a2']) assert.equal(await page.locator(`#${id}`).isDisabled(), true);
    assert.equal(await submitOff(page), true);
    await page.locator('#rc-tab-fees').click();
    await setVal(page, 'rc-fee', '0.75');
    assert.equal(await submitOff(page), false);
    assert.deepEqual(errors, []);
  });
});

test('AC36: appr · co 역할도 열고 제출한다', async () => {
  for (const role of ['appr', 'co']) {
    await withApp({}, async ({ page }) => {
      await page.locator('#role').selectOption(role);
      await open(page);
      await page.locator('#rc-tab-fees').click();
      await setVal(page, 'rc-fee', '0.75');
      await page.locator('#rc-submit').click();
      assert.equal((await snap(page)).requests[0]?.by, role);
    });
  }
});

test('AC41: Fee recipient는 500자까지만 들어간다', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    await page.locator('#rc-tab-fees').click();
    await page.locator('#rc-feeTo').fill('');
    await page.locator('#rc-feeTo').focus();
    await page.keyboard.insertText('a'.repeat(600));
    assert.equal((await val(page, 'rc-feeTo')).length, 500);
  });
});

test('AC44: 새로 고침하면 요청과 잠금이 사라지고, 주소가 바뀌면 모달이 닫힌다', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    await setVal(page, 'rc-a2', '48');
    await page.locator('#rc-submit').click();
    assert.equal((await snap(page)).requests.length, 2);
    await page.reload();
    await page.waitForSelector('#lst-request-change');
    assert.equal((await snap(page)).requests.length, 1);
    await open(page);
    assert.equal(await val(page, 'rca'), 'BUIDL');
    await page.evaluate(() => {
      location.hash = '#/dashboard';
    });
    await page.waitForFunction(() => !document.querySelector('#modal-root .modal'));
    await page.evaluate(() => {
      location.hash = '#/settings';
    });
    await page.waitForSelector('#lst-request-change');
    await open(page);
    await page.reload();
    await page.waitForSelector('#lst-request-change');
    assert.equal(await modalCount(page), 0);
  });
});

for (const [width, colorScheme] of [[1280, 'light'], [400, 'dark']] as const) {
  test(`B10 B11: 폭 ${width}에서 가로 스크롤이 없다(${colorScheme})`, async () => {
    await withApp({ width, colorScheme }, async ({ page, errors }) => {
      await open(page);
      for (const k of ['collat', 'fees', 'mins']) {
        await page.locator(`#rc-tab-${k}`).click();
        const over = await page.evaluate(() => {
          const m = document.querySelector('#modal-root .modal') as HTMLElement;
          return { doc: document.documentElement.scrollWidth > document.documentElement.clientWidth, modal: m.scrollWidth > m.clientWidth };
        });
        assert.deepEqual(over, { doc: false, modal: false }, k);
      }
      assert.deepEqual(errors, []);
    });
  });
}
