// MKT-006 Markets › Register gate 모달 E2E 테스트. 열기 · 닫기, 입력과 유형 변경, 읽기, 활성 판정과 사유, 제출, 키보드 · 포커스를 실제 브라우저로 본다.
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

const GATES = '/markets?tab=Gates';
const modalCount = (page: Page): Promise<number> => page.locator('#modal-root .modal').count();
const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');
const val = (page: Page, id: string): Promise<string> => page.locator(`#${id}`).inputValue();
const submitOff = (page: Page): Promise<boolean> => page.locator('#rg-submit').isDisabled();
const whyTexts = (page: Page): Promise<string[]> => page.locator('#modal-root .mf .why').allInnerTexts();

interface Snap {
  requests: Array<Record<string, unknown>>;
  audit: Array<Record<string, unknown>>;
  seq: { req: number };
  gates: Array<Record<string, unknown>>;
}
async function snap(page: Page): Promise<Snap> {
  return page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    const d = m.state.data;
    return JSON.parse(JSON.stringify({ requests: d.requests, audit: d.audit, seq: d.seq, gates: d.gates })) as Snap;
  }, M);
}
async function open(page: Page): Promise<void> {
  await page.locator('#gate-register').click();
  await page.waitForSelector('#rg-kind');
}
async function setRole(page: Page, role: string): Promise<void> {
  await page.evaluate((r) => {
    const sel = document.getElementById('role') as HTMLSelectElement;
    sel.value = r;
    sel.dispatchEvent(new Event('change', { bubbles: true }));
  }, role);
}
async function readAddr(page: Page, addr: string): Promise<void> {
  await page.locator('#rg-addr').fill(addr);
  await page.locator('#rg-read').click();
}

test('AC1 AC28 AC37 EX2: [+ Register gate]로 모달이 열리고, id가 하나씩 있고, 포커스는 rg-kind', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await open(page);
    assert.equal(await modalCount(page), 1);
    assert.equal(await page.locator('#modal-title').innerText(), 'Register gate');
    for (const id of ['rg-kind', 'rg-name', 'rg-addr', 'rg-read', 'rg-cancel', 'rg-submit', 'rg-close']) {
      assert.equal(await page.locator(`#${id}`).count(), 1, id);
    }
    assert.equal(await page.locator('#rg-close').innerText(), '✕');
    assert.equal(await activeId(page), 'rg-kind');
    assert.equal(await val(page, 'rg-kind'), 'Enter');
    assert.equal(await val(page, 'rg-name'), 'DAP Enter Gate 02');
    assert.equal(await val(page, 'rg-addr'), '');
    assert.equal(await submitOff(page), true);
    assert.deepEqual(await whyTexts(page), ['Read from chain first']);
    assert.deepEqual(errors, []);
  });
});

for (const how of ['close', 'cancel', 'esc'] as const) {
  test(`AC2 AC3 AC35 AC37: ${how}로 닫으면 요청이 생기지 않고 포커스는 [+ Register gate]`, async () => {
    await withApp({ hash: GATES }, async ({ page, errors }) => {
      const before = await snap(page);
      await open(page);
      await readAddr(page, '0xE62B');
      if (how === 'close') await page.locator('#rg-close').click();
      else if (how === 'cancel') await page.locator('#rg-cancel').click();
      else await page.keyboard.press('Escape');
      assert.equal(await modalCount(page), 0);
      assert.deepEqual(await snap(page), before);
      assert.equal(await activeId(page), 'gate-register');
      assert.deepEqual(errors, []);
    });
  });
}

test('AC4: 바꾸고 읽고 닫은 뒤 다시 열면 초기값', async () => {
  await withApp({ hash: GATES }, async ({ page }) => {
    await open(page);
    await page.locator('#rg-kind').selectOption('Vault');
    await page.locator('#rg-name').fill('My gate');
    await readAddr(page, '0x5b80');
    assert.equal(await submitOff(page), false);
    await page.locator('#rg-cancel').click();
    await open(page);
    assert.equal(await val(page, 'rg-kind'), 'Enter');
    assert.equal(await val(page, 'rg-name'), 'DAP Enter Gate 02');
    assert.equal(await val(page, 'rg-addr'), '');
    assert.equal(await submitOff(page), true);
    assert.equal(await page.locator('#modal-root .banner').count(), 1);
  });
});

