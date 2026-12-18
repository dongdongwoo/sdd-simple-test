// EARN-002 Earn › Vault 토글 단위 테스트. 토글 계산(끄기 반영, 켜기 요청, 동시 변경 거절)과 모달·목록·상세 HTML을 검사한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { REASONS, ROLES } from '../web/data/sample.ts';
import { createState } from '../web/lib/state.ts';
import type { AppState, RoleKey } from '../web/lib/state.ts';
import { defaultDepositorFilter } from '../web/lib/vault.ts';
import { defaultFilter } from '../web/lib/earn.ts';
import type { EarnFilter } from '../web/lib/earn.ts';
import {
  TOGGLE_TEXT,
  applyToggleOff,
  normalizeOnReason,
  offBanner,
  offReason,
  offTitle,
  offToast,
  onTitle,
  submitToggleOn,
  toggleLabel,
  toggleTarget,
  toggleValue,
} from '../web/lib/vaultToggle.ts';
import type { ToggleKind } from '../web/lib/vaultToggle.ts';
import { TOGGLE_ACTIONS, TOGGLE_IDS, offModalBody, onModalBody } from '../web/views/vaultToggle.ts';
import { reasonModalBody } from '../web/views/components.ts';
import { earnHtml, earnResultsHtml } from '../web/views/earn.ts';
import { vaultHtml } from '../web/views/vault.ts';

/** 기준 시각 2026-11-17 08:00 UTC에서 경과 0 → "11-17 08:00". */
const NOW = 0;
const AT = '11-17 08:00';

const unesc = (s: string): string =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = (s: string): string => unesc(s.replace(/<[^>]+>/g, ''));

function vault(st: AppState, id: string): { id: string; name: string; newDep: boolean; exposed: boolean; status: string } {
  const v = st.data.vaults.find((x) => x.id === id);
  if (!v) throw new Error(`볼트 ${id} 없음`);
  return v;
}

function events(st: AppState, id: string): string[][] | undefined {
  return (st.data.vaultEvents as Record<string, string[][] | undefined>)[id];
}

/** 볼트 값, 요청, seq, 감사 기록, 볼트 이력의 사진. */
function snap(st: AppState): string {
  return JSON.stringify([st.data.vaults, st.data.requests, st.data.seq, st.data.audit, st.data.vaultEvents]);
}

function lock(st: AppState, target: string, type = 'settings'): void {
  const base = st.data.requests[0];
  if (!base) throw new Error('예시 요청 없음');
  st.data.requests.unshift({ ...base, id: 'REQ-X', type, target, status: 'In Review' });
}

function listHtml(st: AppState, filter: EarnFilter = defaultFilter()): string {
  return earnResultsHtml({ vaults: st.data.vaults, requests: st.data.requests, filter });
}

function detailHtml(st: AppState, id = 'VLT-001'): string {
  const d = st.data;
  return vaultHtml({ id, vaults: d.vaults, depositors: d.depositors, gates: d.gates, requests: d.requests, tab: 'Overview', filter: defaultDepositorFilter() });
}

/** 목록에서 그 id 스위치 태그와 같은 칸 글자. */
function switchOf(html: string, id: string): { tag: string; cell: string } {
  const re = new RegExp(`<td class="c-sw" data-action="noop">(<button[^>]* id="${id}"[^>]*>[^<]*</button>)(.*?)</td>`);
  const m = re.exec(html);
  if (!m) throw new Error(`스위치 ${id} 없음`);
  return { tag: m[1] ?? '', cell: text((m[1] ?? '') + (m[2] ?? '')) };
}

function detailButton(html: string, id: string): { tag: string; label: string; after: string } {
  const m = new RegExp(`(<button[^>]* id="${id}"[^>]*>)([^<]*)</button>( <span class="why">[^<]*</span>)?`).exec(html);
  if (!m) throw new Error(`버튼 ${id} 없음`);
  return { tag: m[1] ?? '', label: m[2] ?? '', after: text(m[3] ?? '') };
}

