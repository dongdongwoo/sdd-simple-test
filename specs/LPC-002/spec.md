# LPC-002: LP Console › Offers — 내 오퍼 · 취소 · 게시 가능 마켓

- 상태: 승인
- 기획 문서: docs/planning/lpc-offers.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 15개, AC 37개, 예시 13행, 미결 질문 18개
- 추정 항목: E7(내 기관 오퍼가 아닌 ID로 취소를 실행할 때의 동작). 화면에서 [Cancel]은 자기 기관의 열린 오퍼에만 있어 사용자가 보는 결과는 달라지지 않는다
- 본문 우선 규칙으로 정하고 확인 질문을 남긴 곳
  - 상태 열 머리글: 본문 A "Order Status", 1단계 화면과 프로토타입 "Status" → AC12를 본문대로 적음, Q17
  - 게시 가능 마켓의 만기 기준: 본문 D "만기 전 마켓만", 프로토타입 `mStatus`는 만기일 12:00 UTC까지 Active → AC33에 "만기 전"을 넣고 만기일 00:00~12:00 UTC 구간은 Q16. E11은 `dday`(Math.round) 정의대로 바로잡음
- 기획 문서 안에서 서로 다른 곳 (모두 미결 질문으로 올렸고 어느 쪽도 고르지 않았다)
  - 닫힌 오퍼의 Not yet taken 값: 본문은 "올린 금액 = 체결된 금액 + 남은 금액", 프로토타입은 Open · Partially Filled가 아니면 `—` 표시 → Q3
  - 만료 판정: 본문 정책은 "만료는 이벤트 없이 유효기간으로 계산", 프로토타입은 저장된 상태(`order.st`)를 그대로 표시하고 계산하지 않음. 예시 데이터의 `exp`에는 연도가 없음 → Q4
  - 취소 진행 중 상태: 본문은 "확정 전 '취소 중' — 같은 마켓 재게시 차단", 프로토타입은 [Sign and cancel] 즉시 Cancelled로 바꾸고 취소 중 상태가 없음 → Q5
  - Unfillable 사유: 본문은 "지갑 잔액 부족 · Enter Gate 밖" 두 가지, 프로토타입과 범위 목록은 지갑 잔액 부족만 → Q6
  - Change rate 흔적: 범위는 Change rate를 2단계로 제외하는데, 1단계 화면에 빈 9번째 열과 Change rate를 설명하는 안내 문장이 남아 있음 → Q7
- 본문에는 없고 프로토타입에만 있는 동작을 포함한 것: LP 승인 해제 배너와 "LP revoked · new offers off" 표시(R2, R15), 취소 시 감사 기록과 `lpEvents` 기록(R11). 본문과 충돌하지 않아 `[기획]`(프로토타입)으로 넣었다.
- 범위에서 뺀 것
  - 금리 변경(Change rate): 2단계(공통 문서 2장, 기획 문서 "이번 범위에서 빼는 것")
  - Post offer 모달의 내용: LPC-003, LPC-004가 맡는다
  - 요약 4칸(USDC in wallet, Open offers, Positions, Claimable): LPC-001이 맡는다
  - `lpEvents`를 보여 주는 Activity 화면: 2단계(공통 문서 2장)
  - Enter Gate 밖 사유의 Unfillable 표시: 범위 목록과 1단계 프로토타입에 없어 Q6 답 전까지 넣지 않음
  - 실제 setConsumed Tx 전송과 BitGo 서명: 체인 조회와 백엔드 연동은 이번 범위 밖(공통 문서 7장)
- 검토 반영으로 더한 미결 질문: Q9(금액 정밀도, B22 적용 여부), Q10(상태 유지), Q11(`req` null·0), Q12(실행 시점 재확인·연타), Q13(포커스), Q14(컨트롤 id), Q15(행이 매우 많을 때), Q16(만기일 당일), Q17(머리글), Q18(선택 상태 표현). Q1에 형식 이탈 경우를, Q7에 열 수 영향을 덧붙였다
- 분할 제안: 지금은 AC 37개라 나누지 않는다. Q4, Q5, Q6, Q12 답으로 AC가 40개를 넘으면 "Your offers 목록과 표시(R1~R9, R12)"와 "취소와 Post offer 카드(R10, R11, R13~R15)"로 나눈다

## 1. 목적

승인 LP 기관 사용자가 자기 기관이 올린 오퍼를 상태별로 확인하고 열린 오퍼를 취소하며, 오퍼를 게시할 수 있는 마켓을 골라 게시 모달로 넘어갈 수 있게 한다.

## 2. 범위

### 포함

- LP Console Offers 화면(화면 키 LP-02, route `lp_offers`)의 머리글, 승인 해제 배너, 카드 배치
- Your offers 카드: 표 10열, 보기 전환(Open only, All), 상태 배지, 체인 금리와 입력 금리 표시, 지갑 잔액 부족 Unfillable 표시, 안내 문장, 빈 목록 문구
- [Cancel]: 확인 모달, [Sign and cancel] 실행 결과(상태 변경, 감사 기록, 활동 기록, 알림)
- Post offer 카드: 게시 가능한 마켓 목록(Active이고 Exposed인 마켓), 열 구성, 오라클 상태 배지, 버튼 자리 처리(LP 승인 해제, New Borrow Blocked, [Post offer])
- [Post offer]를 누르면 Post offer 모달이 열리는 연결

### 제외

