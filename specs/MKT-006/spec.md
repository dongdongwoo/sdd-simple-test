# MKT-006: Markets › Register gate (Modal)

- 상태: 승인
- 기획 문서: docs/planning/mkt-register-gate.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 13개, AC 50개, 예시 27행, 미결 질문 26개(답을 기다리는 것 없음)
- 추정 항목: 없음
- 답변을 기다리는 AC: 없음
- 사람 답변 점검: 없음
- 분할 제안(AC 50개): 아래 세 단위로 따로 개발·검증할 수 있다.
  - 단위 1 모달 표시와 입력: R1~R4, R8~R10 (AC1~AC10, AC26~AC29, AC43, AC45, AC46, AC50)
  - 단위 2 읽기·제출과 요청 생성: R5~R7, R12, R13 (AC11~AC25, AC30~AC34, AC41, AC42, AC44, AC48, AC49)
  - 단위 3 키보드·포커스와 비활성 표시: R11 (AC35~AC40, AC47)
- 기획 문서 안에서 서로 다른 곳
  - 이 화면의 단계: 플로우 지도는 1단계, 화면별 단계 표(PHASE)는 2단계. Q1 답변대로 1단계로 다뤘다.
  - 주소 입력 안내 문구 "0xe62b… passes · 0x7f00… fails"는 1단계 화면에 보이지만, 1단계에서는 Pass·Fail 결과를 보이지 않고 실패 주소도 제출할 수 있다(프로토타입 `ok`에서 `!AC()`). Q2 답변대로 이 안내 문구는 1단계에서 없앴다(R2, AC5, EX1).
  - 빈 주소: 본문은 Contract address를 필수(*)로 적었고, 프로토타입은 빈 주소로 [Read from chain]을 누르면 제출할 수 있다. Q3 답변대로 본문을 따랐다(AC17).
  - 초기 이름: `registerGate`는 "DAP Enter Gate 02"를 고정값으로 넣고, `rgKind`는 유형별 게이트 수 + 1로 계산한다. Q6 답변대로 열 때도 계산 규칙을 쓴다(AC10).
  - 기본 주소: 프로토타입이 예시 주소를 입력 칸에 미리 넣고, Liquidator 유형의 기본 주소가 Enter 유형 예시 주소(0xe62b…91d0)다. Q5 답변대로 빈 칸으로 연다(AC9). 유형을 바꿀 때는 Q20 답변대로 주소 입력값을 유지한다(AC46).
- 다른 스펙의 기획 문서와 서로 다른 곳
  - 1단계 등록의 자동 확인: MKT-004 기획 문서(docs/planning/mkt-gates-view.md) A절은 "등록(1단계) = 게이트 계약 주소 입력 → 체인 값 읽기 → 자동 확인 → 승인"이라고 적었고, 공통 문서 9장 P0도 게이트 등록에 자동 확인을 적었다. 이 스펙의 기획 문서, MKT-004 기획 문서의 정책 · 확인 필요, 공통 문서 2장은 자동 확인을 2단계로 적었다. Q10 답변대로 자동 확인을 넣지 않는다.
- 경계(다른 스펙이 정하는 것)
  - 요청 생성 함수 `newReq`는 APR-002가 제공하고(APR-002 기획 문서 "이번 범위"), 감사 기록 함수와 모달·토스트 같은 공통 부품은 FND-001이 제공한다(공통 문서 3장). 이 스펙은 호출할 때 넘기는 값만 정한다(R7).
  - APR-002의 승인 반영(APR-002 기획 문서 프로토타입 `applyReq`) 뒤 `gates`에 행이 하나 추가된다. `id`는 유형별 접두어(Enter "EG-", Liquidator "LG-", Vault "VG-") + (`gates` 중 같은 유형 행 수 + 1, 두 자리 0 채움), `kind`·`name`·`addr`는 payload 값, `st` "Registered", `since`는 `now()`다. Enter·Vault 게이트는 초기 적재 행도 함께 생긴다. 이 값과 동작은 APR-002가 정하고 이 스펙은 다시 정하지 않는다.
