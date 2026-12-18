// LPS-001 Liquidity Providers › LP List E2E 테스트. 버튼, Revoke 모달, 요청 생성, 포커스, 키보드, 폭을 실제 브라우저로 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page } from 'playwright-core';
import { openApp, type App, type OpenOptions } from './helpers.ts';

type Mod = typeof import('../web/app.ts');
const M = '/dist/app.js';

async function withApp(opts: OpenOptions, fn: (app: App) => Promise<void>): Promise<void> {
  const app = await openApp({ hash: '/lps', ...opts });
  const shim = 'globalThis.__name = globalThis.__name || ((f) => f);';
  await app.page.addInitScript(shim);
  await app.page.evaluate(shim);
  try {
    await fn(app);
  } finally {
    await app.close();
  }
}

interface Snap {
  requests: Array<{ id: string; type: string; target: string; summary: string; payload: Record<string, unknown>; by: string; status: string }>;
  audit: Array<{ action: string; target: string; reason: string }>;
  seq: { req: number };
}
async function snap(page: Page): Promise<Snap> {
  return page.evaluate(async (u) => {
    const m = (await import(u)) as Mod;
    return JSON.parse(JSON.stringify(m.state.data)) as Snap;
  }, M);
}
/** 화면 상태를 바꾼다. `code`는 `d`(state.data)를 받는 함수 본문이다. 다시 그리지 않는다. */
async function mutate(page: Page, code: string): Promise<void> {
  await page.evaluate(
    async ([u, c]) => {
      const m = (await import(u)) as Mod;
      new Function('d', c)(m.state.data);
    },
    [M, code] as const,
  );
}
const revokeBtn = (page: Page, inv: string) => page.locator(`#view button[data-action="lps-revoke"][data-value="${inv}"]`);
const modalCount = (page: Page): Promise<number> => page.locator('#modal-root .modal').count();
const toastText = (page: Page): Promise<string> => page.locator('#toast').innerText();
const activeId = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.id ?? '');
const activeIsBody = (page: Page): Promise<boolean> => page.evaluate(() => document.activeElement === document.body);
const activeIsRevoke = (page: Page, inv: string): Promise<boolean> =>
  page.evaluate((v) => {
    const a = document.activeElement;
    return a instanceof HTMLElement && a.dataset['action'] === 'lps-revoke' && a.dataset['value'] === v;
  }, inv);
const statusOf = (page: Page, inv: string): Promise<string> => page.locator('#view tbody tr', { hasText: `${inv} · ` }).locator('td').nth(7).innerText();

test('AC1 AC27 EX23: 머리 버튼, [Export CSV]는 토스트만', async () => {
  await withApp({}, async ({ page, errors }) => {
    assert.equal(await page.locator('#view h1').innerText(), 'Liquidity Providers');
    await page.locator('#lps-csv').click();
    assert.equal(await toastText(page), 'CSV exported');
    const d = await snap(page);
    assert.equal(d.requests.length, 1);
    assert.equal(d.seq.req, 13);
    assert.equal(d.audit.length, 0);
    assert.equal(await modalCount(page), 0);
    assert.deepEqual(errors, []);
  });
});

// LPS-002 구현 뒤: [+ Register LP]는 LPS-002의 Register LP 모달을 연다(e2e/lps-002.test.ts). 주소는 바뀌지 않고 토스트도 없다.
test('AC28: [+ Register LP]는 누를 수 있고 주소 · 토스트는 바뀌지 않는다(모달은 LPS-002)', async () => {
  await withApp({}, async ({ page, errors }) => {
    const before = await page.evaluate(() => location.hash);
    assert.equal(await page.locator('#lps-register').isDisabled(), false);
    await page.locator('#lps-register').click();
    await page.waitForTimeout(100);
    assert.equal(await page.evaluate(() => location.hash), before);
    assert.equal(await modalCount(page), 1);
    assert.equal(await page.locator('#toast').count(), 0);
    assert.deepEqual(errors, []);
  });
});

test('AC16 AC17 AC18 AC39 EX7: [Revoke] → 모달 제목 · 배너 · 사유 칸 포커스', async () => {
  await withApp({}, async ({ page, errors }) => {
    await revokeBtn(page, 'INV-L001').click();
    assert.equal(await page.locator('#modal-title').innerText(), 'Revoke LP · Institution A');
    assert.equal(await page.locator('#modal-root .mh [data-modal="close"]').innerText(), '✕');
    const banner = await page.locator('#modal-root .banner.warn').innerText();
    assert.ok(banner.includes('1 open offer(s) stay until expiry or cancel'));
    assert.ok(banner.includes('Lending (2,000,000 USDC) and claims are unaffected.'));
    assert.equal(await activeId(page), 'lr2');
    assert.equal(await page.locator('#lr2').getAttribute('maxlength'), '500');
    assert.deepEqual(errors, []);
  });
});

