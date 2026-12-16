판정: PASS
회차: 1
차수: 0

# APR-001 정합 체크 리포트

대조 범위: `git diff main...HEAD -- . ':(exclude)specs'` (10개 파일: web/app.ts, web/lib/approvals.ts, web/views/approvals.ts, web/views/components.ts, web/styles.css, test/apr-001.test.ts, test/apr-001-verify.test.ts, e2e/apr-001.test.ts, e2e/apr-001-verify.test.ts, e2e/fnd-001-change.test.ts)

직접 실행한 명령: `npm test` 270개 통과, `npm run lint` 통과, `npm run typecheck` 통과, `npm run e2e` 193개 통과.

## 대조표

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | web/views/approvals.ts `approvalsHtml` (`pageHead`) | test/apr-001.test.ts "AC1"(ops, appr, co), e2e/apr-001.test.ts "AC1 AC2 AC3 AC25 EX1" | h1 "Approvals", 부제 문구를 세 역할로 검사 |
| AC2 | 충족 | web/views/approvals.ts `tabsHtml`, web/app.ts `registerView('approvals', {tabs: APR_TABS})` | test "AC2", e2e "AC2: Lending 탭을 눌러도…", e2e-verify "B13 AC2 AC5" | 탭 하나, class `on`과 aria-selected, 탭 클릭 뒤 필터 값과 표 HTML이 같음을 브라우저에서 확인 |
| AC3 | 충족 | approvals.ts `select(APR_FILTER_ID, APR_FILTERS…)`, lib/approvals.ts `APR_FILTERS` | test "AC3", e2e "AC1 AC2 AC3 AC25 EX1" | id `apf`, 선택지 순서 |
| AC4 | 충족 | lib/approvals.ts `filterValue`(없으면 In Review), 필터는 `ui['apf']`에만 저장 | test "AC4 AC7", e2e "AC4 AC5 AC6 AC8…" | 처음 열 때 In Review, 필터 바꿔도 주소 `#/approvals`, 새로 고침 뒤 In Review |
| AC5 | 충족 | lib/approvals.ts `filterRequests` | test "AC5 EX4 EX5 EX8 EX9", test-verify 불변식, e2e "AC4 AC5…" | status가 같은 요청만 |
| AC6 | 충족 | `filterRequests` (`f === 'All'`) | test "AC6 EX6", test-verify 불변식 | 모든 요청 |
| AC7 | 충족 | web/app.ts 메뉴 클릭·`navigate`가 `ui = {}`(FND-001), `filterValue` | e2e "AC7 EX20", e2e-verify "6장 AC7" | 다른 메뉴 다녀옴, 같은 메뉴 다시 누름 둘 다 In Review와 In Review 기준 표 |
| AC8 | 충족 | approvals.ts `Lending · ${fmt(list.length, 0)}` | test "AC8 EX22 AC24", test-verify "AC8 EX22"(999, 1,000, 12,345), 불변식 | 0, 1, 1,234 등 |
| AC9 | 충족 | approvals.ts `APR_COLUMNS` | test "AC9" | 8개 순서 |
| AC10 | 충족 | `filterRequests`(Array.filter, 정렬 없음) | test "AC10 EX7", test-verify 불변식, e2e "AC10 AC15 AC16 EX7" | 데이터 순서 |
| AC11 | 충족 | components.ts `table(…, 'No requests')` | test "AC11 EX4", e2e "AC4 AC5…"(`td.empty[colspan="8"]`) | 머리 8개, colspan 8 행 하나 |
| AC12 | 충족 | lib/approvals.ts `typeLabel` | test "AC12 AC13 EX11~EX19"(13종 전부, 키 집합이 RT와 같음을 확인) | `RT[type].label` |
| AC13 | 충족 | lib/approvals.ts `approverRole` | 같은 테스트(현재 역할 ops, appr, co 각각) | co면 Compliance Officer, 그 밖 Approver, 현재 역할 무관 |
| AC14 | 충족 | lib/approvals.ts `requesterName`, approvals.ts `rowHtml` | test "AC14"(ops, appr, co, lp) | `ROLES[by].name`으로 시작 |
| AC15 | 충족 | approvals.ts `rowHtml` (`r.by === role ? badge('Your request','info')`) | test "AC15 EX1 EX2 EX3", e2e-verify "AC15 AC17"(라이트·다크에서 배지 색이 `--info` 토큰) | 같으면 info 배지, 다르면 없음 |
| AC16 | 충족 | web/app.ts `setRole`(같은 화면이면 ui 유지, 다시 그림), `render: c.role` | e2e "AC10 AC15 AC16 EX7", test "AC16" | 역할을 co, appr로 바꾸면 배지 행이 바뀌고 필터 값 유지 |
| AC17 | 충족 | lib/approvals.ts `statusTone`, approvals.ts Status 칸 | test "AC17", e2e-verify "AC15 AC17" | 글자=status, 톤 ok/bad/warn |
| AC18 | 충족 | approvals.ts `<tr … data-action="apr-open" data-value=id>`, app.ts `registerAction(APR_OPEN_ACTION, navigate('review', id))` | e2e "AC18 EX21"(2, 4, 5, 8번째 칸), e2e-verify "6장 AC18" | 주소 `#/review/REQ-L-0012`, crumb "Home / Approvals / Request" |
| AC19 | 충족 | approvals.ts Request ID 칸 `<a class="clip" href="#/review/<id>">`, app.ts 446~448행(링크 안 클릭은 행 동작을 건너뜀) | e2e "AC19", "AC18 AC19", e2e-verify "B13 AC2 AC5" | `a` 요소, href, Tab으로 초점 이동 후 Enter로 이동 |
| AC20 | 충족 | approvals.ts `clipCell`(`esc`), Request ID 링크 `esc` | test "AC20 EX1 EX10", test-verify 불변식, "AC20 AC23 AC27"(엔티티 모양 글자, 시각 문자열) | 변환 없음, 시간대 표기 없음, 새 요소 없음 |
| AC21 | 충족 | approvals.ts `b c-id` class, styles.css `.b{font-weight:700}` | e2e "AC21 AC22"(계산된 font-weight 비교) | Request ID > Type |
| AC22 | 충족 | approvals.ts `tr class="click"`, styles.css `tr.click{cursor:pointer}` | e2e "AC21 AC22" | 요청 행 칸 pointer, `td.empty` pointer 아님 |
| AC23 | 충족 | approvals.ts `clipCell`(td `title`, `.clip`), styles.css `.apr-table .clip`, `.c-target`, `.c-facts` 최대 폭 | e2e "AC23 AC27 AC29 AC30 EX23", e2e-verify "AC23 AC27 B11"(400, 800px), test "AC23 AC27"(특수 문자 title) | ellipsis, nowrap, 넘침, 한 줄 높이, title=전체 값, 문서 가로 스크롤 없음 |
| AC24 | 충족 | 페이지 나눔 코드 없음 | test "AC8 EX22 AC24"(1,234건, 1,000건), test-verify 12,345건, e2e "AC27 AC30"(1,234건) | 상한 없음 |
| AC25 | 충족 | components.ts `select(…, ariaLabel)`, approvals.ts `'Status'` | test "AC25", e2e "AC1 AC2 AC3 AC25 EX1"(`labels.length` 0) | aria-label "Status", 가리키는 label 없음 |
| AC26 | 충족 | styles.css 기존 공통 `:focus-visible`(변경 없음), 링크는 `a` 요소 | e2e "AC26"(light, dark) | outline-style none 아님, 폭>0, 색 = `--accent` 토큰 |
| AC27 | 충족 | `clipCell`, styles.css `.c-id`, `.c-type`, `.c-by .by`, `.c-at` 최대 폭 | e2e "AC27 AC30"(긴 id·at), "AC28", e2e-verify "AC23 AC27 B11", test "AC23 AC27 AC29 EX23", "AC23 AC27" | ellipsis와 title. Requested by title은 이름만. Type은 RT 13종 표시 이름이 최대 폭에 들어가 실제로 넘치지 않지만 같은 `.clip` 규칙과 title을 받음을 확인 |
| AC28 | 충족 | approvals.ts `<span class="by"><span class="clip">이름</span> 배지</span>`, styles.css `.by .badge{flex:none}`, `.by .clip{min-width:0}` | e2e "AC28"(칸을 좁혀 이름 넘침), "AC23 AC27 AC29 AC30 EX23" | 이름만 말줄임, 배지 scrollWidth ≤ clientWidth, 배지가 칸 안 |
| AC29 | 충족 | `clipCell`이 늘 title을 단다 | test "AC23 AC27 AC29 EX23"(짧은 값), test-verify 불변식, "AC20 AC29"(빈 값) | 넘치지 않아도 title |
| AC30 | 충족 | styles.css `.apr-table` 칸 폭, 글자 크기 | e2e "AC23 AC27 AC29 AC30 EX23", "AC27 AC30", e2e-verify "B10 AC30" | 1280px에서 `.table-wrap`, 문서 가로 스크롤 없음 |

