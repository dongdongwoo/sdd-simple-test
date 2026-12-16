// APR-001 스펙 변경(Q23, Q24) 단위 테스트. AC42, AC44를 화면 HTML과 styles.css 규칙으로 본다.
// 실제 배치(AC42 계산된 스타일, AC43 1280px 1,234건, AC44 이력)는 e2e/apr-001-change-2.test.ts에서 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SAMPLE } from '../web/data/sample.ts';
import type { ApprRequest } from '../web/lib/approvals.ts';
import { approvalsHtml } from '../web/views/approvals.ts';

const CSS = readFileSync(new URL('../web/styles.css', import.meta.url), 'utf8');

function sampleReq(): ApprRequest {
  const r = SAMPLE.requests[0];
  if (!r) throw new Error('예시 요청 없음');
  return { id: r.id, type: r.type, target: r.target, summary: r.summary, by: r.by, at: r.at, status: r.status };
}

/** 선택자가 정확히 `sel`인 규칙의 선언 목록. */
function decls(sel: string): string[] {
  const out: string[] = [];
  for (const m of CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const sels = (m[1] ?? '').split(',').map((s) => s.trim());
    if (sels.includes(sel)) out.push(...(m[2] ?? '').split(';').map((d) => d.trim().replace(/\s+/g, '')).filter(Boolean));
  }
  return out;
}

test('AC42: 열 머리(th)는 오른쪽 여백 0, 글자 간격 0이고 왼쪽 여백은 td와 같은 6px다', () => {
  const th = decls('.apr-table th');
  assert.ok(th.includes('padding:8px6px'), th.join(';'));
  assert.ok(th.includes('padding-right:0'), th.join(';'));
  assert.ok(th.includes('letter-spacing:0'), th.join(';'));
  // padding-right:0이 padding 축약 뒤에 와야 6px를 덮는다.
  assert.ok(CSS.indexOf('.apr-table th{padding-right:0') > CSS.indexOf('.apr-table th,.apr-table td{padding:8px 6px}'));
});

test('AC42 AC35: Approver role 칸(td.c-role)은 width 100px이고 단어 사이 줄바꿈을 허용한다', () => {
  const role = decls('.apr-table td.c-role');
  assert.ok(role.includes('width:100px'), role.join(';'));
  assert.ok(role.includes('white-space:normal'), role.join(';'));
  const html = approvalsHtml({ requests: [sampleReq()], role: 'ops', filter: 'In Review' });
  assert.match(html, /<td class="c-role">Approver<\/td>/);
});

test('AC44: Request ID 링크 밖의 칸은 링크가 아니고 행 자체가 검토 화면 이동 동작(apr-open, 요청 id)을 가진다', () => {
  const html = approvalsHtml({ requests: [sampleReq()], role: 'ops', filter: 'In Review' });
  const row = /<tr class="click"[^>]*>.*?<\/tr>/s.exec(html)?.[0] ?? '';
  assert.match(row, /^<tr class="click" data-action="apr-open" data-value="REQ-L-0012">/);
  const tds = [...row.matchAll(/<td([^>]*)>(.*?)<\/td>/g)].map((m) => m[2] ?? '');
  assert.equal(tds.length, 8);
  // 링크는 Request ID 칸에만 있다. 나머지 칸 클릭은 행 동작으로 이동한다.
  assert.equal(tds.filter((t) => t.includes('<a ')).length, 1);
  assert.match(tds[0] ?? '', /<a /);
});
