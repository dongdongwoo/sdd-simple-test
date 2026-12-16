판정: PASS
회차: 1
차수: 1

# EARN-001 정합 체크 리포트 (보강 차수 1)

대조 범위: `git diff main...HEAD -- . ':(exclude)specs'` (18개 파일). 보강된 spec.md(Q1–Q42 반영, AC1–AC51, EX1–EX20) 전체를 기준으로 새로 썼다.
직접 실행: `npm test` 345/345 통과, `npm run typecheck`(= lint) 통과, `npm run e2e` 263/263 통과.

구현 파일 약칭: V = `web/views/earn.ts`, L = `web/lib/earn.ts`, A = `web/app.ts`(463-468행 체크박스 change, 495행 input, 575-607행 Earn 등록), D = `web/data/sample.ts`(`LIQ_WARN_PCT`), C = `web/styles.css`(159-181행)
테스트 약칭: UT = `test/earn-001.test.ts`, UC = `test/earn-001-change.test.ts`, UV = `test/earn-001-verify.test.ts`, UV2 = `test/earn-001-verify-2.test.ts`, ET = `e2e/earn-001.test.ts`, EC = `e2e/earn-001-change.test.ts`, EV = `e2e/earn-001-verify.test.ts`, EV2 = `e2e/earn-001-verify-2.test.ts`

