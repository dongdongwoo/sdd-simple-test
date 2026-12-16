# EARN-003: Earn › Register vault (Modal)

- 상태: 승인
- 기획 문서: docs/planning/earn-register-vault.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 11개, AC 26개, 예시 13행, 미결 질문 16개(그중 Q3, Q8은 공통 문서 8절로 정해져 남은 미결 질문은 14개)
- 추정 항목: 없음
- 기획 문서 안에서 서로 다른 곳:
  - 화면 설명 C는 Display Name과 Min Deposit을 둘 다 필수(`*`)로 적었으나, 프로토타입 제출 코드는 Display Name만 비었는지 검사한다. 어느 쪽도 고르지 않고 Q1로 올렸다.
  - Min Deposit 칸의 라벨이 화면 설명 C는 "Min Deposit *", 프로토타입은 "Min Deposit (USDC)"다. 기획 문서 "범위" 끝 문단에 따라 Q11로 올렸다.
  - 주소 칸 도움말은 "0x22ff… … fails", "0x33aa… … fails"라고 하지만, 1단계 규칙(화면 설명 "정책 · 확인 필요", 프로토타입 `!AC()` 분기)에서는 자동 확인이 없어 두 주소도 제출할 수 있다. 제출 가능 여부는 1단계 규칙을 따랐고(R5), 도움말 문구를 그대로 둘지는 Q2로 올렸다.
  - 프로토타입은 주소, Display Name, Min Deposit 칸에 초기값을 적어 두었으나 레포 지침(CLAUDE.md "화면 코드에 데이터 값을 직접 적지 않는다")과 맞지 않는다. Q4로 올렸다.
  - 프로토타입이 쓰는 `gname()`(Q3)과 `now()`(Q8)는 공통 문서 8장 정의로 정해져 본문(AC8, AC18, AC21, 5장)에 옮겼다. Q3, Q8은 지우지 않고 "공통 문서 8절로 정해짐" 메모를 남겼다.
- 범위에서 뺀 것:
  - 자동 확인 표 3종과 그 결과에 따른 [Submit for approval] 비활성: 2단계(기획 문서 "이번 범위에서 빼는 것", 프로토타입 `acT`의 class `p2`, `AC()` 분기)
  - 승인 처리와 승인 후 Vault 목록 반영의 처리(`applyReq`), 요청자 본인 승인 금지(§12.7), 승인 확인 항목 표시(`MANCK`): APR-002 범위. 반영 결과로 Vault 목록에 나타나야 하는 변화는 공통 문서 3장 경계 규칙에 따라 R11에 "APR-002의 승인 반영 뒤"로 적었다
  - Vault 조건 변경(Edit, `vault_change`): EARN-004 범위(기획 문서 "이번 범위에서 빼는 것")
  - Earn 화면의 [+ Register vault] 버튼 위치: EARN-001 범위(공통 문서 3장 "스펙 사이의 경계"). 이 스펙은 모달 내용만 정한다
  - 모달 틀, 토스트(공통 부품), 감사 기록 함수: FND-001 범위(공통 문서 3장). 역할 선택: FND-001 범위(공통 문서 4장). `at` 값은 공통 문서 8장 `now()`를 따른다
  - 볼트 게이트 준비 절차(게이트 등록 MKT-M2 → STK 설정): 게이트 등록은 MKT-006 범위(공통 문서 3장)
  - Vault Gate 명단 자동 동기화(개발 요구사항 P1, "MKT-04 · EARN-M1")와 결정 대기 항목 "볼트 게이트 제외 기준 · 볼트 게이트 적용 범위(4종 중)": 이 모달에 닿는지 기획 문서로 정할 수 없어 Q10으로 올렸다. 답이 나오기 전까지 이 스펙에 넣지 않는다
  - 실제 체인 조회와 백엔드 연동: 공통 문서 7장 "이번 범위 밖". 체인 읽기는 `CHAIN` 모의 데이터 조회로 대신한다
- 검토 반영(spec-review.md, spec-review-2.md):
  - AC11, AC15, AC25는 미결 질문 답변에 묶인 부분이 있어 답변 반영 전에는 그 부분을 테스트로 판정할 수 없다
  - 사람 답변 점검 대상: 없음(답변이 적힌 질문이 없다)

## 1. 목적

운영자(Ops)가 STK가 만든 Earn 볼트의 주소를 입력해 체인 값(모의 데이터)을 읽고, 고객 앱 표시 이름과 최소 예치액을 넣어 볼트 등록 승인 요청(`vault_register`)을 올린다. 1단계에서는 자동 확인 없이 승인자가 승인 확인 항목으로 조건을 직접 확인한다.

## 2. 범위

### 포함

- Register vault 모달의 구성: 제목, 닫기, Vault address 입력, [Read from chain], [Cancel], [Submit for approval]
- 주소 대조 규칙(입력 앞 6자와 `CHAIN` 키 앞 6자를 대소문자 구분 없이 비교)과 읽기 결과 표시(성공 배너, 실패 배너)
- 읽기 성공 뒤의 입력 칸: Display Name, Min Deposit (USDC), Expose on approval
- 1단계 제출 활성 규칙, 필수 입력 검사
- 제출 시 승인 요청(`vault_register`) 생성, 감사 기록, 완료 토스트, 모달 닫기
- APR-002의 승인 반영 뒤 Vault 목록에 나타나야 하는 변화의 명시(반영 처리는 APR-002)

