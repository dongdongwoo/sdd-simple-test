# DASH-001: Dashboard — Earn · Borrow · Markets 요약

- 상태: 승인
- 기획 문서: docs/planning/dash-dashboard.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 9개, AC 35개, 예시 30행, 미결 질문 23개(답이 없는 질문 없음)
- 추정 항목: 없음
- 기획 문서 안에서 서로 다른 곳
  - 공통 문서 9장 P0 "오라클 지연 시 마지막 Grade 유지"와 공통 문서 8장 `gradeOf` 코드(지연과 무관하게 현재 가격으로 계산)가 다르다. Q2 답변(현재 저장 가격으로 계산)으로 정해 AC19에 반영했다.
  - 공통 문서 9장 P0 "장외는 'Market closed' 표시(Dashboard · 등록 검증 공통)"가 있으나 이 기획 문서의 1단계 화면과 프로토타입 `vDash`에는 해당 표시가 없다. Q3 답변(1단계에서 보이지 않음)으로 정해 R8, AC20에 반영했다.
  - 공통 문서 3장은 Dashboard의 화면 이름을 `dashboard`, 이동 대상을 `borrow (탭 All)`, `markets (탭 Markets)`로 정하지만 현재 코드(`web/app.js`)에는 `dashboard`, `earn`, `borrow` 화면 키가 없고 FND-001 스펙도 아직 없다. Q8 답변(FND-001 구현 뒤 AC17 확인)으로 정했다.
- 답변 반영에서 본문에 옮기지 않은 부분
  - Q2 답변의 "오라클 지연 배지를 함께 보인다"와 "Maturity · Liquidation 뷰에도 All 뷰와 같은 배지"는 Borrow 화면의 포지션 목록 뷰에 대한 것이다. Dashboard에는 포지션 행이 없어 반영하지 않았다(BRW-001 범위).
  - Q7 답변의 "LTV · 청산가 칸은 '—'"는 Dashboard에 해당 칸이 없어 반영하지 않았다.
  - Q21 답변은 계산 함수를 이 스펙의 모듈에 따로 둔다는 현재 구현을 확정할 뿐, 다른 스펙(BRW-001, MKT-001 등)이 쓸 때 공통 모듈로 옮길지는 정하지 않았다. 이 스펙에는 옮기는 일을 적지 않았다.
- 사람이 다시 볼 것
  - Q1 답변은 형식 이탈 처리를 이 화면 범위 밖으로 두지만, Q7 답변은 `price`에 담보 키가 없는 경우의 처리(Liquidatable)를 정한다. 더 구체적인 Q7을 따라 5.1에서 이 경우를 계약 안의 정상 형태로 옮겼다(AC21, E10).
  - Q18 답변(바뀐 답)은 "소수 6자리를 넘는 금액 입력"을 계약 밖으로 둔다. 백만 USDC 단위인 `tvl`·`avail`은 Q18 질문의 정의(USDC 최소 단위, 백만 단위는 12자리)대로 소수 12자리까지를 계약 안으로 적었다(4장 용어, 5.1, E13). 필드 값 자체의 소수 6자리로 읽어야 한다면 고쳐 달라.
- 검토 반영(spec-review.md, spec-review-2.md)
  - EX17은 프로토타입 식으로 계산하면 0.31 ÷ 3.1이 부동소수 오차로 0.1보다 작아 기대값이 갈렸다. 입력을 두 계산 방식 모두 정확히 0.1이 되는 값(0.25 ÷ 2.5)으로 바꿨고, 계산 방식은 Q6 답변(정수 비교 `avail × 10 < tvl`)으로 정했다.
  - AC8 Normal 배지 색조의 근거는 공통 문서 8장 `GT`뿐이다. 프로토타입은 Normal에 색조 인자를 넘기지 않고(`B()` 기본값), `B()`의 기본 색조는 기획 문서에 없어 `neu`와 같은지 확인할 수 없다. 근거 칸을 나눠 적었다.
- 범위에서 뺀 것
  - Needs attention 목록(처리 필요 7유형): 기획서가 2단계로 표시(`p2`, `T2`), 공통 문서 2장 "2단계로 미룬 것"에 있음. 공통 문서 9장 P1 "Dashboard 처리 필요 7유형 집계"도 같은 이유로 뺐다.
  - 'Market closed' 표시: Q3 답변(1단계 화면에 없는 요소라 2단계).
  - 음수 금액·수량 입력의 표시: Q19 답변(입력 계약 밖, 앞단이 막는다).
  - USDC 최소 단위보다 자릿수가 많은 금액 입력의 처리: Q18 답변(입력 계약 밖, 앞단이 막는다).
  - 주말·공휴일 오라클 처리 규칙: Q5 답변(결정 대기, 그 전까지 데이터 값을 그대로 쓴다).
  - 각 메뉴 화면(Earn, Borrow, Markets)의 내용: 기획 문서 "이번 범위에서 빼는 것". EARN-001, BRW-001, MKT-001이 맡는다.
  - 화면 틀, 메뉴, 화면 주소, 역할 전환, 공통 부품(카드, 배지, 버튼, 페이지 머리): FND-001이 제공한다.

## 1. 목적

운영자가 Dashboard 한 화면에서 Earn 볼트, Borrow 포지션, Markets의 핵심 수치를 확인하고 [Open]으로 해당 메뉴로 이동하게 한다.

## 2. 범위

### 포함

- Dashboard 화면의 제목, 부제, Earn · Borrow · Markets 요약 카드 3개와 각 카드의 수치
- 각 카드의 [Open] 버튼으로 해당 메뉴 화면 이동(이동 연결만)
- 오라클 지연 · 정지 집계 규칙(주식 피드는 장외에 지연으로 세지 않음)
- 계산 함수 `dday`, `mStatus`, `gradeOf`, `oracleIssue`의 정의. 이 화면의 계산 모듈(`web/lib/dashboard.ts`)에 같은 이름으로 따로 둔다(Q6, Q7, Q11 규칙 포함, Q21 답변)

### 제외

- Needs attention 목록(2단계)
- 'Market closed' 표시(2단계, Q3)
- 주말·공휴일 오라클 처리 규칙(결정 대기, Q5. 결정 전까지 데이터 값을 그대로 쓴다)
- Earn, Borrow, Markets 메뉴 화면의 내용
- 화면 틀, 메뉴, 화면 주소, 역할 전환, 공통 부품(FND-001)
- 음수 금액·수량 입력의 표시 규칙(입력 계약 밖, Q19)
- USDC 최소 단위보다 자릿수가 많은 금액 입력의 처리(입력 계약 밖, Q18)
- 실제 백엔드 연동과 체인 조회(공통 문서 7장)

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | Dashboard 화면은 제목 "Dashboard", 부제 "Earn · Borrow · Markets", 그리고 Earn, Borrow, Markets 순서의 카드 3개를 보인다. 각 카드는 제목(H2)과 [Open] 버튼을 가진다 | [기획] 1단계 화면 DASH, 프로토타입 `vDash` |
| R2 | Earn 카드는 TVL, Depositors, Liquidity warnings를 보인다 | [기획] 화면 설명 A "TVL · 예치자 수 · 유동성 경고 볼트 수", 프로토타입 `vDash` |
| R3 | Borrow 카드는 Borrowed, Active positions, Grade별 건수, LP supplied를 보인다 | [기획] 화면 설명 A "차입 총액 · 활성 포지션 수 · Grade별 건수 · LP 공급 총액(Active)" |
| R4 | Markets 카드는 Active markets, Pending registration, New borrow blocked, Maturing in 7 days, Oracle delayed · paused를 보인다 | [기획] 화면 설명 A Markets 항목 |
| R5 | 오라클 문제 판정은 정지(Paused)를 우선하고, 주식 피드(24/5)의 지연은 장중일 때만 센다 | [기획] 화면 설명 A "주식 지연은 장중만", 공통 문서 8장 `oracleIssue` |
| R6 | 각 카드의 [Open]을 누르면 해당 메뉴 화면(earn, borrow, markets)으로 이동한다 | [기획] 화면 설명 A "[Open] 각 메뉴로 이동", 프로토타입 `go('earn')` 등 |
| R7 | Needs attention 목록은 1단계에서 보이지 않는다 | [기획] 화면 설명 B "(2단계)", 공통 문서 2장 |
| R8 | 'Market closed' 표시는 1단계 Dashboard에서 보이지 않는다(1단계 화면에 없는 요소라 2단계) | [답변 Q3] |
| R9 | 뷰포트 폭 768px 미만에서는 카드 3개를 1열로 쌓고, 768px 이상에서는 3열로 놓는다. 창 폭이 바뀌면 바로 다시 배치한다. 1열과 3열 모두 카드 폭을 넘는 내용은 줄바꿈한다. 경고 수치를 따로 강조하지 않는다 | [답변 Q12], [답변 Q13], [답변 Q15], [답변 Q16], [답변 Q23] |