## 대조표

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | V `earnHtml` pageHead, acts | UT "AC1", ET "AC1 AC32" | h1 "Earn — Vaults", 버튼 글자 배열 ['Export CSV', '+ Register vault'] 단언 |
| AC2 | 충족 | L `earnSummary`(`sumDec`), V `statsHtml`(`roundFixed` 한 번) | UT "AC2 AC3 AC4 EX1 EX2", UT "AC2: TVL은 tvl", UV "AC2 AC3 AC4 (불변식)", UC/EC "EX20", ET "AC2 AC3 AC4 AC12" | 0.1+0.2 정확 합, dapAmt 99를 넣어도 무시, 1.05→"1.1", "n vaults" |
| AC3 | 충족 | L `earnSummary.depositors`, V `String(...)` | UT "AC3"(1234) | |
| AC4 | 충족 | L `isLiqWarn`(cmp(mul(avail,100), mul(tvl,LIQ_WARN_PCT))) | UT "AC4 AC19 AC20", UT "AC4 EX12", UV 불변식, UV2 고정 입력(13자리) | tvl 0 제외, avail 0 포함, 정확히 10% 미포함 |
| AC5 | 충족 | V `statsHtml(o.vaults)`(필터 전 목록) | UT "AC5 EX5 EX8", UV 불변식, ET "AC7 EX5", ET "AC35 AC9 EX8" | |
| AC6 | 충족 | V `filtersHtml`, L `curatorOptions`, `EARN_STATUSES`, `EXPOSED_OPTIONS` | UT "AC6", UT "AC6 AC29", UC "AC6 (Q41)", EV "EX3 AC6" | 라벨 순서, placeholder, 빈 값, 선택지 순서, 체크 없음, "All" 선택 |
| AC7 | 충족 | L `filterVaults`→`matchText(f.q, v.id+v.name)`, A `onInput`/`deliverText` | UT "AC7 EX5 EX6 EX7 EX17", ET "AC7 EX5"(한 글자마다, 요소·포커스·커서 유지), ET "EX17" | |
| AC8 | 충족 | L `filterVaults` cur 조건 | UT "AC8", ET "AC35 AC8 AC10 EX9", UV 불변식 | |
| AC9 | 충족 | L `filterVaults` st 조건, `toggleStatus`, A 463-468 | UT "AC9 EX8 EX15", UT "AC9: toggleStatus", EV "EX15", ET "AC35 AC9 EX8" | 빈 집합 전체, 체크 집합 중 하나 |
| AC10 | 충족 | L `filterVaults` ex 조건 | UT "AC10 EX9", ET "AC35 AC8 AC10 EX9" | |
| AC11 | 충족 | L `filterVaults` && 결합 | UT "AC11 EX10", ET "AC11 EX10", UV 불변식 | |
| AC12 | 충족 | V `earnResultsHtml` h2 | UT "AC12 AC13 AC14 EX1", ET 여러 건 | |
| AC13 | 충족 | V `EARN_COLUMNS` | UT "AC12 AC13 AC14 EX1" | 열 10개 순서 |
| AC14 | 충족 | L `filterVaults`(정렬 없음) | UT "AC12 AC13 AC14", UV 불변식 | |
| AC15 | 충족 | V `rowHtml` c-vault(`formatHash('vault', id)`) | UT "AC15 … EX3", UT "AC15 AC24"(encodeURIComponent) | |
| AC16 | 충족 | V `rowHtml` changed(`=== true`) | UT "AC16"(true·false·없음), EV "EX11" | |
| AC17 | 충족 | V `rowHtml`, `money` | UT "AC17", UV "AC17 AC18 (불변식)", EV "EX3", UC/EC "EX20"(TVL "3.0M") | |
| AC18 | 충족 | V `rowHtml` c-avail, L `pctText`(BigInt 몫, 절반 올림) | UT "AC18", UC "AC18 EX19", UC "AC18 (Q30) 절반", UV "AC18 6장 tvl 0 행", UV2 | 7.25→"7.3", 절반 미만 버림 |
| AC19 | 충족 | V `rowHtml`(hl-warn, t-warn b, Low 배지), C `tr.hl-warn td`, `tr.hl-warn td.t-warn` | UT "EX4", UT "AC19 EX12", UC "AC19 (Q40)", ET "AC19", EC "AC19 (Q40)"(라이트·다크에서 --warn-bg, --warn 토큰 값 비교) | Low 배지는 금액·비율 글자 뒤 |
| AC20 | 충족 | 같음 | UT "AC20", UT "EX13", EV "EX11", EV "EX13 EX14" | |
| AC21 | 충족 | V `rowHtml` 상태 배지 | UT "AC21 EX15", EV "EX15" | |
| AC22 | 충족 | V `switchCell` | UT "AC22 AC30", ET "AC22 AC30" | On/Off 글자로 색 외 구분 |
| AC23 | 충족 | V `switchCell` td `data-action="noop"`, 스위치 `disabled` | UT "AC23", ET "AC23"(데이터·요청·이력·주소 불변) | |
| AC24 | 충족 | V tr `data-action=earn-open`, A `EARN_ACTIONS.open`→`navigate('vault', id)` | ET "AC24"(칸 0-6, 9, "Not built yet."), UT "AC15 AC24" | |
| AC25 | 충족 | V id `<a href>`, tr에 tabindex 없음 | ET "AC25"(Space 이동 없음, Enter 이동, tr[tabindex] 0개), EV "B13 AC25 AC30" | |
| AC26 | 충족 | A csv 동작 `toast(EARN_CSV_TOAST)`, 파일 생성 코드 없음 | ET "AC26 AC38 AC39 EX18"(download 0, 문구), EV "B13 AC26 AC38" | 필터를 바꾼 뒤에도 같은 문구 |
| AC27 | 충족 | V `button('+ Register vault', { id, primary })`(동작 없음) | UT "AC27", ET "AC27"(hash·모달·토스트·이력 불변, disabled 아님) | |
| AC28 | 충족 | V 버튼 2개뿐 | UT "AC28" | |
| AC29 | 충족 | V/L 모두 `o.vaults`에서 계산 | UT "AC29", UV "AC6 AC29", EV "AC29" | |
| AC30 | 충족 | V `switchCell`(role, id, aria-checked, disabled, On/Off) | UT "AC22 AC30", ET "AC22 AC30"(Tab 건너뜀), EV "B13 AC25 AC30" | |
| AC31 | 충족 | L `hasPending`, V `switchCell` pend | UT "AC31 EX16", UT "AC31: 요청 판정", UV "AC31 (불변식)", ET "AC31 EX16" | 요청 번호 없음 |
| AC32 | 충족 | V `earnHtml`(역할 무관) | UT "AC32", ET "AC1 AC32"(ops, appr, co) | |
| AC33 | 충족 | V `table(...)`(FND-001 부품 빈 목록) | UT "AC33 EX8", UV "AC33 6장 빈 볼트 목록", ET "AC35 AC9 EX8" | |
| AC34 | 충족 | A `ui['earn']`, 메뉴·이동 시 `ui = {}`, L `filterFromUi` | UT "AC34", ET "AC34"(세 경우), EV "B13 AC8 AC10 AC34" | |
| AC35 | 충족 | A 463-468, 기존 select 분기 `refreshResults` | UT "AC35", ET "AC35 AC9 EX8", ET "AC35 AC8 AC10 EX9"(요소 표식 유지·포커스) | |
| AC36 | 충족 | A `onInput`의 `isComposing`/`composing`, compositionend 처리 | ET "AC36" | |
| AC37 | 충족 | V `maxlength="500"` | UT "AC37", ET "AC37"(600자 붙여 넣기→500) | |
| AC38 | 충족 | A csv 동작 `target.disabled = true` | ET "AC26 AC38 AC39 EX18"(dblclick, 토스트 생성 1회) | |
| AC39 | 충족 | A `setTimeout(..., 3200)` | ET "AC26 AC38 AC39 EX18", EC "AC39 (Q32)"(2800ms disabled, 3500ms 풀림) | |
| AC40 | 충족 | A `onClick`의 링크 포함 행 분기(`act.contains(anchor)` 이면 return) | ET "AC40"(이력 +1, 뒤로 한 번에 Earn) | |
| AC41 | 충족 | 같음(링크는 브라우저 기본 동작) | ET "AC41"(Ctrl, Shift, macOS에서 Meta, 가운데 버튼) | |
| AC42 | 충족 | A `earnCsvBusy`→`earnInput.csvBusy`→V `disabled` | EC "AC42 (Q32)"(역할 변경, 메뉴 왕복) | |
| AC43 | 충족 | A 3200ms 타이머가 토스트와 독립 | EC "AC43 (Q32)" | |
| AC44 | 충족 | A csv 동작에 focus 이동 없음 | EC "AC44 (Q33)" Enter/Space | 비활성 버튼에서 포커스가 body로 빠지는 것은 브라우저 동작이고 테스트가 다른 컨트롤로 가지 않음을 확인 |
| AC45 | 충족 | A `onClick` 링크 분기 | EC "AC45 (Q34)"(defaultPrevented false, hash 불변) | |
| AC46 | 충족 | A `onClick` 행 동작(수정 키 검사 없음) | EC "AC46 (Q34)" | |
| AC47 | 충족 | V `switchCell` aria-label | UC "AC47 (Q35)", EV2 "AC47 AC30" | |
| AC48 | 충족 | V `normalized` | UC "AC48" 2건, UV2 "AC48 (불변식)", EV2 "AC48" | |
| AC49 | 충족 | V `filtersHtml`(fieldset/legend, label.chk, label for) | UC "AC49 (Q38)", UT "AC6", EV2 "AC49 AC6" | |
| AC50 | 충족 | V pend가 스위치 뒤, C `.earn-card .c-sw .pend{display:block}` | UC "AC50 (Q39)", EC "AC50 (Q39)"(1280px, 아래 줄, table-wrap 넘침 없음) | |
| AC51 | 충족 | A `onClick`은 `click`만 받음 | EC "AC51 (Q42)"(칸 0-6, 9 가운데 버튼) | |

