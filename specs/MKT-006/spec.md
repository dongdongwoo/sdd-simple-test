# MKT-006: Markets › Register gate (Modal)

- 상태: 초안
- 기획 문서: docs/planning/mkt-register-gate.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 10개, AC 28개, 예시 15행, 미결 질문 10개
- 추정 항목: R10, AC28
- 기획 문서 안에서 서로 다른 곳
  - 이 화면의 단계: 플로우 지도는 1단계, 화면별 단계 표(PHASE)는 2단계. 기획 문서 지시대로 1단계로 다뤘다(Q1).
  - 주소 입력 안내 문구 "0xe62b… passes · 0x7f00… fails"는 1단계 화면에 보이지만, 1단계에서는 Pass·Fail 결과를 보이지 않고 실패 주소도 제출할 수 있다(프로토타입 `ok`에서 `!AC()`). 프로토타입대로 적고 Q2로 올렸다.
  - 빈 주소: 본문은 Contract address를 필수(*)로 적었고, 프로토타입은 빈 주소로 [Read from chain]을 누르면 제출할 수 있다. 기획 문서 규칙대로 본문을 따랐다(AC17, Q3).
  - 초기 이름: `registerGate`는 "DAP Enter Gate 02"를 고정값으로 넣고, `rgKind`는 유형별 게이트 수 + 1로 계산한다. 예시 데이터에서는 결과가 같다(Q6).
  - 기본 주소: 프로토타입이 예시 주소를 입력 칸에 미리 넣고, Liquidator 유형의 기본 주소가 Enter 유형 예시 주소(0xe62b…91d0)다(Q5).
- 범위에서 뺀 것
  - 자동 확인 4종 표와 Pass·Fail 표시: 2단계(프로토타입 `acT`가 class `p2`, 공통 문서 2장)
  - 게이트 해제: 2단계, MKT-005 범위
  - 승인·반려와 승인 후 반영: APR-002 범위
  - [+ Register gate] 버튼의 위치: MKT-004(Gates 탭) 범위. 이 스펙은 버튼을 누른 뒤 열리는 모달만 정한다.
  - 승인 뒤 Vault 게이트 주소·인터페이스를 STK에 전달하고 STK가 볼트에 설정하는 일: Admin 밖(정책 · 확인 필요). 모달에는 안내 문구만 둔다.
  - 게이트 계약 배포: Admin 밖(개발)
  - 실제 체인 조회: 공통 문서 7장에 따라 `GATE_CAND` 모의 데이터 조회로 대신한다.

## 1. 목적

DAP가 운영하는 게이트 계약(Enter, Liquidator, Vault)을 Admin에 등록하기 위한 모달이다. 운영자가 유형, 이름, 계약 주소를 입력하고 체인 값을 읽은 뒤 Compliance Officer 승인 요청(`gate_register`)을 올린다. 등록된 게이트는 마켓·볼트 등록 확인의 기준이 된다.

## 2. 범위

### 포함

- Register gate 모달의 표시, 열기, 닫기
- 입력: Gate type(Enter, Liquidator, Vault), Name(유형별 기본 이름), Gate contract address
- [Read from chain]: `GATE_CAND` 모의 데이터 조회와 주소 정규화
- [Submit for approval]: 활성 조건과 승인 요청(`gate_register`) 생성
- Vault 유형 선택 시 승인 뒤 절차 안내 문구

### 제외

