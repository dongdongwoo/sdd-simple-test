// MKT-006 스펙 변경(Q22~Q26 "현재 구현대로") E2E 테스트. AC18(IME 조합 중 주소 입력), AC48(누르는 순간 다시 판정한 뒤의 화면),
// AC49(lp의 열기 · 제출 거절), AC50(모달 안 배치)을 실제 브라우저로 본다.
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
const modalCount = (page: Page): Promise<number> => page.locator('#modal-root .modal').count();
const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');
const submitOff = (page: Page): Promise<boolean> => page.locator('#rg-submit').isDisabled();
const whyTexts = (page: Page): Promise<string[]> => page.locator('#modal-root .mf .why').allInnerTexts();

async function snap(page: Page): Promise<string> {
  return page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    const d = m.state.data;
    return JSON.stringify({ requests: d.requests, audit: d.audit, seq: d.seq, gates: d.gates });
  }, M);
}
async function open(page: Page): Promise<void> {
  await page.locator('#gate-register').click();
  await page.waitForSelector('#rg-kind');
}
async function readAddr(page: Page, addr: string): Promise<void> {
  await page.locator('#rg-addr').fill(addr);
  await page.locator('#rg-read').click();
}
/** 화면을 다시 그리지 않고 역할 값만 바꾼다(lp는 Markets에 들어올 수 없어 이렇게만 이 경로를 부를 수 있다). */
async function setRoleRaw(page: Page, role: string): Promise<void> {
  await page.evaluate(
    async ([u, r]) => {
      const m = (await import(u as string)) as Mod;
      (m.state as { role: string }).role = r as string;
    },
    [M, role],
  );
}

test('AC18: 주소 칸에서 IME 조합 중인 input에도 읽기 결과가 바로 지워지고 제출이 비활성이 된다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await open(page);
    await readAddr(page, '0xE62B');
    assert.equal(await submitOff(page), false);
    await page.evaluate(() => {
      const box = document.getElementById('rg-addr') as HTMLInputElement;
      box.focus();
      box.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
      box.value = box.value + 'ㄱ';
      box.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }));
    });
    assert.equal(await submitOff(page), true);
    assert.deepEqual(await whyTexts(page), ['Read from chain first']);
    assert.equal(await activeId(page), 'rg-addr');
    // 조합이 끝나도 읽기 결과는 다시 생기지 않는다.
    await page.evaluate(() => {
      document.getElementById('rg-addr')?.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }));
    });
    assert.equal(await submitOff(page), true);
    assert.deepEqual(errors, []);
  });
});

test('AC48: 활성으로 그려진 뒤 input 이벤트 없이 이름을 "   "로 바꾸고 누르면 요청 · 토스트 없이 버튼 줄만 다시 그리고 포커스는 rg-addr', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    const before = await snap(page);
    await open(page);
    await readAddr(page, '0xE62B');
    assert.equal(await submitOff(page), false);
    assert.deepEqual(await whyTexts(page), []);
    await page.evaluate(() => {
      (document.getElementById('rg-name') as HTMLInputElement).value = '   ';
    });
    await page.locator('#rg-submit').click();
    assert.equal(await snap(page), before);
    assert.equal(await page.locator('#toast').count(), 0);
    assert.equal(await modalCount(page), 1);
    assert.equal(await submitOff(page), true);
    assert.deepEqual(await whyTexts(page), ['Enter a gate name']);
    assert.equal(await activeId(page), 'rg-addr');
    // 입력 칸 값은 그대로다(버튼 줄만 다시 그림).
    assert.equal(await page.locator('#rg-addr').inputValue(), '0xe62b…91d0');
    assert.equal(await page.locator('#rg-name').inputValue(), '   ');
    assert.deepEqual(errors, []);
  });
});

