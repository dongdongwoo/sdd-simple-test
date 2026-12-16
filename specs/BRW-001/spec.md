# BRW-001: Borrow › Position List — All 뷰

- 상태: 승인
- 기획 문서: docs/planning/brw-position-list-all.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 13개, AC 35개, 예시 22행, 미결 질문 18개
- 추정 항목: AC35(텍스트 입력 칸 id `bq`, `binv`. 내부 이름이라 화면 결과는 같다)
- 검토 반영(spec-review.md, spec-review-2.md): AC1 · AC31 근거 정정, AC3 문구 수정(카드 · 행을 누르는 수단과의 충돌 제거), AC11에 선택 상자 id 추가, AC34(요약 카드 금액 색조) · AC35 추가, 제외에 대기 주문 추가, 6장에 행 추가, Q1 · Q2 · Q6 보강, Q9~Q18 추가. AC33은 Q2 답이 나와야 기대 결과를 쓸 수 있다
- 기획 문서 안에서 서로 다른 곳
  - 검색 필터: 화면 설명(§5.3)에는 Maturity Date가 있지만 1단계 화면, 프로토타입 코드, "이번 범위" 목록에는 없다. 어느 쪽도 고르지 않고 Q4로 올렸다. 스펙 본문은 1단계 화면에 있는 필터 5개만 적었다.
  - 오라클 지연 시 Grade: 화면 설명("오라클 지연 시 마지막 Grade 유지")은 지연 전 Grade를 유지하라고 하지만, 프로토타입 `gradeOf`는 현재 저장된 가격으로 다시 계산하고 예시 데이터에도 마지막 Grade 필드가 없다. Q3로 올렸다. 스펙 본문(AC5)은 공통 계산 규칙만 적고, 지연 중 Grade 처리는 Q3 답으로 정한다.
- 범위에서 뺀 것
  - Maturity 뷰(BRW-002), Liquidation 뷰(BRW-003), Position Detail(BRW-004): 다른 스펙이 맡는다. 이 스펙은 탭과 행 클릭의 연결만 정한다.
  - 알림 재발송(§5.1의 유일한 Admin 액션): 1단계 All 뷰 화면과 프로토타입 All 분기에 버튼이 없다. Maturity 뷰(BRW-002)와 Position Detail(BRW-004)이 맡는다.
  - Liquidation 이벤트의 기간 필터와 CSV: 2단계(공통 문서 2장).
  - LP 공급 조회(LPS-02): 2단계.
  - Maturity Date 필터: Q4 답이 나올 때까지 넣지 않는다.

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
- [Export CSV] 버튼(동작은 Q2 답으로 정한다)

### 제외

- Maturity 뷰 내용(BRW-002), Liquidation 뷰 내용(BRW-003), Position Detail 내용(BRW-004)
- 알림 재발송 버튼(BRW-002, BRW-004)
- 상환, 담보 추가, 추가 차입 버튼(고객 지시, 원칙 3)
- 차입 주문 · 대기 주문의 열과 상태: MVP는 단방향(차입자는 Taker)이라 대기 주문이 없다(정책 · 확인 필요 "MVP는 단방향")
- Maturity Date 필터(Q4)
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
| R13 | [Export CSV]로 포지션 목록을 CSV로 내보낸다 | [기획] 이번 범위 "[Export CSV]", 1단계 화면 `BUTTON: [Export CSV]` |

