// LPC-001 검증 E2E(보강 차수 1, 1회차). AC29(컨트롤별 이동 방식)를 실제 브라우저의 DOM과 이동으로 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { openApp } from './helpers.ts';

test('AC29: Deposit / Withdraw는 href #/lp_wallet인 a이고, Go to Positions와 Shortcuts 3개는 type=button · data-nav 버튼이다', async () => {
  const app = await openApp();
  try {
    const { page, errors } = app;
    await page.selectOption('#role', 'lp');
    await page.waitForTimeout(50);
    const r = await page.evaluate(() => {
      const link = document.getElementById('lp-stat-wallet-link')!;
      const btns = ['lp-home-go-positions', 'lp-home-sc-offers', 'lp-home-sc-positions', 'lp-home-sc-wallet'].map((id) => {
        const b = document.getElementById(id)!;
        return { id, tag: b.tagName, type: b.getAttribute('type'), nav: b.getAttribute('data-nav'), href: b.getAttribute('href') };
      });
      return { tag: link.tagName, href: link.getAttribute('href'), nav: link.getAttribute('data-nav'), btns };
    });
    assert.equal(r.tag, 'A');
    assert.equal(r.href, '#/lp_wallet');
    assert.equal(r.nav, null);
    assert.deepEqual(r.btns, [
      { id: 'lp-home-go-positions', tag: 'BUTTON', type: 'button', nav: 'lp_lending', href: null },
      { id: 'lp-home-sc-offers', tag: 'BUTTON', type: 'button', nav: 'lp_offers', href: null },
      { id: 'lp-home-sc-positions', tag: 'BUTTON', type: 'button', nav: 'lp_lending', href: null },
      { id: 'lp-home-sc-wallet', tag: 'BUTTON', type: 'button', nav: 'lp_wallet', href: null },
    ]);

    // 링크는 브라우저 주소 변경으로 이동하고, 뒤로 가기(hashchange)로 Home에 돌아오면 Home이 다시 그려진다.
    await page.locator('#lp-stat-wallet-link').click();
    await page.waitForTimeout(80);
    assert.equal(await page.evaluate(() => location.hash), '#/lp_wallet');
    await page.goBack();
    await page.waitForTimeout(80);
    assert.equal(await page.evaluate(() => location.hash), '#/lp_home');
    assert.equal(await page.locator('#view h1').innerText(), 'Home');
    assert.equal(await page.locator('#lp-stat-wallet-link').count(), 1);
    assert.deepEqual(errors, []);
  } finally {
    await app.close();
  }
});
