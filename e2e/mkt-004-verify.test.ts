// MKT-004 검증 담당 E2E. 공통 기준 B10 B12 B13 B14, AC36(역할), 6장(빠른 두 번 클릭), AC40(행 다른 칸 키보드 무관)을 실제 브라우저로 본다.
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

const GATES = '/markets?tab=Gates';
const GATE_IDS = ['EG-01', 'LG-01', 'VG-01'];

function contrasts(page: Page, selector: string): Promise<Array<[string, number]>> {
  const script = `(() => {
    const rgb = (s) => { const m = /rgba?\\(([^)]+)\\)/.exec(s); const p = (m ? m[1] : '0,0,0,0').split(',').map((x) => Number(x.trim())); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
    const f = (v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
    const lum = (c) => 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
    const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c[3] > 0) return c; } return [255, 255, 255, 1]; };
    return [...document.querySelectorAll(${JSON.stringify(selector)})].filter((el) => el.innerText.trim() !== '').map((el) => {
      const a = lum(rgb(getComputedStyle(el).color));
      const b = lum(bgOf(el));
      return [el.innerText.slice(0, 40), (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)];
    });
  })()`;
  return page.evaluate(script) as Promise<Array<[string, number]>>;
}

test('B14 AC23 AC25 AC27 AC38: 게이트 카드와 명단 카드 글자의 명도 대비 4.5:1 이상(라이트 · 다크, 세 게이트 선택)', async () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    await withApp({ hash: GATES, colorScheme }, async ({ page, errors }) => {
      for (const id of GATE_IDS) {
        await page.locator(`#gate-select-${id}`).click();
        await page.mouse.move(0, 0);
        const sels = ['#view .gate-card h2', '#view .gate-card th', '#view .gate-card td', '#view .gate-card .gate-link', '#view .gate-card .gate-mark', '#view .gate-card .badge', '#view .gate-note', '#view .gate-members h2', '#view .gate-sync .l', '#view .gate-members .badge', '#view .gate-members p', '#view .gate-members .banner', '#view .gate-members td', '#view .gate-members .acts'];
        for (const sel of sels) {
          for (const [t, r] of await contrasts(page, sel)) assert.ok(r >= 4.5, `${colorScheme} ${id} ${sel} "${t}" 대비 ${r.toFixed(2)}`);
        }
      }
      assert.deepEqual(errors, []);
    });
  }
});

test('B10 B12: 1280px에서 세 게이트 선택마다 #view 안 요소가 잘리거나 가로로 넘치지 않고 콘솔 오류가 없다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    for (const id of GATE_IDS) {
      await page.locator(`#gate-select-${id}`).click();
      const over = await page.evaluate(() =>
        [...document.querySelectorAll('#view *')]
          .filter((e) => {
            const s = getComputedStyle(e);
            return (e as HTMLElement).scrollWidth > (e as HTMLElement).clientWidth + 1 && s.overflowX !== 'visible' && (e as HTMLElement).clientWidth > 0;
          })
          .map((e) => `${e.tagName}.${(e as HTMLElement).className}`),
      );
      assert.deepEqual(over, [], id);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true, id);
    }
    assert.deepEqual(errors, []);
  });
});

test('AC36: 역할 ops · appr · co에서 게이트 목록과 명단 카드(버튼 표시 · 활성 포함)가 같다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    const snap = async (): Promise<string[]> => {
      const out: string[] = [];
      for (const id of GATE_IDS) {
        await page.locator(`#gate-select-${id}`).click();
        out.push(await page.locator('#view .gate-card').evaluate((e) => e.outerHTML));
        out.push(await page.locator('#view .gate-members').evaluate((e) => e.outerHTML));
      }
      return out;
    };
    const roles = await page.locator('#role option').evaluateAll((os) => os.map((o) => (o as HTMLOptionElement).value));
    const admin = ['ops', 'appr', 'co'].filter((r) => roles.includes(r));
    assert.equal(admin.length, 3, roles.join(','));
    const base: string[] = [];
    for (const role of admin) {
      await page.selectOption('#role', role);
      if (!(await page.locator('#view .gate-card').count())) await page.evaluate((h) => { location.hash = h; }, `#${GATES}`);
      await page.locator('#view .gate-card').waitFor();
      const s = await snap();
      if (base.length === 0) base.push(...s);
      else assert.deepEqual(s, base, role);
    }
    assert.deepEqual(errors, []);
  });
});

test('6장 AC20: 이미 선택된 행을 다시 누르거나 행을 빠르게 두 번 누르면 선택이 유지되고 명단 카드는 1개', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    const sel = (): Promise<string[]> => page.locator('#view .gate-card tbody tr[aria-selected="true"]').evaluateAll((rs) => rs.map((r) => (r as HTMLElement).dataset['value'] ?? ''));
    await page.locator('#view .gate-card tbody tr[data-value="EG-01"] td').nth(2).click();
    assert.deepEqual(await sel(), ['EG-01']);
    assert.equal(await page.locator('#view .gate-members').count(), 1);
    await page.locator('#view .gate-card tbody tr[data-value="VG-01"] td').nth(3).dblclick();
    assert.deepEqual(await sel(), ['VG-01']);
    assert.equal(await page.locator('#view .gate-members').count(), 1);
    assert.equal(await page.locator('#view .gate-members h2').innerText(), 'Members · DAP Vault Gate 01');
    assert.deepEqual(errors, []);
  });
});

test('B13 AC40 AC33: 키보드만으로 LG-01을 고르고 [+ Add liquidator] · [Remove]에 Tab으로 가며 눌러 모달을 열고 Esc로 닫아도 선택 · 주소가 그대로다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await page.locator('#gate-select-EG-01').focus();
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement?.id ?? ''), 'gate-select-LG-01');
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#view .gate-members h2').innerText(), 'Members · DAP Liquidator Gate 01');
    const h0 = await page.evaluate(() => location.hash);
    const seen: string[] = [];
    for (let i = 0; i < 30 && seen.length < 3; i++) {
      await page.keyboard.press('Tab');
      const id = await page.evaluate(() => document.activeElement?.id ?? '');
      if (['gate-add-liquidator', 'liq-remove-1', 'liq-remove-2'].includes(id) && !seen.includes(id)) {
        seen.push(id);
        // MKT-005 구현 뒤: [+ Add liquidator](MKT-005 AC13) · [Remove](MKT-005 AC27, Member 2명)는 모달을 연다. Esc로 닫으면(MKT-005 AC43) 연 버튼으로 포커스가 돌아온다.
        await page.keyboard.press('Enter');
        assert.equal(await page.locator('#modal-root .modal').count(), 1, id);
        await page.keyboard.press('Escape');
        assert.equal(await page.locator('#modal-root .modal').count(), 0, id);
        assert.equal(await page.evaluate(() => document.activeElement?.id ?? ''), id);
      }
    }
    assert.deepEqual(seen, ['gate-add-liquidator', 'liq-remove-1', 'liq-remove-2']);
    assert.equal(await page.evaluate(() => location.hash), h0);
    assert.equal(await page.locator('#view .gate-members h2').innerText(), 'Members · DAP Liquidator Gate 01');
    assert.deepEqual(errors, []);
  });
});
