// MKT-003 Markets › Register market (Modal) E2E 테스트. 열기 · 읽기 · 입력 수정 · 제출 · 닫기 · 키보드 · 포커스 · 탭 · 주소를 실제 브라우저로 본다.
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
const histLen = (page: Page): Promise<number> => page.evaluate(() => history.length);
const data = (page: Page): Promise<{ n: number; seq: number; audit: number; ids: string[]; first: Record<string, unknown>; st0909: string }> =>
  page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    const d = m.state.data;
    const mk = d.markets.find((x) => x.id === 'MKT-0909');
    return {
      n: d.requests.length,
      seq: d.seq.req,
      audit: d.audit.length,
      ids: d.requests.map((r) => r.id),
      first: JSON.parse(JSON.stringify(d.requests[0])) as Record<string, unknown>,
      st0909: mk ? mk.status : '',
    };
  }, M);

async function open(page: Page): Promise<void> {
  await page.locator('#mkt-register').click();
  await page.waitForSelector('#modal-root #mid');
}
async function read(page: Page, id: string): Promise<void> {
  await page.locator('#mid').fill(id);
  await page.locator('#rm-read').click();
}
const errBanner = (page: Page): Promise<number> => page.locator('#modal-root .banner.bad').count();
const termTable = (page: Page): Promise<number> => page.locator('#modal-root table').count();
const submitDisabled = (page: Page): Promise<boolean> => page.locator('#rm-submit').isDisabled();
const why = (page: Page): Promise<number> => page.locator('#rm-foot .why').count();
const termValues = (page: Page): Promise<string[]> => page.locator('#modal-root tbody tr td:nth-child(2)').allInnerTexts();

test('AC1 AC2 AC3 AC4 AC5 AC6 AC35 AC40 EX18: 버튼으로 열면 제목 · ✕ · 배너 · 빈 입력 칸에 포커스, Submit 비활성과 이유 글자', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    await open(page);
    assert.equal(await page.locator('#modal-title').innerText(), 'Register market');
    assert.equal(await page.locator('#modal-root .x').innerText(), '✕');
    assert.equal(
      await page.locator('#modal-root .banner.neu').innerText(),
      'Markets are created on-chain by the Market Risk Manager (STK). Enter the Market ID they sent. There is no automatic detection.',
    );
    assert.equal(await page.locator('label[for="mid"]').innerText(), 'Market ID *');
    assert.equal(await page.locator('#mid').getAttribute('type'), 'text');
    assert.equal(await page.locator('#mid').getAttribute('placeholder'), '0x…');
    assert.equal(await page.locator('#mid').inputValue(), '');
    assert.equal(await activeId(page), 'mid');
    assert.equal(await page.locator('#rm-read').isDisabled(), false);
    assert.equal(await page.locator('#rm-foot [data-modal="cancel"]').isDisabled(), false);
    assert.equal(await submitDisabled(page), true);
    assert.equal(await page.locator('#rm-foot .why').innerText(), 'Read from chain first');
    assert.equal(await termTable(page), 0);
    assert.equal(await errBanner(page), 0);
    const all = await page.locator('#modal-root .modal').innerText();
    assert.ok(!all.includes('Examples:') && !all.includes('passes') && !all.includes('fails'));
    assert.equal(await page.locator('#modal-root .h').count(), 0);
    assert.deepEqual(errors, []);
  });
});

