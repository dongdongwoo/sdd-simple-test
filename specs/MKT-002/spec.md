# MKT-002: Markets › Market 토글 — New Borrow Blocked · Exposed

- 상태: 승인
- 기획 문서: docs/planning/mkt-market-toggles.md (공통 문서 docs/planning/00-common.md 포함). 같은 화면을 다루는 docs/planning/mkt-market-list.md(MKT-001), docs/planning/mkt-market-detail.md(MKT-007)의 프로토타입을 잠금 표시와 마켓 상태별 표시의 근거로 함께 쓴다.
- 선행 스펙: FND-001, MKT-001, MKT-007, APR-002 (공통 문서 3장 표)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 11개, AC 27개, 예시 18행, 미결 질문 10개(Q1, Q2, Q3, Q6~Q12)
- 추정 항목: AC23(토글 컨트롤과 Detail 머리 버튼의 고정 id 이름)
- 미결 질문 번호: 이전 판의 Q4(잠금 표시)와 Q5(승인 대기 중 위험 감소 변경도 잠그는가)는 공통 문서 5장과 MKT-001 `vMarkets`, MKT-007 `vMarket` 프로토타입이 같은 답(두 토글 모두 `disabled`, 목록 "Pending" 글자, Detail 배너)을 정하므로 질문에서 지우고 AC18, AC25, AC26에 옮겼다. 번호는 다시 매기지 않았다.
- 기획 문서 안에서 서로 다른 곳:
  - 이 스펙의 기획 문서 "선행 스펙"에는 MKT-007이 없지만 공통 문서 3장 표는 FND-001, MKT-001, MKT-007, APR-002로 적는다. 공통 문서 표를 따랐다.
  - 프로토타입 `mToggle()`에는 잠금 검사가 없지만 공통 문서 5장과 MKT-001 `vMarkets`, MKT-007 `vMarket`이 잠금을 정한다. 공통 문서와 두 프로토타입을 따랐다(AC18, AC25, AC26). 동시 변경 거절의 조건은 어디에도 없어 Q6으로 올렸다.
  - MKT-001 기획 문서는 "New Borrow Blocked, Exposed 열은 현재 값만 표시", MKT-007 기획 문서는 "버튼 표시만 정한다"고 하면서 두 프로토타입은 잠금 표시까지 그린다. 이 스펙의 범위 "승인 대기 중 잠금"에 따라 잠금 표시(비활성, "Pending" 글자, Detail 배너)는 이 스펙이 정하고, 두 스펙은 자리와 현재 값을 그린다고 적었다(2장 "선행 스펙이 제공하는 것").
  - 목록은 표시 상태가 Active인 행에만 토글을 그리지만(MKT-001 `vMarkets`), Detail 머리 버튼은 상태와 관계없이 그린다(MKT-007 `vMarket`). 이 스펙의 기획 문서는 "같은 규칙"이라고 한다. Q2로 올렸다.
  - 공통 문서 5장은 사유 목록과 메모를 토글 규칙 전체에 붙여 적었지만, 프로토타입의 위험 증가 모달은 사유 코드 없이 "Why it is safe to re-enable" 글 입력 하나만 받는다. AC13, AC14는 프로토타입대로 적고 Q7로 확인을 올렸다.
  - 목록 토글 프로토타입(`<button class="sw">`)은 글자 없이 색으로만 켜짐을 나타내지만 CLAUDE.md 화면 규칙은 "색만으로 상태를 구분하지 않고 글자나 배지를 함께 쓴다"고 한다. Q9로 올렸다.
  - 정책 "만기 전 노출", 온체인 만기 "00:00 UTC"와 `mStatus`의 `dday`(`Math.round`) 판정은 만기일 00:00~12:00 UTC 사이에서 다르다. Q12로 올렸다.
- 범위에서 뺀 것:
  - 목록과 상세 화면의 표시(표, 열, 필터, 행 이동, 머리 제목과 배지, History 탭): MKT-001, MKT-007이 맡는다(기획 문서 "이번 범위에서 빼는 것").
  - 승인, 반려, 승인 후 값 반영 처리: APR-002가 맡는다. 이 스펙은 반영 뒤 화면 변화만 적는다(AC24).
  - 모달 틀(열기, 닫기, ✕, Esc, 바깥 클릭, 포커스), 토스트, 감사 기록 함수, 역할 선택: FND-001이 맡는다(공통 문서 3장 "스펙 사이의 경계").
  - Blocked가 LP Console 오퍼 게시에 주는 영향의 화면 처리: LPC-002, LPC-003이 맡는다.
  - 토글 값이 고객 앱 목록, 새 대출(Take), 새 공급에 주는 효과: 이 레포에는 고객 앱과 체인 호출이 없다(공통 문서 7장, CLAUDE.md "구조").
  - 오라클 Paused 동안 신규 차입 자동 차단 여부, Compliance Hold: 기획 문서에 "확인 필요"와 예외 정책으로만 있다. 이 스펙에 넣을지 Q8로 올렸다.
  - [+ Register market], Gates 탭, 검색 필터: MKT-003, MKT-004, MKT-001이 맡는다.
  - 실제 백엔드 저장과 체인 반영: 공통 문서 7장에 따라 이번 범위 밖이다.
- 사람 답변 점검: 없음(답변이 적힌 질문이 없다)

## 1. 목적

운영자가 Market List와 Market Detail에서 마켓의 New Borrow Blocked, Exposed 값을 바꿀 수 있게 한다. 위험을 줄이는 변경은 사유를 받고 바로 반영하고, 위험을 늘리는 변경은 승인 요청(`toggle_on`)으로 올린다.

## 2. 범위

### 포함