test('AC19 AC41 AC43 EX9 EX25: 공백만이면 "Enter a reason", 모달 유지, 포커스 lr2, 고쳐 다시 누르면 요청', async () => {
  await withApp({}, async ({ page, errors }) => {
    await revokeBtn(page, 'INV-L001').click();
    await page.locator('#lr2').fill('   ');
    await page.locator('#lr2-submit').click();
    assert.equal(await toastText(page), 'Enter a reason');
    assert.equal(await modalCount(page), 1);
    assert.equal(await activeId(page), 'lr2');
    assert.equal(await page.locator('#lr2-submit').isDisabled(), false);
    let d = await snap(page);
    assert.equal(d.requests.length, 1);
    assert.equal(d.seq.req, 13);
    assert.equal(d.audit.length, 0);
    await page.locator('#lr2').fill('Regulatory review');
    await page.locator('#lr2-submit').click();
    d = await snap(page);
    assert.equal(d.requests[0]?.id, 'REQ-L-0013');
    assert.equal(d.requests.length, 2);
    assert.equal(d.seq.req, 14);
    assert.equal(await modalCount(page), 0);
    assert.deepEqual(errors, []);
  });
});

test('AC20 AC21 AC22 AC23 AC42 EX10 EX11 EX26: 제출하면 요청 · 토스트 · 감사 기록, 다시 그린 행은 Revoke pending, 포커스 body', async () => {
  await withApp({}, async ({ page, errors }) => {
    await revokeBtn(page, 'INV-L001').click();
    await page.locator('#lr2').fill('Regulatory review');
    await page.locator('#lr2-submit').click();
    assert.equal(await modalCount(page), 0);
    assert.equal(await toastText(page), 'REQ-L-0013 created — waiting in Approvals › Lending');
    const d = await snap(page);
    const q = d.requests[0];
    assert.deepEqual(q && [q.id, q.type, q.target, q.summary, q.payload, q.by, q.status], [
      'REQ-L-0013',
      'lp_revoke',
      'INV-L001 · Institution A',
      'Revoke LP · Regulatory review',
      { inv: 'INV-L001' },
      'ops',
      'In Review',
    ]);
    assert.equal(d.audit[0]?.action, 'Request created · LP revoke');
    assert.equal(await statusOf(page, 'INV-L001'), 'Revoke pending');
    assert.equal(await revokeBtn(page, 'INV-L001').count(), 0);
    assert.deepEqual(await page.locator('#view .stat .v').allInnerTexts(), ['2', '2', 'USDC 4.00M']);
    assert.equal(await activeIsBody(page), true);
    assert.deepEqual(errors, []);
  });
});

test('AC24 AC39: [Cancel], ✕, Esc로 닫으면 아무것도 생기지 않고 포커스는 연 [Revoke]', async () => {
  for (const how of ['cancel', 'close', 'esc'] as const) {
    await withApp({}, async ({ page, errors }) => {
      await revokeBtn(page, 'INV-L003').click();
      await page.locator('#lr2').fill('Regulatory review');
      if (how === 'esc') await page.keyboard.press('Escape');
      else await page.locator(`#modal-root [data-modal="${how}"]`).click();
      assert.equal(await modalCount(page), 0, how);
      const d = await snap(page);
      assert.equal(d.requests.length, 1, how);
      assert.equal(d.audit.length, 0, how);
      assert.equal(await page.locator('#toast').count(), 0, how);
      assert.equal(await activeIsRevoke(page, 'INV-L003'), true, how);
      assert.deepEqual(errors, []);
    });
  }
});

test('AC39: Tab은 모달 밖으로 나가지 않고, 바깥 클릭으로 닫히지 않으며, 사유 칸 Enter는 줄바꿈', async () => {
  await withApp({}, async ({ page, errors }) => {
    await revokeBtn(page, 'INV-L001').click();
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(() => !!document.activeElement?.closest('#modal-root .modal')), true);
    }
    await page.mouse.click(5, 5);
    assert.equal(await modalCount(page), 1);
    await page.locator('#lr2').focus();
    await page.keyboard.type('Line1');
    await page.keyboard.press('Enter');
    await page.keyboard.type('Line2');
    assert.equal(await modalCount(page), 1);
    assert.equal(await page.locator('#lr2').inputValue(), 'Line1\nLine2');
    assert.equal((await snap(page)).requests.length, 1);
    await page.locator('#lr2-submit').click();
    assert.equal((await snap(page)).requests[0]?.summary, 'Revoke LP · Line1 Line2');
    assert.deepEqual(errors, []);
  });
});

