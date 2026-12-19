# LPS-001: Liquidity Providers › LP List — 목록 · 해제

- 상태: 승인
- 기획 문서: docs/planning/lps-lp-list.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 12개, AC 48개, 예시 30행, 미결 질문 21개(답이 없는 질문 없음)
- 분할 제안(AC 40개 초과): (1) 목록 · 요약 표시(R1~R5, R9~R12: AC1~AC15, AC25~AC31, AC40, AC46~AC48) (2) Revoke 모달과 요청 생성(R6~R8: AC16~AC24, AC32~AC39, AC41~AC45). (2)는 (1)의 행과 [Revoke]에 기대므로 (1) 뒤에 개발 · 검증한다
- 추정 항목: 없음(AC4의 정수 합산 문장은 Q8 답으로 근거가 바뀌었다)
- 기획 문서 안에서 서로 다른 곳
  - 요약 Lending (active): 기획서 본문(화면 설명 A)은 "대여 잔액", 프로토타입 `lpStat`과 1단계 화면은 공급 행 `st` Active만 합산("USDC 3.70M")이다. Q9 답으로 본문대로 Active와 Matured(00-common 9장 P1 "Matured · unclaimed")의 `sup` 합으로 확정했고, 표의 Lending 칸과 모달 배너도 같은 기준으로 맞췄다(AC4, AC11, AC17, EX1 "USDC 4.00M", EX3 · EX7 "2,000,000"). 칸 이름 "Lending (active)"는 그대로다.
  - Enter Gate 열: 프로토타입(`vLps`)은 LP의 `st`만 보고 Approved면 Member, 아니면 Removed로 그린다. 같은 예시 데이터의 `enter` 명단에는 INV-L002(Revoked)가 "Removal pending"(체인 반영 전)으로 남아 있다. Q2 답으로 프로토타입대로 `st` 기준으로 확정했고 `enter`는 읽지 않는다(AC10).
  - 범위 목록의 "LP 목록 표(열 9개)"는 열 이름을 7개만 적었다. 기획서 본문(LP · 차입자에게 보이는 이름 · KYB · 대여 지갑 · Enter Gate · 열린 오퍼 · 대여 · 상태)과 1단계 화면 머리줄(8개 + 조작 열 1개 = 9개)이 같으므로 본문·1단계 화면을 따랐다. 실제 차이가 아니라 요약의 생략으로 보아 질문으로 올리지 않았다.
- 범위에서 뺀 것
  - [+ Register LP] 모달 열기와 모달 내용: LPS-002가 맡는다. 이 스펙은 버튼 위치만 정하고 모달을 열지 않으며, 눌러도 아무 일이 없다(Q13, Q15).
  - [Export CSV]의 실제 파일 생성: 1단계 범위 밖이다. 이 스펙은 토스트 "CSV exported"만 보인다(Q3).
  - 데이터 형식 이탈 처리: 앞단(`web/data/` 모듈 경계)이 보장한다(Q1, 5.1).
  - [By market] 버튼과 LP Detail(LPS-02): 2단계(class `p2`, `T2` 표시).
  - 승인 · 반려 처리와 승인 후 반영(LP 상태 변경, Console 새 오퍼 차단, 차입자 노출 중단, Enter Gate 제거): APR-002와 해당 화면 스펙이 맡는다. 이 스펙은 반영 뒤 이 화면에 나타나는 변화만 적는다(R9).
  - LP Console 로그인 계정 발급 · 해지: 기존 Admin 계정 관리(기획 범위 밖).
  - 차입자 화면의 승인 LP 표시 이름 노출(정책 §6.6, 개발 요구사항 P0): 차입자 화면은 이 레포의 스펙 목록(공통 문서 3장)에 없다.
  - 기존 Investor Detail의 LP 플래그 이전: Investor Detail 화면은 이 레포의 스펙 목록에 없다.
  - [결정 대기] DAP 계열사 LP 허용, [확인 필요] LP 약정서 양식 · 보관 위치: 등록(LPS-002)에 관한 항목이다.
  - 화면 틀, 메뉴 항목, 공통 부품(표, 배지, 모달, 토스트), 감사 기록 함수: FND-001이 제공한다.
- 사람이 다시 볼 곳
  - Q13 답은 화면 이동 버튼에 관한 공통 결정 D16 문구다. 모달을 여는 [+ Register LP]에는 이동할 주소가 없어 "모달을 열지 않는다"까지만 반영하고 누른 뒤 동작은 Q15로 올렸으며, Q15 답대로 "아무 일도 없다"로 정했다(AC28).
  - Q5 답(D12)의 재확인 항목은 "상태 · 잠금 · 대상 존재"다. 이 화면에서 잠금에 해당할 "같은 LP의 검토 중 해제 요청"은 D20 답대로 막지 않았고(AC34), 열린 오퍼 수 · 대여액 변경도 재확인 항목에 없어 막지 않았다.
  - Q6 답의 "줄바꿈은 공백 하나로"를 줄바꿈 하나마다 공백 하나로 읽었다(AC20, EX17).
  - Q19 답(현재 구현대로)은 형식 이탈인 `sup`(소수 6자리 초과)에 대해 "예외를 던져 화면이 그려지지 않는다"는 동작을 정한다. 5.1은 형식 이탈 처리를 범위 밖으로 두지만, 이 값만은 답에 따라 동작을 AC46으로 적었다. 예외는 lpList LP의 Active · Matured 행(대여액에 들어가는 행)에서만 생긴다(web/lib/lps.ts `toMicro`).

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

- [+ Register LP] 모달 열기와 모달 내용(LPS-002, [답변 Q13])
- [Export CSV]의 실제 파일 생성(1단계 범위 밖, [답변 Q3])
- [By market], LP Detail(LPS-02, 2단계)
- 승인 · 반려 처리와 승인 후 반영 로직(APR-002)
- LP Console 로그인 계정 발급 · 해지(기존 Admin 계정 관리)
- 차입자 화면의 LP 표시 이름 노출, Investor Detail의 LP 플래그 이전(이 레포의 화면 범위 밖)
- 화면 틀, 메뉴, 역할 전환, 공통 부품, 감사 기록 함수(FND-001)

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | 화면 `lps`의 머리에 제목, 설명, [Export CSV], [+ Register LP]를 보인다 | [기획] 1단계 화면 LPS-01, 프로토타입 `vLps` |
| R2 | 요약 3칸(Approved LPs, Open offers, Lending (active))을 LP 목록과 공급 행에서 계산해 보인다. Lending (active)는 대여 잔액이다 | [기획] 화면 설명 A "요약 카드 — 승인 LP 수 · 열린 오퍼 수 · 대여 잔액", 프로토타입 `vLps` · `lpStat`, [답변 Q9] |
| R3 | LP 목록 표를 9개 열로 보이고, 행마다 LP의 상태에 따라 표시 값을 정한다 | [기획] 화면 설명 B "컬럼", 1단계 화면 표, 프로토타입 `vLps` |
| R4 | 검토 중인 `lp_revoke` 요청이 있는 LP는 "Revoke pending"으로 보이고 [Revoke]를 숨긴다 | [기획] 범위 "승인 대기 표시", 프로토타입 `vLps`의 `pd` |
| R5 | 표 아래에 해제 영향과 승인 규칙을 알리는 안내 문구를 보인다 | [기획] 1단계 화면 마지막 줄, 프로토타입 `vLps` |
| R6 | [Revoke]를 누르면 해제 영향(열린 오퍼 수, 대여 중 금액)을 보이는 모달을 연다 | [기획] 범위 "영향 표시", 프로토타입 `revokeLp` |
| R7 | 사유를 입력해야 승인 요청(`lp_revoke`)을 만들 수 있다 | [기획] 화면 설명 B "사유 입력 → 승인", 프로토타입 `revokeLp` |
| R8 | 모달을 취소하거나 닫으면 아무것도 만들지 않는다 | [기획] 프로토타입 `revokeLp`의 Cancel · ✕ |
| R9 | APR-002의 승인 · 반려 반영 뒤 이 화면의 행과 요약이 바뀐 상태를 보인다 | [기획] 00-common 3장 "스펙 사이의 경계", 화면 설명 B "승인 시 …" |
| R10 | 머리에 [Export CSV] 버튼을 두고, 누르면 토스트 "CSV exported"만 보인다. 실제 파일은 만들지 않는다 | [기획] 범위 "[Export CSV]", 프로토타입 `vLps`(`toast('CSV exported')`), [답변 Q3] |
| R11 | 머리에 [+ Register LP] 버튼을 둔다. 이 스펙에서는 LPS-002의 Register LP 모달을 열지 않는다. 버튼은 누를 수 있지만 누르면 아무 일도 일어나지 않는다(모달, 주소 변경, 토스트 없음). 모달 연결은 LPS-002가 한다 | [기획] 화면 설명 A "[+ Register LP] LP 등록 모달(LPS-M1)", 00-common 3장 경계 규칙, [답변 Q13], [답변 Q15] |
| R12 | 데이터 값과 사용자 입력을 HTML에 넣을 때 이스케이프한다 | [코드] CLAUDE.md 화면 규칙, web/lib/format.js `esc` |

## 4. 수용 기준 (AC)

용어

