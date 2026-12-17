판정: PASS
회차: 1
차수: 2

# DASH-001 정합 체크 리포트

대조 기준: 보강 차수 2의 spec.md 전체(AC1~AC35, EX1~EX30, E1~E13, Q1~Q23, 공통 기준). 이전 차수 리포트를 이어 쓰지 않고 새 스펙 전체로 다시 대조했다.
대조 범위: `git diff main...HEAD -- . ':(exclude)specs'` (15개 파일: web/app.ts, web/lib/dashboard.ts, web/views/dashboard.ts, web/styles.css, test/dash-001*.test.ts 5개, e2e/dash-001*.test.ts 6개). 차수 1 정합 체크(352a6bc) 뒤 바뀐 파일은 e2e/dash-001-change.test.ts(AC35 테스트 추가, AC29 검사를 `wrapCheck`로 분리하고 Grade 배지 줄의 한 줄 폭을 배지 폭과 간격으로 재도록 바꿈)와 새 파일 e2e/dash-001-verify-4.test.ts뿐이고 web/ 제품 코드는 바뀌지 않았다. 제품 코드는 이번에 다시 직접 읽었다.

직접 실행한 명령: `npm test` 239 통과/실패 0, `npm run typecheck` 통과, `npm run lint` 통과, `npm run e2e` 167 통과/실패 0.

## 대조표

