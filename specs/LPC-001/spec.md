# LPC-001: LP Console › Home — 요약

- 상태: 승인
- 기획 문서: docs/planning/lpc-home.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 12개, AC 33개, 예시 18행, 미결 질문 18개(답이 없는 질문 0개)
- 추정 항목: 없음. IF1~IF5의 이름, 위치, 인자, 선택자, 컨트롤 id는 Q18 답(현재 구현대로)으로 확정했다
- 기획 문서 안에서 서로 다른 곳:
  - Open offers 칸의 큰 값: 화면 설명 B는 "열린 오퍼 = 아직 받아가지 않은 잔량 합계", 1단계 화면과 프로토타입 `lpStats`는 큰 값이 건수(`1`)이고 잔량 합계는 보조 줄이다. Q2 답(D1 본문 우선)에 따라 큰 값은 잔량 합계, 보조 줄은 `USDC not yet taken · <N> open offer(s)`로 확정했다(AC7).
  - 수령 안내 배너의 조건: 화면 설명 C는 "받을 수 있는 금액이 있으면", 프로토타입 `vLpHome`은 Matured 자기 행 수(`cl.length`)다. Q4 답(D1 본문 우선)에 따라 금액 기준으로 확정했다(R7, AC13, AC14, EX13). 경고 색조(AC12)와 마켓 수 N(AC11)은 Q4 답에 따라 프로토타입대로 행 기준이다.
  - 승인 해제(Revoked) 배너: 프로토타입 `vLpHome`에는 `AC()`, `p2`, `T2` 표시 없이 있지만 1단계 화면과 화면 설명 A~C에는 없다. Q5 답에 따라 2단계로 확정해 만들지 않는다(R8, AC16).
  - 부제의 "approved LP"는 기관 상태와 관계없이 고정 문구다(Q3 답, AC3).
- 기획 문서로 정해지지 않은 경계: `myLp`, `lpOpen`, `lpUnf`는 LPC-001이 제공하고 `lpUnf`는 USDC 단위 Number를 돌려준다(Q6, Q11 답, IF1, AC25). 요약 칸·버튼이 든 배너·값 강조 부품은 이 스펙이 새 함수로 더하고, 스타일은 이미 있는 규칙을 그대로 쓰며 없는 규칙만 새로 더한다. 기존 함수와 규칙은 바꾸거나 지우지 않는다(Q11 답이 Q7 답의 소유 부분을 철회, Q12 답 (2), R12, AC24, IF5). `stat`의 `sub`는 HTML이고 데이터 글자는 부르는 쪽이 `esc()`를 거치며, `bannerWithAction`의 `tone`은 `banner()`와 같은 범위다(Q12 답 (3), AC27, AC28). 색은 기존 토큰에 대응시킨다(Q7 답, D27).
- 구현 중 정한 사항의 확정: 건수와 마켓 수의 천 단위 쉼표(Q13, AC21, EX18), 컨트롤별 이동 방식(Q14, AC29), 더한 CSS 규칙과 배너 안 버튼 글자색 `--ink`(Q15, AC30, IF5), `bannerWithAction`의 HTML 구조(Q16, AC31, IF5), IF5 부품의 인자 생략·빈 값 동작(Q17, AC32, AC33)을 모두 현재 구현대로 확정했다.
- Claimable 칸의 글자: Q9 답(D35)과 Q10 답으로 Matured 자기 행이 있으면 보조 줄 끝에 ` · ready to claim`을 더한다(AC23). 글자 색은 보조 줄 기본색이다(Q12 답 (4), AC26). 1단계 화면과 프로토타입에 없는 요소다.
- AC22 판정 예시: EX14는 부동소수 합계와 행마다 반올림한 구현을 가려내지 못해(검토 5-1, 5-2), 부동소수 합계를 가려내는 EX15와 행마다 반올림을 가려내는 EX16을 더했다. EX15의 이전 값 0.7, 0.1, 0.7은 부동소수로도 1.5가 되어 가려내지 못해 Q12 답 (1)에 따라 0.6, 0.7, 0.2로 바꿨다(부동소수 1.4999999999999998). EX17은 Q12 답 (1)의 "같은 방식"에 따라 값을 바꿨다. 0.6, 0.7, 0.2는 ORD-2207 잔량 300,000 뒤에 더하면 부동소수로도 정확히 300001.5가 되어 가려내지 못하므로, 같은 합계 1.5를 내는 0.6, 0.6, 0.3(부동소수 300001.49999999994)을 썼다.
- 사람 답변 점검: 없음.
- 범위에서 뺀 것:
  - 승인 해제 배너: 1단계 화면에 없어 2단계다(Q5 답).
  - 이미 있는 공통 부품(`banner()` 등)과 CSS 규칙의 변경: 하지 않는다(Q11 답).
  - 형식 이탈 입력 처리: 앞단(`web/data/` 모듈 경계)이 검증한다(Q1 답).
  - 음수 금액, `fill > tot`, 최소 단위 합계가 `Number.MAX_SAFE_INTEGER`를 넘는 입력: 입력 계약 밖이다(Q11 답, 5.1).
  - 화면 틀, 메뉴, 브레드크럼(`LP CONSOLE · approved LP only  Institution A / Home`), 화면 주소, `lp` 역할의 접근 제어: FND-001이 맡는다.
  - 화면 설명 A의 메뉴 5개 중 Activity: 2단계(공통 문서 2장).
  - 서버 권한 검사: 이 레포에는 백엔드가 없다(공통 문서 7장 "백엔드 연동은 이번 범위 밖"). 이 스펙은 화면 계산에서 자기 기관 행만 쓰는 규칙(R1)만 정한다.
  - Offers, Positions, Wallet 화면 내용과 Positions 메뉴의 수령 가능 마켓 수 표시: LPC-002 ~ LPC-007, FND-001.
  - "정책 · 확인 필요"의 결정 대기 2건(Post offer 참고 정보 A안·B안, LP 기관 내부 이중 승인): Home 화면에 해당 요소가 없다. LPC-003·LPC-004와 Tx 서명 쪽 스펙에서 다룬다.
  - 계정 · 로그인 인증: 기획서 범위 밖(화면 설명 A).

## 1. 목적

승인 LP 기관 사용자가 LP Console 첫 화면에서 자기 기관의 지갑 잔액, 열린 오퍼, 대여 중 포지션, 수령 가능 금액을 한눈에 보고, 수령할 금액이 있으면 Positions로, 그 밖의 작업은 바로가기로 이동하게 한다.

## 2. 범위

### 포함

- Home 화면(화면 키 `lp_home`)의 제목과 부제
- 요약 4칸(USDC in wallet, Open offers, Positions (active), Claimable)과 그 계산. 같은 4칸을 Offers, Positions 화면이 다시 쓸 수 있게 따로 제공
- 수령 가능 금액이 있을 때의 안내 배너와 [Go to Positions]
- Shortcuts 카드의 버튼 3개와 안내 문구, 이동
- 자기 기관의 오퍼와 포지션만 계산에 쓰는 범위 규칙
- 요약 칸, 요약 값의 경고 강조, 버튼이 든 경고 배너의 새 공통 부품(뒤의 LPC 화면이 같이 쓴다, Q11)

### 제외

