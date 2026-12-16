# LPC-005: LP Console › Positions · Claim

- 상태: 승인
- 기획 문서: docs/planning/lpc-positions-claim.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 11개, AC 36개, 예시 13행, 미결 질문 13개(Q8은 철회, 답이 필요한 질문 12개)
- 추정 항목: 없음
- 기획 문서 안에서 서로 다른 곳
  - 화면 설명 A는 Claimable에 "마켓별 행 · 합계"를 두는데, 1단계 화면과 프로토타입에는 합계 행이 없고 합계는 [Claim all] 버튼 글자에만 나온다(2개 마켓 이상일 때). 기획 문서의 우선 규칙("셋이 서로 다르면 기획서 본문(화면 설명)을 우선")에 따라 합계 행을 두고(R11, AC36), 칸과 표시 조건은 Q2에 올렸다.
  - 프로토타입에서 Claim 모달의 "Transactions" 값은 마켓 수(2개 이상이면 multicall)로, 기록 문구의 " · multicall"은 공급 행 수(2개 이상이면 multicall)로 정한다. 한 마켓에 공급 행이 둘 이상이면 두 곳이 다르게 나온다. 모달 쪽 규칙만 AC로 쓰고 기록 쪽은 Q3에 올렸다.
  - 프로토타입에서 표의 행은 만기 오름차순인데, Claim all 모달의 행과 기록 상세의 마켓 이름은 데이터(`lps` 키) 순서다. 프로토타입대로 쓰고(AC27, AC28) 맞출지는 Q9에 올렸다.
  - 프로토타입의 [Sign and claim]은 모달을 연 시점이 아니라 누른 시점의 Matured 행을 대상으로 하고, 대상이 없어도 0 USDC 기록과 토스트를 남긴다. 프로토타입대로 쓰고(AC30, AC32) 유지할지는 Q10에 올렸다.
- 사람 답변 점검: 없음(답변이 있는 질문 없음)
- 범위에서 뺀 것
  - 요약 4칸: LPC-001이 정한다(기획 문서 "이번 범위에서 빼는 것").
  - 차입자 · 담보 등급 · 포지션 단위 표시: 마켓 단위 풀이라 보이지 않는다(기획 문서 "이번 범위에서 빼는 것").
  - 수령 가능 금액이 남은 LP에게 주 1회 리마인드 이메일: 화면 요소가 아니고 발송은 백엔드 범위다(공통 문서 7장 "백엔드 연동은 이번 범위 밖"). 담당 확인은 Q7.
  - 실제 Tx 제출과 BitGo 서명: 체인 연동은 이번 범위 밖이다(공통 문서 7장). 이 레포에서의 모의 방식은 Q4.
  - LP Console Activity 화면: 2단계(공통 문서 2장). 이 스펙은 Activity가 읽을 기록(`lpEvents`)을 남기는 것까지만 한다.
  - Loss 값의 계산(청산 부족분을 마켓 LP 전체에 비례 반영하는 loss factor): 화면 설명 C의 계산은 체인 · 백엔드가 하고 이 화면은 데이터의 `loss`를 합해 보이기만 한다(공통 문서 7장 "백엔드 연동은 이번 범위 밖").
  - 감사 기록 함수와 감사 기록의 `who` · `role` 값: FND-001이 제공한다(공통 문서 3장). 이 스펙은 Claim이 남길 감사 기록의 action, target, reason만 정한다.

## 1. 목적

승인 LP 기관 사용자가 자기 기관의 대여를 마켓 단위로 수령 가능, 진행 중, 종료로 나눠 보고, 만기가 지난 마켓의 상환금을 직접 지갑으로 수령(Claim)하게 한다.

## 2. 범위

### 포함

- LP Console Positions 화면(화면 키 LP-03, route `lp_lending`)의 본문: 페이지 머리, Claimable 표, Active 표, Closed 표와 각 표 아래 안내 문구
- [Claim](마켓 1개)과 [Claim all](여러 마켓 한 번에)
- Claim 확인 모달
- Claim 실행 결과: 공급 행 상태 변경, 지갑 잔액 반영, LP 활동 기록, 감사 기록, 토스트

### 제외

