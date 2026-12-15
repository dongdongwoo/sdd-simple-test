# LPS-001: Liquidity Providers › LP List — 목록 · 해제

- 상태: 초안
- 기획 문서: docs/planning/lps-lp-list.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 12개, AC 29개, 예시 14행, 미결 질문 7개
- 추정 항목: 없음
- 기획 문서 안에서 서로 다른 곳
  - Enter Gate 열: 프로토타입(`vLps`)은 LP의 `st`만 보고 Approved면 Member, 아니면 Removed로 그린다. 같은 예시 데이터의 `enter` 명단에는 INV-L002(Revoked)가 "Removal pending"(체인 반영 전)으로 남아 있다. 어느 쪽을 표시할지 정하지 않았다(Q2). AC10은 프로토타입 규칙으로 적었고 Q2 답에 따라 바뀐다.
  - 범위 목록의 "LP 목록 표(열 9개)"는 열 이름을 7개만 적었다. 기획서 본문(LP · 차입자에게 보이는 이름 · KYB · 대여 지갑 · Enter Gate · 열린 오퍼 · 대여 · 상태)과 1단계 화면 머리줄(8개 + 조작 열 1개 = 9개)이 같으므로 본문·1단계 화면을 따랐다. 실제 차이가 아니라 요약의 생략으로 보아 질문으로 올리지 않았다.
- 범위에서 뺀 것
  - [+ Register LP] 모달 내용: LPS-002가 맡는다. 이 스펙은 버튼 위치와 모달 열기 연결만 정한다.
  - [By market] 버튼과 LP Detail(LPS-02): 2단계(class `p2`, `T2` 표시).
  - 승인 · 반려 처리와 승인 후 반영(LP 상태 변경, Console 새 오퍼 차단, 차입자 노출 중단, Enter Gate 제거): APR-002와 해당 화면 스펙이 맡는다. 이 스펙은 반영 뒤 이 화면에 나타나는 변화만 적는다(R9).
  - LP Console 로그인 계정 발급 · 해지: 기존 Admin 계정 관리(기획 범위 밖).
  - 차입자 화면의 승인 LP 표시 이름 노출(정책 §6.6, 개발 요구사항 P0): 차입자 화면은 이 레포의 스펙 목록(공통 문서 3장)에 없다.
  - 기존 Investor Detail의 LP 플래그 이전: Investor Detail 화면은 이 레포의 스펙 목록에 없다.
  - [결정 대기] DAP 계열사 LP 허용, [확인 필요] LP 약정서 양식 · 보관 위치: 등록(LPS-002)에 관한 항목이다.
  - 화면 틀, 메뉴 항목, 공통 부품(표, 배지, 모달, 토스트), 감사 기록 함수: FND-001이 제공한다.

## 1. 목적

Admin Portal에서 승인 LP 기관의 목록과 각 LP의 열린 오퍼 · 대여 현황을 보여 주고, 운영자가 사유를 적어 LP 해제를 Compliance Officer 승인 요청(`lp_revoke`)으로 올릴 수 있게 한다.

## 2. 범위

### 포함

- 화면 LPS-01(화면 이름 `lps`)의 머리: 제목, 설명, [Export CSV], [+ Register LP] 버튼
- 요약 3칸: Approved LPs, Open offers, Lending (active)
- LP 목록 표(열 9개)와 표 아래 안내 문구
- 상태 표시(Approved, Revoke pending, Revoked)와 [Revoke] 버튼 표시 조건
- Revoke 모달: 영향 표시(열린 오퍼 수, 대여 중 금액), 사유 입력, 승인 요청(`lp_revoke`) 생성
- APR-002의 승인 · 반려 반영 뒤 이 화면에 나타나는 변화
- [Export CSV]

### 제외

