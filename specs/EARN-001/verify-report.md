판정: PASS
회차: 1
차수: 1

# EARN-001 검증 리포트 (보강 차수 1)

이전 차수(0) 검증 1회차는 PASS, 결함 0건이었다. 이번 리포트는 Q30–Q42 답을 반영한 새 스펙 전체를 기준으로 새로 썼다.

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 345개 통과, 실패 0 (개발 333 + 검증 12. 이번에 더한 `test/earn-001-verify-2.test.ts` 3개 포함) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 263개 통과, 실패 0 (이번에 더한 `e2e/earn-001-verify-2.test.ts` 3개 포함) |
| `git diff --stat fd823b7 HEAD` | 이전 차수 리포트 커밋 뒤 제품 코드(`web/`) 변경 없음. 테스트(`test/earn-001-change.test.ts`, `e2e/earn-001-change.test.ts`)와 specs만 바뀌었다 |
| `npx stryker run --mutate web/lib/earn.ts:57-62,web/lib/earn.ts:91-91,web/views/earn.ts:91-91,web/views/earn.ts:111-112,web/views/earn.ts:120-120,web/app.ts:464-464,web/app.ts:495-495,web/app.ts:576-605` | 이전 차수의 살아남은 변이가 있는 줄만 대상. 변이 108개, 잡음 42, 살아남음 66. `web/views/earn.ts`의 이전 생존 변이 5개가 모두 잡혔다(개발 담당이 더한 `test/earn-001-change.test.ts` AC47, AC48). `web/lib/earn.ts` 9개, `web/app.ts` 57개는 그대로 살아남았다 |
| 변이 594:17을 작업 폴더 파일에 직접 넣고 빌드한 뒤 `node --import tsx --test --test-name-pattern=AC42 e2e/earn-001-change.test.ts` | 실패(변이를 잡는다). 파일은 되돌리고 다시 빌드했다 |

dev-notes 대조: dev-notes의 `npm test` 342개, `npm run e2e` 260개, lint·typecheck 통과를 직접 실행해 확인했다(검증 테스트를 더하기 전 342개, 260개 통과).

## 변이 테스트

변이 점수: 78.21% (전체 312, 잡음 244, 살아남음 68)
살아남은 변이 분류: 가 0건, 나 0건, 다 20건, E2E로 확인 48건, 범위 밖 0건

점수는 이전 차수 전체 실행(312개, 잡음 239)에서 이번에 새로 잡힌 5개(web/views/earn.ts:91:139, 111:25, 112:25, 120:72, 120:123)를 더해 고쳐 적었다. 이전 차수 대상 범위(`web/app.ts:575-607`) 끝에 걸친 변이 2개(예: 603:22)는 이번 줄 범위에 들지 않아 다시 돌지 않았다. `web/app.ts`는 단위 테스트로 실행되지 않으므로 그대로 살아남은 것으로 센다.

기준 90%에 못 미친다. `web/app.ts`의 DOM 코드 59개가 단위 테스트로 실행되지 않기 때문이고, 그중 48개는 E2E가 잡는다. "가"가 0건이라 판정에는 넣지 않는다.

이전 차수 "나" 5건의 처리
- web/views/earn.ts:91:139, 111:25, 112:25 (스위치 `aria-label`): AC47로 정해졌고 단위 테스트 `test/earn-001-change.test.ts` "AC47 (Q35)"가 잡는다
- web/views/earn.ts:120:72 (Curator 대체값 `'All'`): AC48로 정해졌고 "AC48 (Q36): 고른 Curator 값이…"가 잡는다
- web/app.ts:594:17 (`earnCsvBusy = true`를 `false`로): AC42로 정해졌다. 단위 테스트로는 실행되지 않고 `e2e/earn-001-change.test.ts` "AC42 (Q32)"가 잡는다(위 표에서 직접 확인). "E2E로 확인"으로 옮겼다

### 나

없음

### 다 (어떤 입력에서도 결과와 화면이 같은 변이, 20건)