### 제외

- 0장 "범위에서 뺀 것"의 항목 전부

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | 모달을 열면 읽기 결과가 없는 상태로 시작하고, ✕와 [Cancel]은 데이터를 바꾸지 않고 모달을 닫는다 | [기획] 프로토타입 `registerVault()`, `closeM()` |
| R2 | [Read from chain]은 주소 입력을 대조 규칙으로 `CHAIN`의 키와 비교해 일치하는 볼트를 읽고, 일치하면 입력 칸을 그 키로 바꾼다 | [기획] 프로토타입 `AMATCH`, 범위 "주소 대조 규칙(앞 6자 일치)" |
| R3 | 읽기 결과를 배너로 보인다. 성공이면 자산, Curator, 수수료, 배분 마켓, 볼트 게이트를 보이고, 실패면 볼트가 없다는 문구를 보인다 | [기획] 화면 설명 A "체인에서 자산 · Curator · 수수료 · 배분 마켓 · 볼트 게이트 읽기", 프로토타입 `rvBody` |
| R4 | 읽기가 성공했을 때만 Display Name(필수), Min Deposit(필수), Expose on approval(On, Off, 기본 On) 입력 칸을 보인다 | [기획] 화면 설명 C, 프로토타입 `rvBody` |
| R5 | 1단계에서 [Submit for approval]은 읽기가 성공한 상태일 때만 활성이고, 읽은 값의 내용(배분 마켓 등록 여부, 볼트 게이트 유무)과 관계없이 활성이다 | [기획] "정책 · 확인 필요" 1단계 문장, 프로토타입 `!AC()` 분기 |
| R6 | 제출 시 필수 입력을 검사하고, 비어 있으면 요청을 만들지 않고 안내한다 | [기획] 프로토타입 제출 코드 `toast('Fill the required fields')`, 화면 설명 C |
| R7 | 제출하면 승인 요청 한 건(`vault_register`)을 공통 형식으로 만들어 요청 목록 맨 앞에 넣는다 | [기획] 범위 "제출 시 승인 요청(vault_register) 생성", 프로토타입 `newReq(...)`, 공통 문서 6장 |
| R8 | 요청을 만들면 감사 기록 한 건을 남기고, 완료 토스트를 보이고, 모달을 닫는다 | [기획] 범위 "감사 기록", 공통 문서 8장 `newReq`, `audit` |
| R9 | 2단계 요소(자동 확인 표)는 그리지 않는다 | [기획] 범위 "자동 확인 표(2단계)" 제외, 프로토타입 `acT` class `p2` |
| R10 | 입력 컨트롤은 고정 id를 가진다 | [코드] CLAUDE.md 화면 규칙 "모든 입력 컨트롤에 고정 id", [기획] 프로토타입 id |
| R11 | APR-002의 승인 반영 뒤 Earn Vault 목록에 요청한 볼트가 나타나고, Expose on approval이 On이었으면 승인 즉시 노출된다 | [기획] 이번 범위에서 빼는 것 "승인 후 Vault 목록 반영(APR-002의 applyReq)", 화면 설명 C "승인 즉시 노출 기본 On", 공통 문서 3장 "스펙 사이의 경계" |

