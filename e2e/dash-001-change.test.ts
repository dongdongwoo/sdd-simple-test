// DASH-001 스펙 변경 E2E 테스트(AC29, AC30, AC31, AC35, E9). 실제 브라우저에서 배치를 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Frame, Page } from 'playwright-core';
import { openApp, type App, type OpenOptions } from './helpers.ts';
import { SAMPLE } from '../web/data/sample.ts';
import { dashboardHtml } from '../web/views/dashboard.ts';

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

interface Box {
  top: number;
  bottom: number;
  left: number;
  right: number;
  width: number;
  title: string;
}

async function cardBoxes(page: Page | Frame): Promise<Box[]> {
  return page.locator('#view .dash-card').evaluateAll((els) =>
    els.map((e) => {
      const r = e.getBoundingClientRect();
      return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, width: r.width, title: e.querySelector('h2')?.textContent ?? '' };
    }),
  );
}

function assertOneColumn(b: Box[], msg: string): void {
  assert.deepEqual(b.map((x) => x.title), ['Earn', 'Borrow', 'Markets'], msg);
  for (let i = 1; i < b.length; i++) assert.ok(b[i]!.top >= b[i - 1]!.bottom, `${msg} ${i}`);
}

function assertThreeColumns(b: Box[], msg: string): void {
  assert.deepEqual(b.map((x) => x.title), ['Earn', 'Borrow', 'Markets'], msg);
  for (let i = 1; i < b.length; i++) {
    assert.equal(b[i]!.top, b[0]!.top, `${msg} ${i}`);
    assert.ok(b[i]!.left >= b[i - 1]!.right, `${msg} ${i}`);
  }
}

// ---- AC29 ----
/** 값이 카드 폭보다 긴 데이터: 매우 큰 금액과 큰 Grade 건수. */
function longData(): typeof SAMPLE {
  const d = structuredClone(SAMPLE);
  const base = d.positions.find((p) => p.id === 'POS-0102')!;
  d.vaults = d.vaults.map((v) => ({ ...v, tvl: 123456789012345, avail: 123456789012345, dapN: 123456789012345 }));
  d.positions = Array.from({ length: 1200 }, (_, i) => ({ ...base, id: `P${i}`, debt: 123456789012 }));
  for (const rows of Object.values(d.lps)) for (const l of rows) l.sup = 123456789012345;
  return d;
}

interface WrapResult {
  out: string[];
  wrapped: number;
  longRows: number;
}

/** 카드 안 줄바꿈 검사: 가로 스크롤·말줄임·카드 밖 글자가 없고, 한 줄에 안 들어가는 라벨·값 줄은 값이 다음 줄로 내려간다. */
async function wrapCheck(page: Page): Promise<WrapResult> {
  return page.locator('#view .dash-card').evaluateAll((cards) => {
      const out: string[] = [];
      let wrapped = 0;
      let longRows = 0;
      for (const c of cards) {
        const cr = c.getBoundingClientRect();
        // 카드 안 가로 스크롤과 말줄임이 없다
        for (const e of [c, ...Array.from(c.querySelectorAll('*'))]) {
          if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') out.push(`scroll ${e.className}`);
          if (getComputedStyle(e).textOverflow === 'ellipsis') out.push(`ellipsis ${e.className}`);
        }
        // 어떤 글자도 카드 오른쪽 끝을 넘지 않는다
        const walker = document.createTreeWalker(c, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          if ((n.textContent ?? '').trim() === '') continue;
          const range = document.createRange();
          range.selectNodeContents(n);
          for (const rr of Array.from(range.getClientRects())) {
            if (rr.right > cr.right + 0.5 || rr.left < cr.left - 0.5) out.push(`text "${(n.textContent ?? '').slice(0, 20)}"`);
          }
        }
        // 라벨과 값이 한 줄에 들어가지 않으면 값이 다음 줄로 내려간다
        for (const row of Array.from(c.querySelectorAll('.kv-row'))) {
          const k = row.querySelector('.k')!.getBoundingClientRect();
          const v = row.querySelector('.v')!;
          const vr = v.getBoundingClientRect();
          const rowWidth = row.getBoundingClientRect().width;
          // 값을 한 줄로 놓았을 때의 폭: Grade 배지 줄은 배지 폭과 간격(4px)의 합, 그 밖은 글자 폭
          const badges = Array.from(v.querySelectorAll('.badge'));
          let textWidth = badges.reduce((a, b) => a + b.getBoundingClientRect().width, 0) + 4 * Math.max(0, badges.length - 1);
          if (badges.length === 0) {
            const range = document.createRange();
            range.selectNodeContents(v);
            textWidth = Array.from(range.getClientRects()).reduce((a, x) => a + x.width, 0);
          }
          if (k.width + textWidth + 12 > rowWidth) {
            longRows += 1;
            if (vr.top >= k.bottom - 0.5) wrapped += 1;
            else out.push(`not wrapped ${row.textContent}`);
          }
        }
      }
      return { out, wrapped, longRows };
    });
}

