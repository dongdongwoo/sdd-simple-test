# LPC-004: LP Console › Post offer B안 — 참고 금리 1개 (Modal)

- 상태: 초안
- 기획 문서: docs/planning/lpc-post-offer-b.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 15개, AC 37개, 예시 16행, 미결 질문 8개
- 추정 항목: 없음
- 기획 문서 안에서 서로 다른 곳
  - 화면 설명 B "Offer valid for … 상한 Max Order Validity"는 프로토타입(`poBody`)과 예시 데이터에 없다. 프로토타입은 만기만 상한으로 쓴다. 이 스펙은 만기 상한만 정하고 Max Order Validity는 Q3에 올렸다.
  - 화면 설명 D "[Sign and post] BitGo 서명 · CancelAndMake 1 Tx · 최초 1회 USDC approve · setIsAuthorized"는 프로토타입(`submitOffer`)에 서명 단계가 없고 오퍼 기록과 활동 기록만 남긴다. 이 스펙은 프로토타입대로 기록까지만 정하고 서명 연동과 실패 처리는 Q5에 올렸다.
  - 기획 문서의 프로토타입 `lpRef`는 `lpBook`을 부르지만 이 기획 문서에는 `lpBook`이 없다. "입력 · 검증 · 게시 규칙은 LPC-003과 같아야 한다"는 주의에 따라 LPC-003 기획 문서(docs/planning/lpc-post-offer-a.md)의 `lpBook`과 LPC-002 기획 문서(docs/planning/lpc-offers.md)의 `lpUnfill`, `lpEv` 정의를 근거로 썼다.
- 범위에서 뺀 것
  - A안 오퍼 목록(LPC-003): 이 기획 문서의 "이번 범위에서 빼는 것"
  - 기획 비교용 A안 · B안 전환 줄: 같은 곳. "실제 화면에는 이 줄이 없습니다"
  - B안 상태 미리보기 줄(①②③ 전환 칩): 프로토타입에서 기획 비교 줄과 같은 묶음(`varbar`)에 있는 시뮬레이터 장치로 보고 뺐다. 실제 화면에 둘지는 Q2
  - 금리 변경: 2단계
  - BitGo 서명, CancelAndMake Tx, USDC approve · setIsAuthorized 실제 전송: 공통 문서 7장 "실제 체인 조회와 백엔드 연동은 이번 범위 밖"(서명 단계를 화면에서 어떻게 보일지는 Q5)
  - 만료 시 미체결 잔량 자동 취소, Unfillable 표시와 해제: 오퍼 목록과 상태를 맡은 LPC-002 범위
  - 모달을 여는 [Post offer] 버튼과 게시 가능 마켓 목록: LPC-002
  - 화면 틀, 메뉴, 역할 전환, 공통 부품(모달, 표, 배너, 토스트), 감사 기록 함수: FND-001

## 1. 목적

승인 LP가 LP Console에서 한 마켓에 고정 금리 대여 오퍼를 게시할 때, 다른 대여자의 오퍼 목록 대신 참고 금리 1개만 보여 주고(B안), 입력한 금리가 가격 눈금에 맞춰 실제로 게시될 온체인 금리와 만기 수령 예정액을 확인한 뒤 오퍼를 게시하게 한다.

## 2. 범위

### 포함

- Post offer 모달 B안: 머리, 마켓 안내 배너, 참고 금리 카드(① 마지막 체결 금리, ② 가장 낮은 열린 오퍼 금리, ③ 없음), [Use this rate]
- 입력: Amount, Rate, Offer valid for
- 검증: 최소 금액, 금리 범위, 유효 기간과 만기, 지갑 잔액 부족 경고
- 체인 금리 환산(가격 눈금)과 "If taken today" 표, 안내 문구
- 확인 항목 3개, [Sign and post] 활성 조건, 게시 결과(오퍼 기록, 활동 · 감사 기록, 토스트, Offers 화면 이동)

### 제외

- A안 오퍼 목록(LPC-003)
- 기획 비교용 A안 · B안 전환 줄, B안 상태 미리보기 줄(Q2)
- 금리 변경(2단계)
- BitGo 서명과 온체인 Tx 실제 전송(Q5)
- 오퍼 만료 처리, Unfillable 표시(LPC-002)
- 모달을 여는 버튼과 게시 가능 마켓 판정(LPC-002)
- 화면 틀, 역할, 공통 부품, 감사 기록 함수(FND-001)

