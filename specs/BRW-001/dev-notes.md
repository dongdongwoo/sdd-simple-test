# BRW-001 개발 노트

## AC별 구현 위치

공통 파일
- 계산: `web/lib/borrow.ts` (`BrwData`, `GRADES`, `GRADE_OPTIONS`, `STATUS_OPTIONS`, 유리수 `Ratio`·`cmpRatio`·`roundRatio`, `group`, `fmtDec`, `fmtRatio`, `collateralValue`, `ltvOf`, `gradeOfPosition`, `liqPriceOf`, `liqGapPct`, `liqDistance`, `sortPositions`, `delayCounted`, `oracleBadge`, `ddayLabel`, `marketCell`, `gradeCards`, `defaultFilter`, `filterFromUi`, `marketOptions`, `normalizeFilter`, `filterPositions`, `visiblePositions`). 십진 값은 `web/lib/dashboard.ts`의 `dec`, `mul`, `cmp`, `sumDec`, `roundFixed`, 날짜는 `dday`, `matured`(Q10 기준)를 쓴다. 텍스트 비교는 `web/lib/state.ts` `matchText`(FND-001 R23)
- 화면: `web/views/borrow.ts` (`borrowHtml`, `borrowResultsHtml`, `BRW_TABS`, `BRW_IDS`, `BRW_ACTIONS`, `BRW_COLUMNS`, `BRW_CSV_TOAST`, `BRW_Q_MAX`, `BRW_NOT_BUILT`)
- 화면 등록과 동작: `web/app.ts` (`registerView('borrow', { tabs, render, results })`, 동작 `brw-q`, `brw-inv`, `brw-mk`, `brw-gr`, `brw-st`, `brw-card`, `brw-open`, `brw-csv`). 필터 값은 `ui['brw']`
- 배치: `web/styles.css` (BRW-001 절: 카드 버튼 `button.stat`, 카드 금액 색조 `.stat .x.warn/.bad`, `tr.hl-bad`, `.brw-card` 표 여백·말줄임 `.clip`·줄바꿈 허용 칸)

단위 테스트: `test/brw-001.test.ts`, E2E 테스트: `e2e/brw-001.test.ts`

