# LPC-007: LP Console › Withdraw (Modal)

- 상태: 승인
- 기획 문서: docs/planning/lpc-withdraw.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 13개, AC 32개, 예시 16행, 미결 질문 14개(Q3은 기획 문서로 정해져 지웠고 번호는 비워 둔다)
- 추정 항목: AC30(입력 컨트롤·버튼 id 이름, [✕]의 `wd-close` 포함)
- 기획 문서 안에서 서로 다른 곳
  - 범위 목록은 예상 표에 "부족 여부"를 넣었고, 1단계 화면·프로토타입은 표를 두 행(Wallet balance, Needed for open offers)으로 두고 부족 여부는 표 밖 경고 배너로 보인다. 기획 문서가 "범위 목록은 요약이고 세부는 화면 설명, 1단계 화면, 프로토타입을 따른다"고 정했고 세부 셋은 서로 같으므로 세부를 따랐다(R8, AC18, AC19).
  - 범위 목록의 "감사 기록"과 프로토타입 `doWithdraw`의 `lpEv`는 다르지 않다. `lpEv`(docs/planning/lpc-offers.md)는 `lpEvents`와 공통 `audit()`에 함께 기록한다. 초안의 Q3을 지우고 AC25와 5장에 옮겼다.
  - 화면 설명 C의 "[Sign and withdraw] — BitGo 서명 · USDC 전송 1 Tx"와 프로토타입(누르는 즉시 잔액 차감, 상태 `Confirmed`로 기록)이 다르다. 즉시 반영 규칙만 AC로 쓰고 서명 대기·실패 동작은 Q4에 올렸다.
  - 화면 설명 C는 금액·주소를 필수 입력으로만 적었고, 1단계 화면과 프로토타입은 금액 10000과 주소 `0x8f2A…55e1`를 미리 채운다. Q2에 올렸다.
  - 화면 설명 A·C는 잔액 부족 시 "오퍼는 Unfillable"이라고 적었고, 프로토타입 `doWithdraw`는 오퍼 상태나 `order.unfill`을 바꾸지 않는다. Q8에 올렸다.
- 범위에서 뺀 것
  - Wallet 화면(요약의 출금 가능 금액, [Withdraw] 버튼 배치, Transfers 표, [Deposit]): LPC-006 범위
  - BitGo 서명 장치 연동: 기획 문서 "이번 범위에서 빼는 것"
  - Activity 화면 표시: 공통 문서 2장의 2단계 항목
  - 화면 틀, 모달·토스트 공통 부품, 감사 기록 함수, 역할 판정: FND-001 범위
  - 오퍼 목록의 Unfillable 표시: LPC-002 범위(이 스펙과의 관계는 Q8)

## 1. 목적

승인 LP 기관 사용자가 LP Console에서 기관 대여 지갑의 USDC를 직접 입력한 주소로 출금하고, 출금 뒤 잔액이 열린 오퍼에 필요한 금액보다 작아지는지 미리 확인할 수 있게 한다.

## 2. 범위

### 포함

- Withdraw 모달: 네트워크, 출금 지갑, 지갑 잔액, 열린 오퍼에 필요한 금액 표시
- Amount 입력과 [Max], To address 입력과 안내 문구
- 출금 후 예상 표(Wallet balance, Needed for open offers)
- 검증: 금액 범위, 주소 형식, 대여 지갑 자기 주소 거절, 열린 오퍼 체결 불가 경고
- [Sign and withdraw]: 잔액 차감, Transfers 기록, 활동·감사 기록, 모달 닫기, 완료 토스트
- [Cancel], [✕]: 변경 없이 닫기

### 제외

