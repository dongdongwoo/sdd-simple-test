판정: PASS
회차: 1
차수: 1

# APR-001 검증 리포트 (보강 1차수)

## 이전 차수 이력

- 0차수 1회차: PASS, 결함 0건, 품질 지적 하 2건, 스펙 질문 7건(Q15~Q21로 올라가 모두 답변됨)

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 272개 통과, 실패 0 (개발 264 + 검증 8) |
| `npm run lint` | 통과(종료 코드 0) |
| `npm run typecheck` | 통과(종료 코드 0) |
| `npm run e2e`(빌드 포함) | 206개 통과, 실패 0 (FND-001, DASH-001, APR-001 개발 E2E와 검증 E2E 11개 포함) |
| `npx stryker run --mutate web/app.ts:447-448,web/app.ts:554-562` | 아래 변이 테스트 |

이전 차수 리포트 커밋(ae80888) 뒤 제품 코드 변경은 `web/styles.css` 두 줄(`.apr-table th{padding-right:0;letter-spacing:0}`, `.apr-table td.c-role{width:100px}`)뿐이다(`git diff --stat ae80888 HEAD`). CSS는 Stryker 변이 대상이 아니고 TypeScript 소스는 바뀌지 않았으므로, 규칙대로 전체를 다시 돌리지 않고 이전 차수의 살아남은 변이가 있는 줄(`web/app.ts` 447~448, 554~562행)만 돌렸다. 대상 18건이 모두 다시 살아남아(단위 테스트 실행기는 `web/app.ts`를 잡을 수 없음) 새로 잡힌 변이는 0건이다. 이전 목록의 `web/app.ts:560:27`(화면 등록 객체 → `{}`)은 노드가 563행까지 걸쳐 이번 줄 범위에서 생성되지 않았고, 코드가 바뀌지 않았으므로 이전 결과(살아남음, E2E로 확인)를 그대로 둔다.

## 변이 테스트

변이 점수: 84.80% (전체 125, 잡음 106, 살아남음 19)
살아남은 변이 분류: 가 0건, 나 0건, 다 3건, E2E로 확인 16건, 범위 밖 0건

- 점수는 이전 차수 전체 실행 결과에서 새로 잡힌 0건을 반영한 값이다. 기준 90에 못 미친다. 살아남은 19건은 모두 `web/app.ts`(DOM 이벤트와 화면 등록)에 있다. "가"가 0건이라 판정에 넣지 않는다(기준 미달은 릴리스 관문이 다룬다).
- 이전 차수의 "나" 2건(web/app.ts:448:7 `if (false)`, 448:24 `act === anchor`)은 Q15 답변으로 스펙(R8, AC31)이 정한 동작이 되었다. 두 변이를 작업 폴더 안 임시 사본(`.verify-tmp/`, 지움)의 `web/app.ts`에 넣어 빌드하고 `e2e/apr-001-change.test.ts`를 실행했더니 둘 다 "AC31" 테스트가 실패했다(Ctrl 클릭 때 현재 탭이 `#/review/REQ-L-0012`로 이동). 그래서 "E2E로 확인"으로 옮겼다.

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
| web/app.ts:448:7 | 조건 → `false` (`if (false) return;`) | apr-001-change "AC31"(임시 사본에서 실패 확인) |
| web/app.ts:448:24 | `act !== anchor` → `act === anchor` | apr-001-change "AC31"(임시 사본에서 실패 확인) |
| web/app.ts:448:7 | 조건 → `true` | apr-001 "AC18 EX21", apr-001-verify "6장 AC4", "6장 AC18" |
| web/app.ts:448:7 | `… && act !== anchor \|\| act.contains(anchor)` | apr-001-verify "6장 AC18", "B12 AC22"(`null.contains` 콘솔 오류) |
| web/app.ts:448:7 | `act && anchor && act !== anchor` → `true` | apr-001-verify "6장 AC18", "B12 AC22" |
| web/app.ts:448:7 | `act && anchor` → `act \|\| anchor` | apr-001 "AC18 EX21", apr-001-verify "6장 AC4", "6장 AC18" |
| web/app.ts:554:46 | `apr-filter` 동작 본문 → `{}` | apr-001 "AC4 AC5 AC6 AC8 …", apr-001-change "AC41", apr-001-verify "B13 AC2 AC5" 등 |
| web/app.ts:555:6 | `ui['apf']` → `ui[""]` | 위와 같다 |
| web/app.ts:557:41 | `apr-open` 동작 본문 → `{}` | apr-001 "AC18 EX21", apr-001-change "6장(Q22)", apr-001-verify "6장 AC4", "6장 AC18" |
| web/app.ts:558:12 | `navigate('review', …)` → `navigate("", …)` | 위와 같다 |
| web/app.ts:560:14 | `registerView('approvals'` → `""` | APR E2E 전체(apr-001 "AC1 AC2 AC3 AC25 EX1" 등) |
| web/app.ts:560:27 | 화면 등록 객체 → `{}` (이전 차수 결과) | APR E2E 전체, apr-001-change "AC37" |
| web/app.ts:562:11 | `render` → `() => undefined` | APR E2E 전체 |
| web/app.ts:562:32 | `approvalsHtml({...})` → `approvalsHtml({})` | APR E2E 전체 |
| web/app.ts:562:100 | `c.ui['apf']` → `c.ui[""]` | apr-001 "AC4 AC5 AC6 AC8 …", apr-001-change "AC41", apr-001-verify "B13 AC2 AC5" 등 |

