# LST-002: Lending Settings › Request change (Modal)

- 상태: 승인
- 기획 문서: docs/planning/lst-request-change.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 14개, AC 30개, 예시 20행, 미결 질문 17개
- 추정 항목: AC23(제출 순간 잠금 재확인, Q11), AC29(입력 컨트롤 고정 id 이름), 5.3 표의 id 값, 6절 "모달을 연 뒤 같은 대상이 잠김" 행
- 검토 반영(spec-review.md, spec-review-2.md): AC7 호출 형식, AC12(AC11과 겹침 해소, 반영 시점은 Q12), AC16(대기 요청 여러 건), AC23 근거, AC27 조건, 6절 출처 표시를 고쳤고 AC30(정규화 값 다시 채움)과 Q11~Q17을 더했다
- 기획 문서 안에서 서로 다른 곳
  - 화면 설명 C(§7.3)는 Fee recipient를 "등록된 DAP 수수료 지갑만 허용"이라고만 적고, 프로토타입은 앞 6글자 일치(`AMATCH`)로 등록 지갑을 찾는다. 같은 `treasuryOf`를 저장 검사(LST-001 settingsCheck)도 쓰므로 모달만 바꾸면 검사와 어긋난다. 프로토타입 규칙을 두고 Q6으로 확인을 요청한다
  - 화면 설명 A의 탭 설명은 "수수료(Borrower Fee · 수령 주소)"인데 프로토타입 Fees 탭에는 Lender Fee 입력도 있다. 화면 설명 C는 Lender Fee 변경을 "요청 → 승인"으로 정한다. 프로토타입대로 R5에 넣었고 Q4로 확인을 요청한다.
  - 화면 설명 C의 저장 검증 "Min Borrow ≤ 가장 낮은 1인 한도"는 대출 한도(`limits`)를 쓰는데, 공통 문서는 `limits`를 2단계 항목, 대출 한도 도입 여부를 결정 대기로 둔다. 검사 규칙은 LST-001(settingsCheck) 소관이라 본문은 settingsCheck 결과를 그대로 보이게 했고 Q5로 올렸다.
  - 예시 데이터의 기존 요청 REQ-L-0012 요약("ACRED Alert 2 52% → 50%")은 프로토타입이 만드는 요약 형식("ACRED steps 40/45/52 → 40/45/50")과 다르다. 새 요청은 프로토타입 형식으로 적었고 Q8로 올렸다.
  - 화면 설명 A는 "저장 검증 · 영향 미리보기 → 요청"이지만 1단계 화면과 범위 규칙에서 영향 미리보기는 2단계다. 범위 규칙대로 제외했다.
- 범위에서 뺀 것
  - Borrow limits 탭: 기획 문서 "이번 범위에서 빼는 것", 2단계
  - 영향 미리보기: 같은 이유, 2단계
  - 승인 처리, 승인 후 값 반영, Change history 기록, Applies from 표시: APR-002(applyReq) 소관
  - 저장 검사 규칙 자체: LST-001이 정의하는 settingsCheck를 쓴다
  - [Request change] 버튼의 위치와 노출, 승인 대기 배너(Lending Settings 화면 쪽), Change history 카드: LST-001 소관
  - 승인 담보 추가 · 제외: LST-003 소관

## 1. 목적

운영자가 Lending Settings의 담보별 LTV 단계, 수수료, 최소 금액을 바꿀 때 저장 검사를 통과한 변경만 승인 요청(`settings`)으로 올리게 하고, 같은 대상에 승인 대기 요청이 있으면 새 요청을 막는다.

## 2. 범위

### 포함

- [Request change] 모달의 탭 3개: Collateral LTV steps, Fees, Minimums
- 탭별 입력 칸과 현재 값 채우기
- 저장 검사 결과 배너 표시(검사 규칙은 LST-001의 settingsCheck)
- 변경 없음, 검사 실패, 승인 대기 잠금일 때 제출 막기
- 제출 시 승인 요청(`settings`) 생성: 대상, 요약, 내용(payload)

### 제외

