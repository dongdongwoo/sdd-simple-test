판정: PASS
회차: 1
차수: 0

# EARN-001 검증 리포트

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 330개 통과, 실패 0 (개발 321 + 검증 추가 9) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 248개 통과, 실패 0 (검증 추가 15개 포함, 테스트 이의로 고친 `fnd-001-verify-7` AC136 R22 포함) |
| `npx stryker run --mutate web/app.ts:23-26,web/app.ts:463-468,web/app.ts:495-495,web/app.ts:575-607,web/data/sample.ts:1496-1497,web/lib/earn.ts,web/views/earn.ts` | 변이 312개, 잡음 239, 살아남음 73 (검증 테스트를 더하기 전 실행) |
| `npx stryker run --mutate web/lib/earn.ts:57-62,web/lib/earn.ts:91-91,web/views/earn.ts:91-91,web/views/earn.ts:111-112,web/views/earn.ts:120-120` | 검증 단위 테스트를 더한 뒤 살아남은 변이가 있는 줄만 다시 실행. 51개 중 살아남음 14로 같다(새로 잡힌 변이 없음). 전체 점수는 바뀌지 않는다 |

변이 대상은 `changed-ranges.sh main`의 출력 그대로다.

dev-notes 대조: dev-notes는 `web/lib/earn.ts,web/views/earn.ts`만 대상으로 97.61%(살아남음 6, 그 뒤 3개를 잡아 남은 것은 `isLiqWarn` 2개)라고 적었다. 같은 두 파일에서 직접 돌린 결과는 253개 중 살아남음 14개(94.47%)다. 남은 12개는 아래 "나"·"다" 목록에 있다. 결함은 아니다.

## 변이 테스트

변이 점수: 76.60% (전체 312, 잡음 239, 살아남음 73)
살아남은 변이 분류: 가 0건, 나 5건, 다 21건, E2E로 확인 47건, 범위 밖 0건

기준 90%에 못 미친다. `web/app.ts`의 DOM 코드는 단위 테스트(변이 테스트가 돌리는 명령)로 실행되지 않아 59개가 모두 살아남는다. 그중 47개는 E2E가 잡는다. "가"가 0건이라 판정에는 넣지 않는다.

### 나 (스펙이 정하지 않은 동작, 5건)

| 위치 | 변이 | 이유 |
|---|---|---|
| web/views/earn.ts:91:139 | 스위치 `aria-label` 템플릿을 빈 문자열로 | 스위치의 접근 이름은 스펙이 정하지 않았다(구현에서 정한 사항). 스크린 리더가 읽는 이름이 달라진다 |
| web/views/earn.ts:111:25 | `'New deposits'` 라벨을 `""`로 | 같음(`aria-label`이 " · VLT-001"이 된다) |
| web/views/earn.ts:112:25 | `'Exposed'` 라벨을 `""`로 | 같음 |
| web/views/earn.ts:120:72 | `normalized()`에서 Curator 값이 선택지에 없을 때의 대체값 `'All'`을 `""`로 | Curator를 고른 뒤 데이터가 바뀌어 그 값이 선택지에서 빠지는 경우의 동작은 스펙에 없다. 변이하면 표가 0건이 된다 |
| web/app.ts:594:17 | `earnCsvBusy = true`를 `false`로 | 첫 누름 뒤 버튼은 DOM에서 `disabled`가 되어 AC38, AC39 흐름은 같다. 다만 3200ms 안에 화면을 다시 그리면(역할 바꿈, 메뉴 이동 뒤 복귀) 버튼이 켜진 채로 그려진다. 이때의 버튼 상태는 스펙이 정하지 않았다(spec-review-2 4-3) |

### 다 (어떤 입력에서도 결과와 화면이 같은 변이, 21건)