- LP Console 화면 틀, 메뉴, 화면 주소, 역할별 접근 제어(FND-001)
- 이미 있는 공통 부품(`banner()` 등)과 CSS 규칙의 변경(Q11)
- Offers, Positions, Wallet 화면과 모달의 내용(LPC-002 ~ LPC-007)
- Activity 메뉴(2단계)
- 기관 LP 승인이 해제된 경우의 안내 배너(1단계 화면에 없어 2단계로 봄, Q5)
- 서버 권한 검사와 백엔드 연동(이 레포 범위 밖)

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | Home의 모든 값과 배너는 로그인 기관(`LPA.lp`)의 LP 공급 행만으로 계산한다. 다른 기관의 오퍼와 포지션은 계산에 쓰지 않는다 | [기획] 화면 설명 A "자기 기관 오퍼 · 대여만 조회", 프로토타입 `myLp` |
| R2 | 화면 머리에 제목 "Home"과 부제 `<LPA.name> · approved LP · you see only your institution's offers and positions`를 보인다 | [기획] 1단계 화면 `H1: Home`, 프로토타입 `vLpHome` |
| R3 | USDC in wallet 칸은 로그인 기관 지갑의 USDC 잔액(`lpBal`)과 지갑 주소, 안내 문구, Wallet 화면으로 가는 "Deposit / Withdraw" 링크를 보인다 | [기획] 화면 설명 B "지갑 USDC", 프로토타입 `lpStats` |
| R4 | Open offers 칸은 열린 오퍼(상태 Open 또는 Partially Filled)의 건수와 아직 받아가지 않은 잔량(총액 − 체결액)의 합계를 보인다 | [기획] 화면 설명 B "열린 오퍼 = 아직 받아가지 않은 잔량 합계", 프로토타입 `lpOpen`, `lpStats` |
| R5 | Positions (active) 칸은 상태 Active인 공급 행의 원금 합계와 만기 수령 예정액 합계를 보인다 | [기획] 화면 설명 B "대여 중 = 원금 · 만기 수령 예정", 프로토타입 `lpStats` |
| R6 | Claimable 칸은 상태 Matured인 공급 행의 수령액 합계와 그 행들이 속한 마켓 수를 보이고, Matured 행이 있으면 값을 경고 색조로 강조하고 색조와 함께 보조 줄 끝에 글자 ` · ready to claim`을 보인다. 이 글자는 보조 줄 기본색으로 보인다 | [기획] 화면 설명 B "받을 수 있는 금액", 프로토타입 `lpStats`(`t-warn`). 글자를 더하는 것은 [답변 Q9], 글자 내용과 위치는 [답변 Q10], 글자 색은 [답변 Q12](4) |
| R7 | Claimable 합계(받을 수 있는 금액)가 0보다 크면 수령 안내 배너와 그 안의 [Go to Positions] 버튼을 보이고, 버튼은 Positions 화면(`lp_lending`)으로 이동한다(프로토타입의 행 수 기준과 다르며 본문을 따른다) | [기획] 화면 설명 C "받을 수 있는 금액이 있으면 배너 → Positions", 1단계 화면 `<banner> BUTTON: [Go to Positions] .btn.sm`, 프로토타입 `vLpHome`. 금액 기준은 [답변 Q4](1)(D1 본문 우선) |
| R8 | 승인 해제 안내 배너는 1단계 화면에 없으므로 2단계로 보고 Home에 그리지 않는다 | [기획] 화면 설명 머리 "1단계 화면에 없는 요소는 2단계다", 공통 문서 2장, [답변 Q5] |
| R9 | Shortcuts 카드에 버튼 3개([Post or manage offers], [Positions and claims], [Deposit or withdraw])와 안내 문구를 보이고, 버튼은 각각 Offers, Positions, Wallet 화면으로 이동한다 | [기획] 화면 설명 C, 1단계 화면 `<card> H2: Shortcuts` |
| R10 | 요약 4칸은 Home과 분리된 하나의 화면 부품으로 제공하여 Offers(LPC-002), Positions(LPC-005) 화면이 같은 내용으로 다시 쓸 수 있게 한다 | [기획] 이번 범위 "이 4칸은 Offers, Positions 화면에서도 같은 내용으로 쓴다" |
| R11 | 요약 4칸의 금액은 소수 없이 en-US 천 단위 구분 기호로 표시한다. 금액 합계는 USDC 최소 단위(소수 6자리) 정수로 계산하고 반올림은 표시할 때 한 번만 한다. 건수와 마켓 수도 같은 en-US 천 단위 구분 기호로 표시한다 | [기획] 프로토타입 `fmt(…,0)`, [코드] web/lib/format.js `fmt`. 정수 계산은 [답변 Q8](D4), 정수 타입은 [답변 Q11](3), 건수·마켓 수 표시는 [답변 Q13] |
| R12 | 요약 칸, 요약 값의 경고 강조, 버튼이 든 경고 배너는 이 스펙이 새 함수로 더하고, 뒤의 LPC 화면이 같이 쓴다. 이미 있는 CSS 규칙(`.stats`, `.stat`, `.stat .v`, `.stat .x`, `.banner.warn`, `.btn.sm` 등)은 그대로 쓰고, 없는 규칙(요약 값 경고 강조 등)만 새 CSS 규칙으로 더한다. 이미 있는 공통 부품(`web/views/components.ts`의 `banner()` 등)과 그 동작, 이미 있는 CSS 규칙은 바꾸거나 지우지 않는다 | [답변 Q11](1), 기존 규칙을 그대로 쓰는 것은 [답변 Q12](2), 규칙 목록은 [코드] web/styles.css |

## 4. 수용 기준 (AC)

