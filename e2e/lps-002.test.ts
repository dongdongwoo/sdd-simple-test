// LPS-002 Liquidity Providers › Register LP 모달 E2E 테스트. 열기 · 닫기, 기관 변경, 활성 판정과 사유, 제출, 키보드, 상태 유지를 실제 브라우저로 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App, type OpenOptions } from './helpers.ts';

type Mod = typeof import('../web/app.ts');
const M = '/dist/app.js';

/** 번들의 후보 데이터를 바꿔 연다. `patch`는 dist/app.js 글자를 바꾸는 함수다. */
type Patch = (src: string) => string;

async function withApp(opts: OpenOptions & { patch?: Patch }, fn: (app: App) => Promise<void>): Promise<void> {
  const { patch, ...rest } = opts;
  const app = await openApp({ hash: '/lps', ...rest });
  const shim = 'globalThis.__name = globalThis.__name || ((f) => f);';
  await app.page.addInitScript(shim);
  await app.page.evaluate(shim);
  if (patch) {
    await app.page.route('**/dist/app.js', async (route) => {
      const res = await route.fetch();
      const src = await res.text();
      const next = patch(src);
      assert.notEqual(next, src, '번들 바꾸기가 맞지 않는다');
      await route.fulfill({ response: res, body: next });
    });
    await app.page.reload();
    await app.page.waitForSelector('#lps-register');
  }
  try {
    await fn(app);
  } finally {
    await app.close();
  }
}

interface Snap {
  requests: Array<{ id: string; type: string; target: string; summary: string; payload: Record<string, string>; by: string; at: string; status: string }>;
  audit: Array<{ at: string; who: string; role: string; action: string; target: string; reason: string }>;
  seq: { req: number };
  lpList: Array<Record<string, unknown>>;
}
async function snap(page: Page): Promise<Snap> {
  return page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    const d = m.state.data;
    return JSON.parse(JSON.stringify({ requests: d.requests, audit: d.audit, seq: d.seq, lpList: d.lpList })) as Snap;
  }, M);
}
const modalCount = (page: Page): Promise<number> => page.locator('#modal-root .modal').count();
const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');
const val = (page: Page, id: string): Promise<string> => page.locator(`#${id}`).inputValue();
const submitOff = (page: Page): Promise<boolean> => page.locator('#rl-submit').isDisabled();
const whyTexts = (page: Page): Promise<string[]> => page.locator('#modal-root .mf .why').allInnerTexts();

async function open(page: Page): Promise<void> {
  await page.locator('#lps-register').click();
  await page.waitForSelector('#modal-root .modal');
}
async function pick(page: Page, label: string): Promise<void> {
  await page.locator('#rl-inst').selectOption(label);
}
async function setRole(page: Page, role: string): Promise<void> {
  await page.evaluate((r) => {
    const sel = document.getElementById('role') as HTMLSelectElement;
    sel.value = r;
    sel.dispatchEvent(new Event('change', { bubbles: true }));
  }, role);
}

test('AC1 AC2 AC4 AC6 AC14 EX1 UI1~UI7: 모달이 열리고 첫 후보로 채워지며 제출이 활성', async () => {
  await withApp({}, async ({ page, errors }) => {
    await open(page);
    assert.equal(await modalCount(page), 1);
    assert.equal(await page.locator('#modal-title').innerText(), 'Register LP');
    assert.equal(await page.locator('#rl-close').innerText(), '✕');
    for (const id of ['rl-inst', 'rl-kyb', 'rl-wallet', 'rl-show', 'rl-cancel', 'rl-submit', 'rl-close']) {
      assert.equal(await page.locator(`#${id}`).count(), 1, id);
    }
    assert.deepEqual(await page.locator('#rl-inst option').allInnerTexts(), [
      'INV-L004 · Institution D',
      'INV-L005 · Institution E',
      'INV-L006 · Institution F',
    ]);
    assert.equal(await page.locator('#rl-inst option:checked').innerText(), 'INV-L004 · Institution D');
    assert.equal(await val(page, 'rl-kyb'), 'Completed · 2026-11-20');
    assert.equal(await val(page, 'rl-wallet'), '0x9ab1…3f20');
    assert.equal(await val(page, 'rl-show'), 'Institution D');
    assert.equal(await submitOff(page), false);
    assert.deepEqual(await whyTexts(page), []);
    assert.equal(await activeId(page), 'rl-inst');
    assert.deepEqual(errors, []);
  });
});

