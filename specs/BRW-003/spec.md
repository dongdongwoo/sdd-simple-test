# BRW-003: Borrow › Position List — Liquidation 뷰

- 상태: 승인
- 기획 문서: docs/planning/brw-position-list-liquidation.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 13개, AC 33개, 예시 21행, 미결 질문 16개(답이 빈 질문 없음)
- 추정 항목: 없음(AC15는 Q9 답으로 확정)
- 답변 반영(Q1~Q9): 정의(LTV, Liquidatable, 만기 경과) · AC3 · AC4 · AC10 · AC12 · AC15 · AC23 수정, R13 · AC26~AC30 추가, EX1 · EX7 · EX8 수정, EX12~EX17 추가, 2장 · 5장 · 5.1 · 6장 갱신. Q3 답의 배지 위치는 Q10, Q6 답의 소수 6자리 처리는 Q11로 올림
- 답변 반영(Q10~Q14): R13 · AC10 · AC15 · AC16 · AC27 · AC29 · AC30 · EX16 · EX17 수정, AC31 · AC32 · EX18 · EX19 추가, 5장 · 5.1 · 6장 갱신
- 답변 반영(Q15~Q16, 둘 다 "현재 구현대로"): AC11 수정, AC33 · EX20 · EX21 추가, 5.1 · 6장 갱신
- 기획 문서 안에서 서로 다른 곳
  - 오라클 지연 처리: 본문 "정책 · 확인 필요"는 "오라클 지연 시 마지막 Grade 유지 + '가격 지연' 표시"라고 하지만, 프로토타입의 Waiting for liquidation 표는 현재 가격으로 계산한 Grade만 쓰고 지연 표시를 하지 않는다. Q3 답으로 "현재 저장 가격으로 계산 + 오라클 상태 배지"로 정했다.
  - 검색 필터: 본문 §5.3은 화면 단위로 검색 필터를 적었지만, 1단계 화면과 프로토타입의 Liquidation 탭에는 필터가 없고 두 표에 필터를 적용하지 않는다. Q4 답으로 2단계로 보고 뺐다.
- 범위에서 뺀 것
  - 청산 이벤트 기간 선택(Last 90 days, All)과 이벤트 CSV 내보내기: 기획 문서 "이번 범위에서 빼는 것"과 공통 문서 2장이 2단계로 정했다.
  - Liquidation 뷰의 검색 필터: Q4 답으로 2단계로 보고 뺐다.
  - 청산 실행: 온체인 청산자가 수행하며 Admin 조치가 아니다(기획 문서 "이번 범위에서 빼는 것").
  - 화면 머리(제목 "Borrow — Positions", [Export CSV] 버튼)와 뷰 탭 3개: 선행 스펙 BRW-001이 제공한다.
  - 화면 틀, 메뉴, 화면 주소, 역할, 공통 표 부품: 선행 스펙 FND-001이 제공한다.
  - Position Detail 화면의 내용: BRW-004가 정한다. 이 스펙은 행을 누르면 열린다는 연결만 정한다.

## 1. 목적

Ops가 지금 청산 가능 상태(Liquidatable)인 포지션과 최근 30일 동안 일어난 청산 이벤트를 한 화면에서 확인할 수 있게 한다.

## 2. 범위

### 포함

- Borrow › Positions 화면의 Liquidation 탭 본문
- Waiting for liquidation 표(열 6개)와 제목의 건수
- Liquidation events 표(최근 30일 고정, 열 8개)와 제목의 건수
- Waiting for liquidation 행을 누르면 해당 포지션의 Position Detail(BRW-004)로 이동하는 연결

### 제외

- 청산 이벤트 기간 선택(Last 90 days, All)과 이벤트 CSV 내보내기(2단계)
- Liquidation 뷰의 검색 필터(2단계, Q4 답)
- 청산 실행(온체인 청산자 수행)
- 화면 머리와 [Export CSV] 버튼, 뷰 탭(BRW-001)
- 화면 틀, 메뉴, 화면 주소, 역할 판정, 공통 표 부품(FND-001)
- Position Detail 화면의 내용(BRW-004)

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | Liquidation 탭이 선택되면 BRW-001이 제공하는 화면 머리와 탭 아래에 Waiting for liquidation 카드와 Liquidation events 카드를 이 순서로 보인다 | [기획] 1단계 화면 BRW-01:Liquidation |
| R2 | Waiting for liquidation 표에는 공통 Grade 판정 결과가 Liquidatable인 포지션만 예시 데이터 `positions`의 순서대로 보인다 | [기획] 프로토타입 `vBorrow` Liquidation 분기, 00-common §8 `gradeOf` |
| R3 | Waiting for liquidation 카드 제목은 `Waiting for liquidation · {행 수}`이다 | [기획] 1단계 화면 H2, 프로토타입 `vBorrow` |
| R4 | Waiting for liquidation 표는 Position, Investor, LTV, LLTV, Past maturity, Last notice 열을 보이고 각 칸을 정해진 규칙으로 채운다 | [기획] 1단계 화면 표, 프로토타입 `vBorrow` |
| R5 | Waiting for liquidation 표의 행과 LTV 칸은 위험(bad) 톤으로 강조한다 | [기획] 프로토타입 `hl-bad`, `t-bad` |
| R6 | Waiting for liquidation 행을 누르면 그 포지션의 Position Detail(BRW-004) 화면이 열린다 | [기획] 프로토타입 `go('position',{id})` |
| R7 | Liquidation events 표에는 기준 시각보다 30일 넘게 앞선 이벤트를 뺀 나머지 청산 이벤트가 예시 데이터 `liqEvents`의 순서대로 보인다. 하한은 없어 기준 시각보다 뒤의 이벤트도 보인다 | [기획] "Liquidation events 표(최근 30일 고정)", 프로토타입 `lqList` |
| R8 | Liquidation events 카드 제목은 `Liquidation events · Last 30 days · {행 수}`이다 | [기획] 1단계 화면 H2, 프로토타입 `vBorrow` |
| R9 | Liquidation events 표는 Time, Position, Type, LTV before → after, Collateral seized, Debt repaid, Shortfall, After 열을 보이고 이벤트 값을 바꾸지 않고 그대로 보인다 | [기획] 1단계 화면 표, 프로토타입 `vBorrow` |
| R10 | Liquidation 탭의 두 카드에는 조작 버튼(알림 재발송, 기간 선택, CSV 내보내기, 청산 실행)을 두지 않는다 | [기획] "이번 범위에서 빼는 것", 1단계 화면, 00-common §2 |
| R11 | 두 표에 넣는 데이터 값은 모두 HTML 이스케이프를 거쳐 글자 그대로 보인다 | [코드] CLAUDE.md "화면 규칙" `esc()` |
| R12 | 만기 경과와 30일 판정의 기준 시각은 데이터의 `today`이다. 컴퓨터의 현재 시각을 쓰지 않는다 | [기획] 00-common §7 `today`, §8 `dday`, 프로토타입 `lqList`의 `TODAY` |
| R13 | Waiting for liquidation 행의 LTV 칸 값 뒤에는 All 뷰(BRW-001)와 같은 규칙으로 담보의 오라클 상태 배지(Price paused, Price delayed, Market closed 중 하나)를 보인다. 대기 목록 판정은 오라클 상태와 무관하게 지금 저장된 가격으로 한다 | [답변 Q3], 배지 위치는 [답변 Q10] |

