// EARN-003 Earn › Register vault (Modal) E2E 테스트. 열기 · 읽기 · 주소 수정 · 제출 · 닫기 · 키보드 · 포커스를 실제 브라우저로 본다.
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

const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');
const toastText = (page: Page): Promise<string | null> => page.evaluate(() => document.getElementById('toast')?.textContent ?? null);
const modalOpen = (page: Page): Promise<boolean> => page.evaluate(() => document.querySelector('#modal-root .modal') !== null);
const data = (page: Page): Promise<{ n: number; seq: number; audit: number; first: Record<string, unknown> }> =>
  page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    const d = m.state.data;
    return { n: d.requests.length, seq: d.seq.req, audit: d.audit.length, first: JSON.parse(JSON.stringify(d.requests[0])) as Record<string, unknown> };
  }, M);

async function open(page: Page): Promise<void> {
  await page.locator('#earn-register').click();
  await page.waitForSelector('#modal-root #va');
}
async function read(page: Page, addr: string): Promise<void> {
  await page.locator('#va').fill(addr);
  await page.locator('#rv-read').click();
}
const banner = (page: Page): Promise<string[]> => page.locator('#modal-root .banner').allInnerTexts();
const submitDisabled = (page: Page): Promise<boolean> => page.locator('#rv-submit').isDisabled();

test('AC38 AC1 AC12 AC31 AC33 AC37 EX14 EX26: 버튼으로 열면 빈 주소 칸에 포커스, Submit 비활성과 이유 글자', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await open(page);
    assert.equal(await page.locator('#modal-title').innerText(), 'Register vault');
    assert.equal(await page.locator('#modal-root .x').innerText(), '✕');
    assert.equal(await page.locator('#va').inputValue(), '');
    assert.equal(await page.locator('#va').getAttribute('placeholder'), '0x…');
    assert.equal(await activeId(page), 'va');
    assert.equal(await submitDisabled(page), true);
    assert.equal(await page.locator('#rv-foot .why').innerText(), 'Read from chain first');
    assert.equal(await page.locator('#modal-root .rv-addr .h').innerText(), 'The first 6 characters are enough.');
    assert.equal(await page.locator('#modal-root .banner').count(), 0);
    assert.equal(await page.locator('#vn').count(), 0);
    assert.deepEqual(errors, []);
  });
});

test('AC5 AC6 AC8 AC11 AC13 EX1 EX4 EX14: 읽기 성공 배너, 주소 칸 키 전체, 입력 칸 초기값, Submit 활성', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await open(page);
    await read(page, '  0X9B2D  ');
    assert.equal(await page.locator('#va').inputValue(), '0x9b2d…c7e1');
    assert.deepEqual(await banner(page), [
      'Asset USDC · Curator Steakhouse · Fee 10% performance · Allocations: ACRED · 2026-12-09 (registered), BUIDL · 2027-03-09 (registered) · Share gates (receive · send): DAP Vault Gate 01',
    ]);
    assert.equal(await page.locator('#vn').inputValue(), '');
    assert.equal(await page.locator('#vm').inputValue(), '10000');
    assert.equal(await page.locator('#vx').inputValue(), 'On');
    assert.equal(await submitDisabled(page), false);
    assert.equal(await page.locator('#rv-foot .why').count(), 0);
    assert.equal(await activeId(page), 'rv-read');
    assert.deepEqual(errors, []);
  });
});

test('AC11 (Q26): Min Deposit 초기값은 모달을 여는 시점의 현재 globals.minLend', async () => {
  await withApp({ hash: '/earn' }, async ({ page }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      m.state.data.globals.minLend = 25000;
    }, M);
    await open(page);
    await read(page, '0x9b2d');
    assert.equal(await page.locator('#vm').inputValue(), '25000');
  });
});

test('AC7 AC9 AC40 EX5: 실패 배너 뒤 맞는 주소로 다시 읽으면 성공', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await open(page);
    await read(page, '  0x9b2  ');
    assert.equal(await page.locator('#va').inputValue(), '0x9b2');
    assert.deepEqual(await banner(page), ['No vault found at this address.']);
    assert.equal(await page.locator('#modal-root .banner.bad').count(), 1);
    assert.equal(await page.locator('#vn').count(), 0);
    assert.equal(await submitDisabled(page), true);
    assert.equal(await activeId(page), 'rv-read');
    await read(page, '0x33aa');
    assert.equal((await banner(page)).length, 1);
    assert.ok((await banner(page))[0]?.endsWith('Share gates (receive · send): not set'));
    assert.equal(await page.locator('#modal-root .banner.neu').count(), 1);
    assert.equal(await submitDisabled(page), false);
    assert.deepEqual(errors, []);
  });
});

test('AC10: 주소 칸의 특수 문자는 글자 그대로', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await open(page);
    await read(page, '<b>"&x</b>');
    assert.equal(await page.locator('#va').inputValue(), '<b>"&x</b>');
    assert.equal(await page.locator('#modal-root b').count(), 0);
    assert.deepEqual(errors, []);
  });
});