test('AC48: 키보드(Enter)로 눌러도 같다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    const before = await snap(page);
    await open(page);
    await readAddr(page, '0xE62B');
    await page.evaluate(() => {
      (document.getElementById('rg-name') as HTMLInputElement).value = '';
    });
    await page.locator('#rg-submit').focus();
    await page.keyboard.press('Enter');
    assert.equal(await snap(page), before);
    assert.equal(await page.locator('#toast').count(), 0);
    assert.equal(await modalCount(page), 1);
    assert.equal(await submitOff(page), true);
    assert.deepEqual(await whyTexts(page), ['Enter a gate name']);
    assert.equal(await activeId(page), 'rg-addr');
    assert.deepEqual(errors, []);
  });
});

test('AC49: 역할이 lp면 [+ Register gate]를 눌러도 모달이 열리지 않는다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    const before = await snap(page);
    await setRoleRaw(page, 'lp');
    await page.locator('#gate-register').click();
    assert.equal(await modalCount(page), 0);
    assert.equal(await page.locator('#rg-kind').count(), 0);
    assert.equal(await snap(page), before);
    assert.deepEqual(errors, []);
  });
});

test('AC49: 역할이 lp로 바뀐 채 제출하면 denied로 거절되어 데이터가 그대로이고 사유 글자가 없다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    const before = await snap(page);
    await open(page);
    await readAddr(page, '0xE62B');
    await setRoleRaw(page, 'lp');
    await page.locator('#rg-submit').click();
    assert.equal(await snap(page), before);
    assert.equal(await page.locator('#toast').count(), 0);
    assert.deepEqual(await whyTexts(page), []);
    assert.deepEqual(errors, []);
  });
});

test('AC50: rg-kind · rg-name은 rg-fields 안, 주소 입력과 [Read from chain]은 같은 rg-addr 줄, 그 아래 명단 기준 · Vault 안내 · 버튼 줄 순서', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await open(page);
    for (const k of ['Enter', 'Vault', 'Liquidator']) {
      await page.locator('#rg-kind').selectOption(k);
      const r = await page.evaluate(() => {
        const m = document.querySelector('#modal-root .modal') as HTMLElement;
        const fields = m.querySelector('.rg-fields');
        const row = m.querySelector('div.rg-addr');
        const basis = m.querySelector('.rg-basis');
        const vault = m.querySelector('#rg-vault');
        const foot = m.querySelector('#rg-foot');
        const after = (a: Element | null, b: Element | null): boolean =>
          !!a && !!b && (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
        return {
          fieldsCount: m.querySelectorAll('.rg-fields').length,
          rowCount: m.querySelectorAll('div.rg-addr').length,
          kindIn: !!fields?.contains(document.getElementById('rg-kind')),
          nameIn: !!fields?.contains(document.getElementById('rg-name')),
          addrIn: !!row?.contains(document.getElementById('rg-addr')),
          readIn: !!row?.contains(document.getElementById('rg-read')),
          basisText: basis?.textContent ?? '',
          vaultText: vault?.textContent ?? '',
          order: after(fields, row) && after(row, basis) && after(basis, vault) && after(vault, foot),
          footHasSubmit: !!foot?.contains(document.getElementById('rg-submit')),
          sameLine: ((): boolean => {
            const a = (document.getElementById('rg-addr') as HTMLElement).getBoundingClientRect();
            const b = (document.getElementById('rg-read') as HTMLElement).getBoundingClientRect();
            return b.left >= a.right && b.top < a.bottom && a.top < b.bottom;
          })(),
        };
      });
      assert.equal(r.fieldsCount, 1, k);
      assert.equal(r.rowCount, 1, k);
      assert.ok(r.kindIn && r.nameIn, k);
      assert.ok(r.addrIn && r.readIn, k);
      assert.ok(r.order, k);
      assert.ok(r.footHasSubmit, k);
      assert.ok(r.sameLine, k);
      assert.ok(r.basisText.startsWith('List basis follows the type'), k);
      assert.equal(r.vaultText.includes('After approval, send the contract address'), k === 'Vault', k);
    }
    assert.deepEqual(errors, []);
  });
});