- 금리 변경(Change rate) — 2단계
- Post offer 모달의 내용 — LPC-003, LPC-004
- 요약 4칸 — LPC-001
- Activity 화면 — 2단계
- 화면 틀, LP Console 메뉴, 화면 주소, 역할 전환, 공통 부품(카드, 표, 배지, 모달, 알림), 감사 기록 함수 — FND-001
- 실제 체인 Tx와 서명 — 공통 문서 7장

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | Offers 화면은 위에서부터 머리글(H1 "Offers"와 부제), LPC-001이 제공하는 요약 4칸, (해당 시) 승인 해제 배너, Your offers 카드, Post offer 카드 순서로 그린다. 부제는 `{LPA.name} · post offers and manage the ones your institution posted`이다. | [기획] 1단계 화면 LP-02, `vLpOffers` |
| R2 | 로그인 기관(`LPA.inv`)의 `lpList` 항목 상태가 Approved가 아니면 승인 해제 배너를 보인다. | [기획] `vLpOffers` 배너 조건 |
| R3 | Your offers는 로그인 기관(`lp === LPA.lp`)의 `lps` 행 가운데 `order`가 있는 행만 보이고, 다른 기관의 오퍼는 보이지 않는다. 행 순서는 데이터 순서(`lps`의 마켓 키 순서, 그 안의 행 순서)를 따른다. | [기획] `myLp`, `vLpOffers`; 공통 문서 9장 "자기 기관 데이터만" |
| R4 | Your offers는 Open only(기본)와 All 두 보기를 전환할 수 있고, 제목에 현재 보기의 행 수를 보인다. Open only는 상태가 Open, Partially Filled인 오퍼만, All은 모든 상태의 오퍼를 보인다. | [기획] A "열린 것만 · 전체", `vLpOffers`, `lpOpen` |
| R5 | Your offers 표는 10열이며 열마다 정해진 값을 보인다. | [기획] 1단계 화면 표, `vLpOffers` |
| R6 | Rate 열은 체인 금리(`order.rate`)를 주 값으로, 입력 금리(`order.req`)가 있으면 보조 줄로 보인다. | [기획] 범위 "금리 표시(체인 금리, 입력 금리)"; 공통 문서 9장 "온체인 금리 표시" |
| R7 | Status 열은 오퍼 상태를 배지로 보이고, Not yet taken 열은 열린 오퍼의 남은 금액을 보인다. | [기획] 범위 "오퍼 상태 5종", A, `vLpOffers` |
| R8 | 열린 오퍼의 남은 금액이 지갑 잔액(`lpBal`)보다 크면 그 오퍼를 Unfillable로 표시한다. | [기획] 범위 "지갑 잔액이 미체결 금액보다 적을 때의 표시", `lpUnfill` |
| R9 | 열린 오퍼에만 [Cancel] 버튼을 둔다. | [기획] `vLpOffers` 10번째 열 |
| R10 | [Cancel]을 누르면 되돌릴 수 없다는 경고와 금액을 담은 확인 모달을 연다. | [기획] C "되돌릴 수 없음 · 체결분은 Positions에 남음", `cancelOffer` |
| R11 | [Sign and cancel]을 누르면 오퍼 상태를 Cancelled로 바꾸고 체결된 부분(Positions)과 지갑 잔액은 그대로 두며, 감사 기록과 활동 기록을 남기고 알림을 보인다. | [기획] C, `doCancel`, `lpEv` |
| R12 | Your offers 카드 아래에 상태 안내 문장을 보이고, 보일 오퍼가 없으면 표에 빈 목록 문구를 보인다. | [기획] 1단계 화면 안내 문장, `vLpOffers` |
| R13 | Post offer 카드는 Active이고(만기 전) Exposed인 등록 마켓만 보이고, 제목에 그 수를 보인다. | [기획] D "등록 · Exposed ON · 만기 전 마켓만", `lpMarkets`, 공통 문서 8장 `mStatus` |
| R14 | Post offer 표는 Market, Collateral, LLTV, Maturity, Oracle, 버튼 자리 6열이며 내 오퍼와 포지션 숫자는 넣지 않는다. Oracle 열에는 오라클 상태 배지를 붙인다. | [기획] D "내 오퍼 · 포지션 숫자는 넣지 않음", `vLpOffers` |
| R15 | 버튼 자리는 LP 승인 해제면 "LP revoked · new offers off", New Borrow Blocked 마켓이면 "New borrows blocked" 배지를 보이고, 그 밖에는 [Post offer] 버튼을 두어 누르면 Post offer 모달을 연다. | [기획] D "New Borrow Blocked 마켓은 게시 불가", `vLpOffers`; 공통 문서 3장 스펙 경계 |

## 4. 수용 기준 (AC)

