// APR-001 스펙 변경(Q15~Q22) E2E 테스트. AC31~AC41과 바뀐 6장 행을 실제 브라우저로 본다.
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
const h2 = (page: Page): Promise<string> => page.locator('#view h2').innerText();
const ids = (page: Page): Promise<string[]> => page.locator('#view tbody tr.click td:first-child').allInnerTexts();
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

/** 예시 요청, RT 13종 각각, ROLES 각각을 요청자로 가진 요청 목록(AC34). */
async function setAllValues(page: Page): Promise<void> {
  await page.evaluate(
    async ([u, typeKeys, roleKeys]) => {
      const m = (await import(u)) as Mod;
      const base = m.state.data.requests[0];
      if (!base) throw new Error('예시 요청 없음');
      const types = typeKeys.map((type, i) => ({ ...base, id: `REQ-L-${1000 + i}`, type }));
      const bys = roleKeys.map((by, i) => ({ ...base, id: `REQ-L-${2000 + i}`, by }));
      m.state.data.requests = [base, ...types, ...bys];
      m.refresh();
    },
    [M, Object.keys(RT), Object.keys(ROLES)] as const,
  );
}

test('AC31: Request ID 링크를 Ctrl, Meta, Shift와 함께 누르거나 가운데 클릭하면 현재 탭은 #/approvals 목록에 그대로 남는다', async () => {
  const ways = [
    { modifiers: ['Control'] as const },
    ...(process.platform === 'darwin' ? [{ modifiers: ['Meta'] as const }] : []),
    { modifiers: ['Shift'] as const },
    { button: 'middle' as const },
  ];
  for (const w of ways) {
    await withApp({ hash: '/approvals' }, async ({ page, errors }) => {
      const opts = 'button' in w ? { button: w.button } : { modifiers: [...w.modifiers] };
      await page.locator('#view td.c-id a').click(opts);
      await page.waitForTimeout(150);
      assert.equal(await hash(page), '#/approvals', JSON.stringify(w));
      assert.equal(await page.locator('#view h1').innerText(), 'Approvals');
      assert.deepEqual(await ids(page), ['REQ-L-0012']);
      for (const p of page.context().pages()) if (p !== page) await p.close();
      assert.deepEqual(errors, []);
    });
  }
});

test('AC32: Request ID 링크를 보통 클릭하면 #/review/<id>가 되고 history.length는 정확히 1 늘어난다', async () => {
  await withApp({ hash: '/approvals' }, async ({ page, errors }) => {
    const len = await histLen(page);
    await page.locator('#view td.c-id a').click();
    await page.waitForTimeout(150);
    assert.equal(await hash(page), '#/review/REQ-L-0012');
    assert.equal(await histLen(page), len + 1);
    assert.deepEqual(errors, []);
  });
});

test('AC32: Tab으로 Request ID 링크에 초점을 옮겨 Enter를 누르면 #/review/<id>가 되고 history.length는 정확히 1 늘어난다', async () => {
  await withApp({ hash: '/approvals' }, async ({ page, errors }) => {
    const len = await histLen(page);
    await page.locator('#apf').focus();
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('href')), '#/review/REQ-L-0012');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
    assert.equal(await hash(page), '#/review/REQ-L-0012');
    assert.equal(await histLen(page), len + 1);
    assert.deepEqual(errors, []);
  });
});

test('AC33: 요청 행 칸은 글자 12px, 좌우 여백 6px, 칸 내용 최대 폭은 정한 값이고 긴 값도 넘지 않는다', async () => {
  const long = 'W'.repeat(300);
  await withApp({ hash: '/approvals', width: 1280 }, async ({ page, errors }) => {
    const pad = await page.locator('#view tbody tr.click td').evaluateAll((tds) =>
      tds.map((t) => {
        const cs = getComputedStyle(t);
        return [cs.fontSize, cs.paddingLeft, cs.paddingRight];
      }),
    );
    assert.equal(pad.length, 8);
    for (const p of pad) assert.deepEqual(p, ['12px', '6px', '6px']);
    await setRequests(page, [{ id: long, target: long, summary: long, at: long }]);
    const max: Array<[string, string, number]> = [
      ['c-id', '.clip', 80], ['c-type', '.clip', 158], ['c-target', '.clip', 100], ['c-facts', '.clip', 160], ['c-by', '.by', 152], ['c-at', '.clip', 78],
    ];
    for (const [c, inner, px] of max) {
      const s = await page.locator(`#view td.${c} ${inner}`).first().evaluate((e) => ({ max: getComputedStyle(e).maxWidth, w: e.getBoundingClientRect().width }));
      assert.equal(s.max, `${px}px`, c);
      assert.ok(s.w <= px + 0.5, `${c} ${s.w}`);
    }
    // 길이가 긴 값을 받은 네 칸은 최대 폭까지 찬다.
    for (const [c, px] of [['c-id', 80], ['c-target', 100], ['c-facts', 160], ['c-at', 78]] as const) {
      const w = await page.locator(`#view td.${c} .clip`).evaluate((e) => e.getBoundingClientRect().width);
      assert.ok(Math.abs(w - px) < 1, `${c} ${w}`);
    }
    assert.deepEqual(errors, []);
  });
});