- 요약 4칸(LPC-001이 제공한다. 이 화면은 그 부품을 페이지 머리 아래에 둔다)
- LP Console 화면 틀, 메뉴와 Positions 메뉴의 수령 가능 마켓 수 표시, 페이지 머리 · 표 · 모달 · 토스트 공통 부품(FND-001이 제공한다)
- 차입자 · 담보 등급 · 포지션 단위 표시
- 리마인드 이메일, 실제 Tx 제출과 서명, Activity 화면, Loss(loss factor) 계산, 감사 기록 함수(0장 참고)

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
| R8 | [Sign and claim]을 누르면 누른 시점에 대상 마켓에 있는 로그인 기관 Matured 공급 행을 모두 Repaid로 바꾸고, 그 행들의 수령 합계를 지갑 잔액(`lpBal`)에 더하고, LP 활동 기록(`lpEvents`) 1건과 감사 기록 1건을 남기고, 모달을 닫고 토스트를 띄운다. 대상 전부가 함께 바뀐다(일부만 바뀌지 않는다) | [기획] 이번 범위 "지갑 잔액 반영, 기록", 화면 설명 A "전부 성공 또는 전부 취소", 프로토타입 `doClaim`, docs/planning/lpc-offers.md 프로토타입 `lpEv` |
| R9 | 화면과 모달 어디에도 차입자, 담보 등급, 포지션 ID, 다른 LP 기관의 정보를 보이지 않는다 | [기획] 정책 · 확인 필요 "차입자 · 담보 등급 · 포지션은 보이지 않는다", 공통 문서 9장 P0 LP Console 역할 분리 |
| R10 | 로그인 기관의 LP 승인이 해제(Revoked)되어도 Positions 화면과 Claim은 그대로 쓸 수 있다 | [기획] docs/planning/lps-lp-list.md "the LP can still see its lending and claim", docs/planning/lpc-home.md 해제 배너 "see your positions and claim repayment" |
| R11 | Claimable 표에 마켓별 행과 함께 합계를 둔다. 합계의 칸과 표시 조건은 Q2 답변으로 확정한다 | [기획] 화면 설명 A "마켓별 행 · 합계", 범위 "셋이 서로 다르면 기획서 본문(화면 설명)을 우선" |

