// APR-001 검증 담당이 더한 E2E 테스트. 개발 테스트가 보지 않은 6장 흐름과 공통 기준(B10, B11, B13, B14)을 실제 Chrome에서 본다.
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
const h2 = (page: Page): Promise<string> => page.locator('#view h2').innerText();
const ids = (page: Page): Promise<string[]> => page.locator('#view tbody tr.click td:first-child').allInnerTexts();
const docScrollX = (page: Page): Promise<number> => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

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

/** 지금 요청 목록을 함수로 바꾸고 다시 그린다(다른 화면의 조작을 흉내 낸다). */
async function editRequests(page: Page, op: 'approveFirst' | 'unshiftNew'): Promise<void> {
  await page.evaluate(
    async ([u, o]) => {
      const m = (await import(u)) as Mod;
      const list = m.state.data.requests;
      const base = list[0];
      if (!base) throw new Error('예시 요청 없음');
      if (o === 'approveFirst') list[0] = { ...base, status: 'Approved' };
      else list.unshift({ ...base, id: 'REQ-L-0099', at: '11-17 11:00' });
      m.refresh();
    },
    [M, op] as const,
  );
}

async function goMenu(page: Page, key: string): Promise<void> {
  await page.locator(`#nav a[data-key="${key}"]`).click();
  await page.waitForTimeout(50);
}

// ---- 6장: 필터를 바꾼 뒤 검토 화면에 갔다가 돌아온다 ----

test('6장 AC4: 필터를 All로 바꾼 뒤 행을 눌러 검토 화면에 갔다가 뒤로 가기로 돌아오면 필터는 In Review다', async () => {
  await withApp({ hash: '/approvals' }, async ({ page, errors }) => {
    await page.selectOption('#apf', 'All');
    await page.locator('#view tbody tr.click td.c-target').click();
    await page.waitForTimeout(80);
    assert.equal(await hash(page), '#/review/REQ-L-0012');
    await page.goBack();
    await page.waitForTimeout(80);
    assert.equal(await hash(page), '#/approvals');
    assert.equal(await page.locator('#apf').inputValue(), 'In Review');
    assert.equal(await h2(page), 'Lending · 1');
    assert.deepEqual(errors, []);
  });
});

test('6장 AC7: 필터를 All로 바꾼 뒤 Request ID 링크로 검토 화면에 갔다가 Approvals 메뉴로 돌아오면 필터는 In Review다', async () => {
  await withApp({ hash: '/approvals' }, async ({ page, errors }) => {
    await setRequests(page, [{ status: 'Approved' }, { id: 'REQ-L-0013', status: 'In Review' }]);
    await page.selectOption('#apf', 'All');
    assert.deepEqual(await ids(page), ['REQ-L-0012', 'REQ-L-0013']);
    await page.locator('#view td.c-id a').first().click();
    await page.waitForTimeout(80);
    assert.equal(await hash(page), '#/review/REQ-L-0012');
    await goMenu(page, 'approvals');
    assert.equal(await page.locator('#apf').inputValue(), 'In Review');
    assert.deepEqual(await ids(page), ['REQ-L-0013']);
    assert.deepEqual(errors, []);
  });
});

test('6장 AC18: 같은 행을 빠르게 여러 번 눌러도 같은 검토 화면으로 갈 뿐이고 오류가 없다', async () => {
  await withApp({ hash: '/approvals' }, async ({ page, errors }) => {
    await page.locator('#view tbody tr.click td.c-facts').click({ clickCount: 3, delay: 0 });
    await page.waitForTimeout(120);
    assert.equal(await hash(page), '#/review/REQ-L-0012');
    assert.equal(await page.locator('#crumb').innerText(), 'Home / Approvals / Request');
    assert.deepEqual(errors, []);
  });
});

test('6장: APR-002에서 승인되면 다시 그릴 때 In Review에서 빠지고, 새 요청은 배열 앞 순서 그대로 위에 보인다', async () => {
  await withApp({ hash: '/approvals' }, async ({ page, errors }) => {
    await editRequests(page, 'unshiftNew');
    assert.deepEqual(await ids(page), ['REQ-L-0099', 'REQ-L-0012']);
    assert.equal(await h2(page), 'Lending · 2');
    await editRequests(page, 'approveFirst');
    assert.deepEqual(await ids(page), ['REQ-L-0012']);
    await page.selectOption('#apf', 'Approved');
    assert.deepEqual(await ids(page), ['REQ-L-0099']);
    assert.equal(await page.locator('#view td.c-status .badge.ok').innerText(), 'Approved');
    assert.deepEqual(errors, []);
  });
});