test('AC27 AC40 EX19 EX25: 주소를 고치면 결과가 바로 지워지고 Submit 비활성, 포커스는 주소 칸', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await open(page);
    await read(page, '0x9b2d');
    await page.locator('#va').focus();
    await page.keyboard.press('End');
    await page.keyboard.type('x');
    assert.equal(await page.locator('#va').inputValue(), '0x9b2d…c7e1x');
    assert.equal(await page.locator('#modal-root .banner').count(), 0);
    assert.equal(await page.locator('#vn').count(), 0);
    assert.equal(await submitDisabled(page), true);
    assert.equal(await page.locator('#rv-foot .why').innerText(), 'Read from chain first');
    assert.equal(await activeId(page), 'va');
    // 읽기 실패 뒤
    await read(page, '0x9b2');
    assert.equal(await page.locator('#modal-root .banner.bad').count(), 1);
    await page.locator('#va').focus();
    await page.keyboard.press('End');
    await page.keyboard.type('d');
    assert.equal(await page.locator('#va').inputValue(), '0x9b2d');
    assert.equal(await page.locator('#modal-root .banner').count(), 0);
    assert.equal(await submitDisabled(page), true);
    assert.equal(await page.locator('#rv-foot .why').innerText(), 'Read from chain first');
    assert.deepEqual(errors, []);
  });
});

test('AC28 EX20: 입력 값은 다시 읽어도(성공→성공, 성공→실패→성공, 지운 뒤 성공) 유지된다', async () => {
  await withApp({ hash: '/earn' }, async ({ page }) => {
    await open(page);
    await read(page, '0x9b2d');
    await page.locator('#vn').fill('Vault Z');
    await page.locator('#vm').fill('20000');
    await page.locator('#vx').selectOption('Off');
    const check = async (): Promise<void> => {
      assert.equal(await page.locator('#vn').inputValue(), 'Vault Z');
      assert.equal(await page.locator('#vm').inputValue(), '20000');
      assert.equal(await page.locator('#vx').inputValue(), 'Off');
    };
    await read(page, '0x22ff');
    assert.ok((await banner(page))[0]?.includes('ACRED · 2027-09-09 (not registered)'));
    await check();
    await read(page, 'zzz');
    await read(page, '0x9b2d');
    await check();
    await page.locator('#va').press('End');
    await page.locator('#va').press('Backspace');
    await page.locator('#rv-read').click();
    await check();
  });
});

test('AC14 AC15 AC40 EX11 EX15: 거절 토스트 하나, 모달 유지, 데이터 그대로, 포커스는 Submit', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await open(page);
    await read(page, '0x9b2d');
    await page.locator('#vn').fill('   ');
    await page.locator('#vm').fill('0');
    await page.locator('#rv-submit').click();
    assert.equal(await toastText(page), 'Fill the required fields');
    assert.equal(await modalOpen(page), true);
    assert.equal(await activeId(page), 'rv-submit');
    await page.locator('#vn').fill('Vault X');
    await page.locator('#vm').fill('2e4');
    await page.locator('#rv-submit').click();
    assert.equal(await toastText(page), 'Enter a positive amount');
    assert.equal(await page.locator('#toast').count(), 1);
    assert.equal(await modalOpen(page), true);
    const d = await data(page);
    assert.deepEqual([d.n, d.seq, d.audit], [1, 13, 0]);
    assert.deepEqual(errors, []);
  });
});

test('AC16~AC22 AC26 AC33 EX8: 제출하면 요청 · 감사 기록 · 토스트, 모달이 닫히고 포커스는 + Register vault, 연달아 눌러도 한 건', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await open(page);
    await read(page, '0x9b2d');
    await page.locator('#vn').fill('Hanwha Earn Vault III');
    // 같은 버튼을 연달아 두 번 누른다(두 번째는 모달이 닫힌 뒤 떨어진 요소에 간다).
    await page.locator('#rv-submit').evaluate((b) => {
      (b as HTMLButtonElement).click();
      (b as HTMLButtonElement).click();
    });
    assert.equal(await modalOpen(page), false);
    assert.equal(await toastText(page), 'REQ-L-0013 created — waiting in Approvals › Lending');
    const d = await data(page);
    assert.deepEqual([d.n, d.seq, d.audit], [2, 14, 1]);
    assert.equal(d.first['id'], 'REQ-L-0013');
    assert.equal(d.first['type'], 'vault_register');
    assert.equal(d.first['target'], 'Hanwha Earn Vault III');
    assert.equal(d.first['summary'], 'New vault 0x9b2d…c7e1 · min 10,000');
    assert.equal(d.first['by'], 'ops');
    assert.equal(d.first['status'], 'In Review');
    assert.match(String(d.first['at']), /^11-17 08:[0-5][0-9]$/);
    assert.deepEqual(d.first['payload'], {
      addr: '0x9b2d…c7e1',
      vg: '0x5a7e…c310',
      name: 'Hanwha Earn Vault III',
      min: 10000,
      expose: true,
      curator: 'Steakhouse',
      alloc: [
        ['ACRED · 2026-12-09', 0, '—'],
        ['BUIDL · 2027-03-09', 0, '—'],
      ],
    });
    assert.equal(await activeId(page), 'earn-register');
    // AC4: 다시 열면 읽기 결과가 없다
    await open(page);
    assert.equal(await page.locator('#modal-root .banner').count(), 0);
    assert.equal(await page.locator('#vn').count(), 0);
    assert.equal(await submitDisabled(page), true);
    assert.deepEqual(errors, []);
  });
});