test('AC29: 768px에서 값과 Grade 배지 줄이 카드 폭보다 길면 카드 안에서 줄바꿈되고 카드 오른쪽 끝을 넘지 않는다', async () => {
  const html = dashboardHtml(longData());
  await withApp({ hash: '/dashboard', width: 768 }, async ({ page, errors }) => {
    await page.evaluate((h) => {
      const v = document.getElementById('view');
      if (v) v.innerHTML = h;
    }, html);
    const b = await cardBoxes(page);
    assertThreeColumns(b, '768');
    // 세 카드 폭이 같다
    for (const x of b) assert.ok(Math.abs(x.width - b[0]!.width) < 0.5, `폭 ${x.width} ${b[0]!.width}`);
    const r = await wrapCheck(page);
    assert.deepEqual(r.out, []);
    assert.ok(r.longRows > 0, '긴 값 줄이 있어야 한다(전제)');
    assert.equal(r.wrapped, r.longRows);
    // 모든 글자가 그대로 보인다(값 글자가 화면 HTML과 같다)
    const texts = await page.locator('#view .dash-card .v').allInnerTexts();
    assert.ok(texts.some((t) => t.replace(/\s+/g, ' ').includes('S 0 N 0 C 0 L 1,200')), texts.join('|'));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
    assert.deepEqual(errors, []);
  });
});

// ---- AC35 ----
/** 400px 1열 카드 폭보다 값과 Grade 배지 줄(라벨 포함)이 긴 데이터: AC29보다 더 큰 금액(E12, 상한 없음)과 네 등급 모두 큰 건수. */
function longerData(): typeof SAMPLE {
  const d = structuredClone(SAMPLE);
  const p = d.positions.find((x) => x.id === 'POS-0110')!; // tAAPL 담보 마켓
  d.price.tAAPL = 1;
  const debts = [30, 42, 50, 60]; // 평가액 100 → S, N, C, L
  d.positions = debts.flatMap((debt, g) => Array.from({ length: 333333 + g }, (_, i) => ({ ...p, id: `G${g}-${i}`, qty: 100, debt })));
  const big = 123456789012345678000;
  d.vaults = d.vaults.map((v) => ({ ...v, tvl: big, avail: big, dapN: big }));
  for (const rows of Object.values(d.lps)) for (const l of rows) l.sup = big;
  return d;
}

test('AC35: 400px 1열에서 값과 Grade 배지 줄이 카드 폭보다 길면 카드 안에서 줄바꿈되고 카드 오른쪽 끝을 넘지 않으며 본문 가로 스크롤이 없다', async () => {
  const html = dashboardHtml(longerData());
  await withApp({ hash: '/dashboard', width: 400 }, async ({ page, errors }) => {
    await page.evaluate((h) => {
      const v = document.getElementById('view');
      if (v) v.innerHTML = h;
    }, html);
    assertOneColumn(await cardBoxes(page), '400');
    const r = await wrapCheck(page);
    assert.deepEqual(r.out, []);
    assert.ok(r.longRows > 0, '긴 값 줄이 있어야 한다(전제)');
    assert.equal(r.wrapped, r.longRows);
    // Grade 배지 줄이 라벨과 한 줄에 들어가지 않아 다음 줄로 내려가고, 네 배지가 카드 안에 있다
    const g = await page.locator('#view .dash-card[data-card="borrow"]').evaluate((card) => {
      const cr = card.getBoundingClientRect();
      const row = Array.from(card.querySelectorAll('.kv-row')).find((x) => x.querySelector('.grades'))!;
      const k = row.querySelector('.k')!.getBoundingClientRect();
      const badges = Array.from(row.querySelectorAll('.badge')).map((b) => b.getBoundingClientRect());
      const oneLine = k.width + 12 + badges.reduce((a, b) => a + b.width, 0) + 4 * (badges.length - 1);
      return {
        n: badges.length,
        long: oneLine > row.getBoundingClientRect().width,
        below: badges.every((b) => b.top >= k.bottom - 0.5),
        inside: badges.every((b) => b.left >= cr.left - 0.5 && b.right <= cr.right + 0.5),
      };
    });
    assert.deepEqual(g, { n: 4, long: true, below: true, inside: true });
    // 모든 글자가 그대로 보인다
    const texts = await page.locator('#view .dash-card .v').allInnerTexts();
    assert.ok(texts.some((t) => t.replace(/\s+/g, ' ').includes('S 333,333 N 333,334 C 333,335 L 333,336')), texts.join('|'));
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth && document.body.scrollWidth <= document.documentElement.clientWidth),
      '본문 가로 스크롤',
    );
    assert.deepEqual(errors, []);
  });
});