## 4. 수용 기준 (AC)

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | Earn 화면 | 모달을 연다 | 제목 "Register vault", 닫기 버튼 "✕", 라벨 "Vault address"와 필수 표시, 주소 입력 칸(placeholder "0x…"), 도움말, [Read from chain], [Cancel], [Submit for approval]이 보인다([Submit for approval]의 활성 여부는 AC12). 읽기 결과 배너와 Display Name 칸은 없다 | [기획] 1단계 화면 EARN-M1 |
| AC2 | R1 | 모달이 열려 있다(읽기 전이든 후든) | [Cancel]을 누른다 | 모달이 닫히고 요청 목록, 감사 기록, `seq.req`가 열기 전과 같다 | [기획] 프로토타입 `closeM()` |
| AC3 | R1 | 모달이 열려 있다 | ✕를 누른다 | AC2와 같다 | [기획] 프로토타입 `closeM()` |
| AC4 | R1 | 읽기에 성공한 뒤 모달을 닫았다 | 모달을 다시 연다 | 읽기 결과 배너와 Display Name 칸이 없고 [Submit for approval]이 비활성이다 | [기획] 프로토타입 `registerVault()`의 `read:null` |
| AC5 | R2 | 주소 칸에 임의 문자열 | [Read from chain] | 입력의 앞뒤 공백을 지운 값의 앞 6자와 `CHAIN` 각 키의 앞 6자를 소문자로 바꿔 비교한다. 같은 키가 있으면 그 키의 값을 읽은 것으로 한다 | [기획] 프로토타입 `AMATCH` |
| AC6 | R2 | AC5에서 일치하는 키가 있다 | [Read from chain] | 주소 칸의 값이 일치한 키 전체로 바뀐다 | [기획] 프로토타입 `if(k)UI.rv.addr=k` |
| AC7 | R2, R3 | AC5에서 일치하는 키가 없다(빈 입력, 6자 미만 입력 포함. `CHAIN` 키는 모두 6자 이상이므로 6자 미만 입력은 항상 일치하지 않는다) | [Read from chain] | "No vault found at this address." 배너가 오류(`bad`) 색조로 보이고, Display Name 등 입력 칸이 없고, [Submit for approval]이 비활성이다. 주소 칸은 입력값의 앞뒤 공백을 지운 값으로 바뀐다 | [기획] 프로토타입 `read='none'` 분기, `banner bad`, `UI.rv.addr=$('#va').value.trim()` |
| AC8 | R3 | 읽기 성공 | 배너를 본다 | 배너는 중립(`neu`) 색조이고, 문구는 "Asset {asset} · Curator {curator} · Fee {fee} · Allocations: {alloc} · Share gates (receive · send): {게이트 표시}"이다. 중괄호 값은 읽은 `CHAIN` 항목의 같은 이름 필드다. 게이트 표시는 `vg`가 `null`이면 "not set"이다. 아니면 `gates`에서 `addr`가 `vg`와 같은 게이트를 찾아(`kind`, `st`는 보지 않는다) 있으면 그 `name`, 없으면 "{vg} (not registered)"다 | [기획] 프로토타입 `rvBody` 배너, `banner neu`, 공통 문서 8장 `gname`, `gateOf` |
| AC9 | R3 | 읽기 실패 뒤 | 맞는 주소로 다시 [Read from chain] | 실패 배너가 사라지고 성공 배너와 입력 칸이 보인다 | [기획] 프로토타입 `render()` 재그리기 |
| AC10 | R3 | 주소 칸에 `<`, `>`, `"`, `&`가 든 문자열을 넣고 읽기 실패 | 화면을 본다 | 입력한 문자가 HTML로 해석되지 않고 글자 그대로 보인다. 배너와 입력 칸에 넣는 데이터 값도 같다 | [코드] CLAUDE.md "반드시 `esc()`를 거친다" |
| AC11 | R4 | 읽기 성공 | 입력 칸을 본다 | 라벨 "Display Name"(필수 표시), Min Deposit 칸(필수 표시, 숫자 입력, 라벨 문구는 Q11 답변으로 확정한다), "Expose on approval"(선택 상자, 선택지 On, Off 순서, 선택값 On)이 보인다. 각 칸의 초기값은 Q4 답변으로 확정한다 | [기획] 프로토타입 `rvBody`, 화면 설명 C "승인 즉시 노출 기본 On" |
| AC12 | R5 | 모달을 막 열었다 | [Submit for approval]을 본다 | 비활성이다 | [기획] 1단계 화면 "(disabled)" |
| AC13 | R5 | 읽기 성공. 읽은 항목의 `ok`가 `false`이거나 `vg`가 `null`이어도 같다 | [Submit for approval]을 본다 | 활성이다 | [기획] 프로토타입 `r&&r!=="none"&&(...||!AC())` |
| AC14 | R6 | 읽기 성공, Display Name이 비었거나 공백뿐이다 | [Submit for approval] | "Fill the required fields" 토스트가 보이고 모달은 열린 채로 남는다. 요청 목록, 감사 기록, `seq.req`는 바뀌지 않는다 | [기획] 프로토타입 제출 코드 |
| AC15 | R6 | 읽기 성공, Min Deposit이 비었거나 숫자가 아니거나 0 이하 | [Submit for approval] | Q1 답변으로 확정한다 | [기획] 화면 설명 C "Min Deposit *" |
| AC16 | R7 | 읽기 성공, 필수 입력이 채워졌다 | [Submit for approval] | 요청 목록 길이가 1 늘고, 새 요청이 목록 맨 앞에 있다. 기존 요청의 순서와 내용은 바뀌지 않는다 | [기획] 공통 문서 8장 `newReq`의 `unshift` |
| AC17 | R7 | AC16 | 새 요청을 본다 | `id`는 "REQ-L-" 뒤에 제출 직전 `seq.req`를 4자리로 0을 채워 붙인 값이고, 제출 뒤 `seq.req`는 1 크다 | [기획] 공통 문서 8장 `newReq` |
| AC18 | R7 | AC16 | 새 요청을 본다 | `type`은 "vault_register", `by`는 제출 시점의 현재 역할 키, `status`는 "In Review"다. `at`은 기준 시각(`SAMPLE.today`)에 현재 실제 시각을 1시간(3,600,000ms)으로 나눈 나머지를 더한 시각을 UTC "MM-DD HH:mm" 형식으로 쓴 값이다 | [기획] 공통 문서 8장 `newReq`, `now`, 7장 `today` |
| AC19 | R7 | AC16 | 새 요청을 본다 | `target`은 Display Name 입력값, `summary`는 "New vault {주소} · min {Min Deposit 입력값}"이다. {주소}는 읽기에 성공한 `CHAIN` 키다 | [기획] 프로토타입 `newReq('vault_register', ...)` |
| AC20 | R7 | AC16 | 새 요청의 `payload`를 본다 | `addr`는 읽은 `CHAIN` 키, `vg`는 읽은 항목의 `vg`(없으면 `null`), `name`은 Display Name 입력값, `min`은 Min Deposit 입력값을 숫자로 바꾼 값, `expose`는 Expose on approval이 On이면 `true`, Off이면 `false`다 | [기획] 프로토타입 `newReq` payload |
| AC21 | R8 | AC16 | 감사 기록을 본다 | 감사 기록 맨 앞에 한 건이 늘고, `action`은 "Request created · Vault registration", `target`은 요청의 `target`, `reason`은 요청의 `summary`, `who`와 `role`은 현재 역할의 `ROLES` 이름과 라벨이다. `at`은 AC18과 같은 규칙(공통 문서 8장 `now`)으로 만든 값이다 | [기획] 공통 문서 8장 `audit`, `newReq`, `now` |
| AC22 | R8 | AC16 | 화면을 본다 | "{새 요청 id} created — waiting in Approvals › Lending" 토스트가 보이고 모달이 닫힌다 | [기획] 공통 문서 8장 `newReq`, 프로토타입 `closeM()` |
| AC23 | R9 | 예시 주소 3개 중 어느 것을 읽어도 | 모달을 본다 | "Auto check" 표와 Pass, Fail 배지가 없다 | [기획] 프로토타입 `acT` class `p2` |
| AC24 | R10 | 모달 | 컨트롤 id를 본다 | Vault address 입력은 `va`, Display Name은 `vn`, Min Deposit은 `vm`, Expose on approval은 `vx`다 | [기획] 프로토타입 `id="va"`, `id="vn"`, `id="vm"`, `sel("vx",...)` |
| AC25 | R11 | AC16의 요청이 APR-002에서 승인 반영되었다 | Earn Vault 목록을 본다 | 요청한 볼트가 목록에 한 건 늘어나 있고, 그 볼트의 `exposed`는 요청의 `payload.expose`와 같다. 나머지 필드(`name`, `min`, `curator`, `alloc` 등)가 어디서 오는지는 Q9 답변으로 확정한다 | [기획] 이번 범위에서 빼는 것 "승인 후 Vault 목록 반영", 화면 설명 C "승인 즉시 노출 기본 On", 공통 문서 3장 |
| AC26 | R7, R8 | 읽기 성공, 필수 입력이 채워졌다 | [Submit for approval]을 연달아 두 번 누른다 | 요청 목록 길이와 감사 기록 길이가 각각 1만 늘고, `seq.req`는 1만 크다 | [기획] 프로토타입 제출 코드 끝의 `closeM()` |

