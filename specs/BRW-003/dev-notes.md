# BRW-003 개발 노트

## AC별 구현 위치

공통 파일
- 계산: `web/lib/borrow.ts` Liquidation 절(`liquidationPositions`, `LIQ_WINDOW_DAYS`, `liqEventTime`, `recentLiqEvents`, `LiqEvent`). `BrwData`에 `liqEvents`를 선택 필드로 더했다(아래 "구현에서 정한 사항"). Grade · LTV · 오라클 배지 · 만기 경과는 BRW-001의 `gradeOfPosition`, `ltvOf`, `fmtRatio`, `oracleBadge`와 `web/lib/dashboard.ts`의 `matured`를 그대로 쓴다
- 화면: `web/views/borrow.ts` (`LIQ_COLUMNS`, `LIQ_EVENT_COLUMNS`, `LIQ_TEXT`, `liquidationRowHtml`, `liqEventRowHtml`, `liquidationHtml`). `borrowHtml`이 Liquidation 탭이면 머리 + 이 두 카드를 그린다
- 이동: 행은 BRW-001의 `brw-open` 동작(`web/app.ts`의 기존 `registerAction(BRW_ACTIONS.open, …)`), Position 칸은 `#/position/<id>` 링크. 행 안 링크 클릭은 `web/app.ts` 기존 클릭 처리가 링크로만 처리한다(AC32). `web/app.ts`는 바꾸지 않았다
- 스타일: 기존 `web/styles.css`의 `tr.hl-bad td`(`--bad-bg`), `.brw-card td.t-bad`(`--bad`), `.brw-card td.c-ltv.b`(700)를 쓴다. 카드에 `brw-card` class를 준다. CSS는 바꾸지 않았다

단위 테스트: `test/brw-003.test.ts`, 스펙 변경 단위 테스트: `test/brw-003-change.test.ts`, E2E: `e2e/brw-003.test.ts`

| AC | 구현 | 단위 테스트(이름의 AC ID) | E2E |
|---|---|---|---|
| AC1 | views `borrowHtml` Liquidation 분기, `liquidationHtml` 카드 순서 | AC1 | AC1 AC8 AC22 EX1 EX3 |
| AC2 | lib `liquidationPositions`(`gradeOfPosition` = Liquidatable) | EX1, EX13 | |
| AC3 | `gradeOfPosition`의 `matured` | EX7, EX8 | |
| AC4 | 같음 | EX2, EX12, EX14 | |
| AC5 | `gradeOfPosition` null | AC5, EX2 | |
| AC6 | `filter`(배열 순서) | AC6 | |
| AC7 | views h2 | EX1, AC7 6장, EX14 | AC1 … |
| AC8 | views `LIQ_COLUMNS` | AC8 | AC1 … |
| AC9 | views `liquidationRowHtml` | EX1 | AC1 … |
| AC10, AC31 | `fmtRatio(ltv, 1)`(정확한 유리수, 절반은 0에서 먼 쪽) | EX1, EX18, AC10(천 단위) | |
| AC11 | `${m.lltv}%` | EX1, AC11, (change) AC2 AC11 EX21 6장 | |
| AC12 | `matured(m.mat, today)` | EX1, EX7, EX8, AC25 | |
| AC13, AC14 | `notice` 칸 | EX10, EX9 | |
| AC15 | 행 `hl-bad`, LTV 칸 `t-bad b` | AC15 | AC15(light, dark 계산 색 · 굵기) |
| AC16, AC30, AC32 | 행 `brw-open`, 링크 `formatHash('position', id)` | AC16 AC30 AC32 EX19 | AC16 AC30 EX19, AC30 AC32 EX19 |
| AC17~AC21 | lib `recentLiqEvents`(`today − 시각 ≤ 30일` 정수 ms 비교) | EX3, EX4, EX5, EX6, AC20, AC21 6장, liqEventTime | AC1 … |
| AC22 | views `LIQ_EVENT_COLUMNS`, `liqEventRowHtml`(동작 · 링크 없음) | AC22 2개, EX3 | AC1 …, 6장 이벤트 행 |
| AC23 | 두 카드에 버튼 · 입력 없음 | AC23 | AC23 |
| AC24 | `esc()` | AC24 EX11 | |
| AC25 | `data.today`만 사용 | AC25(mock.timers로 컴퓨터 시각 변경) | |
| AC26 | `gradeOfPosition`(평가액 0 → Liquidatable), `ltvOf` null → `—` | AC26 EX15, AC26 6장 | |
| AC27 | `oracleBadge`를 LTV 칸 값 뒤에 | EX1, EX16, EX17, AC27 | |
| AC28 | 계산이 오라클 상태를 보지 않음 | EX16, EX17, AC28 | |
| AC29 | `gradeOfPosition`의 `cmp`(정확한 십진) | EX13, EX14, AC29 | |
| AC33 | views `liquidationHtml`의 `data.liqEvents ?? []` | (change) AC33 EX20 2개 | |
| B11 | `.table-wrap` | | B11 |

