# LST-002: Lending Settings › Request change (Modal)

- 상태: 승인
- 기획 문서: docs/planning/lst-request-change.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 14개, AC 56개, 예시 39행, 미결 질문 31개(답이 없는 것 없음)
- 추정 항목: 없음(AC29와 5.3 표의 id는 Q29 답변으로 확정)
- 검토 반영(spec-review.md, spec-review-2.md): AC7 호출 형식, AC12(AC11과 겹침 해소, 반영 시점은 Q12), AC16(대기 요청 여러 건), AC23 근거, AC27 조건, 6절 출처 표시를 고쳤고 AC30(정규화 값 다시 채움)과 Q11~Q17을 더했다
- 답변 반영(Q1~Q17): 입력 계약은 앞단 보장(Q1, 5.1). 빈 숫자 칸은 "Enter a value" 실패(Q2, AC31), USDC 소수 6자리 제한(Q2, AC32), LTV %·요율 %는 자릿수 제한 없이 표시만 반올림(Q2, AC33). 모든 Admin 역할 허용(Q3, AC36). Lender Fee 유지(Q4, R5). 1인 한도 검사 없음(Q5, EX17). Fee recipient 전체 주소 일치(Q6, AC9, EX13, EX14, EX21). 도움말 없음(Q7, AC37). 요약 형식 확정(Q8). 기본 담보와 승인 담보 없음(Q9, AC34, AC35). Active 마켓 없음은 lowest LLTV 100(Q10, AC39). 제출 순간 재확인과 토스트(Q11, AC23). 입력마다 반영·IME·Enter(Q12, AC12, AC43, AC45). LTV 단계 범위 검사(Q13, AC38). 선택된 탭 다시 누름 무시(Q14, AC40). Fee recipient 500자(Q15, AC41). 모달 포커스·닫기(Q16, AC42). 메모리 보관(Q17, AC44). 답만으로 정할 수 없는 3가지를 Q18~Q20으로 올렸다
- 답변 반영(Q18~Q20): LTV 범위 실패 배너는 실패한 원소 문구만 " · "로 이음(Q18, AC7, AC38, EX24, EX27). USDC 소수 6자리 초과는 "Save check fails · Up to 6 decimal places", 입력 글자로 자릿수를 세고 빈 칸이 먼저(Q19, AC32, EX26, EX28, EX29). 입력 중에는 입력 칸을 다시 그리지 않아 포커스·커서 유지, Fee recipient 정규화 값은 칸을 벗어날 때 채움(Q20, AC30, AC46)
- 답변 반영(Q21~Q29): 승인 담보 없음일 때 검사 배너 없음(Q21, AC47). "-0"은 0(Q22, AC48, EX30). 숫자로 읽을 수 없는 입력은 빈 칸과 같음(Q23, AC49). USDC 지수 표기는 풀어 쓴 값으로 자릿수를 셈(Q24, AC50, EX31, EX32). 탭 전환·담보 변경 뒤 포커스(Q25, AC42, AC51). 모달 탭은 role="tab" 버튼(Q26, AC52). 열린 뒤 사라진 담보를 고르면 빈 상태(Q27, AC53). 빈 Fee recipient는 등록 지갑 불일치 실패(Q28, AC54, EX33). id 확정(Q29, AC29, 5.3). 답만으로 정할 수 없는 지수 표기의 가수 끝 0과 대문자 E를 Q30으로 올렸다
- 답변 반영(Q30, Q31): 지수 표기는 숫자 값으로 읽은 뒤 그 값의 소수 자릿수로 세고(가수 끝 0 제외), 대문자 "E"도 지수 표기, 값이 0이 되면 0(Q30, AC50, EX34, EX35). 판정 순서 빈 칸 → 자릿수 → settingsCheck를 세 탭 모두에 적용(Q31 (1), AC56, AC54, EX36). 유한하지 않은 값은 "Enter a value"(Q31 (2), AC49, EX37). 값이 음수 0인 입력은 모두 0(Q31 (3), AC48, EX38). 승인 담보 없음 · 승인 아닌 담보를 고른 상태의 선택 상자 · 포커스 · 배너는 현재 구현대로(Q31 (4), AC55, AC42, AC51, EX39)
- 분할 제안(AC 56개): ① Collateral LTV steps 탭(R2~R4, AC3~AC7, AC14, AC34, AC35, AC38, AC39, AC47, AC53, AC55) ② Fees · Minimums 탭(R5~R7, AC8~AC11, AC15, AC30~AC33, AC37, AC41, AC48~AC50, AC54, AC56) ③ 잠금과 제출(R8~R10, R14, AC13, AC16~AC24, AC36, AC44) ④ 모달 틀과 조작(R1, R11~R13, AC1, AC2, AC12, AC25~AC29, AC40, AC42, AC43, AC45, AC46, AC51, AC52). ①·②는 ④의 모달 틀 위에서, ③은 ①·②의 값 판정 위에서 개발·검증한다
- 기획 문서 안에서 서로 다른 곳
  - 화면 설명 C(§7.3)는 Fee recipient를 "등록된 DAP 수수료 지갑만 허용"이라고만 적고, 프로토타입은 앞 6글자 일치(`AMATCH`)로 등록 지갑을 찾는다. Q6 답변으로 전체 주소 일치(대소문자 무시)로 정했다. LST-001 settingsCheck(AC17, AC25)와 같은 규칙이다
  - 화면 설명 A의 탭 설명은 "수수료(Borrower Fee · 수령 주소)"인데 프로토타입 Fees 탭에는 Lender Fee 입력도 있다. 화면 설명 C는 Lender Fee 변경을 "요청 → 승인"으로 정한다. Q4 답변으로 넣는 것으로 정했다(R5).
  - 화면 설명 C의 저장 검증 "Min Borrow ≤ 가장 낮은 1인 한도"는 대출 한도(`limits`)를 쓰는데, 공통 문서는 `limits`를 2단계 항목, 대출 한도 도입 여부를 결정 대기로 둔다. Q5 답변으로 1단계에는 두지 않는다(LST-001 AC27과 같다).
  - 예시 데이터의 기존 요청 REQ-L-0012 요약("ACRED Alert 2 52% → 50%")은 프로토타입이 만드는 요약 형식("ACRED steps 40/45/52 → 40/45/50")과 다르다. Q8 답변으로 새 요청은 프로토타입 형식이고 REQ-L-0012는 바꾸지 않는다.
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
| R5 | Fees 탭은 Borrower Fee, Lender Fee, Fee recipient를 입력받고 현재 값으로 채운다. Fee recipient는 등록 수수료 지갑과 일치하면 그 지갑 주소로 정규화한다 | [기획] §7.3 수수료, 프로토타입 rcBody `ks=["fee","lenderFee","feeTo"]`, [답변 Q4] |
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
| AC7 | R4 | Collateral LTV steps 탭 | 입력 칸 값을 바꾼다 | 배너가 settingsCheck(`{kind:"collat", a, max, a1, a2}`, 세 값은 현재 입력 값)의 첫 결과로 다시 그려진다. settingsCheck가 읽는 데이터(`markets` 등)를 넘기는 방식은 LST-001이 정한다. settingsCheck 결과의 모든 원소가 통과면 "Save check passes · " 뒤에 결과 문구를, 하나라도 실패면 "Save check fails · " 뒤에 실패한 원소 문구만 settingsCheck가 돌려준 순서대로 " · "로 이어 보인다. 단계 값이 모두 범위 안이면 결과는 순서 원소 하나뿐이라 그 문구가 나온다. 통과와 실패는 글자와 함께 배너 종류로도 구분된다. 단계 값이 범위를 벗어나는 경우는 AC38을 따르고, 빈 칸은 AC31을 따른다 | [기획] 프로토타입 rcBody, 이번 범위 "settingsCheck를 쓴다", [답변 Q13], [답변 Q18] |
| AC8 | R5 | Fees 탭을 연다 | 입력 칸을 본다 | 입력 칸 3개가 "Borrower Fee Rate %", "Lender Fee Rate %", "Fee recipient address" 순서로 있고 값은 `globals.fee`, `globals.lenderFee`, `globals.feeTo`다. 앞의 둘은 숫자 입력 칸이다 | [기획] 프로토타입 rcBody, `GL` |
| AC9 | R5 | Fees 탭 | Fee recipient address 칸에 값을 넣는다 | `treasury`에서 `addr` 전체가 입력의 앞뒤 공백을 뺀 값과 대소문자 무시로 같은 첫 지갑을 찾으면 그 지갑의 `addr`를, 없으면 입력의 앞뒤 공백을 뺀 값을 Fee recipient 값으로 삼는다. 앞 일부만 같은 주소는 일치가 아니다. 예시 데이터의 줄인 표기("0x7d1e…a930")는 문자열 그대로 비교한다(LST-001 AC17과 같은 규칙). 이 값으로 변경 판정, 검사, 요약, payload를 만든다 | [기획] 프로토타입 rcBody `feeTo:t?t.addr:this.value.trim()`, [답변 Q6] |
| AC10 | R6 | Minimums 탭을 연다 | 입력 칸을 본다 | 숫자 입력 칸 2개가 "Min Borrow Amount (USDC)", "Min Lend Amount (USDC)" 순서로 있고 값은 `globals.minBorrow`, `globals.minLend`다 | [기획] 프로토타입 rcBody, `GL` |
| AC11 | R7 | Fees 또는 Minimums 탭 | 탭을 열거나 입력을 바꾼다 | 검사 입력은 `{kind:"fees"\|"mins", g:바뀐 항목}`(바뀐 항목이 없으면 빈 `g`)이고 settingsCheck 결과의 모든 항목이 통과면 배너가 "Save check passes · " 뒤에 모든 항목 문구를 " · "로 이어 보인다. 하나라도 실패면 "Save check fails · " 뒤에 실패한 항목 문구만 원래 순서대로 " · "로 이어 보인다 | [기획] 프로토타입 rcBody |
| AC12 | R7 | 세 탭 중 어느 탭 | 입력 값을 바꾼다 | 검사 배너(AC7, AC11), 변경 판정(AC14, AC15), Submit for approval 상태(AC13)가 모두 같은 새 값 기준으로 다시 정해진다. 새 값은 입력할 때마다(칸을 벗어나거나 Enter를 누르지 않아도) 반영된다. IME 조합 중에는 AC45를 따른다 | [기획] 프로토타입 rcBody, [답변 Q12] |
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
| AC23 | R9 | 모달을 연 뒤 데이터를 직접 바꿔 (가) 같은 대상에 검토 중인 `settings` 요청을 더했거나 (나) 선택 담보를 `collat`에서 빼거나 `status`를 "Approved"가 아닌 값으로 바꿨거나 (다) 현재 값(`collat`, `globals`)을 바꿔 입력 값이 변경 없음 또는 검사 실패가 되었다 | Submit for approval을 누른다 | 누르는 순간 현재 입력 값과 그 시점의 데이터로 AC13 조건(변경 있음, 검사 통과, 잠금 없음)과 대상 존재를 다시 판정한다. 하나라도 어긋나면 요청을 만들지 않고(`requests`, `seq.req` 그대로) 모달을 닫은 뒤 토스트 "Changed by another action. Try again."을 보인다. 어긋나지 않으면 AC18대로 만들며, 요약의 이전 값과 `id`·`at`은 누른 시점의 값이다 | [답변 Q11], [답변 Q12] |
| AC24 | R14 | 요청을 제출했다 | `collat`, `globals`, `setHist`를 본다 | 제출 전과 같다 | [기획] 이번 범위에서 빼는 것 "승인 후 값 반영 · Change history 기록" |
| AC25 | R11 | 값을 바꾼 상태 | Cancel 또는 ✕를 누른다 | 모달이 닫히고 `requests`, `collat`, `globals`, `seq.req`가 바뀌지 않는다 | [기획] 프로토타입 closeM |
| AC26 | R12 | 한 탭에서 값을 바꿨다 | 다른 탭을 누른다 | Fees · Minimums 탭은 `globals`의 현재 값으로 열린다. Collateral LTV steps 탭은 AC4의 기본 담보와 그 현재 값으로 열린다. 이전 탭의 입력은 남지 않는다 | [기획] 프로토타입 rcTab |
| AC27 | R13 | `requests`에 `type` "settings", `status` "In Review", `target` "Fees", `summary` "`<b>s</b>`"인 요청이 있다 | Fees 탭을 열고 Fee recipient address 칸에 `<b>x</b>`를 넣는다 | 입력 칸의 `<b>x</b>`와 잠금 배너의 요약 `<b>s</b>`가 글자 그대로 보이고 `b` 요소가 생기지 않는다 | [코드] CLAUDE.md 화면 규칙 |
| AC28 | R1 | 모달이 열려 있다 | 키보드만으로 탭 전환, 입력, 제출, 취소를 한다 | 모두 할 수 있다 | [코드] CLAUDE.md "키보드로 조작할 수 있게 한다" |
| AC29 | R1 | 모달이 열려 있다 | 입력 컨트롤과 버튼의 id를 본다 | 5.3 표의 고정 id를 가진다 | [답변 Q29] |
| AC30 | R5 | Fees 탭 | Fee recipient address 칸에 값을 넣고 칸을 벗어난다(`change`) | 입력하는 동안에는 칸에 입력한 글자가 그대로 남고, 판정(AC9, AC12)에는 입력마다 AC9로 정한 값을 쓴다. 칸을 벗어나면 칸에 AC9로 정한 값이 다시 채워진다. 등록 지갑과 일치하면 그 지갑의 `addr`, 아니면 앞뒤 공백을 뺀 입력이다 | [기획] 프로토타입 rcBody `value="${esc(g.feeTo)}"`, [답변 Q20] |
| AC31 | R8 | 세 탭 중 어느 탭 | 그 탭의 숫자 입력 칸 하나 이상을 비운다 | 빈 칸을 0으로 읽지 않는다. 검사 배너는 실패 종류로 "Save check fails · Enter a value"이고 Submit for approval은 비활성이다. 빈 칸을 다시 채우면 AC7, AC11 배너로 돌아온다 | [답변 Q2] |
| AC32 | R6 | Minimums 탭 | Min Borrow Amount 또는 Min Lend Amount에 소수 6자리를 넘는 값을 넣는다 | 입력 칸은 값을 받되 오류로 거절한다. 검사 배너는 실패 종류로 "Save check fails · Up to 6 decimal places"이고, 그 값이 있는 동안 Submit for approval은 비활성이며 요청을 만들 수 없다. 소수 6자리 이하는 받는다. 자릿수는 숫자 값이 아니라 입력 글자에서 소수점 뒤 숫자 개수로 센다(지수 표기는 AC50). 빈 칸(AC31)이 함께 있으면 "Enter a value"를 보인다. 판정 순서는 빈 칸 → 자릿수 → settingsCheck다 | [답변 Q2], [답변 Q19] |
| AC33 | R5 | Collateral LTV steps 또는 Fees 탭 | LTV % 또는 요율 % 칸에 소수 자릿수가 긴 값을 넣는다 | 자릿수를 제한하지 않는다. payload에는 입력 값 그대로 담고("-0"은 AC48), 요약의 요율은 공통 문서 §8 `glv`(fmt) 반올림으로 보인다 | [답변 Q2] |
| AC34 | R2 | 승인 담보가 하나 이상 있고 모두 AC16 기준으로 잠겨 있다 | 모달을 연다(또는 AC26대로 Collateral LTV steps 탭으로 돌아온다) | `collat` 순서로 첫 승인 담보(`status` "Approved")가 선택되고, 그 담보의 잠금 배너(AC16)가 보이며 Submit for approval은 비활성이다 | [답변 Q9] |
| AC35 | R2 | `collat`에 `status`가 "Approved"인 담보가 없다 | 모달을 열고 Collateral LTV steps 탭을 본다 | 탭에 "No approved collateral"이 보이고, 입력 칸은 비활성(`disabled`)이며 Submit for approval은 비활성이다. Fees · Minimums 탭은 영향을 받지 않는다 | [답변 Q9] |
| AC36 | R10 | 현재 역할이 `ops`, `appr`, `co` 중 하나 | 모달을 열고 값을 바꿔 제출한다 | 세 역할 모두 열고 제출할 수 있고, 만든 요청의 `by`는 그 역할 키다 | [답변 Q3] |
| AC37 | R5 | Fees 탭 | Fee recipient address 칸 주변을 본다 | 프로토타입의 도움말 "Examples: 0x51ab… passes (DAP Fee Wallet 2) · 0x9f00… fails (not a DAP fee wallet)"이 없다 | [답변 Q7] |
| AC38 | R4 | Collateral LTV steps 탭 | Max Borrow, Alert 1, Alert 2 중 하나 이상을 0 이하 또는 100 이상으로 바꾼다 | settingsCheck가 범위 실패 항목을 돌려주므로 검사 실패다. 배너는 실패 종류이고 "Save check fails · " 뒤에 실패한 원소 문구만 settingsCheck가 돌려준 순서대로 " · "로 이어 보인다. 순서 원소가 통과면 "LTV steps are between 0% and 100%"만, 순서와 범위가 함께 실패하면 순서 문구 뒤에 " · "와 범위 문구가 나온다. Submit for approval은 비활성이다 | [답변 Q13], [답변 Q18] |
| AC39 | R4 | Collateral LTV steps 탭 | 배너의 lowest LLTV를 본다 | settingsCheck가 정한 값을 그대로 보인다. 선택 담보에 저장된 `status`가 "Active"인 마켓이 없으면 100이고, 만기가 지났어도 `status`가 "Active"인 마켓은 계산에 들어간다(LST-001 AC23). 모달은 이에 대해 따로 막지 않는다 | [답변 Q10] |
| AC40 | R12 | 한 탭에서 값을 바꿨다(Collateral LTV steps 탭이면 기본이 아닌 담보를 골랐다) | 지금 선택된 탭 버튼을 다시 누른다 | 아무 일도 일어나지 않는다. 입력 값, 고른 담보, 배너, Submit for approval 상태가 그대로다 | [답변 Q14] |
| AC41 | R5 | Fees 탭 | Fee recipient address 칸에 500자를 넘게 넣거나, 줄바꿈이 든 값을 붙여 넣는다 | 칸에는 500자(JS `length`)까지만 들어간다(`maxlength` 500). 줄바꿈은 공백 하나로 바꾼 값을 AC9의 입력으로 삼는다 | [답변 Q15] |
| AC42 | R11 | [Request change] 버튼으로 모달을 열었다 | 열린 직후 포커스를 보고, Tab · Shift+Tab을 모달 안 요소 수보다 많이 누르고, Esc를 누르고, 다시 열어 모달 바깥을 누른다 | 열면 첫 폼 컨트롤에 포커스가 있다(FND-001 공통 모달. 승인 담보가 있으면 Collateral 선택 상자 `rca`, 없으면 활성 입력 칸이 없어 첫 버튼인 ✕ `rc-close`, AC55). 탭 전환과 담보 변경 뒤 포커스는 AC51을 따른다. Tab 포커스는 모달 밖으로 가지 않는다. Esc는 Cancel과 같은 결과(AC25)로 닫고 포커스가 [Request change] 버튼으로 돌아온다. 바깥을 눌러도 닫히지 않는다(FND-001 공통 모달 부품) | [답변 Q16], [답변 Q25] |
| AC43 | R8 | 입력 칸에 포커스가 있고 Submit for approval이 활성이다 | Enter를 누르고, IME 조합 중에 Enter를 누른다 | 두 경우 모두 아무 일도 일어나지 않는다. 요청이 생기지 않고 모달이 열린 채다 | [답변 Q12], [답변 Q16] |
| AC44 | R10 | 요청을 제출했다 | 새로 고침한다. 또 모달을 연 채 새로 고침하거나 화면 주소를 바꾼다 | 새로 고침하면 `requests`는 예시 데이터 초기값으로 돌아가 제출한 요청과 그 잠금이 사라진다. 열린 모달은 새로 고침과 화면 주소 변경 때 닫힌다 | [답변 Q17] |
| AC45 | R7 | Fee recipient address 칸 | IME로 글자를 조합하는 중이다 | 조합이 끝나기(`compositionend`) 전에는 검사 배너, 변경 판정, Submit for approval 상태를 다시 정하지 않고, 조합이 끝난 뒤 AC12대로 다시 정한다 | [답변 Q12] |
| AC46 | R12 | 세 탭 중 어느 탭 | 입력 칸에 글자를 입력하거나 지운다(커서를 칸 중간에 두고 입력하는 경우 포함) | 입력할 때마다 다시 그려지는 것은 검사 배너와 Submit for approval 상태뿐이고 입력 칸은 다시 그려지지 않는다. 입력 중인 칸의 포커스와 커서 위치가 그대로 유지된다(Fee recipient 칸의 정규화 값 다시 채우기는 AC30대로 칸을 벗어날 때) | [답변 Q20] |
| AC47 | R4 | `collat`에 `status`가 "Approved"인 담보가 없다 | 모달을 열고 Collateral LTV steps 탭을 본다 | 검사 배너(통과 · 실패 모두)가 없다. 탭에는 AC35의 "No approved collateral"이 보인다 | [답변 Q21] |
| AC48 | R8 | 세 탭 중 어느 탭 | 숫자 입력 칸에 "-0" 또는 값이 음수 0인 입력(예: "-0.0", "-0e0")을 넣는다 | 모두 0으로 읽는다. 검사, 변경 판정, payload, 요약 모두 0을 쓰고 payload에는 `-0`이 아니라 `0`이 담긴다 | [답변 Q22], [답변 Q31] |
| AC49 | R8 | 세 탭 중 어느 탭 | 숫자 입력 칸에 숫자로 읽을 수 없는 글자(예: "1.2.3", "abc")나 숫자 값이 유한한 수가 아닌 입력(예: "1e400")이 들어간다 | 숫자 입력 칸은 `type="number" step="any"`이고, 숫자로 읽을 수 없는 입력과 유한한 수가 아닌 입력은 빈 칸과 같이 다룬다(AC31). 검사 배너는 실패 종류로 "Save check fails · Enter a value"이고 Submit for approval은 비활성이다 | [답변 Q23], [답변 Q31] |
| AC50 | R6 | Minimums 탭 | Min Borrow Amount 또는 Min Lend Amount에 지수 표기 값(예: "1e-7", "1.5e-5", "1.50e-5", "1E-7")을 넣는다 | 입력은 받는다. 소문자 "e"와 대문자 "E" 모두 지수 표기다. 지수 표기 입력은 숫자 값으로 읽은 뒤 그 값을 풀어 쓴 소수점 뒤 숫자 개수로 센다. 가수 끝의 0은 세지 않는다("1.50e-5"는 값 0.000015라 6자리). 6자리를 넘으면 AC32와 같이 "Save check fails · Up to 6 decimal places"로 거절하고 Submit for approval은 비활성이다. 6자리 이하면 자릿수 검사를 통과한다. 값이 0이 되는 입력(예: "1e-400")은 0으로 보아 자릿수 검사를 통과하고 settingsCheck 결과("Minimums are positive" 실패)를 보인다. 지수 표기가 없는 입력은 AC32대로 입력 글자에서 센다 | [답변 Q24], [답변 Q30] |
| AC51 | R1 | 모달이 열려 있다 | 다른 탭을 누르고, Collateral LTV steps 탭에서 Collateral 선택 상자로 담보를 바꾼다 | 탭을 바꾸면 새로 선택된 탭 버튼에, 담보를 바꾸면 Collateral 선택 상자(`rca`)에 포커스가 있다. 고른 담보가 승인 담보가 아니면 AC55를 따른다 | [답변 Q25], [답변 Q31] |
| AC52 | R1 | 모달이 열려 있다 | 탭 버튼을 보고, Tab 키로 탭 버튼 사이를 옮긴 뒤 Enter 또는 Space를 누른다 | 탭 버튼은 `role="tab"`과 `aria-selected`를 가진 버튼이고 선택된 탭이 `aria-selected="true"`다. Tab 키로 탭 버튼 사이를 옮길 수 있고, Enter와 Space 모두 포커스가 있는 탭을 누른 것과 같다(AC26, AC40). 모달 탭을 눌러도 화면 본문의 탭은 바뀌지 않는다(FND-001 `tabs` 부품의 화면 본문 탭 전환을 쓰지 않는다) | [답변 Q26] |
| AC53 | R3 | 모달을 연 뒤 데이터가 바뀌어 선택 상자에 있는 담보가 `collat`에서 빠졌거나 `status`가 "Approved"가 아니게 되었다 | Collateral 선택 상자에서 담보를 고른다 | 고른 담보가 승인 담보면 AC6대로 그 담보의 현재 값으로 다시 채운다. 고른 담보가 승인 담보가 아니면(`collat`에서 빠진 경우 포함) AC35와 같은 빈 상태("No approved collateral", 입력 칸과 Submit for approval 비활성)로 그린다 | [답변 Q27] |
| AC54 | R5 | Fees 탭 | Fee recipient address 칸을 비우거나 앞뒤 공백만 넣는다 | Fee recipient 값은 빈 문자열이고 등록 지갑과 일치하지 않는다. 검사 배너는 실패 종류로 "Save check fails · Fee recipient is not a registered DAP fee wallet"이고(다른 항목이 함께 실패하면 AC11 규칙대로 이어 보인다) 빈 Fee recipient 때문에 "Enter a value"가 나오지는 않는다. 다만 숫자 칸이 함께 비었으면 AC56대로 "Save check fails · Enter a value"만 보인다. Submit for approval은 비활성이다 | [답변 Q28], [답변 Q31] |
| AC55 | R2 | (가) `collat`에 `status`가 "Approved"인 담보가 없는 상태에서 모달을 열었다, 또는 (나) AC53대로 Collateral 선택 상자에서 승인 담보가 아닌 담보를 골랐다 | Collateral LTV steps 탭과 포커스를 본다 | "Collateral" 라벨 자리에 선택 상자(`rca`) 대신 글자 "No approved collateral"이 보이고 선택 상자는 없다(이 탭 안에서 다른 담보를 다시 고를 수 없다). 입력 칸 3개는 빈 값이고 비활성이다. 잠금 배너와 검사 배너는 없다(고른 담보를 대상으로 검토 중인 `settings` 요청이 있어도 잠금 배너가 없다). Submit for approval은 비활성이다. 포커스는 (가) 열린 직후 ✕(`rc-close`)에 있고, (나) 고른 직후 모달 안 어느 요소에도 없다(선택 상자가 사라졌다). (나)에서 이어서 Tab을 누르면 ✕로, Shift+Tab을 누르면 Cancel로 간다. 탭 버튼으로 Fees · Minimums 탭으로 옮길 수 있다 | [답변 Q31] |
| AC56 | R7 | 세 탭 중 어느 탭 | 여러 판정이 함께 실패하는 값을 넣는다 | 판정 순서는 세 탭 모두 빈 칸(숫자로 읽을 수 없거나 유한하지 않은 입력 포함, AC31, AC49) → 소수 자릿수(Minimums만, AC32, AC50) → settingsCheck다. 앞 단계가 실패하면 그 단계 문구만 "Save check fails · " 뒤에 보이고 뒤 단계 문구는 보이지 않는다. Fees 탭에서 숫자 칸이 하나라도 비었으면 Fee recipient가 비었거나 등록 지갑이 아니어도 "Save check fails · Enter a value"만 보이고, AC54의 Fee recipient 실패 문구는 빈 숫자 칸이 없을 때만 보인다 | [답변 Q31] |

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
| EX13 | Fees 탭에서 Fee recipient에 "0x51AB…0E77"을 넣고 제출 | Fee recipient 값 "0x51ab…0e77"(입력 중에는 칸에 "0x51AB…0E77"이 남고, 칸을 벗어나면 칸에 "0x51ab…0e77"이 보인다). 배너 "Save check passes · Fee rates are between 0% and 5% · Fee recipient is a registered DAP fee wallet (DAP Fee Wallet 2 · BitGo)". `summary` "Fee recipient 0x7d1e…a930 → 0x51ab…0e77", `payload` `{kind:"fees", g:{feeTo:"0x51ab…0e77"}}` | AC9, AC11, AC21, AC30 |
| EX14 | Fees 탭에서 Fee recipient에 " 0X7D1E…A930 " 를 넣는다 | Fee recipient 값 "0x7d1e…a930"(현재 값과 같음). Submit 비활성(변경 없음) | AC9, AC15 |
| EX15 | Fees 탭에서 Fee recipient에 "0x9f00…" 를 넣는다 | 배너 "Save check fails · Fee recipient is not a registered DAP fee wallet". Submit 비활성 | AC11, AC13 |
| EX16 | Fees 탭에서 Borrower Fee Rate를 6으로 바꾼다 | 배너 "Save check fails · Fee rates are between 0% and 5%". Submit 비활성 | AC11 |
| EX17 | Minimums 탭을 연다 | 입력 1000 / 10000. 배너 "Save check passes · Minimums are positive"(1인 한도 검사 없음, Q5). Submit 비활성 | AC10, AC11 |
| EX18 | Minimums 탭에서 Min Lend를 20000으로 바꾸고 제출 | `target` "Minimums", `summary` "Min Lend Amount 10,000 USDC → 20,000 USDC", `payload` `{kind:"mins", g:{minLend:20000}}` | AC19, AC20, AC21 |
| EX19 | Minimums 탭에서 Min Borrow를 0으로 바꾼다 | 배너 "Save check fails · Minimums are positive". Submit 비활성 | AC11 |
| EX20 | `requests`에 `{id:"REQ-L-0013", type:"settings", target:"Fees", summary:"Borrower Fee Rate 0.50% → 0.60%", status:"In Review"}`를 더한 상태에서 Fees 탭을 열고 Borrower Fee Rate를 0.75로 바꾼다 | 맨 위 배너 "REQ-L-0013 is pending for Fees (Borrower Fee Rate 0.50% → 0.60%) — approve or reject it first". Submit 비활성. Minimums 탭은 잠금 배너가 없다 | AC16, AC17 |
| EX21 | Fees 탭에서 Fee recipient에 "0x51ab"를 넣는다 | 앞 일부만 같아 일치가 아니다. Fee recipient 값 "0x51ab". 배너 "Save check fails · Fee recipient is not a registered DAP fee wallet". Submit 비활성 | AC9, AC11, AC13 |
| EX22 | EX1에서 Alert 2 칸을 비운다 | 배너 "Save check fails · Enter a value". Submit 비활성. 다시 46을 넣으면 EX1 배너로 돌아오고 Submit 비활성(변경 없음) | AC31 |
| EX23 | Fees 탭에서 Borrower Fee Rate를 0.125로 바꾸고 제출 | `summary` "Borrower Fee Rate 0.50% → 0.13%", `payload` `{kind:"fees", g:{fee:0.125}}` | AC21, AC33 |
| EX24 | EX1에서 Max Borrow를 -5로 바꾼다 | 순서 원소는 통과("Max Borrow -5% < Alert 1 40% < Alert 2 46% < lowest LLTV 50%")라 보이지 않는다. 배너는 실패 종류로 "Save check fails · LTV steps are between 0% and 100%". Submit 비활성 | AC7, AC38 |
| EX25 | EX6에서 Alert 2를 52로 바꾸고 제출한 뒤 모달을 다시 연다 | 제출한 요청 `target` "tAAPL LTV steps", `summary` "tAAPL steps 40/45/50 → 40/45/52". 다시 열면 승인 담보 세 개가 모두 잠겨 ACRED가 선택된다. 맨 위 배너 "REQ-L-0012 is pending for ACRED LTV steps (ACRED Alert 2 52% → 50%) — approve or reject it first", 입력 40 / 45 / 52, Submit 비활성 | AC34 |
| EX26 | Minimums 탭에서 Min Borrow를 1000.1234567로 바꾼다. 이어서 1000.123456으로 바꾼다 | 첫 값은 거절되어 배너 "Save check fails · Up to 6 decimal places", Submit 비활성. 둘째 값은 받아 배너 "Save check passes · Minimums are positive", Submit 활성 | AC32 |
| EX27 | EX1에서 Alert 2를 100으로 바꾼다 | 순서 원소와 범위 원소가 모두 실패. 배너 "Save check fails · Max Borrow 35% < Alert 1 40% < Alert 2 100% < lowest LLTV 50% · LTV steps are between 0% and 100%". Submit 비활성 | AC7, AC38 |
| EX28 | Minimums 탭에서 Min Lend 칸에 "10000.1200000"을 넣는다 | 입력 글자의 소수점 뒤 숫자가 7개라 거절. 배너 "Save check fails · Up to 6 decimal places". Submit 비활성 | AC32 |
| EX29 | Minimums 탭에서 Min Borrow 칸을 비우고 Min Lend에 10000.1234567을 넣는다 | 빈 칸이 먼저라 배너 "Save check fails · Enter a value". Submit 비활성 | AC31, AC32 |
| EX30 | Fees 탭에서 Borrower Fee Rate에 "-0"을 넣고 제출 | 배너 "Save check passes · Fee rates are between 0% and 5% · Fee recipient is a registered DAP fee wallet (DAP Fee Wallet 1 · BitGo)". `summary` "Borrower Fee Rate 0.50% → 0.00%", `payload` `{kind:"fees", g:{fee:0}}` | AC21, AC48 |
| EX31 | Minimums 탭에서 Min Borrow에 "1e-7"을 넣는다. 이어서 "1.5e-6"을 넣는다 | 둘 다 풀어 쓰면 소수 7자리라 거절. 배너 "Save check fails · Up to 6 decimal places". Submit 비활성 | AC50 |
| EX32 | Minimums 탭에서 Min Borrow에 "1.5e-5"를 넣는다. 이어서 "1e2"로 바꾸고 제출 | "1.5e-5"는 6자리라 받아 배너 "Save check passes · Minimums are positive", Submit 활성. "1e2"는 0자리라 받아 같은 배너, Submit 활성. 제출하면 `summary` "Min Borrow Amount 1,000 USDC → 100 USDC", `payload` `{kind:"mins", g:{minBorrow:100}}` | AC21, AC50 |
| EX33 | Fees 탭에서 Fee recipient 칸에 공백 "   "만 넣는다 | Fee recipient 값 "". 배너 "Save check fails · Fee recipient is not a registered DAP fee wallet". Submit 비활성 | AC54 |
| EX34 | Minimums 탭에서 Min Borrow에 "1.50e-5"를 넣는다. 이어서 "1E-7"로 바꾼다 | "1.50e-5"는 값 0.000015라 6자리로 받아 배너 "Save check passes · Minimums are positive", Submit 활성. "1E-7"은 값 0.0000001이라 7자리로 거절해 배너 "Save check fails · Up to 6 decimal places", Submit 비활성 | AC50 |
| EX35 | Minimums 탭에서 Min Borrow에 "1e-400"을 넣는다 | 값 0으로 보아 자릿수 검사는 통과. 배너 "Save check fails · Minimums are positive". Submit 비활성 | AC50 |
| EX36 | Fees 탭에서 Borrower Fee Rate 칸을 비우고 Fee recipient 칸에 공백 "   "만 넣는다 | 빈 숫자 칸이 먼저라 배너 "Save check fails · Enter a value"(Fee recipient 문구 없음). Submit 비활성 | AC54, AC56 |
| EX37 | Minimums 탭에서 Min Lend에 "1e400"을 넣는다 | 유한한 수가 아니라 빈 칸과 같다. 배너 "Save check fails · Enter a value". Submit 비활성 | AC49, AC56 |
| EX38 | Fees 탭에서 Borrower Fee Rate에 "-0.0"을 넣고 제출한다. 초기 상태에서 따로 "-0e0"으로 같은 일을 한다 | 두 경우 모두 EX30과 같다. 배너 "Save check passes · Fee rates are between 0% and 5% · Fee recipient is a registered DAP fee wallet (DAP Fee Wallet 1 · BitGo)", `summary` "Borrower Fee Rate 0.50% → 0.00%", `payload` `{kind:"fees", g:{fee:0}}` | AC48 |
| EX39 | EX1에서 데이터를 직접 바꿔 ACRED의 `status`를 "Approved"가 아닌 값으로 둔 뒤 Collateral 선택 상자에서 ACRED를 고른다 | Collateral 자리에 "No approved collateral", 선택 상자 없음. 입력 칸 3개 빈 값 · 비활성. REQ-L-0012가 있어도 잠금 배너 없음, 검사 배너 없음. Submit 비활성. 포커스는 모달 안 어느 요소에도 없고, Tab을 누르면 ✕에 간다 | AC53, AC55 |

