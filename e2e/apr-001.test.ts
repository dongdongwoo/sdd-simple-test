// APR-001 Approvals › Lending 요청 목록 E2E 테스트. 필터 조작, 이동, 키보드, 말줄임과 폭을 실제 브라우저로 본다.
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

async function goMenu(page: Page, key: string): Promise<void> {
  await page.locator(`#nav a[data-key="${key}"]`).click();
  await page.waitForTimeout(50);
}

test('AC1 AC2 AC3 AC25 EX1: 제목, 부제, Lending 탭(선택, class on), 상태 필터(apf, aria-label Status, 보이는 label 없음)', async () => {
  await withApp({ hash: '/approvals' }, async ({ page, errors }) => {
    assert.equal(await page.locator('#view h1').innerText(), 'Approvals');
    assert.equal(await page.locator('#view .page-head .sub').innerText(), 'Requests that need a second person');
    assert.deepEqual(await page.locator('#view [role="tab"]').allInnerTexts(), ['Lending']);
    assert.equal(await page.locator('#view .tab.on[aria-selected="true"]').innerText(), 'Lending');
    assert.deepEqual(await page.locator('#apf option').allInnerTexts(), ['In Review', 'Approved', 'Rejected', 'All']);
    assert.equal(await page.locator('#apf').getAttribute('aria-label'), 'Status');
    assert.equal(await page.locator('label[for="apf"]').count(), 0);
    assert.equal(await page.locator('#apf').evaluate((e) => (e as HTMLSelectElement).labels?.length ?? 0), 0);
    assert.equal(await h2(page), 'Lending · 1');
    assert.deepEqual(await page.locator('#view tbody tr.click td').allTextContents(), [
      'REQ-L-0012', 'Lending Settings change', 'ACRED LTV steps', 'ACRED Alert 2 52% → 50%', 'Approver', 'Ops Lee Your request', '11-17 09:20', 'In Review',
    ]);
    assert.equal(await page.locator('#view td.c-by .badge.info').innerText(), 'Your request');
    assert.equal(await page.locator('#view td.c-status .badge.warn').innerText(), 'In Review');
    assert.deepEqual(errors, []);
  });
});

test('AC2: Lending 탭을 눌러도 필터 값과 표 내용이 바뀌지 않는다', async () => {
  await withApp({ hash: '/approvals' }, async ({ page, errors }) => {
    await page.selectOption('#apf', 'All');
    const before = await page.locator('#view table').innerHTML();
    await page.locator('#view [data-tab="Lending"]').click();
    assert.equal(await page.locator('#apf').inputValue(), 'All');
    assert.equal(await page.locator('#view table').innerHTML(), before);
    assert.equal(await page.locator('#view .tab.on[aria-selected="true"]').innerText(), 'Lending');
    assert.deepEqual(errors, []);
  });
});

test('AC4 AC5 AC6 AC8 EX4 EX5 EX6: 필터 기본값 In Review, 바꾸면 상태별로 거르고 주소에 싣지 않으며 새로 고침하면 In Review', async () => {
  await withApp({ hash: '/approvals' }, async ({ page, errors }) => {
    assert.equal(await page.locator('#apf').inputValue(), 'In Review');
    for (const [f, n] of [['Approved', 0], ['Rejected', 0], ['All', 1], ['In Review', 1]] as const) {
      await page.selectOption('#apf', f);
      assert.equal(await h2(page), `Lending · ${n}`, f);
      assert.equal(await page.locator('#view tbody tr.click').count(), n, f);
      if (n === 0) assert.equal(await page.locator('#view tbody td.empty[colspan="8"]').innerText(), 'No requests');
      assert.equal(await hash(page), '#/approvals');
      assert.equal(await page.evaluate(() => document.activeElement?.id), 'apf');
    }
    await page.selectOption('#apf', 'Approved');
    await page.reload();
    await page.waitForSelector('#apf');
    assert.equal(await page.locator('#apf').inputValue(), 'In Review');
    assert.equal(await h2(page), 'Lending · 1');
    assert.deepEqual(errors, []);
  });
});

