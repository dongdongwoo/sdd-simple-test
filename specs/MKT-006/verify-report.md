판정: PASS
회차: 1
차수: 1

# MKT-006 검증 리포트 (보강 차수 1)

이전 차수(차수 0, 1회차) 판정: PASS, 결함 0건, 품질 지적 하 2건. 이번 리포트는 보강된 스펙(AC48~AC50, AC18 IME, R10 · AC28 · AC47 확정, R12 lp 거절) 전체를 기준으로 새로 썼다.

`git diff --stat ef01c0c HEAD`(이전 차수 리포트 커밋 이후): 제품 코드(web/) 변경 없음. 개발 담당이 `test/mkt-006-change.test.ts`, `e2e/mkt-006-change.test.ts`만 더했다.

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 통과 (1368개, 검증 추가 `test/mkt-006-verify-change.test.ts` 2개 포함) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 통과 (702개, 검증 추가 `e2e/mkt-006-verify-change.test.ts` 2개 포함) |
| `npx stryker run --mutate "web/lib/registerGate.ts:118-118,web/views/registerGate.ts:55-66"` (1차, 새 테스트 추가 전) | 21개 중 18개 잡음. 살아남음 3개: views 58:64, 60:5, 64:5 |
| 같은 명령 (2차, 검증 테스트 추가 뒤) | 21개 중 20개 잡음. 살아남음 1개: views 58:64 |

변이 테스트 대상: 제품 코드가 바뀌지 않고 테스트만 늘었으므로 전체를 다시 돌리지 않고, 이전 차수의 살아남은 변이가 있는 줄 중 단위 테스트가 닿는 줄(lib 118, views 55~66)만 돌렸다. `web/app.ts`의 살아남은 변이는 단위 테스트(`test/`)가 app.ts를 부르지 않아 다시 돌려도 결과가 같으므로 stryker로 다시 돌리지 않고, 분류가 바뀔 수 있는 변이(스펙 보강으로 정해진 동작)만 작업 폴더 안 임시 사본(app.ts를 바꿔 빌드하고 E2E 실행 뒤 원본으로 되돌림)으로 확인했다.

## 변이 테스트

변이 점수: 47.37% (전체 247, 잡음 117, 살아남음 130)
살아남은 변이 분류: 가 0건, 나 1건, 다 32건, E2E로 확인 97건, 범위 밖 0건

- 점수는 이전 차수 전체 결과(247개, 잡음 110)에서 이번에 새로 잡힌 7개를 더해 고쳤다. 새로 잡힌 것: lib 118 3개(개발 담당 `test/mkt-006-change.test.ts` "AC49"), views 57:5 · 61:5(개발 담당 "AC50"), views 60:5 · 64:5(검증 추가 "AC50 R2", 아래 "가" 처리).
- 기준 90에 못 미치는 것은 `web/app.ts` 변이가 단위 테스트 대상이 아니어서 살아남기 때문이다(lib 100%, views 이번 대상 줄 93.75%). 기준 미달 처리는 릴리스 관문이 다룬다.
- 1차 실행에서 "가"였던 것 2건과 처리
  - web/views/registerGate.ts:60:5 `'</div>'`(rg-fields 닫기) → `""`: 주소 줄이 그리드 안으로 들어간다. R2 · AC50은 Gate type · Name만 그리드에 두고 주소 줄을 따로 둔다. 개발 담당 E2E "AC50"은 잡았지만 단위 테스트는 못 잡았다. 검증 단위 테스트 "AC50 R2" 2개와 E2E "AC50 R2 EX1"이 잡는다.
  - web/views/registerGate.ts:64:5 `'</div>'`(rg-addr 닫기) → `""`: 명단 기준 안내, Vault 안내, 버튼 줄이 주소 줄(flex) 안으로 들어간다. R2 · AC50 "그 아래에 … 차례로"에 어긋난다. 개발 담당 단위 · E2E 모두 못 잡았다(`compareDocumentPosition`의 FOLLOWING은 자손에도 켜진다). 검증 단위 테스트 "AC50 R2"(div 깊이)와 E2E "AC50 R2 EX1"(1280px · 400px 위치)이 잡는다. 임시 사본으로 두 변이를 넣어 두 테스트가 모두 실패하는 것을 확인했다.
