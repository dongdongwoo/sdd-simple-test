판정: PASS
회차: 1
차수: 2

# APR-001 검증 리포트 (보강 2차수)

## 이전 차수 이력

- 0차수 1회차: PASS, 결함 0건, 품질 지적 하 2건, 스펙 질문 7건(Q15~Q21로 답변됨)
- 1차수 1회차: PASS, 결함 0건, 품질 지적 하 2건, 스펙 질문 1건(Q23으로 답변됨)

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 275개 통과, 실패 0 (개발 267 + 검증 8) |
| `npm run lint` | 통과(종료 코드 0) |
| `npm run typecheck` | 통과(종료 코드 0, 검증 테스트 추가 뒤에도 다시 실행) |
| `npm run e2e`(빌드 포함) | 검증 테스트 추가 전 209개 통과, 추가 뒤 211개 통과, 실패 0 |
| `npx stryker run --mutate web/app.ts:447-448,web/app.ts:554-562` | 아래 변이 테스트 |

이전 차수 리포트 커밋(33cd7b5) 뒤 바뀐 파일은 `e2e/apr-001-change-2.test.ts`, `test/apr-001-change-2.test.ts`와 specs/ 아래 문서뿐이고 제품 코드(`web/`)는 바뀌지 않았다(`git diff --stat 33cd7b5 HEAD`). 규칙대로 전체를 다시 돌리지 않고 이전 차수의 살아남은 변이가 있는 줄만 돌렸다.

## 변이 테스트

변이 점수: 84.80% (전체 125, 잡음 106, 살아남음 19)
살아남은 변이 분류: 가 0건, 나 0건, 다 3건, E2E로 확인 16건, 범위 밖 0건

- 대상: `web/app.ts:447-448`, `web/app.ts:554-562`. 18건이 생성되어 18건 모두 다시 살아남았다(단위 테스트 실행기는 `web/app.ts`의 DOM 동작을 잡지 못함). 새로 잡힌 변이 0건이라 점수는 이전 차수 값 그대로다. `web/app.ts:560:27`(화면 등록 객체 → `{}`)은 노드가 563행까지 걸쳐 이 줄 범위에서 생성되지 않았고 코드가 바뀌지 않아 이전 결과(살아남음, E2E로 확인)를 그대로 둔다.
- 기준 90에 못 미친다. "가"가 0건이라 판정에 넣지 않는다(기준 미달은 릴리스 관문이 다룬다).
- 이번 차수에 더해진 AC44(행 클릭 이력)는 `web/app.ts:557~558`(`apr-open` → `navigate('review', id)`)의 두 변이를 E2E로도 잡는다. 아래 표에 잡는 테스트를 더했다.

### 나

없음

### 다 (결과가 같은 변이)

| 위치 | 변이 | 어떤 입력에서도 결과가 같은 이유 |
|---|---|---|
| web/app.ts:448:7 | `act && anchor && act !== anchor` → `act && anchor \|\| act !== anchor` (`… && act.contains(anchor)`) | 차이는 `act`가 null이고 `anchor`가 null이 아닐 때(`null.contains` 예외)뿐이다. 화면의 `a[href]`는 메뉴 링크(`#nav a[data-key]`, 411~425행에서 먼저 처리하고 return)와 Request ID 링크(늘 `tr[data-action]` 안)뿐이라 448행에 `act` 없이 `anchor`만 있는 클릭이 오지 않는다. 그 밖의 경우는 원본과 값이 같다 |
| web/app.ts:448:7 | `act && anchor` → `true` | 위와 같다. 둘 다 null이면 `null !== null`이 거짓이라 예외가 나지 않고, 예외가 나는 경우는 위 이유로 오지 않는다 |
| web/app.ts:448:24 | `act !== anchor` → `true` | `act === anchor`가 되려면 `data-action`이 붙은 `a[href]`가 있어야 하는데 `data-action`은 `button`(components.ts)과 요청 행 `tr`(views/approvals.ts)에만 붙는다. 이 조건은 늘 참이다 |

### E2E로 확인 (16건)

