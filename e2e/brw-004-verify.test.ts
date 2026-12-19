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

// ---- 스펙 보강(Q24~Q33) 항목을 실제 브라우저로 본다 ----

/** 앱 상태 데이터를 바꾼 뒤 탭을 오가며 Overview를 다시 그린다. */
async function mutateAndRedraw(page: Page, body: string): Promise<void> {
  await page.evaluate(
    async ([b]) => {
      const m = (await import('/dist/app.js' as string)) as { state: { data: unknown } };
      new Function('data', b as string)(m.state.data);
    },
    [body] as const,
  );
  await page.locator('#pos-tab-history').click();
  await page.locator('#pos-tab-overview').click();
}

interface GaugeBox {
  bar: { left: number; width: number };
  marks: Array<{ k: string; center: number; w: number; h: number }>;
  nows: Array<{ center: number; text: string }>;
  labelsBox: { left: number; right: number };
  labels: Array<{ text: string; left: number; right: number; tLeft: number; tRight: number }>;
}
function gaugeBox(page: Page): Promise<GaugeBox> {
  // tsx가 안쪽 함수에 붙이는 이름 도우미가 브라우저에 없으므로 스크립트 글자로 넘긴다
  const script = `(() => {
    const g = document.querySelector('#view .gauge');
    const bar = g.querySelector('.g-bar').getBoundingClientRect();
    const marks = [...g.querySelectorAll('.g-mark')].map((e) => { const r = e.getBoundingClientRect(); return { k: e.getAttribute('data-k'), center: r.left + r.width / 2, w: r.width, h: r.height }; });
    const nows = [...g.querySelectorAll('.g-now')].map((e) => { const r = e.getBoundingClientRect(); return { center: r.left + r.width / 2, text: e.textContent }; });
    const lb = g.querySelector('.g-labels').getBoundingClientRect();
    const labels = [...g.querySelectorAll('.g-labels span')].map((e) => {
      const r = e.getBoundingClientRect();
      const range = document.createRange(); range.selectNodeContents(e); const t = range.getBoundingClientRect();
      return { text: e.textContent, left: r.left, right: r.right, tLeft: t.left, tRight: t.right };
    });
    return { bar: { left: bar.left, width: bar.width }, marks, nows, labelsBox: { left: lb.left, right: lb.right }, labels };
  })()`;
  return page.evaluate(script) as Promise<GaugeBox>;
}

test('AC24 AC46 AC47 EX5 EX24: 실제 화면에서 경계선 4개가 같은 크기로 비율 위치에, 현재 LTV 막대 하나(글자 없음), 눈금 글자 6개는 6등분 칸에 왼쪽 · 가운데 · 오른쪽 정렬(1280px, 400px)', async () => {
  for (const width of [1280, 400]) {
    await withApp({ hash: '/position/POS-0084', width }, async ({ page, errors }) => {
      const g = await gaugeBox(page);
      const at = (pct: number): number => g.bar.left + (g.bar.width * pct) / 100;
      const want: Array<[string, number]> = [
        ['max', (40 / 70) * 100],
        ['a1', (45 / 70) * 100],
        ['a2', (52 / 70) * 100],
        ['lltv', (55 / 70) * 100],
      ];
      assert.deepEqual(g.marks.map((m) => m.k), want.map(([k]) => k), `${width} 경계선 4개`);
      for (const [k, pct] of want) {
        const m = g.marks.find((x) => x.k === k);
        assert.ok(m && Math.abs(m.center - at(pct)) <= 1.5, `${width} ${k} 위치 ${m?.center} 기대 ${at(pct)}`);
      }
      // 네 경계선은 같은 모양(크기)이고 보인다
      const w0 = g.marks[0]?.w ?? 0;
      const h0 = g.marks[0]?.h ?? 0;
      assert.ok(w0 > 0 && h0 > 0, `${width} 경계선 보임`);
      for (const m of g.marks) assert.ok(Math.abs(m.w - w0) < 0.01 && Math.abs(m.h - h0) < 0.01, `${width} ${m.k} 크기`);
      // 현재 LTV: 세로 막대 하나, 수치 글자 없음, 위치 4,604.30 ÷ 9,120 ÷ 0.7
      assert.equal(g.nows.length, 1, `${width} 막대 하나`);
      assert.equal(g.nows[0]?.text, '', `${width} 수치 글자 없음`);
      assert.ok(Math.abs((g.nows[0]?.center ?? 0) - at((4604.3 / 9120 / 0.7) * 100)) <= 1.5, `${width} 현재 LTV 위치`);
      // 눈금 글자: 순서, 같은 폭의 6칸이 게이지 폭을 채움, 칸 안 정렬
      assert.deepEqual(g.labels.map((l) => l.text), ['0%', 'Max 40%', 'Alert 1 45%', 'Alert 2 52%', 'LLTV 55%', '70%']);
      assert.ok(Math.abs(g.labelsBox.left - g.bar.left) <= 1 && Math.abs(g.labelsBox.right - (g.bar.left + g.bar.width)) <= 1, `${width} 눈금 줄 폭 = 게이지 폭`);
      const cw = (g.labels[0]?.right ?? 0) - (g.labels[0]?.left ?? 0);
      for (const l of g.labels) assert.ok(Math.abs(l.right - l.left - cw) <= 1, `${width} "${l.text}" 칸 폭`);
      for (let i = 1; i < g.labels.length; i++) assert.ok((g.labels[i]?.left ?? 0) >= (g.labels[i - 1]?.right ?? 0) - 0.5, `${width} 칸 순서`);
      assert.ok(Math.abs((g.labels[0]?.left ?? 0) - g.labelsBox.left) <= 1 && Math.abs((g.labels[5]?.right ?? 0) - g.labelsBox.right) <= 1, `${width} 첫 칸 · 끝 칸`);
      const first = g.labels[0];
      const last = g.labels[5];
      assert.ok(first && Math.abs(first.tLeft - first.left) <= 1, `${width} "0%" 왼쪽`);
      assert.ok(last && Math.abs(last.tRight - last.right) <= 1, `${width} "70%" 오른쪽`);
      for (const l of g.labels.slice(1, 5)) {
        // 가운데 정렬이면 글자 상자의 가운데가 칸의 가운데와 같다
        assert.ok(Math.abs((l.tLeft + l.tRight) / 2 - (l.left + l.right) / 2) <= 1, `${width} "${l.text}" 가운데`);
      }
      assert.deepEqual(errors, []);
    });
  }
});