열린 오퍼 = `order.st`가 Open 또는 Partially Filled인 오퍼(공통 문서 8장 `lpOpen`). 남은 금액 = `order.tot − order.fill`. 금액 표시는 `fmt(값, 0)`(소수 없음, 천 단위 쉼표)이다.

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | `lp` 역할로 LP Console의 Offers 메뉴에 들어간다 | 화면을 그린다 | H1 "Offers", 부제 `{LPA.name} · post offers and manage the ones your institution posted`, LPC-001 요약 4칸, Your offers 카드, Post offer 카드가 이 순서로 보인다 | [기획] 1단계 화면 LP-02, `vLpOffers` |
| AC2 | R2 | `lpList`에서 `inv === LPA.inv`인 항목의 `st`가 Approved가 아니거나 그런 항목이 없다 | 화면을 그린다 | 요약 4칸 아래, Your offers 카드 위에 배너 "Your institution's LP approval was revoked — new offers are off."가 보인다 | [기획] `vLpOffers` |
| AC3 | R2 | 그 항목의 `st`가 Approved다 | 화면을 그린다 | 승인 해제 배너가 없다 | [기획] `vLpOffers` |
| AC4 | R3 | `lps`에 다른 기관(`lp !== LPA.lp`)의 오퍼가 있다 | Open only와 All을 각각 본다 | 두 보기 모두 다른 기관의 오퍼 행이 없다 | [기획] `myLp` |
| AC5 | R3 | 로그인 기관의 `lps` 행 가운데 `order`가 null인 행이 있다 | 화면을 그린다 | 그 행은 Your offers에 나오지 않는다 | [기획] `vLpOffers` `filter(x=>x.order)` |
| AC6 | R3 | 보일 오퍼가 여러 개다 | 화면을 그린다 | 행 순서는 `lps`의 마켓 키 순서, 같은 마켓 안에서는 배열 순서다 | [기획] `myLp` |
| AC7 | R4 | 화면에 처음 들어온다 | 화면을 그린다 | [Open only]가 선택 상태, [All]이 비선택 상태다. 선택 상태는 색 외의 방법으로도 구분된다(구분 방법은 Q18 답변으로 확정한다). "처음 들어온다"가 앱 시작 뒤만인지, 다른 메뉴에서 돌아올 때도 포함하는지는 Q10 답변으로 확정한다 | [기획] `UI.f.lpo\|\|"Open"`; [코드] CLAUDE.md 화면 규칙 "색만으로 상태를 구분하지 않고" |
| AC8 | R4 | Open only 보기다 | 표를 그린다 | 열린 오퍼만 나온다 | [기획] `vLpOffers` |
| AC9 | R4 | [All]을 누른다 | 표를 다시 그린다 | 상태와 관계없이 로그인 기관의 모든 오퍼가 나오고 [All]이 선택 상태가 된다. [Open only]를 누르면 다시 열린 오퍼만 나온다 | [기획] A "전량 체결 · 취소 · 만료 오퍼는 'All'에서 조회" |
| AC10 | R4 | 어느 보기든 | 표를 그린다 | 카드 제목이 `Your offers · {n}`이고 n은 현재 보기에 나온 행 수다 | [기획] `vLpOffers` |
| AC11 | R4 | 보기를 바꾼다 | 버튼을 누른다 | 데이터는 바뀌지 않고 Post offer 카드 내용도 바뀌지 않는다 | [기획] `vLpOffers` |
| AC12 | R5 | 표를 그린다 | 머리글을 본다 | 머리글은 Offer, Market, Rate, Offered, Taken (in Positions), Not yet taken, Expires, Order Status, (빈 칸), (빈 칸) 10칸이다. 8번째 머리글은 기획 문서의 우선 규칙(본문 우선)에 따라 본문 A의 "Order Status"를 따랐다. 1단계 화면과 프로토타입은 "Status"다(확인: Q17). 9번째 칸을 둘지는 Q7에 따른다 | [기획] A 열 목록 "Order Status", 1단계 화면 표, 범위 목록 끝 "셋이 서로 다르면 기획서 본문을 우선" |
| AC13 | R5 | 오퍼 행 | 셀을 그린다 | Offer = `order.id`, Market = `{market.col} · {market.mat}`(행의 마켓), Offered = `fmt(tot,0)`, Taken (in Positions) = `fmt(fill,0)`, Expires = `order.exp` 그대로다 | [기획] `vLpOffers`, 공통 문서 8장 `mname` |
| AC14 | R6 | 오퍼 행 | Rate 셀을 그린다 | 첫 줄은 `{fmt(rate,2)}%`다. `order.req`가 있으면 둘째 줄에 `entered {fmt(req,2)}%`를 보이고, 없으면(필드 자체가 없음) 둘째 줄이 없다. `req`가 null이거나 0일 때는 Q11 답변으로 확정한다 | [기획] `vLpOffers` |
| AC15 | R7 | 오퍼 행 | Status 셀을 그린다 | 배지 글자는 `order.st`다. 배지 색조는 Filled면 ok, 열린 오퍼면 info, 그 밖(Cancelled, Expired)은 neu다 | [기획] `vLpOffers` `B(o.st, …)` |
| AC16 | R7 | 열린 오퍼 행 | Not yet taken 셀을 그린다 | `fmt(tot − fill, 0)`이다. 열린 오퍼가 아닌 행의 값은 Q3 답변으로 확정한다 | [기획] A, `vLpOffers` |
| AC17 | R8 | 열린 오퍼이고 남은 금액 > `lpBal` | 행을 그린다 | Status 셀의 상태 배지 뒤에 "Unfillable" 배지(warn)와 보조 줄 `Wallet {fmt(lpBal,0)} USDC < unfilled {fmt(남은 금액,0)} — takes revert until topped up`이 보이고, 행이 경고 강조로 표시된다. 금액이 소수일 때의 계산·비교·표시는 Q9 답변으로 확정한다 | [기획] `lpUnfill`, `vLpOffers` `hl-warn` |
| AC18 | R8 | 남은 금액 ≤ `lpBal`이거나 열린 오퍼가 아니다 | 행을 그린다 | Unfillable 배지, 보조 줄, 경고 강조가 없다 | [기획] `lpUnfill` |
| AC19 | R8 | 열린 오퍼가 여러 개다 | 행마다 판정한다 | 각 오퍼의 남은 금액을 `lpBal`과 따로 비교한다. 다른 오퍼의 남은 금액을 더하지 않는다 | [기획] `lpUnfill` |
| AC20 | R9 | 열린 오퍼 행 | 10번째 칸을 그린다 | [Cancel] 버튼이 있다. LP 승인 해제 상태여도 있다 | [기획] `vLpOffers` |
| AC21 | R9 | 열린 오퍼가 아닌 행 | 10번째 칸을 그린다 | 비어 있다 | [기획] `vLpOffers` |
| AC22 | R9 | 모든 행 | 9번째 칸을 그린다 | 1단계에서는 버튼이 없다. 열 자체를 둘지는 Q7 답변으로 확정한다(열을 두지 않으면 R5, AC12, AC20, AC21의 열 수와 "10번째 칸"도 함께 고친다) | [기획] 1단계 화면 표, `class p2` |
| AC23 | R10 | 열린 오퍼의 [Cancel]을 누른다 | 모달을 연다 | 제목 `Cancel offer · {order.id}`, 닫기 버튼(✕), 경고 배너, [Back]과 [Sign and cancel] 버튼이 보인다 | [기획] `cancelOffer` |
| AC24 | R10 | 확인 모달 | 경고 배너를 그린다 | 첫 문장은 `Cancelling cannot be undone. {fmt(남은 금액,0)} USDC not yet taken will no longer be available to borrowers.`이다. `fill > 0`이면 이어서 ` The {fmt(fill,0)} USDC already taken stays in Positions.`를 붙이고, `fill`이 0이면 붙이지 않는다 | [기획] `cancelOffer` |
| AC25 | R10 | 확인 모달 | [Back] 또는 ✕를 누른다 | 모달이 닫히고 오퍼 데이터, 감사 기록, `lpEvents`가 바뀌지 않는다. 모달이 열릴 때와 닫힌 뒤의 포커스 위치, Esc로 닫히는지는 Q13 답변으로 확정한다 | [기획] `cancelOffer` `closeM()` |
| AC26 | R11 | 확인 모달 | [Sign and cancel]을 누른다 | 그 오퍼의 `order.st`가 "Cancelled"가 된다. `order`의 `id`, `rate`, `req`, `fill`, `tot`, `exp`와 같은 행의 `sup`, `recv`, `loss`, `st`는 바뀌지 않는다 | [기획] C "체결분은 Positions에 남음", `doCancel` |
| AC27 | R11 | [Sign and cancel]을 누른다 | 실행한다 | `lpBal`과 다른 오퍼는 바뀌지 않는다 | [기획] `doCancel` |
| AC28 | R11 | [Sign and cancel]을 누른다 | 실행한다 | FND-001의 감사 기록 함수로 action `LP · Offer cancelled`, target `LPA.inv`, reason `{order.id} · {market.col} · {market.mat} · {fmt(남은 금액,0)} USDC not taken · 1 tx`인 기록이 하나 더해진다 | [기획] `doCancel`, `lpEv`, 공통 문서 8장 `audit` |
| AC29 | R11 | [Sign and cancel]을 누른다 | 실행한다 | `lpEvents` 맨 앞에 `[시각, "Offer cancelled", AC28의 reason과 같은 문자열]` 한 건이 더해진다 | [기획] `lpEv` |
| AC30 | R11 | [Sign and cancel]을 누른다 | 실행한다 | 모달이 닫히고 알림 "Offer cancelled"가 보이며, 화면이 현재 보기를 유지한 채 다시 그려진다. Open only 보기에서는 그 행이 사라지고, All 보기에서는 그 행의 Status가 Cancelled이고 [Cancel]이 없다. 취소 결과와 보기 선택이 새로 고침 뒤에 남는지는 Q10, 취소 뒤 포커스 위치는 Q13 답변으로 확정한다 | [기획] `doCancel` |
| AC31 | R12 | 표를 그린다 | 카드 아래를 본다 | 안내 문장에 `Status: Open · Partially Filled · Filled · Cancelled · Expired.`와 `Cancel cannot be undone; taken parts stay in Positions.`가 있다. Change rate 문장(`Change rate cancels the offer and re-posts the unfilled amount in one transaction (same expiry).`)을 둘지는 Q7 답변으로 확정한다 | [기획] 1단계 화면 안내 문장 |
| AC32 | R12 | 현재 보기에 나올 오퍼가 없다 | 표를 그린다 | 제목이 `Your offers · 0`이고 표에 "No offers"가 보인다 | [기획] `vLpOffers` `"No offers"` |
| AC33 | R13 | `markets`를 읽는다 | Post offer 표를 그린다 | 공통 문서 8장 `mStatus`가 "Active"이고 `exposed`가 true이며 만기 전인 마켓만 `markets` 배열 순서대로 나온다. Unregistered, Pending, Matured(`dday(mat) < 0`, 즉 기준 시각이 만기일 12:00 UTC를 넘음), `exposed` false 마켓은 나오지 않는다. `blocked`가 true인 마켓은 나온다. 기준 시각이 만기일 00:00 UTC 이상 12:00 UTC 이하인 마켓은 `mStatus`로는 Active지만 본문 D "만기 전 마켓만"에 비추어 나오는지 Q16 답변으로 확정한다 | [기획] D "만기 전 마켓만", `lpMarkets`; 공통 문서 8장 `mStatus`, `dday` |
| AC34 | R13 | Post offer 카드 | 그린다 | 제목 `Post offer · markets you can lend to · {n}`(n = 표의 행 수), 설명 `Borrowers only take offers; approved LPs and Earn vaults only post them. Your offer fills when a borrower takes it.`, 표 아래 문장 `Only registered, exposed markets before maturity are listed. Other lenders' offers appear only as the reference in Post offer. Borrowers and positions are not shown.`이 보인다. 대상 마켓이 없으면 표에 "No market is open for lending"이 보인다 | [기획] 1단계 화면, `vLpOffers` |
| AC35 | R14 | 마켓 행 | 셀을 그린다 | 머리글은 Market, Collateral, LLTV, Maturity, Oracle, (빈 칸)이다. Market = 첫 줄 `{col} · {mat}`, 둘째 줄 `addr`. Collateral = `{col} · {담보의 type}`, `collat`에 그 담보가 없으면 `{col} · —`. LLTV = `{lltv}%`. Maturity = `{mat} · {ddl(mat)}`(공통 문서 8장). 내 오퍼 금액이나 포지션 숫자를 담은 열은 없다 | [기획] D, `vLpOffers` |
| AC36 | R14 | 마켓 행 | Oracle 셀을 그린다 | 담보의 `oracle` 값(담보가 없으면 `—`)을 보인다. `pausedNow(col)`이면 "Paused" 배지(bad)를, 아니고 `delayCounted(col)`이면 "Delayed" 배지(warn)를 뒤에 붙이고, 둘 다 아니면 배지가 없다 | [기획] `vLpOffers`; 공통 문서 8장 `pausedNow`, `delayCounted` |
| AC37 | R15 | 마켓 행 | 버튼 자리를 그린다 | LP 승인 해제(AC2 조건)면 "LP revoked · new offers off" 배지(neu), 아니고 `blocked`가 true면 "New borrows blocked" 배지(warn), 그 밖에는 [Post offer] 버튼이다. 배지인 행에는 [Post offer] 버튼이 없다. [Post offer]를 누르면 그 마켓을 대상으로 Post offer 모달이 열린다(어느 모달인지는 Q2 답변으로 확정한다. 모달 내용은 맡은 스펙이 정한다) | [기획] D, `vLpOffers` `postOffer(m.id)`; 공통 문서 3장 스펙 경계 |

