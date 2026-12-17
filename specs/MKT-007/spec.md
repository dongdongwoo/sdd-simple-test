# MKT-007: Markets › Market Detail — Overview · History

- 상태: 승인
- 기획 문서: docs/planning/mkt-market-detail.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 14개, AC 42개, 예시 27행, 미결 질문 24개(답이 빈 것 없음)
- 추정 항목: 5장 연결 표 `grade` 값 철자(Grade 이름 그대로), 5장 추가 필드 · 상수 이름(`lossFactor`, `LOAN_TOKEN`, `AT_MATURITY`)
- 사람 답변 점검: 없음
- 답을 기다리는 항목: 없음
- 분할 제안(AC 40개 초과, 스펙은 나누지 않음)
  - 머리: 제목 · 배지 · 아래 줄, 토글 버튼 표시와 비활성 이유, 배너, not found(AC3, AC5~AC17, AC30의 머리 · 배너 부분, AC32, AC34, AC35, AC37, AC40)
  - Overview: On-chain terms, Borrowing 카드(포지션 수 · 차입액 · Grade 분포 · 오라클 배지 · Loss factor), Borrow 연결과 비활성 이유(AC20~AC23, AC25~AC28, AC33, AC36, AC38, AC41, AC42)
  - 탭과 History: 탭 값 처리와 전환, History 표(AC1, AC2, AC4, AC18, AC19, AC24, AC29, AC31, AC39)
- 기획 문서 안에서 서로 다른 곳(모두 답변으로 정해졌다)
  - 화면 설명 "Grade 분포 → Borrow 마켓 필터"와 프로토타입(Grade 배지에 연결 없음, [Open in Borrow]만 Grade All로 연다): 본문대로 Grade 배지를 연결로 두고 누른 Grade로 거른다. [Open in Borrow]도 남긴다(R14, AC33, Q5).
  - 상태 배지 색조: 이 화면 프로토타입(모두 `ok`)과 Market List 프로토타입(Active `ok`, Pending `warn`, 그 밖 `neu`): Market List에 맞췄다(AC32, Q12).
  - 토글 버튼을 보이는 마켓 상태: 이 화면 프로토타입(모든 상태)과 Market List 프로토타입(Active만): 모든 상태에 보이되 Active가 아니면 비활성(R5, AC35, Q14).
  - 공통 문서 9장 "오라클 지연 시 마지막 Grade 유지"와 공통 `gradeOf`(현재 가격): 현재 저장 가격으로 계산하고 오라클 배지를 함께 보인다(AC38, Q7).
  - 화면 설명 History "등록 신청 · 등록 · 노출 · 차단 이력"과 프로토타입의 고정 등록 2행: 감사 기록만 쓰고 고정 2행은 두지 않는다(AC29, Q4).
  - 마켓 데이터 `borrowed`와 프로토타입 Borrowed(포지션 `debt` 합계): 프로토타입대로 `debt` 합계(AC23, Q6).
  - 1단계 플로우 지도 목록에 이 화면이 없음: 1단계에 포함한다(Q2).
- 범위에서 뺀 것
  - Maturity 탭: 2단계(공통 문서 2장, 기획 문서 "이번 범위에서 빼는 것")
  - LP Supply 탭: 기획 문서 "이번 범위에서 빼는 것"
  - 토글 버튼을 눌렀을 때의 조작(사유 입력, 즉시 반영, 승인 요청)과 그 뒤 화면 갱신: MKT-002가 맡는다. MKT-002는 이 스펙을 선행 스펙으로 두므로, 이 스펙은 버튼의 표시와 자리만 정한다
  - 화면 틀, 메뉴, 화면 주소 형식, 페이지 머리 부품, 배지 부품, 위치 표시(Home / Markets / …): FND-001이 맡는다
  - Market List 행에서 이 화면으로 오는 연결: MKT-001이 맡는다
  - Borrow 포지션 목록 화면과 필터 동작: BRW-001이 맡는다

## 1. 목적

운영자가 Market List에서 마켓 하나를 열어 온체인 조건, 차입 현황, 등록 · 노출 · 차단 이력을 읽기 전용으로 확인하게 한다.

## 2. 범위

### 포함

- 화면 주소 `market`(마켓 ID, 탭)로 여는 Market Detail 화면
- 머리: [← Markets], 마켓 이름, 상태 배지, Exposed · Hidden 배지, New borrow blocked 배지, 주소 · 대출 토큰 · LLTV · 만기(D-day) 줄
- 머리의 토글 버튼 2개의 글자와 비활성 표시, 승인 대기 배너
- 탭 2개: Overview, History와 탭을 눌러 전환하기
- Overview: On-chain terms 카드, Borrowing 카드, Grade 배지와 [Open in Borrow]에서 Borrow 포지션 목록으로 가는 연결
- History: 마켓 이력 표

### 제외

- Maturity 탭(2단계), LP Supply 탭
- 토글 버튼을 눌렀을 때의 조작과 그 뒤 화면 갱신(MKT-002)
- 화면 틀, 페이지 머리 부품, 배지 부품, 화면 주소 형식, 위치 표시(FND-001)
- Borrow 포지션 목록의 필터 동작(BRW-001)
- 백엔드 연동과 실제 체인 조회(공통 문서 7장)

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | 화면 주소 `market`에 마켓 ID와 탭을 받아 해당 마켓의 상세 화면을 그린다. 탭 기본값은 Overview다. 머리 왼쪽 위의 [← Markets]는 Market List(Markets 탭)로 이동한다. 마켓 ID가 데이터에 없으면 FND-001의 not found 안내를 보인다 | [기획] 프로토타입 `vMarket` (`UI.route.tab||"Overview"`, `["Markets","go('markets')"]`), 공통 문서 3장 route `market`, [답변 Q10] |
| R2 | 머리 제목은 마켓 이름 `담보 · 만기일`이다. 제목 옆에 상태 배지, 노출 배지(Exposed 또는 Hidden), 신규 차입 차단 배지(차단일 때만 New borrow blocked)를 보인다 | [기획] 이번 범위 "머리", 프로토타입 `ph(mname(m),…,[B(mStatus(m)…),B(m.exposed?…),m.blocked?…])` |
| R3 | 상태 배지 값은 공통 판정 `mStatus`를 따른다 | [기획] 공통 문서 8장 "마켓 상태 표시" |
| R4 | 제목 아래 줄에 `주소 · USDC · LLTV n% · matures 만기일 (D-day)`를 보인다. D-day는 기준 시각(`today`)으로 공통 함수 `dday`, `ddl`의 규칙을 따른다 | [기획] 1단계 화면 머리 줄, 공통 문서 8장 `dday` `ddl` |
| R5 | 머리에 토글 버튼 2개를 마켓 상태와 관계없이 보인다. 글자는 현재 상태의 반대 조작이다. 표시 상태(`mStatus`)가 Active가 아니거나 이 마켓을 대상으로 승인 대기 요청이 있으면 두 버튼을 비활성으로 보인다. 이 스펙은 버튼의 표시와 자리만 정하고, 누른 뒤의 조작과 화면 갱신은 MKT-002가 정한다 | [기획] 이번 범위 "토글 버튼 조작(MKT-002) … 버튼 표시만", 프로토타입 `acts`, 공통 문서 3장 MKT-002 선행 스펙, [답변 Q14] |
| R6 | 이 마켓을 대상으로 승인 대기 요청이 있으면 탭 위에 경고 배너 `Pending 요청 ID · 요약`을 보인다 | [기획] 프로토타입 `vMarket` `(pd?`<div class="banner warn">Pending …`)` |
| R7 | 탭은 Overview, History 두 개만 보인다. Maturity, LP Supply 탭은 보이지 않고, 탭 값이 Maturity나 LP Supply로 들어오면 Overview를 보인다 | [기획] 이번 범위, 1단계 화면 `<tabs>`, 프로토타입 `if(tab==="LP Supply"||(UI.phase==="p1"&&tab==="Maturity"))tab="Overview"` |
| R8 | Overview의 On-chain terms 카드에 대출 토큰, 담보, LLTV, 청산 인센티브, 오라클, 만기, 만기 처리 규칙, Enter 게이트, Liquidator 게이트를 읽기 전용으로 보인다 | [기획] 화면 설명 A "온체인 조건(읽기 전용)", 프로토타입 On-chain terms 카드 |
| R9 | Overview의 Borrowing 카드에 이 마켓의 활성 포지션 수와 차입 총액을 보인다 | [기획] 화면 설명 A "포지션 수 · 차입 총액", 프로토타입 `act` |
| R10 | Borrowing 카드에 활성 포지션의 Grade 분포(Safe, Normal, Caution, Liquidatable 건수)를 Grade별 배지로 보인다. Grade는 오라클 지연 · 정지 여부와 관계없이 현재 저장 가격으로 계산하고, 오라클 이상이 있으면 오라클 배지를 함께 보인다 | [기획] 화면 설명 A "Grade 분포", 프로토타입 `["Safe","Normal","Caution","Liquidatable"].map(…)`, 공통 문서 8장 Grade, [답변 Q7] |
| R11 | Borrowing 카드에 Loss factor 행을 보인다. 값은 `web/data/`의 마켓 데이터에 둔 loss factor(퍼센트 숫자, 없으면 0)를 소수 2자리와 `%`로 보인다 | [기획] 화면 설명 A "loss factor", 1단계 화면 "Loss factor 0.00%", [답변 Q3] |
| R12 | Borrowing 카드의 [Open in Borrow]는 Borrow 포지션 목록을 이 마켓으로 거른 상태로 연다. History 탭은 이 마켓을 대상으로 한 감사 기록만 표로 보인다(프로토타입의 고정 등록 이력 2행은 두지 않는다) | [기획] 화면 설명 A "→ Borrow 마켓 필터", B "등록 신청 · 등록 · 노출 · 차단 이력", 프로토타입 `Open in Borrow`, `if(tab==="History")`, [답변 Q4] |
| R13 | 탭 줄의 Overview, History를 누르면 그 탭을 선택 상태로 하고 그 탭 내용으로 바꿔 그린다 | [기획] 프로토타입 `mdTab(t){UI.route.tab=t;render()}`, `tabsH(…,"mdTab",…)` |
| R14 | Borrowing 카드의 Grade 배지 각각은 Borrow 포지션 목록을 이 마켓과 누른 Grade로 거른 상태로 여는 연결이다. 건수가 0인 배지도 연결이다 | [기획] 화면 설명 A "Grade 분포 → Borrow 마켓 필터", 이번 범위 "셋이 서로 다르면 기획서 본문(화면 설명)을 우선", [답변 Q5] |