- Borrow limits 탭(2단계)
- 영향 미리보기(2단계)
- 승인 · 반려, 승인 후 값 반영, Change history 기록(APR-002)
- 저장 검사 규칙의 정의(LST-001)
- [Request change] 버튼, Lending Settings 화면의 승인 대기 배너와 Change history 카드(LST-001)
- 승인 담보 추가 · 제외(LST-003)

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | 모달은 제목 "Request change", 닫기 버튼, 탭 3개(Collateral LTV steps, Fees, Minimums), 아래 버튼 Cancel과 Submit for approval로 구성한다 | [기획] 1단계 화면 LST-M, 이번 범위 "탭 3개" |
| R2 | 모달을 열면 Collateral LTV steps 탭이 선택되고, 승인 담보 중 잠기지 않은 첫 담보가 선택되며, 그 담보의 현재 Max Borrow · Alert 1 · Alert 2 값이 입력 칸에 채워진다 | [기획] 프로토타입 reqChange, rcBody |
| R3 | Collateral 선택 상자에서 담보를 바꾸면 입력 칸을 새 담보의 현재 값으로 다시 채운다 | [기획] 프로토타입 rcBody `sel("rca",…,"UI.rc={kind:'collat',a:this.value}")` |
| R4 | Collateral LTV steps 탭은 입력 값으로 계산한 저장 검사 결과를 배너로 보인다 | [기획] 이번 범위 "탭별 입력과 저장 검사", 프로토타입 rcBody |
| R5 | Fees 탭은 Borrower Fee, Lender Fee, Fee recipient를 입력받고 현재 값으로 채운다. Fee recipient는 등록 수수료 지갑과 일치하면 그 지갑 주소로 정규화한다 | [기획] §7.3 수수료, 프로토타입 rcBody `ks=["fee","lenderFee","feeTo"]` |
| R6 | Minimums 탭은 Min Borrow, Min Lend를 입력받고 현재 값으로 채운다 | [기획] §7.3 Min Borrow · Min Lend, 프로토타입 rcBody |
| R7 | Fees · Minimums 탭은 저장 검사 결과를 배너로 보인다. 통과면 모든 검사 문구를, 실패면 실패한 검사 문구만 보인다 | [기획] 프로토타입 rcBody `cks.filter(c=>ok\|\|!c[1])` |
| R8 | Submit for approval은 값이 바뀌었고, 저장 검사를 모두 통과했고, 대상이 잠겨 있지 않을 때만 누를 수 있다 | [기획] 이번 범위 "변경이 없거나 검사를 통과하지 못하면 제출 불가" |
| R9 | 같은 대상에 검토 중인 `settings` 요청이 있으면 그 대상은 잠기고, 모달은 대기 요청을 알리는 배너를 보인다. 다른 대상은 잠기지 않는다 | [기획] 이번 범위 "같은 대상은 승인 대기 중 잠금", §7.1 승인 대기 배너, 프로토타입 rcLock |
| R10 | 제출하면 승인 요청(`settings`) 1건을 정해진 대상, 요약, payload로 만들고 모달을 닫는다 | [기획] 이번 범위 "제출 시 승인 요청(settings) 생성", 공통 문서 §6 · §8 newReq |
| R11 | Cancel 또는 ✕를 누르면 요청을 만들지 않고 모달을 닫는다 | [기획] 1단계 화면 `<mf>`, 프로토타입 closeM |
| R12 | 탭을 바꾸면 입력한 값을 버리고 새 탭을 현재 값으로 연다 | [기획] 프로토타입 rcTab |
| R13 | 사용자 입력과 데이터 값(주소, 대상, 요약)은 HTML로 해석되지 않고 글자 그대로 표시된다 | [코드] CLAUDE.md 화면 규칙 `esc()` |
| R14 | 제출은 설정 값(`collat`, `globals`)과 변경 이력(`setHist`)을 바꾸지 않는다 | [기획] 이번 범위에서 빼는 것 "승인 처리와 승인 후 값 반영 · Change history 기록(APR-002)" |

