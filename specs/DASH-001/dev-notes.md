# DASH-001 개발 노트

## AC별 구현 위치

공통 파일
- 계산: `web/lib/dashboard.ts` (`DashData`, 정확한 십진 계산 `dec`·`add`·`mul`·`cmp`·`sumDec`·`roundFixed`, `dday`, `matured`, `mStatus`, `oracleIssue`, `isActivePosition`, `gradeOf`, `dashSummary`)
- 화면: `web/views/dashboard.ts` (`dashboardHtml`, `DASH_OPEN_IDS`)
- 화면 등록: `web/app.ts` (`registerView('dashboard', ...)`, [Open] 이동은 FND-001의 `data-nav` 처리)
- 배치: `web/styles.css` (`.dash-cards`, `.dash-card`, `.kv`, `.kv-row`)

단위 테스트: `test/dash-001.test.ts`
E2E 테스트: `e2e/dash-001.test.ts`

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

[Open] 버튼 고정 id(5.2, Q9 답변): Earn `dash-open-earn`, Borrow `dash-open-borrow`, Markets `dash-open-markets`.

## 실행한 명령과 결과

- `npm test`: 199개 통과, 실패 0
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run e2e`(빌드 포함): 145개 통과, 실패 0 (기존 FND-001 E2E 포함)
- `npx stryker run --mutate web/lib/dashboard.ts,web/views/dashboard.ts`: 변이 점수 91.93% (lib 90.81%, views 96.00%). 남은 변이는 계약 밖 입력(유한하지 않은 수, 음수, 없는 마켓·담보)의 처리와 오류 문구, `toneOf`의 색조 목록처럼 결과가 같은 변이다.

## 테스트 이의

없음

## 검증 담당에게 알릴 것

없음

## 구현에서 정한 사항

- 정수 계산 방식(Q6, 4장 용어): 금액을 USDC 최소 단위 정수로 바꾸는 대신, 입력 숫자를 가장 짧은 십진 표기(`String(n)`)로 읽어 `BigInt 정수 × 10^-e`의 정확한 십진 값으로 더하고 곱하고 비교한다. 입력이 소수 6자리(백만 단위 `tvl`·`avail`은 12자리) 이내면 최소 단위 정수 계산과 결과가 같고, 그보다 자릿수가 많아도 잘라내지 않아 정확하다. `price × qty`, `× lltv` 등 비율 경계도 같은 방식이다.
- 표시 반올림: 정확한 합을 표시 자릿수로 한 번 반올림(절반은 0에서 먼 쪽, `fmt`가 쓰는 Intl 기본 반올림과 같은 방향)한 십진 문자열을 `fmt(값, 자릿수)`에 넘긴다. `fmt`는 이미 자릿수가 맞는 값을 받으므로 다시 반올림하지 않는다. 기존 `fmt`는 고치지 않았다.
- 768px 3열에서 좁은 카드 처리(spec-review 4-1): 줄바꿈으로 정했다. 3열은 `repeat(3, minmax(0, 1fr))`라 내용이 길어도 칸이 넓어지지 않고, 라벨과 값 한 줄(`.kv-row`)은 `flex-wrap`으로 값이 다음 줄로 내려가며, 값과 라벨은 `overflow-wrap:anywhere`, Grade 배지 줄도 줄바꿈된다. 말줄임이나 카드 안 스크롤은 쓰지 않아 수치가 가려지지 않는다. 세 카드 폭은 같다(spec-review 5-1, 프로토타입 `repeat(3,1fr)`).
- 폭 기준과 창 크기 변경(spec-review 4-2, spec-review-2 4-2·4-3): CSS 미디어 쿼리 `(min-width:768px)`로 뷰포트 CSS 폭 기준으로 정했다. 그래서 창 크기를 바꾸면 다시 그리지 않아도 바로 배치가 바뀐다. 767.5px 같은 소수 폭은 768px 미만이라 1열이다.
- 1열과 3열 모두 카드 사이 간격은 16px(`.main`의 gap과 같은 값)이다.
- `oracleDelay`·`oraclePaused` 값은 `true`일 때만 참으로 본다(계약 안에서는 항상 boolean이다).
- 계약 밖 입력(포지션의 `mkt`나 마켓의 `col`이 가리키는 행이 없음, 유한하지 않은 숫자)은 처리 규칙을 두지 않고(5.1, E5) 예외를 던진다. 테스트로 고정하지 않았다.
- E7(역할에 따라 수치가 같음): 화면 함수가 역할을 받지 않아 역할과 무관하다. 별도 테스트는 두지 않았다.
- HTML 구조: 카드는 `<section class="card dash-card" data-card="earn|borrow|markets">`, 수치 한 줄은 `<div class="kv-row"><span class="k">라벨</span><span class="v">값</span></div>`이다.

## 스펙과 다르게 구현한 부분

없음
