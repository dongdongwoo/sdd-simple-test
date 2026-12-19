import test from 'node:test';
import assert from 'node:assert/strict';
import { openApp } from './helpers.ts';

test('페이지를 열면 메뉴와 본문이 보이고 콘솔 오류가 없다', async () => {
  const app = await openApp();
  try {
    assert.equal(await app.page.locator('#nav a').count(), 7); // FND-001 R1: Admin Portal 메뉴 7개
    assert.ok((await app.page.locator('#view').innerText()).trim().length > 0);
    assert.deepEqual(app.errors, []);
  } finally {
    await app.close();
  }
});

test('메뉴를 누르면 그 화면으로 바뀐다', async () => {
  const app = await openApp();
  try {
    await app.page.locator('#nav a', { hasText: 'Markets' }).click();
    assert.equal(await app.page.locator('#view h1').innerText(), 'Markets');
    assert.equal(await app.page.locator('#nav a[aria-current="page"]').innerText(), 'Markets');
  } finally {
    await app.close();
  }
});

test('폭 400px에서 본문이 가로로 넘치지 않는다', async () => {
  const app = await openApp({ width: 400 });
  try {
    const overflow = await app.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert.ok(overflow <= 0, `가로 넘침 ${overflow}px`);
  } finally {
    await app.close();
  }
});
