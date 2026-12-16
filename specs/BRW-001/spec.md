# BRW-001: Borrow › Position List — All 뷰

- 상태: 승인
- 기획 문서: docs/planning/brw-position-list-all.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 13개, AC 50개, 예시 32행, 미결 질문 33개(Q1~Q33 답변 반영)
- 추정 항목: 없음(AC14 구분자, AC35, AC37 카드 금액 반올림은 Q31 답으로 확정)
- 검토 반영(spec-review.md, spec-review-2.md): AC1 · AC31 근거 정정, AC3 문구 수정(카드 · 행을 누르는 수단과의 충돌 제거), AC11에 선택 상자 id 추가, AC34(요약 카드 금액 색조) · AC35 추가, 제외에 대기 주문 추가, 6장에 행 추가, Q1 · Q2 · Q6 보강, Q9~Q18 추가
- 답변 반영(Q1~Q18): R13, AC2 · AC3 · AC5 · AC14 · AC18 · AC20 · AC24 · AC26 · AC29 · AC32 · AC33 수정, AC36~AC43 추가, EX23~EX29 추가, 5장 · 5.1 · 6장 갱신
- 답변 반영(Q19~Q22): AC2 · AC12 · AC13 · AC37 수정, AC44 추가, EX30 · EX31 추가, 5.1 · 6장 갱신. Q15 답의 fmt 반올림은 Q20 답으로 일부 철회
- 답변 반영(Q20 답 변경, Q21 답 변경, Q23): AC37에서 나눗셈 몫의 소수 12자리 반올림과 평가액의 소수 6자리 계산을 없애고 정확한 값(중간 반올림 · 자르기 없음)으로 바꿈(Q9 답의 "USDC 최소 단위(소수 6자리)"는 평가액에 대해 Q20 답으로 일부 철회). AC29 마지막 문장의 근거를 [답변 Q20]으로 바꿈. AC2 · AC44 · 6장에 구현 전 Maturity · Liquidation 본문("Not built yet." 글자 하나, 페이지 머리 한 벌)을 적음. 5.1에 소수 자릿수와 `rate` · `liqN` 범위를 더하고 6장에 행 2개 추가. EX31을 부동소수 계산과 결과가 갈리는 값(`debt` 4099.44)으로 바꿈. Q23 답의 "`lltv`는 1 이하"는 데이터(`lltv` 55)와 맞지 않아 Q24로 올림
- 답변 반영(Q24): 5.1에 마켓 `lltv`를 % 값, 0보다 크고 100 이하로 적음(Q23 답의 "1 이하"는 Q24 답으로 일부 철회). 6장에 `lltv` 100 초과 행 추가
- 답변 반영(Q25~Q31, 모두 "현재 구현대로"): AC22 · AC31 · AC37 수정, AC14 · AC35 · AC37의 추정 근거를 Q31 답으로 확정, AC45~AC48 추가, EX32 추가, 6장 행 수정 1개 · 추가 2개
- 답변 반영(Q32 · Q33, 모두 "현재 구현대로"): AC49(Grade · Status 값만 선택지 밖일 때), AC50(저장된 필터 값을 "All"로 바꾸는 시점) 추가, 6장 행 2개 추가
- 분할 제안(AC 50개): 스펙은 나누지 않는다. 따로 개발 · 검증한다면 ① 계산 · 정렬(R3, R9: AC4~AC7, AC23, AC24, AC27~AC29, AC36, AC37) ② 요약 카드와 필터(R4~R6: AC8~AC18, AC34, AC35, AC38, AC40, AC41, AC43, AC45, AC47, AC49, AC50) ③ 화면 틀 · 표 표시 · 이동 · CSV(R1, R2, R7, R8, R10~R13: AC1~AC3, AC19~AC22, AC25, AC26, AC30~AC33, AC39, AC42, AC44, AC46, AC48)로 나눈다. ①을 먼저 하고 ②와 ③은 ①에 기대어 따로 진행할 수 있다
- 기획 문서 안에서 서로 다른 곳
  - 검색 필터: 화면 설명(§5.3)에는 Maturity Date가 있지만 1단계 화면, 프로토타입 코드, "이번 범위" 목록에는 없다. Q4로 올렸고, 답(2단계로 보고 뺀다)에 따라 필터 5개만 둔다.
  - 오라클 지연 시 Grade: 화면 설명("오라클 지연 시 마지막 Grade 유지")은 지연 전 Grade를 유지하라고 하지만, 프로토타입 `gradeOf`는 현재 저장된 가격으로 다시 계산하고 예시 데이터에도 마지막 Grade 필드가 없다. Q3로 올렸고, 답(현재 저장 가격으로 계산하고 배지를 함께 보인다)을 AC36에 옮겼다.
- 범위에서 뺀 것
  - Maturity 뷰(BRW-002), Liquidation 뷰(BRW-003), Position Detail(BRW-004): 다른 스펙이 맡는다. 이 스펙은 탭과 행 클릭의 연결만 정한다.
  - 알림 재발송(§5.1의 유일한 Admin 액션): 1단계 All 뷰 화면과 프로토타입 All 분기에 버튼이 없다. Maturity 뷰(BRW-002)와 Position Detail(BRW-004)이 맡는다.
  - Liquidation 이벤트의 기간 필터와 CSV: 2단계(공통 문서 2장).
  - LP 공급 조회(LPS-02): 2단계.
  - Maturity Date 필터: 2단계(Q4 답).
  - 실제 CSV 파일 생성: 1단계 범위 밖(Q2 답). [Export CSV]는 완료 토스트만 보인다.

## 1. 목적

운영자(Admin Portal 사용자)가 모든 차입 포지션을 청산 위험이 큰 순서로 한 화면에서 보고, Grade별 건수와 금액을 확인하며, 조건으로 좁혀 원하는 포지션의 상세로 들어갈 수 있게 한다.

## 2. 범위

### 포함

- Borrow — Positions 화면의 페이지 머리(제목, [Export CSV] 버튼)와 뷰 탭 3개(All, Maturity, Liquidation) 중 All 뷰
- Grade 요약 카드 4개(Safe, Normal, Caution, Liquidatable)와 카드를 눌러 Grade 필터 걸기
- 검색 필터 5개(Position ID, Investor ID / Name, Market, Grade, Status)
- 포지션 목록 표 11열과 각 열의 표시 규칙(LTV, Grade, 청산가, Hold, 오라클 상태 배지, 부분 청산 이력)
- 청산가까지 거리 오름차순 정렬
- 행을 누르면 Position Detail(BRW-004) 화면으로 이동
- [Export CSV] 버튼(완료 토스트만 보인다, Q2)

### 제외

- Maturity 뷰 내용(BRW-002), Liquidation 뷰 내용(BRW-003), Position Detail 내용(BRW-004)
- 알림 재발송 버튼(BRW-002, BRW-004)
- 상환, 담보 추가, 추가 차입 버튼(고객 지시, 원칙 3)
- 차입 주문 · 대기 주문의 열과 상태: MVP는 단방향(차입자는 Taker)이라 대기 주문이 없다(정책 · 확인 필요 "MVP는 단방향")
- Maturity Date 필터(Q4, 2단계)
- 실제 CSV 파일 생성과 내려받기(Q2, 1단계 범위 밖)
- 화면 틀, 메뉴, 위치 표시, 화면 주소, 역할, 공통 부품(페이지 머리, 탭, 표, 필터 입력, 배지): 선행 스펙 FND-001이 제공한다
- 실제 백엔드 연동과 체인 조회(공통 문서 7장)

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | Borrow 메뉴 화면은 제목 "Borrow — Positions", 페이지 머리의 [Export CSV] 버튼, 뷰 탭 All · Maturity · Liquidation을 보이고 처음 들어오면 All 뷰를 연다 | [기획] 1단계 화면 BRW-01, 프로토타입 `vBorrow`(`tab=UI.route.tab\|\|"All"`) |
| R2 | All 뷰에는 [Export CSV], 탭, 요약 카드, 필터, 표 행 외의 조작 버튼을 두지 않는다. 상환 · 담보 추가 · 추가 차입 버튼은 없다 | [기획] §5.1 "상환 · 담보 추가 · 추가 차입은 고객 지시 — 버튼 없음", 1단계 화면 BRW-01 |
| R3 | 포지션마다 LTV와 Grade를 공통 계산 규칙으로 구한다 | [기획] §5.4 Grade, 정책 "LTV = 만기 상환액 ÷ 담보 평가액", 00-common 8장 `ltv`, `gradeOf` |
| R4 | 표 위에 Grade 요약 카드 4개를 두고 Grade별 건수와 만기 상환액 합계를 보인다 | [기획] §5.2 "상단 Grade별 건수 · 금액", 프로토타입 `stat` |
| R5 | 요약 카드를 누르면 그 Grade로 Grade 필터가 걸린다 | [기획] 이번 범위 "카드로 필터 걸기", 프로토타입 `stat` onclick |
| R6 | 검색 필터 5개(Position ID, Investor ID / Name, Market, Grade, Status)로 목록을 좁힌다 | [기획] §5.3, 1단계 화면 `<filters>`, 프로토타입 `vBorrow` filter |
| R7 | 포지션 목록 표는 11열(Position, Investor, Hold, Market, Collateral, Debt, LTV, Liq. price, Grade, Status, Rate)을 정해진 형식으로 보인다 | [기획] §5.4, 1단계 화면 TABLE, 프로토타입 `vBorrow` 행 |
| R8 | Grade가 있는 행에는 담보의 오라클 상태 배지(Price paused, Price delayed, Market closed 중 하나)를 Grade 배지 옆에 보인다 | [기획] 정책 "오라클 지연 … '가격 지연' 표시", "장외에는 … 'Market closed' 표시", 00-common 8장 `pausedNow`, `delayCounted`, `closedNow` |
| R9 | 목록은 청산가까지 거리 오름차순으로 정렬한다 | [기획] §5.2 "All — 청산가까지 거리 오름차순", 프로토타입 `list.sort` |
| R10 | 표 제목에 필터 결과 건수를 보이고, 결과가 없으면 빈 목록 표시를 한다 | [기획] 1단계 화면 "Positions · 8", FND-001 프로토타입 `table`(빈 목록 "No results") |
| R11 | Liquidatable 행과 Caution 행은 행과 LTV 칸을 강조한다 | [기획] 프로토타입 `vBorrow` 행 class `hl-bad`/`hl-warn`, LTV 칸 `t-bad`/`t-warn` |
| R12 | 행을 누르면 그 포지션의 Position Detail(BRW-004) 화면으로 이동한다 | [기획] 이번 범위 "행을 누르면 Position Detail(BRW-004)로 이동", 프로토타입 `go('position',{id})` |
| R13 | [Export CSV]를 누르면 내보내기 완료 토스트를 보인다. 1단계에서는 파일을 만들지 않는다 | [기획] 이번 범위 "[Export CSV]", 1단계 화면 `BUTTON: [Export CSV]`. 토스트만 보이는 것은 [답변 Q2] |

