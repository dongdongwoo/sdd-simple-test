// APR-002 검증 담당 추가 E2E 테스트. 실제 브라우저에서 비활성 컨트롤과 Tab, 키보드만으로 하는 반려,
// 실행 시점 저장 검사 실패 토스트, 요청 생성부터 승인까지의 흐름, 공통 기준(B10, B12, B13, B14)을 본다.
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

async function setRole(page: Page, role: string): Promise<void> {
  await page.selectOption('#role', role);
  await page.waitForTimeout(30);
}

async function go(page: Page, h: string): Promise<void> {
  await page.evaluate((x) => {
    location.hash = x;
  }, h);
  await page.waitForTimeout(30);
}

async function openReview(page: Page, role: string, id = 'REQ-L-0012'): Promise<void> {
  await setRole(page, role);
  await go(page, `#/review/${id}`);
  await page.waitForSelector('#rv-back');
}

/** 화면 요소마다 글자 색과 실제 배경의 명도 대비. 배경은 투명하지 않은 가장 가까운 조상에서 읽는다. */
function contrasts(page: Page, selector: string): Promise<Array<[string, number]>> {
  const script = `(() => {
    const rgb = (s) => { const m = /rgba?\\(([^)]+)\\)/.exec(s); const p = (m ? m[1] : '0,0,0,0').split(',').map((x) => Number(x.trim())); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
    const f = (v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
    const lum = (c) => 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
    const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c[3] > 0) return c; } return [255, 255, 255, 1]; };
    return [...document.querySelectorAll(${JSON.stringify(selector)})].filter((el) => !el.disabled).map((el) => {
      const a = lum(rgb(getComputedStyle(el).color));
      const b = lum(bgOf(el));
      return [el.innerText.slice(0, 40), (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)];
    });
  })()`;
  return page.evaluate(script) as Promise<Array<[string, number]>>;
}

/** 예시 데이터에 검토용 요청을 더한다(4.1 예시처럼 by "ops", status "In Review"). */
async function addRequests(page: Page): Promise<void> {
  await page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    const reqs = m.state.data.requests as unknown as Record<string, unknown>[];
    const base = { by: 'ops', at: '11-17 09:00', status: 'In Review' };
    reqs.unshift(
      { ...base, id: 'REQ-L-0101', type: 'settings', target: 'Fees', summary: 'Fee recipient change', payload: { kind: 'fees', g: { feeTo: '0x51ab0e77c0ffee51ab0e77c0ffee51ab0e77c0ff', fee: 0.75, lenderFee: 0 } } },
      { ...base, id: 'REQ-L-0102', type: 'mkt_register', target: 'MKT-0909', summary: 'Register ACRED · 2027-09-09', payload: { id: 'MKT-0909' } },
      { ...base, id: 'REQ-L-0103', type: 'lp_register', target: 'INV-L004', summary: 'Register Institution D', payload: { inv: 'INV-L004', name: 'Institution D', show: 'Institution D', kyb: 'Completed · 2026-11-20', wallet: '0x9ab1…3f20' } },
      { ...base, id: 'REQ-L-0104', type: 'gate_register', target: 'Enter Gate 02', summary: 'Register gate', payload: { kind: 'Enter', name: 'Enter Gate 02', addr: '0x1234…abcd' } },
    );
  }, M);
}

test('AC6 AC20 AC55 EX1: 본인 요청은 버튼과 체크 상자가 disabled라 Tab이 건너뛰고, 각 옆에 "Own request"', async () => {
  await withApp({}, async ({ page, errors }) => {
    await openReview(page, 'ops');
    for (const id of ['rv-reject', 'rv-approve', 'rv-ck-0', 'rv-ck-1', 'rv-ck-2']) assert.equal(await page.locator(`#${id}`).isDisabled(), true, id);
    assert.deepEqual(await page.locator('#view .why').allInnerTexts(), Array.from({ length: 5 }, () => 'Own request'));
    assert.equal(await page.locator('#view > .banner.info, #view .banner.info').first().innerText(), 'You cannot approve your own request.');
    await page.focus('#rv-back');
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press('Tab');
      assert.ok(!['rv-reject', 'rv-approve', 'rv-ck-0', 'rv-ck-1', 'rv-ck-2'].includes(await activeId(page)), `Tab ${i}`);
    }
    await page.click('#rv-approve', { force: true });
    assert.equal(await page.locator('#view .ph-title .badge').innerText(), 'In Review');
    assert.deepEqual(errors, []);
  });
});