| 위치 | 변이 | 이유 |
|---|---|---|
| web/lib/earn.ts:57:34 | `raw === null`을 `false`로 | `filterFromUi`가 받는 값은 `ui['earn']`뿐이고, 이 값은 없거나(undefined) `setEarnFilter`가 만든 객체다. null이 들어오는 경로가 없다 |
| web/lib/earn.ts:59:7 | `typeof r.q === 'string'`을 `true`로 | `ui['earn']`은 `setEarnFilter`가 `{...filterFromUi(..), ...patch}`로만 쓰므로 q, cur, st, ex가 늘 바른 형식이다. 검사가 늘 참이다 |
| web/lib/earn.ts:60:7 | `typeof r.cur === 'string'`을 `true`로 | 같음 |
| web/lib/earn.ts:61:7 | `Array.isArray(r.st)`를 `true`로 | 같음 |
| web/lib/earn.ts:61:35 | `r.st.filter(...)`를 `r.st`로 | `st`는 `toggleStatus`가 고정 목록에서 만든 문자열 배열이라 거를 것이 없다 |
| web/lib/earn.ts:61:67 | `typeof x === 'string'`을 `true`로 | 같음 |
| web/lib/earn.ts:62:7 | `typeof r.ex === 'string'`을 `true`로 | 59:7과 같음 |
| web/lib/earn.ts:91:10 | `v.tvl > 0`을 `true`로 | 입력 계약(5.1)상 `avail` ≥ 0이다. `tvl` = 0이면 `avail × 100 < 0`이 늘 거짓이라 앞 조건이 없어도 결과가 같다 |
| web/lib/earn.ts:91:10 | `v.tvl > 0`을 `v.tvl >= 0`으로 | 같음(음수 `tvl`은 계약 밖) |
| web/views/earn.ts:120:123 | Exposed 대체값 `'All'`을 `""`로 | `ex`는 고정 선택지 `EXPOSED_OPTIONS`만 가진 선택 상자 `eex`에서만 오므로 늘 선택지 안에 있다. 대체 분기가 실행되지 않는다 |
| web/app.ts:464:7 | `A && B && C`를 `A && B \|\| C`로 | 바뀌는 경우: 필터 묶음 안의 선택 상자와 텍스트 칸의 `change`가 이 분기로 온다. 선택 상자는 원래 분기도 `runOn` + `refreshResults`로 같은 처리다. 텍스트 칸은 `input`으로 이미 넘긴 같은 값을 한 번 더 넘겨 상태와 화면이 같다 |
| web/app.ts:464:7 | `A && B`를 `A \|\| B`로 | 체크박스 대신 필터 묶음 안의 모든 input이 이 분기로 온다. 텍스트 칸의 `change`는 위와 같아 결과가 같다 |
| web/app.ts:464:40 | `t.type === 'checkbox'`를 `true`로 | 같음 |
| web/app.ts:495:7 | 조건 전체를 `false`로(2건) | 체크박스, 선택 상자, 필터 밖 input(사유 모달 `rmemo`)의 `input`도 `deliverText`로 간다. 체크박스는 `toggleStatus`가 `checked` 값으로 넣고 빼므로 뒤이은 `change`와 같은 결과이고, 선택 상자도 같은 값을 두 번 넘긴다. `rmemo`는 `data-on`이 없어 `runOn`이 아무것도 하지 않고 `refreshResults`가 같은 상태로 같은 HTML을 다시 그린다. 실제로 이 변이와 464:7 `\|\|` 변이를 함께 넣고 `e2e/earn-001.test.ts`, `e2e/earn-001-verify.test.ts`, `e2e/apr-001.test.ts` 52개를 돌려 모두 통과했다(사본은 지움) |
| web/app.ts:495:7 | `(!A \|\| B) && !C` | 필터 안의 체크박스·선택 상자, 필터 밖 텍스트 칸만 추가로 통과한다. 위와 같은 이유로 결과가 같다 |
| web/app.ts:495:7 | `!A && B \|\| !C` | 같음 |
| web/app.ts:495:43 | `t.type === 'checkbox'`를 `false`로 | 체크박스의 `input`이 `deliverText`로 간다. 위와 같은 이유로 결과가 같다 |
| web/app.ts:495:54 | `'checkbox'`를 `""`로 | 같음 |
| web/app.ts:593:7 | `if (earnCsvBusy) return`을 `if (false)`로 | `earnCsvBusy`가 참인 동안 버튼은 늘 `disabled`다(누를 때 DOM에서 막고, 다시 그릴 때 `csvBusy`로 막고, 풀 때 둘을 함께 푼다). Chrome은 `disabled` 버튼에 클릭을 보내지 않고 `onClick`도 막힌 버튼을 건너뛰어 이 분기에 닿지 않는다. 품질 지적 2 |
| web/app.ts:595:7 | `target instanceof HTMLButtonElement`를 `true`로 | `earn-csv` 동작은 `#earn-csv` 버튼에만 붙어 있어 `target`이 늘 그 버튼이다 |