## 4. 수용 기준 (AC)

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | Admin Portal 역할(ops, appr, co) | Borrow 메뉴를 연다 | 제목 "Borrow — Positions", 페이지 머리에 [Export CSV] 버튼 1개, 탭 3개가 All · Maturity · Liquidation 순서로 보이고 All 탭이 선택 상태다 | [기획] 1단계 화면 BRW-01(제목 · 버튼 · 탭), 00-common 4장 "나머지 역할은 Admin Portal만 본다"(역할 ops · appr · co) |
| AC2 | R1 | All 뷰 | Maturity 탭 또는 Liquidation 탭을 누른다 | 같은 화면에서 해당 탭이 선택 상태가 되고 해당 뷰(BRW-002, BRW-003이 정한 내용)가 열린다. All 탭을 다시 누르면 All 뷰가 열린다 | [기획] 프로토타입 `bTab`, 00-common 3장 스펙 경계 |
| AC3 | R2 | All 뷰 | 화면의 버튼을 확인한다 | [Export CSV]와 탭 3개 외에 포지션을 조작하는 버튼이 없다. "Repay", "Add collateral", "Borrow more", "Resend notice" 버튼이 없다. 요약 카드와 표 행을 누르는 수단(Q13)은 이 판정에 넣지 않는다 | [기획] §5.1, 1단계 화면 BRW-01 |
| AC4 | R3 | 포지션 하나 | LTV를 구한다 | 만기 상환액(`debt`) > 0이고 담보 평가액(`qty` × 담보의 `price`) > 0이면 LTV = `debt` ÷ 담보 평가액 × 100이다. 그 밖에는 LTV가 없다 | [기획] 정책 "LTV = 만기 상환액 ÷ 담보 평가액(오라클 가격, Haircut 없음)", 00-common 8장 `ltv` |
| AC5 | R3 | `status`가 Active이고 `debt` > 0인 포지션 | Grade를 구한다 | 아래 순서로 처음 맞는 것이 Grade다. ① LTV ≥ 마켓 `lltv` 또는 마켓 만기 D-day < 0 → Liquidatable ② LTV ≥ 담보 `a1` → Caution ③ LTV > 담보 `max` → Normal ④ 그 밖 → Safe. D-day는 기준 시각 `today`와 만기일 00:00 UTC의 차이를 일 단위로 반올림한 값이다 | [기획] §5.4 Grade, 00-common 8장 `gradeOf`, `dday` |
| AC6 | R3 | `status`가 Active가 아니거나 `debt` ≤ 0인 포지션 | Grade를 구한다 | Grade가 없다. Grade 칸에 "—"를 보이고 오라클 상태 배지도 보이지 않는다 | [기획] 00-common 8장 `gradeOf`, 프로토타입 `gB` |
| AC7 | R3, R7 | Grade가 있는 행 | Grade 칸을 본다 | Grade 이름을 글자로 쓴 배지를 보인다. 배지 색조는 `GT`(Safe ok, Normal neu, Caution warn, Liquidatable bad)를 따른다 | [기획] 00-common 8장 `GT`, 프로토타입 `gB` |
| AC8 | R4 | All 뷰 | 요약 카드를 본다 | 카드 4개가 Safe · Normal · Caution · Liquidatable 순서로 보인다. 각 카드는 Grade 이름, 건수, "USDC " + 금액을 보인다. 건수는 `status` Active이고 `debt` > 0이며 그 Grade인 포지션 수, 금액은 그 포지션들의 `debt` 합을 천 단위 구분, 소수 0자리로 반올림한 값이다 | [기획] §5.2, 프로토타입 `stat`(`fmt(…,0)`) |
| AC9 | R4 | 필터가 걸린 상태 | 요약 카드를 본다 | 카드의 건수와 금액은 필터와 무관하게 전체 포지션으로 계산한 값 그대로다 | [기획] 프로토타입 `act=S.positions.filter(…)`(필터 전 목록) |
| AC10 | R5 | All 뷰 | 요약 카드 하나를 누른다 | Grade 필터 선택 상자의 값이 그 카드의 Grade로 바뀌고, 다른 필터 값은 그대로이며, 목록이 바뀐 조건으로 다시 그려진다. 같은 카드를 다시 눌러도 상태는 같다 | [기획] 프로토타입 `stat` onclick(`UI.f.b.gr=x`) |
| AC11 | R6 | All 뷰에 처음 들어옴 | 필터를 본다 | 필터 5개가 Position ID(입력, placeholder "POS-"), Investor ID / Name(입력, placeholder "Search investor"), Market, Grade, Status(선택 상자, id 각각 `bm`, `bg`, `bs`) 순서로 보이고, 입력 칸은 비어 있고 선택 상자는 모두 "All"이다 | [기획] 1단계 화면 `<filters>`, 프로토타입 기본값 `{q:"",inv:"",mk:"All",gr:"All",st:"All"}` |
| AC12 | R6 | Position ID에 글자를 입력 | 목록을 본다 | 대소문자를 무시하고 `id`가 입력 글자를 포함하는 포지션만 남는다. 빈 입력이면 이 조건을 적용하지 않는다 | [기획] 프로토타입 `p.id.toLowerCase().includes(…)` |
| AC13 | R6 | Investor ID / Name에 글자를 입력 | 목록을 본다 | 대소문자를 무시하고 `inv`와 `name`을 이어 붙인 문자열이 입력 글자를 포함하는 포지션만 남는다. 빈 입력이면 이 조건을 적용하지 않는다 | [기획] 프로토타입 `(p.inv+p.name).toLowerCase().includes(…)` |
| AC14 | R6 | Market 선택 상자 | 선택지를 보고 하나를 고른다 | 선택지는 "All" 다음에 `status`가 Unregistered가 아닌 마켓을 데이터 순서대로 "`col` · `mat`" 형식으로 보인다. 마켓을 고르면 그 마켓의 포지션만 남는다 | [기획] 프로토타입 `S.markets.filter(m=>m.status!=="Unregistered").map(mname)`, 00-common 8장 `mname` |
| AC15 | R6 | Grade 선택 상자 | 선택지를 보고 하나를 고른다 | 선택지는 All · Safe · Normal · Caution · Liquidatable이다. Grade를 고르면 AC5로 구한 Grade가 같은 포지션만 남고, Grade가 없는 포지션은 빠진다 | [기획] 1단계 화면 `SELECT#bg`, 프로토타입 `gradeOf(p)===f.gr` |
| AC16 | R6 | Status 선택 상자 | 선택지를 보고 하나를 고른다 | 선택지는 All · Active · Repaid · Liquidated이다. 값을 고르면 `status`가 같은 포지션만 남는다 | [기획] §5.4 Status, 1단계 화면 `SELECT#bs` |
| AC17 | R6 | 필터 여러 개에 값이 있음 | 목록을 본다 | 모든 조건을 동시에 만족하는 포지션만 남는다(AND) | [기획] 프로토타입 `filter(…&&…)` |
| AC18 | R6 | 입력 칸에 글자를 입력하는 중 | 한 글자를 입력한다 | 별도 버튼 없이 입력할 때마다 목록이 바뀌고, 입력 칸의 포커스와 입력 위치가 유지된다. 선택 상자는 값을 바꾸는 즉시 목록이 바뀐다 | [기획] 프로토타입 `oninput=…rerenderKeep(this)`, `onchange=…render()` |
| AC19 | R7 | All 뷰 | 표 머리를 본다 | 열이 Position · Investor · Hold · Market · Collateral · Debt · LTV · Liq. price · Grade · Status · Rate 순서다 | [기획] 1단계 화면 TABLE |
| AC20 | R7 | 행 하나 | Position, Investor, Hold 칸을 본다 | Position 칸은 `id`, Investor 칸은 "`inv` · `name`"이다. Hold 칸은 `hold`가 참이면 "Hold" 배지(bad 색조), 거짓이면 "—"이다. Hold는 표시만 하며 누를 수 없다 | [기획] §5.4 "Hold — Compliance Hold 표시만", 프로토타입 `p.hold?B("Hold","bad"):"—"` |
| AC21 | R7 | 행 하나 | Market 칸을 본다 | "`col` · 만기일의 MM-DD · D-day 표기"다. D-day 표기는 D-day ≥ 0이면 "D-n", 음수면 "D+n"(n은 절댓값)이다 | [기획] 프로토타입 `${m.col} · ${m.mat.slice(5)} · ${ddl(m.mat)}`, 00-common 8장 `ddl` |
| AC22 | R7 | 행 하나 | Collateral, Debt 칸을 본다 | Collateral 칸은 "수량 · 평가액 USD"이며 수량(`qty`)과 평가액(`qty` × 담보 `price`)을 각각 천 단위 구분, 소수 0자리로 보인다. Debt 칸은 `debt`(만기 상환액)를 천 단위 구분, 소수 2자리로 보인다 | [기획] §5.4 "Debt — 만기 상환액", 프로토타입 `fmt(p.qty,0) · fmt(p.qty*pr,0) USD`, `fmt(p.debt)` |
| AC23 | R7 | 행 하나 | LTV 칸을 본다 | LTV가 있으면 소수 1자리 + "%", 없으면 "—"다 | [기획] 프로토타입 `l?fmt(l,1)+"%":"—"` |
| AC24 | R7 | 행 하나 | Liq. price 칸을 본다 | `debt` > 0이면 청산가 = `debt` ÷ (`qty` × `lltv` ÷ 100)를 천 단위 구분, 소수 3자리로 보이고 " · " 뒤에 (청산가 − 현재 가격) ÷ 현재 가격 × 100을 소수 1자리 + "%"로 보인다(음수는 "-" 부호, 양수는 부호 없음). `debt` ≤ 0이면 "—"다 | [기획] 00-common 8장 `liqPrice`, 프로토타입 `fmt(lp,3)+" · "+fmt((lp-pr)/pr*100,1)+"%"` |
| AC25 | R7 | 행 하나 | Status 칸을 본다 | `status` 값(Active, Repaid, Liquidated)을 보인다. `liqN` > 0이면 그 아래 줄에 "liquidated ×`liqN`"을 흐린(muted) 글자로 보인다 | [기획] §5.4 "부분 청산 이력은 'liquidated ×N' 회색", 프로토타입 `p.liqN?…muted…` |
| AC26 | R7 | 행 하나 | Rate 칸을 본다 | `rate`가 있으면 저장된 숫자 그대로 + "%"(자릿수를 맞추지 않음), 없으면 "—"다 | [기획] 프로토타입 `p.rate?p.rate+"%":"—"` |
| AC27 | R8 | Grade가 있는 행 | Grade 칸을 본다 | 담보의 오라클 상태에 따라 Grade 배지 뒤에 배지를 최대 1개 더한다. ① `oraclePaused[담보]`가 참 → "Price paused"(bad) ② 아니고 지연으로 세는 상태 → "Price delayed"(warn) ③ 아니고 담보 피드가 "24/5"이며 `equityOpen`이 거짓 → "Market closed"(neu) ④ 그 밖 → 더하지 않는다 | [기획] 정책 "오라클 지연", 00-common 8장 "Paused가 Delayed보다 우선", 프로토타입 Grade 칸 |
| AC28 | R8 | 오라클 지연 판정 | 지연으로 셀지 정한다 | `oracleDelay[담보]`가 참이고, "담보 피드가 24/5이며 `equityOpen`이 거짓"이 아닐 때만 지연으로 센다 | [기획] 정책 "주식 피드(24/5)면 장중에만 판정 — 장외에는 … 지연으로 세지 않는다", 00-common 8장 `delayCounted` |
| AC29 | R9 | 필터 결과 목록 | 순서를 본다 | 청산가까지 거리 = (현재 가격 − 청산가) ÷ 현재 가격이 작은 행부터 놓는다. 청산가가 없는 행은 청산가가 있는 모든 행 뒤에 놓는다 | [기획] §5.2, 프로토타입 `list.sort` |
| AC30 | R10 | 필터 결과 | 표 제목을 본다 | 표 제목이 "Positions · N"이고 N은 필터 결과 건수다. N이 0이면 표에 "No results" 한 행만 보인다 | [기획] 1단계 화면 "H2: Positions · 8", FND-001 `table` 빈 목록 |
| AC31 | R11 | 행 하나 | 행 강조를 본다 | Grade가 Liquidatable인 행은 위험 강조, Caution인 행은 경고 강조를 행 배경과 LTV 칸 글자(굵게)에 적용한다. 다른 행은 강조하지 않는다. 강조 색은 Grade 배지 글자와 함께 쓰인다 | [기획] 프로토타입 `hl-bad`, `hl-warn`, `t-bad b`, `t-warn b`. 마지막 문장은 [코드] CLAUDE.md 화면 규칙 "색만으로 상태를 구분하지 않고 글자나 배지를 함께 쓴다" |
| AC32 | R12 | All 뷰 | 행을 누른다 | 누른 행의 `id`로 Position Detail 화면(BRW-004, 화면 주소는 FND-001)으로 이동한다 | [기획] 이번 범위, 프로토타입 `go('position',{id:'${p.id}'})` |
| AC33 | R13 | All 뷰 | [Export CSV]를 누른다 | Q2 답으로 확정한다 | [기획] 이번 범위 "[Export CSV]" |
| AC34 | R4 | All 뷰 | 요약 카드의 금액 줄을 본다 | Caution 카드의 금액 줄은 경고(warn) 색조, Liquidatable 카드의 금액 줄은 위험(bad) 색조다. Safe 카드와 Normal 카드의 금액 줄에는 색조를 주지 않는다 | [기획] 프로토타입 `stat("Safe")`, `stat("Normal")`, `stat("Caution","warn")`, `stat("Liquidatable","bad")`(`class="x ${t}"`) |
| AC35 | R6 | All 뷰 | 필터 입력 칸을 본다 | Position ID 입력 칸의 id는 `bq`, Investor ID / Name 입력 칸의 id는 `binv`다 | [추정] (CLAUDE.md "모든 입력 컨트롤에 고정 id"를 지키려고 이름만 정함) |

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

