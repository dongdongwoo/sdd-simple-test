// LST-003 스펙 변경(Q20~Q24 반영) E2E 테스트. AC50 · AC51 · AC52 · AC53 · AC54와 EX40 · EX41을 실제 브라우저로 본다.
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
  requests: Array<{ id: string; type: string; target: string; summary: string; payload: Record<string, unknown>; status: string }>;
  audit: unknown[];
  seq: { req: number };
}
async function snap(page: Page): Promise<Snap> {
  return page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    const d = m.state.data;
    return JSON.parse(JSON.stringify({ requests: d.requests, audit: d.audit, seq: d.seq })) as Snap;
  }, M);
}
const unchanged = { requests: 1, seq: 13, audit: 0 };
async function counts(page: Page): Promise<typeof unchanged> {
  const s = await snap(page);
  return { requests: s.requests.length, seq: s.seq.req, audit: s.audit.length };
}
const modalCount = (page: Page): Promise<number> => page.locator('#modal-root .modal').count();
const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');
const val = (page: Page, id: string): Promise<string> => page.locator(`#${id}`).inputValue();
const toastText = (page: Page): Promise<string> => page.locator('#toast').innerText();
const issuerReq = (page: Page): Promise<number> => page.locator('label[for="ci"] .req').count();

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
async function expectSelectState(page: Page, issuer: string): Promise<void> {
  assert.equal(await page.locator('#ct').inputValue(), '');
  assert.equal(await val(page, 'ci'), issuer);
  assert.equal(await page.locator('#ci').isDisabled(), false);
  assert.equal(await issuerReq(page), 0);
  assert.equal(await page.locator('#ca-issuer .why').count(), 0);
}

test('AC50 EX40: External → Select…에서 Issuer 글자가 남고, Select… Submit은 필수 칸 토스트, External로 되돌려 Submit하면 EX1 요청', async () => {
  await withApp({}, async ({ page, errors }) => {
    await openAdd(page);
    await fillEx1(page);
    await page.locator('#ct').selectOption('');
    await expectSelectState(page, 'Ondo');
    await page.locator('#ca-submit').click();
    assert.equal(await toastText(page), 'Fill in all required fields');
    assert.equal(await modalCount(page), 1);
    assert.deepEqual(await counts(page), unchanged);
    await page.locator('#ct').selectOption('External');
    assert.equal(await val(page, 'ci'), 'Ondo');
    assert.equal(await issuerReq(page), 1);
    await page.locator('#ca-submit').click();
    assert.equal(await modalCount(page), 0);
    const s = await snap(page);
    assert.equal(s.requests[0]?.id, 'REQ-L-0013');
    assert.equal(s.requests[0]?.summary, 'Add APLD · External · 35/40/45');
    assert.equal(s.requests[0]?.payload['issuer'], 'Ondo');
    assert.deepEqual(errors, []);
  });
});

test('AC50: DAP-issued → Select…에서는 빈 Issuer 칸이 활성으로 돌아온다', async () => {
  await withApp({}, async ({ page, errors }) => {
    await openAdd(page);
    await fillEx1(page);
    await page.locator('#ct').selectOption('DAP-issued');
    assert.equal(await page.locator('#ci').isDisabled(), true);
    await page.locator('#ct').selectOption('');
    await expectSelectState(page, '');
    assert.deepEqual(errors, []);
  });
});

test('AC51: Reason의 IME 조합 확정 Enter는 막지 않고 제출 · 닫기도 하지 않는다', async () => {
  await withApp({}, async ({ page, errors }) => {
    await openRemove(page, 2);
    await page.keyboard.type('a');
    const prevented = await page.locator('#cr').evaluate((e) => {
      const ev = new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true });
      e.dispatchEvent(ev);
      return ev.defaultPrevented;
    });
    assert.equal(prevented, false);
    assert.equal(await modalCount(page), 1);
    assert.equal(await val(page, 'cr'), 'a');
    assert.deepEqual(await counts(page), unchanged);
    assert.deepEqual(errors, []);
  });
});

