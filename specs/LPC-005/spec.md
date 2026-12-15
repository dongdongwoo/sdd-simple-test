# LPC-005: LP Console › Positions · Claim

- 상태: 초안
- 기획 문서: docs/planning/lpc-positions-claim.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 10개, AC 35개, 예시 12행, 미결 질문 8개
- 추정 항목: AC27, AC28, AC32
- 기획 문서 안에서 서로 다른 곳
  - 화면 설명 A는 Claimable에 "마켓별 행 · 합계"를 두는데, 1단계 화면과 프로토타입에는 합계 행이 없고 합계는 [Claim all] 버튼 글자에만 나온다(2개 마켓 이상일 때). 프로토타입대로 쓰고 Q2에 올렸다.
  - 프로토타입에서 Claim 모달의 "Transactions" 값은 마켓 수(2개 이상이면 multicall)로, 기록 문구의 " · multicall"은 공급 행 수(2개 이상이면 multicall)로 정한다. 한 마켓에 공급 행이 둘 이상이면 두 곳이 다르게 나온다. 모달 쪽 규칙만 AC로 쓰고 기록 쪽은 Q3에 올렸다.
- 범위에서 뺀 것
  - 요약 4칸: LPC-001이 정한다(기획 문서 "이번 범위에서 빼는 것").
  - 차입자 · 담보 등급 · 포지션 단위 표시: 마켓 단위 풀이라 보이지 않는다(기획 문서 "이번 범위에서 빼는 것").
  - 수령 가능 금액이 남은 LP에게 주 1회 리마인드 이메일: 화면 요소가 아니고 발송은 백엔드 범위다(공통 문서 7장 "백엔드 연동은 이번 범위 밖"). 담당 확인은 Q7.
  - 실제 Tx 제출과 BitGo 서명: 체인 연동은 이번 범위 밖이다(공통 문서 7장). 이 레포에서의 모의 방식은 Q4.
  - LP Console Activity 화면: 2단계(공통 문서 2장). 이 스펙은 Activity가 읽을 기록(`lpEvents`)을 남기는 것까지만 한다.

## 1. 목적

승인 LP 기관 사용자가 자기 기관의 대여를 마켓 단위로 수령 가능, 진행 중, 종료로 나눠 보고, 만기가 지난 마켓의 상환금을 직접 지갑으로 수령(Claim)하게 한다.

## 2. 범위

### 포함

- LP Console Positions 화면(화면 키 LP-03, route `lp_lending`)의 본문: 페이지 머리, Claimable 표, Active 표, Closed 표와 각 표 아래 안내 문구
- [Claim](마켓 1개)과 [Claim all](여러 마켓 한 번에)
- Claim 확인 모달
- Claim 실행 결과: 공급 행 상태 변경, 지갑 잔액 반영, LP 활동 기록, 토스트

### 제외

