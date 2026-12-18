// EARN-002 검증 담당 E2E 테스트. 개발 테스트가 보지 않은 흐름(잠긴 볼트의 키보드 순서와 상세 Pending, appr·co 감사 기록,
// 새로 고침 때 열린 모달, ✕·Esc 포커스, 특수 문자 Memo)과 공통 기준(B10, B11, B13, B14)을 실제 Chrome에서 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App, type OpenOptions } from './helpers.ts';
import { ROLES } from '../web/data/sample.ts';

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

const activeKey = (page: Page): Promise<string> =>
  page.evaluate(() => {
    const e = document.activeElement;
    return e?.id || e?.getAttribute('href') || e?.tagName || '';
  });
const modalOpen = (page: Page): Promise<boolean> => page.evaluate(() => document.querySelector('#modal-root .modal') !== null);
const toastText = (page: Page): Promise<string | null> => page.evaluate(() => document.getElementById('toast')?.textContent ?? null);

interface Snap {
  vaults: unknown;
  requests: Array<Record<string, unknown>>;
  seq: number;
  audit: Array<Record<string, string>>;
  events: Record<string, string[][]>;
}
const snap = (page: Page): Promise<Snap> =>
  page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    const d = m.state.data;
    return JSON.parse(JSON.stringify({ vaults: d.vaults, requests: d.requests, seq: d.seq.req, audit: d.audit, events: d.vaultEvents })) as Snap;
  }, M);

async function mutate(page: Page, code: string, refresh = true): Promise<void> {
  await page.evaluate(
    async ([u, c, r]) => {
      const m = (await import(u as string)) as Mod;
      new Function('d', c as string)(m.state.data);
      if (r) m.refresh();
    },
    [M, code, refresh] as const,
  );
}

const LOCK_V1 = "d.requests.unshift({ ...d.requests[0], id: 'REQ-X', type: 'vault_change', target: 'VLT-001', status: 'In Review' });";

test('AC27 AC34 B13: 잠긴 볼트의 스위치는 Tab 순서에서 빠지고, 잠기지 않은 볼트의 스위치는 Tab으로 가서 Space로 연다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await mutate(page, LOCK_V1);
    await page.locator('#earn-csv').focus();
    const seen: string[] = [await activeKey(page)];
    for (let i = 0; i < 16; i += 1) {
      await page.keyboard.press('Tab');
      seen.push(await activeKey(page));
    }
    assert.ok(!seen.includes('vdep-VLT-001') && !seen.includes('vexp-VLT-001'), seen.join(', '));
    const i2 = seen.indexOf('#/vault/VLT-002');
    assert.deepEqual(seen.slice(i2, i2 + 3), ['#/vault/VLT-002', 'vdep-VLT-002', 'vexp-VLT-002'], seen.join(', '));
    await page.locator('#vexp-VLT-002').focus();
    await page.keyboard.press('Space');
    assert.equal(await page.locator('#modal-title').innerText(), 'Exposed OFF');
    assert.equal(await page.evaluate(() => location.hash), '#/earn');
    assert.deepEqual(errors, []);
  });
});

test('AC27 AC34 EX9: 처음부터 잠긴 볼트의 상세는 두 버튼이 disabled이고 옆에 Pending, 요청 번호는 버튼 줄에 없다. 눌러도 아무것도 바뀌지 않는다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await mutate(page, LOCK_V1);
    await page.evaluate(() => { location.hash = '#/vault/VLT-001'; });
    await page.waitForSelector('#vault-newdep');
    const before = await snap(page);
    for (const id of ['#vault-newdep', '#vault-exposed']) {
      assert.equal(await page.locator(id).isDisabled(), true);
      const after = await page.locator(id).evaluate((b) => b.nextElementSibling?.textContent ?? '');
      assert.equal(after, 'Pending');
      await page.locator(id).click({ force: true });
      assert.equal(await modalOpen(page), false);
    }
    assert.doesNotMatch(await page.locator('#view .acts').innerText(), /REQ-X/);
    assert.deepEqual(await snap(page), before);
    assert.deepEqual(errors, []);
  });
});

