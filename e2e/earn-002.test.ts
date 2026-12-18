// EARN-002 Earn › Vault 토글 E2E 테스트. 목록 스위치와 상세 버튼으로 모달을 열고 반영·요청·거절·잠금·포커스를 실제 브라우저로 본다.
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
const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');
const activeHref = (page: Page): Promise<string | null> => page.evaluate(() => document.activeElement?.getAttribute('href') ?? null);
const toastText = (page: Page): Promise<string | null> => page.evaluate(() => document.getElementById('toast')?.textContent ?? null);
const modalOpen = (page: Page): Promise<boolean> => page.evaluate(() => document.querySelector('#modal-root .modal') !== null);
const modalTitle = (page: Page): Promise<string> => page.locator('#modal-title').innerText();

interface Snap {
  vaults: unknown;
  requests: unknown;
  seq: number;
  audit: unknown;
  events: unknown;
}
const snap = (page: Page): Promise<Snap> =>
  page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    const d = m.state.data;
    return JSON.parse(JSON.stringify({ vaults: d.vaults, requests: d.requests, seq: d.seq.req, audit: d.audit, events: d.vaultEvents })) as Snap;
  }, M);

/** 데이터를 직접 바꾼다(다시 그리지 않음). */
async function mutate(page: Page, code: string): Promise<void> {
  await page.evaluate(
    async ([u, c]) => {
      const m = (await import(u as string)) as Mod;
      new Function('d', c as string)(m.state.data);
    },
    [M, code],
  );
}

async function lockVault(page: Page, id: string, refresh: boolean): Promise<void> {
  await page.evaluate(
    async ([u, target, r]) => {
      const m = (await import(u as string)) as Mod;
      const base = m.state.data.requests[0];
      if (!base) throw new Error('예시 요청 없음');
      m.state.data.requests.unshift({ ...base, id: 'REQ-X', target: target as string, status: 'In Review' });
      if (r) m.refresh();
    },
    [M, id, refresh],
  );
}

const vaultOf = (page: Page, id: string): Promise<{ newDep: boolean; exposed: boolean; status: string }> =>
  page.evaluate(
    async ([u, vid]) => {
      const m = (await import(u as string)) as Mod;
      const v = m.state.data.vaults.find((x) => x.id === vid);
      if (!v) throw new Error('볼트 없음');
      return { newDep: v.newDep, exposed: v.exposed, status: v.status };
    },
    [M, id],
  );

/** 모달의 제목, 배너, 입력 칸 id 목록. */
const modalShape = (page: Page): Promise<{ title: string; banner: string | null; fields: string[] }> =>
  page.evaluate(() => {
    const m = document.querySelector('#modal-root .modal');
    if (!m) throw new Error('모달 없음');
    return {
      title: m.querySelector('#modal-title')?.textContent ?? '',
      banner: m.querySelector('.banner')?.textContent ?? null,
      fields: Array.from(m.querySelectorAll('input, select, textarea'), (e) => e.id),
    };
  });

test('AC1 AC4 AC7 AC8 AC9 EX2: 목록 New deposits 스위치(true)는 끄기 모달만 열고 주소가 그대로다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    const len = await page.evaluate(() => history.length);
    await page.locator('#vdep-VLT-001').click();
    assert.equal(await hash(page), '#/earn');
    assert.equal(await page.evaluate(() => history.length), len);
    assert.deepEqual(await modalShape(page), {
      title: 'Close to new deposits',
      banner: 'New deposits to Hanwha Earn Vault stop now. Withdrawals stay open.',
      fields: ['rcode', 'rmemo'],
    });
    assert.equal(await page.locator('#rcode').inputValue(), 'Protocol incident');
    assert.equal(await page.locator('#rmemo').inputValue(), '');
    assert.equal(await page.locator('#rmemo').getAttribute('maxlength'), '500');
    assert.equal(await page.locator('#rmemo').getAttribute('placeholder'), 'Shown in the audit log');
    assert.deepEqual(errors, []);
  });
});

