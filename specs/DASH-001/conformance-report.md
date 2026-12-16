판정: PASS
회차: 1
차수: 0

# DASH-001 정합 체크 리포트

대조 범위: `git diff main...HEAD -- . ':(exclude)specs'` (10개 파일: web/app.ts, web/lib/dashboard.ts, web/views/dashboard.ts, web/styles.css, test/dash-001*.test.ts 3개, e2e/dash-001*.test.ts 3개)

직접 실행한 명령: `npm test` 218 통과/실패 0, `npm run typecheck` 통과, `npm run lint` 통과, `npm run e2e` 156 통과/실패 0.

## 대조표

구현 위치 약칭: L = web/lib/dashboard.ts, V = web/views/dashboard.ts, CSS = web/styles.css(추가 114-124행), APP = web/app.ts:545-546
테스트 약칭: U = test/dash-001.test.ts, UV = test/dash-001-verify.test.ts, UV2 = test/dash-001-verify-2.test.ts, E = e2e/dash-001.test.ts, EV = e2e/dash-001-verify.test.ts, EV2 = e2e/dash-001-verify-2.test.ts

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | V `dashboardHtml`(pageHead 제목·부제, card 3개 순서) | U "AC1", EV "AC1 AC2 EX1~EX5 B12" | H1 "Dashboard", 부제 문자열, H2 순서 Earn·Borrow·Markets를 HTML과 브라우저에서 비교 |
| AC2 | 충족 | V `card` | U "AC2"(SAMPLE, 빈 데이터), EV 같은 테스트 | 카드마다 버튼 글자 목록이 정확히 ['Open'] |
| AC3 | 충족 | L `dashSummary` earn.tvl(`sumDec`), V `money(…,1)` | U "AC3 AC4 AC5 EX1", "AC3: … 1.15 + 0.2", "AC3 AC5 E4 EX19", UV "AC3: TVL 반올림 경계", 불변식 | "USDC 15.5M", 부동소수 오차가 나는 합에서 정확한 합 반올림 결과 확인 |
| AC4 | 충족 | L earn.depositors | U "EX1", "AC4 AC23 EX22" | 184, 1,184 |
| AC5 | 충족 | L liquidityWarnings `cmp(avail×10, tvl) < 0` | U "AC5 EX17", "AC5: 0.31, 3.1", "AC5: 작으면 센다", "E4 EX19" | 같으면 제외, tvl 0 제외, 부동소수 함정 입력에서 0 |
| AC6 | 충족 | L `isActivePosition` | U "EX2", "EX16", "AC6: status가 Active가 아니면" | 7, debt 0 제외, status 비Active 제외 |
| AC7 | 충족 | L borrowed, V `money(…,0)` | U "EX2", "AC7: 3.3+0.05+0.15", UV "AC7: 반올림 경계" | "USDC 42,955", 정확한 합 한 번 반올림 |
| AC8 | 충족 | L `gradeOf`(정수 비교), V `GRADE_BADGES`, `toneOf`(GT) | U "AC8 EX3"(순서·색조 ok/neu/warn/bad), "EX15", "Max와 같으면 Safe", "정수 비교", UV "AC8 경계 ±0.000001" | 배지 순서·건수·색조·경계 연산자(≥, ≥, >) 모두 확인 |
| AC9 | 충족 | L lpSupplied(`st === 'Active'`) | U "AC9 EX4", "AC9 E3", UV "AC9" | 3,700,000, Matured·Repaid·null 행 sup을 바꿔도 불변, null→Active로 바꾸면 증가 |
| AC10 | 충족 | L `mStatus`, actM | U "EX5", "EX11", "EX26 EX27", "mStatus …" | 5, 만기 경과 시 4 |
| AC11 | 충족 | L `mStatus` Pending 조건 | U "AC11 EX6 EX7", "AC11: type·payload.id 다름", "mStatus …"(Active 마켓은 Pending 아님) | type·status·payload.id·저장 status 조건 각각 확인 |
| AC12 | 충족 | L markets.blocked(actM 기준) | U "AC12 EX8", "AC12: Unregistered·Pending" | Matured·Unregistered·Pending blocked 제외 |
| AC13 | 충족 | L `dday`(UTC 날짜 차), maturing7 | U "EX9 EX10 EX11", "EX25", "EX26 EX27", "EX23", UV "AC13 23:59:59.999" | dday 7 포함, 8·-1·0 제외, UTC 날짜 기준 |
| AC14 | 충족 | L markets.oracle(actM.filter) | U "EX5", "EX12 EX13", "EX14"(정지+지연 겹쳐도 5) | Active 마켓만, 한 번만 |
| AC15 | 충족 | L `oracleIssue` | U "AC15"(진리표 5경우), "EX12 EX13" | 정지 우선, 24/5 장외 지연 제외 |
| AC16 | 충족 | L `oracleIssue`(is245 판정) | U "AC16 E2", "EX14" | NAV 담보 장외 지연 셈 |
| AC17 | 충족 | V `data-nav`, APP(FND-001 `data-nav` 처리·route) | E "AC17 E9"(hash, h1, 선택 탭 All/Markets), "AC17 Enter", EV "E9 AC17", "B13 AC17", U "AC17" | 실제 클릭으로 #/earn, #/borrow(탭 All), #/markets(탭 Markets) 확인 |
| AC18 | 충족 | V(해당 요소 없음) | U "AC18", EV "AC1…"(AC18) | "Needs attention"·표 없음 |
| AC19 | 충족 | L `gradeOf`(오라클 값 미참조) | U "AC19 EX18"(모두 false / 모두 true), UV 불변식 "AC19" | 건수 불변 |
| AC20 | 충족 | V(해당 요소 없음) | U "AC20", EV "AC1…"(AC20) | equityOpen false·true 모두 "Market closed" 없음 |
| AC21 | 충족 | L `gradeOf`(price undefined → L, 평가액 0 → LLTV 비교에서 L) | U "AC21 EX20", "AC21 EX21 E10", UV "AC21 E10 가격 0" | L 건수와 Active positions·Borrowed 포함 확인 |
| AC22 | 충족 | V `DASH_OPEN_IDS`(dash-open-earn/borrow/markets) | U "AC22", EV "E7"(id 목록) | 서로 다른 id, 데이터 바꿔도 동일 |
| AC23 | 충족 | V `int` = fmt(n,0) | U "AC4 AC23 EX22", "AC23"(Active positions, Grade n, Active markets, blocked, oracle), UV "AC23"(Depositors, Liquidity warnings, Pending, Maturing) | 대상 정수 값 전부 천 단위 구분 확인 |
| AC24 | 충족 | CSS `.dash-cards` 1열 기본 | E "AC24 AC28" 400px, EV "R9" 320px | 위쪽 끝 ≥ 앞 카드 아래쪽 끝, 문서 가로 스크롤 없음 |
| AC25 | 충족 | V `row`(모든 값 같은 마크업), 배지는 Grade만 | U "AC25", EV "AC1…"(배지 4개) | 0 아닌 경고 값이 Depositors와 같은 마크업, 배지 4개 |
| AC26 | 충족 | L `matured`, `mStatus`, `gradeOf` | U "AC26 EX23"(blocked·oracle 조건도 함께), "EX24", "EX26 EX27", UV "AC26" | 만기 경과 마켓 4개 값 제외, 포지션 L, 00:00 직전 Active |
| AC27 | 충족 | CSS `@media (min-width:768px)` 3열 | E "AC27" 768px·1280px, EV "R9" 2560px | 위쪽 끝 같음, 왼쪽 끝 ≥ 앞 카드 오른쪽 끝, 가로 스크롤 없음 |
| AC28 | 충족 | CSS | E "AC24 AC28" 767px | 1열 |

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
| EX23 | 충족 | U "AC26 EX23"(Active 4, Maturing 0, Grade S3 N0 C1 L3) |
| EX24 | 충족 | U "AC26 EX24" |
| EX25 | 충족 | U "AC13 EX25" |
| EX26, EX27 | 충족 | U "AC26 EX26 EX27" |