## 4. 수용 기준 (AC)

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | Lending Settings 화면 | [Request change]로 모달을 연다 | 제목 "Request change"와 닫기 버튼 "✕"가 있고, 탭이 Collateral LTV steps, Fees, Minimums 순서로 3개 있으며 Collateral LTV steps가 선택 상태다. "Borrow limits" 탭은 없다. 아래에 Cancel, Submit for approval 버튼이 있다 | [기획] 1단계 화면 LST-M |
| AC2 | R1 | 모달이 열려 있다 | 세 탭을 각각 연다 | 어느 탭에도 영향 미리보기("Impact preview") 요소가 없다 | [기획] 이번 범위에서 빼는 것 "영향 미리보기(2단계)" |
| AC3 | R2 | 모달을 연다 | Collateral 선택 상자를 본다 | 옵션은 `collat` 중 `status`가 "Approved"인 항목의 `a`이고 `collat` 배열 순서와 같다 | [기획] 프로토타입 rcBody `S.collat.filter(x=>x.status==="Approved")` |
| AC4 | R2 | 승인 담보 중 잠기지 않은 담보가 하나 이상 있다 | 모달을 연다 | 승인 담보를 `collat` 순서로 보았을 때 AC16 기준으로 잠기지 않은 첫 담보가 선택된다 | [기획] 프로토타입 reqChange |
| AC5 | R2 | 모달을 연다 | 입력 칸을 본다 | 숫자 입력 칸 3개가 "Max Borrow LTV %", "Alert 1 LTV %", "Alert 2 LTV %" 순서로 있고 값은 선택 담보의 `max`, `a1`, `a2`다 | [기획] 1단계 화면 LST-M, 프로토타입 rcBody |
| AC6 | R3 | Collateral LTV steps 탭에서 입력 값을 바꿨다 | Collateral 선택 상자에서 다른 담보를 고른다 | 입력 칸 3개가 새 담보의 `max`, `a1`, `a2`로 바뀌고 이전 입력은 남지 않는다. 검사 배너와 잠금 배너(AC16)는 새 담보 기준으로 다시 그려진다 | [기획] 프로토타입 rcBody |
| AC7 | R4 | Collateral LTV steps 탭 | 입력 칸 값을 바꾼다 | 배너가 settingsCheck(`{kind:"collat", a, max, a1, a2}`, 세 값은 현재 입력 값)의 첫 결과로 다시 그려진다. settingsCheck가 읽는 데이터(`markets` 등)를 넘기는 방식은 LST-001이 정한다. 통과면 "Save check passes · " 뒤에 그 결과 문구, 실패면 "Save check fails · " 뒤에 그 결과 문구가 나온다. 통과와 실패는 글자와 함께 배너 종류로도 구분된다 | [기획] 프로토타입 rcBody, 이번 범위 "settingsCheck를 쓴다" |
| AC8 | R5 | Fees 탭을 연다 | 입력 칸을 본다 | 입력 칸 3개가 "Borrower Fee Rate %", "Lender Fee Rate %", "Fee recipient address" 순서로 있고 값은 `globals.fee`, `globals.lenderFee`, `globals.feeTo`다. 앞의 둘은 숫자 입력 칸이다 | [기획] 프로토타입 rcBody, `GL` |
| AC9 | R5 | Fees 탭 | Fee recipient address 칸에 값을 넣는다 | 공통 문서 §8 `treasuryOf`로 `treasury`에서 일치하는 지갑을 찾으면 그 지갑의 `addr`를, 없으면 입력의 앞뒤 공백을 뺀 값을 Fee recipient 값으로 삼는다. 이 값으로 변경 판정, 검사, 요약, payload를 만든다 | [기획] 프로토타입 rcBody `feeTo:t?t.addr:this.value.trim()`, 공통 문서 §8 |
| AC10 | R6 | Minimums 탭을 연다 | 입력 칸을 본다 | 숫자 입력 칸 2개가 "Min Borrow Amount (USDC)", "Min Lend Amount (USDC)" 순서로 있고 값은 `globals.minBorrow`, `globals.minLend`다 | [기획] 프로토타입 rcBody, `GL` |
| AC11 | R7 | Fees 또는 Minimums 탭 | 탭을 열거나 입력을 바꾼다 | 검사 입력은 `{kind:"fees"\|"mins", g:바뀐 항목}`(바뀐 항목이 없으면 빈 `g`)이고 settingsCheck 결과의 모든 항목이 통과면 배너가 "Save check passes · " 뒤에 모든 항목 문구를 " · "로 이어 보인다. 하나라도 실패면 "Save check fails · " 뒤에 실패한 항목 문구만 원래 순서대로 " · "로 이어 보인다 | [기획] 프로토타입 rcBody |
| AC12 | R7 | 세 탭 중 어느 탭 | 입력 값을 바꾼다 | 검사 배너(AC7, AC11), 변경 판정(AC14, AC15), Submit for approval 상태(AC13)가 모두 같은 새 값 기준으로 다시 정해진다. 새 값이 반영되는 시점(키 입력마다 또는 값 확정 때)과 Enter 키 동작은 Q12 답변으로 확정한다 | [기획] 프로토타입 rcBody `onchange=…render()` |
| AC13 | R8 | 모달이 열려 있다 | Submit for approval의 상태를 본다 | (변경 있음 AND 검사 모두 통과 AND 대상 잠금 없음)일 때만 활성이고, 그 밖에는 `disabled`다 | [기획] 프로토타입 rcBody `UI.rc.payload?"":"disabled"` |
| AC14 | R8 | Collateral LTV steps 탭 | 변경 여부를 판정한다 | 입력 세 값 중 하나라도 선택 담보의 `max`, `a1`, `a2`와 숫자로 다르면 변경 있음이다. 값을 바꿨다가 원래 값으로 되돌리면 변경 없음이다 | [기획] 프로토타입 rcBody `cur.max!==c.max\|\|…` |
| AC15 | R8 | Fees 또는 Minimums 탭 | 변경 여부를 판정한다 | 탭의 항목마다 입력 값(Fee recipient는 AC9로 정한 값)을 `globals`의 같은 항목과 비교해 하나라도 다르면 변경 있음이다 | [기획] 프로토타입 rcBody `if(g[k]!==S.globals[k])` |
| AC16 | R9 | `requests`에 `type`이 "settings", `status`가 "In Review", `target`이 현재 탭의 대상(AC19)과 같은 요청이 있다 | 그 대상을 연다 | 탭 내용 맨 위에 "`<id>` is pending for `<target>` (`<summary>`) — approve or reject it first" 배너가 나오고 Submit for approval은 비활성이다. 입력 칸과 검사 배너는 그대로 보이고 입력할 수 있다. 조건에 맞는 요청이 여러 건이면 `requests` 배열에서 가장 앞의 건을 보인다 | [기획] 프로토타입 rcLock(`find`), rcBody |
| AC17 | R9 | 한 대상만 잠겨 있다 | 다른 담보의 LTV steps, Fees, Minimums를 연다 | 잠금 배너가 없고 AC13 조건으로 제출할 수 있다. `status`가 "In Review"가 아니거나 `type`이 "settings"가 아닌 요청은 잠금을 만들지 않는다 | [기획] §7.1 "대기 중인 항목만 잠금", 프로토타입 rcLock |
| AC18 | R10 | Submit for approval이 활성이다 | 누른다 | `requests` 맨 앞에 1건이 추가된다: `type` "settings", `target`(AC19), `summary`(AC21), `payload`(AC20), `by` 현재 역할 키, `status` "In Review", `id`와 `at`은 공통 문서 §8 newReq 규칙. 감사 기록과 알림도 newReq 규칙대로 남는다. 모달이 닫힌다 | [기획] 프로토타입 rcBody `newReq('settings',…)`, 공통 문서 §6 · §8 |
| AC19 | R10 | 제출 | 대상을 정한다 | Collateral LTV steps는 "`<a>` LTV steps", Fees는 "Fees", Minimums는 "Minimums"다 | [기획] 프로토타입 rcTarget |
| AC20 | R10 | 제출 | payload를 만든다 | Collateral LTV steps는 `{kind:"collat", a, max, a1, a2}`로 세 값을 모두 담는다. Fees는 `{kind:"fees", g}`, Minimums는 `{kind:"mins", g}`이고 `g`에는 바뀐 항목만 담는다 | [기획] 프로토타입 rcBody |
| AC21 | R10 | 제출 | 요약을 만든다 | Collateral LTV steps는 "`<a>` steps `<현재 max>`/`<현재 a1>`/`<현재 a2>` → `<새 max>`/`<새 a1>`/`<새 a2>`"다. Fees · Minimums는 바뀐 항목마다 "`<GL 표시 이름>` `<glv(이전 값)>` → `<glv(새 값)>`"을 탭의 항목 순서(fee, lenderFee, feeTo / minBorrow, minLend)대로 ", "로 잇는다 | [기획] 프로토타입 rcBody `UI.rc.sum`, 공통 문서 §8 `glv` |
| AC22 | R10 | Submit for approval을 한 번 누른다 | 요청 수를 센다 | 정확히 1건만 생긴다. 모달이 닫혀 같은 내용을 다시 누를 수 없다 | [기획] 프로토타입 rcBody `newReq(…);closeM()` |
| AC23 | R9 | 모달을 연 뒤 같은 대상에 검토 중인 `settings` 요청이 생겼다 | Submit for approval을 누른다 | 요청을 만들지 않고 AC16 잠금 배너를 보이며 Submit for approval은 비활성이 된다. 이 AC를 유지할지는 Q11 답변으로 확정한다 | [추정] |
| AC24 | R14 | 요청을 제출했다 | `collat`, `globals`, `setHist`를 본다 | 제출 전과 같다 | [기획] 이번 범위에서 빼는 것 "승인 후 값 반영 · Change history 기록" |
| AC25 | R11 | 값을 바꾼 상태 | Cancel 또는 ✕를 누른다 | 모달이 닫히고 `requests`, `collat`, `globals`, `seq.req`가 바뀌지 않는다 | [기획] 프로토타입 closeM |
| AC26 | R12 | 한 탭에서 값을 바꿨다 | 다른 탭을 누른다 | Fees · Minimums 탭은 `globals`의 현재 값으로 열린다. Collateral LTV steps 탭은 AC4의 기본 담보와 그 현재 값으로 열린다. 이전 탭의 입력은 남지 않는다 | [기획] 프로토타입 rcTab |
| AC27 | R13 | `requests`에 `type` "settings", `status` "In Review", `target` "Fees", `summary` "`<b>s</b>`"인 요청이 있다 | Fees 탭을 열고 Fee recipient address 칸에 `<b>x</b>`를 넣는다 | 입력 칸의 `<b>x</b>`와 잠금 배너의 요약 `<b>s</b>`가 글자 그대로 보이고 `b` 요소가 생기지 않는다 | [코드] CLAUDE.md 화면 규칙 |
| AC28 | R1 | 모달이 열려 있다 | 키보드만으로 탭 전환, 입력, 제출, 취소를 한다 | 모두 할 수 있다 | [코드] CLAUDE.md "키보드로 조작할 수 있게 한다" |
| AC29 | R1 | 모달이 열려 있다 | 입력 컨트롤과 버튼의 id를 본다 | 5.3 표의 고정 id를 가진다 | [추정] |
| AC30 | R5 | Fees 탭 | Fee recipient address 칸에 값을 넣고 반영된다(Q12) | 칸에는 AC9로 정한 값이 다시 채워진다. 등록 지갑과 일치하면 그 지갑의 `addr`, 아니면 앞뒤 공백을 뺀 입력이다 | [기획] 프로토타입 rcBody `value="${esc(g.feeTo)}"` |