### 4.1 예시

| 항목 | 판정 | 검증 테스트 |
|---|---|---|
| EX1 | 충족 | UT "AC2 AC3 AC4 EX1 EX2", UT "AC12 AC13 AC14 EX1", ET "AC2 AC3 AC4 AC12 EX1 EX2" |
| EX2 | 충족 | 같음 |
| EX3 | 충족 | UT "AC15 … EX3", EV "EX3 AC6 AC17 AC21 AC30" |
| EX4 | 충족 | UT "AC17 AC18 AC19 EX4", ET "AC19" |
| EX5 | 충족 | UT "AC7 EX5…", UT "AC5 EX5 EX8", ET "AC7 EX5" |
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
| EX19 | 충족 | UC "AC18 EX19", EC "AC18 AC19 EX19" |
| EX20 | 충족 | UC "EX20", EC "EX20", UV2 고정 입력 |

### 6장 엣지 케이스·오류 처리

| 행 | 판정 | 구현 위치 | 검증 테스트 |
|---|---|---|---|
| 볼트 목록이 비어 있음 | 충족 | L `earnSummary`, V | UT "6장 빈 볼트 목록", UV "AC33 6장", EV "6장 빈 볼트 목록 AC33" |
| 필터 결과 0건 | 충족 | V `earnResultsHtml` | UT "AC33 EX8", ET "AC35 AC9 EX8" |
| `tvl` 0 | 충족 | L `pctText`, `isLiqWarn` | UT "EX11", UV "AC18 6장 tvl 0 행", EV "EX11" |
| `tvl` > 0, `avail` 0 | 충족 | L `isLiqWarn` | UT "AC4 EX12", UT "AC19 EX12", EV "EX12" |
| 정확히 10% / "10.0%" 반올림 | 충족 | L `isLiqWarn` | UV "AC4 AC19 AC20 6장 비율 10% 행", EV "EX13 EX14" |
| 소수 12자리 초과 | 충족 | L `dec`(자르지 않음), `isLiqWarn`, `pctText`, `sumDec` | UC "6장 소수 자릿수 행", UV2 불변식·고정 입력 |
| 비율 표시 절반 올림 | 충족 | L `pctText` | UC "AC18 (Q30)" 2건 |
| 검색어 앞뒤 공백 | 충족 | `matchText` | UT "AC7 … EX17", ET "EX17" |
| HTML 특수 문자 | 충족 | V 전 출력 `esc` | UT "6장 HTML 특수 문자", EV "6장 HTML 특수 문자" |
| 권한 없음 `lp` | 충족 | FND-001 라우팅(기존) | EV "6장 권한 없음" |
| 역할별 버튼 노출 | 충족 | V | ET "AC1 AC32" |
| New deposits, Exposed 칸 누름 | 충족 | V `switchCell` | ET "AC23", ET "AC22 AC30" |
| 선택 상자·체크박스 변경 뒤 | 충족 | A | ET "AC35 …" 2건 |
| 선택지에서 빠진 값 | 충족 | V `normalized` | UC "AC48", UV2, EV2 "AC48" |
| 볼트가 매우 많음 | 충족 | V(페이지 나눔 없음) | UT "AC12 6장 볼트가 매우 많음" |
| 대상 스펙 미구현 | 충족 | A `navigate('vault', id)`, Register 버튼 동작 없음 | ET "AC24"(Not built yet.), ET "AC27" |
| 외부 호출 실패 | 충족 | 변경 코드에 fetch 등 외부 호출 없음(diff 직접 확인) | 해당 테스트 불필요(호출 자체가 없음) |
| 중복 요청 | 충족 | A csv 동작 | ET "AC26 AC38 AC39 EX18", EC "AC39", "AC42", "AC43", ET "AC27"(두 번 누름) |
| id 링크 수정 키·가운데 버튼 | 충족 | A `onClick` | ET "AC40", "AC41", EC "AC45" |
| 링크 밖 행 영역 수정 키·가운데 버튼 | 충족 | A `onClick` | EC "AC46", "AC51" |
| IME, 500자 초과 | 충족 | A `onInput`, V maxlength | ET "AC36", "AC37" |
| 필터 뒤 메뉴 이동·뒤로·새로 고침 | 충족 | A `ui = {}` | ET "AC34" |

