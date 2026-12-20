// 공통 부품(FND-001 R11~R15, R18, R23, R25). 데이터를 받아 HTML 문자열을 돌려주는 순수 함수다. DOM에 의존하지 않는다.
// 글자 인자는 모두 esc()로 이스케이프하고, HTML 인자(버튼 영역, 표 행, 입력 칸 안쪽 컨트롤, 모달 본문)만 그대로 넣는다.
// 정한 범위 밖의 인자는 예외를 던진다(R11, AC79).
import { esc } from '../lib/format.ts';
import { REASONS } from '../data/sample.ts';

export type Tone = 'ok' | 'neu' | 'warn' | 'bad' | 'info';

/** 배지(R15). */
export function badge(text: string, tone: Tone = 'neu'): string {
  return `<span class="badge ${tone}">${esc(text)}</span>`;
}

export interface PageHeadOptions {
  title: string;
  badges?: ReadonlyArray<{ text: string; tone?: Tone }>;
  sub?: string;
  /** 오른쪽 버튼 영역(HTML). */
  actions?: string;
  /** 뒤로 가기 버튼. `action`은 누를 때 실행할 동작 이름(app.ts의 registerAction). */
  back?: { label: string; action: string };
}

/** 페이지 머리(R11). */
export function pageHead(o: PageHeadOptions): string {
  const back = o.back ? `<button type="button" class="back" data-action="${esc(o.back.action)}">← ${esc(o.back.label)}</button>` : '';
  const badges = (o.badges ?? []).map((b) => badge(b.text, b.tone)).join('');
  const sub = o.sub ? `<div class="sub">${esc(o.sub)}</div>` : '';
  const acts = o.actions ? `<div class="acts">${o.actions}</div>` : '';
  return `<header class="page-head"><div class="ph-main">${back}<div class="ph-title"><h1 title="${esc(o.title)}">${esc(o.title)}</h1>${badges}</div>${sub}</div>${acts}</header>`;
}

/** 탭 줄(R12). 누르면 app.ts가 그 탭을 현재 탭으로 한다. */
export function tabs(list: readonly string[], current: string): string {
  if (list.length === 0) throw new Error('tabs: 탭이 없다');
  if (!list.includes(current)) throw new Error(`tabs: 현재 탭 ${current}이 목록에 없다`);
  const items = list
    .map((t) => `<button type="button" class="tab" role="tab" data-tab="${esc(t)}" aria-selected="${t === current}">${esc(t)}</button>`)
    .join('');
  return `<div class="tabs" role="tablist">${items}</div>`;
}

/** 표(R13). `rows`는 `<tr>` HTML이다. */
export function table(cols: readonly string[], rows: readonly string[], empty = 'No results'): string {
  if (cols.length === 0) throw new Error('table: 열이 없다');
  const head = cols.map((c) => `<th>${esc(c)}</th>`).join('');
  const body = rows.length ? rows.join('') : `<tr><td colspan="${cols.length}" class="empty">${esc(empty)}</td></tr>`;
  return `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

export interface FieldOptions {
  req?: boolean;
  help?: string;
  err?: string;
  /** 이름을 붙일 컨트롤의 id. */
  for?: string;
}

/** 입력 칸(R14). `inner`는 입력 컨트롤 HTML이다. */
export function field(label: string, inner: string, o: FieldOptions = {}): string {
  const forAttr = o.for ? ` for="${esc(o.for)}"` : '';
  const req = o.req ? ' <span class="req">*</span>' : '';
  const help = o.help ? `<div class="h">${esc(o.help)}</div>` : '';
  const err = o.err ? `<div class="err">${esc(o.err)}</div>` : '';
  return `<div class="f"><label${forAttr}>${esc(label)}${req}</label>${inner}${help}${err}</div>`;
}

/**
 * 선택 상자(R14). `on`은 값이 바뀔 때 실행할 동작 이름이다. 주지 않으면 값이 바뀔 때 화면을 다시 그린다.
 * `ariaLabel`을 주면 보이는 라벨 없이 접근 이름을 단다(APR-001 AC25).
 */
export function select(id: string, options: readonly string[], value: string, on?: string, ariaLabel?: string): string {
  if (options.length === 0) throw new Error(`select#${id}: 선택지가 없다`);
  if (!options.includes(value)) throw new Error(`select#${id}: 선택값 ${value}이 선택지에 없다`);
  const onAttr = on !== undefined ? ` data-on="${esc(on)}"` : '';
  const labelAttr = ariaLabel !== undefined ? ` aria-label="${esc(ariaLabel)}"` : '';
  const opts = options.map((o) => `<option value="${esc(o)}"${o === value ? ' selected' : ''}>${esc(o)}</option>`).join('');
  return `<select id="${esc(id)}"${onAttr}${labelAttr}>${opts}</select>`;
}

