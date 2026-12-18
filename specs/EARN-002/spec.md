# EARN-002: Earn › Vault 토글 — New deposits · Exposed

- 상태: 승인
- 기획 문서: docs/planning/earn-vault-toggles.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 14개, AC 49개, 예시 18행, 미결 질문 29개(답이 없는 것 0개)
- 추정 항목: 없음(AC29, AC30, AC34, 6장 "외부 호출 실패" 행의 추정은 Q29 답으로 확정했다)
- Q20 답은 화면 이동 버튼에 관한 공통 결정 D16 문구다. "이 스펙의 AC는 … 나머지는 대상 스펙에서 판정한다"를 보기 (b)로 읽어 AC25, AC26, EX12를 APR-002에서 판정하도록 적었다. 사람이 다시 확인해 달라.
- 분할 제안(AC 40개 초과): (1) 끄기 즉시 반영: R1~R4, R11~R13 관련 AC1~AC18, AC30~AC33, AC36~AC38, AC41~AC42(끄기 쪽), AC46, AC48 (2) 켜기 승인 요청: R5, R6 관련 AC19~AC24, AC35, AC39, AC42(켜기 쪽), AC43, AC45, AC49 (3) 잠금·동시 변경·보존: R8, R9, R14 관련 AC27~AC29, AC34, AC40, AC44, AC47. AC25·AC26은 APR-002에서 판정한다.
- 기획 문서 안에서 서로 다른 곳: 없음
- 범위에서 뺀 것
  - Vault List와 Vault Detail의 표시(토글의 자리, 열, 배지, 요약 카드): EARN-001, EARN-004가 맡는다. 이 스펙은 조작과 조작 뒤 값이 바뀌는 것만 정한다.
  - 승인·반려와 승인 뒤 반영 처리: APR-002가 맡는다. 이 스펙은 반영 결과로 볼트 값이 어떻게 되어야 하는지만 적는다(R7).
  - 모달 틀, 토스트, 감사 기록 함수, 현재 시각 표기, 요청 번호 채번 방식: FND-001이 맡는다.
  - Market 토글: MKT-002가 맡는다.
  - Vault Detail의 History(볼트 이력 표시): 2단계(공통 문서 2장). 이 스펙은 이력 데이터를 쌓는 것만 한다(R4).
  - 고객 앱 노출 규칙("고객 앱 목록 = Exposed ON · Deactivated 아님"): 고객 앱 쪽 기능이라 이 레포 범위 밖이다.
  - [결정 대기] 인출 가용액 초과분 처리: 인출은 고객 지시이고 Admin에 버튼이 없어(공통 원칙 3) 이 스펙의 조작과 관계가 없다.
  - Curator 변경·미등록 마켓 배분 경고(§4.4): 토글 범위가 아니다(Dashboard·등록 스펙 범위).

## 1. 목적

운영자가 Earn 볼트의 신규 예치(New deposits)와 고객 앱 노출(Exposed)을 끄고 켤 수 있게 한다. 위험을 줄이는 끄기는 사유를 받아 즉시 반영하고, 위험을 늘리는 켜기는 승인 요청으로 올려 승인 뒤 반영한다. 모든 조작은 감사 기록에 남는다.

## 2. 범위

### 포함

- Vault List 행의 New deposits 토글, Exposed 토글 조작
- Vault Detail 머리의 [Exposed OFF] / [Exposed ON] 버튼, [Close to new deposits] / [Reopen] 버튼 조작과 버튼 글자 전환
- 끄기: 사유 모달 → 즉시 반영 → 감사 기록 · 볼트 이력 기록
- 켜기: 사유 입력 모달 → 승인 요청(`toggle_on`) 생성 → 감사 기록
- 승인 대기 중인 볼트의 토글 잠금, 동시 변경 거절

### 제외

- 목록과 상세 화면의 표시(EARN-001, EARN-004)
- 승인 처리(APR-002)
- Market 토글(MKT-002)
- 볼트 이력(History) 표시(2단계)
- 고객 앱 노출 동작, 인출 가용액 초과분 처리

## 3. 요구사항

선행 스펙이 제공하는 것: 목록의 토글 자리와 상세 머리의 버튼 자리(EARN-001, EARN-004), 모달 틀·토스트·감사 기록 함수 `audit(action, target, reason)`·현재 시각(FND-001), 요청 승인과 반영(APR-002). 이 스펙은 이를 다시 정의하지 않는다.

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | 목록의 New deposits 토글과 상세의 [Close to new deposits] / [Reopen] 버튼은 같은 "New deposits" 조작을, 목록의 Exposed 토글과 상세의 [Exposed OFF] / [Exposed ON] 버튼은 같은 "Exposed" 조작을 연다. 조작의 방향은 볼트의 현재 값으로 정한다(켜져 있으면 끄기, 꺼져 있으면 켜기). | [기획] 이번 범위 "같은 규칙", 프로토타입 `vToggle` |
| R2 | 상세 머리 버튼 글자는 현재 값에 따른다. `exposed`가 true면 "Exposed OFF", false면 "Exposed ON". `newDep`가 true면 "Close to new deposits", false면 "Reopen". | [기획] 이번 범위 "[Exposed OFF / ON], [Close to new deposits / Reopen]", 1단계 화면 EARN-02 |
| R3 | 끄기는 사유 모달을 연다. 모달에는 제목, 경고 배너 문구, 필수 선택 상자 Reason code(사유 목록 `REASONS`, 첫 항목이 기본값), 선택 입력 Memo, [Cancel], [Apply now]가 있다. | [기획] 프로토타입 `reasonModal`, `vToggle`; 공통 문서 5장 |
| R4 | [Apply now]를 누르면 즉시 반영한다. New deposits 끄기는 `newDep`=false, `status`="Closed to New Deposits", Exposed 끄기는 `exposed`=false로 바꾸고 그 밖의 볼트 필드는 바꾸지 않는다. 감사 기록과 볼트 이력을 한 건씩 남기고, 모달을 닫고, 토스트를 띄우고, 목록과 상세를 바뀐 값으로 다시 그린다. | [기획] 프로토타입 `vToggle`, 화면 설명 C "인출은 막지 않는다" |
| R5 | 켜기는 요청 모달을 연다. 모달에는 제목, 필수 입력 "Why it is safe to re-enable", [Cancel], [Submit for approval]이 있다. 앞뒤 공백을 뺀 입력이 비어 있으면 요청을 만들지 않는다. "공백"은 JS `String.prototype.trim()`이 빼는 문자(전각 공백 U+3000, NBSP, 줄바꿈 포함)다. | [기획] 프로토타입 `vToggle` `$('#rs').value.trim()` |
| R6 | [Submit for approval]을 누르면 승인 요청 `toggle_on`을 한 건 만들고(5장 형식), 요청 생성 감사 기록을 남기고, 모달을 닫고, 토스트를 띄운다. 볼트 값은 바꾸지 않는다. | [기획] 프로토타입 `vToggle`, 공통 문서 8장 `newReq`, 5장 |
| R7 | APR-002의 승인 반영 뒤 볼트 값: New deposits 켜기 요청(`payload.kind`="vdep")은 `newDep`=true, `status`="Active"가 되고, Exposed 켜기 요청(`payload.kind`="vexp")은 `exposed`=true가 되고 `newDep`, `status`는 그대로여야 한다. 이 반영 결과는 APR-002에서 판정한다. 이 스펙은 5장의 `payload` 계약까지만 판정한다. | [기획] 공통 문서 5장 "승인 뒤 반영", 3장 경계 규칙; [답변 Q3], [답변 Q10], [답변 Q20] |
| R8 | 같은 볼트를 대상(`target` = 볼트 `id`)으로 하는 `status`="In Review" 요청이 하나라도 있으면, 요청 유형과 관계없이 그 볼트의 두 토글과 두 상세 버튼은 잠겨 조작할 수 없다. 잠긴 토글·버튼은 `disabled` 속성으로 비활성으로 두고, 옆에 "Pending" 글자를 함께 보인다. 대기 중 요청 번호는 보이지 않는다. | [기획] 이번 범위 "승인 대기 중인 대상은 잠금", 공통 문서 5장, 프로토타입 `pendingFor`; [답변 Q5], [답변 Q11], [답변 Q12] |
| R9 | 동시에 들어온 변경은 거절한다. [Apply now]·[Submit for approval]을 누르는 순간 토글 값·잠금·대상 볼트 존재를 다시 확인하고, 어긋나면 바꾸지 않고 모달을 닫은 뒤 토스트 "Changed by another action. Try again."을 보인다. 거절 사유는 권한 → 대상 상태 → 잠금 → 동시 변경 → 입력 검사 순서로 판정하고 첫 사유만 보인다. 거절된 조작은 볼트 값, 요청, 감사 기록, 볼트 이력을 바꾸지 않는다. 반영할 때 기록하는 값은 실행 시점의 값이다. | [기획] 이번 범위 "동시 변경 거절", 공통 문서 5장; [답변 Q6], [답변 Q15] |
| R10 | 모든 입력 컨트롤과 토글·버튼에 고정 id를 두고, 사용자 입력과 데이터 값을 HTML에 넣을 때는 `esc()`를 거친다. | [코드] CLAUDE.md 화면 규칙 |
| R11 | 모든 Admin 역할(`ops`, `appr`, `co`)이 토글·버튼을 조작할 수 있다. `status`="Deactivated"인 볼트도 조작할 수 있고, New deposits 끄기는 `status`를 "Closed to New Deposits"로 덮어쓴다. | [답변 Q7], [답변 Q4] |
| R12 | Memo와 켜기 사유는 앞뒤 공백(JS `trim()` 기준)을 빼고 저장한다. 가운데 공백은 그대로 둔다. 공백뿐인 Memo는 빈 값으로 본다. 켜기 사유(`rs`, textarea)는 줄바꿈 하나(`\r\n`, `\n`, `\r` 중 하나)마다 공백 하나로 바꿔 저장한다. 연속 줄바꿈을 묶어 줄이지 않는다. Memo(`rmemo`)는 FND-001 공통 부품의 한 줄 입력을 그대로 써서 줄바꿈 규칙을 두지 않는다. 두 입력 칸은 500자(JS `length`)를 넘게 입력할 수 없다(`maxlength`). `rmemo`의 상한은 이 기능이 연 모달에만 두고, 같은 공통 부품을 쓰는 다른 화면의 Memo 입력은 바꾸지 않는다. | [답변 Q9], [답변 Q17], [답변 Q21], [답변 Q23] |
| R13 | 목록 토글은 스위치(`role="switch"`, `aria-checked`, 보이는 글자 "On"/"Off")이고 데이터 값으로만 그린다. 모달이 닫히면 모달을 연 토글·버튼으로 포커스를 돌린다. 돌릴 곳(연 토글·버튼과 AC37의 대체 위치)이 모두 없으면 포커스를 옮기지 않는다. | [답변 Q13], [답변 Q25] |
| R14 | 조작 결과는 메모리에만 둔다. 새로 고침하면 예시 데이터 초기값으로 돌아간다. 열린 모달은 새로 고침·화면 주소 변경 때 닫는다. | [답변 Q18] |