| AC | 구현 | 단위 테스트 | E2E |
|---|---|---|---|
| AC1 | views `borrowHtml`(`pageHead`, `button`, `tabs`) | AC1 | AC1 EX1 EX2 |
| AC2 | FND-001 탭 처리(app.ts `setTab`, replace), views 탭별 본문 | AC2 AC44 | AC2 AC44 |
| AC3 | views(버튼은 Export CSV, 탭, 카드뿐) | AC3 | AC3 |
| AC4 | lib `ltvOf` | AC4 | |
| AC5 | lib `gradeOfPosition`(정확한 값 비교, `matured`) | AC5 EX19, AC5 EX20, AC5 EX26, AC5 AC24 AC29 EX24, AC5(price 0) | |
| AC6 | lib `gradeOfPosition` null, views `'—'`·배지 없음 | AC6 EX10 | |
| AC7 | views `badge(gr, GT[gr])` | AC7 | AC20 AC25 AC27 AC31 |
| AC8 | lib `gradeCards`(`sumDec`), views `cardsHtml`(`fmtDec(…,0)`) | AC8 EX1, AC8 gradeCards, AC30 6장 | AC1 EX1 EX2 |
| AC9 | views 카드는 `o.data` 전체로 계산 | AC9 EX15 | AC10 AC9 EX15 EX16 |
| AC10 | app.ts `brw-card`(ui 값, `#bg` 값, `refreshResults`) | AC10 EX15 EX16 | AC10 AC9 EX15 EX16 |
| AC11 | views `filtersHtml`, lib `defaultFilter` | AC11 AC35 AC43 | AC11 AC35 AC43 |
| AC12 | lib `filterPositions`(`matchText(q, id)`) | AC12 EX11 EX30 | AC12 AC18 EX11 EX30 |
| AC13 | lib `filterPositions`(`matchText(inv, inv + name)`) | AC13 EX12 | AC13 EX12 |
| AC14 | lib `marketOptions`, `filterPositions`(마켓 id) | AC14 EX13, AC14 AC29 EX14, AC14 EX29, AC14 6장 | AC14 AC18 EX13 EX14 |
| AC15 | lib `GRADE_OPTIONS`, `filterPositions` | AC15 | AC15 AC16 AC17 |
| AC16 | lib `STATUS_OPTIONS`, `filterPositions` | AC16 EX17 | 같음 |
| AC17 | lib `filterPositions`(AND) | AC17 EX18 | 같음 |
| AC18 | views `results()` 영역, FND-001 `data-filters` 처리 | AC18 | AC12 AC18, AC14 AC18, AC10 |
| AC19 | views `BRW_COLUMNS` | AC19 | |
| AC20 | views `rowHtml` Position 링크·Investor·Hold | AC20 AC32 | AC20 AC25 AC27 AC31 |
| AC21 | lib `ddayLabel`, `marketCell` | AC21, AC5 EX20, AC5 EX26 | |
| AC22 | lib `collateralValue`, views `fmtDec` | AC22, EX3~EX9 | |
| AC23 | lib `ltvOf`, views `fmtRatio(…,1)` | AC23, AC5 EX19 | |
| AC24 | lib `liqPriceOf`, `liqGapPct` | AC24, AC24 AC37 EX27, AC24 AC29 EX25 | |
| AC25 | views Status 칸 `.muted` | AC25 | AC20 AC25 AC27 AC31 |
| AC26 | views Rate 칸 | AC26 EX28 | |
| AC27 | lib `oracleBadge` | AC27 AC28 EX21 EX22 | AC20 AC25 AC27 AC31 |
| AC28 | lib `delayCounted` | AC27 AC28 EX21 EX22, AC28 | |
| AC29 | lib `sortPositions`(묶음 ①②③, 정확한 거리, 안정) | AC29 EX2, AC29 6장, AC37(거리 비교), AC24 AC29 EX25 | AC1 EX1 EX2 |
| AC30 | views `borrowResultsHtml` h2, FND-001 `table()` 빈 목록 | AC30 6장, AC10 EX15 EX16 | AC10 AC9 EX15 EX16 |
| AC31 | views `hl-bad`/`hl-warn`, `t-bad b`/`t-warn b`, styles | AC31 | AC20 AC25 AC27 AC31 |
| AC32 | views 링크 `#/position/<id>`, 행 `data-action="brw-open"` → `navigate('position', id)` | AC20 AC32 | AC32 |
| AC33 | app.ts `brw-csv` → `toast('CSV exported')` | AC33 | AC33 |
| AC34 | views `CARD_TONE` | AC34 | |
| AC35 | views `BRW_IDS` | AC11 AC35 AC43 | AC11 AC35 AC43 |
| AC36 | lib 계산이 오라클 상태를 보지 않음 | AC36 | |
| AC37 | lib `Ratio`, `roundRatio`, `fmtDec`, `gradeOfPosition`, `sortPositions` | AC37 EX31, AC37 EX23, AC24 AC37 EX27, AC37(반올림), AC37(거리 비교) | |
| AC38 | `ui['brw']`(FND-001이 메뉴 누름에서 비움), lib `filterFromUi` | AC38 | AC38 |
| AC39 | FND-001 `resolveTab`(registerView `tabs`), views 밖의 탭 값은 All | AC39 | AC39 |
| AC40 | views 카드 `button`, app.ts `brw-card` | AC40 | AC40 |
| AC41 | FND-001 IME 처리(app.ts `composing`) | | AC41 |
| AC42 | views `clipCell`(`title`), styles `.brw-card .clip` | AC42 | AC42 |
| AC43 | views `maxlength="500"` | AC11 AC35 AC43 | AC11 AC35 AC43 |
| AC44 | views `borrowHtml`(머리 한 벌, 본문 "Not built yet."), app.ts `brw-csv` | AC2 AC44 | AC2 AC44 |
| 6장 특수 문자 | views `esc()` | 6장 특수 문자 | |
| B10, B11 | styles `.brw-card` 여백, 줄바꿈 허용 칸 | | B10 B11 |

## 실행한 명령과 결과

- `npm test`: 482개 통과, 실패 0
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run e2e`(빌드 포함): 325개 중 322개 통과, 3개 실패. 실패한 3개는 모두 검증 담당 파일의 테스트이며 아래 "테스트 이의"에 적었다. 새 E2E `e2e/brw-001.test.ts` 19개는 모두 통과한다.
- `npx stryker run --mutate web/lib/borrow.ts,web/views/borrow.ts`: 1차 93.48%. 살아남은 변이 중 `cmpRatio`의 같음·큼, `ltvOf`의 `debt > 0`, 담보별 `a1`·`max` 찾기, `debt` 0 Active 행의 정렬 묶음, 카드 버튼 이어 붙이기를 잡는 단위 테스트를 더하고, `sortPositions`의 비교 함수를 배열 순서 색인 없이 안정 정렬에 맡기도록 줄였다(동작 같음). 2차 95.81%(lib 95.16, views 97.33, 480개 중 21개 살아남음, 기준 90 이상). 남은 것은 계약 밖 값의 예외 분기(마켓·가격·담보 없음), 계약 안에서 같은 동작인 분기(`divRatio`의 음수 분모, `mulRatio` 분모가 1, `roundRatio`의 0 부호, `group`의 소수점 위치 0, 청산가와 차이 %가 늘 함께 있거나 없음) 등이다.

## 다른 스펙의 기존 테스트에서 고친 단언

다른 스펙 개발 담당의 기존 E2E(검증 담당 파일 `*-verify*` 아님) 중 Borrow 화면을 FND-001 빈 자리(h1 "Borrow")로 가정한 단언만 BRW-001 AC1, AC44의 "Borrow — Positions"로 바꿨다. 다른 확인은 바꾸지 않았다.
- `e2e/dash-001.test.ts` "AC17 E9": `#dash-open-borrow`의 기대 제목
- `e2e/fnd-001-change.test.ts` "AC110 EX48 EX49": `/borrow?tab=Maturity&x=1` 경우의 기대 제목
- `e2e/fnd-001.test.ts` "AC16 AC17 AC20 AC21 AC81 EX9~EX12": `/borrow`의 h1(`/position/POS-0091`은 그대로 "Borrow")
- `e2e/fnd-001.test.ts` "AC22: 아직 구현되지 않은 화면은 메뉴 이름을 h1로 연다": 대상에서 Borrow를 뺐다(이 AC의 조건 "아직 구현되지 않은 화면"에서 빠졌다)

