판정: PASS
회차: 1
차수: 1

# BRW-003 정합 체크 리포트

대조 기준: 보강 차수 1의 spec.md 전체(Q15~Q16 답 반영: AC11 수정, AC33, EX20, EX21, 5.1·6장 행 추가).

대조 범위: `git diff main...HEAD -- . ':(exclude)specs'` (11개 파일: web/lib/borrow.ts, web/views/borrow.ts, test/brw-003.test.ts, test/brw-003-verify.test.ts, test/brw-003-change.test.ts, test/brw-003-verify-2.test.ts, e2e/brw-003.test.ts, e2e/brw-003-verify.test.ts, e2e/brw-003-verify-2.test.ts, test/brw-001.test.ts, e2e/brw-001.test.ts). 이전 차수 리포트(0947a63) 이후 소스(web/) 변경은 없고 테스트 파일 3개만 더해졌다.

직접 실행: `npm test` 654개 통과, `npm run typecheck` 통과, `npm run e2e` 402개 통과.

표기: 단위 = test/brw-003.test.ts, 단위V = test/brw-003-verify.test.ts, 단위C = test/brw-003-change.test.ts, 단위V2 = test/brw-003-verify-2.test.ts, E2E = e2e/brw-003.test.ts, E2EV = e2e/brw-003-verify.test.ts, E2EV2 = e2e/brw-003-verify-2.test.ts. 구현 위치의 `liquidationHtml`, `liquidationRowHtml`, `liqEventRowHtml`, `LIQ_*`는 web/views/borrow.ts, `liquidationPositions`, `recentLiqEvents`, `liqEventTime`은 web/lib/borrow.ts에 있다.