- Market List 행의 New Borrow Blocked, Exposed 토글 컨트롤(칸의 위치와 표는 MKT-001이 제공한다)
- Market Detail 머리의 Exposed, New Borrow Blocked 버튼(머리 영역은 MKT-007이 제공한다)
- 위험 감소 변경(New Borrow Blocked ON, Exposed OFF): 사유 모달, 즉시 반영, 감사 기록
- 위험 증가 변경(New Borrow Blocked OFF, Exposed ON): 사유 모달, 승인 요청 생성, 감사 기록
- 토글을 보이는 마켓 상태
- 승인 대기 중 잠금과 그 표시(목록 "Pending" 글자, Detail 배너), 동시 변경 거절
- 적용, 요청 생성, 승인 반영 뒤 토글과 머리 버튼의 표시

### 제외

- 0장 "범위에서 뺀 것"의 항목

### 선행 스펙이 제공하는 것

- FND-001: 화면 틀과 화면 주소(`markets`, `market`), 역할 선택과 `ROLES`, 모달 틀(열기, 닫기, ✕, Esc, 바깥 클릭, 포커스 이동), 토스트, 감사 기록 함수 `audit`, `esc()`.
- MKT-001: Market List 표와 New Borrow Blocked, Exposed 칸의 자리, 필터, 행을 누르면 Market Detail로 가는 이동. 이 스펙은 칸 안의 컨트롤, 그 잠금 표시, 칸 안 조작이 행 이동을 일으키지 않는 것을 정한다.
- MKT-007: Market Detail 머리와 두 버튼의 자리, 머리 배지(Exposed/Hidden, New borrow blocked), History 탭(감사 기록 중 `target`이 마켓 `id`인 것). 이 스펙은 버튼의 글자, 잠금, 누른 뒤 동작과 잠금 배너를 정한다.
- APR-002: `toggle_on` 요청의 승인과 반려, 승인 반영(`payload.kind` "mblk"면 `blocked` false, "mexp"면 `exposed` true), 요청 `status` 변경.

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | Market List에서 표시 상태가 Active인 마켓 행에만 두 토글 컨트롤을 보이고, Active가 아닌 행(Matured, Pending)은 `—`로 둔다 | [기획] 1단계 화면 MKT-01, mkt-market-list.md 프로토타입 `vMarkets` |
| R2 | 토글 컨트롤과 Detail 머리 버튼은 마켓의 현재 `blocked`, `exposed` 값을 나타낸다 | [기획] 화면 설명 D "Blocked · Exposed 토글", 1단계 화면 MKT-OV |
| R3 | 위험 감소 변경을 고르면 사유 코드와 메모를 받는 모달을 연다 | [기획] 프로토타입 `mToggle`, `reasonModal` |
| R4 | 위험 감소 변경은 확인하면 즉시 반영하고 감사 기록을 남긴다 | [기획] 공통 문서 5장, 프로토타입 `mToggle` |
| R5 | 위험 증가 변경을 고르면 재개 사유를 받는 모달을 연다 | [기획] 프로토타입 `mToggle` |
| R6 | 위험 증가 변경은 값을 바꾸지 않고 `toggle_on` 승인 요청을 만든다 | [기획] 공통 문서 5장, 6장, 프로토타입 `newReq` |
| R7 | APR-002의 승인 반영 뒤 토글과 버튼이 바뀐 값을 나타낸다 | [기획] 공통 문서 3장 "스펙 사이의 경계" |
| R8 | 같은 마켓에 승인 대기 요청이 있으면 그 마켓의 두 토글과 두 버튼을 위험 감소, 위험 증가 구분 없이 잠그고, 목록에는 "Pending" 글자, Detail에는 대기 요청 배너를 보인다 | [기획] 공통 문서 5장 "승인 대기 중인 요청이 있으면 … 잠긴다", 8장 `pendingFor`, mkt-market-list.md `vMarkets`, mkt-market-detail.md `vMarket` |
| R9 | 동시에 들어온 변경은 거절한다 | [기획] 공통 문서 5장 "동시에 들어온 변경은 거절한다" |
| R10 | Market Detail 머리 버튼은 Market List 토글과 같은 규칙으로 동작한다 | [기획] 이번 범위 "Market Detail 머리의 … 버튼 조작(같은 규칙)" |
| R11 | Market List의 토글 칸 안을 누르거나 키보드로 조작해도 행 이동(Market Detail로 가기)이 일어나지 않는다 | [기획] mkt-market-list.md `vMarkets` 토글 칸의 `event.stopPropagation()` |

## 4. 수용 기준 (AC)

용어