test('AC5 AC26 AC29 EX1: 안내 문구와 라벨, Vault일 때만 STK 안내 배너', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await open(page);
    const vaultNote = 'After approval, send the contract address and the gate interface to STK.';
    const text = (): Promise<string> => page.locator('#modal-root .modal').innerText();
    for (const k of ['Enter', 'Vault', 'Liquidator', 'Vault', 'Enter']) {
      await page.locator('#rg-kind').selectOption(k);
      const t = await text();
      assert.ok(t.includes('DAP runs the gate contracts and their lists.'), k);
      assert.ok(t.includes('Enter = who can borrow and lend · Liquidator = who can liquidate'), k);
      assert.ok(t.includes('List basis follows the type:'), k);
      assert.ok(!/passes|fails/.test(t), k);
      assert.equal(t.includes(vaultNote), k === 'Vault', k);
      assert.deepEqual(await page.locator('#modal-root label').allInnerTexts(), ['Gate type *', 'Name *', 'Gate contract address *']);
    }
    assert.deepEqual(errors, []);
  });
});

test('AC7 AC8 AC46 EX3 EX23: 유형을 바꾸면 읽기 결과가 지워지고 이름은 기본 이름, 주소는 그대로', async () => {
  await withApp({ hash: GATES }, async ({ page }) => {
    await open(page);
    await readAddr(page, '0xE62B');
    assert.equal(await submitOff(page), false);
    await page.locator('#rg-kind').selectOption('Liquidator');
    assert.equal(await val(page, 'rg-name'), 'DAP Liquidator Gate 02');
    assert.equal(await val(page, 'rg-addr'), '0xe62b…91d0');
    assert.equal(await submitOff(page), true);
    assert.deepEqual(await whyTexts(page), ['Read from chain first']);
  });
});

test('AC43 AC45 EX4 EX20 EX21 EX22: 직접 고친 이름은 유지, 되돌렸거나 공백이면 새 기본 이름', async () => {
  await withApp({ hash: GATES }, async ({ page }) => {
    await open(page);
    await page.locator('#rg-name').fill('My gate');
    await page.locator('#rg-kind').selectOption('Vault');
    assert.equal(await val(page, 'rg-name'), 'My gate');
    await page.locator('#rg-kind').selectOption('Liquidator');
    assert.equal(await val(page, 'rg-name'), 'My gate');
    await page.locator('#rg-name').fill('DAP Liquidator Gate 02');
    await page.locator('#rg-kind').selectOption('Vault');
    assert.equal(await val(page, 'rg-name'), 'DAP Vault Gate 02');
    await page.locator('#rg-name').fill('   ');
    await page.locator('#rg-kind').selectOption('Enter');
    assert.equal(await val(page, 'rg-name'), 'DAP Enter Gate 02');
  });
});

test('AC11 AC13 AC15 EX5 EX7: 읽으면 주소가 후보 주소로 바뀌고, 자동 확인 표 · Pass · Fail이 없고, 활성', async () => {
  await withApp({ hash: GATES }, async ({ page }) => {
    await open(page);
    await readAddr(page, '0x7f00');
    assert.equal(await val(page, 'rg-addr'), '0x7f00…beef');
    const t = await page.locator('#modal-root .modal').innerText();
    assert.ok(!/Auto check|Pass|Fail/.test(t));
    assert.equal(await page.locator('#modal-root table, #modal-root .badge').count(), 0);
    assert.equal(await submitOff(page), false);
    assert.deepEqual(await whyTexts(page), []);
    await readAddr(page, '  0x5b80…d2f4  ');
    assert.equal(await val(page, 'rg-addr'), '0x5b80…d2f4');
  });
});

test('AC12 EX8: 후보가 없으면 공백을 지운 입력값, 활성', async () => {
  await withApp({ hash: GATES }, async ({ page }) => {
    await open(page);
    await readAddr(page, ' 0x1234abcd ');
    assert.equal(await val(page, 'rg-addr'), '0x1234abcd');
    assert.equal(await submitOff(page), false);
  });
});

