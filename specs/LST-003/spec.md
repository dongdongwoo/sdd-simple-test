# LST-003: Lending Settings › 승인 담보 추가 · 제거

- 상태: 승인
- 기획 문서: docs/planning/lst-collateral-add-remove.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 14개, AC 54개, 예시 41행, 미결 질문 22개(Q1~Q8, Q11~Q24. Q9 · Q10은 다른 스펙의 기획 문서로 정해져 지웠다). 답이 없는 질문은 없다
- 추정 항목: 없음
- 분할 제안(AC 40개 초과): 스펙은 나누지 않는다. 따로 개발 · 검증한다면 (1) Add collateral 모달: R1~R4, R11, AC1~AC12, AC28~AC33, AC37, AC46, AC47, AC50, AC54 (2) Remove 모달: R5~R8, R10, R14(표시), AC13~AC19, AC27, AC34, AC48, AC52 (3) 두 모달의 공통 동작(역할, 키보드 · 포커스, 긴 값, 새로 고침): R12, R13, AC20, AC35, AC36, AC38~AC45, AC51, AC53 (4) 승인 반영 뒤 이 화면의 변화: R9, R14(반영), AC21~AC26, AC49로 나눈다. (4)는 APR-002 반영 동작에 기대므로 (1) · (2) 뒤에 검증한다.
- 기획 문서 안에서 서로 다른 곳:
  - 영향 마켓 범위: 화면 설명 §7.2는 "제외 시 그 담보 마켓 New Borrow Blocked ON"으로 그 담보의 모든 마켓을 가리키고, 범위 목록("영향받는 Active 마켓 표시"), 프로토타입 `rmCollat`, APR-002 기획 문서의 `applyReq`는 저장 상태가 `Active`인 마켓만 다룬다. Q8 답변으로 저장 상태가 Active인 마켓만 세고 막는 것으로 정해 AC14 · AC22 · EX7을 고쳤다.
  - 범위 목록은 "영향받는 Active 마켓 표시"라고 하는데 프로토타입은 마켓 수만 보인다. Q8 답변으로 수만 보인다(AC14).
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
- 답변 반영(Q1~Q8, Q11~Q15):
  - 고친 것: AC3, AC4, AC6, AC8, AC9, AC14, AC16, AC18, AC21, AC22, EX7, EX15, 5장, 5.1, 6장.
  - 더한 것: R11~R13, AC28~AC43, EX16~EX32, Q16~Q18.
- 답변 반영(Q16~Q19):
  - 고친 것: R11, R12, R13, AC2, AC3, AC18, AC27, AC28, AC32, AC33, AC39, AC41, AC42, EX12, EX19, EX32, 5장, 6장.
  - 더한 것: R14, AC44~AC49, EX33~EX38, 6장 행 3개.
- 답변 반영(Q19 [답 변경]):
  - Q19(3)의 답이 "완료된 LST-001 · APR-002 구현대로"로 바뀌어, 이전 반영(Removed가 아닌 첫 원소에만 적용)을 걷어내고 구현 동작으로 바꿨다. LST-001 · APR-002와 따로 맞출 것은 없다.
  - 고친 것: R14, AC27, AC48, AC49, EX38, 6장(이름이 같은 원소 행), 0절.
  - 더한 것: EX39.
  - 구현 기준: Removal pending은 `web/lib/settings.ts` `removalPending`(요청 `payload.a`와 이름만 비교)과 `web/views/settings.ts` `collatRow`(그 행의 `status`와 상관없이 표시). 제거 승인은 `web/lib/review.ts` `approveRequest`가 `targetStale`(이름이 같은 첫 원소가 없거나 Removed이면 대상 변경으로 보고 아무것도 바꾸지 않음)을 먼저 확인한 뒤 `applyRequest`(이름이 같은 첫 원소를 Removed로, 그 담보의 Active 마켓을 막음)를 부른다.
  - 답변 글과 구현의 차이: Q19 답의 설명 "이름이 같은 첫 원소(상태와 상관없이)를 Removed로 바꾸고 그 담보의 Active 마켓을 막는다"는 첫 원소가 이미 Removed인 경우를 따로 말하지 않는다. 구현은 이 경우 APR-002 AC46의 대상 확인에 걸려 아무것도 바꾸지 않으므로 본문(AC49, EX39)은 구현을 따랐다. 그 결과 뒤쪽의 같은 이름 Approved 원소는 이 기능으로 제거할 수 없고, 그 제거 요청은 반려될 때까지 그 이름의 모든 행을 Removal pending으로 둔다. 사람이 다시 볼 질문: Q19.
- 답변 반영(Q20~Q24, 모두 "현재 구현대로"):
  - 고친 것: R11, R12, 6장(Enter 키 행), 0절.
  - 더한 것: AC50~AC54, EX40 · EX41, 6장 행 3개.
  - 각 질문의 `(현재 구현: ...)` 동작을 그대로 옮겼다. 새 미결 질문 없음.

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
| R11 | Add collateral 제출 시 필수 칸이 비었거나 LTV 값이 0 초과 100 미만이 아니면 요청을 만들지 않고 안내한다. 검사는 필수 칸 → 범위 → 순서(R2) 차례이고 첫 사유만 보인다. 글자 칸은 앞뒤 공백을 지워 저장한다. Issuer 칸은 Issuer type이 DAP-issued이면 글자를 지우고 비활성으로 두고, 그 밖에는 활성이며, External일 때만 필수 표시를 한다. Issuer type은 다시 "Select…"로 고를 수 있고, 이때 Issuer 글자는 지우지 않는다. 검사에 걸려도 포커스를 옮기지 않는다 | [답변 Q1] · [답변 Q3] · [답변 Q17] · [답변 Q20] · [답변 Q23] |
| R12 | Add · Remove 모달은 FND-001 공통 모달 동작(Esc, 포커스, Enter)을 따르고, 열려 있는 동안 역할이 바뀌거나 새로 고침 · 화면 주소 변경이 일어나면 닫힌다. 다만 Reason(여러 줄 입력)의 Enter(IME 조합 확정 Enter 포함)는 막지 않고 브라우저 기본 동작에 맡기며, Remove 제출로 닫히면 포커스는 [+ Add collateral]로 간다. 만든 요청 · 감사 기록 · `seq.req`는 메모리에만 둔다 | [답변 Q7] · [답변 Q14] · [답변 Q15] · [답변 Q18] · [답변 Q19] · [답변 Q21] |
| R13 | 글자 입력 칸은 500자를 넘게 입력할 수 없고, 모달 제목의 긴 글자는 한 줄 말줄임과 `title` 속성으로 보이며, 경고 배너는 말줄임 없이 여러 줄로 감싸 문장 전체를 보인다 | [답변 Q13] · [답변 Q19] |
| R14 | 승인 담보에 이름이 같은 원소가 여럿이면, 완료된 LST-001 · APR-002 구현대로 동작한다. 검토 중인 제거 요청의 Removal pending 표시는 그 이름의 모든 행에 적용한다(LST-001). 제거 승인은 그 이름의 첫 원소(배열 순서, `status`와 상관없이 고름)만 대상으로 삼는다. 첫 원소가 Removed가 아니면 그 원소만 Removed로 바꾸고 마켓을 막는다. 첫 원소가 이미 Removed이면 APR-002의 대상 확인에 걸려 아무것도 바꾸지 않는다(APR-002) | [답변 Q19] · [코드] web/lib/settings.ts `removalPending` · web/views/settings.ts `collatRow` · web/lib/review.ts `targetStale` · `applyRequest` |