// ---- B12: 동작이 없는 곳을 눌러도 콘솔 오류가 없다 ----

test('B12 AC22: 제목, 카드 제목, 열 머리, No requests 행처럼 누를 동작이 없는 곳을 눌러도 콘솔 오류가 없고 주소가 그대로다', async () => {
  await withApp({ hash: '/approvals' }, async ({ page, errors }) => {
    for (const sel of ['#view h1', '#view .page-head .sub', '#view h2', '#view th:nth-child(5)']) {
      await page.locator(sel).click();
    }
    await page.selectOption('#apf', 'Approved');
    await page.locator('#view td.empty').click();
    await page.waitForTimeout(80);
    assert.equal(await hash(page), '#/approvals');
    assert.equal(await page.locator('#apf').inputValue(), 'Approved');
    assert.deepEqual(errors, []);
  });
});

// ---- B13: 키보드 조작 ----

test('B13 AC2 AC5: 키보드만으로 Lending 탭과 상태 필터에 초점을 옮기고, 필터를 화살표 키로 바꾸면 표가 바뀐다', async () => {
  await withApp({ hash: '/approvals' }, async ({ page, errors }) => {
    await page.locator('#view [data-tab="Lending"]').focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(50);
    assert.equal(await page.locator('#apf').inputValue(), 'In Review');
    // 탭 버튼에서 Tab으로 상태 필터에 닿는다.
    let reached = false;
    for (let i = 0; i < 5 && !reached; i++) {
      await page.keyboard.press('Tab');
      reached = (await page.evaluate(() => document.activeElement?.id)) === 'apf';
    }
    assert.ok(reached, 'Tab으로 #apf에 닿지 못함');
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(80);
    assert.equal(await page.locator('#apf').inputValue(), 'Approved');
    assert.equal(await h2(page), 'Lending · 0');
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'apf');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(80);
    assert.equal(await page.locator('#apf').inputValue(), 'All');
    assert.equal(await h2(page), 'Lending · 1');
    // 필터 다음 Tab은 Request ID 링크(AC19).
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('href')), '#/review/REQ-L-0012');
    assert.deepEqual(errors, []);
  });
});

// ---- AC15, AC17: 배지 색조 ----

test('AC15 AC17: Your request 배지는 info 토큰 색이고, Status 배지 세 톤(warn, ok, bad)은 색과 글자가 서로 다르다', async () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    await withApp({ hash: '/approvals', colorScheme }, async ({ page, errors }) => {
      await setRequests(page, [{ id: 'A', status: 'In Review' }, { id: 'B', status: 'Approved' }, { id: 'C', status: 'Rejected' }]);
      await page.selectOption('#apf', 'All');
      const s = await page.evaluate(() => {
        const tok = (v: string): string => {
          const p = document.createElement('span');
          p.style.color = `var(${v})`;
          p.style.backgroundColor = `var(${v}-bg)`;
          document.body.appendChild(p);
          const cs = getComputedStyle(p);
          const out = `${cs.color}|${cs.backgroundColor}`;
          p.remove();
          return out;
        };
        const col = (e: Element): string => `${getComputedStyle(e).color}|${getComputedStyle(e).backgroundColor}`;
        const mine = document.querySelector('#view td.c-by .badge');
        const st = Array.from(document.querySelectorAll('#view td.c-status .badge'));
        return {
          mine: mine ? col(mine) : '',
          info: tok('--info'),
          status: st.map((e) => ({ t: e.textContent, c: col(e) })),
          warn: tok('--warn'),
          ok: tok('--ok'),
          bad: tok('--bad'),
        };
      });
      assert.equal(s.mine, s.info, colorScheme);
      assert.deepEqual(s.status, [
        { t: 'In Review', c: s.warn },
        { t: 'Approved', c: s.ok },
        { t: 'Rejected', c: s.bad },
      ], colorScheme);
      assert.equal(new Set([s.warn, s.ok, s.bad]).size, 3);
      assert.deepEqual(errors, []);
    });
  }
});