### 4.1 예시

| 항목 | 판정 | 검증 테스트 | 근거 |
|---|---|---|---|
| EX1 | 충족 | e2e "AC1 AC2 AC3 AC25 EX1", test "AC20 EX1 EX10", "AC15 EX1…" | 제목 "Lending · 1", 8칸 글자, info·warn 배지 |
| EX2 | 충족 | test "AC15 EX1 EX2 EX3" | appr: "Ops Lee", 배지 없음 |
| EX3 | 충족 | 같은 테스트 | co: 배지 없음, Approver |
| EX4 | 충족 | test "AC5…", "AC11 EX4", e2e "AC4 AC5…" | Lending · 0, No requests |
| EX5 | 충족 | 같은 테스트 | Rejected |
| EX6 | 충족 | test "AC6 EX6", e2e "AC4 AC5…" | All, 1행 |
| EX7 | 충족 | test "AC10 EX7", e2e "AC10 AC15 AC16 EX7" | 순서, Type, Approver role, 배지, Status 톤 |
| EX8 | 충족 | test "AC5 … EX8" | REQ-L-0014, Dana Park, 배지 없음 |
| EX9 | 충족 | test "AC5 … EX9" | REQ-L-0013, Ops Lee + 배지 |
| EX10 | 충족 | test "AC20 EX1 EX10" | 글자 `<b>X</b>`, b 요소 없음 |
| EX11~EX19 | 충족 | test "AC12 AC13 EX11~EX19" | 13종 표시 이름과 승인 역할 전부 |
| EX20 | 충족 | e2e "AC7 EX20" | In Review, Lending · 1, REQ-L-0012 |
| EX21 | 충족 | e2e "AC18 EX21" | `#/review/REQ-L-0012` |
| EX22 | 충족 | test "AC8 EX22 AC24", e2e "AC27 AC30" | Lending · 1,234, 1,234행 |
| EX23 | 충족 | e2e "AC23 AC27 AC29 AC30 EX23" | title 값 전부, 배지 잘림 없음, 가로 스크롤 없음 |

