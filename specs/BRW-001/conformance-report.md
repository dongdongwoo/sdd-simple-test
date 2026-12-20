판정: PASS
회차: 1
차수: 2

# BRW-001 정합 체크 리포트 (보강 차수 2, 1회차)

대조 기준: 보강된 spec.md 전체(AC1~AC50, EX1~EX32, 6장, Q1~Q33, specs/_baseline.md). 이전 차수(1) 정합 체크 커밋(c7478e0) 뒤 `git diff --stat c7478e0 HEAD -- . ':(exclude)specs'`로 바뀐 파일은 test/brw-001-change-2.test.ts(신규), e2e/brw-001-verify-3.test.ts(신규) 두 개뿐이고 제품 코드(web/)는 바뀌지 않았다. AC1~AC48 판정은 코드가 같으므로 유지하고, 새 항목 AC49 · AC50 · 6장 행 2개 · Q32 · Q33은 코드(web/lib/borrow.ts `normalizeFilter` · `patchFilter` · `filterPositions`, web/views/borrow.ts `borrowHtml`, web/app.ts `setBrwFilter`)와 새 테스트를 직접 읽어 판정했다.

변경 파일(`git diff main...HEAD -- . ':(exclude)specs'`): web/lib/borrow.ts(신규), web/views/borrow.ts(신규), web/app.ts(추가만), web/styles.css(끝에 추가만), test/brw-001.test.ts, test/brw-001-verify.test.ts, test/brw-001-change.test.ts, test/brw-001-change-2.test.ts, test/brw-001-rework.test.ts, e2e/brw-001.test.ts, e2e/brw-001-verify.test.ts, e2e/brw-001-change.test.ts, e2e/brw-001-verify-2.test.ts, e2e/brw-001-verify-3.test.ts, e2e/dash-001.test.ts, e2e/fnd-001.test.ts, e2e/fnd-001-change.test.ts, e2e/fnd-001-verify.test.ts, e2e/fnd-001-verify-7.test.ts

직접 실행 결과(이번 차수): `npm test` 516/516 통과, `npm run lint`(tsc --noEmit) 오류 없음, `npm run build` 뒤 `e2e/brw-001*.test.ts` 40/40 통과. 전체 `npm run e2e`는 이번 차수에 시간 제한으로 끝까지 돌리지 못했다(제품 코드가 이전 차수 PASS 때와 같고, 이전 차수 전체 343/343 통과).

약어: L = web/lib/borrow.ts, V = web/views/borrow.ts, A = web/app.ts(693-717행 추가분), S = web/styles.css(190-211행 추가분), U = test/brw-001.test.ts, UV = test/brw-001-verify.test.ts, UC = test/brw-001-change.test.ts, UR = test/brw-001-rework.test.ts, E = e2e/brw-001.test.ts, EV = e2e/brw-001-verify.test.ts, EC = e2e/brw-001-change.test.ts, EV2 = e2e/brw-001-verify-2.test.ts, UC2 = test/brw-001-change-2.test.ts, EV3 = e2e/brw-001-verify-3.test.ts