- Wallet 화면 전체와 [Withdraw] 버튼의 위치(LPC-006). 이 스펙은 버튼을 누르면 이 모달이 열린다는 것까지만 받는다.
- BitGo 서명 장치 연동과 실제 USDC 전송
- Activity 화면(2단계)
- 모달·토스트·감사 기록 함수 등 공통 부품의 정의(FND-001이 제공한다)

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | Withdraw 모달은 LP Console(`lp` 역할)의 Wallet 화면 [Withdraw]로만 열린다. Admin Portal 역할(`ops`, `appr`, `co`)에는 출금 기능이 없다. | [기획] 정책 "내부 Admin은 LP 지갑 입출금을 대신하지 않는다", 공통 문서 4장 "`lp` 역할은 LP Console만 본다" |
| R2 | 모달 머리에 제목 "Withdraw USDC", [✕], Network, From, Wallet balance, Needed for open offers를 표시한다. | [기획] 1단계 화면 LP-M3, 프로토타입 `wdBody` |
| R3 | Needed for open offers는 로그인 기관의 오퍼 중 상태가 Open 또는 Partially Filled인 오퍼의 (총액 − 체결액) 합계다. | [기획] A. 요약 "아직 받아가지 않은 잔량 합계", 공통 문서 8장 `lpUnf`, `lpOpen`, `myLp` |
| R4 | Amount (USDC) 필수 입력과 [Max]를 둔다. [Max]는 금액을 지갑 잔액으로 채운다. | [기획] C. "금액 * … [Max]", 프로토타입 `wdBody` |
| R5 | To address 필수 입력과 안내 문구를 둔다. | [기획] C. "받을 주소 *", 1단계 화면 |
| R6 | 금액은 0보다 크고 지갑 잔액 이하여야 한다. | [기획] C. "금액 ≤ 지갑 잔액", 프로토타입 `wdBody` |
| R7 | 주소는 `0x` + 16진수 40자 형식이어야 하고, 대여 지갑 자기 주소는 거절한다. | [기획] C. "주소 형식 검사 · 대여 지갑 자기 자신은 불가", 프로토타입 `wdBody` |
| R8 | 출금 후 예상 표에 출금 후 지갑 잔액과 열린 오퍼에 필요한 금액을 표시한다. | [기획] C. "출금 후 잔액 미리보기", 1단계 화면 표 |
| R9 | 출금 후 잔액이 열린 오퍼에 필요한 금액보다 작으면 경고를 표시하되 출금을 막지 않는다. | [기획] C. "작아지면 경고(막지는 않음, 오퍼는 Unfillable · 자동 취소 없음)", 프로토타입 `wdBody` |
| R10 | 검증 오류가 있으면 오류 문구를 표시하고 [Sign and withdraw]를 비활성으로 둔다. | [기획] 프로토타입 `wdBody` |
| R11 | [Sign and withdraw]를 누르면 지갑 잔액을 차감하고, Transfers 맨 앞에 출금 기록을 추가하고, 활동 기록(`lpEvents`)과 감사 기록(`audit`)을 남기고, 모달을 닫고, 완료 토스트를 띄운다. | [기획] 이번 범위 "[Sign and withdraw]: 잔액 차감, Transfers 기록, 감사 기록", 프로토타입 `doWithdraw` |
| R12 | [Cancel]과 [✕]는 데이터를 바꾸지 않고 모달을 닫는다. | [기획] 프로토타입 `wdBody` `closeM()` |
| R13 | 입력 컨트롤(금액, 주소)과 버튼([Max], [✕], [Cancel], [Sign and withdraw])에 고정 id를 준다. | [코드] CLAUDE.md 화면 규칙 "모든 입력 컨트롤에 고정 id" |