## 4. 수용 기준 (AC)

표의 "토글 종류"는 New deposits(`newDep`) 또는 Exposed(`exposed`)다. "라벨"은 각각 "New deposits", "Exposed"다.

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | 잠기지 않은 볼트, 토글 값 true | 목록의 해당 토글을 누른다 | 그 볼트·토글 종류의 끄기 사유 모달이 열린다 | [기획] 프로토타입 `vToggle` |
| AC2 | R1 | 잠기지 않은 볼트, 토글 값 false | 목록의 해당 토글을 누른다 | 그 볼트·토글 종류의 켜기 요청 모달이 열린다 | [기획] 프로토타입 `vToggle` |
| AC3 | R1 | 잠기지 않은 볼트 | 상세 머리의 New deposits 버튼 또는 Exposed 버튼을 누른다 | 같은 볼트에서 목록의 같은 토글을 눌렀을 때와 같은 모달(제목, 배너, 입력 칸)이 열린다 | [기획] 이번 범위 "같은 규칙" |
| AC4 | R1 | 목록 행의 토글 | 토글을 누른다 | 상세 화면으로 가지 않고(화면 주소가 바뀌지 않음) 모달만 열린다 | [기획] 화면 설명 C "행 클릭 → EARN-02"; [답변 Q8] |
| AC5 | R2 | 상세 화면 | `exposed`, `newDep` 값 네 조합으로 화면을 그린다 | 버튼 글자가 R2의 규칙과 같다 | [기획] 이번 범위, 1단계 화면 EARN-02 |
| AC6 | R2 | 상세 화면에서 끄기를 [Apply now]로 반영 | 반영 직후 | 해당 버튼 글자가 켜기 쪽 글자("Exposed ON" 또는 "Reopen")로 바뀐다 | [기획] 이번 범위 |
| AC7 | R3 | 끄기 모달 | 모달을 연다 | 제목은 New deposits면 "Close to new deposits", Exposed면 "Exposed OFF"다 | [기획] 프로토타입 `vToggle` |
| AC8 | R3 | 끄기 모달 | 모달을 연다 | 경고 배너 문구는 New deposits면 "New deposits to {볼트 name} stop now. Withdrawals stay open.", Exposed면 "{볼트 name} is removed from the customer app now. Existing depositors can still view and withdraw."다 | [기획] 프로토타입 `vToggle` |
| AC9 | R3 | 끄기 모달 | 모달을 연다 | Reason code 선택 상자의 선택지는 `REASONS` 6개를 같은 순서로 보이고 기본 선택은 첫 항목이며 필수 표시가 있다. Memo 입력 칸의 placeholder는 "Shown in the audit log"이고 비어 있다 | [기획] 프로토타입 `reasonModal`, 공통 문서 5장 |
| AC10 | R3 | 끄기 모달 | [Cancel] 또는 닫기(✕)를 누른다 | 모달이 닫히고 볼트 값, 감사 기록, 볼트 이력이 바뀌지 않는다 | [기획] 프로토타입 `reasonModal` |
| AC11 | R4 | New deposits 끄기 모달 | [Apply now]를 누른다 | 그 볼트의 `newDep`=false, `status`="Closed to New Deposits"가 되고 `exposed`와 다른 필드는 그대로다 | [기획] 프로토타입 `vToggle` |
| AC12 | R4 | Exposed 끄기 모달 | [Apply now]를 누른다 | 그 볼트의 `exposed`=false가 되고 `newDep`, `status`와 다른 필드는 그대로다 | [기획] 프로토타입 `vToggle` |
| AC13 | R4 | 끄기 모달, Memo가 비었거나 R5의 공백뿐 | [Apply now]를 누른다 | 사유 문자열은 선택한 Reason code 그대로다(" · "가 붙지 않는다) | [기획] 프로토타입 `reasonModal`; [답변 Q9] |
| AC14 | R4 | 끄기 모달, Memo에 공백 아닌 글자가 있음 | [Apply now]를 누른다 | 사유 문자열은 "{Reason code} · {앞뒤 공백을 뺀 Memo}"다. Memo 가운데 공백은 그대로다 | [기획] 프로토타입 `reasonModal`; [답변 Q9] |
| AC15 | R4 | 끄기 반영 | [Apply now]를 누른다 | 감사 기록 맨 앞에 한 건이 더해진다. `action`="{라벨} OFF", `target`=볼트 `id`, `reason`=사유 문자열, `who`·`role`=현재 역할의 이름·표시 이름 | [기획] 프로토타입 `vToggle`, 공통 문서 8장 `audit` |
| AC16 | R4 | 끄기 반영 | [Apply now]를 누른다 | 그 볼트의 볼트 이력(`vaultEvents[볼트 id]`, 없으면 새 목록) 맨 앞에 [현재 시각, "Admin", "{라벨} OFF", 사유 문자열]이 더해진다. 이 시각은 같은 반영에서 남긴 감사 기록의 `at`과 같은 값이다 | [기획] 프로토타입 `vToggle`; [답변 Q28] 시각 값 하나 |
| AC17 | R4 | 끄기 반영 | [Apply now]를 누른다 | 모달이 닫히고 토스트 "{라벨} OFF applied"가 보인다 | [기획] 프로토타입 `vToggle` |
| AC18 | R4 | 목록 필터가 모두 All일 때 목록에서 끄기 반영 | 반영 직후 | 목록의 그 볼트 토글이 꺼진 상태로 보이고, New deposits 끄기면 Status 열이 "Closed to New Deposits"로 보인다. 다른 볼트 행은 바뀌지 않는다 | [기획] 프로토타입 `vToggle` |
| AC19 | R5 | 켜기 모달 | 모달을 연다 | 제목은 New deposits면 "Reopen new deposits", Exposed면 "Exposed ON"이다. 필수 표시가 있는 빈 입력 칸 "Why it is safe to re-enable"과 [Cancel], [Submit for approval]이 있다 | [기획] 프로토타입 `vToggle` |
| AC20 | R5 | 켜기 모달, 입력이 비었거나 R5의 공백(전각 공백 U+3000, NBSP, 줄바꿈 포함)뿐 | [Submit for approval]을 누른다 | 토스트 "Enter a reason"이 보이고 모달은 열려 있으며 요청, 감사 기록, 요청 번호(`seq.req`)가 바뀌지 않는다 | [기획] 프로토타입 `vToggle` `.trim()` |
| AC21 | R5 | 켜기 모달 | [Cancel] 또는 닫기(✕)를 누른다 | 모달이 닫히고 요청과 감사 기록이 바뀌지 않는다 | [기획] 프로토타입 `vToggle` |
| AC22 | R6 | 켜기 모달, 입력에 공백 아닌 글자가 있음 | [Submit for approval]을 누른다 | 요청 목록 맨 앞에 한 건이 더해진다. `id`="REQ-L-" + `seq.req`를 4자리로 0 채움(4자리 이상이면 자르지 않고 그대로, 예: 10000 → "REQ-L-10000"), `type`="toggle_on", `target`=볼트 `id`, `summary`="{볼트 name} · {라벨} ON · {앞뒤 공백을 뺀 입력}", `payload`=5장 형식, `by`=현재 역할 키, `at`=현재 시각, `status`="In Review". `seq.req`가 1 늘어난다 | [기획] 프로토타입 `vToggle`, 공통 문서 8장 `newReq` |
| AC23 | R6 | 요청 생성 | [Submit for approval]을 누른다 | 감사 기록 맨 앞에 한 건이 더해진다. `action`="Request created · Re-enable", `target`=볼트 `id`, `reason`=요청의 `summary` | [기획] 공통 문서 8장 `newReq`, 6장 `toggle_on` 표시 이름 |
| AC24 | R6 | 요청 생성 | [Submit for approval]을 누른다 | 모달이 닫히고 토스트 "{요청 id} created — waiting in Approvals › Lending"이 보인다. 볼트의 `newDep`, `exposed`, `status`와 볼트 이력은 바뀌지 않는다 | [기획] 공통 문서 8장 `newReq`, 5장 |
| AC25 | R7 | New deposits 켜기 요청이 APR-002에서 승인 반영됨 | 반영 뒤 볼트를 본다 | `newDep`=true, `status`="Active"다. APR-002에서 판정한다(이 스펙의 검증 대상이 아니다) | [기획] 공통 문서 5장; [답변 Q3], [답변 Q20] |
| AC26 | R7 | Exposed 켜기 요청이 APR-002에서 승인 반영됨 | 반영 뒤 볼트를 본다 | `exposed`=true이고 `newDep`, `status`는 그대로다. APR-002에서 판정한다(이 스펙의 검증 대상이 아니다) | [기획] 공통 문서 5장(`exposed`=true); [답변 Q10], [답변 Q20] |
| AC27 | R8 | 볼트를 대상으로 하는 "In Review" 요청이 있음(유형 무관) | 그 볼트의 목록 토글 둘과 상세 버튼 둘을 각각 누른다 | 넷 모두 `disabled` 속성이 있고, 어느 모달도 열리지 않고 볼트 값, 요청, 감사 기록이 바뀌지 않는다 | [기획] 공통 문서 5장, 프로토타입 `pendingFor`; [답변 Q11], [답변 Q12] |
| AC28 | R8 | 한 볼트만 잠김 | 다른 볼트의 토글을 누른다 | 다른 볼트는 AC1·AC2대로 동작한다 | [기획] 공통 문서 5장 "그 대상의 토글" |
| AC29 | R9 | 모달이 열린 뒤 (a) 그 볼트를 대상으로 하는 "In Review" 요청이 생겼거나 (b) 그 토글 값이 모달을 열 때와 달라졌거나 (c) 그 볼트가 데이터에서 없어짐 | [Apply now] 또는 [Submit for approval]을 누른다 | 볼트 값, 요청, `seq.req`, 감사 기록, 볼트 이력이 바뀌지 않는다. 모달이 닫히고 토스트 "Changed by another action. Try again."이 보인다 | [기획] 공통 문서 5장; [답변 Q6]; [답변 Q29] 답의 "상태"를 (b) 토글 값으로 읽음 |
| AC30 | R10 | 목록·상세·모달 | 화면을 그린다 | 컨트롤 id는 다음과 같다. 사유 선택 `rcode`, 메모 `rmemo`, 켜기 사유 `rs`, 켜기 모달 [Submit for approval] 버튼 `rs-submit`, 목록 토글 `vdep-{볼트 id}`·`vexp-{볼트 id}`, 상세 버튼 `vault-newdep`·`vault-exposed` | [기획] 프로토타입 `reasonModal`, `vToggle`(`rcode`, `rmemo`, `rs`); [답변 Q22] 상세 버튼 id; [답변 Q28] `rs-submit`; [답변 Q29] 목록 토글 id |
| AC31 | R10 | 볼트 `name` 또는 입력에 `<`, `&`, `"` 가 들어 있음 | 모달과 토스트를 그린다 | 글자가 그대로 보이고 HTML로 해석되지 않는다 | [코드] CLAUDE.md 화면 규칙 |
| AC32 | R4 | 상세 화면에서 끄기를 [Apply now]로 반영 | 반영 직후 | 상세 머리의 상태 표시와 Exposed 표시(EARN-004가 그리는 자리)가 반영된 `status`, `exposed` 값을 따른다 | [기획] 1단계 화면 EARN-02 "Hanwha Earn Vault Active Exposed", 프로토타입 `vToggle` |
| AC33 | R11 | `status`="Deactivated"인 볼트(잠기지 않음) | 토글을 누르고 New deposits 끄기를 [Apply now]로 반영한다 | 토글은 AC1·AC2대로 모달을 연다. 반영 뒤 `newDep`=false, `status`="Closed to New Deposits"다 | [답변 Q4] |
| AC34 | R8 | 볼트를 대상으로 하는 "In Review" 요청이 있음 | 목록과 상세 화면을 그린다 | 목록의 두 토글 칸마다 "Pending" 글자가 한 번 보이고, 상세의 두 버튼 옆에 "Pending" 글자가 보인다. 대기 중 요청 번호는 이 칸과 버튼 옆에 보이지 않는다. 스위치는 데이터 값(켜기 요청 대기 중이면 꺼짐)으로 보이고 세 번째 상태는 없다 | [답변 Q5], [답변 Q12], [답변 Q13]; [답변 Q29] 상세 버튼 옆 글자를 "Pending"으로 정함 |
| AC35 | R9 | 모달이 열린 뒤 볼트 `name`이 바뀌었고 토글 값·잠금·볼트 존재는 그대로 | [Submit for approval]을 누른다 | 요청 `summary`와 감사 `reason`에 바뀐 뒤의 `name`이 들어간다 | [답변 Q6] "기록하는 값은 실행 시점 값" |
| AC36 | R11 | 현재 역할이 `ops`, `appr`, `co` 각각 | 끄기를 [Apply now]로 반영하고, 다른 볼트에서 켜기를 [Submit for approval]로 낸다 | 세 역할 모두 반영·요청이 이루어진다. 감사 `who`·`role`은 그 역할의 이름·표시 이름, 요청 `by`는 그 역할 키다 | [답변 Q7] |
| AC37 | R13 | 목록 토글 또는 상세 버튼으로 모달을 염 | [Cancel], ✕, [Apply now], [Submit for approval], 동시 변경 거절 중 하나로 모달이 닫힌다 | 포커스가 모달을 연 토글·버튼으로 돌아간다. 그 토글·버튼이 `disabled`면 목록은 같은 행의 볼트 id 링크로, 상세는 Export CSV 버튼으로 돌아간다 | [답변 Q13] |
| AC38 | R13 | 목록 | 화면을 그린다. 토글을 누른 뒤 [Cancel]·✕, 동시 변경 거절, 켜기 요청 제출로 모달을 닫는다 | 토글은 `role="switch"`이고 `aria-checked`와 보이는 글자("On"/"Off")가 데이터 값과 같다. 값이 바뀌지 않은 경우 모달을 닫은 뒤에도 누르기 전과 같은 표시다 | [답변 Q13] |
| AC39 | R4, R6 | 끄기 모달 또는 켜기 모달(유효한 입력) | [Apply now] 또는 [Submit for approval]을 두 번 연달아 누른다 | 첫 누름에서 버튼이 비활성이 되고 모달이 닫힌다. 반영은 한 번, 감사 기록·볼트 이력은 한 건씩, 요청은 한 건만 더해지고 `seq.req`는 1만 늘어난다 | [답변 Q14] |
| AC40 | R9 | 켜기 모달의 입력이 비어 있고, 모달이 열린 뒤 AC29의 동시 변경 조건이 생김 | [Submit for approval]을 누른다 | 토스트 "Changed by another action. Try again."만 보이고 "Enter a reason"은 보이지 않는다. 모달이 닫힌다 | [답변 Q15] |
| AC41 | R4 | 목록에 Status 또는 Exposed 필터와 검색어가 걸려 있음 | 목록에서 끄기를 [Apply now]로 반영한다 | 다시 그린 목록에 필터가 적용되어 바뀐 값이 필터와 맞지 않는 행은 보이지 않는다. 검색어와 필터 선택값은 반영 전과 같다 | [답변 Q16] |
| AC42 | R12 | 끄기 모달, 켜기 모달 | 모달을 연다 | `rmemo`와 `rs`에 `maxlength="500"`이 있다. 켜기 모달의 `rs`에 `rows="4"`가 있다 | [답변 Q17], [답변 Q23]; [답변 Q28] `rows` |
| AC43 | R12 | 켜기 사유의 가운데에 줄바꿈 하나가 있음 | [Submit for approval]을 누른다 | 요청 `summary`와 감사 `reason`에서 그 줄바꿈이 공백 하나로 바뀌어 있다 | [답변 Q17], [답변 Q23] |
| AC44 | R14 | 끄기 또는 켜기 모달이 열려 있음 | 화면 주소를 바꾼다 | 모달이 닫히고 볼트 값, 요청, 감사 기록, 볼트 이력이 바뀌지 않는다. 반영 뒤 새로 고침하면 볼트 값, 요청, 감사 기록, 볼트 이력이 예시 데이터 초기값이다 | [답변 Q18] |
| AC45 | R12 | 켜기 사유에 연속 줄바꿈 또는 CRLF(`\r\n`)·`\r`가 있음 | [Submit for approval]을 누른다 | 요청 `summary`와 감사 `reason`에서 `\r\n`, `\n`, `\r` 하나마다 공백 하나로 바뀌어 있다. 연속 줄바꿈 n개는 공백 n개가 되고 하나로 줄지 않는다 | [답변 Q21] |
| AC46 | R12 | 이 기능이 아닌 다른 화면이 FND-001의 사유 모달을 연다 | 모달을 연다 | 그 모달의 `rmemo`는 이 스펙 적용 전과 같고 `maxlength` 속성이 없다 | [답변 Q23]; [코드] web/views/components.ts `reasonModalBody`(현재 `rmemo`에 `maxlength` 없음) |
| AC47 | R8, R9 | 화면을 그린 뒤, 모달을 열기 전에 데이터에서 (a) 그 볼트를 대상으로 하는 "In Review" 요청이 생겼거나 (b) 그 볼트가 없어짐 | 그 볼트의 목록 토글 또는 상세 버튼을 누른다 | 모달이 열리지 않고 토스트가 보이지 않으며 볼트 값, 요청, `seq.req`, 감사 기록, 볼트 이력이 바뀌지 않는다. 화면을 현재 데이터로 다시 그린다((b)면 목록에서는 그 행이 사라지고 상세는 not found가 된다). 포커스는 다시 그린 화면의 같은 id 요소가 있고 `disabled`가 아니면 그것으로, 아니면 AC37의 대체 위치(목록은 같은 행의 볼트 id 링크, 상세는 Export CSV 버튼)로 간다 | [답변 Q24] |
| AC48 | R13 | 목록에 Status 또는 Exposed 필터가 걸려 있어 끄기 반영 뒤 그 행이 목록에서 빠짐(AC41) | 목록 토글로 연 끄기 모달에서 [Apply now]를 누른다 | 모달이 닫힌 뒤 포커스를 옮기지 않는다(포커스는 `document.body`에 남는다) | [답변 Q25] |
| AC49 | R6 | `requests`에 "REQ-L-" + `seq.req` 4자리 0 채움과 같은 id가 이미 있음 | 켜기 모달에서 [Submit for approval]을 누른다 | 새 요청의 id는 겹치지 않는 다음 빈 번호다. `seq.req`는 APR-002 AC41대로(실제로 쓴 번호 + 1) 바뀐다 | [답변 Q27] (APR-002 AC41) |