## 대조표

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | V `borrowHtml`(pageHead 제목 "Borrow — Positions", Export CSV 버튼 1개, `tabs(BRW_TABS, tab)`), A `registerView('borrow')` | U "AC1", E "AC1 EX1 EX2"(ops·appr·co) | 제목·버튼 수·탭 순서·All 선택을 세 역할에서 확인 |
| AC2 | 충족 | FND-001 `setTab`(replace) + A `tabs: BRW_TABS`, V 탭 분기 | U "AC2 AC44", E "AC2 AC44", EV "verify AC2" | 주소 탭 값, history.length 불변, All 복귀, 머리 한 벌 |
| AC3 | 충족 | V(머리 버튼 1개, 카드 버튼 4개 외 버튼 없음) | U "AC3", E "AC3" | Repay·Add collateral·Borrow more·Resend notice 없음 |
| AC4 | 충족 | L `ltvOf`(debt>0 && 평가액>0일 때만 debt×100÷평가액) | U "AC4" 2건, UV 불변식 | |
| AC5 | 충족 | L `gradeOfPosition`(① lltv 또는 `matured` ② a1 ③ max 초과 ④ Safe, 평가액 0이면 `debt×100 ≥ 0`으로 ①) | U "AC5 EX19", "EX20", "EX26", "EX24", "price 0", "BUIDL max 35" | 부등호(≥, ≥, >)와 순서가 스펙과 같음 |
| AC6 | 충족 | L null 반환, V `gradeHtml` "—", `ob = gr ? … : null` | U "AC6 EX10" | |
| AC7 | 충족 | V `badge(gr, GT[gr])` | U "AC7" | |
| AC8 | 충족 | L `gradeCards`(`sumDec`), V `cardsHtml`("USDC " + `fmtDec(amount,0)`) | U "AC8 EX1", "AC8 gradeCards", UV "AC8 AC9 AC37 불변식" | |
| AC9 | 충족 | L `gradeCards(data)`가 필터 전 전체 positions 사용 | U "AC9 EX15", E "AC10 AC9 EX15 EX16" | |
| AC10 | 충족 | A `BRW_ACTIONS.card`(gr 패치, `#bg` 값 변경, `refreshResults`) | E "AC10 AC9 EX15 EX16", EV "verify AC10 6장"(세 번 누름) | 다른 필터 값 유지 확인 |
| AC11 | 충족 | V `filtersHtml`, L `defaultFilter` | U·E "AC11 AC35 AC43" | 순서, placeholder, id `bm` `bg` `bs`, 처음 값 |
| AC12 | 충족 | L `filterPositions` → `matchText(n.q, p.id)` | U "AC12 EX11 EX30", E "AC12 AC18 EX11 EX30" | |
| AC13 | 충족 | L `matchText(n.inv, p.inv + p.name)` | U·E "AC13 EX12" | |
| AC14 | 충족 | L `marketOptions`(Unregistered 제외, 중복 이름에 " · id"), `filterPositions`(마켓 id 비교) | U "AC14 EX13", "AC14 AC29 EX14", "AC14 EX29", "AC14 6장", UC "AC14 Q31", UV "EX29", E "AC14 AC18" | 구분자 " · " 확인(Q31) |
| AC15 | 충족 | L `GRADE_OPTIONS`, `gradeOfPosition(p) === n.gr` | U "AC15", UV "AC15 불변식", E "AC15 AC16 AC17" | |
| AC16 | 충족 | L `STATUS_OPTIONS`, `p.status === n.st` | U "AC16 EX17", E | |
| AC17 | 충족 | L `filterPositions`(&&) | U "AC17 EX18", UV 교집합 불변식, E | |
| AC18 | 충족 | V 필터 묶음은 `results()` 밖, 기존 FND-001 입력·변경 처리 → `refreshResults` | E "AC12 AC18"(요소·포커스·커서 유지), E "AC14 AC18", EV "verify AC18" | |
| AC19 | 충족 | V `BRW_COLUMNS` | U "AC19" | |
| AC20 | 충족 | V `rowHtml`(링크, "inv · name", `badge('Hold','bad')`/"—", Hold 칸에 동작 없음) | U "AC20 AC32", E "AC20 AC25 AC27 AC31" | |
| AC21 | 충족 | L `marketCell`, `ddayLabel` | U "AC21", "AC5 EX20", "AC5 EX26" | |
| AC22 | 충족 | V Collateral `fmtDec(dec(qty),0) · fmtDec(collateralValue,0) USD`, Debt `fmtDec(dec(debt),2)`. `roundFixed`가 절반을 0에서 먼 쪽으로 올림 | U "AC22", UC "AC22 AC37 EX32", "AC22 AC37"(0.5→1, 1.5→2, 2.4999→2, 1234.5→1,235), UV 불변식 | 보강된 수량 반올림 문장 포함 |
| AC23 | 충족 | V `fmtRatio(ltv,1)%` / "—" | U "AC23", "AC37 EX31"("45.0%") | |
| AC24 | 충족 | L `liqPriceOf`, `liqGapPct`, `roundRatio`(결과 0이면 부호 없음) | U "AC24", "AC24 AC37 EX27", "AC24 AC29 EX25", UV 불변식 | status 무관 |
| AC25 | 충족 | V `liqN > 0` → `<br><span class="muted">liquidated ×N` | U "AC25", E "AC20 AC25 …" | |
| AC26 | 충족 | V `rate !== undefined && rate !== 0 ? `${rate}%` : '—'` | U "AC26 EX28" | |
| AC27 | 충족 | L `oracleBadge`(Paused > Delayed > Market closed) | U "AC27 AC28 EX21 EX22", E "AC20 … AC27" | |
| AC28 | 충족 | L `delayCounted` | U "AC27 AC28 …", "AC28 feed 없음" | |
| AC29 | 충족 | L `sortGroup`(0/1/2), `sortPositions`(안정 정렬, `cmpRatio`, 같은 묶음 0) | U "AC29 EX2", "AC29 6장", "AC37 거리 비교", UV "AC29 불변식" 2건, "EX24", "EX25", "EX31" | |
| AC30 | 충족 | V `borrowResultsHtml` 제목, 기존 `table()` 빈 목록 | U "AC30 6장", E "… EX16", UV 불변식 | |
| AC31 | 충족 | V `hl-bad`/`hl-warn`, LTV `t-bad b`/`t-warn b`; S `tr.hl-bad td`, `.brw-card td.c-ltv.b{font-weight:700}` | U "AC31", E "AC20 … AC31", EC "AC31"(강조 4행 700, 다른 행 700 아님) | 보강된 굵기 700 포함 |
| AC32 | 충족 | V 링크 `formatHash('position', id)`, 행 `data-action=brw-open`, A `navigate('position', id)` | U "AC20 AC32", E "AC32"(클릭, Tab+Enter, 행 다른 곳) | |
| AC33 | 충족 | A `BRW_ACTIONS.csv` → `toast('CSV exported')` | U "AC33", E "AC33", EV "verify AC33 AC44 6장" | 내려받기 없음, 필터·목록·카드 불변 |
| AC34 | 충족 | V `CARD_TONE`, S `.stat .x.warn/.bad` | U "AC34", EV "verify B14"(색) | |
| AC35 | 충족 | V `BRW_IDS.q='bq'`, `inv='binv'` | U·E "AC11 AC35 AC43", UC "AC35 Q31" | |
| AC36 | 충족 | L 계산은 `data.price`만 사용, 오라클 상태는 `oracleBadge`에서만 | U "AC36" | |
| AC37 | 충족 | L `Ratio`(BigInt 유리수), `cmp`(Dec), `sumDec`, `roundRatio`/`roundFixed`(절반 0에서 먼 쪽, 0이면 부호 없음) | U "AC37 EX31", "AC37 EX23", "AC24 AC37 EX27", "AC37 반올림", "cmpRatio", "거리 비교", UC "AC37 Q31"(카드 1000.5→20,301, 1000.49→20,300), UC 수량 반올림, UV 불변식 | 카드 금액·수량 반올림 문장(보강분) 포함 |
| AC38 | 충족 | A 필터를 `ui['brw']`에 둠(메뉴 클릭 시 FND-001이 ui 초기화), L `filterFromUi` | U "AC38", E "AC38" | |
| AC39 | 충족 | FND-001 라우팅(`tabs: BRW_TABS`, replace), V 탭 밖이면 All | U "AC39", E "AC39"(`maturity`, `Nope`) | |
| AC40 | 충족 | V 카드 `<button type="button">`, 선택 상태 표시 없음 | U "AC40", E "AC40" | |
| AC41 | 충족 | 기존 FND-001 조합 입력 처리, V 입력에 `data-on` | E "AC41" | |
| AC42 | 충족 | V `clipCell`(title 전체 값), S `.brw-card .clip` | U "AC42", E "AC42", EV "verify AC42" | |
| AC43 | 충족 | V `maxlength="500"` | U·E "AC11 AC35 AC43" | |
| AC44 | 충족 | V `borrowHtml` 탭 분기(머리 + `<p class="empty">Not built yet.</p>`) | U "AC2 AC44", E "AC2 AC44", EV "verify AC33 AC44 6장" | |
| AC45 | 충족 | A 카드 동작이 `refreshResults`만 부르고 카드·필터를 다시 그리지 않음 | EC "AC45"(Enter·Space·마우스, 카드·머리·필터 요소 표시 유지, 포커스 카드에 남음, `#bg`만 바뀌고 결과 h2는 새로 그려짐) | |
| AC46 | 충족 | V `BRW_IDS.csv = 'brw-csv'`, 머리는 탭 분기 앞에서 그림 | UC "AC46", EC "AC46"(세 탭) | |
| AC47 | 충족 | L `normalizeFilter`(mk가 선택지에 없으면 mk·gr·st를 All, 텍스트 유지), `filterPositions`(선택지 label → 마켓 id), `patchFilter`(조작 뒤 보이던 값 기준), V 선택 상자도 정규화 값으로 그림 | UC "AC47" 3건, UR 4건, EC "AC47", EV2 3건 | 사라짐·이름 바뀜 모두 확인 |
| AC48 | 충족 | S `.c-pos .clip{max-width:90px}`, `.c-inv`·`.c-mkt` 150px, `td.c-grade, c-coll, c-liq{white-space:normal}`, `td.c-grade .badge{nowrap}` | EC "AC48" 2건(1280px에서 표 넘침 없음, 긴 값이면 `.table-wrap`만 스크롤·문서 스크롤 없음) | |
| AC49 | 충족 | L `normalizeFilter` 300행(Market 유효 또는 All이면 `gr`·`st` 중 `GRADE_OPTIONS`·`STATUS_OPTIONS` 밖인 값만 'All', 나머지·텍스트 그대로), `filterPositions`가 정규화 값으로 거름, V `borrowHtml` 158행이 정규화 값으로 선택 상자를 그림 | UC2 "AC49" 4건(스펙 예: Market 유효 + Grade "Foo" + Status Repaid → Market·Repaid로만 거름을 실제 id로 비교, Status만 밖, 텍스트 필터 유지, 선택 상자 selected "All"·나머지는 저장 값) | 화면 조작으로 만들 수 없는 값이라 단위 테스트가 적합. 스펙 문구와 구현이 같음 |
| AC50 | 충족 | ① L `normalizeFilter`·`filterPositions`·V `borrowHtml`은 새 객체를 돌려주고 저장 값(`ui['brw']`)은 쓰지 않음. A `render`/`results`는 `filterFromUi(c.ui.brw)`만 읽음 ② A `setBrwFilter` → L `patchFilter`(`{...normalizeFilter(filterFromUi(raw)), ...patch}`), 입력 칸·선택 상자·카드 모두 `setBrwFilter` 경유 | UC2 "AC50 ①" 2건(다시 그려도 저장 값 불변, 마켓 복귀 시 예전 세 값으로 거르고 그림), "AC50 ②" 3건(텍스트·선택 상자·카드 패치 시 All 확정 뒤 덮어쓰기, 마켓 복귀 뒤에도 All, AC49 경우 선택지 밖 값만 All·텍스트 유지), EV3 3건(실제 브라우저: ① 복귀 시 Caution·Active·마켓 재적용과 POS-0066·POS-0061, ② 입력 칸·Safe 카드 뒤 복귀해도 All) | ①·② 모두 실제 흐름으로 확인 |

