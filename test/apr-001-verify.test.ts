// APR-001 검증 담당이 더한 단위 테스트. 불변식(임의 입력)과 개발 테스트가 약한 스펙 항목을 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE, RT, ROLES } from '../web/data/sample.ts';
import type { ApprRequest, AprFilter } from '../web/lib/approvals.ts';
import { APR_FILTERS } from '../web/lib/approvals.ts';
import { approvalsHtml } from '../web/views/approvals.ts';
import { fmt } from '../web/lib/format.ts';

const unesc = (s: string): string =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = (s: string): string => unesc(s.replace(/<[^>]+>/g, ''));

interface Cell {
  inner: string;
  text: string;
  title: string | null;
}

function cells(row: string): Cell[] {
  return [...row.matchAll(/<td([^>]*)>(.*?)<\/td>/g)].map((m) => {
    const t = /title="([^"]*)"/.exec(m[1] ?? '');
    return { inner: m[2] ?? '', text: text(m[2] ?? ''), title: t ? unesc(t[1] ?? '') : null };
  });
}

function bodyRows(html: string): string[] {
  const body = /<tbody>(.*)<\/tbody>/s.exec(html)?.[1] ?? '';
  return [...body.matchAll(/<tr[^>]*>.*?<\/tr>/g)].map((m) => m[0]);
}

const requestRows = (html: string): string[] => bodyRows(html).filter((r) => /^<tr class="click"/.test(r));
const h2 = (html: string): string => text(/<h2>(.*?)<\/h2>/.exec(html)?.[1] ?? '');

function sampleReq(): ApprRequest {
  const r = SAMPLE.requests[0];
  if (!r) throw new Error('예시 요청 없음');
  return { id: r.id, type: r.type, target: r.target, summary: r.summary, by: r.by, at: r.at, status: r.status };
}

const view = (requests: readonly ApprRequest[], role: string, filter: AprFilter): string => approvalsHtml({ requests, role, filter });

// ---- 임의 입력(씨앗 고정). 입력 계약(5.1) 안의 값만 만든다. ----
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

const TYPES = Object.keys(RT);
const BYS = Object.keys(ROLES);
const STATUSES = ['In Review', 'Approved', 'Rejected'];
const ROLES_ADMIN = ['ops', 'appr', 'co'];
const CHARS = ['a', 'Z', '0', ' ', '<', '>', '&', '"', "'", '·', '→', '%', '/', 'é'];

function pick<T>(r: () => number, xs: readonly T[]): T {
  return xs[Math.floor(r() * xs.length)] as T;
}

function str(r: () => number, max: number): string {
  const n = Math.floor(r() * (max + 1));
  let s = '';
  for (let i = 0; i < n; i++) s += pick(r, CHARS);
  return s;
}

function randomRequests(r: () => number): ApprRequest[] {
  const n = Math.floor(r() * 25);
  return Array.from({ length: n }, (_, i) => ({
    id: `REQ-${i}-${str(r, 4)}`,
    type: pick(r, TYPES),
    target: str(r, 12),
    summary: str(r, 12),
    by: pick(r, BYS),
    at: str(r, 8),
    status: pick(r, STATUSES),
  }));
}

const CASES = 300;

test('불변식 AC5 AC6 AC8 AC10 AC11: 필터 결과는 데이터 순서를 지킨 부분집합이고, 세 상태의 행 수 합은 All 행 수이며, 카드 제목 N은 행 수다', () => {
  const r = rng(20261216);
  for (let k = 0; k < CASES; k++) {
    const reqs = randomRequests(r);
    const role = pick(r, ROLES_ADMIN);
    const ctx = JSON.stringify({ role, reqs });
    const idsOf = (f: AprFilter): string[] => requestRows(view(reqs, role, f)).map((row) => cells(row)[0]?.title ?? '');
    const all = idsOf('All');
    assert.deepEqual(all, reqs.map((q) => q.id), `All은 모든 요청을 데이터 순서로: ${ctx}`);
    let sum = 0;
    for (const f of APR_FILTERS) {
      const html = view(reqs, role, f);
      const rows = requestRows(html);
      const ids = rows.map((row) => cells(row)[0]?.title ?? '');
      // 부분집합이고 상대 순서가 같다.
      const want = reqs.filter((q) => f === 'All' || q.status === f).map((q) => q.id);
      assert.deepEqual(ids, want, `${f}: ${ctx}`);
      for (const row of rows) assert.ok(f === 'All' || cells(row)[7]?.text === f, `${f} 상태 칸: ${ctx}`);
      assert.equal(h2(html), `Lending · ${fmt(rows.length, 0)}`, `${f}: ${ctx}`);
      if (rows.length === 0) {
        assert.deepEqual(bodyRows(html), ['<tr><td colspan="8" class="empty">No requests</td></tr>'], `${f}: ${ctx}`);
      }
      if (f !== 'All') sum += rows.length;
    }
    assert.equal(sum, all.length, ctx);
  }
});