## 4. 수용 기준 (AC)

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | 역할이 `lp`이고 Wallet 화면이 열려 있다 | [Withdraw]를 누른다 | Withdraw 모달이 열린다 | [기획] 공통 문서 3장 LPC-007 "lp_wallet (모달)" |
| AC2 | R1 | 역할이 `ops`, `appr`, `co` 중 하나다 | Admin Portal의 모든 화면을 본다 | Withdraw 모달을 여는 컨트롤이 없다 | [기획] 정책 "내부 Admin은 LP 지갑 입출금을 대신하지 않는다" |
| AC3 | R2 | 모달이 열려 있다 | 머리를 본다 | 제목 "Withdraw USDC"와 [✕]가 있다 | [기획] 1단계 화면 `<mh>` |
| AC4 | R2 | 모달이 열려 있다 | 머리 정보를 본다 | Network는 `LPW.net`, From은 `LPA.wallet` 값을 그대로 표시한다 | [기획] 프로토타입 `wdBody` kv |
| AC5 | R2 | 모달이 열려 있다 | 머리 정보를 본다 | Wallet balance는 `lpBal`을 `fmt(값, 0)` + " USDC"로, Needed for open offers는 R3 값을 `fmt(값, 0)` + " USDC"로 표시한다 | [기획] 프로토타입 `wdBody` kv |
| AC6 | R3 | `lps`의 모든 마켓 행 | Needed for open offers를 계산한다 | `lp`가 `LPA.lp`와 같고 `order.st`가 "Open" 또는 "Partially Filled"인 행만 더한다. 각 행은 `order.tot − order.fill`이다 | [기획] 공통 문서 8장 `myLp`, `lpOpen`, `lpUnf` |
| AC7 | R3 | 행의 `order`가 `null`이거나 상태가 Filled, Cancelled, Expired다 | Needed for open offers를 계산한다 | 그 행은 합계에 들어가지 않는다 | [기획] 공통 문서 8장 `lpOpen` |
| AC8 | R3 | 조건에 맞는 행이 없다 | Needed for open offers를 계산한다 | 0이다 | [기획] 공통 문서 8장 `lpUnf`(reduce 초기값 0) |
| AC9 | R4 | 모달이 열려 있다 | 금액 칸을 본다 | 라벨 "Amount (USDC)"에 필수 표시가 있고 숫자 입력 칸이다. 초기값은 Q2 답변으로 확정한다 | [기획] 1단계 화면 `LABEL: Amount (USDC) *`, `INPUT type=number` |
| AC10 | R4 | 모달이 열려 있다 | [Max]를 누른다 | 금액이 현재 `lpBal`이 되고 예상 표·검증·경고가 그 금액으로 다시 계산된다 | [기획] 프로토타입 `UI.wd.amt=S.lpBal;render()` |
| AC11 | R5 | 모달이 열려 있다 | 주소 칸을 본다 | 라벨 "To address"에 필수 표시가 있고, 칸 아래에 "Receives " + `LPW.tok` + " on " + `LPW.net` + ". Check the address — a transfer cannot be reversed."를 표시한다. 초기값은 Q2 답변으로 확정한다 | [기획] 1단계 화면, 프로토타입 `fld("To address", …, {h: …})` |
| AC12 | R5 | 주소 칸에 앞뒤 공백이 있는 값을 넣는다 | 값이 바뀐다 | 앞뒤 공백을 지운 값으로 검증하고 기록한다 | [기획] 프로토타입 `this.value.trim()` |
| AC13 | R6 | 금액이 비어 있거나 0 이하다 | 값이 바뀐다 | 오류 "Enter an amount"를 표시한다 | [기획] 프로토타입 `!(d.amt>0)` |
| AC14 | R6 | 금액이 0보다 크고 `lpBal`보다 크다 | 값이 바뀐다 | 오류 "Amount is above the wallet balance " + `fmt(lpBal, 0)` + " USDC"를 표시한다 | [기획] 프로토타입 `d.amt>S.lpBal` |
| AC15 | R6 | 금액이 0보다 크고 `lpBal` 이하다 | 값이 바뀐다 | 금액 오류가 없다 | [기획] C. "금액 ≤ 지갑 잔액" |
| AC16 | R7 | 주소가 정규식 `^0x[0-9a-fA-F]{40}$`에 맞지 않는다 | 값이 바뀐다 | 오류 "Enter a valid address (0x + 40 characters)"를 표시한다 | [기획] 프로토타입 `/^0x[0-9a-fA-F]{40}$/` |
| AC17 | R7 | 주소가 형식에 맞고 대소문자를 무시하면 `LPW.full`과 같다 | 값이 바뀐다 | 오류 "This is the lending wallet itself"를 표시한다 | [기획] 프로토타입 `d.to.toLowerCase()===LPW.full.toLowerCase()` |
| AC18 | R8 | 모달이 열려 있다 | 예상 표를 본다 | 머리 행은 "After this withdrawal", "Value"다. 첫 행 "Wallet balance"는 max(`lpBal` − 금액, 0)을 `fmt(값)`(소수 2자리) + " USDC"로, 둘째 행 "Needed for open offers"는 R3 값을 `fmt(값)` + " USDC"로 표시한다. 금액이 비어 있으면 0으로 본다 | [기획] 1단계 화면 TABLE, 프로토타입 `Math.max(left,0)`, `d.amt||0` |
| AC19 | R9 | 검증 오류가 없고 (`lpBal` − 금액) < R3 값이다 | 값이 바뀐다 | 경고 "After this withdrawal the balance is below what open offers still need. Those offers will show Unfillable and cannot be taken until USDC is deposited. They are not cancelled."를 표시하고 [Sign and withdraw]는 활성이다 | [기획] C. "경고(막지는 않음)", 프로토타입 `!errs.length&&left<unf` |
| AC20 | R9 | (`lpBal` − 금액) ≥ R3 값이거나 검증 오류가 있다 | 값이 바뀐다 | AC19의 경고를 표시하지 않는다 | [기획] 프로토타입 `!errs.length&&left<unf` |
| AC21 | R10 | 검증 오류가 하나 이상 있다 | 값이 바뀐다 | 오류 문구를 금액 오류, 주소 오류 순서로 " · "로 이어 하나의 오류 배너에 표시하고 [Sign and withdraw]를 비활성으로 둔다 | [기획] 프로토타입 `errs.join(" · ")`, `disabled` |
| AC22 | R10 | 검증 오류가 없다 | 값이 바뀐다 | 오류 배너가 없고 [Sign and withdraw]가 활성이다 | [기획] 프로토타입 `wdBody` |
| AC23 | R11 | 검증 오류가 없다 | [Sign and withdraw]를 누른다 | `lpBal`이 입력 금액만큼 줄어든다 | [기획] 프로토타입 `S.lpBal-=d.amt` |
| AC24 | R11 | 검증 오류가 없다 | [Sign and withdraw]를 누른다 | `lpXfer` 맨 앞에 `{at, t: "Withdrawal", amt: 금액, cp, st: "Confirmed"}` 한 건이 추가된다. `cp`는 주소의 앞 6자 + "…" + 뒤 4자, `at`은 공통 문서 8장 `now()`의 값이다. 기준 시각 `SAMPLE.today`에 현재 시각의 한 시간 안 경과분(`Date.now() % 3600000` 밀리초)을 더한 UTC 시각을 "MM-DD HH:MM"으로 적는다. 서명 대기·실패 상태는 Q4 답변으로 확정한다 | [기획] 프로토타입 `doWithdraw`, 공통 문서 8장 `now()`, 7장 `today` |
| AC25 | R11 | 검증 오류가 없다 | [Sign and withdraw]를 누른다 | 상세 문자열 `det` = `fmt(금액)` + " USDC to " + `cp` + " · " + `LPW.net` + " · 1 tx"로 두 곳에 한 건씩 기록한다. `lpEvents` 맨 앞에 [`now()`, "Withdrawal", `det`]를 추가하고, `audit` 맨 앞에 `{at: now(), who: ROLES[현재 역할].name, role: ROLES[현재 역할].label, action: "LP · Withdrawal", target: LPA.inv, reason: det}`를 추가한다 | [기획] 프로토타입 `lpEv("Withdrawal", …)`, docs/planning/lpc-offers.md `lpEv`, 공통 문서 8장 `audit`, 이번 범위 "감사 기록" |
| AC26 | R11 | 검증 오류가 없다 | [Sign and withdraw]를 누른다 | 모달이 닫히고 토스트 "Withdrawn " + `fmt(금액, 0)` + " USDC"가 뜬다 | [기획] 프로토타입 `closeM();toast(…)` |
| AC27 | R11 | [Sign and withdraw]를 한 번 누른다 | 반영이 끝난다 | 잔액 차감과 `lpXfer` 추가는 한 번만 일어난다 | [기획] 프로토타입 `doWithdraw`가 반영 직후 `closeM()` |
| AC28 | R12 | 모달이 열려 있고 값을 바꿨다 | [Cancel] 또는 [✕]를 누른다 | 모달이 닫히고 `lpBal`, `lpXfer`, `lpEvents`, `audit`이 바뀌지 않는다 | [기획] 프로토타입 `closeM()` |
| AC29 | R2, R8 | 출금이 반영된 뒤 | 모달을 다시 연다 | 머리의 Wallet balance와 예상 표가 차감된 `lpBal` 기준으로 계산된다 | [기획] 프로토타입 `wdBody`가 `S.lpBal`을 매번 읽음 |
| AC30 | R13 | 모달이 열려 있다 | DOM을 조회한다 | 금액 칸 `wd-amt`, 주소 칸 `wd-to`, [Max] `wd-max`, [✕] `wd-close`, [Cancel] `wd-cancel`, [Sign and withdraw] `wd-submit` id가 있고 모두 키보드로 조작된다 | [추정] id 이름, [코드] CLAUDE.md 화면 규칙 |
| AC31 | R4, R5 | 모달에서 금액·주소를 바꾼 뒤 [Cancel]·[✕]로 닫았거나 출금을 반영했다 | [Withdraw]로 모달을 다시 연다 | 금액·주소 칸은 매번 Q2로 정하는 초기값으로 다시 채워지고 직전 입력값은 남지 않는다 | [기획] 프로토타입 `lpWithdraw`가 열 때마다 `UI.wd`를 새로 채움 |
| AC32 | R11 | 검증 오류가 없다 | [Sign and withdraw]를 연달아 두 번 누른다(클릭 두 번, 또는 Enter·Space 반복) | 잔액 차감, `lpXfer` 추가, `lpEvents`·`audit` 기록, 토스트가 각각 한 번만 일어난다 | [기획] 프로토타입 `doWithdraw`가 반영 직후 `closeM()` |

