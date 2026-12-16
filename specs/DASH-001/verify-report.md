판정: PASS
회차: 1
차수: 0

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 214개 통과, 실패 0 (검증 테스트 15개 포함) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 155개 통과, 실패 0 (검증 E2E 10개 포함) |
| `npx stryker run --mutate "web/app.ts:20-20,web/app.ts:545-547,web/lib/dashboard.ts,web/views/dashboard.ts"` | 두 번 실행(검증 테스트 추가 전, 추가 후). 두 번 모두 같은 결과 |

변이 대상은 `changed-ranges.sh main`의 출력을 그대로 썼다. `web/styles.css`는 변이 대상이 아니라 E2E(AC24, AC27, AC28, R9, B10, B11)로 본다.

## 변이 테스트

변이 점수: 91.14% (전체 350, 잡음 319, 살아남음 31)
살아남은 변이 분류: 가 0건, 나 0건, 다 28건, E2E로 확인 3건, 범위 밖 0건

점수 기준 90 이상이다.

### "다" 목록

A. 어떤 입력에서도 결과가 같은 변이 (11건)

| 위치 | 변이 | 이유 |
|---|---|---|
| web/lib/dashboard.ts:36:17 | 정규식 앞의 `^` 삭제 | `String(n)`(유한한 수)는 항상 0번 위치부터 전체가 이 패턴에 맞는다. 정규식은 가장 왼쪽 위치부터 맞춰 보므로 `^`가 없어도 0번 위치에서 같은 그룹 값으로 맞는다 |
| web/lib/dashboard.ts:36:17 | 정규식 끝의 `$` 삭제 | 각 부분이 탐욕적으로 맞고 `String(n)`의 모든 형태("12.4", "1e+21", "1.5e-7")가 끝까지 소비되므로 `$`가 없어도 같은 그룹 값이다 |
| web/lib/dashboard.ts:38:28 | `match[1] ?? ''` → `?? "Stryker was here!"` | 그룹 1 `(-?)`은 늘 참여해 ""나 "-"가 되며 undefined가 되지 않는다. 오른쪽 값은 쓰이지 않는다 |
| web/lib/dashboard.ts:39:27 | `match[2] ?? '0'` → `?? ""` | 그룹 2 `(\d+)`는 필수라 늘 값이 있다. 오른쪽 값은 쓰이지 않는다 |
| web/lib/dashboard.ts:41:34 | `Number(match[4] ?? '0')` → `?? ""` | `Number("")`와 `Number("0")`은 둘 다 0이다 |
| web/lib/dashboard.ts:44:7 | `e < 0` → `e <= 0` | e가 0일 때 `m *= 10n ** 0n`(곱하기 1), `e = 0`이라 값이 같다 |
| web/lib/dashboard.ts:81:15 | `a.m < 0n` → `a.m <= 0n` | m이 0일 때만 달라진다. 그때 abs는 `-0n`=0n이고, 마지막 줄 `neg && abs !== 0n`이 거짓이라 "-"가 붙지 않는다. 결과 문자열이 같다 |
| web/lib/dashboard.ts:83:7 | `a.e <= digits` → `a.e < digits` | e = digits일 때 else 쪽은 unit = 1, r = 0이라 `abs`가 그대로다. 결과가 같다 |
| web/views/dashboard.ts:18:61 | TONES의 `'info'` → `""` | `toneOf`는 `GT`의 값(ok, neu, warn, bad)만 찾는다. 'info'는 찾는 대상이 되지 않는다 |
| web/views/dashboard.ts:23:7 | `if (!found)` → `if (false)` | `GT`(web/data/sample.ts의 상수) 네 값이 모두 TONES에 있어 `found`가 늘 있다. 분기가 실행되지 않는다(품질 지적 2) |
| web/views/dashboard.ts:23:31 | 오류 문구 → `""` | 위와 같이 실행되지 않는 throw의 문구다 |

B. 스펙 입력 계약(5.1) 안의 입력에서는 실행되지 않거나 결과가 같고, 계약 밖 입력에서만 달라지는 변이 (17건)

입력 계약 근거: 5.1은 형식 검증을 앞단(`web/data/` 모듈 경계)에 두고, spec-review.md·spec-review-2.md 부록 A는 카드 수치 입력(`vaults.tvl`, `positions.debt`, `lps` `sup` 등)의 "음수나 형식이 틀린 값"을 "해당 없음 (입력 계약, 5.1)"로, E5는 가리키는 마켓·담보가 없는 경우를 계약 밖으로 정했다. 검증 절차대로 계약 밖 입력은 테스트하지 않고 스펙 질문으로도 올리지 않는다.

