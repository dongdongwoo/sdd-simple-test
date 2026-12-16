판정: FAIL
회차: 1
차수: 0

# FND-001 검증 리포트

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 통과 (111개, 검증 테스트 26개 포함) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 실패 (79개 중 78개 통과). 실패 1개는 결함 1을 재현하는 검증 테스트 `결함 AC72 R16` |
| `npx stryker run --mutate <아래 대상>` | 2회 실행 (검증 테스트 추가 전과 뒤) |

변이 테스트 대상(`.claude/skills/sdd-build/changed-ranges.sh main` 출력 그대로):
`web/app.ts:2-19,web/app.ts:21-33,web/app.ts:36-43,web/app.ts:45-45,web/app.ts:47-48,web/app.ts:50-51,web/app.ts:53-56,web/app.ts:58-61,web/app.ts:63-67,web/app.ts:75-280,web/app.ts:282-500,web/app.ts:503-503,web/lib/route.ts,web/lib/state.ts,web/views/components.ts,web/views/shell.ts`

## 변이 테스트

변이 점수: 52.40% (전체 1040, 잡음 545, 살아남음 495)
살아남은 변이 분류: 가 0건, 나 9건, 다 14건, E2E로 확인 0건, 범위 밖 0건, 분류 못 함 472건(web/app.ts)

- 파일별 점수(마지막 실행): route.ts 97.59, state.ts 96.88, components.ts 93.85, shell.ts 92.86, app.ts 0.00. 기준 90.
- 첫 실행(검증 테스트 추가 전)에는 lib/views 쪽 생존이 29건이었다. 검증 테스트(`test/fnd-001-verify.test.ts`)가 "가" 6건을 잡았다: route.ts 94 borrow 탭 목록 `[]`과 `'Maturity'`→`""`(EX20), route.ts 100 `lp_home`의 frame `'lp'`→`""`, route.ts 214 `resolveRoute` 기본 `tabsOf`→`() => undefined`, components.ts 117 `c.options ?? []`→`["Stryker was here"]`(AC79 선택지 0개).
- **web/app.ts 472건은 분류하지 못했다.** app.ts는 DOM 코드라 단위 테스트가 하나도 닿지 않아 472건이 모두 살아남는다. E2E를 테스트 명령으로 쓰는 임시 Stryker 설정(변이마다 따로 빌드한 번들을 따로 띄움)을 만들어 시험했다. 시험 실행에서 app.ts 55행·86행 변이 2건은 E2E(`B13 AC1 AC12 R10 R12`, `B10 B11 B12 AC16`)가 잡았다. 전체 515건을 돌리는 데 1시간 넘게 걸려 지휘자 지시에 따라 중단했다. 그래서 app.ts 생존 변이를 "E2E로 확인"으로 세지 않았다. 다음 회차나 릴리스 관문에서 E2E 기반 변이 실행이 필요하다. 쓴 방식은 이렇다. 명령 실행기가 `$__STRYKER_ACTIVE_MUTANT__`마다 `web`, `e2e`를 임시 폴더에 복사하고, esbuild `--banner:js=globalThis.__stryker__={activeMutant:'<id>'};`로 묶은 뒤 그 폴더의 e2e를 실행한다. 명령 실행기는 sandbox 하나를 함께 쓰므로 `web/dist`를 공유하면 결과가 섞인다.

### "나" 목록 (스펙이 정하지 않은 동작)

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

## E2E 테스트

