# LPC-003: LP Console › Post offer A안 — 오퍼 목록 (Modal)

- 상태: 초안
- 기획 문서: docs/planning/lpc-post-offer-a.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 15개, AC 36개, 예시 14행, 미결 질문 8개
- 추정 항목: 없음
- 기획 문서 안에서 서로 다른 곳
  - 열린 오퍼 목록에서 뺄 오퍼: 화면 설명은 Unfillable · 만료 · 취소 · 전량 체결 오퍼를 넣지 않는다고 적었다. 프로토타입 `lpBook`은 다른 LP의 오퍼(`book`)를 거르지 않고 모두 넣고, 내 오퍼만 상태와 지갑 잔액으로 거른다. 한쪽을 고르지 않고 Q2에 올렸다. AC3 · AC7은 두 쪽이 같은 부분만 정했다.
  - 오퍼가 없을 때: 화면 설명은 'No open offers in this market yet'을 표시한다고 적었다. 프로토타입은 'No open offers in this market yet — yours would be the first'이고, 입력이 유효하면 표에 새 오퍼 행만 나오고 이 문구가 나오지 않는다. Q3에 올렸다.
  - 유효 기간 상한: 화면 설명은 "상한 Max Order Validity"를 적었다. 프로토타입은 만기까지 남은 일수만 검사하고, 예시 데이터에는 이 값이 없다. Q4에 올렸다.
- 기획 문서와 레포 규칙이 다른 곳
  - 프로토타입은 Amount 100000, Rate 9.5를 초기값으로 코드에 적었다. CLAUDE.md는 화면 코드에 데이터 값을 직접 적지 않게 한다. Q5에 올렸다.
  - 프로토타입은 이자와 수령액을 부동소수로 계산한다. 공통 기준 B22는 금액을 부동소수로 계산하지 않게 한다. Q7에 올렸다.
- 범위에서 뺀 것
  - B안(참고 금리 1개): LPC-004가 맡는다.
  - 기획 비교용 A안 · B안 전환 줄: 실제 화면에 없다고 기획 문서가 적었다.
  - 금리 변경(Change rate): 2단계.
  - BitGo 서명, CancelAndMake Tx, 최초 USDC approve, setIsAuthorized: 공통 문서 7장이 실제 체인 연동과 백엔드 연동을 이번 범위 밖으로 정했다. 이 레포에서 게시는 예시 데이터에 오퍼를 더하는 것으로 대신한다.
  - LP 서명 시 추가 인증: 기획 문서가 "정해진 바 없어 화면에 넣지 않음"이라고 적었다.
  - 모달을 여는 [Post offer] 버튼과 게시 가능 마켓 목록, 게시 뒤 Offers 화면의 내 오퍼 표: LPC-002가 맡는다.
  - 화면 틀, 모달 틀, 토스트, 화면 이동, 역할, `now()`, 감사 기록 함수: FND-001이 맡는다.

## 1. 목적

승인 LP가 LP Console에서 한 마켓에 대여 오퍼를 게시할 때, 그 마켓의 열린 오퍼 목록과 내 새 오퍼의 위치, 가격 눈금으로 환산한 실제 금리와 만기 수령액을 보고 확인 3개를 체크한 뒤 오퍼를 게시하게 한다.

## 2. 범위

### 포함

- Post offer 모달 머리와 마켓 배너
- 참고 정보 A안: 그 마켓의 열린 오퍼 목록(금리 오름차순, 'Yours' 표시), 내 새 오퍼 위치 행, 낮은 금리 오퍼 안내 줄, [Use this rate]
- 입력: Amount, Rate, Offer valid for
- 검증: 최소 금액, 금리 범위, 유효 기간과 만기, 지갑 잔액 부족 경고
- 체인 금리 환산(가격 눈금)과 "If taken today" 예상 표
- 확인 항목 3개, [Sign and post]로 오퍼 생성, 활동 기록과 감사 기록
- [Cancel] · [✕]로 닫기

### 제외

