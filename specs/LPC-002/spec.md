# LPC-002: LP Console › Offers — 내 오퍼 · 취소 · 게시 가능 마켓

- 상태: 승인
- 기획 문서: docs/planning/lpc-offers.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 15개, AC 42개, 예시 18행, 미결 질문 19개(답 없음 0개)
- 추정 항목: E7(다른 기관의 오퍼 ID로 취소를 실행할 때의 동작). 화면에서 [Cancel]은 자기 기관의 열린 오퍼에만 있어 사용자가 보는 결과는 달라지지 않는다. 없는 ID는 Q12 답(AC39, E13)으로 옮겼다
- 본문 우선 규칙으로 정한 곳
  - 상태 열 머리글: 본문 A "Order Status", 1단계 화면과 프로토타입 "Status" → AC12를 본문대로 적었고 Q17 답(D1)으로 확정
  - 게시 가능 마켓의 만기 기준: 본문 D "만기 전 마켓만", 프로토타입 `mStatus`는 만기일 12:00 UTC까지 Active → Q16 답(D30)으로 만기일 00:00 UTC부터 만기 경과, D-day 값은 UTC 날짜 차([코드] web/lib/dashboard.ts `dday`, `matured`). AC33, AC35, E11, EX11, EX13을 고침
- 기획 문서 안에서 서로 다른 곳 (미결 질문으로 올렸고 답으로 정해졌다)
  - 닫힌 오퍼의 Not yet taken 값: 본문은 "올린 금액 = 체결된 금액 + 남은 금액", 프로토타입은 Open · Partially Filled가 아니면 `—` 표시 → Q3 답(D1, 본문 우선)으로 모든 행 `tot − fill`
  - 만료 판정: 본문 정책은 "만료는 이벤트 없이 유효기간으로 계산", 프로토타입은 저장된 상태(`order.st`)를 그대로 표시하고 계산하지 않음. 예시 데이터의 `exp`에는 연도가 없음 → Q4 답(D49)으로 저장된 `order.st` 사용(AC38)
  - 취소 진행 중 상태: 본문은 "확정 전 '취소 중' — 같은 마켓 재게시 차단", 프로토타입은 [Sign and cancel] 즉시 Cancelled로 바꾸고 취소 중 상태가 없음 → Q5 답으로 취소 중 상태 없음(프로토타입)
  - Unfillable 사유: 본문은 "지갑 잔액 부족 · Enter Gate 밖" 두 가지, 프로토타입과 범위 목록은 지갑 잔액 부족만 → Q6 답(D46)으로 지갑 잔액 부족만
  - Change rate 흔적: 범위는 Change rate를 2단계로 제외하는데, 1단계 화면에 빈 9번째 열과 Change rate를 설명하는 안내 문장이 남아 있음 → Q7 답으로 표 9열, 문장 없음
- 본문에는 없고 프로토타입에만 있는 동작을 포함한 것: LP 승인 해제 배너와 "LP revoked · new offers off" 표시(R2, R15), 취소 시 감사 기록과 `lpEvents` 기록(R11). 본문과 충돌하지 않아 `[기획]`(프로토타입)으로 넣었다.
- 범위에서 뺀 것
  - 금리 변경(Change rate): 2단계(공통 문서 2장, 기획 문서 "이번 범위에서 빼는 것")
  - Post offer 모달의 내용: LPC-003이 맡는다(Q2 답으로 A안만 연결, B안 LPC-004는 이번에 개발하지 않음)
  - 요약 4칸(USDC in wallet, Open offers, Positions, Claimable): LPC-001이 맡는다
  - `lpEvents`를 보여 주는 Activity 화면: 2단계(공통 문서 2장)
  - Enter Gate 밖 사유의 Unfillable 표시: Q6 답(D46)으로 넣지 않음
  - 실제 setConsumed Tx 전송과 BitGo 서명: 체인 조회와 백엔드 연동은 이번 범위 밖(공통 문서 7장). 서명 거절·Tx 실패 모의도 1단계 범위 밖(Q5 답)
  - 형식 이탈 입력의 처리: Q1 답으로 앞단(`web/data/` 모듈 경계)이 보장(5.1)
- 검토 반영으로 더한 미결 질문: Q9(금액 정밀도, B22 적용 여부), Q10(상태 유지), Q11(`req` null·0), Q12(실행 시점 재확인·연타), Q13(포커스), Q14(컨트롤 id), Q15(행이 매우 많을 때), Q16(만기일 당일), Q17(머리글), Q18(선택 상태 표현). Q1에 형식 이탈 경우를, Q7에 열 수 영향을 덧붙였다
- 답변 반영으로 더한 미결 질문: Q19(Unfillable 보조 줄 소수 자리, 소수 6자리 초과 금액). Q9 답이 D4 문장만 있어 질문의 (다) 보조 줄 자릿수가 정해지지 않았다. Q19 답으로 보조 줄은 `fmt(값,0)` 그대로(AC17, EX14), 소수 6자리 초과 금액은 입력 계약 밖(5.1)으로 정했다
- 분할 제안: 답변 반영으로 AC가 42개가 되었다. 따로 개발하고 검증할 수 있는 단위로 "Your offers 목록과 표시(R1~R9, R12; AC1~AC22, AC31, AC32, AC38)"와 "취소와 Post offer 카드(R10, R11, R13~R15; AC23~AC30, AC33~AC37, AC39~AC42)"로 나눌 수 있다. 스펙은 나누지 않았다

## 1. 목적

승인 LP 기관 사용자가 자기 기관이 올린 오퍼를 상태별로 확인하고 열린 오퍼를 취소하며, 오퍼를 게시할 수 있는 마켓을 골라 게시 모달로 넘어갈 수 있게 한다.

## 2. 범위

### 포함

- LP Console Offers 화면(화면 키 LP-02, route `lp_offers`)의 머리글, 승인 해제 배너, 카드 배치
- Your offers 카드: 표 9열, 보기 전환(Open only, All), 상태 배지, 체인 금리와 입력 금리 표시, 지갑 잔액 부족 Unfillable 표시, 안내 문장, 빈 목록 문구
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
| R5 | Your offers 표는 9열이며 열마다 정해진 값을 보인다. Change rate 버튼 자리(1단계 화면의 빈 9번째 열)는 두지 않는다. | [기획] 1단계 화면 표, `vLpOffers`; 열 수는 [답변 Q7] |
| R6 | Rate 열은 체인 금리(`order.rate`)를 주 값으로, 입력 금리(`order.req`)가 있으면 보조 줄로 보인다. | [기획] 범위 "금리 표시(체인 금리, 입력 금리)"; 공통 문서 9장 "온체인 금리 표시" |
| R7 | Order Status 열은 저장된 오퍼 상태(`order.st`)를 배지로 보이고, Not yet taken 열은 모든 오퍼의 남은 금액(`tot − fill`)을 보인다. 만료는 `exp`로 계산하지 않는다. | [기획] 범위 "오퍼 상태 5종", A "올린 금액 = 체결된 금액 + 남은 금액", `vLpOffers`; 닫힌 오퍼의 값은 [답변 Q3], 저장된 상태 사용은 [답변 Q4] |
| R8 | 열린 오퍼의 남은 금액이 지갑 잔액(`lpBal`)보다 크면 그 오퍼를 Unfillable로 표시한다. Unfillable 사유는 지갑 잔액 부족 하나뿐이다. | [기획] 범위 "지갑 잔액이 미체결 금액보다 적을 때의 표시", `lpUnfill`; 사유 한정은 [답변 Q6] |
| R9 | 열린 오퍼에만 [Cancel] 버튼을 둔다. | [기획] `vLpOffers` 10번째 열(9열 표에서는 9번째 열, [답변 Q7]) |
| R10 | [Cancel]을 누르면 되돌릴 수 없다는 경고와 금액을 담은 확인 모달을 연다. | [기획] C "되돌릴 수 없음 · 체결분은 Positions에 남음", `cancelOffer` |
| R11 | [Sign and cancel]을 누르면 오퍼 상태를 Cancelled로 바꾸고 체결된 부분(Positions)과 지갑 잔액은 그대로 두며, 감사 기록과 활동 기록을 남기고 알림을 보인다. 취소 중 상태와 LP 기관 내부 이중 승인은 두지 않아 [Sign and cancel] 한 번으로 취소가 끝난다. 실행 순간 그 오퍼가 열린 오퍼가 아니거나 없으면 아무것도 바꾸지 않는다. | [기획] C, `doCancel`, `lpEv`; 취소 중 상태 없음은 [답변 Q5], 이중 승인 미적용은 [답변 Q8], 실행 시점 재확인은 [답변 Q12] |
| R12 | Your offers 카드 아래에 상태 안내 문장을 보이고, 보일 오퍼가 없으면 표에 빈 목록 문구를 보인다. | [기획] 1단계 화면 안내 문장, `vLpOffers` |
| R13 | Post offer 카드는 Active이고 만기 전(기준 시각 < 만기일 00:00 UTC)이며 Exposed인 등록 마켓만 보이고, 제목에 그 수를 보인다. | [기획] D "등록 · Exposed ON · 만기 전 마켓만", `lpMarkets`, 공통 문서 8장 `mStatus`; 만기 시각은 [답변 Q16] |
| R14 | Post offer 표는 Market, Collateral, LLTV, Maturity, Oracle, 버튼 자리 6열이며 내 오퍼와 포지션 숫자는 넣지 않는다. Oracle 열에는 오라클 상태 배지를 붙인다. | [기획] D "내 오퍼 · 포지션 숫자는 넣지 않음", `vLpOffers` |
| R15 | 버튼 자리는 LP 승인 해제면 "LP revoked · new offers off", New Borrow Blocked 마켓이면 "New borrows blocked" 배지를 보이고, 그 밖에는 [Post offer] 버튼을 두어 누르면 Post offer 모달(A안, LPC-003)을 연다. | [기획] D "New Borrow Blocked 마켓은 게시 불가", `vLpOffers`; 공통 문서 3장 스펙 경계; 모달 선택은 [답변 Q2] |

