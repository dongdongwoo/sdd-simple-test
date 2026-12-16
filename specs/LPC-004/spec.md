# LPC-004: LP Console › Post offer B안 — 참고 금리 1개 (Modal)

- 상태: 초안
- 기획 문서: docs/planning/lpc-post-offer-b.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 15개, AC 39개, 예시 17행, 미결 질문 22개
- 추정 항목: 없음
- 검토 리포트(spec-review.md, spec-review-2.md) 반영: Q9 ~ Q22 추가, Q4 수정(B22가 "API가 있는 변경" 절에 있음). 사람 답변 점검 대상 없음
- 기획 문서 안에서 서로 다른 곳(기획 문서의 "셋이 다르면 본문 우선, 차이는 미결 질문" 규칙을 따랐다)
  - ① 참고 금리: 본문 "가장 최근 체결 금리(온체인)"와 프로토타입 `lpRef`(`lastFill.rate`를 오늘 기준으로 다시 환산, 1단계 화면 9.18%)가 다르다. 본문대로 저장값을 그대로 보이게 했다(EX2 9.10%). Q11
  - ② 후보의 Unfillable: lpc-offers.md 본문 "지갑 잔액 부족 · Enter Gate 밖"과 프로토타입 `lpUnfill`(잔액만)이 다르다. 본문대로 Enter Gate 밖도 뺀다. 판정 방법은 Q9
  - ② 후보의 만료: lpc-offers.md 정책 "만료는 … 유효기간으로 계산"과 프로토타입 `lpOpen`(저장된 `st`만)이 다르다. 본문대로 유효 기간이 지난 내 오퍼를 뺀다. 판정 기준은 Q10
  - 유효 기간 상한: 본문 "만기를 넘을 수 없음"과 프로토타입 `n>left`가 `dday`의 반올림 때문에 갈린다(일수 = `dday`면 만기일 00:00Z를 넘을 수 있음). 규칙은 바꾸지 않고 Q12에 올렸다
  - 강조 행 색: 본문 "주황색 강조 행"에 맞는 색 토큰이 없다. Q22
  - 화면 설명 B "Offer valid for … 상한 Max Order Validity"는 프로토타입(`poBody`)과 예시 데이터에 없다. 프로토타입은 만기만 상한으로 쓴다. 이 스펙은 만기 상한만 정하고 Max Order Validity는 Q3에 올렸다.
  - 화면 설명 D "[Sign and post] BitGo 서명 · CancelAndMake 1 Tx · 최초 1회 USDC approve · setIsAuthorized"는 프로토타입(`submitOffer`)에 서명 단계가 없고 오퍼 기록과 활동 기록만 남긴다. 이 스펙은 프로토타입대로 기록까지만 정하고 서명 연동과 실패 처리는 Q5에 올렸다.
  - 기획 문서의 프로토타입 `lpRef`는 `lpBook`을 부르지만 이 기획 문서에는 `lpBook`이 없다. "입력 · 검증 · 게시 규칙은 LPC-003과 같아야 한다"는 주의에 따라 LPC-003 기획 문서(docs/planning/lpc-post-offer-a.md)의 `lpBook`과 LPC-002 기획 문서(docs/planning/lpc-offers.md)의 `lpUnfill`, `lpEv` 정의를 근거로 썼다.
