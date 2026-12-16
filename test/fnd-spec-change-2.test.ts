// FND-001 스펙 변경 2회(Q52~Q55 답 반영)로 새로 정해진 AC52(ID 인코딩), AC133, EX52 단위 테스트.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createState } from '../web/lib/state.ts';
import { formatHash, resolveRoute } from '../web/lib/route.ts';

const data = createState().data;

test('AC52 Q52: 상세 ID는 encodeURIComponent로 인코딩해 #/k/i에 쓴다', () => {
  assert.equal(formatHash('vault', 'VLT-001'), '#/vault/VLT-001');
  assert.equal(formatHash('vault', 'a b'), '#/vault/a%20b');
  assert.equal(formatHash('vault', 'VLT-001/x'), '#/vault/VLT-001%2Fx');
  assert.equal(formatHash('vault', '%E0%A4%A'), '#/vault/%25E0%25A4%25A');
  assert.equal(formatHash('market', 'MKT-1209', 'Gates'), '#/market/MKT-1209?tab=Gates');
});

test('AC133 EX52: 인코딩 형태만 다른 상세 주소의 바른 주소', () => {
  const cases: Array<[string, string, string]> = [
    ['#/vault/VLT%2D001', '#/vault/VLT-001', 'VLT-001'],
    ['#/vault/VLT-001/x', '#/vault/VLT-001%2Fx', 'VLT-001/x'],
    ['#/vault/%E0%A4%A', '#/vault/%25E0%25A4%25A', '%E0%A4%A'],
    ['#/vault/a b', '#/vault/a%20b', 'a b'],
    ['#/vault', '#/vault/', ''],
    ['#/vault/VLT-001', '#/vault/VLT-001', 'VLT-001'],
  ];
  for (const [h, want, id] of cases) {
    const r = resolveRoute(h, 'ops', data);
    assert.equal(r.key, 'vault', h);
    assert.equal(r.id, id, h);
    assert.equal(r.hash, want, h);
  }
});

test('AC133: 바른 주소는 #/<화면 키>/<encodeURIComponent(읽은 ID)> 모양이고 이미 그 모양이면 그대로', () => {
  for (const id of ['VLT-001', 'a b', 'x/y', '한글', '%zz', '']) {
    const canon = `#/vault/${encodeURIComponent(id)}`;
    const r = resolveRoute(canon, 'ops', data);
    assert.equal(r.id, id, id);
    assert.equal(r.hash, canon, id);
  }
});

test('AC136 Q55: 앱 시작 때 history.scrollRestoration을 manual로 둔다', () => {
  const src = readFileSync(new URL('../web/app.ts', import.meta.url), 'utf8');
  assert.match(src, /history\.scrollRestoration = 'manual'/);
});