## 4. 수용 기준 (AC)

정의
- LTV = `debt` ÷ (`qty` × `price[마켓의 col]`) × 100. `debt` > 0이고 담보 평가액(`qty` × 가격) > 0이면 이 값이다. `debt` > 0이고 담보 평가액이 0(`qty` 0 또는 가격 0)이면 LTV를 무한대로 본다([답변 Q2], [답변 Q8]). `debt` ≤ 0이면 값 없음이다. 00-common §8 `ltv`.
- Liquidatable 판정은 00-common §8 `gradeOf`를 따른다. `status`가 Active가 아니거나 `debt` ≤ 0이면 Grade가 없고, LTV ≥ 마켓 `lltv`(비교 방법은 AC29, 무한대 LTV 포함) 또는 만기 경과이면 Liquidatable이다.
- 만기 경과 = 기준 시각 `today`가 마켓 `mat`(UTC 날짜)의 00:00 UTC 이상이다. 만기일 당일도 만기 경과다([답변 Q5]).
- 경과일(이벤트) = (`today` − 이벤트 시각) ÷ 86,400,000ms. 이벤트 시각은 `liqEvents` 한 건의 0번째 값 `YYYY-MM-DD HH:mm`을 UTC로 읽는다. 프로토타입 `lqList`.
- 표시 숫자 형식 fmt(n, d)는 en-US 천 단위 구분, 소수 d자리 고정이다. web/lib/format.js `fmt`.

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | Borrow › Positions 화면 | Liquidation 탭을 선택한다 | 본문에 Waiting for liquidation 카드가 먼저, Liquidation events 카드가 그 다음에 보인다 | [기획] 1단계 화면 BRW-01:Liquidation |
| AC2 | R2 | 포지션이 `status` Active, `debt` > 0, LTV ≥ 마켓 `lltv` | Liquidation 탭을 연다 | 그 포지션이 Waiting for liquidation 표에 행으로 보인다 | [기획] 00-common §8 `gradeOf`, §5.4 "Liquidatable ≥ LLTV" |
| AC3 | R2 | 포지션이 `status` Active, `debt` > 0, LTV < `lltv`, 만기 경과(`today` ≥ 마켓 `mat` 00:00 UTC) | Liquidation 탭을 연다 | 그 포지션이 Waiting for liquidation 표에 행으로 보인다 | [기획] 00-common §8 `gradeOf`, §5.4 "또는 만기 경과". 만기 경과 기준은 [답변 Q5] |
| AC4 | R2 | 포지션이 `status` Active, `debt` > 0, LTV < `lltv`, 만기 경과 아님(`today` < 마켓 `mat` 00:00 UTC) | Liquidation 탭을 연다 | 그 포지션은 Waiting for liquidation 표에 보이지 않는다 | [기획] 00-common §8 `gradeOf`. 만기 경과 기준은 [답변 Q5] |
| AC5 | R2 | 포지션의 `status`가 Active가 아니거나 `debt` ≤ 0. LTV와 만기 조건은 무관 | Liquidation 탭을 연다 | 그 포지션은 Waiting for liquidation 표에 보이지 않는다 | [기획] 00-common §8 `gradeOf` "Active가 아니거나 부채가 0이면 Grade가 없다" |
| AC6 | R2 | Liquidatable 포지션이 둘 이상 | Liquidation 탭을 연다 | 행 순서가 `positions` 배열 안의 순서와 같다 | [기획] 프로토타입 `S.positions.filter` (정렬 없음) |
| AC7 | R3 | Liquidatable 포지션 n개(0 포함) | Liquidation 탭을 연다 | 카드 제목이 `Waiting for liquidation · n`이다 | [기획] 프로토타입 `${w.length}` |
| AC8 | R4 | Waiting for liquidation 표 | 표를 그린다 | 머리 행이 왼쪽부터 `Position`, `Investor`, `LTV`, `LLTV`, `Past maturity`, `Last notice`이다 | [기획] 1단계 화면 표 |
| AC9 | R4 | Waiting for liquidation 행 | 행을 그린다 | Position 칸은 `id`, Investor 칸은 `{inv} · {name}`이다 | [기획] 프로토타입 `${p.id}`, `${p.inv} · ${p.name}` |
| AC10 | R4 | Waiting for liquidation 행 | 행을 그린다 | LTV 칸은 fmt(LTV, 1) 뒤에 `%`를 붙인 값이다. 소수 1자리 반올림은 AC31을 따른다. 담보 평가액이 0이라 LTV가 무한대인 행은 AC26을 따른다 | [기획] 프로토타입 `fmt(ltv(p),1)%`. 평가액 0은 [답변 Q2], 반올림은 [답변 Q11] |
| AC11 | R4 | Waiting for liquidation 행 | 행을 그린다 | LLTV 칸은 마켓 `lltv` 값을 형식 변환 없이(JavaScript 기본 문자열 변환 결과 그대로, 지수 표기가 나오면 지수 표기 그대로) 쓰고 뒤에 `%`를 붙인 값이다 | [기획] 프로토타입 `${mkt(p.mkt).lltv}%`. 기본 문자열 변환 그대로는 [답변 Q16] |
| AC12 | R4 | Waiting for liquidation 행 | 행을 그린다 | Past maturity 칸은 만기 경과(`today` ≥ 마켓 `mat` 00:00 UTC, 만기일 당일 포함)이면 `Yes`, 아니면 `No`이다 | [기획] 프로토타입 `dday(...)<0?"Yes":"No"`. 만기 경과 기준은 [답변 Q5] |
| AC13 | R4 | 포지션 `notice`가 있다 | 행을 그린다 | Last notice 칸은 `{notice.t} · {notice.at}`이다. `notice.ok` 값과 무관하다 | [기획] 프로토타입 `p.notice.t+" · "+p.notice.at` |
| AC14 | R4 | 포지션 `notice`가 null | 행을 그린다 | Last notice 칸은 `—`이다 | [기획] 프로토타입 `:"—"` |
| AC15 | R5 | Waiting for liquidation 행 | 행을 그린다 | 행 배경은 `--bad-bg` 토큰, LTV 칸 글자는 `--bad` 토큰 색과 굵은 글꼴(font-weight 700)로 보인다 | 굵기 700은 [답변 Q13]. [답변 Q9] 프로토타입 class `hl-bad`, `t-bad b`를 FND-001 공통 부품·토큰으로 둔다. 대응하는 기존 토큰 `--bad-bg`, `--bad`(라이트·다크 모두 있음)는 [코드] web/styles.css |
| AC16 | R6 | Waiting for liquidation 행 | 행을 누른다 | 그 행 `id`의 Position Detail(BRW-004) 화면으로 이동한다. BRW-004 화면이 아직 없으므로 주소가 `#/position/<id>`로 바뀌는 것으로 판정한다 | [기획] 프로토타입 `go('position',{id:'${p.id}'})`. 이동 판정은 [답변 Q14] |
| AC17 | R7 | 이벤트 경과일 ≤ 30 (30 포함) | Liquidation 탭을 연다 | 그 이벤트가 Liquidation events 표에 보인다 | [기획] 프로토타입 `lqList` `<=d` |
| AC18 | R7 | 이벤트 경과일 > 30 | Liquidation 탭을 연다 | 그 이벤트는 Liquidation events 표에 보이지 않는다 | [기획] 프로토타입 `lqList` |
| AC19 | R7 | 이벤트 시각이 `today`보다 뒤(경과일 < 0) | Liquidation 탭을 연다 | 그 이벤트가 Liquidation events 표에 보인다 | [기획] 프로토타입 `lqList` (하한 없음) |
| AC20 | R7 | 30일 안의 이벤트가 둘 이상 | Liquidation 탭을 연다 | 행 순서가 `liqEvents` 배열 안의 순서와 같다 | [기획] 프로토타입 `S.liqEvents.filter` (정렬 없음) |
| AC21 | R8 | 30일 안의 이벤트 n개(0 포함) | Liquidation 탭을 연다 | 카드 제목이 `Liquidation events · Last 30 days · n`이다 | [기획] 프로토타입 `${UI.f.lq||"Last 30 days"} · ${lqList().length}` |
| AC22 | R9 | Liquidation events 표 | 표를 그린다 | 머리 행이 왼쪽부터 `Time`, `Position`, `Type`, `LTV before → after`, `Collateral seized`, `Debt repaid`, `Shortfall`, `After`이고, 각 행의 칸 1~8은 이벤트의 0~7번째 값을 문자 그대로 보인다. 행을 눌러도 화면이 바뀌지 않는다 | [기획] 1단계 화면 표, 프로토타입 `<tr>` (onclick 없음) |
| AC23 | R10 | Liquidation 탭 | 두 카드를 그린다 | 두 카드 안에 button 요소, 기간 선택 칩, 검색 필터 입력 컨트롤이 하나도 없다. Position 칸 링크(AC30)는 이 판정에 넣지 않는다 | [기획] 1단계 화면 BRW-01:Liquidation, 프로토타입 `vBorrow` Liquidation 분기(`p2` 기간 칩·CSV 버튼은 2단계). 검색 필터 없음은 [답변 Q4], 링크는 [답변 Q7] |
| AC24 | R11 | 데이터 값에 `<`, `>`, `&`, `"`, `'`가 들어 있다 | 화면을 그린다 | 특수 문자는 글자 그대로 보이고 HTML 요소로 해석되지 않는다 | [코드] CLAUDE.md `esc()` |
| AC25 | R12 | 데이터의 `today`를 바꾸거나, `today`는 그대로 두고 컴퓨터 시각을 바꾼다 | 화면을 그린다 | 만기 경과(Past maturity, 대기 목록 포함)와 30일 판정은 `today` 기준으로 계산된다. `today`를 바꾸면 결과가 바뀐 `today` 기준으로 다시 계산되고, 컴퓨터 시각만 바꾸면 결과가 같다 | [기획] 00-common §7 `today`, §8 `dday`, 프로토타입 `lqList`의 `TODAY` |
| AC26 | R2, R4 | 포지션이 `status` Active, `debt` > 0, 담보 평가액 0(`qty` 0 또는 담보 가격 0). 만기 경과 여부는 무관 | Liquidation 탭을 연다 | 그 포지션이 Waiting for liquidation 표에 행으로 보이고(LTV를 무한대로 본다), LTV 칸은 `—`이다 | [답변 Q2], [답변 Q8] |
| AC27 | R13 | Waiting for liquidation 행 | 행을 그린다 | 담보의 오라클 상태에 따라 배지를 최대 1개 보인다. ① `oraclePaused[담보]`가 참 → "Price paused"(bad) ② 아니고 `oracleDelay[담보]`가 참이며 "담보 피드가 24/5이고 `equityOpen`이 거짓"이 아님 → "Price delayed"(warn) ③ 아니고 담보 피드가 "24/5"이며 `equityOpen`이 거짓 → "Market closed"(neu) ④ 그 밖 → 배지 없음. 배지는 LTV 칸 값 뒤에 보이고, 열 구성(AC8)은 바뀌지 않는다 | [답변 Q3] (All 뷰와 같은 배지, 규칙은 BRW-001 AC27, AC28). 배지 위치는 [답변 Q10] |
| AC28 | R2, R13 | 담보의 오라클이 일시 정지, 지연, 장외 중 하나 | Liquidation 탭을 연다 | 대기 목록 포함 여부, LTV 칸, Past maturity 칸은 오라클 상태와 무관하게 지금 저장된 `price`로 계산한다. 지연 전 마지막 Grade를 쓰지 않는다 | [답변 Q3] |
| AC29 | R2 | Active이고 `debt` > 0인 포지션 | LTV ≥ `lltv`를 판정한다 | `debt` × 100과 담보 평가액 × `lltv`를 정확한 값으로 비교한다(`debt` × 100 ≥ 담보 평가액 × `lltv`이면 LTV ≥ `lltv`). 담보 평가액(`qty` × `price`)과 LTV는 자르거나 반올림하지 않은 정확한 값으로 계산하며(평가액이 소수 6자리를 넘어도 맞추지 않는다), 부동소수 오차로 경계 반대쪽에 놓이지 않는다. 반올림은 LTV 칸을 표시할 때 한 번만 한다(AC31) | [답변 Q6], 정확한 값 계산은 [답변 Q11] (BRW-001 Q20과 같은 규칙) |
| AC30 | R6 | Waiting for liquidation 행 | Position 칸의 링크를 누르거나, Tab으로 링크에 가서 Enter를 누르거나, 행의 다른 곳을 마우스로 누른다 | Position 칸은 `id`를 글자로 한 링크이고, 세 동작 모두 그 행 `id`의 Position Detail(BRW-004) 화면으로 이동한다(주소가 `#/position/<id>`로 바뀐다). 행 클릭은 마우스용 보조다 | [답변 Q7], 이동 판정은 [답변 Q14] |
| AC31 | R4 | Waiting for liquidation 행, 담보 평가액 > 0 | LTV 칸을 그린다 | 정확한 LTV 값을 소수 1자리로 한 번만 반올림한다. 버리는 자리가 정확히 절반이면 0에서 먼 쪽으로 올린다 | [답변 Q11] (BRW-001 Q20과 같은 규칙) |
| AC32 | R6 | Waiting for liquidation 행 | Position 칸의 링크를 마우스로 누르거나 Enter로 연다 | 이동은 한 번만 일어난다. 행 클릭 처리가 다시 이동을 일으키지 않는다(주소 변경이 한 번) | [답변 Q14] |
| AC33 | R7, R8 | 데이터에 `liqEvents` 필드가 없다 | Liquidation 탭을 연다 | `liqEvents`가 빈 배열일 때와 같게 보인다. 제목은 `Liquidation events · Last 30 days · 0`이고 표는 빈 표 표시를 따른다(6장). Waiting for liquidation 카드는 영향을 받지 않는다 | [답변 Q15] |