### 4.1 예시

| 항목 | 판정 | 검증 테스트 |
|---|---|---|
| EX1 | 충족 | U "AC8 EX1", E "AC1 EX1 EX2" |
| EX2 | 충족 | U "AC29 EX2", E "AC1 EX1 EX2" |
| EX3~EX9 | 충족 | U "EX3~EX9"(행 글자), E "AC20 … EX3 EX6 EX7"; EX8 Safe는 U "AC5 BUIDL max 35" |
| EX10 | 충족 | U "AC6 EX10" |
| EX11, EX30 | 충족 | U "AC12 EX11 EX30", E "AC12 AC18 EX11 EX30" |
| EX12 | 충족 | U·E "AC13 EX12" |
| EX13, EX14 | 충족 | U "AC14 EX13", "AC14 AC29 EX14", E "AC14 AC18 EX13 EX14" |
| EX15, EX16 | 충족 | U "AC10 EX15 EX16", "AC9 EX15", E "AC10 AC9 EX15 EX16" |
| EX17, EX18 | 충족 | U "AC16 EX17", "AC17 EX18", E "AC15 AC16 AC17 EX17 EX18" |
| EX19 | 충족 | U "AC5 EX19" |
| EX20 | 충족 | U "AC5 EX20", UV "EX20" |
| EX21, EX22 | 충족 | U "AC27 AC28 EX21 EX22" |
| EX23 | 충족 | U "AC37 EX23" |
| EX24 | 충족 | U "AC5 AC24 AC29 EX24", UV "EX24" |
| EX25 | 충족 | U "AC24 AC29 EX25", UV "EX25" |
| EX26 | 충족 | U "AC5 EX26" |
| EX27 | 충족 | U "AC24 AC37 EX27" |
| EX28 | 충족 | U "AC26 EX28" |
| EX29 | 충족 | U "AC14 EX29", UV "EX29" |
| EX31 | 충족 | U "AC37 EX31", UV "EX31" |
| EX32 | 충족 | UC "AC22 AC37 EX32"("3 · 23 USD") |