## 4. 수용 기준 (AC)

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | Lending Settings 화면 | [+ Add collateral]을 누른다 | 제목 "Add collateral"과 닫기 버튼 ✕, 아래 버튼 줄에 "Cancel"과 "Submit for approval"이 있는 모달이 열린다 | [기획] 프로토타입 `addCollat` |
| AC2 | R1 | Add collateral 모달이 열려 있다 | 입력 칸을 확인한다 | 다음 순서의 입력 칸이 있다: Collateral(텍스트, id `ca`), Issuer type(선택 상자, id `ct`), Issuer(텍스트, id `ci`), Oracle(텍스트, id `co`), Max Borrow LTV %(숫자, id `cm`), Alert 1 LTV %(숫자, id `c1`), Alert 2 LTV %(숫자, id `c2`). Issuer를 뺀 6개에 필수 표시가 있다. Issuer의 필수 표시는 Issuer type에 따라 AC47대로 붙거나 빠진다 | [기획] 프로토타입 `addCollat` `fld(...,{req:1})` · Issuer 필수 표시는 [답변 Q17] |
| AC3 | R1 | Add collateral 모달이 열려 있다 | Issuer type 선택 상자의 선택지를 확인한다 | 선택지는 순서대로 값이 빈 문자열인 "Select…", "DAP-issued", "External"이다. 모달을 열 때는 "Select…"가 선택되어 있다(선택 없음, AC32) | [기획] 프로토타입 `sel("ct",["DAP-issued","External"],...)` · 열 때 선택 없음은 [답변 Q2] · "Select…" 선택지는 [답변 Q17] |
| AC4 | R2 | 필수 칸 검사(AC28)와 범위 검사(AC29)를 통과했고, 세 LTV 값이 Max < Alert 1 < Alert 2를 만족하지 않는다(같은 값 포함) | Submit for approval을 누른다 | 토스트 "Steps must increase: Max < Alert 1 < Alert 2"가 보이고, 요청 목록 · 감사 기록 · 요청 번호가 바뀌지 않으며, 모달은 입력값을 유지한 채 열려 있다 | [기획] 프로토타입 `if(!(p.max<p.a1&&p.a1<p.a2)){toast(...);return}` · 검사 차례는 [답변 Q1] |
| AC5 | R2 | LTV 입력값 | 순서를 비교한다 | 입력 문자열이 아니라 숫자 값으로 비교한다 | [기획] 프로토타입 `+$('#cm').value` |
| AC6 | R3 | 필수 칸 · 범위 · 순서 검사를 모두 통과한 입력 | Submit for approval을 누른다 | 요청 목록 맨 앞에 요청 1건이 더해진다. `type`은 `collat_add`, `target`은 앞뒤 공백을 지운 Collateral 입력값(AC31), `by`는 현재 역할 키, `at`은 공통 문서 8장 `now()` 형식("MM-DD HH:MM")의 현재 시각, `status`는 "In Review"다 | [기획] 프로토타입 `newReq('collat_add',p.a,...)` · 공통 문서 8장 `newReq` · 공백 지움은 [답변 Q1] |
| AC7 | R3, R7 | 요청 번호 `seq.req`가 n | 요청 1건을 만든다 | 새 요청의 `id`는 "REQ-L-"에 n을 붙인 값이다. n이 네 자리보다 짧으면 앞을 0으로 채워 네 자리로 만들고, 네 자리 이상이면 자르지 않고 그대로 붙인다(예: 10000 → "REQ-L-10000"). `seq.req`는 n+1이 된다 | [기획] 공통 문서 8장 `newReq` `String(S.seq.req++).padStart(4,"0")` |
| AC8 | R3 | 순서 검사를 통과한 입력 | 요청을 만든다 | `summary`는 "Add <Collateral> · <Issuer type> · <Max>/<Alert 1>/<Alert 2>"이고, Collateral은 앞뒤 공백을 지운 값(AC31), LTV 세 값은 숫자로 바꾼 값을 그대로 적는다(소수면 소수 그대로) | [기획] 프로토타입 `'Add '+p.a+' · '+p.type+' · '+p.max+'/'+p.a1+'/'+p.a2` · 공백 지움과 소수 허용은 [답변 Q1] |
| AC9 | R3 | 순서 검사를 통과한 입력 | 요청을 만든다 | `payload`는 `{a, type, issuer, oracle, max, a1, a2}`이고 그 밖의 필드(`feed` 포함)는 없다. `a` · `issuer` · `oracle`은 앞뒤 공백을 지운 입력 문자열(AC31), `type`은 선택한 Issuer type, `max` · `a1` · `a2`는 숫자다. Issuer type이 DAP-issued이면 `issuer`는 빈 문자열이다(AC33) | [기획] 프로토타입 `const p={a:...,max:+...}` · `feed` 없음은 [답변 Q4] · 공백 지움은 [답변 Q1] · DAP-issued의 `issuer`는 [답변 Q3] |
| AC10 | R3, R7 | 요청을 만든다 | 감사 기록을 확인한다 | 감사 기록 맨 앞에 1건이 더해진다. `who`는 현재 역할의 이름, `role`은 현재 역할의 표시 이름, `action`은 "Request created · " 뒤에 요청 유형의 표시 이름(`RT[type].label`), `target`은 요청의 `target`, `reason`은 요청의 `summary`다 | [기획] 공통 문서 8장 `newReq` · `audit` |
| AC11 | R3, R7 | 요청을 만든다 | 화면을 확인한다 | 토스트 "<요청 id> created — waiting in Approvals › Lending"이 보이고 모달이 닫힌다 | [기획] 공통 문서 8장 `newReq` · 프로토타입 `closeM()` |
| AC12 | R4 | Add collateral 모달에 값을 입력했다 | Cancel 또는 ✕를 누른다 | 모달이 닫히고 요청 목록 · 감사 기록 · 요청 번호가 바뀌지 않는다 | [기획] 프로토타입 `addCollat` |
| AC13 | R5 | 승인 담보 행 | 그 행의 [Remove]를 누른다 | 제목 "Remove <담보 이름>"과 닫기 버튼 ✕, 아래 버튼 줄에 "Cancel"과 "Submit for approval"이 있는 모달이 열린다 | [기획] 프로토타입 `rmCollat` |
| AC14 | R5 | Remove 모달이 열려 있다 | 배너를 확인한다 | 경고 배너 "On approval, <n> market(s) using <담보> switch to New Borrow Blocked. Existing positions stay."가 보인다. n은 모달을 열 때 마켓 데이터 중 `col`이 그 담보이고 저장된 `status`가 "Active"인 마켓 수다. Unregistered 마켓은 세지 않고, `blocked`, `exposed`, 만기 경과 여부는 n에 영향이 없다. 배너에는 수만 보이고 마켓 이름 목록은 보이지 않는다 | [답변 Q8] · 배너 문구는 [기획] 프로토타입 `rmCollat` |
| AC15 | R5 | Remove 모달이 열려 있다 | 입력 칸을 확인한다 | 필수 표시가 있는 여러 줄 입력 칸 "Reason"(id `cr`)이 하나 있다 | [기획] 프로토타입 `fld("Reason",'<textarea id="cr">',{req:1})` |
| AC16 | R6 | Reason 입력값에 JS `trim()`을 적용한 결과가 빈 문자열이다(빈칸, 또는 공백 · 탭 · 줄바꿈 · 전각 공백 U+3000만 있음) | Submit for approval을 누른다 | 토스트 "Enter a reason"이 보이고, 요청 목록 · 감사 기록 · 요청 번호가 바뀌지 않으며, 모달은 열려 있다 | [기획] 프로토타입 `if(!$('#cr').value.trim()){toast('Enter a reason');return}` · 공백 범위는 [답변 Q13] |
| AC17 | R7 | Reason에 공백 아닌 글자가 있다 | Submit for approval을 누른다 | 요청 목록 맨 앞에 요청 1건이 더해진다. `type`은 `collat_remove`, `target`은 담보 이름, `payload`는 `{a: 담보 이름}`, `by`는 현재 역할 키, `at`은 `now()` 형식의 현재 시각, `status`는 "In Review"다 | [기획] 프로토타입 `newReq('collat_remove','${a}',...,{a:'${a}'})` |
| AC18 | R7 | Reason에 공백 아닌 글자가 있다 | 요청을 만든다 | `summary`는 "Remove <담보> · " 뒤에 Reason 값을 붙인 값이다. Reason 값은 입력값의 줄바꿈 문자(`\n`)를 하나마다 공백 하나로 바꾼 뒤 JS `trim()`으로 앞뒤 공백을 지운 값이다. 가운데 공백은 그대로 둔다 | [기획] 프로토타입 `'Remove ${a} · '+$('#cr').value` · 줄바꿈은 [답변 Q13] · 앞뒤 공백 지움은 [답변 Q16] |
| AC19 | R8 | Remove 모달에 사유를 입력했다 | Cancel 또는 ✕를 누른다 | 모달이 닫히고 요청 목록 · 감사 기록 · 요청 번호가 바뀌지 않는다 | [기획] 프로토타입 `rmCollat` |
| AC20 | R1, R5 | 입력값이나 데이터 값에 `<`, `>`, `&`, `"`, `'`가 있다 | 모달(제목, 배너, 입력 칸)을 그린다 | 값이 HTML로 해석되지 않고 글자 그대로 보인다 | [코드] CLAUDE.md "화면 규칙" `esc()` · web/lib/format.js |
| AC21 | R9 | `collat_add` 요청이 있다 | APR-002에서 승인되어 반영된다 | 승인 담보 데이터 `collat`의 맨 뒤에 원소 하나가 더해진다. `a` · `type` · `issuer` · `oracle` · `max` · `a1` · `a2`는 요청 `payload`의 같은 이름 값이고 `status`는 "Approved"이며 `feed` 필드는 없다([답변 Q4]). 승인 담보 표에서 이 행이 어떻게 보이는지(Issuer type 칸은 `type`에 `issuer`가 빈 문자열이 아니면 " · <issuer>"를 붙인 값, LTV 칸의 "%", Markets 칸)는 LST-001의 표 정의를 따른다 | [기획] APR-002 기획 문서 `applyReq` `S.collat.push({...,status:"Approved"})` · LST-001 기획 문서 `vSettings` `${c.type}${c.issuer?" · "+c.issuer:""}` |
| AC22 | R9 | `collat_remove` 요청이 있다 | APR-002에서 승인되어 반영된다 | 승인 반영 시점에 `col`이 그 담보이고 저장된 `status`가 "Active"인 마켓마다 New Borrow Blocked가 ON(`blocked` = true)이 된다(AC14와 같은 범위, 이미 true면 그대로). 다른 마켓은 바뀌지 않는다. 대상은 반영 시점에 다시 고르므로 모달을 열 때 배너의 n과 다를 수 있고, 요청 `payload`는 `{a}`만 담는다 | [기획] 화면 설명 §7.2 "제외 시 그 담보 마켓 New Borrow Blocked ON" · APR-002 기획 문서 `applyReq` · 범위는 [답변 Q8] · 시점은 [답변 Q11] |
| AC23 | R9 | `collat_remove` 요청이 있다 | APR-002에서 승인되어 반영된다 | 그 담보 마켓의 포지션(`positions`의 원소)은 모든 필드가 반영 전과 같다 | [기획] 화면 설명 §7.2 "기존 포지션 유지" |
| AC24 | R9 | `collat_add` 또는 `collat_remove` 요청이 있다 | APR-002에서 반려된다 | 승인 담보 데이터와 마켓 데이터가 요청 전과 같다 | [기획] 화면 설명 §7.2 "추가 · 제외 = 요청 → 승인" |
| AC25 | R9 | `collat_remove` 요청이 있다 | APR-002에서 승인되어 반영된다 | 그 담보의 `collat` 원소는 지워지지 않고 `status`가 "Removed"가 된다. 승인 담보 표에서 그 행은 남고, LST-001의 표 정의에 따라 Status 칸이 "Removed"이며 [Remove]가 없다 | [기획] APR-002 기획 문서 `applyReq` `col(p.a).status="Removed"` · LST-001 기획 문서 `vSettings` |
| AC26 | R9 | `collat_add` 또는 `collat_remove` 요청이 있다 | APR-002에서 승인된다 | 변경 이력 `setHist` 맨 앞에 1건이 더해진다. `at`은 승인 시각(`now()` 형식), `id`는 요청 id, `item`은 "Approved collateral", `chg`는 요청의 `summary`, `by`는 요청자 역할의 이름, `ap`는 승인한 역할의 이름, `from`은 "Max Borrow: takes after approval · Grade and alerts: after customer notice"다. 기록 동작은 APR-002가 정한다 | [기획] APR-002 기획 문서 `approveReq` `S.setHist.unshift(...)` |
| AC27 | R10 | 어떤 담보에 `status`가 "In Review"인 `collat_remove` 요청(`payload.a`가 그 담보)이 있다 | 승인 담보 표를 본다 | LST-001의 표 정의에 따라 `a`가 그 담보 이름인 행의 Status 칸은 그 행의 `status`와 상관없이 "Removal pending"이고 [Remove]가 그려지지 않는다. 판정은 담보 이름만으로 한다. 그 담보로 두 번째 제거 요청을 만들 수 없다(이름이 같은 원소가 여럿이면 AC48) | [기획] LST-001 기획 문서 `vSettings` `rp?"Removal pending":c.status` · `c.status==="Approved"&&!rp` · 이름 판정은 [답변 Q19] · [코드] web/lib/settings.ts `removalPending` |
| AC28 | R11 | Add collateral 모달에서 다음 중 하나 이상이 JS `trim()` 뒤 빈 문자열이다: Collateral, Issuer type(선택 없음, 값이 빈 "Select…"), Oracle, Max Borrow LTV %, Alert 1 LTV %, Alert 2 LTV %, 그리고 Issuer type이 External일 때의 Issuer | Submit for approval을 누른다 | 토스트 "Fill in all required fields"가 보이고, 요청 목록 · 감사 기록 · 요청 번호가 바뀌지 않으며, 모달은 입력값을 유지한 채 열려 있다. Issuer type이 DAP-issued일 때는 Issuer가 비어도 이 검사에 걸리지 않는다 | [답변 Q1] · [답변 Q3] |
| AC29 | R11 | 필수 칸 검사를 통과했고, LTV 세 값 중 하나 이상을 숫자로 바꾼 값이 0 초과 100 미만이 아니다(0, 음수, 100 이상, Infinity(예: `1e309`), 숫자가 아님 포함) | Submit for approval을 누른다 | 토스트 "LTV steps must be above 0% and below 100%"가 보이고, 요청 목록 · 감사 기록 · 요청 번호가 바뀌지 않으며, 모달은 입력값을 유지한 채 열려 있다. 0 초과 100 미만인 소수(예: 35.5)는 이 검사를 통과한다 | [답변 Q1] |
| AC30 | R11 | Add collateral 입력이 AC28 · AC29 · AC4 중 둘 이상에 걸린다 | Submit for approval을 누른다 | 필수 칸(AC28) → 범위(AC29) → 순서(AC4) 차례로 판정해 처음 걸린 검사의 토스트 하나만 보인다 | [답변 Q1] |
| AC31 | R11, R3 | Collateral · Issuer · Oracle 입력값 앞뒤에 공백이 있다 | 요청을 만든다 | 요청의 `target`, `summary`, `payload`의 `a` · `issuer` · `oracle`에는 JS `trim()`으로 앞뒤 공백을 지운 값이 들어간다. 가운데 공백은 그대로 둔다 | [답변 Q1] |
| AC32 | R1 | Lending Settings 화면(이전에 Add collateral 모달에 값을 넣고 닫았어도 같다) | [+ Add collateral]을 누른다 | Collateral, Issuer, Oracle, Max Borrow LTV %, Alert 1 LTV %, Alert 2 LTV % 칸은 비어 있고, Issuer type은 값이 빈 "Select…"가 선택되어 있으며(선택 없음), Issuer 칸에 `disabled` 속성이 없다 | [답변 Q2] · "Select…"와 Issuer 활성은 [답변 Q17] |
| AC33 | R1, R11 | Add collateral 모달이 열려 있다 | Issuer type을 DAP-issued로 고른다 | Issuer 칸(id `ci`)의 글자가 지워지고 `disabled` 속성이 붙으며, Issuer 칸 옆에 짧은 글자 "DAP-issued"가 보인다. 이 상태로 제출해 요청이 만들어지면 `payload.issuer`는 빈 문자열이다. Issuer type이 External이거나 "Select…"(선택 없음)이면 Issuer 칸에 `disabled` 속성이 없고 옆의 "DAP-issued" 글자도 없다 | [답변 Q3] · 글자 지움 · 옆 글자 · 선택 없음 때 활성은 [답변 Q17] |
| AC34 | R5, R7 | 어떤 담보에 `status`가 "In Review"인 LTV 단계 `settings` 요청이 있다(예: REQ-L-0012 ACRED) | 그 담보 행을 보고 [Remove]를 누른 뒤 Reason을 넣어 제출한다 | 그 행에는 [Remove]가 그려지고 `disabled` 속성이 없다. Remove 모달이 열리고, 제출하면 AC17 규칙대로 `collat_remove` 요청이 만들어진다 | [답변 Q6] |
| AC35 | R1, R5 | 현재 역할이 `ops`, `appr`, `co` 중 하나다 | Lending Settings 화면을 보고 모달에서 요청을 만든다 | [+ Add collateral]과 행의 [Remove]가 그려지고 `disabled` 속성이 없다. 요청이 만들어지고 `by`는 그 역할 키, 감사 기록의 `who` · `role`은 그 역할의 이름 · 표시 이름이다 | [답변 Q7] |
| AC36 | R12 | Add collateral 또는 Remove 모달이 열려 있다 | 현재 역할을 바꾼다 | 모달이 닫히고 요청 목록 · 감사 기록 · 요청 번호가 바뀌지 않는다 | [답변 Q7] |
| AC37 | R3 | Collateral 입력값(앞뒤 공백을 지운 값)이 이미 `collat`에 있는 이름(Approved 또는 Removed)이거나, 검토 중인 `collat_add` 요청의 `target`과 같다 | 다른 검사를 통과한 입력으로 Submit for approval을 누른다 | 거절하지 않는다. AC6 규칙대로 `collat_add` 요청이 만들어진다 | [답변 Q5] |
| AC38 | R13 | Add collateral 모달 또는 Remove 모달이 열려 있다 | Collateral(`ca`), Issuer(`ci`), Oracle(`co`), Reason(`cr`) 칸을 확인한다 | 네 칸에 `maxlength` 속성 500이 있고, 500자(JS `length`)가 찬 칸에는 글자가 더 들어가지 않는다 | [답변 Q13] |
| AC39 | R13 | Remove 모달의 제목 "Remove <담보>" 또는 경고 배너 글자가 한 줄에 들어가지 않는다 | 모달을 연다 | 제목은 줄바꿈 없이 한 줄로 말줄임되어 보이고, 제목 요소의 `title` 속성 값은 말줄임 전 전체 글자와 같다. 값에 HTML 특수 문자가 있어도 `title` 값은 글자 그대로다. 경고 배너는 말줄임하지 않는다(AC44) | [답변 Q13] · 배너 제외는 [답변 Q19] · 특수 문자는 [코드] CLAUDE.md "화면 규칙" `esc()` |
| AC40 | R12 | Add collateral 또는 Remove 모달이 열려 있다 | Esc 키를 누른다 / 모달 바깥을 누른다 | Esc: 모달이 닫히고 요청 목록 · 감사 기록 · 요청 번호가 바뀌지 않는다(Cancel과 같다). 바깥 누름: 모달이 닫히지 않고 입력값이 그대로다 | [답변 Q14] |
| AC41 | R12 | Lending Settings 화면 | 모달을 열고, Tab · Shift+Tab을 누르고, 닫는다 | 열면 첫 입력 칸에 포커스가 있다(Add: `ca`, Remove: `cr`). Tab · Shift+Tab을 반복해도 포커스는 모달 안에서만 돈다. Cancel · ✕ · Esc로 닫으면 포커스가 그 모달을 연 버튼으로 돌아간다. Add collateral을 제출해 닫히면 포커스가 [+ Add collateral]로 돌아간다. Remove를 제출해 닫히면(그 행의 [Remove]는 AC27대로 사라진다) 포커스가 [+ Add collateral]에 있다. 역할 변경(AC36)이나 화면 주소 변경(AC43)으로 닫힐 때의 포커스는 FND-001 공통 모달 동작을 따른다 | [답변 Q14] · Remove 제출 뒤와 역할 · 주소 변경 때는 [답변 Q18] |
| AC42 | R12 | Add collateral 모달의 입력 칸(`ca`, `ct`, `ci`, `co`, `cm`, `c1`, `c2`)에 포커스가 있다 | Enter 키를 누른다(글자 조합(IME) 중의 Enter 포함) | 제출되지 않고 모달도 닫히지 않는다. 요청 목록 · 감사 기록 · 요청 번호가 바뀌지 않는다. Remove 모달의 Reason(`cr`)은 AC45를 따른다 | [답변 Q14] · Reason 제외는 [답변 Q19] |
| AC43 | R12 | 이 기능으로 요청을 만들었거나 모달이 열려 있다 | 새로 고침한다 / 화면 주소를 바꾼다 | 새로 고침 뒤 요청 목록 · 감사 기록 · `seq.req`는 예시 데이터 초기값이다(이 기능이 만든 요청은 남지 않는다). 열려 있던 모달은 새로 고침 · 화면 주소 변경 때 닫힌다 | [답변 Q15] |
| AC44 | R13 | Remove 모달이 열려 있고 경고 배너 문장이 모달 폭의 한 줄에 들어가지 않는다(공백 없는 긴 담보 이름 포함) | 배너를 확인한다 | 배너는 말줄임 없이 여러 줄로 감싸져 AC14의 문장 전체가 보인다. 공백 없는 긴 담보 이름은 단어 중간에서 줄이 바뀌어, 배너 글자가 배너 밖으로 넘치지 않고 모달에 가로 스크롤이 생기지 않는다 | [답변 Q19] |
| AC45 | R12 | Remove 모달의 Reason(`cr`)에 포커스가 있다 | Enter 키를 누른다 | 커서 위치에 줄바꿈이 하나 들어간다. 제출되지 않고 모달도 닫히지 않으며 요청 목록 · 감사 기록 · 요청 번호가 바뀌지 않는다. 제출은 Submit for approval 버튼으로만 된다 | [답변 Q19] |
| AC46 | R11 | Issuer type External에서 Issuer에 글자를 넣었다 | Issuer type을 DAP-issued로 바꾼 뒤 다시 External로 바꾼다 | Issuer 칸은 비어 있고 `disabled` 속성이 없다. 이전 글자는 돌아오지 않는다 | [답변 Q17] |
| AC47 | R1, R11 | Add collateral 모달이 열려 있다 | Issuer type을 바꾸며 Issuer 라벨을 확인한다 | Issuer type이 External이면 Issuer 라벨에 다른 필수 칸과 같은 필수 표시가 있다. DAP-issued이거나 "Select…"(선택 없음)이면 Issuer 라벨에 필수 표시가 없다 | [답변 Q17] |
| AC48 | R14, R10 | `collat`에 `a`가 같은 원소가 둘 이상 있고, 그 이름의 `collat_remove` 요청이 "In Review"다 | 승인 담보 표를 본다 | 그 이름의 모든 행(`status`가 "Removed"인 행 포함)의 Status 칸이 "Removal pending"이고 [Remove]가 없다. 그 요청이 승인 · 반려되어 "In Review"가 아니게 되면 각 행은 자기 `status`대로 보이고, LST-001의 표 정의에 따라 `status`가 "Approved"인 행에는 [Remove]가 있다 | [답변 Q19] · [코드] web/lib/settings.ts `removalPending` · web/views/settings.ts `collatRow` · [기획] LST-001 기획 문서 `vSettings` `c.status==="Approved"&&!rp` |
| AC49 | R14, R9 | `collat_remove` 요청(`payload.a` = 이름)이 있다 | APR-002에서 승인 처리를 실행한다 | 승인 처리 시점에 `collat`에서 `a`가 그 이름인 첫 원소(배열 순서, `status`와 상관없이 고른다)를 본다. 그 원소의 `status`가 "Removed"가 아니면 그 원소만 `status`가 "Removed"가 되고, 같은 이름의 다른 원소는 바뀌지 않으며, 마켓은 AC22대로 바뀐다. 그 원소가 이미 "Removed"이면(뒤에 같은 이름의 Approved 원소가 있어도) APR-002 AC46대로 아무것도 바꾸지 않는다: `collat`, `markets`, 요청 상태("In Review" 그대로), `setHist`, 감사 기록이 그대로이고 토스트 "Changed by another action. Try again."이 뜬다 | [답변 Q19] · [코드] web/lib/review.ts `targetStale` · `applyRequest` · `approveRequest` · APR-002 스펙 AC46 |
| AC50 | R11 | Add collateral 모달에서 Issuer type이 External 또는 DAP-issued다 | Issuer type을 다시 "Select…"로 고른다 | "Select…"를 고를 수 있다. External에서 바꾼 경우 Issuer 칸의 글자는 그대로 남고, 이어서 External로 다시 고르면 그 글자가 칸에 그대로 있다. DAP-issued에서 바꾼 경우 Issuer 칸은 이미 지운 빈 칸 그대로다. 어느 경우든 "Select…"에서는 Issuer 칸에 `disabled` 속성이 없고 필수 표시와 옆 글자 "DAP-issued"가 없다(AC33 · AC47) | [답변 Q20] |
| AC51 | R12 | Remove 모달의 Reason(`cr`)에 포커스가 있고 글자 조합(IME) 중이다 | 조합을 확정하는 Enter를 누른다 | 이 기능은 그 Enter를 막지 않는다(입력 칸의 글자는 브라우저 기본 동작대로 된다). 제출되지 않고 모달도 닫히지 않으며 요청 목록 · 감사 기록 · 요청 번호가 바뀌지 않는다 | [답변 Q21] |
| AC52 | R7 | Remove 모달이 열린 뒤 그 담보의 `collat` 원소 `status`가 "Removed"가 되었거나 그 담보의 `collat_remove` 요청이 "In Review"가 되었다 | Reason에 공백 아닌 글자를 넣고 Submit for approval을 누른다 | 제출을 막지 않는다. AC17 · AC18 규칙대로 `collat_remove` 요청이 만들어진다. 이 요청의 승인 처리는 APR-002의 대상 확인을 따른다 | [답변 Q22] |
| AC53 | R2, R6, R11 | Add collateral 또는 Remove 모달이 열려 있다 | 입력 검사(AC4 · AC16 · AC28 · AC29)에 걸리는 입력으로 Submit for approval을 누른다 | 토스트가 보인 뒤 포커스는 누른 Submit for approval 버튼에 그대로 있다. 처음 걸린 입력 칸으로 옮기지 않는다 | [답변 Q23] |
| AC54 | R11 | Issuer type이 DAP-issued라 Issuer 칸 옆에 "DAP-issued" 글자가 보인다(AC33) | 글자의 모양을 확인한다 | 다른 화면의 비활성 사유 글자와 같은 공통 스타일(`web/styles.css`의 `.why`)로 보이고, 라이트 · 다크 두 테마에서 배경과의 명도 대비가 4.5:1 이상이다 | [답변 Q24] |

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
| EX7 | ACRED 행 [Remove] | 제목 "Remove ACRED", 배너 "On approval, 4 market(s) using ACRED switch to New Borrow Blocked. Existing positions stay." (Active인 MKT-1031, MKT-1120, MKT-1209, MKT-0309A. 만기일이 지난 MKT-1031도 저장 상태가 Active라 센다. Unregistered인 MKT-0909, MKT-0612는 세지 않는다) | AC13, AC14 |
| EX8 | BUIDL 행 [Remove] | 배너 "On approval, 1 market(s) using BUIDL switch to New Borrow Blocked. Existing positions stay." (MKT-0309B, 이미 `blocked` = true여도 센다) | AC14 |
| EX9 | tAAPL 행 [Remove] | 배너 "On approval, 1 market(s) using tAAPL switch to New Borrow Blocked. Existing positions stay." (MKT-T1231) | AC14 |
| EX10 | ACRED Remove, Reason "   " → Submit | 토스트 "Enter a reason". 요청 목록 1건 그대로, `seq.req` = 13, 모달 열림 | AC16 |
| EX11 | BUIDL Remove, Reason "Issuer terms ended" → Submit | 요청 REQ-L-0013. `type` `collat_remove`, `target` "BUIDL", `summary` "Remove BUIDL · Issuer terms ended", `payload` `{a:"BUIDL"}`. 감사 기록 `action` "Request created · Approved collateral remove", `target` "BUIDL". 토스트 "REQ-L-0013 created — waiting in Approvals › Lending" | AC7, AC10, AC11, AC17, AC18 |
| EX12 | EX1 제출 뒤 이어서 BUIDL Remove, Reason " x " → Submit | 두 번째 요청 REQ-L-0014, `summary` "Remove BUIDL · x" (앞뒤 공백을 지운다). 요청 목록 순서는 REQ-L-0014, REQ-L-0013, REQ-L-0012. `seq.req` = 15 | AC6, AC7, AC17, AC18 |
| EX13 | EX1 제출 뒤 `co`(Dana Park)가 REQ-L-0013을 APR-002에서 승인 | `collat`은 4건이고 맨 뒤가 `{a:"APLD", type:"External", issuer:"Ondo", oracle:"Chainlink · 0x88a1…", max:35, a1:40, a2:45, status:"Approved"}`. 승인 담보 표의 마지막 행(LST-001 정의): "APLD", "External · Ondo", "35%", "40%", "45%", "0", "Approved", [Remove]. `setHist` 맨 앞: `id` "REQ-L-0013", `item` "Approved collateral", `chg` "Add APLD · External · 35/40/45", `by` "Ops Lee", `ap` "Dana Park", `from` "Max Borrow: takes after approval · Grade and alerts: after customer notice". `setHist`는 4건 | AC21, AC26 |
| EX14 | EX11 제출 뒤 `co`(Dana Park)가 REQ-L-0013을 APR-002에서 승인 | BUIDL의 `collat` 원소가 남고 `status` "Removed". 표의 BUIDL 행 Status "Removed", [Remove] 없음. MKT-0309B `blocked` = true(이미 true). POS-0077은 모든 필드가 그대로. `setHist` 맨 앞: `id` "REQ-L-0013", `item` "Approved collateral", `chg` "Remove BUIDL · Issuer terms ended", `by` "Ops Lee", `ap` "Dana Park" | AC22, AC23, AC25, AC26 |
| EX15 | EX11 제출 직후(승인 전) 승인 담보 표 | BUIDL 행 Status "Removal pending", [Remove] 없음. ACRED · tAAPL 행은 Status "Approved"와 [Remove]가 그대로 있다(ACRED는 검토 중인 LTV 단계 요청 REQ-L-0012가 있어도 [Remove]가 있다) | AC27, AC34 |
| EX16 | Add: EX1에서 Collateral "  APLD ", Issuer " Ondo", Oracle "Chainlink · 0x88a1… " → Submit | 요청 REQ-L-0013. `target` "APLD", `summary` "Add APLD · External · 35/40/45", `payload` `{a:"APLD", type:"External", issuer:"Ondo", oracle:"Chainlink · 0x88a1…", max:35, a1:40, a2:45}` | AC6, AC31 |
| EX17 | Add: EX1에서 Oracle "   " → Submit | 토스트 "Fill in all required fields". 요청 목록 1건 그대로, `seq.req` = 13, 감사 기록 0건, 모달 열림(입력값 유지) | AC28 |
| EX18 | Add: EX1에서 Issuer 빈칸(Issuer type External) → Submit | EX17과 같다 | AC28 |
| EX19 | [+ Add collateral]로 연 직후 Issuer type을 고르지 않고 나머지 칸만 EX1 값으로 채워 Submit | 연 직후 모든 칸이 비어 있고 Issuer type은 "Select…"(선택 없음), Issuer 칸 활성. 제출 결과는 EX17과 같다 | AC28, AC32 |
| EX20 | Add: EX1에서 Max 0 → Submit | 토스트 "LTV steps must be above 0% and below 100%". 요청 목록 1건 그대로, `seq.req` = 13, 감사 기록 0건, 모달 열림 | AC29 |
| EX21 | Add: EX1에서 Alert 2 100, 또는 Alert 2 1e309 → Submit | EX20과 같다(100은 100 미만이 아니고, 1e309는 Infinity) | AC29 |
| EX22 | Add: EX1에서 Max 35.5 → Submit | 요청 REQ-L-0013, `summary` "Add APLD · External · 35.5/40/45", `payload.max` 35.5 | AC8, AC29 |
| EX23 | Add: EX1에서 Collateral 빈칸, Max 120 → Submit | 토스트 "Fill in all required fields" 하나만 보인다(범위 · 순서 안내 없음) | AC30 |
| EX24 | Add: EX1에서 Max 120 → Submit | 토스트 "LTV steps must be above 0% and below 100%" 하나만 보인다(120 > 40이라 순서도 어긋나지만 순서 안내 없음) | AC30 |
| EX25 | Add: Collateral "ACRED", Issuer type "DAP-issued", Oracle "Chainlink NAV", Max 40, Alert 1 45, Alert 2 50 → Submit | DAP-issued를 고르면 Issuer 칸 `disabled`. 거절되지 않고 요청 REQ-L-0013, `target` "ACRED", `summary` "Add ACRED · DAP-issued · 40/45/50", `payload.issuer` "" | AC33, AC37 |
| EX26 | ACRED 행 [Remove](REQ-L-0012 In Review), Reason "Program closed" → Submit | [Remove]가 그려져 있고 활성. 요청 REQ-L-0013, `type` `collat_remove`, `target` "ACRED", `summary` "Remove ACRED · Program closed". 요청 목록 순서 REQ-L-0013, REQ-L-0012 | AC17, AC18, AC34 |
| EX27 | BUIDL Remove, Reason "line1\nline2"(가운데 줄바꿈 하나) → Submit | 요청 REQ-L-0013, `summary` "Remove BUIDL · line1 line2" | AC18 |
| EX28 | BUIDL Remove, Reason "\u3000\n"(전각 공백과 줄바꿈만) → Submit | EX10과 같다(토스트 "Enter a reason", 요청 없음) | AC16 |
| EX29 | 현재 역할 `appr`(Sara Kim), EX1 입력 → Submit | 요청 REQ-L-0013, `by` "appr". 감사 기록 `who` "Sara Kim", `role` "Approver" | AC35 |
| EX30 | Add 모달에 EX1 값을 넣고 제출 전에 역할을 `appr`로 바꾼다 | 모달이 닫힌다. 요청 목록 1건 그대로, `seq.req` = 13, 감사 기록 0건 | AC36 |
| EX31 | EX1 제출 뒤 새로 고침 | 요청 목록은 REQ-L-0012 1건, `seq.req` = 13, 이 기능이 남긴 감사 기록 없음 | AC43 |
| EX32 | Add 모달에 EX1 값을 넣고 Cancel 뒤 [+ Add collateral]을 다시 누른다 | 모든 칸이 비어 있고 Issuer type은 "Select…"(선택 없음). 포커스는 Collateral(`ca`) | AC32, AC41 |
| EX33 | BUIDL Remove, Reason "  Issuer terms ended \n" → Submit | 요청 REQ-L-0013, `summary` "Remove BUIDL · Issuer terms ended" (줄바꿈을 공백으로 바꾼 뒤 앞뒤 공백을 지운다) | AC18 |
| EX34 | Add: EX1 값을 넣은 뒤(Issuer "Ondo") Issuer type을 DAP-issued로 바꾸고 다시 External로 바꿔 Submit | DAP-issued일 때 Issuer 칸 빈칸 · `disabled`, 옆에 "DAP-issued", Issuer 라벨 필수 표시 없음. External로 되돌리면 Issuer 칸 빈칸 · 활성, 필수 표시 있음. 제출 결과는 EX17과 같다(토스트 "Fill in all required fields") | AC28, AC33, AC46, AC47 |
| EX35 | EX11 제출 | 모달이 닫히고 BUIDL 행에 [Remove]가 없으며, 포커스는 [+ Add collateral]에 있다 | AC41 |
| EX36 | EX7을 폭 1280px 화면에서 연다 | 배너 "On approval, 4 market(s) using ACRED switch to New Borrow Blocked. Existing positions stay."가 "…" 없이 전체가 보인다(필요하면 여러 줄). 배너에 가로 스크롤 없음 | AC44 |
| EX37 | BUIDL Remove, Reason에 "a" 입력 → Enter → "b" 입력, 그 뒤 Submit | Enter 뒤 모달 열림, 요청 목록 1건 그대로, `seq.req` = 13, Reason 값 "a\nb". Submit 뒤 요청 REQ-L-0013, `summary` "Remove BUIDL · a b" | AC18, AC45 |
| EX38 | EX25 제출 뒤 `co`(Dana Park)가 REQ-L-0013을 승인. 이어서 `ops`가 넷째 행(새 ACRED)의 [Remove]를 누르고 Reason "Duplicate" → Submit. 그 뒤 `co`가 REQ-L-0014를 승인 | 승인 뒤 `collat`은 4건이고 첫째와 넷째가 "ACRED"(둘 다 Approved). 넷째 행 Remove 모달의 배너 n은 4(EX7과 같다). 요청 REQ-L-0014, `summary` "Remove ACRED · Duplicate", `payload` `{a:"ACRED"}`. 승인 전 표: 첫째 · 넷째 ACRED 행 모두 Status "Removal pending", [Remove] 없음. REQ-L-0014 승인 뒤: 첫째 ACRED `status` "Removed"(표 Status "Removed", [Remove] 없음), 넷째 ACRED `status` "Approved" 그대로(표 Status "Approved", [Remove] 있음). MKT-1031 · MKT-1120 · MKT-1209 · MKT-0309A `blocked` = true | AC27, AC48, AC49 |
| EX39 | EX38에 이어 `ops`가 넷째 ACRED 행의 [Remove]를 누르고 Reason "Duplicate 2" → Submit. 그 뒤 `co`가 확인 항목을 모두 체크하고 REQ-L-0015의 [Approve]를 누른다 | 요청 REQ-L-0015, `summary` "Remove ACRED · Duplicate 2". 승인 전 표: 첫째 ACRED 행(`status` Removed)과 넷째 ACRED 행 모두 Status "Removal pending", [Remove] 없음. 승인 처리: 첫째 ACRED가 이미 Removed라 토스트 "Changed by another action. Try again.". 넷째 ACRED `status` "Approved" 그대로, REQ-L-0015 `status` "In Review" 그대로, `setHist` · 감사 기록 · `markets`는 승인 처리 전과 같다 | AC48, AC49 |
| EX40 | Add: EX1 값을 넣은 뒤(Issuer "Ondo") Issuer type을 "Select…"로 바꿔 Submit, 이어서 Issuer type을 External로 바꿔 Submit | "Select…"일 때 Issuer 칸 "Ondo" · 활성, 필수 표시 없음. 첫 Submit: 토스트 "Fill in all required fields", 요청 목록 1건 그대로, `seq.req` = 13. External로 되돌리면 Issuer 칸 "Ondo" 그대로. 둘째 Submit: EX1과 같은 요청 REQ-L-0013(`payload.issuer` "Ondo") | AC28, AC50 |
| EX41 | EX3 | 토스트 "Steps must increase: Max < Alert 1 < Alert 2" 뒤 포커스는 Submit for approval 버튼에 있다 | AC53 |