## 대조표

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | `borrowHtml`의 `tab === 'Liquidation'` 분기, `liquidationHtml`(대기 카드, 이벤트 카드 순서) | 단위 "AC1", E2E "AC1 AC8 AC22 EX1 EX3" | 두 section의 순서와 h2 앞부분, 브라우저에서 탭을 눌러 두 카드 제목 순서를 확인 |
| AC2 | 충족 | `liquidationPositions` → 기존 `gradeOfPosition`(debt×100 ≥ 평가액×lltv) | 단위 "EX1", "EX13", 단위V 불변식 R2 | POS-0091(56.9 ≥ 55) 행 존재, 경계값 포함 |
| AC3 | 충족 | `gradeOfPosition`의 `matured(m.mat, today)` (dday ≤ 0 = today ≥ mat 00:00Z) | 단위 "EX7", "EX8", 단위V "AC12 AC25"(−1ms/정각) | LTV 40 < 55, 만기 경과 행 존재 |
| AC4 | 충족 | 같은 곳 | 단위 "EX2", "EX12", "EX14" | 만기 전·LLTV 미만 행 없음 |
| AC5 | 충족 | `gradeOfPosition` 첫 줄(status ≠ Active 또는 debt ≤ 0 → null) | 단위 "AC5"(Repaid, Liquidated, debt 0, 만기 경과 조건에서) | 행 없음, 제목 · 0 |
| AC6 | 충족 | `list.filter`(정렬 없음) | 단위 "AC6", 단위V 불변식 AC6 | 배열 순서를 바꾸면 행 순서도 바뀜 |
| AC7 | 충족 | `liquidationHtml` h2 `${LIQ_TEXT.waiting} · ${waiting.length}` | 단위 "EX1", "AC7 6장", "EX14" | 1, 0, 2 각각 확인 |
| AC8 | 충족 | `LIQ_COLUMNS` | 단위 "AC8", E2E "AC1…" | 머리 행 6개 일치 |
| AC9 | 충족 | `liquidationRowHtml` c-pos, c-inv | 단위 "EX1", E2E "AC1…" | `POS-0091`, `INV-0201 · Investor B` |
| AC10 | 충족 | c-ltv `fmtRatio(ltv, 1)%`, ltv null이면 `—` | 단위 "EX1", "EX18", "AC10 천 단위", 단위V 불변식 | `56.9%`, `56.3%`, `10,000.0%` |
| AC11 | 충족 | c-lltv `${m.lltv}%`(템플릿 리터럴 = JavaScript 기본 문자열 변환) | 단위 "AC11"(52.25), 단위V "AC11 A-4", 단위C "AC2 AC11 EX21 6장", 단위V2 "verify AC11 EX21 6장"(1e-7 → `1e-7%`, 5e-7 → `5e-7%` 등), 단위V2 "verify AC11 불변식"(임의 lltv 200회, `String(lltv)%`), E2EV2 "verify AC2 AC11 EX21 6장" | 형식 변환 없이, 지수 표기 그대로 표시 |
| AC12 | 충족 | c-past `matured(m.mat, data.today)` | 단위 "EX7", "EX8", "EX1", 단위V "AC12 AC25" | 당일 Yes, 하루 전 No, −1ms No |
| AC13 | 충족 | c-notice `${n.t} · ${n.at}` | 단위 "EX10"(ok false) | `Liquidatable · 11-17 07:00` |
| AC14 | 충족 | c-notice `—` | 단위 "EX9" | `—` |
| AC15 | 충족 | 행 class `hl-bad`, LTV 칸 `t-bad b` + 기존 styles.css `tr.hl-bad td{background:var(--bad-bg)}`, `.brw-card td.t-bad{color:var(--bad)}`, `.brw-card td.c-ltv.b{font-weight:700}` | 단위 "AC15", E2E "AC15"(light, dark에서 계산된 배경색·글자색이 토큰 값과 같고 굵기 700) | 브라우저 계산값으로 확인 |
| AC16 | 충족 | 행 `data-action=BRW_ACTIONS.open data-value=id` → 기존 app.ts `registerAction(BRW_ACTIONS.open, navigate('position', id))` | E2E "AC16 AC30 EX19", E2EV "6장 AC16" | 행의 다른 칸 클릭 → `#/position/POS-0091`, 주소 변경 1회 |
| AC17 | 충족 | `recentLiqEvents`: `base − 시각 ≤ 30×86,400,000` | 단위 "EX4", 단위V 불변식, 고정 입력 | 정확히 30.0일 포함 |
| AC18 | 충족 | 같은 곳 | 단위 "EX5", "EX3"(POS-0031, POS-0012 없음) | 30일 1분 초과 제외 |
| AC19 | 충족 | 하한 없음 | 단위 "EX6", 단위V 고정 입력 | today 뒤 이벤트 표시 |
| AC20 | 충족 | `events.filter`(정렬 없음) | 단위 "AC20" | 뒤집은 배열 순서 그대로 |
| AC21 | 충족 | h2 `${LIQ_TEXT.events} · ${events.length}` | 단위 "EX3", "EX4", "AC21 6장" | 2, 3, 0 |
| AC22 | 충족 | `LIQ_EVENT_COLUMNS`, `liqEventRowHtml`(값 8개를 `esc`만 거쳐 td로, 동작·링크 없음) | 단위 "EX3", "AC22" 두 건, E2E "6장: Liquidation events 행" | 값 그대로, 행 클릭 시 주소 불변 |
| AC23 | 충족 | `liquidationHtml`에 button·input·chip 없음 | 단위 "AC23", E2E "AC23" | 두 카드 안 button/input/select/textarea 0개, chip 없음 |
| AC24 | 충족 | 모든 데이터 값이 `esc()`를 거침(링크 href는 `esc(formatHash(...))`) | 단위 "EX11", 단위V "AC24" 두 건, E2EV "AC24 AC16 AC30 EX11 A-6" | `<b>X</b>` 글자 그대로, b 요소 없음 |
| AC25 | 충족 | `matured(..., data.today)`, `Date.parse(today)` 기준. 현재 시각 사용 없음 | 단위 "AC25"(mock.timers로 컴퓨터 시각 변경 시 HTML 동일, today 변경 시 대기 목록·이벤트 재계산), 단위V 불변식 AC25 | 직접 확인 |
| AC26 | 충족 | `gradeOfPosition`(평가액 0 → debt100 ≥ 0 → Liquidatable), `ltvOf` null → `—` | 단위 "EX15", "AC26 6장"(가격 0, 만기 경과), E2EV "AC26 AC27…" | 행 존재, LTV `—` |
| AC27 | 충족 | c-ltv 값 뒤 `badge(ob.text, ob.tone)`, 기존 `oracleBadge` 규칙(정지 → 지연(24/5 장외 제외) → 장외) | 단위 "EX16", "EX17", "AC27"(24/5), 단위V "B-4", "A-5", "AC27 AC8", E2EV | 우선순위, 톤, 위치, 열 6개 유지 |
| AC28 | 충족 | 판정·칸 계산이 `data.price`만 쓰고 오라클 상태를 보지 않음 | 단위 "AC28"(정지여도 포함, 지연이어도 LLTV 미만이면 제외) | 직접 확인 |
| AC29 | 충족 | 기존 `gradeOfPosition`의 정확한 십진(BigInt) 비교 `cmp(debt100, mul(value, dec(lltv)))` | 단위 "EX13", "EX14", "AC29 소수 6자리 초과", 단위V 불변식(BigInt 기준값), "61728.394506", "A-1 A-3" | 경계 정확히 일치 시 포함 |
| AC30 | 충족 | c-pos `<a href="#/position/<id>">id</a>`, 행 클릭 | 단위 "AC16 AC30 AC32", E2E "AC30 AC32"(링크 클릭, Tab → Enter), E2E "AC16 AC30"(행 클릭) | 세 동작 모두 `#/position/POS-0091` |
| AC31 | 충족 | `fmtRatio` → `roundRatio`(rem×2 ≥ d이면 올림, 부호 분리 → 0에서 먼 쪽) | 단위 "EX18"(56.25 → 56.3), 단위V 불변식 | 한 번만 반올림 |
| AC32 | 충족 | 기존 app.ts `onClick`: 동작 요소 안의 링크면 동작을 실행하지 않음 | E2E "AC30 AC32"(주소 변경 1회, history +1), E2EV "AC32 EX19"(다시 그리기 횟수 = 행 클릭과 같음) | 이동 1회 |
| AC33 | 충족 | `liquidationHtml`의 `recentLiqEvents(data.liqEvents ?? [], data.today)` | 단위C "AC33 EX20" 두 건(필드 없음 HTML = 빈 배열 HTML, 제목 `· 0`, `No results` colspan 8, 대기 카드 = EX1), 단위V2 "verify AC33 EX20 불변식"(today·debt 40회), "verify AC33 6장", E2EV2 "verify AC33 EX20 6장"(브라우저에서 필드 삭제 후 다시 그림) | 빈 배열과 같은 결과, 대기 카드 영향 없음 |

