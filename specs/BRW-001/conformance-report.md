판정: PASS
회차: 1
차수: 0

# BRW-001 정합 체크 리포트

대조 기준: `git diff main...HEAD -- . ':(exclude)specs'` (변경 파일: web/lib/borrow.ts 신규, web/views/borrow.ts 신규, web/app.ts, web/styles.css, test/brw-001.test.ts, test/brw-001-verify.test.ts, e2e/brw-001.test.ts, e2e/brw-001-verify.test.ts, e2e/dash-001.test.ts, e2e/fnd-001*.test.ts 4개)

직접 실행 결과: `npm test` 494/494 통과, `npm run e2e` 334/334 통과, `npm run lint`(tsc --noEmit) 오류 없음.

약어: L = web/lib/borrow.ts, V = web/views/borrow.ts, A = web/app.ts(693-717행), U = test/brw-001.test.ts, UV = test/brw-001-verify.test.ts, E = e2e/brw-001.test.ts, EV = e2e/brw-001-verify.test.ts

## 대조표

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | V `borrowHtml`(pageHead 제목, Export CSV 버튼, `tabs(BRW_TABS)`), A `registerView('borrow')` | U "AC1", E "AC1 EX1 EX2"(ops·appr·co 각각) | 제목·버튼 1개·탭 순서·All 선택을 역할 3개에서 확인 |
| AC2 | 충족 | 기존 `setTab`(app.ts, `writeHash(...,false)` = replace), V 탭 밖이면 머리 + "Not built yet." | U "AC2 AC44", E "AC2 AC44", EV "verify AC2" | 주소 `#/borrow?tab=Maturity`, history.length 불변, All 복귀, 머리 한 벌 확인 |
| AC3 | 충족 | V(버튼은 Export CSV, 카드 4개만) | U "AC3", E "AC3" | Repay 등 없음, 버튼 목록 확인 |
| AC4 | 충족 | L `ltvOf` | U "AC4"(2건), UV 불변식 | debt>0·평가액>0일 때만 값 |
| AC5 | 충족 | L `gradeOfPosition`, dashboard.ts `matured`/`dday` | U "AC5 EX19/EX20/EX26/EX24", "price 0", "BUIDL max 35" | 순서·경계 부등호·만기 경과·평가액 0 처리 확인 |
| AC6 | 충족 | L `gradeOfPosition` null, V `gradeHtml` "—", 배지 생략(`gr ? oracleBadge : null`) | U "AC6 EX10" | |
| AC7 | 충족 | V `badge(gr, GT[gr])` | U "AC7" | 색조 GT 매핑 확인 |
| AC8 | 충족 | L `gradeCards`, V `cardsHtml`(`USDC ` + `fmtDec(...,0)`) | U "AC8 EX1", "AC8 gradeCards", UV "AC8 AC9 AC37 불변식" | |
| AC9 | 충족 | L `gradeCards(data)`가 전체 positions 사용 | U "AC9 EX15", E "AC10 AC9 EX15 EX16" | |
| AC10 | 충족 | A `BRW_ACTIONS.card`(gr 설정, `#bg` 값 변경, `refreshResults`) | E "AC10 AC9 EX15 EX16", EV "verify AC10 6장"(세 번 누름) | |
| AC11 | 충족 | V `filtersHtml`, L `defaultFilter` | U·E "AC11 AC35 AC43" | 순서·placeholder·id `bm` `bg` `bs`·처음 값 |
| AC12 | 충족 | L `filterPositions` → `matchText`(trim, 소문자) | U "AC12 EX11 EX30", E "AC12 AC18 EX11 EX30" | 공백만 입력 시 8건 |
| AC13 | 충족 | L `matchText(n.inv, p.inv + p.name)` | U·E "AC13 EX12" | |
| AC14 | 충족 | L `marketOptions`, `filterPositions`(mkt id 비교) | U "AC14 EX13", "AC14 AC29 EX14", "AC14 EX29", "Unregistered", UV "EX29", E "AC14 AC18" | 구분자 " · ", id 덧붙임, id 기준 거르기 |
| AC15 | 충족 | L `GRADE_OPTIONS`, `filterPositions` | U "AC15", UV "AC15 불변식", E "AC15 AC16 AC17" | Grade 없는 포지션 제외 |
| AC16 | 충족 | L `STATUS_OPTIONS` | U "AC16 EX17", E | |
| AC17 | 충족 | L `filterPositions`(&&) | U "AC17 EX18", UV 교집합 불변식, E | |
| AC18 | 충족 | V 필터 묶음 `data-filters` 밖, 결과 `results()`; 기존 app.ts `onInput`/`onChange` → `refreshResults` | E "AC12 AC18"(요소·포커스·커서 유지), E "AC14 AC18", EV "verify AC18" | |
| AC19 | 충족 | V `BRW_COLUMNS` | U "AC19" | |
| AC20 | 충족 | V `rowHtml`(링크, "inv · name", Hold bad 배지/"—", Hold는 data-action 없음) | U "AC20 AC32", E "AC20 AC25 AC27 AC31" | |
| AC21 | 충족 | L `marketCell`, `ddayLabel` | U "AC21", U "AC5 EX20/EX26" | D-n / D+n, D-0 |
| AC22 | 충족 | V Collateral `fmtDec(dec(qty),0) · fmtDec(평가액,0) USD`, Debt `fmtDec(dec(debt),2)` | U "AC22", UV 불변식 | |
| AC23 | 충족 | V `fmtRatio(ltv,1)%` / "—" | U "AC23", U "AC37 EX31"("45.0%") | |
| AC24 | 충족 | L `liqPriceOf`, `liqGapPct`, `roundRatio`(0이면 부호 없음) | U "AC24", "AC24 AC37 EX27"("0.0%"), "AC24 AC29 EX25", UV 불변식 | status 무관 규칙 포함 |
| AC25 | 충족 | V `liqN > 0` → `<br><span class="muted">` | U "AC25", E "AC20 AC25 …" | |
| AC26 | 충족 | V `rate !== undefined && rate !== 0 ? `${rate}%` : '—'` | U "AC26 EX28" | |
| AC27 | 충족 | L `oracleBadge`(Paused > Delayed > Market closed) | U "AC27 AC28 EX21 EX22", E | |
| AC28 | 충족 | L `delayCounted` | U "AC27 AC28", "AC28 feed 없음" | |
| AC29 | 충족 | L `sortGroup`, `sortPositions`(안정 정렬, `cmpRatio`) | U "AC29 EX2", "AC29 6장", "AC37 거리 비교", UV "AC29 불변식" 2건, "EX24", "EX25", "EX31" | 묶음 ①②③, 배열 순서 유지 |
| AC30 | 충족 | V `borrowResultsHtml` 제목, 기존 `table()` 빈 목록 | U "AC30 6장", E "AC10 … EX16", UV 불변식 | |
| AC31 | 충족 | V `hl-bad`/`hl-warn`, LTV `t-bad b`/`t-warn b`; styles.css `tr.hl-bad td`, `.brw-card td.c-ltv.b` | U "AC31", E "AC20 … AC31"(배경색 차이, 굵기 700) | Grade 배지 글자와 함께 표시 |
| AC32 | 충족 | V 링크 `formatHash('position', id)`, 행 `data-action=brw-open`, A `navigate('position', id)` | U "AC20 AC32", E "AC32"(클릭, Tab+Enter, 행 다른 곳 클릭) | |
| AC33 | 충족 | A `BRW_ACTIONS.csv` → `toast('CSV exported')` | U "AC33", E "AC33", EV "verify AC33 AC44 6장"(내려받기 없음) | |
| AC34 | 충족 | V `CARD_TONE`, styles.css `.stat .x.warn/.bad` | U "AC34" | |
| AC35 | 충족 | V `BRW_IDS.q='bq'`, `inv='binv'` | U·E "AC11 AC35 AC43" | |
| AC36 | 충족 | L 계산이 `data.price`만 사용, 오라클 상태는 `oracleBadge`에서만 | U "AC36" | |
| AC37 | 충족 | L `Ratio`(BigInt 유리수), `cmp`(Dec), `sumDec`, `roundRatio`/`roundFixed`(절반 0에서 먼 쪽) | U "AC37 EX31", "AC37 EX23", "AC24 AC37 EX27", "AC37 반올림", "cmpRatio", "거리 비교", UV 불변식·"EX31" | 부동소수 미사용 확인 |
| AC38 | 충족 | 기존 app.ts 메뉴 클릭 시 `ui = {}`, A 필터를 `ui['brw']`에 둠, L `filterFromUi` | U "AC38", E "AC38" | |
| AC39 | 충족 | 기존 `resolveRoute`(registerView `tabs: BRW_TABS`) + `writeHash(...,false)` | U "AC39", E "AC39"(`tab=maturity`, `tab=Nope`) | 대소문자 구분, replace |
| AC40 | 충족 | V 카드 `<button type="button">`, 선택 상태 표시 없음 | U "AC40", E "AC40"(Tab, Enter, Space, All로만 풀림) | |
| AC41 | 충족 | 기존 app.ts `onCompositionStart/End`, `onInput`의 `isComposing` | E "AC41" | |
| AC42 | 충족 | V `clipCell`(title 전체 값), styles.css `.brw-card .clip` | U "AC42", E "AC42"(nowrap·ellipsis·넘침), EV "verify AC42"(Market 칸) | |
| AC43 | 충족 | V `maxlength="500"` | U·E "AC11 AC35 AC43" | |
| AC44 | 충족 | V `borrowHtml` 탭 밖 분기(머리 + `<p class="empty">Not built yet.</p>`) | U "AC2 AC44", E "AC2 AC44", EV "verify AC33 AC44 6장" | |