test('AC17 EX10 EX26: 빈 주소 · 공백 주소로 읽으면 비활성, 사유 "Read from chain first" 하나', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await open(page);
    await page.locator('#rg-name').fill('');
    for (const a of ['', '   ']) {
      await readAddr(page, a);
      assert.equal(await submitOff(page), true);
      assert.deepEqual(await whyTexts(page), ['Read from chain first']);
    }
    assert.deepEqual(errors, []);
  });
});

test('AC16 AC34 AC47 EX11 EX25 EX27: 이름을 입력할 때마다(포커스를 옮기지 않고) 활성과 사유가 바뀐다', async () => {
  await withApp({ hash: GATES }, async ({ page }) => {
    await open(page);
    await readAddr(page, '0xE62B');
    assert.equal(await submitOff(page), false);
    assert.deepEqual(await whyTexts(page), []);
    await page.locator('#rg-name').focus();
    await page.keyboard.press('Control+A');
    await page.keyboard.press('Backspace');
    assert.equal(await activeId(page), 'rg-name');
    assert.equal(await submitOff(page), true);
    assert.deepEqual(await whyTexts(page), ['Enter a gate name']);
    await page.keyboard.type('   ');
    assert.equal(await submitOff(page), true);
    await page.keyboard.type('x');
    assert.equal(await submitOff(page), false);
    assert.deepEqual(await whyTexts(page), []);
  });
});

test('AC34: IME 조합 중에는 판정하지 않고 compositionend 뒤 판정한다', async () => {
  await withApp({ hash: GATES }, async ({ page }) => {
    await open(page);
    await readAddr(page, '0xE62B');
    await page.evaluate(() => {
      const box = document.getElementById('rg-name') as HTMLInputElement;
      box.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
      box.value = '';
      box.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }));
    });
    assert.equal(await submitOff(page), false);
    await page.evaluate(() => {
      document.getElementById('rg-name')?.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }));
    });
    assert.equal(await submitOff(page), true);
    assert.deepEqual(await whyTexts(page), ['Enter a gate name']);
  });
});

test('AC18: 읽은 뒤 주소 칸을 고치면 즉시 읽기 결과가 지워지고 제출 비활성', async () => {
  await withApp({ hash: GATES }, async ({ page }) => {
    await open(page);
    await readAddr(page, '0xE62B');
    assert.equal(await submitOff(page), false);
    await page.locator('#rg-addr').focus();
    await page.keyboard.press('End');
    await page.keyboard.type('1');
    assert.equal(await activeId(page), 'rg-addr');
    assert.equal(await submitOff(page), true);
    assert.deepEqual(await whyTexts(page), ['Read from chain first']);
    await page.keyboard.press('Backspace');
    assert.equal(await val(page, 'rg-addr'), '0xe62b…91d0');
    assert.equal(await submitOff(page), true);
    await page.locator('#rg-read').click();
    assert.equal(await submitOff(page), false);
  });
});

test('AC19 AC20 AC21 AC22 AC23 AC25 AC37 EX12 EX13: 제출하면 요청 · 감사 기록 · 토스트, 모달이 닫히고 포커스는 [+ Register gate]', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    const before = await snap(page);
    await open(page);
    await readAddr(page, '0xE62B');
    await page.locator('#rg-submit').click();
    assert.equal(await modalCount(page), 0);
    const d = await snap(page);
    const q = d.requests[0] ?? {};
    assert.deepEqual([q['id'], q['type'], q['target'], q['summary'], q['payload'], q['by'], q['status']], [
      'REQ-L-0013',
      'gate_register',
      'DAP Enter Gate 02',
      'Register Enter gate · 0xe62b…91d0',
      { kind: 'Enter', addr: '0xe62b…91d0', name: 'DAP Enter Gate 02' },
      'ops',
      'In Review',
    ]);
    assert.equal(d.requests.length, 2);
    assert.equal(d.seq.req, 14);
    assert.deepEqual(d.gates, before.gates);
    const a = d.audit[0] ?? {};
    assert.deepEqual([a['who'], a['role'], a['action'], a['target'], a['reason']], [
      'Ops Lee',
      'Ops · requester',
      'Request created · Gate registration',
      'DAP Enter Gate 02',
      'Register Enter gate · 0xe62b…91d0',
    ]);
    assert.equal(await page.locator('#toast').innerText(), 'REQ-L-0013 created — waiting in Approvals › Lending');
    assert.equal(await activeId(page), 'gate-register');
    assert.deepEqual(errors, []);
  });
});