### 4.1 예시

예시 데이터는 web/data/sample.js의 `SAMPLE`이고 `today`는 2026-11-17T08:00:00.000Z이다. 따로 적지 않으면 이 데이터를 쓴다.

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | 예시 데이터 그대로 | Waiting for liquidation 제목 `Waiting for liquidation · 1`, 행 1개: `POS-0091` · `INV-0201 · Investor B` · `56.9%` · `55%` · `No` · `Alert 2 · 11-16 18:02` (LTV = 2,700 ÷ (520 × 9.12) × 100 = 56.93, `today` 2026-11-17T08:00Z < 만기일 2026-12-09 00:00 UTC라 만기 경과 아님). ACRED는 `oraclePaused`, `oracleDelay`가 모두 거짓이고 피드가 24/5가 아니라 오라클 상태 배지가 없다 | AC2, AC7, AC9, AC10, AC11, AC12, AC13, AC27 |
| EX2 | 예시 데이터 그대로 | 다음 포지션은 표에 없다. POS-0084 LTV 50.5, POS-0061 LTV 50.8, POS-0066 LTV 51.9, POS-0077 LTV 35.0, POS-0102 LTV 36.5, POS-0110 LTV 39.1 (모두 LLTV 미만, 만기 전), POS-0070 Repaid | AC4, AC5 |
| EX3 | 예시 데이터 그대로 | Liquidation events 제목 `Liquidation events · Last 30 days · 2`, 행 순서 1) `2026-11-02 16:40` · `POS-0084` · `Before maturity · partial` · `58.1% → 54.6%` · `40 ACRED` · `330.12` · `0.00` · `Active` 2) `2026-11-01 09:05` · `POS-0058` · `After maturity · full` · `48.2% → —` · `412 ACRED` · `3,604.10` · `0.00` · `Liquidated`. POS-0031(경과 59.7일), POS-0012는 없다 | AC17, AC18, AC20, AC21, AC22 |
| EX4 | `liqEvents`에 시각 `2026-10-18 08:00` 이벤트 1건 추가 | 경과일 30.0 → 표에 보인다 | AC17 |
| EX5 | `liqEvents`에 시각 `2026-10-18 07:59` 이벤트 1건 추가 | 경과일 30.0007 → 표에 없다 | AC18 |
| EX6 | `liqEvents`에 시각 `2026-11-18 10:00` 이벤트 1건 추가 | 경과일 −1.08 → 표에 보인다 | AC19 |
| EX7 | 포지션 Active, `qty` 1,000, `debt` 3,648, 담보 ACRED(가격 9.12), 마켓 `lltv` 55, `mat` 2026-11-16 | LTV 40.0, `today` 2026-11-17T08:00Z ≥ 2026-11-16 00:00 UTC → 만기 경과, 표에 보이고 Past maturity `Yes` | AC3, AC12 |
| EX8 | EX7과 같고 마켓 `mat`만 2026-11-17 | `today` 2026-11-17T08:00Z ≥ 2026-11-17 00:00 UTC → 만기일 당일도 만기 경과, 표에 보이고 Past maturity `Yes` | AC3, AC12 |
| EX9 | POS-0091의 `notice`를 null로 바꾼다 | Last notice 칸 `—` | AC14 |
| EX10 | POS-0091의 `notice`를 {t: "Liquidatable", at: "11-17 07:00", ok: false}로 바꾼다 | Last notice 칸 `Liquidatable · 11-17 07:00` | AC13 |
| EX11 | POS-0091의 `name`을 `<b>X</b>`로 바꾼다 | Investor 칸에 글자 `INV-0201 · <b>X</b>`가 보이고 굵은 글씨 요소가 생기지 않는다 | AC24 |
| EX12 | EX7과 같고 마켓 `mat`만 2026-11-18 | `today` 2026-11-17T08:00Z < 2026-11-18 00:00 UTC → 만기 경과 아님, LTV 40.0 < 55 → 표에 없다 | AC4 |
| EX13 | POS-0091의 `qty`, `debt`를 225, 1,128.6으로 바꾼다 | 담보 평가액 225 × 9.12 = 2,052. `debt` × 100 = 112,860 ≥ 2,052 × 55 = 112,860 → 표에 보이고 LTV 칸 `55.0%` | AC2, AC29 |
| EX14 | POS-0091의 `qty`, `debt`를 225, 1,128.59로 바꾼다 | `debt` × 100 = 112,859 < 112,860, 만기 경과 아님 → 표에 없다. 제목 `Waiting for liquidation · 0` | AC4, AC7, AC29 |
| EX15 | POS-0091의 `qty`를 0으로 바꾼다 | 담보 평가액 0, `debt` 2,700 > 0 → 만기 전이지만 표에 보이고 LTV 칸 `—`, Past maturity `No` | AC26 |
| EX16 | `oraclePaused.ACRED`를 참으로 바꾼다 | POS-0091 행이 그대로 보이고(LTV 칸 `56.9%`), LTV 칸 값 뒤에 "Price paused"(bad) 배지가 붙는다 | AC27, AC28 |
| EX17 | `oracleDelay.ACRED`를 참으로 바꾼다 | POS-0091 행이 그대로 보이고, LTV 칸 값 뒤에 "Price delayed"(warn) 배지가 붙는다(ACRED 피드는 24/5가 아니다) | AC27, AC28 |
| EX18 | POS-0091의 `qty`, `debt`를 100, 513으로 바꾼다 | 담보 평가액 100 × 9.12 = 912, LTV = 513 ÷ 912 × 100 = 56.25(정확한 값) ≥ 55 → 표에 보이고, 버리는 자리가 정확히 절반이라 0에서 먼 쪽으로 올려 LTV 칸 `56.3%` | AC10, AC31 |
| EX19 | 예시 데이터 그대로 | POS-0091 행을 누르면 주소가 `#/position/POS-0091`로 바뀐다. Position 칸 링크 `POS-0091`을 누르면 주소 변경이 한 번만 일어난다 | AC16, AC30, AC32 |
| EX20 | 데이터에서 `liqEvents` 필드를 지운다 | Liquidation events 제목 `Liquidation events · Last 30 days · 0`, 행 없음. Waiting for liquidation은 EX1과 같다 | AC33 |
| EX21 | POS-0091 마켓의 `lltv`를 0.0000001로 바꾼다 | LTV 56.93 ≥ 0.0000001 → 표에 보이고 LLTV 칸 `1e-7%` | AC2, AC11 |