- 기준 시각: `SAMPLE.today`(공통 문서 7장 `today`). 공통 문서 8장 `dday`, `now`의 `TODAY`가 이 값이다.
- 표시 상태: 공통 문서 8장 `mStatus` 결과(기준 시각으로 판정).
- 마켓 이름: 공통 문서 8장 `mname` 결과(`<col> · <mat>`).
- 위험 감소 변경: `blocked`가 false일 때 New Borrow Blocked를 고르는 것, `exposed`가 true일 때 Exposed를 고르는 것.
- 위험 증가 변경: `blocked`가 true일 때 New Borrow Blocked를 고르는 것, `exposed`가 false일 때 Exposed를 고르는 것.
- 승인 대기 요청: `status`가 "In Review"이고 `target`이 마켓의 `id`와 같은 요청(공통 문서 8장 `pendingFor`).

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | 표시 상태가 Active인 마켓 | Market List를 그린다 | 그 행의 New Borrow Blocked 칸과 Exposed 칸에 토글 컨트롤이 하나씩 있다 | [기획] 1단계 화면 MKT-01 Active 행의 `[]` |
| AC2 | R1 | 표시 상태가 Matured 또는 Pending인 마켓 | Market List를 그린다 | 두 칸에 `—`가 있고 토글 컨트롤이 없다(승인 대기 요청이 있으면 AC25의 글자가 더해진다) | [기획] 1단계 화면 MKT-01 Matured 행, mkt-market-list.md `vMarkets` |
| AC3 | R2 | 토글 컨트롤이 있는 행 | Market List를 그린다 | New Borrow Blocked 토글은 `blocked`가 true일 때 켜짐, Exposed 토글은 `exposed`가 true일 때 켜짐이다. 켜짐과 꺼짐은 색 말고도 글자나 배지로 구분된다. 쓰는 글자와 접근성 이름은 Q9 답변으로 확정한다 | [기획] 화면 설명 D, [코드] CLAUDE.md 화면 규칙 "색만으로 상태를 구분하지 않고 글자나 배지를 함께 쓴다" |
| AC4 | R2, R10 | Market Detail 머리 | 화면을 그린다 | Exposed 버튼 글자는 `exposed`가 true면 "Exposed OFF", false면 "Exposed ON"이다. New Borrow Blocked 버튼 글자는 `blocked`가 false면 "New Borrow Blocked ON", true면 "New Borrow Blocked OFF"이다 | [기획] 1단계 화면 MKT-OV, 이번 범위 "[Exposed OFF / ON], [New Borrow Blocked ON / OFF]" |
| AC5 | R10 | 표시 상태가 Active인 마켓의 Detail 머리 | 버튼 하나를 누른다 | 같은 마켓의 같은 종류 토글을 Market List에서 눌렀을 때와 같은 모달이 열리고, 이후 동작(AC6~AC22)도 같다 | [기획] 이번 범위 "(같은 규칙)" |
| AC6 | R3 | `blocked`가 false | New Borrow Blocked 토글을 누른다 | 제목 "New Borrow Blocked ON"인 모달이 열린다. 경고 배너, 필수 선택 상자 "Reason code"(id `rcode`), 선택 입력 "Memo"(id `rmemo`, placeholder "Shown in the audit log"), 버튼 "Cancel"과 "Apply now"가 있다. 선택 상자의 항목은 `REASONS` 6개를 순서대로 보이고 첫 항목이 선택되어 있다 | [기획] 프로토타입 `reasonModal`, `mToggle` |
| AC7 | R3 | `exposed`가 true | Exposed 토글을 누른다 | 제목 "Exposed OFF"인 모달이 열린다. 나머지 구성은 AC6과 같다 | [기획] 프로토타입 `mToggle` |
| AC8 | R3 | AC6, AC7의 모달 | 모달을 연다 | 경고 배너 문구는 종류별로 마켓 이름을 넣은 고정 문구다(문구는 EX4, EX5) | [기획] 프로토타입 `mToggle` |
| AC9 | R4 | 위험 감소 모달 | "Apply now"를 누른다 | New Borrow Blocked는 `blocked`가 true로, Exposed는 `exposed`가 false로 바뀐다. 다른 필드와 다른 마켓은 바뀌지 않는다. 모달이 닫히고 "Applied now" 토스트가 뜬다 | [기획] 프로토타입 `mToggle` |
| AC10 | R4 | AC9 직후 | Market List와 Market Detail을 그린다 | 토글과 머리 버튼이 바뀐 값을 나타낸다(AC3, AC4 규칙). 모달이 닫힐 때 보고 있던 화면을 바로 다시 그리는지, 필터를 유지하는지는 Q11 답변으로 확정한다 | [기획] 화면 설명 D "위험 감소 즉시" |
| AC11 | R4 | 위험 감소 모달 | "Apply now"를 누른다 | 감사 기록 맨 앞에 한 건이 더해진다. `who`는 현재 역할의 `ROLES` name, `role`은 label, `action`은 "New Borrow Blocked ON" 또는 "Exposed OFF", `target`은 마켓 `id`, `reason`은 선택한 사유 코드이고 메모가 빈 문자열이 아니면 뒤에 " · " + 메모를 붙인다 | [기획] 프로토타입 `mToggle`, `reasonModal`, 공통 문서 8장 `audit` |
| AC12 | R4 | 위험 감소 모달 | "Apply now"를 누른다 | 승인 요청이 만들어지지 않는다(`requests`와 `seq.req` 그대로) | [기획] 공통 문서 5장 "사유를 입력하면 즉시 반영" |
| AC13 | R5 | 위험 증가 변경 | 토글을 누른다 | 제목이 "New Borrow Blocked OFF" 또는 "Exposed ON"인 모달이 열린다. 필수 글 입력 "Why it is safe to re-enable"(id `rs`) 하나와 버튼 "Cancel", "Submit for approval"이 있다 | [기획] 프로토타입 `mToggle` |
| AC14 | R6 | 위험 증가 모달, 앞뒤 공백을 지운 입력이 비어 있지 않다 | "Submit for approval"을 누른다 | `requests` 맨 앞에 한 건이 더해진다. `id`는 "REQ-L-" + `seq.req`를 10진 문자열로 바꿔 4자리보다 짧으면 앞을 0으로 채운 값(4자리 이상이면 그대로), `type` "toggle_on", `target` 마켓 `id`, `summary`는 마켓 이름 + " · " + 모달 제목 + " · " + 공백을 지운 입력, `payload`는 `{kind, id}`(`kind`는 New Borrow Blocked면 "mblk", Exposed면 "mexp"), `by` 현재 역할 키, `status` "In Review"이다. `seq.req`는 1 늘어난다 | [기획] 프로토타입 `mToggle`, 공통 문서 8장 `newReq`, 6장 요청 형식 |
| AC15 | R6 | AC14 | 요청을 만든다 | 마켓의 `blocked`, `exposed`는 바뀌지 않는다 | [기획] 공통 문서 5장 "승인 뒤 반영" |
| AC16 | R6 | AC14 | 요청을 만든다 | 감사 기록 맨 앞에 `action` "Request created · Re-enable", `target` 마켓 `id`, `reason` 요청 `summary`인 한 건이 더해진다. 모달이 닫히고 "<요청 id> created — waiting in Approvals › Lending" 토스트가 뜬다 | [기획] 공통 문서 8장 `newReq` |
| AC17 | R6 | 위험 증가 모달, 공백을 지운 입력이 비어 있다 | "Submit for approval"을 누른다 | "Enter a reason" 토스트가 뜨고 모달은 열린 채로 남는다. 요청, 감사 기록, `seq.req`, 마켓 값이 바뀌지 않는다 | [기획] 프로토타입 `mToggle` |
| AC18 | R8 | 마켓에 승인 대기 요청이 있다 | Market List와 Market Detail을 그린 뒤 그 마켓의 토글이나 머리 버튼을 누른다 | 위험 감소, 위험 증가 구분 없이 두 토글과 두 머리 버튼에 `disabled` 속성이 있다. Tab 키로 포커스가 가지 않고, 눌러도 모달이 열리지 않으며 아무것도 바뀌지 않는다 | [기획] 공통 문서 5장, mkt-market-list.md `vMarkets`, mkt-market-detail.md `vMarket`(`pd?"disabled":""`) |
| AC19 | R8 | 잠긴 마켓의 승인 대기 요청이 "Approved" 또는 "Rejected"가 되어 다른 승인 대기 요청이 없다 | 화면을 다시 그린다 | 그 마켓의 토글과 머리 버튼이 다시 동작한다 | [기획] 공통 문서 8장 `pendingFor` |
| AC20 | R8 | "In Review" 요청이 있지만 `target`이 마켓 `id`와 다르다 | 화면을 그린다 | 그 마켓은 잠기지 않는다 | [기획] 공통 문서 8장 `pendingFor` |
| AC21 | R9 | 모달을 연 뒤 확인 버튼을 누르기 전에 같은 마켓의 변경이 먼저 반영되었다 | "Apply now" 또는 "Submit for approval"을 누른다 | 마켓 값, 요청, 감사 기록을 바꾸지 않는다. "먼저 반영된 변경"의 판정 조건, 사용자에게 보일 안내, 이 조건을 테스트에서 만드는 방법은 Q6 답변으로 확정한다 | [기획] 공통 문서 5장 |
| AC22 | R3, R5 | 위험 감소 또는 위험 증가 모달 | "Cancel" 또는 "✕"를 누른다 | 모달이 닫히고 마켓 값, 요청, 감사 기록, `seq.req`가 바뀌지 않는다 | [기획] 프로토타입 `reasonModal`, `mToggle` |
| AC23 | R1, R10 | Market List와 Market Detail | 화면을 그린다 | 목록 토글의 id는 `mblk-<마켓 id>`, `mexp-<마켓 id>`이고 Detail 머리 버튼의 id는 `mblk-btn`, `mexp-btn`이다. 잠기지 않은 컨트롤은 모두 키보드로 누를 수 있다 | [추정] (고정 id 요구는 [코드] CLAUDE.md 화면 규칙) |
| AC24 | R7 | 이 스펙이 만든 `toggle_on` 요청을 APR-002가 승인 반영해 `blocked`가 false 또는 `exposed`가 true가 되고 요청 `status`가 "Approved"가 되었다 | Market List와 Market Detail을 그린다 | 토글과 머리 버튼이 바뀐 값을 나타내고(AC3, AC4 규칙), 다른 승인 대기 요청이 없으면 잠금과 AC25, AC26의 표시가 없다 | [기획] 공통 문서 3장 "스펙 사이의 경계", 5장 "승인 뒤 반영" |
| AC25 | R8 | 마켓에 승인 대기 요청이 있다 | Market List를 그린다 | 그 행의 New Borrow Blocked 칸에 토글(또는 `—`) 뒤에 글자 "Pending"이 있다. 표시 상태가 Active가 아니어도 붙는다. Exposed 칸에는 붙지 않는다 | [기획] mkt-market-list.md `vMarkets`(`pd?'<span class="pend">Pending</span>'`) |
| AC26 | R8 | 마켓에 승인 대기 요청이 있다 | Market Detail을 그린다 | 머리 아래, 탭 위에 경고 배너 "Pending " + 요청 `id` + " · " + 요청 `summary`가 있다. `summary`는 `esc()`를 거친다. 승인 대기 요청이 없으면 배너가 없다 | [기획] mkt-market-detail.md `vMarket`(`banner warn`), [코드] CLAUDE.md 화면 규칙 `esc()` |
| AC27 | R11 | Market List | 토글 칸 안(토글, `—`, "Pending" 글자, 잠긴 토글 포함)을 누르거나, 토글에 포커스를 두고 Enter 또는 Space를 누른다 | 화면 주소가 Market List 그대로이고 Market Detail로 가지 않는다. 잠기지 않은 토글이면 AC6, AC7, AC13의 모달만 열린다 | [기획] mkt-market-list.md `vMarkets` `<td onclick="event.stopPropagation()">` |