## 5. 인터페이스·데이터 변경

API, DB 스키마, 컨트랙트 변경은 없다. 예시 데이터에 새 필드를 더하지 않는다. 아래는 다른 스펙(LST-001 settingsCheck, APR-001 · APR-002 요청 목록 · 승인 반영)과 맞춰야 하는 형식이다.

### 5.1 입력 계약

- 보장하는 곳: 앞단이 검증한다(Q1 (가)). 입력은 두 가지다.
  - 데이터: `collat`, `markets`, `globals`, `treasury`, `requests`, `seq`(현재 `web/data/sample.js`, 나중에 백엔드 응답). 형식은 `web/data/` 모듈 경계(나중에 백엔드 응답 스키마 검증)가 보장하고, 화면은 형식이 맞는 데이터만 받는다. 형식 이탈(`collat`의 같은 이름 두 건, `max` · `a1` · `a2`가 숫자가 아님, `requests[].target` · `summary` 누락, `seq.req` 누락이나 기존 id와 충돌, `treasury` 빈 목록 등)에 대한 동작은 이 스펙에서 정하지 않는다. 1단계 settingsCheck가 `limits`를 읽지 않으므로(Q5) 이 기능은 `limits`를 받지 않는다
  - 사용자 입력: 숫자 입력 칸 7개와 Fee recipient 글자 입력 칸 1개. 이 기능이 처리한다