- 요약 4칸(LPC-001이 제공한다. 이 화면은 그 부품을 페이지 머리 아래에 둔다)
- LP Console 화면 틀, 메뉴와 Positions 메뉴의 수령 가능 마켓 수 표시, 페이지 머리 · 표 · 모달 · 토스트 공통 부품(FND-001이 제공한다)
- 차입자 · 담보 등급 · 포지션 단위 표시
- 리마인드 이메일, 실제 Tx 제출과 서명, Activity 화면(0장 참고)

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | Positions 화면은 위에서부터 페이지 머리(제목 "Positions", 부제 "<로그인 기관 이름> · taken offers, by market"), LPC-001의 요약 4칸, Claimable 카드, Active 카드, Closed 카드 순서로 그린다 | [기획] 1단계 화면 LP-03, 프로토타입 `vLpLending` |
| R2 | 세 표는 로그인 기관(`LPA.lp`)의 공급 행만 쓴다. 공급 상태(`st`)가 Matured인 행은 Claimable, Active인 행은 Active, Repaid인 행은 Closed에 넣고, 표마다 마켓 단위로 묶어 `sup`, `recv`, `loss`를 더한다. 행은 마켓 만기(`mat`) 오름차순이다 | [기획] 프로토타입 `lpGroups`, 공통 문서 8장 `myLp`, 9장 P0 LP Console 역할 분리 |
| R3 | Claimable 표는 마켓별 1행으로 Market, Matured, Lent, Claimable, Loss와 [Claim] 버튼을 보이고, 카드 제목에 마켓 수를, 표 아래에 자동 지급이 아니라는 안내 문구를 둔다 | [기획] 화면 설명 A, 1단계 화면, 프로토타입 `vLpLending` |
| R4 | Claimable 마켓이 2개 이상이면 Claimable 카드 머리에 [Claim all · <수령 합계> USDC] 버튼을 둔다 | [기획] 이번 범위 "[Claim all]", 프로토타입 `cl.length>1` |
| R5 | Active 표는 마켓별 1행으로 Market, Maturity, Lent, Receive at maturity, Early exit("Not available")를 보이고, 카드 제목에 마켓 수를, 표 아래에 마켓 풀 단위 안내 문구를 둔다 | [기획] 화면 설명 B, 1단계 화면, 프로토타입 `vLpLending` |
| R6 | Closed 표는 마켓별 1행으로 Market, Matured, Lent, Claimed, Loss를 보이고, 카드 제목에 마켓 수를 둔다 | [기획] 화면 설명 C, 1단계 화면, 프로토타입 `vLpLending` |
| R7 | [Claim] 또는 [Claim all]을 누르면 Claim 확인 모달을 연다. 모달은 대상 마켓별 수령액, 받을 지갑, 합계, Tx 수를 보이고 [Cancel]과 [Sign and claim]을 둔다 | [기획] 이번 범위 "Claim 확인 모달", 프로토타입 `claim` |
| R8 | [Sign and claim]을 누르면 대상 마켓의 로그인 기관 Matured 공급 행을 모두 Repaid로 바꾸고, 수령 합계를 지갑 잔액(`lpBal`)에 더하고, LP 활동 기록(`lpEvents`)에 1건을 남기고, 모달을 닫고 토스트를 띄운다. 대상 전부가 함께 바뀐다(일부만 바뀌지 않는다) | [기획] 이번 범위 "지갑 잔액 반영, 기록", 화면 설명 A "전부 성공 또는 전부 취소", 프로토타입 `doClaim` |
| R9 | 화면과 모달 어디에도 차입자, 담보 등급, 포지션 ID, 다른 LP 기관의 정보를 보이지 않는다 | [기획] 정책 · 확인 필요 "차입자 · 담보 등급 · 포지션은 보이지 않는다", 공통 문서 9장 P0 LP Console 역할 분리 |
| R10 | 로그인 기관의 LP 승인이 해제(Revoked)되어도 Positions 화면과 Claim은 그대로 쓸 수 있다 | [기획] docs/planning/lps-lp-list.md "the LP can still see its lending and claim", docs/planning/lpc-home.md 해제 배너 "see your positions and claim repayment" |