## 4. 수용 기준 (AC)

열린 오퍼 = `order.st`가 Open 또는 Partially Filled인 오퍼(공통 문서 8장 `lpOpen`). 남은 금액 = `order.tot − order.fill`. 금액(`tot`, `fill`, `lpBal`)의 뺄셈과 비교는 USDC 최소 단위(소수 6자리) 정수로 하고, 반올림은 표시할 때 `fmt(값, 0)`(소수 없음, 천 단위 쉼표)으로 한 번만 한다(공통 기준 B22를 이 화면에도 적용, [답변 Q9]). "만기 전"은 기준 시각(`today`)이 만기일 00:00 UTC보다 앞이라는 뜻이고, D-day 값은 만기일(UTC 날짜)에서 기준 시각의 UTC 날짜를 뺀 일수다(만기일 당일 0, [답변 Q16], [코드] web/lib/dashboard.ts `dday`, `matured`).

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | `lp` 역할로 LP Console의 Offers 메뉴에 들어간다 | 화면을 그린다 | H1 "Offers", 부제 `{LPA.name} · post offers and manage the ones your institution posted`, LPC-001 요약 4칸, Your offers 카드, Post offer 카드가 이 순서로 보인다 | [기획] 1단계 화면 LP-02, `vLpOffers` |
| AC2 | R2 | `lpList`에서 `inv === LPA.inv`인 항목의 `st`가 Approved가 아니거나 그런 항목이 없다 | 화면을 그린다 | 요약 4칸 아래, Your offers 카드 위에 배너 "Your institution's LP approval was revoked — new offers are off."가 보인다 | [기획] `vLpOffers` |
| AC3 | R2 | 그 항목의 `st`가 Approved다 | 화면을 그린다 | 승인 해제 배너가 없다 | [기획] `vLpOffers` |
| AC4 | R3 | `lps`에 다른 기관(`lp !== LPA.lp`)의 오퍼가 있다 | Open only와 All을 각각 본다 | 두 보기 모두 다른 기관의 오퍼 행이 없다 | [기획] `myLp` |
| AC5 | R3 | 로그인 기관의 `lps` 행 가운데 `order`가 null인 행이 있다 | 화면을 그린다 | 그 행은 Your offers에 나오지 않는다 | [기획] `vLpOffers` `filter(x=>x.order)` |
| AC6 | R3 | 보일 오퍼가 여러 개다 | 화면을 그린다 | 행 순서는 `lps`의 마켓 키 순서, 같은 마켓 안에서는 배열 순서다 | [기획] `myLp` |
| AC7 | R4 | 메뉴로 Offers 화면에 들어온다(다른 메뉴에서 All을 고른 뒤 돌아오는 경우 포함), 또는 새로 고침한다 | 화면을 그린다 | 항상 [Open only]가 선택 상태(`aria-pressed="true"`), [All]이 비선택 상태(`aria-pressed="false"`)다 | [기획] `UI.f.lpo\|\|"Open"`; [코드] CLAUDE.md 화면 규칙 "색만으로 상태를 구분하지 않고"; 들어올 때 초기화는 [답변 Q10], `aria-pressed`는 [답변 Q18] |
| AC8 | R4 | Open only 보기다 | 표를 그린다 | 열린 오퍼만 나온다 | [기획] `vLpOffers` |
| AC9 | R4 | [All]을 누른다 | 표를 다시 그린다 | 상태와 관계없이 로그인 기관의 모든 오퍼가 나오고 [All]이 선택 상태(`aria-pressed="true"`), [Open only]가 비선택 상태가 된다. [Open only]를 누르면 다시 열린 오퍼만 나온다. 이미 선택된 버튼을 다시 누르면 선택이 유지되고 보기가 바뀌지 않는다 | [기획] A "전량 체결 · 취소 · 만료 오퍼는 'All'에서 조회"; `aria-pressed`와 다시 누름은 [답변 Q18] |
| AC10 | R4 | 어느 보기든 | 표를 그린다 | 카드 제목이 `Your offers · {n}`이고 n은 현재 보기에 나온 행 수다. 행 수에 상한이 없어 해당하는 오퍼를 모두 한 표에 그린다 | [기획] `vLpOffers`; 상한 없음은 [답변 Q15] |
| AC11 | R4 | 보기를 바꾼다 | 버튼을 누른다 | 데이터는 바뀌지 않고 Post offer 카드 내용도 바뀌지 않는다 | [기획] `vLpOffers` |
| AC12 | R5 | 표를 그린다 | 머리글을 본다 | 머리글은 Offer, Market, Rate, Offered, Taken (in Positions), Not yet taken, Expires, Order Status, (빈 칸) 9칸이다. 8번째 머리글은 본문 A의 "Order Status"다(1단계 화면과 프로토타입의 "Status"가 아님) | [기획] A 열 목록 "Order Status", 1단계 화면 표, 범위 목록 끝 "셋이 서로 다르면 기획서 본문을 우선"; 머리글은 [답변 Q17], 9칸은 [답변 Q7] |
| AC13 | R5 | 오퍼 행 | 셀을 그린다 | Offer = `order.id`, Market = `{market.col} · {market.mat}`(행의 마켓), Offered = `fmt(tot,0)`, Taken (in Positions) = `fmt(fill,0)`, Expires = `order.exp` 그대로다 | [기획] `vLpOffers`, 공통 문서 8장 `mname` |
| AC14 | R6 | 오퍼 행 | Rate 셀을 그린다 | 첫 줄은 `{fmt(rate,2)}%`다. `order.req`가 숫자이면(0 포함) 둘째 줄에 `entered {fmt(req,2)}%`를 보이고, 필드가 없거나 null이면 둘째 줄이 없다 | [기획] `vLpOffers`; null과 0 처리는 [답변 Q11] |
| AC15 | R7 | 오퍼 행 | Order Status 셀을 그린다 | 배지 글자는 `order.st`다. 배지 색조는 Filled면 ok, 열린 오퍼면 info, 그 밖(Cancelled, Expired)은 neu다 | [기획] `vLpOffers` `B(o.st, …)` |
| AC16 | R7 | 오퍼 행(상태와 관계없이 Filled, Cancelled, Expired 포함) | Not yet taken 셀을 그린다 | `fmt(tot − fill, 0)`이다. 열린 오퍼가 아닌 행도 `—`가 아니라 이 값을 보인다 | [기획] A "올린 금액 = 체결된 금액 + 남은 금액", `vLpOffers`; 닫힌 오퍼의 값은 [답변 Q3](본문 우선) |
| AC17 | R8 | 열린 오퍼이고 남은 금액 > `lpBal` | 행을 그린다 | Order Status 셀의 상태 배지 뒤에 "Unfillable" 배지(warn)와 보조 줄 `Wallet {fmt(lpBal,0)} USDC < unfilled {fmt(남은 금액,0)} — takes revert until topped up`이 보이고, 행이 경고 강조로 표시된다. 남은 금액과 `lpBal`의 비교는 4장 머리말대로 최소 단위 정수로 하고, 보조 줄 금액은 표시할 때 한 번만 반올림한다. 보조 줄 금액은 소수 자리를 늘리지 않고 `fmt(값,0)` 그대로 보이며, 반올림한 두 금액이 같아 보여도 그대로 둔다 | [기획] `lpUnfill`, `vLpOffers` `hl-warn`; 정수 비교는 [답변 Q9], 보조 줄 소수 자리는 [답변 Q19] |
| AC18 | R8 | 남은 금액 ≤ `lpBal`이거나 열린 오퍼가 아니다 | 행을 그린다 | Unfillable 배지, 보조 줄, 경고 강조가 없다 | [기획] `lpUnfill` |
| AC19 | R8 | 열린 오퍼가 여러 개다 | 행마다 판정한다 | 각 오퍼의 남은 금액을 `lpBal`과 따로 비교한다. 다른 오퍼의 남은 금액을 더하지 않는다 | [기획] `lpUnfill` |
| AC20 | R9 | 열린 오퍼 행 | 9번째 칸을 그린다 | [Cancel] 버튼이 있다. LP 승인 해제 상태여도 있다 | [기획] `vLpOffers`; 칸 위치는 [답변 Q7] |
| AC21 | R9 | 열린 오퍼가 아닌 행 | 9번째 칸을 그린다 | 비어 있다 | [기획] `vLpOffers`; 칸 위치는 [답변 Q7] |
| AC22 | R5, R9 | 모든 행 | 행을 그린다 | 행의 칸은 9개이고 Change rate 버튼과 그 버튼을 위한 빈 칸이 없다 | [기획] 1단계 화면 표, `class p2`; [답변 Q7] |
| AC23 | R10 | 열린 오퍼의 [Cancel]을 누른다 | 모달을 연다 | 제목 `Cancel offer · {order.id}`, 닫기 버튼(✕), 경고 배너, [Back]과 [Sign and cancel] 버튼이 보인다 | [기획] `cancelOffer` |
| AC24 | R10 | 확인 모달 | 경고 배너를 그린다 | 첫 문장은 `Cancelling cannot be undone. {fmt(남은 금액,0)} USDC not yet taken will no longer be available to borrowers.`이다. `fill > 0`이면 이어서 ` The {fmt(fill,0)} USDC already taken stays in Positions.`를 붙이고, `fill`이 0이면 붙이지 않는다 | [기획] `cancelOffer` |
| AC25 | R10 | 확인 모달 | [Back] 또는 ✕를 누른다 | 모달이 닫히고 오퍼 데이터, 감사 기록, `lpEvents`가 바뀌지 않는다. Esc를 눌러도 같은 결과이고, 모달 바깥을 눌러서는 닫히지 않는다. 모달이 열리면 FND-001 공통 모달 부품 규칙대로 포커스가 모달의 첫 버튼(입력 칸이 없으므로)에 가고 Tab 포커스는 모달 안에서만 돈다. 닫히면 포커스가 모달을 연 [Cancel]로 돌아간다 | [기획] `cancelOffer` `closeM()`; Esc, 바깥 클릭, 포커스는 [답변 Q13] |
| AC26 | R11 | 확인 모달 | [Sign and cancel]을 누른다 | 그 오퍼의 `order.st`가 "Cancelled"가 된다. `order`의 `id`, `rate`, `req`, `fill`, `tot`, `exp`와 같은 행의 `sup`, `recv`, `loss`, `st`는 바뀌지 않는다 | [기획] C "체결분은 Positions에 남음", `doCancel` |
| AC27 | R11 | [Sign and cancel]을 누른다 | 실행한다 | `lpBal`과 다른 오퍼는 바뀌지 않는다 | [기획] `doCancel` |
| AC28 | R11 | [Sign and cancel]을 누른다 | 실행한다 | FND-001의 감사 기록 함수로 action `LP · Offer cancelled`, target `LPA.inv`, reason `{order.id} · {market.col} · {market.mat} · {fmt(남은 금액,0)} USDC not taken · 1 tx`인 기록이 하나 더해진다 | [기획] `doCancel`, `lpEv`, 공통 문서 8장 `audit` |
| AC29 | R11 | [Sign and cancel]을 누른다 | 실행한다 | `lpEvents` 맨 앞에 `[시각, "Offer cancelled", AC28의 reason과 같은 문자열]` 한 건이 더해진다 | [기획] `lpEv` |
| AC30 | R11 | [Sign and cancel]을 누른다 | 실행한다 | 모달이 닫히고 알림 "Offer cancelled"가 보이며, 화면이 현재 보기를 유지한 채 다시 그려진다. Open only 보기에서는 그 행이 사라지고, All 보기에서는 그 행의 Order Status가 Cancelled이고 [Cancel]이 없다. 모달을 연 [Cancel]이 없어졌으므로 포커스는 현재 선택된 보기 버튼([Open only] 또는 [All])으로 간다 | [기획] `doCancel`; 포커스는 [답변 Q13] |
| AC31 | R12 | 표를 그린다 | 카드 아래를 본다 | 안내 문장에 `Status: Open · Partially Filled · Filled · Cancelled · Expired.`와 `Cancel cannot be undone; taken parts stay in Positions.`가 있다. Change rate 문장(`Change rate cancels the offer and re-posts the unfilled amount in one transaction (same expiry).`)은 없다 | [기획] 1단계 화면 안내 문장; Change rate 문장 제외는 [답변 Q7] |
| AC32 | R12 | 현재 보기에 나올 오퍼가 없다 | 표를 그린다 | 제목이 `Your offers · 0`이고 표에 "No offers"가 보인다 | [기획] `vLpOffers` `"No offers"` |
| AC33 | R13 | `markets`를 읽는다 | Post offer 표를 그린다 | 마켓 상태(공통 문서 8장 `mStatus`, 만기 경과 판정만 아래 기준으로 바꿈)가 "Active"이고 `exposed`가 true이며 만기 전(기준 시각 < 만기일 00:00 UTC, 즉 D-day 값 ≥ 1)인 마켓만 `markets` 배열 순서대로 나온다. Unregistered, Pending, Matured(기준 시각 ≥ 만기일 00:00 UTC, 만기일 당일 포함), `exposed` false 마켓은 나오지 않는다. `blocked`가 true인 마켓은 나온다 | [기획] D "만기 전 마켓만", `lpMarkets`; 공통 문서 8장 `mStatus`; 만기 시각은 [답변 Q16], [코드] web/lib/dashboard.ts `mStatus`, `matured` |
| AC34 | R13 | Post offer 카드 | 그린다 | 제목 `Post offer · markets you can lend to · {n}`(n = 표의 행 수), 설명 `Borrowers only take offers; approved LPs and Earn vaults only post them. Your offer fills when a borrower takes it.`, 표 아래 문장 `Only registered, exposed markets before maturity are listed. Other lenders' offers appear only as the reference in Post offer. Borrowers and positions are not shown.`이 보인다. 대상 마켓이 없으면 표에 "No market is open for lending"이 보인다 | [기획] 1단계 화면, `vLpOffers` |
| AC35 | R14 | 마켓 행 | 셀을 그린다 | 머리글은 Market, Collateral, LLTV, Maturity, Oracle, (빈 칸)이다. Market = 첫 줄 `{col} · {mat}`, 둘째 줄 `addr`. Collateral = `{col} · {담보의 type}`, `collat`에 그 담보가 없으면 `{col} · —`. LLTV = `{lltv}%`. Maturity = `{mat} · D-{n}`(n은 4장 머리말의 D-day 값, UTC 날짜 차). 내 오퍼 금액이나 포지션 숫자를 담은 열은 없다 | [기획] D, `vLpOffers`, 공통 문서 8장 `ddl`; D-day 값은 [답변 Q16], [코드] web/lib/dashboard.ts `dday` |
| AC36 | R14 | 마켓 행 | Oracle 셀을 그린다 | 담보의 `oracle` 값(담보가 없으면 `—`)을 보인다. `pausedNow(col)`이면 "Paused" 배지(bad)를, 아니고 `delayCounted(col)`이면 "Delayed" 배지(warn)를 뒤에 붙이고, 둘 다 아니면 배지가 없다 | [기획] `vLpOffers`; 공통 문서 8장 `pausedNow`, `delayCounted` |
| AC37 | R15 | 마켓 행 | 버튼 자리를 그린다 | LP 승인 해제(AC2 조건)면 "LP revoked · new offers off" 배지(neu), 아니고 `blocked`가 true면 "New borrows blocked" 배지(warn), 그 밖에는 [Post offer] 버튼이다. 배지인 행에는 [Post offer] 버튼이 없다. [Post offer]를 누르면 그 마켓을 대상으로 LPC-003의 Post offer 모달(A안, 열린 오퍼 목록을 참고 정보로 보이는 모달)이 열린다. LPC-004의 모달(B안)은 연결하지 않는다. 모달 내용은 LPC-003이 정한다 | [기획] D, `vLpOffers` `postOffer(m.id)`; 공통 문서 3장 스펙 경계; 모달 선택은 [답변 Q2] |
| AC38 | R4, R7, R8, R9 | 오퍼의 `exp`가 기준 시각보다 앞선 날짜로 보이지만 `order.st`는 Open 또는 Partially Filled다 | 화면을 그린다 | Order Status 배지는 저장된 `order.st` 그대로이고 Expired로 바뀌지 않는다. 그 오퍼는 열린 오퍼로 다루어 Open only에 나오고, [Cancel]이 있으며, Unfillable 판정도 AC17, AC18대로 한다. `exp`와 `today`를 비교해 상태를 계산하지 않는다 | [답변 Q4] |
| AC39 | R11 | 확인 모달을 연 뒤 실행 전에 그 오퍼가 열린 오퍼가 아니게 되었거나(Filled, Expired, Cancelled) 그 오퍼가 없어졌다 | [Sign and cancel]을 누른다 | 실행 순간 그 오퍼가 로그인 기관의 열린 오퍼인지 다시 확인한다. 아니면 오퍼 데이터, `lpBal`, 감사 기록, `lpEvents`를 바꾸지 않고 모달을 닫은 뒤 알림 "Changed by another action. Try again."을 보인다. "Offer cancelled" 알림은 보이지 않는다. 이미 Cancelled인 오퍼에 다시 취소가 들어온 경우(중복 요청)도 같다 | [답변 Q12], [답변 Q5] |
| AC40 | R11 | 확인 모달 | [Sign and cancel]을 빠르게 두 번 이상 누른다 | 첫 누름에서 버튼이 비활성이 되고 모달이 닫혀 취소가 한 번만 반영된다. 감사 기록과 `lpEvents`는 각각 한 건만 더해진다 | [답변 Q12] |
| AC41 | R11 | 확인 모달을 연 뒤 실행 전에 그 오퍼의 `fill`이 바뀌었지만 여전히 열린 오퍼다 | [Sign and cancel]을 누른다 | 취소가 실행되고, 감사 기록과 `lpEvents`의 reason에 들어가는 남은 금액은 실행 시점의 `tot − fill`이다(모달을 열 때 배너에 보인 금액이 아님) | [답변 Q12] |
| AC42 | R11 | 취소를 실행했다 | 새로 고침한다 | 취소 결과, 더해진 감사 기록과 `lpEvents`가 남지 않고 예시 데이터 초기값으로 그려진다(메모리에만 보관). 확인 모달이 열린 채로 새로 고침하거나 화면 주소가 바뀌면 모달이 닫히고 데이터는 바뀌지 않는다 | [답변 Q10] |