## 3. 요구사항

이 장에서 "오늘"은 `SAMPLE.today`, `dday`, `ddl`, `mname`, `fmt`는 공통 문서 8장의 정의, "체인 금리 환산"은 R9의 규칙이다. "대상 마켓"은 모달을 연 마켓, "내 기관"은 `LPA`다.

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | LPC-002의 [Post offer]로 대상 마켓을 받아 모달을 연다. 제목은 "Post offer"이고, [✕]와 [Cancel]은 아무것도 바꾸지 않고 모달을 닫는다. 열 때 Amount는 100000, Rate는 9.5, Offer valid for는 선택 없음, 확인 항목은 모두 미체크다 | [기획] 프로토타입 `postOffer`, `poBody` 머리와 `mf` |
| R2 | 모달 위에 대상 마켓 안내 배너를 보인다: `<mname> · LLTV <lltv>% · matures <mat> (<ddl>). Borrowers only take offers (Taker). Approved LPs and Earn vaults only post them (Maker).` | [기획] 1단계 화면, `poBody` banner neu |
| R3 | 참고 금리는 한 개만 고른다. ① 대상 마켓의 `lastFill`이 있으면 그 금리를 체인 금리 환산한 값과 체결 시각, ② 없으면 대상 마켓의 열린 오퍼 중 체인 금리가 가장 낮은 것, ③ 둘 다 없으면 없음. 열린 오퍼는 `book[대상 마켓]`의 각 행(금리를 체인 금리 환산)과 `lps[대상 마켓]` 중 내 기관의 행으로 오퍼 상태가 Open 또는 Partially Filled이고 Unfillable이 아닌 것(저장된 `order.rate`)이다. 내 오퍼의 Unfillable은 미체결 잔량(`tot − fill`)이 `lpBal`보다 큰 것이다 | [기획] 화면 설명 A "보여 주는 순서", `lpRef`; lpc-post-offer-a.md `lpBook`; lpc-offers.md `lpUnfill` |
| R4 | 참고 금리 카드는 제목 "Reference rate", 설명 "One rate only. Other lenders' offers and amounts are not shown."과 고른 경우의 문구를 보인다. 금액, 오퍼 수, 게시자는 보이지 않는다. ②가 내 오퍼면 "this is your own offer"를 덧붙인다 | [기획] 화면 설명 A "표시 범위", `poRefB` |
| R5 | ①과 ②에는 [Use this rate]가 있고, 누르면 참고 금리를 소수 둘째 자리로 반올림한 값을 Rate에 넣는다. ③에는 버튼이 없다 | [기획] 화면 설명 A "[Use this rate]", `poUse`, `poRefB` |
| R6 | Amount (USDC) * 입력. 도움말은 `Min <fmt(minLend,0)> · wallet <fmt(lpBal,0)>`. 값이 `globals.minLend` 이상이어야 게시할 수 있다 | [기획] 화면 설명 B "Amount *", `poBody` errs |
| R7 | Rate (% a year, fixed) * 입력. 도움말은 `<RATE_BAND[0]>% – <RATE_BAND[1]>% (config)`. 입력 금리가 `RATE_BAND` 양 끝을 포함한 범위 안이어야 게시할 수 있다 | [기획] 화면 설명 B "Rate *", `poBody` errs |
| R8 | Offer valid for * 는 1 day, 3 days, 7 days 중 하나를 고른다. 일수가 대상 마켓의 `dday(mat)`보다 크면 그 칩은 비활성이다. 도움말은 선택 전에는 "Choose 1, 3 or 7 days to post. "로 시작하고, 뒤에 "How long borrowers can take this offer. It cannot run past maturity, and the amount not taken by then is cancelled automatically."가 붙는다 | [기획] 화면 설명 B "Offer valid for *", `poBody` |
| R9 | 체인 금리 환산: t = max(dday(mat), 1) ÷ 365, p = 1 ÷ (1 + r/100 × t), q = p를 `PTICK` 배수 중 가장 가까운 값으로 반올림, 체인 금리 = (1/q − 1) ÷ t × 100 | [기획] 화면 설명 C, `chainRate` |
| R10 | "If taken today" 표를 6행으로 보인다: Rate you entered, Actual rate(체인 금리, 강조 행, 보조 문구 "On chain · nearest price tick to the rate you entered"), Lent, Interest to maturity, Lender fee, Receive at maturity. 이자 = 금액 × 체인 금리/100 × max(dday(mat), 0)/365, Lender fee = 이자 × `globals.lenderFee`/100, 수령 예정 = 금액 + 이자 − Lender fee | [기획] 화면 설명 C, `poBody` table |
| R11 | 표 아래 안내 문구를 보이고, 금액이 `lpBal`보다 크면 지갑 부족 경고 배너를 보인다. 경고가 있어도 게시할 수 있다 | [기획] 정책 "지갑 잔액이 금액보다 작아도 게시 가능", `poBody` muted, `short` |
| R12 | 확인 항목 3개를 체크 상자로 보이고 "All three are required."를 보인다. 3개가 모두 체크되지 않은 채 [Sign and post]를 누르면 게시하지 않는다 | [기획] 화면 설명 D "확인 3개", `submitOffer` |
| R13 | 입력 오류가 있으면 오류 배너를 보이고, 입력 오류가 있거나 유효 기간을 고르지 않았으면 [Sign and post]는 비활성이다 | [기획] `poBody` errs, `mf` |
| R14 | 게시하면 대상 마켓의 `lps` 맨 앞에 내 기관의 새 오퍼 행을 더하고, 활동 기록(`lpEvents`)과 감사 기록을 남기고, 모달을 닫고, 토스트를 보이고, Offers 화면(`lp_offers`)으로 간다 | [기획] `submitOffer`; lpc-offers.md `lpEv` |
| R15 | 화면에 보이는 금리는 체인 금리를 주로, 입력 금리를 보조로 보인다(예상 표, 안내 문구, 활동 기록) | [기획] 화면 설명 C "화면 · 오퍼 목록 · 활동 기록에는 온체인 금리를 표시하고 입력 금리는 보조로" |