용어: "자기 행"은 `lps`의 모든 마켓 목록에서 `lp`가 `LPA.lp`와 같은 행이다. 각 행의 마켓은 그 행이 들어 있는 `lps`의 키(마켓 ID)다.

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | `lps`에 다른 기관(`lp`가 `LPA.lp`와 다른) 행이 있다 | Home을 그린다 | 4칸의 값, 보조 줄, 수령 안내 배너는 자기 행만으로 계산한 결과와 같다. 다른 기관 행을 추가, 삭제, 변경해도 결과가 바뀌지 않는다 | [기획] 프로토타입 `myLp` |
| AC2 | R1 | 행의 `lp`가 `LPA.lp`와 문자열 전체가 같을 때만 | 자기 행을 고른다 | 앞부분만 같거나(예: 기관 ID만 같음) 대소문자가 다른 행은 자기 행이 아니다 | [기획] 프로토타입 `x.lp===LPA.lp` |
| AC3 | R2 | 항상 | Home을 그린다 | 제목(h1)이 "Home"이고, 부제가 `<LPA.name> · approved LP · you see only your institution's offers and positions`이다. 부제는 기관의 승인 LP 상태(`lpList`의 `st`)와 관계없이 같은 고정 문구다 | [기획] 프로토타입 `vLpHome` `ph(...)`, 고정 문구는 [답변 Q3] |
| AC4 | R3 | 항상 | Home을 그린다 | USDC in wallet 칸의 이름이 "USDC in wallet", 값이 `lpBal`을 R11 형식으로 표시한 문자열이다 | [기획] 프로토타입 `lpStats` |
| AC5 | R3 | 항상 | Home을 그린다 | 보조 줄이 `<LPA.wallet> · debited only when a borrower takes your offer · Deposit / Withdraw`이고, "Deposit / Withdraw"는 링크다 | [기획] 프로토타입 `lpStats` |
| AC6 | R3 | "Deposit / Withdraw" 링크가 보인다 | 링크를 누르거나 키보드로 실행한다 | Wallet 화면(`lp_wallet`)으로 이동한다 | [기획] 프로토타입 `go('lp_wallet')` |
| AC7 | R4 | 자기 행 중 `order`가 있고 `order.st`가 "Open" 또는 "Partially Filled"인 행을 열린 오퍼로 본다 | Home을 그린다 | Open offers 칸의 값이 잔량 합계를 R11 형식으로 표시한 문자열이고, 보조 줄이 `USDC not yet taken · <N> open offer(s)`이다. 잔량 합계는 열린 오퍼마다 `order.tot − order.fill`을 더한 값이고, N은 열린 오퍼 건수다. 문구는 N과 관계없이 "open offer(s)"이다 | [기획] 화면 설명 B, 프로토타입 `lpOpen`, `lpStats`. 큰 값과 보조 줄 문구는 [답변 Q2] |
| AC8 | R4 | 자기 행의 `order`가 `null`이거나 `order.st`가 "Filled", "Cancelled", "Expired" 등 Open, Partially Filled가 아닌 값이다 | Home을 그린다 | 그 행은 열린 오퍼 건수와 잔량 합계에 들어가지 않는다 | [기획] 프로토타입 `lpOpen` |
| AC9 | R4 | 열린 오퍼의 만료일(`order.exp`)이 기준 시각보다 앞이지만 `order.st`가 Open 또는 Partially Filled다 | Home을 그린다 | 상태 값만으로 판정하므로 열린 오퍼에 들어간다 | [기획] 프로토타입 `lpOpen`(만료일을 보지 않음) |
| AC10 | R5 | 자기 행 중 `st`가 "Active"인 행 | Home을 그린다 | Positions (active) 칸의 값이 그 행들의 `sup` 합계, 보조 줄이 `USDC lent · <recv 합계> due at maturity`이다. `st`가 Active가 아닌 행(Matured, Repaid, `null`)은 들어가지 않는다 | [기획] 프로토타입 `lpStats` |
| AC11 | R6 | 자기 행 중 `st`가 "Matured"인 행 | Home을 그린다 | Claimable 칸의 값이 그 행들의 `recv` 합계, 보조 줄이 `USDC · <N> market(s)`로 시작한다(끝에 붙는 글자는 AC23). N은 그 행들이 속한 서로 다른 마켓 ID의 수다. `recv`가 0인 Matured 행의 마켓도 센다. 문구는 N과 관계없이 "market(s)"이다 | [기획] 프로토타입 `lpStats`, `recv` 0 행 포함은 [답변 Q4](3) |
| AC12 | R6, R12 | Matured 자기 행이 1건 이상 / 0건 | Home을 그린다 | 1건 이상이면 Claimable 값에 경고 색조(`web/styles.css`의 `--warn` 토큰 색, 라이트·다크 두 테마)가 적용되고, 0건이면 적용되지 않는다. `recv` 합계가 0이어도 행 수로 판정한다. 색조는 이 스펙이 더하는 새 CSS 규칙으로 적용한다 | [기획] 프로토타입 `cl.length?"t-warn":""`, 행 수 기준은 [답변 Q4](2), 기존 토큰 대응은 [답변 Q7](D27), [코드] web/styles.css `--warn`, 부품을 이 스펙이 더하는 것은 [답변 Q11](1) |
| AC13 | R7, R12 | Claimable 합계(AC11의 `recv` 합계)가 0보다 크다 | Home을 그린다 | 경고 배너 `Repayment is ready to claim in <N> market(s). It is not paid out automatically.`가 보이고, 같은 배너 요소 안에 작은 버튼 모양(`.btn.sm`)의 [Go to Positions]가 있다. N은 AC11과 같다(`recv` 0인 Matured 행의 마켓도 센다). 배너는 이 스펙이 더하는 버튼이 든 경고 배너 부품(IF5)으로 그리며, 경고 톤은 `--warn`, `--warn-bg` 토큰 색이다 | [기획] 화면 설명 C, 1단계 화면 `<banner> BUTTON: [Go to Positions] .btn.sm`, 프로토타입 `vLpHome`. 금액 기준은 [답변 Q4](1), N은 [답변 Q4](3), 배너 부품을 이 스펙이 더하는 것은 [답변 Q11](1), 기존 토큰 대응은 [답변 Q7](D27) |
| AC14 | R7 | Claimable 합계가 0이다(Matured 자기 행이 없거나, 있어도 `recv` 합계가 0) | Home을 그린다 | 수령 안내 배너와 [Go to Positions] 버튼이 없다 | [기획] 화면 설명 C "받을 수 있는 금액이 있으면" |
| AC15 | R7 | [Go to Positions]가 보인다 | 버튼을 누르거나 키보드로 실행한다 | Positions 화면(`lp_lending`)으로 이동한다 | [기획] 프로토타입 `go('lp_lending')` |
| AC16 | R8 | `lpList`에서 `inv`가 `LPA.inv`인 항목의 `st`가 "Approved"가 아니거나 그런 항목이 없다 | Home을 그린다 | 승인 해제 배너(`Your institution's LP approval was revoked …`)가 없고, 화면의 나머지 요소(부제 포함)는 `st`가 "Approved"일 때와 같다 | [기획] 화면 설명 머리 "1단계 화면에 없는 요소는 2단계다", 공통 문서 2장, [답변 Q5], 부제는 [답변 Q3] |
| AC17 | R9 | 항상 | Home을 그린다 | 제목이 "Shortcuts"인 카드에 버튼이 [Post or manage offers], [Positions and claims], [Deposit or withdraw] 순서로 있고, [Post or manage offers]만 주 버튼 모양이다. 버튼 아래 안내 문구 `Offers are posted from the Offers menu. Borrowers only take offers; approved LPs and Earn vaults only post them.`가 보인다 | [기획] 1단계 화면, 프로토타입 `vLpHome` |
| AC18 | R9 | Shortcuts 버튼이 보인다 | 각 버튼을 누르거나 키보드로 실행한다 | [Post or manage offers]는 `lp_offers`, [Positions and claims]는 `lp_lending`, [Deposit or withdraw]는 `lp_wallet` 화면으로 이동한다 | [기획] 프로토타입 `go(...)` |
| AC19 | R1, R2, R7, R9 | 항상 | Home을 그린다 | 요소가 화면 머리 → 요약 4칸 → 수령 안내 배너(있을 때) → Shortcuts 카드 순서로 놓인다 | [기획] 1단계 화면, 프로토타입 `vLpHome` |
| AC20 | R10 | 같은 데이터 | 요약 4칸 부품을 Home에서 그릴 때와 단독으로 호출할 때를 비교한다 | 두 결과의 4칸 HTML이 같다. Home은 이 부품의 결과를 그대로 넣는다 | [기획] 이번 범위 "같은 내용으로 쓴다" |
| AC21 | R11 | 4칸의 금액 값(값과 보조 줄의 금액) | 표시한다 | 소수점 없이 en-US 천 단위 쉼표로 표시한다. 소수가 있으면 정확한 합계 값을 소수 첫째 자리에서 반올림하고 .5는 0에서 먼 쪽으로 올린다. 건수와 마켓 수(Open offers 보조 줄의 건수, Claimable 보조 줄과 수령 안내 배너의 마켓 수)도 소수점 없이 en-US 천 단위 쉼표로 표시한다(1,000 이상이면 쉼표가 붙는다) | [기획] 프로토타입 `fmt(…,0)`, [코드] web/lib/format.js. 정확한 합계에 한 번 반올림은 [답변 Q8](D4), 건수·마켓 수의 쉼표는 [답변 Q13] |
| AC22 | R11 | 합계에 들어가는 금액(`sup`, `recv`, `order.tot`, `order.fill`)에 소수가 있다(소수 6자리 이내) | 4칸의 합계를 계산한다 | 합계는 USDC 최소 단위(소수 6자리) 정수(JavaScript Number)로 계산한 정확한 값이며, 더하는 순서나 행의 배치 순서를 바꿔도 표시 결과가 같다. 반올림은 표시할 때 한 번만 한다(행마다 반올림한 뒤 더하지 않는다). 부동소수로 USDC 값을 그대로 더한 결과나 행마다 반올림한 결과와 다를 때는 정확한 합계를 따른다 | [답변 Q8](D4), Number는 [답변 Q11](3) |
| AC23 | R6 | Matured 자기 행이 1건 이상 / 0건 | Home을 그린다 | 1건 이상이면 Claimable 칸 보조 줄이 `USDC · <N> market(s) · ready to claim`이다(AC11 문구 끝에 ` · ready to claim`을 더함). 0건이면 보조 줄은 `USDC · <N> market(s)`이고 ` · ready to claim`이 없다. `recv` 합계가 0이어도 행 수로 판정한다(AC12와 같은 조건) | [답변 Q9](D35), 내용·위치·조건은 [답변 Q10] |
| AC24 | R12 | 이 스펙의 변경 전후 | `web/views/components.ts`에 이미 있던 함수(`banner()` 등)를 같은 인자로 호출하고, `web/styles.css`에 이미 있던 규칙을 비교한다 | 기존 함수와 기존 규칙을 바꾸거나 지우지 않는다. 이미 있던 함수의 반환 문자열이 변경 전과 같고, 이미 있던 CSS 규칙의 선택자와 선언이 모두 남아 있으며 바뀌지 않았다. 새 부품이 이미 있던 규칙(`.stats`, `.stat`, `.stat .v`, `.stat .x`, `.banner.warn`, `.btn.sm` 등)의 class를 쓰는 것은 이 AC에 어긋나지 않는다 | [답변 Q11](1), 뜻은 [답변 Q12](2) |
| AC25 | R4 | 자기 행의 열린 오퍼가 0건 이상 | IF1 `lpUnf(data, lpa)`를 호출한다 | 반환값은 USDC 단위의 Number다. 값은 AC7 잔량 합계를 최소 단위 정수로 구한 뒤 1e6으로 나눈 값이다(최소 단위 정수를 그대로 돌려주지 않는다) | [답변 Q11](3) |
| AC26 | R6 | Matured 자기 행이 1건 이상 | Home을 그린다 | Claimable 보조 줄 끝의 ` · ready to claim` 글자는 보조 줄의 다른 글자와 같은 색(보조 줄 기본색)이다. 이 글자에 경고 색조(`--warn`)나 다른 색을 따로 적용하지 않는다 | [답변 Q12](4) |
| AC27 | R3, R12 | 요약 칸 부품(IF5 `stat`)에 보조 줄을 넘긴다 | 요약 4칸을 그린다 | `stat`의 `sub`는 HTML로 받아 그대로 넣는다("Deposit / Withdraw" 링크가 링크로 그려진다). `sub` 안의 데이터 글자(`LPA.wallet` 등)는 부르는 쪽(`lpStats`)이 `esc()`를 거쳐 넣으므로, `LPA.wallet`에 HTML 특수 문자가 있으면 글자 그대로 보이고 HTML로 해석되지 않는다 | [답변 Q12](3) |
| AC28 | R12 | 버튼이 든 배너 부품(IF5 `bannerWithAction`)을 부른다 | 배너를 그린다 | `tone`은 기존 `banner()`와 같은 범위(`ok`, `neu`, `warn`, `bad`)의 값을 받는다 | [답변 Q12](3), 범위는 [코드] web/views/components.ts `banner(text, tone: Exclude<Tone, 'info'>)` |
| AC29 | R3, R7, R9 | 항상(배너는 보일 때) | Home을 그린다 | "Deposit / Withdraw"는 `href`가 `#/lp_wallet`인 링크(`a`)이고 브라우저 주소 변경(기존 `hashchange` 처리)으로 이동한다. [Go to Positions]와 Shortcuts 버튼 3개는 `button type="button"`이고 `data-nav` 속성에 이동할 화면 키([Go to Positions] `lp_lending`, [Post or manage offers] `lp_offers`, [Positions and claims] `lp_lending`, [Deposit or withdraw] `lp_wallet`)가 있어 기존 `data-nav` 처리로 이동한다 | [답변 Q14], [코드] web/views/lp-stats.ts, web/views/lp-home.ts, web/app.ts |
| AC30 | R7, R12 | 수령 안내 배너가 보인다 / "Deposit / Withdraw" 링크가 보인다 | Home을 라이트·다크 두 테마에서 그린다 | 배너 안 [Go to Positions]의 글자색은 `--ink` 토큰 색이다(`--warn`이 아니다). "Deposit / Withdraw" 링크는 보조 줄의 글자색을 그대로 이어받고 밑줄이 있다 | [답변 Q15], [코드] web/styles.css `.banner-act .btn:not(.p)`, `.lp-stats .x a` |
| AC31 | R12 | 버튼이 든 배너 부품(IF5 `bannerWithAction(text, tone, actionHtml)`)을 부른다 | 배너를 그린다 | 바깥 요소 하나의 class가 `banner <tone> banner-act`이고, 그 안에 `esc()`를 거친 `text`를 담은 `span class="banner-text"`, 공백 하나, `actionHtml`이 이 순서로 들어 있다 | [답변 Q16], [코드] web/views/components.ts |
| AC32 | R12 | 요약 칸 부품(IF5 `stat(label, value, sub, o)`)을 부른다 | 요약 칸을 그린다 | `o`를 생략하면 `o.warn`이 거짓일 때와 같아 값 강조(`t-warn`)가 없다. `sub`는 필수 글자 인자라 생략하면 타입체크(`npm run typecheck`)가 거부한다 | [답변 Q17](1)(2), [코드] web/views/components.ts `stat` |
| AC33 | R12 | 버튼이 든 배너 부품(IF5 `bannerWithAction`)을 부른다 | 배너를 그린다 | `actionHtml`이 빈 문자열이면 AC31 구조에서 `actionHtml` 자리가 비어 버튼 없이 배너 글자만 보인다. `tone`에 `ok`, `neu`, `warn`, `bad` 밖의 값을 넘기면 타입체크(`npm run typecheck`)가 거부한다 | [답변 Q17](3)(4), [코드] web/views/components.ts `bannerWithAction(text, tone: Exclude<Tone, 'info'>, actionHtml)` |