### 4.1 예시

예시 데이터 `web/data/sample.js` 초기값에서 시작한다. 기준 시각은 2026-11-17 08:00 UTC, 현재 역할은 `ops`다. 각 행은 따로 초기값에서 시작한다.

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | Market List, MKT-1031(`status` Active, `mat` 2026-10-31) | 표시 상태 Matured. New Borrow Blocked 칸과 Exposed 칸이 `—`, 토글 없음 | AC2 |
| EX2 | Market List, MKT-1120(`blocked` false, `exposed` true) | New Borrow Blocked 토글 꺼짐, Exposed 토글 켜짐 | AC1, AC3 |
| EX3 | Market List, MKT-0309B(`blocked` true, `exposed` true) | New Borrow Blocked 토글 켜짐, Exposed 토글 켜짐 | AC1, AC3 |
| EX4 | MKT-1120의 New Borrow Blocked 토글을 누른다 | 모달 제목 "New Borrow Blocked ON", 배너 "New borrows (takes) in ACRED · 2026-11-20 stop now, and LPs cannot post new offers here. Open LP offers, repayment and collateral stay as they are.", Reason code 선택값 "Protocol incident" | AC6, AC8 |
| EX5 | MKT-1120의 Exposed 토글을 누른다 | 모달 제목 "Exposed OFF", 배너 "ACRED · 2026-11-20 is removed from the customer app now. Existing positions can still repay, add or withdraw collateral." | AC7, AC8 |
| EX6 | EX4 모달에서 Reason code "Oracle issue", Memo "feed stale", "Apply now" | MKT-1120 `blocked` true, `exposed` true 그대로. 감사 기록 1건: who "Ops Lee", role "Ops · requester", action "New Borrow Blocked ON", target "MKT-1120", reason "Oracle issue · feed stale". 토스트 "Applied now". `requests` 1건 그대로, `seq.req` 13 | AC9, AC11, AC12 |
| EX7 | EX5 모달에서 Reason code 그대로, Memo 비움, "Apply now" | MKT-1120 `exposed` false. 감사 기록 reason "Protocol incident", action "Exposed OFF" | AC9, AC11 |
| EX8 | EX6 뒤 Market Detail(MKT-1120) | 머리 버튼 "Exposed OFF", "New Borrow Blocked OFF" | AC4, AC10 |
| EX9 | 초기값의 Market Detail(MKT-1120) | 머리 버튼 "Exposed OFF", "New Borrow Blocked ON" | AC4 |
| EX10 | MKT-0309B의 New Borrow Blocked 토글을 누르고 "NAV feed recovered" 입력 후 "Submit for approval" | 모달 제목 "New Borrow Blocked OFF". 새 요청: id "REQ-L-0013", type "toggle_on", target "MKT-0309B", summary "BUIDL · 2027-03-09 · New Borrow Blocked OFF · NAV feed recovered", payload `{kind: "mblk", id: "MKT-0309B"}`, by "ops", status "In Review". `seq.req` 14. MKT-0309B `blocked` true 그대로. 감사 기록 action "Request created · Re-enable", target "MKT-0309B". 토스트 "REQ-L-0013 created — waiting in Approvals › Lending" | AC13, AC14, AC15, AC16 |
| EX11 | EX7 뒤 MKT-1120의 Exposed 토글을 누르고 "  incident closed  " 입력 후 "Submit for approval" | 모달 제목 "Exposed ON". 새 요청 summary "ACRED · 2026-11-20 · Exposed ON · incident closed", payload `{kind: "mexp", id: "MKT-1120"}`. `exposed` false 그대로 | AC13, AC14, AC15 |
| EX12 | MKT-0309B 위험 증가 모달에서 "   "만 입력하고 "Submit for approval" | 토스트 "Enter a reason", 모달 열림, `requests` 1건, `seq.req` 13, 감사 기록 0건 | AC17 |
| EX13 | EX10 뒤 Market List와 MKT-0309B Detail | MKT-0309B의 두 토글과 두 머리 버튼에 `disabled`. 위험 감소인 Exposed 토글("Exposed OFF" 버튼)도 눌러도 모달이 열리지 않음. MKT-1120 등 다른 Active 마켓은 잠기지 않음 | AC18, AC20 |
| EX14 | 초기값(요청 REQ-L-0012, target "ACRED LTV steps", In Review) | 어느 마켓도 잠기지 않음 | AC20 |
| EX15 | EX4 모달에서 "Cancel" | MKT-1120 `blocked` false 그대로, 감사 기록 0건, `requests` 1건 | AC22 |
| EX16 | EX10 뒤 Market List와 MKT-0309B Detail | 목록 MKT-0309B 행의 New Borrow Blocked 칸에 "Pending", Exposed 칸에는 없음. Detail 배너 "Pending REQ-L-0013 · BUIDL · 2027-03-09 · New Borrow Blocked OFF · NAV feed recovered" | AC25, AC26 |
| EX17 | EX10 뒤 APR-002가 REQ-L-0013을 승인 반영(MKT-0309B `blocked` false, REQ-L-0013 `status` "Approved") | 목록 MKT-0309B New Borrow Blocked 토글 꺼짐, Exposed 토글 켜짐, `disabled` 없음, "Pending" 없음. Detail 머리 버튼 "Exposed OFF", "New Borrow Blocked ON", 배너 없음 | AC24 |
| EX18 | Market List에서 MKT-1120의 New Borrow Blocked 토글을 누른다 | 화면 주소는 Market List 그대로, 제목 "New Borrow Blocked ON" 모달이 열림 | AC27 |