### 4.1 예시

모든 예시는 `web/data/sample.js`의 `SAMPLE`(기준 시각 2026-11-17 08:00 UTC, `LPA.lp` = "INV-L001 · Institution A")을 바탕으로 하고, 입력 칸에 적은 값만 바꾼다.

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | 초기 데이터, Open only | 제목 `Your offers · 1`. 한 행: ORD-2207, ACRED · 2026-12-09, Rate 첫 줄 9.18% 둘째 줄 entered 9.10%, Offered 500,000, Taken 200,000, Not yet taken 300,000, Expires 11-20, Status Partially Filled(info), 9번째 칸 버튼 없음, 10번째 칸 [Cancel]. Unfillable 없음(300,000 ≤ 420,000) | AC8, AC10, AC13, AC14, AC15, AC16, AC18, AC20 |
| EX2 | 초기 데이터, All | 제목 `Your offers · 4`. 행 순서 ORD-2101, ORD-2207, ORD-2195, ORD-2040. ORD-2101: ACRED · 2026-12-09, 9.00%, 보조 줄 없음, 1,500,000, 1,500,000, 10-05, Filled(ok), [Cancel] 없음. ORD-2195: ACRED · 2026-12-09, 9.50%, 250,000, 0, 11-25, Cancelled(neu), [Cancel] 없음. ORD-2040: ACRED · 2026-10-31, 9.80%, 300,000, 300,000, 10-03, Filled(ok), [Cancel] 없음. 이 세 행의 Not yet taken은 Q3에 따른다 | AC6, AC9, AC10, AC13, AC14, AC15, AC21 |
| EX3 | 초기 데이터, Open only와 All | Institution B의 ORD-2210, Institution C의 ORD-2188은 어느 보기에도 없다. Institution A의 `order`가 null인 행은 없으므로 행 수는 EX1, EX2와 같다 | AC4, AC5 |
| EX4 | `lpBal` = 250000, Open only | ORD-2207 행에 Unfillable 배지(warn), 보조 줄 `Wallet 250,000 USDC < unfilled 300,000 — takes revert until topped up`, 행 경고 강조 | AC17 |
| EX5 | `lpBal` = 300000, Open only | ORD-2207 행에 Unfillable 표시 없음(300,000 ≤ 300,000) | AC18 |
| EX6 | 초기 데이터, ORD-2207의 [Cancel] | 모달 제목 `Cancel offer · ORD-2207`. 배너 `Cancelling cannot be undone. 300,000 USDC not yet taken will no longer be available to borrowers. The 200,000 USDC already taken stays in Positions.` | AC23, AC24 |
| EX7 | `lps["MKT-1209"]`에 Institution A 행 `{order: {id: "ORD-2300", rate: 9.2, fill: 0, tot: 250000, exp: "11-28", st: "Open"}, sup: 0, recv: 0, loss: 0, st: null}`을 더하고 ORD-2300의 [Cancel] | 배너 `Cancelling cannot be undone. 250,000 USDC not yet taken will no longer be available to borrowers.` (둘째 문장 없음) | AC24 |
| EX8 | 초기 데이터, Open only, ORD-2207 [Cancel] → [Sign and cancel] | ORD-2207 `st` = Cancelled, `fill` 200000, `tot` 500000 유지. 같은 행 `sup` 200000, `recv` 202100, `st` Active 유지. `lpBal` 420000 유지. 감사 기록 reason `ORD-2207 · ACRED · 2026-12-09 · 300,000 USDC not taken · 1 tx`. 알림 "Offer cancelled". 화면은 `Your offers · 0`과 "No offers". All로 바꾸면 `Your offers · 4`, ORD-2207 Status Cancelled(neu), [Cancel] 없음 | AC26, AC27, AC28, AC29, AC30, AC32 |
| EX9 | 초기 데이터, Post offer 카드 | 제목 `Post offer · markets you can lend to · 5`. 행 순서와 값: (1) tAAPL · 2026-12-31 / 0x6e1f…d2a8, tAAPL · DAP-issued, 55%, 2026-12-31 · D-44, Chainlink Price Feed + Paused(bad), [Post offer] (2) ACRED · 2026-11-20 / 0x3c4d…77e0, ACRED · DAP-issued, 55%, 2026-11-20 · D-3, Chainlink NAV 배지 없음, [Post offer] (3) ACRED · 2026-12-09 / 0x1a2b…9f3c, ACRED · DAP-issued, 55%, 2026-12-09 · D-22, Chainlink NAV, [Post offer] (4) ACRED · 2027-03-09 / 0x5c6d…aa01, ACRED · DAP-issued, 55%, 2027-03-09 · D-112, Chainlink NAV, [Post offer] (5) BUIDL · 2027-03-09 / 0x7e8f…b210, BUIDL · External, 50%, 2027-03-09 · D-112, Chainlink NAV + Delayed(warn), "New borrows blocked"(warn). MKT-1031(만기 경과 Matured), MKT-0909, MKT-0612(Unregistered)는 없다 | AC33, AC34, AC35, AC36, AC37 |
| EX10 | `lpList`의 INV-L001 `st` = "Revoked" | 승인 해제 배너가 보인다. Post offer 5행의 버튼 자리가 모두 "LP revoked · new offers off"(neu)이고 BUIDL 행도 같다. ORD-2207의 [Cancel]은 그대로 있다 | AC2, AC20, AC37 |
| EX11 | MKT-1120의 `mat`을 "2026-11-17"로 바꿈 / 다시 "2026-11-16"으로 바꿈 | 2026-11-17: 기준 시각 08:00 UTC는 만기일 00:00~12:00 UTC 구간이라 `dday` = round(−8/24) = −0, `mStatus` Active. 목록에 남는지와 제목(· 5 또는 · 4)은 Q16에 따른다. 남는다면 Maturity `2026-11-17 · D-0`. 2026-11-16: `dday` = round(−32/24) = −1, Matured가 되어 목록에서 빠지고 제목 · 4 | AC33, AC34, AC35 |
| EX12 | `oraclePaused.tAAPL` = false로 바꾸고 `equityOpen` = false / 다시 `equityOpen` = true | `equityOpen` false: tAAPL 행 Oracle `Chainlink Price Feed`, 배지 없음(24/5 피드는 장외에 지연으로 세지 않음). `equityOpen` true: `Chainlink Price Feed` + Delayed(warn) | AC36 |
| EX13 | `today` = "2026-11-17T13:00:00Z", MKT-1120의 `mat`을 "2026-11-17"로 바꿈 | `dday` = round(−13/24) = −1, Matured가 되어 목록에서 빠지고 제목 `Post offer · markets you can lend to · 4` | AC33, AC34 |

