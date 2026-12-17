# APR-002: Approvals › Request — 검토 · 승인 · 반려

- 상태: 승인
- 기획 문서: docs/planning/apr-request-review.md (공통 문서 docs/planning/00-common.md 포함)
- 선행 스펙: FND-001, APR-001, LST-001
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 15개, AC 62개, 예시 25행, 미결 질문 36개(Q1~Q36 모두 답변 반영, Q19 · Q20 · Q24 바뀐 답 반영)
- 추정 항목: 없음(5.3 함수 위치는 Q26 답으로 확정)
- 선행 관계: 저장 검사 함수 `settingsCheck`는 선행 스펙 LST-001이 정의한다(기획 문서 이번 범위 · 선행 스펙, 공통 문서 §3 표). 이 스펙은 결과만 쓴다. 요청 ID가 없을 때의 "not found" 안내는 FND-001 R24 · AC93을 쓴다(AC45)
- 사람 답변 점검: 없음
- 기획 문서 안에서 서로 다른 곳:
  - Lending Settings 변경 요청의 "Auto checks re-run now" 카드: "이번 범위에서 빼는 것"은 자동 확인 재실행 표를 2단계로 두지만, 1단계 화면과 프로토타입(`acAlways`)은 settings 요청에서 이 카드를 1단계에도 보인다. Q2 답으로 카드를 두지 않고 저장 검사 실패 시 승인을 막는 것은 둔다(AC50, R15).
  - 마켓 등록 승인 시 자동 검증 재실행: 화면 설명 B는 "마켓 등록 · 설정 변경은 승인 시 자동 검증 재실행"이라 하고, 프로토타입 1단계(`AC()` 거짓)와 공통 문서 §2는 마켓 등록 자동 확인을 2단계로 둔다. Q3 답으로 재실행을 넣지 않는다(AC50).
  - settings 확인 항목 "Impact preview reviewed": 영향 미리보기는 2단계(공통 문서 §2, `p2` 배너)인데 1단계 확인 항목 문구는 그대로다. Q4 답으로 문구를 그대로 보인다(AC19, EX1).
  - Change history의 'from'(적용 시점) 문구: 프로토타입 `approveReq`의 고정 문구와 예시 데이터 `setHist`의 기존 행(구체 일시, 승인 담보 추가는 "On approval")이 다르다. Q8 답으로 프로토타입 고정 문구를 쓰고 기존 행은 바꾸지 않는다(AC23).
- 범위에서 뺀 것:
  - 자동 확인 재실행 표("Auto checks re-run now"): `p2`, `T2` 표시 2단계 요소다. settings 요청에도 두지 않는다(Q2).
  - 영향 미리보기 배너("2단계 · Impact preview …"): `p2` 요소, 공통 문서 §2의 2단계 목록.
  - settings 요청 중 `kind: "limits"`(대출 한도)의 Request 카드 표와 반영: 공통 문서 §2에서 대출 한도는 2단계다.
  - `gate_remove`(게이트 해제)의 반영: 공통 문서 §2에서 게이트 해제는 2단계다. 이 요청과 settings `limits` 요청은 1단계에 생기지 않는다고 보고 입력 계약에서 뺐다(Q13).
  - 요청을 만드는 각 화면의 입력과 검증, 요청 목록(APR-001): 기획 문서 "이번 범위에서 빼는 것".
  - 화면 틀, 메뉴, 화면 주소, 토스트, 모달, 감사 기록 함수: FND-001이 제공한다(공통 문서 §3).
- 범위에서 뺀 것(추가): 저장 검사 함수 `settingsCheck`의 정의와 검사 규칙. LST-001이 정의한다.
- 분할 제안: AC가 62개다. 검토 화면 표시와 승인 · 반려는 버튼과 체크 상자를 함께 써야 확인할 수 있어 따로 떼지 않고, 다음 두 단위로 나눈다.
  - APR-002a 검토 화면과 승인 · 반려 · 요청 생성: R1~R6, R13~R15 (AC1~AC24, AC38~AC45, AC47~AC50, AC52, AC53, AC55, AC56, AC59~AC62, 44개). 승인은 유형별 반영 자리를 부르는 것까지 두고, 예시는 settings collat(AC33)만 함께 넣어 EX7을 판정한다.
  - APR-002b 유형별 승인 반영: R7~R12 (AC25~AC37, AC46, AC51, AC54, AC57, AC58, 18개). APR-002a의 승인 동작 위에서 개발 · 검증하며, 반영 함수는 단위 테스트로 따로 검증할 수 있다.

## 1. 목적

Ops가 올린 승인 요청을 승인 역할 계정이 한 화면에서 검토하고, 확인 항목을 모두 체크한 뒤 승인하거나 사유를 적어 반려하게 한다. 승인하면 요청 유형별 변경이 데이터에 반영되고 감사 기록이 남는다.

## 2. 범위

### 포함

- 요청 검토 화면(화면 이름 `review`, 대상 요청 ID를 받는다): 머리, Request 카드, Approval checks 카드, 상태 안내 배너, 반려 사유 배너
- 승인 가능 조건: 요청 유형별 승인 역할과 현재 역할 일치, 본인 요청 승인 불가, 확인 항목 전부 체크
- [Approve]: 상태 Approved, 요청 유형별 반영, Change history 기록, 감사 기록
- [Reject]: 사유 10자 이상 입력 후 상태 Rejected, 감사 기록
- 요청 유형별 Request 카드 내용과 승인 확인 항목, 1단계 확인 항목 문구(`MANCK`)
- 요청 생성 공통 함수(`newReq`)
- Lending Settings 변경 요청의 승인 시 저장 검사 재실행

### 제외

- 자동 확인 재실행 표("Auto checks re-run now", 2단계). settings 요청에도 두지 않는다(Q2). 마켓 등록 승인 시 자동 검증 재실행도 하지 않는다(Q3)
- 영향 미리보기(2단계)
- 대출 한도(`settings` 중 `kind: "limits"`) 요청의 표시와 반영(2단계)
- 게이트 해제(`gate_remove`) 요청의 반영(2단계)
- 요청을 만드는 각 화면의 입력과 검증(해당 스펙)
- 요청 목록(APR-001)
- 화면 틀, 메뉴, 화면 주소, 역할 전환, 토스트, 모달, 감사 기록 함수(FND-001)
- 저장 검사 함수 `settingsCheck`의 정의와 검사 규칙(LST-001)

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | 검토 화면 머리에 제목, 요청 요약 줄, 상태 배지, 목록으로 돌아가는 버튼을 보인다 | [기획] 1단계 화면 APR-REVIEW, 프로토타입 `vReview` |
| R2 | 검토 중인 요청에만 [Reject]와 [Approve]를 보이고, 역할 · 본인 여부 · 확인 항목 체크에 따라 활성화한다 | [기획] 화면 설명 B "승인 확인 항목 전부 체크 시 [Approve] 활성", 프로토타입 `vReview` |
| R3 | 승인할 수 없는 이유를 안내 배너로 보인다 | [기획] 1단계 화면 "You cannot approve your own request.", 프로토타입 `vReview`의 `why` |
| R4 | Request 카드에 유형, 대상, 변경 요약과 요청 유형별 상세 표를 보인다 | [기획] 이번 범위 "요청 유형별 Request 카드 내용(reqDetail)", 프로토타입 `reqDetail` |
| R5 | Approval checks 카드에 요청 유형별 확인 항목을 체크 상자로 보이고, 1단계 문구 대체를 적용한다 | [기획] 공통 문서 §6, 이번 범위 "1단계의 확인 항목 문구", 프로토타입 `ckLabel` |
| R6 | [Approve]를 누르면 요청 유형별 반영 후 상태를 Approved로 바꾸고 Change history와 감사 기록을 남긴다 | [기획] 이번 범위 "[Approve]: 상태 Approved, 요청 유형별 반영(applyReq), 감사 기록", 프로토타입 `approveReq` |
| R7 | 마켓 등록과 재활성화(`toggle_on`) 요청을 승인하면 대상 마켓 · 볼트의 값을 바꾼다 | [기획] 프로토타입 `applyReq`, 공통 문서 §5 |
| R8 | 볼트 등록 · 변경 요청을 승인하면 볼트를 추가하거나 이름과 최소 예치를 바꾼다 | [기획] 프로토타입 `applyReq` |
| R9 | 게이트 등록 요청을 승인하면 게이트를 추가하고, Enter · Vault 게이트는 기본 게이트의 멤버를 초기 적재 대기 행으로 복사한다 | [기획] 프로토타입 `applyReq`, 공통 문서 §9 "새 게이트 초기 적재" |
| R10 | LP 등록 · 해제 요청을 승인하면 승인 LP 목록을 바꾸고 등록된 모든 Enter 게이트에 추가 · 제거 대기 행을 만든다 | [기획] 프로토타입 `applyReq`, 공통 문서 §9 "승인 시 Enter Gate 반영" |
| R11 | Lending Settings 변경, 승인 담보 추가 · 제외 요청을 승인하면 담보 · 전역 값을 바꾸고, 담보 제외 시 그 담보의 Active 마켓을 신규 차입 차단한다 | [기획] 프로토타입 `applyReq`, 화면 설명 A |
| R12 | 청산자 추가 · 해제 요청을 승인하면 청산자 명단을 바꾼다 | [기획] 프로토타입 `applyReq` |
| R13 | [Reject]를 누르면 사유 입력 모달을 열고, 공백을 뺀 사유가 10자 이상일 때만 상태를 Rejected로 바꾸고 감사 기록을 남긴다 | [기획] 화면 설명 B "반려 사유 10자 이상", 프로토타입 `rejectReq` |
| R14 | 다른 스펙이 쓰는 요청 생성 함수가 요청 ID를 채번하고 상태 In Review, 요청자, 시각을 기록한다 | [기획] 이번 범위 "요청 생성 공통 함수(newReq)", 공통 문서 §8 `newReq` |
| R15 | Lending Settings 변경 요청은 저장 검사를 통과해야 승인할 수 있고, 승인 시 LST-001이 정의한 저장 검사를 다시 실행한다 | [기획] 이번 범위 "저장 검사는 LST-001이 정의한 함수(settingsCheck)를 다시 실행한다", 화면 설명 B "설정 변경은 승인 시 자동 검증 재실행", 프로토타입 `vReview`의 `acAlways`, `approveReq` |

## 4. 수용 기준 (AC)