test('AC32 EX18: 600자를 붙여 넣어도 500자, summary 512자', async () => {
  await withApp({}, async ({ page }) => {
    await revokeBtn(page, 'INV-L001').click();
    await page.locator('#lr2').focus();
    await page.keyboard.insertText('a'.repeat(600));
    assert.equal((await page.locator('#lr2').inputValue()).length, 500);
    await page.locator('#lr2-submit').click();
    assert.equal((await snap(page)).requests[0]?.summary.length, 512);
  });
});

test('AC33 AC42 EX19: 모달을 연 뒤 Revoked가 되면 stale 토스트, 빈 사유여도 같다, 포커스 body', async () => {
  for (const reason of ['Regulatory review', '']) {
    await withApp({}, async ({ page, errors }) => {
      await revokeBtn(page, 'INV-L001').click();
      await mutate(page, "d.lpList[0].st = 'Revoked';");
      await page.locator('#lr2').fill(reason);
      await page.locator('#lr2-submit').click();
      assert.equal(await modalCount(page), 0);
      assert.equal(await toastText(page), 'Changed by another action. Try again.');
      const d = await snap(page);
      assert.equal(d.requests.length, 1);
      assert.equal(d.seq.req, 13);
      assert.equal(d.audit.length, 0);
      assert.equal(await statusOf(page, 'INV-L001'), 'Revoked');
      assert.equal((await page.locator('#view .stat .v').allInnerTexts())[0], '1');
      assert.equal(await activeIsBody(page), true);
      assert.deepEqual(errors, []);
    });
  }
});

test('AC33 AC42: 모달을 연 뒤 LP가 lpList에서 사라지면 stale 토스트, 포커스 body', async () => {
  await withApp({}, async ({ page }) => {
    await revokeBtn(page, 'INV-L003').click();
    await mutate(page, "d.lpList = d.lpList.filter((x) => x.inv !== 'INV-L003');");
    await page.locator('#lr2').fill('x');
    await page.locator('#lr2-submit').click();
    assert.equal(await toastText(page), 'Changed by another action. Try again.');
    assert.equal((await snap(page)).seq.req, 13);
    assert.equal(await activeIsBody(page), true);
  });
});

test('AC34 EX20: 모달을 연 뒤 같은 LP의 검토 중 해제 요청이 생겨도 새 요청을 만든다', async () => {
  await withApp({}, async ({ page }) => {
    await revokeBtn(page, 'INV-L001').click();
    await mutate(page, "d.requests.unshift({ id: 'REQ-L-0013', type: 'lp_revoke', target: '', summary: '', payload: { inv: 'INV-L001' }, by: 'co', at: '', status: 'In Review' }); d.seq.req = 14;");
    await page.locator('#lr2').fill('Regulatory review');
    await page.locator('#lr2-submit').click();
    const d = await snap(page);
    assert.equal(d.requests[0]?.id, 'REQ-L-0014');
    assert.equal(d.requests.length, 3);
    assert.equal(d.seq.req, 15);
    assert.equal(await statusOf(page, 'INV-L001'), 'Revoke pending');
  });
});

test('AC35 EX22: 빠르게 두 번 눌러도 요청 1건', async () => {
  await withApp({}, async ({ page }) => {
    await revokeBtn(page, 'INV-L001').click();
    await page.locator('#lr2').fill('Regulatory review');
    await page.evaluate(() => {
      const b = document.getElementById('lr2-submit');
      b?.click();
      b?.click();
    });
    const d = await snap(page);
    assert.equal(d.requests.length, 2);
    assert.equal(d.seq.req, 14);
    assert.equal(d.audit.length, 1);
    assert.equal(await modalCount(page), 0);
  });
});

test('AC36 EX21: appr 역할로 INV-L003 요청', async () => {
  await withApp({}, async ({ page }) => {
    await page.locator('#role').selectOption('appr');
    await revokeBtn(page, 'INV-L003').click();
    await page.locator('#lr2').fill('Regulatory review');
    await page.locator('#lr2-submit').click();
    const q = (await snap(page)).requests[0];
    assert.deepEqual(q && [q.id, q.target, q.payload, q.by], ['REQ-L-0013', 'INV-L003 · Institution C', { inv: 'INV-L003' }, 'appr']);
  });
});