## 4. 수용 기준 (AC)

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | 게시 가능한 마켓 | LPC-002의 [Post offer]를 누른다 | 제목 "Post offer"인 모달이 열리고 Amount 100000, Rate 9.5, 유효 기간 미선택, 확인 항목 3개 미체크다 | [기획] `postOffer` |
| AC2 | R1 | 모달에서 입력을 바꾼 상태 | [✕] 또는 [Cancel]을 누른다 | 모달이 닫히고 `lps`, `lpEvents`, 감사 기록, `seq.ord`가 바뀌지 않는다 | [기획] `closeM` |
| AC3 | R1 | 모달을 닫았다가 같은 마켓으로 다시 연다 | 다시 연다 | 이전 입력이 남지 않고 AC1의 초기값으로 열린다 | [기획] `postOffer`가 매번 `UI.po`를 새로 만든다 |
| AC4 | R2 | 모달이 열림 | 배너를 읽는다 | R2 형식의 문구가 대상 마켓의 `col`, `mat`, `lltv`, `ddl(mat)`로 채워진다 | [기획] `poBody` banner |
| AC5 | R3 | 대상 마켓에 `lastFill`이 있다 | 모달을 연다 | 열린 오퍼 유무와 관계없이 ①을 고르고, 금리는 `lastFill.rate`의 체인 금리 환산값이다 | [기획] `lpRef` |
| AC6 | R3 | `lastFill`이 없고 열린 오퍼가 1건 이상 | 모달을 연다 | ②를 고르고, 금리는 R3의 열린 오퍼 중 가장 낮은 체인 금리다 | [기획] `lpRef`, `lpBook` |
| AC7 | R3 | `lastFill`이 없고 열린 오퍼가 0건 | 모달을 연다 | ③을 고른다 | [기획] `lpRef` |
| AC8 | R3 | 내 기관의 오퍼가 Filled, Cancelled, Expired이거나, Open · Partially Filled라도 미체결 잔량이 `lpBal`보다 크다 | ② 후보를 정한다 | 그 오퍼는 후보에서 빠진다 | [기획] lpc-post-offer-a.md `lpBook`, lpc-offers.md `lpUnfill` |
| AC9 | R3 | `lps[대상 마켓]`에 다른 기관의 행이 있다 | ② 후보를 정한다 | 다른 기관의 `lps` 행은 후보가 아니다. 다른 기관 오퍼는 `book`에서만 온다 | [기획] lpc-post-offer-a.md `lpBook` |
| AC10 | R3 | 가장 낮은 체인 금리가 `book` 행과 내 오퍼에 같게 있다 | ② 후보를 정한다 | `book` 행을 고르고 "this is your own offer"를 붙이지 않는다 | [기획] lpc-post-offer-a.md `lpBook`(`book` 행을 먼저 넣고 금리 오름차순 정렬) |
| AC11 | R4 | 어느 경우든 | 카드를 읽는다 | 제목 "Reference rate"와 설명 "One rate only. Other lenders' offers and amounts are not shown."이 있고, 금액, 오퍼 수, 기관 이름이 카드에 없다 | [기획] 화면 설명 A "표시 범위" |
| AC12 | R4 | ① | 카드를 읽는다 | "Last taken rate in this market", `<fmt(금리,2)>%`, `Taken <lastFill.at> · on chain`을 보인다 | [기획] `poRefB` |
| AC13 | R4 | ② | 카드를 읽는다 | "Lowest open offer in this market", `<fmt(금리,2)>%`, "No offer has been taken in this market yet"을 보이고, 고른 오퍼가 내 오퍼면 뒤에 " · this is your own offer"를 붙인다 | [기획] `poRefB` |
| AC14 | R4 | ③ | 카드를 읽는다 | "Reference rate", "No reference yet", "No offer has been taken and no offer is open in this market."을 보인다 | [기획] `poRefB` |
| AC15 | R5 | ① 또는 ② | [Use this rate]를 누른다 | Rate 입력값이 참고 금리를 소수 둘째 자리로 반올림한 값이 되고, 예상 표와 검증이 새 값으로 다시 계산된다. 다른 입력은 그대로다 | [기획] `poUse` |
| AC16 | R5 | ③ | 카드를 본다 | [Use this rate] 버튼이 없다 | [기획] `poRefB` |
| AC17 | R6 | 모달이 열림 | Amount 도움말을 읽는다 | `Min <fmt(globals.minLend,0)> · wallet <fmt(lpBal,0)>` | [기획] `poBody` |
| AC18 | R6 | Amount가 `globals.minLend` 미만이거나 비어 있다 | 값을 바꾼다 | 오류 `Minimum offer <fmt(minLend,0)> USDC`가 생긴다. `minLend`와 같으면 이 오류가 없다 | [기획] `poBody` errs |
| AC19 | R7 | 모달이 열림 | Rate 도움말을 읽는다 | `<RATE_BAND[0]>% – <RATE_BAND[1]>% (config)` | [기획] `poBody` |
| AC20 | R7 | Rate가 `RATE_BAND[0]` 미만, `RATE_BAND[1]` 초과, 또는 비어 있다 | 값을 바꾼다 | 오류 `Rate must be <RATE_BAND[0]>% – <RATE_BAND[1]>%`가 생긴다. 양 끝 값은 오류가 아니다. 판정은 체인 금리가 아니라 입력 금리로 한다 | [기획] `poBody` errs |
| AC21 | R8 | 대상 마켓의 `dday(mat)`가 n | 칩을 본다 | 일수가 n보다 큰 칩은 비활성이고 고를 수 없다. n 이하인 칩은 고를 수 있고, 고른 칩은 선택 상태로 보인다 | [기획] `poBody` chips |
| AC22 | R8 | 유효 기간 선택 전과 후 | 도움말을 읽는다 | 선택 전에는 "Choose 1, 3 or 7 days to post. "로 시작하고 선택 후에는 그 문장 없이 나머지 문장만 보인다 | [기획] `poBody` |
| AC23 | R9 | 입력 금리 r, 대상 마켓 만기 | 체인 금리를 구한다 | R9 식의 값이다. `PTICK`은 `web/data/sample.js`에서 읽는다 | [기획] `chainRate` |
| AC24 | R10 | 입력이 바뀜 | 표를 읽는다 | 6행이 R10 순서로 있고, 값은 입력 금리 `fmt(r,2)%`, 체인 금리 `fmt(cr,2)%`, `fmt(금액) USDC`, `fmt(이자) USDC`, `fmt(Lender fee) USDC`, `fmt(수령 예정) USDC`다. 비어 있는 금액 · 금리는 0으로 계산한다 | [기획] `poBody` table |
| AC25 | R10 | 모달이 열림 | Actual rate 행을 본다 | 행 이름이 "Actual rate — your offer is posted at this rate"이고 보조 문구 "On chain · nearest price tick to the rate you entered"가 있으며, 다른 행과 구분되는 강조 행 표시가 있다 | [기획] 화면 설명 C "주황색 강조 행" |
| AC26 | R10 | `globals.lenderFee`가 f | Lender fee 행을 읽는다 | 이름은 `Lender fee <fmt(f)>% of interest`. 수수료가 0이 아니면 값 앞에 "− "가 붙고, 0이면 붙지 않는다 | [기획] `poBody` table |
| AC27 | R11, R15 | 모달이 열림 | 안내 문구를 읽는다 | `Borrowers see and take <fmt(cr,2)>%, not <fmt(r,2)>%. Midnight fills only at fixed price ticks, so the posted rate is the nearest tick to what you enter. Interest and the amount you receive are calculated at <fmt(cr,2)>%.` 뒤에 수수료 문장, 끝에 "USDC stays in your wallet until a borrower takes the offer."가 온다. 수수료 문장은 f가 0이면 "No lender fee at the moment (0%).", 아니면 `Lender fee <fmt(f)>% of interest is deducted at take.` | [기획] `poBody` muted |
| AC28 | R11 | 금액이 `lpBal`보다 크다 | 금액을 바꾼다 | 경고 배너 "Wallet balance is below the offer amount — the offer shows Unfillable until USDC is deposited (Wallet menu). It is not cancelled."가 보이고, 이것만으로는 [Sign and post]가 비활성이 되지 않는다. 금액이 `lpBal` 이하면 배너가 없다 | [기획] 정책, `poBody` short |
| AC29 | R12 | 모달이 열림 | 확인 항목을 읽는다 | 체크 상자 3개가 "I will hold this lending to maturity and claim the repayment myself after maturity.", "If a borrower does not repay, the collateral is sold to repay lenders. Any shortfall is my loss.", "DAP is not the counterparty to this lending and does not recommend its terms." 순서로 있고 아래에 "All three are required."가 있다 | [기획] `poBody` checks |
| AC30 | R12 | 확인 항목 중 하나 이상 미체크, [Sign and post] 활성 | [Sign and post]를 누른다 | 토스트 "Confirm all three items"가 보이고, 모달은 열린 채이며 `lps`, `lpEvents`, 감사 기록, `seq.ord`가 바뀌지 않는다 | [기획] `submitOffer` |
| AC31 | R13 | 오류가 1개 이상 | 화면을 본다 | 오류를 AC18, AC20 순서로 " · "로 이은 오류 배너가 보이고 [Sign and post]가 비활성이다. 오류가 없으면 배너가 없다 | [기획] `poBody` errs |
| AC32 | R13 | 오류가 없고 유효 기간 미선택 | 화면을 본다 | [Sign and post]가 비활성이다. 유효 기간을 고르면 활성이 된다 | [기획] `poBody` mf |
| AC33 | R14 | 오류 없음, 유효 기간 d일 선택, 확인 3개 체크 | [Sign and post]를 누른다 | `lps[대상 마켓]` 맨 앞에 `{lp: LPA.lp, order: {id, rate: 체인 금리, req: 입력 금리, fill: 0, tot: 금액, exp, st: "Open"}, sup: 0, recv: 0, loss: 0, st: null}`이 더해진다. id는 `"ORD-" + seq.ord`이고 `seq.ord`는 1 늘어난다. exp는 오늘 + d일의 UTC 날짜를 `MM-DD`로 쓴 값이다 | [기획] `submitOffer`, `nextOrd` |
| AC34 | R14, R15 | AC33으로 게시 | 활동 기록을 읽는다 | `lpEvents` 맨 앞에 [현재 시각, "Offer posted", `<id> · <mname> · <fmt(금액,0)> USDC · <fmt(체인 금리,2)>% on chain (entered <fmt(입력 금리,2)>%) · expires <exp> · 1 tx`]가 더해지고, 감사 기록에 action "LP · Offer posted", target `LPA.inv`, reason 같은 상세 문구로 1건이 더해진다 | [기획] `submitOffer`; lpc-offers.md `lpEv` |
| AC35 | R14 | AC33으로 게시 | 게시 직후 화면을 본다 | 모달이 닫히고 토스트 `Offer posted — <id>`가 보이고 Offers 화면(`lp_offers`)이 보인다 | [기획] `submitOffer` |
| AC36 | R14 | AC33으로 게시 | `lpBal`을 읽는다 | 바뀌지 않는다(USDC는 체결 때 나간다) | [기획] 화면 설명 D "USDC는 체결 시 출금(선예치 없음)" |
| AC37 | R3, R5 | ① 또는 ②의 참고 금리를 [Use this rate]로 넣음 | 표를 읽는다 | Actual rate는 넣은 값(소수 둘째 자리 금리)을 다시 체인 금리 환산한 값이다 | [기획] `poUse`, `chainRate` |