구현 위치 약칭: L = web/lib/dashboard.ts, V = web/views/dashboard.ts, CSS = web/styles.css(추가 114-124행), APP = web/app.ts:545-546(`registerView('dashboard', …)`)
테스트 약칭: U = test/dash-001.test.ts, UC = test/dash-001-change.test.ts, UV = test/dash-001-verify.test.ts, UV2 = test/dash-001-verify-2.test.ts, UV3 = test/dash-001-verify-3.test.ts, E = e2e/dash-001.test.ts, EC = e2e/dash-001-change.test.ts, EV = e2e/dash-001-verify.test.ts, EV2 = e2e/dash-001-verify-2.test.ts, EV3 = e2e/dash-001-verify-3.test.ts, EV4 = e2e/dash-001-verify-4.test.ts

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | V `dashboardHtml`(pageHead 제목·부제, card 3개) | U "AC1", EV "AC1 AC2 EX1~EX5 B12" | H1, 부제, H2 순서를 HTML과 브라우저에서 비교 |
| AC2 | 충족 | V `card` | U "AC2", EV | 카드마다 버튼 글자 목록이 ['Open'] |
| AC3 | 충족 | L `dashSummary` earn.tvl(`sumDec`), V `money(…,1)` | U "AC3 AC4 AC5 EX1", "AC3: 1.15 + 0.2", UV "AC3: TVL 반올림 경계", UV3 "AC3 AC33" | 정확한 합을 표시할 때 한 번 반올림. 구현은 최소 단위 정수 대신 정확한 십진 값(BigInt × 10^-e)이지만 계약 안 입력(소수 12자리 이내)에서 최소 단위 정수 합과 같은 값이다 |
| AC4 | 충족 | L earn.depositors | U "EX1", "AC4 AC23 EX22" | 184, "1,184" |
| AC5 | 충족 | L liquidityWarnings `cmp(avail×10, tvl) < 0` | U "AC5 EX17", "AC5: 0.31, 3.1", "AC5: 작으면 센다", "E4 EX19", UV3 "AC5 AC33" | 같으면 제외, tvl 0 제외, 12자리 경계 |
| AC6 | 충족 | L `isActivePosition` | U "EX2", "EX16", "AC6: status…", UC "EX28" | status·debt 조건 |
| AC7 | 충족 | L borrowed, V `money(…,0)` | U "EX2", "AC7: 3.3+0.05+0.15", UV "AC7", UC "AC33", UV3 "AC7 AC33" | "USDC 42,955", 한 번 반올림 |
| AC8 | 충족 | L `gradeOf`(≥ LLTV, ≥ a1, > max), V `GRADE_BADGES`, `toneOf`(GT) | U "AC8 EX3"(순서·색조), "EX15", "Max와 같으면 Safe", "정수 비교", UV "AC8 경계 ±0.000001" | 배지 순서, 건수, 색조, 경계 연산자 |
| AC9 | 충족 | L lpSupplied(`st === 'Active'`) | U "AC9 EX4", "AC9 E3", UV "AC9", UC "AC33: sup" | Active 행만 합산 |
| AC10 | 충족 | L `mStatus`, actM | U "EX5", "EX11", "EX26 EX27", "mStatus" | |
| AC11 | 충족 | L `mStatus` Pending 조건 | U "AC11 EX6 EX7", "AC11: type·payload.id" | type·status·payload.id·저장 status 각각 |
| AC12 | 충족 | L markets.blocked(actM 기준) | U "AC12 EX8", "AC12: Unregistered·Pending" | |
| AC13 | 충족 | L `dday`(UTC 날짜 차), maturing7(actM은 dday ≥ 1이라 ≤ 7만 비교) | U "EX9 EX10 EX11", "EX25", "EX26 EX27", "EX23", UV "AC13" | |
| AC14 | 충족 | L markets.oracle | U "EX5", "EX12 EX13", "EX14" | Active 마켓만, 한 번만 |
| AC15 | 충족 | L `oracleIssue` | U "AC15"(진리표), "EX12 EX13" | 정지 우선, 24/5 장외 지연 제외 |
| AC16 | 충족 | L `oracleIssue`(is245) | U "AC16 E2", "EX14" | |
| AC17 | 충족 | V `data-nav`, APP·FND-001 route(`resolveTab`) | E "AC17 E9"(hash, h1, 선택 탭 All/Markets), "AC17 Enter", EV "E9 AC17", "B13 AC17", U "AC17" | 실제 클릭으로 이동과 탭 확인 |
| AC18 | 충족 | V(요소 없음) | U "AC18", EV | |
| AC19 | 충족 | L `gradeOf`(오라클 값 미참조) | U "AC19 EX18", UV 불변식 "AC19" | |
| AC20 | 충족 | V(요소 없음) | U "AC20", EV | |
| AC21 | 충족 | L `gradeOf`(price undefined → L, 평가액 0 → LLTV 비교 L) | U "AC21 EX20", "AC21 EX21 E10", UV "AC21 E10" | Active positions·Borrowed 포함 확인 |
| AC22 | 충족 | V `DASH_OPEN_IDS`(dash-open-earn/borrow/markets) | U "AC22", EV "E7" | |
| AC23 | 충족 | V `int` = fmt(n,0) | U "AC4 AC23 EX22", "AC23", UV "AC23" | 대상 정수 값 전부 |
| AC24 | 충족 | CSS `.dash-cards` 기본 1열 | E "AC24 AC28"(400px), EV "R9", EV3 "B11 AC24" | |
| AC25 | 충족 | V `row`, 배지는 Grade만 | U "AC25", EV | |
| AC26 | 충족 | L `matured`, `mStatus`, `gradeOf` | U "AC26 EX23", "EX24", "EX26 EX27", UV "AC26" | |
| AC27 | 충족 | CSS `@media (min-width:768px)` | E "AC27"(768, 1280px), EV "R9" | |
| AC28 | 충족 | CSS | E "AC24 AC28"(767px) | |
| AC29 | 충족 | CSS `repeat(3,minmax(0,1fr))`, `.kv-row` flex-wrap, `.k`·`.v` overflow-wrap:anywhere, `.grades` flex-wrap | EC "AC29"(값 줄: 값이 다음 줄, 말줄임·카드 안 스크롤·카드 밖 글자 없음, 폭 같음), EV3 "AC29 AC8"(배지 줄 여러 줄, 카드 안) | 값 줄과 배지 줄 모두 직접 측정 |
| AC30 | 충족 | CSS 미디어 쿼리(뷰포트 기준) | EC "AC30" 두 개 | 다시 그리지 않은 표식을 둔 채 1280→400→1280 배치 확인. 767.5px은 Chrome이 만들 수 없어 3열 규칙이 `(min-width: 768px)` 하나뿐임을 CSSOM으로 확인했고, 이 미디어 쿼리는 767.5px에서 거짓이므로 1열이다. 767·768px 실제 배치도 확인 |
| AC31 | 충족 | CSS `.dash-cards{gap:16px}` | EC "AC31" | 400px 세로, 1280px 가로 간격 16px ±0.5 |
| AC32 | 충족 | V `card`, `row` | UC "AC32" 두 개 | section·class·data-card 순서, kv-row 12줄 |
| AC33 | 충족 | L `dec`·`sumDec`·`cmp`, `isActivePosition` | UC "EX28", "AC33" 세 개, UV3 불변식과 고정 입력 | 최소 단위 1 포지션 Active, 6·12자리 값을 자르지 않고 합산·비교 |
| AC34 | 충족 | L `gradeOf`(`mul`·`cmp`, 문자열 표기 기반 `dec`) | UC "EX29", "EX30", "AC34" 두 개, UV3 불변식(BigInt 유리수 계산과 비교), 고정 입력(지수 표기 포함) | 부동소수 곱 오차 경계에서 정확한 결과 |
| AC35 | 충족 | CSS `.kv-row`(flex-wrap), `.kv-row .k`·`.kv-row .v`(overflow-wrap:anywhere), `.kv-row .grades`(flex-wrap), `.dash-card{min-width:0}`, 1열 `grid-template-columns:minmax(0,1fr)`. 이 규칙들은 미디어 쿼리 밖에 있어 1열과 3열에 같이 적용된다 | EC "AC35"(400px 1열, 긴 값·배지 줄이 라벨 아래로 내려감, 카드 안 가로 스크롤·말줄임·카드 밖 글자 없음, 배지 4개 카드 안, 배지 글자 그대로, 본문 가로 스크롤 없음), EV4 "AC35 AC8 AC23"(배지 줄 자체가 카드 안쪽 폭보다 길 때 배지끼리 여러 줄, 네 배지 카드 안), EV4 "AC35 E12"(공백 없는 숫자 덩어리 값이 여러 줄로 줄바꿈, 글자 전부 보임) | 기대 결과의 각 조건(줄바꿈, 값이 다음 줄, 말줄임·카드 안 스크롤 없음, 모든 글자 보임, 카드 오른쪽 끝을 넘지 않음, 본문 가로 스크롤 없음)을 400px 실제 브라우저에서 측정한다 |

