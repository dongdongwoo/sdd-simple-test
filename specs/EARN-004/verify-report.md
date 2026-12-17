판정: PASS
회차: 1
차수: 1

# EARN-004 검증 리포트 (보강 1차)

## 회차 이력

1회차라 생략한다. 참고로 보강 전(차수 0)에는 1회차 FAIL(결함 1), 2회차 PASS(결함 0, 품질 지적 하 4)였다.

## 보강 전후 확인

- `git diff --stat e1c7c22 HEAD`(이전 차수 리포트 커밋 이후): 바뀐 파일은 `e2e/earn-004-change.test.ts`, `test/earn-004-change.test.ts`, `specs/EARN-004/` 문서뿐이다. `web/` 제품 코드는 바뀌지 않았다(개발 담당 보고를 직접 확인).
- 스펙 보강: Q36~Q47 답변이 모두 "현재 구현대로"이고 AC5, AC24, AC27, AC29, AC31, AC51, AC56 수정, AC58~AC65, EX43~EX47 추가.
- 이전 차수 스펙 질문 1~7은 모두 Q36~Q43, Q41로 답이 적혀 AC가 되었다. 이전 "나" 16건은 Q38(vault.ts:156~159), Q39(requests.ts:62), Q40(app.ts:656), Q46(views/vault.ts 틀)로 스펙이 정한 동작이 되었으므로 다시 분류했다(아래 변이 테스트).
- 새 AC·EX별 테스트 확인(검증 내용을 읽음): AC5·AC24·AC29(id, required)·AC58·AC59·AC60·AC65·EX43~EX47은 `test/earn-004-change.test.ts`, AC51·AC61·AC62·AC63·AC56(패널 닫힘)·AC64·AC58(브라우저)·AC31 EX44·AC59 EX45는 `e2e/earn-004-change.test.ts`가 실제 값과 포커스, 요청 수, 스크롤 폭을 단언한다. AC65의 "틀이 제자리에서 닫힘"만 약해서 테스트를 더했다(아래).
- 이전 차수에 더한 검증 테스트(`test/earn-004-verify.test.ts`, `e2e/earn-004-verify.test.ts`)는 새 스펙과 어긋나거나 느슨한 곳이 없어 그대로 쓴다.

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 통과 (419개, 실패 0). 검증 테스트 추가 뒤 421개 통과 |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 (검증 테스트 추가 뒤에도 통과) |
| `npm run e2e` | 통과 (306개, 실패 0) |
| `npx stryker run --mutate "web/lib/vault.ts:156-159"` | 16개 모두 잡음 |
| `npx stryker run --mutate "web/lib/requests.ts:62-62,web/views/vault.ts:89-89,…:104-104,…:110-110,…:145-145,…:148-148,…:152-152,…:180-180,…:183-183"` | 10개 중 8개 잡음. 152:5, 183:5 살아남음("가") |
| (검증 테스트 추가 뒤) `npx stryker run --mutate "web/views/vault.ts:152-152,web/views/vault.ts:183-183"` | 2개 모두 잡음 |
| `web/app.ts:656` 변이 3건을 작업 폴더의 `web/app.ts`에 하나씩 넣고 `npm run build` 뒤 `node --import tsx --test --test-name-pattern=AC61 e2e/earn-004-change.test.ts` | 세 변이 모두 2개 테스트 실패(잡음). 원본으로 되돌리고 다시 빌드했다(`git status` 깨끗함) |

## 변이 테스트

보강 1차 1회차이고 이전 차수 리포트 커밋(`e1c7c22`) 뒤 제품 코드가 바뀌지 않아 전체를 다시 돌리지 않았다. 이전 차수에서 살아남은 "나" 변이가 있는 줄(`web/lib/requests.ts:62`, `web/lib/vault.ts:156-159`, `web/views/vault.ts:89,104,110,145,148,152,180,183`)만 대상으로 돌렸다. "다" 17건과 "E2E로 확인" 57건의 줄은 스펙 보강으로 판단이 바뀌지 않아 다시 돌리지 않았다. 점수는 이전 전체 결과(전체 416, 잡음 326, 살아남음 90)에서 단위 테스트로 새로 잡힌 13건(requests.ts 1, vault.ts 4, views/vault.ts 8)을 고친 값이다. `web/app.ts:656` 3건은 Stryker(단위 테스트)로는 여전히 살아남으므로 점수에는 살아남음으로 남기고 "E2E로 확인"으로 옮겼다.