- "LP 키": lpList 항목의 `inv + " · " + name`(예: `INV-L001 · Institution A`).
- "LP의 공급 행": `lps`의 모든 마켓 배열에서 `lp`가 그 LP 키와 같은 행.
- "열린 오퍼": `order`가 null이 아니고 `order.st`가 "Open" 또는 "Partially Filled"인 것.
- "LP의 열린 오퍼 수": LP의 공급 행 중 열린 오퍼를 가진 행의 수.
- "LP의 대여액": LP의 공급 행 중 `st`가 "Active" 또는 "Matured"(만기 도래 · 미수령)인 행의 `sup` 합. Matured 행도 `recv`가 아니라 `sup`을 더한다. 요약의 Lending (active) 칸, 표의 Lending 칸, Revoke 모달 배너에 모두 이 값을 쓴다([답변 Q9]).
- "LP의 대여 잔액": LP의 대여액과 같다.
- 금액 계산: `sup`의 합은 USDC 최소 단위(소수 6자리) 정수로 계산하고, 반올림은 표시할 때 한 번만 한다([답변 Q8]).
- 숫자 표시 "fmt(n, d)": 공통 문서 8장 `fmt` 정의대로 en-US 천 단위 구분, 소수 d자리(기본 2)로 표시한다. 자릿수를 줄일 때의 반올림은 이 정의(`toLocaleString`의 기본 반올림, 정확히 절반이면 0에서 먼 쪽)를 따른다.
- "검토 중 해제 요청": `requests` 중 `type`이 "lp_revoke", `payload.inv`가 그 LP의 `inv`, `status`가 "In Review"인 요청.

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | Admin 역할로 화면 `lps`를 연다 | 화면을 그린다 | FND-001의 화면 머리 부품에 H1 "Liquidity Providers", 설명 "Approved LP institutions that lend through the LP Console", 버튼 [Export CSV], [+ Register LP]가 이 순서로 있다. [+ Register LP]는 주 버튼 모양이다. 머리 안의 배치(버튼 위치)는 FND-001 머리 부품이 정한다 | [기획] 1단계 화면, 프로토타입 `vLps`의 `ph(...)`, 00-common 3장 "공통 부품은 FND-001이 정한다" |
| AC2 | R2 | 화면을 그린다 | Approved LPs 칸을 계산한다 | lpList 중 `st`가 "Approved"인 항목 수. 검토 중 해제 요청이 있어도 `st`가 Approved면 센다 | [기획] 프로토타입 `vLps` |
| AC3 | R2 | 화면을 그린다 | Open offers 칸을 계산한다 | lpList의 모든 항목(상태 무관)에 대해 LP의 열린 오퍼 수를 더한 값. lpList에 없는 `lp` 값을 가진 공급 행은 세지 않는다 | [기획] 프로토타입 `vLps` · `lpStat` · `lpOpen` |
| AC4 | R2 | 화면을 그린다 | Lending (active) 칸을 계산한다 | lpList의 모든 항목(상태 무관)의 대여 잔액 합을 1,000,000으로 나눈 값을 fmt(값, 2)로 "USDC {값}M"에 넣어 보인다. 합산은 USDC 최소 단위(소수 6자리) 정수로 하고, 반올림은 표시할 때 한 번만 한다 | [기획] 화면 설명 A "대여 잔액", 00-common 9장 P1 "Active → Matured · unclaimed", 프로토타입 `vLps`(`fmt(…/1e6)`), 00-common 8장 `fmt`, [답변 Q8], [답변 Q9] |
| AC5 | R3 | 화면을 그린다 | 표 카드 제목을 그린다 | "LPs · {lpList 항목 수}" | [기획] 프로토타입 `vLps` |
| AC6 | R3 | 화면을 그린다 | 표 머리줄을 그린다 | 열 9개가 이 순서다: LP, Shown to borrowers as, KYB, Wallet, Enter Gate, Open offers, Lending, Status, (이름 없는 조작 열) | [기획] 1단계 화면 표 머리줄 |
| AC7 | R3 | 화면을 그린다 | 표 행을 그린다 | lpList 항목마다 한 행을 lpList의 순서대로 그린다. 표는 `.table-wrap` 안에 있다 | [기획] 프로토타입 `vLps`(`S.lpList.map`), [코드] CLAUDE.md 화면 규칙 |
| AC8 | R3 | 한 행을 그린다 | LP, KYB, Wallet 칸을 채운다 | LP 칸은 LP 키를 강조 글자(class `b`)로, KYB 칸은 `kyb`를, Wallet 칸은 `wallet`을 고정폭 글꼴(`.mono`)로 보인다 | [기획] 프로토타입 `vLps`(`<td class="b">`, `<td class="mono">`) |
| AC9 | R3 | 한 행을 그린다 | Shown to borrowers as 칸을 채운다 | `st`가 "Approved"면 `show`, 아니면 흐린 글자(`.muted`) "Not shown" | [기획] 프로토타입 `vLps`, 정책 "해제된 LP는 표시하지 않음" |
| AC10 | R3 | 한 행을 그린다 | Enter Gate 칸을 채운다 | `st`가 "Approved"면 배지 "Member"(ok 색조), 아니면 배지 "Removed"(neu 색조). `enter` 명단은 읽지 않는다 | [기획] 프로토타입 `vLps`, [답변 Q2] |
| AC11 | R3 | 한 행을 그린다 | Open offers, Lending 칸을 채운다 | Open offers는 그 LP의 열린 오퍼 수, Lending은 그 LP의 대여액을 fmt(대여액, 0)으로 보인다(통화 표기 없음). 대여액 합산은 USDC 최소 단위 정수로 하고 반올림은 표시할 때 한 번만 한다 | [기획] 프로토타입 `vLps`(`fmt(st.lent,0)`), 00-common 8장 `fmt`, [답변 Q8], [답변 Q9] |
| AC12 | R4 | 한 행을 그린다 | 검토 중 해제 요청 여부를 정한다 | 위 "검토 중 해제 요청" 정의에 맞는 요청이 하나라도 있으면 그 LP는 해제 대기다. 다른 유형의 요청이나 Approved · Rejected 요청은 해당하지 않는다 | [기획] 프로토타입 `vLps`의 `pd` |
| AC13 | R4 | 한 행을 그린다 | Status 칸을 채운다 | 해제 대기면 배지 "Revoke pending"(warn), 해제 대기가 아니고 `st`가 "Approved"면 배지 "Approved"(ok), 그 밖에는 `st` 값의 배지(neu) | [기획] 프로토타입 `vLps`의 `B(p?"Revoke pending":x.st, …)` |
| AC14 | R4 | 한 행을 그린다 | 조작 열을 채운다 | `st`가 "Approved"이고 해제 대기가 아닐 때만 [Revoke] 버튼이 있다. 그 밖에는 조작 열이 비어 있다 | [기획] 프로토타입 `vLps` |
| AC15 | R5 | 화면을 그린다 | 표 아래 문구를 그린다 | 카드 안, 표 아래에 흐린 글자로 "Revoke stops new offers only — open offers stay until they expire or the LP cancels, and the LP can still see its lending and claim. Register and revoke need Compliance Officer approval. LP Console login accounts are issued in the existing Admin account management." | [기획] 1단계 화면, 프로토타입 `vLps` |
| AC16 | R6 | [Revoke]가 있는 행 | [Revoke]를 누른다 | 모달이 열린다. 머리에 제목 "Revoke LP · {name}"과 닫기 버튼 ✕가 있다 | [기획] 프로토타입 `revokeLp` |
| AC17 | R6 | 모달이 열렸다 | 경고 배너를 그린다 | warn 배너에 "On approval: LP Console blocks new offers, the name is no longer shown to borrowers and the wallet leaves the Enter Gate. {열린 오퍼 수} open offer(s) stay until expiry or cancel — fills revert once the wallet leaves the gate. Lending ({fmt(대여액, 0)} USDC) and claims are unaffected." 값은 모달을 연 시점의 그 LP 기준이다. 대여액은 AC11과 같은 기준(Active와 Matured의 `sup` 합)이다 | [기획] 프로토타입 `revokeLp`, 00-common 8장 `fmt`, [답변 Q8], [답변 Q9] |
| AC18 | R7 | 모달이 열렸다 | 입력과 버튼을 그린다 | 필수 표시가 붙은 "Reason" 여러 줄 입력 칸(id `lr2`, `maxlength` 500)과 아래 버튼 줄 [Cancel], [Submit for approval](주 버튼)이 있다 | [기획] 프로토타입 `revokeLp`(`fld("Reason",…,{req:1})`), [코드] CLAUDE.md "모든 입력 컨트롤에 고정 id", [답변 Q6] |
| AC19 | R7 | 사유 칸이 비었거나 공백 문자만 있다 | [Submit for approval]을 누른다 | 토스트 "Enter a reason"이 뜬다. 모달은 열린 채로 남고, 요청과 감사 기록이 생기지 않으며 요청 번호(`seq.req`)가 바뀌지 않는다 | [기획] 프로토타입 `revokeLp`(`trim()` 검사) |
| AC20 | R7 | 사유 칸에 공백이 아닌 글자가 있다 | [Submit for approval]을 누른다 | 요청 1건이 생긴다. `type` "lp_revoke", `target` LP 키, `summary` "Revoke LP · " + 입력한 사유(줄바꿈 하나마다 공백 하나로 바꾼 값. 그 밖에는 앞뒤 공백을 포함해 입력 그대로), `payload` `{ inv: <그 LP의 inv> }`. `id`, `by`, `at`, `status`("In Review")와 번호 증가는 공통 문서 8장 `newReq` 규칙을 따른다. `at`은 실제 현재 시각이 아니라 8장 `now()` 값(기준 시각 `today`에 실제 시각의 한 시간 안 경과분(`Date.now() % 3600000`)을 더한 UTC 시각을 "MM-DD HH:MM"으로 쓴 것)이다. `target`과 `payload`는 제출 순간의 lpList 값으로 정한다 | [기획] 프로토타입 `revokeLp`, 00-common 6장 · 8장 `newReq` · `now`, [답변 Q5](실행 시점 값), [답변 Q6](줄바꿈) |
| AC21 | R7 | AC20으로 요청이 생겼다 | 제출을 마친다 | 모달이 닫히고 토스트 "{요청 id} created — waiting in Approvals › Lending"이 뜬다 | [기획] 00-common 8장 `newReq`, 프로토타입 `revokeLp`(`closeM()`) |
| AC22 | R7 | AC20으로 요청이 생겼다 | 감사 기록을 남긴다 | FND-001의 감사 기록 함수로 action "Request created · LP revoke", target LP 키, reason 요청의 summary인 기록 1건을 남긴다. 기록의 `at`도 8장 `now()` 값이다 | [기획] 00-common 8장 `newReq` · `audit` · `now`, `RT.lp_revoke.label` |
| AC23 | R4 | AC20으로 요청이 생겼다 | 제출 직후 목록과 요약을 다시 그린다(화면을 다시 열지 않아도 된다) | 그 LP 행의 Status는 "Revoke pending", 조작 열은 비어 있다. 그 행의 다른 칸과 요약 3칸은 요청 전과 같다 | [기획] 프로토타입 `vLps`(AC12~AC14 규칙), [답변 Q10] |
| AC24 | R8 | 모달이 열렸다 | [Cancel] 또는 ✕를 누른다 | 모달이 닫히고 요청, 감사 기록, 토스트가 생기지 않는다 | [기획] 프로토타입 `revokeLp`(`closeM()`) |
| AC25 | R9 | APR-002의 승인 반영 뒤(그 요청 `status` Approved, 그 LP의 `st` Revoked) | 화면을 다시 그린다 | 그 LP 행은 AC9 · AC10 · AC13 · AC14 규칙대로 Not shown, Removed, 배지 "Revoked", 조작 열 비어 있음이다. Approved LPs는 1 줄고, Open offers와 Lending (active)는 그 LP의 공급 행이 그대로면 바뀌지 않는다 | [기획] 00-common 3장 경계, 7장 `lpList.st`(Approved, Revoked), 프로토타입 `vLps` |
| AC26 | R9 | APR-002의 반려 반영 뒤(그 요청 `status` Rejected, LP의 `st` Approved 그대로) | 화면을 다시 그린다 | 그 LP는 해제 대기가 아니므로 배지 "Approved"와 [Revoke] 버튼이 다시 보인다 | [기획] 프로토타입 `vLps`의 `pd`, 00-common 6장 status 값 |
| AC27 | R10 | 화면이 열렸다 | [Export CSV]를 누른다 | 토스트 "CSV exported"가 뜬다. 파일을 만들거나 내려받지 않고, 요청 · 감사 기록 · `seq.req`도 바뀌지 않는다 | [기획] 범위 "[Export CSV]", 프로토타입 `vLps`(`toast('CSV exported')`), [답변 Q3] |
| AC28 | R11 | 화면이 열렸다 | [+ Register LP]를 누른다 | 버튼은 보이고 비활성(`disabled`)이 아니다. 누른 뒤 `location.hash`가 누르기 전과 같고, 모달과 토스트가 생기지 않는다. 모달 열기와 모달 내용은 LPS-002에서 판정한다 | [기획] 화면 설명 A, 00-common 3장 경계 규칙, [답변 Q13], [답변 Q15] |
| AC29 | R12 | `show`, `name`, `wallet` 같은 데이터 값이나 사유 입력에 `<`, `>`, `&`, `"`, `'`가 있다 | 표, 모달, 토스트에 그 값을 넣는다 | 문자가 HTML로 해석되지 않고 글자 그대로 보인다 | [코드] CLAUDE.md 화면 규칙, web/lib/format.js `esc` |
| AC30 | R3 | lpList가 빈 배열이다 | 화면을 그린다 | 표 자리에 FND-001 표 부품의 빈 표 표시 "No results"가 보인다. 카드 제목은 "LPs · 0"이고, 요약은 AC2~AC4 규칙대로 "0", "0", "USDC 0.00M"이다 | [답변 Q4] |
| AC31 | R3 | lpList 항목이 몇 개든 | 화면을 그린다 | 모든 항목을 한 표에 그린다. 페이지 나눔, 정렬, 검색 컨트롤이 없다. 카드 제목의 건수는 표에 보이는 행 수와 같다 | [답변 Q4] |
| AC32 | R7 | 모달이 열렸다 | 사유 칸에 500자(JS `length`)를 넘게 입력하거나 붙여 넣는다 | 칸의 값은 500자를 넘지 않는다(`maxlength` 500). 제출하면 `summary`는 "Revoke LP · " 뒤에 그 칸의 값(AC20의 줄바꿈 처리 적용)이 붙은 값이다 | [답변 Q6] |
| AC33 | R7 | 모달을 연 뒤 그 LP가 lpList에서 사라졌거나 `st`가 "Approved"가 아니게 되었다 | [Submit for approval]을 누른다 | 모달이 닫히고 토스트 "Changed by another action. Try again."이 뜬다. 요청과 감사 기록이 생기지 않고 `seq.req`가 바뀌지 않는다. 사유 칸이 비었거나 공백만 있어도 이 토스트만 뜨고 "Enter a reason"은 뜨지 않는다(판정 순서: 권한 → 대상 상태 → 잠금 → 동시 변경 → 입력 검사, 첫 사유만) | [답변 Q5] |
| AC34 | R7 | 모달을 연 뒤 같은 LP에 대한 검토 중 해제 요청이 생겼거나, 그 LP의 열린 오퍼 수 · 대여액이 바뀌어 배너 값과 달라졌다. LP는 lpList에 있고 `st`가 "Approved"다 | 공백이 아닌 사유로 [Submit for approval]을 누른다 | 막지 않는다. AC20~AC22대로 요청 1건과 감사 기록 1건이 생긴다(같은 LP의 검토 중 해제 요청이 2건이 될 수 있다) | [답변 Q5] |
| AC35 | R7 | 공백이 아닌 사유가 있다 | [Submit for approval]을 빠르게 두 번 누른다 | 첫 누름에서 버튼이 비활성(`disabled`)이 되고 모달이 닫힌다. 요청은 1건만 생기고 `seq.req`는 1만 늘며 감사 기록도 1건이다 | [답변 Q5] |
| AC36 | R6, R7 | 역할이 `ops`, `appr`, `co` 중 하나다 | 화면을 그리고 [Revoke]로 요청을 낸다 | 세 역할 모두 AC14 조건의 행에 [Revoke]가 보이고(숨기거나 비활성으로 두지 않는다) 요청을 낼 수 있다. 요청의 `by`는 그때의 역할 키다 | [답변 Q7], 00-common 8장 `newReq` |
| AC37 | R8 | 모달이 열렸다 | 역할 선택 상자로 역할을 바꾼다 | 모달이 닫히고 요청과 감사 기록이 생기지 않는다 | [답변 Q7] |
| AC38 | R7, R8 | 이 화면에서 요청을 만들었거나 Revoke 모달이 열려 있다 | 페이지를 새로 고치거나 화면 주소를 바꾼다 | 열린 모달은 닫히고 요청과 감사 기록이 생기지 않는다. 데이터는 메모리에만 있어, 새로 고침 뒤에는 예시 데이터 초기값으로 돌아간다(이 화면에서 만든 요청과 감사 기록이 없고 `seq.req`가 초기값이며, "Revoke pending"이던 LP는 초기 데이터대로 보인다). 새로 고침 없이 다른 화면에 갔다 돌아오면 만든 요청과 "Revoke pending" 표시가 그대로 있다 | [답변 Q11] |
| AC39 | R6, R8 | [Revoke]로 모달을 열었다 | 키보드로 조작한다 | 열리면 사유 칸(`lr2`)에 포커스가 있다. Tab 포커스는 모달 밖으로 나가지 않는다. Esc를 누르면 AC24와 같은 결과로 닫힌다. 모달 바깥을 클릭해도 닫히지 않는다. [Cancel], ✕, Esc로 닫으면 포커스가 모달을 연 그 행의 [Revoke]로 돌아간다. 사유 칸에서 Enter를 누르면 줄바꿈이 들어가고 제출되지 않는다(IME 조합 중 Enter도 제출하지 않는다). 그 밖의 모달 동작은 FND-001 공통 모달 부품을 따른다 | [답변 Q12], [답변 Q17] |
| AC40 | R3, R6 | `inv`, `name`, `show`, `kyb`, `wallet` 값이 칸이나 모달 제목의 한 줄에 들어가지 않는다 | 표 행이나 Revoke 모달을 그린다 | 표의 LP, Shown to borrowers as, KYB, Wallet 칸과 모달 제목 "Revoke LP · {name}"은 한 줄로 말줄임되어 보이고(줄바꿈 없음), 그 요소의 `title` 속성 값은 말줄임 전 전체 글자와 같다. HTML 특수 문자가 있어도 `title` 값은 글자 그대로다. 표가 넓으면 `.table-wrap` 안에서만 가로로 스크롤되고 문서 전체에 가로 스크롤이 생기지 않는다 | [답변 Q14], [코드] CLAUDE.md 화면 규칙 `.table-wrap` |
| AC41 | R7 | AC19로 "Enter a reason"이 떠 모달이 열려 있다 | 사유 칸에 공백이 아닌 글자를 넣고 [Submit for approval]을 다시 누른다 | AC19 뒤 [Submit for approval]은 비활성(`disabled`)이 아니다. 다시 누르면 AC20~AC22대로 요청 1건과 감사 기록 1건이 생긴다 | [답변 Q16] |
| AC42 | R6, R7 | Revoke 모달이 제출(AC20)이나 대상 변경(AC33)으로 닫혔다 | 닫힌 뒤 목록과 포커스를 확인한다 | 목록과 요약이 닫힌 시점의 데이터로 다시 그려져 있다. 다시 그린 표에 모달을 연 LP와 `inv`가 같은 행의 [Revoke]가 있으면 포커스는 그 버튼에 있고, 없으면 `document.body`에 있다 | [답변 Q17] |
| AC43 | R7 | 모달이 열렸다 | AC19로 "Enter a reason"이 뜬다 | 포커스는 사유 칸 `lr2`에 있다 | [답변 Q17] |
| AC44 | R8 | [Revoke]로 모달을 열었다 | 역할 변경(AC37)으로 모달이 닫힌다 | 포커스는 모달을 연 [Revoke]로 옮겨지지 않는다(`document.activeElement`가 그 버튼이 아니다). FND-001 R16 · AC118과 같다 | [답변 Q17] |
| AC45 | R6 | 화면을 그린 뒤 데이터가 바뀌어(다시 그리지 않음), [Revoke]를 누르는 순간 그 LP가 lpList에 없거나 AC14 조건(`st` "Approved"이고 해제 대기가 아님)을 잃었다 | 그 행의 [Revoke]를 누른다 | 모달이 열리지 않고 토스트도 뜨지 않는다. 목록과 요약이 누른 순간의 데이터로 다시 그려진다. 포커스는 다시 그린 표에 같은 `inv`의 [Revoke]가 있으면 그 버튼, 없으면 `document.body`다. 누르기 전 포커스가 다른 요소(예: `#role`)에 있었어도 `document.body`로 옮겨진다 | [답변 Q18] |
| AC46 | R2, R3 | lpList에 있는 LP의 공급 행 중 `st`가 "Active" 또는 "Matured"인 행의 `sup`이 소수 6자리(USDC 최소 단위)를 넘는 자릿수를 가진다(예: 0.0000001) | 화면을 그린다 | 형식 이탈(5.1)로 본다. 반올림 · 버림을 하지 않고 대여액 계산이 예외를 던지며, 화면 `lps`의 요약과 표가 그려지지 않는다 | [답변 Q19], [코드] web/lib/lps.ts `toMicro` |
| AC47 | R2 | 화면을 그린다 | 요약 3칸을 배치한다 | 세 칸은 FND-001 공통 `.stats` 격자 요소 하나 안에 Approved LPs, Open offers, Lending (active) 순서로 있다 | [답변 Q20] |
| AC48 | R3 | 화면을 그린다 | 표 칸의 말줄임 폭을 정한다 | AC40의 말줄임이 시작되는 최대 폭은 LP 칸과 Shown to borrowers as 칸 200px, KYB 칸 120px, Wallet 칸 160px이다. 폭 1280px 창에서 초기 데이터의 값은 잘리지 않는다(말줄임 없음) | [답변 Q21] |