## 5. 인터페이스·데이터 변경

- API, DB 스키마, 이벤트, 컨트랙트 함수: 없음. 이 레포에서 데이터는 web/data/sample.js에서 읽는다(00-common §7). 백엔드 연동은 범위 밖이다.
- 읽는 데이터(필드 이름과 뜻은 바꾸지 않는다)
  - `today`
  - `price`
  - `oracleDelay`, `oraclePaused`, `equityOpen`(오라클 상태 배지, AC27)
  - `collat`의 `a`, `feed`(오라클 상태 배지, AC27)
  - `markets`의 `id`, `col`, `mat`, `lltv`
  - `positions`의 `id`, `inv`, `name`, `mkt`, `qty`, `debt`, `status`, `notice`(`t`, `at`)
  - `liqEvents` 한 건 [시각, 포지션, 유형, LTV 전후, 가져간 담보, 상환된 부채, 부족액, 이후 상태]
- 추가할 필드: 없음. Q3 답으로 지금 저장된 가격으로 판정하므로 마지막 Grade 필드는 필요 없다.
- 화면 주소: Borrow › Positions 화면의 Liquidation 탭(시뮬레이터 route `borrow`, 탭 `Liquidation`). 주소 형식은 FND-001이 정한다. 행이나 Position 칸 링크로 여는 Position Detail 주소는 `#/position/<id>`이다([답변 Q14]).

