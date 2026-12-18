// DASH-001 검증 E2E 테스트 2회차(검증 담당). E8(외부 호출 없음)은 브라우저가 실제로 보내는 요청으로만 확인할 수 있어 E2E로 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Page, Request } from 'playwright-core';
import { openApp } from './helpers.ts';

const SAMPLE_VALUES: Record<string, string> = {
  TVL: 'USDC 15.5M',
  Depositors: '184',
  'Liquidity warnings': '1',
  Borrowed: 'USDC 42,955',
  'Active positions': '7',
  Grade: 'S 3 N 0 C 3 L 1',
  'LP supplied': 'USDC 3,700,000',
  'Active markets': '5',
  'Pending registration': '0',
  'New borrow blocked': '1',
  'Maturing in 7 days': '1',
  'Oracle delayed · paused': '2',
};

const cardValues = (page: Page): Promise<Record<string, string>> =>
  page.locator('#view .dash-card .kv-row').evaluateAll((rows) =>
    Object.fromEntries(rows.map((r) => [r.querySelector('.k')?.textContent ?? '', (r.querySelector('.v') as HTMLElement | null)?.innerText.replace(/\s+/g, ' ').trim() ?? ''])),
  );

// 페이지 안의 네트워크 API 호출을 센다. 다시 읽은 페이지부터 적용된다.
const COUNT_NET_CALLS = `(() => {
  const w = window;
  w.__netCalls = [];
  const note = (k) => w.__netCalls.push(k);
  const f = w.fetch; w.fetch = function (...a) { note('fetch'); return f.apply(this, a); };
  const o = XMLHttpRequest.prototype.open; XMLHttpRequest.prototype.open = function (...a) { note('xhr'); return o.apply(this, a); };
  const WS = w.WebSocket; w.WebSocket = function (...a) { note('websocket'); return new WS(...a); };
  const ES = w.EventSource; w.EventSource = function (...a) { note('eventsource'); return new ES(...a); };
  const b = navigator.sendBeacon.bind(navigator); navigator.sendBeacon = (...a) => { note('beacon'); return b(...a); };
})();`;

test('E8: Dashboard를 열고 [Open] 3개를 눌러도 외부 호출이 없다(요청은 로컬 정적 파일뿐, fetch·XHR 등 호출 0회)', async () => {
  const app = await openApp({ hash: '/dashboard' });
  const { page, errors } = app;
  try {
    const origin = new URL(page.url()).origin;
    const requests: Request[] = [];
    page.on('request', (r) => requests.push(r));
    await page.addInitScript(COUNT_NET_CALLS);
    // 외부로 나가는 요청은 모두 실패시킨다. 외부 호출이 없으면 화면은 그대로여야 한다.
    await page.route('**/*', (route) => {
      const u = route.request().url();
      if (u.startsWith('data:') || new URL(u).origin === origin) return route.continue();
      return route.abort('failed');
    });
    await page.reload();
    await page.waitForSelector('#view .dash-card');
    await page.waitForLoadState('networkidle');
    assert.deepEqual(await cardValues(page), SAMPLE_VALUES);

    for (const [id, screen] of [['dash-open-earn', 'earn'], ['dash-open-borrow', 'borrow'], ['dash-open-markets', 'markets']] as const) {
      await page.click(`#${id}`);
      await page.waitForTimeout(80);
      assert.ok((await page.evaluate(() => location.hash)).startsWith(`#/${screen}`), `${id} -> ${screen}`);
      await page.evaluate(() => { location.hash = '/dashboard'; });
      await page.waitForSelector('#view .dash-card');
    }
    await page.waitForLoadState('networkidle');
    assert.deepEqual(await cardValues(page), SAMPLE_VALUES);

    const netCalls = await page.evaluate(() => (window as unknown as { __netCalls: string[] }).__netCalls);
    assert.deepEqual(netCalls, [], '페이지 안의 네트워크 API 호출');
    const external = requests.map((r) => r.url()).filter((u) => !u.startsWith('data:') && new URL(u).origin !== origin);
    assert.deepEqual(external, [], '외부 주소로 나간 요청');
    const kinds = [...new Set(requests.filter((r) => !r.url().startsWith('data:')).map((r) => r.resourceType()))].sort();
    for (const k of kinds) assert.ok(['document', 'script', 'stylesheet'].includes(k), `정적 파일이 아닌 요청 종류 ${k}`);
    assert.deepEqual(errors, []);
  } finally {
    await app.close();
  }
});