test('AC37 AC44 EX27: 모달이 열린 채 역할을 바꾸면 닫히고 요청이 없으며 포커스는 [Revoke]가 아니다', async () => {
  await withApp({}, async ({ page }) => {
    await revokeBtn(page, 'INV-L001').click();
    await page.evaluate(() => {
      const s = document.getElementById('role');
      if (s instanceof HTMLSelectElement) {
        s.value = 'appr';
        s.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    assert.equal(await modalCount(page), 0);
    assert.equal((await snap(page)).requests.length, 1);
    assert.equal(await activeIsRevoke(page, 'INV-L001'), false);
  });
});

test('AC38 EX24: 주소를 바꾸면 모달이 닫히고, 새로 고침하면 초기 데이터, 다른 화면을 다녀오면 그대로', async () => {
  await withApp({}, async ({ page }) => {
    await revokeBtn(page, 'INV-L001').click();
    await page.evaluate(() => {
      location.hash = '#/dashboard';
    });
    await page.waitForTimeout(80);
    assert.equal(await modalCount(page), 0);
    assert.equal((await snap(page)).requests.length, 1);
    await page.evaluate(() => {
      location.hash = '#/lps';
    });
    await page.waitForTimeout(80);
    await revokeBtn(page, 'INV-L001').click();
    await page.locator('#lr2').fill('Regulatory review');
    await page.locator('#lr2-submit').click();
    await page.locator('#nav a[data-key="dashboard"]').click();
    await page.locator('#nav a[data-key="lps"]').click();
    assert.equal(await statusOf(page, 'INV-L001'), 'Revoke pending');
    await page.reload();
    await page.waitForSelector('#view tbody tr');
    const d = await snap(page);
    assert.equal(d.requests.length, 1);
    assert.equal(d.seq.req, 13);
    assert.equal(await statusOf(page, 'INV-L001'), 'Approved');
    assert.equal(await revokeBtn(page, 'INV-L001').count(), 1);
  });
});

test('AC29: 사유와 이름의 HTML 특수 문자는 모달 제목 · 토스트에서 글자 그대로', async () => {
  await withApp({}, async ({ page }) => {
    await mutate(page, "d.lpList[0].name = '<b>A</b>';");
    await page.evaluate(async (u) => ((await import(u)) as Mod).refresh(), M);
    await revokeBtn(page, 'INV-L001').click();
    assert.equal(await page.locator('#modal-title').innerText(), 'Revoke LP · <b>A</b>');
    assert.equal(await page.locator('#modal-title b').count(), 0);
  });
});

test('AC40 B11: 긴 값은 한 줄 말줄임과 전체 title, 400px · 1280px에서 문서 가로 스크롤 없음', async () => {
  for (const width of [1280, 400]) {
    await withApp({ width }, async ({ page, errors }) => {
      const long = 'Very long institution name '.repeat(8) + '<&>';
      await mutate(page, `d.lpList[0].name = ${JSON.stringify(long)}; d.lpList[0].show = ${JSON.stringify(long)}; d.lpList[0].wallet = '0x' + 'f'.repeat(80); d.lpList[0].kyb = 'k'.repeat(80);`);
      await page.evaluate(async (u) => ((await import(u)) as Mod).refresh(), M);
      const row = page.locator('#view tbody tr').first();
      for (const i of [0, 1, 2, 3]) {
        const td = row.locator('td').nth(i);
        const info = await td.evaluate((e) => {
          const c = e.querySelector('.clip');
          return { title: e.getAttribute('title'), text: c?.textContent ?? '', ws: c ? getComputedStyle(c).whiteSpace : '', to: c ? getComputedStyle(c).textOverflow : '' };
        });
        assert.equal(info.title, info.text, String(i));
        assert.equal(info.ws, 'nowrap');
        assert.equal(info.to, 'ellipsis');
      }
      assert.equal(await row.locator('td').nth(1).getAttribute('title'), long);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert.ok(overflow <= 0, `${width}: ${overflow}`);
      await revokeBtn(page, 'INV-L001').click();
      const h = page.locator('#modal-title');
      assert.equal(await h.getAttribute('title'), `Revoke LP · ${long}`);
      const hs = await h.evaluate((e) => ({ ws: getComputedStyle(e).whiteSpace, to: getComputedStyle(e).textOverflow }));
      assert.equal(hs.ws, 'nowrap');
      assert.equal(hs.to, 'ellipsis');
      const overflow2 = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert.ok(overflow2 <= 0);
      assert.deepEqual(errors, []);
    });
  }
});

test('B10: 1280px 초기 데이터에서 표가 잘리지 않는다(.clip 말줄임 없음, 표 가로 스크롤 없음)', async () => {
  await withApp({ width: 1280 }, async ({ page }) => {
    const bad = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>('#view .clip, #view .table-wrap')).filter((e) => e.scrollWidth > e.clientWidth + 1).length,
    );
    assert.equal(bad, 0);
  });
});