용어: "요청자"는 요청의 `by`, "현재 역할"은 FND-001이 제공하는 현재 역할 키, "승인 역할"은 `RT[type].role`, "본인 요청"은 `by`가 현재 역할과 같은 경우, "역할 일치"는 현재 역할이 승인 역할과 같은 경우다. "저장 검사"는 선행 스펙 LST-001이 정의하는 `settingsCheck`(요청 payload를 받아 [항목, 참·거짓] 목록을 돌려준다)의 결과이며, settings 요청에서 "저장 검사 통과"는 모든 항목이 참인 것이다. 검사 규칙은 이 스펙에서 다시 정하지 않는다. settings가 아닌 요청은 항상 저장 검사 통과로 본다. "현재 시각"은 공통 문서 §8 `now()`의 값이다: 기준 시각(`SAMPLE.today`)에 실제 시각의 한 시간 미만 경과분을 더해 UTC "MM-DD HH:mm"으로 쓴다(게이트 `since`도 같은 값, [답변 Q5]). "비활성"은 `disabled` 속성을 둔 것이다(누를 수 없고 Tab으로 가지 않는다, [답변 Q12]). 비활성 이유는 AC10 안내 배너와 함께 비활성 컨트롤 옆의 짧은 글자로도 보인다([답변 Q20], AC55). 컨트롤의 고정 id는 이 스펙이 정하지 않으며 구현자가 정해 dev-notes에 적는다([답변 Q12]). 검토 화면의 마크업 구조(머리 틀, 버튼 묶음, 카드를 닫는 위치, 표 행 태그)는 이 스펙이 고정하지 않으며, 배치는 공통 기준 B10 · B11(폭 1280px · 400px) E2E로 확인한다([답변 Q30]).

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | 요청이 있다 | 검토 화면을 연다 | H1이 "Review · " + `RT[type].label`이고, 상태 배지 글자가 요청의 `status`다 | [기획] 1단계 화면 APR-REVIEW |
| AC2 | R1 | 요청이 있다 | 검토 화면을 연다 | 요약 줄이 "{id} · {target} · requested by {ROLES[by].name} · {at}"이다. `target`은 `esc()`를 거친다 | [기획] 프로토타입 `vReview` |
| AC3 | R1 | 상태가 In Review, Approved, Rejected 중 하나다 | 검토 화면을 연다 | 배지 색조가 In Review는 warn, Approved는 ok, Rejected는 bad다 | [기획] 프로토타입 `vReview` |
| AC4 | R1 | 검토 화면이 열려 있다 | [← Approvals]를 누른다 | 요청 목록 화면(`approvals`, APR-001)으로 이동한다 | [기획] 1단계 화면 "BUTTON: [← Approvals]" |
| AC5 | R2 | 상태가 In Review가 아니다 | 검토 화면을 연다 | [Reject]와 [Approve]가 없다 | [기획] 프로토타입 `vReview` |
| AC6 | R2 | 상태 In Review, 본인 요청 | 검토 화면을 연다 | [Reject]와 [Approve]가 모두 비활성이다 | [기획] 1단계 화면, 화면 설명 B "요청자는 자기 요청을 승인할 수 없다" |
| AC7 | R2 | 상태 In Review, 본인 요청 아님, 역할 불일치 | 검토 화면을 연다 | [Reject]와 [Approve]가 모두 비활성이다 | [기획] 프로토타입 `vReview` |
| AC8 | R2 | 상태 In Review, 본인 요청 아님, 역할 일치, 체크하지 않은 확인 항목이 하나 이상 있다 | 검토 화면을 연다 | [Reject]는 활성, [Approve]는 비활성이다 | [기획] 화면 설명 B, 프로토타입 `vReview` |
| AC9 | R2 | 상태 In Review, 본인 요청 아님, 역할 일치, 확인 항목 전부 체크, 저장 검사 통과 | 마지막 항목을 체크한다 | [Approve]가 활성이 된다 | [기획] 화면 설명 B, 프로토타입 `vReview` |
| AC10 | R3 | 상태 In Review | 검토 화면을 연다 | 배너 문구를 위에서부터 처음 맞는 조건으로 정한다: 본인 요청이면 "You cannot approve your own request.", 역할 불일치면 "Needs Approver — switch the account at the top."(승인 역할 `appr`) 또는 "Needs Compliance Officer — switch the account at the top."(승인 역할 `co`), 저장 검사 실패면 "Auto checks failing.", 체크하지 않은 항목이 있으면 "Check every item to approve.", 모두 아니면 배너가 없다. 상태가 In Review가 아니면 이 배너가 없다 | [기획] 프로토타입 `vReview`의 `why` |
| AC11 | R3 | AC10의 배너가 있다 | 검토 화면을 연다 | 본인 요청 또는 역할 불일치 배너는 info 색조, 나머지는 neu 색조다 | [기획] 프로토타입 `vReview` |
| AC12 | R4 | 모든 요청 유형 | 검토 화면을 연다 | Request 카드에 Type = `RT[type].label`, Target = `target`, Change = `summary`가 보인다. `target`과 `summary`는 `esc()`를 거친다 | [기획] 1단계 화면 Request 카드, 프로토타입 `vReview` |
| AC13 | R4 | `type` settings, `payload.kind` collat | 검토 화면을 연다 | 열 Value · Current · Requested 표에 Max Borrow LTV, Alert 1 LTV, Alert 2 LTV 3행이 이 순서로 있다. Current는 대상 담보(`payload.a`)의 현재 `max`, `a1`, `a2`, Requested는 `payload.max`, `payload.a1`, `payload.a2`이고 둘 다 값 뒤에 "%"를 붙인다. Current와 Requested가 다른 행만 강조 표시한다. Current는 요청 상태와 관계없이 화면을 그리는 시점의 데이터 값이다(승인된 요청은 Current와 Requested가 같아져 강조 행이 없을 수 있다). 강조 행은 색과 함께 Requested 칸 값 뒤의 neu 색조 "Changed" 배지로도 구분한다. 강조하지 않는 행에는 이 배지가 없다 | [기획] 1단계 화면 표, 프로토타입 `reqDetail`. Current 시점은 [답변 Q9], 글자 구분은 [답변 Q18], [답변 Q20] |
| AC14 | R4 | `type` settings, `payload.kind` fees 또는 mins | 검토 화면을 연다 | 열 Value · Current · Requested 표에 `payload.g`의 키마다 한 행이 있다. Value는 `GL[key][0]`, Current는 `globals[key]`, Requested는 `payload.g[key]`이고 값은 공통 문서 §8 `glv`로 표시한다(`feeTo`는 그대로, `fee` · `lenderFee`는 소수 둘째 자리, 나머지는 정수, 뒤에 `GL[key][1]`). Current와 Requested가 다른 행만 강조 표시하고, 색과 함께 Requested 칸 값 뒤의 neu 색조 "Changed" 배지로도 구분한다. Current와 Requested가 같은 행은 색으로 강조하지 않고 이 배지도 없다([답변 Q22]). 행 순서는 `payload.g`의 키 순서다. Current는 요청 상태와 관계없이 화면을 그리는 시점의 `globals` 값이다. "다른 행"은 `glv` 표시 값이 아니라 원래 값을 `!==`로 비교해 정한다(표시가 같아도 원래 값이 다르면 강조 · 배지를 둔다) | [기획] 프로토타입 `reqDetail`, 공통 문서 §8 `glv`. 행 순서는 [답변 Q16], Current 시점은 [답변 Q9], 글자 구분은 [답변 Q18], [답변 Q20], 같은 값 행은 [답변 Q22], 비교 값은 [답변 Q36] |
| AC15 | R4 | `type` lp_register | 검토 화면을 연다 | 열 Field · Value 표에 Institution = "{payload.inv} · {payload.name}", KYB = `payload.kyb`, Lending wallet = `payload.wallet`, Shown to borrowers as = `payload.show` 4행이 이 순서로 있다 | [기획] 프로토타입 `reqDetail` |
| AC16 | R4 | `type` gate_register | 검토 화면을 연다 | 열 Field · Value 표에 Type = `payload.kind`, Name = `payload.name`, Contract = `payload.addr` 3행이 이 순서로 있다 | [기획] 프로토타입 `reqDetail` |
| AC17 | R4 | `type` mkt_register | 검토 화면을 연다 | 열 Term · Value 표에 대상 마켓(`payload.id`) 기준으로 Loan token · Collateral = "USDC · {col}", LLTV · Liquidation incentive = "{lltv}% · {inc}%", Maturity = "{mat} 00:00 UTC · unpaid debt can be liquidated in full" 3행이 이 순서로 있다 | [기획] 프로토타입 `reqDetail` |
| AC18 | R4 | `type`이 AC13~AC17에 없는 유형 | 검토 화면을 연다 | Request 카드에 AC12의 세 값만 있고 상세 표가 없다 | [기획] 프로토타입 `reqDetail` |
| AC19 | R5 | 모든 요청 유형 | 검토 화면을 처음 연다 | Approval checks 카드에 `RT[type].checks`의 항목마다 체크 상자가 순서대로 있고 모두 해제 상태다. "Auto checks pass"로 시작하는 항목은 `MANCK[type]`이 있으면 그 문구로, 없으면 원래 문구로 보인다 | [기획] 공통 문서 §6, 프로토타입 `ckLabel` |
| AC20 | R5 | 상태가 In Review가 아니거나, 본인 요청이거나, 역할 불일치 | 검토 화면을 연다 | 모든 체크 상자가 비활성이다 | [기획] 1단계 화면 "(disabled)", 프로토타입 `vReview` |
| AC21 | R5 | 요청 A의 항목 일부를 체크했다 | 다른 화면이나 다른 요청 B로 갔다가 A로 돌아온다 | A의 체크 상태가 그대로이고, B의 체크 상태는 A와 무관하다 | [기획] 프로토타입 `vReview`의 `UI.ck[r.id]` |
| AC22 | R6 | [Approve]가 활성이다 | [Approve]를 누른다 | 유형별 반영(AC25~AC37, settings는 AC33)을 한 뒤 상태가 Approved가 된다. 감사 기록에 action "Approved · {RT[type].label}", target `target`, reason `summary`가 현재 역할 이름으로 맨 앞에 쌓인다. 토스트 "{id} approved — applied"가 뜬다. 화면은 같은 요청의 검토 화면으로 다시 그려져 상태 배지 Approved, 버튼 없음, 안내 배너 없음이 된다. 실행 시점의 조건 재확인은 AC48, 대상 확인은 AC46을 따른다 | [기획] 프로토타입 `approveReq`. 재확인은 [답변 Q10] |
| AC23 | R6 | 승인한 요청의 `type`이 settings, collat_add, collat_remove 중 하나 | [Approve]를 누른다 | `setHist` 맨 앞에 {at 현재 시각, id 요청 ID, item(settings는 `target`, 나머지는 "Approved collateral"), chg `summary`, by `ROLES[by].name`, ap 현재 역할 이름, from 아래 문구} 한 행이 더해진다. from은 settings collat · collat_add · collat_remove면 "Max Borrow: takes after approval · Grade and alerts: after customer notice", settings fees면 "Borrower fee: takes · Lender fee: offers posted after approval · recipient: fills after approval", settings mins면 "Min Borrow: takes · Min Lend: offers posted after approval"이다. 기존 `setHist` 행은 바뀌지 않는다. 다른 유형은 `setHist`가 바뀌지 않는다 | [기획] 프로토타입 `approveReq`. from 문구는 [답변 Q8] |
| AC24 | R15 | `type` settings, 승인 처리를 실행하는 시점에 저장 검사가 실패한다. 저장 검사가 실패하면 AC9에 따라 [Approve]가 비활성이므로 화면 조작으로는 이 조건을 만들 수 없다. 승인 처리 함수를 직접 부르는 단위 테스트로 판정한다 | 승인 처리를 실행한다 | 토스트 "Auto checks failed on re-run"이 뜨고, 반영 · 상태 · `setHist` · 감사 기록이 바뀌지 않는다 | [기획] 프로토타입 `approveReq` |
| AC25 | R7 | `type` mkt_register | 승인한다 | 대상 마켓(`payload.id`)의 `status`가 Active, `exposed`가 true가 된다 | [기획] 프로토타입 `applyReq`, 공통 문서 §9 "승인 = Active · Exposed ON" |
| AC26 | R7 | `type` toggle_on | 승인한다 | `payload.kind`가 mexp면 마켓 `exposed` = true, mblk면 마켓 `blocked` = false, vexp면 볼트 `exposed` = true, vdep면 볼트 `newDep` = true이고 볼트 `status` = Active가 된다. 대상은 `payload.id`다 | [기획] 프로토타입 `applyReq` |
| AC27 | R8 | `type` vault_register | 승인한다 | `vaults` 끝에 볼트 한 건이 더해진다: name `payload.name`, addr `payload.addr`, vg `payload.vg`, min `payload.min`, exposed `payload.expose`, tvl · avail · apy · dapN · dapAmt 0, newDep true, status Active, curatorChanged false, curator `payload.curator`, alloc `payload.alloc`. ID는 "VLT-" + 번호를 세 자리로 채운 값이고(세 자리를 넘으면 그대로 늘린다. 예: "VLT-1000"), 번호는 기존 볼트 ID 번호 중 가장 큰 값 + 1이다. 새 볼트 ID로 빈 `depositors` 목록과 빈 `vaultEvents` 목록이 생긴다 | [기획] 프로토타입 `applyReq`. curator · alloc · ID는 [답변 Q6], 겹치지 않음은 [답변 Q17], 번호 규칙과 자릿수는 [답변 Q21] |
| AC28 | R8 | `type` vault_change | 승인한다 | 대상 볼트(`payload.id`)의 `name`이 `payload.name`, `min`이 `payload.min`이 되고 다른 필드는 바뀌지 않는다 | [기획] 프로토타입 `applyReq` |
| AC29 | R9 | `type` gate_register | 승인한다 | `gates` 끝에 {id, kind `payload.kind`, name `payload.name`, addr `payload.addr`, st "Registered", since 현재 시각("MM-DD HH:mm"), initial(kind가 Liquidator가 아니면 true), base 0}이 더해진다. id는 접두어(Enter "EG-", Liquidator "LG-", Vault "VG-") + 번호를 두 자리로 채운 값이다(두 자리를 넘으면 그대로 늘린다. 예: "EG-100"). 번호는 승인 전 같은 kind 게이트 수 + 1에서 시작하고, 그 id가 `gates`에 이미 있으면 1씩 올려 없는 첫 번호를 쓴다 | [기획] 프로토타입 `applyReq`. since 형식은 [답변 Q5], 자릿수와 겹침은 [답변 Q17] |
| AC30 | R9 | `type` gate_register, `payload.kind`가 Enter 또는 Vault | 승인한다 | 기본 게이트(Enter는 EG-01, Vault는 VG-01)에 속하고 `st`가 Member인 `enter` 행마다 {inv, wallet 원래 값, st "Add pending", reason "Initial load · 4 items complete", req 현재 시각, chain "—", now "ok", gate 새 게이트 id} 행이 `enter` 끝에 원래 행 순서대로 더해진다. 행의 게이트는 `gate` 필드이고, 없으면 EG-01로 본다. Liquidator면 `enter`가 바뀌지 않는다 | [기획] 프로토타입 `applyReq`, 공통 문서 §8 `eGate` |
| AC31 | R10 | `type` lp_register | 승인한다 | `lpList` 끝에 {inv, name, show, kyb(`payload.kyb`에서 "Completed · "를 뺀 값), st "Approved", wallet, users 빈 목록}이 더해진다(users는 [답변 Q6]). `st`가 Registered인 Enter 게이트마다 {inv "{payload.inv} · {payload.name}", wallet `payload.wallet`, st "Add pending", reason "LP registered · 4 items complete", req 현재 시각, chain "—", now "ok", gate 게이트 id} 행이 `enter` 맨 앞에 더해진다. 게이트가 여럿이면 `gates` 목록 순서대로 하나씩 맨 앞에 넣어 마지막 게이트의 행이 맨 위에 온다 | [기획] 프로토타입 `applyReq`. 행 순서는 [답변 Q16] |
| AC32 | R10 | `type` lp_revoke | 승인한다 | `lpList`에서 `inv`가 `payload.inv`인 행의 `st`가 Revoked가 된다. `st`가 Registered인 Enter 게이트마다 {inv "{inv} · {name}", wallet 그 LP의 wallet, st "Removal pending", reason "LP revoked", req 현재 시각, chain "—", now "remove", gate 게이트 id} 행이 `enter` 맨 앞에 더해진다. 게이트가 여럿이면 `gates` 목록 순서대로 하나씩 맨 앞에 넣어 마지막 게이트의 행이 맨 위에 온다 | [기획] 프로토타입 `applyReq`. 행 순서는 [답변 Q16] |
| AC33 | R11 | `type` settings | 승인한다 | `payload.kind`가 collat면 대상 담보(`payload.a`)의 max · a1 · a2가 payload 값이 된다. fees 또는 mins면 `globals`에서 `payload.g`에 있는 키만 payload 값이 되고 나머지 키는 그대로다. 반영 뒤 공통 문서 §8 `recalcGrades("settings")`를 실행한다(Grade와 알림 재판정은 그 정의를 따르되, 알림 토스트와 이전 값은 AC58을 따른다) | [기획] 프로토타입 `applyReq`, 공통 문서 §8 `recalcGrades` |
| AC34 | R11 | `type` collat_add | 승인한다 | `collat` 끝에 {a, type, issuer, oracle, max, a1, a2(모두 payload 값), status "Approved"}가 더해진다 | [기획] 프로토타입 `applyReq` |
| AC35 | R11 | `type` collat_remove | 승인한다 | 대상 담보(`payload.a`)의 `status`가 Removed가 되고, `col`이 그 담보이고 `status`가 Active인 마켓의 `blocked`가 모두 true가 된다. 다른 마켓은 바뀌지 않는다 | [기획] 프로토타입 `applyReq`, 확인 항목 "Affected markets will be blocked for new borrows" |
| AC36 | R12 | `type` liq_add | 승인한다 | `liqs` 끝에 {n `payload.n`, addr `payload.addr`, st "Member", added(승인 시점 `now()`가 쓰는 시각(`SAMPLE.today` 기준)의 UTC 날짜를 "YYYY-MM-DD"로 쓴 값, [답변 Q7]), n30 0, last "—", gate(`payload.gate`가 있으면 그 값, 없으면 "LG-01")}이 더해진다 | [기획] 프로토타입 `applyReq` |
| AC37 | R12 | `type` liq_remove | 승인한다 | `liqs`에서 addr이 `payload.addr`이고 게이트가 (`payload.gate`가 있으면 그 값, 없으면 "LG-01")이고 `st`가 아직 Removed가 아닌 첫 행의 `st`가 Removed가 된다. 그런 행이 여럿이면 첫 행만 바뀐다. 그런 행이 없으면 대상 없음으로 보고 AC46대로 막는다. 행의 게이트는 `gate` 필드이고, 없으면 LG-01로 본다 | [기획] 프로토타입 `applyReq`, 공통 문서 §8 `lGate`. 여러 행일 때의 대상은 [답변 Q33] |
| AC38 | R13 | [Reject]가 활성이다 | [Reject]를 누른다 | 제목 "Reject {id}" 모달이 열리고, 필수 표시가 있는 Reason 입력 칸(여러 줄, placeholder "At least 10 characters")과 [Cancel], [Reject] 버튼이 있다. [Cancel]이나 [✕]를 누르면 모달이 닫히고 요청은 바뀌지 않는다. Reason 입력 칸은 500자(JS 문자열 길이)를 넘게 입력할 수 없다(`maxlength`). 모달의 열기 · 닫기 · 포커스 · Esc · Enter 동작은 FND-001 공통 모달을 따른다(열면 Reason 칸에 포커스, Esc는 [Cancel]과 같음, 바깥 클릭으로 닫히지 않음, 닫으면 [Reject]로 포커스가 돌아감). 다만 Reason 칸(여러 줄)에서 Enter는 줄바꿈을 넣고 제출하지 않는다(공통 모달의 "입력 칸 Enter는 아무 동작 없음"은 한 줄 입력 칸에만 적용한다) | [기획] 프로토타입 `rejectReq`. 상한은 [답변 Q11], 모달 동작은 [답변 Q12], 여러 줄 칸 Enter는 [답변 Q35] |
| AC39 | R13 | 반려 모달이 열려 있고, 앞뒤 공백을 빼고 줄바꿈을 공백 하나로 바꾼 사유의 JS 문자열 길이가 10 미만이다 | 모달의 [Reject]를 누른다 | 누르는 순간의 입력 값으로 판정한다(IME 조합 중이던 글자도 그 값에 들어 있으면 센다). 토스트 "Reason must be at least 10 characters"가 뜨고, 모달이 열린 채로 있으며 요청과 감사 기록이 바뀌지 않는다 | [기획] 화면 설명 B "반려 사유 10자 이상", 프로토타입 `rejectReq`. 세는 단위 · 줄바꿈 · 판정 시점은 [답변 Q11] |
| AC40 | R13 | 반려 모달이 열려 있고, AC39와 같이 센 사유 길이가 10 이상이다 | 모달의 [Reject]를 누른다 | 요청의 `status`가 Rejected, `reason`이 앞뒤 공백을 빼고 줄바꿈마다 공백 하나로 바꾼 사유가 된다([답변 Q11]). 감사 기록에 action "Rejected · {RT[type].label}", target `target`, reason 저장한 사유가 현재 역할 이름으로 맨 앞에 쌓인다. 모달이 닫히고 토스트 "{id} rejected"가 뜬다. 검토 화면에 배너 "Rejected · {reason}"이 보이고 버튼이 없다 | [기획] 프로토타입 `rejectReq`, `vReview` |
| AC41 | R14 | `seq.req`가 n이다 | `newReq(type, target, summary, payload)`를 부른다 | 돌려준 ID가 "REQ-L-" + n을 네 자리로 채운 값이고(네 자리를 넘으면 그대로 늘린다. 예: "REQ-L-10000") `seq.req`가 n + 1이 된다. 그 ID가 `requests`에 이미 있으면 n에서 1씩 올려 없는 첫 번호를 쓰고, `seq.req`는 실제로 쓴 번호 + 1이 된다([답변 Q21]). `requests` 맨 앞에 {id, type, target, summary, payload, by 현재 역할, at 현재 시각, status "In Review"}가 더해진다. 감사 기록에 action "Request created · {RT[type].label}", target, reason `summary`가 쌓이고 토스트 "{id} created — waiting in Approvals › Lending"이 뜬다 | [기획] 공통 문서 §8 `newReq`. 자릿수와 겹침은 [답변 Q17] |
| AC42 | R2 | 상태 In Review | 검토 화면을 연다 | 머리에 [Reject], [Approve]가 이 순서로 있고 [Approve]는 주 버튼으로 표시된다 | [기획] 1단계 화면 "BUTTON: [Reject] .btn", "BUTTON: [Approve] .btn.p", 프로토타입 `vReview` |
| AC43 | R4, R5 | 모든 요청 | 검토 화면을 연다 | Request 카드 제목이 "Request", 확인 항목 카드 제목이 "Approval checks"이고 그 옆에 보조 문구 "all required"가 있다. Request 카드가 확인 항목 카드보다 위에 있다 | [기획] 1단계 화면 "H2: Request", "H2: Approval checks all required", 프로토타입 `vReview` |
| AC44 | R13 | 반려 모달이 열려 있다, 또는 상태가 Rejected인 요청의 검토 화면 | 화면을 본다 | 모달의 [Reject]는 위험 버튼으로 표시된다. 반려 배너 "Rejected · {reason}"은 bad 색조다 | [기획] 프로토타입 `rejectReq`(`btn d`), `vReview`(`banner bad`) |
| AC45 | R1 | Admin Portal 역할, 화면 주소의 요청 ID에 해당하는 요청이 `requests`에 없다 | 검토 화면 주소를 연다 | 상세 자리에 "Request {id} not found" 안내와 [← Approvals] 버튼이 보이고(FND-001 R24, AC93), 버튼을 누르면 요청 목록(`approvals`)이 열린다. 역할이 `lp`이면 FND-001 R4를 먼저 적용해 안내를 보이지 않는다 | [답변 Q1] |
| AC46 | R6 | [Approve]가 활성이고, 승인 처리를 실행하는 시점에 아래 중 하나다: mkt_register 대상 마켓이 없거나 `status`가 이미 Active, toggle_on 대상 마켓 · 볼트가 없음, vault_change 대상 볼트가 없음, settings collat 대상 담보가 없음, collat_remove 대상 담보가 없거나 이미 Removed, liq_remove 대상 청산자 행이 없거나 이미 Removed, lp_revoke 대상 LP 행이 없음. 데이터를 직접 바꿔 재현한다 | 승인 처리를 실행한다 | 반영 전에 대상을 모두 확인해 아무것도 바꾸지 않는다: 데이터, 요청 상태(In Review 그대로), `setHist`, 감사 기록이 그대로다. 토스트 "Changed by another action. Try again."이 뜬다 | [답변 Q1], [답변 Q10]. mkt_register Active는 [답변 Q14] |
| AC47 | R6, R13 | [Approve]가 활성이다, 또는 반려 모달에 10자 이상 사유가 있다 | [Approve] 또는 모달의 [Reject]를 연달아 두 번 누른다 | 첫 누름에서 버튼이 비활성이 되고(반려는 모달이 닫히고), 반영 · 상태 변경 · 감사 기록 · `setHist` · 토스트가 한 번만 일어난다 | [답변 Q1] |
| AC48 | R6 | 검토 화면이 그려진 뒤 승인 처리를 실행하는 시점에 상태가 In Review가 아니거나, 본인 요청이거나, 역할 불일치이거나, 체크하지 않은 항목이 있다. 데이터를 직접 바꿔 재현한다 | 승인 처리를 실행한다 | 아무것도 바꾸지 않고 토스트 "Changed by another action. Try again."이 뜬다. 상태 · 본인 요청 · 역할 · 체크 · 대상(AC46, AC54) 조건이 하나라도 깨졌으면 저장 검사 결과와 관계없이 이 토스트를 보인다. 이 조건이 모두 맞을 때만 저장 검사를 다시 실행하고, 실패하면 AC24를 따른다. 승인이 일어나면 감사 기록과 `setHist`의 이름 · 시각은 실행 시점의 값이다 | [답변 Q10]. 토스트 우선순위는 [답변 Q19] |
| AC49 | R13 | 반려 모달이 열려 있다 | (1) 역할을 바꾼다. (2) 모달의 [Reject]를 누르는 시점에 상태가 In Review가 아니거나, 본인 요청이거나, 역할 불일치다(데이터를 직접 바꿔 재현한다) | (1) 모달이 닫히고 요청은 바뀌지 않는다. (2) 아무것도 바꾸지 않고 모달을 닫은 뒤 토스트 "Changed by another action. Try again."이 뜬다 | [답변 Q10] |
| AC50 | R4, R15 | 모든 요청 유형 | 검토 화면을 열고, 승인할 수 있으면 승인한다 | 검토 화면에 "Auto checks re-run now" 카드가 없다. mkt_register 승인은 자동 검증을 다시 실행하지 않고 AC25대로 반영된다. settings 요청의 저장 검사 실패 시 승인을 막는 동작(AC9, AC10, AC24)은 그대로다 | [답변 Q2], [답변 Q3] |
| AC51 | R8~R12 | 승인 시점에 같은 대상이 이미 있다(vault_register · gate_register 같은 `addr`, lp_register 같은 `inv`, collat_add 같은 `a`, liq_add 같은 게이트에 같은 `addr`의 Member), 또는 liq_remove로 그 게이트의 활성 청산자가 0명이 된다 | 승인한다 | 막지 않고 AC27~AC37대로 반영한다(중복 행이 더해지거나 활성 청산자가 0명이 된다) | [답변 Q14] |
| AC52 | R6, R13 | 승인 · 반려 · 요청 생성 · 체크를 했다, 또는 반려 모달이 열려 있다 | 새로 고침하거나 화면 주소를 바꾼다 | 새로 고침하면 요청 상태, 체크 상태, `seq.req`, 감사 기록, `setHist`가 예시 데이터 초기값으로 돌아간다. 열린 반려 모달은 새로 고침과 화면 주소 변경 때 닫힌다 | [답변 Q15] |
| AC53 | R6, R13 | [Approve] 또는 반려 모달의 [Reject]로 처리가 끝났다 | 화면을 다시 그린다 | 키보드 포커스가 [← Approvals] 버튼에 있다 | [답변 Q12] |
| AC54 | R6, R7, R8, R10, R11 | [Approve]가 활성이고, 승인 처리를 실행하는 시점에 대상이 이미 바뀌어 있다: toggle_on 대상이 이미 그 상태(mexp인데 마켓 `exposed` true, mblk인데 마켓 `blocked` false, vexp인데 볼트 `exposed` true, vdep인데 볼트 `newDep` true이고 `status` Active), lp_revoke 대상 LP의 `st`가 이미 Revoked, settings collat 대상 담보의 `status`가 Removed, vault_change 대상 볼트의 `status`가 "Deactivated", settings fees · mins의 `payload.g`의 모든 키 값이 이미 `globals`의 값과 같다(`payload.g`가 빈 객체인 경우도 포함한다. 값 비교는 `glv` 표시 값이 아니라 원래 값을 `!==`로 한다). 데이터를 직접 바꿔 재현한다 | 승인 처리를 실행한다 | AC46과 같이 반영 전에 확인해 아무것도 바꾸지 않는다: 데이터, 요청 상태(In Review 그대로), `setHist`, 감사 기록이 그대로다. 토스트 "Changed by another action. Try again."이 뜬다. 이 확인은 AC48의 대상 조건에 들어가므로 저장 검사보다 먼저 한다 | [답변 Q19]. vault_change · vdep 기준은 [답변 Q24], fees · mins 모든 키는 [답변 Q23], 빈 `payload.g`는 [답변 Q34], 비교 값은 [답변 Q36] |
| AC55 | R3 | 상태 In Review이고 [Reject], [Approve], 체크 상자 중 비활성인 것이 있다 | 검토 화면을 연다 | 비활성인 컨트롤마다 그 옆에 AC10 배너 이유에 맞는 짧은 글자가 보인다: 본인 요청 "Own request", 역할 불일치 "Needs Approver"(승인 역할 `appr`) 또는 "Needs Compliance Officer"(승인 역할 `co`), 저장 검사 실패 "Checks failing", 체크하지 않은 항목이 있음 "Check all items". 글자는 AC10과 같이 위에서부터 처음 맞는 조건 하나로 정한다. 활성인 컨트롤 옆에는 이 글자가 없다. AC10 안내 배너도 그대로 보인다 | [답변 Q20] |
| AC56 | R3 | 상태가 Approved 또는 Rejected다 | 검토 화면을 연다 | 비활성인 체크 상자 옆에 AC55의 짧은 글자가 없다 | [답변 Q25] |
| AC57 | R7, R11 | [Approve]가 활성이고, 승인 처리를 실행하는 시점에 (1) settings fees · mins의 `payload.g` 키 중 일부만 이미 `globals`의 값과 같고 나머지는 다르다, 또는 (2) toggle_on vdep 대상 볼트의 `newDep`가 true이고 `status`가 Active가 아니다, 또는 (3) vault_change 대상 볼트의 `status`가 "Deactivated"가 아니다(예: "Closed to New Deposits"). 데이터를 직접 바꿔 재현한다 | 승인 처리를 실행한다 | 막지 않는다. (1)은 AC33대로 `payload.g`의 키 값을 반영하고, (2)는 AC26대로 `newDep` true, `status` Active로 바꾸고, (3)은 AC28대로 `name`과 `min`만 바꾼다(`status`는 그대로). 상태가 Approved가 되고 AC22, AC23대로 기록한다. (1)의 "같은 값"은 원래 값을 `!==`로 비교해 정한다(`glv` 표시가 같아도 원래 값이 다르면 다른 값이다) | [답변 Q23], [답변 Q24], 비교 값은 [답변 Q36] |
| AC58 | R11 | `type` settings | 승인한다 | `recalcGrades("settings")`가 알릴 포지션을 찾아도 공통 문서 §8의 토스트 "Notices sent: …"를 띄우지 않는다. 승인 뒤 토스트는 AC22의 "{id} approved — applied" 하나다. 재판정에서 이전 값(`PREV`)은 반영 직전에 찍은 값이다 | [답변 Q27] |
| AC59 | R4 | 화면을 그리는 시점에 Request 카드 상세 표의 대상(settings collat의 담보 `payload.a`, mkt_register의 마켓 `payload.id`)이 데이터에 없다 | 검토 화면을 연다 | Request 카드에 AC12의 세 값만 있고 상세 표가 없다. 승인을 실행하면 AC46대로 막힌다 | [답변 Q28] |
| AC60 | R4 | `type`이 lp_register, gate_register, mkt_register 중 하나(2열 상세 표), 또는 AC13 · AC14의 3열 표 | 검토 화면을 연다 | 2열 표(AC15~AC17)의 행은 강조하지 않고 값 칸은 일반 글꼴이다. 3열 표(AC13, AC14)는 마지막 칸(Requested)만 굵게 보인다 | [답변 Q29] |
| AC61 | R13 | 반려 모달이 열려 있고, 모달의 [Reject]를 누르는 시점에 AC49 (2)의 조건이 깨졌고 사유 길이도 AC39의 10 미만이다. 데이터를 직접 바꿔 재현한다 | 모달의 [Reject]를 누른다 | 조건 재확인을 먼저 적용한다: 모달을 닫고 토스트 "Changed by another action. Try again."이 뜬다. "Reason must be at least 10 characters" 토스트는 뜨지 않는다. 요청과 감사 기록은 바뀌지 않는다 | [답변 Q31] |
| AC62 | R6, R13 | 승인 처리 또는 모달의 [Reject]가 조건 깨짐(AC46, AC48, AC49 (2), AC54)이나 저장 검사 실패(AC24)로 끝났다 | 화면을 다시 그린다 | 키보드 포커스가 누른 버튼([Approve] 또는 머리의 [Reject])이 다시 그린 화면에서 활성이면 그 버튼에, 아니면 [← Approvals] 버튼에 있다 | [답변 Q32] |

