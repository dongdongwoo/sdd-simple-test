판정: PASS
회차: 1
차수: 0

# APR-001 검증 리포트

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 270개 통과, 실패 0 (개발 262 + 검증 8) |
| `npm run lint` | 통과(종료 코드 0) |
| `npm run typecheck` | 통과(종료 코드 0) |
| `npm run e2e`(빌드 포함) | 193개 통과, 실패 0 (기존 FND-001, DASH-001 E2E와 APR-001 개발 E2E, 검증 E2E 11개 포함) |
| `npx stryker run --mutate web/app.ts:21-22,web/app.ts:446-448,web/app.ts:553-564,web/lib/approvals.ts,web/views/approvals.ts,web/views/components.ts:68-72,web/views/components.ts:76-76,web/views/components.ts:78-78` | 아래 변이 테스트 |

변이 대상은 `changed-ranges.sh main`의 출력 그대로다(이번 스펙이 바꾼 줄만).

## 변이 테스트

변이 점수: 84.80% (전체 125, 잡음 106, 살아남음 19)
살아남은 변이 분류: 가 0건, 나 2건, 다 3건, E2E로 확인 14건, 범위 밖 0건

- 기준 90에 못 미친다. 살아남은 19건이 모두 `web/app.ts`(DOM 이벤트와 화면 등록)에 있고, stryker 명령 실행기는 단위 테스트(`test/`)만 돌려 이 파일의 줄은 단위 테스트로 잡을 수 없다. `web/lib/approvals.ts`, `web/views/approvals.ts`, `web/views/components.ts` 변경 줄은 100%다. "가"는 0건이라 판정에 넣지 않는다(기준 미달은 릴리스 관문이 다룬다).
- 확인 방법: 살아남은 변이를 하나씩 작업 폴더 안 임시 사본(`.verify-tmp/`, 지움)의 `web/app.ts`에 넣고 빌드한 뒤 `e2e/apr-001.test.ts`와 `e2e/apr-001-verify.test.ts`를 실행했다.

### 나 (스펙이 정하지 않은 동작)

| 위치 | 변이 | 이유 |
|---|---|---|
| web/app.ts:448:7 | `if (act && anchor && act !== anchor && act.contains(anchor)) return;` → `if (false) return;` | Request ID 링크를 누르면 행 동작(`apr-open`)도 함께 실행된다. 보통 클릭, Enter는 결과가 같다(주소 `#/review/REQ-L-0012`, 이력 +1, 오류 없음). 다른 점은 Ctrl 클릭뿐이다: 원본은 새 탭만 열리고 현재 탭은 `#/approvals`에 남는데, 변이는 현재 탭도 `#/review/REQ-L-0012`로 간다(임시 사본에서 Ctrl 클릭으로 확인). 스펙(Q6 답변, AC18, AC19)은 링크의 Ctrl/⌘ 클릭 때 현재 탭이 남는지를 정하지 않았다. 스펙 질문 1 |
| web/app.ts:448:24 | `act !== anchor` → `act === anchor` | 위와 같다(조건이 늘 거짓이 되어 링크 클릭이 행 동작도 실행한다. Ctrl 클릭 때 현재 탭이 이동함을 임시 사본에서 확인). 스펙 질문 1 |

### 다 (결과가 같은 변이)

| 위치 | 변이 | 어떤 입력에서도 결과가 같은 이유 |
|---|---|---|
| web/app.ts:448:7 | `act && anchor && act !== anchor` → `act && anchor \|\| act !== anchor` (`… && act.contains(anchor)`) | 차이는 `act`가 null이고 `anchor`가 null이 아닐 때(`null.contains` 예외)뿐이다. 화면에 있는 `a[href]`는 메뉴 링크(`#nav a[data-key]`, 411~425행에서 먼저 처리하고 return)와 Request ID 링크(늘 `tr[data-action]` 안)뿐이라 448행에 `act` 없이 `anchor`만 있는 클릭이 오지 않는다. 그 밖의 경우(`act`만 있음, 둘 다 없음, 둘 다 있음)는 원본과 값이 같다 |
| web/app.ts:448:7 | `act && anchor` → `true` (`true && act !== anchor && act.contains(anchor)`) | 위와 같다. `act`와 `anchor`가 둘 다 null이면 `null !== null`이 거짓이라 예외가 나지 않고, 예외가 나는 `act` null · `anchor` 있음 경우는 위 이유로 오지 않는다 |
| web/app.ts:448:24 | `act !== anchor` → `true` | `act === anchor`가 되려면 `data-action`이 붙은 `a[href]`가 있어야 하는데, `data-action`은 `button`(components.ts 26, 95행)과 요청 행 `tr`(views/approvals.ts)에만 붙는다. 그런 요소가 없으므로 이 조건은 늘 참이다 |