test('AC5 AC8 AC9 AC12 AC21: 라벨 *, 도움말, 안내 문장, 자동 확인 표 없음', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    const t = await page.locator('#modal-root .modal').innerText();
    assert.ok(t.includes('Institutional investors onboarded in Investors'));
    assert.ok(t.includes("The institution's BitGo wallet from its investor record"));
    assert.ok(t.includes('Display name borrowers see when they take an offer'));
    assert.ok(t.includes('LP Console login accounts for this institution are issued in the existing Admin account management, not here.'));
    assert.equal(await page.locator('label[for="rl-inst"] .req').count(), 1);
    assert.equal(await page.locator('label[for="rl-show"] .req').count(), 1);
    assert.equal(await page.locator('label[for="rl-kyb"] .req').count(), 0);
    assert.equal(await page.locator('label[for="rl-wallet"] .req').count(), 0);
    for (const label of ['INV-L004 · Institution D', 'INV-L005 · Institution E', 'INV-L006 · Institution F']) {
      await pick(page, label);
      const m = await page.locator('#modal-root .modal').innerText();
      assert.ok(!/Auto check|Pass|Fail/.test(m), label);
      assert.equal(await page.locator('#modal-root table, #modal-root .badge').count(), 0, label);
    }
    // 안내 문장은 표시 이름 칸 아래, 버튼 줄 위
    const order = await page.evaluate(() => {
      const show = document.getElementById('rl-show') as HTMLElement;
      const note = document.querySelector('#modal-root .rl-notice') as HTMLElement;
      const foot = document.getElementById('rl-foot') as HTMLElement;
      return [show.getBoundingClientRect().bottom <= note.getBoundingClientRect().top, note.getBoundingClientRect().bottom <= foot.getBoundingClientRect().top];
    });
    assert.deepEqual(order, [true, true]);
  });
});

test('AC6 AC10 EX2 EX3 EX4 AC26 AC43: 기관을 바꾸면 KYB · 지갑 · 표시 이름이 새 기관 값, F는 KYB 사유로 비활성', async () => {
  await withApp({}, async ({ page, errors }) => {
    await open(page);
    await page.locator('#rl-show').fill('Inst D Capital');
    await pick(page, 'INV-L005 · Institution E');
    assert.equal(await val(page, 'rl-kyb'), 'Completed · 2026-11-25');
    assert.equal(await val(page, 'rl-wallet'), '0x2c77…e810');
    assert.equal(await val(page, 'rl-show'), 'Institution E');
    assert.equal(await submitOff(page), false);
    await pick(page, 'INV-L006 · Institution F');
    assert.equal(await page.locator('#rl-inst option:checked').innerText(), 'INV-L006 · Institution F');
    assert.equal(await val(page, 'rl-kyb'), 'In review');
    assert.equal(await val(page, 'rl-wallet'), '—');
    assert.equal(await val(page, 'rl-show'), 'Institution F');
    assert.equal(await submitOff(page), true);
    assert.deepEqual(await whyTexts(page), ['KYB not completed']);
    const before = await snap(page);
    await page.locator('#rl-submit').click({ force: true });
    assert.deepEqual(await snap(page), before);
    assert.equal(await modalCount(page), 1);
    assert.deepEqual(errors, []);
  });
});

test('AC28 EX12: KYB 미완료 기관에서 표시 이름을 비워도 사유는 "KYB not completed" 하나', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    await pick(page, 'INV-L006 · Institution F');
    await page.locator('#rl-show').fill('');
    assert.equal(await submitOff(page), true);
    assert.deepEqual(await whyTexts(page), ['KYB not completed']);
  });
});

