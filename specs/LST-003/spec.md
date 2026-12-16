# LST-003: Lending Settings › 승인 담보 추가 · 제거

- 상태: 승인
- 기획 문서: docs/planning/lst-collateral-add-remove.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 10개, AC 27개, 예시 15행, 미결 질문 13개(Q1~Q8, Q11~Q15. Q9 · Q10은 다른 스펙의 기획 문서로 정해져 지웠다)
- 추정 항목: 없음
- 기획 문서 안에서 서로 다른 곳:
  - 영향 마켓 범위: 화면 설명 §7.2는 "제외 시 그 담보 마켓 New Borrow Blocked ON"으로 그 담보의 모든 마켓을 가리키고, 범위 목록("영향받는 Active 마켓 표시"), 프로토타입 `rmCollat`, APR-002 기획 문서의 `applyReq`는 저장 상태가 `Active`인 마켓만 다룬다. 기획 문서 "범위" 끝 문단의 우선 규칙(화면 설명 우선)에 따라 AC14 · AC22 · EX7을 화면 설명 기준(그 담보의 모든 마켓)으로 적고, 확인을 Q8에 올렸다.
  - 범위 목록은 "영향받는 Active 마켓 표시"라고 하는데 프로토타입은 마켓 수만 보인다. 마켓 이름 목록을 보일지 Q8에 함께 올렸다.
  - 예시 데이터의 기존 변경 이력 행(REQ-L-0006, Change "Add tAAPL · DAP issued", Applies from "On approval")은 APR-002 기획 문서 `approveReq`가 남기는 형식(Change = 요청 `summary`, Applies from = "Max Borrow: takes after approval · Grade and alerts: after customer notice")과 다르다. 새 행은 `approveReq`를 따른다(AC26). 기존 초기 데이터는 이 기능이 바꾸지 않는다. Applies from 문구의 적합성은 APR-002가 다룰 일이다.
- 다른 스펙의 기획 문서로 정해져 본문으로 옮긴 것:
  - 이전 Q6(1) 검토 중인 `collat_remove`가 있는 담보의 [Remove]: LST-001 기획 문서 `vSettings`에서 Status가 "Removal pending"이 되고 [Remove]를 그리지 않는다(AC27).
  - 이전 Q9 제거 승인 뒤 담보 행: APR-002 기획 문서 `applyReq`에서 `status` = "Removed"로 남기고, LST-001 `vSettings`에서 Status "Removed"로 보이며 [Remove]가 없다(AC25).
  - 이전 Q10 승인 뒤 Change history: APR-002 기획 문서 `approveReq`(AC26).
  - 추가 승인 뒤 새 행의 위치 · `status` · 표시: APR-002 `applyReq`(맨 뒤에 `status` "Approved"), LST-001 `vSettings`(Issuer type 칸 = 유형 · 발행사, Markets 칸)(AC21, EX13).
- 범위에서 뺀 것:
  - [Request change] 모달의 탭 4개, 수수료 · 최소 금액 · 대출 한도 저장 검증과 영향 미리보기: LST-002의 범위다(LTV 단계 변경 포함). 대출 한도는 공통 문서 2장에 따라 2단계다.
  - Lending Settings 화면의 조회 요소(승인 담보 표의 칸 표시, Fees, Minimums, Change history, 승인 대기 배너)와 [+ Add collateral] 버튼 · 행의 [Remove]의 위치와 표시 조건: LST-001의 범위다(공통 문서 3장 "스펙 사이의 경계"). 이 스펙은 요청 모달과 요청 데이터(`payload`)까지 정하고, 승인 뒤 표에서 어떻게 보이는지는 LST-001의 정의를 인용만 한다.
  - 승인 · 반려 처리, 승인 확인 항목, 승인 후 반영 동작(`applyReq`), 변경 이력 기록(`approveReq`): APR-002의 범위다. 이 스펙은 반영 뒤 이 화면에 나타나야 하는 변화만 R9에 적는다.
  - 화면 틀, 모달 · 토스트 · 입력 칸 같은 공통 부품, 현재 시각 함수, 감사 기록 함수: FND-001의 범위다.
  - 정책 "확인 필요 · 결정 대기" 중 고객 고지 기간 · 반올림, FSRA Q4 · GIRA 정합, 대출 한도 도입, Lender Fee 차감 방식: 이 기능의 동작과 관계가 없다.
- 검토 반영(spec-review.md, spec-review-2.md):
  - 고친 것: AC7(다섯 자리 이상 번호), AC14 · AC22 · EX7(화면 설명 우선), AC20(토스트에는 입력값이 들어가지 않음), AC21(승인 뒤 데이터와 LST-001 표시), AC23(비교 필드를 좁히지 않음), 6절, 7절 Q1 · Q5 · Q6 · Q7 · Q8.
  - 더한 것: R10, AC25~AC27, EX13~EX15, Q11~Q15.
  - 사람 답변 점검: 없음(답변된 질문 없음).

## 1. 목적

