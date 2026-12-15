# MKT-002: Markets › Market 토글 — New Borrow Blocked · Exposed

- 상태: 초안
- 기획 문서: docs/planning/mkt-market-toggles.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 10개, AC 23개, 예시 15행, 미결 질문 7개
- 추정 항목: AC23(토글 컨트롤과 Detail 머리 버튼의 고정 id 이름)
- 기획 문서 안에서 서로 다른 곳:
  - 공통 문서 5장은 "승인 대기 중 잠금"과 "동시 변경 거절"을 정하지만, 프로토타입 `mToggle()`에는 두 검사가 없다. 기획 문서의 우선순위 규칙(본문 우선)에 따라 공통 문서 규칙을 AC18~AC21에 적고, 잠금의 범위와 표시, 거절 조건은 Q4, Q5, Q6으로 올렸다.
  - 공통 문서 5장은 사유 목록과 메모를 토글 규칙 전체에 붙여 적었지만, 프로토타입의 위험 증가 모달은 사유 코드 없이 "Why it is safe to re-enable" 글 입력 하나만 받는다. AC13, AC14는 프로토타입대로 적고 Q7로 확인을 올렸다.
- 범위에서 뺀 것:
  - 목록과 상세 화면의 표시(표, 열, 필터, 머리 제목과 배지): MKT-001, MKT-007이 맡는다(기획 문서 "이번 범위에서 빼는 것").
  - 승인, 반려, 승인 후 값 반영 처리: APR-002가 맡는다. 이 스펙은 반영 뒤 화면 변화만 적는다(AC17).
  - Blocked가 LP Console 오퍼 게시에 주는 영향의 화면 처리: LPC-002, LPC-003이 맡는다.
  - 오라클 Paused 동안 신규 차입 자동 차단 여부, Compliance Hold: 기획 문서에 "확인 필요"와 예외 정책으로만 있고 수동 토글과 다른 기능이다.
  - [+ Register market], Gates 탭, 검색 필터: MKT-003, MKT-004, MKT-001이 맡는다.
  - 실제 백엔드 저장과 체인 반영: 공통 문서 7장에 따라 이번 범위 밖이다.

## 1. 목적

운영자가 Market List와 Market Detail에서 마켓의 New Borrow Blocked, Exposed 값을 바꿀 수 있게 한다. 위험을 줄이는 변경은 사유를 받고 바로 반영하고, 위험을 늘리는 변경은 승인 요청(`toggle_on`)으로 올린다.

## 2. 범위

### 포함

- Market List 행의 New Borrow Blocked, Exposed 토글 컨트롤(칸의 위치와 표는 MKT-001이 제공한다)
- Market Detail 머리의 Exposed, New Borrow Blocked 버튼(머리 영역은 MKT-007이 제공한다)
- 위험 감소 변경(New Borrow Blocked ON, Exposed OFF): 사유 모달, 즉시 반영, 감사 기록
- 위험 증가 변경(New Borrow Blocked OFF, Exposed ON): 사유 모달, 승인 요청 생성, 감사 기록
- 토글을 보이는 마켓 상태
- 승인 대기 중 잠금, 동시 변경 거절

### 제외

