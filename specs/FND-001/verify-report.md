판정: PASS
회차: 2
차수: 2

# FND-001 검증 리포트 (보강 차수 2, 2회차)

## 회차 이력

- 1회차: FAIL, 결함 0건, 품질 지적 중 1건(3: 소스 글자를 검사하는 단위 테스트 `AC136 Q55` 때문에 변이 테스트 명령이 초기 실행에서 실패)

## 이전 지적 해결 확인

- 품질 지적 3(중): 해결됨. 커밋 f8696f3이 `test/fnd-spec-change-2.test.ts`에서 `AC136 Q55` 테스트와 `readFileSync` import를 지웠다. 1회차 리포트 커밋(87160c7) 뒤의 변경은 이 테스트 파일과 specs/ 산출물뿐이고 제품 코드는 바뀌지 않았다(`git diff --stat 87160c7 HEAD`). 1회차에 실패하던 `npx stryker run --mutate web/app.ts:526-526`이 이제 끝까지 실행된다(아래). 남은 단위 테스트 중 소스를 읽는 것은 `test/fnd-spec-change.test.ts`의 `web/index.html` 읽기뿐인데, `.html`은 변이 대상(`web/**/*.ts`)이 아니어서 같은 문제가 나지 않는다.
- AC136(R22 `history.scrollRestoration = 'manual'`)은 단위 테스트가 빠져도 E2E가 검사한다: 개발 `AC136`(e2e/fnd-001-change-2.test.ts), 검증 `AC136 R22`(e2e/fnd-001-verify-7.test.ts). 두 테스트 모두 이번 `npm run e2e`에서 통과했다.
- 품질 지적 1, 2(하): 제품 코드가 바뀌지 않아 그대로 남는다.

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 통과 (152개. 1회차 153개에서 `AC136 Q55` 하나가 빠짐) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 통과 (139개) |
| `npx stryker run --mutate web/app.ts:526-526` | 실행됨(1회차에는 초기 실행 실패). 전체 1, 잡음 0, 살아남음 1(`'manual'`→`""`, 아래 "E2E로 확인"의 그 변이) |

## 변이 테스트

변이 점수: 50.83% (전체 1086, 잡음 552, 살아남음 534)
살아남은 변이 분류: 가 0건, 나 0건, 다 19건, E2E로 확인 6건, 범위 밖 0건, 분류 못 함 509건(web/app.ts)

- 1회차 리포트 커밋(87160c7) 뒤 제품 코드에 바뀐 줄이 없어 재작업 줄 대상 변이 테스트는 돌리지 않았다. 재작업 줄 변이: 전체 0, 잡음 0, 살아남음 0.
- 1회차에 실행이 막혔던 `web/app.ts:526`만 따로 돌려 명령이 성공하는지 확인했다. 살아남은 변이 1건은 이전과 같은 "E2E로 확인" 건이다.
- 점수와 분류 목록은 1회차(이전 차수 전체 실행 결과)를 그대로 옮긴다. 기준 90 미달이지만 "가"가 0건이라 판정에 넣지 않는다.

### E2E로 확인 (6건, 이전 차수에서 옮김)

| 위치 | 변이 | 잡는 E2E 테스트 |
|---|---|---|
| web/app.ts:201:24 | 겹쳐 연 모달의 위치 기억 `{…}`→`{}` | 검증 `AC119 AC120 R16: 같은 종류 버튼으로 연 모달 안에서 다른 모달을 연 뒤…` |
| web/app.ts:248:7 | `found.length === 1`→`false` | 검증 `AC120 R16: 같은 종류 버튼 셋 중 하나로 모달을 연 뒤…` |
| web/app.ts:249:7 | 조건 전체→`true` | 개발 `AC120: 모달이 열린 사이 다시 그렸을 때 포커스를 돌릴 요소`, 검증 `AC119 AC120 R16: 겹쳐 연 모달이 열린 사이 같은 종류 개수가…` |
| web/app.ts:249:7 | `&&`→`\|\|` | 같음 |
| web/app.ts:249:7 | `found.length === count`→`true` | 같음 |
| web/app.ts:526:31 | `'manual'`→`""` | 개발 `AC132`, `AC136`(e2e/fnd-001-change-2.test.ts), 검증 `AC136 R22: 스크립트 navigate()로 상세 화면으로 옮긴 뒤…`(e2e/fnd-001-verify-7.test.ts). 번들의 `"manual"`을 `"auto"`로 바꾸면 이 검증 테스트가 실패함을 확인했다 |

### "나" 목록

없음