### 4.1 예시

입력이 "예시 데이터"인 행은 `web/data/sample.js`의 `SAMPLE`, `LPA`를 그대로 쓴다. "예시 데이터 + 변경"은 적힌 부분만 바꾼다.

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | 예시 데이터 | USDC in wallet 값 "420,000", 보조 줄 "0x5c3d…71a0 · debited only when a borrower takes your offer · Deposit / Withdraw" | AC4, AC5 |
| EX2 | 예시 데이터(자기 행: MKT-1209의 ORD-2101 Filled, ORD-2207 Partially Filled 500,000/200,000, ORD-2195 Cancelled, MKT-1031의 ORD-2040 Filled) | Open offers 값 "300,000", 보조 줄 "USDC not yet taken · 1 open offer(s)" | AC7, AC8 |
| EX3 | 예시 데이터 | Positions (active) 값 "1,700,000"(1,500,000 + 200,000), 보조 줄 "USDC lent · 1,717,920 due at maturity"(1,515,820 + 202,100) | AC10 |
| EX4 | 예시 데이터 | Claimable 값 "302,450", 보조 줄 "USDC · 1 market(s) · ready to claim", 경고 색조 적용 | AC11, AC12, AC23 |
| EX5 | 예시 데이터 | 수령 안내 배너 "Repayment is ready to claim in 1 market(s). It is not paid out automatically."와 그 안의 [Go to Positions]가 보이고, 승인 해제 배너는 없다 | AC13, AC16 |
| EX6 | 예시 데이터 + `lps`에서 `lp`가 "INV-L001 · Institution A"인 행을 모두 뺌 | Open offers "0" / "USDC not yet taken · 0 open offer(s)", Positions (active) "0" / "USDC lent · 0 due at maturity", Claimable "0" / "USDC · 0 market(s)"(" · ready to claim" 없음), 경고 색조 없음, 수령 안내 배너 없음. USDC in wallet은 "420,000" 그대로 | AC7, AC10, AC11, AC12, AC14, AC23 |
| EX7 | 예시 데이터 + MKT-1120에 자기 행 2건 추가(`st` "Matured", `recv` 100,000과 50,000, `order` null) | Claimable "452,450", 보조 줄 "USDC · 2 market(s) · ready to claim", 배너 "Repayment is ready to claim in 2 market(s). It is not paid out automatically." | AC11, AC13, AC23 |
| EX8 | 예시 데이터 + MKT-1031에 Institution C 행 추가(`lp` "INV-L003 · Institution C", `st` "Matured", `recv` 999,999) | Claimable "302,450", "USDC · 1 market(s) · ready to claim" 그대로 | AC1 |
| EX9 | 예시 데이터 + MKT-T1231에 `lp` "INV-L001" 행 추가(`order` {st "Open", tot 400,000, fill 0}, `st` null) | 앞부분만 같으므로 자기 행이 아니다. Open offers "300,000", "USDC not yet taken · 1 open offer(s)" 그대로 | AC2 |
| EX10 | 예시 데이터 + MKT-T1231에 자기 행 추가(`order` {st "Open", tot 400,000, fill 0, exp "11-01"}, `sup` 0, `recv` 0, `st` null) | Open offers "700,000", "USDC not yet taken · 2 open offer(s)" | AC7, AC9 |
| EX11 | 예시 데이터 + `lpList`의 INV-L001 `st`를 "Revoked"로 바꿈 / INV-L001 항목을 뺌 | 두 경우 모두 승인 해제 배너가 없고, 화면은 EX1~EX5와 같다(요약 4칸 → 수령 안내 배너 → Shortcuts) | AC16, AC19 |
| EX12 | 예시 데이터 + `lpBal` 1234.5 / 1234.4 | USDC in wallet 값 "1,235" / "1,234" | AC21 |
| EX13 | 예시 데이터 + `st`가 "Matured"인 자기 행의 `recv`를 모두 0으로 바꿈 | Claimable 값 "0", 보조 줄 "USDC · 1 market(s) · ready to claim", 경고 색조 적용(Matured 행 1건 이상), 수령 안내 배너와 [Go to Positions] 없음 | AC11, AC12, AC14, AC23 |
| EX14 | 예시 데이터 + MKT-1120에 자기 행 3건 추가(`st` "Matured", `recv` 0.7, 0.1, 0.7, `order` null) | 정확한 합계 302,451.5를 표시할 때 한 번 반올림해 Claimable "302,452", 보조 줄 "USDC · 2 market(s) · ready to claim". 세 행의 순서를 바꿔도 같다 | AC21, AC22, AC23 |
| EX15 | 예시 데이터 + MKT-1031의 Matured 자기 행 `recv`를 0으로 바꾸고, MKT-1120에 자기 행 3건을 이 순서로 추가(`st` "Matured", `recv` 0.6, 0.7, 0.2, `order` null) / 같은 3건을 0.2, 0.6, 0.7 순서로 추가 | 두 경우 모두 정확한 합계 1.5를 한 번 반올림해 Claimable "2", 보조 줄 "USDC · 2 market(s) · ready to claim", 배너 "Repayment is ready to claim in 2 market(s). It is not paid out automatically."가 보인다. (부동소수로 0 + 0.6 + 0.7 + 0.2 순서로 더하면 1.4999999999999998이 되어 "1"로 보이므로 그런 구현은 이 예시를 통과하지 못한다) | AC13, AC21, AC22 |
| EX16 | 예시 데이터 + MKT-1031의 Matured 자기 행 `recv`를 0으로 바꾸고, MKT-1120에 자기 행 2건 추가(`st` "Matured", `recv` 0.3, 0.3, `order` null) | 정확한 합계 0.6을 한 번 반올림해 Claimable "1", 보조 줄 "USDC · 2 market(s) · ready to claim", 합계가 0보다 크므로 배너 "Repayment is ready to claim in 2 market(s). It is not paid out automatically."가 보인다. (행마다 반올림한 뒤 더하면 0 + 0 = "0"이 되므로 그런 구현은 이 예시를 통과하지 못한다) | AC13, AC21, AC22 |
| EX17 | 예시 데이터 / 예시 데이터 + MKT-T1231의 기존 행 뒤에 자기 행 3건을 이 순서로 추가(`order` {st "Open", tot 0.6 · 0.6 · 0.3, fill 0}, `sup` 0, `recv` 0, `st` null) | `lpUnf` 반환값 300000 / 300001.5(USDC 단위 Number). 뒤의 경우 Open offers 값 "300,002", 보조 줄 "USDC not yet taken · 4 open offer(s)". (데이터 순서대로 ORD-2207 잔량 300,000에 0.6, 0.6, 0.3을 부동소수로 더하면 300001.49999999994가 되어 `lpUnf`가 300001.5가 아니고 Open offers가 "300,001"로 보이므로 그런 구현은 이 예시를 통과하지 못한다) | AC7, AC22, AC25 |
| EX18 | 예시 데이터 + MKT-T1231에 자기 행 999건 추가(`order` {st "Open", tot 1, fill 0}, `sup` 0, `recv` 0, `st` null) + 예시 데이터에 없는 새 마켓 ID 999개에 마켓마다 자기 행 1건 추가(`st` "Matured", `recv` 1, `order` null) | Open offers "300,999", 보조 줄 "USDC not yet taken · 1,000 open offer(s)". Claimable "303,449", 보조 줄 "USDC · 1,000 market(s) · ready to claim". 배너 "Repayment is ready to claim in 1,000 market(s). It is not paid out automatically." | AC7, AC11, AC13, AC21 |