### 4.1 예시

모든 예시는 `web/data/sample.js`의 `SAMPLE`(기준 시각 2026-11-17 08:00 UTC, `LPA.lp` = "INV-L001 · Institution A")을 바탕으로 하고, 입력 칸에 적은 값만 바꾼다.

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | 초기 데이터, Open only | 제목 `Your offers · 1`. 한 행: ORD-2207, ACRED · 2026-12-09, Rate 첫 줄 9.18% 둘째 줄 entered 9.10%, Offered 500,000, Taken 200,000, Not yet taken 300,000, Expires 11-20, Order Status Partially Filled(info), 9번째 칸 [Cancel](행은 9칸). Unfillable 없음(300,000 ≤ 420,000) | AC8, AC10, AC13, AC14, AC15, AC16, AC18, AC20, AC22 |
| EX2 | 초기 데이터, All | 제목 `Your offers · 4`. 행 순서 ORD-2101, ORD-2207, ORD-2195, ORD-2040. ORD-2101: ACRED · 2026-12-09, 9.00%, 보조 줄 없음, Offered 1,500,000, Taken 1,500,000, Not yet taken 0, 10-05, Filled(ok), [Cancel] 없음. ORD-2195: ACRED · 2026-12-09, 9.50%, Offered 250,000, Taken 0, Not yet taken 250,000, 11-25, Cancelled(neu), [Cancel] 없음. ORD-2040: ACRED · 2026-10-31, 9.80%, Offered 300,000, Taken 300,000, Not yet taken 0, 10-03, Filled(ok), [Cancel] 없음 | AC6, AC9, AC10, AC13, AC14, AC15, AC16, AC21 |
| EX3 | 초기 데이터, Open only와 All | Institution B의 ORD-2210, Institution C의 ORD-2188은 어느 보기에도 없다. Institution A의 `order`가 null인 행은 없으므로 행 수는 EX1, EX2와 같다 | AC4, AC5 |
| EX4 | `lpBal` = 250000, Open only | ORD-2207 행에 Unfillable 배지(warn), 보조 줄 `Wallet 250,000 USDC < unfilled 300,000 — takes revert until topped up`, 행 경고 강조 | AC17 |
| EX5 | `lpBal` = 300000, Open only | ORD-2207 행에 Unfillable 표시 없음(300,000 ≤ 300,000) | AC18 |
| EX6 | 초기 데이터, ORD-2207의 [Cancel] | 모달 제목 `Cancel offer · ORD-2207`. 배너 `Cancelling cannot be undone. 300,000 USDC not yet taken will no longer be available to borrowers. The 200,000 USDC already taken stays in Positions.` | AC23, AC24 |
| EX7 | `lps["MKT-1209"]`에 Institution A 행 `{order: {id: "ORD-2300", rate: 9.2, fill: 0, tot: 250000, exp: "11-28", st: "Open"}, sup: 0, recv: 0, loss: 0, st: null}`을 더하고 ORD-2300의 [Cancel] | 배너 `Cancelling cannot be undone. 250,000 USDC not yet taken will no longer be available to borrowers.` (둘째 문장 없음) | AC24 |
| EX8 | 초기 데이터, Open only, ORD-2207 [Cancel] → [Sign and cancel] | ORD-2207 `st` = Cancelled, `fill` 200000, `tot` 500000 유지. 같은 행 `sup` 200000, `recv` 202100, `st` Active 유지. `lpBal` 420000 유지. 감사 기록 reason `ORD-2207 · ACRED · 2026-12-09 · 300,000 USDC not taken · 1 tx`. 알림 "Offer cancelled". 화면은 `Your offers · 0`과 "No offers". All로 바꾸면 `Your offers · 4`, ORD-2207 Status Cancelled(neu), [Cancel] 없음 | AC26, AC27, AC28, AC29, AC30, AC32 |
| EX9 | 초기 데이터, Post offer 카드 | 제목 `Post offer · markets you can lend to · 5`. 행 순서와 값: (1) tAAPL · 2026-12-31 / 0x6e1f…d2a8, tAAPL · DAP-issued, 55%, 2026-12-31 · D-44, Chainlink Price Feed + Paused(bad), [Post offer] (2) ACRED · 2026-11-20 / 0x3c4d…77e0, ACRED · DAP-issued, 55%, 2026-11-20 · D-3, Chainlink NAV 배지 없음, [Post offer] (3) ACRED · 2026-12-09 / 0x1a2b…9f3c, ACRED · DAP-issued, 55%, 2026-12-09 · D-22, Chainlink NAV, [Post offer] (4) ACRED · 2027-03-09 / 0x5c6d…aa01, ACRED · DAP-issued, 55%, 2027-03-09 · D-112, Chainlink NAV, [Post offer] (5) BUIDL · 2027-03-09 / 0x7e8f…b210, BUIDL · External, 50%, 2027-03-09 · D-112, Chainlink NAV + Delayed(warn), "New borrows blocked"(warn). MKT-1031(만기 경과 Matured), MKT-0909, MKT-0612(Unregistered)는 없다 | AC33, AC34, AC35, AC36, AC37 |
| EX10 | `lpList`의 INV-L001 `st` = "Revoked" | 승인 해제 배너가 보인다. Post offer 5행의 버튼 자리가 모두 "LP revoked · new offers off"(neu)이고 BUIDL 행도 같다. ORD-2207의 [Cancel]은 그대로 있다 | AC2, AC20, AC37 |
| EX11 | MKT-1120의 `mat`을 "2026-11-17"로 바꿈 / 다시 "2026-11-16"으로 바꿈 | 2026-11-17: 기준 시각 2026-11-17 08:00 UTC ≥ 만기일 00:00 UTC라 D-day 값 0, Matured가 되어 목록에서 빠지고 제목 `Post offer · markets you can lend to · 4`. 2026-11-16: D-day 값 −1, Matured로 빠지고 제목 · 4 | AC33, AC34 |
| EX12 | `oraclePaused.tAAPL` = false로 바꾸고 `equityOpen` = false / 다시 `equityOpen` = true | `equityOpen` false: tAAPL 행 Oracle `Chainlink Price Feed`, 배지 없음(24/5 피드는 장외에 지연으로 세지 않음). `equityOpen` true: `Chainlink Price Feed` + Delayed(warn) | AC36 |
| EX13 | `today` = "2026-11-17T13:00:00Z", MKT-1120의 `mat`을 "2026-11-17"로 바꿈 / 다시 "2026-11-18"로 바꿈 | 2026-11-17: D-day 값 0, Matured가 되어 목록에서 빠지고 제목 `Post offer · markets you can lend to · 4`. 2026-11-18: D-day 값 1(UTC 날짜 차), 목록에 남고 제목 · 5, Maturity `2026-11-18 · D-1` | AC33, AC34, AC35 |
| EX14 | Open only. ORD-2207의 `tot` = 1.1, `fill` = 0.2, `lpBal` = 0.9 / 다시 `lpBal` = 0.899999 | `lpBal` 0.9: 남은 금액 900000 최소 단위 = `lpBal` 900000 최소 단위라 Unfillable 표시 없음. Not yet taken `1`, Offered `1`, Taken `0`. `lpBal` 0.899999: 900000 > 899999라 Unfillable 배지와 경고 강조가 있고, 보조 줄은 `Wallet 1 USDC < unfilled 1 — takes revert until topped up`이다(두 금액 모두 `fmt(값,0)`으로 1) | AC16, AC17, AC18 |
| EX15 | Open only. ORD-2207의 `exp`를 "11-10"으로 바꿈(기준 시각 2026-11-17보다 앞선 날짜) | ORD-2207이 그대로 나오고 Order Status Partially Filled(info), [Cancel] 있음, 제목 `Your offers · 1` | AC38 |
| EX16 | ORD-2207의 `req`를 null로 바꿈 / 0으로 바꿈 / 필드를 지움 | null: Rate `9.18%` 한 줄. 0: 첫 줄 `9.18%`, 둘째 줄 `entered 0.00%`. 필드 없음: `9.18%` 한 줄 | AC14 |
| EX17 | ORD-2207의 [Cancel]로 모달을 연 뒤 `st` = "Filled", `fill` = 500000으로 바꾸고 [Sign and cancel] / 모달을 연 뒤 `st` = "Cancelled"로 바꾸고 [Sign and cancel] | 두 경우 모두 `st`가 바꾼 값(Filled 또는 Cancelled) 그대로이고 감사 기록과 `lpEvents`가 더해지지 않는다. 모달이 닫히고 알림 "Changed by another action. Try again."이 보인다 | AC39 |
| EX18 | ORD-2207의 [Cancel]로 모달을 연 뒤 `fill` = 250000으로 바꾸고(`st` Partially Filled 유지) [Sign and cancel] | ORD-2207 `st` = Cancelled. 감사 기록 reason `ORD-2207 · ACRED · 2026-12-09 · 250,000 USDC not taken · 1 tx`, `lpEvents` 맨 앞 상세도 같은 문자열 | AC41 |