test('AC7 AC8 EX3: VLT-002 Exposed 스위치는 Exposed OFF 모달', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await page.locator('#vexp-VLT-002').click();
    assert.equal(await modalTitle(page), 'Exposed OFF');
    assert.equal(
      await page.locator('.modal .banner').innerText(),
      'Hanwha Earn Vault II is removed from the customer app now. Existing depositors can still view and withdraw.',
    );
    assert.deepEqual(errors, []);
  });
});

test('AC2 AC19 AC42: 목록 스위치(false)는 켜기 요청 모달을 연다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await mutate(page, "d.vaults[0].exposed = false; d.vaults[0].newDep = false;");
    await page.evaluate(async (u) => ((await import(u)) as Mod).refresh(), M);
    for (const [id, title] of [['#vdep-VLT-001', 'Reopen new deposits'], ['#vexp-VLT-001', 'Exposed ON']] as const) {
      await page.locator(id).click();
      assert.deepEqual(await modalShape(page), { title, banner: null, fields: ['rs'] });
      assert.equal(await page.locator('label[for="rs"]').innerText(), 'Why it is safe to re-enable *');
      assert.equal(await page.locator('#rs').inputValue(), '');
      assert.equal(await page.locator('#rs').getAttribute('maxlength'), '500');
      assert.deepEqual(await page.locator('.modal .mf button').allInnerTexts(), ['Cancel', 'Submit for approval']);
      assert.equal(await hash(page), '#/earn');
      await page.locator('.modal [data-modal="cancel"]').click();
    }
    assert.deepEqual(errors, []);
  });
});

test('AC3: 상세 버튼은 목록의 같은 토글과 같은 모달을 연다(끄기·켜기 모두)', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    const shapes: Record<string, unknown> = {};
    for (const [sw, btn] of [['#vdep-VLT-001', '#vault-newdep'], ['#vexp-VLT-001', '#vault-exposed']] as const) {
      await page.evaluate(() => { location.hash = '#/earn'; });
      await page.locator(sw).click();
      shapes[sw] = await modalShape(page);
      await page.keyboard.press('Escape');
      await page.evaluate(() => { location.hash = '#/vault/VLT-001'; });
      await page.locator(btn).click();
      assert.deepEqual(await modalShape(page), shapes[sw], btn);
      await page.keyboard.press('Escape');
    }
    await mutate(page, "d.vaults[0].exposed = false; d.vaults[0].newDep = false;");
    for (const [sw, btn] of [['#vdep-VLT-001', '#vault-newdep'], ['#vexp-VLT-001', '#vault-exposed']] as const) {
      await page.evaluate(() => { location.hash = '#/earn'; });
      await page.locator(sw).click();
      const s = await modalShape(page);
      await page.keyboard.press('Escape');
      await page.evaluate(() => { location.hash = '#/vault/VLT-001'; });
      await page.locator(btn).click();
      assert.deepEqual(await modalShape(page), s, btn);
      await page.keyboard.press('Escape');
    }
    assert.deepEqual(errors, []);
  });
});

test('AC10 AC21 AC37 AC38: Cancel · ✕ · Esc로 닫으면 아무것도 바뀌지 않고 연 스위치·버튼으로 포커스가 돌아간다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    const before = await snap(page);
    for (const id of ['vdep-VLT-001', 'vexp-VLT-002']) {
      for (const how of ['cancel', 'close', 'esc']) {
        await page.locator(`#${id}`).click();
        if (how === 'esc') await page.keyboard.press('Escape');
        else await page.locator(`.modal [data-modal="${how}"]`).click();
        assert.equal(await modalOpen(page), false);
        assert.equal(await activeId(page), id, `${id} ${how}`);
        assert.equal(await page.locator(`#${id}`).getAttribute('aria-checked'), 'true');
        assert.equal(await page.locator(`#${id}`).innerText(), 'On');
      }
    }
    await mutate(page, 'd.vaults[1].exposed = false;');
    await page.evaluate(async (u) => ((await import(u)) as Mod).refresh(), M);
    const b2 = await snap(page);
    await page.locator('#vexp-VLT-002').click();
    await page.locator('#rs').fill('reason');
    await page.locator('.modal [data-modal="close"]').click();
    assert.deepEqual(await snap(page), b2);
    assert.equal(await activeId(page), 'vexp-VLT-002');
    assert.equal(await page.locator('#vexp-VLT-002').innerText(), 'Off');
    assert.deepEqual((await snap(page)).audit, before.audit);
    await page.evaluate(() => { location.hash = '#/vault/VLT-001'; });
    await page.locator('#vault-newdep').click();
    await page.locator('.modal [data-modal="cancel"]').click();
    assert.equal(await activeId(page), 'vault-newdep');
    assert.deepEqual(errors, []);
  });
});

