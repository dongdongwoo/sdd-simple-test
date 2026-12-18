# MKT-003: Markets › Register market (Modal)

- 상태: 승인
- 기획 문서: docs/planning/mkt-register-market.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 18개, AC 44개, 예시 22행, 미결 질문 22개(Q1~Q22 모두 답변 반영됨, 미결 0개)
- 추정 항목: 없음
- 답변 반영(Q1~Q15): AC3(도움말 없음, Q3), AC4(배너 문구, Q1), AC5(빈 칸, Q4), AC7 · AC9 · EX3 · EX4 · EX7(전체 주소 일치, Q8), AC14 · AC15 · EX1 · EX2(Oracle 행, Q2), AC15 · 5장(공통 상수, Q9)을 채우거나 고쳤고, R12~R16과 AC29~AC38을 더했다.
- 답변 반영(Q16~Q22): R5 · R11 · R14를 고치고 R17 · R18, AC39~AC44, EX19~EX22를 더했다. AC29 · AC33 · EX1 · EX18과 6장의 입력 수정 · `appr` 요청 · 비활성 행을 채웠다. Q21로 MKT-001 AC2의 "아무 일도 없다" 단언을 이 모달을 여는 동작으로 바꾼다(2장).
- 미결로 남은 판정: 없음
- 목록 표시의 경계: 이 스펙은 제출 뒤 데이터 상태(요청 생성, `mStatus` = Pending)와 모달을 연 탭(Markets 또는 Gates) 다시 그리기(R11, R17, AC28, AC41, AC42)를 정한다. Pending 행의 표시 형식(배지, 토글 칸, 행 클릭)과 필터 동작은 MKT-001이 정한다.
- 분할 제안(AC 40개 초과): (1) 모달 열기 · 대조 · 조건 표 — R1~R4, R10, R14(AC1~AC17, AC26, AC27, AC29, AC39) (2) 제출과 데이터 반영 — R5~R9, R11, R13, R15, R16(AC18~AC25, AC28, AC30~AC33, AC38, AC40, AC42, AC44) (3) 키보드 · 포커스 · 탭 · 주소 — R12, R17, R18(AC34~AC37, AC41, AC43). 스펙은 나누지 않는다.
- 기획 문서 안에서 서로 다른 곳
  - 화면 설명 A는 "미등록 마켓 자동 감지"라고 쓰고, 1단계 화면 배너와 공통 문서 9장(마켓 등록 "자동 감지 없음")은 "There is no automatic detection"이라고 쓴다. 고르지 않고 Q1에 올렸다. Q1 답변(본문 우선, D1)으로 본문은 배너 문구를 정하지 않으므로 1단계 화면의 배너 문구를 쓴다(AC4).
  - 화면 설명 B의 온체인 조건 목록에는 "오라클"이 있으나 프로토타입의 조건 표에는 오라클 행이 없다. 기획 문서의 "셋이 서로 다르면 기획서 본문(화면 설명)을 우선" 규칙에 따라 오라클 행을 넣었고, 행 이름 · 값 · 위치는 Q2 답변으로 정했다(AC14, AC15).
  - 1단계 화면의 입력 칸 도움말은 "0x4e2c… fails"라고 쓰지만, 1단계 프로토타입(`ok=m&&(!AC()||…)`)에서는 0x4e2c… 마켓도 제출할 수 있다. "fails"는 2단계 자동 검증 결과다. Q3 답변으로 도움말을 없앤다(AC3).
  - 프로토타입의 대조 규칙 `AMATCH`는 앞 6자만 비교한다. Q8 답변으로 전체 주소 일치(대소문자 무시)로 바꿨다(AC7).
- 범위에서 뺀 것
  - 자동 검증 5종 표와 실패 시 제출 불가: 기획 문서가 2단계로 지정(`acT`는 class `p2`)
  - 승인 · 반려와 승인 후 Active · Exposed ON 반영, 승인 확인 항목 표시: APR-002가 맡는다
  - 마켓 조건 수정: 기획 문서 "이번 범위에서 빼는 것", 정책 "DAP는 마켓 조건을 정하지 않는다"
  - [+ Register market] 버튼의 위치: Markets 탭 화면(MKT-001)이 정한다(공통 문서 3장 스펙 경계)
  - 실제 체인 조회와 백엔드 연동: 공통 문서 7장에 따라 예시 데이터 조회로 대신한다

## 1. 목적

STK가 온체인에서 만든 마켓을 운영자가 Market ID로 찾아 온체인 조건을 확인하고, DAP 등록 승인 요청(`mkt_register`)을 올리게 한다.

## 2. 범위

### 포함

- Register market 모달: 제목, 닫기, 안내 배너, Market ID 입력, [Read from chain], [Cancel], [Submit for approval]
- 입력한 ID와 미등록 마켓의 대조 규칙, 못 찾았을 때의 표시
- 찾은 마켓의 온체인 조건 표(읽기 전용)
- 제출 시 승인 요청 `mkt_register` 생성, 생성 뒤 그 마켓의 상태가 Pending으로 판정됨
- 제출로 모달이 닫힌 뒤 Markets 탭 목록 다시 그리기(그 마켓이 목록에 Pending으로 나타남)
- 찾은 뒤 입력을 고칠 때 읽은 결과 지우기(Q7)
- 모달의 키보드 · 포커스 동작(FND-001 공통 모달 부품을 따름)과 오류 배너 알림(Q10, Q12), 데이터 보존 범위(메모리, Q13)
- 사용할 수 있는 역할(Q5), 이미 Pending인 마켓과 만기가 지난 마켓의 제출 허용(Q6, Q15)

### 제외

- 자동 검증 5종 표와 그 결과에 따른 제출 제한(2단계)
- 승인 · 반려 처리와 승인 후 반영(APR-002)
- 마켓 조건 수정
- [+ Register market] 버튼의 배치(MKT-001), 화면 틀 · 모달 틀 · 토스트 · 감사 기록 함수(FND-001)
- Markets 목록의 Pending 행 표시 형식(배지 색, 토글 칸, 행 클릭 동작, 필터): MKT-001
- 실제 체인 조회