### 6. 엣지 케이스·오류 처리

| 행 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| 요청 목록이 비어 있다 | 충족 | `table` 빈 행 | test "6장: 요청 목록이 비어 있으면…"(네 필터), e2e-verify B14(빈 목록) | Lending · 0, No requests, 예외 없음 |
| 고른 상태의 요청이 없다 | 충족 | 같음 | test "6장…"(선택값 유지), e2e-verify "B12 AC22"(필터 Approved 유지) | 필터 값 그대로 |
| 현재 역할이 lp | 충족 | approvals 화면에 권한 검사 없음(코드 확인). 메뉴 차단은 FND-001 | 기존 FND-001 E2E(통과) | 화면에 따로 검사를 두지 않음 |
| 현재 역할이 ops, appr, co | 충족 | `rowHtml`의 배지 조건만 역할에 의존 | test "6장: ops, appr, co 모두 같은 목록…", test-verify 불변식 6장 | 배지를 지우면 HTML이 같음 |
| 형식 이탈(type, by, status, id 중복, 빈 id, null) | 충족 | 처리 규칙 없음(lib/approvals.ts 주석, 5.1) | 해당 없음(처리 규칙을 두지 않는 것이 요구) | 화면에 처리 코드 없음 |
| 필터를 바꾼 뒤 검토 화면에 갔다가 돌아온다 | 충족 | app.ts `onLocation`/`navigate`의 `ui = {}`(FND-001 R21) | e2e-verify "6장 AC4"(뒤로 가기), "6장 AC7"(메뉴) | In Review |
| 여섯 칸 값이 매우 길다 | 충족 | AC23, AC27, AC28, AC30과 같음 | 같음 | |
| 여섯 칸 값이 짧다 | 충족 | AC29와 같음 | 같음 | |
| 요청이 매우 많다 | 충족 | AC8, AC24와 같음 | 같음 | |
| 같은 행을 빠르게 여러 번 누른다 | 충족 | `navigate` | e2e-verify "6장 AC18" | 같은 주소, 오류 없음 |
| 다른 화면에서 새 요청이 만들어졌다 | 충족 | 데이터 순서 그대로 | test-verify "6장: 새 요청이 배열 앞에…", e2e-verify "6장: APR-002에서 승인되면…" | 맨 위에 보임 |
| APR-002에서 승인·반려되었다 | 충족 | `filterRequests`, `statusTone` | test-verify "6장: APR-002에서 승인되면…", e2e-verify 같은 이름 | In Review에서 빠지고 Approved에 ok 배지 |
| 외부 호출 실패 | 충족 | 외부 호출 없음(코드 확인) | 해당 없음 | |