## 4. 수용 기준 (AC)

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | 데이터에 있는 마켓 ID, 탭 값 없음 | 화면 주소 `market`으로 연다 | 그 마켓의 머리와 Overview 탭 내용이 그려지고 Overview 탭이 선택 상태다 | [기획] 프로토타입 `UI.route.tab||"Overview"` |
| AC2 | R1 | 탭 값 History | 화면 주소 `market`으로 연다 | History 탭이 선택 상태이고 History 표가 그려진다. On-chain terms, Borrowing 카드는 없다 | [기획] 프로토타입 `if(tab==="History")` |
| AC3 | R1 | Market Detail 화면 | [← Markets]를 누른다 | Market List 화면의 Markets 탭으로 이동한다 | [기획] 프로토타입 `["Markets","go('markets')"]` |
| AC4 | R1 | 탭 값이 Overview, History, Maturity, LP Supply 어느 것도 아니다 | 화면 주소 `market`으로 연다 | 첫 탭인 Overview를 선택 상태로 보이고 Overview 내용을 그린다. 화면 주소의 탭 값을 `Overview`로 고치되 브라우저 이력 항목을 새로 만들지 않는다(replace). 탭 값은 대소문자를 구분한다(`history`는 정해진 값이 아니다) | [기획] 프로토타입 `vMarket` 탭 보정 구절(LP Supply, Maturity만 Overview로 바꾼다), [답변 Q11] |
| AC5 | R2 | 마켓 하나 | 머리를 그린다 | 제목이 `col · mat` 형식이다 | [기획] 공통 문서 8장 `mname` |
| AC6 | R2 | `exposed`가 참 | 머리를 그린다 | 노출 배지 글자가 `Exposed`이고 성공 색조다 | [기획] 프로토타입 `B(m.exposed?"Exposed":"Hidden",m.exposed?"ok":"neu")` |
| AC7 | R2 | `exposed`가 거짓 | 머리를 그린다 | 노출 배지 글자가 `Hidden`이고 중립 색조다 | [기획] 프로토타입 같은 구절 |
| AC8 | R2 | `blocked`가 참 | 머리를 그린다 | `New borrow blocked` 배지가 경고 색조로 보인다. `blocked`가 거짓이면 이 배지가 없다 | [기획] 프로토타입 `m.blocked?B("New borrow blocked","warn"):""` |
| AC9 | R3 | `status`가 Unregistered이고 `requests`에 유형 `mkt_register`, `payload.id`가 이 마켓 ID, 상태 In Review인 요청이 있다 | 머리를 그린다 | 상태 배지 글자가 `Pending`이다 | [기획] 공통 문서 8장 `mStatus` |
| AC10 | R3 | `status`가 Active이고 기준 시각(`today`)이 만기일(`mat`) 00:00 UTC 이상이다(만기일 당일 포함) | 머리를 그린다 | 상태 배지 글자가 `Matured`다 | [기획] 공통 문서 8장 `mStatus`, [답변 Q20] |
| AC11 | R3 | AC9, AC10에 해당하지 않는다 | 머리를 그린다 | 상태 배지 글자가 `status` 값 그대로다 | [기획] 공통 문서 8장 `mStatus` |
| AC12 | R4 | 마켓 하나 | 머리를 그린다 | 제목 아래 줄이 `addr · USDC · LLTV lltv% · matures mat (ddl(mat))`이다. `USDC`는 `web/data/`의 모든 마켓 공통 대출 토큰 상수 값이다. `ddl`은 `dday`가 0 이상이면 `D-n`, 음수면 `D+n`이고 `dday`는 만기일(`mat`, UTC 날짜)에서 `today`의 UTC 날짜를 뺀 일수다(만기일 당일 `D-0`) | [기획] 1단계 화면 머리 줄, 공통 문서 8장 `dday` `ddl`, [답변 Q20], [답변 Q8] |
| AC13 | R5 | `exposed`가 참 / 거짓 | 머리를 그린다 | 첫 버튼 글자가 각각 `Exposed OFF` / `Exposed ON`이다 | [기획] 프로토타입 `m.exposed?"Exposed OFF":"Exposed ON"` |
| AC14 | R5 | `blocked`가 참 / 거짓 | 머리를 그린다 | 둘째 버튼 글자가 각각 `New Borrow Blocked OFF` / `New Borrow Blocked ON`이다 | [기획] 프로토타입 `m.blocked?…` |
| AC15 | R5 | `requests`에 상태 In Review이고 `target`이 이 마켓 ID인 요청이 있다 | 머리를 그린다 | 두 토글 버튼이 모두 비활성(`disabled`)이다. 그런 요청이 없고 표시 상태가 Active이면 두 버튼 모두 활성이다(Active가 아니면 AC35) | [기획] 프로토타입 `${pd?"disabled":""}`, 공통 문서 8장 `pendingFor`, [답변 Q14] |
| AC16 | R5 | 활성 토글 버튼 | 버튼을 누른다 | 이 스펙의 구현은 데이터(`markets`, `requests`, `audit`)를 바꾸지 않는다. 누른 뒤의 조작(Exposed 또는 New Borrow Blocked)과 화면 갱신은 MKT-002가 정한다 | [기획] 이번 범위 "이 스펙은 버튼 표시만 정한다", 공통 문서 3장 "스펙 사이의 경계"와 MKT-002 선행 스펙 |
| AC17 | R6 | AC15의 승인 대기 요청이 있다 | 화면을 그린다 | 머리와 탭 사이에 경고 배너 `Pending {요청 id} · {요청 summary}`가 보인다. 그런 요청이 2건 이상이면 `requests` 목록 순서의 첫 건 하나만 배너에 보인다. 요청이 없으면 배너가 없다 | [기획] 프로토타입 `banner warn`, [답변 Q17] |
| AC18 | R7 | 어떤 탭이든 | 화면을 그린다 | 탭 줄에 `Overview`, `History` 두 탭만 이 순서로 있다 | [기획] 1단계 화면 `<tabs>` |
| AC19 | R7 | 탭 값 Maturity 또는 LP Supply | 화면 주소 `market`으로 연다 | Overview 탭을 선택 상태로 보이고 Overview 내용을 그린다. 화면 주소의 탭 값을 `Overview`로 고치되 브라우저 이력 항목을 새로 만들지 않는다(replace) | [기획] 프로토타입 탭 보정 구절, 주소 고침은 [답변 Q11] |
| AC20 | R8 | 마켓 하나 | Overview를 그린다 | On-chain terms 카드에 다음 라벨과 값이 이 순서로 있다: `Loan token` USDC, `Collateral` `col`, `LLTV` `lltv%`, `Liquidation incentive` `inc%`, `Oracle` 담보 목록(`collat`)에서 `a`가 `col`인 항목의 `oracle`, `Maturity` `mat 00:00 UTC`, `At maturity` `Unpaid debt can be liquidated in full`, `Enter gate`, `Liquidator gate`. `Loan token`과 `At maturity` 값은 `web/data/`의 모든 마켓 공통 상수에서 읽는다. 카드에 입력 컨트롤이 없다 | [기획] 프로토타입 On-chain terms 카드, 화면 설명 "읽기 전용", 공통 상수는 [답변 Q8] |
| AC21 | R8 | 마켓의 `eg`(Enter) 또는 `lg`(Liquidator)가 없다 | Overview를 그린다 | 각각 기본 게이트 주소 `DEF_EG`, `DEF_LG`를 쓴다 | [기획] 공통 문서 8장 `mEG` `mLG` |
| AC22 | R8 | 게이트 주소 하나 | Overview를 그린다 | 게이트 값이 `{게이트 이름} · {주소}`다. 게이트 이름은 `gates`에서 `addr`가 같은 항목의 `name`이고, 없으면 `{주소} (not registered)`다 | [기획] 프로토타입 `gname(mEG(m))`, 공통 문서 8장 `gname` |
| AC23 | R9 | 마켓 하나 | Overview를 그린다 | `Active positions`는 `positions` 중 `mkt`가 이 마켓 ID, `status`가 Active, `debt`가 0보다 큰 포지션(이하 활성 포지션) 수다. `Borrowed`는 `USDC ` 뒤에 활성 포지션 `debt` 합계를 천 단위 구분, 소수 둘째 자리(`fmt`)로 붙인 값이다. 마켓 데이터의 `borrowed`는 쓰지 않는다(Market List 값과 다를 수 있다). 합계는 USDC 최소 단위(소수 6자리) 정수로 계산하고 반올림은 표시할 때 `fmt`(toLocaleString 반올림)로 한 번만 한다. 음수 0은 `0.00`으로 보인다 | [기획] 프로토타입 `act`, `fmt(act.reduce(…))`, [답변 Q6], [답변 Q19] |
| AC24 | R12 | 감사 기록에 이 마켓 ID를 `target`으로 한 기록이 여러 건 | History를 그린다 | 표 열은 `Time`, `Event`, `By`, `Detail`이고 각 행은 기록의 `at`, `action`, `who`, `reason`이다. 행 순서는 감사 기록 목록의 순서(최신이 앞)를 따른다. `target`이 다른 기록은 없다 | [기획] 프로토타입 `S.audit.filter(a=>a.target===m.id)`, 공통 문서 8장 `audit()`의 `S.audit.unshift` |
| AC25 | R10 | 활성 포지션이 있다 | Overview를 그린다 | `Grade` 행에 배지 4개가 `S n`, `N n`, `C n`, `L n` 순서로 있다. n은 활성 포지션 중 공통 Grade 판정이 각각 Safe, Normal, Caution, Liquidatable인 건수이고, 배지 색조는 `GT`를 따른다. 만기 경과는 기준 시각이 만기일 00:00 UTC 이상인 것이다(만기일 당일 포함). LTV 경계 비교(`≥ LLTV`, `≥ a1`, `> max`)는 비율을 곱셈으로 바꿔 정수끼리 비교한다(예: debt×100 ≥ 평가액×LLTV) | [기획] 프로토타입 Grade 행, 공통 문서 8장 Grade, `GT`, 만기 경과는 [답변 Q20], 정수 비교는 [답변 Q19] |
| AC26 | R9, R10 | 활성 포지션이 없다 | Overview를 그린다 | `Active positions` 0, `Borrowed` `USDC 0.00`, Grade 배지 `S 0` `N 0` `C 0` `L 0` | [기획] 프로토타입 `act` 계산 |
| AC27 | R11 | 마켓 하나 | Overview를 그린다 | Borrowing 카드 마지막 행 라벨이 `Loss factor`다. 값은 마켓 데이터의 loss factor(퍼센트 숫자)를 소수 2자리로 나타내고 `%`를 붙인 것이다. 마켓에 loss factor 값이 없으면 0으로 보아 `0.00%`다 | [기획] 1단계 화면 Borrowing 카드, [답변 Q3] |
| AC28 | R12 | Overview, 표시 상태가 Unregistered · Pending이 아니다 | [Open in Borrow]를 누른다 | Borrow 포지션 목록 화면(route `borrow`)으로 이동을 요청하고, 화면 주소에 매개변수 `market`=이 마켓 `id`를 붙인다. `grade` 매개변수는 붙이지 않는다(Grade 필터 All). 이 스펙은 이동 요청과 주소 매개변수까지만 판정하고, 필터 초기값 적용은 BRW-001에서 판정한다. Borrow 화면이 아직 없으면 FND-001의 `Not built yet.` 자리가 보인다 | [기획] 프로토타입 `UI.f.b={q:'',inv:'',mk:mname(m),gr:'All',st:'All'};go('borrow')`, [답변 Q9] |
| AC29 | R12 | History 탭 | History를 그린다 | 표의 행은 AC24의 감사 기록 행뿐이다. 프로토타입의 고정 2행(`Registered · Exposed ON`, `Registration requested`)은 마켓 상태(Unregistered, Pending 포함)와 관계없이 없다. 이 마켓 대상 감사 기록이 없으면 FND-001 표 부품의 빈 표 표시 `No results`를 보인다 | [기획] 화면 설명 B, 프로토타입 고정 2행, [답변 Q4] |
| AC30 | R2, R6, R8, R12 | 감사 기록 `reason`, 승인 대기 요청 `summary`, 마켓 값에 `<`, `&`, `"` 같은 문자가 있다 | 화면을 그린다 | 문자가 HTML로 해석되지 않고 글자 그대로 보인다 | [코드] CLAUDE.md "화면 규칙" `esc()`, [기획] 프로토타입 배너 `esc(pd.summary)` |
| AC31 | R13 | Market Detail 화면, 선택되지 않은 탭(Overview 또는 History) | 그 탭을 누른다 | 누른 탭이 선택 상태가 되고, 본문이 그 탭 내용(AC1의 Overview 또는 AC2의 History)으로 바뀐다. 머리, 토글 버튼, 배너는 그대로다. 화면 주소의 탭 값을 누른 탭으로 바꾸되 브라우저 이력 항목을 새로 만들지 않고 현재 항목을 바꿔 쓴다(replace). 탭 줄과 선택 상태 표현(`aria-selected="true"`)은 FND-001 공통 탭 부품이 그리고, 이 스펙은 탭 이름 `Overview`, `History`만 넘긴다 | [기획] 프로토타입 `mdTab`, 주소 반영은 [답변 Q11], 탭 부품은 [답변 Q13] |
| AC32 | R3 | 상태 배지 값이 Active, Matured, Pending, Unregistered 중 하나다 | 머리를 그린다 | 상태 배지 색조는 Active `ok`, Pending `warn`, Matured · Unregistered `neu`다(Market List와 같다). 배지 글자로 상태를 함께 보인다 | [기획] 프로토타입 `B(mStatus(m),"ok")`, Market List 프로토타입, [답변 Q12] |
| AC33 | R14 | Overview, 표시 상태가 Unregistered · Pending이 아니다 | Grade 배지(`S n`, `N n`, `C n`, `L n`) 하나를 누른다 | Borrow 포지션 목록 화면(route `borrow`)으로 이동을 요청하고, 화면 주소에 매개변수 `market`=이 마켓 `id`와 `grade`=누른 배지의 Grade를 붙인다. 건수 n이 0인 배지도 같다. 이 스펙은 이동 요청과 주소 매개변수까지만 판정한다 | [기획] 화면 설명 A "Grade 분포 → Borrow 마켓 필터", 본문 우선 규칙, [답변 Q5], [답변 Q9] |
| AC34 | R1 | 화면 주소 `market`의 마켓 ID가 `markets`의 어떤 `id`와도 같지 않다 | 화면 주소 `market`으로 연다 | 상세 자리에 FND-001의 not found 안내 `Market {ID} not found`와 Market List로 돌아가는 버튼 `← Markets`를 보인다. 머리, 탭, 토글 버튼은 없다. `lp` 역할이면 이 안내보다 FND-001의 역할별 접근 규칙을 먼저 적용한다 | [답변 Q10], 안내 문구는 [코드] web/views/shell.ts `notFoundHtml`, web/lib/route.ts `SCREENS.market.detail` |
| AC35 | R5 | 표시 상태(`mStatus`)가 Active가 아니다(Matured, Pending, Unregistered) | 머리를 그린다 | 두 토글 버튼이 보이고 글자는 AC13, AC14대로이며, 둘 다 비활성(`disabled`)이다 | [답변 Q14] |
| AC36 | R12, R14 | 표시 상태가 Unregistered 또는 Pending이다 | Overview를 그린다 | [Open in Borrow] 버튼과 Grade 배지 4개의 연결이 보이되 비활성(`disabled`)이라 눌러도 이동하지 않는다. 표시 상태가 Active, Matured이면 활성이다 | [답변 Q15] |
| AC37 | R5, R12, R14 | 역할이 `ops`, `appr`, `co` 중 하나다 | 화면을 그린다 | 토글 버튼 2개, [Open in Borrow], Grade 배지 연결의 표시와 활성 · 비활성이 역할과 관계없이 같다(AC15, AC35, AC36의 규칙만 따른다) | [답변 Q16] |
| AC38 | R10 | 마켓 담보(`col`)의 오라클이 정지 또는 지연이다 | Overview를 그린다 | Grade 분포는 현재 저장 가격(`price`)으로 계산한 값이다(마지막 Grade를 보관하지 않는다). Borrowing 카드 `Grade` 행에 오라클 배지를 함께 보인다(On-chain terms의 `Oracle` 행에는 두지 않는다): `oraclePaused[col]`이 true면 `Paused`(색조 `bad`), Paused가 아니고 `oracleDelay[col]`이 true이며 장외 지연이 아니면 `Delayed`(색조 `warn`). 장외 지연은 담보의 `collat` 항목 `feed`가 `24/5`이고 `equityOpen`이 false인 경우이며, 이때 `Delayed` 배지를 붙이지 않는다(MKT-001 · BRW-001과 같은 판정). 그 밖에는 오라클 배지가 없다. 활성 포지션이 0건이어도 오라클 상태만 보고 같은 규칙으로 배지를 보인다 | [답변 Q7], [답변 Q21], 배지 글자와 색조, 장외 판정은 [코드] web/lib/markets.ts `mktOracleBadge` `delayCounted` |
| AC39 | R12 | History 탭, 이 마켓 대상 감사 기록이 수백 건 이상이다 | History를 그린다 | 모든 기록을 한 표에 그린다. 페이지 나눔이나 더 보기가 없다 | [답변 Q18] |
| AC40 | R5 | 두 토글 버튼이 비활성이다(AC15, AC35) | 머리를 그린다 | 두 토글 버튼 뒤에 비활성 이유 글자 하나만 보인다. 글자는 표시 상태가 Matured면 `Matured`, Unregistered면 `Unregistered`, Pending이면 `Pending`이고, 표시 상태가 Active이면서 이 마켓 대상 승인 대기 요청(AC15)이 있으면 `Pending`이다. 승인 대기 요청이 있으면서 표시 상태가 Matured 또는 Unregistered이면 상태 이름(`Matured` 또는 `Unregistered`)을 보인다. 두 토글 버튼이 활성이면 이유 글자가 없다 | [답변 Q22], [답변 Q24], FND-001 R25 |
| AC41 | R12, R14 | [Open in Borrow]와 Grade 배지 연결이 비활성이다(AC36) | Overview를 그린다 | [Open in Borrow] 옆에 비활성 이유 글자 하나가 보인다. 글자는 표시 상태가 Pending이면 `Pending`, Unregistered면 `Unregistered`다. Grade 배지마다 따로 이유 글자를 두지 않는다. [Open in Borrow]가 활성이면 이유 글자가 없다 | [답변 Q22], FND-001 R25 |
| AC42 | R10 | 활성 포지션의 평가액(`qty` × 담보 `price`)이 0이다(가격 0 또는 `qty` 0) | Overview를 그린다 | 그 포지션을 만기 경과 여부와 관계없이 Liquidatable로 센다(BRW-001 AC5와 같은 Grade) | [답변 Q23] |