// ---- R1: 방향 ----

test('AC1 AC2 AC28 R1: 토글 방향은 현재 값(true면 끄기, false면 켜기)이고, 잠기지 않은 볼트만 모달 대상이다', () => {
  const st = createState();
  const v = vault(st, 'VLT-001');
  assert.equal(toggleValue(v, 'vdep'), true);
  assert.equal(toggleValue(v, 'vexp'), true);
  v.newDep = false;
  assert.equal(toggleValue(v, 'vdep'), false);
  assert.equal(toggleValue(v, 'vexp'), true);
  v.exposed = false;
  v.newDep = true;
  assert.equal(toggleValue(v, 'vexp'), false);
  assert.equal(toggleTarget(st, 'VLT-001'), v);
  lock(st, 'VLT-002');
  assert.equal(toggleTarget(st, 'VLT-002'), undefined);
  // AC28: 다른 볼트는 잠기지 않는다
  assert.equal(toggleTarget(st, 'VLT-001'), v);
  assert.equal(toggleTarget(st, 'VLT-999'), undefined);
});

// ---- R2: 상세 버튼 글자 ----

test('AC5 EX1 EX6 R2: 상세 버튼 글자는 exposed, newDep 네 조합마다 규칙대로', () => {
  for (const exposed of [true, false]) {
    for (const newDep of [true, false]) {
      const st = createState();
      Object.assign(vault(st, 'VLT-001'), { exposed, newDep });
      const html = detailHtml(st);
      assert.equal(detailButton(html, 'vault-exposed').label, exposed ? 'Exposed OFF' : 'Exposed ON');
      assert.equal(detailButton(html, 'vault-newdep').label, newDep ? 'Close to new deposits' : 'Reopen');
    }
  }
  const st = createState();
  for (const id of ['VLT-001', 'VLT-002']) {
    const html = detailHtml(st, id);
    assert.equal(detailButton(html, 'vault-exposed').label, 'Exposed OFF');
    assert.equal(detailButton(html, 'vault-newdep').label, 'Close to new deposits');
    assert.doesNotMatch(detailButton(html, 'vault-exposed').tag, /disabled/);
  }
});

test('AC6 AC32 EX13: 상세에서 끄기 반영 뒤 다시 그리면 버튼 글자는 켜기 쪽이고 머리 표시가 바뀐 값을 따른다', () => {
  const st = createState();
  assert.equal(applyToggleOff(st, 'VLT-001', 'vdep', 'Protocol incident', NOW).kind, 'applied');
  let html = detailHtml(st);
  assert.equal(detailButton(html, 'vault-newdep').label, 'Reopen');
  assert.equal(detailButton(html, 'vault-exposed').label, 'Exposed OFF');
  const badges = (h: string): string[] => Array.from((/<div class="ph-title">(.*?)<\/div>/.exec(h)?.[1] ?? '').matchAll(/<span class="badge \w+">(.*?)<\/span>/g), (m) => m[1] ?? '');
  assert.deepEqual(badges(html), ['Closed to New Deposits', 'Exposed']);
  assert.equal(applyToggleOff(st, 'VLT-001', 'vexp', 'Other', NOW).kind, 'applied');
  html = detailHtml(st);
  assert.equal(detailButton(html, 'vault-exposed').label, 'Exposed ON');
  assert.deepEqual(badges(html), ['Closed to New Deposits', 'Hidden']);
});

// ---- R3: 끄기 모달 ----

test('AC7 AC8 EX2 EX3: 끄기 모달 제목과 경고 배너 문구', () => {
  assert.equal(offTitle('vdep'), 'Close to new deposits');
  assert.equal(offTitle('vexp'), 'Exposed OFF');
  assert.equal(offBanner('vdep', 'Hanwha Earn Vault'), 'New deposits to Hanwha Earn Vault stop now. Withdrawals stay open.');
  assert.equal(offBanner('vexp', 'Hanwha Earn Vault II'), 'Hanwha Earn Vault II is removed from the customer app now. Existing depositors can still view and withdraw.');
  assert.ok(offModalBody('vdep', 'Hanwha Earn Vault').startsWith('<div class="banner warn">New deposits to Hanwha Earn Vault stop now. Withdrawals stay open.</div>'));
});

