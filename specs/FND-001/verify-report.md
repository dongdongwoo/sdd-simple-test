판정: FAIL
회차: 2
차수: 0

# FND-001 검증 리포트

## 회차 이력

- 1회차: FAIL. 결함 1건(상 1: AC72 R16 다시 그린 뒤 포커스 복귀), 품질 지적 2건(하 2)

## 이전 회차 지적 확인

| 지적 | 결과 |
|---|---|
| 결함 1 (AC72, R16, 상) | 부분 해결. 1회차 재현 테스트 `결함 AC72 R16`(id 있는 버튼)과 개발 테스트 `AC72 R16 재작업 1회차 결함 1`이 통과한다. 그러나 id도 `data-value`도 없이 같은 동작을 쓰는 버튼이 둘 이상이면 여전히 포커스를 잃는다(결함 2) |
| 품질 지적 1, 2 (하) | 고치지 않음(하라서 개발 담당이 남김). 그대로 둔다 |

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 통과 (111개) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 실패 (86개 중 85개 통과). 실패 1개는 결함 2를 재현하는 검증 테스트 `결함 2 AC72 R16` |
| `npx stryker run --mutate web/app.ts:211-229` | 1회. 재작업 줄만 대상 |
| E2E 기반 변이 확인(아래) | 2회 (검증 테스트 추가 전과 뒤) |

변이 대상: `.claude/skills/sdd-build/changed-ranges.sh 98f94b9`(1회차 리포트 커밋) 출력 `web/app.ts:211-229`.

## 변이 테스트

변이 점수: 52.40% (전체 1040, 잡음 545, 살아남음 495)
살아남은 변이 분류: 가 1건, 나 9건, 다 15건, E2E로 확인 31건, 범위 밖 0건, 분류 못 함 467건(web/app.ts, 1회차에서 이어짐)
재작업 줄 변이: 전체 33, 잡음 0, 살아남음 33

- 위 점수 줄은 1회차 전체 실행 결과를 옮긴 것이다(규칙대로 전체를 다시 돌리지 않음). 기준 90 미달은 1회차와 같은 이유(app.ts는 단위 테스트가 닿지 않음)이다.
- 재작업 줄 변이 33건은 단위 테스트로는 모두 살아남는다(app.ts는 DOM 코드). 그래서 변이마다 `web`, `e2e`를 임시 폴더에 복사해 그 변이 하나만 소스에 넣고 esbuild로 묶은 뒤 `e2e/fnd-001.test.ts`, `e2e/fnd-001-verify.test.ts`(2차에는 `e2e/fnd-001-verify-2.test.ts`도) 전체를 실행했다. 변이 위치와 바꿀 글자는 Stryker의 `reports/mutation.json`에서 그대로 가져왔다. 임시 스크립트와 폴더는 지웠다.
  - 1차(검증 테스트 추가 전): 24건은 기존 E2E가 잡았다(개발 테스트 `AC72 R16 재작업 1회차 결함 1`, `AC31 AC72`, `AC35 EX14 EX23`, `AC69 AC73`, 1회차 검증 테스트 `결함 AC72 R16`). 9건 생존.
  - 생존 9건 중 "가" 7건에 테스트를 더하고(`e2e/fnd-001-verify-2.test.ts`) 2차를 돌려 7건 모두 잡았다. 남은 것은 아래 2건이다.
- "가"로 분류해 테스트를 더한 변이(지금은 E2E가 잡음, 위 "E2E로 확인" 31건에 포함):
  - 211:7 `!restoreFocus || !opener`→`false`, `!restoreFocus && !opener`: 버튼 없이 코드로 연 모달(연 요소 없음)을 닫으면 `null.isConnected`로 예외(B12). 잡는 테스트 `B12 R16: 버튼을 누르지 않고 코드로 연 모달...`
  - 213:3 `target?.focus`→`target.focus`: 처리 함수가 연 버튼을 없애면 예외(B12). 잡는 테스트 `B12 R16 R18: 처리 함수가 연 버튼을 화면에서 없애도...`
  - 222:7 `old.id`→`false`: id가 다른 두 버튼이 같은 동작을 쓰면 포커스를 잃음(AC72). 잡는 테스트 `AC72 R16: id가 다른 두 버튼이...`
  - 227:12 태그 비교→`true`, 태그·동작 비교→`true`, 227:41 동작 비교→`true`: 같은 `data-value`의 다른 동작 버튼이나 같은 동작·값의 표 행이 있으면 포커스를 잃음(AC72). 잡는 테스트 `AC72 R16: 같은 행의 다른 동작 버튼...`, `AC72 R16: 연 버튼과 같은 동작·값을 가진 버튼 아닌 요소...`