### 4.1 예시

| 항목 | 판정 | 검증 테스트 |
|---|---|---|
| EX1 | 충족 | U "AC3 AC4 AC5 EX1", EV |
| EX2 | 충족 | U "AC6 AC7 EX2", EV |
| EX3 | 충족 | U "AC8 EX3", EV |
| EX4 | 충족 | U "AC9 EX4", EV |
| EX5 | 충족 | U "AC10~AC14 EX5", EV |
| EX6, EX7 | 충족 | U "AC11 EX6 EX7" |
| EX8 | 충족 | U "AC12 EX8" |
| EX9, EX10, EX11 | 충족 | U "AC13 EX9 EX10 EX11" |
| EX12, EX13 | 충족 | U "AC14 EX12 EX13" |
| EX14 | 충족 | U "AC14 AC16 EX14" |
| EX15 | 충족 | U "AC8 EX15" |
| EX16 | 충족 | U "AC6 AC7 AC8 EX16" |
| EX17 | 충족 | U "AC5 EX17" |
| EX18 | 충족 | U "AC19 EX18" |
| EX19 | 충족 | U "AC3 AC5 E4 EX19" |
| EX20 | 충족 | U "AC21 EX20" |
| EX21 | 충족 | U "AC21 EX21 E10" |
| EX22 | 충족 | U "AC4 AC23 EX22" |
| EX23 | 충족 | U "AC26 EX23" |
| EX24 | 충족 | U "AC26 EX24" |
| EX25 | 충족 | U "AC13 EX25" |
| EX26, EX27 | 충족 | U "AC26 EX26 EX27" |
| EX28 | 충족 | UC "AC6 AC7 AC33 EX28"(7, "USDC 41,955", S3 N0 C3 L1) |
| EX29 | 충족 | UC "AC8 AC34 EX29"(Safe, S3 N0 C3 L1) |
| EX30 | 충족 | UC "AC8 AC34 EX30"(Liquidatable, S2 N0 C3 L2) |

### 엣지 케이스

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| E1 | 충족 | L `dashSummary` | U "E1" | 모든 값 기대대로 |
| E2 | 충족 | L `oracleIssue`(feed === '24/5'만 주식) | U "AC16 E2" | |
| E3 | 충족 | L lpSupplied | U "AC9 E3" | |
| E4 | 충족 | L liquidityWarnings, sumDec | U "AC3 AC5 E4 EX19" | |
| E5 | 충족 | 처리 규칙 없음(계약 밖) | UV2 "E5" 두 개(앞단 데이터가 계약 안) | 스펙대로 화면 규칙 없음 |
| E6 | 충족 | FND-001 역할 차단(변경 없음) | EV "E6" | lp 역할에 Dashboard 안 보임 |
| E7 | 충족 | V(역할 분기 없음) | EV "E7", UV "E7" | |
| E8 | 충족 | 외부 호출 없음 | UV2 "E8" 두 개, EV2 "E8" | |
| E9 | 충족 | V `data-nav` | EC "E9", EV "E9 AC17" | 연달아 눌러도 같은 대상, 돌아오면 수치 같음 |
| E10 | 충족 | L `gradeOf` | U "AC21 EX21 E10", UV "AC21 E10" | |
| E11 | 충족 | 처리 규칙 없음(계약 밖) | UC "E11"(앞단 데이터에 음수 없음) | 스펙이 표시를 정하지 않음 |
| E12 | 충족 | V `money`(`roundFixed` 뒤 `fmt`), 상한 없음 | UC "E12", EV3 "B10" | |
| E13 | 충족 | 처리 규칙 없음(계약 밖) | UC "E13"(앞단 데이터 자릿수 이내) | |

### 공통 기준