- B안(LPC-004)
- 기획 비교 줄(A안 · B안 전환 칩과 안내 문구)
- 금리 변경(2단계)
- 실제 BitGo 서명, CancelAndMake Tx, USDC approve, setIsAuthorized(공통 문서 7장: 체인 연동은 범위 밖)
- 서명 시 추가 인증
- 모달을 여는 버튼, Offers 화면(LPC-002)
- 화면 틀, 모달 틀, 토스트, 화면 이동, 역할 판정, 감사 기록 함수(FND-001)

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | 모달은 제목 "Post offer", 닫기 버튼 ✕, 대상 마켓의 조건 배너를 보인다. 기획 비교 줄은 없다. | [기획] 1단계 화면 LP-M1A, 이번 범위에서 빼는 것 |
| R2 | 참고 정보로 그 마켓에서 차입자가 받을 수 있는 열린 오퍼를 한 건씩 한 행으로, 온체인 금리 오름차순으로 보인다. 게시자 이름은 보이지 않고 내 오퍼는 'Yours'로 표시한다. | [기획] A. 참고 정보 — Open offers in this market, 프로토타입 `lpBook` · `poRefA` |
| R3 | 입력한 금액과 금리가 유효하면 내 새 오퍼를 온체인 금리 위치에 강조 행으로 넣는다. | [기획] A. 내 새 오퍼 위치, 프로토타입 `poRefA` |
| R4 | 새 오퍼보다 낮은 금리의 오퍼 수와 미체결 잔량 합계를 한 줄로 안내한다. | [기획] A. 내 새 오퍼 위치, 프로토타입 `poRefA` |
| R5 | 목록 행의 [Use this rate]를 누르면 그 행의 금리를 Rate 입력란에 넣는다. | [기획] A. [Use this rate], 프로토타입 `poUse` |
| R6 | 열린 오퍼가 없을 때 빈 목록 문구를 보인다. | [기획] A. 오퍼가 없을 때 |
| R7 | 입력 칸 Amount, Rate, Offer valid for(1 · 3 · 7일)를 둔다. | [기획] B. 입력, 1단계 화면 |
| R8 | 유효 기간은 만기를 넘을 수 없다. | [기획] B. Offer valid for — 만기를 넘을 수 없음, 프로토타입 `poBody` |
| R9 | 최소 금액과 금리 범위를 검증하고, 오류가 있거나 유효 기간을 고르지 않으면 게시할 수 없다. | [기획] B. 입력, 프로토타입 `poBody` |
| R10 | 입력 금리를 Midnight 가격 눈금으로 환산한 온체인 금리를 계산하고, 게시 · 목록 위치 · 계산 · 기록에 이 금리를 쓴다. | [기획] C. 오늘 체결 시 예상, 프로토타입 `chainRate` |
| R11 | "If taken today" 표에 입력 금리, 온체인 금리(강조), 대여 금액, 만기까지 이자, Lender Fee, 만기 수령 예정을 보인다. | [기획] C. 오늘 체결 시 예상, 프로토타입 `poBody` |
| R12 | 지갑 잔액이 금액보다 작으면 경고를 보이되 게시는 막지 않는다. | [기획] 정책 · 확인 필요 — 지갑 잔액이 금액보다 작아도 게시 가능, 프로토타입 `poBody` |
| R13 | 확인 항목 3개를 모두 체크해야 게시된다. | [기획] D. 확인 · 서명 |
| R14 | [Sign and post]로 오퍼를 만들고 활동 기록과 감사 기록을 남긴다. | [기획] D. [Sign and post], 프로토타입 `submitOffer`, LPC-002 기획 문서 `lpEv` |
| R15 | [Cancel] · [✕]는 아무것도 바꾸지 않고 모달을 닫고, 다시 열면 입력이 초기화된다. | [기획] 프로토타입 `postOffer` · `closeM` |

## 4. 수용 기준 (AC)

