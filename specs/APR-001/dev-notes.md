# APR-001 개발 노트

## AC별 구현 위치

공통 파일
- 계산: `web/lib/approvals.ts` (`APR_FILTERS`, `filterValue`, `filterRequests`, `typeLabel`, `approverRole`, `requesterName`, `statusTone`)
- 화면: `web/views/approvals.ts` (`approvalsHtml`, `APR_TABS`, `APR_COLUMNS`, `APR_FILTER_ID`, `APR_FILTER_ACTION`, `APR_OPEN_ACTION`)
- 화면 등록과 동작: `web/app.ts` (`registerView('approvals', { tabs: ['Lending'], render })`, `registerAction('apr-filter')`, `registerAction('apr-open')`, `onClick`에서 동작 요소 안 링크 처리)
- 공통 부품: `web/views/components.ts` `select()`에 선택 인자 `ariaLabel` 추가(주지 않으면 출력이 예전과 같다)
- 배치: `web/styles.css` (`.b`, `tr.click`, `.apr-head`, `.apr-table` 아래 규칙)

단위 테스트: `test/apr-001.test.ts`, E2E 테스트: `e2e/apr-001.test.ts`

| AC | 구현 | 단위 테스트 | E2E |
|---|---|---|---|
| AC1 | views `approvalsHtml`(FND-001 `pageHead`) | AC1 | AC1 AC2 AC3 AC25 EX1 |
| AC2 | views `tabsHtml`(공통 `tabs()` + 선택 탭 class `on`), app.ts `registerView` tabs | AC2 | AC1…, AC2 |
| AC3, AC25 | views `select(APR_FILTER_ID, APR_FILTERS, …, 'Status')`, components `select` `ariaLabel` | AC3, AC25 | AC1 AC2 AC3 AC25 EX1 |
| AC4, AC7, EX20 | lib `filterValue`(없으면 In Review), app.ts `apr-filter` 동작이 `ui['apf']`에 저장(FND-001 R21이 메뉴 클릭·화면 변경 때 비움) | AC4 AC7 | AC4 AC5 AC6 AC8…, AC7 EX20 |
| AC5, AC6, AC10 | lib `filterRequests` | AC5…, AC6…, AC10 EX7 | AC4…, AC10 AC15 AC16 EX7 |
| AC8, AC24, EX22 | views `h2`(`fmt(n, 0)`), 모든 행을 한 표에 | AC8 EX22 AC24 | AC27 AC30(1,234건) |
| AC9 | views `APR_COLUMNS` | AC9 | |
| AC11 | FND-001 `table(…, 'No requests')` | AC11 EX4 | AC4… |
| AC12, AC13 | lib `typeLabel`, `approverRole` | AC12 AC13 EX11~EX19 | |
| AC14, AC15 | lib `requesterName`, views `rowHtml`(`badge('Your request', 'info')`) | AC14, AC15 EX1~EX3 | AC1… |
| AC16 | app.ts render가 `c.role`로 다시 그림(FND-001 역할 전환이 render 호출) | AC16 | AC10 AC15 AC16 EX7 |
| AC17 | lib `statusTone` | AC17 | |
| AC18, EX21 | views 행 `data-action="apr-open" data-value=<id>`, app.ts `apr-open` → `navigate('review', id)` | AC18 AC19 EX21 | AC18 EX21, AC18 AC19 |
| AC19 | views Request ID 칸 `<a href="#/review/<id>">`, app.ts `onClick`(링크는 브라우저 이동 → `onLocation`) | AC18 AC19 EX21 | AC19 |
| AC20, EX10 | views `esc()`로 글자 그대로 | AC20 EX1 EX10 | |
| AC21 | views `td.b`, styles `.b{font-weight:700}` | AC21 AC22 | AC21 AC22 |
| AC22 | views `tr.click`, styles `tr.click{cursor:pointer}` | AC21 AC22 | AC21 AC22 |
| AC23, AC27, AC29 | views `clipCell`(td에 늘 `title`, 안쪽 `.clip`), styles `.apr-table .clip` | AC23 AC27 AC29 EX23, AC23 AC27(특수 문자) | AC23 AC27 AC29 AC30 EX23, AC27 AC30 |
| AC26 | styles 공통 `:focus-visible`(링크 자체가 `.clip`이라 외곽선이 잘리지 않음) | | AC26 |
| AC28 | views `.by`(이름 `.clip` + 배지), styles `.apr-table .by`(flex, 배지 `flex:none`) | AC23 AC27 AC29 EX23 | AC28 |
| AC30 | styles 칸 최대 폭(아래 "구현에서 정한 사항") | | AC23… EX23, AC27 AC30, R11 B10, B11 |
| 6장 빈 목록, 역할별 같은 목록 | views | 6장 두 테스트 | |

## 실행한 명령과 결과