### 4.1 예시

공통 조건: `web/data/sample.js`의 `SAMPLE`과 상수를 그대로 쓰고(오늘 2026-11-17T08:00Z, `PTICK` 0.0001, `RATE_BAND` [4, 15], `minLend` 10000, `lenderFee` 0, `lpBal` 420000, `seq.ord` 2300), 대상 마켓은 따로 적지 않으면 MKT-1209(ACRED, 만기 2026-12-09, `dday` 22)다. "변경:"은 그 행에서만 바꾼 데이터다.

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | 모달을 연다 | 배너 "ACRED · 2026-12-09 · LLTV 55% · matures 2026-12-09 (D-22). Borrowers only take offers (Taker). Approved LPs and Earn vaults only post them (Maker)." | AC4 |
| EX2 | 모달을 연다(`lastFill` 9.1, 11-15 13:02) | ①: "Last taken rate in this market", "9.18%", "Taken 11-15 13:02 · on chain", [Use this rate] 있음 | AC5, AC12 |
| EX3 | EX2에서 [Use this rate] | Rate 입력 9.18, Actual rate 9.18%, "Rate you entered" 9.18% | AC15, AC37 |
| EX4 | 변경: `lastFill`에서 MKT-1209 삭제. 모달을 연다 | ②: 후보는 `book` 체인 금리 9.01%, 9.34%, 9.34%, 9.68%, 10.01%와 내 ORD-2207 9.18%(미체결 300,000 ≤ 420,000). "Lowest open offer in this market", "9.01%", "No offer has been taken in this market yet" | AC6, AC13 |
| EX5 | 변경: `lastFill`에서 MKT-1209 삭제, `book.MKT-1209`를 빈 배열로. 모달을 연다 | ②: "9.18%", "No offer has been taken in this market yet · this is your own offer" | AC6, AC13 |
| EX6 | EX5에 더해 `lpBal` 200000 | ORD-2207 미체결 300,000 > 200,000이므로 후보에서 빠짐. ③: "Reference rate", "No reference yet", "No offer has been taken and no offer is open in this market.", [Use this rate] 없음 | AC7, AC8, AC14, AC16 |
| EX7 | 모달을 연다(초기값) | Amount 도움말 "Min 10,000 · wallet 420,000", Rate 도움말 "4% – 15% (config)", 표: 9.50% / 9.51% / 100,000.00 USDC / 573.27 USDC / "Lender fee 0.00% of interest" 0.00 USDC / 100,573.27 USDC, 오류 배너 없음, [Sign and post] 비활성 | AC1, AC17, AC19, AC24, AC26, AC32 |
| EX8 | 초기값 | 안내 문구 "Borrowers see and take 9.51%, not 9.50%. Midnight fills only at fixed price ticks, so the posted rate is the nearest tick to what you enter. Interest and the amount you receive are calculated at 9.51%. No lender fee at the moment (0%). USDC stays in your wallet until a borrower takes the offer." | AC27 |
| EX9 | 변경: `globals.lenderFee` 10. 초기값 | Lender fee 행 "Lender fee 10.00% of interest" "− 57.33 USDC", Receive at maturity 100,515.94 USDC, 수수료 문장 "Lender fee 10.00% of interest is deducted at take." | AC26, AC27 |
| EX10 | 대상 마켓 MKT-1120(만기 2026-11-20, `dday` 3)으로 모달을 연다 | 1 day, 3 days 활성, 7 days 비활성 | AC21 |
| EX11 | Amount 5000 | 오류 배너 "Minimum offer 10,000 USDC", [Sign and post] 비활성. Amount 10000이면 오류 없음 | AC18, AC31 |
| EX12 | Rate 3.9, 그다음 16, 그다음 4, 그다음 15 | 3.9와 16: 오류 "Rate must be 4% – 15%". 4와 15: 오류 없음 | AC20 |
| EX13 | Amount 5000, Rate 16 | 오류 배너 "Minimum offer 10,000 USDC · Rate must be 4% – 15%" | AC31 |
| EX14 | Amount 500000, 3 days 선택 | 지갑 부족 경고 배너 보임, 오류 배너 없음, [Sign and post] 활성 | AC28, AC32 |
| EX15 | 초기값, 3 days 선택, 확인 2개만 체크, [Sign and post] | 토스트 "Confirm all three items", 모달 열림, 데이터 변화 없음 | AC30 |
| EX16 | 초기값, 3 days 선택, 확인 3개 체크, [Sign and post] | `lps.MKT-1209[0].order` = {id "ORD-2300", rate 9.5110…(체인 금리), req 9.5, fill 0, tot 100000, exp "11-20", st "Open"}, `seq.ord` 2301, `lpEvents[0]` 사건 "Offer posted", 상세 "ORD-2300 · ACRED · 2026-12-09 · 100,000 USDC · 9.51% on chain (entered 9.50%) · expires 11-20 · 1 tx", 토스트 "Offer posted — ORD-2300", Offers 화면 표시, `lpBal` 420000. 같은 방식으로 한 번 더 게시하면 id "ORD-2301" | AC33, AC34, AC35, AC36 |