### 엣지 케이스

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| E1 | 충족 | L `dashSummary`(빈 배열·빈 객체 처리) | U "E1" | 기대 문자열 12개 모두 비교 |
| E2 | 충족 | L `oracleIssue`(`c.feed === '24/5'`) | U "AC16 E2"(SAMPLE의 feed 없는 ACRED·BUIDL) | 장외에도 지연 셈 |
| E3 | 충족 | L lpSupplied | U "AC9 E3" | null 행 미포함 |
| E4 | 충족 | L liquidityWarnings, tvl 합 | U "AC3 AC5 E4 EX19" | |
| E5 | 충족 | 처리 규칙 없음(L는 계약 밖 입력에 별도 규칙을 두지 않음) | UV2 "E5" 2개(SAMPLE·createState().data가 계약 안) | 스펙 기대 동작이 "처리 규칙을 두지 않는다"이며 구현에 형식 이탈 보정 규칙이 없다 |
| E6 | 충족 | FND-001 route(lp 역할 차단) | EV "E6" | lp 역할에서 Dashboard 열리지 않고 메뉴에 없음 |
| E7 | 충족 | V(역할 분기 없음) | EV "E7", UV "E7" | ops·appr·co 수치·버튼 동일 |
| E8 | 충족 | 외부 호출 없음 | EV2 "E8", UV2 "E8" | 요청이 로컬 정적 파일뿐, 네트워크 API 0회 |
| E9 | 충족 | V `data-nav` | E "AC17 E9", EV "E9 AC17"(연속 두 번 클릭, 복귀 후 수치 동일) | |
| E10 | 충족 | L `gradeOf` | U "AC21 EX21 E10", UV "AC21 E10" | 오류 없이 L |

