# LPS-002: Liquidity Providers › Register LP (Modal)

- 상태: 승인
- 기획 문서: docs/planning/lps-register-lp.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 11개, AC 25개, 예시 11행, 미결 질문 12개
- 추정 항목
  - UI1, UI2, UI3, UI4, UI5, UI6, UI7 (5.3 화면 요소 id 값. 어느 값으로 정해도 사용자가 보는 결과는 같다)
  - AC19, 6절 "빠르게 두 번 누름" 행 (중복 제출 시 한 건만 생성. 사용자가 보는 결과가 달라지므로 Q12로 확정을 묻는다)
- 검토 반영(spec-review.md, spec-review-2.md)
  - 추가: R11 · AC23 · EX11(APR-002 승인 반영 뒤 `lpList` 행), AC24(제출만으로는 `lpList` 불변, 기존 AC19에서 분리), AC25(`at` 형식), 2절 "다른 스펙과의 경계"(`newReq`는 APR-002, `audit`는 FND-001, 진입은 LPS-001), Q6~Q12
  - 수정: AC19 · 6절 중복 요청 행 근거를 `[추정]`으로, EX10 값을 속성을 벗어나는 `a"><b>D</b>`로, EX7 · EX8에 `at`, Q1 · Q4 · Q5 질문 보강
  - 사람 답변 점검 대상: 없음(Q1~Q5 답변 없음)
- 기획 문서 안에서 서로 다른 곳
  - 화면 설명 B "하나라도 실패하면 승인 요청 불가"와 1단계 프로토타입(`UI.phase==="p1"`이면 `ok`가 표시 이름 입력만 본다)이 다르다. 1단계에서는 KYB 심사 중(Institution F)이나 POA 미완료(Institution E) 기관도 제출된다. 화면 설명의 "정책 · 확인 필요"는 자동 확인을 2단계로 두고 승인자가 확인한다고 적어 프로토타입과 맞지만, 범위 목록의 "KYB 미완료 기관의 처리"가 무엇을 뜻하는지 정할 수 없다. 한쪽을 고르지 않고 Q2로 올렸다.
  - 화면 설명 A·C에는 "LP Console login accounts … not here." 안내 문장이 없고 1단계 화면과 프로토타입에만 있다. 서로 어긋나는 내용은 아니어서 1단계 화면대로 R5에 넣었다.
- 범위에서 뺀 것
  - 자동 확인 표(KYB 완료 · 4항목 · 이미 LP 아님): 2단계(기획 문서 "이번 범위에서 빼는 것", 프로토타입 `acT`가 class `p2`)
  - 승인 · 반려, 승인 후 LP 목록(`lpList`) 반영과 Enter Gate 반영: APR-002가 맡는다(반영 뒤 LP 목록에 나타날 행만 R11로 밝혀 적었다)
  - 요청 생성 공통 함수 `newReq`: APR-002가 제공한다(apr-request-review.md 이번 범위)
  - 기관 온보딩: Investors 메뉴 범위
  - LP Console 로그인 계정 발급: 기존 Admin 계정 관리 범위(화면 안내 문장)
  - [+ Register LP] 버튼의 위치: LPS-001이 맡는다(공통 문서 3장 스펙 사이의 경계)

## 1. 목적

Ops가 Investors에서 온보딩된 기관 투자자 하나를 골라 차입자에게 보일 이름을 정하고, Compliance Officer가 검토할 LP 등록 승인 요청(`lp_register`)을 만든다.

## 2. 범위

### 포함

- Register LP 모달(화면 키 LPS-M1)의 구성: Institution 선택, KYB · Lending wallet 읽기 전용 표시, Shown to borrowers as 입력, 안내 문장, [Cancel] · [✕] · [Submit for approval]
- [Submit for approval]의 활성 조건
- 제출 시 승인 요청(`lp_register`) 한 건 생성: 유형, 대상, 요약 문구, payload
- KYB 미완료 기관을 골랐을 때의 처리(Q2 답변으로 확정)

### 제외

- 자동 확인 표(2단계)
- 승인 · 반려와 승인 후 반영(APR-002)
- 기관 온보딩(Investors 메뉴)
- LP Console 로그인 계정 발급(기존 Admin 계정 관리)
- [+ Register LP] 버튼의 위치와 LP List 화면(LPS-001)
- 화면 틀, 모달 공통 부품, 감사 기록 함수(FND-001)
- 요청 생성 공통 함수 `newReq`(채번, 요청 추가, 감사 기록 호출, 알림): APR-002가 제공한다
- 실제 체인 조회와 백엔드 연동(공통 문서 7장)

### 다른 스펙과의 경계

