// MKT-004 Markets › Gates 탭 단위 테스트. 계산 함수와 화면 HTML 문자열을 검사한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE } from '../web/data/sample.ts';
import type { MktData } from '../web/lib/markets.ts';
import type { Gate, GateData, GateMarket, GateMemberRow, Liquidator } from '../web/lib/gates.ts';
import {
  BASIS_AUTO,
  BASIS_LIQ,
  gateMembers,
  gatePendingFailed,
  gateSelFromUi,
  gateSync,
  gateUseCount,
  liqRemovalPending,
  memberRowClass,
  memberTone,
  retryDisabledReason,
  rowGate,
  selectedGate,
  useLabel,
  vaultVg,
} from '../web/lib/gates.ts';
import { GATE_COLUMNS, GATE_IDS, GATE_TEXT, LIQ_COLUMNS, MEMBER_COLUMNS, gatesHtml } from '../web/views/gates.ts';
import { defaultMktFilter } from '../web/lib/markets.ts';
import { marketsHtml } from '../web/views/markets.ts';

const unesc = (s: string): string =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = (s: string): string => unesc(s.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();

type Mut = GateData &
  MktData & {
    gates: Gate[];
    enter: GateMemberRow[];
    liqs: Liquidator[];
    markets: GateMarket[];
    positions: Array<{ mkt: string; status: string }>;
    vaults: Array<{ id?: string; status: string; vg?: string | null }>;
    requests: Array<{ type: string; status: string; target: string; payload: Record<string, unknown> }>;
  };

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

function req(type: string, payload: Record<string, unknown>, status = 'In Review'): { type: string; status: string; target: string; payload: Record<string, unknown> } {
  return { type, status, target: '', payload };
}

interface Row {
  open: string;
  cells: string[];
  cellHtml: string[];
}

function tbodyRows(html: string): Row[] {
  const body = html.slice(html.indexOf('<tbody>') + 7, html.indexOf('</tbody>'));
  return body
    .split('<tr')
    .slice(1)
    .map((r) => {
      const open = `<tr${r.slice(0, r.indexOf('>') + 1)}`;
      const cellHtml = r
        .split(/<td[^>]*>/)
        .slice(1)
        .map((c) => c.slice(0, c.lastIndexOf('</td>')));
      return { open, cells: cellHtml.map(text), cellHtml };
    });
}

function heads(html: string): string[] {
  const h = html.slice(html.indexOf('<thead>'), html.indexOf('</thead>'));
  return [...h.matchAll(/<th>(.*?)<\/th>/g)].map((m) => unesc(m[1] ?? ''));
}

function listCard(h: string): string {
  const i = h.indexOf('<section class="card gate-card">');
  return h.slice(i, h.indexOf('</section>', i) + 10);
}

function membersCard(h: string): string {
  const i = h.indexOf('<section class="card gate-members">');
  return i < 0 ? '' : h.slice(i, h.indexOf('</section>', i) + 10);
}

const C = { gate: 0, type: 1, addr: 2, members: 3, pf: 4, used: 5, sync: 6, basis: 7, status: 8, last: 9 };

function gateRow(h: string, name: string): Row {
  const r = tbodyRows(listCard(h)).find((x) => x.cells[C.gate]?.replace(/^▸ /, '') === name);
  if (!r) throw new Error(name);
  return r;
}

const EG = 'DAP Enter Gate 01';
const LG = 'DAP Liquidator Gate 01';
const VG = 'DAP Vault Gate 01';
const EG2 = { id: 'EG-02', kind: 'Enter', name: 'DAP Enter Gate 02', addr: '0x9b9b…0e02', st: 'Pending' };

// ---- 목록 카드 ----

test('AC1 AC2 EX1: 제목 Gates · 3, 행은 데이터 순서', () => {
  const h = gatesHtml(data(), undefined);
  assert.match(listCard(h), /<h2>Gates · 3<\/h2>/);
  assert.deepEqual(
    tbodyRows(listCard(h)).map((r) => r.cells[C.gate]?.replace(/^▸ /, '')),
    [EG, LG, VG],
  );
});

test('AC1 AC2 AC13 AC18 AC19 EX19: Registered가 아닌 게이트도 행으로 세고 Sync —, Status 중립 배지, 처음 선택은 EG-01', () => {
  const h = gatesHtml(data((d) => d.gates.push({ ...EG2 })), undefined);
  assert.match(listCard(h), /<h2>Gates · 4<\/h2>/);
  const rows = tbodyRows(listCard(h));
  assert.equal(rows.length, 4);
  const last = rows[3] as Row;
  assert.equal(last.cells[C.gate], 'DAP Enter Gate 02');
  assert.equal(last.cellHtml[C.sync], '—');
  assert.equal(last.cellHtml[C.status], '<span class="badge neu">Pending</span>');
  assert.match(membersCard(h), /<h2>Members · DAP Enter Gate 01<\/h2>/);
});

test('AC1: 제목 수는 fmt(n, 0)으로 천 단위 구분', () => {
  const h = gatesHtml(
    data((d) => {
      d.gates = Array.from({ length: 1234 }, (_, i) => ({ id: `G-${i}`, kind: 'Vault', name: `G${i}`, addr: `0x${i}`, st: 'Pending' }));
    }),
    undefined,
  );
  assert.match(listCard(h), /<h2>Gates · 1,234<\/h2>/);
});

test('AC3 EX12: [+ Register gate] 버튼과 표 아래 설명 문구', () => {
  const h = listCard(gatesHtml(data(), undefined));
  assert.match(h, /<div class="ch"><h2>Gates · 3<\/h2><button type="button" class="btn p" id="gate-register">\+ Register gate<\/button><\/div>/);
  const after = h.slice(h.indexOf('</table>'));
  assert.equal(
    text(after),
    'Click a gate to see and manage its members — each gate has its own on-chain list. STK fixes a gate into each market when creating it, so DAP does not pick a gate per market; market registration checks that both gates of the market are registered here. A vault gate is set on the vault by STK (Curator): DAP hands over the contract address and interface, and vault registration checks that the vault\'s gate is registered here. A gate used by any active, pending or open-position market, or by a registered vault, cannot be removed.',
  );
});

test('AC4 AC5: 헤더 10열, Gate · Type · Contract, 마지막 칸은 비어 있다', () => {
  const h = gatesHtml(data((d) => d.gates.push({ ...EG2 })), undefined);
  assert.deepEqual(heads(listCard(h)), ['Gate', 'Type', 'Contract', 'Members', 'Pending / Failed', 'Used by', 'Sync', 'Basis', 'Status', '']);
  assert.deepEqual(GATE_COLUMNS, heads(listCard(h)));
  const d = data((x) => x.gates.push({ ...EG2 }));
  for (const g of d.gates) {
    const r = gateRow(h, g.name);
    assert.equal(r.cells[C.type], g.kind);
    assert.equal(r.cells[C.addr], g.addr);
    assert.equal(r.cellHtml[C.last], '');
    assert.equal(r.cellHtml.length, 10);
  }
});

test('EX2: EG-01 행', () => {
  const r = gateRow(gatesHtml(data(), undefined), EG);
  assert.deepEqual(r.cells.slice(1), ['Enter', '0xe61a…07c1', '212', '2 / 1', '5 markets', 'Out of sync', BASIS_AUTO, 'Registered', '']);
  assert.equal(r.cellHtml[C.sync], '<span class="badge warn">Out of sync</span>');
  assert.equal(r.cellHtml[C.status], '<span class="badge ok">Registered</span>');
  assert.match(r.open, /class="[^"]*\bhl-warn\b/);
});