### 4.1 예시

| 항목 | 판정 | 검증 테스트 |
|---|---|---|
| EX1 | 충족 | 단위 "EX1", E2E "AC1…" |
| EX2 | 충족 | 단위 "AC4 AC5 EX2" |
| EX3 | 충족 | 단위 "AC17 AC18 AC20 AC21 AC22 EX3", E2E "AC1…" |
| EX4 | 충족 | 단위 "AC17 EX4" |
| EX5 | 충족 | 단위 "AC18 EX5" |
| EX6 | 충족 | 단위 "AC19 EX6" |
| EX7 | 충족 | 단위 "AC3 AC12 EX7" |
| EX8 | 충족 | 단위 "AC3 AC12 EX8" |
| EX9 | 충족 | 단위 "AC14 EX9" |
| EX10 | 충족 | 단위 "AC13 EX10" |
| EX11 | 충족 | 단위 "AC24 EX11", E2EV |
| EX12 | 충족 | 단위 "AC4 EX12" |
| EX13 | 충족 | 단위 "AC2 AC29 EX13" |
| EX14 | 충족 | 단위 "AC4 AC7 AC29 EX14" |
| EX15 | 충족 | 단위 "AC26 EX15" |
| EX16 | 충족 | 단위 "AC27 AC28 EX16"(LTV `56.9%` + `badge bad` Price paused) |
| EX17 | 충족 | 단위 "AC27 AC28 EX17"(`badge warn` Price delayed) |
| EX18 | 충족 | 단위 "AC10 AC31 EX18" |
| EX19 | 충족 | E2E "AC16 AC30 EX19", "AC30 AC32 EX19", E2EV "AC32 EX19" |
| EX20 | 충족 | 단위C "AC33 EX20" 두 건, 단위V2 불변식, E2EV2 "verify AC33 EX20 6장" |
| EX21 | 충족 | 단위C "AC2 AC11 EX21 6장"(POS-0091 행 존재, LLTV `1e-7%`), 단위V2, E2EV2 "verify AC2 AC11 EX21 6장" |