Ops가 Lending Settings 화면에서 승인 담보를 추가하거나 제거하는 승인 요청(`collat_add`, `collat_remove`)을 만들 수 있게 한다. 요청은 Compliance Officer 승인을 거쳐 반영된다.

## 2. 범위

### 포함

- [+ Add collateral]을 누르면 열리는 "Add collateral" 모달: 입력 칸, LTV 단계 순서 검사, `collat_add` 승인 요청 생성
- 승인 담보 행의 [Remove]를 누르면 열리는 "Remove <담보>" 모달: 영향받는 마켓 수 배너, 사유 입력, `collat_remove` 승인 요청 생성
- 요청 생성 시 감사 기록과 안내 토스트
- APR-002의 승인 반영 뒤 이 화면에 나타나야 하는 변화(담보 행 추가, 제거된 담보의 상태, 영향 마켓의 New Borrow Blocked, 변경 이력 행). 표시 형식은 LST-001, 반영 동작은 APR-002의 정의를 따른다
- 검토 중인 제거 요청이 있는 담보에서 [Remove]가 없어 같은 담보의 제거 요청을 다시 만들 수 없는 것(표시 조건은 LST-001이 정한다)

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
| R9 | APR-002의 승인 반영 뒤, 추가 요청은 승인 담보 행을 하나 늘리고, 제거 요청은 그 담보를 Removed 상태로 남기고 그 담보의 영향 마켓을 New Borrow Blocked로 바꾸되 기존 포지션은 그대로 둔다. 두 요청 모두 Change history에 행을 남긴다. 반려된 요청은 아무것도 바꾸지 않는다 | [기획] 화면 설명 §7.2 "제외 시 그 담보 마켓 New Borrow Blocked ON · 기존 포지션 유지" · 공통 문서 3장 "반영 결과로 자기 화면에 나타나야 하는 변화" · APR-002 기획 문서 `applyReq` · `approveReq` |
| R10 | 검토 중인 `collat_remove`가 있는 담보 행과 Removed 담보 행에는 [Remove]가 없어 그 담보의 Remove 모달을 열 수 없다. 표시 조건은 LST-001이 정한다 | [기획] LST-001 기획 문서 `vSettings` `c.status==="Approved"&&!rp` · 화면 설명 §7.1 "대기 중인 항목만 잠금" |