test('AC7 AC13 AC14 AC15 AC16 AC17 AC18 AC27 AC37 AC40 EX1 EX3: 읽기 성공 조건 표, 입력 칸 addr, Submit 활성, 포커스는 Read', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    await open(page);
    await read(page, '  0X9A0B…CC12  ');
    assert.equal(await activeId(page), 'rm-read');
    assert.equal(await page.locator('#mid').inputValue(), '0x9a0b…cc12');
    assert.deepEqual(await page.locator('#modal-root thead th').allTextContents(), ['On-chain term', 'Value']);
    assert.deepEqual(await page.locator('#modal-root tbody tr td:nth-child(1)').allInnerTexts(), [
      'Loan token · Collateral',
      'LLTV · Liquidation incentive',
      'Oracle',
      'Maturity · At maturity',
      'Enter gate · Liquidator gate',
    ]);
    assert.deepEqual(await termValues(page), [
      'USDC · ACRED',
      '55% · 4.2%',
      'Chainlink NAV',
      '2027-09-09 00:00 UTC · unpaid debt can be liquidated in full, regardless of LTV',
      'DAP Enter Gate 01 · DAP Liquidator Gate 01',
    ]);
    assert.equal(await submitDisabled(page), false);
    assert.equal(await why(page), 0);
    assert.equal(await page.locator('#modal-root input, #modal-root select, #modal-root textarea').count(), 1);
    assert.equal(await page.locator('#modal-root [contenteditable]').count(), 0);
    const all = await page.locator('#modal-root .modal').innerText();
    assert.ok(!all.includes('Auto check') && !/\b(Pass|Fail)\b/.test(all));
    assert.equal(await errBanner(page), 0);
    assert.deepEqual(errors, []);
  });
});

test('AC15 AC16 AC18 EX2: MKT-0612는 등록되지 않은 Enter 게이트를 보이고 Submit 활성', async () => {
  await withApp({ hash: '/markets' }, async ({ page }) => {
    await open(page);
    await read(page, '0x4e2c…71b0');
    const v = await termValues(page);
    assert.equal(v[1], '50% · 4.2%');
    assert.equal(v[4], '0x4f4f…0a0a (not registered) · DAP Liquidator Gate 01');
    assert.equal(await submitDisabled(page), false);
  });
});

test('AC10 AC37 AC33 EX4 EX5 EX6 EX7 EX14: 읽기 실패는 role=alert 배너, 표 없음, Submit 비활성, 입력 칸은 공백을 지운 값, 포커스는 Read', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    await open(page);
    for (const [input, kept] of [
      ['0x9a0bffff', '0x9a0bffff'],
      ['0x9a0b', '0x9a0b'],
      ['0x2b7a…41c9', '0x2b7a…41c9'],
      ['', ''],
      ['  0x9a0  ', '0x9a0'],
      ['0x9a0b...cc12', '0x9a0b...cc12'],
    ] as const) {
      await read(page, input);
      assert.equal(await activeId(page), 'rm-read', input);
      const b = page.locator('#modal-root .banner.bad');
      assert.equal(await b.innerText(), 'No unregistered market with this ID.');
      assert.equal(await b.getAttribute('role'), 'alert');
      assert.equal(await termTable(page), 0);
      assert.equal(await submitDisabled(page), true);
      assert.equal(await why(page), 1);
      assert.equal(await page.locator('#mid').inputValue(), kept);
    }
    const d = await data(page);
    assert.deepEqual([d.n, d.seq, d.audit], [1, 13, 0]);
    assert.deepEqual(errors, []);
  });
});

test('AC11 AC12 EX8: 성공 → 실패면 표가 사라지고 배너, 실패 → 성공이면 배너가 사라지고 표', async () => {
  await withApp({ hash: '/markets' }, async ({ page }) => {
    await open(page);
    await read(page, '0x9a0b…cc12');
    await read(page, '0x1111');
    assert.equal(await termTable(page), 0);
    assert.equal(await errBanner(page), 1);
    assert.equal(await submitDisabled(page), true);
    assert.equal(await page.locator('#mid').inputValue(), '0x1111');
    await read(page, '0x9a0b…cc12');
    assert.equal(await errBanner(page), 0);
    assert.equal(await termTable(page), 1);
    assert.equal(await submitDisabled(page), false);
  });
});

