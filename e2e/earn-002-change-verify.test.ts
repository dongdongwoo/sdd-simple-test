// EARN-002 보강 차수 1 검증 E2E. 스펙 변경(Q24~Q29)으로 정해진 항목 중 개발 테스트가 보지 않은 갈래를 실제 Chrome에서 본다.
// AC47 (b)의 포커스, AC47 키보드 조작, AC49·AC16(Q28)을 화면 조작으로, AC30·AC42·5장 동작 이름을 실제 DOM으로 본다.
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

const activeKey = (page: Page): Promise<string> =>
  page.evaluate(() => {
    const e = document.activeElement;
    if (e === document.body) return 'BODY';
    return e?.id || e?.getAttribute('href') || e?.tagName || '';
  });
const modalOpen = (page: Page): Promise<boolean> => page.evaluate(() => document.querySelector('#modal-root .modal') !== null);
const toastText = (page: Page): Promise<string | null> => page.evaluate(() => document.getElementById('toast')?.textContent ?? null);

interface Snap {
  vaults: Array<{ id: string; newDep: boolean; exposed: boolean; status: string }>;
  requests: Array<Record<string, unknown>>;
  seq: number;
  audit: Array<Record<string, string>>;
  events: Record<string, string[][]>;
}
const snap = (page: Page): Promise<Snap> =>
  page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    const d = m.state.data;
    return JSON.parse(JSON.stringify({ vaults: d.vaults, requests: d.requests, seq: d.seq.req, audit: d.audit, events: d.vaultEvents })) as Snap;
  }, M);

/** 데이터를 직접 바꾼다(다시 그리지 않음: 화면을 그린 뒤 데이터가 바뀐 경우). */
async function mutate(page: Page, code: string): Promise<void> {
  await page.evaluate(
    async ([u, c]) => {
      const m = (await import(u as string)) as Mod;
      new Function('d', c as string)(m.state.data);
    },
    [M, code] as const,
  );
}

const REMOVE = (id: string): string => `d.vaults.splice(d.vaults.findIndex((v) => v.id === '${id}'), 1);`;
const LOCK = (id: string): string => `d.requests.unshift({ ...d.requests[0], id: 'REQ-X', type: 'vault_change', target: '${id}', status: 'In Review' });`;

// ---- AC47 (b): 없어진 볼트. 같은 id 요소도, 대체 위치도 없으면 포커스를 옮기지 않는다(R13) ----

test('AC47 (Q24) (b) R13 목록: 그린 뒤 없어진 볼트의 New deposits 스위치를 누르면 모달·토스트 없이 행이 사라지고 포커스는 옮겨지지 않는다(body)', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await mutate(page, REMOVE('VLT-001'));
    const before = await snap(page);
    await page.locator('#vdep-VLT-001').click();
    assert.equal(await modalOpen(page), false);
    assert.equal(await toastText(page), null);
    assert.deepEqual(await snap(page), before, '볼트 값, 요청, seq.req, 감사 기록, 볼트 이력 그대로');
    assert.equal(await page.locator('#view tr[data-value="VLT-001"]').count(), 0);
    assert.equal(await page.locator('#view tr[data-value="VLT-002"]').count(), 1, '다른 볼트 행은 남는다');
    assert.equal(await activeKey(page), 'BODY');
    assert.deepEqual(errors, []);
  });
});

test('AC47 (Q24) (b) R13 상세: 그린 뒤 없어진 볼트의 Exposed 버튼을 누르면 모달·토스트 없이 not found가 되고 포커스는 옮겨지지 않는다(Export CSV 없음)', async () => {
  await withApp({ hash: '/vault/VLT-002' }, async ({ page, errors }) => {
    await mutate(page, REMOVE('VLT-002'));
    const before = await snap(page);
    await page.locator('#vault-exposed').click();
    assert.equal(await modalOpen(page), false);
    assert.equal(await toastText(page), null);
    assert.deepEqual(await snap(page), before);
    assert.match(await page.locator('#view').innerText(), /VLT-002 not found/);
    assert.equal(await page.locator('#vault-csv').count(), 0);
    assert.equal(await activeKey(page), 'BODY');
    assert.equal(await page.evaluate(() => location.hash), '#/vault/VLT-002', '화면 주소는 그대로');
    assert.deepEqual(errors, []);
  });
});

// ---- AC47 (a): 키보드로 누른 경우도 같다(B13) ----

test('AC47 (Q24) (a) B13: 그린 뒤 잠긴 볼트의 스위치·상세 버튼에 포커스를 두고 Space를 누르면 모달·토스트 없이 대체 위치로 포커스가 간다', async () => {
  for (const sw of ['vdep', 'vexp']) {
    await withApp({ hash: '/earn' }, async ({ page, errors }) => {
      await mutate(page, LOCK('VLT-002'));
      const before = await snap(page);
      await page.locator(`#${sw}-VLT-002`).focus();
      await page.keyboard.press('Space');
      assert.equal(await modalOpen(page), false, sw);
      assert.equal(await toastText(page), null, sw);
      assert.deepEqual(await snap(page), before, sw);
      assert.equal(await page.locator(`#${sw}-VLT-002`).isDisabled(), true, sw);
      assert.equal(await activeKey(page), '#/vault/VLT-002', `${sw}: 같은 행의 볼트 id 링크`);
      assert.equal(await page.locator('#vdep-VLT-001').isDisabled(), false, '다른 볼트는 잠기지 않는다');
      assert.deepEqual(errors, []);
    });
  }
  for (const btn of ['vault-newdep', 'vault-exposed']) {
    await withApp({ hash: '/vault/VLT-002' }, async ({ page, errors }) => {
      await mutate(page, LOCK('VLT-002'));
      const before = await snap(page);
      await page.locator(`#${btn}`).focus();
      await page.keyboard.press('Space');
      assert.equal(await modalOpen(page), false, btn);
      assert.equal(await toastText(page), null, btn);
      assert.deepEqual(await snap(page), before, btn);
      assert.equal(await page.locator(`#${btn}`).isDisabled(), true, btn);
      assert.equal(await activeKey(page), 'vault-csv', `${btn}: Export CSV`);
      assert.deepEqual(errors, []);
    });
  }
});

