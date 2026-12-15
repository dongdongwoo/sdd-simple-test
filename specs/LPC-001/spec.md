# LPC-001: LP Console › Home — 요약

- 상태: 초안
- 기획 문서: docs/planning/lpc-home.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 11개, AC 21개, 예시 12행, 미결 질문 3개
- 추정 항목: IF1, IF2, IF3, IF4 (5.2의 모듈·함수 이름, 컨트롤 id. 어느 쪽으로 정해도 화면 결과가 같은 내부 이름)
- 기획 문서 안에서 서로 다른 곳:
  - Open offers 칸의 큰 값: 화면 설명 B는 "열린 오퍼 = 아직 받아가지 않은 잔량 합계", 1단계 화면과 프로토타입 `lpStats`는 큰 값이 건수(`1`)이고 잔량 합계는 보조 줄이다. 어느 쪽도 고르지 않았다(Q2). 건수와 잔량 합계를 모두 보이는 것은 양쪽에 공통이므로 AC7에 넣었다.
  - 승인 해제(Revoked) 배너: 프로토타입 `vLpHome`에만 있고 화면 설명과 1단계 화면에는 없다(예시 데이터의 Institution A가 Approved라 1단계 화면에 그려지지 않음). 2단계 표시가 없는 1단계 코드이고 본문과 충돌하지 않으므로 R8로 넣었다.
  - 부제의 "approved LP"는 기관이 Revoked여도 고정 문구라 R8 배너와 어긋난다(Q3).
- 범위에서 뺀 것:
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
- 기관 LP 승인이 해제된 경우의 안내 배너
- Shortcuts 카드의 버튼 3개와 안내 문구, 이동
- 자기 기관의 오퍼와 포지션만 계산에 쓰는 범위 규칙

### 제외

- LP Console 화면 틀, 메뉴, 화면 주소, 역할별 접근 제어(FND-001)
- Offers, Positions, Wallet 화면과 모달의 내용(LPC-002 ~ LPC-007)
- Activity 메뉴(2단계)
- 서버 권한 검사와 백엔드 연동(이 레포 범위 밖)

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | Home의 모든 값과 배너는 로그인 기관(`LPA.lp`)의 LP 공급 행만으로 계산한다. 다른 기관의 오퍼와 포지션은 계산에 쓰지 않는다 | [기획] 화면 설명 A "자기 기관 오퍼 · 대여만 조회", 프로토타입 `myLp` |
| R2 | 화면 머리에 제목 "Home"과 부제 `<LPA.name> · approved LP · you see only your institution's offers and positions`를 보인다 | [기획] 1단계 화면 `H1: Home`, 프로토타입 `vLpHome` |
| R3 | USDC in wallet 칸은 로그인 기관 지갑의 USDC 잔액(`lpBal`)과 지갑 주소, 안내 문구, Wallet 화면으로 가는 "Deposit / Withdraw" 링크를 보인다 | [기획] 화면 설명 B "지갑 USDC", 프로토타입 `lpStats` |
| R4 | Open offers 칸은 열린 오퍼(상태 Open 또는 Partially Filled)의 건수와 아직 받아가지 않은 잔량(총액 − 체결액)의 합계를 보인다 | [기획] 화면 설명 B "열린 오퍼 = 아직 받아가지 않은 잔량 합계", 프로토타입 `lpOpen`, `lpStats` |
| R5 | Positions (active) 칸은 상태 Active인 공급 행의 원금 합계와 만기 수령 예정액 합계를 보인다 | [기획] 화면 설명 B "대여 중 = 원금 · 만기 수령 예정", 프로토타입 `lpStats` |
| R6 | Claimable 칸은 상태 Matured인 공급 행의 수령액 합계와 그 행들이 속한 마켓 수를 보이고, Matured 행이 있으면 값을 경고 색조로 강조한다 | [기획] 화면 설명 B "받을 수 있는 금액", 프로토타입 `lpStats`(`t-warn`) |
| R7 | Matured 행이 하나 이상이면 수령 안내 배너와 [Go to Positions] 버튼을 보이고, 버튼은 Positions 화면(`lp_lending`)으로 이동한다 | [기획] 화면 설명 C "받을 수 있는 금액이 있으면 배너 → Positions", 프로토타입 `vLpHome` |
| R8 | 로그인 기관의 승인 LP 상태가 Approved가 아니면 승인 해제 안내 배너를 보인다 | [기획] 프로토타입 `vLpHome`(`lpList` 상태 검사) |
| R9 | Shortcuts 카드에 버튼 3개([Post or manage offers], [Positions and claims], [Deposit or withdraw])와 안내 문구를 보이고, 버튼은 각각 Offers, Positions, Wallet 화면으로 이동한다 | [기획] 화면 설명 C, 1단계 화면 `<card> H2: Shortcuts` |
| R10 | 요약 4칸은 Home과 분리된 하나의 화면 부품으로 제공하여 Offers(LPC-002), Positions(LPC-005) 화면이 같은 내용으로 다시 쓸 수 있게 한다 | [기획] 이번 범위 "이 4칸은 Offers, Positions 화면에서도 같은 내용으로 쓴다" |
| R11 | 요약 4칸의 금액은 소수 없이 en-US 천 단위 구분 기호로 표시한다 | [기획] 프로토타입 `fmt(…,0)`, [코드] web/lib/format.js `fmt` |