test('AC27 AC42: KYB 완료 · 지갑 "—" 후보는 "No lending wallet" 하나(표시 이름을 비워도)', async () => {
  const patch: Patch = (src) => src.replace('"wallet": "0x9ab1\\u20263f20"', '"wallet": "\\u2014"');
  await withApp({ patch }, async ({ page }) => {
    await open(page);
    assert.equal(await val(page, 'rl-wallet'), '—');
    assert.equal(await submitOff(page), true);
    assert.deepEqual(await whyTexts(page), ['No lending wallet']);
    await page.locator('#rl-show').fill('');
    assert.deepEqual(await whyTexts(page), ['No lending wallet']);
    const before = await snap(page);
    await page.locator('#rl-submit').click({ force: true });
    assert.deepEqual(await snap(page), before);
  });
});

test('AC13 AC41 EX5 EX6 AC14: 칸을 벗어나지 않고 비우면 비활성 · "Display name required", 글자를 넣으면 활성', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    await page.locator('#rl-show').focus();
    await page.keyboard.press('Control+A');
    await page.keyboard.press('Backspace');
    assert.equal(await activeId(page), 'rl-show');
    assert.equal(await submitOff(page), true);
    assert.deepEqual(await whyTexts(page), ['Display name required']);
    await page.keyboard.type('   ');
    assert.equal(await submitOff(page), true);
    assert.deepEqual(await whyTexts(page), ['Display name required']);
    await page.keyboard.type('x');
    assert.equal(await activeId(page), 'rl-show');
    assert.equal(await submitOff(page), false);
    assert.deepEqual(await whyTexts(page), []);
  });
});

test('AC7: KYB · Lending wallet 칸은 readonly이고 입력해도 값이 바뀌지 않는다', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    for (const id of ['rl-kyb', 'rl-wallet']) {
      assert.equal(await page.locator(`#${id}`).getAttribute('readonly'), '');
      const v = await val(page, id);
      await page.locator(`#${id}`).focus();
      await page.keyboard.type('zzz');
      assert.equal(await val(page, id), v, id);
    }
  });
});

test('AC11 AC33 EX15: 표시 이름은 편집되고 501자를 넣어도 500자', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    await page.locator('#rl-show').fill('Inst D Capital');
    assert.equal(await val(page, 'rl-show'), 'Inst D Capital');
    assert.equal(await page.locator('#rl-show').getAttribute('maxlength'), '500');
    await page.locator('#rl-show').fill('');
    await page.locator('#rl-show').pressSequentially('a'.repeat(501));
    assert.equal(await val(page, 'rl-show'), 'a'.repeat(500));
  });
});

test('AC15 AC16 AC17 AC18 AC24 AC25 EX7 EX8: 제출하면 요청 · 감사 기록 · 알림, 모달 닫힘, lpList 그대로', async () => {
  await withApp({}, async ({ page, errors }) => {
    await open(page);
    await page.locator('#rl-show').fill('Inst D Capital');
    await page.locator('#rl-submit').click();
    assert.equal(await modalCount(page), 0);
    assert.equal(await page.locator('#toast').innerText(), 'REQ-L-0013 created — waiting in Approvals › Lending');
    const d = await snap(page);
    assert.equal(d.requests.length, 2);
    const r = d.requests[0];
    assert.ok(r);
    assert.equal(r.id, 'REQ-L-0013');
    assert.equal(r.type, 'lp_register');
    assert.equal(r.target, 'INV-L004 · Institution D');
    assert.equal(r.summary, 'Register LP · shown as Inst D Capital');
    assert.deepEqual(r.payload, { inv: 'INV-L004', name: 'Institution D', kyb: 'Completed · 2026-11-20', wallet: '0x9ab1…3f20', show: 'Inst D Capital' });
    assert.equal(r.by, 'ops');
    assert.equal(r.status, 'In Review');
    assert.match(r.at, /^11-17 08:[0-5]\d$/);
    assert.equal(d.seq.req, 14);
    assert.equal(d.audit.length, 1);
    const a = d.audit[0];
    assert.ok(a);
    assert.deepEqual(
      { who: a.who, role: a.role, action: a.action, target: a.target, reason: a.reason },
      { who: 'Ops Lee', role: 'Ops · requester', action: 'Request created · LP registration', target: 'INV-L004 · Institution D', reason: 'Register LP · shown as Inst D Capital' },
    );
    assert.match(a.at, /^11-17 08:[0-5]\d$/);
    assert.equal(d.lpList.length, 3);
    assert.equal(await activeId(page), 'lps-register');
    assert.deepEqual(errors, []);
  });
});