### 4.1 예시

| 항목 | 판정 | 검증 테스트 |
|---|---|---|
| EX1 | 충족 | U "AC8 EX1", E "AC1 EX1 EX2" |
| EX2 | 충족 | U "AC29 EX2", E "AC1 EX1 EX2" |
| EX3~EX9 | 충족 | U "EX3~EX9"(행 글자 전체), E "AC20 … EX3 EX6 EX7"; EX8 Safe 판정은 U "AC5 BUIDL max 35" |
| EX10 | 충족 | U "AC6 EX10" |
| EX11, EX30 | 충족 | U "AC12 EX11 EX30", E "AC12 AC18 EX11 EX30" |
| EX12 | 충족 | U·E "AC13 EX12" |
| EX13, EX14 | 충족 | U "AC14 EX13", "AC14 AC29 EX14", E "AC14 AC18 EX13 EX14" |
| EX15, EX16 | 충족 | U "AC10 EX15 EX16", U "AC9 EX15", E "AC10 AC9 EX15 EX16" |
| EX17, EX18 | 충족 | U "AC16 EX17", "AC17 EX18", E |
| EX19 | 충족 | U "AC5 EX19" |
| EX20 | 충족 | U "AC5 EX20", UV "EX20" |
| EX21, EX22 | 충족 | U "AC27 AC28 EX21 EX22" |
| EX23 | 충족 | U "AC37 EX23" |
| EX24 | 충족 | U "AC5 AC24 AC29 EX24", UV "EX24" |
| EX25 | 충족 | U "AC24 AC29 EX25", UV "EX25" |
| EX26 | 충족 | U "AC5 EX26" |
| EX27 | 충족 | U "AC24 AC37 EX27" |
| EX28 | 충족 | U "AC26 EX28" |
| EX29 | 충족 | U "AC14 EX29", UV "EX29" |
| EX31 | 충족 | U "AC37 EX31", UV "EX31" |

