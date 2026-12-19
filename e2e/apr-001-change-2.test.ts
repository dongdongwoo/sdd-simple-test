// APR-001 스펙 변경(Q23, Q24) E2E 테스트. AC42~AC44를 실제 브라우저로 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App, type OpenOptions } from './helpers.ts';
import { RT, ROLES } from '../web/data/sample.ts';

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
const histLen = (page: Page): Promise<number> => page.evaluate(() => history.length);
const docScrollX = (page: Page): Promise<number> => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/** 예시 요청을 바꾼 요청 목록으로 화면 상태를 바꾼다. */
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

test('AC42: 열 머리 8개는 padding-left 6px, padding-right 0px, letter-spacing 0px이고 Approver role 칸에 적용된 규칙의 width는 100px이다', async () => {
  for (const role of ['ops', 'appr', 'co']) {
    await withApp({ hash: '/approvals' }, async ({ page, errors }) => {
      await page.selectOption('#role', role);
      const ths = await page.locator('#view thead th').evaluateAll((els) =>
        els.map((e) => {
          const cs = getComputedStyle(e);
          return [cs.paddingLeft, cs.paddingRight, cs.letterSpacing];
        }),
      );
      assert.equal(ths.length, 8);
      // Chrome은 letter-spacing 0(0px로 적어도)의 계산값을 "normal"로 돌려준다. CSS Text 3에서 normal은 추가 간격 0이다.
      // 그래서 계산값은 "normal" 또는 "0px"를 받고, th에 적용된 규칙의 letter-spacing 값이 0인지 따로 본다.
      for (const t of ths) {
        assert.deepEqual(t.slice(0, 2), ['6px', '0px'], role);
        assert.ok(['normal', '0px'].includes(t[2] ?? ''), t[2]);
      }
      const ls = await page.locator('#view thead th').first().evaluate((el) => {
        const out: string[] = [];
        for (const sheet of Array.from(document.styleSheets)) {
          for (const rule of Array.from(sheet.cssRules)) {
            if (rule instanceof CSSStyleRule && el.matches(rule.selectorText) && rule.style.letterSpacing) out.push(rule.style.letterSpacing);
          }
        }
        return out;
      });
      assert.equal(ls.at(-1), '0px', ls.join(','));
      const td = await page.locator('#view tbody tr.click td.c-role').first().evaluate((el) => {
        const widths: string[] = [];
        for (const sheet of Array.from(document.styleSheets)) {
          for (const rule of Array.from(sheet.cssRules)) {
            if (rule instanceof CSSStyleRule && el.matches(rule.selectorText) && rule.style.width) widths.push(rule.style.width);
          }
        }
        return { widths, ws: getComputedStyle(el).whiteSpace };
      });
      assert.deepEqual(td.widths, ['100px'], role);
      assert.ok(!['nowrap', 'pre'].includes(td.ws), td.ws);
      assert.deepEqual(errors, []);
    });
  }
});

test('AC43: 1280px에서 1,234건이고 말줄임 대상 칸 값이 최대 폭보다 길어도 .table-wrap과 문서에 가로 스크롤이 없고 열 머리 8개는 각각 한 줄이다', async () => {
  // Request ID, Target, Key facts, Requested at은 최대 폭보다 훨씬 긴 값을 넣는다.
  // Type과 Requested by 값은 RT 표시 이름과 ROLES 이름에서만 온다(5.1 입력 계약). 가장 긴 값까지 들어가도록 RT 13종과 ROLES 전부를 행에 돌려 넣는다.
  const long = (c: string): string => c.repeat(300);
  const types = Object.keys(RT);
  const bys = Object.keys(ROLES);
  for (const role of ['ops', 'appr', 'co']) {
    await withApp({ hash: '/approvals', width: 1280 }, async ({ page, errors }) => {
      await page.selectOption('#role', role);
      const rows = Array.from({ length: 1234 }, (_, i) => ({
        id: `${long('I')}${i}`, type: types[i % types.length] ?? 'settings', target: long('T'), summary: long('S'), by: bys[i % bys.length] ?? 'ops', at: long('9'), status: 'In Review',
      }));
      await setRequests(page, rows);
      assert.equal(await page.locator('#view h2').innerText(), 'Lending · 1,234');
      assert.equal(await page.locator('#view tbody tr.click').count(), 1234);
      assert.ok((await page.locator('#view td.c-by .badge.info').count()) > 0, role);
      const over = await page.locator('#view tbody tr.click').first().evaluate((tr) =>
        ['c-id', 'c-target', 'c-facts', 'c-at'].map((c) => {
          const e = tr.querySelector<HTMLElement>(`td.${c} .clip`);
          return !!e && e.scrollWidth > e.clientWidth;
        }),
      );
      assert.deepEqual(over, [true, true, true, true], role);
      const wrap = await page.locator('#view .table-wrap').evaluate((e) => e.scrollWidth - e.clientWidth);
      assert.ok(wrap <= 0, `table-wrap ${wrap}`);
      assert.ok((await docScrollX(page)) <= 0);
      const heads = await page.locator('#view thead th').evaluateAll((ths) =>
        ths.map((th) => {
          const range = document.createRange();
          range.selectNodeContents(th);
          const tops = new Set(Array.from(range.getClientRects()).map((r) => Math.round(r.top)));
          return { text: th.textContent ?? '', lines: tops.size };
        }),
      );
      assert.equal(heads.length, 8);
      for (const h of heads) assert.equal(h.lines, 1, `${role} ${h.text}`);
      assert.deepEqual(errors, []);
    });
  }
});

test('AC44: #/approvals에서 Request ID 링크 밖의 칸을 누르면 #/review/<id>, 이력은 정확히 1 늘고 뒤로 가기로 #/approvals 목록에 돌아온다', async () => {
  for (const col of ['c-type', 'c-target', 'c-facts', 'c-role', 'c-by', 'c-at', 'c-status']) {
    await withApp({ hash: '/approvals' }, async ({ page, errors }) => {
      assert.equal(await hash(page), '#/approvals');
      const len = await histLen(page);
      const cell = page.locator(`#view tbody tr.click td.${col}`);
      assert.equal(await cell.count(), 1, col);
      await cell.click();
      await page.waitForTimeout(100);
      assert.equal(await hash(page), '#/review/REQ-L-0012', col);
      assert.equal(await histLen(page), len + 1, col);
      await page.goBack();
      await page.waitForTimeout(100);
      assert.equal(await hash(page), '#/approvals', col);
      assert.equal(await page.locator('#view h1').innerText(), 'Approvals');
      assert.deepEqual(await page.locator('#view tbody tr.click td.c-id').allInnerTexts(), ['REQ-L-0012']);
      assert.deepEqual(errors, []);
    });
  }
});