- [+ Register LP] 모달 내용(LPS-002)
- [By market], LP Detail(LPS-02, 2단계)
- 승인 · 반려 처리와 승인 후 반영 로직(APR-002)
- LP Console 로그인 계정 발급 · 해지(기존 Admin 계정 관리)
- 차입자 화면의 LP 표시 이름 노출, Investor Detail의 LP 플래그 이전(이 레포의 화면 범위 밖)
- 화면 틀, 메뉴, 역할 전환, 공통 부품, 감사 기록 함수(FND-001)

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | 화면 `lps`의 머리에 제목, 설명, [Export CSV], [+ Register LP]를 보인다 | [기획] 1단계 화면 LPS-01, 프로토타입 `vLps` |
| R2 | 요약 3칸(Approved LPs, Open offers, Lending (active))을 LP 목록과 공급 행에서 계산해 보인다 | [기획] 화면 설명 A "요약 카드", 프로토타입 `vLps` · `lpStat` |
| R3 | LP 목록 표를 9개 열로 보이고, 행마다 LP의 상태에 따라 표시 값을 정한다 | [기획] 화면 설명 B "컬럼", 1단계 화면 표, 프로토타입 `vLps` |
| R4 | 검토 중인 `lp_revoke` 요청이 있는 LP는 "Revoke pending"으로 보이고 [Revoke]를 숨긴다 | [기획] 범위 "승인 대기 표시", 프로토타입 `vLps`의 `pd` |
| R5 | 표 아래에 해제 영향과 승인 규칙을 알리는 안내 문구를 보인다 | [기획] 1단계 화면 마지막 줄, 프로토타입 `vLps` |
| R6 | [Revoke]를 누르면 해제 영향(열린 오퍼 수, 대여 중 금액)을 보이는 모달을 연다 | [기획] 범위 "영향 표시", 프로토타입 `revokeLp` |
| R7 | 사유를 입력해야 승인 요청(`lp_revoke`)을 만들 수 있다 | [기획] 화면 설명 B "사유 입력 → 승인", 프로토타입 `revokeLp` |
| R8 | 모달을 취소하거나 닫으면 아무것도 만들지 않는다 | [기획] 프로토타입 `revokeLp`의 Cancel · ✕ |
| R9 | APR-002의 승인 · 반려 반영 뒤 이 화면의 행과 요약이 바뀐 상태를 보인다 | [기획] 00-common 3장 "스펙 사이의 경계", 화면 설명 B "승인 시 …" |
| R10 | [Export CSV]로 LP 목록을 CSV로 내보낸다 | [기획] 범위 "[Export CSV]" |
| R11 | [+ Register LP]를 누르면 LPS-002의 Register LP 모달을 연다 | [기획] 화면 설명 A "[+ Register LP] LP 등록 모달(LPS-M1)", 00-common 3장 경계 규칙 |
| R12 | 데이터 값과 사용자 입력을 HTML에 넣을 때 이스케이프한다 | [코드] CLAUDE.md 화면 규칙, web/lib/format.js `esc` |

## 4. 수용 기준 (AC)

용어