// ---- B10: 1280px에서 보통 값이 잘리지 않는다 ----

test('B10 AC30: 1280px에서 RT 13종 표시 이름, 모든 요청자 이름과 Your request 배지, 열 머리가 잘리지 않고 가로 스크롤이 없다', async () => {
  const types = ['mkt_register', 'toggle_on', 'vault_register', 'vault_change', 'settings', 'collat_add', 'collat_remove', 'liq_add', 'liq_remove', 'gate_register', 'gate_remove', 'lp_register', 'lp_revoke'];
  const bys = ['ops', 'appr', 'co', 'lp'];
  for (const role of ['ops', 'appr', 'co']) {
    await withApp({ hash: '/approvals', width: 1280 }, async ({ page, errors }) => {
      await page.selectOption('#role', role);
      const rows: Array<Record<string, string>> = [];
      types.forEach((type, i) => bys.forEach((by, j) => rows.push({ id: `REQ-L-${String(1000 + i * 4 + j)}`, type, by })));
      await setRequests(page, rows);
      await goMenu(page, 'approvals');
      assert.equal(await h2(page), `Lending · ${rows.length}`);
      const clipped = await page.evaluate(() =>
        Array.from(document.querySelectorAll<HTMLElement>('#view *'))
          .filter((e) => {
            const cs = getComputedStyle(e);
            return (cs.overflowX !== 'visible' || cs.textOverflow === 'ellipsis') && e.scrollWidth > e.clientWidth;
          })
          .map((e) => `${e.className} "${(e.textContent ?? '').slice(0, 40)}"`),
      );
      assert.deepEqual(clipped, [], role);
      // AC34: 열 머리 8개는 각각 한 줄이다. 같은 행의 th는 높이가 늘 같으므로 높이가 아니라 머리 글자의 줄 수(Range 사각형의 서로 다른 top 수)를 센다.
      const heads = await page.locator('#view thead th').evaluateAll((ths) =>
        ths.map((th) => {
          const range = document.createRange();
          range.selectNodeContents(th);
          const tops = new Set(Array.from(range.getClientRects()).filter((r) => r.width > 0).map((r) => Math.round(r.top)));
          return `${th.textContent ?? ''}:${tops.size}:${th.scrollWidth > th.clientWidth ? 'over' : 'ok'}`;
        }),
      );
      assert.equal(heads.length, 8, role);
      for (const h of heads) assert.ok(h.endsWith(':1:ok'), `${role} ${h}`);
      assert.equal(await page.locator('#view td.c-by .badge').count(), types.length, role);
      assert.ok((await page.locator('#view .table-wrap').evaluate((e) => e.scrollWidth - e.clientWidth)) <= 0, role);
      assert.ok((await docScrollX(page)) <= 0, role);
      assert.deepEqual(errors, []);
    });
  }
});

// ---- AC23, AC27, B11: 좁은 폭 ----

test('AC23 AC27 B11: 400px와 800px에서 여섯 칸 값이 매우 길어도 한 줄 말줄임이고 문서 전체에 가로 스크롤이 없다', async () => {
  const long = (c: string): string => c.repeat(250);
  for (const width of [400, 800]) {
    await withApp({ hash: '/approvals', width }, async ({ page, errors }) => {
      await setRequests(page, [{ id: long('I'), target: long('T'), summary: long('S'), at: long('9') }]);
      const s = await page.locator('#view tbody tr.click').evaluate((tr) =>
        Array.from(tr.querySelectorAll<HTMLElement>('.clip')).map((e) => ({
          to: getComputedStyle(e).textOverflow,
          ws: getComputedStyle(e).whiteSpace,
          h: e.getBoundingClientRect().height,
        })),
      );
      assert.equal(s.length, 6, String(width));
      for (const x of s) {
        assert.equal(x.to, 'ellipsis', String(width));
        assert.equal(x.ws, 'nowrap', String(width));
        assert.ok(x.h < 24, `${width} ${x.h}`);
      }
      assert.ok((await docScrollX(page)) <= 0, String(width));
      assert.deepEqual(errors, []);
    });
  }
});

