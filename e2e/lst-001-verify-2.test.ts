// LST-001 검증 담당 E2E(보강 1차). 스펙 보강으로 정해진 AC36~AC39, EX37~EX39를 실제 브라우저 DOM과 계산된 스타일로 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App, type OpenOptions } from './helpers.ts';

type Mod = typeof import('../web/app.ts');
const M = '/dist/app.js';

async function withApp(opts: OpenOptions, fn: (app: App) => Promise<void>): Promise<void> {
  const app = await openApp(opts);
  await app.page.evaluate('globalThis.__name = globalThis.__name || ((f) => f);');
  try {
    await fn(app);
  } finally {
    await app.close();
  }
}

/** EX11(BUIDL 제거 대기)과 EX2(대기 settings 요청 하나 더)를 데이터에 더하고 다시 그린다. */
async function addPending(page: Page): Promise<void> {
  await page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    const reqs = m.state.data.requests as unknown as Array<Record<string, unknown>>;
    reqs.push({ id: 'REQ-L-0013', type: 'settings', target: 'Fees', summary: 'Borrower Fee 0.50% → 0.60%', status: 'In Review' });
    reqs.push({ id: 'REQ-L-0015', type: 'collat_remove', target: 'BUIDL', summary: 'Remove BUIDL', payload: { a: 'BUIDL' }, status: 'In Review' });
    m.refresh();
  }, M);
}

test('AC37: 메뉴로 연 화면에서 네 카드는 같은 부모를 둔 형제 section이고 서로 들어가지 않는다(대기 배너·제거 대기 포함)', async () => {
  await withApp({}, async ({ page, errors }) => {
    await page.locator('#nav a', { hasText: 'Lending Settings' }).click();
    for (const pending of [false, true]) {
      if (pending) await addPending(page);
      const r = await page.evaluate(() => {
        const secs = [...document.querySelectorAll('#view section')];
        return {
          titles: secs.map((s) => (s.querySelector('h2') as HTMLElement | null)?.innerText ?? ''),
          sameParent: secs.every((s) => s.parentElement === secs[0]?.parentElement),
          nested: secs.some((s) => s.parentElement?.closest('section') !== null),
          inView: secs.every((s) => s.closest('#view') !== null),
        };
      });
      assert.deepEqual(
        r.titles.map((t) => t.replace(/ · \d+$/, '')),
        ['Approved collateral', 'Fees', 'Minimums', 'Change history'],
        String(pending),
      );
      assert.equal(r.sameParent, true);
      assert.equal(r.nested, false);
      assert.equal(r.inView, true);
    }
    assert.deepEqual(errors, []);
  });
});

test('AC38 EX38 EX39: 실제 화면의 버튼 id, data-action, data-value. 제거 대기 행은 버튼 없이 순번을 차지한다', async () => {
  await withApp({ hash: '/settings' }, async ({ page, errors }) => {
    const read = (): Promise<string[][]> =>
      page.locator('#view button').evaluateAll((bs) => bs.map((b) => [b.id, b.getAttribute('data-action') ?? '', b.getAttribute('data-value') ?? '', (b as HTMLElement).innerText.trim()]));
    assert.deepEqual(await read(), [
      ['lst-request-change', 'lst-request-change', '', 'Request change'],
      ['lst-add-collateral', 'lst-add-collateral', '', '+ Add collateral'],
      ['lst-remove-1', 'lst-remove-collateral', 'ACRED', 'Remove'],
      ['lst-remove-2', 'lst-remove-collateral', 'BUIDL', 'Remove'],
      ['lst-remove-3', 'lst-remove-collateral', 'tAAPL', 'Remove'],
    ]);
    assert.equal(await page.locator('#lst-request-change').getAttribute('data-value'), null);
    assert.equal(await page.locator('#lst-add-collateral').getAttribute('data-value'), null);
    await addPending(page);
    assert.deepEqual(
      (await read()).filter((b) => b[3] === 'Remove'),
      [
        ['lst-remove-1', 'lst-remove-collateral', 'ACRED', 'Remove'],
        ['lst-remove-3', 'lst-remove-collateral', 'tAAPL', 'Remove'],
      ],
    );
    assert.equal(await page.locator('#lst-remove-2').count(), 0);
    assert.deepEqual(errors, []);
  });
});