test('AC19: [Submit for approval]을 빠르게 두 번 눌러도 요청은 한 건', async () => {
  await withApp({}, async ({ page, errors }) => {
    await open(page);
    await page.evaluate(() => {
      const b = document.getElementById('rl-submit') as HTMLButtonElement;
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

for (const how of ['cancel', 'close'] as const) {
  test(`AC20 EX9: ${how}로 닫으면 요청 · 감사 기록 · seq.req가 그대로`, async () => {
    await withApp({}, async ({ page, errors }) => {
      const before = await snap(page);
      await open(page);
      await pick(page, 'INV-L005 · Institution E');
      await page.locator('#rl-show').fill('changed');
      await page.locator(how === 'cancel' ? '#rl-cancel' : '#rl-close').click();
      assert.equal(await modalCount(page), 0);
      const d = await snap(page);
      assert.deepEqual(d, before);
      assert.equal(d.requests.length, 1);
      assert.equal(d.audit.length, 0);
      assert.equal(d.seq.req, 13);
      assert.deepEqual(errors, []);
    });
  });
}

test('AC3: 바꾼 뒤 닫고 다시 열면 처음 값으로 채워진다', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    await pick(page, 'INV-L006 · Institution F');
    await page.locator('#rl-show').fill('zzz');
    await page.locator('#rl-cancel').click();
    await open(page);
    assert.equal(await page.locator('#rl-inst option:checked').innerText(), 'INV-L004 · Institution D');
    assert.equal(await val(page, 'rl-show'), 'Institution D');
    assert.equal(await val(page, 'rl-kyb'), 'Completed · 2026-11-20');
    assert.equal(await submitOff(page), false);
  });
});

test('AC22 EX10: 표시 이름의 HTML 특수 문자는 글자 그대로이고 요소가 생기지 않는다', async () => {
  await withApp({}, async ({ page, errors }) => {
    const bolds = await page.locator('b').count();
    await open(page);
    await page.locator('#rl-show').fill('a"><b>D</b>');
    await page.locator('#rl-show').press('Tab');
    assert.equal(await val(page, 'rl-show'), 'a"><b>D</b>');
    assert.equal(await page.locator('#modal-root b').count(), 0);
    await page.locator('#rl-submit').click();
    const d = await snap(page);
    assert.equal(d.requests[0]?.payload['show'], 'a"><b>D</b>');
    assert.equal(await page.locator('b').count(), bolds);
    assert.deepEqual(errors, []);
  });
});

test('AC30: IME 조합 중에는 판정하지 않고 compositionend 뒤 판정한다', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    await page.locator('#rl-show').fill('');
    assert.equal(await submitOff(page), true);
    await page.evaluate(() => {
      const box = document.getElementById('rl-show') as HTMLInputElement;
      box.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
      box.value = '기';
      box.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }));
    });
    assert.equal(await submitOff(page), true);
    await page.evaluate(() => {
      document.getElementById('rl-show')?.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }));
    });
    assert.equal(await submitOff(page), false);
  });
});

test('AC31: 버튼이 다시 그려지기 전에 값을 비우고 누르면 요청을 만들지 않는다', async () => {
  await withApp({}, async ({ page, errors }) => {
    const before = await snap(page);
    await open(page);
    await page.evaluate(() => {
      const box = document.getElementById('rl-show') as HTMLInputElement;
      box.value = '   ';
      (document.getElementById('rl-submit') as HTMLButtonElement).click();
    });
    assert.deepEqual(await snap(page), before);
    assert.equal(await modalCount(page), 1);
    assert.equal(await submitOff(page), true);
    assert.deepEqual(await whyTexts(page), ['Display name required']);
    assert.deepEqual(errors, []);
  });
});

test('AC32: 표시 이름 칸에서 Enter(IME 조합 중 포함)를 눌러도 아무 일도 없다', async () => {
  await withApp({}, async ({ page }) => {
    const before = await snap(page);
    await open(page);
    await page.locator('#rl-show').focus();
    await page.keyboard.press('Enter');
    await page.evaluate(() => {
      const box = document.getElementById('rl-show') as HTMLInputElement;
      box.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true }));
    });
    assert.equal(await modalCount(page), 1);
    assert.equal(await val(page, 'rl-show'), 'Institution D');
    assert.deepEqual(await snap(page), before);
  });
});