### 4.1 예시

입력은 `web/data/sample.js`의 초기 데이터(기준 시각 2026-11-17 08:00 UTC, 역할 `ops`, `seq.req` 13)다. 따로 적은 변경만 더한다.

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | 초기 데이터 | 요약: Approved LPs "2", Open offers "2", Lending (active) "USDC 4.00M". (Open offers = A 1 + C 0 + B 1. 대여 잔액 = A 2,000,000(MKT-1209 Active 1,500,000 + 200,000, MKT-1031 Matured 300,000) + C 2,000,000(MKT-1209 Active 700,000 + MKT-T1231 Active 1,300,000, MKT-1031 Repaid 제외) + B 0. 프로토타입 1단계 화면의 "USDC 3.70M"은 Matured를 뺀 값이다. 본문대로 Matured를 더한다([답변 Q9])) | AC2, AC3, AC4 |
| EX2 | 초기 데이터 | 카드 제목 "LPs · 3", 행 순서 INV-L001, INV-L003, INV-L002 | AC5, AC7 |
| EX3 | 초기 데이터, INV-L001 행 | "INV-L001 · Institution A" / "Institution A" / "2026-09-12" / "0x5c3d…71a0" / Member / "1" / "2,000,000" / Approved / [Revoke]. (열린 오퍼: ORD-2207 Partially Filled 1건. 대여액: MKT-1209의 Active 1,500,000 + 200,000 + MKT-1031의 Matured 300,000. Cancelled ORD-2195는 열린 오퍼에서 빠진다) | AC8~AC14 |
| EX4 | 초기 데이터, INV-L003 행 | "INV-L003 · Institution C" / "Institution C" / "2026-10-02" / "0x0e9d…54ab" / Member / "0" / "2,000,000" / Approved / [Revoke]. (대여액: MKT-1209 Active 700,000 + MKT-T1231 Active 1,300,000. MKT-1031 Repaid 200,000과 Expired ORD-2188은 빠진다) | AC8~AC14 |
| EX5 | 초기 데이터, INV-L002 행 | "INV-L002 · Institution B" / "Not shown" / "2026-09-30" / "0x51c0…aa39" / Removed / "1" / "0" / Revoked / 조작 열 비어 있음. (ORD-2210 Open은 `unfill`이어도 센다) | AC9~AC14 |
| EX6 | 초기 데이터(요청은 REQ-L-0012 `settings` 1건) | 어느 LP도 해제 대기가 아니다 | AC12 |
| EX7 | INV-L001 행의 [Revoke]를 누른다 | 제목 "Revoke LP · Institution A". 배너에 "1 open offer(s) stay until expiry or cancel" 와 "Lending (2,000,000 USDC) and claims are unaffected." | AC16, AC17 |
| EX8 | INV-L003 행의 [Revoke]를 누른다 | 제목 "Revoke LP · Institution C". 배너에 "0 open offer(s) stay until expiry or cancel" 와 "Lending (2,000,000 USDC) and claims are unaffected." | AC16, AC17 |
| EX9 | EX7 모달에서 사유 칸에 공백 3칸만 넣고 [Submit for approval] | 토스트 "Enter a reason", 모달 유지, `requests` 1건 그대로, `seq.req` 13 그대로 | AC19 |
| EX10 | EX7 모달에서 사유 "Regulatory review"를 넣고 [Submit for approval] | 새 요청 `id` "REQ-L-0013", `type` "lp_revoke", `target` "INV-L001 · Institution A", `summary` "Revoke LP · Regulatory review", `payload` `{ inv: "INV-L001" }`, `by` "ops", `status` "In Review". `seq.req` 14. 토스트 "REQ-L-0013 created — waiting in Approvals › Lending". 감사 기록 action "Request created · LP revoke" | AC20, AC21, AC22 |
| EX11 | EX10 직후 | INV-L001 행: Shown "Institution A", Enter Gate Member, Status "Revoke pending", 조작 열 비어 있음. 요약은 "2" / "2" / "USDC 4.00M" 그대로 | AC23 |
| EX12 | EX10 뒤 APR-002가 승인을 반영(INV-L001 `st` Revoked) | INV-L001 행: "Not shown" / Removed / "1" / "2,000,000" / Revoked / 조작 열 비어 있음. 요약 Approved LPs "1", Open offers "2", Lending (active) "USDC 4.00M" | AC25 |
| EX13 | EX10 뒤 APR-002가 반려를 반영(REQ-L-0013 `status` Rejected) | INV-L001 행: Status "Approved", [Revoke] 보임 | AC26 |
| EX14 | INV-L001의 `show`를 `<b>A</b>`로 바꾼 데이터 | Shown to borrowers as 칸에 `<b>A</b>`가 글자 그대로 보이고 굵게 표시되지 않는다 | AC29 |
| EX15 | MKT-1209의 INV-L003 Active 행(`order` null) `sup`을 705,000으로 바꾼 데이터 | Lending (active) "USDC 4.01M"(대여 잔액 합 4,005,000 → 4.005, 정확히 절반이므로 0에서 먼 쪽). INV-L003 행 Lending "2,005,000" | AC4, AC11 |
| EX16 | lpList를 빈 배열로 바꾼 데이터(`lps`는 그대로) | 표 자리 "No results", 카드 제목 "LPs · 0", 요약 "0" / "0" / "USDC 0.00M"(lpList에 없는 `lp`의 공급 행은 세지 않는다) | AC3, AC4, AC30 |
| EX17 | EX7 모달에서 사유 "Line1", 줄바꿈, "Line2"를 넣고 [Submit for approval] | 새 요청 `summary` "Revoke LP · Line1 Line2" | AC20 |
| EX18 | EX7 모달에서 사유 칸에 "a" 600자를 붙여 넣고 [Submit for approval] | 칸의 값은 "a" 500자. 새 요청 `summary`는 "Revoke LP · " 뒤에 "a" 500자(전체 512자) | AC32 |
| EX19 | EX7 모달을 연 뒤 데이터에서 INV-L001의 `st`를 "Revoked"로 바꾸고, 사유 "Regulatory review"로 [Submit for approval]. 사유를 비운 채 같은 순서로 해도 같다 | 모달 닫힘, 토스트 "Changed by another action. Try again.", `requests` 1건 그대로, `seq.req` 13 그대로. 다시 그린 INV-L001 행: "Not shown" / Removed / Revoked / 조작 열 비어 있음, 요약 Approved LPs "1". [Revoke]가 없으므로 포커스는 `document.body` | AC33, AC42 |
| EX20 | EX7 모달을 연 뒤 데이터에 요청 `{ id: "REQ-L-0013", type: "lp_revoke", payload: { inv: "INV-L001" }, status: "In Review" }`를 더하고 `seq.req`를 14로 바꾼 다음, 사유 "Regulatory review"로 [Submit for approval] | 새 요청 "REQ-L-0014"가 생긴다. `requests` 3건, `seq.req` 15. INV-L001 행 Status "Revoke pending" | AC34 |
| EX21 | 역할 `appr`로 INV-L003 행 [Revoke], 사유 "Regulatory review"로 [Submit for approval] | 새 요청 "REQ-L-0013", `target` "INV-L003 · Institution C", `payload` `{ inv: "INV-L003" }`, `by` "appr" | AC36 |
| EX22 | EX7 모달에서 사유 "Regulatory review"를 넣고 [Submit for approval]을 빠르게 두 번 누른다 | `requests` 2건(REQ-L-0012, REQ-L-0013), `seq.req` 14, 새 감사 기록 1건 | AC35 |
| EX23 | 초기 데이터에서 [Export CSV] | 토스트 "CSV exported". 내려받는 파일 없음, `requests` 1건, `seq.req` 13 그대로 | AC27 |
| EX24 | EX10 뒤 페이지를 새로 고친다 | `requests`는 REQ-L-0012 1건, `seq.req` 13, INV-L001 행 Status "Approved"와 [Revoke] | AC38 |
| EX25 | EX9 뒤 사유 칸을 "Regulatory review"로 바꾸고 [Submit for approval] | EX9 직후 포커스는 `lr2`, [Submit for approval]은 비활성이 아니다. 다시 누르면 새 요청 "REQ-L-0013", `requests` 2건, `seq.req` 14, 모달 닫힘 | AC41, AC43 |
| EX26 | EX10 직후 | INV-L001 행에 [Revoke]가 없으므로 포커스는 `document.body` | AC42 |
| EX27 | EX7 모달을 연 뒤 역할을 `appr`로 바꾼다 | 모달 닫힘, `requests` 1건 그대로, 포커스는 INV-L001 행의 [Revoke]가 아니다 | AC37, AC44 |
| EX28 | 초기 데이터에서 [+ Register LP]를 누른다 | `location.hash`가 누르기 전과 같고, 모달 · 토스트 없음 | AC28 |
| EX29 | 화면을 연 뒤(다시 그리지 않고) INV-L001의 `st`를 "Revoked"로 바꾸고 INV-L001 행의 [Revoke]를 누른다 | 모달 · 토스트 없음. 다시 그린 INV-L001 행: "Not shown" / Removed / Revoked / 조작 열 비어 있음. 요약 Approved LPs "1", Open offers "2", Lending (active) "USDC 4.00M". 포커스는 `document.body` | AC45 |
| EX30 | MKT-1209의 INV-L001 Active 행 하나의 `sup`을 0.0000001로 바꾼 데이터 | 대여액 계산이 예외를 던지고 화면 `lps`의 요약과 표가 그려지지 않는다 | AC46 |