test('EX3: LG-01 행', () => {
  const r = gateRow(gatesHtml(data(), undefined), LG);
  assert.deepEqual(r.cells.slice(1), ['Liquidator', '0x1d0c…a4e2', '2', '0 / 0', '5 markets', 'Synced', BASIS_LIQ, 'Registered', '']);
  assert.equal(r.cellHtml[C.sync], '<span class="badge ok">Synced</span>');
  assert.doesNotMatch(r.open, /hl-warn/);
});

test('EX4: VG-01 행', () => {
  const r = gateRow(gatesHtml(data(), undefined), VG);
  assert.deepEqual(r.cells.slice(1), ['Vault', '0x5a7e…c310', '184', '0 / 0', '2 vaults', 'Synced', BASIS_AUTO, 'Registered', '']);
  assert.doesNotMatch(r.open, /hl-warn/);
});

// ---- 계산 ----

test('AC6 EX10 EX17: 자동 게이트 Members = base + Member 행 수, fmt(n, 0)', () => {
  const d = data();
  assert.equal(gateMembers(gate(d, 'EG-01'), d), 212);
  assert.equal(gateMembers(gate(d, 'VG-01'), d), 184);
  const d10 = data((x) => {
    for (const r of x.enter) if (!r.gate) r.st = 'Member';
  });
  assert.equal(gateMembers(gate(d10, 'EG-01'), d10), 215);
  const d17 = data((x) => {
    gate(x, 'EG-01').base = 1211;
  });
  assert.equal(gateRow(gatesHtml(d17, undefined), EG).cells[C.members], '1,212');
  const noBase = data((x) => {
    delete gate(x, 'EG-01').base;
  });
  assert.equal(gateMembers(gate(noBase, 'EG-01'), noBase), 1);
});

test('AC6 5.1: gate가 없거나 null · 빈 문자열인 행은 EG-01의 행', () => {
  assert.equal(rowGate({}), 'EG-01');
  assert.equal(rowGate({ gate: null }), 'EG-01');
  assert.equal(rowGate({ gate: '' }), 'EG-01');
  assert.equal(rowGate({ gate: 'VG-01' }), 'VG-01');
  const d = data((x) => {
    (x.enter[3] as GateMemberRow).gate = null;
    (x.enter[4] as GateMemberRow).gate = '';
  });
  assert.equal(gateMembers(gate(d, 'EG-01'), d), 211 + 2);
  assert.equal(gateMembers(gate(d, 'VG-01'), d), 182 + 1);
});

test('AC7 6장: Liquidator Members = liqs 중 Member 수(gate 무관), 청산자 0명이면 0', () => {
  const d = data((x) => {
    (x.liqs[1] as Liquidator).st = 'Removed';
    x.liqs.push({ n: 'C', addr: '0xc', st: 'Member', added: '', n30: 0, last: '—' });
    (x.liqs[2] as Liquidator & { gate?: string }).gate = 'LG-09';
  });
  assert.equal(gateMembers(gate(d, 'LG-01'), d), 2);
  const two = data((x) => x.gates.push({ id: 'LG-02', kind: 'Liquidator', name: 'L2', addr: '0xl2', st: 'Registered' }));
  assert.equal(gateMembers(gate(two, 'LG-02'), two), 2);
  const none = data((x) => {
    x.liqs = [];
  });
  assert.equal(gateRow(gatesHtml(none, undefined), LG).cells[C.members], '0');
});

