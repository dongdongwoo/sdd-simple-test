# EARN-004: Earn › Vault Detail — Overview · Depositors

- 상태: 승인
- 기획 문서: docs/planning/earn-vault-detail.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 15개, AC 65개, 예시 47행, 미결 질문 47개(답이 없는 것 0개)
- 추정 항목: 없음. AC24의 검색 입력 칸 id(`dq`)는 Q47 답변으로 `[답변 Q47]`이 되었다. Vault gate 결정 규칙(AC17)은 공통 문서 8장 `vVG`, `gname` 정의로 근거를 `[기획]`으로 바꿨다.
- Q36~Q47 답변(모두 "현재 구현대로")을 반영했다: AC5, AC24, AC27, AC29, AC31, AC51, AC56 수정, AC58~AC65 추가, EX43~EX47 추가.
- 답변 전에는 판정할 수 없는 부분: 없음
- Q21 답변이 바뀌어(정수부 상한 없음, 공통 결정 D43 유지) 이전 반영의 "정수부 1~9자리" 제한을 지우고 Q4 · Q17 답변의 철회 표시를 거뒀다(AC31, EX31, EX37).
- Q30 답변으로 Q5 답변의 "0 이상이면 `+`를 붙여 ok 색조"를 0에 대해 철회했다. 반올림한 값이 0이면 "0.00"(`+` 없음, neu 토큰 색)이다(AC27, AC37, AC55).
- Q29 답변이 바뀌어 요청 생성 함수(`web/lib/`)는 요청을 만들어 넣고 `seq.req`를 늘리는 부분만 맡고, 토스트와 감사 기록 패널 다시 그리기는 화면(`web/app.ts`)이 한다(R15, AC54, AC56).
- 기획 문서 안에서 서로 다른 곳
  - 신규 예치 재개 버튼 글자: 화면 설명은 "[Reopen]", 프로토타입은 "Reopen new deposits". Q2 답변(본문 우선)으로 "Reopen"을 썼다(AC7).
  - Overview 요약 카드: 화면 설명은 "목록 항목 · 볼트 게이트 · 마켓별 배분 비중 · 수익률 시계열", 1단계 화면은 TVL · Available liquidity · APY · Depositors · Vault gate만 있다. 수익률 시계열은 1단계 화면에 없어 2단계로 보고 뺐다. Q11 답변으로 1단계 화면의 다섯 칸으로 확정했다(R5).
  - Depositors 요약의 Depositors 값은 볼트의 `dapN`(142), 표 제목의 건수와 On hold는 예치자 목록(3행)에서 센다. Q7 답변으로 프로토타입대로 두었다(R7, AC20).
  - Depositors 표의 행 클릭: 화면 설명 D는 Investor Detail 이동, 기획 문서 범위는 "Investor 상세 화면 이동"을 제외하고 프로토타입 행에는 클릭 동작이 없다. Q13 답변(1단계 화면에 없는 요소는 2단계)으로 행 클릭을 만들지 않는다(AC28).
- 분할 제안(AC 65개): (1) 머리 · 잠금 · 탭 · 주소(R1~R4, R12~R14: AC1~AC14, AC34, AC35, AC38, AC40, AC41 중 Export CSV, AC44, AC46, AC52, AC63, AC64, AC65 중 머리), (2) Overview(R5, R6: AC15~AC19, AC47 중 alloc, AC65 중 요약), (3) Depositors(R7~R9: AC20~AC28, AC36, AC37, AC43, AC47 중 예치자, AC50, AC53, AC55, AC65 중 요약 · 필터), (4) Edit vault 모달과 요청 생성(R10, R11, R15: AC29~AC33, AC39, AC41 중 Edit, AC42, AC45, AC48, AC49, AC51, AC54, AC56~AC62, AC65 중 모달). (4)는 (1)의 잠금 표시에 기대므로 (1) 뒤에 한다.
- 범위에서 뺀 것
  - History 탭: 2단계(공통 문서 2장, 기획 문서 범위).
  - Overview의 수익률 시계열: 1단계 화면에 없다(2단계).
  - Exposed, New deposits 버튼을 눌렀을 때의 조작(사유 입력, 즉시 반영, 승인 요청)과 그 뒤 화면 갱신: EARN-002가 맡는다(공통 문서 3장 표에서 EARN-002의 선행 스펙에 EARN-004가 있다). 이 스펙은 버튼의 표시와 자리(잠금 포함)만 정한다(AC5~AC9).
  - Investor Detail 이동과 행 클릭: 기획 문서 범위에서 제외, 1단계 화면에 없는 요소(Q13).
  - 실제 CSV 파일 생성: 1단계 범위 밖(Q3).
  - 데이터 형식 이탈 처리: 앞단이 보장한다(Q1, 5.1).
  - 예치자 통지 상태 · 재발송: 공통 알림 모듈 소관(화면 설명 "정책 · 확인 필요"). 예시 데이터의 `depositors[].notice`는 화면에 쓰지 않는다.
  - 승인 · 반려와 승인 후 반영: APR-002가 맡는다. 이 스펙은 반영 뒤의 표시를 볼트 값과 요청 상태라는 데이터 조건으로만 정한다(AC34).

## 1. 목적

운영자가 Earn 볼트 한 개의 상태, 마켓별 배분, 예치자 현황을 한 화면에서 확인하고, 볼트의 Display Name과 Min Deposit 변경을 승인 요청으로 올릴 수 있게 한다.

## 2. 범위

### 포함

- 머리: 뒤로 가기, Vault 이름, 상태 배지, Exposed 배지, ID · Curator · 주소 · Min deposit 줄, 버튼 4개의 표시와 잠금
- 승인 대기 배너와 편집 잠금
- 탭: Overview, Depositors
- Overview: 요약 카드(TVL, Available liquidity, APY, Depositors, Vault gate), Allocation by market 표(집중 표시 포함)
- Depositors: 요약 2칸, 필터 2개(Investor, Hold), 예치자 표(열 8개)
- [Edit]: Edit vault 모달과 승인 요청(`vault_change`) 생성
- [Export CSV] 버튼(토스트만, Q3)
- 화면 주소의 볼트 id가 데이터에 없을 때의 안내(Q1)
- 공통 요청 생성 함수(공통 문서 8장 `newReq` 정의 중 요청을 만들어 넣고 `seq.req`를 늘리는 부분, 볼트 전용이 아님, Q29)
- 머리 아래 줄의 긴 주소 줄바꿈(FND-001 머리를 쓰는 모든 화면의 아래 줄에 함께 적용, Q45)

### 제외

- History 탭(2단계)
- Overview 수익률 시계열(2단계)
- Exposed, New deposits 버튼을 눌렀을 때의 조작과 그 뒤 화면 갱신(EARN-002)
- Investor Detail 이동과 Depositors 표의 행 클릭 동작(1단계 화면에 없는 요소, Q13)
- 실제 CSV 파일 생성(Q3)
- 데이터 형식 이탈 처리(앞단이 보장한다, Q1)
- 예치자 통지 상태 · 재발송(공통 알림 모듈)
- 승인 · 반려 · 승인 후 반영(APR-002)
- 화면 틀, 메뉴, 화면 주소, 공통 부품(카드, 표, 배지, 모달, 토스트), 감사 기록 함수(FND-001이 제공한다)

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | 머리에 뒤로 가기 버튼, 볼트 이름, 상태 배지, Exposed 배지, ID · Curator · 주소 · Min deposit 줄을 보인다 | [기획] 이번 범위 "머리", 프로토타입 `vVault` `ph(...)` |
| R2 | 머리에 Export CSV, Edit, Exposed, New deposits 버튼을 보이고, Exposed · New deposits 버튼의 글자는 볼트 상태에 따라 바뀐다. 이 스펙은 두 버튼의 표시와 자리만 정하고, 눌렀을 때의 조작과 그 뒤 화면 갱신은 EARN-002가 정한다 | [기획] 화면 설명 A, 이번 범위 "이 스펙은 버튼의 표시만 정한다", 프로토타입 `acts`, 공통 문서 3장 "스펙 사이의 경계" |
| R3 | 볼트를 대상으로 하는 승인 대기 요청이 있으면 배너를 보이고 Edit, Exposed, New deposits 버튼을 잠근다 | [기획] 프로토타입 `pendingFor`, 공통 문서 5장 "승인 대기 중인 요청이 있으면 그 대상의 토글은 잠긴다" |
| R4 | 탭은 Overview, Depositors 두 개이고 처음에는 Overview를 보인다 | [기획] 1단계 화면, 프로토타입 `tab` 결정과 `UI.phase==="p1"` 분기 |
| R5 | Overview 요약 카드에 TVL, Available liquidity(금액과 비율), APY, Depositors, Vault gate를 보인다. 화면 설명 B의 "목록 항목"은 1단계 화면의 이 다섯 칸으로 본다 | [기획] 1단계 화면 EARN-02:Overview, 프로토타입 Overview `kv`, [답변 Q11] |
| R6 | Overview에 Allocation by market 표를 보이고 비중 50% 이상인 마켓에 Concentration 표시를 붙인다 | [기획] 화면 설명 B "마켓별 배분 비중(cap · 만기 · 집중도)", 프로토타입 `a[1]>=50` |
| R7 | Depositors 탭 위에 Depositors 수와 On hold 수를 보인다. 예치자 목록은 그 볼트의 전체 예치자로 보고, Depositors는 볼트의 `dapN`, On hold는 예치자 목록에서 센다 | [기획] 1단계 화면 EARN-02, 프로토타입 `stats`, [답변 Q7] |
| R8 | Depositors 탭에 Investor ID / Name 검색과 Hold 선택 필터를 두고 둘 다 맞는 예치자만 표에 보인다 | [기획] 화면 설명 C "Investor · Hold만", 프로토타입 `list` 필터 |
| R9 | Depositors 표에 걸러진 예치자를 8개 열로 보이고 제목에 건수를 보인다 | [기획] 1단계 화면 EARN-02 표, 프로토타입 Depositors `table` |
| R10 | Edit 버튼으로 Edit vault 모달을 열어 Display Name과 Min Deposit을 입력받는다 | [기획] 화면 설명 A "[Edit] Display Name · Min Deposit 변경 요청", 프로토타입 `editVault` |
| R11 | 모달에서 제출하면 `vault_change` 승인 요청을 만든다 | [기획] 화면 설명 A "변경 요청 → 승인", 프로토타입 `newReq('vault_change',...)`, 공통 문서 6장 |
| R12 | 이 화면은 볼트의 현재 `name`, `min`과 `requests`의 상태로 그린다. APR-002의 승인 반영 뒤에는 볼트 값이 바뀌고 요청이 "In Review"가 아니게 되므로, 바뀐 이름과 Min deposit을 보이고 배너와 잠금이 없다 | [기획] 화면 설명 A "변경 요청 → 승인", 공통 문서 3장 "스펙 사이의 경계", 프로토타입 `ph(v.name,...)`, `pendingFor` |
| R13 | 머리에 Export CSV 버튼을 보인다. 누르면 토스트 "CSV exported"만 보이고 파일은 만들지 않는다 | [기획] 이번 범위 "[Export CSV]", 1단계 화면 `BUTTON: [Export CSV]`, 프로토타입 `toast('CSV exported')`, [답변 Q3] |
| R14 | 화면 주소의 볼트 id가 데이터에 없으면 상세 자리에 "not found" 안내와 Vault List로 돌아가는 버튼을 보인다 | [답변 Q1] |
| R15 | 공통 문서 8장 `newReq` 정의 중 요청 객체를 만들어 `requests` 맨 앞에 넣고 `seq.req`를 늘리는 부분을 DOM에 의존하지 않는 함수로 `web/lib/`에 둔다. 다른 스펙(APR-002 등)도 쓸 수 있게 볼트 전용으로 만들지 않는다. 토스트와 감사 기록 패널 다시 그리기는 화면(`web/app.ts`)이 한다 | [기획] 공통 문서 8장 `newReq`, [답변 Q29] |

