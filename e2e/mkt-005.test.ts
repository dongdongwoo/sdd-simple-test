// MKT-005 Markets › Gates 조작 E2E 테스트. [Retry sync], Add liquidator 모달, Remove liquidator 모달을 실제 브라우저로 본다.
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

const GATES = '/markets?tab=Gates';
const HASH = /^0x[0-9a-f]{4}…[0-9a-f]{4}$/;
const toastText = (page: Page): Promise<string> => page.locator('#toast').innerText();
const modalCount = (page: Page): Promise<number> => page.locator('#modal-root .modal').count();
const modalTitle = (page: Page): Promise<string> => page.locator('#modal-title').innerText();
const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');

interface Snap {
  txs: Array<Record<string, unknown>>;
  enter: Array<Record<string, unknown>>;
  requests: Array<Record<string, unknown>>;
  audit: Array<Record<string, unknown>>;
  seq: { req: number; tx: number };
  liqs: Array<Record<string, unknown>>;
  gates: Array<Record<string, unknown>>;
}
async function snap(page: Page): Promise<Snap> {
  return page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    return JSON.parse(JSON.stringify(m.state.data)) as Snap;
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
const ADD_LG02 = (st: string): string => `d.gates.push({ id: 'LG-02', kind: 'Liquidator', name: 'DAP Liquidator Gate 02', addr: '0x2e2e…0b02', st: '${st}' });`;

test('AC1 AC2 AC3 AC4 AC7 AC8 AC9 AC10 AC11 EX1 EX2 EX3 EX4 EX5: [Retry sync]를 누르면 즉시 확정되고 안내는 하나다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await page.locator('#gate-retry-sync').click();
    assert.equal(await page.locator('#toast').count(), 1);
    assert.equal(await toastText(page), 'TX-90421 confirmed — DAP Enter Gate 01 in sync');
    const d = await snap(page);
    const tx = d.txs[0] ?? {};
    assert.equal(d.txs.length, 6);
    assert.equal(d.seq.tx, 90422);
    assert.deepEqual(
      [tx['id'], tx['type'], tx['target'], tx['signer'], tx['dwell'], tx['st'], tx['stage'], tx['err'], tx['parent']],
      ['TX-90421', 'Gate update', 'DAP Enter Gate 01', 'Ops wallet', '0 min', 'Confirmed', '', '—', null],
    );
    assert.match(String(tx['hash']), HASH);
    assert.deepEqual(d.enter.map((r) => r['st']), ['Member', 'Removed', 'Removed', 'Member', 'Member', 'Member']);
    assert.equal(d.enter[0]?.['req'], tx['at']);
    assert.equal(d.enter[0]?.['chain'], tx['at']);
    assert.deepEqual(d.audit[0] && [d.audit[0]['action'], d.audit[0]['target'], d.audit[0]['reason'], d.audit[0]['who'], d.audit[0]['role']], [
      'Retry sync (re-checked current status)',
      'DAP Enter Gate 01',
      '',
      'Ops Lee',
      'Ops · requester',
    ]);
    // EX4: 다시 그린 화면
    assert.equal((await page.locator('#view .gate-members .gate-sync').textContent())?.replace(/\s+/g, ' ').trim(), 'Sync Synced');
    assert.equal(await page.locator('#gate-retry-sync').isDisabled(), true);
    assert.ok((await page.locator('#view .gate-members').innerText()).includes('213 members in total.'));
    assert.deepEqual(errors, []);
  });
});

