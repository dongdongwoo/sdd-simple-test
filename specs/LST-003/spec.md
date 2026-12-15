# LST-003: Lending Settings › 승인 담보 추가 · 제거

- 상태: 초안
- 기획 문서: docs/planning/lst-collateral-add-remove.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 9개, AC 24개, 예시 12행, 미결 질문 10개
- 추정 항목: 없음
- 기획 문서 안에서 서로 다른 곳:
  - 화면 설명 §7.2는 "제외 시 그 담보 마켓 New Borrow Blocked ON"이라고 해 그 담보의 모든 마켓을 가리키는데, 프로토타입(`rmCollat`)은 저장 상태가 `Active`인 마켓만 센다. 어느 쪽도 고르지 않고 Q8에 올렸다. 영향 마켓 수 배너는 두 쪽이 모두 가진 요소라 프로토타입의 계산 규칙으로 AC14에 적고, Q8 답에 따라 고친다.
  - 범위 목록은 "영향받는 Active 마켓 표시"라고 하는데 프로토타입은 마켓 수만 보인다. 마켓 이름 목록을 보일지 Q8에 함께 올렸다.
  - 예시 데이터의 변경 이력(`setHist`) 문구 "Add tAAPL · DAP issued"는 이 기능의 요청 요약 형식("Add <담보> · <Issuer type> · <Max>/<Alert 1>/<Alert 2>")과 다르다. 승인 뒤 이력 문구를 Q10에 올렸다.
- 범위에서 뺀 것:
  - [Request change] 모달의 탭 4개, 수수료 · 최소 금액 · 대출 한도 저장 검증과 영향 미리보기: LST-002의 범위다(LTV 단계 변경 포함). 대출 한도는 공통 문서 2장에 따라 2단계다.
  - Lending Settings 화면의 조회 요소(승인 담보 표, Fees, Minimums, Change history, 승인 대기 배너)와 [+ Add collateral] 버튼 · 행의 [Remove]의 위치: LST-001의 범위다(공통 문서 3장 "스펙 사이의 경계").
  - 승인 · 반려 처리, 승인 확인 항목, 승인 후 반영 동작(`applyReq`): APR-002의 범위다. 이 스펙은 반영 뒤 이 화면에 나타나야 하는 변화만 R9에 적는다.
  - 화면 틀, 모달 · 토스트 · 입력 칸 같은 공통 부품, 현재 시각 함수, 감사 기록 함수: FND-001의 범위다.
  - 정책 "확인 필요 · 결정 대기" 중 고객 고지 기간 · 반올림, FSRA Q4 · GIRA 정합, 대출 한도 도입, Lender Fee 차감 방식: 이 기능의 동작과 관계가 없다.

## 1. 목적

Ops가 Lending Settings 화면에서 승인 담보를 추가하거나 제거하는 승인 요청(`collat_add`, `collat_remove`)을 만들 수 있게 한다. 요청은 Compliance Officer 승인을 거쳐 반영된다.

## 2. 범위

### 포함

- [+ Add collateral]을 누르면 열리는 "Add collateral" 모달: 입력 칸, LTV 단계 순서 검사, `collat_add` 승인 요청 생성
- 승인 담보 행의 [Remove]를 누르면 열리는 "Remove <담보>" 모달: 영향받는 마켓 수 배너, 사유 입력, `collat_remove` 승인 요청 생성
- 요청 생성 시 감사 기록과 안내 토스트
- APR-002의 승인 반영 뒤 이 화면에 나타나야 하는 변화(담보 행 추가, 영향 마켓의 New Borrow Blocked)

### 제외