- 자동 확인 4종 표, Pass·Fail 판정 표시, 판정 결과에 따른 제출 차단(2단계)
- 게이트 해제(2단계)
- 승인 처리(APR-002)
- [+ Register gate] 버튼 배치(MKT-004)
- STK 전달과 볼트 설정, 게이트 계약 배포(Admin 밖)
- 실제 체인 조회와 백엔드 연동(공통 문서 7장)

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | Gates 탭의 [+ Register gate]를 누르면 제목 "Register gate"의 모달이 열린다. [✕]와 [Cancel]은 요청을 만들지 않고 모달을 닫는다. 다시 열면 입력값과 읽기 결과는 초기값으로 돌아간다. | [기획] 1단계 화면 `<mh>`, `<mf>`, 프로토타입 `registerGate` |
| R2 | 모달은 상단 안내 배너, Gate type 설명, 주소 예시 안내, 명단 기준 안내를 고정 문구로 표시한다. | [기획] 1단계 화면, 프로토타입 `rgBody` |
| R3 | Gate type은 Enter, Liquidator, Vault 셋 중 하나를 고르는 필수 선택 상자다. 유형을 바꾸면 읽기 결과를 지우고, 이름과 주소를 그 유형의 기본값으로 바꾼다. | [기획] A. 게이트 등록 모달, 프로토타입 `rgKind` |
| R4 | Name은 필수 입력이다. 유형을 고르면 "DAP {유형} Gate {nn}"을 기본값으로 넣는다. nn은 같은 유형의 등록 게이트 수 + 1을 두 자리로 채운 값이다. | [기획] 범위 "Name(유형별 기본 이름)", 프로토타입 `rgKind` |
| R5 | [Read from chain]은 주소 입력값의 앞뒤 공백을 지우고 `GATE_CAND`에서 공통 `AMATCH` 규칙으로 후보를 찾는다. 찾으면 주소를 후보의 주소로 바꾸고 후보 값을 읽기 결과로 둔다. 못 찾으면 입력 주소와 "유형 —, 인터페이스 아님, 관리자 아님"을 읽기 결과로 둔다. 1단계에서는 읽기 결과(자동 확인 표, Pass·Fail)를 화면에 보이지 않는다. | [기획] 프로토타입 Read from chain 버튼, 정책 · 확인 필요 "1단계는 체인 값 읽기 + 필수 입력만", 00-common §7 `GATE_CAND`, §8 `AMATCH` |
| R6 | [Submit for approval]은 읽기 결과가 있고, 이름이 공백만이 아니고, 주소가 비어 있지 않을 때만 활성이다. 1단계에서는 읽기 결과의 값(인터페이스, 관리자, 유형 일치, 미등록)이 활성 여부에 영향을 주지 않는다. | [기획] A. "Gate type * · Name * · Contract address *", 정책 · 확인 필요 1단계, 프로토타입 `ok` |
| R7 | 제출하면 승인 요청 한 건(유형 `gate_register`, 대상 = 이름, 요약 "Register {유형} gate · {주소}", payload `{kind, addr, name}`)을 공통 요청 생성 규칙으로 만들고 모달을 닫는다. 게이트 목록(`gates`)은 바꾸지 않는다. | [기획] C. 제출, 프로토타입 Submit 버튼 `newReq`, 00-common §6, §8 `newReq` |
| R8 | Gate type이 Vault일 때만 승인 뒤 STK 전달 안내 배너를 표시한다. | [기획] C. "Vault 유형 — 승인 뒤", 프로토타입 `d.kind==="Vault"` |
| R9 | 사용자 입력(이름, 주소)은 HTML로 해석되지 않고 글자 그대로 표시된다. | [코드] CLAUDE.md 화면 규칙 `esc()` |
| R10 | 모달의 입력 컨트롤과 버튼은 5.2의 고정 id를 가진다. | [코드] CLAUDE.md "모든 입력 컨트롤에 고정 id", id 이름은 [추정] |