### 4.1 예시

모두 `web/data/sample.js` 초기 데이터에서 시작한다(볼트 VLT-001 "Hanwha Earn Vault", VLT-002 "Hanwha Earn Vault II" 모두 `newDep`=true, `exposed`=true, `status`="Active"; `requests`에 REQ-L-0012 한 건(대상 "ACRED LTV steps"); `seq.req`=13; `audit` 비어 있음; 역할 `ops`). 앞 행의 결과를 이어 쓰는 행은 "EXn 뒤"라고 적는다.

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | 초기 상태에서 VLT-001, VLT-002 상세 화면 | 두 볼트 모두 버튼 "Exposed OFF", "Close to new deposits". 잠긴 볼트 없음(REQ-L-0012의 대상은 볼트가 아님) | AC5, AC27 |
| EX2 | VLT-001 목록 New deposits 토글 누름 | 제목 "Close to new deposits", 배너 "New deposits to Hanwha Earn Vault stop now. Withdrawals stay open.", Reason code 기본 "Protocol incident" | AC1, AC7, AC8, AC9 |
| EX3 | VLT-002 Exposed 토글 누름 | 제목 "Exposed OFF", 배너 "Hanwha Earn Vault II is removed from the customer app now. Existing depositors can still view and withdraw." | AC7, AC8 |
| EX4 | EX2 모달에서 Memo 비움, [Apply now] | VLT-001 `newDep`=false, `status`="Closed to New Deposits", `exposed`=true. 감사 기록 1건: who "Ops Lee", role "Ops · requester", action "New deposits OFF", target "VLT-001", reason "Protocol incident". `vaultEvents.VLT-001` 맨 앞 [현재 시각, "Admin", "New deposits OFF", "Protocol incident"] (전체 5건). 토스트 "New deposits OFF applied". VLT-002 변화 없음 | AC11, AC13, AC15, AC16, AC17, AC18 |
| EX5 | EX3 모달에서 Reason code "Curator issue", Memo "Cap breach", [Apply now] | VLT-002 `exposed`=false, `newDep`=true, `status`="Active". 감사 action "Exposed OFF", target "VLT-002", reason "Curator issue · Cap breach". `vaultEvents.VLT-002` = [[현재 시각, "Admin", "Exposed OFF", "Curator issue · Cap breach"]]. 토스트 "Exposed OFF applied" | AC12, AC14, AC15, AC16, AC17 |
| EX6 | EX4 뒤 VLT-001 상세 화면 | 버튼 "Exposed OFF", "Reopen" | AC5 |
| EX7 | EX4 뒤 VLT-001 [Reopen] 누름, 입력 "   ", [Submit for approval] | 토스트 "Enter a reason", 모달 열림, `requests` 1건 그대로, `seq.req`=13 | AC19, AC20 |
| EX8 | EX4 뒤 VLT-001 [Reopen], 입력 " Incident resolved ", [Submit for approval] | 요청 REQ-L-0013: type "toggle_on", target "VLT-001", summary "Hanwha Earn Vault · New deposits ON · Incident resolved", payload {kind: "vdep", id: "VLT-001"}, by "ops", status "In Review"; `requests` 2건(새 요청이 맨 앞); `seq.req`=14. 감사 action "Request created · Re-enable", target "VLT-001", reason는 summary와 같음. 토스트 "REQ-L-0013 created — waiting in Approvals › Lending". VLT-001 `newDep`=false 그대로 | AC22, AC23, AC24 |
| EX9 | EX8 뒤 VLT-001 목록 New deposits 토글, Exposed 토글, 상세 두 버튼을 차례로 누름 | 모달이 열리지 않음. `requests` 2건, 감사 기록 2건 그대로 | AC27 |
| EX10 | EX8 뒤 VLT-002 Exposed 토글 누름 | 끄기 사유 모달이 열림(VLT-002는 잠기지 않음) | AC28 |
| EX11 | EX5 뒤(EX8 없이) VLT-002 Exposed 토글, 입력 "Curator fixed", [Submit for approval] | 요청 REQ-L-0013: type "toggle_on", target "VLT-002", summary "Hanwha Earn Vault II · Exposed ON · Curator fixed", payload {kind: "vexp", id: "VLT-002"}. VLT-002 `exposed`=false 그대로 | AC22, AC24 |
| EX12 | EX8의 REQ-L-0013이 APR-002에서 승인 반영됨(APR-002에서 판정) | VLT-001 `newDep`=true, `status`="Active" | AC25 |
| EX13 | EX4를 VLT-001 상세 화면에서 반영한 직후 | 상세 머리의 상태 표시가 "Closed to New Deposits" 값을 따르고, Exposed 표시는 `exposed`=true 그대로라 바뀌지 않는다 | AC32 |
| EX14 | EX3 모달에서 Reason code "Curator issue", Memo "  Cap breach  ", [Apply now] | 감사 reason "Curator issue · Cap breach", `vaultEvents.VLT-002` 맨 앞 상세 "Curator issue · Cap breach" | AC14 |
| EX15 | EX2 모달에서 Memo "   ", [Apply now] | 감사 reason "Protocol incident" | AC13 |
| EX16 | EX2 모달이 열린 뒤 데이터에서 VLT-001 `newDep`를 false로 직접 바꾸고 [Apply now] | 모달 닫힘, 토스트 "Changed by another action. Try again.", 감사 기록 0건, `vaultEvents.VLT-001` 4건 그대로 | AC29 |
| EX17 | EX4 뒤 VLT-001 [Reopen], 입력 "Incident\nresolved", [Submit for approval] | 요청 summary "Hanwha Earn Vault · New deposits ON · Incident resolved", 감사 reason도 같음 | AC43 |
| EX18 | EX4 뒤 VLT-001 [Reopen], 입력 "a\n\nb\r\nc\rd", [Submit for approval] | 요청 summary "Hanwha Earn Vault · New deposits ON · a  b c d"("a"와 "b" 사이 공백 2개, 나머지 사이 공백 1개), 감사 reason도 같음 | AC45 |