- 승인 · 반려와 승인 후 반영 처리 자체(APR-002)
- LTV 단계 변경과 [Request change] 모달(LST-002)
- Lending Settings 화면 조회 요소와 버튼 배치(LST-001)
- 2단계 요소(공통 문서 2장)
- 실제 백엔드 · 체인 연동(공통 문서 7장)

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | [+ Add collateral]로 "Add collateral" 모달이 열리고, 담보 정보 입력 칸 7개와 Cancel · Submit for approval 버튼을 보인다 | [기획] 프로토타입 `addCollat` · 이번 범위 "[+ Add collateral] 모달: 입력 항목" |
| R2 | Add collateral 제출 시 LTV 단계가 Max Borrow LTV < Alert 1 LTV < Alert 2 LTV가 아니면 요청을 만들지 않고 안내한다 | [기획] 프로토타입 `addCollat` "Steps must increase" |
| R3 | Add collateral 제출이 검사를 통과하면 `collat_add` 승인 요청을 만들고, 감사 기록을 남기고, 토스트를 보이고, 모달을 닫는다 | [기획] 화면 설명 §7.2 "추가 · 제외 = 요청 → 승인" · 프로토타입 `addCollat` · 공통 문서 8장 `newReq` |
| R4 | Add collateral 모달의 Cancel과 ✕는 요청 없이 모달을 닫는다 | [기획] 프로토타입 `addCollat` `closeM()` |
| R5 | 행의 [Remove]로 "Remove <담보>" 모달이 열리고, 승인 시 New Borrow Blocked로 바뀌는 마켓 수를 경고 배너로 보이며, 사유 입력 칸과 Cancel · Submit for approval 버튼을 보인다 | [기획] 이번 범위 "[Remove] 모달: 영향받는 Active 마켓 표시, 사유" · 프로토타입 `rmCollat` |
| R6 | Remove 제출 시 사유가 비었거나 공백뿐이면 요청을 만들지 않고 안내한다 | [기획] 프로토타입 `rmCollat` "Enter a reason" |
| R7 | Remove 제출이 검사를 통과하면 `collat_remove` 승인 요청을 만들고, 감사 기록을 남기고, 토스트를 보이고, 모달을 닫는다 | [기획] 화면 설명 §7.2 · 프로토타입 `rmCollat` · 공통 문서 8장 `newReq` |
| R8 | Remove 모달의 Cancel과 ✕는 요청 없이 모달을 닫는다 | [기획] 프로토타입 `rmCollat` `closeM()` |
| R9 | APR-002의 승인 반영 뒤, 추가 요청은 승인 담보 행을 하나 늘리고, 제거 요청은 그 담보의 영향 마켓을 New Borrow Blocked로 바꾸되 기존 포지션은 그대로 둔다. 반려된 요청은 아무것도 바꾸지 않는다 | [기획] 화면 설명 §7.2 "제외 시 그 담보 마켓 New Borrow Blocked ON · 기존 포지션 유지" · 공통 문서 3장 "반영 결과로 자기 화면에 나타나야 하는 변화" |

