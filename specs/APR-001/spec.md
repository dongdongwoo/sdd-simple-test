# APR-001: Approvals › Lending — 요청 목록

- 상태: 승인
- 기획 문서: docs/planning/apr-lending-list.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 11개, AC 44개, 예시 23행, 미결 질문 24개(답 없는 질문: 0개)
- 추정 항목: 없음(6장 "필터를 바꾼 뒤 행을 눌러 검토 화면으로 갔다가 돌아온다" 행은 Q22 답변으로 확정)
- 분할 제안(AC 44개): 스펙은 나누지 않는다. 따로 개발 · 검증한다면 (1) 목록 내용과 필터: R1~R7, R9(AC1~AC17, AC20, AC24, AC25, AC37, AC40, AC41) (2) 이동과 키보드: R8(AC18, AC19, AC26, AC31, AC32, AC44) (3) 표 배치와 표시: R10, R11(AC21~AC23, AC27~AC30, AC33~AC36, AC38, AC39, AC42, AC43)로 나눌 수 있다
- 기획 문서 안에서 서로 다른 곳
  - 화면 설명 A의 승인 권한 계정 유형(마켓 등록, 재노출, 차단 해제, 신규 예치 재개, 볼트 등록, 볼트 변경, Lending Settings 변경)과 프로토타입 `RT`의 `appr` 유형 5개: 재노출, 차단 해제, 신규 예치 재개가 `RT`에서는 `toggle_on`("Re-enable") 하나다. Q5 답변으로 구분하지 않고 `RT` 13종 그대로 둔다(세 동작은 Key facts로 구분된다).
  - 예시 데이터의 요청 시각 `at`("11-17 09:20")이 기준 시각(2026-11-17 08:00 UTC)보다 늦다. Q4 답변으로 `at`은 UTC 값으로 보고 저장된 문자열을 시간대 표기 없이 그대로 보인다.
  - 프로토타입은 "Your request" 배지를 `info` 톤으로 그리는데, 이 스펙 초안 때 `web/styles.css`에는 `.badge.info`가 없었다. Q2 답변으로 FND-001 공통 배지의 `info` 색조를 쓴다(FND-001이 `--info` 토큰과 `.badge.info`를 더했다).
- 범위에서 뺀 것
  - 화면 설명 B(검토 화면, 승인 확인 항목, 승인 · 반려, 본인 요청 승인 불가, 반려 사유 10자): APR-002 범위
  - 요청을 만드는 각 화면의 동작: 해당 스펙 범위
  - Lending 외 다른 승인 탭: 기획 문서 "이번 범위에서 빼는 것"
  - 화면 위치 표시(Home / Approvals), 메뉴의 Approvals 대기 건수, 역할 전환: FND-001 범위
  - 1단계 화면 위치 줄의 "TO-BE · policy v0.1" 표시: 시뮬레이터 전용 장치(FND-001 기획 문서에서 제외)
  - `gate_remove`(Gate removal) 요청은 게이트 해제가 2단계라 1단계에서 만들어지지 않지만, 표시 이름과 승인 역할은 13종 규칙에 그대로 두었다
  - 메뉴 숫자 "99+" 줄임(Q8 답변의 일부): 메뉴의 Approvals 대기 건수는 FND-001 범위라 이 스펙에 옮기지 않았다
  - 공통 탭 부품 `tabs()`가 선택 탭에 class `on`을 붙이도록 바꾸는 것(Q21 답변): FND-001 후속 변경 후보로 두고, 이 스펙에서는 Approvals 화면만 선택 탭에 class `on`을 붙인다(AC2)
- 선행 스펙 의존: AC2, AC7, AC11, AC15, AC16, AC18, AC19, AC37, AC41, AC44는 FND-001이 제공하는 공통 부품, 화면 상태 규칙, 역할 전환, 주소 규칙에 기댄다. Q11 답변으로 FND-001을 먼저 구현하고 AC16, AC18은 FND-001 규칙(주소 `#/review/<id>`)으로 판정한다.

## 1. 목적

두 번째 사람의 승인이 필요한 Lending 요청을 한 표에서 상태별로 보고, 행을 눌러 검토 화면으로 들어갈 수 있게 한다.

## 2. 범위

### 포함

- Approvals 화면의 머리(제목, 부제)와 Lending 탭
- 상태 필터(In Review, Approved, Rejected, All)
- 요청 목록 표(열 8개)와 빈 목록 표시
- 요청 유형 13종의 표시 이름과 승인 역할 표시
- 현재 역할이 올린 요청에 "Your request" 배지 표시
- 행을 누르면 그 요청의 검토 화면(APR-002)으로 이동

### 제외