## 4. 수용 기준 (AC)

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | Vault Detail 화면 | [← Vaults] 버튼을 누른다 | Earn › Vault List(EARN-001 화면)로 이동한다 | [기획] 프로토타입 `["Vaults","go('earn')"]` |
| AC2 | R1 | 아무 볼트 | 화면을 연다 | H1은 볼트 `name`이다. 상태 배지 글자는 `status` 값이고, `status`가 "Active"면 ok 색조, 그 밖은 warn 색조다 | [기획] 프로토타입 `B(v.status, v.status==="Active"?"ok":"warn")` |
| AC3 | R1 | 아무 볼트 | 화면을 연다 | `exposed`가 참이면 "Exposed" 배지(ok 색조), 거짓이면 "Hidden" 배지(neu 색조)를 상태 배지 뒤에 보인다 | [기획] 프로토타입 `B(v.exposed?"Exposed":"Hidden",...)` |
| AC4 | R1 | 아무 볼트 | 화면을 연다 | 제목 아래 줄은 `{id} · Curator {curator} · {addr} · Min deposit {min을 소수 0자리 천 단위 구분} USDC`이고 주소는 고정폭 글꼴로 보인다 | [기획] 프로토타입 `ph` 둘째 인자, `fmt(v.min,0)`, `class="mono"` |
| AC5 | R2 | 아무 볼트 | 화면을 연다 | 머리 버튼은 Export CSV, Edit, Exposed 버튼, New deposits 버튼 순서로 보인다. 네 버튼의 id는 차례로 `vault-csv`, `vault-edit`, `vault-exposed`, `vault-newdep`이다 | [기획] 1단계 화면 머리, 프로토타입 `acts`; id는 [답변 Q42] |
| AC6 | R2 | 아무 볼트 | 화면을 연다 | Exposed 버튼 글자는 `exposed`가 참이면 "Exposed OFF", 거짓이면 "Exposed ON"이다 | [기획] 프로토타입 `v.exposed?"Exposed OFF":"Exposed ON"` |
| AC7 | R2 | 아무 볼트 | 화면을 연다 | New deposits 버튼 글자는 `newDep`이 참이면 "Close to new deposits", 거짓이면 "Reopen"이다(화면 설명 A의 글자) | [기획] 화면 설명 A "[Close to new deposits] / [Reopen]", 프로토타입 `v.newDep?...`, [답변 Q2] |
| AC8 | R2 | AC9의 요청이 없다 | 화면을 연다 | Exposed 버튼과 New deposits 버튼이 AC5의 자리에 활성으로 보인다. 두 버튼을 눌렀을 때의 조작과 그 뒤 화면 갱신은 EARN-002가 정한다. EARN-002가 연결되기 전의 동작은 AC52다 | [기획] 이번 범위 "이 스펙은 버튼의 표시만 정한다", 공통 문서 3장 "스펙 사이의 경계", [답변 Q26] |
| AC9 | R3 | `requests`에 `status`가 "In Review"이고 `target`이 이 볼트 `id`인 요청이 있다 | 화면을 연다 | Edit, Exposed, New deposits 버튼에 `disabled` 속성이 있어 눌러도 아무 일이 없고 Tab 순서에서 빠진다. Export CSV 버튼은 활성이다. 색만으로 구분하지 않도록 잠긴 세 버튼마다 바로 옆에 짧은 글자 "Pending"을 하나씩 보인다. 배너(AC10)로 갈음하지 않는다 | [기획] 프로토타입 `${pd?"disabled":""}`, 공통 문서 8장 `pendingFor`, [답변 Q14], [답변 Q23] |
| AC10 | R3 | AC9의 요청이 있다 | 화면을 연다 | 머리와 탭 사이에 warn 배너 "Pending {요청 id} · {요청 summary} — edits locked until it is resolved"를 보인다. AC9의 조건에 맞는 요청이 여러 건이면 `requests` 목록에서 가장 앞에 있는 요청을 보인다(공통 요청 생성은 새 요청을 목록 맨 앞에 넣는다). 그런 요청이 없으면 배너가 없다 | [기획] 프로토타입 `banner warn`, 공통 문서 8장 `pendingFor`(`find`), `newReq`(`unshift`) |
| AC11 | R3 | `requests`에 이 볼트가 아닌 대상의 요청, 또는 이 볼트 대상이지만 "In Review"가 아닌 요청만 있다 | 화면을 연다 | 배너가 없고 버튼 4개가 모두 활성이다 | [기획] 프로토타입 `pendingFor` 조건 |
| AC12 | R4 | 아무 볼트 | 화면을 연다 | 탭은 Overview, Depositors 두 개만 보인다. History 탭은 보이지 않는다 | [기획] 1단계 화면 `<tabs>`, 공통 문서 2장 |
| AC13 | R4 | Vault List에서 볼트로 들어온다 | 화면을 연다 | Overview 탭이 선택된 상태로 Overview 내용을 보인다. 다른 탭을 누르면 그 탭이 선택 표시되고 그 내용으로 바뀐다 | [기획] 프로토타입 `UI.route.tab||"Overview"`, `vTab` |
| AC14 | R4 | 화면 주소가 History 탭을 가리킨다 | 화면을 연다 | Overview 탭을 선택한 상태로 보이고, 화면 주소의 탭 값이 Overview로 바뀌며 브라우저 이력 건수(`history.length`)는 그대로다 | [기획] 프로토타입 `if(UI.phase==="p1"&&tab==="History")tab="Overview"`, [답변 Q15] |
| AC15 | R5 | Overview 탭 | 화면을 연다 | 요약 카드는 TVL, Available liquidity, APY, Depositors, Vault gate 순서다. TVL은 `USDC {tvl 소수 1자리}M`, Available liquidity는 `USDC {avail 소수 2자리}M · {avail ÷ tvl × 100 소수 1자리}%`, APY는 `{apy 소수 2자리}%`, Depositors는 `dapN` 값이다 | [기획] 프로토타입 Overview `kv` |
| AC16 | R5 | `tvl`이 0이다 | Overview 탭을 연다 | Available liquidity의 비율은 "0%"다 | [기획] 프로토타입 `v.tvl?...:0` |
| AC17 | R5 | Overview 탭 | 화면을 연다 | 볼트의 게이트 주소는 볼트에 `vg` 필드가 없으면 `DEF_VG`, 있으면 `vg` 값이다. Vault gate 값은 그 주소와 `addr`이 같은 `gates` 항목 중 목록에서 첫 항목의 `name`이고, 그런 항목이 없으면 `{주소} (not registered)`다. `vg`가 null이면 Vault gate 값은 "not set"이다 | [기획] 프로토타입 `gname(vVG(v))`, 공통 문서 8장 `vVG`, `gateOf`, `gname`, [답변 Q8] |
| AC18 | R6 | Overview 탭 | 화면을 연다 | Allocation by market 표의 열은 Market, Share, Supply cap이다. `alloc`의 항목마다 데이터 순서대로 한 행이며, Market은 항목의 이름, Share는 `{비중}%`, Supply cap은 항목의 공급 한도 문자열 그대로다 | [기획] 프로토타입 `table(["Market","Share","Supply cap"],...)` |
| AC19 | R6 | Overview 탭 | 화면을 연다 | 비중이 50 이상인 행은 Share 값 뒤에 "Concentration" 배지(warn 색조)를 붙이고, 50 미만인 행은 붙이지 않는다 | [기획] 프로토타입 `a[1]>=50?" "+B("Concentration","warn"):""` |
| AC20 | R7 | Depositors 탭 | 화면을 연다 | 요약 2칸은 Depositors(볼트의 `dapN`)와 On hold(이 볼트 예치자 중 `hold`가 참인 수)이다. 두 값은 필터와 관계없다 | [기획] 프로토타입 `stats`, [답변 Q7] |
| AC21 | R8 | Depositors 탭 | Investor ID / Name 칸에 글자를 입력한다 | 입력값의 앞뒤 공백을 지운 값이 예치자의 `inv`와 `name`을 이어 붙인 문자열에 대소문자 구분 없이 포함된 예치자만 표에 남는다(FND-001 R23 `matchText`). 앞뒤 공백을 지운 값이 비어 있으면 거르지 않는다 | [기획] 프로토타입 `(d.inv+d.name).toLowerCase().includes(f.q.toLowerCase())`, [답변 Q27] |
| AC22 | R8 | Depositors 탭 | Hold 선택 상자를 본다 | 선택지는 All, Hold only이고 처음 값은 All이다. Hold only를 고르면 `hold`가 참인 예치자만, All이면 모두 남는다 | [기획] 1단계 화면 `SELECT#dh: *All / Hold only`, 프로토타입 `f.hold` |
| AC23 | R8 | Depositors 탭 | 검색어와 Hold를 함께 정한다 | 두 조건을 모두 만족하는 예치자만 표에 남는다 | [기획] 프로토타입 필터의 `&&` |
| AC24 | R8 | Depositors 탭 | 검색 칸에 한 글자씩 입력한다 | 입력할 때마다 표와 제목 건수가 바로 바뀌고, 검색 칸 요소는 다시 그려지지 않아 같은 요소에 포커스가 유지된다. 검색 칸 id는 `dq`, Hold 선택 상자 id는 `dh`다 | [기획] 프로토타입 `oninput ... rerenderKeep(this)`, `sel("dh",...)`, [답변 Q19]; 검색 칸 id는 [답변 Q47] |
| AC25 | R9 | Depositors 탭 | 화면을 연다 | 표 카드의 제목은 `Depositors · {필터를 통과한 예치자 수}`다 | [기획] 프로토타입 `Depositors · ${list.length}` |
| AC26 | R9 | Depositors 탭 | 화면을 연다 | 표의 열은 Investor, Hold, Shares, Principal, Current value, Accrued yield, Since, Last activity 순서다. 행은 데이터 순서이고, 필터를 통과한 예치자를 페이지 나눔 없이 모두 한 표에 그린다 | [기획] 1단계 화면 표, 프로토타입 `table([...])`, [답변 Q7](D19) |
| AC27 | R9 | Depositors 탭의 한 행 | 화면을 연다 | Investor는 `{inv} · {name}`, Hold는 `hold`가 참이면 "Hold" 배지(bad 색조) 아니면 "—", Shares는 `shares` 그대로, Principal은 `prin` 소수 2자리, Current value는 `cur` 소수 2자리, Accrued yield는 `cur − prin`을 소수 2자리로 반올림한 값이 0보다 크면 `+{반올림한 값}`, 0이면 `+` 없이 "0.00"(AC55), 음수면 `+` 없이 `-{|반올림한 값|}`, Since는 `since`, Last activity는 `act` 그대로다. Accrued yield의 반올림한 값은 양수와 음수 모두 천 단위 구분(소수 2자리)으로 쓴다(`+3,912.30`, `-1,234.00`). `cur − prin`은 부동소수 뺄셈이 아니라 정확한 십진 값으로 구하고, 반올림은 표시할 때 소수 2자리로 한 번만 하며 절반은 0에서 먼 쪽으로 올린다 | [기획] 프로토타입 Depositors 행, [답변 Q5], [답변 Q28], [답변 Q30], [답변 Q34], [답변 Q41]; 절반 처리는 [코드] web/lib/dashboard.ts `roundFixed` |
| AC28 | R9 | Depositors 탭 | 행을 누른다 | 화면 주소와 화면 내용이 바뀌지 않는다. 행 클릭은 1단계 화면에 없는 요소(2단계)라 만들지 않는다 | [기획] 화면 설명 D "Investor Detail로 이동", 이번 범위 "Investor 상세 화면 이동" 제외, [답변 Q13] |
| AC29 | R10 | 잠금이 아닐 때 | Edit 버튼을 누른다 | 제목 "Edit vault" 모달이 열린다. Display Name 칸(id `en`)에는 현재 `name`, Min Deposit (USDC) 칸(id `em`, `type="text"`, `inputmode="decimal"`)에는 현재 `min`이 미리 채워져 있고(글자 형식은 AC59), 두 칸 모두 필수 표시와 `required` 속성이 있다. 두 칸은 form 안에 있지 않아 `required`로 브라우저 검사가 일어나지 않고, 검사는 AC31 규칙으로만 한다. Min Deposit 칸에 입력한 문자열은 브라우저가 바꾸지 않고 그대로 AC31 규칙으로 검사한다. Min Deposit 칸에 "New value applies to new deposits after approval" 안내가 붙는다. Submit for approval 버튼의 id는 `vault-edit-submit`이다 | [기획] 프로토타입 `editVault`, [답변 Q33], [답변 Q42] |
| AC30 | R10 | Edit vault 모달이 열려 있다 | Cancel 또는 ✕를 누른다 | 모달이 닫히고 요청이 만들어지지 않는다 | [기획] 프로토타입 `closeM()` |
| AC31 | R10 | Edit vault 모달 | Submit for approval을 누른다 | 먼저 Display Name을 검사해, 앞뒤 공백을 지운 값이 비면 토스트 "Fill the required fields"를 보인다. Display Name이 통과하면 Min Deposit을 검사한다. Min Deposit은 앞뒤 공백을 지운 값이 `정수부` 또는 `정수부.소수부` 형식이고 0보다 클 때만 통과한다. 여기서 숫자는 ASCII `0`~`9`만이고, 전각 숫자(`２００００`) 같은 그 밖의 숫자 글자는 형식이 맞지 않는 값으로 거절한다. 정수부는 숫자 1자리 이상이고 "0" 한 자리가 아니면 0으로 시작하지 않으며(`0.5`는 통과, `020000`은 거절), 소수부는 숫자 1~6자리다. 정수부 자릿수에는 상한이 없다. 그 밖의 값(빈 값, 0, 음수, `+5`, `2e4`, `020000`, 소수 7자리 이상)이면 토스트 "Enter a positive amount"를 보인다. 토스트는 한 번에 하나만 보이고 요청은 만들어지지 않으며, 모달은 열린 채 두 칸의 입력값이 그대로 남는다. `globals.minLend`와는 비교하지 않고, 두 값이 현재 값과 같아도 통과한다. 거절 뒤 포커스는 AC57이다 | [기획] 프로토타입에 검증 없음, [답변 Q4], [답변 Q16], [답변 Q17], [답변 Q21], [답변 Q37] |
| AC32 | R11 | Edit vault 모달에 이름 N, 최소 예치 M을 입력했고 AC31의 검사를 통과한다 | Submit for approval을 누른다 | 공통 요청 생성 규칙(공통 문서 6장 · 8장 `newReq`)으로 요청 한 건이 만들어진다. `type`은 `vault_change`, `target`은 볼트 `id`, `summary`는 `{제출 시점의 현재 name} · name {N'} · min {M을 숫자로 바꾼 값을 fmt 천 단위 구분으로 쓴 값}`, `payload`는 `{id: 볼트 id, name: N', min: M을 숫자로 바꾼 값}`, `by`는 현재 역할 키, `status`는 "In Review"다. N'은 N의 앞뒤 공백을 지우고 줄바꿈을 공백 하나로 바꾼 값이다. summary의 min은 M(앞뒤 공백을 지운 값)에 소수부가 없으면 머리의 Min deposit과 같은 소수 0자리 천 단위(`20,000`), 소수부가 있으면 끝자리 0을 포함해 입력한 소수 자릿수 그대로 천 단위(`20,000.123456`, `20,000.50`, `20,000.0`)로 쓴다. 모달은 닫힌다 | [기획] 프로토타입 `newReq('vault_change',...)`, 공통 문서 6장, [답변 Q4](D9), [답변 Q10](실행 시점 값), [답변 Q16], [답변 Q17], [답변 Q22], [답변 Q31] |
| AC33 | R11 | AC32로 요청을 만들었다 | 화면을 본다 | 다시 그린 화면에 AC10의 배너가 새 요청으로 보이고 AC9의 잠금이 걸린다 | [기획] 프로토타입 `pendingFor`, `newReq`의 `status:"In Review"` |
| AC34 | R12 | 볼트의 `name`, `min`이 이 볼트 대상 `vault_change` 요청 payload의 `name`, `min`과 같고, 그 요청의 `status`가 "Approved"이며, `requests`에 이 볼트 대상 "In Review" 요청이 없다 | 화면을 연다 | H1은 볼트 `name`, Min deposit은 볼트 `min`(AC4 형식)으로 보인다. 배너가 없고 버튼 4개가 모두 활성이다 | [기획] 화면 설명 A "변경 요청 → 승인", 공통 문서 3장 "스펙 사이의 경계", 프로토타입 `ph(v.name,...)`, `pendingFor` |
| AC35 | R13 | 아무 볼트, Overview 탭과 Depositors 탭 모두 | Export CSV 버튼을 누른다 | 토스트 "CSV exported"를 보인다. 파일 내려받기가 일어나지 않고 데이터와 화면 주소는 바뀌지 않는다 | [기획] 1단계 화면, 프로토타입 `toast('CSV exported')`, [답변 Q3] |
| AC36 | R8 | Depositors 탭 | 화면을 연다 | 검색 칸의 이름은 "Investor ID / Name", placeholder는 "Search investor", 처음 값은 빈 문자열이다. Hold 선택 상자의 이름은 "Hold"다 | [기획] 1단계 화면 EARN-02 `LABEL`, `INPUT ... placeholder="Search investor"`, 프로토타입 `fld(...)` |
| AC37 | R9 | Depositors 탭의 한 행 | 화면을 연다 | Investor 칸은 굵게 강조한다. Accrued yield 칸은 `cur − prin`을 소수 2자리로 반올림한 값(AC27)이 0보다 크면 ok 색조 글자, 0이면 neu 토큰 색 글자, 음수면 bad 토큰 색 글자로 보인다(부호 글자 `+`/`-`와 부호 없는 "0.00"이 함께 있어 색만으로 구분하지 않는다) | [기획] 프로토타입 Depositors 행 `<td class="b">`, `<td class="t-ok">`, [답변 Q5], [답변 Q28], [답변 Q30] |
| AC38 | R4 | 화면 주소에 탭 값이 없다 | 화면을 연다 | Overview 탭을 선택한 상태로 보인다. 탭 값이 Overview, Depositors가 아닌 값(대소문자를 구분하므로 `overview`도 포함)이면 첫 탭 Overview를 선택한 상태로 보이고, 화면 주소의 탭 값이 Overview로 바뀌며 `history.length`는 그대로다 | [기획] 프로토타입 `UI.route.tab||"Overview"`, [답변 Q15] |
| AC39 | R11 | Edit vault 모달 | Submit for approval을 빠르게 두 번 누른다 | 요청은 한 건만 만들어지고 첫 제출에서 모달이 닫힌다 | [기획] 프로토타입 `newReq(...);closeM()` |
| AC40 | R1, R3, R8, R9 | 볼트 이름 · Curator, 요청 `summary`, 예치자 `inv` · `name`, 게이트 이름, 검색어에 HTML 특수 문자(`<`, `>`, `&`, `"`)가 있다 | 화면을 연다 또는 입력한다 | 글자 그대로 보이고 HTML로 해석되지 않는다 | [코드] CLAUDE.md "화면 규칙" `esc()` |
| AC41 | R10, R11, R13 | 역할이 `ops`, `appr`, `co` 중 하나이고 AC9의 요청이 없다 | 화면을 열고 Edit, Export CSV를 누른다 | 세 역할 모두에서 Edit, Export CSV 버튼이 활성으로 보이고 AC29, AC32, AC35대로 동작한다. 요청의 `by`는 그 역할 키다 | [답변 Q9] |
| AC42 | R11 | Edit vault 모달이 열린 뒤 데이터가 바뀌어, 같은 볼트를 대상으로 하는 "In Review" 요청이 생겼거나 볼트가 `vaults`에서 없어졌다 | Submit for approval을 누른다 | 요청이 만들어지지 않고(`requests`와 `seq.req` 그대로) 모달이 닫히며 토스트 "Changed by another action. Try again."을 보인다. 입력값이 AC31의 검사에 걸리는 경우에도 이 판정을 먼저 해 이 토스트 하나만 보인다 | [답변 Q10], [답변 Q24] |
| AC43 | R8 | Depositors 탭에서 검색어와 Hold 값을 바꿨다 | 다른 메뉴를 눌렀다가 Earn 메뉴로 돌아와 같은 볼트를 열거나, Earn 메뉴를 다시 누른다 | 메뉴를 누른 뒤 다시 연 Vault Detail의 검색어는 빈 문자열, Hold는 All이다. 그 밖의 화면 이동과 탭 전환 때의 필터 유지는 FND-001이 정한다 | [답변 Q12] |
| AC44 | R4 | Vault Detail 화면 | 다른 탭을 누른다 | 화면 주소의 탭 값이 누른 탭으로 바뀌고 `history.length`는 그대로다 | [답변 Q15] |
| AC45 | R11, R12 | AC32로 요청을 만들었다 | 브라우저를 새로 고친다 | 데이터가 예시 데이터 초기값으로 돌아가 만든 요청이 없고, 배너와 잠금이 없다. Edit vault 모달이 열린 채 새로 고치거나 화면 주소가 바뀌면 모달이 닫힌다 | [답변 Q20] |
| AC46 | R14 | Admin Portal 역할(`lp` 아님), 화면 주소의 볼트 id가 `vaults`에 없다 | 화면을 연다 | 상세 자리에 안내 "Vault {주소의 볼트 id} not found"와 버튼 "← Vaults"가 보인다. 버튼을 누르면 Earn › Vault List로 이동한다. 역할이 `lp`이면 FND-001의 역할 규칙을 먼저 적용해 이 안내를 보이지 않는다 | [답변 Q1]; 안내 형식은 [코드] web/views/shell.ts |
| AC47 | R6, R9 | 예치자 표에 보일 예치자가 0건(데이터 없음 또는 필터 결과 0건)이거나 `alloc`이 빈 목록이다 | 해당 탭을 연다 | 표 머리의 열은 그대로이고, 본문에는 모든 열을 합친 한 칸에 FND-001 표 부품의 빈 표 문구 "No results"가 보인다 | [답변 Q6] |
| AC48 | R10, R11 | Edit vault 모달 | Display Name 칸에 입력한다 | Display Name 칸(`en`)은 500자를 넘게 입력할 수 없다(`maxlength` 500). 제출 때 앞뒤 공백을 지우고 줄바꿈은 공백 하나로 바꾸며, 가운데 공백은 그대로 둔다. 다른 볼트와 같은 이름도 통과한다 | [답변 Q4](D9), [답변 Q16] |
| AC49 | R10 | 잠금이 아닐 때 | Edit 버튼으로 모달을 열고 키보드로 조작한다 | 열면 Display Name 칸(`en`)에 포커스가 있다. Esc를 누르면 Cancel과 같이 닫히고 요청이 만들어지지 않는다. 모달 바깥을 눌러도 닫히지 않는다. 입력 칸에서 Enter를 누르면 아무 일이 없다(제출하지 않는다). Tab 포커스는 모달 안에 머문다. 닫은 뒤 포커스 위치는 AC51이다 | [답변 Q18], [답변 Q25] |
| AC50 | R8 | Depositors 탭 | 검색 칸에 한글을 조합 입력(IME)하거나 Hold 선택 상자를 바꾼다 | 조합 중에는 표를 다시 거르지 않고 `compositionend` 뒤에 거른다. Hold를 바꾸면 표와 제목 건수만 다시 그려지고 포커스는 선택 상자(`dh`)에 남는다 | [답변 Q19] |
| AC51 | R10, R11 | Edit vault 모달이 열려 있다 | 모달을 닫는다(Cancel, ✕, Esc, 제출, AC42로 거절) | 닫은 뒤 다시 그린 화면에서 Edit 버튼이 활성이면 포커스는 Edit 버튼에 있다. Edit 버튼이 `disabled`이면(AC32의 제출, 같은 볼트 대상 요청이 생겨 AC42로 거절) 포커스는 상세 화면 제목 H1에 있고, H1에는 `tabindex="-1"`이 있다. 이 `tabindex`는 `web/app.ts`가 포커스를 옮기기 직전에 달고, FND-001 공통 H1 부품은 고치지 않는다. 볼트가 `vaults`에서 없어져 AC42로 거절되면 다시 그린 not found 안내(AC46)의 "← Vaults" 버튼에 포커스가 있다. Cancel, ✕, Esc로 닫을 때는 화면을 다시 그리지 않고 Edit 버튼으로 포커스를 돌린다(모달이 열린 사이 데이터가 바뀐 경우는 AC62) | [답변 Q18], [답변 Q25], [답변 Q32], [답변 Q35], [답변 Q40] |
| AC52 | R2 | AC9의 요청이 없고 EARN-002가 아직 연결되지 않았다 | Exposed 버튼 또는 New deposits 버튼을 누른다 | 아무 일도 없다. 모달이 열리지 않고 화면 주소가 바뀌지 않으며 토스트가 없다 | [답변 Q26] |
| AC53 | R8 | Depositors 탭 | 검색 칸에 입력한다 | 검색 칸(`dq`)은 500자를 넘게 입력할 수 없다(`maxlength` 500) | [답변 Q27] |
| AC54 | R15 | `web/lib/`의 요청 생성 함수에 `type`, `target`, `summary`, `payload`를 준다 | DOM 없이(Node 단위 테스트에서) 함수를 부른다 | `id`가 `REQ-L-{seq.req를 4자리로 0 채움}`인 요청을 `requests` 맨 앞에 넣고 `seq.req`를 1 늘리며 `id`를 돌려준다. 요청의 `type`, `target`, `summary`, `payload`는 준 값, `by`는 현재 역할 키, `at`은 공통 문서 8장 `now()` 값, `status`는 "In Review"다. 함수는 DOM에 의존하지 않고 토스트를 보이지 않는다(토스트와 감사 기록 패널은 AC56). `vault_change`가 아닌 `type`에도 같은 규칙으로 동작한다 | [기획] 공통 문서 8장 `newReq`, [답변 Q29] |
| AC55 | R9 | Depositors 탭의 한 행에서 `cur − prin`이 정확히 0이거나, 0이 아니지만 소수 2자리로 반올림하면 0이다(양수 · 음수 모두) | 화면을 연다 | Accrued yield는 `+`와 `-` 없이 "0.00"이고 neu 토큰 색 글자다(ok 색조와 bad 토큰 색을 쓰지 않는다) | [답변 Q28], [답변 Q30] |
| AC56 | R11, R15 | 화면에서 Submit for approval로 요청이 만들어졌다(AC32) | 화면을 본다 | 감사 기록 "Request created · {요청 유형 표의 label}"(대상 `target`, 사유 `summary`)이 `audit` 데이터에 남고(FND-001 `audit()`), 토스트 "{id} created — waiting in Approvals › Lending"을 보인다. 감사 기록 패널이 열려 있으면 다시 그려 새 기록을 보이고, 닫혀 있으면 패널을 열지 않는다. 토스트와 감사 기록 패널 다시 그리기는 화면(`web/app.ts`)이 한다 | [기획] 공통 문서 8장 `newReq`, [답변 Q29], [답변 Q44] |
| AC57 | R10 | Edit vault 모달 | Submit for approval을 눌러 AC31의 검사에 걸린다 | 모달이 열린 채 포커스가 처음 걸린 칸에 있다. Display Name에서 걸리면 `en`, Display Name은 통과하고 Min Deposit에서 걸리면 `em`이다 | [답변 Q35] |
| AC58 | R11 | Edit vault 모달에서 Min Deposit에 AC31의 형식을 통과하는 자릿수가 많은 값을 넣었다 | Submit for approval을 누른다 | 거절하지 않고 요청을 만든다. `payload.min`은 앞뒤 공백을 지운 입력을 JavaScript `Number`로 바꾼 값 그대로이고, summary의 min은 그 값을 fmt 천 단위 구분으로, 입력한 소수 자릿수만큼(AC32) 쓴 값이다. 16자리를 넘는 정수처럼 `Number`로 바꾸면 입력과 다른 숫자가 되는 값도 바꾼 값 그대로 쓰고, `Number`로 바꾼 값이 Infinity이면 `payload.min`은 Infinity, summary의 min은 "∞"다. Min Deposit 칸(`em`)에는 `maxlength`가 없다 | [답변 Q36] |
| AC59 | R10 | 잠금이 아닐 때 | Edit 버튼으로 모달을 연다 | Min Deposit 칸(`em`)에 미리 채운 현재 `min`은 지수 표기가 없는 십진 글자다. 10000은 "10000", 1e21은 "1000000000000000000000", 0은 "0"이고, 음수는 "-" 뒤에 절댓값을 같은 형식으로 쓴 글자다 | [답변 Q38] |
| AC60 | R11, R15 | 요청 유형 표(`RT`)에 없는 `type`으로 요청 생성 함수를 부르고, 화면이 감사 기록을 남긴다 | 함수를 부른다 | 거절하지 않고 AC54대로 요청을 만든다. 감사 기록 "Request created · {label}"의 label 자리에는 `type` 값을 그대로 쓴다 | [답변 Q39] |
| AC61 | R3, R10 | 화면을 그린 뒤 데이터가 바뀌어 볼트가 `vaults`에서 없어졌거나 같은 볼트 대상 "In Review" 요청이 생겼고, 화면에는 Edit 버튼이 아직 활성으로 보인다 | Edit 버튼을 누른다 | 모달을 열지 않고 화면을 다시 그린다. 볼트가 없으면 not found 안내(AC46), 잠겼으면 배너와 잠금(AC9, AC10)이 보인다 | [답변 Q40] |
| AC62 | R10 | Edit vault 모달이 열린 사이 데이터가 바뀌어 볼트가 없어졌거나 같은 볼트 대상 "In Review" 요청이 생겼다 | Cancel, ✕, Esc 중 하나로 닫는다 | 모달이 닫히고 요청이 만들어지지 않는다. 화면을 다시 그리지 않고 포커스는 Edit 버튼으로 돌아간다 | [답변 Q40] |
| AC63 | R13 | 토스트 "CSV exported"가 보이는 동안 | Export CSV 버튼을 다시 누른다 | 막지 않고 누를 때마다 토스트 "CSV exported"를 다시 보인다 | [답변 Q43] |
| AC64 | R1 | 화면 폭 400px | 화면을 연다 | 머리 아래 줄(AC4)의 긴 주소가 줄 안에서 줄바꿈되어 본문 전체가 가로로 스크롤되지 않는다. 이 줄바꿈은 FND-001 머리를 쓰는 모든 화면의 머리 아래 줄에 같이 적용된다 | [답변 Q45] |
| AC65 | R1, R5, R7, R8, R10 | 아무 볼트 | 화면을 열고 Edit vault 모달을 연다 | 머리는 FND-001 `pageHead`와 같은 `page-head` 틀 안에 `ph-main`(뒤로 가기, 제목 · 배지, 아래 줄)과 버튼 묶음을 둔다. Overview · Depositors 요약 칸은 `stats` 묶음 안에 있다. Depositors 필터 두 개는 한 카드(`card`) 안의 `filters` 묶음에 있다. Edit vault 모달의 두 입력 칸은 `filters vault-edit` 묶음 안에 있다 | [답변 Q46] |