### E2E로 확인 (14건)

| 위치 | 변이 | 잡는 E2E 테스트 |
|---|---|---|
| web/app.ts:447:47 | `'a[href]'` → `""` | apr-001 "AC18 EX21", "AC18 AC19", "AC19", apr-001-verify "6장 AC4", "6장 AC7", "6장 AC18" |
| web/app.ts:448:7 | 조건 → `true` | apr-001 "AC18 EX21", apr-001-verify "6장 AC4", "6장 AC18" |
| web/app.ts:448:7 | `… && act !== anchor \|\| act.contains(anchor)` | apr-001-verify "6장 AC18"(연속 클릭), "B12 AC22"(동작 없는 곳 클릭 때 `null.contains` 콘솔 오류) |
| web/app.ts:448:7 | `act && anchor && act !== anchor` → `true` (`true && act.contains(anchor)`) | apr-001-verify "6장 AC18", "B12 AC22" |
| web/app.ts:448:7 | `act && anchor` → `act \|\| anchor` | apr-001 "AC18 EX21", apr-001-verify "6장 AC4", "6장 AC18" |
| web/app.ts:554:46 | `apr-filter` 동작 본문 → `{}` | apr-001 "AC2", "AC4 AC5 AC6 AC8 …", apr-001-verify "6장 AC7", "B13 AC2 AC5" 등 10개 실패 |
| web/app.ts:555:6 | `ui['apf']` → `ui[""]` | 위와 같다 |
| web/app.ts:557:41 | `apr-open` 동작 본문 → `{}` | apr-001 "AC18 EX21", apr-001-verify "6장 AC4", "6장 AC18" |
| web/app.ts:558:12 | `navigate('review', …)` → `navigate("", …)` | 위와 같다 |
| web/app.ts:560:14 | `registerView('approvals'` → `""` | APR E2E 24개 실패(apr-001 "AC1 AC2 AC3 AC25 EX1" 등) |
| web/app.ts:560:27 | 화면 등록 객체 → `{}` | APR E2E 24개 실패(apr-001 "AC1 AC2 AC3 AC25 EX1" 등) |
| web/app.ts:562:11 | `render` → `() => undefined` | APR E2E 24개 실패(apr-001 "AC1 AC2 AC3 AC25 EX1" 등) |
| web/app.ts:562:32 | `approvalsHtml({...})` → `approvalsHtml({})` | APR E2E 24개 실패(apr-001 "AC1 AC2 AC3 AC25 EX1" 등) |
| web/app.ts:562:100 | `c.ui['apf']` → `c.ui[""]` | apr-001 "AC4 AC5 AC6 AC8 …", apr-001-verify "6장 AC7", "B13 AC2 AC5" 등 10개 실패 |

## E2E 테스트

추가한 흐름(`e2e/apr-001-verify.test.ts`)
- 6장 AC4: 필터를 All로 바꾸고 행(Target 칸)을 눌러 검토 화면에 간 뒤 뒤로 가기 → 필터 In Review, "Lending · 1"
- 6장 AC7: 필터 All에서 Request ID 링크로 검토 화면에 간 뒤 Approvals 메뉴 → 필터 In Review, In Review 행만
- 6장 AC18: 같은 행을 빠르게 세 번 누름 → `#/review/REQ-L-0012`, 콘솔 오류 없음
- 6장: 새 요청을 배열 앞에 넣고 다시 그림 → 맨 위에 보임. 요청이 승인되면 In Review에서 빠지고 Approved에 ok 배지로 보임
- B12 AC22: 제목, 부제, 카드 제목, 열 머리, "No requests" 행을 눌러도 콘솔 오류 없음, 주소와 필터 그대로
- B13 AC2 AC5 AC19: Lending 탭에 초점을 두고 Enter, Tab으로 `#apf`, 화살표 키로 Approved, All로 바꾸면 표가 바뀌고 초점이 `#apf`에 남음, 다음 Tab은 Request ID 링크
- AC15 AC17: 라이트·다크에서 "Your request" 배지 색이 `--info`/`--info-bg` 토큰, Status 배지가 warn, ok, bad 토큰이고 세 톤이 서로 다름
- B10 AC30: 1280px에서 RT 13종 × 요청자 4명(현재 역할 ops, appr, co 각각, 배지 포함)이 잘리지 않고 열 머리가 한 줄, `.table-wrap`과 문서에 가로 스크롤 없음
- AC23 AC27 B11: 400px, 800px에서 여섯 칸 값이 매우 길어도 한 줄 말줄임이고 문서 전체에 가로 스크롤 없음
- B14: 라이트·다크에서 Approvals 화면 글자(배지 세 톤과 info 포함), 마우스를 올린 행, "No requests"의 명도 대비 4.5:1 이상

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/views/approvals.ts `tabsHtml()` | 공통 `tabs()` 출력 문자열을 정규식으로 바꿔 선택 탭에 class `on`을 더한다. `tabs()`의 속성 순서나 형식이 바뀌면 바꾸기가 조용히 실패해 `on`이 빠진다(단위 테스트 AC2가 잡기는 한다). 제대로 고치려면 FND-001 공통 `tabs()`를 바꿔야 해 "하"로 둔다 |
| 2 | 하 | web/lib/approvals.ts `ApprRequest` | 요청 필드 타입을 따로 적었다. CLAUDE.md는 데이터 타입을 값에서 추론하라고 한다(`typeof SAMPLE`). 동작에는 영향이 없다 |