모달은 선행 스펙 MKT-001이 제공하는 [+ Register market]으로 연다. AC는 MKT-001이 구현된 상태에서 그 버튼으로 모달을 열어 확인한다(기획 문서 "선행 스펙"). 이 스펙이 MKT-001 AC2의 "아직 만들지 않은 동작"을 채운다. 버튼이 이 모달을 열도록 바꾸고, MKT-001 테스트 가운데 "아무 일도 없다"를 확인하는 단언만 이 동작에 맞게 고친다(Q21). [+ Register market]은 Markets 탭과 Gates 탭 모두에서 이 모달을 연다(Q19).

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | Markets 탭의 [+ Register market]을 누르면 Register market 모달이 열리고, 제목 · 닫기 · 안내 배너 · Market ID 입력 칸 · [Read from chain] · [Cancel] · [Submit for approval]을 보인다 | [기획] 1단계 화면 MKT-M1, 프로토타입 `registerMarket`, `rmBody` |
| R2 | [Read from chain]을 누르면 입력값을 앞뒤 공백을 지운 뒤 상태가 Unregistered인 마켓의 `addr`와 전체 문자열 일치(대소문자 무시)로 대조한다 | [기획] 프로토타입 Read from chain 처리, 대조 규칙은 [답변 Q8] |
| R3 | 대조에 실패하면 "No unregistered market with this ID." 오류 배너를 보이고 조건 표를 보이지 않는다 | [기획] 프로토타입 `UI.rm.nf` |
| R4 | 대조에 성공하면 입력 칸 값을 찾은 마켓의 `addr`로 바꾸고, 온체인 조건 표를 읽기 전용으로 보인다 | [기획] 화면 설명 B, 프로토타입 조건 표 |
| R5 | 1단계에서는 마켓을 찾은 상태일 때만 [Submit for approval]이 활성화된다. 읽기 결과가 없어 비활성이면 버튼 바로 왼쪽에 "Read from chain first"를 보인다 | [기획] 프로토타입 `ok=m&&(!AC()||…)`, 정책 "1단계는 체인 값 읽기 + 필수 입력만", 이유 글자는 [답변 Q18] |
| R6 | [Submit for approval]을 누르면 승인 요청 `mkt_register` 한 건을 공통 문서 6장 형식으로 만들고 모달을 닫는다 | [기획] 화면 설명 E, 프로토타입 `newReq('mkt_register',…)`, 공통 문서 8장 `newReq` |
| R7 | 요청 생성 뒤 그 마켓의 상태는 Pending으로 판정된다(목록 다시 그리기는 R11, Pending 행의 표시 형식은 MKT-001). Active · Exposed ON은 APR-002의 승인 반영 뒤에 나타난다 | [기획] 이번 범위 "마켓 상태가 목록에서 Pending", 공통 문서 8장 `mStatus` |
| R8 | 등록은 DAP 쪽 기록이다. 제출해도 온체인 Tx 기록을 만들지 않고, 모달은 마켓 조건을 바꾸는 입력을 두지 않는다 | [기획] 정책 "등록은 DAP 쪽 기록이라 온체인 Tx 없음", "DAP는 마켓 조건을 정하지 않는다" |
| R9 | [Cancel]이나 [✕]를 누르면 요청을 만들지 않고 모달을 닫는다 | [기획] 프로토타입 `closeM()` |
| R10 | 1단계에서는 자동 검증 표(Auto check · Result)를 보이지 않는다 | [기획] 공통 문서 2장, 프로토타입 `acT`(class `p2`) |
| R11 | 제출로 모달이 닫히면 새로 고침이나 화면 이동 없이 Markets 탭 목록을 제출 뒤 데이터로 다시 그려, 그 마켓이 목록에 Pending으로 보이게 한다. 다시 그릴 때 MKT-001의 필터와 검색어는 유지하며, 필터가 그 마켓을 거르면 보이지 않아도 된다. Pending 행의 표시 형식은 MKT-001이 정한다 | [기획] 이번 범위 "마켓 상태가 목록에서 Pending으로 보임", mkt-market-list.md 화면 설명 D "목록에는 등록 신청(Pending)과 등록 마켓만", 필터 유지는 [답변 Q20] |
| R12 | 모달의 키보드 · 포커스 동작은 FND-001 공통 모달 부품을 따른다(Esc로 닫기, 바깥 클릭으로 닫지 않기, 첫 포커스, 포커스 가두기, 닫은 뒤 포커스 복귀, 입력 칸 Enter 무동작). 오류 배너는 보조기기에 알리고, [Read from chain]을 누른 뒤 포커스는 그 버튼에 둔다 | [답변 Q10], [답변 Q12] |
| R13 | 만든 요청, 감사 기록, `seq.req`는 메모리에만 두고, 열린 모달은 새로 고침 · 화면 주소 변경 때 닫는다 | [답변 Q13] |
| R14 | 마켓을 찾은 뒤 입력 칸을 고치면 읽은 결과를 지우고 [Submit for approval]을 비활성으로 돌린다. 읽기 실패 뒤 입력 칸을 고치면 오류 배너를 바로 지운다 | [답변 Q7], [답변 Q17] |
| R15 | 모든 Admin 역할(`ops`, `appr`, `co`)이 모달을 열고 제출할 수 있다 | [답변 Q5] |
| R16 | 1단계에서는 이미 In Review인 `mkt_register` 요청이 있는 마켓(Pending)과 만기가 지난 마켓도 찾고 제출할 수 있다. 확인은 승인자가 한다 | [답변 Q6], [답변 Q15] |
| R17 | Gates 탭의 [+ Register market]도 같은 모달을 연다. 제출 뒤에는 모달을 연 탭을 그대로 다시 그리고, 닫은 뒤 포커스는 모달을 연 [+ Register market] 버튼으로 돌린다 | [답변 Q19] |
| R18 | 모달을 열고 닫아도 화면 주소와 방문 기록이 바뀌지 않는다. [Submit for approval]을 빠르게 두 번 눌러도 첫 누름에서 모달을 닫아 요청은 한 건만 생긴다 | [답변 Q22] |