### 4.1 예시

기준 시각은 `SAMPLE.today` = 2026-11-17T08:00:00Z, 데이터는 `web/data/sample.js` 초기값이다. 따로 적지 않은 입력은 초기값 그대로다.

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | MKT-1120, 탭 없음 | 제목 `ACRED · 2026-11-20`, 배지 `Active` `Exposed`, New borrow blocked 배지 없음, 아래 줄 `0x3c4d…77e0 · USDC · LLTV 55% · matures 2026-11-20 (D-3)`, 버튼 `Exposed OFF` `New Borrow Blocked ON` 둘 다 활성(이유 글자 없음), 배너 없음, Overview 선택 | AC1, AC5, AC6, AC8, AC12, AC13, AC14, AC15, AC17, AC40 |
| EX2 | MKT-1120 Overview | On-chain terms: Loan token `USDC`, Collateral `ACRED`, LLTV `55%`, Liquidation incentive `4.2%`, Oracle `Chainlink NAV`, Maturity `2026-11-20 00:00 UTC`, At maturity `Unpaid debt can be liquidated in full`, Enter gate `DAP Enter Gate 01 · 0xe61a…07c1`, Liquidator gate `DAP Liquidator Gate 01 · 0x1d0c…a4e2` | AC20, AC21, AC22 |
| EX3 | MKT-1120 Overview | Active positions `2`(POS-0061, POS-0066. POS-0070은 Repaid라 빠짐), Borrowed `USDC 15,350.50`(12,040 + 3,310.50), Grade `S 0` `N 0` `C 2` `L 0`(LTV 50.78%, 51.86%는 Alert 1 45% 이상, LLTV 55% 미만) | AC23, AC25 |
| EX4 | MKT-1209 Overview | Active positions `2`, Borrowed `USDC 7,304.30`, Grade `S 0` `N 0` `C 1` `L 1`(POS-0091 LTV 56.93% ≥ LLTV 55% → Liquidatable, POS-0084 LTV 50.49% → Caution) | AC23, AC25 |
| EX5 | MKT-0309A Overview | Active positions `1`, Borrowed `USDC 1,000.00`, Grade `S 1` `N 0` `C 0` `L 0`(POS-0102 LTV 36.55% ≤ Max Borrow LTV 40%) | AC23, AC25 |
| EX6 | MKT-1031 Overview | Active positions `0`, Borrowed `USDC 0.00`, Grade `S 0` `N 0` `C 0` `L 0` | AC26 |
| EX7 | MKT-1031 머리 | 상태 배지 `Matured`(중립 색조 `neu`), 아래 줄 끝 `(D+17)`, 버튼 `Exposed OFF` `New Borrow Blocked ON` 둘 다 비활성, 토글 버튼 옆 이유 글자 `Matured`, [Open in Borrow] 활성(이유 글자 없음) | AC10, AC12, AC32, AC35, AC36, AC40, AC41 |
| EX8 | MKT-0309B 머리 | 배지 `Active` `Exposed` `New borrow blocked`, 아래 줄 `0x7e8f…b210 · USDC · LLTV 50% · matures 2027-03-09 (D-112)`, 둘째 버튼 `New Borrow Blocked OFF` | AC8, AC12, AC14 |
| EX9 | MKT-0612 머리와 Overview | 배지 `Unregistered`(중립 색조 `neu`) `Hidden`, 첫 버튼 `Exposed ON`, 두 토글 버튼 비활성(옆 이유 글자 `Unregistered`), 아래 줄 끝 `(D-207)`, Enter gate `0x4f4f…0a0a (not registered) · 0x4f4f…0a0a`, Liquidator gate `DAP Liquidator Gate 01 · 0x1d0c…a4e2`, [Open in Borrow]와 Grade 배지 연결 비활성([Open in Borrow] 옆 이유 글자 `Unregistered`) | AC7, AC11, AC13, AC21, AC22, AC32, AC35, AC36, AC40, AC41 |
| EX10 | MKT-0909, `requests`에 `{type:"mkt_register", payload:{id:"MKT-0909"}, status:"In Review", …}` 추가 | 상태 배지 `Pending`(경고 색조 `warn`), 두 토글 버튼 비활성(옆 이유 글자 `Pending`), [Open in Borrow]와 Grade 배지 연결 비활성([Open in Borrow] 옆 이유 글자 `Pending`) | AC9, AC32, AC35, AC36, AC40, AC41 |
| EX11 | MKT-1120, `requests`에 `{id:"REQ-L-0013", target:"MKT-1120", summary:"Exposed ON · ACRED · 2026-11-20", status:"In Review", …}` 추가 | 배너 `Pending REQ-L-0013 · Exposed ON · ACRED · 2026-11-20`, 두 토글 버튼 비활성(옆 이유 글자 `Pending`), [Open in Borrow] 활성(이유 글자 없음) | AC15, AC17, AC40, AC41 |
| EX12 | MKT-1120, 탭 값 Maturity | Overview 선택, 탭 줄 `Overview` `History`, 화면 주소의 탭 값 `Overview`(이력 항목 수 그대로) | AC18, AC19 |
| EX13 | MKT-1120 Overview에서 [Open in Borrow] | route `borrow`로 이동 요청, 주소 매개변수 `market`=`MKT-1120`, `grade` 없음 | AC28 |
| EX14 | MKT-1120, `audit` = [{at:"11-17 08:30", who:"Ops Lee", action:"Exposed OFF", target:"MKT-1120", reason:"Oracle issue · <b>check</b>"}, {at:"11-17 08:20", who:"Ops Lee", action:"Exposed OFF", target:"MKT-1209", reason:"Other"}], 탭 History | 감사 기록 행은 1개: `11-17 08:30` · `Exposed OFF` · `Ops Lee` · `Oracle issue · <b>check</b>`(글자 그대로). MKT-1209 기록은 없음 | AC24, AC30 |
| EX15 | MKT-1120 Overview에서 `C 2` 배지를 누른다. 이어서 다시 열어 `L 0` 배지를 누른다 | route `borrow`로 이동 요청, 주소 매개변수 `market`=`MKT-1120`, `grade`=`Caution`. `L 0`은 `market`=`MKT-1120`, `grade`=`Liquidatable` | AC33 |
| EX16 | MKT-1120 Overview에서 [History]를 누른다 | History 선택, On-chain terms · Borrowing 카드 없음, 제목 `ACRED · 2026-11-20`과 버튼 `Exposed OFF` `New Borrow Blocked ON`은 그대로, 화면 주소의 탭 값 `History`(이력 항목 수 그대로) | AC31 |
| EX17 | MKT-1120, 탭 History, `audit` 초기값(빈 목록) | 표 열 `Time` `Event` `By` `Detail`, 행 없음, `No results` 표시. `Registered · Exposed ON`, `Registration requested` 행 없음 | AC29 |
| EX18 | 화면 주소 `market`, 마켓 ID `MKT-9999`, 역할 `ops` | `Market MKT-9999 not found`, 버튼 `← Markets` | AC34 |
| EX19 | MKT-1120, 탭 값 `history` | Overview 선택, 화면 주소의 탭 값 `Overview` | AC4 |
| EX20 | MKT-1120 Overview. 이어서 MKT-1120의 loss factor를 0.3으로 바꾼다 | `Loss factor` `0.00%`. 바꾼 뒤 `0.30%` | AC27 |
| EX21 | MKT-0309B Overview, MKT-T1231 Overview, MKT-1120 Overview | MKT-0309B(BUIDL, `oracleDelay` true) `Grade` 행에 `Delayed`(warn). MKT-T1231(tAAPL, `oraclePaused` true) `Grade` 행에 `Paused`(bad). MKT-1120(ACRED) 오라클 배지 없음 | AC38 |
| EX22 | MKT-1120, 역할 `appr`. 이어서 역할 `co` | 두 경우 모두 버튼 `Exposed OFF` `New Borrow Blocked ON` 활성, [Open in Borrow] 활성(EX1과 같음) | AC37 |
| EX23 | MKT-1120, `today` = 2026-11-20T08:00:00Z | 상태 배지 `Matured`, 아래 줄 끝 `(D-0)`, Grade `S 0` `N 0` `C 0` `L 2`(만기 경과) | AC10, AC12, AC25 |
| EX24 | MKT-T1231 Overview, `oraclePaused.tAAPL` = false(`oracleDelay.tAAPL` true, `equityOpen` false 초기값). 이어서 `equityOpen` = true | 처음에는 `Grade` 행에 오라클 배지 없음(24/5 장외 지연). `equityOpen` true로 바꾼 뒤 `Delayed`(warn) | AC38 |
| EX25 | MKT-1031 Overview, `oracleDelay.ACRED` = true | Grade `S 0` `N 0` `C 0` `L 0`와 함께 `Delayed`(warn) | AC38 |
| EX26 | MKT-1120 Overview, `price.ACRED` = 0. 따로 MKT-0309A Overview, POS-0102 `qty` = 0 | MKT-1120 Grade `S 0` `N 0` `C 0` `L 2`. MKT-0309A Grade `S 0` `N 0` `C 0` `L 1` | AC42 |
| EX27 | MKT-1031, `requests`에 `{id:"REQ-L-0014", target:"MKT-1031", summary:"Exposed OFF", status:"In Review", …}` 추가. 따로 MKT-0612, `requests`에 `{id:"REQ-L-0015", target:"MKT-0612", summary:"Exposed ON", status:"In Review", …}` 추가 | MKT-1031: 배너 `Pending REQ-L-0014 · Exposed OFF`, 두 토글 버튼 비활성, 두 버튼 뒤 이유 글자 `Matured` 하나(`Pending` 없음), [Open in Borrow] 활성(이유 글자 없음). MKT-0612: 배너 `Pending REQ-L-0015 · Exposed ON`, 두 토글 버튼 비활성, 두 버튼 뒤 이유 글자 `Unregistered` 하나, [Open in Borrow] 옆 이유 글자 `Unregistered` | AC15, AC17, AC35, AC36, AC40, AC41 |