| 항목 | 판정 | 검증 |
|---|---|---|
| B1 | 충족 | `npm test` 239, `npm run e2e` 164 모두 통과 |
| B2 | 충족 | `npm run lint`, `npm run typecheck` 통과 |
| B3 | 충족 | diff에서 기존 함수·기존 테스트 수정 없음(app.ts는 import 1줄과 registerView 1줄 추가) |
| B10 | 충족 | EV "B10", EV3 "B10" |
| B11 | 충족 | E "AC24 AC28", EV3 "B11 AC24", EC "AC35", EV4 두 개(긴 데이터) |
| B12 | 충족 | EV "AC1 AC2 EX1~EX5 B12", 각 E2E의 errors 검사 |
| B13 | 충족 | EV "B13 AC17"(Tab, Enter, Space) |
| B14 | 충족 | EV "B14" 라이트·다크 |
| B20~B22 | 해당 없음(B22는 Q6 답변으로 화면 계산에 적용, AC3·AC5·AC7·AC8·AC9에서 충족) | |

### 미결 질문 답변

| 항목 | 판정 | 근거 |
|---|---|---|
| Q1 | 충족 | 형식 이탈 처리 규칙 없음(E5) |
| Q2 | 충족 | AC19 |
| Q3 | 충족 | AC20 |
| Q4 | 충족 | AC5, E4 |
| Q5 | 충족 | AC15, 주말·공휴일 규칙 없음 |
| Q6 | 충족 | AC3, AC5, AC7, AC8, AC9 |
| Q7 | 충족 | AC21 (LTV·청산가 칸은 Dashboard에 없음) |
| Q8 | 충족 | AC17 (FND-001 route 존재, E2E 확인) |
| Q9 | 충족 | AC22 (id는 dev-notes에 기록) |
| Q10 | 충족 | AC23 |
| Q11 | 충족 | AC13, AC26 |
| Q12, Q13 | 충족 | AC24, AC25, AC27, AC28 |
| Q14 | 충족 | E9 |
| Q15 | 충족 | AC29 |
| Q16 | 충족 | AC30 |
| Q17 | 충족 | AC31, AC32 |
| Q18 | 충족 | AC33, E13 |
| Q19 | 충족 | E11 |
| Q20 | 충족 | E12 |
| Q21 | 충족 | 계산 함수가 web/lib/dashboard.ts에 같은 이름으로 있음 |
| Q22 | 충족 | AC34 |
| Q23 | 충족 | AC35, R9(1열과 3열 모두 줄바꿈) |

## 인터페이스 불일치

없음. API·스키마·이벤트 변경 없음, 데이터 필드 추가 없음(`DashData`는 5장 표의 필드 이름 그대로 읽는다). 화면 이름 `dashboard`, 이동 대상 `earn`·`borrow`·`markets`, 5.2 HTML 구조가 스펙과 같다.

## 스펙 밖 변경

없음

## 기존 코드 수정

없음. web/app.ts는 추가만 있다(import 1줄, `registerView('dashboard', …)` 1줄). web/styles.css도 새 규칙 추가만 있고 기존 규칙은 바뀌지 않았다(`.kv`, `.kv-row`는 main에 없던 클래스). 기존 테스트 파일 수정 없음.

## 제외 항목 침범

없음. Needs attention, Market closed, 주말·공휴일 규칙, 각 메뉴 화면 내용, FND-001 영역, 음수·초과 자릿수 입력 처리 규칙, 외부 호출 모두 구현에 없다.

## 스펙 질문

없음. 기록만 남긴다(판정에 영향 없음).
- AC3·AC7·AC9의 "USDC 최소 단위 정수로 계산"을 구현은 정확한 십진 값 계산으로 한다. 계약 안 입력에서 결과가 같아 질문으로 올리지 않는다.
- 0. 검토 요약 "사람이 다시 볼 것"의 Q18 해석(tvl·avail 12자리)은 스펙 작성 쪽 확인 사항이다. 구현은 현재 문구를 따른다.

## 사람 확인 요청

없음

## 변이 분류 이의

없음. verify-report.md(차수 2)의 "다" 28건을 코드에서 직접 확인했다. 제품 코드가 차수 1과 같아 위치와 내용도 같다.
- A 11건(36행 `^`·`$`, 38·39·41행 `??` 기본값, 44행 `e <= 0`, 81행 `<= 0n`, 83행 `<`, views 18·23행): 어떤 입력에서도 결과가 같다.
- B 17건(35·37·38·48·81·82·92·137·139행): 결과가 달라지는 입력은 유한하지 않은 수, 음수 금액·수량, 가리키는 마켓·담보가 없는 경우뿐이다. 스펙이 5.1, E5, E11(Q1, Q19 답변)에서 이 입력들을 계약 밖으로 두고 화면 동작을 정하지 않기로 이미 답했다. 정해야 할 남은 질문이 없어 "나"로 옮길 이유가 없다.

## 검증 agent에게 요청할 사항

없음

## 개발 agent에게 요청할 수정 사항

없음