test('AC8: Pending / Failed는 대소문자를 가리지 않는다', () => {
  const d = data((x) => {
    x.enter = [
      { inv: 'a', wallet: 'w', st: 'ADD PENDING', reason: '', req: '', chain: '' },
      { inv: 'b', wallet: 'w', st: 'removal Failed', reason: '', req: '', chain: '' },
      { inv: 'c', wallet: 'w', st: 'Pending failed', reason: '', req: '', chain: '' },
      { inv: 'd', wallet: 'w', st: 'Member', reason: '', req: '', chain: '' },
      { inv: 'e', wallet: 'w', st: 'Add pending', reason: '', req: '', chain: '', gate: 'VG-01' },
    ];
  });
  assert.equal(gatePendingFailed(gate(d, 'EG-01'), d), '2 / 2');
  assert.equal(gatePendingFailed(gate(d, 'VG-01'), d), '1 / 0');
});

test('AC9 EX16 EX20: Liquidator Pending / Failed는 liq_ 검토 중 요청 수 / 0, payload.gate 무관', () => {
  const d = data((x) => {
    x.requests.push(req('liq_remove', { addr: '0x77ab…e012', gate: 'LG-02' }));
    x.requests.push(req('liq_add', { addr: '0x1' }));
    x.requests.push(req('liq_add', { addr: '0x2' }, 'Approved'));
    x.requests.push(req('gate_register', { addr: '0x3' }));
    x.gates.push({ id: 'LG-02', kind: 'Liquidator', name: 'L2', addr: '0xl2', st: 'Registered' });
  });
  assert.equal(gatePendingFailed(gate(d, 'LG-01'), d), '2 / 0');
  assert.equal(gatePendingFailed(gate(d, 'LG-02'), d), '2 / 0');
  const d16 = data((x) => x.requests.push(req('liq_remove', { addr: '0x77ab…e012' })));
  assert.equal(gateRow(gatesHtml(d16, undefined), LG).cells[C.pf], '1 / 0');
});

test('AC10 EX8 5.1: Vault Used by — vg 없으면 DEF_VG, null이면 게이트 없음, Deactivated 제외', () => {
  assert.equal(vaultVg({}), '0x5a7e…c310');
  assert.equal(vaultVg({ vg: null }), null);
  const d8 = data((x) => {
    const v = (x.vaults as Array<{ id?: string; status: string }>).find((y) => y.id === 'VLT-002');
    if (v) v.status = 'Deactivated';
  });
  assert.equal(gateUseCount(gate(d8, 'VG-01'), d8), 1);
  assert.equal(gateRow(gatesHtml(d8, undefined), VG).cells[C.used], '1 vault');
  const dn = data((x) => {
    (x.vaults[0] as { vg?: string | null }).vg = null;
    (x.vaults[1] as { vg?: string | null }).vg = '0xother';
  });
  assert.equal(gateUseCount(gate(dn, 'VG-01'), dn), 0);
});

test('AC11 EX5 EX6 EX7: Enter · Liquidator Used by', () => {
  const d = data();
  assert.equal(gateUseCount(gate(d, 'EG-01'), d), 5);
  assert.equal(gateUseCount(gate(d, 'LG-01'), d), 5);
  const d6 = data((x) => x.requests.push(req('mkt_register', { id: 'MKT-0909' })));
  assert.equal(gateRow(gatesHtml(d6, undefined), EG).cells[C.used], '6 markets');
  assert.equal(gateRow(gatesHtml(d6, undefined), LG).cells[C.used], '6 markets');
  const d7 = data((x) => x.positions.push({ mkt: 'MKT-1031', status: 'Active' }));
  assert.equal(gateUseCount(gate(d7, 'EG-01'), d7), 6);
  assert.equal(gateUseCount(gate(d7, 'LG-01'), d7), 6);
});

test('AC11: eg · lg가 null · 빈 문자열이면 기본 주소, 다른 주소면 세지 않음', () => {
  const d = data((x) => {
    for (const m of x.markets) {
      m.eg = '0xnone';
      m.lg = '0xnone';
    }
    (x.markets.find((m) => m.id === 'MKT-T1231') as GateMarket).eg = null;
    (x.markets.find((m) => m.id === 'MKT-1120') as GateMarket).lg = '';
  });
  assert.equal(gateUseCount(gate(d, 'EG-01'), d), 1);
  assert.equal(gateUseCount(gate(d, 'LG-01'), d), 1);
  const g = { id: 'X', kind: 'Enter', name: 'x', addr: '0xnone', st: 'Registered' };
  assert.equal(gateUseCount(g, d), 5);
});

test('AC12: Used by 단위와 복수형, fmt', () => {
  assert.equal(useLabel({ kind: 'Vault' }, 1), '1 vault');
  assert.equal(useLabel({ kind: 'Vault' }, 0), '0 vaults');
  assert.equal(useLabel({ kind: 'Enter' }, 1), '1 market');
  assert.equal(useLabel({ kind: 'Liquidator' }, 2), '2 markets');
  assert.equal(useLabel({ kind: 'Enter' }, 1234), '1,234 markets');
});