- 사용자 입력과 데이터 값에서 실제로 생길 수 있는 경우
  - 숫자 입력 칸을 비운 경우: 0으로 읽지 않고 "Enter a value" 실패(AC31)
  - 숫자로 읽을 수 없는 입력, 유한한 수가 아닌 입력("1e400"): 빈 칸과 같이 "Enter a value" 실패(AC49)
  - "-0" 등 값이 음수 0인 입력: 0으로 읽는다(AC48)
  - 판정 순서: 세 탭 모두 빈 칸 → 자릿수 → settingsCheck(AC56)
  - 소수 자릿수가 긴 숫자 입력: USDC 금액은 소수 6자리까지(입력 글자의 소수점 뒤 숫자 개수로 센다. 지수 표기("e", "E")는 숫자 값으로 읽어 풀어 쓴 값으로 센다), 넘으면 "Up to 6 decimal places" 실패. LTV % · 요율 %는 제한 없음(AC32, AC33, AC50)
  - Fee recipient를 비우거나 공백만 넣은 경우: 등록 지갑 불일치로 검사 실패(AC54)
  - LTV 0 이하 · 100 이상: 검사 실패(AC38). Min Borrow · Min Lend는 0 초과만 보고 상한은 없다(LST-001 AC26)
  - 매우 긴 Fee recipient 입력: 500자 상한(AC41)
  - 승인 담보가 모두 잠겼거나 승인 담보가 없는 경우(AC34, AC35, AC55)
  - 담보에 Active 마켓이 없는 경우: lowest LLTV 100(AC39)
  - `requests`가 빈 목록인 경우: 잠금 없음으로 본다