### 4.1 예시

공통 입력: `SAMPLE`의 초기 데이터(`lpBal` 420000, `lps`, `LPA`, `LPW`). 주소 A = `0x8f2A6c11D4b9E07a35C8f0B2619dE74a0c3B55e1`.

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | 초기 데이터로 Needed for open offers 계산 | 300000(ORD-2207: 500000 − 200000만 포함. ORD-2101 Filled, ORD-2195 Cancelled, ORD-2040 Filled 제외, ORD-2210은 Institution B라 제외) | AC6, AC7 |
| EX2 | 금액 10000, 주소 A | 머리: Network "Base", From "0x5c3d…71a0", Wallet balance "420,000 USDC", Needed for open offers "300,000 USDC". 표: "410,000.00 USDC", "300,000.00 USDC". 오류·경고 없음, [Sign and withdraw] 활성 | AC4, AC5, AC18, AC20, AC22 |
| EX3 | 금액 150000, 주소 A | 표 Wallet balance "270,000.00 USDC". 경고 표시, [Sign and withdraw] 활성 | AC18, AC19 |
| EX4 | 금액 120000, 주소 A | 표 Wallet balance "300,000.00 USDC". 경고 없음(300000은 300000보다 작지 않음) | AC20 |
| EX5 | 금액 0, 주소 A | 오류 "Enter an amount", [Sign and withdraw] 비활성, 표 Wallet balance "420,000.00 USDC" | AC13, AC18, AC21 |
| EX6 | 금액 칸 비움, 주소 A | 오류 "Enter an amount", 표 Wallet balance "420,000.00 USDC" | AC13, AC18 |
| EX7 | 금액 -5, 주소 A | 오류 "Enter an amount", 표 Wallet balance "420,005.00 USDC" | AC13, AC18 |
| EX8 | 금액 500000, 주소 A | 오류 "Amount is above the wallet balance 420,000 USDC", 표 Wallet balance "0.00 USDC", 경고 없음 | AC14, AC18, AC20 |
| EX9 | 주소 A, [Max] 누름 | 금액 420000, 표 Wallet balance "0.00 USDC", 오류 없음, 경고 표시 | AC10, AC19 |
| EX10 | 금액 10000, 주소 A에서 마지막 글자를 뺀 39자 | 오류 "Enter a valid address (0x + 40 characters)" | AC16 |
| EX11 | 금액 10000, 주소 A의 접두 `0x`를 `0X`로 바꾼 값 | 오류 "Enter a valid address (0x + 40 characters)" | AC16 |
| EX12 | 금액 10000, 주소 `0x5c3d9a41e7b2f08c6d15ae3490bb7fc2d8e171a0`(`LPW.full` 소문자) | 오류 "This is the lending wallet itself" | AC17 |
| EX13 | 금액 10000, 주소 "  " + 주소 A + " " | 오류 없음, 기록되는 `cp`는 "0x8f2A…55e1" | AC12, AC24 |
| EX14 | 금액 500000, 주소 "0x123" | 오류 배너 "Amount is above the wallet balance 420,000 USDC · Enter a valid address (0x + 40 characters)", [Sign and withdraw] 비활성 | AC21 |
| EX15 | 금액 10000, 주소 A, [Sign and withdraw] | `lpBal` 410000. `lpXfer`는 4건이고 첫 건은 `t` "Withdrawal", `amt` 10000, `cp` "0x8f2A…55e1", `st` "Confirmed", `at`은 "11-17 08:" + 두 자리 분. `lpEvents`는 6건이고 첫 건은 종류 "Withdrawal", 상세 "10,000.00 USDC to 0x8f2A…55e1 · Base · 1 tx". `audit`은 1건이고 역할 `lp`에서 `who` "Mira Hassan", `role` "LP user · Institution A", `action` "LP · Withdrawal", `target` "INV-L001", `reason`은 위 상세와 같다. 모달 닫힘, 토스트 "Withdrawn 10,000 USDC" | AC23, AC24, AC25, AC26 |
| EX16 | `lps`에서 ORD-2207의 `st`를 "Filled"로 바꾼 데이터, 주소 A, [Max] | Needed for open offers 0, 머리 "0 USDC", 표 "0.00 USDC". 경고 없음 | AC8, AC20 |