test('AC13 AC14 AC15 AC16: Sync 판정', () => {
  const d = data();
  assert.equal(gateSync(gate(d, 'EG-01'), d.enter), 'Out of sync');
  assert.equal(gateSync(gate(d, 'VG-01'), d.enter), 'Synced');
  assert.equal(gateSync(gate(d, 'LG-01'), d.enter), 'Synced');
  assert.equal(gateSync({ ...gate(d, 'EG-01'), st: 'Pending' }, d.enter), '—');
  assert.equal(gateSync({ ...gate(d, 'LG-01'), st: 'Pending' }, d.enter), '—');
  const removed = data((x) => {
    for (const r of x.enter) if (!r.gate) r.st = 'Removed';
  });
  assert.equal(gateSync(gate(removed, 'EG-01'), removed.enter), 'Synced');
  const pendingOnly = data((x) => {
    x.enter = [{ inv: 'a', wallet: 'w', st: 'Add pending', reason: '', req: '', chain: '' }];
  });
  assert.equal(gateSync(gate(pendingOnly, 'EG-01'), pendingOnly.enter), 'Out of sync');
  // Liquidator는 명단 내용과 관계없이 Synced
  const liq = data((x) => {
    x.liqs = [{ n: 'a', addr: '0xa', st: 'Add pending', added: '', n30: 0, last: '' }];
    x.enter = x.enter.map((r) => ({ ...r, gate: 'LG-01' }));
  });
  assert.equal(gateSync(gate(liq, 'LG-01'), liq.enter), 'Synced');
});

test('AC14 AC15: Out of sync 배지와 행 경고 강조, Synced는 강조 없음, Pending Sync 값 없음', () => {
  const h = gatesHtml(data(), undefined);
  assert.ok(!/>Pending<\/span>/.test(gateRow(h, EG).cellHtml[C.sync] ?? ''));
  const h10 = gatesHtml(
    data((x) => {
      for (const r of x.enter) if (!r.gate) r.st = 'Member';
    }),
    undefined,
  );
  const r = gateRow(h10, EG);
  assert.equal(r.cellHtml[C.sync], '<span class="badge ok">Synced</span>');
  assert.doesNotMatch(r.open, /hl-warn/);
  assert.equal(r.cells[C.pf], '0 / 0');
  assert.equal(r.cells[C.members], '215');
});

test('AC17: Basis 문구', () => {
  const h = gatesHtml(data((x) => x.gates.push({ ...EG2, st: 'Registered' })), undefined);
  assert.equal(gateRow(h, EG).cells[C.basis], 'Auto · KYC · PC classification · POA · AML');
  assert.equal(gateRow(h, 'DAP Enter Gate 02').cells[C.basis], 'Auto · KYC · PC classification · POA · AML');
  assert.equal(gateRow(h, VG).cells[C.basis], 'Auto · KYC · PC classification · POA · AML');
  assert.equal(gateRow(h, LG).cells[C.basis], 'Approval · KYB + address designation letter');
});

test('AC18: Status 배지 Registered 정상, 그 밖 중립', () => {
  const h = gatesHtml(data((x) => x.gates.push({ ...EG2, st: 'Retired' })), undefined);
  assert.equal(gateRow(h, LG).cellHtml[C.status], '<span class="badge ok">Registered</span>');
  assert.equal(gateRow(h, 'DAP Enter Gate 02').cellHtml[C.status], '<span class="badge neu">Retired</span>');
});

// ---- 선택 ----

test('AC19 AC21 AC22: 선택 게이트 판정', () => {
  const d = data();
  assert.equal(selectedGate(d.gates, undefined)?.id, 'EG-01');
  assert.equal(selectedGate(d.gates, 'VG-01')?.id, 'VG-01');
  assert.equal(selectedGate(d.gates, 'NOPE')?.id, 'EG-01');
  const first = [{ ...EG2 }, ...d.gates];
  assert.equal(selectedGate(first, undefined)?.id, 'EG-01');
  assert.equal(selectedGate(first, 'EG-02')?.id, 'EG-02');
  assert.equal(selectedGate([{ ...EG2 }], undefined), undefined);
  assert.equal(selectedGate([{ ...EG2 }], 'NOPE'), undefined);
  assert.equal(selectedGate([], undefined), undefined);
  assert.equal(gateSelFromUi('VG-01'), 'VG-01');
  assert.equal(gateSelFromUi(undefined), undefined);
  assert.equal(gateSelFromUi(3), undefined);
});

test('AC21 AC22 6장: 없는 id는 첫 Registered, Registered가 없으면 명단 카드 없음', () => {
  assert.match(membersCard(gatesHtml(data(), 'NOPE')), /<h2>Members · DAP Enter Gate 01<\/h2>/);
  const only = data((x) => {
    x.gates = [{ ...EG2 }];
  });
  const h = gatesHtml(only, 'NOPE');
  assert.equal(membersCard(h), '');
  assert.equal(tbodyRows(listCard(h)).length, 1);
  assert.equal(gateRow(h, 'DAP Enter Gate 02').cellHtml[C.sync], '—');
  // 6장: 행을 누르면 그 게이트가 선택되어 명단 카드가 보이고 [Retry sync]는 비활성
  const sel = membersCard(gatesHtml(only, 'EG-02'));
  assert.match(sel, /<button type="button" class="btn p" id="gate-retry-sync" disabled>Retry sync<\/button> <span class="why">Not registered<\/span>/);
});

test('AC20: 선택 id에 따라 명단 카드가 그 게이트의 것 하나만 그려진다', () => {
  for (const [id, name] of [
    ['EG-01', EG],
    ['LG-01', LG],
    ['VG-01', VG],
  ] as const) {
    const h = gatesHtml(data(), id);
    assert.equal(h.split('class="card gate-members"').length - 1, 1);
    assert.match(membersCard(h), new RegExp(`<h2>Members · ${name}</h2>`));
  }
});