### 6장 엣지 케이스

| 상황 | 판정 | 구현 / 검증 |
|---|---|---|
| 포지션 없음 | 충족 | U "AC30 6장" |
| 필터 결과 없음 | 충족 | E "AC10 AC9 EX15 EX16"(Normal, No results, 카드 그대로) |
| 특수 문자 입력 | 충족 | `esc()`; U "6장 특수 문자", UV "verify 6장 특수 문자", EV "verify 6장" |
| 앞뒤 공백 | 충족 | `matchText`; U·E EX30 |
| 만기 지난 마켓 | 충족 | U "AC5 EX20" |
| 오라클 정지·지연·장외 | 충족 | U "AC27 AC28", "AC36" |
| 주말·공휴일 | 충족 | `equityOpen`만 사용(L `delayCounted`, `oracleBadge`); U "AC27 AC28 EX21 EX22" |
| 거리 같음 / 청산가 없음 여럿 | 충족 | U "AC29 6장" |
| 평가액 0 · Active · debt>0 | 충족 | U "EX24", "price 0" |
| 계약 밖 입력(참조 없음, 음수, NaN, 소수 6자리 초과, lltv>100 등) | 해당 없음 | 스펙이 범위 밖으로 정함. 구현은 참조 없음에 오류를 던지는 방어만 둠 |
| 정확한 값 비교·한 번 반올림 | 충족 | U "AC37" 계열, UV 불변식 |
| Liquidated · debt>0 | 충족 | U "AC24 AC29 EX25", UV "EX25" |
| lp 역할 | 충족 | 기존 FND-001 라우팅(변경 없음). 이 스펙이 새로 정한 동작 없음 |
| 외부 호출 실패 | 충족 | 외부 호출 없음(diff에 fetch 등 없음) |
| 같은 카드 여러 번 | 충족 | EV "verify AC10 6장" |
| Export CSV 연달아 | 충족 | E "AC33", EV "verify AC33 AC44 6장" |
| 같은 투자자·마켓의 종결·새 포지션 | 충족 | U "6장: 같은 투자자 …" |
| 경계값 부동소수 오차 | 충족 | U "AC37 EX23" |
| 만기일 당일 | 충족 | U "AC5 EX26" |
| 대상 화면 미구현 | 충족 | E "AC32"(Not built yet.), E "AC2 AC44" |
| 탭 값이 세 탭 밖 | 충족 | E "AC39" |
| col·mat 같은 마켓 | 충족 | U·UV EX29 |
| Unregistered 마켓의 포지션 | 충족 | U "AC14 6장" |
| 키보드로 카드·행 | 충족 | E "AC40", E "AC32" |
| 조합 입력 | 충족 | E "AC41" |
| 거리 % -0.05~0 | 충족 | U "AC24 AC37 EX27" |
| 아래 자리가 정확히 5 | 충족 | U "AC37 반올림", "AC37 EX31" |
| rate 0 | 충족 | U "AC26 EX28" |
| 포지션 매우 많음 | 충족 | 페이지 나눔 없이 전체 그림(V `borrowResultsHtml`); 제목 건수 = 행 수는 UV "AC12~AC17 AC30 불변식" |
| 긴 값 | 충족 | E "AC42", EV "verify AC42" |
| 입력 500자 초과 | 충족 | U·E "AC43" |

