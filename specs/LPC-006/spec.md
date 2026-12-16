# LPC-006: LP Console › Wallet — 잔액 · 이체 내역 · Deposit

- 상태: 승인
- 기획 문서: docs/planning/lpc-wallet-deposit.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 8개, AC 17개, 예시 8행, 미결 질문 5개
- 추정 항목: 5.2 컨트롤 id 6개(이름만 정함)
- 기획 문서 안에서 서로 다른 곳:
  - 잔액 부족 시 Unfillable 기준: 이 기획 문서(A. 요약, 배너 문구)는 열린 오퍼 잔량 합계와 잔액을 비교하고, 같은 기획서에서 옮긴 lpc-offers.md(`lpUnfill`)는 오퍼마다 잔량과 잔액을 비교한다(Q5). 스펙 본문은 이 기획 문서대로 두었다.
- 범위에서 뺀 것:
  - [Withdraw]를 눌렀을 때 열리는 모달, 출금 동작, 출금 뒤 화면 갱신: LPC-007이 맡는다(기획 문서 "이번 범위에서 빼는 것", 공통 문서 §3에서 LPC-007의 선행 스펙이 LPC-006). 이 스펙은 버튼의 표시와 자리만 정한다.
  - [Simulation · receive 100,000 USDC] 버튼: 기획 문서 "이번 범위에서 빼는 것"에 있다.
  - 오퍼 체결과 Claim에 따른 잔액 변동 내역(Positions, Activity): 기획 문서 "이번 범위에서 빼는 것"에 있다. Activity는 2단계다.
  - 잔액 부족 시 Offers 화면의 오퍼에 Unfillable을 표시하는 것: Offers 화면(LPC-002)의 범위다. 이 스펙은 Wallet 화면의 경고만 정한다. 두 화면의 기준 차이는 Q5에 올렸다.
  - 온체인 입금 감지와 확정 후 잔액 반영: 실제 체인 조회와 백엔드 연동은 이번 범위 밖이다(공통 문서 §7). 이 스펙은 데이터의 `lpBal`, `lpXfer`를 그대로 그린다.
  - 출금 주소 사전 등록 제한(결정 대기), 출금 시 BitGo 정책과 가스비(확인 필요): 출금 기능에 관한 항목이므로 LPC-007에서 다룬다.
  - 서버 권한 검사(자기 기관 데이터만): 백엔드 범위다. 이 스펙은 화면이 로그인 기관(`LPA`)의 데이터만 계산에 쓰는 것을 정한다.

## 1. 목적

승인 LP 기관 사용자가 대여 지갑의 USDC 잔액, 열린 오퍼에 필요한 금액, 출금 가능 금액, 입출금 내역을 한 화면에서 확인하고, 입금 주소(Base · USDC)를 복사해 직접 입금할 수 있게 한다.

## 2. 범위

### 포함

- LP Console Wallet 화면(화면 키 LP-05, 경로 `lp_wallet`)의 머리: 제목, 부제, [Deposit] · [Withdraw] 버튼
- 요약 3칸(USDC in wallet, Needed for open offers, Free to withdraw)
- 잔액 부족 경고 배너
- Transfers 표(열 5개)와 표 아래 안내 문구
- [Deposit] 모달(화면 키 LP-M2): 네트워크, 토큰, 입금 주소, [Copy], 안내 · 주의 문구, [Done]
- [Withdraw] 버튼의 표시와 자리

### 제외