test('AC7 AC10 AC55 EX2: 역할 co로 열면 모두 비활성, 배너 "Needs Approver …", 각 옆에 "Needs Approver"', async () => {
  await withApp({}, async ({ page, errors }) => {
    await openReview(page, 'co');
    for (const id of ['rv-reject', 'rv-approve', 'rv-ck-0', 'rv-ck-1', 'rv-ck-2']) assert.equal(await page.locator(`#${id}`).isDisabled(), true, id);
    assert.equal(await page.locator('#view .banner.info').innerText(), 'Needs Approver — switch the account at the top.');
    assert.deepEqual(await page.locator('#view .why').allInnerTexts(), Array.from({ length: 5 }, () => 'Needs Approver'));
    assert.deepEqual(errors, []);
  });
});

test('B13 AC38 AC40 AC53: 키보드만으로 반려 모달을 열고 사유를 넣어 반려한다', async () => {
  await withApp({}, async ({ page, errors }) => {
    await openReview(page, 'appr');
    await page.focus('#rv-back');
    let guard = 0;
    while ((await activeId(page)) !== 'rv-reject' && guard++ < 10) await page.keyboard.press('Tab');
    assert.equal(await activeId(page), 'rv-reject');
    await page.keyboard.press('Enter');
    assert.equal(await modalOpen(page), true);
    assert.equal(await activeId(page), 'rv-reason');
    await page.keyboard.type('Keyboard only reason');
    guard = 0;
    while ((await activeId(page)) !== 'rv-reject-submit' && guard++ < 10) await page.keyboard.press('Tab');
    assert.equal(await activeId(page), 'rv-reject-submit');
    await page.keyboard.press('Enter');
    assert.equal(await modalOpen(page), false);
    assert.equal(await toastText(page), 'REQ-L-0012 rejected');
    assert.equal(await page.locator('#view .banner.bad').innerText(), 'Rejected · Keyboard only reason');
    assert.equal(await activeId(page), 'rv-back');
    assert.deepEqual(errors, []);
  });
});

test('AC24 AC48: 화면을 그린 뒤 저장 검사가 실패하게 바뀌면 [Approve]는 "Auto checks failed on re-run"이고 아무것도 바뀌지 않는다', async () => {
  await withApp({}, async ({ page, errors }) => {
    await openReview(page, 'appr');
    for (const i of [0, 1, 2]) await page.check(`#rv-ck-${i}`);
    assert.equal(await page.locator('#rv-approve').isDisabled(), false);
    await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const r = m.state.data.requests[0] as unknown as { payload: Record<string, unknown> };
      r.payload = { kind: 'collat', a: 'ACRED', max: 40, a1: 45, a2: 56 };
    }, M);
    await page.click('#rv-approve');
    assert.equal(await toastText(page), 'Auto checks failed on re-run');
    const s = await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const d = m.state.data;
      return { status: d.requests[0]?.status, audit: d.audit.length, hist: d.setHist.length, a2: d.collat[0]?.a2 };
    }, M);
    assert.deepEqual(s, { status: 'In Review', audit: 0, hist: 3, a2: 52 });
    assert.equal(await page.locator('#view .banner.neu').innerText(), 'Auto checks failing.');
    assert.deepEqual(errors, []);
  });
});