## 4. 수용 기준 (AC)

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | Gates 탭(MKT-004 제공) | [+ Register gate]를 누른다 | 제목 "Register gate", [✕], [Cancel], [Submit for approval]이 있는 모달이 열린다 | [기획] 1단계 화면 |
| AC2 | R1 | 모달이 열려 있다 | [✕]를 누른다 | 모달이 닫히고 `requests`, `audit`, `seq.req`가 바뀌지 않는다 | [기획] 프로토타입 `closeM` |
| AC3 | R1 | 모달이 열려 있고 [Read from chain]을 눌렀다 | [Cancel]을 누른다 | 모달이 닫히고 `requests`, `audit`, `seq.req`가 바뀌지 않는다 | [기획] 프로토타입 `closeM` |
| AC4 | R1 | 유형, 이름, 주소를 바꾸고 [Read from chain]을 누른 뒤 모달을 닫았다 | 모달을 다시 연다 | Gate type은 Enter, 이름과 주소는 초기값(AC10, AC9), 읽기 결과는 없음([Submit for approval] 비활성)이다 | [기획] 프로토타입 `registerGate` |
| AC5 | R2 | 모달이 열려 있다 | 화면을 본다 | EX1의 안내 문구 네 개가 그대로 표시된다. 유형을 바꿔도 이 네 문구는 바뀌지 않는다 | [기획] 1단계 화면 |
| AC6 | R3 | 모달이 열려 있다 | Gate type 선택 상자를 연다 | 선택지는 Enter, Liquidator, Vault 순서의 세 개이고 초기 선택은 Enter다. 라벨에 필수 표시(*)가 있다 | [기획] 1단계 화면 `SELECT: *Enter / Liquidator / Vault` |
| AC7 | R3 | [Read from chain]을 눌러 읽기 결과가 있다 | Gate type을 다른 값으로 바꾼다 | 읽기 결과가 지워져 [Submit for approval]이 비활성이 된다 | [기획] 프로토타입 `rgKind` `read=null` |
| AC8 | R3, R4 | 모달이 열려 있다(이름을 직접 고쳤어도 같다) | Gate type을 바꾼다 | 이름이 "DAP " + 유형 + " Gate " + (`gates` 중 `kind`가 그 유형인 행 수 + 1을 두 자리 0 채움)으로 바뀐다 | [기획] 프로토타입 `rgKind` |
| AC9 | R3 | 모달이 열려 있다 | 모달을 열거나 Gate type을 바꾼다 | 주소 입력 칸의 값은 Q5 답변으로 확정한다 | [기획] 프로토타입 `registerGate`, `rgKind` |
| AC10 | R4 | 모달이 열려 있지 않다 | 모달을 연다 | 이름 초기값은 Q6 답변으로 확정한다. 예시 데이터에서는 어느 방식이든 EX2와 같다 | [기획] 프로토타입 `registerGate` |
| AC11 | R5 | 주소 입력값의 앞뒤 공백을 지운 값과 `GATE_CAND`의 한 후보가 `AMATCH`(앞 6글자, 대소문자 무시)로 맞는다 | [Read from chain]을 누른다 | 주소 입력 칸이 그 후보의 `addr`로 바뀌고, 읽기 결과는 그 후보의 `kind`, `gate`, `admin`이다 | [기획] 프로토타입 Read from chain, 00-common §8 `AMATCH` |
| AC12 | R5 | 앞뒤 공백을 지운 주소가 `GATE_CAND`의 어느 후보와도 맞지 않는다 | [Read from chain]을 누른다 | 주소 입력 칸은 공백을 지운 입력값이 되고, 읽기 결과는 `kind` "—", `gate` false, `admin` false다 | [기획] 프로토타입 Read from chain |
| AC13 | R5 | 아무 주소 | [Read from chain]을 누른다 | 자동 확인 표("Auto check" 열)와 Pass, Fail 배지가 화면에 없다 | [기획] 이번 범위에서 빼는 것 "자동 확인 표(2단계)", 프로토타입 `acT` class `p2` |
| AC14 | R6 | 모달을 연 뒤 [Read from chain]을 누르지 않았다 | 화면을 본다 | [Submit for approval]이 비활성이다 | [기획] 1단계 화면 `(disabled)`, 프로토타입 `ok` |
| AC15 | R6 | [Read from chain]을 눌렀고, 이름에 공백 아닌 글자가 있고, 주소가 비어 있지 않다 | 화면을 본다 | 읽기 결과의 `gate`, `admin`, `kind`, 등록 여부와 관계없이 [Submit for approval]이 활성이다 | [기획] 정책 · 확인 필요 1단계, 프로토타입 `ok`의 `!AC()` |
| AC16 | R6 | 읽기 결과가 있다 | 이름을 비우거나 공백만 남긴다 | [Submit for approval]이 비활성이다 | [기획] 프로토타입 `d.name.trim()` |
| AC17 | R6 | 주소 입력 칸이 비었거나 공백만 있다 | [Read from chain]을 누른다 | [Submit for approval]이 비활성이다 | [기획] A. "Contract address *"(본문 우선, Q3) |
| AC18 | R6 | 읽기 결과가 있다 | 주소 입력 칸을 고치고 [Read from chain]을 다시 누르지 않는다 | 읽기 결과의 유지 여부, [Submit for approval] 활성 여부, 요청에 들어갈 주소는 Q4 답변으로 확정한다 | [기획] 프로토타입 Read from chain |
| AC19 | R7 | [Submit for approval]이 활성이다 | 누른다 | `requests` 맨 앞에 한 건이 추가된다. `type` "gate_register", `target` = 이름 입력값, `summary` = "Register " + 유형 + " gate · " + 주소 입력 칸 값, `payload` = `{kind: 유형, addr: 주소 입력 칸 값, name: 이름 입력값}`, `by` = 현재 역할 키, `status` "In Review" | [기획] 프로토타입 Submit, 00-common §6 요청 형식 |
| AC20 | R7 | AC19와 같다 | 누른다 | 새 요청 `id`는 "REQ-L-" + 제출 전 `seq.req`를 네 자리 0 채움한 값이고, `seq.req`는 1 늘어난다 | [기획] 00-common §8 `newReq` |
| AC21 | R7 | AC19와 같다 | 누른다 | `audit` 맨 앞에 한 건이 추가된다. `action` "Request created · Gate registration", `target` = 요청의 `target`, `reason` = 요청의 `summary`, `who`와 `role`은 현재 역할의 `ROLES` 이름과 라벨 | [기획] 00-common §8 `newReq`, `audit`, `RT.gate_register.label` |
| AC22 | R7 | AC19와 같다 | 누른다 | 토스트 "{새 요청 id} created — waiting in Approvals › Lending"가 표시된다 | [기획] 00-common §8 `newReq` |
| AC23 | R7 | AC19와 같다 | 누른다 | 모달이 닫힌다 | [기획] 프로토타입 Submit `closeM()` |
| AC24 | R7 | AC19와 같다 | [Submit for approval]을 빠르게 두 번 누른다 | 요청은 한 건만 생기고 `seq.req`는 1만 늘어난다 | [기획] 프로토타입 Submit 뒤 `closeM()` |
| AC25 | R7 | AC19와 같다 | 누른다 | `gates`의 행 수와 내용이 바뀌지 않는다(게이트는 APR-002의 승인 반영 뒤에 생긴다) | [기획] 00-common §3 스펙 사이의 경계, 이번 범위에서 빼는 것 "승인 처리(APR-002)" |
| AC26 | R8 | 모달이 열려 있다 | Gate type을 Vault로 바꾼다. 다시 Enter나 Liquidator로 바꾼다 | Vault일 때만 EX1-5 문구의 배너가 보이고, 다른 유형에서는 없다 | [기획] 프로토타입 `d.kind==="Vault"` |
| AC27 | R9 | 이름 또는 주소에 `<`, `>`, `&`, `"`, `'`가 들어 있다 | 화면을 그린다 | 입력값이 글자 그대로 보이고 새 HTML 요소가 생기지 않는다 | [코드] CLAUDE.md 화면 규칙 |
| AC28 | R10 | 모달이 열려 있다 | DOM을 조회한다 | 5.2의 id마다 해당 컨트롤이 정확히 하나 있다 | [추정] |

