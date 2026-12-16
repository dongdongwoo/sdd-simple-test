# MKT-005: Markets › Gates 조작 — 동기화 재시도 · 청산자 추가 · 해제

- 상태: 승인
- 기획 문서: docs/planning/mkt-gates-actions.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 13개, AC 35개, 예시 13행, 미결 질문 17개(그중 Q12는 APR-002 기획 문서로 정해져 철회)
- 추정 항목: AC13(입력 칸 id 이름), AC33 · AC34(APR-002 구현 전 검증 데이터를 넣는 방식)
- 사람이 먼저 볼 것
  - Q13: 공통 문서 2장은 "게이트별 청산자 명단"을 2단계로 두는데, 본문 E절 · 프로토타입은 1단계에서도 게이트별로 추가 · 해제하고 마지막 1명을 게이트별로 센다. 스펙은 지금 게이트별(AC17, AC21, AC25, AC26, AC29)로 적었지만 확정하지 않고 질문으로 올렸다. MKT-004 스펙도 같은 차이를 Q3으로 올려 두었으니 함께 정해 주세요.
  - Q3, Q4: 재시도 Tx의 확정 방식과 중복 재시도. R4와 AC9~AC12가 여기에 달렸다.
  - Q14: 기관 선택을 바꿀 때 주소 · 문서 입력값 유지(프로토타입은 다시 그리면서 초기값으로 돌아간다).
  - Q15, Q8 (4): 입력값 앞뒤 공백 저장, 주소와 문서가 둘 다 비었을 때의 안내.
  - Q17: Registered가 아닌 Liquidator 게이트의 명단 카드에서 추가 · 해제를 허용하는지.
- 사람 답변 점검: 없음(답변이 아직 없다)
- 기획 문서 안에서 서로 다른 곳
  - 본문 E절은 "KYB를 마친 기관 선택"이라 하지만, 프로토타입의 기관 후보(`LIQ_INST`)에는 KYB "In review" 기관이 있고 1단계에서는 KYB와 관계없이 [Submit for approval]이 활성이다. 한쪽을 고르지 않고 Q7로 올렸다.
  - 본문은 1단계에서 "필수 입력"을 받는다고 하고 주소 칸도 필수(`req:1`)로 표시되지만, 프로토타입 제출 처리는 주소 지정 문서만 비었는지 확인하고 주소는 확인하지 않는다. 본문을 따라 주소가 비면 제출하지 않도록 했고(AC20), 안내 문구와 형식 검사는 Q8로 올렸다.
  - 본문 B절은 Sync 상태를 Synced · Pending · Out of sync 세 가지로 적지만, 프로토타입은 Synced와 Out of sync만 쓴다. 재시도 Tx가 Submitted인 동안 무엇을 보일지가 달라지므로 Q6으로 올렸다.
  - 본문 E절은 입력에 "대상 게이트"를 넣지만, 1단계 화면에서는 게이트 선택 칸이 `p2`·`T2`(2단계)다. 1단계는 선택 칸 없이 명단 카드가 열린 게이트를 대상으로 한다(프로토타입 `addLiq(sel.id)`).
  - 공통 문서 2장은 "게이트별 청산자 명단"을 2단계로 두지만, 본문 E절("게이트별로 추가 · 해제", "게이트마다 활성 청산자 최소 1명")과 프로토타입(`rmLiq(addr,gid)`, `lGate`), 공통 문서 9장 P1은 게이트별이다. 한쪽을 고르지 않고 Q13으로 올렸다. 예시 데이터는 Liquidator 게이트가 LG-01 하나라 결과가 같고, 두 번째 Liquidator 게이트가 등록되면(MKT-006) 대상 게이트, 마지막 1명 판정, `payload.gate`가 달라진다.
  - 예시 데이터의 기존 Tx(`txs`)는 대상이 "Enter Gate 01"이지만 프로토타입은 새 Tx의 대상에 게이트 이름("DAP Enter Gate 01")을 넣는다. 프로토타입을 따랐다.
- 범위에서 뺀 것
  - Add liquidator의 자동 확인 표(`acT`): 2단계
  - Add liquidator의 게이트 선택 칸: 2단계(`p2`, `T2`)
  - 게이트 해제(`rmGate`, `gate_remove`): 2단계
  - 게이트 목록, 명단 카드, 버튼의 위치와 표시 조건: MKT-004
  - 승인 요청의 검토, 승인, 반려, 승인 후 반영: APR-002
  - 게이트 등록과 초기 적재 시작: MKT-006
  - 실패한 Tx의 조회와 재시도 화면: DAP 공통 어드민 범위(공통 문서 1장 원칙 2)

## 1. 목적

운영자가 Gates 탭에서 Enter · Vault 게이트의 실패 · 대기 중인 명단 변경을 다시 온체인에 보내고, Liquidator 게이트에 청산자를 추가하거나 해제하는 승인 요청을 올릴 수 있게 한다.

## 2. 범위

### 포함

- Enter · Vault 게이트 명단 카드의 [Retry sync] 동작: 현재 상태로 다시 판정, Gate update Tx 생성, 결과 반영, 감사 기록, 안내
- Liquidator 게이트 명단 카드의 [+ Add liquidator] 모달과 `liq_add` 승인 요청 생성
- 청산자 행의 [Remove] 동작: 마지막 활성 청산자 보호, 사유 입력 모달, `liq_remove` 승인 요청 생성

### 제외

