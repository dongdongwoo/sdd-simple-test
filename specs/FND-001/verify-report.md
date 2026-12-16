판정: FAIL
회차: 1
차수: 2

# FND-001 검증 리포트 (보강 차수 2, 1회차)

스펙 변경 2회(Q52~Q55 답 "현재 구현대로")로 R7, R12, R16, R22, AC52, 5.1, 5.2, 5.4, 6절이 고쳐지고 AC133~AC136, EX52가 더해졌다. 이전 차수 마지막 검증 리포트 커밋(3154d1f) 뒤 제품 코드는 바뀌지 않았다(`git diff --stat 3154d1f HEAD -- . ':(exclude)specs'`: `e2e/fnd-001-change-2.test.ts`, `test/fnd-spec-change-2.test.ts` 두 테스트 파일 추가뿐). 새 스펙 전체를 기준으로 새 항목(AC133~AC136, EX52, 고친 R7/R12/R16/R22)의 테스트를 읽고 보강했다.

판정이 FAIL인 이유는 하나다. 개발 담당이 더한 단위 테스트 `AC136 Q55`(test/fnd-spec-change-2.test.ts)가 `web/app.ts`의 소스 글자를 정규식으로 검사해, `web/app.ts` 526행이 변이 대상에 들어가면 CLAUDE.md의 변이 테스트 명령이 초기 실행에서 실패한다(품질 지적 3).

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 통과 (153개, 이번에 3개 더함) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 통과 (139개, 이번에 9개 더함) |
| `npx stryker run --mutate web/app.ts:526-526` | **실패**. `ERROR Stryker There were failed tests in the initial test run.` 실패한 테스트는 `not ok 118 - AC136 Q55: 앱 시작 때 history.scrollRestoration을 manual로 둔다`(`The input did not match the regular expression /history\.scrollRestoration = 'manual'/`) |
| `npx stryker run --mutate "web/app.ts:1-525,web/app.ts:527-544,web/lib/route.ts:121-121,web/lib/route.ts:153-153,web/lib/state.ts:34-34,web/views/components.ts:35-36,web/views/components.ts:45-45,web/views/components.ts:70-71,web/views/components.ts:147-147,web/views/shell.ts:96-96,web/views/shell.ts:103-103"` | 실행됨. 전체 570, 잡음 31, 살아남음 539 (아래) |

## 변이 테스트

변이 점수: 50.83% (전체 1086, 잡음 552, 살아남음 534)
살아남은 변이 분류: 가 0건, 나 0건, 다 19건, E2E로 확인 6건, 범위 밖 0건, 분류 못 함 509건(web/app.ts)

- 제품 코드가 이전 차수 리포트(3154d1f) 뒤로 바뀌지 않고 테스트만 늘었으므로 전체 실행을 하지 않고, 이전 차수의 살아남은 변이가 있는 줄만 대상으로 돌렸다. 대상은 이전 "다" 16건이 있는 route.ts, state.ts, components.ts, shell.ts의 줄과, 살아남은 변이가 퍼져 있는 `web/app.ts` 전체다.
- `web/app.ts` 526행(이전 "E2E로 확인" `'manual'`→`""`이 있는 줄)을 대상에 넣으면 위 표처럼 명령이 초기 실행에서 실패한다. Stryker가 526행을 변이 전환 코드로 바꿔 쓰면 소스 글자가 `history.scrollRestoration = 'manual'`과 달라져 개발 테스트 `AC136 Q55`가 실패하기 때문이다. 기본 설정(`stryker.config.json`의 `mutate: web/**/*.ts`)으로 전체를 돌려도 526행이 들어가므로 같은 실패가 난다. 그래서 526행만 빼고 다시 돌렸다.
- 526행을 뺀 실행 결과: route.ts, state.ts, components.ts, shell.ts의 살아남은 변이는 이전 "다" 16건과 위치, 변이 내용이 모두 같다(새로 잡힌 것 없음). app.ts 변이 523개는 모두 살아남았다(단위 테스트가 app.ts를 실행하지 않는다. 이전 "E2E로 확인" 5건과 "다" 3건, "분류 못 함"이 여기 들어 있다). 이전 전체 실행 때 app.ts 변이 수(518)와 다른 것은 줄 범위로 나누어 넘겨 Stryker가 만드는 변이 묶음이 달라진 탓으로 보며, 새로 살아남은 변이가 생긴 것이 아니다(app.ts 소스는 이전 전체 실행 때와 같다).
- 새로 잡힌 변이가 0건이라 점수와 분류는 이전 차수 전체 실행 결과를 그대로 옮겼다. 기준 90 미달 이유는 이전 차수와 같다(app.ts DOM 코드는 변이 테스트가 돌리는 단위 테스트가 닿지 않음). "가"가 0건이라 점수 미달은 판정에 넣지 않는다. 다만 변이 명령 자체가 526행에서 실패하는 것은 판정에 넣는다(품질 지적 3).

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