## 5. 인터페이스·데이터 변경

API, DB 스키마, 이벤트, 컨트랙트 함수 변경은 없다. 예시 데이터에 필드를 더하지 않는다.

### 5.1 입력 계약

- 보장하는 곳: 앞단이 검증한다. 형식 검증 위치는 `web/data/` 모듈 경계(나중에 백엔드 응답 스키마 검증)이고, Home과 요약 4칸 부품은 공통 문서 7장 형식에 맞는 입력만 받는다. 형식 이탈 입력의 처리는 이 스펙의 범위 밖이다 [답변 Q1](D2)
- 값 범위도 앞단이 보장한다. 금액(`lpBal`, `sup`, `recv`, `order.tot`, `order.fill`)은 0 이상이고 `order.fill ≤ order.tot`이다. 이를 벗어난 입력(음수 금액, `fill > tot`)은 계약 밖이며, 그때의 표시는 이 스펙이 정하지 않는다 [답변 Q11](2)
- 계약 안의 금액 합계는 최소 단위로 `Number.MAX_SAFE_INTEGER`를 넘지 않는다 [답변 Q11](3)
- 형식 안에서 들어올 수 있고 이 스펙이 다루는 경우
  - `lps`에 자기 행이 하나도 없음, 또는 마켓 목록이 빈 배열(EX6)
  - 자기 행의 `order`가 `null`(오퍼 없이 공급만 있는 행, AC8)
  - 금액(`lpBal`, `sup`, `recv`, `tot`, `fill`)에 소수가 있음(소수 6자리 이내, AC21, AC22) [답변 Q8](D4)

### 5.2 사용하는 데이터와 제공하는 부품

사용하는 데이터(필드 이름은 공통 문서 7장 그대로)

| 항목 | 쓰는 필드 |
|---|---|
| `SAMPLE.lps` | 키(마켓 ID), 행의 `lp`, `order`(`st`, `tot`, `fill`), `sup`, `recv`, `st` |
| `SAMPLE.lpBal` | 값 그대로 |
| `LPA` | `lp`, `name`, `wallet` |

`SAMPLE.lpList`와 `LPA.inv`는 승인 해제 배너(R8, 2단계)에만 쓰이므로 쓰지 않는다 [답변 Q5].

화면 키 `lp_home`, `lp_offers`, `lp_lending`, `lp_wallet`과 그 주소, 이동 방법은 FND-001이 제공한다. 이 스펙의 컨트롤은 그중 "Deposit / Withdraw"는 주소 링크(`#/lp_wallet`, 기존 `hashchange` 처리)를, 버튼은 기존 `data-nav` 속성을 쓴다(AC29) [답변 Q14].

요약 칸, 요약 값의 경고 강조, 버튼이 든 경고 배너의 화면 부품은 이 스펙이 새 함수로 더하고, 스타일은 이미 있는 규칙(`.stats`, `.stat`, `.stat .v`, `.stat .x`, `.banner.warn`, `.btn.sm` 등)을 그대로 쓰며 없는 규칙(요약 값 경고 강조 등)만 새 CSS 규칙으로 더한다(IF5) [답변 Q12](2). 이미 있는 `web/views/components.ts`의 함수(`banner()` 등)와 `web/styles.css`의 규칙은 바꾸거나 지우지 않는다 [답변 Q11](1). 색은 기존 토큰(`--warn`, `--warn-bg`)에 대응시키고, 대응시킬 수 없는 색이 생기면 새 토큰을 라이트·다크 둘 다 더한다 [답변 Q7](D27).

제공하는 부품(다른 스펙이 쓴다)