### 6장 엣지 케이스

| 상황 | 판정 | 구현 / 검증 |
|---|---|---|
| 포지션 없음 | 충족 | U "AC30 6장" |
| 필터 결과 없음 | 충족 | E "AC10 AC9 EX15 EX16"(No results, 카드 불변) |
| 특수 문자 입력 | 충족 | `esc()`; U "6장 특수 문자", UV "verify 6장 특수 문자", EV "verify 6장" |
| 앞뒤 공백 | 충족 | `matchText`; U·E EX30 |
| 만기 지난 마켓 | 충족 | U "AC5 EX20" |
| 오라클 정지·지연·장외 | 충족 | U "AC27 AC28", "AC36" |
| 주말·공휴일 | 충족 | `equityOpen`만 사용(L `delayCounted`, `oracleBadge`); U "AC27 AC28 EX21 EX22" |
| 거리 같음 / 청산가 없음 여럿 | 충족 | U "AC29 6장" |
| 평가액 0 · Active · debt>0 | 충족 | U "EX24", "price 0" |
| 계약 밖 입력 4행(참조 없음·형식 오류, 음수·NaN, 소수 6자리 초과, lltv>100) | 해당 없음 | 스펙이 계약 밖·따로 처리 안 함으로 정함. 구현은 참조 없음에 throw 방어만 있음 |
| 정확한 값 비교·한 번 반올림 | 충족 | U "AC37" 계열, UV 불변식 |
| Liquidated · debt>0 | 충족 | U "AC24 AC29 EX25", UV "EX25" |
| lp 역할 | 충족 | FND-001 라우팅(변경 없음), 이 스펙이 새로 정한 동작 없음 |
| 외부 호출 실패 | 충족 | diff에 외부 호출 없음 |
| 같은 카드 여러 번 | 충족 | EV "verify AC10 6장" |
| Export CSV 연달아 | 충족 | E "AC33", EV "verify AC33 AC44 6장" |
| 같은 투자자·마켓 종결·새 포지션 | 충족 | U "6장: 같은 투자자 …" |
| 경계값 부동소수 오차 | 충족 | U "AC37 EX23" |
| 만기일 당일 | 충족 | U "AC5 EX26" |
| 대상 화면 미구현 | 충족 | E "AC32", E "AC2 AC44" |
| 탭 값이 세 탭 밖 | 충족 | E "AC39" |
| col·mat 같은 마켓 | 충족 | U·UV EX29, UC "AC14 Q31" |
| Unregistered 마켓의 포지션 | 충족 | U "AC14 6장" |
| 키보드로 카드·행 | 충족 | E "AC40", E "AC32", EC "AC45" |
| 조합 입력 | 충족 | E "AC41" |
| 거리 % -0.05~0 | 충족 | U "AC24 AC37 EX27" |
| 아래 자리가 정확히 5 | 충족 | U "AC37 반올림", "AC37 EX31", UC 수량·카드 반올림 |
| rate 0 | 충족 | U "AC26 EX28" |
| 포지션 매우 많음 | 충족 | 페이지 나눔 없음(V `borrowResultsHtml`), 제목 건수 = 행 수는 UV 불변식 |
| 긴 값(말줄임, 최대 폭, 줄바꿈 허용) | 충족 | E "AC42", EV "verify AC42", EC "AC48" 2건 |
| Market 값이 선택지에 없음 | 충족 | UC "AC47", UR, EC "AC47", EV2 |
| Market 유효인데 저장된 Grade·Status 값이 선택지 밖 | 충족 | L `normalizeFilter` 300행; UC2 "AC49" 4건 |
| AC47·AC49 경우에서 사라진 마켓이 돌아옴 / 필터 하나를 바꿈 | 충족 | L `patchFilter`, A `setBrwFilter`; UC2 "AC50" 5건, EV3 3건 |
| qty에 소수 | 충족 | UC "AC22 AC37 EX32", "AC22 AC37" |
| 입력 500자 초과 | 충족 | U·E "AC43" |