## 4. 수용 기준 (AC)

용어

- "Active 포지션": `positions` 중 `status`가 "Active"이고 `debt`가 0보다 큰 행.
- "Active 마켓": `markets` 중 공통 문서 8장 `mStatus`가 "Active"인 행. 저장된 `status`가 "Active"여도 만기가 지나 "Matured"로 판정되면 포함하지 않는다.
- `dday`, `mStatus`, `gradeOf`, `oracleIssue`, `fmt`는 공통 문서 8장의 정의를 따른다. 기준 시각은 데이터의 `today`다. 다만 날짜 비교는 Q11 답변대로 공통 문서 8장의 `Math.round` 식 대신 아래를 쓴다.
  - `dday(d)`: 만기일 `d`의 UTC 날짜에서 기준 시각의 UTC 날짜를 뺀 일수. 만기일 당일은 0(D-0)이다.
  - "만기 경과": 기준 시각이 만기일 00:00 UTC 이상이다. 곧 `dday(mat)`가 0 이하다. `mStatus`의 "Matured" 판정과 `gradeOf`의 만기 경과 Liquidatable 판정에 이 기준을 쓴다.
- 금액과 비율 경계의 계산(Q6, Q18 답변): 금액(`tvl`, `avail`, `debt`, `sup`)은 USDC 최소 단위(소수 6자리) 정수로 계산하고 부동소수로 계산하지 않는다. 백만 USDC 단위인 `tvl`·`avail`의 최소 단위는 소수 12자리다. 최소 단위보다 자릿수가 많은 금액 입력은 입력 계약 밖이다(5.1). 비율 경계는 나눗셈 대신 곱셈으로 바꿔 정수끼리 비교한다. 이 스펙의 "정수 비교"는 이 방식의 비교를 뜻한다. 반올림은 표시할 때(`fmt`) 한 번만 한다.
- 수량·가격·비율의 계산(Q22 답변): `qty`, `price`, `lltv`, `a1`, `max`는 자릿수를 제한하지 않는다. 입력 숫자를 가장 짧은 십진 표기로 읽은 정확한 값으로 곱하고 비교한다. 담보 평가액(`qty × price`)은 USDC 최소 단위로 자르거나 반올림하지 않고 그대로 경계 비교에 쓴다. 금액을 최소 단위 정수로 바꿀 때도 같은 표기(문자열)로 읽는다.

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | 어떤 데이터든 | Dashboard 화면을 그린다 | H1 "Dashboard"와 부제 "Earn · Borrow · Markets"가 있고, H2가 "Earn", "Borrow", "Markets"인 카드 3개가 이 순서로 있다 | [기획] 1단계 화면 DASH |
| AC2 | R1 | 어떤 데이터든 | Dashboard 화면을 그린다 | 카드마다 글자가 "Open"인 버튼이 정확히 1개 있다 | [기획] 1단계 화면 DASH `BUTTON: [Open]` |
| AC3 | R2 | 어떤 데이터든 | Earn 카드를 그린다 | TVL 값은 모든 `vaults`의 `tvl`(백만 USDC) 합을 `"USDC " + fmt(합, 1) + "M"`으로 표시한다. 합은 USDC 최소 단위 정수로 계산하고 반올림은 표시할 때 한 번만 한다 | [기획] 프로토타입 `vDash`, [답변 Q6], [답변 Q18] |
| AC4 | R2 | 어떤 데이터든 | Earn 카드를 그린다 | Depositors 값은 모든 `vaults`의 `dapN` 합(정수)이다 | [기획] 프로토타입 `vDash` |
| AC5 | R2 | 어떤 데이터든 | Earn 카드를 그린다 | Liquidity warnings 값은 `avail ÷ tvl`이 0.1보다 작은(같으면 제외) 볼트 수다. 비교는 정수 비교 `avail × 10 < tvl`로 한다. 따라서 `tvl`이 0인 볼트는 세지 않는다 | [기획] 프로토타입 `v.avail/v.tvl<0.1`, [답변 Q6], [답변 Q4] |
| AC6 | R3 | 어떤 데이터든 | Borrow 카드를 그린다 | Active positions 값은 Active 포지션 수다. `status`가 Active가 아니거나 `debt`가 0 이하인 행은 세지 않는다 | [기획] 프로토타입 `p.status==="Active"&&p.debt>0` |
| AC7 | R3 | 어떤 데이터든 | Borrow 카드를 그린다 | Borrowed 값은 Active 포지션 `debt` 합을 `"USDC " + fmt(합, 0)`으로 표시한다. 합은 USDC 최소 단위 정수로 계산하고 반올림은 표시할 때 한 번만 한다 | [기획] 프로토타입 `vDash`, [답변 Q6], [답변 Q18] |
| AC8 | R3 | 어떤 데이터든 | Borrow 카드를 그린다 | Grade 값은 배지 4개를 "S n", "N n", "C n", "L n" 순서로 보인다. n은 Active 포지션 중 `gradeOf`가 각각 Safe, Normal, Caution, Liquidatable인 수다. 배지 색조는 `GT`(Safe ok, Normal neu, Caution warn, Liquidatable bad)를 쓴다. LTV 경계 비교는 정수 비교로 한다(예: Liquidatable은 `debt × 100 ≥ (qty × price) × lltv`, Caution은 `debt × 100 ≥ (qty × price) × a1`, Normal은 `debt × 100 > (qty × price) × max`). 담보 평가액이 0이거나 가격이 없는 포지션은 AC21을 따른다 | [기획] 프로토타입 `vDash`(배지 순서, 건수, Safe ok, Caution warn, Liquidatable bad), 공통 문서 8장 `gradeOf`, `GT`(Normal neu), [답변 Q6] |
| AC9 | R3 | 어떤 데이터든 | Borrow 카드를 그린다 | LP supplied 값은 `lps`의 모든 마켓의 모든 행 중 `st`가 "Active"인 행의 `sup` 합을 `"USDC " + fmt(합, 0)`으로 표시한다. `st`가 Matured, Repaid, null인 행은 더하지 않는다. 합은 USDC 최소 단위 정수로 계산하고 반올림은 표시할 때 한 번만 한다 | [기획] 화면 설명 A "LP 공급 총액(Active)", 프로토타입 `vDash`, [답변 Q6], [답변 Q18] |
| AC10 | R4 | 어떤 데이터든 | Markets 카드를 그린다 | Active markets 값은 Active 마켓 수다 | [기획] 프로토타입 `mStatus(m)==="Active"` |
| AC11 | R4 | 어떤 데이터든 | Markets 카드를 그린다 | Pending registration 값은 `mStatus`가 "Pending"인 마켓 수다. 곧 저장된 `status`가 "Unregistered"이고, `requests`에 `type` "mkt_register", `status` "In Review", `payload.id`가 그 마켓 `id`인 요청이 있는 마켓이다 | [기획] 프로토타입 `vDash`, 공통 문서 8장 `mStatus` |
| AC12 | R4 | 어떤 데이터든 | Markets 카드를 그린다 | New borrow blocked 값은 Active 마켓 중 `blocked`가 true인 수다. Matured, Unregistered, Pending 마켓은 `blocked`가 true여도 세지 않는다 | [기획] 프로토타입 `actM.filter(m=>m.blocked)` |
| AC13 | R4 | 어떤 데이터든 | Markets 카드를 그린다 | Maturing in 7 days 값은 Active 마켓 중 `dday(mat)`가 0 이상 7 이하인 수다. `dday`와 만기 경과는 4장 용어의 날짜 기준(UTC 날짜 차이)을 쓴다. `dday`가 0인 마켓은 만기 경과라 Active 마켓이 아니므로 세지 않는다 | [기획] 프로토타입 `dday(m.mat)>=0&&dday(m.mat)<=7`, [답변 Q11] |
| AC14 | R4 | 어떤 데이터든 | Markets 카드를 그린다 | Oracle delayed · paused 값은 Active 마켓 중 담보(`col`)의 `oracleIssue`가 참인 마켓 수다. 한 마켓은 한 번만 센다 | [기획] 프로토타입 `actM.filter(m=>oracleIssue(m.col))` |
| AC15 | R5 | 담보 a에 대해 | 오라클 문제를 판정한다 | `oraclePaused[a]`가 true이면 문제다. 아니면 `oracleDelay[a]`가 true이고, a가 주식 피드(`collat`의 `feed`가 "24/5")이면서 `equityOpen`이 false인 경우가 아닐 때 문제다. 그 밖은 문제가 아니다. 주말·공휴일 규칙은 따로 두지 않고 데이터의 `oracleDelay`, `oraclePaused`, `equityOpen` 값을 그대로 쓴다 | [기획] 공통 문서 8장 `delayCounted`, `pausedNow`, `oracleIssue`, [답변 Q5] |
| AC16 | R5 | 주식 피드가 아닌 담보(NAV 등) | `equityOpen`이 false일 때 판정한다 | `oracleDelay[a]`가 true이면 문제로 센다(장외 제외 규칙은 주식 피드에만 적용) | [기획] 공통 문서 8장 "주식 피드(24/5)는 장외일 때 지연으로 세지 않는다" |
| AC17 | R6 | Dashboard 화면 | Earn, Borrow, Markets 카드의 [Open]을 각각 누른다 | 각각 화면 이름 earn, borrow, markets 화면으로 이동한다(FND-001의 화면 주소 규칙). Borrow는 탭 All, Markets는 탭 Markets로 열린다. 이동 대상 화면 키는 FND-001이 만들며, 이 AC는 FND-001 구현 뒤에 확인한다 | [기획] 프로토타입 `go('earn')`, `go('borrow')`, `go('markets')`, [답변 Q8] |
| AC18 | R7 | 어떤 데이터든 | Dashboard 화면을 그린다 | "Needs attention" 글자와 처리 필요 목록 표가 화면에 없다 | [기획] 화면 설명 B "(2단계)" |
| AC19 | R3 | 같은 `positions`, `markets`, `collat`, `price`, `today` | `oracleDelay`, `oraclePaused`, `equityOpen` 값만 바꿔 Borrow 카드를 그린다 | Grade 배지 4개의 건수가 바뀌지 않는다. Grade는 오라클 지연 · 정지 · 장외와 무관하게 현재 저장된 `price`로 계산한다 | [답변 Q2] |
| AC20 | R8 | `equityOpen`이 false인 데이터를 포함해 어떤 데이터든 | Dashboard 화면을 그린다 | "Market closed" 글자가 화면에 없다 | [답변 Q3] |
| AC21 | R3 | Active 포지션의 담보 평가액(`qty × price`)이 0이거나 `price`에 그 마켓 담보의 키가 없음 | Borrow 카드를 그린다 | 그 포지션은 LTV를 무한대로 보아 Grade "L" 건수에 센다. Active positions와 Borrowed에도 그대로 센다 | [답변 Q7] |
| AC22 | R1 | 어떤 데이터든 | Dashboard 화면을 그린다 | 카드 3개의 [Open] 버튼은 서로 다른 고정 id를 가지며, 데이터를 바꿔 다시 그려도 각 버튼의 id가 같다. id 값은 5.2를 따른다 | [답변 Q9] |
| AC23 | R2, R3, R4 | 어떤 데이터든 | Dashboard 화면을 그린다 | 정수 값(Depositors, Active positions, Grade 배지의 숫자 n, Markets 카드 5개 값)은 `fmt(n, 0)`으로 표시한다(예: 1234는 "1,234") | [답변 Q10] |
| AC24 | R9 | 어떤 데이터든 | 화면 폭 400px에서 Dashboard를 연다 | 카드 3개가 Earn, Borrow, Markets 순서로 위에서 아래로 1열로 쌓인다(각 카드의 위쪽 끝이 앞 카드의 아래쪽 끝과 같거나 그보다 아래에 있다). 본문 전체에 가로 스크롤이 생기지 않는다 | [답변 Q12] |
| AC25 | R9 | Liquidity warnings, New borrow blocked, Oracle delayed · paused 값이 0이 아닌 데이터 | Dashboard 화면을 그린다 | 이 값들은 배지나 별도 강조 없이 같은 카드의 다른 수치와 같은 모양으로 보인다. 카드 3개 안의 배지는 Grade 배지 4개뿐이다 | [답변 Q12] |
| AC26 | R3, R4 | 저장된 `status`가 "Active"인 마켓의 만기일 00:00 UTC 이상인 기준 시각 | Dashboard 화면을 그린다 | 그 마켓은 Active markets, New borrow blocked, Maturing in 7 days, Oracle delayed · paused에 세지 않고, 그 마켓의 Active 포지션은 Grade "L"로 센다. 기준 시각이 만기일 00:00 UTC보다 앞이면 Active 마켓으로 센다 | [답변 Q11] |
| AC27 | R9 | 어떤 데이터든 | 화면 폭 768px과 1280px에서 각각 Dashboard를 연다 | 카드 3개가 Earn, Borrow, Markets 순서로 왼쪽에서 오른쪽으로 한 줄에 3열로 놓인다(세 카드의 위쪽 끝이 같고, 각 카드의 왼쪽 끝이 앞 카드의 오른쪽 끝과 같거나 그보다 오른쪽에 있다). 본문 전체에 가로 스크롤이 생기지 않는다 | [답변 Q13] |
| AC28 | R9 | 어떤 데이터든 | 화면 폭 767px에서 Dashboard를 연다 | 카드 3개가 AC24와 같이 Earn, Borrow, Markets 순서로 위에서 아래로 1열로 쌓인다 | [답변 Q13] |
| AC29 | R9 | 값이나 Grade 배지 줄이 카드 폭보다 긴 데이터(예: 매우 큰 금액) | 화면 폭 768px에서 Dashboard를 연다 | 세 카드의 폭이 같다. 카드 폭을 넘는 라벨, 값, Grade 배지 줄은 카드 안에서 줄바꿈되어(라벨과 값이 한 줄에 들어가지 않으면 값이 다음 줄로 내려간다) 말줄임이나 카드 안 가로 스크롤 없이 모든 글자가 보이고, 어떤 글자도 카드의 오른쪽 끝을 넘지 않는다 | [답변 Q15] |
| AC30 | R9 | 어떤 데이터든 | 뷰포트 폭 1280px로 Dashboard를 연 뒤 다시 그리지 않고 창 폭을 400px로, 다시 1280px로 바꾼다 | 400px에서는 AC24와 같이 1열, 1280px로 돌아오면 AC27과 같이 3열로 놓인다. 경계는 뷰포트 CSS 폭이며, 768px보다 작은 소수 폭(예: 767.5px)은 1열이다 | [답변 Q16] |
| AC31 | R9 | 어떤 데이터든 | 화면 폭 400px과 1280px에서 각각 Dashboard를 연다 | 1열에서 인접한 두 카드의 세로 간격과 3열에서 인접한 두 카드의 가로 간격이 모두 16px이다 | [답변 Q17] |
| AC32 | R1 | 어떤 데이터든 | Dashboard 화면을 그린다 | 각 카드는 class `card`와 `dash-card`를 가진 `section` 요소이고, `data-card` 값이 Earn 카드 "earn", Borrow 카드 "borrow", Markets 카드 "markets"다. 수치 한 줄은 class `kv-row` 요소 안에 라벨 `<span class="k">`와 값 `<span class="v">`로 있다(5.2) | [답변 Q17] |
| AC33 | R2, R3 | 금액 입력(`tvl`, `avail`, `debt`, `sup`)이 USDC 최소 단위 자릿수 이내(소수 6자리, `tvl`·`avail`은 12자리)이고 최소 단위 수준의 값을 포함함 | Dashboard 화면을 그린다 | 각 값을 최소 단위 정수로 바꿔 자르거나 반올림하지 않고 더하고 비교한다. `debt`가 최소 단위 1(0.000001)인 포지션도 `debt`가 0보다 크므로 Active 포지션으로 센다. 최소 단위보다 자릿수가 많은 금액 입력은 입력 계약 밖이다(5.1, E13) | [답변 Q18], [답변 Q6] |
| AC34 | R3 | Active 포지션의 `qty`, `price`, 마켓 `lltv`, 담보 `a1`·`max`가 자릿수 제한 없는 값이고, 담보 평가액(`qty × price`)이 USDC 최소 단위보다 자릿수가 많을 수 있음 | Borrow 카드를 그린다 | AC8의 Grade 경계 비교는 각 입력 숫자를 가장 짧은 십진 표기로 읽은 정확한 값으로 곱하고 비교한 결과를 따른다. 담보 평가액을 최소 단위로 자르거나 반올림하지 않으며, 부동소수 곱셈 오차로 경계 판정이 바뀌지 않는다 | [답변 Q22] |
| AC35 | R9 | 값이나 Grade 배지 줄이 카드 폭보다 긴 데이터(예: 매우 큰 금액) | 화면 폭 400px에서 Dashboard를 연다 | 카드 폭을 넘는 라벨, 값, Grade 배지 줄은 AC29와 같이 카드 안에서 줄바꿈되어(라벨과 값이 한 줄에 들어가지 않으면 값이 다음 줄로 내려간다) 말줄임이나 카드 안 가로 스크롤 없이 모든 글자가 보이고, 어떤 글자도 카드의 오른쪽 끝을 넘지 않는다. 본문 전체에 가로 스크롤이 생기지 않는다 | [답변 Q23] |