## 4. 수용 기준 (AC)

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | Admin Portal 역할(ops, appr, co) | Borrow 메뉴를 연다 | 제목 "Borrow — Positions", 페이지 머리에 [Export CSV] 버튼 1개, 탭 3개가 All · Maturity · Liquidation 순서로 보이고 All 탭이 선택 상태다 | [기획] 1단계 화면 BRW-01(제목 · 버튼 · 탭), 00-common 4장 "나머지 역할은 Admin Portal만 본다"(역할 ops · appr · co) |
| AC2 | R1 | All 뷰 | Maturity 탭 또는 Liquidation 탭을 누른다 | 같은 화면에서 해당 탭이 선택 상태가 되고 화면 주소의 탭 값이 그 탭으로 바뀐다. 주소는 브라우저 이력을 바꿔 쓴다(replace, 이력이 늘지 않음). All 탭을 다시 누르면 All 뷰가 열린다. 페이지 머리는 그대로 남는다(AC44). 이 AC는 탭 선택과 주소 변경까지만 판정하고, 해당 뷰의 내용은 BRW-002, BRW-003이 판정한다(구현 전이면 본문 자리에 "Not built yet." 글자 하나만, AC44) | [기획] 프로토타입 `bTab`, 00-common 3장 스펙 경계. 주소 반영과 판정 범위는 [답변 Q11]. 페이지 머리와 구현 전 본문은 [답변 Q21] |
| AC3 | R2 | All 뷰 | 화면의 버튼을 확인한다 | [Export CSV]와 탭 3개 외에 포지션을 조작하는 버튼이 없다. "Repay", "Add collateral", "Borrow more", "Resend notice" 버튼이 없다. 요약 카드 버튼 4개(AC40)와 Position ID 링크(AC32)는 이 판정에 넣지 않는다 | [기획] §5.1, 1단계 화면 BRW-01. 카드 버튼과 링크는 [답변 Q13] |
| AC4 | R3 | 포지션 하나 | LTV를 구한다 | 만기 상환액(`debt`) > 0이고 담보 평가액(`qty` × 담보의 `price`) > 0이면 LTV = `debt` ÷ 담보 평가액 × 100이다. 그 밖에는 LTV가 없다 | [기획] 정책 "LTV = 만기 상환액 ÷ 담보 평가액(오라클 가격, Haircut 없음)", 00-common 8장 `ltv` |
| AC5 | R3 | `status`가 Active이고 `debt` > 0인 포지션 | Grade를 구한다 | 아래 순서로 처음 맞는 것이 Grade다. ① LTV ≥ 마켓 `lltv` 또는 만기 경과(기준 시각 `today`가 만기일 00:00 UTC 이상, 곧 D-day ≤ 0) → Liquidatable ② LTV ≥ 담보 `a1` → Caution ③ LTV > 담보 `max` → Normal ④ 그 밖 → Safe. 담보 평가액이 0(`qty` 0 또는 담보 `price` 0)이면 LTV를 무한대로 보아 ①에 맞는다. D-day는 만기일(`mat`, UTC 날짜)에서 `today`의 UTC 날짜를 뺀 일수다(만기일 당일 0) | [기획] §5.4 Grade, 00-common 8장 `gradeOf`, `dday`. 만기 경과와 D-day는 [답변 Q10], [코드] web/lib/dashboard.ts `dday`, `matured`. 평가액 0은 [답변 Q1] |
| AC6 | R3 | `status`가 Active가 아니거나 `debt` ≤ 0인 포지션 | Grade를 구한다 | Grade가 없다. Grade 칸에 "—"를 보이고 오라클 상태 배지도 보이지 않는다 | [기획] 00-common 8장 `gradeOf`, 프로토타입 `gB` |
| AC7 | R3, R7 | Grade가 있는 행 | Grade 칸을 본다 | Grade 이름을 글자로 쓴 배지를 보인다. 배지 색조는 `GT`(Safe ok, Normal neu, Caution warn, Liquidatable bad)를 따른다 | [기획] 00-common 8장 `GT`, 프로토타입 `gB` |
| AC8 | R4 | All 뷰 | 요약 카드를 본다 | 카드 4개가 Safe · Normal · Caution · Liquidatable 순서로 보인다. 각 카드는 Grade 이름, 건수, "USDC " + 금액을 보인다. 건수는 `status` Active이고 `debt` > 0이며 그 Grade인 포지션 수, 금액은 그 포지션들의 `debt` 합을 천 단위 구분, 소수 0자리로 반올림한 값이다 | [기획] §5.2, 프로토타입 `stat`(`fmt(…,0)`) |
| AC9 | R4 | 필터가 걸린 상태 | 요약 카드를 본다 | 카드의 건수와 금액은 필터와 무관하게 전체 포지션으로 계산한 값 그대로다 | [기획] 프로토타입 `act=S.positions.filter(…)`(필터 전 목록) |
| AC10 | R5 | All 뷰 | 요약 카드 하나를 누른다 | Grade 필터 선택 상자의 값이 그 카드의 Grade로 바뀌고, 다른 필터 값은 그대로이며, 목록이 바뀐 조건으로 다시 그려진다. 같은 카드를 다시 눌러도 상태는 같다 | [기획] 프로토타입 `stat` onclick(`UI.f.b.gr=x`) |
| AC11 | R6 | All 뷰에 처음 들어옴 | 필터를 본다 | 필터 5개가 Position ID(입력, placeholder "POS-"), Investor ID / Name(입력, placeholder "Search investor"), Market, Grade, Status(선택 상자, id 각각 `bm`, `bg`, `bs`) 순서로 보이고, 입력 칸은 비어 있고 선택 상자는 모두 "All"이다 | [기획] 1단계 화면 `<filters>`, 프로토타입 기본값 `{q:"",inv:"",mk:"All",gr:"All",st:"All"}` |
| AC12 | R6 | Position ID에 글자를 입력 | 목록을 본다 | 입력값의 앞뒤 공백을 지우고 대소문자를 무시해 `id`가 그 값을 포함하는 포지션만 남는다(FND-001 R23 `matchText`). 앞뒤 공백을 지운 값이 빈 문자열이면 이 조건을 적용하지 않는다 | [기획] 프로토타입 `p.id.toLowerCase().includes(…)`. 앞뒤 공백 제거는 [답변 Q19] |
| AC13 | R6 | Investor ID / Name에 글자를 입력 | 목록을 본다 | 입력값의 앞뒤 공백을 지우고 대소문자를 무시해 `inv`와 `name`을 이어 붙인 문자열이 그 값을 포함하는 포지션만 남는다(FND-001 R23 `matchText`). 앞뒤 공백을 지운 값이 빈 문자열이면 이 조건을 적용하지 않는다 | [기획] 프로토타입 `(p.inv+p.name).toLowerCase().includes(…)`. 앞뒤 공백 제거는 [답변 Q19] |
| AC14 | R6 | Market 선택 상자 | 선택지를 보고 하나를 고른다 | 선택지는 "All" 다음에 `status`가 Unregistered가 아닌 마켓을 데이터 순서대로 "`col` · `mat`" 형식으로 보인다. 같은 표시 이름이 둘 이상이면 그 선택지들은 이름 뒤에 마켓 `id`를 덧붙여 "`col` · `mat` · `id`"로 보인다. 마켓을 고르면 `mkt`가 그 마켓 `id`인 포지션만 남는다(표시 이름이 같은 다른 마켓의 포지션은 빠진다) | [기획] 프로토타입 `S.markets.filter(m=>m.status!=="Unregistered").map(mname)`, 00-common 8장 `mname`. 마켓 id 기준과 id 덧붙임은 [답변 Q12]. 구분자 " · "는 [답변 Q31] |
| AC15 | R6 | Grade 선택 상자 | 선택지를 보고 하나를 고른다 | 선택지는 All · Safe · Normal · Caution · Liquidatable이다. Grade를 고르면 AC5로 구한 Grade가 같은 포지션만 남고, Grade가 없는 포지션은 빠진다 | [기획] 1단계 화면 `SELECT#bg`, 프로토타입 `gradeOf(p)===f.gr` |
| AC16 | R6 | Status 선택 상자 | 선택지를 보고 하나를 고른다 | 선택지는 All · Active · Repaid · Liquidated이다. 값을 고르면 `status`가 같은 포지션만 남는다 | [기획] §5.4 Status, 1단계 화면 `SELECT#bs` |
| AC17 | R6 | 필터 여러 개에 값이 있음 | 목록을 본다 | 모든 조건을 동시에 만족하는 포지션만 남는다(AND) | [기획] 프로토타입 `filter(…&&…)` |
| AC18 | R6 | 입력 칸에 글자를 입력하는 중 | 한 글자를 입력한다 | 별도 버튼 없이 입력할 때마다 결과 영역(표 제목과 표)만 다시 그려진다. 입력 칸 요소는 다시 만들어지지 않고 포커스와 입력 위치가 유지된다. 선택 상자는 값을 바꾸는 즉시 결과 영역만 다시 그려지고, 선택 상자 요소가 바뀌지 않아 포커스가 그대로 남는다 | [기획] 프로토타입 `oninput=…rerenderKeep(this)`, `onchange=…render()`. 결과 영역만 다시 그리는 것은 [답변 Q14] |
| AC19 | R7 | All 뷰 | 표 머리를 본다 | 열이 Position · Investor · Hold · Market · Collateral · Debt · LTV · Liq. price · Grade · Status · Rate 순서다 | [기획] 1단계 화면 TABLE |
| AC20 | R7 | 행 하나 | Position, Investor, Hold 칸을 본다 | Position 칸은 `id`를 글자로 한 링크(AC32), Investor 칸은 "`inv` · `name`"이다. Hold 칸은 `hold`가 참이면 "Hold" 배지(bad 색조), 거짓이면 "—"이다. Hold는 표시만 하며 누를 수 없다 | [기획] §5.4 "Hold — Compliance Hold 표시만", 프로토타입 `p.hold?B("Hold","bad"):"—"`. 링크는 [답변 Q13] |
| AC21 | R7 | 행 하나 | Market 칸을 본다 | "`col` · 만기일의 MM-DD · D-day 표기"다. D-day 표기는 D-day ≥ 0이면 "D-n", 음수면 "D+n"(n은 절댓값)이다 | [기획] 프로토타입 `${m.col} · ${m.mat.slice(5)} · ${ddl(m.mat)}`, 00-common 8장 `ddl` |
| AC22 | R7 | 행 하나 | Collateral, Debt 칸을 본다 | Collateral 칸은 "수량 · 평가액 USD"이며 수량(`qty`)과 평가액(`qty` × 담보 `price`)을 각각 천 단위 구분, 소수 0자리로 보인다. Debt 칸은 `debt`(만기 상환액)를 천 단위 구분, 소수 2자리로 보인다. 수량에 소수가 있으면 AC37의 표시 반올림(소수 0자리에서 절반을 0에서 먼 쪽으로 올림)을 쓴다 | [기획] §5.4 "Debt — 만기 상환액", 프로토타입 `fmt(p.qty,0) · fmt(p.qty*pr,0) USD`, `fmt(p.debt)`. 수량 반올림은 [답변 Q29] |
| AC23 | R7 | 행 하나 | LTV 칸을 본다 | LTV가 있으면 소수 1자리 + "%", 없으면 "—"다 | [기획] 프로토타입 `l?fmt(l,1)+"%":"—"` |
| AC24 | R7 | 행 하나 | Liq. price 칸을 본다 | `debt` > 0이고 담보 평가액 > 0이면 청산가 = `debt` ÷ (`qty` × `lltv` ÷ 100)를 천 단위 구분, 소수 3자리로 보이고 " · " 뒤에 (청산가 − 현재 가격) ÷ 현재 가격 × 100을 소수 1자리 + "%"로 보인다(음수는 "-" 부호, 양수는 부호 없음. 반올림한 값이 0이면 부호 없이 "0.0%"). `debt` ≤ 0이거나 담보 평가액이 0(`qty` 0 또는 담보 `price` 0)이면 "—"다. `status`와 무관하게 같은 규칙이다(Liquidated이고 `debt` > 0이면 숫자로 보인다) | [기획] 00-common 8장 `liqPrice`, 프로토타입 `fmt(lp,3)+" · "+fmt((lp-pr)/pr*100,1)+"%"`. 평가액 0은 [답변 Q1], Liquidated는 [답변 Q7], "0.0%"는 [답변 Q15], [답변 Q20] |
| AC25 | R7 | 행 하나 | Status 칸을 본다 | `status` 값(Active, Repaid, Liquidated)을 보인다. `liqN` > 0이면 그 아래 줄에 "liquidated ×`liqN`"을 흐린(muted) 글자로 보인다 | [기획] §5.4 "부분 청산 이력은 'liquidated ×N' 회색", 프로토타입 `p.liqN?…muted…` |
| AC26 | R7 | 행 하나 | Rate 칸을 본다 | `rate`가 있고 0이 아니면 저장된 숫자 그대로 + "%"(자릿수를 맞추지 않음), 없거나 0이면 "—"다 | [기획] 프로토타입 `p.rate?p.rate+"%":"—"`. 0은 [답변 Q16] |
| AC27 | R8 | Grade가 있는 행 | Grade 칸을 본다 | 담보의 오라클 상태에 따라 Grade 배지 뒤에 배지를 최대 1개 더한다. ① `oraclePaused[담보]`가 참 → "Price paused"(bad) ② 아니고 지연으로 세는 상태 → "Price delayed"(warn) ③ 아니고 담보 피드가 "24/5"이며 `equityOpen`이 거짓 → "Market closed"(neu) ④ 그 밖 → 더하지 않는다 | [기획] 정책 "오라클 지연", 00-common 8장 "Paused가 Delayed보다 우선", 프로토타입 Grade 칸 |
| AC28 | R8 | 오라클 지연 판정 | 지연으로 셀지 정한다 | `oracleDelay[담보]`가 참이고, "담보 피드가 24/5이며 `equityOpen`이 거짓"이 아닐 때만 지연으로 센다 | [기획] 정책 "주식 피드(24/5)면 장중에만 판정 — 장외에는 … 지연으로 세지 않는다", 00-common 8장 `delayCounted` |
| AC29 | R9 | 필터 결과 목록 | 순서를 본다 | 행을 세 묶음으로 나눠 ①, ②, ③ 순서로 놓는다. ① `status` Active, `debt` > 0, 담보 평가액 0인 행(Liquidatable, 청산가 표시 "—") ② 청산가가 있는 행(AC24에서 숫자를 보이는 행): 청산가까지 거리 = (현재 가격 − 청산가) ÷ 현재 가격이 작은 행부터 ③ 그 밖에 청산가가 없는 행(Repaid, `debt` ≤ 0, 평가액 0인 Liquidated 등). 거리가 같은 행끼리와 같은 묶음(①, ③) 안의 행끼리는 `positions` 배열 순서를 유지한다. 거리 비교는 반올림하지 않은 정확한 값(AC37)으로 한다 | [기획] §5.2, 프로토타입 `list.sort`. ①은 [답변 Q1], Liquidated는 [답변 Q7], 같은 값의 순서는 [답변 Q5]. 마지막 문장은 [답변 Q20] |
| AC30 | R10 | 필터 결과 | 표 제목을 본다 | 표 제목이 "Positions · N"이고 N은 필터 결과 건수다. N이 0이면 표에 "No results" 한 행만 보인다 | [기획] 1단계 화면 "H2: Positions · 8", FND-001 `table` 빈 목록 |
| AC31 | R11 | 행 하나 | 행 강조를 본다 | Grade가 Liquidatable인 행은 위험 강조, Caution인 행은 경고 강조를 행 배경과 LTV 칸 글자(굵게, font-weight 700)에 적용한다. 다른 행은 강조하지 않는다. 강조 색은 Grade 배지 글자와 함께 쓰인다 | [기획] 프로토타입 `hl-bad`, `hl-warn`, `t-bad b`, `t-warn b`. 굵기 700은 [답변 Q30]. 마지막 문장은 [코드] CLAUDE.md 화면 규칙 "색만으로 상태를 구분하지 않고 글자나 배지를 함께 쓴다" |
| AC32 | R12 | All 뷰 | Position 칸의 링크를 누르거나 Tab으로 링크에 가서 Enter를 누른다. 또는 행의 다른 곳을 마우스로 누른다 | 그 행의 `id`를 담은 Position Detail 화면 주소(BRW-004, 화면 주소는 FND-001)로 이동한다. 이 AC는 주소 이동까지만 판정한다(대상 화면이 구현 전이면 FND-001의 "Not built yet.") | [기획] 이번 범위, 프로토타입 `go('position',{id:'${p.id}'})`. 링크와 마우스 보조는 [답변 Q13], 판정 범위는 [답변 Q11] |
| AC33 | R13 | All 뷰 | [Export CSV]를 누른다 | 토스트 "CSV exported"를 보인다. 파일을 만들거나 내려받지 않고, 필터 · 목록 · 요약 카드는 바뀌지 않는다 | [기획] 이번 범위 "[Export CSV]". 동작은 [답변 Q2] |
| AC34 | R4 | All 뷰 | 요약 카드의 금액 줄을 본다 | Caution 카드의 금액 줄은 경고(warn) 색조, Liquidatable 카드의 금액 줄은 위험(bad) 색조다. Safe 카드와 Normal 카드의 금액 줄에는 색조를 주지 않는다 | [기획] 프로토타입 `stat("Safe")`, `stat("Normal")`, `stat("Caution","warn")`, `stat("Liquidatable","bad")`(`class="x ${t}"`) |
| AC35 | R6 | All 뷰 | 필터 입력 칸을 본다 | Position ID 입력 칸의 id는 `bq`, Investor ID / Name 입력 칸의 id는 `binv`다 | [답변 Q31] (CLAUDE.md "모든 입력 컨트롤에 고정 id") |
| AC36 | R3, R8 | 담보의 오라클이 일시 정지, 지연, 장외 중 하나 | LTV, Grade, 청산가, 정렬, 요약 카드를 구한다 | 오라클 상태와 무관하게 지금 저장된 `price`로 계산한다(지연 전 마지막 Grade를 쓰지 않는다). 오라클 상태는 AC27의 배지로만 보인다 | [답변 Q3] |
| AC37 | R3, R4 | 포지션 계산 | Grade 경계를 비교하고 금액을 구한다 | Grade 경계 비교는 `debt` × 100과 담보 평가액 × 경계값(`lltv`, `a1`, `max`)을 정확한 값으로 비교한다(부동소수 오차로 경계 반대쪽에 놓이지 않는다). 담보 평가액(`qty` × `price`), LTV, 청산가, 청산가 거리 %는 정확한 값(정확한 유리수 몫. 중간 반올림이나 자르기를 하지 않는다)으로 구하고, Grade 비교와 정렬도 그 정확한 값으로 한다. 요약 카드 금액 합계는 `debt`를 정확한 십진 값으로 더해 구한다. 반올림은 표시할 때 표시 소수 자릿수에서 한 번만 하며, 절반을 0에서 먼 쪽으로 올리고, 반올림 결과가 0이면 부호 없이 보인다. 카드 금액과 Collateral 칸 수량(`qty`)의 표시 반올림도 같은 규칙이다 | [답변 Q9], 정확한 값 · 중간 반올림 없음 · 표시 반올림은 [답변 Q20](EARN-001 Q30 · Q31의 비율 표시와 같은 방식). 카드 금액에 같은 반올림 규칙을 쓰는 것은 [답변 Q31], 수량은 [답변 Q29] |
| AC38 | R6 | 필터 값을 바꾼 상태 | 다른 메뉴를 눌렀다가 Borrow 메뉴를 다시 누른다 | 필터 5개가 AC11의 처음 값이다. 탭은 주소에 담긴 탭만 복원한다(세부 시점은 FND-001) | [답변 Q6] |
| AC39 | R1 | Borrow 화면 주소의 탭 값이 All, Maturity, Liquidation과 정확히 같지 않음(대소문자 포함) | 그 주소로 연다 | All 탭이 선택된 All 뷰를 열고, 주소의 탭 값을 All로 고친다. 고칠 때 브라우저 이력을 늘리지 않는다(replace) | [답변 Q11] |
| AC40 | R5 | All 뷰 | 키보드로 요약 카드를 누른다 | 요약 카드 4개는 버튼이라 Tab으로 차례로 갈 수 있고, Enter와 Space로 누르면 AC10과 같은 결과다. 카드에는 선택 상태를 따로 보이지 않는다. 카드로 건 Grade 필터는 Grade 선택 상자를 "All"로 바꿔야만 풀린다 | [답변 Q13] |
| AC41 | R6 | 텍스트 필터 입력 칸 | IME로 한글을 조합하며 입력한다 | 조합 중(`compositionstart`부터 `compositionend` 전까지)에는 목록을 거르지 않고, `compositionend` 뒤에 완성된 값으로 거른다. 입력 칸 요소는 다시 만들어지지 않는다 | [답변 Q14] |
| AC42 | R7 | `id`, `inv`, `name`, 마켓 이름이 칸 폭보다 긴 행 | Position, Investor, Market 칸을 본다 | 줄바꿈하지 않고 말줄임으로 보이며, 그 칸의 `title` 속성에 전체 값을 담는다 | [답변 Q18] |
| AC43 | R6 | Position ID, Investor ID / Name 입력 칸 | 500자를 넘게 입력하거나 붙여 넣는다 | 입력 칸에 `maxlength` 500이 있어 500자(JS `length`)까지만 들어간다 | [답변 Q18] |
| AC44 | R1, R13 | Maturity 탭 또는 Liquidation 탭이 선택됨 | 페이지 머리를 보고 [Export CSV]를 누른다 | 제목 "Borrow — Positions", [Export CSV] 버튼 1개, 탭 3개가 All 뷰와 같게 보인다. [Export CSV]를 누르면 AC33과 같이 토스트 "CSV exported"만 보인다. 페이지 머리(제목, [Export CSV], 탭 줄)는 어느 탭에서도 화면에 한 벌만 있다. BRW-002, BRW-003 구현 전에는 두 탭의 본문 자리에 "Not built yet." 글자 하나만 보이고, 본문 자리에 제목이나 탭 줄을 다시 그리지 않는다. 구현 뒤 두 탭의 본문은 BRW-002, BRW-003이 판정한다 | [답변 Q21]. 누른 결과는 [답변 Q2] |
| AC45 | R5 | 요약 카드에 키보드 포커스가 있음 | 카드를 Enter, Space 또는 마우스로 누른다 | 카드 버튼 요소가 다시 만들어지지 않고 키보드 포커스가 누른 카드에 그대로 남는다. 바뀌는 것은 Grade 선택 상자(`bg`)의 값과 결과 영역(표 제목과 표)뿐이다 | [답변 Q25] |
| AC46 | R13 | All, Maturity, Liquidation 중 어느 탭 | 페이지 머리의 [Export CSV] 버튼을 본다 | 버튼의 id는 `brw-csv`다 | [답변 Q26] |
| AC47 | R6 | Market 선택 상자의 값이 현재 선택지에 없음(데이터가 바뀌어 고른 마켓이 사라지거나 표시 이름이 바뀜) | 목록을 본다 | Market, Grade, Status 세 선택 상자 값을 모두 "All"로 보고 거른다. Position ID, Investor ID / Name 두 텍스트 필터 값은 그대로 적용한다. Market 값이 선택지에 있으면 그 선택지의 마켓 `id`로 거른다(AC14) | [답변 Q27] |
| AC48 | R7 | 1280px 폭 화면, 또는 긴 값이 있는 행 | 표의 칸 배치를 본다 | 말줄임 칸의 최대 폭은 Position 90px, Investor 150px, Market 150px이다. Collateral, Liq. price, Grade 칸은 줄바꿈을 허용하되 Grade 칸의 배지 하나하나는 배지 안에서 줄바꿈하지 않는다. 1280px 폭에서 SAMPLE의 표는 가로 스크롤 없이 표 영역에 들어온다. 그보다 긴 값이 오면 표는 `.table-wrap` 안에서만 가로로 스크롤된다 | [답변 Q28] |
| AC49 | R6 | Market 값은 선택지에 있거나 "All"이고, 화면 조작 상태에 저장된 Grade 값이 선택지(All · Safe · Normal · Caution · Liquidatable) 밖이거나 Status 값이 선택지(All · Active · Repaid · Liquidated) 밖임(화면의 선택 상자와 카드로는 만들 수 없는 값) | 목록을 본다 | 선택지 밖인 그 값만 "All"로 보고 거르며, 그 선택 상자도 "All"로 보인다. 나머지 선택 상자 값과 Position ID, Investor ID / Name 두 텍스트 필터 값은 그대로 적용한다. 예: Market 유효, Grade 선택지 밖, Status "Repaid"이면 Grade 조건 없이 Market과 Status "Repaid"로 거른다 | [답변 Q32] |
| AC50 | R6 | AC47 경우(저장된 Market 값이 선택지에 없음) 또는 AC49 경우 | ① 필터를 바꾸지 않은 채 데이터가 다시 바뀌어 그 마켓이 선택지에 돌아온다 ② 필터 하나(선택 상자, 텍스트 입력 칸, 요약 카드)를 바꾼다 | 다시 그릴 때는 AC47, AC49대로 해당 선택 상자를 "All"로 보이고 "All"로 거르지만, 화면 조작 상태에 저장된 값(사라진 마켓 값, 이전 Grade · Status 값)은 바꾸지 않는다. ① 그래서 그 마켓이 선택지에 돌아오면 저장된 예전 Market · Grade · Status 값이 다시 적용된다. ② 필터 하나를 바꾸는 순간 저장된 값을 먼저 AC47, AC49 규칙으로 "All"로 바꾼 값(텍스트 필터 두 개는 그대로)으로 바꾼 뒤 바꾼 값 하나를 덮어써 저장한다. 그 뒤에는 그 마켓이 선택지에 돌아와도 예전 값이 다시 적용되지 않는다 | [답변 Q33] |

