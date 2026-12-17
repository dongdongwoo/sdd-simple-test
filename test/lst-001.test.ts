// LST-001 Lending Settings 조회 단위 테스트. 화면 HTML 문자열과 settingsCheck를 검사한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE } from '../web/data/sample.ts';
import type { LstCollat, LstData, LstGlobals, LstHist, LstMarket, LstRequest, LstWallet, SettingsPayload, SettingsState } from '../web/lib/settings.ts';
import { settingsCheck } from '../web/lib/settings.ts';
import { LST_ACTIONS, LST_IDS, settingsHtml } from '../web/views/settings.ts';

const unesc = (s: string): string =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = (s: string): string => unesc(s.replace(/<[^>]+>/g, ''));

/** 테스트에서 값을 바꿀 수 있는 데이터 모양. */
interface MutData {
  collat: LstCollat[];
  markets: LstMarket[];
  requests: LstRequest[];
  globals: LstGlobals;
  treasury: LstWallet[];
  setHist: LstHist[];
  limits: Record<string, number>;
}

function data(patch: (d: MutData) => void = () => undefined): MutData {
  const d = structuredClone(SAMPLE) as unknown as MutData;
  patch(d);
  return d;
}

function state(d: MutData = data()): SettingsState {
  return { globals: d.globals, limits: d.limits, treasury: d.treasury, markets: d.markets };
}

const html = (d: LstData = data()): string => settingsHtml(d);

/** 카드(section) HTML. 제목 h2 글자로 찾는다. */
function card(h: string, title: string): string {
  const parts = h.split('<section').slice(1).map((s) => `<section${s.slice(0, s.indexOf('</section>'))}</section>`);
  const found = parts.find((p) => text(/<h2>(.*?)<\/h2>/.exec(p)?.[1] ?? '').startsWith(title));
  if (!found) throw new Error(`카드 없음 ${title}`);
  return found;
}

function heads(cardHtml: string): string[] {
  return [...cardHtml.matchAll(/<th>(.*?)<\/th>/g)].map((m) => unesc(m[1] ?? ''));
}

interface Row {
  cells: string[];
  cellHtml: string[];
}

function rows(cardHtml: string): Row[] {
  const body = cardHtml.slice(cardHtml.indexOf('<tbody>') + 7, cardHtml.indexOf('</tbody>'));
  return body
    .split('<tr')
    .slice(1)
    .filter((r) => !r.includes('class="empty"'))
    .map((r) => {
      const cellHtml = r.split('<td').slice(1).map((c) => c.slice(c.indexOf('>') + 1, c.lastIndexOf('</td>')));
      return { cells: cellHtml.map(text), cellHtml };
    });
}

function collatRow(h: string, a: string): Row {
  const r = rows(card(h, 'Approved collateral')).find((x) => x.cells[0] === a);
  if (!r) throw new Error(`행 없음 ${a}`);
  return r;
}

function banners(h: string): string[] {
  return [...h.matchAll(/<div class="banner info">(.*?)<\/div>/g)].map((m) => unesc(m[1] ?? ''));
}

function kv(cardHtml: string, label: string): string {
  const m = new RegExp(`<span class="k">${label}</span><span class="v">(.*?)</span></div>`).exec(cardHtml);
  if (!m) throw new Error(`kv 없음 ${label}`);
  return text(m[1] ?? '');
}

/** 화면에서 데이터 값이 아닌 고정 마크업의 태그 수. */
const tagCount = (h: string): number => (h.match(/<[a-zA-Z]/g) ?? []).length;

// ---- 머리, 배너 ----

test('AC1: h1 Lending Settings, Request change 버튼 1개', () => {
  const h = html();
  assert.equal(text(/<h1[^>]*>(.*?)<\/h1>/.exec(h)?.[1] ?? ''), 'Lending Settings');
  const btns = [...h.matchAll(/<button[^>]*>(.*?)<\/button>/g)].filter((m) => text(m[1] ?? '') === 'Request change');
  assert.equal(btns.length, 1);
});

test('AC2: Request change 버튼은 고정 id와 연결 동작 이름만 갖는다(모달은 LST-002)', () => {
  const h = html();
  assert.match(h, new RegExp(`<button type="button" class="btn p" id="${LST_IDS.request}" data-action="${LST_ACTIONS.request}">Request change</button>`));
});

test('AC3 EX1: SAMPLE 배너 1개와 글자', () => {
  assert.deepEqual(banners(html()), ['Pending REQ-L-0012 · ACRED Alert 2 52% → 50% — only ACRED LTV steps is locked until it is resolved']);
});

