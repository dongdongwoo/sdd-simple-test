// FND-001 검증 담당이 보강 차수 2에서 더한 단위 테스트.
// 스펙 변경 2회(Q52~Q55 답)로 정해진 AC133, EX52(R7, AC52 상세 ID의 바른 주소) 중 개발 테스트가 보지 않은 경우와 불변식을 본다.
// 난수 씨앗을 고정하고, 실패하면 그 입력을 메시지에 넣는다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createState } from '../web/lib/state.ts';
import type { RoleKey } from '../web/lib/state.ts';
import { resolveRoute } from '../web/lib/route.ts';
import type { ScreenKey } from '../web/lib/route.ts';

function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const R = rng(20261216);
const int = (n: number): number => Math.floor(R() * n);
const pick = <T>(xs: readonly T[]): T => xs[int(xs.length)] as T;
const N = 400;

const data = createState().data;
const DETAIL: ScreenKey[] = ['review', 'vault', 'position', 'market'];
const ADMIN: RoleKey[] = ['ops', 'appr', 'co'];

/** R7: decodeURIComponent로 풀고 실패하면 원문. */
function specDecode(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

// '?'와 '#'은 주소에서 쿼리와 해시를 나누므로 원문 그대로는 넣지 않는다.
const RAW_CHARS = ['V', 'L', 'T', '-', '0', '1', '/', '%', '%2F', '%2D', '%2d', '%E0%A4%A', '%41', '%20', '+', ' ', '가', '%EA%B0%80', 'é', '<', '>', '&', '~', '.', '%3F', '%23', "'", '(', ')', '*', '!', '_'];
// 탭 없는 상세 화면에 붙어도 결과가 같은 쿼리(R7: 탭 이외의 쿼리, AC109: 탭 없는 화면의 탭 값은 지운다)
const QUERIES = ['', '', '', '?tab=Gates', '?tab=', '?x=1', '?tab=a&b=c'];

test('AC133 R7 불변식: 상세 주소의 바른 주소는 #/<키>/<encodeURIComponent(읽은 ID)>이고 그 주소를 다시 열면 그대로다', () => {
  for (let i = 0; i < N; i++) {
    const k = pick(DETAIL);
    const raw = Array.from({ length: int(9) }, () => pick(RAW_CHARS)).join('');
    const q = pick(QUERIES);
    const h = `#/${k}/${raw}${q}`;
    const role = pick(ADMIN);
    const r = resolveRoute(h, role, data);
    const want = `#/${k}/${encodeURIComponent(specDecode(raw))}`;
    const msg = JSON.stringify({ h, role, r, want });
    assert.equal(r.key, k, msg);
    assert.equal(r.id, specDecode(raw), msg);
    assert.equal(r.hash, want, msg);
    // 이미 바른 모양인 주소는 바뀌지 않고 같은 화면과 ID가 열린다.
    const again = resolveRoute(r.hash, role, data);
    assert.equal(again.hash, r.hash, msg);
    assert.equal(again.id, r.id, msg);
    assert.equal(again.key, r.key, msg);
    assert.equal(again.notFound, r.notFound, msg);
  }
});

test('AC133 EX52: 네 상세 화면 모두 ID 없는 #/<키>는 #/<키>/로, 인코딩된 일반 글자는 푼 모양으로 바뀐다', () => {
  for (const k of DETAIL) {
    for (const role of ADMIN) {
      const cases: Array<[string, string]> = [
        [`#/${k}`, `#/${k}/`],
        [`#/${k}/`, `#/${k}/`],
        [`#/${k}/A%2DB`, `#/${k}/A-B`],
        [`#/${k}/A%2dB`, `#/${k}/A-B`],
        [`#/${k}/%41`, `#/${k}/A`],
        [`#/${k}/a/b`, `#/${k}/a%2Fb`],
        [`#/${k}/a b`, `#/${k}/a%20b`],
        [`#/${k}/a+b`, `#/${k}/a%2Bb`],
        [`#/${k}/%E0%A4%A`, `#/${k}/%25E0%25A4%25A`],
        [`#/${k}/가`, `#/${k}/%EA%B0%80`],
        [`#/${k}/%ea%b0%80`, `#/${k}/%EA%B0%80`],
        [`#/${k}/a%20b`, `#/${k}/a%20b`],
      ];
      for (const [h, want] of cases) {
        const r = resolveRoute(h, role, data);
        assert.equal(r.key, k, `${role} ${h}`);
        assert.equal(r.hash, want, `${role} ${h}`);
      }
    }
  }
});

test('AC133 EX52: 데이터에 있는 대상 ID를 인코딩해 쓴 주소는 그 대상이 열리고 바른 주소는 원래 ID 모양이다', () => {
  const ids: Array<[ScreenKey, string]> = [
    ...data.requests.map((x) => ['review', x.id] as [ScreenKey, string]),
    ...data.vaults.map((x) => ['vault', x.id] as [ScreenKey, string]),
    ...data.positions.map((x) => ['position', x.id] as [ScreenKey, string]),
    ...data.markets.map((x) => ['market', x.id] as [ScreenKey, string]),
  ];
  assert.ok(ids.length > 0);
  for (const [k, id] of ids) {
    // 모든 글자를 %XX로 쓴 주소
    const all = Array.from(new TextEncoder().encode(id), (b) => `%${b.toString(16).toUpperCase().padStart(2, '0')}`).join('');
    for (const h of [`#/${k}/${all}`, `#/${k}/${all.toLowerCase()}`, `#/${k}/${id}`]) {
      const r = resolveRoute(h, 'ops', data);
      assert.equal(r.id, id, h);
      assert.equal(r.notFound, false, h);
      assert.equal(r.hash, `#/${k}/${encodeURIComponent(id)}`, h);
    }
  }
});