| 위치 | 변이 | 이유 |
|---|---|---|
| web/lib/earn.ts:57:34 | `raw === null`을 `false`로 | `filterFromUi`가 받는 값은 `ui['earn']`뿐이고, 이 값은 없거나(undefined) `setEarnFilter`가 만든 객체다. null이 들어오는 경로가 없다 |
| web/lib/earn.ts:59:7 | `typeof r.q === 'string'`을 `true`로 | `ui['earn']`은 `setEarnFilter`가 `{...filterFromUi(..), ...patch}`로만 쓰고 patch 값은 동작 처리기가 넘긴 문자열이라 q, cur, st, ex가 늘 바른 형식이다. 검사가 늘 참이다 |
| web/lib/earn.ts:60:7 | `typeof r.cur === 'string'`을 `true`로 | 같음 |
| web/lib/earn.ts:61:7 | `Array.isArray(r.st)`를 `true`로 | 같음 |
| web/lib/earn.ts:61:35 | `r.st.filter(...)`를 `r.st`로 | `st`는 `toggleStatus`가 고정 목록에서 만든 문자열 배열이라 거를 것이 없다 |
| web/lib/earn.ts:61:67 | `typeof x === 'string'`을 `true`로 | 같음 |
| web/lib/earn.ts:62:7 | `typeof r.ex === 'string'`을 `true`로 | 59:7과 같음 |
| web/lib/earn.ts:91:10 | `v.tvl > 0`을 `true`로 | 입력 계약(5.1)상 `avail` ≥ 0이다. `tvl` = 0이면 `avail × 100 < 0`이 늘 거짓이라 앞 조건이 없어도 결과가 같다. Q31로 소수 12자리를 넘는 값이 들어와도 부호는 같다 |
| web/lib/earn.ts:91:10 | `v.tvl > 0`을 `v.tvl >= 0`으로 | 같음(음수 `tvl`은 계약 밖) |
| web/app.ts:464:7 | `A && B && C`를 `A && B \|\| C`로 | 필터 묶음 안의 선택 상자와 텍스트 칸의 `change`가 이 분기로 온다. 선택 상자는 원래 분기도 `runOn` + `refreshResults`로 같은 처리다. 텍스트 칸은 `input`으로 이미 넘긴 같은 값을 한 번 더 넘겨 상태와 화면이 같다 |
| web/app.ts:464:7 | `A && B`를 `A \|\| B`로 | 체크박스 대신 필터 묶음 안의 모든 input이 이 분기로 온다. 텍스트 칸의 `change`는 위와 같아 결과가 같다 |
| web/app.ts:464:40 | `t.type === 'checkbox'`를 `true`로 | 같음 |
| web/app.ts:495:7 | 조건 전체를 `false`로(2건) | 체크박스, 선택 상자, 필터 밖 input의 `input`도 `deliverText`로 간다. 체크박스는 `toggleStatus`가 `checked` 값으로 넣고 빼므로 뒤이은 `change`와 같은 결과이고, 선택 상자도 같은 값을 두 번 넘긴다. 필터 밖 input은 `data-on`이 없어 `runOn`이 아무것도 하지 않고 `refreshResults`가 같은 상태로 같은 HTML을 다시 그린다(이전 차수에 사본으로 E2E 52개 통과 확인) |
| web/app.ts:495:7 | `(!A \|\| B) && !C` | 필터 안의 체크박스·선택 상자, 필터 밖 텍스트 칸만 추가로 통과한다. 위와 같은 이유로 결과가 같다 |
| web/app.ts:495:7 | `!A && B \|\| !C` | 같음 |
| web/app.ts:495:43 | `t.type === 'checkbox'`를 `false`로 | 체크박스의 `input`이 `deliverText`로 간다. 위와 같은 이유로 결과가 같다 |
| web/app.ts:495:54 | `'checkbox'`를 `""`로 | 같음 |
| web/app.ts:593:7 | `if (earnCsvBusy) return`을 `if (false)`로 | `earnCsvBusy`가 참인 동안 버튼은 늘 `disabled`다(누를 때 DOM에서 막고, 다시 그릴 때 `csvBusy`로 막고(AC42), 풀 때 둘을 함께 푼다). Chrome은 `disabled` 버튼에 클릭을 보내지 않고 `onClick`도 막힌 버튼을 건너뛰어 이 분기에 닿지 않는다. 품질 지적 2 |
| web/app.ts:595:7 | `target instanceof HTMLButtonElement`를 `true`로 | `earn-csv` 동작은 `#earn-csv` 버튼에만 붙어 있어 `target`이 늘 그 버튼이다 |