### 공통 기준(specs/_baseline.md)

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | `npm test` 270개, `npm run e2e` 193개 모두 통과(직접 실행) |
| B2 | 충족 | `npm run lint`, `npm run typecheck` 통과(직접 실행) |
| B3 | 충족 | 아래 "기존 코드 수정" 3건 모두 기존 화면 동작을 바꾸지 않음. fnd-001-change 테스트 수정은 APR-001이 요구한 탭 등록의 결과 |
| B10 | 충족 | e2e "R11 B10", e2e-verify "B10 AC30"(RT 13종 × 요청자 4명 × 현재 역할 3개, 잘림 없음, 열 머리 한 줄) |
| B11 | 충족 | e2e "B11", e2e-verify "AC23 AC27 B11"(400px) |
| B12 | 충족 | APR E2E 대부분이 `errors` 빈 배열 확인, e2e-verify "B12 AC22" |
| B13 | 충족 | e2e "AC19", e2e-verify "B13 AC2 AC5"(탭 Enter, Tab으로 필터, 화살표로 값 변경, Tab으로 링크) |
| B14 | 충족 | e2e-verify "B14: light/dark …"(배지 네 톤, hover 행, No requests 포함) |
| B20~B22 | 해당 없음 | API 변경 없음 |

### 미결 질문 답변

| 질문 | 판정 | 반영 항목 | 근거 |
|---|---|---|---|
| Q1 | 충족 | 5.1, 6장 형식 이탈 행 | 화면에 형식 이탈 처리 없음 |
| Q2 | 충족 | AC15 | `badge(…, 'info')`, 색이 `--info` 토큰(e2e-verify) |
| Q3 | 충족 | AC15 | 역할 키 비교, 사용자 식별 필드 추가 없음 |
| Q4 | 충족 | AC20 | `at` 그대로 |
| Q5 | 충족 | AC12 | `RT` 13종 그대로, 새 유형 없음 |
| Q6 | 충족 | AC19, R8 | Request ID 링크, 행 클릭은 보조. "행 안 버튼"은 이 화면에 없음 |
| Q7 | 충족 | AC4, AC7 | 필터는 ui 상태, 주소에 없음 |
| Q8 | 충족 | AC23 | 말줄임 + title. "99+"는 0장에서 FND-001 범위로 뺌 |
| Q9 | 충족 | AC8, AC24 | |
| Q10 | 충족 | AC25 | |
| Q11 | 충족 | AC16, AC18 | `#/review/<id>` |
| Q12 | 충족 | AC22, AC26 | |
| Q13 | 충족 | AC27 | |
| Q14 | 충족 | AC27~AC30 | 칸 최대 폭은 styles.css 152~160행에 정함 |

## 인터페이스 불일치

없음. 스펙 5장은 새 필드·API를 만들지 않는다고 정했고, 구현은 `requests`의 `id`, `type`, `target`, `summary`, `by`, `at`, `status`, `RT`의 `label`, `role`, `ROLES`의 `name`, 현재 역할(`c.role`), FND-001 주소 `formatHash('review', id)`만 읽는다. `web/data/sample.ts`는 바뀌지 않았다. 새로 내보낸 이름(`ApprRequest`, `APR_FILTERS`, `APR_TABS`, 동작 이름 `apr-filter`, `apr-open`)은 이 화면 안의 구현 이름이다.

## 스펙 밖 변경

없음.

## 기존 코드 수정

| 위치 | 내용 | 동작 변화 |
|---|---|---|
| web/views/components.ts `select()` (68~78행) | 다섯째 선택 인자 `ariaLabel`을 더하고, 주면 `aria-label` 속성을 단다(AC25용) | 없음. 인자를 주지 않으면 출력이 예전과 같다(test "AC25"가 `select('x',['A'],'A')` 출력을 확인). 기존 호출부는 인자를 주지 않는다 |
| web/app.ts `onClick()` (446~448행) | `data-action` 요소 안의 `a[href]`를 누르면 행 동작을 실행하지 않고 브라우저 링크 이동에 맡긴다(R8, Q6용) | 기존 화면에는 없음. 현재 `a[href]`는 메뉴 링크(앞에서 처리하고 return)와 이 스펙의 Request ID 링크뿐이고, `data-action`은 `button`과 이 스펙의 요청 행에만 붙는다. 기존 E2E 모두 통과 |
| e2e/fnd-001-change.test.ts "AC105 AC112 EX40 EX41" (70행) | "탭을 등록하지 않은 빈 자리" 주소 목록에서 `#/approvals`를 뺐다 | 테스트 조건 변경. 앱 쪽 변화는 APR-001 AC2가 요구한 Lending 탭 등록의 결과다(Approvals가 더는 "탭 없는 빈 자리"가 아니다). 나머지 주소의 검사는 그대로 |