- 요청 검토 화면, 승인 · 반려 처리, 승인 후 반영(APR-002)
- 요청 생성(각 요청 화면의 스펙, 공통 함수는 APR-002)
- Lending 외 다른 승인 탭
- 화면 틀, 메뉴, 메뉴의 대기 건수, 화면 주소 규칙, 현재 역할 관리, 공통 부품(표, 선택 상자, 배지, 탭)(FND-001이 제공한다)

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | Approvals 화면은 제목 "Approvals", 부제 "Requests that need a second person", "Lending" 탭 하나를 보인다. Lending 탭을 누르면 주소를 `#/approvals?tab=Lending`으로 바꿔 쓰고 이력 항목은 더하지 않는다 | [기획] 1단계 화면 APR-L, 프로토타입 `vAppr`; [답변 Q17] 탭 주소 |
| R2 | 상태 필터로 요청 목록을 상태별로 거른다. 기본값은 In Review이고, 메뉴를 눌러 들어오면 In Review로 돌아간다. 필터 값은 주소에 싣지 않는다. 필터는 보이는 라벨 없이 접근 이름 "Status"를 가진다. 필터는 카드 머리에 카드 제목 "Lending · N"과 나란히 두고, 값이 바뀌면 화면을 다시 그린 뒤 초점을 필터로 돌린다 | [기획] 1단계 화면 `SELECT#apf`, 프로토타입 `UI.f.ap`; [답변 Q7] 초기화; [답변 Q10] 접근 이름; [답변 Q20] 배치 · 초점 |
| R3 | 카드 제목은 "Lending · N"이고 N은 필터를 거친 행 수를 천 단위 구분해 쓴 값이다 | [기획] 프로토타입 `Lending · ${list.length}`; [답변 Q9] |
| R4 | 요청 목록 표는 열 8개를 정한 순서로 보이고, 행은 요청 데이터 순서대로 페이지 나눔 없이 모두 한 표에 보인다. 행이 없으면 "No requests"를 보인다 | [기획] 1단계 화면 TABLE, 프로토타입 `table(…,"No requests")`; [답변 Q9] 한 표 |
| R5 | Type 열은 요청 유형의 표시 이름을, Approver role 열은 유형의 승인 역할을 보인다(`RT` 13종) | [기획] 화면 설명 A, 프로토타입 `RT`, 공통 문서 6장; [답변 Q5] |
| R6 | Requested by 열은 요청자 이름을 보이고, 요청자 역할 키가 현재 역할 키와 같으면 "Your request" 배지(info 색조)를 덧붙인다 | [기획] 이번 범위 "내가 올린 요청 표시", 프로토타입 `r.by===S.role`; [답변 Q2] 색조; [답변 Q3] 역할 기준 |
| R7 | Status 열은 상태를 배지로 보이고, 상태마다 배지 톤이 다르다 | [기획] 프로토타입 `B(r.status,…)` |
| R8 | 행을 누르면 그 요청의 검토 화면(APR-002)으로 이동한다. Request ID 칸은 검토 화면으로 가는 링크이고, 키보드(Tab, Enter)로는 이 링크로 이동한다. 행 클릭은 마우스용 보조다. 링크를 보통 클릭하거나 Enter로 열면 이력은 한 칸만 더해진다. 링크를 수정 키(Ctrl/⌘, Shift)와 함께 누르거나 가운데 클릭하면 새 탭만 열리고 현재 탭은 `#/approvals`에 그대로 남는다. Request ID 링크 밖의 칸을 눌러 이동해도 이력은 정확히 한 칸 더해지고, 뒤로 가기를 누르면 `#/approvals`로 돌아온다 | [기획] 이번 범위 "행을 누르면 요청 검토 화면(APR-002)으로 이동", 프로토타입 `go('review',{id})`; [코드] specs/_baseline.md B13; [답변 Q6] 링크; [답변 Q11] 주소; [답변 Q15] 링크 클릭 동작; [답변 Q24] 행 클릭 이력 |
| R9 | Request ID, Target, Key facts, Requested at 칸은 데이터 값을 바꾸지 않고 글자 그대로 보인다(HTML로 해석하지 않는다) | [기획] 프로토타입 `esc(r.target)`, `esc(r.summary)`; [코드] CLAUDE.md 화면 규칙 `esc()` |
| R10 | Request ID 칸은 굵은 글자로 보이고, 요청 행은 누를 수 있는 행으로 표시된다(마우스를 올리면 칸 배경이 `--head` 토큰 색이 된다). Request ID 링크는 칸 글자색과 같은 글자색에 밑줄로 보인다 | [기획] 프로토타입 `<td class="b">${r.id}</td>`, `<tr class="click">`; [답변 Q18] 마우스 올림 배경; [답변 Q19] 링크 표시 |
| R11 | Target, Key facts, Request ID, Type, Requested by, Requested at 칸의 값이 한 줄에 들어가지 않으면 한 줄 말줄임으로 보인다. 이 여섯 칸에는 값이 넘치지 않아도 늘 전체 값을 `title` 속성으로 단다(Requested by 칸은 이름만). Requested by 칸은 이름만 말줄임하고 "Your request" 배지는 늘 다 보인다. 표 칸 글자는 12px, 칸 좌우 여백은 6px이고, 칸 최대 폭은 Request ID 80px, Type 158px, Target 100px, Key facts 160px, Requested by(이름과 배지 합) 152px, Requested at 78px이다. Approver role 칸과 열 머리는 단어 사이 줄바꿈을 허용한다. 열 머리(th)는 왼쪽 여백 6px, 오른쪽 여백 0, 글자 간격 0이고, Approver role 칸의 폭은 100px이다. 폭 1280px에서 표가 `.table-wrap` 안에 가로 스크롤 없이 들어가고, 예시 데이터 · `RT` 13종 표시 이름 · `ROLES` 이름과 배지 · 열 머리 8개는 잘리지 않으며 머리는 한 줄이다. 폭 400px에서는 표가 `.table-wrap` 안에서만 가로 스크롤된다 | [답변 Q8]; [답변 Q13] 나머지 네 칸; [답변 Q14] Requested by `title` · 배지 · 늘 `title` · 1280px; [답변 Q16] 글자 크기 · 여백 · 최대 폭 · 줄바꿈 · 1280px와 400px; [답변 Q23] 열 머리 여백 · 글자 간격, Approver role 칸 폭, 1,234건 표 |