### 4.1 예시

모든 예시는 `web/data/sample.js`의 초기 데이터에서 시작한다(요청은 REQ-L-0012 한 건, `seq.req` 13). EX13~EX19와 EX22~EX25의 요청은 따로 적지 않은 필드를 다음 값으로 둔 한 건을 `requests` 맨 앞에 더한 데이터다: by "ops", status "In Review". 승인하는 예시는 그 역할로 확인 항목을 모두 체크한 뒤 [Approve]를 누른다.

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | 역할 ops로 REQ-L-0012 검토 화면을 연다 | H1 "Review · Lending Settings change", 배지 "In Review"(warn). 요약 줄 "REQ-L-0012 · ACRED LTV steps · requested by Ops Lee · 11-17 09:20". [Reject] 비활성, [Approve] 비활성. 배너 "You cannot approve your own request."(info). 체크 상자 3개 모두 비활성, 문구 "Save check passes", "Impact preview reviewed", "Customer notice schedule checked". [Reject], [Approve], 체크 상자 3개 옆에 각각 "Own request" | AC1, AC2, AC3, AC6, AC10, AC11, AC19, AC20, AC55 |
| EX2 | 역할 co로 REQ-L-0012 검토 화면을 연다 | [Reject] 비활성, [Approve] 비활성. 배너 "Needs Approver — switch the account at the top."(info). 체크 상자 3개 모두 비활성. [Reject], [Approve], 체크 상자 3개 옆에 각각 "Needs Approver" | AC7, AC10, AC11, AC20, AC55 |
| EX3 | 역할 appr로 REQ-L-0012 검토 화면을 연다 | [Reject] 활성, [Approve] 비활성. 배너 "Check every item to approve."(neu). 체크 상자 3개 활성, 모두 해제. [Approve] 옆에만 "Check all items"가 있고 [Reject]와 체크 상자 옆에는 글자가 없다 | AC8, AC10, AC11, AC19, AC55 |
| EX4 | EX3에서 1번, 2번 항목만 체크한다 | [Approve] 비활성, 배너 "Check every item to approve.", [Approve] 옆 "Check all items" | AC8, AC10, AC55 |
| EX5 | EX3에서 3개 항목을 모두 체크한다 | [Approve] 활성, 안내 배너 없음, [Approve] 옆 글자 없음 | AC9, AC10, AC55 |
| EX6 | REQ-L-0012 검토 화면의 Request 카드 | Type "Lending Settings change", Target "ACRED LTV steps", Change "ACRED Alert 2 52% → 50%". 표 행: Max Borrow LTV 40% 40%, Alert 1 LTV 45% 45%, Alert 2 LTV 52% 50%. 강조 행은 Alert 2 LTV 하나이고 그 행의 Requested 칸이 "50%" 뒤에 neu 색조 "Changed" 배지를 둔다. 다른 두 행에는 배지가 없다 | AC12, AC13 |
| EX7 | EX5에서 [Approve]를 누른다 | ACRED 담보 max 40, a1 45, a2 50. REQ-L-0012 상태 Approved, 배지 "Approved"(ok), 버튼 없음. 감사 기록 맨 앞: who "Sara Kim", role "Approver", action "Approved · Lending Settings change", target "ACRED LTV steps", reason "ACRED Alert 2 52% → 50%". `setHist` 4행, 맨 앞 행 id "REQ-L-0012", item "ACRED LTV steps", chg "ACRED Alert 2 52% → 50%", by "Ops Lee", ap "Sara Kim", from "Max Borrow: takes after approval · Grade and alerts: after customer notice". 토스트 "REQ-L-0012 approved — applied". 다시 그린 Request 카드 표의 Alert 2 LTV 행은 50% 50%이고 강조 행과 "Changed" 배지가 없다. 포커스는 [← Approvals] | AC13, AC22, AC23, AC33, AC53 |
| EX8 | REQ-L-0012의 payload를 {kind "collat", a "ACRED", max 40, a1 45, a2 56}으로 바꾼 데이터에서 역할 appr로 3개 항목을 모두 체크한다 | ACRED의 Active 마켓 중 가장 낮은 LLTV는 55이고 56 < 55가 거짓이므로 저장 검사 실패. [Approve] 비활성, 배너 "Auto checks failing."(neu), [Approve] 옆 "Checks failing" | AC9, AC10, AC11, AC55 |
| EX9 | 역할 appr로 REQ-L-0012 반려 모달에 "Need data"(9자)를 넣고 [Reject]를 누른다 | 토스트 "Reason must be at least 10 characters". 모달 유지, 상태 In Review, 감사 기록 0건 | AC39 |
| EX10 | 역할 appr로 REQ-L-0012 반려 모달에 "  Missing impact memo  "를 넣고 [Reject]를 누른다 | 상태 Rejected, reason "Missing impact memo". 감사 기록 맨 앞: who "Sara Kim", action "Rejected · Lending Settings change", target "ACRED LTV steps", reason "Missing impact memo". 토스트 "REQ-L-0012 rejected". 배너 "Rejected · Missing impact memo", 버튼 없음, 배지 "Rejected"(bad). ACRED a2는 52 그대로 | AC3, AC5, AC40 |
| EX11 | 역할 ops로 `newReq("toggle_on", "MKT-0309B", "Unblock new borrows", {kind "mblk", id "MKT-0309B"})` | 반환 "REQ-L-0013", `seq.req` 14. `requests` 2건, 맨 앞 REQ-L-0013(by "ops", status "In Review"). 감사 기록 맨 앞 action "Request created · Re-enable", target "MKT-0309B", reason "Unblock new borrows". 토스트 "REQ-L-0013 created — waiting in Approvals › Lending" | AC41 |
| EX12 | EX11 뒤 역할 appr로 REQ-L-0013의 두 항목을 체크하고 승인한다 | MKT-0309B `blocked` false. `setHist`는 3행 그대로 | AC22, AC23, AC26 |
| EX13 | mkt_register 요청 {target "MKT-0909", summary "Register ACRED · 2027-09-09", payload {id "MKT-0909"}}의 검토 화면을 역할 appr로 연다 | 표 행: "USDC · ACRED", "55% · 4.2%", "2027-09-09 00:00 UTC · unpaid debt can be liquidated in full". 확인 항목 1 "Checked by hand: loan token USDC · both gates registered · collateral approved · oracle live · LTV steps below LLTV", 항목 2 "Maturity · at-maturity rule · LLTV match customer disclosure". 두 항목 체크 후 [Approve] 활성. 승인하면 MKT-0909 status Active, exposed true. 감사 기록 맨 앞 action "Approved · Market registration", target "MKT-0909", reason "Register ACRED · 2027-09-09". `setHist`는 3행 그대로 | AC17, AC19, AC22, AC23, AC25 |
| EX14 | collat_remove 요청 {target "ACRED", summary "Remove ACRED", payload {a "ACRED"}}을 역할 co로 승인한다 | ACRED status Removed. blocked true: MKT-1031, MKT-1120, MKT-1209, MKT-0309A. MKT-0909, MKT-0612는 blocked false 그대로. `setHist` 4행, 맨 앞 행 item "Approved collateral", chg "Remove ACRED", by "Ops Lee", ap "Dana Park", from "Max Borrow: takes after approval · Grade and alerts: after customer notice" | AC23, AC35 |
| EX15 | gate_register 요청을 역할 co로 승인한다. payload kind가 각각 Enter, Vault, Liquidator | 새 게이트 id가 각각 "EG-02", "VG-02", "LG-02". initial은 각각 true, true, false. st "Registered", base 0. Liquidator일 때 `enter` 6행 그대로 | AC29, AC30 |
| EX16 | lp_register 요청 {payload {inv "INV-L004", name "Institution D", show "Institution D", kyb "Completed · 2026-11-20", wallet "0x9ab1…3f20"}}을 역할 co로 승인한다 | `lpList` 끝 행 kyb "2026-11-20", st "Approved". `enter` 7행, 맨 앞 행 inv "INV-L004 · Institution D", wallet "0x9ab1…3f20", st "Add pending", reason "LP registered · 4 items complete", gate "EG-01" | AC31 |
| EX17 | lp_revoke 요청 {payload {inv "INV-L001"}}을 역할 co로 승인한다 | INV-L001 st "Revoked". `enter` 7행, 맨 앞 행 inv "INV-L001 · Institution A", wallet "0x5c3d…71a0", st "Removal pending", reason "LP revoked", now "remove", gate "EG-01" | AC32 |
| EX18 | settings 요청 {target "Minimums", payload {kind "mins", g {minLend 20000}}}을 역할 appr로 승인한다 | Request 카드 표 1행(Value "Min Lend Amount", Current 10000과 Requested 20000이 달라 강조, Requested 칸 값 뒤 neu 색조 "Changed" 배지). 승인 뒤 `globals.minLend` 20000, `globals.minBorrow` 1000 그대로. `setHist` 맨 앞 행 item "Minimums", from "Min Borrow: takes · Min Lend: offers posted after approval" | AC14, AC23, AC33 |
| EX20 | 역할 appr로 REQ-L-0012 반려 모달에 "Missing\nimpact memo"(줄바꿈 포함)를 넣고 [Reject]를 누른다 | 상태 Rejected, reason "Missing impact memo". 배너 "Rejected · Missing impact memo". 포커스는 [← Approvals] | AC39, AC40, AC53 |
| EX21 | 역할 ops로 화면 주소 `#/review/REQ-L-9999`를 연다 | 안내 "Request REQ-L-9999 not found", 버튼 "← Approvals". 누르면 요청 목록 | AC45 |
| EX22 | vault_change 요청 {payload {id "VLT-999", name "X Vault", min 1000}}을 역할 appr로 모두 체크하고 [Approve]를 누른다 | 토스트 "Changed by another action. Try again.". 요청 상태 In Review, `vaults` 2건 그대로, 감사 기록 0건 | AC46 |
| EX23 | vault_register 요청을 역할 appr로 승인한다 | 새 볼트 ID "VLT-003", `vaults` 3건, `depositors["VLT-003"]`와 `vaultEvents["VLT-003"]`가 빈 목록 | AC27 |
| EX24 | liq_add 요청 {payload {n "Liquidator X", addr "0xabc"}}을 역할 co로 승인한다(`now()`는 "11-17 08:xx") | `liqs` 끝 행 added "2026-11-17", gate "LG-01", st "Member" | AC36 |
| EX19 | vault_change 요청 {payload {id "VLT-002", name "Hanwha Earn Vault II+", min 20000}}을 역할 appr로 승인한다 | VLT-002 name "Hanwha Earn Vault II+", min 20000. curator, alloc 등 다른 필드 그대로 | AC28 |
| EX25 | toggle_on 요청 {target "MKT-0309B", payload {kind "mblk", id "MKT-0309B"}}을 역할 appr로 두 항목 체크한 뒤, MKT-0309B `blocked`를 false로 직접 바꾸고 [Approve]를 누른다 | 토스트 "Changed by another action. Try again.". 요청 상태 In Review, MKT-0309B `blocked` false 그대로, 감사 기록 0건, `setHist` 3행 그대로 | AC54 |