| 위치 | 변이 | 계약 안에서 결과가 같은 이유 |
|---|---|---|
| web/lib/dashboard.ts:35:7 | `!Number.isFinite(n)` → `false` | NaN·Infinity에서만 참이다. 계약 안 숫자는 유한하다. 계약 밖이어도 37행에서 다시 throw한다 |
| web/lib/dashboard.ts:35:44 | 오류 문구 → `""` | 위 분기 안의 문구 |
| web/lib/dashboard.ts:37:7 | `!match` → `false` | 유한한 수의 `String(n)`은 늘 패턴에 맞아 match가 null이 되지 않는다 |
| web/lib/dashboard.ts:37:31 | 오류 문구 → `""` | 위 분기 안의 문구 |
| web/lib/dashboard.ts:38:16 | `match[1] ?? ''` → `match[1] && ''` | "-"(음수)일 때만 달라진다. 음수는 계약 밖 |
| web/lib/dashboard.ts:48:15 | `sign === '-' ? -m : m` → `false ? …` | 음수일 때만 달라진다 |
| web/lib/dashboard.ts:48:30 | `-m` → `+m` | 음수일 때만 실행된다 |
| web/lib/dashboard.ts:81:15 | `neg = false` | 합이 음수일 때만 달라진다(입력이 모두 0 이상이면 합도 0 이상) |
| web/lib/dashboard.ts:82:19 | `-a.m` → `+a.m` | neg일 때만 실행된다 |
| web/lib/dashboard.ts:92:10 | `neg && abs !== 0n` → `false` | neg일 때만 달라진다 |
| web/lib/dashboard.ts:92:17 | `abs !== 0n` → `abs === 0n` | neg일 때만 평가된다 |
| web/lib/dashboard.ts:92:17 | `abs !== 0n` → `true` | neg일 때만 평가된다 |
| web/lib/dashboard.ts:92:30 | `` `-${body}` `` → `` ` ` `` | neg일 때만 실행된다 |
| web/lib/dashboard.ts:137:7 | `if (!m)` → `if (false)` | 포지션의 `mkt`가 가리키는 마켓이 없을 때만 참(E5, 계약 밖). 계약 밖에서도 다음 줄 `m.col`에서 예외가 나 그리지 못하는 결과는 같다 |
| web/lib/dashboard.ts:137:27 | 오류 문구 → `""` | 위 분기 안의 문구 |
| web/lib/dashboard.ts:139:7 | `if (!c)` → `if (false)` | 마켓의 `col`이 가리키는 담보가 없을 때만 참(E5, 계약 밖) |
| web/lib/dashboard.ts:139:27 | 오류 문구 → `""` | 위 분기 안의 문구 |

### E2E로 확인 (3건)

| 위치 | 변이 | 잡는 E2E 테스트 |
|---|---|---|
| web/app.ts:546:14 | `registerView('dashboard', …)` → `registerView("", …)` | e2e/dash-001-verify.test.ts "AC1 AC2 EX1~EX5 B12", e2e/dash-001.test.ts "AC24 AC28", "AC27" (카드 3개를 찾는다) |
| web/app.ts:546:27 | `{ render: … }` → `{}` | 위와 같다 |
| web/app.ts:546:37 | `render: () => undefined` | 위와 같다 |

## E2E 테스트

개발 담당 E2E(e2e/dash-001.test.ts): AC17 이동과 탭, AC17 Enter, AC24·AC28(400, 767px 1열), AC27(768, 1280px 3열).

검증 담당이 추가한 흐름(e2e/dash-001-verify.test.ts)
- AC1, AC2, AC18, AC20, AC25, EX1~EX5, B12: `#/dashboard`를 열어 제목, 부제, 카드 순서, 카드마다 Open 버튼 1개, SAMPLE 수치 12개, 배지 4개, 콘솔 오류 없음 확인
- E7: 역할을 ops, appr, co로 바꿔 같은 수치와 같은 버튼(id, 글자) 확인
- E6: lp 역할로 `#/dashboard`를 열어도 Dashboard가 열리지 않고 메뉴에 없음
- E9, AC17: [Open] 3개를 각각 연달아 두 번 눌러 같은 대상(earn, borrow, markets)으로 가고, 돌아오면 수치가 그대로임
- B13, AC17: Tab만으로 [Open] 3개에 닿고 Enter와 Space로 각각 이동
- R9: 320px(1열), 2560px(3열, 가로 스크롤 없음)
- B10: 1280px에서 카드 안 요소가 카드 경계 밖으로 나가거나 잘리지 않음(scrollWidth 비교, 위치 비교)
- B14: 라이트와 다크 테마에서 Dashboard 글자 명도 대비 4.5:1 이상