아래에서 `m`은 모달을 연 마켓(`SAMPLE.markets`의 한 행), `d(x)`는 공통 문서 8장의 `dday`, `cr`은 AC24로 계산한 온체인 금리, "유효한 입력"은 Amount > 0이고 Rate > 0인 상태다. 금액 표시는 공통 문서 8장의 `fmt`를 쓴다.

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | LPC-002가 마켓 `m`을 지정해 모달을 연다 | 모달을 그린다 | 제목 "Post offer"와 ✕ 버튼이 있고, 배너 문구가 `{m.col} · {m.mat} · LLTV {m.lltv}% · matures {m.mat} ({ddl(m.mat)}). Borrowers only take offers (Taker). Approved LPs and Earn vaults only post them (Maker).`이다 | [기획] 1단계 화면, 프로토타입 `poBody` |
| AC2 | R1 | 모달이 열려 있다 | 모달 내용을 본다 | "기획 비교", "A안 · 오퍼 목록", "B안 · 참고 금리 1개", "실제 화면에는 이 줄이 없습니다" 글자와 그 칩이 없다 | [기획] 이번 범위에서 빼는 것 |
| AC3 | R2 | 모달이 열려 있다 | 목록 행을 만든다 | 행은 (가) `book[m.id]`의 각 항목 [금리, 총액, 체결액, 만료일] 한 건마다 한 행, (나) `lps[m.id]` 중 `lp`가 `LPA.lp`이고 `order.st`가 Open 또는 Partially Filled이며 `order.tot − order.fill` ≤ `lpBal`인 항목마다 한 행이다. (가)의 금리는 `chainRate(항목 금리, m.mat)`, (나)의 금리는 저장된 `order.rate`다. `book[m.id]`나 `lps[m.id]`가 없으면 그 쪽은 0행이다. (가)를 거르는 기준은 Q2 답변으로 확정한다 | [기획] 프로토타입 `lpBook`, 공통 문서 8장 `lpOpen`, LPC-002 기획 문서 `lpUnfill` |
| AC4 | R2 | 목록에 행이 있다 | 표를 그린다 | 열 머리는 "Rate (on chain)", "Offered", "Not yet taken", "Expires", 빈 칸, 빈 칸이다. 각 행은 금리 `fmt(금리,2)%`, 총액 `fmt(총액,0)`, 미체결 잔량(총액 − 체결액) `fmt(…,0)`, 만료일(저장된 MM-DD 문자열 그대로), 내 오퍼만 배지 "Yours", [Use this rate] 버튼을 보인다 | [기획] 1단계 화면, 프로토타입 `poRefA` |
| AC5 | R2 | 목록에 행이 둘 이상 있다 | 정렬한다 | 금리 오름차순이다. 금리가 같으면 AC3의 (가) 행이 (나) 행보다 앞이고, 같은 쪽 안에서는 데이터 순서를 지킨다 | [기획] 낮은 금리 순, 프로토타입 `lpBook`(book 먼저 넣고 안정 정렬) |
| AC6 | R2 | 모달이 열려 있다 | 목록 머리를 그린다 | 제목이 `Open offers in this market · {N}`이고 N은 AC3의 행 수(새 오퍼 행 제외)다. 아래 설명은 "Every offer a borrower can take now, one row per offer, lowest rate first. Amounts in USDC. Lender names are not shown."이다 | [기획] 1단계 화면, 프로토타입 `poRefA` |
| AC7 | R2 | 모달이 열려 있다 | 목록을 그린다 | LP 기관 이름(`lp` 값, `lpList.name`, `show`)이 목록에 나오지 않는다. 내 오퍼 중 상태가 Filled · Cancelled · Expired이거나 미체결 잔량이 `lpBal`보다 큰 오퍼는 행이 없다 | [기획] 게시자 이름은 보여 주지 않는다 · 체결 불가 · 만료 · 취소 · 전량 체결 오퍼는 넣지 않는다 |
| AC8 | R3 | 유효한 입력 | 목록을 그린다 | "Your new offer" 행이 정확히 1개 있다. 금리 `fmt(cr,2)%`, Offered와 Not yet taken은 `fmt(Amount,0)`, Expires는 유효 기간을 골랐으면 기준 시각 + 선택 일수의 UTC 날짜 MM-DD, 고르지 않았으면 "—"이다. [Use this rate] 버튼이 없고, 다른 행과 다른 강조 스타일을 가진다 | [기획] 내 새 오퍼 위치 — 강조 행, 프로토타입 `poRefA` |
| AC9 | R3 | 유효한 입력 | 새 오퍼 행 위치를 정한다 | 새 오퍼 행은 금리가 `cr + 0.005`보다 큰 첫 행 바로 앞에 놓인다. 그런 행이 없으면 맨 끝에 놓인다 | [기획] 프로토타입 `poRefA` |
| AC10 | R3 | Amount ≤ 0 또는 Rate ≤ 0 | 목록을 그린다 | "Your new offer" 행이 없다 | [기획] 프로토타입 `poRefA`(`valid`) |
| AC11 | R4 | 유효한 입력, N ≥ 1, 금리가 `cr − 0.005`보다 작은 행이 k개(k ≥ 1) | 목록 아래 줄을 그린다 | `{k} offer(s) · {fmt(S,0)} USDC are at lower rates than {fmt(cr,2)}% — borrowers take lower rates first.`이고 S는 그 k개 행의 미체결 잔량 합이다 | [기획] 그보다 낮은 금리의 오퍼 수와 금액 합계, 프로토타입 `poRefA` |
| AC12 | R4 | 유효한 입력, N ≥ 1, k = 0 | 목록 아래 줄을 그린다 | `{fmt(cr,2)}% would be the lowest rate in this market — it is taken first.`이다 | [기획] 프로토타입 `poRefA` |
| AC13 | R4 | 유효하지 않은 입력이거나 N = 0 | 목록 아래 줄을 그린다 | AC11 · AC12의 줄이 없다 | [기획] 프로토타입 `poRefA` |
| AC14 | R5 | 목록에 금리 r인 행이 있다 | 그 행의 [Use this rate]를 누른다 | Rate 입력란 값이 r을 소수 둘째 자리로 반올림한 수가 되고, 새 오퍼 행 위치, 안내 줄, 예상 표, 검증 결과가 새 값으로 다시 계산된다 | [기획] [Use this rate], 프로토타입 `poUse` |
| AC15 | R6 | N = 0 | 목록을 그린다 | 표시 문구와 표시 조건은 Q3 답변으로 확정한다 | [기획] 오퍼가 없을 때 |
| AC16 | R7 | 모달이 열려 있다 | Amount 칸을 본다 | 이름 "Amount (USDC) *", 숫자 입력, 도움말 `Min {fmt(globals.minLend,0)} · wallet {fmt(lpBal,0)}`이다 | [기획] Amount — 최소 = Min Lend · 지갑 잔액 표시, 1단계 화면 |
| AC17 | R7 | 모달이 열려 있다 | Rate 칸을 본다 | 이름 "Rate (% a year, fixed) *", 숫자 입력, 도움말 `{RATE_BAND[0]}% – {RATE_BAND[1]}% (config)`이다 | [기획] Rate — 입력 범위 = config 오퍼 금리 범위, 1단계 화면 |
| AC18 | R7 | 모달이 열려 있다 | Offer valid for를 본다 | 이름 "Offer valid for *", 버튼 "1 day", "3 days", "7 days"가 있고, 열었을 때는 아무것도 선택되지 않았다. 하나를 누르면 그것만 선택 상태가 된다 | [기획] Offer valid for — 1 · 3 · 7일, 프로토타입 `postOffer`(`days:null`) |
| AC19 | R7 | 모달이 열려 있다 | Offer valid for 도움말을 본다 | 선택이 없으면 "Choose 1, 3 or 7 days to post. How long borrowers can take this offer. It cannot run past maturity, and the amount not taken by then is cancelled automatically.", 선택이 있으면 앞의 "Choose 1, 3 or 7 days to post. "가 빠진 문장이다 | [기획] 만료되면 미체결 잔량 자동 취소, 프로토타입 `poBody` |
| AC20 | R8 | `d(m.mat)` = L | 유효 기간 버튼을 그린다 | n > L인 버튼(n ∈ {1, 3, 7})은 비활성이고 누를 수 없다. n ≤ L인 버튼은 활성이다 | [기획] 만기를 넘을 수 없음, 프로토타입 `poBody`(`n>left`) |
| AC21 | R9 | 입력이 바뀐다 | 검증한다 | Amount < `globals.minLend`이면 `Minimum offer {fmt(minLend,0)} USDC`, Rate가 `RATE_BAND[0]` 이상 `RATE_BAND[1]` 이하가 아니면 `Rate must be {RATE_BAND[0]}% – {RATE_BAND[1]}%` 오류가 생긴다(경계값은 통과). 오류가 있으면 이 순서로 " · "로 이은 오류 배너를 [Sign and post] 위에 보이고, 없으면 배너가 없다 | [기획] 최소 = Min Lend, 입력 범위 = config, 프로토타입 `poBody` |
| AC22 | R9 | 입력이 바뀐다 | [Sign and post]를 그린다 | AC21 오류가 하나 이상 있거나 유효 기간을 고르지 않았으면 비활성, 둘 다 아니면 활성이다. 확인 항목 체크 여부와 지갑 잔액은 활성 여부에 영향을 주지 않는다 | [기획] 프로토타입 `poBody` |
| AC23 | R9 | Amount나 Rate가 비었거나 숫자로 읽을 수 없다 | 검증과 계산을 한다 | 그 값을 0으로 보고 AC10 · AC21 · AC24 · AC25를 적용한다. 예외가 나지 않는다 | [기획] 프로토타입 `poBody`(`+this.value`, `d.rate||0`) |
| AC24 | R10 | 입력 금리 r, 마켓 만기 `m.mat` | 온체인 금리를 계산한다 | `t = max(d(m.mat),1)/365`, `p = 1/(1 + r/100 × t)`, `q = round(p/PTICK) × PTICK`, `cr = (1/q − 1)/t × 100`이다. `PTICK`은 예시 데이터의 상수를 쓴다. 화면 표시, 목록 위치(AC9 · AC11), 예상 표, 생성되는 오퍼의 `rate`, 활동 기록에 이 `cr`을 쓴다 | [기획] Midnight는 정해진 가격 눈금으로만 체결, 프로토타입 `chainRate` |
| AC25 | R11 | 모달이 열려 있다 | 예상 표를 그린다 | 열 머리 "If taken today", "Value"이고 행은 순서대로 "Rate you entered" `fmt(r,2)%`, "Actual rate — your offer is posted at this rate"(보조 글 "On chain · nearest price tick to the rate you entered") `fmt(cr,2)%`, "Lent" `fmt(A) USDC`, "Interest to maturity" `fmt(I) USDC`, `Lender fee {fmt(globals.lenderFee)}% of interest` 값 F가 0이 아니면 `− {fmt(F)} USDC` 0이면 `{fmt(F)} USDC`, "Receive at maturity" `fmt(R) USDC`(굵게)다. A = Amount, I = A × cr/100 × max(d(m.mat),0)/365, F = I × lenderFee/100, R = A + I − F | [기획] C. 오늘 체결 시 예상, 프로토타입 `poBody` |
| AC26 | R11 | 모달이 열려 있다 | 예상 표를 본다 | "Actual rate" 행은 다른 행과 다른 강조 스타일을 가지며, 강조는 색만이 아니라 행 이름 글자로도 구분된다 | [기획] 실제 금리를 주황색 강조 행으로, [코드] CLAUDE.md 화면 규칙(색만으로 구분하지 않음) |
| AC27 | R11 | 모달이 열려 있다 | 예상 표 아래 안내를 본다 | `Borrowers see and take {fmt(cr,2)}%, not {fmt(r,2)}%. Midnight fills only at fixed price ticks, so the posted rate is the nearest tick to what you enter. Interest and the amount you receive are calculated at {fmt(cr,2)}%. ` 뒤에 lenderFee가 0이 아니면 `Lender fee {fmt(lenderFee)}% of interest is deducted at take.`, 0이면 `No lender fee at the moment (0%).`, 그 뒤에 ` USDC stays in your wallet until a borrower takes the offer.`이다. 첫 문장은 강조 스타일이다 | [기획] 1단계 화면, 프로토타입 `poBody` |
| AC28 | R12 | Amount > `lpBal` | 모달을 그린다 | 경고 배너 "Wallet balance is below the offer amount — the offer shows Unfillable until USDC is deposited (Wallet menu). It is not cancelled."가 보인다. Amount ≤ `lpBal`이면 배너가 없다. 어느 쪽이든 AC22의 활성 여부는 같다 | [기획] 지갑 잔액이 금액보다 작아도 게시 가능, 프로토타입 `poBody`(`short`) |
| AC29 | R13 | 모달이 열려 있다 | 확인 항목을 본다 | 이름 "Confirm before posting *" 아래 체크 상자 3개가 순서대로 "I will hold this lending to maturity and claim the repayment myself after maturity.", "If a borrower does not repay, the collateral is sold to repay lenders. Any shortfall is my loss.", "DAP is not the counterparty to this lending and does not recommend its terms."이고, 도움말 "All three are required."가 있다. 열었을 때 셋 다 체크되지 않았다 | [기획] D. 확인 3개, 1단계 화면 |
| AC30 | R13 | [Sign and post]가 활성이고 확인 항목 중 하나 이상이 체크되지 않았다 | [Sign and post]를 누른다 | 메시지 "Confirm all three items"가 보이고, 데이터(`lps`, `seq`, `lpEvents`, `audit`)가 바뀌지 않으며 모달이 열린 채 남는다 | [기획] 프로토타입 `submitOffer` |
| AC31 | R14 | [Sign and post]가 활성이고 확인 항목 3개가 모두 체크됐다 | [Sign and post]를 누른다 | `lps[m.id]`의 맨 앞에 `{lp: LPA.lp, order: {id, rate: cr, req: r, fill: 0, tot: A, exp, st: "Open"}, sup: 0, recv: 0, loss: 0, st: null}` 한 건이 더해진다. `exp`는 기준 시각 + 선택 일수의 UTC 날짜 MM-DD다. `lps[m.id]`가 없으면 새 목록으로 만든다 | [기획] 프로토타입 `submitOffer` |
| AC32 | R14 | AC31과 같다 | 오퍼 ID를 정한다 | `id`는 `"ORD-" + seq.ord`이고, 게시 뒤 `seq.ord`는 1 커진다 | [기획] 프로토타입 `nextOrd` |
| AC33 | R14 | AC31과 같다 | 기록을 남긴다 | `lpEvents` 맨 앞에 `[now(), "Offer posted", 상세]`가 더해지고, 감사 기록에 action `LP · Offer posted`, target `LPA.inv`, reason 상세인 한 건이 FND-001의 감사 기록 함수로 더해진다. 상세는 `{id} · {m.col} · {m.mat} · {fmt(A,0)} USDC · {fmt(cr,2)}% on chain (entered {fmt(r,2)}%) · expires {exp} · 1 tx`다 | [기획] 감사 기록, 프로토타입 `submitOffer`, LPC-002 기획 문서 `lpEv` |
| AC34 | R14 | AC31과 같다 | 게시를 마친다 | 모달이 닫히고, 토스트 `Offer posted — {id}`가 보이고, Offers 화면(`lp_offers`)이 보인다. `lpBal`은 바뀌지 않는다 | [기획] USDC는 체결 시 출금(선예치 없음), 프로토타입 `submitOffer` |
| AC35 | R15 | 모달이 열려 있다 | [Cancel] 또는 [✕]를 누른다 | 모달이 닫히고 `lps`, `seq`, `lpEvents`, `audit`이 바뀌지 않는다 | [기획] 1단계 화면, 프로토타입 `closeM` |
| AC36 | R15 | 모달을 닫았다 | 같은 마켓이나 다른 마켓으로 모달을 다시 연다 | 유효 기간은 선택 없음, 확인 항목은 모두 체크 안 됨으로 돌아간다. Amount와 Rate의 초기값은 Q5 답변으로 확정한다 | [기획] 프로토타입 `postOffer` |