## 4. 수용 기준 (AC)

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | Admin Portal 역할(ops, appr, co) | Approvals 화면을 연다 | 제목(h1) "Approvals"와 부제 "Requests that need a second person"이 보인다 | [기획] 1단계 화면 `H1: Approvals` |
| AC2 | R1 | Approvals 화면 | 탭 줄을 본다, "Lending" 탭을 누른다 | 탭은 "Lending" 하나이고 선택 상태다(선택 탭 버튼에 class `tab on`과 `aria-selected="true"`가 둘 다 있다. class `on`은 이 화면이 선택 탭에 붙인다). 눌러도 필터 값과 표 내용이 바뀌지 않는다 | [기획] `BUTTON: [Lending] .tab.on`, 프로토타입 `tabsH(["Lending"],"Lending","void")`; [답변 Q21] 이 화면만 class `on` |
| AC3 | R2 | Approvals 화면 | 상태 필터를 본다 | id가 `apf`인 선택 상자가 있고, 선택지는 In Review, Approved, Rejected, All 순서다 | [기획] `SELECT#apf` |
| AC4 | R2 | 이번 앱 실행에서 Approvals 화면을 처음 연다. 또는 필터를 바꾼 뒤 새로 고침한다 | 화면을 연다 | 필터 값은 In Review다. 필터 값은 화면 주소에 들어가지 않는다 | [기획] 프로토타입 `UI.f.ap="In Review"`; [답변 Q7] 주소에는 탭만 담는다 |
| AC5 | R2 | 필터 값이 In Review, Approved, Rejected 중 하나 | 표를 그린다 | `status`가 필터 값과 같은 요청만 행으로 보인다 | [기획] 프로토타입 `r.status===f` |
| AC6 | R2 | 필터 값이 All | 표를 그린다 | 상태와 관계없이 모든 요청이 행으로 보인다 | [기획] 프로토타입 `f==="All"` |
| AC7 | R2 | 필터를 In Review가 아닌 값으로 바꾼 뒤 다른 메뉴로 갔다가 Approvals 메뉴를 누른다. 또는 Approvals 메뉴를 다시 누른다 | 화면을 다시 연다 | 필터 값은 In Review이고 표 내용은 In Review 기준이다 | [답변 Q7] 메뉴를 누르면 필터 초기화(FND-001 R21) |
| AC8 | R3 | 아무 필터 값 | 표를 그린다 | 카드 제목(h2)은 "Lending · N"이고 N은 표의 요청 행 수를 `fmt(n, 0)`으로 쓴 값(천 단위 구분 ",", 소수점 없음)이다. 행이 없으면 N은 0이다 | [기획] 프로토타입 `Lending · ${list.length}`; [답변 Q9] 천 단위 구분 |
| AC9 | R4 | Approvals 화면 | 표 머리를 본다 | 열 이름이 Request ID, Type, Target, Key facts, Approver role, Requested by, Requested at, Status 순서로 8개다 | [기획] 1단계 화면 TABLE |
| AC10 | R4 | 필터를 통과한 요청이 2개 이상 | 표를 그린다 | 행 순서는 요청 데이터(`requests`) 배열의 순서와 같다. 정렬하지 않는다 | [기획] 프로토타입 `S.requests.filter(…)` |
| AC11 | R4 | 필터를 통과한 요청이 0개 | 표를 그린다 | 표 머리는 그대로 보이고, 본문에 8칸을 합친 행 하나에 "No requests"가 보인다 | [기획] 프로토타입 `table(…,"No requests")`, FND-001 기획 `table()` |
| AC12 | R5 | 요청 `type`이 공통 문서 6장의 유형 키 13종 중 하나 | 행을 그린다 | Type 칸은 그 유형의 표시 이름(`RT[type].label`)이다 | [기획] 프로토타입 `RT[r.type].label` |
| AC13 | R5 | 요청 `type`의 승인 역할(`RT[type].role`) | 행을 그린다 | 승인 역할이 `co`면 Approver role 칸은 "Compliance Officer", 그 밖에는 "Approver"다. 현재 역할과 관계없다 | [기획] 프로토타입 `RT[r.type].role==="co"?…` |
| AC14 | R6 | 요청 `by`가 역할 키 | 행을 그린다 | Requested by 칸은 `ROLES[by].name`으로 시작한다 | [기획] 프로토타입 `ROLES[r.by].name` |
| AC15 | R6 | 요청 `by`가 현재 역할 키와 같다(같은 역할의 다른 사용자를 구분하지 않는다) | 행을 그린다 | Requested by 칸의 이름 뒤에 글자 "Your request"인 배지가 있고 배지 색조는 FND-001 공통 배지의 `info`다. 같지 않으면 배지가 없다 | [기획] 프로토타입 `r.by===S.role?B("Your request","info")`; [답변 Q2] info 색조; [답변 Q3] 역할 기준 |
| AC16 | R6 | Approvals 화면을 연 상태에서 현재 역할이 바뀐다(FND-001의 역할 전환) | 화면을 다시 그린다 | "Your request" 배지는 바뀐 현재 역할 기준으로 다시 붙는다 | [기획] 프로토타입 `S.role` 비교 |
| AC17 | R7 | 요청 `status` | 행을 그린다 | Status 칸은 글자가 `status` 값인 배지다. 톤은 Approved면 ok, Rejected면 bad, In Review면 warn이다 | [기획] 프로토타입 `r.status==="Approved"?"ok":r.status==="Rejected"?"bad":"warn"` |
| AC18 | R8 | 표에 요청 행이 있다 | 행의 아무 칸이나 누른다 | 주소가 `#/review/<그 행 요청 id>`(FND-001의 Request 상세 주소)가 되고 그 요청의 검토 화면(APR-002) 자리가 열린다 | [기획] 프로토타입 `go('review',{id:'${r.id}'})`; [답변 Q11] 주소 `#/review/<id>` |
| AC19 | R8 | 표에 요청 행이 있다 | Request ID 칸을 보고, Tab 키로 Request ID 링크에 초점을 옮긴 뒤 Enter를 누른다 | Request ID 칸의 글자는 주소가 `#/review/<그 행 요청 id>`인 링크(`a` 요소)다. Enter를 누르면 AC18과 같은 검토 화면으로 이동한다 | [코드] specs/_baseline.md B13; [답변 Q6] ID 칸 링크(Tab, Enter); [답변 Q11] 주소 |
| AC20 | R9 | Request ID, Target, Key facts, Requested at 값 | 행을 그린다 | 각 칸의 글자는 데이터 값과 같다(형식 변환 없음, Requested at에 시간대 표기를 덧붙이지 않음). 값에 `<`, `>`, `&`, `"`, `'`가 있어도 글자 그대로 보이고 새 HTML 요소가 생기지 않는다 | [기획] 프로토타입 `esc(r.target)`, `esc(r.summary)`(Target, Key facts); [코드] CLAUDE.md 화면 규칙 `esc()`(Request ID, Requested at. 프로토타입은 이 둘을 `esc()` 없이 넣는다); [답변 Q4] 시간대 표기 없음 |
| AC21 | R10 | 표에 요청 행이 있다 | 행을 그린다 | Request ID 칸 글자의 굵기(계산된 font-weight)가 같은 행 Type 칸 글자보다 크다 | [기획] 프로토타입 `<td class="b">` |
| AC22 | R10 | 표에 요청 행이 있다 | 행 위에 마우스를 올린다 | 마우스 커서가 pointer다. "No requests" 행은 pointer가 아니다 | [기획] 프로토타입 `<tr class="click">`; [답변 Q12] pointer |
| AC23 | R11 | Target 또는 Key facts 값이 칸 너비의 한 줄에 들어가지 않는다 | 행을 그린다 | 그 칸의 글자는 한 줄로 말줄임되어 보이고(줄바꿈 없음), 그 칸의 `title` 속성 값은 데이터 값 전체와 같다. 값에 HTML 특수 문자가 있어도 `title` 값은 데이터 값 글자 그대로다. 문서 전체에 가로 스크롤이 생기지 않는다 | [답변 Q8]; [코드] CLAUDE.md 화면 규칙 `.table-wrap` |
| AC24 | R4 | 필터를 통과한 요청이 1,000건 이상 | 표를 그린다 | 필터를 통과한 모든 요청이 한 표에 행으로 보이고 페이지 나눔이나 건수 상한이 없다 | [답변 Q9] |
| AC25 | R2 | Approvals 화면 | 상태 필터의 접근 이름을 확인한다 | id `apf` 선택 상자의 `aria-label`이 "Status"이고, 이 선택 상자를 가리키는 보이는 `label` 요소가 없다 | [답변 Q10] |
| AC26 | R8 | 표에 요청 행이 있다. 라이트 테마와 다크 테마 각각 | Tab 키로 Request ID 링크에 초점을 옮긴다 | 링크에 `styles.css`의 공통 `:focus-visible` 외곽선이 보인다(계산된 outline-style이 none이 아니고 outline-width가 0보다 크며, outline 색은 `styles.css` 색 토큰 값이다) | [답변 Q12] 초점 표시; [코드] web/styles.css `:focus-visible` |
| AC27 | R11 | Request ID, Type, Requested by, Requested at 칸의 값이 칸 너비의 한 줄에 들어가지 않는다 | 행을 그린다 | 그 칸의 글자는 한 줄로 말줄임되어 보이고(줄바꿈 없음), 그 칸에 `title` 속성이 있다. `title` 값은 Request ID 칸이면 `id`, Type 칸이면 `RT[type].label`, Requested at 칸이면 `at`과 같고, Requested by 칸이면 `ROLES[by].name`과 같다("Your request" 배지 글자를 넣지 않는다). 값에 HTML 특수 문자가 있어도 `title` 값은 글자 그대로다. 문서 전체에 가로 스크롤이 생기지 않는다 | [답변 Q13]; [답변 Q14] Requested by `title`은 이름만 |
| AC28 | R11 | 요청 `by`가 현재 역할 키와 같고, Requested by 칸의 이름이 칸 너비의 한 줄에 들어가지 않는다 | 행을 그린다 | 이름 부분만 한 줄로 말줄임된다. "Your request" 배지는 글자가 잘리지 않고 모두 보이며(배지 요소의 scrollWidth가 clientWidth보다 크지 않다), 배지의 표시 영역이 Requested by 칸의 표시 영역 안에 있다 | [답변 Q14] (2) |
| AC29 | R11 | Request ID, Type, Target, Key facts, Requested by, Requested at 칸의 값이 칸 너비의 한 줄에 들어간다(넘치지 않는다) | 행을 그린다 | 그 칸에도 `title` 속성이 있고, 값은 AC23, AC27과 같은 규칙(Requested by 칸은 `ROLES[by].name`)이다 | [답변 Q14] 넘치지 않아도 늘 단다 |
| AC30 | R11 | 화면 폭 1280px. 말줄임 대상 칸의 값이 칸 너비보다 길다 | 표를 그린다 | 표를 감싼 `.table-wrap`에 가로 스크롤이 없다(scrollWidth가 clientWidth보다 크지 않다). 문서 전체에도 가로 스크롤이 없다 | [답변 Q14] 1280px에서 `.table-wrap` 안 가로 스크롤 없음 |
| AC31 | R8 | 표에 요청 행이 있다. 현재 탭 주소 `#/approvals` | Request ID 링크를 Ctrl(맥은 ⌘) 또는 Shift를 누른 채 클릭하거나 가운데 클릭한다 | 현재 탭의 주소는 `#/approvals` 그대로이고 목록 화면이 그대로 보인다(검토 화면으로 바뀌지 않는다) | [답변 Q15] |
| AC32 | R8 | 표에 요청 행이 있다 | Request ID 링크를 보통 클릭한다. 또는 Tab으로 초점을 옮겨 Enter를 누른다 | 주소가 `#/review/<그 행 요청 id>`가 되고 브라우저 이력(`history.length`)은 누르기 전보다 정확히 1 늘어난다 | [답변 Q15] 보통 클릭 · Enter는 이력 한 칸 |
| AC33 | R11 | 표에 요청 행이 있다 | 칸의 계산된 스타일을 본다 | 요청 행 칸의 font-size는 12px, padding-left와 padding-right는 각각 6px이다. 칸 내용의 최대 폭은 Request ID 80px, Type 158px, Target 100px, Key facts 160px, Requested by(이름과 배지 합) 152px, Requested at 78px이다(값이 길어도 이 폭을 넘지 않는다) | [답변 Q16] |
| AC34 | R11 | 화면 폭 1280px. 표에 `SAMPLE` 요청, `RT` 13종 표시 이름 각각을 Type으로 가진 요청, `ROLES`의 각 이름을 Requested by로 가진 요청(현재 역할과 같아 "Your request" 배지가 붙은 경우 포함)이 있다 | 표를 그린다 | 이 값들이 든 칸은 말줄임되지 않는다(칸 글자 요소의 scrollWidth가 clientWidth보다 크지 않다). 열 머리 8개도 잘리지 않고 각각 한 줄로 보인다 | [답변 Q16] |
| AC35 | R11 | Approvals 화면 | Approver role 칸과 열 머리의 계산된 white-space를 본다 | 둘 다 단어 사이 줄바꿈을 허용한다(white-space가 `nowrap`이나 `pre`가 아니다) | [답변 Q16] |
| AC36 | R11 | 화면 폭 400px. 표에 요청 행이 있다 | 표를 그린다 | 표를 감싼 `.table-wrap`만 가로로 스크롤되고(scrollWidth가 clientWidth보다 크다), 문서 전체에는 가로 스크롤이 없다 | [답변 Q16]; [코드] CLAUDE.md 화면 규칙 `.table-wrap` |
| AC37 | R1 | Approvals 화면(주소 `#/approvals`) | Lending 탭을 누른다 | 주소가 `#/approvals?tab=Lending`이 되고 브라우저 이력(`history.length`)은 늘지 않는다 | [답변 Q17] |
| AC38 | R10 | 표에 요청 행이 있다. 라이트 테마와 다크 테마 각각 | 요청 행 위에 마우스를 올린다 | 그 행 칸의 계산된 배경색이 `--head` 토큰 값과 같다. 필터를 통과한 요청이 0개일 때 "No requests" 행 위에 마우스를 올려도 배경색이 바뀌지 않는다 | [답변 Q18] |
| AC39 | R10 | 표에 요청 행이 있다 | Request ID 링크의 계산된 스타일을 본다 | 링크의 글자색은 그 칸(td)의 글자색과 같고, text-decoration-line에 underline이 있다 | [답변 Q19] |
| AC40 | R2 | Approvals 화면 | 상태 필터의 위치를 본다 | `#apf`와 카드 제목 h2("Lending · N")가 같은 카드 머리 요소 안에 있다 | [답변 Q20] |
| AC41 | R2 | Approvals 화면 | 키보드로 `#apf` 값을 바꾼다 | 카드 제목과 표가 새 필터 값 기준으로 다시 그려지고, 다시 그린 뒤 초점(`document.activeElement`)이 `#apf`에 있다 | [답변 Q20] |
| AC42 | R11 | Approvals 화면. 표에 요청 행이 있다 | 열 머리(th)와 Approver role 칸(td)의 스타일을 본다 | 열 머리 8개의 계산된 padding-left는 6px, padding-right는 0px, letter-spacing은 0px이다. Approver role 칸에는 폭 100px이 지정되어 있다(그 칸에 적용된 스타일 규칙의 width 값이 100px). Approver role 칸의 단어 사이 줄바꿈 허용(AC35)은 그대로다 | [답변 Q23] |
| AC43 | R11 | 화면 폭 1280px. 필터를 통과한 요청이 1,234건이고, 말줄임 대상 여섯 칸의 값이 각 칸 최대 폭(AC33)보다 길다 | 표를 그린다 | 표를 감싼 `.table-wrap`에 가로 스크롤이 없고(scrollWidth가 clientWidth보다 크지 않다) 문서 전체에도 가로 스크롤이 없다. 열 머리 8개는 각각 한 줄이다 | [답변 Q23] |
| AC44 | R8 | 주소 `#/approvals`. 표에 요청 행이 있다 | Request ID 링크 밖의 칸(예: Target 칸)을 누르고, 이어서 브라우저 뒤로 가기를 누른다 | 누른 뒤 주소는 `#/review/<그 행 요청 id>`이고 브라우저 이력(`history.length`)은 누르기 전보다 정확히 1 늘어난다. 뒤로 가기를 누르면 주소가 `#/approvals`로 돌아오고 목록 화면이 보인다 | [답변 Q24] |