- [Withdraw]를 눌렀을 때 열리는 모달, 출금 처리, 출금 뒤 화면 갱신(LPC-007)
- [Simulation · receive 100,000 USDC] 버튼
- 오퍼 체결 · Claim에 따른 잔액 변동 내역(Positions, Activity)
- Offers 화면의 Unfillable 표시(LPC-002)
- 온체인 입금 감지, 백엔드 연동, 서버 권한 검사
- 화면 틀, 메뉴, 화면 주소, 역할 전환, 모달 · 토스트 · 표 · 배지 공통 부품(FND-001이 제공한다)

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | Wallet 화면은 제목, 로그인 기관 이름이 들어간 부제, [Deposit] 버튼, [Withdraw] 버튼을 보인다. | [기획] 1단계 화면 LP-05, 프로토타입 `vLpWallet` |
| R2 | 요약 3칸에 지갑 USDC 잔액, 열린 오퍼에 필요한 금액(로그인 기관의 열린 오퍼 잔량 합계), 출금 가능 금액(잔액 − 필요 금액, 0 미만이면 0)을 보인다. | [기획] A. 요약 "열린 오퍼에 필요한 금액 = 아직 받아가지 않은 잔량 합계", 프로토타입 `lpUnf`, 공통 문서 §8 `myLp`, `lpOpen` |
| R3 | 잔액이 열린 오퍼에 필요한 금액보다 작으면 경고 배너를 보이고 필요 금액 값을 경고 표시한다. | [기획] A. 요약 "잔액이 그보다 작으면 경고", 프로토타입 `short` |
| R4 | Transfers 표에 이 지갑의 입출금 내역을 시각, 유형, 금액, 상대 주소, 상태 5열로 보이고, 체결 · 수령 금액은 다른 화면에 있다는 안내를 보인다. | [기획] D. Transfers, 1단계 화면 LP-05 |
| R5 | [Deposit]을 누르면 네트워크, 토큰, 기관 대여 지갑 전체 주소(읽기 전용), [Copy], 같은 주소가 항상 쓰인다는 안내, 다른 토큰 · 네트워크 전송 분실 경고, 온체인 확정 후 잔액 반영 · 최소 금액 없음 안내가 있는 모달을 연다. | [기획] B. [Deposit], 1단계 화면 LP-M2, 프로토타입 `lpDeposit` |
| R6 | [Copy]를 누르면 입금 주소 전체를 클립보드에 복사하고 복사 완료 토스트를 보인다. | [기획] B. [Deposit] "[Copy]", 프로토타입 `lpDeposit` |
| R7 | Deposit 모달은 [Done] 또는 [✕]로 닫는다. | [기획] 1단계 화면 LP-M2, 프로토타입 `closeM` |
| R8 | [Withdraw] 버튼을 머리 오른쪽 [Deposit] 다음 자리에 비활성 표시 없이 보인다. 누를 때 열리는 Withdraw 모달과 그 뒤 화면 갱신은 LPC-007이 정한다. | [기획] 1단계 화면 LP-05 `BUTTON: [Withdraw] .btn.p`, 이번 범위에서 빼는 것 "[Withdraw] 모달(LPC-007)", 공통 문서 §3 표(LPC-007 선행 스펙 LPC-006)와 "스펙 사이의 경계" |