## 5. 인터페이스·데이터 변경

- API, DB 스키마, 이벤트: 없음. 백엔드 연동은 이번 범위 밖이다(공통 문서 7장).
- 화면: route `lp_offers`(공통 문서 3장)에 이 스펙의 화면 함수를 연결한다. 메뉴와 route 연결은 FND-001이 제공한다.
- 읽는 데이터(`web/data/sample.js`, 이름 그대로): `SAMPLE.lps`, `SAMPLE.markets`, `SAMPLE.collat`, `SAMPLE.lpList`, `SAMPLE.lpBal`, `SAMPLE.oraclePaused`, `SAMPLE.oracleDelay`, `SAMPLE.equityOpen`, `SAMPLE.today`, `SAMPLE.requests`(`mStatus`의 Pending 판정), 상수 `LPA`.
- 바꾸는 데이터
  - `lps[마켓 ID][i].order.st`: 취소 시 "Cancelled". 새 필드와 새 상태 값(취소 중, 계산한 만료)은 없다([답변 Q4], [답변 Q5]).
  - 보관: 바뀐 데이터는 메모리에만 두고, 새로 고침하면 예시 데이터 초기값으로 돌아간다([답변 Q10]).
  - `audit`: FND-001의 감사 기록 함수로 한 건 추가(AC28).
  - `lpEvents`: 맨 앞에 `[시각, 사건, 상세]` 한 건 추가(AC29). 시각 형식은 공통 문서 8장 `now()`를 따른다.
