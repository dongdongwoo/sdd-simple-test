// Approvals › Request 검토 화면(APR-002). 데이터를 받아 HTML 문자열을 돌려주는 순수 함수다.
import { esc } from '../lib/format.ts';
import type { ReviewData, RvRequest } from '../lib/review.ts';
import { REJECT_MAX, checkLabels, detailTable, reviewGate, reviewStatusTone, roleName, typeInfo } from '../lib/review.ts';
import { badge, button, field, table } from './components.ts';

/** 컨트롤의 고정 id(4장 용어, Q12). */
export const REVIEW_IDS = {
  back: 'rv-back',
  reject: 'rv-reject',
  approve: 'rv-approve',
  reason: 'rv-reason',
  rejectSubmit: 'rv-reject-submit',
} as const;

/** 확인 항목 체크 상자의 고정 id(0부터). */
export function checkId(i: number): string {
  return `rv-ck-${i}`;
}

/** app.ts가 등록하는 동작 이름. 체크 상자의 `data-value`는 항목 번호다. */
export const REVIEW_ACTIONS = {
  back: 'rv-back',
  reject: 'rv-reject',
  approve: 'rv-approve',
  check: 'rv-check',
  rejectSubmit: 'rv-reject-submit',
} as const;

export interface ReviewInput {
  req: RvRequest;
  role: string;
  checks: readonly boolean[];
  data: Pick<ReviewData, 'collat' | 'globals' | 'markets' | 'treasury'>;
}

function why(text: string | null): string {
  return text ? ` <span class="why">${esc(text)}</span>` : '';
}

/** 머리(R1, R2, AC1~AC3, AC5~AC9, AC42, AC55). */
function headHtml(o: ReviewInput, g: ReturnType<typeof reviewGate>): string {
  const r = o.req;
  const t = typeInfo(r.type);
  const sub = `${r.id} · ${r.target} · requested by ${roleName(r.by)} · ${r.at}`;
  const title = `Review · ${t.label}`;
  const acts = g.inReview
    ? '<div class="acts">' +
      button('Reject', { id: REVIEW_IDS.reject, action: REVIEW_ACTIONS.reject, disabled: !g.canReject, reason: g.short ?? '' }) +
      button('Approve', { id: REVIEW_IDS.approve, action: REVIEW_ACTIONS.approve, primary: true, disabled: !g.canApprove, reason: g.short ?? '' }) +
      '</div>'
    : '';
  return (
    '<header class="page-head"><div class="ph-main">' +
    `<button type="button" class="back" id="${REVIEW_IDS.back}" data-action="${REVIEW_ACTIONS.back}">← Approvals</button>` +
    `<div class="ph-title"><h1 title="${esc(title)}">${esc(title)}</h1>${badge(r.status, reviewStatusTone(r.status))}</div>` +
    `<div class="sub">${esc(sub)}</div>` +
    `</div>${acts}</header>`
  );
}

/** Request 카드(R4, AC12~AC18, AC43). */
function requestCard(o: ReviewInput): string {
  const r = o.req;
  const kv = (k: string, v: string): string => `<div class="kv-row"><span class="k">${esc(k)}</span><span class="v">${esc(v)}</span></div>`;
  const d = detailTable(r, o.data);
  const detail = d
    ? `<div class="rv-detail">${table(
        d.cols,
        d.rows.map((row) => {
          const last = row.cells.length - 1;
          const tds = row.cells
            .map((c, i) => (i === last && d.cols.length === 3 ? `<td class="b">${esc(c)}${row.changed ? ` ${badge('Changed', 'neu')}` : ''}</td>` : `<td>${esc(c)}</td>`))
            .join('');
          return `<tr${row.changed ? ' class="hl-warn"' : ''}>${tds}</tr>`;
        }),
      )}</div>`
    : '';
  return (
    '<section class="card rv-request"><h2>Request</h2>' +
    `<div class="kv">${kv('Type', typeInfo(r.type).label)}${kv('Target', r.target)}${kv('Change', r.summary)}</div>` +
    detail +
    '</section>'
  );
}

/** Approval checks 카드(R5, AC19, AC20, AC43, AC55, AC56). */
function checksCard(o: ReviewInput, g: ReturnType<typeof reviewGate>): string {
  const off = !g.canReject;
  const items = checkLabels(o.req.type)
    .map((label, i) => {
      const id = checkId(i);
      const on = o.checks[i] === true;
      return (
        '<div class="chk-row">' +
        `<label class="chk" for="${id}"><input type="checkbox" id="${id}" data-action="${REVIEW_ACTIONS.check}" data-value="${i}"${on ? ' checked' : ''}${off ? ' disabled' : ''}><span>${esc(label)}</span></label>` +
        (off && g.inReview ? why(g.short) : '') +
        '</div>'
      );
    })
    .join('');
  return `<section class="card rv-checks"><h2>Approval checks <span class="s muted">all required</span></h2><div class="checks">${items}</div></section>`;
}

/** 검토 화면(R1~R5, R13). */
export function reviewHtml(o: ReviewInput): string {
  const g = reviewGate(o.req, o.role, o.checks, o.data);
  const banner = g.why ? `<div class="banner ${g.why.tone}">${esc(g.why.text)}</div>` : '';
  const rejected = o.req.reason ? `<div class="banner bad">${esc(`Rejected · ${o.req.reason}`)}</div>` : '';
  return headHtml(o, g) + banner + requestCard(o) + checksCard(o, g) + rejected;
}

/** 반려 모달 제목(AC38). */
export function rejectTitle(id: string): string {
  return `Reject ${id}`;
}

/** 반려 모달 본문(AC38, AC44). [Cancel]은 공통 모달의 닫기(`data-modal="cancel"`)를 쓴다. */
export function rejectBody(): string {
  return (
    field('Reason', `<textarea id="${REVIEW_IDS.reason}" rows="4" maxlength="${REJECT_MAX}" placeholder="At least 10 characters" required></textarea>`, {
      req: true,
      for: REVIEW_IDS.reason,
    }) +
    '<div class="mf"><button type="button" class="btn" data-modal="cancel">Cancel</button>' +
    `<button type="button" class="btn d" id="${REVIEW_IDS.rejectSubmit}" data-action="${REVIEW_ACTIONS.rejectSubmit}">Reject</button></div>`
  );
}