## 4. 수용 기준 (AC)

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | Markets 탭 | [+ Register market]을 누른다 | 제목이 "Register market"인 모달이 열리고 닫기 버튼 [✕]가 있다 | [기획] 1단계 화면 `<mh>` |
| AC2 | R1 | 모달을 막 연 상태 | 입력 칸을 확인한다 | 라벨이 "Market ID *"이고, 입력 칸 id가 `mid`, type이 text, placeholder가 "0x…"이다 | [기획] 1단계 화면 `LABEL`, `INPUT#mid` |
| AC3 | R1 | 모달을 막 연 상태 | 입력 칸 아래 도움말을 확인한다(마켓을 찾기 전이든 후든) | 입력 칸 도움말이 없다. "Examples:" 문장과 "passes", "fails" 글자가 모달에 없다 | [기획] 1단계 화면 `Examples:` 줄, [답변 Q3] |
| AC4 | R1 | 모달을 막 연 상태 | 배너를 확인한다 | 안내 배너 문구가 "Markets are created on-chain by the Market Risk Manager (STK). Enter the Market ID they sent. There is no automatic detection."이다 | [기획] 1단계 화면 배너, [답변 Q1] |
| AC5 | R1 | 모달을 막 연 상태 | 입력 칸 값을 확인한다 | 입력 칸 값이 빈 문자열("")이다 | [답변 Q4] |
| AC6 | R1, R5 | 모달을 막 연 상태(아직 읽지 않음) | 버튼을 확인한다 | [Read from chain] · [Cancel]은 활성, [Submit for approval]은 비활성이다. 조건 표와 오류 배너는 없다 | [기획] 1단계 화면 `(disabled)` |
| AC7 | R2 | 입력값의 앞뒤 공백을 지운 값 전체를 소문자로 바꾼 것이, 상태가 Unregistered인 마켓의 `addr` 전체를 소문자로 바꾼 것과 같다. `addr`의 줄인 표기(예: "…")는 문자열 그대로 비교한다. 앞부분만 같으면 같지 않다 | [Read from chain]을 누른다 | 그 마켓을 찾은 것으로 본다. 같지 않으면 찾지 못한 것으로 본다 | [기획] 프로토타입 `trim()`, [답변 Q8] |
| AC8 | R2 | 조건에 맞는 Unregistered 마켓이 둘 이상 | [Read from chain]을 누른다 | 마켓 목록(`markets`) 순서에서 처음 나오는 마켓을 찾은 것으로 본다 | [기획] 프로토타입 `S.markets.find` |
| AC9 | R2, R3 | AC7 규칙으로 `addr`가 같은 마켓이 있지만 상태가 Unregistered가 아니다 | [Read from chain]을 누른다 | 찾지 못한 것으로 본다 | [기획] 프로토타입 `z.status==='Unregistered'`, 대조 규칙은 [답변 Q8] |
| AC10 | R3 | 대조에 실패 | [Read from chain]을 누른다 | 오류 배너 "No unregistered market with this ID."가 보이고, 조건 표가 없고, [Submit for approval]이 비활성이다. 입력 칸에는 앞뒤 공백을 지운 입력값이 남는다 | [기획] 프로토타입 `UI.rm.nf`, `UI.rm.addr=…trim()` |
| AC11 | R3, R5 | 마켓을 찾아 조건 표가 보이는 상태 | 대조에 실패하는 값으로 다시 [Read from chain]을 누른다 | 조건 표가 사라지고 오류 배너가 보이며 [Submit for approval]이 비활성이 된다 | [기획] 프로토타입 `UI.rm.id=x?x.id:null` |
| AC12 | R3, R4 | 오류 배너가 보이는 상태 | 대조에 성공하는 값으로 다시 [Read from chain]을 누른다 | 오류 배너가 사라지고 조건 표가 보인다 | [기획] 프로토타입 `UI.rm.nf=!x` |
| AC13 | R4 | 대조에 성공 | [Read from chain]을 누른다 | 입력 칸 값이 찾은 마켓의 `addr` 전체 값으로 바뀐다 | [기획] 프로토타입 `if(x)UI.rm.addr=x.addr` |
| AC14 | R4 | 대조에 성공 | 조건 표를 확인한다 | 머리글이 "On-chain term", "Value"인 표가 보이고 행 이름이 위에서부터 "Loan token · Collateral", "LLTV · Liquidation incentive", "Oracle", "Maturity · At maturity", "Enter gate · Liquidator gate"이다(5행) | [기획] 프로토타입 조건 표, 화면 설명 B "오라클"과 "기획서 본문(화면 설명)을 우선", Oracle 행은 [답변 Q2] |
| AC15 | R4 | 대조에 성공 | 조건 표의 값을 확인한다 | "Loan token · Collateral"은 "USDC · " + `col`, "LLTV · Liquidation incentive"는 `lltv` + "% · " + `inc` + "%", "Oracle"은 `collat`에서 `a`가 마켓 `col`과 같은 담보의 `oracle`(그런 담보가 없으면 "—"), "Maturity · At maturity"는 `mat` + " 00:00 UTC · unpaid debt can be liquidated in full, regardless of LTV"이다. "USDC"와 "unpaid debt can be liquidated in full, regardless of LTV"는 `web/data/`의 모든 마켓 공통 상수에서 온다 | [기획] 프로토타입 조건 표, Oracle 값은 [답변 Q2], 공통 상수는 [답변 Q9] |
| AC16 | R4 | 대조에 성공 | "Enter gate · Liquidator gate" 값을 확인한다 | Enter 게이트 주소는 마켓의 `eg`, 없으면 `DEF_EG`. Liquidator 게이트 주소는 `lg`, 없으면 `DEF_LG`. 각 주소와 `addr`가 같은 게이트가 `gates`에 있으면 그 `name`, 없으면 주소 + " (not registered)"를 " · "로 이어 보인다 | [기획] 공통 문서 8장 `mEG`, `mLG`, `gname` |
| AC17 | R4, R8 | 조건 표가 보이는 상태 | 모달의 입력 컨트롤을 센다 | 입력 컨트롤은 Market ID 입력 칸 하나뿐이고, 조건 표의 값은 편집할 수 없다 | [기획] 화면 설명 B "읽기 전용", 정책 "DAP는 마켓 조건을 정하지 않는다" |
| AC18 | R5 | 대조에 성공(마켓의 게이트 등록 여부, 담보 상태, 오라클 상태, LTV 단계와 무관) | [Submit for approval]을 확인한다 | 활성이다 | [기획] 프로토타입 `ok=m&&(!AC()||…)`의 1단계 분기 |
| AC19 | R6 | 마켓을 찾은 상태, 현재 역할 키 r, 채번 값 `seq.req` = n | [Submit for approval]을 누른다 | 요청 목록 맨 앞에 요청 한 건이 생긴다. `id` = "REQ-L-" + n을 4자리로 0 채운 값, `type` = "mkt_register", `target` = 마켓 `id`, `summary` = `col` + " · " + `mat` + " · LLTV " + `lltv` + "%", `payload` = { `id`: 마켓 `id` }, `by` = r, `status` = "In Review". `seq.req`는 n+1이 된다 | [기획] 프로토타입 `newReq(…)` 호출, 공통 문서 8장 `newReq`, `mname` |
| AC20 | R6 | AC19의 요청 생성 | 감사 기록을 확인한다 | 감사 기록 맨 앞에 `action` = "Request created · Market registration", `target` = 마켓 `id`, `reason` = 요청의 `summary`, `who`와 `role` = 현재 역할의 `ROLES` 이름과 라벨인 기록이 한 건 생긴다 | [기획] 공통 문서 8장 `newReq`, `audit` |
| AC21 | R6 | AC19의 요청 생성 | 화면을 확인한다 | 토스트 "<요청 id> created — waiting in Approvals › Lending"이 보이고 모달이 닫힌다 | [기획] 공통 문서 8장 `newReq`, 프로토타입 `closeM()` |
| AC22 | R7 | AC19의 요청 생성 뒤 | 그 마켓의 상태를 `mStatus` 규칙으로 판정한다 | "Pending"이다. 마켓 데이터의 `status`는 "Unregistered", `exposed`는 false로 그대로다 | [기획] 공통 문서 8장 `mStatus`, 이번 범위 "승인 처리 … 제외" |
| AC23 | R7 | 그 마켓의 `mkt_register` 요청이 In Review가 아니게 됨(예: 반려), 마켓 `status`는 Unregistered | 상태를 판정한다 | "Unregistered"이다 | [기획] 공통 문서 8장 `mStatus` |
| AC24 | R8 | AC19의 요청 생성 | 온체인 Tx 기록(`txs`)을 확인한다 | 건수가 제출 전과 같다 | [기획] 정책 "온체인 Tx 없음" |
| AC25 | R9 | 모달이 열린 상태(마켓을 찾았든 아니든) | [Cancel] 또는 [✕]를 누른다 | 모달이 닫히고 요청 목록, 감사 기록, `seq.req`, 마켓 데이터가 바뀌지 않는다 | [기획] 프로토타입 `closeM()` |
| AC26 | R1, R9 | 이전에 모달에서 마켓을 읽었다가 닫음 | 모달을 다시 연다 | 읽은 결과, 조건 표, 오류 배너가 남아 있지 않고 AC6 상태로 열린다 | [기획] 프로토타입 `registerMarket`의 `UI.rm={…,id:null}` |
| AC27 | R10 | 대조에 성공 | 모달을 확인한다 | "Auto check" 머리글의 표와 Pass · Fail 배지가 없다 | [기획] 공통 문서 2장, 프로토타입 `acT` |
| AC28 | R11 | Markets 탭(목록 필터 초기값)에서 모달을 열어 AC19의 요청을 생성 | 모달이 닫힌 뒤 새로 고침이나 화면 이동 없이 목록을 확인한다 | 목록이 제출 뒤 데이터로 다시 그려져 있다. 제출 전 목록에 없던 그 마켓의 행이 나타나고 그 행의 Status 칸이 "Pending"이다. 행의 다른 칸과 행 클릭 동작은 MKT-001을 따른다 | [기획] 이번 범위 "마켓 상태가 목록에서 Pending으로 보임", mkt-market-list.md 프로토타입 `vMarkets`(`mStatus(m)!=="Unregistered"`) |
| AC29 | R14 | 마켓을 찾아 조건 표가 보이는 상태 | 입력 칸의 내용을 고친다(글자를 넣거나 지운다) | 그 즉시 조건 표가 사라지고 [Submit for approval]이 비활성이 된다. 다시 [Read from chain]을 눌러야 AC7~AC16대로 결과가 보인다. 읽기 실패 뒤 입력을 고칠 때는 AC39 | [답변 Q7] |
| AC30 | R15 | 현재 역할이 `ops`, `appr`, `co` 중 하나 | [+ Register market]으로 모달을 열어 마켓을 찾고 [Submit for approval]을 누른다 | 세 역할 모두 막히지 않고 요청이 만들어진다. 요청의 `by`와 감사 기록의 `who`, `role`은 AC19, AC20대로 그 역할의 값이다 | [답변 Q5] |
| AC31 | R16 | 그 마켓에 In Review인 `mkt_register` 요청이 이미 있다(상태 Pending, 마켓 `status`는 Unregistered) | 모달을 열어 그 마켓의 ID로 [Read from chain]을 누르고 [Submit for approval]을 누른다 | 마켓을 찾고 조건 표가 보이며 [Submit for approval]이 활성이다. 제출하면 AC19~AC21대로 요청이 한 건 더 생긴다. 읽기와 제출 어디에서도 중복 안내를 보이지 않는다 | [답변 Q6] |
| AC32 | R16 | 만기가 지난(공통 문서 8장 `dday(mat)` < 0) Unregistered 마켓 | 그 마켓의 ID로 [Read from chain]을 누르고 [Submit for approval]을 누른다 | 마켓을 찾고 조건 표가 보이며 [Submit for approval]이 활성이다. 별도 배너가 없다. 제출하면 AC19~AC21대로 요청이 생긴다 | [답변 Q15] |
| AC33 | R5 | [Submit for approval]이 비활성이다(AC6, AC10, AC11, AC29) | 버튼을 보고 Tab으로 포커스를 옮기고 버튼을 누른다 | 버튼에 `disabled` 속성이 있고 Tab 포커스가 가지 않으며, 눌러도 요청 목록, 감사 기록, `seq.req`가 바뀌지 않는다. 비활성 이유 글자는 AC40 | [답변 Q11] |
| AC34 | R12 | 모달이 열려 있다(마켓을 찾았든 아니든) | Escape를 누른다 / 모달 바깥(오버레이)을 클릭한다 | Escape는 AC25와 같은 결과다. 바깥 클릭으로는 모달이 닫히지 않고 입력 칸 값, 조건 표, 오류 배너가 그대로다 | [답변 Q10] |
| AC35 | R12 | Markets 탭 | [+ Register market]으로 모달을 연 뒤 Tab, Shift+Tab을 반복하고, [✕] · [Cancel] · Escape · 제출 중 하나로 닫는다 | 열자마자 포커스는 입력 칸 `mid`에 있다. Tab, Shift+Tab 포커스는 모달 안의 컨트롤만 돈다. 닫은 뒤 포커스는 [+ Register market] 버튼에 있다(제출로 닫혀 목록이 다시 그려진 경우 다시 그려진 그 버튼) | [답변 Q10], [답변 Q12] |
| AC36 | R12 | 모달이 열려 있다 | 입력 칸 `mid`에서 Enter를 누른다(한글 조합 중 Enter 포함) | 읽기도 제출도 일어나지 않고, 입력 칸 값, 조건 표, 오류 배너, 요청 목록, 감사 기록, `seq.req`가 그대로다 | [답변 Q10] |
| AC37 | R12 | 모달이 열려 있다 | [Read from chain]을 눌러 대조에 성공하거나 실패한다 | 포커스는 [Read from chain]에 그대로 있다. 실패 때 보이는 오류 배너 "No unregistered market with this ID."에 `role="alert"`가 있다 | [답변 Q12] |
| AC38 | R13 | 요청을 하나 이상 만들었다 / 모달이 열려 있다 | 새로 고침한다 / 화면 주소(메뉴)를 바꾼다 | 새로 고침 뒤 요청 목록, 감사 기록, `seq.req`, 마켓 상태는 예시 데이터 초기값이다. 새로 고침과 화면 주소 변경 모두 열린 모달이 닫힌다 | [답변 Q13] |
| AC39 | R14 | 대조에 실패해 오류 배너 "No unregistered market with this ID."가 보이는 상태 | 입력 칸의 내용을 고친다(글자를 넣거나 지운다) | 그 즉시 오류 배너가 사라진다. 조건 표는 없고 [Submit for approval]은 비활성이다 | [답변 Q17] |
| AC40 | R5 | 모달이 열려 있다 | [Submit for approval]과 그 왼쪽을 확인한다 | 읽기 결과가 없어 비활성일 때(AC6, AC10, AC11, AC29, AC39) [Submit for approval] 바로 왼쪽에 "Read from chain first" 글자가 보인다. 마켓을 찾아 활성일 때는 이 글자가 없다 | [답변 Q18] |
| AC41 | R17 | Gates 탭 | [+ Register market]을 누르고, 마켓을 찾아 [Submit for approval]을 누르거나 [Cancel] · [✕] · Escape로 닫는다 | AC1~AC6과 같은 모달이 열린다. 제출하면 AC19~AC21대로 요청이 생기고, 모달이 닫힌 뒤 Gates 탭이 그대로 선택된 채 제출 뒤 데이터로 다시 그려져 있다(Markets 탭으로 바뀌지 않는다). 어느 방법으로 닫든 닫은 뒤 포커스는 Gates 탭의 [+ Register market] 버튼에 있다 | [답변 Q19] |
| AC42 | R11 | Markets 탭에서 MKT-001의 필터나 검색어를 초기값이 아닌 값으로 바꾼 상태 | 모달을 열어 AC19의 요청을 생성한다 | 다시 그린 목록의 필터와 검색어 값이 제출 전과 같고, 목록은 그 필터로 걸러진 행이다. 필터가 그 마켓을 거르면 그 마켓의 행은 없다 | [답변 Q20] |
| AC43 | R18 | Markets 탭 또는 Gates 탭 | 모달을 열고 [✕] · [Cancel] · Escape · 제출 중 하나로 닫는다 | 여는 동안과 닫은 뒤 모두 화면 주소가 모달을 열기 전과 같고 방문 기록 수가 늘지 않는다 | [답변 Q22] |
| AC44 | R18 | 마켓을 찾아 [Submit for approval]이 활성인 상태, `seq.req` = n | [Submit for approval]을 빠르게 두 번 누른다 | 요청이 한 건만 생기고 `seq.req`는 n+1이다. 감사 기록도 한 건만 생긴다 | [답변 Q22] |