- 모달은 선행 스펙 LPS-001의 [+ Register LP]로 연다. 이 스펙은 별도 진입점을 두지 않고, AC는 LPS-001 · FND-001 · APR-002가 구현된 화면에서 판정한다(기획 문서 "선행 스펙": 선행 스펙이 맡는 부분을 다시 정의하지 않는다).
- 요청 생성은 APR-002가 제공하는 `newReq`를 5.2의 인자로 한 번 부르는 것으로 한다(docs/planning/apr-request-review.md 이번 범위 "요청 생성 공통 함수(newReq)"). 채번, 요청 목록 맨 앞 추가, 요청자 · 시각 · 상태 기록, 감사 기록, 알림은 `newReq`가 한다(공통 문서 8장).
- 감사 기록 함수 `audit`는 FND-001이 제공한다(공통 문서 3장 "감사 기록 함수는 FND-001").
- 요청 목록 · 감사 기록 · 채번값을 담는 상태가 새로 고침 뒤에 남는지는 Q10이다.

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | 모달을 열면 제목 "Register LP"와 닫기 버튼 [✕]을 보이고, Institution은 후보 목록의 첫 기관으로, Shown to borrowers as는 그 기관의 `name`으로 채운다 | [기획] 프로토타입 `registerLp` (`i:0, show:LP_CAND[0].name`), 1단계 화면 |
| R2 | Institution * 선택 상자는 후보 기관(`LP_CAND`)마다 `<inv> · <name>` 형식의 선택지를 데이터 순서대로 보이고, 아래에 "Institutional investors onboarded in Investors"를 보인다 | [기획] 화면 설명 A "Investors에서 온보딩된 기관 투자자 선택", 1단계 화면 SELECT |
| R3 | KYB와 Lending wallet은 선택한 기관의 `kyb`, `wallet` 값을 읽기 전용 칸으로 보인다. Lending wallet 아래에 "The institution's BitGo wallet from its investor record"를 보인다 | [기획] 화면 설명 A "KYB · 대여 지갑(BitGo)은 투자자 기록에서 읽기 전용", 1단계 화면 |
| R4 | Shown to borrowers as *는 편집 가능한 필수 입력이다. 아래에 "Display name borrowers see when they take an offer"를 보인다. Institution을 바꾸면 이 칸의 값을 새로 고른 기관의 `name`으로 바꾼다 | [기획] 화면 설명 A, 프로토타입 select `onchange` (`UI.rl.show=LP_CAND[UI.rl.i].name`) |
| R5 | 입력 칸 아래에 "LP Console login accounts for this institution are issued in the existing Admin account management, not here."를 보인다 | [기획] 1단계 화면, 프로토타입 `div.muted` |
| R6 | [Submit for approval]은 Shown to borrowers as 값의 앞뒤 공백을 뺀 길이가 0이면 비활성이다. 기관의 KYB · 4항목 상태에 따른 활성 조건은 Q2 답변으로 확정한다 | [기획] 프로토타입 `ok=(!AC()||…)&&d.show.trim()`, 화면 설명 "정책 · 확인 필요" |
| R7 | [Submit for approval]을 누르면 승인 요청 `lp_register` 한 건을 APR-002가 제공하는 `newReq`로 공통 문서 6장 형식과 8장 `newReq` 규칙대로 만들고(대상 · 요약 · payload는 5.2), 모달을 닫는다 | [기획] 프로토타입 Submit `onclick`, 화면 설명 C, 공통 문서 6장 · 8장, apr-request-review.md 이번 범위 |
| R8 | [Cancel]이나 [✕]를 누르면 요청을 만들지 않고 모달을 닫는다 | [기획] 프로토타입 `closeM()` |
| R9 | 1단계에서는 자동 확인 표(Auto check · Result)를 그리지 않는다 | [기획] 공통 문서 2장, 프로토타입 `acT`(class `p2`) |
| R10 | 데이터 값과 사용자 입력을 화면에 넣을 때 HTML로 해석하지 않고 글자 그대로 보인다 | [코드] CLAUDE.md 화면 규칙 `esc()` |
| R11 | 이 스펙이 만든 `lp_register` 요청이 APR-002의 승인 반영 뒤에는 승인 LP 목록(`lpList`) 끝에 행 하나가 더해진다: `inv` = `payload.inv`, `name` = `payload.name`, `show` = `payload.show`, `kyb` = `payload.kyb`에서 "Completed · "를 뺀 값, `st` = "Approved", `wallet` = `payload.wallet`. 반영 동작은 APR-002가 구현한다 | [기획] 공통 문서 3장 "반영 결과로 자기 화면에 나타나야 하는 변화는 … 밝혀 적는다", apr-request-review.md `applyReq` (`lp_register`) |