test('AC11 AC13 AC15 AC16 AC17 AC18 AC37 EX4: 목록에서 New deposits 끄기 반영', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    const row2 = await page.locator('#view tr[data-value="VLT-002"]').innerHTML();
    await page.locator('#vdep-VLT-001').click();
    await page.locator('.modal [data-modal="apply"]').click();
    assert.equal(await modalOpen(page), false);
    assert.equal(await toastText(page), 'New deposits OFF applied');
    assert.deepEqual(await vaultOf(page, 'VLT-001'), { newDep: false, exposed: true, status: 'Closed to New Deposits' });
    const s = await snap(page);
    const audit = s.audit as Array<Record<string, string>>;
    assert.equal(audit.length, 1);
    assert.deepEqual([audit[0]?.['who'], audit[0]?.['role'], audit[0]?.['action'], audit[0]?.['target'], audit[0]?.['reason']], ['Ops Lee', 'Ops · requester', 'New deposits OFF', 'VLT-001', 'Protocol incident']);
    const ev = (s.events as Record<string, string[][]>)['VLT-001'] ?? [];
    assert.equal(ev.length, 5);
    assert.deepEqual(ev[0]?.slice(1), ['Admin', 'New deposits OFF', 'Protocol incident']);
    assert.equal(ev[0]?.[0], audit[0]?.['at']);
    const sw = page.locator('#vdep-VLT-001');
    assert.equal(await sw.getAttribute('aria-checked'), 'false');
    assert.equal(await sw.innerText(), 'Off');
    assert.equal(await page.locator('#view tr[data-value="VLT-001"] td').nth(9).innerText(), 'Closed to New Deposits');
    assert.equal(await page.locator('#view tr[data-value="VLT-002"]').innerHTML(), row2);
    assert.equal(await activeId(page), 'vdep-VLT-001');
    assert.deepEqual(errors, []);
  });
});

test('AC12 AC14 EX5 EX14: Memo 앞뒤 공백을 빼고 Reason code와 잇는다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await page.locator('#vexp-VLT-002').click();
    await page.locator('#rcode').selectOption('Curator issue');
    await page.locator('#rmemo').fill('  Cap breach  ');
    await page.locator('.modal [data-modal="apply"]').click();
    assert.equal(await toastText(page), 'Exposed OFF applied');
    assert.deepEqual(await vaultOf(page, 'VLT-002'), { newDep: true, exposed: false, status: 'Active' });
    const s = await snap(page);
    assert.equal((s.audit as Array<Record<string, string>>)[0]?.['reason'], 'Curator issue · Cap breach');
    const ev = (s.events as Record<string, string[][]>)['VLT-002'] ?? [];
    assert.deepEqual(ev.map((e) => e.slice(1)), [['Admin', 'Exposed OFF', 'Curator issue · Cap breach']]);
    assert.deepEqual(errors, []);
  });
});

test('AC6 AC32 AC37 EX13: 상세에서 끄기 반영 직후 버튼 글자와 머리 표시가 바뀌고 포커스는 그 버튼', async () => {
  await withApp({ hash: '/vault/VLT-001' }, async ({ page, errors }) => {
    await page.locator('#vault-newdep').click();
    await page.locator('.modal [data-modal="apply"]').click();
    assert.equal(await page.locator('#vault-newdep').innerText(), 'Reopen');
    assert.deepEqual(await page.locator('#view .ph-title .badge').allInnerTexts(), ['Closed to New Deposits', 'Exposed']);
    assert.equal(await activeId(page), 'vault-newdep');
    await page.locator('#vault-exposed').click();
    await page.locator('.modal [data-modal="apply"]').click();
    assert.equal(await page.locator('#vault-exposed').innerText(), 'Exposed ON');
    assert.deepEqual(await page.locator('#view .ph-title .badge').allInnerTexts(), ['Closed to New Deposits', 'Hidden']);
    assert.equal(await activeId(page), 'vault-exposed');
    assert.deepEqual(errors, []);
  });
});