## 4. 수용 기준 (AC)

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | 역할 `lp` | Positions 메뉴를 연다 | h1이 "Positions"이고, 부제가 `LPA.name` 뒤에 " · taken offers, by market"를 붙인 글자다 | [기획] 프로토타입 `ph("Positions",…)` |
| AC2 | R1 | 역할 `lp` | Positions 화면을 연다 | 페이지 머리 바로 아래에 LPC-001의 요약 4칸이 있고, 그 아래 카드가 Claimable, Active, Closed 순서다 | [기획] 1단계 화면 LP-03, lpc-home.md "이 4칸은 … Positions 화면에서도 같은 내용으로 쓴다" |
| AC3 | R2 | `lps`에 다른 기관(`lp`가 `LPA.lp`와 다른) 행이 있다 | 화면을 그린다 | 그 행은 어느 표의 행 수와 금액에도 들어가지 않는다 | [기획] 공통 문서 8장 `myLp` |
| AC4 | R2 | 로그인 기관의 행 중 `st`가 Active, Matured, Repaid가 아닌 행(예: `null`)이 있다 | 화면을 그린다 | 그 행은 세 표 어디에도 들어가지 않는다 | [기획] 프로토타입 `lpGroups(st)` 필터 |
| AC5 | R2 | 한 마켓에 같은 상태의 로그인 기관 행이 여러 개다 | 화면을 그린다 | 그 상태의 표에 그 마켓은 1행이고, Lent는 `sup` 합, Claimable · Receive at maturity · Claimed는 `recv` 합, Loss는 `loss` 합이다 | [기획] 프로토타입 `lpGroups` |
| AC6 | R2 | 한 표에 마켓이 2개 이상이다 | 화면을 그린다 | 행은 마켓 `mat` 오름차순이다 | [기획] 화면 설명 B "만기 순", 프로토타입 `sort(…mat.localeCompare…)` |
| AC7 | R2 | 금액 칸 | 화면을 그린다 | Lent, Claimable, Loss, Receive at maturity, Claimed는 천 단위 쉼표와 소수 둘째 자리로 표시한다(`fmt(n)`) | [기획] 프로토타입 `fmt(g.sup)` 등, 공통 문서 8장 `fmt` |
| AC8 | R3 | Claimable 마켓이 n개 | 화면을 그린다 | Claimable 카드 제목은 "Claimable · n"이다 | [기획] 프로토타입 `Claimable · ${cl.length}` |
| AC9 | R3 | Claimable 마켓이 있다 | 화면을 그린다 | Market 칸은 "<담보> · <만기>"(`mname`), Matured 칸은 "<만기> · <D-day 표기>"(`ddl`, 만기가 지났으면 D+n)다 | [기획] 프로토타입 `mname(m)`, `${m.mat} · ${ddl(m.mat)}`, 공통 문서 8장 `dday`, `ddl` |
| AC10 | R3 | Claimable 마켓이 있다 | 화면을 그린다 | 각 행의 마지막 칸에 "Claim" 버튼이 있다 | [기획] 1단계 화면 Claimable 표 |
| AC11 | R3 | Claimable 마켓이 있다 | 화면을 그린다 | Claimable 행은 Active 행과 구분되는 경고 강조 스타일로 그린다 | [기획] 프로토타입 `<tr class="hl-warn">` |
| AC12 | R3 | Claimable 마켓이 0개 | 화면을 그린다 | 표에 빈 목록 문구 "Nothing to claim"을 보이고 [Claim all]은 없다 | [기획] 프로토타입 `"Nothing to claim"` |
| AC13 | R3 | 항상 | 화면을 그린다 | Claimable 표 아래에 고정 안내 문구(EX12의 첫 문구)를 보인다 | [기획] 1단계 화면, 프로토타입 `.muted` |
| AC14 | R4 | Claimable 마켓이 2개 이상 | 화면을 그린다 | Claimable 카드 머리에 "Claim all · <Claimable 마켓 `recv` 합의 fmt> USDC" 버튼이 있다 | [기획] 프로토타입 `Claim all · ${fmt(…recv…)} USDC` |
| AC15 | R4 | Claimable 마켓이 1개 | 화면을 그린다 | [Claim all] 버튼이 없다 | [기획] 1단계 화면(버튼 없음), 프로토타입 `cl.length>1` |
| AC16 | R5 | Active 마켓이 n개 | 화면을 그린다 | Active 카드 제목은 "Active · n market(s)"이다 | [기획] 프로토타입 `Active · ${act.length} market(s)` |
| AC17 | R5 | Active 마켓이 있다 | 화면을 그린다 | Maturity 칸은 "<만기> · <D-day 표기>", Early exit 칸은 "Not available"이며 버튼이나 입력 컨트롤이 없다 | [기획] 화면 설명 B "만기 전 회수 없음", 프로토타입 `Not available` |
| AC18 | R5 | Active 마켓이 0개 | 화면을 그린다 | 표에 빈 목록 문구 "No active lending"을 보인다 | [기획] 프로토타입 `"No active lending"` |
| AC19 | R5 | 항상 | 화면을 그린다 | Active 표 아래에 고정 안내 문구(EX12의 둘째 문구)를 보인다 | [기획] 1단계 화면, 프로토타입 `.muted` |
| AC20 | R6 | Closed 마켓이 n개 | 화면을 그린다 | Closed 카드 제목은 "Closed · n"이다 | [기획] 프로토타입 `Closed · ${done.length}` |
| AC21 | R6 | Closed 마켓이 있다 | 화면을 그린다 | Matured 칸은 만기일만 보이고 D-day 표기는 붙이지 않는다. Claimed 칸은 `recv` 합이다 | [기획] 프로토타입 `<td>${m.mat}</td>`, `fmt(g.recv)` |
| AC22 | R6 | Closed 마켓이 0개 | 화면을 그린다 | 표에 빈 목록 문구 "None"을 보인다 | [기획] 1단계 화면 Closed 표, 프로토타입 `"None"` |
| AC23 | R7 | Claimable 행이 있다 | 행의 [Claim]을 누른다 | 제목 "Claim repayment"인 모달이 열린다. 표(Market, Amount)에 그 마켓 1행과 "<그 마켓 Matured 행 `recv` 합의 fmt> USDC"가 있다 | [기획] 프로토타입 `claim(mid)` |
| AC24 | R7 | Claimable 마켓이 2개 이상 | [Claim all]을 누른다 | 같은 모달의 표에 Claimable 마켓 전부가 마켓마다 1행으로 있다 | [기획] 프로토타입 `claim('ALL')` |
| AC25 | R7 | 모달이 열려 있다 | 모달을 본다 | "To wallet"은 로그인 기관 지갑(`LPA.wallet`), "Total"은 표 금액 합의 "<fmt> USDC"다 | [기획] 프로토타입 `kv` |
| AC26 | R7 | 모달이 열려 있다 | 모달을 본다 | "Transactions"는 대상 마켓이 1개면 "1", 2개 이상이면 "1 · multicall, all or nothing"이다 | [기획] 프로토타입 `ms.length>1?…` |
| AC27 | R7 | [Claim all] 모달 | 모달을 본다 | 표의 마켓 행은 Claimable 표와 같은 순서(만기 오름차순)다 | [추정] |
| AC28 | R8 | 기록 대상 마켓이 2개 이상 | [Sign and claim]을 누른다 | 기록 상세의 마켓 이름 나열은 만기 오름차순이다 | [추정] |
| AC29 | R7 | 모달이 열려 있다 | [Cancel] 또는 닫기(✕)를 누른다 | 모달이 닫히고 공급 행 상태, `lpBal`, `lpEvents`가 바뀌지 않는다 | [기획] 프로토타입 `closeM()` |
| AC30 | R8 | 모달이 열려 있다 | [Sign and claim]을 누른다 | 대상 마켓의 로그인 기관 Matured 행이 모두 Repaid가 되고, `lpBal`이 모달의 Total만큼 늘고, 모달이 닫히고, 토스트 "Claimed <Total의 fmt> USDC"가 뜬다. 다른 기관 행과 대상 밖 마켓 행은 바뀌지 않는다 | [기획] 프로토타입 `doClaim` |
| AC31 | R8 | AC30 직후 | 화면을 다시 그린다 | 수령한 마켓은 Claimable에서 빠지고 Closed에 나타난다. LPC-001 요약 4칸과 FND-001 메뉴의 수령 가능 마켓 수도 바뀐 데이터로 다시 계산된다 | [기획] 프로토타입 `doClaim` 뒤 재렌더, 공통 문서 3장 "Positions(수령 가능 마켓 수 표시)" |
| AC32 | R8 | 모달이 열린 뒤 대상 마켓의 Matured 행이 하나도 남아 있지 않다(예: [Sign and claim] 연속 입력) | [Sign and claim]을 누른다 | `lpBal`, 공급 행, `lpEvents`가 바뀌지 않고 토스트도 뜨지 않는다 | [추정] |
| AC33 | R8 | AC30 | [Sign and claim]을 누른다 | `lpEvents` 맨 앞에 [시각, "Repayment claimed", 상세] 1건이 더해진다. 상세는 "<마켓 이름들을 ", "로 이은 것> · <Total의 fmt> USDC" 뒤에 " · 1 tx"를 붙인 것이다(multicall 표시는 Q3). 지갑 입출금 내역(`lpXfer`)은 바뀌지 않는다 | [기획] 프로토타입 `lpEv("Repayment claimed",…)`, lpc-wallet-deposit.md "repayment you claim, are in Positions and Activity" |
| AC34 | R9 | 항상 | 화면과 모달을 그린다 | 표 머리와 칸에 차입자 이름 · 투자자 ID · 포지션 ID · Grade · 다른 LP 기관 이름이 없다 | [기획] 정책 · 확인 필요, 1단계 화면 표 머리 |
| AC35 | R10 | `lpList`에서 로그인 기관의 `st`가 Revoked | Positions 화면을 열고 [Claim] → [Sign and claim] | 화면이 Approved일 때와 같게 그려지고 AC30의 결과가 같다 | [기획] lps-lp-list.md, lpc-home.md |

