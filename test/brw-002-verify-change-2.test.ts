// BRW-002 검증 담당 단위 테스트(보강 차수 2). AC49(대상 포지션은 positions 배열 기준, 목록 대상 여부는 판정하지 않음)와
// AC40(실행 시점 재판정)의 관계를 불변식으로 본다. AC48(다시 그린 뒤 포커스)은 화면 동작이라 e2e/brw-002-verify-change-2.test.ts에서 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createState } from '../web/lib/state.ts';
import type { AppState } from '../web/lib/state.ts';
import { applyResend, canResend, defaultFilter, maturityPositions } from '../web/lib/borrow.ts';
import { dday } from '../web/lib/dashboard.ts';
import { borrowHtml } from '../web/views/borrow.ts';

const NOW = Date.parse('2030-01-01T00:23:00Z');
type Pos = AppState['data']['positions'][number];

/** 고정 씨앗 난수(mulberry32). */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = <T>(r: () => number, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)] as T;

function pos(s: AppState, id: string): Pos {
  const p = s.data.positions.find((x) => x.id === id);
  if (!p) throw new Error(id);
  return p;
}
function market(s: AppState, id: string): { mat: string } {
  const m = s.data.markets.find((x) => x.id === id);
  if (!m) throw new Error(id);
  return m;
}
const html = (s: AppState): string => borrowHtml({ data: s.data, tab: 'Maturity', filter: defaultFilter() });
const addDays = (iso: string, n: number): string => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);

test('verify AC49 AC40 EX25: 임의 입력 400개에서 [Apply now] 반영 여부는 실행 시점 canResend와 같고, Maturity 목록 대상 여부(D-day 7 이하)와 무관하다', () => {
  const r = rng(20261217);
  const notices = ['D-7', 'D-3', 'Alert 1', 'Alert 2', 'Liquidatable', 'Alert 2x', 'xAlert 1'];
  let inList = 0;
  let outList = 0;
  for (let i = 0; i < 400; i += 1) {
    const s = createState();
    const p = pos(s, 'POS-0061');
    const offset = Math.floor(r() * 40) - 5; // D-day −5 ~ 34
    market(s, 'MKT-1120').mat = addDays('2026-11-17', offset);
    p.status = pick(r, ['Active', 'Active', 'Active', 'Repaid', 'Liquidated']);
    p.debt = pick(r, [0, 100, 4560, 12040, 30000]);
    p.notice = r() < 0.1 ? null : { t: pick(r, notices), at: '11-16 10:00', ok: r() < 0.5 };
    const input = JSON.stringify({ offset, status: p.status, debt: p.debt, notice: p.notice });
    const listed = maturityPositions(s.data.positions, s.data).some((x) => x.id === 'POS-0061');
    assert.equal(listed, p.status === 'Active' && dday(market(s, 'MKT-1120').mat, s.data.today) <= 7, input);
    if (listed) inList += 1;
    else outList += 1;
    const want = canResend(p, s.data);
    const before = JSON.stringify({ n: p.notice, e: s.data.posEvents, a: s.data.audit });
    const res = applyResend(s, 'POS-0061', 'Other', NOW);
    assert.equal(res.ok, want, input);
    if (res.ok) {
      assert.equal(p.notice?.ok, true, input);
      assert.equal(s.data.posEvents['POS-0061']?.[0]?.[2], 'Notice resent', input);
      assert.equal(s.data.audit[0]?.target, 'POS-0061', input);
      // 다시 그린 표: 목록 대상이 아니면 행이 없다(AC49), 대상이면 있다
      assert.equal(html(s).includes('data-value="POS-0061"'), listed, input);
    } else {
      assert.equal(JSON.stringify({ n: p.notice, e: s.data.posEvents, a: s.data.audit }), before, input);
    }
  }
  // 두 경우가 모두 충분히 나왔는지(임의 입력이 한쪽에 치우치지 않음)
  assert.ok(inList > 50 && outList > 50, `${inList} ${outList}`);
});

test('verify AC49: 처음부터 목록 대상이 아닌 Active 포지션(POS-0084, MKT-1209 D-22)도 배열에 있고 표시 조건이 맞으면 재발송이 반영되고 표에는 그대로 없다', () => {
  const s = createState();
  const p = pos(s, 'POS-0084');
  p.status = 'Active';
  p.debt = 1000;
  p.notice = { t: 'D-7', at: '11-10 09:00', ok: false };
  assert.equal(dday(market(s, 'MKT-1209').mat, s.data.today), 22);
  assert.ok(!maturityPositions(s.data.positions, s.data).some((x) => x.id === 'POS-0084'));
  const before = html(s);
  const res = applyResend(s, 'POS-0084', 'Other · Called customer', NOW);
  assert.equal(res.ok, true);
  assert.deepEqual({ ...p.notice, at: '' }, { t: 'D-7', at: '', ok: true });
  assert.deepEqual(s.data.posEvents['POS-0084']?.[0], [res.ok ? res.at : '', 'Admin', 'Notice resent', 'Other · Called customer']);
  assert.equal(s.data.audit[0]?.target, 'POS-0084');
  assert.equal(s.data.audit[0]?.action, 'Resend notice');
  assert.ok(!html(s).includes('data-value="POS-0084"'));
  assert.equal(html(s).match(/<h2>[^<]*<\/h2>/)?.[0], before.match(/<h2>[^<]*<\/h2>/)?.[0]);
});

test('verify AC49 AC40: 배열에 같은 id가 없으면(목록에도 없음) 반영하지 않는다', () => {
  const s = createState();
  s.data.positions = s.data.positions.filter((x) => x.id !== 'POS-0061');
  const before = JSON.stringify(s.data);
  assert.deepEqual(applyResend(s, 'POS-0061', 'Other', NOW), { ok: false });
  assert.equal(JSON.stringify(s.data), before);
});