test('AC20 EX7: 켜기 사유가 공백뿐이면 Enter a reason, 모달 유지, 아무것도 바뀌지 않음', async () => {
  await withApp({ hash: '/vault/VLT-001' }, async ({ page, errors }) => {
    await page.locator('#vault-newdep').click();
    await page.locator('.modal [data-modal="apply"]').click();
    await page.locator('#vault-newdep').click();
    assert.equal(await modalTitle(page), 'Reopen new deposits');
    const before = await snap(page);
    for (const v of ['', '   ', '\u3000\u00a0', '\n\n']) {
      await page.locator('#rs').fill(v);
      await page.locator('#rs-submit').click();
      assert.equal(await toastText(page), 'Enter a reason');
      assert.equal(await modalOpen(page), true);
      assert.equal(await page.locator('#rs-submit').isEnabled(), true);
    }
    assert.deepEqual(await snap(page), before);
    assert.equal(before.seq, 13);
    assert.deepEqual(errors, []);
  });
});

test('AC22 AC23 AC24 AC27 AC34 AC37 EX8 EX9: 켜기 요청 뒤 볼트가 잠기고 포커스는 Export CSV로', async () => {
  await withApp({ hash: '/vault/VLT-001' }, async ({ page, errors }) => {
    await page.locator('#vault-newdep').click();
    await page.locator('.modal [data-modal="apply"]').click();
    await page.locator('#vault-newdep').click();
    await page.locator('#rs').fill(' Incident resolved ');
    const evBefore = (await snap(page)).events;
    await page.locator('#rs-submit').click();
    assert.equal(await modalOpen(page), false);
    assert.equal(await toastText(page), 'REQ-L-0013 created — waiting in Approvals › Lending');
    const s = await snap(page);
    const reqs = s.requests as Array<Record<string, unknown>>;
    assert.equal(reqs.length, 2);
    const summary = 'Hanwha Earn Vault · New deposits ON · Incident resolved';
    assert.deepEqual(
      [reqs[0]?.['id'], reqs[0]?.['type'], reqs[0]?.['target'], reqs[0]?.['summary'], reqs[0]?.['payload'], reqs[0]?.['by'], reqs[0]?.['status']],
      ['REQ-L-0013', 'toggle_on', 'VLT-001', summary, { kind: 'vdep', id: 'VLT-001' }, 'ops', 'In Review'],
    );
    assert.equal(s.seq, 14);
    const audit = s.audit as Array<Record<string, string>>;
    assert.deepEqual([audit[0]?.['action'], audit[0]?.['target'], audit[0]?.['reason']], ['Request created · Re-enable', 'VLT-001', summary]);
    assert.deepEqual(s.events, evBefore);
    assert.deepEqual(await vaultOf(page, 'VLT-001'), { newDep: false, exposed: true, status: 'Closed to New Deposits' });
    // 잠김: 두 버튼 disabled, 옆에 Pending, 포커스는 Export CSV
    for (const id of ['#vault-newdep', '#vault-exposed']) assert.equal(await page.locator(id).isDisabled(), true);
    assert.equal(await activeId(page), 'vault-csv');
    const acts = await page.locator('#view .acts').innerText();
    assert.doesNotMatch(acts, /REQ-L-0013/);
    // EX9: 상세 두 버튼, 목록 두 스위치를 눌러도 모달이 열리지 않는다
    const locked = await snap(page);
    for (const id of ['#vault-newdep', '#vault-exposed']) {
      await page.locator(id).click({ force: true });
      assert.equal(await modalOpen(page), false);
    }
    await page.evaluate(() => { location.hash = '#/earn'; });
    for (const id of ['#vdep-VLT-001', '#vexp-VLT-001']) {
      assert.equal(await page.locator(id).isDisabled(), true);
      await page.locator(id).click({ force: true });
      assert.equal(await modalOpen(page), false);
      assert.equal((await page.locator(id).locator('xpath=..').innerText()).replace(/\s+/g, ' '), `${id === '#vdep-VLT-001' ? 'Off' : 'On'} Pending`);
    }
    assert.equal(await page.locator('#vdep-VLT-001').getAttribute('aria-checked'), 'false');
    assert.deepEqual(await snap(page), locked);
    // AC28 EX10: 다른 볼트는 그대로 동작
    await page.locator('#vexp-VLT-002').click();
    assert.equal(await modalTitle(page), 'Exposed OFF');
    assert.deepEqual(errors, []);
  });
});