## 5. 인터페이스·데이터 변경

새 필드는 없다. `web/data/sample.js`의 기존 필드를 아래처럼 쓴다.

볼트(`vaults[]`)에서 이 기능이 바꾸는 필드

| 필드 | 바꾸는 때 | 값 |
|---|---|---|
| `newDep` | New deposits 끄기 즉시 반영 | false |
| `status` | New deposits 끄기 즉시 반영 | "Closed to New Deposits" |
| `exposed` | Exposed 끄기 즉시 반영 | false |

켜기(true로 바꾸기)는 APR-002의 승인 반영이 한다(R7).

승인 요청(`requests[]`, 공통 문서 6장 형식)

| 필드 | 값 |
|---|---|
| `id` | "REQ-L-" + `seq.req` 4자리 0 채움(4자리 이상이면 자르지 않음). 만든 뒤 `seq.req` 1 증가. 같은 id가 이미 있으면 APR-002의 공통 `createRequest`대로 다음 빈 번호를 쓴다(APR-002 AC41, Q27) |
| `type` | "toggle_on" |
| `target` | 볼트 `id` |
| `summary` | "{볼트 name} · {라벨} ON · {R12대로 다듬은 사유}". 볼트 name은 실행 시점 값(Q6) |
| `payload` | `{ kind, id }`. `kind`는 New deposits면 "vdep", Exposed면 "vexp"(Q2). `id`는 볼트 `id` |
| `by` | 현재 역할 키 |
| `at` | 현재 시각(FND-001 표기) |
| `status` | "In Review" |