## 5. 인터페이스·데이터 변경

- 화면 주소: route `market`, 매개변수 마켓 ID(`markets[].id`)와 탭(`Overview`, `History`, 대소문자 구분). 주소 문자열 형식은 FND-001이 정한다. 탭을 바꾸거나 정해진 값이 아닌 탭 값을 고칠 때는 브라우저 이력 항목을 바꿔 쓴다(replace). [답변 Q11]
- 읽는 데이터(`web/data/sample.js`, 이름 그대로): `today`, `markets`(`id`, `addr`, `col`, `mat`, `lltv`, `inc`, `status`, `exposed`, `blocked`, `eg`, `lg`, 아래 추가 필드), `collat`(`a`, `oracle`, `feed`, `max`, `a1`), `price`, `oracleDelay`, `oraclePaused`, `equityOpen`, `positions`(`mkt`, `status`, `debt`, `qty`), `gates`(`addr`, `name`), `requests`(`id`, `type`, `target`, `payload.id`, `summary`, `status`), `audit`(`at`, `action`, `who`, `target`, `reason`), 상수 `GT`, `DEF_EG`, `DEF_LG`, 아래 추가 상수.
- 쓰는 데이터: 없음.
- 연결(Borrow 포지션 목록, BRW-001이 받아 필터 초기값으로 쓴다. 매개변수 이름은 이 스펙이 정한다) [답변 Q9]