`e2e/fnd-001-verify-7.test.ts`를 더했다(9개).

- `AC133 EX52 R7`: 네 상세 화면(review, vault, position, market) 모두 `#/<키>`→`#/<키>/`, `#/<키>/A%2DB`→`#/<키>/A-B`, `#/<키>/a+b/c`→`#/<키>/a%2Bb%2Fc`로 바뀌고 `history.length`가 그대로인지(개발 테스트는 vault만 봄).
- `AC133 EX52 R7 R24`: 모든 글자를 `%XX`로 쓴 `#/market/%4D%4B%54%2D1209`가 데이터의 마켓(위치 표시 `Home / Markets / ACRED · 2026-12-09`)을 열고 주소가 `#/market/MKT-1209`가 되는지.
- `AC133 R7`: 앱이 열린 뒤 주소를 `#/market/MKT%2D1209`로 고치면 바꿔 쓰고 이력은 주소 변경의 1개만 늘며, 뒤로 가기는 Dashboard, 앞으로 가기는 바른 주소로 가는지.
- `AC133 AC134 R7 R12`: `registerView('vault', { tabs })`로 탭을 준 상세 화면에서 `#/vault/VLT%2D001?tab=Two%20words`가 `#/vault/VLT-001?tab=Two%20words`로 바뀌고 그 탭이 선택되는지.
- `AC134 R12 R10`: 화면 정의 없는 Borrow는 틀이 탭 줄을 그리고, 열린 채 탭을 그리지 않는 화면 정의를 등록하면 탭 줄이 없어지며, `tabs`를 주지 않았으면 주소 탭 값은 5.4 기본 목록으로 검사되는지.
- `AC134 R12`: 기본 탭이 없는 Earn에 `tabs`를 준 화면 정의를 등록하면 탭 줄이 하나뿐이고, 탭을 눌러도 하나이며, 목록에 없는 탭 값은 첫 탭으로 바뀌는지.
- `AC135 R16` (닫기 경로): ✕, Esc, Cancel, Apply now, `closeModal()`, `navigate()`, 주소 변경, 역할 변경(스크립트) 각각 뒤에 `#shell`, `#audit-root`의 `inert`가 풀리는지, 열린 동안 모달은 inert 밖이고 포커스가 모달 안인지, 풀린 뒤 메뉴 누르기가 동작하는지.
- `AC135 R16` (겹친 모달): 모달 안에서 사유 입력 모달을 열어도 inert가 유지되고, Shift+Tab 10번에도 포커스가 틀과 패널로 가지 않으며, 패널 Close 누르기가 무시되다가 모달을 닫은 뒤에는 동작하는지.
- `AC136 R22`: 스크립트 `navigate()`로 상세 화면(Earn→VLT-001, Borrow→MKT-1209)과 상세→목록(VLT-001→Earn)으로 옮기고 뒤로 가면 앞 화면이 `scrollY` 0에서 시작하는지.

번들을 고쳐 테스트가 결함을 잡는지 확인했다(확인 뒤 `npm run build`로 되돌림, 소스는 건드리지 않음): `scrollRestoration = "manual"`을 `"auto"`로 바꾸면 `AC136 R22` 검증 테스트가, `el("shell").inert = on;`을 지우면 `AC135` 검증 테스트 둘이 실패했다.

이전 차수의 검증 E2E(`e2e/fnd-001-verify*.test.ts`)는 그대로 통과한다.

## 결함 목록