### 4.1 예시

기준 데이터는 `web/data/sample.js`의 `SAMPLE`(기준 시각 2026-11-17T08:00:00Z, 가격 ACRED 9.12, BUIDL 1, tAAPL 230, `oracleDelay` BUIDL · tAAPL 참, `oraclePaused` tAAPL 참, `equityOpen` 거짓)이다. "변경:"이 붙은 행은 표시한 값만 바꾼 데이터다.

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | SAMPLE, 필터 없음 | 요약 카드: Safe 3 · USDC 20,300 / Normal 0 · USDC 0 / Caution 3 · USDC 19,955 / Liquidatable 1 · USDC 2,700 | AC8 |
| EX2 | SAMPLE, 필터 없음 | 표 제목 "Positions · 8", 행 순서 POS-0091, POS-0066, POS-0061, POS-0084, POS-0110, POS-0077, POS-0102, POS-0070 | AC29, AC30 |
| EX3 | EX2의 POS-0091 행 | INV-0201 · Investor B / Hold 배지 / ACRED · 12-09 · D-22 / 520 · 4,742 USD / 2,700.00 / 56.9% / 9.441 · 3.5% / Liquidatable 배지 / Active / 9.2% · 위험 강조 | AC5, AC20–AC24, AC26, AC31 |
| EX4 | EX2의 POS-0066 행 | INV-0201 · Investor B / Hold 배지 / ACRED · 11-20 · D-3 / 700 · 6,384 USD / 3,310.50 / 51.9% / 8.599 · -5.7% / Caution 배지 / Active / 9% · 경고 강조 | AC5, AC20–AC24, AC26, AC31 |
| EX5 | EX2의 POS-0061 행 | INV-0150 · Investor E / — / ACRED · 11-20 · D-3 / 2,600 · 23,712 USD / 12,040.00 / 50.8% / 8.420 · -7.7% / Caution 배지 / Active / 8.9% | AC5, AC22–AC24 |
| EX6 | EX2의 POS-0084 행 | INV-0176 · Investor A / — / ACRED · 12-09 · D-22 / 1,000 · 9,120 USD / 4,604.30 / 50.5% / 8.371 · -8.2% / Caution 배지 / "Active" 아래 흐린 글자 "liquidated ×1" / 9.4% | AC25 |
| EX7 | EX2의 POS-0110 행 | INV-0251 · Investor F / — / tAAPL · 12-31 · D-44 / 20 · 4,600 USD / 1,800.00 / 39.1% / 163.636 · -28.9% / Safe 배지 + "Price paused" 배지 / Active / 8.6% | AC27 |
| EX8 | EX2의 POS-0077 행 | INV-0233 · Investor C / — / BUIDL · 03-09 · D-112 / 50,000 · 50,000 USD / 17,500.00 / 35.0% / 0.700 · -30.0% / Safe 배지 + "Price delayed" 배지 / Active / 9.8% (LTV 35.0%가 BUIDL `max` 35와 같으므로 Normal이 아니라 Safe) | AC5, AC27, AC28 |
| EX9 | EX2의 POS-0102 행 | INV-0240 · Investor D / — / ACRED · 03-09 · D-112 / 300 · 2,736 USD / 1,000.00 / 36.5% / 6.061 · -33.5% / Safe 배지 / Active / 9% | AC5, AC24 |
| EX10 | EX2의 POS-0070 행 | INV-0233 · Investor C / — / ACRED · 11-20 · D-3 / 0 · 0 USD / 0.00 / — / — / — / Repaid / 9.1% | AC6, AC23, AC24 |
| EX11 | Position ID "pos-01" | POS-0110, POS-0102 (2건) | AC12, AC29 |
| EX12 | Investor ID / Name "investor c" | POS-0077, POS-0070 (2건) | AC13 |
| EX13 | Market 선택지 | All, ACRED · 2026-10-31, tAAPL · 2026-12-31, ACRED · 2026-11-20, ACRED · 2026-12-09, ACRED · 2027-03-09, BUIDL · 2027-03-09 (MKT-0909, MKT-0612는 Unregistered라 없음) | AC14 |
| EX14 | Market "ACRED · 2026-11-20" | POS-0066, POS-0061, POS-0070 (3건, 청산가 없는 POS-0070이 마지막) | AC14, AC29 |
| EX15 | Caution 카드를 누름 | Grade 선택 상자 "Caution", 목록 POS-0066, POS-0061, POS-0084 (제목 "Positions · 3"), 요약 카드 값은 EX1 그대로 | AC9, AC10 |
| EX16 | Normal 카드를 누름 | Grade 선택 상자 "Normal", 제목 "Positions · 0", 표에 "No results" 한 행 | AC10, AC30 |
| EX17 | Status "Repaid" | POS-0070 (1건) | AC16 |
| EX18 | Grade "Safe", Status "Active", Investor ID / Name "investor d" | POS-0102 (1건) | AC17 |
| EX19 | 변경: POS-0084의 `debt`를 4104, 3648, 3649, 5016으로 각각 바꿈(담보 평가액 9,120, ACRED `max` 40 · `a1` 45, 마켓 `lltv` 55) | LTV와 Grade: 4104 → 45.0% Caution / 3648 → 40.0% Safe / 3649 → 40.0% Normal / 5016 → 55.0% Liquidatable | AC5, AC23 |
| EX20 | 변경: MKT-1031(ACRED, 만기 2026-10-31, `lltv` 55)에 Active 포지션 추가, `qty` 1000, `debt` 2736 | Market 칸 "ACRED · 10-31 · D+17", LTV 30.0%, Grade Liquidatable(만기 경과), Liquidatable 카드 건수 +1 · 금액 +2,736 | AC5, AC8, AC21 |
| EX21 | 변경: `oraclePaused.tAAPL` 거짓 (`oracleDelay.tAAPL` 참, `equityOpen` 거짓 그대로) | POS-0110 Grade 칸: Safe 배지 + "Market closed" 배지 | AC27, AC28 |
| EX22 | 변경: `oraclePaused.tAAPL` 거짓, `equityOpen` 참 | POS-0110 Grade 칸: Safe 배지 + "Price delayed" 배지 | AC27, AC28 |
| EX23 | 변경: POS-0084(MKT-1209, `lltv` 55)의 `qty` · `debt`를 225 · 1128.6, 100 · 364.8로 각각 바꿈 | 225 · 1128.6 → Collateral "225 · 2,052 USD", LTV "55.0%", Grade Liquidatable / 100 · 364.8 → Collateral "100 · 912 USD", LTV "40.0%", Grade Safe | AC5, AC37 |
| EX24 | 변경: POS-0102의 `qty`를 0으로 바꿈 | POS-0102 행: Collateral "0 · 0 USD", LTV "—", Liq. price "—", Liquidatable 배지, 위험 강조. 행 순서 POS-0102, POS-0091, POS-0066, POS-0061, POS-0084, POS-0110, POS-0077, POS-0070. 요약 카드 Safe 2 · USDC 19,300 / Normal 0 · USDC 0 / Caution 3 · USDC 19,955 / Liquidatable 2 · USDC 3,700 | AC5, AC8, AC24, AC29 |
| EX25 | 변경: POS-0070의 `status`를 Liquidated, `debt`를 500으로 바꿈(`qty` 0 그대로). 다음으로 `qty`도 100으로 바꿈 | `qty` 0 → Debt "500.00", LTV "—", Liq. price "—", Grade "—", 목록 맨 뒤 / `qty` 100 → Collateral "100 · 912 USD", LTV "54.8%", Liq. price "9.091 · -0.3%", Grade "—", 강조 없음, 행 순서 POS-0091, POS-0070, POS-0066, POS-0061, POS-0084, POS-0110, POS-0077, POS-0102 | AC6, AC24, AC29 |
| EX26 | 변경: `today`를 2026-11-19T23:59:59Z, 2026-11-20T00:00:00Z로 각각 바꿈 | 2026-11-19T23:59:59Z → POS-0066, POS-0061 Market 칸 "ACRED · 11-20 · D-1", Grade Caution / 2026-11-20T00:00:00Z → 같은 두 행 Market 칸 "ACRED · 11-20 · D-0", Grade Liquidatable | AC5, AC21 |
| EX27 | 변경: POS-0084의 `debt`를 5014.9로 바꿈 | LTV "55.0%", Grade Caution(`debt` × 100 = 501,490 < 평가액 9,120 × 55 = 501,600), Liq. price "9.118 · 0.0%", 경고 강조 | AC24, AC37 |
| EX28 | 변경: POS-0102의 `rate`를 0으로 바꿈 | POS-0102 Rate 칸 "—" | AC26 |
| EX29 | 변경: `markets`의 MKT-1209 바로 뒤에 MKT-1209B(`col` ACRED, `mat` 2026-12-09, `lltv` 60, `status` Active)를 더함 | Market 선택지: All, ACRED · 2026-10-31, tAAPL · 2026-12-31, ACRED · 2026-11-20, ACRED · 2026-12-09 · MKT-1209, ACRED · 2026-12-09 · MKT-1209B, ACRED · 2027-03-09, BUIDL · 2027-03-09. "ACRED · 2026-12-09 · MKT-1209"를 고르면 POS-0091, POS-0084(2건), "ACRED · 2026-12-09 · MKT-1209B"를 고르면 0건 | AC14 |
| EX30 | Position ID "  pos-01  "(앞뒤 공백 2칸씩), 다음으로 "   "(공백만) | "  pos-01  " → POS-0110, POS-0102 (2건) / "   " → 8건 전체, 제목 "Positions · 8" | AC12, AC30 |
| EX31 | 변경: POS-0084의 `debt`를 4099.44로 바꿈(담보 평가액 9,120, 정확한 LTV 44.95%. 부동소수로 계산하면 44.94999…%) | LTV "45.0%"("44.9%"가 아니다), Grade Normal(`debt` × 100 = 409,944 < 9,120 × 45 = 410,400, > 9,120 × 40 = 364,800), Liq. price "7.454 · -18.3%", 강조 없음. 행 순서는 EX2와 같다. 요약 카드 Safe 3 · USDC 20,300 / Normal 1 · USDC 4,099 / Caution 2 · USDC 15,351 / Liquidatable 1 · USDC 2,700 | AC8, AC23, AC24, AC29, AC37 |
| EX32 | 변경: POS-0102의 `qty`를 2.5로 바꿈(담보 평가액 2.5 × 9.12 = 22.8) | POS-0102 Collateral 칸 "3 · 23 USD" | AC22, AC37 |