## 4. 수용 기준 (AC)

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | Lending Settings 화면 | [+ Add collateral]을 누른다 | 제목 "Add collateral"과 닫기 버튼 ✕, 아래 버튼 줄에 "Cancel"과 "Submit for approval"이 있는 모달이 열린다 | [기획] 프로토타입 `addCollat` |
| AC2 | R1 | Add collateral 모달이 열려 있다 | 입력 칸을 확인한다 | 다음 순서의 입력 칸이 있다: Collateral(텍스트, id `ca`), Issuer type(선택 상자, id `ct`), Issuer(텍스트, id `ci`), Oracle(텍스트, id `co`), Max Borrow LTV %(숫자, id `cm`), Alert 1 LTV %(숫자, id `c1`), Alert 2 LTV %(숫자, id `c2`). Issuer를 뺀 6개에 필수 표시가 있고 Issuer에는 없다 | [기획] 프로토타입 `addCollat` `fld(...,{req:1})` |
| AC3 | R1 | Add collateral 모달이 열려 있다 | Issuer type 선택 상자의 선택지를 확인한다 | 선택지는 "DAP-issued", "External" 두 개이고 이 순서다 | [기획] 프로토타입 `sel("ct",["DAP-issued","External"],...)` |
| AC4 | R2 | 세 LTV 값이 Max < Alert 1 < Alert 2를 만족하지 않는다(같은 값 포함) | Submit for approval을 누른다 | 토스트 "Steps must increase: Max < Alert 1 < Alert 2"가 보이고, 요청 목록 · 감사 기록 · 요청 번호가 바뀌지 않으며, 모달은 입력값을 유지한 채 열려 있다 | [기획] 프로토타입 `if(!(p.max<p.a1&&p.a1<p.a2)){toast(...);return}` |
| AC5 | R2 | LTV 입력값 | 순서를 비교한다 | 입력 문자열이 아니라 숫자 값으로 비교한다 | [기획] 프로토타입 `+$('#cm').value` |
| AC6 | R3 | 순서 검사를 통과한 입력 | Submit for approval을 누른다 | 요청 목록 맨 앞에 요청 1건이 더해진다. `type`은 `collat_add`, `target`은 Collateral 입력값, `by`는 현재 역할 키, `at`은 공통 문서 8장 `now()` 형식("MM-DD HH:MM")의 현재 시각, `status`는 "In Review"다 | [기획] 프로토타입 `newReq('collat_add',p.a,...)` · 공통 문서 8장 `newReq` |
| AC7 | R3, R7 | 요청 번호 `seq.req`가 n | 요청 1건을 만든다 | 새 요청의 `id`는 "REQ-L-"에 n을 네 자리로 0을 채워 붙인 값이고, `seq.req`는 n+1이 된다 | [기획] 공통 문서 8장 `newReq` |
| AC8 | R3 | 순서 검사를 통과한 입력 | 요청을 만든다 | `summary`는 "Add <Collateral> · <Issuer type> · <Max>/<Alert 1>/<Alert 2>"이고, LTV 세 값은 숫자로 바꾼 값을 그대로 적는다 | [기획] 프로토타입 `'Add '+p.a+' · '+p.type+' · '+p.max+'/'+p.a1+'/'+p.a2` |
| AC9 | R3 | 순서 검사를 통과한 입력 | 요청을 만든다 | `payload`는 `{a, type, issuer, oracle, max, a1, a2}`이고, `a` · `type` · `issuer` · `oracle`은 입력 문자열, `max` · `a1` · `a2`는 숫자다 | [기획] 프로토타입 `const p={a:...,max:+...}` |
| AC10 | R3, R7 | 요청을 만든다 | 감사 기록을 확인한다 | 감사 기록 맨 앞에 1건이 더해진다. `who`는 현재 역할의 이름, `role`은 현재 역할의 표시 이름, `action`은 "Request created · " 뒤에 요청 유형의 표시 이름(`RT[type].label`), `target`은 요청의 `target`, `reason`은 요청의 `summary`다 | [기획] 공통 문서 8장 `newReq` · `audit` |
| AC11 | R3, R7 | 요청을 만든다 | 화면을 확인한다 | 토스트 "<요청 id> created — waiting in Approvals › Lending"이 보이고 모달이 닫힌다 | [기획] 공통 문서 8장 `newReq` · 프로토타입 `closeM()` |
| AC12 | R4 | Add collateral 모달에 값을 입력했다 | Cancel 또는 ✕를 누른다 | 모달이 닫히고 요청 목록 · 감사 기록 · 요청 번호가 바뀌지 않는다 | [기획] 프로토타입 `addCollat` |
| AC13 | R5 | 승인 담보 행 | 그 행의 [Remove]를 누른다 | 제목 "Remove <담보 이름>"과 닫기 버튼 ✕, 아래 버튼 줄에 "Cancel"과 "Submit for approval"이 있는 모달이 열린다 | [기획] 프로토타입 `rmCollat` |
| AC14 | R5 | Remove 모달이 열려 있다 | 배너를 확인한다 | 경고 배너 "On approval, <n> market(s) using <담보> switch to New Borrow Blocked. Existing positions stay."가 보인다. n은 마켓 데이터 중 `col`이 그 담보이고 저장된 `status`가 "Active"인 마켓 수다. `blocked`, `exposed`, 만기 경과 여부는 n에 영향이 없다 | [기획] 프로토타입 `S.markets.filter(m=>m.col===a&&m.status==="Active")` |
| AC15 | R5 | Remove 모달이 열려 있다 | 입력 칸을 확인한다 | 필수 표시가 있는 여러 줄 입력 칸 "Reason"(id `cr`)이 하나 있다 | [기획] 프로토타입 `fld("Reason",'<textarea id="cr">',{req:1})` |
| AC16 | R6 | Reason이 비었거나 공백 문자뿐이다 | Submit for approval을 누른다 | 토스트 "Enter a reason"이 보이고, 요청 목록 · 감사 기록 · 요청 번호가 바뀌지 않으며, 모달은 열려 있다 | [기획] 프로토타입 `if(!$('#cr').value.trim()){toast('Enter a reason');return}` |
| AC17 | R7 | Reason에 공백 아닌 글자가 있다 | Submit for approval을 누른다 | 요청 목록 맨 앞에 요청 1건이 더해진다. `type`은 `collat_remove`, `target`은 담보 이름, `payload`는 `{a: 담보 이름}`, `by`는 현재 역할 키, `at`은 `now()` 형식의 현재 시각, `status`는 "In Review"다 | [기획] 프로토타입 `newReq('collat_remove','${a}',...,{a:'${a}'})` |
| AC18 | R7 | Reason에 공백 아닌 글자가 있다 | 요청을 만든다 | `summary`는 "Remove <담보> · " 뒤에 Reason 입력값을 앞뒤 공백을 지우지 않고 그대로 붙인 값이다 | [기획] 프로토타입 `'Remove ${a} · '+$('#cr').value` |
| AC19 | R8 | Remove 모달에 사유를 입력했다 | Cancel 또는 ✕를 누른다 | 모달이 닫히고 요청 목록 · 감사 기록 · 요청 번호가 바뀌지 않는다 | [기획] 프로토타입 `rmCollat` |
| AC20 | R1, R5 | 입력값이나 데이터 값에 `<`, `>`, `&`, `"`, `'`가 있다 | 모달, 토스트를 그린다 | 값이 HTML로 해석되지 않고 글자 그대로 보인다 | [코드] CLAUDE.md "화면 규칙" `esc()` · web/lib/format.js |
| AC21 | R9 | `collat_add` 요청이 있다 | APR-002에서 승인되어 반영된다 | 승인 담보 표에 그 요청의 `payload.a`를 Collateral로 하는 행이 하나 생기고, Issuer type · Max Borrow LTV · Alert 1 LTV · Alert 2 LTV 칸이 `payload`의 `type` · `max` · `a1` · `a2`와 같다 | [기획] 화면 설명 §7.2 "행 = DAP 승인 담보 · 추가 = 요청 → 승인" |
| AC22 | R9 | `collat_remove` 요청이 있다 | APR-002에서 승인되어 반영된다 | AC14의 n에 든 마켓마다 New Borrow Blocked가 ON(`blocked` = true)이 된다 | [기획] 화면 설명 §7.2 "제외 시 그 담보 마켓 New Borrow Blocked ON" |
| AC23 | R9 | `collat_remove` 요청이 있다 | APR-002에서 승인되어 반영된다 | 그 담보 마켓의 포지션은 `status` · `qty` · `debt`가 반영 전과 같다 | [기획] 화면 설명 §7.2 "기존 포지션 유지" |
| AC24 | R9 | `collat_add` 또는 `collat_remove` 요청이 있다 | APR-002에서 반려된다 | 승인 담보 데이터와 마켓 데이터가 요청 전과 같다 | [기획] 화면 설명 §7.2 "추가 · 제외 = 요청 → 승인" |