### 공통 기준(specs/_baseline.md)

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | `npm test` 218 통과, `npm run e2e` 156 통과(직접 실행) |
| B2 | 충족 | `npm run lint`, `npm run typecheck` 통과(직접 실행) |
| B3 | 충족 | 기존 파일 변경은 web/app.ts 2줄 추가(import, registerView)와 styles.css 새 규칙 추가뿐. 기존 테스트 파일 수정 없음 |
| B10 | 충족 | EV "B10"(1280px 카드 안 잘림·가로 스크롤 없음) |
| B11 | 충족 | E "AC24 AC28" 400px, EV "R9" 320px |
| B12 | 충족 | E·EV 각 테스트의 `errors` 빈 배열 확인 |
| B13 | 충족 | EV "B13 AC17"(Tab, Enter, Space) |
| B14 | 충족 | EV "B14" 라이트·다크 |
| B20, B21 | 해당 없음 | API 없음 |
| B22 | 충족 | L 금액·비율 경계를 BigInt 십진 값으로 계산(Q6 답변으로 적용). U "AC3 …1.15+0.2", "AC5 0.31·3.1", "AC7 3.3+…", "AC8 정수 비교", UV 불변식 |

### 미결 질문 답변

| 항목 | 판정 | 반영 확인 |
|---|---|---|
| Q1 | 충족 | E5 행 참조 |
| Q2 | 충족 | AC19 |
| Q3 | 충족 | AC20 |
| Q4 | 충족 | AC5, E4 |
| Q5 | 충족 | AC15(데이터 값 그대로, 주말·공휴일 규칙 없음) |
| Q6 | 충족 | AC3, AC5, AC7, AC8, AC9, B22 |
| Q7 | 충족 | AC21 |
| Q8 | 충족 | AC17(FND-001 route 존재, E2E 확인) |
| Q9 | 충족 | AC22 |
| Q10 | 충족 | AC23 |
| Q11 | 충족 | AC13, AC26 |
| Q12 | 충족 | AC24, AC25 |
| Q13 | 충족 | AC27, AC28 |

## 인터페이스 불일치

없음. API·스키마·이벤트 변경 없음. `DashData`가 읽는 필드 이름은 5장 표와 같다. 화면 이름 `dashboard`(APP `registerView('dashboard', …)`), 이동 대상 `earn`, `borrow`, `markets`(V `data-nav`)가 5장과 같다.

## 스펙 밖 변경

없음. web/styles.css의 `.kv`, `.kv-row`, `.grades` 규칙은 Dashboard 카드에서만 쓰이고(다른 web 파일에서 사용처 없음) R9 배치를 위한 것이다.

## 기존 코드 수정

- web/app.ts: import 1줄과 `registerView('dashboard', …)` 1줄 추가. 기존 함수 수정 없음. 동작 변화: dashboard 화면 자리에 Dashboard 내용이 그려짐(스펙이 요구한 변경).