test('AC34 EX14: 제로폭 공백만 있는 표시 이름은 활성이고 그 값으로 제출된다', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    await page.locator('#rl-show').fill('\u200b');
    assert.equal(await submitOff(page), false);
    await page.locator('#rl-submit').click();
    const d = await snap(page);
    assert.equal(d.requests[0]?.id, 'REQ-L-0013');
    assert.equal(d.requests[0]?.payload['show'], '\u200b');
  });
});

test('AC35 EX13: 앞뒤 공백은 지우고 가운데 공백은 그대로 저장한다', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    await page.locator('#rl-show').fill('  Inst  D Capital  ');
    await page.locator('#rl-submit').click();
    const d = await snap(page);
    assert.equal(d.requests[0]?.payload['show'], 'Inst  D Capital');
    assert.equal(d.requests[0]?.summary, 'Register LP · shown as Inst  D Capital');
  });
});

for (const [role, who, label] of [
  ['appr', 'Sara Kim', 'Approver'],
  ['co', 'Dana Park', 'Compliance Officer'],
] as const) {
  test(`AC36 EX16: 역할 ${role}도 열고 제출한다`, async () => {
    await withApp({}, async ({ page, errors }) => {
      await setRole(page, role);
      await page.waitForSelector('#lps-register');
      assert.equal(await page.locator('#lps-register').isDisabled(), false);
      await open(page);
      await page.locator('#rl-show').fill('Inst D Capital');
      assert.equal(await submitOff(page), false);
      await page.locator('#rl-submit').click();
      const d = await snap(page);
      assert.equal(d.requests[0]?.id, 'REQ-L-0013');
      assert.equal(d.requests[0]?.by, role);
      assert.equal(d.audit[0]?.who, who);
      assert.equal(d.audit[0]?.role, label);
      assert.equal(d.seq.req, 14);
      assert.deepEqual(errors, []);
    });
  });
}

test('AC29 EX18: 제출 뒤 다시 열어 같은 기관으로 제출해도 막지 않는다', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    await page.locator('#rl-show').fill('Inst D Capital');
    await page.locator('#rl-submit').click();
    await open(page);
    assert.equal(await submitOff(page), false);
    await page.locator('#rl-submit').click();
    const d = await snap(page);
    assert.equal(d.requests.length, 3);
    assert.equal(d.requests[0]?.id, 'REQ-L-0014');
    assert.equal(d.requests[0]?.target, 'INV-L004 · Institution D');
    assert.equal(d.requests[0]?.summary, 'Register LP · shown as Institution D');
    assert.equal(d.requests[1]?.id, 'REQ-L-0013');
    assert.equal(d.requests[1]?.status, 'In Review');
    assert.equal(d.seq.req, 15);
  });
});

test('AC37: 모달이 열린 채 역할을 바꾸면 닫히고 데이터는 그대로', async () => {
  await withApp({}, async ({ page, errors }) => {
    const before = await snap(page);
    await open(page);
    await page.locator('#rl-show').fill('changed');
    await setRole(page, 'appr');
    assert.equal(await modalCount(page), 0);
    assert.deepEqual(await snap(page), before);
    assert.deepEqual(errors, []);
  });
});

test('AC37: 모달이 열린 채 화면 주소를 바꾸면 닫히고 데이터는 그대로', async () => {
  await withApp({}, async ({ page, errors }) => {
    const before = await snap(page);
    await open(page);
    await page.locator('#rl-show').fill('changed');
    await page.evaluate(() => {
      location.hash = '#/dashboard';
    });
    await page.waitForFunction(() => document.querySelector('#modal-root .modal') === null);
    assert.deepEqual(await snap(page), before);
    assert.deepEqual(errors, []);
  });
});

