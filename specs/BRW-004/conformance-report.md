판정: PASS
회차: 1
차수: 1

# BRW-004 정합 체크

대조 기준: 보강 1차 뒤의 spec.md 전체(AC1~AC62, EX1~EX40, 6장, Q1~Q33 답변, specs/_baseline.md).
대조 범위: `git diff main...HEAD -- . ':(exclude)specs'` (14개 파일: `web/app.ts`, `web/lib/position.ts`, `web/views/position.ts`, `web/views/components.ts`, `web/styles.css`, `test/brw-004*.test.ts` 4개, `e2e/brw-004*.test.ts` 2개, 기존 E2E 3개).
이전 차수 정합 체크 뒤로 제품 코드(`web/`)는 바뀌지 않았다(바뀐 것은 `specs/`, `test/brw-004-change.test.ts`, `test/brw-004-verify.test.ts`, `e2e/brw-004-verify.test.ts`). 보강으로 바뀌거나 새로 생긴 항목(AC10 · AC23 · AC40 · AC46 · AC47 · AC55 · AC57 · AC60 · AC61 · AC62, EX22 · EX24 · EX34 · EX38~EX40, 6장 새 행)은 코드와 새 테스트를 다시 읽어 판정했고, 나머지 항목도 바뀐 스펙 문구 기준으로 다시 대조했다.
직접 실행: `npm run typecheck` 통과, `npm test` 756개 통과, `npm run e2e` 428개 통과.
`specs/BRW-004/manual-checks.md`는 없다. 화면 항목은 E2E(실제 Chrome에서 계산 스타일 · 배치 측정)로 판정했다.

표기: U = `test/brw-004.test.ts`, UV = `test/brw-004-verify.test.ts`, UH = `test/brw-004-html.test.ts`, C = `test/brw-004-change.test.ts`, E = `e2e/brw-004.test.ts`, EV = `e2e/brw-004-verify.test.ts`. VP = `web/views/position.ts`, LP = `web/lib/position.ts`, LB = `web/lib/borrow.ts`(기존 함수 재사용).

