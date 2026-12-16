// EARN-004 스펙 변경(Q36~Q47 답변 반영) E2E 테스트. 낡은 Edit 버튼, 열린 모달 닫기, Export CSV 반복, 감사 기록 패널, 400px 줄바꿈, 큰 Min Deposit을 실제 브라우저로 본다.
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
const reqState = (page: Page): Promise<{ n: number; seq: number; first: string }> =>
  page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    return { n: m.state.data.requests.length, seq: m.state.data.seq.req, first: m.state.data.requests[0]?.id ?? '' };
  }, M);

async function openEdit(page: Page): Promise<void> {
  await page.locator('#vault-edit').click();
  await page.waitForSelector('#modal-root .modal');
}

type Change = 'gone' | 'locked';

/** 화면을 다시 그리지 않고 데이터만 바꾼다. */
async function changeData(page: Page, kind: Change): Promise<void> {
  await page.evaluate(
    async ([u, k]) => {
      const m = (await import(u)) as Mod;
      if (k === 'gone') {
        m.state.data.vaults = m.state.data.vaults.filter((v) => v.id !== 'VLT-001');
      } else {
        const base = m.state.data.requests[0];
        if (!base) throw new Error('예시 요청 없음');
        m.state.data.requests.unshift({ ...base, id: 'REQ-X', target: 'VLT-001', status: 'In Review' });
      }
    },
    [M, kind] as const,
  );
}

async function markHead(page: Page): Promise<void> {
  await page.locator('#view h1').evaluate((e) => {
    (e as HTMLElement).dataset['old'] = '1';
  });
}
const headMarked = (page: Page): Promise<boolean> => page.locator('#view h1').evaluate((e) => (e as HTMLElement).dataset['old'] === '1');

test('AC51 AC62 (Q40): 모달이 열린 사이 볼트가 없어지거나 잠긴 뒤 Cancel, ✕, Esc로 닫으면 요청 없이 닫고 다시 그리지 않으며 포커스는 Edit', async () => {
  const closers: Array<[string, (p: Page) => Promise<void>]> = [
    ['Cancel', (p) => p.locator('#modal-root [data-modal="cancel"]').click()],
    ['✕', (p) => p.locator('#modal-root [data-modal="close"]').click()],
    ['Esc', (p) => p.keyboard.press('Escape')],
  ];
  for (const kind of ['gone', 'locked'] as const) {
    for (const [name, close] of closers) {
      await withApp({ hash: '/vault/VLT-001' }, async ({ page, errors }) => {
        await openEdit(page);
        await markHead(page);
        await changeData(page, kind);
        const before = await reqState(page);
        await close(page);
        assert.equal(await modalOpen(page), false, `${kind} ${name}`);
        assert.deepEqual(await reqState(page), before, `${kind} ${name}`);
        assert.equal(before.seq, 13);
        // 다시 그리지 않았다: 같은 H1 요소, 배너와 not found 안내가 없다.
        assert.equal(await headMarked(page), true, `${kind} ${name}`);
        assert.equal(await page.locator('#view .banner.warn').count(), 0);
        assert.equal(await page.locator('#view .notfound').count(), 0);
        assert.equal(await activeId(page), 'vault-edit', `${kind} ${name}`);
        assert.deepEqual(errors, []);
      });
    }
  }
});

test('AC61 (Q40): 화면을 그린 뒤 볼트가 없어졌으면 활성으로 보이는 Edit을 눌러도 모달을 열지 않고 not found 안내를 다시 그린다', async () => {
  await withApp({ hash: '/vault/VLT-001' }, async ({ page, errors }) => {
    await changeData(page, 'gone');
    assert.equal(await page.locator('#vault-edit').isEnabled(), true);
    await page.locator('#vault-edit').click();
    assert.equal(await modalOpen(page), false);
    assert.equal(await page.locator('#view .notfound p').innerText(), 'Vault VLT-001 not found');
    assert.deepEqual(await reqState(page), { n: 1, seq: 13, first: 'REQ-L-0012' });
    assert.deepEqual(errors, []);
  });
});

