판정: PASS
회차: 1
차수: 0

# EARN-001 정합 체크 리포트

대조 범위: `git diff main...HEAD -- . ':(exclude)specs'` (14개 파일)
직접 실행: `npm test` 330/330 통과, `npm run lint`·`npm run typecheck` 통과, `npm run e2e` 248/248 통과(그중 `e2e/earn-001*.test.ts` 37개)

구현 파일 약칭: V = `web/views/earn.ts`, L = `web/lib/earn.ts`, A = `web/app.ts`(575-607행 Earn 등록, 463-468행 체크박스 change, 495행 input), D = `web/data/sample.ts`(LIQ_WARN_PCT), C = `web/styles.css`(159-181행)
테스트 약칭: UT = `test/earn-001.test.ts`, UV = `test/earn-001-verify.test.ts`, ET = `e2e/earn-001.test.ts`, EV = `e2e/earn-001-verify.test.ts`

## 대조표

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | V `earnHtml` pageHead 제목, acts 버튼 순서 | UT "AC1", ET "AC1 AC32" | h1 "Earn — Vaults", 버튼 글자 배열이 ['Export CSV', '+ Register vault']인지 단언 |
| AC2 | 충족 | L `earnSummary`(sumDec), V `statsHtml` | UT "AC2 AC3 AC4 EX1 EX2", UT "AC2: TVL은 tvl", UV "AC2 AC3 AC4 (불변식)", ET "AC2 AC3 AC4 AC12" | 0.1+0.2 정확 합, dapAmt 무시, 1.05→"1.1" 한 번 반올림, "n vaults" 확인 |
| AC3 | 충족 | L `earnSummary` depositors, V `String(s.depositors)` | UT "AC3"(1234, 구분 기호 없음) | |
| AC4 | 충족 | L `isLiqWarn`(cmp(mul(avail,100), mul(tvl,10)))·`earnSummary` | UT "AC4 AC19 AC20", UT "AC4 EX12", UV 불변식 2건 | tvl 0 제외, avail 0 포함, 0.7/7 정확히 10% 미포함 확인 |
| AC5 | 충족 | V `statsHtml(o.vaults)`(필터 전 목록) | UT "AC5 EX5 EX8", UV 불변식, ET "AC7 EX5", ET "AC35 AC9 EX8" | |
| AC6 | 충족 | V `filtersHtml`, L `curatorOptions`, `EARN_STATUSES`, `EXPOSED_OPTIONS` | UT "AC6"(라벨 순서·placeholder·선택지·체크박스 순서·처음 값), UT "AC6 AC29", EV "EX3 AC6" | |
| AC7 | 충족 | L `filterVaults`→`matchText(f.q, v.id+v.name)`, A `onInput`/`deliverText` | UT "AC7 EX5 EX6 EX7 EX17", ET "AC7 EX5"(한 글자마다, 요소·포커스·커서 유지), ET "EX17" | |
| AC8 | 충족 | L `filterVaults` cur 조건 | UT "AC8", ET "AC35 AC8 AC10", UV 불변식 | |
| AC9 | 충족 | L `filterVaults` st 조건, `toggleStatus`, A 463-468 | UT "AC9 EX8 EX15", EV "EX15", ET "AC35 AC9 EX8" | 빈 집합 전체, 합집합 확인 |
| AC10 | 충족 | L `filterVaults` ex 조건 | UT "AC10 EX9", ET "AC35 AC8 AC10 EX9" | |
| AC11 | 충족 | L `filterVaults` && 결합 | UT "AC11 EX10", ET "AC11 EX10", UV 불변식 | |
| AC12 | 충족 | V `earnResultsHtml` h2 | UT "AC12 AC13 AC14", ET 여러 건 | |
| AC13 | 충족 | V `EARN_COLUMNS` | UT "AC12 AC13 AC14" | 열 10개 순서 단언 |
| AC14 | 충족 | L `filterVaults`(정렬 없음) | UT "AC12 AC13 AC14"(순서 바꾼 입력), UV 불변식 | |
| AC15 | 충족 | V `rowHtml` c-vault | UT "AC15 … EX3", UT "AC15 AC24"(encodeURIComponent) | |
| AC16 | 충족 | V `rowHtml` changed | UT "AC16"(true·false·없음), EV "EX11" | |
| AC17 | 충족 | V `rowHtml` 각 칸, `money` | UT "AC17", UV "AC17 AC18 (불변식)", EV "EX3" | `money`는 정확한 십진 반올림 뒤 fmt. fmt 직접 호출과 결과가 같음을 직접 확인(2.675, 1.005 등) |
| AC18 | 충족 | V `rowHtml` c-avail, L `pctText` | UT "AC18", UV "AC18 6장 tvl 0 행", UV 불변식 | 비율 반올림 방식은 스펙 질문 1 참고 |
| AC19 | 충족 | V `rowHtml` hl-warn·t-warn b·Low 배지, C `tr.hl-warn` | UT "EX4 행", UT "AC19 EX12", ET "AC19"(계산된 배경·색·굵기 700·Low) | |
| AC20 | 충족 | 같음 | UT "AC20", UT "EX13", EV "EX11", EV "EX13 EX14" | |
| AC21 | 충족 | V `rowHtml` 상태 배지 | UT "AC21 EX15", EV "EX15" | |
| AC22 | 충족 | V `switchCell` | UT "AC22 AC30", ET "AC22 AC30" | On/Off 글자로 색 외 구분 |
| AC23 | 충족 | V `switchCell` td `data-action="noop"`, A ACTIONS noop | UT "AC23", ET "AC23"(이력·해시·데이터 불변) | |
| AC24 | 충족 | V tr `data-action=earn-open`, A `registerAction(open)`→navigate | ET "AC24"(칸 8곳, "Not built yet.") | |
| AC25 | 충족 | V `<a href>`, tr에 tabindex 없음 | ET "AC25"(Space 이동 없음, Enter 이동, tr[tabindex] 0) | |
| AC26 | 충족 | A csv 동작 `toast(EARN_CSV_TOAST)` | ET "AC26 AC38 AC39 EX18"(문구, 다운로드 0, 필터 바꿔도 같은 문구) | |
| AC27 | 충족 | V register 버튼(동작 없음) | UT "AC27", ET "AC27"(해시·모달·토스트·이력 불변, 두 번·Enter) | |
| AC28 | 충족 | V 버튼 목록 | UT "AC28" | |
| AC29 | 충족 | V·L 데이터 기반 | UT "AC29", UT "AC6 AC29", EV "AC29" | |
| AC30 | 충족 | V `switchCell` | UT "AC22 AC30", UT "EX3 행", ET "AC22 AC30", EV "B13 AC25 AC30" | role·id·disabled·aria-checked·글자·Tab 건너뜀 |
| AC31 | 충족 | L `hasPending`, V `switchCell` pend | UT "AC31 EX16", UT "AC31 요청 판정", UV 불변식, ET "AC31 EX16" | 요청 번호 미노출 단언 |
| AC32 | 충족 | V 역할 무관 | ET "AC1 AC32"(ops, appr, co) | |
| AC33 | 충족 | V `table` 빈 목록 | UT "AC33 EX8", UV "AC33", EV "6장 빈 볼트 목록", ET "AC35 AC9 EX8" | |
| AC34 | 충족 | A `ui['earn']`(메뉴·이동 시 `ui = {}`), L `filterFromUi` | ET "AC34"(세 경우), EV "B13 AC8 AC10 AC34" | |
| AC35 | 충족 | A onChange 체크박스·필터 select 분기 → `refreshResults` | ET "AC35 AC9 EX8", ET "AC35 AC8 AC10 EX9"(요소 표식 유지, 포커스) | |
| AC36 | 충족 | A `onInput` isComposing/composing, `onCompositionEnd` | ET "AC36" | |
| AC37 | 충족 | V `maxlength="500"` | UT "AC37", ET "AC37"(600자 붙여 넣기→500) | |
| AC38 | 충족 | A csv 동작 `target.disabled = true` | ET "AC26 AC38 AC39 EX18"(dblclick, 토스트 1회), EV "B13 AC26 AC38" | |
| AC39 | 충족 | A setTimeout 3200 해제, V `csvBusy` | ET "AC26 AC38 AC39 EX18", EV "B12 AC39" | |
| AC40 | 충족 | A onClick: 행 안 링크는 행 동작 건너뜀 | ET "AC40"(이력 +1, 뒤로 한 번에 Earn) | |
| AC41 | 충족 | 같음(기본 동작에 맡김) | ET "AC41"(Ctrl, Shift, macOS Meta, 가운데 버튼) | |