## 대조표

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | VP `headHtml` (h1, status 배지 ok/neu) | U "AC1 AC2 AC3 EX1", "AC1: Active가 아닌 status는 neu", UH, E "AC1 AC4 …" | 제목과 첫 배지 글자 · 색조를 정확히 비교 |
| AC2 | 충족 | VP `headHtml` `GRADE_TONE[gr]`, LB `gradeOfPosition` | U "AC2: Grade 배지 색조는 GT[Grade]", "AC2 AC3 EX8", "AC1 AC2 EX11", UV 불변식 | Safe ok, Normal neu, Caution warn, Liquidatable bad, Grade 없음이면 배지 없음 |
| AC3 | 충족 | VP `headHtml` `p.hold ? badge('Hold','bad')` | U "AC2 AC3 EX8", "AC1 AC2 AC3 EX1" | Hold 있음 · 없음 둘 다 비교 |
| AC4 | 충족 | VP `posSubLine` | U "AC4 AC5 EX2 EX14", E "AC1 AC4 …" | 머리 줄 전체 글자 비교 |
| AC5 | 충족 | LB `ddayLabel`(기존 `dday`), `gradeOfPosition`의 `matured` | U "AC5 EX15", "AC5 EX35", UV "AC5 B-3", "AC5 AC45 B-4" | D+1, D-0(00:00 · 23:59), D-1, 만기일 당일 Liquidatable |
| AC6 | 충족 | `web/app.ts` `registerAction(POS_ACTIONS.back, () => navigate('borrow'))` | E "AC6 AC52", EV "B13 AC6 AC40 AC53" | 클릭과 Enter로 `#/borrow` |
| AC7 | 충족 | LB `canResend`(`!n`) → VP `headHtml` | U "AC7 EX9" | POS-0102, POS-0110 버튼 없음 |
| AC8 | 충족 | LB `canResend` | U "AC8 EX11" | Repaid, debt 0 버튼 없음 |
| AC9 | 충족 | LB `canResend` `return true` | U "AC9 AC12 EX10" | D-7 알림 버튼 보임 |
| AC10 | 충족 | LB `canResend` `/^Alert \d/` · `Number(n.t.slice(6))`, `alertLevel`(평가액 0 → 2) | U "AC10 EX6 EX8", "EX16", "EX17", "EX21", "AC10 AC45", UV "AC10 AC48 B-6", "부록 A-8", 불변식, C "AC10 EX39", "AC10: 평가액 0 … 읽을 수 없는 k", EV "AC10 EX39" | alv 경계(정확히 52%, 1e-6 아래), k 3, 평가액 0이면 alv 2, "Alert 1 (email)" · "Alert 2x"는 NaN이라 `alv >= NaN` 거짓으로 버튼 없음(Q25) |
| AC11 | 충족 | LB `canResend` Liquidatable 분기 | U "AC11", UV "AC14 AC48 B-6" | Grade Liquidatable일 때만 보임 |
| AC12 | 충족 | LB `canResend`(ok를 보지 않음) | U "AC12" | ok 참 · 거짓에서 같은 결과 |
| AC13 | 충족 | VP `positionHtml` `gr ? banner(...) : ''` | U "AC13", UH | 배너가 머리 뒤 · 탭 앞, Grade 없으면 없음 |
| AC14 | 충족 | VP `bannerTone` | U "AC14 …EX3", "EX8", "EX9", "AC14: Normal 배너는 neu" | 네 Grade 색조 모두 확인 |
| AC15 | 충족 | VP `bannerText` notice 부분 | U "AC15 EX10"(failed), "EX9"(—), "EX3"(sent) | 전체 글자 비교 |
| AC16 | 충족 | VP `bannerText`, LB `liqPriceOf`, `liqGapPct`, `fmtRatio` | U EX3, EX8, EX9, EX26~EX29, EX34, UV "AC16 AC49 B-7" | 양수 + 없음(3.5%), "0.0%"(EX28) |
| AC17 | 충족 | LP `repayToMax`, `addCollateralToMax`, VP `bannerText` (`rep !== '0.00'`, `add !== null`) | U "AC17: 상환액이 표시상 0.00", "AC17 AC48", EX3 · EX26~EX29, UV "불변식 AC17 AC48", "AC17 AC20 AC24 AC25" | 0.004 → 문구 없음, 0.005 → "0.01", 추가 담보 n · n−1 불변식 |
| AC18 | 충족 | VP `tabsHtml`, `POS_TABS`, `web/app.ts` `registerView('position', {tabs})` | U "AC18 AC40", "AC18 AC50 EX32", E "AC18 AC50 EX32" | 순서 · 기본 Overview · History 탭 본문 |
| AC19 | 충족 | VP `positionHtml`(머리 · 배너는 탭과 무관) | U "AC19", E "AC19 AC50 AC53" | 탭 전환 전후 머리 HTML · 배너 글자 같음 |
| AC20 | 충족 | VP `overviewHtml` | U "AC20 AC22 AC23 EX4", "AC20 AC21 EX11", UV "AC20 AC49", "부록 A-6", 불변식 | 행 순서 · 각 값 글자 비교 |
| AC21 | 충족 | VP `overviewHtml`(`ltv ? … : '—'`, `p.rate ? … : '—'`) | U "AC21", "AC20 AC21 EX11", "AC45 EX23" | rate 0 · 없음, LTV null |
| AC22 | 충족 | VP `ltvTone`(t-bad, t-warn), `web/styles.css` `.t-bad`(기존) · `.pos-card .t-warn` | U "AC22 AC55", EV "B14 …"(색 대비) | 네 Grade 클래스 비교 |
| AC23 | 충족 | LP `positionOracleBadge`(Paused bad → `delayCounted` warn → 24/5 · `equityOpen` 거짓 neu) | U "AC23 EX12 EX13", "AC23: 24/5 장외 배지", C "AC23: Market closed … neu" | 세 배지 글자 · 색조, 장외 지연 미집계, 없음. Market closed neu(Q28) |
| AC24 | 충족 | LP `gaugePos`, `gaugeLtvPos`, VP `overviewHtml` `ltv ? gauge(...) : ''` | U "AC24 AC25 EX5", "EX18", "EX25", "AC24: 위치는 반올림하지 않는다", UV 불변식 | 위치 · 70 초과 100% · 게이지 없음 |
| AC25 | 충족 | VP `overviewHtml` labels | U "AC24 AC25 EX5", "EX25" | 6개 글자 순서 비교 |
| AC26 | 충족 | VP `historyHtml`, `historyRow`, LP `eventsOf` | U "AC26 AC27 EX7", "AC26: Detail 칸은 …", UV "부록 A-10", UH | 머리 4칸, 저장 순서, Detail 그대로 |
| AC27 | 충족 | LP `eventText` | U "AC27: multicall 변형", EX7, EX11 | 첫 한 곳만 지움, 구분자 없음 · 대문자 · 없음 |
| AC28 | 충족 | VP `historyHtml` `table(..., 'No events')` | U "AC28" | 키 없음 · 빈 목록 |
| AC29 | 충족 | VP 전체 `esc()`, `components.ts` `banner`, `gauge` | U "AC29: 데이터 값의 HTML 특수 문자", "AC29 AC56" | 머리 · 배너 · History · 모달 안내 · not found |
| AC30 | 충족 | `web/app.ts` `reasonModal(POS_TEXT.modalTitle, resendDesc(p), …)` | U "AC30 EX19", E "AC30~AC36 EX19" | 제목 · 안내 문구 화면에서 확인 |
| AC31 | 충족 | FND-001 `reasonModal` 그대로 | U "AC31", E "AC30~AC36"(maxlength null) | REASONS 목록, 첫 항목, `rmemo`, maxlength 없음 |
| AC32 | 충족 | FND-001 `reasonText`(변경 없음) | U "AC32 EX20 EX30", E "AC32 EX20 EX30" | 앞뒤 공백 · 공백만 · 가운데 공백 |
| AC33 | 충족 | LB `applyResend` | U "AC33~AC36 EX19", E "AC30~AC36 EX19" | at · ok · t 그대로, 배너 sent |
| AC34 | 충족 | LB `applyResend` unshift | U "AC33~AC36", "AC32~AC36 EX20", E 같은 테스트 | History 맨 위 행 |
| AC35 | 충족 | LB `applyResend` `addAudit` | U "AC33~AC36", E "AC30~AC36" | action · target · reason |
| AC36 | 충족 | `web/app.ts` resend 콜백 `toast(...)`, `render()` | E "AC30~AC36 EX19", U "AC33~AC36"(버튼 재판정) | 모달 닫힘, 토스트 "Notice resent" |
| AC37 | 충족 | FND-001 모달 Cancel · ✕ · Esc | E "AC37 AC54" | 세 방식 모두 데이터 불변 |
| AC38 | 충족 | FND-001 모달(적용 즉시 닫음) + `applyResend` | E "AC38", U "AC38 AC44" | 3연타 1건, 다시 열어 적용 1건 |
| AC39 | 충족 | VP(해당 요소 없음) | U "AC39" | 모든 예시 포지션 · 탭에서 버튼이 4종뿐 |
| AC40 | 충족 | VP `POS_IDS` | U "AC40", "AC6 AC40", UH, C "AC40: 고정 id 이름", EV "B13 AC6 AC40 AC53" | 네 id 이름이 스펙(Q33)과 같고 화면에 각 1번 |
| AC41 | 충족 | LB 계산이 오라클 상태를 보지 않음 | U "AC41", UV 불변식 | Paused · Delayed로 바꿔도 배너 · 버튼 · Grade 같음 |
| AC42 | 충족 | 역할 검사 없음(`canResend`, `applyResend`) | U "AC42", E "AC42" | ops · appr · co 실행 |
| AC43 | 충족 | LB `applyResend`(재판정), `web/app.ts`(`POS_TEXT.stale` 토스트, `render()`) | U "AC43 EX31", E "AC43 AC59 EX31", "AC43 AC59: 모달을 연 뒤 포지션이 없어지면" | 불변 · 토스트 · 다시 그림 |
| AC44 | 충족 | LB `applyResend`(횟수 제한 없음) | U "AC38 AC44" | 차례로 두 번 → 2건 |
| AC45 | 충족 | LB `gradeOfPosition`, `alertLevel`, VP `bannerText`, LP `addCollateralToMax`(가격 0 → null) | U "AC10 AC45 AC55 EX22", "AC45 EX23", "AC10 AC45", UV "AC45 B-8", "AC5 AC45 B-4" | 배너 글자 전체 비교, 게이지 없음, qty 0 복귀 문구 |
| AC46 | 충족 | `components.ts` `gauge`(`g-seg` ok · neu · warn · bad, `g-mark` 4개 max · a1 · a2 · lltv), `web/styles.css` `.g-seg.*`, `.g-mark` | U "AC46 AC47 EX24", "EX25", C "AC46 EX24", E "AC46 B14", EV "AC24 AC46 AC47 EX5 EX24" | 구간 4개(Alert 2 구간 없음), 네 경계선 같은 클래스 · 같은 실측 크기 · 비율 위치(±1.5px), 토큰 색(라이트 · 다크) |
| AC47 | 충족 | `components.ts` `gauge`(`g-now` 하나, 글자 없음, `repeat(6,minmax(0,1fr))`), `web/styles.css` `.g-labels`(가운데) · `:first-child`(왼쪽) · `:last-child`(오른쪽) | U "AC46 AC47 EX24", C "AC47 EX24", UH, EV "AC24 AC46 AC47 EX5 EX24" | 실제 배치(1280 · 400px)에서 같은 폭 6칸이 게이지 폭을 채우고 "0%" 왼쪽 · "70%" 오른쪽 · 나머지 가운데(Q30) |
| AC48 | 충족 | LB 정수 · 유리수 비교, LP `repayToMax`, `addCollateralToMax`(BigInt) | U EX26~EX29, EX34, "AC17 AC48", UV B-6 · 불변식 | 경계 같음 처리, 44.96%는 Normal |
| AC49 | 충족 | LB `fmtRatio`, `fmtDec` | U EX28, EX34, UV "AC16 AC49 B-7", "AC17 AC20 AC49", "AC20 AC49" | 절반 올림, 음수 0 |
| AC50 | 충족 | FND-001 `resolveRoute` + `registerView` tabs | U "AC18 AC50 EX32", E "AC19 AC50 AC53", "AC18 AC50 EX32" | 잘못된 값 · 대소문자 · `history.length` 불변 |
| AC51 | 충족 | 메모리 데이터, FND-001 모달 | E "AC51" | 새로 고침 · 주소 변경 시 모달 닫힘, 초기값 |
| AC52 | 충족 | `navigate('borrow')`(탭 값 없음) | E "AC6 AC52" | All 탭, 필터 처음 값 |
| AC53 | 충족 | button 탭, FND-001 탭 포커스 | E "AC19 AC50 AC53", EV "B13 …" | Enter · Space · 같은 탭 · 화살표 없음 |
| AC54 | 충족 | FND-001 모달, `web/app.ts` `focusAfterPosResend` | E "AC37 AC54", "AC30~AC36"(적용 뒤 pos-resend), "AC43 AC59 EX31"(pos-back) | 첫 칸 포커스, 가둠, Esc, 바깥 클릭 · Enter 무시 |
| AC55 | 충족 | VP `overviewHtml` `ltvHtml`(`badge(gr, GRADE_TONE[gr])`) | U "AC22 AC55", "AC10 AC45 AC55 EX22", "EX34", C "AC55 EX22 EX34" | 다섯 경우(Caution warn, Liquidatable bad, Safe ok, Normal neu, qty 0 Liquidatable bad)에서 머리 배지와 같은 `GT[Grade]` 색조, Grade 없으면 없음(Q31) |
| AC56 | 충족 | VP `notFoundHtml('position', id)`, FND-001 lp 규칙 | U "AC56 EX33", E "AC56 EX33" | 안내 글자, 머리 · 배너 · 탭 없음, 버튼 → borrow, lp 라우팅 |
| AC57 | 충족 | LB `applyResend`(거절은 `!p`, `!canResend` 두 가지뿐, `events[id] ?? []`) | U "AC57 EX36", C "AC57: 거절은 …", E "AC57 EX36" | 키 없음 · 감사 기록 비어 있음은 반영, 표시 조건 불일치 · 포지션 없음은 거절하고 불변(Q26) |
| AC58 | 충족 | `web/app.ts` resend 동작 앞 재판정 | E "AC58 AC59 EX37", U "AC58" | 모달 · 토스트 없음, 다시 그림 |
| AC59 | 충족 | `web/app.ts` `focusAfterPosResend` | E "AC43 AC59 EX31", "AC43 AC59 …없어지면", "AC58 AC59 EX37" | ① ② ③ 세 경우 |
| AC60 | 충족 | VP `table`(.table-wrap), `web/styles.css` `.pos-history td.c-detail`(`overflow-wrap:anywhere`, `word-break:break-word`) | E "AC60 B10 B11", U "AC60" | 600자 공백 없는 문자열이 칸 안에서 여러 줄, 1280 · 400px 모두 문서 · `.main` · 카드에 가로 스크롤 없음, 1280px은 `.table-wrap` 안도 없음. 400px의 `.table-wrap` 안은 단언하지 않아 Q32 허용 범위와 맞음 |
| AC61 | 충족 | LB `ltvOf`(상태를 보지 않음), `gradeOfPosition`(Active가 아니면 null), VP `overviewHtml`(`ltv ? gauge : ""`, `ltvTone` 기본), `headHtml`, `positionHtml` | C "AC61 EX38", "AC61: status Repaid", UV 불변식(Liquidated · `debt` > 0 섞음), EV "AC61 EX38" | Liquidated · Repaid에 `debt` > 0이면 LTV "50.5%" 기본 색조, Grade 배지 · 배너 · 버튼 없음, 게이지 72.12%(Q24) |
| AC62 | 충족 | VP `bannerText` `${c.max}%`, `overviewHtml` `${c.max}%` · `${c.a1}% / ${a2}%` · `${m.lltv}%` · 눈금 글자 | C "AC62 EX40", "AC62: 단계값 · lltv는 …", EV "AC62 EX40" | 1e-7 → "1e-7%", 45.123456 · 52.5 · 55.05 원값 그대로(Q27) |

