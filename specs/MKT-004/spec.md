# MKT-004: Markets › Gates 탭 — 게이트 목록 · 명단 조회

- 상태: 승인
- 기획 문서: docs/planning/mkt-gates-view.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 12개, AC 44개, 예시 22행, 미결 질문 23개(답이 빈 것 없음)
- 추정 항목: 없음(AC35는 Q23 답변으로 확정)
- 분할 제안(AC 40개 초과): 스펙은 그대로 두고, 따로 개발 · 검증할 수 있는 단위는 다음과 같다.
  - 게이트 목록 카드(R1~R8): AC1~AC18, AC39, EX2~EX8, EX12, EX18, EX19, EX22
  - 게이트 선택과 키보드 · 포커스(R9): AC19~AC23, AC37, AC40~AC43, EX1
  - 명단 카드와 버튼(R10~R12): AC24~AC34, AC38, EX9~EX11, EX13~EX17, EX20, EX21
  - 공통(id, 역할, 버튼 모양): AC35, AC36, AC44는 각 단위에서 해당 컨트롤만 판정한다
- 기획 문서 안에서 서로 다른 곳
  - Sync 상태: 화면 설명 B는 "Synced · Pending · Out of sync" 3가지, 범위 목록은 "Synced, Out of sync", 프로토타입 `vGates`는 Synced · Out of sync · `—`만 만든다. Q2 답변(Pending을 두지 않음, 프로토타입)으로 R6, AC14, AC25, EX2, EX9를 Synced · Out of sync · `—`로 확정했다.
  - 명단 카드의 동기화 상태: 화면 설명 C는 게이트를 누르면 "명단 · 동기화 상태"를 보인다고 하나 프로토타입 명단 카드에는 동기화 상태 요소가 없다. Q12 답변으로 명단 카드 제목 줄에 Sync를 보인다(AC38).
  - 청산자 명단: 범위 제외와 공통 문서 2장은 "게이트별 청산자 명단 분리"를 2단계로 두는데, 1단계로 그리는 프로토타입은 청산자를 게이트별로 거르고(`lGate`) "added and removed per gate" 설명을 보인다. Q3 답변으로 모든 Liquidator 게이트에 같은 명단을 보인다. Q15 답변으로 검토 중 청산자 요청은 `payload.gate`를 대조하지 않고, 설명 문구는 프로토타입 그대로 둔다(AC9, AC32, AC33).
  - 목록 제목 수: 프로토타입은 제목 `Gates · n`을 Registered 게이트만 세고, 표에는 모든 게이트를 그린다. Q4 답변으로 제목 수를 표의 행 수로 확정했다(AC1).
- 사람이 다시 볼 답변: Q7 · Q9(남은 부분은 Q16 답변으로 반영함), Q11(2)(남은 부분은 Q14 답변으로 반영함), Q12(답의 값 목록에 Pending이 있으나 Q2 답으로 Pending이 없어 Synced · Out of sync · `—`로 옮김)
  - Enter 게이트 Members 수: 프로토타입이 EG-01만 기본 인원 211을 코드에 직접 적었다. 화면 결과를 바꾸지 않도록 예시 데이터에 `base` 필드를 더하는 것으로 옮겼다(5.2).
- 범위에서 뺀 것
  - [Retry sync], [+ Add liquidator], 청산자 Remove의 동작: MKT-005가 맡는다. 이 스펙은 버튼의 표시와 활성 조건만 정한다.
  - [+ Register gate] 모달: MKT-006이 맡는다. 이 스펙은 버튼 위치와 모달 연결만 정한다.
  - 게이트 Remove 버튼과 게이트 Status의 "Removal pending" 표시(`gate_remove` 요청): 게이트 해제는 2단계다(프로토타입 class `p2`, `T2`). 1단계에서는 `gate_remove` 요청이 생기지 않는다.
  - Dashboard의 Out of sync 게이트 수 집계: DASH-001 범위다.
  - 마켓 상세 · 볼트 상세 Overview의 게이트 표시와 마켓 · 볼트 등록 확인(화면 설명 A): MKT-007, EARN-004, MKT-003, EARN-003 범위다(00-common 3장).
  - 화면 머리(H1 Markets, [+ Register market])와 탭 줄(Markets · Gates): MKT-001이 제공한다.
  - 명단 자동 동기화 · 초기 적재 · 동기화 재시도 자체의 처리: 이 스펙은 데이터에 담긴 결과를 보여 주기만 한다.

## 1. 목적

운영자가 Markets 화면의 Gates 탭에서 DAP 게이트(Enter · Liquidator · Vault)별 사용처, 명단 인원, 동기화 상태를 한눈에 보고, 게이트를 골라 그 게이트의 명단(최근 변경과 예외, 청산자)을 확인할 수 있게 한다.

## 2. 범위

### 포함

- Gates 탭 본문의 게이트 목록 카드: 제목과 게이트 수, [+ Register gate] 버튼 위치, 10열 표, 아래 설명 문구
- 열별 값 판정: Members, Pending / Failed, Used by, Sync, Basis, Status
- 게이트 선택: 기본 선택, 행을 눌러 선택, 선택 행 표시
- Enter · Vault 게이트 명단 카드: [Retry sync] 버튼의 표시와 활성 조건, 자동 동기화 설명, Vault 결정 대기 배너, 초기 적재 배너, 명단 표, 전체 인원 수
- Liquidator 게이트 명단 카드: [+ Add liquidator] 버튼 위치, 설명, 청산자 표, Remove 버튼의 표시 조건
- 예시 데이터 필드 추가(5.2)

### 제외