### 공통 기준(specs/_baseline.md)

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | `npm test` 345/345, `npm run e2e` 263/263 직접 실행 |
| B2 | 충족 | `npm run typecheck`(lint와 같음) 통과 |
| B3 | 충족 | 아래 "기존 코드 수정" 참고. 바뀐 기존 동작은 Earn 자리 화면 제목뿐이고 AC1이 요구한다 |
| B10 | 충족 | ET "B10"(1280px, 배지 모두 있어도 표 영역 가로 스크롤 없음), EC "AC50" |
| B11 | 충족 | ET "B11"(400px 문서 가로 스크롤 없음, table-wrap 안 스크롤) |
| B12 | 충족 | Earn E2E 대부분이 `errors` 빈 배열 단언, EV "B12 AC39" |
| B13 | 충족 | EV "B13" 3건, ET "AC25", "AC35", EC "AC44" |
| B14 | 충족 | EV "B14" 라이트·다크 2건(요약, 필터, 표, 경고 행, 배지, 스위치 On/Off, Pending, hover 행, No results) |
| B20–B22 | 해당 없음 | API 변경 없음. 금액 계산의 부동소수 배제는 Q15·Q16 답으로 AC2·AC4에서 판정했다 |

### 미결 질문 답(Q1–Q42)

| 질문 | 판정 | 근거 |
|---|---|---|
| Q1 | 충족 | 5.1대로 형식 이탈 처리 코드 없음 |
| Q2 | 충족 | AC6, AC9, AC49, 5.2 |
| Q3, Q4, Q15, Q16 | 충족 | D `LIQ_WARN_PCT = 10`, L `isLiqWarn`, AC4·AC19·AC20 |
| Q5, Q23, Q40 | 충족 | AC19 |
| Q6, Q19 | 충족 | AC22–AC25, AC30, AC31 |
| Q7, Q20, Q24 | 충족 | AC26, AC38, 파일 생성 코드 없음 |
| Q8 | 충족 | AC32 |
| Q9 | 충족 | AC33 |
| Q10 | 충족 | AC34 |
| Q11, Q14 | 충족 | 미등록 마켓 경고·고객 앱 노출 표시 없음(V 직접 확인) |
| Q12 | 충족 | `avail` 그대로 표시 |
| Q13 | 충족 | `dapAmt`를 읽지 않음(L `EarnVault`에 필드 없음, UT "AC2: TVL은 tvl") |
| Q17, Q18 | 충족 | AC35, AC36, AC37 |
| Q21, Q25 | 충족 | AC24, AC27 |
| Q22 | 충족 | 6장 볼트가 매우 많음 행 |
| Q26, Q31 | 충족 | `dashboard.ts`의 `dec`, `sumDec`, `cmp`, `mul`을 함께 씀. 12자리 자르기 없음 |
| Q27 | 충족 | AC7, EX17 |
| Q28, Q32 | 충족 | AC38, AC39, AC42, AC43 |
| Q29, Q34, Q42 | 충족 | AC40, AC41, AC45, AC46, AC51 |
| Q30 | 충족 | AC18, EX19 |
| Q33 | 충족 | AC44 |
| Q35 | 충족 | AC47 |
| Q36 | 충족 | AC48 |
| Q37, Q41 | 충족 | 5.2 id `earn-csv`, `earn-register`, `eq`(UC "5.2 (Q37 Q41)"), AC6 Curator 순서 |
| Q38 | 충족 | AC49 |
| Q39 | 충족 | AC50 |