### 5.2 승인 요청(`settings`) 형식

요청 한 건의 공통 형식은 공통 문서 §6을 따른다. 이 스펙이 정하는 값은 아래와 같다.

| 탭 | `target` | `payload` | `summary` |
|---|---|---|---|
| Collateral LTV steps | "`<a>` LTV steps" | `{kind:"collat", a:string, max:number, a1:number, a2:number}`(세 값 모두, 단위 %) | "`<a>` steps `<max>`/`<a1>`/`<a2>` → `<max>`/`<a1>`/`<a2>`" |
| Fees | "Fees" | `{kind:"fees", g:{fee?:number, lenderFee?:number, feeTo?:string}}`(바뀐 항목만, 요율 단위 %) | 바뀐 항목마다 "`<GL 이름>` `<glv 이전>` → `<glv 새 값>`", ", "로 연결 |
| Minimums | "Minimums" | `{kind:"mins", g:{minBorrow?:number, minLend?:number}}`(바뀐 항목만, 단위 USDC) | Fees와 같은 규칙 |

### 5.3 화면 컨트롤 id

E2E 테스트가 쓰는 고정 id다. 이름은 [답변 Q29]로 확정했다. 선택 상자 `rca`는 프로토타입 id를 따른다.

| 컨트롤 | id |
|---|---|
| Collateral 선택 상자 | `rca` |
| Max Borrow LTV % | `rc-max` |
| Alert 1 LTV % | `rc-a1` |
| Alert 2 LTV % | `rc-a2` |
| Borrower Fee Rate % | `rc-fee` |
| Lender Fee Rate % | `rc-lenderFee` |
| Fee recipient address | `rc-feeTo`(`maxlength="500"`, [답변 Q15]) |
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
| 모달을 연 뒤 같은 대상이 잠기거나 대상이 없어지거나 현재 값이 바뀜 | 제출 순간 다시 판정해 어긋나면 요청을 만들지 않고 모달을 닫은 뒤 토스트 "Changed by another action. Try again."(AC23) [답변 Q11] |
| Submit 연속 클릭 | 요청 1건만 생성(AC22) [기획] 프로토타입 rcBody |
| 등록되지 않은 Fee recipient | 실패 배너 "Fee recipient is not a registered DAP fee wallet", Submit 비활성(EX15) [기획] §7.3 "등록 지갑 여부" |
| Fee recipient 앞뒤 공백, 대소문자 차이 | AC9 규칙으로 정규화(EX14) [기획] 프로토타입 rcBody, [답변 Q6] |
| Fee recipient가 등록 지갑 주소의 앞부분만 같음 | 일치가 아니다. 입력 값 그대로 두고 검사 실패(EX21) [답변 Q6] |
| 입력에 HTML 특수 문자 | 글자 그대로 표시(AC27) [코드] CLAUDE.md |
| 숫자 입력 칸을 비움 | 0으로 읽지 않고 "Save check fails · Enter a value", Submit 비활성(AC31, EX22) [답변 Q2] |
| USDC 금액에 소수 6자리 초과 | 입력은 받고 "Save check fails · Up to 6 decimal places", Submit 비활성. 빈 칸이 함께 있으면 "Enter a value"가 먼저(AC32, EX26, EX28, EX29) [답변 Q2], [답변 Q19] |
| 승인 담보가 모두 잠김 | 첫 승인 담보를 고르고 잠금 배너, Submit 비활성(AC34, EX25) [답변 Q9] |
| 승인 담보 없음 | "No approved collateral"(선택 상자 없음), 입력 칸과 Submit 비활성, 잠금 · 검사 배너 없음, 열면 ✕에 포커스(AC35, AC47, AC55) [답변 Q9], [답변 Q21], [답변 Q31] |
| 모달을 연 뒤 선택 상자의 담보가 빠지거나 승인이 아니게 된 상태에서 그 담보를 고름 | 승인 담보가 아니면 "No approved collateral" 빈 상태로 그린다. 선택 상자 · 잠금 배너 · 검사 배너가 없고 포커스는 모달 안에 없다(Tab으로 ✕)(AC53, AC55, EX39) [답변 Q27], [답변 Q31] |
| 숫자 칸에 "-0", "-0.0", "-0e0" 등 음수 0 | 0으로 읽어 검사 · 변경 판정 · payload · 요약에 0을 쓴다(AC48, EX30, EX38) [답변 Q22], [답변 Q31] |
| 숫자 칸에 숫자로 읽을 수 없는 글자, 유한하지 않은 값("1e400") | 빈 칸과 같이 "Save check fails · Enter a value", Submit 비활성(AC49, EX37) [답변 Q23], [답변 Q31] |
| USDC 금액에 지수 표기(소문자 "e", 대문자 "E") | 입력은 받고 숫자 값으로 읽어 그 값의 소수 자릿수로 센다(가수 끝 0은 세지 않음). 6자리 초과면 "Up to 6 decimal places". 값이 0이 되면 "Minimums are positive" 실패(AC50, EX31, EX32, EX34, EX35) [답변 Q24], [답변 Q30] |
| Fee recipient를 비우거나 공백만 넣음 | "Save check fails · Fee recipient is not a registered DAP fee wallet", Submit 비활성(AC54, EX33) [답변 Q28] |
| 숫자 칸 빈 값과 다른 실패가 함께 있음 | 세 탭 모두 빈 칸 → 자릿수 → settingsCheck 순서로 앞 단계 문구만 보인다. Fees 탭에서 숫자 칸이 비었으면 Fee recipient 실패와 함께여도 "Enter a value"만(AC56, EX29, EX36) [답변 Q31] |
| 담보에 Active 마켓이 없음 | lowest LLTV 100으로 표시 · 검사(AC39) [답변 Q10] |
| `ops`가 아닌 역할이 모달을 엶 | `appr`, `co`도 열고 제출할 수 있다(AC36) [답변 Q3] |
| LTV 0 이하 · 100 이상 | 검사 실패, 배너는 실패한 원소 문구만 " · "로 이음, Submit 비활성(AC38, EX24, EX27) [답변 Q13], [답변 Q18] |
| Min Lend 매우 큰 값 | 상한 없음. 0 초과면 통과(LST-001 AC26) [답변 Q13] |
| 이미 선택된 탭을 다시 누름 | 아무 일도 하지 않는다(AC40) [답변 Q14] |
| Fee recipient에 매우 긴 값, 줄바꿈 | 500자까지만 입력, 줄바꿈은 공백 하나(AC41) [답변 Q15] |
| Esc, 모달 바깥 클릭 | Esc는 Cancel과 같고 바깥 클릭은 닫지 않는다(AC42) [답변 Q16] |
| 입력 칸에서 Enter, IME 조합 중 Enter | 아무 동작 없음(AC43) [답변 Q12] |
| 입력할 때마다 다시 그린 뒤 포커스와 커서 | 입력 칸은 다시 그리지 않아 포커스와 커서 위치가 유지된다. Fee recipient 정규화 값은 칸을 벗어날 때 채운다(AC46, AC30) [답변 Q20] |
| 새로 고침 뒤 만든 요청과 잠금 | 메모리에만 있어 예시 데이터 초기값으로 돌아간다. 열린 모달은 닫힌다(AC44) [답변 Q17] |
| 같은 대상에 검토 중인 요청 여러 건 | `requests`에서 가장 앞의 건을 배너에 보인다(AC16) [기획] 프로토타입 rcLock |
| 외부 호출 실패 | 이번 범위에는 외부 호출이 없다. 요청 생성은 화면이 가진 데이터에 1건을 더하는 것이다 [기획] 공통 문서 §7 "실제 체인 조회와 백엔드 연동은 이번 범위 밖" |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 입력 계약: 데이터(`collat`, `markets`, `globals`, `treasury`, `limits`, `requests`, `seq`)의 형식은 앞단(데이터 모듈 · 나중의 API 경계)이 보장한다고 보고 형식 이탈을 이 스펙에서 다루지 않는가, 아니면 이 기능이 처리하는가(처리한다면 규칙은)? 처리한다면 정할 경우의 예: `collat`의 같은 이름 두 건, `max` · `a1` · `a2`가 숫자가 아님, `requests[].target` · `summary` 누락, `seq.req` 누락이나 기존 id와 충돌, `treasury` 빈 목록 — D2에서 정한 부분((가)면 전체): (가) 앞단이 보장한다. 형식 검증 위치는 web/data/ 모듈 경계(나중에 백엔드 응답 스키마 검증)로 하고, 화면은 형식이 맞는 입력만 받는다. 화면 스펙에서 형식 이탈 처리는 범위 밖이다. | 문서대로: D2 (가) 앞단(web/data/ 모듈 경계)이 형식을 보장하고 이 스펙은 형식 이탈을 다루지 않는다. (테스트 판단: Claude) (반영: 5.1, 0절) |
| Q2 | 숫자 입력 칸을 비웠을 때 어떻게 하는가? 프로토타입은 0으로 읽어 Lender Fee 0%, Borrower Fee 0%, Max Borrow 0이 검사를 통과한다. 또 LTV %, 요율 %, USDC 금액 각각 허용 소수 자릿수와 반올림 규칙은? (기획서 "[결정 대기] 반올림") 자릿수를 제한하지 않으면 요약(`glv`: 요율 2자리, 금액 0자리)과 payload가 달라진다. 예: Borrower Fee 0.125 → 요약 "0.13%", payload 0.125. 0.5 → 0.501은 요약 "0.50% → 0.50%", Min Borrow 1000 → 1000.4는 "1,000 USDC → 1,000 USDC"가 된다 — D14에서 정한 부분(허용 소수 자릿수와 반올림 규칙 부분(빈 칸 처리는 남는다)): fmt(toLocaleString) 반올림을 그대로 쓴다. 음수 0은 0으로 보인다("0.0%", "0.00"). — D40에서 정한 부분(USDC 금액 칸의 소수 자릿수 부분): USDC 소수 6자리까지 허용하고, 넘는 입력은 오류로 거절한다. | 빈 숫자 칸은 0으로 읽지 않고 미입력으로 보아 검사 배너를 "Save check fails · Enter a value"로 보이고 [Submit for approval]을 비활성으로 둔다. 자릿수는 D14(LTV %·요율 %는 입력 자릿수 제한 없이 fmt로 표시 반올림)와 D40(USDC 소수 6자리)을 따른다. (테스트 판단: Claude) (반영: AC31, AC32, AC33, EX22, EX23, EX26, 5.1, 6절. 거절 표시는 Q19) |
| Q3 | 모달을 열고 제출할 수 있는 역할은 `ops`만인가? 프로토타입은 역할 제한이 없고 `by`에 현재 역할을 적는다. 다른 역할이 열면 버튼을 숨기는가, 제출을 막는가? | (가) 모든 Admin 역할(ops, appr, co)에 허용한다(프로토타입). (공통 결정 D8, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC36, 6절) |
| Q4 | Fees 탭에 Lender Fee Rate 입력을 두는가? 화면 설명 A의 탭 설명은 "Borrower Fee · 수령 주소"만 적고, 프로토타입과 화면 설명 C(Lender Fee "변경 = 요청 → 승인")는 Lender Fee를 포함한다 | 넣는다(프로토타입, 본문 C). (공통 결정 D57, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R5 근거, 0절) |
| Q5 | Minimums 검사의 "Min Borrow ≤ lowest per-investor limit"는 대출 한도(`limits`)를 쓰는데, 대출 한도는 2단계이고 도입 여부가 결정 대기다. 1단계에서도 이 검사로 Minimums 제출을 막는가? (검사 규칙은 LST-001 settingsCheck 소관이며, 답은 LST-001과 함께 맞춘다) | 1단계에는 두지 않는다(대출 한도는 2단계). (공통 결정 D60, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: EX17, 5.1, 0절) |
| Q6 | Fee recipient 일치 판정은 공통 문서 §8 AMATCH(앞 6글자, 대소문자 무시)를 그대로 쓰는가? 예시 데이터 주소가 줄인 표기라 생긴 규칙으로 보이며, 실제 제품에서 전체 주소 일치를 요구하는지 확인이 필요하다. 기획서 본문(§7.3)은 "등록된 DAP 수수료 지갑만 허용"이라고만 적고 일치 규칙을 정하지 않는다. 현재 규칙에서는 "0x51abZZZZ"도 DAP Fee Wallet 2로 바뀌어 통과하고, `treasury[].addr`가 빈 문자열이면 빈 입력이 그 지갑과 일치하며, 앞 6글자가 같은 지갑이 둘이면 `treasury` 순서상 앞 지갑이 된다. 저장 검사(settingsCheck)도 같은 `treasuryOf`를 쓰므로 모달만 규칙을 바꾸면 검사와 어긋난다. 답은 LST-001과 같아야 한다 | (나) 전체 주소가 같아야 일치로 본다. 대소문자는 무시한다. 예시 데이터의 줄인 표기는 문자열 그대로 비교한다. (공통 결정 D54, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC9, EX13, EX14, EX21, 6절, 0절) |
| Q7 | Fee recipient 칸 아래 도움말 "Examples: 0x51ab… passes (DAP Fee Wallet 2) · 0x9f00… fails (not a DAP fee wallet)"(프로토타입)를 제품에도 보이는가? 보인다면 예시 주소를 데이터에서 가져오는가? | (c) 2단계 검증 결과를 설명하는 도움말은 1단계에서 없앤다. (공통 결정 D38, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC37) |
| Q8 | LTV steps 요청 요약 형식은 프로토타입의 "`<a>` steps 40/45/52 → 40/45/50"인가, 예시 데이터 REQ-L-0012의 "ACRED Alert 2 52% → 50%"(바뀐 항목만)인가? 본문은 프로토타입 형식으로 적었다 | 본문대로 프로토타입 형식 `<a> steps 40/45/52 → 40/45/50`으로 확정한다. 예시 데이터 REQ-L-0012의 기존 summary는 바꾸지 않는다. (테스트 판단: Claude) (반영: AC21 그대로 유지, 0절) |
| Q9 | 승인 담보가 모두 잠겨 있으면 어느 담보를 기본으로 고르는가? 프로토타입은 `collat[0]`(승인 상태가 아닐 수 있음)을 고른다. 승인 담보가 하나도 없으면 Collateral LTV steps 탭을 어떻게 보이는가? | 잠기지 않은 첫 승인 담보를 고르고, 모두 잠겼으면 첫 승인 담보(`status` Approved)를 골라 잠금 배너와 비활성 Submit을 보인다. 승인 담보가 하나도 없으면 탭에 "No approved collateral"을 보이고 입력 칸과 Submit을 비활성으로 둔다. (테스트 판단: Claude) (반영: AC34, AC35, EX25, 6절) |
| Q10 | 담보에 Active 마켓이 없으면 settingsCheck가 lowest LLTV를 100으로 보고 "lowest LLTV 100%"를 표시한다. 이 표시와 검사를 그대로 두는가? 그대로 두면 Alert 2가 99까지 통과한다. 또 만기가 지났지만 `status`가 "Active"인 마켓(예: MKT-1031)도 lowest LLTV 계산에 들어간다. (LST-001 settingsCheck와 함께 맞춘다) | 그대로 둔다. Active 마켓이 없으면 lowest LLTV를 100으로 표시·검사하고, 만기가 지났어도 저장된 `status`가 Active인 마켓은 계산에 넣는다(LST-001 AC11·AC23·EX24와 같은 규칙). (테스트 판단: Claude) (반영: AC39, 5.1, 6절) |
| Q11 | 모달을 연 뒤 같은 대상에 검토 중인 `settings` 요청이 생기면 제출 순간 다시 확인해 거절하는가(AC23)? 기획 문서와 프로토타입에는 없다. 프로토타입은 마지막으로 그린 시점의 payload로 요청을 만든다. 이 레포는 화면 하나의 메모리 데이터라 모달이 열린 동안 요청이 생길 경로가 없어 테스트에서 상태를 직접 바꿔야만 확인할 수 있다. AC23을 유지하는가(유지하면 거절 뒤 모달을 연 채 잠금 배너를 보이는가), 빼는가? | (a) 실행 순간 상태·잠금·대상 존재를 다시 확인하고 어긋나면 바꾸지 않고 모달을 닫은 뒤 토스트 "Changed by another action. Try again."을 보인다. 기록하는 값은 실행 시점 값이다. 테스트는 데이터를 직접 바꿔 재현한다. (공통 결정 D12, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC23, 6절, 0절) |
| Q12 | 입력 값을 검사 · 변경 판정 · Submit 상태에 언제 반영하는가? 키 입력마다인가, 값 확정 때(칸을 벗어나거나 Enter, 프로토타입 `onchange`)인가? 값 확정 때면 마지막 칸을 고친 직후 Submit을 누를 때의 동작을, 키 입력마다면 Fee recipient 칸의 글자 조합 입력(IME) 처리를 정해야 한다. 입력 칸에서 Enter는 반영만 하는가, Submit이 활성이면 제출까지 하는가? — D5에서 정한 부분(Enter 부분): FND-001 공통 모달 부품을 따른다. Esc로 닫고(Cancel과 같은 결과) 바깥 클릭으로는 닫지 않는다. 열 때 첫 입력 칸(없으면 첫 버튼)에 포커스, Tab 포커스는 모달 안에 가두고, 닫으면 연 버튼으로 포커스를 돌린다. 입력 칸 Enter는 아무 동작 없음, IME 조합 중 Enter는 무시한다. — D23에서 정한 부분(반영 시점과 IME 부분): (a) 입력할 때마다 반영한다. IME 조합 중에는 판정을 미루고 compositionend 뒤 판정한다. 누르는 순간 현재 값으로 한 번 더 판정한다. | 문서대로: D23(입력할 때마다 반영, IME 조합 중은 compositionend 뒤 판정, 누르는 순간 한 번 더 판정), D5(입력 칸 Enter는 아무 동작 없음). (테스트 판단: Claude) (반영: AC12, AC23, AC30, AC43, AC45, 6절. 다시 그린 뒤 포커스는 Q20) |
| Q13 | 값 범위를 막는가? LST-001 settingsCheck 정의(docs/planning/lst-settings-view.md)는 LTV에서 `max < a1 < a2 < lowest LLTV`만 보고 하한이 없어 Max Borrow 0이나 음수(예: BUIDL -5 / 40 / 46)도 통과해 제출된다. Minimums는 "양수"와 "Min Borrow ≤ 가장 낮은 1인 한도"만 보고 Min Lend 상한이 없다. 하한 · 상한을 둔다면 값은? 검사 규칙은 LST-001 소관이므로 답은 LST-001과 같아야 한다. 검사 대신 입력 칸에서만 막는 선택지도 있다 | 순서 검사에 더해, LTV 단계는 0 초과 100 미만, 최소 금액은 0 초과를 검사하고 어긋나면 settingsCheck가 실패 문구를 돌려준다. (공통 결정 D42, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC7, AC38, EX24, 5.1, 6절. 배너 문구는 Q18) |
| Q14 | 이미 선택된 탭을 다시 누르면 입력을 버리고 다시 여는가, 아무 일도 하지 않는가? 프로토타입 `rcTab`은 다시 연다(Collateral LTV steps 탭이면 지금 고른 담보가 아니라 기본 담보로 돌아간다). 탭 부품(`tabsH`)이 선택된 탭 클릭을 넘기는지는 FND-001에 달려 있다 | 아무 일도 하지 않는다. 선택된 탭을 다시 눌러도 입력값과 고른 담보를 그대로 유지한다. (테스트 판단: Claude) (반영: AC40, 6절) |
| Q15 | Fee recipient 입력 길이에 상한을 두는가? 상한이 없으면 긴 값이 요약, payload, 잠금 배너에 그대로 들어간다. 상한을 두면 넘을 때 자르는가, 검사 실패로 보는가? | 상한 500자(JS length), 입력 칸 maxlength로 더 입력하지 못하게 막는다. 줄바꿈은 공백 하나로 바꿔 저장한다. (공통 결정 D9, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC41, 5.3, 6절) |
| Q16 | 모달의 포커스와 닫기 동작은 이 스펙이 정하는가, FND-001 공통 모달 부품을 따르는가? 정할 것: 열 때 포커스 위치, Esc로 닫기, 모달 바깥 클릭으로 닫기, 포커스 가두기, 닫은 뒤 [Request change]로 포커스 복귀, 값이 바뀌어 다시 그린 뒤 같은 컨트롤로 포커스 유지. 정하지 않으면 AC28을 판정할 기준이 없다 | FND-001 공통 모달 부품을 따른다. Esc로 닫고(Cancel과 같은 결과) 바깥 클릭으로는 닫지 않는다. 열 때 첫 입력 칸(없으면 첫 버튼)에 포커스, Tab 포커스는 모달 안에 가두고, 닫으면 연 버튼으로 포커스를 돌린다. 입력 칸 Enter는 아무 동작 없음, IME 조합 중 Enter는 무시한다. (공통 결정 D5, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC42, AC43, 6절. 다시 그린 뒤 포커스 유지는 답에 없어 Q20) |
| Q17 | 새로 고침이나 화면 이동 뒤 만든 요청과 잠금이 남는가? 예시 데이터의 메모리 사본이면 사라진다. 이 스펙에서 정하지 않고 FND-001 · 데이터 모듈에 맡기는가? | (가) 메모리에만 둔다(새로 고침하면 예시 데이터 초기값). 열린 모달은 새로 고침·화면 주소 변경 때 닫는다. (공통 결정 D7, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC44, 6절) |
| Q18 | LTV 단계가 0 이하 또는 100 이상일 때(Q13) 배너의 "Save check fails · " 뒤에 무엇을 보이는가? settingsCheck(LST-001 AC32)는 순서 원소와 범위 실패 원소 `["LTV steps are between 0% and 100%", false]`를 함께 돌려주는데, AC7은 첫 결과(순서 원소)만 보인다. 예: BUIDL -5 / 40 / 46은 순서 원소가 통과다. (가) Fees · Minimums처럼 실패 원소만 " · "로 이어 보인다("Save check fails · LTV steps are between 0% and 100%") (나) 모든 원소를 보인다 (다) 첫 실패 원소만 보인다 | (가) Fees · Minimums처럼 실패 원소만 " · "로 이어 보인다. 예: "Save check fails · LTV steps are between 0% and 100%". 순서와 범위가 함께 실패하면 두 문구를 settingsCheck가 돌려준 순서대로 " · "로 잇는다. (테스트 판단: Claude) (반영: AC7, AC38, EX24, EX27, 6절) |
| Q19 | Min Borrow · Min Lend에 소수 6자리를 넘는 값을 넣었을 때(Q2, D40) "오류로 거절"을 어떻게 보이는가? 검사 배너를 "Save check fails · <문구>"로 보이는가(문구는?), 입력 칸 아래 오류 문구로 보이는가(문구는?), 입력 자체를 받지 않는가? 빈 칸("Enter a value")과 함께 있으면 어느 쪽을 보이는가? | 입력은 받고, 검사 배너를 실패 종류로 "Save check fails · Up to 6 decimal places"로 보인다. 자릿수는 숫자 값이 아니라 입력 글자에서 소수점 뒤 숫자 개수로 센다. 빈 칸이 함께 있으면 "Enter a value"를 먼저 보인다(빈 칸 → 자릿수 → settingsCheck 순서). (테스트 판단: Claude) (반영: AC32, EX26, EX28, EX29, 5.1, 6절) |
| Q20 | 입력할 때마다 반영할 때(Q12) 입력 중인 칸의 포커스와 커서 위치를 유지하는가? Q16 답(D5)은 열 때 · 닫을 때 포커스만 정한다. 특히 Fee recipient 칸은 AC30대로 정규화 값이 다시 채워지는데, 입력 중에 대소문자가 바뀌거나 앞뒤 공백이 지워지면 커서가 옮겨질 수 있다. 정규화 값을 다시 채우는 때를 입력 중으로 두는가, 칸을 벗어날 때로 미루는가? | 입력 중인 칸의 포커스와 커서 위치를 유지한다. 입력할 때마다 다시 그리는 것은 검사 배너 · 요약 · Submit 버튼 상태뿐이고 입력 칸 자체는 다시 그리지 않는다. Fee recipient의 정규화 값은 판정에는 입력마다 쓰되, 칸에 다시 채우는 것은 칸을 벗어날 때(change)로 미룬다. (테스트 판단: Claude) (반영: AC30, AC46, EX13, 6절) |
| Q21 | 승인 담보가 없을 때(AC35) Collateral LTV steps 탭에 검사 배너를 보이는가? 보인다면 문구와 배너 종류는? AC35는 "No approved collateral", 입력 칸과 Submit 비활성만 정한다. (현재 구현: 검사 배너를 보이지 않는다. 검사할 담보가 없어 settingsCheck를 부르지 않는다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC47, 6절) |
| Q22 | 숫자 칸에 "-0"을 넣었을 때 검사 · 변경 판정 · payload에 무엇을 쓰는가? AC33은 "payload에는 입력 값 그대로"라고 적고, Q2(D14)는 표시("음수 0은 0으로 보인다")만 정한다. 예: Borrower Fee Rate `-0` 제출 시 payload `fee`가 `0`인가 `-0`인가(JSON으로는 같다). (현재 구현: "-0"을 0으로 읽어 검사, 변경 판정, payload, 요약 모두 0. 예: payload `{kind:"fees", g:{fee:0}}`) | 현재 구현대로 (테스트 판단: Claude) (반영: AC48, AC33, EX30, 5.1, 6절) |
| Q23 | 숫자 칸에 숫자로 읽을 수 없는 글자(예: "1.2.3", "abc")가 들어가면 어떻게 판정하는가? AC31은 빈 칸만 정한다. (현재 구현: 숫자 칸은 `type="number" step="any"`이고, 브라우저가 숫자로 읽지 못하는 글자는 값이 빈 값이 되어 빈 칸과 같이 "Save check fails · Enter a value", Submit 비활성) | 현재 구현대로 (테스트 판단: Claude) (반영: AC49, 5.1, 6절) |
| Q24 | Min Borrow · Min Lend에 지수 표기(예: "1e-7", "1.5e-7")를 넣었을 때 소수 자릿수(AC32)를 어떻게 세는가? 지수 표기를 받는가? AC32는 "입력 글자에서 소수점 뒤 숫자 개수로 센다"만 정한다. (현재 구현: 첫 "." 뒤에 이어지는 숫자 개수로 센다. "1e-7"은 "."이 없어 0자리로 보고 값은 소수 7자리지만 "Save check passes · Minimums are positive", Submit 활성) | 지수 표기도 입력은 받되, 소수 자릿수는 지수를 풀어 쓴 값의 소수점 뒤 숫자 개수로 센다(공통 결정 D40과 맞춘다). 예: "1e-7"은 7자리, "1.5e-6"은 7자리라 Q19와 같이 "Save check fails · Up to 6 decimal places"로 거절하고, "1.5e-5"는 6자리, "1e2"는 0자리라 자릿수 검사를 통과한다. 지수 표기가 없는 입력은 지금처럼 입력 글자에서 센다. (테스트 판단: Claude) (반영: AC50, AC32, EX31, EX32, 5.1, 6절. 가수 끝의 0과 대문자 E는 Q30) |
| Q25 | 모달 안 포커스 위치를 어떻게 정하는가? (1) AC42 "열면 첫 입력 칸에 포커스"의 "첫 입력 칸"에 Collateral 선택 상자가 드는가(AC5 등은 "입력 칸"을 숫자 칸에 쓰고 선택 상자는 따로 부른다), (2) 탭을 바꾼 뒤, (3) Collateral 선택 상자로 담보를 바꾼 뒤 포커스는 어디에 두는가? (현재 구현: (1) FND-001 공통 모달대로 첫 폼 컨트롤인 Collateral 선택 상자 `rca`, (2) 새로 선택된 탭 버튼, (3) Collateral 선택 상자 `rca`) | 현재 구현대로 (테스트 판단: Claude) (반영: AC42, AC51) |
| Q26 | 모달 안 탭이 FND-001 공통 탭 부품(`tabs`)의 동작(키보드 조작 등)을 따라야 하는가? (현재 구현: FND-001 `tabs` 부품이 화면 본문의 탭 전환에 묶여 있어 쓰지 않고, 같은 class(`tabs`, `tab`, `role="tab"`, `aria-selected`)를 가진 버튼으로 그린다. 탭 버튼 사이는 Tab 키로 옮기고 Enter · Space로 누른다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC52) |
| Q27 | 모달을 연 뒤 고른 담보가 데이터에서 사라졌거나 승인 상태가 아니게 된 상태에서 Collateral 선택 상자로 담보를 고르면 어떻게 보이는가? AC23은 제출 순간만 정한다. (현재 구현: 고른 담보의 현재 값으로 다시 채운다. 고른 담보도 승인 담보가 아니면 AC35와 같은 빈 상태("No approved collateral", 입력 칸과 Submit 비활성)로 그린다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC53, 6절) |
| Q28 | Fee recipient address 칸을 비우면(앞뒤 공백만 있는 경우 포함) 어떻게 보이는가? AC31의 "Enter a value"는 숫자 칸만 다룬다. (현재 구현: 빈 값을 등록 지갑과 비교해 "Save check fails · Fee recipient is not a registered DAP fee wallet", Submit 비활성) | 현재 구현대로 (테스트 판단: Claude) (반영: AC54, EX33, 5.1, 6절) |
| Q29 | 다음 `[추정]` 항목을 현재 구현대로 확정하는가? (1) AC29 입력 컨트롤과 버튼의 고정 id, (2) 5.3 표의 id 값(`rca`, `rc-max`, `rc-a1`, `rc-a2`, `rc-fee`, `rc-lenderFee`, `rc-feeTo`, `rc-minBorrow`, `rc-minLend`, `rc-tab-collat`, `rc-tab-fees`, `rc-tab-mins`, `rc-close`, `rc-cancel`, `rc-submit`). (현재 구현: 5.3 표의 id를 그대로 쓴다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC29, 5.3) |
| Q30 | Min Borrow · Min Lend 지수 표기 입력(Q24, AC50)에서 (1) 가수 끝의 0을 자릿수에 넣는가? 예: "1.50e-5"를 풀어 쓴 "0.0000150"으로 보아 7자리로 거절하는가, 값 0.000015로 보아 6자리로 받는가(지수 표기가 없는 "10000.1200000"은 입력 글자로 세어 7자리, EX28). (2) 대문자 "E"(예: "1E-7")도 같은 지수 표기로 보는가? Q24 답은 소문자 예시만 들고 이 두 경우를 정하지 않는다  | (1) 넣지 않는다. 지수 표기는 입력을 숫자 값으로 읽은 뒤 그 값의 소수 자릿수로 센다. "1.50e-5"는 값 0.000015라 6자리로 받는다. 그래서 "1e-400"처럼 값이 0이 되는 입력은 0으로 보고 settingsCheck의 "Minimums are positive" 실패로 보인다. (2) 대문자 "E"도 같은 지수 표기로 본다. (테스트 판단: Claude) (반영: AC50, EX34, EX35, 5.1, 6절, 0절) |
| Q31 | 검토(spec-review.md 4-2·4-3·4-4·5-1, spec-review-2.md 4-2·4-3·4-4·5-1)에서 나온 정해지지 않은 동작: (1) Fees 탭에서 숫자 칸과 Fee recipient를 함께 비우면 어느 배너를 보이는가(AC31과 AC54), (2) "1e400"처럼 숫자 값이 Infinity가 되는 입력, (3) "-0.0", "-0e0"처럼 "-0" 말고 값이 음수 0인 입력, (4) 승인 담보가 없거나(AC35, AC47) 고른 담보가 승인이 아닐 때(AC53)의 Collateral 선택 상자 표시, 포커스, 검사 · 잠금 배너 | (1) 세 탭 모두 빈 칸 → 자릿수 → settingsCheck 순서를 따른다. 숫자 칸이 하나라도 비었으면 "Save check fails · Enter a value"를 먼저 보이고, AC54의 Fee recipient 실패는 빈 숫자 칸이 없을 때만 보인다. (2) 유한한 수가 아니면 AC49처럼 숫자로 읽을 수 없는 입력으로 보아 "Enter a value" 실패, Submit 비활성. (3) 값이 음수 0인 입력은 모두 AC48의 "-0"과 같이 0으로 읽는다. (4) 현재 구현대로. (테스트 판단: Claude) (반영: (1) AC56, AC54, EX36 (2) AC49, EX37 (3) AC48, EX38 (4) AC55, AC42, AC51, EX39, 그리고 5.1, 6절, 0절) |