test('AC12: 초기 적재 중 게이트를 재시도하면 배너가 꺼지고 base는 그대로다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await mutate(page, "d.gates[2].initial = true; d.enter.push({ inv: 'X', wallet: '0x1', st: 'Add pending', reason: '', req: '', chain: '—', now: 'ok', gate: 'VG-01' });");
    await page.locator('#gate-select-VG-01').click();
    assert.equal(await page.locator('#view .gate-members .banner.warn').count(), 1);
    await page.locator('#gate-retry-sync').click();
    assert.equal(await page.locator('#view .gate-members .banner.warn').count(), 0);
    const d = await snap(page);
    assert.equal(d.gates[2]?.['initial'], false);
    assert.equal(d.gates[2]?.['base'], 182);
    assert.equal(await toastText(page), 'TX-90421 confirmed — DAP Vault Gate 01 in sync');
    assert.deepEqual(errors, []);
  });
});

test('AC13 AC15 AC16 AC38 EX6: [+ Add liquidator] 모달', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await page.locator('#gate-select-LG-01').click();
    await page.locator('#gate-add-liquidator').click();
    assert.equal(await modalTitle(page), 'Add liquidator');
    assert.deepEqual(await page.locator('#al-inst option').allInnerTexts(), ['Institution D · Liquidation desk', 'Institution E', 'Institution F']);
    assert.equal(await page.locator('#al-inst').inputValue(), 'Institution D · Liquidation desk');
    assert.equal(await page.locator('#al-kyb').inputValue(), 'Completed · 2026-10-14');
    assert.equal(await page.locator('#al-kyb').getAttribute('readonly'), '');
    assert.equal(await page.locator('#al-kyb').isDisabled(), false);
    assert.equal(await page.locator('#la').inputValue(), '');
    assert.equal(await page.locator('#ld').inputValue(), '');
    assert.equal(await page.locator('#ld').getAttribute('placeholder'), 'Attach file name');
    assert.deepEqual(await page.locator('#modal-root label').allInnerTexts(), ['Institution *', 'KYB', 'Liquidator address *', 'Address designation letter *']);
    assert.deepEqual(await page.locator('#modal-root .mf button').allInnerTexts(), ['Cancel', 'Submit for approval']);
    assert.equal(await activeId(page), 'al-inst');
    assert.deepEqual(errors, []);
  });
});

test('AC18 EX7: 기관을 바꾸면 KYB 값만 바뀌고 입력값은 남는다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await page.locator('#gate-select-LG-01').click();
    await page.locator('#gate-add-liquidator').click();
    await page.locator('#la').fill('0xabc');
    await page.locator('#ld').fill('x.pdf');
    await page.locator('#al-inst').selectOption('Institution F');
    assert.equal(await page.locator('#al-kyb').inputValue(), 'In review');
    assert.equal(await page.locator('#la').inputValue(), '0xabc');
    assert.equal(await page.locator('#ld').inputValue(), 'x.pdf');
    assert.equal(await modalCount(page), 1);
    assert.deepEqual(errors, []);
  });
});

test('AC21 AC22 AC23 AC32 EX8: 제출하면 liq_add 요청을 만들고 모달을 닫는다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await page.locator('#gate-select-LG-01').click();
    await page.locator('#gate-add-liquidator').click();
    await page.locator('#la').fill('0x3b9e…77c2');
    await page.locator('#ld').fill('letter-D.pdf');
    await page.locator('#al-submit').click();
    assert.equal(await modalCount(page), 0);
    assert.equal(await toastText(page), 'REQ-L-0013 created — waiting in Approvals › Lending');
    const d = await snap(page);
    const r = d.requests[0] ?? {};
    assert.deepEqual([r['id'], r['type'], r['target'], r['summary'], r['by'], r['status']], [
      'REQ-L-0013',
      'liq_add',
      'DAP Liquidator Gate 01',
      'Add Institution D · Liquidation desk · 0x3b9e…77c2',
      'ops',
      'In Review',
    ]);
    assert.deepEqual(r['payload'], { n: 'Institution D · Liquidation desk', addr: '0x3b9e…77c2', gate: 'LG-01' });
    assert.equal(d.seq.req, 14);
    assert.equal(d.audit[0]?.['action'], 'Request created · Liquidator add');
    assert.equal(d.liqs.length, 2);
    assert.equal(await activeId(page), 'gate-add-liquidator');
    assert.deepEqual(errors, []);
  });
});