- "LP 키": lpList 항목의 `inv + " · " + name`(예: `INV-L001 · Institution A`).
- "LP의 공급 행": `lps`의 모든 마켓 배열에서 `lp`가 그 LP 키와 같은 행.
- "열린 오퍼": `order`가 null이 아니고 `order.st`가 "Open" 또는 "Partially Filled"인 것.
- "LP의 열린 오퍼 수": LP의 공급 행 중 열린 오퍼를 가진 행의 수.
- "LP의 대여액": LP의 공급 행 중 `st`가 "Active"인 행의 `sup` 합.
- "검토 중 해제 요청": `requests` 중 `type`이 "lp_revoke", `payload.inv`가 그 LP의 `inv`, `status`가 "In Review"인 요청.

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | Admin 역할로 화면 `lps`를 연다 | 화면을 그린다 | H1 "Liquidity Providers", 그 아래 설명 "Approved LP institutions that lend through the LP Console", 머리 오른쪽에 [Export CSV], [+ Register LP] 버튼이 이 순서로 있다. [+ Register LP]는 주 버튼 모양이다 | [기획] 1단계 화면, 프로토타입 `vLps`의 `ph(...)` |
| AC2 | R2 | 화면을 그린다 | Approved LPs 칸을 계산한다 | lpList 중 `st`가 "Approved"인 항목 수. 검토 중 해제 요청이 있어도 `st`가 Approved면 센다 | [기획] 프로토타입 `vLps` |
| AC3 | R2 | 화면을 그린다 | Open offers 칸을 계산한다 | lpList의 모든 항목(상태 무관)에 대해 LP의 열린 오퍼 수를 더한 값. lpList에 없는 `lp` 값을 가진 공급 행은 세지 않는다 | [기획] 프로토타입 `vLps` · `lpStat` · `lpOpen` |
| AC4 | R2 | 화면을 그린다 | Lending (active) 칸을 계산한다 | lpList의 모든 항목(상태 무관)의 대여액 합을 1,000,000으로 나누어 천 단위 구분, 소수 둘째 자리로 반올림해 "USDC {값}M"으로 보인다. 합산은 원래 단위(USDC) 정수 금액으로 한다 | [기획] 프로토타입 `vLps`(`fmt(…/1e6)`), [코드] specs/_baseline.md B22 |
| AC5 | R3 | 화면을 그린다 | 표 카드 제목을 그린다 | "LPs · {lpList 항목 수}" | [기획] 프로토타입 `vLps` |
| AC6 | R3 | 화면을 그린다 | 표 머리줄을 그린다 | 열 9개가 이 순서다: LP, Shown to borrowers as, KYB, Wallet, Enter Gate, Open offers, Lending, Status, (이름 없는 조작 열) | [기획] 1단계 화면 표 머리줄 |
| AC7 | R3 | 화면을 그린다 | 표 행을 그린다 | lpList 항목마다 한 행을 lpList의 순서대로 그린다. 표는 `.table-wrap` 안에 있다 | [기획] 프로토타입 `vLps`(`S.lpList.map`), [코드] CLAUDE.md 화면 규칙 |
| AC8 | R3 | 한 행을 그린다 | LP, KYB, Wallet 칸을 채운다 | LP 칸은 LP 키, KYB 칸은 `kyb`, Wallet 칸은 `wallet`을 고정폭 글꼴(`.mono`)로 보인다 | [기획] 프로토타입 `vLps` |
| AC9 | R3 | 한 행을 그린다 | Shown to borrowers as 칸을 채운다 | `st`가 "Approved"면 `show`, 아니면 흐린 글자(`.muted`) "Not shown" | [기획] 프로토타입 `vLps`, 정책 "해제된 LP는 표시하지 않음" |
| AC10 | R3 | 한 행을 그린다 | Enter Gate 칸을 채운다 | `st`가 "Approved"면 배지 "Member"(ok 색조), 아니면 배지 "Removed"(neu 색조). Q2 답에 따라 바뀐다 | [기획] 프로토타입 `vLps` |
| AC11 | R3 | 한 행을 그린다 | Open offers, Lending 칸을 채운다 | Open offers는 그 LP의 열린 오퍼 수, Lending은 그 LP의 대여액을 천 단위 구분 · 소수 없이 보인다(통화 표기 없음) | [기획] 프로토타입 `vLps`(`fmt(st.lent,0)`) |
| AC12 | R4 | 한 행을 그린다 | 검토 중 해제 요청 여부를 정한다 | 위 "검토 중 해제 요청" 정의에 맞는 요청이 하나라도 있으면 그 LP는 해제 대기다. 다른 유형의 요청이나 Approved · Rejected 요청은 해당하지 않는다 | [기획] 프로토타입 `vLps`의 `pd` |
| AC13 | R4 | 한 행을 그린다 | Status 칸을 채운다 | 해제 대기면 배지 "Revoke pending"(warn), 해제 대기가 아니고 `st`가 "Approved"면 배지 "Approved"(ok), 그 밖에는 `st` 값의 배지(neu) | [기획] 프로토타입 `vLps`의 `B(p?"Revoke pending":x.st, …)` |
| AC14 | R4 | 한 행을 그린다 | 조작 열을 채운다 | `st`가 "Approved"이고 해제 대기가 아닐 때만 [Revoke] 버튼이 있다. 그 밖에는 조작 열이 비어 있다 | [기획] 프로토타입 `vLps` |
| AC15 | R5 | 화면을 그린다 | 표 아래 문구를 그린다 | 카드 안, 표 아래에 흐린 글자로 "Revoke stops new offers only — open offers stay until they expire or the LP cancels, and the LP can still see its lending and claim. Register and revoke need Compliance Officer approval. LP Console login accounts are issued in the existing Admin account management." | [기획] 1단계 화면, 프로토타입 `vLps` |
| AC16 | R6 | [Revoke]가 있는 행 | [Revoke]를 누른다 | 모달이 열린다. 머리에 제목 "Revoke LP · {name}"과 닫기 버튼 ✕가 있다 | [기획] 프로토타입 `revokeLp` |
| AC17 | R6 | 모달이 열렸다 | 경고 배너를 그린다 | warn 배너에 "On approval: LP Console blocks new offers, the name is no longer shown to borrowers and the wallet leaves the Enter Gate. {열린 오퍼 수} open offer(s) stay until expiry or cancel — fills revert once the wallet leaves the gate. Lending ({대여액, 천 단위 구분 · 소수 없음} USDC) and claims are unaffected." 값은 모달을 연 시점의 그 LP 기준이다 | [기획] 프로토타입 `revokeLp` |
| AC18 | R7 | 모달이 열렸다 | 입력과 버튼을 그린다 | 필수 표시가 붙은 "Reason" 여러 줄 입력 칸(id `lr2`)과 아래 버튼 줄 [Cancel], [Submit for approval](주 버튼)이 있다 | [기획] 프로토타입 `revokeLp`(`fld("Reason",…,{req:1})`), [코드] CLAUDE.md "모든 입력 컨트롤에 고정 id" |
| AC19 | R7 | 사유 칸이 비었거나 공백 문자만 있다 | [Submit for approval]을 누른다 | 토스트 "Enter a reason"이 뜬다. 모달은 열린 채로 남고, 요청과 감사 기록이 생기지 않으며 요청 번호(`seq.req`)가 바뀌지 않는다 | [기획] 프로토타입 `revokeLp`(`trim()` 검사) |
| AC20 | R7 | 사유 칸에 공백이 아닌 글자가 있다 | [Submit for approval]을 누른다 | 요청 1건이 생긴다. `type` "lp_revoke", `target` LP 키, `summary` "Revoke LP · " + 입력한 사유(입력 그대로), `payload` `{ inv: <그 LP의 inv> }`. `id`, `by`, `at`, `status`("In Review")와 번호 증가는 공통 문서 8장 `newReq` 규칙을 따른다 | [기획] 프로토타입 `revokeLp`, 00-common 6장 · 8장 `newReq` |
| AC21 | R7 | AC20으로 요청이 생겼다 | 제출을 마친다 | 모달이 닫히고 토스트 "{요청 id} created — waiting in Approvals › Lending"이 뜬다 | [기획] 00-common 8장 `newReq`, 프로토타입 `revokeLp`(`closeM()`) |
| AC22 | R7 | AC20으로 요청이 생겼다 | 감사 기록을 남긴다 | FND-001의 감사 기록 함수로 action "Request created · LP revoke", target LP 키, reason 요청의 summary인 기록 1건을 남긴다 | [기획] 00-common 8장 `newReq` · `audit`, `RT.lp_revoke.label` |
| AC23 | R4 | AC20으로 요청이 생겼다 | 목록을 다시 그린다 | 그 LP 행의 Status는 "Revoke pending", 조작 열은 비어 있다. 그 행의 다른 칸과 요약 3칸은 요청 전과 같다 | [기획] 프로토타입 `vLps`(AC12~AC14 규칙) |
| AC24 | R8 | 모달이 열렸다 | [Cancel] 또는 ✕를 누른다 | 모달이 닫히고 요청, 감사 기록, 토스트가 생기지 않는다 | [기획] 프로토타입 `revokeLp`(`closeM()`) |
| AC25 | R9 | APR-002의 승인 반영 뒤(그 요청 `status` Approved, 그 LP의 `st` Revoked) | 화면을 다시 그린다 | 그 LP 행은 AC9 · AC10 · AC13 · AC14 규칙대로 Not shown, Removed, 배지 "Revoked", 조작 열 비어 있음이다. Approved LPs는 1 줄고, Open offers와 Lending (active)는 그 LP의 공급 행이 그대로면 바뀌지 않는다 | [기획] 00-common 3장 경계, 7장 `lpList.st`(Approved, Revoked), 프로토타입 `vLps` |
| AC26 | R9 | APR-002의 반려 반영 뒤(그 요청 `status` Rejected, LP의 `st` Approved 그대로) | 화면을 다시 그린다 | 그 LP는 해제 대기가 아니므로 배지 "Approved"와 [Revoke] 버튼이 다시 보인다 | [기획] 프로토타입 `vLps`의 `pd`, 00-common 6장 status 값 |
| AC27 | R10 | 화면이 열렸다 | [Export CSV]를 누른다 | 내보내는 행, 열, 값 형식, 파일 이름은 Q3 답변으로 확정한다. 프로토타입은 토스트 "CSV exported"만 띄운다 | [기획] 범위 "[Export CSV]", 프로토타입 `vLps`(`toast('CSV exported')`) |
| AC28 | R11 | 화면이 열렸다 | [+ Register LP]를 누른다 | LPS-002가 정하는 Register LP 모달이 열린다. 모달 내용은 이 스펙에서 정하지 않는다 | [기획] 화면 설명 A, 00-common 3장 경계 규칙 |
| AC29 | R12 | `show`, `name`, `wallet` 같은 데이터 값이나 사유 입력에 `<`, `>`, `&`, `"`, `'`가 있다 | 표, 모달, 토스트에 그 값을 넣는다 | 문자가 HTML로 해석되지 않고 글자 그대로 보인다 | [코드] CLAUDE.md 화면 규칙, web/lib/format.js `esc` |