### 4.1 예시

기준 시각 2026-11-17T08:00:00Z, `web/data/sample.js`의 초기 데이터(`PTICK` 0.0001, `RATE_BAND` 4 – 15, `globals.minLend` 10000, `globals.lenderFee` 0, `lpBal` 420000, `seq.ord` 2300)를 쓴다. MKT-1209는 만기 2026-12-09(D-22), MKT-1120은 만기 2026-11-20(D-3)이다.

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | MKT-1209, 금리 9 · 9.35 · 9.35 · 9.7 · 10(book), 9.175465…(내 ORD-2207) | 온체인 금리 표시 9.01% · 9.34% · 9.34% · 9.68% · 10.01%, 내 오퍼 9.18% | AC3, AC24 |
| EX2 | MKT-1209, Amount 100000, Rate 9.5, 유효 기간 선택 없음 | 목록 순서: 9.01% / 400,000 / 400,000 / 11-19 → 9.18% / 500,000 / 300,000 / 11-20 / Yours → 9.34% / 500,000 / 400,000 / 11-21 → 9.34% / 250,000 / 250,000 / 11-18 → 9.51% / 100,000 / 100,000 / — / Your new offer → 9.68% / 300,000 / 300,000 / 11-23 → 10.01% / 800,000 / 500,000 / 11-24 | AC4, AC5, AC8, AC9 |
| EX3 | EX2와 같다 | 제목 "Open offers in this market · 6" | AC6 |
| EX4 | EX2와 같다 | "4 offer(s) · 1,350,000 USDC are at lower rates than 9.51% — borrowers take lower rates first." | AC11 |
| EX5 | EX2와 같다 | 예상 표: 9.50% · 9.51% · 100,000.00 USDC · 573.27 USDC · "Lender fee 0.00% of interest" 0.00 USDC · 100,573.27 USDC. 안내는 "No lender fee at the moment (0%)."를 포함한다. [Sign and post] 비활성(유효 기간 없음) | AC22, AC25, AC27 |
| EX6 | EX2에서 9.01% 행의 [Use this rate] | Rate 입력란 9.01, 온체인 금리 9.01%, 새 오퍼 행이 9.01% 행 바로 뒤 · 9.18% 행 앞, 안내 줄 "9.01% would be the lowest rate in this market — it is taken first." | AC9, AC12, AC14 |
| EX7 | MKT-1120, Amount 100000, Rate 9.5 | 유효 기간 "7 days" 비활성, "1 day" · "3 days" 활성. book 9.4는 9.74%, 입력 9.5도 9.74%. 목록: 9.74% / 150,000 / 150,000 / 11-18 → 9.74% / 100,000 / 100,000 / — / Your new offer. 제목 "· 1", 안내 줄 "9.74% would be the lowest rate in this market — it is taken first." 이자 80.06 USDC, 만기 수령 100,080.06 USDC | AC9, AC12, AC20, AC24, AC25 |
| EX8 | MKT-1209, Amount 5000, Rate 9.5, 7 days | 오류 배너 "Minimum offer 10,000 USDC", [Sign and post] 비활성 | AC21, AC22 |
| EX9 | MKT-1209, Amount 5000, Rate 3.9 | 오류 배너 "Minimum offer 10,000 USDC · Rate must be 4% – 15%" | AC21 |
| EX10 | MKT-1209, Amount 10000, Rate 4, 1 day / Rate 15 | 오류 없음, [Sign and post] 활성(경계값 통과) | AC21, AC22 |
| EX11 | MKT-1209, Amount 500000, Rate 9.5, 3 days | 지갑 경고 배너가 보이고 [Sign and post]는 활성 | AC22, AC28 |
| EX12 | MKT-1209, Amount 0, Rate 9.5 | "Your new offer" 행 없음, 안내 줄 없음, 오류 "Minimum offer 10,000 USDC" | AC10, AC13, AC21, AC23 |
| EX13 | EX2 + 7 days, 확인 항목 2개만 체크 후 [Sign and post] → 3개 모두 체크 후 [Sign and post] | 첫 번째: "Confirm all three items", 데이터 변화 없음. 두 번째: `lps["MKT-1209"][0]`이 order `{id: "ORD-2300", rate: 9.5110…, req: 9.5, fill: 0, tot: 100000, exp: "11-24", st: "Open"}`, `seq.ord` 2301, 활동 상세 "ORD-2300 · ACRED · 2026-12-09 · 100,000 USDC · 9.51% on chain (entered 9.50%) · expires 11-24 · 1 tx", 토스트 "Offer posted — ORD-2300", `lpBal` 420000 그대로 | AC30, AC31, AC32, AC33, AC34 |
| EX14 | MKT-1209, Amount 100000, Rate 9.5, `globals.lenderFee`를 10으로 둔 데이터 | 수수료 행 "Lender fee 10.00% of interest" 값 "− 57.33 USDC", 만기 수령 100,515.94 USDC, 안내에 "Lender fee 10.00% of interest is deducted at take." | AC25, AC27 |