## 4. 수용 기준 (AC)

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | `lp` 역할 | Wallet 화면(`lp_wallet`)을 연다 | 제목 `Wallet`, 부제 `<LPA.name> · USDC your institution lends from`이 보인다. 머리 오른쪽에 [Deposit], [Withdraw]가 이 순서로 있고, [Withdraw]가 주 버튼 모양, [Deposit]이 보조 버튼 모양이다. | [기획] 1단계 화면 LP-05, 프로토타입 `ph("Wallet", …)` |
| AC2 | R2 | 화면을 그린다 | 요약 첫 칸을 본다 | 이름 `USDC in wallet`, 값은 `lpBal`을 소수 0자리로 표시한 값, 보조 문구는 `<LPW.net> · <LPA.wallet>`이다. | [기획] 프로토타입 `vLpWallet` |
| AC3 | R2 | 화면을 그린다 | 요약 둘째 칸을 본다 | 이름 `Needed for open offers`, 값은 `lps`의 모든 마켓 행 중 `lp`가 `LPA.lp`와 같고 `order`가 있으며 `order.st`가 `Open` 또는 `Partially Filled`인 행의 `order.tot − order.fill` 합계를 소수 0자리로 표시한 값이다. 보조 문구는 `Not locked — debited only when a borrower takes an offer`이다. | [기획] A. 요약, 프로토타입 `lpUnf`, 공통 문서 §8 `myLp`, `lpOpen` |
| AC4 | R2 | 다른 기관 행, `order`가 null인 행, `order.st`가 `Filled`, `Cancelled`, `Expired`인 행이 있다 | 필요 금액을 계산한다 | 이 행들은 합계에 들어가지 않는다. | [기획] 공통 문서 §8 `myLp`, `lpOpen` |
| AC5 | R2 | 화면을 그린다 | 요약 셋째 칸을 본다 | 이름 `Free to withdraw`, 값은 max(`lpBal` − 필요 금액, 0)을 소수 0자리로 표시한 값, 보조 문구는 `Without making an open offer Unfillable`이다. | [기획] 프로토타입 `Math.max(S.lpBal-unf,0)` |
| AC6 | R3 | `lpBal` < 필요 금액 | 화면을 그린다 | 요약 아래에 경고 배너 `The balance is below the amount open offers still need. Those offers show Unfillable until USDC is deposited.`가 보이고, 필요 금액 값에 경고 표시(경고 색 토큰)가 붙는다. | [기획] A. 요약, 프로토타입 `short` |
| AC7 | R3 | `lpBal` ≥ 필요 금액 | 화면을 그린다 | 경고 배너가 없고 필요 금액 값에 경고 표시가 없다. | [기획] 프로토타입 `S.lpBal<unf` |
| AC8 | R4 | 화면을 그린다 | Transfers 카드를 본다 | 제목은 `Transfers · <lpXfer 행 수>`, 열 머리는 `Time`, `Type`, `Amount (USDC)`, `From / To`, `Status` 순서다. 표 아래에 `Deposits and withdrawals of this wallet only. USDC that leaves when an offer is taken, and repayment you claim, are in Positions and Activity.`가 항상 보인다. | [기획] D. Transfers, 프로토타입 `vLpWallet` |
| AC9 | R4 | `lpXfer`에 행이 있다 | 표를 그린다 | `lpXfer` 한 건이 한 행이며 데이터 배열 순서 그대로 나온다. Time은 `at`, Type은 `t`를 그대로 보인다. Amount는 `t`가 `Deposit`이면 `+`, 그 밖이면 `−`(U+2212)를 붙이고 공백 하나 뒤에 `amt`를 소수 2자리로 표시한다. From / To는 `cp`를 그대로 보인다. Status는 `st` 글자를 배지로 보이며 `Confirmed`이면 ok 색조, 그 밖이면 warn 색조다. | [기획] 프로토타입 `S.lpXfer.map(…)` |
| AC10 | R4 | `lpXfer`가 빈 목록 | 표를 그린다 | 제목은 `Transfers · 0`이고 표 본문에 `No deposits or withdrawals yet` 한 행만 있다. | [기획] 프로토타입 `table(…,"No deposits or withdrawals yet")` |
| AC11 | R5 | Wallet 화면 | [Deposit]을 누른다 | 모달이 열린다. 제목 `Deposit USDC`, 닫기 버튼 [✕], `Network` 값 `LPW.net`, `Token` 값 `LPW.tok`, 라벨 `Your deposit address`의 입력 칸(값 `LPW.full`), [Copy], 도움말 `This is your institution's lending wallet. The same address is used every time.`, 경고 배너 `Send only <LPW.tok> on <LPW.net>. Other tokens or other networks sent to this address may be lost.`, 안내 `The balance updates once the transfer is confirmed on chain. There is no minimum.`, 아래 버튼 [Done]이 보인다. [Simulation · receive 100,000 USDC] 버튼은 없다. | [기획] B. [Deposit], 1단계 화면 LP-M2, 프로토타입 `lpDeposit`, 이번 범위에서 빼는 것 |
| AC12 | R5 | Deposit 모달이 열려 있다 | 주소 입력 칸에 글자를 입력하거나 붙여 넣는다 | 칸은 `readonly` 속성이 있고 `disabled` 속성은 없다. 값은 `LPW.full`에서 바뀌지 않는다. | [기획] 프로토타입 `<input readonly …>`, 1단계 화면 LP-M2(INPUT에 `(disabled)` 없음) |
| AC13 | R6 | Deposit 모달이 열려 있고 클립보드 쓰기가 성공한다 | [Copy]를 누른다 | 클립보드 내용이 `LPW.full`과 같고, 토스트 `Address copied`가 보인다. | [기획] 프로토타입 `navigator.clipboard.writeText`, `toast('Address copied')` |
| AC14 | R7 | Deposit 모달이 열려 있다 | [Done]을 누른다 | 모달이 닫히고 Wallet 화면이 그대로 보인다. 데이터(`lpBal`, `lpXfer`)는 바뀌지 않는다. | [기획] 프로토타입 `closeM()` |
| AC15 | R7 | Deposit 모달이 열려 있다 | [✕]를 누른다 | AC14와 같다. | [기획] 프로토타입 `closeM()` |
| AC16 | R8 | `lp` 역할 | Wallet 화면을 연다 | [Withdraw] 버튼이 머리 오른쪽에서 [Deposit] 바로 다음에 있고 `disabled` 속성이 없다. 누른 뒤의 동작은 이 스펙의 판정 대상이 아니다(LPC-007). | [기획] 1단계 화면 LP-05 `BUTTON: [Withdraw] .btn.p`(`(disabled)` 없음), 이번 범위에서 빼는 것, 공통 문서 §3 |
| AC17 | R2 | `lpBal` 또는 `lpXfer`가 다른 값으로 주어진다 | Wallet 화면을 다시 그린다 | 요약 3칸, 경고 배너, Transfers 표가 주어진 값으로 다시 계산된다. 이전 값을 저장해 쓰지 않는다. | [기획] 프로토타입 `vLpWallet`(그릴 때마다 `lpUnf()` 계산) |