## 테스트 이의 답변

없음

## 추가하거나 고친 테스트 파일

- `test/apr-001-verify.test.ts` (새 파일, 8개)
  - 불변식 3개(씨앗 고정, 각 300개 임의 입력, 실패 때 입력을 메시지로 출력): 필터 결과는 데이터 순서를 지킨 부분집합이고 세 상태 행 수 합이 All과 같으며 카드 제목 N은 `fmt(행 수, 0)`(AC5, AC6, AC8, AC10, AC11) / 행마다 칸 글자와 `title`이 데이터, `RT`, `ROLES`에서 정해지고 배지는 `by`가 현재 역할인 행에만(AC12~AC15, AC17, AC20, AC29) / 현재 역할은 배지만 바꾸고 같은 입력은 같은 결과(6장)
  - 고정 입력: 빈 `target` · `summary` · `at`의 빈 `title`(AC20, AC29), 엔티티 모양 글자와 공백 · 시각 문자열을 바꾸지 않음(AC20, AC23, AC27), 승인 뒤 다시 그림(6장), 배열 앞 새 요청(6장), 천 단위 경계 999 · 1,000 · 12,345(AC8, EX22)
- `e2e/apr-001-verify.test.ts` (새 파일, 11개, 위 "E2E 테스트" 목록)
- 개발 담당 테스트 파일은 고치지 않았다.

## 스펙 질문

1. Request ID 링크를 Ctrl/⌘ 클릭(또는 Shift 클릭)할 때 현재 탭이 목록에 남아야 하는지 정해 주세요. 지금 구현은 새 탭만 열고 현재 탭은 그대로 둡니다(web/app.ts:446~448). 변이 web/app.ts:448:7(`if (false)`)과 448:24(`act === anchor`)는 현재 탭도 검토 화면으로 옮기는데 테스트가 잡지 못합니다. Q6 질문은 "링크면 Ctrl/⌘ 클릭 · 가운데 클릭으로 새 탭 열기가 됨"을 들었지만 답변은 현재 탭 동작을 정하지 않았습니다.
2. (dev-notes "구현에서 정한 사항") 칸 최대 폭과 표 글자 크기: 표 칸 글자 12px, 좌우 여백 6px, 최대 폭 Request ID 80px, Type 158px, Target 100px, Key facts 160px, Requested by 152px, Requested at 78px. Approver role 칸과 열 머리는 줄바꿈 허용. 스펙 검토(spec-review 4-1)가 미정으로 둔 "1280px에서 보통 길이 값이 말줄임되어도 되는지, 칸 최대 폭의 아래 한도"는 spec.md에 답이 없습니다. 지금 값으로는 1280px에서 예시 데이터, RT 13종, ROLES 이름과 배지, 열 머리가 잘리지 않습니다(검증 E2E "B10 AC30"으로 확인).
3. (dev-notes) Approvals 화면이 Lending 탭을 등록해 Lending 탭을 누르면 주소가 `#/approvals?tab=Lending`으로 바뀝니다(이력 항목은 더하지 않음). AC2는 "필터 값과 표 내용이 바뀌지 않는다"만 정합니다. 탭 하나뿐인 화면에서 주소에 탭을 싣는 것이 의도인지 확인해 주세요.
4. (dev-notes) 누를 수 있는 행에 마우스를 올리면 칸 배경을 `--head` 색으로 바꿉니다(AC22는 커서 pointer만 정함).
5. (dev-notes) Request ID 링크는 글자색을 칸과 같게 두고 밑줄로 링크임을 보입니다.
6. (dev-notes) 상태 필터는 FND-001 `filters()`(보이는 라벨 있음)를 쓰지 않고 카드 머리에 제목과 나란히 둡니다. 공통 `select()`에 선택 인자 `ariaLabel`을 더했습니다.
7. (dev-notes) Approvals 화면 선택 탭 표시: 공통 `tabs()`는 `aria-selected`만 쓰므로 이 화면에서만 class `on`을 덧붙였습니다. 다른 화면의 탭에도 `on`이 필요한지는 FND-001 쪽에서 정할 일입니다.