### 4.1 예시

입력은 `web/data/sample.js`의 초기 데이터(기준 시각 2026-11-17 08:00 UTC, 역할 `ops`, `seq.req` 13)다. 따로 적은 변경만 더한다.

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | 초기 데이터 | 요약: Approved LPs "2", Open offers "2", Lending (active) "USDC 3.70M". (Open offers = A 1 + C 0 + B 1, Lending = 1,700,000 + 2,000,000 + 0) | AC2, AC3, AC4 |
| EX2 | 초기 데이터 | 카드 제목 "LPs · 3", 행 순서 INV-L001, INV-L003, INV-L002 | AC5, AC7 |
| EX3 | 초기 데이터, INV-L001 행 | "INV-L001 · Institution A" / "Institution A" / "2026-09-12" / "0x5c3d…71a0" / Member / "1" / "1,700,000" / Approved / [Revoke]. (열린 오퍼: ORD-2207 Partially Filled 1건. 대여액: MKT-1209의 Active 1,500,000 + 200,000. MKT-1031의 Matured 300,000과 Cancelled ORD-2195는 빠진다) | AC8~AC14 |
| EX4 | 초기 데이터, INV-L003 행 | "INV-L003 · Institution C" / "Institution C" / "2026-10-02" / "0x0e9d…54ab" / Member / "0" / "2,000,000" / Approved / [Revoke]. (대여액: MKT-1209 Active 700,000 + MKT-T1231 Active 1,300,000. MKT-1031 Repaid 200,000과 Expired ORD-2188은 빠진다) | AC8~AC14 |
| EX5 | 초기 데이터, INV-L002 행 | "INV-L002 · Institution B" / "Not shown" / "2026-09-30" / "0x51c0…aa39" / Removed / "1" / "0" / Revoked / 조작 열 비어 있음. (ORD-2210 Open은 `unfill`이어도 센다) | AC9~AC14 |
| EX6 | 초기 데이터(요청은 REQ-L-0012 `settings` 1건) | 어느 LP도 해제 대기가 아니다 | AC12 |
| EX7 | INV-L001 행의 [Revoke]를 누른다 | 제목 "Revoke LP · Institution A". 배너에 "1 open offer(s) stay until expiry or cancel" 와 "Lending (1,700,000 USDC) and claims are unaffected." | AC16, AC17 |
| EX8 | INV-L003 행의 [Revoke]를 누른다 | 제목 "Revoke LP · Institution C". 배너에 "0 open offer(s) stay until expiry or cancel" 와 "Lending (2,000,000 USDC) and claims are unaffected." | AC16, AC17 |
| EX9 | EX7 모달에서 사유 칸에 공백 3칸만 넣고 [Submit for approval] | 토스트 "Enter a reason", 모달 유지, `requests` 1건 그대로, `seq.req` 13 그대로 | AC19 |
| EX10 | EX7 모달에서 사유 "Regulatory review"를 넣고 [Submit for approval] | 새 요청 `id` "REQ-L-0013", `type` "lp_revoke", `target` "INV-L001 · Institution A", `summary` "Revoke LP · Regulatory review", `payload` `{ inv: "INV-L001" }`, `by` "ops", `status` "In Review". `seq.req` 14. 토스트 "REQ-L-0013 created — waiting in Approvals › Lending". 감사 기록 action "Request created · LP revoke" | AC20, AC21, AC22 |
| EX11 | EX10 직후 | INV-L001 행: Shown "Institution A", Enter Gate Member, Status "Revoke pending", 조작 열 비어 있음. 요약은 "2" / "2" / "USDC 3.70M" 그대로 | AC23 |
| EX12 | EX10 뒤 APR-002가 승인을 반영(INV-L001 `st` Revoked) | INV-L001 행: "Not shown" / Removed / "1" / "1,700,000" / Revoked / 조작 열 비어 있음. 요약 Approved LPs "1", Open offers "2", Lending (active) "USDC 3.70M" | AC25 |
| EX13 | EX10 뒤 APR-002가 반려를 반영(REQ-L-0013 `status` Rejected) | INV-L001 행: Status "Approved", [Revoke] 보임 | AC26 |
| EX14 | INV-L001의 `show`를 `<b>A</b>`로 바꾼 데이터 | Shown to borrowers as 칸에 `<b>A</b>`가 글자 그대로 보이고 굵게 표시되지 않는다 | AC29 |