test('AC19 AC20 AC37 EX9 EX14 EX16: 입력 검사 실패면 모달이 열린 채 첫 사유만 안내한다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await page.locator('#gate-select-LG-01').click();
    await page.locator('#gate-add-liquidator').click();
    const cases: Array<[string, string, string, string]> = [
      ['Institution D · Liquidation desk', '0x3b9e…77c2', '   ', 'Attach the address designation letter'],
      ['Institution D · Liquidation desk', '', '', 'Enter the liquidator address'],
      ['Institution F', '0x3b9e…77c2', 'letter-F.pdf', 'KYB not completed'],
      ['Institution F', '', '', 'KYB not completed'],
    ];
    for (const [inst, addr, letter, msg] of cases) {
      await page.locator('#al-inst').selectOption(inst);
      await page.locator('#la').fill(addr);
      await page.locator('#ld').fill(letter);
      await page.locator('#al-submit').click();
      assert.equal(await toastText(page), msg);
      assert.equal(await modalCount(page), 1);
    }
    const d = await snap(page);
    assert.equal(d.requests.length, 1);
    assert.equal(d.seq.req, 13);
    assert.equal(d.audit.length, 0);
    assert.deepEqual(errors, []);
  });
});

test('AC17 AC21 EX23: LG-02 카드에서 추가하면 대상은 LG-02', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await mutate(page, ADD_LG02('Registered'));
    await page.locator('#gate-select-LG-02').click();
    await page.locator('#gate-add-liquidator').click();
    await page.locator('#la').fill('0x3b9e…77c2');
    await page.locator('#ld').fill('letter-D.pdf');
    await page.locator('#al-submit').click();
    const d = await snap(page);
    assert.equal(d.requests[0]?.['target'], 'DAP Liquidator Gate 02');
    assert.deepEqual(d.requests[0]?.['payload'], { n: 'Institution D · Liquidation desk', addr: '0x3b9e…77c2', gate: 'LG-02' });
    assert.equal(d.audit[0]?.['target'], 'DAP Liquidator Gate 02');
    assert.deepEqual(errors, []);
  });
});

test('AC27 AC29 AC30 AC31 AC35 EX10 EX13: [Remove] 모달과 liq_remove 요청', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await page.locator('#gate-select-LG-01').click();
    await page.locator('#liq-remove-2').click();
    assert.equal(await modalTitle(page), 'Remove liquidator · DAP Liquidator Gate 01');
    assert.ok((await page.locator('#modal-root .modal').innerText()).includes('Removed from this gate only. Other gates are not changed.'));
    assert.equal(await page.locator('textarea#lr').count(), 1);
    assert.equal(await activeId(page), 'lr');
    await page.locator('#lr').fill('Agreement ended');
    await page.locator('#lr-submit').click();
    assert.equal(await modalCount(page), 0);
    assert.equal(await toastText(page), 'REQ-L-0013 created — waiting in Approvals › Lending');
    const d = await snap(page);
    const r = d.requests[0] ?? {};
    assert.deepEqual([r['id'], r['type'], r['target'], r['summary'], r['by'], r['status']], [
      'REQ-L-0013',
      'liq_remove',
      'DAP Liquidator Gate 01',
      'Remove Liquidator B · Agreement ended',
      'ops',
      'In Review',
    ]);
    assert.deepEqual(r['payload'], { addr: '0x77ab…e012', gate: 'LG-01' });
    assert.equal(d.seq.req, 14);
    assert.equal(d.audit[0]?.['action'], 'Request created · Liquidator remove');
    assert.equal(d.liqs[1]?.['st'], 'Member');
    // 해제 검토 중이 되어 그 행의 [Remove]가 사라진다(MKT-004 표시)
    assert.equal(await page.locator('#liq-remove-2').count(), 0);
    assert.deepEqual(errors, []);
  });
});