## 4. 수용 기준 (AC)

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | Lending Settings 화면 | [+ Add collateral]을 누른다 | 제목 "Add collateral"과 닫기 버튼 ✕, 아래 버튼 줄에 "Cancel"과 "Submit for approval"이 있는 모달이 열린다 | [기획] 프로토타입 `addCollat` |
| AC2 | R1 | Add collateral 모달이 열려 있다 | 입력 칸을 확인한다 | 다음 순서의 입력 칸이 있다: Collateral(텍스트, id `ca`), Issuer type(선택 상자, id `ct`), Issuer(텍스트, id `ci`), Oracle(텍스트, id `co`), Max Borrow LTV %(숫자, id `cm`), Alert 1 LTV %(숫자, id `c1`), Alert 2 LTV %(숫자, id `c2`). Issuer를 뺀 6개에 필수 표시가 있고 Issuer에는 없다 | [기획] 프로토타입 `addCollat` `fld(...,{req:1})` |
| AC3 | R1 | Add collateral 모달이 열려 있다 | Issuer type 선택 상자의 선택지를 확인한다 | 선택지는 "DAP-issued", "External" 두 개이고 이 순서다 | [기획] 프로토타입 `sel("ct",["DAP-issued","External"],...)` |
| AC4 | R2 | 세 LTV 값이 Max < Alert 1 < Alert 2를 만족하지 않는다(같은 값 포함) | Submit for approval을 누른다 | 토스트 "Steps must increase: Max < Alert 1 < Alert 2"가 보이고, 요청 목록 · 감사 기록 · 요청 번호가 바뀌지 않으며, 모달은 입력값을 유지한 채 열려 있다 | [기획] 프로토타입 `if(!(p.max<p.a1&&p.a1<p.a2)){toast(...);return}` |
| AC5 | R2 | LTV 입력값 | 순서를 비교한다 | 입력 문자열이 아니라 숫자 값으로 비교한다 | [기획] 프로토타입 `+$('#cm').value` |
| AC6 | R3 | 순서 검사를 통과한 입력 | Submit for approval을 누른다 | 요청 목록 맨 앞에 요청 1건이 더해진다. `type`은 `collat_add`, `target`은 Collateral 입력값, `by`는 현재 역할 키, `at`은 공통 문서 8장 `now()` 형식("MM-DD HH:MM")의 현재 시각, `status`는 "In Review"다 | [기획] 프로토타입 `newReq('collat_add',p.a,...)` · 공통 문서 8장 `newReq` |
| AC7 | R3, R7 | 요청 번호 `seq.req`가 n | 요청 1건을 만든다 | 새 요청의 `id`는 "REQ-L-"에 n을 붙인 값이다. n이 네 자리보다 짧으면 앞을 0으로 채워 네 자리로 만들고, 네 자리 이상이면 자르지 않고 그대로 붙인다(예: 10000 → "REQ-L-10000"). `seq.req`는 n+1이 된다 | [기획] 공통 문서 8장 `newReq` `String(S.seq.req++).padStart(4,"0")` |
| AC8 | R3 | 순서 검사를 통과한 입력 | 요청을 만든다 | `summary`는 "Add <Collateral> · <Issuer type> · <Max>/<Alert 1>/<Alert 2>"이고, LTV 세 값은 숫자로 바꾼 값을 그대로 적는다 | [기획] 프로토타입 `'Add '+p.a+' · '+p.type+' · '+p.max+'/'+p.a1+'/'+p.a2` |
| AC9 | R3 | 순서 검사를 통과한 입력 | 요청을 만든다 | `payload`는 `{a, type, issuer, oracle, max, a1, a2}`이고, `a` · `type` · `issuer` · `oracle`은 입력 문자열, `max` · `a1` · `a2`는 숫자다 | [기획] 프로토타입 `const p={a:...,max:+...}` |
| AC10 | R3, R7 | 요청을 만든다 | 감사 기록을 확인한다 | 감사 기록 맨 앞에 1건이 더해진다. `who`는 현재 역할의 이름, `role`은 현재 역할의 표시 이름, `action`은 "Request created · " 뒤에 요청 유형의 표시 이름(`RT[type].label`), `target`은 요청의 `target`, `reason`은 요청의 `summary`다 | [기획] 공통 문서 8장 `newReq` · `audit` |
| AC11 | R3, R7 | 요청을 만든다 | 화면을 확인한다 | 토스트 "<요청 id> created — waiting in Approvals › Lending"이 보이고 모달이 닫힌다 | [기획] 공통 문서 8장 `newReq` · 프로토타입 `closeM()` |
| AC12 | R4 | Add collateral 모달에 값을 입력했다 | Cancel 또는 ✕를 누른다 | 모달이 닫히고 요청 목록 · 감사 기록 · 요청 번호가 바뀌지 않는다 | [기획] 프로토타입 `addCollat` |
| AC13 | R5 | 승인 담보 행 | 그 행의 [Remove]를 누른다 | 제목 "Remove <담보 이름>"과 닫기 버튼 ✕, 아래 버튼 줄에 "Cancel"과 "Submit for approval"이 있는 모달이 열린다 | [기획] 프로토타입 `rmCollat` |
| AC14 | R5 | Remove 모달이 열려 있다 | 배너를 확인한다 | 경고 배너 "On approval, <n> market(s) using <담보> switch to New Borrow Blocked. Existing positions stay."가 보인다. n은 마켓 데이터 중 `col`이 그 담보인 마켓 수다. 저장된 `status`(Active, Unregistered), `blocked`, `exposed`, 만기 경과 여부는 n에 영향이 없다. 범위는 Q8 답변으로 확정한다 | [기획] 화면 설명 §7.2 "그 담보 마켓"(기획 문서 "범위" 끝 문단의 화면 설명 우선 규칙) · 배너 문구는 프로토타입 `rmCollat` |
| AC15 | R5 | Remove 모달이 열려 있다 | 입력 칸을 확인한다 | 필수 표시가 있는 여러 줄 입력 칸 "Reason"(id `cr`)이 하나 있다 | [기획] 프로토타입 `fld("Reason",'<textarea id="cr">',{req:1})` |
| AC16 | R6 | Reason이 비었거나 공백 문자뿐이다 | Submit for approval을 누른다 | 토스트 "Enter a reason"이 보이고, 요청 목록 · 감사 기록 · 요청 번호가 바뀌지 않으며, 모달은 열려 있다 | [기획] 프로토타입 `if(!$('#cr').value.trim()){toast('Enter a reason');return}` |
| AC17 | R7 | Reason에 공백 아닌 글자가 있다 | Submit for approval을 누른다 | 요청 목록 맨 앞에 요청 1건이 더해진다. `type`은 `collat_remove`, `target`은 담보 이름, `payload`는 `{a: 담보 이름}`, `by`는 현재 역할 키, `at`은 `now()` 형식의 현재 시각, `status`는 "In Review"다 | [기획] 프로토타입 `newReq('collat_remove','${a}',...,{a:'${a}'})` |
| AC18 | R7 | Reason에 공백 아닌 글자가 있다 | 요청을 만든다 | `summary`는 "Remove <담보> · " 뒤에 Reason 입력값을 앞뒤 공백을 지우지 않고 그대로 붙인 값이다 | [기획] 프로토타입 `'Remove ${a} · '+$('#cr').value` |
| AC19 | R8 | Remove 모달에 사유를 입력했다 | Cancel 또는 ✕를 누른다 | 모달이 닫히고 요청 목록 · 감사 기록 · 요청 번호가 바뀌지 않는다 | [기획] 프로토타입 `rmCollat` |
| AC20 | R1, R5 | 입력값이나 데이터 값에 `<`, `>`, `&`, `"`, `'`가 있다 | 모달(제목, 배너, 입력 칸)을 그린다 | 값이 HTML로 해석되지 않고 글자 그대로 보인다 | [코드] CLAUDE.md "화면 규칙" `esc()` · web/lib/format.js |
| AC21 | R9 | `collat_add` 요청이 있다 | APR-002에서 승인되어 반영된다 | 승인 담보 데이터 `collat`의 맨 뒤에 원소 하나가 더해진다. `a` · `type` · `issuer` · `oracle` · `max` · `a1` · `a2`는 요청 `payload`의 같은 이름 값이고 `status`는 "Approved"다. 승인 담보 표에서 이 행이 어떻게 보이는지(Issuer type 칸은 `type`에 `issuer`가 빈 문자열이 아니면 " · <issuer>"를 붙인 값, LTV 칸의 "%", Markets 칸)는 LST-001의 표 정의를 따른다 | [기획] APR-002 기획 문서 `applyReq` `S.collat.push({...,status:"Approved"})` · LST-001 기획 문서 `vSettings` `${c.type}${c.issuer?" · "+c.issuer:""}` |
| AC22 | R9 | `collat_remove` 요청이 있다 | APR-002에서 승인되어 반영된다 | AC14의 n에 든 마켓마다 New Borrow Blocked가 ON(`blocked` = true)이 된다. 범위는 Q8 답변으로 확정한다 | [기획] 화면 설명 §7.2 "제외 시 그 담보 마켓 New Borrow Blocked ON" |
| AC23 | R9 | `collat_remove` 요청이 있다 | APR-002에서 승인되어 반영된다 | 그 담보 마켓의 포지션(`positions`의 원소)은 모든 필드가 반영 전과 같다 | [기획] 화면 설명 §7.2 "기존 포지션 유지" |
| AC24 | R9 | `collat_add` 또는 `collat_remove` 요청이 있다 | APR-002에서 반려된다 | 승인 담보 데이터와 마켓 데이터가 요청 전과 같다 | [기획] 화면 설명 §7.2 "추가 · 제외 = 요청 → 승인" |
| AC25 | R9 | `collat_remove` 요청이 있다 | APR-002에서 승인되어 반영된다 | 그 담보의 `collat` 원소는 지워지지 않고 `status`가 "Removed"가 된다. 승인 담보 표에서 그 행은 남고, LST-001의 표 정의에 따라 Status 칸이 "Removed"이며 [Remove]가 없다 | [기획] APR-002 기획 문서 `applyReq` `col(p.a).status="Removed"` · LST-001 기획 문서 `vSettings` |
| AC26 | R9 | `collat_add` 또는 `collat_remove` 요청이 있다 | APR-002에서 승인된다 | 변경 이력 `setHist` 맨 앞에 1건이 더해진다. `at`은 승인 시각(`now()` 형식), `id`는 요청 id, `item`은 "Approved collateral", `chg`는 요청의 `summary`, `by`는 요청자 역할의 이름, `ap`는 승인한 역할의 이름, `from`은 "Max Borrow: takes after approval · Grade and alerts: after customer notice"다. 기록 동작은 APR-002가 정한다 | [기획] APR-002 기획 문서 `approveReq` `S.setHist.unshift(...)` |
| AC27 | R10 | 어떤 담보에 `status`가 "In Review"인 `collat_remove` 요청(`payload.a`가 그 담보)이 있다 | 승인 담보 표를 본다 | LST-001의 표 정의에 따라 그 행의 Status 칸은 "Removal pending"이고 [Remove]가 그려지지 않는다. 그 담보로 두 번째 제거 요청을 만들 수 없다 | [기획] LST-001 기획 문서 `vSettings` `rp?"Removal pending":c.status` · `c.status==="Approved"&&!rp` |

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
| EX7 | ACRED 행 [Remove] | 제목 "Remove ACRED", 배너 "On approval, 6 market(s) using ACRED switch to New Borrow Blocked. Existing positions stay." (MKT-1031, MKT-1120, MKT-1209, MKT-0309A, MKT-0909, MKT-0612. Unregistered인 MKT-0909, MKT-0612와 만기가 지난 MKT-1031도 센다. Q8 답에 따라 바뀔 수 있다) | AC13, AC14 |
| EX8 | BUIDL 행 [Remove] | 배너 "On approval, 1 market(s) using BUIDL switch to New Borrow Blocked. Existing positions stay." (MKT-0309B, 이미 `blocked` = true여도 센다) | AC14 |
| EX9 | tAAPL 행 [Remove] | 배너 "On approval, 1 market(s) using tAAPL switch to New Borrow Blocked. Existing positions stay." (MKT-T1231) | AC14 |
| EX10 | ACRED Remove, Reason "   " → Submit | 토스트 "Enter a reason". 요청 목록 1건 그대로, `seq.req` = 13, 모달 열림 | AC16 |
| EX11 | BUIDL Remove, Reason "Issuer terms ended" → Submit | 요청 REQ-L-0013. `type` `collat_remove`, `target` "BUIDL", `summary` "Remove BUIDL · Issuer terms ended", `payload` `{a:"BUIDL"}`. 감사 기록 `action` "Request created · Approved collateral remove", `target` "BUIDL". 토스트 "REQ-L-0013 created — waiting in Approvals › Lending" | AC7, AC10, AC11, AC17, AC18 |
| EX12 | EX1 제출 뒤 이어서 BUIDL Remove, Reason " x " → Submit | 두 번째 요청 REQ-L-0014, `summary` "Remove BUIDL ·  x " (입력 그대로). 요청 목록 순서는 REQ-L-0014, REQ-L-0013, REQ-L-0012. `seq.req` = 15 | AC6, AC7, AC17, AC18 |
| EX13 | EX1 제출 뒤 `co`(Dana Park)가 REQ-L-0013을 APR-002에서 승인 | `collat`은 4건이고 맨 뒤가 `{a:"APLD", type:"External", issuer:"Ondo", oracle:"Chainlink · 0x88a1…", max:35, a1:40, a2:45, status:"Approved"}`. 승인 담보 표의 마지막 행(LST-001 정의): "APLD", "External · Ondo", "35%", "40%", "45%", "0", "Approved", [Remove]. `setHist` 맨 앞: `id` "REQ-L-0013", `item` "Approved collateral", `chg` "Add APLD · External · 35/40/45", `by` "Ops Lee", `ap` "Dana Park", `from` "Max Borrow: takes after approval · Grade and alerts: after customer notice". `setHist`는 4건 | AC21, AC26 |
| EX14 | EX11 제출 뒤 `co`(Dana Park)가 REQ-L-0013을 APR-002에서 승인 | BUIDL의 `collat` 원소가 남고 `status` "Removed". 표의 BUIDL 행 Status "Removed", [Remove] 없음. MKT-0309B `blocked` = true(이미 true). POS-0077은 모든 필드가 그대로. `setHist` 맨 앞: `id` "REQ-L-0013", `item` "Approved collateral", `chg` "Remove BUIDL · Issuer terms ended", `by` "Ops Lee", `ap` "Dana Park" | AC22, AC23, AC25, AC26 |
| EX15 | EX11 제출 직후(승인 전) 승인 담보 표 | BUIDL 행 Status "Removal pending", [Remove] 없음. ACRED · tAAPL 행은 Status "Approved"와 [Remove]가 그대로 있다(ACRED의 검토 중인 LTV 단계 요청 REQ-L-0012와의 관계는 Q6) | AC27 |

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
- 승인 반영 때 APR-002가 쓰는 값(이 스펙이 만들지 않는다): `collat` 원소의 `status`("Approved", "Removed"), `markets` 원소의 `blocked`, `setHist` 원소 `{at, id, item, chg, by, ap, from}`. `collat_add` 반영 원소에는 `feed`가 없다(Q4).