없음 (제품 코드의 스펙 항목 미충족은 재현되지 않았다)

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/app.ts `navigate`, `setRole`, `onLocation`, `onClick`(같은 메뉴) | (이전 차수에서 이어짐) 화면 전환 순서(모달 닫기, 주소 쓰기, `ui` 비우기, 그리기, 스크롤)가 네 곳에 조금씩 다르게 되풀이된다 |
| 2 | 하 | web/lib/route.ts:121, web/lib/state.ts:34, web/views/shell.ts:96(`tab !== undefined`), web/views/shell.ts:103 | (이전 차수에서 이어짐) 실행되지 않는 방어 분기 |
| 3 | 중 | test/fnd-spec-change-2.test.ts `AC136 Q55: 앱 시작 때 history.scrollRestoration을 manual로 둔다` | 동작이 아니라 `web/app.ts`의 소스 글자를 `readFileSync`와 정규식 `/history\.scrollRestoration = 'manual'/`로 검사한다. Stryker는 변이 대상 줄을 변이 전환 코드로 바꿔 쓰므로, 526행이 대상에 들어가면 이 테스트가 초기 실행에서 실패해 CLAUDE.md의 변이 테스트 명령이 실패한다. 재현: `npx stryker run --mutate web/app.ts:526-526` → `There were failed tests in the initial test run.`(`not ok 118 - AC136 Q55 …`). 기본 설정의 전체 실행(`npx stryker run`)과 /sdd-build 릴리스 관문의 변이 실행도 같은 이유로 실패한다. 같은 동작은 E2E(`e2e/fnd-001-change-2.test.ts` `AC136`이 브라우저에서 `history.scrollRestoration === 'manual'`과 `scrollY` 0을 본다, 검증 `AC136 R22`)가 이미 검사하므로, 이 단위 테스트를 지우거나 소스 글자에 의존하지 않는 검사로 바꿔야 한다 |

## 테스트 이의 답변

없음 (dev-notes.md "테스트 이의" 없음)

## 추가하거나 고친 테스트 파일

- `test/fnd-001-verify-6.test.ts` (새 파일, 3개)
  - `AC133 R7 불변식`: 씨앗 고정(20261216) 임의 상세 주소 400개(네 상세 키, `/`, `%`, 풀 수 없는 인코딩, 대소문자 `%2d`, `+`, 공백, 한글, 탭 이외의 쿼리와 `?tab=` 섞음, 역할 ops/appr/co)에 대해 바른 주소가 `#/<키>/<encodeURIComponent(R7로 읽은 ID)>`이고, 그 주소를 다시 열면 주소·화면·ID·notFound가 그대로인지(AC133 "이미 그 모양인 주소는 바뀌지 않는다"). 실패하면 입력과 결과를 메시지에 넣는다.
  - `AC133 EX52`: 네 상세 화면 × 세 Admin 역할에서 ID 없음, `%2D`/`%2d`, `%41`, `/`, 공백, `+`, 풀 수 없는 인코딩, 한글, 소문자 퍼센트 인코딩의 바른 주소.
  - `AC133 EX52`: 데이터에 있는 모든 상세 대상 ID를 대문자·소문자 `%XX`로 쓴 주소가 그 대상을 열고(notFound 아님) 바른 주소가 원래 ID 모양인지.
- `e2e/fnd-001-verify-7.test.ts` (새 파일, 9개): 위 "E2E 테스트" 목록.

개발 담당의 테스트 파일은 고치지 않았다. 이전 차수의 검증 테스트 중 새 스펙과 어긋나는 것은 없었다. `test/fnd-001-verify-5.test.ts`의 `AC107 R7 불변식`은 바른 주소(`r.hash`)를 보지 않아 새 R7보다 느슨하지만, 같은 입력 범위를 바른 주소까지 보는 `test/fnd-001-verify-6.test.ts`의 `AC133 R7 불변식`이 덮으므로 그대로 두었다.

## 스펙 질문

이전 차수 스펙 질문의 처리:

- 이전 2(상세 주소의 인코딩 형태 바꿔 쓰기): Q52 답으로 정해졌다(R7, AC133, EX52). 옮기지 않는다.
- 이전 3-1(모달이 열린 동안 `inert`): Q54 답으로 정해졌다(R16, AC135). 옮기지 않는다.
- 이전 3-3(`history.scrollRestoration = 'manual'`): Q55 답으로 정해졌다(R22, AC136). 옮기지 않는다.

spec.md에 답이 적히지 않아 그대로 옮기는 것:

1. (이전 차수에서 이어짐) B14와 비활성 컨트롤: 라이트 테마의 비활성 버튼(`.btn:disabled`, opacity .55)은 글자 대비가 4.18:1이다(다크 5.2:1). WCAG는 비활성 컨트롤을 예외로 두지만 공통 기준 B14 "본문 글자"에 들어가는지 정해야 한다. 검증 테스트는 비활성 컨트롤을 뺐다.
2. dev-notes "구현에서 정한 사항" 1: 토스트 요소 `#toast`를 띄울 때 만들고 3200ms 뒤 지운다.