## 4. 수용 기준 (AC)

용어: "자기 행"은 `lps`의 모든 마켓 목록에서 `lp`가 `LPA.lp`와 같은 행이다. 각 행의 마켓은 그 행이 들어 있는 `lps`의 키(마켓 ID)다.

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | `lps`에 다른 기관(`lp`가 `LPA.lp`와 다른) 행이 있다 | Home을 그린다 | 4칸의 값, 보조 줄, 수령 안내 배너는 자기 행만으로 계산한 결과와 같다. 다른 기관 행을 추가, 삭제, 변경해도 결과가 바뀌지 않는다 | [기획] 프로토타입 `myLp` |
| AC2 | R1 | 행의 `lp`가 `LPA.lp`와 문자열 전체가 같을 때만 | 자기 행을 고른다 | 앞부분만 같거나(예: 기관 ID만 같음) 대소문자가 다른 행은 자기 행이 아니다 | [기획] 프로토타입 `x.lp===LPA.lp` |
| AC3 | R2 | 항상 | Home을 그린다 | 제목(h1)이 "Home"이고, 부제가 `<LPA.name> · approved LP · you see only your institution's offers and positions`이다 | [기획] 프로토타입 `vLpHome` `ph(...)` |
| AC4 | R3 | 항상 | Home을 그린다 | USDC in wallet 칸의 이름이 "USDC in wallet", 값이 `lpBal`을 R11 형식으로 표시한 문자열이다 | [기획] 프로토타입 `lpStats` |
| AC5 | R3 | 항상 | Home을 그린다 | 보조 줄이 `<LPA.wallet> · debited only when a borrower takes your offer · Deposit / Withdraw`이고, "Deposit / Withdraw"는 링크다 | [기획] 프로토타입 `lpStats` |
| AC6 | R3 | "Deposit / Withdraw" 링크가 보인다 | 링크를 누르거나 키보드로 실행한다 | Wallet 화면(`lp_wallet`)으로 이동한다 | [기획] 프로토타입 `go('lp_wallet')` |
| AC7 | R4 | 자기 행 중 `order`가 있고 `order.st`가 "Open" 또는 "Partially Filled"인 행을 열린 오퍼로 본다 | Home을 그린다 | Open offers 칸에 열린 오퍼 건수와 보조 줄 `<잔량 합계> USDC not yet taken`이 보인다. 잔량 합계는 열린 오퍼마다 `order.tot − order.fill`을 더한 값이다. 큰 값으로 무엇을 보일지는 Q2 답변으로 확정한다 | [기획] 화면 설명 B, 프로토타입 `lpOpen`, `lpStats` |
| AC8 | R4 | 자기 행의 `order`가 `null`이거나 `order.st`가 "Filled", "Cancelled", "Expired" 등 Open, Partially Filled가 아닌 값이다 | Home을 그린다 | 그 행은 열린 오퍼 건수와 잔량 합계에 들어가지 않는다 | [기획] 프로토타입 `lpOpen` |
| AC9 | R4 | 열린 오퍼의 만료일(`order.exp`)이 기준 시각보다 앞이지만 `order.st`가 Open 또는 Partially Filled다 | Home을 그린다 | 상태 값만으로 판정하므로 열린 오퍼에 들어간다 | [기획] 프로토타입 `lpOpen`(만료일을 보지 않음) |
| AC10 | R5 | 자기 행 중 `st`가 "Active"인 행 | Home을 그린다 | Positions (active) 칸의 값이 그 행들의 `sup` 합계, 보조 줄이 `USDC lent · <recv 합계> due at maturity`이다. `st`가 Active가 아닌 행(Matured, Repaid, `null`)은 들어가지 않는다 | [기획] 프로토타입 `lpStats` |
| AC11 | R6 | 자기 행 중 `st`가 "Matured"인 행 | Home을 그린다 | Claimable 칸의 값이 그 행들의 `recv` 합계, 보조 줄이 `USDC · <N> market(s)`이다. N은 그 행들이 속한 서로 다른 마켓 ID의 수다. 문구는 N과 관계없이 "market(s)"이다 | [기획] 프로토타입 `lpStats` |
| AC12 | R6 | Matured 자기 행이 1건 이상 / 0건 | Home을 그린다 | 1건 이상이면 Claimable 값에 경고 색조(`styles.css`의 warn 토큰)가 적용되고, 0건이면 적용되지 않는다 | [기획] 프로토타입 `cl.length?"t-warn":""` |
| AC13 | R7 | Matured 자기 행이 1건 이상 | Home을 그린다 | 경고 배너 `Repayment is ready to claim in <N> market(s). It is not paid out automatically.`와 [Go to Positions] 버튼이 보인다. N은 AC11과 같다 | [기획] 프로토타입 `vLpHome` |
| AC14 | R7 | Matured 자기 행이 0건 | Home을 그린다 | 수령 안내 배너와 [Go to Positions] 버튼이 없다 | [기획] 프로토타입 `vLpHome` |
| AC15 | R7 | [Go to Positions]가 보인다 | 버튼을 누르거나 키보드로 실행한다 | Positions 화면(`lp_lending`)으로 이동한다 | [기획] 프로토타입 `go('lp_lending')` |
| AC16 | R8 | `lpList`에서 `inv`가 `LPA.inv`인 항목의 `st`가 "Approved"가 아니다. 그런 항목이 없는 경우도 포함한다 | Home을 그린다 | 위험 배너 `Your institution's LP approval was revoked — new offers are off. You can still change or cancel open offers, see your positions and claim repayment.`가 보인다. `st`가 "Approved"이면 이 배너가 없다 | [기획] 프로토타입 `vLpHome` |
| AC17 | R9 | 항상 | Home을 그린다 | 제목이 "Shortcuts"인 카드에 버튼이 [Post or manage offers], [Positions and claims], [Deposit or withdraw] 순서로 있고, [Post or manage offers]만 주 버튼 모양이다. 버튼 아래 안내 문구 `Offers are posted from the Offers menu. Borrowers only take offers; approved LPs and Earn vaults only post them.`가 보인다 | [기획] 1단계 화면, 프로토타입 `vLpHome` |
| AC18 | R9 | Shortcuts 버튼이 보인다 | 각 버튼을 누르거나 키보드로 실행한다 | [Post or manage offers]는 `lp_offers`, [Positions and claims]는 `lp_lending`, [Deposit or withdraw]는 `lp_wallet` 화면으로 이동한다 | [기획] 프로토타입 `go(...)` |
| AC19 | R1, R2, R7, R8, R9 | 항상 | Home을 그린다 | 요소가 화면 머리 → 요약 4칸 → 승인 해제 배너(있을 때) → 수령 안내 배너(있을 때) → Shortcuts 카드 순서로 놓인다 | [기획] 프로토타입 `vLpHome` |
| AC20 | R10 | 같은 데이터 | 요약 4칸 부품을 Home에서 그릴 때와 단독으로 호출할 때를 비교한다 | 두 결과의 4칸 HTML이 같다. Home은 이 부품의 결과를 그대로 넣는다 | [기획] 이번 범위 "같은 내용으로 쓴다" |
| AC21 | R11 | 4칸의 금액 값(값과 보조 줄의 금액) | 표시한다 | 소수점 없이 en-US 천 단위 쉼표로 표시한다. 소수가 있으면 소수 첫째 자리에서 반올림하고 .5는 0에서 먼 쪽으로 올린다(`toLocaleString` 기본 동작). 건수와 마켓 수는 정수 그대로 표시한다 | [기획] 프로토타입 `fmt(…,0)`, [코드] web/lib/format.js |