// ---- AC30 ----
test('AC30: 1280px로 연 뒤 다시 그리지 않고 창 폭을 400px, 1280px로 바꾸면 1열, 3열로 바로 다시 놓인다', async () => {
  await withApp({ hash: '/dashboard', width: 1280 }, async ({ page, errors }) => {
    assertThreeColumns(await cardBoxes(page), '1280 처음');
    // 다시 그리지 않았음을 확인하는 표식
    await page.evaluate(() => document.querySelector('#view .dash-card')?.setAttribute('data-mark', '1'));
    await page.setViewportSize({ width: 400, height: 800 });
    await page.waitForTimeout(50);
    assertOneColumn(await cardBoxes(page), '400');
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForTimeout(50);
    assertThreeColumns(await cardBoxes(page), '1280 다시');
    assert.equal(await page.locator('#view .dash-card[data-mark="1"]').count(), 1);
    assert.deepEqual(errors, []);
  });
});

test('AC30: 경계는 뷰포트 CSS 폭이며 768px보다 작은 소수 폭(767.5px)은 1열이다', async () => {
  // Chrome은 뷰포트와 iframe 폭을 정수 CSS px로 맞추므로 767.5px 뷰포트를 직접 만들 수 없다.
  // 그래서 3열로 바꾸는 규칙이 뷰포트 미디어 쿼리 (min-width: 768px) 하나뿐임을 CSSOM에서 확인하고(767.5 < 768이라 1열),
  // 767px과 768px의 실제 배치와 함께 본다.
  await withApp({ hash: '/dashboard', width: 1280 }, async ({ page }) => {
    const rules = await page.evaluate(() => {
      const out: Array<{ media: string; cols: string }> = [];
      const walk = (list: CSSRuleList, media: string): void => {
        for (const r of Array.from(list)) {
          if (r instanceof CSSMediaRule) walk(r.cssRules, r.conditionText);
          else if (r instanceof CSSStyleRule && /(^|[\s,])\.dash-cards(?![\w-])/.test(r.selectorText) && r.style.gridTemplateColumns) {
            out.push({ media, cols: r.style.gridTemplateColumns });
          }
          else if ('cssRules' in r && !(r instanceof CSSStyleRule)) out.push({ media: `other ${r.constructor.name}`, cols: '' });
        }
      };
      for (const sh of Array.from(document.styleSheets)) walk(sh.cssRules, '');
      return out;
    });
    assert.deepEqual(rules, [
      { media: '', cols: 'minmax(0px, 1fr)' },
      { media: '(min-width: 768px)', cols: 'repeat(3, minmax(0px, 1fr))' },
    ]);
  });
  for (const [width, cols] of [[767, 1], [768, 3]] as const) {
    await withApp({ hash: '/dashboard', width }, async ({ page }) => {
      const b = await cardBoxes(page);
      if (cols === 1) assertOneColumn(b, String(width));
      else assertThreeColumns(b, String(width));
    });
  }
});

// ---- AC31 ----
test('AC31: 1열(400px)의 세로 간격과 3열(1280px)의 가로 간격이 모두 16px이다', async () => {
  await withApp({ hash: '/dashboard', width: 400 }, async ({ page }) => {
    const b = await cardBoxes(page);
    assertOneColumn(b, '400');
    for (let i = 1; i < 3; i++) assert.ok(Math.abs(b[i]!.top - b[i - 1]!.bottom - 16) < 0.5, `400 ${i} ${b[i]!.top - b[i - 1]!.bottom}`);
  });
  await withApp({ hash: '/dashboard', width: 1280 }, async ({ page }) => {
    const b = await cardBoxes(page);
    assertThreeColumns(b, '1280');
    for (let i = 1; i < 3; i++) assert.ok(Math.abs(b[i]!.left - b[i - 1]!.right - 16) < 0.5, `1280 ${i} ${b[i]!.left - b[i - 1]!.right}`);
  });
});

// ---- E9 ----
test('E9: [Open]을 연달아 눌러도 같은 화면으로 가고, Dashboard로 돌아오면 수치가 그대로다', async () => {
  await withApp({ hash: '/dashboard' }, async ({ page, errors }) => {
    const before = await page.locator('#view .dash-cards').innerText();
    for (const [id, want] of [['#dash-open-earn', '#/earn'], ['#dash-open-borrow', '#/borrow'], ['#dash-open-markets', '#/markets']] as const) {
      await page.locator(id).dblclick();
      await page.waitForTimeout(60);
      assert.equal(await page.evaluate(() => location.hash), want);
      await page.evaluate(() => {
        location.hash = '#/dashboard';
      });
      await page.waitForSelector('#view .dash-cards');
      assert.equal(await page.locator('#view .dash-cards').innerText(), before, id);
    }
    assert.deepEqual(errors, []);
  });
});