### 4.1 예시

모든 예시의 시작 상태는 예시 데이터 `web/data/sample.js`의 초기값이고(`seq.req` = 13, 요청 1건 REQ-L-0012), 현재 역할은 `ops`(Ops Lee)다.

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | Add: Collateral "APLD", Issuer type "External", Issuer "Ondo", Oracle "Chainlink · 0x88a1…", Max 35, Alert 1 40, Alert 2 45 → Submit | 요청 REQ-L-0013 생성. `type` `collat_add`, `target` "APLD", `summary` "Add APLD · External · 35/40/45", `payload` `{a:"APLD", type:"External", issuer:"Ondo", oracle:"Chainlink · 0x88a1…", max:35, a1:40, a2:45}`, `by` "ops", `status` "In Review". 요청 목록은 2건이고 첫 행이 REQ-L-0013. `seq.req` = 14 | AC6, AC7, AC8, AC9 |
| EX2 | EX1과 같다 | 감사 기록 1건: `who` "Ops Lee", `role` "Ops · requester", `action` "Request created · Approved collateral add", `target` "APLD", `reason` "Add APLD · External · 35/40/45". 토스트 "REQ-L-0013 created — waiting in Approvals › Lending". 모달이 닫힌다 | AC10, AC11 |
| EX3 | Add: EX1에서 Max 40, Alert 1 40, Alert 2 45 → Submit | 토스트 "Steps must increase: Max < Alert 1 < Alert 2". 요청 목록 1건 그대로, `seq.req` = 13, 감사 기록 0건, 모달 열림 | AC4 |
| EX4 | Add: EX1에서 Max 35, Alert 1 45, Alert 2 40 → Submit | EX3과 같다 | AC4 |
| EX5 | Add: EX1에서 Max 9, Alert 1 10, Alert 2 45 → Submit | 순서 검사 통과(문자열 비교였다면 "9" > "10"으로 실패). 요청 REQ-L-0013의 `summary` "Add APLD · External · 9/10/45" | AC5, AC8 |
| EX6 | Add: Collateral "XYZ", Issuer type "DAP-issued", Issuer 빈칸, Oracle "Chainlink NAV", Max 40, Alert 1 45, Alert 2 50 → Submit | 요청 REQ-L-0013, `summary` "Add XYZ · DAP-issued · 40/45/50", `payload.issuer` "" | AC8, AC9 |
| EX7 | ACRED 행 [Remove] | 제목 "Remove ACRED", 배너 "On approval, 4 market(s) using ACRED switch to New Borrow Blocked. Existing positions stay." (MKT-1031, MKT-1120, MKT-1209, MKT-0309A. Unregistered인 MKT-0909, MKT-0612는 세지 않는다. 만기가 지난 MKT-1031도 센다) | AC13, AC14 |
| EX8 | BUIDL 행 [Remove] | 배너 "On approval, 1 market(s) using BUIDL switch to New Borrow Blocked. Existing positions stay." (MKT-0309B, 이미 `blocked` = true여도 센다) | AC14 |
| EX9 | tAAPL 행 [Remove] | 배너 "On approval, 1 market(s) using tAAPL switch to New Borrow Blocked. Existing positions stay." (MKT-T1231) | AC14 |
| EX10 | ACRED Remove, Reason "   " → Submit | 토스트 "Enter a reason". 요청 목록 1건 그대로, `seq.req` = 13, 모달 열림 | AC16 |
| EX11 | BUIDL Remove, Reason "Issuer terms ended" → Submit | 요청 REQ-L-0013. `type` `collat_remove`, `target` "BUIDL", `summary` "Remove BUIDL · Issuer terms ended", `payload` `{a:"BUIDL"}`. 감사 기록 `action` "Request created · Approved collateral remove", `target` "BUIDL". 토스트 "REQ-L-0013 created — waiting in Approvals › Lending" | AC7, AC10, AC11, AC17, AC18 |
| EX12 | EX1 제출 뒤 이어서 BUIDL Remove, Reason " x " → Submit | 두 번째 요청 REQ-L-0014, `summary` "Remove BUIDL ·  x " (입력 그대로). 요청 목록 순서는 REQ-L-0014, REQ-L-0013, REQ-L-0012. `seq.req` = 15 | AC6, AC7, AC17, AC18 |

