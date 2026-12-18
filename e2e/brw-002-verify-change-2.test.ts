// BRW-002 검증 담당 E2E 테스트(보강 차수 2). 누른 순간 조건이 어긋나 다시 그린 뒤의 포커스(AC48 ①②③, EX24)와
// 모달을 연 뒤 목록 대상에서 빠진 포지션의 재발송(AC49, EX25)을 실제 브라우저로 본다. 모든 흐름에서 B12(콘솔 오류 없음)를 함께 본다.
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

const M = '/dist/app.js';
const HASH = '/borrow?tab=Maturity';
const P61 = "data.positions.find((p) => p.id === 'POS-0061')";

/** 앱 상태 데이터를 바꾼다. 다시 그리지 않는다(그린 뒤 데이터가 바뀐 상황). */
async function mutate(page: Page, body: string): Promise<void> {
  await page.evaluate(
    async ([u, b]) => {
      const m = (await import(u as string)) as { state: { data: unknown } };
      new Function('data', b as string)(m.state.data);
    },
    [M, body] as const,
  );
}
async function whole(page: Page): Promise<string> {
  return page.evaluate(async (u) => {
    const m = (await import(u)) as { state: { data: unknown } };
    return JSON.stringify(m.state.data);
  }, M);
}
interface Active {
  tag: string;
  id: string;
  text: string;
  row: string | null;
  cell: number | null;
  connected: boolean;
}
const active = (page: Page): Promise<Active> =>
  page.evaluate(() => {
    const a = document.activeElement as HTMLElement | null;
    return {
      tag: a?.tagName ?? '',
      id: a?.id ?? '',
      text: a?.textContent ?? '',
      row: a?.closest('tr')?.getAttribute('data-value') ?? null,
      cell: (a?.closest('td') as HTMLTableCellElement | null)?.cellIndex ?? null,
      connected: a?.isConnected ?? false,
    };
  });

test('verify AC48 ①: 누른 순간 판정은 어긋났지만 다시 그린 표에 같은 id 버튼이 있으면 그 (새) 버튼에 포커스가 있다', async () => {
  await withApp({ hash: HASH }, async ({ page, errors }) => {
    // 누르는 순간의 판정(positions.find로 찾은 포지션)만 debt 0으로 보이게 한 번 바꾼다. 다시 그릴 때는 원래 데이터(조건 맞음)를 쓴다.
    await mutate(
      page,
      `const arr = data.positions; const orig = Array.prototype.find;
       arr.find = function (...a) { delete arr.find; const r = orig.apply(this, a); return r ? { ...r, debt: 0 } : r; };`,
    );
    const before = await whole(page);
    await page.locator('#brw-resend-POS-0061').evaluate((b) => b.setAttribute('data-old', '1'));
    await page.locator('#brw-resend-POS-0061').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#modal-root .modal').count(), 0);
    assert.equal(await page.locator('#toast').count(), 0);
    // 다시 그렸으므로 옛 버튼은 없고 같은 id의 새 버튼이 있다
    assert.equal(await page.locator('[data-old]').count(), 0);
    assert.equal(await page.locator('#brw-resend-POS-0061').count(), 1);
    const a = await active(page);
    assert.deepEqual({ tag: a.tag, id: a.id, row: a.row, connected: a.connected }, { tag: 'BUTTON', id: 'brw-resend-POS-0061', row: 'POS-0061', connected: true });
    assert.equal(await whole(page), before);
    assert.deepEqual(errors, []);
  });
});

test('verify AC48 ②: notice가 null이 된 행의 버튼을 마우스로 누르면 다시 그린 뒤 그 행의 Position 링크에 포커스가 있고, Enter로 Position Detail로 간다(AC20)', async () => {
  await withApp({ hash: HASH }, async ({ page, errors }) => {
    await mutate(page, `${P61}.notice = null;`);
    await page.locator('#brw-resend-POS-0061').click();
    assert.equal(await page.locator('#modal-root .modal').count(), 0);
    assert.equal(await page.locator('#toast').count(), 0);
    const a = await active(page);
    assert.deepEqual({ tag: a.tag, text: a.text, row: a.row, cell: a.cell, connected: a.connected }, { tag: 'A', text: 'POS-0061', row: 'POS-0061', cell: 0, connected: true });
    // 다른 행(POS-0066)의 버튼은 그대로 있다
    assert.equal(await page.locator('#brw-resend-POS-0066').count(), 1);
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => location.hash), '#/position/POS-0061');
    assert.deepEqual(errors, []);
  });
});