| 위치 | 변이 | 잡는 E2E 테스트 |
|---|---|---|
| web/app.ts:447:47 | `'a[href]'` → `""` | apr-001-change "AC31", apr-001 "AC18 EX21", apr-001-verify "6장 AC4", "6장 AC18" |
| web/app.ts:448:7 | 조건 → `false` | apr-001-change "AC31"(1차수에 임시 사본으로 실패 확인) |
| web/app.ts:448:24 | `act !== anchor` → `act === anchor` | apr-001-change "AC31"(1차수에 임시 사본으로 실패 확인) |
| web/app.ts:448:7 | 조건 → `true` | apr-001 "AC18 EX21", apr-001-change-2 "AC44", apr-001-verify "6장 AC4", "6장 AC18" |
| web/app.ts:448:7 | `… && act !== anchor \|\| act.contains(anchor)` | apr-001-verify "6장 AC18", "B12 AC22"(`null.contains` 콘솔 오류) |
| web/app.ts:448:7 | `act && anchor && act !== anchor` → `true` | apr-001-verify "6장 AC18", "B12 AC22" |
| web/app.ts:448:7 | `act && anchor` → `act \|\| anchor` | apr-001 "AC18 EX21", apr-001-change-2 "AC44", apr-001-verify "6장 AC4", "6장 AC18" |
| web/app.ts:554:46 | `apr-filter` 동작 본문 → `{}` | apr-001 "AC4 AC5 AC6 AC8 …", apr-001-change "AC41", apr-001-verify "B13 AC2 AC5", apr-001-verify-2 "AC44 AC18" |
| web/app.ts:555:6 | `ui['apf']` → `ui[""]` | 위와 같다 |
| web/app.ts:557:41 | `apr-open` 동작 본문 → `{}` | apr-001 "AC18 EX21", apr-001-change-2 "AC44", apr-001-verify-2 "AC44 AC18", apr-001-verify "6장 AC4", "6장 AC18" |
| web/app.ts:558:12 | `navigate('review', …)` → `navigate("", …)` | 위와 같다 |
| web/app.ts:560:14 | `registerView('approvals'` → `""` | APR E2E 전체 |
| web/app.ts:560:27 | 화면 등록 객체 → `{}` (이전 차수 결과) | APR E2E 전체, apr-001-change "AC37" |
| web/app.ts:562:11 | `render` → `() => undefined` | APR E2E 전체 |
| web/app.ts:562:32 | `approvalsHtml({...})` → `approvalsHtml({})` | APR E2E 전체 |
| web/app.ts:562:100 | `c.ui['apf']` → `c.ui[""]` | apr-001 "AC4 AC5 AC6 AC8 …", apr-001-change "AC41", apr-001-verify "B13 AC2 AC5" 등 |

## E2E 테스트

새 스펙 항목 AC42~AC44는 개발 담당의 `e2e/apr-001-change-2.test.ts`가 실제 브라우저로 검사하며, 검증 내용을 읽어 확인했다(AC42 ops · appr · co에서 th 8개의 계산된 좌우 여백, th와 td.c-role에 적용된 규칙의 letter-spacing · width 값, white-space. AC43 1280px · 1,234건 · 네 칸 300자 값 · RT 13종과 ROLES 전부를 돌린 행에서 `.table-wrap`과 문서 가로 스크롤, 머리 글자 Range 줄 수. AC44 Request ID 밖 일곱 칸 각각 클릭 뒤 주소, `history.length` +1, 뒤로 가기 뒤 주소와 목록).