## 5. 인터페이스·데이터 변경

예시 데이터에 새 필드를 더하지 않는다. 이 기능이 만들고 다른 스펙(APR-001, APR-002)이 읽는 데이터 형식은 아래와 같다.

요청 한 건(`requests`의 원소, 공통 문서 6장 형식)

| 필드 | `collat_add` | `collat_remove` |
|---|---|---|
| `id` | "REQ-L-" + `seq.req` 네 자리 | 같다 |
| `type` | `collat_add` | `collat_remove` |
| `target` | 담보 이름(Collateral 입력값) | 담보 이름 |
| `summary` | "Add <a> · <type> · <max>/<a1>/<a2>" | "Remove <a> · <Reason 입력값>" |
| `payload` | `{a, type, issuer, oracle, max, a1, a2}` (`max` · `a1` · `a2`는 숫자 %) | `{a}` |
| `by` | 현재 역할 키 | 같다 |
| `at` | `now()` 형식 "MM-DD HH:MM" | 같다 |
| `status` | "In Review" | 같다 |

- `collat_add`의 `payload` 필드 이름은 승인 담보 데이터 `collat`의 필드 이름과 같다(`a`, `type`, `issuer`, `oracle`, `max`, `a1`, `a2`).
- 감사 기록 한 건(`audit`의 원소): `{at, who, role, action, target, reason}`. 형식은 공통 문서 8장 `audit`이며 FND-001이 제공한다.
- 화면 컨트롤의 고정 id: Add 모달 `ca`, `ct`, `ci`, `co`, `cm`, `c1`, `c2`. Remove 모달 `cr`.
- 요청 유형의 표시 이름, 승인 역할(`co`), 승인 확인 항목은 `web/data/sample.js`의 `RT`를 쓴다.