test('불변식 AC12 AC13 AC14 AC15 AC17 AC20 AC29: 행마다 칸 값과 title은 데이터와 RT, ROLES에서 정해지고, 배지는 by가 현재 역할과 같은 행에만 있다', () => {
  const r = rng(77);
  for (let k = 0; k < CASES; k++) {
    const reqs = randomRequests(r);
    const role = pick(r, ROLES_ADMIN);
    const ctx = JSON.stringify({ role, reqs });
    const rows = requestRows(view(reqs, role, 'All')).map(cells);
    assert.equal(rows.length, reqs.length, ctx);
    rows.forEach((c, i) => {
      const q = reqs[i] as ApprRequest;
      const t = RT[q.type as keyof typeof RT];
      const name = ROLES[q.by as keyof typeof ROLES].name;
      const mine = q.by === role;
      assert.equal(c.length, 8, ctx);
      assert.deepEqual(
        c.map((x) => x.title),
        [q.id, t.label, q.target, q.summary, null, name, q.at, null],
        `title: ${ctx}`,
      );
      assert.equal(c[0]?.text, q.id, ctx);
      assert.equal(c[1]?.text, t.label, ctx);
      assert.equal(c[2]?.text, q.target, ctx);
      assert.equal(c[3]?.text, q.summary, ctx);
      assert.equal(c[4]?.text, t.role === 'co' ? 'Compliance Officer' : 'Approver', ctx);
      assert.equal(c[5]?.text, mine ? `${name} Your request` : name, ctx);
      assert.equal(/<span class="badge info">Your request<\/span>/.test(c[5]?.inner ?? ''), mine, ctx);
      assert.equal(c[6]?.text, q.at, ctx);
      const tone = q.status === 'Approved' ? 'ok' : q.status === 'Rejected' ? 'bad' : 'warn';
      assert.equal(c[7]?.inner, `<span class="badge ${tone}">${q.status}</span>`, ctx);
      // 데이터 값에서 새 HTML 요소가 생기지 않는다(AC20): 칸 안의 태그는 화면이 만든 것뿐이다.
      for (const j of [2, 3, 6]) assert.match(c[j]?.inner ?? '', /^<span class="clip">[^<]*<\/span>$/, ctx);
    });
  }
});

test('불변식 6장: 현재 역할(ops, appr, co)은 Your request 배지만 바꾸고, 같은 입력은 같은 결과를 낸다', () => {
  const r = rng(4242);
  const strip = (h: string): string => h.replace(/ <span class="badge info">Your request<\/span>/g, '');
  for (let k = 0; k < CASES; k++) {
    const reqs = randomRequests(r);
    const f = pick(r, APR_FILTERS);
    const ctx = JSON.stringify({ f, reqs });
    const base = strip(view(reqs, 'ops', f));
    for (const role of ROLES_ADMIN) {
      const a = view(reqs, role, f);
      assert.equal(a, view(reqs.map((q) => ({ ...q })), role, f), `결정성: ${ctx}`);
      assert.equal(strip(a), base, `${role}: ${ctx}`);
    }
  }
});

test('AC20 AC29: target, summary, at이 빈 글자여도 칸은 빈 글자 그대로이고 title을 단다(빈 값)', () => {
  const c = cells(requestRows(view([{ ...sampleReq(), target: '', summary: '', at: '' }], 'ops', 'In Review'))[0] ?? '');
  for (const i of [2, 3, 6]) {
    assert.equal(c[i]?.text, '', String(i));
    assert.equal(c[i]?.title, '', String(i));
  }
});

test('AC20 AC23 AC27: Requested at과 Request ID는 시간대나 형식 변환 없이 글자 그대로이고, 여러 공백과 엔티티 모양 글자도 바꾸지 않는다', () => {
  const v = 'A  &amp; B\t2026-11-17T09:20Z';
  const c = cells(requestRows(view([{ ...sampleReq(), id: v, target: v, summary: v, at: v }], 'appr', 'In Review'))[0] ?? '');
  for (const i of [0, 2, 3, 6]) {
    assert.equal(c[i]?.text, v, String(i));
    assert.equal(c[i]?.title, v, String(i));
  }
});

test('6장: APR-002에서 승인되면 다시 그릴 때 In Review 필터에서 그 행이 빠지고 Approved 필터에 ok 배지로 보인다', () => {
  const before = [sampleReq()];
  assert.equal(h2(view(before, 'ops', 'In Review')), 'Lending · 1');
  const after = [{ ...sampleReq(), status: 'Approved' }];
  const ir = view(after, 'ops', 'In Review');
  assert.equal(h2(ir), 'Lending · 0');
  assert.match(ir, /No requests/);
  const ap = requestRows(view(after, 'ops', 'Approved'));
  assert.equal(ap.length, 1);
  assert.equal(cells(ap[0] ?? '')[7]?.inner, '<span class="badge ok">Approved</span>');
});

test('6장: 새 요청이 배열 앞에 들어오면 다시 그릴 때 그 순서 그대로 맨 위에 보인다(정렬하지 않음)', () => {
  const first = { ...sampleReq(), id: 'REQ-L-0001', at: '01-01 00:00' };
  const rows = requestRows(view([first, sampleReq()], 'ops', 'In Review')).map((r) => cells(r)[0]?.text);
  assert.deepEqual(rows, ['REQ-L-0001', 'REQ-L-0012']);
});

test('AC8 EX22: 천 단위 구분 경계값(999, 1,000, 12,345)', () => {
  for (const [n, want] of [[999, '999'], [1000, '1,000'], [12345, '12,345']] as const) {
    const reqs = Array.from({ length: n }, (_, i) => ({ ...sampleReq(), id: `R${i}` }));
    const html = view(reqs, 'ops', 'In Review');
    assert.equal(h2(html), `Lending · ${want}`);
    assert.equal(requestRows(html).length, n);
  }
});
