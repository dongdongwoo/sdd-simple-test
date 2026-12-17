// APR-002 Approvals › Request E2E 테스트. 체크, 승인, 반려 모달, 포커스, 두 번 누름, 역할 전환, 새로 고침, 폭을 실제 브라우저로 본다.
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

const hash = (page: Page): Promise<string> => page.evaluate(() => location.hash);
const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');
const toastText = (page: Page): Promise<string | null> => page.evaluate(() => document.getElementById('toast')?.textContent ?? null);
const modalOpen = (page: Page): Promise<boolean> => page.evaluate(() => document.querySelector('#modal-root .modal') !== null);
const docScrollX = (page: Page): Promise<number> => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

interface Snap {
  status: string;
  reason: string | null;
  audit: number;
  setHist: number;
  a2: number;
  seq: number;
}
const snap = (page: Page): Promise<Snap> =>
  page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    const d = m.state.data;
    const r = d.requests.find((x) => x.id === 'REQ-L-0012') as { status: string; reason?: string } | undefined;
    return { status: r?.status ?? '', reason: r?.reason ?? null, audit: d.audit.length, setHist: d.setHist.length, a2: d.collat[0]?.a2 ?? 0, seq: d.seq.req };
  }, M);

async function setRole(page: Page, role: string): Promise<void> {
  await page.selectOption('#role', role);
  await page.waitForTimeout(30);
}

async function openReview(page: Page, role: string): Promise<void> {
  await setRole(page, role);
  await page.evaluate(() => {
    location.hash = '#/review/REQ-L-0012';
  });
  await page.waitForSelector('#rv-back');
}

test('AC4: [← Approvals]를 누르면 요청 목록으로 간다', async () => {
  await withApp({ hash: '/review/REQ-L-0012' }, async ({ page, errors }) => {
    await page.click('#rv-back');
    assert.equal(await hash(page), '#/approvals');
    assert.equal(await page.locator('#view h1').innerText(), 'Approvals');
    assert.deepEqual(errors, []);
  });
});

test('AC9 AC22 AC53 EX5 EX7: 키보드로 세 항목을 체크하면 Approve 활성, 승인 뒤 토스트 · 배지 · 버튼 없음 · 포커스', async () => {
  await withApp({}, async ({ page, errors }) => {
    await openReview(page, 'appr');
    assert.equal(await page.locator('#rv-approve').isDisabled(), true);
    for (const i of [0, 1, 2]) {
      await page.focus(`#rv-ck-${i}`);
      await page.keyboard.press('Space');
      assert.equal(await activeId(page), `rv-ck-${i}`);
    }
    assert.equal(await page.locator('#rv-approve').isDisabled(), false);
    assert.equal(await page.locator('#view .banner').count(), 0);
    await page.focus('#rv-approve');
    await page.keyboard.press('Enter');
    assert.equal(await toastText(page), 'REQ-L-0012 approved — applied');
    assert.equal(await page.locator('#view .ph-title .badge').innerText(), 'Approved');
    assert.equal(await page.locator('#rv-approve').count(), 0);
    assert.equal(await page.locator('#rv-reject').count(), 0);
    assert.equal(await activeId(page), 'rv-back');
    const s = await snap(page);
    assert.equal(s.status, 'Approved');
    assert.equal(s.a2, 50);
    assert.equal(s.setHist, 4);
    assert.equal(s.audit, 1);
    assert.deepEqual(errors, []);
  });
});

test('AC21: 체크 상태는 다른 화면이나 다른 요청을 다녀와도 요청별로 남는다', async () => {
  await withApp({}, async ({ page }) => {
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      m.newReq('toggle_on', 'MKT-0309B', 'Unblock', { kind: 'mblk', id: 'MKT-0309B' });
    }, M);
    await openReview(page, 'appr');
    await page.check('#rv-ck-0');
    await page.locator('#nav a[data-key="dashboard"]').click();
    await page.evaluate(() => {
      location.hash = '#/review/REQ-L-0013';
    });
    await page.waitForSelector('#rv-ck-1');
    assert.deepEqual(await page.locator('#view input[type="checkbox"]').evaluateAll((xs) => xs.map((x) => (x as HTMLInputElement).checked)), [false, false]);
    await page.check('#rv-ck-1');
    await page.evaluate(() => {
      location.hash = '#/review/REQ-L-0012';
    });
    await page.waitForSelector('#rv-ck-2');
    assert.deepEqual(await page.locator('#view input[type="checkbox"]').evaluateAll((xs) => xs.map((x) => (x as HTMLInputElement).checked)), [true, false, false]);
  });
});