### E2E로 확인 (47건)

| 위치 | 건수 | 잡는 E2E 테스트 |
|---|---|---|
| web/app.ts:464 (`false`, 블록 `{}`, `'checkbox'`→`""`, `!==`, `closest('')`) | 5 | e2e/earn-001.test.ts "AC35 AC9 EX8" |
| web/app.ts:464 (`true` 2건, #role 변경이 역할을 바꾸지 않음) | 2 | e2e/earn-001-verify.test.ts "6장 권한 없음", e2e/fnd-001.test.ts 역할 테스트 |
| web/app.ts:495 (`true`, `!` 제거 2건, `!==`, `closest('')`) | 5 | e2e/earn-001.test.ts "AC7 EX5" |
| web/app.ts:576:19, 592:54, 593:7(`true`) | 3 | e2e/earn-001.test.ts "AC26 AC38 AC39 EX18" |
| web/app.ts:577:47, 578:10, 603:14, 603:22, 604:11 | 5 | e2e/earn-001.test.ts "AC1 AC32" 등 Earn 화면 전부 |
| web/app.ts:578:88, 580:58, 581:6, 581:16, 583:32, 583:57, 605:12 | 7 | e2e/earn-001.test.ts "AC7 EX5" |
| web/app.ts:581:37 (앞 필터 값을 읽지 않음) | 1 | e2e/earn-001-verify.test.ts "B13 AC8 AC10 AC34" (사본으로 잡는 것을 확인) |
| web/app.ts:584:34, 584:59 (Curator 동작 없음) | 2 | e2e/earn-001-verify.test.ts "AC29" (사본으로 잡는 것을 확인) |
| web/app.ts:585:33, 585:58 | 2 | e2e/earn-001.test.ts "AC35 AC8 AC10 EX9" |
| web/app.ts:586:52, 587:14(3건), 588:17, 588:52 | 6 | e2e/earn-001.test.ts "AC35 AC9 EX8" |
| web/app.ts:590:35, 590:52 | 2 | e2e/earn-001.test.ts "AC24" |
| web/app.ts:595:7(`false`), 595:62, 597:20, 598:19, 600:9(`false`), 600:58 | 6 | e2e/earn-001.test.ts "AC26 AC38 AC39 EX18" |
| web/app.ts:600:9 (`true`: 다른 화면으로 옮긴 뒤 null에 `disabled`를 써서 TypeError) | 1 | e2e/earn-001-verify.test.ts "B12 AC39" (사본으로 잡는 것을 확인) |

## E2E 테스트

추가한 흐름(`e2e/earn-001-verify.test.ts`, 15개)
- EX11: VLT-002 `tvl` 0, `curatorChanged` true로 바꾼 화면의 요약, 비율, 강조 없음, Curator changed 배지
- EX12: `avail` 0이면 강조, Low 배지, Liquidity warnings 1
- EX13, EX14: 정확히 10%는 강조 없음, 9.96%는 "10.0%"로 보여도 강조(요약과 행 함께)
- EX15: Closed to New Deposits 볼트를 체크박스 조합으로 거르기와 warn 배지
- EX3, AC6: 필터 처음 상태(placeholder, 선택지, 체크박스 id)와 VLT-001 행 글자 10칸
- AC29: 볼트를 더하면 요약, Curator 선택지, 표가 반영되고 새 Curator로 거를 수 있음
- 6장 빈 볼트 목록, AC33
- 6장 HTML 특수 문자: 데이터와 검색어의 `<`, `&`, `"`가 글자 그대로 보이고 스크립트가 실행되지 않음
- B12, AC39: Export CSV를 누른 뒤 3200ms 안에 다른 화면으로 옮겨도 콘솔 오류 없음, 돌아오면 다시 누를 수 있음
- B13, AC26, AC38: Export CSV를 키보드(Enter, Space)로 누르기
- B13, AC25, AC30: Tab만으로 머리 버튼, 필터 컨트롤 전부, id 링크에 가고 스위치는 건너뜀
- B13, AC8, AC34: 키보드로 필터를 바꾸고 id 링크 Enter로 상세에 갔다가 뒤로 오면 처음 상태
- 6장 권한 없음: `lp` 역할은 Earn 화면에 들어올 수 없음
- B14 라이트, 다크: 요약, 필터, 표, 경고 행, 배지, 스위치 On/Off, Pending, 마우스를 올린 행, No results, 토스트의 명도 대비 4.5:1 이상

개발 담당 E2E(`e2e/earn-001.test.ts`)는 AC1, AC2–AC4, AC7, AC9–AC11, AC19, AC22–AC27, AC30, AC31, AC34–AC41, B10, B11을 실제 브라우저에서 본다. 검증 내용을 읽어 확인했다.

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/app.ts:601 | Export CSV 버튼을 푸는 시간 3200을 숫자로 다시 적었다. `toast()`(web/app.ts:172)의 3200과 따로 있어 토스트 시간이 바뀌면 AC39("알림이 사라지면 다시 누를 수 있다")가 어긋난다. 상수로 묶으려면 기존 `toast()`를 고쳐야 하므로 "하"다 |
| 2 | 하 | web/app.ts:593 | `if (earnCsvBusy) return`은 실행되지 않는 방어 분기다(변이 593:7 "다" 이유 참고) |
| 3 | 하 | web/lib/earn.ts:57-62, web/views/earn.ts:120 | `filterFromUi`의 형식 검사와 Exposed 대체값은 앱 안에서 실행되지 않는 방어 분기다(변이 "다" 목록) |
| 4 | 하 | web/lib/earn.ts:101-105 | `pctText`가 `web/lib/dashboard.ts`의 내부 함수 `scaleTo`와 같은 자릿수 맞춤을 다시 쓴다. 함께 쓰려면 기존 dashboard.ts에서 내보내야 하므로 "하"다 |

## 테스트 이의 답변

이의가 맞다. `e2e/fnd-001-verify-7.test.ts` "AC136 R22"의 첫 경우는 Earn 화면 h1을 FND-001 빈 자리의 메뉴 이름 "Earn"으로 기대했다. EARN-001 R1과 AC1이 제목을 "Earn — Vaults"로 정했고, FND-001 AC22("아직 구현되지 않은 화면은 메뉴 이름을 h1로")는 Earn이 구현되어 더는 Earn에 걸리지 않는다. 기대값을 "Earn — Vaults"로 고쳤다. 주소와 스크롤(AC136의 본래 판정)은 바꾸지 않았고, 고친 뒤 통과한다.

개발 담당이 다른 스펙의 개발 E2E(`e2e/dash-001.test.ts` AC17 E9, `e2e/fnd-001-change-2.test.ts` AC136, `e2e/fnd-001-change.test.ts` AC110 EX48 EX49·AC132, `e2e/fnd-001.test.ts` AC16…·AC19 AC52 EX18·AC50 AC64·AC92·AC22)에서 바꾼 것도 diff로 확인했다. 모두 Earn 화면 h1의 기대값만 "Earn — Vaults"로 바꿨거나, FND-001 AC22에서 조건 밖이 된 Earn만 뺐다. 주소, 이력, 스크롤 같은 다른 단언은 그대로라 맞는 수정이다. 전체 E2E 248개가 통과한다.

## 추가하거나 고친 테스트 파일

- 추가: `test/earn-001-verify.test.ts`. 단위 테스트 9개. 씨앗을 고정한 임의 입력 300개씩으로 BigInt 기준값과 비교한다. 대상은 요약 3칸(AC2–AC5, 순서와 필터에 무관), 경고 판정(AC4, AC19, AC20, 요약 건수 = 강조 행 수 = Low 행 수), 행 글자(AC17, AC18), 필터(AC7–AC12, AC14: 각 조건의 AND, 부분집합, 순서 유지, Status 합집합), Pending(AC31, AC30)이다. 고정 입력으로 6장 비율 10% 경계, 비율 반올림 경계, AC6 AC29, AC33 빈 목록도 본다
- 추가: `e2e/earn-001-verify.test.ts`. 위 E2E 15개
- 고침: `e2e/fnd-001-verify-7.test.ts`. "AC136 R22" 첫 경우의 h1 기대값만 고쳤다(테스트 이의)

## 스펙 질문

1. (spec-review-2 4-1, 부록 B4) 비율 `pct` 표시의 반올림 방식이 미정이다. 구현은 `avail / tvl × 100`을 정확한 유리수로 구해 소수 1자리에서 절반을 올린다(예: `avail` 0.29, `tvl` 4 → "7.3%". 부동소수 `fmt`면 "7.2%"). 검증 테스트는 구현 방식을 기준값으로 썼다. 스펙이 다른 방식을 정하면 그 테스트를 고친다.
2. (spec-review-2 4-2, 부록 A2, A3, B1, B2) 소수 12자리를 넘는 `tvl`, `avail`이 입력 계약 밖인지 정해지지 않았다. 구현(`dec`)은 자르지 않은 정확한 값으로 계산한다.
3. (spec-review-2 4-3, 부록 A5, B7, B11) Export CSV가 `disabled`인 동안 화면을 다시 그리면(역할 바꿈, 메뉴 이동 뒤 복귀) 버튼 상태가 정해지지 않았다. 다른 토스트가 알림을 바꿔 써서 3200ms를 다시 셀 때 언제 버튼을 켜는지도 정해지지 않았다. 구현은 누른 때부터 3200ms 동안 다시 그려도 막고, 3200ms에 푼다(변이 web/app.ts:594:17 "나").
4. (spec-review-2 4-4) 키보드로 Export CSV를 눌러 버튼이 `disabled`가 된 뒤 포커스를 둘 곳과 비활성 이유 글자가 미정이다. 구현은 포커스를 옮기지 않는다. 검증 E2E "B13 AC26 AC38"은 포커스 위치를 단언하지 않는다.
5. (spec-review-2 4-5, 부록 A8, A9, B9, B10) Alt 클릭, 수정 키 둘 이상, macOS Ctrl 클릭, 링크 밖 행 영역의 수정 키 클릭과 가운데 버튼 클릭의 동작이 미정이다. 코드상 행 영역 클릭은 수정 키를 보지 않고 현재 탭을 옮긴다(`onClick`의 `data-action` 분기). 브라우저에서 확인하지 않았다.
6. 스위치의 접근 이름(`aria-label` "New deposits · <id>", "Exposed · <id>")은 스펙이 정하지 않았다(구현에서 정한 사항, 변이 web/views/earn.ts:91, 111, 112 "나").
7. 고른 Curator 값이 데이터가 바뀌어 선택지에서 빠지면 구현은 선택 상자와 거르기를 "All"로 본다. 스펙이 정하지 않았다(구현에서 정한 사항, 변이 web/views/earn.ts:120:72 "나"). 검증 불변식 테스트는 화면 선택지 안의 Curator 값만 쓴다.
8. dev-notes "구현에서 정한 사항" 중 스펙이 정하지 않은 나머지:
   - Status 묶음을 `fieldset`/`legend`와 `label.chk`로 만든 것
   - 머리 버튼 id `earn-csv`, `earn-register`
   - "Pending"을 스위치 아래 줄에 둔 것
   - 경고 행 배경 `--warn-bg`
