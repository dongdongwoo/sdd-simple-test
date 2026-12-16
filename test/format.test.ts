import test from 'node:test';
import assert from 'node:assert';
import { esc, fmt } from '../web/lib/format.ts';

test('esc: HTML 특수 문자를 바꾼다', () => {
  assert.strictEqual(esc('<a href="x">&\'</a>'), '&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;');
});

test('fmt: 천 단위 구분과 소수 2자리', () => {
  assert.strictEqual(fmt(4604.3), '4,604.30');
  assert.strictEqual(fmt(17500, 0), '17,500');
});
