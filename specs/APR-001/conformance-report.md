판정: PASS
회차: 1
차수: 2

# APR-001 정합 체크 리포트

- 대상: `git diff main...HEAD -- . ':(exclude)specs'` (web/app.ts, web/lib/approvals.ts, web/views/approvals.ts, web/views/components.ts, web/styles.css, test/apr-001.test.ts, test/apr-001-verify.test.ts, test/apr-001-change-2.test.ts, e2e/apr-001.test.ts, e2e/apr-001-change.test.ts, e2e/apr-001-verify.test.ts, e2e/apr-001-change-2.test.ts, e2e/apr-001-verify-2.test.ts, e2e/fnd-001-change.test.ts)
- 기준: 보강 2차수 spec.md 전체(R1~R11, AC1~AC44, EX1~EX23, 6장 15행, Q1~Q24), specs/_baseline.md
- 1차수 정합 체크(a6e9295) 뒤 바뀐 파일은 test/apr-001-change-2.test.ts, e2e/apr-001-change-2.test.ts, e2e/apr-001-verify-2.test.ts뿐이고 제품 코드(`web/`)는 그대로다(`git diff a6e9295..HEAD`). spec.md의 바뀐 부분은 R8(Q24 문장), R11(Q23 문장), AC42~AC44, Q23, Q24와 0장 숫자다. AC1~AC41 행과 판정 근거는 같은 코드를 다시 읽어 그대로 유지했고, 새 항목은 코드와 테스트를 직접 읽어 판정했다.
- 직접 실행: `npm test` 275/275 통과, `npm run typecheck`(= lint) 통과, `npm run e2e` 211/211 통과
- manual-checks.md 없음. 화면 항목은 모두 E2E에서 계산된 스타일과 배치로 검사되어 사람 확인이 필요한 항목이 없다.

## 대조표