// ---- B14: 명도 대비(fnd-001-verify.test.ts와 같은 측정 방식) ----
const lowContrast = (page: Page, scope: string): Promise<string[]> =>
  page.evaluate((sel) => {
    type C = [number, number, number, number];
    const parse = (s: string): C => {
      const m = s.match(/rgba?\(([^)]+)\)/);
      if (!m) return [0, 0, 0, 0];
      const p = (m[1] ?? '').split(/[ ,/]+/).filter(Boolean).map(Number);
      return [p[0] ?? 0, p[1] ?? 0, p[2] ?? 0, p[3] ?? 1];
    };
    const over = (top: C, bottom: C): C => {
      const a = top[3];
      return [top[0] * a + bottom[0] * (1 - a), top[1] * a + bottom[1] * (1 - a), top[2] * a + bottom[2] * (1 - a), 1];
    };
    const lum = (c: C): number => {
      const f = (v: number) => {
        const x = v / 255;
        return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
    };
    const dark = matchMedia('(prefers-color-scheme: dark)').matches;
    const canvas: C = dark ? [18, 18, 18, 1] : [255, 255, 255, 1];
    const bgOf = (e: Element): C => {
      const layers: C[] = [];
      for (let x: Element | null = e; x; x = x.parentElement) {
        const c = parse(getComputedStyle(x).backgroundColor);
        if (c[3] > 0) layers.push(c);
        if (c[3] >= 1) break;
      }
      let acc = canvas;
      for (let i = layers.length - 1; i >= 0; i--) acc = over(layers[i] as C, acc);
      return acc;
    };
    const opacityOf = (e: Element): number => {
      let o = 1;
      for (let x: Element | null = e; x; x = x.parentElement) o *= Number(getComputedStyle(x).opacity);
      return o;
    };
    const out: string[] = [];
    for (const root of Array.from(document.querySelectorAll(sel))) {
      for (const e of [root, ...Array.from(root.querySelectorAll('*'))]) {
        const hasText = Array.from(e.childNodes).some((n) => n.nodeType === 3 && (n.textContent ?? '').trim() !== '');
        if (!hasText || (e as HTMLElement).getClientRects().length === 0) continue;
        if (e.closest(':disabled')) continue;
        const cs = getComputedStyle(e);
        if (cs.visibility === 'hidden') continue;
        const bg = bgOf(e);
        const fgRaw = parse(cs.color);
        const fg = over([fgRaw[0], fgRaw[1], fgRaw[2], fgRaw[3] * opacityOf(e)], bg);
        const l1 = lum(fg);
        const l2 = lum(bg);
        const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        if (ratio < 4.5) out.push(`${e.tagName}.${(e as HTMLElement).className} "${(e.textContent ?? '').trim().slice(0, 30)}" ${ratio.toFixed(2)}`);
      }
    }
    return out;
  }, scope);

for (const colorScheme of ['light', 'dark'] as const) {
  test(`B14: ${colorScheme} 테마에서 Approvals 화면 글자(머리, 필터, 표, 배지 세 톤과 info, 마우스를 올린 행, No requests)의 명도 대비가 4.5:1 이상이다`, async () => {
    await withApp({ hash: '/approvals', colorScheme }, async ({ page, errors }) => {
      await setRequests(page, [{ id: 'A', status: 'In Review' }, { id: 'B', status: 'Approved' }, { id: 'C', status: 'Rejected' }]);
      await page.selectOption('#apf', 'All');
      assert.deepEqual(await lowContrast(page, '#view'), [], `${colorScheme} 기본`);
      await page.locator('#view tbody tr.click').first().hover();
      assert.equal(await page.locator('#view tbody tr.click:hover').count(), 1);
      assert.deepEqual(await lowContrast(page, '#view tbody tr.click:hover'), [], `${colorScheme} hover`);
      await page.selectOption('#apf', 'Rejected');
      await setRequests(page, []);
      assert.match(await page.locator('#view td.empty').innerText(), /No requests/);
      assert.deepEqual(await lowContrast(page, '#view'), [], `${colorScheme} 빈 목록`);
      assert.deepEqual(errors, []);
    });
  });
}