- E2E로 확인 97건 = 이전 91건 + 이번에 옮긴 6건
  - web/app.ts:1198 (id 57) `focusId` 조건 → `false`, 1200 (id 61) `if (!focusId) return` → `if (true)`, 1202 (id 64, 66, 67) 포커스 대상 조건의 `true` · `||` · `again.disabled` 변이: 이전 차수 "나"였다. AC48이 포커스를 `rg-addr`로 정했다. 임시 사본에 하나씩 넣어 `e2e/mkt-006-change.test.ts` "AC48" 2개(클릭, Enter)가 모두 실패하는 것을 확인했다.
  - web/app.ts:1226 (id 87) `if (!canRegisterGate(...)) return` → `false`: 이전 차수 "다"였다. AC49가 lp의 열기 거절을 정했다. 임시 사본으로 `e2e/mkt-006-change.test.ts` "AC49: 역할이 lp면 [+ Register gate]를 눌러도 모달이 열리지 않는다"가 실패하는 것을 확인했다.
  - 나머지 91건은 이전 리포트 그대로다(87건은 `e2e/mkt-006.test.ts` · `e2e/mkt-006-verify.test.ts`, 4건은 `e2e/mkt-005-verify.test.ts` "B13 R1 R5 R11 …"과 `e2e/brw-001.test.ts` "AC12 AC18 EX11 EX30 …", "AC41: IME 조합 중에는 …").

### "나" 목록 (1건)

| 파일 위치 | 변이 | 분류 이유 |
|---|---|---|
| web/app.ts:1202 (id 65) | 포커스 대상 조건 → `false`(늘 `rg-addr`) | 이전 차수에는 "다"였다(lp가 이 화면에 오지 못함). AC49가 lp의 제출 호출을 다루게 되었고, 열린 모달에서 역할만 lp로 바뀐 채 입력이 맞는 상태로 [Submit]을 누르면 `denied` 뒤 버튼 줄을 다시 그릴 때 원래는 활성 [Submit]에 포커스가 돌아오고 변이에서는 `rg-addr`로 간다. 거절 뒤 포커스 위치는 스펙이 정하지 않았다(스펙 질문 2) |

### "다" 목록 (32건)

