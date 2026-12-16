판정: PASS
회차: 2
차수: 1

# FND-001 검증 리포트 (보강 차수 1, 2회차)

정합 체크(차수 1, 1회차) FAIL의 재작업 뒤 재검증이다. 재작업 커밋은 ed6cae5 하나이고, 이전 회차 리포트 커밋(ae2d465) 뒤 제품 코드 변경은 `web/app.ts` 23행(공통 부품 다시 내보내기에 `toastMessage` 추가)뿐이다(`git diff --stat ae2d465 HEAD -- . ':(exclude)specs'`: `web/app.ts` 1줄 교체, `e2e/fnd-001-change.test.ts` 18줄 추가).

## 회차 이력

- 1회차(차수 1): PASS, 결함 0건, 품질 지적 하 2건. 이후 정합 체크가 5.2/Q46 인터페이스 불일치(`toastMessage`를 web/app.ts에서 내보내지 않음)로 FAIL

## 이전 지적 해결 확인

- 이전 검증 회차의 결함: 없음. 품질 지적 1, 2(하)는 재작업 범위 밖이라 그대로다.
- 정합 체크 지적(5.2, Q46 "모두 `web/app.ts`에서 내보낸다", `toastMessage` 행): 해결됨. `web/app.ts` 23행 `export { …, tabs, toastMessage } from './views/components.ts'`. 5.2 표의 이름 22개(함수 21개와 `state`)가 모두 web/app.ts에서 나오는 것을 새 검증 테스트로 타입과 실제 묶음 양쪽에서 확인했다.
- 새 검증 테스트가 이 결함을 잡는지 확인: 23행에서 `toastMessage`를 잠시 빼면 `npm run typecheck`가 `e2e/fnd-001-verify-6.test.ts(32,3)`에서 실패하고, 다시 묶은 뒤 그 파일의 E2E 2개가 모두 실패했다. 확인 뒤 `git checkout web/app.ts`로 되돌렸다.
- 재작업으로 새로 생긴 문제: 없음. 다시 내보내기 한 줄이라 동작 변화가 없고, 개발 테스트 `e2e/fnd-001-change.test.ts` "5.2 Q46: web/app.ts가 toastMessage를 내보낸다"도 내용을 읽어 보았다(함수 여부, `'Saved'`·`'   '` 반환, 빈 문구 예외).

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npx stryker run --mutate web/app.ts:23-23` (`changed-ranges.sh ae2d465` 출력) | 변이 0개 생성(다시 내보내기 문장에는 변이 대상이 없다) |
| `npm test` | 통과 (146개) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 통과 (125개, 이번에 2개 더함) |

## 변이 테스트

변이 점수: 50.83% (전체 1086, 잡음 552, 살아남음 534)
살아남은 변이 분류: 가 0건, 나 0건, 다 19건, E2E로 확인 6건, 범위 밖 0건, 분류 못 함 509건(web/app.ts)
재작업 줄 변이: 전체 0, 잡음 0, 살아남음 0

- 점수와 분류는 1회차 전체 실행 결과를 그대로 옮겼다. 2회차 대상은 `changed-ranges.sh ae2d465`의 출력 `web/app.ts:23-23` 하나이고, Stryker가 이 줄에서 만든 변이가 0개라 새로 더하거나 뺀 분류가 없다.
- 기준 90 미달 이유는 1회차와 같다(web/app.ts의 DOM 코드는 변이 테스트가 돌리는 단위 테스트가 닿지 않는다. app.ts를 뺀 네 파일은 97.18%). "가"가 0건이라 판정에는 넣지 않는다.

### E2E로 확인 (6건)

| 위치 | 변이 | 잡는 E2E 테스트 |
|---|---|---|
| web/app.ts:201:24 | 겹쳐 연 모달의 위치 기억 `{…}`→`{}` | 검증 `AC119 AC120 R16: 같은 종류 버튼으로 연 모달 안에서 다른 모달을 연 뒤…` |
| web/app.ts:248:7 | `found.length === 1`→`false` | 검증 `AC120 R16: 같은 종류 버튼 셋 중 하나로 모달을 연 뒤…` |
| web/app.ts:249:7 | 조건 전체→`true` | 개발 `AC120: 모달이 열린 사이 다시 그렸을 때 포커스를 돌릴 요소`, 검증 `AC119 AC120 R16: 겹쳐 연 모달이 열린 사이 같은 종류 개수가…` |
| web/app.ts:249:7 | `&&`→`\|\|` | 같음 |
| web/app.ts:249:7 | `found.length === count`→`true` | 같음 |
| web/app.ts:526:31 | `'manual'`→`""` | 개발 `AC132: 화면 A를 스크롤하고 메뉴로 B로 옮긴 뒤…` |

### "나" 목록

없음. 이전 차수의 "나" 14건은 모두 스펙 변경으로 정해졌다. route.ts 탭 이름 4건(Q29)과 route.ts:218 `keyKept`(Q33)는 이번 실행에서 개발 테스트가 잡았고, app.ts 5건은 위 "E2E로 확인"이며, shell.ts:96 4건 중 남은 2건은 아래 "다"로 옮겼다(이유는 그 행).

### "다" 목록 (어떤 입력에서도 결과와 화면이 같음)

| 위치 | 변이 | 이유 |
|---|---|---|
| web/lib/route.ts:121:19 | `menuLabel` 오류 문구→빈 문자열 | 모든 ScreenKey의 `menu`가 ADMIN_MENU나 LP_MENU에 있어 throw가 실행되지 않는다(품질 지적 2) |
| web/lib/route.ts:153:25 | `?`가 없을 때의 query `''`→`"Stryker was here!"` | `new URLSearchParams("Stryker was here!").get('tab')`도 `null`이라 결과가 같다 |
| web/lib/state.ts:34:7 | `!isRoleKey(data.role)`→`false` | `SAMPLE.role`은 고정값 `'ops'`이다(5.1 "예시 데이터: 앞단에서 검증"). 조건이 늘 거짓이다(품질 지적 2) |
| web/lib/state.ts:34:46 | 오류 문구→빈 문자열 | 위 분기가 실행되지 않는다 |
| web/views/components.ts:35:7 | `list.length === 0`→`false` | 빈 목록이면 다음 줄 `!list.includes(current)`가 참이라 어차피 예외가 난다 |
| web/views/components.ts:35:42 | 오류 문구→빈 문자열 | 예외는 그대로 난다. 문구는 개발 중 오류이고 화면에 보이지 않는다 |
| web/views/components.ts:36:48 | 오류 문구→빈 문자열 | 같음 |
| web/views/components.ts:45:42 | 오류 문구→빈 문자열 | 같음 |
| web/views/components.ts:70:7 | `options.length === 0`→`false` | 빈 선택지면 다음 줄 `!options.includes(value)`가 참이라 어차피 예외가 난다 |
| web/views/components.ts:70:45 | 오류 문구→빈 문자열 | 예외는 그대로 난다 |
| web/views/components.ts:71:49 | 오류 문구→빈 문자열 | 같음 |
| web/views/components.ts:147:35 | 오류 문구→빈 문자열 | 같음 |
| web/views/shell.ts:96:18 | `list && tab !== undefined`→`list \|\| tab !== undefined` | `placeholderHtml`을 부르는 곳은 `renderView` 하나이고 `route.tab`을 넘긴다. `resolveRoute`는 탭 목록이 있는 화면이면 늘 목록 안의 탭(값 없으면 첫 탭)을, 없는 화면이면 `undefined`를 준다(검증 테스트 `AC105 AC106 AC112 R12 불변식`, `R4 R7 5.1 불변식`). 그래서 `list`가 있으면 `tab`도 있고 `list`가 없으면 `tab`도 없어, 두 식의 값이 늘 같다. 등록한 탭(`registerView`)이 있는 화면은 `render`가 있어 `placeholderHtml`이 불리지 않는다 |
| web/views/shell.ts:96:26 | `tab !== undefined`→`true` | 같은 이유로 `list`가 참이면 `tab`이 늘 정의되어 있다(품질 지적 2) |
| web/views/shell.ts:103:7 | `!d`→`false` | `DetailKey` 넷은 모두 SCREENS에 `detail`이 있어 조건이 늘 거짓이다(품질 지적 2) |
| web/views/shell.ts:103:27 | 오류 문구→빈 문자열 | 위 분기가 실행되지 않는다 |
| web/app.ts:234:36 | `placeOf`의 `{ index: -1, count: 0 }`→`{}` | 이 반환은 연 요소가 없거나 id가 있을 때만 쓰인다. 연 요소가 없으면 `closeModalInternal`이 `!opener`에서 끝나고, id가 있으면 `findAgain`이 id 줄에서 돌아가 `index`, `count`를 읽지 않는다. E2E 4개 파일 통과로도 확인 |
| web/app.ts:234:45 | `-1`→`+1` | 같은 이유로 그 값이 읽히지 않는다. E2E로 확인 |
| web/app.ts:249:33 | `index >= 0`→`true` | `index`가 음수인 것은 id 없는 연 요소에 `data-action`이 없을 때뿐이다(`sameKind`가 `[data-action]` 요소만 모아 목록이 비므로 `index` -1, `count` 0). 그때 닫을 때의 목록도 비어 `found[-1] ?? null`이 `null`이라 원본과 같다. E2E로 확인 |

## E2E 테스트

`e2e/fnd-001-verify-6.test.ts`를 더했다(2개).

- `5.2 Q46`: 앱을 열고 `/dist/app.js`를 import해 5.2 표의 함수 21개(`navigate`, `audit`, `toast`, `openModal`, `closeModal`, `reasonModal`, `pageHead`, `tabs`, `table`, `field`, `select`, `badge`, `filters`, `results`, `matchText`, `registerView`, `registerAction`, `refresh`, `currentRoute`, `button`, `toastMessage`)가 함수이고 `state`가 객체인지 본다. 같은 이름 목록을 `satisfies readonly (keyof typeof import('../web/app.ts'))[]`로 적어, 하나라도 빠지면 `npm run typecheck`도 실패한다(다른 스펙이 `import { … } from './app.ts'`로 부를 때와 같은 검사).
- `5.2 Q46 R17 AC122`: web/app.ts에서 받은 `toastMessage`가 `''`에만 예외를 던지고 `'   '`, `' '`, `'Saved'`에는 던지지 않는지 본다.

1회차에 더한 `e2e/fnd-001-verify-5.test.ts`(7개)와 그 이전 검증 E2E는 그대로 통과한다.

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/app.ts `navigate`, `setRole`, `onLocation`, `onClick`(같은 메뉴) | (이전 회차에서 이어짐) 화면 전환 순서(모달 닫기, 주소 쓰기, `ui` 비우기, 그리기, 스크롤)가 네 곳에 조금씩 다르게 되풀이된다 |
| 2 | 하 | web/lib/route.ts:121, web/lib/state.ts:34, web/views/shell.ts:96(`tab !== undefined`), web/views/shell.ts:103 | (이전 회차에서 이어짐) 실행되지 않는 방어 분기 |

이번 재작업(`web/app.ts` 23행)에는 새 지적이 없다.

## 테스트 이의 답변

없음 (dev-notes.md "테스트 이의" 없음)

## 추가하거나 고친 테스트 파일

- `e2e/fnd-001-verify-6.test.ts` (새 파일, 2개): 위 "E2E 테스트" 목록

개발 담당의 테스트 파일은 고치지 않았다.

## 스펙 질문

1회차 스펙 질문은 spec.md에 답이 적히지 않아 그대로 옮긴다.

1. (이전 차수 6에서 이어짐) B14와 비활성 컨트롤: 라이트 테마의 비활성 버튼(`.btn:disabled`, opacity .55)은 글자 대비가 4.18:1이다(다크 5.2:1). WCAG는 비활성 컨트롤을 예외로 두지만 공통 기준 B14 "본문 글자"에 들어가는지 정해야 한다. 검증 테스트는 비활성 컨트롤을 뺐다.
2. (새로) 바른 상세 주소를 인코딩 형태만 바꿔 다시 쓰는가? 구현은 상세 ID를 주소에 쓸 때 `encodeURIComponent`를 거친 형태를 "바른 주소"로 보고 현재 이력 항목을 바꿔 쓴다. 예: `#/vault/VLT%2D001` → `#/vault/VLT-001`, `#/vault/VLT-001/x` → `#/vault/VLT-001%2Fx`, `#/vault/%E0%A4%A` → `#/vault/%25E0%25A4%25A`, `#/vault/a b` → `#/vault/a%20b`. 열리는 화면과 ID는 R7, AC107대로이고 이력 항목은 늘지 않는다. R7은 바꿔 쓰는 경우로 "모르는 화면 키, 열 수 없는 화면, 빈 주소, 상세가 아닌 화면의 ID, 탭 이외의 쿼리"만 들고, ID를 주소에 쓸 때의 인코딩(탭은 `encodeURIComponent`로 정함)과 AC52의 `#/k/i`에서 i에 `/`나 공백이 있을 때의 모양은 정하지 않았다.
3. dev-notes "구현에서 정한 사항":
   - 1: 모달이 열리면 화면 틀과 Audit log 패널에 `inert`를 건다. 그래서 모달이 열린 사이 역할 선택 상자를 마우스나 키보드로 바꿀 수 없다(AC118 "역할 변경으로 닫힘"은 사용자 조작으로는 일어나지 않는다).
   - 2: 토스트 요소 `#toast`를 띄울 때 만들고 3200ms 뒤 지운다.
   - 3: `history.scrollRestoration`을 `manual`로 둔다. 이 때문에 스크립트로 `navigate()`해 쌓인 이력 항목으로 뒤로 가도 맨 위에서 시작한다. R22는 이 경우를 정하지 않는다고 적었으므로 답이 필요한지만 확인한다.