### 4.1 예시

예시 데이터 `web/data/sample.js`의 초기값 기준이다.

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | VLT-001 화면 | H1 "Hanwha Earn Vault", 배지 "Active"(ok), "Exposed"(ok), 아래 줄 "VLT-001 · Curator Steakhouse · 0x7a3f…6a90 · Min deposit 10,000 USDC" | AC2, AC3, AC4 |
| EX2 | VLT-001 화면, 초기 `requests`(REQ-L-0012, target "ACRED LTV steps") | 버튼 "Export CSV", "Edit", "Exposed OFF", "Close to new deposits" 모두 활성, 배너 없음 | AC5, AC6, AC7, AC11 |
| EX3 | VLT-001 Overview | TVL "USDC 12.4M", Available liquidity "USDC 2.30M · 18.5%", APY "4.35%", Depositors "142", Vault gate "DAP Vault Gate 01" | AC15, AC17 |
| EX4 | VLT-002 Overview | TVL "USDC 3.1M", Available liquidity "USDC 0.25M · 8.1%", APY "4.10%", Depositors "42", Vault gate "DAP Vault Gate 01" | AC15, AC17 |
| EX5 | VLT-001 Allocation by market | 4행: "ACRED · 2026-12-09" "52%" + Concentration · "2.40M cap" / "BUIDL · 2027-03-09" "31%" · "4.00M cap" / "ACRED · 2027-03-09" "11%" · "1.60M cap" / "Idle" "6%" · "—". Concentration은 첫 행에만 | AC18, AC19 |
| EX6 | VLT-002 Allocation by market | 2행: "ACRED · 2026-12-09" "70%" + Concentration · "2.40M cap" / "Idle" "30%" · "—" | AC18, AC19 |
| EX7 | VLT-001의 `tvl`을 0, `avail`을 0으로 둔다 | TVL "USDC 0.0M", Available liquidity "USDC 0.00M · 0%" | AC15, AC16 |
| EX8 | VLT-001의 `exposed`를 거짓으로 둔다 | 배지 "Hidden"(neu), 버튼 "Exposed ON" | AC3, AC6 |
| EX9 | VLT-001 Depositors, 필터 없음 | 요약 Depositors "142", On hold "1". 제목 "Depositors · 3". 행 "INV-0176 · Investor A / — / 1,652.31 / 170,000.00 / 173,912.30 / +3,912.30 / 2026-07-02 / Deposit 50,000 · 10-30", "INV-0201 · Investor B / Hold / 512.10 / 50,000.00 / 51,410.20 / +1,410.20 / 2026-08-15 / Withdraw 20,000 · 11-12", "INV-0233 · Investor C / — / 98.44 / 10,000.00 / 10,036.10 / +36.10 / 2026-11-01 / Deposit 10,000 · 11-01" | AC20, AC25, AC26, AC27 |
| EX10 | VLT-001 Depositors, Hold "Hold only" | INV-0201 한 행, 제목 "Depositors · 1", 요약 "142" · "1" 그대로 | AC20, AC22, AC25 |
| EX11 | VLT-001 Depositors, 검색 "investor c" | INV-0233 한 행, 제목 "Depositors · 1" | AC21, AC25 |
| EX12 | VLT-001 Depositors, 검색 "0176", Hold "Hold only" | 행 없음, 제목 "Depositors · 0", 표 본문 "No results" | AC23, AC25, AC47 |
| EX13 | VLT-002 Depositors | 요약 "42" · "0". 행 "INV-0150 · Investor E / — / 402.00 / 40,000.00 / 40,310.00 / +310.00 / 2026-09-20 / Deposit 40,000 · 09-20" | AC20, AC27 |
| EX14 | 역할 `ops`, `seq.req`=13, VLT-001 Edit에서 Display Name "Hanwha Earn Vault Prime", Min Deposit 20000 제출 | 요청 `id` "REQ-L-0013", `type` "vault_change", `target` "VLT-001", `summary` "Hanwha Earn Vault · name Hanwha Earn Vault Prime · min 20,000", `payload` {id: "VLT-001", name: "Hanwha Earn Vault Prime", min: 20000}, `by` "ops", `status` "In Review" | AC32 |
| EX15 | EX14 직후 VLT-001 화면 | 배너 "Pending REQ-L-0013 · Hanwha Earn Vault · name Hanwha Earn Vault Prime · min 20,000 — edits locked until it is resolved". Edit, Exposed OFF, Close to new deposits 비활성(`disabled`)이고 세 버튼 옆에 "Pending"이 하나씩, Export CSV 활성 | AC9, AC10, AC33 |
| EX16 | VLT-001의 `name`을 "Hanwha Earn Vault Prime", `min`을 20000으로 두고, `requests`에 EX14의 요청을 `status` "Approved"로 두고 REQ-L-0012는 그대로 둔다 | H1 "Hanwha Earn Vault Prime", 아래 줄 "VLT-001 · Curator Steakhouse · 0x7a3f…6a90 · Min deposit 20,000 USDC". 배너 없음. "Export CSV", "Edit", "Exposed OFF", "Close to new deposits" 모두 활성 | AC4, AC34 |
| EX17 | VLT-001에 `vg` "0x9999…0001"을 둔다(`gates`에 같은 `addr` 없음) | Overview의 Vault gate "0x9999…0001 (not registered)" | AC17 |
| EX18 | VLT-001에 `vg` null을 둔다 | Overview의 Vault gate "not set" | AC17 |
| EX19 | VLT-001의 `newDep`을 거짓으로 둔다 | New deposits 버튼 "Reopen" | AC7 |
| EX20 | VLT-001 화면 주소의 탭 값 `overview`(소문자) | Overview 탭 선택, 주소의 탭 값 Overview, `history.length` 그대로 | AC38 |
| EX21 | VLT-001 화면 주소의 탭 값 History | Overview 탭 선택, 주소의 탭 값 Overview, `history.length` 그대로 | AC14 |
| EX22 | VLT-001 INV-0233의 `cur`를 9700으로 둔다(`prin` 10000) | Accrued yield "-300.00"(bad 토큰 색). 다른 행은 EX9와 같음 | AC27, AC37 |
| EX23 | VLT-001의 `alloc`을 빈 목록으로 둔다 | Allocation by market 표 머리 Market, Share, Supply cap, 본문 "No results" | AC47 |
| EX24 | VLT-001 Edit에서 Display Name "   ", Min Deposit "0" 제출 | 토스트 "Fill the required fields"만, 요청 없음 | AC31 |
| EX25 | VLT-001 Edit에서 Display Name "Vault X", Min Deposit "2e4" 제출 | 토스트 "Enter a positive amount", 요청 없음 | AC31 |
| EX26 | 역할 `appr`, `seq.req`=13, VLT-001 Edit에서 Display Name "  Hanwha Earn Vault Prime  ", Min Deposit "20000.123456" 제출 | 요청 `id` "REQ-L-0013", `summary` "Hanwha Earn Vault · name Hanwha Earn Vault Prime · min 20,000.123456", `payload` {id: "VLT-001", name: "Hanwha Earn Vault Prime", min: 20000.123456}, `by` "appr" | AC31, AC32, AC41, AC48 |
| EX27 | VLT-001 Edit에서 Display Name "Hanwha Earn Vault II"(VLT-002의 `name`과 같음), Min Deposit "10000" 제출 | 요청이 만들어지고 `payload.name` "Hanwha Earn Vault II" | AC48 |
| EX28 | 역할 `ops`, VLT-001 Edit 모달을 연 뒤 `requests` 맨 앞에 `status` "In Review", `target` "VLT-001"인 요청을 넣고 Submit for approval | 새 요청 없음, `seq.req` 그대로, 모달 닫힘, 토스트 "Changed by another action. Try again." | AC42 |
| EX29 | 역할 `ops`, 화면 주소의 볼트 id "VLT-999" | 안내 "Vault VLT-999 not found", 버튼 "← Vaults". 누르면 Earn › Vault List | AC46 |
| EX30 | VLT-001 Depositors, 검색 "zzz" | 제목 "Depositors · 0", 표 본문 "No results", 요약 "142" · "1" 그대로 | AC20, AC47 |
| EX31 | VLT-001 Edit에서 Display Name "Vault X", Min Deposit을 "1.1234567", "+5", "0.0", "020000" 중 하나로 제출 | 넷 모두 토스트 "Enter a positive amount", 요청 없음, 모달 열림, Display Name "Vault X"와 Min Deposit 입력값 그대로 | AC31 |
| EX32 | 역할 `ops`, `seq.req`=13, VLT-001 Edit에서 Display Name "Vault X", Min Deposit " 0.5 " 제출 | 요청 `summary` "Hanwha Earn Vault · name Vault X · min 0.5", `payload` {id: "VLT-001", name: "Vault X", min: 0.5} | AC31, AC32 |
| EX33 | 역할 `ops`, VLT-001 Edit 모달을 열고 Display Name을 비운 뒤 `requests` 맨 앞에 `status` "In Review", `target` "VLT-001"인 요청을 넣고 Submit for approval | 토스트 "Changed by another action. Try again."만, "Fill the required fields" 없음, 새 요청 없음, 모달 닫힘 | AC42 |
| EX34 | VLT-001 Depositors, 검색 "  investor c  " | INV-0233 한 행, 제목 "Depositors · 1" | AC21 |
| EX35 | VLT-001 INV-0233의 `cur`를 9999.996으로 둔다(`prin` 10000, 차 -0.004) | Accrued yield "0.00"(`+`, `-` 없음), neu 토큰 색(ok · bad 아님) | AC55 |
| EX36 | EX14의 제출 직후 / VLT-001 Edit 모달을 열고 Cancel | 제출 직후에는 포커스가 H1 "Hanwha Earn Vault"에 있음 / Cancel 뒤에는 포커스가 Edit 버튼에 있음 | AC51 |
| EX37 | 역할 `ops`, `seq.req`=13, VLT-001 Edit에서 Display Name "Vault X", Min Deposit "1000000000" 제출 | 요청 `summary` "Hanwha Earn Vault · name Vault X · min 1,000,000,000", `payload` {id: "VLT-001", name: "Vault X", min: 1000000000} | AC31, AC32 |
| EX38 | VLT-001 INV-0233의 `cur`를 10000으로 둔다(`prin` 10000, 차 0) / 10000.004로 둔다(차 0.004) | 둘 다 Accrued yield "0.00"(`+` 없음), neu 토큰 색 | AC27, AC37, AC55 |
| EX39 | 역할 `ops`, `seq.req`=13, VLT-001 Edit에서 Display Name "Vault X", Min Deposit "20000.50" 제출 / "20000.0" 제출 | `summary` "Hanwha Earn Vault · name Vault X · min 20,000.50", `payload.min` 20000.5 / `summary` "Hanwha Earn Vault · name Vault X · min 20,000.0", `payload.min` 20000 | AC32 |
| EX40 | VLT-001 INV-0233의 `cur`를 9999.995로 둔다(`prin` 10000, 정확한 차 -0.005) | Accrued yield "-0.01", bad 토큰 색 | AC27, AC37 |
| EX41 | 역할 `ops`, VLT-001 Edit 모달을 연 뒤 `vaults`에서 VLT-001을 지우고 Submit for approval | 새 요청 없음, 모달 닫힘, 토스트 "Changed by another action. Try again.", 안내 "Vault VLT-001 not found", 포커스는 "← Vaults" 버튼 | AC42, AC46, AC51 |
| EX42 | VLT-001 Edit에서 Display Name을 비우고 Min Deposit "0" 제출 / Display Name "Vault X", Min Deposit "0" 제출 | 앞은 토스트 "Fill the required fields", 포커스 `en` / 뒤는 토스트 "Enter a positive amount", 포커스 `em`. 둘 다 모달 열림, 요청 없음 | AC31, AC57 |
| EX43 | 역할 `ops`, `seq.req`=13, VLT-001 Edit에서 Display Name "Vault X", Min Deposit "12345678901234567890" 제출 / "1" 뒤에 "0" 400개 제출 | `payload.min` 12345678901234567000, `summary` "Hanwha Earn Vault · name Vault X · min 12,345,678,901,234,567,000" / `payload.min` Infinity, `summary` "Hanwha Earn Vault · name Vault X · min ∞". 둘 다 요청이 만들어짐 | AC58 |
| EX44 | VLT-001 Edit에서 Display Name "Vault X", Min Deposit "２００００"(전각) 제출 | 토스트 "Enter a positive amount", 요청 없음, 모달 열림 | AC31 |
| EX45 | VLT-001의 `min`을 10000 / 1e21 / 0 / -5로 두고 Edit 모달을 연다 | Min Deposit 칸 값 "10000" / "1000000000000000000000" / "0" / "-5" | AC59 |
| EX46 | VLT-001 INV-0233의 `cur`를 8766으로 둔다(`prin` 10000, 차 -1234) | Accrued yield "-1,234.00", bad 토큰 색 | AC27, AC37 |
| EX47 | 요청 생성 함수에 `type` "unknown_type"을 주고 화면이 감사 기록을 남긴다 | 요청이 `requests` 맨 앞에 만들어지고, 감사 기록 동작 "Request created · unknown_type" | AC60 |