### 4.1 예시

입력이 "예시 데이터"인 행은 `web/data/sample.js`의 `SAMPLE`, `LPA`를 그대로 쓴다. "예시 데이터 + 변경"은 적힌 부분만 바꾼다.

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | 예시 데이터 | USDC in wallet 값 "420,000", 보조 줄 "0x5c3d…71a0 · debited only when a borrower takes your offer · Deposit / Withdraw" | AC4, AC5 |
| EX2 | 예시 데이터(자기 행: MKT-1209의 ORD-2101 Filled, ORD-2207 Partially Filled 500,000/200,000, ORD-2195 Cancelled, MKT-1031의 ORD-2040 Filled) | Open offers 건수 1, 보조 줄 "300,000 USDC not yet taken" | AC7, AC8 |
| EX3 | 예시 데이터 | Positions (active) 값 "1,700,000"(1,500,000 + 200,000), 보조 줄 "USDC lent · 1,717,920 due at maturity"(1,515,820 + 202,100) | AC10 |
| EX4 | 예시 데이터 | Claimable 값 "302,450", 보조 줄 "USDC · 1 market(s)", 경고 색조 적용 | AC11, AC12 |
| EX5 | 예시 데이터 | 수령 안내 배너 "Repayment is ready to claim in 1 market(s). It is not paid out automatically."와 [Go to Positions]가 보이고, 승인 해제 배너는 없다(INV-L001 Approved) | AC13, AC16 |
| EX6 | 예시 데이터 + `lps`에서 `lp`가 "INV-L001 · Institution A"인 행을 모두 뺌 | Open offers 0 / "0 USDC not yet taken", Positions (active) "0" / "USDC lent · 0 due at maturity", Claimable "0" / "USDC · 0 market(s)", 경고 색조 없음, 수령 안내 배너 없음. USDC in wallet은 "420,000" 그대로 | AC7, AC10, AC11, AC12, AC14 |
| EX7 | 예시 데이터 + MKT-1120에 자기 행 2건 추가(`st` "Matured", `recv` 100,000과 50,000, `order` null) | Claimable "452,450", 보조 줄 "USDC · 2 market(s)", 배너 "Repayment is ready to claim in 2 market(s). It is not paid out automatically." | AC11, AC13 |
| EX8 | 예시 데이터 + MKT-1031에 Institution C 행 추가(`lp` "INV-L003 · Institution C", `st` "Matured", `recv` 999,999) | Claimable "302,450", "USDC · 1 market(s)" 그대로 | AC1 |
| EX9 | 예시 데이터 + MKT-T1231에 `lp` "INV-L001" 행 추가(`order` {st "Open", tot 400,000, fill 0}, `st` null) | 앞부분만 같으므로 자기 행이 아니다. Open offers 1, "300,000 USDC not yet taken" 그대로 | AC2 |
| EX10 | 예시 데이터 + MKT-T1231에 자기 행 추가(`order` {st "Open", tot 400,000, fill 0, exp "11-01"}, `sup` 0, `recv` 0, `st` null) | Open offers 2, "700,000 USDC not yet taken" | AC7, AC9 |
| EX11 | 예시 데이터 + `lpList`의 INV-L001 `st`를 "Revoked"로 바꿈 / INV-L001 항목을 뺌 | 두 경우 모두 승인 해제 배너가 보이고, 수령 안내 배너보다 위에 있다 | AC16, AC19 |
| EX12 | 예시 데이터 + `lpBal` 1234.5 / 1234.4 | USDC in wallet 값 "1,235" / "1,234" | AC21 |

