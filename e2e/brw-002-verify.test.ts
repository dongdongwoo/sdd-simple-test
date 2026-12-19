// BRW-002 검증 담당 E2E 테스트. 키보드만으로 재발송, 연달아 누르기, 강조 스타일, 명도 대비, 표준 폭, debt 0 행, 대상 삭제 재판정을 실제 브라우저로 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App, type OpenOptions } from './helpers.ts';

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

const M = '/dist/app.js';
const HASH = '/borrow?tab=Maturity';
const rowIds = (page: Page): Promise<string[]> => page.locator('#view tbody tr.click').evaluateAll((rs) => rs.map((r) => (r as HTMLElement).dataset['value'] ?? ''));
const rowCells = (page: Page, id: string): Promise<string[]> => page.locator(`#view tr[data-value="${id}"] td`).allInnerTexts();
const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');

interface Rec {
  notice: unknown;
  events: unknown;
  audit: unknown;
}
async function rec(page: Page, id: string): Promise<Rec> {
  return page.evaluate(
    async ([u, pid]) => {
      const m = (await import(u as string)) as { state: { data: { positions: Array<{ id: string; notice: unknown }>; posEvents: Record<string, unknown>; audit: unknown } } };
      const d = m.state.data;
      return JSON.parse(JSON.stringify({ notice: d.positions.find((p) => p.id === pid)?.notice ?? null, events: d.posEvents[pid as string] ?? null, audit: d.audit })) as Rec;
    },
    [M, id] as const,
  );
}
/** 앱 상태 데이터를 바꾸고, `redraw`이면 다시 그린다. */
async function mutate(page: Page, body: string, redraw: boolean): Promise<void> {
  await page.evaluate(
    async ([u, b, r]) => {
      const m = (await import(u as string)) as { state: { data: unknown }; refresh: () => void };
      new Function('data', b as string)(m.state.data);
      if (r) m.refresh();
    },
    [M, body, redraw] as const,
  );
}

// ---- B13: 키보드만으로 재발송 ----

test('verify B13 AC21 AC26 AC28 AC29 AC30 AC31 AC32: 키보드만으로 POS-0066 [Resend notice]를 열고 Reason code를 바꾸고 Memo를 적어 확인한다', async () => {
  await withApp({ hash: HASH }, async ({ page, errors }) => {
    const before = await rec(page, 'POS-0066');
    // 탭 이동으로 버튼까지 간다
    let found = false;
    for (let i = 0; i < 60 && !found; i++) {
      await page.keyboard.press('Tab');
      found = (await activeId(page)) === 'brw-resend-POS-0066';
    }
    assert.ok(found, 'Tab으로 버튼에 닿지 못했다');
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#modal-root .modal').count(), 1);
    assert.equal(await page.evaluate(() => location.hash), `#${HASH}`);
    await page.locator('#rcode').focus();
    await page.keyboard.press('ArrowDown'); // Oracle issue
    assert.equal(await page.locator('#rcode').inputValue(), 'Oracle issue');
    await page.keyboard.press('Tab');
    assert.equal(await activeId(page), 'rmemo');
    await page.keyboard.type('Late feed');
    // Apply now까지 Tab
    let onApply = false;
    for (let i = 0; i < 10 && !onApply; i++) {
      await page.keyboard.press('Tab');
      onApply = await page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset['modal'] === 'apply');
    }
    assert.ok(onApply, 'Tab으로 Apply now에 닿지 못했다');
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#modal-root .modal').count(), 0);
    assert.equal(await page.locator('#toast').innerText(), 'Notice resent');
    const after = await rec(page, 'POS-0066');
    assert.equal((after.events as unknown[]).length, (before.events as unknown[]).length + 1);
    assert.equal((after.events as string[][])[0]?.[3], 'Oracle issue · Late feed');
    assert.equal((after.audit as Array<{ reason: string }>)[0]?.reason, 'Oracle issue · Late feed');
    assert.equal((await rowCells(page, 'POS-0066'))[5], 'D-7 · Sent');
    assert.deepEqual(errors, []);
  });
});

// ---- 6장: 한 모달에서 [Apply now]를 연달아 누름 ----

