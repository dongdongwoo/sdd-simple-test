// FND-001 검증 4회차에 더한 단위 테스트. 추적 검사에서 테스트가 없다고 나온 EX24, EX28을 따로 고정한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { matchText, reasonText } from '../web/lib/state.ts';

test('EX24 AC35: 사유 Other, 메모 "   "이면 사유 문자열은 "Other"다', () => {
  assert.equal(reasonText('Other', '   '), 'Other');
});

test('EX28 AC76: 필터 값 "ab c", 대상 "abc"는 일치하지 않는다', () => {
  assert.equal(matchText('ab c', 'abc'), false);
});