test('AC52: Remove 모달이 열린 사이 담보가 Removed가 되거나 그 담보의 collat_remove가 검토 중이 되어도 제출은 요청을 만든다', async () => {
  await withApp({}, async ({ page, errors }) => {
    await openRemove(page, 2);
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const c = m.state.data.collat.find((x) => x.a === 'BUIDL');
      if (c) c.status = 'Removed';
    }, M);
    await page.locator('#cr').fill('Issuer terms ended');
    await page.locator('#cr-submit').click();
    assert.equal(await modalCount(page), 0);
    let s = await snap(page);
    assert.deepEqual(
      { id: s.requests[0]?.id, type: s.requests[0]?.type, target: s.requests[0]?.target, summary: s.requests[0]?.summary, payload: s.requests[0]?.payload },
      { id: 'REQ-L-0013', type: 'collat_remove', target: 'BUIDL', summary: 'Remove BUIDL · Issuer terms ended', payload: { a: 'BUIDL' } },
    );
    // 그 담보의 collat_remove가 검토 중이 된 경우(ACRED).
    await openRemove(page, 1);
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const d = m.state.data;
      // 바로 앞에 만든 BUIDL collat_remove 요청(REQ-L-0013)을 복사해 ACRED 검토 중 요청으로 넣는다.
      const r = structuredClone(d.requests[0]!);
      r.id = 'REQ-L-9999';
      r.target = 'ACRED';
      r.summary = 'Remove ACRED · x';
      r.payload.a = 'ACRED';
      d.requests.unshift(r);
    }, M);
    await page.locator('#cr').fill('Duplicate');
    await page.locator('#cr-submit').click();
    assert.equal(await modalCount(page), 0);
    s = await snap(page);
    assert.equal(s.requests[0]?.id, 'REQ-L-0014');
    assert.equal(s.requests[0]?.summary, 'Remove ACRED · Duplicate');
    assert.deepEqual(errors, []);
  });
});

test('AC53 EX41: 입력 검사에 걸리면 포커스는 누른 Submit for approval 버튼에 남는다', async () => {
  await withApp({}, async ({ page, errors }) => {
    await openAdd(page);
    // EX3: 순서 검사.
    await fillEx1(page);
    await page.locator('#cm').fill('40');
    await page.locator('#ca-submit').click();
    assert.equal(await toastText(page), 'Steps must increase: Max < Alert 1 < Alert 2');
    assert.equal(await activeId(page), 'ca-submit');
    // 필수 칸 · 범위 검사.
    await page.locator('#ca').fill('');
    await page.locator('#ca-submit').click();
    assert.equal(await toastText(page), 'Fill in all required fields');
    assert.equal(await activeId(page), 'ca-submit');
    await page.locator('#ca').fill('APLD');
    await page.locator('#cm').fill('0');
    // EX20: 범위 검사.
    await page.locator('#ca-submit').click();
    assert.equal(await toastText(page), 'LTV steps must be above 0% and below 100%');
    assert.equal(await activeId(page), 'ca-submit');
    await page.keyboard.press('Escape');
    // Remove: 빈 Reason.
    await openRemove(page, 2);
    await page.locator('#cr-submit').click();
    assert.equal(await toastText(page), 'Enter a reason');
    assert.equal(await activeId(page), 'cr-submit');
    assert.deepEqual(await counts(page), unchanged);
    assert.deepEqual(errors, []);
  });
});

function contrastOf(page: Page, selector: string): Promise<number> {
  const script = `(() => {
    const rgb = (s) => { const m = /rgba?\\(([^)]+)\\)/.exec(s); const p = (m ? m[1] : '0,0,0,0').split(',').map((x) => Number(x.trim())); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
    const f = (v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
    const lum = (c) => 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
    const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c[3] > 0) return c; } return [255, 255, 255, 1]; };
    const el = document.querySelector(${JSON.stringify(selector)});
    const a = lum(rgb(getComputedStyle(el).color));
    const b = lum(bgOf(el));
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  })()`;
  return page.evaluate(script) as Promise<number>;
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`AC54: "DAP-issued" 글자는 공통 .why 스타일이고 대비가 4.5:1 이상(${colorScheme})`, async () => {
    await withApp({ colorScheme }, async ({ page, errors }) => {
      await openAdd(page);
      await page.locator('#ct').selectOption('DAP-issued');
      await page.mouse.move(0, 0);
      const note = page.locator('#ca-issuer .why');
      assert.equal(await note.innerText(), 'DAP-issued');
      const style = await note.evaluate((e) => {
        const c = getComputedStyle(e);
        const ref = document.createElement('span');
        ref.className = 'why';
        document.body.appendChild(ref);
        const r = getComputedStyle(ref);
        const out = { color: c.color === r.color, size: c.fontSize === r.fontSize };
        ref.remove();
        return out;
      });
      assert.deepEqual(style, { color: true, size: true });
      const ratio = await contrastOf(page, '#ca-issuer .why');
      assert.ok(ratio >= 4.5, `${colorScheme} 대비 ${ratio.toFixed(2)}`);
      assert.deepEqual(errors, []);
    });
  });
}
