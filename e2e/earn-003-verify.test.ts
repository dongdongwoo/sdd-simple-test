// EARN-003 검증 담당 E2E 테스트. 개발 테스트가 보지 않은 흐름(읽기 전 · 실패 뒤 닫기, 닫은 뒤 다시 열어 처음 읽기,
// 화면에서의 Min Deposit 형식(type="text"), EX9 · EX10 흐름, appr · co 역할, 한글 조합 중 Enter, 승인 반영 뒤 Earn 목록과
// Vault 게이트 표시)과 공통 기준(B10, B11, B13, B14)을 실제 Chrome에서 본다.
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

const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');
const toastText = (page: Page): Promise<string | null> => page.evaluate(() => document.getElementById('toast')?.textContent ?? null);
const modalOpen = (page: Page): Promise<boolean> => page.evaluate(() => document.querySelector('#modal-root .modal') !== null);

interface Snap {
  requests: Array<Record<string, unknown>>;
  seq: number;
  audit: Array<Record<string, string>>;
  vaults: Array<Record<string, unknown>>;
}
const snap = (page: Page): Promise<Snap> =>
  page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    const d = m.state.data;
    return JSON.parse(JSON.stringify({ requests: d.requests, seq: d.seq.req, audit: d.audit, vaults: d.vaults })) as Snap;
  }, M);

async function open(page: Page): Promise<void> {
  await page.locator('#earn-register').click();
  await page.waitForSelector('#modal-root #va');
}
async function read(page: Page, addr: string): Promise<void> {
  await page.locator('#va').fill(addr);
  await page.locator('#rv-read').click();
}
async function fillAndSubmit(page: Page, name: string, min: string, expose?: 'On' | 'Off'): Promise<void> {
  await page.locator('#vn').fill(name);
  await page.locator('#vm').fill(min);
  if (expose) await page.locator('#vx').selectOption(expose);
  await page.locator('#rv-submit').click();
}

// ---- AC2, AC3, AC33: 읽기 전 · 읽기 실패 뒤 닫기 ----

test('AC2 AC3 AC32 AC33: 읽기 전 [Cancel], 실패 뒤 ✕, 읽기 전 Escape 모두 데이터를 바꾸지 않고 닫고 포커스는 + Register vault', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    const before = await snap(page);
    await open(page);
    await page.locator('#rv-foot [data-modal="cancel"]').click();
    assert.equal(await modalOpen(page), false);
    assert.equal(await activeId(page), 'earn-register');
    await open(page);
    await read(page, '0x1234');
    assert.equal(await page.locator('#modal-root .banner.bad').count(), 1);
    await page.locator('#modal-root .x').click();
    assert.equal(await modalOpen(page), false);
    assert.equal(await activeId(page), 'earn-register');
    await open(page);
    await page.locator('#va').fill('0x9b2d');
    await page.keyboard.press('Escape');
    assert.equal(await modalOpen(page), false);
    assert.equal(await activeId(page), 'earn-register');
    assert.deepEqual(await snap(page), before);
    assert.equal(await toastText(page), null);
    assert.deepEqual(errors, []);
  });
});

// ---- AC4, AC11: 닫은 뒤 다시 열면 처음 상태, 처음 읽기의 초기값 ----

test('AC4 AC11: 입력을 바꾸고 [Cancel]한 뒤 다시 열면 주소 칸이 비고 결과가 없으며, 처음 읽기의 입력 칸은 초기값(빈 이름, minLend, On)', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await open(page);
    await read(page, '0x22ff');
    await page.locator('#vn').fill('Vault Q');
    await page.locator('#vm').fill('5');
    await page.locator('#vx').selectOption('Off');
    await page.locator('#rv-foot [data-modal="cancel"]').click();
    await open(page);
    assert.equal(await page.locator('#va').inputValue(), '');
    assert.equal(await page.locator('#modal-root .banner').count(), 0);
    assert.equal(await page.locator('#vn').count(), 0);
    assert.equal(await page.locator('#rv-submit').isDisabled(), true);
    assert.equal(await page.locator('#rv-foot .why').innerText(), 'Read from chain first');
    await read(page, '0x9b2d');
    assert.equal(await page.locator('#vn').inputValue(), '');
    assert.equal(await page.locator('#vm').inputValue(), '10000');
    assert.equal(await page.locator('#vx').inputValue(), 'On');
    assert.deepEqual(await page.locator('#vx option').allInnerTexts(), ['On', 'Off']);
    assert.equal(await page.locator('#vm').getAttribute('type'), 'text');
    assert.equal(await page.locator('#vm').getAttribute('inputmode'), 'decimal');
    assert.equal(await page.locator('label[for="vn"]').innerText(), 'Display Name *');
    assert.equal(await page.locator('label[for="vm"]').innerText(), 'Min Deposit *');
    assert.deepEqual(errors, []);
  });
});