test('AC39: Fees 표 Charged on·Paid by, 이력 표 Change·Applies from 칸만 줄바꿈되고 최소 폭 140px', async () => {
  for (const width of [1280, 400]) {
    await withApp({ hash: '/settings', width }, async ({ page, errors }) => {
      const cells = await page.evaluate(() =>
        [...document.querySelectorAll('#view section')].flatMap((s, si) =>
          [...s.querySelectorAll('tbody tr')].flatMap((tr) =>
            [...tr.querySelectorAll('td')].map((td, ci) => {
              const cs = getComputedStyle(td);
              return { si, ci, ws: cs.whiteSpace, mw: cs.minWidth, w: td.getBoundingClientRect().width };
            }),
          ),
        ),
      );
      assert.ok(cells.length > 0);
      // 카드 순서: 0 승인 담보, 1 Fees, 3 Change history
      const wraps = (si: number, ci: number): boolean => (si === 1 && (ci === 2 || ci === 3)) || (si === 3 && (ci === 3 || ci === 6));
      for (const c of cells) {
        const ctx = `${width} card${c.si} col${c.ci + 1}`;
        if (wraps(c.si, c.ci)) {
          assert.equal(c.ws, 'normal', ctx);
          assert.equal(c.mw, '140px', ctx);
          assert.ok(c.w >= 140, `${ctx} 폭 ${c.w}`);
        } else {
          assert.equal(c.ws, 'nowrap', ctx);
        }
      }
      assert.deepEqual(errors, []);
    });
  }
});

test('AC39: Fee recipient, Wallet, Min Borrow Amount, Min Lend Amount는 Dashboard와 같은 kv-row 줄(같은 계산 스타일)이다', async () => {
  await withApp({ hash: '/settings' }, async ({ page, errors }) => {
    const style = (sel: string): Promise<string[][]> =>
      page.locator(sel).evaluateAll((rows) =>
        rows.map((r) => {
          const k = r.querySelector(':scope > .k') as HTMLElement;
          const v = r.querySelector(':scope > .v') as HTMLElement;
          const cs = getComputedStyle(r);
          return [k.innerText, cs.display, cs.justifyContent, getComputedStyle(k).color, getComputedStyle(v).fontWeight, (r.parentElement as HTMLElement).className];
        }),
      );
    const mine = await style('#view .kv-row');
    assert.deepEqual(
      mine.map((x) => x[0]),
      ['Fee recipient', 'Wallet', 'Min Borrow Amount', 'Min Lend Amount'],
    );
    await page.evaluate(() => (location.hash = '#/dashboard'));
    await page.waitForTimeout(50);
    const dash = await style('#view .kv-row');
    assert.ok(dash.length > 0);
    const shape = (x: string[]): string[] => x.slice(1);
    for (const x of mine) assert.deepEqual(shape(x), shape(dash[0] ?? []), x[0]);
    assert.deepEqual(errors, []);
  });
});

test('AC36 EX37: lenderFee -0.001, minBorrow -0.4이면 화면에 "-0.00%"(not charged 없음), "-0 USDC"', async () => {
  await withApp({ hash: '/settings' }, async ({ page, errors }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const g = m.state.data.globals as unknown as Record<string, number>;
      g['lenderFee'] = -0.001;
      g['minBorrow'] = -0.4;
      m.refresh();
    }, M);
    assert.deepEqual(await page.locator('#view .lst-fees tbody tr td:nth-child(2)').allInnerTexts(), ['0.50%', '-0.00%']);
    assert.match(await page.locator('#view .lst-mins').innerText(), /Min Borrow Amount\s*-0 USDC/);
    assert.deepEqual(errors, []);
  });
});