// ---- AC49 (Q27): 화면에서 켜기 요청을 낼 때 id가 겹치면 다음 빈 번호 ----

test('AC49 (Q27) AC22 AC24: 화면에서 [Reopen] 요청을 낼 때 REQ-L-0013·0014가 이미 있으면 REQ-L-0015로 만들고 토스트도 그 id, seq.req는 16', async () => {
  await withApp({ hash: '/vault/VLT-001' }, async ({ page, errors }) => {
    await page.locator('#vault-newdep').click();
    await page.locator('.modal [data-modal="apply"]').click();
    assert.equal(await page.locator('#vault-newdep').innerText(), 'Reopen');
    // 볼트가 아닌 대상의 처리된 요청으로 둬서 잠금(R8)과 섞이지 않게 한다
    await mutate(
      page,
      "d.requests.unshift({ ...d.requests[0], id: 'REQ-L-0014', target: 'X-2', status: 'Approved' }, { ...d.requests[0], id: 'REQ-L-0013', target: 'X-1', status: 'Approved' });",
    );
    const before = await snap(page);
    assert.equal(before.seq, 13);
    await page.locator('#vault-newdep').click();
    await page.locator('#rs').fill('Incident resolved');
    await page.locator('#rs-submit').click();
    assert.equal(await modalOpen(page), false);
    assert.equal(await toastText(page), 'REQ-L-0015 created — waiting in Approvals › Lending');
    const after = await snap(page);
    assert.equal(after.requests.length, before.requests.length + 1);
    assert.equal(after.requests[0]?.['id'], 'REQ-L-0015');
    assert.equal(after.requests[0]?.['target'], 'VLT-001');
    assert.equal(after.requests.filter((r) => r['id'] === 'REQ-L-0015').length, 1);
    assert.equal(after.requests.filter((r) => r['id'] === 'REQ-L-0013').length, 1, '기존 REQ-L-0013은 하나 그대로');
    assert.equal(after.seq, 16);
    assert.equal(after.audit[0]?.['action'], 'Request created · Re-enable');
    assert.equal(after.audit[0]?.['reason'], 'Hanwha Earn Vault · New deposits ON · Incident resolved');
    assert.deepEqual(errors, []);
  });
});

// ---- AC16 (Q28): 화면 조작에서 감사 at과 볼트 이력 시각이 같은 값 ----

test('AC16 (Q28) AC15: 목록·상세에서 끄기를 [Apply now]로 반영하면 볼트 이력 맨 앞 시각이 같은 반영의 감사 기록 at과 같다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await page.locator('#vexp-VLT-002').click();
    await page.locator('.modal [data-modal="apply"]').click();
    await page.goto(page.url().replace(/#.*$/, '#/vault/VLT-001'));
    await page.locator('#vault-newdep').click();
    await page.locator('.modal [data-modal="apply"]').click();
    const s = await snap(page);
    assert.equal(s.audit.length, 2);
    const a1 = s.audit[0];
    const a2 = s.audit[1];
    assert.equal(a1?.['target'], 'VLT-001');
    assert.equal(a2?.['target'], 'VLT-002');
    assert.equal(s.events['VLT-001']?.[0]?.[0], a1?.['at']);
    assert.equal(s.events['VLT-002']?.[0]?.[0], a2?.['at']);
    assert.ok(a1?.['at'] && a2?.['at']);
    assert.deepEqual(errors, []);
  });
});

// ---- AC30 AC42 5장(Q28): 실제 DOM의 id, rows, maxlength, data-action ----

test('AC30 AC42 5장 동작 이름 (Q28): 실제 화면의 rs는 textarea rows=4 maxlength=500, rs-submit 버튼과 data-action이 스펙대로다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    const attr = (sel: string, name: string): Promise<string | null> => page.locator(sel).getAttribute(name);
    assert.equal(await attr('#vdep-VLT-001', 'data-action'), 'earn-vdep');
    assert.equal(await attr('#vexp-VLT-001', 'data-action'), 'earn-vexp');
    await mutate(page, "d.vaults[0].exposed = false;");
    await page.evaluate(async (u) => ((await import(u)) as Mod).refresh(), M);
    await page.locator('#vexp-VLT-001').click();
    assert.equal(await page.locator('#rs').evaluate((e) => e.tagName), 'TEXTAREA');
    assert.equal(await attr('#rs', 'rows'), '4');
    assert.equal(await attr('#rs', 'maxlength'), '500');
    assert.equal(await page.locator('#rs-submit').count(), 1);
    assert.equal(await page.locator('#rs-submit').evaluate((e) => e.tagName), 'BUTTON');
    assert.equal((await page.locator('#rs-submit').innerText()).trim(), 'Submit for approval');
    assert.equal(await attr('#rs-submit', 'data-action'), 'vault-toggle-submit');
    await page.keyboard.press('Escape');
    await page.goto(page.url().replace(/#.*$/, '#/vault/VLT-002'));
    assert.equal(await attr('#vault-newdep', 'data-action'), 'vault-vdep');
    assert.equal(await attr('#vault-exposed', 'data-action'), 'vault-vexp');
    assert.deepEqual(errors, []);
  });
});