기존 함수나 기존 테스트 수정은 없다.

## 제외 항목 침범

없음. Needs attention, 'Market closed', 주말·공휴일 규칙, 메뉴 화면 내용, 화면 틀·메뉴·주소·역할 전환·공통 부품, 백엔드 연동 모두 구현되지 않았다. 공통 계산 함수에 대해서는 아래 스펙 질문 1 참조.

## 스펙 질문

1. 범위 "제외"의 "공통 계산 함수의 정의(FND-001과 공통 문서 8장)"와 구현의 관계: FND-001과 기존 코드에 `dday`, `mStatus`, `gradeOf`, `oracleIssue`가 없어 구현이 web/lib/dashboard.ts에 같은 이름으로 따로 정의했다(Q11 날짜 기준, Q6 정수 비교, Q7 처리 포함). AC 충족에 필요한 계산이라 침범으로 보지 않았다. 다른 스펙(BRW-001, MKT-001 등)이 같은 함수를 쓸 때 이 모듈을 공통으로 옮길지, 어느 스펙이 정의를 맡을지 정해야 한다.
2. 음수 금액·수량(`tvl`, `avail`, `qty`, `price`, `sup`, `dapN` 등의 음수)이 5.1 입력 계약 안인지 밖인지: 5.1의 "계약 밖" 목록에는 오라클 키 누락과 참조 누락만 있고 음수는 없다. AC3 등은 "어떤 데이터든"이라 적혀 있다. 아래 변이 분류 이의의 근거다.
3. verify-report.md 스펙 질문 1~5(3열 좁은 카드의 줄바꿈, 창 폭 변경 시 재배치 기준, 소수 6자리 초과 입력, 오라클 값 true만 참으로 봄, 2^53 초과 금액 표시)는 스펙이 정하지 않은 동작이다. 판정에 반영하지 않았다.

## 사람 확인 요청

없음. 화면 배치·대비·키보드 항목은 E2E로 확인됐다.

## 변이 분류 이의

verify-report.md "다" B표의 음수 관련 변이는 어떤 입력에서 결과가 달라진다. 달라지는 결과(음수 입력의 표시·비교)는 스펙이 정하지 않은 동작이므로(스펙 질문 2) 맞는 분류는 "나"다. 판정에는 반영하지 않는다.

| 변이 위치 | 결과가 달라지는 입력 | 맞는 분류 |
|---|---|---|
| web/lib/dashboard.ts:38:16 `match[1] && ''` | SAMPLE에서 VLT-001 `tvl` -20: 원래 TVL "USDC -16.9M", 변이 시 부호를 잃어 "USDC 23.1M". `avail` -0.5면 Liquidity warnings 판정도 바뀜 | 나 |
| web/lib/dashboard.ts:48:15 `sign === '-'` → false | 위와 같음 | 나 |
| web/lib/dashboard.ts:48:30 `-m` → `+m` | 위와 같음 | 나 |
| web/lib/dashboard.ts:81:15 `neg = false` | VLT-001 `tvl` -20: 반올림 문자열에서 음수 처리가 달라짐 | 나 |
| web/lib/dashboard.ts:82:19 `-a.m` → `+a.m` | 위와 같음 | 나 |
| web/lib/dashboard.ts:92:10 `neg && …` → false | tvl 합 -16.9: "-16.9" 대신 "16.9" | 나 |
| web/lib/dashboard.ts:92:17 `abs !== 0n` → true | tvl 합 -0.04: 원래 "0.0", 변이 시 "-0.0" | 나 |
| web/lib/dashboard.ts:92:17 `abs !== 0n` → `abs === 0n` | tvl 합 -16.9: "-" 누락 | 나 |
| web/lib/dashboard.ts:92:30 `` `-${body}` `` → `` `` `` | tvl 합 -16.9: 빈 문자열 | 나 |

나머지 "다" 변이(A표 11건, B표의 35·37·137·139행 8건)는 코드에서 직접 확인했다. 계약 안 입력에서 결과가 같고, 137·139행은 E5(5.1 계약 밖)에서만 실행되며 변이 후에도 예외로 끝나 결과가 같다. 이의 없음.

## 검증 agent에게 요청할 사항

없음

## 개발 agent에게 요청할 수정 사항

없음
