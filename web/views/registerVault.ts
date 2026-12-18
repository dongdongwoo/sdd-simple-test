// Earn › Register vault 모달 본문(EARN-003). 데이터를 받아 HTML 문자열을 돌려주는 순수 함수다.
// 모달 틀(제목, ✕)은 FND-001 공통 부품이 그린다. 2단계 자동 확인 표는 그리지 않는다(R9).
import { esc } from '../lib/format.ts';
import type { GateInfo } from '../lib/vault.ts';
import type { ChainEntry } from '../lib/registerVault.ts';
import { EXPOSE_OPTIONS, RV_NAME_MAX, RV_TEXT, readBannerText } from '../lib/registerVault.ts';
import { field, select } from './components.ts';

/** 컨트롤의 고정 id(AC24, 5장). */
export const RV_IDS = {
  addr: 'va',
  name: 'vn',
  min: 'vm',
  expose: 'vx',
  read: 'rv-read',
  submit: 'rv-submit',
  result: 'rv-result',
  foot: 'rv-foot',
} as const;

/** 동작 이름(app.ts의 registerAction). */
export const RV_ACTIONS = {
  read: 'rv-read',
  submit: 'rv-submit',
} as const;

/** 읽기 결과 상태: 없음(null), 실패('none'), 성공(읽은 키와 항목). */
export type RvRead = null | 'none' | { key: string; entry: ChainEntry };

/** 읽기 성공 뒤 입력 칸의 값. 다시 읽어도 유지한다(AC28). */
export interface RvFields {
  name: string;
  min: string;
  expose: string;
}

export interface RvInput {
  read: RvRead;
  fields: RvFields;
  gates: readonly GateInfo[];
}

/** 읽기 결과 영역(AC7~AC11). 결과가 없으면 빈 문자열. */
export function rvResultHtml(o: RvInput): string {
  if (o.read === null) return '';
  if (o.read === 'none') return `<div class="banner bad">${esc(RV_TEXT.notFound)}</div>`;
  const f = o.fields;
  const expose = EXPOSE_OPTIONS.includes(f.expose) ? f.expose : (EXPOSE_OPTIONS[0] as string);
  const name = `<input type="text" id="${RV_IDS.name}" value="${esc(f.name)}" maxlength="${RV_NAME_MAX}" required>`;
  const min = `<input type="text" id="${RV_IDS.min}" inputmode="decimal" value="${esc(f.min)}" required>`;
  return (
    `<div class="banner neu rv-banner">${esc(readBannerText(o.read.entry, o.gates))}</div>` +
    '<div class="filters rv-fields">' +
    field(RV_TEXT.nameLabel, name, { req: true, for: RV_IDS.name }) +
    field(RV_TEXT.minLabel, min, { req: true, for: RV_IDS.min }) +
    field(RV_TEXT.exposeLabel, select(RV_IDS.expose, EXPOSE_OPTIONS, expose, 'noop'), { for: RV_IDS.expose }) +
    '</div>'
  );
}

/** 아래 버튼 줄(AC1, AC12, AC13, AC31). 읽기 성공일 때만 [Submit for approval]이 활성이고, 아니면 바로 왼쪽에 이유 글자를 보인다. */
export function rvFootHtml(read: RvRead): string {
  const ok = read !== null && read !== 'none';
  const why = ok ? '' : `<span class="why">${esc(RV_TEXT.readFirst)}</span>`;
  return (
    `<button type="button" class="btn" data-modal="cancel">${esc(RV_TEXT.cancel)}</button>` +
    why +
    `<button type="button" class="btn p" id="${RV_IDS.submit}" data-action="${RV_ACTIONS.submit}"${ok ? '' : ' disabled'}>${esc(RV_TEXT.submit)}</button>`
  );
}

/** 모달 본문 전체(AC1, AC37). 주소 칸은 열 때 한 번만 그리고, 결과 영역과 버튼 줄만 다시 그린다(AC27, AC40). */
export function rvBody(o: RvInput & { addr: string }): string {
  const addr = `<input type="text" id="${RV_IDS.addr}" value="${esc(o.addr)}" placeholder="${esc(RV_TEXT.placeholder)}" required>`;
  return (
    '<div class="rv-addr">' +
    field(RV_TEXT.addrLabel, addr, { req: true, for: RV_IDS.addr, help: RV_TEXT.addrHelp }) +
    `<button type="button" class="btn" id="${RV_IDS.read}" data-action="${RV_ACTIONS.read}">${esc(RV_TEXT.read)}</button>` +
    '</div>' +
    `<div id="${RV_IDS.result}" class="rv-result">${rvResultHtml(o)}</div>` +
    `<div class="mf" id="${RV_IDS.foot}">${rvFootHtml(o.read)}</div>`
  );
}