test('AC2 AC3 AC32 AC33 EX12: Cancel, ✕, Escape는 데이터를 바꾸지 않고 닫고, 바깥 클릭은 닫지 않는다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    for (const how of ['cancel', 'x', 'esc'] as const) {
      await open(page);
      await read(page, '0x9b2d');
      await page.locator('#vn').fill('Vault X');
      await page.mouse.click(5, 5);
      assert.equal(await modalOpen(page), true);
      assert.equal(await page.locator('#vn').inputValue(), 'Vault X');
      assert.equal((await banner(page)).length, 1);
      if (how === 'cancel') await page.locator('#rv-foot [data-modal="cancel"]').click();
      else if (how === 'x') await page.locator('#modal-root .x').click();
      else await page.keyboard.press('Escape');
      assert.equal(await modalOpen(page), false);
      assert.equal(await activeId(page), 'earn-register');
      const d = await data(page);
      assert.deepEqual([d.n, d.seq, d.audit], [1, 13, 0]);
    }
    assert.deepEqual(errors, []);
  });
});

test('AC31 AC33: 비활성 Submit은 Tab에서 빠지고 Tab · Shift+Tab은 모달 안만 돈다', async () => {
  await withApp({ hash: '/earn' }, async ({ page }) => {
    await open(page);
    const seen: string[] = [];
    for (let i = 0; i < 8; i += 1) {
      await page.keyboard.press('Tab');
      seen.push(await page.evaluate(() => (document.activeElement?.closest('#modal-root') ? (document.activeElement?.id || document.activeElement?.className || '') : 'OUT')));
    }
    assert.ok(!seen.includes('OUT'), seen.join(','));
    assert.ok(!seen.includes('rv-submit'), seen.join(','));
    for (let i = 0; i < 8; i += 1) {
      await page.keyboard.press('Shift+Tab');
      assert.ok(await page.evaluate(() => document.activeElement?.closest('#modal-root') !== null));
    }
    await read(page, '0x9b2d');
    const seen2: string[] = [];
    for (let i = 0; i < 10; i += 1) {
      await page.keyboard.press('Tab');
      seen2.push(await activeId(page));
    }
    assert.ok(seen2.includes('rv-submit'));
  });
});

test('AC34: 주소, Display Name, Min Deposit 칸에서 Enter는 아무것도 하지 않는다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await open(page);
    await page.locator('#va').fill('0x9b2d');
    await page.locator('#va').press('Enter');
    assert.equal(await page.locator('#modal-root .banner').count(), 0);
    await page.locator('#rv-read').click();
    await page.locator('#vn').fill('Vault X');
    await page.locator('#vn').press('Enter');
    await page.locator('#vm').press('Enter');
    assert.equal(await modalOpen(page), true);
    assert.equal(await toastText(page), null);
    assert.equal((await banner(page)).length, 1);
    const d = await data(page);
    assert.deepEqual([d.n, d.seq, d.audit], [1, 13, 0]);
    assert.deepEqual(errors, []);
  });
});

test('AC35: Display Name 칸은 500자를 넘게 받지 않는다', async () => {
  await withApp({ hash: '/earn' }, async ({ page }) => {
    await open(page);
    await read(page, '0x9b2d');
    await page.locator('#vn').fill('a'.repeat(600));
    assert.equal((await page.locator('#vn').inputValue()).length, 500);
  });
});

test('AC36: 메뉴 이동과 새로 고침은 모달을 닫고, 새로 고침하면 데이터가 초기값', async () => {
  await withApp({ hash: '/earn' }, async ({ page }) => {
    await open(page);
    await read(page, '0x9b2d');
    await page.locator('#vn').fill('V');
    await page.locator('#rv-submit').click();
    await open(page);
    await page.evaluate(() => {
      location.hash = '#/dashboard';
    });
    await page.waitForFunction(() => document.querySelector('#modal-root .modal') === null);
    await page.evaluate(() => {
      location.hash = '#/earn';
    });
    await page.waitForSelector('#earn-register');
    await open(page);
    await page.reload();
    await page.waitForSelector('#view');
    assert.equal(await modalOpen(page), false);
    const d = await data(page);
    assert.deepEqual([d.n, d.seq, d.audit], [1, 13, 0]);
  });
});

test('B11: 폭 400px에서 읽은 뒤에도 문서 전체 가로 스크롤이 없다', async () => {
  await withApp({ hash: '/earn', width: 400 }, async ({ page }) => {
    await open(page);
    await read(page, '0x9b2d');
    const over = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    assert.equal(over, false);
    const box = await page.locator('#modal-root .modal').evaluate((e) => e.scrollWidth <= e.clientWidth);
    assert.equal(box, true);
  });
});