## E2E 테스트

이번 차수에 새 흐름은 더하지 않았다. 새 스펙 항목(AC31~AC41, 6장 Q22, 6장 400px)은 개발 담당의 `e2e/apr-001-change.test.ts`가 실제 브라우저 흐름으로 검사하며, 검증 내용을 읽어 확인했다(AC31 Ctrl·Shift·가운데 클릭 뒤 주소 · 화면 · 행, AC32 보통 클릭과 Tab·Enter의 `history.length` +1, AC33 계산된 글자 크기 · 여백 · 최대 폭과 긴 값에서 폭 상한, AC34 1280px 역할 3개에서 칸 넘침과 머리 줄 수, AC35 white-space, AC36 400px, AC37 주소와 이력, AC38 라이트·다크 hover 배경과 빈 행, AC39 글자색 · 밑줄, AC40 같은 부모, AC41 키보드 변경 뒤 제목 · 표 · 초점, 6장 Q22 뒤로 가기 · 메뉴). macOS의 ⌘ 클릭은 리눅스에서 실행되지 않는다(테스트는 darwin에서만 Meta를 넣는다).

고친 흐름(`e2e/apr-001-verify.test.ts`)
- "B10 AC30 (AC34)": 1280px, 현재 역할 ops · appr · co, RT 13종 × 요청자 4명. 열 머리 한 줄 판정을 `th` 높이 비교(같은 행이라 늘 같아 머리가 접혀도 통과)에서 머리 글자의 Range 사각형 줄 수 1과 `th` 넘침 없음으로 바꿨다. 새 스펙 AC34("열 머리 8개 … 각각 한 줄")보다 느슨했던 판정을 고친 것이다. 이번 차수의 CSS 두 줄을 임시로 뺀 상태에서 이 테스트가 `ops Requested at:2`로 실패하고, 현재 구현에서는 통과함을 확인했다(`web/styles.css`는 확인 뒤 되돌림).

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/views/approvals.ts `tabsHtml()` | 공통 `tabs()` 출력 문자열을 정규식으로 바꿔 선택 탭에 class `on`을 더한다(Q21 답변으로 이 방식 유지). `tabs()` 형식이 바뀌면 조용히 `on`이 빠질 수 있다(단위 테스트 AC2(Q21)가 잡는다). 바르게 고치려면 FND-001 공통 `tabs()`를 바꿔야 해 "하" |
| 2 | 하 | web/lib/approvals.ts `ApprRequest` | 요청 필드 타입을 따로 적었다. CLAUDE.md는 데이터 타입을 값에서 추론하라고 한다(`typeof SAMPLE`). 동작 영향 없음 |

## 테스트 이의 답변

없음(dev-notes에 테스트 이의 없음). dev-notes "검증 담당에게 알릴 것"의 B10 AC30 지적은 맞아 위와 같이 고쳤다.

## 추가하거나 고친 테스트 파일

- `e2e/apr-001-verify.test.ts`: "B10 AC30" 테스트의 열 머리 판정을 AC34 기준(머리 글자 줄 수 1, 넘침 없음)으로 고침. 나머지 10개는 새 스펙과 어긋나지 않아 그대로 둠
- `test/apr-001-verify.test.ts`: 바꾸지 않음(새 스펙과 어긋나는 것 없음)
- 개발 담당 테스트 파일은 고치지 않았다.

## 스펙 질문

이전 차수 스펙 질문 1~7은 spec.md Q15~Q21에 답이 적혀 옮기지 않는다.

1. (dev-notes "구현에서 정한 사항") Approvals 표의 열 머리(th)는 오른쪽 여백 0, 글자 간격 0이고, Approver role 칸(td)은 `width:100px`이다(`web/styles.css`). AC33은 요청 행 칸(td)의 글자 크기 · 여백 · 최대 폭만 정하고 열 머리 여백과 Approver role 칸 폭은 정하지 않았다. AC34(1280px에서 머리 한 줄)를 맞추려는 값이며 지금 AC33~AC36 E2E는 모두 통과한다. 이 값을 그대로 둘지 정해 주세요.