## 5. 인터페이스·데이터 변경

- API, DB 스키마, 컨트랙트 호출: 없음(공통 문서 7장, 실제 체인 · 백엔드 연동은 범위 밖. 서명 표현은 Q5)
- 진입: LPC-002의 [Post offer]가 대상 마켓 ID(`markets[].id`)를 넘겨 이 모달을 연다. 화면 키는 LP-M1B, 화면 이름은 `lp_offers`(모달)다.
- 읽는 데이터(`web/data/sample.js`, 필드 이름 그대로): `SAMPLE.today`, `markets[]`(`id`, `col`, `mat`, `lltv`), `lastFill[마켓 ID]`(`rate`, `at`), `book[마켓 ID]`([금리, 총액, 체결액, 만료일]), `lps[마켓 ID][]`(`lp`, `order.rate`, `order.fill`, `order.tot`, `order.st`), `globals.minLend`, `globals.lenderFee`, `lpBal`, `seq.ord`, 상수 `LPA`, `RATE_BAND`, `PTICK`
- 쓰는 데이터
  - `lps[마켓 ID]` 맨 앞에 행 1개(AC33 형식). 필드는 모두 기존 필드이며 `order.req`(입력 금리)는 예시 데이터에 이미 있는 필드다. 마켓 키가 없으면 새 배열로 만든다.
  - `seq.ord` 1 증가
  - `lpEvents` 맨 앞에 [시각, 사건, 상세] 1건
  - `audit` 1건(FND-001의 감사 기록 함수로)