- 남은 "가" 1건: web/app.ts:229:10 `found.length === 1 ? ...`→`true ? ...`(여럿이면 첫 요소에 포커스). 결함 2의 코드다. 결함 2 재현 테스트 `결함 2 AC72 R16`이 이 변이를 잡지만(아래 버튼으로 열면 위 버튼에 포커스), 원본도 그 테스트에 실패하므로 결함 2를 고친 뒤에 닫힌다.
- "분류 못 함" 467건: 1회차 472건에서 재작업으로 없어진 옛 211행(`if (restoreFocus && opener && opener.isConnected) opener.focus();`) 변이 5건을 뺐다(1회차 커밋에서 그 줄만 Stryker로 다시 세어 확인).

### "나" 목록 (스펙이 정하지 않은 동작, 1회차에서 이어짐)

| 위치 | 변이 | 이유 |
|---|---|---|
| web/lib/route.ts:94:52 | borrow 탭 `'All'`→`""` | 스펙은 borrow 탭 중 Maturity만 정한다(EX20). 나머지 탭 이름은 dev-notes 구현 결정 1 |
| web/lib/route.ts:94:71 | borrow 탭 `'Liquidation'`→`""` | 같음 |
| web/lib/route.ts:96:54 | markets 탭 `'Markets'`→`""` | markets 탭 목록은 스펙에 없음(구현 결정 1) |
| web/lib/route.ts:96:65 | markets 탭 `'Gates'`→`""` | 같음 |
| web/lib/route.ts:218:19 | `keyKept`→`true` | 모르는 화면이나 열 수 없는 화면 주소의 `?tab=` 값을 기본 화면에 적용한다. 기본 화면에 탭이 생기면(registerView) 결과가 달라진다. 스펙은 정하지 않았다 |
| web/views/shell.ts:96:18 | `list && tab !== undefined`→`false` | 빈 자리 화면에 탭 줄을 그리는 것은 구현 결정 1이고 스펙에 없다 |
| web/views/shell.ts:96:26 | `tab !== undefined`→`tab === undefined` | 같음 |
| web/views/shell.ts:96:18 | `&&`→`\|\|` | `placeholderHtml(key)`를 탭 없이 부르면 탭이 있는 화면에서 예외가 난다. 앱 안에서는 탭이 있는 화면이면 route.tab이 늘 있어 생기지 않지만, 함수 계약은 스펙에 없다 |
| web/views/shell.ts:96:26 | `tab !== undefined`→`true` | 같음 |

### "다" 목록 (어떤 입력에서도 결과와 화면이 같음)

| 위치 | 변이 | 이유 |
|---|---|---|
| web/lib/route.ts:121:19 | `menuLabel` 오류 문구→빈 문자열 | 모든 ScreenKey의 `menu`가 ADMIN_MENU나 LP_MENU에 있어 throw가 실행되지 않는다(품질 지적 2) |
| web/lib/route.ts:153:25 | `''`→`"Stryker was here!"` (`?`가 없을 때 query) | `new URLSearchParams("Stryker was here!").get('tab')`도 `null`이라 결과가 같다 |
| web/lib/state.ts:34:7 | `!isRoleKey(data.role)`→`false` | `SAMPLE.role`은 고정값 `'ops'`이다(5.1 "예시 데이터: 앞단에서 검증"). 조건이 늘 거짓이다(품질 지적 2) |
| web/lib/state.ts:34:46 | 오류 문구→빈 문자열 | 위 분기가 실행되지 않는다 |
| web/views/components.ts:35:7 | `list.length === 0`→`false` | 빈 목록이면 다음 줄 `!list.includes(current)`가 참이라 어차피 예외가 난다. 예외 여부가 같다 |
| web/views/components.ts:35:42 | 오류 문구→빈 문자열 | 예외는 그대로 난다. 문구는 개발 중 오류이고 화면에 보이지 않는다 |
| web/views/components.ts:36:48 | 오류 문구→빈 문자열 | 같음 |
| web/views/components.ts:45:42 | 오류 문구→빈 문자열 | 같음 |
| web/views/components.ts:70:7 | `options.length === 0`→`false` | 빈 선택지면 다음 줄 `!options.includes(value)`가 참이라 어차피 예외가 난다 |
| web/views/components.ts:70:45 | 오류 문구→빈 문자열 | 예외는 그대로 난다 |
| web/views/components.ts:71:49 | 오류 문구→빈 문자열 | 같음 |
| web/views/components.ts:147:35 | 오류 문구→빈 문자열 | 같음 |
| web/views/shell.ts:103:7 | `!d`→`false` | `DetailKey` 넷은 모두 SCREENS에 `detail`이 있어 조건이 늘 거짓이다(품질 지적 2) |
| web/views/shell.ts:103:27 | 오류 문구→빈 문자열 | 위 분기가 실행되지 않는다 |
| web/app.ts:224:7 | `if (action === undefined) return null;`→`if (false) ...` (재작업 줄) | `action`이 `undefined`면 다음 줄 필터가 `e.dataset['action'] === undefined`를 찾는데, `querySelectorAll('[data-action]')`로 모은 요소는 모두 `data-action` 속성이 있어 `dataset['action']`이 문자열이다. 걸러진 목록이 늘 비어 `null`을 돌려주므로 결과가 같다 |