### 4.1 예시

예시 데이터 `web/data/sample.js`의 초기 상태, 역할 `ops` 기준이다. 검사 문구는 LST-001 settingsCheck가 프로토타입대로 구현되었다고 보고 계산했다.

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | 모달을 연다 | Collateral 옵션 ACRED, BUIDL, tAAPL. ACRED는 REQ-L-0012로 잠겨 있어 BUIDL이 선택된다. 입력 35 / 40 / 46. 배너 "Save check passes · Max Borrow 35% < Alert 1 40% < Alert 2 46% < lowest LLTV 50%". Submit for approval 비활성(변경 없음) | AC3, AC4, AC5, AC7, AC13 |
| EX2 | EX1에서 Collateral을 ACRED로 바꾼다 | 맨 위 배너 "REQ-L-0012 is pending for ACRED LTV steps (ACRED Alert 2 52% → 50%) — approve or reject it first". 입력 40 / 45 / 52. 배너 "Save check passes · Max Borrow 40% < Alert 1 45% < Alert 2 52% < lowest LLTV 55%". Submit 비활성 | AC6, AC16 |
| EX3 | EX2에서 Alert 2를 50으로 바꾼다 | 검사는 통과("… Alert 2 50% < lowest LLTV 55%")하지만 잠금 때문에 Submit 비활성 | AC13, AC16 |
| EX4 | EX1에서 Alert 2를 48로 바꾼다 | 배너 "Save check passes · Max Borrow 35% < Alert 1 40% < Alert 2 48% < lowest LLTV 50%". Submit 활성 | AC7, AC13, AC14 |
| EX5 | EX4에서 Submit for approval | `requests` 맨 앞에 `id` "REQ-L-0013", `type` "settings", `target` "BUIDL LTV steps", `summary` "BUIDL steps 35/40/46 → 35/40/48", `payload` `{kind:"collat", a:"BUIDL", max:35, a1:40, a2:48}`, `by` "ops", `status` "In Review". 모달 닫힘. `requests` 2건. BUIDL의 `collat` 값은 35 / 40 / 46 그대로 | AC18, AC19, AC20, AC21, AC22, AC24 |
| EX6 | EX5 뒤 모달을 다시 연다 | ACRED, BUIDL이 잠겨 있어 tAAPL이 선택된다. 입력 40 / 45 / 50. 배너 "Save check passes · Max Borrow 40% < Alert 1 45% < Alert 2 50% < lowest LLTV 55%" | AC4 |
| EX7 | EX1에서 Alert 2를 50으로 바꾼다 | 배너 "Save check fails · Max Borrow 35% < Alert 1 40% < Alert 2 50% < lowest LLTV 50%". Submit 비활성 | AC7, AC13 |
| EX8 | EX1에서 Max Borrow를 40으로 바꾼다 | 배너 "Save check fails · Max Borrow 40% < Alert 1 40% < Alert 2 46% < lowest LLTV 50%". Submit 비활성 | AC7, AC13 |
| EX9 | EX4에서 Alert 2를 다시 46으로 바꾼다 | 배너는 통과, Submit 비활성(변경 없음) | AC14 |
| EX10 | Fees 탭을 연다 | 입력 0.5 / 0 / 0x7d1e…a930. 배너 "Save check passes · Fee rates are between 0% and 5% · Fee recipient is a registered DAP fee wallet (DAP Fee Wallet 1 · BitGo)". Submit 비활성 | AC8, AC11 |
| EX11 | Fees 탭에서 Borrower Fee Rate를 0.75로 바꾸고 제출 | `target` "Fees", `summary` "Borrower Fee Rate 0.50% → 0.75%", `payload` `{kind:"fees", g:{fee:0.75}}` | AC19, AC20, AC21 |
| EX12 | Fees 탭에서 Borrower Fee Rate 0.75, Lender Fee Rate 0.1로 바꾸고 제출 | `summary` "Borrower Fee Rate 0.50% → 0.75%, Lender Fee Rate 0.00% → 0.10%", `payload` `{kind:"fees", g:{fee:0.75, lenderFee:0.1}}` | AC20, AC21 |
| EX13 | Fees 탭에서 Fee recipient에 "0x51ab"를 넣고 제출 | Fee recipient 값 "0x51ab…0e77"(칸에도 "0x51ab…0e77"이 보인다). 배너 "Save check passes · Fee rates are between 0% and 5% · Fee recipient is a registered DAP fee wallet (DAP Fee Wallet 2 · BitGo)". `summary` "Fee recipient 0x7d1e…a930 → 0x51ab…0e77", `payload` `{kind:"fees", g:{feeTo:"0x51ab…0e77"}}` | AC9, AC11, AC21, AC30 |
| EX14 | Fees 탭에서 Fee recipient에 " 0X7D1E " 를 넣는다 | Fee recipient 값 "0x7d1e…a930"(현재 값과 같음). Submit 비활성(변경 없음) | AC9, AC15 |
| EX15 | Fees 탭에서 Fee recipient에 "0x9f00…" 를 넣는다 | 배너 "Save check fails · Fee recipient is not a registered DAP fee wallet". Submit 비활성 | AC11, AC13 |
| EX16 | Fees 탭에서 Borrower Fee Rate를 6으로 바꾼다 | 배너 "Save check fails · Fee rates are between 0% and 5%". Submit 비활성 | AC11 |
| EX17 | Minimums 탭을 연다 | 입력 1000 / 10000. 배너 "Save check passes · Minimums are positive · Min Borrow 1,000 ≤ lowest per-investor limit 1,000,000". Submit 비활성 | AC10, AC11 |
| EX18 | Minimums 탭에서 Min Lend를 20000으로 바꾸고 제출 | `target` "Minimums", `summary` "Min Lend Amount 10,000 USDC → 20,000 USDC", `payload` `{kind:"mins", g:{minLend:20000}}` | AC19, AC20, AC21 |
| EX19 | Minimums 탭에서 Min Borrow를 0으로 바꾼다 | 배너 "Save check fails · Minimums are positive". Submit 비활성 | AC11 |
| EX20 | `requests`에 `{id:"REQ-L-0013", type:"settings", target:"Fees", summary:"Borrower Fee Rate 0.50% → 0.60%", status:"In Review"}`를 더한 상태에서 Fees 탭을 열고 Borrower Fee Rate를 0.75로 바꾼다 | 맨 위 배너 "REQ-L-0013 is pending for Fees (Borrower Fee Rate 0.50% → 0.60%) — approve or reject it first". Submit 비활성. Minimums 탭은 잠금 배너가 없다 | AC16, AC17 |