## 인터페이스 불일치

없음. 5장 상수 `LIQ_WARN_PCT = 10`이 `web/data/sample.ts`에서 내보내진다. 5.2의 id(`eq`, `ecur`, `est-active`, `est-closed`, `est-deactivated`, `eex`, `vdep-<id>`, `vexp-<id>`, `earn-csv`, `earn-register`)가 모두 같은 이름으로 구현됐다. 읽는 필드는 5장 목록과 같고 `dapAmt`는 읽지 않는다. API, 스키마, 이벤트 변경 없음.

## 스펙 밖 변경

없음.

## 기존 코드 수정

| 위치 | 내용 | 동작 변화 |
|---|---|---|
| `web/app.ts` `onChange`(463-468행) | 필터 묶음 안 체크박스의 change를 처리하는 분기를 앞에 더했다 | 없음. main에는 필터 묶음 안 체크박스가 없어 기존 화면의 change 경로는 그대로다(views 전체 grep으로 확인) |
| `web/app.ts` `onInput`(495행) | 체크박스를 텍스트 입력 처리에서 뺐다(`t.type === 'checkbox'`) | 없음. 같은 이유 |
| `web/styles.css` 159-181행 | 새 클래스(.stats, .stat, fieldset.checks, .chk, .sw, .pend, tr.hl-warn, .earn-card 등)를 더했다 | 없음. main의 CSS와 다른 화면에 같은 클래스가 없다 |
| `e2e/dash-001.test.ts`, `e2e/fnd-001.test.ts`, `e2e/fnd-001-change.test.ts`, `e2e/fnd-001-change-2.test.ts`, `e2e/fnd-001-verify-7.test.ts` | Earn 화면 h1 기대값을 "Earn"에서 "Earn — Vaults"로 바꾸고, FND-001 AC22(아직 구현되지 않은 화면) 테스트에서 Earn을 뺐다 | 테스트 기대값만 바뀌었다. 바뀐 앱 동작(Earn 제목)은 AC1이 요구한 것이라 스펙 밖 변경이 아니다 |