## 5. 인터페이스·데이터 변경

- API, DB 스키마, 이벤트: 없음. 백엔드 연동은 이번 범위 밖이다(공통 문서 7장).
- 화면: route `lp_offers`(공통 문서 3장)에 이 스펙의 화면 함수를 연결한다. 메뉴와 route 연결은 FND-001이 제공한다.
- 읽는 데이터(`web/data/sample.js`, 이름 그대로): `SAMPLE.lps`, `SAMPLE.markets`, `SAMPLE.collat`, `SAMPLE.lpList`, `SAMPLE.lpBal`, `SAMPLE.oraclePaused`, `SAMPLE.oracleDelay`, `SAMPLE.equityOpen`, `SAMPLE.today`, `SAMPLE.requests`(`mStatus`의 Pending 판정), 상수 `LPA`.
- 바꾸는 데이터
  - `lps[마켓 ID][i].order.st`: 취소 시 "Cancelled". 새 필드는 없다(Q4, Q5 답에 따라 필드나 상태 값이 더해질 수 있다).
  - `audit`: FND-001의 감사 기록 함수로 한 건 추가(AC28).
  - `lpEvents`: 맨 앞에 `[시각, 사건, 상세]` 한 건 추가(AC29). 시각 형식은 공통 문서 8장 `now()`를 따른다.
- 컨트랙트 함수: 기획서는 취소를 setConsumed Tx(BitGo 서명)로 정한다. 이 레포에서는 [Sign and cancel]이 위 데이터 변경으로 대신한다. 실제 Tx 연동은 범위 밖이다.

### 5.1 입력 계약

- 보장하는 곳: Q1 답변으로 확정한다. 기획 문서와 기존 코드(`web/data/sample.js`는 나중에 백엔드 응답으로 바뀔 자리라는 설명뿐이다)로는 정할 수 없다.
- 실제로 들어올 수 있는 형식 이탈 (아래는 프로토타입이 처리 규칙을 정해 둔 것이라 AC와 6장에 넣었다)
  - 로그인 기관의 오퍼가 하나도 없거나 현재 보기에 해당하는 오퍼가 없음 → "No offers"(AC32)
  - `lps` 행의 `order`가 null → 목록에서 제외(AC5)
  - `order.req` 없음 → Rate 보조 줄 없음(AC14)
  - 마켓의 담보가 `collat`에 없음 → Collateral 발행 유형과 Oracle을 `—`로 표시(AC35, AC36)
  - `lpList`에 로그인 기관 항목이 없음 → 승인 해제로 본다(AC2)
  - `oraclePaused`, `oracleDelay`에 담보 키가 없음 → 해당 배지 없음(공통 문서 8장 `pausedNow`, `delayCounted`)
  - 게시 가능한 마켓이 없음 → "No market is open for lending"(AC34)

## 6. 엣지 케이스·오류 처리