### 4.1 예시

| 항목 | 판정 | 검증 테스트 |
|---|---|---|
| EX1 | 충족 | U "AC1 AC2 AC3 EX1", E |
| EX2 | 충족 | U "AC4 AC5 EX2 EX14", E |
| EX3 | 충족 | U "AC14~AC17 EX3", E, UH |
| EX4 | 충족 | U "AC20 AC22 AC23 EX4", UH |
| EX5 | 충족 | U "AC24 AC25 EX5", EV "AC24 AC46 AC47 EX5 EX24" |
| EX6 | 충족 | U "AC10 EX6 EX8" |
| EX7 | 충족 | U "AC26 AC27 EX7" |
| EX8 | 충족 | U "AC2 AC3 EX8", "AC14~AC17 EX8", UH |
| EX9 | 충족 | U "EX9" 두 곳 |
| EX10 | 충족 | U "AC15 EX10", "AC9 AC12 EX10" |
| EX11 | 충족 | U "EX11" 세 곳, UH |
| EX12 | 충족 | U "AC23 EX12 EX13", "AC23 EX12" |
| EX13 | 충족 | U "AC23 EX12 EX13" |
| EX14 | 충족 | U "AC4 AC5 EX2 EX14", "AC15~AC17 EX14" |
| EX15 | 충족 | U "AC5 EX15" |
| EX16 | 충족 | U "AC10 EX16" |
| EX17 | 충족 | U "AC10 AC17 EX17" |
| EX18 | 충족 | U "AC24 EX18" |
| EX19 | 충족 | U "AC30 EX19", "AC33~AC36 EX19", E "AC30~AC36 EX19" |
| EX20 | 충족 | U "AC32~AC36 EX20", E "AC32 EX20 EX30" |
| EX21 | 충족 | U "AC10 EX21" |
| EX22 | 충족 | U "AC10 AC45 AC55 EX22", C "AC55 EX22 EX34"(LTV "—"와 Liquidatable bad 배지) |
| EX23 | 충족 | U "AC45 EX23" |
| EX24 | 충족 | U "AC46 AC47 EX24", C "AC46 EX24", "AC47 EX24", EV "AC24 AC46 AC47 EX5 EX24"(경계선 4개 57.14 · 64.29 · 74.29 · 78.57, 막대 72.12, 정렬) |
| EX25 | 충족 | U "AC24 AC25 AC46 EX25" |
| EX26 | 충족 | U "EX26" |
| EX27 | 충족 | U "EX27" |
| EX28 | 충족 | U "EX28" |
| EX29 | 충족 | U "EX29" |
| EX30 | 충족 | U "AC32 EX20 EX30", E "AC32 EX20 EX30" |
| EX31 | 충족 | U "AC43 EX31", E "AC43 AC59 EX31" |
| EX32 | 충족 | U "AC18 AC50 EX32", E "AC18 AC50 EX32" |
| EX33 | 충족 | U "AC56 EX33", E "AC56 EX33" |
| EX34 | 충족 | U "EX34", C "AC55 EX22 EX34"(LTV "45.0%"와 Normal neu 배지) |
| EX35 | 충족 | U "AC5 EX35" |
| EX36 | 충족 | U "AC57 EX36", E "AC57 EX36" |
| EX37 | 충족 | E "AC58 AC59 EX37" |
| EX38 | 충족 | C "AC61 EX38", EV "AC61 EX38" |
| EX39 | 충족 | C "AC10 EX39", EV "AC10 EX39" |
| EX40 | 충족 | C "AC62 EX40", EV "AC62 EX40" |