- 새 필드: 없음

### 5.1 입력 계약

- 보장하는 곳: 이 기능이 처리한다. 사용자 입력(Amount, Rate)은 비어 있거나 숫자가 아니면 규칙을 만족하지 않는 값으로 보고 해당 오류를 내며, 계산에는 0을 쓴다. 데이터(`web/data/sample.js`)는 공통 문서 7장 형식을 따른다고 보고, 대상 마켓의 `lastFill`, `book`, `lps` 키가 없으면 각각 없음, 빈 목록, 빈 목록으로 본다.
- 실제로 들어올 수 있는 형식 이탈
  - 대상 마켓의 `lastFill`, `book`, `lps` 키 없음(MKT-0309B 등)
  - `lps` 행의 `order`가 null(오퍼 없이 공급만 있는 행)
  - Amount, Rate 입력 칸이 비어 있음

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 |
|---|---|
| Amount가 비어 있거나 숫자가 아님 | 최소 금액 오류를 내고 계산은 금액 0으로 한다. [Sign and post] 비활성. [기획] `poBody` |
| Rate가 비어 있음 | 금리 범위 오류를 내고 계산은 금리 0(체인 금리 0.00%)으로 한다. [Sign and post] 비활성. [기획] `poBody` |
| 금액이 지갑 잔액보다 큼 | 경고 배너만 보이고 게시할 수 있다(AC28). [기획] 정책 |
| 대상 마켓의 `dday(mat)`가 7 미만 | 그보다 긴 칩은 비활성(AC21). `dday`가 0이면 세 칩이 모두 비활성이라 게시할 수 없다. [기획] `poBody` |
| `lastFill`은 있고 열린 오퍼는 없음 | ①을 보인다(AC5). [기획] `lpRef` |
| `lps` 행의 `order`가 null | ② 후보가 아니다. [기획] `lpOpen` |
| 내 오퍼가 Unfillable | ② 후보에서 뺀다(AC8). [기획] `lpBook` |
| 확인 항목 미체크로 [Sign and post] | 토스트만 보이고 게시하지 않는다(AC30). [기획] `submitOffer` |
| `lp`가 아닌 역할 | LP Console이 보이지 않으므로 이 모달을 열 수 없다. 역할 판정은 FND-001이 제공한다. [기획] 공통 문서 4장 |
| 모달이 열린 동안 LP 승인 해제, 마켓 New Borrow Blocked, Exposed OFF 또는 만기 경과 | Q6 답변으로 확정한다 |
| 서명 거절 · 실패, Tx 실패 | Q5 답변으로 확정한다 |
| [Sign and post]를 빠르게 두 번 누름 | Q7 답변으로 확정한다 |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | [결정 대기] 참고 정보는 A안(LPC-003) · B안(이 스펙) 중 하나만 적용한다(라이선스 자문 결과에 따름). 이 스펙을 개발하는가? 두 안을 모두 구현해 둔다면 LPC-002의 [Post offer]가 어느 모달을 여는지, 무엇으로 전환하는지 정해 달라 | |
| Q2 | 프로토타입의 "B안 상태 미리보기" 줄(이 마켓 데이터 / 체결 없음 → 최저 오퍼 / 체결 · 오퍼 모두 없음)은 기획 비교 줄과 같은 묶음에 있어 이 스펙에서 뺐다. 실제 화면에 두지 않는 것이 맞는가? | |
| Q3 | 화면 설명 B는 Offer valid for의 상한으로 "Max Order Validity"를 적었지만 프로토타입과 예시 데이터(`globals`)에 이 값이 없다. 1단계에서 이 상한을 적용하는가? 적용하면 값과 위치(Lending Settings 항목 등)는? | |
| Q4 | 공통 기준 B22는 금액을 부동소수로 계산하지 않게 한다. 이자 · Lender fee · 수령 예정액의 계산 정밀도와 반올림 방식(표시 소수 2자리에서 반올림하는지), Amount 입력에 허용하는 소수 자릿수를 정해 달라. 체인 금리 자체(R9)는 금리이므로 B22 대상이 아닌 것으로 봐도 되는가? | |
| Q5 | [Sign and post]의 BitGo 서명, CancelAndMake 1 Tx, 최초 USDC approve · setIsAuthorized는 이 레포에서 실제로 전송하지 않는다. 1단계 화면에서 서명 단계(서명 중 · 완료 표시, 추가 인증 없음)를 따로 보이는가, 프로토타입처럼 누르면 바로 게시 완료로 처리하는가? 서명 거절 · Tx 실패를 흉내 내야 한다면 그때 모달 유지 여부와 문구는? | |
| Q6 | 모달이 열린 뒤 게시 전에 LP 승인 해제, 대상 마켓 New Borrow Blocked, Exposed OFF, 만기 경과가 생기면 [Sign and post]에서 다시 확인해 막는가? 막는다면 문구는? (프로토타입은 다시 확인하지 않는다) | |
| Q7 | [Sign and post]를 빠르게 연달아 누르면 오퍼가 1건만 생겨야 하는가? (프로토타입은 첫 클릭에 모달을 닫으므로 2건이 생기는 경로를 정하지 않았다) | |
| Q8 | [확인 필요] Base 마켓 가격 눈금 간격은 Morpho 확인 전이다(예시 데이터 `PTICK` 0.0001은 시뮬레이터 예시값). 이 스펙은 `PTICK`을 데이터에서 읽으므로 코드는 바뀌지 않지만, 4.1 예시의 체인 금리 값은 눈금이 바뀌면 다시 계산해야 한다. 1단계는 0.0001로 개발하는가? | |