test('AC34: 1280px에서 예시 데이터, RT 13종 표시 이름, ROLES 이름과 배지, 열 머리 8개는 잘리지 않고 머리는 한 줄이다', async () => {
  for (const role of ['ops', 'appr', 'co']) {
    await withApp({ hash: '/approvals', width: 1280 }, async ({ page, errors }) => {
      await page.selectOption('#role', role);
      await setAllValues(page);
      await page.selectOption('#apf', 'All');
      assert.equal(await page.locator('#view tbody tr.click').count(), 1 + 13 + 4);
      assert.equal(await page.locator('#view td.c-by .badge.info').count() > 0, true, role);
      const clipped = await page.locator('#view tbody tr.click').evaluateAll((rows) =>
        rows.flatMap((r) =>
          Array.from(r.querySelectorAll<HTMLElement>('.clip, .badge'))
            .filter((e) => e.scrollWidth > e.clientWidth)
            .map((e) => `${r.querySelector('td')?.textContent ?? ''} ${e.textContent ?? ''}`),
        ),
      );
      assert.deepEqual(clipped, [], role);
      const heads = await page.locator('#view thead th').evaluateAll((ths) =>
        ths.map((th) => {
          const range = document.createRange();
          range.selectNodeContents(th);
          const tops = new Set(Array.from(range.getClientRects()).map((r) => Math.round(r.top)));
          return { text: th.textContent ?? '', over: th.scrollWidth > th.clientWidth, lines: tops.size };
        }),
      );
      assert.equal(heads.length, 8);
      for (const h of heads) {
        assert.equal(h.over, false, h.text);
        assert.equal(h.lines, 1, h.text);
      }
      assert.deepEqual(errors, []);
    });
  }
});

test('AC35: Approver role 칸과 열 머리는 단어 사이 줄바꿈을 허용한다', async () => {
  await withApp({ hash: '/approvals' }, async ({ page }) => {
    const ws = await page.evaluate(() =>
      [document.querySelector('#view td.c-role'), ...Array.from(document.querySelectorAll('#view thead th'))].map((e) => getComputedStyle(e as Element).whiteSpace),
    );
    assert.equal(ws.length, 9);
    for (const w of ws) assert.ok(!['nowrap', 'pre'].includes(w), w);
  });
});

test('AC36 6장(400px): 폭 400px에서 .table-wrap만 가로로 스크롤되고 문서 전체에는 가로 스크롤이 없다', async () => {
  await withApp({ hash: '/approvals', width: 400 }, async ({ page, errors }) => {
    assert.ok((await page.locator('#view tbody tr.click').count()) > 0);
    assert.ok((await page.locator('#view .table-wrap').evaluate((e) => e.scrollWidth - e.clientWidth)) > 0);
    assert.ok((await docScrollX(page)) <= 0);
    assert.deepEqual(errors, []);
  });
});

test('AC37: Lending 탭을 누르면 주소가 #/approvals?tab=Lending이 되고 history.length는 늘지 않는다', async () => {
  await withApp({ hash: '/approvals' }, async ({ page, errors }) => {
    assert.equal(await hash(page), '#/approvals');
    const len = await histLen(page);
    await page.locator('#view [data-tab="Lending"]').click();
    await page.waitForTimeout(100);
    assert.equal(await hash(page), '#/approvals?tab=Lending');
    assert.equal(await histLen(page), len);
    assert.equal(await page.locator('#view .tab.on[aria-selected="true"]').innerText(), 'Lending');
    assert.deepEqual(errors, []);
  });
});