// ---- AC15, AC19, AC20: 화면에서의 Min Deposit 형식 ----

test('AC15 AC19 AC20 EX23 EX24: 화면 칸에 넣은 " 10000 "과 "12345.50"은 통과하고 "+5", "5.", 전각 숫자는 거절된다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await open(page);
    await read(page, '0x9b2d');
    for (const bad of ['+5', '5.', '１００００', '0.0', '1.1234567']) {
      await fillAndSubmit(page, 'Vault X', bad);
      assert.equal(await toastText(page), 'Enter a positive amount', bad);
      assert.equal(await modalOpen(page), true, bad);
      assert.equal((await snap(page)).seq, 13, bad);
    }
    await fillAndSubmit(page, 'Vault X', ' 10000 ');
    assert.equal(await modalOpen(page), false);
    let s = await snap(page);
    assert.equal((s.requests[0]?.['payload'] as Record<string, unknown>)['min'], 10000);
    assert.equal(s.requests[0]?.['summary'], 'New vault 0x9b2d…c7e1 · min 10,000');
    await open(page);
    await read(page, '0x9b2d');
    await fillAndSubmit(page, 'Vault X', '12345.50');
    s = await snap(page);
    assert.equal((s.requests[0]?.['payload'] as Record<string, unknown>)['min'], 12345.5);
    assert.equal(s.requests[0]?.['summary'], 'New vault 0x9b2d…c7e1 · min 12,345.50');
    assert.deepEqual(errors, []);
  });
});

// ---- EX9, EX10, AC16, AC17, AC21 ----

test('EX9 EX10 AC16 AC17 AC20 AC21: 0x33aa를 Off로, 이어서 0x22ff를 제출하면 요청 · 감사 기록이 맨 앞에 차례로 쌓인다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await open(page);
    await read(page, '0x33aa…7b02');
    await fillAndSubmit(page, 'Vault X', '25000', 'Off');
    assert.equal(await toastText(page), 'REQ-L-0013 created — waiting in Approvals › Lending');
    let s = await snap(page);
    assert.equal(s.requests[0]?.['summary'], 'New vault 0x33aa…7b02 · min 25,000');
    assert.deepEqual(s.requests[0]?.['payload'], { addr: '0x33aa…7b02', vg: null, name: 'Vault X', min: 25000, expose: false, curator: 'Steakhouse', alloc: [['ACRED · 2026-12-09', 0, '—']] });
    await open(page);
    await read(page, '0x22ff');
    assert.equal(await page.locator('#va').inputValue(), '0x22ff…0a10');
    await fillAndSubmit(page, 'Vault Y', '20000');
    assert.equal(await toastText(page), 'REQ-L-0014 created — waiting in Approvals › Lending');
    s = await snap(page);
    assert.deepEqual(
      s.requests.map((r) => r['id']),
      ['REQ-L-0014', 'REQ-L-0013', 'REQ-L-0012'],
    );
    assert.equal(s.seq, 15);
    const p = s.requests[0]?.['payload'] as Record<string, unknown>;
    assert.equal(p['addr'], '0x22ff…0a10');
    assert.equal(p['vg'], '0x5a7e…c310');
    assert.deepEqual(p['alloc'], [['ACRED · 2027-09-09', 0, '—']]);
    assert.equal(s.requests[0]?.['summary'], 'New vault 0x22ff…0a10 · min 20,000');
    assert.equal(s.audit.length, 2);
    assert.equal(s.audit[0]?.['target'], 'Vault Y');
    assert.equal(s.audit[0]?.['reason'], 'New vault 0x22ff…0a10 · min 20,000');
    assert.equal(s.audit[1]?.['target'], 'Vault X');
    assert.deepEqual(errors, []);
  });
});

// ---- AC30: 역할 ----

for (const role of ['appr', 'co'] as const) {
  test(`AC30 EX21: 역할 ${role}로 열어 제출하면 막히지 않고 by · who · role이 그 역할 값이다`, async () => {
    await withApp({ hash: '/earn' }, async ({ page, errors }) => {
      await page.selectOption('#role', role);
      await page.waitForSelector('#earn-register');
      await open(page);
      await read(page, '0x9b2d');
      await fillAndSubmit(page, 'Hanwha Earn Vault', '10000');
      assert.equal(await toastText(page), 'REQ-L-0013 created — waiting in Approvals › Lending');
      const s = await snap(page);
      assert.equal(s.requests[0]?.['by'], role);
      assert.equal(s.requests[0]?.['target'], 'Hanwha Earn Vault');
      assert.equal(s.audit[0]?.['who'], ROLES[role].name);
      assert.equal(s.audit[0]?.['role'], ROLES[role].label);
      assert.deepEqual(errors, []);
    });
  });
}