## 5. 인터페이스·데이터 변경

- 화면: 화면 이름(route) `lps`. 메뉴 항목, 화면 주소 형식, 화면 틀은 FND-001이 정한다.
- 읽는 데이터(`web/data/sample.js`, 필드 추가 · 변경 없음): `lpList`(`inv`, `name`, `show`, `kyb`, `st`, `wallet`), `lps`(마켓 ID → 행 배열, 행의 `lp`, `order.st`, `sup`, `st`), `requests`(`type`, `payload.inv`, `status`), `seq.req`, `RT.lp_revoke`. `enter` 명단은 읽지 않는다([답변 Q2]).
- 데이터 보관: 만든 요청, 감사 기록, `seq.req`는 메모리에만 두고 새로 고침하면 예시 데이터 초기값으로 돌아간다([답변 Q11]).
- 만드는 승인 요청(공통 문서 6장 형식)

| 필드 | 값 |
|---|---|
| `type` | `"lp_revoke"` |
| `target` | `"{inv} · {name}"` |
| `summary` | `"Revoke LP · " + 사유`(사유는 최대 500자, 줄바꿈 하나마다 공백 하나로 바꾼다) |
| `payload` | `{ inv: "{inv}" }` |
| `id`, `by`, `at`, `status` | 공통 문서 8장 `newReq` 규칙(`REQ-L-` + 4자리, 현재 역할 키, 8장 `now()` 값("MM-DD HH:MM", 실제 현재 시각이 아님), `"In Review"`) |