### 4.1 예시

예시 데이터는 `web/data/sample.js` 초기값이다(`gates`: Enter 1, Liquidator 1, Vault 1. `seq.req` 13. `requests` 1건. 역할 `ops`).

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | 모달을 연다(Enter). 이어서 Vault로 바꾼다 | 1: "DAP runs the gate contracts and their lists. STK applies them: Enter and Liquidator gates are fixed into a market when STK creates it, and a Vault gate is set on an Earn vault by STK. Register a gate here first so market and vault registration can check it." 2: "Enter = who can borrow and lend · Liquidator = who can liquidate · Vault = who can deposit into an Earn vault and hold its shares" 3: "Examples: 0xe62b… passes · 0x7f00… fails (DAP is not the gate admin) · Vault type: 0x5b80… passes" 4: "List basis follows the type: Enter and Vault = auto-sync from the 4 KYC items · Liquidator = approval per liquidator." 5(Vault일 때만): "After approval, send the contract address and the gate interface to STK. STK sets the gate on the vault — outside the Admin, and timelocked on the vault side." | AC5, AC26 |
| EX2 | 모달을 연다 | Gate type "Enter", 이름 "DAP Enter Gate 02", [Submit for approval] 비활성 | AC6, AC10, AC14 |
| EX3 | Gate type을 Liquidator로 바꾼다 | 이름 "DAP Liquidator Gate 02" | AC8 |
| EX4 | 이름을 "My gate"로 고친 뒤 Gate type을 Vault로 바꾼다 | 이름 "DAP Vault Gate 02" | AC8 |
| EX5 | 주소 "0xE62B"로 [Read from chain] | 주소 칸 "0xe62b…91d0", 읽기 결과 `kind` Enter, `gate` true, `admin` true, [Submit for approval] 활성 | AC11, AC15 |
| EX6 | 주소 "  0x5b80…d2f4  "로 [Read from chain] | 주소 칸 "0x5b80…d2f4", 읽기 결과 `kind` Vault, `gate` true, `admin` true | AC11 |
| EX7 | Gate type Enter, 주소 "0x7f00"으로 [Read from chain] | 주소 칸 "0x7f00…beef", 읽기 결과 `admin` false, [Submit for approval] 활성, Fail 배지 없음 | AC11, AC13, AC15 |
| EX8 | 주소 "0x1234abcd"로 [Read from chain] | 주소 칸 "0x1234abcd", 읽기 결과 `kind` "—", `gate` false, `admin` false, [Submit for approval] 활성 | AC12, AC15 |
| EX9 | 주소 "0xe61a…07c1"(이미 등록된 EG-01)로 [Read from chain] | `GATE_CAND`에 없으므로 주소 칸 "0xe61a…07c1", `kind` "—", [Submit for approval] 활성 | AC12, AC15 |
| EX10 | 주소 ""로 [Read from chain] | [Submit for approval] 비활성 | AC17 |
| EX11 | 주소 "0xE62B"로 [Read from chain] 뒤 이름 "   " | [Submit for approval] 비활성 | AC16 |
| EX12 | 역할 ops, Gate type Enter, 이름 "DAP Enter Gate 02", 주소 "0xE62B"로 [Read from chain] 뒤 제출 | `requests[0]` = `{id: "REQ-L-0013", type: "gate_register", target: "DAP Enter Gate 02", summary: "Register Enter gate · 0xe62b…91d0", payload: {kind: "Enter", addr: "0xe62b…91d0", name: "DAP Enter Gate 02"}, by: "ops", status: "In Review"}`, `requests` 2건, `seq.req` 14, `gates` 3건 그대로 | AC19, AC20, AC25 |
| EX13 | EX12와 같다 | `audit[0]`: `who` "Ops Lee", `role` "Ops · requester", `action` "Request created · Gate registration", `target` "DAP Enter Gate 02", `reason` "Register Enter gate · 0xe62b…91d0". 토스트 "REQ-L-0013 created — waiting in Approvals › Lending" | AC21, AC22 |
| EX14 | 역할 ops, Gate type Vault, 주소 "0x5b80"으로 [Read from chain] 뒤 제출 | `target` "DAP Vault Gate 02", `summary` "Register Vault gate · 0x5b80…d2f4", `payload` `{kind: "Vault", addr: "0x5b80…d2f4", name: "DAP Vault Gate 02"}` | AC19 |
| EX15 | 이름 `<b>x</b>` | 이름 칸에 `<b>x</b>`가 글자 그대로 보이고 굵은 글씨 요소가 없다 | AC27 |