test('AC27 B12: 화면을 그린 뒤 데이터에서 잠긴 볼트의 스위치·상세 버튼을 누르면 모달이 열리지 않고 아무것도 바뀌지 않으며 콘솔 오류가 없다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await mutate(page, LOCK_V1, false);
    const before = await snap(page);
    for (const id of ['#vdep-VLT-001', '#vexp-VLT-001']) {
      await page.locator(id).click({ force: true });
      assert.equal(await modalOpen(page), false, id);
      assert.equal(await page.locator(id).isDisabled(), true, id);
    }
    assert.deepEqual(await snap(page), before);
    await page.evaluate(() => { location.hash = '#/vault/VLT-002'; });
    await page.waitForSelector('#vault-exposed');
    await mutate(page, "d.requests.unshift({ ...d.requests[0], id: 'REQ-Y', target: 'VLT-002', status: 'In Review' });", false);
    const b2 = await snap(page);
    for (const id of ['#vault-exposed', '#vault-newdep']) {
      await page.locator(id).click({ force: true });
      assert.equal(await modalOpen(page), false, id);
      assert.equal(await page.locator(id).isDisabled(), true, id);
    }
    assert.deepEqual(await snap(page), b2);
    assert.deepEqual(errors, []);
  });
});

test('R9 B12: 화면을 그린 뒤 데이터에서 없어진 볼트의 스위치·상세 버튼을 누르면 아무것도 바뀌지 않고 콘솔 오류가 없다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await mutate(page, 'd.vaults.splice(1, 1);', false);
    const before = await snap(page);
    await page.locator('#vexp-VLT-002').click();
    assert.deepEqual(await snap(page), before);
    await page.evaluate(() => { location.hash = '#/vault/VLT-001'; });
    await page.waitForSelector('#vault-newdep');
    await mutate(page, 'd.vaults.splice(0, 1);', false);
    const b2 = await snap(page);
    await page.locator('#vault-newdep').click();
    assert.deepEqual(await snap(page), b2);
    assert.deepEqual(errors, []);
  });
});

test('AC15 AC22 AC23 AC36: appr, co 역할의 끄기 감사·켜기 요청·요청 감사에 그 역할의 이름·표시 이름·키가 남는다', async () => {
  for (const role of ['appr', 'co'] as const) {
    await withApp({ hash: '/earn' }, async ({ page, errors }) => {
      await page.locator('#role').selectOption(role);
      await page.evaluate(() => { location.hash = '#/earn'; });
      const names = ROLES[role];
      await page.locator('#vexp-VLT-001').click();
      await page.locator('.modal [data-modal="apply"]').click();
      await page.locator('#vexp-VLT-001').click();
      await page.locator('#rs').fill('ok');
      await page.locator('#rs-submit').click();
      const s = await snap(page);
      assert.equal(s.audit.length, 2);
      assert.equal(s.audit[1]?.['action'], 'Exposed OFF');
      assert.equal(s.audit[0]?.['action'], 'Request created · Re-enable');
      assert.equal(s.requests[0]?.['by'], role);
      // 두 건 모두 같은 역할로, ops(Ops Lee)가 아니다
      assert.equal(s.audit[0]?.['who'], s.audit[1]?.['who']);
      assert.equal(s.audit[0]?.['role'], s.audit[1]?.['role']);
      assert.notEqual(s.audit[0]?.['who'], 'Ops Lee');
      assert.deepEqual([s.audit[0]?.['who'], s.audit[0]?.['role']], [names.name, names.label]);
      assert.deepEqual(errors, []);
    });
  }
});

