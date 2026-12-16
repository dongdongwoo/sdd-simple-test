// FND-001 검증 담당이 보강 차수 1, 2회차에 더한 E2E 테스트.
// 5.2 머리글 "모두 web/app.ts에서 내보낸다"와 Q46 답을 실제 묶음(/dist/app.js)과 타입 양쪽에서 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { openApp } from './helpers.ts';

type Mod = typeof import('../web/app.ts');
const M = '/dist/app.js';

// 5.2 표의 모든 이름. 하나라도 web/app.ts가 내보내지 않으면 `npm run typecheck`가 여기서 실패한다.
const FUNCS = [
  'navigate',
  'audit',
  'toast',
  'openModal',
  'closeModal',
  'reasonModal',
  'pageHead',
  'tabs',
  'table',
  'field',
  'select',
  'badge',
  'filters',
  'results',
  'matchText',
  'registerView',
  'registerAction',
  'refresh',
  'currentRoute',
  'button',
  'toastMessage',
] as const satisfies readonly (keyof Mod)[];
const VALUES = ['state'] as const satisfies readonly (keyof Mod)[];

test('5.2 Q46: web/app.ts가 5.2 표의 이름을 모두 내보낸다(함수 21개와 state)', async () => {
  const app = await openApp({});
  try {
    const shim = 'globalThis.__name = globalThis.__name || ((f) => f);';
    await app.page.evaluate(shim);
    const r = await app.page.evaluate(
      async ([u, funcs, values]) => {
        const m = (await import(u)) as Record<string, unknown>;
        return {
          funcs: funcs.map((n) => [n, typeof m[n]]),
          values: values.map((n) => [n, typeof m[n] === 'object' && m[n] !== null]),
        };
      },
      [M, [...FUNCS], [...VALUES]] as [string, string[], string[]],
    );
    assert.deepEqual(
      r.funcs,
      FUNCS.map((n) => [n, 'function']),
    );
    assert.deepEqual(
      r.values,
      VALUES.map((n) => [n, true]),
    );
  } finally {
    await app.close();
  }
});

test('5.2 Q46 R17 AC122: web/app.ts의 toastMessage는 빈 문자열에만 예외를 던진다', async () => {
  const app = await openApp({});
  try {
    const shim = 'globalThis.__name = globalThis.__name || ((f) => f);';
    await app.page.evaluate(shim);
    const r = await app.page.evaluate(async (u) => {
      const m = (await import(u)) as Mod;
      const threw = (s: string): boolean => {
        try {
          m.toastMessage(s);
          return false;
        } catch {
          return true;
        }
      };
      return ['', '   ', ' ', 'Saved'].map((s) => [s, threw(s)]);
    }, M);
    assert.deepEqual(r, [
      ['', true],
      ['   ', false],
      [' ', false],
      ['Saved', false],
    ]);
  } finally {
    await app.close();
  }
});