### 4.1 예시

예시 데이터 `web/data/sample.js`의 초기값, 현재 역할 `ops` 기준이다.

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | "0x9a0b…cc12" 입력 후 [Read from chain] | MKT-0909를 찾는다. 입력 칸 "0x9a0b…cc12". 조건 표 값(위에서부터): "USDC · ACRED", "55% · 4.2%", "Chainlink NAV", "2027-09-09 00:00 UTC · unpaid debt can be liquidated in full, regardless of LTV", "DAP Enter Gate 01 · DAP Liquidator Gate 01". [Submit for approval] 활성, "Read from chain first" 없음 | AC7, AC13, AC15, AC16, AC18, AC40 |
| EX2 | "0x4e2c…71b0" 입력 후 [Read from chain] | MKT-0612를 찾는다. 조건 표 값(위에서부터): "USDC · ACRED", "50% · 4.2%", "Chainlink NAV", "2027-06-12 00:00 UTC · unpaid debt can be liquidated in full, regardless of LTV", "0x4f4f…0a0a (not registered) · DAP Liquidator Gate 01". [Submit for approval] 활성 | AC15, AC16, AC18 |
| EX3 | "  0X9A0B…CC12  " 입력 후 [Read from chain] | 앞뒤 공백을 지우고 대소문자를 무시하면 "0x9a0b…cc12"와 같으므로 MKT-0909를 찾고 입력 칸이 "0x9a0b…cc12"로 바뀐다 | AC7, AC13 |
| EX4 | "0x9a0bffff" / "0x9a0b" 입력 후 [Read from chain] | 앞 6자만 같고 전체가 "0x9a0b…cc12"와 다르므로 찾지 못한다. 오류 배너, 조건 표 없음, [Submit for approval] 비활성, 입력 칸은 입력값 그대로 | AC7, AC10 |
| EX5 | "0x2b7a…41c9"(MKT-1031, Active) 입력 후 [Read from chain] | 오류 배너 "No unregistered market with this ID.", 조건 표 없음, [Submit for approval] 비활성 | AC9, AC10 |
| EX6 | 빈 입력 후 [Read from chain] | 오류 배너, 조건 표 없음, [Submit for approval] 비활성, 입력 칸 "" | AC10 |
| EX7 | "0x9a0" 입력 후 [Read from chain] | 전체가 "0x9a0b…cc12"와 다르므로 오류 배너, [Submit for approval] 비활성 | AC7, AC10 |
| EX8 | EX1 뒤 "0x1111" 입력 후 [Read from chain] | 조건 표가 사라지고 오류 배너, [Submit for approval] 비활성, 입력 칸 "0x1111" | AC11 |
| EX9 | EX1 뒤 [Submit for approval] | 요청 { `id`: "REQ-L-0013", `type`: "mkt_register", `target`: "MKT-0909", `summary`: "ACRED · 2027-09-09 · LLTV 55%", `payload`: { `id`: "MKT-0909" }, `by`: "ops", `status`: "In Review" }가 요청 목록 첫 행. `seq.req` = 14. 토스트 "REQ-L-0013 created — waiting in Approvals › Lending". 모달 닫힘. 요청 목록 2건 | AC19, AC21 |
| EX10 | EX9 뒤 감사 기록과 마켓 상태 | 감사 기록 1건: `who` "Ops Lee", `role` "Ops · requester", `action` "Request created · Market registration", `target` "MKT-0909", `reason` "ACRED · 2027-09-09 · LLTV 55%". MKT-0909 상태 "Pending", MKT-0612 상태 "Unregistered". `txs` 5건 그대로 | AC20, AC22, AC24 |
| EX11 | EX2 뒤 [Submit for approval] | 요청 `id` "REQ-L-0013", `target` "MKT-0612", `summary` "ACRED · 2027-06-12 · LLTV 50%", `payload` { `id`: "MKT-0612" } | AC19 |
| EX12 | EX1 뒤 [Cancel] | 요청 목록 1건(REQ-L-0012) 그대로, 감사 기록 0건, `seq.req` 13, MKT-0909 상태 "Unregistered" | AC25 |
| EX13 | EX9 뒤 Markets 탭 목록(필터 초기값) | 목록 행 수가 6에서 7로 늘고, MKT-0909(0x9a0b…cc12) 행이 나타나 Status 칸이 "Pending"이다. MKT-0612 행은 없다 | AC28 |
| EX14 | "0x9a0b...cc12"(줄임표 "…" 대신 마침표 세 개) 입력 후 [Read from chain] | 문자열이 "0x9a0b…cc12"와 다르므로 찾지 못한다. 오류 배너, [Submit for approval] 비활성 | AC7, AC10 |
| EX15 | EX1 뒤 입력 칸 끝에 "x"를 넣는다 | 조건 표가 바로 사라지고 [Submit for approval] 비활성, 입력 칸 "0x9a0b…cc12x" | AC29 |
| EX16 | 역할 `appr`로 EX1 뒤 [Submit for approval] | 요청 `id` "REQ-L-0013", `by` "appr". 감사 기록 `who` "Sara Kim", `role` "Approver" | AC30 |
| EX17 | EX9 뒤(MKT-0909 Pending) 모달을 다시 열어 "0x9a0b…cc12" 입력 후 [Read from chain], [Submit for approval] | MKT-0909를 찾고 [Submit for approval] 활성. 제출하면 요청 3건, 순서 REQ-L-0014, REQ-L-0013, REQ-L-0012. REQ-L-0014의 `target` "MKT-0909", `summary` "ACRED · 2027-09-09 · LLTV 55%". `seq.req` 15. 감사 기록 2건. MKT-0909 상태 "Pending" | AC31 |
| EX18 | 모달을 막 연다 | 입력 칸 "", 포커스는 입력 칸 `mid`, 입력 칸 도움말 없음, 배너 "Markets are created on-chain by the Market Risk Manager (STK). Enter the Market ID they sent. There is no automatic detection.", [Submit for approval] 비활성이고 바로 왼쪽에 "Read from chain first" | AC3, AC4, AC5, AC35, AC40 |
| EX19 | EX4의 "0x9a0b" 입력 실패 뒤 입력 칸 끝에 "c"를 넣는다 | 오류 배너가 바로 사라지고 조건 표 없음, [Submit for approval] 비활성, 바로 왼쪽에 "Read from chain first", 입력 칸 "0x9a0bc" | AC39, AC40 |
| EX20 | Gates 탭에서 [+ Register market]을 눌러 EX1, EX9와 같이 제출 | 요청 `id` "REQ-L-0013", `target` "MKT-0909". 모달이 닫힌 뒤 Gates 탭이 선택된 그대로이고, 포커스는 Gates 탭의 [+ Register market] | AC41 |
| EX21 | Markets 탭 Market ID 필터에 "0x2b7a"를 넣은 상태에서 EX1, EX9와 같이 제출 | 다시 그린 목록의 Market ID 필터 값 "0x2b7a" 그대로, MKT-0909 행 없음. MKT-0909 상태는 "Pending" | AC42, AC22 |
| EX22 | EX1 뒤 [Submit for approval]을 빠르게 두 번 누름 | 요청 목록 2건(REQ-L-0013, REQ-L-0012), `seq.req` 14, 감사 기록 1건 | AC44 |