- 범위에서 뺀 것
  - 자동 확인 4종 표와 Pass·Fail 표시: 2단계(프로토타입 `acT`가 class `p2`, 공통 문서 2장)
  - 게이트 해제: 2단계, MKT-005 범위
  - 승인·반려와 승인 후 반영: APR-002 범위
  - [+ Register gate] 버튼의 위치: MKT-004(Gates 탭) 범위. 이 스펙은 버튼을 누른 뒤 열리는 모달만 정한다.
  - 승인 뒤 STK가 볼트에 게이트를 설정하는 일: Admin 밖(기획 문서 C절).
  - 승인 뒤 Vault 게이트 주소·인터페이스를 STK에 전달하는 일: Q11 답변대로 Admin 밖이다. 운영자가 직접 전달하고, 이 스펙은 모달에 안내 문구만 둔다.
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
- STK의 볼트 설정, 게이트 계약 배포(Admin 밖)
- STK에 주소·인터페이스 전달(Admin 밖, 운영자가 직접 전달, Q11)
- 실제 체인 조회와 백엔드 연동(공통 문서 7장)

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | Gates 탭의 [+ Register gate]를 누르면 제목 "Register gate"의 모달이 열린다. [✕]와 [Cancel]은 요청을 만들지 않고 모달을 닫는다. 다시 열면 입력값과 읽기 결과는 초기값으로 돌아간다. | [기획] 1단계 화면 `<mh>`, `<mf>`, 프로토타입 `registerGate` |
| R2 | 모달은 상단 안내 배너, Gate type 설명, 명단 기준 안내를 고정 문구로 표시한다. 주소 예시 안내("0xe62b… passes · 0x7f00… fails …")는 표시하지 않는다. 세 입력 칸의 라벨은 "Gate type *", "Name *", "Gate contract address *"다. Gate type·Name 칸은 한 그리드(`rg-fields`)에, 주소 칸과 [Read from chain]은 한 줄 가로 배치(`rg-addr`)에 두고, 그 아래에 명단 기준 안내, Vault 안내, 버튼 줄을 차례로 둔다. | [기획] 1단계 화면 `LABEL:`, 프로토타입 `rgBody`, [답변 Q2] (b), [답변 Q25] |
| R3 | Gate type은 Enter, Liquidator, Vault 셋 중 하나를 고르는 필수 선택 상자다. 유형을 바꾸면 읽기 결과를 지운다. 이름은 직접 고치지 않았으면 새 유형의 기본 이름으로 바꾸고, 직접 고쳤으면 입력값을 유지한다. "직접 고침"은 이름 칸의 현재 값(앞뒤 공백을 지운 값)이 바꾸기 전 유형의 기본 이름과 다른 경우이고, 기본 이름과 같거나 비었거나 공백만 있으면 고치지 않은 것으로 본다. 주소 칸은 입력값을 유지한다. | [기획] A. 게이트 등록 모달, 프로토타입 `rgKind`, [답변 Q6] D36, [답변 Q5], [답변 Q19], [답변 Q20] |
| R4 | Name은 필수 입력이다. 모달을 열 때와 유형을 고를 때 "DAP {유형} Gate {nn}"을 기본값으로 넣는다(유형을 고를 때는 R3대로 직접 고치지 않은 경우만). nn은 `gates` 중 `kind`가 그 유형인 행 수(`st`와 관계없이) + 1을 두 자리 0 채움한 값이다. 검토 중인 `gate_register` 요청은 세지 않는다. | [기획] 범위 "Name(유형별 기본 이름)", 프로토타입 `rgKind`, [답변 Q6] |
| R5 | [Read from chain]은 주소 입력값의 앞뒤 공백을 지우고 `GATE_CAND`에서 공통 `AMATCH` 규칙으로 후보를 찾는다. 찾으면 주소를 후보의 주소로 바꾸고 후보 값을 읽기 결과로 둔다. 못 찾으면 입력 주소와 "유형 —, 인터페이스 아님, 관리자 아님"을 읽기 결과로 둔다. 1단계에서는 읽기 결과(자동 확인 표, Pass·Fail)를 화면에 보이지 않는다. | [기획] 프로토타입 Read from chain 버튼, 정책 · 확인 필요 "1단계는 체인 값 읽기 + 필수 입력만", 00-common §7 `GATE_CAND`, §8 `AMATCH` |
| R6 | [Submit for approval]은 읽기 결과가 있고, 이름이 공백만이 아니고, 주소가 비어 있지 않을 때만 활성이다. 읽은 뒤 주소 칸을 고치면 읽기 결과를 지운다. 1단계에서는 읽기 결과의 값(인터페이스, 관리자, 유형 일치, 미등록)과 이름·주소 중복이 활성 여부에 영향을 주지 않는다. 이름 입력은 입력할 때마다 활성 판정에 반영한다. 주소 칸은 IME 조합 중인 입력에도 바로 읽기 결과를 지운다. 누르는 순간 다시 판정해 조건에 맞지 않으면 토스트 없이 버튼 줄(비활성과 사유 글자)만 다시 그리고 포커스를 주소 칸으로 옮긴다. | [기획] A. "Gate type * · Name * · Contract address *", 정책 · 확인 필요 1단계, 프로토타입 `ok`, [답변 Q2], [답변 Q4], [답변 Q7], [답변 Q12], [답변 Q14], [답변 Q22], [답변 Q24] |
| R7 | 제출하면 승인 요청 한 건(유형 `gate_register`, 대상 = 앞뒤 공백을 지운 이름, 요약 "Register {유형} gate · {주소}", payload `{kind, addr, name}`)을 APR-002가 제공하는 요청 생성 함수(`newReq`)로 만들고 모달을 닫는다. 중복 클릭에도 한 건만 만든다. 게이트 목록(`gates`)은 바꾸지 않는다. | [기획] C. 제출, 프로토타입 Submit 버튼 `newReq`, 00-common §3, §6, §8 `newReq`, APR-002 기획 문서 "이번 범위", [답변 Q13], [답변 Q18] |
| R8 | Gate type이 Vault일 때만 승인 뒤 STK 전달 안내 배너를 표시한다. | [기획] C. "Vault 유형 — 승인 뒤", 프로토타입 `d.kind==="Vault"` |
| R9 | 사용자 입력(이름, 주소)은 HTML로 해석되지 않고 글자 그대로 표시된다. | [코드] CLAUDE.md 화면 규칙 `esc()` |
| R10 | 모달의 입력 컨트롤과 버튼은 5.2의 고정 id를 가진다. | [코드] CLAUDE.md "모든 입력 컨트롤에 고정 id", [답변 Q26] |
| R11 | 모달의 키보드·포커스 동작은 FND-001 공통 모달 부품을 따른다. Esc로 닫고(Cancel과 같은 결과) 바깥 클릭으로는 닫지 않는다. 열 때 첫 입력 컨트롤에 포커스를 두고, Tab 포커스는 모달 안에 가두며, 닫으면 [+ Register gate]로 포커스를 돌린다. 이름·주소 칸의 Enter는 아무 동작도 하지 않는다. 비활성 [Submit for approval]은 `disabled` 속성으로 두고, 버튼 바로 왼쪽에 첫 비활성 사유 하나를 글자로 보인다(읽기 전 "Read from chain first", 이름이 비면 "Enter a gate name", 읽기 → 이름 순서). 활성이면 사유 글자는 없다. | [답변 Q15], [답변 Q16], [답변 Q21] |
| R12 | ops, appr, co 세 역할 모두 모달을 열고 제출할 수 있다. 그 밖의 역할(lp)은 모달을 열 수 없고, 제출은 거절되어 요청을 만들지 않는다(사유 글자 없음). 모달이 열린 채 역할이 바뀌면 모달을 닫는다. | [답변 Q8], [답변 Q23] |
| R13 | 모달 입력값과 제출로 생긴 요청·감사 기록·`seq.req`는 메모리에만 둔다. 새로 고침하면 예시 데이터 초기값으로 돌아가고, 열린 모달은 새로 고침·화면 주소 변경 때 닫힌다. | [답변 Q17] |