## 4. 수용 기준 (AC)

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | 역할 `ops`, 모달이 닫혀 있음 | Register LP 모달을 연다 | 모달 머리에 제목 "Register LP"와 버튼 [✕]가 있다 | [기획] 1단계 화면 `<mh>` |
| AC2 | R1 | 후보 목록이 1개 이상 | 모달을 연다 | Institution 선택값은 후보 목록의 첫 기관이고, Shown to borrowers as 값은 그 기관의 `name`과 같다 | [기획] 프로토타입 `registerLp` |
| AC3 | R1 | 모달을 한 번 열어 Institution과 표시 이름을 바꾼 뒤 닫음 | 모달을 다시 연다 | AC2의 초기 상태로 다시 채워진다 | [기획] 프로토타입 `registerLp`가 열 때마다 `UI.rl`을 새로 만든다 |
| AC4 | R2 | 후보 목록 n개 | 모달을 연다 | Institution 선택지가 n개이고, k번째 선택지 글자는 k번째 후보의 `inv`, " · ", `name`을 이은 것이다 | [기획] 프로토타입 `<option>` |
| AC5 | R2 | 모달이 열려 있음 | 화면을 읽는다 | Institution 라벨에 필수 표시 "*"가 있고, 선택 상자 아래에 "Institutional investors onboarded in Investors"가 있다 | [기획] 1단계 화면, 프로토타입 `fld(…,{req:1,h:…})` |
| AC6 | R3 | 임의의 기관을 선택함 | KYB, Lending wallet 칸을 읽는다 | 두 칸의 값은 선택한 후보의 `kyb`, `wallet`과 같다 | [기획] 프로토타입 `c.kyb`, `c.wallet` |
| AC7 | R3 | 모달이 열려 있음 | KYB, Lending wallet 칸에 글자를 입력해 본다 | 두 칸의 값이 바뀌지 않는다(읽기 전용) | [기획] 화면 설명 A "읽기 전용", 프로토타입 `readonly` |
| AC8 | R3 | 모달이 열려 있음 | 화면을 읽는다 | KYB, Lending wallet 라벨에는 "*"가 없고, Lending wallet 칸 아래에 "The institution's BitGo wallet from its investor record"가 있다 | [기획] 1단계 화면 |
| AC9 | R4 | 모달이 열려 있음 | 화면을 읽는다 | Shown to borrowers as 라벨에 "*"가 있고, 칸 아래에 "Display name borrowers see when they take an offer"가 있다 | [기획] 1단계 화면 |
| AC10 | R4 | 표시 이름을 임의의 값으로 고친 상태 | Institution을 다른 기관으로 바꾼다 | 표시 이름 칸의 값이 새로 고른 기관의 `name`으로 바뀌고, KYB · Lending wallet 값도 새 기관 값으로 바뀐다 | [기획] 프로토타입 select `onchange` |
| AC11 | R4 | 모달이 열려 있음 | 표시 이름 칸에 값을 입력한다 | 칸의 값이 입력한 값으로 바뀐다(편집 가능) | [기획] 화면 설명 A "Shown to borrowers as *" |
| AC12 | R5 | 모달이 열려 있음 | 화면을 읽는다 | 입력 칸들 아래, 버튼 줄 위에 R5의 안내 문장이 있다 | [기획] 1단계 화면, 프로토타입 `div.muted` |
| AC13 | R6 | 표시 이름의 앞뒤 공백을 뺀 길이가 0(빈 값 또는 공백만) | 칸을 벗어나 변경을 확정한다 | [Submit for approval]이 비활성이고, 눌러도 요청이 생기지 않는다(칸을 벗어나기 전의 판정과 Enter 키는 Q6, 비활성 표현은 Q9) | [기획] 프로토타입 `d.show.trim()` |
| AC14 | R6 | 표시 이름이 공백만이던 상태 | 공백이 아닌 글자를 하나 이상 넣고 칸을 벗어난다 | KYB · 4항목 조건(Q2)을 만족하는 기관이면 [Submit for approval]이 활성이 된다 | [기획] 프로토타입 `ok` |
| AC15 | R7 | 버튼이 활성, 요청 채번값 `seq.req`=N, 현재 역할 r | [Submit for approval]을 누른다 | 요청 목록 맨 앞에 요청 한 건이 더해진다. `id`는 "REQ-L-"와 N을 4자리로 0 채운 값, `type`은 `lp_register`, `status`는 "In Review", `by`는 r이다. `seq.req`는 N+1이 된다 | [기획] 공통 문서 8장 `newReq`, 6장 요청 형식 |
| AC16 | R7 | AC15와 같음 | [Submit for approval]을 누른다 | 새 요청의 `target`, `summary`, `payload`가 5.2의 규칙대로 선택한 기관과 그 시점의 표시 이름 값으로 채워진다 | [기획] 프로토타입 `newReq('lp_register',…)` |
| AC17 | R7 | AC15와 같음 | [Submit for approval]을 누른다 | 감사 기록 맨 앞에 `action` "Request created · LP registration", `target`은 요청의 `target`, `reason`은 요청의 `summary`, `who` · `role`은 현재 역할의 `name` · `label`인 기록 한 건이 더해진다 | [기획] 공통 문서 8장 `newReq`, `audit` |
| AC18 | R7 | AC15와 같음 | [Submit for approval]을 누른다 | "<요청 id> created — waiting in Approvals › Lending" 알림이 보이고 모달이 닫힌다 | [기획] 공통 문서 8장 `newReq`, 프로토타입 `closeM()` |
| AC19 | R7 | AC15와 같음 | [Submit for approval]을 빠르게 두 번 누른다 | 요청은 정확히 한 건만 생긴다(Q12) | [추정] 프로토타입이 제출 직후 모달을 닫는 결과에서 미루어 정함. 중복 제출 규칙은 기획 문서에 없다 |
| AC20 | R8 | 모달이 열려 있고 값을 바꾼 상태 | [Cancel] 또는 [✕]를 누른다 | 모달이 닫히고 요청 목록, 감사 기록, `seq.req`가 열기 전과 같다 | [기획] 프로토타입 `closeM()` |
| AC21 | R9 | 모달이 열려 있음, 어떤 기관을 골라도 | 화면을 읽는다 | "Auto check" 표와 Pass · Fail 배지가 없다 | [기획] 공통 문서 2장, 프로토타입 `acT` |
| AC22 | R10 | 표시 이름에 `<`, `>`, `&`, `"`가 섞인 값을 넣음 | 칸을 벗어나 화면이 다시 그려진다 | 칸에 입력한 글자가 그대로 보이고, 그 값으로 새 HTML 요소나 속성이 생기지 않는다 | [코드] CLAUDE.md 화면 규칙 |
| AC23 | R11 | 이 스펙으로 만든 `lp_register` 요청이 In Review | APR-002에서 `co` 역할이 그 요청을 승인한다 | `lpList` 끝에 R11의 규칙대로 채운 행 한 건이 더해지고, 기존 행은 바뀌지 않는다 | [기획] apr-request-review.md `applyReq` |
| AC24 | R7 | AC15와 같음 | [Submit for approval]을 누른다 | 승인 LP 목록(`lpList`)은 바뀌지 않는다(반영은 승인 뒤, R11) | [기획] 공통 문서 8장 `newReq`(요청 목록과 감사 기록만 바꾼다), 범위 제외 "승인 후 목록 반영" |
| AC25 | R7 | AC15와 같음 | [Submit for approval]을 누른다 | 새 요청의 `at`과 새 감사 기록의 `at`은 "MM-DD HH:MM" 형식(UTC)이고, 기준 시각(`SAMPLE.today`) 이상 기준 시각 + 1시간 미만의 분이다 | [기획] 공통 문서 8장 `now()` (`TODAY` + `Date.now()%3600000`) |