test('AC23 EX1 EX11: 선택 행에만 aria-selected="true", 선택 class, ▸ 글자. 경고 강조 class는 그대로', () => {
  const h = gatesHtml(data(), undefined);
  const rows = tbodyRows(listCard(h));
  const [eg, lg, vg] = rows as [Row, Row, Row];
  assert.match(eg.open, /aria-selected="true"/);
  assert.match(eg.open, /class="click hl-warn gate-sel"/);
  assert.ok(eg.cells[C.gate]?.startsWith('▸ '));
  assert.equal(eg.cellHtml[C.sync], '<span class="badge warn">Out of sync</span>');
  for (const r of [lg, vg]) {
    assert.doesNotMatch(r.open, /aria-selected/);
    assert.doesNotMatch(r.open, /class="[^"]*\bgate-sel\b/);
    assert.ok(!r.cells[C.gate]?.includes('▸'));
  }
  const h11 = tbodyRows(listCard(gatesHtml(data(), 'VG-01')));
  assert.deepEqual(
    h11.map((r) => r.cells[C.gate]?.startsWith('▸') ?? false),
    [false, false, true],
  );
  assert.deepEqual(
    h11.map((r) => /aria-selected="true"/.test(r.open)),
    [false, false, true],
  );
});

test('AC40 AC35: Gate 칸 이름은 Tab이 가는 링크(id gate-select-<id>)이고 행과 같은 선택 동작', () => {
  const h = gatesHtml(data(), undefined);
  for (const id of ['EG-01', 'LG-01', 'VG-01']) {
    const r = gateRow(h, gate(data(), id).name);
    assert.match(r.open, new RegExp(`data-action="gate-select" data-value="${id}"`));
    assert.match(r.cellHtml[C.gate] ?? '', new RegExp(`<a role="link" tabindex="0" class="gate-link" id="gate-select-${id}" data-action="gate-select" data-value="${id}">`));
  }
  assert.doesNotMatch(listCard(h), /<button[^>]*data-action/);
});

// ---- 자동 게이트 명단 카드 ----

test('AC24 AC25 AC38 EX1 EX9: EG-01 명단 카드 제목 줄과 [Retry sync] 활성', () => {
  const m = membersCard(gatesHtml(data(), undefined));
  assert.match(
    m,
    /<div class="ch"><h2>Members · DAP Enter Gate 01<\/h2><span class="gate-sync"><span class="l">Sync<\/span> <span class="badge warn">Out of sync<\/span><\/span><div class="acts"><button type="button" class="btn p" id="gate-retry-sync">Retry sync<\/button><\/div><\/div>/,
  );
  assert.ok(!m.includes('class="why"'));
});

test('AC25 AC38 EX10 EX11 EX14 EX21: [Retry sync] 비활성(disabled)과 이유 글자', () => {
  assert.equal(retryDisabledReason('Out of sync'), null);
  assert.equal(retryDisabledReason('Synced'), 'Synced');
  assert.equal(retryDisabledReason('—'), 'Not registered');
  const m11 = membersCard(gatesHtml(data(), 'VG-01'));
  assert.match(m11, /<span class="l">Sync<\/span> <span class="badge ok">Synced<\/span>/);
  assert.match(m11, /<button type="button" class="btn p" id="gate-retry-sync" disabled>Retry sync<\/button> <span class="why">Synced<\/span>/);
  const m10 = membersCard(
    gatesHtml(
      data((x) => {
        for (const r of x.enter) if (!r.gate) r.st = 'Member';
      }),
      undefined,
    ),
  );
  assert.match(m10, /id="gate-retry-sync" disabled>Retry sync<\/button> <span class="why">Synced<\/span>/);
  const m14 = membersCard(
    gatesHtml(
      data((x) => {
        gate(x, 'VG-01').initial = true;
      }),
      'VG-01',
    ),
  );
  assert.match(m14, /id="gate-retry-sync" disabled>Retry sync<\/button> <span class="why">Synced<\/span>/);
  const m21 = membersCard(gatesHtml(data((x) => x.gates.push({ ...EG2 })), 'EG-02'));
  assert.match(m21, /<h2>Members · DAP Enter Gate 02<\/h2><span class="gate-sync"><span class="l">Sync<\/span> —<\/span>/);
  assert.match(m21, /id="gate-retry-sync" disabled>Retry sync<\/button> <span class="why">Not registered<\/span>/);
  assert.equal(text(m21.slice(m21.indexOf('<tbody>'), m21.indexOf('</tbody>'))), 'No changes');
});

test('AC26 AC27 AC28 EX11 EX13 EX14: 설명 문구와 배너', () => {
  const eg = membersCard(gatesHtml(data(), 'EG-01'));
  assert.ok(eg.includes(`<p class="muted">${GATE_TEXT.enterDesc}</p>`));
  assert.equal(
    GATE_TEXT.enterDesc,
    'Auto-sync: an investor is added when the 4 KYC items are complete and removed when any one expires, fails or hits. The rule is the same for every Enter gate; each gate keeps its own on-chain list and sync status.',
  );
  assert.ok(!eg.includes('banner'));
  const vg = membersCard(gatesHtml(data(), 'VG-01'));
  assert.ok(
    vg.includes(
      '<p class="muted">Auto-sync: an investor is added when the 4 KYC items are complete — the same basis as the Enter gate. Vaults that use this gate check the list when shares are received (deposit) or sent. Each gate keeps its own on-chain list and sync status.</p>',
    ),
  );
  assert.ok(
    vg.includes('<div class="banner neu">Decision pending — when to remove a depositor. If this gate also guards sending shares, a removed depositor may be unable to withdraw.</div>'),
  );
  assert.ok(!vg.includes('banner warn'));
  const init = 'Initial load — every eligible investor is being added to this new gate. Retry sync once to push the remaining adds.';
  const vg14 = membersCard(gatesHtml(data((x) => void (gate(x, 'VG-01').initial = true)), 'VG-01'));
  assert.ok(vg14.includes('banner neu'));
  assert.ok(vg14.includes(`<div class="banner warn">${init}</div>`));
  const eg14 = membersCard(gatesHtml(data((x) => void (gate(x, 'EG-01').initial = true)), 'EG-01'));
  assert.ok(eg14.includes(`<div class="banner warn">${init}</div>`));
  assert.ok(!eg14.includes('banner neu'));
  const off = membersCard(gatesHtml(data((x) => void (gate(x, 'EG-01').initial = false)), 'EG-01'));
  assert.ok(!off.includes('banner'));
});