- [Retry sync], [+ Add liquidator], 청산자 Remove를 눌렀을 때의 동작(MKT-005)
- [+ Register gate] 모달의 내용(MKT-006)
- 게이트 해제(Remove 버튼, Removal pending 상태)와 게이트별 청산자 명단 분리(2단계). 1단계에서는 모든 Liquidator 게이트에 같은 청산자 명단을 보인다([답변 Q3])
- 선택한 게이트를 화면 주소에 담아 복원하는 것([답변 Q5])
- 입력 데이터의 형식 검증(5.1, [답변 Q1])
- Dashboard 집계(DASH-001)
- 화면 설명 A의 마켓 상세 · 볼트 상세 Overview의 게이트 표시(MKT-007, EARN-004)와 마켓 · 볼트 등록 확인이 등록 게이트인지 보는 것(MKT-003, EARN-003): 00-common 3장이 그 화면을 다른 스펙에 나눴다
- 화면 머리, 탭 줄, 화면 틀, 메뉴, 역할 전환, 공통 부품(표, 배지, 버튼, 카드)(FND-001, MKT-001)

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | Gates 탭 본문 맨 위에 게이트 목록 카드를 둔다. 제목은 `Gates · <수>`, 오른쪽에 [+ Register gate] 버튼, 그 아래 표, 표 아래 설명 문구를 둔다. 표는 데이터 `gates`의 모든 게이트를 데이터 순서대로 한 행씩 그린다 | [기획] 1단계 화면 MKT-04, 프로토타입 `vGates` |
| R2 | 표의 열은 Gate, Type, Contract, Members, Pending / Failed, Used by, Sync, Basis, Status, 이름 없는 열 순서의 10개다. Gate는 `name`, Type은 `kind`, Contract는 `addr`를 그대로 보인다. 마지막 열은 1단계에서 비운다 | [기획] 범위 "열 10개", 프로토타입 `vGates`(Remove는 `p2`) |
| R3 | Members: Enter · Vault 게이트는 게이트의 `base`(없으면 0)에 그 게이트 명단 행 중 상태가 `Member`인 행 수를 더한 값, Liquidator 게이트는 그 게이트 청산자 중 상태가 `Member`인 수 | [기획] 프로토타입 `gMembers` |
| R4 | Pending / Failed: Enter · Vault 게이트는 `<명단 행 중 상태에 "pending"이 든 수> / <"failed"가 든 수>`(대소문자 무시). Liquidator 게이트는 `<검토 중 청산자 요청 수(게이트와 관계없이)> / 0` | [기획] 프로토타입 `vGates`의 `pf`, [답변 Q15] |
| R5 | Used by: Vault 게이트는 그 게이트를 쓰고 상태가 Deactivated가 아닌 볼트 수, Enter · Liquidator 게이트는 그 게이트를 Enter 또는 Liquidator 게이트로 쓰면서 마켓 상태 표시가 Active 또는 Pending이거나 Active 포지션이 있는 마켓 수. `<수> vault(s)` 또는 `<수> market(s)`로 보인다 | [기획] 화면 설명 B "Used by", 프로토타입 `gateUse`, `useLbl` |
| R6 | Sync: 게이트 `st`가 Registered가 아니면 `—`. Registered인 Enter · Vault 게이트는 Synced · Out of sync 중 하나다(1단계에 Pending 상태를 두지 않는다). 명단 행 중 상태가 `Member`도 `Removed`도 아닌 행이 없으면 Synced(정상 배지), 하나 이상이면 Out of sync(경고 배지)다. Liquidator 게이트는 Registered이면 Synced. Out of sync 행은 행 전체를 경고 강조한다 | [기획] 화면 설명 B, 프로토타입 `gOut`, [답변 Q2] |
| R7 | Basis: Enter · Vault 게이트는 `Auto · KYC · PC classification · POA · AML`, Liquidator 게이트는 `Approval · KYB + address designation letter` | [기획] 1단계 화면, 프로토타입 `vGates` |
| R8 | Status: 게이트 `st`를 배지로 보인다. Registered는 정상 색조, 그 밖은 중립 색조 | [기획] 프로토타입 `vGates`(Removal pending 분기는 2단계라 제외) |
| R9 | 게이트 선택: 처음에는 Registered인 첫 게이트를 선택한다. 행을 누르거나 Gate 칸의 이름 링크를 키보드로 실행하면 그 게이트를 선택하고 목록 카드 아래의 명단 카드를 그 게이트로 바꾼다. 선택된 행은 다른 행과 구분해 표시한다. 선택은 화면 주소에 담지 않으며, 메뉴를 누르거나 새로 고치면 처음 선택으로 돌아간다. 같은 Markets 화면 안에서 Gates 탭과 Markets 탭을 오가는 동안에는 선택을 유지하고, 메뉴를 누르거나 다른 화면으로 가면 선택을 비운다 | [기획] 화면 설명 C "게이트 행을 누르면", 프로토타입 `vGates`의 `sel`, [답변 Q5], [답변 Q8], [답변 Q20] |
| R10 | 선택한 게이트가 Enter 또는 Vault이면 명단 카드를 보인다: 제목 `Members · <게이트 이름>`, 제목 줄의 Sync 표시, [Retry sync] 버튼(R6의 Out of sync 조건일 때만 활성), 유형별 자동 동기화 설명, Vault이면 결정 대기 배너, 게이트에 `initial`이 참이면 초기 적재 배너, 명단 표(Investor, Wallet, Status, Reason, Requested, On-chain), 표 아래 전체 인원 문구 | [기획] 화면 설명 C · D, 1단계 화면, 프로토타입 `vGates`, [답변 Q12] |
| R11 | 선택한 게이트가 Liquidator이면 명단 카드를 보인다: 제목 `Members · <게이트 이름>`, 제목 줄의 Sync 표시, [+ Add liquidator] 버튼, 설명, 청산자 표(Liquidator, Address, Status, Added, Liquidations (30d), Last liquidation, 이름 없는 열). 상태가 Member이고 해제 요청이 검토 중이 아닌 청산자 행에만 [Remove] 버튼을 둔다 | [기획] 화면 설명 E, 프로토타입 `vGates`, [답변 Q12] |
| R12 | [+ Register gate]는 MKT-006의 Register gate 모달, [+ Add liquidator]는 MKT-005의 청산자 추가 모달을 여는 자리다. [Retry sync]와 [Remove]를 눌렀을 때의 동작은 MKT-005가 정한다. 연결의 형태(호출 이름과 인자)는 MKT-005 · MKT-006이 정하고, 이 스펙은 선택 게이트 `id`(Remove는 청산자 주소와 게이트 `id`)를 넘기는 버튼의 위치만 정한다. 이 스펙은 대상 스펙의 모달을 열지 않는다. 대상 스펙이 구현되기 전에도 네 버튼은 보이고 누를 수 있으며(표시 · 활성 조건은 R10, R11대로), 눌러도 화면이 바뀌지 않는다 | [기획] 범위 "이번 범위에서 빼는 것", 00-common 3장 스펙 사이의 경계, [답변 Q11], [답변 Q14] |

## 4. 수용 기준 (AC)

용어