test('AC37 AC38: 목록에서 켜기 요청을 내면 스위치가 disabled라 같은 행의 볼트 id 링크로 포커스가 간다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await page.locator('#vexp-VLT-002').click();
    await page.locator('.modal [data-modal="apply"]').click();
    await page.locator('#vexp-VLT-002').click();
    await page.locator('#rs').fill('Curator fixed');
    await page.locator('#rs-submit').click();
    assert.equal(await toastText(page), 'REQ-L-0013 created — waiting in Approvals › Lending');
    const reqs = (await snap(page)).requests as Array<Record<string, unknown>>;
    assert.equal(reqs[0]?.['summary'], 'Hanwha Earn Vault II · Exposed ON · Curator fixed');
    assert.deepEqual(reqs[0]?.['payload'], { kind: 'vexp', id: 'VLT-002' });
    assert.equal(await page.locator('#vexp-VLT-002').getAttribute('aria-checked'), 'false');
    assert.equal(await page.locator('#vexp-VLT-002').innerText(), 'Off');
    assert.equal(await activeHref(page), '#/vault/VLT-002');
    assert.deepEqual(errors, []);
  });
});

test('AC29 AC37 EX16: 모달이 열린 뒤 토글 값이 바뀌면 거절하고 아무것도 바뀌지 않는다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await page.locator('#vdep-VLT-001').click();
    await mutate(page, 'd.vaults[0].newDep = false;');
    const before = await snap(page);
    await page.locator('.modal [data-modal="apply"]').click();
    assert.equal(await modalOpen(page), false);
    assert.equal(await toastText(page), 'Changed by another action. Try again.');
    assert.deepEqual(await snap(page), before);
    assert.equal((before.audit as unknown[]).length, 0);
    assert.equal(((before.events as Record<string, unknown[]>)['VLT-001'] ?? []).length, 4);
    // 다시 그린 스위치는 데이터 값(Off)이고 포커스는 그 스위치
    assert.equal(await page.locator('#vdep-VLT-001').innerText(), 'Off');
    assert.equal(await activeId(page), 'vdep-VLT-001');
    assert.deepEqual(errors, []);
  });
});

test('AC29 AC37: 모달이 열린 뒤 잠기면 거절하고 포커스는 같은 행 링크(목록) / Export CSV(상세)', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await page.locator('#vexp-VLT-001').click();
    await lockVault(page, 'VLT-001', false);
    const before = await snap(page);
    await page.locator('.modal [data-modal="apply"]').click();
    assert.equal(await toastText(page), 'Changed by another action. Try again.');
    assert.deepEqual(await snap(page), before);
    assert.equal(await activeHref(page), '#/vault/VLT-001');
    await page.evaluate(() => { location.hash = '#/vault/VLT-002'; });
    await mutate(page, 'd.vaults[1].exposed = false;');
    await page.evaluate(async (u) => ((await import(u)) as Mod).refresh(), M);
    await page.locator('#vault-exposed').click();
    await page.locator('#rs').fill('ok');
    await lockVault(page, 'VLT-002', false);
    const b2 = await snap(page);
    await page.locator('#rs-submit').click();
    assert.equal(await modalOpen(page), false);
    assert.equal(await toastText(page), 'Changed by another action. Try again.');
    assert.deepEqual(await snap(page), b2);
    assert.equal(await activeId(page), 'vault-csv');
    assert.deepEqual(errors, []);
  });
});