test('AC61 (Q40): 화면을 그린 뒤 잠겼으면 활성으로 보이는 Edit을 눌러도 모달을 열지 않고 배너와 잠금을 다시 그린다', async () => {
  await withApp({ hash: '/vault/VLT-001' }, async ({ page, errors }) => {
    await changeData(page, 'locked');
    assert.equal(await page.locator('#vault-edit').isEnabled(), true);
    await page.locator('#vault-edit').click();
    assert.equal(await modalOpen(page), false);
    assert.match(await page.locator('#view .banner.warn').innerText(), /^Pending REQ-X · .* — edits locked until it is resolved$/);
    for (const id of ['#vault-edit', '#vault-exposed', '#vault-newdep']) assert.equal(await page.locator(id).isDisabled(), true);
    assert.equal(await page.locator('#vault-csv').isEnabled(), true);
    assert.deepEqual(errors, []);
  });
});

test('AC63 (Q43): 토스트 "CSV exported"가 보이는 동안 Export CSV를 다시 누르면 막지 않고 토스트를 다시 보인다', async () => {
  await withApp({ hash: '/vault/VLT-001' }, async ({ page, errors }) => {
    await page.locator('#vault-csv').click();
    assert.equal(await toastText(page), 'CSV exported');
    await page.waitForTimeout(2000);
    assert.equal(await page.locator('#vault-csv').isEnabled(), true);
    await page.locator('#vault-csv').click();
    assert.equal(await toastText(page), 'CSV exported');
    // 첫 토스트의 표시 시간이 지나도 다시 보인 토스트가 남아 있다.
    await page.waitForTimeout(2000);
    assert.equal(await toastText(page), 'CSV exported');
    assert.equal(await page.locator('.toast').count(), 1);
    assert.deepEqual(errors, []);
  });
});

test('AC56 (Q44): 감사 기록 패널이 닫혀 있으면 요청을 만들어도 패널을 열지 않고 기록만 남긴다', async () => {
  await withApp({ hash: '/vault/VLT-001' }, async ({ page, errors }) => {
    assert.equal(await page.locator('#audit-panel').count(), 0);
    await openEdit(page);
    await page.locator('#en').fill('Vault X');
    await page.locator('#em').fill('20000');
    await page.locator('#vault-edit-submit').click();
    assert.equal(await toastText(page), 'REQ-L-0013 created — waiting in Approvals › Lending');
    assert.equal(await page.locator('#audit-panel').count(), 0);
    assert.equal(await page.locator('#audit-btn').getAttribute('aria-expanded'), 'false');
    const a = await page.evaluate(async (u) => ((await import(u)) as Mod).state.data.audit[0], M);
    assert.equal(a?.action, 'Request created · Vault change');
    assert.equal(a?.target, 'VLT-001');
    assert.equal(a?.reason, 'Hanwha Earn Vault · name Vault X · min 20,000');
    // 나중에 패널을 열면 새 기록이 보인다.
    await page.locator('#audit-btn').click();
    assert.match(await page.locator('#audit-list').innerText(), /^Request created · Vault change · VLT-001/);
    assert.deepEqual(errors, []);
  });
});

test('AC64 (Q45): 폭 400px에서 머리 아래 줄의 긴 주소가 줄바꿈되어 본문이 가로로 스크롤되지 않는다', async () => {
  await withApp({ hash: '/vault/VLT-001', width: 400 }, async ({ page, errors }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const v = m.state.data.vaults.find((x) => x.id === 'VLT-001');
      if (!v) throw new Error('VLT-001 없음');
      v.addr = `0x${'a'.repeat(120)}`;
      m.refresh();
    }, M);
    const r = await page.evaluate(() => {
      const sub = document.querySelector<HTMLElement>('#view .page-head .sub');
      const mono = sub?.querySelector<HTMLElement>('.mono');
      return {
        over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        subOver: sub ? sub.scrollWidth - sub.clientWidth : -1,
        monoLines: mono ? mono.getClientRects().length : 0,
        wrap: sub ? getComputedStyle(sub).overflowWrap : '',
      };
    });
    assert.ok(r.over <= 0, `문서 가로 넘침 ${r.over}`);
    assert.ok(r.subOver <= 0, `아래 줄 넘침 ${r.subOver}`);
    assert.ok(r.monoLines > 1, '주소가 여러 줄로 나뉜다');
    assert.equal(r.wrap, 'anywhere');
    assert.deepEqual(errors, []);
  });
});