## 제외 항목 침범

없음. 검토 화면, 승인·반려, 요청 생성, 다른 승인 탭, 메뉴 대기 건수, 역할 관리 코드는 더하지 않았다. 검토 화면은 FND-001의 `#/review/<id>` 자리로 이동만 한다. 공통 부품 `select()`에 선택 인자를 더한 것은 위 "기존 코드 수정"에 적었다(공통 부품 자체를 새로 만들거나 기존 동작을 바꾸지 않음).

## 스펙 질문

판정에 영향 없음.

1. Request ID 링크를 Ctrl/⌘ 클릭, Shift 클릭, 가운데 클릭할 때 현재 탭이 목록에 남아야 하는지 스펙이 정하지 않았다. 지금 구현은 현재 탭을 그대로 둔다(web/app.ts 448행). 검증 리포트의 "나" 변이 2건(448:7 `if (false)`, 448:24 `act === anchor`)이 이 동작을 바꾸고 테스트가 잡지 못한다.
2. AC2 "FND-001 공통 탭 부품의 선택 class `on`": FND-001 `tabs()`는 class `on`을 붙이지 않고 `aria-selected`만 쓴다. 구현은 이 화면에서만 `tabs()` 출력 문자열을 정규식으로 바꿔 `on`을 더했다(web/views/approvals.ts `tabsHtml`). 문구 그대로는 충족이지만, `on`을 공통 탭 부품이 붙여야 하는지(FND-001 변경) 이 화면만 붙이면 되는지 정해 주면 좋다.
3. Lending 탭을 누르면 FND-001 탭 규칙에 따라 주소가 `#/approvals?tab=Lending`으로 바뀐다(이력 추가 없음). AC2는 필터와 표만 정한다. 탭 하나뿐인 화면에서 주소에 탭을 싣는 것이 의도인지.
4. 누를 수 있는 행에 마우스를 올리면 칸 배경이 `--head` 색이 된다(styles.css `tr.click:hover td`). R10 "누를 수 있는 행으로 표시"의 한 방법이지만 AC22는 커서 pointer만 정한다.
5. Request ID 링크 글자색이 칸 글자색과 같고 밑줄로 링크임을 보인다(styles.css `.apr-table a.clip`). 링크 표시 방식은 스펙이 정하지 않았다.
6. R11의 칸 최대 폭(Request ID 80px, Type 158px, Target 100px, Key facts 160px, Requested by 152px, Requested at 78px)과 표 칸 글자 12px은 구현자가 정했다. 1280px에서 보통 길이 값이 말줄임돼도 되는지, 최대 폭의 아래 한도는 스펙에 없다.

## 사람 확인 요청

없음. 화면 표시 항목(굵기, 커서, 초점 외곽선, 말줄임, 가로 스크롤, 명도 대비)은 모두 E2E가 계산된 스타일과 크기로 검사한다.

## 변이 분류 이의

없음. verify-report.md의 "다" 3건을 코드에서 직접 확인했다.
- web/app.ts:448:7 `(act && anchor) || act !== anchor` 형태: 결과가 갈리는 경우는 `act` 없이 `anchor`만 있을 때(`null.contains` 예외)와 `act === anchor`일 때뿐이다. 448행에 오는 `a[href]`는 Request ID 링크(늘 `tr[data-action]` 안)뿐이고(메뉴 링크는 411~425행에서 수정 키를 포함해 모두 return), `data-action`이 붙은 `a[href]`는 없다(views/components.ts 26, 95행 button, views/approvals.ts 38행 tr). 결과가 같다.
- web/app.ts:448:7 `act && anchor` → `true`: 같은 이유.
- web/app.ts:448:24 `act !== anchor` → `true`: `data-action`이 붙은 `a[href]`가 없어 늘 참. 결과가 같다.

## 검증 agent에게 요청할 사항

없음.

## 개발 agent에게 요청할 수정 사항

없음.
