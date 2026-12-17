// FND-001 화면 상태와 공통 계산 단위 테스트.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE, ROLES } from '../web/data/sample.ts';
import { addAudit, auditTime, claimableCount, countLabel, createState, matchText, pendingCount, reasonText } from '../web/lib/state.ts';
import type { RoleKey } from '../web/lib/state.ts';

const req = (by: string, status = 'In Review') => ({ status, by });

test('AC5 EX1: 처음 역할은 예시 데이터 role이다', () => {
  assert.equal(createState().role, SAMPLE.role);
});

test('AC12 EX2~EX4: Approvals 숫자는 현재 역할이 올리지 않은 In Review 요청 수다', () => {
  const s = createState();
  assert.equal(pendingCount(s.data.requests, 'ops'), 0);
  assert.equal(pendingCount(s.data.requests, 'appr'), 1);
  assert.equal(pendingCount(s.data.requests, 'co'), 1);
  assert.equal(pendingCount([req('ops', 'Approved'), req('ops', 'Rejected'), req('co')], 'appr'), 1);
});

test('AC13: 수가 0이면 숫자를 보이지 않는다', () => {
  assert.equal(countLabel(0), '');
});

test('AC14 EX5 EX6: 요청 목록이 바뀌면 다시 계산한다', () => {
  const s = createState();
  const base = s.data.requests[0];
  assert.ok(base);
  s.data.requests.push({ ...base, id: 'REQ-L-0013', by: 'ops' });
  assert.equal(pendingCount(s.data.requests, 'appr'), 2);
  const s2 = createState();
  s2.data.requests.push({ ...base, id: 'REQ-L-0013', by: 'appr' });
  assert.equal(pendingCount(s2.data.requests, 'appr'), 1);
  s2.data.requests[0] = { ...base, status: 'Approved' };
  assert.equal(pendingCount(s2.data.requests, 'appr'), 0);
});

test('AC15 EX7: LP Positions 숫자는 Matured 행이 있는 서로 다른 마켓 수다', () => {
  const s = createState();
  assert.equal(claimableCount(s.data.lps), 1);
  const lps = {
    A: [{ lp: 'X', st: 'Matured' }, { lp: 'X', st: 'Matured' }],
    B: [{ lp: 'Y', st: 'Matured' }],
    C: [{ lp: 'X', st: 'Active' }, { lp: 'X', st: null }],
    D: [{ lp: 'X', st: 'Matured' }],
  };
  assert.equal(claimableCount(lps, 'X'), 2);
  assert.equal(claimableCount({ A: [{ lp: 'X', st: 'Active' }] }, 'X'), 0);
});

test('AC88 EX30: 메뉴 숫자 99 이하는 그대로, 넘으면 99+', () => {
  assert.equal(countLabel(1), '1');
  assert.equal(countLabel(99), '99');
  assert.equal(countLabel(100), '99+');
  assert.equal(countLabel(120), '99+');
});

test('AC36 EX26: 감사 기록 시각은 today + 현재 시각의 시 안 경과분, UTC MM-DD HH:mm', () => {
  assert.equal(auditTime(SAMPLE.today, Date.UTC(2026, 11, 16, 14, 37, 12)), '11-17 08:37');
  assert.equal(auditTime(SAMPLE.today, Date.UTC(2026, 11, 16, 14, 0, 0)), '11-17 08:00');
  assert.equal(auditTime(SAMPLE.today, Date.UTC(2026, 11, 16, 14, 59, 59)), '11-17 08:59');
});

test('AC36 EX16: 감사 기록 함수는 맨 앞에 한 건을 더한다', () => {
  const s = createState();
  s.role = 'co';
  const now = Date.UTC(2026, 11, 16, 14, 37, 12);
  addAudit(s, 'Gate OFF', 'EG-01', undefined, now);
  addAudit(s, 'Second', 'T2', 'Other', now);
  assert.deepEqual(s.data.audit[1], { at: '11-17 08:37', who: 'Dana Park', role: 'Compliance Officer', action: 'Gate OFF', target: 'EG-01', reason: '' });
  assert.equal(s.data.audit[0]?.action, 'Second');
  assert.equal(s.data.audit[0]?.reason, 'Other');
  for (const r of Object.keys(ROLES) as RoleKey[]) {
    s.role = r;
    const e = addAudit(s, 'a', 't');
    assert.equal(e.who, ROLES[r].name);
    assert.equal(e.role, ROLES[r].label);
    assert.match(e.at, /^\d\d-\d\d \d\d:\d\d$/);
  }
});

test('AC59 R21: 화면 상태는 예시 데이터의 복사본이고 SAMPLE을 바꾸지 않는다', () => {
  const s = createState();
  addAudit(s, 'x', 'y');
  s.data.requests.length = 0;
  s.role = 'lp';
  assert.equal(SAMPLE.audit.length, 0);
  assert.equal(SAMPLE.requests.length, 1);
  const fresh = createState();
  assert.equal(fresh.role, SAMPLE.role);
  assert.deepEqual(fresh.data.audit, SAMPLE.audit);
  assert.equal(fresh.data.requests.length, 1);
});

test('AC35 EX14 EX15 EX23~EX25: 사유 문자열', () => {
  assert.equal(reasonText('Oracle issue', 'feed stale'), 'Oracle issue · feed stale');
  assert.equal(reasonText('Other', ''), 'Other');
  assert.equal(reasonText('Oracle issue', '  feed stale  '), 'Oracle issue · feed stale');
  assert.equal(reasonText('Other', '   '), 'Other');
  assert.equal(reasonText('Oracle issue', 'feed  stale'), 'Oracle issue · feed  stale');
  assert.equal(reasonText('Other', '\n\t x \n'), 'Other · x');
});

test('AC76 EX27~EX29: 텍스트 필터 비교', () => {
  assert.equal(matchText('  abc ', 'xABCy'), true);
  assert.equal(matchText('ab c', 'abc'), false);
  assert.equal(matchText('   ', 'VLT-001'), true);
  assert.equal(matchText('vlt', 'VLT-001'), true);
  assert.equal(matchText('zzz', 'VLT-001'), false);
});