### 4.1 예시

| 항목 | 판정 | 검증 테스트 |
|---|---|---|
| EX1 | 충족 | UT "AC2 AC3 AC4 EX1 EX2", UT "AC12 AC13 AC14 EX1", ET "AC2 AC3 AC4 AC12" |
| EX2 | 충족 | 같음 |
| EX3 | 충족 | UT "AC15 … EX3", EV "EX3 AC6" |
| EX4 | 충족 | UT "AC17 AC18 AC19 EX4", ET "AC19" |
| EX5 | 충족 | UT "AC7 …", UT "AC5", ET "AC7 EX5" |
| EX6 | 충족 | UT "AC7 EX5 EX6 EX7 EX17" |
| EX7 | 충족 | 같음 |
| EX8 | 충족 | UT "AC9 EX8 EX15", UT "AC33 EX8", ET "AC35 AC9 EX8" |
| EX9 | 충족 | UT "AC10 EX9", ET "AC35 AC8 AC10 EX9" |
| EX10 | 충족 | UT "AC11 EX10", ET "AC11 EX10" |
| EX11 | 충족 | UT "EX11", EV "EX11" |
| EX12 | 충족 | UT "AC4 EX12", UT "AC19 EX12", EV "EX12" |
| EX13 | 충족 | UT "EX13", EV "EX13 EX14" |
| EX14 | 충족 | UT "EX14", EV "EX13 EX14" |
| EX15 | 충족 | UT "AC9 EX8 EX15", UT "AC21 EX15", EV "EX15" |
| EX16 | 충족 | UT "AC31 EX16", ET "AC31 EX16" |
| EX17 | 충족 | UT "AC7 … EX17", ET "EX17" |
| EX18 | 충족 | ET "AC26 AC38 AC39 EX18" |