- 자동 확인 표(2단계)
- Add liquidator의 게이트 선택 칸(2단계)
- 게이트 해제(2단계)
- 게이트 목록과 명단 조회 화면, 버튼의 위치 · 표시 · 활성 조건(MKT-004가 제공한다)
- 승인 처리와 승인 후 반영(APR-002가 제공한다)
- 화면 틀, 모달 틀, 안내(toast), 감사 기록 함수, 요청 생성 함수(`newReq`), 현재 시각 함수(`now`)(FND-001이 제공한다)
- 게이트 등록과 초기 적재 시작(MKT-006)

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | [Retry sync]를 누르면 선택된 게이트에 대해 유형 "Gate update" Tx 한 건을 만들어 Tx 기록 맨 앞에 넣는다 | [기획] 프로토타입 `retrySync`, 이번 범위 "Tx 생성" |
| R2 | [Retry sync]는 선택된 게이트의 명단 행만 다시 판정한다. Member · Removed가 아닌 행은 재시도 시점의 현재 상태(`now`)로 Add pending 또는 Removal pending이 되고 요청 시각이 갱신된다 | [기획] C절 "[Retry sync] = 그 게이트만, 재시도 시점의 현재 상태로 다시 판정", 프로토타입 `retrySync` |
| R3 | [Retry sync]는 감사 기록 한 건을 남기고 제출 안내를 띄운다 | [기획] 이번 범위 "감사 기록", 프로토타입 `retrySync` |
| R4 | 재시도 Tx가 확정되면 Tx를 Confirmed로 바꾸고 해시를 붙이며, 재시도한 게이트(확정 시점에 화면에서 선택된 게이트가 아님)의 대기 행을 확정 상태로 바꾸고 그 게이트의 초기 적재 표시를 끄고 확정 안내를 띄운다 | [기획] 이번 범위 "결과 표시", 프로토타입 `retrySync` |
| R5 | [+ Add liquidator]를 누르면 명단 카드가 열린 Liquidator 게이트를 대상으로 Add liquidator 모달이 열린다. 1단계 모달은 Institution, KYB, Liquidator address, Address designation letter 네 칸과 [Cancel], [Submit for approval]만 둔다 | [기획] 이번 범위 "[+ Add liquidator] 모달", 프로토타입 `addLiq`·`alBody`, 공통 문서 2장 |
| R6 | KYB 칸은 고른 기관의 KYB 상태를 읽기 전용으로 보인다 | [기획] E절 "KYB 상태 표시", 프로토타입 `alBody` |
| R7 | [Submit for approval]은 필수 입력이 비어 있으면 요청을 만들지 않는다 | [기획] 정책 "1단계는 체인 값 읽기 + 필수 입력만", 프로토타입 `alBody` |
| R8 | 필수 입력이 채워지면 `liq_add` 승인 요청을 만들고 모달을 닫는다 | [기획] 이번 범위 "승인 요청(liq_add)", 공통 문서 6장 |
| R9 | [Cancel]과 닫기(✕)는 요청을 만들지 않고 모달을 닫는다 | [기획] 프로토타입 `alBody`, `rmLiq` |
| R10 | [Remove]를 누른 게이트에 활성(Member) 청산자가 1명 이하이면 모달을 열지 않고 안내만 띄운다 | [기획] E절 "게이트마다 활성 청산자 최소 1명 유지", 프로토타입 `rmLiq` |
| R11 | 그 밖에는 Remove liquidator 모달을 열고 사유를 필수로 받는다 | [기획] 프로토타입 `rmLiq` |
| R12 | 사유가 채워지면 `liq_remove` 승인 요청을 만들고 모달을 닫는다 | [기획] 이번 범위 "승인 요청(liq_remove)", 공통 문서 6장 |
| R13 | APR-002의 승인 반영 뒤 추가 요청의 청산자는 그 게이트의 Member로, 해제 요청의 청산자는 Member가 아닌 상태로 명단 카드에 보인다 | [기획] 공통 문서 3장 "스펙 사이의 경계", E절 |