## 5. 인터페이스·데이터 변경

이번 범위에 API, DB 스키마, 컨트랙트 호출은 없다. 데이터는 `web/data/sample.js`에서 읽는다(나중에 백엔드 응답으로 바뀔 자리).

읽는 데이터

| 데이터 | 쓰는 필드 |
|---|---|
| `vaults[]` | `id`, `name`, `curator`, `addr`, `tvl`, `avail`, `apy`, `min`, `dapN`, `newDep`, `exposed`, `status`, `alloc`([이름, 비중 %, 공급 한도 문자열]) |
| `depositors[볼트 id][]` | `inv`, `name`, `hold`, `shares`(표시 문자열), `prin`, `cur`, `since`, `act` |
| `vaults[].vg` | 볼트 게이트 주소. 선택 필드로, 없으면 `DEF_VG`를 쓴다(공통 문서 8장 `vVG`). 예시 데이터의 볼트에는 없다 |
| `gates[]` | `addr`, `name` (Vault gate 표시, AC17) |
| `DEF_VG` | 볼트 게이트 기본 주소 (AC17) |
| `requests[]` | `id`, `target`, `status`, `summary` (잠금 판정과 배너) |

만드는 데이터: 승인 요청 한 건(공통 문서 6장 형식)

| 필드 | 값 |
|---|---|
| `type` | `vault_change` |
| `target` | 볼트 `id` |
| `summary` | `{제출 시점의 현재 name} · name {정리한 입력 이름} · min {입력 최소 예치를 숫자로 바꿔 fmt 천 단위 구분으로 쓴 값}` (소수부가 없으면 0자리, 있으면 끝자리 0을 포함해 입력한 소수 자릿수. AC32) |
| `payload` | `{ id: string, name: string, min: number }`. `name`은 앞뒤 공백을 지우고 줄바꿈을 공백 하나로 바꾼 값(AC48). `min`은 앞뒤 공백을 지운 입력을 `Number`로 바꾼 값 그대로이며 Infinity일 수 있다(AC58) |
| `id`, `by`, `at`, `status` | 공통 요청 생성 규칙(공통 문서 8장 `newReq`, 이 스펙이 `web/lib/`에 만든다, AC54)을 따른다. 토스트와 감사 기록 패널 다시 그리기는 화면이 한다(AC56) |