### 6장 엣지 케이스

| 행 | 판정 | 근거 |
|---|---|---|
| 포지션 ID 없음 | 충족 | AC56 |
| 마켓 · 담보 · 가격 참조 없음 | 충족(계약 밖) | 처리 없음. LP의 throw는 계약 밖 방어 분기 |
| 담보 가격 0 또는 qty 0 | 충족 | AC45, EX22, EX23 |
| Repaid 또는 Liquidated | 충족 | 배지 · 배너 · 버튼 없음, `debt` 0 또는 평가액 0이면 LTV —, 게이지 없음(U EX11, `ltvOf` null 조건) |
| Repaid · Liquidated인데 `debt` > 0, 평가액 > 0 | 충족 | AC61, EX38 |
| 만기 경과 Active | 충족 | AC5, EX15 |
| 만기일 당일 | 충족 | EX35, UV B-3 |
| LTV 70% 초과 | 충족 | EX18 |
| 사건 이력 없음 | 충족 | AC28 |
| 발송 실패 ok 거짓 | 충족 | AC12, AC15, EX10 |
| HTML 특수 문자 | 충족 | AC29 |
| 모달 취소(Cancel, ✕, Esc) | 충족 | E "AC37 AC54" |
| Apply now 중복 클릭 | 충족 | E "AC38" |
| 권한 없음 lp | 충족 | U "AC56 EX33" lp 라우팅 |
| appr, co 재발송 | 충족 | AC42 |
| 재발송 외부 호출 실패 | 충족 | 발송 연동 없음, ok 참(AC33) |
| 모달이 열린 사이 조건 깨짐 | 충족 | AC43, EX31 |
| 두 운영자 차례 재발송 | 충족 | AC44 |
| 일부만 바뀔 수 있음 | 충족 | `applyResend`가 포지션 존재 · `canResend`를 모두 판정한 뒤 넷을 바꿈. 거절 사유는 그 두 가지뿐(C "AC57: 거절은 …") |
| posEvents 키 없음 재발송 | 충족 | AC57, EX36 |
| 그린 뒤 조건이 깨진 버튼 누름 | 충족 | AC58, AC59, EX37 |
| Apply now 재판정 거절 뒤 | 충족 | AC59 |
| 오라클 Delayed · Paused · 장외 | 충족 | AC23, AC41 |
| Alert 단계 고지 기간 | 충족 | `collat` 현재 값만 씀 |
| notice.t Alert 3 | 충족 | EX21 |
| notice.t "Alert 1 (email)" | 충족 | EX39 |
| 단계값 · lltv 아주 작음(1e-7) | 충족 | AC62, EX40 |
| 단계값과 같은 LTV | 충족 | EX26, EX27, UV B-6 |
| 상환액 표시 "0.00" | 충족 | U "AC17: 0.00" |
| 청산가 대비 −0.0% | 충족 | EX28 |
| 표시값과 판정 어긋남 | 충족 | EX29 |
| 평가액 소수 6자리 초과 | 충족 | UV 불변식 · `mul` 정확 계산 |
| 정확히 절반 | 충족 | EX34, UV B-7 |
| 수치 범위 밖 | 충족(계약 밖) | 처리 없음 |
| Detail 긴 문자열 | 충족 | AC60 |
| 탭 값이 다름 | 충족 | AC50, EX32 |
| 새로 고침 | 충족 | AC51 |
| ← Positions 뒤 목록 상태 | 충족 | AC52 |
| 게이지 경계 70% 초과 | 충족 | EX25 |
| 게이지 경계 순서 뒤집힘 | 충족(계약 밖) | 처리 없음 |
| Memo 공백 | 충족 | AC32, EX30 |
| Memo 줄바꿈 · 긺 | 충족 | 별도 처리 없음(U "AC31" maxlength 없음 확인) |
| 모달 뒤 버튼 사라짐 | 충족 | E "AC43 AC59 EX31" 포커스 pos-back |
| multicall 변형 | 충족 | U "AC27" |