export interface ButtonOptions {
  /** 누를 때 실행할 동작 이름. */
  action?: string;
  primary?: boolean;
  disabled?: boolean;
  /** 비활성 이유. 비활성일 때 버튼 옆에 글자로 보인다(R25). */
  reason?: string;
  id?: string;
}

/** 버튼. 비활성은 disabled 속성으로 두고 이유를 옆에 글자로 보인다(R25). */
export function button(label: string, o: ButtonOptions = {}): string {
  const cls = o.primary ? 'btn p' : 'btn';
  const id = o.id ? ` id="${esc(o.id)}"` : '';
  const act = o.action ? ` data-action="${esc(o.action)}"` : '';
  const dis = o.disabled ? ' disabled' : '';
  const why = o.disabled && o.reason ? ` <span class="why">${esc(o.reason)}</span>` : '';
  return `<button type="button" class="${cls}"${id}${act}${dis}>${esc(label)}</button>${why}`;
}

export interface FilterControl {
  kind: 'text' | 'select';
  /** 고정 id. */
  id: string;
  label: string;
  value: string;
  /** 선택 상자의 선택지. */
  options?: readonly string[];
  placeholder?: string;
  /** 값이 바뀔 때 실행할 동작 이름. */
  on: string;
}

/**
 * 필터 묶음(R23). 값이 바뀌면 app.ts가 동작을 실행하고 본문의 결과 영역(`data-results`)만 다시 그린다.
 * 필터 묶음 자체는 다시 그리지 않는다.
 */
export function filters(controls: readonly FilterControl[]): string {
  const items = controls
    .map((c) => {
      if (c.kind === 'select') return field(c.label, select(c.id, c.options ?? [], c.value, c.on), { for: c.id });
      const ph = c.placeholder ? ` placeholder="${esc(c.placeholder)}"` : '';
      return field(c.label, `<input type="text" id="${esc(c.id)}" value="${esc(c.value)}" data-on="${esc(c.on)}"${ph}>`, { for: c.id });
    })
    .join('');
  return `<div class="filters" data-filters>${items}</div>`;
}

/** 결과 영역. 필터 값이 바뀌면 이 영역만 다시 그린다(R23). */
export function results(inner: string): string {
  return `<div class="results" data-results>${inner}</div>`;
}

/** 모달 틀(R16). `body`는 HTML이다. */
export function modalFrame(title: string, body: string): string {
  return `<div class="ov"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="mh"><h2 id="modal-title">${esc(title)}</h2><button type="button" class="x" data-modal="close" aria-label="Close">✕</button></div><div class="mb">${body}</div></div></div>`;
}

/** 사유 입력 모달의 본문(R18). `memoMax`를 주면 Memo 칸에 `maxlength`를 단다(EARN-002 R12, AC42). 주지 않으면 상한이 없다(AC46). */
export function reasonModalBody(desc: string, memoMax?: number): string {
  const max = memoMax !== undefined ? ` maxlength="${memoMax}"` : '';
  return (
    `<div class="banner warn">${esc(desc)}</div>` +
    field('Reason code', select('rcode', REASONS, REASONS[0] as string, 'noop'), { req: true, for: 'rcode' }) +
    field('Memo', `<input type="text" id="rmemo" placeholder="Shown in the audit log"${max}>`, { for: 'rmemo' }) +
    '<div class="mf"><button type="button" class="btn" data-modal="cancel">Cancel</button><button type="button" class="btn p" data-modal="apply">Apply now</button></div>'
  );
}