test('AC28 AC41 EX11 EX18: Reason 검사와 정리', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await page.locator('#gate-select-LG-01').click();
    await page.locator('#liq-remove-2').click();
    await page.locator('#lr-submit').click();
    assert.equal(await toastText(page), 'Enter a reason');
    assert.equal(await modalCount(page), 1);
    assert.equal((await snap(page)).requests.length, 1);
    await page.locator('#lr').fill('  Agreement\nended  ');
    await page.locator('#lr-submit').click();
    const d = await snap(page);
    assert.equal(d.requests[0]?.['summary'], 'Remove Liquidator B · Agreement ended');
    assert.equal(d.audit[0]?.['reason'], 'Remove Liquidator B · Agreement ended');
    assert.deepEqual(errors, []);
  });
});

test('AC25 EX12: Member가 1명이면 모달을 열지 않고 안내한다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await mutate(page, "d.liqs[1].st = 'Removed';");
    await page.locator('#gate-select-LG-01').click();
    await page.locator('#liq-remove-1').click();
    assert.equal(await modalCount(page), 0);
    assert.equal(await toastText(page), 'At least one active liquidator must remain in this gate');
    assert.equal((await snap(page)).requests.length, 1);
    assert.deepEqual(errors, []);
  });
});

test('AC40 EX19: 모달이 열린 뒤 데이터가 바뀌면 제출 때 모달을 닫고 안내한다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await page.locator('#gate-select-LG-01').click();
    await page.locator('#liq-remove-1').click();
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const l = m.state.data.liqs[1];
      if (l) l.st = 'Removed';
    }, M);
    await page.locator('#lr').fill('Agreement ended');
    await page.locator('#lr-submit').click();
    assert.equal(await modalCount(page), 0);
    assert.equal(await toastText(page), 'Changed by another action. Try again.');
    const d = await snap(page);
    assert.equal(d.requests.length, 1);
    assert.equal(d.seq.req, 13);
    assert.equal(d.audit.length, 0);
    assert.deepEqual(errors, []);
  });
});

test('AC24: Cancel · ✕ · Esc는 요청 없이 모달을 닫는다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await page.locator('#gate-select-LG-01').click();
    const openers = ['#gate-add-liquidator', '#liq-remove-1'];
    for (const o of openers) {
      for (const close of ['cancel', 'x', 'esc']) {
        await page.locator(o).click();
        if (o === '#gate-add-liquidator') {
          await page.locator('#la').fill('0x1');
          await page.locator('#ld').fill('a.pdf');
        } else await page.locator('#lr').fill('r');
        if (close === 'cancel') await page.locator('#modal-root [data-modal="cancel"]').click();
        else if (close === 'x') await page.locator('#modal-root .x').click();
        else await page.keyboard.press('Escape');
        assert.equal(await modalCount(page), 0, `${o} ${close}`);
        assert.equal(await activeId(page), o.slice(1), `${o} ${close}`);
      }
    }
    const d = await snap(page);
    assert.equal(d.requests.length, 1);
    assert.equal(d.seq.req, 13);
    assert.equal(d.audit.length, 0);
    assert.deepEqual(errors, []);
  });
});

test('AC43: la · ld의 Enter는 아무 동작 없음, lr의 Enter는 줄바꿈. 바깥 클릭으로 닫히지 않는다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await page.locator('#gate-select-LG-01').click();
    await page.locator('#gate-add-liquidator').click();
    await page.locator('#la').fill('0x1');
    await page.locator('#ld').fill('a.pdf');
    await page.locator('#la').press('Enter');
    await page.locator('#ld').press('Enter');
    assert.equal(await modalCount(page), 1);
    assert.equal((await snap(page)).requests.length, 1);
    await page.mouse.click(5, 5);
    assert.equal(await modalCount(page), 1);
    await page.keyboard.press('Escape');
    await page.locator('#liq-remove-1').click();
    await page.locator('#lr').type('a');
    await page.locator('#lr').press('Enter');
    await page.locator('#lr').type('b');
    assert.equal(await page.locator('#lr').inputValue(), 'a\nb');
    assert.equal(await modalCount(page), 1);
    assert.equal((await snap(page)).requests.length, 1);
    assert.deepEqual(errors, []);
  });
});