## 4. 수용 기준 (AC)

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | 역할 `lp` | Positions 메뉴를 연다 | h1이 "Positions"이고, 부제가 `LPA.name` 뒤에 " · taken offers, by market"를 붙인 글자다 | [기획] 프로토타입 `ph("Positions",…)` |
| AC2 | R1 | 역할 `lp` | Positions 화면을 연다 | 페이지 머리 바로 아래에 LPC-001의 요약 4칸을 두는 자리가 있고, 그 아래 카드가 Claimable, Active, Closed 순서다. 이 스펙은 자리와 카드 순서를 판정하고, 요약 4칸의 내용은 LPC-001이 구현된 뒤 LPC-001 기준으로 판정한다 | [기획] 1단계 화면 LP-03, lpc-home.md "이 4칸은 … Positions 화면에서도 같은 내용으로 쓴다", 선행 스펙 "선행 스펙이 제공한다" |
| AC3 | R2 | `lps`에 다른 기관(`lp`가 `LPA.lp`와 다른) 행이 있다 | 화면을 그린다 | 그 행은 어느 표의 행 수와 금액에도 들어가지 않는다 | [기획] 공통 문서 8장 `myLp` |
| AC4 | R2 | 로그인 기관의 행 중 `st`가 Active, Matured, Repaid가 아닌 행(예: `null`)이 있다 | 화면을 그린다 | 그 행은 세 표 어디에도 들어가지 않는다 | [기획] 프로토타입 `lpGroups(st)` 필터 |
| AC5 | R2 | 한 마켓에 같은 상태의 로그인 기관 행이 여러 개다 | 화면을 그린다 | 그 상태의 표에 그 마켓은 1행이고, Lent는 `sup` 합, Claimable · Receive at maturity · Claimed는 `recv` 합, Loss는 `loss` 합이다 | [기획] 프로토타입 `lpGroups` |
| AC6 | R2 | 한 표에 마켓이 2개 이상이다 | 화면을 그린다 | 행은 마켓 `mat` 오름차순이다 | [기획] 화면 설명 B "만기 순", 프로토타입 `sort(…mat.localeCompare…)` |
| AC7 | R2 | 금액 칸 | 화면을 그린다 | Lent, Claimable, Loss, Receive at maturity, Claimed는 천 단위 쉼표와 소수 둘째 자리로 표시한다(`fmt(n)`) | [기획] 프로토타입 `fmt(g.sup)` 등, 공통 문서 8장 `fmt` |
| AC8 | R3 | Claimable 마켓이 n개 | 화면을 그린다 | Claimable 카드 제목은 "Claimable · n"이다 | [기획] 프로토타입 `Claimable · ${cl.length}` |
| AC9 | R3 | Claimable 마켓이 있다 | 화면을 그린다 | Market 칸은 "<담보> · <만기>"(`mname`), Matured 칸은 "<만기> · <D-day 표기>"(`ddl`, 만기가 지났으면 D+n)다 | [기획] 프로토타입 `mname(m)`, `${m.mat} · ${ddl(m.mat)}`, 공통 문서 8장 `dday`, `ddl` |
| AC10 | R3 | Claimable 마켓이 있다 | 화면을 그린다 | 각 행의 마지막 칸에 "Claim" 버튼이 있다 | [기획] 1단계 화면 Claimable 표 |
| AC11 | R3 | Claimable 마켓이 있다 | 화면을 그린다 | Claimable 표의 마켓 행은 class `hl-warn`을 갖고, Active 표와 Closed 표의 행은 갖지 않는다 | [기획] 프로토타입 `<tr class="hl-warn">` |
| AC12 | R3 | Claimable 마켓이 0개 | 화면을 그린다 | 표에 빈 목록 문구 "Nothing to claim"을 보이고 [Claim all]은 없다 | [기획] 프로토타입 `"Nothing to claim"` |
| AC13 | R3 | 항상 | 화면을 그린다 | Claimable 표 아래에 고정 안내 문구(EX12의 첫 문구)를 보인다 | [기획] 1단계 화면, 프로토타입 `.muted` |
| AC14 | R4 | Claimable 마켓이 2개 이상 | 화면을 그린다 | Claimable 카드 머리에 "Claim all · <Claimable 마켓 `recv` 합의 fmt> USDC" 버튼이 있다 | [기획] 프로토타입 `Claim all · ${fmt(…recv…)} USDC` |
| AC15 | R4 | Claimable 마켓이 1개 | 화면을 그린다 | [Claim all] 버튼이 없다 | [기획] 1단계 화면(버튼 없음), 프로토타입 `cl.length>1` |
| AC16 | R5 | Active 마켓이 n개 | 화면을 그린다 | Active 카드 제목은 "Active · n market(s)"이다 | [기획] 프로토타입 `Active · ${act.length} market(s)` |
| AC17 | R5 | Active 마켓이 있다 | 화면을 그린다 | Maturity 칸은 "<만기> · <D-day 표기>", Early exit 칸은 "Not available"이며 버튼이나 입력 컨트롤이 없다 | [기획] 화면 설명 B "만기 전 회수 없음", 프로토타입 `Not available` |
| AC18 | R5 | Active 마켓이 0개 | 화면을 그린다 | 표에 빈 목록 문구 "No active lending"을 보인다 | [기획] 프로토타입 `"No active lending"` |
| AC19 | R5 | 항상 | 화면을 그린다 | Active 표 아래에 고정 안내 문구(EX12의 둘째 문구)를 보인다 | [기획] 1단계 화면, 프로토타입 `.muted` |
| AC20 | R6 | Closed 마켓이 n개 | 화면을 그린다 | Closed 카드 제목은 "Closed · n"이다 | [기획] 프로토타입 `Closed · ${done.length}` |
| AC21 | R6 | Closed 마켓이 있다 | 화면을 그린다 | Matured 칸은 만기일만 보이고 D-day 표기는 붙이지 않는다 | [기획] 프로토타입 `<td>${m.mat}</td>`, `fmt(g.recv)` |
| AC22 | R6 | Closed 마켓이 0개 | 화면을 그린다 | 표에 빈 목록 문구 "None"을 보인다 | [기획] 1단계 화면 Closed 표, 프로토타입 `"None"` |
| AC23 | R7 | Claimable 행이 있다 | 행의 [Claim]을 누른다 | 제목 "Claim repayment"인 모달이 열린다. 표(Market, Amount)에 그 마켓 1행과 "<그 마켓 Matured 행 `recv` 합의 fmt> USDC"가 있다 | [기획] 프로토타입 `claim(mid)` |
| AC24 | R7 | Claimable 마켓이 2개 이상 | [Claim all]을 누른다 | 같은 모달의 표에 Claimable 마켓 전부가 마켓마다 1행으로 있다 | [기획] 프로토타입 `claim('ALL')` |
| AC25 | R7 | 모달이 열려 있다 | 모달을 본다 | "To wallet"은 로그인 기관 지갑(`LPA.wallet`), "Total"은 표 금액 합의 "<fmt> USDC"다 | [기획] 프로토타입 `kv` |
| AC26 | R7 | 모달이 열려 있다 | 모달을 본다 | "Transactions"는 대상 마켓이 1개면 "1", 2개 이상이면 "1 · multicall, all or nothing"이다 | [기획] 프로토타입 `ms.length>1?…` |
| AC27 | R7 | [Claim all] 모달 | 모달을 본다 | 표의 마켓 행은 `lps`의 마켓 ID(키) 순서다(만기 순으로 다시 정렬하지 않는다). 맞출지는 Q9 | [기획] 프로토타입 `claim`: `ms=[...new Set(rows.map(x=>x.mid))]`, `rows`는 `myLp()` 순서 |
| AC28 | R8 | 기록 대상 마켓이 2개 이상 | [Sign and claim]을 누른다 | 기록 상세의 마켓 이름은 `lps`의 마켓 ID(키) 순서로 나열하고, 같은 이름(`mname`)은 한 번만 쓴다 | [기획] 프로토타입 `doClaim`: `Object.entries(S.lps)`, `[...new Set(rows.map(r=>mname(mkt(r[0]))))]` |
| AC29 | R7 | 모달이 열려 있다 | [Cancel] 또는 닫기(✕)를 누른다 | 모달이 닫히고 공급 행 상태, `lpBal`, `lpEvents`가 바뀌지 않는다 | [기획] 프로토타입 `closeM()` |
| AC30 | R8 | 모달이 열려 있다 | [Sign and claim]을 누른다 | 누른 시점에 대상 마켓(행의 [Claim]이면 그 마켓, [Claim all]이면 전체)에 있는 로그인 기관 Matured 행이 모두 Repaid가 되고, `lpBal`이 그 행들의 `recv` 합만큼 늘고, 모달이 닫히고, 토스트 "Claimed <그 합의 fmt> USDC"가 뜬다. 다른 기관 행과 대상 밖 마켓 행은 바뀌지 않는다. 모달을 연 뒤 데이터가 바뀌지 않았으면 그 합은 모달의 Total과 같다(시점 기준은 Q10) | [기획] 프로토타입 `doClaim` |
| AC31 | R8 | AC30 직후 | 화면을 다시 그린다 | 수령한 마켓은 Claimable에서 빠지고 Closed에 나타난다. 이 스펙은 바뀐 데이터로 세 표가 다시 그려지는 것을 판정한다. LPC-001 요약 4칸과 FND-001 메뉴의 수령 가능 마켓 수가 바뀐 데이터로 다시 계산되는 것은 두 스펙이 구현된 뒤 판정한다 | [기획] 프로토타입 `doClaim` 뒤 재렌더, 공통 문서 3장 "Positions(수령 가능 마켓 수 표시)", 선행 스펙 "선행 스펙이 제공한다" |
| AC32 | R8 | 모달이 열린 동안 대상 마켓의 로그인 기관 Matured 행이 하나도 남지 않게 되었다(화면 조작으로는 만들 수 없고, 모달이 열린 상태에서 데이터를 바꿔 만든다) | [Sign and claim]을 누른다 | 공급 행은 바뀌지 않고 `lpBal`에 0을 더한다. AC33 형식의 기록이 금액 0으로 남고(마켓 이름 부분은 빈 글자), 모달이 닫히고 토스트 "Claimed 0.00 USDC"가 뜬다. 유지할지는 Q10 | [기획] 프로토타입 `doClaim`(대상 행이 없어도 `lpEv`, `closeM`, `toast`를 부른다) |
| AC33 | R8 | AC30 | [Sign and claim]을 누른다 | `lpEvents` 맨 앞에 [시각, "Repayment claimed", 상세] 1건이 더해지고, 감사 기록에 action "LP · Repayment claimed", target `LPA.inv`, reason 상세인 1건이 더해진다. 상세는 "<AC28의 마켓 이름들을 ", "로 이은 것> · <AC30의 합의 fmt> USDC" 뒤에 " · 1 tx"를 붙인 것이다(multicall 표시는 Q3). 시각은 공통 문서 8장 `now()` 값(형식 "MM-DD HH:mm", 기준 시각부터 1시간 안)이며 분 값은 실행마다 달라지므로 형식과 범위로 판정한다. 지갑 입출금 내역(`lpXfer`)은 바뀌지 않는다 | [기획] 프로토타입 `lpEv("Repayment claimed",…)`, docs/planning/lpc-offers.md `function lpEv(ev,det){S.lpEvents.unshift([now(),ev,det]);audit("LP · "+ev,LPA.inv,det)}`, 공통 문서 8장 `now`, `audit`, lpc-wallet-deposit.md "repayment you claim, are in Positions and Activity" |
| AC34 | R9 | 항상 | 화면과 모달을 그린다 | 표 머리와 칸에 차입자 이름 · 투자자 ID · 포지션 ID · Grade · 다른 LP 기관 이름이 없다 | [기획] 정책 · 확인 필요, 1단계 화면 표 머리 |
| AC35 | R10 | `lpList`에서 로그인 기관의 `st`가 Revoked | Positions 화면을 열고 [Claim] → [Sign and claim] | 화면이 Approved일 때와 같게 그려지고 AC30의 결과가 같다 | [기획] lps-lp-list.md, lpc-home.md |
| AC36 | R11 | Claimable 마켓이 있다 | 화면을 그린다 | Claimable 표에 마켓 행과 구분되는 합계가 있다. 합계의 칸, 이름, 마켓이 1개일 때도 두는지는 Q2 답변으로 확정한다 | [기획] 화면 설명 A "마켓별 행 · 합계" |