### "다" 목록 (이전 차수에서 옮김, 이번 실행에서도 같은 위치와 내용으로 살아남음)

| 위치 | 변이 | 이유 |
|---|---|---|
| web/lib/route.ts:121:19 | `menuLabel` 오류 문구→빈 문자열 | 모든 ScreenKey의 `menu`가 ADMIN_MENU나 LP_MENU에 있어 throw가 실행되지 않는다(품질 지적 2) |
| web/lib/route.ts:153:25 | `?`가 없을 때의 query `''`→`"Stryker was here!"` | `new URLSearchParams("Stryker was here!").get('tab')`도 `null`이라 결과가 같다 |
| web/lib/state.ts:34:7 | `!isRoleKey(data.role)`→`false` | `SAMPLE.role`은 고정값 `'ops'`다(5.1 "예시 데이터: 앞단에서 검증"). 조건이 늘 거짓이다(품질 지적 2) |
| web/lib/state.ts:34:46 | 오류 문구→빈 문자열 | 위 분기가 실행되지 않는다 |
| web/views/components.ts:35:7 | `list.length === 0`→`false` | 빈 목록이면 다음 줄 `!list.includes(current)`가 참이라 어차피 예외가 난다 |
| web/views/components.ts:35:42 | 오류 문구→빈 문자열 | 예외는 그대로 난다. 문구는 개발 중 오류이고 화면에 보이지 않는다 |
| web/views/components.ts:36:48 | 오류 문구→빈 문자열 | 같음 |
| web/views/components.ts:45:42 | 오류 문구→빈 문자열 | 같음 |
| web/views/components.ts:70:7 | `options.length === 0`→`false` | 빈 선택지면 다음 줄 `!options.includes(value)`가 참이라 어차피 예외가 난다 |
| web/views/components.ts:70:45 | 오류 문구→빈 문자열 | 예외는 그대로 난다 |
| web/views/components.ts:71:49 | 오류 문구→빈 문자열 | 같음 |
| web/views/components.ts:147:35 | 오류 문구→빈 문자열 | 같음 |
| web/views/shell.ts:96:18 | `list && tab !== undefined`→`list \|\| tab !== undefined` | `placeholderHtml`을 부르는 곳은 `renderView` 하나이고 `route.tab`을 넘긴다. `resolveRoute`는 탭 목록이 있는 화면이면 늘 목록 안의 탭을, 없는 화면이면 `undefined`를 준다. 그래서 `list`와 `tab`의 있고 없음이 늘 같아 두 식의 값이 같다. 화면 정의가 있는 화면은 `render`가 그려 `placeholderHtml`이 불리지 않는다(AC134) |
| web/views/shell.ts:96:26 | `tab !== undefined`→`true` | 같은 이유로 `list`가 참이면 `tab`이 늘 정의되어 있다(품질 지적 2) |
| web/views/shell.ts:103:7 | `!d`→`false` | `DetailKey` 넷은 모두 SCREENS에 `detail`이 있어 조건이 늘 거짓이다(품질 지적 2) |
| web/views/shell.ts:103:27 | 오류 문구→빈 문자열 | 위 분기가 실행되지 않는다 |
| web/app.ts:234:36 | `placeOf`의 `{ index: -1, count: 0 }`→`{}` | 이 반환은 연 요소가 없거나 id가 있을 때만 쓰인다. 연 요소가 없으면 `closeModalInternal`이 `!opener`에서 끝나고, id가 있으면 `findAgain`이 id 줄에서 돌아가 `index`, `count`를 읽지 않는다 |
| web/app.ts:234:45 | `-1`→`+1` | 같은 이유로 그 값이 읽히지 않는다 |
| web/app.ts:249:33 | `index >= 0`→`true` | `index`가 음수인 것은 id 없는 연 요소에 `data-action`이 없을 때뿐이고, 그때 닫을 때의 목록도 비어 `found[-1] ?? null`이 `null`이라 원본과 같다 |

## E2E 테스트

이번 회차에 더한 E2E는 없다. 1회차에 더한 `e2e/fnd-001-verify-7.test.ts`(9개)가 그대로 통과한다. 그 흐름:

- `AC133 EX52 R7`: 네 상세 화면(review, vault, position, market) 모두 `#/<키>`→`#/<키>/`, `#/<키>/A%2DB`→`#/<키>/A-B`, `#/<키>/a+b/c`→`#/<키>/a%2Bb%2Fc`로 바뀌고 `history.length`가 그대로인지(개발 테스트는 vault만 봄).
- `AC133 EX52 R7 R24`: 모든 글자를 `%XX`로 쓴 `#/market/%4D%4B%54%2D1209`가 데이터의 마켓(위치 표시 `Home / Markets / ACRED · 2026-12-09`)을 열고 주소가 `#/market/MKT-1209`가 되는지.
- `AC133 R7`: 앱이 열린 뒤 주소를 `#/market/MKT%2D1209`로 고치면 바꿔 쓰고 이력은 주소 변경의 1개만 늘며, 뒤로 가기는 Dashboard, 앞으로 가기는 바른 주소로 가는지.
- `AC133 AC134 R7 R12`: `registerView('vault', { tabs })`로 탭을 준 상세 화면에서 `#/vault/VLT%2D001?tab=Two%20words`가 `#/vault/VLT-001?tab=Two%20words`로 바뀌고 그 탭이 선택되는지.
- `AC134 R12 R10`: 화면 정의 없는 Borrow는 틀이 탭 줄을 그리고, 열린 채 탭을 그리지 않는 화면 정의를 등록하면 탭 줄이 없어지며, `tabs`를 주지 않았으면 주소 탭 값은 5.4 기본 목록으로 검사되는지.
- `AC134 R12`: 기본 탭이 없는 Earn에 `tabs`를 준 화면 정의를 등록하면 탭 줄이 하나뿐이고, 탭을 눌러도 하나이며, 목록에 없는 탭 값은 첫 탭으로 바뀌는지.
- `AC135 R16` (닫기 경로): ✕, Esc, Cancel, Apply now, `closeModal()`, `navigate()`, 주소 변경, 역할 변경(스크립트) 각각 뒤에 `#shell`, `#audit-root`의 `inert`가 풀리는지, 열린 동안 모달은 inert 밖이고 포커스가 모달 안인지, 풀린 뒤 메뉴 누르기가 동작하는지.
- `AC135 R16` (겹친 모달): 모달 안에서 사유 입력 모달을 열어도 inert가 유지되고, Shift+Tab 10번에도 포커스가 틀과 패널로 가지 않으며, 패널 Close 누르기가 무시되다가 모달을 닫은 뒤에는 동작하는지.
- `AC136 R22`: 스크립트 `navigate()`로 상세 화면(Earn→VLT-001, Borrow→MKT-1209)과 상세→목록(VLT-001→Earn)으로 옮기고 뒤로 가면 앞 화면이 `scrollY` 0에서 시작하는지.

(1회차 확인) 번들을 고쳐 테스트가 결함을 잡는지 확인했다(확인 뒤 `npm run build`로 되돌림, 소스는 건드리지 않음): `scrollRestoration = "manual"`을 `"auto"`로 바꾸면 `AC136 R22` 검증 테스트가, `el("shell").inert = on;`을 지우면 `AC135` 검증 테스트 둘이 실패했다.

이전 차수의 검증 E2E(`e2e/fnd-001-verify*.test.ts`)는 그대로 통과한다.

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/app.ts `navigate`, `setRole`, `onLocation`, `onClick`(같은 메뉴) | (이전 차수에서 이어짐) 화면 전환 순서(모달 닫기, 주소 쓰기, `ui` 비우기, 그리기, 스크롤)가 네 곳에 조금씩 다르게 되풀이된다 |
| 2 | 하 | web/lib/route.ts:121, web/lib/state.ts:34, web/views/shell.ts:96(`tab !== undefined`), web/views/shell.ts:103 | (이전 차수에서 이어짐) 실행되지 않는 방어 분기 |

1회차 품질 지적 3(중)은 해결되어 뺐다.

## 테스트 이의 답변

없음 (dev-notes.md "테스트 이의" 없음)

## 추가하거나 고친 테스트 파일

없음 (이번 회차에 더한 테스트 없음. 1회차에 더한 `test/fnd-001-verify-6.test.ts`, `e2e/fnd-001-verify-7.test.ts`는 그대로 통과)

## 스펙 질문

spec.md에 답이 적히지 않아 그대로 옮기는 것:

1. (이전 차수에서 이어짐) B14와 비활성 컨트롤: 라이트 테마의 비활성 버튼(`.btn:disabled`, opacity .55)은 글자 대비가 4.18:1이다(다크 5.2:1). WCAG는 비활성 컨트롤을 예외로 두지만 공통 기준 B14 "본문 글자"에 들어가는지 정해야 한다. 검증 테스트는 비활성 컨트롤을 뺐다.
2. dev-notes "구현에서 정한 사항" 1: 토스트 요소 `#toast`를 띄울 때 만들고 3200ms 뒤 지운다.