### 4.1 예시

예시 데이터는 `web/data/sample.js`의 `SAMPLE`(요청 1건 REQ-L-0012)이다. "합성 데이터 D"는 `requests`를 아래 3건으로 바꾼 것이다(배열 순서대로).

- REQ-L-0014: `type` lp_register, `target` "Institution B", `summary` "Register LP", `by` co, `at` "11-17 10:00", `status` In Review
- REQ-L-0013: `type` toggle_on, `target` "BUIDL · 2026-12-31", `summary` "Exposed ON", `by` ops, `at` "11-17 09:40", `status` Approved
- REQ-L-0012: `SAMPLE`의 요청과 같고 `status`만 Rejected

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | `SAMPLE`, 현재 역할 ops, 필터 기본값 | 카드 제목 "Lending · 1". 행 1개: REQ-L-0012, Lending Settings change, ACRED LTV steps, ACRED Alert 2 52% → 50%, Approver, "Ops Lee" + 배지 "Your request"(info), 11-17 09:20, 배지 "In Review"(warn) | AC4, AC8, AC12, AC13, AC14, AC15, AC17, AC20 |
| EX2 | `SAMPLE`, 현재 역할 appr, 필터 기본값 | Requested by 칸은 "Ops Lee"이고 "Your request" 배지가 없다 | AC15 |
| EX3 | `SAMPLE`, 현재 역할 co, 필터 기본값 | Requested by 칸은 "Ops Lee"이고 "Your request" 배지가 없다. Approver role 칸은 "Approver" | AC13, AC15 |
| EX4 | `SAMPLE`, 필터 Approved | 카드 제목 "Lending · 0", 본문 "No requests" | AC5, AC8, AC11 |
| EX5 | `SAMPLE`, 필터 Rejected | 카드 제목 "Lending · 0", 본문 "No requests" | AC5, AC8, AC11 |
| EX6 | `SAMPLE`, 필터 All | 카드 제목 "Lending · 1", 행 REQ-L-0012 | AC6, AC8 |
| EX7 | 합성 데이터 D, 현재 역할 co, 필터 All | 카드 제목 "Lending · 3". 행 순서 REQ-L-0014, REQ-L-0013, REQ-L-0012. Type은 LP registration, Re-enable, Lending Settings change. Approver role은 Compliance Officer, Approver, Approver. "Your request" 배지는 REQ-L-0014 행에만 있다. Status 배지는 In Review(warn), Approved(ok), Rejected(bad) | AC6, AC10, AC12, AC13, AC15, AC17 |
| EX8 | 합성 데이터 D, 현재 역할 ops, 필터 In Review | 카드 제목 "Lending · 1", 행 REQ-L-0014. Requested by 칸은 "Dana Park"이고 배지가 없다 | AC5, AC14, AC15 |
| EX9 | 합성 데이터 D, 현재 역할 ops, 필터 Approved | 카드 제목 "Lending · 1", 행 REQ-L-0013. Requested by 칸은 "Ops Lee" + 배지 "Your request" | AC5, AC15 |
| EX10 | `SAMPLE`의 요청 `target`을 `<b>X</b>`로 바꾸고 필터 기본값 | Target 칸의 글자가 `<b>X</b>`이고 칸 안에 b 요소가 없다 | AC20 |
| EX11 | `type` mkt_register | Type "Market registration", Approver role "Approver" | AC12, AC13 |
| EX12 | `type` toggle_on | Type "Re-enable", Approver role "Approver" | AC12, AC13 |
| EX13 | `type` vault_register | Type "Vault registration", Approver role "Approver" | AC12, AC13 |
| EX14 | `type` vault_change | Type "Vault change", Approver role "Approver" | AC12, AC13 |
| EX15 | `type` settings | Type "Lending Settings change", Approver role "Approver" | AC12, AC13 |
| EX16 | `type` collat_add, collat_remove | Type "Approved collateral add", "Approved collateral remove". Approver role 둘 다 "Compliance Officer" | AC12, AC13 |
| EX17 | `type` liq_add, liq_remove | Type "Liquidator add", "Liquidator remove". Approver role 둘 다 "Compliance Officer" | AC12, AC13 |
| EX18 | `type` gate_register, gate_remove | Type "Gate registration", "Gate removal". Approver role 둘 다 "Compliance Officer" | AC12, AC13 |
| EX19 | `type` lp_register, lp_revoke | Type "LP registration", "LP revoke". Approver role 둘 다 "Compliance Officer" | AC12, AC13 |
| EX20 | `SAMPLE`, 필터를 Approved로 바꾼 뒤 Dashboard 메뉴를 누르고 Approvals 메뉴를 누름 | 필터 값 In Review, 카드 제목 "Lending · 1", 행 REQ-L-0012 | AC7 |
| EX21 | `SAMPLE`, 필터 기본값, REQ-L-0012 행을 누름 | 주소 `#/review/REQ-L-0012`, REQ-L-0012의 검토 화면으로 이동 | AC18 |
| EX22 | 요청 1,234건이 모두 In Review, 필터 기본값 | 카드 제목 "Lending · 1,234", 표의 요청 행 1,234개 | AC8, AC24 |
| EX23 | `SAMPLE`의 요청 `target`과 `summary`를 각각 "W" 200자로 바꾸고, 현재 역할 ops, 필터 기본값, 화면 폭 1280px | Target, Key facts 칸은 한 줄 말줄임이고 `title`은 "W" 200자. Request ID 칸 `title` "REQ-L-0012", Type 칸 `title` "Lending Settings change", Requested at 칸 `title` "11-17 09:20", Requested by 칸 `title` "Ops Lee"(배지 글자 없음)이고 배지 "Your request"는 잘리지 않는다. `.table-wrap`과 문서 전체에 가로 스크롤이 없다 | AC23, AC27, AC28, AC29, AC30 |