### 4.1 예시

예시 데이터(`web/data/sample.js`) 기준. Institution A(`LPA.lp` = `INV-L001 · Institution A`)의 오퍼는 ORD-2101(Filled), ORD-2207(Partially Filled, tot 500,000, fill 200,000), ORD-2195(Cancelled), ORD-2040(Filled)이다. ORD-2210(Open)은 Institution B, ORD-2188(Expired)은 Institution C다. 따라서 필요 금액 = 500,000 − 200,000 = 300,000이다.

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | 예시 데이터 그대로(`lpBal` 420,000) | USDC in wallet `420,000`, 보조 문구 `Base · 0x5c3d…71a0`. Needed for open offers `300,000`. Free to withdraw `120,000`. 경고 배너 없음. 부제 `Institution A · USDC your institution lends from` | AC1, AC2, AC3, AC4, AC5, AC7 |
| EX2 | 예시 데이터에서 `lpBal`만 250,000 | Needed for open offers `300,000`(경고 표시), Free to withdraw `0`, 경고 배너 있음 | AC5, AC6 |
| EX3 | 예시 데이터에서 `lpBal`만 300,000 | Needed for open offers `300,000`(경고 표시 없음), Free to withdraw `0`, 경고 배너 없음 | AC5, AC7 |
| EX4 | 예시 데이터에서 ORD-2207의 `st`를 `Cancelled`로 바꿈 | Needed for open offers `0`, Free to withdraw `420,000`, 경고 배너 없음 | AC3, AC4, AC5 |
| EX5 | 예시 데이터의 `lpXfer` | 제목 `Transfers · 3`. 행 순서와 내용: `11-13 09:40` · `Deposit` · `+ 500,000.00` · `0x91e4…77b0` · `Confirmed`(ok) / `10-20 15:05` · `Withdrawal` · `− 80,000.00` · `0x8f2A…55e1` · `Confirmed`(ok) / `10-01 10:12` · `Deposit` · `+ 1,800,000.00` · `0x91e4…77b0` · `Confirmed`(ok) | AC8, AC9 |
| EX6 | `lpXfer` = [] | 제목 `Transfers · 0`, 본문 한 행 `No deposits or withdrawals yet`, 표 아래 안내 문구는 보임 | AC8, AC10 |
| EX7 | `lpXfer` = [{at `11-16 10:00`, t `Deposit`, amt 1234.5, cp `0xabcd…0001`, st `Pending`}] | 한 행: `11-16 10:00` · `Deposit` · `+ 1,234.50` · `0xabcd…0001` · `Pending`(warn) | AC9 |
| EX8 | 예시 데이터에서 [Deposit] 클릭 | Network `Base`, Token `USDC`, 주소 칸 `0x5c3d9A41e7b2F08c6D15aE3490Bb7fC2d8e171a0`, 경고 `Send only USDC on Base. Other tokens or other networks sent to this address may be lost.`. [Copy] 후 클립보드 `0x5c3d9A41e7b2F08c6D15aE3490Bb7fC2d8e171a0`, 토스트 `Address copied` | AC11, AC13 |