APR-002는 `payload.kind`와 `payload.id`로 바꿀 볼트와 필드를 정한다. `kind` 값은 APR-002와 같아야 한다.

감사 기록(`audit[]`, FND-001의 `audit` 함수 형식 `{at, who, role, action, target, reason}`)

| 조작 | `action` | `target` | `reason` |
|---|---|---|---|
| New deposits 끄기 | "New deposits OFF" | 볼트 `id` | 사유 문자열 |
| Exposed 끄기 | "Exposed OFF" | 볼트 `id` | 사유 문자열 |
| 켜기 요청 생성 | "Request created · Re-enable" | 볼트 `id` | 요청 `summary` |

볼트 이력(`vaultEvents[볼트 id]`, 한 건 = [시각, 출처, 사건, 상세])

| 조작 | 한 건 |
|---|---|
| New deposits 끄기 | [현재 시각, "Admin", "New deposits OFF", 사유 문자열] |
| Exposed 끄기 | [현재 시각, "Admin", "Exposed OFF", 사유 문자열] |

사유 문자열 = Reason code + (R12대로 다듬은 Memo가 비어 있지 않으면 " · " + 다듬은 Memo).

입력 칸 제한: `rmemo`, `rs`는 `maxlength="500"`(Q17). `rmemo`는 FND-001 공통 부품의 한 줄 입력(`<input type="text">`)이고, 상한은 이 기능이 연 모달에만 둔다. 다른 화면이 여는 사유 모달의 `rmemo`는 바뀌지 않는다(Q23). `rs`는 여러 줄 입력(textarea, `rows="4"`)이다(Q28).

상세 버튼 id: `vault-newdep`(New deposits), `vault-exposed`(Exposed). EARN-004와 같은 id다(Q22). 켜기 모달 [Submit for approval] 버튼 id: `rs-submit`(Q28).

동작 이름(`data-action`, Q28)

| 컨트롤 | `data-action` |
|---|---|
| 목록 New deposits 스위치 | `earn-vdep` |
| 목록 Exposed 스위치 | `earn-vexp` |
| 상세 New deposits 버튼 | `vault-vdep` |
| 상세 Exposed 버튼 | `vault-vexp` |
| 켜기 모달 [Submit for approval] | `vault-toggle-submit` |

시각: 끄기 반영 때 감사 기록 `at`과 볼트 이력의 시각은 같은 시각 값 하나로 쓴다(Q28).

FND-001 공통 부품 확장(Q26). 두 인자 모두 선택 인자이고, 주지 않으면 기존 동작과 같다. BRW-002·BRW-004·MKT-002에는 이 스펙에서 적용하지 않는다.

| 부품 | 선택 인자 | 뜻 |
|---|---|---|
| 모달 열기 함수(`showModal`) | `fallback` | 모달을 연 토글·버튼이 `disabled`일 때 포커스를 보낼 곳(AC37) |
| `reasonModalBody` | `memoMax` | 주면 `rmemo`에 그 값의 `maxlength`를 단다(AC42, AC46) |

### 5.1 입력 계약

- 보장하는 곳(Q1)
  - 볼트·요청 데이터(`vaults`, `requests`, `seq`): 앞단이 보장한다. 형식 검증 위치는 `web/data/` 모듈 경계(나중에는 백엔드 응답 스키마 검증)다. 형식은 `id`·`name` 문자열, `newDep`·`exposed` 불리언, `status`가 "Active"·"Closed to New Deposits"·"Deactivated" 중 하나, `seq.req` 양의 정수다. `newDep`와 `status`가 서로 맞는 것(예: `newDep`=true이면서 `status`="Closed to New Deposits"인 데이터는 오지 않는다)도 앞단이 보장한다(Q19). 이 기능은 형식이 맞는 데이터만 받으며, 형식 이탈 처리는 이 스펙의 범위 밖이다.
  - 사용자 입력(Reason code, Memo, 켜기 사유): 이 기능이 처리한다. Reason code는 `REASONS` 안에서만 고른다. Memo와 켜기 사유는 어떤 문자열이든 받아 R12대로 다듬어 저장하고, 화면에 넣을 때 `esc()`를 거친다.
