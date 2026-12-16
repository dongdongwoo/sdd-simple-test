// EARN-001 검증 E2E 2(검증 담당, 보강 차수 1). 스펙 보강으로 정해진 AC47, AC48, AC49를 실제 Chrome에서 본다.
// (개발 담당 E2E는 AC47–AC49를 단위 테스트로만 본다.)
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

const h2 = (page: Page): Promise<string> => page.locator('#view .results h2').innerText();
const rowIds = (page: Page): Promise<string[]> => page.locator('#view tbody tr.click').evaluateAll((rs) => rs.map((r) => (r as HTMLElement).dataset['value'] ?? ''));

test('AC48 6장 선택지에서 빠진 값 행: 고른 Curator가 데이터에서 빠진 뒤 다시 그리면 선택 상자는 All이고 거르지 않는다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const base = m.state.data.vaults[0];
      if (!base) throw new Error('볼트 없음');
      m.state.data.vaults.push({ ...base, id: 'VLT-003', name: 'Third', curator: 'Gauntlet' });
      m.refresh();
    }, M);
    await page.selectOption('#ecur', 'Gauntlet');
    assert.equal(await h2(page), 'Vaults · 1');
    // 데이터가 바뀌어 Gauntlet 볼트가 빠진 뒤 화면을 다시 그린다.
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      m.state.data.vaults = m.state.data.vaults.filter((v) => v.id !== 'VLT-003');
      m.refresh();
    }, M);
    assert.deepEqual(await page.locator('#ecur option').allInnerTexts(), ['All', 'Steakhouse']);
    assert.equal(await page.locator('#ecur').inputValue(), 'All');
    assert.equal(await h2(page), 'Vaults · 2');
    assert.deepEqual(await rowIds(page), ['VLT-001', 'VLT-002']);
    // 그 뒤 다른 필터를 바꿔도 Curator는 거르지 않는다(All과 같다).
    await page.selectOption('#eex', 'On');
    assert.equal(await h2(page), 'Vaults · 2');
    assert.deepEqual(errors, []);
  });
});

test('AC47 AC30: 스위치의 접근 이름은 "New deposits · id", "Exposed · id"이고 켜짐·꺼짐은 aria-checked로 알린다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const v = m.state.data.vaults[1];
      if (!v) throw new Error('VLT-002 없음');
      v.newDep = false;
      v.exposed = true;
      m.refresh();
    }, M);
    for (const [name, id, checked] of [
      ['New deposits · VLT-001', 'vdep-VLT-001', 'true'],
      ['Exposed · VLT-001', 'vexp-VLT-001', 'true'],
      ['New deposits · VLT-002', 'vdep-VLT-002', 'false'],
      ['Exposed · VLT-002', 'vexp-VLT-002', 'true'],
    ] as const) {
      const sw = page.getByRole('switch', { name, exact: true });
      assert.equal(await sw.count(), 1, name);
      assert.equal(await sw.getAttribute('id'), id, name);
      assert.equal(await sw.getAttribute('aria-checked'), checked, name);
    }
    assert.equal(await page.getByRole('switch').count(), 4);
    assert.deepEqual(errors, []);
  });
});

test('AC49 AC6: Status 체크박스는 이름 "Status"인 묶음(fieldset/legend) 안에 있고, 각 필터 컨트롤은 라벨 글자로 찾아진다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    const group = page.getByRole('group', { name: 'Status', exact: true });
    assert.equal(await group.count(), 1);
    assert.equal(await group.evaluate((e) => e.tagName), 'FIELDSET');
    assert.equal(await group.locator('legend').innerText(), 'Status');
    assert.deepEqual(await group.getByRole('checkbox').evaluateAll((cs) => cs.map((c) => c.id)), ['est-active', 'est-closed', 'est-deactivated']);
    for (const [label, id] of [
      ['Active', 'est-active'],
      ['Closed to New Deposits', 'est-closed'],
      ['Deactivated', 'est-deactivated'],
    ] as const) {
      const box = group.getByLabel(label, { exact: true });
      assert.equal(await box.getAttribute('id'), id, label);
      // 글자를 감싼 label 안에 있다: 글자를 누르면 체크된다.
      assert.equal(await box.evaluate((e) => e.parentElement?.tagName), 'LABEL', label);
    }
    await group.locator('label', { hasText: 'Deactivated' }).click();
    assert.equal(await page.locator('#est-deactivated').isChecked(), true);
    assert.equal(await h2(page), 'Vaults · 0');
    for (const [label, id] of [
      ['Vault ID / Name', 'eq'],
      ['Curator', 'ecur'],
      ['Exposed', 'eex'],
    ] as const) {
      const c = page.locator('#view .filters').getByLabel(label, { exact: true });
      assert.equal(await c.count(), 1, label);
      assert.equal(await c.getAttribute('id'), id, label);
      assert.equal(await page.locator(`#view label[for="${id}"]`).innerText(), label);
    }
    assert.deepEqual(errors, []);
  });
});