| ID | 항목 | 내용 | 근거 |
|---|---|---|---|
| IF1 | 자기 행 계산 모듈 | `web/lib/lp.ts`에 `myLp(data, lpa)`(자기 행 목록, 각 행에 마켓 ID `mid` 포함), `lpOpen(order)`(열린 오퍼 판정), `lpUnf(data, lpa)`(열린 오퍼 잔량 합계. USDC 단위 Number로, 최소 단위 정수 합계를 1e6으로 나눈 값, AC25)를 둔다. DOM에 의존하지 않는다. 이 모듈은 LPC-001이 제공한다. `lpUnf`는 LPC-006의 잔액 부족 표시와 LPC-007의 출금 경고도 쓴다. FND-001의 Positions 메뉴 배지는 자기 AC15 계산을 그대로 두며, 규칙이 같아 결과도 같다 | [답변 Q18] 이름과 위치. 제공 스펙은 [답변 Q6]. 계산 규칙은 [기획] 공통 문서 8장 `myLp`, `lpOpen`, `lpUnf`. `lpUnf` 반환 단위와 타입은 [답변 Q11](3) |
| IF2 | 요약 4칸 부품 | `web/views/lp-stats.ts`의 `lpStats(data, lpa)`가 4칸 HTML 문자열을 돌려준다(R10). 요약 칸, 값 강조의 화면 부품과 스타일은 IF5를 쓴다. 보조 줄 HTML 안의 데이터 글자(`LPA.wallet` 등)는 `esc()`를 거쳐 넣는다(AC27) | [답변 Q18] 이름과 위치. 부품 소유는 [답변 Q11](1), 보조 줄 글자 처리는 [답변 Q12](3) |
| IF3 | Home 화면 함수 | `web/views/lp-home.ts`의 `lpHome(data, lpa)`가 Home HTML 문자열을 돌려준다. FND-001의 화면 등록 방식(`registerView('lp_home', …)`)으로 `lp_home`에 연결한다 | [답변 Q18] 이름과 위치 |
| IF4 | 컨트롤 id | "Deposit / Withdraw" 링크 `lp-stat-wallet-link`, [Go to Positions] `lp-home-go-positions`, Shortcuts 버튼 `lp-home-sc-offers`, `lp-home-sc-positions`, `lp-home-sc-wallet` | [답변 Q18] |
| IF5 | 공통 화면 부품(새로 더함) | `web/views/components.ts`에 새 함수로 요약 칸 `stat(label, value, sub, o)`(값 경고 강조 여부를 받음)과 버튼이 든 배너 `bannerWithAction(text, tone, actionHtml)`을 더하고, `web/styles.css`에 요약 값 경고 강조 규칙(`.stat .v.t-warn`)을 새로 더한다. 그 밖에 새로 더하는 규칙은 `.banner-act`(배너 글자 줄바꿈), `.banner-act .btn`(배너 안 버튼 간격·정렬), `.banner-act .btn:not(.p)`(배너 안 버튼 글자색 `--ink`, AC30), `.lp-stats .x a`(링크 색 이어받기, 밑줄, AC30), `.lp-stats .x`(보조 줄 줄바꿈), `.lp-sc .row`, `.lp-sc .muted`(Shortcuts 버튼 줄 배치, 안내 문구 줄바꿈)다 [답변 Q15]. `bannerWithAction`의 반환 HTML 구조는 AC31이다 [답변 Q16]. 인자 생략·빈 값 동작은 AC32, AC33이다 [답변 Q17]. 이미 있는 규칙(`.stats`, `.stat`, `.stat .v`, `.stat .x`, `.banner.warn`, `.btn.sm` 등)은 그대로 쓴다. `stat`의 `label`, `value`와 `bannerWithAction`의 `text`는 글자 인자로 `esc()`를 거친다. `stat`의 `sub`와 `bannerWithAction`의 `actionHtml`은 HTML 인자이고, 그 안의 데이터 글자는 부르는 쪽이 `esc()`를 거쳐 넣는다(AC27). `bannerWithAction`의 `tone`은 기존 `banner()`와 같은 범위다(AC28). 이미 있는 함수와 규칙은 바꾸거나 지우지 않는다(AC24). 뒤의 LPC 화면(LPC-002, LPC-005 등)이 같이 쓴다 | [답변 Q18] 함수 이름, 인자, 선택자, 위치. 이 스펙이 새로 더하고 기존 것을 바꾸지 않는 것은 [답변 Q11](1). 기존 규칙을 그대로 쓰는 것은 [답변 Q12](2), `sub`가 HTML이고 `tone`이 `banner()`와 같은 범위인 것은 [답변 Q12](3) |

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 |
|---|---|
| 로그인 기관의 자기 행이 없다 | 건수와 금액을 0으로 표시하고 수령 안내 배너를 보이지 않는다(EX6). [기획] 프로토타입 `lpStats` |
| 자기 행의 `order`가 `null`이다 | 열린 오퍼 계산에서 빼고, `st`에 따라 Positions (active) 또는 Claimable에는 들어간다. [기획] 프로토타입 `lpOpen` |
| `lps`에 다른 기관 행이 있다 | 계산과 표시에서 뺀다(AC1, EX8). [기획] 화면 설명 A |
| 로그인 기관의 승인 LP 상태가 Revoked이거나 `lpList`에 항목이 없다 | 승인 해제 배너를 그리지 않고 나머지는 같게 그린다(AC16, EX11). [기획] 화면 설명 머리 "1단계 화면에 없는 요소는 2단계다" |
| Matured 자기 행이 있지만 `recv` 합계가 0이다 | Claimable "0"에 경고 색조와 보조 줄 끝 글자 ` · ready to claim`(AC23)은 적용하고, 보조 줄의 마켓 수는 그 행의 마켓을 세며, 수령 안내 배너는 보이지 않는다(AC12, AC14, EX13). [기획] 화면 설명 C, 프로토타입 `lpStats`, [답변 Q4](2)(3), [답변 Q9], [답변 Q10] |
| 형식 이탈 입력(필드 누락, 숫자가 아닌 금액, 소수 6자리 초과 등) | 앞단(`web/data/` 모듈 경계)이 검증하므로 이 스펙의 범위 밖이다. [답변 Q1](D2) |
| 값 범위 밖 입력(음수 금액, `order.fill > order.tot`, 최소 단위 합계가 `Number.MAX_SAFE_INTEGER` 초과) | 입력 계약 밖이다(5.1). `web/data/`가 보장하며, 그때의 표시는 이 스펙이 정하지 않는다. [답변 Q11](2)(3) |
| `LPA.name`, `LPA.wallet`에 HTML 특수 문자가 있다 | `esc()`를 거쳐 글자 그대로 보이고 HTML로 해석되지 않는다. 보조 줄(`sub`)은 HTML 인자이므로 `LPA.wallet`은 `lpStats`가 `esc()`를 거쳐 넣는다(AC27). [코드] CLAUDE.md 화면 규칙, [답변 Q12](3) |
| IF5 부품에 인자를 생략하거나 빈 값을 넘긴다 | `stat`의 `o` 생략은 값 강조 없음, `sub` 생략과 `bannerWithAction`의 범위 밖 `tone`은 타입체크가 거부, 빈 `actionHtml`은 버튼 없는 배너(AC32, AC33). [답변 Q17] |
| `lp` 역할이 아닌 사용자가 `lp_home`에 들어온다 | FND-001이 정한 역할별 접근 규칙을 따른다. 이 스펙은 정하지 않는다 |
| 이동할 화면(`lp_offers`, `lp_lending`, `lp_wallet`)이 아직 구현되지 않았다 | FND-001이 정한 미구현 화면 처리를 따른다. 버튼과 링크는 그대로 해당 화면 키로 이동한다 |
| 같은 바로가기 버튼을 여러 번 누른다 | Home은 조회 전용이라 데이터가 바뀌지 않는다. 매번 같은 화면으로 이동할 뿐이다 |
| 외부 호출 실패 | Home은 외부 호출을 하지 않는다(데이터는 `web/data/sample.js`). 백엔드 응답 실패 처리는 이번 범위 밖이다 |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 입력 계약: Home이 받는 데이터(`lps`, `lpBal`, `lpList`, `LPA`)의 형식은 누가 보장하는가? (가) 앞단(나중의 백엔드 응답 검증, 또는 FND-001의 데이터 로딩)이 공통 문서 7장 형식을 검증하고 이 화면은 형식이 맞는 입력만 받는다. (나) 이 화면이 처리한다 — 예: 숫자로 읽을 수 없는 금액은 `—`로 표시하고 합계에서 뺀다. 어느 쪽인가? | (가) 앞단이 보장한다. 형식 검증 위치는 web/data/ 모듈 경계(나중에 백엔드 응답 스키마 검증)로 하고, 화면은 형식이 맞는 입력만 받는다. 화면 스펙에서 형식 이탈 처리는 범위 밖이다. (공통 결정 D2, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: 5.1, 6장) |
| Q2 | Open offers 칸의 큰 값: 화면 설명 B는 "열린 오퍼 = 아직 받아가지 않은 잔량 합계"이고, 1단계 화면·프로토타입은 큰 값이 건수(`1`), 보조 줄이 잔량 합계("300,000 USDC not yet taken")다. 프로토타입대로 건수를 큰 값으로 두는가, 잔량 합계를 큰 값으로 두는가? 후자라면 보조 줄 문구도 정해 달라 — D1에서 정한 부분(큰 값 선택(보조 줄 문구는 남는다)): 범위(그 요소가 1단계에 있는지)는 공통 문서 2장(1단계 화면에 없는 요소는 2단계)을 따른다. 1단계에 있는 요소의 동작·값이 본문과 프로토타입에서 다르면 본문을 따른다. | 보조 줄은 `USDC not yet taken · <N> open offer(s)`로 쓴다(N은 열린 오퍼 건수, 큰 값은 잔량 합계). (테스트 판단: Claude) (반영: AC7, EX2, EX6, EX9, EX10, 0장) |
| Q3 | 부제 `<기관 이름> · approved LP · you see only …`의 "approved LP"는 프로토타입에서 고정 문구다. 기관이 Revoked일 때도 부제를 그대로 두는가, 바꾸는가(바꾼다면 문구)? Q5 답이 "2단계가 맞다"이면 이 질문은 필요 없다 | 부제는 고정 문구 그대로 둔다. 승인 해제 상태 표시는 Q5에 따라 2단계다. (테스트 판단: Claude) (반영: AC3, AC16, 0장) |
| Q4 | 수령 안내 배너의 조건: 화면 설명 C는 "받을 수 있는 금액이 있으면 배너 → Positions"이고, 프로토타입 `vLpHome`은 Matured 자기 행이 1건 이상이면(`cl.length`) 배너를 보인다. 스펙은 본문 우선 규칙에 따라 "Claimable 합계 > 0"으로 썼다(R7, AC13, AC14). `recv` 0인 Matured 행만 있을 때 결과가 다르다(EX13). (1) 금액 기준이 맞는가? (2) Claimable 값의 경고 색조(AC12)는 본문이 정하지 않아 프로토타입대로 행 수 기준인데, 이것도 금액 기준으로 맞추는가? (3) 배너의 "N market(s)"는 `recv` 0인 Matured 행의 마켓도 세는가(지금 AC11은 모두 셈)? — D1에서 정한 부분((1)): 범위(그 요소가 1단계에 있는지)는 공통 문서 2장(1단계 화면에 없는 요소는 2단계)을 따른다. 1단계에 있는 요소의 동작·값이 본문과 프로토타입에서 다르면 본문을 따른다. | (2) 경고 색조는 프로토타입대로 Matured 자기 행 수 기준으로 둔다. (3) N은 프로토타입과 FND-001 메뉴 배지와 같게 `recv` 0인 행의 마켓도 센다. (테스트 판단: Claude) (반영: R7, AC11, AC12, AC13, 6장, 0장. (1)은 D1 본문 우선으로 금액 기준 확정) |
| Q5 | 승인 해제 배너(`Your institution's LP approval was revoked — new offers are off. …`): 프로토타입 `vLpHome`에는 `AC()`, `p2`, `T2` 표시 없이 있지만, 1단계 화면에는 없다(예시 데이터의 INV-L001이 Approved라 그려지지 않았을 수 있음). 스펙은 기획 문서의 "1단계 화면에 없는 요소는 2단계다"에 따라 그리지 않는 것으로 썼다(R8, AC16). 2단계가 맞는가? 1단계라면 조건(`lpList`에서 `inv`가 `LPA.inv`인 항목의 `st`가 Approved가 아니거나 항목이 없음), 위치(요약 4칸과 수령 안내 배너 사이)를 프로토타입대로 하는가? — D1에서 정한 부분(2단계 여부): 범위(그 요소가 1단계에 있는지)는 공통 문서 2장(1단계 화면에 없는 요소는 2단계)을 따른다. 1단계에 있는 요소의 동작·값이 본문과 프로토타입에서 다르면 본문을 따른다. | 2단계가 맞다(1단계 화면에 없음). 1단계에서는 승인 해제 배너를 그리지 않고 조건·위치도 정하지 않는다. (테스트 판단: Claude) (반영: R8, AC16, 5.2, 0장) |
| Q6 | `myLp`, `lpOpen`, `lpUnf`(공통 문서 8장 "여러 화면이 함께 쓰는 계산")를 어느 스펙이 제공하는가? FND-001의 LP Console 메뉴 배지(Positions 수령 가능 마켓 수, fnd-common-shell.md `render`)도 `myLp`를 쓰고, FND-001이 LPC-001보다 먼저 구현된다. 공통 문서 3장 경계는 화면 틀, 메뉴, 화면 주소, 공통 부품, 감사 기록 함수만 FND-001에 맡겨 공통 계산의 소유는 정하지 않았다. (가) FND-001이 제공하고 LPC-001은 가져다 쓴다(IF1이 빠짐) (나) LPC-001이 제공한다(IF1 그대로, FND-001 메뉴 배지는 LPC-001 뒤로 미루거나 따로 셈) (다) 각자 정의(메뉴 배지와 Claimable의 마켓 수 규칙이 달라질 수 있음) | (나) LPC-001이 IF1(`myLp`, `lpOpen`, `lpUnf`)을 제공한다. FND-001 메뉴 배지는 자기 AC15 계산을 그대로 두며 규칙이 같아 결과도 같다. (테스트 판단: Claude) (반영: IF1, 0장) |
| Q7 | 요약 칸(`stats`, `stat`), 배너(`banner warn`, `banner bad`), 값 강조(`t-warn`)의 화면 부품과 스타일을 어느 스펙이 만드는가? FND-001의 공통 부품 목록(페이지 머리, 탭, 표, 필터 입력, 배지, 모달, 토스트, 사유 입력 모달)에 없고 `web/styles.css`에도 없다. FND-001의 사유 입력 모달도 `banner warn`을 쓴다. (가) FND-001 공통 부품 (나) LPC-001이 만들고 Offers, Positions, Wallet 화면이 같이 쓴다 | (가) FND-001 공통 부품·토큰으로 추가한다. 기존 토큰에 대응시킬 수 있으면 대응시키고, 없으면 새 토큰을 라이트·다크 둘 다 더한다. (공통 결정 D27, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: 2장 제외, AC12, AC13, 5.2, IF2, 0장) (Q11 답변으로 일부 철회) |
| Q8 | 소수가 있는 금액(5.1)의 합계를 부동소수로 더하는가, 정수 단위(예: 센트)로 바꿔 더하는가? 부동소수면 더하는 순서에 따라 합이 미세하게 달라지고, 합이 x.5 근처면 표시(AC21)가 1 달라질 수 있다 | B22를 API가 없는 화면 계산에도 적용한다. (다) 금액은 USDC 최소 단위(소수 6자리) 정수로 계산하고, 비율 경계는 곱셈으로 바꿔 정수끼리 비교한다(예: debt×100 ≥ value×LLTV). 반올림은 표시할 때 한 번만 한다. (공통 결정 D4, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R11, AC21, AC22, EX14, 5.1. 비율 경계 문장은 이 화면에 비율 비교가 없어 반영할 곳 없음) |
| Q9 | Claimable 값의 경고 색조(AC12)는 색만으로 상태를 나타낸다. CLAUDE.md의 "색만으로 상태를 구분하지 않고 글자나 배지를 함께 쓴다"를 수령 안내 배너 문구로 충족한 것으로 보는가(그대로), 칸 안에 글자나 배지를 더하는가(1단계 화면에 없는 요소가 생김)? Q4에서 배너가 금액 기준이면 `recv` 0인 Matured 행만 있을 때는 배너 없이 색조만 남는다 | (a) 글자나 배지를 더한다. 선택 행은 막대+배경과 aria-selected로 보인다. (공통 결정 D35, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R6, AC23, 6장, 0장. 글자 내용은 Q10. 둘째 문장은 이 화면에 선택 행이 없어 반영할 곳 없음) |
| Q10 | Q9 답(D35)에 따라 Claimable 칸에 경고 색조와 함께 글자나 배지를 더한다(AC23). 무엇을 어디에 보이는가? 예: (가) 값 옆에 warn 톤 배지 "Ready to claim" (나) 보조 줄 끝에 글자 " · ready to claim" 추가 (다) 다른 문구·위치. 1단계 화면과 프로토타입에는 이 요소가 없다. 같은 4칸을 Offers, Positions 화면도 쓴다(R10)  | (나) Claimable 칸 보조 줄 끝에 " · ready to claim" 글자를 더한다. 경고 색조가 붙는 조건(AC12, Matured 자기 행 1건 이상)과 같은 조건에서만 보인다. (테스트 판단: Claude) (반영: R6, AC11, AC23, EX4, EX6, EX7, EX8, EX13, EX14, 6장, 0장) |
| Q11 | (검토 spec-review.md 4-2 · 4-3, spec-review-2.md 4-2 · 4-3 · 4-4 · 4-5에서 생김) (1) AC12 · AC13 · IF2가 기대는 요약 칸, 경고 강조, 버튼이 든 배너 부품이 FND-001 스펙과 코드에 없다. 누가 만드는가? (2) 음수 금액과 fill > tot는 입력 계약 안인가? (3) AC22 최소 단위 정수 계산은 Number인가 BigInt인가, IF1 `lpUnf`는 어떤 단위 · 타입을 돌려주는가? | (1) 이 스펙이 만든다. 완료된 FND-001의 기존 부품(`banner()` 등)과 동작은 바꾸지 않고, 요약 칸 · 경고 강조 · 버튼이 든 배너는 새 함수와 새 CSS 규칙으로 더한다(뒤의 LPC 화면이 같이 쓴다). (2) 계약 밖이다. 금액은 0 이상이고 fill ≤ tot는 `web/data/`가 보장한다(5.1에 적는다). 계약 밖 입력의 표시는 정하지 않는다. (3) Number로 한다. 계약 안의 합계는 Number.MAX_SAFE_INTEGER 최소 단위를 넘지 않는다고 본다. `lpUnf`는 USDC 단위 Number(최소 단위 정수 합계를 1e6으로 나눈 값)를 돌려준다. (테스트 판단: Claude) (반영: R11, R12, AC12, AC13, AC22, AC24, AC25, EX17, 2장, 5.1, 5.2, IF1, IF2, IF5, 6장, 0장) |
| Q12 | (검토 spec-review.md 5-1 · 4-1 · 4-2 · 4-3, spec-review-2.md 5-1 · 5-2 · 4-1 · 4-2 · 4-3에서 생김) (1) EX15의 0.7 + 0.1 + 0.7은 부동소수로도 1.5라 AC22 위반을 가려내지 못한다. 어떤 값을 쓰는가? (2) R12 · AC24 · IF5의 "새 CSS 규칙"은 이미 있는 `.stats` · `.stat` · `.stat .v` · `.stat .x` · `.banner.warn` · `.btn.sm`을 쓰지 말라는 뜻인가? (3) IF5 `stat`의 `sub`는 글자인가 HTML인가, `bannerWithAction`의 `tone` 범위는? (4) 보조 줄 끝 " · ready to claim"의 색은? | (1) EX15는 `recv` 0.6, 0.7, 0.2를 이 순서로 더한다. 부동소수로는 1.4999999999999998이라 "1", 정확한 값은 "2"다. EX17도 같은 방식으로 부동소수 구현을 가려내는 값으로 바꾼다. (2) 아니다. 이미 있는 규칙은 그대로 쓰고 바꾸지 않는다. 없는 규칙(값 경고 강조 등)만 새로 더한다. AC24는 "기존 함수와 기존 규칙을 바꾸거나 지우지 않는다"는 뜻으로 고친다. (3) `sub`는 HTML이고, 그 안의 데이터 글자는 부르는 쪽이 `esc()`를 거쳐 넣는다. `bannerWithAction`의 `tone`은 기존 `banner()`와 같은 범위다. (4) 보조 줄 기본색과 같다. 색만으로 구분하지 않는다는 규칙은 글자로 충족한다. (테스트 판단: Claude) (반영: R6, R12, AC24, AC26, AC27, AC28, EX15, EX17, 5.2, IF2, IF5, 6장, 0장) |
| Q13 | (verify-report 스펙 질문 1, conformance-report 스펙 질문 1) AC21 "건수와 마켓 수는 정수 그대로 표시한다"는 쉼표 없는 숫자(`1000`)를 뜻하는가, 소수 없는 en-US 천 단위 쉼표 표시(`1,000`)를 뜻하는가? Open offers 보조 줄의 건수, Claimable 보조 줄과 수령 안내 배너의 마켓 수에 걸린다. 예시 데이터(1000 미만)에서는 결과가 같다. (현재 구현: 건수와 마켓 수도 `fmt(n, 0)`으로 표시해 1,000 이상이면 `USDC not yet taken · 1,000 open offer(s)`, `USDC · 1,000 market(s)`, `… in 1,000 market(s). …`처럼 쉼표가 붙는다. web/views/lp-stats.ts `int`, web/views/lp-home.ts `claimBannerText`) | 현재 구현대로 (테스트 판단: Claude) (반영: R11, AC21, EX18, 0장) |
| Q14 | (dev-notes 구현에서 정한 사항, verify-report 스펙 질문 2) 스펙은 이동할 화면만 정하고 이동 방법은 FND-001에 맡겼다(AC6, AC15, AC18, 5.2). 컨트롤별 이동 방식을 이대로 두는가? (현재 구현: "Deposit / Withdraw"는 `href="#/lp_wallet"` 링크로 브라우저 주소 변경(기존 hashchange 처리)에 맡기고, [Go to Positions]와 Shortcuts 버튼은 기존 `data-nav` 속성으로 이동한다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC29, 5.2, 0장) |
| Q15 | (dev-notes 구현에서 정한 사항, verify-report 스펙 질문 3) IF5에 적힌 `.stat .v.t-warn` 말고 더한 새 CSS 규칙과 그 모양을 이대로 두는가? 특히 수령 안내 배너 안 [Go to Positions]의 글자색은 무엇인가? 스펙은 배너 톤(`--warn`, `--warn-bg`)과 `.btn.sm`만 정했다. (현재 구현: `.banner-act`, `.banner-act .btn`, `.banner-act .btn:not(.p){color:var(--ink)}`, `.lp-stats .x a`(링크 색 inherit, 밑줄), `.lp-stats .x`(보조 줄 줄바꿈), `.lp-sc .row`, `.lp-sc .muted`(Shortcuts 버튼 줄 배치)를 더했고, 배너 안 버튼 글자색은 `--warn`이 아니라 `--ink`다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC30, IF5, 0장) |
| Q16 | (dev-notes 구현에서 정한 사항, verify-report 스펙 질문 4) IF5 `bannerWithAction`이 돌려주는 HTML 구조(class, 글자를 감싸는 요소)를 이대로 두는가? 뒤의 LPC 화면이 같이 쓰는 부품이다. (현재 구현: 바깥 요소 class가 `banner ${tone} banner-act`이고, 배너 글자를 `<span class="banner-text">`로 감싼 뒤 `actionHtml`을 같은 요소 안에 넣는다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC31, IF5, 0장) |
| Q17 | (verify-report 스펙 질문 5) IF5 부품에 인자를 생략하거나 빈 값을 넘길 때의 동작은? (1) `stat`의 `sub` 생략 (2) `stat`의 `o` 생략 (3) `bannerWithAction`의 `actionHtml`이 빈 문자열 (4) `tone`이 `ok`, `neu`, `warn`, `bad` 밖의 값. (현재 구현: `o`를 생략하면 값 강조가 없다. `tone`은 타입 `Exclude<Tone, 'info'>`로 막혀 다른 값은 타입체크에서 거부된다. `sub` 생략과 빈 `actionHtml`은 테스트하지 않았다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC32, AC33, IF5, 6장, 0장. (1)(3)은 현재 구현 칸에 동작이 없어 코드 web/views/components.ts의 동작을 옮겼다) |
| Q18 | 다음 `[추정]` 항목을 현재 구현대로 확정하는가? IF1 모듈 이름과 위치(`web/lib/lp.ts`의 `myLp(data, lpa)`, `lpOpen(order)`, `lpUnf(data, lpa)`), IF2 이름과 위치(`web/views/lp-stats.ts`의 `lpStats(data, lpa)`), IF3 이름과 위치(`web/views/lp-home.ts`의 `lpHome(data, lpa)`, `registerView('lp_home', …)`로 연결), IF4 컨트롤 id(`lp-stat-wallet-link`, `lp-home-go-positions`, `lp-home-sc-offers`, `lp-home-sc-positions`, `lp-home-sc-wallet`), IF5 함수 이름·인자·선택자·위치(`web/views/components.ts`의 `stat(label, value, sub, o)`, `bannerWithAction(text, tone, actionHtml)`, `web/styles.css`의 `.stat .v.t-warn`). (현재 구현: 위 이름, 위치, id, 선택자 그대로이며 conformance-report "인터페이스 불일치 없음") | 현재 구현대로 (테스트 판단: Claude) (반영: IF1, IF2, IF3, IF4, IF5, 0장) |