test('AC29 AC39 AC40 EX15 EX19: 입력을 고치면 결과 · 오류 배너가 바로 지워지고 Submit 비활성, 포커스는 입력 칸', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    await open(page);
    await read(page, '0x9a0b…cc12');
    await page.locator('#mid').focus();
    await page.keyboard.press('End');
    await page.keyboard.type('x');
    assert.equal(await termTable(page), 0);
    assert.equal(await submitDisabled(page), true);
    assert.equal(await why(page), 1);
    assert.equal(await page.locator('#mid').inputValue(), '0x9a0b…cc12x');
    assert.equal(await activeId(page), 'mid');
    // 지우기도 같다
    await read(page, '0x9a0b…cc12');
    await page.locator('#mid').focus();
    await page.keyboard.press('End');
    await page.keyboard.press('Backspace');
    assert.equal(await termTable(page), 0);
    assert.equal(await submitDisabled(page), true);
    // 읽기 실패 뒤
    await read(page, '0x9a0b');
    assert.equal(await errBanner(page), 1);
    await page.locator('#mid').focus();
    await page.keyboard.press('End');
    await page.keyboard.type('c');
    assert.equal(await errBanner(page), 0);
    assert.equal(await termTable(page), 0);
    assert.equal(await submitDisabled(page), true);
    assert.equal(await page.locator('#rm-foot .why').innerText(), 'Read from chain first');
    assert.equal(await page.locator('#mid').inputValue(), '0x9a0bc');
    assert.equal(await activeId(page), 'mid');
    assert.deepEqual(errors, []);
  });
});

test('AC19 AC20 AC21 AC28 AC35 AC43 AC44 EX9 EX13 EX22: 제출하면 요청 한 건, 토스트, 모달 닫힘, 목록에 Pending 행, 포커스는 + Register market', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    assert.equal(await page.locator('#view .mkt-card h2').innerText(), 'Markets · 6');
    const len = await histLen(page);
    await open(page);
    await read(page, '0x9a0b…cc12');
    await page.locator('#rm-submit').evaluate((b) => {
      (b as HTMLButtonElement).click();
      (b as HTMLButtonElement).click();
    });
    assert.equal(await modalOpen(page), false);
    assert.equal(await toastText(page), 'REQ-L-0013 created — waiting in Approvals › Lending');
    const d = await data(page);
    assert.deepEqual([d.n, d.seq, d.audit], [2, 14, 1]);
    assert.deepEqual(d.ids, ['REQ-L-0013', 'REQ-L-0012']);
    assert.equal(d.first['type'], 'mkt_register');
    assert.equal(d.first['target'], 'MKT-0909');
    assert.equal(d.first['summary'], 'ACRED · 2027-09-09 · LLTV 55%');
    assert.deepEqual(d.first['payload'], { id: 'MKT-0909' });
    assert.equal(d.first['by'], 'ops');
    assert.equal(d.first['status'], 'In Review');
    assert.equal(d.st0909, 'Unregistered');
    assert.equal(await page.locator('#view .mkt-card h2').innerText(), 'Markets · 7');
    const row = page.locator('#view .mkt-card tbody tr', { hasText: '0x9a0b…cc12' });
    assert.equal(await row.count(), 1);
    assert.equal(await row.locator('td').last().innerText(), 'Pending');
    assert.equal(await page.locator('#view .mkt-card tbody tr', { hasText: '0x4e2c…71b0' }).count(), 0);
    assert.equal(await activeId(page), 'mkt-register');
    assert.equal(await page.evaluate(() => location.hash), '#/markets');
    assert.equal(await histLen(page), len);
    assert.deepEqual(errors, []);
  });
});

test('AC26 AC31 EX17: 다시 열면 처음 상태이고, Pending 마켓도 다시 찾아 제출하면 한 건 더', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    await open(page);
    await read(page, '0x9a0b…cc12');
    await page.locator('#rm-submit').click();
    await open(page);
    assert.equal(await page.locator('#mid').inputValue(), '');
    assert.equal(await termTable(page), 0);
    assert.equal(await errBanner(page), 0);
    assert.equal(await submitDisabled(page), true);
    await read(page, '0x9a0b…cc12');
    assert.equal(await termTable(page), 1);
    assert.equal(await submitDisabled(page), false);
    const all = await page.locator('#modal-root .modal').innerText();
    assert.equal(await page.locator('#modal-root .banner').count(), 1); // 안내 배너뿐, 중복 안내 없음
    assert.ok(all.includes('There is no automatic detection.'));
    await page.locator('#rm-submit').click();
    const d = await data(page);
    assert.deepEqual(d.ids, ['REQ-L-0014', 'REQ-L-0013', 'REQ-L-0012']);
    assert.deepEqual([d.seq, d.audit], [15, 2]);
    assert.equal(d.first['target'], 'MKT-0909');
    assert.deepEqual(errors, []);
  });
});