추가한 흐름(`e2e/apr-001-verify-2.test.ts`)
- "AC42": 개발 테스트는 letter-spacing 계산값으로 "normal"도 받으므로, 실제로 그려진 글자 간격이 0인지 따로 본다. ops · appr · co에서 열 머리 8개마다 글자 사각형 폭을 재고, 글자 간격 0px을 덧씌운 폭과 같은지, 기본 th 간격(.03em)을 덧씌우면 폭이 달라지는지(측정 민감도) 확인한다. `web/styles.css`에서 `letter-spacing:0`을 임시로 빼면 이 테스트가 `ops Request ID now=69.02 zero=65.72`로 실패함을 확인했다(파일은 되돌림).
- "AC44 AC18": 개발 테스트는 예시 데이터의 한 행(첫 행)만 누른다. 요청 5건(상태 셋 섞음)에서 필터를 All로 바꾸고 2~5번째 행의 Key facts · Status · Target · Requested at 칸을 눌러 주소가 그 행 id의 `#/review/<id>`이고 이력이 정확히 1 늘며, 뒤로 가기로 `#/approvals` 목록(필터는 Q22대로 In Review)이 보이는지 본다.

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/views/approvals.ts `tabsHtml()` | 공통 `tabs()` 출력 문자열을 정규식으로 바꿔 선택 탭에 class `on`을 더한다(Q21 답변으로 이 방식 유지). `tabs()` 형식이 바뀌면 조용히 `on`이 빠질 수 있다(단위 테스트 AC2(Q21)가 잡는다). 바르게 고치려면 FND-001 공통 `tabs()`를 바꿔야 해 "하" |
| 2 | 하 | web/lib/approvals.ts `ApprRequest` | 요청 필드 타입을 따로 적었다. CLAUDE.md는 데이터 타입을 값에서 추론하라고 한다(`typeof SAMPLE`). 동작 영향 없음 |

## 테스트 이의 답변

없음(dev-notes에 테스트 이의 없음). "검증 담당에게 알릴 것" 두 건은 다음과 같이 다뤘다.
- AC42 letter-spacing 계산값: 개발 테스트가 계산값 "normal"/"0px"를 받고 규칙 값을 따로 보는 방식을 받아들이고, 계산값 표기와 상관없이 그려진 간격이 0인지 보는 검증 E2E를 더했다(위).
- AC43 Type · Requested by 긴 값: 5.1 입력 계약상 `type`은 `RT` 키, `by`는 `ROLES` 키뿐이라 두 칸 값은 계약 안에서 최대 폭을 넘길 수 없다. 개발 테스트가 계약 안의 가장 긴 값(RT 13종, ROLES 전부)을 넣은 것은 맞다. 계약 밖 값은 테스트하지 않았고, AC43 전제 문구는 아래 스펙 질문으로 올린다.

## 추가하거나 고친 테스트 파일

- `e2e/apr-001-verify-2.test.ts`(새 파일): "AC42"(그려진 글자 간격 0), "AC44 AC18"(여러 행 · 필터 All)
- `e2e/apr-001-verify.test.ts`, `test/apr-001-verify.test.ts`: 바꾸지 않음. 새 스펙(R8, R11, AC42~AC44)과 어긋나거나 그보다 느슨한 것이 없다(B10 AC30의 머리 판정은 1차수에 AC34 기준으로 고쳐 AC43과도 맞다)
- 개발 담당 테스트 파일은 고치지 않았다.

## 스펙 질문

이전 차수 스펙 질문 1(열 머리 여백 · Approver role 칸 폭)은 spec.md Q23에 답이 적혀 옮기지 않는다.

1. AC43의 전제 "말줄임 대상 여섯 칸의 값이 각 칸 최대 폭(AC33)보다 길다" 중 Type과 Requested by는 5.1 입력 계약(`type`은 `RT` 키, `by`는 `ROLES` 키) 안에서 만들 수 없다(가장 긴 `RT` 표시 이름 "Approved collateral remove"도 Type 최대 폭 158px보다 짧다). 전제를 "Request ID, Target, Key facts, Requested at 네 칸은 최대 폭보다 길고, Type과 Requested by는 `RT` · `ROLES`의 가장 긴 값"으로 고칠지 정해 주세요. 참고로 dev-notes에 따르면 두 칸까지 계약 밖의 긴 값으로 최대 폭을 채우면 1280px에서 칸 합(약 980px)이 `.table-wrap` 폭(974px)을 넘어 "Approver role" 머리가 두 줄이 된다(가로 스크롤은 없음). 계약 밖 입력이라 검증 담당은 재현 테스트를 두지 않았다.