## 4. 수용 기준 (AC)

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | Enter 또는 Vault 게이트의 명단 카드가 열려 있고 [Retry sync]가 활성이다 | [Retry sync]를 누른다 | `txs` 맨 앞에 Tx 한 건이 더해진다. `id`는 "TX-" + 그때의 `seq.tx`이고 `seq.tx`는 1 늘어난다 | [기획] 프로토타입 `retrySync` |
| AC2 | R1 | AC1과 같다 | [Retry sync]를 누른다 | 새 Tx는 `type` "Gate update", `target` 게이트 이름, `signer` "Ops wallet", `at` 현재 시각(`now()`), `dwell` "0 min", `st` "Submitted", `stage` "", `err` "—", `parent` null이다 | [기획] 프로토타입 `retrySync` |
| AC3 | R2 | 선택된 게이트의 명단 행 중 `st`가 Member도 Removed도 아니고 `now`가 "ok"인 행 | [Retry sync]를 누른다 | 그 행의 `st`가 "Add pending"이 되고 `req`가 현재 시각이 된다 | [기획] 프로토타입 `retrySync` |
| AC4 | R2 | 선택된 게이트의 명단 행 중 `st`가 Member도 Removed도 아니고 `now`가 "ok"가 아닌 행 | [Retry sync]를 누른다 | 그 행의 `st`가 "Removal pending"이 되고 `req`가 현재 시각이 된다 | [기획] 프로토타입 `retrySync` |
| AC5 | R2 | 선택된 게이트의 명단 행 중 `st`가 Member 또는 Removed인 행 | [Retry sync]를 누른다 | 그 행의 모든 필드가 바뀌지 않는다 | [기획] 프로토타입 `retrySync` |
| AC6 | R2 | 다른 게이트에 속한 명단 행(`gate`가 다르거나, `gate`가 없어 EG-01로 보는 행과 선택 게이트가 다름) | [Retry sync]를 누른다 | 그 행의 모든 필드가 바뀌지 않는다 | [기획] C절 "그 게이트만", 공통 문서 8장 `eGate` |
| AC7 | R3 | AC1과 같다 | [Retry sync]를 누른다 | 감사 기록 맨 앞에 action "Retry sync (re-checked current status)", target 게이트 이름, reason ""인 기록 한 건이 더해진다(who, role은 현재 역할) | [기획] 프로토타입 `retrySync`, 공통 문서 8장 `audit` |
| AC8 | R3 | AC1과 같다 | [Retry sync]를 누른다 | 새 Tx id와 제출 문구를 담은 안내가 뜬다(문구는 EX3) | [기획] 프로토타입 `retrySync` |
| AC9 | R4 | 재시도로 만든 Tx가 확정된다(확정 방식은 Q3) | 확정 처리 | Tx의 `st`가 "Confirmed"가 되고 `hash`가 "0x" + 16진 4자리 + "…" + 16진 4자리 형식으로 붙는다 | [기획] 프로토타입 `retrySync` |
| AC10 | R4 | AC9와 같고, 재시도한 게이트의 행이 Add pending이다. 확정 전에 화면에서 다른 게이트를 선택했어도 같다 | 확정 처리 | 그 행의 `st`가 "Member", `chain`이 확정 시각이 된다. 다른 게이트의 행은 바뀌지 않는다 | [기획] 프로토타입 `retrySync`(확정 처리가 재시도한 게이트 `g`의 `gRows(g)`만 바꾼다) |
| AC11 | R4 | AC9와 같고, 재시도한 게이트의 행이 Removal pending이다. 확정 전에 화면에서 다른 게이트를 선택했어도 같다 | 확정 처리 | 그 행의 `st`가 "Removed", `chain`이 확정 시각이 된다. 다른 게이트의 행은 바뀌지 않는다 | [기획] 프로토타입 `retrySync` |
| AC12 | R4 | AC9와 같다 | 확정 처리 | Tx id와 재시도한 게이트 이름을 담은 확정 안내가 뜬다(문구는 EX5). 재시도한 게이트에 초기 적재 표시(`initial`)가 켜져 있었으면 꺼진다(`base` 처리는 Q5) | [기획] 프로토타입 `retrySync` |
| AC13 | R5 | Liquidator 게이트의 명단 카드가 열려 있다 | [+ Add liquidator]를 누른다 | 제목 "Add liquidator"인 모달이 열린다. 입력 칸 id는 기관 선택 `al-inst`, KYB `al-kyb`, 주소 `la`, 주소 지정 문서 `ld`이다 | [기획] 프로토타입 `alBody`, [추정] `al-inst`·`al-kyb` id |
| AC14 | R5 | AC13과 같다 | 모달을 연다 | 모달에 게이트 선택 칸과 자동 확인 표가 없다 | [기획] 공통 문서 2장(`p2`, `T2`, `acT`) |
| AC15 | R5 | AC13과 같다 | 모달을 연다 | Institution 선택 상자의 선택지는 `LIQ_INST`의 `n`을 순서대로 모두 보이고, 첫 번째가 선택되어 있다 | [기획] 프로토타입 `addLiq`·`alBody` |
| AC16 | R5 | AC13과 같다 | 모달을 연다 | 각 칸의 라벨과 도움말이 EX6과 같다. Institution, Liquidator address, Address designation letter는 필수 표시가 있고 KYB는 없다. KYB 칸은 `readonly` 입력이다(`disabled`가 아니다) | [기획] 프로토타입 `alBody`(`<input readonly>`) |
| AC17 | R5 | Registered인 Liquidator 게이트의 명단 카드에서 모달을 열었다 | 필수 입력을 채우고 [Submit for approval]을 누른다 | 요청의 `target`은 명단 카드가 열린 게이트의 `name`, `payload.gate`는 그 게이트의 `id`다(Registered가 아닌 게이트는 Q17, 게이트별 처리 자체는 Q13) | [기획] 프로토타입 `addLiq(sel.id)` → `alBody`의 `g`(선택 칸은 `p2`) |
| AC18 | R6 | 모달이 열려 있다 | Institution 선택을 바꾼다 | KYB 칸의 값이 고른 기관의 `kyb`로 바뀐다(이미 입력한 주소와 주소 지정 문서 값의 유지 여부는 Q14) | [기획] 프로토타입 `alBody` |
| AC19 | R7 | 주소 지정 문서 칸이 비었거나 공백만 있다 | [Submit for approval]을 누른다 | 요청이 만들어지지 않고 모달이 열린 채로 안내가 뜬다(문구는 EX9) | [기획] 프로토타입 `alBody` |
| AC20 | R7 | 주소 칸이 비었거나 공백만 있다 | [Submit for approval]을 누른다 | 요청이 만들어지지 않고 모달이 열린 채로 남는다(안내 문구는 Q8) | [기획] 정책 "필수 입력", 프로토타입 `fld(...,{req:1})` |
| AC21 | R8 | 주소와 주소 지정 문서가 채워져 있다 | [Submit for approval]을 누른다 | `requests` 맨 앞에 `type` "liq_add", `target` 대상 게이트 이름, `summary` "Add " + 기관 `n` + " · " + 주소, `payload` {`n`: 기관 `n`, `addr`: 주소, `gate`: 대상 게이트 `id`}, `by` 현재 역할 키, `at` 현재 시각, `status` "In Review"인 요청 한 건이 더해진다(주소의 앞뒤 공백을 지우고 저장하는지는 Q15) | [기획] 프로토타입 `alBody`, 공통 문서 6장·8장 `newReq` |
| AC22 | R8 | AC21과 같다 | [Submit for approval]을 누른다 | 요청 id는 "REQ-L-" + `seq.req`를 4자리로 0 채움이고 `seq.req`는 1 늘어난다. 감사 기록 action "Request created · Liquidator add", target 게이트 이름, reason summary가 더해지고 요청 생성 안내가 뜬다(EX8) | [기획] 공통 문서 8장 `newReq` |
| AC23 | R8 | AC21과 같다 | [Submit for approval]을 누른다 | 모달이 닫힌다 | [기획] 프로토타입 `alBody` |
| AC24 | R9 | Add liquidator 모달 또는 Remove liquidator 모달이 열려 있다 | [Cancel] 또는 ✕를 누른다 | 모달이 닫히고 `requests`, `audit`, `seq`가 바뀌지 않는다 | [기획] 프로토타입 `alBody`·`rmLiq` |
| AC25 | R10 | 대상 게이트에서 `st`가 "Member"인 청산자가 1명 이하다 | 청산자 행의 [Remove]를 누른다 | 모달이 열리지 않고 안내가 뜬다(문구는 EX12). `requests`가 바뀌지 않는다 | [기획] 프로토타입 `rmLiq` |
| AC26 | R10 | 청산자 수 판정 | [Remove]를 누른다 | 그 게이트의 청산자만 센다. `gate`가 없는 청산자는 LG-01 소속으로 센다(1단계에서 게이트별로 세는지는 Q13) | [기획] 공통 문서 8장 `lGate`, 프로토타입 `rmLiq` |
| AC27 | R11 | 대상 게이트에 Member 청산자가 2명 이상이다 | 청산자 행의 [Remove]를 누른다 | 제목 "Remove liquidator · " + 게이트 이름인 모달이 열리고, 안내 "Removed from this gate only. Other gates are not changed."와 필수 칸 Reason(textarea, id `lr`), [Cancel], [Submit for approval]이 있다 | [기획] 프로토타입 `rmLiq` |
| AC28 | R11 | Reason이 비었거나 공백만 있다 | [Submit for approval]을 누른다 | 요청이 만들어지지 않고 모달이 열린 채로 안내가 뜬다(문구는 EX11) | [기획] 프로토타입 `rmLiq` |
| AC29 | R12 | Reason이 채워져 있다 | [Submit for approval]을 누른다 | `requests` 맨 앞에 `type` "liq_remove", `target` 게이트 이름, `summary` "Remove " + 청산자 `n` + " · " + Reason, `payload` {`addr`: 청산자 주소, `gate`: 게이트 `id`}, `by` 현재 역할 키, `status` "In Review"인 요청 한 건이 더해진다(Reason의 앞뒤 공백을 지우고 저장하는지는 Q15) | [기획] 프로토타입 `rmLiq`, 공통 문서 8장 `newReq` |
| AC30 | R12 | AC29와 같다 | [Submit for approval]을 누른다 | 감사 기록 action "Request created · Liquidator remove", target 게이트 이름, reason summary가 더해지고 요청 생성 안내가 뜬 뒤 모달이 닫힌다 | [기획] 공통 문서 8장 `newReq`, 프로토타입 `rmLiq` |
| AC31 | R12 | AC29와 같다 | 요청 생성 뒤 | 다른 게이트의 청산자 행과 `liqs`의 값은 바뀌지 않는다(해제는 승인 뒤에만 반영) | [기획] E절 "요청 → 승인", 프로토타입 `rmLiq` |
| AC32 | R8 | AC21과 같다 | 요청 생성 뒤 | `liqs`는 바뀌지 않는다(추가는 승인 뒤에만 반영) | [기획] E절 "요청 → 승인", 프로토타입 `alBody` |
| AC33 | R13 | `liq_add` 요청이 APR-002에서 승인 반영됐다. APR-002 구현 전에는 승인 반영 결과와 같은 데이터(요청 `status` "Approved", 아래 `liqs` 행)를 넣어 확인한다 | Liquidator 게이트 명단 카드를 본다 | `liqs`에 {`n`: `payload.n`, `addr`: `payload.addr`, `st` "Member", `gate`: `payload.gate`} 행이 더해져(`added`, `n30`, `last` 값은 APR-002가 정한다) 그 청산자가 `payload.gate` 게이트의 Member 행으로 보인다 | [기획] 공통 문서 3장, E절, apr-request-review.md `applyReq`(liq_add). [추정] APR-002 구현 전 검증 데이터를 넣는 방식 |
| AC34 | R13 | `liq_remove` 요청이 APR-002에서 승인 반영됐다. APR-002 구현 전에는 AC33과 같은 방식으로 확인한다 | Liquidator 게이트 명단 카드를 본다 | `payload.addr` · `payload.gate`에 맞는 `liqs` 행이 목록에 남고 `st`가 "Removed"가 되어, 그 청산자는 그 게이트에서 Member가 아니고 [Remove] 버튼이 없다 | [기획] 공통 문서 3장, E절, apr-request-review.md `applyReq`(liq_remove), mkt-gates-view.md `vGates`. [추정] APR-002 구현 전 검증 데이터를 넣는 방식 |
| AC35 | R12 | AC29와 같다 | [Submit for approval]을 누른다 | 요청 `id`는 "REQ-L-" + `seq.req`를 4자리로 0 채움이고 `seq.req`는 1 늘어난다. `at`은 현재 시각이다. 요청 생성 안내 문구는 AC22와 같은 형식이다 | [기획] 공통 문서 8장 `newReq`, 프로토타입 `rmLiq` |

