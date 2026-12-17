// BRW-004 검증 담당 E2E 테스트. 공통 기준 B10 · B12 · B13 · B14와 AC6 · AC22 · AC40 · AC53의 키보드 흐름을 실제 브라우저로 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App, type OpenOptions } from './helpers.ts';

async function withApp(opts: OpenOptions, fn: (app: App) => Promise<void>): Promise<void> {
  const app = await openApp(opts);
  try {
    await fn(app);
  } finally {
    await app.close();
  }
}
const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');

/** 선택자에 맞는 요소마다 [글자, 글자 색과 실제 배경의 명도 대비]를 돌려준다. 배경은 투명하지 않은 가장 가까운 조상에서 읽는다. */
function contrasts(page: Page, selector: string): Promise<Array<[string, number]>> {
  // tsx가 안쪽 함수에 붙이는 이름 도우미가 브라우저에 없으므로 스크립트 글자로 넘긴다
  const script = `(() => {
    const rgb = (s) => { const m = /rgba?\\(([^)]+)\\)/.exec(s); const p = (m ? m[1] : '0,0,0,0').split(',').map((x) => Number(x.trim())); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
    const f = (v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
    const lum = (c) => 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
    const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c[3] > 0) return c; } return [255, 255, 255, 1]; };
    return [...document.querySelectorAll(${JSON.stringify(selector)})].map((el) => {
      const a = lum(rgb(getComputedStyle(el).color));
      const b = lum(bgOf(el));
      return [el.innerText.slice(0, 40), (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)];
    });
  })()`;
  return page.evaluate(script) as Promise<Array<[string, number]>>;
}

test('B14 AC14 AC22 AC25: 배너(bad · warn · neu), LTV 색조 글자, 머리 줄, 게이지 눈금, History 글자의 명도 대비 4.5:1 이상(라이트 · 다크)', async () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    for (const id of ['POS-0084', 'POS-0091', 'POS-0102']) {
      await withApp({ hash: `/position/${id}`, colorScheme }, async ({ page, errors }) => {
        const sels = ['#view > .banner', '#view .sub', '#view .pos-ltv', '#view .kv-row .k', '#view .kv-row .v', '#view .g-labels span', '#view .back', '#view .tab'];
        for (const sel of sels) {
          const got = await contrasts(page, sel);
          assert.ok(got.length > 0, `${colorScheme} ${id} ${sel} 요소 없음`);
          for (const [t, r] of got) assert.ok(r >= 4.5, `${colorScheme} ${id} ${sel} "${t}" 대비 ${r.toFixed(2)}`);
        }
        await page.locator('#pos-tab-history').click();
        for (const [t, r] of await contrasts(page, '#view .pos-history td')) assert.ok(r >= 4.5, `${colorScheme} ${id} History "${t}" 대비 ${r.toFixed(2)}`);
        assert.deepEqual(errors, []);
      });
    }
  }
});

test('B10 B12: 1280px에서 모든 예시 포지션의 Overview · History 본문 요소가 잘리거나 가로 스크롤되지 않고 콘솔 오류가 없다', async () => {
  await withApp({ hash: '/position/POS-0084' }, async ({ page, errors }) => {
    const ids = await page.evaluate(async () => {
      const m = (await import('/dist/app.js' as string)) as { state: { data: { positions: Array<{ id: string }> } } };
      return m.state.data.positions.map((p) => p.id);
    });
    assert.ok(ids.length > 0);
    for (const id of ids) {
      for (const tab of ['Overview', 'History']) {
        await page.evaluate((h) => {
          location.hash = h;
        }, `#/position/${id}?tab=${tab}`);
        await page.waitForFunction((pid) => document.querySelector('#view h1')?.textContent === pid, id);
        const over = await page.evaluate(() =>
          [...document.querySelectorAll('#view *')]
            .filter((e) => {
              const s = getComputedStyle(e);
              return (e as HTMLElement).scrollWidth > (e as HTMLElement).clientWidth + 1 && s.overflowX !== 'visible' && (e as HTMLElement).clientWidth > 0;
            })
            .map((e) => `${e.tagName}.${(e as HTMLElement).className}`),
        );
        assert.deepEqual(over, [], `${id} ${tab}`);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true, `${id} ${tab}`);
        const h1 = await page.evaluate(() => {
          const h = document.querySelector('#view h1') as HTMLElement;
          return h.scrollWidth <= h.clientWidth;
        });
        assert.equal(h1, true, `${id} 제목 잘림`);
      }
    }
    assert.deepEqual(errors, []);
  });
});

test('B13 AC6 AC40 AC53: 키보드 Tab만으로 pos-back · pos-resend · 두 탭에 닿고, pos-back에서 Enter를 누르면 Borrow 화면', async () => {
  await withApp({ hash: '/position/POS-0084' }, async ({ page, errors }) => {
    const seen: string[] = [];
    await page.locator('body').focus();
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('Tab');
      const id = await activeId(page);
      if (id && !seen.includes(id)) seen.push(id);
    }
    for (const id of ['pos-back', 'pos-resend', 'pos-tab-overview', 'pos-tab-history']) assert.ok(seen.includes(id), `${id} 미도달: ${seen.join(',')}`);
    await page.locator('#pos-back').focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => location.hash === '#/borrow');
    assert.equal(await page.evaluate(() => location.hash), '#/borrow');
    assert.deepEqual(errors, []);
  });
});

test('B13 AC30 AC33 AC34: 키보드만으로 [Resend notice] 모달을 열고 Reason code를 바꾸고 Apply now로 적용한다', async () => {
  await withApp({ hash: '/position/POS-0066?tab=History' }, async ({ page, errors }) => {
    await page.locator('#pos-resend').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('.modal').count(), 1);
    assert.equal(await activeId(page), 'rcode');
    await page.locator('#rcode').selectOption('Other');
    // Apply now 버튼까지 Tab으로 이동해 Enter
    for (let i = 0; i < 8; i++) {
      const isApply = await page.evaluate(() => document.activeElement?.getAttribute('data-modal') === 'apply');
      if (isApply) break;
      await page.keyboard.press('Tab');
    }
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('data-modal')), 'apply');
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('.modal').count(), 0);
    assert.deepEqual((await page.locator('#view tbody tr').first().locator('td').allInnerTexts()).slice(1), ['Admin', 'Notice resent', 'Other']);
    assert.match(await page.locator('#view > .banner').innerText(), / · sent · /);
    assert.deepEqual(errors, []);
  });
});