### 6장 엣지 케이스

| 상황 | 판정 | 구현 위치 | 검증 테스트 |
|---|---|---|---|
| Liquidatable 없음 | 충족 | 공통 `table()` 빈 표(`No results`, colspan 6) | 단위 "AC7 6장" |
| 30일 안 이벤트 없음 | 충족 | 공통 `table()` 빈 표(colspan 8) | 단위 "AC21 6장" |
| `liqEvents` 필드 없음 | 충족 | `data.liqEvents ?? []` | AC33과 같음(단위C, 단위V2, E2EV2) |
| 아주 작은 `lltv`(0.0000001) | 충족 | c-lltv `${m.lltv}%` | AC11·EX21과 같음(단위C, 단위V2, E2EV2) |
| 이벤트 포지션이 positions에 없음 | 충족 | `liqEventRowHtml`(링크·동작 없음) | 단위 "AC22 6장"(POS-0058), 단위V "6장 AC5", E2E "6장"(POS-0058 행 클릭 시 주소 불변) |
| 평가액 0, 만기 경과 | 충족 | AC26과 같음 | 단위 "AC26 6장" |
| 평가액 0, 만기 전 | 충족 | AC26과 같음 | 단위 "AC26 EX15" |
| 부동소수 경계 | 충족 | AC29와 같음 | 단위 "EX13" |
| 키보드로 열기 | 충족 | Position 칸 링크 | E2E "AC30 AC32"(Tab → Enter) |
| 오라클 지연·정지·장외 | 충족 | AC27, AC28과 같음 | 단위 "AC27"·"AC28", E2EV |
| 5.1 형식 이탈 | 충족 | 처리하지 않음(마켓 없으면 기존 패턴대로 throw) | 해당 없음(범위 밖으로 정함) |
| 링크 누름 시 이동 1회 | 충족 | AC32와 같음 | E2E, E2EV |
| `lp` 역할 | 충족 | FND-001 기존 화면 접근 규칙(이 diff에서 변경 없음) | FND-001 기존 테스트(test/fnd-001-verify-5.test.ts 등), 전체 테스트 통과 |
| 외부 호출 실패 | 충족 | 외부 호출 없음(정적 데이터만 읽음) | 코드 확인 |
| 같은 행을 여러 번 누름 | 충족 | 상태를 바꾸는 조작 없음 | E2EV "6장 AC16"(3회 이동 후 데이터 동일) |

### 미결 질문 답

| 질문 | 판정 | 근거 |
|---|---|---|
| Q1 | 충족 | 형식 이탈 처리 없음(5.1 범위 밖) |
| Q2, Q8 | 충족 | AC26 참조 |
| Q3, Q10 | 충족 | AC27, AC28 참조 |
| Q4 | 충족 | 필터 없음(AC23 테스트, 단위 AC1 계열에서 `data-filters` 없음은 test/brw-001.test.ts에서도 확인) |
| Q5 | 충족 | AC3, AC12 참조 |
| Q6, Q11 | 충족 | AC29, AC31 참조. 금액 비교가 부동소수가 아닌 BigInt 십진 연산(B22) |
| Q7 | 충족 | AC30 참조 |
| Q9, Q13 | 충족 | AC15 참조 |
| Q12 | 충족 | 범위 밖 처리 없음 |
| Q14 | 충족 | AC16, AC30, AC32 참조 |
| Q15 | 충족 | AC33, EX20 참조(현재 구현대로 빈 배열과 같게 봄) |
| Q16 | 충족 | AC11, EX21 참조(현재 구현대로 지수 표기 그대로) |