## 5. 인터페이스·데이터 변경

백엔드 API는 없다. 데이터는 `web/data/sample.js`의 `SAMPLE` 구조를 따른다(공통 문서 §7). 아래는 이 스펙이 더하거나 쓰는 필드와 다른 스펙이 함께 쓰는 함수다.

### 5.1 입력 계약

- 보장하는 곳: 앞단에서 검증한다. 요청의 `type`, `target`, `summary`, `payload` 형식은 요청을 만드는 스펙이 정하고 `newReq`를 부르기 전에 검증한다(공통 문서 §3 "승인 요청을 만드는 스펙은 요청의 유형, 대상, 요약 문구, 내용(payload)까지 정한다"). `type`은 `RT`의 키 중 하나이고, payload는 5.2 표의 필드를 가진다고 본다. 형식 이탈은 이 스펙에서 다루지 않는다.
- 실제로 들어올 수 있는 형식 이탈:
  - 화면 주소의 요청 ID에 해당하는 요청이 없음: "Request {id} not found" 안내(AC45)
  - 요청 생성 뒤 승인 전에 payload가 가리키는 대상이 없어지거나 상태가 바뀜(예: 청산자가 이미 해제됨, 담보가 이미 제외됨): 승인을 막는다(AC46). 이미 그 상태인 toggle_on, 이미 Revoked인 LP, Removed 담보 · `status`가 "Deactivated"인 볼트 대상 변경, `payload.g`의 모든 키가 이미 `globals`와 같은 값인 변경도 "이미 바뀜"으로 보고 막는다(AC54). 일부 키만 같은 변경, `status`가 "Deactivated"가 아닌 볼트(예: "Closed to New Deposits") 대상 변경은 막지 않는다(AC57)
  - settings fees · mins 요청에서 `payload.g`에 일부 키만 있음. 있는 키만 표시하고 반영한다(AC14, AC33)
  - 승인 시점에 추가하려는 대상이 이미 있거나(같은 담보, LP, 주소), 해제하면 게이트의 활성 청산자가 0명이 됨: 그대로 반영한다(AC51)