- 범위에서 뺀 것
  - A안 오퍼 목록(LPC-003): 이 기획 문서의 "이번 범위에서 빼는 것"
  - 기획 비교용 A안 · B안 전환 줄: 같은 곳. "실제 화면에는 이 줄이 없습니다"
  - B안 상태 미리보기 줄(①②③ 전환 칩): 기획 문서의 "실제 화면에는 이 줄이 없습니다"는 기획 비교 줄에만 붙어 있고, 이 줄을 뺄 근거는 기획 문서에 없다. 프로토타입에서 같은 묶음(`varbar`)에 있어 요구사항에 넣지 않았고, 넣을지는 Q2 답변으로 정한다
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
| R3 | 참고 금리는 한 개만 고른다. ① 대상 마켓의 `lastFill`이 있으면 저장된 체결 금리 `lastFill.rate`(체인 금리 환산을 하지 않는다, Q11)와 체결 시각, ② 없으면 대상 마켓의 열린 오퍼 중 체인 금리가 가장 낮은 것, ③ 둘 다 없으면 없음. 열린 오퍼는 `book[대상 마켓]`의 각 행(금리를 체인 금리 환산)과 `lps[대상 마켓]` 중 내 기관의 행으로 오퍼 상태가 Open 또는 Partially Filled이고, 유효 기간(`order.exp`)이 지나지 않았고(지남의 판정 기준은 Q10), Unfillable이 아닌 것(저장된 `order.rate`)이다. 내 오퍼의 Unfillable은 미체결 잔량(`tot − fill`)이 `lpBal`보다 크거나 내 기관이 Enter Gate 밖인 것이다(Enter Gate 밖의 판정 방법은 Q9). 유효 기간과 Unfillable 판정은 LPC-002의 내 오퍼 목록과 같은 규칙이다 | [기획] 화면 설명 A "보여 주는 순서"("가장 최근 체결 금리(온체인)"), `lpRef`; lpc-post-offer-a.md `lpBook`; lpc-offers.md 화면 설명 A "Unfillable 사유 = 지갑 잔액 부족 · Enter Gate 밖", 정책 "만료는 이벤트 없이 유효기간으로 계산한다" |
| R4 | 참고 금리 카드는 제목 "Reference rate", 설명 "One rate only. Other lenders' offers and amounts are not shown."과 고른 경우의 문구를 보인다. 금액, 오퍼 수, 게시자는 보이지 않는다. ②가 내 오퍼면 "this is your own offer"를 덧붙인다 | [기획] 화면 설명 A "표시 범위", `poRefB` |
| R5 | ①과 ②에는 [Use this rate]가 있고, 누르면 참고 금리를 소수 둘째 자리로 반올림한 값을 Rate에 넣는다. ③에는 버튼이 없다 | [기획] 화면 설명 A "[Use this rate]", `poUse`, `poRefB` |
| R6 | Amount (USDC) * 입력. 도움말은 `Min <fmt(minLend,0)> · wallet <fmt(lpBal,0)>`. 값이 `globals.minLend` 이상이어야 게시할 수 있다 | [기획] 화면 설명 B "Amount *", `poBody` errs |
| R7 | Rate (% a year, fixed) * 입력. 도움말은 `<RATE_BAND[0]>% – <RATE_BAND[1]>% (config)`. 입력 금리가 `RATE_BAND` 양 끝을 포함한 범위 안이어야 게시할 수 있다 | [기획] 화면 설명 B "Rate *", `poBody` errs |
| R8 | Offer valid for * 는 1 day, 3 days, 7 days 중 하나를 고른다. 일수가 대상 마켓의 `dday(mat)`보다 크면 그 칩은 비활성이다(일수가 `dday(mat)`와 같을 때 만기를 넘는 문제는 Q12). 도움말은 선택 전에는 "Choose 1, 3 or 7 days to post. "로 시작하고, 뒤에 "How long borrowers can take this offer. It cannot run past maturity, and the amount not taken by then is cancelled automatically."가 붙는다 | [기획] 화면 설명 B "Offer valid for *", `poBody` |
| R9 | 체인 금리 환산: t = max(dday(mat), 1) ÷ 365, p = 1 ÷ (1 + r/100 × t), q = p를 `PTICK` 배수 중 가장 가까운 값으로 반올림, 체인 금리 = (1/q − 1) ÷ t × 100 | [기획] 화면 설명 C, `chainRate` |
| R10 | "If taken today" 표를 6행으로 보인다: Rate you entered, Actual rate(체인 금리, 강조 행, 보조 문구 "On chain · nearest price tick to the rate you entered"), Lent, Interest to maturity, Lender fee, Receive at maturity. 이자 = 금액 × 체인 금리/100 × max(dday(mat), 0)/365, Lender fee = 이자 × `globals.lenderFee`/100, 수령 예정 = 금액 + 이자 − Lender fee. Actual rate 행은 주황색 강조 행(색 토큰은 Q22)이고 그 값은 다른 행 값보다 큰 글자, Receive at maturity 값은 굵은 글자다 | [기획] 화면 설명 C "주황색 강조 행", `poBody` table(`act-rate`, `big`, `<b>`) |
| R11 | 표 아래 안내 문구를 보이고(첫 문장 "Borrowers see and take …"은 나머지 문장과 구분되게 강조), 금액이 `lpBal`보다 크면 지갑 부족 경고 배너를 보인다. 경고가 있어도 게시할 수 있다 | [기획] 정책 "지갑 잔액이 금액보다 작아도 게시 가능", `poBody` muted(`act-note`), `short` |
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
| AC5 | R3 | 대상 마켓에 `lastFill`이 있다 | 모달을 연다 | 열린 오퍼 유무와 관계없이 ①을 고르고, 금리는 `lastFill.rate` 값 그대로다(체인 금리 환산을 하지 않는다) | [기획] 화면 설명 A ① "가장 최근 체결 금리(온체인)", `lpRef`(환산 여부는 Q11) |
| AC6 | R3 | `lastFill`이 없고 열린 오퍼가 1건 이상 | 모달을 연다 | ②를 고르고, 금리는 R3의 열린 오퍼 중 가장 낮은 체인 금리다 | [기획] `lpRef`, `lpBook` |
| AC7 | R3 | `lastFill`이 없고 열린 오퍼가 0건 | 모달을 연다 | ③을 고른다 | [기획] `lpRef` |
| AC8 | R3 | 내 기관의 오퍼가 Filled, Cancelled, Expired이거나, Open · Partially Filled라도 유효 기간이 지났거나(판정 기준 Q10), 미체결 잔량이 `lpBal`보다 크거나, 내 기관이 Enter Gate 밖이다(판정 방법 Q9) | ② 후보를 정한다 | 그 오퍼는 후보에서 빠진다 | [기획] lpc-post-offer-a.md `lpBook`, lpc-offers.md 화면 설명 A "Unfillable 사유", 정책 "만료는 … 유효기간으로 계산", `lpUnfill` |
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
| AC21 | R8 | 대상 마켓의 `dday(mat)`가 n | 칩을 본다 | 일수가 n보다 큰 칩은 비활성이고 고를 수 없다. n 이하인 칩은 고를 수 있고(n과 같은 칩은 Q12), 고른 칩은 선택 상태로 보인다(표현 방법은 Q18) | [기획] `poBody` chips |
| AC22 | R8 | 유효 기간 선택 전과 후 | 도움말을 읽는다 | 선택 전에는 "Choose 1, 3 or 7 days to post. "로 시작하고 선택 후에는 그 문장 없이 나머지 문장만 보인다 | [기획] `poBody` |
| AC23 | R9 | 입력 금리 r, 대상 마켓 만기 | 체인 금리를 구한다 | R9 식의 값이다. `PTICK`은 `web/data/sample.js`에서 읽는다 | [기획] `chainRate` |
| AC24 | R10 | 입력이 바뀜 | 표를 읽는다 | 6행이 R10 순서로 있고, 값은 입력 금리 `fmt(r,2)%`, 체인 금리 `fmt(cr,2)%`, `fmt(금액) USDC`, `fmt(이자) USDC`, `fmt(Lender fee) USDC`, `fmt(수령 예정) USDC`다. 비어 있는 금액 · 금리는 0으로 계산한다 | [기획] `poBody` table |
| AC25 | R10 | 모달이 열림 | Actual rate 행을 본다 | 행 이름이 "Actual rate — your offer is posted at this rate"이고 보조 문구 "On chain · nearest price tick to the rate you entered"가 있으며, 행 배경이 주황색 강조(색 토큰은 Q22)로 다른 행과 구분된다 | [기획] 화면 설명 C "주황색 강조 행" |
| AC26 | R10 | `globals.lenderFee`가 f | Lender fee 행을 읽는다 | 이름은 `Lender fee <fmt(f)>% of interest`. 계산된 Lender fee 금액이 0이 아니면 값 앞에 "− "가 붙고, 금액이 0이면 f가 0이 아니어도 붙지 않는다 | [기획] `poBody` table(`lf?"− ":""`) |
| AC27 | R11, R15 | 모달이 열림 | 안내 문구를 읽는다 | `Borrowers see and take <fmt(cr,2)>%, not <fmt(r,2)>%. Midnight fills only at fixed price ticks, so the posted rate is the nearest tick to what you enter. Interest and the amount you receive are calculated at <fmt(cr,2)>%.` 뒤에 수수료 문장, 끝에 "USDC stays in your wallet until a borrower takes the offer."가 온다. 수수료 문장은 f가 0이면 "No lender fee at the moment (0%).", 아니면 `Lender fee <fmt(f)>% of interest is deducted at take.` | [기획] `poBody` muted |
| AC28 | R11 | 금액이 `lpBal`보다 크다 | 금액을 바꾼다 | 경고 배너 "Wallet balance is below the offer amount — the offer shows Unfillable until USDC is deposited (Wallet menu). It is not cancelled."가 보이고, 이것만으로는 [Sign and post]가 비활성이 되지 않는다. 금액이 `lpBal` 이하면 배너가 없다 | [기획] 정책, `poBody` short |
| AC29 | R12 | 모달이 열림 | 확인 항목을 읽는다 | 체크 상자 3개가 "I will hold this lending to maturity and claim the repayment myself after maturity.", "If a borrower does not repay, the collateral is sold to repay lenders. Any shortfall is my loss.", "DAP is not the counterparty to this lending and does not recommend its terms." 순서로 있고 아래에 "All three are required."가 있다 | [기획] `poBody` checks |
| AC30 | R12 | 확인 항목 중 하나 이상 미체크, [Sign and post] 활성 | [Sign and post]를 누른다 | 토스트 "Confirm all three items"가 보이고, 모달은 열린 채이며 `lps`, `lpEvents`, 감사 기록, `seq.ord`가 바뀌지 않는다 | [기획] `submitOffer` |
| AC31 | R13 | 오류가 1개 이상 | 화면을 본다 | 오류를 AC18, AC20 순서로 " · "로 이은 오류 배너가 보이고 [Sign and post]가 비활성이다. 오류가 없으면 배너가 없다 | [기획] `poBody` errs |
| AC32 | R13 | 오류가 없고 유효 기간 미선택 | 화면을 본다 | [Sign and post]가 비활성이다. 유효 기간을 고르면 활성이 된다 | [기획] `poBody` mf |
| AC33 | R14 | 오류 없음, 유효 기간 d일 선택, 확인 3개 체크 | [Sign and post]를 누른다 | `lps[대상 마켓]` 맨 앞에 `{lp: LPA.lp, order: {id, rate: 체인 금리, req: 입력 금리, fill: 0, tot: 금액, exp, st: "Open"}, sup: 0, recv: 0, loss: 0, st: null}`이 더해진다. id는 `"ORD-" + seq.ord`이고 `seq.ord`는 1 늘어난다. exp는 오늘 + d일의 UTC 날짜를 `MM-DD`로 쓴 값이다 | [기획] `submitOffer`, `nextOrd` |
| AC34 | R14, R15 | AC33으로 게시 | 활동 기록을 읽는다 | `lpEvents` 맨 앞에 [현재 시각(출처와 형식은 Q15), "Offer posted", `<id> · <mname> · <fmt(금액,0)> USDC · <fmt(체인 금리,2)>% on chain (entered <fmt(입력 금리,2)>%) · expires <exp> · 1 tx`]가 더해지고, 감사 기록에 action "LP · Offer posted", target `LPA.inv`, reason 같은 상세 문구로 1건이 더해진다 | [기획] `submitOffer`; lpc-offers.md `lpEv` |
| AC35 | R14 | AC33으로 게시 | 게시 직후 화면을 본다 | 모달이 닫히고 토스트 `Offer posted — <id>`가 보이고 Offers 화면(`lp_offers`)이 보인다 | [기획] `submitOffer` |
| AC36 | R14 | AC33으로 게시 | `lpBal`을 읽는다 | 바뀌지 않는다(USDC는 체결 때 나간다) | [기획] 화면 설명 D "USDC는 체결 시 출금(선예치 없음)" |
| AC37 | R3, R5 | ① 또는 ②의 참고 금리를 [Use this rate]로 넣음 | 표를 읽는다 | Actual rate는 넣은 값(소수 둘째 자리 금리)을 다시 체인 금리 환산한 값이다 | [기획] `poUse`, `chainRate` |
| AC38 | R10, R11 | 모달이 열림 | 예상 표와 안내 문구를 본다 | Actual rate 값의 글자 크기가 다른 행 값보다 크고, Receive at maturity 값이 굵은 글자이며, 안내 문구의 첫 문장 `Borrowers see and take <fmt(cr,2)>%, not <fmt(r,2)>%.`이 나머지 문장과 다른 강조 스타일이다 | [기획] `poBody`(`big`, `<b>`, `act-note`) |
| AC39 | R6, R7, R8, R12 | 모달이 열림 | 입력 칸 이름과 칩 글자를 읽는다 | 입력 칸 이름이 "Amount (USDC)", "Rate (% a year, fixed)", "Offer valid for", "Confirm before posting"이고 각각 필수 표시 "*"가 있다. 칩 글자는 "1 day", "3 days", "7 days"다 | [기획] 1단계 화면, `poBody` `fld(…,{req:1})` |