### 4.1 예시

모든 예시는 `web/data/sample.js`의 초기 데이터, 역할 `ops`에서 시작한다. "현재 시각"은 `now()`가 돌려주는 값이다.

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | EG-01(DAP Enter Gate 01) 명단 카드에서 [Retry sync] | `txs[0]` = {`id` "TX-90421", `type` "Gate update", `target` "DAP Enter Gate 01", `signer` "Ops wallet", `dwell` "0 min", `st` "Submitted", `stage` "", `err` "—", `parent` null}. `seq.tx` = 90422. `txs` 길이 6 | AC1, AC2 |
| EX2 | EX1 직후 `enter` 행 | INV-0201(Add failed, now ok) → "Add pending". INV-0240(Removal pending, now remove) → "Removal pending". INV-L002(Removal pending, now remove) → "Removal pending". 세 행의 `req`는 현재 시각. EG-01의 INV-0233(Member)과 VG-01 소속 두 행(INV-0176, INV-0233)은 그대로 | AC3, AC4, AC5, AC6 |
| EX3 | EX1 직후 안내와 감사 기록 | 안내 "TX-90421 submitted — status re-checked for each investor". `audit[0]` = {action "Retry sync (re-checked current status)", target "DAP Enter Gate 01", reason "", who "Ops Lee", role "Ops · requester"} | AC7, AC8 |
| EX4 | EX1의 Tx 확정 | `txs[0].st` "Confirmed", `hash` 형식 일치. INV-0201 → "Member", INV-0240 → "Removed", INV-L002 → "Removed", 세 행의 `chain`은 확정 시각. 참고(표시는 MKT-004, mkt-gates-view.md 정의로 계산): EG-01의 `gRows`는 INV-0201(Member), INV-0240(Removed), INV-L002(Removed), INV-0233(Member)이므로 Pending / Failed "0 / 0", `gOut` 0이라 Sync "Synced"이고 [Retry sync]는 비활성, `gMembers`는 EG-01 고정값 211 + Member 행 2 = 213이다(재시도 전 212). 해제 확정 2건은 Members에 반영되지 않는다(Q5) | AC9, AC10, AC11 |
| EX5 | EX4 확정 안내 | "TX-90421 confirmed — DAP Enter Gate 01 in sync" | AC12 |
| EX6 | LG-01 명단 카드에서 [+ Add liquidator] | 모달 제목 "Add liquidator". 칸: "Institution"(필수, 도움말 "Institutions onboarded through KYB", 선택지 "Institution D · Liquidation desk", "Institution E", "Institution F", 선택값 첫 번째), "KYB"(읽기 전용, 값 "Completed · 2026-10-14", 도움말 "From the institution's onboarding record"), "Liquidator address"(필수), "Address designation letter"(필수, placeholder "Attach file name", 도움말 "Signed by the institution: this address is its liquidator wallet under the agreement with DAP"). 버튼 [Cancel], [Submit for approval] | AC13, AC15, AC16 |
| EX7 | EX6 모달에서 Institution을 "Institution F"로 바꿈 | KYB 칸 값 "In review" | AC18 |
| EX8 | EX6 모달에서 Institution D, 주소 "0x3b9e…77c2", 문서 "letter-D.pdf"로 [Submit for approval] | `requests[0]` = {`id` "REQ-L-0013", `type` "liq_add", `target` "DAP Liquidator Gate 01", `summary` "Add Institution D · Liquidation desk · 0x3b9e…77c2", `payload` {`n` "Institution D · Liquidation desk", `addr` "0x3b9e…77c2", `gate` "LG-01"}, `by` "ops", `status` "In Review"}. `seq.req` 14. 안내 "REQ-L-0013 created — waiting in Approvals › Lending". `audit[0].action` "Request created · Liquidator add". 모달 닫힘. `liqs` 길이 2 그대로 | AC21, AC22, AC23, AC32 |
| EX9 | EX8과 같되 문서 칸 "   " | 안내 "Attach the address designation letter". `requests` 길이 1 그대로, 모달 열림 | AC19 |
| EX10 | LG-01 명단의 Liquidator B 행 [Remove], Reason "Agreement ended"로 [Submit for approval] | `requests[0]` = {`id` "REQ-L-0013", `type` "liq_remove", `target` "DAP Liquidator Gate 01", `summary` "Remove Liquidator B · Agreement ended", `payload` {`addr` "0x77ab…e012", `gate` "LG-01"}, `by` "ops", `status` "In Review"}. `seq.req` 14. 안내 "REQ-L-0013 created — waiting in Approvals › Lending". `audit[0].action` "Request created · Liquidator remove". `liqs[1].st` "Member" 그대로 | AC29, AC30, AC31, AC35 |
| EX11 | EX10과 같되 Reason 비움 | 안내 "Enter a reason". `requests` 길이 1 그대로, 모달 열림 | AC28 |
| EX12 | `liqs`에서 Liquidator B의 `st`를 Member가 아닌 값으로 둔 데이터, Liquidator A 행 [Remove] | 모달 열리지 않음. 안내 "At least one active liquidator must remain in this gate" | AC25, AC26 |
| EX13 | 초기 데이터, Liquidator A 행 [Remove] | 모달 제목 "Remove liquidator · DAP Liquidator Gate 01", 안내 "Removed from this gate only. Other gates are not changed." | AC27 |