test('AC37: 상세 켜기 모달을 ✕와 Esc로 닫으면 연 버튼으로 포커스가 돌아가고 값이 그대로다', async () => {
  await withApp({ hash: '/vault/VLT-002' }, async ({ page, errors }) => {
    await mutate(page, 'd.vaults[1].exposed = false;');
    const before = await snap(page);
    for (const how of ['close', 'esc']) {
      await page.locator('#vault-exposed').click();
      assert.equal(await page.locator('#modal-title').innerText(), 'Exposed ON');
      await page.locator('#rs').fill('typed');
      if (how === 'esc') await page.keyboard.press('Escape');
      else await page.locator('.modal [data-modal="close"]').click();
      assert.equal(await modalOpen(page), false);
      assert.equal(await activeKey(page), 'vault-exposed', how);
    }
    assert.deepEqual(await snap(page), before);
    assert.deepEqual(errors, []);
  });
});

test('AC20 AC22: 빈 사유로 거절된 같은 모달에서 사유를 넣어 다시 내면 요청이 한 건 만들어진다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await mutate(page, 'd.vaults[0].newDep = false; d.vaults[0].status = "Closed to New Deposits";');
    await page.locator('#vdep-VLT-001').click();
    await page.locator('#rs-submit').click();
    assert.equal(await toastText(page), 'Enter a reason');
    assert.equal(await modalOpen(page), true);
    await page.locator('#rs').fill('fixed');
    await page.locator('#rs-submit').click();
    assert.equal(await modalOpen(page), false);
    assert.equal(await toastText(page), 'REQ-L-0013 created — waiting in Approvals › Lending');
    const s = await snap(page);
    assert.equal(s.requests.length, 2);
    assert.equal(s.seq, 14);
    assert.equal(s.requests[0]?.['summary'], 'Hanwha Earn Vault · New deposits ON · fixed');
    assert.deepEqual(errors, []);
  });
});

test('AC31 AC14: Memo의 <, &, " 는 감사 reason과 볼트 이력에 원문 그대로 저장되고, 모달·화면에 태그가 생기지 않는다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await page.locator('#vexp-VLT-001').click();
    await page.locator('#rmemo').fill(' <b>x</b> & "q" ');
    await page.locator('.modal [data-modal="apply"]').click();
    const s = await snap(page);
    assert.equal(s.audit[0]?.['reason'], 'Protocol incident · <b>x</b> & "q"');
    assert.equal(s.events['VLT-001']?.[0]?.[3], 'Protocol incident · <b>x</b> & "q"');
    assert.equal(await page.evaluate(() => Array.from(document.querySelectorAll('b')).filter((b) => b.textContent === 'x').length), 0);
    assert.equal(await toastText(page), 'Exposed OFF applied');
    assert.deepEqual(errors, []);
  });
});

test('AC44 R14: 모달이 열린 채 새로 고침하면 모달이 없고 데이터는 예시 초기값이다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    const initial = await snap(page);
    await page.locator('#vdep-VLT-001').click();
    await page.locator('.modal [data-modal="apply"]').click();
    await page.locator('#vexp-VLT-002').click();
    await page.locator('#rmemo').fill('x');
    assert.equal(await modalOpen(page), true);
    await page.reload();
    await page.waitForSelector('#vdep-VLT-001');
    await page.evaluate('globalThis.__name = globalThis.__name || ((f) => f);');
    assert.equal(await modalOpen(page), false);
    assert.deepEqual(await snap(page), initial);
    assert.equal(await page.locator('#vdep-VLT-001').getAttribute('aria-checked'), 'true');
    assert.deepEqual(errors, []);
  });
});

test('B10 B11: 잠긴 행(Pending)이 있어도 1280px에서 표 영역 안 가로 스크롤이 없고, 400px에서 켜기 모달을 열어도 문서 가로 스크롤이 없다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await mutate(page, LOCK_V1);
    const over = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>('#view .table-wrap')).map((e) => e.scrollWidth - e.clientWidth),
    );
    assert.ok(over.every((x) => x <= 0), JSON.stringify(over));
    assert.deepEqual(errors, []);
  });
  await withApp({ hash: '/earn', width: 400 }, async ({ page, errors }) => {
    await mutate(page, 'd.vaults[1].exposed = false;');
    await page.locator('#vexp-VLT-002').click();
    await page.locator('#rs').fill('x'.repeat(500));
    const x = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert.ok(x <= 0, String(x));
    const box = await page.locator('.modal').boundingBox();
    assert.ok(box && box.x >= 0 && box.x + box.width <= 400, JSON.stringify(box));
    assert.deepEqual(errors, []);
  });
});