## 5. 인터페이스·데이터 변경

예시 데이터에 새 필드를 더하지 않는다. 이 기능이 만들고 다른 스펙(APR-001, APR-002)이 읽는 데이터 형식은 아래와 같다.

요청 한 건(`requests`의 원소, 공통 문서 6장 형식)

| 필드 | `collat_add` | `collat_remove` |
|---|---|---|
| `id` | "REQ-L-" + `seq.req` 네 자리 | 같다 |
| `type` | `collat_add` | `collat_remove` |
| `target` | 담보 이름(앞뒤 공백을 지운 Collateral 입력값) | 담보 이름 |
| `summary` | "Add <a> · <type> · <max>/<a1>/<a2>" | "Remove <a> · <Reason 입력값(줄바꿈은 공백 하나로 바꾼 뒤 앞뒤 공백을 지움)>" |
| `payload` | `{a, type, issuer, oracle, max, a1, a2}` (`max` · `a1` · `a2`는 0 초과 100 미만의 숫자 %, `feed` 없음) | `{a}` (영향 마켓 목록은 담지 않는다. 반영 때 다시 고른다) |
| `by` | 현재 역할 키 | 같다 |
| `at` | `now()` 형식 "MM-DD HH:MM" | 같다 |
| `status` | "In Review" | 같다 |