### 미결 질문(답 반영)

Q1~Q33은 모두 답이 있고 해당 AC · EX · 6장 행으로 옮겨져 있다. 위 대조로 함께 충족을 확인했다. Q24~Q33(모두 "현재 구현대로")은 AC61 · AC10(EX39) · AC57 · AC62(EX40) · AC23 · AC46 · AC47 · AC55 · AC60 · AC40으로 옮겨졌고, 구현이 그 문구와 같음을 코드와 C · EV 테스트로 확인했다. Q10 ⑤(배너 · 게이지를 FND-001 공통 부품 · 토큰으로)는 `web/views/components.ts` `banner`, `gauge`와 `web/styles.css`의 기존 토큰 사용으로 충족한다.

### 공통 기준(specs/_baseline.md)

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | `npm test` 756, `npm run e2e` 428 모두 통과(직접 실행) |
| B2 | 충족 | `npm run typecheck` 통과(직접 실행, 린트와 같음) |
| B3 | 충족 | 기존 테스트 통과. 기존 테스트 수정과 공통 배너 스타일의 영향은 아래 "기존 코드 수정" 참고 |
| B10 | 충족 | EV "B10 B12", E "AC60 B10 B11" |
| B11 | 충족 | E "AC60 B10 B11", "B11: 400px에서 Overview도…" |
| B12 | 충족 | 모든 E2E가 `errors` 빈 배열 확인 |
| B13 | 충족 | EV "B13 AC6 AC40 AC53", "B13 AC30 AC33 AC34" |
| B14 | 충족 | EV "B14 AC14 AC22 AC25", E "AC46 B14" |
| B20, B21 | 해당 없음 | API 없음 |
| B22 | 충족 | `repayToMax`, `addCollateralToMax`, LB 판정이 BigInt · 정확한 유리수로 계산. 게이지 위치(표시용 %)만 Number |