## 4. 수용 기준 (AC)

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | Gates 탭(MKT-004 제공) | [+ Register gate]를 누른다 | 제목 "Register gate", [✕], [Cancel], [Submit for approval]이 있는 모달이 열린다 | [기획] 1단계 화면 |
| AC2 | R1 | 모달이 열려 있다 | [✕]를 누른다 | 모달이 닫히고 `requests`, `audit`, `seq.req`가 바뀌지 않는다 | [기획] 프로토타입 `closeM` |
| AC3 | R1 | 모달이 열려 있고 [Read from chain]을 눌렀다 | [Cancel]을 누른다 | 모달이 닫히고 `requests`, `audit`, `seq.req`가 바뀌지 않는다 | [기획] 프로토타입 `closeM` |
| AC4 | R1 | 유형, 이름, 주소를 바꾸고 [Read from chain]을 누른 뒤 모달을 닫았다 | 모달을 다시 연다 | Gate type은 Enter, 이름은 AC10의 초기값, 주소는 빈 칸(AC9), 읽기 결과는 없음([Submit for approval] 비활성)이다 | [기획] 프로토타입 `registerGate`, [답변 Q5], [답변 Q6] |
| AC5 | R2 | 모달이 열려 있다 | 화면을 본다 | EX1의 안내 문구 1, 2, 4가 그대로 표시되고, "passes", "fails"가 든 주소 예시 안내 문구는 없다. 유형을 바꿔도 이 문구들은 바뀌지 않는다 | [기획] 1단계 화면, [답변 Q2] (b) |
| AC6 | R3 | 모달이 열려 있다 | Gate type 선택 상자를 연다 | 선택지는 Enter, Liquidator, Vault 순서의 세 개이고 초기 선택은 Enter다. 라벨에 필수 표시(*)가 있다 | [기획] 1단계 화면 `SELECT: *Enter / Liquidator / Vault` |
| AC7 | R3 | [Read from chain]을 눌러 읽기 결과가 있다 | Gate type을 다른 값으로 바꾼다 | 읽기 결과가 지워져 [Submit for approval]이 비활성이 된다 | [기획] 프로토타입 `rgKind` `read=null` |
| AC8 | R3, R4 | 모달이 열려 있고 이름을 직접 고치지 않았다 | Gate type을 바꾼다 | 이름이 "DAP " + 유형 + " Gate " + (`gates` 중 `kind`가 그 유형인 행 수(`st`와 관계없이) + 1을 두 자리 0 채움, 두 자리를 넘으면 자르지 않고 그대로)으로 바뀐다 | [기획] 프로토타입 `rgKind` `padStart(2,"0")`, [답변 Q6] D36 |
| AC9 | R3 | 모달이 열려 있지 않다 | 모달을 연다 | 주소 입력 칸이 빈 칸이다. Gate type을 바꿀 때 주소 칸의 값은 AC46대로 유지한다 | [답변 Q5], [답변 Q20] |
| AC10 | R4 | 모달이 열려 있지 않다 | 모달을 연다 | 이름이 "DAP Enter Gate " + (`gates` 중 `kind`가 Enter인 행 수 + 1을 두 자리 0 채움)이다. 검토 중인 `gate_register` 요청은 세지 않는다 | [답변 Q6] |
| AC11 | R5 | 주소 입력값의 앞뒤 공백을 지운 값과 `GATE_CAND`의 한 후보가 `AMATCH`(앞 6글자, 대소문자 무시)로 맞는다 | [Read from chain]을 누른다 | 주소 입력 칸이 그 후보의 `addr`로 바뀌고, 읽기 결과는 그 후보의 `kind`, `gate`, `admin`이다 | [기획] 프로토타입 Read from chain, 00-common §8 `AMATCH` |
| AC12 | R5 | 앞뒤 공백을 지운 주소가 `GATE_CAND`의 어느 후보와도 맞지 않는다 | [Read from chain]을 누른다 | 주소 입력 칸은 공백을 지운 입력값이 되고, 읽기 결과는 `kind` "—", `gate` false, `admin` false다 | [기획] 프로토타입 Read from chain |
| AC13 | R5 | 아무 주소 | [Read from chain]을 누른다 | 자동 확인 표("Auto check" 열)와 Pass, Fail 배지가 화면에 없다 | [기획] 이번 범위에서 빼는 것 "자동 확인 표(2단계)", 프로토타입 `acT` class `p2` |
| AC14 | R6 | 모달을 연 뒤 [Read from chain]을 누르지 않았다 | 화면을 본다 | [Submit for approval]이 비활성이다 | [기획] 1단계 화면 `(disabled)`, 프로토타입 `ok` |
| AC15 | R6 | [Read from chain]을 눌렀고, 이름에 공백 아닌 글자가 있고, 주소가 비어 있지 않다 | 화면을 본다 | 읽기 결과의 `gate`, `admin`, `kind`, 등록 여부와 관계없이 [Submit for approval]이 활성이다 | [기획] 정책 · 확인 필요 1단계, 프로토타입 `ok`의 `!AC()`, [답변 Q2] (c) |
| AC16 | R6 | 읽기 결과가 있다 | 이름을 비우거나 공백만 남긴다 | [Submit for approval]이 비활성이다 | [기획] 프로토타입 `d.name.trim()` |
| AC17 | R6 | 주소 입력 칸이 비었거나 공백만 있다 | [Read from chain]을 누른다 | [Submit for approval]이 비활성이다 | [기획] A. "Contract address *", [답변 Q3] |
| AC18 | R6 | 읽기 결과가 있다 | 주소 입력 칸의 값을 바꾸고 [Read from chain]을 다시 누르지 않는다 | 값이 바뀌는 즉시(포커스를 옮기지 않아도, input 이벤트마다, IME 조합 중인 입력 포함) 읽기 결과가 지워지고 [Submit for approval]이 비활성이 된다. 다시 [Read from chain]을 누르기 전에는 요청을 만들 수 없다. ([Read from chain]이 주소 칸을 후보 주소로 바꾸는 것은 사용자의 고침이 아니다) | [답변 Q4], [답변 Q24], [답변 Q26] |
| AC19 | R7 | [Submit for approval]이 활성이다 | 누른다 | `requests` 맨 앞에 한 건이 추가된다. `type` "gate_register", `target` = 이름 입력값의 앞뒤 공백을 지운 값, `summary` = "Register " + 유형 + " gate · " + 주소 입력 칸 값, `payload` = `{kind: 유형, addr: 주소 입력 칸 값, name: target과 같은 값}`, `by` = 현재 역할 키, `status` "In Review" | [기획] 프로토타입 Submit, 00-common §6 요청 형식, [답변 Q13] |
| AC20 | R7 | AC19와 같다 | 누른다 | 새 요청 `id`는 "REQ-L-" + 제출 전 `seq.req`를 네 자리 0 채움한 값이고, `seq.req`는 1 늘어난다 | [기획] 00-common §8 `newReq` |
| AC21 | R7 | AC19와 같다 | 누른다 | `audit` 맨 앞에 한 건이 추가된다. `action` "Request created · Gate registration", `target` = 요청의 `target`, `reason` = 요청의 `summary`, `who`와 `role`은 현재 역할의 `ROLES` 이름과 라벨 | [기획] 00-common §8 `newReq`, `audit`, `RT.gate_register.label` |
| AC22 | R7 | AC19와 같다 | 누른다 | 토스트 "{새 요청 id} created — waiting in Approvals › Lending"가 표시된다 | [기획] 00-common §8 `newReq` |
| AC23 | R7 | AC19와 같다 | 누른다 | 모달이 닫힌다 | [기획] 프로토타입 Submit `closeM()` |
| AC24 | R7 | AC19와 같다 | [Submit for approval]을 빠르게 두 번 누른다 | 첫 누름에서 버튼이 비활성이 되고 모달이 닫힌다. 요청은 한 건만 생기고 `seq.req`는 1만 늘어난다 | [답변 Q18] |
| AC25 | R7 | AC19와 같다 | 누른다 | `gates`의 행 수와 내용이 바뀌지 않는다(게이트 행은 APR-002의 승인 반영 뒤에 생기고, 그 값은 0절 "경계"대로 APR-002가 정한다) | [기획] 00-common §3 스펙 사이의 경계, 이번 범위에서 빼는 것 "승인 처리(APR-002)", APR-002 기획 문서 `applyReq` |
| AC26 | R8 | 모달이 열려 있다 | Gate type을 Vault로 바꾼다. 다시 Enter나 Liquidator로 바꾼다 | Vault일 때만 EX1-5 문구의 배너가 보이고, 다른 유형에서는 없다 | [기획] 프로토타입 `d.kind==="Vault"` |
| AC27 | R9 | 이름 또는 주소에 `<`, `>`, `&`, `"`, `'`가 들어 있다 | 화면을 그린다 | 입력값이 글자 그대로 보이고 새 HTML 요소가 생기지 않는다 | [코드] CLAUDE.md 화면 규칙 |
| AC28 | R10 | 모달이 열려 있다 | DOM을 조회한다 | 5.2의 id마다 해당 컨트롤이 정확히 하나 있다 | [답변 Q26] |
| AC29 | R2 | 모달이 열려 있다 | 화면을 본다 | 세 입력 칸의 라벨이 "Gate type", "Name", "Gate contract address"이고 셋 모두 필수 표시(*)가 있다. 유형을 바꿔도 라벨은 바뀌지 않는다 | [기획] 1단계 화면 `LABEL: Gate type *`, `LABEL: Name *`, `LABEL: Gate contract address *` |
| AC30 | R6 | 주소가 이미 등록된 게이트(`gates`)의 주소이거나, 같은 주소의 검토 중 `gate_register` 요청이 있다 | [Read from chain]을 누른다 | 이름이 비어 있지 않으면 [Submit for approval]이 활성이고, 제출하면 요청이 만들어진다 | [답변 Q7] |
| AC31 | R12 | 역할이 ops, appr, co 중 하나다 | 모달을 열고 [Read from chain] 뒤 제출한다 | 모달이 열리고 요청이 만들어진다. `by`는 그 역할 키, 감사 기록 `who`·`role`은 그 역할의 `ROLES` 이름과 라벨이다 | [답변 Q8] D8 |
| AC32 | R12 | 모달이 열려 있다 | 역할을 다른 역할로 바꾼다 | 모달이 닫히고 `requests`, `audit`, `seq.req`가 바뀌지 않는다 | [답변 Q8] D24 |
| AC33 | R6 | 직접 입력한 이름이 등록된 게이트의 `name`이나 검토 중 `gate_register` 요청의 `target`과 같고, 주소가 비어 있지 않다 | [Read from chain] 뒤 화면을 본다 | [Submit for approval]이 활성이고, 제출하면 요청이 만들어진다 | [답변 Q12], [답변 Q6] |
| AC34 | R6 | 읽기 결과가 있고 주소가 비어 있지 않다 | 이름 칸에 글자를 입력하거나 지운다(포커스를 옮기지 않는다) | 입력할 때마다 [Submit for approval]의 활성 여부가 R6 규칙대로 바뀐다. IME 조합 중에는 판정하지 않고 조합이 끝난(compositionend) 뒤 판정한다. 누르는 순간 현재 값으로 다시 판정해 조건에 맞지 않으면 요청을 만들지 않는다 | [답변 Q14] |
| AC35 | R11 | 모달이 열려 있다 | Esc를 누른다 | 모달이 닫히고 `requests`, `audit`, `seq.req`가 바뀌지 않는다 | [답변 Q15] |
| AC36 | R11 | 모달이 열려 있다 | 모달 바깥(배경)을 클릭한다 | 모달이 닫히지 않고 입력값이 그대로다 | [답변 Q15] |
| AC37 | R11 | 모달이 열려 있지 않다 | [+ Register gate]로 모달을 연다. 이어서 [✕], [Cancel], Esc, 제출 중 하나로 닫는다 | 열리면 포커스가 Gate type 선택 상자(`rg-kind`)에 있다. 닫히면 포커스가 [+ Register gate]로 돌아간다 | [답변 Q15] |
| AC38 | R11 | 모달이 열려 있다 | Tab과 Shift+Tab을 반복해 누른다 | 포커스가 모달 안의 컨트롤 사이에서만 돈다 | [답변 Q15] |
| AC39 | R11 | 포커스가 이름 칸(`rg-name`) 또는 주소 칸(`rg-addr`)에 있다 | Enter를 누른다(IME 조합 중 Enter 포함) | 읽기도 제출도 일어나지 않고, 모달과 입력값, 읽기 결과가 그대로다 | [답변 Q15] |
| AC40 | R11 | [Submit for approval]이 비활성이다 | DOM을 조회하고 Tab으로 포커스를 옮긴다 | 버튼에 `disabled` 속성이 있고 Tab 포커스가 가지 않는다. 버튼 옆의 비활성 사유 글자는 AC47대로다 | [답변 Q16], [답변 Q21] |
| AC41 | R13 | 제출로 요청이 하나 생겼다 | 새로 고침한다 | `requests`, `audit`, `seq.req`가 예시 데이터 초기값으로 돌아가고 모달은 닫혀 있다 | [답변 Q17] |
| AC42 | R13 | 모달이 열려 있다 | 메뉴를 눌러 화면 주소를 바꾼다 | 모달이 닫히고 `requests`, `audit`, `seq.req`가 바뀌지 않는다 | [답변 Q17] |
| AC43 | R3 | 모달이 열려 있고 이름 칸의 현재 값(앞뒤 공백을 지운 값)이 비어 있지 않고 바꾸기 전 유형의 기본 이름과 다르다(앞선 유형 변경에서 유지된 이름 포함) | Gate type을 바꾼다 | 이름 칸이 바꾸기 전 값 그대로다. 읽기 결과는 지워진다(AC7) | [답변 Q6] D36, [답변 Q19] (c) |
| AC44 | R7 | 이름 입력값 앞뒤에 공백이 있다 | 제출한다 | 요청의 `target`, `payload.name`, 감사 기록 `target`은 JS `trim()`으로 앞뒤 공백을 지운 값이고, 가운데 공백은 그대로다 | [답변 Q13] |
| AC45 | R3, R4 | 모달이 열려 있고 이름 칸의 현재 값(앞뒤 공백을 지운 값)이 바꾸기 전 유형의 기본 이름과 같거나 비어 있다(직접 고쳤다가 되돌린 경우, 비우거나 공백만 남긴 경우 포함) | Gate type을 바꾼다 | 이름 칸이 새 유형의 기본 이름(AC8 규칙)으로 바뀐다 | [답변 Q19] (a), (b) |
| AC46 | R3 | 모달이 열려 있고 주소 칸에 값이 있다([Read from chain]으로 후보 주소로 바뀐 값 포함) | Gate type을 바꾼다 | 주소 칸의 값이 바꾸기 전 그대로다. 읽기 결과는 지워져(AC7) 다시 [Read from chain]을 누르기 전에는 [Submit for approval]이 비활성이다 | [답변 Q20] |
| AC47 | R11 | 모달이 열려 있다 | 입력과 읽기 상태를 바꾸며 [Submit for approval] 왼쪽을 본다 | 읽기 결과가 없거나 주소 칸이 비었거나 공백만 있으면 버튼 바로 왼쪽에 "Read from chain first" 하나만 보인다. 그렇지 않고 이름이 비었거나 공백만 있으면 "Enter a gate name" 하나만 보인다. 버튼이 활성이면 사유 글자가 없다. 사유 글자는 활성 판정과 같은 시점(AC34)에 바뀐다 | [답변 Q21], [답변 Q26] |
| AC48 | R6 | 읽기 결과가 있고 [Submit for approval]이 활성으로 그려져 있다 | input 이벤트 없이 이름 칸 값을 "   "로 바꾸고 [Submit for approval]을 누른다 | 요청이 만들어지지 않고(`requests`, `audit`, `seq.req` 그대로) 토스트가 없다. 모달은 열린 채이고 버튼은 비활성, 버튼 왼쪽 사유 글자는 AC47 규칙대로 다시 그려진다. 포커스는 주소 칸(`rg-addr`)에 있다 | [답변 Q22] |
| AC49 | R12 | 역할이 lp다 | 모달을 열려고 하거나 제출 동작을 호출한다 | 모달이 열리지 않는다. 제출은 거절(`denied`)되어 `requests`, `audit`, `seq.req`가 바뀌지 않고, 사유 글자는 보이지 않는다 | [답변 Q23] |
| AC50 | R2 | 모달이 열려 있다 | DOM을 조회한다 | `rg-kind`와 `rg-name`은 `rg-fields` 그리드 안에 있고, 주소 입력과 [Read from chain]은 같은 `rg-addr` 줄 안에 있다. 그 아래에 명단 기준 안내(EX1-4), Vault 안내(Vault일 때, EX1-5), 버튼 줄이 이 순서로 온다 | [답변 Q25] |