### 공통 기준

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | `npm test` 654, `npm run e2e` 402 모두 통과(직접 실행) |
| B2 | 충족 | `npm run typecheck`(= lint) 통과 |
| B3 | 충족 | 기존 동작 변경은 Liquidation 탭 본문("Not built yet." → 두 카드)뿐이고 이는 스펙 R1이 요구한 변경 |
| B10 | 충족 | E2EV "B10"(1280px, 두 table-wrap 넘침 없음, 잘림 없음) |
| B11 | 충족 | E2E "B11", E2EV "B11"(400px) |
| B12 | 충족 | 모든 E2E가 `errors`가 빈 배열인지 확인 |
| B13 | 충족 | E2E "AC30 AC32"(Tab → Enter). 이 화면의 조작은 행 이동뿐 |
| B14 | 충족 | E2EV "B14"(light, dark, 기본·hover·focus 대비 4.5:1 이상) |
| B20, B21 | 해당 없음 | API 변경 없음 |
| B22 | 충족 | AC29 참조 |

## 인터페이스 불일치

없음. API, 스키마, 이벤트 변경 없음(스펙 5장과 같음). 화면 주소 `#/position/<id>`는 기존 `formatHash('position', id)`로 만들고 E2E로 확인했다. 읽는 데이터 필드 이름은 스펙 5장과 같다. `BrwData`에 `liqEvents?` 타입 필드를 더했지만 데이터 필드 추가가 아니라 이미 있는 `SAMPLE.liqEvents`를 읽기 위한 타입 선언이다.

## 스펙 밖 변경

없음.

## 기존 코드 수정

| 파일 위치 | 내용 | 동작 변화 |
|---|---|---|
| web/views/borrow.ts `borrowHtml` | `tab === 'Liquidation'` 분기 추가 | 있음. Liquidation 탭이 "Not built yet." 대신 두 카드를 보인다. 스펙 R1이 요구한 변경 |
| web/lib/borrow.ts `BrwData` | 선택 필드 `liqEvents?` 추가, 타입 `LiqEvent` 추가 | 없음(기존 호출 모양 유지) |
| test/brw-001.test.ts "AC2 AC44" | Liquidation 탭의 "Not built yet." 확인을 "두 탭 모두 Not built yet. 없음"으로 바꿈 | 테스트 기대 변경. R1 구현에 따른 결과 |
| e2e/brw-001.test.ts "AC2 AC44" | 같은 취지로 `#view > p.empty` 개수 0 확인으로 바꿈 | 테스트 기대 변경. R1 구현에 따른 결과 |

## 제외 항목 침범

없음. 기간 선택 칩, CSV 버튼, 검색 필터, 청산 실행이 두 카드에 없고(AC23 테스트), 화면 머리·탭·Position Detail 내용은 건드리지 않았다.

## 스펙 질문

없음. 이전 차수의 스펙 질문 1, 2는 spec.md Q15, Q16 답으로 AC33·EX20, AC11·EX21에 반영되었고 구현이 그 답과 같다.

## 사람 확인 요청

없음. 화면 항목(AC15 색·굵기, B10, B11, B14)은 E2E에서 브라우저 계산값으로 확인됐다.

## 변이 분류 이의

없음. "다" 4건을 코드에서 직접 확인했다.
- web/lib/borrow.ts:437:59 `e[0] ?? ''` 대체값: `''`와 `"Stryker was here!"` 모두 `liqEventTime`에서 `Date.parse`가 NaN이 되어 필터에서 빠지므로 어떤 입력에서도 결과가 같다.
- web/views/borrow.ts:233:7 `if (!m) throw`, 233:27 그 문구: 이 함수는 `liquidationPositions`(`gradeOfPosition`)를 통과한 포지션에만 불리고, 마켓이 없으면 그 전에 또는 바로 뒤 `ltvOf`의 기존 `marketOf`(web/lib/borrow.ts:145)에서 같은 문구로 throw하므로 결과가 같다. 마켓 없음은 5.1 형식 이탈이다.
- web/views/borrow.ts:257:52 `data.liqEvents ?? []` 대체값: 대체 분기는 이번 차수에 AC33으로 스펙 동작이 되었지만, 대체 배열의 원소 `"Stryker was here"`는 `e[0]`이 `"S"`라 `Date.parse("S:00Z")`가 NaN이 되어 필터에서 빠진다. 필드가 없을 때 제목 `· 0`과 빈 표가 그대로이므로 어떤 입력에서도 결과가 같다.

## 검증 agent에게 요청할 사항

없음.

## 개발 agent에게 요청할 수정 사항

없음.