### 미결 질문 답 (Q1~Q33)

| 질문 | 판정 | 비고 |
|---|---|---|
| Q1 | 충족 | 평가액 0 처리(AC5, AC24, AC29) |
| Q2 | 충족 | 토스트만(AC33) |
| Q3 | 충족 | AC36 |
| Q4 | 충족 | Maturity Date 필터 없음 |
| Q5 | 충족 | 안정 정렬, 같은 묶음 0 반환(L 200행) |
| Q6 | 충족 | AC38 |
| Q7 | 충족 | EX25 |
| Q8 | 충족 | `equityOpen`만 따름 |
| Q9, Q20, Q23 | 충족 | 정확한 유리수·Dec 계산, 표시 때 한 번 반올림 |
| Q10 | 충족 | `dday`·`matured`(UTC, 만기일 00:00부터 경과), EX26 |
| Q11 | 충족 | AC2, AC32, AC39 |
| Q12 | 충족 | AC14 |
| Q13 | 충족 | AC40, AC32 |
| Q14 | 충족 | AC18, AC41 |
| Q15 | 충족 | "0.0%" |
| Q16 | 충족 | AC26 |
| Q17 | 충족 | 전체 한 표 |
| Q18 | 충족 | AC42, AC43 |
| Q19 | 충족 | trim |
| Q21 | 충족 | AC44 |
| Q22, Q24 | 충족 | 계약 밖 값 처리 없음(스펙대로) |
| Q25 | 충족 | AC45 |
| Q26 | 충족 | AC46 |
| Q27 | 충족 | AC47 |
| Q28 | 충족 | AC48 |
| Q29 | 충족 | AC22, EX32 |
| Q30 | 충족 | AC31 굵기 700 |
| Q31 | 충족 | AC14 구분자, AC35 id, AC37 카드 금액 반올림 |
| Q32 | 충족 | AC49 |
| Q33 | 충족 | AC50 |