## 5. 인터페이스·데이터 변경

API, DB 스키마, 이벤트, 컨트랙트 함수 변경은 없다. 예시 데이터에 새 필드를 더하지 않는다. 이 기능은 아래 기존 필드만 읽고 쓰지 않는다(공통 문서 §7).

| 데이터 | 필드 | 쓰임 |
|---|---|---|
| `SAMPLE.lpBal` | 숫자(USDC) | 지갑 잔액 |
| `SAMPLE.lpXfer[]` | `at`, `t`, `amt`, `cp`, `st` | Transfers 표 |
| `SAMPLE.lps` | 마켓 ID → 행 목록. 행의 `lp`, `order`(`tot`, `fill`, `st`) | 필요 금액 계산 |
| `LPA` | `lp`, `name`, `wallet` | 기관 식별, 부제, 줄인 지갑 주소 |
| `LPW` | `full`, `net`, `tok` | 입금 주소, 네트워크, 토큰 |

화면 경로 키는 `lp_wallet`이다(FND-001이 제공한다).

### 5.1 입력 계약

- 보장하는 곳: Q1 답변으로 확정한다.
- 실제로 들어올 수 있는 형식 이탈:
  - `lpXfer`가 빈 목록(AC10)
  - 로그인 기관의 열린 오퍼가 없음(필요 금액 0)
  - `lps` 행의 `order`가 null(AC4)
  - `lps`의 어떤 마켓 행 목록이 비어 있음

### 5.2 컨트롤 id

CLAUDE.md "화면 규칙"(모든 입력 컨트롤에 고정 id)에 따라 이 스펙의 컨트롤에 아래 id를 준다. 이름은 화면 결과에 영향이 없어 추정으로 정했다.