### 6장 엣지 케이스·오류 처리

| 행 | 판정 | 구현 위치 | 검증 테스트 |
|---|---|---|---|
| 볼트 목록이 비어 있음 | 충족 | V, L | UT "6장 빈 볼트 목록", EV "6장 빈 볼트 목록 AC33" |
| 필터 결과 0건 | 충족 | V | UT "AC33 EX8", ET "AC35 AC9 EX8" |
| `tvl` 0 | 충족 | L `pctText`·`isLiqWarn` | UT "EX11", UV "AC18 6장 tvl 0 행", EV "EX11" |
| `avail` 0 | 충족 | L `isLiqWarn` | UT "AC19 EX12", EV "EX12" |
| 비율 정확히 10% / "10.0%" 반올림 | 충족 | L `isLiqWarn` | UT "EX13", "EX14", UV "6장 비율 10% 행" |
| 검색어 앞뒤 공백 | 충족 | L `matchText` | UT "AC7 … EX17", ET "EX17" |
| HTML 특수 문자 | 충족 | V `esc` 전부 | UT "6장 HTML 특수 문자", EV "6장 HTML 특수 문자" |
| 권한 없음 `lp` | 충족 | FND-001 접근 제어 | EV "6장 권한 없음" |
| 역할별 버튼 노출 | 충족 | V | ET "AC1 AC32" |
| New deposits, Exposed 칸 누름 | 충족 | V noop td, disabled | ET "AC23", ET "AC22 AC30" |
| 선택 상자·체크박스 변경 뒤 | 충족 | A onChange | ET "AC35" 2건 |
| 볼트가 매우 많음 | 충족 | V(페이지 나눔 없음) | UT "AC12 6장 볼트가 매우 많음"(1234건) |
| 대상 스펙 미구현 | 충족 | A navigate('vault') | ET "AC24"(Not built yet.), ET "AC27" |
| 외부 호출 실패 | 충족 | 변경 파일에 fetch 등 외부 호출 없음(코드 확인) | 해당 테스트 불필요(호출 경로 없음) |
| 중복 요청 | 충족 | A csv 동작 | ET "AC26 AC38 AC39 EX18", ET "AC27" |
| id 링크 수정 키·가운데 버튼 | 충족 | A onClick | ET "AC40", ET "AC41" |
| IME, 500자 초과 | 충족 | A, V | ET "AC36", ET "AC37" |
| 필터 바꾼 뒤 메뉴·뒤로·새로 고침 | 충족 | A ui 초기화 | ET "AC34" |

### 5장 인터페이스·상수, 미결 질문 답

| 항목 | 판정 | 근거 |
|---|---|---|
| 5장 상수 `LIQ_WARN_PCT = 10`(`web/data/`) | 충족 | D 1496-1497행, UT "AC4 AC19 AC20"가 값 10 단언 |
| 5장 읽는 필드, `dapAmt` 미사용 | 충족 | L `EarnVault`에 dapAmt 없음, UT "AC2: TVL은 tvl" |
| 5.2 컨트롤 id(eq, ecur, est-*, eex, vdep-, vexp-) | 충족 | V, UT "AC6", EV "EX3 AC6" |
| Q1 입력 계약 | 충족 | 형식 이탈 처리 없음(범위 밖) |
| Q2–Q10, Q13, Q15–Q29 | 충족 | 각 답이 반영된 AC·EX·6장 행(위 표)으로 판정 |
| Q11, Q12, Q14 | 충족 | 미등록 마켓 경고·고객 앱 노출 표시 없음, avail 그대로 표시(코드 확인) |