## 인터페이스 불일치

없음. 5장의 재발송 변경 데이터(`notice.at`, `notice.ok`, `posEvents[id]` 맨 앞 `[at, "Admin", "Notice resent", reason]`, 키 없으면 새 목록, `audit` 맨 앞 `{action: "Resend notice", target: id, reason}`), 고정 id `pos-back`, `pos-resend`, `pos-tab-overview`, `pos-tab-history`, 탭 값 Overview · History가 스펙과 같은 이름 · 형식이다. 새 데이터 필드("마지막 Grade" 포함)는 없다.

## 스펙 밖 변경

없음

## 기존 코드 수정

| 파일 위치 | 내용 | 동작 변화 |
|---|---|---|
| `e2e/brw-001.test.ts:284` | AC32 테스트의 "Not built yet." 기대를 상세 제목 "POS-0066"으로 바꿈 | 테스트 기대만 바뀜. 앱 동작 변화는 BRW-004가 Position Detail을 채운 결과(R1, AC1) |
| `e2e/fnd-001-change.test.ts:72` | 탭 없는 화면 목록에서 `#/position/POS-0091`을 뺌 | 같은 이유(AC18이 탭을 등록) |
| `e2e/fnd-001.test.ts:245` | `/position/POS-0091`의 기대 제목을 "POS-0091"로 바꿈 | 같은 이유(AC1) |
| `web/styles.css:217` `#view > .banner{overflow-wrap:anywhere}` | 새 규칙이지만 선택자가 `#view` 바로 아래 모든 `.banner`에 걸려 기존 EARN-004 Vault Detail의 Pending 배너(`web/views/vault.ts:169`)에도 적용된다 | 공백 없는 긴 글자가 배너 폭을 넘을 때만 줄바꿈이 생긴다(`#view`는 세로 flex라 그 밖의 배치는 같다). Q10 ⑤(배너를 FND-001 공통 부품으로 더함)와 B10 · B11에 연결되는 공통 배너 스타일이라 스펙 밖 변경으로 보지 않았다. 판정에 영향 없음 |