test('AC29(c): 모달이 열린 뒤 볼트가 없어지면 거절', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await page.locator('#vexp-VLT-002').click();
    await mutate(page, 'd.vaults.splice(1, 1);');
    const before = await snap(page);
    await page.locator('.modal [data-modal="apply"]').click();
    assert.equal(await toastText(page), 'Changed by another action. Try again.');
    assert.deepEqual(await snap(page), before);
    assert.deepEqual(errors, []);
  });
});

test('AC40: 켜기 입력이 비었고 동시 변경이 있으면 거절 토스트만 보이고 모달이 닫힌다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await mutate(page, 'd.vaults[0].exposed = false;');
    await page.evaluate(async (u) => ((await import(u)) as Mod).refresh(), M);
    await page.locator('#vexp-VLT-001').click();
    await mutate(page, 'd.vaults[0].exposed = true;');
    await page.locator('#rs-submit').click();
    assert.equal(await toastText(page), 'Changed by another action. Try again.');
    assert.equal(await modalOpen(page), false);
    assert.deepEqual(errors, []);
  });
});

test('AC31 AC35: name과 입력의 <, &, " 는 모달과 토스트에 글자 그대로 보이고, 실행 시점 name이 기록된다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await mutate(page, 'd.vaults[0].name = \'A<b>&"c"\'; d.vaults[0].exposed = false;');
    await page.evaluate(async (u) => ((await import(u)) as Mod).refresh(), M);
    await page.locator('#vdep-VLT-001').click();
    assert.equal(await page.locator('.modal .banner').innerText(), 'New deposits to A<b>&"c" stop now. Withdrawals stay open.');
    assert.equal(await page.locator('.modal b').count(), 0);
    await page.keyboard.press('Escape');
    await page.locator('#vexp-VLT-001').click();
    await mutate(page, 'd.vaults[0].name = \'N<i>&"\';');
    await page.locator('#rs').fill('<script>x</script> & "q"');
    await page.locator('#rs-submit').click();
    const reqs = (await snap(page)).requests as Array<Record<string, unknown>>;
    const summary = 'N<i>&" · Exposed ON · <script>x</script> & "q"';
    assert.equal(reqs[0]?.['summary'], summary);
    assert.equal(((await snap(page)).audit as Array<Record<string, string>>)[0]?.['reason'], summary);
    assert.equal(await toastText(page), 'REQ-L-0013 created — waiting in Approvals › Lending');
    assert.deepEqual(errors, []);
  });
});

test('AC33: Deactivated 볼트도 토글을 눌러 New deposits 끄기를 반영할 수 있다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await mutate(page, "d.vaults[0].status = 'Deactivated';");
    await page.evaluate(async (u) => ((await import(u)) as Mod).refresh(), M);
    await page.locator('#vdep-VLT-001').click();
    assert.equal(await modalTitle(page), 'Close to new deposits');
    await page.locator('.modal [data-modal="apply"]').click();
    assert.deepEqual(await vaultOf(page, 'VLT-001'), { newDep: false, exposed: true, status: 'Closed to New Deposits' });
    assert.deepEqual(errors, []);
  });
});

test('AC36: appr, co 역할도 반영·요청할 수 있다', async () => {
  for (const role of ['appr', 'co']) {
    await withApp({ hash: '/earn' }, async ({ page, errors }) => {
      await page.locator('#role').selectOption(role);
      await page.locator('#vexp-VLT-001').click();
      await page.locator('.modal [data-modal="apply"]').click();
      await mutate(page, 'd.vaults[1].newDep = false;');
      await page.evaluate(async (u) => ((await import(u)) as Mod).refresh(), M);
      await page.locator('#vdep-VLT-002').click();
      await page.locator('#rs').fill('ok');
      await page.locator('#rs-submit').click();
      const s = await snap(page);
      assert.equal((s.audit as unknown[]).length, 2);
      assert.equal((s.requests as Array<Record<string, unknown>>)[0]?.['by'], role);
      assert.deepEqual(errors, []);
    });
  }
});

