// LPC-001 스펙 변경 E2E 테스트. AC30(배너 안 버튼 글자색 --ink, 링크 색 이어받기와 밑줄)을 라이트·다크에서 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { openApp, type OpenOptions } from './helpers.ts';

for (const scheme of ['light', 'dark'] as const) {
  test(`AC30: Go to Positions 글자색은 --ink, Deposit / Withdraw 링크는 보조 줄 색을 이어받고 밑줄(${scheme})`, async () => {
    const opts: OpenOptions = { colorScheme: scheme };
    const app = await openApp(opts);
    try {
      const { page, errors } = app;
      await page.selectOption('#role', 'lp');
      await page.waitForTimeout(50);
      const r = await page.evaluate(() => {
        const root = getComputedStyle(document.documentElement);
        const probe = document.createElement('span');
        document.body.append(probe);
        probe.style.color = root.getPropertyValue('--ink').trim();
        const ink = getComputedStyle(probe).color;
        probe.style.color = root.getPropertyValue('--warn').trim();
        const warn = getComputedStyle(probe).color;
        probe.remove();
        const btn = document.getElementById('lp-home-go-positions')!;
        const link = document.getElementById('lp-stat-wallet-link')!;
        const sub = link.closest('.x')!;
        return {
          ink,
          warn,
          btn: getComputedStyle(btn).color,
          link: getComputedStyle(link).color,
          sub: getComputedStyle(sub).color,
          deco: getComputedStyle(link).textDecorationLine,
        };
      });
      assert.equal(r.btn, r.ink);
      assert.notEqual(r.btn, r.warn);
      assert.equal(r.link, r.sub);
      assert.ok(r.deco.includes('underline'), r.deco);
      assert.deepEqual(errors, []);
    } finally {
      await app.close();
    }
  });
}