test('AC38: 라이트와 다크 테마에서 요청 행에 마우스를 올리면 칸 배경이 --head 토큰 색이고 No requests 행은 바뀌지 않는다', async () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    await withApp({ hash: '/approvals', colorScheme }, async ({ page }) => {
      const head = await page.evaluate(() => {
        const probe = document.createElement('span');
        probe.style.backgroundColor = 'var(--head)';
        document.body.appendChild(probe);
        const c = getComputedStyle(probe).backgroundColor;
        probe.remove();
        return c;
      });
      const bgs = (sel: string): Promise<string[]> => page.locator(sel).evaluateAll((tds) => tds.map((t) => getComputedStyle(t).backgroundColor));
      assert.ok((await bgs('#view tbody tr.click td')).every((c) => c !== head), colorScheme);
      await page.locator('#view tbody tr.click td.c-role').hover();
      await page.waitForTimeout(50);
      const hovered = await bgs('#view tbody tr.click td');
      assert.equal(hovered.length, 8);
      for (const c of hovered) assert.equal(c, head, colorScheme);
      await page.selectOption('#apf', 'Approved');
      const before = await bgs('#view tbody td.empty');
      await page.locator('#view tbody td.empty').hover();
      await page.waitForTimeout(50);
      assert.deepEqual(await bgs('#view tbody td.empty'), before, colorScheme);
    });
  }
});

test('AC39: Request ID 링크의 글자색은 칸(td) 글자색과 같고 밑줄이 있다', async () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    await withApp({ hash: '/approvals', colorScheme }, async ({ page }) => {
      const s = await page.locator('#view td.c-id a').evaluate((a) => ({
        color: getComputedStyle(a).color,
        td: getComputedStyle(a.closest('td') as HTMLElement).color,
        line: getComputedStyle(a).textDecorationLine,
      }));
      assert.equal(s.color, s.td, colorScheme);
      assert.ok(s.line.includes('underline'), s.line);
    });
  }
});

test('AC40: #apf와 카드 제목 h2(Lending · N)가 같은 카드 머리 요소 안에 있다', async () => {
  await withApp({ hash: '/approvals' }, async ({ page }) => {
    const same = await page.evaluate(() => {
      const f = document.getElementById('apf');
      const h = Array.from(document.querySelectorAll('#view h2')).find((e) => (e.textContent ?? '').startsWith('Lending · '));
      return !!f && !!h && f.parentElement === h.parentElement && !!h.parentElement?.closest('.card');
    });
    assert.ok(same);
  });
});

test('AC41: 키보드로 #apf 값을 바꾸면 제목과 표가 새 값 기준으로 다시 그려지고 초점은 #apf에 있다', async () => {
  await withApp({ hash: '/approvals' }, async ({ page, errors }) => {
    await setRequests(page, [{ id: 'REQ-A', status: 'In Review' }, { id: 'REQ-B', status: 'Approved' }]);
    await page.locator('#apf').focus();
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(80);
    assert.equal(await page.locator('#apf').inputValue(), 'Approved');
    assert.equal(await h2(page), 'Lending · 1');
    assert.deepEqual(await ids(page), ['REQ-B']);
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'apf');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(80);
    assert.equal(await page.locator('#apf').inputValue(), 'All');
    assert.equal(await h2(page), 'Lending · 2');
    assert.deepEqual(await ids(page), ['REQ-A', 'REQ-B']);
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'apf');
    assert.deepEqual(errors, []);
  });
});

test('6장(Q22): 필터를 바꾼 뒤 행을 눌러 검토 화면에 갔다가 뒤로 가기나 Approvals 메뉴로 돌아오면 In Review 기준이다', async () => {
  for (const back of ['history', 'menu'] as const) {
    await withApp({ hash: '/approvals' }, async ({ page, errors }) => {
      await setRequests(page, [{ id: 'REQ-A', status: 'In Review' }, { id: 'REQ-B', status: 'Approved' }, { id: 'REQ-C', status: 'Approved' }]);
      await page.selectOption('#apf', 'Approved');
      assert.equal(await h2(page), 'Lending · 2');
      await page.locator('#view tbody tr.click td.c-target').first().click();
      await page.waitForTimeout(100);
      assert.equal(await hash(page), '#/review/REQ-B');
      if (back === 'history') await page.goBack();
      else await page.locator('#nav a[data-key="approvals"]').click();
      await page.waitForTimeout(100);
      assert.equal(await hash(page), '#/approvals', back);
      assert.equal(await page.locator('#apf').inputValue(), 'In Review', back);
      assert.equal(await h2(page), 'Lending · 1', back);
      assert.deepEqual(await ids(page), ['REQ-A'], back);
      assert.deepEqual(errors, []);
    });
  }
});