## 5. 인터페이스·데이터 변경

외부 API, DB 스키마, 컨트랙트 함수 변경은 없다. 실제 체인 조회와 백엔드 연동은 범위 밖이다(공통 문서 7장). 이 기능은 `web/data/sample.js`의 상태 항목을 아래처럼 읽고 쓴다. 기존 필드의 이름과 뜻은 바꾸지 않는다.

| 항목 | 읽기 · 쓰기 | 형식 |
|---|---|---|
| `gates[]` | 읽기, `initial` 쓰기 | `id`, `kind`, `name`, `addr`, `st`. `initial`(초기 적재 중, 불리언)은 MKT-006이 켜고 이 기능이 확정 때 끈다. `base`는 Q5 |
| `enter[]` | `st`, `req`, `chain` 쓰기 | `st`는 Member, Removed, Add pending, Removal pending, Add failed 등. `now`는 재판정 결과("ok"면 추가 대상, 그 밖은 해제 대상). `gate` 없으면 EG-01 |
| `txs[]` | 맨 앞에 추가, `st`·`hash` 쓰기 | AC2의 필드. 확정 시 `st` "Confirmed", `hash` |
| `seq.tx`, `seq.req` | 1 증가 | 정수 |
| `requests[]` | 맨 앞에 추가 | 공통 문서 6장 형식. `liq_add` payload {`n`, `addr`, `gate`}. `liq_remove` payload {`addr`, `gate`}. 주소 지정 문서 값을 payload에 넣을지는 Q9 |
| `audit[]` | 맨 앞에 추가 | FND-001의 `audit` 형식 {`at`, `who`, `role`, `action`, `target`, `reason`} |
| `liqs[]` | 읽기 | `n`, `addr`, `st`, `gate`(없으면 LG-01). 쓰기는 APR-002 |
| `LIQ_INST` | 읽기 | {`n`, `kyb`}. `kyb`가 "Completed"로 시작하면 KYB 완료 |