- `collat_add`의 `payload` 필드 이름은 승인 담보 데이터 `collat`의 필드 이름과 같다(`a`, `type`, `issuer`, `oracle`, `max`, `a1`, `a2`).
- 감사 기록 한 건(`audit`의 원소): `{at, who, role, action, target, reason}`. 형식은 공통 문서 8장 `audit`이며 FND-001이 제공한다.
- 화면 컨트롤의 고정 id: Add 모달 `ca`, `ct`, `ci`, `co`, `cm`, `c1`, `c2`. Remove 모달 `cr`. `ca` · `ci` · `co` · `cr`은 `maxlength` 500이다(AC38).
- 요청 · 감사 기록 · `seq.req`는 메모리에만 두고 저장하지 않는다(AC43).
- 요청 유형의 표시 이름, 승인 역할(`co`), 승인 확인 항목은 `web/data/sample.js`의 `RT`를 쓴다.
- 승인 반영 때 APR-002가 쓰는 값(이 스펙이 만들지 않는다): `collat` 원소의 `status`("Approved", "Removed"), `markets` 원소의 `blocked`, `setHist` 원소 `{at, id, item, chg, by, ap, from}`. `collat_add` 반영 원소에는 `feed`가 없다(Q4 답변).

### 5.1 입력 계약

