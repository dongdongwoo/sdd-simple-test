# DASH-001 개발 노트

## AC별 구현 위치

공통 파일
- 계산: `web/lib/dashboard.ts` (`DashData`, 정확한 십진 계산 `dec`·`add`·`mul`·`cmp`·`sumDec`·`roundFixed`, `dday`, `matured`, `mStatus`, `oracleIssue`, `isActivePosition`, `gradeOf`, `dashSummary`)
- 화면: `web/views/dashboard.ts` (`dashboardHtml`, `DASH_OPEN_IDS`)
- 화면 등록: `web/app.ts` (`registerView('dashboard', ...)`, [Open] 이동은 FND-001의 `data-nav` 처리)
- 배치: `web/styles.css` (`.dash-cards`, `.dash-card`, `.kv`, `.kv-row`)

단위 테스트: `test/dash-001.test.ts`, 스펙 변경분 `test/dash-001-change.test.ts`
E2E 테스트: `e2e/dash-001.test.ts`, 스펙 변경분 `e2e/dash-001-change.test.ts`

| AC | 구현 | 단위 테스트 | E2E |
|---|---|---|---|
| AC1, AC2 | views/dashboard.ts `dashboardHtml`, `card` (FND-001 `pageHead`) | dash-001 | dash-001 (h2, 버튼) |
| AC3 | lib/dashboard.ts `dashSummary`(earn.tvl, `sumDec`), views `money`(`roundFixed` 뒤 `fmt`) | dash-001 | |
| AC4 | `dashSummary`(earn.depositors) | dash-001 | |
| AC5, E4 | `dashSummary`(liquidityWarnings: `avail × 10 < tvl`, `cmp`) | dash-001 | |
| AC6 | `isActivePosition` | dash-001 | |
| AC7 | `dashSummary`(borrowed, `sumDec`), views `money` | dash-001 | |
| AC8 | `gradeOf`, views `GRADE_BADGES`, `toneOf`(데이터의 `GT`) | dash-001 | |
| AC9, E3 | `dashSummary`(lpSupplied) | dash-001 | |
| AC10~AC14 | `mStatus`, `dday`, `oracleIssue`, `dashSummary`(markets) | dash-001 | |
| AC15, AC16, E2 | `oracleIssue` | dash-001 | |
| AC17, E9 | views `card`의 `data-nav`, app.ts 기존 `navigate` | dash-001 (data-nav, 탭 결정) | dash-001 (클릭, Enter) |
| AC18, AC20 | 그리지 않음 | dash-001 | |
| AC19 | `gradeOf`가 오라클 값을 읽지 않음 | dash-001 | |
| AC21, E10 | `gradeOf`(가격 없음 → Liquidatable, 평가액 0 → LLTV 비교에서 Liquidatable) | dash-001 | |
| AC22 | `DASH_OPEN_IDS` | dash-001 | dash-001 (id로 클릭) |
| AC23 | views `int`(`fmt(n, 0)`) | dash-001 | |
| AC24, AC28 | styles.css `.dash-cards`(1열) | | dash-001 (400px, 767px) |
| AC25 | views `row`(값은 글자만, 배지는 Grade 4개) | dash-001 | |
| AC26 | `matured`, `mStatus`, `gradeOf` | dash-001 | |
| AC27 | styles.css `@media (min-width:768px)` 3열 | | dash-001 (768px, 1280px) |
| E1 | `dashSummary` 빈 목록 | dash-001 | |
| AC29 | styles.css `.dash-cards`(`repeat(3, minmax(0, 1fr))`), `.kv-row`(`flex-wrap`), `.k`·`.v`(`overflow-wrap:anywhere`), `.grades`(`flex-wrap`) | | dash-001-change (768px, 큰 금액과 Grade 1,200건) |
| AC30 | styles.css `@media (min-width:768px)` | | dash-001-change (1280→400→1280 창 크기 변경, CSSOM 규칙과 767px·768px) |
| AC31 | styles.css `.dash-cards{gap:16px}` | | dash-001-change (400px 세로, 1280px 가로 간격) |
| AC35 | styles.css `.kv-row`(`flex-wrap`), `.k`·`.v`(`overflow-wrap:anywhere`), `.grades`(`flex-wrap`), `.dash-cards`(1열 `minmax(0,1fr)`), `.dash-card{min-width:0}` (AC29와 같은 CSS) | | dash-001-change (400px, 매우 큰 금액과 Grade 333,333건대) |
| AC32 | views/dashboard.ts `card`, `row` | dash-001-change | |
| AC33, EX28 | lib/dashboard.ts `dec`·`sumDec`·`cmp`, `isActivePosition` | dash-001-change | |
| AC34, EX29, EX30 | lib/dashboard.ts `gradeOf`(`mul`·`cmp`) | dash-001-change | |
| E9 | views `card`의 `data-nav` | | dash-001-change (두 번 누르고 돌아오기) |
| E11, E13 | 처리 없음(계약 밖). 앞단 데이터 `web/data/sample.ts`, `createState().data`가 계약을 지키는지 확인 | dash-001-change | |
| E12 | views `money`(`roundFixed` 뒤 `fmt`), 상한 없음 | dash-001-change | |