test('verify AC48 ② AC24 AC23: notice.t가 "Liquidatable"(Grade Caution) 또는 "Alert 2x"(NaN)로 바뀐 뒤 키보드로 누르면 그 행의 Position 링크에 포커스가 있다', async () => {
  for (const t of ['Liquidatable', 'Alert 2x']) {
    await withApp({ hash: HASH }, async ({ page, errors }) => {
      await mutate(page, `${P61}.notice.t = ${JSON.stringify(t)};`);
      await page.locator('#brw-resend-POS-0061').focus();
      await page.keyboard.press('Enter');
      assert.equal(await page.locator('#modal-root .modal').count(), 0, t);
      assert.equal(await page.locator('#brw-resend-POS-0061').count(), 0, t);
      const a = await active(page);
      assert.deepEqual({ tag: a.tag, text: a.text, row: a.row }, { tag: 'A', text: 'POS-0061', row: 'POS-0061' }, t);
      assert.deepEqual(errors, [], t);
    });
  }
});

test('verify AC48 ③: POS-0061이 Liquidated가 되어 행이 사라지면 마우스로 눌러도 포커스를 다른 요소(POS-0066 링크 · 버튼)로 옮기지 않는다', async () => {
  await withApp({ hash: HASH }, async ({ page, errors }) => {
    await mutate(page, `${P61}.status = 'Liquidated';`);
    await page.locator('#brw-resend-POS-0061').click();
    assert.equal(await page.locator('#modal-root .modal').count(), 0);
    assert.equal(await page.locator('#view tr[data-value="POS-0061"]').count(), 0);
    const a = await active(page);
    assert.notEqual(a.row, 'POS-0066');
    assert.equal(a.tag, 'BODY');
    assert.deepEqual(errors, []);
  });
});

test('verify AC49 AC40 EX25: 모달을 연 뒤 MKT-1120 만기가 2026-11-25(D-day 8)가 되어도 [Apply now]는 반영되고, 다시 그린 표에는 행이 없다(키보드만 사용, B13)', async () => {
  await withApp({ hash: HASH }, async ({ page, errors }) => {
    await page.locator('#brw-resend-POS-0066').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#modal-root .modal').count(), 1);
    assert.equal(await page.locator('#modal-root .banner').innerText(), 'Resend the last notice (D-7) to INV-0201.');
    await mutate(page, "data.markets.find((m) => m.id === 'MKT-1120').mat = '2026-11-25';");
    await page.locator('#rcode').focus();
    await page.locator('#rcode').selectOption('Other');
    await page.locator('#rmemo').focus();
    await page.keyboard.type('  Called customer  ');
    await page.locator('#modal-root [data-modal="apply"]').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#modal-root .modal').count(), 0);
    assert.equal(await page.locator('#toast').innerText(), 'Notice resent');
    const got = await page.evaluate(async (u) => {
      const m = (await import(u)) as {
        state: { data: { positions: Array<{ id: string; notice: { t: string; ok: boolean; at: string } | null }>; posEvents: Record<string, string[][]>; audit: Array<{ target: string; reason: string; action: string; at: string }> } };
      };
      const d = m.state.data;
      const n = d.positions.find((p) => p.id === 'POS-0066')?.notice;
      const e = d.posEvents['POS-0066']?.[0];
      return { t: n?.t, ok: n?.ok, sameAt: n?.at === e?.[0] && n?.at === d.audit[0]?.at, ev: e?.slice(1), audit: [d.audit[0]?.action, d.audit[0]?.target, d.audit[0]?.reason] };
    }, M);
    assert.deepEqual(got, { t: 'D-7', ok: true, sameAt: true, ev: ['Admin', 'Notice resent', 'Other · Called customer'], audit: ['Resend notice', 'POS-0066', 'Other · Called customer'] });
    assert.equal(await page.locator('#view tr[data-value="POS-0066"]').count(), 0);
    assert.equal(await page.locator('#view h2').innerText(), 'Due within 7 days or past due · 0');
    assert.deepEqual(errors, []);
  });
});
