// DASH-001 검증 단위 테스트 2회차(검증 담당). 추적 검사에서 테스트가 없던 E5, E8을 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SAMPLE } from '../web/data/sample.ts';
import { createState } from '../web/lib/state.ts';
import { dashboardHtml } from '../web/views/dashboard.ts';

interface ContractData {
  collat: ReadonlyArray<{ a: string }>;
  markets: ReadonlyArray<{ id: string; col: string }>;
  positions: ReadonlyArray<{ id?: string; mkt: string }>;
  oracleDelay: Readonly<Record<string, boolean>>;
  oraclePaused: Readonly<Record<string, boolean>>;
}

/** 5.1 "계약 밖의 형식 이탈" 목록에 해당하는 항목을 모두 찾는다. 빈 배열이면 계약 안이다. */
function contractViolations(d: ContractData): string[] {
  const out: string[] = [];
  const collatKeys = new Set(d.collat.map((c) => c.a));
  const marketIds = new Set(d.markets.map((m) => m.id));
  for (const a of collatKeys) {
    if (!Object.hasOwn(d.oracleDelay, a)) out.push(`oracleDelay에 담보 키 ${a}가 없음`);
    if (!Object.hasOwn(d.oraclePaused, a)) out.push(`oraclePaused에 담보 키 ${a}가 없음`);
  }
  for (const m of d.markets) {
    if (!collatKeys.has(m.col)) out.push(`마켓 ${m.id}의 col ${m.col}이 가리키는 담보가 없음`);
  }
  for (const p of d.positions) {
    if (!marketIds.has(p.mkt)) out.push(`포지션 ${p.id ?? '?'}의 mkt ${p.mkt}가 가리키는 마켓이 없음`);
  }
  return out;
}

test('E5: 앞단(web/data/ 모듈)이 내보내는 SAMPLE은 5.1 입력 계약 안이다(오라클 키, mkt·col 참조가 모두 있음)', () => {
  assert.deepEqual(contractViolations(SAMPLE), []);
  // 검사 함수가 실제로 이탈을 찾는지 확인한다(검사가 늘 빈 배열을 내면 위 단언은 의미가 없다).
  const broken = structuredClone(SAMPLE) as unknown as {
    oracleDelay: Record<string, boolean>;
    markets: Array<{ id: string; col: string }>;
    positions: Array<{ id?: string; mkt: string }>;
  } & ContractData;
  delete broken.oracleDelay['ACRED'];
  (broken.markets[0] as { col: string }).col = 'NOPE';
  (broken.positions[0] as { mkt: string }).mkt = 'MKT-NOPE';
  assert.equal(contractViolations(broken).length, 3);
});

test('E5: 앱이 Dashboard에 넘기는 데이터(createState().data)도 5.1 입력 계약 안이고 오류 없이 그린다', () => {
  const { data } = createState();
  assert.deepEqual(contractViolations(data), []);
  assert.doesNotThrow(() => dashboardHtml(data));
});

test('E8: Dashboard 계산·화면 코드와 앱 진입점에 외부 호출(fetch, XHR, WebSocket, EventSource, sendBeacon, 동적 import)이 없다', () => {
  const files = ['web/lib/dashboard.ts', 'web/views/dashboard.ts', 'web/app.ts', 'web/index.html'];
  const pattern = /\bfetch\s*\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|\bimport\s*\(/;
  for (const f of files) {
    const src = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
    assert.ok(!pattern.test(src), `${f}: ${src.match(pattern)?.[0] ?? ''}`);
  }
});

test('E8: Dashboard는 web/data/의 예시 데이터를 그대로 읽어 그린다(같은 데이터면 같은 HTML)', () => {
  assert.equal(dashboardHtml(createState().data), dashboardHtml(structuredClone(SAMPLE)));
});