## 5. 인터페이스·데이터 변경

- 새 API, DB 필드, 이벤트는 없다. 체인 읽기는 예시 데이터 `markets`, `gates` 조회로 대신한다(공통 문서 7장).
- 만드는 승인 요청(공통 문서 6장 형식)

| 필드 | 값 |
|---|---|
| `type` | "mkt_register" |
| `target` | 마켓 `id` |
| `summary` | `col` + " · " + `mat` + " · LLTV " + `lltv` + "%" |
| `payload` | { `id`: 마켓 `id` } |
| `by` | 현재 역할 키 |
| `status` | "In Review" |

- `id`, `at`, 감사 기록, 토스트는 공통 문서 8장 `newReq`를 따른다. 요청 목록 화면(APR-001)과 승인 반영(APR-002)은 `payload.id`로 마켓을 찾는다.
- 대출 토큰 "USDC"와 만기 처리 규칙 문구 "unpaid debt can be liquidated in full, regardless of LTV"는 모든 마켓 공통 상수로 `web/data/`에 둔다. 화면 코드에 직접 적지 않는다(Q9).
- 조건 표의 Oracle 값은 `collat`을 읽기만 한다(`a`가 마켓 `col`과 같은 담보의 `oracle`, Q2).
- 요청 목록, 감사 기록, `seq.req`는 메모리에만 둔다. 새로 고침하면 예시 데이터 초기값이다(Q13).
- 화면 컨트롤 id: Market ID 입력 칸은 `mid`. 그 밖의 요소([Read from chain], [Cancel], [Submit for approval], [✕] 등)의 id는 구현자가 정하고 dev-notes에 적는다. 검증은 구현에 맞춘다(Q14).