## 5. 인터페이스·데이터 변경

API, DB 스키마, 컨트랙트 변경은 없다. 예시 데이터에 새 필드를 더하지 않는다. 아래는 다른 스펙(LST-001 settingsCheck, APR-001 · APR-002 요청 목록 · 승인 반영)과 맞춰야 하는 형식이다.

### 5.1 입력 계약

- 보장하는 곳: Q1 답변으로 확정한다. 입력은 두 가지다.
  - 데이터: `collat`, `markets`, `globals`, `treasury`, `limits`, `requests`, `seq`(현재 `web/data/sample.js`, 나중에 백엔드 응답)
  - 사용자 입력: 숫자 입력 칸 7개와 Fee recipient 글자 입력 칸 1개
- 실제로 들어올 수 있는 형식 이탈
  - 숫자 입력 칸을 비운 경우(프로토타입은 0으로 읽는다). Q2
  - 소수 자릿수가 긴 숫자 입력. Q2
  - LTV 0 · 음수 · 100 초과, 매우 큰 Min Lend. Q13
  - 매우 긴 Fee recipient 입력. Q15
  - 승인 담보가 모두 잠겼거나 승인 담보가 없는 경우. Q9
  - 담보에 Active 마켓이 없는 경우(settingsCheck가 lowest LLTV를 100으로 본다). Q10
  - `requests`가 빈 목록인 경우: 잠금 없음으로 본다

### 5.2 승인 요청(`settings`) 형식

요청 한 건의 공통 형식은 공통 문서 §6을 따른다. 이 스펙이 정하는 값은 아래와 같다.

| 탭 | `target` | `payload` | `summary` |
|---|---|---|---|
| Collateral LTV steps | "`<a>` LTV steps" | `{kind:"collat", a:string, max:number, a1:number, a2:number}`(세 값 모두, 단위 %) | "`<a>` steps `<max>`/`<a1>`/`<a2>` → `<max>`/`<a1>`/`<a2>`" |
| Fees | "Fees" | `{kind:"fees", g:{fee?:number, lenderFee?:number, feeTo?:string}}`(바뀐 항목만, 요율 단위 %) | 바뀐 항목마다 "`<GL 이름>` `<glv 이전>` → `<glv 새 값>`", ", "로 연결 |
| Minimums | "Minimums" | `{kind:"mins", g:{minBorrow?:number, minLend?:number}}`(바뀐 항목만, 단위 USDC) | Fees와 같은 규칙 |