### 4.1 예시

예시 데이터는 `web/data/sample.js` 초기값이다(`gates`: Enter 1, Liquidator 1, Vault 1. `seq.req` 13. `requests` 1건. 역할 `ops`).

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | 모달을 연다(Enter). 이어서 Vault로 바꾼다 | 1: "DAP runs the gate contracts and their lists. STK applies them: Enter and Liquidator gates are fixed into a market when STK creates it, and a Vault gate is set on an Earn vault by STK. Register a gate here first so market and vault registration can check it." 2: "Enter = who can borrow and lend · Liquidator = who can liquidate · Vault = who can deposit into an Earn vault and hold its shares" 3(표시하지 않음): "Examples: 0xe62b… passes · 0x7f00… fails (DAP is not the gate admin) · Vault type: 0x5b80… passes" 4: "List basis follows the type: Enter and Vault = auto-sync from the 4 KYC items · Liquidator = approval per liquidator." 5(Vault일 때만): "After approval, send the contract address and the gate interface to STK. STK sets the gate on the vault — outside the Admin, and timelocked on the vault side." | AC5, AC26 |
| EX2 | 모달을 연다 | Gate type "Enter", 이름 "DAP Enter Gate 02", 주소 칸 "", [Submit for approval] 비활성 | AC6, AC9, AC10, AC14 |
| EX3 | Gate type을 Liquidator로 바꾼다 | 이름 "DAP Liquidator Gate 02" | AC8 |
| EX4 | 이름을 "My gate"로 고친 뒤 Gate type을 Vault로 바꾼다 | 이름 "My gate" | AC43 |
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
| EX16 | 역할 ops, Gate type Enter, 이름 "  DAP  Gate A  ", 주소 "0xE62B"로 [Read from chain] 뒤 제출 | `requests[0].target` "DAP  Gate A", `payload.name` "DAP  Gate A", `audit[0].target` "DAP  Gate A" | AC44 |
| EX17 | EX12 제출 뒤 모달을 다시 연다 | 이름 "DAP Enter Gate 02"(검토 중 요청은 세지 않음). 이 이름 그대로 주소 "0xE62B"로 [Read from chain] 하면 [Submit for approval] 활성 | AC10, AC30, AC33 |
| EX18 | 역할 co, Gate type Enter, 이름 "DAP Enter Gate 02", 주소 "0xE62B"로 [Read from chain] 뒤 제출 | `requests[0].by` "co", `audit[0]`의 `who` "Dana Park", `role` "Compliance Officer" | AC31 |
| EX19 | EX12 제출 뒤 새로 고침 | `requests` 1건, `seq.req` 13, 모달 닫힘 | AC41 |
| EX20 | 모달을 연다(Enter). 이름을 "My gate"로 고친 뒤 다시 "DAP Enter Gate 02"로 고치고 Gate type을 Vault로 바꾼다 | 이름 "DAP Vault Gate 02" | AC45 |
| EX21 | 모달을 연다(Enter). 이름을 "   "로 고친 뒤 Gate type을 Liquidator로 바꾼다 | 이름 "DAP Liquidator Gate 02" | AC45 |
| EX22 | 모달을 연다(Enter). 이름을 "My gate"로 고친 뒤 Gate type을 Vault로, 이어서 Liquidator로 바꾼다 | 이름 "My gate" | AC43 |
| EX23 | 모달을 연다(Enter). 주소 "0xE62B"로 [Read from chain] 뒤 Gate type을 Liquidator로 바꾼다 | 주소 칸 "0xe62b…91d0", 이름 "DAP Liquidator Gate 02", [Submit for approval] 비활성, 사유 "Read from chain first" | AC46, AC47 |
| EX24 | 모달을 연다 | [Submit for approval] 비활성, 사유 "Read from chain first" | AC47 |
| EX25 | 주소 "0xE62B"로 [Read from chain] 뒤 이름 "" | [Submit for approval] 비활성, 사유 "Enter a gate name" | AC47 |
| EX26 | 주소 ""로 [Read from chain], 이름 "" | 사유 "Read from chain first" 하나만 | AC47 |
| EX27 | 주소 "0xE62B"로 [Read from chain](이름 "DAP Enter Gate 02") | [Submit for approval] 활성, 사유 글자 없음 | AC47 |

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