test('AC7 EX20: 필터를 바꾼 뒤 다른 메뉴에 갔다가 Approvals 메뉴를 누르거나 Approvals 메뉴를 다시 누르면 In Review', async () => {
  await withApp({ hash: '/approvals' }, async ({ page, errors }) => {
    await page.selectOption('#apf', 'Approved');
    await goMenu(page, 'dashboard');
    await goMenu(page, 'approvals');
    assert.equal(await page.locator('#apf').inputValue(), 'In Review');
    assert.equal(await h2(page), 'Lending · 1');
    assert.deepEqual(await ids(page), ['REQ-L-0012']);
    await page.selectOption('#apf', 'Rejected');
    assert.equal(await h2(page), 'Lending · 0');
    await goMenu(page, 'approvals');
    assert.equal(await page.locator('#apf').inputValue(), 'In Review');
    assert.equal(await h2(page), 'Lending · 1');
    assert.deepEqual(errors, []);
  });
});

test('AC10 AC15 AC16 EX7: 합성 데이터 D의 행 순서와, 역할을 바꾸면 Your request 배지가 바뀐 역할 기준', async () => {
  await withApp({ hash: '/approvals' }, async ({ page, errors }) => {
    await setRequests(page, [
      { id: 'REQ-L-0014', type: 'lp_register', target: 'Institution B', summary: 'Register LP', by: 'co', at: '11-17 10:00', status: 'In Review' },
      { id: 'REQ-L-0013', type: 'toggle_on', target: 'BUIDL · 2026-12-31', summary: 'Exposed ON', by: 'ops', at: '11-17 09:40', status: 'Approved' },
      { status: 'Rejected' },
    ]);
    await page.selectOption('#apf', 'All');
    assert.deepEqual(await ids(page), ['REQ-L-0014', 'REQ-L-0013', 'REQ-L-0012']);
    const mine = (): Promise<string[]> =>
      page.locator('#view tbody tr.click').evaluateAll((rows) => rows.filter((r) => r.querySelector('td.c-by .badge.info')).map((r) => r.querySelector('td')?.innerText ?? ''));
    assert.deepEqual(await mine(), ['REQ-L-0013', 'REQ-L-0012']);
    await page.selectOption('#role', 'co');
    assert.equal(await page.locator('#apf').inputValue(), 'All');
    assert.deepEqual(await mine(), ['REQ-L-0014']);
    assert.equal(await h2(page), 'Lending · 3');
    await page.selectOption('#role', 'appr');
    assert.deepEqual(await mine(), []);
    assert.deepEqual(errors, []);
  });
});

test('AC18 EX21: 행의 아무 칸이나 누르면 #/review/<id>로 이동한다(이력 한 칸)', async () => {
  for (const col of [2, 4, 5, 8]) {
    await withApp({ hash: '/approvals' }, async ({ page, errors }) => {
      const len = await histLen(page);
      await page.locator(`#view tbody tr.click td:nth-child(${col})`).click();
      await page.waitForTimeout(80);
      assert.equal(await hash(page), '#/review/REQ-L-0012', String(col));
      assert.equal(await page.locator('#crumb').innerText(), 'Home / Approvals / Request');
      assert.equal(await histLen(page), len + 1);
      assert.deepEqual(errors, []);
    });
  }
});

test('AC18 AC19: Request ID 링크를 누르면 같은 검토 화면으로 이동한다', async () => {
  await withApp({ hash: '/approvals' }, async ({ page, errors }) => {
    await page.locator('#view td.c-id a').click();
    await page.waitForTimeout(80);
    assert.equal(await hash(page), '#/review/REQ-L-0012');
    assert.equal(await page.locator('#crumb').innerText(), 'Home / Approvals / Request');
    await page.goBack();
    await page.waitForTimeout(80);
    assert.equal(await hash(page), '#/approvals');
    assert.equal(await page.locator('#apf').inputValue(), 'In Review');
    assert.deepEqual(errors, []);
  });
});

test('AC19: Request ID 칸은 #/review/<id> 링크이고 Tab으로 초점을 옮겨 Enter를 누르면 검토 화면으로 간다', async () => {
  await withApp({ hash: '/approvals' }, async ({ page, errors }) => {
    assert.equal(await page.locator('#view td.c-id a').getAttribute('href'), '#/review/REQ-L-0012');
    assert.equal(await page.locator('#view td.c-id a').innerText(), 'REQ-L-0012');
    await page.locator('#apf').focus();
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('href')), '#/review/REQ-L-0012');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(80);
    assert.equal(await hash(page), '#/review/REQ-L-0012');
    assert.equal(await page.locator('#crumb').innerText(), 'Home / Approvals / Request');
    assert.deepEqual(errors, []);
  });
});