- "게이트의 명단 행": 데이터 `enter`의 행 중 `gate`가 그 게이트의 `id`인 행. `gate`가 없거나 `null`이거나 빈 문자열인 행은 `EG-01`의 행으로 본다(00-common 8장 `eGate`의 `||`).
- "게이트의 청산자": 데이터 `liqs`의 모든 행. 행의 `gate` 값과 관계없이 모든 Liquidator 게이트가 같은 명단을 쓴다([답변 Q3]).
- "자동 게이트": `kind`가 Enter 또는 Vault인 게이트.
- "마켓 상태 표시": 00-common 8장 `mStatus`. 기준 시각은 데이터 `today`.
- "행 경고 강조": 표 행에 class `hl-warn`이 있다. "행 오류 강조": 표 행에 class `hl-bad`가 있다(프로토타입 `vGates`의 행 class). 두 class의 모양은 FND-001 공통 부품이 정한다.

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | Gates 탭을 연다 | 화면을 그린다 | 게이트 목록 카드 제목이 `Gates · ` 뒤에 표의 본문 행 수(`gates`의 항목 수, `st`와 무관)를 `fmt(n, 0)`으로 붙인 문자열이다 | [기획] 프로토타입 `vGates`, [답변 Q4], [답변 Q10] |
| AC2 | R1 | Gates 탭을 연다 | 화면을 그린다 | 표의 본문 행 수가 데이터 `gates`의 항목 수와 같고, 행 순서가 데이터 순서와 같다 | [기획] 프로토타입 `S.gates.map` |
| AC3 | R1 | Gates 탭을 연다 | 화면을 그린다 | 카드 제목 오른쪽에 [+ Register gate] 버튼이 있고, 표 아래에 4.1 EX12의 설명 문구가 있다 | [기획] 1단계 화면 |
| AC4 | R2 | 게이트 행 하나 | 화면을 그린다 | 헤더가 R2의 10개 열 순서와 같고, Gate · Type · Contract 칸이 각각 `name`, `kind`, `addr` 값과 같다 | [기획] 1단계 화면 |
| AC5 | R2 | 모든 게이트 행 | 화면을 그린다 | 마지막 열 칸에 버튼이나 글자가 없다 | [기획] 프로토타입 Remove `p2` · `T2` |
| AC6 | R3 | 자동 게이트 | Members를 계산한다 | 값 = 게이트 `base`(없으면 0) + 게이트의 명단 행 중 `st`가 `Member`인 행 수. `fmt(n, 0)`(천 단위 구분)으로 보인다 | [기획] 프로토타입 `gMembers`, [답변 Q10] |
| AC7 | R3 | Liquidator 게이트 | Members를 계산한다 | 값 = 게이트의 청산자(`liqs` 전체) 중 `st`가 `Member`인 수. `Member`가 아닌 청산자는 세지 않는다. `fmt(n, 0)`으로 보인다 | [기획] 프로토타입 `gMembers`, [답변 Q3], [답변 Q10] |
| AC8 | R4 | 자동 게이트 | Pending / Failed를 계산한다 | `<p> / <f>` 형식. p = 명단 행 중 `st`에 "pending"이 든 수, f = "failed"가 든 수, 둘 다 대소문자를 가리지 않는다. p와 f는 천 단위 구분 없이 그대로 보인다 | [기획] 프로토타입 `pf`, [답변 Q21] |
| AC9 | R4 | Liquidator 게이트 | Pending / Failed를 계산한다 | `<p> / 0` 형식. p = `requests` 중 `type`이 `liq_`로 시작하고 `status`가 In Review인 요청 수. `payload.gate`는 대조하지 않으므로 모든 Liquidator 게이트가 같은 p를 보인다. p는 천 단위 구분 없이 그대로 보인다 | [기획] 프로토타입 `pf`, [답변 Q15], [답변 Q21] |
| AC10 | R5 | Vault 게이트 | Used by를 계산한다 | 수 = `vaults` 중 볼트 게이트 주소(`vg`, 값이 없으면 `DEF_VG`)가 게이트 `addr`와 같고 `status`가 Deactivated가 아닌 볼트 수 | [기획] 프로토타입 `gateUse`, 00-common 8장 `vVG` |
| AC11 | R5 | Enter 또는 Liquidator 게이트 | Used by를 계산한다 | 수 = `markets` 중 Enter 게이트 주소(`eg`, 없으면 `DEF_EG`) 또는 Liquidator 게이트 주소(`lg`, 없으면 `DEF_LG`)가 게이트 `addr`와 같고, 마켓 상태 표시가 Active 또는 Pending이거나 그 마켓에 `status`가 Active인 포지션이 있는 마켓 수 | [기획] 프로토타입 `gateUse`, 00-common 8장 `mEG` · `mLG` · `mStatus` |
| AC12 | R5 | Used by 수 n | 표시한다 | Vault 게이트는 `n vault`, Enter · Liquidator 게이트는 `n market`이고, n이 1이 아니면 끝에 `s`를 붙인다. n은 `fmt(n, 0)`으로 보인다 | [기획] 00-common 8장 `useLbl`, [답변 Q10] |
| AC13 | R6 | 게이트 `st`가 Registered가 아님 | Sync를 판정한다 | 칸에 `—`만 보인다 | [기획] 프로토타입 `vGates` |
| AC14 | R6 | Registered 자동 게이트, 명단 행 중 `st`가 `Member`도 `Removed`도 아닌 행이 1개 이상 | Sync를 판정한다 | Sync는 Out of sync다. 칸에 경고 색조 배지 `Out of sync`가 있고 그 행에 행 경고 강조가 있다. `Pending`이라는 Sync 값은 나오지 않는다 | [기획] 화면 설명 B, 프로토타입 `gOut`, [답변 Q2] |
| AC15 | R6 | Registered 자동 게이트, AC14 조건의 행이 0개 | Sync를 판정한다 | 칸에 정상 색조 배지 `Synced`, 행 경고 강조가 없다 | [기획] 프로토타입 `gOut` |
| AC16 | R6 | Registered Liquidator 게이트 | Sync를 판정한다 | 명단 내용과 관계없이 정상 색조 배지 `Synced`, 행 경고 강조가 없다 | [기획] 프로토타입 `gOut`(자동 게이트만 셈) |
| AC17 | R7 | 게이트 행 | Basis를 표시한다 | 자동 게이트는 `Auto · KYC · PC classification · POA · AML`, Liquidator 게이트는 `Approval · KYB + address designation letter`. 모든 Enter 게이트에 같은 문구다 | [기획] 1단계 화면, [답변 Q6] |
| AC18 | R8 | 게이트 행 | Status를 표시한다 | `st` 값을 글자로 담은 배지. `st`가 Registered이면 정상 색조, 그 밖은 중립 색조 | [기획] 프로토타입 `vGates` |
| AC19 | R9 | 선택한 게이트가 없음(탭을 처음 엶) | 화면을 그린다 | `gates`에서 `st`가 Registered인 첫 게이트가 선택되고 그 게이트의 명단 카드가 보인다 | [기획] 프로토타입 `sel` |
| AC20 | R9 | 게이트 목록 표 | 다른 게이트 행을 누른다 | 누른 게이트가 선택되고 명단 카드가 그 게이트의 것으로 바뀐다. 명단 카드는 항상 1개만 보인다 | [기획] 화면 설명 C, 프로토타입 `onclick` |
| AC21 | R9 | 선택 게이트 id가 `gates`에 없음 | 화면을 그린다 | AC19와 같이 Registered인 첫 게이트가 선택된다 | [기획] 프로토타입 `sel` |
| AC22 | R9 | 선택 게이트 id가 `gates`에 없고 Registered 게이트도 없음 | 화면을 그린다 | 게이트 목록 카드만 보이고 명단 카드는 없다 | [기획] 프로토타입 `if(!sel)return h` |
| AC23 | R9 | 게이트가 선택됨 | 화면을 그린다 | 선택된 행에만 `aria-selected="true"`가 있고, 왼쪽 막대와 배경(`styles.css` 토큰 색)에 더해 선택을 나타내는 글자나 배지가 있다. 다른 행에는 `aria-selected="true"`, 막대, 배경, 선택 글자가 없다. 선택을 나타내는 글자는 선택 행의 Gate 칸 이름 앞의 `▸`다. 선택 행이 행 경고 강조 조건(AC14)이어도 보이는 배경은 선택 배경이고, Sync 칸의 `Out of sync` 배지 글자는 그대로 있다 | [답변 Q7], [답변 Q16] |
| AC24 | R10 | 자동 게이트 선택 | 명단 카드를 그린다 | 제목이 `Members · <게이트 name>`이고 오른쪽에 [Retry sync] 버튼이 있다 | [기획] 1단계 화면 |
| AC25 | R10 | 자동 게이트 선택 | [Retry sync]를 그린다 | 게이트의 Sync가 Out of sync일 때 활성이다. Synced이거나 `st`가 Registered가 아니면 비활성이다. 비활성이면 버튼에 `disabled` 속성이 있어 Tab 포커스가 가지 않고, 버튼 옆에 비활성 이유를 나타내는 짧은 글자가 있다. 그 글자는 Synced이면 `Synced`, 게이트 `st`가 Registered가 아니면 `Not registered`다. 명단 카드 제목 줄의 Sync 표시(AC38)와 별개로 둔다 | [기획] 프로토타입 `out?"":"disabled"`, [답변 Q2], [답변 Q9], [답변 Q16] |
| AC26 | R10 | 자동 게이트 선택 | 설명 문구를 그린다 | Enter 게이트는 4.1 EX13의 Enter 문구, Vault 게이트는 EX13의 Vault 문구를 보인다 | [기획] 프로토타입 `isV` 분기, [답변 Q6] |
| AC27 | R10 | Vault 게이트 선택 | 명단 카드를 그린다 | 중립 색조 배너로 4.1 EX13의 결정 대기 문구를 보인다. Enter 게이트에서는 이 배너가 없다 | [기획] 프로토타입 `isV` 배너, [답변 Q6] |
| AC28 | R10 | 자동 게이트 선택, 게이트 `initial`이 참 | 명단 카드를 그린다 | 경고 색조 배너로 4.1 EX13의 초기 적재 문구를 보인다. `initial`이 없거나 거짓이면 배너가 없다 | [기획] 화면 설명 C "초기 적재", 프로토타입 `sel.initial` |
| AC29 | R10 | 자동 게이트 선택 | 명단 표를 그린다 | 게이트의 명단 행을 데이터 순서대로 모두 그린다. 열 값은 Investor=`inv`, Wallet=`wallet`, Status=`st` 배지, Reason=`reason`, Requested=`req`, On-chain=`chain`. 행이 없으면 `No changes`를 보인다 | [기획] 프로토타입 `gRows`, `table(...,"No changes")` |
| AC30 | R10 | 명단 행 | Status 배지와 행 강조를 정한다 | 배지: `Member` 정상, `Removed` 중립, 그 밖에서 "failed"가 든 상태는 오류, 나머지는 경고. 행 강조: "failed"가 든 상태는("pending"이 함께 들어도) 행 오류 강조만, "failed"가 없고 "pending"이 든 상태는 행 경고 강조, 그 밖은 강조 없음. 두 판정 모두 대소문자를 가리지 않는다 | [기획] 프로토타입 명단 행 class(`/failed/i`를 먼저 봄)와 `B()` 색조 |
| AC31 | R10 | 자동 게이트 선택 | 표 아래 문구를 그린다 | `Showing recent changes and exceptions. <n> members in total.` n은 AC6의 Members 값을 `fmt(n, 0)`으로 보인 것과 같다 | [기획] 1단계 화면, [답변 Q10] |
| AC32 | R11 | Liquidator 게이트 선택 | 명단 카드를 그린다 | 제목 `Members · <게이트 name>`, 오른쪽에 [+ Add liquidator] 버튼(주 버튼 아님), 4.1 EX13의 Liquidator 설명, 청산자 표가 있다. 표는 게이트의 청산자를 데이터 순서대로 그리고 열 값은 Liquidator=`n`, Address=`addr`, Added=`added`, Liquidations (30d)=`n30`, Last liquidation=`last`. 청산자가 없으면 `No liquidators in this gate`. 명단이 하나여도 설명 문구는 EX13의 프로토타입 문구 그대로다 | [기획] 프로토타입 `vGates` else 분기, [답변 Q3], [답변 Q15] |
| AC33 | R11 | 청산자 행 | Status와 [Remove]를 정한다 | `requests` 중 `type`이 `liq_remove`, `payload.addr`가 청산자 `addr`, `status`가 In Review인 요청이 있으면 경고 배지 `Removal pending`이고 [Remove]가 없다. `payload.gate`는 대조하지 않는다. 없으면 `st` 배지(`Member` 정상, 그 밖 중립)이고, `st`가 `Member`일 때만 [Remove]가 있다 | [기획] 프로토타입 `pd`, [답변 Q15] |
| AC34 | R12 | 목록 카드와 Liquidator 명단 카드 | [+ Register gate], [+ Add liquidator], [Retry sync](활성일 때), [Remove] 중 하나를 누른다 | MKT-006 · MKT-005의 모달이 열리지 않는다. 행 선택, 명단 카드, `location.hash`가 바뀌지 않고 토스트나 안내 문구가 나오지 않는다. 네 버튼은 숨기거나 비활성으로 두지 않으며, 표시와 활성 조건은 AC25 · AC33을 지금부터 그대로 따른다. 연결의 형태(호출 이름과 인자)는 이 스펙에서 판정하지 않는다 | [기획] 00-common 3장 스펙 사이의 경계, 프로토타입 `registerGate()` · `addLiq(sel.id)`(선택 상태를 바꾸지 않음), [답변 Q11], [답변 Q14] |
| AC35 | R1, R9, R10, R11 | Gates 탭을 그린다 | 컨트롤의 id를 확인한다 | [+ Register gate] `gate-register`, 게이트를 선택하는 Gate 칸의 이름 링크(AC40) `gate-select-<게이트 id>`, [Retry sync] `gate-retry-sync`, [+ Add liquidator] `gate-add-liquidator`, 청산자 행의 [Remove] `liq-remove-<청산자 표 안 행 순번, 1부터>`. 같은 화면 안에서 id가 겹치지 않는다 | [답변 Q23] |
| AC36 | R1, R10, R11 | 현재 역할이 `ops`, `appr`, `co` 중 하나 | 화면을 그린다 | 게이트 목록, 명단 카드, 네 버튼([+ Register gate], [Retry sync], [+ Add liquidator], [Remove])의 표시와 활성 조건이 역할에 따라 달라지지 않는다 | [기획] 프로토타입 `vGates`(역할 조건 없음), 00-common 4장 역할 |
| AC37 | R9 | 기본이 아닌 게이트(예: VG-01)를 선택한 상태 | 게이트를 선택한다 / 왼쪽 메뉴의 Markets를 누르거나 다른 메뉴에서 돌아온다 / 새로 고친다 | 게이트를 선택해도 `location.hash`가 바뀌지 않는다. 메뉴를 눌러 들어오거나 새로 고친 뒤에는 선택이 AC19의 처음 선택(Registered인 첫 게이트)으로 돌아간다. 주소에 Gates 탭이 담겨 있으면 Gates 탭은 복원된다(MKT-001) | [답변 Q5] |
| AC38 | R10, R11 | 게이트가 선택됨 | 명단 카드 제목 줄을 그린다 | 제목 줄에 글자 `Sync`와 그 게이트의 목록 표 Sync 칸과 같은 값을 보인다. Synced는 정상 색조 배지 `Synced`, Out of sync는 경고 색조 배지 `Out of sync`, `st`가 Registered가 아니면 `—`. Enter · Vault · Liquidator 명단 카드 모두에 있다 | [답변 Q12], [답변 Q2] |
| AC39 | R1 | `gates`가 빈 목록 | 화면을 그린다 | 제목 `Gates · 0`, 게이트 표에 헤더와 FND-001 표 부품의 빈 표 문구 `No results`가 보이고, 명단 카드가 없다 | [답변 Q13] |
| AC40 | R9 | 게이트 목록 표 | Tab으로 Gate 칸의 이름 링크에 포커스를 옮기고 Enter를 누른다 / 행의 다른 칸을 마우스로 누른다 | 각 행의 Gate 칸 이름이 링크이고 Tab으로 포커스가 간다. Enter로 그 게이트가 선택된다(AC20과 같은 결과). 마우스로 행의 다른 칸을 눌러도 같은 게이트가 선택된다. 행 안에 버튼이 있으면 그 버튼의 클릭 · Enter는 행 선택을 일으키지 않는다. Enter로 선택한 뒤 화면을 다시 그려도 포커스는 누른 링크(`gate-select-<그 게이트 id>`)에 있다 | [답변 Q8], [답변 Q17] |
| AC41 | R9 | 게이트 목록 표 | 마우스로 Gate 칸의 이름 링크를 누른다 / 마우스로 행의 링크가 아닌 다른 칸을 누른다 | 링크를 누르면 그 게이트가 선택되고, 다시 그린 뒤 포커스가 누른 링크(`gate-select-<그 게이트 id>`)에 있다. 행의 다른 칸을 누르면 그 게이트가 선택되고, 이 화면은 포커스를 링크나 다른 컨트롤로 옮기지 않는다(다시 그린 뒤 `document.activeElement`가 `body`다) | [답변 Q18] |
| AC42 | R9 | Gate 칸 이름 링크가 아닌 요소(다른 버튼 · 링크 · 체크박스, 다른 화면의 컨트롤 포함)에 포커스가 있음 | Enter를 누른다 | 이 스펙의 Enter 처리가 적용되지 않는다. 기본 동작이 막히지 않고(`defaultPrevented`가 거짓) 게이트 선택이 바뀌지 않는다 | [답변 Q19] |
| AC43 | R9 | 기본이 아닌 게이트(예: VG-01)를 선택한 상태 | 같은 Markets 화면 안에서 Markets 탭으로 갔다가 Gates 탭으로 돌아온다 | 선택이 그대로 VG-01이고 명단 카드도 VG-01의 것이다. 메뉴를 누르거나 다른 화면으로 갔다 오면 AC37대로 처음 선택으로 돌아간다 | [답변 Q20] |
| AC44 | R1, R10, R11 | Gates 탭을 그린다 | 버튼 모양을 확인한다 | [+ Register gate]와 [Retry sync]는 주 버튼(class `btn p`), 청산자 행의 [Remove]는 작은 버튼(class `btn sm`), [+ Add liquidator]는 주 버튼이 아니다(class `p` 없음) | [답변 Q22] |