### 5.1 입력 계약

- 보장하는 곳: 앞단이 검증한다. 형식 검증 위치는 web/data/ 모듈 경계(나중에 백엔드 응답 스키마 검증)이고, 이 뷰는 형식이 맞는 입력만 받는다([답변 Q1], 공통 결정 D2).
- 앞단이 보장하는 값의 범위([답변 Q12], BRW-001 Q23·Q24와 같다)
  - `qty`, `price`, `debt`는 0 이상, 소수 6자리 이하의 유한한 수다.
  - `lltv`는 % 값으로 0보다 크고 100 이하인 유한한 수다.
  - 이 뷰는 범위 안의 값을 자르지 않고 정확히 계산한다(AC29).
- 형식이 맞는 입력 안에서 이 뷰가 다루는 경우
  - `positions` 또는 `liqEvents`가 빈 배열(6장)
  - `liqEvents` 필드가 없음. 빈 배열과 같게 본다(AC33, [답변 Q15])
  - `lltv`가 범위 안의 아주 작은 값이라 기본 문자열 변환이 지수 표기가 됨. 그대로 보인다(AC11, [답변 Q16])
  - 포지션의 `notice`가 null(AC14)
  - `liqEvents`의 포지션이 `positions`에 없음(예시 데이터의 POS-0058, POS-0031, POS-0012, 6장)
  - `debt` > 0인데 담보 평가액이 0(AC26)