- 컨트랙트 함수: 기획서는 취소를 setConsumed Tx(BitGo 서명)로 정한다. 이 레포에서는 [Sign and cancel]이 위 데이터 변경으로 대신하며, 누르면 즉시 성공으로 반영한다. 서명 거절과 Tx 실패의 모의는 1단계 범위 밖이다([답변 Q5]). 실제 Tx 연동은 범위 밖이다.
- 연결 모달: [Post offer]는 LPC-003의 Post offer 모달(A안)을 그 마켓 ID로 연다([답변 Q2]).
- 컨트롤 id: [Open only], [All], 행별 [Cancel], 마켓별 [Post offer], 모달의 [Back], ✕, [Sign and cancel]의 고정 id는 이 스펙이 정하지 않는다. 구현자가 정해 dev-notes에 적고, 검증은 구현에 맞춘다([답변 Q14]).

### 5.1 입력 계약

- 보장하는 곳: 앞단이 보장한다. 형식 검증은 `web/data/` 모듈 경계(나중에 백엔드 응답 스키마 검증)에서 하고, 이 화면은 형식이 맞는 입력만 받는다. 형식 이탈 입력의 처리는 이 스펙의 범위 밖이다([답변 Q1]).
- 계약 밖(앞단이 막으므로 이 화면에서 처리하지 않는다, [답변 Q1]): `fill > tot`(남은 금액 음수), `order.st`가 5종 밖의 값, `lps`의 마켓 키가 `markets`에 없음, 같은 `order.id`가 두 행에 있음, `lpBal`이 없거나 숫자가 아님, `mat`이나 `today`를 날짜로 읽을 수 없음, `lpList`에 같은 기관 항목이 둘이고 `st`가 다름.
- 금액(`tot`, `fill`, `lpBal`)은 소수가 있을 수 있고 USDC 최소 단위(소수 6자리) 정수로 계산한다([답변 Q9]). 소수 6자리를 넘는 금액(예: 0.1234567)은 계약 밖이다(앞단이 막으므로 이 화면에서 처리하지 않는다, [답변 Q19]).
- 계약 안에서 들어올 수 있는 값 (프로토타입이 처리 규칙을 정해 둔 것이라 AC와 6장에 넣었다)
  - 로그인 기관의 오퍼가 하나도 없거나 현재 보기에 해당하는 오퍼가 없음 → "No offers"(AC32)
  - `lps` 행의 `order`가 null → 목록에서 제외(AC5)
  - `order.req` 없음 또는 null → Rate 보조 줄 없음, 0 → `entered 0.00%`(AC14)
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
| E7 | 다른 기관의 오퍼 ID로 취소를 실행(없는 ID는 E13) | 아무 데이터도 바꾸지 않고 감사 기록, `lpEvents`도 더하지 않는다 | [추정] |
| E8 | 취소 확인 모달을 연 뒤 [Back], ✕ 또는 Esc | 모달만 닫히고 아무것도 바뀌지 않는다. 포커스는 연 [Cancel]로 돌아간다. 모달 바깥을 눌러서는 닫히지 않는다 | [기획] `cancelOffer`; Esc, 바깥 클릭, 포커스는 [답변 Q13] |
| E9 | 이미 Cancelled인 오퍼에 다시 취소를 실행(중복 요청), 서명 거절이나 Tx 실패, 확정 전 취소 중 상태 | 취소 중 상태와 같은 마켓 재게시 차단은 두지 않고 [Sign and cancel]이 즉시 Cancelled로 바꾼다. 서명 거절과 Tx 실패는 모의하지 않는다(1단계 범위 밖). 이미 Cancelled인 오퍼는 바꾸지 않고 모달을 닫은 뒤 알림 "Changed by another action. Try again."을 보인다(AC39) | [기획] C "확정 전 '취소 중' — 같은 마켓 재게시 차단"; [답변 Q5] |
| E13 | 확인 모달을 연 뒤 실행 전에 그 오퍼가 열린 오퍼가 아니게 됨(Filled, Expired, Cancelled)이나 그 오퍼가 없어짐, [Sign and cancel] 연타 | 실행 순간 다시 확인해 어긋나면 아무것도 바꾸지 않고 모달을 닫은 뒤 알림 "Changed by another action. Try again."(AC39). 연타는 첫 누름에 버튼을 비활성으로 두어 한 번만 반영한다(AC40). 기록하는 금액은 실행 시점 값이다(AC41) | [기획] `doCancel`(상태를 다시 확인하지 않음); [답변 Q12] |
| E14 | All 보기의 행이 매우 많음 | 상한이나 페이지 없이 모두 한 표에 그리고, 제목 건수는 현재 보기에 나온 행 수다(AC10) | [기획] `vLpOffers`(전부 그림); [답변 Q15] |
| E15 | 확인 모달이 열린 채 새로 고침하거나 화면 주소가 바뀜 | 모달이 닫히고 데이터는 바뀌지 않는다. 새로 고침하면 예시 데이터 초기값과 Open only 보기로 그린다(AC7, AC42) | [답변 Q10] || E10 | 남은 금액과 `lpBal`이 같음 | Unfillable이 아니다(초과일 때만) | [기획] `lpUnfill` `rem>S.lpBal` |
| E11 | 만기일 무렵의 마켓 | D-day 값은 만기일(UTC 날짜)에서 기준 시각의 UTC 날짜를 뺀 일수다. 기준 시각이 만기일 00:00 UTC 이상이면(만기일 당일 포함, D-day 값 0 이하) Matured로 목록에서 빠진다. 만기 전날에는 시각과 관계없이 D-1로 목록에 남는다 | [기획] D "만기 전 마켓만"; 공통 문서 8장 `mStatus`, `ddl`; [답변 Q16], [코드] web/lib/dashboard.ts `dday`, `matured` |
| E12 | 만료일(`exp`)이 지났는데 `st`가 Open 또는 Partially Filled인 오퍼 | 만료를 계산하지 않고 저장된 `order.st`를 그대로 보이며 열린 오퍼로 다룬다(Open only 포함, [Cancel] 있음, AC38) | [기획] 정책 "만료는 이벤트 없이 유효기간으로 계산한다"; [답변 Q4] |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 입력 계약: 이 화면이 받는 데이터(`lps`, `markets`, `collat`, `lpList`, `lpBal` 등)의 형식을 누가 보장하는가? (가) 앞단(데이터 공급 모듈이나 이후 백엔드 API 경계)에서 검증하고 이 화면은 형식이 맞는 데이터만 받는다 — 이 경우 검증하는 곳을 지정해 달라, (나) 이 화면이 처리한다 — 이 경우 규칙 한 문장(예: 읽을 수 없는 금액은 `—`로 표시하고 Unfillable 판정과 취소를 하지 않는다)을 정해 달라. 5.1에 적은 형식 이탈은 어느 쪽이든 그대로 둔다. (나)라면 다음 경우마다 규칙이 필요하다: `fill > tot`(남은 금액 음수), `order.st`가 5종 밖의 값, `lps`의 마켓 키가 `markets`에 없음(프로토타입은 `mname(undefined)`에서 멈춤), 같은 `order.id`가 두 행에 있음(어느 행을 취소하는지), `lpBal`이 없거나 숫자가 아님, `mat`이나 `today`를 날짜로 읽을 수 없음(프로토타입은 `D-NaN`이고 목록에 남음), `lpList`에 같은 기관 항목이 둘이고 `st`가 다름. — D2에서 정한 부분((가)면 전체): (가) 앞단이 보장한다. 형식 검증 위치는 web/data/ 모듈 경계(나중에 백엔드 응답 스키마 검증)로 하고, 화면은 형식이 맞는 입력만 받는다. 화면 스펙에서 형식 이탈 처리는 범위 밖이다. | D2로 모두 정해졌다: 앞단(web/data/ 모듈 경계)이 형식을 보장하고 이 화면은 나열된 형식 이탈을 처리하지 않는다. (테스트 판단: Claude) (반영: 5.1) |
| Q2 | [Post offer]를 누르면 어느 모달을 여는가? 공통 문서 9장에서 Post offer 참고 정보 A안(LPC-003, 열린 오퍼 목록)과 B안(LPC-004, 참고 금리 1개)이 결정 대기이고 라이선스 확인이 걸려 있다. A안, B안 중 하나, 또는 결정 전까지 둘 중 무엇을 임시로 연결할지 정해 달라. Post offer 카드의 문장 "Other lenders' offers appear only as the reference in Post offer."를 결정과 관계없이 그대로 둘지도 함께 정해 달라. | A안(LPC-003)을 개발해 [Post offer]에 연결한다. B안(LPC-004)은 이번에 개발하지 않는다. (공통 결정 D45, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R15, AC37, 5장 연결 모달. 카드 문장은 답이 따로 정하지 않아 AC34 그대로) |
| Q3 | 열린 오퍼가 아닌 행(Filled, Cancelled, Expired)의 Not yet taken 칸에 무엇을 보이는가? 본문 A는 "올린 금액 = 체결된 금액 + 남은 금액"이라 Cancelled ORD-2195라면 250,000이 되고, 프로토타입은 `—`를 보인다. | 범위(그 요소가 1단계에 있는지)는 공통 문서 2장(1단계 화면에 없는 요소는 2단계)을 따른다. 1단계에 있는 요소의 동작·값이 본문과 프로토타입에서 다르면 본문을 따른다. (공통 결정 D1, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R7, AC16, EX2) |
| Q4 | 만료 판정: 정책 "만료는 이벤트 없이 유효기간으로 계산한다"에 따라 화면이 `exp`와 기준 시각(`today`)을 비교해 Expired를 계산하는가, 아니면 프로토타입처럼 저장된 `order.st`를 그대로 보이는가? 계산한다면 (1) 예시 데이터의 `exp`는 "11-20"처럼 연도와 시각이 없는데 연도와 만료 시각(그날 00:00 UTC인지 끝인지)을 어떻게 정하는가 (2) 만료된 오퍼는 Open only에서 빠지고 [Cancel]과 Unfillable 표시도 없어지는가? | 저장된 order.st를 그대로 쓴다(프로토타입). (공통 결정 D49, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R7, AC38, EX15, E12, 5장 바꾸는 데이터) |
| Q5 | 취소 진행 중 상태: 본문 C는 "확정 전 '취소 중' — 같은 마켓 재게시 차단"인데 프로토타입은 [Sign and cancel] 즉시 Cancelled로 바꾼다. 1단계에서 (1) 취소 중 상태를 두는가, 둔다면 표시 글자, Open only 포함 여부, [Cancel] 노출 여부 (2) 취소 중인 오퍼가 있는 마켓의 Post offer 버튼 자리에 무엇을 보이는가 (3) 서명 거절이나 Tx 실패 때 오퍼 상태와 표시 (4) 이미 Cancelled인 오퍼에 다시 취소가 들어오면(중복 요청) 무엇을 하는가를 정해 달라. 실제 Tx 연동이 범위 밖이라 이 레포에서 취소 중과 실패를 어떻게 흉내 낼지도 함께 정해 달라. — D26에서 정한 부분((3)과 흉내 방법): 누르면 즉시 성공(Confirmed, Sent)으로 반영한다(프로토타입). 실패 모의는 1단계 범위 밖이다. — D50에서 정한 부분((1)(2)(4)): 두지 않는다(프로토타입, 즉시 Cancelled). | 남은 부분 없음: 취소 중 상태와 재게시 차단 없이 [Sign and cancel]이 즉시 Cancelled로 바꾸고 실패 모의는 없다. 이미 Cancelled인 오퍼는 D12대로 바꾸지 않고 "Changed by another action. Try again."을 보인다. (테스트 판단: Claude) (반영: R11, AC39, EX17, E9, 5장 바꾸는 데이터·컨트랙트 함수) |
| Q6 | Unfillable 사유: 본문 A는 "지갑 잔액 부족 · Enter Gate 밖" 두 가지인데 범위 목록과 1단계 프로토타입은 지갑 잔액 부족만 다룬다. Enter Gate 밖 사유를 이 스펙에서 표시하는가? 표시한다면 판정에 쓸 데이터(예시 데이터의 `order.unfill` 필드인지, `enter` 명단인지)와 보조 줄 문구를 정해 달라. | 지갑 잔액 부족만 사유로 본다(프로토타입 lpUnfill). (공통 결정 D46, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R8, 0. 검토 요약 범위에서 뺀 것) |
| Q7 | Change rate 흔적: 1단계 화면에 Change rate 버튼이 들어갈 9번째 열이 빈 채로 있고, 안내 문장에 "Change rate cancels the offer and re-posts the unfilled amount in one transaction (same expiry)."가 남아 있다. Change rate는 2단계로 제외인데, 1단계에서 (1) 빈 9번째 열을 두는가 (2) 이 문장을 보이는가? (1)이 "두지 않는다"면 표가 9열이 되어 R5, AC12, AC20, AC21도 함께 바뀐다. | (1) 빈 9번째 열을 두지 않아 표는 9열이다. (2) Change rate 문장도 보이지 않는다(Change rate는 2단계). (테스트 판단: Claude) (반영: 2장 포함, R5, R9, AC12, AC20, AC21, AC22, AC31, EX1) |
| Q8 | 공통 문서 9장 결정 대기 "LP 기관 내부 이중 승인"이 오퍼 취소에도 적용되는가? 적용되면 1단계에서 [Sign and cancel] 한 번으로 취소가 끝나지 않으므로 흐름을 정해 달라. 1단계에서 적용하지 않는다면 그렇게 답해 달라. — D3에서 정한 부분(LP 기관 내부 이중 승인): (가) 결정 전까지 현재 예시 데이터·프로토타입 값과 문구로 1단계를 개발한다. | 1단계에서는 적용하지 않는다. [Sign and cancel] 한 번으로 취소가 끝난다. (테스트 판단: Claude) (반영: R11) |
| Q9 | 금액 정밀도: `tot`, `fill`, `lpBal`이 소수(USDC 소수 6자리)일 수 있는가? 지금 규칙은 원래 값으로 빼고 비교한 뒤 표시만 `fmt(값,0)`으로 반올림해서, `tot` 1.1, `fill` 0.2, `lpBal` 0.9이면 부동소수 오차로 0.9000000000000001 > 0.9가 되어 Unfillable이 되고 보조 줄이 `Wallet 1 USDC < unfilled 1`이 된다. `lpBal` 300000.6, 남은 금액 300000.9도 `Wallet 300,001 USDC < unfilled 300,001`이 된다. (가) 금액은 정수 USDC만 온다(Q1 입력 계약에 넣음) (나) 최소 단위 정수나 고정 소수로 계산·비교하고 표시만 반올림 — 문구 모순은 남음 (다) (나)에 더해 Unfillable 보조 줄은 소수 자리를 늘려 보임 — AC17 기대 문자열이 바뀜. 공통 기준 B22("금액과 수량은 부동소수로 계산하지 않는다")는 `specs/_baseline.md`의 "API가 있는 변경" 절에 있는데, API가 없는 이 화면에도 적용되는지 함께 정해 달라. | B22를 API가 없는 화면 계산에도 적용한다. (다) 금액은 USDC 최소 단위(소수 6자리) 정수로 계산하고, 비율 경계는 곱셈으로 바꿔 정수끼리 비교한다(예: debt×100 ≥ value×LLTV). 반올림은 표시할 때 한 번만 한다. (공통 결정 D4, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: 4장 머리말, AC17, EX14, 5.1. 비율 경계 문장은 이 화면에 비율 비교가 없어 반영할 곳 없음. 보조 줄 소수 자리와 6자리 초과 금액은 Q19) |
| Q10 | 상태 유지: (1) Open only/All 선택은 다른 메뉴에 갔다 돌아올 때 남는가(프로토타입 `UI.f.lpo`는 전역이라 남는다), 아니면 Offers에 들어올 때마다 Open only인가? 새로 고침 뒤에는? (2) 취소 결과(Cancelled, 감사 기록, `lpEvents`)는 새로 고침 뒤에도 남는가? FND-001이 데이터 보관 방식을 정한다면 그쪽을 따른다고 답해도 된다. 답에 따라 AC7의 "처음 들어온다"를 고친다. — D7에서 정한 부분((2)): (가) 메모리에만 둔다(새로 고침하면 예시 데이터 초기값). 열린 모달은 새로 고침·화면 주소 변경 때 닫는다. — D15에서 정한 부분((1)): (나) 메뉴를 누르면 필터·선택을 초기화하고, 주소에 담긴 탭만 복원한다. | 남은 부분 없음: 메뉴로 Offers에 들어오거나 새로 고침하면 항상 Open only이고, 취소 결과는 메모리에만 남아 새로 고침하면 예시 데이터 초기값이다. (테스트 판단: Claude) (반영: AC7, AC42, E15, 5장 보관) |
| Q11 | `order.req`가 null이거나 0이면 Rate 보조 줄 `entered …%`를 보이는가? 프로토타입 조건(`req!==undefined`)대로면 null은 `entered 0.00%`로 보인다. (가) 필드가 없을 때만 보조 줄 없음 (나) null도 없음으로 봄(백엔드가 JSON null을 쓰면 이쪽). 0을 `entered 0.00%`로 보일지도 정해 달라. | (나) `req`가 없거나 null이면 보조 줄을 보이지 않는다. 0은 값으로 보고 `entered 0.00%`를 보인다. (테스트 판단: Claude) (반영: AC14, EX16, 5.1) |
| Q12 | [Sign and cancel] 실행 시점 처리: (1) 모달을 연 뒤 실행 전에 그 오퍼가 Filled, Expired, Cancelled로 바뀌었으면 (가) 실행 때 열린 오퍼인지 다시 확인하고 아니면 바꾸지 않고 알림 (나) 프로토타입대로 무조건 Cancelled로 덮어씀(Filled가 Cancelled가 되고 감사 기록에 "0 USDC not taken"이 남음) 중 무엇인가? (2) 버튼을 빠르게 두 번 누를 때 감사 기록과 `lpEvents`가 두 건 쌓이지 않게 처음 누른 뒤 버튼을 비활성으로 두는가? (3) 모달 배너 금액(연 시점)과 감사 기록 금액(실행 시점)이 다를 수 있는데 어느 시점 값을 쓰는가? Q5(4)는 이미 Cancelled인 오퍼에 다시 취소가 들어오는 경우만 다룬다. — D12에서 정한 부분((1)(3)): (a) 실행 순간 상태·잠금·대상 존재를 다시 확인하고 어긋나면 바꾸지 않고 모달을 닫은 뒤 토스트 "Changed by another action. Try again."을 보인다. 기록하는 값은 실행 시점 값이다. 테스트는 데이터를 직접 바꿔 재현한다. — D13에서 정한 부분((2)): (a)+(b) 첫 누름에서 버튼을 비활성으로 두고 모달을 닫아 한 번만 반영한다. 요청은 한 건, seq.req는 1만 증가한다. | 남은 부분 없음: 실행 순간 열린 오퍼인지 다시 확인해 아니면 바꾸지 않고 토스트를 보이며, 첫 누름에 버튼을 비활성으로 두어 한 번만 반영하고, 기록 금액은 실행 시점 값이다. (테스트 판단: Claude) (반영: R11, AC39, AC40, AC41, EX17, EX18, E7, E13. D13의 `seq.req`는 이 화면에 요청 번호가 없어 반영할 곳 없음) |
| Q13 | 키보드 포커스: (1) 취소 확인 모달이 열릴 때 포커스는 어디인가([Back], [Sign and cancel], 제목) (2) Esc로 모달이 닫히는가 (3) [Back]/✕로 닫은 뒤 포커스는 누른 [Cancel]로 돌아가는가 (4) 취소 뒤 Open only 보기에서 행이 사라지면 포커스는 어디로 가는가(다음 행의 [Cancel], 표 제목이나 [Open only], 페이지 맨 앞)? FND-001 모달 부품이 정한다면 그쪽을 따른다고 답해도 된다. — D5에서 정한 부분((1)~(3)): FND-001 공통 모달 부품을 따른다. Esc로 닫고(Cancel과 같은 결과) 바깥 클릭으로는 닫지 않는다. 열 때 첫 입력 칸(없으면 첫 버튼)에 포커스, Tab 포커스는 모달 안에 가두고, 닫으면 연 버튼으로 포커스를 돌린다. 입력 칸 Enter는 아무 동작 없음, IME 조합 중 Enter는 무시한다. | (4) 연 [Cancel]이 없어지면 포커스를 현재 선택된 보기 버튼([Open only] 또는 [All])으로 옮긴다. (테스트 판단: Claude) (반영: AC25, AC30, E8. 입력 칸 Enter와 IME 규칙은 이 모달에 입력 칸이 없어 반영할 곳 없음) |
| Q14 | 컨트롤 고정 id(CLAUDE.md "모든 입력 컨트롤에 고정 id"): [Open only], [All], 행별 [Cancel], 마켓별 [Post offer], 모달의 [Back], ✕, [Sign and cancel]의 id를 스펙이 정하는가(예: `lpo-view-open`, `lpo-cancel-{order.id}`, `lpo-post-{market.id}`), 구현자가 정하는가? E2E 테스트가 이 id를 쓴다. | 스펙에 [추정]으로 적힌 id는 그대로 확정한다. 스펙에 없는 id는 구현자가 정하고 dev-notes에 적으며 검증은 구현에 맞춘다. (공통 결정 D32, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: 5장 컨트롤 id. 스펙에 [추정] id가 없어 모두 구현자가 정한다) |
| Q15 | All 보기의 행이 매우 많을 때(누적된 Filled, Cancelled, Expired) 전부 그리는가(프로토타입 동작), 상한이나 페이지를 두는가? 상한을 둔다면 제목 `Your offers · {n}`의 n이 전체 수인지 보이는 수인지도 정해 달라. | 모두 한 표에 그린다(1단계). 제목 건수는 필터 뒤 보이는 건수다. (공통 결정 D19, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC10, E14) |
| Q16 | 만기일 당일 마켓: 본문 D와 1단계 화면 문장은 "만기 전 마켓만"인데, 공통 `mStatus`는 `dday`(Math.round) 때문에 기준 시각이 만기일 00:00 UTC 이상 12:00 UTC 이하이면 Active(D-0)로 둔다. 이 구간의 마켓을 Post offer 목록에 넣는가(`mStatus` 그대로), 빼는가(만기 시각을 만기일 00:00 UTC로 봄)? 만기 시각이 다른 시각이면 알려 달라. 같은 질문이 다른 스펙에도 올라가 있다. EX11의 기대값이 이 답에 따라 정해진다. | (나) 기준 시각이 만기일 00:00 UTC 이상이면 만기 경과로 본다. 만기일 당일 D-day 표시는 D-0이다. 기준 시간대는 UTC다. (공통 결정 D30, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R13, 4장 머리말, AC33, AC35, EX11, EX13, E11) |
| Q17 | Your offers 8번째 열 머리글: 본문 A는 "Order Status", 1단계 화면과 프로토타입은 "Status"다. 기획 문서의 우선 규칙(본문 우선)에 따라 AC12를 "Order Status"로 적었다. 이대로 확정하는가? | 범위(그 요소가 1단계에 있는지)는 공통 문서 2장(1단계 화면에 없는 요소는 2단계)을 따른다. 1단계에 있는 요소의 동작·값이 본문과 프로토타입에서 다르면 본문을 따른다. (공통 결정 D1, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC12, R7, AC15, AC17) |
| Q18 | AC7의 보기 선택 상태를 색 외에 어떤 방법으로 구분하는가(예: `aria-pressed`, 굵기, 표시 기호)? 프로토타입은 class `on`만 붙이고, CLAUDE.md는 "글자나 배지를 함께 쓴다"고만 한다. 테스트로 판정할 기준이 필요하다. | (가)+(나) 토글은 role="switch"와 aria-checked에 보이는 글자 On/Off를 더한다. 보기 선택 버튼·칩은 aria-pressed를 쓴다. 선택된 칩을 다시 눌러도 선택을 유지한다. (공통 결정 D18, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC7, AC9. 토글 규칙은 이 화면에 토글이 없어 반영할 곳 없음) |
| Q19 | Q9 답(공통 결정 D4)으로 금액을 최소 단위 정수로 비교하지만 표시는 `fmt(값,0)`이라, `lpBal` 300000.6, 남은 금액 300000.9이면 Unfillable 보조 줄이 `Wallet 300,001 USDC < unfilled 300,001`처럼 같은 숫자로 보인다. Q9 질문의 (다)는 "보조 줄은 소수 자리를 늘려 보임"이었는데, 답은 D4 문장("반올림은 표시할 때 한 번만")만 있어 보조 줄 자릿수가 정해지지 않았다. (1) 보조 줄 금액을 `fmt(값,0)` 그대로 두는가, 소수 자리를 늘리는가(늘린다면 몇 자리이고, 항상인지 반올림한 두 값이 같을 때만인지)? (2) 소수 6자리를 넘는 금액(예: 0.1234567)은 입력 계약 밖(앞단이 막음)으로 보는가, 이 화면이 처리하는가(처리한다면 버림·반올림 중 무엇인가)? | (1) 보조 줄 금액은 `fmt(값,0)` 그대로 둔다(소수 자리를 늘리지 않는다). (2) 소수 6자리를 넘는 금액은 입력 계약 밖으로 본다(앞단이 막음, LPC-001과 같은 처리). (테스트 판단: Claude) (반영: AC17, EX14, 5.1, 0. 검토 요약) |