| 파일 위치 | 변이 | 어떤 입력에서도 결과가 같은 이유 |
|---|---|---|
| web/views/registerGate.ts:58:64 | `'noop'` → `""` (`rg-kind`의 `data-on`) | `onChange`가 `rg-kind`를 app.ts 521줄에서 먼저 처리하고 돌아가므로 `data-on` 값은 읽히지 않는다. `onInput`은 select를 다루지 않는다 |
| web/app.ts:554 (id 9, 10, 11, 13) | 모달 · 입력 요소 · id 조건 일부를 `true`나 `||`로 | 달라지는 것은 다른 모달 입력 칸이나 input이 아닌 요소의 input 이벤트가 이 분기에 들어오는 경우다. 들어와도 `renderRgFoot`이 RG 모달이 아니면(`rgOpen()` null) 아무것도 하지 않고 돌아간다. 원래 경로도 `data-filters` 밖이라 아무것도 하지 않는다. `rg-addr` · `rg-name` id는 RG 모달에만 있다 |
| web/app.ts:580 (id 33, 34, 35, 36) | compositionend 분기의 요소 · id 조건 일부를 `true`나 `||`로 | 달라지는 것은 다른 모달 입력 칸의 compositionend가 이 분기에 들어오는 경우다. `renderRgFoot`은 아무것도 하지 않고, 원래 경로도 `data-filters` 밖이라 아무것도 하지 않는다 |
| web/app.ts:1183 (id 42, 45) | `rgOpen`의 낡은 상태 비우기 조건 | `rg`를 쓰는 곳(`renderRgFoot`, 유형 변경, 읽기, 제출)은 모두 RG 모달 DOM(`rg-foot`, `rg-name`, `rg-addr`, `rg-kind`)이 있어야 동작한다. 모달을 다시 열면 `rg`를 새로 만든다 |
| web/app.ts:1189 (id 49) | `rgValue`의 대체값 `''` → `"Stryker was here!"` | 호출하는 두 곳(`renderRgFoot`, 제출)은 RG 모달이 열려 입력 칸이 있을 때만 이 줄에 온다 |
| web/app.ts:1196 (id 52, 53) | `if (!s \|\| !foot) return` → `false`나 `&&` | `renderRgFoot`은 RG 모달의 이름 · 주소 · 유형 · 읽기 · 제출 처리에서만 불리고, 그때는 `s`와 `rg-foot`이 늘 있다. 다른 모달에서 554 · 580 변이로 들어오는 경로는 원래 코드에서는 생기지 않는다 |
| web/app.ts:1202 (id 63) | `?.focus()` → `.focus()` | 대상은 다시 그린 버튼이나 `rg-addr`이고 둘 다 늘 있다 |
| web/app.ts:1207 (id 71) | `if (!s) return` → `false` | 주소 칸 input은 RG 모달이 열려 `rg`가 있을 때만 생긴다 |
| web/app.ts:1216 (id 74, 75, 76, 77) | 유형 변경의 방어 조건 | `rg`는 모달이 열려 있으면 늘 있고, 선택 상자 값은 세 유형뿐이며, `rg-name`은 늘 input이다 |
| web/app.ts:1218 (id 81) | `if (next !== name.value)` → `true` | 같은 값을 다시 넣는 것은 화면에 차이가 없다. 이때 포커스는 선택 상자에 있다 |
| web/app.ts:1230 (id 92) | `submitBlock(null, name, '')`의 `''` → 다른 문자열 | 읽기 결과가 `null`이면 주소와 관계없이 "Read from chain first"다 |
| web/app.ts:1231 (id 93, 94) | `?.` 제거 | `openModal` 직후라 모달과 [✕]가 늘 있다 |
| web/app.ts:1236 (id 99) | `t?.closest` → `t.closest` | 클릭 이벤트의 target은 늘 Element다 |
| web/app.ts:1243 (id 107, 108) | 읽기 동작의 방어 조건 | [Read from chain]은 RG 모달 안에만 있고, 그때 `rg`와 `rg-addr`이 늘 있다 |
| web/app.ts:1253 (id 113, 114, 115, 116) | 제출 동작의 방어 조건 | [Submit]은 RG 모달 안에만 있고, 그때 `rg`와 `rg-kind`(세 유형 중 하나)가 늘 있다 |
| web/app.ts:1261 (id 125) | `if (target instanceof HTMLButtonElement)` → `true` | `data-action="rg-submit"`이 붙은 요소는 button 하나뿐이다 |

## E2E 테스트

이번에 `e2e/mkt-006-verify-change.test.ts`에 추가한 흐름:
- AC50 R2 EX1 (폭 1280px, 400px): 모달을 열고 유형을 Enter → Vault → Liquidator로 바꾸며, 주소 줄이 Gate type · Name 칸 아래에, 명단 기준 안내가 주소 줄 아래에, Vault 안내(Vault일 때만)가 그 아래에, 버튼 줄이 맨 아래에 놓이는지 화면 위치로 확인한다. 주소 줄이 그리드 안에, 안내와 버튼 줄이 주소 줄 안에 들어가지 않는지도 본다. 콘솔 오류 없음