- 앞단이 막으므로 이 뷰가 처리하지 않는 형식 이탈(이 스펙의 범위 밖)
  - 포지션의 마켓, 담보 가격, 담보의 `collat` 행이 없음
  - `today`가 없거나 읽을 수 없음, 이벤트 시각을 읽을 수 없음
  - `qty`, `price`, `lltv`가 음수이거나 숫자가 아님, `debt`가 숫자가 아님
  - `qty`, `price`, `debt`가 음수, 유한하지 않음, 소수 6자리 초과이거나 `lltv`가 0 이하, 100 초과, 유한하지 않음([답변 Q12])
  - `positions`의 `id` 중복 또는 빈 값
  - `notice`가 있는데 `t`나 `at`이 없음
  - `liqEvents` 한 건의 값이 8개가 아님

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 | 근거 |
|---|---|---|
| Liquidatable 포지션이 없다 | 제목은 `Waiting for liquidation · 0`, 표는 FND-001 공통 표 부품의 빈 표 표시를 따른다 | [기획] 프로토타입 `table(...)`, 선행 스펙 FND-001 |
| 30일 안의 청산 이벤트가 없다 | 제목은 `Liquidation events · Last 30 days · 0`, 표는 FND-001 공통 표 부품의 빈 표 표시를 따른다 | [기획] 프로토타입 `lqList`, 선행 스펙 FND-001 |
| 데이터에 `liqEvents` 필드가 없다 | 빈 배열과 같게 보아 제목은 `Liquidation events · Last 30 days · 0`, 표는 빈 표 표시를 따른다(AC33) | [답변 Q15] |
| `lltv`가 범위 안의 아주 작은 값(예: 0.0000001) | LLTV 칸은 기본 문자열 변환 결과 그대로 지수 표기(`1e-7%`)로 보인다(AC11, EX21) | [답변 Q16] |
| 이벤트의 포지션이 `positions`에 없다 | 이벤트 행은 그대로 보인다. 이벤트 행은 링크가 아니므로 이동하지 않는다 | [기획] 프로토타입 Liquidation events `<tr>` |
| `debt` > 0인데 담보 평가액이 0이고 만기가 지났다 | LTV를 무한대로 보아 Liquidatable로 표에 보이고, LTV 칸은 `—`이다(AC26) | [답변 Q2] |
| `debt` > 0인데 담보 평가액이 0이고 만기 전이다 | LTV를 무한대로 보아 Liquidatable로 표에 보이고, LTV 칸은 `—`이다(AC26) | [답변 Q8] |
| LTV가 수학적으로 LLTV와 같은데 부동소수 계산 결과가 LLTV보다 조금 작거나 크다 | 자르거나 반올림하지 않은 정확한 값으로 비교하므로 수학적으로 같으면 Liquidatable로 표에 보인다(AC29, EX13) | [답변 Q6], [답변 Q11] |
| Waiting for liquidation 행을 키보드로 연다 | Tab으로 Position 칸 링크에 가서 Enter를 누르면 Position Detail로 이동한다(AC30) | [답변 Q7] |
| 담보의 오라클이 Delayed 또는 Paused, 주식 피드가 장외 | 대기 목록 판정과 값은 지금 저장된 가격으로 계산하고, 오라클 상태 배지를 보인다(AC27, AC28) | [답변 Q3] |
| 5.1의 형식 이탈(마켓 없음, 가격 없음, `collat` 행 없음, `today` 없음, 이벤트 시각을 읽을 수 없음, `qty`·`price`·`debt`·`lltv`가 범위 밖 등) | 이 뷰는 처리하지 않는다. 앞단(web/data/ 모듈 경계)이 형식이 맞는 입력만 넘긴다 | [답변 Q1], 범위는 [답변 Q12] |
| Position 칸 링크를 누른다(행 안의 링크라 행 클릭 처리도 받는다) | 이동은 한 번만 일어난다(AC32) | [답변 Q14] |
| 권한 없음: `lp` 역할 | 이 화면은 Admin Portal 화면이므로 `lp` 역할에는 보이지 않는다. 역할에 따른 메뉴와 화면 접근은 FND-001이 정한다 | [기획] 00-common §4 "`lp` 역할은 LP Console만 본다" |
| 외부 호출 실패 | 이 뷰는 외부 호출을 하지 않는다. 데이터는 정적 모듈에서 읽는다 | [기획] 00-common §7 |
| 중복 요청: 같은 행을 여러 번 누른다 | 이 뷰에는 상태를 바꾸는 조작이 없다. 누를 때마다 같은 Position Detail로 이동할 뿐 데이터는 바뀌지 않는다 | [기획] 프로토타입 `vBorrow` Liquidation 분기 (조작 버튼 없음) |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 입력 계약: 이 뷰가 받는 데이터(`positions`, `markets`, `collat`, `price`, `liqEvents`, `today`)의 형식을 누가 보장하는가? (가) 앞단(데이터 제공 쪽)이 검증하므로 이 뷰는 형식이 맞는 입력만 받는다고 본다. (나) 이 뷰가 처리한다. 예: 포지션의 마켓이 없거나 가격이 없으면 그 포지션은 표에서 빼거나 값 칸을 `—`로 보이고, 시각을 읽을 수 없는 이벤트는 표에서 뺀다. (나)를 고르면 5.1에 적은 다른 경우도 함께 정해야 한다. 특히 포지션 담보가 `collat`에 없으면 프로토타입에서는 Liquidatable이 아닌 포지션 하나 때문에 탭 전체가 그려지지 않고, `today`가 없으면 만기 경과 행과 이벤트 행이 모두 사라지며, 같은 `id`가 둘이면 행이 두 개 생겨 이동 대상이 모호해진다. 기획 문서와 기존 코드에는 정한 곳이 없다 — D2에서 정한 부분((가)면 전체): (가) 앞단이 보장한다. 형식 검증 위치는 web/data/ 모듈 경계(나중에 백엔드 응답 스키마 검증)로 하고, 화면은 형식이 맞는 입력만 받는다. 화면 스펙에서 형식 이탈 처리는 범위 밖이다. | 문서대로: D2(가)로 앞단(web/data/ 모듈 경계)이 형식을 보장하므로 이 뷰는 형식이 맞는 입력만 받고, (나)와 5.1의 세부 경우는 처리하지 않는다. (테스트 판단: Claude) (반영: 5.1, 6장) |
| Q2 | `debt` > 0인데 담보 평가액이 0(수량 0 또는 가격 0)이면 LTV를 계산할 수 없다. 이 포지션은 만기가 지났으면 Liquidatable로 표에 들어온다. 이때 LTV 칸을 무엇으로 보이는가? 프로토타입 코드는 `0.0%`를 보인다. `—`로 보일지 정해 달라 | (나) LTV를 무한대로 보고 Liquidatable로 본다. LTV·청산가 칸은 "—"로 보인다. (공통 결정 D29, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: 4장 정의, AC10, AC26, EX15, 6장) |
| Q3 | 본문 "정책 · 확인 필요"는 "오라클 지연 시 마지막 Grade 유지 + '가격 지연' 표시"라고 하지만, 프로토타입의 Waiting for liquidation 표는 현재 가격으로 판정한 Grade만 쓰고 지연 표시가 없다(All 뷰에는 `Price paused`, `Price delayed`, `Market closed` 배지가 있다). Liquidation 뷰에서 (1) 오라클이 Delayed 또는 Paused인 담보의 포지션은 마지막 Grade로 대기 목록 포함 여부를 정하는가, (2) 이 표에도 오라클 상태 배지를 보이는가? (1)이 "예"이면 마지막 Grade를 담을 데이터 필드가 필요하다. 이 판정을 BRW-001과 같은 공통 규칙으로 둘지도 함께 정해 달라 | (가) 현재 저장 가격으로 계산하고 오라클 지연 배지를 함께 보인다. Paused·장외도 같은 규칙이고, Maturity·Liquidation 뷰에도 All 뷰와 같은 배지를 붙인다. (공통 결정 D25, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R13, AC27, AC28, EX1, EX16, EX17, 5장, 6장, 0장. 배지 위치는 Q10) |
| Q4 | 본문 §5.3은 화면의 검색 필터(Position ID, Investor, Market, Grade, Status, Maturity Date)를 적었지만, 1단계 화면과 프로토타입의 Liquidation 탭에는 필터가 없고 두 표에 필터를 적용하지 않는다. Liquidation 뷰에 검색 필터를 보이고 적용하는가? 보이고 적용한다면 필터의 위치(두 카드 밖 별도 카드인지)와 두 표 각각에 적용할 항목도 정해 달라. AC23은 이 답에 맞춰 고친다 | 2단계로 보고 뺀다. (공통 결정 D44, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC23, 2장, 0장) |
| Q5 | 만기 경과 판정은 공통 계산 `dday`(반올림)를 쓴다. 그래서 만기일 당일 12:00 UTC 정각까지는 만기 경과가 아니고(dday = 0. 정각에는 `Math.round(−0.5)` = −0), 12:00 UTC를 넘긴 뒤부터 만기 경과(dday = −1)가 된다(예시 EX7, EX8). Past maturity 칸과 대기 목록 포함 여부를 이 규칙대로 두는가, 아니면 만기일 00:00 UTC가 지나면 바로 만기 경과로 보는가? | (나) 기준 시각이 만기일 00:00 UTC 이상이면 만기 경과로 본다. 만기일 당일 D-day 표시는 D-0이다. 기준 시간대는 UTC다. (공통 결정 D30, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: 4장 정의, AC3, AC4, AC12, EX1, EX7, EX8, EX12) |
| Q6 | LTV ≥ LLTV 비교를 부동소수 계산 결과 그대로 하는가? 예: `qty` 225, 가격 9.12, `debt` 1,128.6이면 수학적으로 LTV가 55%인데 계산 결과는 54.99999999999999라 `lltv` 55에서 대기 목록에 없고, LTV 칸은 `55.0%`로 보인다. 반대로 정확히 55%인데 55.00000000000001이 되어 들어오는 조합도 있다. (가) 그대로 비교(프로토타입) (나) 표시값(소수 1자리)으로 비교 (다) 정수·고정소수 연산이나 허용 오차로 비교. Grade 공통 판정이므로 BRW-001(All 뷰)과 같은 답이어야 한다 | B22를 API가 없는 화면 계산에도 적용한다. (다) 금액은 USDC 최소 단위(소수 6자리) 정수로 계산하고, 비율 경계는 곱셈으로 바꿔 정수끼리 비교한다(예: debt×100 ≥ value×LLTV). 반올림은 표시할 때 한 번만 한다. (공통 결정 D4, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: 4장 정의, AC29, EX13, EX14, 6장. 소수 6자리 처리와 표시 반올림 방식은 Q11) |
| Q7 | Waiting for liquidation 행을 키보드로 어떻게 여는가? (가) 행에 포커스를 주고 Enter로 이동 (나) Position 칸을 링크로 (다) BRW-001의 클릭 행 규칙을 따른다. 공통 기준 B13과 CLAUDE.md가 키보드 조작을 요구하지만 스펙은 행 누름(AC16)만 정했다. button 요소로 만들면 AC23과 충돌한다 | (나) ID 칸을 링크로 둔다(Tab, Enter). 행 클릭은 마우스용 보조로 두고, 행 안 버튼의 클릭·Enter는 행 이동을 일으키지 않는다. (공통 결정 D21, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC23, AC30, 6장) |
| Q8 | `debt` > 0인데 담보 평가액이 0(수량 0 또는 가격 0)이고 만기 전인 포지션을 대기 목록에 넣는가? 공통 `gradeOf`대로면 LTV가 값 없음이라 Liquidatable이 아니고(Safe) 목록에서 빠진다. (가) `gradeOf` 그대로 목록 밖 (나) LTV를 무한대로 보고 Liquidatable로 목록에 넣음. (나)는 공통 판정이 바뀌므로 BRW-001과 함께 정해야 하고, 넣을 때의 LTV 칸 표시는 Q2와 같은 답을 쓴다 | (나) LTV를 무한대로 보고 Liquidatable로 본다. LTV·청산가 칸은 "—"로 보인다. (공통 결정 D29, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: 4장 정의, AC26, EX15, 6장) |
| Q9 | AC15는 프로토타입 class `hl-bad`(행), `t-bad b`(LTV 칸)를 web/styles.css 토큰 `--bad-bg`(행 배경), `--bad`(글자 색)와 굵은 글꼴로 대응시켰다. 기획 문서와 web/styles.css에는 이 class의 실제 스타일이 없다. 이 대응으로 확정하는가? | (가) FND-001 공통 부품·토큰으로 추가한다. 기존 토큰에 대응시킬 수 있으면 대응시키고, 없으면 새 토큰을 라이트·다크 둘 다 더한다. (공통 결정 D27, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC15, 0장) |
| Q10 | (Q3 답 반영 중) Q3 답은 Liquidation 뷰에도 All 뷰와 같은 오라클 상태 배지를 붙이라고 했지만, All 뷰가 배지를 붙이는 Grade 칸이 Waiting for liquidation 표(열 6개, AC8)에는 없다. 배지를 어디에 보이는가? (가) LTV 칸 값 뒤 (나) Position 칸 링크 뒤 (다) 새 열을 더한다(열 이름과 위치도 정해 달라). AC27, EX16, EX17은 이 답에 맞춰 고친다 | (가) LTV 칸 값 뒤에 붙인다. 배지는 가격에 따른 값(LTV)에 붙이는 것이 뜻에 맞고, 열 구성(AC8)은 바꾸지 않는다. 배지 규칙과 모양은 BRW-001 AC27·AC28과 같다. (테스트 판단: Claude) (반영: R13, AC27, EX16, EX17) |
| Q11 | (Q6 답 반영 중) Q6 답은 금액을 USDC 최소 단위(소수 6자리) 정수로 계산한다고 했다. (1) 담보 평가액(`qty` × `price`)이 소수 6자리를 넘으면(예: `qty` 2.5, 가격 9.1234567) 6자리로 어떻게 맞추는가(반올림, 내림, 맞추지 않고 정확한 값으로 계산)? (2) LTV 칸 표시 반올림에서 버리는 자리가 정확히 절반일 때 어느 쪽으로 올리는가? BRW-001은 같은 공통 결정 D4에 대해 BRW-001 Q20 답으로 평가액을 정확한 값으로 계산하고, 표시 반올림은 절반을 0에서 먼 쪽으로 올리기로 정했다. 같은 규칙을 쓰는가? | BRW-001 Q20 답과 같은 규칙을 쓴다. 평가액·LTV는 자르거나 반올림하지 않은 정확한 값으로 계산·비교하고(기존 web/lib/borrow.ts 계산 재사용), 표시할 때 한 번만 절반을 0에서 먼 쪽으로 올린다. (테스트 판단: Claude) (반영: AC10, AC29, AC31, EX18, 6장) |
| Q12 | (검토 spec-review 4-3, spec-review-2 4-3) 5.1 입력 계약에 `qty`·`price`·`debt`의 소수 자릿수와 범위, `lltv`의 범위가 없다. | BRW-001 Q23·Q24 답과 같이 앞단 보장에 더한다: `qty`, `price`, `debt`는 0 이상, 소수 6자리 이하의 유한한 수이고, `lltv`는 % 값으로 0보다 크고 100 이하인 유한한 수다. 범위 밖 값은 이 화면이 처리하지 않는다. (테스트 판단: Claude) (반영: 5.1, 6장) |
| Q13 | (검토 spec-review 4-4, spec-review-2 5-1) AC15 LTV 칸 "굵은 글꼴"의 굵기는? (기존 `.t-bad`는 600, BRW-001 AC31은 700) | BRW-001 AC31과 같이 700으로 한다. (테스트 판단: Claude) (반영: AC15) |
| Q14 | (검토 spec-review 4-5, spec-review-2 5-2) Position 링크를 누르면 행 클릭 처리도 함께 일어나 이동이 두 번 일어나는가? AC16과 AC30이 겹친다. | 링크를 누르면 이동은 한 번만 일어난다(행 클릭 처리가 다시 이동하지 않는다, D21·BRW-001과 같은 방식). AC16(행 클릭 이동)과 AC30(링크 이동)은 하나로 합쳐 적어도 된다. BRW-004 화면이 아직 없으므로 이동 판정은 주소(`#/position/<id>`)가 바뀌는 것까지로 한다. (테스트 판단: Claude) (반영: AC16, AC30, AC32, EX19, 5장, 6장. AC16과 AC30은 번호를 유지하려고 합치지 않았다) |
| Q15 | (verify-report 스펙 질문 1, conformance-report 스펙 질문 1, dev-notes "구현에서 정한 사항"을 합침) 데이터에 `liqEvents` 필드 자체가 없을 때 어떻게 보는가? 5.1은 빈 배열만 다루고(6장) 필드가 없는 경우를 형식 이탈 목록에 적지 않았다. (가) 형식 이탈로 보고 5.1 앞단 보장 목록에 더한다(이 뷰는 처리하지 않는다) (나) 빈 배열과 같게 본다. (현재 구현: `data.liqEvents ?? []`로 빈 배열과 같게 보아 제목 `Liquidation events · Last 30 days · 0`과 빈 표를 보인다. 테스트로 고정하지 않았다. 변이 web/views/borrow.ts:257:52) | 현재 구현대로 (테스트 판단: Claude) (반영: AC33, EX20, 5.1, 6장) |
| Q16 | (verify-report 스펙 질문 2, conformance-report 스펙 질문 2) `lltv`가 계약(5.1: 0보다 크고 100 이하인 유한한 수, 소수 자릿수 제한 없음) 안의 아주 작은 값(예: 0.0000001)이면 AC11 "형식 변환 없이"에 따라 LLTV 칸이 JavaScript 문자열 변환 결과인 지수 표기 `1e-7%`가 된다. 이 표시를 그대로 두는가, 아니면 다른 형식(예: 일반 소수 표기)으로 보이는가? 또는 `lltv` 소수 자릿수를 5.1 앞단 보장에 더하는가? (현재 구현: `${m.lltv}%`로 JavaScript 기본 문자열 변환을 써서 `1e-7%`를 보인다. 이 경우는 테스트하지 않았다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC11, EX21, 6장) |