### 4.1 예시

예시 데이터 `web/data/sample.js` 초기값 기준이다(`seq.req`=13, 요청 1건, 역할 `ops`).

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | 모달을 연다 | 선택지 3개 "INV-L004 · Institution D", "INV-L005 · Institution E", "INV-L006 · Institution F". 선택값 "INV-L004 · Institution D", KYB "Completed · 2026-11-20", Lending wallet "0x9ab1…3f20", 표시 이름 "Institution D", [Submit for approval] 활성 | AC2, AC4, AC6, AC14 |
| EX2 | EX1에서 Institution을 "INV-L005 · Institution E"로 바꾼다 | KYB "Completed · 2026-11-25", Lending wallet "0x2c77…e810", 표시 이름 "Institution E" | AC6, AC10 |
| EX3 | EX1에서 Institution을 "INV-L006 · Institution F"로 바꾼다 | KYB "In review", Lending wallet "—", 표시 이름 "Institution F". 버튼 상태는 Q2 답변으로 확정한다 | AC6, AC10 |
| EX4 | EX1에서 표시 이름을 "Inst D Capital"로 고친 뒤 Institution을 "INV-L005 · Institution E"로 바꾼다 | 표시 이름 "Institution E" | AC10 |
| EX5 | EX1에서 표시 이름을 빈 값으로 고친다 | [Submit for approval] 비활성 | AC13 |
| EX6 | EX1에서 표시 이름을 공백 3칸으로 고친다 | [Submit for approval] 비활성 | AC13 |
| EX7 | EX1에서 표시 이름을 "Inst D Capital"로 고치고 [Submit for approval]을 누른다 | 요청 목록 2건, 맨 앞 요청: `id` "REQ-L-0013", `type` "lp_register", `target` "INV-L004 · Institution D", `summary` "Register LP · shown as Inst D Capital", `payload` {`inv` "INV-L004", `name` "Institution D", `kyb` "Completed · 2026-11-20", `wallet` "0x9ab1…3f20", `show` "Inst D Capital"}, `by` "ops", `status` "In Review", `at`은 "11-17 08:"로 시작(분 00~59는 실행 시각에 따름). `seq.req` 14 | AC15, AC16, AC25 |
| EX8 | EX7과 같음 | 감사 기록 1건: `who` "Ops Lee", `role` "Ops · requester", `action` "Request created · LP registration", `target` "INV-L004 · Institution D", `reason` "Register LP · shown as Inst D Capital", `at`은 "11-17 08:"로 시작. 알림 "REQ-L-0013 created — waiting in Approvals › Lending". 모달 닫힘. `lpList` 3건 그대로 | AC17, AC18, AC24, AC25 |
| EX9 | EX1에서 Institution을 바꾸고 [Cancel]을 누른다 | 요청 목록 1건, 감사 기록 0건, `seq.req` 13 | AC20 |
| EX10 | EX1에서 표시 이름을 `a"><b>D</b>`로 고친다 | 칸에 `a"><b>D</b>` 글자가 그대로 보이고, 모달 안에 굵은 글씨 요소가 생기지 않는다 | AC22 |
| EX11 | EX7의 요청 REQ-L-0013을 역할 `co`로 APR-002에서 승인한다 | `lpList` 4건, 마지막 행 {`inv` "INV-L004", `name` "Institution D", `show` "Inst D Capital", `kyb` "2026-11-20", `st` "Approved", `wallet` "0x9ab1…3f20"}. 앞의 3건은 그대로 | AC23 |