- 보장하는 곳:
  - 화면 데이터(`collat`, `markets`, `requests`, `seq`): 앞단에서 검증한다. `web/data/sample.js`가 공통 문서 7장의 형식으로 제공하며, 이 기능은 형식이 맞는 데이터만 받는다고 본다.
  - 모달 입력값: 이 기능이 처리한다. 사용자가 무엇을 입력하든 예외를 내지 않는다. 검사 규칙은 AC4 · AC16 · AC28 · AC29이고 차례는 AC30이다. 글자 칸의 앞뒤 공백은 AC31대로 지운다.
- 실제로 들어올 수 있는 형식 이탈:
  - 그 담보를 쓰는 마켓이 없다(n = 0).
  - DAP-issued 담보의 `issuer`가 빈 문자열이다.
  - `collat` 원소에 `feed`가 없다(주식 피드가 아닌 담보).

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 | 근거 |
|---|---|---|
| LTV 세 값의 순서가 맞지 않음(같은 값 포함) | AC4. 요청을 만들지 않고 토스트로 안내, 모달 유지 | [기획] 프로토타입 `addCollat` |
| Reason이 비었거나 공백뿐 | AC16. 요청을 만들지 않고 토스트로 안내, 모달 유지 | [기획] 프로토타입 `rmCollat` |
| 필수 칸(Collateral, Issuer type, Oracle, LTV 3칸, External일 때 Issuer)이 비었거나 공백뿐 | AC28. 토스트 "Fill in all required fields", 요청 없음, 모달 유지 | [답변 Q1] · [답변 Q3] |
| LTV가 0 이하 · 100 이상 · Infinity · 숫자가 아님 | AC29. 토스트 "LTV steps must be above 0% and below 100%", 요청 없음. 0 초과 100 미만 소수는 허용 | [답변 Q1] |
| 검사 여러 개가 겹침 | AC30. 필수 칸 → 범위 → 순서 차례로 첫 사유 하나만 보인다 | [답변 Q1] |
| Issuer type이 DAP-issued | AC33. Issuer 글자를 지우고 칸 `disabled`, 옆에 "DAP-issued" 글자, `payload.issuer`는 빈 문자열 | [답변 Q3] · [답변 Q17] |
| Issuer type을 External → DAP-issued → External로 바꿈, 또는 선택 없음("Select…") | AC46 · AC47 · AC33. 이전 Issuer 글자는 돌아오지 않는다. 선택 없음이면 Issuer 칸은 활성이고 필수 표시는 External일 때만 있다 | [답변 Q17] |
| Issuer type을 External이나 DAP-issued에서 다시 "Select…"로 바꿈 | AC50. 고를 수 있다. External에서 바꾸면 Issuer 글자가 남아 External로 돌아와도 그대로다. DAP-issued에서 바꾸면 빈 칸이 활성으로 돌아온다 | [답변 Q20] |
| 입력 검사에 걸려 토스트가 보임 | AC53. 포커스는 누른 Submit for approval 버튼에 남는다 | [답변 Q23] |
| Remove 모달이 열린 사이 그 담보가 Removed가 되거나 그 담보의 `collat_remove`가 검토 중이 됨 | AC52. 제출을 막지 않고 요청을 만든다. 승인 때 APR-002 대상 확인이 거른다. 이 화면에서는 역할 변경 · 주소 변경 · 새로 고침이 모달을 닫아 실제로는 생기지 않는다 | [답변 Q22] |
| 승인 담보에 이름이 같은 원소가 여럿(AC37로 생김) | AC48 · AC49. 완료된 LST-001 · APR-002 구현대로 한다. Removal pending 표시는 그 이름의 모든 행(Removed 행 포함)에 보인다. 제거 승인은 그 이름의 첫 원소만 Removed로 바꾸고 Active 마켓을 막는다. 첫 원소가 이미 Removed이면 승인 처리가 APR-002 AC46대로 아무것도 바꾸지 않아(토스트 "Changed by another action. Try again.") 뒤쪽의 같은 이름 원소는 이 기능으로 제거할 수 없다. 이 스펙은 두 스펙의 동작을 바꾸지 않는다 | [답변 Q19] · [코드] web/lib/settings.ts `removalPending` · web/lib/review.ts `targetStale` · `applyRequest` |
| 이미 승인 담보에 있는 이름, 검토 중인 `collat_add`와 같은 이름, Removed 담보의 이름으로 추가 | AC37. 막지 않고 요청을 만든다. 승인자가 확인한다 | [답변 Q5] |
| 같은 담보에 검토 중인 `collat_remove`가 있음 | AC27. [Remove]가 없어 두 번째 제거 요청을 만들 수 없다 | [기획] LST-001 기획 문서 `vSettings` |
| Removed 담보 행 | AC25. [Remove]가 없다 | [기획] LST-001 기획 문서 `vSettings` |
| 같은 담보에 검토 중인 LTV 단계 `settings` 요청이 있는 상태에서 Remove | AC34. 잠그지 않는다. [Remove]가 그대로 있고 제거 요청을 만들 수 있다 | [답변 Q6] |
| 그 담보의 마켓이 없음 | 배너의 n은 0이다. 제출은 AC16 · AC17 규칙대로 한다 | [기획] 프로토타입 `rmCollat` `ms.length` |
| 모달을 연 뒤 또는 승인 전에 그 담보의 마켓 상태가 바뀜 | AC22. 배너의 n은 모달을 열 때 세고, 막는 마켓은 승인 반영 때 다시 고른다. `payload`는 `{a}` 그대로다 | [답변 Q11] |
| 제거 승인 뒤 그 담보 마켓의 New Borrow Blocked OFF(`toggle_on`) 요청, 반영 시점에 그 마켓에 검토 중인 `toggle_on`, Removed 담보의 마켓 등록(`mkt_register`) | 이 기능은 막지 않는다. 모두 그대로 허용하고 승인자가 확인한다. 각 요청의 생성 · 승인 동작은 해당 스펙(MKT-002 · MKT-003 · APR-002)의 규칙을 따른다 | [답변 Q12] |
| 아주 긴 Collateral · Issuer · Oracle · Reason | AC38. 입력 칸 `maxlength` 500으로 더 입력하지 못한다. 모달 제목의 긴 글자는 AC39대로 말줄임과 `title` 속성, 배너는 AC44대로 말줄임 없이 여러 줄로 감싼다 | [답변 Q13] · [답변 Q19] |
| 전각 공백 · 줄바꿈만 있는 Reason, 줄바꿈이 든 Reason | AC16. JS `trim()` 기준이라 공백뿐으로 보고 거절한다. 줄바꿈이 든 Reason은 AC18대로 줄바꿈을 공백 하나로 바꾸고 앞뒤 공백을 지워 저장한다 | [답변 Q13] · [답변 Q16] |
| 입력 칸에서 Enter 키, Esc 키, 모달 바깥 누름 | AC40 · AC42 · AC45. Add 모달 입력 칸의 Enter(IME 조합 중 포함)는 아무 동작이 없다. Reason의 Enter는 줄바꿈을 넣고 제출하지 않는다. Reason의 IME 조합 확정 Enter는 막지 않고 브라우저 기본 동작에 맡긴다(AC51). Esc는 Cancel과 같이 닫는다. 바깥 누름으로는 닫히지 않는다 | [답변 Q14] · [답변 Q19] · [답변 Q21] |
| Remove 제출 뒤 연 버튼([Remove])이 사라짐 | AC41. 포커스는 [+ Add collateral]에 둔다 | [답변 Q18] |
| `seq.req`가 10000 이상 | AC7. 자르지 않고 "REQ-L-10000"처럼 붙인다 | [기획] 공통 문서 8장 `newReq` `padStart(4,"0")` |
| 새로 고침 뒤 만든 요청 · 감사 기록 · `seq.req`, 모달이 열린 채 새로 고침 · 화면 주소 변경 | AC43. 메모리에만 두므로 예시 데이터 초기값으로 돌아간다. 열린 모달은 닫힌다 | [답변 Q15] |
| Submit for approval을 연달아 누름 | 첫 제출에서 요청을 만들고 모달이 닫히므로(AC11) 같은 모달로 요청이 두 번 생기지 않는다 | [기획] 프로토타입 `newReq(...);closeM()` |
| 요청을 만들 권한이 없는 역할 | AC35. `ops` · `appr` · `co` 모두 요청을 만들 수 있다. 버튼을 숨기거나 비활성으로 두지 않는다 | [답변 Q7] |
| 모달을 연 뒤 역할이 바뀜 | AC36. 모달이 닫혀 제출할 수 없다. 요청 · 감사 기록 · 요청 번호가 바뀌지 않는다 | [답변 Q7] |
| 외부 호출 실패 | 이 레포에는 백엔드 · 체인 호출이 없다. 요청 생성은 화면 상태 안에서 끝난다 | [기획] 공통 문서 7장 "실제 체인 조회와 백엔드 연동은 이번 범위 밖" |
| 입력값에 HTML 특수 문자 | AC20. 글자 그대로 보인다 | [코드] CLAUDE.md "화면 규칙" |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | Add collateral 입력 검사 범위를 정해 주세요. 프로토타입은 LTV 순서만 검사하고, 필수 표시가 있는 칸이 비어도 요청을 만듭니다(빈 LTV 칸은 0으로 바뀌어 Max 0 · Alert 1 40 · Alert 2 45 같은 값이 통과). (1) 필수 칸이 비면 거절하는지와 안내 문구 (2) LTV 허용 범위(예: 0 초과 100 미만)와 소수 허용 여부, Infinity(예: `1e309`는 Alert 2로 순서 검사를 통과) 처리 (3) 앞뒤 공백을 지우는지 (4) 검사가 여러 개 걸릴 때 어느 안내를 먼저(또는 모두) 보이는지 — D10에서 정한 부분((4)): 한 순서로 판정하고 첫 사유만 보인다: 권한 → 대상 상태 → 잠금 → 동시 변경 → 입력 검사. — D11에서 정한 부분((3)): (나) 앞뒤 공백을 지우고 저장하며 공백만이면 빈 값으로 본다. 공백 범위는 JS trim() 기준, 가운데 공백은 그대로 둔다. — D42에서 정한 부분((2)): 순서 검사에 더해, LTV 단계는 0 초과 100 미만, 최소 금액은 0 초과를 검사하고 어긋나면 settingsCheck가 실패 문구를 돌려준다. | (1) 필수 칸(Collateral, Issuer type, Oracle, LTV 3칸, External일 때 Issuer)이 trim 뒤 비면 요청을 만들지 않고 토스트 "Fill in all required fields"를 보인다. (2) LTV는 소수를 허용하고 LST-001 settingsCheck와 같은 범위(0 초과 100 미만, D42)를 벗어나면(Infinity 포함) 토스트 "LTV steps must be above 0% and below 100%"를 보이며, 입력 검사는 필수 칸 → 범위 → 순서 차례로 첫 사유만 보인다. (테스트 판단: Claude) (반영: R11, AC4, AC6, AC8, AC9, AC28~AC31, 5장, 5.1, 6장, EX16~EX24) |
| Q2 | Add collateral 모달을 열 때 입력 칸의 초기값을 빈칸으로 둘지, 프로토타입 값(APLD · External · Ondo · "Chainlink · 0x88a1…" · 35 · 40 · 45)으로 채울지 정해 주세요. Issuer type의 초기 선택값(프로토타입은 External)도 함께 정해 주세요 | (가) 빈 칸으로 연다. 데이터에 기본값이 있는 칸은 (다) 데이터 값을 넣는다(예: Min Deposit은 globals.minLend). (공통 결정 D22, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC3, AC32, EX19, EX32. 이 모달에는 데이터 기본값이 있는 칸이 없다. 선택 없음의 표시는 Q17) |
| Q3 | Issuer 칸 규칙을 정해 주세요. 화면 설명은 "외부 발행(발행사)"라고 하지만 프로토타입은 Issuer를 필수로 두지 않습니다. (1) External일 때 필수인지 (2) DAP-issued일 때 칸을 비활성으로 두거나 값을 비우는지 | (1) External이면 Issuer를 필수로 보고 비면 Q1의 필수 칸 토스트를 보인다. (2) DAP-issued면 Issuer 칸을 disabled로 두고 `payload.issuer`는 빈 문자열로 저장한다. (테스트 판단: Claude) (반영: R11, AC9, AC28, AC33, 6장, EX18, EX25. 필수 표시 · 선택 없음 때 상태 · 값 처리는 Q17) |
| Q4 | Oracle 입력 방식과 피드 종류를 정해 주세요. 프로토타입은 자유 입력 한 칸이고, 승인 담보 데이터의 `feed`("24/5" 주식 피드 여부)를 받지 않습니다. `feed`는 오라클 지연 판정(공통 문서 8장 `is245`)에 쓰입니다. 추가 모달에서 피드 종류를 받아야 하는지, 받는다면 선택지는 무엇인지 | 프로토타입대로 Oracle은 자유 입력 한 칸으로 두고 피드 종류(`feed`)는 받지 않는다. 새 담보는 `feed` 없이 저장한다. (테스트 판단: Claude) (반영: AC9, AC21, 5장) |
| Q5 | 이미 승인 담보에 있는 이름(예: ACRED), 검토 중인 `collat_add`와 같은 이름, 제거 승인으로 Removed가 된 담보의 이름으로 추가 요청을 올리면 거절하는지 정해 주세요. 거절한다면 안내 문구와, 이름 비교에서 대소문자 · 앞뒤 공백을 구분하는지. 허용하면 같은 이름의 `collat` 원소가 둘 이상 생길 수 있습니다 | (a) 막지 않고 승인자가 확인한다(프로토타입). (공통 결정 D20, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC37, 6장, EX25) |
| Q6 | 그 담보의 LTV 단계 `settings` 요청(예: REQ-L-0012 "ACRED LTV steps")이 검토 중일 때 [Remove]를 잠그는지 정해 주세요. 화면 설명 §7.1은 "대기 중인 항목만 잠금(예: ACRED LTV 단계)"이라고 하고, LST-001 기획 문서 `vSettings`는 이 경우에도 [Remove]를 그립니다. 잠근다면 숨기는지 비활성으로 두는지, 비활성이면 `disabled` 속성인지 `aria-disabled`인지와 Tab 포커스가 가는지. (검토 중인 `collat_remove`가 있는 담보는 LST-001 `vSettings`로 정해져 AC27로 옮겼습니다) — D6에서 정한 부분(잠글 때 비활성 속성 부분): (가) disabled 속성. 비활성 이유가 있으면 옆에 짧은 글자(예: Pending)를 함께 보여 색만으로 구분하지 않는다. | 잠그지 않는다. 잠금은 대기 중인 항목(그 담보의 LTV steps)에만 걸리므로 LTV 단계 요청이 검토 중이어도 [Remove]는 프로토타입대로 그대로 둔다. (테스트 판단: Claude) (반영: AC34, 6장, EX15, EX26) |
| Q7 | [+ Add collateral]과 [Remove]로 요청을 만들 수 있는 역할을 정해 주세요. 기획서의 LST-01 화면은 `ops` 역할로만 그려져 있습니다. (1) `appr`, `co` 역할에서 버튼을 숨기는지, 비활성으로 두는지(속성과 Tab 포커스 포함), 그대로 두는지. `co`가 만들면 공통 문서 4장 "자기 요청 승인 불가" 때문에 승인할 역할이 없어집니다 (2) 모달을 연 뒤 역할이 바뀐 상태에서 제출하면 권한 확인을 입력 검사보다 먼저 하는지와 안내 문구 — D8에서 정한 부분((1)): (가) 모든 Admin 역할(ops, appr, co)에 허용한다(프로토타입). — D10에서 정한 부분((2) 권한 확인과 입력 검사의 순서): 한 순서로 판정하고 첫 사유만 보인다: 권한 → 대상 상태 → 잠금 → 동시 변경 → 입력 검사. — D24에서 정한 부분((2) 역할 변경 뒤 제출 부분): (a) 모달을 닫는다. | 문서대로: D8(ops·appr·co 모두 허용, 숨기거나 비활성으로 두지 않음), D10(권한 확인 → 입력 검사 순서), D24(모달이 열린 뒤 역할이 바뀌면 모달을 닫음). (테스트 판단: Claude) (반영: R12, AC35, AC36, 6장, EX29, EX30) |
| Q8 | 제거 시 영향 마켓의 범위를 확인해 주세요. 화면 설명 §7.2는 "그 담보 마켓 New Borrow Blocked ON"이고, 범위 목록("영향받는 Active 마켓"), 프로토타입 `rmCollat`, APR-002 기획 문서 `applyReq`는 저장 상태가 Active인 마켓만 다룹니다. 기획 문서의 우선 규칙에 따라 스펙은 화면 설명대로 그 담보의 모든 마켓으로 적었습니다(AC14, AC22, EX7: ACRED 6개). (1) 그 담보의 Unregistered 마켓(예: MKT-0909, MKT-0612)을 넣는지 (2) 만기가 지난 마켓과 이미 Blocked인 마켓을 수에 넣는지 (3) 마켓 이름 목록도 보이는지, 수만 보이는지. Active로 정하면 APR-002 `applyReq`와 같아지고, 모든 마켓으로 정하면 APR-002도 함께 고쳐야 합니다 | "그 담보 마켓"을 지금 운영 중인 마켓으로 보고, 저장 상태가 Active인 그 담보의 마켓만 센다. 승인 때 New Borrow Blocked ON이 되는 범위(APR-002 `applyReq`, Active만)와 같다. 배너에는 수만 보인다. (테스트 판단: Claude) (반영: AC14, AC22, EX7, 0절) |
| Q11 | 영향 마켓 집합을 정하는 시점을 정해 주세요. 배너의 n은 모달을 열 때 세고, APR-002 `applyReq`는 승인 반영 때 다시 고릅니다. 그 사이에 마켓 상태가 바뀌면(등록 승인, 만기) 요청자 · 승인자가 본 수와 실제로 막히는 마켓이 다를 수 있습니다. (1) 반영 때 다시 고름 (2) 요청 때 마켓 id 목록을 `payload`에 담아 그 목록만 막음(5절 `payload` `{a}` 변경) 중 무엇인지 | (1) 반영 때 다시 고른다(프로토타입 `applyReq`대로). `payload`는 `{a}` 그대로 둔다. (테스트 판단: Claude) (반영: AC22, 5장, 6장) |
| Q12 | 제거 승인으로 막힌 마켓에 New Borrow Blocked OFF(`toggle_on`) 요청을 올릴 수 있는지, 반영 시점에 그 마켓에 검토 중인 `toggle_on`이 있으면 어떻게 하는지, Removed 담보의 마켓 등록(`mkt_register`)을 허용하는지 정해 주세요. 허용하면 승인 담보에서 빠진 담보로 신규 대출이 다시 열릴 수 있습니다. MKT-002 · MKT-003 · APR-002와 함께 정할 일입니다 | 막지 않고 승인자가 확인한다(프로토타입, D20과 같은 방식). 제거 승인으로 막힌 마켓의 `toggle_on` 요청, 반영 시점의 검토 중 `toggle_on`, Removed 담보의 `mkt_register`를 모두 그대로 허용한다. (테스트 판단: Claude) (반영: 6장) |
| Q13 | Collateral · Issuer · Oracle · Reason의 최대 길이와 넘을 때의 처리(거절 문구 또는 말줄임), 모달 제목 · 배너에서 긴 값의 표시를 정해 주세요. Reason의 "공백뿐" 판정에 전각 공백(U+3000)과 줄바꿈을 넣는지도 정해 주세요(JS `trim()`은 둘 다 지웁니다) — D9에서 정한 부분(길이 부분): 상한 500자(JS length), 입력 칸 maxlength로 더 입력하지 못하게 막는다. 줄바꿈은 공백 하나로 바꿔 저장한다. — D11에서 정한 부분(공백뿐 판정 범위): (나) 앞뒤 공백을 지우고 저장하며 공백만이면 빈 값으로 본다. 공백 범위는 JS trim() 기준, 가운데 공백은 그대로 둔다. — D28에서 정한 부분(모달 제목 및 배너 표시 부분): (가) 말줄임으로 보이고 title 속성으로 전체 값을 보인다. 표는 .table-wrap 규칙으로 충분하다. 메뉴 숫자는 99+로 줄인다. | 문서대로: D9(500자, maxlength, 줄바꿈은 공백 하나), D11(JS trim() 기준이라 전각 공백·줄바꿈도 공백으로 봄), D28(모달 제목·배너는 말줄임과 title 속성). (테스트 판단: Claude) (반영: R13, AC16, AC18, AC38, AC39, 5장, 6장, EX27, EX28. Reason 앞뒤 공백 저장은 Q16) |
| Q14 | 입력 칸에서 Enter 키로 제출하는지 정해 주세요. Remove의 Reason은 여러 줄 입력이고, 글자 조합(IME) 확정 Enter가 제출로 오인될 수 있습니다. 모달을 열 때 포커스 위치와 Esc 동작을 FND-001 모달 부품에 맡기는지도 함께 정해 주세요 | FND-001 공통 모달 부품을 따른다. Esc로 닫고(Cancel과 같은 결과) 바깥 클릭으로는 닫지 않는다. 열 때 첫 입력 칸(없으면 첫 버튼)에 포커스, Tab 포커스는 모달 안에 가두고, 닫으면 연 버튼으로 포커스를 돌린다. 입력 칸 Enter는 아무 동작 없음, IME 조합 중 Enter는 무시한다. (공통 결정 D5, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R12, AC40~AC42, 6장, EX32. Remove 제출 뒤 포커스는 Q18) |
| Q15 | 새로 고침이나 화면 이동 뒤 이 기능이 만든 요청 · 감사 기록 · `seq.req`가 남는지 정해 주세요. 남지 않으면 `seq.req`가 13으로 돌아가 같은 요청 id가 다시 나옵니다. FND-001이 정할 일이면 그렇게 적겠습니다 | (가) 메모리에만 둔다(새로 고침하면 예시 데이터 초기값). 열린 모달은 새로 고침·화면 주소 변경 때 닫는다. (공통 결정 D7, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R12, AC43, 5장, 6장, EX31) |
| Q16 | (Q13 반영 중 생김) Remove의 Reason을 저장할 때 앞뒤 공백을 지우는지 정해 주세요. Q1은 Add 칸에 공통 결정 D11("앞뒤 공백을 지우고 저장")을 적용했지만, Q13 답은 Reason에 D11의 "공백뿐 판정" 부분만 인용했습니다. 지금 AC18은 프로토타입대로 지우지 않습니다(EX12 `summary` "Remove BUIDL ·  x "). 지우면 EX12는 "Remove BUIDL · x"가 됩니다  | 지운다. Add 칸과 같이 공통 결정 D11대로 앞뒤 공백을 지우고 저장한다(줄바꿈을 공백으로 바꾼 뒤 지운다). 가운데 공백은 그대로 둔다. (테스트 판단: Claude) (반영: AC18, 5장, 6장, EX12, EX33) |
| Q17 | (Q2 · Q3 반영 중 생김) Issuer type이 선택 없이 열릴 때(AC32)와 Issuer 칸에 대해 정해 주세요. (1) 선택 없음 상태를 선택 상자에서 어떻게 보이는지(빈 칸 / "Select…" 같은 안내 선택지) (2) 선택 없음일 때 Issuer 칸이 활성인지 (3) External일 때 Issuer 칸에 필수 표시를 하는지(AC2는 Issuer에 필수 표시가 없다고 적음) (4) External에서 Issuer를 입력한 뒤 DAP-issued로 바꾸면 칸의 글자를 지우는지, 다시 External로 바꾸면 이전 글자가 돌아오는지  | (1) 선택 상자 첫 선택지로 값이 빈 "Select…"를 두고 열 때 이것이 선택되어 있다. (2) 선택 없음일 때 Issuer 칸은 활성이다. (3) External이면 Issuer 라벨에 다른 필수 칸과 같은 필수 표시를 하고, DAP-issued나 선택 없음이면 표시하지 않는다(AC2를 이에 맞춘다). (4) DAP-issued로 바꾸면 Issuer 글자를 지우고 disabled로 두며, External로 되돌려도 이전 글자를 되살리지 않는다. D6대로 비활성 Issuer 칸 옆에 짧은 글자 "DAP-issued"를 함께 보인다. (테스트 판단: Claude) (반영: R11, AC2, AC3, AC28, AC32, AC33, AC46, AC47, 6장, EX19, EX32, EX34) |
| Q18 | (Q14 반영 중 생김) Remove 모달을 제출해 닫힌 뒤 포커스를 어디에 두는지 정해 주세요. D5는 "닫으면 연 버튼으로 포커스를 돌린다"지만, 제출 뒤 그 행은 Removal pending이 되어 [Remove]가 그려지지 않습니다(AC27)  | Remove 제출로 모달이 닫히면 [Remove]가 사라지므로 [+ Add collateral] 버튼에 포커스를 둔다. 역할 변경이나 화면 주소 변경으로 닫힐 때는 FND-001 공통 모달 동작을 따른다. (테스트 판단: Claude) (반영: R12, AC41, 6장, EX35) |
| Q19 | (검토 spec-review.md 5-1 · 4-4 · 4-5, spec-review-2.md 5-1 · 4-4 · 4-6에서 생김) (1) AC39 한 줄 말줄임을 따르면 AC14 배너가 예시 데이터(EX7)에서도 1280px에서 잘린다(B10과 충돌). 배너도 말줄임하는가? (2) Remove의 Reason(textarea)에서 Enter는 줄바꿈을 넣는가(AC42 · D5의 "Enter는 아무 동작 없음"과 AC18의 줄바꿈 처리)? (3) AC37로 이름이 같은 담보가 여럿일 때 제거 반영 · Removal pending · 배너 n은 어느 원소 기준인가? | (1) 배너는 말줄임하지 않고 여러 줄로 감싸 문장 전체를 보인다. 긴 담보 이름은 단어 중간에서도 줄을 바꾼다. 한 줄 말줄임과 `title` 속성은 모달 제목에만 쓴다. (2) Reason(textarea)에서 Enter는 줄바꿈을 넣는다. "Enter는 아무 동작 없음"은 한 줄 입력 칸에만 적용한다. 제출은 Submit 버튼으로만 한다. (3) 이미 완료된 LST-001 · APR-002 구현대로 둔다. Removal pending은 이름이 같은 행 모두에 보이고, 제거 반영은 이름이 같은 첫 원소(상태와 상관없이)를 Removed로 바꾸고 그 담보의 Active 마켓을 막는다. 이 스펙에서 두 스펙의 코드를 바꾸지 않는다. (테스트 판단: Claude) (반영: R12, R13, R14, AC27, AC39, AC42, AC44, AC45, AC48, AC49, 6장, EX36~EX38) [답 변경] (반영: R14, AC27, AC48, AC49, EX38, EX39, 6장, 0절) |
| Q20 | (verify-report 스펙 질문 1, conformance-report 스펙 질문 1에서 생김) DAP-issued나 External을 고른 뒤 Issuer type을 다시 "Select…"(선택 없음)로 고를 수 있는지, 고를 수 있다면 Issuer 칸의 글자를 어떻게 하는지 정해 주세요. AC33 · AC46은 DAP-issued로 바꿀 때만 글자를 지운다고 정하고, External → Select… → External에서 이전 글자가 남는지는 정하지 않았습니다 (현재 구현: "Select…"를 다시 고를 수 있다. External → Select…에서는 Issuer 글자를 그대로 두어 External로 돌아오면 글자가 남아 있다. DAP-issued → Select…에서는 이미 지운 빈 칸이 활성으로 돌아온다)  | 현재 구현대로 (테스트 판단: Claude) (반영: R11, AC50, 6장, EX40) |
| Q21 | (verify-report 스펙 질문 2, conformance-report 스펙 질문 2에서 생김) Remove 모달의 Reason(textarea)에서 글자 조합(IME) 확정 Enter가 줄바꿈을 넣는지 정해 주세요. AC45는 일반 Enter만, AC42의 IME 조합 중 Enter 무시는 Add 모달 입력 칸만 정합니다 (현재 구현: Reason의 Enter는 막지 않고 브라우저 기본 동작에 맡긴다. IME 조합 확정 Enter도 따로 처리하지 않는다)  | 현재 구현대로 (테스트 판단: Claude) (반영: R12, AC51, 6장) |
| Q22 | (dev-notes "구현에서 정한 사항"에서 생김) Remove 모달이 열린 사이 그 담보의 상태가 바뀐 경우(예: 다른 경로로 Removed가 되거나 그 담보의 `collat_remove`가 검토 중이 됨) 제출을 막는지 정해 주세요. 지금 이 화면에서는 역할 변경 · 주소 변경 · 새로 고침이 모달을 닫아 실제로는 생기지 않습니다 (현재 구현: 막지 않고 AC17 규칙대로 `collat_remove` 요청을 만든다. 승인 때 APR-002 대상 확인이 걸러 낸다)  | 현재 구현대로 (테스트 판단: Claude) (반영: AC52, 6장) |
| Q23 | (dev-notes "구현에서 정한 사항"에서 생김) Add collateral · Remove 제출이 입력 검사(AC4 · AC16 · AC28 · AC29)에 걸려 토스트를 보일 때 포커스를 어디에 두는지 정해 주세요(누른 버튼에 둠 / 처음 걸린 입력 칸으로 옮김) (현재 구현: 포커스를 옮기지 않아 누른 Submit for approval 버튼에 남는다)  | 현재 구현대로 (테스트 판단: Claude) (반영: R11, AC53, 6장, EX41) |
| Q24 | (dev-notes "구현에서 정한 사항"에서 생김) DAP-issued일 때 Issuer 칸 옆에 보이는 짧은 글자 "DAP-issued"(AC33)의 표시 모양을 다른 화면의 비활성 사유 글자와 같게 두는지 정해 주세요 (현재 구현: 공통 비활성 사유 글자 스타일 `.why`로 보인다. 라이트 · 다크 대비 4.5:1 이상)  | 현재 구현대로 (테스트 판단: Claude) (반영: AC54) |