최초 개발
- `npm test`: 262개 통과, 실패 0
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run e2e`(빌드 포함): 182개 통과, 실패 0 (기존 FND-001, DASH-001 E2E 포함)
- `npx stryker run --mutate web/lib/approvals.ts,web/views/approvals.ts,web/views/components.ts:72-78`: 변이 점수 96.85% (lib/approvals.ts 100%, views/approvals.ts 98.33%, components.ts 72~78행 88.89%). components.ts의 남은 변이 3개는 범위에 걸린 기존 FND-001 코드(73~74행의 예외 문구와 조건)이고 이번에 바꾼 줄이 아니다. views/approvals.ts에 남았던 `</section>` 변이는 그 뒤 테스트를 더해 잡았다(단위 테스트 다시 실행해 통과 확인).

## 테스트 이의

없음

## 검증 담당에게 알릴 것

- 기존 E2E `e2e/fnd-001-change.test.ts`의 "AC105 AC112 EX40 EX41" 테스트에서 `'#/approvals'`를 탭 줄 없음 확인 목록에서 뺐다. 이 테스트의 조건은 "화면 스펙이 탭을 등록하지 않았다"인데 APR-001(R1, AC2)이 Approvals에 Lending 탭을 등록해 조건에서 빠졌다. 나머지 주소는 그대로 확인한다. FND-001 개발 담당의 자기 테스트(검증 담당 파일 `*-verify*` 아님)이며 다른 확인은 바꾸지 않았다.
- Requested by 칸은 이름과 배지를 flex로 놓기 때문에 `innerText`가 "Ops Lee\nYour request"(줄바꿈)다. `textContent`는 "Ops Lee Your request"다. 화면에서는 한 줄에 이름 뒤 배지로 보인다.
- `title` 속성은 칸(`td`)에 단다. 말줄임(`text-overflow: ellipsis`)은 칸 안쪽 요소에 건다. Request ID 칸은 링크 `a.clip` 자체, Requested by 칸은 이름 `span.clip`, 나머지 네 칸은 `span.clip`이다.

## 구현에서 정한 사항

- 칸 최대 폭(R11, 스펙이 구현자에게 맡김): 표 안 글자 크기 12px, 칸 좌우 여백 6px, 칸 최대 폭은 Request ID 80px, Type 158px, Target 100px, Key facts 160px, Requested by(이름과 배지를 합친 폭) 152px, Requested at 78px. Approver role 칸과 열 머리는 단어 사이에서 줄바꿈할 수 있게 했다(잘리지 않음). 이유: 이 컴퓨터의 UI 글꼴(Inter)로 13px, 여백 10px이면 예시 데이터 한 행(약 1,070px)이 1280px의 표 폭(974px)에 들어가지 않는다. 위 값이면 1280px에서 예시 데이터 값과 RT 13종 표시 이름, ROLES 이름("Dana Park" + 배지 포함), 열 머리 8개가 잘리지 않고 머리도 한 줄이다. 여섯 칸이 모두 최대 폭에 닿고 Approver role이 "Compliance Officer"인 행이 1,234건이어도 `.table-wrap`과 문서에 가로 스크롤이 없다(e2e로 확인). 400px에서는 표가 `.table-wrap` 안에서만 가로로 스크롤된다.
- 1280px의 말줄임과 공통 기준 B10: 위 최대 폭보다 긴 값만 말줄임된다(R11, EX23). 보통 길이 값(예시 데이터, RT 표시 이름, ROLES 이름)은 1280px에서 잘리지 않는다.
- 공통 탭 부품의 선택 class(AC2): 공통 `tabs()`는 선택을 `aria-selected="true"`로만 표시하고 class `on`을 붙이지 않는다. `tabs()`를 바꾸면 기존 FND-001 정확 일치 테스트(`test/fnd-exact.test.ts`)가 깨지므로, Approvals 화면에서 `tabs()` 결과의 선택 탭에 class `on`을 더했다(`class="tab on"`, `aria-selected="true"` 둘 다 있음).
- 상태 필터의 접근 이름(AC25): 공통 `select()`에 선택 인자 `ariaLabel`을 더했다. 주지 않으면 출력이 예전과 같아 기존 테스트가 그대로 통과한다. 필터는 FND-001 `filters()`(보이는 라벨이 붙음)를 쓰지 않고 카드 머리에 제목과 나란히 둔다(1단계 화면 배치). 값이 바뀌면 FND-001의 기본 처리대로 화면을 다시 그리고 `#apf`로 초점을 돌린다.
- 링크 클릭과 행 클릭의 중복 이동: `web/app.ts` `onClick`에서 `data-action`이 붙은 요소 안의 링크를 누르면 동작을 실행하지 않고 브라우저의 링크 이동에 맡긴다(주소가 바뀌면 FND-001 `onLocation`이 화면을 연다). 그래서 Request ID 링크를 누르거나 Enter를 누르면 이력 한 칸만 더해지고, Ctrl/⌘ 클릭과 가운데 클릭은 새 탭으로 열린다. 링크 밖 칸을 누르면 행의 `apr-open` 동작이 `navigate('review', id)`를 부른다. Q6 답변(공통 결정 D21, 행 안 컨트롤은 행 이동을 일으키지 않는다)에 맞춘 처리다.
- Approvals 화면 탭 등록: `registerView('approvals', { tabs: ['Lending'] })`로 탭 목록을 등록했다. Lending 탭을 누르면 FND-001 규칙대로 주소가 `#/approvals?tab=Lending`으로 바꿔 쓰인다(이력 항목은 더하지 않음). 필터 값은 주소에 싣지 않는다.
- 누를 수 있는 행에 마우스를 올리면 칸 배경을 `--head` 토큰 색으로 바꾼다. 커서 pointer(AC22)와 함께 쓰는 보조 표시다.
- Request ID 링크는 글자색을 칸과 같게 두고 밑줄로 링크임을 보인다(색 토큰만 쓰고 색만으로 구분하지 않기 위해).

## 스펙과 다르게 구현한 부분

없음