### 5.1 입력 계약

- 보장하는 곳:
  - 화면 데이터(`collat`, `markets`, `requests`, `seq`): 앞단에서 검증한다. `web/data/sample.js`가 공통 문서 7장의 형식으로 제공하며, 이 기능은 형식이 맞는 데이터만 받는다고 본다.
  - 모달 입력값: 이 기능이 처리한다. 사용자가 무엇을 입력하든 예외를 내지 않는다. 검사 규칙은 AC4 · AC16이고, 그 밖의 입력 검사(빈 필수 칸, 숫자 범위)는 Q1의 답으로 확정한다.
- 실제로 들어올 수 있는 형식 이탈:
  - 그 담보를 쓰는 `Active` 마켓이 없다(n = 0).
  - DAP-issued 담보의 `issuer`가 빈 문자열이다.
  - `collat` 원소에 `feed`가 없다(주식 피드가 아닌 담보).

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 | 근거 |
|---|---|---|
| LTV 세 값의 순서가 맞지 않음(같은 값 포함) | AC4. 요청을 만들지 않고 토스트로 안내, 모달 유지 | [기획] 프로토타입 `addCollat` |
| Reason이 비었거나 공백뿐 | AC16. 요청을 만들지 않고 토스트로 안내, 모달 유지 | [기획] 프로토타입 `rmCollat` |
| 필수 칸(Collateral, Oracle, LTV)이 비었거나 LTV가 0 이하 · 100 초과 · 소수 | Q1 답변으로 확정한다 | [기획] 프로토타입 `addCollat` 필수 표시만 있고 검사 없음 |
| 이미 승인 담보에 있는 이름, 또는 검토 중인 `collat_add`와 같은 이름으로 추가 | Q5 답변으로 확정한다 | [기획] 프로토타입 `addCollat` 중복 검사 없음 |
| 같은 담보에 검토 중인 요청(`collat_remove`, 또는 LTV 단계 `settings`)이 있는 상태에서 Remove | Q6 답변으로 확정한다 | [기획] 화면 설명 §7.1 "대기 중인 항목만 잠금" |
| 그 담보의 `Active` 마켓이 없음 | 배너의 n은 0이다. 제출은 AC16 · AC17 규칙대로 한다 | [기획] 프로토타입 `rmCollat` `ms.length` |
| Submit for approval을 연달아 누름 | 첫 제출에서 요청을 만들고 모달이 닫히므로(AC11) 같은 모달로 요청이 두 번 생기지 않는다 | [기획] 프로토타입 `newReq(...);closeM()` |
| 요청을 만들 권한이 없는 역할 | Q7 답변으로 확정한다 | [기획] 공통 문서 4장 "역할" |
| 외부 호출 실패 | 이 레포에는 백엔드 · 체인 호출이 없다. 요청 생성은 화면 상태 안에서 끝난다 | [기획] 공통 문서 7장 "실제 체인 조회와 백엔드 연동은 이번 범위 밖" |
| 입력값에 HTML 특수 문자 | AC20. 글자 그대로 보인다 | [코드] CLAUDE.md "화면 규칙" |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | Add collateral 입력 검사 범위를 정해 주세요. 프로토타입은 LTV 순서만 검사하고, 필수 표시가 있는 칸이 비어도 요청을 만듭니다(빈 LTV 칸은 0으로 바뀌어 Max 0 · Alert 1 40 · Alert 2 45 같은 값이 통과). (1) 필수 칸이 비면 거절하는지와 안내 문구 (2) LTV 허용 범위(예: 0 초과 100 미만)와 소수 허용 여부 (3) 앞뒤 공백을 지우는지 |  |
| Q2 | Add collateral 모달을 열 때 입력 칸의 초기값을 빈칸으로 둘지, 프로토타입 값(APLD · External · Ondo · "Chainlink · 0x88a1…" · 35 · 40 · 45)으로 채울지 정해 주세요. Issuer type의 초기 선택값(프로토타입은 External)도 함께 정해 주세요 |  |
| Q3 | Issuer 칸 규칙을 정해 주세요. 화면 설명은 "외부 발행(발행사)"라고 하지만 프로토타입은 Issuer를 필수로 두지 않습니다. (1) External일 때 필수인지 (2) DAP-issued일 때 칸을 비활성으로 두거나 값을 비우는지 |  |
| Q4 | Oracle 입력 방식과 피드 종류를 정해 주세요. 프로토타입은 자유 입력 한 칸이고, 승인 담보 데이터의 `feed`("24/5" 주식 피드 여부)를 받지 않습니다. `feed`는 오라클 지연 판정(공통 문서 8장 `is245`)에 쓰입니다. 추가 모달에서 피드 종류를 받아야 하는지, 받는다면 선택지는 무엇인지 |  |
| Q5 | 이미 승인 담보에 있는 이름(예: ACRED)이나 검토 중인 `collat_add`와 같은 이름으로 추가 요청을 올리면 거절하는지 정해 주세요. 거절한다면 안내 문구와, 이름 비교에서 대소문자를 구분하는지 |  |
| Q6 | 같은 담보에 검토 중인 요청이 있을 때 [Remove]를 잠그는지 정해 주세요. 화면 설명 §7.1은 "대기 중인 항목만 잠금"이라고 합니다. (1) 검토 중인 `collat_remove`가 있는 담보 (2) 그 담보의 LTV 단계 `settings` 요청(예: REQ-L-0012 "ACRED LTV steps")이 검토 중인 담보. 잠근다면 버튼을 숨기는지 비활성으로 두는지 |  |
| Q7 | [+ Add collateral]과 [Remove]로 요청을 만들 수 있는 역할을 정해 주세요. 기획서의 LST-01 화면은 `ops` 역할로만 그려져 있습니다. `appr`, `co` 역할에서 버튼을 숨기는지, 비활성으로 두는지, 그대로 두는지 |  |
| Q8 | 제거 시 영향 마켓의 범위를 정해 주세요. 화면 설명 §7.2는 "그 담보 마켓 New Borrow Blocked ON"이고, 프로토타입은 저장 상태가 Active인 마켓만 셉니다(만기가 지난 마켓, 이미 Blocked인 마켓 포함, Unregistered 마켓 제외). (1) 그 담보의 Unregistered 마켓(예: MKT-0909, MKT-0612)은 어떻게 하는지 (2) 만기가 지난 마켓과 이미 Blocked인 마켓을 수에 넣는지 (3) 범위 목록의 "영향받는 Active 마켓 표시"대로 마켓 이름 목록도 보이는지, 수만 보이는지 |  |
| Q9 | 제거 승인 반영 뒤 승인 담보 표의 그 담보 행을 지우는지, 상태를 바꿔(예: Removed) 남기는지 정해 주세요. 남긴다면 표시할 상태 문구 |  |
| Q10 | 승인 반영 뒤 Change history에 남길 행의 Item · Change · Applies from 문구를 정해 주세요. 예시 데이터의 추가 이력은 Item "Approved collateral", Change "Add tAAPL · DAP issued", Applies from "On approval"로 요청 요약 형식과 다릅니다. 제거 이력의 예시는 없습니다 |  |