- 정상 범위 안의 경우
  - `vaultEvents`에 그 볼트의 키가 없음: 새 목록을 만들어 넣는다(AC16).
  - `requests`가 빈 목록: 잠긴 볼트가 없는 것으로 본다.

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 |
|---|---|
| 끄기·켜기 모달에서 [Cancel] 또는 ✕ | 아무 값도 바뀌지 않는다(AC10, AC21) |
| 켜기 사유가 비었거나 공백뿐 | 토스트 "Enter a reason", 요청을 만들지 않고 모달 유지(AC20) |
| Memo가 공백뿐 | 빈 Memo로 보고 사유 문자열은 Reason code 그대로다(AC13). 근거: [답변 Q9] |
| 승인 대기 중인 볼트의 토글·버튼 조작 | `disabled`라 모달을 열지 않고, "Pending" 글자를 보인다(AC27, AC34). 근거: [답변 Q5], [답변 Q12] |
| 켜기 요청을 낸 뒤 같은 볼트에서 다시 켜기(중복 요청) | 첫 요청이 "In Review"라 볼트가 잠겨 두 번째 요청은 만들어지지 않는다(AC27) |
| [Apply now]·[Submit for approval]을 빠르게 두 번 누름 | 첫 누름에서 버튼을 비활성으로 두고 모달을 닫아 한 번만 반영한다(AC39). 근거: [답변 Q14] |
| 모달이 열린 사이 같은 볼트의 토글 값·잠금이 바뀌거나 볼트가 없어짐 | 바꾸지 않고 모달을 닫은 뒤 토스트 "Changed by another action. Try again."(AC29). 근거: [답변 Q6] |
| 권한 없는 역할의 조작 | 모든 Admin 역할(`ops`, `appr`, `co`)에 허용하므로 권한 거절은 없다(AC36). 근거: [답변 Q7] |
| Deactivated 볼트의 조작 | 조작할 수 있고, New deposits 끄기는 `status`를 "Closed to New Deposits"로 덮어쓴다(AC33). 근거: [답변 Q4] |
| 권한 없음, 잠김, Deactivated, 동시 변경, 입력 오류가 겹침 | 권한 → 대상 상태 → 잠금 → 동시 변경 → 입력 검사 순서로 판정하고 첫 사유만 보인다(AC40). 근거: [답변 Q15] |
| 목록 토글을 누른 뒤 [Cancel]·✕, 잠김, 거절, 켜기 요청 제출로 값이 바뀌지 않음 | 스위치는 데이터 값으로만 그려 표시가 그대로다. 모달이 닫히면 연 토글·버튼으로, 그것이 `disabled`면 목록은 같은 행의 볼트 id 링크, 상세는 Export CSV 버튼으로 포커스를 돌린다(AC37, AC38). 근거: [답변 Q13] |
| 화면을 그린 뒤 모달을 열기 전에 볼트가 잠겼거나 없어진 채 토글·버튼을 누름 | 모달을 열지 않고 토스트 없이 화면을 다시 그린다. 포커스는 같은 id 요소가 활성이면 그것, 아니면 AC37의 대체 위치로 간다(AC47). 근거: [답변 Q24] |
| 필터 때문에 끄기 반영 뒤 그 행이 목록에서 빠져 포커스를 돌릴 곳이 없음 | 포커스를 옮기지 않는다(AC48). 근거: [답변 Q25] |
| 새 요청 id와 같은 id가 이미 `requests`에 있음 | APR-002의 공통 `createRequest`대로 다음 빈 번호를 쓴다(AC49). 근거: [답변 Q27] |
| 목록에 Status·Exposed 필터가 걸린 채 끄기를 반영 | 반영 직후 다시 그려 필터를 적용하고, 검색어와 선택값은 유지한다(AC41). 근거: [답변 Q16] |
| Memo·켜기 사유가 매우 길거나 줄바꿈을 포함 | 500자(JS `length`)를 넘게 입력할 수 없다(`maxlength`)(AC42). 켜기 사유는 줄바꿈 하나(`\r\n`, `\n`, `\r` 중 하나)마다 공백 하나로 바꿔 저장하고, 연속 줄바꿈은 줄바꿈 수만큼 공백이 된다(AC43, AC45). Memo는 한 줄 입력이라 줄바꿈 규칙을 두지 않는다. 근거: [답변 Q17], [답변 Q21], [답변 Q23] |
| 새로 고침·재시작 | 메모리에만 두어 새로 고침하면 예시 데이터 초기값으로 돌아간다. 열린 모달은 새로 고침·화면 주소 변경 때 닫는다(AC44). 근거: [답변 Q18] |
| `newDep`와 `status`가 서로 맞지 않는 볼트(예: `newDep`=true, `status`="Closed to New Deposits") | 입력 계약 밖이다(5.1, 앞단이 보장). 이 기능은 한쪽에 맞추지 않고 버튼 글자는 `newDep`, Status 열은 `status`를 그대로 따른다. 근거: [답변 Q19] |
| `seq.req`가 10000 이상 | 요청 id를 자르지 않는다(예: "REQ-L-10000"). 근거: [기획] 공통 문서 8장 `newReq`의 `padStart(4,"0")` |
| 외부 호출 실패 | 이 레포에는 체인·백엔드 호출이 없다(공통 문서 7장). 데이터 갱신은 메모리 안에서 일어난다. 기록할 값을 먼저 만든 뒤 끄기는 볼트 값 → 볼트 이력 → 감사 기록, 켜기는 요청 → 감사 기록 순서로 쓴다. 입력 형식은 앞단이 보장하므로(5.1) 형식이 맞는 데이터에서는 예외가 날 조건이 없다고 보고, 되돌리기는 1단계 범위에 두지 않는다. 예외 조건이 없어 AC를 두지 않는다. 근거: [답변 Q29] |
| 볼트 name, Memo, 켜기 사유에 HTML 특수 문자 | 저장은 원문 그대로, 화면에는 `esc()`로 넣는다(AC31) |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 입력 계약(5.1): 볼트·요청 데이터의 형식은 데이터를 주는 곳(sample.js, 나중에 백엔드)이 보장하고 이 기능은 형식 이탈을 다루지 않으며, 사용자 입력(Memo, 켜기 사유)은 이 기능이 어떤 문자열이든 받아 처리한다는 5.1의 제안대로 정해도 되는가? | (가) 앞단이 보장한다. 형식 검증 위치는 web/data/ 모듈 경계(나중에 백엔드 응답 스키마 검증)로 하고, 화면은 형식이 맞는 입력만 받는다. 화면 스펙에서 형식 이탈 처리는 범위 밖이다. (공통 결정 D2, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: 5.1) |
| Q2 | Exposed 켜기 요청의 `payload.kind` 값은 무엇인가? 기획 문서의 프로토타입에는 New deposits의 "vdep"만 보이고 Exposed 쪽 값이 없다. APR-002가 이 값으로 반영 대상을 고르므로 두 스펙이 같은 값을 써야 한다. | "vexp"다(APR-002 기획 applyReq의 p.kind==="vexp", 목록 프로토타입 vToggle(id,'vexp')). (테스트 판단: Claude) (반영: R7, 5장 payload, EX11) |
| Q3 | New deposits 켜기(Reopen)가 승인 반영되면 볼트 `status`는 무엇이 되는가? 끄기는 "Closed to New Deposits"로 바꾸지만 켜기 뒤 값("Active"로 되돌림 등)은 기획 문서에 없다. | "Active"로 되돌린다(APR-002 기획 applyReq의 vdep 분기 v.status="Active"). (테스트 판단: Claude) (반영: R7, AC25, EX12) |
| Q4 | `status`="Deactivated"인 볼트의 토글·버튼은 조작할 수 있는가? 할 수 있다면 New deposits 끄기가 `status`를 "Closed to New Deposits"로 덮어써도 되는가? | 조작할 수 있다(프로토타입에 상태 검사 없음). New deposits 끄기는 프로토타입대로 status를 "Closed to New Deposits"로 덮어쓴다. (테스트 판단: Claude) (반영: R11, AC33, 6장) |
| Q5 | 승인 대기로 잠긴 볼트의 목록 토글과 상세 버튼은 어떻게 보이는가(비활성 표시, 대기 중 요청 번호 표시 여부, 문구)? 기획 문서에는 잠금 규칙만 있고 표시가 없다. | 목록 스펙(EARN-001, MKT-001)이 토글 모양과 잠금 표시를 만든다. 토글 스펙 구현 전에는 비활성 스위치에 On/Off 글자를 보인다. 잠기면 disabled에 "Pending" 글자를 칸마다 한 번 보이고, 요청 번호는 보이지 않는다. (공통 결정 D47, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R8, AC34, 6장) |
| Q6 | "동시에 들어온 변경은 거절"의 조건과 안내를 정해 달라. 제안: 모달을 연 뒤 [Apply now]·[Submit for approval]을 누르는 순간 (a) 그 볼트를 대상으로 하는 "In Review" 요청이 생겼거나 (b) 그 토글 값이 모달을 열 때와 달라졌으면 거절하고 모달을 닫으며 토스트로 알린다. 토스트 문구는? | (a) 실행 순간 상태·잠금·대상 존재를 다시 확인하고 어긋나면 바꾸지 않고 모달을 닫은 뒤 토스트 "Changed by another action. Try again."을 보인다. 기록하는 값은 실행 시점 값이다. 테스트는 데이터를 직접 바꿔 재현한다. (공통 결정 D12, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R9, AC29, AC35, 5장 summary, 6장, EX16) |
| Q7 | 토글·버튼을 조작할 수 있는 역할은 누구인가(`ops`만, 또는 `appr`·`co` 포함)? 프로토타입은 역할을 검사하지 않는다. `appr`가 켜기 요청을 올리면 자기 요청은 승인할 수 없다(공통 문서 4장). | (가) 모든 Admin 역할(ops, appr, co)에 허용한다(프로토타입). (공통 결정 D8, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R11, AC36, 6장) |
| Q8 | 목록 행을 누르면 상세(EARN-02)가 열린다. 같은 행의 토글을 누를 때는 상세로 가지 않고 모달만 열려야 하는가? | 상세로 가지 않고 모달만 연다(프로토타입 event.stopPropagation(), D21 행 안 버튼은 행 이동을 일으키지 않음). (테스트 판단: Claude) (반영: AC4) |
| Q9 | Memo가 공백뿐일 때 프로토타입은 공백을 그대로 붙여 "{Reason code} ·    " 같은 사유를 만든다. 공백뿐인 Memo는 빈 것으로 보고, Memo의 앞뒤 공백은 빼서 붙여도 되는가? 뺀다면 공백의 범위는 켜기 사유(R5)와 같은 `trim()` 기준인가? | (나) 앞뒤 공백을 지우고 저장하며 공백만이면 빈 값으로 본다. 공백 범위는 JS trim() 기준, 가운데 공백은 그대로 둔다. (공통 결정 D11, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R12, AC13, AC14, 5장 사유 문자열, 6장, EX14, EX15) |
| Q10 | Exposed 켜기(Exposed ON) 요청이 승인 반영되면 `exposed`만 true가 되고 `newDep`, `status`는 그대로인가(AC26)? 기획 문서에는 반영하는 필드가 적혀 있지 않다. | 그렇다. exposed만 true가 되고 newDep, status는 그대로다(APR-002 기획 applyReq의 vexp 분기). (테스트 판단: Claude) (반영: R7, AC26) |
| Q11 | 승인 대기 잠금(R8)의 범위를 확인해 달라. (a) 지금 스펙: 볼트를 대상으로 하는 "In Review" 요청이 하나라도 있으면 유형과 무관하게 두 토글을 모두 잠근다. Reopen 요청 대기 중에는 위험을 줄이는 Exposed OFF도 못 하고, `vault_change` 같은 다른 유형 요청도 토글을 잠근다. (b) 같은 토글 종류(`payload.kind`)의 `toggle_on` 요청만 그 토글을 잠근다(Q2와 묶임). (c) 켜기만 잠그고 끄기는 항상 허용한다. 이 경우 끄기가 반영되면 대기 중인 켜기 요청을 어떻게 하는가(유지, 자동 반려)? | (a) 지금 스펙대로 볼트를 대상으로 하는 In Review 요청이 하나라도 있으면 유형과 관계없이 두 토글과 상세 버튼을 모두 잠근다(프로토타입 pendingFor, 공통 문서 5장). (테스트 판단: Claude) (반영: R8, AC27) |
| Q12 | 잠긴 토글과 상세 버튼의 비활성 방식은? (a) `disabled` 속성: 포커스가 가지 않고 눌러도 아무 일이 없다. (b) `aria-disabled="true"`: 포커스는 가고, 누르면 토스트로 대기 중 요청 번호를 알린다(문구 필요). (c) 상세 버튼은 숨긴다. AC27의 확인 방법과 키보드 접근(B13)이 달라진다. | (가) disabled 속성. 비활성 이유가 있으면 옆에 짧은 글자(예: Pending)를 함께 보여 색만으로 구분하지 않는다. (공통 결정 D6, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R8, AC27, AC34, 6장) |
| Q13 | 목록 토글의 컨트롤 형식과, 누른 뒤 값이 바뀌지 않았을 때([Cancel]·✕, 잠김, 거절, 켜기 요청 제출)의 표시는? (a) 체크박스형: 누르는 순간 바뀐 표시를 데이터 값으로 되돌려 그린다. (b) 버튼형(`aria-pressed`): 값이 바뀔 때만 표시가 바뀐다. 켜기 요청 대기 중에는 꺼진 표시에 잠김 표시만 붙는가, "대기 중" 같은 세 번째 상태로 보이는가? 모달이 닫힌 뒤 포커스를 모달을 연 토글·버튼으로 돌려놓는가? — D18에서 정한 부분(컨트롤 형식과 표시 부분): (가)+(나) 토글은 role="switch"와 aria-checked에 보이는 글자 On/Off를 더한다. 보기 선택 버튼·칩은 aria-pressed를 쓴다. 선택된 칩을 다시 눌러도 선택을 유지한다. | 스위치는 데이터 값으로만 그려 값이 바뀌지 않으면 표시도 그대로이고, 켜기 요청 대기 중에는 세 번째 상태 없이 꺼진 스위치에 disabled와 "Pending" 글자만 붙인다(D47). 모달이 닫히면 연 토글·버튼으로 포커스를 돌리고(D5), 그것이 잠겨 disabled면 목록은 같은 행의 볼트 id 링크, 상세는 Export CSV 버튼으로 돌린다. (테스트 판단: Claude) (반영: R13, AC34, AC37, AC38, 6장) |
| Q14 | [Apply now]·[Submit for approval]을 빠르게 두 번 누르면 두 번째 누름은 어떻게 되는가? (a) 첫 누름에서 모달이 닫히므로 아무 일도 없다(토스트 없음). (b) Q6의 동시 변경으로 보고 거절 토스트를 띄운다. 어느 쪽이든 반영·요청은 한 번만 일어난다. | (a)+(b) 첫 누름에서 버튼을 비활성으로 두고 모달을 닫아 한 번만 반영한다. 요청은 한 건, seq.req는 1만 증가한다. (공통 결정 D13, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC39, 6장) |
| Q15 | 권한 없음(Q7), Deactivated(Q4), 승인 대기 잠김(R8), 동시 변경(Q6)이 겹치면 어느 것을 먼저 판정하고 무엇을 보이는가? 예: 권한 → Deactivated → 잠김 → 동시 변경 순서로 판정하고 첫 사유만 보인다. | 한 순서로 판정하고 첫 사유만 보인다: 권한 → 대상 상태 → 잠금 → 동시 변경 → 입력 검사. (공통 결정 D10, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R9, AC40, 6장) |
| Q16 | 목록에 Status나 Exposed 필터가 걸린 채 끄기를 반영하면? (a) 다시 그릴 때 필터를 적용해 맞지 않는 행을 바로 숨긴다(AC18은 필터가 All일 때로 좁힘). (b) 방금 바꾼 행은 남기고 다음 필터 조작 때 다시 거른다. 다시 그린 뒤 검색어와 선택값은 남는가? | (가) 반영 직후 다시 그려 필터를 적용한다. 다시 그린 뒤 검색어와 선택값은 유지한다. (공통 결정 D53, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC18, AC41, 6장) |
| Q17 | Memo와 켜기 사유의 길이 상한과 줄바꿈 처리는? 상한을 두면 글자 수와 초과 때 동작(입력 막기 또는 토스트)을, 줄바꿈은 그대로 저장할지 공백 하나로 바꿀지 정해 달라. 값은 감사 기록, 볼트 이력, 요청 `summary`에 그대로 들어간다. | 상한 500자(JS length), 입력 칸 maxlength로 더 입력하지 못하게 막는다. 줄바꿈은 공백 하나로 바꿔 저장한다. (공통 결정 D9, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R12, AC42, AC43, 5장 입력 칸 제한, 6장, EX14) (Q23 답변으로 일부 철회) |
| Q18 | 조작 결과(볼트 값, 요청, 감사 기록, 볼트 이력)는 새로 고침 뒤에도 남는가? (a) 메모리에만 두어 화면 이동에는 남고 새로 고침하면 `web/data/sample.js` 초기값으로 돌아간다. (b) 브라우저 저장소에 남긴다(테스트 초기화 방법 필요). FND-001이 정할 일이면 그렇게 적어 달라. | (가) 메모리에만 둔다(새로 고침하면 예시 데이터 초기값). 열린 모달은 새로 고침·화면 주소 변경 때 닫는다. (공통 결정 D7, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R14, AC44, 6장) |
| Q19 | `newDep`와 `status`가 서로 맞지 않는 데이터(예: `newDep`=true, `status`="Closed to New Deposits")에서는 버튼 글자(`newDep` 기준)와 Status 열(`status` 기준)이 다르게 보인다. (a) 정합을 입력 계약(5.1)에 넣어 데이터를 주는 곳이 보장한다. (b) 이 기능이 한쪽을 기준으로 맞춘다. Q1, Q3, Q4와 함께 답해 달라. — D2에서 정한 부분((a) 정합을 입력 계약에 넣는 부분): (가) 앞단이 보장한다. 형식 검증 위치는 web/data/ 모듈 경계(나중에 백엔드 응답 스키마 검증)로 하고, 화면은 형식이 맞는 입력만 받는다. 화면 스펙에서 형식 이탈 처리는 범위 밖이다. | 남은 부분 없음: 정합은 앞단이 보장하고(D2) 이 기능은 한쪽에 맞추지 않는다. 버튼 글자는 newDep, Status 열은 status를 그대로 따른다. (테스트 판단: Claude) (반영: 5.1, 6장) |
| Q20 | AC25, AC26, EX12는 APR-002의 승인 반영이 있어야 판정할 수 있는데 APR-002는 아직 구현되지 않았다. (a) 이 스펙이 `payload`로 볼트 값을 바꾸는 반영 함수를 제공하고 그 함수로 판정한다. (b) 이 AC들을 APR-002로 옮기고 이 스펙에는 `payload` 계약(5장)만 남긴다. 어느 쪽인가? | (나)+(다) 대상 화면으로 가는 버튼·행은 주소 이동까지만 하고(대상이 없으면 FND-001의 "Not built yet."), 대상 스펙의 모달은 열지 않는다. 이 스펙의 AC는 이동 요청까지만 판정하고 나머지는 대상 스펙에서 판정한다. (공통 결정 D16, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R7, AC25, AC26, EX12) |
| Q21 | Q17의 "줄바꿈은 공백 하나로 바꿔 저장한다"에서 (a) 연속 줄바꿈("a\n\nb")은 줄바꿈마다 공백 하나("a  b")인가, 줄바꿈 묶음 전체를 공백 하나("a b")로 바꾸는가? (b) CRLF("\r\n")는 줄바꿈 하나로 보아 공백 하나가 되는가, 두 문자가 각각 공백이 되는가? 저장된 값은 감사 기록, 볼트 이력, 요청 `summary`에 그대로 들어간다. | 줄바꿈 하나(`\r\n`, `\n`, `\r` 중 하나)마다 공백 하나로 바꾼다. 연속 줄바꿈 "a\n\nb"는 "a  b"가 되고, CRLF는 줄바꿈 하나라 공백 하나가 된다(JS `replace(/\r\n|\r|\n/g, " ")`). 1단계 범위를 넓히지 않도록 묶음 압축 같은 추가 규칙은 두지 않는다. (테스트 판단: Claude) (반영: R12, AC45, 6장, EX18) |
| Q22 | AC30이 상세 버튼 id를 `vault-dep-btn`·`vault-exp-btn`으로 적었는데, 0장은 EARN-004와 같은 id를 써야 한다고 하고 EARN-004 AC5와 현재 구현(`web/views/vault.ts`의 `VAULT_IDS`)은 `vault-newdep`·`vault-exposed`다. 어느 쪽을 쓰는가? (스펙 검토 5-1, 5-3) | 이미 병합된 EARN-004의 id `vault-newdep`·`vault-exposed`를 그대로 쓴다. AC30의 상세 버튼 id를 이 값으로 고친다. (테스트 판단: Claude) (반영: AC30, 5장 상세 버튼 id, 0장) |
| Q23 | Memo `rmemo`는 FND-001 공통 부품의 한 줄 `<input type="text">`라 줄바꿈이 들어오지 않고, `maxlength="500"`을 넣으려면 공통 부품을 고쳐야 한다(AC42, AC43, EX14). Memo에 대한 줄바꿈 규칙과 500자 상한은 어떻게 하는가? (스펙 검토 5-1, 5-2) | Memo는 FND-001의 한 줄 입력을 그대로 쓰고 줄바꿈 규칙은 켜기 사유 `rs`(textarea)에만 적용한다. EX14의 Memo 줄바꿈 예는 화면에서 나올 수 없으므로 줄바꿈 없는 값으로 고친다. 500자 상한은 `rmemo`에도 `maxlength="500"`으로 두되, 공통 부품에 선택 인자로 넣어 다른 화면의 동작은 바꾸지 않는다. (테스트 판단: Claude) (반영: R12, AC42, AC43, AC46, 5장 입력 칸 제한, 6장, EX14, EX17) |
| Q24 | 화면을 그린 뒤 데이터가 바뀌어, 토글·상세 버튼을 누르는 순간(모달을 열기 전) 그 볼트가 잠겼거나 데이터에서 없어진 경우의 동작을 정해 달라. (a) 볼트가 없어졌을 때 모달을 여는가(AC29(c)는 모달을 연 뒤에 없어진 경우만 정한다. 잠긴 경우 모달을 열지 않는 것은 AC27이 정한다), (b) 포커스는 어디로 가는가(AC37은 모달이 닫힐 때만 정한다), (c) 토스트를 보이는가. (현재 구현: 모달을 열지 않고 화면을 다시 그린다. 목록은 그 행이 사라지고 상세는 not found가 된다. 포커스는 다시 그린 같은 id 요소가 활성이면 그것, 아니면 AC37의 대체 위치(목록은 같은 행 볼트 id 링크, 상세는 Export CSV)로 간다. 토스트는 보이지 않는다.) (verify SQ1·SQ2, conformance 스펙 질문 1, 변이 "나" app.ts:811:9, app.ts:811:47) | 현재 구현대로. 모달을 열지 않고 다시 그리며 토스트는 보이지 않는다. 포커스는 같은 id 요소가 활성이면 그것, 아니면 AC37의 대체 위치로 간다. (테스트 판단: Claude) (반영: AC47, 6장) |
| Q25 | 목록에 Status·Exposed 필터가 걸린 채 끄기를 반영해 그 행이 목록에서 빠지면(AC41), 모달을 연 스위치와 AC37의 대체 위치(같은 행 볼트 id 링크)가 모두 없어진다. 이때 포커스는 어디로 가는가? (현재 구현: 포커스를 옮기지 않는다. 포커스는 document.body에 남는다.) (verify SQ3, dev-notes) | 현재 구현대로. 돌릴 곳이 없으면 포커스를 옮기지 않는다. (테스트 판단: Claude) (반영: R13, AC48, 6장) |
| Q26 | 이 기능을 위해 FND-001 공통 부품의 인터페이스를 넓힌 것을 스펙 5장에 적고, 같은 부품을 쓰는 BRW-002·BRW-004·MKT-002와 맞출지 정해 달라. 대상: 모달 열기 함수의 선택 인자 `fallback`(연 버튼이 비활성이면 포커스를 보낼 곳, AC37), `reasonModalBody`의 선택 인자 `memoMax`(Q23 답이 선택 인자로 두라고 정했으나 5장에 인자 이름은 없다). (현재 구현: 두 선택 인자를 더했고, 인자를 주지 않는 기존 화면의 동작은 같다. 다른 스펙에는 적용하지 않았다.) (verify SQ6, dev-notes) | 현재 구현대로. 두 선택 인자(`fallback`, `memoMax`)를 5장에 적고, 다른 스펙(BRW-002·BRW-004·MKT-002)에는 이 스펙에서 적용하지 않는다. (테스트 판단: Claude) (반영: 5장 FND-001 공통 부품 확장) |
| Q27 | 요청 id를 만들 때 "REQ-L-" + `seq.req` 4자리 0 채움(AC22, 5장)과 같은 id가 이미 `requests`에 있으면 어떻게 하는가? (현재 구현: APR-002의 공통 `createRequest`를 써서 같은 id가 이미 있으면 다음 빈 번호를 쓴다(APR-002 AC41). 예시 데이터에서는 겹치지 않는다.) (verify SQ8, dev-notes) | 현재 구현대로. APR-002의 공통 `createRequest`대로 겹치면 다음 빈 번호를 쓴다(APR-002 AC41). (테스트 판단: Claude) (반영: AC49, 5장 요청 `id`, 6장) |
| Q28 | 구현에서 정한 다음 세부 사항을 그대로 확정하는가? (1) 켜기 모달 [Submit for approval] 버튼의 고정 id `rs-submit`(R10은 모든 버튼에 고정 id를 요구하지만 AC30에 없다), (2) 켜기 사유 textarea의 높이 `rows="4"`(APR-002 반려 사유 칸과 같음), (3) 동작 이름 `data-action`: 목록 스위치 `earn-vdep`·`earn-vexp`, 상세 버튼 `vault-vdep`·`vault-vexp`, 켜기 제출 `vault-toggle-submit`, (4) 끄기 반영 때 감사 기록 `at`과 볼트 이력의 시각을 같은 시각 값 하나로 쓴다. (현재 구현: 위 (1)~(4) 그대로.) (verify SQ4·SQ5, dev-notes) | 현재 구현대로. (1)~(4)를 그대로 확정한다. (테스트 판단: Claude) (반영: AC16, AC30, AC42, 5장 입력 칸 제한·버튼 id·동작 이름·시각) |
| Q29 | 다음 `[추정]` 항목을 현재 구현대로 확정하는가? (1) AC29: Q6 답의 "상태"를 (b) 그 토글 값으로 읽음(현재 구현: 실행 순간 볼트 존재·잠금·그 토글 값을 다시 확인한다), (2) AC30: 목록 토글 id `vdep-{볼트 id}`·`vexp-{볼트 id}`(현재 구현: 같음), (3) AC34: 상세 버튼 옆 글자 "Pending"(현재 구현: 같음), (4) 6장 "외부 호출 실패" 행: 갱신 중 예외가 나면 일부만 바뀐 상태를 남기지 않는다(현재 구현: 스펙과 다르다. 기록할 값을 먼저 만든 뒤 끄기는 볼트 값 → 볼트 이력 → 감사 기록, 켜기는 요청 → 감사 기록 순서로 쓰고 되돌리기는 없어, 마지막 단계에서 예외가 나면 일부만 바뀐 상태가 남을 수 있다. 형식이 맞는 데이터 안에서는 예외가 날 조건이 없다). 보장해야 하는 예외 조건이 있으면 함께 정해 달라. (verify SQ7, conformance 스펙 질문 2) | 현재 구현대로. (1)~(3)은 그대로 확정한다. (4)는 입력 형식을 앞단이 보장하므로(D2) 형식이 맞는 데이터에서 예외가 날 조건이 없다고 보고, 되돌리기는 1단계 범위에 두지 않는다. 6장 행은 현재 쓰기 순서로 고친다. (테스트 판단: Claude) (반영: AC29, AC30, AC34, 6장 외부 호출 실패, 0장) |