test('AC42: la · ld · lr은 500자를 넘게 입력되지 않는다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await page.locator('#gate-select-LG-01').click();
    await page.locator('#gate-add-liquidator').click();
    const long = 'x'.repeat(520);
    for (const id of ['#la', '#ld']) {
      await page.locator(id).fill('');
      await page.locator(id).pressSequentially(long.slice(0, 505), { delay: 0 });
      assert.equal((await page.locator(id).inputValue()).length, 500, id);
    }
    await page.keyboard.press('Escape');
    await page.locator('#liq-remove-1').click();
    await page.locator('#lr').pressSequentially(long.slice(0, 505), { delay: 0 });
    assert.equal((await page.locator('#lr').inputValue()).length, 500);
    assert.deepEqual(errors, []);
  });
});

test('AC44 EX21: Registered가 아닌 Liquidator 게이트 카드에는 [+ Add liquidator] · [Remove]가 없다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await mutate(page, ADD_LG02('Pending'));
    await page.locator('#gate-select-LG-02').click();
    assert.equal(await page.locator('#view .gate-members h2').innerText(), 'Members · DAP Liquidator Gate 02');
    assert.equal(await page.locator('#gate-add-liquidator').count(), 0);
    assert.equal(await page.locator('#view .gate-members button').count(), 0);
    assert.deepEqual(errors, []);
  });
});

test('AC27 AC45 EX22 EX24: LG-02 카드에서 Liquidator B를 해제하면 제목은 LG-02, 요청 대상은 LG-01', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await mutate(page, ADD_LG02('Registered'));
    await page.locator('#gate-select-LG-02').click();
    await page.locator('#liq-remove-2').click();
    assert.equal(await modalTitle(page), 'Remove liquidator · DAP Liquidator Gate 02');
    await page.locator('#lr').fill('Agreement ended');
    await page.locator('#lr-submit').click();
    const d = await snap(page);
    assert.equal(d.requests[0]?.['target'], 'DAP Liquidator Gate 01');
    assert.deepEqual(d.requests[0]?.['payload'], { addr: '0x77ab…e012', gate: 'LG-01' });
    assert.equal(d.audit[0]?.['target'], 'DAP Liquidator Gate 01');
    assert.deepEqual(errors, []);
  });
});

test('AC36: appr · co 역할도 세 조작을 막힘 없이 쓴다', async () => {
  for (const role of ['appr', 'co']) {
    await withApp({ hash: GATES }, async ({ page, errors }) => {
      await page.locator('#role').selectOption(role);
      await page.locator('#view [data-tab="Gates"]').click().catch(() => undefined);
      await page.locator('#gate-retry-sync').click();
      assert.ok((await toastText(page)).endsWith('in sync'));
      await page.locator('#gate-select-LG-01').click();
      await page.locator('#gate-add-liquidator').click();
      await page.locator('#la').fill('0x1');
      await page.locator('#ld').fill('a.pdf');
      await page.locator('#al-submit').click();
      await page.locator('#liq-remove-1').click();
      await page.locator('#lr').fill('r');
      await page.locator('#lr-submit').click();
      const d = await snap(page);
      assert.deepEqual(d.requests.slice(0, 2).map((r) => [r['type'], r['by']]), [
        ['liq_remove', role],
        ['liq_add', role],
      ]);
      assert.equal(d.audit.length, 3);
      assert.deepEqual(errors, []);
    });
  }
});