## 5. 인터페이스·데이터 변경

API, DB 스키마, 이벤트, 컨트랙트 함수의 추가나 변경은 없다. 실제 BitGo 서명과 CancelAndMake Tx는 이번 범위 밖이다(공통 문서 7장).

읽는 데이터(`web/data/sample.js`, 이름과 뜻은 공통 문서 7장)

| 항목 | 쓰는 곳 |
|---|---|
| `SAMPLE.today` | `dday`, 만료일 계산 |
| `SAMPLE.markets[]`의 `id`, `col`, `mat`, `lltv` | 배너, 체인 금리 환산 |
| `SAMPLE.book[marketId]` [금리 %, 총액, 체결액, 만료일] | 열린 오퍼 목록(다른 LP) |
| `SAMPLE.lps[marketId][]`의 `lp`, `order.rate`, `order.tot`, `order.fill`, `order.exp`, `order.st` | 열린 오퍼 목록(내 오퍼) |
| `SAMPLE.globals.minLend`, `SAMPLE.globals.lenderFee` | 검증, 예상 표 |
| `SAMPLE.lpBal` | 도움말, 지갑 경고, 내 오퍼의 Unfillable 판정 |
| `SAMPLE.seq.ord` | 오퍼 ID 채번 |
| `LPA.lp`, `LPA.inv` | 내 오퍼 판정, 감사 기록 대상 |
| `RATE_BAND`, `PTICK` | 금리 범위, 가격 눈금 |