test('AC21 AC22: Request ID 글자는 Type 글자보다 굵고, 요청 행 위 커서는 pointer, No requests 행은 아니다', async () => {
  await withApp({ hash: '/approvals' }, async ({ page }) => {
    const weight = (sel: string): Promise<number> => page.locator(sel).evaluate((e) => Number(getComputedStyle(e).fontWeight));
    assert.ok((await weight('#view td.c-id a')) > (await weight('#view td.c-type .clip')));
    for (const sel of ['#view tbody tr.click', '#view td.c-target', '#view td.c-role', '#view td.c-status']) {
      assert.equal(await page.locator(sel).evaluate((e) => getComputedStyle(e).cursor), 'pointer', sel);
    }
    await page.selectOption('#apf', 'Approved');
    assert.notEqual(await page.locator('#view td.empty').evaluate((e) => getComputedStyle(e).cursor), 'pointer');
  });
});

test('AC26: 라이트와 다크 테마에서 Tab으로 초점을 옮긴 Request ID 링크에 토큰 색 외곽선이 보인다', async () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    await withApp({ hash: '/approvals', colorScheme }, async ({ page }) => {
      await page.locator('#apf').focus();
      await page.keyboard.press('Tab');
      const o = await page.evaluate(() => {
        const a = document.activeElement as HTMLElement;
        const cs = getComputedStyle(a);
        const probe = document.createElement('span');
        probe.style.color = 'var(--accent)';
        document.body.appendChild(probe);
        const accent = getComputedStyle(probe).color;
        probe.remove();
        return { tag: a.tagName, style: cs.outlineStyle, width: parseFloat(cs.outlineWidth), color: cs.outlineColor, accent };
      });
      assert.equal(o.tag, 'A', colorScheme);
      assert.notEqual(o.style, 'none');
      assert.ok(o.width > 0);
      assert.equal(o.color, o.accent, colorScheme);
    });
  }
});

test('AC23 AC27 AC29 AC30 EX23: 1280px에서 긴 Target, Key facts는 한 줄 말줄임, title은 전체 값, 표와 문서에 가로 스크롤 없음', async () => {
  const long = 'W'.repeat(200);
  await withApp({ hash: '/approvals', width: 1280 }, async ({ page, errors }) => {
    await setRequests(page, [{ target: long, summary: long }]);
    for (const c of ['c-target', 'c-facts']) {
      const s = await page.locator(`#view td.${c} .clip`).evaluate((e) => {
        const cs = getComputedStyle(e);
        return { to: cs.textOverflow, ws: cs.whiteSpace, over: e.scrollWidth > e.clientWidth, h: e.getBoundingClientRect().height };
      });
      assert.equal(s.to, 'ellipsis', c);
      assert.equal(s.ws, 'nowrap', c);
      assert.ok(s.over, c);
      assert.ok(s.h < 24, c);
      assert.equal(await page.locator(`#view td.${c}`).getAttribute('title'), long);
    }
    const titles = await page.locator('#view tbody tr.click td').evaluateAll((tds) => tds.map((t) => t.getAttribute('title')));
    assert.deepEqual(titles, ['REQ-L-0012', 'Lending Settings change', long, long, null, 'Ops Lee', '11-17 09:20', null]);
    const wrap = await page.locator('#view .table-wrap').evaluate((e) => e.scrollWidth - e.clientWidth);
    assert.ok(wrap <= 0, `table-wrap ${wrap}`);
    assert.ok((await docScrollX(page)) <= 0);
    const b = await page.locator('#view td.c-by .badge').evaluate((e) => {
      const r = e.getBoundingClientRect();
      const td = (e.closest('td') as HTMLElement).getBoundingClientRect();
      return { fits: e.scrollWidth <= e.clientWidth, inside: r.left >= td.left && r.right <= td.right && r.top >= td.top && r.bottom <= td.bottom };
    });
    assert.ok(b.fits && b.inside);
    assert.deepEqual(errors, []);
  });
});