## 5. 인터페이스·데이터 변경

API, DB 스키마, 컨트랙트 함수 변경은 없다. 서명 장치(BitGo) 요청 형식은 이번 범위 밖이다. 이 기능이 읽고 바꾸는 데이터는 `web/data/sample.js`의 기존 필드이고, 새 필드는 없다.

| 데이터 | 읽기·쓰기 | 형식 |
|---|---|---|
| `SAMPLE.lpBal` | 읽기, 쓰기(차감) | 숫자(USDC) |
| `SAMPLE.lps` | 읽기 | 공통 문서 7장. `lp`, `order`(`tot`, `fill`, `st`) 사용 |
| `SAMPLE.lpXfer` | 쓰기(맨 앞 추가) | `{at, t, amt, cp, st}`. 기존 항목과 같은 형식 |
| `SAMPLE.lpEvents` | 쓰기(맨 앞 추가) | [시각, 종류, 상세]. 기존 항목과 같은 형식 |
| `SAMPLE.audit` | 쓰기(맨 앞 추가) | `{at, who, role, action, target, reason}`. 공통 문서 8장 `audit()` 형식 |
| `ROLES` | 읽기 | 현재 역할의 `name`, `label` |
| `LPA.lp`, `LPA.inv`, `LPA.wallet` | 읽기 | 문자열 |
| `LPW.full`, `LPW.net`, `LPW.tok` | 읽기 | 문자열 |