### 4.1 예시

입력의 "SAMPLE"은 `web/data/sample.js`의 `SAMPLE` 초기값(기준 시각 2026-11-17T08:00:00Z)이다. "SAMPLE에서 …"는 그 값만 바꾼 데이터다. 기대 결과에 적지 않은 수치는 확인 대상이 아니다.

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | SAMPLE | TVL "USDC 15.5M", Depositors 184, Liquidity warnings 1(VLT-002: 0.25 × 10 = 2.5 < 3.1) | AC3, AC4, AC5 |
| EX2 | SAMPLE | Borrowed "USDC 42,955"(합 42,954.8), Active positions 7(POS-0070 Repaid 제외) | AC6, AC7 |
| EX3 | SAMPLE | Grade "S 3" "N 0" "C 3" "L 1" (Safe: POS-0077 LTV 35 = Max 35, POS-0102, POS-0110 / Caution: POS-0084, POS-0061, POS-0066 / Liquidatable: POS-0091 LTV 56.93 ≥ LLTV 55) | AC8 |
| EX4 | SAMPLE | LP supplied "USDC 3,700,000"(MKT-1209 Active 3행 2,400,000 + MKT-T1231 1,300,000, MKT-1031의 Matured · Repaid 제외) | AC9 |
| EX5 | SAMPLE | Active markets 5(MKT-1031 Matured 제외), Pending registration 0, New borrow blocked 1(MKT-0309B), Maturing in 7 days 1(MKT-1120 D-3), Oracle delayed · paused 2(MKT-T1231 tAAPL 정지, MKT-0309B BUIDL 지연) | AC10–AC14 |
| EX6 | SAMPLE에서 `requests`에 `{type:"mkt_register", payload:{id:"MKT-0909"}, status:"In Review"}` 추가 | Pending registration 1, Active markets 5 | AC11 |
| EX7 | EX6과 같되 추가한 요청의 `status`가 "Approved" | Pending registration 0 | AC11 |
| EX8 | SAMPLE에서 MKT-1031 `blocked` true | New borrow blocked 1 | AC12 |
| EX9 | SAMPLE에서 MKT-1120 `mat` "2026-11-24" | Maturing in 7 days 1(dday 7) | AC13 |
| EX10 | SAMPLE에서 MKT-1120 `mat` "2026-11-25" | Maturing in 7 days 0(dday 8) | AC13 |
| EX11 | SAMPLE에서 MKT-1120 `mat` "2026-11-16" | Active markets 4, Maturing in 7 days 0(dday -1, Matured) | AC10, AC13 |
| EX12 | SAMPLE에서 `oraclePaused.tAAPL` false (`equityOpen` false 그대로) | Oracle delayed · paused 1(tAAPL 지연은 장외라 제외, BUIDL만) | AC14, AC15 |
| EX13 | EX12에서 `equityOpen` true | Oracle delayed · paused 2 | AC14, AC15 |
| EX14 | SAMPLE에서 `oracleDelay.ACRED` true | Oracle delayed · paused 5(tAAPL, BUIDL, ACRED Active 마켓 3개 MKT-1120 · MKT-1209 · MKT-0309A, Matured MKT-1031 제외) | AC14, AC16 |
| EX15 | SAMPLE에서 POS-0077 `debt` 17501 / 20000 / 25000 (각각 따로) | Grade가 각각 "S 2" "N 1" "C 3" "L 1" / "S 2" "N 0" "C 4" "L 1" / "S 2" "N 0" "C 3" "L 2" (LTV 35.002 > Max 35, 40 = Alert 1 40, 50 = LLTV 50) | AC8 |
| EX16 | SAMPLE에서 POS-0102 `debt` 0 | Active positions 6, Borrowed "USDC 41,955", Grade "S 2" "N 0" "C 3" "L 1" | AC6, AC7, AC8 |
| EX17 | SAMPLE에서 VLT-002 `tvl` 2.5 (`avail` 0.25 그대로) | Liquidity warnings 0(0.25 × 10 = 2.5, `tvl` 2.5와 같아 제외) | AC5 |
| EX18 | SAMPLE에서 `oracleDelay`, `oraclePaused`의 모든 값 false, `equityOpen` true | Grade "S 3" "N 0" "C 3" "L 1"(EX3과 같음), Oracle delayed · paused 0 | AC19, AC14 |
| EX19 | SAMPLE에서 VLT-002 `tvl` 0, `avail` 0 | TVL "USDC 12.4M", Liquidity warnings 0(0 × 10 = 0, `tvl` 0보다 작지 않음) | AC3, AC5 |
| EX20 | SAMPLE에서 POS-0102 `qty` 0 | Active positions 7, Borrowed "USDC 42,955", Grade "S 2" "N 0" "C 3" "L 2"(POS-0102 담보 평가액 0) | AC21 |
| EX21 | SAMPLE에서 `price`의 `tAAPL` 키 삭제 | Grade "S 2" "N 0" "C 3" "L 2"(POS-0110 가격 없음) | AC21 |
| EX22 | SAMPLE에서 VLT-001 `dapN` 1142 | Depositors "1,184" | AC4, AC23 |
| EX23 | SAMPLE에서 MKT-1120 `mat` "2026-11-17" | Active markets 4, Maturing in 7 days 0(dday 0, 기준 시각 08:00이 만기일 00:00 이후라 만기 경과), Grade "S 3" "N 0" "C 1" "L 3"(POS-0061, POS-0066 만기 경과 Liquidatable) | AC10, AC13, AC26 |
| EX24 | SAMPLE에서 MKT-1120 `mat` "2026-11-18" | Active markets 5, Maturing in 7 days 1(dday 1) | AC13, AC26 |
| EX25 | SAMPLE에서 `today` "2026-11-17T13:00:00.000Z", MKT-1120 `mat` "2026-11-25" | Maturing in 7 days 0(UTC 날짜 차이 8) | AC13 |
| EX26 | SAMPLE에서 `today` "2026-11-20T00:00:00.000Z" | Active markets 4(MKT-1120 만기 경과), Maturing in 7 days 0 | AC10, AC13, AC26 |
| EX27 | SAMPLE에서 `today` "2026-11-19T23:59:59.000Z" | Active markets 5, Maturing in 7 days 1(MKT-1120 dday 1) | AC10, AC13, AC26 |
| EX28 | SAMPLE에서 POS-0102 `debt` 0.000001 | Active positions 7(최소 단위 1이라 0보다 큼), Borrowed "USDC 41,955"(합 41,954.800001), Grade "S 3" "N 0" "C 3" "L 1" | AC6, AC7, AC33 |
| EX29 | SAMPLE에서 POS-0110 `qty` 1, `debt` 0.000001, `price.tAAPL` 0.0000029 | Grade "S 3" "N 0" "C 3" "L 1"(POS-0110 Safe: 담보 평가액 0.0000029를 그대로 써서 `debt × 100` 0.0001 < 0.0000029 × 40 = 0.000116. 평가액을 최소 단위로 잘라 0.000002로 쓰면 LTV 50 ≥ Alert 1 45로 Caution이 되어 틀린다) | AC8, AC34 |
| EX30 | SAMPLE에서 POS-0110 `qty` 3, `debt` 0.165, `price.tAAPL` 0.1 | Grade "S 2" "N 0" "C 3" "L 2"(POS-0110 Liquidatable: `debt × 100` 16.5 ≥ 0.3 × 55 = 16.5. 부동소수 곱 3 × 0.1 = 0.30000000000000004로 비교하면 경계를 넘지 않아 틀린다) | AC8, AC34 |