test('AC38: 반려 모달 열기 · 포커스 · Cancel · ✕ · Esc · 바깥 클릭 · maxlength', async () => {
  await withApp({}, async ({ page, errors }) => {
    await openReview(page, 'appr');
    await page.click('#rv-reject');
    assert.equal(await page.locator('#modal-title').innerText(), 'Reject REQ-L-0012');
    assert.equal(await activeId(page), 'rv-reason');
    assert.equal(await page.locator('#rv-reason').getAttribute('maxlength'), '500');
    await page.locator('#rv-reason').pressSequentially('y'.repeat(505), { delay: 0 });
    assert.equal((await page.locator('#rv-reason').inputValue()).length, 500);
    await page.click('#modal-root [data-modal="cancel"]');
    assert.equal(await modalOpen(page), false);
    assert.equal(await activeId(page), 'rv-reject');
    await page.click('#rv-reject');
    await page.click('#modal-root .x');
    assert.equal(await modalOpen(page), false);
    await page.click('#rv-reject');
    await page.keyboard.press('Escape');
    assert.equal(await modalOpen(page), false);
    assert.equal(await activeId(page), 'rv-reject');
    await page.click('#rv-reject');
    await page.mouse.click(5, 5);
    assert.equal(await modalOpen(page), true);
    const s = await snap(page);
    assert.equal(s.status, 'In Review');
    assert.equal(s.audit, 0);
    assert.deepEqual(errors, []);
  });
});

test('AC39 EX9: 9자 사유는 토스트, 모달 유지, 변경 없음', async () => {
  await withApp({}, async ({ page }) => {
    await openReview(page, 'appr');
    await page.click('#rv-reject');
    await page.fill('#rv-reason', 'Need data');
    await page.click('#rv-reject-submit');
    assert.equal(await toastText(page), 'Reason must be at least 10 characters');
    assert.equal(await modalOpen(page), true);
    const s = await snap(page);
    assert.equal(s.status, 'In Review');
    assert.equal(s.audit, 0);
  });
});

test('AC40 AC44 AC53 EX10 EX20: 반려하면 모달이 닫히고 토스트 · 반려 배너(bad) · 포커스 [← Approvals]', async () => {
  await withApp({}, async ({ page, errors }) => {
    await openReview(page, 'appr');
    await page.click('#rv-reject');
    await page.fill('#rv-reason', 'Missing\nimpact memo');
    await page.click('#rv-reject-submit');
    assert.equal(await modalOpen(page), false);
    assert.equal(await toastText(page), 'REQ-L-0012 rejected');
    assert.equal(await page.locator('#view .banner.bad').innerText(), 'Rejected · Missing impact memo');
    assert.equal(await page.locator('#rv-reject').count(), 0);
    assert.equal(await activeId(page), 'rv-back');
    const s = await snap(page);
    assert.equal(s.status, 'Rejected');
    assert.equal(s.reason, 'Missing impact memo');
    assert.equal(s.a2, 52);
    assert.deepEqual(errors, []);
  });
});

test('AC47: [Approve]를 연달아 두 번 누르면 한 번만 반영한다', async () => {
  await withApp({}, async ({ page }) => {
    await openReview(page, 'appr');
    for (const i of [0, 1, 2]) await page.check(`#rv-ck-${i}`);
    await page.evaluate(() => {
      const b = document.getElementById('rv-approve');
      b?.click();
      b?.click();
      document.getElementById('rv-approve')?.click();
    });
    const s = await snap(page);
    assert.equal(s.status, 'Approved');
    assert.equal(s.audit, 1);
    assert.equal(s.setHist, 4);
  });
});

test('AC47: 모달의 [Reject]를 연달아 두 번 누르면 한 번만 반영한다', async () => {
  await withApp({}, async ({ page }) => {
    await openReview(page, 'appr');
    await page.click('#rv-reject');
    await page.fill('#rv-reason', 'Missing impact memo');
    await page.evaluate(() => {
      const b = document.getElementById('rv-reject-submit');
      b?.click();
      b?.click();
    });
    const s = await snap(page);
    assert.equal(s.status, 'Rejected');
    assert.equal(s.audit, 1);
    assert.equal(await modalOpen(page), false);
  });
});

