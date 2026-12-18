// Markets › Register market 모달 본문(MKT-003). 데이터를 받아 HTML 문자열을 돌려주는 순수 함수다.
// 모달 틀(제목, ✕)은 FND-001 공통 부품이 그린다. 2단계 자동 검증 표는 그리지 않는다(R10).
import { esc } from '../lib/format.ts';
import type { RmData, RmMarket } from '../lib/registerMarket.ts';
import { RM_COLUMNS, RM_TEXT, termRows } from '../lib/registerMarket.ts';
import { field, table } from './components.ts';

/** 컨트롤의 고정 id(AC2, 5장 Q14). Market ID 입력 칸만 스펙이 정하고 나머지는 구현이 정했다. */
export const RM_IDS = {
  addr: 'mid',
  read: 'rm-read',
  submit: 'rm-submit',
  result: 'rm-result',
  foot: 'rm-foot',
} as const;

/** 동작 이름(app.ts의 registerAction). */
export const RM_ACTIONS = {
  read: 'rm-read',
  submit: 'rm-submit',
} as const;

/** 읽기 결과 상태: 없음(null), 실패('none'), 성공(찾은 마켓). */
export type RmRead = null | 'none' | RmMarket;

/** 읽기 결과 영역(AC10~AC16, AC37). 결과가 없으면 빈 문자열. */
export function rmResultHtml(read: RmRead, data: RmData): string {
  if (read === null) return '';
  if (read === 'none') return `<div class="banner bad" role="alert">${esc(RM_TEXT.notFound)}</div>`;
  const rows = termRows(read, data).map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`);
  return table(RM_COLUMNS, rows);
}

/** 아래 버튼 줄(AC6, AC18, AC33, AC40). 마켓을 찾았을 때만 [Submit for approval]이 활성이고, 아니면 바로 왼쪽에 이유 글자를 보인다. */
export function rmFootHtml(read: RmRead): string {
  const ok = read !== null && read !== 'none';
  const why = ok ? '' : `<span class="why">${esc(RM_TEXT.readFirst)}</span>`;
  return (
    `<button type="button" class="btn" data-modal="cancel">${esc(RM_TEXT.cancel)}</button>` +
    why +
    `<button type="button" class="btn p" id="${RM_IDS.submit}" data-action="${RM_ACTIONS.submit}"${ok ? '' : ' disabled'}>${esc(RM_TEXT.submit)}</button>`
  );
}

/** 모달 본문 전체(AC1~AC6). 입력 칸은 열 때 한 번만 그리고, 읽기 · 입력 수정 때는 결과 영역과 버튼 줄만 다시 그린다. */
export function rmBody(o: { addr: string; read: RmRead; data: RmData }): string {
  const input = `<input type="text" id="${RM_IDS.addr}" value="${esc(o.addr)}" placeholder="${esc(RM_TEXT.placeholder)}" required>`;
  return (
    `<div class="banner neu rm-banner">${esc(RM_TEXT.banner)}</div>` +
    '<div class="rm-addr">' +
    field(RM_TEXT.idLabel, input, { req: true, for: RM_IDS.addr }) +
    `<button type="button" class="btn" id="${RM_IDS.read}" data-action="${RM_ACTIONS.read}">${esc(RM_TEXT.read)}</button>` +
    '</div>' +
    `<div id="${RM_IDS.result}" class="rm-result">${rmResultHtml(o.read, o.data)}</div>` +
    `<div class="mf" id="${RM_IDS.foot}">${rmFootHtml(o.read)}</div>`
  );
}