## 5. 인터페이스·데이터 변경

없음. 새 필드나 새 API를 만들지 않는다. 아래 기존 항목을 이름 그대로 읽기만 한다.

| 항목 | 출처 | 쓰는 필드 |
|---|---|---|
| 요청 목록 | `SAMPLE.requests`(조작으로 바뀐 값은 FND-001이 정하는 화면 상태) | `id`, `type`, `target`, `summary`, `by`, `at`, `status` |
| 요청 유형 | `RT`(web/data/sample.js) | `label`, `role` |
| 역할 | `ROLES`(web/data/sample.js) | `name` |
| 현재 역할 | FND-001이 제공한다(초기값 `SAMPLE.role`) | 역할 키 |
| 검토 화면 주소 | FND-001 화면 주소 규칙의 Request 상세 주소 `#/review/<요청 id>` | 요청 `id` |
| Approvals 탭 주소 | FND-001 화면 주소 규칙의 탭 복원. Lending 탭을 누르면 `#/approvals?tab=Lending`(Q17 답변) | 탭 이름 `Lending` |

### 5.1 입력 계약

- 보장하는 곳: 앞단이 보장한다. 형식 검증 위치는 `web/data/` 모듈 경계(나중에는 백엔드 응답 스키마 검증)이고, 이 화면은 형식이 맞는 입력만 받는다. 형식 이탈 처리는 이 스펙의 범위 밖이다(Q1 답변).
  - 요청 한 건의 형식은 공통 문서 6장을 따른다: `type`은 `RT`의 키 13종 중 하나, `by`는 `ROLES`의 키, `status`는 In Review, Approved, Rejected 중 하나, `id` · `target` · `summary` · `at`은 문자열.
  - 같은 `id`의 요청이 두 건 이상, 빈 `id`, `target` · `summary` · `at`이 null이거나 없는 경우도 앞단이 막는 형식 이탈이다(Q1 답변).