/** 그 위치를 마우스로 두 번 연달아 누른다(첫 누름에 요소가 사라져도 같은 자리를 누른다). */
async function dbl(page: Page, sel: string): Promise<void> {
  const box = await page.locator(sel).boundingBox();
  if (!box) throw new Error(`${sel} 위치 없음`);
  await page.mouse.dblclick(box.x + box.width / 2, box.y + box.height / 2);
}

test('AC39: Apply now · Submit for approval를 두 번 연달아 눌러도 한 번만 반영된다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await page.locator('#vdep-VLT-001').click();
    await dbl(page, '.modal [data-modal="apply"]');
    // 두 번째 누름은 모달이 닫힌 뒤 그 자리의 화면(행 등)에 닿을 수 있다. 목록으로 돌아와 이어 본다.
    await page.evaluate(() => { location.hash = '#/earn'; });
    let s = await snap(page);
    assert.equal((s.audit as unknown[]).length, 1);
    assert.equal(((s.events as Record<string, unknown[]>)['VLT-001'] ?? []).length, 5);
    await page.locator('#vdep-VLT-001').click();
    await page.locator('#rs').fill('ok');
    await dbl(page, '#rs-submit');
    s = await snap(page);
    assert.equal((s.requests as unknown[]).length, 2);
    assert.equal(s.seq, 14);
    assert.equal((s.audit as unknown[]).length, 2);
    // 두 번째 누름은 모달이 닫혀 버튼이 없으므로 확인하는 모달이 없다
    assert.equal(await modalOpen(page), false);
    assert.deepEqual(errors, []);
  });
});

test('AC39: 첫 누름에서 버튼이 비활성이 되고 모달이 닫힌다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    const press = (sel: string): Promise<{ disabled: boolean; open: boolean }> =>
      page.evaluate((q) => {
        const b = document.querySelector<HTMLButtonElement>(q);
        if (!b) throw new Error('버튼 없음');
        b.click();
        return { disabled: b.disabled, open: document.querySelector('#modal-root .modal') !== null };
      }, sel);
    await page.locator('#vexp-VLT-001').click();
    assert.deepEqual(await press('.modal [data-modal="apply"]'), { disabled: true, open: false });
    await page.locator('#vexp-VLT-001').click();
    await page.locator('#rs').fill('ok');
    assert.deepEqual(await press('#rs-submit'), { disabled: true, open: false });
    assert.deepEqual(errors, []);
  });
});

test('AC41: 필터와 검색어가 걸린 채 반영하면 맞지 않는 행이 빠지고 필터 값은 그대로', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await page.locator('#eq').fill('Hanwha');
    await page.locator('#est-active').check();
    await page.locator('#eex').selectOption('On');
    await page.locator('#vdep-VLT-001').click();
    await page.locator('.modal [data-modal="apply"]').click();
    assert.equal(await page.locator('#view .results h2').innerText(), 'Vaults · 1');
    assert.equal(await page.locator('#view tr[data-value="VLT-001"]').count(), 0);
    await page.locator('#vexp-VLT-002').click();
    await page.locator('.modal [data-modal="apply"]').click();
    assert.equal(await page.locator('#view .results h2').innerText(), 'Vaults · 0');
    assert.equal(await page.locator('#eq').inputValue(), 'Hanwha');
    assert.equal(await page.locator('#est-active').isChecked(), true);
    assert.equal(await page.locator('#eex').inputValue(), 'On');
    assert.deepEqual(errors, []);
  });
});