## 5. 인터페이스·데이터 변경

- API, DB 스키마, 이벤트, 컨트랙트 함수: 없음. 데이터는 `web/data/sample.js`의 `SAMPLE`에서 받는다(00-common 7장).
- 읽는 필드(이름과 뜻을 바꾸지 않는다)
  - `today`, `price`, `oracleDelay`, `oraclePaused`, `equityOpen`
  - `collat[]`: `a`, `max`, `a1`, `feed`
  - `markets[]`: `id`, `col`, `mat`, `lltv`, `status`
  - `positions[]`: `id`, `inv`, `name`, `hold`, `mkt`, `qty`, `debt`, `rate`, `status`, `liqN`
  - 상수 `GT`
- 화면 이동: Position Detail로 가는 화면 주소(포지션 `id`를 담는다)와 Borrow 화면의 탭 주소는 FND-001이 정한다. 탭을 바꾸거나 세 탭 밖의 탭 값을 고칠 때 주소는 replace로 쓴다(AC2, AC39).
- 추가 필드: 없음. 오라클 지연 중에도 현재 저장 가격으로 계산하므로(Q3) "마지막 Grade" 필드를 두지 않는다.
- CSV 파일: 없음. [Export CSV]는 토스트 "CSV exported"만 보인다(Q2).