### 4.1 예시

공통 조건: `web/data/sample.js`의 `SAMPLE`과 상수를 그대로 쓰고(오늘 2026-11-17T08:00Z, `PTICK` 0.0001, `RATE_BAND` [4, 15], `minLend` 10000, `lenderFee` 0, `lpBal` 420000, `seq.ord` 2300), 대상 마켓은 따로 적지 않으면 MKT-1209(ACRED, 만기 2026-12-09, `dday` 22)다. "변경:"은 그 행에서만 바꾼 데이터다.

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | 모달을 연다 | 배너 "ACRED · 2026-12-09 · LLTV 55% · matures 2026-12-09 (D-22). Borrowers only take offers (Taker). Approved LPs and Earn vaults only post them (Maker)." | AC4 |
| EX2 | 모달을 연다(`lastFill` 9.1, 11-15 13:02) | ①: "Last taken rate in this market", "9.10%", "Taken 11-15 13:02 · on chain", [Use this rate] 있음 | AC5, AC12 |
| EX3 | EX2에서 [Use this rate] | Rate 입력 9.1, "Rate you entered" 9.10%, Actual rate 9.18%(9.1의 체인 금리 9.1755…) | AC15, AC37 |
| EX4 | 변경: `lastFill`에서 MKT-1209 삭제. 모달을 연다. EX4 ~ EX6은 ORD-2207(만료 11-20)이 유효 기간 안이고 내 기관이 Enter Gate 안이라고 본다(판정은 Q9, Q10) | ②: 후보는 `book` 체인 금리 9.01%, 9.34%, 9.34%, 9.68%, 10.01%와 내 ORD-2207 9.18%(미체결 300,000 ≤ 420,000). "Lowest open offer in this market", "9.01%", "No offer has been taken in this market yet" | AC6, AC13 |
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
| EX17 | 변경: `globals.lenderFee` 10. Amount를 비운다 | Lender fee 행 "Lender fee 10.00% of interest" "0.00 USDC"("− " 없음), 오류 배너 "Minimum offer 10,000 USDC" | AC26, AC31 |

