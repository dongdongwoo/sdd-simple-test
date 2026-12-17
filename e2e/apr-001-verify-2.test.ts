// APR-001 검증 담당이 보강 2차수(Q23, Q24)에 더한 E2E 테스트. AC42의 글자 간격을 실제 그려진 폭으로, AC44를 여러 행과 필터 All에서 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App, type OpenOptions } from './helpers.ts';

type Mod = typeof import('../web/app.ts');
const M = '/dist/app.js';

async function withApp(opts: OpenOptions, fn: (app: App) => Promise<void>): Promise<void> {
  const app = await openApp(opts);
  // tsx가 evaluate 함수에 넣는 __name 도우미를 브라우저에도 둔다.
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
const histLen = (page: Page): Promise<number> => page.evaluate(() => history.length);

/** 예시 요청을 바탕으로 요청 목록을 바꾸고 다시 그린다. */
async function setRequests(page: Page, patches: Array<Record<string, string>>): Promise<void> {
  await page.evaluate(
    async ([u, ps]) => {
      const m = (await import(u)) as Mod;
      const base = m.state.data.requests[0];
      if (!base) throw new Error('예시 요청 없음');
      m.state.data.requests = ps.map((p) => ({ ...base, ...p }));
      m.refresh();
    },
    [M, patches] as const,
  );
}

test('AC42: 열 머리 8개의 글자 간격은 실제로 0이다(글자 간격 0px을 덧씌워도 머리 글자 폭이 같고, 기본 th 간격 .03em이면 폭이 달라진다)', async () => {
  // 계산값 문자열("normal"/"0px")에 기대지 않고 그려진 글자 폭으로 본다.
  for (const role of ['ops', 'appr', 'co']) {
    await withApp({ hash: '/approvals' }, async ({ page, errors }) => {
      await page.selectOption('#role', role);
      const res = await page.locator('#view thead th').evaluateAll((ths) =>
        ths.map((th) => {
          const el = th as HTMLElement;
          // 글자 간격을 넣으면 머리가 접혀 폭이 줄 수 있어, 재는 동안만 한 줄로 두고 글자 사각형 폭의 합을 본다.
          el.style.setProperty('white-space', 'nowrap', 'important');
          const width = (): number => {
            const r = document.createRange();
            r.selectNodeContents(el);
            return Array.from(r.getClientRects()).reduce((s, x) => s + x.width, 0);
          };
          const now = width();
          el.style.setProperty('letter-spacing', '0px', 'important');
          const zero = width();
          el.style.setProperty('letter-spacing', '.03em', 'important');
          const base = width();
          el.style.removeProperty('letter-spacing');
          el.style.removeProperty('white-space');
          return { text: el.textContent ?? '', now, zero, base };
        }),
      );
      assert.equal(res.length, 8);
      for (const h of res) {
        assert.ok(Math.abs(h.now - h.zero) < 0.01, `${role} ${h.text} now=${h.now} zero=${h.zero}`);
        assert.ok(h.base - h.zero > 0.5, `${role} ${h.text} 측정 민감도 base=${h.base} zero=${h.zero}`);
      }
      assert.deepEqual(errors, []);
    });
  }
});

test('AC44 AC18: 필터 All에서 여러 행 중 아래쪽 행의 Request ID 밖 칸을 누르면 그 행 id의 검토 화면, 이력 +1, 뒤로 가기로 #/approvals 목록', async () => {
  const rows = [
    { id: 'REQ-V-0001', status: 'In Review' },
    { id: 'REQ-V-0002', status: 'Approved' },
    { id: 'REQ-V-0003', status: 'Rejected' },
    { id: 'REQ-V-0004', status: 'In Review' },
    { id: 'REQ-V-0005', status: 'Approved' },
  ];
  // 누를 행(아래쪽, 상태 셋 모두)과 칸
  const cases: Array<[number, string]> = [
    [1, 'c-facts'],
    [2, 'c-status'],
    [3, 'c-target'],
    [4, 'c-at'],
  ];
  for (const [idx, col] of cases) {
    await withApp({ hash: '/approvals' }, async ({ page, errors }) => {
      await setRequests(page, rows);
      await page.selectOption('#apf', 'All');
      await page.waitForTimeout(50);
      assert.deepEqual(await page.locator('#view tbody tr.click td.c-id').allInnerTexts(), rows.map((r) => r.id));
      assert.equal(await hash(page), '#/approvals');
      const len = await histLen(page);
      await page.locator('#view tbody tr.click').nth(idx).locator(`td.${col}`).click();
      await page.waitForTimeout(100);
      const id = rows[idx]?.id ?? '';
      assert.equal(await hash(page), `#/review/${id}`, `${idx} ${col}`);
      assert.equal(await histLen(page), len + 1, `${idx} ${col}`);
      await page.goBack();
      await page.waitForTimeout(100);
      assert.equal(await hash(page), '#/approvals', `${idx} ${col}`);
      assert.equal(await page.locator('#view h1').innerText(), 'Approvals');
      // 돌아오면 필터는 In Review(6장 Q22)이고 목록 화면이 보인다.
      assert.deepEqual(await page.locator('#view tbody tr.click td.c-id').allInnerTexts(), ['REQ-V-0001', 'REQ-V-0004']);
      assert.deepEqual(errors, []);
    });
  }
});