## E2E 테스트

이번 회차에 추가한 흐름(`e2e/fnd-001-verify-2.test.ts`, 6개):
- AC72 R16: id가 다른 두 버튼이 같은 `data-action`을 쓸 때, 사유 코드를 바꿔 다시 그린 뒤 ✕, Esc, Cancel, Apply now로 닫으면 실제로 연 버튼으로 포커스가 간다
- AC72 R16: 같은 행에 같은 `data-value`의 다른 동작 버튼이 있어도 위와 같다
- AC72 R16: 연 버튼과 같은 동작·값을 가진 표 행(`tr`)이 있어도 위와 같다
- B12 R16 R18: Apply now의 처리 함수가 `refresh()`로 연 버튼(id 있음, 없음)을 화면에서 없애도 모달이 닫히고 콘솔 오류가 없다
- B12 R16: 버튼 없이 코드로 연 `openModal`, `reasonModal`을 ✕, Esc, Cancel, Apply now로 닫아도 콘솔 오류가 없다
- 결함 2 AC72 R16: id와 `data-value`가 없는 같은 동작 버튼 둘 중 하나로 열고 다시 그린 뒤 닫는다(실패, 결함 2)

1회차에 추가한 `e2e/fnd-001-verify.test.ts` 18개는 그대로 쓰며 모두 통과한다(1회차 결함 1 재현 테스트 포함).

## 결함 목록

| 번호 | 스펙 항목 | 심각도 | 재현 방법 | 기대값 | 실제값 |
|---|---|---|---|---|---|
| 2 | AC72, R16 (결함 1의 남은 경우) | 상 | `npm run build && node --import tsx --test --test-name-pattern="결함 2" e2e/fnd-001-verify-2.test.ts`. 직접 재현: 본문에 `<button data-action="openR">Exposed OFF</button>` 두 개(id와 `data-value` 없음)를 두고 `openR`이 `reasonModal`을 열게 한다. 한 버튼으로 열고, Reason code(`#rcode`)에서 ArrowDown으로 값을 바꾼 뒤 ✕, Esc, Cancel, Apply now 중 하나로 닫는다 | 포커스가 모달을 연 버튼(다시 그려진 같은 자리 버튼)에 있다 | 여덟 경우(두 버튼 × 네 닫기) 모두 포커스가 `document.body`다 |

결함 2의 원인: `web/app.ts` `findAgain`은 다시 그려진 연 버튼을 같은 id, 없으면 같은 태그·`data-action`·`data-value` 요소가 정확히 하나일 때만 찾는다(dev-notes 구현 결정 23). 같은 동작의 버튼이 여럿이면(예: 표 위와 아래의 같은 버튼, 값 없는 반복 버튼) 어느 것인지 정하지 못해 포커스를 돌리지 않는다. 모달을 열 때 연 버튼이 같은 조건의 요소들 가운데 몇 번째인지 함께 기억하면 다시 찾을 수 있다. 사유 코드를 바꾸지 않으면(다시 그리지 않으면) 정상이다.

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/app.ts `navigate`, `setRole`, `onLocation`, `onClick`(같은 메뉴) | (1회차에서 이어짐) 화면 전환 순서가 네 곳에 조금씩 다르게 되풀이된다 |
| 2 | 하 | web/lib/route.ts:121, web/lib/state.ts:34, web/views/shell.ts:103 | (1회차에서 이어짐) 실행되지 않는 방어 분기 |
| 3 | 하 | web/app.ts:224 | `if (action === undefined) return null;`은 없어도 결과가 같다(변이 "다" 224:7). 또 `findAgain` 주석은 "같은 `data-action`과 `data-value`"라고만 적었는데 코드는 태그 이름도 같아야 한다 |

## 테스트 이의 답변