화면 주소: 볼트 id와 탭을 담는 Vault Detail 화면 주소는 FND-001이 정한다. 이 스펙은 탭 값으로 Overview, Depositors만 쓴다(대소문자 구분). 탭을 바꾸거나 없는 탭 값을 Overview로 고칠 때는 브라우저 이력을 바꿔 쓴다(replace, AC14, AC38, AC44).

새로 더하는 필드: 없음. `vaults[].vg`는 공통 문서 8장 `vVG`가 이미 읽는 선택 필드다.

만든 요청과 잠금은 메모리에만 둔다. 새로 고침하면 예시 데이터 초기값으로 돌아간다(Q20, AC45).

### 5.1 입력 계약

- 보장하는 곳: 앞단이 보장한다. 형식 검증 위치는 `web/data/` 모듈 경계(나중에 백엔드 응답 스키마 검증)이고, 이 화면은 형식이 맞는 입력만 받는다. 필드 누락, 다른 타입 같은 형식 이탈 처리는 이 스펙의 범위 밖이다(Q1).
- 형식은 맞지만 이 화면이 다루는 경우
  - `depositors`에 볼트 id 항목이 없다: 예치자 0명으로 본다(프로토타입 `S.depositors[v.id]||[]`).
  - 예치자 목록이나 `alloc`이 빈 목록이다: "No results"(AC47).
  - 볼트에 `vg` 필드가 없다: `DEF_VG`로 본다(AC17). `vg`가 null이면 "not set"(AC17).
  - 화면 주소의 볼트 id가 `vaults`에 없다: "not found" 안내(AC46).

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 |
|---|---|
| 화면 주소의 볼트 id가 데이터에 없다 | 상세 자리에 "Vault {id} not found" 안내와 "← Vaults" 버튼을 보인다. `lp` 역할은 FND-001 역할 규칙을 먼저 적용한다 (AC46, EX29) |
| 데이터 형식 이탈(필드 누락, 다른 타입) | 앞단(`web/data/` 모듈 경계)이 보장하므로 이 스펙의 범위 밖이다 (5.1) |
| 화면 주소가 History 탭을 가리킨다 | Overview 탭을 보이고 주소의 탭 값을 Overview로 바꿔 쓴다(이력에 남기지 않음) (AC14, EX21) |
| 화면 주소에 탭 값이 없다 | Overview 탭을 보인다 (AC38) |
| 화면 주소의 탭 값이 Overview, Depositors, History가 아니다(대소문자만 다른 값 포함) | Overview 탭을 보이고 주소의 탭 값을 Overview로 바꿔 쓴다(이력에 남기지 않음) (AC38, EX20) |
| `tvl`이 0이다 | Available liquidity 비율을 "0%"로 보인다 (AC16) |
| 예치자 목록이 비었거나 필터 결과가 0건이다 | 제목은 "Depositors · 0"이고 표 본문에 "No results"를 보인다 (AC47, EX12, EX30) |
| `alloc`이 빈 목록이다 | 표 본문에 "No results"를 보인다 (AC47, EX23) |
| `cur`가 `prin`보다 작다(손실 반영) | Accrued yield를 "+" 없이 "-300.00", "-1,234.00"처럼 천 단위 구분해 bad 토큰 색으로 보인다 (AC27, AC37, EX22, EX46) |
| `cur − prin`을 부동소수로 빼면 오차가 나는 값이다(9999.995 − 10000) | 정확한 십진 값(-0.005)으로 빼고 표시할 때 한 번만 반올림해 "-0.01"(bad 토큰 색)로 보인다 (AC27, EX40) |
| Vault gate 주소와 같은 `gates` 항목이 없다 | `{주소} (not registered)`를 보인다 (AC17, EX17) |
| 볼트의 `vg`가 null이다 | Vault gate를 "not set"으로 보인다 (AC17, EX18) |
| 승인 대기 요청이 있는 볼트 | Edit, Exposed, New deposits 버튼 `disabled`, 버튼마다 옆에 "Pending", 배너 표시 (AC9, AC10, EX15) |
| 같은 볼트 대상 "In Review" 요청이 여러 건이다 | 잠금은 같고, 배너는 `requests` 목록에서 가장 앞에 있는 요청을 보인다 (AC10) |
| Edit 모달 입력이 비었거나 형식이 틀렸다(빈 이름, 빈 · 0 · 음수 · 숫자 아님 최소 예치) | 이름을 먼저 검사해 "Fill the required fields", 다음으로 최소 예치를 검사해 "Enter a positive amount"를 토스트로 하나만 보이고 요청을 만들지 않는다. 모달은 열린 채 입력값을 그대로 두고, 포커스를 처음 걸린 칸으로 옮긴다 (AC31, AC57, EX24, EX25, EX31, EX42) |
| 두 값이 현재 값과 같다, 최소 예치가 `globals.minLend`보다 작다 | 검사하지 않고 제출을 허용한다 (AC31) |
| Display Name의 앞뒤 공백, 공백만 있는 이름, 줄바꿈, 500자 초과, 다른 볼트와 같은 이름 | 앞뒤 공백을 지우고 공백만이면 빈 이름으로 거절한다. 줄바꿈은 공백 하나로 바꾼다. 500자를 넘게 입력할 수 없다. 같은 이름은 허용한다 (AC31, AC48, EX26, EX27) |
| Min Deposit에 `2e4`, `020000`, `+5`, 전각 숫자(`２００００`) 입력 | 칸이 `type="text"`라 입력한 문자열 그대로 검사해 형식이 맞지 않는 값으로 거절한다. 숫자는 ASCII `0`~`9`만 본다 (AC29, AC31, EX25, EX31, EX44) |
| Min Deposit에 16자리를 넘는 정수, `Number`로 바꾸면 Infinity가 되는 값 | 거절하지 않는다. `payload.min`은 `Number`로 바꾼 값 그대로, summary는 그 값을 fmt로 쓴 값("∞" 포함)이다. `em`에 길이 상한이 없다 (AC58, EX43) |
| 화면을 그린 뒤 볼트가 없어졌거나 잠겼는데 활성으로 보이는 Edit 버튼을 누른다 | 모달을 열지 않고 화면을 다시 그린다(not found 안내 또는 잠금 표시) (AC61) |
| Edit 모달이 열린 사이 볼트가 없어졌거나 잠긴 뒤 Cancel, ✕, Esc로 닫는다 | 요청 없이 닫고 화면을 다시 그리지 않으며 포커스는 Edit 버튼으로 돌아간다 (AC62) |
| 토스트 "CSV exported"가 보이는 동안 Export CSV를 다시 누른다 | 막지 않고 누를 때마다 토스트를 다시 보인다 (AC63) |
| 요청 유형 표에 없는 `type`으로 요청을 만든다 | 거절하지 않고 만들며, 감사 기록 label은 `type` 값 그대로다 (AC60, EX47) |
| 폭 400px에서 머리 아래 줄의 주소가 길다 | 아래 줄 안에서 줄바꿈되어 본문이 가로로 스크롤되지 않는다 (AC64) |
| Min Deposit에 `20000.50`, `0.5`, 앞뒤 공백이 있는 숫자, 소수 7자리 이상, 자릿수가 많은 정수(`1000000000`) | 앞뒤 공백을 지우고, 정수부 자릿수 상한 없이 소수 6자리까지 허용한다. 소수 7자리 이상은 "Enter a positive amount"로 거절한다. summary에는 소수부 끝자리 0을 포함해 입력한 소수 자릿수를 그대로 쓴다 (AC31, AC32, EX26, EX31, EX32, EX37, EX39) |
| Edit 모달에서 Enter, Esc를 누른다, 제출 뒤 키보드 포커스 위치 | Enter는 아무 동작이 없고 Esc는 Cancel과 같다. 닫은 뒤 포커스는 Edit 버튼이 활성이면 Edit 버튼, `disabled`이면 H1(`tabindex="-1"`), 볼트가 없어져 거절되면 not found 안내의 "← Vaults" 버튼이다 (AC49, AC51, EX36, EX41) |
| 검색 칸에 한글을 조합 입력(IME)한다 | 조합 중에는 거르지 않고 `compositionend` 뒤에 거른다. 검색 칸은 다시 그리지 않는다 (AC24, AC50) |
| 검색어에 앞뒤 공백이 있거나 500자를 넘게 입력한다 | 앞뒤 공백을 지우고 비교한다. 500자를 넘게 입력할 수 없다 (AC21, AC53, EX34) |
| Accrued yield가 정확히 0이거나 반올림하면 0이 된다(-0.004, 0, 0.004) | `+` 없이 "0.00"으로 보이고 neu 토큰 색을 쓴다(ok · bad 아님) (AC55, EX35, EX38) |
| EARN-002 연결 전에 Exposed, New deposits 버튼을 누른다 | 아무 일도 없다 (AC52) |
| Edit 모달이 열려 있는 동안 같은 볼트에 다른 승인 대기 요청이 생겼거나 볼트가 없어졌다 | 요청을 만들지 않고 모달을 닫은 뒤 토스트 "Changed by another action. Try again."을 보인다. 입력 검사 실패와 함께이면 이 판정을 먼저 해 이 토스트 하나만 보인다 (AC42, EX28, EX33) |
| Submit for approval을 빠르게 두 번 누른다 | 요청은 한 건만 만들어진다. 첫 제출에서 모달이 닫힌다 (AC39) |
| 현재 역할이 `appr`, `co`다 | `ops`와 같이 Edit, Export CSV를 쓸 수 있다 (AC41) |
| 요청을 만든 뒤 새로 고친다, 모달이 열린 채 새로 고치거나 주소가 바뀐다 | 예시 데이터 초기값으로 돌아간다. 열린 모달은 닫힌다 (AC45) |
| 메뉴를 다시 눌러 Vault Detail로 돌아온다 | Depositors 필터가 초기값(빈 검색어, All)이다 (AC43) |
| Depositors 표의 행을 누른다 | 아무 일이 없다 (AC28) |
| 볼트 이름, 요청 요약, 검색어에 HTML 특수 문자가 있다 | 글자 그대로 보이고 HTML로 해석되지 않는다 (AC40) |
| 외부 호출 실패 | 이번 범위에는 외부 호출이 없다(예시 데이터, 공통 문서 7장 "실제 체인 조회와 백엔드 연동은 이번 범위 밖") |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 입력 계약: 볼트 · 예치자 · 게이트 · 요청 데이터의 형식(필드 누락, 다른 타입)을 앞단(데이터 모듈 또는 이후 API 경계)이 보장한다고 보는가, 이 화면이 처리하는가? 화면 주소의 볼트 id가 데이터에 없을 때 무엇을 보이는가(빈 화면 안내, Vault List로 이동 등)? 프로토타입은 이 경우를 다루지 않는다. — D2에서 정한 부분(형식 보장 부분(없는 볼트 id 표시는 '주소의 ID가 없을 때' 묶음)): (가) 앞단이 보장한다. 형식 검증 위치는 web/data/ 모듈 경계(나중에 백엔드 응답 스키마 검증)로 하고, 화면은 형식이 맞는 입력만 받는다. 화면 스펙에서 형식 이탈 처리는 범위 밖이다. — D31에서 정한 부분(없는 볼트 id 부분): (나) 상세 자리에 "... not found" 안내와 목록으로 돌아가는 버튼을 보인다. lp 역할 규칙(R4)을 먼저 적용한다. | 남은 부분(문구): 상세 자리에 "Vault not found" 안내와 Vault List로 가는 [← Vaults] 버튼을 보인다(D31). (테스트 판단: Claude) (반영: 2장 범위, R14, AC46, 5.1, 6장 없는 볼트 id · 형식 이탈 행, EX29) |
| Q2 | `newDep`이 거짓일 때 버튼 글자는 화면 설명의 "Reopen"인가, 프로토타입의 "Reopen new deposits"인가? (EARN-002와 같은 글자를 써야 한다) | 범위(그 요소가 1단계에 있는지)는 공통 문서 2장(1단계 화면에 없는 요소는 2단계)을 따른다. 1단계에 있는 요소의 동작·값이 본문과 프로토타입에서 다르면 본문을 따른다. (공통 결정 D1, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC7, EX19, 0장) |
| Q3 | Export CSV가 내보내는 내용은 무엇인가? 프로토타입은 "CSV exported" 토스트만 띄운다. 먼저 1단계에서 실제 CSV 파일을 만드는가, 토스트만 띄우는가를 정한다. 파일을 만든다면 정할 것: 대상(현재 탭, 예치자 표, 필터 적용 여부), 열과 열 이름, 숫자 표기(천 단위 구분 여부), 파일 이름. Overview 탭에서 누를 때의 동작도 정한다. | 토스트("CSV exported")만 보인다(프로토타입). 실제 파일 생성은 1단계 범위 밖이다. (공통 결정 D34, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: 2장 범위, R13, AC35) |
| Q4 | Edit vault 모달의 입력 검증: 프로토타입은 검증 없이 제출한다. 빈 Display Name, 빈 · 0 · 음수 · 소수 Min Deposit, Lending Settings의 Min Lend Amount(`globals.minLend`)와의 관계, 이름 길이 제한, 두 값이 모두 그대로일 때의 제출을 어떻게 처리하는가(제출 막기와 오류 문구)? — D9에서 정한 부분(이름 길이 제한 부분): 상한 500자(JS length), 입력 칸 maxlength로 더 입력하지 못하게 막는다. 줄바꿈은 공백 하나로 바꿔 저장한다. — D43에서 정한 부분(Min Deposit 부분): 빈 값, 0, 음수, 숫자가 아닌 값(2e4, 020000 포함)은 거절하고 "Enter a positive amount"를 보인다. 소수는 USDC 6자리까지 허용한다. summary에는 숫자로 바꾼 값을 fmt 천 단위로 쓴다. 상한은 없다. | Display Name을 먼저 검사해 비면 "Fill the required fields"를, 다음으로 Min Deposit은 D43대로 "Enter a positive amount"를 토스트로 하나만 보인다. globals.minLend와의 관계는 검사하지 않고, 두 값이 그대로여도 프로토타입대로 제출을 허용한다. (테스트 판단: Claude) (반영: AC31, AC32, AC48, 5장 만드는 데이터, 6장 Edit 입력 행들, EX24~EX26. 거절 뒤 모달 유지는 Q21, summary 소수 자릿수는 Q22) |
| Q5 | Accrued yield가 음수일 때(`cur` < `prin`, 손실 반영) 표시는 무엇인가? 프로토타입은 항상 "+"를 붙여 "+-300.00"처럼 보인다. 색(t-ok)도 그대로인가? | 0 이상이면 "+"를 붙여 ok 색조로, 음수면 "+" 없이 "-300.00"처럼 부호를 붙여 bad 토큰 색으로 보인다. 부호 글자가 있어 색만으로 구분하지 않는다. (테스트 판단: Claude) (반영: AC27, AC37, 6장 손실 행, EX22) (Q30 답변으로 일부 철회) |
| Q6 | 예치자 표가 0건일 때(데이터 없음 또는 필터 결과 없음)와 `alloc`이 비었을 때 표 자리에 안내 문구를 보이는가? 보인다면 문구는? | FND-001 표 부품의 빈 표 표시("No results")를 따른다. (공통 결정 D37, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC47, 5.1, 6장 빈 목록 행, EX12, EX23, EX30) |
| Q7 | Depositors 요약의 Depositors 값은 `dapN`(VLT-001은 142), 표 제목 건수와 On hold는 예치자 목록(VLT-001은 3행)에서 센다. 예치자 목록은 볼트의 전체 예치자인가? 전체가 아니면 On hold는 무엇을 기준으로 세는가, 표에 페이지 나눔이 필요한가? — D19에서 정한 부분(페이지 나눔 부분): 모두 한 표에 그린다(1단계). 제목 건수는 필터 뒤 보이는 건수다. | 예치자 목록은 그 볼트의 전체 예치자로 본다. On hold와 표 건수는 목록에서 세고, 요약 Depositors는 프로토타입대로 dapN을 그대로 보인다(D3, 예시 데이터는 고치지 않음). (테스트 판단: Claude) (반영: R7, AC20, AC26, 0장) |
| Q8 | Vault gate 표시 규칙은 공통 문서 8장 `vVG`, `gname`으로 정해져 AC17에 반영했다. 남은 것: `vVG`는 `vg`가 없을 때만 `DEF_VG`를 쓰므로 `vg`가 null이면(예시 `CHAIN`의 `0x33aa…7b02`처럼 게이트가 없는 볼트) 정의대로는 "null (not registered)"가 보인다. 그대로 두는가, 다른 표시("—", "No vault gate" 등)를 쓰는가? | "not set"으로 보인다(EARN-003 배너의 vg null 표시와 같음). (테스트 판단: Claude) (반영: AC17, 5.1, 6장 vg null 행, EX18) |
| Q9 | 역할별 권한: Edit(`vault_change` 요청 생성)과 Export CSV를 `ops` 외의 역할(`appr`, `co`)도 쓸 수 있는가? 쓸 수 없다면 버튼을 숨기는가, 비활성으로 두는가? 프로토타입은 역할로 제한하지 않는다. | (가) 모든 Admin 역할(ops, appr, co)에 허용한다(프로토타입). (공통 결정 D8, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC41, 6장 역할 행, EX26) |
| Q10 | Edit 모달이 열린 사이에 같은 볼트에 다른 승인 대기 요청(EARN-002의 `toggle_on` 등)이 생기면 제출을 거절하는가? 공통 문서 5장의 "동시에 들어온 변경은 거절한다"는 토글 규칙으로 적혀 있고, 프로토타입은 제출 때 확인하지 않는다. | (a) 실행 순간 상태·잠금·대상 존재를 다시 확인하고 어긋나면 바꾸지 않고 모달을 닫은 뒤 토스트 "Changed by another action. Try again."을 보인다. 기록하는 값은 실행 시점 값이다. 테스트는 데이터를 직접 바꿔 재현한다. (공통 결정 D12, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC32 제출 시점 값, AC42, 6장 동시 변경 행, EX28. 입력 검사와의 순서는 Q24) |
| Q11 | 화면 설명 B의 Overview "목록 항목"은 EARN-001 Vault List의 열 전체를 뜻하는가? 1단계 화면의 요약 카드에는 TVL, Available liquidity, APY, Depositors, Vault gate만 있다. 1단계 화면대로 두는가? | 범위(그 요소가 1단계에 있는지)는 공통 문서 2장(1단계 화면에 없는 요소는 2단계)을 따른다. 1단계에 있는 요소의 동작·값이 본문과 프로토타입에서 다르면 본문을 따른다. (공통 결정 D1, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R5, 0장) |
| Q12 | Depositors 필터 값의 유지 범위: 프로토타입은 필터 값을 모든 볼트가 함께 쓰고 탭 전환이나 다른 볼트로 이동해도 유지한다. 볼트를 바꾸거나 화면을 다시 열 때 필터를 초기값(빈 검색어, All)으로 돌리는가? | (나) 메뉴를 누르면 필터·선택을 초기화하고, 주소에 담긴 탭만 복원한다. (공통 결정 D15, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC43, 6장 메뉴 재선택 행) |
| Q13 | Depositors 표의 행 클릭: 화면 설명 D는 "행 클릭 — Investor Detail로 이동", 이번 범위는 "Investor 상세 화면 이동"을 빼고, 프로토타입 행에는 클릭 동작이 없다. 1단계에서 행을 누르면 아무 일도 없는가(AC28)? 나중에 이동을 넣을 자리로 행을 클릭 가능하게 보이게 하는가? | 범위(그 요소가 1단계에 있는지)는 공통 문서 2장(1단계 화면에 없는 요소는 2단계)을 따른다. 1단계에 있는 요소의 동작·값이 본문과 프로토타입에서 다르면 본문을 따른다. (공통 결정 D1, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: 2장 제외, AC28, 6장 행 클릭 행, 0장) |
| Q14 | 잠긴 Edit, Exposed, New deposits 버튼(AC9)의 비활성 방식: `disabled` 속성(키보드 포커스가 가지 않고 Tab 순서에서 빠짐)인가, `aria-disabled="true"`와 클릭 · Enter · Space 무시(포커스는 감)인가? | (가) disabled 속성. 비활성 이유가 있으면 옆에 짧은 글자(예: Pending)를 함께 보여 색만으로 구분하지 않는다. (공통 결정 D6, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC9, 6장 승인 대기 행, EX15. 이유 글자의 문구와 자리는 Q23) |
| Q15 | 화면 주소의 탭 값이 Overview, Depositors, History가 아닌 값이면 무엇을 보이는가(Overview로 바꿈, 오류 안내 등)? 프로토타입은 선택된 탭 없이 본문이 빈다. History를 Overview로 바꿀 때(AC14) 화면 주소도 Overview로 고치는가? 주소 형식은 FND-001이 정하므로 함께 맞춘다. | (가) 없는 탭이면 첫 탭을 열고 주소를 고친다(이력에 남기지 않음). 대소문자는 구분한다. 탭을 바꾸면 주소에 반영하되 브라우저 이력은 바꿔 쓴다(replace). (공통 결정 D17, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC14, AC38, AC44, 5장 화면 주소, 6장 탭 값 행, EX20, EX21) |
| Q16 | Edit vault의 Display Name: 앞뒤 공백을 잘라 저장하는가? 공백만 있는 이름은 Q4의 빈 이름으로 보는가? 다른 볼트와 같은 이름을 허용하는가(거절하면 오류 문구는)? — D11에서 정한 부분(공백 부분): (나) 앞뒤 공백을 지우고 저장하며 공백만이면 빈 값으로 본다. 공백 범위는 JS trim() 기준, 가운데 공백은 그대로 둔다. — D41에서 정한 부분(같은 이름 허용 부분): (a) 허용하고 승인자가 확인한다(프로토타입). | 남은 부분 없음: 앞뒤 공백을 지워 저장하고 공백만이면 빈 이름으로 Q4대로 거절하며(D11), 다른 볼트와 같은 이름은 허용한다(D41). (테스트 판단: Claude) (반영: AC31, AC32, AC48, 5장 payload, 6장 Display Name 행, EX24, EX26, EX27) |
| Q17 | Edit vault의 Min Deposit: 요청 `summary`의 `min {M}`에 입력 문자열을 그대로 넣는가(프로토타입, `2e4`면 "min 2e4"와 payload 20000), 숫자로 바꾼 값을 표기하는가(예: "min 20,000", EX14가 바뀜)? `2e4`, `020000`, `20000.50` 같은 입력을 허용하는가? 상한이 있는가? | 빈 값, 0, 음수, 숫자가 아닌 값(2e4, 020000 포함)은 거절하고 "Enter a positive amount"를 보인다. 소수는 USDC 6자리까지 허용한다. summary에는 숫자로 바꾼 값을 fmt 천 단위로 쓴다. 상한은 없다. (공통 결정 D43, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC31, AC32, 5장 summary, 6장 Min Deposit 행, EX14, EX25, EX26. summary 소수 자릿수는 Q22, 소수 7자리 이상은 Q21) |
| Q18 | Edit vault 모달의 키보드 동작: 처음 포커스와 Esc는 FND-001 공통 모달이 정하는가? Enter로 제출하는가(그렇다면 Q4 검증도 적용)? 제출 뒤 Edit 버튼이 비활성이 되므로(AC33) 포커스는 어디로 가는가? | FND-001 공통 모달 부품을 따른다. Esc로 닫고(Cancel과 같은 결과) 바깥 클릭으로는 닫지 않는다. 열 때 첫 입력 칸(없으면 첫 버튼)에 포커스, Tab 포커스는 모달 안에 가두고, 닫으면 연 버튼으로 포커스를 돌린다. 입력 칸 Enter는 아무 동작 없음, IME 조합 중 Enter는 무시한다. (공통 결정 D5, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC49, 6장 Enter · Esc 행) |
| Q19 | 검색 칸에서 한글 조합 입력(IME) 중에도 입력마다 표를 다시 거르는가, 조합이 끝난 뒤(`compositionend`) 거르는가? 입력 칸을 다시 그리면 조합 중인 글자가 끊길 수 있다. | (나) 입력 칸은 다시 그리지 않고 결과 영역만 바꾼다. 조합 중에는 거르지 않고 compositionend 뒤에 거른다. 선택 상자 변경 뒤에는 표만 다시 그려 포커스가 그대로 남는다. (공통 결정 D33, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC24, AC50, 6장 IME 행) |
| Q20 | 이 화면에서 만든 `vault_change` 요청과 그에 따른 잠금이 새로 고침이나 재시작 뒤에도 남는가? 데이터 저장 방식이 FND-001 소관이면 그렇게 적는다. | (가) 메모리에만 둔다(새로 고침하면 예시 데이터 초기값). 열린 모달은 새로 고침·화면 주소 변경 때 닫는다. (공통 결정 D7, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC45, 5장 저장 위치, 6장 새로 고침 행) |
| Q21 | (Q4 · Q17 답변 반영 중 생김) Edit vault 모달의 입력 검사에서 거절했을 때(AC31) 모달을 열어 둔 채 입력값을 유지하는가, 닫는가? Min Deposit에 소수 7자리 이상(`1.1234567`)을 입력하면 거절하는가, 거절한다면 문구는 "Enter a positive amount"인가? `0.5`, `+5`, 앞뒤 공백이 있는 숫자는 숫자로 보는가? | 정수부 상한은 두지 않는다(공통 결정 D43, Q4·Q17 답 유지). 앞뒤 공백을 지운 값이 `숫자` 또는 `숫자.숫자(소수 1~6자리)` 형식이고(정수부는 "0" 한 자리가 아니면 0으로 시작하지 않음) 0보다 클 때만 통과한다. 소수 7자리 이상, `+5`, `2e4`, `020000`은 거절하고 문구는 "Enter a positive amount"다. `0.5`는 통과한다. 거절하면 모달을 열어 둔 채 입력값을 그대로 둔다. `payload.min`은 그 문자열을 Number로 바꾼 값이다. (테스트 판단: Claude) [답 변경] (반영: AC31, 6장 Min Deposit 행, EX31, EX37, 0장. 이전 반영의 정수부 1~9자리 제한과 Q4 · Q17의 철회 표시를 지움) |
| Q22 | (Q4 · Q17 답변 반영 중 생김) 요청 `summary`의 `min {M}`을 "fmt 천 단위"로 쓸 때 소수 자릿수는 몇 자리인가? 예: 20000은 "20,000"(머리의 Min deposit과 같은 0자리)인가 "20,000.00"(fmt 기본 2자리)인가? 20000.123456처럼 소수가 있는 값은 어떻게 쓰는가? | 소수가 없으면 머리의 Min deposit과 같은 0자리 천 단위("20,000"), 소수가 있으면 입력한 소수 자릿수 그대로 천 단위("20,000.123456")로 쓴다. (테스트 판단: Claude) (반영: AC32, 5장 summary, EX14, EX15, EX26, EX32. 끝자리 0은 Q31) |
| Q23 | (Q14 답변 반영 중 생김) 잠긴 Edit, Exposed, New deposits 버튼 옆에 보일 비활성 이유 글자의 문구는 "Pending"인가? 버튼마다 하나씩 보이는가, 버튼 묶음에 한 번 보이는가, 배너("Pending {요청 id} …")로 갈음하는가? | D6대로 잠긴 버튼마다 바로 옆에 짧은 글자 "Pending"을 하나씩 보인다. 배너로 갈음하지 않는다. (공통 결정 D6, 테스트 판단: Claude) (반영: AC9, 6장 승인 대기 행, EX15) |
| Q24 | (Q4 · Q10 답변 반영 중 생김) Submit for approval을 눌렀을 때 동시 변경(AC42)과 입력 검사 실패(AC31)가 함께이면 어느 쪽을 먼저 판정해 어떤 토스트를 보이는가? | D10의 순서(권한 → 대상 상태 → 잠금 → 동시 변경 → 입력 검사)대로 동시 변경을 먼저 판정하고 그 토스트 하나만 보인다. (공통 결정 D10, 테스트 판단: Claude) (반영: AC42, 6장 동시 변경 행, EX33) |
| Q25 | (검토 spec-review-2 4-7) 제출 뒤 Edit 버튼이 잠겨(`disabled`) Q18 답("닫으면 연 버튼으로 포커스")을 지킬 수 없을 때 포커스는 어디로 가는가? | 연 버튼이 `disabled`이면 상세 화면 제목(h1)으로 포커스를 옮긴다(h1은 `tabindex="-1"`). 연 버튼이 살아 있으면 Q18대로 그 버튼으로 돌린다. (테스트 판단: Claude) (반영: AC49, AC51, 6장 Enter · Esc 행, EX36. 볼트가 없어진 경우는 Q32) |
| Q26 | (검토 spec-review 3-1, spec-review-2 4-9) EARN-002 구현 전에 Exposed, New deposits 버튼을 누르면 무엇이 일어나는가? | 아무 일도 없다(모달, 주소 변경, 토스트 없음). 연결은 EARN-002가 한다. EARN-001 Q25 답과 같다. (테스트 판단: Claude) (반영: AC8, AC52, 6장 EARN-002 연결 전 행) |
| Q27 | (검토 spec-review 4-6, spec-review-2 4-12) Depositors 검색 칸의 앞뒤 공백과 길이 상한 | FND-001 R23(`matchText`)대로 앞뒤 공백을 지우고 비교한다. 검색 칸은 maxlength 500이다(EARN-001과 같음). (테스트 판단: Claude) (반영: AC21, AC53, 6장 검색어 행, EX34) |
| Q28 | (검토 spec-review 4-8, spec-review-2 4-6) Accrued yield가 반올림하면 0이 되는 음수(-0.004)일 때 | D14대로 "0.00"으로 보이고 손실 색(bad)을 쓰지 않는다. 부호와 색은 반올림한 뒤의 값으로 정한다. (공통 결정 D14, 테스트 판단: Claude) (반영: AC27, AC37, AC55, 6장 Accrued yield 0 행, EX35. `+` 표시는 Q30) |
| Q29 | (검토 spec-review-2 5-2) 5장의 요청 생성 함수(`newReq`)가 FND-001과 레포에 없다. 누가 만드는가? | 요청 객체를 만들어 `requests` 맨 앞에 넣고 `seq.req`를 늘리는 부분은 DOM 없는 함수로 `web/lib/`에 두고(볼트 전용으로 만들지 않아 APR-002가 이어받아 쓸 수 있게 한다), 토스트와 감사 기록 패널 다시 그리기는 `web/app.ts`가 한다. (테스트 판단: Claude) [답 변경] (반영: 2장 범위, R15, AC54, AC56, 5장 만드는 데이터, 0장) |
| Q30 | (Q28 답변 반영 중 생김) Q28 답은 반올림하면 0이 되는 음수(-0.004)를 "0.00"으로 보이고 "부호와 색은 반올림한 뒤의 값으로 정한다"고 한다. 반올림한 값 0은 AC27의 "0 이상"에 들어가 `+`가 붙으므로("+0.00") 두 문장이 맞지 않는다. -0.004는 "0.00"인가 "+0.00"인가? `cur − prin`이 정확히 0이거나 0.004일 때는 "+0.00"인가 "0.00"인가? | 정확히 0이거나 반올림해 0이 되는 값은 모두 "0.00"으로 보이고 `+`를 붙이지 않으며 중립 색을 쓴다. `+`는 반올림한 값이 0보다 클 때만 붙인다. (테스트 판단: Claude) (반영: AC27, AC37, AC55, 6장 Accrued yield 0 행, EX35, EX38, 0장) |
| Q31 | (Q22 답변 반영 중 생김) summary의 min에서 소수부 끝자리가 0인 입력은 어떻게 쓰는가? `20000.50`은 입력 자릿수대로 "20,000.50"인가, 숫자로 바꾼 값(20000.5)대로 "20,000.5"인가? `20000.0`은 소수부가 있는 입력으로 보아 "20,000.0"인가, 소수가 없는 값으로 보아 "20,000"인가? | 입력한 소수 자릿수를 그대로 쓴다. `20000.50`은 "20,000.50", `20000.0`은 "20,000.0"이다. (테스트 판단: Claude) (반영: AC32, 5장 summary, 6장 Min Deposit 행, EX39) |
| Q32 | (Q25 답변 반영 중 생김) Edit vault 모달이 열린 사이 볼트가 `vaults`에서 없어져 AC42로 거절되면, 다시 그린 화면은 "not found" 안내(AC46)이고 Edit 버튼과 볼트 H1이 없다. 그때 포커스는 어디로 가는가(안내 문구, "← Vaults" 버튼 등)? | 다시 그린 not found 안내의 "← Vaults" 버튼으로 포커스를 옮긴다. (테스트 판단: Claude) (반영: AC51, 6장 Enter · Esc 행, EX41) |
| Q33 | (검토 spec-review 5-1, spec-review-2 5-1) Min Deposit 칸 `em`이 `type="number"`면 브라우저가 " 0.5 ", "+5"를 바꿔 AC31 규칙을 판정할 수 없다. 칸 형식을 어떻게 하는가? | `em`은 `type="text"`, `inputmode="decimal"`로 두어 입력한 문자열을 그대로 AC31 규칙으로 검사한다. (테스트 판단: Claude) (반영: AC29, 6장 Min Deposit 형식 행) |
| Q34 | (검토 spec-review 4-1) Accrued yield의 차이 값을 부동소수 뺄셈으로 구하는가? | 정확한 십진 값(`web/lib/dashboard.ts`의 십진 도우미)으로 빼고 반올림은 표시할 때 한 번만 한다. 9999.995 − 10000은 -0.005라 "-0.01"(bad 색)이다. (테스트 판단: Claude) (반영: AC27, 6장 부동소수 행, EX40) |
| Q35 | (검토 spec-review 4-2, spec-review-2 5-4) AC31로 거절돼 모달이 열린 채 남을 때 포커스, 그리고 FND-001 H1 부품에 `tabindex` 옵션이 없는 문제 | 거절되면 포커스를 처음 걸린 칸(Display Name이면 `en`, Min Deposit이면 `em`)으로 옮긴다. H1의 `tabindex="-1"`은 `web/app.ts`가 포커스를 옮기기 직전에 단다(공통 부품은 고치지 않는다). (테스트 판단: Claude) (반영: AC31, AC51, AC57, 6장 Edit 입력 행, EX42) |
| Q36 | (개발 · 검증 중 생김, spec-review-2 4-1) Min Deposit의 매우 큰 값을 어떻게 처리하는가? 정수부 상한이 없고(Q21) `payload.min`은 Number로 바꾼 값이라, 16자리를 넘는 정수는 summary와 payload가 입력과 다른 숫자가 되고(`12345678901234567890` → payload 12345678901234567000, summary "12,345,678,901,234,567,000"), 아주 큰 값(`1` 뒤에 0 400개)은 Infinity가 되어 summary가 "∞"인 요청이 만들어진다. 이대로 두는가, 거절(문구 포함)하거나 `em`에 길이 상한을 두는가? (현재 구현: `Number(입력)`을 그대로 쓰고 `fmt(값, 입력 소수 자릿수)`로 summary를 쓴다. 거절하지 않고 `em`에 maxlength가 없다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC58, 5장 payload, 6장 큰 Min Deposit 행, EX43) |
| Q37 | (개발 중 생김, spec-review-2 4-5) AC31의 "숫자"에 전각 숫자("２００００") 등 ASCII 밖의 숫자를 포함하는가? (현재 구현: ASCII 0~9만 숫자로 보아 전각 숫자는 "Enter a positive amount"로 거절한다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC31, 6장 Min Deposit 형식 행, EX44) |
| Q38 | (개발 · 검증 중 생김, spec-review-2 4-2, 변이 web/lib/vault.ts:156~159) Edit vault 모달의 Min Deposit 칸(`em`)에 미리 채우는 현재 `min`의 글자 형식은 무엇인가(지수 표기 여부)? `min`이 0이거나 음수일 때는 무엇을 채우는가? (현재 구현: 지수 표기 없는 십진 글자로 채운다. 10000 → "10000", 1e21 → "1000000000000000000000". 음수는 "-" 뒤에 절댓값 글자, 0은 "0") | 현재 구현대로 (테스트 판단: Claude) (반영: AC29, AC59, EX45) |
| Q39 | (개발 · 검증 중 생김, spec-review-2 4-3, 변이 web/lib/requests.ts:62) 요청 생성 함수(R15)에 요청 유형 표(`RT`)에 없는 `type`이 오면 요청을 만드는가? 만든다면 감사 기록 "Request created · {label}"의 label은 무엇인가? (현재 구현: 거절하지 않고 요청을 만들며, label은 `type` 값을 그대로 쓴다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC60, 6장 없는 type 행, EX47) |
| Q40 | (개발 · 정합 체크 중 생김, spec-review 4-4, 변이 web/app.ts:656) 화면을 그린 뒤 데이터가 바뀌어 볼트가 없어졌거나 같은 볼트 대상 "In Review" 요청이 생겼는데 아직 활성으로 보이는 Edit 버튼을 누르면 무엇을 하는가? 모달이 열린 사이 그렇게 바뀐 뒤 Cancel, ✕, Esc로 닫으면 포커스와 화면은 어떻게 되는가? (현재 구현: Edit을 누르면 모달을 열지 않고 화면을 다시 그린다(볼트가 없으면 not found 안내, 잠겼으면 잠금 표시). Cancel, ✕, Esc로 닫으면 다시 그리지 않고 Edit 버튼으로 포커스를 돌린다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC51, AC61, AC62, 6장 낡은 Edit 버튼 · 열린 모달 닫기 행) |
| Q41 | (개발 · 검증 중 생김, spec-review 5-1) Accrued yield에 천 단위 구분을 쓰는가? 양수는 EX9("+3,912.30")가 정하지만 AC27 문장은 `+{반올림한 값}`만 적었고, 음수(예: -1234)의 표시는 예시가 없다. (현재 구현: `roundFixed`로 한 번 반올림한 뒤 `fmt(..., 2)`로 천 단위 구분한다. 음수도 "-1,234.00"처럼 구분한다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC27, 6장 손실 행, EX46) |
| Q42 | (개발 · 검증 중 생김) 스펙에 없는 컨트롤 속성을 이대로 확정하는가? 머리 버튼 id `vault-csv`, `vault-edit`, `vault-exposed`, `vault-newdep`, 모달 제출 버튼 id `vault-edit-submit`, Display Name(`en`) · Min Deposit(`em`) 칸의 `required` 속성. (현재 구현: 위 id를 쓰고, `en`, `em`에 필수 표시와 함께 `required` 속성을 단다. form이 아니라 브라우저 검사는 일어나지 않는다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC5, AC29) |
| Q43 | (개발 · 검증 중 생김) Vault Detail의 Export CSV 버튼을 토스트 "CSV exported"가 보이는 동안 다시 누르면 막는가(EARN-001은 막는다)? (현재 구현: 막지 않는다. 누를 때마다 토스트를 다시 보인다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC63, 6장 Export CSV 반복 행) |
| Q44 | (검증 중 생김, spec-review-2 5-1) AC56 "다시 그린 감사 기록 패널에 보인다"는 감사 기록 패널이 닫혀 있을 때 무엇을 뜻하는가(패널을 여는가, 기록만 남기는가)? (현재 구현: FND-001 `audit()`대로 기록을 `audit` 데이터에 남기고, 패널이 열려 있을 때만 다시 그려 보인다. 닫혀 있으면 열지 않는다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC56) |
| Q45 | (정합 체크 중 생김) AC4 머리 아래 줄의 긴 주소가 폭 400px에서 넘치지 않도록 넣은 `.page-head .sub{overflow-wrap:anywhere}` 규칙이 FND-001 머리를 쓰는 모든 화면의 아래 줄에 적용된다. 다른 화면에도 적용되는 것을 허용하는가, 이 화면에만 적용해야 하는가? (현재 구현: `web/styles.css`의 EARN-004 절에 넣어 모든 화면의 머리 아래 줄에 적용된다. 현재 데이터의 다른 화면 표시는 같다) | 현재 구현대로 (테스트 판단: Claude) (반영: 2장 범위, AC64, 6장 폭 400px 행) |
| Q46 | (변이 web/views/vault.ts:89, 104, 110, 145, 148, 152, 180, 183) 머리 틀, Overview · Depositors 요약 카드 묶음, 필터 카드, Edit vault 모달 입력 칸 묶음의 배치(감싸는 틀 구조)를 스펙에서 정하는가? 지금 스펙은 항목과 순서만 정하고 배치는 정하지 않아, 틀을 없애는 변이가 테스트를 통과한다. (현재 구현: 머리는 FND-001 `pageHead`와 같은 `page-head`/`ph-main` 구조, 요약은 `stats` 묶음, 필터는 필터 카드, 모달 입력은 `filters vault-edit` 묶음으로 감싼다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC65) |
| Q47 | 다음 `[추정]` 항목을 현재 구현대로 확정하는가? (1) AC24의 Depositors 검색 칸 id `dq`. (현재 구현: 검색 칸 id는 `dq`다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC24 근거, 0장 추정 항목) |