### 5.1 입력 계약

- 보장하는 곳
  - 데이터(`SAMPLE`, `LIQ_INST`): 앞단에서 검증한다. 이 레포에서 데이터는 `web/data/sample.js` 한 곳에서만 오고, 필드 이름과 뜻은 고정이다(CLAUDE.md, 공통 문서 7장). 나중에 백엔드 응답으로 바뀌면 그 응답 스키마 검증이 앞단이 된다. 이 기능은 5장 형식이 맞는 데이터만 받는다고 본다.
  - 사용자 입력(주소, 주소 지정 문서, Reason): 이 기능이 처리한다. 비었거나 공백만 있으면 요청을 만들지 않고 예외를 내지 않는다. 주소 형식 검사는 Q8.
- 실제로 들어올 수 있는 형식 이탈
  - 게이트에 속한 명단 행이 0개(`enter`) 또는 청산자 행이 0개(`liqs`)
  - `enter` 행 · `liqs` 행의 `gate` 누락(각각 EG-01, LG-01로 본다)
  - `gates[]`에 `initial`, `base` 누락(초기 적재 아님으로 본다)

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 |
|---|---|
| Member · Removed가 아닌 명단 행이 0개인 게이트, 또는 Registered가 아닌 게이트 | MKT-004가 [Retry sync]를 비활성으로 둔다(`gOut`이 0이다). 화면에서는 재시도가 일어나지 않는다. 이 기능은 행 수를 다시 검사하지 않는다. [기획] mkt-gates-view.md `gOut`, 프로토타입 `retrySync` |
| 초기 적재 중(`initial`)인 새 게이트 | 승인 반영 때 Add pending 행이 만들어지므로(`gOut` > 0) [Retry sync]가 활성이고, 재시도 Tx 확정 때 AC12대로 `initial`이 꺼진다. [기획] apr-request-review.md `applyReq`(gate_register), 프로토타입 `retrySync` |
| 재시도 Tx가 Submitted인 동안 다른 화면으로 옮김 | Q3 |
| 명단 카드가 열린 Liquidator 게이트가 Registered가 아님 | Q17 |
| 주소와 주소 지정 문서가 둘 다 비었음 | 요청을 만들지 않는다. 띄울 안내는 Q8 (4) |
| 주소 · 주소 지정 문서 · Reason이 매우 길거나, 입력 칸에서 Enter를 누름 | Q16 |
| 재시도 Tx가 Submitted인 동안 [Retry sync]를 다시 누름 | Q4 |
| 재시도 Tx가 실패(Failed)함 | Q3 |
| 권한 없는 역할이 [Retry sync], [+ Add liquidator], [Remove]를 누름 | Q1. `lp` 역할은 Admin Portal을 보지 않는다(공통 문서 4장) |
| 주소 지정 문서가 비거나 공백만 있음 | 요청을 만들지 않고 "Attach the address designation letter" 안내. [기획] 프로토타입 `alBody` |
| 주소가 비거나 공백만 있음 | 요청을 만들지 않는다. 안내 문구는 Q8. [기획] 정책 "필수 입력" |
| KYB가 완료되지 않은 기관(예: Institution F)을 고르고 제출 | Q7 |
| 이미 그 게이트의 Member인 주소, 또는 같은 주소 · 같은 게이트의 `liq_add`가 검토 중인데 다시 추가 요청 | Q10 |
| Reason이 비거나 공백만 있음 | 요청을 만들지 않고 "Enter a reason" 안내. [기획] 프로토타입 `rmLiq` |
| 게이트의 마지막 Member 청산자에 [Remove] | 모달을 열지 않고 "At least one active liquidator must remain in this gate" 안내. [기획] 프로토타입 `rmLiq` |
| Member 2명 중 1명이 이미 해제 검토 중일 때 나머지 1명에 [Remove] | Q11 |
| 이미 해제 검토 중인 청산자 | [Remove] 버튼이 없다(MKT-004 표시 조건). 이 기능은 요청을 만들지 않는다. [기획] 프로토타입 `vGates` |
| [Submit for approval]을 빠르게 두 번 누름 | 첫 번째 제출에서 모달이 닫히므로 요청은 한 건만 생긴다. [기획] 프로토타입 `alBody`·`rmLiq`(제출 후 `closeM`) |
| 요청이 APR-002에서 반려됨 | `liqs`는 바뀌지 않고, 요청이 In Review가 아니므로 Removal pending 표시와 Pending 집계에서 빠진다(MKT-004 표시 규칙). [기획] 공통 문서 6장 |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | [Retry sync], [+ Add liquidator], [Remove]를 쓸 수 있는 역할은? 프로토타입은 역할 검사가 없어 `ops`, `appr`, `co` 모두 가능하다. 허용하지 않는 역할에게 버튼을 숨기는지, 비활성으로 두는지, 눌렀을 때 거절 안내를 띄우는지도 정해 주세요 | (가) 모든 Admin 역할(ops, appr, co)에 허용한다(프로토타입). (공통 결정 D8, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q2 | [결정 대기] 명단을 온체인에 반영하는 주체와 서명 지갑(운영 지갑 vs 게이트 운영자). 프로토타입은 재시도 Tx의 `signer`를 "Ops wallet"으로 고정한다. 1단계에서 이 값을 그대로 쓰는가? — D3에서 정한 부분(게이트 명단 반영 주체 및 서명 지갑): (가) 결정 전까지 현재 예시 데이터·프로토타입 값과 문구로 1단계를 개발한다. | 그렇다. 결정 전까지 재시도 Tx의 `signer`는 프로토타입대로 "Ops wallet"을 쓴다. (테스트 판단: Claude) |
| Q3 | 이 레포에는 체인 연동이 없다. 재시도 Tx의 확정을 어떻게 보이는가? 프로토타입은 2.2초 뒤 자동으로 Confirmed 처리하고 임의 해시를 붙인다. 같은 모의 동작을 쓰는가, Submitted로 두는가? 또 Tx가 Failed가 되는 경우 Tx 필드(`stage`, `err`)와 명단 행 상태(예: Add failed로 되돌림)는 어떻게 되는가? 모의 확정을 쓴다면, 확정 전에 Gates 탭을 벗어나도 확정 처리가 계속되는가(프로토타입은 타이머라 계속된다), 멈추고 행을 pending으로 남기는가? | 누르면 즉시 성공(Confirmed, Sent)으로 반영한다(프로토타입). 실패 모의는 1단계 범위 밖이다. (공통 결정 D26, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q4 | 재시도 Tx가 아직 Submitted인 동안 [Retry sync]를 다시 누르면? 프로토타입은 대기 행이 남아 버튼이 활성이고 새 Tx를 하나 더 만든다. 허용하는가, 막는가(막으면 안내 문구)? | D26에 따라 재시도 Tx는 누르는 즉시 Confirmed로 반영되어 Submitted로 남는 동안이 없으므로 이 경우는 생기지 않는다. 확정 뒤에는 MKT-004 규칙대로 Out of sync가 아니면 [Retry sync]가 비활성이다. (테스트 판단: Claude) |
| Q5 | 초기 적재 중(`initial`)인 게이트의 재시도 Tx가 확정될 때 프로토타입은 `base`를 211로 고정값으로 바꾼다. `base`(명단 기준 인원)를 어떤 규칙으로 갱신하는가? 또 확정으로 Removed가 된 행을 명단 인원에 반영하는가? MKT-004의 `gMembers`는 EG-01을 211 고정 + Member 행 수로, 다른 게이트를 `base` + Member 행 수로 세므로 EX4에서 해제 2건이 반영되지 않고 212 → 213이 된다. 반영한다면 이 기능이 확정 때 `base`를 해제 건수만큼 줄이는가(EX4는 211), MKT-004가 Removed 행을 빼고 세는가? (MKT-004와 함께 정해 주세요) | `base`는 확정 때 바꾸지 않고(211 고정값을 쓰지 않음) `initial`만 끈다. MKT-004 계산(`base` + Member 행 수)을 그대로 쓰므로 Removed가 된 행은 인원에 들어가지 않는다(EX4는 213). (테스트 판단: Claude) |
| Q6 | 본문 B절은 Sync 상태에 Pending이 있다고 하지만 프로토타입은 Synced와 Out of sync만 쓴다. 재시도 Tx가 Submitted인 동안 게이트 목록의 Sync를 무엇으로 보이는가? (표시는 MKT-004가 맡으므로 MKT-004와 함께 정해 주세요) | 두지 않는다(프로토타입). (공통 결정 D64, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q7 | 본문은 "KYB를 마친 기관 선택"인데 기관 후보에 KYB "In review" 기관(Institution F)이 있고, 1단계 프로토타입은 KYB와 관계없이 제출할 수 있다(승인자가 "Institution KYB completed"로 확인). KYB 미완료 기관을 선택지에서 빼는가, 선택은 되지만 제출을 막는가, 1단계처럼 제출을 허용하는가? | (b) 선택은 되지만 제출을 막고 "KYB not completed"를 보인다. (공통 결정 D56, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q8 | Liquidator address 칸: (1) 처음 값을 비워 두는가(프로토타입은 "0x3b9e…77c2"가 미리 채워져 있음)? (2) 비었을 때 띄울 안내 문구는? (3) 주소 형식(예: 0x + 16진 40자) 검사를 하는가? 예시 데이터의 주소는 "0x3b9e…77c2"처럼 줄인 표기다(형식 검사를 하면 EX8의 주소도 바뀐다). (4) 주소와 주소 지정 문서가 둘 다 비었을 때 어느 안내를 띄우는가? 문서 안내 먼저(프로토타입은 문서만 검사), 주소 안내 먼저, 둘 다 — D10에서 정한 부분((4)): 한 순서로 판정하고 첫 사유만 보인다: 권한 → 대상 상태 → 잠금 → 동시 변경 → 입력 검사. — D22에서 정한 부분((1)): (가) 빈 칸으로 연다. 데이터에 기본값이 있는 칸은 (다) 데이터 값을 넣는다(예: Min Deposit은 globals.minLend). | 남은 부분: (2) 주소가 비면 "Enter the liquidator address"를 보인다. (3) 형식 검사는 하지 않는다(예시 데이터는 줄인 표기). (4) 입력 검사 안에서는 화면 순서대로 주소 안내를 먼저 보인다. (테스트 판단: Claude) |
| Q9 | Address designation letter: 실제 파일 첨부인가, 프로토타입처럼 파일 이름 글자 입력인가? 또 프로토타입은 이 값을 요청 payload와 summary에 넣지 않는데, 승인자가 "Designation letter names this exact address"를 확인하려면 payload에 넣어야 하는가(넣으면 필드 이름)? | 프로토타입대로 파일 이름 글자 입력으로 두고(필수), 요청 payload와 summary에는 넣지 않는다. 승인자는 문서를 Admin 밖에서 확인한다. (테스트 판단: Claude) |
| Q10 | 이미 그 게이트의 Member인 주소, 또는 같은 주소 · 같은 게이트의 `liq_add`가 검토 중일 때 추가 요청을 막는가? 1단계에서는 자동 확인("Not already a member of this gate")이 2단계이고, `liq_add` 승인 확인 항목에도 이 조건이 없다. 막는다면 안내 문구는? | (a) 막지 않고 승인자가 확인한다(프로토타입). (공통 결정 D20, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q11 | 마지막 1명 보호 판정에 검토 중인 `liq_remove` 요청을 반영하는가? 프로토타입은 Member 수만 세므로 Member 2명에게 각각 해제 요청을 올릴 수 있고, 둘 다 승인되면 0명이 된다. 또 판정을 [Remove]를 누를 때만 하는가(프로토타입), [Submit for approval] 때 다시 하는가? | 프로토타입대로 Member 수만 세고 검토 중인 `liq_remove`는 반영하지 않는다(승인 확인 항목 "At least one active liquidator remains"로 승인자가 확인). 판정은 [Remove]를 누를 때 하고 D12에 따라 [Submit for approval] 때 한 번 더 한다. (테스트 판단: Claude) |
| Q12 | (철회: APR-002 기획 문서 apr-request-review.md의 `applyReq`가 정한다. `liq_add`는 `st` "Member" 행을 더하고 `liq_remove`는 행을 남긴 채 `st`를 "Removed"로 바꾼다. AC33, AC34에 반영했다. 답변이 필요 없다) APR-002 승인 반영 뒤 `liqs`의 변화: `liq_add`로 더해지는 행의 `added`(날짜 형식), `n30`, `last`, `gate` 값은? `liq_remove` 승인 뒤 행을 `st` "Removed"로 남기는가, 목록에서 빼는가? | 문서대로: APR-002 기획 문서 `applyReq`가 정한다(질문 철회, AC33과 AC34에 반영). (테스트 판단: Claude) |
| Q13 | 1단계에서 청산자 명단을 게이트별로 다루는가? 공통 문서 2장은 "게이트별 청산자 명단"을 2단계로 두지만, 본문 E절("게이트별로 추가 · 해제", "게이트마다 활성 청산자 최소 1명"), 프로토타입(`addLiq(sel.id)`, `rmLiq(addr,gid)`, `lGate`), 공통 문서 9장 P1은 게이트별이다. 스펙은 지금 게이트별(AC17, AC21 · AC29의 `payload.gate`, AC25 · AC26의 게이트별 인원 판정)로 적었다. 1단계를 "Liquidator 명단 하나"로 읽으면 두 번째 Liquidator 게이트가 등록됐을 때 대상 게이트, 마지막 1명 판정, `payload.gate`가 달라진다. (MKT-004 Q3과 함께 정해 주세요) | (나) 명단 하나(모든 Liquidator 게이트에 같은 명단). 공통 문서 2장을 따른다. (공통 결정 D55, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q14 | Add liquidator 모달에서 Institution을 바꾸면 이미 입력한 주소와 주소 지정 문서 값을 유지하는가? 프로토타입은 모달을 다시 그리면서 주소를 처음 값("0x3b9e…77c2"), 문서를 빈 값으로 되돌린다 | (가) 입력값을 유지한다. (공통 결정 D36, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q15 | 주소, 주소 지정 문서, Reason의 앞뒤 공백을 지우고 저장하는가? 프로토타입은 빈 값 판정만 앞뒤 공백을 지우고 `summary` · `payload`에는 입력값을 그대로 넣는다. 그대로 두면 공백만 다른 같은 주소가 다른 값으로 저장된다(Q10 중복 판정에 영향) | (나) 앞뒤 공백을 지우고 저장하며 공백만이면 빈 값으로 본다. 공백 범위는 JS trim() 기준, 가운데 공백은 그대로 둔다. (공통 결정 D11, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q16 | 주소, 주소 지정 문서, Reason에 길이 상한이 있는가(있으면 상한과 넘을 때 안내)? 또 입력 칸에서 Enter를 누르면 제출하는가, 무시하는가(Reason textarea는 줄바꿈)? — D5에서 정한 부분(Enter 부분): FND-001 공통 모달 부품을 따른다. Esc로 닫고(Cancel과 같은 결과) 바깥 클릭으로는 닫지 않는다. 열 때 첫 입력 칸(없으면 첫 버튼)에 포커스, Tab 포커스는 모달 안에 가두고, 닫으면 연 버튼으로 포커스를 돌린다. 입력 칸 Enter는 아무 동작 없음, IME 조합 중 Enter는 무시한다. — D9에서 정한 부분(길이 부분): 상한 500자(JS length), 입력 칸 maxlength로 더 입력하지 못하게 막는다. 줄바꿈은 공백 하나로 바꿔 저장한다. | 남은 부분 없음: 길이는 D9(500자 maxlength, 넘는 입력을 막아 별도 안내 없음), Enter는 D5(입력 칸 Enter는 아무 동작 없음, Reason textarea는 줄바꿈)로 정해졌다. (테스트 판단: Claude) |
| Q17 | 명단 카드가 열린 Liquidator 게이트의 `st`가 Registered가 아닐 때 [+ Add liquidator]와 [Remove]를 허용하는가? 프로토타입은 Registered가 아닌 게이트도 목록에서 고를 수 있고, Add liquidator는 그 게이트 대신 첫 번째 Registered Liquidator 게이트로 요청을 만든다(사용자가 본 게이트와 다른 게이트). (a) 버튼을 두지 않음(MKT-004와 함께), (b) 열린 게이트 그대로, (c) 프로토타입처럼 첫 번째 Registered 게이트 | (a) Registered가 아닌 Liquidator 게이트의 명단 카드에는 [+ Add liquidator]와 [Remove]를 두지 않는다. 게이트 조작은 Registered 게이트에서만 한다(MKT-004에서 Registered가 아니면 [Retry sync]가 비활성인 것과 같은 규칙). (테스트 판단: Claude) |