test('AC43 AC45 EX17 EX18: 켜기 사유의 줄바꿈은 하나마다 공백 하나', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await mutate(page, 'd.vaults[0].newDep = false; d.vaults[1].newDep = false;');
    await page.evaluate(async (u) => ((await import(u)) as Mod).refresh(), M);
    await page.locator('#vdep-VLT-001').click();
    await page.locator('#rs').fill('Incident\nresolved');
    await page.locator('#rs-submit').click();
    let s = await snap(page);
    assert.equal((s.requests as Array<Record<string, unknown>>)[0]?.['summary'], 'Hanwha Earn Vault · New deposits ON · Incident resolved');
    await page.locator('#vdep-VLT-002').click();
    await page.locator('#rs').evaluate((e) => { (e as HTMLTextAreaElement).value = 'a\n\nb\r\nc\rd'; });
    await page.locator('#rs-submit').click();
    s = await snap(page);
    const summary = 'Hanwha Earn Vault II · New deposits ON · a  b c d';
    assert.equal((s.requests as Array<Record<string, unknown>>)[0]?.['summary'], summary);
    assert.equal((s.audit as Array<Record<string, string>>)[0]?.['reason'], summary);
    assert.deepEqual(errors, []);
  });
});

test('AC42: 두 입력 칸은 500자를 넘게 입력할 수 없다', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    await page.locator('#vdep-VLT-001').click();
    await page.locator('#rmemo').focus();
    await page.keyboard.insertText('x'.repeat(510));
    assert.equal((await page.locator('#rmemo').inputValue()).length, 500);
    await page.keyboard.press('Escape');
    await mutate(page, 'd.vaults[0].exposed = false;');
    await page.evaluate(async (u) => ((await import(u)) as Mod).refresh(), M);
    await page.locator('#vexp-VLT-001').click();
    await page.locator('#rs').focus();
    await page.keyboard.insertText('y'.repeat(510));
    assert.equal((await page.locator('#rs').inputValue()).length, 500);
    assert.deepEqual(errors, []);
  });
});

test('AC44: 모달이 열린 채 주소를 바꾸면 닫히고 바뀌지 않는다. 새로 고침하면 초기값', async () => {
  await withApp({ hash: '/earn' }, async ({ page, errors }) => {
    const initial = await snap(page);
    await page.locator('#vdep-VLT-001').click();
    await page.evaluate(() => { location.hash = '#/vault/VLT-001'; });
    await page.waitForFunction(() => document.querySelector('#modal-root .modal') === null);
    assert.deepEqual(await snap(page), initial);
    await page.locator('#vault-exposed').click();
    await page.evaluate(() => { location.hash = '#/earn'; });
    await page.waitForFunction(() => document.querySelector('#modal-root .modal') === null);
    assert.deepEqual(await snap(page), initial);
    await page.locator('#vdep-VLT-001').click();
    await page.locator('.modal [data-modal="apply"]').click();
    assert.notDeepEqual(await snap(page), initial);
    await page.reload();
    await page.waitForSelector('#view');
    await page.evaluate('globalThis.__name = globalThis.__name || ((f) => f);');
    assert.deepEqual(await snap(page), initial);
    assert.equal(await modalOpen(page), false);
    assert.deepEqual(errors, []);
  });
});

test('AC46: 다른 화면(Position Detail 재발송)의 사유 모달 rmemo에는 maxlength가 없다', async () => {
  await withApp({ hash: '/position/POS-0066' }, async ({ page, errors }) => {
    await page.locator('#pos-resend').click();
    assert.equal(await page.locator('#rmemo').getAttribute('maxlength'), null);
    assert.deepEqual(errors, []);
  });
});

test('B11 B13: 폭 400px에서 문서 가로 스크롤 없이 키보드만으로 스위치를 열고 반영한다', async () => {
  await withApp({ hash: '/earn', width: 400 }, async ({ page, errors }) => {
    await page.locator('a[href="#/vault/VLT-001"]').focus();
    await page.keyboard.press('Tab');
    assert.equal(await activeId(page), 'vdep-VLT-001');
    await page.keyboard.press('Enter');
    assert.equal(await modalTitle(page), 'Close to new deposits');
    assert.equal(await activeId(page), 'rcode');
    const x = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert.ok(x <= 0, String(x));
    await page.locator('.modal [data-modal="apply"]').focus();
    await page.keyboard.press('Enter');
    assert.equal(await toastText(page), 'New deposits OFF applied');
    assert.equal(await activeId(page), 'vdep-VLT-001');
    assert.deepEqual(errors, []);
  });
});