쓰는 데이터(필드 추가 없음, 기존 형식 그대로)

| 항목 | 변경 |
|---|---|
| `lps[marketId]` | 맨 앞에 새 공급 행 1건(AC31 형식). `order.req`는 예시 데이터 ORD-2207에 이미 있는 필드다 |
| `seq.ord` | 1 증가 |
| `lpEvents` | 맨 앞에 [시각, "Offer posted", 상세] 1건 |
| `audit` | FND-001 감사 기록 함수로 1건 |

### 5.1 입력 계약

- 보장하는 곳
  - 데이터: 앞단에서 검증한다. 데이터는 `web/data/sample.js` 모듈(나중에 백엔드 응답)이 공통 문서 7장의 형식으로 준다. 모달을 여는 마켓 ID는 LPC-002의 게시 가능 마켓 목록에서 오며 `markets`에 있는 마켓이다. 이 스펙은 형식에 맞는 데이터만 받는다고 본다. [코드] CLAUDE.md, 공통 문서 7장
  - 사용자 입력(Amount, Rate): 이 기능이 처리한다. 비었거나 숫자로 읽을 수 없는 값은 0으로 보고 검증 오류로 처리하며 예외를 내지 않는다(AC23).
- 실제로 들어올 수 있는 형식 이탈
  - `book`이나 `lps`에 그 마켓 키가 없음 → 그 쪽 행 0개(AC3)
  - `lps` 항목의 `order`가 null → 내 오퍼 행에서 제외(열린 오퍼가 아님)
  - Amount, Rate 빈 값 · 음수 · 숫자 아님 → AC23

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 |
|---|---|
| Amount 빈 값, 0, 음수 | 0 또는 그 값으로 검증해 "Minimum offer …" 오류, 새 오퍼 행과 안내 줄 없음, [Sign and post] 비활성 [기획] 프로토타입 `poBody` · `poRefA` |
| Rate 빈 값, 0 | 0으로 보고 "Rate must be …" 오류, 새 오퍼 행 없음, 예상 표의 금리와 이자는 0 기준 [기획] 프로토타입 `poBody` |
| Rate가 범위 밖이지만 양수(예: 20) | 오류 배너와 비활성 버튼. 새 오퍼 행과 안내 줄은 유효한 입력 기준(Amount > 0, Rate > 0)으로 그대로 보인다 [기획] 프로토타입 `poRefA`(`valid`) |
| 만기까지 남은 일수가 0(만기 당일) | 유효 기간 버튼 3개 모두 비활성이므로 게시할 수 없다. 체인 금리는 t = 1/365로 계산, 이자는 0 [기획] 프로토타입 `chainRate` · `poBody` |
| 유효 기간을 고르지 않음 | [Sign and post] 비활성, 도움말에 "Choose 1, 3 or 7 days to post. " [기획] 프로토타입 `poBody` |
| 지갑 잔액 < Amount | 경고 배너, 게시 허용, 게시된 오퍼는 자동 취소되지 않는다 [기획] 정책 · 확인 필요 |
| 확인 항목 미체크로 게시 시도 | "Confirm all three items", 데이터 변화 없음 [기획] 프로토타입 `submitOffer` |
| [Sign and post] 중복 클릭 | 첫 클릭에서 오퍼 1건을 만들고 모달을 닫으므로 같은 입력으로 두 번째 오퍼가 생기지 않는다. 다시 게시하려면 모달을 다시 열어야 한다 [기획] 프로토타입 `submitOffer`(`closeM`) |
| 권한 없음(`lp`가 아닌 역할) | `lp` 역할만 LP Console을 보므로 이 모달에 닿지 않는다. 역할 판정은 FND-001이 제공한다 [기획] 공통 문서 4장 |
| 외부 호출 실패(서명 · Tx) | 이 레포는 체인 · 백엔드를 호출하지 않는다(공통 문서 7장). 서명 · Tx 실패 처리는 범위 밖이다 |
| 그 마켓에 열린 오퍼가 하나도 없음 | AC15(Q3) |
| 내 오퍼가 Unfillable(잔량 > 지갑 잔액) | 목록에 넣지 않는다 [기획] 체결 불가 오퍼는 넣지 않는다 |
| 새 오퍼와 같은 눈금의 기존 오퍼 | 기존 오퍼 행 뒤에 새 오퍼 행, 낮은 금리 건수에 넣지 않는다(±0.005 기준) [기획] 프로토타입 `poRefA` |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 참고 정보를 A안(이 스펙)과 B안(LPC-004) 중 어느 쪽으로 개발하는가? 기획서는 라이선스 자문 결과에 따라 한 가지만 적용한다고 적었다(결정 대기). A안을 개발하지 않으면 이 스펙은 보류한다. |  |
| Q2 | 열린 오퍼 목록에서 뺄 오퍼를 누가 어떻게 거르는가? 화면 설명은 Unfillable · 만료 · 취소 · 전량 체결을 넣지 않는다고 적었지만, 프로토타입은 `book`(다른 LP 오퍼)을 거르지 않는다. (가) `book`은 열린 · 체결 가능한 오퍼만 담는다고 데이터 쪽이 보장하는가, 아니면 이 화면이 체결액 ≥ 총액, 만료일 경과 행을 거르는가? `book`에는 다른 LP의 Unfillable 여부 필드가 없다. (나) 내 오퍼의 Unfillable은 지갑 잔액만 보는가(프로토타입), LP-02 설명처럼 Enter Gate 밖인 경우도 넣는가? 상태가 Open인데 만료일이 지난 내 오퍼는 빼는가? |  |
| Q3 | 열린 오퍼가 0건일 때 표시는? 화면 설명은 'No open offers in this market yet', 프로토타입은 'No open offers in this market yet — yours would be the first'이고 입력이 유효하면 새 오퍼 행만 보이고 문구가 없다. 문구와 표시 조건(입력 유효 여부와 상관없이 문구를 보이는지)을 정해 달라. |  |
| Q4 | 화면 설명의 "상한 Max Order Validity"는 무엇이고 어디서 오는가? 예시 데이터 `globals`에 없고 프로토타입은 만기까지 남은 일수만 검사한다. 1 · 3 · 7일 중 상한을 넘는 버튼을 비활성으로 하는가, 이번 범위에서 빼는가? |  |
| Q5 | 모달을 열 때 Amount와 Rate의 초기값은? 프로토타입은 Amount 100000, Rate 9.5를 코드에 적었다(1단계 화면도 이 값). CLAUDE.md는 화면 코드에 데이터 값을 직접 적지 않게 한다. 빈 칸으로 여는가, 정해진 값(어디서 받는가)으로 여는가? |  |
| Q6 | Base 마켓 가격 눈금 간격은 Morpho 확인 대기다(기획 [확인 필요]). 이번 개발은 예시 데이터 `PTICK`(0.0001, 가격 기준 눈금)과 AC24 식으로 진행해도 되는가? |  |
| Q7 | 공통 기준 B22(금액을 부동소수로 계산하지 않음)와 프로토타입의 부동소수 이자 계산이 다르다. 이자 · Lender Fee · 만기 수령액을 어떤 정밀도로 계산하고 표시할 때 어떤 방식으로 소수 둘째 자리로 맞추는가(반올림 · 내림)? 생성되는 오퍼의 `rate`는 프로토타입처럼 환산값 전체 자릿수를 저장하는가? |  |
| Q8 | LP-02 설명은 오퍼 취소가 확정되기 전 '취소 중'일 때 같은 마켓 재게시를 막는다고 적었다. 이 레포에는 취소 중 상태가 없다(취소가 즉시 반영). 이 스펙에서 게시 차단을 다루는가, LPC-002 또는 체인 연동 단계로 넘기는가? |  |