### 4.1 예시

기준 데이터는 `web/data/sample.js`의 초기값이다(`seq.req` = 13, 요청 1건 `REQ-L-0012`, 감사 기록 0건, 현재 역할 `ops`).

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | 주소 "0x9b2d…c7e1", [Read from chain] | 주소 칸 "0x9b2d…c7e1". 배너 "Asset USDC · Curator Steakhouse · Fee 10% performance · Allocations: ACRED · 2026-12-09 (registered), BUIDL · 2027-03-09 (registered) · Share gates (receive · send): DAP Vault Gate 01". [Submit for approval] 활성 | AC5, AC6, AC8, AC13 |
| EX2 | 주소 "0x22ff", [Read from chain] | 주소 칸 "0x22ff…0a10". 배너 "Asset USDC · Curator Steakhouse · Fee 10% performance · Allocations: ACRED · 2027-09-09 (not registered) · Share gates (receive · send): DAP Vault Gate 01". [Submit for approval] 활성 | AC6, AC8, AC13 |
| EX3 | 주소 "0x33aa…7b02", [Read from chain] | 배너 "Asset USDC · Curator Steakhouse · Fee 10% performance · Allocations: ACRED · 2026-12-09 (registered) · Share gates (receive · send): not set". [Submit for approval] 활성 | AC8, AC13 |
| EX4 | 주소 "  0X9B2D  ", [Read from chain] | 공백을 지우고 대소문자 구분 없이 일치. 주소 칸 "0x9b2d…c7e1", EX1과 같은 배너 | AC5, AC6 |
| EX5 | 주소 "0x9b2", [Read from chain] | 앞 6자 "0x9b2"가 "0x9b2d"와 달라 실패. "No vault found at this address." 배너, 입력 칸 없음, [Submit for approval] 비활성, 주소 칸 "0x9b2" | AC7 |
| EX6 | 주소 "0x1234abcd", [Read from chain] | EX5와 같은 실패 결과, 주소 칸 "0x1234abcd" | AC7 |
| EX7 | 주소 "" (빈 값), [Read from chain] | EX5와 같은 실패 결과 | AC7 |
| EX8 | EX1 뒤 Display Name "Hanwha Earn Vault III", Min Deposit "10000", Expose on approval On, [Submit for approval] | 요청 2건, 맨 앞 `{id: "REQ-L-0013", type: "vault_register", target: "Hanwha Earn Vault III", summary: "New vault 0x9b2d…c7e1 · min 10000", payload: {addr: "0x9b2d…c7e1", vg: "0x5a7e…c310", name: "Hanwha Earn Vault III", min: 10000, expose: true}, by: "ops", status: "In Review"}`, `at`은 "11-17 08:00" ~ "11-17 08:59" 중 하나. `seq.req` 14. 감사 기록 1건 `{who: "Ops Lee", role: "Ops · requester", action: "Request created · Vault registration", target: "Hanwha Earn Vault III", reason: "New vault 0x9b2d…c7e1 · min 10000"}`. 토스트 "REQ-L-0013 created — waiting in Approvals › Lending". 모달 닫힘 | AC16 – AC22 |
| EX9 | EX3 뒤 Display Name "Vault X", Min Deposit "25000", Expose on approval Off, [Submit for approval] | 새 요청 `summary` "New vault 0x33aa…7b02 · min 25000", `payload` `{addr: "0x33aa…7b02", vg: null, name: "Vault X", min: 25000, expose: false}` | AC19, AC20 |
| EX10 | EX8을 마친 뒤 모달을 다시 열어 EX2를 읽고 Display Name "Vault Y", Min Deposit "20000"으로 제출 | 요청 3건, 순서 REQ-L-0014, REQ-L-0013, REQ-L-0012. REQ-L-0014의 `payload.addr` "0x22ff…0a10", `payload.vg` "0x5a7e…c310". `seq.req` 15. 감사 기록 2건, 맨 앞이 REQ-L-0014의 기록 | AC16, AC17, AC21 |
| EX11 | EX1 뒤 Display Name "   ", [Submit for approval] | 토스트 "Fill the required fields", 모달 열림, 요청 1건, `seq.req` 13, 감사 기록 0건 | AC14 |
| EX12 | EX1 뒤 [Cancel] | 모달 닫힘, 요청 1건, `seq.req` 13, 감사 기록 0건 | AC2 |
| EX13 | 주소 "  0x1234  ", [Read from chain] | EX5와 같은 실패 결과, 주소 칸 "0x1234" | AC7 |