test('AC38 EX17: 제출 뒤 모달을 연 채 새로 고치면 모달 없음, 예시 데이터 초기값', async () => {
  await withApp({}, async ({ page }) => {
    await open(page);
    await page.locator('#rl-show').fill('Inst D Capital');
    await page.locator('#rl-submit').click();
    await open(page);
    await page.reload();
    await page.waitForSelector('#lps-register');
    const d = await snap(page);
    assert.equal(await modalCount(page), 0);
    assert.equal(d.requests.length, 1);
    assert.equal(d.audit.length, 0);
    assert.equal(d.seq.req, 13);
  });
});

test('AC23 EX11: co가 Approvals에서 승인하면 lpList 끝에 행이 더해진다', async () => {
  await withApp({}, async ({ page, errors }) => {
    await open(page);
    await page.locator('#rl-show').fill('Inst D Capital');
    await page.locator('#rl-submit').click();
    const before = (await snap(page)).lpList;
    await setRole(page, 'co');
    await page.evaluate(() => {
      location.hash = '#/review/REQ-L-0013';
    });
    await page.waitForSelector('#view input[type="checkbox"]');
    for (const box of await page.locator('#view input[type="checkbox"]').all()) await box.check();
    await page.getByRole('button', { name: 'Approve', exact: true }).click();
    const d = await snap(page);
    assert.equal(d.lpList.length, 4);
    assert.deepEqual(d.lpList.slice(0, 3), before);
    const last = d.lpList[3] ?? {};
    assert.deepEqual(
      { inv: last['inv'], name: last['name'], show: last['show'], kyb: last['kyb'], st: last['st'], wallet: last['wallet'] },
      { inv: 'INV-L004', name: 'Institution D', show: 'Inst D Capital', kyb: '2026-11-20', st: 'Approved', wallet: '0x9ab1…3f20' },
    );
    assert.deepEqual(errors, []);
  });
});

test('AC39 AC44: 후보가 0개면 "No results", 칸 없음, 제출은 사유 글자 없이 비활성, Cancel로 닫힌다', async () => {
  const patch: Patch = (src) => src.replace('var LP_CAND = [', 'var LP_CAND = [][0] || [];\nvar LP_CAND_UNUSED = [');
  await withApp({ patch }, async ({ page, errors }) => {
    const before = await snap(page);
    await open(page);
    const t = await page.locator('#modal-root .modal').innerText();
    assert.ok(t.includes('No results'));
    for (const id of ['rl-inst', 'rl-kyb', 'rl-wallet', 'rl-show']) assert.equal(await page.locator(`#${id}`).count(), 0, id);
    assert.equal(await page.locator('#rl-submit').isVisible(), true);
    assert.equal(await submitOff(page), true);
    assert.deepEqual(await whyTexts(page), []);
    await page.locator('#rl-cancel').click();
    assert.equal(await modalCount(page), 0);
    assert.deepEqual(await snap(page), before);
    assert.deepEqual(errors, []);
  });
});

test('AC40: 첫 후보의 name이 빈 값이면 표시 이름 칸이 빈 값이고 제출 비활성', async () => {
  const patch: Patch = (src) => src.replace('"name": "Institution D"', '"name": ""');
  await withApp({ patch }, async ({ page }) => {
    await open(page);
    assert.equal(await val(page, 'rl-show'), '');
    assert.equal(await submitOff(page), true);
  });
});

test('B11: 폭 400px에서 모달을 열어도 문서 전체에 가로 스크롤이 없다', async () => {
  await withApp({ width: 400 }, async ({ page, errors }) => {
    await open(page);
    await pick(page, 'INV-L006 · Institution F');
    const over = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    assert.equal(over, false);
    assert.deepEqual(errors, []);
  });
});

test('B13: 키보드로 열고 기관을 바꾸고 제출한다', async () => {
  await withApp({}, async ({ page }) => {
    await page.locator('#lps-register').focus();
    await page.keyboard.press('Enter');
    await page.waitForSelector('#rl-inst');
    assert.equal(await activeId(page), 'rl-inst');
    await page.keyboard.press('ArrowDown');
    assert.equal(await val(page, 'rl-show'), 'Institution E');
    await page.locator('#rl-submit').focus();
    await page.keyboard.press('Enter');
    const d = await snap(page);
    assert.equal(d.requests[0]?.target, 'INV-L005 · Institution E');
    assert.equal(await modalCount(page), 0);
  });
});