## 5. 인터페이스·데이터 변경

### 5.1 입력 계약

- 보장하는 곳: 둘로 나눈다.
  - 예시 데이터(`SAMPLE.gates`, `SAMPLE.seq`, `SAMPLE.requests`, `SAMPLE.audit`, `GATE_CAND`, `ROLES`, `RT`): 앞단에서 검증한다. `web/data/sample.js`의 형식(공통 문서 7장)이 맞다고 보고, 형식 이탈은 이 스펙에서 다루지 않는다.
  - 사용자 입력(이름, 주소): 이 기능이 처리한다. 어떤 문자열이든 예외 없이 받는다. 주소는 앞뒤 공백을 지운 뒤 `AMATCH`로만 대조하고 형식(0x, 16진수, 길이)은 검사하지 않는다. 빈 값은 R6 규칙으로 제출을 막는다.
- 실제로 들어올 수 있는 형식 이탈: 빈 이름, 공백만 있는 이름, 빈 주소, 6글자보다 짧은 주소, `GATE_CAND`에 없는 주소, HTML 특수문자가 든 입력

### 5.2 화면 컨트롤 id

| 컨트롤 | id |
|---|---|
| Gate type 선택 상자 | `rg-kind` |
| Name 입력 | `rg-name` |
| Gate contract address 입력 | `rg-addr` |
| [Read from chain] | `rg-read` |
| [Cancel] | `rg-cancel` |
| [Submit for approval] | `rg-submit` |
| [✕] | `rg-close` |