// ---- AC34: 한글 조합 중 Enter ----

test('AC34: 주소 · Display Name · Min Deposit 칸에서 조합 중 Enter(isComposing)도 아무것도 하지 않는다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await open(page);
    await page.locator('#va').fill('0x9b2d');
    const enter = (id: string): Promise<void> =>
      page.evaluate((x) => {
        const e = document.getElementById(x);
        e?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', isComposing: true, keyCode: 229, bubbles: true, cancelable: true }));
        e?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true }));
      }, id);
    await enter('va');
    assert.equal(await page.locator('#modal-root .banner').count(), 0);
    await page.locator('#rv-read').click();
    await page.locator('#vn').fill('볼트');
    await enter('vn');
    await enter('vm');
    assert.equal(await modalOpen(page), true);
    assert.equal(await toastText(page), null);
    assert.equal(await page.locator('#modal-root .banner.neu').count(), 1);
    assert.equal((await snap(page)).seq, 13);
    assert.deepEqual(errors, []);
  });
});

// ---- AC25, AC39: 승인 반영 뒤 ----

test('AC25 AC39 EX27: vg가 없는 0x33aa 요청을 appr가 승인하면 Earn 목록에 볼트가 한 건 늘고 상세 Vault gate는 "not set"', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    const rowsBefore = await page.locator('#view tbody tr').count();
    await open(page);
    await read(page, '0x33aa');
    await fillAndSubmit(page, 'Vault X', '25000', 'Off');
    await page.selectOption('#role', 'appr');
    await page.evaluate(() => {
      location.hash = '#/review/REQ-L-0013';
    });
    await page.waitForSelector('#rv-approve');
    const n = await page.locator('[id^="rv-ck-"]').count();
    for (let i = 0; i < n; i += 1) await page.check(`#rv-ck-${i}`);
    await page.click('#rv-approve');
    assert.equal(await toastText(page), 'REQ-L-0013 approved — applied');
    const s = await snap(page);
    const v = s.vaults.at(-1) as Record<string, unknown>;
    assert.equal(v['vg'], null);
    assert.equal(v['name'], 'Vault X');
    assert.equal(v['addr'], '0x33aa…7b02');
    assert.equal(v['min'], 25000);
    assert.equal(v['exposed'], false);
    assert.equal(v['id'], 'VLT-003');
    await page.evaluate(() => {
      location.hash = '#/earn';
    });
    await page.waitForSelector('#earn-register');
    assert.equal(await page.locator('#view tbody tr').count(), rowsBefore + 1);
    assert.ok((await page.locator('#view tbody').innerText()).includes('Vault X'));
    await page.evaluate(() => {
      location.hash = '#/vault/VLT-003';
    });
    await page.waitForFunction(() => (document.querySelector('#view')?.textContent ?? '').includes('Vault gate'));
    const text = await page.locator('#view').innerText();
    assert.ok(text.includes('not set'), text);
    assert.ok(!text.includes('null (not registered)'), text);
    assert.ok(!text.includes('null'), text);
    assert.deepEqual(errors, []);
  });
});

// ---- B13: 키보드만으로 등록 ----

test('B13 AC33 AC40: 키보드만으로 열고, 읽고, 칸을 채워 제출할 수 있다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await page.locator('#earn-register').focus();
    await page.keyboard.press('Enter');
    await page.waitForSelector('#modal-root #va');
    assert.equal(await activeId(page), 'va');
    await page.keyboard.type('0x9b2d');
    await page.keyboard.press('Tab');
    assert.equal(await activeId(page), 'rv-read');
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#modal-root .banner.neu').count(), 1);
    assert.equal(await activeId(page), 'rv-read');
    await page.keyboard.press('Tab');
    assert.equal(await activeId(page), 'vn');
    await page.keyboard.type('Key Vault');
    await page.keyboard.press('Tab');
    assert.equal(await activeId(page), 'vm');
    await page.keyboard.press('Tab');
    assert.equal(await activeId(page), 'vx');
    await page.keyboard.press('ArrowDown');
    // Cancel을 지나 Submit까지 Tab
    for (let i = 0; i < 4 && (await activeId(page)) !== 'rv-submit'; i += 1) await page.keyboard.press('Tab');
    assert.equal(await activeId(page), 'rv-submit');
    await page.keyboard.press('Enter');
    assert.equal(await modalOpen(page), false);
    assert.equal(await activeId(page), 'earn-register');
    const s = await snap(page);
    assert.equal(s.requests[0]?.['target'], 'Key Vault');
    assert.equal((s.requests[0]?.['payload'] as Record<string, unknown>)['expose'], false);
    assert.deepEqual(errors, []);
  });
});

