판정: PASS
회차: 4
차수: 0

# FND-001 검증 리포트

## 회차 이력

- 1회차: FAIL. 결함 1건(상 1: AC72 R16 다시 그린 뒤 포커스 복귀), 품질 지적 2건(하 2)
- 2회차: FAIL. 결함 1건(상 1: 결함 2, AC72 R16 같은 동작 버튼이 여럿일 때 포커스 복귀), 품질 지적 3건(하 3), 변이 "가" 1건
- 3회차: PASS. 결함 0건, 품질 지적 2건(하 2)

## 이번 회차 지시

지시: 추적 검사에서 테스트가 없다고 나온 EX24, EX28의 테스트를 추가하라. 브라우저에서만 확인할 수 있는 항목은 E2E 테스트로 추가하라.

- 기존에는 개발 테스트 `AC35 EX14 EX15 EX23~EX25`, `AC76 EX27~EX29`(test/fnd-state.test.ts)와 검증 테스트 `AC76 EX27~EX29 고정 입력`(test/fnd-001-verify.test.ts)이 같은 입력을 검사했지만, 이름이 범위 표기라 추적 검사가 EX24, EX28을 찾지 못했다. 브라우저 흐름으로 EX24(모달), EX28(필터 칸)을 본 테스트는 없었다.
- EX24(AC35): 사유 입력 모달은 브라우저에서만 흐름을 확인할 수 있어 E2E 테스트로 더했다. 모달을 열고 Reason code를 Other로 고르고 Memo에 공백 세 칸을 키보드로 넣은 뒤 Apply now를 누르면, 호출한 쪽이 받은 문자열이 정확히 `["Other"]`이고 모달이 닫히며 콘솔 오류가 없다. 같은 입력의 `reasonText` 단위 테스트도 이름에 EX24를 붙여 더했다.
- EX28(AC76): 비교 자체는 순수 함수라 단위 테스트(`matchText('ab c','abc') === false`)로 고정했다. 사용자가 실제로 필터 칸에 입력하는 흐름도 E2E로 더했다. 필터 칸에 "ab c"를 치면 처리에 "ab c"가 그대로 넘어가고 결과 목록에서 "abc"는 빠지며 "xab cy"만 남는다.
- 새 테스트는 모두 통과했다. 결함은 찾지 못했다.

## 이전 회차 지적 확인

| 지적 | 결과 |
|---|---|
| 품질 지적 1, 2 (하) | 고치지 않음(하). 3회차 리포트 커밋(e351528) 뒤로 제품 코드(`web/`)가 바뀌지 않았다(`git diff --stat e351528 HEAD -- web` 출력 없음) |

3회차 뒤 바뀐 파일은 `.claude/skills/sdd-cloud/`, `.gitignore`, `CLAUDE.md`(Slack 설정 줄), `vercel.json`, `specs/` 상태 파일뿐이다. 검증 대상 코드에는 새로 생긴 문제가 없다.

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 통과 (113개, 이번 회차 2개 더함) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 통과 (89개, 이번 회차 2개 더함) |
| `bash .claude/skills/sdd-build/changed-ranges.sh e351528` | 출력 없음. 3회차 리포트 커밋 뒤 바뀐 소스 줄이 없어 변이 테스트를 돌리지 않았다 |

## 변이 테스트

변이 점수: 52.40% (전체 1040, 잡음 545, 살아남음 495)
살아남은 변이 분류: 가 0건, 나 14건, 다 17건, E2E로 확인 41건, 범위 밖 0건, 분류 못 함 467건(web/app.ts, 1회차에서 이어짐)
재작업 줄 변이: 전체 27, 잡음 0, 살아남음 27

- 4회차: 3회차 리포트 커밋(e351528) 뒤 바뀐 소스 줄이 없어 변이 테스트를 돌리지 않았다. 아래 점수와 분류는 3회차 리포트를 그대로 옮긴 것이다.
- 위 점수 줄은 1회차 전체 실행 결과를 옮긴 것이다(규칙대로 전체를 다시 돌리지 않음). 기준 90 미달은 1회차와 같은 이유(app.ts는 단위 테스트가 닿지 않음)이다.
- 재작업 줄 변이 27건은 2회차와 같은 방법으로 E2E에서 확인했다. 변이마다 `web`, `e2e`를 `.stryker-tmp/e2e-mut/m<id>`(작업 폴더 안, git 무시)에 복사해 그 변이 하나만 `web/app.ts`에 넣고 esbuild로 묶은 뒤 `e2e/fnd-001.test.ts`, `e2e/fnd-001-verify.test.ts`, `e2e/fnd-001-verify-2.test.ts`를 실행했다. 변이 위치와 바꿀 글자는 Stryker의 `reports/mutation.json`에서 그대로 가져왔다. 임시 스크립트와 폴더는 지웠다.
  - E2E가 잡음 19건: 201:11 및 202:82(모달 상태 객체), 227:60(선택자 문자열), 233:80, 234:7(true/false/논리 연산자/`!opener`), 236:10(placeOf 본문과 반환), 246:7(`old.id` true/false), 248:7(true/`!==`), 248:34, 249:7(false/`!==`), 249:33(`>`/`<`), 249:52. 잡은 테스트: 개발 `AC72 R16 재작업 2회차 결함 2`, `AC72 R16 재작업 1회차 결함 1`, `AC31 AC72`, `AC35 EX14 EX23` 등과 검증 `결함 2 AC72 R16`, `AC72 R16: id가 다른 두 버튼이...`, `B12 R16: 버튼을 누르지 않고 코드로 연 모달...`, `결함 AC72 R16`
  - 살아남음 8건: "나" 5건, "다" 3건(아래 목록의 이번 회차 행). "가" 0건이라 테스트를 더하지 않았다.
