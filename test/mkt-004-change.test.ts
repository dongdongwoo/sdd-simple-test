// MKT-004 스펙 변경(Q18~Q23 답 반영) 단위 테스트. 새로 정해진 AC8 · AC9(천 단위 구분 없음), EX22, AC35(근거 확정), AC44를 본다.
// 화면 동작인 AC41(마우스 선택 뒤 포커스), AC42(다른 요소의 Enter), AC43(탭 전환 동안 선택 유지)은 e2e/mkt-004-change.test.ts에서 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE } from '../web/data/sample.ts';
import type { Gate, GateData, GateMemberRow } from '../web/lib/gates.ts';
import { gatePendingFailed } from '../web/lib/gates.ts';
import { gatesHtml } from '../web/views/gates.ts';

type Req = { type: string; status: string; target: string; payload: Record<string, unknown> };
type Mut = GateData & { gates: Gate[]; enter: GateMemberRow[]; requests: Req[] };

function data(patch: (d: Mut) => void = () => undefined): Mut {
  const d = structuredClone(SAMPLE) as unknown as Mut;
  patch(d);
  return d;
}

function gate(d: GateData, id: string): Gate {
  const g = d.gates.find((x) => x.id === id);
  if (!g) throw new Error(id);
  return g;
}

/** id가 붙은 요소의 여는 태그에서 class 값을 돌려준다. */
function classOf(html: string, id: string): string {
  const m = new RegExp(`<[a-z]+[^>]*\\bid="${id}"[^>]*>`).exec(html);
  if (!m) throw new Error(id);
  const c = /\bclass="([^"]*)"/.exec(m[0]);
  return c ? (c[1] as string) : '';
}

test('AC9 EX22: liq_add 검토 중 요청 1,000개면 LG-01 Pending / Failed는 1000 / 0(천 단위 구분 없음)', () => {
  const d = data((x) => {
    for (let i = 0; i < 1000; i++) x.requests.push({ type: 'liq_add', payload: { addr: '0x9999…0001' }, status: 'In Review', target: '' });
  });
  assert.equal(gatePendingFailed(gate(d, 'LG-01'), d), '1000 / 0');
  const html = gatesHtml(d, 'LG-01');
  assert.ok(html.includes('>1000 / 0<'));
  assert.ok(!html.includes('1,000 / 0'));
});

test('AC8: 자동 게이트 pending 1,000행 · failed 1,234행이면 1000 / 1234(천 단위 구분 없음)', () => {
  const d = data((x) => {
    x.enter = [];
    for (let i = 0; i < 1000; i++) x.enter.push({ inv: `p${i}`, wallet: 'w', st: 'Add pending', reason: '', req: '', chain: '' });
    for (let i = 0; i < 1234; i++) x.enter.push({ inv: `f${i}`, wallet: 'w', st: 'Removal failed', reason: '', req: '', chain: '' });
  });
  assert.equal(gatePendingFailed(gate(d, 'EG-01'), d), '1000 / 1234');
  const html = gatesHtml(d, undefined);
  assert.ok(html.includes('1000 / 1234'));
  assert.ok(!html.includes('1,000 / 1,234'));
});

test('AC44: [+ Register gate] · [Retry sync]는 btn p, [Remove]는 btn sm, [+ Add liquidator]는 p 없음', () => {
  const eg = gatesHtml(SAMPLE as unknown as GateData, undefined);
  assert.deepEqual(classOf(eg, 'gate-register').split(/\s+/).sort(), ['btn', 'p']);
  assert.deepEqual(classOf(eg, 'gate-retry-sync').split(/\s+/).sort(), ['btn', 'p']);
  // 비활성일 때(VG-01 Synced)도 주 버튼 모양
  const vg = gatesHtml(SAMPLE as unknown as GateData, 'VG-01');
  assert.deepEqual(classOf(vg, 'gate-retry-sync').split(/\s+/).sort(), ['btn', 'p']);
  const lg = gatesHtml(SAMPLE as unknown as GateData, 'LG-01');
  assert.deepEqual(classOf(lg, 'liq-remove-1').split(/\s+/).sort(), ['btn', 'sm']);
  assert.deepEqual(classOf(lg, 'liq-remove-2').split(/\s+/).sort(), ['btn', 'sm']);
  const add = classOf(lg, 'gate-add-liquidator').split(/\s+/);
  assert.ok(add.includes('btn'));
  assert.ok(!add.includes('p'));
});

test('AC35(Q23 확정): 컨트롤 id gate-register, gate-select-<id>, gate-retry-sync, gate-add-liquidator, liq-remove-<순번>이 겹치지 않는다', () => {
  const s = SAMPLE as unknown as GateData;
  for (const sel of ['EG-01', 'LG-01', 'VG-01']) {
    const html = gatesHtml(s, sel);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1] as string);
    assert.equal(new Set(ids).size, ids.length, sel);
    for (const id of ['gate-register', 'gate-select-EG-01', 'gate-select-LG-01', 'gate-select-VG-01']) assert.ok(ids.includes(id), `${sel} ${id}`);
    if (sel === 'LG-01') {
      assert.ok(ids.includes('gate-add-liquidator'));
      assert.ok(ids.includes('liq-remove-1'));
      assert.ok(!ids.includes('gate-retry-sync'));
    } else {
      assert.ok(ids.includes('gate-retry-sync'));
      assert.ok(!ids.includes('gate-add-liquidator'));
    }
  }
});