## 5. 인터페이스·데이터 변경

API, DB 스키마, 이벤트, 컨트랙트 함수 변경은 없다. 예시 데이터에 필드를 더하지 않는다.

### 5.1 입력 계약

- 보장하는 곳: 미결(Q1). 이 레포에는 API 경계나 스키마 검증이 없고 화면은 `web/data/sample.js`를 직접 받는다. 기획 문서와 기존 코드로 정할 수 없다.
- 실제로 들어올 수 있는 형식 이탈
  - `lps`에 자기 행이 하나도 없음, 또는 마켓 목록이 빈 배열(EX6)
  - 자기 행의 `order`가 `null`(오퍼 없이 공급만 있는 행, AC8)
  - `lpList`에 로그인 기관 항목이 없음(AC16)
  - 금액(`lpBal`, `sup`, `recv`, `tot`, `fill`)에 소수가 있음(AC21)

### 5.2 사용하는 데이터와 제공하는 부품

사용하는 데이터(필드 이름은 공통 문서 7장 그대로)

| 항목 | 쓰는 필드 |
|---|---|
| `SAMPLE.lps` | 키(마켓 ID), 행의 `lp`, `order`(`st`, `tot`, `fill`), `sup`, `recv`, `st` |
| `SAMPLE.lpBal` | 값 그대로 |
| `SAMPLE.lpList` | `inv`, `st` |
| `LPA` | `lp`, `inv`, `name`, `wallet` |

화면 키 `lp_home`, `lp_offers`, `lp_lending`, `lp_wallet`과 그 주소, 이동 방법은 FND-001이 제공한다.

제공하는 부품(다른 스펙이 쓴다)