test('AC25 AC34 AC35 AC43 EX12: Cancel, ✕, Escape는 데이터를 바꾸지 않고 닫고, 바깥 클릭은 닫지 않는다', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    const len = await histLen(page);
    for (const how of ['cancel', 'x', 'esc'] as const) {
      for (const id of ['0x9a0b…cc12', '0x1111']) {
        await open(page);
        await read(page, id);
        const table = await termTable(page);
        const bad = await errBanner(page);
        await page.mouse.click(5, 5);
        assert.equal(await modalOpen(page), true);
        assert.equal(await page.locator('#mid').inputValue(), id);
        assert.equal(await termTable(page), table);
        assert.equal(await errBanner(page), bad);
        if (how === 'cancel') await page.locator('#rm-foot [data-modal="cancel"]').click();
        else if (how === 'x') await page.locator('#modal-root .x').click();
        else await page.keyboard.press('Escape');
        assert.equal(await modalOpen(page), false);
        assert.equal(await activeId(page), 'mkt-register');
        const d = await data(page);
        assert.deepEqual([d.n, d.seq, d.audit, d.st0909], [1, 13, 0, 'Unregistered']);
        assert.equal(await page.evaluate(() => location.hash), '#/markets');
        assert.equal(await histLen(page), len);
      }
    }
    assert.deepEqual(errors, []);
  });
});

test('AC33 AC35: 비활성 Submit은 Tab에서 빠지고 Tab · Shift+Tab은 모달 안만 돈다', async () => {
  await withApp({ hash: '/markets' }, async ({ page }) => {
    await open(page);
    const seen: string[] = [];
    for (let i = 0; i < 8; i += 1) {
      await page.keyboard.press('Tab');
      seen.push(await page.evaluate(() => (document.activeElement?.closest('#modal-root') ? document.activeElement?.id || document.activeElement?.className || '' : 'OUT')));
    }
    assert.ok(!seen.includes('OUT'), seen.join(','));
    assert.ok(!seen.includes('rm-submit'), seen.join(','));
    for (let i = 0; i < 8; i += 1) {
      await page.keyboard.press('Shift+Tab');
      assert.ok(await page.evaluate(() => document.activeElement?.closest('#modal-root') !== null));
    }
    // 비활성 버튼을 눌러도 아무 일이 없다
    await page.locator('#rm-submit').click({ force: true });
    const d = await data(page);
    assert.deepEqual([d.n, d.seq, d.audit], [1, 13, 0]);
    await read(page, '0x9a0b…cc12');
    const seen2: string[] = [];
    for (let i = 0; i < 10; i += 1) {
      await page.keyboard.press('Tab');
      seen2.push(await activeId(page));
    }
    assert.ok(seen2.includes('rm-submit'));
  });
});

test('AC36: 입력 칸에서 Enter(조합 중 포함)는 읽기도 제출도 하지 않는다', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    await open(page);
    await page.locator('#mid').fill('0x9a0b…cc12');
    await page.locator('#mid').press('Enter');
    assert.equal(await termTable(page), 0);
    assert.equal(await errBanner(page), 0);
    await page.locator('#rm-read').click();
    await page.locator('#mid').focus();
    await page.evaluate(() => {
      const t = document.getElementById('mid');
      t?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true }));
    });
    await page.locator('#mid').press('Enter');
    assert.equal(await modalOpen(page), true);
    assert.equal(await termTable(page), 1);
    assert.equal(await page.locator('#mid').inputValue(), '0x9a0b…cc12');
    assert.equal(await toastText(page), null);
    const d = await data(page);
    assert.deepEqual([d.n, d.seq, d.audit], [1, 13, 0]);
    assert.deepEqual(errors, []);
  });
});