### 4.1 예시

입력은 따로 적지 않으면 `web/data/sample.js`의 `SAMPLE`(5.2의 `base` 추가 반영)이다. 기준 시각은 2026-11-17 08:00 UTC다.

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | 기본 데이터, Gates 탭을 처음 엶 | 제목 `Gates · 3`. 표 행 순서 DAP Enter Gate 01, DAP Liquidator Gate 01, DAP Vault Gate 01. 선택 게이트 EG-01, EG-01 행만 Gate 칸 이름 앞에 `▸`가 있고 보이는 배경은 선택 배경이다(Sync 칸 `Out of sync` 배지는 그대로). 명단 카드 제목 `Members · DAP Enter Gate 01`, 제목 줄 `Sync` `Out of sync`(경고 배지) | AC1, AC2, AC19, AC23, AC24, AC38 |
| EX2 | 기본 데이터, EG-01 행 | Type `Enter`, Contract `0xe61a…07c1`, Members `212`(base 211 + Member 1), Pending / Failed `2 / 1`, Used by `5 markets`, Sync `Out of sync`(AC14 조건의 행 3개: Add failed 1, Removal pending 2)와 행 경고 강조, Basis `Auto · KYC · PC classification · POA · AML`, Status `Registered` | AC4, AC6, AC8, AC11, AC12, AC14, AC17, AC18 |
| EX3 | 기본 데이터, LG-01 행 | Type `Liquidator`, Contract `0x1d0c…a4e2`, Members `2`, Pending / Failed `0 / 0`, Used by `5 markets`, Sync `Synced`, Basis `Approval · KYB + address designation letter`, Status `Registered` | AC7, AC9, AC11, AC16, AC17 |
| EX4 | 기본 데이터, VG-01 행 | Type `Vault`, Contract `0x5a7e…c310`, Members `184`(base 182 + Member 2), Pending / Failed `0 / 0`, Used by `2 vaults`, Sync `Synced`, Status `Registered` | AC6, AC8, AC10, AC12, AC15 |
| EX5 | 기본 데이터, EG-01이 세는 마켓 | MKT-T1231, MKT-1120, MKT-1209, MKT-0309A, MKT-0309B의 5개. MKT-1031(Matured, Active 포지션 없음), MKT-0909(Unregistered, 검토 중 등록 요청 없음), MKT-0612(Unregistered, `eg` 0x4f4f…0a0a)는 세지 않는다 | AC11 |
| EX6 | 기본 데이터에 `requests` 추가: `{type:"mkt_register", payload:{id:"MKT-0909"}, status:"In Review"}` | EG-01 · LG-01 Used by `6 markets` | AC11 |
| EX7 | 기본 데이터에 `positions` 추가: `{mkt:"MKT-1031", status:"Active"}` | EG-01 · LG-01 Used by `6 markets` | AC11 |
| EX8 | 기본 데이터에서 VLT-002의 `status`를 Deactivated로 바꿈 | VG-01 Used by `1 vault` | AC10, AC12 |
| EX9 | 기본 데이터, EG-01 선택 | [Retry sync] 활성(Sync `Out of sync`). 명단 행 순서와 Status: INV-0201 · Investor B `Add failed`(오류 배지, 행 오류 강조), INV-0240 · Investor D `Removal pending`(경고 배지, 행 경고 강조), INV-L002 · Institution B `Removal pending`(경고, 행 경고 강조), INV-0233 · Investor C `Member`(정상, 강조 없음). INV-0233 행 Requested `10-30 09:00`, On-chain `10-30 09:02`. 표 아래 `Showing recent changes and exceptions. 212 members in total.` | AC25, AC29, AC30, AC31 |
| EX10 | 기본 데이터에서 EG-01의 명단 행 3개(Add failed, Removal pending 2개)의 `st`를 모두 `Member`로 바꿈 | EG-01 Members `215`, Pending / Failed `0 / 0`, Sync `Synced`(행 강조 없음), 선택 시 [Retry sync] 비활성이고 옆에 `Synced` | AC6, AC8, AC15, AC25 |
| EX11 | 기본 데이터, VG-01 행을 누름 | 명단 카드 제목 `Members · DAP Vault Gate 01`, 제목 줄 `Sync` `Synced`(정상 배지), [Retry sync] 비활성(`disabled`)이고 옆에 `Synced`, Gate 칸 `▸`는 VG-01 행에만 있음, Vault 설명과 결정 대기 배너가 있고 초기 적재 배너는 없다. 행 INV-0176 · Investor A, INV-0233 · Investor C(둘 다 `Member`). 표 아래 `Showing recent changes and exceptions. 184 members in total.` | AC20, AC23, AC25, AC26, AC27, AC28, AC29, AC31, AC38 |
| EX12 | 목록 카드 설명 문구 | `Click a gate to see and manage its members — each gate has its own on-chain list. STK fixes a gate into each market when creating it, so DAP does not pick a gate per market; market registration checks that both gates of the market are registered here. A vault gate is set on the vault by STK (Curator): DAP hands over the contract address and interface, and vault registration checks that the vault's gate is registered here. A gate used by any active, pending or open-position market, or by a registered vault, cannot be removed.` | AC3 |
| EX13 | 명단 카드 문구 | Enter 설명: `Auto-sync: an investor is added when the 4 KYC items are complete and removed when any one expires, fails or hits. The rule is the same for every Enter gate; each gate keeps its own on-chain list and sync status.` Vault 설명: `Auto-sync: an investor is added when the 4 KYC items are complete — the same basis as the Enter gate. Vaults that use this gate check the list when shares are received (deposit) or sent. Each gate keeps its own on-chain list and sync status.` 결정 대기 배너: `Decision pending — when to remove a depositor. If this gate also guards sending shares, a removed depositor may be unable to withdraw.` 초기 적재 배너: `Initial load — every eligible investor is being added to this new gate. Retry sync once to push the remaining adds.` Liquidator 설명: `Liquidators are added and removed per gate, so a liquidator can serve some gates and not others (for example, where an external issuer allows only named liquidators).` | AC26, AC27, AC28, AC32 |
| EX14 | 기본 데이터에서 VG-01에 `initial: true` 추가, VG-01 선택 | 결정 대기 배너와 초기 적재 배너가 모두 보인다. VG-01은 Synced이므로 [Retry sync]는 비활성이고 옆에 `Synced`다(초기 적재 배너와 별개로 판정) | AC25, AC27, AC28 |
| EX15 | 기본 데이터, LG-01 행을 누름 | 명단 카드 제목 `Members · DAP Liquidator Gate 01`, 제목 줄 `Sync` `Synced`, [+ Add liquidator] 있음. 행 1: `Liquidator A · SPV manager`, `0x0c3e…19d4`, `Member`, `2026-10-28`, `3`, `11-02 16:40`, [Remove]. 행 2: `Liquidator B`, `0x77ab…e012`, `Member`, `2026-11-05`, `0`, `—`, [Remove] | AC32, AC33, AC38 |
| EX16 | 기본 데이터에 `requests` 추가: `{type:"liq_remove", payload:{addr:"0x77ab…e012"}, status:"In Review"}` | LG-01 Pending / Failed `1 / 0`. LG-01 선택 시 Liquidator B Status `Removal pending`(경고), [Remove] 없음. Liquidator A는 그대로 `Member`와 [Remove] | AC9, AC33 |
| EX17 | 기본 데이터에서 EG-01의 `base`를 1211로 바꿈 | EG-01 Members `1,212`. EG-01 선택 시 표 아래 `Showing recent changes and exceptions. 1,212 members in total.` | AC6, AC31 |
| EX18 | `gates`를 빈 목록으로 바꿈 | 제목 `Gates · 0`, 게이트 표에 `No results`, 명단 카드 없음 | AC1, AC39 |
| EX19 | 기본 데이터의 `gates` 끝에 `{id:"EG-02", kind:"Enter", name:"DAP Enter Gate 02", addr:"0x9b9b…0e02", st:"Pending"}` 추가 | 제목 `Gates · 4`, 표 4행(마지막 행 DAP Enter Gate 02, Sync `—`, Status 중립 배지 `Pending`). 처음 선택은 EG-01 그대로 | AC1, AC2, AC13, AC18, AC19 |
| EX20 | 기본 데이터에 `requests` 추가: `{type:"liq_remove", payload:{addr:"0x77ab…e012", gate:"LG-02"}, status:"In Review"}` | `payload.gate`가 LG-01이 아니어도 LG-01 Pending / Failed `1 / 0`. LG-01 선택 시 Liquidator B Status `Removal pending`(경고), [Remove] 없음. 설명 문구는 EX13의 Liquidator 설명 그대로 | AC9, AC32, AC33 |
| EX21 | EX19의 데이터, DAP Enter Gate 02 행을 누름 | 명단 카드 제목 `Members · DAP Enter Gate 02`, 제목 줄 `Sync` `—`, [Retry sync] 비활성(`disabled`)이고 옆에 `Not registered`. 명단 행이 없어 `No changes` | AC25, AC29, AC38 |
| EX22 | 기본 데이터에 `requests` 1,000개 추가: 각각 `{type:"liq_add", payload:{addr:"0x9999…0001"}, status:"In Review"}` | LG-01 Pending / Failed `1000 / 0`(천 단위 구분 없음) | AC9 |