test('AC24: [Submit for approval]을 빠르게 두 번 눌러도 요청은 한 건', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await open(page);
    await readAddr(page, '0xE62B');
    await page.evaluate(() => {
      const b = document.getElementById('rg-submit') as HTMLButtonElement;
      b.click();
      b.click();
    });
    const d = await snap(page);
    assert.equal(d.requests.length, 2);
    assert.equal(d.seq.req, 14);
    assert.equal(await modalCount(page), 0);
    assert.deepEqual(errors, []);
  });
});

test('AC10 AC30 AC33 EX17: 제출 뒤 다시 열어도 이름은 DAP Enter Gate 02이고 같은 주소로 다시 제출된다', async () => {
  await withApp({ hash: GATES }, async ({ page }) => {
    await open(page);
    await readAddr(page, '0xE62B');
    await page.locator('#rg-submit').click();
    await open(page);
    assert.equal(await val(page, 'rg-name'), 'DAP Enter Gate 02');
    await readAddr(page, '0xE62B');
    assert.equal(await submitOff(page), false);
    await page.locator('#rg-submit').click();
    assert.equal((await snap(page)).requests.length, 3);
  });
});

test('AC14 EX14 AC44 EX16: Vault 제출과 이름 앞뒤 공백', async () => {
  await withApp({ hash: GATES }, async ({ page }) => {
    await open(page);
    await page.locator('#rg-kind').selectOption('Vault');
    await readAddr(page, '0x5b80');
    await page.locator('#rg-submit').click();
    let q = (await snap(page)).requests[0] ?? {};
    assert.deepEqual([q['target'], q['summary'], q['payload']], [
      'DAP Vault Gate 02',
      'Register Vault gate · 0x5b80…d2f4',
      { kind: 'Vault', addr: '0x5b80…d2f4', name: 'DAP Vault Gate 02' },
    ]);
    await open(page);
    await page.locator('#rg-name').fill('  DAP  Gate A  ');
    await readAddr(page, '0xE62B');
    await page.locator('#rg-submit').click();
    const d = await snap(page);
    q = d.requests[0] ?? {};
    assert.equal(q['target'], 'DAP  Gate A');
    assert.equal((q['payload'] as Record<string, unknown>)['name'], 'DAP  Gate A');
    assert.equal(d.audit[0]?.['target'], 'DAP  Gate A');
  });
});

test('AC27 EX15: HTML 특수문자 이름 · 주소는 글자 그대로 보이고 새 요소가 생기지 않는다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    await open(page);
    await page.locator('#rg-name').fill(`<b>x</b>&"'`);
    await readAddr(page, `<i>y</i>&"'`);
    assert.equal(await val(page, 'rg-name'), `<b>x</b>&"'`);
    assert.equal(await val(page, 'rg-addr'), `<i>y</i>&"'`);
    assert.equal(await page.locator('#modal-root b, #modal-root i').count(), 0);
    await page.locator('#rg-submit').click();
    assert.equal(await page.locator('#modal-root b, #modal-root i, #view b, #view i').count(), 0);
    assert.equal((await snap(page)).requests[0]?.['target'], `<b>x</b>&"'`);
    assert.deepEqual(errors, []);
  });
});

for (const role of ['appr', 'co'] as const) {
  test(`AC31 EX18: 역할 ${role}로 열고 제출한다`, async () => {
    await withApp({ hash: GATES }, async ({ page }) => {
      await setRole(page, role);
      await open(page);
      await readAddr(page, '0xE62B');
      await page.locator('#rg-submit').click();
      const d = await snap(page);
      const names: Record<string, [string, string]> = { appr: ['Sara Kim', 'Approver'], co: ['Dana Park', 'Compliance Officer'] };
      assert.equal(d.requests[0]?.['by'], role);
      assert.deepEqual([d.audit[0]?.['who'], d.audit[0]?.['role']], names[role]);
    });
  });
}