test('AC48 EX25: 승인 실행 시점에 대상이 이미 바뀌었으면 토스트 "Changed by another action. Try again."', async () => {
  await withApp({}, async ({ page }) => {
    await openReview(page, 'appr');
    for (const i of [0, 1, 2]) await page.check(`#rv-ck-${i}`);
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const c = m.state.data.collat[0];
      if (c) c.status = 'Removed';
    }, M);
    await page.click('#rv-approve');
    assert.equal(await toastText(page), 'Changed by another action. Try again.');
    const s = await snap(page);
    assert.equal(s.status, 'In Review');
    assert.equal(s.audit, 0);
    assert.equal(s.setHist, 3);
  });
});

test('AC49: 반려 모달을 연 채 역할을 바꾸면 모달이 닫히고, 실행 시점 조건이 깨졌으면 토스트', async () => {
  await withApp({}, async ({ page }) => {
    await openReview(page, 'appr');
    await page.click('#rv-reject');
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const sel = document.getElementById('role') as HTMLSelectElement;
      sel.value = 'ops';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      void m;
    }, M);
    assert.equal(await modalOpen(page), false);
    assert.equal((await snap(page)).status, 'In Review');
    await setRole(page, 'appr');
    await page.click('#rv-reject');
    await page.fill('#rv-reason', 'Long enough reason');
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const r = m.state.data.requests[0];
      if (r) r.status = 'Approved';
    }, M);
    await page.click('#rv-reject-submit');
    assert.equal(await modalOpen(page), false);
    assert.equal(await toastText(page), 'Changed by another action. Try again.');
    const s = await snap(page);
    assert.equal(s.audit, 0);
    assert.equal(s.reason, null);
  });
});

test('AC52: 새로 고치면 처리 결과와 체크가 초기값으로 돌아가고, 주소를 바꾸면 반려 모달이 닫힌다', async () => {
  await withApp({}, async ({ page }) => {
    await openReview(page, 'appr');
    await page.check('#rv-ck-0');
    await page.click('#rv-reject');
    await page.evaluate(() => {
      location.hash = '#/approvals';
    });
    await page.waitForTimeout(50);
    assert.equal(await modalOpen(page), false);
    await page.evaluate(() => {
      location.hash = '#/review/REQ-L-0012';
    });
    await page.waitForSelector('#rv-ck-0');
    for (const i of [1, 2]) await page.check(`#rv-ck-${i}`);
    await page.click('#rv-approve');
    assert.equal((await snap(page)).status, 'Approved');
    await page.reload();
    await page.waitForSelector('#view');
    await page.evaluate('globalThis.__name = globalThis.__name || ((f) => f);');
    const s = await snap(page);
    assert.deepEqual([s.status, s.audit, s.setHist, s.seq], ['In Review', 0, 3, 13]);
    await setRole(page, 'appr');
    await page.waitForSelector('#rv-ck-0');
    assert.deepEqual(await page.locator('#view input[type="checkbox"]').evaluateAll((xs) => xs.map((x) => (x as HTMLInputElement).checked)), [false, false, false]);
  });
});

test('AC41: app의 newReq는 토스트를 띄우고 감사 기록을 남긴다', async () => {
  await withApp({}, async ({ page }) => {
    const id = await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      return m.newReq('toggle_on', 'MKT-0309B', 'Unblock new borrows', { kind: 'mblk', id: 'MKT-0309B' });
    }, M);
    assert.equal(id, 'REQ-L-0013');
    assert.equal(await toastText(page), 'REQ-L-0013 created — waiting in Approvals › Lending');
    const s = await snap(page);
    assert.equal(s.seq, 14);
    assert.equal(s.audit, 1);
  });
});

test('AC45 EX21: 없는 요청 주소는 not found 안내, 버튼을 누르면 요청 목록', async () => {
  await withApp({ hash: '/review/REQ-L-9999' }, async ({ page }) => {
    assert.equal(await page.locator('#view .notfound p').innerText(), 'Request REQ-L-9999 not found');
    await page.click('#view .notfound button');
    assert.equal(await hash(page), '#/approvals');
  });
});

test('B11: 폭 400px에서 문서 전체에 가로 스크롤이 없다(검토 화면, 반려 모달)', async () => {
  await withApp({ width: 400 }, async ({ page, errors }) => {
    await openReview(page, 'appr');
    assert.equal(await docScrollX(page), 0);
    await page.click('#rv-reject');
    assert.equal(await docScrollX(page), 0);
    assert.deepEqual(errors, []);
  });
});