## 5. 인터페이스·데이터 변경

API, DB, 이벤트, 컨트랙트 함수: 없음. 체인 읽기는 `web/data/sample.js`의 `CHAIN`을 조회하는 것으로 대신한다(공통 문서 7장).

예시 데이터에 추가하는 필드: 없음. 아래 항목을 이름 그대로 쓴다.

| 항목 | 쓰는 방식 |
|---|---|
| `CHAIN` | 읽기만 한다. 키는 볼트 주소(줄인 표기), 값은 `asset`, `curator`, `fee`, `alloc`(문자열), `ok`(2단계 자동 확인용, 1단계에서는 쓰지 않음), `vg`(볼트 게이트 주소 또는 `null`) |
| `requests` | 새 요청 한 건을 맨 앞에 넣는다 |
| `seq.req` | 요청 한 건을 만들 때 1 늘린다 |
| `audit` | 기록 한 건을 맨 앞에 넣는다(기록 함수는 FND-001) |
| `gates` | 읽기만 한다. 배너의 게이트 표시에 `addr`, `name`을 쓴다(공통 문서 8장 `gname`) |

`vault_register` 요청 한 건의 형식(공통 문서 6장 형식에 이 스펙이 정하는 값을 채운 것)

| 필드 | 타입 | 값 |
|---|---|---|
| `id` | 문자열 | "REQ-L-" + `seq.req` 4자리 0 채움 |
| `type` | 문자열 | "vault_register" |
| `target` | 문자열 | Display Name 입력값 |
| `summary` | 문자열 | "New vault {payload.addr} · min {Min Deposit 입력값}" |
| `payload.addr` | 문자열 | 읽기에 성공한 `CHAIN` 키 |
| `payload.vg` | 문자열 또는 `null` | 읽은 `CHAIN` 항목의 `vg` |
| `payload.name` | 문자열 | Display Name 입력값 |
| `payload.min` | 숫자 | Min Deposit 입력값을 숫자로 바꾼 값(USDC) |
| `payload.expose` | 불리언 | Expose on approval이 On이면 `true` |
| `by` | 문자열 | 현재 역할 키 |
| `at` | 문자열 | 공통 문서 8장 `now()`: 기준 시각 + (현재 실제 시각 mod 1시간), UTC "MM-DD HH:mm" |
| `status` | 문자열 | "In Review" |

`payload`에 `curator`, `alloc` 등 승인 반영에 필요한 필드를 더할지는 Q9 답변으로 정한다.

화면 컨트롤 id: `va`(Vault address), `vn`(Display Name), `vm`(Min Deposit), `vx`(Expose on approval).

### 5.1 입력 계약

- 보장하는 곳: 이 기능이 처리한다.
  - Vault address: 어떤 문자열이든 받는다. 대조 규칙(AC5)으로 찾지 못하면 실패 배너를 보이고 예외를 내지 않는다.
  - Display Name: 공백을 지운 값이 비면 제출하지 않는다(AC14).
  - Min Deposit: 비었거나 숫자가 아니거나 0 이하일 때의 처리는 Q1로 정한다.
  - `CHAIN` 데이터: `web/data/sample.js`에 고정된 모의 데이터이며 형식은 5장 표와 같다. `vg`가 `null`인 항목은 "not set"으로, `gates`에 없는 `vg`는 "{vg} (not registered)"로 표시한다(AC8).