- 0장 "범위에서 뺀 것"의 항목

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | Market List에서 표시 상태가 Active인 마켓 행에만 두 토글 컨트롤을 보이고, Matured 행은 `—`로 둔다 | [기획] 1단계 화면 MKT-01 |
| R2 | 토글 컨트롤과 Detail 머리 버튼은 마켓의 현재 `blocked`, `exposed` 값을 나타낸다 | [기획] 화면 설명 D "Blocked · Exposed 토글", 1단계 화면 MKT-OV |
| R3 | 위험 감소 변경을 고르면 사유 코드와 메모를 받는 모달을 연다 | [기획] 프로토타입 `mToggle`, `reasonModal` |
| R4 | 위험 감소 변경은 확인하면 즉시 반영하고 감사 기록을 남긴다 | [기획] 공통 문서 5장, 프로토타입 `mToggle` |
| R5 | 위험 증가 변경을 고르면 재개 사유를 받는 모달을 연다 | [기획] 프로토타입 `mToggle` |
| R6 | 위험 증가 변경은 값을 바꾸지 않고 `toggle_on` 승인 요청을 만든다 | [기획] 공통 문서 5장, 6장, 프로토타입 `newReq` |
| R7 | APR-002의 승인 반영 뒤 토글과 버튼이 바뀐 값을 나타낸다 | [기획] 공통 문서 3장 "스펙 사이의 경계" |
| R8 | 같은 마켓에 승인 대기 요청이 있으면 그 마켓의 토글과 버튼을 잠근다 | [기획] 공통 문서 5장 "승인 대기 중인 요청이 있으면 … 잠긴다", `pendingFor` |
| R9 | 동시에 들어온 변경은 거절한다 | [기획] 공통 문서 5장 "동시에 들어온 변경은 거절한다" |
| R10 | Market Detail 머리 버튼은 Market List 토글과 같은 규칙으로 동작한다 | [기획] 이번 범위 "Market Detail 머리의 … 버튼 조작(같은 규칙)" |

## 4. 수용 기준 (AC)

용어