## 5. 인터페이스·데이터 변경

백엔드 API, DB 스키마, 체인 호출은 없다(공통 문서 7장). 데이터는 `web/data/sample.js`의 필드를 그대로 쓰고 새 필드를 더하지 않는다.

읽고 바꾸는 마켓 필드(`SAMPLE.markets`)

| 필드 | 형식 | 이 스펙에서의 쓰임 |
|---|---|---|
| `id` | 문자열 | 요청 `target`, 감사 기록 `target`, `payload.id` |
| `col`, `mat` | 문자열 | 마켓 이름 |
| `status` | "Active", "Unregistered" | 표시 상태 판정 |
| `blocked` | boolean | 위험 감소 변경 때 true로 바꾼다 |
| `exposed` | boolean | 위험 감소 변경 때 false로 바꾼다 |

만드는 승인 요청(`SAMPLE.requests`, 공통 문서 6장 형식). APR-002가 이 형식을 읽어 승인 반영한다.

| 필드 | 값 |
|---|---|
| `id` | "REQ-L-" + `seq.req`(4자리보다 짧으면 앞을 0으로 채움, AC14) |
| `type` | "toggle_on" |
| `target` | 마켓 `id` |
| `summary` | `<col> · <mat> · <모달 제목> · <공백 지운 재개 사유>` |
| `payload.kind` | "mblk"(New Borrow Blocked OFF) 또는 "mexp"(Exposed ON) |
| `payload.id` | 마켓 `id` |
| `by` | 현재 역할 키 |
| `at` | 공통 문서 8장 `now()` |
| `status` | "In Review" |

남기는 감사 기록(`SAMPLE.audit`, 공통 문서 8장 `audit`, 함수는 FND-001이 제공한다)