변이 점수: 81.49% (전체 416, 잡음 339, 살아남음 77)
살아남은 변이 분류: 가 0건, 나 0건, 다 17건, E2E로 확인 60건, 범위 밖 0건

- CLAUDE.md 기준(90)에 못 미치지만 "가"가 0건이라 판정에 넣지 않는다. lib·views만 보면 343건 중 339건(98.8%)을 잡고, 나머지 4건은 아래 "다"의 lib 4건이다. `web/app.ts` 73건은 단위 테스트가 닿지 않는다.
- 이번 차수 처음 실행의 "가" 2건(`web/views/vault.ts:152:5` `'</div></section>'` → `""`, `183:5` `'</div>'` → `""`)은 AC65(Q46)가 정한 틀 구조(필터는 필터 카드 안, 모달 입력 칸은 `filters vault-edit` 묶음 안)를 깨는데 개발 테스트의 정규식(`.*?<\/div><\/section>`)이 뒤쪽 표 카드의 닫는 태그에 맞아 놓쳤다. `test/earn-004-change-verify.test.ts`로 잡았다.

### E2E로 확인 (60건, 모두 `web/app.ts`)
- 이전 차수 57건: 이전 리포트 목록 그대로(614~616, 621, 629~641, 644~654, 656:7 `true`·`v`, 663~677, 684~687).
- 새로 옮긴 3건: `656:7` `!v || pendingFor(...)` → `false`, `656:7` `||` → `&&`, `656:50` 분기 본문 → `{}`. `e2e/earn-004-change.test.ts`의 "AC61 (Q40): 화면을 그린 뒤 볼트가 없어졌으면 …", "AC61 (Q40): 화면을 그린 뒤 잠겼으면 …"가 잡는다(위 명령으로 확인).

### 나 (0건)

없음. 이전 차수 "나" 16건은 스펙 보강으로 모두 정해진 동작이 되었고, 단위 테스트(13건) 또는 E2E(3건)가 잡는다.

### 다 (17건)

이전 차수 목록과 같다. 스펙 보강으로 판단이 바뀐 것은 없다.

| 위치 | 변이 | 어떤 입력에서도 결과가 같은 이유 |
|---|---|---|
| web/lib/vault.ts:97:34 | `raw === null` → `false` | `ui['vaultDep']`는 app.ts가 객체로만 넣고 FND-001은 `ui = {}`로 비운다. null이 들어오는 길이 없다. 실행되지 않는 방어 분기(품질 지적 2) |
| web/lib/vault.ts:100:7 | `typeof r.hold === 'string'` → `true` | 뒤의 `HOLD_OPTIONS.includes(r.hold)`가 문자열이 아닌 값에 늘 거짓이라 결과가 같다 |
| web/lib/vault.ts:111:70 | `all[id] ?? []` → `["Stryker was here"]` | `hasOwnProperty`가 참이면 값은 입력 계약(5.1)상 배열이라 `??` 오른쪽이 쓰이지 않는다(품질 지적 2) |
| web/lib/vault.ts:126:7 | `/^-?0\.00$/` → `/^-?0\.00/` | `roundFixed(…, 2)`는 소수 정확히 2자리만 돌려주므로 "0.00" 뒤에 글자가 붙지 않는다 |
| web/app.ts:613:18 | `'vaultDep'` → `''` | ui 열쇠 이름만 바뀐다. 읽고 쓰는 곳이 같은 상수를 쓴다 |
| web/app.ts:616:17 | `c.id ?? ''` → `"Stryker was here!"` | id 없는 vault 주소는 FND-001이 `route.notFound`로 먼저 그려 `render`가 불리지 않는다 |
| web/app.ts:631:7 | Edit 활성 조건 → `false` | `focusAfterVaultEdit`는 제출이나 AC42 거절 뒤에만 불려 Edit이 활성인 경우가 없다(품질 지적 3) |
| web/app.ts:631:60 | 분기 본문 → `{}` | 위와 같음 |
| web/app.ts:641:3 | `?.focus()` → `.focus()` | not found 안내에는 늘 "← Vaults" 버튼이 있다 |
| web/app.ts:653:26 | `route.id ?? ''` → `"Stryker was here!"` | Edit 버튼은 볼트 화면에만 있어 `route.id`가 늘 있다 |
| web/app.ts:665:7 | `!modal \|\| id === null` → `false` | 제출 버튼은 모달 안에만 있고 모달이 열려 있는 동안 `vaultEditId`가 정해져 있다 |
| web/app.ts:665:7 | `\|\|` → `&&` | 위와 같음 |
| web/app.ts:665:17 | `id === null` → `false` | 위와 같음 |
| web/app.ts:668:7 | `instanceof` 검사 → `false` | `en`, `em`은 모달 안에서 늘 input 요소다 |
| web/app.ts:668:7 | `\|\|` → `&&` | 위와 같음 |
| web/app.ts:672:5 | `?.focus()` → `.focus()` | `r.field`는 `en` 또는 `em`이고 둘 다 열린 모달 안에 있다 |
| web/app.ts:676:22 | `closeModalInternal(false)` → `true` | 제출 뒤 바로 `render()`와 `focusAfterVaultEdit()`가 최종 포커스를 다시 정한다(AC51). 최종 상태가 같다 |