약어: U = test/apr-001.test.ts, UV = test/apr-001-verify.test.ts, U2 = test/apr-001-change-2.test.ts, E = e2e/apr-001.test.ts, EC = e2e/apr-001-change.test.ts, EV = e2e/apr-001-verify.test.ts, EC2 = e2e/apr-001-change-2.test.ts, EV2 = e2e/apr-001-verify-2.test.ts, V = web/views/approvals.ts, L = web/lib/approvals.ts, A = web/app.ts, CSS = web/styles.css

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | V `approvalsHtml` pageHead | U "AC1", E "AC1 AC2 AC3 AC25 EX1" | ops·appr·co에서 h1 "Approvals", 부제 문구 일치 |
| AC2 | 충족 | V `tabsHtml`(선택 탭에 class on), A `setTab`(ui 유지, renderView) | U "AC2", U "AC2(Q21)", E "AC2: Lending 탭을 눌러도…" | 탭 1개, `class="tab on"`+`aria-selected="true"`, 공통 `tabs()` 출력 불변, 누른 뒤 필터 값 All과 표 innerHTML 동일 |
| AC3 | 충족 | L `APR_FILTERS`, V `select(APR_FILTER_ID…)` | U "AC3", E "AC1 AC2 AC3…" | id apf, 선택지 순서 일치 |
| AC4 | 충족 | L `filterValue`(없으면 In Review), A `ui['apf']`(주소 미기록) | E "AC4 AC5 AC6 AC8…"(reload 후 In Review, 주소 `#/approvals`) | 첫 열기와 새로 고침 모두 확인 |
| AC5 | 충족 | L `filterRequests` | U "AC5 EX4…", UV 불변식 | 세 상태 각각 같은 status만 |
| AC6 | 충족 | L `filterRequests`(`f === 'All'`) | U "AC6 EX6", UV 불변식 | 전체 행 |
| AC7 | 충족 | A 메뉴 클릭 시 `ui = {}`(FND-001), `filterValue` | E "AC7 EX20" | 다른 메뉴 경유와 같은 메뉴 재클릭 둘 다 In Review |
| AC8 | 충족 | V h2 `Lending · ${fmt(list.length, 0)}` | U "AC8 EX22 AC24", UV "AC8 EX22" 경계값 | 0, 999, 1,000, 1,234, 12,345 |
| AC9 | 충족 | V `APR_COLUMNS` | U "AC9" | 8개 순서 일치 |
| AC10 | 충족 | L `filter`(정렬 없음) | U "AC10 EX7", UV 불변식, E "AC10 AC15 AC16 EX7" | 데이터 순서 유지 |
| AC11 | 충족 | components `table(…, 'No requests')` | U "AC11 EX4" | 머리 8개, `<td colspan="8" class="empty">No requests</td>` 한 행 |
| AC12 | 충족 | L `typeLabel` | U "AC12 AC13 EX11~EX19" | 13종 전부 |
| AC13 | 충족 | L `approverRole` | U "AC12 AC13…"(현재 역할 3개 각각) | co면 Compliance Officer, 그 밖 Approver, 역할 무관 |
| AC14 | 충족 | L `requesterName` | U "AC14" | ROLES 4개 |
| AC15 | 충족 | V `rowHtml` `r.by === role ? badge('Your request','info')` | U "AC15 EX1 EX2 EX3", EV "AC15 AC17"(info 토큰 색, 라이트·다크) | 일치 시만 배지, info 색조 |
| AC16 | 충족 | A `setRole`(같은 화면이면 ui 유지 후 render) | U "AC16", E "AC10 AC15 AC16 EX7"(#role 전환) | 바뀐 역할 기준 배지, 필터 유지 |
| AC17 | 충족 | L `statusTone`, V badge | U "AC17", EV "AC15 AC17"(토큰 색) | ok/bad/warn, 글자 = status |
| AC18 | 충족 | V `tr data-action="apr-open" data-value`, A `apr-open` → `navigate('review', id)` | E "AC18 EX21"(칸 2·4·5·8), EC "6장(Q22)" | 주소 `#/review/REQ-L-0012`, 위치 표시 Request, 이력 +1 |
| AC19 | 충족 | V `<a class="clip" href="#/review/<id>">` | U "AC18 AC19 EX21", E "AC19" | a 요소, Tab 초점 후 Enter로 이동 |
| AC20 | 충족 | V `clipCell` `esc(value)` | U "AC20 EX1 EX10", UV "AC20 AC23 AC27" | 변환 없음, 특수 문자 글자 그대로, 새 요소 없음 |
| AC21 | 충족 | V `td class="b c-id"`, CSS `.b{font-weight:700}` | E "AC21 AC22" | 계산된 font-weight 비교 |
| AC22 | 충족 | V `tr class="click"`, CSS `tr.click{cursor:pointer}` | E "AC21 AC22" | 요청 행 pointer, td.empty는 pointer 아님 |
| AC23 | 충족 | V `clipCell`(td title, `.clip`), CSS `.apr-table .clip` | E "AC23 AC27 AC29 AC30 EX23", EV "AC23 AC27 B11", U "AC23 AC27" | ellipsis·nowrap·넘침·한 줄 높이, title 전체 값과 특수 문자 그대로, 문서 가로 스크롤 없음 |
| AC24 | 충족 | V 전체 행 렌더 | U "AC8 EX22 AC24"(1,000·1,234건), E "AC27 AC30"(1,234건) | 상한 없음 |
| AC25 | 충족 | components `select(…, ariaLabel)`, V `'Status'` | U "AC25", E "AC1 AC2 AC3 AC25 EX1" | aria-label Status, `labels.length` 0 |
| AC26 | 충족 | CSS 기존 `:focus-visible`(var(--accent)) | E "AC26"(라이트·다크) | outline-style≠none, width>0, 색 = --accent 값 |
| AC27 | 충족 | V `clipCell` 6칸, CSS `.clip` | E "AC27 AC30"(ellipsis 6개, 넘침), E "AC28", EV "AC23 AC27 B11" | title 값 id/label/name/at, 배지 글자 미포함 |
| AC28 | 충족 | V `.by` 안 `.clip`+badge, CSS `.by .clip{min-width:0}`, `.by .badge{flex:none}` | E "AC28" | 이름 넘침·ellipsis, 배지 scrollWidth≤clientWidth, 칸 안 |
| AC29 | 충족 | V `clipCell`(늘 title) | U "AC23 AC27 AC29 EX23", UV 불변식 | 짧은 값에도 title |
| AC30 | 충족 | CSS 최대 폭 | E "AC23…AC30 EX23", E "AC27 AC30", EV "B10 AC30" | 1280px .table-wrap·문서 가로 스크롤 없음 |
| AC31 | 충족 | A `onClick` 448행(행 안 링크는 행 동작을 실행하지 않음) | EC "AC31"(Ctrl, Shift, 가운데 클릭. Meta는 darwin에서만) | 주소 `#/approvals`, 목록 그대로 |
| AC32 | 충족 | 브라우저 링크 이동 + A `onLocation` | EC "AC32" 두 건(클릭, Tab+Enter) | history.length 정확히 +1 |
| AC33 | 충족 | CSS `.apr-table td{font-size:12px}`, `th,td{padding:8px 6px}`, `.c-* max-width` | EC "AC33" | 8칸 12px/6px/6px, 최대 폭 6개 값과 긴 값에서 폭 상한 |
| AC34 | 충족 | CSS 폭, `th{padding-right:0;letter-spacing:0}`, `td.c-role{width:100px}` | EC "AC34"(역할 3개), EV "B10 AC30" | .clip·.badge 넘침 없음, 머리 8개 넘침 없음·한 줄 |
| AC35 | 충족 | CSS `.apr-table th,.apr-table td.c-role{white-space:normal}` | EC "AC35" | 9개 요소 nowrap/pre 아님 |
| AC36 | 충족 | 공통 `.table-wrap{overflow-x:auto}` | EC "AC36 6장(400px)", E "B11" | .table-wrap 넘침>0, 문서 넘침 없음 |
| AC37 | 충족 | A `registerView('approvals', { tabs: APR_TABS })`, `setTab` replaceState | EC "AC37" | 주소 `#/approvals?tab=Lending`, history.length 불변 |
| AC38 | 충족 | CSS `tr.click:hover td{background:var(--head)}` | EC "AC38"(라이트·다크) | hover 전후, 빈 행 불변 |
| AC39 | 충족 | CSS `.apr-table a.clip{color:inherit;text-decoration:underline}` | EC "AC39"(라이트·다크) | 글자색 = td, underline |
| AC40 | 충족 | V `<div class="apr-head"><h2>…</h2>${filter}</div>` | U "AC40(Q20)", EC "AC40" | 같은 부모, 카드 안 |
| AC41 | 충족 | A `onChange`(runOn → render → 같은 id 초점) | EC "AC41", EV "B13 AC2 AC5" | 화살표 키로 변경, 제목·표 갱신, activeElement #apf |
| AC42 | 충족 | CSS `.apr-table th,.apr-table td{padding:8px 6px}` 뒤의 `.apr-table th{padding-right:0;letter-spacing:0}`, `.apr-table td.c-role{width:100px}`, `.apr-table th,.apr-table td.c-role{white-space:normal}` | U2 "AC42", "AC42 AC35", EC2 "AC42"(ops·appr·co), EV2 "AC42" | th 8개 계산된 padding-left 6px, padding-right 0px. td.c-role에 적용된 규칙의 width 값 목록이 정확히 `['100px']`, white-space nowrap/pre 아님. letter-spacing은 Chrome이 0의 계산값을 "normal"로 돌려주므로 EC2가 th에 적용된 마지막 규칙 값 `0px`을 보고, EV2가 그려진 글자 폭이 0px 덧씌운 폭과 같고 .03em과 다름을 확인 |
| AC43 | 충족 | CSS 최대 폭(`.c-* .clip{max-width}`), th 여백·글자 간격, `td.c-role{width:100px}`, V 전체 행 렌더 | EC2 "AC43"(ops·appr·co) | 1280px, 1,234건(h2 "Lending · 1,234", 행 1,234개), Request ID·Target·Key facts·Requested at 300자 값이 넘침, Type·Requested by는 RT 13종·ROLES 전부를 돌려 넣고 배지 포함. `.table-wrap` scrollWidth−clientWidth ≤ 0, 문서 가로 스크롤 없음, th 8개 글자 Range의 줄 수 1 |
| AC44 | 충족 | V `<tr class="click" data-action="apr-open" data-value=id>`(링크는 Request ID 칸에만), A `registerAction(APR_OPEN_ACTION, id => navigate('review', id))`, `navigate`가 다른 화면이면 `writeHash(…, push)` | U2 "AC44", EC2 "AC44"(Request ID 밖 7칸 각각), EV2 "AC44 AC18"(5행 중 2~5번째 행) | 클릭 뒤 주소 `#/review/<그 행 id>`, `history.length` 정확히 +1, goBack 뒤 `#/approvals`, h1 Approvals와 목록 행 |

### 4.1 예시

| 항목 | 판정 | 검증 테스트 | 근거 |
|---|---|---|---|
| EX1 | 충족 | U "AC20 EX1 EX10", U "AC15…", E "AC1 AC2 AC3 AC25 EX1" | 8칸 글자, info·warn 배지 |
| EX2 | 충족 | U "AC15 EX1 EX2 EX3" | appr: 배지 없음 |
| EX3 | 충족 | U "AC15 EX1 EX2 EX3" | co: 배지 없음, Approver |
| EX4 | 충족 | U "AC5…", U "AC11 EX4", E "AC4 AC5…" | Lending · 0, No requests |
| EX5 | 충족 | U "AC5…", E "AC4 AC5…" | 같음 |
| EX6 | 충족 | U "AC6 EX6" | Lending · 1, REQ-L-0012 |
| EX7 | 충족 | U "AC10 EX7", E "AC10 AC15 AC16 EX7" | 순서, Type, Approver role, 배지, Status 톤 |
| EX8 | 충족 | U "AC5 … EX8 EX9" | REQ-L-0014, Dana Park, 배지 없음 |
| EX9 | 충족 | U "AC5 … EX8 EX9" | REQ-L-0013, Ops Lee + 배지 |
| EX10 | 충족 | U "AC20 EX1 EX10" | `<b>X</b>` 글자, b 요소 없음 |
| EX11~EX19 | 충족 | U "AC12 AC13 EX11~EX19" | 13종 표시 이름과 승인 역할 |
| EX20 | 충족 | E "AC7 EX20" | Approved → Dashboard → Approvals: In Review, Lending · 1, REQ-L-0012 |
| EX21 | 충족 | E "AC18 EX21" | `#/review/REQ-L-0012` |
| EX22 | 충족 | U "AC8 EX22 AC24" | Lending · 1,234, 행 1,234 |
| EX23 | 충족 | E "AC23 AC27 AC29 AC30 EX23" | title 6칸 값, 배지 안 잘림, 가로 스크롤 없음 |

### 6장 엣지 케이스

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| 요청 목록이 비어 있다 | 충족 | V, components `table` | U "6장: 요청 목록이 비어 있으면…", EV "B14"(빈 목록, 오류 없음) | Lending · 0, No requests |
| 고른 상태의 요청이 없다 | 충족 | V `select(…, o.filter)` | U "6장: …"(필터 4개 selected 유지), E "AC4 AC5…" | 필터 값 유지 |
| 현재 역할이 lp | 충족 | 화면 코드에 권한 검사 없음(V, A 등록부). 경로 처리는 FND-001 `web/lib/route.ts` | 코드 확인. lp 경로는 FND-001 테스트 범위 | 이 화면에 별도 권한 검사를 두지 않음 |
| 현재 역할이 ops, appr, co | 충족 | V `rowHtml`(배지만 역할 의존) | U "6장: ops, appr, co…", UV 불변식 6장 | 배지 제거 시 HTML 동일 |
| 형식 이탈 | 충족(처리 규칙 없음) | L `typeInfo`, `requesterName`(앞단 보장 전제) | 해당 없음 | Q1: 화면 처리 규칙을 두지 않는다 |
| 필터 변경 후 검토 화면 갔다 돌아옴(Q22) | 충족 | A `onLocation`/`navigate`가 ui 비움 | EC "6장(Q22)"(뒤로 가기, 메뉴), EV "6장 AC4", "6장 AC7" | In Review, 제목·표 In Review 기준 |
| 여섯 칸 값이 매우 길다 | 충족 | V, CSS | E "AC23…", "AC27 AC30", "AC28", EC "AC33" | 말줄임, title, 배지 보존, 최대 폭, 1280px 가로 스크롤 없음 |
| 화면 폭 400px | 충족 | `.table-wrap` | EC "AC36…", E "B11", EV "AC23 AC27 B11" | |
| 수정 키·가운데 클릭 | 충족 | A `onClick` 448행 | EC "AC31" | |
| 짧은 값에도 title | 충족 | V `clipCell` | U "AC23 AC27 AC29 EX23", UV 불변식 | |
| 요청이 매우 많다 | 충족 | V | U "AC8 EX22 AC24", E "AC27 AC30"(1,234건) | |
| 같은 행을 빠르게 여러 번 | 충족 | A `apr-open` | EV "6장 AC18"(clickCount 3) | 같은 검토 화면, 오류 없음 |
| 다른 화면에서 새 요청 생성 | 충족 | L 정렬 없음 | UV "6장: 새 요청이 배열 앞에…", EV "6장: APR-002에서 승인되면…" | 배열 순서 그대로 |
| APR-002 승인·반려 | 충족 | L `filterRequests`, `statusTone` | UV "6장: APR-002에서 승인되면…", EV 같은 이름 | In Review에서 빠지고 Approved에 ok 배지 |
| 외부 호출 실패 | 충족(해당 없음) | 외부 호출 없음 | 해당 없음 | 레포 데이터만 읽음 |

### 미결 질문 답변

| 항목 | 판정 | 근거 |
|---|---|---|
| Q1 | 충족 | 형식 이탈 처리 코드 없음(L 주석과 `typeInfo`) |
| Q2 | 충족 | AC15와 같음(`badge(…,'info')`, EV 토큰 색) |
| Q3 | 충족 | 역할 키 비교(`r.by === role`), 사용자 식별 필드 없음 |
| Q4 | 충족 | AC20(at 그대로, 시간대 표기 없음) |
| Q5 | 충족 | RT 13종 그대로(L `typeLabel`) |
| Q6 | 충족 | AC19, AC18(링크 + 행 클릭 보조). 행 안 버튼은 없음 |
| Q7 | 충족 | AC4, AC7(필터 주소 미기록, 메뉴 클릭 초기화) |
| Q8 | 충족 | AC23. 메뉴 99+는 0장에서 FND-001 범위로 뺐다 |
| Q9 | 충족 | AC8, AC24 |
| Q10 | 충족 | AC25 |
| Q11 | 충족 | AC18이 FND-001 주소 `#/review/<id>`로 판정됨 |
| Q12 | 충족 | AC22, AC26 |
| Q13 | 충족 | AC27 |
| Q14 | 충족 | AC27, AC28, AC29, AC30. 최대 폭은 Q16으로 스펙에 확정 |
| Q15 | 충족 | AC31, AC32 |
| Q16 | 충족 | AC33~AC36 |
| Q17 | 충족 | AC37 |
| Q18 | 충족 | AC38 |
| Q19 | 충족 | AC39 |
| Q20 | 충족 | AC40, AC41, 공통 `select()` 선택 인자 `ariaLabel` |
| Q21 | 충족 | AC2(이 화면만 class on, 공통 `tabs()` 불변을 U "AC2(Q21)"이 검사) |
| Q22 | 충족 | 6장 해당 행 |
| Q23 | 충족 | AC42, AC43(th 왼쪽 6px·오른쪽 0·글자 간격 0, td.c-role width 100px, 1,234건 1280px). 400px 부분은 AC36(EC "AC36 6장(400px)") |
| Q24 | 충족 | AC44(행 클릭 이력 +1, 뒤로 가기 `#/approvals`) |

### 공통 기준

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | `npm test` 275/275, `npm run e2e` 211/211 직접 실행 |
| B2 | 충족 | `npm run typecheck`(= lint) 통과 |
| B3 | 충족 | 아래 "기존 코드 수정"의 세 곳은 모두 스펙(R1·Q17, R8·Q15, R2·Q20)이 요구한 변경이고 기존 화면 동작은 바뀌지 않음 |
| B10 | 충족 | EV "B10 AC30", E "R11 B10", EC "AC34", EC2 "AC43" |
| B11 | 충족 | E "B11", EC "AC36", EV "AC23 AC27 B11" |
| B12 | 충족 | 각 E2E의 `errors` 빈 배열, EV "B12 AC22" |
| B13 | 충족 | EV "B13 AC2 AC5", E "AC19", EC "AC32", "AC41" |
| B14 | 충족 | EV "B14" 라이트·다크(기본, hover, 빈 목록) |
| B20~B22 | 해당 없음 | API 변경 없음 |

## 인터페이스 불일치

없음. 새 데이터 필드나 API가 없다. `requests`의 `id`, `type`, `target`, `summary`, `by`, `at`, `status`, `RT`의 `label`·`role`, `ROLES`의 `name`만 읽는다. 검토 화면 주소는 `formatHash('review', id)` = `#/review/<id>`, 탭 주소는 FND-001 탭 등록으로 `#/approvals?tab=Lending`이다. `ApprRequest`(L)는 화면이 읽는 필드의 타입 선언일 뿐 데이터 형식을 바꾸지 않는다.

## 스펙 밖 변경

없음.

## 기존 코드 수정

| 파일 위치 | 내용 | 동작 변화 |
|---|---|---|
| web/views/components.ts `select()` | 다섯째 선택 인자 `ariaLabel`을 더해 주면 `aria-label`을 단다(Q20 답변이 채택한 구현) | 기존 호출(인자 4개 이하)은 출력이 같다(U "AC25"가 `select('x',['A'],'A')` 출력을 확인) |
| web/app.ts `onClick()` 446~448행 | `data-action` 요소 안의 `a[href]`를 누르면 행 동작을 실행하지 않고 브라우저 링크 이동에 맡긴다(R8, Q15) | 기존 화면에는 `data-action` 요소 안 링크가 없어(링크는 메뉴와 Request ID 링크뿐) 기존 동작은 같다 |
| e2e/fnd-001-change.test.ts "AC105 AC112 EX40 EX41" | 탭 줄이 없어야 하는 주소 목록에서 `#/approvals`를 뺐다 | 테스트 기대 축소. APR-001이 Approvals에 Lending 탭을 등록해(R1, AC37) 이 AC의 조건(탭 등록 없음)에서 빠진 것이라 스펙이 요구한 변화다 |

## 제외 항목 침범

없음. 검토 화면, 승인·반려, 요청 생성, 다른 승인 탭, 메뉴 대기 건수와 99+ 줄임, 공통 `tabs()`의 class on 변경(U "AC2(Q21)"이 공통 출력 불변 확인)은 구현되지 않았다. 행 이동 대상은 FND-001의 검토 화면 자리다.

## 스펙 질문

1. AC43의 조건 "말줄임 대상 여섯 칸의 값이 각 칸 최대 폭(AC33)보다 길다" 중 Type과 Requested by 칸은 값이 `RT` 표시 이름과 `ROLES` 이름에서만 오고(5.1 입력 계약), AC34가 이 값들은 1280px에서 말줄임되지 않는다고 정해 조건이 생기지 않는다. EC2 "AC43"은 네 칸만 최대 폭보다 길게 하고 두 칸은 `RT`·`ROLES` 전부로 채운다. 조건을 "생길 수 있는 칸(Request ID, Target, Key facts, Requested at)"으로 고칠지 정하면 된다. 판정에는 반영하지 않았다(CSS 최대 폭이 여섯 칸 모두에 걸려 있어 더 긴 값이 와도 폭은 같다).

## 사람 확인 요청

없음.

## 변이 분류 이의

없음. 2차수 verify-report.md의 "다" 3건(1차수와 같은 변이, 코드 변경 없음)(web/app.ts:448:7 두 건, 448:24)을 코드에서 확인했다. 결과가 달라지는 입력은 `data-action` 조상이 없는 `a[href]`를 클릭하는 경우(앞의 두 건, `null.contains` 예외)와 `data-action`이 붙은 `a[href]`를 클릭하는 경우(셋째 건)뿐이다. web 아래 `a[href]`는 `web/views/shell.ts`의 메뉴 링크(`#nav a[data-key]`, 441행 이전에서 처리 후 return)와 `web/views/approvals.ts`의 Request ID 링크(늘 `tr[data-action]` 안, 자체에는 `data-action` 없음)뿐이라 현재 코드에서 그 입력이 생기지 않는다.

## 검증 agent에게 요청할 사항

없음.

## 개발 agent에게 요청할 수정 사항

없음.