test('AC29 AC30 EX9: EG-01 명단 표 행, 배지, 강조', () => {
  const m = membersCard(gatesHtml(data(), undefined));
  assert.deepEqual(heads(m), [...MEMBER_COLUMNS]);
  assert.deepEqual(MEMBER_COLUMNS, ['Investor', 'Wallet', 'Status', 'Reason', 'Requested', 'On-chain']);
  const rows = tbodyRows(m);
  assert.deepEqual(
    rows.map((r) => [r.cells[0], r.cellHtml[2], r.open]),
    [
      ['INV-0201 · Investor B', '<span class="badge bad">Add failed</span>', '<tr class="hl-bad">'],
      ['INV-0240 · Investor D', '<span class="badge warn">Removal pending</span>', '<tr class="hl-warn">'],
      ['INV-L002 · Institution B', '<span class="badge warn">Removal pending</span>', '<tr class="hl-warn">'],
      ['INV-0233 · Investor C', '<span class="badge ok">Member</span>', '<tr>'],
    ],
  );
  assert.deepEqual(rows[3]?.cells, ['INV-0233 · Investor C', '0x1fe2…0b77', 'Member', '4 items complete', '10-30 09:00', '10-30 09:02']);
});

test('AC30: 배지 색조와 행 강조(failed 우선, 대소문자 무시)', () => {
  assert.equal(memberTone('Member'), 'ok');
  assert.equal(memberTone('Removed'), 'neu');
  assert.equal(memberTone('Add FAILED'), 'bad');
  assert.equal(memberTone('Removal pending'), 'warn');
  assert.equal(memberTone('Queued'), 'warn');
  assert.equal(memberRowClass('Pending failed'), 'hl-bad');
  assert.equal(memberRowClass('ADD PENDING'), 'hl-warn');
  assert.equal(memberRowClass('Member'), '');
  assert.equal(memberRowClass('Removed'), '');
  assert.equal(memberRowClass('Queued'), '');
});

test('AC29 AC31 EX11 EX17: VG-01 행과 표 아래 인원 문구', () => {
  const m = membersCard(gatesHtml(data(), 'VG-01'));
  assert.deepEqual(
    tbodyRows(m).map((r) => r.cells[0]),
    ['INV-0176 · Investor A', 'INV-0233 · Investor C'],
  );
  assert.ok(m.includes('<p class="muted">Showing recent changes and exceptions. 184 members in total.</p>'));
  assert.ok(membersCard(gatesHtml(data(), 'EG-01')).includes('Showing recent changes and exceptions. 212 members in total.'));
  const m17 = membersCard(gatesHtml(data((x) => void (gate(x, 'EG-01').base = 1211)), 'EG-01'));
  assert.ok(m17.includes('Showing recent changes and exceptions. 1,212 members in total.'));
});

test('6장: 자동 게이트 명단 행 0개 → 0 / 0, Synced, No changes, 전체 인원은 base', () => {
  const d = data((x) => {
    x.enter = [];
  });
  const h = gatesHtml(d, 'EG-01');
  const r = gateRow(h, EG);
  assert.equal(r.cells[C.pf], '0 / 0');
  assert.equal(r.cells[C.sync], 'Synced');
  assert.equal(r.cells[C.members], '211');
  const m = membersCard(h);
  assert.ok(m.includes('<td colspan="6" class="empty">No changes</td>'));
  assert.ok(m.includes('211 members in total.'));
});

// ---- Liquidator 명단 카드 ----

test('AC32 AC33 AC35 AC38 EX15: LG-01 명단 카드', () => {
  const m = membersCard(gatesHtml(data(), 'LG-01'));
  assert.match(
    m,
    /<div class="ch"><h2>Members · DAP Liquidator Gate 01<\/h2><span class="gate-sync"><span class="l">Sync<\/span> <span class="badge ok">Synced<\/span><\/span><div class="acts"><button type="button" class="btn" id="gate-add-liquidator">\+ Add liquidator<\/button><\/div><\/div>/,
  );
  assert.ok(m.includes(`<p class="muted">${GATE_TEXT.liqDesc}</p>`));
  assert.equal(
    GATE_TEXT.liqDesc,
    'Liquidators are added and removed per gate, so a liquidator can serve some gates and not others (for example, where an external issuer allows only named liquidators).',
  );
  assert.deepEqual(heads(m), [...LIQ_COLUMNS]);
  assert.deepEqual(LIQ_COLUMNS, ['Liquidator', 'Address', 'Status', 'Added', 'Liquidations (30d)', 'Last liquidation', '']);
  const rows = tbodyRows(m);
  assert.deepEqual(rows[0]?.cells, ['Liquidator A · SPV manager', '0x0c3e…19d4', 'Member', '2026-10-28', '3', '11-02 16:40', 'Remove']);
  assert.deepEqual(rows[1]?.cells, ['Liquidator B', '0x77ab…e012', 'Member', '2026-11-05', '0', '—', 'Remove']);
  assert.equal(rows[0]?.cellHtml[2], '<span class="badge ok">Member</span>');
  assert.equal(rows[0]?.cellHtml[6], '<button type="button" class="btn sm" id="liq-remove-1">Remove</button>');
  assert.equal(rows[1]?.cellHtml[6], '<button type="button" class="btn sm" id="liq-remove-2">Remove</button>');
  assert.ok(!m.includes('gate-retry-sync'));
  assert.ok(!m.includes('banner'));
});