## 5. 인터페이스·데이터 변경

API, DB, 이벤트, 컨트랙트 변경은 없다. 데이터는 `web/data/sample.js`의 `SAMPLE`에서 읽는다(공통 문서 7장).

| 이 스펙이 읽는 데이터 | 쓰는 필드 |
|---|---|
| `gates` | `id`, `kind`, `name`, `addr`, `st`, `base`(5.2), `initial`(5.2) |
| `enter` | `inv`, `wallet`, `st`, `reason`, `req`, `chain`, `gate` |
| `liqs` | `n`, `addr`, `st`, `added`, `n30`, `last` (`gate`는 읽지 않는다, [답변 Q3]) |
| `markets` | `id`, `status`, `mat`, `eg`, `lg` |
| `positions` | `mkt`, `status` |
| `vaults` | `vg`, `status` |
| `requests` | `type`, `status`, `payload.id`, `payload.addr` (`payload.gate`는 읽지 않는다, [답변 Q15]) |
| `today` | 마켓 상태 표시(Matured) 판정 |
| 상수 | `DEF_EG`, `DEF_LG`, `DEF_VG` |

### 5.1 입력 계약

- 보장하는 곳: 앞단이 보장한다. 형식 검증 위치는 `web/data/` 모듈 경계(나중에 백엔드 응답 스키마 검증)이고, 이 화면은 형식이 맞는 입력만 받는다. 형식 이탈 처리는 이 스펙의 범위 밖이다([답변 Q1]). Q1에 나열한 형식 이탈(최상위 목록이 없거나 배열이 아님, 필수 필드 누락이나 빈 문자열, `requests[].payload` 누락, `kind`가 세 값 밖, `base`가 음수 · 소수 · 문자열, `initial`이 boolean 아님, `today` · `markets[].mat`을 읽을 수 없음, `gates`의 `id` · `addr` 중복, `markets`의 `id` 중복)은 이 스펙에서 다루지 않는다.
- 형식에 맞는 입력 안에서 이 화면이 기본값으로 보는 것(공통 문서의 도우미 동작)
  - 선택 필드 누락: `enter[].gate`(EG-01로 본다), `markets[].eg`, `markets[].lg`(기본 게이트 주소로 본다), `vaults[].vg`(기본 게이트 주소로 본다), `gates[].base`(0으로 본다), `gates[].initial`(거짓으로 본다)
  - `enter[].gate`, `markets[].eg`, `markets[].lg`가 `null`이거나 빈 문자열: 누락과 같이 기본값으로 본다(00-common 8장 `eGate` · `mEG` · `mLG`의 `||`)
  - `requests[].payload.gate`: 값과 관계없이 읽지 않는다([답변 Q15])
  - 빈 목록: `gates`, `enter`, `liqs`, `requests`, `positions`, `vaults`
  - 볼트 `vg`가 `null`: 어느 게이트도 쓰지 않는 볼트로 본다(AC10은 `undefined`일 때만 `DEF_VG`로 바꾼다)

### 5.2 예시 데이터 필드 추가