test('AC38: 화면 주소 변경은 모달을 닫고, 새로 고침하면 모달이 없고 데이터가 초기값', async () => {
  await withApp({ hash: '/markets' }, async ({ page }) => {
    await open(page);
    await read(page, '0x9a0b…cc12');
    await page.locator('#rm-submit').click();
    await open(page);
    await page.evaluate(() => {
      location.hash = '#/dashboard';
    });
    await page.waitForFunction(() => document.querySelector('#modal-root .modal') === null);
    await page.evaluate(() => {
      location.hash = '#/markets';
    });
    await page.waitForSelector('#mkt-register');
    await open(page);
    await page.reload();
    await page.waitForSelector('#view');
    assert.equal(await modalOpen(page), false);
    const d = await data(page);
    assert.deepEqual([d.n, d.seq, d.audit, d.st0909], [1, 13, 0, 'Unregistered']);
    assert.equal(await page.locator('#view .mkt-card h2').innerText(), 'Markets · 6');
  });
});

test('AC41 AC43 EX20: Gates 탭에서 열어 제출하면 Gates 탭 그대로, 포커스는 + Register market. 닫기도 같다', async () => {
  await withApp({ hash: '/markets?tab=Gates' }, async ({ page, errors }) => {
    const len = await histLen(page);
    const hash = await page.evaluate(() => location.hash);
    for (const how of ['cancel', 'x', 'esc'] as const) {
      await open(page);
      assert.equal(await page.locator('#modal-title').innerText(), 'Register market');
      if (how === 'cancel') await page.locator('#rm-foot [data-modal="cancel"]').click();
      else if (how === 'x') await page.locator('#modal-root .x').click();
      else await page.keyboard.press('Escape');
      assert.equal(await activeId(page), 'mkt-register');
    }
    await open(page);
    await read(page, '0x9a0b…cc12');
    await page.locator('#rm-submit').click();
    assert.equal(await modalOpen(page), false);
    const d = await data(page);
    assert.equal(d.first['id'], 'REQ-L-0013');
    assert.equal(d.first['target'], 'MKT-0909');
    assert.equal(await page.locator('#view [data-tab="Gates"]').getAttribute('aria-selected'), 'true');
    assert.equal(await page.locator('#view .gate-card').count(), 1);
    assert.equal(await page.locator('#view .mkt-card').count(), 0);
    assert.equal(await activeId(page), 'mkt-register');
    assert.equal(await page.evaluate(() => location.hash), hash);
    assert.equal(await histLen(page), len);
    assert.deepEqual(errors, []);
  });
});

test('AC42 EX21: 필터가 걸린 Markets 탭에서 제출하면 필터 값을 유지하고 거른 목록을 그린다', async () => {
  await withApp({ hash: '/markets' }, async ({ page, errors }) => {
    await page.locator('#mq').fill('0x2b7a');
    await page.locator('#ms').selectOption('All');
    const before = await page.locator('#view .mkt-card h2').innerText();
    await open(page);
    await read(page, '0x9a0b…cc12');
    await page.locator('#rm-submit').click();
    assert.equal(await page.locator('#mq').inputValue(), '0x2b7a');
    assert.equal(await page.locator('#view .mkt-card h2').innerText(), before);
    assert.equal(await page.locator('#view .mkt-card tbody tr', { hasText: '0x9a0b…cc12' }).count(), 0);
    const d = await data(page);
    assert.equal(d.first['target'], 'MKT-0909');
    // Status 필터를 Pending으로 두면 그 행만 보인다
    await page.locator('#mq').fill('');
    await page.locator('#ms').selectOption('Pending');
    await open(page);
    await read(page, '0x4e2c…71b0');
    await page.locator('#rm-submit').click();
    assert.equal(await page.locator('#ms').inputValue(), 'Pending');
    assert.equal(await page.locator('#view .mkt-card h2').innerText(), 'Markets · 2');
    assert.deepEqual(errors, []);
  });
});

test('B11: 폭 400px에서 읽은 뒤에도 문서 전체 가로 스크롤이 없다', async () => {
  await withApp({ hash: '/markets', width: 400 }, async ({ page }) => {
    await open(page);
    await read(page, '0x4e2c…71b0');
    const over = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    assert.equal(over, false);
    const box = await page.locator('#modal-root .modal').evaluate((e) => e.scrollWidth <= e.clientWidth);
    assert.equal(box, true);
  });
});