### 4.1 예시

공통 입력: `web/data/sample.js`의 초기 데이터, 로그인 기관 `LPA`(INV-L001 · Institution A), 기준 시각 `today` 2026-11-17T08:00:00Z. "변형"은 공통 입력에서 바꾼 값만 적는다.

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | 공통 입력 | Claimable 카드 제목 "Claimable · 1". 1행: "ACRED · 2026-10-31", "2026-10-31 · D+17", "300,000.00", "302,450.00", "0.00", [Claim]. [Claim all] 없음 | AC8, AC9, AC10, AC15 |
| EX2 | 공통 입력 | Active 카드 제목 "Active · 1 market(s)". 1행: "ACRED · 2026-12-09", "2026-12-09 · D-22", "1,700,000.00", "1,717,920.00", "Not available" (MKT-1209의 Institution A 행 2개 합. Institution C의 700,000 행과 MKT-T1231 행은 들어가지 않는다) | AC3, AC5, AC16, AC17 |
| EX3 | 공통 입력 | Closed 카드 제목 "Closed · 0", 표에 "None" (MKT-1031의 Institution C Repaid 행은 들어가지 않는다) | AC3, AC20, AC22 |
| EX4 | 공통 입력 | MKT-1209의 `st`가 `null`인 Institution A 행(ORD-2195, Cancelled 오퍼)은 어느 표에도 없다 | AC4 |
| EX5 | 공통 입력, MKT-1031 행의 [Claim] | 모달 제목 "Claim repayment". 표 1행: "ACRED · 2026-10-31", "302,450.00 USDC". To wallet "0x5c3d…71a0", Total "302,450.00 USDC", Transactions "1" | AC23, AC25, AC26 |
| EX6 | EX5에서 [Sign and claim] | MKT-1031 Institution A 행 `st` = Repaid. `lpBal` 420,000 → 722,450. 토스트 "Claimed 302,450.00 USDC". `lpEvents` 첫 건: 사건 "Repayment claimed", 상세 "ACRED · 2026-10-31 · 302,450.00 USDC · 1 tx". `lpXfer`는 3건 그대로 | AC30, AC33 |
| EX7 | EX6 직후 화면 | "Claimable · 0"과 "Nothing to claim". "Closed · 1" 1행: "ACRED · 2026-10-31", "2026-10-31", "300,000.00", "302,450.00", "0.00". Active는 EX2와 같다 | AC12, AC21, AC31 |
| EX8 | 변형: `today` 2026-12-10T08:00:00Z, MKT-1209의 Institution A 행 2개(ORD-2101, ORD-2207) `st` = Matured | "Claimable · 2". 1행 "ACRED · 2026-10-31", "2026-10-31 · D+40", "300,000.00", "302,450.00". 2행 "ACRED · 2026-12-09", "2026-12-09 · D+1", "1,700,000.00", "1,717,920.00". 버튼 "Claim all · 2,020,370.00 USDC". "Active · 0 market(s)"와 "No active lending" | AC6, AC9, AC14, AC18 |
| EX9 | EX8에서 [Claim all] | 모달 표 1행 "ACRED · 2026-10-31", "302,450.00 USDC", 2행 "ACRED · 2026-12-09", "1,717,920.00 USDC". Total "2,020,370.00 USDC", Transactions "1 · multicall, all or nothing" | AC24, AC25, AC26, AC27 |
| EX10 | EX9에서 [Sign and claim] | Institution A의 Matured 행 3개 모두 Repaid. `lpBal` 420,000 → 2,440,370. 토스트 "Claimed 2,020,370.00 USDC". 기록 상세는 "ACRED · 2026-10-31, ACRED · 2026-12-09 · 2,020,370.00 USDC"로 시작하고 " · 1 tx"로 끝난다(사이의 multicall 표시는 Q3). 화면은 "Claimable · 0", "Closed · 2"(2026-10-31 행이 먼저) | AC28, AC30, AC31, AC33 |
| EX11 | 변형: MKT-1031 Institution A 행 `loss` = 1234.5 | Claimable 행 Loss "1,234.50" | AC7 |
| EX12 | 공통 입력 | Claimable 표 아래 문구 "Repayment is not paid out automatically. Claim withdraws from the market pool to your wallet — first come, first served. Claim all is one multicall transaction: all succeed or none." Active 표 아래 문구 "Lending is pooled per market, so no borrower, collateral grade or position is shown. If a collateral sale falls short, the loss is shared by all lenders in the market and shown as Loss." | AC13, AC19 |