test('AC33 EX16 EX20: 검토 중 해제 요청이 있는 청산자는 Removal pending, [Remove] 없음(payload.gate 무관)', () => {
  for (const payload of [{ addr: '0x77ab…e012' }, { addr: '0x77ab…e012', gate: 'LG-02' }]) {
    const m = membersCard(gatesHtml(data((x) => x.requests.push(req('liq_remove', payload))), 'LG-01'));
    const rows = tbodyRows(m);
    assert.equal(rows[0]?.cellHtml[2], '<span class="badge ok">Member</span>');
    assert.equal(rows[0]?.cellHtml[6], '<button type="button" class="btn sm" id="liq-remove-1">Remove</button>');
    assert.equal(rows[1]?.cellHtml[2], '<span class="badge warn">Removal pending</span>');
    assert.equal(rows[1]?.cellHtml[6], '');
    assert.ok(m.includes(GATE_TEXT.liqDesc));
  }
  const reqs = [req('liq_remove', { addr: '0x1' }), req('liq_remove', { addr: '0x2' }, 'Approved'), req('liq_add', { addr: '0x3' })];
  assert.equal(liqRemovalPending({ addr: '0x1' }, reqs), true);
  assert.equal(liqRemovalPending({ addr: '0x2' }, reqs), false);
  assert.equal(liqRemovalPending({ addr: '0x3' }, reqs), false);
});

test('AC33: Member가 아닌 청산자는 중립 배지이고 [Remove]가 없다. 행 순번 id', () => {
  const m = membersCard(
    gatesHtml(
      data((x) => {
        (x.liqs[0] as Liquidator).st = 'Removed';
      }),
      'LG-01',
    ),
  );
  const rows = tbodyRows(m);
  assert.equal(rows[0]?.cellHtml[2], '<span class="badge neu">Removed</span>');
  assert.equal(rows[0]?.cellHtml[6], '');
  assert.equal(rows[1]?.cellHtml[6], '<button type="button" class="btn sm" id="liq-remove-2">Remove</button>');
});

test('AC32 6장: 청산자가 없으면 No liquidators in this gate, Liquidator 게이트가 둘이면 같은 명단', () => {
  const none = membersCard(gatesHtml(data((x) => void (x.liqs = [])), 'LG-01'));
  assert.ok(none.includes('<td colspan="7" class="empty">No liquidators in this gate</td>'));
  const two = data((x) => {
    x.gates.push({ id: 'LG-02', kind: 'Liquidator', name: 'DAP Liquidator Gate 02', addr: '0xl2', st: 'Registered' });
    (x.liqs[1] as Liquidator & { gate?: string }).gate = 'LG-02';
  });
  const a = tbodyRows(membersCard(gatesHtml(two, 'LG-01'))).map((r) => r.cells);
  const b = tbodyRows(membersCard(gatesHtml(two, 'LG-02'))).map((r) => r.cells);
  assert.deepEqual(a, b);
  assert.equal(a.length, 2);
});

// ---- 그 밖 ----

test('AC35: 컨트롤 id와 겹치지 않음', () => {
  assert.deepEqual(GATE_IDS, { register: 'gate-register', retry: 'gate-retry-sync', addLiq: 'gate-add-liquidator' });
  for (const sel of ['EG-01', 'LG-01']) {
    const h = marketsHtml({ data: data(), tab: 'Gates', filter: defaultMktFilter(), gate: sel });
    const ids = [...h.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length);
    assert.ok(ids.includes('gate-register'));
    assert.ok(ids.includes('gate-select-EG-01') && ids.includes('gate-select-LG-01') && ids.includes('gate-select-VG-01'));
    assert.ok(ids.includes(sel === 'LG-01' ? 'gate-add-liquidator' : 'gate-retry-sync'));
  }
});

test('AC34: 네 버튼에는 동작이 달려 있지 않고 숨기거나 비활성으로 두지 않는다', () => {
  const eg = gatesHtml(data(), 'EG-01');
  const lg = gatesHtml(data(), 'LG-01');
  for (const b of [
    /<button[^>]*id="gate-register"[^>]*>/.exec(eg)?.[0],
    /<button[^>]*id="gate-retry-sync"[^>]*>/.exec(eg)?.[0],
    /<button[^>]*id="gate-add-liquidator"[^>]*>/.exec(lg)?.[0],
    /<button[^>]*id="liq-remove-1"[^>]*>/.exec(lg)?.[0],
  ]) {
    assert.ok(b);
    assert.ok(!b.includes('data-action'));
    assert.ok(!b.includes('disabled'));
    assert.ok(!b.includes('hidden'));
    assert.ok(!b.includes('data-modal'));
  }
});

test('AC36: 역할 입력이 없다(같은 데이터면 같은 HTML)', () => {
  assert.equal(gatesHtml.length, 2);
  assert.equal(gatesHtml(data(), 'LG-01'), gatesHtml(data(), 'LG-01'));
});

test('AC39 EX18: gates가 빈 목록', () => {
  const h = gatesHtml(data((x) => void (x.gates = [])), undefined);
  assert.match(h, /<h2>Gates · 0<\/h2>/);
  assert.deepEqual(heads(listCard(h)), [...GATE_COLUMNS]);
  assert.ok(h.includes('<td colspan="10" class="empty">No results</td>'));
  assert.equal(membersCard(h), '');
});

