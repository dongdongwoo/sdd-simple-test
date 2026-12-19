// MKT-004 검증 담당 보강 차수 1 테스트. AC8 · AC9(Q21, 천 단위 구분 없음), EX22를 스펙 정의에서 직접 센 값과 견준다.
// 임의 데이터(씨앗 고정). 실패하면 씨앗과 입력 크기를 출력한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE } from '../web/data/sample.ts';
import type { Gate, GateData, GateMemberRow } from '../web/lib/gates.ts';
import { gatePendingFailed } from '../web/lib/gates.ts';
import { gatesHtml } from '../web/views/gates.ts';

type Req = { type: string; status: string; target: string; payload: Record<string, unknown> };
type Data = GateData & { gates: Gate[]; enter: GateMemberRow[]; requests: Req[] };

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
const pick = <T>(r: () => number, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)] as T;

const ROW_ST = ['Member', 'Removed', 'Add failed', 'Removal pending', 'ADD PENDING', 'removal FAILED', 'Pending failed', 'Add requested'];
const REQ_TYPE = ['liq_add', 'liq_remove', 'LIQ_add', 'mkt_register', 'gate_register', 'xliq_add'];
const REQ_ST = ['In Review', 'Approved', 'Rejected', 'in review'];

function randomData(seed: number): Data {
  const r = rng(seed);
  const d = structuredClone(SAMPLE) as unknown as Data;
  d.gates.push({ id: 'LG-02', kind: 'Liquidator', name: 'DAP Liquidator Gate 02', addr: '0x2222', st: 'Registered' });
  const gateIds = ['EG-01', 'VG-01', 'LG-01', '', 'NONE'];
  // 1,000을 넘는 경우가 자주 나오도록 큰 수를 고른다
  const rows = Math.floor(r() * 20000);
  d.enter = [];
  for (let i = 0; i < rows; i++) d.enter.push({ inv: `I${i}`, wallet: 'w', st: pick(r, ROW_ST), reason: '', req: '', chain: '', gate: pick(r, gateIds) });
  const reqs = Math.floor(r() * 20000);
  for (let i = 0; i < reqs; i++) {
    d.requests.push({ type: pick(r, REQ_TYPE), status: pick(r, REQ_ST), target: '', payload: { addr: '0x9999…0001', gate: pick(r, ['LG-01', 'LG-02', 'X']) } });
  }
  return d;
}

/** 스펙 4장 용어 "게이트의 명단 행": gate가 없거나 null이거나 빈 문자열이면 EG-01 */
const ownerOf = (row: GateMemberRow): string => (row.gate === undefined || row.gate === null || row.gate === '' ? 'EG-01' : String(row.gate));

test('불변식 AC8 AC9 Q21: Pending / Failed는 스펙 정의로 센 수를 천 단위 구분 없이 "<p> / <f>"로 보인다(Liquidator는 f=0, payload.gate 무관)', () => {
  let big = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const d = randomData(seed);
    const liqP = d.requests.filter((q) => q.type.startsWith('liq_') && q.status === 'In Review').length;
    for (const g of d.gates) {
      let expect: string;
      if (g.kind === 'Liquidator') {
        expect = `${liqP} / 0`;
      } else {
        const own = d.enter.filter((x) => ownerOf(x) === g.id);
        const p = own.filter((x) => /pending/i.test(x.st)).length;
        const f = own.filter((x) => /failed/i.test(x.st)).length;
        expect = `${p} / ${f}`;
      }
      if (/\d{4}/.test(expect)) big++;
      const ctx = `seed ${seed} ${g.id} enter ${d.enter.length} requests ${d.requests.length}`;
      assert.equal(gatePendingFailed(g, d), expect, ctx);
      assert.match(gatePendingFailed(g, d), /^\d+ \/ \d+$/, ctx);
      // 목록 표 Pending / Failed 칸(5번째 칸)에도 같은 글자가 그대로 보인다
      const html = gatesHtml(d, g.id);
      const row = new RegExp(`<tr[^>]*data-value="${g.id}"[^>]*>([\\s\\S]*?)</tr>`).exec(html);
      assert.ok(row, ctx);
      const cells = [...(row[1] as string).matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) => (m[1] as string).replace(/<[^>]+>/g, '').trim());
      assert.equal(cells[4], expect, ctx);
    }
  }
  // 1,000 이상 경우를 실제로 검사했는지 확인한다
  assert.ok(big > 10, `1,000 이상인 경우 ${big}개`);
});

test('EX22 AC9 6장: 같은 데이터에서 LG-01과 LG-02(둘째 Liquidator 게이트)가 모두 1000 / 0', () => {
  const d = structuredClone(SAMPLE) as unknown as Data;
  d.gates.push({ id: 'LG-02', kind: 'Liquidator', name: 'DAP Liquidator Gate 02', addr: '0x2222', st: 'Registered' });
  for (let i = 0; i < 1000; i++) d.requests.push({ type: 'liq_add', payload: { addr: '0x9999…0001' }, status: 'In Review', target: '' });
  for (const id of ['LG-01', 'LG-02']) {
    const html = gatesHtml(d, id);
    assert.ok(html.includes('>1000 / 0<'), id);
    assert.ok(!html.includes('1,000 / 0'), id);
  }
});