## 다른 스펙의 기존 테스트에서 고친 단언

BRW-001 개발 담당 테스트(검증 담당 파일 아님) 중 Liquidation 탭 본문을 "Not built yet."으로 가정한 단언만 바꿨다. 이 스펙 R1이 Liquidation 본문을 두 카드로 정한다. BRW-002 때와 같은 방식이며 다른 단언(머리 한 벌, 탭 선택, 필터 · 카드 없음, 토스트)은 그대로 둔다.
- `test/brw-001.test.ts` "AC2 AC44: Maturity, Liquidation 탭은 …": Liquidation도 "Not built yet."이 없음을 본다
- `e2e/brw-001.test.ts` "AC2 AC44: Maturity · Liquidation 탭은 …": `#view > p.empty`가 없음을 본다

## 실행한 명령과 결과

### 최초 개발 회차

- `npm run typecheck`: 통과
- `npm run lint`: 통과
- `npm test`: 632개 통과, 실패 0(새 `test/brw-003.test.ts` 38개 포함)
- `npm run e2e`(빌드 포함): 392개 모두 통과(새 `e2e/brw-003.test.ts` 8개 포함)
- `npx stryker run --mutate web/lib/borrow.ts:413-438,web/views/borrow.ts:218-272`: 94.79%(96개 중 5개 살아남음, lib 95.45, views 94.59, 기준 90 이상). 그 뒤 이벤트 행 HTML을 그대로 보는 단위 테스트 1개를 더해 `join('')` 변이를 잡았다(다시 실행하지 않음). 남은 것은 계약 밖 경우(마켓 없음 throw와 문구, `e[0] ?? ''`, `liqEvents ?? []`)다

### 스펙 변경 회차(Q15~Q16)

- `npm run typecheck`: 통과
- `npm run lint`: 통과
- `npm test`: 650개 통과, 실패 0(새 `test/brw-003-change.test.ts` 3개 포함)
- `npm run e2e`(빌드 포함): 400개 모두 통과

## 스펙 변경 조치 내역

### 스펙 변경 1회차(Q15~Q16 답변 반영, 개발 기준 스펙 c138a22)

| 스펙 항목 | 조치 |
|---|---|
| AC11(기본 문자열 변환 그대로, 지수 표기 포함) | 테스트만 추가. 구현 `${m.lltv}%`가 이미 같다 |
| AC33(`liqEvents` 필드 없음 = 빈 배열) | 테스트만 추가. 구현 `data.liqEvents ?? []`가 이미 같다 |
| EX20 | 테스트만 추가(`test/brw-003-change.test.ts` "AC33 EX20" 2개) |
| EX21 | 테스트만 추가(`test/brw-003-change.test.ts` "AC2 AC11 EX21 6장") |
| 5.1(필드 없음, 아주 작은 `lltv`를 다루는 경우로 추가) | 변경 없음. 위 테스트로 고정 |
| 6장(두 행 추가) | 변경 없음. 위 테스트로 고정 |
| 0장(검토 요약) | 변경 없음(문서 요약) |

## 테스트 이의

없음

## 검증 담당에게 알릴 것

- AC32(이동 한 번) E2E는 hashchange와 `history.pushState`·`replaceState`로 주소가 바뀐 횟수를 센다. 같은 주소로 다시 `navigate`하면 주소가 바뀌지 않아 세지 않으므로, "이동 처리 함수 호출 횟수"까지는 보지 않는다(스펙 Q14 답이 주소 변경으로 판정하라고 정했다).

## 구현에서 정한 사항

없음(이전에 적은 `liqEvents` 필드 없음 처리는 스펙 AC33으로 정해져 지웠다)

## 스펙과 다르게 구현한 부분

없음