| 컨트롤 | id | 근거 |
|---|---|---|
| [Deposit] | `lp-wallet-deposit` | [추정] |
| [Withdraw] | `lp-wallet-withdraw` | [추정] |
| 입금 주소 칸 | `lp-deposit-address` | [추정] |
| [Copy] | `lp-deposit-copy` | [추정] |
| [Done] | `lp-deposit-done` | [추정] |
| [✕] | `lp-deposit-close` | [추정] |

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 |
|---|---|
| `lpBal`이 필요 금액과 같다 | 경고 배너 없음, Free to withdraw `0`(EX3). [기획] 프로토타입 `S.lpBal<unf` |
| `lpXfer`가 빈 목록 | 빈 표 문구를 보인다(AC10). [기획] 프로토타입 |
| `cp`, `st`, `at`, `t`에 HTML 특수 문자가 있다 | 글자 그대로 보이고 HTML로 해석되지 않는다. [코드] CLAUDE.md "화면 규칙" `esc()` |
| 클립보드 쓰기가 실패한다(권한 거부, 클립보드 API 없음) | Q2 답변으로 확정한다. |
| 권한 없음: `lp`가 아닌 역할이 `lp_wallet`에 접근한다 | Admin Portal 역할은 LP Console 화면을 볼 수 없다. 처리는 FND-001이 제공한다. [기획] 공통 문서 §4 "`lp` 역할은 LP Console만 본다" |
| 내부 Admin의 입출금 대행 | Admin Portal 화면에는 Deposit · Withdraw 진입을 두지 않는다. 이 스펙은 Admin Portal에 어떤 버튼도 더하지 않는다. [기획] 정책 "내부 Admin은 LP 지갑 입출금을 대신하지 않는다", 공통 문서 §1 원칙 3 |
| 외부 호출 실패(데이터 조회 실패) | 이 레포는 예시 데이터를 읽으며 백엔드 연동은 범위 밖이다. 이 스펙에서 다루지 않는다. [기획] 공통 문서 §7 |
| 중복 요청: [Deposit]을 모달이 열린 상태에서 다시 누르거나 여러 번 누른다 | Deposit 모달은 하나만 열린다. 데이터는 바뀌지 않는다. [기획] fnd-common-shell.md 프로토타입 `openM`(모달 하나만 유지) |
| 중복 요청: [Copy]를 여러 번 누른다 | 누를 때마다 같은 주소를 복사하고 토스트를 다시 보인다. 데이터는 바뀌지 않는다. [기획] 프로토타입 `lpDeposit` |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 입력 계약: 이 화면이 읽는 데이터(`lpBal`, `lpXfer` 행의 `at` · `t` · `amt` · `cp` · `st`, `lps` 행의 `lp` · `order.tot` · `order.fill` · `order.st`, `LPA`, `LPW`)의 형식을 누가 보장하는가? (가) 앞단(백엔드 응답 · 데이터 스키마 검증)이 보장하고 이 화면은 형식이 맞는 데이터만 받는다 — 이 경우 검증하는 곳을 적어 달라. (나) 화면이 처리한다 — 이 경우 읽을 수 없는 값(숫자가 아닌 `lpBal` · `amt` · `tot` · `fill`, 필드 누락, `t`가 `Deposit` · `Withdrawal` 외의 값)의 표시 규칙을 한 문장으로 정해 달라. 프로토타입은 `t`가 `Deposit`이 아니면 모두 `−`를 붙인다. (나)라면 다음 값의 규칙도 함께 정해 달라: `order.fill` > `order.tot`(잔량 음수, 그대로 더하면 필요 금액이 줄어 경고가 사라질 수 있음), 음수 `lpBal`, 음수 `amt`(지금 규칙이면 `− -80,000.00`, `+ -0.00` 같은 문자열), 빈 문자열 `t` · `st`, 빈 값이거나 없는 `LPA.name` · `LPA.wallet` · `LPA.lp` · `LPW.full` · `LPW.net` · `LPW.tok`(부제 · 보조 문구에 `undefined`가 보일 수 있음). — D2에서 정한 부분((가)면 전체): (가) 앞단이 보장한다. 형식 검증 위치는 web/data/ 모듈 경계(나중에 백엔드 응답 스키마 검증)로 하고, 화면은 형식이 맞는 입력만 받는다. 화면 스펙에서 형식 이탈 처리는 범위 밖이다. | D2로 모두 정해졌다: 앞단(web/data/ 모듈 경계)이 형식을 보장하고 이 화면은 나열된 형식 이탈을 처리하지 않는다. (테스트 판단: Claude) |
| Q2 | [Copy]에서 클립보드 쓰기가 실패하면(권한 거부, 클립보드 API 없음) 무엇을 보이는가? 프로토타입은 실패해도 오류를 무시하고 `Address copied` 토스트를 보인다. `writeText`는 Promise를 돌려주므로 프로토타입의 `try/catch`로는 권한 거부를 잡지 못한다. (가) 결과와 관계없이 바로 `Address copied`(프로토타입과 같음, 실패해도 성공으로 보임) (나) 쓰기가 끝난 뒤 성공이면 `Address copied`, 실패면 지정 문구(문구 지정 필요, 토스트가 늦게 뜰 수 있음) 중 정해 달라. | 클립보드 쓰기가 성공하면 `Address copied`, 실패하면 `Copy failed. Select the address and copy it.`를 보인다. 실패를 성공처럼 보이지 않는다. 지연은 따로 다루지 않는다. (테스트 판단: Claude) |
| Q3 | 금액 표시의 반올림 방식: AC2 · AC3 · AC5는 소수 0자리, AC9는 소수 2자리로 표시하라고만 정한다. 기존 `fmt`(`toLocaleString`)는 절반을 0에서 먼 쪽으로 올린다. 이대로면 잔액 420,000.6, 필요 금액 300,000일 때 Free to withdraw가 `120,001`로 실제(120,000.6)보다 크게 보이고, 잔액 299,999.6, 필요 금액 300,000이면 두 칸이 모두 `300,000`인데 경고 배너가 뜬다. (가) `fmt` 그대로 (나) 칸마다 방향 지정(예: Free to withdraw는 내림, Needed for open offers는 올림 — LPC-007 Withdraw 모달의 값과 맞는지 함께 확인 필요) (다) 그 밖의 규칙 중 정해 달라. | fmt(toLocaleString) 반올림을 그대로 쓴다. 음수 0은 0으로 보인다("0.0%", "0.00"). (공통 결정 D14, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q4 | 금액 계산의 수 표현: 잔량 합계(`order.tot − order.fill`의 합), 잔액 − 필요 금액, 잔액 < 필요 금액 비교를 무엇으로 계산하는가? (가) 프로토타입처럼 JavaScript 수 — 0.1 + 0.2 오퍼에 잔액 0.3이면 같은 금액인데 경고 배너가 뜬다 (나) USDC 최소 단위(소수 6자리) 정수 — 경계가 정확하지만 데이터 변환 규칙이 필요하다. 공통 기준 B22(금액과 수량은 부동소수로 계산하지 않는다)는 `specs/_baseline.md`의 "API가 있는 변경" 절에 있어 API가 없는 이 화면에 적용되는지도 함께 정해 달라. | B22를 API가 없는 화면 계산에도 적용한다. (다) 금액은 USDC 최소 단위(소수 6자리) 정수로 계산하고, 비율 경계는 곱셈으로 바꿔 정수끼리 비교한다(예: debt×100 ≥ value×LLTV). 반올림은 표시할 때 한 번만 한다. (공통 결정 D4, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q5 | 잔액 부족 경고의 기준이 Offers 화면과 다르다. 이 기획 문서 A. 요약("잔액이 그보다 작으면 경고 — 해당 오퍼는 Unfillable")과 배너 문구 `… Those offers show Unfillable until USDC is deposited.`는 열린 오퍼 잔량 합계 > 잔액일 때 뜬다. lpc-offers.md(같은 기획서 LP-02) 프로토타입 `lpUnfill`은 오퍼마다 `tot − fill > lpBal`일 때만 그 오퍼에 Unfillable을 붙인다. 예: 잔량 200,000 오퍼 2건, 잔액 250,000이면 Wallet에는 배너가 뜨지만 Offers에는 Unfillable 오퍼가 없다. Free to withdraw의 보조 문구 `Without making an open offer Unfillable`도 오퍼별 기준이라면 실제보다 작은 값을 보이는 셈이다. (가) 배너 조건과 문구를 그대로 둔다 (나) 조건은 두고 배너 문구를 합계 기준에 맞게 바꾼다(문구 지정 필요) (다) 배너 조건을 오퍼별 판정(어느 한 오퍼라도 잔량 > 잔액)으로 바꾼다(AC6 · AC7 · EX2 · EX3과 필요 금액 경고 표시 조건이 바뀜) 중 정해 달라. 지금 스펙 본문은 이 기획 문서대로 (가)다. | (나) 합계 기준 조건은 두고 배너 문구를 `The balance is below the amount open offers still need. Takes above the balance revert until USDC is deposited.`로 바꾼다. Unfillable 표시는 LPC 전체 규칙대로 오퍼별 잔액 비교(D46)다. (테스트 판단: Claude) |