## 5. 인터페이스·데이터 변경

API, DB 스키마, 이벤트 변경 없음. 데이터 필드 추가 없음.

이 화면이 읽는 데이터(공통 문서 7장, `web/data/sample.js`의 이름 그대로)

| 항목 | 쓰는 필드 |
|---|---|
| `today` | 기준 시각 |
| `vaults` | `tvl`, `avail`, `dapN` |
| `positions` | `status`, `debt`, `qty`, `mkt` |
| `markets` | `id`, `col`, `mat`, `lltv`, `status`, `blocked` |
| `collat` | `a`, `feed`, `max`, `a1` |
| `price` | 담보별 가격 |
| `oracleDelay` | 담보별 지연 여부 |
| `oraclePaused` | 담보별 정지 여부 |
| `equityOpen` | 주식 장중 여부 |
| `lps` | 마켓별 행의 `st`, `sup` |
| `requests` | `type`, `status`, `payload.id` |

화면 연결: Dashboard의 화면 이름(route)은 `dashboard`, [Open]의 이동 대상은 `earn`, `borrow`, `markets`다(공통 문서 3장). 화면 주소와 메뉴 등록은 FND-001이 제공한다.

### 5.1 입력 계약

- 보장하는 곳: 앞단이 보장한다. 형식 검증 위치는 `web/data/` 모듈 경계(나중에 백엔드 응답 스키마 검증)이고, 이 화면은 형식이 맞는 입력만 받는다. 이 화면에는 형식 이탈 처리 규칙을 두지 않는다(Q1 답변).
- 계약 안의 정상 형태(이 화면이 처리한다)
  - 빈 목록: `vaults`, `positions`, `markets`가 빈 배열, `lps`가 빈 객체 (6장 E1)
  - `collat` 행에 `feed`가 없음(주식 피드가 아닌 담보의 정상 형태, E2)
  - `lps` 행의 `st`가 null(오퍼만 있고 공급이 없는 행의 정상 형태, E3)
  - Active 포지션의 담보 평가액이 0이거나 `price`에 담보 키가 없음(Q7 답변으로 처리 규칙을 정했다, AC21, E10)
  - `qty`, `price`, `lltv`, `a1`, `max`의 자릿수는 제한하지 않는다. 담보 평가액이 USDC 최소 단위보다 자릿수가 많아도 계약 안이다(Q22 답변, AC34)