- 1단계에는 생기지 않는다고 보는 입력: `RT`의 키이지만 1단계 범위 밖인 요청(`gate_remove`, settings `kind: "limits"`). 1단계에는 이 요청을 만드는 화면이 없으므로 이 스펙에서 다루지 않는다([답변 Q13])

### 5.2 요청 유형별 payload (이 스펙이 읽는 필드)

| 유형 | 필드 |
|---|---|
| `mkt_register` | `id` 마켓 ID |
| `toggle_on` | `kind`(mexp, mblk, vexp, vdep), `id` 마켓 또는 볼트 ID |
| `vault_register` | `name`, `addr`, `vg`, `min`, `expose`(boolean), `curator`, `alloc`(볼트의 `alloc`과 같은 형식) |
| `vault_change` | `id`, `name`, `min` |
| `settings` | `kind`(collat, fees, mins). collat이면 `a`, `max`, `a1`, `a2`. fees · mins이면 `g`(`globals`의 키 일부와 새 값) |
| `collat_add` | `a`, `type`, `issuer`, `oracle`, `max`, `a1`, `a2` |
| `collat_remove` | `a` |
| `liq_add` | `n`, `addr`, `gate`(없을 수 있음) |
| `liq_remove` | `addr`, `gate`(없을 수 있음) |
| `gate_register` | `kind`(Enter, Liquidator, Vault), `name`, `addr` |
| `lp_register` | `inv`, `name`, `show`, `kyb`, `wallet` |
| `lp_revoke` | `inv` |

### 5.3 함수

| 이름 | 형식 | 설명 |
|---|---|---|
| `newReq` | `newReq(type, target, summary, payload)` → 요청 ID 문자열 | 요청을 만드는 스펙이 부른다(AC41). `web/app.js`에 있고, 아래 lib 함수를 부른 뒤 토스트를 띄운다(DOM 코드는 app에만 둔다). 화면을 다시 그리는 것은 부른 쪽이 한다 [답변 Q26] |
| `newReq`(lib) | `newReq(state, type, target, summary, payload, nowMs?)` → 요청 ID 문자열 | `web/lib/requests.js`에서 내보낸다. 요청 추가 · 채번 · 감사 기록을 하고 토스트는 띄우지 않는다 [답변 Q26] |

### 5.4 데이터 필드 추가

| 대상 | 필드 | 형식 | 설명 |
|---|---|---|---|
| `requests[]` | `reason` | 문자열 | 반려 사유. 반려할 때만 생긴다(AC40) |
| `vaults[]` | `vg` | 주소 문자열 | 등록 승인으로 추가된 볼트의 Vault 게이트(AC27) |
| `gates[]` | `initial` | boolean | 초기 적재 대상 게이트 여부(AC29) |
| `liqs[]` | `gate` | 게이트 ID 문자열 | 청산자가 속한 Liquidator 게이트(AC36) |