test('verify 6장 AC32: 한 모달에서 [Apply now]를 연달아 눌러도 기록은 1건이다', async () => {
  await withApp({ hash: HASH }, async ({ page, errors }) => {
    const before = await rec(page, 'POS-0061');
    await page.locator('#brw-resend-POS-0061').click();
    await page.locator('#modal-root [data-modal="apply"]').dblclick();
    const after = await rec(page, 'POS-0061');
    assert.equal((after.events as unknown[]).length, (before.events as unknown[]).length + 1);
    assert.equal((after.audit as unknown[]).length, 1);
    assert.equal(await page.locator('#modal-root .modal').count(), 0);
    assert.deepEqual(errors, []);
  });
});

// ---- AC18, AC19, AC17: 강조 스타일 ----

test('verify AC17 AC18 AC19 EX6: 만기일 당일 행은 D-day 칸이 굵은 bad 색, Grade Liquidatable. 만기 전 칸은 강조 없음. Failed 행 배경은 bad-bg', async () => {
  await withApp({ hash: HASH }, async ({ page, errors }) => {
    await mutate(
      page,
      `const m = structuredClone(data.markets.find((x) => x.id === 'MKT-1120')); m.id = 'MKT-T0'; m.mat = '2026-11-17'; data.markets.push(m);
       data.positions.find((p) => p.id === 'POS-0061').mkt = 'MKT-T0';`,
      true,
    );
    assert.deepEqual(await rowIds(page), ['POS-0061', 'POS-0066']);
    const c = await rowCells(page, 'POS-0061');
    assert.equal(c[3], 'D-0');
    assert.equal(c[6], 'Liquidatable');
    const style = (sel: string): Promise<{ color: string; weight: number; bad: string; bg: string; badBg: string }> =>
      page.locator(sel).evaluate((e) => {
        const probe = document.createElement('span');
        probe.style.color = 'var(--bad)';
        probe.style.backgroundColor = 'var(--bad-bg)';
        document.body.appendChild(probe);
        const ps = getComputedStyle(probe);
        const out = { color: getComputedStyle(e).color, weight: Number(getComputedStyle(e).fontWeight), bad: ps.color, bg: getComputedStyle(e).backgroundColor, badBg: ps.backgroundColor };
        probe.remove();
        return out;
      });
    const d0 = await style('#view tr[data-value="POS-0061"] td.c-dday');
    assert.equal(d0.color, d0.bad);
    assert.ok(d0.weight >= 600, String(d0.weight));
    const d3 = await style('#view tr[data-value="POS-0066"] td.c-dday');
    assert.notEqual(d3.color, d3.bad);
    assert.ok(d3.weight < 600, String(d3.weight));
    // Failed 행(POS-0066) 칸 배경은 bad-bg, Sent 행(POS-0061)은 아니다
    const f = await style('#view tr[data-value="POS-0066"] td.c-inv');
    assert.equal(f.bg, f.badBg);
    const s = await style('#view tr[data-value="POS-0061"] td.c-inv');
    assert.notEqual(s.bg, s.badBg);
    assert.deepEqual(errors, []);
  });
});

// ---- B14: 명도 대비 ----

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
      const f = (v: number): number => {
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
        if (e.closest(':disabled') && !e.closest('[role="switch"]')) continue;
        const cs = getComputedStyle(e);
        if (cs.visibility === 'hidden') continue;
        const bg = bgOf(e);
        const fgRaw = parse(cs.color);
        const fg = over([fgRaw[0], fgRaw[1], fgRaw[2], fgRaw[3] * opacityOf(e)], bg);
        const ratio = (Math.max(lum(fg), lum(bg)) + 0.05) / (Math.min(lum(fg), lum(bg)) + 0.05);
        if (ratio < 4.5) out.push(`${e.tagName}.${(e as HTMLElement).className} "${(e.textContent ?? '').trim().slice(0, 30)}" ${ratio.toFixed(2)}`);
      }
    }
    return out;
  }, scope);