### 5.3 승인 요청(`gate_register`)

공통 문서 6장 요청 형식을 따른다. 이 스펙이 정하는 값은 아래다.

| 필드 | 값 |
|---|---|
| `type` | "gate_register" |
| `target` | 이름 입력값 |
| `summary` | "Register " + 유형 + " gate · " + 주소 |
| `payload.kind` | "Enter", "Liquidator", "Vault" 중 하나 |
| `payload.addr` | 읽기 뒤 주소 입력 칸 값(후보와 맞으면 후보의 `addr`) |
| `payload.name` | 이름 입력값 |

예시 데이터에 추가하는 필드는 없다.

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 |
|---|---|
| 빈 주소 또는 공백만 있는 주소로 [Read from chain] | 예외 없이 처리하고 [Submit for approval]은 비활성(AC17) |
| `GATE_CAND`에 없는 주소 | 읽기 결과 `kind` "—", `gate` false, `admin` false. 1단계에서는 제출 가능(AC12, AC15, Q2) |
| 선택한 유형과 읽기 결과의 유형이 다름 | 1단계에서는 제출 가능. 승인자가 승인 확인 항목 "Gate type and list basis checked"로 확인(AC15, Q2) |
| DAP 운영 지갑이 관리자가 아닌 주소(0x7f00…beef) | 1단계에서는 제출 가능. 승인자가 "DAP operations wallet is the gate admin"으로 확인(AC15, Q2) |
| 이미 등록된 게이트 주소, 또는 같은 주소의 검토 중인 `gate_register` 요청이 있음 | 1단계 프로토타입은 막지 않는다. 막을지는 Q7 |
| 읽기 뒤 주소를 고치고 다시 읽지 않음 | Q4 |
| 읽기 뒤 유형 변경 | 읽기 결과가 지워지고 제출 비활성(AC7) |
| 이름이 비었거나 공백만 있음 | 제출 비활성(AC16) |
| [Submit for approval] 중복 클릭 | 요청 한 건만 생성(AC24) |
| HTML 특수문자 입력 | 글자 그대로 표시(AC27) |
| 권한 없는 역할이 모달을 열거나 제출 | Q8 |
| 체인 조회 실패 | 이 레포는 모의 데이터 조회라 실패가 없다. 실제 체인 조회는 범위 밖(공통 문서 7장) |
| 모달을 닫고 다시 염 | 입력과 읽기 결과 초기화(AC4) |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 이 화면의 단계가 기획서 안에서 다르다. 플로우 지도는 1단계, 화면별 단계 표(PHASE)는 2단계다. 기획 문서 지시대로 1단계로 썼다. 1단계 개발이 맞는가? | |
| Q2 | 1단계에서 [Read from chain]은 읽은 값을 화면에 보이지 않고(자동 확인 표는 2단계), 실패 주소(0x7f00…, `GATE_CAND`에 없는 주소, 유형 불일치)도 제출할 수 있다(프로토타입 `!AC()`). 그런데 1단계 화면의 안내 문구는 "0xe62b… passes · 0x7f00… fails"라고 적혀 있다. (a) 1단계에서 읽은 값(유형, 인터페이스, 관리자)을 보여 줄지, (b) 안내 문구를 그대로 둘지, (c) 실패 주소 제출을 허용할지 정해 달라. | |
| Q3 | 본문은 Contract address를 필수로 적었고, 프로토타입은 빈 주소로 읽기를 누르면 제출할 수 있다. 본문을 따라 빈 주소는 제출 불가로 적었다(AC17). 맞는가? | |
| Q4 | 읽기 뒤 주소 칸을 고치고 다시 읽지 않으면 어떻게 하는가? 프로토타입은 읽기 결과를 유지하고 제출 시 마지막으로 읽은 주소를 쓰며, 다시 그리면 고친 값이 사라진다. 읽기 결과를 지우고 제출을 막을지, 다른 동작으로 할지 정해 달라. | |
| Q5 | 주소 칸 기본값: 프로토타입은 예시 주소를 미리 넣는다(Enter·Liquidator "0xe62b…91d0", Vault "0x5b80…d2f4"). Liquidator 기본 주소가 Enter 유형 후보다. 실제 화면에서 빈 칸으로 둘지, 예시 주소를 넣을지(넣는다면 유형별 값) 정해 달라. | |
| Q6 | 이름 기본값: 모달을 열 때 프로토타입은 "DAP Enter Gate 02"를 고정으로 넣고, 유형 변경 시에는 등록 게이트 수 + 1로 계산한다. 열 때도 계산 규칙을 쓰는가? 또 검토 중인 `gate_register` 요청은 세지 않아 같은 기본 이름이 두 번 나올 수 있고, 유형을 바꾸면 직접 고친 이름이 덮어써진다. 이대로 두는가? | |
| Q7 | 이미 등록된 게이트 주소나 같은 주소로 검토 중인 `gate_register` 요청이 있을 때 1단계에서 제출을 막는가? 프로토타입은 1단계에서 막지 않는다("Not registered yet"는 2단계 자동 확인). | |
| Q8 | Register gate 모달을 열고 제출할 수 있는 역할은? 1단계 화면은 `ops` 기준이고 프로토타입은 역할을 제한하지 않는다. `appr`, `co`도 허용하는가? (`co`가 올리면 자기 요청을 승인할 수 없다.) | |
| Q9 | APR-002 승인 반영 뒤 `gates`에 추가될 행의 `id`(예: EG-02) 채번, `st`, `since` 값은 어느 스펙이 정하는가? 이 스펙은 APR-002가 정한다고 보고 적지 않았다. | |
| Q10 | [결정 대기] 게이트 명단을 온체인에 반영하는 주체와 서명 지갑(운영 지갑 vs 게이트 운영자). 이 결정이 등록 모달의 입력이나 안내 문구, 승인 확인 항목 "DAP operations wallet is the gate admin"에 영향을 주는가? | |