추가한 흐름(`e2e/fnd-001-verify.test.ts`, 18개):
- B10 B11 B12 AC16: 5.4 표의 모든 화면(없는 ID 포함, Admin과 LP)을 1280px과 400px에서 열고 Audit log 패널을 연 상태로 확인했다. 문서 가로 넘침 없음, 콘솔 오류 없음, 1280px에서 잘린 요소 없음
- B12 AC53 5.1: 형식이 틀린 상세 주소(`%E0%A4`, ID 안의 `/`, 빈 ID)에서 콘솔 오류가 없고 HTML 요소가 생기지 않음
- B14: 라이트와 다크 테마에서 화면 틀, 공통 부품 전체(배지 5색조, 탭, 필터, 입력 칸, 표, 비활성 이유), Audit log 패널, not found, LP Console, 사유 입력 모달, 토스트의 글자 명도 대비가 4.5:1 이상(비활성 컨트롤은 제외. 스펙 질문 6)
- B13: 키보드만으로 메뉴 이동, 탭 변경, Audit log 열기·닫기(Enter, Space, Esc), not found 버튼, 사유 입력 모달의 사유 코드·메모·Apply now
- 결함 AC72 R16: 사유 코드를 바꾼 뒤 닫을 때 포커스 복귀(실패, 결함 1)
- AC19 R7: 뒤로 가기로 앞 화면이 그 탭으로 열림. not found 버튼으로 이동한 뒤 뒤로 가기로 not found 주소가 다시 열림
- AC8 AC62: lp에서 Admin 역할로 바꿀 때 이력 길이가 그대로
- AC101 AC91 AC92: 주소를 고칠 때 사용자가 만든 항목 말고는 이력이 늘지 않음(개발 테스트는 이력 길이를 변경 뒤에 재서 약했다)
- AC9 R3: Admin 역할끼리 바꿔도 상세 화면과 not found 화면, 주소, 이력이 그대로
- AC65 R20: 뒤로 가기와 주소 수정에도 패널이 열린 채
- AC37 AC40: 패널이 열린 채 기록을 더하면 맨 위에 보이고 이동 뒤에도 남음
- AC14 AC88 R27: 상태 변경으로 숫자가 다시 계산되고, 120건이면 "99+", 100건이면 "99"
- R22 AC42: not found 버튼, 주소 수정, 뒤로 가기로 화면을 옮기면 맨 위

## 결함 목록

| 번호 | 스펙 항목 | 심각도 | 재현 방법 | 기대값 | 실제값 |
|---|---|---|---|---|---|
| 1 | AC72, R16 | 상 | `npm run build && node --import tsx --test --test-name-pattern="결함 AC72" e2e/fnd-001-verify.test.ts`. 직접 재현: 본문 버튼(`button('Open reason', {action:'openReason', id:'open-reason'})`)으로 `reasonModal`을 연다. Reason code 선택 상자(`#rcode`)의 값을 바꾼다(ArrowDown 또는 다른 선택지 고르기). Cancel, ✕, Esc, Apply now 중 하나로 닫는다 | 포커스가 `#open-reason` 버튼에 있다 | 네 경우 모두 포커스가 `document.body`다(`activeElement.id`가 `''`) |

결함 1의 원인: `web/app.ts` `onChange`는 모달 안의 선택 상자 값이 바뀌어도 `render()`로 본문 `#view`를 다시 그린다(dev-notes 구현 결정 15). 그러면 모달을 연 버튼 요소가 새 요소로 바뀐다. `closeModalInternal`은 저장해 둔 `opener`가 `isConnected`가 아니면 포커스를 돌리지 않는다. 사유 코드를 바꾸지 않으면 포커스가 정상으로 돌아온다. 같은 원인으로, `onApply` 안에서 `refresh()`를 부르는 화면(조치 뒤 다시 그리기는 다른 스펙이 흔히 쓰는 형태다)도 Apply now 뒤 포커스를 잃는다.

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/app.ts `navigate`, `setRole`, `onLocation`, `onClick`(같은 메뉴) | "모달 닫기 → 경로 계산 → 주소 쓰기 → ui 비우기 → render → 맨 위 스크롤" 순서가 네 곳에 조금씩 다르게 되풀이된다. 결함 1처럼 다시 그리기와 포커스 규칙을 고칠 때 한 곳만 바뀌기 쉽다 |
| 2 | 하 | web/lib/route.ts:121, web/lib/state.ts:34, web/views/shell.ts:103 | 실행되지 않는 방어 분기(타입과 고정 데이터로 이미 막힌 경우). 변이 "다" 목록 참조 |

## 테스트 이의 답변

없음

## 추가하거나 고친 테스트 파일

- `test/fnd-001-verify.test.ts` (새 파일, 26개). 고정 씨앗(20261216) 임의 입력 300개씩 불변식을 본다: matchText(AC76), pendingCount(AC12, AC14), claimableCount(AC15), countLabel(AC88), auditTime(AC36), reasonText(AC35), 탭 값 쓰기·읽기 왕복(AC18, AC100~AC102), 없는 탭 값(AC91, AC101), 주소 해석의 화면 틀과 바꿔 쓴 주소 재해석(R4, R7, 5.1), not found 안내(AC93, AC94, AC103), 위치 표시(AC21, AC95, AC104), 부품 범위 밖 인자(AC79). 고정 입력: EX2~EX7, EX11, EX16, EX20, EX27~EX29, EX32~EX34, AC20 선택 메뉴, AC26, AC54, AC17/AC53(예시 데이터의 모든 ID)
- `e2e/fnd-001-verify.test.ts` (새 파일, 18개). 위 E2E 목록
- 개발 담당의 테스트 파일은 고치지 않았다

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