// ---- B14: 모달 글자의 명도 대비(earn-001-verify.test.ts와 같은 측정 방식) ----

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
  test(`B14: ${colorScheme} 테마에서 끄기·켜기 모달 글자와 상세 Pending 글자의 명도 대비가 4.5:1 이상이다`, async () => {
    await withApp({ hash: '/vault/VLT-001', colorScheme }, async ({ page, errors }) => {
      await page.locator('#vault-newdep').click();
      await page.locator('#rmemo').fill('memo');
      assert.deepEqual(await lowContrast(page, '#modal-root'), [], `${colorScheme} 끄기 모달`);
      await page.locator('.modal [data-modal="apply"]').click();
      await page.locator('#vault-newdep').click();
      await page.locator('#rs').fill('reason');
      assert.deepEqual(await lowContrast(page, '#modal-root'), [], `${colorScheme} 켜기 모달`);
      await page.locator('#rs-submit').click();
      assert.deepEqual(await lowContrast(page, '#view .acts'), [], `${colorScheme} 상세 Pending`);
      // 2회차(33b6c28)에 설명 없이 빠졌던 단언을 되살린다(정합 체크 2회차 요청 1).
      assert.deepEqual(await lowContrast(page, '#toast'), [], `${colorScheme} toast`);
      assert.deepEqual(errors, []);
    });
  });
}

test('AC10 (6장 Cancel 또는 ✕): 끄기 모달에서 Reason code·Memo를 바꾼 뒤 [Cancel]·✕로 닫으면 볼트 값(newDep, exposed, status), 감사 기록, 볼트 이력, 요청이 모두 그대로다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    const before = await snap(page);
    const vaultIds = (before.vaults as Array<{ id: string }>).map((v) => v.id);
    // 목록: 처음 두 볼트의 두 스위치 모두(모두 On이라 끄기 모달이 열린다)
    for (const vid of vaultIds.slice(0, 2)) {
      for (const kind of ['vdep', 'vexp']) {
        const id = `${kind}-${vid}`;
        for (const how of ['cancel', 'close']) {
          assert.equal(await page.locator(`#${id}`).getAttribute('aria-checked'), 'true', id);
          await page.locator(`#${id}`).click();
          assert.equal(await page.locator('#modal-title').innerText(), kind === 'vdep' ? 'Close to new deposits' : 'Exposed OFF', id);
          await page.locator('#rcode').selectOption({ index: 2 });
          await page.locator('#rmemo').fill('should not be saved');
          await page.locator(`.modal [data-modal="${how}"]`).click();
          assert.equal(await modalOpen(page), false, `${id} ${how}`);
          assert.deepEqual(await snap(page), before, `${id} ${how}`);
        }
      }
    }
    // 상세: 두 버튼 모두
    await page.evaluate(() => { location.hash = '#/vault/VLT-001'; });
    for (const id of ['vault-newdep', 'vault-exposed']) {
      for (const how of ['cancel', 'close']) {
        await page.locator(`#${id}`).click();
        assert.equal(await page.locator('#modal-title').innerText(), id === 'vault-newdep' ? 'Close to new deposits' : 'Exposed OFF', id);
        await page.locator('#rmemo').fill('should not be saved');
        await page.locator(`.modal [data-modal="${how}"]`).click();
        assert.equal(await modalOpen(page), false, `${id} ${how}`);
        assert.deepEqual(await snap(page), before, `${id} ${how}`);
      }
    }
    assert.deepEqual(await page.locator('#view .ph-title .badge').allInnerTexts(), ['Active', 'Exposed']);
    assert.deepEqual(errors, []);
  });
});