| 경우 | `action` | `target` | `reason` |
|---|---|---|---|
| 위험 감소 New Borrow Blocked | "New Borrow Blocked ON" | 마켓 `id` | 사유 코드, 메모가 있으면 " · " + 메모 |
| 위험 감소 Exposed | "Exposed OFF" | 마켓 `id` | 위와 같음 |
| 위험 증가 요청 생성 | "Request created · Re-enable" | 마켓 `id` | 요청 `summary` |

화면 컨트롤 id

| 컨트롤 | id | 근거 |
|---|---|---|
| Reason code 선택 상자 | `rcode` | [기획] 프로토타입 |
| Memo 입력 | `rmemo` | [기획] 프로토타입 |
| 재개 사유 입력 | `rs` | [기획] 프로토타입 |
| 목록 토글 | `mblk-<마켓 id>`, `mexp-<마켓 id>` | [추정] |
| Detail 머리 버튼 | `mblk-btn`, `mexp-btn` | [추정] |

### 5.1 입력 계약

- 보장하는 곳: Q1 답변으로 확정한다. 마켓과 요청 데이터(`SAMPLE.markets`, `SAMPLE.requests`)의 형식을 누가 보장하는지 기획 문서와 기존 코드로 정할 수 없다.
- 사용자 입력은 이 기능이 처리한다: 재개 사유는 앞뒤 공백을 지운 값이 비면 받지 않는다(AC17). Reason code는 `REASONS` 중에서만 고른다. Memo는 비어 있어도 된다.
- 실제로 들어올 수 있는 형식 이탈: 빈 Memo, 공백만 있는 재개 사유.

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 |
|---|---|
| 재개 사유가 비었거나 공백만 있다 | AC17. [기획] 프로토타입 `mToggle` |
| Memo가 비었다 | 감사 기록 reason이 사유 코드만이다(EX7). [기획] 프로토타입 `reasonModal` |
| 같은 마켓에 위험 증가 요청을 두 번 올리려 한다(중복 요청) | 첫 요청이 만들어지면 그 마켓이 잠기므로 두 번째 모달이 열리지 않는다(AC18). [기획] 공통 문서 5장 |
| "Apply now" 또는 "Submit for approval"을 빠르게 두 번 누른다 | Q6 |
| 잠긴 토글이 있는 칸이나 `—` 칸을 누른다 | 모달이 열리지 않고 행 이동도 없다(AC18, AC27). [기획] mkt-market-list.md `vMarkets` |
| 위험 감소 변경을 적용한 직후 같은 토글을 다시 누른다 | 값이 바뀌었으므로 위험 증가 모달이 열린다(AC13). [기획] 프로토타입 `mToggle` |
| 모달을 연 사이에 같은 마켓 값이 바뀌었거나 승인 대기 요청이 생겼다(동시 변경) | AC21. 판정 조건과 안내는 Q6. [기획] 공통 문서 5장 |
| 만기일 당일 마켓 | `dday`는 (만기일 00:00 UTC − 기준 시각)을 일 단위로 `Math.round`한 값이고 0보다 작을 때만 Matured다. 그래서 기준 시각이 만기일 12:00:00 UTC 이하이면 Active로 토글을 보이고 조작할 수 있고, 그보다 늦으면 Matured로 `—`다(AC1, AC2). [기획] 공통 문서 8장 `dday`, `mStatus`. 이 경계를 유지할지는 Q12 |
| 표시 상태가 Pending인 마켓의 목록 행 | 두 칸 `—`(AC2). 그 마켓의 `mkt_register` 요청(`target`이 마켓 `id`)이 승인 대기 중이므로 New Borrow Blocked 칸에 "Pending"(AC25). [기획] mkt-market-list.md `vMarkets`, mkt-register-market.md `newReq('mkt_register', <마켓 id>, …)` |
| 표시 상태가 Matured인데 승인 대기 요청이 있는 마켓의 목록 행 | 두 칸 `—`, New Borrow Blocked 칸에 "Pending"(AC2, AC25). [기획] mkt-market-list.md `vMarkets` |
| Matured, Pending, Unregistered 마켓의 Detail 머리 버튼 | Q2 |
| 권한 없는 역할이 토글을 누른다 | Q3 |
| 승인 대기 중인 마켓에서 위험 감소 변경을 하려 한다 | 위험 증가와 같이 잠긴다(AC18, EX13). [기획] 공통 문서 5장, mkt-market-list.md `vMarkets`, mkt-market-detail.md `vMarket` |
| 오라클 Paused 마켓(예시 데이터 tAAPL) | 토글을 보이고 다른 Active 마켓과 같은 규칙으로 조작한다. [기획] 1단계 화면 MKT-01 tAAPL 행 `[]`. Paused 동안 자동 차단 여부는 Q8 |
| Memo나 재개 사유가 매우 길거나 줄바꿈이 있다 | Q10 |
| 적용 뒤 새로 고침한다 | Q11 |
| 외부 호출 실패 | 이 레포에는 백엔드, 체인 호출이 없어 해당하지 않는다. [기획] 공통 문서 7장 |
| APR-002가 요청을 반려한다 | 마켓 값은 그대로이고 잠금이 풀린다(AC19). [기획] 공통 문서 5장, 8장 `pendingFor` |
| APR-002가 요청을 승인한다 | APR-002의 승인 반영 뒤 `kind` "mblk"면 `blocked` false, "mexp"면 `exposed` true를 토글과 머리 버튼이 나타낸다(AC24, EX17). [기획] 공통 문서 3장, 5장 |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 입력 계약: 마켓과 요청 데이터(`SAMPLE.markets`, `SAMPLE.requests`, 향후 백엔드 응답)의 형식을 누가 보장하는가? (가) 앞단(데이터 모듈 또는 향후 API 응답 검증)이 보장하고 이 스펙은 형식이 맞는 데이터만 받는다 (나) 이 기능이 처리한다(예: `blocked`나 `exposed`가 boolean이 아니거나 Detail의 마켓 id가 데이터에 없으면 토글과 버튼을 그리지 않는다). (나)이면 다음 각각의 처리도 정해야 한다: `mat`이 날짜가 아님(`dday`가 NaN이 되어 `mStatus`가 Active를 돌려준다), 마켓 `id` 중복이나 HTML id로 쓸 수 없는 문자(AC23), `seq.req`가 없거나 음수이거나 숫자가 아니거나 만들 id가 기존 요청 id와 겹침, 현재 역할 키가 `ROLES`에 없음(감사 기록 `who`가 빈다), `REASONS`가 빈 배열. 답에 따라 형식 이탈 질문이 필요 없어진다 — D2에서 정한 부분((가)면 전체): (가) 앞단이 보장한다. 형식 검증 위치는 web/data/ 모듈 경계(나중에 백엔드 응답 스키마 검증)로 하고, 화면은 형식이 맞는 입력만 받는다. 화면 스펙에서 형식 이탈 처리는 범위 밖이다. | 남은 부분 없음: D2 (가)로 전체가 정해졌다. 나열한 형식 이탈은 이 스펙에서 다루지 않는다. (테스트 판단: Claude) |
| Q2 | Market Detail 머리의 Exposed, New Borrow Blocked 버튼을 어떤 표시 상태에서 보이는가? 목록은 Active 행에만 토글을 그리지만(MKT-001 `vMarkets`), MKT-007 `vMarket`은 상태와 관계없이 두 버튼을 그려 Matured 마켓을 Detail에서만 조작할 수 있다. 이 스펙의 기획 문서는 "같은 규칙"이라고 한다. (가) 목록과 같이 Active에서만 보인다 (나) 모든 상태에서 보이고 조작한다 (다) 보이되 Active가 아니면 비활성. 화면 주소로 직접 연 Pending, Unregistered 마켓의 Detail(목록 행 이동으로는 가지 않는다)도 같은 답을 따르는지 함께 정해 달라 | (다) 보이되 Active가 아니면 비활성으로 둔다. (공통 결정 D58, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q3 | 토글과 머리 버튼을 조작할 수 있는 역할은 무엇인가? 프로토타입 `mToggle`은 역할을 검사하지 않고, 1단계 화면은 `ops`로 그렸다. `appr`, `co`가 조작할 수 있는지(위험 감소만 허용하는 선택지 포함), 조작할 수 없으면 컨트롤을 숨기는지 비활성으로 보이는지 정해 달라. `appr`가 `toggle_on`을 올리면 공통 문서 4장에 따라 다른 승인자가 필요하다. 권한 없는 역할이 잠긴 마켓이나 Matured 마켓을 볼 때 권한 표시, 잠금 표시(AC18, AC25, AC26), `—` 중 무엇이 앞서는지도 정해 달라 — D8에서 정한 부분(권한 부분): (가) 모든 Admin 역할(ops, appr, co)에 허용한다(프로토타입). — D10에서 정한 부분(권한 및 잠금 및 — 표시의 우선 부분): 한 순서로 판정하고 첫 사유만 보인다: 권한 → 대상 상태 → 잠금 → 동시 변경 → 입력 검사. | 남은 부분 없음: D8에 따라 ops, appr, co 모두 위험 감소와 위험 증가를 같은 방식으로 조작하므로 숨김·비활성 처리는 없다. 표시는 D10 순서대로 대상 상태("—", D58 비활성)가 잠금(Pending)보다 앞선다. (테스트 판단: Claude) |
| Q6 | 동시 변경 거절의 판정 조건과 안내: 모달을 연 시점과 확인 시점 사이에 (가) 같은 필드 값이 바뀌었을 때 (나) 같은 마켓에 승인 대기 요청이 생겼을 때 (다) 같은 마켓의 다른 필드가 바뀌었을 때 중 무엇을 거절하는가? 거절 때 보일 문구와 모달을 닫는지 정해 달라. 함께 정할 것: 이 레포는 데이터가 화면 메모리에만 있고 모달이 열린 동안 다른 조작이 없어 화면 조작으로는 이 조건이 생기지 않는다. 테스트가 모달을 연 뒤 데이터를 직접 바꿔 재현하는지, 향후 백엔드 응답(버전 비교) 기준으로만 정하는지. 재개 사유가 비었으면서 동시 변경도 있을 때 "Enter a reason"과 거절 안내 중 무엇을 먼저 보이는지. "Apply now"나 "Submit for approval"을 빠르게 두 번 눌렀을 때 요청이나 감사 기록이 두 건 생기지 않고, 위험 감소의 두 번째 클릭이 위험 증가로 바뀌지 않는지 — D10에서 정한 부분(사유 없음과 거절 안내의 순서): 한 순서로 판정하고 첫 사유만 보인다: 권한 → 대상 상태 → 잠금 → 동시 변경 → 입력 검사. — D12에서 정한 부분(판정 조건 및 안내 및 재현 방법 부분): (a) 실행 순간 상태·잠금·대상 존재를 다시 확인하고 어긋나면 바꾸지 않고 모달을 닫은 뒤 토스트 "Changed by another action. Try again."을 보인다. 기록하는 값은 실행 시점 값이다. 테스트는 데이터를 직접 바꿔 재현한다. — D13에서 정한 부분(두 번 누름 부분): (a)+(b) 첫 누름에서 버튼을 비활성으로 두고 모달을 닫아 한 번만 반영한다. 요청은 한 건, seq.req는 1만 증가한다. | (가)+(나)를 거절한다. 확인 시점에 그 필드 값이 모달을 연 때와 다르거나 같은 마켓에 승인 대기 요청이 생겼으면 D12대로 처리하고, 다른 필드만 바뀐 경우(다)는 거절하지 않는다. (테스트 판단: Claude) |
| Q7 | 위험 증가 요청(Re-enable)도 사유 목록(`REASONS`)에서 사유 코드를 받아야 하는가? 공통 문서 5장은 토글 규칙 전체에 "사유 목록 … 사유와 함께 메모를 받는다"고 적었지만, 프로토타입 위험 증가 모달은 "Why it is safe to re-enable" 글 입력 하나만 받는다. 현재 AC13, AC14는 프로토타입대로 적었다. 사유 코드를 받으면 모달 구성, `summary` 형식, 감사 기록 `reason`, EX10~EX12가 바뀐다 | 받지 않는다. 사유 코드 선택은 1단계 화면에 없으므로(D1) 프로토타입대로 "Why it is safe to re-enable" 글 입력 하나만 받고 AC13, AC14를 그대로 둔다. (테스트 판단: Claude) |
| Q8 | 기획 문서 "정책 · 확인 필요"의 두 항목을 이 스펙에 넣는가? (1) "[확인 필요] 피드 Paused 동안 … 신규 차입 차단 여부": 차단한다면 Paused 동안 `blocked`를 자동으로 true로 바꾸는지(감사 기록과 사유 포함), Paused가 끝나면 자동으로 풀리는지 아니면 `toggle_on` 승인을 거쳐야 하는지, 아니면 이 스펙 밖의 기능인지. (2) Compliance Hold(AML 적중 시 상환 외 동작 차단): 마켓 토글과 다른 기능으로 보고 범위에서 빼도 되는지 — D3에서 정한 부분((1) [확인 필요] 피드 Paused 동안 신규 차입 차단): (가) 결정 전까지 현재 예시 데이터·프로토타입 값과 문구로 1단계를 개발한다. | (1) D3에 따라 Paused로 `blocked`를 자동으로 바꾸지 않고 저장 값과 수동 토글만 둔다. (2) Compliance Hold는 마켓 토글과 다른 기능으로 보고 이 스펙 범위에서 뺀다. (테스트 판단: Claude) |
| Q9 | 목록 토글의 켜짐과 꺼짐을 어떤 글자나 배지로 보이고, 접근성 이름은 무엇인가? 프로토타입은 글자 없는 `<button class="sw on">`이고 1단계 화면의 칸은 `[]`다. CLAUDE.md 화면 규칙은 색만으로 상태를 구분하지 말라고 한다. 예: (가) 토글 안이나 옆에 "On"/"Off" 글자 (나) `role="switch"` + `aria-checked`와 보이는 글자 함께. 접근성 이름 예: "New Borrow Blocked, ACRED · 2026-11-20" | (가)+(나) 토글은 role="switch"와 aria-checked에 보이는 글자 On/Off를 더한다. 보기 선택 버튼·칩은 aria-pressed를 쓴다. 선택된 칩을 다시 눌러도 선택을 유지한다. (공통 결정 D18, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q10 | Memo와 재개 사유의 최대 길이는? 넘으면 거절하는지 자르는지. 재개 사유의 줄바꿈을 `summary`에 그대로 넣는지 공백으로 바꾸는지. 긴 값이 모달, 감사 기록, Approvals 요약에서 넘칠 때의 표시는 어떻게 하는지 — D9에서 정한 부분(길이 및 줄바꿈 부분): 상한 500자(JS length), 입력 칸 maxlength로 더 입력하지 못하게 막는다. 줄바꿈은 공백 하나로 바꿔 저장한다. — D28에서 정한 부분(긴 값 표시 부분): (가) 말줄임으로 보이고 title 속성으로 전체 값을 보인다. 표는 .table-wrap 규칙으로 충분하다. 메뉴 숫자는 99+로 줄인다. | 남은 부분 없음: D9(500자 maxlength, 줄바꿈은 공백 하나로 저장)와 D28(말줄임과 title 속성)로 정해졌다. (테스트 판단: Claude) |
| Q11 | 적용(AC9)이나 요청 생성(AC14) 뒤 모달이 닫힐 때 보고 있던 화면(Market List 또는 Market Detail)을 바로 다시 그려 바뀐 값과 잠금을 보이는가? Market List의 필터를 유지하는가? 예: 필터 Exposed가 "On"일 때 Exposed OFF를 적용하면 그 행이 바로 목록에서 사라진다. 또 예시 데이터는 모듈 상수라 새로 고침하면 초기값으로 돌아가는데, 이것이 이번 범위의 동작인가(아니면 브라우저 저장소에 유지하는가) — D7에서 정한 부분(새로 고침 부분): (가) 메모리에만 둔다(새로 고침하면 예시 데이터 초기값). 열린 모달은 새로 고침·화면 주소 변경 때 닫는다. — D53에서 정한 부분(다시 그리기와 필터 유지 부분): (가) 반영 직후 다시 그려 필터를 적용한다. 다시 그린 뒤 검색어와 선택값은 유지한다. | 남은 부분 없음: D53에 따라 보고 있던 화면(Market List 또는 Market Detail)을 바로 다시 그리고 필터를 유지하므로 예시처럼 그 행이 바로 사라지는 것이 맞다. 새로 고침하면 초기값으로 돌아가는 것이 이번 범위의 동작이다(D7). (테스트 판단: Claude) |
| Q12 | 만기일 당일의 토글 표시 경계: 공통 문서 8장 `mStatus`는 `dday`를 `Math.round`로 구해 만기일 12:00:00 UTC까지 Active로 보고 토글을 보인다. 그러나 온체인 만기는 "00:00 UTC"이고 정책은 "만기 전" 노출이다. (가) `mStatus` 그대로(만기일 12:00 UTC까지 토글 보임) (나) 만기일 00:00 UTC부터 Matured로 보고 토글을 숨김. (나)면 MKT-001의 상태 표시와도 맞춰야 한다 | (나) 기준 시각이 만기일 00:00 UTC 이상이면 만기 경과로 본다. 만기일 당일 D-day 표시는 D-0이다. 기준 시간대는 UTC다. (공통 결정 D30, 테스트 판단: Claude, 루피 위임 2026-12-16) |