- 계약 밖의 형식 이탈(앞단이 막는다, 이 화면은 처리하지 않는다)
  - `oracleDelay`, `oraclePaused`에 담보 키가 없음
  - 포지션의 `mkt`나 마켓의 `col`이 가리키는 행이 없음
  - 음수 금액·수량(`tvl`, `avail`, `debt`, `qty`, `price`, `sup`, `dapN` 등의 음수)(Q19 답변, E11)
  - USDC 최소 단위보다 자릿수가 많은 금액(`debt`, `sup`은 소수 6자리 초과, 백만 단위 `tvl`·`avail`은 소수 12자리 초과)(Q18 답변, E13)

### 5.2 화면 요소 id

- 카드 3개의 [Open] 버튼은 각각 고정 id를 가진다. 이 스펙에 적힌 id가 없으므로 id 값은 구현자가 정해 dev-notes에 적고, 검증은 구현의 id에 맞춘다(Q9 답변).
- 카드와 수치 줄의 HTML 구조(Q17 답변, AC32): 카드는 `<section class="card dash-card" data-card="earn|borrow|markets">`, 수치 한 줄은 `<div class="kv-row"><span class="k">라벨</span><span class="v">값</span></div>`다.

## 6. 엣지 케이스·오류 처리

| ID | 상황 | 기대 동작 | 근거 |
|---|---|---|---|
| E1 | `vaults`, `positions`, `markets`가 빈 배열이고 `lps`가 빈 객체 | 오류 없이 그린다. TVL "USDC 0.0M", Depositors 0, Liquidity warnings 0, Borrowed "USDC 0", Active positions 0, Grade "S 0" "N 0" "C 0" "L 0", LP supplied "USDC 0", Markets 카드 5개 값 모두 0 | [기획] 프로토타입 `vDash`의 합과 개수 규칙 |
| E2 | `collat` 행에 `feed`가 없음 | 주식 피드가 아닌 것으로 보고 장외 제외 규칙을 적용하지 않는다 | [기획] 공통 문서 8장 `is245` |
| E3 | `lps` 행의 `st`가 null | LP supplied에 더하지 않는다 | [기획] 프로토타입 `l.st==="Active"` |
| E4 | 볼트 `tvl`이 0 | Liquidity warnings에 세지 않는다(`avail × 10 < tvl` 정수 비교가 거짓). TVL 합에는 0으로 더한다 | [답변 Q4], [답변 Q6] |
| E5 | `oracleDelay` 또는 `oraclePaused`에 담보 키가 없음, 포지션의 `mkt`나 마켓의 `col`이 가리키는 행이 없음 | 입력 계약 밖이다(5.1). 앞단(`web/data/` 모듈 경계)이 막으며 이 화면은 처리 규칙을 두지 않는다 | [답변 Q1] |
| E6 | 권한 없음: `lp` 역할 | Dashboard는 Admin Portal 화면이므로 `lp` 역할에는 보이지 않는다. 역할별 메뉴와 접근 차단은 FND-001이 제공한다 | [기획] 공통 문서 4장 "`lp` 역할은 LP Console만 본다" |
| E7 | `ops`, `appr`, `co` 역할 | 같은 데이터면 같은 수치를 보인다. 역할에 따라 수치나 버튼이 달라지지 않는다 | [기획] 프로토타입 `vDash`에 역할 분기 없음 |
| E8 | 외부 호출 실패 | 1단계에서는 외부 호출이 없다(예시 데이터를 읽음). 해당 없음 | [기획] 공통 문서 7장 "실제 체인 조회와 백엔드 연동은 이번 범위 밖" |
| E9 | 중복 요청: [Open]을 연달아 여러 번 누름 | 같은 대상 화면(earn, borrow, markets)으로 이동할 뿐 데이터가 바뀌지 않는다. Dashboard로 돌아오면 수치가 그대로다 | [답변 Q14] |
| E10 | Active 포지션의 담보 평가액(`qty × price`)이 0이거나 `price`에 담보 키가 없음 | 오류 없이 그린다. 그 포지션은 Grade "L"로 센다(AC21) | [답변 Q7] |
| E11 | 금액·수량 필드(`tvl`, `avail`, `debt`, `qty`, `price`, `sup`, `dapN` 등)에 음수가 있음 | 입력 계약 밖이다(5.1). 앞단이 막으며 이 화면은 음수 입력의 표시를 정하지 않는다 | [답변 Q19] |
| E12 | 금액 합이 매우 큼(유효 숫자 15~16자리를 넘음) | 상한이나 다른 표시를 두지 않는다. 정확한 합을 표시 자릿수로 반올림해 `fmt`로 표시하며, 15~16자리를 넘는 자릿수의 정확도는 보장하지 않는다 | [답변 Q20] |
| E13 | 금액 필드(`tvl`, `avail`, `debt`, `sup`)에 USDC 최소 단위보다 자릿수가 많은 값이 있음(예: `debt` 0.0000005) | 입력 계약 밖이다(5.1). 앞단이 막으며 이 화면은 그런 입력의 처리를 정하지 않는다 | [답변 Q18] |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 입력 계약: Dashboard가 받는 데이터의 형식을 누가 보장하는가? (가) 앞단(데이터 로딩 계층 또는 백엔드 응답 스키마 검증)이 5장 형식을 보장하고 이 화면은 형식이 맞는 입력만 받는다. 이 경우 검증 위치를 정해야 한다. (나) 이 화면이 처리한다. 이 경우 처리 규칙이 필요하다(예: `oracleDelay`, `oraclePaused`에 키가 없으면 false로 본다, 참조할 마켓이나 담보가 없는 포지션은 Active positions와 Borrowed에는 세고 Grade 집계에서는 뺀다 등) — D2에서 정한 부분((가)면 전체, (나)면 처리 규칙이 남는다): (가) 앞단이 보장한다. 형식 검증 위치는 web/data/ 모듈 경계(나중에 백엔드 응답 스키마 검증)로 하고, 화면은 형식이 맞는 입력만 받는다. 화면 스펙에서 형식 이탈 처리는 범위 밖이다. || D2 (가)로 모두 정해짐: 이 화면에는 형식 이탈 처리 규칙을 두지 않는다. (테스트 판단: Claude) (반영: 5.1, E5) |
| Q2 | 공통 문서 9장 P0는 "오라클 지연 시 마지막 Grade 유지"인데, 공통 문서 8장 `gradeOf`는 지연과 무관하게 현재 `price`로 Grade를 계산한다. Dashboard의 Grade별 건수는 어느 쪽을 따르는가? 마지막 Grade를 유지한다면 그 값은 어느 필드에서 읽는가(예시 데이터에 해당 필드가 없다)? Grade 계산을 어느 스펙이 정의하는가? | (가) 현재 저장 가격으로 계산하고 오라클 지연 배지를 함께 보인다. Paused·장외도 같은 규칙이고, Maturity·Liquidation 뷰에도 All 뷰와 같은 배지를 붙인다. (공통 결정 D25, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC19, EX18, 0. 검토 요약) |
| Q3 | 공통 문서 9장 P0는 "장외는 'Market closed' 표시(Dashboard · 등록 검증 공통)"라고 하지만 1단계 화면과 프로토타입 Dashboard에는 이 표시가 없다. 1단계 Dashboard에 'Market closed'를 보여야 하는가? 보인다면 어느 카드, 어느 위치에, 어떤 조건(`equityOpen` false일 때 항상, 또는 주식 담보 Active 마켓이 있을 때만)으로 보이는가? — D1에서 정한 부분(표시 여부(위치 및 조건은 남는다)): 범위(그 요소가 1단계에 있는지)는 공통 문서 2장(1단계 화면에 없는 요소는 2단계)을 따른다. 1단계에 있는 요소의 동작·값이 본문과 프로토타입에서 다르면 본문을 따른다. || D1에 따라 1단계 화면에 없는 'Market closed' 표시는 2단계이므로 1단계 Dashboard에는 보이지 않고, 위치·조건도 정하지 않는다. (테스트 판단: Claude) (반영: R8, AC20, 2. 범위 제외) |
| Q4 | 볼트 `tvl`이 0일 때 Liquidity warnings에 세는가? 프로토타입 식(`avail/tvl<0.1`)은 0으로 나눠 우연히 세지 않게 되지만 의도인지 알 수 없다 || 세지 않는다. D4대로 avail×10 < tvl 정수 비교로 판정하면 tvl이 0인 볼트는 경고에서 빠진다. (테스트 판단: Claude) (반영: AC5, E4, EX19) |
| Q5 | 결정 대기 "주말 · 공휴일 오라클 처리"(공통 문서 9장): 주말과 공휴일에 (1) 주식 피드 지연을 장외로 보아 세지 않는가(곧 `equityOpen`을 false로 두는가), (2) NAV 피드(ACRED, BUIDL)의 지연을 Oracle delayed · paused에 세는가? 결정 전까지는 데이터의 `oracleDelay`, `equityOpen` 값을 그대로 쓰는 것(AC15, AC16)으로 충분한가? — D3에서 정한 부분(주말 및 공휴일 오라클 처리): (가) 결정 전까지 현재 예시 데이터·프로토타입 값과 문구로 1단계를 개발한다. || D3대로 결정 전까지 데이터의 oracleDelay·oraclePaused·equityOpen 값을 그대로 쓰며(AC15, AC16) 주말·공휴일 규칙은 따로 두지 않는다. (테스트 판단: Claude) (반영: AC15, 2. 범위 제외) |
| Q6 | 금액 합계(TVL, Borrowed, LP supplied), `avail ÷ tvl < 0.1` 비교, LTV 경계 비교를 어떤 방식으로 계산하는가? (가) 프로토타입처럼 JavaScript 부동소수로 계산한다. 이 경우 `avail` 0.31, `tvl` 3.1은 0.31 ÷ 3.1 = 0.09999999999999999 < 0.1이라 경고로 세고, 합이 반올림 경계 근처면 `fmt` 결과가 정확한 합과 달라질 수 있다. (나) 정확한 십진 계산(예: `avail × 10 < tvl`, 금액을 정수 최소 단위로 합산)으로 한다. 이 경우 0.31 ÷ 3.1은 0.1과 같아 세지 않는다. 공통 기준 B22("금액과 수량은 부동소수로 계산하지 않는다")가 이 스펙(API 없음)에도 적용되는가? | B22를 API가 없는 화면 계산에도 적용한다. (다) 금액은 USDC 최소 단위(소수 6자리) 정수로 계산하고, 비율 경계는 곱셈으로 바꿔 정수끼리 비교한다(예: debt×100 ≥ value×LLTV). 반올림은 표시할 때 한 번만 한다. (공통 결정 D4, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: 4장 용어, AC3, AC5, AC7, AC8, AC9, E4, EX1, EX17) |
| Q7 | Active 포지션의 담보 평가액(`qty × price`)이 0이거나 `price`에 담보 키가 없을 때 Grade를 무엇으로 세는가? 공통 문서 8장 `ltv`는 null을 돌려주고 `gradeOf`는 이를 Safe로 판정한다(만기 경과면 Liquidatable). (가) 그대로 Safe로 센다. (나) Liquidatable로 센다. (다) Grade 집계에서 빼고 Active positions와 Borrowed에는 센다(배지 합이 Active positions와 달라진다) | (나) LTV를 무한대로 보고 Liquidatable로 본다. LTV·청산가 칸은 "—"로 보인다. (공통 결정 D29, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC8, AC21, E10, 5.1, EX20, EX21) |
| Q8 | 현재 `web/app.js`의 메뉴 키는 `overview`, `markets`, `settings`뿐이고 `dashboard`, `earn`, `borrow` 키가 없으며 FND-001 스펙도 없다. (가) FND-001 구현 뒤에 DASH-001을 구현하고 AC17을 그때 확인한다. (나) 기존 키(예: `overview`)에 붙인다(화면 이름이 5장의 `dashboard`와 달라지고 `earn`, `borrow` 이동을 확인할 수 없다). (다) DASH-001이 `dashboard`, `earn`, `borrow` 키를 직접 추가한다(FND-001 범위와 겹치고 기존 E2E의 메뉴 링크 수가 바뀐다). 또 이동 뒤 Borrow는 탭 All, Markets는 탭 Markets로 열어야 하는가(공통 문서 3장 route 칸)? || (가) FND-001 구현 뒤에 DASH-001을 구현하고 AC17을 그때 확인한다. 이동 뒤 Borrow는 탭 All, Markets는 탭 Markets로 연다(공통 문서 3장). (테스트 판단: Claude) (반영: AC17, 0. 검토 요약) |
| Q9 | [Open] 버튼 3개의 고정 id를 무엇으로 하는가(CLAUDE.md "모든 입력 컨트롤에 고정 id")? E2E 테스트가 이 이름을 쓴다 | 스펙에 [추정]으로 적힌 id는 그대로 확정한다. 스펙에 없는 id는 구현자가 정하고 dev-notes에 적으며 검증은 구현에 맞춘다. (공통 결정 D32, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC22, 5.2) |
| Q10 | 정수 값(Depositors, Active positions, Grade 배지 숫자, Markets 카드 5개 값)에 천 단위 구분을 넣는가? (가) 프로토타입처럼 그대로 쓴다(1234). (나) `fmt(n, 0)`으로 쓴다(1,234). 예시 데이터 값은 모두 1,000 미만이라 예시로 구분되지 않는다 | (나) fmt(n, 0)으로 쓴다(1,234). (공통 결정 D52, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC23, EX22) |
| Q11 | 공통 문서 8장 `dday`는 `Math.round`를 쓰므로 기준 시각이 만기일 12:00 UTC를 지나면 당일 만기 마켓이 D+1(Matured)이 되고, 7일 경계도 시각에 따라 하루 움직인다. 이로 인해 Active markets, Maturing in 7 days, New borrow blocked, Oracle delayed · paused, 만기 경과 Liquidatable 건수가 하루 중 시각에 따라 바뀐다. (가) 공통 식 그대로 둔다. (나) 날짜 단위 차이(UTC 또는 법인 현지 시간대 기준)로 비교한다 | (나) 기준 시각이 만기일 00:00 UTC 이상이면 만기 경과로 본다. 만기일 당일 D-day 표시는 D-0이다. 기준 시간대는 UTC다. (공통 결정 D30, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: 4장 용어, AC13, AC26, EX23–EX27) |
| Q12 | 좁은 폭(예: 400px)에서 카드 3개를 어떻게 배치하는가? (가) 1열로 쌓는다. (나) 프로토타입처럼 3열을 유지한다. 또 0이 아닌 경고 수치(Liquidity warnings, New borrow blocked, Oracle delayed · paused 등)를 강조하는가? 프로토타입은 Grade 배지 외에 강조가 없다 || (가) 좁은 폭에서는 카드를 1열로 쌓는다. 경고 수치 강조는 두지 않는다(프로토타입). (테스트 판단: Claude) (반영: R9, AC24, AC25) |
| Q13 | Q12 답변으로 좁은 폭(400px)에서 카드를 1열로 쌓기로 했지만, 몇 px부터 1열로 바꾸는지와 넓은 폭(예: 1280px)에서 프로토타입처럼 3열로 놓는지는 정해지지 않았다. 1열로 바꾸는 폭의 경계와 넓은 폭의 배치를 정해 달라 | 화면 폭 768px 미만이면 카드를 1열로 쌓고, 768px 이상(1280px 포함)은 프로토타입대로 3열로 놓는다 (테스트 판단: Claude) (반영: R9, AC27, AC28) |
| Q14 | 다음 `[추정]` 항목을 현재 구현대로 확정하는가? E9(중복 요청: [Open]을 연달아 여러 번 누르면 같은 대상 화면으로 이동할 뿐 데이터가 바뀌지 않는다) (현재 구현: [Open]은 `data-nav`로 FND-001의 화면 이동만 하며, 연달아 두 번 눌러도 earn, borrow, markets 같은 대상으로 가고 돌아오면 수치가 그대로다) | 현재 구현대로 (테스트 판단: Claude) (반영: E9, 0. 검토 요약) |
| Q15 | 768px 이상 3열에서 라벨, 값, Grade 배지 줄이 카드 폭을 넘을 때 어떻게 보이는가? (가) 줄바꿈 (나) 말줄임 (다) 카드 안 가로 스크롤 등 (현재 구현: 줄바꿈. 세 카드 폭은 같고(`repeat(3, minmax(0, 1fr))`), 라벨과 값 한 줄은 값이 다음 줄로 내려가며(`flex-wrap`), 값과 라벨은 `overflow-wrap:anywhere`, Grade 배지 줄도 줄바꿈된다. 수치를 가리지 않는다) | 현재 구현대로 (테스트 판단: Claude) (반영: R9, AC29) |
| Q16 | R9의 768px 경계는 무엇의 폭인가(뷰포트 폭 또는 본문 영역 폭), 그리고 화면이 열린 채 창 폭이 경계를 넘나들면 바로 다시 배치하는가? (현재 구현: 뷰포트 CSS 폭 기준 미디어 쿼리 `(min-width:768px)`. 창 크기를 바꾸면 다시 그리지 않아도 바로 1열과 3열이 바뀐다. 767.5px 같은 소수 폭은 1열이다) | 현재 구현대로 (테스트 판단: Claude) (반영: R9, AC30) |
| Q17 | 스펙이 정하지 않은 화면 세부를 현재 구현대로 확정하는가? (1) 카드 사이 간격 (2) 카드와 수치 줄의 HTML 구조 (현재 구현: (1) 1열과 3열 모두 16px(`.main`의 gap과 같은 값) (2) 카드는 `<section class="card dash-card" data-card="earn|borrow|markets">`, 수치 한 줄은 `<div class="kv-row"><span class="k">라벨</span><span class="v">값</span></div>`) | 현재 구현대로 (테스트 판단: Claude) (반영: AC31, AC32, 5.2) |
| Q18 | USDC 최소 단위(소수 6자리, 백만 단위 `tvl`·`avail`은 12자리)보다 자릿수가 많은 입력을 어떻게 다루는가? (가) 잘라 최소 단위 정수로 바꾼다 (나) 반올림한다 (다) 형식 이탈로 보아 5.1 계약 밖에 둔다 (라) 자르지 않고 정확한 십진 값으로 계산한다. 이 선택은 AC6의 `debt > 0` 판정에도 걸린다(예: `debt` 0.0000005는 자르면 0이 되어 Active 포지션이 아니다) (현재 구현: (라). 입력을 가장 짧은 십진 표기로 읽어 정확한 십진 값으로 더하고 곱하고 비교한다. `debt` 0.0000005인 Active 포지션 두 개면 합 0.000001을 그대로 쓰고 Grade 비교도 원래 값으로 한다) | D4대로 금액은 USDC 최소 단위(소수 6자리) 정수로 계산한다. 소수 6자리를 넘는 금액 입력은 입력 계약 밖(형식 이탈, D40과 같은 원칙)으로 보고 앞단이 막는다. 화면은 그런 입력의 처리를 정하지 않는다 (테스트 판단: Claude, 공통 결정 D4와 맞춤) [답 변경] (반영: 4장 용어, AC3, AC7, AC9, AC33, 5.1, E13, EX28, 2. 범위 제외, 0. 검토 요약) |
| Q22 | Q18 답변은 금액(`tvl`, `avail`, `debt`, `sup`)의 자릿수만 정한다. 담보 수량 `qty`와 가격 `price`의 허용 자릿수는 무엇이고, 담보 평가액 `qty × price`가 USDC 최소 단위보다 자릿수가 많을 때(예: `qty` 0.5, `price` 0.000003이면 0.0000015) Grade 경계 비교(AC8)에 그 값을 그대로 쓰는가, 최소 단위로 자르거나 반올림하는가, 계약 밖으로 두는가? (현재 구현: `qty`, `price`를 자릿수 제한 없이 정확한 십진 값으로 읽고 담보 평가액을 자르거나 반올림하지 않고 경계 비교에 쓴다) | 현재 구현대로: `qty`·`price`·`lltv`·`a1`·`max`는 자릿수를 제한하지 않고, 입력 숫자를 가장 짧은 십진 표기로 읽은 정확한 값으로 곱하고 비교한다(D4의 곱셈 비교와 같은 원칙). 금액을 최소 단위 정수로 바꿀 때도 같은 표기(문자열)로 읽는다 (테스트 판단: Claude) (반영: 4장 용어, AC34, 5.1, EX29, EX30, 0. 검토 요약) |
| Q19 | 음수 금액·수량(`tvl`, `avail`, `debt`, `qty`, `price`, `sup`, `dapN` 등의 음수)은 5.1 입력 계약 안인가 밖인가? 5.1의 "계약 밖" 목록에는 음수가 없고 AC3 등은 "어떤 데이터든"이라 적혀 있다. 계약 안이면 표시와 비교 규칙을 정해 달라 (현재 구현: 음수를 그대로 계산하고 부호를 붙여 표시한다. 예: SAMPLE에서 VLT-001 `tvl` -20이면 TVL "USDC -16.9M". 합이 -0.04처럼 표시 자릿수로 반올림해 0이 되면 "-" 없이 "0.0"으로 보인다. 정합 체크의 변이 분류 이의 9건(web/lib/dashboard.ts 38, 48, 81, 82, 92행)이 이 결정에 걸려 있다) | 음수 금액·수량은 5.1 입력 계약 밖(형식 이탈)으로 보고 앞단이 막는다. 화면은 음수 입력의 표시를 정하지 않는다(Q1·D2와 같은 원칙) (테스트 판단: Claude) (반영: 5.1, E11, 2. 범위 제외, 0. 검토 요약) |
| Q20 | 금액 합이 매우 클 때(2^53을 넘어 15~16자리를 넘는 경우) 표시 범위와 정확도를 정하는가? (현재 구현: 정확한 합을 표시 자릿수로 반올림한 문자열을 `fmt`(내부에서 `Number`로 바꿈)에 넘기므로 15~16자리를 넘으면 표시 자릿수가 정확하지 않을 수 있다. 상한이나 다른 표시는 두지 않았다) | 현재 구현대로 (테스트 판단: Claude) (반영: E12) |
| Q21 | 범위 "제외"의 "공통 계산 함수의 정의(FND-001과 공통 문서 8장)"에 대해, FND-001과 기존 코드에 `dday`, `mStatus`, `gradeOf`, `oracleIssue`가 없다. 이 함수들의 정의를 어느 스펙이 맡고, 다른 스펙(BRW-001, MKT-001 등)이 쓸 때 공통 모듈로 옮기는가? (현재 구현: web/lib/dashboard.ts에 같은 이름으로 따로 정의했다. Q6 정수 비교, Q7 가격 없음·평가액 0은 Liquidatable, Q11 UTC 날짜 기준을 포함한다) | 현재 구현대로 (테스트 판단: Claude) (반영: 2. 범위, 0. 검토 요약) |
| Q23 | 768px 미만 1열 배치에서 라벨, 값, Grade 배지 줄이 카드 폭보다 길 때 어떻게 보이는가? R9와 AC29는 3열(768px 이상)의 처리만 정한다. (가) 3열과 같이 줄바꿈 (나) 말줄임 (다) 카드 안 가로 스크롤 등 (현재 구현: 3열과 같은 CSS로 줄바꿈한다. 라벨과 값 한 줄은 값이 다음 줄로 내려가고(`.kv-row`의 `flex-wrap`), 값과 라벨은 `overflow-wrap:anywhere`, Grade 배지 줄도 줄바꿈된다(`.grades`의 `flex-wrap`). 400px에서 긴 데이터로 본문 전체 가로 스크롤이 없는 것은 검증했지만 카드 안 줄바꿈은 테스트하지 않았다) | 현재 구현대로 (테스트 판단: Claude) (반영: R9, AC35, 0. 검토 요약) |