### 5.1 입력 계약

- 보장하는 곳:
  - 화면 데이터(`collat`, `markets`, `requests`, `seq`): 앞단에서 검증한다. `web/data/sample.js`가 공통 문서 7장의 형식으로 제공하며, 이 기능은 형식이 맞는 데이터만 받는다고 본다.
  - 모달 입력값: 이 기능이 처리한다. 사용자가 무엇을 입력하든 예외를 내지 않는다. 검사 규칙은 AC4 · AC16이고, 그 밖의 입력 검사(빈 필수 칸, 숫자 범위)는 Q1의 답으로 확정한다.
- 실제로 들어올 수 있는 형식 이탈:
  - 그 담보를 쓰는 마켓이 없다(n = 0).
  - DAP-issued 담보의 `issuer`가 빈 문자열이다.
  - `collat` 원소에 `feed`가 없다(주식 피드가 아닌 담보).

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 | 근거 |
|---|---|---|
| LTV 세 값의 순서가 맞지 않음(같은 값 포함) | AC4. 요청을 만들지 않고 토스트로 안내, 모달 유지 | [기획] 프로토타입 `addCollat` |
| Reason이 비었거나 공백뿐 | AC16. 요청을 만들지 않고 토스트로 안내, 모달 유지 | [기획] 프로토타입 `rmCollat` |
| 필수 칸(Collateral, Oracle, LTV)이 비었거나 LTV가 0 이하 · 100 초과 · 소수 · Infinity, 검사 여러 개가 겹침 | Q1 답변으로 확정한다 | [기획] 프로토타입 `addCollat` 필수 표시만 있고 검사 없음 |
| 이미 승인 담보에 있는 이름, 검토 중인 `collat_add`와 같은 이름, Removed 담보의 이름으로 추가 | Q5 답변으로 확정한다 | [기획] 프로토타입 `addCollat` 중복 검사 없음 |
| 같은 담보에 검토 중인 `collat_remove`가 있음 | AC27. [Remove]가 없어 두 번째 제거 요청을 만들 수 없다 | [기획] LST-001 기획 문서 `vSettings` |
| Removed 담보 행 | AC25. [Remove]가 없다 | [기획] LST-001 기획 문서 `vSettings` |
| 같은 담보에 검토 중인 LTV 단계 `settings` 요청이 있는 상태에서 Remove | Q6 답변으로 확정한다 | [기획] 화면 설명 §7.1 "대기 중인 항목만 잠금" |
| 그 담보의 마켓이 없음 | 배너의 n은 0이다. 제출은 AC16 · AC17 규칙대로 한다 | [기획] 프로토타입 `rmCollat` `ms.length` |
| 모달을 연 뒤 또는 승인 전에 그 담보의 마켓 상태가 바뀜 | Q11 답변으로 확정한다 | [기획] 프로토타입 `rmCollat`은 열 때 세고 APR-002 `applyReq`는 반영 때 다시 고른다 |
| 제거 승인 뒤 그 담보 마켓의 New Borrow Blocked OFF(`toggle_on`) 요청 · 마켓 등록 | Q12 답변으로 확정한다 | [기획] 공통 문서 5장 토글 규칙(제거된 담보에 대한 규칙 없음) |
| 아주 긴 Collateral · Issuer · Oracle · Reason, 전각 공백 · 줄바꿈만 있는 Reason | Q13 답변으로 확정한다 | [기획] 프로토타입에 길이 제한 없음 |
| 입력 칸에서 Enter 키 | Q14 답변으로 확정한다 | [기획] 프로토타입에 키 처리 없음 |
| `seq.req`가 10000 이상 | AC7. 자르지 않고 "REQ-L-10000"처럼 붙인다 | [기획] 공통 문서 8장 `newReq` `padStart(4,"0")` |
| 새로 고침 뒤 만든 요청 · 감사 기록 · `seq.req` | Q15 답변으로 확정한다 | [기획] 공통 문서에 정의 없음 |
| Submit for approval을 연달아 누름 | 첫 제출에서 요청을 만들고 모달이 닫히므로(AC11) 같은 모달로 요청이 두 번 생기지 않는다 | [기획] 프로토타입 `newReq(...);closeM()` |
| 요청을 만들 권한이 없는 역할, 모달을 연 뒤 역할이 바뀐 상태에서 제출 | Q7 답변으로 확정한다 | [기획] 공통 문서 4장 "역할" |
| 외부 호출 실패 | 이 레포에는 백엔드 · 체인 호출이 없다. 요청 생성은 화면 상태 안에서 끝난다 | [기획] 공통 문서 7장 "실제 체인 조회와 백엔드 연동은 이번 범위 밖" |
| 입력값에 HTML 특수 문자 | AC20. 글자 그대로 보인다 | [코드] CLAUDE.md "화면 규칙" |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | Add collateral 입력 검사 범위를 정해 주세요. 프로토타입은 LTV 순서만 검사하고, 필수 표시가 있는 칸이 비어도 요청을 만듭니다(빈 LTV 칸은 0으로 바뀌어 Max 0 · Alert 1 40 · Alert 2 45 같은 값이 통과). (1) 필수 칸이 비면 거절하는지와 안내 문구 (2) LTV 허용 범위(예: 0 초과 100 미만)와 소수 허용 여부, Infinity(예: `1e309`는 Alert 2로 순서 검사를 통과) 처리 (3) 앞뒤 공백을 지우는지 (4) 검사가 여러 개 걸릴 때 어느 안내를 먼저(또는 모두) 보이는지 — D10에서 정한 부분((4)): 한 순서로 판정하고 첫 사유만 보인다: 권한 → 대상 상태 → 잠금 → 동시 변경 → 입력 검사. — D11에서 정한 부분((3)): (나) 앞뒤 공백을 지우고 저장하며 공백만이면 빈 값으로 본다. 공백 범위는 JS trim() 기준, 가운데 공백은 그대로 둔다. — D42에서 정한 부분((2)): 순서 검사에 더해, LTV 단계는 0 초과 100 미만, 최소 금액은 0 초과를 검사하고 어긋나면 settingsCheck가 실패 문구를 돌려준다. | (1) 필수 칸(Collateral, Issuer type, Oracle, LTV 3칸, External일 때 Issuer)이 trim 뒤 비면 요청을 만들지 않고 토스트 "Fill in all required fields"를 보인다. (2) LTV는 소수를 허용하고 LST-001 settingsCheck와 같은 범위(0 초과 100 미만, D42)를 벗어나면(Infinity 포함) 토스트 "LTV steps must be above 0% and below 100%"를 보이며, 입력 검사는 필수 칸 → 범위 → 순서 차례로 첫 사유만 보인다. (테스트 판단: Claude) |
| Q2 | Add collateral 모달을 열 때 입력 칸의 초기값을 빈칸으로 둘지, 프로토타입 값(APLD · External · Ondo · "Chainlink · 0x88a1…" · 35 · 40 · 45)으로 채울지 정해 주세요. Issuer type의 초기 선택값(프로토타입은 External)도 함께 정해 주세요 | (가) 빈 칸으로 연다. 데이터에 기본값이 있는 칸은 (다) 데이터 값을 넣는다(예: Min Deposit은 globals.minLend). (공통 결정 D22, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q3 | Issuer 칸 규칙을 정해 주세요. 화면 설명은 "외부 발행(발행사)"라고 하지만 프로토타입은 Issuer를 필수로 두지 않습니다. (1) External일 때 필수인지 (2) DAP-issued일 때 칸을 비활성으로 두거나 값을 비우는지 | (1) External이면 Issuer를 필수로 보고 비면 Q1의 필수 칸 토스트를 보인다. (2) DAP-issued면 Issuer 칸을 disabled로 두고 `payload.issuer`는 빈 문자열로 저장한다. (테스트 판단: Claude) |
| Q4 | Oracle 입력 방식과 피드 종류를 정해 주세요. 프로토타입은 자유 입력 한 칸이고, 승인 담보 데이터의 `feed`("24/5" 주식 피드 여부)를 받지 않습니다. `feed`는 오라클 지연 판정(공통 문서 8장 `is245`)에 쓰입니다. 추가 모달에서 피드 종류를 받아야 하는지, 받는다면 선택지는 무엇인지 | 프로토타입대로 Oracle은 자유 입력 한 칸으로 두고 피드 종류(`feed`)는 받지 않는다. 새 담보는 `feed` 없이 저장한다. (테스트 판단: Claude) |
| Q5 | 이미 승인 담보에 있는 이름(예: ACRED), 검토 중인 `collat_add`와 같은 이름, 제거 승인으로 Removed가 된 담보의 이름으로 추가 요청을 올리면 거절하는지 정해 주세요. 거절한다면 안내 문구와, 이름 비교에서 대소문자 · 앞뒤 공백을 구분하는지. 허용하면 같은 이름의 `collat` 원소가 둘 이상 생길 수 있습니다 | (a) 막지 않고 승인자가 확인한다(프로토타입). (공통 결정 D20, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q6 | 그 담보의 LTV 단계 `settings` 요청(예: REQ-L-0012 "ACRED LTV steps")이 검토 중일 때 [Remove]를 잠그는지 정해 주세요. 화면 설명 §7.1은 "대기 중인 항목만 잠금(예: ACRED LTV 단계)"이라고 하고, LST-001 기획 문서 `vSettings`는 이 경우에도 [Remove]를 그립니다. 잠근다면 숨기는지 비활성으로 두는지, 비활성이면 `disabled` 속성인지 `aria-disabled`인지와 Tab 포커스가 가는지. (검토 중인 `collat_remove`가 있는 담보는 LST-001 `vSettings`로 정해져 AC27로 옮겼습니다) — D6에서 정한 부분(잠글 때 비활성 속성 부분): (가) disabled 속성. 비활성 이유가 있으면 옆에 짧은 글자(예: Pending)를 함께 보여 색만으로 구분하지 않는다. | 잠그지 않는다. 잠금은 대기 중인 항목(그 담보의 LTV steps)에만 걸리므로 LTV 단계 요청이 검토 중이어도 [Remove]는 프로토타입대로 그대로 둔다. (테스트 판단: Claude) |
| Q7 | [+ Add collateral]과 [Remove]로 요청을 만들 수 있는 역할을 정해 주세요. 기획서의 LST-01 화면은 `ops` 역할로만 그려져 있습니다. (1) `appr`, `co` 역할에서 버튼을 숨기는지, 비활성으로 두는지(속성과 Tab 포커스 포함), 그대로 두는지. `co`가 만들면 공통 문서 4장 "자기 요청 승인 불가" 때문에 승인할 역할이 없어집니다 (2) 모달을 연 뒤 역할이 바뀐 상태에서 제출하면 권한 확인을 입력 검사보다 먼저 하는지와 안내 문구 — D8에서 정한 부분((1)): (가) 모든 Admin 역할(ops, appr, co)에 허용한다(프로토타입). — D10에서 정한 부분((2) 권한 확인과 입력 검사의 순서): 한 순서로 판정하고 첫 사유만 보인다: 권한 → 대상 상태 → 잠금 → 동시 변경 → 입력 검사. — D24에서 정한 부분((2) 역할 변경 뒤 제출 부분): (a) 모달을 닫는다. | 문서대로: D8(ops·appr·co 모두 허용, 숨기거나 비활성으로 두지 않음), D10(권한 확인 → 입력 검사 순서), D24(모달이 열린 뒤 역할이 바뀌면 모달을 닫음). (테스트 판단: Claude) |
| Q8 | 제거 시 영향 마켓의 범위를 확인해 주세요. 화면 설명 §7.2는 "그 담보 마켓 New Borrow Blocked ON"이고, 범위 목록("영향받는 Active 마켓"), 프로토타입 `rmCollat`, APR-002 기획 문서 `applyReq`는 저장 상태가 Active인 마켓만 다룹니다. 기획 문서의 우선 규칙에 따라 스펙은 화면 설명대로 그 담보의 모든 마켓으로 적었습니다(AC14, AC22, EX7: ACRED 6개). (1) 그 담보의 Unregistered 마켓(예: MKT-0909, MKT-0612)을 넣는지 (2) 만기가 지난 마켓과 이미 Blocked인 마켓을 수에 넣는지 (3) 마켓 이름 목록도 보이는지, 수만 보이는지. Active로 정하면 APR-002 `applyReq`와 같아지고, 모든 마켓으로 정하면 APR-002도 함께 고쳐야 합니다 | "그 담보 마켓"을 지금 운영 중인 마켓으로 보고, 저장 상태가 Active인 그 담보의 마켓만 센다. 승인 때 New Borrow Blocked ON이 되는 범위(APR-002 `applyReq`, Active만)와 같다. 배너에는 수만 보인다. (테스트 판단: Claude) |
| Q11 | 영향 마켓 집합을 정하는 시점을 정해 주세요. 배너의 n은 모달을 열 때 세고, APR-002 `applyReq`는 승인 반영 때 다시 고릅니다. 그 사이에 마켓 상태가 바뀌면(등록 승인, 만기) 요청자 · 승인자가 본 수와 실제로 막히는 마켓이 다를 수 있습니다. (1) 반영 때 다시 고름 (2) 요청 때 마켓 id 목록을 `payload`에 담아 그 목록만 막음(5절 `payload` `{a}` 변경) 중 무엇인지 | (1) 반영 때 다시 고른다(프로토타입 `applyReq`대로). `payload`는 `{a}` 그대로 둔다. (테스트 판단: Claude) |
| Q12 | 제거 승인으로 막힌 마켓에 New Borrow Blocked OFF(`toggle_on`) 요청을 올릴 수 있는지, 반영 시점에 그 마켓에 검토 중인 `toggle_on`이 있으면 어떻게 하는지, Removed 담보의 마켓 등록(`mkt_register`)을 허용하는지 정해 주세요. 허용하면 승인 담보에서 빠진 담보로 신규 대출이 다시 열릴 수 있습니다. MKT-002 · MKT-003 · APR-002와 함께 정할 일입니다 | 막지 않고 승인자가 확인한다(프로토타입, D20과 같은 방식). 제거 승인으로 막힌 마켓의 `toggle_on` 요청, 반영 시점의 검토 중 `toggle_on`, Removed 담보의 `mkt_register`를 모두 그대로 허용한다. (테스트 판단: Claude) |
| Q13 | Collateral · Issuer · Oracle · Reason의 최대 길이와 넘을 때의 처리(거절 문구 또는 말줄임), 모달 제목 · 배너에서 긴 값의 표시를 정해 주세요. Reason의 "공백뿐" 판정에 전각 공백(U+3000)과 줄바꿈을 넣는지도 정해 주세요(JS `trim()`은 둘 다 지웁니다) — D9에서 정한 부분(길이 부분): 상한 500자(JS length), 입력 칸 maxlength로 더 입력하지 못하게 막는다. 줄바꿈은 공백 하나로 바꿔 저장한다. — D11에서 정한 부분(공백뿐 판정 범위): (나) 앞뒤 공백을 지우고 저장하며 공백만이면 빈 값으로 본다. 공백 범위는 JS trim() 기준, 가운데 공백은 그대로 둔다. — D28에서 정한 부분(모달 제목 및 배너 표시 부분): (가) 말줄임으로 보이고 title 속성으로 전체 값을 보인다. 표는 .table-wrap 규칙으로 충분하다. 메뉴 숫자는 99+로 줄인다. | 문서대로: D9(500자, maxlength, 줄바꿈은 공백 하나), D11(JS trim() 기준이라 전각 공백·줄바꿈도 공백으로 봄), D28(모달 제목·배너는 말줄임과 title 속성). (테스트 판단: Claude) |
| Q14 | 입력 칸에서 Enter 키로 제출하는지 정해 주세요. Remove의 Reason은 여러 줄 입력이고, 글자 조합(IME) 확정 Enter가 제출로 오인될 수 있습니다. 모달을 열 때 포커스 위치와 Esc 동작을 FND-001 모달 부품에 맡기는지도 함께 정해 주세요 | FND-001 공통 모달 부품을 따른다. Esc로 닫고(Cancel과 같은 결과) 바깥 클릭으로는 닫지 않는다. 열 때 첫 입력 칸(없으면 첫 버튼)에 포커스, Tab 포커스는 모달 안에 가두고, 닫으면 연 버튼으로 포커스를 돌린다. 입력 칸 Enter는 아무 동작 없음, IME 조합 중 Enter는 무시한다. (공통 결정 D5, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q15 | 새로 고침이나 화면 이동 뒤 이 기능이 만든 요청 · 감사 기록 · `seq.req`가 남는지 정해 주세요. 남지 않으면 `seq.req`가 13으로 돌아가 같은 요청 id가 다시 나옵니다. FND-001이 정할 일이면 그렇게 적겠습니다 | (가) 메모리에만 둔다(새로 고침하면 예시 데이터 초기값). 열린 모달은 새로 고침·화면 주소 변경 때 닫는다. (공통 결정 D7, 테스트 판단: Claude, 루피 위임 2026-12-16) |