### 5.1 입력 계약

- 사용자 입력(금액, 주소): 이 기능이 처리한다. 형식에서 벗어난 값은 예외 없이 AC13, AC14, AC16, AC17의 오류로 표시하고 [Sign and withdraw]를 비활성으로 둔다. 소수 금액의 처리는 Q5 답변으로 확정한다.
- 데이터 입력(`lpBal`, `lps`, `LPA`, `LPW`): 보장하는 곳은 Q1 답변으로 확정한다.
- 실제로 들어올 수 있는 형식 이탈
  - `lps` 행의 `order`가 `null`이다(예시 데이터에 있다). 열린 오퍼가 아닌 것으로 본다(AC7).
  - 로그인 기관의 열린 오퍼가 없다(AC8).
  - `lpBal`이 0이다. [Max]를 누르면 금액 0이 되어 "Enter an amount" 오류가 난다(AC10, AC13).

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 | 근거 |
|---|---|---|
| 금액이 비어 있음, 0, 음수 | "Enter an amount" 오류, 제출 불가 | [기획] 프로토타입 `wdBody` |
| 금액이 잔액 초과 | 잔액을 적은 오류, 제출 불가, 예상 잔액은 0.00으로 표시 | [기획] 프로토타입 `wdBody` |
| 주소 형식 오류(길이, 16진수 아닌 문자, `0X` 접두) | 형식 오류, 제출 불가 | [기획] 프로토타입 정규식 |
| 주소가 대여 지갑 자기 주소(대소문자 무관) | "This is the lending wallet itself" 오류, 제출 불가 | [기획] C. "대여 지갑 자기 자신은 불가" |
| 금액·주소 오류가 함께 있음 | 두 오류를 " · "로 이어 한 배너에 표시 | [기획] 프로토타입 `errs.join(" · ")` |
| 출금 후 잔액이 열린 오퍼 필요 금액보다 작음 | 경고만 표시, 출금 허용, 오퍼 자동 취소 없음 | [기획] C. "막지는 않음 … 자동 취소 없음" |
| 주소에 HTML 특수 문자가 들어 있음 | 형식 오류로 표시되고, 입력 칸 값은 `esc()`를 거쳐 그대로 글자로 보인다 | [코드] CLAUDE.md "사용자 입력 … `esc()`를 거친다" |
| 권한 없음(`lp`가 아닌 역할) | 출금 모달을 열 수 없다(AC2). 역할 판정 방법은 FND-001이 정한다 | [기획] 정책, 공통 문서 4장 |
| [Sign and withdraw] 중복 누름 | 한 번 누르면 반영 직후 모달이 닫혀 한 건만 반영된다(AC27, AC32) | [기획] 프로토타입 `doWithdraw` |
| 모달이 열린 채 역할이 `lp`가 아닌 값으로 바뀜 | Q12 답변으로 확정한다 | [기획] 공통 문서 4장 "선택 상자로 역할을 바꾼다" |
| 금액·주소 칸에서 Enter, Esc, 모달 바깥 클릭 | Q15 답변으로 확정한다 | [기획] 프로토타입에 form·키 처리가 없음 |
| 새로 고침, 모달이 열린 채 화면 주소 변경 | Q13 답변으로 확정한다 | [기획] 공통 문서 7장 "예시 데이터" |
| 서명 거절, 전송 실패, 확정 대기 | Q4 답변으로 확정한다 | [기획] C. "BitGo 서명 · USDC 전송 1 Tx" |
| 모달을 연 뒤 잔액이 바뀜(체결로 출금됨 등) | Q4 답변으로 확정한다 | [기획] 정책 "체결 시 지갑에서 출금" |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 입력 계약: 모달이 읽는 데이터(`lpBal`, `lps`, `LPA`, `LPW`)의 형식은 누가 보장하는가? (a) 앞단(예시 데이터·향후 백엔드 응답 검증)이 공통 문서 7장 형식을 보장하고 이 기능은 형식 이탈을 다루지 않는다, (b) 이 기능이 처리한다(예: 숫자가 아닌 `lpBal`은 `—`로 표시하고 출금 불가). | (가) 앞단이 보장한다. 형식 검증 위치는 web/data/ 모듈 경계(나중에 백엔드 응답 스키마 검증)로 하고, 화면은 형식이 맞는 입력만 받는다. 화면 스펙에서 형식 이탈 처리는 범위 밖이다. (공통 결정 D2, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q2 | 모달을 열 때 금액과 주소의 초기값은? 1단계 화면·프로토타입은 금액 10000, 주소 `0x8f2A6c11D4b9E07a35C8f0B2619dE74a0c3B55e1`를 미리 채우고, 화면 설명 C는 필수 입력만 적었다. 빈 칸으로 여는가, 프로토타입 값을 쓰는가(쓴다면 어느 데이터에서 가져오는가)? | (가) 빈 칸으로 연다. 데이터에 기본값이 있는 칸은 (다) 데이터 값을 넣는다(예: Min Deposit은 globals.minLend). (공통 결정 D22, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q4 | BitGo 연동이 범위 밖인 이 레포에서 [Sign and withdraw]는 프로토타입처럼 즉시 `Confirmed`로 반영하는가? 서명 대기 중 표시, 서명 거절·전송 실패 시 잔액·Transfers 상태(예: Pending, Failed)와 문구, 모달을 연 뒤 잔액이 바뀐 경우 제출 시 다시 검사하는지를 정해 달라. — D12에서 정한 부분(모달을 연 뒤 잔액이 바뀐 경우): (a) 실행 순간 상태·잠금·대상 존재를 다시 확인하고 어긋나면 바꾸지 않고 모달을 닫은 뒤 토스트 "Changed by another action. Try again."을 보인다. 기록하는 값은 실행 시점 값이다. 테스트는 데이터를 직접 바꿔 재현한다. — D26에서 정한 부분(서명 및 전송 처리 부분): 누르면 즉시 성공(Confirmed, Sent)으로 반영한다(프로토타입). 실패 모의는 1단계 범위 밖이다. | 남은 부분 없음: 누르면 즉시 `Confirmed`로 반영하고 서명 대기·실패 상태는 두지 않으며, 누를 때 잔액을 다시 확인해 어긋나면 반영하지 않는다. (테스트 판단: Claude) |
| Q5 | 소수 금액을 허용하는가? USDC는 소수 6자리다. 6자리를 넘는 입력은 거절, 절사, 반올림 중 무엇인가? 토스트(`fmt(금액, 0)`)와 머리 잔액(`fmt(lpBal, 0)`)이 소수를 반올림해 보여도 되는가? — D14에서 정한 부분(토스트 및 머리 잔액의 반올림 표시): fmt(toLocaleString) 반올림을 그대로 쓴다. 음수 0은 0으로 보인다("0.0%", "0.00"). — D40에서 정한 부분(허용 자릿수 부분): USDC 소수 6자리까지 허용하고, 넘는 입력은 오류로 거절한다. | 남은 부분 없음: 소수 6자리까지 받고 넘으면 오류로 거절하며, 토스트와 머리 잔액은 `fmt` 반올림 표시를 그대로 쓴다. (테스트 판단: Claude) |
| Q6 | [결정 대기] 출금 주소를 사전 등록한 주소로만 제한하는가(등록·변경은 Compliance 승인)? 제한한다면 1단계 화면의 주소 직접 입력은 어떻게 바뀌는가? — D3에서 정한 부분(LP 출금 주소 사전 등록 제한): (가) 결정 전까지 현재 예시 데이터·프로토타입 값과 문구로 1단계를 개발한다. | 1단계에서는 제한하지 않는다. 주소는 지금처럼 직접 입력한다. (테스트 판단: Claude) |
| Q7 | [확인 필요] 출금 시 BitGo 정책(한도, 추가 승인)과 가스비 부담 주체. 한도가 있으면 금액 검증에 넣는가, 가스비가 USDC 잔액에서 빠지면 예상 표에 반영하는가? — D3에서 정한 부분([확인 필요] 출금 BitGo 정책 및 가스비): (가) 결정 전까지 현재 예시 데이터·프로토타입 값과 문구로 1단계를 개발한다. | 1단계에서는 한도 검증과 가스비 반영을 넣지 않는다. 예상 표는 지금처럼 잔액과 필요 금액만 보인다. (테스트 판단: Claude) |
| Q8 | 화면 설명은 잔액 부족 시 "오퍼는 Unfillable"이라 했고 예시 데이터에는 `order.unfill` 필드가 있다. 프로토타입 `doWithdraw`는 오퍼를 바꾸지 않는다. 출금 반영 때 이 스펙이 해당 오퍼에 `unfill`을 설정하는가, 오퍼 화면(LPC-002 등)이 잔액으로 계산해 표시하는가? | 이 스펙은 오퍼(`unfill` 포함)를 바꾸지 않는다. Unfillable은 LPC-002가 잔액으로 계산해 표시한다(D46). (테스트 판단: Claude) |
| Q9 | 금액·주소 변경을 언제 반영해 예상 표, 오류, 경고, [Sign and withdraw] 상태를 다시 계산하는가? (a) 입력할 때마다: 다시 그릴 때 포커스, 커서 위치, 주소 칸의 IME 조합을 어떻게 유지하는지도 정해야 한다. (b) 칸을 벗어나거나 Enter로 확정할 때(프로토타입 `onchange`): 금액을 고친 직후 바로 [Sign and withdraw]를 누르면 버튼 상태가 이전 값 기준일 수 있다. 어느 쪽이든 [Sign and withdraw]를 누를 때 현재 칸 값으로 다시 검사하는가(Q4의 "모달을 연 뒤 잔액이 바뀐 경우"와 함께 정해도 된다)? | (a) 입력할 때마다 반영한다. IME 조합 중에는 판정을 미루고 compositionend 뒤 판정한다. 누르는 순간 현재 값으로 한 번 더 판정한다. (공통 결정 D23, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q10 | 금액이나 주소가 빈 상태로 모달이 열리면(Q2 답이 빈 칸일 때) 열자마자 오류 배너("Enter an amount · Enter a valid address …")를 보이는가, 사용자가 그 칸을 건드린 뒤에 보이는가? 어느 쪽이든 [Sign and withdraw]는 비활성이다. | 열자마자 오류 배너를 보인다(프로토타입처럼 그릴 때마다 검증). [Sign and withdraw]는 비활성이다. (테스트 판단: Claude) |
| Q11 | 비활성 [Sign and withdraw]를 어떻게 표현하는가? (a) `disabled` 속성: Tab 순서에서 빠진다. (b) `aria-disabled="true"`: 포커스는 가고, 클릭·Enter·Space로 반영되지 않게 따로 막는다. | (가) disabled 속성. 비활성 이유가 있으면 옆에 짧은 글자(예: Pending)를 함께 보여 색만으로 구분하지 않는다. (공통 결정 D6, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q12 | 모달이 열린 채 역할 선택 상자로 역할이 `lp`가 아닌 값으로 바뀌면 어떻게 하는가? (a) 모달을 닫는다, (b) 열어 두되 제출 시 역할을 다시 검사해 거절한다(검증 오류보다 먼저 검사하는지도), (c) 처리하지 않는다(Admin 역할 상태에서 출금이 반영될 수 있다). | (a) 모달을 닫는다. (공통 결정 D24, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q13 | 출금 결과(`lpBal`, `lpXfer`, `lpEvents`, `audit`)가 새로 고침 뒤에도 남는가? (a) 남지 않는다(예시 데이터 초기값으로 돌아감), (b) 남는다(저장 위치를 정해야 한다). 모달이 열린 채 화면 주소가 바뀌면 모달을 닫는가? FND-001이 공통으로 정하면 그렇게 적는다. | (가) 메모리에만 둔다(새로 고침하면 예시 데이터 초기값). 열린 모달은 새로 고침·화면 주소 변경 때 닫는다. (공통 결정 D7, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q14 | 금액 비교(> 0, ≤ 잔액, 경고 판정), 출금 후 잔액, 열린 오퍼 잔량 합계, 잔액 차감을 JS 숫자(부동소수)로 계산하는가, USDC 최소 단위(소수 6자리) 정수로 계산하는가? Q5가 "정수만 허용"이면 이 질문은 필요 없다. 공통 기준 B22(금액을 부동소수로 계산하지 않는다)는 "API가 있는 변경" 절에 있어, 이 화면에 적용되는지는 공통 기준에서 정한다. | B22를 API가 없는 화면 계산에도 적용한다. (다) 금액은 USDC 최소 단위(소수 6자리) 정수로 계산하고, 비율 경계는 곱셈으로 바꿔 정수끼리 비교한다(예: debt×100 ≥ value×LLTV). 반올림은 표시할 때 한 번만 한다. (공통 결정 D4, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q15 | 금액·주소 칸에서 Enter를 누르면 출금이 실행되는가(오류가 없을 때 [Sign and withdraw]와 같게 실행 / 실행하지 않음)? Esc나 모달 바깥 클릭으로 모달이 닫히는가, 이것은 FND-001 모달 부품이 정하는가? | FND-001 공통 모달 부품을 따른다. Esc로 닫고(Cancel과 같은 결과) 바깥 클릭으로는 닫지 않는다. 열 때 첫 입력 칸(없으면 첫 버튼)에 포커스, Tab 포커스는 모달 안에 가두고, 닫으면 연 버튼으로 포커스를 돌린다. 입력 칸 Enter는 아무 동작 없음, IME 조합 중 Enter는 무시한다. (공통 결정 D5, 테스트 판단: Claude, 루피 위임 2026-12-16) |