### 5.3 화면 컨트롤 id

E2E 테스트가 쓰는 고정 id다. 이름은 [추정]이다(어느 이름이어도 사용자가 보는 결과는 같다). 선택 상자 `rca`는 프로토타입 id를 따른다.

| 컨트롤 | id |
|---|---|
| Collateral 선택 상자 | `rca` |
| Max Borrow LTV % | `rc-max` |
| Alert 1 LTV % | `rc-a1` |
| Alert 2 LTV % | `rc-a2` |
| Borrower Fee Rate % | `rc-fee` |
| Lender Fee Rate % | `rc-lenderFee` |
| Fee recipient address | `rc-feeTo` |
| Min Borrow Amount (USDC) | `rc-minBorrow` |
| Min Lend Amount (USDC) | `rc-minLend` |
| 탭 버튼 | `rc-tab-collat`, `rc-tab-fees`, `rc-tab-mins` |
| ✕ | `rc-close` |
| Cancel | `rc-cancel` |
| Submit for approval | `rc-submit` |

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 |
|---|---|
| 값을 하나도 바꾸지 않음 | 검사 배너는 보이고 Submit 비활성(AC13, AC14, AC15) [기획] 이번 범위 |
| 값을 바꿨다가 원래 값으로 되돌림 | 변경 없음으로 보고 Submit 비활성(AC14) [기획] 프로토타입 rcBody |
| 저장 검사 실패 | 실패 배너, Submit 비활성(AC7, AC11) [기획] 이번 범위 |
| 같은 대상에 검토 중인 `settings` 요청 | 잠금 배너, Submit 비활성, 입력은 가능(AC16) [기획] 프로토타입 rcLock |
| 모달을 연 뒤 같은 대상이 잠김 | 제출해도 요청을 만들지 않고 잠금 배너(AC23). 유지 여부는 Q11 [추정] |
| Submit 연속 클릭 | 요청 1건만 생성(AC22) [기획] 프로토타입 rcBody |
| 등록되지 않은 Fee recipient | 실패 배너 "Fee recipient is not a registered DAP fee wallet", Submit 비활성(EX15) [기획] §7.3 "등록 지갑 여부" |
| Fee recipient 앞뒤 공백, 대소문자 차이 | AC9 규칙으로 정규화(EX14) [기획] 프로토타입 rcBody, 공통 문서 §8 AMATCH |
| 입력에 HTML 특수 문자 | 글자 그대로 표시(AC27) [코드] CLAUDE.md |
| 숫자 입력 칸을 비움 | Q2 답변으로 확정한다 |
| 승인 담보가 모두 잠김, 승인 담보 없음 | Q9 답변으로 확정한다 |
| 담보에 Active 마켓이 없음 | Q10 답변으로 확정한다 |
| `ops`가 아닌 역할이 모달을 엶 | Q3 답변으로 확정한다 |
| LTV 0 · 음수 · 100 초과, Min Lend 매우 큰 값 | Q13 답변으로 확정한다(검사 규칙은 LST-001) |
| 이미 선택된 탭을 다시 누름 | Q14 답변으로 확정한다 |
| Fee recipient에 매우 긴 값 | Q15 답변으로 확정한다 |
| Esc, 모달 바깥 클릭, 다시 그린 뒤 포커스 | Q16 답변으로 확정한다 |
| 새로 고침 뒤 만든 요청과 잠금 | Q17 답변으로 확정한다 |
| 같은 대상에 검토 중인 요청 여러 건 | `requests`에서 가장 앞의 건을 배너에 보인다(AC16) [기획] 프로토타입 rcLock |
| 외부 호출 실패 | 이번 범위에는 외부 호출이 없다. 요청 생성은 화면이 가진 데이터에 1건을 더하는 것이다 [기획] 공통 문서 §7 "실제 체인 조회와 백엔드 연동은 이번 범위 밖" |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 입력 계약: 데이터(`collat`, `markets`, `globals`, `treasury`, `limits`, `requests`, `seq`)의 형식은 앞단(데이터 모듈 · 나중의 API 경계)이 보장한다고 보고 형식 이탈을 이 스펙에서 다루지 않는가, 아니면 이 기능이 처리하는가(처리한다면 규칙은)? 처리한다면 정할 경우의 예: `collat`의 같은 이름 두 건, `max` · `a1` · `a2`가 숫자가 아님, `requests[].target` · `summary` 누락, `seq.req` 누락이나 기존 id와 충돌, `treasury` 빈 목록 — D2에서 정한 부분((가)면 전체): (가) 앞단이 보장한다. 형식 검증 위치는 web/data/ 모듈 경계(나중에 백엔드 응답 스키마 검증)로 하고, 화면은 형식이 맞는 입력만 받는다. 화면 스펙에서 형식 이탈 처리는 범위 밖이다. | 문서대로: D2 (가) 앞단(web/data/ 모듈 경계)이 형식을 보장하고 이 스펙은 형식 이탈을 다루지 않는다. (테스트 판단: Claude) |
| Q2 | 숫자 입력 칸을 비웠을 때 어떻게 하는가? 프로토타입은 0으로 읽어 Lender Fee 0%, Borrower Fee 0%, Max Borrow 0이 검사를 통과한다. 또 LTV %, 요율 %, USDC 금액 각각 허용 소수 자릿수와 반올림 규칙은? (기획서 "[결정 대기] 반올림") 자릿수를 제한하지 않으면 요약(`glv`: 요율 2자리, 금액 0자리)과 payload가 달라진다. 예: Borrower Fee 0.125 → 요약 "0.13%", payload 0.125. 0.5 → 0.501은 요약 "0.50% → 0.50%", Min Borrow 1000 → 1000.4는 "1,000 USDC → 1,000 USDC"가 된다 — D14에서 정한 부분(허용 소수 자릿수와 반올림 규칙 부분(빈 칸 처리는 남는다)): fmt(toLocaleString) 반올림을 그대로 쓴다. 음수 0은 0으로 보인다("0.0%", "0.00"). — D40에서 정한 부분(USDC 금액 칸의 소수 자릿수 부분): USDC 소수 6자리까지 허용하고, 넘는 입력은 오류로 거절한다. | 빈 숫자 칸은 0으로 읽지 않고 미입력으로 보아 검사 배너를 "Save check fails · Enter a value"로 보이고 [Submit for approval]을 비활성으로 둔다. 자릿수는 D14(LTV %·요율 %는 입력 자릿수 제한 없이 fmt로 표시 반올림)와 D40(USDC 소수 6자리)을 따른다. (테스트 판단: Claude) |
| Q3 | 모달을 열고 제출할 수 있는 역할은 `ops`만인가? 프로토타입은 역할 제한이 없고 `by`에 현재 역할을 적는다. 다른 역할이 열면 버튼을 숨기는가, 제출을 막는가? | (가) 모든 Admin 역할(ops, appr, co)에 허용한다(프로토타입). (공통 결정 D8, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q4 | Fees 탭에 Lender Fee Rate 입력을 두는가? 화면 설명 A의 탭 설명은 "Borrower Fee · 수령 주소"만 적고, 프로토타입과 화면 설명 C(Lender Fee "변경 = 요청 → 승인")는 Lender Fee를 포함한다 | 넣는다(프로토타입, 본문 C). (공통 결정 D57, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q5 | Minimums 검사의 "Min Borrow ≤ lowest per-investor limit"는 대출 한도(`limits`)를 쓰는데, 대출 한도는 2단계이고 도입 여부가 결정 대기다. 1단계에서도 이 검사로 Minimums 제출을 막는가? (검사 규칙은 LST-001 settingsCheck 소관이며, 답은 LST-001과 함께 맞춘다) | 1단계에는 두지 않는다(대출 한도는 2단계). (공통 결정 D60, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q6 | Fee recipient 일치 판정은 공통 문서 §8 AMATCH(앞 6글자, 대소문자 무시)를 그대로 쓰는가? 예시 데이터 주소가 줄인 표기라 생긴 규칙으로 보이며, 실제 제품에서 전체 주소 일치를 요구하는지 확인이 필요하다. 기획서 본문(§7.3)은 "등록된 DAP 수수료 지갑만 허용"이라고만 적고 일치 규칙을 정하지 않는다. 현재 규칙에서는 "0x51abZZZZ"도 DAP Fee Wallet 2로 바뀌어 통과하고, `treasury[].addr`가 빈 문자열이면 빈 입력이 그 지갑과 일치하며, 앞 6글자가 같은 지갑이 둘이면 `treasury` 순서상 앞 지갑이 된다. 저장 검사(settingsCheck)도 같은 `treasuryOf`를 쓰므로 모달만 규칙을 바꾸면 검사와 어긋난다. 답은 LST-001과 같아야 한다 | (나) 전체 주소가 같아야 일치로 본다. 대소문자는 무시한다. 예시 데이터의 줄인 표기는 문자열 그대로 비교한다. (공통 결정 D54, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q7 | Fee recipient 칸 아래 도움말 "Examples: 0x51ab… passes (DAP Fee Wallet 2) · 0x9f00… fails (not a DAP fee wallet)"(프로토타입)를 제품에도 보이는가? 보인다면 예시 주소를 데이터에서 가져오는가? | (c) 2단계 검증 결과를 설명하는 도움말은 1단계에서 없앤다. (공통 결정 D38, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q8 | LTV steps 요청 요약 형식은 프로토타입의 "`<a>` steps 40/45/52 → 40/45/50"인가, 예시 데이터 REQ-L-0012의 "ACRED Alert 2 52% → 50%"(바뀐 항목만)인가? 본문은 프로토타입 형식으로 적었다 | 본문대로 프로토타입 형식 `<a> steps 40/45/52 → 40/45/50`으로 확정한다. 예시 데이터 REQ-L-0012의 기존 summary는 바꾸지 않는다. (테스트 판단: Claude) |
| Q9 | 승인 담보가 모두 잠겨 있으면 어느 담보를 기본으로 고르는가? 프로토타입은 `collat[0]`(승인 상태가 아닐 수 있음)을 고른다. 승인 담보가 하나도 없으면 Collateral LTV steps 탭을 어떻게 보이는가? | 잠기지 않은 첫 승인 담보를 고르고, 모두 잠겼으면 첫 승인 담보(`status` Approved)를 골라 잠금 배너와 비활성 Submit을 보인다. 승인 담보가 하나도 없으면 탭에 "No approved collateral"을 보이고 입력 칸과 Submit을 비활성으로 둔다. (테스트 판단: Claude) |
| Q10 | 담보에 Active 마켓이 없으면 settingsCheck가 lowest LLTV를 100으로 보고 "lowest LLTV 100%"를 표시한다. 이 표시와 검사를 그대로 두는가? 그대로 두면 Alert 2가 99까지 통과한다. 또 만기가 지났지만 `status`가 "Active"인 마켓(예: MKT-1031)도 lowest LLTV 계산에 들어간다. (LST-001 settingsCheck와 함께 맞춘다) | 그대로 둔다. Active 마켓이 없으면 lowest LLTV를 100으로 표시·검사하고, 만기가 지났어도 저장된 `status`가 Active인 마켓은 계산에 넣는다(LST-001 AC11·AC23·EX24와 같은 규칙). (테스트 판단: Claude) |
| Q11 | 모달을 연 뒤 같은 대상에 검토 중인 `settings` 요청이 생기면 제출 순간 다시 확인해 거절하는가(AC23)? 기획 문서와 프로토타입에는 없다. 프로토타입은 마지막으로 그린 시점의 payload로 요청을 만든다. 이 레포는 화면 하나의 메모리 데이터라 모달이 열린 동안 요청이 생길 경로가 없어 테스트에서 상태를 직접 바꿔야만 확인할 수 있다. AC23을 유지하는가(유지하면 거절 뒤 모달을 연 채 잠금 배너를 보이는가), 빼는가? | (a) 실행 순간 상태·잠금·대상 존재를 다시 확인하고 어긋나면 바꾸지 않고 모달을 닫은 뒤 토스트 "Changed by another action. Try again."을 보인다. 기록하는 값은 실행 시점 값이다. 테스트는 데이터를 직접 바꿔 재현한다. (공통 결정 D12, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q12 | 입력 값을 검사 · 변경 판정 · Submit 상태에 언제 반영하는가? 키 입력마다인가, 값 확정 때(칸을 벗어나거나 Enter, 프로토타입 `onchange`)인가? 값 확정 때면 마지막 칸을 고친 직후 Submit을 누를 때의 동작을, 키 입력마다면 Fee recipient 칸의 글자 조합 입력(IME) 처리를 정해야 한다. 입력 칸에서 Enter는 반영만 하는가, Submit이 활성이면 제출까지 하는가? — D5에서 정한 부분(Enter 부분): FND-001 공통 모달 부품을 따른다. Esc로 닫고(Cancel과 같은 결과) 바깥 클릭으로는 닫지 않는다. 열 때 첫 입력 칸(없으면 첫 버튼)에 포커스, Tab 포커스는 모달 안에 가두고, 닫으면 연 버튼으로 포커스를 돌린다. 입력 칸 Enter는 아무 동작 없음, IME 조합 중 Enter는 무시한다. — D23에서 정한 부분(반영 시점과 IME 부분): (a) 입력할 때마다 반영한다. IME 조합 중에는 판정을 미루고 compositionend 뒤 판정한다. 누르는 순간 현재 값으로 한 번 더 판정한다. | 문서대로: D23(입력할 때마다 반영, IME 조합 중은 compositionend 뒤 판정, 누르는 순간 한 번 더 판정), D5(입력 칸 Enter는 아무 동작 없음). (테스트 판단: Claude) |
| Q13 | 값 범위를 막는가? LST-001 settingsCheck 정의(docs/planning/lst-settings-view.md)는 LTV에서 `max < a1 < a2 < lowest LLTV`만 보고 하한이 없어 Max Borrow 0이나 음수(예: BUIDL -5 / 40 / 46)도 통과해 제출된다. Minimums는 "양수"와 "Min Borrow ≤ 가장 낮은 1인 한도"만 보고 Min Lend 상한이 없다. 하한 · 상한을 둔다면 값은? 검사 규칙은 LST-001 소관이므로 답은 LST-001과 같아야 한다. 검사 대신 입력 칸에서만 막는 선택지도 있다 | 순서 검사에 더해, LTV 단계는 0 초과 100 미만, 최소 금액은 0 초과를 검사하고 어긋나면 settingsCheck가 실패 문구를 돌려준다. (공통 결정 D42, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q14 | 이미 선택된 탭을 다시 누르면 입력을 버리고 다시 여는가, 아무 일도 하지 않는가? 프로토타입 `rcTab`은 다시 연다(Collateral LTV steps 탭이면 지금 고른 담보가 아니라 기본 담보로 돌아간다). 탭 부품(`tabsH`)이 선택된 탭 클릭을 넘기는지는 FND-001에 달려 있다 | 아무 일도 하지 않는다. 선택된 탭을 다시 눌러도 입력값과 고른 담보를 그대로 유지한다. (테스트 판단: Claude) |
| Q15 | Fee recipient 입력 길이에 상한을 두는가? 상한이 없으면 긴 값이 요약, payload, 잠금 배너에 그대로 들어간다. 상한을 두면 넘을 때 자르는가, 검사 실패로 보는가? | 상한 500자(JS length), 입력 칸 maxlength로 더 입력하지 못하게 막는다. 줄바꿈은 공백 하나로 바꿔 저장한다. (공통 결정 D9, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q16 | 모달의 포커스와 닫기 동작은 이 스펙이 정하는가, FND-001 공통 모달 부품을 따르는가? 정할 것: 열 때 포커스 위치, Esc로 닫기, 모달 바깥 클릭으로 닫기, 포커스 가두기, 닫은 뒤 [Request change]로 포커스 복귀, 값이 바뀌어 다시 그린 뒤 같은 컨트롤로 포커스 유지. 정하지 않으면 AC28을 판정할 기준이 없다 | FND-001 공통 모달 부품을 따른다. Esc로 닫고(Cancel과 같은 결과) 바깥 클릭으로는 닫지 않는다. 열 때 첫 입력 칸(없으면 첫 버튼)에 포커스, Tab 포커스는 모달 안에 가두고, 닫으면 연 버튼으로 포커스를 돌린다. 입력 칸 Enter는 아무 동작 없음, IME 조합 중 Enter는 무시한다. (공통 결정 D5, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q17 | 새로 고침이나 화면 이동 뒤 만든 요청과 잠금이 남는가? 예시 데이터의 메모리 사본이면 사라진다. 이 스펙에서 정하지 않고 FND-001 · 데이터 모듈에 맡기는가? | (가) 메모리에만 둔다(새로 고침하면 예시 데이터 초기값). 열린 모달은 새로 고침·화면 주소 변경 때 닫는다. (공통 결정 D7, 테스트 판단: Claude, 루피 위임 2026-12-16) |