test('AC22 AC26 AC41 EX11 EX12: ops가 newReq로 만든 toggle_on 요청을 appr가 화면에서 체크하고 승인한다', async () => {
  await withApp({}, async ({ page, errors }) => {
    await setRole(page, 'ops');
    const id = await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      return m.newReq('toggle_on', 'MKT-0309B', 'Unblock new borrows', { kind: 'mblk', id: 'MKT-0309B' });
    }, M);
    assert.equal(id, 'REQ-L-0013');
    await openReview(page, 'appr', 'REQ-L-0013');
    assert.equal(await page.locator('#view h1').innerText(), 'Review · Re-enable');
    await page.check('#rv-ck-0');
    await page.check('#rv-ck-1');
    await page.click('#rv-approve');
    assert.equal(await toastText(page), 'REQ-L-0013 approved — applied');
    const s = await page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const d = m.state.data;
      return { blocked: d.markets.find((x) => x.id === 'MKT-0309B')?.blocked, hist: d.setHist.length, action: d.audit[0]?.action, who: d.audit[0]?.who, status: d.requests[0]?.status };
    }, M);
    assert.deepEqual(s, { blocked: false, hist: 3, action: 'Approved · Re-enable', who: 'Sara Kim', status: 'Approved' });
    assert.equal(await page.locator('#view .ph-title .badge').innerText(), 'Approved');
    assert.deepEqual(errors, []);
  });
});

test('B10 B12: 1280px에서 여러 유형의 검토 화면 본문 요소가 잘리거나 가로 스크롤되지 않고 콘솔 오류가 없다', async () => {
  await withApp({}, async ({ page, errors }) => {
    await addRequests(page);
    for (const [id, role] of [
      ['REQ-L-0012', 'appr'],
      ['REQ-L-0101', 'appr'],
      ['REQ-L-0102', 'appr'],
      ['REQ-L-0103', 'co'],
      ['REQ-L-0104', 'co'],
    ] as const) {
      await openReview(page, role, id);
      const over = await page.evaluate(() =>
        [...document.querySelectorAll('#view *')]
          .filter((e) => {
            const s = getComputedStyle(e);
            const h = e as HTMLElement;
            return h.scrollWidth > h.clientWidth + 1 && s.overflowX !== 'visible' && h.clientWidth > 0;
          })
          .map((e) => `${e.tagName}.${(e as HTMLElement).className}`),
      );
      assert.deepEqual(over, [], id);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true, id);
    }
    assert.deepEqual(errors, []);
  });
});

test('B11: 400px에서 fees 요청(긴 주소)의 검토 화면도 문서 전체 가로 스크롤이 없다', async () => {
  await withApp({ width: 400 }, async ({ page, errors }) => {
    await addRequests(page);
    for (const id of ['REQ-L-0101', 'REQ-L-0102', 'REQ-L-0103']) {
      await openReview(page, id === 'REQ-L-0103' ? 'co' : 'appr', id);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0, id);
    }
    assert.deepEqual(errors, []);
  });
});

test('B14: 검토 화면 글자(배너, 옆 글자, 배지, 표, 체크 항목, 버튼)와 반려 모달의 명도 대비가 4.5:1 이상(라이트 · 다크)', async () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    await withApp({ colorScheme }, async ({ page, errors }) => {
      const sels = ['#view .banner', '#view .why', '#view .badge', '#view .sub', '#view h1', '#view h2', '#view .kv-row .k', '#view .kv-row .v', '#view td', '#view th', '#view .chk span', '#view .back', '#view .btn'];
      const check = async (tag: string, list: readonly string[]): Promise<void> => {
        for (const sel of list) {
          const got = await contrasts(page, sel);
          assert.ok(got.length > 0, `${colorScheme} ${tag} ${sel} 요소 없음`);
          for (const [t, r] of got) assert.ok(r >= 4.5, `${colorScheme} ${tag} ${sel} "${t}" 대비 ${r.toFixed(2)}`);
        }
      };
      await openReview(page, 'ops');
      await check('own', ['#view .banner', '#view .why']);
      await openReview(page, 'appr');
      await check('appr', sels);
      for (const i of [0, 1, 2]) await page.check(`#rv-ck-${i}`);
      await check('approve-on', ['#view .btn.p']);
      await page.click('#rv-reject');
      await check('modal', ['#modal-root label', '#modal-root .btn', '#modal-root textarea', '#modal-root h2, #modal-root #modal-title']);
      await page.fill('#rv-reason', 'Missing impact memo');
      await page.click('#rv-reject-submit');
      await check('rejected', ['#view .banner.bad', '#view .badge']);
      assert.deepEqual(errors, []);
    });
  }
});