| 출발 | route | 매개변수 | 근거 |
|---|---|---|---|
| [Open in Borrow] | `borrow` | `market`=마켓 `id` | [답변 Q9] |
| Grade 배지 | `borrow` | `market`=마켓 `id`, `grade`=배지의 Grade(`Safe`, `Normal`, `Caution`, `Liquidatable`) | [답변 Q5], [답변 Q9]. `grade` 값의 철자(Grade 이름 그대로, BRW-001 Grade 선택지와 같음)는 [추정] |

- 토글 버튼: 이 스펙은 버튼 2개의 자리와 글자, 비활성 표시만 둔다. MKT-002가 누른 뒤의 조작을 붙인다.
- 추가 필드와 상수(`web/data/`)

| 항목 | 위치 | 값 | 근거 |
|---|---|---|---|
| loss factor | `markets[]`의 새 필드(이름 `lossFactor`) | 퍼센트 숫자. 없으면 0으로 본다. 예시 데이터는 모든 마켓 0 | [답변 Q3]. 필드 이름은 [추정] |
| 대출 토큰 | 모든 마켓 공통 상수(이름 `LOAN_TOKEN`) | `USDC` | [답변 Q8]. 상수 이름은 [추정] |
| 만기 처리 규칙 | 모든 마켓 공통 상수(이름 `AT_MATURITY`) | `Unpaid debt can be liquidated in full` | [답변 Q8]. 상수 이름은 [추정] |

- 등록 이력 필드: 추가하지 않는다. History는 `audit`만 쓴다. [답변 Q4]
- API, DB 스키마, 이벤트: 없음.

### 5.1 입력 계약