## 5. 인터페이스·데이터 변경

- API, DB 스키마, 컨트랙트 호출: 없음(공통 문서 7장, 실제 체인 · 백엔드 연동은 범위 밖. 서명 표현은 Q5)
- 진입: LPC-002의 [Post offer]가 대상 마켓 ID(`markets[].id`)를 넘겨 이 모달을 연다. 화면 키는 LP-M1B, 화면 이름은 `lp_offers`(모달)다.
- 읽는 데이터(`web/data/sample.js`, 필드 이름 그대로): `SAMPLE.today`, `markets[]`(`id`, `col`, `mat`, `lltv`), `lastFill[마켓 ID]`(`rate`, `at`), `book[마켓 ID]`([금리, 총액, 체결액, 만료일]), `lps[마켓 ID][]`(`lp`, `order.rate`, `order.fill`, `order.tot`, `order.exp`, `order.st`. Enter Gate 밖 판정에 쓸 데이터는 Q9), `globals.minLend`, `globals.lenderFee`, `lpBal`, `seq.ord`, 상수 `LPA`, `RATE_BAND`, `PTICK`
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
| 내 오퍼가 Unfillable(지갑 잔액 부족 또는 Enter Gate 밖) | ② 후보에서 뺀다(AC8). Enter Gate 밖 판정은 Q9. [기획] `lpBook`, lpc-offers.md 화면 설명 A |
| 내 오퍼가 Open · Partially Filled인데 유효 기간이 지남 | ② 후보에서 뺀다(AC8). 지남의 판정 기준과 `book` 행에도 적용하는지는 Q10. [기획] lpc-offers.md 정책 |
| 유효 기간 일수가 대상 마켓의 `dday(mat)`와 같음 | Q12 답변으로 확정한다 |
| 음수 금액, 범위를 크게 벗어난 금리 등 입력 오류 중의 예상 표 · 안내 문구 표시 | Q19 답변으로 확정한다 |
| `globals.minLend`가 0일 때 Amount 0 또는 비어 있음 | Q20 답변으로 확정한다 |
| 확인 항목 미체크로 [Sign and post] | 토스트만 보이고 게시하지 않는다(AC30). [기획] `submitOffer` |
| `lp`가 아닌 역할 | LP Console이 보이지 않으므로 이 모달을 열 수 없다. 역할 판정은 FND-001이 제공한다. [기획] 공통 문서 4장 |
| 모달이 열린 동안 LP 승인 해제, 마켓 New Borrow Blocked, Exposed OFF 또는 만기 경과 | Q6 답변으로 확정한다 |
| 서명 거절 · 실패, Tx 실패 | Q5 답변으로 확정한다 |
| [Sign and post]를 빠르게 두 번 누름 | Q7 답변으로 확정한다 |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | [결정 대기] 참고 정보는 A안(LPC-003) · B안(이 스펙) 중 하나만 적용한다(라이선스 자문 결과에 따름). 이 스펙을 개발하는가? 두 안을 모두 구현해 둔다면 LPC-002의 [Post offer]가 어느 모달을 여는지, 무엇으로 전환하는지 정해 달라 | A안(LPC-003)을 개발해 [Post offer]에 연결한다. B안(LPC-004)은 이번에 개발하지 않는다. (공통 결정 D45, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q2 | 프로토타입의 "B안 상태 미리보기" 줄(이 마켓 데이터 / 체결 없음 → 최저 오퍼 / 체결 · 오퍼 모두 없음)은 기획 비교 줄과 같은 묶음에 있어 이 스펙에서 뺐다. 실제 화면에 두지 않는 것이 맞는가? | 맞다. 상태 미리보기 줄은 두지 않는다. B안 자체는 D45에 따라 이번에 개발하지 않는다. (테스트 판단: Claude) |
| Q3 | 화면 설명 B는 Offer valid for의 상한으로 "Max Order Validity"를 적었지만 프로토타입과 예시 데이터(`globals`)에 이 값이 없다. 1단계에서 이 상한을 적용하는가? 적용하면 값과 위치(Lending Settings 항목 등)는? | 이번 범위에서 뺀다. (공통 결정 D59, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q4 | 공통 기준 B22("금액과 수량은 부동소수로 계산하지 않는다")는 specs/_baseline.md의 "API가 있는 변경" 절에 있고, 이 스펙은 API가 없다(5장). B22를 이 화면의 이자 · Lender fee · 수령 예정액 계산에 적용하는가? 적용하든 않든 계산 정밀도와 반올림 방식(표시 소수 2자리에서 반올림하는지), Amount 입력에 허용하는 소수 자릿수를 정해 달라. 적용한다면 체인 금리 자체(R9)는 금리이므로 B22 대상이 아닌 것으로 봐도 되는가? — D4에서 정한 부분(B22 적용과 계산 정밀도(Amount 소수 자릿수는 'USDC 금액 입력 소수 자릿수' 묶음)): B22를 API가 없는 화면 계산에도 적용한다. (다) 금액은 USDC 최소 단위(소수 6자리) 정수로 계산하고, 비율 경계는 곱셈으로 바꿔 정수끼리 비교한다(예: debt×100 ≥ value×LLTV). 반올림은 표시할 때 한 번만 한다. — D40에서 정한 부분(Amount 소수 자릿수 부분): USDC 소수 6자리까지 허용하고, 넘는 입력은 오류로 거절한다. | 체인 금리(R9)는 금리라서 B22 대상이 아니며 환산값 전체 자릿수로 계산·저장한다(LPC-003과 같음). (테스트 판단: Claude) |
| Q5 | [Sign and post]의 BitGo 서명, CancelAndMake 1 Tx, 최초 USDC approve · setIsAuthorized는 이 레포에서 실제로 전송하지 않는다. 1단계 화면에서 서명 단계(서명 중 · 완료 표시, 추가 인증 없음)를 따로 보이는가, 프로토타입처럼 누르면 바로 게시 완료로 처리하는가? 서명 거절 · Tx 실패를 흉내 내야 한다면 그때 모달 유지 여부와 문구는? | 누르면 즉시 성공(Confirmed, Sent)으로 반영한다(프로토타입). 실패 모의는 1단계 범위 밖이다. (공통 결정 D26, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q6 | 모달이 열린 뒤 게시 전에 LP 승인 해제, 대상 마켓 New Borrow Blocked, Exposed OFF, 만기 경과가 생기면 [Sign and post]에서 다시 확인해 막는가? 막는다면 문구는? (프로토타입은 다시 확인하지 않는다) | (a) 실행 순간 상태·잠금·대상 존재를 다시 확인하고 어긋나면 바꾸지 않고 모달을 닫은 뒤 토스트 "Changed by another action. Try again."을 보인다. 기록하는 값은 실행 시점 값이다. 테스트는 데이터를 직접 바꿔 재현한다. (공통 결정 D12, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q7 | [Sign and post]를 빠르게 연달아 누르면 오퍼가 1건만 생겨야 하는가? (프로토타입은 첫 클릭에 모달을 닫으므로 2건이 생기는 경로를 정하지 않았다) | (a)+(b) 첫 누름에서 버튼을 비활성으로 두고 모달을 닫아 한 번만 반영한다. 요청은 한 건, seq.req는 1만 증가한다. (공통 결정 D13, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q8 | [확인 필요] Base 마켓 가격 눈금 간격은 Morpho 확인 전이다(예시 데이터 `PTICK` 0.0001은 시뮬레이터 예시값). 이 스펙은 `PTICK`을 데이터에서 읽으므로 코드는 바뀌지 않지만, 4.1 예시의 체인 금리 값은 눈금이 바뀌면 다시 계산해야 한다. 1단계는 0.0001로 개발하는가? — D3에서 정한 부분([확인 필요] Base 마켓 가격 눈금 간격): (가) 결정 전까지 현재 예시 데이터·프로토타입 값과 문구로 1단계를 개발한다. | 그렇다. 1단계는 `PTICK` 0.0001로 개발한다(B안은 D45에 따라 이번에 개발하지 않는다). (테스트 판단: Claude) |
| Q9 | [본문 · 프로토타입 차이] lpc-offers.md 화면 설명은 Unfillable 사유를 "지갑 잔액 부족 · Enter Gate 밖"으로 적었고, 프로토타입 `lpUnfill`은 지갑 잔액만 본다. 이 스펙은 기획 문서의 우선 규칙(본문 우선)에 따라 Enter Gate 밖도 ② 후보에서 빼도록 R3에 적었다. 이대로 확정하는가? 확정한다면 내 기관이 Enter Gate 밖인지를 무엇으로 판정하는가? 예시 데이터에는 판정에 쓸 만한 것이 `order.unfill`(ORD-2210, 다른 기관 행에만 있음)과 `enter` 목록의 기관 행(`now` "remove")뿐이고 공통 문서 7장은 `order.unfill`을 설명하지 않는다. 이 판정은 LPC-002 내 오퍼 목록의 Unfillable 표시와 같은 규칙이어야 하고, LPC-003(`lpBook`)도 같은 답을 쓴다 | 지갑 잔액 부족만 사유로 본다(프로토타입 lpUnfill). (공통 결정 D46, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q10 | [본문 · 프로토타입 차이] lpc-offers.md 정책은 "만료는 이벤트 없이 유효기간으로 계산한다"이고, 프로토타입 `lpOpen`은 저장된 `order.st`만 본다. 이 스펙은 본문 우선 규칙에 따라 `st`가 Open · Partially Filled여도 유효 기간이 지난 내 오퍼를 ② 후보에서 빼도록 R3에 적었다. 이대로 확정하는가? 확정한다면 (1) `exp`는 연도와 시각이 없는 `MM-DD`인데 언제 지난 것으로 보는가(오늘의 UTC 날짜가 `exp`보다 뒤일 때, `exp` 날짜 00:00Z, 게시 시각 + 일수 등), (2) `book` 행의 만료일에도 같은 판정을 적용하는가? LPC-002의 만료 표시와 같은 규칙이어야 하고, LPC-003도 같은 답을 쓴다 | 저장된 order.st를 그대로 쓴다(프로토타입). (공통 결정 D49, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q11 | [본문 · 프로토타입 차이] 화면 설명 A ①은 "가장 최근 체결 금리(온체인)"이고 공통 문서 7장은 `lastFill`을 "마켓별 마지막 체결 금리"로 설명한다. 프로토타입 `lpRef`와 1단계 화면은 `lastFill.rate`를 오늘의 `dday`로 다시 체인 금리 환산해 보인다(9.1 → 9.18%). 이 스펙은 본문 우선 규칙에 따라 저장값을 그대로 보이도록 고쳤다(EX2 "9.10%"). 이대로 확정하는가? 함께 `lastFill.rate`가 체결된 오퍼의 입력 금리인지 온체인 체결 금리인지 정해 달라. 예시 데이터는 입력 금리처럼 보인다(ORD-2207 `req` 9.1, `lpEvents` "taken at 9.18%"). 입력 금리라면 그대로 보이는 것은 본문 "온체인"과 맞지 않고, 다시 환산하면 체결 뒤 날이 지날 때 같은 체결의 표시 금리가 바뀐다 — D1에서 정한 부분(저장값 그대로 보이는지(lastFill의 뜻은 남는다)): 범위(그 요소가 1단계에 있는지)는 공통 문서 2장(1단계 화면에 없는 요소는 2단계)을 따른다. 1단계에 있는 요소의 동작·값이 본문과 프로토타입에서 다르면 본문을 따른다. | `lastFill.rate`는 온체인 체결 금리로 보고 다시 환산하지 않는다. 예시 데이터 값은 바꾸지 않는다. (테스트 판단: Claude) |
| Q12 | [본문 · 프로토타입 차이] 화면 설명 B는 유효 기간이 "만기를 넘을 수 없음"이고 프로토타입은 일수 > `dday(mat)`인 칩만 막는다(R8, AC21). 공통 문서 8장의 `dday`는 `Math.round((만기일 T00:00:00Z − 기준 시각) ÷ 1일)`이다. 기준 시각이 2026-11-17 08:00Z이므로 MKT-1120(만기 2026-11-20)은 실제 차이 2일 16시간이 반올림되어 `dday` 3이 되고, 3 days를 고르면 만료 시각 2026-11-20 08:00Z가 만기일 00:00Z보다 8시간 늦다. 일수 = `dday`인 칩을 (가) 그대로 허용하는가, (나) 막는가(일수 < `dday`만 허용), (다) 만료 시각을 만기 시각으로 자르는가? 만기 시각이 만기일 00:00Z인지도 정해 달라. 이 스펙은 규칙을 바꾸지 않았다. LPC-003(lpc-post-offer-a.md)도 같은 계산을 쓰므로 같은 답이어야 한다 | (나) 기준 시각 + n×24시간이 만기 시각(만기일 00:00 UTC) 이전일 때만 그 칩을 허용한다. (공통 결정 D67, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q13 | 비활성 칩(일수 > `dday`)과 비활성 [Sign and post]를 (가) `disabled` 속성으로 두어 Tab 순서에서 빼는가(프로토타입), (나) `aria-disabled="true"`로 두고 포커스는 받되 눌러도 반응하지 않게 하는가? 공통 기준 B13 키보드 검증과 E2E 판정 방법이 달라진다 | (가) disabled 속성. 비활성 이유가 있으면 옆에 짧은 글자(예: Pending)를 함께 보여 색만으로 구분하지 않는다. (공통 결정 D6, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q14 | 예상 표, 안내 문구, 오류 배너, 지갑 경고, [Sign and post] 활성을 (가) 값 확정(`change`: 칸을 벗어나거나 Enter) 때 다시 계산하는가(프로토타입), (나) 글자를 칠 때마다(`input`) 다시 계산하는가? 금액 · 금리 · 칩을 바꿀 때 확인 체크 상태를 유지하는가(AC15는 [Use this rate]에 대해서만 다른 입력이 그대로라고 정했다)? — D23에서 정한 부분(반영 시점 부분): (a) 입력할 때마다 반영한다. IME 조합 중에는 판정을 미루고 compositionend 뒤 판정한다. 누르는 순간 현재 값으로 한 번 더 판정한다. — D36에서 정한 부분(확인 체크 유지 부분): (가) 입력값을 유지한다. | 남은 부분 없음: 글자를 칠 때마다(`input`) 다시 계산하고, 금액·금리·칩을 바꿔도 확인 체크 상태를 유지한다. (테스트 판단: Claude) |
| Q15 | `lpEvents` 새 행(AC34)의 "현재 시각"은 무엇으로 쓰는가? 공통 문서 8장의 `now()`는 기준 시각(`SAMPLE.today`)에 실제 시계의 시 안 경과 ms(`Date.now() % 3600000`)를 더해 `MM-DD HH:MM`으로 만든다(예시 데이터에서는 날짜 11-17, 시 08 고정, 분만 실행 시각에 따라 바뀜). 기존 `lpEvents` 행도 `MM-DD HH:MM` 형식이다. 공통 문서의 `audit`도 `now()`로 시각을 정한다. (가) `now()`를 쓰는가, (나) `SAMPLE.today` 그대로, (다) 실제 현재 UTC 시각인가? 활동 기록과 감사 기록(FND-001)의 시각이 같아야 하는가? | (가) `now()`를 한 번 불러 그 값을 활동 기록과 감사 기록에 함께 쓴다(LPC 전체 `lpEv` 규칙과 같음). (테스트 판단: Claude) |
| Q16 | Rate 입력의 증감 단위(`step`)와 허용 소수 자릿수를 정해 달라. 프로토타입은 `step="0.1"`이라 [Use this rate]가 넣는 9.18 같은 값이 브라우저 유효성(`:invalid`)에 걸린다. 소수 셋째 자리 이상(예: 9.123)을 오류로 막는가, 지금처럼 범위만 보는가? | step을 0.01로 바꾼다. 범위만 검사한다. (공통 결정 D61, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q17 | [Use this rate]의 소수 둘째 자리 반올림(R5)은 (가) 프로토타입 `toFixed(2)`(이진 표현 기준이라 1.005 → 1.00처럼 정확히 절반에서 일정하지 않음)인가, (나) 십진 기준 절반 올림인가? | fmt(toLocaleString) 반올림을 그대로 쓴다. 음수 0은 0으로 보인다("0.0%", "0.00"). (공통 결정 D14, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q18 | 고른 유효 기간 칩의 선택 상태를 색 말고 무엇으로 보이는가(예: `aria-pressed`와 체크 표시 · 굵은 글자)? 레포 지침의 "색만으로 상태를 구분하지 않는다"와 관련된다. 고른 칩을 다시 누르면 (가) 선택을 유지하는가(프로토타입), (나) 선택이 풀려 [Sign and post]가 다시 비활성이 되는가? | (가)+(나) 토글은 role="switch"와 aria-checked에 보이는 글자 On/Off를 더한다. 보기 선택 버튼·칩은 aria-pressed를 쓴다. 선택된 칩을 다시 눌러도 선택을 유지한다. (공통 결정 D18, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q19 | 입력 오류가 있을 때 예상 표와 안내 문구에 무엇을 보이는가? 프로토타입대로 계산하면 Amount −5000은 "Lent −5,000.00 USDC", 수수료 0%일 때 Lender fee "-0.00 USDC"(`fmt(-0)`), 수수료가 있으면 "− -x.xx USDC"가 되고, Rate가 매우 크면 체인 금리 "∞%", 비정상 값이면 "NaN"이 나온다. (가) 그대로 보인다, (나) 오류가 있으면 표 값을 "—"로 보인다, (다) 음수 · 0은 입력 칸에서 막는다 | (나) 오류 배너를 보이고 예상 표 값은 "—"로 보인다. (공통 결정 D68, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q20 | `globals.minLend`가 0일 때 Amount 0이나 빈 값을 오류로 보는가? 프로토타입(`!(amt>=minLend)`)은 빈 값을 0으로 보고 통과시켜 0 USDC 오퍼를 게시할 수 있고, AC18 문구("비어 있다 → 오류")는 빈 값을 항상 오류로 본다. Lending Settings가 Min Lend 0을 허용하는지도 기획 문서에 없다 | Amount > 0을 별도 오류로 검사한다. (공통 결정 D62, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q21 | 입력 컨트롤(Amount, Rate, 칩 3개, 확인 체크 3개, [Use this rate], [Sign and post], [Cancel])의 고정 id를 스펙이 정하는가, 구현자가 정하고 검증이 구현에 맞추는가? | 스펙에 [추정]으로 적힌 id는 그대로 확정한다. 스펙에 없는 id는 구현자가 정하고 dev-notes에 적으며 검증은 구현에 맞춘다. (공통 결정 D32, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q22 | 화면 설명 C의 "주황색 강조 행"(R10, AC25)에 쓸 색 토큰을 정해 달라. 검토 리포트에 따르면 레포 스타일에 주황 토큰이 없다(`--warn`은 갈색 · 황색 계열). 기존 토큰을 쓰는가, 새 토큰을 더하는가? | (가) FND-001 공통 부품·토큰으로 추가한다. 기존 토큰에 대응시킬 수 있으면 대응시키고, 없으면 새 토큰을 라이트·다크 둘 다 더한다. (공통 결정 D27, 테스트 판단: Claude, 루피 위임 2026-12-16) |