이전 차수 "다"였던 web/views/earn.ts:120:123(Exposed 대체값)은 AC48이 Exposed도 정해 개발 단위 테스트 "AC48 (Q36): Exposed 값이 선택지 밖이면…"이 잡는다. 목록에서 뺐다.

### E2E로 확인 (48건)

| 위치 | 건수 | 잡는 E2E 테스트 |
|---|---|---|
| web/app.ts:464 (`false`, 블록 `{}`, `'checkbox'`→`""`, `!==`, `closest('')`) | 5 | e2e/earn-001.test.ts "AC35 AC9 EX8" |
| web/app.ts:464 (`true` 2건, #role 변경이 역할을 바꾸지 않음) | 2 | e2e/earn-001-verify.test.ts "6장 권한 없음", e2e/earn-001-change.test.ts "AC42" |
| web/app.ts:495 (`true`, `!` 제거 2건, `!==`, `closest('')`) | 5 | e2e/earn-001.test.ts "AC7 EX5" |
| web/app.ts:576:19, 592:54, 593:7(`true`) | 3 | e2e/earn-001.test.ts "AC26 AC38 AC39 EX18" |
| web/app.ts:577:47, 578:10, 603:14, 603:22, 604:11 | 5 | e2e/earn-001.test.ts "AC1 AC32" 등 Earn 화면 전부 |
| web/app.ts:578:88, 580:58, 581:6, 581:16, 583:32, 583:57, 605:12 | 7 | e2e/earn-001.test.ts "AC7 EX5" |
| web/app.ts:581:37 (앞 필터 값을 읽지 않음) | 1 | e2e/earn-001-verify.test.ts "B13 AC8 AC10 AC34" |
| web/app.ts:584:34, 584:59 (Curator 동작 없음) | 2 | e2e/earn-001-verify.test.ts "AC29", e2e/earn-001-verify-2.test.ts "AC48" |
| web/app.ts:585:33, 585:58 | 2 | e2e/earn-001.test.ts "AC35 AC8 AC10 EX9" |
| web/app.ts:586:52, 587:14(3건), 588:17, 588:52 | 6 | e2e/earn-001.test.ts "AC35 AC9 EX8" |
| web/app.ts:590:35, 590:52 | 2 | e2e/earn-001.test.ts "AC24" |
| web/app.ts:594:17 (`earnCsvBusy = true`를 `false`로) | 1 | e2e/earn-001-change.test.ts "AC42 (Q32)" (변이를 넣어 실패하는 것을 확인) |
| web/app.ts:595:7(`false`), 595:62, 597:20, 598:19, 600:9(`false`), 600:58 | 6 | e2e/earn-001.test.ts "AC26 AC38 AC39 EX18", e2e/earn-001-change.test.ts "AC39 (Q32)" |
| web/app.ts:600:9 (`true`: 다른 화면으로 옮긴 뒤 null에 `disabled`를 써서 TypeError) | 1 | e2e/earn-001-verify.test.ts "B12 AC39" |

## E2E 테스트

이번에 추가한 흐름(`e2e/earn-001-verify-2.test.ts`, 3개)
- AC48, 6장 선택지에서 빠진 값 행: Curator "Gauntlet" 볼트를 더해 고른 뒤 그 볼트를 데이터에서 빼고 다시 그리면 선택 상자가 "All", 표가 2건이고, 다른 필터를 바꿔도 Curator로 거르지 않음
- AC47, AC30: 접근성 트리에서 이름 "New deposits · <id>", "Exposed · <id>"인 `switch`가 볼트마다 하나씩이고 `aria-checked`가 값과 같음
- AC49, AC6: 이름 "Status"인 묶음(`fieldset`)에 체크박스 3개가 순서대로 있고 각 체크박스는 글자를 감싼 `label` 안(글자를 누르면 체크됨), 나머지 세 필터는 라벨 글자로 컨트롤 id를 찾음

이전 차수에 더한 `e2e/earn-001-verify.test.ts` 15개는 새 스펙과 어긋나지 않아 그대로 쓴다(새 스펙보다 느슨한 단언 없음. "B13 AC26 AC38"은 포커스 위치를 단언하지 않지만 AC44는 개발 E2E가 본다).

개발 담당 E2E `e2e/earn-001-change.test.ts`의 AC19(Q40, 라이트·다크 토큰 색), EX19, EX20, AC39, AC42, AC43, AC44(Enter, Space), AC45, AC46, AC51, AC50을 읽어 검증 내용을 확인했다.

레포에 재실행 근거 없음
- AC45의 "macOS에서 Ctrl과 함께 누른다"와 AC41의 Cmd 클릭: E2E는 Linux Chrome에서 돈다. `e2e/earn-001-change.test.ts` AC45는 Linux의 Ctrl 클릭으로 같은 코드 경로(`defaultPrevented`가 false, 주소 그대로)를 보고, `e2e/earn-001.test.ts` AC41은 Meta를 macOS에서만 본다

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/app.ts:601 | Export CSV 버튼을 푸는 시간 3200을 숫자로 다시 적었다. AC39, AC43이 FND-001 R17의 토스트 표시 시간(3200ms, `toast()` web/app.ts:172)과 같은 값을 쓰라고 하므로 두 값이 따로 바뀔 수 있다. 상수로 묶으려면 기존 `toast()`를 고쳐야 하므로 "하"다 |
| 2 | 하 | web/app.ts:593 | `if (earnCsvBusy) return`은 실행되지 않는 방어 분기다(변이 593:7 "다" 이유 참고) |
| 3 | 하 | web/lib/earn.ts:57-62 | `filterFromUi`의 형식 검사는 앱 안에서 실행되지 않는 방어 분기다(변이 "다" 목록). 이전 차수에 함께 적은 web/views/earn.ts:120의 Exposed 대체값은 AC48이 정해 지적에서 뺐다 |
| 4 | 하 | web/lib/earn.ts:101-105 | `pctText`가 `web/lib/dashboard.ts`의 내부 함수 `scaleTo`와 같은 자릿수 맞춤을 다시 쓴다. 함께 쓰려면 기존 dashboard.ts에서 내보내야 하므로 "하"다 |

## 테스트 이의 답변

없음(dev-notes에 테스트 이의 없음)

## 추가하거나 고친 테스트 파일

- 추가: `test/earn-001-verify-2.test.ts`. 단위 테스트 3개
  - 4장 머리말, 5.1, 6장 소수 자릿수 행(Q31), AC2, AC4, AC17–AC20 불변식: 씨앗 고정 임의 입력 400개. `tvl`, `avail`을 소수 0~15자리로 만들고 10% 경계 ±10^-13~10^-15 값을 섞는다. `String(n)`을 따로 읽은 BigInt 기준값(자르지 않음, 표시할 때 한 번 절반 올림)과 Total TVL, Liquidity warnings, 행의 TVL·Available liquidity 글자, 강조, Low 배지를 비교한다. 소수 13자리 이상 값이 절반 넘게 나왔는지도 단언한다. 경고 판정을 부동소수 비교로 바꾼 사본에서 실패하는 것을 확인했다(사본은 되돌림)
  - 고정 입력: 12자리 아래에서만 갈리는 경고 경계 4가지, 비율 절반 올림 경계(10.449999999999 → 10.4, 10.45 → 10.5), 13–14자리 값 합의 Total TVL 반올림 경계
  - AC48, 6장 선택지에서 빠진 값 행 불변식: 선택지 밖 Curator, Exposed 값은 "All"로 바꾼 필터와 결과 HTML이 같고 선택 상자는 "All"
- 추가: `e2e/earn-001-verify-2.test.ts`. 위 E2E 3개
- 고침: `test/earn-001-verify.test.ts`. 주석 두 줄만 고쳤다(선택지 밖 Curator 값과 12자리 넘는 값은 이제 스펙이 정했고 verify-2에서 본다는 내용). 단언은 바꾸지 않았다. 이 파일의 비율 기준값(정확한 몫, 절반 올림)은 새 AC18과 같다

## 스펙 질문

없음

이전 차수 스펙 질문 1–8은 모두 spec.md에 답이 적혀 옮기지 않는다(1 → Q30 AC18, 2 → Q31 5.1, 3 → Q32 AC42 AC43, 4 → Q33 AC44, 5 → Q34·Q42 AC45 AC46 AC51, 6 → Q35 AC47, 7 → Q36 AC48, 8 → Q37–Q40 5.2 AC49 AC50 AC19).