## 5. 인터페이스·데이터 변경

- 화면: 화면 이름(route) `lps`. 메뉴 항목, 화면 주소 형식, 화면 틀은 FND-001이 정한다.
- 읽는 데이터(`web/data/sample.js`, 필드 추가 · 변경 없음): `lpList`(`inv`, `name`, `show`, `kyb`, `st`, `wallet`), `lps`(마켓 ID → 행 배열, 행의 `lp`, `order.st`, `sup`, `st`), `requests`(`type`, `payload.inv`, `status`), `seq.req`, `RT.lp_revoke`.
- 만드는 승인 요청(공통 문서 6장 형식)

| 필드 | 값 |
|---|---|
| `type` | `"lp_revoke"` |
| `target` | `"{inv} · {name}"` |
| `summary` | `"Revoke LP · " + 사유` |
| `payload` | `{ inv: "{inv}" }` |
| `id`, `by`, `at`, `status` | 공통 문서 8장 `newReq` 규칙(`REQ-L-` + 4자리, 현재 역할 키, 생성 시각, `"In Review"`) |

- 승인 역할과 승인 확인 항목은 `RT.lp_revoke`(`co`; "Open offers and lending impact checked", "Reason checked")이며 APR-002가 쓴다.
- 고정 id를 갖는 입력 컨트롤: 사유 입력 칸 `lr2`.
- API, DB 스키마, 이벤트, 컨트랙트 함수: 없음(백엔드 연동은 이번 범위 밖, 00-common 7장).