| ID | 항목 | 내용 | 근거 |
|---|---|---|---|
| IF1 | 자기 행 계산 모듈 | `web/lib/lp.js`에 `myLp(data, lpa)`(자기 행 목록, 각 행에 마켓 ID `mid` 포함), `lpOpen(order)`(열린 오퍼 판정), `lpUnf(data, lpa)`(열린 오퍼 잔량 합계)를 둔다. DOM에 의존하지 않는다. `lpUnf`는 LPC-006의 출금 경고도 쓴다 | [추정] 이름과 위치. 계산 규칙은 [기획] 프로토타입 `myLp`, `lpOpen`, `lpUnf` |
| IF2 | 요약 4칸 부품 | `web/views/lp-stats.js`의 `lpStats(data, lpa)`가 4칸 HTML 문자열을 돌려준다(R10) | [추정] 이름과 위치 |
| IF3 | Home 화면 함수 | `web/views/lp-home.js`의 `lpHome(data, lpa)`가 Home HTML 문자열을 돌려준다. FND-001의 화면 등록 방식에 `lp_home`으로 연결한다 | [추정] 이름과 위치 |
| IF4 | 컨트롤 id | "Deposit / Withdraw" 링크 `lp-stat-wallet-link`, [Go to Positions] `lp-home-go-positions`, Shortcuts 버튼 `lp-home-sc-offers`, `lp-home-sc-positions`, `lp-home-sc-wallet` | [추정] |

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 |
|---|---|
| 로그인 기관의 자기 행이 없다 | 건수와 금액을 0으로 표시하고 수령 안내 배너를 보이지 않는다(EX6). [기획] 프로토타입 `lpStats` |
| 자기 행의 `order`가 `null`이다 | 열린 오퍼 계산에서 빼고, `st`에 따라 Positions (active) 또는 Claimable에는 들어간다. [기획] 프로토타입 `lpOpen` |
| `lps`에 다른 기관 행이 있다 | 계산과 표시에서 뺀다(AC1, EX8). [기획] 화면 설명 A |
| `lpList`에 로그인 기관 항목이 없다 | 승인 해제 배너를 보인다(AC16). [기획] 프로토타입 `(…find(…)||{}).st!=="Approved"` |
| `LPA.name`, `LPA.wallet`에 HTML 특수 문자가 있다 | `esc()`를 거쳐 글자 그대로 보이고 HTML로 해석되지 않는다. [코드] CLAUDE.md 화면 규칙 |
| `lp` 역할이 아닌 사용자가 `lp_home`에 들어온다 | FND-001이 정한 역할별 접근 규칙을 따른다. 이 스펙은 정하지 않는다 |
| 이동할 화면(`lp_offers`, `lp_lending`, `lp_wallet`)이 아직 구현되지 않았다 | FND-001이 정한 미구현 화면 처리를 따른다. 버튼과 링크는 그대로 해당 화면 키로 이동한다 |
| 같은 바로가기 버튼을 여러 번 누른다 | Home은 조회 전용이라 데이터가 바뀌지 않는다. 매번 같은 화면으로 이동할 뿐이다 |
| 외부 호출 실패 | Home은 외부 호출을 하지 않는다(데이터는 `web/data/sample.js`). 백엔드 응답 실패 처리는 이번 범위 밖이다 |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 입력 계약: Home이 받는 데이터(`lps`, `lpBal`, `lpList`, `LPA`)의 형식은 누가 보장하는가? (가) 앞단(나중의 백엔드 응답 검증, 또는 FND-001의 데이터 로딩)이 공통 문서 7장 형식을 검증하고 이 화면은 형식이 맞는 입력만 받는다. (나) 이 화면이 처리한다 — 예: 숫자로 읽을 수 없는 금액은 `—`로 표시하고 합계에서 뺀다. 어느 쪽인가? |  |
| Q2 | Open offers 칸의 큰 값: 화면 설명 B는 "열린 오퍼 = 아직 받아가지 않은 잔량 합계"이고, 1단계 화면·프로토타입은 큰 값이 건수(`1`), 보조 줄이 잔량 합계("300,000 USDC not yet taken")다. 프로토타입대로 건수를 큰 값으로 두는가, 잔량 합계를 큰 값으로 두는가? 후자라면 보조 줄 문구도 정해 달라 |  |
| Q3 | 부제 `<기관 이름> · approved LP · you see only …`의 "approved LP"는 프로토타입에서 고정 문구다. 기관이 Revoked여서 승인 해제 배너(AC16)가 보일 때도 부제를 그대로 두는가, 바꾸는가(바꾼다면 문구)? |  |