## 5. 인터페이스·데이터 변경

외부 API, DB 스키마, 컨트랙트 함수 변경은 없다(체인과 백엔드 연동은 이번 범위 밖, 공통 문서 7장). 새 데이터 필드는 더하지 않는다.

읽는 데이터(`web/data/sample.js`, 필드 이름은 공통 문서 7장)

| 항목 | 쓰는 필드 |
|---|---|
| `SAMPLE.today` | D-day 계산 |
| `SAMPLE.lps` | 마켓 ID(키)별 행의 `lp`, `sup`, `recv`, `loss`, `st` |
| `SAMPLE.markets` | `id`, `col`, `mat` |
| `SAMPLE.lpList` | 로그인 기관의 `st`(R10에서 Claim을 막지 않는다는 것만 확인) |
| `LPA` | `lp`(행 필터), `name`(부제), `wallet`(모달 To wallet) |

Claim이 바꾸는 화면 상태(FND-001이 정하는 "조작으로 바뀐 값을 화면 상태로 유지하는 방식"을 따른다)

| 항목 | 변경 |
|---|---|
| `lps[<마켓 ID>][i].st` | 대상 행만 "Matured" → "Repaid" |
| `lpBal` | 수령 합계만큼 증가 |
| `lpEvents` | 맨 앞에 [시각, "Repayment claimed", 상세] 1건 추가. 시각 형식은 기존 항목과 같은 "MM-DD HH:mm"이고 값은 공통 문서 8장 `now()`를 따른다 |