## 5. 인터페이스·데이터 변경

새 API, DB 스키마, 이벤트는 없다. 예시 데이터의 필드 이름과 뜻은 바꾸지 않는다.

### 5.1 입력 계약

- 보장하는 곳: Q1 답변으로 확정한다. 후보 기관 데이터(`LP_CAND`), 승인 LP 목록(`lpList`), 요청 목록(`requests`)의 형식을 데이터 계층(현재 `web/data/sample.js`, 나중에 백엔드 응답)이 보장하는지, 이 기능이 처리해야 하는지 기획 문서와 코드로 정할 수 없다. 사용자 입력인 표시 이름은 이 기능이 처리한다(R6: 공백만 있는 값은 제출하지 않는다).
- 실제로 들어올 수 있는 형식 이탈
  - 후보 목록이 비어 있음(온보딩된 기관이 없음)
  - 지갑이 없는 기관: `wallet`이 "—"(예시 Institution F)
  - KYB가 완료되지 않은 기관: `kyb`가 "Completed"로 시작하지 않음(예시 "In review"). 처리는 Q2

### 5.2 승인 요청 `lp_register`

요청 한 건의 형식은 공통 문서 6장, 생성 규칙(채번, `by`, `at`, `status`, 감사 기록, 알림)은 공통 문서 8장 `newReq`를 따른다. 이 스펙이 정하는 값은 아래와 같다. c는 제출 시점에 선택된 후보 기관, s는 제출 시점의 표시 이름 칸 값이다.

| 필드 | 값 | 근거 |
|---|---|---|
| `type` | `lp_register` | [기획] 프로토타입, 공통 문서 6장 |
| `target` | c.`inv` + " · " + c.`name` | [기획] 프로토타입 |
| `summary` | "Register LP · shown as " + s (앞뒤 공백 처리는 Q5) | [기획] 프로토타입 |
| `payload.inv` | c.`inv` | [기획] 프로토타입 |
| `payload.name` | c.`name` | [기획] 프로토타입 |
| `payload.kyb` | c.`kyb` 원문(예: "Completed · 2026-11-20") | [기획] 프로토타입 |
| `payload.wallet` | c.`wallet` 원문 | [기획] 프로토타입 |
| `payload.show` | s (앞뒤 공백 처리는 Q5) | [기획] 프로토타입 |

- 승인 역할(`co`)과 승인 확인 항목(LP agreement signed, KYB and the 4 KYC items complete, Display name checked)은 공통 문서 6장 `RT.lp_register` 그대로다. `MANCK`에 `lp_register`가 없으므로 1단계에서도 원래 문구를 쓴다.
- `payload.kyb`는 "Completed · 날짜" 형식이고 `lpList.kyb`는 날짜만 있다. 승인 후 `lpList`로 옮길 때 "Completed · "를 빼는 변환은 APR-002의 `applyReq`가 하고, 그 결과는 R11이다.
- 요청은 APR-002의 `newReq(type, target, summary, payload)`를 위 값으로 한 번 불러 만든다.

### 5.3 화면 요소 id

CLAUDE.md는 모든 입력 컨트롤에 고정 id를 요구한다. 테스트가 쓰는 값이다.