test('AC61 EX38: POS-0084 status를 Liquidated로 바꾸면 배너 · Grade 배지 · [Resend notice] 없이 LTV 50.5%와 게이지(72.12%)를 보인다', async () => {
  await withApp({ hash: '/position/POS-0084' }, async ({ page, errors }) => {
    await mutateAndRedraw(page, "data.positions.find((p) => p.id === 'POS-0084').status = 'Liquidated';");
    assert.equal(await page.locator('#view > .banner').count(), 0);
    assert.equal(await page.locator('#pos-resend').count(), 0);
    assert.deepEqual(await page.locator('#view .ph-title .badge').allInnerTexts(), ['Liquidated']);
    assert.equal(await page.locator('#view .pos-ltv').innerText(), '50.5%');
    assert.equal(await page.locator('#view .gauge').count(), 1);
    const g = await gaugeBox(page);
    assert.ok(Math.abs((g.nows[0]?.center ?? 0) - (g.bar.left + g.bar.width * 0.72124)) <= 1.5, '현재 LTV 위치');
    assert.deepEqual(errors, []);
  });
});

test('AC10 EX39: notice.t "Alert 1 (email)"이면 배너에 그대로 보이고 [Resend notice]가 없다', async () => {
  await withApp({ hash: '/position/POS-0084' }, async ({ page, errors }) => {
    assert.equal(await page.locator('#pos-resend').count(), 1);
    await mutateAndRedraw(page, "data.positions.find((p) => p.id === 'POS-0084').notice.t = 'Alert 1 (email)';");
    assert.equal(await page.locator('#pos-resend').count(), 0);
    assert.match(await page.locator('#view > .banner').innerText(), /^Caution · LTV 50\.5% · Last notice Alert 1 \(email\) · 11-15 09:12 · sent · /);
    assert.deepEqual(errors, []);
  });
});

test('AC62 EX40: ACRED max 1e-7이면 카드 "1e-7%", 눈금 "Max 1e-7%", 배너 복귀 문구 "Max Borrow LTV 1e-7%"', async () => {
  await withApp({ hash: '/position/POS-0084' }, async ({ page, errors }) => {
    await mutateAndRedraw(page, "data.collat.find((c) => c.a === 'ACRED').max = 1e-7;");
    const row = page.locator('#view .kv-row', { has: page.locator('.k', { hasText: /^Max Borrow LTV$/ }) });
    assert.equal(await row.locator('.v').innerText(), '1e-7%');
    assert.equal(await page.locator('#view .g-labels span').nth(1).innerText(), 'Max 1e-7%');
    assert.match(await page.locator('#view > .banner').innerText(), / · To return to Max Borrow LTV 1e-7%: repay 4,604\.30 USDC or add /);
    assert.deepEqual(errors, []);
  });
});