### 5.1 입력 계약

- 보장하는 곳: 앞단. 형식 검증은 `web/data/` 모듈 경계(나중에 백엔드 응답 스키마 검증)가 하고, 이 화면은 형식이 맞는 입력만 받는다. 형식 이탈 입력의 처리는 이 스펙의 범위 밖이다 [답변 Q1]
- 앞단이 보장하는 것: 모든 포지션의 `mkt`가 `markets`에 있고, 그 마켓의 `col`이 `collat`과 `price`에 있다. 숫자 필드(`qty`, `debt`, `rate`, `price`, `lltv`, `a1`, `max`, `liqN`)는 숫자, `hold` · `oracleDelay` · `oraclePaused` · `equityOpen`은 불리언, `id` · `inv` · `name`은 문자열이다. 포지션 `id`와 마켓 `id`는 중복되지 않고, 마켓 `lltv`는 0보다 크며, `today`와 `mat`은 날짜 형식이다 [답변 Q1]. `qty`, `price`, `debt`는 0 이상의 유한한 수, `a1`, `max`는 0보다 큰 유한한 수다 [답변 Q22]. `qty`, `price`, `debt`는 소수 6자리 이하, `rate`는 0 이상, `liqN`은 0 이상의 정수이고, `lltv`, `rate`, `liqN`도 유한한 수다. 이 화면은 계약 안의 값을 자르지 않고 정확히 계산한다(AC37) [답변 Q23]. 마켓 `lltv`는 예시 데이터와 같은 % 값이며 0보다 크고 100 이하다 [답변 Q24]
- 이 화면이 처리하는 값(형식 안의 값)
  - 포지션 목록이 빈 배열(6장)
  - `rate`가 없거나 0("—", AC26)
  - `notice` 등 이 화면이 쓰지 않는 필드의 누락(영향 없음)
  - 담보 `feed`가 없음(24/5 피드가 아닌 것으로 본다, 00-common 8장 `is245`)
  - `qty` 0 또는 담보 `price` 0(담보 평가액 0. AC5, AC24, AC29) [답변 Q1]

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 |
|---|---|
| 포지션이 하나도 없음 | 요약 카드 4개 모두 건수 0, "USDC 0". 표 제목 "Positions · 0", 표에 "No results" 한 행 [기획] FND-001 `table` |
| 필터에 맞는 포지션이 없음 | 표 제목 "Positions · 0", 표에 "No results" 한 행. 요약 카드는 바뀌지 않는다 [기획] 프로토타입 |
| 입력 칸에 `<`, `"`, `&` 같은 특수 문자를 입력 | 글자 그대로 비교해 필터하고, 화면에 HTML로 해석되지 않고 글자로 보인다 [코드] CLAUDE.md 화면 규칙 `esc()` |
| 입력 칸 앞뒤 공백 | FND-001 R23 `matchText`대로 앞뒤 공백을 지운 뒤 포함 비교한다. 공백만 입력하면 거르지 않는다(AC12, AC13, EX30) [답변 Q19] |
| 만기가 지난 마켓의 Active 포지션 | LTV와 무관하게 Liquidatable, Market 칸 "D+n" [기획] §5.4 "또는 만기 경과" |
| 오라클 일시 정지 · 지연 · 장외 | AC27, AC28대로 배지를 보인다 [기획] 정책. Grade, LTV, 청산가, 정렬, 요약 카드는 현재 저장 가격으로 계산한다(AC36) [답변 Q3] |
| 주말 · 공휴일 | 장중 여부는 `equityOpen` 값만 따른다. 공휴일 판정은 이 값을 만드는 쪽(백엔드)이 맡는다 [답변 Q8] |
| 청산가까지 거리가 같은 행이 여럿, 또는 청산가가 없는 행이 여럿 | `positions` 배열 순서를 유지한다(AC29) [답변 Q5] |
| 담보 평가액이 0(`qty` 0 또는 담보 `price` 0)인데 `debt` > 0인 Active 포지션 | Grade Liquidatable, LTV · Liq. price "—", 목록 맨 앞(AC5, AC24, AC29) [답변 Q1] |
| 참조 마켓 · 담보 · 가격이 없음, 숫자 · 불리언 필드의 형식 오류, `id` 중복, `lltv` 0, 날짜 형식 오류 | 입력 계약 밖(5.1). 앞단이 막는다 [답변 Q1] |
| `qty` · `price` · `debt`가 음수(담보 평가액 음수 포함), `a1` · `max`가 0 이하, 숫자 필드가 NaN · Infinity | 입력 계약 밖(5.1). 이 화면은 따로 처리하지 않는다 [답변 Q22] |
| `qty` · `price` · `debt`의 소수가 6자리를 넘음, `rate`가 음수, `liqN`이 음수이거나 정수가 아님 | 입력 계약 밖(5.1). 이 화면은 따로 처리하지 않는다 [답변 Q23] |
| 마켓 `lltv`가 100을 넘음 | 입력 계약 밖(5.1). 이 화면은 따로 처리하지 않는다 [답변 Q24] |
| 담보 평가액이 소수 6자리를 넘거나(`qty` × `price`, 최대 12자리), LTV · 청산가 · 청산가 거리 %가 끝나지 않는 소수 | 자르거나 중간 반올림하지 않은 정확한 값으로 Grade를 비교하고 정렬하며, 표시할 때만 한 번 반올림한다(AC37) [답변 Q20], [답변 Q23] |
| Liquidated 상태인데 `debt` > 0 (부족액 남음) | Grade "—". 담보 평가액 > 0이면 LTV와 청산가를 숫자로 보이고 청산가 거리로 정렬한다. 평가액이 0이면 LTV · 청산가 "—"이고 목록 맨 뒤다(AC24, AC29) [답변 Q7] |
| `lp` 역할 사용자 | Borrow 화면에 들어올 수 없다. 메뉴와 역할 전환은 FND-001이 정한다 [기획] 00-common 4장 "`lp` 역할은 LP Console만 본다" |
| 외부 호출 실패 | 이 화면은 외부 호출을 하지 않는다. 데이터는 `web/data/`에서 받는다 [기획] 00-common 7장 "실제 체인 조회와 백엔드 연동은 이번 범위 밖" |
| 같은 요약 카드를 여러 번 누름 | 한 번 누른 것과 같은 상태다 [기획] 프로토타입 `UI.f.b.gr=x` |
| [Export CSV]를 연달아 누름, 내보내기 실패 | 누를 때마다 토스트 "CSV exported"를 보이고 파일은 만들지 않는다. 파일을 만들지 않으므로 내보내기 실패가 없다 [답변 Q2] |
| 같은 투자자 · 같은 마켓에 종결된 포지션과 새 포지션이 함께 있음 | 포지션 `id`마다 한 행씩 따로 보인다 [기획] 정책 "포지션 = 투자자 · 마켓 단위 1개. 종결 뒤 다시 담보를 넣으면 새 ID", 프로토타입 `S.positions` 행마다 `tr` |
| LTV가 Grade 경계값과 수학적으로 같은데 부동소수 계산 오차가 생길 수 있음 | 정확한 십진 값으로 비교해 경계값 쪽 Grade가 된다(AC37, EX23) [답변 Q9] |
| 만기일 당일(00:00 UTC 이후) | 만기 경과로 Liquidatable, Market 칸 "D-0". 만기 전날(UTC)은 "D-1"이고 만기 경과가 아니다(AC5, EX26) [답변 Q10] |
| 대상 탭 화면, Position Detail이 아직 구현되지 않음 | 탭과 행 이동은 주소 이동까지만 하고, 대상이 없으면 FND-001의 "Not built yet."을 보인다(AC2, AC32) [답변 Q11]. Maturity · Liquidation 탭에서도 페이지 머리와 [Export CSV]는 All 뷰와 같게 한 벌만 보이고, BRW-002 · BRW-003 구현 전 두 탭의 본문 자리에는 "Not built yet." 글자 하나만 보인다(AC44) [답변 Q21] |
| 화면 주소의 탭 값이 세 탭 밖 | All 탭을 열고 주소를 replace로 고친다(AC39) [답변 Q11] |
| `col · mat`이 같은 마켓이 둘 이상 | 선택지에 마켓 `id`를 덧붙여 구분하고 마켓 `id`로 거른다(AC14, EX29) [답변 Q12] |
| Unregistered 마켓에 포지션이 있음 | Market 선택지에 그 마켓이 없으므로 Market 필터가 All일 때만 보인다(AC14 선택지 규칙) [기획] 프로토타입 `S.markets.filter(m=>m.status!=="Unregistered")` |
| 키보드로 요약 카드나 행을 누름 | 카드는 버튼(Tab, Enter, Space, AC40), 행은 Position 칸 링크(Tab, Enter, AC32). 행의 다른 곳 클릭은 마우스용 보조다 [답변 Q13] |
| 한글 등 조합 입력 중 | 조합 중에는 거르지 않고 `compositionend` 뒤에 거른다(AC41) [답변 Q14] |
| 청산가 거리 %가 -0.05% 초과 0% 미만 | "0.0%"로 보인다(AC24, AC37, EX27) [답변 Q15], [답변 Q20] |
| 표시 자릿수 바로 아래 자리가 정확히 5 | 정확한 값에서 0에서 먼 쪽으로 올린다. 부동소수 오차로 내려가지 않는다(AC37, EX31) [답변 Q20] |
| `rate`가 0 | Rate 칸 "—"(AC26, EX28) [답변 Q16] |
| 포지션이 매우 많음 | 페이지 나눔 없이 모두 한 표에 그린다. 표 제목 N은 필터 뒤 보이는 건수다(AC30) [답변 Q17] |
| 긴 `id`, `inv`, `name`, 마켓 이름 | 말줄임으로 보이고 `title` 속성에 전체 값을 담는다(AC42). 표 전체의 가로 넘침은 `.table-wrap` 안에서만 스크롤된다 [답변 Q18]. 말줄임 칸 최대 폭은 Position 90px, Investor 150px, Market 150px이고, Collateral · Liq. price · Grade 칸은 줄바꿈을 허용한다(AC48) [답변 Q28] |
| Market 선택 상자 값이 선택지에 없음(데이터 변경으로 마켓이 사라지거나 이름이 바뀜) | Market, Grade, Status 값을 모두 "All"로 보고, 텍스트 필터 두 개는 그대로 적용한다(AC47) [답변 Q27] |
| Market 값은 선택지에 있는데 저장된 Grade 또는 Status 값이 선택지 밖 | 선택지 밖인 그 값만 "All"로 보고 거르며 그 선택 상자도 "All"로 보인다. 나머지 선택 값과 텍스트 필터 두 개는 그대로 적용한다(AC49) [답변 Q32] |
| AC47 · AC49 경우에서 필터를 바꾸지 않은 채 사라진 마켓이 선택지에 돌아옴 | 저장된 값은 바꾸지 않았으므로 예전 Market · Grade · Status 값이 다시 적용된다. 사용자가 필터 하나를 바꾸면 그때 저장된 값을 "All"로 확정한 뒤 바꾼 값을 저장한다(AC50) [답변 Q33] |
| `qty`에 소수가 있음 | Collateral 칸 수량을 소수 0자리에서 절반을 0에서 먼 쪽으로 올려 보인다(AC22, EX32) [답변 Q29] |
| 필터 입력이 500자를 넘음 | `maxlength` 500으로 더 입력되지 않는다(AC43) [답변 Q18] |