### 5.1 입력 계약

- 보장하는 곳: Q1 답변으로 확정한다. 기획 문서와 기존 코드(현재 데이터는 `web/data/sample.js` 고정값, 나중에 백엔드 응답)로는 `lpList`, `lps`, `requests`의 형식을 누가 검증하는지 정할 수 없다.
- 실제로 들어올 수 있는 형식 이탈
  - `lpList`가 빈 배열(Q4)
  - 공급 행의 `order`가 null(예시 데이터에 있다. AC3 정의대로 열린 오퍼가 아니며, `st`가 Active면 대여액에는 들어간다)
  - 공급 행의 `st`가 null(예시 데이터에 있다. 대여액에 들어가지 않는다)
  - lpList의 LP에 해당하는 공급 행이 하나도 없음(열린 오퍼 0, 대여액 0)
  - `lps`에 lpList에 없는 `lp` 값의 행(요약과 표에 들어가지 않는다)

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 |
|---|---|
| 사유가 비었거나 공백만 있다 | AC19. 요청을 만들지 않는다 |
| 사유에 HTML 특수 문자가 있다 | 요청 summary에는 입력 그대로 저장하고, 화면 · 토스트에는 AC29대로 글자 그대로 보인다 |
| 사유 길이 상한 | Q6 답변으로 확정한다 |
| `lp` 역할 사용자 | Admin Portal을 볼 수 없다(00-common 4장). 처리는 FND-001이 맡는다 |
| [Revoke]를 누를 수 있는 Admin 역할의 범위 | Q7 답변으로 확정한다 |
| 요청자가 자기 해제 요청을 승인하려 한다 | 이 스펙 범위 밖. APR-002가 거절한다(00-common 4장 "요청을 올린 사람은 자기 요청을 승인할 수 없다") |
| 해제 대기 중인 LP | [Revoke]가 보이지 않아 새 요청을 만들 수 없다(AC14) |
| 모달을 연 뒤 같은 LP에 대한 검토 중 해제 요청이 이미 생겼거나(다른 사용자, 다른 창), [Submit for approval]이 연달아 두 번 처리된다 | Q5 답변으로 확정한다 |
| 이미 Revoked인 LP | [Revoke]가 없다(AC14) |
| 외부 호출 실패 | 이번 범위에는 외부 호출이 없다(요청은 앱 안의 데이터에 추가, 00-common 7장). 백엔드 연동 시의 실패 처리는 이 스펙에서 정하지 않는다 |
| `lpList`가 비어 있다 | Q4 답변으로 확정한다 |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 입력 계약: `lpList`, `lps`, `requests`의 형식(필드 누락, 다른 타입, 참조 대상 없음)을 이 화면 앞단(데이터 모듈 · 이후 API 경계)에서 검증한다고 볼지, 이 화면이 처리할지 정해 주십시오. 이 화면이 처리한다면 읽을 수 없는 값의 표시 규칙(예: `—` 표시, 계산 제외)도 정해 주십시오. | |
| Q2 | Enter Gate 열을 무엇으로 표시합니까? 프로토타입은 LP `st`만 보고 Approved → Member, 그 밖 → Removed로 그립니다. 예시 데이터 `enter`에는 Revoked된 INV-L002가 "Removal pending"(체인 반영 전)으로 남아 있습니다. (가) 프로토타입대로 `st` 기준 (나) `enter` 명단의 실제 상태(Member, Removal pending, Add failed 등)를 표시 중 어느 쪽입니까? | |
| Q3 | [Export CSV]의 내용을 정해 주십시오: 내보내는 행(전체, Approved만 등), 열(표 9열 중 어느 것, 상태에 Revoke pending을 쓰는지), 금액 · 날짜 형식, 파일 이름, 실제 파일을 내려받는지. 프로토타입은 토스트 "CSV exported"만 띄웁니다. | |
| Q4 | 승인 LP가 하나도 없을 때(lpList 빈 배열) 표 자리에 무엇을 보입니까? 머리줄만 보일지, 빈 상태 문구를 보일지(문구 포함) 정해 주십시오. 요약은 규칙대로 "0", "0", "USDC 0.00M"이 됩니다. | |
| Q5 | 제출 시점에 같은 LP에 대한 검토 중 `lp_revoke` 요청이 이미 있으면(다른 사용자가 먼저 올림, 연달아 두 번 제출) 어떻게 합니까? 프로토타입은 제출 때 다시 확인하지 않아 중복 요청이 생길 수 있습니다. 거절한다면 보일 문구도 정해 주십시오. | |
| Q6 | 사유 입력의 최대 길이가 있습니까? 기획 문서에는 필수 입력만 있습니다. | |
| Q7 | [Revoke]를 누를 수 있는 역할은 누구입니까? 프로토타입은 역할 조건 없이 Admin 역할(`ops`, `appr`, `co`) 모두에게 버튼을 보입니다. 승인 역할이 `co`이므로 `co`가 요청하면 다른 Compliance Officer가 승인해야 합니다. 요청자를 `ops`로 제한합니까? | |