- 실제로 들어올 수 있는 형식 이탈:
  - 주소 칸의 빈 값, 6자 미만 값, 앞뒤 공백, 대문자
  - Display Name의 공백뿐인 값, 폭 없는 문자만 있는 값, 매우 긴 값(Q15)
  - Min Deposit의 빈 값, 소수, 음수, 0, "1e4"·"010000"처럼 숫자로 읽히지만 글자가 다른 값(Q1)
  - `CHAIN` 항목의 `vg` = `null`

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 |
|---|---|
| 주소 칸이 비었거나 일치하는 `CHAIN` 키가 없음 | "No vault found at this address." 배너, 입력 칸 없음, 제출 비활성, 주소 칸은 앞뒤 공백을 지운 값(AC7, EX13) [기획] 프로토타입 |
| 주소 입력에 앞뒤 공백, 대문자 | 공백을 지우고 대소문자 구분 없이 대조(AC5, EX4) [기획] 프로토타입 `AMATCH` |
| 배분 마켓에 미등록 마켓이 있음(`ok` = `false`) | 1단계에서는 제출 가능. 확인은 승인자가 APR-002의 승인 확인 항목(`MANCK.vault_register`)으로 한다(AC13) [기획] "정책 · 확인 필요" |
| 볼트 게이트가 없음(`vg` = `null`) | 배너에 "not set", 1단계에서는 제출 가능(AC8, AC13) [기획] 프로토타입 |
| Display Name이 비었거나 공백뿐 | "Fill the required fields", 요청 미생성, 모달 유지(AC14) [기획] 프로토타입 |
| Min Deposit이 비었거나 0 이하이거나 숫자가 아님 | Q1 |
| 읽기 성공 뒤 주소 칸을 고치고 다시 읽지 않고 제출 | Q5 |
| 이미 `vaults`에 있는 주소, 또는 같은 주소의 `vault_register` 요청이 In Review인 상태에서 다시 등록 | Q6 |
| 권한 없음(Ops가 아닌 역할이 모달을 열거나 제출) | Q7 |
| 외부 호출 실패 | 이 레포의 체인 읽기는 `CHAIN` 조회이므로 호출 실패 경로가 없다. 실제 체인 조회 실패 처리는 범위 밖이다 [기획] 공통 문서 7장 |
| 중복 제출(같은 모달에서 [Submit for approval]을 연달아 누름) | 첫 제출에서 모달이 닫히므로 요청은 한 건만 생긴다(AC26) [기획] 프로토타입 `closeM()` |
| 읽기 성공 뒤 입력 칸을 채우고 [Read from chain]을 다시 누름 | Q14 |
| Display Name이 매우 길거나, 폭 없는 문자만 있거나, 기존 볼트·검토 중 요청과 같은 이름 | Q15 |
| 비활성 [Submit for approval]에 키보드 포커스가 가거나 키보드로 누름 | Q12 |
| 입력 칸에서 Enter, 모달에서 Escape, 한글 조합 중 Enter | Q13 |
| 새로 고침이나 메뉴 이동 뒤 요청, 감사 기록, `seq.req` | Q16 |
| 주소 칸이나 데이터 값에 HTML 특수 문자 | 글자 그대로 표시(AC10) [코드] CLAUDE.md |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | (입력 계약) Min Deposit의 입력 규칙을 정해 주세요. 화면 설명 C는 필수(`*`)인데 프로토타입은 Display Name만 검사하고, Min Deposit이 비면 `payload.min`이 0이 됩니다. 빈 값, 0, 음수, 소수, 숫자가 아닌 값을 각각 거절할지와 안내 문구를 정해 주세요. 함께, Display Name을 저장할 때 앞뒤 공백을 지운 값으로 저장할지(프로토타입은 입력값 그대로 저장)도 정해 주세요. 또 `summary`의 "min {값}"을 입력 원문으로 쓸지 숫자로 바꾼 값으로 쓸지(프로토타입은 원문이라 "010000", "1e4"이면 `summary`와 `payload.min`의 글자가 다릅니다. 숫자로 쓴다면 천 단위 구분 표기 여부도), Display Name과 Min Deposit이 함께 잘못됐을 때 안내를 한 문구로 묶을지, 어느 칸부터 몇 개 보일지도 정해 주세요. — D10에서 정한 부분(두 칸이 함께 잘못됐을 때 안내): 한 순서로 판정하고 첫 사유만 보인다: 권한 → 대상 상태 → 잠금 → 동시 변경 → 입력 검사. — D11에서 정한 부분(Display Name 앞뒤 공백 부분): (나) 앞뒤 공백을 지우고 저장하며 공백만이면 빈 값으로 본다. 공백 범위는 JS trim() 기준, 가운데 공백은 그대로 둔다. — D43에서 정한 부분(Min Deposit 부분): 빈 값, 0, 음수, 숫자가 아닌 값(2e4, 020000 포함)은 거절하고 "Enter a positive amount"를 보인다. 소수는 USDC 6자리까지 허용한다. summary에는 숫자로 바꾼 값을 fmt 천 단위로 쓴다. 상한은 없다. | Display Name을 먼저 검사해 비면 "Fill the required fields"를, 다음으로 Min Deposit이 D43 기준(소수 7자리 이상 포함)에 어긋나면 "Enter a positive amount"를 토스트로 하나만 보인다(D10 첫 사유만). (테스트 판단: Claude) |
| Q2 | 주소 칸 도움말 "Examples: 0x9b2d… passes · 0x22ff… allocates to an unregistered market and fails · 0x33aa… has no DAP vault gate set and fails. The first 6 characters are enough."를 1단계에서도 그대로 보일까요? 1단계에는 자동 확인이 없어 0x22ff…와 0x33aa…도 제출할 수 있으므로 "fails"가 실제 동작과 다릅니다. | (c) 2단계 검증 결과를 설명하는 도움말은 1단계에서 없앤다. (공통 결정 D38, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q3 | 배너의 "Share gates (receive · send):" 뒤에 무엇을 보일지 정해 주세요. 프로토타입은 `gname(vg)`를 쓰는데 정의가 공통 문서에 없습니다. 예: `gates`에서 `addr`가 `vg`와 같은 게이트의 `name`(EX1이면 "DAP Vault Gate 01")을 보이고, 등록 게이트가 아니면 주소를 그대로 보이는지. (메모: 공통 문서 8절로 정해짐. `gname`, `gateOf` 정의를 AC8, EX1, EX2, 5장 `gates` 행에 옮겼다) | 문서대로: 공통 문서 8장 gname, gateOf 정의(AC8, EX1, EX2, 5장 gates 행에 반영). (테스트 판단: Claude) |
| Q4 | 모달 칸의 초기값을 정해 주세요. 프로토타입은 주소 "0x9b2d…c7e1", Display Name "Hanwha Earn Vault III", Min Deposit 10000을 미리 넣어 두었고 1단계 화면 덤프에도 주소 초기값이 있습니다. 레포 지침은 화면 코드에 데이터 값을 직접 적지 않게 합니다. 빈 칸으로 시작할지, 초기값을 둔다면 어디에서 가져올지(예: Min Deposit을 `globals.minLend`에서) 정해 주세요. | (가) 빈 칸으로 연다. 데이터에 기본값이 있는 칸은 (다) 데이터 값을 넣는다(예: Min Deposit은 globals.minLend). (공통 결정 D22, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q5 | 읽기에 성공한 뒤 주소 칸을 고치고 [Read from chain]을 다시 누르지 않으면 어떻게 할까요? 프로토타입은 이전에 읽은 주소로 요청을 만듭니다. 이전 읽기 결과를 지우고 제출을 비활성으로 돌릴지 정해 주세요. | (나) 입력을 고치면 읽은 결과를 지우고 제출을 비활성으로 돌린다. (공통 결정 D51, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q6 | 이미 등록된 볼트(`vaults`의 `addr`와 같은 주소)이거나 같은 주소의 `vault_register` 요청이 In Review일 때 등록을 막을까요? 막는다면 어느 시점(읽기, 제출)에 어떤 문구로 막을지 정해 주세요. 프로토타입은 막지 않습니다. | (a) 막지 않고 승인자가 확인한다(프로토타입). (공통 결정 D20, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q7 | 볼트 등록 요청을 올릴 수 있는 역할을 정해 주세요. 1단계 화면은 역할 `ops`로 그려졌고 공통 문서는 `ops`를 requester로 적었지만, 프로토타입은 역할과 관계없이 제출할 수 있습니다. `appr`, `co`가 모달을 열거나 제출할 때 막을지, 막는다면 버튼을 숨길지(EARN-001과 맞춤) 비활성으로 둘지 정해 주세요. | (가) 모든 Admin 역할(ops, appr, co)에 허용한다(프로토타입). (공통 결정 D8, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q8 | 요청과 감사 기록의 `at` 값을 정해 주세요. 공통 문서 8장의 `newReq`, `audit`은 `now()`를 쓰지만 정의가 없고, 공통 문서 3장은 현재 시각 함수를 FND-001 범위로 들지 않습니다. 기준 시계(실제 시계, `SAMPLE.today` 기준), 형식(기존 요청과 같은 "MM-DD HH:mm", ISO 문자열 등), 시간대(UTC, 사용자 지역)를 정하거나 FND-001이 정한다고 답해 주세요. (메모: 공통 문서 8절로 정해짐. `now()` 정의를 AC18, AC21, EX8, 5장 `at` 행에 옮겼다) | 문서대로: 공통 문서 8장 now() 정의(AC18, AC21, EX8, 5장 at 행에 반영). (테스트 판단: Claude) |
| Q9 | APR-002의 승인 반영 뒤 Vault 목록에 생기는 볼트의 각 필드를 정해 주세요. `vaults` 행에는 `id`, `name`, `curator`, `addr`, `tvl`, `avail`, `apy`, `min`, `dapN`, `newDep`, `exposed`, `status`, `alloc` 등이 있는데 `payload`에는 `addr`, `vg`, `name`, `min`, `expose`만 있습니다. `curator`, `alloc`(현재 `CHAIN`의 `alloc`은 문자열, `vaults`의 `alloc`은 [이름, 비중, 한도] 배열)을 `payload`에 더할지, APR-002가 승인 시점에 `CHAIN`을 다시 읽을지, `id` 채번과 `newDep`, `status`, `tvl` 등의 초기값을 정해 주세요. | payload에 curator·alloc을 더한다. id는 기존 볼트 id의 다음 번호(VLT-xxx)로 채번하고, newDep true, status Active, tvl 0으로 시작한다. (공통 결정 D66, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q10 | 개발 요구사항 P1 "Vault Gate 4항목 자동 동기화 … MKT-04 · EARN-M1"과 결정 대기 항목 "볼트 게이트 제외 기준 · 볼트 게이트 적용 범위(4종 중)"가 이 모달에 닿나요? 닿는다면 배너의 "Share gates (receive · send)" 표시나 `payload.vg`가 어떻게 달라지는지 정해 주세요. 닿지 않으면 게이트 관리 스펙(MKT-004, MKT-006) 쪽이라고 답해 주세요. — D3에서 정한 부분(볼트 게이트 제외 기준 및 적용 범위): (가) 결정 전까지 현재 예시 데이터·프로토타입 값과 문구로 1단계를 개발한다. | 닿지 않는다. 게이트 동기화와 제외 기준은 게이트 관리 스펙(MKT-004, MKT-006) 쪽이고, 이 모달은 CHAIN의 vg를 지금처럼 배너에 보이고 payload.vg로 넘긴다(D3). (테스트 판단: Claude) |
| Q11 | Min Deposit 칸의 라벨 문구를 정해 주세요. 화면 설명 C는 "Min Deposit *", 프로토타입은 "Min Deposit (USDC)"입니다. 기획 문서는 둘이 다르면 화면 설명을 우선하라고 합니다. | 범위(그 요소가 1단계에 있는지)는 공통 문서 2장(1단계 화면에 없는 요소는 2단계)을 따른다. 1단계에 있는 요소의 동작·값이 본문과 프로토타입에서 다르면 본문을 따른다. (공통 결정 D1, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q12 | 비활성 [Submit for approval]의 표현을 정해 주세요. `disabled` 속성(프로토타입과 같음, 탭 순서에서 빠짐)인가요, `aria-disabled="true"`와 클릭 무시(포커스는 감)인가요? | (가) disabled 속성. 비활성 이유가 있으면 옆에 짧은 글자(예: Pending)를 함께 보여 색만으로 구분하지 않는다. (공통 결정 D6, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q13 | 모달의 키보드 동작을 정해 주세요. 주소 칸에서 Enter를 누르면 [Read from chain]을 실행할지, Display Name·Min Deposit 칸에서 Enter를 누르면 제출할지(제출한다면 한글 조합 중 Enter는 무시할지), Escape와 바깥(오버레이) 클릭으로 닫을지(닫는다면 AC2와 같은 결과), 열 때 첫 포커스와 닫은 뒤 포커스 위치를 정해 주세요. FND-001의 모달 틀을 따른다고 답할 수도 있습니다. | FND-001 공통 모달 부품을 따른다. Esc로 닫고(Cancel과 같은 결과) 바깥 클릭으로는 닫지 않는다. 열 때 첫 입력 칸(없으면 첫 버튼)에 포커스, Tab 포커스는 모달 안에 가두고, 닫으면 연 버튼으로 포커스를 돌린다. 입력 칸 Enter는 아무 동작 없음, IME 조합 중 Enter는 무시한다. (공통 결정 D5, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q14 | 읽기 성공 뒤 Display Name, Min Deposit, Expose on approval을 입력하고 [Read from chain]을 다시 누르면(성공→성공, 성공→실패→성공) 입력값을 유지할까요, 초기값(Q4)으로 되돌릴까요? 프로토타입은 다시 그릴 때마다 초기값으로 되돌립니다. | (가) 입력값을 유지한다. (공통 결정 D36, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q15 | Display Name의 최대 길이(없음, N자에서 거절, N자에서 입력 막음), 공백으로 보는 문자의 범위(전각 공백, 폭 없는 문자 U+200B 등), 기존 볼트(`vaults`의 `name`)나 In Review `vault_register` 요청의 `target`과 같은 이름을 허용할지 정해 주세요. 막는다면 시점과 문구도 정해 주세요. — D9에서 정한 부분(최대 길이 부분): 상한 500자(JS length), 입력 칸 maxlength로 더 입력하지 못하게 막는다. 줄바꿈은 공백 하나로 바꿔 저장한다. — D11에서 정한 부분(공백 범위 부분): (나) 앞뒤 공백을 지우고 저장하며 공백만이면 빈 값으로 본다. 공백 범위는 JS trim() 기준, 가운데 공백은 그대로 둔다. — D41에서 정한 부분(같은 이름 허용 부분): (a) 허용하고 승인자가 확인한다(프로토타입). | 남은 부분 없음: 500자 maxlength(D9), trim() 기준 공백(D11), 같은 이름 허용(D41). 폭 없는 문자(U+200B)는 trim()이 지우지 않으므로 그대로 받는다. (테스트 판단: Claude) |
| Q16 | 만든 요청, 감사 기록, `seq.req`가 새로 고침이나 메뉴 이동 뒤에도 남아야 하나요? 열려 있던 모달은 메뉴 이동 시 닫나요? FND-001이 정한다고 답할 수도 있습니다. | (가) 메모리에만 둔다(새로 고침하면 예시 데이터 초기값). 열린 모달은 새로 고침·화면 주소 변경 때 닫는다. (공통 결정 D7, 테스트 판단: Claude, 루피 위임 2026-12-16) |