## 5. 인터페이스·데이터 변경

- API, DB 스키마, 이벤트, 컨트랙트 함수: 없음. 데이터는 `web/data/sample.js`의 `SAMPLE`에서 받는다(00-common 7장).
- 읽는 필드(이름과 뜻을 바꾸지 않는다)
  - `today`, `price`, `oracleDelay`, `oraclePaused`, `equityOpen`
  - `collat[]`: `a`, `max`, `a1`, `feed`
  - `markets[]`: `id`, `col`, `mat`, `lltv`, `status`
  - `positions[]`: `id`, `inv`, `name`, `hold`, `mkt`, `qty`, `debt`, `rate`, `status`, `liqN`
  - 상수 `GT`
- 화면 이동: Position Detail로 가는 화면 주소(포지션 `id`를 담는다)와 Borrow 화면의 탭 주소는 FND-001이 정한다.
- 추가 필드: Q3 답에 따라 "마지막 Grade" 필드가 필요할 수 있다. 지금은 추가하지 않는다.
- CSV 파일 형식: Q2 답으로 정한다.

### 5.1 입력 계약

- 보장하는 곳: 미결(Q1). 기획 문서와 기존 코드로 정할 수 없다. 이 레포에는 데이터 앞단 검증이 없고(`web/app.js`가 `SAMPLE`을 그대로 넘긴다), 나중에 백엔드 응답으로 바뀔 자리다.
- 실제로 들어올 수 있는 형식 이탈
  - 포지션 목록이 빈 배열
  - `rate`가 없음(프로토타입은 "—"로 보인다, AC26)
  - `notice` 등 이 화면이 쓰지 않는 필드의 누락(영향 없음)
  - 담보 `feed`가 없음(24/5 피드가 아닌 것으로 본다, 00-common 8장 `is245`)

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 |
|---|---|
| 포지션이 하나도 없음 | 요약 카드 4개 모두 건수 0, "USDC 0". 표 제목 "Positions · 0", 표에 "No results" 한 행 [기획] FND-001 `table` |
| 필터에 맞는 포지션이 없음 | 표 제목 "Positions · 0", 표에 "No results" 한 행. 요약 카드는 바뀌지 않는다 [기획] 프로토타입 |
| 입력 칸에 `<`, `"`, `&` 같은 특수 문자를 입력 | 글자 그대로 비교해 필터하고, 화면에 HTML로 해석되지 않고 글자로 보인다 [코드] CLAUDE.md 화면 규칙 `esc()` |
| 입력 칸 앞뒤 공백 | 공백을 지우지 않고 그대로 포함 비교한다 [기획] 프로토타입 `includes(f.q.toLowerCase())` |
| 만기가 지난 마켓의 Active 포지션 | LTV와 무관하게 Liquidatable, Market 칸 "D+n" [기획] §5.4 "또는 만기 경과" |
| 오라클 일시 정지 · 지연 · 장외 | AC27, AC28대로 배지를 보인다. 지연 중 Grade 처리는 Q3 [기획] 정책 |
| 청산가가 같은 행이 여럿, 또는 청산가가 없는 행이 여럿 | Q5 |
| 담보 수량이 0인데 `debt` > 0인 Active 포지션, 또는 참조 마켓 · 담보 · 가격이 없음 | Q1 |
| Liquidated 상태인데 `debt` > 0 (부족액 남음) | Q7 |
| `lp` 역할 사용자 | Borrow 화면에 들어올 수 없다. 메뉴와 역할 전환은 FND-001이 정한다 [기획] 00-common 4장 "`lp` 역할은 LP Console만 본다" |
| 외부 호출 실패 | 이 화면은 외부 호출을 하지 않는다. 데이터는 `web/data/`에서 받는다 [기획] 00-common 7장 "실제 체인 조회와 백엔드 연동은 이번 범위 밖" |
| 같은 요약 카드를 여러 번 누름 | 한 번 누른 것과 같은 상태다 [기획] 프로토타입 `UI.f.b.gr=x` |
| [Export CSV]를 연달아 누름, 내보내기 실패 | Q2 |
| 같은 투자자 · 같은 마켓에 종결된 포지션과 새 포지션이 함께 있음 | 포지션 `id`마다 한 행씩 따로 보인다 [기획] 정책 "포지션 = 투자자 · 마켓 단위 1개. 종결 뒤 다시 담보를 넣으면 새 ID", 프로토타입 `S.positions` 행마다 `tr` |
| LTV가 Grade 경계값과 수학적으로 같은데 계산 오차가 생김 | Q9 |
| 만기일 당일(00:00 UTC 이후) | Q10 |
| Borrow 메뉴, 대상 탭 화면, Position Detail이 아직 구현되지 않음. 화면 주소의 탭 값이 세 탭 밖 | Q11 |
| `col · mat`이 같은 마켓이 둘 이상, 또는 Unregistered 마켓에 포지션이 있음 | Q12 |
| 키보드로 요약 카드나 행을 누름 | Q13 |
| 한글 등 조합 입력 중 | Q14 |
| 청산가 거리 %가 -0.05% 초과 0% 미만 | Q15 |
| `rate`가 0 | Q16 |
| 포지션이 매우 많음 | Q17 |
| 긴 `id`, `inv`, `name`, 긴 필터 입력 | Q18 |