없음 (dev-notes.md "테스트 이의" 없음)

## 추가하거나 고친 테스트 파일

- `e2e/fnd-001-verify-2.test.ts` (새 파일, 6개). 위 E2E 목록
- 1회차 검증 테스트(`test/fnd-001-verify.test.ts`, `e2e/fnd-001-verify.test.ts`)와 개발 담당의 테스트 파일은 고치지 않았다

## 스펙 질문

1. (스펙 검토 4-1) 주소의 상세 ID를 어떻게 읽는가. 퍼센트 해독, ID 안의 `/`, 해독 실패, 빈 ID, 대소문자가 정해지지 않았다. 구현은 이렇게 한다. `decodeURIComponent`로 풀고 실패하면 원문을 쓴다. `#/<키>/` 뒤를 `/`까지 포함해 모두 ID로 본다. 빈 ID(`#/vault`)는 not found로 보아 "Vault  not found"를 보인다(구현 결정 6). 대소문자는 구분한다. 콘솔 오류가 없는 것만 검증했다.
2. (스펙 검토 4-2) 데이터에 없는 ID의 `market` 주소에 `?tab=`이 붙었을 때 탭 값을 어떻게 하는가. 구현은 `market`을 탭 없는 화면으로 보아 지운다.
3. 탭 목록(구현 결정 1과 변이 "나" 4건): borrow 탭 All, Maturity, Liquidation과 markets 탭 Markets, Gates, 그리고 빈 자리 화면에 탭 줄을 그리는 것은 스펙이 정하지 않았다(EX20의 Maturity만 정함).
4. 변이 "나" route.ts:218: 모르는 화면이나 열 수 없는 화면 주소(`#/foo?tab=X`)의 탭 값을 기본 화면에 적용하는가? 지금은 기본 화면에 탭이 없어 결과가 같지만, 기본 화면에 탭이 생기면 달라진다.
5. dev-notes "구현에서 정한 사항" 중 스펙이 정하지 않은 동작:
   - 2: 틀린 주소를 바른 주소로 바꿔 쓰기
   - 3, 4: 탭 없이 연 탭 화면, 같은 메뉴를 다시 누를 때 탭 유지
   - 5: 화면 조작 상태를 비우는 시점
   - 7: 버튼만 있는 모달의 "첫 버튼"이 ✕다(AC70)
   - 8: Memo가 한 줄 input이다
   - 10: 화면 이동이나 역할 변경으로 닫힐 때는 포커스를 돌리지 않는다
   - 11: onApply가 예외를 던져도 닫는다
   - 12: 공백만 있는 토스트 문구는 허용한다
   - 13: Close 버튼으로 닫아도 포커스가 버튼으로 간다
   - 15: 모달 안 선택 상자를 바꾸면 화면 틀을 다시 그린다. 결함 1의 원인이다
   - 16: 같은 값의 필터 처리는 한 번만 부른다
   - 21: 메뉴 항목이 `<a href>`다
   - 22: 문서 제목이 "DAP"다
6. B14와 비활성 컨트롤: 라이트 테마의 비활성 버튼(`.btn:disabled`, opacity .55)은 글자 대비가 4.18:1이다(다크 5.2:1). WCAG는 비활성 컨트롤을 예외로 두지만 공통 기준 B14 "본문 글자"에 들어가는지 정해야 한다. 검증 테스트는 비활성 컨트롤을 뺐다.
7. AC76 "대소문자 무시"의 범위: 구현은 `toLowerCase()` 기준이다. `'ß'`와 `'SS'`, 터키어 `'İ'` 같은 유니코드 대소문자는 정하지 않았다(`matchText('İ','i')`는 false, `matchText('i','İ')`는 true).
8. R22와 뒤로 가기: 실제 사용자가 눌러 옮긴 화면은 뒤로 가기에서도 맨 위로 간다(검증 테스트 통과). 사용자 조작 없이 스크립트로 `navigate()`해 쌓인 이력 항목에서는 Chrome이 뒤로 가기 때 이전 스크롤 위치(예: 800px)를 되살린다. 다른 스펙이 타이머 등에서 `navigate()`를 부르면 생길 수 있다. 결함으로 세지 않았다.
9. (구현 결정 23, 결함 2와 관련) 모달이 열린 사이 화면을 다시 그렸는데 연 버튼이 사라졌으면(처리 함수가 그 버튼을 없앤 경우) 포커스를 어디에 둘지 스펙이 정하지 않았다. 지금은 아무 데도 두지 않아 `document.body`로 간다. 검증 테스트는 모달이 닫히고 콘솔 오류가 없는 것만 본다.