- 실제로 들어올 수 있는 형식 이탈
  - 요청 목록이 빈 배열(AC11)
  - 필터를 통과한 요청이 0개(AC11)

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 |
|---|---|
| 요청 목록이 비어 있다 | 카드 제목 "Lending · 0", 표 본문 "No requests". 오류를 내지 않는다 |
| 고른 상태의 요청이 없다 | 위와 같다. 필터 값은 그대로 둔다 |
| 현재 역할이 lp | Admin Portal 메뉴가 없어 이 화면에 오지 않는다(FND-001이 처리한다). 이 화면에 따로 권한 검사를 두지 않는다 |
| 현재 역할이 ops, appr, co | 셋 모두 같은 목록을 본다. 다른 점은 "Your request" 배지뿐이다. 승인 역할이 아닌 요청도 목록에서 빼지 않는다 |
| `type`이 `RT`에 없거나 `by`가 `ROLES`에 없거나 `status`가 세 값 밖이다. 같은 `id`가 두 건, 빈 `id`, null이거나 없는 `target` · `summary` · `at` | 앞단이 막는 형식 이탈이다(5.1). 이 화면에는 처리 규칙을 두지 않는다 [답변 Q1] |
| 필터를 바꾼 뒤 행을 눌러 검토 화면으로 갔다가 뒤로 가기나 Approvals 메뉴로 돌아온다 | 화면이 바뀌므로 필터 값은 FND-001 R21 규칙대로 비워져 In Review로 돌아가고, 카드 제목 "Lending · N"과 표도 In Review 기준이다 [답변 Q22] |
| Target, Key facts, Request ID, Type, Requested by, Requested at 값이 매우 길다 | 한 줄 말줄임과 `title` 속성(AC23, AC27). Requested by 칸은 이름만 줄이고 "Your request" 배지는 다 보인다(AC28). 칸 최대 폭은 AC33의 값이다. 폭 1280px에서 `.table-wrap`에 가로 스크롤이 없다(AC30) [답변 Q8] [답변 Q13] [답변 Q14] [답변 Q16] |
| 화면 폭이 400px로 좁다 | 표는 `.table-wrap` 안에서만 가로 스크롤되고 문서 전체는 가로로 스크롤되지 않는다(AC36) [답변 Q16] |
| Request ID 링크를 수정 키와 함께 누르거나 가운데 클릭한다 | 새 탭만 열리고 현재 탭은 `#/approvals` 목록에 남는다(AC31) [답변 Q15] |
| 위 여섯 칸의 값이 짧아 넘치지 않는다 | `title` 속성은 그래도 단다(AC29) [답변 Q14] |
| 요청이 매우 많다 | 모두 한 표에 그리고 카드 제목 N은 천 단위 구분(AC8, AC24) [답변 Q9] |
| 같은 행을 빠르게 여러 번 누른다 | 같은 검토 화면으로 이동할 뿐이다. 이 화면은 데이터를 바꾸지 않으므로 중복 처리가 없다 |
| 다른 화면에서 새 요청이 만들어졌다 | Approvals 화면을 다시 그리면 요청 데이터 배열 순서 그대로 보인다(새 요청은 `newReq`가 배열 앞에 넣는다) |
| APR-002에서 요청이 승인 · 반려되었다 | 다시 그리면 바뀐 `status` 기준으로 필터와 배지가 적용된다. 필터 In Review에서는 그 행이 빠진다 |
| 외부 호출 실패 | 해당 없음. 이 화면은 레포 안의 데이터만 읽는다(백엔드 연동은 공통 문서 7장에 따라 범위 밖) |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 입력 계약: 요청 데이터의 형식(`type`은 `RT` 키, `by`는 `ROLES` 키, `status`는 세 값)을 앞단(요청 생성 함수 `newReq`, 나중에는 백엔드 응답 검증)이 보장한다고 보고 이 화면은 형식 이탈을 다루지 않을지, 이 화면이 처리할지 정해 주세요. 처리한다면 규칙도 필요합니다(예: 모르는 `type`은 키를 그대로 보이고 Approver role은 `—`, 모르는 `by`는 키를 그대로, 세 값 밖 `status`는 neu 톤 배지). 프로토타입은 형식 이탈 시 화면 그리기가 실패합니다. 함께 정할 것: 같은 `id`의 요청이 두 건일 때 행 이동 대상, 빈 `id`나 주소에 쓸 수 없는 문자가 든 `id`의 이동 주소, `target` · `summary` · `at`이 null이거나 없을 때의 표시(프로토타입은 "undefined"를 보임), 세 값 밖 `status`(프로토타입은 warn 톤). — D2에서 정한 부분((가)면 전체, (나)면 처리 규칙과 함께 정할 것이 남는다): (가) 앞단이 보장한다. 형식 검증 위치는 web/data/ 모듈 경계(나중에 백엔드 응답 스키마 검증)로 하고, 화면은 형식이 맞는 입력만 받는다. 화면 스펙에서 형식 이탈 처리는 범위 밖이다. || D2 (가)로 모두 정해짐: 이 화면에는 처리 규칙을 두지 않고, 같은 id 중복·빈 id·null 필드도 앞단이 막는 형식 이탈로 본다. (테스트 판단: Claude) (반영: 5.1, 6장) |
| Q2 | "Your request" 배지 톤: 프로토타입은 `info` 톤인데 `web/styles.css`에는 `.badge.info`가 없습니다. FND-001 공통 배지에 info 톤을 추가하는지, 기존 톤(예: neu) 중 하나를 쓸지 정해 주세요. | (가) FND-001 공통 부품·토큰으로 추가한다. 기존 토큰에 대응시킬 수 있으면 대응시키고, 없으면 새 토큰을 라이트·다크 둘 다 더한다. (공통 결정 D27, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R6, AC15, EX1, 0장) |
| Q3 | "내 요청" 판정 기준: 프로토타입은 요청자 역할 키와 현재 역할 키가 같으면 "Your request"를 붙입니다. 실제 제품에서 같은 역할의 다른 사용자가 올린 요청에도 붙여야 하는지(역할 기준), 본인 요청에만 붙여야 하는지(사용자 기준) 정해 주세요. 사용자 기준이면 요청 데이터에 요청자 사용자 식별 필드가 필요합니다(FND-001의 역할 결정 방식 질문과 연결). || 역할 기준으로 한다(프로토타입 r.by===S.role). 1단계에서는 요청 데이터에 사용자 식별 필드를 더하지 않는다. (테스트 판단: Claude) (반영: R6, AC15) |
| Q4 | Requested at 시간대: 예시 요청의 `at`("11-17 09:20")이 기준 시각 2026-11-17 08:00 UTC보다 늦습니다. `at`이 어느 시간대 값인지, 표에 시간대 표기를 붙여야 하는지 정해 주세요. 정해지기 전에는 저장된 문자열을 그대로 보입니다(AC20). || at은 UTC 값으로 보고(FND-001 Q7의 now() 기준) 저장된 문자열을 시간대 표기 없이 그대로 보인다. (테스트 판단: Claude) (반영: AC20, 0장) |
| Q5 | 요청 유형 구분: 화면 설명 A는 재노출, 차단 해제, 신규 예치 재개를 따로 적고, 프로토타입 `RT`와 공통 문서 5 · 6장은 `toggle_on`("Re-enable") 하나로 둡니다. 기획 문서는 본문 우선이라 정하지만 세 유형의 키와 표시 이름이 없습니다. Type 칸에서 세 동작을 구분해 보일지(구분하면 유형 키, 표시 이름, 승인 역할이 필요), `toggle_on` 하나로 둘지 정해 주세요. 지금 스펙은 `RT` 13종 기준입니다(R5, AC12, EX7, EX12). — D1에서 정한 부분(구분 여부(구분하면 키 및 이름 및 역할이 남는다)): 범위(그 요소가 1단계에 있는지)는 공통 문서 2장(1단계 화면에 없는 요소는 2단계)을 따른다. 1단계에 있는 요소의 동작·값이 본문과 프로토타입에서 다르면 본문을 따른다. || 구분하지 않는다. 공통 문서 5·6장 본문이 toggle_on("Re-enable") 하나로 정하므로 본문과 프로토타입이 어긋나지 않고, 세 동작은 Key facts(summary)로 구분된다. RT 13종 그대로 둔다. (테스트 판단: Claude) (반영: R5, 0장) |
| Q6 | 행 키보드 · 마우스 조작: (1) 초점을 행 자체에 줄지, Request ID 칸을 링크로 만들지(링크면 Ctrl/⌘ 클릭 · 가운데 클릭으로 새 탭 열기가 됨) (2) Enter 외에 Space도 받을지 (3) 초점이 간 행의 표시(테두리, 배경 등. 색만으로 구분하지 않음) (4) 누를 수 있는 행 표시를 마우스 커서 pointer로 볼지. 지금 스펙은 행 초점 + Enter(AC19), pointer(AC22)를 추정으로 두었습니다. | (나) ID 칸을 링크로 둔다(Tab, Enter). 행 클릭은 마우스용 보조로 두고, 행 안 버튼의 클릭·Enter는 행 이동을 일으키지 않는다. (공통 결정 D21, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R8, AC19, 0장. (3)(4)는 Q12) |
| Q7 | 필터 값 유지 범위: AC7은 다른 화면에 다녀오는 경우만 정합니다. 새로 고침, 앱 재시작, 역할 전환 뒤에도 필터 값이 남는지, 필터 값을 화면 주소에 싣는지 정해 주세요. 주소에 싣는다면 주소로 들어온 네 값 밖의 값 처리도 필요합니다. | (나) 메뉴를 누르면 필터·선택을 초기화하고, 주소에 담긴 탭만 복원한다. (공통 결정 D15, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R2, AC4, AC7, EX20, 6장) |
| Q8 | 긴 글자: Target, Key facts 등이 길어 칸을 넘칠 때 칸 안 줄바꿈, 말줄임(전체 글자 보기 방법 포함), 표 안 가로 스크롤 중 무엇으로 할지 정해 주세요. CLAUDE.md는 넓은 표를 `.table-wrap` 안 가로 스크롤로 두지만 공통 기준 B10은 1280px에서 영역 안 가로 스크롤을 허용하지 않아, 가로 스크롤이면 B10 예외가 필요합니다. | (가) 말줄임으로 보이고 title 속성으로 전체 값을 보인다. 표는 .table-wrap 규칙으로 충분하다. 메뉴 숫자는 99+로 줄인다. (공통 결정 D28, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R11, AC23, 6장, 0장. 다른 열은 Q13) |
| Q9 | 요청이 매우 많을 때: 모두 한 표에 보일지(프로토타입과 같음), 페이지 나눔이나 건수 상한을 둘지 정해 주세요. 페이지를 나누면 카드 제목 N이 전체 건수인지 보이는 행 수인지도 정해야 합니다. N이 1000 이상일 때 천 단위 구분("1,000")을 붙이는지도 정해 주세요. — D19에서 정한 부분(페이지 나눔과 N의 뜻): 모두 한 표에 그린다(1단계). 제목 건수는 필터 뒤 보이는 건수다. — D52에서 정한 부분(1000 이상 천 단위 구분 부분): (나) fmt(n, 0)으로 쓴다(1,234). || D19·D52로 모두 정해짐: 한 표에 모두 그리고, N은 필터 뒤 보이는 건수이며 fmt(n, 0)으로 천 단위 구분을 붙인다. (테스트 판단: Claude) (반영: R3, R4, AC8, AC24, EX22, 6장) |
| Q10 | 상태 필터 접근 이름: 1단계 화면에 `SELECT#apf`의 라벨이 없습니다. 보이는 라벨 없이 접근 이름(예: aria-label "Status")만 줄지, 보이는 라벨을 붙일지 정해 주세요. || 보이는 라벨 없이 aria-label "Status"만 준다(1단계 화면 유지). (테스트 판단: Claude) (반영: R2, AC25) |
| Q11 | 선행 스펙 의존 판정: AC16(역할 전환), AC18(Request 상세 주소 규칙)은 FND-001 규칙에 기대는데 FND-001이 아직 없고 `web/app.js`에 approvals, review 화면 자리가 없습니다. FND-001이 이 스펙보다 늦게 확정되면 AC16, AC18을 무엇으로 판정할지(예: 검토 화면이 그 `id`로 열린다) 정해 주세요. || FND-001을 먼저 구현하고 그 뒤 이 스펙을 구현해 AC16, AC18을 FND-001 규칙(주소 #/review/<id>)으로 판정한다(DASH-001 Q8과 같다). (테스트 판단: Claude) (반영: R8, AC18, AC19, EX21, 5장, 0장) |
| Q12 | Q6 답변(Request ID 링크, Tab · Enter)이 정하지 않은 두 가지를 정해 주세요. (1) 누를 수 있는 행 표시를 마우스 커서 pointer로 확정할지(AC22는 지금 [추정]) (2) Request ID 링크에 초점이 갔을 때의 표시(브라우저 기본 초점 표시를 그대로 둘지, 테두리 · 밑줄 등을 정할지. 색만으로 구분하지 않음). | (1) 누를 수 있는 행에 마우스 커서 pointer를 쓴다. (2) Request ID 링크의 초점 표시는 styles.css 토큰 색의 공통 `:focus-visible` 외곽선을 쓴다(라이트·다크 모두 보임) (테스트 판단: Claude) (반영: AC22, AC26, 0장) |
| Q13 | Q8 답변(말줄임 + `title`)을 Target, Key facts 칸에 반영했습니다(AC23). Request ID, Type, Requested by, Requested at 칸의 값이 길 때도 같은 규칙(한 줄 말줄임 + `title`)을 적용할지, 칸 안 줄바꿈으로 둘지 정해 주세요. | Q8의 한 줄 말줄임과 `title` 규칙을 Request ID, Type, Requested by, Requested at 칸에도 같게 적용한다 (테스트 판단: Claude) (반영: R11, AC27, 6장, 0장. Requested by의 `title` 값은 Q14) |
| Q14 | Q13 답변으로 Requested by 칸에도 말줄임 + `title`을 적용합니다(AC27). 이 칸은 요청자 이름 뒤에 "Your request" 배지가 붙을 수 있습니다. (1) `title` 값을 이름(`ROLES[by].name`)만으로 할지, 배지 글자까지 넣을지(예: "Ops Lee · Your request") (2) 칸이 좁을 때 배지도 말줄임 안에서 잘릴 수 있는지, 배지는 늘 보이고 이름만 줄일지 정해 주세요. | (1) Requested by 칸의 `title`은 이름(`ROLES[by].name`)만 넣는다. (2) "Your request" 배지는 늘 다 보이고 이름만 말줄임한다. 함께: 말줄임 대상 칸의 `title`은 값이 넘치지 않아도 늘 단다(화면 함수는 넘침을 재지 않는다). 칸 최대 폭은 구현자가 정해 dev-notes에 적되, 폭 1280px에서 표가 `.table-wrap` 안에 가로 스크롤 없이 들어가야 한다 (테스트 판단: Claude) (반영: R11, AC27, AC28, AC29, AC30, EX23, 6장, 0장) |
| Q15 | Request ID 링크를 Ctrl/⌘ 클릭, Shift 클릭, 가운데 클릭할 때 현재 탭이 목록(`#/approvals`)에 남아야 하는지, 현재 탭도 검토 화면으로 옮겨야 하는지 정해 주세요. Q6 질문은 새 탭 열기를 들었지만 답변은 현재 탭 동작을 정하지 않았습니다. 보통 클릭과 Enter는 어느 쪽이든 결과가 같습니다(주소 `#/review/<id>`, 이력 한 칸). 변이 web/app.ts:448:7(`if (false)`), 448:24(`act === anchor`)가 이 동작만 바꾸고 테스트가 잡지 못합니다. (현재 구현: 링크 클릭은 행 동작을 실행하지 않고 브라우저 링크 이동에 맡긴다. 수정 키 클릭과 가운데 클릭은 새 탭만 열고 현재 탭은 `#/approvals`에 그대로 남는다. 보통 클릭·Enter는 이력 한 칸만 더한다) | 현재 구현대로 (테스트 판단: Claude) (반영: R8, AC31, AC32, 6장) |
| Q16 | R11이 구현자에게 맡긴 칸 최대 폭과 표 글자 크기를 그대로 확정할지, 그리고 폭 1280px에서 보통 길이 값이 말줄임되어도 되는지(칸 최대 폭의 아래 한도)를 정해 주세요. Approver role 칸과 열 머리의 줄바꿈 허용도 스펙에 없습니다. (현재 구현: 표 칸 글자 12px, 칸 좌우 여백 6px, 최대 폭 Request ID 80px, Type 158px, Target 100px, Key facts 160px, Requested by(이름과 배지 합) 152px, Requested at 78px. Approver role 칸과 열 머리는 단어 사이 줄바꿈 허용. 1280px에서 예시 데이터, RT 13종 표시 이름, ROLES 이름과 배지, 열 머리 8개는 잘리지 않고 머리는 한 줄이다. 400px에서는 표가 `.table-wrap` 안에서만 가로 스크롤된다) | 현재 구현대로 (테스트 판단: Claude) (반영: R11, AC33, AC34, AC35, AC36, 6장) |
| Q17 | 탭이 Lending 하나뿐인 Approvals 화면에서 Lending 탭을 누를 때 주소에 탭을 싣는 것이 의도인지 정해 주세요. AC2는 필터 값과 표 내용이 바뀌지 않는다는 것만 정합니다. (현재 구현: Approvals 화면이 FND-001에 탭 `['Lending']`을 등록해, Lending 탭을 누르면 주소가 `#/approvals?tab=Lending`으로 바꿔 쓰인다. 이력 항목은 더하지 않는다) | 현재 구현대로 (테스트 판단: Claude) (반영: R1, AC37, 5장) |
| Q18 | 누를 수 있는 요청 행에 마우스를 올렸을 때 커서 pointer(AC22) 외에 다른 표시를 둘지 정해 주세요. (현재 구현: 마우스를 올린 행의 칸 배경을 `--head` 토큰 색으로 바꾼다. "No requests" 행은 바꾸지 않는다) | 현재 구현대로 (테스트 판단: Claude) (반영: R10, AC38) |
| Q19 | Request ID 링크의 평소 표시 방식(글자색, 밑줄)을 정해 주세요. AC19는 `a` 요소인 것, AC21은 굵기만 정합니다. (현재 구현: 글자색은 칸 글자색과 같고 밑줄로 링크임을 보인다) | 현재 구현대로 (테스트 판단: Claude) (반영: R10, AC39) |
| Q20 | 상태 필터(`#apf`)의 화면 배치를 정해 주세요. 1단계 화면은 필터 위치를 적지만 스펙 본문은 배치를 정하지 않았고, FND-001 공통 필터 줄(`filters()`)은 보이는 라벨을 붙여 R2 · AC25(보이는 라벨 없음)와 맞지 않습니다. (현재 구현: FND-001 `filters()`를 쓰지 않고 카드 머리에 카드 제목 "Lending · N"과 나란히 둔다. 공통 `select()`에 선택 인자 `ariaLabel`을 더해 `aria-label="Status"`를 단다. 값이 바뀌면 FND-001 기본 처리대로 다시 그리고 초점을 `#apf`로 돌린다) | 현재 구현대로 (테스트 판단: Claude) (반영: R2, AC40, AC41) |
| Q21 | AC2는 선택 탭의 class `on`을 "FND-001 공통 탭 부품의 선택 class"라고 적었지만 FND-001 `tabs()`는 class `on`을 붙이지 않고 `aria-selected="true"`만 씁니다. 선택 탭 표시를 이 화면만 class `on`으로 더하면 되는지, 공통 탭 부품이 붙여야 하는지(그러면 FND-001 변경), AC2의 판정 기준을 `aria-selected`로 바꿀지 정해 주세요. (현재 구현: Approvals 화면이 공통 `tabs()` 출력 문자열에서 선택 탭에 class `on`을 덧붙인다. 선택 탭에는 `class="tab on"`과 `aria-selected="true"`가 둘 다 있다. 다른 화면의 탭은 바뀌지 않는다) | 현재 구현대로: 이 화면만 선택 탭에 class `on`을 붙인다. 공통 `tabs()` 변경은 FND-001 후속 변경 후보로 둔다 (테스트 판단: Claude) (반영: AC2, 0장) |
| Q22 | 다음 `[추정]` 항목을 현재 구현대로 확정하는가? (1) 6장 "필터를 바꾼 뒤 행을 눌러 검토 화면으로 갔다가 돌아온다" 행: 화면이 바뀌므로 필터 값이 FND-001 R21 규칙대로 비워져 In Review로 돌아간다. (현재 구현: 검토 화면에 갔다가 뒤로 가기나 Approvals 메뉴로 돌아오면 필터 값은 In Review이고 "Lending · N"과 표도 In Review 기준이다. FND-001 `onLocation`/`navigate`가 화면 상태 `ui`를 비운다) | 현재 구현대로 (테스트 판단: Claude) (반영: 6장, 0장) |
| Q23 | Approvals 표의 열 머리(th) 여백 · 글자 간격과 Approver role 칸 폭을 그대로 확정할지 정해 주세요. AC33은 요청 행 칸(td)의 글자 크기, 좌우 여백, 여섯 칸의 최대 폭만 정하고 열 머리 여백과 Approver role 칸 폭은 정하지 않습니다. 이 값은 폭 1280px에서 열 머리 8개를 한 줄로 두려고(AC34) 구현에서 정한 것입니다. (현재 구현: 열 머리(th)는 오른쪽 여백 0, 글자 간격 0이고 왼쪽 여백은 td와 같은 6px이다. Approver role 칸(td)은 `width:100px`이며 단어 사이 줄바꿈은 그대로 허용한다(AC35). 1,234건 · 최대 폭 값 표에서도 1280px `.table-wrap`과 문서에 가로 스크롤이 없고, 400px에서는 `.table-wrap` 안에서만 가로 스크롤된다) | 현재 구현대로 (테스트 판단: Claude) (반영: R11, AC42, AC43) |
| Q24 | Request ID 링크 밖의 칸을 눌러 검토 화면으로 갈 때(AC18) 브라우저 이력을 몇 칸 더할지 정해 주세요. AC32는 링크를 보통 클릭하거나 Enter로 열 때만 이력 한 칸을 정하고, AC18은 행 클릭 뒤 주소만 정합니다. (현재 구현: 행 클릭은 `navigate('review', id)`로 주소를 `#/review/<id>`로 바꾸고 이력(`history.length`)을 정확히 한 칸 더한다. 뒤로 가기를 누르면 `#/approvals`로 돌아온다) | 현재 구현대로 (테스트 판단: Claude) (반영: R8, AC44) |