### 공통 기준

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | `npm test` 516/516, BRW-001 E2E 40/40(이번 차수), 전체 E2E 343/343(이전 차수, 이후 제품 코드 변경 없음) |
| B2 | 충족 | `npm run lint` 오류 없음 |
| B3 | 충족 | 기존 동작 변화는 Borrow 화면 제목(AC1이 요구)뿐. 아래 "기존 코드 수정" 참고 |
| B10, B11 | 충족 | E "B10 B11"(400px 문서 가로 스크롤 없음, 1280px 잘림·표 스크롤 없음), EC "AC48" |
| B12 | 충족 | EV "verify B12", 각 E/EC 테스트의 `errors` 빈 배열 |
| B13 | 충족 | E "AC40", "AC32", "AC12 AC18", EV "verify AC18", EC "AC45" |
| B14 | 충족 | EV "verify B14"(라이트·다크 대비 4.5:1) |
| B20, B21 | 해당 없음 | API 없음 |
| B22 | 충족 | 금액·수량 계산은 Dec/BigInt(L), Q9 답으로 적용 |

## 인터페이스 불일치

없음. 읽는 필드(`today`, `price`, `oracleDelay`, `oraclePaused`, `equityOpen`, `collat[].a/max/a1/feed`, `markets[].id/col/mat/lltv/status`, `positions[].id/inv/name/hold/mkt/qty/debt/rate/status/liqN`, `GT`)가 5장과 같고, 데이터 필드 추가가 없다. 화면 주소는 FND-001의 `formatHash('position', id)`와 탭 주소를 그대로 쓴다. CSV 파일 생성 없음.