| ID | 요소 | id | 근거 |
|---|---|---|---|
| UI1 | Institution 선택 상자 | `rl-inst` | [추정] |
| UI2 | KYB 칸 | `rl-kyb` | [추정] |
| UI3 | Lending wallet 칸 | `rl-wallet` | [추정] |
| UI4 | Shown to borrowers as 칸 | `rl-show` | [추정] |
| UI5 | [Cancel] | `rl-cancel` | [추정] |
| UI6 | [Submit for approval] | `rl-submit` | [추정] |
| UI7 | [✕] | `rl-close` | [추정] |

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 | 근거 |
|---|---|---|
| 표시 이름이 빈 값이거나 공백만 있음 | [Submit for approval] 비활성, 요청을 만들지 않는다 | [기획] 프로토타입 `d.show.trim()` |
| 표시 이름을 고친 뒤 Institution을 바꿈 | 표시 이름이 새 기관의 `name`으로 덮어써진다 | [기획] 프로토타입 select `onchange` |
| KYB 심사 중이거나 4항목 중 미완료가 있는 기관을 고름 | Q2 답변으로 확정한다 | 미결 Q2 |
| 이미 승인 LP이거나, 같은 기관의 `lp_register` 요청이 검토 중이거나, 해제(Revoked)된 LP인 기관 | Q3 답변으로 확정한다 | 미결 Q3 |
| `ops`가 아닌 역할이 모달을 열거나 제출함(권한 없음) | Q4 답변으로 확정한다 | 미결 Q4 |
| 후보 목록이 비어 있음 | Q1 답변으로 확정한다 | 미결 Q1 |
| [Submit for approval]을 빠르게 두 번 누름(중복 요청) | 요청은 한 건만 생긴다(Q12) | [추정] 프로토타입이 제출 직후 모달을 닫는 결과에서 미루어 정함 |
| 표시 이름을 비우고 칸을 벗어나기 전에 버튼을 누르거나 표시 이름 칸에서 Enter를 누름 | Q6 답변으로 확정한다 | 미결 Q6 |
| 표시 이름이 매우 길거나 제로폭 공백 · 제어 문자만 있음 | Q7 답변으로 확정한다 | 미결 Q7 |
| 표시 이름이 기존 LP · 다른 후보의 이름과 같거나, 지갑이 기존 LP의 지갑과 같음 | Q8 답변으로 확정한다 | 미결 Q8 |
| 모달이 열린 채 화면 이동 · 역할 변경 · 새로 고침, 제출한 요청의 새로 고침 뒤 유지 | Q10 답변으로 확정한다 | 미결 Q10 |
| DAP 계열사 기관을 고름(결정 대기 "계열사 LP") | Q11 답변으로 확정한다 | 미결 Q11 |
| 외부 호출 실패 | 해당 없음. 기관 정보는 모의 데이터를 읽고 요청은 화면 데이터에 더하며 체인 · 백엔드 호출이 없다 | [기획] 공통 문서 7장 "체인에서 읽기는 모의 데이터 조회로 대신" |
| 표시 이름에 HTML 특수 문자가 있음 | 글자 그대로 보이고 HTML로 해석하지 않는다 | [코드] CLAUDE.md `esc()` |
| 제출하지 않고 [Cancel] · [✕]로 닫음 | 요청 목록, 감사 기록, 채번값이 바뀌지 않는다 | [기획] 프로토타입 `closeM()` |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 입력 계약: 후보 기관(`LP_CAND`), `lpList`, `requests`의 형식(필드 누락, 다른 타입)을 데이터 계층이 보장한다고 보고 이 스펙에서 다루지 않아도 되는가? 그리고 후보 목록이 비어 있을 때 모달은 무엇을 보이는가(예: 선택 상자를 비우고 [Submit for approval] 비활성, 또는 안내 문장)? 기획 문서와 프로토타입에 정의가 없다. 이 기능이 처리한다면 `seq.req`가 음수 · 숫자 아님이거나 기존 요청 `id`와 겹칠 때, 현재 역할 키가 `ROLES`에 없을 때, 후보 `inv`가 중복될 때의 동작도 정해야 한다. `name`이 빈 후보는 표시 이름 초기값이 빈 값이 되어 버튼이 비활성(AC13)인데 이것이 의도한 결과인가? — D2에서 정한 부분(형식 보장 부분(후보 0건 표시는 '빈 목록' 묶음)): (가) 앞단이 보장한다. 형식 검증 위치는 web/data/ 모듈 경계(나중에 백엔드 응답 스키마 검증)로 하고, 화면은 형식이 맞는 입력만 받는다. 화면 스펙에서 형식 이탈 처리는 범위 밖이다. — D37에서 정한 부분(후보 목록이 비었을 때): FND-001 표 부품의 빈 표 표시("No results")를 따른다. | 문서대로: D2(형식은 앞단 보장), D37(후보가 없으면 FND-001 빈 표시 "No results"). `name`이 빈 후보는 표시 이름 초기값이 빈 값이라 [Submit for approval]이 비활성인 결과(AC13)를 의도로 확정한다. (테스트 판단: Claude) |
| Q2 | 범위의 "KYB 미완료 기관의 처리"는 1단계에서 무엇인가? 프로토타입 1단계는 KYB "In review"이고 지갑이 "—"인 Institution F와 POA 미완료인 Institution E도 제출할 수 있게 두고 승인자가 확인 항목으로 거른다. 화면 설명 B는 "하나라도 실패하면 승인 요청 불가"라고 적었지만 B는 2단계 자동 확인이다. 다음 중 무엇인가? (a) 프로토타입대로 모두 제출 가능, KYB · 지갑 값만 보인다 (b) KYB가 "Completed"로 시작하지 않거나 지갑이 없으면 제출 불가(4항목은 화면에 값이 없으므로 승인자 확인) (c) 그 밖의 처리. (b)라면 비활성 이유를 화면에 보이는지, 보인다면 문구도 정해야 한다 | (b) 선택은 되지만 제출을 막고 "KYB not completed"를 보인다. (공통 결정 D56, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q3 | 이미 Approved LP인 기관, 같은 기관의 `lp_register` 요청이 In Review인 기관, Revoked LP인 기관을 후보 목록에서 빼는가, 골라도 제출을 막는가, 그대로 제출하게 두는가? 화면 설명 B의 "이미 LP 아님"은 2단계 자동 확인이고, 프로토타입 1단계는 막지 않으며 같은 기관의 요청을 여러 번 만들 수 있다 | (a) 막지 않고 승인자가 확인한다(프로토타입). (공통 결정 D20, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q4 | Register LP 모달을 열고 제출할 수 있는 역할은 무엇인가? 1단계 화면은 역할 `ops`로 그렸지만 프로토타입은 역할을 검사하지 않는다. `co`가 제출하면 자기 요청을 승인할 수 없어(공통 문서 4장) 다른 `co`가 있어야 한다. 허용하지 않는 역할에서는 버튼을 숨기는가, 비활성으로 두는가, 열 수는 있고 제출만 막는가? (버튼 표시는 LPS-001 범위일 수 있다) 제출을 막는다면 권한 검사와 표시 이름 검사가 함께 걸릴 때 어느 쪽을 먼저 보이는가? — D8에서 정한 부분(허용 역할과 숨김 및 비활성 부분): (가) 모든 Admin 역할(ops, appr, co)에 허용한다(프로토타입). — D10에서 정한 부분(권한 검사와 이름 검사의 순서): 한 순서로 판정하고 첫 사유만 보인다: 권한 → 대상 상태 → 잠금 → 동시 변경 → 입력 검사. | 문서대로: D8(ops·appr·co 모두 열고 제출 가능, 숨기거나 비활성으로 두지 않음), D10(권한 검사 → 표시 이름 검사 순서, 첫 사유만). (테스트 판단: Claude) |
| Q5 | 표시 이름의 앞뒤 공백을 `payload.show`와 `summary`에 넣기 전에 빼는가? 프로토타입은 활성 판정에만 trim을 쓰고 저장은 입력값 그대로 한다. 차입자에게 보이는 이름이 달라질 수 있다. 가운데 연속 공백을 하나로 줄이는지도 정한다 | (나) 앞뒤 공백을 지우고 저장하며 공백만이면 빈 값으로 본다. 공백 범위는 JS trim() 기준, 가운데 공백은 그대로 둔다. (공통 결정 D11, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q6 | [Submit for approval] 활성 상태를 언제 다시 판정하는가? (a) 키 입력마다(IME 조합 중 판정 방식도 정함) (b) 칸을 벗어날 때 + 누르는 순간 한 번 더 판정해 trim 길이 0이면 요청을 만들지 않음 (c) 프로토타입처럼 칸을 벗어날 때만(`onchange`). (c)이면 칸을 비운 직후 곧바로 누를 때 이전 활성 상태가 남을 수 있다. 그리고 표시 이름 칸에서 Enter를 누르면 제출하는가, 아무 동작도 하지 않는가? — D5에서 정한 부분(Enter 부분): FND-001 공통 모달 부품을 따른다. Esc로 닫고(Cancel과 같은 결과) 바깥 클릭으로는 닫지 않는다. 열 때 첫 입력 칸(없으면 첫 버튼)에 포커스, Tab 포커스는 모달 안에 가두고, 닫으면 연 버튼으로 포커스를 돌린다. 입력 칸 Enter는 아무 동작 없음, IME 조합 중 Enter는 무시한다. — D23에서 정한 부분(반영 시점 부분): (a) 입력할 때마다 반영한다. IME 조합 중에는 판정을 미루고 compositionend 뒤 판정한다. 누르는 순간 현재 값으로 한 번 더 판정한다. | 문서대로: D23(입력할 때마다 판정, IME 조합 중은 compositionend 뒤 판정, 누르는 순간 한 번 더 판정), D5(표시 이름 칸 Enter는 아무 동작 없음). (테스트 판단: Claude) |
| Q7 | 표시 이름의 최대 길이와 허용 문자는? (a) 제한 없음 (b) 최대 n자(입력을 막는가, 초과 시 비활성인가, 문구는). JS `trim()`은 제로폭 공백(U+200B)을 지우지 않아 지금 규칙으로는 제로폭 공백만 있는 값도 활성이 된다. 제어 문자를 붙여 넣은 값도 함께 정한다 — D9에서 정한 부분(최대 길이 부분): 상한 500자(JS length), 입력 칸 maxlength로 더 입력하지 못하게 막는다. 줄바꿈은 공백 하나로 바꿔 저장한다. — D11에서 정한 부분(U+200B 및 제어 문자 부분): (나) 앞뒤 공백을 지우고 저장하며 공백만이면 빈 값으로 본다. 공백 범위는 JS trim() 기준, 가운데 공백은 그대로 둔다. | (a) 허용 문자는 제한하지 않는다. 길이는 D9(500자), 공백 판정은 D11(JS trim() 기준)만 적용하므로 제로폭 공백만 있는 값도 활성으로 둔다. (테스트 판단: Claude) |
| Q8 | 표시 이름이 기존 LP(`lpList[].show`, Revoked 포함)나 다른 후보의 `name`과 같을 때, 또는 지갑이 기존 LP의 `wallet`과 같을 때 (a) 허용하고 승인자가 "Display name checked"로 거름 (b) 비교 규칙(대소문자 · 공백 무시 여부)을 정해 비활성 또는 경고. (b)이면 문구도 정한다 | (a) 허용하고 승인자가 확인한다(프로토타입). (공통 결정 D41, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q9 | 비활성 [Submit for approval]을 `disabled` 속성으로 두는가(키보드 포커스가 가지 않음), `aria-disabled="true"`와 클릭 무시로 두는가(포커스가 감)? 읽기 전용 KYB · Lending wallet 칸을 편집 칸과 구분하는 표현이 필요한가? 프로토타입은 `disabled`, `readonly` 속성을 쓰고 1단계 화면 덤프의 세 칸은 모두 `INPUT type=text`다. 테스트가 "비활성"과 "읽기 전용"을 무엇으로 판정할지가 이 답에 걸린다 — D6에서 정한 부분(비활성 부분(읽기 전용 표현은 남는다)): (가) disabled 속성. 비활성 이유가 있으면 옆에 짧은 글자(예: Pending)를 함께 보여 색만으로 구분하지 않는다. | 비활성 Submit은 D6대로 disabled 속성이다. KYB·Lending wallet 칸은 프로토타입대로 readonly 속성으로 두고 별도 표현을 더하지 않으며, 테스트는 disabled·readonly 속성으로 판정한다. (테스트 판단: Claude) |
| Q10 | 상태 유지: 제출한 요청 · 감사 기록 · `seq.req`가 새로 고침 뒤에도 남는가(메모리만, 또는 localStorage 등)? 모달이 열린 채 화면 이동 · 역할 변경 · 새로 고침을 하면 모달과 입력값은 어떻게 되는가? 공통 문서 7장은 백엔드 연동을 범위 밖으로 두었고, 상태 보관과 모달 공통 동작이 FND-001 범위인지도 기획 문서로 정할 수 없다 — D7에서 정한 부분(데이터 유지와 모달 처리 부분): (가) 메모리에만 둔다(새로 고침하면 예시 데이터 초기값). 열린 모달은 새로 고침·화면 주소 변경 때 닫는다. — D24에서 정한 부분(역할 변경 부분): (a) 모달을 닫는다. | 문서대로: D7(메모리에만 두고 새로 고침·화면 주소 변경 때 열린 모달을 닫음), D24(역할이 바뀌면 모달을 닫음). (테스트 판단: Claude) |
| Q11 | 공통 문서 9장 결정 대기 "계열사 LP"와 LPS-01 기획 "[결정 대기] DAP 계열사 LP 허용 — 결정 전 등록 불가"를 이 모달에 어떻게 적용하는가? (a) 결정 전에는 계열사 기관을 후보에서 빼거나 제출을 막는다(이유 문구 필요) (b) 이 모달에서는 막지 않고 승인자가 확인한다 (c) 결정이 날 때까지 이 스펙은 계열사 처리를 다루지 않는다. (a)이면 `LP_CAND`에 계열사 여부 필드가 없으므로 추가할 필드(5장)도 정해야 한다 — D3에서 정한 부분(계열사 LP): (가) 결정 전까지 현재 예시 데이터·프로토타입 값과 문구로 1단계를 개발한다. | (b) D3 (가)에 따라 계열사 LP 결정 전까지 이 모달에서는 막지 않고 승인자가 확인한다. `LP_CAND`에 계열사 필드를 더하지 않는다. (테스트 판단: Claude) |
| Q12 | AC19와 6절 중복 요청 행의 `[추정]`(버튼을 빠르게 두 번 눌러도 요청은 한 건만 생긴다)을 그대로 확정하는가? 기획 문서에 중복 제출 규칙은 없고, 프로토타입은 제출 직후 모달을 닫을 뿐이다 | (a)+(b) 첫 누름에서 버튼을 비활성으로 두고 모달을 닫아 한 번만 반영한다. 요청은 한 건, seq.req는 1만 증가한다. (공통 결정 D13, 테스트 판단: Claude, 루피 위임 2026-12-16) |