## E2E 테스트

이번 차수에 추가한 E2E는 없다. 새 AC 중 브라우저 흐름(AC51·AC61·AC62 낡은 Edit과 모달 닫기, AC63 Export CSV 반복, AC56 패널 닫힘, AC64 400px 줄바꿈과 다른 화면, AC58 큰 값 제출, AC31 EX44 전각 숫자, AC59 EX45 미리 채움)은 개발 담당의 `e2e/earn-004-change.test.ts`가 실제 브라우저에서 단언하는 것을 읽고 실행해 확인했다(306개 통과). 이전 차수의 `e2e/earn-004-verify.test.ts`(B10, B11, B13, B14, AC46, AC4, AC29)도 통과했다.

## 결함 목록

없음.

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/views/vault.ts `headHtml` | FND-001 `pageHead`와 같은 구조를 따로 그린다(중복). 고치려면 스펙이 변경을 요구하지 않은 공통 부품을 고쳐야 한다 |
| 2 | 하 | web/lib/vault.ts:97 `raw === null`, :111 `all[id] ?? []` | 실행되지 않는 방어 분기 |
| 3 | 하 | web/app.ts:631-634, :665, :668 | 지금 흐름에서는 실행되지 않는 분기 |

이전 차수 품질 지적 4(`.page-head .sub{overflow-wrap:anywhere}`가 모든 화면에 적용)는 Q45 답변과 AC64로 스펙이 허용해 지운다.

## 테스트 이의 답변

없음. dev-notes.md의 "테스트 이의"는 "없음"이다.

## 추가하거나 고친 테스트 파일

- `test/earn-004-change-verify.test.ts` (새 파일, 2개)
  - AC65 AC20: Depositors 필터 카드(`card` 안 `filters`)가 두 필터 뒤에서 닫히고, 표 카드(`card vault-dep`)는 필터 카드 밖에서 필터 카드와 같은 부모를 둔다(태그 짝 검사).
  - AC65 AC29: Edit vault 모달의 `filters vault-edit` 묶음이 `en`, `em`을 감싸고, 버튼 줄(`mf`, Cancel, Submit)은 그 밖에 있다.

## 스펙 질문

이전 차수 질문 1~7은 Q36~Q43으로 답이 적혀 옮기지 않는다. dev-notes.md의 "구현에서 정한 사항" 가운데 스펙에 없는 것을 옮긴다. 판정에는 넣지 않는다.

1. 요청 생성 함수의 인자 형태: `createRequest(state, { type, target, summary, payload }, nowMs = Date.now())`, `at`은 FND-001 `auditTime(today, nowMs)`. 스펙(R15, AC54)은 결과만 정하고 함수 인자는 정하지 않았다.
2. 볼트가 없어진 뒤 다시 그릴 때 `vaultHtml`이 FND-001 `notFoundHtml('vault', id)`를 그리는 방식(결과는 AC42·AC46과 같다).