## 7. 미결 질문

답이 비어 있는 질문이 남아 있으면 개발을 시작하지 않는다. 적은 답은 요구사항과 같은 효력을 가진다.

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 입력 계약(5.1): 포지션 데이터의 형식을 누가 보장하는가? (가) 앞단이 검증한다 — 모든 포지션의 `mkt`가 `markets`에 있고, 그 마켓의 `col`이 `collat`과 `price`에 있으며, 숫자 필드가 숫자라고 본다. (나) 이 화면이 처리한다 — 예: 참조 마켓 · 담보 · 가격이 없으면 그 행의 LTV, 청산가, Grade를 "—"로 보이고 요약 카드와 정렬에서는 청산가 없는 행으로 다룬다. 어느 쪽이든 Active이고 `debt` > 0인데 `qty`가 0(담보 평가액 0)인 포지션의 Grade와 청산가 표시를 함께 정해 달라(프로토타입은 LTV가 없어 Safe로 판정되고 청산가가 무한대가 된다). (나)를 고르면 다음 경우도 정해 달라: 담보 `price`가 0(LTV 없음 → Safe, 정렬 거리에서 0으로 나눔), 마켓 `lltv`가 0이거나 없음(청산가 무한대, Liquidatable), 포지션 `id`나 마켓 `id` 중복, `hold` · `oracleDelay` · `oraclePaused` · `equityOpen`이 없거나 불리언이 아님(문자열 "false"는 참), `inv` · `name` 없음(프로토타입은 "undefined" 표시), `today` · `mat` 형식 오류("D+NaN") — D2에서 정한 부분((가) 및 (나) 선택 부분(qty 0 포지션은 '담보 평가액 0' 묶음)): (가) 앞단이 보장한다. 형식 검증 위치는 web/data/ 모듈 경계(나중에 백엔드 응답 스키마 검증)로 하고, 화면은 형식이 맞는 입력만 받는다. 화면 스펙에서 형식 이탈 처리는 범위 밖이다. — D29에서 정한 부분(qty 0 포지션의 Grade 및 청산가, price 0 부분): (나) LTV를 무한대로 보고 Liquidatable로 본다. LTV·청산가 칸은 "—"로 보인다. | 문서대로: D2(가)로 앞단(web/data/ 모듈 경계)이 형식을 보장하므로 (나)의 세부 경우는 이 화면에서 처리하지 않는다. qty 0·price 0인 Active 포지션은 D29대로 Liquidatable로 보고 LTV·청산가 칸은 "—"로 보이며, 정렬에서는 청산가까지 거리가 가장 작은 행(이미 청산 대상)으로 보고 목록 맨 앞에 놓는다. AC29의 "청산가가 없는 행은 뒤"는 Liquidated 같은 청산 대상이 아닌 행에만 적용한다. (테스트 판단: Claude) (반영: AC5, AC24, AC29, 5.1, 6장, EX24) |
| Q2 | [Export CSV]의 동작을 정해 달라. 프로토타입은 "CSV exported" 토스트만 보인다. ① 내보내는 행: 현재 필터 · 정렬 결과인가, 전체 포지션인가 ② 열과 값 형식: 화면 11열과 같은가(배지 · 천 단위 구분 포함 여부, 오라클 상태 · liquidated ×N 포함 여부) ③ 파일 이름 ④ 완료 토스트 문구 ⑤ 1단계에서 실제 파일을 내려받는가, 토스트만 보이는가 ⑥ 페이지 머리의 [Export CSV]는 프로토타입에서 Maturity · Liquidation 탭에도 보인다. 그 탭에서도 보이는가, 보이면 무엇을 내보내는가(그 탭의 목록, 늘 All 목록, 또는 All 탭에서만 보임) | 토스트("CSV exported")만 보인다(프로토타입). 실제 파일 생성은 1단계 범위 밖이다. (공통 결정 D34, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R13, AC33, 2장, 5장, 6장, 0장) |
| Q3 | 화면 설명은 "오라클 지연 시 마지막 Grade 유지 + '가격 지연' 표시"인데, 프로토타입은 저장된 현재 가격으로 Grade를 다시 계산하고 예시 데이터에는 마지막 Grade 필드가 없다. ① 지연(Price delayed)일 때 Grade를 지연 전 마지막 Grade로 보이는가, 현재 저장 가격으로 계산하는가 ② 일시 정지(Price paused)와 장외(Market closed)일 때도 같은가 ③ 마지막 Grade를 쓴다면 데이터 필드 이름과 위치(5장에 추가) ④ 이때 LTV, 청산가 거리, 정렬, 요약 카드도 마지막 값을 쓰는가 | (가) 현재 저장 가격으로 계산하고 오라클 지연 배지를 함께 보인다. Paused·장외도 같은 규칙이고, Maturity·Liquidation 뷰에도 All 뷰와 같은 배지를 붙인다. (공통 결정 D25, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC36, 5장, 6장, 0장. Maturity · Liquidation 뷰의 배지는 BRW-002, BRW-003 몫) |
| Q4 | 화면 설명 §5.3의 검색 필터에는 Maturity Date가 있지만 1단계 화면, 프로토타입, "이번 범위" 목록에는 없다. 2단계로 보고 이 스펙에서 빼는가? 넣는다면 입력 형식(날짜 하나 · 기간)과 비교 규칙(같은 날 · 이전 · 이후)을 정해 달라 | 2단계로 보고 뺀다. (공통 결정 D44, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: 2장 제외, 0장) |
| Q5 | 정렬에서 ① 청산가까지 거리가 같은 행끼리의 순서 ② 청산가가 없는 행(Repaid, Liquidated 등)끼리의 순서를 정해 달라(예: Position ID 오름차순, 데이터 순서). 프로토타입의 비교 함수는 둘 다 청산가가 없을 때 순서를 정하지 않는다 | ①과 ② 모두 데이터 순서(positions 배열 순서)를 유지한다. 안정 정렬로 구현하고, 청산가 없는 행끼리는 비교 결과를 0으로 둔다(BRW-002 AC7과 같은 규칙). (테스트 판단: Claude) (반영: AC29, 6장) |
| Q6 | 필터 값을 언제까지 유지하는가? 프로토타입은 행을 눌러 Position Detail로 갔다 돌아오거나 Maturity · Liquidation 탭에 갔다 All로 돌아와도 필터 값을 유지한다. 같은 동작인가, 다른 메뉴로 나갔다 오면 초기화하는가? 새로 고침과 앱 재시작 뒤 필터 값과 선택 탭도 유지하는가? | (나) 메뉴를 누르면 필터·선택을 초기화하고, 주소에 담긴 탭만 복원한다. (공통 결정 D15, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC38) |
| Q7 | `status`가 Liquidated인데 `debt` > 0인 포지션(청산 뒤 부족액이 남은 경우)이 있을 수 있는가? 있다면 LTV, 청산가, 정렬 위치를 어떻게 보이는가? 프로토타입대로면 Grade는 "—"인데 LTV와 청산가는 숫자로 보이고 청산가 거리로 정렬된다 | 있을 수 있다(liqEvents의 부족액). 프로토타입대로 Grade는 "—", LTV와 청산가는 숫자로 보이고 청산가 거리로 정렬한다. 담보 평가액이 0(qty 0)이면 LTV·청산가를 "—"로 보이고, Liquidated라 청산 대상이 아니므로 청산가 없는 행으로 맨 뒤에 정렬한다. (테스트 판단: Claude) (반영: AC24, AC29, 6장, EX25) |
| Q8 | 결정 대기 항목 "주말 · 공휴일 오라클 처리"(00-common 9장): 이 화면은 장중 여부를 `equityOpen` 값 하나로 받아 24/5 피드의 지연 판정과 "Market closed" 표시에 쓴다. 공휴일 판정은 이 값을 만드는 쪽(백엔드)이 맡고 이 화면은 값만 따르는 것으로 보아도 되는가? — D3에서 정한 부분(주말 및 공휴일 오라클 처리): (가) 결정 전까지 현재 예시 데이터·프로토타입 값과 문구로 1단계를 개발한다. | 그렇다. 주말·공휴일 판정은 equityOpen 값을 만드는 쪽(백엔드) 몫이고, 이 화면은 equityOpen 값만 따른다(D3). (테스트 판단: Claude) (반영: 6장) |
| Q9 | LTV, Grade 경계 비교, 담보 평가액, 요약 카드 금액 합계를 어떤 정밀도로 계산하는가? 부동소수 그대로 계산하면 수학적으로 경계값과 같은 LTV가 한쪽으로 밀린다. 예: ACRED(가격 9.12) `qty` 225 · `debt` 1,128.60은 LTV가 정확히 55%(LLTV, Liquidatable)인데 54.99999999999999%로 Caution이 되고, `qty` 100 · `debt` 364.8은 정확히 40%(Safe)인데 40.00000000000001%로 Normal이 된다. 화면에는 둘 다 "55.0%", "40.0%"로 보인다. (가) 정수 단위나 십진 계산으로 정확히 비교 (나) LTV를 정한 자릿수로 반올림한 뒤 비교(자릿수도 정해 달라) (다) 부동소수 그대로(프로토타입). 공통 기준 B22("금액과 수량은 부동소수로 계산하지 않는다")를 이 화면 계산에도 적용하는지도 함께 답해 달라 | B22를 API가 없는 화면 계산에도 적용한다. (다) 금액은 USDC 최소 단위(소수 6자리) 정수로 계산하고, 비율 경계는 곱셈으로 바꿔 정수끼리 비교한다(예: debt×100 ≥ value×LLTV). 반올림은 표시할 때 한 번만 한다. (공통 결정 D4, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC37, AC29, 6장, EX23, EX27) (Q20 답변으로 일부 철회) |
| Q10 | "만기 경과"(Grade Liquidatable, Market 칸 "D+n")는 언제부터인가? AC5의 D-day는 프로토타입 `dday`대로 (만기일 00:00 UTC − `today`)를 일 단위로 반올림하므로, 만기일 12:00 UTC가 지나면 D+1 · Liquidatable이 되고 만기 전날 12:00 UTC부터 "D-0"이 된다. (가) 반올림 유지(프로토타입) (나) 만기일 00:00 UTC부터 경과(내림) (다) 만기일이 끝난 뒤(다음 날 00:00 UTC)부터 경과. 기준 시간대(UTC 또는 아부다비 현지 시각)도 함께 정해 달라 | (나) 기준 시각이 만기일 00:00 UTC 이상이면 만기 경과로 본다. 만기일 당일 D-day 표시는 D-0이다. 기준 시간대는 UTC다. (공통 결정 D30, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC5, 6장, EX26) |
| Q11 | Borrow 메뉴(FND-001), Maturity · Liquidation 뷰(BRW-002, BRW-003), Position Detail(BRW-004)이 아직 구현되지 않았다(`web/app.js` 메뉴는 Overview, Markets, Settings뿐이고 만들지 않은 화면은 "Not built yet."). 이 스펙을 구현하고 검증할 때 (가) 선행 · 대상 스펙이 구현된 뒤에 구현한다 (나) 이 스펙이 임시 메뉴와 화면 주소를 두고 대상 화면은 "Not built yet."을 보인다(AC2, AC32 기대 결과를 그에 맞춰 바꿈) (다) 탭과 행 이동은 이동 요청(화면 주소)까지만 검증한다 중 무엇인가? 화면 주소의 탭 값이 All · Maturity · Liquidation 밖이면 무엇을 여는가(프로토타입은 All 내용을 그리지만 선택된 탭이 없다)? — D16에서 정한 부분(구현 순서와 판정 부분): (나)+(다) 대상 화면으로 가는 버튼·행은 주소 이동까지만 하고(대상이 없으면 FND-001의 "Not built yet."), 대상 스펙의 모달은 열지 않는다. 이 스펙의 AC는 이동 요청까지만 판정하고 나머지는 대상 스펙에서 판정한다. — D17에서 정한 부분(탭 값이 밖일 때): (가) 없는 탭이면 첫 탭을 열고 주소를 고친다(이력에 남기지 않음). 대소문자는 구분한다. 탭을 바꾸면 주소에 반영하되 브라우저 이력은 바꿔 쓴다(replace). | 문서대로: D16(탭·행 이동은 화면 주소 이동 요청까지만 판정, 대상 미구현이면 FND-001의 "Not built yet.")과 D17(세 탭 밖의 탭 값이면 All 탭을 열고 주소를 replace로 고침)을 따른다. (테스트 판단: Claude) (반영: AC2, AC32, AC39, 5장, 6장) |
| Q12 | Market 필터는 무엇으로 거르는가? 프로토타입은 표시 이름(`col · mat`)이 같은지로 거르므로, 같은 담보 · 같은 만기에 LLTV만 다른 마켓이 둘이면 선택지가 둘 보이고 어느 것을 골라도 두 마켓의 포지션이 모두 남는다. AC14는 "그 마켓의 포지션만"이라고 적었다. (가) 이름 기준(선택지 중복을 허용하는가, 합치는가) (나) 마켓 `id` 기준(같은 이름을 구분할 표기). Unregistered 마켓에 포지션이 있으면 All에는 보이지만 Market 필터로 고를 수 없는데, 그대로인가? | 마켓 id 기준으로 다루고, 같은 표시 이름이 둘 이상이면 이름 뒤에 마켓 id를 덧붙여 구분한다. (공통 결정 D63, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC14, 6장, EX29. Unregistered 마켓 부분은 답이 바꾸지 않아 AC14 선택지 규칙대로 둠) |
| Q13 | 요약 카드와 표 행은 프로토타입에서 마우스 클릭만 된다. 공통 기준 B13과 CLAUDE.md는 모든 조작을 키보드로 할 수 있어야 한다고 한다. ① 키보드로 누르는 방법(카드를 버튼으로, 행 안의 Position ID를 링크로, 행 자체에 포커스와 Enter 등) ② 카드를 누른 뒤 카드에 선택 상태를 보이는가(프로토타입은 Grade 선택 상자만 바뀐다) ③ 카드로 건 필터를 푸는 방법이 Grade 선택 상자 "All"뿐인가 — D21에서 정한 부분(①): (나) ID 칸을 링크로 둔다(Tab, Enter). 행 클릭은 마우스용 보조로 두고, 행 안 버튼의 클릭·Enter는 행 이동을 일으키지 않는다. | 요약 카드는 button 요소로 만들어 Tab으로 이동하고 Enter·Space로 누른다. 카드에는 선택 상태를 따로 보이지 않고(필터 값은 Grade 선택 상자에 보인다), 카드로 건 필터는 Grade 선택 상자를 "All"로 바꿔서만 푼다. (테스트 판단: Claude) (반영: AC3, AC20, AC32, AC40, 6장) |
| Q14 | AC18의 "입력할 때마다 목록이 바뀐다"를 한글 등 조합 입력 중에도 적용하는가, 조합이 끝난 뒤(compositionend)에 적용하는가? | (나) 입력 칸은 다시 그리지 않고 결과 영역만 바꾼다. 조합 중에는 거르지 않고 compositionend 뒤에 거른다. 선택 상자 변경 뒤에는 표만 다시 그려 포커스가 그대로 남는다. (공통 결정 D33, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC18, AC41, 6장) |
| Q15 | 청산가 거리 %가 -0.05% 초과 0% 미만이면 "-0.0%"로 보이는가(프로토타입 `fmt`), "0.0%"로 보이는가? | fmt(toLocaleString) 반올림을 그대로 쓴다. 음수 0은 0으로 보인다("0.0%", "0.00"). (공통 결정 D14, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC24, 6장, EX27) (Q20 답변으로 일부 철회) |
| Q16 | `rate`가 0이면 Rate 칸은 "—"(프로토타입은 0을 없음으로 본다)인가, "0%"인가? | "—"로 보인다(프로토타입 p.rate 판정, BRW-004 AC21과 같은 규칙). (테스트 판단: Claude) (반영: AC26, 5.1, 6장, EX28) |
| Q17 | 포지션이 매우 많을 때 모두 한 표에 보이는가(프로토타입), 페이지 나눔이나 표시 상한을 두는가? 둔다면 표 제목 "Positions · N"의 N은 전체 결과 건수인가, 보이는 건수인가? | 모두 한 표에 그린다(1단계). 제목 건수는 필터 뒤 보이는 건수다. (공통 결정 D19, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: 6장. AC30이 이미 같은 규칙) |
| Q18 | 긴 `id`, `inv`, `name`, 마켓 이름이 칸을 넘칠 때 줄바꿈하는가, 말줄임하는가? 필터 입력 칸에 길이 상한을 두는가? (표 전체의 가로 넘침은 CLAUDE.md `.table-wrap` 규칙대로다) — D9에서 정한 부분(필터 입력 길이 상한): 상한 500자(JS length), 입력 칸 maxlength로 더 입력하지 못하게 막는다. 줄바꿈은 공백 하나로 바꿔 저장한다. — D28에서 정한 부분(긴 값 부분): (가) 말줄임으로 보이고 title 속성으로 전체 값을 보인다. 표는 .table-wrap 규칙으로 충분하다. 메뉴 숫자는 99+로 줄인다. | 문서대로: D28대로 긴 id·inv·name·마켓 이름은 줄바꿈 없이 말줄임하고 title 속성으로 전체 값을 보이며, 필터 입력 칸은 D9대로 maxlength 500자로 막는다. (테스트 판단: Claude) (반영: AC42, AC43, 6장) |
| Q19 | (검토 spec-review 5-1, spec-review-2 5-1) 6장은 입력 칸 앞뒤 공백을 지우지 않는다고 하나 FND-001 R23 `matchText`는 `trim()` 뒤 비교한다. 어느 쪽인가? | FND-001 R23(`matchText`)대로 앞뒤 공백을 지우고 비교한다. 6장 해당 행을 이에 맞춘다. (테스트 판단: Claude) (반영: AC12, AC13, 6장, EX30) |
| Q20 | (검토 spec-review 4-1, spec-review-2 4-2) AC37(정확한 십진 값, 표시할 때 한 번 반올림)과 Q15 답(fmt 반올림)의 반올림이 다를 때 어느 쪽인가? 나눗셈 결과의 정밀도는? | AC37을 따른다. 평가액, LTV, 청산가, 청산가 거리 %는 모두 정확한 값(정확한 유리수 몫, 중간 반올림·자르기 없음)으로 구하고, 비교·정렬도 그 정확한 값으로 한다. 반올림은 표시할 때 소수 자릿수에서 한 번만 절반 올림(0에서 먼 쪽)하고, 결과가 0이면 부호 없이 보인다(Q15의 "0.0%"는 유지). EARN-001 Q30·Q31의 비율 표시와 같은 방식이다. (테스트 판단: Claude) [답 변경] (반영: AC24, AC29, AC37, 6장, EX31, 0장) |
| Q21 | (검토 spec-review-2 4-1) Q2 ⑥: BRW-002·BRW-003 구현 전에 Maturity·Liquidation 탭에서 페이지 머리와 [Export CSV]를 보이는가, 탭 본문에 무엇을 그리는가? | 페이지 머리(제목, [Export CSV], 탭 줄)는 세 탭 모두 이 스펙이 한 번만 그린다. BRW-002·BRW-003 구현 전 Maturity·Liquidation 탭의 본문 자리에는 "Not built yet." 글자 하나만 보인다(FND-001 빈 자리의 문구, 제목과 탭 줄은 다시 그리지 않음). (테스트 판단: Claude) [답 변경] (반영: AC2, AC44, 6장) |
| Q22 | (검토 spec-review 4-2, spec-review-2 4-3) 담보 평가액이 음수(`qty`·`price` 음수), `a1`·`max`가 0 이하, 숫자 필드가 NaN·Infinity인 경우 | 입력 계약 밖이다. 5.1의 앞단 보장 목록에 "`qty`, `price`, `debt`는 0 이상의 유한한 수, `a1`, `max`는 0보다 큰 유한한 수"를 더하고 이 화면은 따로 처리하지 않는다. (테스트 판단: Claude) (반영: 5.1, 6장) |
| Q23 | (검토 spec-review 4-3, spec-review-2 4-2·5-3) 입력 계약의 소수 자릿수와 범위: `qty`·`price`·`debt`의 소수 자릿수, `lltv`·`rate`·`liqN`의 범위 | 5.1 앞단 보장에 더한다: `qty`, `price`, `debt`는 소수 6자리 이하, `lltv`는 0보다 크고 1 이하, `rate`는 0 이상, `liqN`은 0 이상의 정수이며 모두 유한한 수다. 이 화면은 계약 안의 값을 자르지 않고 정확히 계산한다(Q20). (테스트 판단: Claude) (반영: 5.1, 6장. `lltv` 상한 "1 이하"는 데이터와 맞지 않아 Q24로 올림) (Q24 답변으로 일부 철회) |
| Q24 | (Q23 답 반영 중) Q23 답은 `lltv`를 "0보다 크고 1 이하"라고 했으나, 예시 데이터의 `lltv`는 55, 50처럼 % 값이고 AC5 · AC24 · EX의 계산도 `lltv`를 %로 본다(청산가 = `debt` ÷ (`qty` × `lltv` ÷ 100)). CLAUDE.md는 예시 데이터 필드의 뜻을 바꾸지 않는다고 한다. (가) % 값으로 보고 상한을 "100 이하"로 고친다 (나) 비율(0~1)로 뜻을 바꾼다(데이터, AC24 · AC37 식, 예시 전체를 고쳐야 한다) (다) 상한을 두지 않는다(0보다 큼만) 중 무엇인가? | (가) 상한을 "100 이하"로 고친다. `lltv`는 예시 데이터와 같은 % 값이며 0보다 크고 100 이하다. Q23 답의 "1 이하"는 단위를 잘못 적은 것이다. (테스트 판단: Claude) (반영: 5.1, 6장, 0장) |
| Q25 | (개발 · 검증 중 나옴, verify-report 스펙 질문 1, dev-notes) 요약 카드를 누른 뒤 키보드 포커스는 어디에 있는가? AC10, AC40은 포커스 위치를 정하지 않는다. (현재 구현: 카드 버튼을 다시 만들지 않아 포커스가 누른 카드에 남는다. Grade 선택 상자 `#bg` 값과 결과 영역만 바뀐다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC45) |
| Q26 | (dev-notes 구현에서 정한 사항) 페이지 머리 [Export CSV] 버튼의 고정 id를 무엇으로 하는가? 스펙은 이 버튼의 id를 정하지 않는다. (현재 구현: id `brw-csv`) | 현재 구현대로 (테스트 판단: Claude) (반영: AC46) |
| Q27 | (verify-report 스펙 질문 2, dev-notes, conformance-report 참고) Market 선택 상자의 값이 선택지에 없을 때(데이터가 바뀌어 고른 마켓이 사라지거나 이름이 바뀐 경우) 필터를 어떻게 적용하는가? Market만 "All"로 보는가, 다른 필터도 영향을 받는가? (현재 구현: 선택 상자 값은 선택지의 표시 글자이고 거를 때 그 글자의 마켓 id로 바꿔 비교한다. 값이 선택지에 없으면 Market · Grade · Status 세 선택 상자 값을 모두 "All"로 본다(`normalizeFilter`). 텍스트 필터 두 개는 그대로다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC47, 6장) |
| Q28 | (verify-report 스펙 질문 4, dev-notes) AC42가 말줄임을 정한 Position · Investor · Market 칸 밖의 칸은 줄바꿈해도 되는가? 말줄임 칸의 최대 폭은 얼마인가? (현재 구현: 1280px에서 표가 표 영역에 들어오도록 Collateral · Liq. price · Grade 칸은 줄바꿈을 허용한다(Grade 칸의 배지 하나하나는 줄바꿈하지 않음). 말줄임 칸 최대 폭은 Position 90px, Investor 150px, Market 150px. 더 긴 값이 오면 표는 `.table-wrap` 안에서 가로로 스크롤된다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC48, 6장) |
| Q29 | (verify-report 스펙 질문 3, dev-notes) `qty`에 소수가 있을 때 Collateral 칸의 수량(소수 0자리, AC22)을 어떻게 반올림하는가? AC37의 표시 반올림 규칙(절반은 0에서 먼 쪽)을 수량에도 쓰는가? (현재 구현: 수량도 AC37과 같이 소수 0자리에서 절반을 0에서 먼 쪽으로 올린다. 예: `qty` 2.5 → "3") | 현재 구현대로 (테스트 판단: Claude) (반영: AC22, AC37, 6장, EX32) |
| Q30 | (verify-report 스펙 질문 5, dev-notes) AC31의 LTV 칸 강조 "굵게"의 굵기를 얼마로 하는가? (현재 구현: font-weight 700. 공통 `.t-bad`(600)보다 우선하도록 `.brw-card td.c-ltv.b`로 지정) | 현재 구현대로 (테스트 판단: Claude) (반영: AC31) |
| Q31 | (spec.md에 남은 `[추정]`) 다음 `[추정]` 항목을 현재 구현대로 확정하는가? ① AC14의 같은 표시 이름 마켓 구분 형식 "`col` · `mat` · `id`"(구분자 " · ") (현재 구현: " · " 구분자로 "ACRED · 2026-12-09 · MKT-1209"처럼 보인다) ② AC35의 텍스트 입력 칸 id (현재 구현: Position ID `bq`, Investor ID / Name `binv`) ③ AC37 마지막 문장, 요약 카드 금액의 표시 반올림도 절반을 0에서 먼 쪽으로 올림 (현재 구현: `debt` 합을 정확한 십진 값으로 더한 뒤 소수 0자리에서 절반을 0에서 먼 쪽으로 올려 "USDC 4,099"처럼 보인다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC14, AC35, AC37, 0장) |
| Q32 | (verify-report 스펙 질문 1, 변이 "나" web/lib/borrow.ts:300:60 · 300:110, conformance-report 스펙 질문 1, dev-notes 구현에서 정한 사항) Market 값은 선택지에 있고(또는 "All"이고) Grade 또는 Status 값만 선택지(Grade: All · Safe · Normal · Caution · Liquidatable, Status: All · Active · Repaid · Liquidated) 밖일 때 어떻게 거르는가? AC47은 Market 값이 선택지에 없는 경우만 정한다. 화면의 선택 상자와 카드로는 이런 값을 만들 수 없고, 화면 조작 상태(`ui['brw']`)에 저장된 값이 선택지 밖일 때만 생긴다. (현재 구현: `normalizeFilter`가 선택지 밖인 그 값만 "All"로 보고 거르며, 나머지 선택 값과 텍스트 필터 두 개는 그대로 적용한다. 선택 상자도 그 값을 "All"로 그린다. 예: Market 유효, Grade "Foo", Status "Repaid" → Grade 조건 없이 Market과 Status "Repaid"로 거른다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC49, 6장, 0장) |
| Q33 | (verify-report 스펙 질문 2, dev-notes 구현에서 정한 사항 · 검증 담당에게 알릴 것) AC47 경우(Market 값이 선택지에 없음) 화면 조작 상태에 저장된 필터 값을 언제 "All"로 바꾸는가? 사용자가 아무 필터도 바꾸지 않은 사이 데이터가 다시 바뀌어 그 마켓이 선택지에 돌아오면 예전 Market · Grade · Status 필터가 다시 적용되는데, 이 동작이 맞는가, 아니면 AC47이 적용되는 순간 세 값을 "All"로 확정해야 하는가? (현재 구현: 다시 그릴 때는 `normalizeFilter`로 세 선택 상자를 "All"로 보이고 "All"로 거르지만 저장된 값(사라진 마켓 글자, 이전 Grade · Status)은 바꾸지 않는다. 그래서 그 마켓이 선택지에 돌아오면 예전 세 값이 다시 적용된다. 사용자가 필터 하나(선택 상자, 입력 칸, 요약 카드)를 바꾸는 순간 `web/app.ts` `setBrwFilter`가 `patchFilter`를 불러 저장된 값을 먼저 `normalizeFilter`한 값(Market · Grade · Status "All", 텍스트 두 개 그대로)으로 바꾼 뒤 바꾼 값 하나를 덮어써 저장한다. 이때 Q32 경우의 선택지 밖 Grade · Status 값도 "All"로 저장된다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC50, 6장, 0장) |