화면 주소: route `lp_lending`(공통 문서 3장). 메뉴 등록과 주소 처리는 FND-001이 제공한다.

### 5.1 입력 계약

- 보장하는 곳: Q1 답변으로 확정한다. 제안은 "앞단에서 검증한다 — 데이터 모듈(`web/data/`, 나중에는 백엔드 응답)이 공통 문서 7장의 형식을 보장한다"이다. 지금 데이터는 레포에 고정된 예시 데이터이고, 백엔드 응답으로 바뀔 때의 검증 위치는 기획 문서와 코드로 정할 수 없다.
- 실제로 들어올 수 있는 형식 이탈
  - 로그인 기관의 `lps` 행이 하나도 없다(세 표 모두 빈 목록)
  - `st`가 `null`인 행(체결되지 않은 오퍼만 있는 행)
  - `order`가 `null`인 행(이 화면은 `order`를 쓰지 않는다)

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 |
|---|---|
| 로그인 기관 행이 없다 | 세 표가 각각 "Nothing to claim", "No active lending", "None"을 보이고 카드 제목 숫자는 0이다 (AC12, AC18, AC22) |
| Claimable 마켓이 1개 | [Claim all] 없음, 행의 [Claim]만 있다 (AC15) |
| 다른 LP 기관의 행 | 어느 표 · 모달 · 합계에도 들어가지 않고, Claim으로 바뀌지 않는다 (AC3, AC30) |
| 권한 없음: `lp`가 아닌 역할 | LP Console 화면에 들어올 수 없다. 화면 틀과 역할 분리는 FND-001이 제공한다 |
| LP 승인 해제(Revoked) 기관 | 조회와 Claim을 그대로 허용한다 (AC35) |
| [Cancel] 또는 ✕ | 아무 값도 바뀌지 않는다 (AC29) |
| 중복 요청: [Sign and claim] 연속 입력, 이미 수령한 마켓에 다시 Claim | 두 번째부터는 아무 값도 바뀌지 않는다 (AC32, [추정]) |
| 외부 호출 실패: 서명 거절, Tx 실패, 마켓 풀 잔액 부족(선착순) | Q4 답변으로 확정한다. 확정 전까지 일부 마켓만 Repaid가 되거나 잔액만 늘어나는 상태는 허용하지 않는다 (R8) |
| 공급 행이 Active인데 마켓 만기가 지났다 | Q6 답변으로 확정한다 |
| `loss`가 0보다 크다 | Loss 칸에 `loss` 합을 표시한다(AC7). 수령액 계산은 Q5 |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 입력 계약: 이 화면이 받는 데이터(`lps`, `markets`, `LPA`)의 형식은 누가 보장하는가? 제안: 앞단(데이터 모듈, 나중에는 백엔드 응답 검증)이 공통 문서 7장 형식을 보장하고, 이 화면은 형식 이탈(마켓 ID가 `markets`에 없음, 금액이 숫자가 아님 등)을 다루지 않는다. 다르게 정하면 각 이탈의 표시 규칙을 함께 정해야 한다 |  |
| Q2 | 화면 설명 A는 Claimable에 "마켓별 행 · 합계"를 두는데 1단계 화면과 프로토타입에는 합계 행이 없다(합계는 2개 마켓 이상일 때 [Claim all] 버튼 글자에만 나온다). 합계 행을 둘 것인가? 둔다면 어떤 칸(Lent, Claimable, Loss)을 더하는가? |  |
| Q3 | 기록 상세의 " · multicall" 표시 조건: 프로토타입은 기록에서는 공급 행 수가 2개 이상일 때, 모달 "Transactions"에서는 마켓 수가 2개 이상일 때 multicall로 본다. 한 마켓에 공급 행이 2개 이상인 [Claim]은 모달은 "1", 기록은 "multicall"이 된다. 어느 기준으로 맞추는가? |  |
| Q4 | [Sign and claim]의 서명 · Tx 단계를 이 레포에서 어떻게 다루는가? 프로토타입은 누르는 즉시 반영한다. 서명 거절, Tx 실패, 마켓 풀 잔액 부족(선착순)일 때 화면에 무엇을 보이는가(오류 문구, 모달 유지 여부)? 실패를 모의로 재현할 수 있어야 하는가? |  |
| Q5 | `loss`가 0보다 클 때 Claimable 금액과 실제 수령액은 `recv` 그대로인가(`recv`가 이미 손실 반영 후 금액), 아니면 `recv − loss`인가? 예시 데이터는 모두 `loss` = 0이라 정할 수 없다 |  |
| Q6 | 공급 행 `st`가 Active인데 마켓 만기가 지난 경우(Active → Matured 전환 전) 어느 표에 보이는가? 프로토타입은 저장된 `st`만 보므로 Active 표에 "D+n"으로 남는다. 전환 주체와 시점이 이 스펙 범위인가? |  |
| Q7 | "수령 가능 금액이 남아 있으면 주 1회 리마인드 이메일"은 어느 스펙(또는 백엔드)이 맡는가? 이 스펙에서는 제외했다 |  |
| Q8 | 다음 `[추정]` 항목을 확정하는가? AC27(Claim all 모달의 마켓 순서 = 만기 오름차순), AC28(기록 상세의 마켓 이름 순서 = 만기 오름차순. 프로토타입은 데이터 저장 순서), AC32(대상 Matured 행이 없을 때 [Sign and claim]은 아무것도 바꾸지 않고 토스트도 띄우지 않는다. 프로토타입은 0 USDC 기록과 토스트를 남긴다) |  |