## 7. 미결 질문

답이 비어 있는 질문이 남아 있으면 개발을 시작하지 않는다. 적은 답은 요구사항과 같은 효력을 가진다.

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 입력 계약(5.1): 포지션 데이터의 형식을 누가 보장하는가? (가) 앞단이 검증한다 — 모든 포지션의 `mkt`가 `markets`에 있고, 그 마켓의 `col`이 `collat`과 `price`에 있으며, 숫자 필드가 숫자라고 본다. (나) 이 화면이 처리한다 — 예: 참조 마켓 · 담보 · 가격이 없으면 그 행의 LTV, 청산가, Grade를 "—"로 보이고 요약 카드와 정렬에서는 청산가 없는 행으로 다룬다. 어느 쪽이든 Active이고 `debt` > 0인데 `qty`가 0(담보 평가액 0)인 포지션의 Grade와 청산가 표시를 함께 정해 달라(프로토타입은 LTV가 없어 Safe로 판정되고 청산가가 무한대가 된다). (나)를 고르면 다음 경우도 정해 달라: 담보 `price`가 0(LTV 없음 → Safe, 정렬 거리에서 0으로 나눔), 마켓 `lltv`가 0이거나 없음(청산가 무한대, Liquidatable), 포지션 `id`나 마켓 `id` 중복, `hold` · `oracleDelay` · `oraclePaused` · `equityOpen`이 없거나 불리언이 아님(문자열 "false"는 참), `inv` · `name` 없음(프로토타입은 "undefined" 표시), `today` · `mat` 형식 오류("D+NaN") — D2에서 정한 부분((가) 및 (나) 선택 부분(qty 0 포지션은 '담보 평가액 0' 묶음)): (가) 앞단이 보장한다. 형식 검증 위치는 web/data/ 모듈 경계(나중에 백엔드 응답 스키마 검증)로 하고, 화면은 형식이 맞는 입력만 받는다. 화면 스펙에서 형식 이탈 처리는 범위 밖이다. — D29에서 정한 부분(qty 0 포지션의 Grade 및 청산가, price 0 부분): (나) LTV를 무한대로 보고 Liquidatable로 본다. LTV·청산가 칸은 "—"로 보인다. | 문서대로: D2(가)로 앞단(web/data/ 모듈 경계)이 형식을 보장하므로 (나)의 세부 경우는 이 화면에서 처리하지 않는다. qty 0·price 0인 Active 포지션은 D29대로 Liquidatable로 보고 LTV·청산가 칸은 "—"로 보이며, 정렬에서는 청산가까지 거리가 가장 작은 행(이미 청산 대상)으로 보고 목록 맨 앞에 놓는다. AC29의 "청산가가 없는 행은 뒤"는 Liquidated 같은 청산 대상이 아닌 행에만 적용한다. (테스트 판단: Claude) |
| Q2 | [Export CSV]의 동작을 정해 달라. 프로토타입은 "CSV exported" 토스트만 보인다. ① 내보내는 행: 현재 필터 · 정렬 결과인가, 전체 포지션인가 ② 열과 값 형식: 화면 11열과 같은가(배지 · 천 단위 구분 포함 여부, 오라클 상태 · liquidated ×N 포함 여부) ③ 파일 이름 ④ 완료 토스트 문구 ⑤ 1단계에서 실제 파일을 내려받는가, 토스트만 보이는가 ⑥ 페이지 머리의 [Export CSV]는 프로토타입에서 Maturity · Liquidation 탭에도 보인다. 그 탭에서도 보이는가, 보이면 무엇을 내보내는가(그 탭의 목록, 늘 All 목록, 또는 All 탭에서만 보임) | 토스트("CSV exported")만 보인다(프로토타입). 실제 파일 생성은 1단계 범위 밖이다. (공통 결정 D34, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q3 | 화면 설명은 "오라클 지연 시 마지막 Grade 유지 + '가격 지연' 표시"인데, 프로토타입은 저장된 현재 가격으로 Grade를 다시 계산하고 예시 데이터에는 마지막 Grade 필드가 없다. ① 지연(Price delayed)일 때 Grade를 지연 전 마지막 Grade로 보이는가, 현재 저장 가격으로 계산하는가 ② 일시 정지(Price paused)와 장외(Market closed)일 때도 같은가 ③ 마지막 Grade를 쓴다면 데이터 필드 이름과 위치(5장에 추가) ④ 이때 LTV, 청산가 거리, 정렬, 요약 카드도 마지막 값을 쓰는가 | (가) 현재 저장 가격으로 계산하고 오라클 지연 배지를 함께 보인다. Paused·장외도 같은 규칙이고, Maturity·Liquidation 뷰에도 All 뷰와 같은 배지를 붙인다. (공통 결정 D25, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q4 | 화면 설명 §5.3의 검색 필터에는 Maturity Date가 있지만 1단계 화면, 프로토타입, "이번 범위" 목록에는 없다. 2단계로 보고 이 스펙에서 빼는가? 넣는다면 입력 형식(날짜 하나 · 기간)과 비교 규칙(같은 날 · 이전 · 이후)을 정해 달라 | 2단계로 보고 뺀다. (공통 결정 D44, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q5 | 정렬에서 ① 청산가까지 거리가 같은 행끼리의 순서 ② 청산가가 없는 행(Repaid, Liquidated 등)끼리의 순서를 정해 달라(예: Position ID 오름차순, 데이터 순서). 프로토타입의 비교 함수는 둘 다 청산가가 없을 때 순서를 정하지 않는다 | ①과 ② 모두 데이터 순서(positions 배열 순서)를 유지한다. 안정 정렬로 구현하고, 청산가 없는 행끼리는 비교 결과를 0으로 둔다(BRW-002 AC7과 같은 규칙). (테스트 판단: Claude) |
| Q6 | 필터 값을 언제까지 유지하는가? 프로토타입은 행을 눌러 Position Detail로 갔다 돌아오거나 Maturity · Liquidation 탭에 갔다 All로 돌아와도 필터 값을 유지한다. 같은 동작인가, 다른 메뉴로 나갔다 오면 초기화하는가? 새로 고침과 앱 재시작 뒤 필터 값과 선택 탭도 유지하는가? | (나) 메뉴를 누르면 필터·선택을 초기화하고, 주소에 담긴 탭만 복원한다. (공통 결정 D15, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q7 | `status`가 Liquidated인데 `debt` > 0인 포지션(청산 뒤 부족액이 남은 경우)이 있을 수 있는가? 있다면 LTV, 청산가, 정렬 위치를 어떻게 보이는가? 프로토타입대로면 Grade는 "—"인데 LTV와 청산가는 숫자로 보이고 청산가 거리로 정렬된다 | 있을 수 있다(liqEvents의 부족액). 프로토타입대로 Grade는 "—", LTV와 청산가는 숫자로 보이고 청산가 거리로 정렬한다. 담보 평가액이 0(qty 0)이면 LTV·청산가를 "—"로 보이고, Liquidated라 청산 대상이 아니므로 청산가 없는 행으로 맨 뒤에 정렬한다. (테스트 판단: Claude) |
| Q8 | 결정 대기 항목 "주말 · 공휴일 오라클 처리"(00-common 9장): 이 화면은 장중 여부를 `equityOpen` 값 하나로 받아 24/5 피드의 지연 판정과 "Market closed" 표시에 쓴다. 공휴일 판정은 이 값을 만드는 쪽(백엔드)이 맡고 이 화면은 값만 따르는 것으로 보아도 되는가? — D3에서 정한 부분(주말 및 공휴일 오라클 처리): (가) 결정 전까지 현재 예시 데이터·프로토타입 값과 문구로 1단계를 개발한다. | 그렇다. 주말·공휴일 판정은 equityOpen 값을 만드는 쪽(백엔드) 몫이고, 이 화면은 equityOpen 값만 따른다(D3). (테스트 판단: Claude) |
| Q9 | LTV, Grade 경계 비교, 담보 평가액, 요약 카드 금액 합계를 어떤 정밀도로 계산하는가? 부동소수 그대로 계산하면 수학적으로 경계값과 같은 LTV가 한쪽으로 밀린다. 예: ACRED(가격 9.12) `qty` 225 · `debt` 1,128.60은 LTV가 정확히 55%(LLTV, Liquidatable)인데 54.99999999999999%로 Caution이 되고, `qty` 100 · `debt` 364.8은 정확히 40%(Safe)인데 40.00000000000001%로 Normal이 된다. 화면에는 둘 다 "55.0%", "40.0%"로 보인다. (가) 정수 단위나 십진 계산으로 정확히 비교 (나) LTV를 정한 자릿수로 반올림한 뒤 비교(자릿수도 정해 달라) (다) 부동소수 그대로(프로토타입). 공통 기준 B22("금액과 수량은 부동소수로 계산하지 않는다")를 이 화면 계산에도 적용하는지도 함께 답해 달라 | B22를 API가 없는 화면 계산에도 적용한다. (다) 금액은 USDC 최소 단위(소수 6자리) 정수로 계산하고, 비율 경계는 곱셈으로 바꿔 정수끼리 비교한다(예: debt×100 ≥ value×LLTV). 반올림은 표시할 때 한 번만 한다. (공통 결정 D4, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q10 | "만기 경과"(Grade Liquidatable, Market 칸 "D+n")는 언제부터인가? AC5의 D-day는 프로토타입 `dday`대로 (만기일 00:00 UTC − `today`)를 일 단위로 반올림하므로, 만기일 12:00 UTC가 지나면 D+1 · Liquidatable이 되고 만기 전날 12:00 UTC부터 "D-0"이 된다. (가) 반올림 유지(프로토타입) (나) 만기일 00:00 UTC부터 경과(내림) (다) 만기일이 끝난 뒤(다음 날 00:00 UTC)부터 경과. 기준 시간대(UTC 또는 아부다비 현지 시각)도 함께 정해 달라 | (나) 기준 시각이 만기일 00:00 UTC 이상이면 만기 경과로 본다. 만기일 당일 D-day 표시는 D-0이다. 기준 시간대는 UTC다. (공통 결정 D30, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q11 | Borrow 메뉴(FND-001), Maturity · Liquidation 뷰(BRW-002, BRW-003), Position Detail(BRW-004)이 아직 구현되지 않았다(`web/app.js` 메뉴는 Overview, Markets, Settings뿐이고 만들지 않은 화면은 "Not built yet."). 이 스펙을 구현하고 검증할 때 (가) 선행 · 대상 스펙이 구현된 뒤에 구현한다 (나) 이 스펙이 임시 메뉴와 화면 주소를 두고 대상 화면은 "Not built yet."을 보인다(AC2, AC32 기대 결과를 그에 맞춰 바꿈) (다) 탭과 행 이동은 이동 요청(화면 주소)까지만 검증한다 중 무엇인가? 화면 주소의 탭 값이 All · Maturity · Liquidation 밖이면 무엇을 여는가(프로토타입은 All 내용을 그리지만 선택된 탭이 없다)? — D16에서 정한 부분(구현 순서와 판정 부분): (나)+(다) 대상 화면으로 가는 버튼·행은 주소 이동까지만 하고(대상이 없으면 FND-001의 "Not built yet."), 대상 스펙의 모달은 열지 않는다. 이 스펙의 AC는 이동 요청까지만 판정하고 나머지는 대상 스펙에서 판정한다. — D17에서 정한 부분(탭 값이 밖일 때): (가) 없는 탭이면 첫 탭을 열고 주소를 고친다(이력에 남기지 않음). 대소문자는 구분한다. 탭을 바꾸면 주소에 반영하되 브라우저 이력은 바꿔 쓴다(replace). | 문서대로: D16(탭·행 이동은 화면 주소 이동 요청까지만 판정, 대상 미구현이면 FND-001의 "Not built yet.")과 D17(세 탭 밖의 탭 값이면 All 탭을 열고 주소를 replace로 고침)을 따른다. (테스트 판단: Claude) |
| Q12 | Market 필터는 무엇으로 거르는가? 프로토타입은 표시 이름(`col · mat`)이 같은지로 거르므로, 같은 담보 · 같은 만기에 LLTV만 다른 마켓이 둘이면 선택지가 둘 보이고 어느 것을 골라도 두 마켓의 포지션이 모두 남는다. AC14는 "그 마켓의 포지션만"이라고 적었다. (가) 이름 기준(선택지 중복을 허용하는가, 합치는가) (나) 마켓 `id` 기준(같은 이름을 구분할 표기). Unregistered 마켓에 포지션이 있으면 All에는 보이지만 Market 필터로 고를 수 없는데, 그대로인가? | 마켓 id 기준으로 다루고, 같은 표시 이름이 둘 이상이면 이름 뒤에 마켓 id를 덧붙여 구분한다. (공통 결정 D63, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q13 | 요약 카드와 표 행은 프로토타입에서 마우스 클릭만 된다. 공통 기준 B13과 CLAUDE.md는 모든 조작을 키보드로 할 수 있어야 한다고 한다. ① 키보드로 누르는 방법(카드를 버튼으로, 행 안의 Position ID를 링크로, 행 자체에 포커스와 Enter 등) ② 카드를 누른 뒤 카드에 선택 상태를 보이는가(프로토타입은 Grade 선택 상자만 바뀐다) ③ 카드로 건 필터를 푸는 방법이 Grade 선택 상자 "All"뿐인가 — D21에서 정한 부분(①): (나) ID 칸을 링크로 둔다(Tab, Enter). 행 클릭은 마우스용 보조로 두고, 행 안 버튼의 클릭·Enter는 행 이동을 일으키지 않는다. | 요약 카드는 button 요소로 만들어 Tab으로 이동하고 Enter·Space로 누른다. 카드에는 선택 상태를 따로 보이지 않고(필터 값은 Grade 선택 상자에 보인다), 카드로 건 필터는 Grade 선택 상자를 "All"로 바꿔서만 푼다. (테스트 판단: Claude) |
| Q14 | AC18의 "입력할 때마다 목록이 바뀐다"를 한글 등 조합 입력 중에도 적용하는가, 조합이 끝난 뒤(compositionend)에 적용하는가? | (나) 입력 칸은 다시 그리지 않고 결과 영역만 바꾼다. 조합 중에는 거르지 않고 compositionend 뒤에 거른다. 선택 상자 변경 뒤에는 표만 다시 그려 포커스가 그대로 남는다. (공통 결정 D33, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q15 | 청산가 거리 %가 -0.05% 초과 0% 미만이면 "-0.0%"로 보이는가(프로토타입 `fmt`), "0.0%"로 보이는가? | fmt(toLocaleString) 반올림을 그대로 쓴다. 음수 0은 0으로 보인다("0.0%", "0.00"). (공통 결정 D14, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q16 | `rate`가 0이면 Rate 칸은 "—"(프로토타입은 0을 없음으로 본다)인가, "0%"인가? | "—"로 보인다(프로토타입 p.rate 판정, BRW-004 AC21과 같은 규칙). (테스트 판단: Claude) |
| Q17 | 포지션이 매우 많을 때 모두 한 표에 보이는가(프로토타입), 페이지 나눔이나 표시 상한을 두는가? 둔다면 표 제목 "Positions · N"의 N은 전체 결과 건수인가, 보이는 건수인가? | 모두 한 표에 그린다(1단계). 제목 건수는 필터 뒤 보이는 건수다. (공통 결정 D19, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q18 | 긴 `id`, `inv`, `name`, 마켓 이름이 칸을 넘칠 때 줄바꿈하는가, 말줄임하는가? 필터 입력 칸에 길이 상한을 두는가? (표 전체의 가로 넘침은 CLAUDE.md `.table-wrap` 규칙대로다) — D9에서 정한 부분(필터 입력 길이 상한): 상한 500자(JS length), 입력 칸 maxlength로 더 입력하지 못하게 막는다. 줄바꿈은 공백 하나로 바꿔 저장한다. — D28에서 정한 부분(긴 값 부분): (가) 말줄임으로 보이고 title 속성으로 전체 값을 보인다. 표는 .table-wrap 규칙으로 충분하다. 메뉴 숫자는 99+로 줄인다. | 문서대로: D28대로 긴 id·inv·name·마켓 이름은 줄바꿈 없이 말줄임하고 title 속성으로 전체 값을 보이며, 필터 입력 칸은 D9대로 maxlength 500자로 막는다. (테스트 판단: Claude) |