[Open] 버튼 고정 id(5.2, Q9 답변): Earn `dash-open-earn`, Borrow `dash-open-borrow`, Markets `dash-open-markets`.

## 실행한 명령과 결과

최초 개발
- `npm test`: 199개 통과, 실패 0
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run e2e`(빌드 포함): 145개 통과, 실패 0 (기존 FND-001 E2E 포함)
- `npx stryker run --mutate web/lib/dashboard.ts,web/views/dashboard.ts`: 변이 점수 91.93% (lib 90.81%, views 96.00%). 남은 변이는 계약 밖 입력(유한하지 않은 수, 음수, 없는 마켓·담보)의 처리와 오류 문구, `toneOf`의 색조 목록처럼 결과가 같은 변이다.

스펙 변경(git diff 0d27258 HEAD -- specs/DASH-001/spec.md)
- `npm test`: 231개 통과, 실패 0
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run e2e`(빌드 포함): 161개 통과, 실패 0 (기존 E2E 포함)
- 소스 파일을 바꾸지 않아 변이 테스트는 다시 돌리지 않았다.

스펙 변경 2차(git diff a4db4b7 HEAD -- specs/DASH-001/spec.md, Q23)
- `npm test`: 239개 통과, 실패 0
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run e2e`(빌드 포함): 165개 통과, 실패 0 (기존 E2E 포함)
- 소스 파일을 바꾸지 않아 변이 테스트는 다시 돌리지 않았다.

## 스펙 변경 조치 내역

| 스펙 항목 | 조치 |
|---|---|
| 0. 검토 요약, 2. 범위(포함: 계산 함수 정의를 `web/lib/dashboard.ts`에 둠, Q21 / 제외: 음수·초과 자릿수 입력) | 변경 없음(현재 구현과 같다) |
| 3. R9(뷰포트 기준, 창 폭 변경 시 바로 재배치, 3열 줄바꿈) | 테스트만 추가(AC29, AC30 E2E) |
| 4장 용어(금액 최소 단위 정수 계산, `tvl`·`avail` 12자리, 수량·가격·비율 자릿수 무제한, Q18·Q22) | 변경 없음. 지금 구현은 입력을 가장 짧은 십진 표기로 읽어 정확한 십진 값으로 계산하므로 계약 안 입력(최소 단위 자릿수 이내)에서는 최소 단위 정수 계산과 같다. AC33·AC34 테스트 추가 |
| AC3, AC7, AC9(합을 최소 단위 정수로 계산) | 변경 없음(기존 테스트가 계약 안 입력만 쓴다). AC33 테스트로 최소 단위 수준 값의 합을 더 고정 |
| AC29 | 테스트만 추가(e2e/dash-001-change.test.ts) |
| AC30 | 테스트만 추가(e2e/dash-001-change.test.ts) |
| AC31 | 테스트만 추가(e2e/dash-001-change.test.ts) |
| AC32, 5.2 HTML 구조 | 테스트만 추가(test/dash-001-change.test.ts) |
| AC33, EX28 | 테스트만 추가(test/dash-001-change.test.ts) |
| AC34, EX29, EX30 | 테스트만 추가(test/dash-001-change.test.ts) |
| 5.1 입력 계약(자릿수 무제한 계약 안, 음수·초과 자릿수 금액 계약 밖) | 변경 없음. E11·E13 테스트 추가 |
| E9(추정 → 답변 Q14) | 테스트만 추가(e2e/dash-001-change.test.ts, 두 번 누르고 돌아와 수치 비교) |
| E11 | 테스트만 추가: 앞단 데이터(`SAMPLE`, `createState().data`)에 음수 금액·수량이 없음. 화면의 음수 처리는 테스트로 고정하지 않음 |
| E12 | 테스트만 추가: 15자리 합(500,000,000,000,000.75 → "USDC 500,000,000,000,001")을 상한 없이 표시 |
| E13 | 테스트만 추가: 앞단 데이터 금액이 최소 단위 자릿수 이내. 화면의 초과 자릿수 처리는 테스트로 고정하지 않음 |
| 자기 테스트 점검 | 예전 결정(최소 단위보다 자릿수가 많은 금액을 정확히 계산)을 고정한 자기 테스트는 없었다. `dec(1.5e-7)` 테스트는 자릿수 제한이 없는 `qty`·`price`를 읽는 데도 쓰는 함수의 테스트라 그대로 둔다 |

스펙 변경 2차(git diff a4db4b7 HEAD -- specs/DASH-001/spec.md)

| 스펙 항목 | 조치 |
|---|---|
| 0. 검토 요약(AC 35개, 질문 23개) | 변경 없음 |
| 3. R9(1열과 3열 모두 카드 폭을 넘는 내용은 줄바꿈, Q23 "현재 구현대로") | 테스트만 추가(AC35 E2E). 1열도 3열과 같은 CSS로 이미 줄바꿈하고 있어 코드는 고치지 않았다 |
| AC35 | 테스트만 추가: `e2e/dash-001-change.test.ts`의 `AC35: 400px 1열에서 ...`. 400px에서 1열 배치, 카드 안 가로 스크롤·말줄임 없음, 모든 글자가 카드 좌우 끝 안, 라벨과 값이 한 줄에 안 들어가는 줄은 값이 다음 줄로 내려감(Grade 배지 줄 포함, 네 배지가 카드 안), 값 글자가 그대로 보임, 본문 가로 스크롤 없음 |
| 자기 테스트 점검 | AC29 테스트의 카드 안 줄바꿈 검사를 `wrapCheck` 함수로 빼서 AC35와 함께 쓴다. 값 한 줄 폭 계산에서 Grade 배지 줄은 `Range.getClientRects()`가 배지 요소와 글자 상자를 겹쳐 세므로, 배지 폭과 간격(4px)의 합으로 재도록 고쳤다(AC29의 판정 내용은 같다) |
| Q23 | 변경 없음(질문 기록) |

## 테스트 이의

없음

## 검증 담당에게 알릴 것

- AC35 자기 테스트는 Grade 배지 줄이 라벨과 한 줄에 들어가지 않아 다음 줄로 내려가는 경우까지 본다. 400px 1열에서 배지 줄 자체가 카드 안쪽 폭보다 길어 배지끼리 여러 줄로 내려가는 경우(등급별 수백만 건)는 데이터가 너무 커서 E2E로 보지 않았다. 같은 CSS(`.grades`의 `flex-wrap`)가 768px에서 배지 여러 줄을 만드는 것은 `e2e/dash-001-verify-3.test.ts`의 AC29 테스트가 본다

## 구현에서 정한 사항

- 정수 계산 방식: 금액을 최소 단위 정수로 바꾸는 대신 정확한 십진 값(`BigInt 정수 × 10^-e`)으로 계산한다. 계약 안 입력(최소 단위 자릿수 이내)에서는 최소 단위 정수 계산과 결과가 같다. 계약 밖 입력(최소 단위보다 자릿수가 많은 금액, 음수)은 스펙이 처리를 정하지 않으므로(E11, E13) 지금 계산을 그대로 두고 테스트로 고정하지 않았다.
- 표시 반올림: 정확한 합을 표시 자릿수로 한 번 반올림(절반은 0에서 먼 쪽, `fmt`가 쓰는 Intl 기본 반올림과 같은 방향)한 십진 문자열을 `fmt(값, 자릿수)`에 넘긴다. `fmt`는 이미 자릿수가 맞는 값을 받으므로 다시 반올림하지 않는다. 기존 `fmt`는 고치지 않았다.
- `oracleDelay`·`oraclePaused` 값은 `true`일 때만 참으로 본다(계약 안에서는 항상 boolean이다).
- 계약 밖 입력(포지션의 `mkt`나 마켓의 `col`이 가리키는 행이 없음, 유한하지 않은 숫자)은 처리 규칙을 두지 않고(5.1, E5) 예외를 던진다. 테스트로 고정하지 않았다.
- E7(역할에 따라 수치가 같음): 화면 함수가 역할을 받지 않아 역할과 무관하다. 별도 테스트는 두지 않았다.
- AC30의 767.5px: Chrome은 뷰포트와 iframe 폭을 정수 CSS px로 맞춰 767.5px 뷰포트를 만들 수 없었다(장치 픽셀 비율 2의 767.5px iframe도 768px이 됨). 그래서 E2E는 3열 규칙이 뷰포트 미디어 쿼리 `(min-width: 768px)` 하나뿐임을 CSSOM으로 확인하고 767px·768px 실제 배치를 함께 본다.

## 스펙과 다르게 구현한 부분

없음