### 공통 기준

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | `npm test` 330, `npm run e2e` 248 통과(직접 실행) |
| B2 | 충족 | `npm run lint`, `npm run typecheck` 통과(직접 실행) |
| B3 | 충족 | 아래 "기존 코드 수정" 참고. 동작이 바뀐 것은 스펙이 요구한 Earn h1뿐 |
| B10 | 충족 | ET "B10"(1280px, 배지 전부 있어도 table-wrap 가로 스크롤 없음) |
| B11 | 충족 | ET "B11"(400px 라이트·다크) |
| B12 | 충족 | ET 대부분이 `errors` 빈 배열 단언, EV "B12 AC39" |
| B13 | 충족 | EV "B13" 3건, ET "AC25", "AC35", "AC27"(Enter) |
| B14 | 충족 | EV "B14" 라이트·다크 명도 대비 4.5:1 |
| B22(Q16으로 화면 계산에 적용) | 충족 | L·V가 합계와 비교를 dashboard.ts 십진 도우미로 계산, UT "AC2", UV 불변식 |

## 인터페이스 불일치

없음

## 스펙 밖 변경

없음

## 기존 코드 수정

| 파일 위치 | 내용 | 동작 변화 |
|---|---|---|
| web/app.ts `onChange`(463-468행) | 필터 묶음 안 체크박스 분기를 맨 앞에 더함 | 기존 화면에는 필터 안 체크박스가 없어 기존 동작 변화 없음 |
| web/app.ts `onInput`(495행) | 체크박스를 `deliverText` 대상에서 뺌 | 같음. 변화 없음 |
| e2e/dash-001.test.ts AC17 E9, e2e/fnd-001-change.test.ts AC110·AC132, e2e/fnd-001-change-2.test.ts AC136, e2e/fnd-001-verify-7.test.ts AC136 R22, e2e/fnd-001.test.ts AC16…·AC19·AC50·AC92 | Earn 화면 h1 기대값을 "Earn"에서 "Earn — Vaults"로 고침 | 화면 동작 변화는 EARN-001 R1·AC1이 요구한 것. 주소·이력·스크롤 단언은 그대로 |
| e2e/fnd-001.test.ts AC22 | 미구현 화면 목록에서 Earn을 뺌 | Earn이 구현되어 FND-001 AC22의 조건에서 빠짐. 다른 메뉴 단언은 그대로 |

## 제외 항목 침범

없음. 스위치는 늘 `disabled`이고 토글 동작이 없다. [+ Register vault]에 동작이 없고 모달을 열지 않는다. CSV 파일을 만들지 않는다(다운로드 0 단언). 예치·인출 버튼, 고객 앱 노출 표시, 미등록 마켓 경고가 없다.

## 스펙 질문

1. AC18의 `fmt(pct, 1)`에서 `pct`를 부동소수로 계산한 값인지, 정확한 값인지 정해지지 않았다. 구현(`pctText`)은 정확한 유리수에서 반올림한다. 결과가 갈리는 입력: `avail` 0.29, `tvl` 4 → 구현 "7.3%", 부동소수 `fmt(0.29/4*100, 1)` → "7.2%"(직접 실행 확인). 금액 칸(`fmt(tvl,1)`, `fmt(avail,2)`)은 두 방식 결과가 같았다.
2. Export CSV가 `disabled`인 3200ms 안에 화면을 다시 그리거나 다른 토스트가 알림을 바꿔 쓸 때의 버튼 상태가 정해지지 않았다(구현은 누른 때부터 3200ms 동안 막음).
3. 링크 밖 행 영역을 수정 키나 가운데 버튼으로 누를 때의 동작, Alt 클릭이 정해지지 않았다(구현은 행 영역 수정 키 클릭에도 현재 탭을 옮김).
4. 고른 Curator 값이 데이터 변경으로 선택지에서 빠질 때의 동작(구현은 "All"로 봄, `web/views/earn.ts` `normalized`)이 정해지지 않았다.
5. 스위치의 접근 이름(`aria-label` "New deposits · <id>", "Exposed · <id>"), 머리 버튼 id(`earn-csv`, `earn-register`)는 스펙이 정하지 않았다.

## 사람 확인 요청

없음

## 변이 분류 이의

없음. verify-report의 "다" 21건을 코드에서 확인했다. `filterFromUi`의 형식 검사(earn.ts 57-62)는 `ui['earn']`을 `setEarnFilter`만 쓰므로 늘 참, `v.tvl > 0`(91)은 입력 계약상 `avail` ≥ 0이라 `tvl` 0이면 비교가 늘 거짓, Exposed 대체값(views 120:123)은 고정 선택지에서만 값이 와 실행되지 않음, app.ts 464·495 조건 변이는 같은 값을 같은 처리(`runOn`+`refreshResults`)로 한 번 더 넘길 뿐이고 `data-on`이 없는 입력은 `runOn`이 아무것도 하지 않음, 593:7·595:7은 disabled 버튼에 클릭이 오지 않고 동작이 `#earn-csv`에만 붙어 있어 결과가 같다.

## 검증 agent에게 요청할 사항

없음

## 개발 agent에게 요청할 수정 사항

없음