| 대상 | 필드 | 형식 | 뜻 | 값 |
|---|---|---|---|---|
| `SAMPLE.gates`의 `EG-01` | `base` | 0 이상의 정수 | 명단 표에 행으로 나오지 않는 기존 회원 수. `VG-01`의 `base`와 같은 뜻 | 211 (프로토타입 `gMembers`의 EG-01 상수) |
| `SAMPLE.gates`의 항목 | `initial` | boolean, 선택 | 새 게이트의 초기 적재가 진행 중인지. 이 스펙은 읽기만 한다. 값을 지우는 동작은 MKT-005의 Retry sync(기획 mkt-gates-actions 프로토타입 `retrySync`의 `g.initial=false`)이고, 값을 넣는 쪽은 이 스펙에서 정하지 않는다 | 예시 데이터에는 넣지 않는다 |

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 |
|---|---|
| `gates`가 빈 목록 | 제목 `Gates · 0`, 명단 카드 없음. 표는 FND-001 표 부품의 빈 표 표시 `No results`를 보인다(AC39) [답변 Q13] |
| Liquidator 게이트가 둘 이상 | 모든 Liquidator 게이트의 명단 카드에 같은 `liqs` 명단을 보이고, Members도 같은 값이다(AC7, AC32) [답변 Q3]. 검토 중 청산자 요청은 `payload.gate`와 관계없이 모든 Liquidator 게이트의 Pending / Failed와 `Removal pending` 판정에 똑같이 반영된다(AC9, AC33) [답변 Q15] |
| 검토 중 청산자 요청의 `payload.gate`가 없는 게이트 id이거나 다른 Liquidator 게이트 id임 | 대조하지 않으므로 다른 요청과 같이 센다(AC9, AC33, EX20) [답변 Q15] |
| 선택된 행이 Out of sync라 행 경고 강조 조건임 | 보이는 배경은 선택 배경이고, Sync 칸 `Out of sync` 배지 글자로 상태를 구분한다(AC23) [답변 Q16] |
| 선택한 게이트를 두고 메뉴를 누르거나 새로 고침 | 선택이 Registered인 첫 게이트로 돌아간다(AC37) [답변 Q5] |
| 게이트의 `Member` 청산자가 1명뿐임 | 그 청산자 행에도 AC33대로 [Remove]가 보인다. 마지막 1명의 해제를 막는 것은 MKT-005가 버튼을 눌렀을 때 정한다 [기획] 프로토타입 `vGates`(인원 조건 없음), mkt-gates-actions "마지막 한 명은 해제 불가" · `rmLiq` |
| Registered가 아닌 게이트만 있음 | 목록 표에 그 게이트들이 보이고 Sync는 `—`, 기본 선택이 없어 명단 카드가 없다(AC22). 행을 누르면 그 게이트가 선택되어 명단 카드가 보이고 [Retry sync]는 비활성(AC25) [기획] 프로토타입 `sel` |
| 이미 선택된 행을 다시 누름, 행을 빠르게 두 번 누름 | 선택이 그대로 유지되고 명단 카드는 1개만 보인다(AC20) |
| 존재하지 않는 게이트 id로 선택 | AC21 |
| 자동 게이트의 명단 행이 0개 | Pending / Failed `0 / 0`, Sync `Synced`, 명단 표에 `No changes`, 전체 인원은 `base` 값 |
| Liquidator 게이트의 청산자가 0명 | Members `0`, 명단 표에 `No liquidators in this gate` |
| 게이트 이름, 투자자, 사유 등 데이터 값에 `<`, `&`, `"` 같은 문자가 있음 | 글자 그대로 보이고 HTML로 해석되지 않는다(CLAUDE.md `esc()` 규칙) |
| `lp` 역할 | Admin Portal의 Markets 화면에 들어올 수 없다. 화면 접근은 FND-001이 정한다 |
| 외부 호출 실패 | 이 스펙은 외부 호출을 하지 않는다. 데이터는 `SAMPLE`에서 읽는다 |
| [Retry sync], [Remove], [+ Register gate], [+ Add liquidator] 클릭 | 이 스펙은 동작을 정하지 않는다(MKT-005, MKT-006). 버튼의 표시와 활성 조건만 AC25, AC33을 따른다. 대상 스펙의 모달을 열지 않고 선택 · 주소가 바뀌지 않는다(AC34) [답변 Q11]. 대상 스펙이 구현되기 전에도 버튼은 보이고 누를 수 있으며, 눌러도 토스트나 안내 문구가 나오지 않는다(AC34) [답변 Q14] |
| 게이트 링크를 Enter로 눌러 선택한 뒤 화면을 다시 그림 | 포커스가 누른 링크에 남는다. 포커스를 잃으면 안 된다(AC40) [답변 Q17] |
| 마우스로 행의 링크가 아닌 칸을 눌러 선택한 뒤 화면을 다시 그림 | 선택은 바뀌고 포커스는 옮기지 않는다. 다시 그린 뒤 포커스는 `body`에 있다. 마우스로 링크를 누르면 포커스가 그 링크에 남는다(AC41) [답변 Q18] |
| Gate 칸 링크가 아닌 요소에서 Enter | 브라우저 기본 동작 그대로이고 게이트 선택이 바뀌지 않는다(AC42) [답변 Q19] |
| 같은 Markets 화면 안에서 Gates · Markets 탭을 오감 | 게이트 선택이 유지된다. 메뉴를 누르거나 다른 화면으로 가면 처음 선택으로 돌아간다(AC43, AC37) [답변 Q20] |
| Pending / Failed 수가 1,000 이상 | 천 단위 구분 없이 `1000 / 0`처럼 보인다(AC8, AC9, EX22) [답변 Q21] |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 입력 계약: 이 화면이 받는 데이터(`SAMPLE`, 이후 백엔드 응답)의 형식을 누가 보장하는가? (가) 앞단에서 검증한다 — 형식 이탈은 이 스펙에서 다루지 않는다, 검증 위치는? (나) 이 화면이 처리한다 — 5.1의 선택 필드 누락은 기본값으로 보고, 그 밖에 읽을 수 없는 값은 어떻게 보이는가? 5.1 밖에서 정해지지 않은 것: 최상위 목록(`gates`, `enter`, `liqs`, `markets`, `positions`, `vaults`, `requests`)이 없거나 배열이 아님, 필수 필드(`gates[].id` · `kind` · `name` · `addr` · `st`, `enter[]` · `liqs[]`의 표시 필드) 누락이나 빈 문자열, `requests[].payload` 누락(프로토타입은 예외 발생), `kind`가 세 값 밖(프로토타입은 Liquidator로 그림), `base`가 음수 · 소수 · 문자열, `initial`이 boolean 아님, `today` · `markets[].mat`을 읽을 수 없음(Matured로 판정되지 않아 Used by에 셈), `gates`에 같은 `id`나 같은 `addr`가 둘 이상(선택은 첫 항목, Used by는 두 게이트 모두 셈), `markets`에 같은 `id`가 둘 이상 — D2에서 정한 부분((가)면 전체): (가) 앞단이 보장한다. 형식 검증 위치는 web/data/ 모듈 경계(나중에 백엔드 응답 스키마 검증)로 하고, 화면은 형식이 맞는 입력만 받는다. 화면 스펙에서 형식 이탈 처리는 범위 밖이다. | 남은 부분 없음: D2 (가)로 전체가 정해졌다. 나열한 형식 이탈은 이 스펙에서 다루지 않는다. (테스트 판단: Claude) (반영: 2장 제외, 5.1) |
| Q2 | Sync 상태: 화면 설명 B는 Synced · Pending · Out of sync 3가지인데 범위 목록과 프로토타입은 2가지(그리고 Registered가 아니면 `—`)다. 기획 문서의 우선 규칙에 따라 본문(R6, AC14)은 3가지로 적고, Pending과 Out of sync를 가르는 조건을 비워 두었다. 프로토타입은 "pending" 행만 있어도 Out of sync로 본다. 1단계에서 Pending 상태를 두는가? 둔다면 (1) Pending과 Out of sync를 가르는 조건(예: failed 행이 있으면 Out of sync, pending 행만 있으면 Pending) (2) Pending 배지의 색조와 행 강조 (3) Pending일 때 [Retry sync] 활성 여부는? 두지 않는다면 프로토타입대로 AC14 조건이면 Out of sync로 확정한다 | 두지 않는다(프로토타입). (공통 결정 D64, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: 0장, R6, AC14, AC25, EX2, EX9) |
| Q3 | 청산자 명단: "게이트별 청산자 명단 분리"는 2단계로 제외되었는데, 1단계로 그린 프로토타입은 청산자를 게이트별로 거르고(`gate` 없으면 LG-01) "Liquidators are added and removed per gate…" 설명을 보이며 Pending / Failed도 게이트별로 센다. 1단계에서 Liquidator 게이트가 둘 이상이면 (가) 게이트별로 거른 명단을 보이는가 (나) 모든 Liquidator 게이트에 같은 명단을 보이는가? 설명 문구는 그대로 두는가? | (나) 명단 하나(모든 Liquidator 게이트에 같은 명단). 공통 문서 2장을 따른다. (공통 결정 D55, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: 0장, 2장 제외, 4장 용어 "게이트의 청산자", AC7, AC32, 5장 `liqs`, 5.1, 6장 "Liquidator 게이트가 둘 이상". 요청의 게이트 대조와 설명 문구는 Q15) |
| Q4 | 목록 제목 `Gates · n`은 Registered 게이트만 세고 표는 모든 게이트를 그린다(프로토타입). 1단계에 Registered가 아닌 게이트(예: 등록 승인 대기)가 목록에 들어올 수 있는가? 들어온다면 제목 수는 표의 행 수와 같아야 하는가? | 1단계 화면 조작으로는 들어오지 않는다(gate_register는 승인 때 Registered로 바로 추가되고 등록 대기는 요청으로만 있으며, 게이트 해제는 2단계). 데이터로 들어오면 표에 그리고, 제목 수는 D19처럼 표에 보이는 행 수로 센다. (테스트 판단: Claude) (반영: 0장, AC1, EX19) |
| Q5 | 선택한 게이트를 화면 주소에 담아, 새로고침이나 다른 메뉴에서 돌아왔을 때 선택을 유지하는가? 유지하지 않으면 항상 Registered인 첫 게이트로 돌아간다 | (나) 메뉴를 누르면 필터·선택을 초기화하고, 주소에 담긴 탭만 복원한다. (공통 결정 D15, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: 2장 제외, R9, AC37, 6장 "메뉴를 누르거나 새로 고침") |
| Q6 | 결정 대기 항목 중 이 화면에 걸리는 것을 1단계에 어떻게 두는가? (1) 볼트 게이트 제외 기준 — Vault 명단 카드의 "Decision pending" 배너를 그대로 보이는가 (2) Enter 게이트별 다른 대상 — Basis 열을 모든 Enter 게이트에 같은 문구로 고정해도 되는가 (3) 명단 반영 주체 · 서명 지갑 — 화면 표시에는 영향이 없다고 보고 이 스펙에서 다루지 않아도 되는가 (4) [확인 필요] 볼트 게이트 4종 중 DAP 게이트를 쓸 범위와 인출 때 검사되는 게이트 — Vault 명단 카드 설명(EX13 "check the list when shares are received (deposit) or sent")과 결정 대기 배너를 확인 결과 전에도 그대로 보이는가 — D3에서 정한 부분((1)~(4) 볼트 게이트 제외 기준 및 적용 범위, Enter 게이트별 대상, 명단 반영 주체): (가) 결정 전까지 현재 예시 데이터·프로토타입 값과 문구로 1단계를 개발한다. | (1) Vault 명단 카드의 "Decision pending" 배너를 그대로 보인다. (2) Basis는 모든 Enter 게이트에 같은 문구로 고정한다. (3) 이 스펙에서 다루지 않는다. (4) 카드 설명과 결정 대기 배너를 확인 결과 전에도 그대로 보인다. (테스트 판단: Claude) (반영: AC17, AC26, AC27) |
| Q7 | 선택 행 표시: 프로토타입은 선택 행에 왼쪽 막대와 배경색만 쓰고(인라인 색), 그 배경이 Out of sync 행의 경고 강조 배경을 덮는다. 레포 지침은 토큰 색만 쓰고 색만으로 상태를 구분하지 말라고 한다. (가) 왼쪽 막대 + 배경, 겹치면 선택이 우선(기본 화면에서 EG-01의 경고 강조가 안 보인다) (나) 막대만 선택 표시, 배경은 경고 강조 유지 (다) 글자 표식(예: Gate 칸 앞 기호)을 더한다 — 중 어느 것인가? AC23의 `aria-current="true"`([추정])를 그대로 두어도 되는가? | (a) 글자나 배지를 더한다. 선택 행은 막대+배경과 aria-selected로 보인다. (공통 결정 D35, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC23, 0장. 글자 내용과 경고 강조와 겹칠 때는 Q16) |
| Q8 | 게이트 행을 키보드로 어떻게 선택하는가? (가) 행에 포커스(tabindex)와 Enter · Space 처리 (나) Gate 칸의 이름을 버튼이나 링크로 만들어 그것으로 선택 (다) 둘 다. 선택 뒤 포커스는 누른 컨트롤에 남는가, 명단 카드로 옮기는가? | (나) ID 칸을 링크로 둔다(Tab, Enter). 행 클릭은 마우스용 보조로 두고, 행 안 버튼의 클릭·Enter는 행 이동을 일으키지 않는다. (공통 결정 D21, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R9, AC35, AC40. 선택 뒤 포커스 위치는 Q17) |
| Q9 | 비활성 [Retry sync]의 형태: (가) `disabled` 속성 — Tab 포커스가 가지 않는다(프로토타입) (나) `aria-disabled="true"` — 포커스는 가고 눌러도 아무 일도 없다. 비활성 이유(예: In sync)를 글자나 `title`로 보이는가? | (가) disabled 속성. 비활성 이유가 있으면 옆에 짧은 글자(예: Pending)를 함께 보여 색만으로 구분하지 않는다. (공통 결정 D6, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC25, EX11. 글자 내용은 Q16) |
| Q10 | 숫자 표시 형식: Members, 표 아래 `<n> members in total`, 제목 `Gates · <n>`, Used by의 n에 천 단위 구분을 쓰는가? (가) 그대로 `1234`(프로토타입) (나) `1,234`(00-common `fmt(n,0)`). 예시 데이터에서는 차이가 없고 1,000 이상에서 달라진다 | (나) fmt(n, 0)으로 쓴다(1,234). (공통 결정 D52, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC1, AC6, AC7, AC12, AC31, EX17) |
| Q11 | 버튼 연결: MKT-005 · MKT-006이 이 스펙 뒤에 구현된다. (1) [+ Register gate] · [+ Add liquidator] · [Retry sync] · [Remove]가 부를 연결의 형태(호출 이름과 인자: 선택 게이트 id, 청산자 주소)를 이 스펙이 정하는가, MKT-005 · MKT-006이 정하는가? (2) 대상 스펙이 구현되기 전에 버튼을 누르면 (가) 아무 일도 없음 (나) 안내 문구 (다) 버튼을 숨기거나 비활성 — 중 무엇인가? AC34의 판정 방법이 답에 따라 정해진다 — D16에서 정한 부분((2)): (나)+(다) 대상 화면으로 가는 버튼·행은 주소 이동까지만 하고(대상이 없으면 FND-001의 "Not built yet."), 대상 스펙의 모달은 열지 않는다. 이 스펙의 AC는 이동 요청까지만 판정하고 나머지는 대상 스펙에서 판정한다. | (1) 연결의 형태(호출 이름과 인자)는 대상 스펙 MKT-005·MKT-006이 정하고, 이 스펙은 선택 게이트 `id`(Remove는 청산자 주소와 게이트 `id`)를 넘기는 버튼 위치만 정한다. (2)는 D16대로다. (테스트 판단: Claude) (반영: R12, AC34, 6장 버튼 클릭 행. 모달 버튼에서 D16의 (나)+(다)가 뜻하는 형태는 Q14) |
| Q12 | 화면 설명 C는 "게이트 행을 누르면 그 게이트의 명단 · 동기화 상태"를 보인다고 하는데, 프로토타입 명단 카드에는 동기화 상태 요소가 없다(목록 표의 Sync 칸과 [Retry sync] 활성 여부뿐). 기획 문서의 우선 규칙상 본문을 따라야 하나 무엇을 보일지 정해져 있지 않다. 명단 카드에 동기화 상태(예: Sync 배지)를 따로 보이는가? 보인다면 위치와 문구는? — D1에서 정한 부분(보이는지(위치 및 문구는 남는다)): 범위(그 요소가 1단계에 있는지)는 공통 문서 2장(1단계 화면에 없는 요소는 2단계)을 따른다. 1단계에 있는 요소의 동작·값이 본문과 프로토타입에서 다르면 본문을 따른다. | 보인다. 명단 카드 제목 줄에 "Sync" 글자와 목록 Sync 칸과 같은 값·배지(Synced, Pending, Out of sync, Registered가 아니면 "—")를 둔다. (테스트 판단: Claude) (반영: R10, R11, AC38, EX1, EX11, EX15. Q2 답으로 Pending 값은 나오지 않는다) |
| Q13 | `gates`가 빈 목록일 때 게이트 표에 보일 문구: 프로토타입은 게이트 표에 빈 표 문구를 주지 않는다. 6장은 FND-001 표 부품의 빈 표 표시를 따른다고 [추정]으로 적었다. 이대로 두는가, 따로 문구(예: `No gates`)를 두는가? | FND-001 표 부품의 빈 표 표시("No results")를 따른다. (공통 결정 D37, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC39, EX18, 6장 "`gates`가 빈 목록", 0장) |
| Q14 | (Q11 답변 반영 중 생김) D16 "(나)+(다)"는 대상 화면으로 가는 버튼 · 행은 주소 이동까지만 한다고 정했지만, 이 화면의 네 버튼([+ Register gate], [+ Add liquidator], [Retry sync], [Remove])은 화면 이동이 아니라 대상 스펙(MKT-005 · MKT-006)의 모달이나 동작을 부른다. 대상 스펙이 구현되기 전에 이 버튼들을 (가) 누를 수 있게 두고 눌러도 아무 변화가 없게 하는가(MKT-001 [+ Register market]과 같음) (나) 누르면 안내 문구(예: "Not built yet.")를 보이는가 (다) 숨기거나 `disabled`로 두는가? (다)이면 AC25의 [Retry sync] 활성 조건과 AC33의 [Remove] 표시 조건은 대상 스펙 구현 뒤에만 적용되는가? | (가) 네 버튼은 보이고 누를 수 있지만 대상 스펙(MKT-005·MKT-006) 구현 전에는 눌러도 모달, 주소, 토스트, 선택이 바뀌지 않는다(MKT-001 [+ Register market]과 같음). AC25의 [Retry sync] 활성 조건과 AC33의 [Remove] 표시 조건은 지금부터 그대로 적용한다. (테스트 판단: Claude) (반영: 0장, R12, AC34, 6장 버튼 클릭 행) |
| Q15 | (Q3 답변 반영 중 생김) 모든 Liquidator 게이트가 같은 명단을 쓸 때 (1) Liquidator 게이트의 Pending / Failed(AC9)와 청산자의 `Removal pending` 판정(AC33)에서 요청의 `payload.gate`를 선택 게이트 `id`와 대조하는가, 게이트와 관계없이 모든 `liq_` 검토 중 요청을 보는가? (2) Liquidator 명단 카드의 설명 `Liquidators are added and removed per gate, so a liquidator can serve some gates and not others …`(EX13)을 그대로 보이는가, 바꾸거나 빼는가(바꾼다면 문구는)? 예시 데이터에는 Liquidator 게이트가 LG-01 하나라 결과가 같고, 게이트가 둘 이상이거나 요청에 다른 `gate`가 있으면 달라진다 | (1) 명단이 하나이므로 `payload.gate`를 대조하지 않고 게이트와 관계없이 모든 `liq_` 검토 중 요청을 본다. (2) 설명 문구는 프로토타입 문구 그대로 보인다(문구 변경은 기획 확인 뒤 후속 스펙에서 한다). (테스트 판단: Claude) (반영: 0장, R4, AC9, AC32, AC33, EX20, 5장 `requests`, 5.1, 6장 "Liquidator 게이트가 둘 이상" · "`payload.gate`가 없는 게이트 id" 행) |
| Q16 | (Q7 · Q9 답변 반영 중 생김) 색 외 구분 글자: (1) 선택된 게이트 행에 더할 글자나 배지의 내용과 위치(예: Gate 칸 앞 `▸`, 배지 `Selected`)는? 선택 행 배경과 Out of sync 행의 경고 강조 배경이 겹치면(기본 화면의 EG-01) 어느 배경이 보이는가? (2) 비활성 [Retry sync] 옆 이유 글자는 경우별로 무엇인가(Synced일 때, 게이트 `st`가 Registered가 아닐 때)? 명단 카드 제목 줄의 Sync 표시(AC38)가 이미 있으면 그것으로 이유 글자를 갈음하는가? | (1) 선택 행은 Gate 칸 이름 앞에 `▸` 글자를 더한다. 선택 배경과 경고 강조가 겹치면 선택 배경을 보이고, Out of sync는 배지 글자로 구분된다. (2) 공통 결정 D6대로 비활성 [Retry sync] 옆에 짧은 이유 글자를 둔다: Synced이면 `Synced`, 게이트 `st`가 Registered가 아니면 `Not registered`. (테스트 판단: Claude) (반영: 0장, AC23, AC25, EX1, EX10, EX11, EX14, EX21, 6장 "선택된 행이 Out of sync" 행) |
| Q17 | (Q8 답변 반영 중 생김) Gate 칸 링크를 키보드(Enter)로 눌러 게이트를 선택한 뒤 포커스는 (가) 누른 링크에 남는가 (나) 명단 카드(제목 등)로 옮기는가? 다시 그리면서 포커스를 잃는 것은 허용하지 않는가? | (가) 누른 링크에 포커스가 남는다. 다시 그리면서 포커스를 잃는 것은 허용하지 않는다. (테스트 판단: Claude) (반영: AC40, 6장 "게이트 링크를 Enter로 눌러 선택한 뒤" 행) |
| Q18 | (개발 · 검증 중 생김) 마우스로 게이트 행의 링크가 아닌 다른 칸을 눌러 선택한 뒤 포커스는 어디에 두는가? (가) 그 행의 Gate 칸 링크(`gate-select-<id>`)로 옮긴다 (나) 옮기지 않는다(다시 그리며 포커스가 사라져도 된다) (다) 그 밖. AC40은 Enter로 링크를 누른 경우만 정한다. 마우스로 링크 자체를 눌렀을 때 링크에 포커스를 두는 것도 함께 확정하는가? (현재 구현: 링크를 눌렀을 때(마우스 · Enter)만 다시 그린 뒤 그 링크에 포커스를 두고, 행의 다른 칸을 누르면 포커스를 옮기지 않아 다시 그린 뒤 포커스가 `body`로 간다. 관련 변이 web/app.ts:799 `target.tagName === 'A'` → `true`, web/app.ts:802 `if (fromLink)` → `if (true)`가 살아남음) | 현재 구현대로 (테스트 판단: Claude) (반영: AC41, 6장 "마우스로 행의 링크가 아닌 칸" 행) |
| Q19 | (개발 · 검증 중 생김) Gate 칸 링크의 Enter 처리가 다른 요소에 번지지 않아야 하는가? 즉 Gate 칸 링크가 아닌 요소(예: Earn 화면 상태 필터 체크박스 `web/views/earn.ts:74`, 다른 버튼 · 링크)에 포커스를 두고 Enter를 눌렀을 때 브라우저 기본 동작 그대로여야 한다는 것을 이 스펙의 판정 기준으로 두는가? (현재 구현: 문서 전역 `keydown`에서 href 없는 `a` 요소이고 동작이 `gate-select`일 때만 Enter를 `preventDefault` 뒤 `click()`으로 바꾸고, 다른 요소는 그대로 둔다. 관련 변이 web/app.ts:808 조건 전체 → `false`가 살아남음) | 현재 구현대로 (테스트 판단: Claude) (반영: AC42, 6장 "Gate 칸 링크가 아닌 요소에서 Enter" 행) |
| Q20 | (개발 · 검증 중 생김) 같은 Markets 화면 안에서 Gates 탭 → Markets 탭 → Gates 탭으로 오갈 때 게이트 선택을 유지하는가, Registered인 첫 게이트로 되돌리는가? R9 · AC37은 메뉴 · 새로 고침에서의 초기화만 정한다 (현재 구현: 선택을 화면 조작 상태 `ui['gate']`에 두어 같은 화면 안 탭 전환 동안 유지하고, 메뉴를 누르거나 다른 화면으로 가면 비운다) | 현재 구현대로 (테스트 판단: Claude) (반영: R9, AC43, 6장 "Gates · Markets 탭을 오감" 행) |
| Q21 | (개발 · 검증 중 생김) Pending / Failed 칸의 두 수에 천 단위 구분(`fmt(n, 0)`)을 쓰는가? Q10의 대상(Members, 전체 인원, 제목 수, Used by)에 이 칸이 없다. 1,000 이상에서 `1000 / 0`과 `1,000 / 0`으로 달라진다 (현재 구현: 천 단위 구분 없이 그대로 보인다, 예 `1000 / 0`) | 현재 구현대로 (테스트 판단: Claude) (반영: AC8, AC9, EX22, 6장 "Pending / Failed 수가 1,000 이상" 행) |
| Q22 | (개발 · 검증 중 생김) 버튼 모양: [+ Register gate]와 [Retry sync]를 주 버튼으로, 청산자 [Remove]를 작은 버튼으로 두는가? AC32는 [+ Add liquidator]가 주 버튼이 아니라는 것만 정한다 (현재 구현: 프로토타입대로 [+ Register gate] · [Retry sync]는 주 버튼(`btn p`), [Remove]는 작은 버튼(`btn sm`), [+ Add liquidator]는 주 버튼 아님) | 현재 구현대로 (테스트 판단: Claude) (반영: AC44) |
| Q23 | 다음 `[추정]` 항목을 현재 구현대로 확정하는가? 근거가 `[추정]`이면 릴리스 관문에서 미결로 센다. — AC35: 컨트롤 고정 id 이름 [+ Register gate] `gate-register`, Gate 칸 이름 링크 `gate-select-<게이트 id>`, [Retry sync] `gate-retry-sync`, [+ Add liquidator] `gate-add-liquidator`, 청산자 [Remove] `liq-remove-<청산자 표 안 행 순번, 1부터>` (현재 구현: AC35에 적힌 id 그대로, `web/views/gates.ts`의 `GATE_IDS`, `gateSelectId`, `liqRemoveId`) | 현재 구현대로 (테스트 판단: Claude) (반영: AC35 근거, 0장) |