test('AC64 (Q45): 머리 아래 줄 줄바꿈은 FND-001 머리를 쓰는 다른 화면의 아래 줄에도 적용된다', async () => {
  await withApp({ hash: '/dashboard', width: 400 }, async ({ page, errors }) => {
    const wrap = await page.evaluate(() => {
      const sub = document.querySelector<HTMLElement>('#view .page-head .sub');
      return sub ? getComputedStyle(sub).overflowWrap : '';
    });
    assert.equal(wrap, 'anywhere');
    assert.deepEqual(errors, []);
  });
});

test('AC58 EX43 (Q36): 브라우저에서 16자리를 넘는 정수와 아주 큰 값을 제출해도 요청이 만들어진다', async () => {
  const cases: Array<[string, number, string]> = [
    ['12345678901234567890', 12345678901234567000, 'Hanwha Earn Vault · name Vault X · min 12,345,678,901,234,567,000'],
    [`1${'0'.repeat(400)}`, Infinity, 'Hanwha Earn Vault · name Vault X · min ∞'],
  ];
  for (const [min, value, summary] of cases) {
    await withApp({ hash: '/vault/VLT-001' }, async ({ page, errors }) => {
      await openEdit(page);
      assert.equal(await page.locator('#em').getAttribute('maxlength'), null);
      await page.locator('#en').fill('Vault X');
      await page.locator('#em').fill(min);
      assert.equal(await page.locator('#em').inputValue(), min);
      await page.locator('#vault-edit-submit').click();
      assert.equal(await modalOpen(page), false);
      const r = await page.evaluate(async (u) => {
        const m = (await import(u)) as Mod;
        const q = m.state.data.requests[0];
        const v = (q?.payload as Readonly<Record<string, unknown>> | undefined)?.['min'];
        return { id: q?.id, summary: q?.summary, inf: v === Infinity, min: typeof v === 'number' && Number.isFinite(v) ? v : null, seq: m.state.data.seq.req };
      }, M);
      assert.equal(r.id, 'REQ-L-0013');
      assert.equal(r.summary, summary);
      assert.equal(r.seq, 14);
      if (value === Infinity) assert.equal(r.inf, true);
      else assert.equal(r.min, value);
      assert.deepEqual(errors, []);
    });
  }
});

test('AC31 EX44 (Q37): 전각 숫자 Min Deposit은 "Enter a positive amount"로 거절하고 모달과 입력을 유지한다', async () => {
  await withApp({ hash: '/vault/VLT-001' }, async ({ page, errors }) => {
    await openEdit(page);
    await page.locator('#en').fill('Vault X');
    await page.locator('#em').fill('２００００');
    await page.locator('#vault-edit-submit').click();
    assert.equal(await toastText(page), 'Enter a positive amount');
    assert.equal(await modalOpen(page), true);
    assert.equal(await page.locator('#em').inputValue(), '２００００');
    assert.equal(await activeId(page), 'em');
    assert.deepEqual(await reqState(page), { n: 1, seq: 13, first: 'REQ-L-0012' });
    assert.deepEqual(errors, []);
  });
});

test('AC59 EX45 (Q38): Edit 모달의 em에 미리 채운 값은 지수 표기 없는 십진 글자', async () => {
  const cases: Array<[number, string]> = [
    [1e21, '1000000000000000000000'],
    [0, '0'],
    [-5, '-5'],
  ];
  for (const [min, want] of cases) {
    await withApp({ hash: '/vault/VLT-001' }, async ({ page, errors }) => {
      await page.evaluate(
        async ([u, n]) => {
          const m = (await import(u)) as Mod;
          const v = m.state.data.vaults.find((x) => x.id === 'VLT-001');
          if (!v) throw new Error('VLT-001 없음');
          v.min = n;
          m.refresh();
        },
        [M, min] as const,
      );
      await openEdit(page);
      assert.equal(await page.locator('#em').inputValue(), want);
      assert.deepEqual(errors, []);
    });
  }
});