### 4.1 예시

공통 입력: `web/data/sample.js`의 초기 데이터, 로그인 기관 `LPA`(INV-L001 · Institution A), 기준 시각 `today` 2026-11-17T08:00:00Z. "변형"은 공통 입력에서 바꾼 값만 적는다.

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | 공통 입력 | Claimable 카드 제목 "Claimable · 1". 1행: "ACRED · 2026-10-31", "2026-10-31 · D+17", "300,000.00", "302,450.00", "0.00", [Claim]. [Claim all] 없음. 합계(AC36)는 Q2 답변 뒤 이 예시에 더한다 | AC8, AC9, AC10, AC15 |
| EX2 | 공통 입력 | Active 카드 제목 "Active · 1 market(s)". 1행: "ACRED · 2026-12-09", "2026-12-09 · D-22", "1,700,000.00", "1,717,920.00", "Not available" (MKT-1209의 Institution A 행 2개 합. Institution C의 700,000 행과 MKT-T1231 행은 들어가지 않는다) | AC3, AC5, AC16, AC17 |
| EX3 | 공통 입력 | Closed 카드 제목 "Closed · 0", 표에 "None" (MKT-1031의 Institution C Repaid 행은 들어가지 않는다) | AC3, AC20, AC22 |
| EX4 | 공통 입력 | MKT-1209의 `st`가 `null`인 Institution A 행(ORD-2195, Cancelled 오퍼)은 어느 표에도 없다 | AC4 |
| EX5 | 공통 입력, MKT-1031 행의 [Claim] | 모달 제목 "Claim repayment". 표 1행: "ACRED · 2026-10-31", "302,450.00 USDC". To wallet "0x5c3d…71a0", Total "302,450.00 USDC", Transactions "1" | AC23, AC25, AC26 |
| EX6 | EX5에서 [Sign and claim] | MKT-1031 Institution A 행 `st` = Repaid. `lpBal` 420,000 → 722,450. 토스트 "Claimed 302,450.00 USDC". `lpEvents` 첫 건: 사건 "Repayment claimed", 상세 "ACRED · 2026-10-31 · 302,450.00 USDC · 1 tx". 감사 기록 첫 건: action "LP · Repayment claimed", target "INV-L001", reason "ACRED · 2026-10-31 · 302,450.00 USDC · 1 tx". `lpXfer`는 3건 그대로 | AC30, AC33 |
| EX7 | EX6 직후 화면 | "Claimable · 0"과 "Nothing to claim". "Closed · 1" 1행: "ACRED · 2026-10-31", "2026-10-31", "300,000.00", "302,450.00", "0.00". Active는 EX2와 같다 | AC12, AC21, AC31 |
| EX8 | 변형: `today` 2026-12-10T08:00:00Z, MKT-1209의 Institution A 행 2개(ORD-2101, ORD-2207) `st` = Matured | "Claimable · 2". 1행 "ACRED · 2026-10-31", "2026-10-31 · D+40", "300,000.00", "302,450.00". 2행 "ACRED · 2026-12-09", "2026-12-09 · D+1", "1,700,000.00", "1,717,920.00". 버튼 "Claim all · 2,020,370.00 USDC". "Active · 0 market(s)"와 "No active lending". 합계(AC36)는 Q2 답변 뒤 더한다 | AC6, AC9, AC14, AC18 |
| EX9 | EX8에서 [Claim all] | 모달 표 1행 "ACRED · 2026-12-09", "1,717,920.00 USDC", 2행 "ACRED · 2026-10-31", "302,450.00 USDC"(`lps` 키 순서가 MKT-1209, MKT-1031). Total "2,020,370.00 USDC", Transactions "1 · multicall, all or nothing" | AC24, AC25, AC26, AC27 |
| EX10 | EX9에서 [Sign and claim] | Institution A의 Matured 행 3개 모두 Repaid. `lpBal` 420,000 → 2,440,370. 토스트 "Claimed 2,020,370.00 USDC". 기록 상세 "ACRED · 2026-12-09, ACRED · 2026-10-31 · 2,020,370.00 USDC · multicall · 1 tx"(Q3의 두 기준 모두 이 입력에서는 " · multicall"이 붙는다: 공급 행 3개, 마켓 2개). 화면은 "Claimable · 0", "Closed · 2"(표는 만기 순이라 2026-10-31 행이 먼저) | AC28, AC30, AC31, AC33 |
| EX11 | 변형: MKT-1031 Institution A 행 `loss` = 1234.5 | Claimable 행 Loss "1,234.50" | AC7 |
| EX12 | 공통 입력 | Claimable 표 아래 문구 "Repayment is not paid out automatically. Claim withdraws from the market pool to your wallet — first come, first served. Claim all is one multicall transaction: all succeed or none." Active 표 아래 문구 "Lending is pooled per market, so no borrower, collateral grade or position is shown. If a collateral sale falls short, the loss is shared by all lenders in the market and shown as Loss." | AC13, AC19 |
| EX13 | 공통 입력, MKT-1031 행의 [Claim]으로 모달을 연 뒤 MKT-1031 Institution A 행 `st`를 Repaid로 바꾸고 [Sign and claim] | 공급 행 변화 없음. `lpBal` 420,000 그대로. `lpEvents` 첫 건 상세 " · 0.00 USDC · 1 tx"(앞에 빈 마켓 이름). 감사 기록 reason도 같다. 모달 닫힘, 토스트 "Claimed 0.00 USDC" | AC32 |