test('AC3 EX2: 대기 settings 요청 2건이면 배열 순서대로 배너 2개', () => {
  const d = data((x) => {
    x.requests.push({ id: 'REQ-L-0013', type: 'settings', target: 'Fees', summary: 'Borrower Fee 0.50% → 0.60%', status: 'In Review' });
  });
  const b = banners(html(d));
  assert.equal(b.length, 2);
  assert.ok(b[0]?.startsWith('Pending REQ-L-0012 · '));
  assert.equal(b[1], 'Pending REQ-L-0013 · Borrower Fee 0.50% → 0.60% — only Fees is locked until it is resolved');
});

test('AC4 EX3: settings 요청이 In Review가 아니면 배너 없음', () => {
  const d = data((x) => {
    const r = x.requests[0];
    if (r) r.status = 'Approved';
  });
  assert.deepEqual(banners(html(d)), []);
  assert.doesNotMatch(html(d), /class="banner/);
});

test('AC4 EX4: settings가 아닌 유형의 대기 요청으로는 배너를 만들지 않는다', () => {
  const d = data((x) => {
    x.requests.push({ id: 'REQ-L-0014', type: 'collat_add', target: 'tMSFT', summary: 'Add tMSFT', status: 'In Review' });
  });
  assert.deepEqual(banners(html(d)), banners(html()));
  assert.equal(banners(html(d)).length, 1);
});

test('AC5: 배너를 뺀 화면은 그 요청이 대기 중이 아닐 때와 같다(별도 잠금 표시 없음)', () => {
  const pending = html();
  const none = html(
    data((x) => {
      const r = x.requests[0];
      if (r) r.status = 'Approved';
    }),
  );
  assert.equal(pending.replace(/<div class="banner info">.*?<\/div>/g, ''), none);
});

// ---- 승인 담보 ----

test('AC6 EX8: 카드 제목, 머리 8칸, 행 순서', () => {
  const c = card(html(), 'Approved collateral');
  assert.match(c, /<h2>Approved collateral<\/h2>/);
  assert.deepEqual(heads(c), ['Collateral', 'Issuer type', 'Max Borrow LTV', 'Alert 1 LTV', 'Alert 2 LTV', 'Markets', 'Status', '']);
  assert.deepEqual(
    rows(c).map((r) => r.cells[0]),
    ['ACRED', 'BUIDL', 'tAAPL'],
  );
  assert.ok(rows(c).every((r) => r.cells.length === 8));
});

test('AC6: collat 순서를 바꾸면 행 순서도 따른다', () => {
  const d = data((x) => x.collat.reverse());
  assert.deepEqual(
    rows(card(html(d), 'Approved collateral')).map((r) => r.cells[0]),
    ['tAAPL', 'BUIDL', 'ACRED'],
  );
});

test('AC6: collat이 빈 배열이면 머리 8칸과 표 부품의 빈 표시', () => {
  const c = card(html(data((x) => (x.collat = []))), 'Approved collateral');
  assert.equal(heads(c).length, 8);
  assert.equal(rows(c).length, 0);
  assert.match(c, /<td colspan="8" class="empty">/);
});

test('AC7: + Add collateral 버튼 1개가 카드 머리에 있고 연결 동작 이름만 갖는다', () => {
  const c = card(html(), 'Approved collateral');
  const head = /<div class="ch">(.*?)<\/div>/.exec(c)?.[1] ?? '';
  assert.match(head, new RegExp(`<button type="button" class="btn" id="${LST_IDS.addCollat}" data-action="${LST_ACTIONS.addCollat}">\\+ Add collateral</button>`));
  assert.equal((html().match(/>\+ Add collateral</g) ?? []).length, 1);
});

test('AC8 AC9 AC10 AC11 AC13 EX5 EX6 EX7: SAMPLE 각 행', () => {
  const h = html();
  const expect: Record<string, string[]> = {
    ACRED: ['ACRED', 'DAP-issued', '40%', '45%', '52%', '4 · lowest LLTV 55%', 'Approved', 'Remove'],
    BUIDL: ['BUIDL', 'External · Securitize', '35%', '40%', '46%', '1 · lowest LLTV 50%', 'Approved', 'Remove'],
    tAAPL: ['tAAPL', 'DAP-issued', '40%', '45%', '50%', '1 · lowest LLTV 55%', 'Approved', 'Remove'],
  };
  for (const [a, cells] of Object.entries(expect)) {
    const r = collatRow(h, a);
    assert.deepEqual(r.cells, cells, a);
    assert.match(r.cellHtml[6] ?? '', /<span class="badge ok">Approved<\/span>/);
    assert.match(r.cellHtml[7] ?? '', new RegExp(`<button [^>]*data-action="${LST_ACTIONS.remove}" data-value="${a}">Remove</button>`));
  }
});

test('AC9: issuer가 없으면 Issuer type은 type만', () => {
  const d = data((x) => {
    const c = x.collat[1];
    if (c) delete c.issuer;
  });
  assert.equal(collatRow(html(d), 'BUIDL').cells[1], 'External');
});

test('AC10 EX10: LTV 단계는 자릿수를 바꾸지 않는다', () => {
  const d = data((x) => {
    const c = x.collat[0];
    if (c) {
      c.max = 40.5;
      c.a1 = 45.25;
      c.a2 = 52.125;
    }
  });
  assert.deepEqual(collatRow(html(d), 'ACRED').cells.slice(2, 5), ['40.5%', '45.25%', '52.125%']);
});

test('AC11 EX9: Active 마켓이 없으면 Markets 칸 0', () => {
  const d = data((x) => {
    const m = x.markets.find((y) => y.col === 'tAAPL' && y.status === 'Active');
    if (m) m.status = 'Unregistered';
  });
  assert.equal(collatRow(html(d), 'tAAPL').cells[5], '0');
});

test('AC11: Unregistered 마켓은 세지 않고 최솟값에서도 뺀다, 저장된 status만 본다', () => {
  const d = data((x) => {
    x.markets = [
      { col: 'ACRED', lltv: 70, status: 'Active' },
      { col: 'ACRED', lltv: 30, status: 'Unregistered' },
      { col: 'ACRED', lltv: 62, status: 'Active' },
      { col: 'BUIDL', lltv: 10, status: 'Active' },
      { col: 'ACRED', lltv: 20, status: 'Pending' },
    ];
  });
  assert.equal(collatRow(html(d), 'ACRED').cells[5], '2 · lowest LLTV 62%');
});

test('AC12 EX11: 제거 대기 요청이 있으면 Removal pending warn 배지, 8번째 칸 비어 있음', () => {
  const base = html();
  const d = data((x) => {
    x.requests.push({ id: 'REQ-L-0015', type: 'collat_remove', target: 'BUIDL', summary: 'Remove BUIDL', payload: { a: 'BUIDL' }, status: 'In Review' });
  });
  const h = html(d);
  const r = collatRow(h, 'BUIDL');
  assert.match(r.cellHtml[6] ?? '', /^<span class="badge warn">Removal pending<\/span>$/);
  assert.equal(r.cellHtml[7], '');
  assert.deepEqual(collatRow(h, 'ACRED'), collatRow(base, 'ACRED'));
  assert.deepEqual(collatRow(h, 'tAAPL'), collatRow(base, 'tAAPL'));
});

test('AC12: 제거 요청이 In Review가 아니거나 다른 담보면 영향이 없다', () => {
  const d = data((x) => {
    x.requests.push({ id: 'R1', type: 'collat_remove', target: 'BUIDL', summary: 's', payload: { a: 'BUIDL' }, status: 'Rejected' });
    x.requests.push({ id: 'R2', type: 'collat_remove', target: 'tMSFT', summary: 's', payload: { a: 'tMSFT' }, status: 'In Review' });
    x.requests.push({ id: 'R3', type: 'settings', target: 'BUIDL', summary: 's', payload: { a: 'BUIDL' }, status: 'Approved' });
  });
  assert.deepEqual(collatRow(html(d), 'BUIDL'), collatRow(html(), 'BUIDL'));
});

test('AC13 EX12: status가 Approved가 아니면 warn 배지, 8번째 칸 비어 있음', () => {
  const d = data((x) => {
    const c = x.collat[2];
    if (c) c.status = 'Suspended';
  });
  const r = collatRow(html(d), 'tAAPL');
  assert.match(r.cellHtml[6] ?? '', /^<span class="badge warn">Suspended<\/span>$/);
  assert.equal(r.cellHtml[7], '');
});

// ---- Fees ----

test('AC14: Fees 카드 제목, 머리 4열, 행 2개 고정 글자', () => {
  const c = card(html(), 'Fees');
  assert.match(c, /<h2>Fees<\/h2>/);
  assert.deepEqual(heads(c), ['Fee', 'Rate', 'Charged on', 'Paid by']);
  const r = rows(c);
  assert.equal(r.length, 2);
  assert.deepEqual(r.map((x) => [x.cells[0], x.cells[2], x.cells[3]]), [
    ['Borrower Fee (arrangement)', 'Borrow amount · deducted from proceeds at take', 'Borrower'],
    ['Lender Fee', 'Fixed interest of the taken amount · at take', 'LP (LP Console offers) · Earn vaults excluded'],
  ]);
});

const rates = (d: LstData): string[] => rows(card(html(d), 'Fees')).map((r) => r.cells[1] ?? '');

test('AC15 EX13: SAMPLE Rate 칸', () => {
  assert.deepEqual(rates(data()), ['0.50%', '0.00% · not charged for now']);
});

test('AC15 EX14: lenderFee가 0이 아니면 not charged 문구가 없다', () => {
  assert.deepEqual(rates(data((x) => (x.globals.lenderFee = 0.1))), ['0.50%', '0.10%']);
});

test('AC15: 천 단위 구분 fmt 형식', () => {
  assert.deepEqual(rates(data((x) => (x.globals.fee = 1234.5))), ['1,234.50%', '0.00% · not charged for now']);
});

const FEE_NOTE =
  'Borrower Fee is taken in the same take transaction by the Morpho bundle fee (MidnightBundlesV2) and sent to the fee recipient — example: 10,000 lent → borrower receives 9,950, DAP 50 at 0.50%. Lender Fee starts at 0% and is kept so it can be switched on later; Earn vaults are never charged.';

function feeNote(h: string): string {
  const c = card(h, 'Fees');
  const after = c.slice(c.indexOf('</table>'));
  return text(/<p[^>]*>(.*?)<\/p>/.exec(after)?.[1] ?? '');
}

test('AC16 EX36: Fees 표 아래 설명 문구는 고정이다', () => {
  assert.equal(feeNote(html()), FEE_NOTE);
  assert.equal(
    feeNote(
      html(
        data((x) => {
          x.globals.fee = 0.6;
          x.globals.lenderFee = 1;
        }),
      ),
    ),
    FEE_NOTE,
  );
});

test('AC17 EX15: Fee recipient와 Wallet', () => {
  const c = card(html(), 'Fees');
  assert.equal(kv(c, 'Fee recipient'), '0x7d1e…a930');
  assert.equal(kv(c, 'Wallet'), 'DAP Fee Wallet 1 · BitGo');
});

test('AC17 EX16: 맞는 지갑이 없으면 Wallet —', () => {
  const c = card(html(data((x) => (x.globals.feeTo = '0x9999…0000'))), 'Fees');
  assert.equal(kv(c, 'Fee recipient'), '0x9999…0000');
  assert.equal(kv(c, 'Wallet'), '—');
});

test('AC17 EX28: 앞 6자만 같으면 등록 지갑이 아니다', () => {
  const c = card(html(data((x) => (x.globals.feeTo = '0x7d1e…0000'))), 'Fees');
  assert.equal(kv(c, 'Fee recipient'), '0x7d1e…0000');
  assert.equal(kv(c, 'Wallet'), '—');
});

test('AC17: 대소문자 무시, feeTo 앞뒤 공백 제거로 비교하고 Fee recipient는 글자 그대로', () => {
  const c = card(html(data((x) => (x.globals.feeTo = '  0x51AB…0E77 '))), 'Fees');
  assert.equal(kv(c, 'Fee recipient'), '  0x51AB…0E77 ');
  assert.equal(kv(c, 'Wallet'), 'DAP Fee Wallet 2 · BitGo');
});

test('AC17: 같은 주소의 지갑이 여럿이면 첫 지갑', () => {
  const d = data((x) => x.treasury.push({ addr: '0x7D1E…A930', label: 'Second' }));
  assert.equal(kv(card(html(d), 'Fees'), 'Wallet'), 'DAP Fee Wallet 1 · BitGo');
});

// ---- Minimums ----

test('AC18 EX17: Minimums', () => {
  const c = card(html(), 'Minimums');
  assert.match(c, /<h2>Minimums<\/h2>/);
  assert.equal(kv(c, 'Min Borrow Amount'), '1,000 USDC');
  assert.equal(kv(c, 'Min Lend Amount'), '10,000 USDC');
});

// ---- Change history ----

test('AC19 EX18: Change history 제목, 머리 7열, 행 순서와 칸', () => {
  const c = card(html(), 'Change history');
  assert.match(c, /<h2>Change history · 3<\/h2>/);
  assert.deepEqual(heads(c), ['Approved', 'Request', 'Item', 'Change', 'Requested by', 'Approved by', 'Applies from']);
  const r = rows(c);
  assert.deepEqual(r[0]?.cells, ['11-14 16:05', 'REQ-L-0011', 'Minimums', 'Min Lend Amount 5,000 USDC → 10,000 USDC', 'Ops Lee', 'Sara Kim', 'LP offers posted after 11-14 16:05']);
  assert.deepEqual(
    r.map((x) => x.cells[1]),
    ['REQ-L-0011', 'REQ-L-0009', 'REQ-L-0006'],
  );
  for (const [i, h] of SAMPLE.setHist.entries()) assert.deepEqual(r[i]?.cells, [h.at, h.id, h.item, h.chg, h.by, h.ap, h.from]);
});

test('AC20 EX19: setHist가 비면 제목 · 0과 빈 표 문구', () => {
  const c = card(html(data((x) => (x.setHist = []))), 'Change history');
  assert.match(c, /<h2>Change history · 0<\/h2>/);
  assert.match(c, /<td colspan="7" class="empty">No approved changes yet<\/td>/);
});

test('AC21: 이력 표 아래 문구', () => {
  const c = card(html(), 'Change history');
  const after = c.slice(c.indexOf('</table>'));
  assert.equal(
    text(/<p[^>]*>(.*?)<\/p>/.exec(after)?.[1] ?? ''),
    'Approved changes to collateral, LTV steps, fees, minimums and limits. Pending and rejected requests are in Approvals › Lending.',
  );
});

// ---- settingsCheck ----

test('AC22: 결과는 [문자열, 불리언] 배열이고 payload와 state를 바꾸지 않는다', () => {
  const st = state();
  const before = structuredClone(st);
  const payloads: SettingsPayload[] = [
    { kind: 'collat', a: 'ACRED', max: 40, a1: 45, a2: 50 },
    { kind: 'fees', g: { fee: 5, feeTo: '0x51ab…0e77' } },
    { kind: 'mins', g: { minLend: 0 } },
    { kind: 'fees' },
    { kind: 'mins' },
  ];
  for (const p of payloads) {
    const pb = structuredClone(p);
    const out = settingsCheck(p, st);
    assert.ok(out.length > 0);
    for (const it of out) {
      assert.equal(it.length, 2);
      assert.equal(typeof it[0], 'string');
      assert.equal(typeof it[1], 'boolean');
    }
    assert.deepEqual(p, pb);
  }
  assert.deepEqual(st, before);
});

test('AC22: g가 없거나 일부만 있으면 없는 항목은 현재 globals로 검사한다', () => {
  const st = state(data((x) => (x.globals.lenderFee = 6)));
  assert.deepEqual(settingsCheck({ kind: 'fees' }, st)[0], ['Fee rates are between 0% and 5%', false]);
  assert.deepEqual(settingsCheck({ kind: 'fees', g: { fee: 1 } }, st)[0], ['Fee rates are between 0% and 5%', false]);
  assert.deepEqual(settingsCheck({ kind: 'fees', g: { lenderFee: 1 } }, st)[0], ['Fee rates are between 0% and 5%', true]);
  const st2 = state(data((x) => (x.globals.minBorrow = 0)));
  assert.deepEqual(settingsCheck({ kind: 'mins' }, st2), [['Minimums are positive', false]]);
  assert.deepEqual(settingsCheck({ kind: 'mins', g: { minBorrow: 1 } }, st2), [['Minimums are positive', true]]);
});

test('AC23 AC33 EX21: 순서 통과', () => {
  assert.deepEqual(settingsCheck({ kind: 'collat', a: 'ACRED', max: 40, a1: 45, a2: 50 }, state()), [['Max Borrow 40% < Alert 1 45% < Alert 2 50% < lowest LLTV 55%', true]]);
});

test('AC23 AC33 EX22: a2가 가장 낮은 LLTV와 같으면 실패', () => {
  assert.deepEqual(settingsCheck({ kind: 'collat', a: 'BUIDL', max: 35, a1: 40, a2: 50 }, state()), [['Max Borrow 35% < Alert 1 40% < Alert 2 50% < lowest LLTV 50%', false]]);
});

test('AC23 AC33 EX23: 단계가 같으면 실패', () => {
  assert.deepEqual(settingsCheck({ kind: 'collat', a: 'ACRED', max: 45, a1: 45, a2: 50 }, state()), [['Max Borrow 45% < Alert 1 45% < Alert 2 50% < lowest LLTV 55%', false]]);
  assert.equal(settingsCheck({ kind: 'collat', a: 'ACRED', max: 40, a1: 50, a2: 50 }, state())[0]?.[1], false);
  assert.equal(settingsCheck({ kind: 'collat', a: 'ACRED', max: 41, a1: 40, a2: 50 }, state())[0]?.[1], false);
});

test('AC23 AC33 EX24: Active 마켓이 없으면 minL 100', () => {
  assert.deepEqual(settingsCheck({ kind: 'collat', a: 'tMSFT', max: 40, a1: 45, a2: 60 }, state()), [['Max Borrow 40% < Alert 1 45% < Alert 2 60% < lowest LLTV 100%', true]]);
});

test('AC23: minL은 Active 마켓만 본다(Unregistered 제외)', () => {
  const st = state(
    data((x) => {
      x.markets = [
        { col: 'ACRED', lltv: 30, status: 'Unregistered' },
        { col: 'ACRED', lltv: 70, status: 'Active' },
        { col: 'ACRED', lltv: 60, status: 'Active' },
      ];
    }),
  );
  assert.deepEqual(settingsCheck({ kind: 'collat', a: 'ACRED', max: 40, a1: 45, a2: 50 }, st), [['Max Borrow 40% < Alert 1 45% < Alert 2 50% < lowest LLTV 60%', true]]);
});

test('AC24 AC25 AC22 EX25: 요율 경계 5 통과, 등록 지갑', () => {
  assert.deepEqual(settingsCheck({ kind: 'fees', g: { fee: 5 } }, state()), [
    ['Fee rates are between 0% and 5%', true],
    ['Fee recipient is a registered DAP fee wallet (DAP Fee Wallet 1 · BitGo)', true],
  ]);
});

test('AC24 AC25 EX26: 5 초과 실패, 등록되지 않은 지갑 실패', () => {
  assert.deepEqual(settingsCheck({ kind: 'fees', g: { fee: 5.01, feeTo: '0x1234…abcd' } }, state()), [
    ['Fee rates are between 0% and 5%', false],
    ['Fee recipient is not a registered DAP fee wallet', false],
  ]);
});

test('AC24 AC25 EX27: 음수 실패, 대소문자 무시로 지갑 일치', () => {
  assert.deepEqual(settingsCheck({ kind: 'fees', g: { lenderFee: -0.1, feeTo: '0x51AB…0e77' } }, state()), [
    ['Fee rates are between 0% and 5%', false],
    ['Fee recipient is a registered DAP fee wallet (DAP Fee Wallet 2 · BitGo)', true],
  ]);
});

test('AC24: 요율 경계 0 통과', () => {
  assert.equal(settingsCheck({ kind: 'fees', g: { fee: 0, lenderFee: 0 } }, state())[0]?.[1], true);
  assert.equal(settingsCheck({ kind: 'fees', g: { fee: 0, lenderFee: 5 } }, state())[0]?.[1], true);
  assert.equal(settingsCheck({ kind: 'fees', g: { fee: -0.01 } }, state())[0]?.[1], false);
  assert.equal(settingsCheck({ kind: 'fees', g: { lenderFee: 5.01 } }, state())[0]?.[1], false);
});

test('AC25 EX29: 앞 6자만 같은 주소는 등록 지갑이 아니다', () => {
  assert.deepEqual(settingsCheck({ kind: 'fees', g: { feeTo: '0x7d1e…0000' } }, state()), [
    ['Fee rates are between 0% and 5%', true],
    ['Fee recipient is not a registered DAP fee wallet', false],
  ]);
});

test('AC25: feeTo 앞뒤 공백을 지우고 비교한다', () => {
  assert.deepEqual(settingsCheck({ kind: 'fees', g: { feeTo: ' 0x7D1E…A930  ' } }, state())[1], [
    'Fee recipient is a registered DAP fee wallet (DAP Fee Wallet 1 · BitGo)',
    true,
  ]);
});

test('AC26 AC27 EX30: 최소 금액 0이면 실패, 원소 1개', () => {
  assert.deepEqual(settingsCheck({ kind: 'mins', g: { minLend: 0 } }, state()), [['Minimums are positive', false]]);
  assert.deepEqual(settingsCheck({ kind: 'mins', g: { minBorrow: -1 } }, state()), [['Minimums are positive', false]]);
});

test('AC26 AC27 EX31: limits와 관계없이 원소 1개', () => {
  assert.deepEqual(settingsCheck({ kind: 'mins', g: { minBorrow: 2000 } }, state()), [['Minimums are positive', true]]);
  const small = state(data((x) => (x.limits = { ap: 1, dp: 1, mc: 1, pt: 1, pd: 1 })));
  assert.deepEqual(settingsCheck({ kind: 'mins', g: { minBorrow: 2000 } }, small), [['Minimums are positive', true]]);
  const { limits: _limits, ...noLimits } = state();
  assert.deepEqual(settingsCheck({ kind: 'mins', g: { minBorrow: 2000 } }, noLimits), [['Minimums are positive', true]]);
});

test('AC27: state.limits를 읽지 않는다', () => {
  const st = state();
  const trap: SettingsState = {
    ...st,
    get limits(): unknown {
      throw new Error('limits를 읽었다');
    },
  };
  assert.deepEqual(settingsCheck({ kind: 'mins', g: { minBorrow: 2000 } }, trap), [['Minimums are positive', true]]);
});

test('AC23 AC32 EX32: 순서는 맞지만 범위를 벗어나면 순서 원소 뒤에 실패 원소 1개', () => {
  assert.deepEqual(settingsCheck({ kind: 'collat', a: 'ACRED', max: -5, a1: 0, a2: 1 }, state()), [
    ['Max Borrow -5% < Alert 1 0% < Alert 2 1% < lowest LLTV 55%', true],
    ['LTV steps are between 0% and 100%', false],
  ]);
});

test('AC23 AC32 EX33: 100이면 범위 밖', () => {
  assert.deepEqual(settingsCheck({ kind: 'collat', a: 'tMSFT', max: 40, a1: 45, a2: 100 }, state()), [
    ['Max Borrow 40% < Alert 1 45% < Alert 2 100% < lowest LLTV 100%', false],
    ['LTV steps are between 0% and 100%', false],
  ]);
});

test('AC32: 각 단계 하나만 범위를 벗어나도 원소 2개, 여러 개여도 범위 원소는 1개', () => {
  const st = state();
  const cases: Array<[number, number, number]> = [
    [0, 45, 50],
    [40, 100, 101],
    [40, 45, 100],
    [-1, 0, 100],
  ];
  for (const [max, a1, a2] of cases) {
    const out = settingsCheck({ kind: 'collat', a: 'tMSFT', max, a1, a2 }, st);
    assert.equal(out.length, 2, `${max},${a1},${a2}`);
    assert.deepEqual(out[1], ['LTV steps are between 0% and 100%', false]);
  }
});

test('AC33: 경계 바로 안쪽 값은 범위 원소가 없다', () => {
  assert.deepEqual(settingsCheck({ kind: 'collat', a: 'tMSFT', max: 0.01, a1: 50, a2: 99.99 }, state()), [
    ['Max Borrow 0.01% < Alert 1 50% < Alert 2 99.99% < lowest LLTV 100%', true],
  ]);
});

// ---- 이스케이프, 2단계, 강조 ----

test('AC28 EX20: 이력 Item 값의 특수 문자는 글자 그대로, 새 요소 없음', () => {
  const base = html();
  const d = data((x) => {
    const h = x.setHist[0];
    if (h) h.item = 'A<B>&C';
  });
  const h = html(d);
  assert.equal(rows(card(h, 'Change history'))[0]?.cells[2], 'A<B>&C');
  assert.equal(tagCount(h), tagCount(base));
});

/** 화면에 넣는 데이터 값을 모두 `v`로 시작하는 글자로 바꾼 데이터(AC28). 숫자 자리도 글자로 둔다. */
function tainted(v: string): MutData {
  return data((x) => {
    x.collat = [
      { a: `${v}a`, type: `${v}t`, issuer: `${v}i`, max: `${v}1` as unknown as number, a1: `${v}2` as unknown as number, a2: `${v}3` as unknown as number, status: 'Approved' },
      { a: 'B', type: 'T', issuer: '', max: 1, a1: 2, a2: 3, status: `${v}s` },
    ];
    x.markets = [{ col: `${v}a`, lltv: `${v}9` as unknown as number, status: 'Active' }];
    x.requests = [{ id: `${v}id`, type: 'settings', target: `${v}tg`, summary: `${v}sum`, status: 'In Review' }];
    const g = x.globals as unknown as Record<string, unknown>;
    for (const k of ['fee', 'lenderFee', 'feeTo', 'minBorrow', 'minLend']) g[k] = `${v}${k}`;
    x.treasury = [{ addr: `${v}feeTo`, label: `${v}lb` }];
    x.setHist = [{ at: `${v}at`, id: `${v}hid`, item: `${v}it`, chg: `${v}ch`, by: `${v}by`, ap: `${v}ap`, from: `${v}fr` }];
  });
}

test('AC28: 화면에 넣는 모든 데이터 값의 특수 문자를 이스케이프한다', () => {
  const X = `<i>"'&`;
  const plain = html(tainted('p'));
  const h = html(tainted(X));
  assert.equal(tagCount(h), tagCount(plain));
  assert.doesNotMatch(h, /<i>/);
  const c = collatRow(h, `${X}a`);
  assert.equal(c.cells[1], `${X}t · ${X}i`);
  assert.deepEqual(c.cells.slice(2, 5), [`${X}1%`, `${X}2%`, `${X}3%`]);
  assert.equal(collatRow(h, 'B').cells[6], `${X}s`);
  assert.equal(banners(h)[0], `Pending ${X}id · ${X}sum — only ${X}tg is locked until it is resolved`);
  assert.equal(kv(card(h, 'Fees'), 'Fee recipient'), `${X}feeTo`);
  assert.equal(kv(card(h, 'Fees'), 'Wallet'), `${X}lb`);
  assert.deepEqual(rows(card(h, 'Change history'))[0]?.cells, [`${X}at`, `${X}hid`, `${X}it`, `${X}ch`, `${X}by`, `${X}ap`, `${X}fr`]);
});

test('AC28: globals 숫자 칸에 문자열이 와도 요소가 생기지 않는다', () => {
  const d = data((x) => {
    const g = x.globals as unknown as Record<string, unknown>;
    g['fee'] = '<i>';
    g['lenderFee'] = '<i>';
    g['minBorrow'] = '<i>';
    g['minLend'] = '<i>';
  });
  assert.doesNotMatch(html(d), /<i>/);
});

test('AC29: Borrow limits 카드 글자가 없다', () => {
  const t = text(html());
  for (const s of ['Borrow limits', 'Platform outstanding', 'Platform daily new']) assert.ok(!t.includes(s), s);
});

test('AC30: 승인 대기 배너는 배너 부품의 info 색조', () => {
  assert.match(html(), /<div class="banner info">Pending REQ-L-0012 /);
});

test('AC31: 굵게와 고정폭 class', () => {
  const h = html();
  for (const a of ['ACRED', 'BUIDL', 'tAAPL']) assert.match(h, new RegExp(`<td class="b">${a}</td>`));
  assert.match(h, /<td class="b">Borrower Fee \(arrangement\)<\/td>/);
  assert.match(h, /<td class="b">Lender Fee<\/td>/);
  for (const x of SAMPLE.setHist) {
    assert.match(h, new RegExp(`<td class="mono">${x.id}</td><td class="b">${x.item}</td>`));
  }
  assert.match(h, /<span class="k">Fee recipient<\/span><span class="v"><span class="mono">0x7d1e…a930<\/span><\/span>/);
});

// ---- 표시 반올림 ----

test('AC34 EX34: -0은 0과 같은 글자', () => {
  const d = data((x) => {
    x.globals.lenderFee = -0;
    x.globals.minBorrow = -0;
  });
  assert.deepEqual(rates(d), ['0.50%', '0.00% · not charged for now']);
  assert.equal(kv(card(html(d), 'Minimums'), 'Min Borrow Amount'), '0 USDC');
});

test('AC34: fee와 minLend의 -0도 0으로 보인다', () => {
  const d = data((x) => {
    x.globals.fee = -0;
    x.globals.minLend = -0;
  });
  assert.equal(rates(d)[0], '0.00%');
  assert.equal(kv(card(html(d), 'Minimums'), 'Min Lend Amount'), '0 USDC');
});

test('AC35 EX35: fmt 반올림 그대로(절반은 0에서 먼 쪽)', () => {
  const d = data((x) => {
    x.globals.fee = 0.125;
    x.globals.minLend = 1000.5;
  });
  assert.equal(rates(d)[0], '0.13%');
  assert.equal(kv(card(html(d), 'Minimums'), 'Min Lend Amount'), '1,001 USDC');
});

test('AC35: lenderFee와 minBorrow도 fmt 반올림', () => {
  const d = data((x) => {
    x.globals.lenderFee = 0.004;
    x.globals.minBorrow = 999.4;
  });
  assert.equal(rates(d)[1], '0.00%');
  assert.equal(kv(card(html(d), 'Minimums'), 'Min Borrow Amount'), '999 USDC');
});