E2E로 보지 못한 항목
- R9의 소수 폭(767.5px 등)은 spec-review 부록 B에서 1열로 정해졌으나, Playwright 뷰포트는 정수 px만 받아 재현하지 못했다. 레포에 재실행 근거 없음(R9 소수 폭). 구현은 `@media (min-width:768px)`이라 767.5px은 조건이 거짓이 되어 1열이다(코드 확인만).

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/lib/dashboard.ts:35, 37, 137, 139 | 계약 밖 입력(유한하지 않은 수, 없는 마켓·담보)을 막는 방어 분기다. 계약 안에서는 실행되지 않는다. 35행 검사는 37행 검사와 결과가 겹친다(NaN·Infinity는 37행에서도 throw) |
| 2 | 하 | web/views/dashboard.ts:18-24 | `toneOf`의 TONES 목록과 `if (!found) throw`는 실행되지 않는 분기이고, 'info'는 쓰이지 않는다. `GT`가 고정 상수라 타입 단언이나 `Record<Grade, Tone>` 매핑으로 충분하다 |
| 3 | 하 | web/lib/dashboard.ts:44-48, 81-92 | `dec`의 음수 부호 처리와 `roundFixed`의 음수 처리는 계약 안(0 이상)에서 실행되지 않는다 |

## 테스트 이의 답변

없음

## 추가하거나 고친 테스트 파일

- test/dash-001-verify.test.ts (새 파일)
  - 불변식(씨앗 고정, 입력 400개, 실패하면 입력 JSON 출력): 임의 데이터에서 카드 값 12개가 스펙 식을 BigInt 최소 단위 정수로 따로 계산한 기준값과 같다(AC3~AC16, AC21, AC23, AC26). 목록 순서를 섞어도 HTML이 같다. Grade 배지 합 = Active positions. blocked·Maturing·Oracle ≤ Active markets. 오라클 값만 바꾸면 Grade 배지가 같다(AC19)
  - 고정 입력: TVL·Borrowed·LP supplied 반올림 경계와 부동소수 누적(AC3, AC7, AC9), LTV 경계 ±0.000001(AC8), 가격 0(AC21, E10), 만기 경과 마켓 포지션 L(AC26), 23:59:59.999 기준 dday 1(AC13), 역할 무관(E7), Depositors·Liquidity warnings·Pending·Maturing의 천 단위(AC23)
- e2e/dash-001-verify.test.ts (새 파일): 위 "E2E 테스트" 목록

## 스펙 질문

1. 3열(768px 이상)에서 카드 폭을 넘는 라벨·값·Grade 배지 줄의 처리(spec-review 4-1, 부록 A·B "미정"). 구현은 줄바꿈(`flex-wrap`, `overflow-wrap:anywhere`)으로 정했다(dev-notes "구현에서 정한 사항"). 테스트하지 않았다.
2. 열린 화면에서 창 폭이 768px 경계를 넘나들 때 다시 배치하는지, 비교 대상 폭이 뷰포트인지 본문 영역인지(spec-review 4-2, spec-review-2 4-2·4-3 "미정"). 구현은 뷰포트 기준 CSS 미디어 쿼리라 다시 그리지 않아도 바로 바뀐다. 테스트하지 않았다.
3. 소수 6자리(백만 단위 `tvl`·`avail`은 12자리)를 넘는 입력의 처리. 4장 용어는 "USDC 최소 단위(소수 6자리) 정수로 계산"이라고 하지만 그보다 자릿수가 많은 값을 자르는지, 반올림하는지, 형식 이탈로 보는지 정하지 않았다. 구현은 자르지 않고 정확한 십진 값으로 계산한다(dev-notes). 예: `debt` 0.0000005인 Active 포지션 두 개면 구현은 합 0.000001을 그대로 쓰고 Grade 비교도 원래 값으로 한다. 최소 단위로 자르면 두 값이 0이 된다(이 경우 AC6의 `debt > 0` 판정과도 얽힌다).
4. `oracleDelay`·`oraclePaused` 값을 `true`일 때만 참으로 본다(dev-notes). 계약 안에서는 늘 boolean이라 결과 차이는 없다. 기록만 한다.
5. 금액 합이 2^53을 넘을 만큼 큰 경우 표시: 구현은 정확한 합을 반올림한 문자열을 `fmt`(내부에서 `Number`)에 넘겨 15~16자리를 넘으면 표시 자릿수가 정확하지 않을 수 있다. 스펙은 표시 범위를 정하지 않았다. 예시 데이터 규모(수백만 USDC)와는 멀다.