- 누적 건수 계산: 2회차 재작업 줄 변이 33건 중 이번 재작업으로 다시 쓴 줄(옛 `findAgain` 본문, 옛 224행, 옛 229행 등)에 있던 11건(가 1, 다 1, E2E로 확인 9)을 빼고, 그대로 남은 줄(지금 218, 220, 225, 226, 228행)의 22건은 2회차 분류를 그대로 둔다(`web/app.ts:213-228`만 Stryker로 다시 세어 확인). 여기에 이번 27건(E2E로 확인 19, 나 5, 다 3)을 더했다.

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
| web/app.ts:201:24 (이번 회차) | 겹쳐 연 모달의 `{ index: kept.openerIndex, count: kept.openerCount }`→`{}` | 모달이 열린 채 다른 모달을 연 뒤 다시 그리고 닫으면, 같은 종류 버튼이 여럿일 때 포커스를 잃는다. 겹쳐 연 모달의 포커스 대상은 스펙에 없다(스펙 질문 10) |
| web/app.ts:248:7 (이번 회차) | `found.length === 1`→`false` | 열 때 같은 종류 버튼이 여럿이었는데 다시 그린 뒤 하나만 남으면 원본은 그것에, 변이는 아무 데도 포커스를 두지 않는다. 개수가 바뀐 경우는 스펙에 없다(스펙 질문 9) |
| web/app.ts:249:7 (이번 회차) | `found.length === count && index >= 0`→`true` | 다시 그린 뒤 같은 종류 버튼 개수가 열 때와 다르면(2개 이상) 변이는 같은 순서의 요소에 포커스를 둔다. 스펙 질문 9 |
| web/app.ts:249:7 (이번 회차) | `found.length === count`→`true` | 같음(`index`는 이 줄에 닿을 때 늘 0 이상이라 위와 같은 동작) |
| web/app.ts:249:7 (이번 회차) | `&&`→`\|\|` | 같음 |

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
| web/app.ts:234:36 (이번 회차) | `placeOf`의 `{ index: -1, count: 0 }`→`{}` | 이 반환은 연 요소가 없거나 id가 있을 때만 쓰인다. 연 요소가 없으면 `closeModalInternal`이 `!opener`에서 끝나고, id가 있으면 `findAgain`이 id 줄에서 돌아가 `index`, `count`를 읽지 않는다 |
| web/app.ts:234:45 (이번 회차) | `-1`→`+1` | 같은 이유로 그 값이 읽히지 않는다 |
| web/app.ts:249:33 (이번 회차) | `index >= 0`→`true` | `index`가 음수가 되는 것은 id 없는 연 요소에 `data-action`이 없을 때뿐이다(`sameKind`가 `[data-action]` 요소만 모으므로 목록이 비어 `index` -1, `count` 0). 그때 닫을 때의 목록도 비어 `found[-1] ?? null`이 `null`이라 원본의 `null`과 같다 |

## E2E 테스트

이번 회차에 `e2e/fnd-001-verify-4.test.ts`를 더했다.

- `EX24 AC35`: 사유 입력 모달 열기 → Reason code Other 선택 → Memo에 공백 세 칸 입력 → Apply now → 받은 사유 문자열 "Other", 모달 닫힘
- `EX28 AC76`: 텍스트 필터 칸에 "ab c" 입력 → 결과 목록에서 "abc"가 빠지고 "xab cy"만 남음

이전 회차의 `e2e/fnd-001-verify.test.ts` 18개, `e2e/fnd-001-verify-2.test.ts` 6개도 그대로 통과한다.

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/app.ts `navigate`, `setRole`, `onLocation`, `onClick`(같은 메뉴) | (1회차에서 이어짐) 화면 전환 순서가 네 곳에 조금씩 다르게 되풀이된다 |
| 2 | 하 | web/lib/route.ts:121, web/lib/state.ts:34, web/views/shell.ts:103 | (1회차에서 이어짐) 실행되지 않는 방어 분기 |

## 테스트 이의 답변

없음 (dev-notes.md "테스트 이의" 없음)

## 추가하거나 고친 테스트 파일

- `test/fnd-001-verify-4.test.ts` (새 파일): `EX24 AC35`, `EX28 AC76` 단위 테스트
- `e2e/fnd-001-verify-4.test.ts` (새 파일): `EX24 AC35`, `EX28 AC76` E2E 테스트

이전 회차 검증 테스트와 개발 담당의 테스트 파일은 고치지 않았다.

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
9. (구현 결정 23) 모달이 열린 사이 화면을 다시 그렸는데 연 버튼이 사라졌거나, id 없는 같은 종류 버튼(같은 태그·`data-action`·`data-value`)의 개수가 열 때와 달라졌으면 포커스를 어디에 둘지 스펙이 정하지 않았다. 지금은 같은 종류가 하나만 남으면 그것에, 여럿이면 개수가 열 때와 같을 때만 같은 순서의 요소에 두고, 그 밖에는 아무 데도 두지 않아 `document.body`로 간다. 이번 회차 변이 "나" 4건(web/app.ts:248:7, 249:7 둘, 249:7 `||`)이 이 경우다. 검증 테스트는 모달이 닫히고 콘솔 오류가 없는 것만 본다.
10. (구현 결정 10 뒷부분, 변이 "나" web/app.ts:201:24) 모달이 열린 채 다른 모달을 열면(AC32) 닫을 때 포커스를 어느 요소로 돌리는가? 구현은 처음 모달을 연 버튼을 기억한다. 스펙 R16, AC72는 "버튼으로 모달을 열었다"만 정해 겹쳐 연 경우의 대상이 정해지지 않았다.