보강된 스펙 항목의 나머지 흐름은 개발 담당 `e2e/mkt-006-change.test.ts`가 실제 브라우저로 확인한다(읽어서 검증 내용을 확인했다): AC18 주소 칸 IME 조합 중 input, AC48 클릭 · Enter(요청 · 토스트 없음, 모달 열림, 비활성, 사유, 포커스 `rg-addr`), AC49 열기 · 제출 거절, AC50 포함 관계. 이전 차수 검증 E2E(`e2e/mkt-006-verify.test.ts`, B10~B14, AC6, AC8, AC10, AC24, AC34, AC40, AC46, AC47)는 새 스펙과 어긋나거나 느슨한 것이 없어 그대로 둔다.

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 파일 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/app.ts:1183, 1196, 1207, 1216, 1243, 1253 | `rg`와 DOM 요소 존재를 겹쳐 확인하는 방어 분기들이 실행되지 않는다(변이 "다" 목록). 모달을 닫을 때 `rg`를 비우지 않고 다음 호출의 `rgOpen`에 맡긴다 |

이전 차수 품질 지적 1(권한 거절 분기가 실행되지 않음)은 AC49가 그 동작을 정했고 E2E "AC49" 2개가 그 분기를 실행하므로 없앴다.

## 테스트 이의 답변

없음 (dev-notes.md "테스트 이의: 없음")

## 추가하거나 고친 테스트 파일

- test/mkt-006-verify-change.test.ts (새 파일): AC50 R2 배치를 div 깊이로 검사(rg-fields, rg-addr 줄, rg-basis, rg-vault, rg-foot이 맨 위 단계 형제이고 이 순서, rg-kind · rg-name은 그리드 안, 주소 입력 · [Read from chain]은 rg-addr 줄 안). 유형 3개 × 버튼 활성 · 비활성
- e2e/mkt-006-verify-change.test.ts (새 파일): 위 E2E 목록
- 이전 차수 검증 테스트(`test/mkt-006-verify.test.ts`, `e2e/mkt-006-verify.test.ts`)와 개발 담당의 테스트 파일은 고치지 않았다

## 스펙 질문

1. 이름 · 주소 칸에 길이 상한이 없다(dev-notes "구현에서 정한 사항", 5.1 "어떤 문자열이든 예외 없이 받는다"와 맞음). 확인만 필요하다. (이전 차수 질문 4를 옮김)
2. lp 제출 거절(`denied`, AC49) 뒤의 포커스 위치. 재현: 모달을 ops로 열고 주소 "0xE62B"로 [Read from chain] → 모달을 연 채 역할 값만 lp로 바꿈 → [Submit] 클릭. 구현은 버튼 줄을 다시 그리고 포커스를 활성 [Submit]에 돌린다. 스펙이 정하지 않아 변이 web/app.ts:1202 (id 65, 늘 `rg-addr`로)가 "나"다. 같은 상태에서 입력이 맞지 않으면(읽기 전) [Submit]이 비활성이라 제출 호출이 일어나지 않고, 그 전부터 보이던 입력 사유 글자("Read from chain first")는 남는다. AC49 "사유 글자는 보이지 않는다"가 권한 사유만 뜻하는지도 함께 확인이 필요하다. 사용자 조작으로는 이 상태에 닿지 않는다(역할을 바꾸면 AC32대로 모달이 닫힌다).

이전 차수 질문 중 전제가 없어진 것
- 질문 1(재판정 실패 뒤 포커스): Q22 답변으로 AC48이 정했다.
- 질문 2(lp 열기 · 제출): Q23 답변으로 R12 · AC49가 정했다.
- 질문 3(주소 칸 IME 조합 중 즉시 지움): Q24 답변으로 R6 · AC18이 정했다.
- 질문 5(모달 안 배치): Q25 답변으로 R2 · AC50이 정했다.
- 질문 6(R11과 AC47의 빈 주소 사유): 6장 "비활성 [Submit for approval]" 행과 Q21 답변이 "읽기 전(주소 빈 칸 포함)"으로 적어 AC47과 맞다.