- 표시 상태: 공통 문서 8장 `mStatus` 결과.
- 마켓 이름: 공통 문서 8장 `mname` 결과(`<col> · <mat>`).
- 위험 감소 변경: `blocked`가 false일 때 New Borrow Blocked를 고르는 것, `exposed`가 true일 때 Exposed를 고르는 것.
- 위험 증가 변경: `blocked`가 true일 때 New Borrow Blocked를 고르는 것, `exposed`가 false일 때 Exposed를 고르는 것.
- 승인 대기 요청: `status`가 "In Review"이고 `target`이 마켓의 `id`와 같은 요청(공통 문서 8장 `pendingFor`).

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | 표시 상태가 Active인 마켓 | Market List를 그린다 | 그 행의 New Borrow Blocked 칸과 Exposed 칸에 토글 컨트롤이 하나씩 있다 | [기획] 1단계 화면 MKT-01 Active 행의 `[]` |
| AC2 | R1 | 표시 상태가 Matured인 마켓 | Market List를 그린다 | 두 칸에 `—`만 있고 토글 컨트롤이 없다 | [기획] 1단계 화면 MKT-01 Matured 행 |
| AC3 | R2 | 토글 컨트롤이 있는 행 | Market List를 그린다 | New Borrow Blocked 토글은 `blocked`가 true일 때 켜짐, Exposed 토글은 `exposed`가 true일 때 켜짐이다. 켜짐과 꺼짐은 색 말고도 글자나 상태 속성으로 구분된다 | [기획] 화면 설명 D, [코드] CLAUDE.md 화면 규칙 "색만으로 상태를 구분하지 않고" |
| AC4 | R2, R10 | Market Detail 머리 | 화면을 그린다 | Exposed 버튼 글자는 `exposed`가 true면 "Exposed OFF", false면 "Exposed ON"이다. New Borrow Blocked 버튼 글자는 `blocked`가 false면 "New Borrow Blocked ON", true면 "New Borrow Blocked OFF"이다 | [기획] 1단계 화면 MKT-OV, 이번 범위 "[Exposed OFF / ON], [New Borrow Blocked ON / OFF]" |
| AC5 | R10 | 표시 상태가 Active인 마켓의 Detail 머리 | 버튼 하나를 누른다 | 같은 마켓의 같은 종류 토글을 Market List에서 눌렀을 때와 같은 모달이 열리고, 이후 동작(AC6~AC22)도 같다 | [기획] 이번 범위 "(같은 규칙)" |
| AC6 | R3 | `blocked`가 false | New Borrow Blocked 토글을 누른다 | 제목 "New Borrow Blocked ON"인 모달이 열린다. 경고 배너, 필수 선택 상자 "Reason code"(id `rcode`), 선택 입력 "Memo"(id `rmemo`, placeholder "Shown in the audit log"), 버튼 "Cancel"과 "Apply now"가 있다. 선택 상자의 항목은 `REASONS` 6개를 순서대로 보이고 첫 항목이 선택되어 있다 | [기획] 프로토타입 `reasonModal`, `mToggle` |
| AC7 | R3 | `exposed`가 true | Exposed 토글을 누른다 | 제목 "Exposed OFF"인 모달이 열린다. 나머지 구성은 AC6과 같다 | [기획] 프로토타입 `mToggle` |
| AC8 | R3 | AC6, AC7의 모달 | 모달을 연다 | 경고 배너 문구는 종류별로 마켓 이름을 넣은 고정 문구다(문구는 EX4, EX5) | [기획] 프로토타입 `mToggle` |
| AC9 | R4 | 위험 감소 모달 | "Apply now"를 누른다 | New Borrow Blocked는 `blocked`가 true로, Exposed는 `exposed`가 false로 바뀐다. 다른 필드와 다른 마켓은 바뀌지 않는다. 모달이 닫히고 "Applied now" 토스트가 뜬다 | [기획] 프로토타입 `mToggle` |
| AC10 | R4 | AC9 직후 | Market List와 Market Detail을 그린다 | 토글과 머리 버튼이 바뀐 값을 나타낸다(AC3, AC4 규칙) | [기획] 화면 설명 D "위험 감소 즉시" |
| AC11 | R4 | 위험 감소 모달 | "Apply now"를 누른다 | 감사 기록 맨 앞에 한 건이 더해진다. `who`는 현재 역할의 `ROLES` name, `role`은 label, `action`은 "New Borrow Blocked ON" 또는 "Exposed OFF", `target`은 마켓 `id`, `reason`은 선택한 사유 코드이고 메모가 빈 문자열이 아니면 뒤에 " · " + 메모를 붙인다 | [기획] 프로토타입 `mToggle`, `reasonModal`, 공통 문서 8장 `audit` |
| AC12 | R4 | 위험 감소 모달 | "Apply now"를 누른다 | 승인 요청이 만들어지지 않는다(`requests`와 `seq.req` 그대로) | [기획] 공통 문서 5장 "사유를 입력하면 즉시 반영" |
| AC13 | R5 | 위험 증가 변경 | 토글을 누른다 | 제목이 "New Borrow Blocked OFF" 또는 "Exposed ON"인 모달이 열린다. 필수 글 입력 "Why it is safe to re-enable"(id `rs`) 하나와 버튼 "Cancel", "Submit for approval"이 있다 | [기획] 프로토타입 `mToggle` |
| AC14 | R6 | 위험 증가 모달, 앞뒤 공백을 지운 입력이 비어 있지 않다 | "Submit for approval"을 누른다 | `requests` 맨 앞에 한 건이 더해진다. `id`는 "REQ-L-" + `seq.req`를 4자리로 0 채움, `type` "toggle_on", `target` 마켓 `id`, `summary`는 마켓 이름 + " · " + 모달 제목 + " · " + 공백을 지운 입력, `payload`는 `{kind, id}`(`kind`는 New Borrow Blocked면 "mblk", Exposed면 "mexp"), `by` 현재 역할 키, `status` "In Review"이다. `seq.req`는 1 늘어난다 | [기획] 프로토타입 `mToggle`, 공통 문서 8장 `newReq`, 6장 요청 형식 |
| AC15 | R6 | AC14 | 요청을 만든다 | 마켓의 `blocked`, `exposed`는 바뀌지 않는다 | [기획] 공통 문서 5장 "승인 뒤 반영" |
| AC16 | R6 | AC14 | 요청을 만든다 | 감사 기록 맨 앞에 `action` "Request created · Re-enable", `target` 마켓 `id`, `reason` 요청 `summary`인 한 건이 더해진다. 모달이 닫히고 "<요청 id> created — waiting in Approvals › Lending" 토스트가 뜬다 | [기획] 공통 문서 8장 `newReq` |
| AC17 | R6 | 위험 증가 모달, 공백을 지운 입력이 비어 있다 | "Submit for approval"을 누른다 | "Enter a reason" 토스트가 뜨고 모달은 열린 채로 남는다. 요청, 감사 기록, `seq.req`, 마켓 값이 바뀌지 않는다 | [기획] 프로토타입 `mToggle` |
| AC18 | R8 | 마켓에 승인 대기 요청이 있다 | Market List와 Market Detail을 그린 뒤 그 마켓의 토글이나 머리 버튼을 누른다 | 두 토글과 두 머리 버튼이 잠겨 있다. 눌러도 모달이 열리지 않고 아무것도 바뀌지 않는다. 잠금을 어떻게 보이는지는 Q4 답변으로 확정한다 | [기획] 공통 문서 5장 |
| AC19 | R8 | 잠긴 마켓의 승인 대기 요청이 "Approved" 또는 "Rejected"가 되어 다른 승인 대기 요청이 없다 | 화면을 다시 그린다 | 그 마켓의 토글과 머리 버튼이 다시 동작한다 | [기획] 공통 문서 8장 `pendingFor` |
| AC20 | R8 | "In Review" 요청이 있지만 `target`이 마켓 `id`와 다르다 | 화면을 그린다 | 그 마켓은 잠기지 않는다 | [기획] 공통 문서 8장 `pendingFor` |
| AC21 | R9 | 모달을 연 뒤 확인 버튼을 누르기 전에 같은 마켓의 변경이 먼저 반영되었다 | "Apply now" 또는 "Submit for approval"을 누른다 | 마켓 값, 요청, 감사 기록을 바꾸지 않는다. "먼저 반영된 변경"의 판정 조건과 사용자에게 보일 안내는 Q6 답변으로 확정한다 | [기획] 공통 문서 5장 |
| AC22 | R3, R5 | 위험 감소 또는 위험 증가 모달 | "Cancel" 또는 "✕"를 누른다 | 모달이 닫히고 마켓 값, 요청, 감사 기록, `seq.req`가 바뀌지 않는다 | [기획] 프로토타입 `reasonModal`, `mToggle` |
| AC23 | R1, R10 | Market List와 Market Detail | 화면을 그린다 | 목록 토글의 id는 `mblk-<마켓 id>`, `mexp-<마켓 id>`이고 Detail 머리 버튼의 id는 `mblk-btn`, `mexp-btn`이다. 모두 키보드로 누를 수 있다 | [추정] (고정 id 요구는 [코드] CLAUDE.md 화면 규칙) |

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
| EX13 | EX10 뒤 Market List와 MKT-0309B Detail | MKT-0309B의 두 토글과 두 머리 버튼이 잠김. MKT-1120 등 다른 Active 마켓은 잠기지 않음 | AC18, AC20 |
| EX14 | 초기값(요청 REQ-L-0012, target "ACRED LTV steps", In Review) | 어느 마켓도 잠기지 않음 | AC20 |
| EX15 | EX4 모달에서 "Cancel" | MKT-1120 `blocked` false 그대로, 감사 기록 0건, `requests` 1건 | AC22 |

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
| `id` | "REQ-L-" + `seq.req` 4자리 0 채움 |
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
| 위험 감소 변경을 적용한 직후 같은 토글을 다시 누른다 | 값이 바뀌었으므로 위험 증가 모달이 열린다(AC13). [기획] 프로토타입 `mToggle` |
| 모달을 연 사이에 같은 마켓 값이 바뀌었거나 승인 대기 요청이 생겼다(동시 변경) | AC21. 판정 조건과 안내는 Q6. [기획] 공통 문서 5장 |
| 만기일 당일(D-0) 마켓 | `mStatus`가 Active이므로 토글을 보이고 조작할 수 있다. [기획] 공통 문서 8장 `mStatus`(`dday < 0`일 때만 Matured) |
| 표시 상태가 Pending인 마켓, Matured 마켓의 Detail 머리 | Q2 |
| 권한 없는 역할이 토글을 누른다 | Q3 |
| 승인 대기 중인 마켓에서 위험 감소 변경을 하려 한다 | AC18대로 잠긴다. 의도 확인은 Q5. [기획] 공통 문서 5장 |
| 외부 호출 실패 | 이 레포에는 백엔드, 체인 호출이 없어 해당하지 않는다. [기획] 공통 문서 7장 |
| APR-002가 요청을 반려한다 | 마켓 값은 그대로이고 잠금이 풀린다(AC19). [기획] 공통 문서 5장, 8장 `pendingFor` |
| APR-002가 요청을 승인한다 | APR-002의 승인 반영 뒤 `kind` "mblk"면 `blocked` false, "mexp"면 `exposed` true를 토글과 머리 버튼이 나타낸다(AC3, AC4 규칙). [기획] 공통 문서 3장, 5장 |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 입력 계약: 마켓과 요청 데이터(`SAMPLE.markets`, `SAMPLE.requests`, 향후 백엔드 응답)의 형식을 누가 보장하는가? (가) 앞단(데이터 모듈 또는 향후 API 응답 검증)이 보장하고 이 스펙은 형식이 맞는 데이터만 받는다 (나) 이 기능이 처리한다(예: `blocked`나 `exposed`가 boolean이 아니거나 Detail의 마켓 id가 데이터에 없으면 토글과 버튼을 그리지 않는다). 답에 따라 형식 이탈 질문이 필요 없어진다 |  |
| Q2 | 표시 상태가 Pending인 마켓 행(MKT-001 목록에 나온다)에 토글을 보이는가, `—`로 두는가? Matured 또는 Pending 마켓의 Market Detail 머리에 Exposed, New Borrow Blocked 버튼을 보이는가? 1단계 화면에는 Active 행과 Matured 행(`—`), Active 마켓의 Detail만 있다 |  |
| Q3 | 토글과 머리 버튼을 조작할 수 있는 역할은 무엇인가? 프로토타입 `mToggle`은 역할을 검사하지 않고, 1단계 화면은 `ops`로 그렸다. `appr`, `co`가 조작할 수 있는지, 조작할 수 없으면 컨트롤을 숨기는지 비활성으로 보이는지 정해 달라 |  |
| Q4 | 승인 대기 중 잠금을 화면에 어떻게 보이는가? (예: 토글과 버튼 비활성 + "Pending approval" 같은 글자나 요청 id 표시). 1단계 화면에 잠긴 예가 없고, 프로토타입 `mToggle`에는 잠금 검사가 없다 |  |
| Q5 | 공통 문서 5장대로 승인 대기 중에는 위험 감소 변경(New Borrow Blocked ON, Exposed OFF)까지 잠그는가, 아니면 위험 증가 변경만 잠그는가? 예: MKT-0309B에 New Borrow Blocked OFF 요청이 대기 중일 때 사고가 나면 Exposed OFF를 즉시 할 수 없게 된다 |  |
| Q6 | 동시 변경 거절의 판정 조건과 안내: 모달을 연 시점과 확인 시점 사이에 (가) 같은 필드 값이 바뀌었을 때 (나) 같은 마켓에 승인 대기 요청이 생겼을 때 (다) 같은 마켓의 다른 필드가 바뀌었을 때 중 무엇을 거절하는가? 거절 때 보일 문구와 모달을 닫는지 정해 달라 |  |
| Q7 | 위험 증가 요청(Re-enable)도 사유 목록(`REASONS`)에서 사유 코드를 받아야 하는가? 공통 문서 5장은 토글 규칙 전체에 "사유 목록 … 사유와 함께 메모를 받는다"고 적었지만, 프로토타입 위험 증가 모달은 "Why it is safe to re-enable" 글 입력 하나만 받는다. 현재 AC13, AC14는 프로토타입대로 적었다 |  |