id 이름은 Q26 답변으로 확정했다. `rg-close`는 모달을 연 직후 FND-001 공통 모달 틀의 [✕]에 단다. `rg-addr`는 주소 입력의 id이고, 주소 입력과 [Read from chain]을 담는 줄의 class 이름이기도 하다(AC50).

### 5.3 승인 요청(`gate_register`)

공통 문서 6장 요청 형식을 따른다. 이 스펙이 정하는 값은 아래다.

| 필드 | 값 |
|---|---|
| `type` | "gate_register" |
| `target` | 이름 입력값의 앞뒤 공백을 지운 값(JS `trim()`, 가운데 공백 유지) |
| `summary` | "Register " + 유형 + " gate · " + 주소 |
| `payload.kind` | "Enter", "Liquidator", "Vault" 중 하나 |
| `payload.addr` | 읽기 뒤 주소 입력 칸 값(후보와 맞으면 후보의 `addr`). 읽은 뒤 주소를 고치면 다시 읽어야 제출할 수 있으므로 항상 마지막으로 읽은 주소다 |
| `payload.name` | `target`과 같은 값 |

예시 데이터에 추가하는 필드는 없다.

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 |
|---|---|
| 빈 주소 또는 공백만 있는 주소로 [Read from chain] | 예외 없이 처리하고 [Submit for approval]은 비활성(AC17) |
| `GATE_CAND`에 없는 주소 | 읽기 결과 `kind` "—", `gate` false, `admin` false. 1단계에서는 제출 가능하고 승인자가 확인(AC12, AC15, [답변 Q2]) |
| 선택한 유형과 읽기 결과의 유형이 다름 | 1단계에서는 제출 가능. 승인자가 승인 확인 항목 "Gate type and list basis checked"로 확인(AC15, [답변 Q2]) |
| DAP 운영 지갑이 관리자가 아닌 주소(0x7f00…beef) | 1단계에서는 제출 가능. 승인자가 "DAP operations wallet is the gate admin"으로 확인(AC15, [답변 Q2], 확인 항목 문구는 [답변 Q9]대로 유지) |
| 이미 등록된 게이트 주소, 또는 같은 주소의 검토 중인 `gate_register` 요청이 있음 | 막지 않고 승인자가 확인(AC30, [답변 Q7]) |
| 읽기 뒤 주소를 고치고 다시 읽지 않음 | 읽기 결과가 지워지고 제출 비활성(AC18, [답변 Q4]) |
| 읽기 뒤 유형 변경 | 읽기 결과가 지워지고 제출 비활성(AC7). 이름은 현재 값(앞뒤 공백을 지운 값)이 바꾸기 전 유형의 기본 이름과 다르면 유지하고, 같거나 비었으면 새 유형의 기본 이름으로 바꿈(AC43, AC45, [답변 Q6], [답변 Q19]). 주소 칸은 입력값 유지(AC46, [답변 Q20]) |
| 이름이 비었거나 공백만 있음 | 제출 비활성(AC16) |
| 이름을 고친 직후 포커스를 옮기지 않고 제출 | 입력할 때마다 판정하고 누르는 순간 다시 판정(AC34, [답변 Q14]) |
| 이름 입력 중 IME 조합 | 조합이 끝난 뒤 판정. 조합 중 Enter는 무시(AC34, AC39, [답변 Q14], [답변 Q15]) |
| 주소 입력 중 IME 조합 | 조합 중인 input에도 바로 읽기 결과를 지우고 제출 비활성(AC18, [답변 Q24]) |
| 누르는 순간 다시 판정한 결과가 조건에 맞지 않음 | 요청을 만들지 않고 토스트 없이 버튼 줄(비활성, 사유 글자)만 다시 그리며 포커스를 주소 칸(`rg-addr`)으로 옮김(AC48, [답변 Q22]) |
| 이름의 앞뒤 공백 | 지우고 저장, 가운데 공백 유지(AC44, [답변 Q13]) |
| 직접 입력한 이름이 등록 게이트나 검토 중 `gate_register` 요청의 이름과 같음 | 막지 않고 승인자가 확인(AC33, [답변 Q12]) |
| 기본 이름이 검토 중 `gate_register` 요청의 이름과 같음 | 검토 중 요청은 세지 않으므로 같은 기본 이름이 나올 수 있고 막지 않는다(AC10, EX17, [답변 Q6]) |
| [Submit for approval] 중복 클릭 | 첫 누름에서 버튼 비활성, 모달 닫힘, 요청 한 건만 생성(AC24, [답변 Q18]) |
| 비활성 [Submit for approval]의 속성과 키보드 포커스 | `disabled` 속성, Tab 포커스 없음(AC40, [답변 Q16]). 버튼 바로 왼쪽에 첫 사유 하나만: "Read from chain first"(읽기 전, 주소 빈 칸 포함) → "Enter a gate name"(이름 빈 칸) 순서. 활성이면 글자 없음(AC47, [답변 Q21]) |
| Esc, 배경 클릭, 입력 칸에서 Enter, 초기 포커스, 닫은 뒤 포커스 | Esc는 Cancel과 같음, 배경 클릭은 닫지 않음, Enter는 동작 없음, 열 때 `rg-kind`, 닫으면 [+ Register gate](AC35~AC39, [답변 Q15]) |
| 모달이 열린 채 새로 고침이나 화면 이동, 제출한 요청의 유지 | 메모리에만 둔다. 새로 고침하면 초기값, 열린 모달은 닫힘(AC41, AC42, [답변 Q17]) |
| HTML 특수문자 입력 | 글자 그대로 표시(AC27) |
| 권한 없는 역할이 모달을 열거나 제출, 모달이 열린 채 역할 변경 | ops, appr, co 모두 허용. 그 밖의 역할(lp)은 모달을 열지 않고 제출을 `denied`로 거절해 요청을 만들지 않으며 사유 글자는 없다(AC49, [답변 Q23]). 권한 검사는 제출 활성 판정보다 먼저 한다. 모달이 열린 채 역할이 바뀌면 모달을 닫는다(AC31, AC32, [답변 Q8]). co가 올린 요청은 공통 문서 4장대로 다른 사람이 승인한다 |
| 체인 조회 실패 | 이 레포는 모의 데이터 조회라 실패가 없다. 실제 체인 조회는 범위 밖(공통 문서 7장) |
| 모달을 닫고 다시 염 | 입력과 읽기 결과 초기화(AC4) |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 이 화면의 단계가 기획서 안에서 다르다. 플로우 지도는 1단계, 화면별 단계 표(PHASE)는 2단계다. 기획 문서 지시대로 1단계로 썼다. 1단계 개발이 맞는가? | 그렇다. 공통 문서 3장 스펙 표에 MKT-006이 있으므로 1단계로 개발한다. (테스트 판단: Claude) (반영: 0절) |
| Q2 | 1단계에서 [Read from chain]은 읽은 값을 화면에 보이지 않고(자동 확인 표는 2단계), 실패 주소(0x7f00…, `GATE_CAND`에 없는 주소, 유형 불일치)도 제출할 수 있다(프로토타입 `!AC()`). 그런데 1단계 화면의 안내 문구는 "0xe62b… passes · 0x7f00… fails"라고 적혀 있다. (a) 1단계에서 읽은 값(유형, 인터페이스, 관리자)을 보여 줄지, (b) 안내 문구를 그대로 둘지, (c) 실패 주소 제출을 허용할지 정해 달라. — D38에서 정한 부분((b)): (c) 2단계 검증 결과를 설명하는 도움말은 1단계에서 없앤다. — D39에서 정한 부분((a)(c)): 넣지 않는다(공통 문서 2장, 6장 MANCK). "Auto checks re-run now" 카드도 두지 않는다. 저장 검사(settingsCheck) 실패 때 승인을 막는 것은 둔다. | 남은 부분 없음: (a) 읽은 값은 보이지 않고 (b) 안내 문구는 없애며 (c) 실패 주소도 제출을 허용하고 승인자가 확인한다(D38, D39). (테스트 판단: Claude) (반영: 0절, R2, R6, AC5, AC15, EX1, 6장) |
| Q3 | 본문은 Contract address를 필수로 적었고, 프로토타입은 빈 주소로 읽기를 누르면 제출할 수 있다. 본문을 따라 빈 주소는 제출 불가로 적었다(AC17). 맞는가? | 범위(그 요소가 1단계에 있는지)는 공통 문서 2장(1단계 화면에 없는 요소는 2단계)을 따른다. 1단계에 있는 요소의 동작·값이 본문과 프로토타입에서 다르면 본문을 따른다. (공통 결정 D1, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: 0절, AC17) |
| Q4 | 읽기 뒤 주소 칸을 고치고 다시 읽지 않으면 어떻게 하는가? 프로토타입은 읽기 결과를 유지하고 제출 시 마지막으로 읽은 주소를 쓰며, 다시 그리면 고친 값이 사라진다. 읽기 결과를 지우고 제출을 막을지, 다른 동작으로 할지 정해 달라. | (나) 입력을 고치면 읽은 결과를 지우고 제출을 비활성으로 돌린다. (공통 결정 D51, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R6, AC18, 5.3, 6장) |
| Q5 | 주소 칸 기본값: 프로토타입은 예시 주소를 미리 넣는다(Enter·Liquidator "0xe62b…91d0", Vault "0x5b80…d2f4"). Liquidator 기본 주소가 Enter 유형 후보다. 실제 화면에서 빈 칸으로 둘지, 예시 주소를 넣을지(넣는다면 유형별 값) 정해 달라. | (가) 빈 칸으로 연다. 데이터에 기본값이 있는 칸은 (다) 데이터 값을 넣는다(예: Min Deposit은 globals.minLend). (공통 결정 D22, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: 0절, R3, AC4, AC9, EX2. 유형 변경 때 주소 칸 처리는 Q20) |
| Q6 | 이름 기본값: 모달을 열 때 프로토타입은 "DAP Enter Gate 02"를 고정으로 넣고, 유형 변경 시에는 등록 게이트 수 + 1로 계산한다. 열 때도 계산 규칙을 쓰는가? 또 검토 중인 `gate_register` 요청은 세지 않아 같은 기본 이름이 두 번 나올 수 있고, 유형을 바꾸면 직접 고친 이름이 덮어써진다. 이대로 두는가? — D36에서 정한 부분(유형을 바꾸면 직접 고친 이름을 덮어쓰는 부분): (가) 입력값을 유지한다. | 열 때도 유형별 계산 규칙(같은 유형 `gates` 행 수 + 1)을 쓴다(예시 데이터에서는 "DAP Enter Gate 02"로 같다). 검토 중인 `gate_register` 요청은 세지 않고 이름 중복은 막지 않으며 승인자가 확인한다. (테스트 판단: Claude) (반영: 0절, R3, R4, AC4, AC8, AC10, AC43, EX4, EX17, 6장. 직접 고친 이름의 판정 경계는 Q19) |
| Q7 | 이미 등록된 게이트 주소나 같은 주소로 검토 중인 `gate_register` 요청이 있을 때 1단계에서 제출을 막는가? 프로토타입은 1단계에서 막지 않는다("Not registered yet"는 2단계 자동 확인). | (a) 막지 않고 승인자가 확인한다(프로토타입). (공통 결정 D20, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R6, AC30, EX17, 6장) |
| Q8 | Register gate 모달을 열고 제출할 수 있는 역할은? 1단계 화면은 `ops` 기준이고 프로토타입은 역할을 제한하지 않는다. `appr`, `co`도 허용하는가? (`co`가 올리면 자기 요청을 승인할 수 없다.) 모달이 열린 채 역할이 허용되지 않는 역할로 바뀌면 어떻게 하는지, 권한 검사를 제출 활성 판정보다 먼저 하는지도 함께 정해 달라. — D8에서 정한 부분(허용 역할 부분): (가) 모든 Admin 역할(ops, appr, co)에 허용한다(프로토타입). — D10에서 정한 부분(권한 검사와 제출 활성 판정의 순서): 한 순서로 판정하고 첫 사유만 보인다: 권한 → 대상 상태 → 잠금 → 동시 변경 → 입력 검사. — D24에서 정한 부분(모달이 열린 채 역할 변경 부분): (a) 모달을 닫는다. | 남은 부분 없음: D8(세 역할 모두 허용), D10(권한 검사를 제출 활성 판정보다 먼저), D24(역할이 바뀌면 모달을 닫음)로 정해졌다. co가 올린 요청은 공통 문서 4장대로 다른 사람이 승인한다. (테스트 판단: Claude) (반영: R12, AC31, AC32, EX18, 6장) |
| Q9 | [결정 대기] 게이트 명단을 온체인에 반영하는 주체와 서명 지갑(운영 지갑 vs 게이트 운영자). 이 결정이 등록 모달의 입력이나 안내 문구, 승인 확인 항목 "DAP operations wallet is the gate admin"에 영향을 주는가? — D3에서 정한 부분(게이트 명단 반영 주체 및 서명 지갑): (가) 결정 전까지 현재 예시 데이터·프로토타입 값과 문구로 1단계를 개발한다. | 영향을 주지 않는다. 결정 전까지 등록 모달의 입력과 안내 문구, 승인 확인 항목 "DAP operations wallet is the gate admin"을 프로토타입 그대로 둔다. (테스트 판단: Claude) (반영: 6장. 입력과 EX1 문구는 변경 없음) |
| Q10 | 1단계 등록에 자동 확인을 넣는가? 이 스펙의 기획 문서, 공통 문서 2장, MKT-004 기획 문서의 정책 · 확인 필요는 자동 확인을 2단계로 적었는데, MKT-004 기획 문서 A절은 "등록(1단계) = … 체인 값 읽기 → 자동 확인 → 승인"이라고 적었고 공통 문서 9장 P0도 게이트 등록에 자동 확인을 적었다. 이 스펙은 자기 기획 문서대로 뺐다. 넣는다면 Q2의 (a), (c)도 함께 바뀐다. | 넣지 않는다(공통 문서 2장, 6장 MANCK). "Auto checks re-run now" 카드도 두지 않는다. 저장 검사(settingsCheck) 실패 때 승인을 막는 것은 둔다. (공통 결정 D39, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: 0절, AC13 유지) |
| Q11 | Vault 게이트 승인 뒤 주소·인터페이스를 STK에 전달하는 일은 Admin 기능인가? 기획 문서는 "Admin 밖"을 STK의 볼트 설정에만 붙였고, 전달 주체와 방법은 적지 않았다. APR-002 승인 반영(`applyReq`)에도 전달 동작이 없다. 이 스펙은 모달 안내 문구만 둔다. Admin 밖(운영자가 직접 전달)이 맞는가, 아니면 어느 스펙이 전달 기능을 맡는가? | Admin 밖이다. 운영자가 주소와 인터페이스를 STK에 직접 전달하고, 전달 기능은 어느 스펙에도 두지 않는다(본문 "DAP가 게이트 등록 → 주소 · 인터페이스를 STK에 전달 → STK가 볼트에 설정(Admin 밖)"). (테스트 판단: Claude) (반영: 0절, 2장 제외) |
| Q12 | 직접 입력한 이름이 등록된 게이트(예: "DAP Enter Gate 01")나 검토 중인 `gate_register` 요청의 이름과 같아도 제출할 수 있는가? 프로토타입은 막지 않는다. 막는다면 비교 대상(등록 게이트만인지 검토 중 요청도인지), 대소문자·공백 무시 여부, 사용자에게 보일 문구를 정해 달라. (Q6은 기본 이름의 중복만 다룬다.) | (a) 허용하고 승인자가 확인한다(프로토타입). (공통 결정 D41, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R6, AC33, EX17, 6장) |
| Q13 | 요청의 `target`, `payload.name`(그리고 감사 기록 `target`)에 이름을 입력값 그대로 넣는가, 앞뒤 공백을 지우고 넣는가? 프로토타입은 활성 판정에만 `trim()`을 쓰고 저장은 입력값 그대로다. | (나) 앞뒤 공백을 지우고 저장하며 공백만이면 빈 값으로 본다. 공백 범위는 JS trim() 기준, 가운데 공백은 그대로 둔다. (공통 결정 D11, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R7, AC19, AC44, EX16, 5.3, 6장) |
| Q14 | 이름 입력이 [Submit for approval] 활성 판정(AC16)에 반영되는 시점은? (a) 입력할 때마다, (b) 포커스가 빠질 때(프로토타입 `onchange`). (b)이면 이름을 지운 직후 버튼을 누를 때의 결과가 구현마다 달라진다. 한글 조합 입력(IME) 중 판정 여부도 정해 달라. | (a) 입력할 때마다 반영한다. IME 조합 중에는 판정을 미루고 compositionend 뒤 판정한다. 누르는 순간 현재 값으로 한 번 더 판정한다. (공통 결정 D23, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R6, AC34, 6장) |
| Q15 | 모달의 키보드·공통 동작: 열 때 초기 포커스, Esc와 배경 클릭으로 닫히는지(닫히면 AC2처럼 요청을 만들지 않는지), Tab이 모달 안에 갇히는지, 닫은 뒤 [+ Register gate]로 포커스가 돌아가는지, 주소 칸이나 이름 칸에서 Enter가 무엇을 하는지(읽기, 제출, 아무 동작 없음). FND-001 공통 모달 부품을 따른다고 적으면 되는가, 이 스펙에서 정하는가? | FND-001 공통 모달 부품을 따른다. Esc로 닫고(Cancel과 같은 결과) 바깥 클릭으로는 닫지 않는다. 열 때 첫 입력 칸(없으면 첫 버튼)에 포커스, Tab 포커스는 모달 안에 가두고, 닫으면 연 버튼으로 포커스를 돌린다. 입력 칸 Enter는 아무 동작 없음, IME 조합 중 Enter는 무시한다. (공통 결정 D5, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R11, AC35, AC36, AC37, AC38, AC39, 6장) |
| Q16 | 비활성 [Submit for approval]을 `disabled` 속성으로 두는가(Tab 포커스가 가지 않음), `aria-disabled="true"`로 두고 클릭을 무시하는가(포커스는 감)? 프로토타입은 `disabled`다. | (가) disabled 속성. 비활성 이유가 있으면 옆에 짧은 글자(예: Pending)를 함께 보여 색만으로 구분하지 않는다. (공통 결정 D6, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R11, AC40, 6장. 사유 글자는 Q21) |
| Q17 | 새로 고침, 화면 이동, 메뉴 이동 뒤 열린 모달과 입력값, 새로 생긴 요청·감사 기록·`seq.req`가 남는가? FND-001이 정한다고 적으면 되는가, 이 스펙에서 정하는가? | (가) 메모리에만 둔다(새로 고침하면 예시 데이터 초기값). 열린 모달은 새로 고침·화면 주소 변경 때 닫는다. (공통 결정 D7, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R13, AC41, AC42, EX19, 6장) |
| Q18 | 다음 `[추정]` 항목을 확정하는가? AC24: [Submit for approval]을 빠르게 두 번 눌러도 요청은 한 건만 생기고 `seq.req`는 1만 늘어난다. 프로토타입은 제출 뒤 모달을 닫을 뿐 중복 클릭 처리를 정하지 않는다. | (a)+(b) 첫 누름에서 버튼을 비활성으로 두고 모달을 닫아 한 번만 반영한다. 요청은 한 건, seq.req는 1만 증가한다. (공통 결정 D13, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R7, AC24, 0절, 6장) |
| Q19 | (Q6 D36 반영 중 생김) 유형을 바꿀 때 "직접 고친 이름"은 유지한다. 다음 경우를 직접 고친 것으로 보는가? (a) 이름을 고쳤다가 현재 기본 이름과 같은 값으로 되돌림, (b) 이름을 비우거나 공백만 남김, (c) 한 번 유지된 이름을 그대로 두고 유형을 다시 바꿈. 판정 기준을 "사용자가 이름 칸에 입력한 적이 있음"으로 할지 "현재 값이 바꾸기 전 유형의 기본 이름과 다름"으로 할지 정해 달라. | 판정 기준은 "현재 값(앞뒤 공백을 지운 값)이 바꾸기 전 유형의 기본 이름과 다름"으로 한다. (a) 기본 이름과 같으면 고치지 않은 것으로 보고 새 유형의 기본 이름으로 바꾼다. (b) 비었거나 공백만 남았으면 고치지 않은 것으로 보고 새 유형의 기본 이름으로 바꾼다. (c) 유지된 이름이 기본 이름과 다르면 다시 바꿔도 유지한다. (테스트 판단: Claude) (반영: R3, AC43, AC45, EX20, EX21, EX22, 6장) |
| Q20 | (Q5 반영 중 생김) 주소 칸은 빈 칸으로 연다(D22). 모달이 열린 뒤 Gate type을 바꾸면 주소 칸은 어떻게 하는가? (a) 입력값을 유지, (b) 빈 칸으로 비움. 프로토타입은 유형별 예시 주소로 바꾸지만 예시 주소 기본값은 D22로 없어졌다. | (a) 입력값을 유지한다(D36과 같게). 읽기 결과는 유형이 바뀌면 다시 읽어야 하는지는 지금 스펙 규칙대로 둔다. (테스트 판단: Claude) (반영: 0절, R3, AC9, AC46, EX23, 6장) |
| Q21 | (Q16·Q8 D10 반영 중 생김) 비활성 [Submit for approval] 옆에 사유 글자를 보이는가? 보인다면 사유별 문구(읽기 전, 이름 비어 있음, 주소 비어 있음)와, 여러 사유가 겹칠 때 입력 검사 안에서의 순서를 정해 달라. D10은 "권한 → 대상 상태 → 잠금 → 동시 변경 → 입력 검사" 순서로 첫 사유만 보인다고 정했고, D6은 예로 "Pending"만 들었다. | 보인다(D6, EARN-003 AC31과 같게). 버튼 바로 왼쪽에 첫 사유 하나만: 읽기 전(주소 빈 칸 포함) "Read from chain first", 읽은 뒤 이름이 비면 "Enter a gate name". 입력 검사 안의 순서는 읽기 → 이름이다. 활성이면 글자는 없다. (테스트 판단: Claude) (반영: R11, AC40, AC47, EX23~EX27, 6장) |
| Q22 | (개발·검증 중 생김) [Submit for approval]을 누르는 순간 다시 판정(AC34)해 조건에 맞지 않을 때의 화면을 정해 달라. 토스트 등 안내를 보이는지, 포커스를 어디에 두는지(주소 칸, 비활성이 된 버튼, 그대로 둠 등). 재현: 읽기 뒤 input 이벤트 없이 이름 칸을 "   "로 바꾸고 누른다. (현재 구현: 토스트 없이 버튼 줄(비활성과 사유 글자)만 다시 그리고 포커스를 주소 칸 `rg-addr`로 옮긴다) | 현재 구현대로 (테스트 판단: Claude) (반영: R6, AC48, 6장) |
| Q23 | (개발·검증 중 생김) ops, appr, co 밖의 역할(lp)이 Register gate 모달을 열거나 제출하면 어떻게 하는가? R12는 세 역할 허용만 정했다. 지금 lp는 Markets 화면에 들어오지 못한다. (현재 구현: 모달을 열지 않고, 제출도 `denied`로 거절해 요청을 만들지 않는다. 사유 글자는 없다) | 현재 구현대로 (테스트 판단: Claude) (반영: R12, AC49, 6장) |
| Q24 | (개발·검증 중 생김) 주소 칸에서 IME 조합 중인 input도 읽기 결과를 바로 지우는가? AC18은 "값이 바뀌는 즉시"로 적었고, 이름 칸(AC34)은 조합이 끝난 뒤 판정해 두 칸의 시점이 다르다. 주소 칸도 compositionend 뒤로 미룰지 정해 달라. (현재 구현: 주소 칸은 조합 중 input에도 읽기 결과를 바로 지운다. 이름 칸만 조합 뒤 판정한다) | 현재 구현대로 (테스트 판단: Claude) (반영: R6, AC18, 6장) |
| Q25 | (개발·검증 중 생김) 모달 안 입력 칸의 배치를 정하는가? 유형·이름 칸을 한 줄 그리드로 둘지, 주소 칸과 [Read from chain]을 가로로 나란히 둘지 스펙이 정하지 않았다(폭 400px 넘침 금지는 공통 기준이 정한다). (현재 구현: 유형·이름을 그리드(`rg-fields`)로, 주소 칸과 [Read from chain]을 한 줄 가로 배치(`rg-addr`)로 두고, 그 아래 명단 기준 안내, Vault 안내, 버튼 줄을 둔다) | 현재 구현대로 (테스트 판단: Claude) (반영: R2, AC50, 5.2) |
| Q26 | 다음 `[추정]` 항목을 현재 구현대로 확정하는가? (1) R10·AC28: 5.2의 id 이름(`rg-kind`, `rg-name`, `rg-addr`, `rg-read`, `rg-cancel`, `rg-submit`, `rg-close`). (2) AC18: 주소 칸 값이 바뀌는 즉시(포커스 이동 없이, input 이벤트마다) 읽기 결과를 지우는 시점. (3) AC47: 사유 글자를 활성 판정과 같은 시점(AC34)에 바꾸는 것. (현재 구현: (1) 5.2의 id 그대로, `rg-close`는 모달을 연 직후 공통 틀의 [✕]에 단다. (2) 주소 칸 input 이벤트마다 읽기 결과를 지운다(IME 조합 중 포함, Q24). (3) 활성 판정과 사유를 같은 함수로 같은 시점에 다시 그린다) | 현재 구현대로 (테스트 판단: Claude) (반영: R10, AC18, AC28, AC47, 5.2, 0절) |