test('AC32: 모달이 열린 채 역할이 바뀌면 닫히고 데이터는 그대로', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    const before = await snap(page);
    await open(page);
    await readAddr(page, '0xE62B');
    await setRole(page, 'appr');
    assert.equal(await modalCount(page), 0);
    assert.deepEqual(await snap(page), before);
    assert.deepEqual(errors, []);
  });
});

test('AC36: 배경을 클릭해도 닫히지 않고 입력값이 그대로다', async () => {
  await withApp({ hash: GATES }, async ({ page }) => {
    await open(page);
    await page.locator('#rg-name').fill('Kept');
    await readAddr(page, '0xE62B');
    await page.mouse.click(5, 5);
    assert.equal(await modalCount(page), 1);
    assert.equal(await val(page, 'rg-name'), 'Kept');
    assert.equal(await val(page, 'rg-addr'), '0xe62b…91d0');
    assert.equal(await submitOff(page), false);
  });
});

test('AC38 AC40: Tab · Shift+Tab은 모달 안에서만 돌고, 비활성 [Submit for approval]에는 가지 않는다', async () => {
  await withApp({ hash: GATES }, async ({ page }) => {
    await open(page);
    const inside = (): Promise<boolean> => page.evaluate(() => !!document.activeElement?.closest('#modal-root .modal'));
    const seen = new Set<string>();
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      assert.ok(await inside());
      seen.add(await activeId(page));
    }
    assert.ok(!seen.has('rg-submit'));
    assert.equal(await page.locator('#rg-submit').getAttribute('disabled'), '');
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Shift+Tab');
      assert.ok(await inside());
    }
    await readAddr(page, '0xE62B');
    const seen2 = new Set<string>();
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      seen2.add(await activeId(page));
    }
    assert.ok(seen2.has('rg-submit'));
  });
});

test('AC39: 이름 · 주소 칸에서 Enter(조합 중 포함)는 읽기도 제출도 하지 않는다', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    const before = await snap(page);
    await open(page);
    await page.locator('#rg-addr').fill('0xE62B');
    await page.locator('#rg-addr').press('Enter');
    assert.equal(await val(page, 'rg-addr'), '0xE62B');
    assert.equal(await submitOff(page), true);
    await page.locator('#rg-read').click();
    for (const id of ['rg-name', 'rg-addr']) {
      await page.locator(`#${id}`).press('Enter');
      await page.evaluate((x) => {
        document.getElementById(x)?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, keyCode: 229, bubbles: true, cancelable: true }));
      }, id);
    }
    assert.equal(await modalCount(page), 1);
    assert.equal(await val(page, 'rg-addr'), '0xe62b…91d0');
    assert.equal(await val(page, 'rg-name'), 'DAP Enter Gate 02');
    assert.equal(await submitOff(page), false);
    assert.deepEqual(await snap(page), before);
    assert.deepEqual(errors, []);
  });
});

test('AC41 EX19: 제출 뒤 새로 고침하면 예시 데이터 초기값, 모달 없음', async () => {
  await withApp({ hash: GATES }, async ({ page }) => {
    await open(page);
    await readAddr(page, '0xE62B');
    await page.locator('#rg-submit').click();
    await open(page);
    await page.reload();
    await page.waitForSelector('#view .gate-card');
    const d = await snap(page);
    assert.equal(d.requests.length, 1);
    assert.equal(d.seq.req, 13);
    assert.equal(await modalCount(page), 0);
  });
});

test('AC42: 모달이 열린 채 화면 주소를 바꾸면 닫히고 데이터는 그대로', async () => {
  await withApp({ hash: GATES }, async ({ page, errors }) => {
    const before = await snap(page);
    await open(page);
    await readAddr(page, '0xE62B');
    await page.evaluate(() => {
      location.hash = '#/dashboard';
    });
    await page.waitForFunction(() => document.querySelector('#modal-root .modal') === null);
    assert.deepEqual(await snap(page), before);
    assert.deepEqual(errors, []);
  });
});

test('B11: 폭 400px에서 모달을 열어도 문서 전체에 가로 스크롤이 없다', async () => {
  await withApp({ hash: GATES, width: 400 }, async ({ page }) => {
    await open(page);
    await page.locator('#rg-kind').selectOption('Vault');
    await readAddr(page, '0xE62B');
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert.ok(over <= 0, String(over));
  });
});