- 보장하는 곳: 앞단이 보장한다. 형식 검증 위치는 `web/data/` 모듈 경계(나중에 백엔드 응답 스키마 검증)이고, 이 화면은 형식이 맞는 입력만 받는다. 데이터 형식 이탈(불리언이 아닌 `exposed` · `blocked`, 날짜가 아닌 `mat`, 숫자가 아니거나 음수인 `lltv` · `inc` · `debt` · `qty`, 빈 문자열 `eg` · `lg`, 없는 `requests[].payload`, 중복 `id` · `addr` · `a`, `collat`에 없는 `col`, 없는 담보 가격)의 처리는 이 스펙의 범위 밖이다. [답변 Q1]
- 이 화면이 처리하는 입력(형식 이탈이 아닌 정상 값)
  - 화면 주소의 마켓 ID가 `markets`에 없다(주소를 직접 입력한 경우). AC34
  - 탭 값이 정해진 값이 아니다. AC4
  - 마켓의 `eg`, `lg`가 없다. AC21(기본 게이트)
  - 게이트 주소가 `gates`에 없다. AC22(`(not registered)`)
  - 마켓에 loss factor 값이 없다. AC27(0으로 본다)
  - 이 마켓의 포지션, 감사 기록, 승인 요청이 없다(빈 목록). AC26, AC29

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 |
|---|---|
| 화면 주소의 마켓 ID가 데이터에 없다 | AC34대로 `Market {ID} not found`와 `← Markets` 버튼을 보인다. `lp` 역할 규칙을 먼저 적용한다 [답변 Q10] |
| 탭 값이 대소문자만 다르다(예: `history`) | 정해진 값이 아닌 탭 값이므로 AC4대로 Overview를 보이고 주소를 고친다(replace) [답변 Q11] |
| 탭 값이 Maturity, LP Supply | AC19대로 Overview를 보이고 주소를 고친다(replace) |
| 마켓의 담보가 `collat`에 없다 | 입력 계약 밖(5.1, 앞단이 보장한다) [답변 Q1] |
| 담보 가격이 없거나 0이라 LTV가 계산되지 않는다 | 가격이 없는 경우는 입력 계약 밖(5.1) [답변 Q1]. 가격이 0(또는 `qty` 0)이라 평가액이 0인 활성 포지션은 Liquidatable로 센다(AC42, BRW-001과 같음) [답변 Q23] |
| 오라클이 지연 또는 정지 상태다 | AC38대로 현재 저장 가격으로 Grade를 계산하고 Borrowing 카드 `Grade` 행에 오라클 배지를 함께 보인다. 활성 포지션이 0건이어도 보인다 [답변 Q7], [답변 Q21] |
| 24/5 담보가 장외(`equityOpen` false)라 지연이다 | `Delayed` 배지를 붙이지 않는다(AC38, MKT-001 · BRW-001과 같은 판정). 정지면 `Paused`를 보인다 [답변 Q21] |
| 이 마켓 대상 승인 대기 요청이 있는 동안 토글 버튼을 누르려 한다 | 버튼이 비활성이라 조작이 열리지 않는다(AC15) |
| 같은 토글 조작이 동시에 들어온다 | MKT-002와 공통 문서 5장 "동시에 들어온 변경은 거절" 규칙이 처리한다. 이 화면은 데이터를 바꾸지 않는다 |
| `lp` 역할로 화면 주소를 연다 | FND-001이 정한 역할별 접근 규칙(`lp`는 LP Console만)을 따른다 |
| 외부 호출 실패 | 이 스펙의 화면은 `web/data/` 모듈만 읽고 외부 호출이 없다. 해당 없음 |
| 이 마켓 대상 감사 기록이 없다 | AC29대로 FND-001 빈 표 표시 `No results`를 보인다. 고정 등록 이력 행은 없다 [답변 Q4] |
| 감사 기록의 `reason`이 빈 문자열이다 | `Detail` 칸을 비워 둔다(프로토타입 `esc(a.reason)`) |
| 이 마켓 대상 In Review 요청이 2건 이상이다 | 배너에는 `requests` 순서의 첫 건 하나만 보인다(AC17) [답변 Q17]. 두 토글 버튼은 AC15대로 비활성이다 |
| History 기록이 매우 많다(수백 건 이상) | AC39대로 모두 한 표에 그린다 [답변 Q18] |
| Unregistered · Pending · Matured 마켓을 화면 주소로 연다 | 토글 버튼은 보이되 비활성이다(AC35) [답변 Q14]. Unregistered · Pending이면 [Open in Borrow]와 Grade 배지 연결도 비활성이다(AC36) [답변 Q15]. Matured면 둘 다 활성이다 |
| `appr`, `co` 역할로 연다 | `ops`와 같다(AC37) [답변 Q16] |
| 기준 시각이 만기일 00:00 UTC 이후, 12:00 UTC 이전이다 | 만기 경과로 본다. 상태 배지 `Matured`, D-day `D-0`, 활성 포지션 Grade는 Liquidatable(AC10, AC12, AC25) [답변 Q20] |
| 토글 버튼, [Open in Borrow], Grade 배지 연결이 비활성이다 | 두 토글 버튼 뒤와 [Open in Borrow] 옆에 비활성 이유 글자를 하나씩 보인다(AC40, AC41). Grade 배지마다 따로 두지 않는다 [답변 Q22]. 승인 대기 요청과 Matured · Unregistered 상태가 겹치면 토글 버튼 뒤 글자는 상태 이름(`Matured` 또는 `Unregistered`) 하나다 [답변 Q24] |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 입력 계약: 이 화면이 받는 데이터(`web/data/sample.js`, 나중에 백엔드 응답)의 형식을 누가 보장하는가? (가) 앞단(데이터 모듈 또는 FND-001의 로딩 단계)에서 검증하고 이 화면은 형식이 맞는 입력만 받는다, (나) 이 화면이 처리한다 — 이때 담보가 `collat`에 없거나 가격이 없어 LTV를 계산할 수 없는 포지션을 Grade 분포에서 어떻게 셀지(빼는가, 별도 표시인가)도 함께 정해 달라. (나)이면 다음의 표시도 정해야 한다: `exposed` · `blocked`가 불리언이 아닌 값(문자열 "false"는 참으로 읽힘), `mat`가 날짜로 읽히지 않음(`D-NaN`), `lltv` · `inc` · `debt` · `qty`가 숫자가 아니거나 음수, `eg` · `lg`가 빈 문자열(공통 `m.eg||DEF_EG`는 기본 게이트로 바꿈), `requests[].payload`가 없음, `markets` · `gates` · `collat`에 같은 `id` · `addr` · `a`가 두 번 있음 — D2에서 정한 부분((가)면 전체): (가) 앞단이 보장한다. 형식 검증 위치는 web/data/ 모듈 경계(나중에 백엔드 응답 스키마 검증)로 하고, 화면은 형식이 맞는 입력만 받는다. 화면 스펙에서 형식 이탈 처리는 범위 밖이다. | 남은 부분 없음: D2 (가)로 전체가 정해졌다. 나열한 형식 이탈은 이 스펙에서 다루지 않는다. (테스트 판단: Claude) (반영: 5.1, 6장 담보 · 가격 행) |
| Q2 | 이 화면(MKT-OV)은 1단계 플로우 지도의 목록에 없지만 시뮬레이터 1단계 범위에서 Market List 행으로 열리고 2단계 표시가 없다. 1단계에 포함하는가? | 포함한다. 공통 문서 3장 스펙 표에 MKT-007이 있으므로 1단계로 개발한다. (테스트 판단: Claude) (반영: 0장) |
| Q3 | Borrowing 카드의 Loss factor는 무엇을 어떤 산식으로 보이는가? 프로토타입은 모든 마켓에 `0.00%`를 고정으로 보이고, 예시 데이터에는 해당 필드가 없다(볼트 이력에 "market shortfall · −0.3%", LP 공급 행에 `loss`가 있다). 출처 필드와 표시 형식을 정해 달라 | `web/data/`의 마켓 데이터에 loss factor 값(퍼센트 숫자, 없으면 0)을 두고 소수 2자리 + "%"로 보인다. 예시 데이터는 모든 마켓 0으로 두어 프로토타입 표시 "0.00%"와 같게 한다(D3, 화면 코드에 값을 적지 않는 CLAUDE.md 규칙). (테스트 판단: Claude) (반영: R11, AC27, 5장 추가 필드, 5.1, EX20) |
| Q4 | History의 등록 신청 · 등록 이력은 어디서 가져오는가? 프로토타입은 모든 마켓에 `10-01 09:00 Registered · Exposed ON · System · Approved request`, `09-30 18:20 Registration requested · Ops Lee · Market ID from STK` 두 행을 고정으로 붙여 Unregistered 마켓에도 "Registered"가 보인다. 예시 데이터에 마켓별 등록 이력 필드가 없다. 출처(필드 추가 또는 감사 기록만 사용), Unregistered · Pending 마켓에서의 표시, 기록이 하나도 없을 때의 빈 상태 표시를 정해 달라 | 감사 기록(`audit` 중 `target`이 마켓 `id`인 것)만 쓰고 프로토타입의 고정 두 행은 두지 않는다. Unregistered·Pending 마켓도 같은 규칙이고, 기록이 없으면 FND-001 빈 표 표시("No results", D37)를 보인다. (테스트 판단: Claude) (반영: R12, AC29, 5장 등록 이력 필드, 6장 감사 기록 없음 행, EX17, 0장) |
| Q5 | 화면 설명 "Grade 분포 → Borrow 마켓 필터"와 프로토타입(Grade 배지에 연결 없음, [Open in Borrow] 버튼이 Grade 필터 All로만 연다)이 다르다. 기획 문서의 본문 우선 규칙에 따라 Grade 배지 4개를 Borrow 포지션 목록(이 마켓 필터)으로 가는 연결로 두었다(R14, AC33). 확인해 달라: (1) 이렇게 읽는 것이 맞는가, (2) 배지를 누르면 Grade 필터를 누른 Grade로 거는가, All로 두는가, (3) 건수가 0인 배지도 연결인가, (4) 프로토타입의 [Open in Borrow] 버튼은 그대로 두는가 — D1에서 정한 부분((1)(4)): 범위(그 요소가 1단계에 있는지)는 공통 문서 2장(1단계 화면에 없는 요소는 2단계)을 따른다. 1단계에 있는 요소의 동작·값이 본문과 프로토타입에서 다르면 본문을 따른다. | 남은 부분: (2) 배지를 누르면 이 마켓 필터와 함께 누른 Grade로 Grade 필터를 건다. (3) 건수가 0인 배지도 같은 연결로 둔다. (테스트 판단: Claude) (반영: R14, AC33, 5장 연결 표, EX15, 0장) |
| Q6 | Borrowed 값은 포지션 `debt` 합계(프로토타입, MKT-1120에서 USDC 15,350.50)인가, 마켓 데이터의 `borrowed`(백만 USDC, MKT-1120에서 0.41)인가? 두 값이 다르므로 Market List와 이 화면이 같은 마켓에 다른 차입액을 보일 수 있다 | 프로토타입대로 이 마켓의 Active 포지션 `debt` 합계(D4 정수 계산)를 보인다. Market List의 `borrowed`와 값이 다를 수 있는 것은 그대로 둔다. (테스트 판단: Claude) (반영: AC23, 0장) |
| Q7 | 공통 문서 9장 개발 요구사항은 "오라클 지연 시 마지막 Grade 유지"인데 공통 계산 `gradeOf`는 현재 가격으로 바로 계산한다. Borrowing 카드의 Grade 분포는 어느 쪽을 따르는가? 마지막 Grade를 유지한다면 그 값을 어디에 보관하는가(예시 데이터에 필드 없음)? 예: MKT-0309B(BUIDL, 지연), MKT-T1231(tAAPL, 정지) | (가) 현재 저장 가격으로 계산하고 오라클 지연 배지를 함께 보인다. Paused·장외도 같은 규칙이고, Maturity·Liquidation 뷰에도 All 뷰와 같은 배지를 붙인다. (공통 결정 D25, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R10, AC38, 5장 읽는 데이터, 6장 오라클 행, EX21, 0장) |
| Q8 | On-chain terms의 `Loan token`(USDC)과 `At maturity`(Unpaid debt can be liquidated in full)는 프로토타입에서 고정 문구다. 레포 규칙은 화면 코드에 데이터 값을 직접 적지 않는 것이다. 마켓 데이터에 필드(예: 대출 토큰, 만기 처리 규칙)를 추가하는가, 아니면 모든 마켓 공통 상수로 `web/data/`에 두는가? 머리 줄의 `USDC`도 같은 기준을 따른다 | 모든 마켓 공통 상수로 web/data/에 둔다. (공통 결정 D65, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC12, AC20, 5장 추가 상수) |
| Q9 | [Open in Borrow]가 Borrow 포지션 목록(BRW-001)에 마켓 필터를 넘기는 방식(화면 주소 매개변수 또는 공유 상태)과 이름은 무엇인가? BRW-001은 이 스펙의 선행 스펙이 아니므로 어느 스펙이 이 인터페이스를 정하는지도 정해 달라. BRW-001이 구현되기 전에 이 스펙을 구현하면 [Open in Borrow]와 Grade 배지를 누를 때 무엇이 되는지(연결 지점만 두고 동작 없음, 숨김 · 비활성, 자리표시 화면), AC28 · AC33을 어떻게 판정하는지도 정해 달라 — D16에서 정한 부분(구현 전 동작과 AC 판정 부분): (나)+(다) 대상 화면으로 가는 버튼·행은 주소 이동까지만 하고(대상이 없으면 FND-001의 "Not built yet."), 대상 스펙의 모달은 열지 않는다. 이 스펙의 AC는 이동 요청까지만 판정하고 나머지는 대상 스펙에서 판정한다. | FND-001 화면 주소에 매개변수 `market`(마켓 `id`, D63)과 `grade`(Grade 배지에서만)를 붙여 넘긴다. 매개변수 이름은 이 스펙이 정하고 BRW-001이 받아 필터 초기값으로 쓴다. (테스트 판단: Claude) (반영: AC28, AC33, 5장 연결 표, EX13, EX15) |
| Q11 | 화면 주소의 탭 값이 Overview, History, Maturity, LP Supply 어느 것도 아닐 때(대소문자만 다른 `history` 포함) 무엇을 보이는가? 프로토타입은 LP Supply, Maturity만 Overview로 바꾸므로 그 밖의 값은 본문이 비고 선택된 탭도 없다. (가) 프로토타입대로 본문 없음 (나) Overview로 보정 (다) 대소문자를 무시해 맞추고 그 밖은 Overview | (가) 없는 탭이면 첫 탭을 열고 주소를 고친다(이력에 남기지 않음). 대소문자는 구분한다. 탭을 바꾸면 주소에 반영하되 브라우저 이력은 바꿔 쓴다(replace). (공통 결정 D17, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC4, AC19, AC31, 5장 화면 주소, 6장 탭 행, EX12, EX16, EX19) |
| Q12 | 상태 배지 색조는 이 화면 프로토타입대로 모든 상태를 성공(`ok`)으로 두는가(AC32), Market List 프로토타입처럼 Active `ok`, Pending `warn`, 그 밖(Matured, Unregistered) `neu`로 맞추는가? | Market List와 맞춘다. Active는 ok, Pending은 warn, 그 밖(Matured, Unregistered)은 neu 색조이고 배지 글자로 상태를 함께 보인다. (테스트 판단: Claude) (반영: AC32, EX7, EX9, EX10, 0장) |
| Q13 | 탭을 누르면(AC31) 화면 주소의 탭 값도 바꾸는가? (가) 바꾼다 — 새로 고침 · 뒤로 가기 뒤에도 탭이 남고 뒤로 가기가 탭 단위로 움직인다 (나) 화면 안 상태만 — 새로 고침하면 주소의 탭(없으면 Overview)으로 돌아간다. [Open in Borrow]로 갔다가 돌아올 때의 탭도 같은 답을 따른다. 함께 정해 달라: 탭 부품과 "선택 상태"의 표현(예: `aria-selected="true"`, class)을 FND-001 공통 부품이 제공하는가, 이 스펙이 정하는가 — D17에서 정한 부분(주소 반영 부분(탭 부품 소유는 남는다)): (가) 없는 탭이면 첫 탭을 열고 주소를 고친다(이력에 남기지 않음). 대소문자는 구분한다. 탭을 바꾸면 주소에 반영하되 브라우저 이력은 바꿔 쓴다(replace). | 남은 부분: 탭 부품과 선택 상태 표현(`aria-selected="true"` 등)은 FND-001 공통 탭 부품이 제공하고, 이 스펙은 탭 이름 Overview와 History만 넘긴다. (테스트 판단: Claude) (반영: AC31) |
| Q14 | 이 화면 프로토타입은 토글 버튼 2개를 마켓 상태와 관계없이 보이지만(R5, EX9의 Unregistered 마켓에 `Exposed ON`), Market List 프로토타입은 Active 마켓에만 토글을 보이고 Pending · Matured에는 `—`를 보인다. MKT-002 기획 문서는 "토글을 보일 수 있는 마켓 상태"를 MKT-002 범위로 둔다. 상세 화면도 목록처럼 Active에만 보이는가, 지금대로 모든 상태에 보이는가? (목록에서는 Unregistered 마켓이 빠지고 Pending 행은 눌리지 않아, 두 상태의 상세 화면은 화면 주소로만 열린다) | (다) 보이되 Active가 아니면 비활성으로 둔다. (공통 결정 D58, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R5, AC15, AC35, 6장 Unregistered · Pending · Matured 행, EX7, EX9, EX10, 0장) |
| Q15 | Unregistered · Pending 마켓에서 [Open in Borrow]나 Grade 배지를 누르면 무엇을 넘기는가? 검토 리포트에 따르면 Borrow 목록의 Market 선택지는 Unregistered 마켓을 뺀다. (가) 마켓 이름을 그대로 넘김 (나) 버튼 · 연결 숨김 또는 비활성 (다) 마켓 필터 All | (나) Unregistered·Pending 마켓에서는 [Open in Borrow]와 Grade 배지 연결을 비활성(disabled)으로 둔다(D6, D58과 같은 방식). (테스트 판단: Claude) (반영: AC28 조건, AC33 조건, AC36, 6장 Unregistered · Pending · Matured 행, EX9, EX10) |
| Q16 | `appr`, `co` 역할에게 토글 버튼 2개와 [Open in Borrow]를 보이고 활성으로 두는가? 공통 문서 4장은 `lp`만 다르게 정했고 1단계 화면은 `ops` 역할로 읽은 것이다. (가) 모든 Admin 역할 같음(프로토타입) (나) `ops`만 활성 | (가) 모든 Admin 역할(ops, appr, co)에 허용한다(프로토타입). (공통 결정 D8, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC37, 6장 역할 행, EX22) |
| Q17 | 이 마켓을 대상으로 한 In Review 요청이 2건 이상이면 배너에 무엇을 보이는가? (가) 목록의 첫 건 1개(공통 `pendingFor`의 `find`) (나) 모든 건 (다) 첫 건과 나머지 건수 | (가) 목록의 첫 건 1개만 배너에 보인다(공통 `pendingFor`의 `find`, MKT-001 "Pending" 한 번 표시와 같음). (테스트 판단: Claude) (반영: AC17, 6장 In Review 2건 행) |
| Q18 | History 기록이 매우 많을 때(수백 건 이상) 모두 그리는가, 최근 n건과 더 보기, 페이지 나눔 중 무엇인가? | 모두 한 표에 그린다(1단계). 제목 건수는 필터 뒤 보이는 건수다. (공통 결정 D19, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC39, 6장 History 많음 행. History 카드 제목은 프로토타입대로 `History`이고 건수와 필터가 없어 제목 건수 부분은 해당 없음) |
| Q19 | `Borrowed` 합계와 LTV · Grade 경계 비교(`≥ LLTV`, `≥ a1`, `> max`)를 부동소수로 계산하는가, 센트 정수나 10진 계산으로 하는가? 공통 기준 B22(금액과 수량은 부동소수로 계산하지 않는다)는 "API가 있는 변경" 절에 있어 API가 없는 이 화면에 적용되는지도 정해 달라. 10진 계산이면 `fmt`의 절반 반올림 방식도 정해 달라 — D4에서 정한 부분(부동소수 및 10진 선택과 B22 적용(fmt 절반 반올림은 '표시 반올림' 묶음)): B22를 API가 없는 화면 계산에도 적용한다. (다) 금액은 USDC 최소 단위(소수 6자리) 정수로 계산하고, 비율 경계는 곱셈으로 바꿔 정수끼리 비교한다(예: debt×100 ≥ value×LLTV). 반올림은 표시할 때 한 번만 한다. — D14에서 정한 부분(fmt의 절반 반올림 방식): fmt(toLocaleString) 반올림을 그대로 쓴다. 음수 0은 0으로 보인다("0.0%", "0.00"). | 남은 부분 없음: D4(USDC 최소 단위 정수 계산, 경계는 곱셈으로 정수 비교)와 D14(fmt 반올림 그대로)로 정해졌다. (테스트 판단: Claude) (반영: AC23, AC25) |
| Q20 | 공통 `dday`는 (만기일 00:00 UTC − 기준 시각)을 `Math.round`로 반올림하므로, 만기일 00:00 UTC부터 12:00 UTC까지는 `dday`가 0(`D-0`)이라 상태는 Active, 만기 경과 Liquidatable도 아니고 12:00 UTC를 넘어야 `D+1`, Matured가 된다. On-chain terms의 `Maturity … 00:00 UTC`와 공통 문서 9장 "만기 경과 = LTV와 무관하게 Liquidatable"과 12시간 어긋난다. (가) 공통 계산 그대로 (나) 기준 시각이 만기일 00:00 UTC 이상이면 만기 경과로 보고 당일 D-day 표시를 따로 정한다. 공통 계산이므로 다른 스펙에도 영향이 있다 | (나) 기준 시각이 만기일 00:00 UTC 이상이면 만기 경과로 본다. 만기일 당일 D-day 표시는 D-0이다. 기준 시간대는 UTC다. (공통 결정 D30, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC10, AC12, AC25, 6장 만기일 당일 행, EX23) |
| Q10 | 화면 주소의 마켓 ID가 데이터에 없을 때 무엇을 보이는가(예: Market List로 이동, "Market not found" 안내)? 프로토타입은 이 경우를 다루지 않는다 | (나) 상세 자리에 "... not found" 안내와 목록으로 돌아가는 버튼을 보인다. lp 역할 규칙(R4)을 먼저 적용한다. (공통 결정 D31, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R1, AC34, 5.1, 6장 마켓 ID 없음 행, EX18) |
| Q21 | Q7 답변(D25)의 오라클 배지를 이 화면에 붙일 때 정해 달라: (1) 배지 자리 — 지금은 Borrowing 카드 `Grade` 행에 두었다(AC38, [추정]). On-chain terms의 `Oracle` 행에 두는가, 둘 다인가? (2) 24/5 담보(tAAPL)가 장외(`equityOpen` false)라 지연인 경우 `Delayed` 배지를 붙이는가? D25는 "장외도 같은 규칙"이라고 하고, MKT-001(Market List)은 장외 지연을 세지 않는다(MKT-001 Q6). (3) 활성 포지션이 0건이어도 배지를 보이는가(지금 AC38은 오라클 상태만 본다) | (1) 지금처럼 Borrowing 카드 `Grade` 행에 둔다. (2) 24/5 담보의 장외 지연은 Delayed로 보지 않는다. MKT-001·BRW-001과 같은 판정(장외 제외)을 써서 화면끼리 같은 배지를 보인다. (3) 활성 포지션이 0건이어도 오라클 상태만 보고 배지를 보인다. (테스트 판단: Claude) (반영: AC38, 6장 오라클 행 · 24/5 장외 행, EX24, EX25, 0장) |
| Q22 | 비활성 토글 버튼(AC15, AC35)과 비활성 [Open in Borrow] · Grade 배지 연결(AC36) 옆에 비활성 이유 글자를 보이는가? 공통 결정 D6은 "비활성 이유가 있으면 옆에 짧은 글자(예: Pending)를 함께" 보인다고 하고, Q15 답변이 D6을 가리킨다. 보인다면 이유별 글자(승인 대기 요청, Matured, Pending, Unregistered)와 자리를 정해 달라. 머리의 상태 배지와 배너로 충분하면 따로 두지 않아도 되는가? | 공통 결정 D6대로 비활성 이유 글자를 보인다. 토글 버튼과 [Open in Borrow] 옆에 짧은 글자 하나를 둔다: 승인 대기 요청이 있으면 `Pending`, 표시 상태가 Matured면 `Matured`, Pending이면 `Pending`, Unregistered면 `Unregistered`. Grade 배지마다 따로 글자를 두지 않고 [Open in Borrow] 옆 글자로 갈음한다. (테스트 판단: Claude) (반영: AC40, AC41, 6장 비활성 행, EX1, EX7, EX9, EX10, EX11. 이유가 겹칠 때는 Q24) |
| Q23 | 담보 가격이 0이거나 `qty`가 0이라 평가액이 0인 활성 포지션을 Grade 분포에서 무엇으로 세는가? 공통 `gradeOf`를 그대로 쓰면 만기 전에는 Safe로 세고, BRW-001(AC5)은 LTV를 무한대로 보아 Liquidatable로 센다. 같은 포지션이 두 화면에서 다른 Grade로 보이지 않게 BRW-001과 맞추는가? | BRW-001(AC5)과 맞춰 Liquidatable로 센다. 같은 포지션이 두 화면에서 같은 Grade로 보이게 한다. (테스트 판단: Claude) (반영: AC42, 6장 담보 · 가격 행, EX26) |
| Q24 | (Q22 답변 반영 중 생김) 토글 버튼의 비활성 이유가 둘 겹칠 때 옆 글자 하나로 무엇을 보이는가? 이 마켓 대상 승인 대기 요청(AC15)이 있으면서 표시 상태가 Matured 또는 Unregistered인 경우다(예: 만기 전에 낸 Exposed OFF 요청이 In Review인 채로 만기가 지난 마켓). (가) 승인 대기 요청이 앞선다: `Pending` (나) 표시 상태가 앞선다: `Matured` / `Unregistered` (다) 두 글자를 모두 보인다 | (나) 상태 이름(`Matured` 또는 `Unregistered`)을 보인다. 상태가 승인 대기보다 오래 남는 이유이기 때문이다. 글자는 두 토글 버튼 뒤에 하나만 둔다. (테스트 판단: Claude) (반영: AC40, 6장 비활성 행, EX27, 0장) |