`setHist[]` 행은 기존 필드(`at`, `id`, `item`, `chg`, `by`, `ap`, `from`)를, `enter[]` 행은 기존 필드와 `gate`를 그대로 쓴다.

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 |
|---|---|
| 반려 사유가 비었거나 공백을 뺀 길이가 10자 미만 | 토스트 "Reason must be at least 10 characters", 모달 유지, 변경 없음(AC39) |
| 반려 사유가 500자를 넘거나 줄바꿈을 포함 | 500자를 넘게 입력할 수 없다. 줄바꿈은 공백 하나로 바꿔 저장한다(AC38, AC40) |
| 본인 요청 | [Reject], [Approve], 체크 상자 모두 비활성, 배너 "You cannot approve your own request.", 각 컨트롤 옆 "Own request"(AC6, AC10, AC20, AC55) |
| 승인 역할이 아닌 계정 | [Reject], [Approve], 체크 상자 모두 비활성, 역할 전환 안내 배너, 각 컨트롤 옆 "Needs Approver" 또는 "Needs Compliance Officer"(AC7, AC10, AC20, AC55) |
| 이미 Approved 또는 Rejected인 요청을 연다 | 버튼 없음, 체크 상자 비활성, 안내 배너 없음, 체크 상자 옆 짧은 글자 없음. Rejected면 "Rejected · {reason}" 배너(AC5, AC20, AC40, AC56) |
| settings 요청이 승인 시점에 저장 검사를 통과하지 못함 | 토스트 "Auto checks failed on re-run", 아무것도 바뀌지 않음(AC24) |
| 외부 호출 실패 | 이 레포에는 체인 조회와 백엔드 연동이 없다(공통 문서 §7). 해당 없음 |
| 같은 요청에 승인 또는 반려가 두 번 들어옴(이미 처리된 요청에 대한 처리) | 첫 누름에서 버튼을 비활성으로 두고 한 번만 반영한다(AC47). 실행 시점에 이미 처리된 요청이면 아무것도 바꾸지 않고 토스트 "Changed by another action. Try again."(AC48, AC49) |
| 화면 주소의 요청 ID가 없음 | "Request {id} not found" 안내와 [← Approvals](AC45) |
| 승인 시 payload 대상이 없거나 이미 바뀜 | 아무것도 바꾸지 않고 상태 In Review, 토스트 "Changed by another action. Try again."(AC46, AC54) |
| settings fees · mins의 `payload.g` 키 중 일부만 이미 `globals`와 같음 | 막지 않고 반영한다. 모든 키가 같을 때만 막는다(AC54, AC57) |
| vault_change 대상 볼트의 `status`가 "Deactivated" | 비활성으로 보고 승인을 막는다(AC54) |
| vault_change 대상 볼트의 `status`가 "Deactivated"가 아님(예: "Closed to New Deposits") | 막지 않고 `name`과 `min`만 반영한다(AC57) |
| toggle_on vdep 대상 볼트가 `newDep` true이지만 `status`가 Active가 아님 | 막지 않고 반영해 `status`를 Active로 바꾼다(AC57) |
| 실행 시점에 저장 검사 실패와 다른 조건(상태, 역할, 체크, 대상)이 함께 깨짐 | 토스트 "Changed by another action. Try again."을 보이고 아무것도 바꾸지 않는다. 다른 조건이 모두 맞을 때만 저장 검사를 다시 실행한다(AC48) |
| 확인 항목 체크 도중 다른 화면으로 갔다가 돌아옴 | 체크 상태 유지(AC21) |
| 새로 고침 · 재시작 뒤 승인 · 반려 결과, 체크 상태, `seq.req`, 감사 기록, `setHist` | 메모리에만 두어 예시 데이터 초기값으로 돌아간다. 열린 모달은 새로 고침 · 화면 주소 변경 때 닫는다(AC52) |
| 반려 모달을 연 채 역할을 바꾸고 [Reject]를 누름 등 실행 시점에 승인 · 반려 조건이 깨짐 | 역할을 바꾸면 모달이 닫힌다. 실행 시점에 조건이 깨졌으면 아무것도 바꾸지 않고 토스트 "Changed by another action. Try again."(AC48, AC49) |
| 1단계 범위 밖 요청(`gate_remove`, settings `limits`)을 엶 | 1단계에는 생기지 않는다고 보고 다루지 않는다(5.1) |
| 승인 시점에 같은 대상이 이미 있음, 마지막 활성 청산자 해제 | 막지 않고 그대로 반영한다(AC51) |
| settings fees · mins의 `payload.g`가 빈 객체 | 모든 키가 이미 같은 것으로 보고 막는다. 토스트 "Changed by another action. Try again."(AC54) |
| 화면을 그리는 시점에 상세 표의 대상(담보, 마켓)이 없음 | 상세 표 없이 AC12의 세 값만 보인다. 승인은 막힌다(AC59, AC46) |
| 같은 addr · 같은 게이트의 청산자 행이 여럿인데 liq_remove 승인 | 아직 Removed가 아닌 첫 행만 Removed로 바꾼다. 그런 행이 없으면 막는다(AC37, AC46) |
| 반려 모달 [Reject] 시점에 조건도 깨지고 사유도 10자 미만 | 조건 재확인을 먼저 적용해 모달을 닫고 "Changed by another action. Try again."(AC61) |
| 승인 · 반려가 조건 깨짐이나 저장 검사 실패로 끝남 | 누른 버튼이 다시 그린 화면에서 활성이면 그 버튼, 아니면 [← Approvals]에 포커스(AC62) |
| 반려 모달 Reason 칸에서 Enter | 줄바꿈을 넣고 제출하지 않는다(AC38) |
| 요청 ID · 게이트 ID가 자릿수를 넘거나 같은 ID가 이미 있음 | 자릿수를 넘으면 그대로 늘리고, 같은 ID가 있으면 다음 빈 번호를 쓴다(AC29, AC41). 건너뛰면 `seq.req`는 실제로 쓴 번호 + 1이다(AC41). 볼트 ID는 기존 볼트 번호 중 가장 큰 값 + 1이고 세 자리를 넘으면 그대로 늘린다(AC27) |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | (입력 계약 보완) 다음 경우의 동작을 정해 주세요. (1) 화면 주소의 요청 ID에 해당하는 요청이 없을 때 검토 화면에 무엇을 보이는가(예: "Request not found"와 [← Approvals]). (2) 승인 시점에 payload 대상이 없거나 이미 바뀐 경우(예: liq_remove 대상 청산자가 이미 Removed, collat_remove 대상 담보가 이미 Removed, vault_change 대상 볼트 없음) 승인을 막는가, 반영 없이 상태만 Approved로 두는가. (3) 이미 Approved · Rejected인 요청에 승인 · 반려 동작이 다시 들어오면(두 번 누름 등) 무시하는가. 프로토타입은 셋 다 처리하지 않는다 — D13에서 정한 부분((3)): (a)+(b) 첫 누름에서 버튼을 비활성으로 두고 모달을 닫아 한 번만 반영한다. 요청은 한 건, seq.req는 1만 증가한다. — D31에서 정한 부분((1)): (나) 상세 자리에 "... not found" 안내와 목록으로 돌아가는 버튼을 보인다. lp 역할 규칙(R4)을 먼저 적용한다. || 남은 (2)는 D12·D48대로 승인을 막는다: 대상이 없거나 이미 바뀌었으면 아무것도 바꾸지 않고 상태를 In Review로 둔 채 모달을 닫고 토스트 "Changed by another action. Try again."을 보인다. (테스트 판단: Claude) (반영: AC45, AC46, AC47, 5.1, 6절, EX21, EX22. "이미 바뀜"의 나머지 범위는 Q19) |
| Q2 | Lending Settings 변경 요청의 "Auto checks re-run now" 카드(저장 검사 결과 표, 열 Check · Result, Pass · Fail 배지)를 1단계에도 보이는가? 기획 문서는 자동 확인 재실행 표를 2단계로 빼면서 이 경우만 확인을 요청했고, 1단계 화면과 프로토타입(`acAlways`)은 보인다. 보이지 않는다면 저장 검사 실패 시 승인을 막는 조건(AC9, AC10의 "Auto checks failing.", AC24)도 유지하는가? | 넣지 않는다(공통 문서 2장, 6장 MANCK). "Auto checks re-run now" 카드도 두지 않는다. 저장 검사(settingsCheck) 실패 때 승인을 막는 것은 둔다. (공통 결정 D39, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC50, 2절 제외, 0절) |
| Q3 | 마켓 등록 요청을 승인할 때 1단계에서도 자동 검증을 다시 실행하는가? 화면 설명 B는 "마켓 등록 · 설정 변경은 승인 시 자동 검증 재실행"이라 하고, 프로토타입 1단계와 공통 문서 §2는 마켓 등록 자동 확인을 2단계로 둔다(1단계는 승인자가 "Checked by hand" 항목으로 확인). 이 스펙은 현재 재실행을 넣지 않았다. 다만 기획 문서는 셋이 다르면 화면 설명을 우선한다고 정하므로, 이 기본값은 그 우선순위와 반대다. 재실행을 넣는다면 1단계에서 무엇을 검사하는지(1단계에는 등록 자동 확인 5종이 없다)도 정해 주세요 | 넣지 않는다(공통 문서 2장, 6장 MANCK). "Auto checks re-run now" 카드도 두지 않는다. 저장 검사(settingsCheck) 실패 때 승인을 막는 것은 둔다. (공통 결정 D39, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC50, 2절 제외, 0절) |
| Q4 | settings 요청의 확인 항목 "Impact preview reviewed"를 1단계에서도 그대로 보이는가? 영향 미리보기는 2단계라 1단계 화면에는 검토할 미리보기가 없다. 문구를 바꾸거나 항목을 빼는가? || 문구를 그대로 보인다(공통 문서 6장 RT 문구, EX1). 1단계에서 확인 항목을 바꾸거나 빼지 않는다. (테스트 판단: Claude) (반영: 0절. AC19 · EX1이 이미 그대로 보인다) |
| Q5 | 기획 문서에 정의가 없는 공통 함수의 동작을 정해 주세요. (1) `now()`: 감사 기록, 요청 `at`, `setHist.at`, `enter.req`, 게이트 `since`에 쓰는 현재 시각의 형식. 예시 데이터는 요청 · 이력에 "MM-DD HH:mm", 게이트 `since`에 "YYYY-MM-DD"를 쓴다. 기준 시각(`SAMPLE.today`)을 쓰는가, 실제 현재 시각을 쓰는가. (2) `recalcGrades("settings")`: settings 승인 뒤 무엇을 다시 계산하고 어디에 저장하는가. (3) `eGate(e)`, `lGate(l)`: `gate` 필드가 없는 `enter` · `liqs` 행을 기본 게이트(EG-01, LG-01)에 속한 것으로 보는가. 예시 데이터에는 `gate` 없는 Member 행이 1개 있다. (4) fees · mins 요청 표의 값 표시 형식(`glv`): LST-001 기획 문서의 정의(수수료율 소수 둘째 자리 + "%", 금액 정수 + " USDC", 주소는 그대로)를 따르는가. (검토 반영 메모: 다섯 함수 모두 공통 문서 §8에 정의가 있어 본문에 옮겼다: 4절 용어 "현재 시각", AC14, AC30, AC33, AC37. 정의와 다르게 하려면 답변에 적어 주세요) || 문서대로: 공통 문서 §8 정의를 따른다(now()는 today 기준 UTC "MM-DD HH:mm"이고 게이트 since에도 같은 값, recalcGrades 정의 그대로, gate 없는 행은 EG-01·LG-01, glv는 §8 식). (테스트 판단: Claude) (반영: 4절 용어, AC29) |
| Q6 | 볼트 등록 승인으로 더하는 볼트의 값을 정해 주세요. 프로토타입은 ID를 "VLT-00" + (볼트 수 + 1)로 만들고(볼트가 10개를 넘으면 "VLT-0010"이 된다), curator를 "Steakhouse"로, alloc을 고정 예시값(ACRED · 2026-12-09 60%, BUIDL · 2027-03-09 40%)으로 넣는다. 레포 규칙은 화면 코드에 데이터 값을 직접 적지 않는다. ID 규칙, curator, alloc을 payload나 `CHAIN`(체인에서 읽은 값)에서 받는가? 또 LP 등록 승인으로 더하는 `lpList` 행의 `users`(프로토타입에 없음)는 빈 목록으로 두는가? — D66에서 정한 부분(볼트 부분(lpList users는 남는다)): payload에 curator·alloc을 더한다. id는 기존 볼트 id의 다음 번호(VLT-xxx)로 채번하고, newDep true, status Active, tvl 0으로 시작한다. || lpList 행의 users는 빈 목록([])으로 둔다. (테스트 판단: Claude) (반영: AC27, AC31, 5.2, EX23. 볼트 다음 번호를 정하는 방법은 Q21) |
| Q7 | 청산자 추가 승인 시 `added`를 프로토타입은 "2026-11-17"로 고정한다. 승인한 날짜(현재 날짜, YYYY-MM-DD)로 넣는가? || 승인 시점의 기준 시각(now()와 같은 today 기준) UTC 날짜를 YYYY-MM-DD로 넣는다. (테스트 판단: Claude) (반영: AC36, EX24) |
| Q8 | Change history의 `from`(적용 시점) 문구를 정해 주세요. 프로토타입은 승인 시 고정 문구를 넣는다: collat · collat_add · collat_remove "Max Borrow: takes after approval · Grade and alerts: after customer notice", fees "Borrower fee: takes · Lender fee: offers posted after approval · recipient: fills after approval", mins "Min Borrow: takes · Min Lend: offers posted after approval". 예시 데이터의 기존 행은 "LP offers posted after 11-14 16:05", "Grade · alerts after customer notice (11-12)", 승인 담보 추가는 "On approval"처럼 다르다. 승인 담보 추가 · 제외에 LTV 단계 문구가 들어가는 것도 맞는가? || 프로토타입 approveReq의 고정 문구를 그대로 쓰고, 승인 담보 추가·제외에도 LTV 단계 문구를 넣는다(프로토타입). 예시 데이터의 기존 행은 바꾸지 않는다. (테스트 판단: Claude) (반영: AC23, EX7, EX14, EX18, 0절) |
| Q9 | Approved · Rejected 요청의 Request 카드 Current 열(AC13 담보 값, AC14 `globals`)은 언제의 값인가? (a) 지금 데이터(프로토타입): 승인 직후 Current와 Requested가 같아져 강조가 사라지고, 무엇을 바꿨는지 표로 알 수 없다. (b) 요청 생성 시점 값: 요청을 만드는 스펙(LST-002 등)이나 `newReq`가 현재 값을 저장해야 하고 5.2 · 5.4에 필드가 는다. (c) In Review 동안은 지금 값, 처리된 요청은 승인 · 반려 시점 값: 처리할 때 요청에 저장하는 필드가 5.4에 는다 || (a) 지금 데이터를 보인다(프로토타입). 요청과 5.4에 시점 값 필드를 더하지 않는다. (테스트 판단: Claude) (반영: AC13, AC14, EX7) |
| Q10 | 승인 · 반려를 실행하는 순간에 조건을 다시 확인하는가? 버튼 활성은 화면을 그릴 때 정해지므로, 반려 모달을 연 채 역할을 바꾸고 [Reject]를 누르면 본인 요청이 본인 이름으로 반려될 수 있다. (a) 다시 확인: 상태 In Review, 본인 요청 아님, 역할 일치(승인은 체크 전부와 저장 검사 포함)를 확인하고, 어긋나면 아무것도 바꾸지 않고 토스트로 알린다(문구를 정해 주세요). (b) 버튼 활성만 믿는다(프로토타입). 또 유형별 반영 도중 대상이 없어 실패하면 앞서 바뀐 값을 되돌리는가(반영 전에 대상을 모두 확인하고 하나라도 없으면 아무것도 바꾸지 않는가)? — D12에서 정한 부분((a) 및 (b) 선택 부분): (a) 실행 순간 상태·잠금·대상 존재를 다시 확인하고 어긋나면 바꾸지 않고 모달을 닫은 뒤 토스트 "Changed by another action. Try again."을 보인다. 기록하는 값은 실행 시점 값이다. 테스트는 데이터를 직접 바꿔 재현한다. — D24에서 정한 부분(반려 모달을 연 채 역할을 바꾸는 경우): (a) 모달을 닫는다. — D48에서 정한 부분(반영 도중 실패 시 되돌림 부분): (가) 반영 전에 대상을 모두 확인하고, 하나라도 없으면 아무것도 바꾸지 않는다. || D12·D24·D48로 모두 정해짐: 실행 순간 상태 In Review, 본인 요청 아님, 역할 일치, 체크 전부, 대상 존재를 다시 확인해 어긋나면 D12 토스트로 알리고(저장 검사 실패는 AC24 문구), 반영 전에 대상을 모두 확인한다. (테스트 판단: Claude) (반영: AC22, AC46, AC48, AC49, 6절. 저장 검사 실패와 다른 조건이 함께 깨졌을 때의 토스트는 Q19) |
| Q11 | 반려 사유 "10자 이상"을 정해 주세요. (1) 세는 단위: JS 문자열 길이(프로토타입 `length`, 이모지 1개가 2) / 코드 포인트 / 글자(grapheme). (2) 최대 길이: 없음 / 상한과 초과 시 문구. (3) 줄바꿈: 그대로 저장하고 배너에 줄바꿈으로 보임 / 공백 하나로 바꿈. (4) 한글 조합 중에 [Reject]를 누르면 조합 중인 글자를 포함해 세는가 — D9에서 정한 부분((1)~(3)): 상한 500자(JS length), 입력 칸 maxlength로 더 입력하지 못하게 막는다. 줄바꿈은 공백 하나로 바꿔 저장한다. — D23에서 정한 부분((4) 조합 중 글자를 세는지): (a) 입력할 때마다 반영한다. IME 조합 중에는 판정을 미루고 compositionend 뒤 판정한다. 누르는 순간 현재 값으로 한 번 더 판정한다. || D9·D23으로 모두 정해짐: JS length로 세고 상한 500자(maxlength), 줄바꿈은 공백 하나로 바꿔 저장하며, 누르는 순간 현재 값으로 다시 판정한다. (테스트 판단: Claude) (반영: AC38, AC39, AC40, 6절, EX20) |
| Q12 | 비활성 컨트롤(AC6, AC7, AC8, AC20의 [Reject], [Approve], 체크 상자)을 `disabled` 속성으로 하는가(Tab으로 가지 않음), `aria-disabled="true"`로 하고 포커스는 받게 하는가(누름을 따로 막아야 함)? 레포 규칙이 요구하는 입력 컨트롤의 고정 id(체크 상자, 사유 입력 칸 — 프로토타입은 `rj`, 버튼)를 무엇으로 하는가? 승인 · 반려 뒤 다시 그릴 때와 모달을 닫을 때 포커스는 어디로 가는가? — D5에서 정한 부분(승인 및 반려 뒤와 모달을 닫을 때 포커스): FND-001 공통 모달 부품을 따른다. Esc로 닫고(Cancel과 같은 결과) 바깥 클릭으로는 닫지 않는다. 열 때 첫 입력 칸(없으면 첫 버튼)에 포커스, Tab 포커스는 모달 안에 가두고, 닫으면 연 버튼으로 포커스를 돌린다. 입력 칸 Enter는 아무 동작 없음, IME 조합 중 Enter는 무시한다. — D6에서 정한 부분(비활성 방식 부분): (가) disabled 속성. 비활성 이유가 있으면 옆에 짧은 글자(예: Pending)를 함께 보여 색만으로 구분하지 않는다. — D32에서 정한 부분(고정 id 부분): 스펙에 [추정]으로 적힌 id는 그대로 확정한다. 스펙에 없는 id는 구현자가 정하고 dev-notes에 적으며 검증은 구현에 맞춘다. || D5·D6·D32로 정해짐. 남은 부분: 승인·반려 뒤 버튼이 사라지면 포커스를 [← Approvals] 버튼으로 옮긴다. (테스트 판단: Claude) (반영: 4절 용어, AC38, AC53, EX7, EX20. 비활성 이유 글자는 Q20) |
| Q13 | 1단계 범위 밖 요청(`gate_remove`, settings `kind: "limits"`)이 `requests`에 있으면 어떻게 하는가? 1단계에는 이 요청을 만드는 화면이 없다. (a) 1단계에는 생기지 않는다고 보고 입력 계약(5.1)에서 뺀다. (b) Request 카드는 AC12의 세 값만 보이고 [Approve]는 반영 없이 상태만 Approved로 바꾼다(지금 AC18 · AC22를 그대로 적용한 결과. 데이터는 그대로인데 승인 기록이 남는다). (c) 버튼을 숨기거나 막고 2단계 안내를 보인다(문구를 정해 주세요) || (a) 1단계에는 생기지 않는다고 보고 입력 계약(5.1)에서 뺀다(D2와 같은 원칙). (테스트 판단: Claude) (반영: 5.1, 6절) |
| Q14 | 승인 시점에 같은 대상이 이미 있거나 불변식이 깨지는 경우를 정해 주세요: `mkt_register`(이미 Active), `vault_register` · `gate_register`(같은 `addr`), `lp_register`(같은 `inv`, Revoked 포함), `collat_add`(같은 `a`, Removed 포함), `liq_add`(같은 게이트에 같은 `addr`가 Member), `liq_remove`(해제하면 그 게이트의 활성 청산자가 0명. 공통 문서 §9 "게이트마다 활성 청산자 최소 1명"). (a) 승인을 막고 토스트로 이유를 보인다(문구를 정해 주세요). (b) 반영 없이 Approved. (c) 프로토타입처럼 그대로 반영해 중복 행이 생기거나 활성 청산자가 0명이 된다. Q1(2)와 함께 답해도 된다 || (c) 프로토타입대로 반영하고, 중복 추가와 활성 청산자 0명은 승인자의 확인 항목(예: "At least one active liquidator remains")에 맡긴다. 대상이 없거나 이미 바뀐 경우(mkt_register가 이미 Active 포함)는 Q1(2)대로 막는다. (테스트 판단: Claude) (반영: AC46, AC51, 5.1, 6절) |
| Q15 | 새로 고침 · 재시작 뒤 승인 · 반려 결과, 확인 항목 체크 상태, `seq.req`, 감사 기록, `setHist`가 남는가? (a) 메모리에만 둔다: 예시 데이터 초기 상태로 돌아간다(프로토타입). (b) 저장한다: 저장 위치와 범위(체크 상태 포함 여부), 초기화 방법을 정한다. FND-001이 정하는 것이면 그렇게 적어 주세요 | (가) 메모리에만 둔다(새로 고침하면 예시 데이터 초기값). 열린 모달은 새로 고침·화면 주소 변경 때 닫는다. (공통 결정 D7, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC52, 6절) |
| Q16 | 행 순서를 정해 주세요. (1) fees · mins 표(AC14)의 행: `payload.g`의 키 순서(프로토타입) / `GL` 순서. (2) LP 등록 · 해제(AC31, AC32)로 Registered Enter 게이트가 여럿일 때 `enter`에 더하는 행: 게이트 목록 순서대로 하나씩 맨 앞에 넣어 마지막 게이트의 행이 맨 위(프로토타입) / 게이트 id 순 등 다른 기준 || (1) payload.g의 키 순서(프로토타입)로 한다. (2) 프로토타입대로 게이트 목록 순서로 하나씩 맨 앞에 넣는다(마지막 게이트의 행이 맨 위). (테스트 판단: Claude) (반영: AC14, AC31, AC32) |
| Q17 | ID가 자릿수를 넘거나 겹칠 때를 정해 주세요. `seq.req`가 10000 이상이면 "REQ-L-10000", 같은 kind 게이트가 100개째면 "EG-100"이 된다(프로토타입 `padStart`). (a) 그대로 늘린다. (b) 오류로 본다(문구와 처리를 정해 주세요). 또 `requests`나 `gates`에 같은 ID가 이미 있으면(데이터 교체 뒤 등) 그대로 채번하는가, 다음 빈 번호로 건너뛰는가 || (a) 자릿수를 넘으면 그대로 늘린다(REQ-L-10000, EG-100). 같은 ID가 이미 있으면 다음 빈 번호로 건너뛴다(D66 볼트 채번과 같은 원칙). (테스트 판단: Claude) (반영: AC27, AC29, AC41, 6절. 건너뛴 뒤 seq.req 값과 볼트 다음 번호 방법은 Q21) |
| Q18 | Current와 Requested가 다른 행(AC13)과 fees · mins 표의 모든 행(AC14)을 색 말고 무엇으로 구분하는가? 프로토타입은 행 배경색만 바꾸고, 레포 화면 규칙은 색만으로 상태를 구분하지 않는다. (a) 글자 표시를 더한다(예: "Changed" 배지, 표에 열이나 표시가 는다). (b) 색만 쓴다 | (a) 글자나 배지를 더한다. 선택 행은 막대+배경과 aria-selected로 보인다. (공통 결정 D35, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC13, AC14. 글자 내용은 Q20) |
| Q19 | (Q1(2) · Q10 답변 보완) (1) 승인 시점 대상이 "이미 바뀐" 경우로 보아 승인을 막는 범위를 정해 주세요. AC46은 답에 나온 경우(대상 없음, collat_remove · liq_remove 대상이 이미 Removed, mkt_register 대상이 이미 Active)만 적었다. 다음도 막는가: toggle_on 대상이 이미 그 상태(mexp인데 이미 exposed true, mblk인데 이미 blocked false 등), lp_revoke 대상 LP가 이미 Revoked, settings collat · vault_change 대상 담보 · 볼트가 Removed 등 비활성 상태, settings fees · mins의 `payload.g` 값이 이미 `globals`와 같음. (2) 실행 시점에 저장 검사 실패와 다른 조건(상태, 역할, 체크, 대상)이 함께 깨졌으면 어느 토스트("Auto checks failed on re-run" / "Changed by another action. Try again.")를 보이는가 | (1) 공통 결정 D12·D48과 Q1(2)대로 "이미 바뀐" 경우도 막는다: toggle_on 대상이 이미 그 상태, lp_revoke 대상 LP가 이미 Revoked, settings collat·vault_change 대상이 비활성, settings fees·mins 값이 이미 `globals`와 같으면 AC46과 같이 아무것도 바꾸지 않고 "Changed by another action. Try again."을 보인다. (2) 상태·역할·체크·대상 조건이 깨졌으면 "Changed by another action. Try again."을 보이고, 그 조건이 모두 맞을 때만 저장 검사를 다시 실행해 실패하면 "Auto checks failed on re-run"을 보인다. (테스트 판단: Claude) [답 변경] (반영: AC54, AC48, 5.1, 6절, EX25. 일부 키만 같은 fees · mins는 Q23, 볼트 비활성의 범위는 Q24) |
| Q20 | (Q12 · Q18 답변 보완) 화면에 더하는 글자를 정해 주세요. (1) AC13 · AC14의 강조 행에 더하는 글자나 배지의 문구와 위치(예: Requested 칸 옆 "Changed" 배지, 또는 새 열). (2) D6 "비활성 이유가 있으면 옆에 짧은 글자"를 이 화면에도 적용하는가: AC10 안내 배너로 충분한가, [Approve] · [Reject] · 체크 상자 옆에 따로 짧은 글자(문구를 정해 주세요)를 보이는가 | (1) 강조 행(Current와 Requested가 다른 행)의 Requested 칸 값 뒤에 neu 색조 "Changed" 배지를 둔다. 값이 같은 행에는 두지 않는다(fees·mins 표도 같다). (2) 공통 결정 D6대로 비활성인 [Approve] 옆에 AC10 배너 이유의 짧은 글자를 보인다: 본인 요청 "Own request", 역할 불일치 "Needs Approver" 또는 "Needs Compliance Officer", 저장 검사 실패 "Checks failing", 체크 미완 "Check all items". [Reject]·체크 상자가 비활성이면 그 옆에도 같은 규칙의 글자를 보인다. AC10 배너는 그대로 둔다. (테스트 판단: Claude) [답 변경] (반영: 4절 용어, AC13, AC14, AC55, 6절, EX1~EX6, EX8, EX18. fees · mins 표의 같은 값 행 색 강조는 Q22, In Review가 아닌 요청의 체크 상자 글자는 Q25) |
| Q22 | (Q20 답변 보완) Q20 답은 fees · mins 표(AC14)도 Current와 Requested가 같은 행에 "Changed" 배지를 두지 않는다고 정했다. 프로토타입과 이전 AC14는 fees · mins 표의 모든 행을 색으로 강조한다. 같은 값 행의 색 강조도 없애는가(collat 표와 같이 다른 행만 강조), 색 강조는 남기는가(이 경우 배지 없이 색만으로 구분되는 행이 생긴다)? |  같은 값 행의 색 강조도 없앤다. collat 표와 같이 Current와 Requested가 다른 행만 색으로 강조하고 "Changed" 배지를 둔다. (테스트 판단: Claude) (반영: AC14) |
| Q23 | (Q19 답변 보완) settings fees · mins 요청에서 `payload.g`의 키 중 일부만 이미 `globals`와 같고 나머지는 다를 때 승인을 막는가, 막지 않고 반영하는가? AC54는 모든 키가 같은 경우만 막는다고 적었다 |  막지 않고 반영한다. `payload.g`의 키가 모두 이미 같을 때만 막는다(AC54 그대로). (테스트 판단: Claude) (반영: AC54, AC57, 5.1, 6절) |
| Q24 | (Q19 답변 보완) vault_change 대상 볼트가 "비활성"이라 승인을 막는 조건은 무엇인가? 볼트 `status`의 값 목록이 기획 문서에 없고(예시 데이터는 Active만), toggle_on vdep 승인은 `status`를 Active로 바꾼다. (a) `status`가 Active가 아님, (b) `newDep` false 또는 `exposed` false 포함, (c) 그 밖의 기준 | (a)를 좁힌다: vault_change는 대상 볼트 `status`가 "Deactivated"일 때만 비활성으로 보고 막는다. "Closed to New Deposits"는 신규 예치만 멈춘 상태라 막지 않고 반영한다(EARN-004 AC9로 잠긴 요청이 반려로만 풀리는 일을 피한다). toggle_on vdep의 "이미 그 상태"는 `newDep`가 true이고 `status`가 Active일 때만이다(`status`가 Active가 아니면 막지 않고 반영해 Active로 바꾼다). (테스트 판단: Claude) [답 변경] (반영: AC54, AC57, 5.1, 6절) |
| Q25 | (Q20 답변 보완) 상태가 Approved · Rejected인 요청은 AC10 배너가 없지만 체크 상자는 비활성이다(AC20). 이때 체크 상자 옆에 짧은 글자를 보이는가(보인다면 문구), 보이지 않는가? AC55는 In Review 상태만 정했다 |  보이지 않는다. 처리된 요청은 상태 배지로 충분하고, 컨트롤 옆 글자는 In Review 상태에서만 둔다. (테스트 판단: Claude) (반영: AC56, 6절) |
| Q21 | (Q6 · Q17 답변 보완) 채번 세부를 정해 주세요. (1) 새 볼트 ID의 "기존 볼트 id의 다음 번호": 기존 ID 번호 중 가장 큰 값 + 1인가, 볼트 수 + 1에서 시작해 겹치면 건너뛰는가(번호 사이가 빈 데이터에서 결과가 다르다). 세 자리를 넘으면 그대로 늘리는가. (2) `newReq`가 같은 ID 때문에 번호를 건너뛰었을 때 `seq.req`는 n + 1인가, 실제로 쓴 번호 + 1인가 |  (1) 기존 볼트 ID 번호 중 가장 큰 값 + 1이고, 세 자리를 넘으면 그대로 늘린다. (2) 실제로 쓴 번호 + 1로 둔다. (테스트 판단: Claude) (반영: AC27, AC41, 6절) |
| Q26 | 다음 `[추정]` 항목을 현재 구현대로 확정하는가? (1) 5.3 `newReq`의 위치와 형식("`web/lib/requests.js`에서 내보낸다 [추정]"). 요청을 만드는 다른 스펙이 어느 함수를 부를지가 달라진다. (현재 구현: 요청 추가 · 채번 · 감사 기록은 `web/lib/requests.ts`의 `newReq(state, type, target, summary, payload, nowMs?)`가 하고 토스트는 띄우지 않는다. AC41의 토스트까지 포함한 4인자 형식 `newReq(type, target, summary, payload)`는 `web/app.ts`에 있고 lib 함수를 부른 뒤 토스트를 띄운다(레포 규칙상 DOM 코드는 app.ts에만 둔다). 다른 스펙은 app.ts의 `newReq`를 부르고, 화면을 다시 그리는 것은 부른 쪽이 한다) |  현재 구현대로 (테스트 판단: Claude) (반영: 5.3, 0절) |
| Q27 | settings 승인 뒤 `recalcGrades("settings")`(AC33)가 알린 포지션이 있을 때 공통 문서 §8의 토스트 "Notices sent: …"를 띄우는가? 띄운다면 AC22의 승인 토스트 "{id} approved — applied"와의 순서 · 함께 보이는 방식을 정해 주세요. 또 재판정의 이전 값(`PREV`)은 무엇과 비교하는가 (현재 구현: "Notices sent" 토스트를 띄우지 않는다(바로 뒤 승인 토스트가 덮는다는 이유). 이전 값은 프로토타입의 시작 시점 · 마지막 재판정 값 대신 반영 직전에 찍은 값과 비교한다. 1단계에는 가격을 바꾸는 화면이 없어 결과가 같다고 본다) |  현재 구현대로 (테스트 판단: Claude) (반영: AC33, AC58) |
| Q28 | 화면을 그리는 시점에 Request 카드 상세 표의 대상(settings collat의 담보 `payload.a`, mkt_register의 마켓 `payload.id`)이 데이터에 없으면 Request 카드를 어떻게 보이는가? (현재 구현: 상세 표를 그리지 않고 AC12의 세 값만 보인다. 승인은 AC46대로 막힌다) |  현재 구현대로 (테스트 판단: Claude) (반영: AC59, 6절) |
| Q29 | 2열 상세 표(AC15 lp_register, AC16 gate_register, AC17 mkt_register)의 행 강조와 값 칸 글꼴을 정해 주세요. AC13 · AC14(3열 표)만 강조 규칙이 있다 (현재 구현: 2열 표의 행은 강조하지 않고, 값 칸은 일반 글꼴이다. 3열 표의 마지막 칸만 굵게 보인다) |  현재 구현대로 (테스트 판단: Claude) (반영: AC60) |
| Q30 | 검토 화면의 마크업 구조(머리 틀, 머리 버튼 묶음, 카드를 닫는 위치, 표 행 태그)를 스펙으로 고정하는가, 배치는 공통 기준 B10 · B11(폭 1280px · 400px) E2E로만 보는가? (현재 구현: 머리는 `<header class="page-head"><div class="ph-main">` 틀, 버튼은 `<div class="acts">` 묶음, Request 카드는 `<section>`으로 닫고, 강조하지 않는 행은 속성 없는 `<tr>`이다. 단위 테스트로 고정하지 않았고 배치는 B10 · B11 E2E로만 확인한다) |  현재 구현대로 (테스트 판단: Claude) (반영: 4절 용어) |
| Q31 | 반려 모달의 [Reject]를 누르는 시점에 조건도 깨지고(AC49 (2)) 사유도 10자 미만(AC39)이면 어느 쪽을 먼저 적용하는가? (현재 구현: 조건 재확인을 먼저 해 모달을 닫고 "Changed by another action. Try again."을 보인다. 둘 다 아무것도 바꾸지 않는다) |  현재 구현대로 (테스트 판단: Claude) (반영: AC61, 6절) |
| Q32 | 승인 · 반려가 조건 깨짐(AC46, AC48, AC49, AC54)이나 저장 검사 실패(AC24)로 끝났을 때 다시 그린 화면의 키보드 포커스는 어디인가? AC53은 처리가 끝났을 때만 정했다 (현재 구현: 다시 그린 화면에서 누른 버튼([Approve] 또는 머리의 [Reject])이 활성이면 그 버튼, 아니면 [← Approvals]) |  현재 구현대로 (테스트 판단: Claude) (반영: AC62, 6절) |
| Q33 | 같은 addr · 같은 게이트의 청산자 행이 여럿일 때(AC51로 생길 수 있음) liq_remove(AC37)는 어느 행을 Removed로 바꾸는가? (현재 구현: 아직 Removed가 아닌 첫 행. 그런 행이 없으면 대상 없음(AC46)으로 막는다. 프로토타입은 조건이 맞는 첫 행(Removed 포함)이다) |  현재 구현대로 (테스트 판단: Claude) (반영: AC37, 6절) |
| Q34 | settings fees · mins 요청의 `payload.g`가 빈 객체이면 어떻게 하는가? (현재 구현: "모든 키가 이미 같다"(AC54)를 그대로 적용해 승인을 막고 "Changed by another action. Try again."을 보인다) |  현재 구현대로 (테스트 판단: Claude) (반영: AC54, 6절) |
| Q35 | 반려 모달 Reason 칸(여러 줄 입력)에서 Enter를 누르면 어떻게 되는가? AC38이 따르는 FND-001 공통 모달의 "입력 칸 Enter는 아무 동작 없음"이 여러 줄 칸에도 적용되는가 (현재 구현: 줄바꿈을 넣고 제출하지 않는다. "아무 동작 없음"은 한 줄 입력 칸(`input`)에만 적용한다고 본다. 6절과 EX20은 줄바꿈 입력을 전제한다) |  현재 구현대로 (테스트 판단: Claude) (반영: AC38, 6절) |
| Q36 | AC14의 강조 · "Changed" 배지와 AC54 · AC57의 "이미 `globals`와 같은 값" 판정은 원래 값으로 비교하는가, `glv` 표시 값으로 비교하는가? 예: fee 0.5 → 0.501은 원래 값은 다르지만 표시는 둘 다 "0.50"이다 (현재 구현: 원래 값을 `!==`로 비교한다. 이 경우 표시는 같은데 강조 · 배지가 붙고 승인이 막히지 않는다. 테스트하지 않았다) |  현재 구현대로 (테스트 판단: Claude) (반영: AC14, AC54, AC57) |