- 승인 역할과 승인 확인 항목은 `RT.lp_revoke`(`co`; "Open offers and lending impact checked", "Reason checked")이며 APR-002가 쓴다.
- 고정 id를 갖는 입력 컨트롤: 사유 입력 칸 `lr2`(`maxlength` 500, [답변 Q6]).
- API, DB 스키마, 이벤트, 컨트랙트 함수: 없음(백엔드 연동은 이번 범위 밖, 00-common 7장).

### 5.1 입력 계약

- 보장하는 곳: 앞단이 보장한다. 형식 검증 위치는 `web/data/` 모듈 경계(나중에 백엔드 응답 스키마 검증)다. 이 화면은 공통 문서 5장 · 7장 형식에 맞는 `lpList`, `lps`, `requests`, `seq`만 받고, 형식 이탈(필드 누락, 다른 타입, 참조 대상 없음, 같은 LP 키의 반복, `payload` 없는 `lp_revoke` 요청 등)의 처리는 이 스펙의 범위 밖이다([답변 Q1]). 공급 행 `sup`이 소수 6자리(USDC 최소 단위)를 넘는 값도 형식 이탈이며, 이 화면은 그 값을 반올림 · 버림하지 않고 예외를 던져 그리지 않는다(AC46, [답변 Q19]).
- 형식 안에서 이 화면이 다루는 값
  - `lpList`가 빈 배열(AC30)
  - 공급 행의 `order`가 null(예시 데이터에 있다. AC3 정의대로 열린 오퍼가 아니며, `st`가 Active나 Matured면 대여액에는 들어간다)
  - 공급 행의 `st`가 null(예시 데이터에 있다. 대여액에 들어가지 않는다)
  - lpList의 LP에 해당하는 공급 행이 하나도 없음(열린 오퍼 0, 대여액 0)
  - `lps`에 lpList에 없는 `lp` 값의 행(요약과 표에 들어가지 않는다)

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 |
|---|---|
| 사유가 비었거나 공백만 있다 | AC19. 요청을 만들지 않는다 |
| 사유에 HTML 특수 문자가 있다 | 요청 summary에는 입력 그대로 저장하고, 화면 · 토스트에는 AC29대로 글자 그대로 보인다 |
| 사유 길이 상한 | 500자(JS `length`). 입력 칸 `maxlength`로 더 입력하지 못하게 막는다(AC18, AC32). 줄바꿈은 하나마다 공백 하나로 바꿔 저장한다(AC20). 근거: [답변 Q6] |
| `lp` 역할 사용자 | Admin Portal을 볼 수 없다(00-common 4장). 처리는 FND-001이 맡는다 |
| [Revoke]를 누를 수 있는 Admin 역할의 범위 | `ops`, `appr`, `co` 모두 허용한다. 숨기거나 비활성으로 두지 않는다(AC36). 근거: [답변 Q7] |
| 모달이 열린 채 역할이 바뀐다 | 모달을 닫고 요청을 만들지 않는다(AC37). 근거: [답변 Q7] |
| 거절 사유가 겹친다(대상 변경과 빈 사유) | 권한 → 대상 상태 → 잠금 → 동시 변경 → 입력 검사 순서로 판정하고 첫 사유만 보인다(AC33). 근거: [답변 Q5], [답변 Q7] |
| 요청자가 자기 해제 요청을 승인하려 한다 | 이 스펙 범위 밖. APR-002가 거절한다(00-common 4장 "요청을 올린 사람은 자기 요청을 승인할 수 없다") |
| 목록을 그릴 때 이미 해제 대기인 LP | 그 행에 [Revoke]가 보이지 않는다(AC14). 모달을 연 뒤 해제 대기가 된 경우는 아래 행을 따른다 |
| 모달을 연 뒤 같은 LP에 대한 검토 중 해제 요청이 이미 생겼다(다른 사용자, 다른 창) | 막지 않고 요청을 만든다. 승인자가 확인한다(AC34). 근거: [답변 Q5] |
| 모달을 연 뒤 그 LP가 Revoked가 되었거나 lpList에서 사라졌다 | 제출 순간 다시 확인해 요청을 만들지 않고 모달을 닫은 뒤 토스트 "Changed by another action. Try again."(AC33). 근거: [답변 Q5] |
| 모달을 연 뒤 그 LP의 열린 오퍼 수 · 대여액이 바뀌었다 | 막지 않는다. 요청의 `target` · `payload`는 제출 순간 값이다(AC20, AC34). 근거: [답변 Q5] |
| [Submit for approval]을 연달아 두 번 누른다 | 첫 누름에서 버튼을 비활성으로 두고 모달을 닫아 요청 1건, `seq.req` 1 증가만 남는다(AC35). 근거: [답변 Q5] |
| 목록을 그릴 때 이미 Revoked인 LP | [Revoke]가 없다(AC14) |
| 제출 뒤 목록 · 요약을 다시 그리는 시점 | 제출 직후 다시 그린다(AC23). 근거: [답변 Q10] |
| 새로 고침 · 화면 이동 · 재시작 뒤 만든 요청, 감사 기록, `seq.req`, "Revoke pending" 표시가 남는지 | 메모리에만 둔다. 새로 고침하면 예시 데이터 초기값으로 돌아가고, 열린 모달은 새로 고침 · 화면 주소 변경 때 닫힌다(AC38). 근거: [답변 Q11] |
| Revoke 모달의 키보드 동작(열릴 때 포커스, Esc · 바깥 클릭, 닫힌 뒤 포커스) | FND-001 공통 모달 부품을 따른다. 사유 칸에 포커스, Tab 가둠, Esc는 Cancel과 같음, 바깥 클릭은 닫지 않음, 닫으면 연 [Revoke]로 포커스(AC39). 제출 · 대상 변경으로 닫히면 목록과 요약을 다시 그리고, 같은 LP(`inv` 기준)의 [Revoke]가 있으면 그 버튼에, 없으면 `document.body`에 포커스(AC42). 역할 변경으로 닫히면 포커스를 연 [Revoke]로 돌리지 않는다(AC44, FND-001 AC118). "Enter a reason" 뒤 포커스는 사유 칸(AC43). 사유 칸 Enter는 줄바꿈을 넣고 제출하지 않는다(AC39). 근거: [답변 Q12], [답변 Q17] |
| 긴 `inv`, `name`, `show`, `kyb`, `wallet`이 표 칸이나 모달 제목을 넘친다 | 한 줄 말줄임과 `title` 속성으로 전체 값을 보인다. 표는 `.table-wrap` 규칙을 따른다(AC40). 근거: [답변 Q14] |
| LPS-002 구현 전에 [+ Register LP]를 누른다 | Register LP 모달을 열지 않는다. 버튼은 누를 수 있지만 주소 변경, 모달, 토스트가 모두 없다(AC28). 근거: [답변 Q13], [답변 Q15] |
| [Export CSV]를 연달아 누른다 | 파일은 만들지 않는다. 토스트 "CSV exported"만 뜨고 토스트 겹침은 FND-001 토스트 부품 규칙을 따른다(AC27). 근거: [답변 Q3] |
| 외부 호출 실패 | 이번 범위에는 외부 호출이 없다(요청은 앱 안의 데이터에 추가, 00-common 7장). 백엔드 연동 시의 실패 처리는 이 스펙에서 정하지 않는다 |
| `lpList`가 비어 있다 | FND-001 표 부품의 빈 표 표시 "No results"(AC30). 근거: [답변 Q4] |
| LP가 매우 많다 | 페이지 나눔 · 정렬 · 검색 없이 한 표에 모두 그린다(AC31). 근거: [답변 Q4] |
| `lpList`, `lps`, `requests`, `seq`의 형식 이탈 | 앞단(`web/data/` 모듈 경계)이 보장하므로 이 스펙의 범위 밖이다(5.1). 근거: [답변 Q1] |
| 화면을 그린 뒤 데이터가 바뀌어, [Revoke]를 누르는 순간 그 LP가 lpList에 없거나 AC14 조건을 잃었다 | 모달을 열지 않고 토스트 없이 목록과 요약을 다시 그린다. 포커스는 같은 `inv`의 [Revoke]가 있으면 그 버튼, 없으면 `document.body`(다른 요소에 있던 포커스도 body로 옮긴다)(AC45). 근거: [답변 Q18] |
| 공급 행 `sup`이 소수 6자리를 넘는 값이다 | 형식 이탈로 보고 반올림 · 버림 없이 예외를 던져 화면이 그려지지 않는다(AC46, 5.1). 근거: [답변 Q19] |
| 사유 입력 뒤 "Enter a reason"이 떴다 | 모달은 열린 채 남는다(AC19). [Submit for approval]은 비활성으로 두지 않아 사유를 적은 뒤 다시 누를 수 있다(AC41). 포커스는 사유 칸에 둔다(AC43). 근거: [답변 Q16], [답변 Q17] |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 입력 계약: `lpList`, `lps`, `requests`, `seq`의 형식(필드 누락, 다른 타입, 참조 대상 없음, 같은 키의 반복)을 이 화면 앞단(데이터 모듈 · 이후 API 경계)에서 검증한다고 볼지, 이 화면이 처리할지 정해 주십시오. 이 화면이 처리한다면 읽을 수 없는 값의 표시 규칙(예: `—` 표시, 계산 제외)도 정해 주십시오. 예: 같은 LP 키가 lpList에 두 번 있으면 현재 규칙으로는 요약에 공급 행이 두 번 더해집니다. `lp_revoke` 요청에 `payload`가 없으면 AC12 판정을 할 수 없습니다. Approved인데 `show`가 빈 값이면 빈 칸인지 "Not shown"인지 정해야 합니다. — D2에서 정한 부분((가)면 전체): (가) 앞단이 보장한다. 형식 검증 위치는 web/data/ 모듈 경계(나중에 백엔드 응답 스키마 검증)로 하고, 화면은 형식이 맞는 입력만 받는다. 화면 스펙에서 형식 이탈 처리는 범위 밖이다. | 문서대로: D2 (가) 앞단(web/data/ 모듈 경계)이 형식을 보장하고 이 화면은 형식 이탈을 다루지 않는다. (테스트 판단: Claude) (반영: 5.1, 6장 형식 이탈 행) |
| Q2 | Enter Gate 열을 무엇으로 표시합니까? 프로토타입은 LP `st`만 보고 Approved → Member, 그 밖 → Removed로 그립니다. 예시 데이터 `enter`에는 Revoked된 INV-L002가 "Removal pending"(체인 반영 전)으로 남아 있습니다. (가) 프로토타입대로 `st` 기준 (나) `enter` 명단의 실제 상태(Member, Removal pending, Add failed 등)를 표시 중 어느 쪽입니까? (나)라면 `enter`에 없는 LP(예: INV-L001, INV-L003)와 같은 LP의 행이 여러 개일 때의 표시 규칙도 정해 주십시오. | (가) 프로토타입대로 LP `st` 기준으로 Approved면 Member, 그 밖은 Removed로 보이고 `enter` 명단은 읽지 않는다. (테스트 판단: Claude) (반영: AC10, 5장 읽는 데이터, 0장) |
| Q3 | [Export CSV]의 내용을 정해 주십시오: 실제 파일을 내려받는지(아니면 1단계는 프로토타입처럼 토스트 "CSV exported"만), 내보내는 행(전체, Approved만 등), 열(표 9열 중 어느 것, 상태에 Revoke pending을 쓰는지), 금액 · 날짜 형식, 파일 이름, `=` `+` `-` `@`로 시작하는 값의 처리(CSV 수식 주입), 내보낼 행이 0건일 때(머리줄만 / 버튼 비활성 / 토스트), 연달아 누를 때 파일이 여러 번 생기는지. | 토스트("CSV exported")만 보인다(프로토타입). 실제 파일 생성은 1단계 범위 밖이다. (공통 결정 D34, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R10, AC27, EX23, 2장 제외, 6장 Export CSV 행, 0장) |
| Q4 | 승인 LP가 하나도 없을 때(lpList 빈 배열) 표 자리에 무엇을 보입니까? 머리줄만 보일지, 빈 상태 문구를 보일지(문구 포함) 정해 주십시오. 요약은 규칙대로 "0", "0", "USDC 0.00M"이 됩니다. LP가 매우 많을 때 페이지 나눔, 정렬, 검색이 있는지도 정해 주십시오(프로토타입은 lpList 순서로 한 표에 모두 그립니다). — D19에서 정한 부분(LP가 매우 많을 때): 모두 한 표에 그린다(1단계). 제목 건수는 필터 뒤 보이는 건수다. — D37에서 정한 부분(0건 부분): FND-001 표 부품의 빈 표 표시("No results")를 따른다. | 문서대로: D19(모두 한 표에 그리고 페이지 나눔·정렬·검색은 두지 않음), D37(0건이면 FND-001 표 부품의 "No results"). (테스트 판단: Claude) (반영: AC30, AC31, EX16, 6장 빈 목록 · 많은 LP 행) |
| Q5 | 제출 시점에 같은 LP에 대한 검토 중 `lp_revoke` 요청이 이미 있으면(다른 사용자가 먼저 올림, 연달아 두 번 제출) 어떻게 합니까? 프로토타입은 제출 때 다시 확인하지 않아 중복 요청이 생길 수 있습니다. 거절한다면 보일 문구와 모달 유지 여부도 정해 주십시오. 함께 정할 것: (1) 모달을 연 뒤 그 LP가 Revoked가 되었거나 lpList에서 사라졌을 때 제출하면 (가) 그대로 요청 생성 (나) 거절하고 문구 표시 (다) 모달을 닫고 목록을 다시 그림 중 무엇입니까? (2) 사유가 비어 있으면서 중복 · 대상 변경 거절에도 해당하면 어느 문구를 먼저 보입니까? (3) 모달을 연 뒤 그 LP의 열린 오퍼 수 · 대여액이 바뀌어 배너(AC17) 값과 달라졌을 때 제출을 막습니까? — D10에서 정한 부분((2)): 한 순서로 판정하고 첫 사유만 보인다: 권한 → 대상 상태 → 잠금 → 동시 변경 → 입력 검사. — D12에서 정한 부분(재확인과 (1)(3)): (a) 실행 순간 상태·잠금·대상 존재를 다시 확인하고 어긋나면 바꾸지 않고 모달을 닫은 뒤 토스트 "Changed by another action. Try again."을 보인다. 기록하는 값은 실행 시점 값이다. 테스트는 데이터를 직접 바꿔 재현한다. — D13에서 정한 부분(연달아 두 번 제출 부분): (a)+(b) 첫 누름에서 버튼을 비활성으로 두고 모달을 닫아 한 번만 반영한다. 요청은 한 건, seq.req는 1만 증가한다. — D20에서 정한 부분(같은 LP의 검토 중 lp_revoke 중복 부분): (a) 막지 않고 승인자가 확인한다(프로토타입). | 문서대로: D10(판정 순서, 첫 사유만), D12(제출 순간 재확인, 어긋나면 모달을 닫고 토스트 "Changed by another action. Try again."), D13(한 번만 반영), D20(같은 LP의 검토 중 lp_revoke가 있어도 막지 않고 승인자가 확인). (테스트 판단: Claude) (반영: AC20, AC33, AC34, AC35, EX19, EX20, EX22, 6장 동시 변경 · 두 번 누름 · 판정 순서 행. 사유 검사에 걸린 뒤 버튼 상태는 Q16) |
| Q6 | 사유 입력의 최대 길이가 있습니까? 기획 문서에는 필수 입력만 있습니다. | 상한 500자(JS length), 입력 칸 maxlength로 더 입력하지 못하게 막는다. 줄바꿈은 공백 하나로 바꿔 저장한다. (공통 결정 D9, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC18, AC20, AC32, EX17, EX18, 5장 요청 표 · 입력 컨트롤, 6장 사유 길이 행) |
| Q7 | [Revoke]를 누를 수 있는 역할은 누구입니까? 프로토타입은 역할 조건 없이 Admin 역할(`ops`, `appr`, `co`) 모두에게 버튼을 보입니다. 승인 역할이 `co`이므로 `co`가 요청하면 다른 Compliance Officer가 승인해야 합니다. 요청자를 `ops`로 제한합니까? 제한한다면 다른 역할에게 [Revoke]를 숨기는지 비활성으로 두는지, 모달이 열린 뒤 역할이 바뀌면 제출 때 다시 확인하는지, 역할 확인과 사유 검사 중 무엇을 먼저 알리는지도 정해 주십시오. — D8에서 정한 부분(요청자 제한과 숨김 및 비활성 부분): (가) 모든 Admin 역할(ops, appr, co)에 허용한다(프로토타입). — D10에서 정한 부분(역할 확인과 사유 검사의 순서): 한 순서로 판정하고 첫 사유만 보인다: 권한 → 대상 상태 → 잠금 → 동시 변경 → 입력 검사. — D24에서 정한 부분(모달이 열린 뒤 역할 변경 부분): (a) 모달을 닫는다. | 문서대로: D8(ops·appr·co 모두 허용, 숨기거나 비활성으로 두지 않음), D10(권한 확인 → 사유 검사 순서), D24(모달이 열린 뒤 역할이 바뀌면 모달을 닫음). (테스트 판단: Claude) (반영: AC33, AC36, AC37, EX21, 6장 역할 범위 · 역할 변경 · 판정 순서 행) |
| Q8 | 공통 기준 B22("금액과 수량은 부동소수로 계산하지 않는다")는 specs/_baseline.md의 "API가 있는 변경" 절에 있습니다. API가 없는 이 화면의 금액 합산과 표시(AC4, AC11, AC17)에도 적용합니까? 현재 AC4는 "합산은 원래 단위(USDC) 정수 금액으로 한다"고 적었으나 근거가 없습니다(`sup`가 정수라는 전제도 기획 문서에 없습니다). 적용한다면 `sup`에 소수가 있을 때의 합산 단위와, 1,000,000으로 나눈 값의 반올림을 정수 연산으로 어떻게 할지 정해 주십시오. 적용하지 않는다면 프로토타입처럼 숫자 합 뒤 `fmt`로 표시합니다. | B22를 API가 없는 화면 계산에도 적용한다. (다) 금액은 USDC 최소 단위(소수 6자리) 정수로 계산하고, 비율 경계는 곱셈으로 바꿔 정수끼리 비교한다(예: debt×100 ≥ value×LLTV). 반올림은 표시할 때 한 번만 한다. (공통 결정 D4, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: 4장 용어 "금액 계산", AC4, AC11, AC17, 0장 추정 항목) |
| Q9 | 요약 Lending (active) 칸은 기획서 본문(화면 설명 A)이 "대여 잔액", 프로토타입(`lpStat`)과 1단계 화면은 공급 행 `st` Active만 합산("USDC 3.70M")으로 서로 다릅니다. 기획 문서 규칙(본문 우선)에 따라 Active와 Matured(만기 도래 · 미수령)의 `sup` 합으로 적었습니다(초기 데이터 "USDC 4.00M"). 이대로 확정합니까? 확정한다면 (1) 칸 이름 "Lending (active)"를 그대로 둘지 (2) Matured 행은 `sup`과 `recv`(만기 수령액) 중 무엇을 더할지 (3) 표의 Lending 칸과 모달 배너의 대여액(현재 Active만)도 같은 기준으로 바꿀지 정해 주십시오. 지금은 요약 합계와 행 Lending 합이 다릅니다. — D1에서 정한 부분(본문대로 확정 여부(세부 (1)~(3)은 남는다)): 범위(그 요소가 1단계에 있는지)는 공통 문서 2장(1단계 화면에 없는 요소는 2단계)을 따른다. 1단계에 있는 요소의 동작·값이 본문과 프로토타입에서 다르면 본문을 따른다. | 본문대로 Active와 Matured 행의 `sup` 합으로 확정한다. 칸 이름은 "Lending (active)" 그대로 두고, Matured 행도 `recv`가 아닌 `sup`을 더하며, 표의 Lending 칸과 Revoke 모달 배너의 대여액도 같은 기준으로 바꿔 요약 합계와 행 합을 맞춘다. (테스트 판단: Claude) (반영: R2, 4장 용어 "LP의 대여액" · "LP의 대여 잔액", AC4, AC11, AC17, EX1, EX3, EX7, EX12, 5.1, 0장) |
| Q10 | [Submit for approval]로 요청이 생긴 직후 목록과 요약을 바로 다시 그립니까((가) 제출 직후 다시 그림 (나) 화면을 다시 열 때만 바뀜)? (나)라면 [Revoke]가 남아 Q5의 중복 요청이 쉽게 생깁니다. 프로토타입 `closeM`의 다시 그리기 여부는 기획 문서에 없습니다. | (가) 반영 직후 다시 그려 필터를 적용한다. 다시 그린 뒤 검색어와 선택값은 유지한다. (공통 결정 D53, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC23, 6장 다시 그리는 시점 행. 이 화면에는 필터 · 검색이 없다) |
| Q11 | 이 화면에서 만든 요청, 감사 기록, `seq.req`, 그에 따른 "Revoke pending" 표시가 새로 고침 · 화면 이동 · 재시작 뒤에도 남습니까? (가) 메모리에만 두어 새로 고침하면 초기 데이터로 돌아감 (나) 브라우저 저장소 등에 유지 (다) FND-001이 정함 중 무엇입니까? E2E 테스트 기대값(EX9 · EX10의 `seq.req`)이 달라집니다. | (가) 메모리에만 둔다(새로 고침하면 예시 데이터 초기값). 열린 모달은 새로 고침·화면 주소 변경 때 닫는다. (공통 결정 D7, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC38, EX24, 5장 데이터 보관, 6장 새로 고침 행) |
| Q12 | Revoke 모달의 키보드 동작을 FND-001 공통 모달 규칙에 맡깁니까, 이 스펙에서 정합니까? 정한다면 열릴 때 포커스 위치(사유 칸 등), Esc와 바깥 클릭으로 닫히는지(닫히면 AC24와 같은 결과인지), 닫힌 뒤 포커스 위치(제출 뒤에는 [Revoke]가 없어집니다), "Enter a reason" 뒤 포커스 위치를 정해 주십시오. | FND-001 공통 모달 부품을 따른다. Esc로 닫고(Cancel과 같은 결과) 바깥 클릭으로는 닫지 않는다. 열 때 첫 입력 칸(없으면 첫 버튼)에 포커스, Tab 포커스는 모달 안에 가두고, 닫으면 연 버튼으로 포커스를 돌린다. 입력 칸 Enter는 아무 동작 없음, IME 조합 중 Enter는 무시한다. (공통 결정 D5, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC39, 6장 키보드 행. 제출 · 거절 뒤 포커스와 사유 칸 Enter의 줄바꿈은 Q17) |
| Q13 | LPS-002는 LPS-001을 선행 스펙으로 둡니다. LPS-002 구현 전 [+ Register LP]는 (가) 버튼만 두고 눌러도 아무 일이 없음 (나) 버튼을 LPS-002 때 넣음 (다) 빈 모달을 엶 중 무엇입니까? LPS-001 검증 때 AC28을 어떻게 판정할지도 정해 주십시오. | (나)+(다) 대상 화면으로 가는 버튼·행은 주소 이동까지만 하고(대상이 없으면 FND-001의 "Not built yet."), 대상 스펙의 모달은 열지 않는다. 이 스펙의 AC는 이동 요청까지만 판정하고 나머지는 대상 스펙에서 판정한다. (공통 결정 D16, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R11, AC28, 2장 제외, 6장 LPS-002 구현 전 행, 0장. 버튼을 누른 뒤 동작은 Q15) |
| Q14 | 긴 `inv`, `name`, `show`, `kyb`, `wallet`이 표 칸이나 모달 제목 "Revoke LP · {name}"을 넘칠 때 어떻게 보입니까? 표는 `.table-wrap` 가로 스크롤(AC7)로 충분한지, 칸 안 줄바꿈 · 말줄임인지, 모달 제목은 줄바꿈 · 말줄임인지 정해 주십시오(FND-001 공통 부품 규칙에 맡길 수도 있습니다). | (가) 말줄임으로 보이고 title 속성으로 전체 값을 보인다. 표는 .table-wrap 규칙으로 충분하다. 메뉴 숫자는 99+로 줄인다. (공통 결정 D28, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC40, 6장 긴 값 행. 메뉴 숫자는 FND-001 몫) |
| Q15 | (Q13 답 반영 중 생김) Q13 답(D16)은 화면 이동 버튼의 규칙이라, 모달을 여는 버튼인 [+ Register LP]에는 이동할 주소가 없습니다. 이 스펙은 Register LP 모달을 열지 않는 것까지만 적었습니다(AC28). LPS-002 구현 전 [+ Register LP]를 누르면 무엇이 일어납니까? (가) 아무 일도 없다(버튼은 보이고 누를 수 있으며 주소 · 모달 · 토스트 변화 없음) (나) 버튼을 `disabled`로 둔다 (다) 안내 토스트를 보인다(문구 포함). 이 스펙에서의 판정 기준도 정해 주십시오. | (가) 아무 일도 없다. 버튼은 보이고 누를 수 있지만 모달, 주소 변경, 토스트가 모두 없다. 판정: 누른 뒤 `location.hash`가 그대로이고 모달과 토스트가 생기지 않는다. 모달 연결은 LPS-002가 한다(MKT-001 Q13, EARN-001 Q25와 같게). (테스트 판단: Claude) (반영: R11, AC28, EX28, 6장 LPS-002 구현 전 행, 0장) |
| Q16 | (Q5 답 반영 중 생김) D13은 요청이 반영되는 첫 누름에서 [Submit for approval]을 비활성으로 두고 모달을 닫는다고 정했습니다. 사유가 비어 "Enter a reason"이 뜨고 모달이 남는 누름(AC19) 뒤에도 버튼을 비활성으로 둡니까, 사유를 고쳐 다시 누를 수 있게 둡니까? | 비활성으로 두지 않는다. 모달은 열린 채이고 사유를 적은 뒤 [Submit for approval]을 다시 누를 수 있다. (테스트 판단: Claude) (반영: AC41, EX25, 6장 "Enter a reason" 행) |
| Q17 | (Q12 답 반영 중 생김) D5는 "닫으면 연 버튼으로 포커스를 돌린다", "입력 칸 Enter는 아무 동작 없음"이라 정했습니다. 다음은 답으로 정할 수 없습니다. (1) 제출로 모달이 닫히면 다시 그린 행에 [Revoke]가 없습니다(AC23). 포커스는 어디로 갑니까(예: 그 행, 표, 본문 처음)? AC33 토스트로 닫혀 그 행이나 버튼이 없어진 경우도 같습니까? (2) 여러 줄 입력 칸인 사유 칸에서 Enter가 줄바꿈을 넣습니까, 아무것도 넣지 않습니까? D9는 줄바꿈을 공백으로 바꿔 저장한다고 정해 줄바꿈 입력을 전제합니다. (3) "Enter a reason" 토스트 뒤 포커스는 사유 칸에 둡니까, 누른 버튼에 그대로 둡니까? | (1) 제출과 AC33으로 모달이 닫히면 목록과 요약을 다시 그린다. 다시 그린 표에 같은 LP(`inv` 기준)의 [Revoke]가 있으면 포커스를 그 버튼으로, 없으면 `document.body`에 둔다. 역할 변경(AC37)으로 닫힐 때는 FND-001 R16 · AC118(Q38)대로 포커스를 돌리지 않는다. (2) 사유 칸은 여러 줄 칸이라 Enter는 줄바꿈을 넣고 제출하지 않는다(D5는 한 줄 입력 칸 규칙으로 읽는다. 기존 FND-001 구현도 input에서만 Enter를 막는다). (3) "Enter a reason" 토스트 뒤 포커스는 사유 칸 `lr2`에 둔다. (테스트 판단: Claude) [답 변경] (반영: AC42, AC44, EX19, EX27, 6장 키보드 행, 0장. AC39 · AC43은 바뀐 답과 같아 그대로) |
| Q18 | (개발 · 검증 중 생김) 화면을 그린 뒤 데이터가 바뀌어(다시 그리지 않음), [Revoke]를 누르는 순간 그 LP가 lpList에 없거나 AC14 조건(`st` Approved이고 해제 대기가 아님)을 잃었으면 무엇을 합니까? 스펙은 모달을 연 뒤의 변경(AC33, AC34)만 정했습니다. 함께 정할 것: 모달을 여는지, 토스트를 보이는지(문구 포함), 목록을 다시 그리는지, 포커스를 어디에 두는지. 재현: 화면을 연 뒤 `state.data.lpList[0].st = 'Revoked'`로 바꾸고 INV-L001 [Revoke]를 누른다. (현재 구현: 모달을 열지 않고 토스트 없이 목록과 요약을 다시 그린다. 포커스는 AC42 규칙대로 같은 `inv`의 [Revoke]가 있으면 그 버튼, 없으면 `document.body`이며, 다른 요소(예: `#role`)에 있던 포커스도 blur해 body로 옮긴다. EARN-002, BRW-002의 같은 경우와 맞췄다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC45, EX29, 6장 [Revoke] 누를 때 대상 변경 행) |
| Q19 | (개발 · 검증 중 생김) 공급 행 `sup`이 소수 6자리(USDC 최소 단위)를 넘는 값(예: 0.0000001)이 5.1의 "형식 이탈"에 들어갑니까? 공통 문서 7장은 `sup`의 자릿수를 정하지 않았고, 5.1의 형식 이탈 예시에도 없습니다. 들어가지 않는다면 이 화면에서 그 값을 어떻게 합산 · 표시할지(반올림, 버림 등) 정해 주십시오. (현재 구현: 형식 이탈로 보고 반올림 · 버림 없이 예외를 던져 화면이 그려지지 않는다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC46, EX30, 5.1, 6장 `sup` 자릿수 행, 0장) |
| Q20 | (검증 중 생김) 요약 3칸(Approved LPs, Open offers, Lending (active))의 배치를 스펙으로 정합니까? 스펙은 칸의 이름과 값만 정했습니다. (현재 구현: 세 칸을 FND-001 공통 `.stats` 격자로 묶어 한 줄 격자로 보인다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC47) |
| Q21 | (개발 · 검증 중 생김) AC40의 표 칸 말줄임이 시작되는 칸 폭을 스펙으로 정합니까? AC40은 말줄임과 `title`만 정했습니다. (현재 구현: LP · Shown to borrowers as 칸 200px, KYB 칸 120px, Wallet 칸 160px. 1280px에서 초기 데이터가 잘리지 않고 표가 `.table-wrap` 안에 맞게 정했다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC48) |