### 5.1 입력 계약

- 보장하는 곳: 이 기능이 처리한다. Market ID 입력은 어떤 문자열이든 받아 앞뒤 공백을 지운 뒤 AC7 규칙(전체 문자열 일치, 대소문자 무시)으로 대조하고, 맞는 Unregistered 마켓이 없으면 예외 없이 AC10 표시를 한다. 예시 데이터(`markets`, `gates`, `collat`, `requests`, `seq`)는 공통 문서 7장 형식을 따른다고 본다.
- 실제로 들어올 수 있는 형식 이탈
  - 빈 입력, 공백만 있는 입력, `addr`의 앞부분만 같은 입력, 줄임표 "…" 대신 다른 글자를 쓴 입력: 찾지 못한 것으로 처리한다(EX4, EX6, EX7, EX14)
  - 마켓의 `col`과 같은 담보가 `collat`에 없음: Oracle 값을 "—"로 보인다(AC15)
  - 마켓에 `eg`나 `lg`가 없음: 기본 게이트 주소를 쓴다(AC16)
  - 게이트 주소가 `gates`에 없음: 주소 + " (not registered)"로 보인다(AC16, EX2)

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 |
|---|---|
| 입력이 대소문자나 앞뒤 공백만 다름 | 같은 마켓을 찾는다(AC7, EX3) |
| 입력 ID가 Active 마켓의 것 | 찾지 못한 것으로 처리한다(AC9, EX5) |
| 입력이 마켓 `addr`의 앞부분만 같음 | 찾지 못한 것으로 처리한다(AC7, EX4) [답변 Q8] |
| `addr`가 같은(대소문자 무시) Unregistered 마켓이 여럿 | 목록 순서의 첫 마켓을 쓴다(AC8) [기획] 프로토타입 `S.markets.find` |
| 마켓의 Enter 게이트가 등록되지 않은 주소 | 1단계에서는 주소 + " (not registered)"를 보이고 제출을 막지 않는다(AC16, AC18). 승인자가 승인 확인 항목으로 확인한다 |
| 찾은 뒤 입력 칸만 고치고 다시 읽지 않고 제출 | 입력을 고치는 즉시 읽은 결과가 지워지고 제출이 비활성이 되어 제출할 수 없다(AC29, EX15) [답변 Q7]. 읽기 실패 뒤 입력을 고치면 오류 배너도 바로 지운다(AC39, EX19) [답변 Q17] |
| 이미 In Review인 `mkt_register` 요청이 있는 마켓(Pending)을 다시 제출, 또는 두 사용자가 같은 마켓을 동시에 제출 | 막지 않고 요청을 하나 더 만든다. 동시 제출도 같다. 확인은 승인자가 한다(AC31, EX17) [답변 Q6] |
| 이전 등록 요청이 In Review가 아니게 된 Unregistered 마켓 | 다시 찾고 다시 제출할 수 있다(AC23, AC7) |
| 모달을 열거나 제출할 권한이 없는 역할 | 모든 Admin 역할(`ops`, `appr`, `co`)에 허용한다(AC30, EX16) [답변 Q5] |
| `appr`가 올린 `mkt_register` 요청(승인 역할도 `appr`) | 막지 않고 요청을 만든다(AC30, EX16). 그 요청은 APR-002 규칙대로 그 역할로는 승인할 수 없어 In Review로 남는다. 1단계 데모 범위에서 받아들이며 APR-002 규칙은 바꾸지 않는다 [답변 Q16] |
| 체인 조회 실패 | 이 레포에서는 체인 읽기가 예시 데이터 조회라 외부 호출 실패가 없다(공통 문서 7장). 실제 체인 연동은 범위 밖이다 |
| 읽기 전 [Submit for approval] | 비활성이라 요청이 생기지 않는다(AC6). `disabled` 속성이라 Tab 포커스가 가지 않고 눌리지 않는다(AC33) [답변 Q11]. 버튼 바로 왼쪽에 "Read from chain first"를 보인다(AC40) [답변 Q18] |
| [Submit for approval]을 빠르게 두 번 누름 | 첫 누름에서 모달을 닫아 요청은 한 건만 생기고 `seq.req`는 1만 는다(AC44, EX22) [답변 Q22] |
| 모달을 열고 닫음(화면 주소 · 방문 기록) | 화면 주소와 방문 기록이 바뀌지 않는다(AC43) [답변 Q22] |
| Gates 탭에서 모달을 열어 제출하거나 닫음 | Gates 탭을 그대로 다시 그리고 포커스는 Gates 탭의 [+ Register market]으로 돌린다(AC41, EX20) [답변 Q19] |
| 필터나 검색어가 걸린 Markets 탭에서 제출 | 필터와 검색어를 유지한 채 다시 그린다. 필터가 그 마켓을 거르면 그 행은 보이지 않는다(AC42, EX21) [답변 Q20] |
| Market ID 칸에서 Enter(IME 조합 중 Enter 포함), 모달에서 Escape, 바깥 클릭 | Enter(조합 중 포함)는 아무 동작 없음, Escape는 Cancel과 같음, 바깥 클릭은 닫지 않음(AC34, AC36) [답변 Q10] |
| 모달을 열 때 첫 포커스, [Read from chain] 뒤 포커스와 오류 배너 알림, 모달을 닫은 뒤 포커스 복귀 | 열 때 `mid`, Tab 포커스는 모달 안에 가둠, 읽은 뒤 [Read from chain]에 그대로, 오류 배너는 `role="alert"`, 닫은 뒤 [+ Register market](AC35, AC37) [답변 Q10], [답변 Q12] |
| 모달이 열린 채 새로 고침이나 화면 주소 변경, 새로 고침 뒤 만든 요청과 감사 기록 | 메모리에만 두어 새로 고침하면 초기값. 열린 모달은 새로 고침 · 화면 주소 변경 때 닫힌다(AC38) [답변 Q13] |
| 만기가 이미 지난 Unregistered 마켓을 찾음 | 막지 않는다. 찾고 제출할 수 있고 별도 배너가 없다. 승인자가 승인 확인 항목(Maturity 확인)으로 본다(AC32) [답변 Q15] |
| 모달을 닫음 | 요청과 데이터가 바뀌지 않고, 다시 열면 초기 상태다(AC25, AC26) |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 화면 설명 A는 "미등록 마켓 자동 감지 · 선택 목록 없음", 1단계 화면 배너는 "Markets are created on-chain by the Market Risk Manager (STK). Enter the Market ID they sent. There is no automatic detection."이다(공통 문서 9장은 "자동 감지 없음"). 동작(입력 ID를 미등록 마켓과 대조)은 같지만 표현이 반대다. 배너 문구를 1단계 화면 그대로 쓰는가? | 범위(그 요소가 1단계에 있는지)는 공통 문서 2장(1단계 화면에 없는 요소는 2단계)을 따른다. 1단계에 있는 요소의 동작·값이 본문과 프로토타입에서 다르면 본문을 따른다. (공통 결정 D1, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC4, EX18, 0장. 본문은 배너 문구를 정하지 않아 1단계 화면 문구를 쓴다) |
| Q2 | 화면 설명 B의 온체인 조건에는 "오라클"이 있으나 프로토타입 조건 표에는 오라클 행이 없다. 기획 문서의 본문 우선 규칙에 따라 오라클 행을 넣는 것으로 두었다(AC14). 행 이름, 값(예: 담보의 `collat.oracle` "Chainlink NAV"), 표 안의 위치는 무엇인가? 오라클 행을 넣지 않는다면 그렇게 답한다 — D1에서 정한 부분(넣는지(행 이름 및 값 및 위치는 남는다)): 범위(그 요소가 1단계에 있는지)는 공통 문서 2장(1단계 화면에 없는 요소는 2단계)을 따른다. 1단계에 있는 요소의 동작·값이 본문과 프로토타입에서 다르면 본문을 따른다. | 행 이름 "Oracle", 값은 담보의 `collat.oracle`(예: "Chainlink NAV", 담보가 없으면 "—")로 하고, 본문 순서에 맞춰 "LLTV · Liquidation incentive" 행과 "Maturity · At maturity" 행 사이에 둔다. (테스트 판단: Claude) (반영: AC14, AC15, EX1, EX2, 5장 Oracle, 5.1, 0장) |
| Q3 | 입력 칸 도움말 "Examples: 0x9a0b… passes · 0x4e2c… fails (not the DAP gate, Alert 2 52% ≥ LLTV 50%)"는 2단계 자동 검증 결과를 설명한다. 1단계에서는 0x4e2c…도 제출할 수 있다. 1단계에서 이 도움말을 그대로 보이는가, 바꾸는가(바꾼다면 문구), 없애는가? | (c) 2단계 검증 결과를 설명하는 도움말은 1단계에서 없앤다. (공통 결정 D38, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC3, EX18, 0장) |
| Q4 | 1단계 화면은 모달을 열 때 입력 칸에 "0x9a0b…cc12"가 미리 들어 있다(시뮬레이터 편의로 보임). 제품에서 초기값을 이 예시 ID로 두는가, 빈 칸으로 두는가? | (가) 빈 칸으로 연다. 데이터에 기본값이 있는 칸은 (다) 데이터 값을 넣는다(예: Min Deposit은 globals.minLend). (공통 결정 D22, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC5, EX18. Market ID는 데이터 기본값이 없어 빈 칸) |
| Q5 | 모달(및 [+ Register market])을 쓸 수 있는 역할은? 기획서 화면 MKT-M1의 역할은 `ops`다. `appr`, `co`가 열거나 제출할 수 있는가? 못 한다면 버튼을 숨기는가, 비활성으로 두는가? | (가) 모든 Admin 역할(ops, appr, co)에 허용한다(프로토타입). (공통 결정 D8, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R15, AC30, EX16, 2장, 6장 권한 행. `appr` 요청의 승인 역할은 Q16) |
| Q6 | 같은 마켓에 이미 In Review인 `mkt_register` 요청이 있을 때(상태 Pending) 다시 찾고 제출할 수 있는가? (현재 프로토타입: Unregistered이면 찾을 수 있고 요청이 하나 더 생긴다.) 막는다면 어떤 표시를 하는가? 동시 제출도 같은 규칙인가? | (a) 막지 않고 승인자가 확인한다(프로토타입). (공통 결정 D20, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R16, AC31, EX17, 2장, 6장 중복 제출 행) |
| Q7 | 마켓을 찾은 뒤 입력 칸 값만 고치고 [Read from chain]을 다시 누르지 않으면, 프로토타입은 이전에 찾은 마켓으로 제출된다. 입력을 고치면 읽은 결과를 지우고 제출을 비활성으로 하는가? | (나) 입력을 고치면 읽은 결과를 지우고 제출을 비활성으로 돌린다. (공통 결정 D51, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R14, AC29, EX15, 2장, 6장 입력 수정 행. 읽기 실패 뒤는 Q17) |
| Q8 | 대조 규칙 `AMATCH`는 앞 6자("0x" + 4자)만 비교해 "0x9a0bffff"도 MKT-0909와 맞는다. 줄인 표기의 예시 데이터에 맞춘 시뮬레이터 규칙으로 보인다. 이 스펙에서 앞 6자 비교를 그대로 구현하는가, 전체 ID 일치로 하는가? | (나) 전체 주소가 같아야 일치로 본다. 대소문자는 무시한다. 예시 데이터의 줄인 표기는 문자열 그대로 비교한다. (공통 결정 D54, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R2, AC7, AC9, EX3, EX4, EX7, EX14, 5.1, 6장 대조 행, 0장) |
| Q9 | 조건 표의 대출 토큰 "USDC"와 만기 처리 규칙 "unpaid debt can be liquidated in full, regardless of LTV"는 예시 데이터에 필드가 없어 프로토타입이 고정 문구로 쓴다. 레포 규칙("화면 코드에 데이터 값을 직접 적지 않는다")에 따라 `markets`에 필드를 추가하는가(필드 이름과 값), 고정 문구로 두는가? | 모든 마켓 공통 상수로 web/data/에 둔다. (공통 결정 D65, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC15, 5장 공통 상수) |
| Q10 | Market ID 칸에서 Enter를 누르면 무엇을 하는가? (a) [Read from chain] 실행, (b) 아무 동작 없음, (c) [Submit for approval] 제출. (a)라면 IME 조합 중(한글 입력 등)의 Enter는 무시하는가? | FND-001 공통 모달 부품을 따른다. Esc로 닫고(Cancel과 같은 결과) 바깥 클릭으로는 닫지 않는다. 열 때 첫 입력 칸(없으면 첫 버튼)에 포커스, Tab 포커스는 모달 안에 가두고, 닫으면 연 버튼으로 포커스를 돌린다. 입력 칸 Enter는 아무 동작 없음, IME 조합 중 Enter는 무시한다. (공통 결정 D5, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R12, AC34, AC35, AC36, 2장, 6장 키보드 행) |
| Q11 | 비활성 [Submit for approval]을 어떻게 막는가? (a) `disabled` 속성(Tab 포커스가 가지 않음), (b) `aria-disabled="true"` + 클릭 무시(포커스가 가고 비활성으로 읽힘). AC6, AC10, AC11의 판정 기준이 이 답에 따른다 | (가) disabled 속성. 비활성 이유가 있으면 옆에 짧은 글자(예: Pending)를 함께 보여 색만으로 구분하지 않는다. (공통 결정 D6, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC33, 6장 비활성 행. 비활성 이유 글자는 Q18) |
| Q12 | 포커스와 알림: 모달을 열 때 첫 포커스는 어디인가(Market ID 칸, [✕], FND-001 모달 틀 기본값)? [Read from chain] 뒤 포커스는 어디로 가는가(버튼에 남음, 성공 시 조건 표나 [Submit for approval], 실패 시 입력 칸)? 오류 배너를 보조기기에 알리는가(`role="alert"` 등)? 모달을 닫은 뒤 포커스는 어디로 돌아가는가(목록이 다시 그려진 뒤의 [+ Register market] 등)? — D5에서 정한 부분(포커스 부분(오류 배너 알림은 남는다)): FND-001 공통 모달 부품을 따른다. Esc로 닫고(Cancel과 같은 결과) 바깥 클릭으로는 닫지 않는다. 열 때 첫 입력 칸(없으면 첫 버튼)에 포커스, Tab 포커스는 모달 안에 가두고, 닫으면 연 버튼으로 포커스를 돌린다. 입력 칸 Enter는 아무 동작 없음, IME 조합 중 Enter는 무시한다. | 남은 부분: 오류 배너 "No unregistered market with this ID."에 `role="alert"`를 주어 보조기기에 알리고, [Read from chain]을 누른 뒤 포커스는 그 버튼에 그대로 둔다. (테스트 판단: Claude) (반영: R12, AC35, AC37, 6장 포커스 행) |
| Q13 | 새로 고침과 화면 이동: 만든 요청과 감사 기록이 새로 고침 뒤에도 남는가(메모리에만 둠, 브라우저 저장소에 둠, FND-001의 상태 관리를 따름)? 모달이 열린 채 새로 고침하거나 화면 주소가 바뀌면 모달은 닫히는가, 다시 열리는가? | (가) 메모리에만 둔다(새로 고침하면 예시 데이터 초기값). 열린 모달은 새로 고침·화면 주소 변경 때 닫는다. (공통 결정 D7, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R13, AC38, 2장, 5장, 6장 새로 고침 행) |
| Q14 | [Read from chain], [Cancel], [Submit for approval], [✕]에 고정 id를 주는가? 준다면 id 이름은 무엇인가? (현재 스펙은 입력 칸 `mid`만 정한다) | 스펙에 [추정]으로 적힌 id는 그대로 확정한다. 스펙에 없는 id는 구현자가 정하고 dev-notes에 적으며 검증은 구현에 맞춘다. (공통 결정 D32, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: 5장 화면 컨트롤 id) |
| Q15 | 만기(`mat`)가 이미 지난 Unregistered 마켓도 찾고 제출할 수 있는가? 현재 R5 · AC18대로면 제출할 수 있고 승인자가 확인 항목으로 본다. 막는다면 못 찾음으로 처리하는가, 별도 배너를 보이는가(문구)? | 막지 않는다. 만기가 지난 Unregistered 마켓도 찾고 제출할 수 있고, 승인자가 승인 확인 항목(Maturity 확인)으로 본다(프로토타입, D20과 같은 방식). (테스트 판단: Claude) (반영: R16, AC32, 2장, 6장 만기 행) |
| Q16 | (Q5 답변 반영 중 생김) Q5로 `appr`도 마켓 등록 요청을 올릴 수 있는데, `mkt_register`의 승인 역할도 `appr`(공통 문서 6장 표)이고 APR-002는 자기 요청을 승인할 수 없게 한다. `appr`가 올린 요청은 승인할 역할이 없다. 어떻게 하는가? 참고: EARN-003(Q23)은 세 역할 모두 올릴 수 있게 두고, `appr`가 올린 요청은 APR-002 규칙대로 In Review로 남는 것을 1단계 데모 범위에서 받아들이며 APR-002 규칙은 바꾸지 않기로 정했다. 같게 맞출지 답해 주셔도 된다. |  EARN-003 Q23과 같게 세 역할 모두 올릴 수 있게 둔다. `appr`가 올린 요청은 APR-002 규칙대로 그 역할로는 승인할 수 없고 In Review로 남는다(1단계 데모 범위에서 받아들인다). APR-002 규칙은 바꾸지 않는다. (테스트 판단: Claude) (반영: 6장 `appr` 요청 행, 0장) |
| Q17 | (Q7 답변 반영 중 생김) 읽기 실패 뒤 입력 칸을 고치면 오류 배너 "No unregistered market with this ID."도 바로 지우는가, 다음 [Read from chain]까지 남기는가? (제출은 어느 쪽이든 비활성이다.) 참고: EARN-003(Q21)은 바로 지우기로 정했다(Q5 · D51과 같은 규칙). 같게 맞출지 답해 주셔도 된다. |  EARN-003 Q21과 같게 바로 지운다. 입력을 고치면 읽기 결과와 오류 배너를 모두 지우고 제출은 비활성이다. (테스트 판단: Claude) (반영: R14, AC29, AC39, EX19, 6장 입력 수정 행) |
| Q18 | (Q11 답변 반영 중 생김) Q11 답은 "비활성 이유가 있으면 옆에 짧은 글자를 함께 보인다"이다. [Submit for approval]이 마켓을 찾지 못해 비활성인 경우(모달을 막 열었을 때, 대조 실패, AC29로 결과가 지워졌을 때) 이유 글자를 보이는가? 보인다면 문구와 위치는? 참고: EARN-003(Q19)은 읽기 결과가 없어 비활성이면 버튼 바로 왼쪽에 "Read from chain first"를 보이고 활성이면 보이지 않기로 정했다. 같게 맞출지 답해 주셔도 된다. |  EARN-003 Q19와 같게 보인다. 읽기 결과가 없어 비활성이면 [Submit for approval] 바로 왼쪽에 "Read from chain first"를 보이고, 활성이면 보이지 않는다. (테스트 판단: Claude) (반영: R5, AC33, AC40, EX1, EX18, EX19, 6장 비활성 행) |
| Q19 | (스펙 검토 4-4) [+ Register market]은 MKT-001 AC3에 따라 Gates 탭에도 보인다. Gates 탭에서도 모달을 여는가? 제출 뒤 어느 탭을 다시 그리고, 닫은 뒤 포커스는 어디로 가는가? | 두 탭 모두에서 같은 모달을 연다(프로토타입). 제출 뒤에는 연 탭을 그대로 다시 그리고, 닫은 뒤 포커스는 연 [+ Register market] 버튼으로 돌린다. (테스트 판단: Claude) (반영: R17, AC41, EX20, 2장, 6장 Gates 탭 행) |
| Q20 | (스펙 검토 4-5) R11은 제출 뒤 그 마켓이 목록에 Pending으로 보인다고 하지만 MKT-001 필터는 유지된다. 필터가 그 마켓을 거르면? | 공통 결정 D53과 같게 필터와 검색어를 유지한 채 다시 그린다. R11·AC28의 "목록에 보인다"는 필터가 그 마켓을 거르지 않을 때(초기 필터)로 읽는다. 필터가 거르면 보이지 않아도 된다. (테스트 판단: Claude) (반영: R11, AC42, EX21, 6장 필터 행) |
| Q21 | (스펙 검토 5-1) MKT-001 R2·AC2와 그 테스트는 [+ Register market]이 아무 일도 하지 않는다고 단언한다. 이 스펙은 같은 버튼으로 모달을 연다. 기존 테스트는? | EARN-003 Q24와 같게 이 스펙이 MKT-001 AC2의 "아직 만들지 않은 동작"을 채운다. 버튼이 이 모달을 열도록 바꾸고, MKT-001 테스트 가운데 "아무 일도 없다"를 확인하는 단언만 이 동작에 맞게 고친다. (테스트 판단: Claude) (반영: 2장, 0장) |
| Q22 | (스펙 검토 4-7, 4-8) (1) 모달을 열고 닫을 때 화면 주소와 방문 기록이 바뀌는가? (2) [Submit for approval]을 빠르게 두 번 누르면 요청이 몇 건 생기는가? | (1) EARN-003 AC45와 같게 바뀌지 않는다. (2) 공통 결정 D13과 같게 첫 누름에서 모달을 닫아 요청은 한 건만 생기고 `seq.req`는 1만 늘어난다. (테스트 판단: Claude) (반영: R18, AC43, AC44, EX22, 6장 두 번 누름 · 주소 행) |