## 제외 항목 침범

없음. Orders 탭, Open orders 카드, 체결 불가 표시, 고객 지시 대행 버튼(U "AC39"), Grade 자동 기록 · 발송, 발송 실패 모의, 고지 기간 처리, 입력 금리 보조 표시, 차입액 · 수수료 · 실수령액 별도 칸, Memo `maxlength` · 줄바꿈 변환이 모두 없다.

## 스펙 질문

없음. 이전 차수 스펙 질문 6건은 Q24(1), Q25(2), Q26(3), Q28(4), Q29(5), Q27(6)으로 답이 적혀 옮기지 않는다.

## 사람 확인 요청

없음

## 변이 분류 이의

없음. verify-report.md의 "다" 15건을 코드에서 직접 확인했다.
- `web/lib/position.ts:31, 38, 45`의 분기 · 문구 6건: 5.1이 보장하는 입력(마켓 · 담보 · 가격 있음)에서는 실행되지 않는다.
- `web/lib/position.ts:64` `n > 0n` → `n >= 0n`: n = 0일 때 `{0, 1}`과 `{0, 100·10^e}` 둘 다 값 0이고, `fmtRatio` "0.00"과 `addCollateralToMax`의 `ceilDiv(0, d)` 0이 같다.
- `web/views/position.ts:82` `lp && gap` → `lp || gap`: `liqGapPct`(`web/lib/borrow.ts:194`)는 `liqPriceOf`가 null일 때만 null이라 두 값이 늘 함께 있거나 없다.
- `web/views/position.ts:166~172` `?? ''` 4건: 사건은 늘 네 칸(5.1 "읽는 필드가 빠지지 않는다")이다.
- `web/app.ts:749` `x && view.contains(x)` → `x || …`: x가 null이면 `contains(null)`이 거짓이고, `pos-resend` · `pos-back`은 `positionHtml`만 만들어 `#view` 안에만 있다.
- `web/app.ts:754, 773` `?? ''` 2건: `resolveRoute`(`web/lib/route.ts:221~222`)가 상세 화면의 `id`를 늘 글자로 채운다.

## 검증 agent에게 요청할 사항

없음

## 개발 agent에게 요청할 수정 사항

없음