| ID | 상황 | 기대 동작 | 근거 |
|---|---|---|---|
| E1 | `lp`가 아닌 역할이 Offers 화면에 접근 | FND-001의 역할 규칙을 따른다(`lp` 역할만 LP Console을 본다). 이 스펙에서 다시 정하지 않는다 | [기획] 공통 문서 4장 |
| E2 | 다른 기관의 오퍼 | 어떤 보기에도 보이지 않고 취소 대상이 될 수 없다 | [기획] `myLp`, `lpRow`의 `z.lp===LPA.lp`; 공통 문서 9장 |
| E3 | 현재 보기에 오퍼가 없음 | 표에 "No offers", 제목 · 0 | [기획] `vLpOffers` |
| E4 | 게시 가능한 마켓이 없음 | 표에 "No market is open for lending", 제목 · 0 | [기획] `vLpOffers` |
| E5 | 마켓의 담보가 `collat`에 없음 | Collateral `{col} · —`, Oracle `—`, 배지는 `pausedNow`, `delayCounted` 결과대로 | [기획] `vLpOffers` `c?c.type:"—"` |
| E6 | LP 승인 해제 상태 | 배너를 보이고 모든 게시 버튼 자리를 "LP revoked · new offers off"로 바꾼다. 열린 오퍼의 [Cancel]은 그대로 둔다 | [기획] `vLpOffers` |
| E7 | 로그인 기관의 오퍼가 아닌 ID(없는 ID 포함)로 취소를 실행 | 아무 데이터도 바꾸지 않고 감사 기록, `lpEvents`도 더하지 않는다 | [추정] |
| E8 | 취소 확인 모달을 연 뒤 [Back] 또는 ✕ | 모달만 닫히고 아무것도 바뀌지 않는다 | [기획] `cancelOffer` |
| E9 | 이미 Cancelled인 오퍼에 다시 취소를 실행(중복 요청), 서명 거절이나 Tx 실패, 확정 전 취소 중 상태 | Q5 답변으로 확정한다 | [기획] C "확정 전 '취소 중' — 같은 마켓 재게시 차단" |
| E13 | 확인 모달을 연 뒤 실행 전에 그 오퍼가 열린 오퍼가 아니게 됨(Filled, Expired 등), [Sign and cancel] 연타 | Q12 답변으로 확정한다 | [기획] `doCancel`(상태를 다시 확인하지 않음) |
| E14 | All 보기의 행이 매우 많음 | Q15 답변으로 확정한다 | [기획] `vLpOffers`(전부 그림) |
| E10 | 남은 금액과 `lpBal`이 같음 | Unfillable이 아니다(초과일 때만) | [기획] `lpUnfill` `rem>S.lpBal` |
| E11 | 만기일 무렵의 마켓 | `dday`는 `Math.round((만기일 00:00 UTC − 기준 시각) / 1일)`이다. 기준 시각이 만기일 12:00 UTC를 넘으면 `dday`가 −1 이하라 Matured로 목록에서 빠진다. 만기 전날 12:00 UTC를 넘어 만기일 00:00 UTC 전까지는 D-0으로 목록에 남는다. 만기일 00:00 UTC 이상 12:00 UTC 이하 구간은 Q16 답변으로 확정한다 | [기획] D "만기 전 마켓만"; 공통 문서 8장 `mStatus`, `dday`, `ddl` |
| E12 | 만료일(`exp`)이 지났는데 `st`가 Open 또는 Partially Filled인 오퍼 | Q4 답변으로 확정한다 | [기획] 정책 "만료는 이벤트 없이 유효기간으로 계산한다" |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 입력 계약: 이 화면이 받는 데이터(`lps`, `markets`, `collat`, `lpList`, `lpBal` 등)의 형식을 누가 보장하는가? (가) 앞단(데이터 공급 모듈이나 이후 백엔드 API 경계)에서 검증하고 이 화면은 형식이 맞는 데이터만 받는다 — 이 경우 검증하는 곳을 지정해 달라, (나) 이 화면이 처리한다 — 이 경우 규칙 한 문장(예: 읽을 수 없는 금액은 `—`로 표시하고 Unfillable 판정과 취소를 하지 않는다)을 정해 달라. 5.1에 적은 형식 이탈은 어느 쪽이든 그대로 둔다. (나)라면 다음 경우마다 규칙이 필요하다: `fill > tot`(남은 금액 음수), `order.st`가 5종 밖의 값, `lps`의 마켓 키가 `markets`에 없음(프로토타입은 `mname(undefined)`에서 멈춤), 같은 `order.id`가 두 행에 있음(어느 행을 취소하는지), `lpBal`이 없거나 숫자가 아님, `mat`이나 `today`를 날짜로 읽을 수 없음(프로토타입은 `D-NaN`이고 목록에 남음), `lpList`에 같은 기관 항목이 둘이고 `st`가 다름. — D2에서 정한 부분((가)면 전체): (가) 앞단이 보장한다. 형식 검증 위치는 web/data/ 모듈 경계(나중에 백엔드 응답 스키마 검증)로 하고, 화면은 형식이 맞는 입력만 받는다. 화면 스펙에서 형식 이탈 처리는 범위 밖이다. | D2로 모두 정해졌다: 앞단(web/data/ 모듈 경계)이 형식을 보장하고 이 화면은 나열된 형식 이탈을 처리하지 않는다. (테스트 판단: Claude) |
| Q2 | [Post offer]를 누르면 어느 모달을 여는가? 공통 문서 9장에서 Post offer 참고 정보 A안(LPC-003, 열린 오퍼 목록)과 B안(LPC-004, 참고 금리 1개)이 결정 대기이고 라이선스 확인이 걸려 있다. A안, B안 중 하나, 또는 결정 전까지 둘 중 무엇을 임시로 연결할지 정해 달라. Post offer 카드의 문장 "Other lenders' offers appear only as the reference in Post offer."를 결정과 관계없이 그대로 둘지도 함께 정해 달라. | A안(LPC-003)을 개발해 [Post offer]에 연결한다. B안(LPC-004)은 이번에 개발하지 않는다. (공통 결정 D45, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q3 | 열린 오퍼가 아닌 행(Filled, Cancelled, Expired)의 Not yet taken 칸에 무엇을 보이는가? 본문 A는 "올린 금액 = 체결된 금액 + 남은 금액"이라 Cancelled ORD-2195라면 250,000이 되고, 프로토타입은 `—`를 보인다. | 범위(그 요소가 1단계에 있는지)는 공통 문서 2장(1단계 화면에 없는 요소는 2단계)을 따른다. 1단계에 있는 요소의 동작·값이 본문과 프로토타입에서 다르면 본문을 따른다. (공통 결정 D1, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q4 | 만료 판정: 정책 "만료는 이벤트 없이 유효기간으로 계산한다"에 따라 화면이 `exp`와 기준 시각(`today`)을 비교해 Expired를 계산하는가, 아니면 프로토타입처럼 저장된 `order.st`를 그대로 보이는가? 계산한다면 (1) 예시 데이터의 `exp`는 "11-20"처럼 연도와 시각이 없는데 연도와 만료 시각(그날 00:00 UTC인지 끝인지)을 어떻게 정하는가 (2) 만료된 오퍼는 Open only에서 빠지고 [Cancel]과 Unfillable 표시도 없어지는가? | 저장된 order.st를 그대로 쓴다(프로토타입). (공통 결정 D49, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q5 | 취소 진행 중 상태: 본문 C는 "확정 전 '취소 중' — 같은 마켓 재게시 차단"인데 프로토타입은 [Sign and cancel] 즉시 Cancelled로 바꾼다. 1단계에서 (1) 취소 중 상태를 두는가, 둔다면 표시 글자, Open only 포함 여부, [Cancel] 노출 여부 (2) 취소 중인 오퍼가 있는 마켓의 Post offer 버튼 자리에 무엇을 보이는가 (3) 서명 거절이나 Tx 실패 때 오퍼 상태와 표시 (4) 이미 Cancelled인 오퍼에 다시 취소가 들어오면(중복 요청) 무엇을 하는가를 정해 달라. 실제 Tx 연동이 범위 밖이라 이 레포에서 취소 중과 실패를 어떻게 흉내 낼지도 함께 정해 달라. — D26에서 정한 부분((3)과 흉내 방법): 누르면 즉시 성공(Confirmed, Sent)으로 반영한다(프로토타입). 실패 모의는 1단계 범위 밖이다. — D50에서 정한 부분((1)(2)(4)): 두지 않는다(프로토타입, 즉시 Cancelled). | 남은 부분 없음: 취소 중 상태와 재게시 차단 없이 [Sign and cancel]이 즉시 Cancelled로 바꾸고 실패 모의는 없다. 이미 Cancelled인 오퍼는 D12대로 바꾸지 않고 "Changed by another action. Try again."을 보인다. (테스트 판단: Claude) |
| Q6 | Unfillable 사유: 본문 A는 "지갑 잔액 부족 · Enter Gate 밖" 두 가지인데 범위 목록과 1단계 프로토타입은 지갑 잔액 부족만 다룬다. Enter Gate 밖 사유를 이 스펙에서 표시하는가? 표시한다면 판정에 쓸 데이터(예시 데이터의 `order.unfill` 필드인지, `enter` 명단인지)와 보조 줄 문구를 정해 달라. | 지갑 잔액 부족만 사유로 본다(프로토타입 lpUnfill). (공통 결정 D46, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q7 | Change rate 흔적: 1단계 화면에 Change rate 버튼이 들어갈 9번째 열이 빈 채로 있고, 안내 문장에 "Change rate cancels the offer and re-posts the unfilled amount in one transaction (same expiry)."가 남아 있다. Change rate는 2단계로 제외인데, 1단계에서 (1) 빈 9번째 열을 두는가 (2) 이 문장을 보이는가? (1)이 "두지 않는다"면 표가 9열이 되어 R5, AC12, AC20, AC21도 함께 바뀐다. | (1) 빈 9번째 열을 두지 않아 표는 9열이다. (2) Change rate 문장도 보이지 않는다(Change rate는 2단계). (테스트 판단: Claude) |
| Q8 | 공통 문서 9장 결정 대기 "LP 기관 내부 이중 승인"이 오퍼 취소에도 적용되는가? 적용되면 1단계에서 [Sign and cancel] 한 번으로 취소가 끝나지 않으므로 흐름을 정해 달라. 1단계에서 적용하지 않는다면 그렇게 답해 달라. — D3에서 정한 부분(LP 기관 내부 이중 승인): (가) 결정 전까지 현재 예시 데이터·프로토타입 값과 문구로 1단계를 개발한다. | 1단계에서는 적용하지 않는다. [Sign and cancel] 한 번으로 취소가 끝난다. (테스트 판단: Claude) |
| Q9 | 금액 정밀도: `tot`, `fill`, `lpBal`이 소수(USDC 소수 6자리)일 수 있는가? 지금 규칙은 원래 값으로 빼고 비교한 뒤 표시만 `fmt(값,0)`으로 반올림해서, `tot` 1.1, `fill` 0.2, `lpBal` 0.9이면 부동소수 오차로 0.9000000000000001 > 0.9가 되어 Unfillable이 되고 보조 줄이 `Wallet 1 USDC < unfilled 1`이 된다. `lpBal` 300000.6, 남은 금액 300000.9도 `Wallet 300,001 USDC < unfilled 300,001`이 된다. (가) 금액은 정수 USDC만 온다(Q1 입력 계약에 넣음) (나) 최소 단위 정수나 고정 소수로 계산·비교하고 표시만 반올림 — 문구 모순은 남음 (다) (나)에 더해 Unfillable 보조 줄은 소수 자리를 늘려 보임 — AC17 기대 문자열이 바뀜. 공통 기준 B22("금액과 수량은 부동소수로 계산하지 않는다")는 `specs/_baseline.md`의 "API가 있는 변경" 절에 있는데, API가 없는 이 화면에도 적용되는지 함께 정해 달라. | B22를 API가 없는 화면 계산에도 적용한다. (다) 금액은 USDC 최소 단위(소수 6자리) 정수로 계산하고, 비율 경계는 곱셈으로 바꿔 정수끼리 비교한다(예: debt×100 ≥ value×LLTV). 반올림은 표시할 때 한 번만 한다. (공통 결정 D4, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q10 | 상태 유지: (1) Open only/All 선택은 다른 메뉴에 갔다 돌아올 때 남는가(프로토타입 `UI.f.lpo`는 전역이라 남는다), 아니면 Offers에 들어올 때마다 Open only인가? 새로 고침 뒤에는? (2) 취소 결과(Cancelled, 감사 기록, `lpEvents`)는 새로 고침 뒤에도 남는가? FND-001이 데이터 보관 방식을 정한다면 그쪽을 따른다고 답해도 된다. 답에 따라 AC7의 "처음 들어온다"를 고친다. — D7에서 정한 부분((2)): (가) 메모리에만 둔다(새로 고침하면 예시 데이터 초기값). 열린 모달은 새로 고침·화면 주소 변경 때 닫는다. — D15에서 정한 부분((1)): (나) 메뉴를 누르면 필터·선택을 초기화하고, 주소에 담긴 탭만 복원한다. | 남은 부분 없음: 메뉴로 Offers에 들어오거나 새로 고침하면 항상 Open only이고, 취소 결과는 메모리에만 남아 새로 고침하면 예시 데이터 초기값이다. (테스트 판단: Claude) |
| Q11 | `order.req`가 null이거나 0이면 Rate 보조 줄 `entered …%`를 보이는가? 프로토타입 조건(`req!==undefined`)대로면 null은 `entered 0.00%`로 보인다. (가) 필드가 없을 때만 보조 줄 없음 (나) null도 없음으로 봄(백엔드가 JSON null을 쓰면 이쪽). 0을 `entered 0.00%`로 보일지도 정해 달라. | (나) `req`가 없거나 null이면 보조 줄을 보이지 않는다. 0은 값으로 보고 `entered 0.00%`를 보인다. (테스트 판단: Claude) |
| Q12 | [Sign and cancel] 실행 시점 처리: (1) 모달을 연 뒤 실행 전에 그 오퍼가 Filled, Expired, Cancelled로 바뀌었으면 (가) 실행 때 열린 오퍼인지 다시 확인하고 아니면 바꾸지 않고 알림 (나) 프로토타입대로 무조건 Cancelled로 덮어씀(Filled가 Cancelled가 되고 감사 기록에 "0 USDC not taken"이 남음) 중 무엇인가? (2) 버튼을 빠르게 두 번 누를 때 감사 기록과 `lpEvents`가 두 건 쌓이지 않게 처음 누른 뒤 버튼을 비활성으로 두는가? (3) 모달 배너 금액(연 시점)과 감사 기록 금액(실행 시점)이 다를 수 있는데 어느 시점 값을 쓰는가? Q5(4)는 이미 Cancelled인 오퍼에 다시 취소가 들어오는 경우만 다룬다. — D12에서 정한 부분((1)(3)): (a) 실행 순간 상태·잠금·대상 존재를 다시 확인하고 어긋나면 바꾸지 않고 모달을 닫은 뒤 토스트 "Changed by another action. Try again."을 보인다. 기록하는 값은 실행 시점 값이다. 테스트는 데이터를 직접 바꿔 재현한다. — D13에서 정한 부분((2)): (a)+(b) 첫 누름에서 버튼을 비활성으로 두고 모달을 닫아 한 번만 반영한다. 요청은 한 건, seq.req는 1만 증가한다. | 남은 부분 없음: 실행 순간 열린 오퍼인지 다시 확인해 아니면 바꾸지 않고 토스트를 보이며, 첫 누름에 버튼을 비활성으로 두어 한 번만 반영하고, 기록 금액은 실행 시점 값이다. (테스트 판단: Claude) |
| Q13 | 키보드 포커스: (1) 취소 확인 모달이 열릴 때 포커스는 어디인가([Back], [Sign and cancel], 제목) (2) Esc로 모달이 닫히는가 (3) [Back]/✕로 닫은 뒤 포커스는 누른 [Cancel]로 돌아가는가 (4) 취소 뒤 Open only 보기에서 행이 사라지면 포커스는 어디로 가는가(다음 행의 [Cancel], 표 제목이나 [Open only], 페이지 맨 앞)? FND-001 모달 부품이 정한다면 그쪽을 따른다고 답해도 된다. — D5에서 정한 부분((1)~(3)): FND-001 공통 모달 부품을 따른다. Esc로 닫고(Cancel과 같은 결과) 바깥 클릭으로는 닫지 않는다. 열 때 첫 입력 칸(없으면 첫 버튼)에 포커스, Tab 포커스는 모달 안에 가두고, 닫으면 연 버튼으로 포커스를 돌린다. 입력 칸 Enter는 아무 동작 없음, IME 조합 중 Enter는 무시한다. | (4) 연 [Cancel]이 없어지면 포커스를 현재 선택된 보기 버튼([Open only] 또는 [All])으로 옮긴다. (테스트 판단: Claude) |
| Q14 | 컨트롤 고정 id(CLAUDE.md "모든 입력 컨트롤에 고정 id"): [Open only], [All], 행별 [Cancel], 마켓별 [Post offer], 모달의 [Back], ✕, [Sign and cancel]의 id를 스펙이 정하는가(예: `lpo-view-open`, `lpo-cancel-{order.id}`, `lpo-post-{market.id}`), 구현자가 정하는가? E2E 테스트가 이 id를 쓴다. | 스펙에 [추정]으로 적힌 id는 그대로 확정한다. 스펙에 없는 id는 구현자가 정하고 dev-notes에 적으며 검증은 구현에 맞춘다. (공통 결정 D32, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q15 | All 보기의 행이 매우 많을 때(누적된 Filled, Cancelled, Expired) 전부 그리는가(프로토타입 동작), 상한이나 페이지를 두는가? 상한을 둔다면 제목 `Your offers · {n}`의 n이 전체 수인지 보이는 수인지도 정해 달라. | 모두 한 표에 그린다(1단계). 제목 건수는 필터 뒤 보이는 건수다. (공통 결정 D19, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q16 | 만기일 당일 마켓: 본문 D와 1단계 화면 문장은 "만기 전 마켓만"인데, 공통 `mStatus`는 `dday`(Math.round) 때문에 기준 시각이 만기일 00:00 UTC 이상 12:00 UTC 이하이면 Active(D-0)로 둔다. 이 구간의 마켓을 Post offer 목록에 넣는가(`mStatus` 그대로), 빼는가(만기 시각을 만기일 00:00 UTC로 봄)? 만기 시각이 다른 시각이면 알려 달라. 같은 질문이 다른 스펙에도 올라가 있다. EX11의 기대값이 이 답에 따라 정해진다. | (나) 기준 시각이 만기일 00:00 UTC 이상이면 만기 경과로 본다. 만기일 당일 D-day 표시는 D-0이다. 기준 시간대는 UTC다. (공통 결정 D30, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q17 | Your offers 8번째 열 머리글: 본문 A는 "Order Status", 1단계 화면과 프로토타입은 "Status"다. 기획 문서의 우선 규칙(본문 우선)에 따라 AC12를 "Order Status"로 적었다. 이대로 확정하는가? | 범위(그 요소가 1단계에 있는지)는 공통 문서 2장(1단계 화면에 없는 요소는 2단계)을 따른다. 1단계에 있는 요소의 동작·값이 본문과 프로토타입에서 다르면 본문을 따른다. (공통 결정 D1, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q18 | AC7의 보기 선택 상태를 색 외에 어떤 방법으로 구분하는가(예: `aria-pressed`, 굵기, 표시 기호)? 프로토타입은 class `on`만 붙이고, CLAUDE.md는 "글자나 배지를 함께 쓴다"고만 한다. 테스트로 판정할 기준이 필요하다. | (가)+(나) 토글은 role="switch"와 aria-checked에 보이는 글자 On/Off를 더한다. 보기 선택 버튼·칩은 aria-pressed를 쓴다. 선택된 칩을 다시 눌러도 선택을 유지한다. (공통 결정 D18, 테스트 판단: Claude, 루피 위임 2026-12-16) |