## 5. 인터페이스·데이터 변경

외부 API, DB 스키마, 컨트랙트 함수 변경은 없다(체인과 백엔드 연동은 이번 범위 밖, 공통 문서 7장). 새 데이터 필드는 더하지 않는다.

읽는 데이터(`web/data/sample.js`, 필드 이름은 공통 문서 7장)

| 항목 | 쓰는 필드 |
|---|---|
| `SAMPLE.today` | D-day 계산 |
| `SAMPLE.lps` | 마켓 ID(키)별 행의 `lp`, `sup`, `recv`, `loss`, `st` |
| `SAMPLE.markets` | `id`, `col`, `mat` |
| `SAMPLE.lpList` | 로그인 기관의 `st`(R10에서 Claim을 막지 않는다는 것만 확인) |
| `LPA` | `lp`(행 필터), `name`(부제), `wallet`(모달 To wallet), `inv`(감사 기록 target) |

Claim이 바꾸는 화면 상태(FND-001이 정하는 "조작으로 바뀐 값을 화면 상태로 유지하는 방식"을 따른다)

| 항목 | 변경 |
|---|---|
| `lps[<마켓 ID>][i].st` | 대상 행만 "Matured" → "Repaid" |
| `lpBal` | 누른 시점 대상 행의 `recv` 합만큼 증가 |
| `lpEvents` | 맨 앞에 [시각, "Repayment claimed", 상세] 1건 추가. 시각 형식은 기존 항목과 같은 "MM-DD HH:mm"이고 값은 공통 문서 8장 `now()`를 따른다 |
| `audit` | FND-001의 감사 기록 함수로 action "LP · Repayment claimed", target `LPA.inv`, reason 상세(`lpEvents`와 같은 글자) 1건 추가(docs/planning/lpc-offers.md `lpEv`) |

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
| 중복 요청: [Sign and claim] 연속 입력 | 첫 입력에 모달이 닫히므로 두 번째 입력은 생기지 않는다 (AC30). 이미 수령한 마켓은 Claimable에서 빠져 [Claim]이 없다 (AC31) |
| 모달을 연 뒤 대상 행이 바뀜(대상 행이 없어짐 포함) | 누른 시점의 대상 행으로 처리하고, 대상이 없으면 0 USDC 기록과 토스트를 남긴다 (AC30, AC32). 유지할지는 Q10 |
| 외부 호출 실패: 서명 거절, Tx 실패, 마켓 풀 잔액 부족(선착순) | Q4 답변으로 확정한다. 확정 전까지 일부 마켓만 Repaid가 되거나 잔액만 늘어나는 상태는 허용하지 않는다 (R8) |
| 공급 행이 Active인데 마켓 만기가 지났다 | Q6 답변으로 확정한다 |
| `loss`가 0보다 크다 | Loss 칸에 `loss` 합을 표시한다(AC7). 수령액 계산은 Q5 |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 입력 계약: 이 화면이 받는 데이터(`lps`, `markets`, `LPA`)의 형식은 누가 보장하는가? 제안: 앞단(데이터 모듈, 나중에는 백엔드 응답 검증)이 공통 문서 7장 형식을 보장하고, 이 화면은 형식 이탈(마켓 ID가 `markets`에 없음, 금액이 숫자가 아님 등)을 다루지 않는다. 다르게 정하면 각 이탈의 표시 규칙을 함께 정해야 한다 | (가) 앞단이 보장한다. 형식 검증 위치는 web/data/ 모듈 경계(나중에 백엔드 응답 스키마 검증)로 하고, 화면은 형식이 맞는 입력만 받는다. 화면 스펙에서 형식 이탈 처리는 범위 밖이다. (공통 결정 D2, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q2 | 화면 설명 A는 Claimable에 "마켓별 행 · 합계"를 두는데 1단계 화면과 프로토타입에는 합계 행이 없다(합계는 2개 마켓 이상일 때 [Claim all] 버튼 글자에만 나온다). 기획 문서의 우선 규칙에 따라 본문대로 합계를 두었다(R11, AC36). 합계를 어떤 칸(Lent, Claimable, Loss)에 두고 이름을 무엇으로 하며, 마켓이 1개일 때도 두는가? 프로토타입처럼 합계를 두지 않기로 하면 R11, AC36을 지운다 — D1에서 정한 부분(합계를 두는지(칸 및 이름은 남는다)): 범위(그 요소가 1단계에 있는지)는 공통 문서 2장(1단계 화면에 없는 요소는 2단계)을 따른다. 1단계에 있는 요소의 동작·값이 본문과 프로토타입에서 다르면 본문을 따른다. | Claimable 표 마지막에 Market 칸이 "Total"인 행을 두고 Lent·Claimable·Loss 칸에 합계를 보이며 Matured와 버튼 칸은 비운다. 마켓이 1개여도 둔다. (테스트 판단: Claude) |
| Q3 | 기록 상세의 " · multicall" 표시 조건: 프로토타입은 기록에서는 공급 행 수가 2개 이상일 때, 모달 "Transactions"에서는 마켓 수가 2개 이상일 때 multicall로 본다. 한 마켓에 공급 행이 2개 이상인 [Claim]은 모달은 "1", 기록은 "multicall"이 된다. 어느 기준으로 맞추는가? | 모달과 같게 대상 마켓 수가 2개 이상일 때만 기록 상세에 " · multicall"을 붙인다. (테스트 판단: Claude) |
| Q4 | [Sign and claim]의 서명 · Tx 단계를 이 레포에서 어떻게 다루는가? 프로토타입은 누르는 즉시 반영한다. 서명 거절, Tx 실패, 마켓 풀 잔액 부족(선착순)일 때 화면에 무엇을 보이는가(오류 문구, 모달 유지 여부)? 실패를 모의로 재현할 수 있어야 하는가? 서명 대기 상태를 둔다면 대기 중 [Sign and claim] · [Cancel] · ✕의 비활성 여부와 포커스, Claim all 중 한 마켓만 풀 잔액이 부족할 때의 문구, multicall에 넣을 수 있는 마켓 수 상한도 함께 정해 달라 | 누르면 즉시 성공(Confirmed, Sent)으로 반영한다(프로토타입). 실패 모의는 1단계 범위 밖이다. (공통 결정 D26, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q5 | `loss`가 0보다 클 때 Claimable 금액과 실제 수령액은 `recv` 그대로인가(`recv`가 이미 손실 반영 후 금액), 아니면 `recv − loss`인가? 후자면 Claim all 글자, 모달 Amount · Total, `lpBal` 증가분, 토스트, 기록, Closed의 Claimed 칸이 함께 바뀐다. 예시 데이터는 모두 `loss` = 0이라 정할 수 없다 | `recv` 그대로다(`recv`는 손실 반영 후 금액). Loss 칸은 참고 표시만 한다. (테스트 판단: Claude) |
| Q6 | 공급 행 `st`가 Active인데 마켓 만기가 지난 경우(Active → Matured 전환 전) 어느 표에 보이는가? 프로토타입은 저장된 `st`만 보므로 Active 표에 "D+n"으로 남는다. 전환 주체와 시점이 이 스펙 범위인가? 반대로 `st`가 Matured인데 만기가 오늘 이후인 행은 Claimable의 Matured 칸이 "D-n"으로 나온다. 그대로 보이는가, 입력 계약(Q1) 위반으로 보는가? | 저장된 `st`대로 그대로 보인다(Active면 D+n으로 Active 표, Matured면 D-n으로 Claimable 표). Active → Matured 전환은 백엔드 몫으로 이 스펙 범위 밖이다. (테스트 판단: Claude) |
| Q7 | "수령 가능 금액이 남아 있으면 주 1회 리마인드 이메일"은 어느 스펙(또는 백엔드)이 맡는가? 이 스펙에서는 제외했다 | 이 레포의 어느 스펙도 맡지 않는다. 리마인드 이메일은 백엔드 범위이며 이번 범위 밖이다. (테스트 판단: Claude) |
| Q8 | (철회: 검토 반영에서 AC27, AC28, AC32를 프로토타입 동작으로 되돌려 근거가 [기획]이 되었다. 순서는 Q9, 대상 없음은 Q10에서 묻는다) 다음 `[추정]` 항목을 확정하는가? AC27(Claim all 모달의 마켓 순서 = 만기 오름차순), AC28(기록 상세의 마켓 이름 순서 = 만기 오름차순. 프로토타입은 데이터 저장 순서), AC32(대상 Matured 행이 없을 때 [Sign and claim]은 아무것도 바꾸지 않고 토스트도 띄우지 않는다. 프로토타입은 0 USDC 기록과 토스트를 남긴다) | 철회된 질문이라 따로 정하지 않는다. 순서는 Q9, 대상 없음은 Q10 답을 따른다. (테스트 판단: Claude) |
| Q9 | 순서: 프로토타입은 세 표를 만기 오름차순으로, Claim all 모달 행과 기록 상세의 마켓 이름은 `lps` 키(데이터) 순서로 둔다(AC6, AC27, AC28). 예시 데이터에서는 표는 2026-10-31이 먼저, 모달과 기록은 2026-12-09가 먼저다(EX9, EX10). 모달과 기록도 만기 순으로 맞추는가? 또 만기가 같은 마켓이 둘 이상이면(예시 데이터 MKT-0309A ACRED, MKT-0309B BUIDL 모두 2027-03-09) 표 · 모달 · 기록 순서는 프로토타입처럼 데이터 순서를 유지하는가(안정 정렬), 담보 이름이나 마켓 ID로 2차 정렬하는가? 백엔드 응답으로 바뀌면 데이터 순서가 보장되지 않을 수 있다 | 모달 행과 기록 상세도 표와 같게 만기 오름차순으로 맞추고, 만기가 같으면 세 곳 모두 마켓 ID 오름차순으로 2차 정렬한다. (테스트 판단: Claude) |
| Q10 | 시점: 프로토타입의 [Sign and claim]은 모달을 연 시점이 아니라 누른 시점의 Matured 행을 대상으로 한다(AC30). 그 사이 데이터가 바뀌면 모달에 보인 Total과 실제 수령 · 토스트 금액이 다를 수 있고, 대상이 없어지면 0 USDC 기록 · 감사 기록 · 토스트 "Claimed 0.00 USDC"를 남긴다(AC32, EX13). 이대로 유지하는가, 모달을 연 시점의 행으로 고정하거나 대상이 없으면 아무것도 남기지 않는가? 지금 레포는 데이터가 고정이라 차이가 나지 않지만 백엔드 응답으로 바뀌면 달라진다 | (a) 실행 순간 상태·잠금·대상 존재를 다시 확인하고 어긋나면 바꾸지 않고 모달을 닫은 뒤 토스트 "Changed by another action. Try again."을 보인다. 기록하는 값은 실행 시점 값이다. 테스트는 데이터를 직접 바꿔 재현한다. (공통 결정 D12, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q11 | 담보와 만기가 같은 서로 다른 마켓이 함께 나오면 표와 모달의 Market 칸("<담보> · <만기>")이 같아 구분되지 않고, 기록 상세는 같은 이름을 한 번만 쓴다(프로토타입 `new Set`, AC28). 마켓의 담보 · 만기 조합이 유일하다고 계약하는가(입력 계약 Q1에 포함), 아니면 구분 표시를 더하거나 기록에 마켓마다 나열하는가? 예시 데이터에는 이런 쌍이 없다 | 마켓 id 기준으로 다루고, 같은 표시 이름이 둘 이상이면 이름 뒤에 마켓 id를 덧붙여 구분한다. (공통 결정 D63, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q12 | 금액 계산 정밀도: 프로토타입은 `sup` · `recv` · `loss`를 JS 숫자로 데이터 순서대로 더하고 `fmt`로 소수 둘째 자리 표시한다. 소수 셋째 자리 이상(USDC 6자리)이나 반 센트 경계에서 행 합과 Claim all · Total 표시가 0.01 어긋나거나 `lpBal`에 오차가 쌓일 수 있다. 정수 최소 단위로 계산하는가, `lpBal`에 더하는 값은 표시 값인가 반올림 전 값인가, "-0.00" 표시를 허용하는가? 공통 기준 B22("금액과 수량은 부동소수로 계산하지 않는다")는 "API가 있는 변경" 절에 있어 이 화면에 적용되는지 정해 달라 — D4에서 정한 부분(정밀도와 B22 적용("-0.00"은 '표시 반올림' 묶음)): B22를 API가 없는 화면 계산에도 적용한다. (다) 금액은 USDC 최소 단위(소수 6자리) 정수로 계산하고, 비율 경계는 곱셈으로 바꿔 정수끼리 비교한다(예: debt×100 ≥ value×LLTV). 반올림은 표시할 때 한 번만 한다. — D14에서 정한 부분("-0.00" 표시 허용): fmt(toLocaleString) 반올림을 그대로 쓴다. 음수 0은 0으로 보인다("0.0%", "0.00"). | 남은 부분 없음: `lpBal`에는 반올림 전 최소 단위 정수 합을 더하고, 음수 0은 "0.00"으로 보인다. (테스트 판단: Claude) |
| Q13 | 컨트롤 고정 id: 레포 규칙(CLAUDE.md "모든 입력 컨트롤에 고정 id")에 따라 행마다 있는 [Claim], [Claim all], 모달의 [Cancel] · [Sign and claim] · ✕의 id를 스펙이 정하는가(예: 마켓 ID를 넣은 `claim-MKT-1031`), 구현에 맡기는가? 화면 결과는 같고 E2E 테스트가 찾는 이름만 달라진다 | 스펙에 [추정]으로 적힌 id는 그대로 확정한다. 스펙에 없는 id는 구현자가 정하고 dev-notes에 적으며 검증은 구현에 맞춘다. (공통 결정 D32, 테스트 판단: Claude, 루피 위임 2026-12-16) |