## 제외 항목 침범

없음. 토글 조작·사유 입력·승인 요청 없음(스위치 늘 `disabled`), Register vault 모달 열기 없음, Vault Detail 화면 구현 없음(주소 이동만), CSV 파일 생성 없음(download 0 확인), 고객 앱 노출 표시·미등록 마켓 경고 없음, 예치·인출 버튼 없음, FND-001 범위 변경 없음.

## 스펙 질문

없음.

## 사람 확인 요청

없음. 화면 항목(AC19 색, AC50 줄 위치, B10–B14)은 E2E가 계산된 스타일과 배치로 확인한다.

## 변이 분류 이의

없음. verify-report.md의 "다" 20건을 코드에서 직접 확인했다.
- `web/lib/earn.ts` 57-62(`filterFromUi` 형식 검사 7건): 앱에서 이 함수가 받는 값은 `ui['earn']`뿐이고 `setEarnFilter`가 바른 형식으로만 쓰며 `ui`는 밖으로 내보내지 않는다. 앱이 넘기는 값으로는 결과가 같다.
- `web/lib/earn.ts:91`(`v.tvl > 0` 2건): `avail` ≥ 0(5.1)에서 `tvl` = 0이면 `avail × 100 < 0`이 늘 거짓이라 같다.
- `web/app.ts:464`, `495`(8건): main과 이 브랜치에 필터 밖 `data-on` input이 없고, 필터 안 컨트롤은 같은 값을 한 번 더 넘겨 상태가 같다. 체크박스는 `toggleStatus`가 `checked`로 넣고 빼 두 번 처리돼도 같다.
- `web/app.ts:593`, `595`: `earnCsvBusy`가 참인 동안 버튼은 늘 `disabled`(누를 때 DOM, 다시 그릴 때 `csvBusy`)라 클릭이 동작에 닿지 않고, `earn-csv` 동작은 그 버튼에만 붙어 있다.

## 검증 agent에게 요청할 사항

없음.

## 개발 agent에게 요청할 수정 사항

없음.