for (const colorScheme of ['light', 'dark'] as const) {
  test(`verify B14 AC15 AC18 AC19 AC38: ${colorScheme} 테마에서 Maturity 카드(만기 경과 강조 칸, Failed 강조 행, Liquidatable · Price paused · Price delayed · Market closed 배지, 마우스를 올린 행, 모달)의 명도 대비가 4.5:1 이상이다`, async () => {
    await withApp({ hash: HASH, colorScheme }, async ({ page, errors }) => {
      await mutate(
        page,
        `const base = data.markets.find((x) => x.id === 'MKT-1120');
         for (const [id, col, mat] of [['MKT-V0', 'ACRED', '2026-11-16'], ['MKT-V1', 'BUIDL', '2026-11-19'], ['MKT-V2', 'tAAPL', '2026-11-19']]) {
           const m = structuredClone(base); m.id = id; m.col = col; m.mat = mat; data.markets.push(m);
         }
         const p0 = data.positions.find((p) => p.id === 'POS-0061');
         data.positions.push({ ...structuredClone(p0), id: 'POS-V0', mkt: 'MKT-V0', notice: { t: 'Liquidatable', at: '11-16 10:00', ok: false } });
         data.positions.push({ ...structuredClone(p0), id: 'POS-V1', mkt: 'MKT-V1', qty: 100000, debt: 10 });
         data.positions.push({ ...structuredClone(p0), id: 'POS-V2', mkt: 'MKT-V2', qty: 10, debt: 10, notice: null });
         data.positions.push({ ...structuredClone(p0), id: 'POS-V3', mkt: 'MKT-V2', qty: 10, debt: 10, notice: null });
         data.oraclePaused = { ...data.oraclePaused, tAAPL: false };`,
        true,
      );
      // tAAPL 정지를 풀어 Market closed를 보고, 뒤에서 다시 정지해 Price paused를 본다
      const html1 = await page.locator('#view').innerText();
      assert.ok(html1.includes('Price delayed') && html1.includes('Market closed') && html1.includes('Liquidatable') && html1.includes('D+1'), html1);
      assert.deepEqual(await lowContrast(page, '#view'), [], `${colorScheme} 기본`);
      await page.locator('#view tr[data-value="POS-0066"] td').nth(1).hover();
      assert.deepEqual(await lowContrast(page, '#view'), [], `${colorScheme} Failed 행에 마우스`);
      await page.locator('#view tr[data-value="POS-V0"] td').nth(1).hover();
      assert.deepEqual(await lowContrast(page, '#view'), [], `${colorScheme} 만기 경과 행에 마우스`);
      await mutate(page, `data.oraclePaused = { ...data.oraclePaused, tAAPL: true };`, true);
      assert.ok((await page.locator('#view').innerText()).includes('Price paused'));
      assert.deepEqual(await lowContrast(page, '#view'), [], `${colorScheme} Price paused`);
      await page.locator('#brw-resend-POS-0066').click();
      assert.deepEqual(await lowContrast(page, '#modal-root'), [], `${colorScheme} 모달`);
      await page.locator('#modal-root [data-modal="apply"]').click();
      assert.deepEqual(await lowContrast(page, '#toast'), [], `${colorScheme} 토스트`);
      assert.deepEqual(errors, []);
    });
  });
}

// ---- B10: 표준 폭 ----

test('verify B10: 폭 1280px에서 Maturity 표 영역 안에 가로 스크롤이 없고 칸 내용이 잘리지 않는다', async () => {
  await withApp({ hash: HASH, width: 1280 }, async ({ page, errors }) => {
    const r = await page.evaluate(() => {
      const wrap = document.querySelector('#view .brw-mat .table-wrap') as HTMLElement;
      const clipped = Array.from(document.querySelectorAll('#view .brw-mat td, #view .brw-mat th, #view .brw-mat h2'))
        .filter((e) => (e as HTMLElement).scrollWidth > (e as HTMLElement).clientWidth + 1)
        .map((e) => (e as HTMLElement).innerText);
      return { wrap: wrap.scrollWidth - wrap.clientWidth, doc: document.documentElement.scrollWidth - document.documentElement.clientWidth, clipped };
    });
    assert.ok(r.wrap <= 0, `표 안 가로 넘침 ${r.wrap}`);
    assert.ok(r.doc <= 0, `문서 가로 넘침 ${r.doc}`);
    assert.deepEqual(r.clipped, []);
    assert.deepEqual(errors, []);
  });
});

test('verify B11: 폭 400px에서 모달을 열어도 문서 전체에 가로 스크롤이 없고, 표는 .table-wrap 안에서만 넘친다', async () => {
  await withApp({ hash: HASH, width: 400 }, async ({ page, errors }) => {
    const over = (): Promise<number> => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert.ok((await over()) <= 0);
    assert.equal(await page.locator('#view .brw-mat .table-wrap table').count(), 1);
    await page.locator('#brw-resend-POS-0066').scrollIntoViewIfNeeded();
    await page.locator('#brw-resend-POS-0066').click();
    assert.ok((await over()) <= 0);
    assert.deepEqual(errors, []);
  });
});

// ---- AC4, AC39, EX15 ----