// ---- B10, B11: 폭 ----

const overflowing = (page: Page): Promise<string[]> =>
  page.evaluate(() => {
    const out: string[] = [];
    for (const e of Array.from(document.querySelectorAll('#modal-root .modal, #modal-root .modal *'))) {
      const h = e as HTMLElement;
      if (h.tagName === 'INPUT' || h.tagName === 'SELECT' || h.tagName === 'OPTION') continue;
      if (h.scrollWidth > h.clientWidth + 1 && getComputedStyle(h).overflowX !== 'visible') out.push(`${h.tagName}.${h.className}#${h.id}`);
      const r = h.getBoundingClientRect();
      const m = document.querySelector('#modal-root .modal')?.getBoundingClientRect();
      if (m && r.width > 0 && (r.right > m.right + 1 || r.left < m.left - 1)) out.push(`out:${h.tagName}.${h.className}#${h.id}`);
    }
    if (document.documentElement.scrollWidth > document.documentElement.clientWidth) out.push('document');
    return out;
  });

for (const width of [1280, 400]) {
  test(`B10 B11: 폭 ${width}px에서 열었을 때 · 실패 배너(긴 주소) · 성공 배너 모두 모달 밖으로 넘치거나 가로 스크롤이 생기지 않는다`, async () => {
    await withApp({ hash: '/earn', width }, async ({ page, errors }) => {
      await open(page);
      assert.deepEqual(await overflowing(page), [], 'open');
      await read(page, '0x' + 'f'.repeat(200));
      assert.deepEqual(await overflowing(page), [], 'fail');
      await read(page, '0x9b2d');
      assert.deepEqual(await overflowing(page), [], 'ok');
      await page.locator('#vn').fill('W'.repeat(500));
      assert.deepEqual(await overflowing(page), [], 'long name');
      assert.deepEqual(errors, []);
    });
  });
}

// ---- B14: 명도 대비(earn-002-verify.test.ts와 같은 측정 방식) ----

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
  test(`B14: ${colorScheme} 테마에서 Register vault 모달 글자(도움말, 이유 글자, 실패 · 성공 배너, 입력 칸 라벨, 토스트)의 명도 대비가 4.5:1 이상이다`, async () => {
    await withApp({ hash: '/earn', colorScheme }, async ({ page, errors }) => {
      await open(page);
      assert.deepEqual(await lowContrast(page, '#modal-root'), [], `${colorScheme} open`);
      await read(page, '0x1234');
      assert.deepEqual(await lowContrast(page, '#modal-root'), [], `${colorScheme} fail`);
      await read(page, '0x9b2d');
      assert.deepEqual(await lowContrast(page, '#modal-root'), [], `${colorScheme} ok`);
      await page.locator('#vn').fill('');
      await page.locator('#rv-submit').click();
      assert.deepEqual(await lowContrast(page, '#toast'), [], `${colorScheme} toast`);
      assert.deepEqual(errors, []);
    });
  });
}

// ---- AC40: 다시 그리기 직전 컨트롤이 비활성이 되거나 없어지면 주소 칸 ----
// 마우스 클릭이 버튼에 포커스를 주지 않는 브라우저(예: macOS Safari)처럼, 포커스를 옮기지 않고 [Read from chain]을 누르는 경우다.

test('AC40: 포커스가 [Submit for approval]에 있는 채 읽기가 실패해 그 버튼이 비활성이 되면 포커스는 주소 칸 va', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await open(page);
    await read(page, '0x9b2d');
    await page.locator('#rv-submit').focus();
    assert.equal(await activeId(page), 'rv-submit');
    await page.evaluate(() => {
      (document.getElementById('va') as HTMLInputElement).value = '0x1234';
      document.getElementById('rv-read')?.click();
    });
    assert.equal(await page.locator('#modal-root .banner.bad').count(), 1);
    assert.equal(await page.locator('#rv-submit').isDisabled(), true);
    assert.equal(await activeId(page), 'va');
    assert.deepEqual(errors, []);
  });
});

test('AC40: 포커스가 Min Deposit에 있는 채 다시 읽어 성공하면 포커스는 같은 칸 vm에 남는다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await open(page);
    await read(page, '0x9b2d');
    await page.locator('#vm').focus();
    await page.evaluate(() => {
      (document.getElementById('va') as HTMLInputElement).value = '0x22ff';
      document.getElementById('rv-read')?.click();
    });
    assert.equal(await page.locator('#va').inputValue(), '0x22ff…0a10');
    assert.equal(await activeId(page), 'vm');
    assert.deepEqual(errors, []);
  });
});