### 미결 질문 답 (Q1~Q24)

| 질문 | 판정 | 비고 |
|---|---|---|
| Q1 | 충족 | 평가액 0 처리(AC5, AC24, AC29) 반영·검증 |
| Q2 | 충족 | 토스트만(AC33) |
| Q3 | 충족 | AC36 |
| Q4 | 충족 | Maturity Date 필터 없음 |
| Q5 | 충족 | 안정 정렬, 같은 묶음 0 반환(L 200행) |
| Q6 | 충족 | AC38 |
| Q7 | 충족 | EX25 |
| Q8 | 충족 | `equityOpen`만 따름 |
| Q9, Q20, Q23 | 충족 | 정확한 유리수·Dec 계산, 표시 때 한 번 반올림 |
| Q10 | 충족 | `dday`(UTC 날짜 내림 기준) · `matured` |
| Q11 | 충족 | AC2, AC32, AC39 |
| Q12 | 충족 | AC14 |
| Q13 | 충족 | AC40, AC32 |
| Q14 | 충족 | AC18, AC41 |
| Q15 | 충족 | "0.0%" |
| Q16 | 충족 | AC26 |
| Q17 | 충족 | 전체 한 표 |
| Q18 | 충족 | AC42, AC43 |
| Q19 | 충족 | trim |
| Q21 | 충족 | AC44 |
| Q22, Q24 | 충족 | 계약 밖 값 처리 없음(스펙대로) |

### 공통 기준

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | `npm test` 494/494, `npm run e2e` 334/334 |
| B2 | 충족 | `npm run lint` 오류 없음 |
| B3 | 충족 | 기존 동작 변화는 Borrow 화면 제목(AC1이 요구)뿐. 아래 "기존 코드 수정" 참고 |
| B10, B11 | 충족 | E "B10 B11"(400px 문서 가로 스크롤 없음, 1280px 잘림 없음) |
| B12 | 충족 | EV "verify B12", 각 E 테스트의 `errors` 빈 배열 확인 |
| B13 | 충족 | E "AC40", "AC32", "AC12 AC18", EV "verify AC18"(키보드로 선택 상자) |
| B14 | 충족 | EV "verify B14"(라이트·다크 명도 대비 4.5:1) |
| B22 | 충족 | 금액·수량은 Dec/BigInt로 계산(L), Q9 답으로 적용 |