/** 토스트 문구 검사(R17, AC79). 빈 문구면 예외를 던진다. 화면에는 textContent로 넣는다. */
export function toastMessage(msg: string): string {
  if (msg === '') throw new Error('toast: 빈 문구');
  return msg;
}

/** 상태 배너(BRW-004 AC13~AC17, Q10 ⑤). 글자를 색조 배경 위에 보인다. */
export function banner(text: string, tone: Exclude<Tone, 'info'>): string {
  return `<div class="banner ${tone}">${esc(text)}</div>`;
}

export interface GaugeOptions {
  /** 경계 위치(%, 0~100). 색 구간은 0~max ok, max~a1 neu, a1~lltv warn, lltv~100 bad다. a2는 warn 구간 안의 경계선이다. */
  max: number;
  a1: number;
  a2: number;
  lltv: number;
  /** 현재 값 표시 위치(%, 0~100). 세로 막대 하나이고 수치 글자는 없다. */
  now: number;
  /** 눈금 글자. 게이지 폭을 고르게 나눈 위치에 이 순서로 둔다. */
  labels: readonly string[];
  /** 접근 이름. */
  label: string;
}

/** 단계 게이지(BRW-004 AC24, AC46, AC47, Q10 ⑤). 위치 값은 반올림하지 않고 그대로 쓴다. */
export function gauge(o: GaugeOptions): string {
  const seg = (tone: string, from: number, to: number): string =>
    `<span class="g-seg ${tone}" style="left:${from}%;width:${Math.max(0, to - from)}%"></span>`;
  const mark = (k: string, at: number): string => `<span class="g-mark" data-k="${k}" style="left:${at}%"></span>`;
  const labels = o.labels.map((l) => `<span>${esc(l)}</span>`).join('');
  return (
    `<div class="gauge" role="img" aria-label="${esc(o.label)}">` +
    '<div class="g-bar">' +
    seg('ok', 0, o.max) +
    seg('neu', o.max, o.a1) +
    seg('warn', o.a1, o.lltv) +
    seg('bad', o.lltv, 100) +
    mark('max', o.max) +
    mark('a1', o.a1) +
    mark('a2', o.a2) +
    mark('lltv', o.lltv) +
    `<i class="g-now" style="left:${o.now}%"></i>` +
    '</div>' +
    `<div class="g-labels" style="grid-template-columns:repeat(${o.labels.length},minmax(0,1fr))">${labels}</div>` +
    '</div>'
  );
}

export interface StatOptions {
  /** 값을 경고 색조(`--warn`)로 강조한다(LPC-001 AC12). */
  warn?: boolean;
}

/**
 * 요약 칸(LPC-001 IF5). `label`, `value`는 글자 인자로 esc()를 거친다.
 * `sub`는 보조 줄 HTML이고 그대로 넣는다. 그 안의 데이터 글자는 부르는 쪽이 esc()를 거쳐 넣는다(AC27).
 */
export function stat(label: string, value: string, sub: string, o: StatOptions = {}): string {
  const v = o.warn ? 'v t-warn' : 'v';
  return `<div class="stat"><div class="l">${esc(label)}</div><div class="${v}">${esc(value)}</div><div class="x">${sub}</div></div>`;
}

/**
 * 버튼이 든 배너(LPC-001 IF5). `text`는 글자 인자로 esc()를 거치고, `actionHtml`은 버튼 HTML로 그대로 넣는다.
 * `tone`은 banner()와 같은 범위다(AC28).
 */
export function bannerWithAction(text: string, tone: Exclude<Tone, 'info'>, actionHtml: string): string {
  return `<div class="banner ${tone} banner-act"><span class="banner-text">${esc(text)}</span> ${actionHtml}</div>`;
}