test('verify AC4 AC13 AC39 EX15: Active, debt 0, D-3, notice D-7 Failed 행은 표에 있고 0.00, Grade —, 버튼 없음', async () => {
  await withApp({ hash: HASH }, async ({ page, errors }) => {
    await mutate(page, `const p = data.positions.find((x) => x.id === 'POS-0061'); p.debt = 0; p.qty = 500; p.notice = { t: 'D-7', at: '11-13 10:00', ok: false };`, true);
    assert.equal(await page.locator('#view h2').innerText(), 'Due within 7 days or past due · 2');
    assert.deepEqual(await rowCells(page, 'POS-0061'), ['POS-0061', 'INV-0150 · Investor E', 'ACRED · 2026-11-20', 'D-3', '0.00', 'D-7 · Failed', '—', '']);
    assert.equal(await page.locator('#brw-resend-POS-0061').count(), 0);
    assert.deepEqual(errors, []);
  });
});

// ---- AC40: 대상 없어짐 ----

test('verify AC40: 모달을 연 뒤 포지션이 없어지면 아무것도 바꾸지 않고 모달을 닫은 뒤 "Changed by another action. Try again."', async () => {
  await withApp({ hash: HASH }, async ({ page, errors }) => {
    await page.locator('#brw-resend-POS-0066').click();
    const before = await rec(page, 'POS-0066');
    await mutate(page, `data.positions.splice(data.positions.findIndex((p) => p.id === 'POS-0066'), 1);`, false);
    await page.locator('#modal-root [data-modal="apply"]').click();
    assert.equal(await page.locator('#modal-root .modal').count(), 0);
    assert.equal(await page.locator('#toast').innerText(), 'Changed by another action. Try again.');
    const after = await rec(page, 'POS-0066');
    assert.deepEqual(after.events, before.events);
    assert.deepEqual(after.audit, before.audit);
    assert.deepEqual(await rowIds(page), ['POS-0061']);
    assert.deepEqual(errors, []);
  });
});

test('verify AC40 AC24: 모달을 연 뒤 "Liquidatable" 알림 행의 Grade가 Liquidatable이 아니게 되면 거절한다', async () => {
  await withApp({ hash: HASH }, async ({ page, errors }) => {
    await mutate(page, `const p = data.positions.find((x) => x.id === 'POS-0061'); p.notice = { t: 'Liquidatable', at: '11-16 10:00', ok: false }; p.debt = 20000;`, true);
    await page.locator('#brw-resend-POS-0061').click();
    await mutate(page, `data.positions.find((x) => x.id === 'POS-0061').debt = 100;`, false);
    const before = await rec(page, 'POS-0061');
    await page.locator('#modal-root [data-modal="apply"]').click();
    assert.equal(await page.locator('#toast').innerText(), 'Changed by another action. Try again.');
    assert.deepEqual(await rec(page, 'POS-0061'), before);
    assert.equal(await page.locator('#brw-resend-POS-0061').count(), 0);
    assert.deepEqual(errors, []);
  });
});

// ---- AC30, 6장 상태 유지(FND-001 방식) ----

test('verify AC30 6장: 열린 Audit log 패널에 재발송 기록이 바로 보이고, 다른 메뉴를 다녀와도 Sent가 남으며 새로 고침하면 초기값으로 돌아간다', async () => {
  await withApp({ hash: HASH }, async ({ page, errors }) => {
    await page.locator('#audit-btn').click();
    // 패널이 열린 채 키보드로 연다(B13)
    await page.locator('#brw-resend-POS-0066').focus();
    await page.keyboard.press('Enter');
    await page.locator('#modal-root [data-modal="apply"]').click();
    const panel = await page.locator('#audit-list').innerText();
    assert.ok(panel.includes('Resend notice') && panel.includes('POS-0066') && panel.includes('Protocol incident'), panel);
    await page.locator('#nav a[data-key="dashboard"]').click();
    await page.waitForFunction(() => location.hash.startsWith('#/dashboard'));
    await page.goBack();
    await page.waitForFunction(() => location.hash === '#/borrow?tab=Maturity');
    assert.equal((await rowCells(page, 'POS-0066'))[5], 'D-7 · Sent');
    await page.reload();
    await page.waitForSelector('#view tr[data-value="POS-0066"]');
    assert.equal((await rowCells(page, 'POS-0066'))[5], 'D-7 · Failed');
    assert.deepEqual(errors, []);
  });
});