test('AC9 AC42 EX2: Reason code는 REASONS 6개 순서, 기본 첫 항목, 필수 표시. Memo는 placeholder, 빈 값, maxlength 500', () => {
  const html = offModalBody('vexp', 'X');
  const sel = /<select id="rcode"[^>]*>(.*?)<\/select>/.exec(html)?.[1] ?? '';
  assert.deepEqual(Array.from(sel.matchAll(/<option value="([^"]*)"/g), (m) => m[1]), [...REASONS]);
  assert.equal(REASONS.length, 6);
  assert.deepEqual(Array.from(sel.matchAll(/<option value="([^"]*)" selected>/g), (m) => m[1]), ['Protocol incident']);
  assert.match(html, /<label for="rcode">Reason code <span class="req">\*<\/span><\/label>/);
  assert.match(html, /<input type="text" id="rmemo" placeholder="Shown in the audit log" maxlength="500">/);
  assert.doesNotMatch(html, /id="rmemo"[^>]* value=/);
  assert.match(html, /data-modal="cancel">Cancel<\/button><button type="button" class="btn p" data-modal="apply">Apply now<\/button>/);
});

test('AC46: 다른 화면이 여는 FND-001 사유 모달의 rmemo에는 maxlength가 없다', () => {
  const html = reasonModalBody('Resend the last notice.');
  assert.match(html, /<input type="text" id="rmemo" placeholder="Shown in the audit log">/);
  assert.doesNotMatch(html, /maxlength/);
});

// ---- R4: 끄기 반영 ----

test('AC11 AC13 AC15 AC16 AC17 EX4: New deposits 끄기, Memo 없음', () => {
  const st = createState();
  const before = structuredClone(st.data.vaults);
  const r = applyToggleOff(st, 'VLT-001', 'vdep', offReason('Protocol incident', ''), NOW);
  assert.deepEqual(r, { kind: 'applied', toast: 'New deposits OFF applied' });
  const v = vault(st, 'VLT-001');
  assert.deepEqual(v, { ...before[0], newDep: false, status: 'Closed to New Deposits' });
  assert.equal(v.exposed, true);
  assert.deepEqual(st.data.vaults[1], before[1]);
  assert.deepEqual(st.data.audit, [{ at: AT, who: 'Ops Lee', role: 'Ops · requester', action: 'New deposits OFF', target: 'VLT-001', reason: 'Protocol incident' }]);
  const ev = events(st, 'VLT-001') ?? [];
  assert.equal(ev.length, 5);
  assert.deepEqual(ev[0], [AT, 'Admin', 'New deposits OFF', 'Protocol incident']);
  assert.deepEqual(events(st, 'VLT-002'), []);
  assert.equal(st.data.requests.length, 1);
  assert.equal(st.data.seq.req, 13);
});

test('AC12 AC14 AC15 AC16 AC17 EX5: Exposed 끄기, Memo 있음', () => {
  const st = createState();
  const before = structuredClone(vault(st, 'VLT-002'));
  const r = applyToggleOff(st, 'VLT-002', 'vexp', offReason('Curator issue', 'Cap breach'), NOW);
  assert.deepEqual(r, { kind: 'applied', toast: 'Exposed OFF applied' });
  assert.deepEqual(vault(st, 'VLT-002'), { ...before, exposed: false });
  assert.equal(vault(st, 'VLT-002').newDep, true);
  assert.equal(vault(st, 'VLT-002').status, 'Active');
  assert.equal(st.data.audit.length, 1);
  assert.deepEqual(
    { action: st.data.audit[0]?.action, target: st.data.audit[0]?.target, reason: st.data.audit[0]?.reason },
    { action: 'Exposed OFF', target: 'VLT-002', reason: 'Curator issue · Cap breach' },
  );
  assert.deepEqual(events(st, 'VLT-002'), [[AT, 'Admin', 'Exposed OFF', 'Curator issue · Cap breach']]);
  assert.equal(offToast('vexp'), 'Exposed OFF applied');
});

test('AC13 AC14 EX14 EX15 R12: 사유 문자열은 Memo의 앞뒤 공백(trim 기준)을 빼고, 공백뿐이면 Reason code 그대로', () => {
  assert.equal(offReason('Protocol incident', ''), 'Protocol incident');
  assert.equal(offReason('Protocol incident', '   '), 'Protocol incident');
  assert.equal(offReason('Other', '\u3000\u00a0\t '), 'Other');
  assert.equal(offReason('Curator issue', '  Cap breach  '), 'Curator issue · Cap breach');
  assert.equal(offReason('Curator issue', ' a  b '), 'Curator issue · a  b');
  const st = createState();
  applyToggleOff(st, 'VLT-002', 'vexp', offReason('Curator issue', '  Cap breach  '), NOW);
  assert.equal(st.data.audit[0]?.reason, 'Curator issue · Cap breach');
  assert.equal(events(st, 'VLT-002')?.[0]?.[3], 'Curator issue · Cap breach');
});

test('AC16 5.1: vaultEvents에 볼트 키가 없으면 새 목록을 만든다', () => {
  const st = createState();
  delete (st.data.vaultEvents as Record<string, unknown>)['VLT-002'];
  applyToggleOff(st, 'VLT-002', 'vdep', 'Other', NOW);
  assert.deepEqual(events(st, 'VLT-002'), [[AT, 'Admin', 'New deposits OFF', 'Other']]);
});

test('AC18: 필터가 All일 때 끄기 반영 뒤 목록은 그 볼트만 꺼진 스위치와 바뀐 Status를 보인다', () => {
  const st = createState();
  const before = listHtml(st);
  const row2 = (h: string): string => /<tr[^>]*data-value="VLT-002">.*?<\/tr>/.exec(h)?.[0] ?? '';
  applyToggleOff(st, 'VLT-001', 'vdep', 'Other', NOW);
  const html = listHtml(st);
  assert.match(switchOf(html, 'vdep-VLT-001').tag, /aria-checked="false"/);
  assert.equal(switchOf(html, 'vdep-VLT-001').cell, 'Off');
  assert.equal(switchOf(html, 'vexp-VLT-001').cell, 'On');
  assert.match(html, /<span class="badge warn">Closed to New Deposits<\/span>/);
  assert.equal(row2(html), row2(before));
});

test('AC41: Status·Exposed 필터가 걸린 채 끄기를 반영하면 다시 그린 목록에서 맞지 않는 행이 빠진다', () => {
  const st = createState();
  const f: EarnFilter = { q: 'Hanwha', cur: 'All', st: ['Active'], ex: 'On' };
  assert.match(listHtml(st, f), /Vaults · 2/);
  applyToggleOff(st, 'VLT-001', 'vdep', 'Other', NOW);
  let html = listHtml(st, f);
  assert.match(html, /Vaults · 1/);
  assert.doesNotMatch(html, /data-value="VLT-001"/);
  applyToggleOff(st, 'VLT-002', 'vexp', 'Other', NOW);
  html = listHtml(st, f);
  assert.match(html, /Vaults · 0/);
  const full = earnHtml({ vaults: st.data.vaults, requests: st.data.requests, filter: f });
  assert.match(full, /id="eq" value="Hanwha"/);
  assert.match(full, /id="est-active" value="Active"[^>]* checked/);
});

// ---- R5, R6: 켜기 요청 ----

test('AC19 AC42: 켜기 모달 제목과 본문(필수 빈 입력, maxlength 500, Cancel, Submit for approval)', () => {
  assert.equal(onTitle('vdep'), 'Reopen new deposits');
  assert.equal(onTitle('vexp'), 'Exposed ON');
  const html = onModalBody();
  assert.match(html, /<label for="rs">Why it is safe to re-enable <span class="req">\*<\/span><\/label>/);
  assert.match(html, /<textarea id="rs" rows="4" maxlength="500" required><\/textarea>/);
  assert.match(html, /data-modal="cancel">Cancel<\/button>/);
  assert.match(html, /<button type="button" class="btn p" id="rs-submit" data-action="vault-toggle-submit">Submit for approval<\/button>/);
});

test('AC20 EX7 R5: 입력이 비었거나 trim 공백(U+3000, NBSP, 줄바꿈 포함)뿐이면 invalid, 아무것도 바뀌지 않는다', () => {
  for (const raw of ['', '   ', '\u3000', '\u00a0', '\n\r\n\t', ' \u3000\u00a0\n ']) {
    const st = createState();
    applyToggleOff(st, 'VLT-001', 'vdep', 'Protocol incident', NOW);
    const before = snap(st);
    assert.deepEqual(submitToggleOn(st, 'VLT-001', 'vdep', raw, NOW), { kind: 'invalid' }, JSON.stringify(raw));
    assert.equal(snap(st), before);
    assert.equal(st.data.seq.req, 13);
    assert.equal(st.data.requests.length, 1);
  }
  assert.equal(TOGGLE_TEXT.empty, 'Enter a reason');
});

test('AC22 AC23 AC24 EX8: New deposits 켜기 요청', () => {
  const st = createState();
  applyToggleOff(st, 'VLT-001', 'vdep', 'Protocol incident', NOW);
  const vBefore = structuredClone(st.data.vaults);
  const evBefore = structuredClone(st.data.vaultEvents);
  const r = submitToggleOn(st, 'VLT-001', 'vdep', ' Incident resolved ', NOW);
  assert.deepEqual(r, { kind: 'created', id: 'REQ-L-0013' });
  assert.equal(st.data.requests.length, 2);
  const summary = 'Hanwha Earn Vault · New deposits ON · Incident resolved';
  assert.deepEqual(st.data.requests[0], {
    id: 'REQ-L-0013',
    type: 'toggle_on',
    target: 'VLT-001',
    summary,
    payload: { kind: 'vdep', id: 'VLT-001' },
    by: 'ops',
    at: AT,
    status: 'In Review',
  });
  assert.equal(st.data.seq.req, 14);
  assert.equal(st.data.audit.length, 2);
  assert.deepEqual(st.data.audit[0], { at: AT, who: 'Ops Lee', role: 'Ops · requester', action: 'Request created · Re-enable', target: 'VLT-001', reason: summary });
  assert.deepEqual(st.data.vaults, vBefore);
  assert.deepEqual(st.data.vaultEvents, evBefore);
  assert.equal(vault(st, 'VLT-001').newDep, false);
});

test('AC22 AC24 EX11: Exposed 켜기 요청(payload kind vexp)', () => {
  const st = createState();
  applyToggleOff(st, 'VLT-002', 'vexp', offReason('Curator issue', 'Cap breach'), NOW);
  const r = submitToggleOn(st, 'VLT-002', 'vexp', 'Curator fixed', NOW);
  assert.deepEqual(r, { kind: 'created', id: 'REQ-L-0013' });
  const q = st.data.requests[0];
  assert.equal(q?.type, 'toggle_on');
  assert.equal(q?.target, 'VLT-002');
  assert.equal(q?.summary, 'Hanwha Earn Vault II · Exposed ON · Curator fixed');
  assert.deepEqual(q?.payload, { kind: 'vexp', id: 'VLT-002' });
  assert.equal(vault(st, 'VLT-002').exposed, false);
});

test('AC22 6장: seq.req가 10000 이상이면 요청 id를 자르지 않는다', () => {
  const st = createState();
  st.data.seq.req = 10000;
  vault(st, 'VLT-001').exposed = false;
  assert.deepEqual(submitToggleOn(st, 'VLT-001', 'vexp', 'ok', NOW), { kind: 'created', id: 'REQ-L-10000' });
  assert.equal(st.data.seq.req, 10001);
});

test('AC43 AC45 EX17 EX18 R12: 켜기 사유의 줄바꿈 하나(\\r\\n, \\n, \\r)마다 공백 하나, 앞뒤 공백은 뺀다', () => {
  assert.equal(normalizeOnReason('Incident\nresolved'), 'Incident resolved');
  assert.equal(normalizeOnReason('a\n\nb\r\nc\rd'), 'a  b c d');
  assert.equal(normalizeOnReason('\n a \u3000b \n'), 'a \u3000b');
  assert.equal(normalizeOnReason('x\r\n\r\ny'), 'x  y');
  for (const [raw, tail] of [
    ['Incident\nresolved', 'Incident resolved'],
    ['a\n\nb\r\nc\rd', 'a  b c d'],
  ] as const) {
    const st = createState();
    applyToggleOff(st, 'VLT-001', 'vdep', 'Protocol incident', NOW);
    submitToggleOn(st, 'VLT-001', 'vdep', raw, NOW);
    const summary = `Hanwha Earn Vault · New deposits ON · ${tail}`;
    assert.equal(st.data.requests[0]?.summary, summary);
    assert.equal(st.data.audit[0]?.reason, summary);
  }
});

// ---- R8: 잠금 ----

test('AC27 AC34 EX9: In Review 요청(유형 무관)이 있으면 목록 두 스위치와 상세 두 버튼이 disabled, Pending, 요청 번호 없음', () => {
  for (const type of ['toggle_on', 'vault_change', 'settings']) {
    const st = createState();
    vault(st, 'VLT-001').newDep = false;
    lock(st, 'VLT-001', type);
    assert.equal(toggleTarget(st, 'VLT-001'), undefined);
    const list = listHtml(st);
    for (const id of ['vdep-VLT-001', 'vexp-VLT-001']) {
      const s = switchOf(list, id);
      assert.match(s.tag, / disabled>/);
      assert.match(s.cell, /^(On|Off) Pending$/);
    }
    // 스위치는 데이터 값(켜기 요청 대기 중이면 꺼짐)으로 그린다. 세 번째 상태는 없다.
    assert.match(switchOf(list, 'vdep-VLT-001').tag, /class="sw" role="switch"[^>]* aria-checked="false"/);
    assert.equal(switchOf(list, 'vdep-VLT-001').cell, 'Off Pending');
    assert.doesNotMatch(switchOf(list, 'vdep-VLT-002').tag, /disabled/);
    assert.doesNotMatch(list, /REQ-X/);
    const detail = detailHtml(st);
    for (const id of ['vault-exposed', 'vault-newdep']) {
      const b = detailButton(detail, id);
      assert.match(b.tag, / disabled>$/);
      assert.equal(b.after, ' Pending');
    }
    // 상세의 요청 번호는 머리 배너(EARN-004)에만 있고 버튼 옆에는 없다.
    assert.doesNotMatch(/<div class="acts">.*?<\/div>/.exec(detail)?.[0] ?? '', /REQ-X/);
    // 실행 함수도 잠금이면 거절한다.
    const before = snap(st);
    assert.deepEqual(submitToggleOn(st, 'VLT-001', 'vdep', 'ok', NOW), { kind: 'stale' });
    assert.deepEqual(applyToggleOff(st, 'VLT-001', 'vexp', 'Other', NOW), { kind: 'stale' });
    assert.equal(snap(st), before);
  }
});

test('AC27 5.1: In Review가 아니거나 target이 다른 요청은 잠그지 않는다', () => {
  const st = createState();
  const base = st.data.requests[0];
  if (!base) throw new Error('예시 요청 없음');
  st.data.requests.unshift({ ...base, id: 'A', target: 'VLT-001', status: 'Approved' }, { ...base, id: 'B', target: 'VLT-0011', status: 'In Review' });
  assert.ok(toggleTarget(st, 'VLT-001'));
  st.data.requests = [];
  assert.ok(toggleTarget(st, 'VLT-001'));
});

// ---- R9: 동시 변경 ----

test('AC29 EX16: (a) 잠김, (b) 토글 값 바뀜, (c) 볼트 없어짐이면 끄기·켜기 모두 stale이고 아무것도 바뀌지 않는다', () => {
  const cases: Array<[string, (st: AppState) => void]> = [
    ['a', (st) => lock(st, 'VLT-001', 'toggle_on')],
    ['b', (st) => {
      const v = vault(st, 'VLT-001');
      v.newDep = !v.newDep;
      v.exposed = !v.exposed;
    }],
    ['c', (st) => {
      st.data.vaults = st.data.vaults.filter((v) => v.id !== 'VLT-001');
    }],
  ];
  for (const [name, change] of cases) {
    for (const kind of ['vdep', 'vexp'] as ToggleKind[]) {
      // 끄기 모달(값 true에서 열림)
      const off = createState();
      change(off);
      const b1 = snap(off);
      assert.deepEqual(applyToggleOff(off, 'VLT-001', kind, 'Protocol incident', NOW), { kind: 'stale' }, `${name} ${kind}`);
      assert.equal(snap(off), b1);
      // 켜기 모달(값 false에서 열림)
      const on = createState();
      Object.assign(vault(on, 'VLT-001'), { newDep: false, exposed: false });
      change(on);
      const b2 = snap(on);
      assert.deepEqual(submitToggleOn(on, 'VLT-001', kind, 'ok', NOW), { kind: 'stale' }, `${name} ${kind}`);
      assert.equal(snap(on), b2);
    }
  }
  assert.equal(TOGGLE_TEXT.stale, 'Changed by another action. Try again.');
  const st = createState();
  vault(st, 'VLT-001').newDep = false;
  assert.deepEqual(applyToggleOff(st, 'VLT-001', 'vdep', 'Protocol incident', NOW), { kind: 'stale' });
  assert.equal(st.data.audit.length, 0);
  assert.equal(events(st, 'VLT-001')?.length, 4);
});

test('AC40 R9: 입력이 비었고 동시 변경 조건이 있으면 invalid가 아니라 stale이다', () => {
  const st = createState();
  vault(st, 'VLT-001').exposed = false;
  lock(st, 'VLT-001');
  assert.deepEqual(submitToggleOn(st, 'VLT-001', 'vexp', '   ', NOW), { kind: 'stale' });
  const st2 = createState();
  assert.deepEqual(submitToggleOn(st2, 'VLT-001', 'vexp', '', NOW), { kind: 'stale' });
});

test('AC35: 모달을 연 뒤 name이 바뀌면 요청 summary와 감사 reason에 실행 시점 name이 들어간다', () => {
  const st = createState();
  vault(st, 'VLT-001').exposed = false;
  vault(st, 'VLT-001').name = 'Renamed <Vault>';
  submitToggleOn(st, 'VLT-001', 'vexp', 'ok', NOW);
  assert.equal(st.data.requests[0]?.summary, 'Renamed <Vault> · Exposed ON · ok');
  assert.equal(st.data.audit[0]?.reason, 'Renamed <Vault> · Exposed ON · ok');
});

// ---- R10: id, esc ----

test('AC30: 컨트롤 id(rcode, rmemo, rs, vdep-·vexp-{id}, vault-newdep·vault-exposed)', () => {
  const st = createState();
  const list = listHtml(st);
  for (const v of ['VLT-001', 'VLT-002']) {
    assert.match(switchOf(list, `vdep-${v}`).tag, new RegExp(`data-action="${TOGGLE_ACTIONS.listVdep}" data-value="${v}"`));
    assert.match(switchOf(list, `vexp-${v}`).tag, new RegExp(`data-action="${TOGGLE_ACTIONS.listVexp}" data-value="${v}"`));
  }
  const detail = detailHtml(st);
  assert.match(detailButton(detail, 'vault-newdep').tag, /data-action="vault-vdep"/);
  assert.match(detailButton(detail, 'vault-exposed').tag, /data-action="vault-vexp"/);
  assert.match(offModalBody('vdep', 'x'), /id="rcode"[\s\S]*id="rmemo"/);
  assert.match(onModalBody(), new RegExp(`id="${TOGGLE_IDS.reason}"`));
  assert.equal(TOGGLE_IDS.reason, 'rs');
});

test('AC31: 볼트 name의 <, &, " 는 모달 배너에서 이스케이프된다', () => {
  const name = 'A<b>&"c"';
  for (const kind of ['vdep', 'vexp'] as ToggleKind[]) {
    const html = offModalBody(kind, name);
    assert.ok(html.includes('A&lt;b&gt;&amp;&quot;c&quot;'));
    assert.ok(!html.includes('<b>'));
    assert.equal(text(/<div class="banner warn">(.*?)<\/div>/.exec(html)?.[1] ?? ''), offBanner(kind, name));
  }
  const st = createState();
  const v1 = st.data.vaults[0];
  if (!v1) throw new Error('볼트 없음');
  v1.id = 'V"<1>';
  assert.ok(listHtml(st).includes('data-value="V&quot;&lt;1&gt;"'));
});

// ---- R11: 역할, Deactivated ----

test('AC33: Deactivated 볼트도 모달 대상이고 New deposits 끄기는 status를 덮어쓴다', () => {
  const st = createState();
  vault(st, 'VLT-001').status = 'Deactivated';
  assert.ok(toggleTarget(st, 'VLT-001'));
  assert.doesNotMatch(switchOf(listHtml(st), 'vdep-VLT-001').tag, /disabled/);
  assert.equal(applyToggleOff(st, 'VLT-001', 'vdep', 'Other', NOW).kind, 'applied');
  assert.equal(vault(st, 'VLT-001').newDep, false);
  assert.equal(vault(st, 'VLT-001').status, 'Closed to New Deposits');
});

test('AC36: ops, appr, co 모두 끄기 반영과 켜기 요청을 할 수 있고 기록에 그 역할이 남는다', () => {
  for (const role of ['ops', 'appr', 'co'] as RoleKey[]) {
    const st = createState();
    st.role = role;
    assert.equal(applyToggleOff(st, 'VLT-001', 'vexp', 'Other', NOW).kind, 'applied');
    vault(st, 'VLT-002').newDep = false;
    assert.equal(submitToggleOn(st, 'VLT-002', 'vdep', 'ok', NOW).kind, 'created');
    for (const a of st.data.audit) assert.deepEqual([a.who, a.role], [ROLES[role].name, ROLES[role].label]);
    assert.equal(st.data.requests[0]?.by, role);
  }
});

// ---- R13: 스위치 ----

test('AC38: 목록 스위치는 role switch이고 aria-checked와 글자가 데이터 값과 같다', () => {
  for (const newDep of [true, false]) {
    for (const exposed of [true, false]) {
      const st = createState();
      Object.assign(vault(st, 'VLT-001'), { newDep, exposed });
      const list = listHtml(st);
      for (const [id, val] of [['vdep-VLT-001', newDep], ['vexp-VLT-001', exposed]] as const) {
        const s = switchOf(list, id);
        assert.match(s.tag, new RegExp(`role="switch" id="${id}" aria-checked="${val}"`));
        assert.equal(s.cell, val ? 'On' : 'Off');
      }
    }
  }
});

test('AC15 AC17 라벨: New deposits, Exposed', () => {
  assert.equal(toggleLabel('vdep'), 'New deposits');
  assert.equal(toggleLabel('vexp'), 'Exposed');
  assert.equal(offToast('vdep'), 'New deposits OFF applied');
});