## 스펙 밖 변경

없음.

## 기존 코드 수정

| 파일 | 내용 | 동작 변화 |
|---|---|---|
| e2e/dash-001.test.ts | AC17 E9의 Borrow 기대 제목 "Borrow" → "Borrow — Positions" | 테스트 기대값만 변경. 화면 변화는 BRW-001 AC1이 요구한 것 |
| e2e/fnd-001-change.test.ts | AC110 EX48의 `/borrow?tab=Maturity` 기대 제목 변경 | 같음(AC1, AC44) |
| e2e/fnd-001-verify-7.test.ts | AC136의 `/borrow` 기대 제목 변경 | 같음(AC1) |
| e2e/fnd-001-verify.test.ts | B13 AC53, AC19의 기대 제목 변경 | 같음(AC1, AC44) |
| e2e/fnd-001.test.ts | AC16 등의 `/borrow` 기대 제목 변경, AC22(구현 전 화면) 대상에서 Borrow 제외 | 같음. Borrow가 구현돼 FND-001 AC22 조건에서 빠짐 |
| web/styles.css | 파일 끝에 규칙 추가(`button.stat`, `.stat .x.warn/.bad`, `tr.hl-bad td`, `.brw-card …`). 기존 규칙 수정 없음 | 없음. `button.stat`, `.x.warn/.bad`, `tr.hl-bad`를 쓰는 다른 화면이 없음(earn·vault의 `.stat`은 div이고 `.x`에 색조 클래스 없음) |
| web/app.ts | import와 파일 끝 Borrow 등록 코드만 추가. 기존 함수 수정 없음 | 없음 |

이번 차수(c7478e0 이후)에 수정된 기존 코드·기존 테스트는 없다(새 테스트 파일 2개만 추가).

## 제외 항목 침범

없음. Maturity·Liquidation 본문은 "Not built yet."만, Position Detail은 주소 이동만, 알림 재발송·Repay·Add collateral·Borrow more 버튼 없음, 대기 주문 열 없음, Maturity Date 필터 없음, CSV 파일 생성·내려받기 없음, 외부 호출 없음. 공통 부품(pageHead, tabs, table, field, select, badge, results)은 FND-001 것을 그대로 씀.

## 스펙 질문

없음. 이전 차수 스펙 질문 1은 Q32 답(AC49)으로 정해졌다.

## 사람 확인 요청

없음. 화면 표시 항목(강조 색, 굵기, 말줄임, 칸 폭, 줄바꿈, 명도 대비)은 E2E 테스트가 계산된 스타일과 크기로 확인한다.

## 변이 분류 이의

없음. verify-report.md(차수 2, 1회차)의 "다" 목록과 "나" 목록이 모두 0건이다. 이전 차수 "나" 2건(L 300:60, 300:110의 `'All'` → `""`)은 AC49가 정한 동작을 바꾸는 변이이고, UC2 "AC49" 테스트가 선택지 밖 값을 'All'로 보는 결과(거른 목록, 선택 상자 selected 값)를 검사하므로 잡힌다는 것을 테스트 내용으로 확인했다.

## 검증 agent에게 요청할 사항

없음

## 개발 agent에게 요청할 수정 사항

없음