test('6장: 데이터 값은 이스케이프한다', () => {
  const h = gatesHtml(
    data((x) => {
      gate(x, 'EG-01').name = '<b>&"';
      (x.enter[0] as GateMemberRow).inv = '<i>';
      (x.enter[0] as GateMemberRow).reason = 'a&b';
    }),
    'EG-01',
  );
  assert.ok(!h.includes('<b>&"'));
  assert.ok(h.includes('&lt;b&gt;&amp;&quot;'));
  assert.ok(h.includes('&lt;i&gt;'));
  assert.ok(h.includes('a&amp;b'));
});

test('AC3 R1: Markets 화면 Gates 탭은 머리 · 탭 줄 뒤에 목록 카드와 명단 카드', () => {
  const h = marketsHtml({ data: data(), tab: 'Gates', filter: defaultMktFilter() });
  const head = h.indexOf('class="tabs"');
  const list = h.indexOf('class="card gate-card"');
  const mem = h.indexOf('class="card gate-members"');
  assert.ok(head >= 0 && head < list && list < mem);
  assert.match(h, /<h2>Members · DAP Enter Gate 01<\/h2>/);
  const sel = marketsHtml({ data: data(), tab: 'Gates', filter: defaultMktFilter(), gate: 'VG-01' });
  assert.match(sel, /<h2>Members · DAP Vault Gate 01<\/h2>/);
  const md: MktData = data();
  const noGates = marketsHtml({ data: md, tab: 'Markets', filter: defaultMktFilter() });
  assert.ok(!noGates.includes('gate-card'));
});

test('5.2: 예시 데이터 EG-01 base 211, initial 없음', () => {
  const eg = SAMPLE.gates.find((g) => g.id === 'EG-01') as Gate;
  assert.equal(eg.base, 211);
  for (const g of SAMPLE.gates as readonly Gate[]) assert.equal(g.initial, undefined);
});

test('AC11: Active 마켓은 Active 포지션이 없어도 세고, Active가 아닌 포지션은 세지 않는다', () => {
  const d = data((x) => {
    x.positions = x.positions.map((p) => ({ ...p, status: 'Repaid' }));
  });
  assert.equal(gateUseCount(gate(d, 'EG-01'), d), 5);
  const matured = data((x) => {
    x.positions = [{ mkt: 'MKT-1031', status: 'Repaid' }];
  });
  assert.equal(gateUseCount(gate(matured, 'EG-01'), matured), 5);
});

test('AC14 AC23: 목록 행 여는 태그(class, aria-selected, 동작)', () => {
  const h = gatesHtml(data(), undefined);
  assert.deepEqual(
    tbodyRows(listCard(h)).map((r) => r.open),
    [
      '<tr class="click hl-warn gate-sel" aria-selected="true" data-action="gate-select" data-value="EG-01">',
      '<tr class="click" data-action="gate-select" data-value="LG-01">',
      '<tr class="click" data-action="gate-select" data-value="VG-01">',
    ],
  );
  const v = tbodyRows(listCard(gatesHtml(data(), 'VG-01'))).map((r) => r.open);
  assert.equal(v[0], '<tr class="click hl-warn" data-action="gate-select" data-value="EG-01">');
  assert.equal(v[2], '<tr class="click gate-sel" aria-selected="true" data-action="gate-select" data-value="VG-01">');
  for (const sel of ['EG-01', 'LG-01']) {
    const all = gatesHtml(data(), sel);
    assert.equal(all.split('<tr').length, all.split('</tr>').length);
  }
});

test('AC26 AC27 AC28: Enter 카드는 설명 바로 뒤에 표, Vault 카드는 결정 대기 배너 바로 뒤에 표', () => {
  const eg = membersCard(gatesHtml(data(), 'EG-01'));
  assert.ok(eg.includes(`${GATE_TEXT.enterDesc}</p><div class="table-wrap">`));
  const vg = membersCard(gatesHtml(data(), 'VG-01'));
  assert.ok(vg.includes(`${GATE_TEXT.vaultDesc}</p><div class="banner neu">${GATE_TEXT.decision}</div><div class="table-wrap">`));
});

test('AC39 5.1: Markets 화면에 Gates 탭 목록이 없는 데이터를 주면 빈 목록으로 본다', () => {
  const md: MktData = data();
  const bare: MktData = { ...md };
  for (const k of ['gates', 'enter', 'liqs', 'vaults']) delete (bare as unknown as Record<string, unknown>)[k];
  const h = marketsHtml({ data: bare, tab: 'Gates', filter: defaultMktFilter() });
  assert.match(h, /<h2>Gates · 0<\/h2>/);
  assert.ok(h.includes('<td colspan="10" class="empty">No results</td>'));
  assert.ok(!h.includes('gate-members'));
});

test('EX2 EX3 EX4 EX15: Markets 화면 Gates 탭은 전체 데이터(gates · enter · liqs · vaults)로 그린다', () => {
  const h = marketsHtml({ data: data(), tab: 'Gates', filter: defaultMktFilter(), gate: 'LG-01' });
  assert.deepEqual(gateRow(h, EG).cells.slice(3, 7), ['212', '2 / 1', '5 markets', 'Out of sync']);
  assert.deepEqual(gateRow(h, VG).cells.slice(3, 6), ['184', '0 / 0', '2 vaults']);
  assert.equal(tbodyRows(membersCard(h)).length, 2);
});