test('AC27 AC30: 1280px에서 여섯 칸 모두 매우 길고 1,234건이어도 말줄임과 title, 표와 문서에 가로 스크롤 없음', async () => {
  const long = (c: string): string => c.repeat(300);
  await withApp({ hash: '/approvals', width: 1280 }, async ({ page, errors }) => {
    await page.selectOption('#role', 'co');
    const rows = Array.from({ length: 1234 }, (_, i) => ({ id: `${long('I')}${i}`, type: 'collat_remove', target: long('T'), summary: long('S'), by: 'co', at: long('9'), status: i % 2 ? 'In Review' : 'Approved' }));
    await setRequests(page, rows);
    await page.selectOption('#apf', 'All');
    assert.equal(await h2(page), 'Lending · 1,234');
    const first = await page.locator('#view tbody tr.click').first().evaluate((tr) =>
      Array.from(tr.querySelectorAll<HTMLElement>('.clip')).map((e) => ({ to: getComputedStyle(e).textOverflow, over: e.scrollWidth > e.clientWidth })),
    );
    assert.equal(first.length, 6);
    for (const [i, f] of first.entries()) {
      assert.equal(f.to, 'ellipsis', String(i));
      // Type("Approved collateral remove")와 Requested by("Dana Park")는 값이 짧아 넘치지 않는다.
      if (i !== 1 && i !== 4) assert.ok(f.over, String(i));
    }
    const titles = await page.locator('#view tbody tr.click').first().evaluate((tr) => Array.from(tr.children).map((t) => t.getAttribute('title')));
    assert.deepEqual(titles, [`${long('I')}0`, 'Approved collateral remove', long('T'), long('S'), null, 'Dana Park', long('9'), null]);
    assert.ok((await page.locator('#view .table-wrap').evaluate((e) => e.scrollWidth - e.clientWidth)) <= 0);
    assert.ok((await docScrollX(page)) <= 0);
    assert.deepEqual(errors, []);
  });
});

test('AC28: 이름이 칸에 들어가지 않으면 이름만 말줄임되고 Your request 배지는 잘리지 않고 칸 안에 있다', async () => {
  await withApp({ hash: '/approvals', width: 1280 }, async ({ page }) => {
    // 칸을 좁혀 이름이 넘치게 한다.
    await page.addStyleTag({ content: '.apr-table .c-by .by{max-width:100px}' });
    const s = await page.locator('#view td.c-by').evaluate((td) => {
      const name = td.querySelector('.clip') as HTMLElement;
      const b = td.querySelector('.badge') as HTMLElement;
      const r = b.getBoundingClientRect();
      const t = td.getBoundingClientRect();
      return {
        nameOver: name.scrollWidth > name.clientWidth,
        to: getComputedStyle(name).textOverflow,
        badgeFits: b.scrollWidth <= b.clientWidth,
        badgeW: r.width,
        inside: r.left >= t.left && r.right <= t.right && r.top >= t.top && r.bottom <= t.bottom,
        title: td.getAttribute('title'),
      };
    });
    assert.ok(s.nameOver);
    assert.equal(s.to, 'ellipsis');
    assert.ok(s.badgeFits);
    assert.ok(s.badgeW > 60);
    assert.ok(s.inside);
    assert.equal(s.title, 'Ops Lee');
  });
});

test('R11 B10: 1280px 예시 데이터에서는 값과 열 머리가 잘리지 않는다', async () => {
  await withApp({ hash: '/approvals', width: 1280 }, async ({ page }) => {
    const clipped = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>('#view *'))
        .filter((e) => {
          const cs = getComputedStyle(e);
          return (cs.overflowX !== 'visible' || cs.textOverflow === 'ellipsis') && e.scrollWidth > e.clientWidth;
        })
        .map((e) => e.className),
    );
    assert.deepEqual(clipped, []);
  });
});

test('B11: 400px에서 문서 전체에 가로 스크롤이 없고 표는 .table-wrap 안에서만 스크롤된다', async () => {
  await withApp({ hash: '/approvals', width: 400 }, async ({ page, errors }) => {
    assert.ok((await docScrollX(page)) <= 0);
    assert.ok((await page.locator('#view .table-wrap').evaluate((e) => e.scrollWidth - e.clientWidth)) > 0);
    assert.deepEqual(errors, []);
  });
});