## 인터페이스 불일치

없음. 읽는 필드 이름(`today`, `price`, `oracleDelay`, `oraclePaused`, `equityOpen`, `collat[].a/max/a1/feed`, `markets[].id/col/mat/lltv/status`, `positions[].id/inv/name/hold/mkt/qty/debt/rate/status/liqN`, `GT`)이 5장과 같고, 데이터 필드 추가가 없으며, 화면 주소는 FND-001의 `formatHash('position', id)`와 탭 주소를 그대로 쓴다.

## 스펙 밖 변경

없음.

참고(판정 영향 없음): L `normalizeFilter`는 선택지에 없는 선택 값을 "All"로 본다. 화면의 선택 상자로는 선택지 밖 값을 만들 수 없어 사용자가 볼 수 있는 동작 차이가 없다.

## 기존 코드 수정

| 파일 | 내용 | 동작 변화 |
|---|---|---|
| e2e/dash-001.test.ts | AC17 E9의 Borrow 화면 기대 제목 "Borrow" → "Borrow — Positions" | 테스트 기대값만 변경. 화면 동작 변화는 BRW-001 AC1이 요구한 것 |
| e2e/fnd-001-change.test.ts | AC110 EX48의 `/borrow?tab=Maturity` 기대 제목 변경 | 같음(AC1, AC44) |
| e2e/fnd-001-verify-7.test.ts | AC136의 `/borrow` 기대 제목 변경 | 같음(AC1) |
| e2e/fnd-001-verify.test.ts | B13 AC53, AC19의 기대 제목 변경 | 같음(AC1, AC44) |
| e2e/fnd-001.test.ts | AC16 등에서 `/borrow` 기대 제목 변경, AC22(구현 전 화면은 메뉴 이름 h1)의 대상에서 Borrow 제외 | 같음. Borrow가 구현돼 FND-001 AC22의 조건에서 빠짐 |
| web/styles.css | 파일 끝에 규칙 추가(`button.stat`, `.stat .x.warn/.bad`, `tr.hl-bad td`, `.brw-card …`). 기존 규칙은 고치지 않음 | 없음. `tr.hl-bad`, `.x.warn/.bad`, `button.stat`를 쓰는 다른 화면이 없음(grep 확인) |
| web/app.ts | 파일 끝에 Borrow 등록 코드와 import만 추가. 기존 함수는 고치지 않음 | 없음 |

## 제외 항목 침범

없음. Maturity·Liquidation 본문은 "Not built yet."만, Position Detail은 주소 이동만, 알림 재발송·Repay·Add collateral·Borrow more 버튼 없음, 대기 주문 열 없음, Maturity Date 필터 없음, CSV 파일 생성 없음, 외부 호출 없음.

## 스펙 질문

없음

## 사람 확인 요청

없음. 화면 표시 항목(강조 색, 말줄임, 폭, 명도 대비)은 E2E 테스트가 계산된 스타일로 확인한다.

## 변이 분류 이의

없음. verify-report.md의 "다" 23건을 코드에서 직접 확인했다. `divRatio` 분모는 호출 세 곳 모두 계약 안에서 양수, `mulRatio`는 `b.d = 1`로만 불림, `roundRatio`의 `r.n = 0`은 `roundFixed`가 부호를 붙이지 않음, `group`의 입력은 '-'로 끝나지 않고 '.'로 시작하지 않음, throw 분기는 5.1 계약 안에서 실행되지 않음, 정렬의 `a.d && b.d`는 같은 묶음에서 두 값이 함께 있거나 함께 없음, `GT`에 네 Grade가 모두 있음, `lp`와 `gap`은 함께 있거나 함께 없음, `BRW_UI` 키는 쓰기와 읽기가 같은 상수, 카드가 있는 All 뷰에는 늘 `#bg`가 있음. 결과가 달라지는 입력을 찾지 못했다.

## 검증 agent에게 요청할 사항

없음

## 개발 agent에게 요청할 수정 사항

없음