## 테스트 이의

세 테스트는 Borrow 화면이 아직 없던 때(FND-001 빈 자리, 제목은 메뉴 이름 "Borrow")를 고정한다. BRW-001이 이 화면을 채우므로 스펙대로 구현하면 실패한다. 검증 담당 파일이라 고치지 않고 실패한 채로 둔다. 실패 내용은 모두 h1 기대값 'Borrow' 대 실제 'Borrow — Positions' 하나뿐이고, 같은 테스트의 다른 단언(주소, 탭, 스크롤 위치)은 그 단언 앞에서 통과했다.

| 테스트 | 실패 내용 | 스펙 근거 |
|---|---|---|
| `e2e/fnd-001-verify-7.test.ts` "AC136 R22: 스크립트 navigate()로 상세 화면으로 옮긴 뒤 뒤로 가면 앞 화면이 맨 위에서 시작한다" | `/borrow` 경우의 h1이 "Borrow"가 아니라 "Borrow — Positions" | BRW-001 R1, AC1 "제목 'Borrow — Positions'" |
| `e2e/fnd-001-verify.test.ts` "B13 AC53 R24: not found 안내의 버튼을 키보드로 눌러 상위 목록으로 간다" | `#/borrow`로 간 뒤 h1이 "Borrow — Positions" | BRW-001 R1, AC1 |
| `e2e/fnd-001-verify.test.ts` "AC19 R7: 뒤로 가기를 하면 앞 화면이 그 탭으로 열린다" | `#/borrow?tab=Maturity`의 h1이 "Borrow — Positions" | BRW-001 AC44 "제목 'Borrow — Positions' … 탭 3개가 All 뷰와 같게 보인다" |

## 검증 담당에게 알릴 것

- 위 "테스트 이의" 3건.
- B10: 1280px 예시 데이터에서 표 내용 폭이 표 영역(974px)과 꼭 같다. 더 긴 값(큰 금액 등)이 오면 표는 `.table-wrap` 안에서 가로로 스크롤된다(CLAUDE.md 넓은 표 규칙).
- AC42 E2E는 `/dist/app.js`의 `state`를 바꾸고 `refresh()`로 다시 그려 긴 값을 만든다.
- AC32 E2E의 "행의 다른 곳 클릭"은 Debt 칸을 누른다. 대상 화면(Position Detail)은 아직 FND-001 빈 자리라 주소 이동까지만 본다(AC32 판정 범위).

## 구현에서 정한 사항

- 요약 카드를 누르면 화면 조작 상태의 Grade 값과 `#bg` 선택 상자 값만 바꾸고 결과 영역만 다시 그린다. 카드 버튼은 다시 만들지 않아 포커스가 카드에 남는다(AC10, AC40이 포커스 위치를 정하지 않음. 키보드로 이어 누를 수 있게 하는 쪽).
- Export CSV 버튼 id는 `brw-csv`. 토스트가 보이는 동안에도 버튼을 막지 않는다(6장 "누를 때마다 토스트").
- Market 선택 상자의 값은 선택지의 표시 글자이고, 거를 때 그 글자의 마켓 id로 바꿔 `mkt`와 비교한다. 선택 상자 값이 선택지에 없으면(데이터가 바뀐 경우) Market · Grade · Status 모두 "All"로 본다.
- 1280px에서 표가 표 영역 안에 들어오도록 Collateral, Liq. price, Grade 칸은 줄바꿈을 허용했다(Grade 칸의 배지 하나하나는 줄바꿈하지 않는다). 말줄임 칸의 최대 폭은 Position 90px, Investor 150px, Market 150px.
- Maturity · Liquidation 탭 본문은 FND-001 빈 자리와 같은 `<p class="empty">Not built yet.</p>`이다.
- `qty`에 소수가 있으면 Collateral 수량도 AC37과 같은 표시 반올림(소수 0자리, 절반은 0에서 먼 쪽)을 한다.
- LTV 칸 강조의 굵기는 700(`.b`)이다. 공통 `.t-bad`(600)가 뒤에 선언돼 있어 `.brw-card td.c-ltv.b`로 700을 지정했다.

## 스펙과 다르게 구현한 부분

없음
