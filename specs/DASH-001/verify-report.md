판정: PASS
회차: 1
차수: 2

## 이전 차수 이력

- 차수 0, 1회차: PASS, 결함 0건 (품질 지적 하 3건)
- 차수 0, 2회차: PASS, 결함 0건 (품질 지적 하 3건)
- 차수 1, 1회차: PASS, 결함 0건 (품질 지적 하 3건)

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 239개 통과, 실패 0 |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 167개 통과, 실패 0 (이번에 더한 검증 E2E 2개 포함) |
| `git diff --stat 0e5c287 HEAD` | 이전 차수 리포트 커밋(0e5c287) 뒤 바뀐 파일은 specs/ 아래 문서와 개발 담당의 e2e/dash-001-change.test.ts(AC35 테스트 추가, AC29 검사를 `wrapCheck`로 분리)뿐이다. 제품 코드(web/)는 바뀌지 않았다 |
| `npx stryker run --mutate "web/lib/dashboard.ts:35-48,web/lib/dashboard.ts:81-92,web/lib/dashboard.ts:137-139,web/views/dashboard.ts:18-23,web/app.ts:546-546"` | 이전 차수에서 살아남은 변이 31건이 있는 줄만 대상으로 1회 실행. 대상 줄 변이 109건 중 잡음 78, 살아남음 31. 살아남은 31건은 이전 차수와 위치·내용이 같다(새로 잡힌 변이 0건) |
| 확인용 임시 변경 1 | `web/styles.css`의 `.kv-row .grades`를 `flex-wrap:nowrap`으로 바꿔 AC35 E2E를 돌렸다. 개발 담당 AC35 테스트는 통과하고 이번 검증 테스트(배지 줄 줄바꿈)는 실패했다. `git checkout web/styles.css`로 되돌렸다 |
| 확인용 임시 변경 2 | `.kv-row .v`의 `overflow-wrap:anywhere`를 지워 AC35 E2E를 돌렸다. 개발 담당 AC35 테스트는 통과하고 이번 검증 테스트(숫자 한 덩어리 줄바꿈)는 실패했다. 되돌렸다 |

## 변이 테스트

변이 점수: 91.14% (전체 350, 잡음 319, 살아남음 31)
살아남은 변이 분류: 가 0건, 나 0건, 다 28건, E2E로 확인 3건, 범위 밖 0건

제품 코드가 바뀌지 않고 테스트(E2E)만 늘어 전체 실행은 하지 않았다. 이전 차수에서 살아남은 변이가 있는 줄만 다시 돌렸고 새로 잡힌 변이가 없어 점수는 이전 전체 결과(91.14%)와 같다. 기준 90 이상이다.

분류는 이전 차수와 같다. 이번 스펙 보강으로 근거가 더 분명해졌다. 음수는 5.1과 E11(Q19 답변), 최소 단위보다 자릿수가 많은 금액은 5.1과 E13(Q18 답변)으로 입력 계약 밖이라고 스펙이 직접 적었다.

### "다" 목록

A. 어떤 입력에서도 결과가 같은 변이 (11건)

| 위치 | 변이 | 이유 |
|---|---|---|
| web/lib/dashboard.ts:36:17 | 정규식 앞의 `^` 삭제 | `String(n)`(유한한 수)는 항상 0번 위치부터 전체가 이 패턴에 맞는다. 정규식은 가장 왼쪽 위치부터 맞춰 보므로 `^`가 없어도 같은 그룹 값으로 맞는다 |
| web/lib/dashboard.ts:36:17 | 정규식 끝의 `$` 삭제 | 각 부분이 탐욕적으로 맞고 `String(n)`의 모든 형태("12.4", "1e+21", "1.5e-7")가 끝까지 소비되므로 같은 그룹 값이다 |
| web/lib/dashboard.ts:38:28 | `match[1] ?? ''` → `?? "Stryker was here!"` | 그룹 1 `(-?)`은 늘 참여해 ""나 "-"가 되며 undefined가 되지 않는다 |
| web/lib/dashboard.ts:39:27 | `match[2] ?? '0'` → `?? ""` | 그룹 2 `(\d+)`는 필수라 늘 값이 있다 |
| web/lib/dashboard.ts:41:34 | `Number(match[4] ?? '0')` → `?? ""` | `Number("")`와 `Number("0")`은 둘 다 0이다 |
| web/lib/dashboard.ts:44:7 | `e < 0` → `e <= 0` | e가 0일 때 `m *= 10n ** 0n`(곱하기 1), `e = 0`이라 값이 같다 |
| web/lib/dashboard.ts:81:15 | `a.m < 0n` → `a.m <= 0n` | m이 0일 때만 달라진다. 그때 abs는 0n이고 마지막 줄 `neg && abs !== 0n`이 거짓이라 "-"가 붙지 않는다 |
| web/lib/dashboard.ts:83:7 | `a.e <= digits` → `a.e < digits` | e = digits일 때 else 쪽은 unit = 1, r = 0이라 `abs`가 그대로다 |
| web/views/dashboard.ts:18:61 | TONES의 `'info'` → `""` | `toneOf`는 `GT`의 값(ok, neu, warn, bad)만 찾는다 |
| web/views/dashboard.ts:23:7 | `if (!found)` → `if (false)` | `GT`(고정 상수) 네 값이 모두 TONES에 있어 분기가 실행되지 않는다(품질 지적 2) |
| web/views/dashboard.ts:23:31 | 오류 문구 → `""` | 위와 같이 실행되지 않는 throw의 문구다 |

B. 입력 계약(5.1) 안의 입력에서는 실행되지 않거나 결과가 같고, 계약 밖 입력에서만 달라지는 변이 (17건)

근거: 5.1 계약 밖 목록(음수 금액·수량 E11, 가리키는 마켓·담보 없음 E5). 계약 밖 입력은 검증 절차대로 테스트하지 않고 스펙 질문으로도 올리지 않는다.

| 위치 | 변이 | 계약 안에서 결과가 같은 이유 |
|---|---|---|
| web/lib/dashboard.ts:35:7 | `!Number.isFinite(n)` → `false` | NaN·Infinity에서만 참이다. 계약 밖이어도 37행에서 다시 throw한다 |
| web/lib/dashboard.ts:35:44 | 오류 문구 → `""` | 위 분기 안의 문구 |
| web/lib/dashboard.ts:37:7 | `!match` → `false` | 유한한 수의 `String(n)`은 늘 패턴에 맞는다 |
| web/lib/dashboard.ts:37:31 | 오류 문구 → `""` | 위 분기 안의 문구 |
| web/lib/dashboard.ts:38:16 | `match[1] ?? ''` → `match[1] && ''` | "-"(음수)일 때만 달라진다. 음수는 계약 밖(E11) |
| web/lib/dashboard.ts:48:15 | `sign === '-' ? -m : m` → `false ? …` | 음수일 때만 달라진다 |
| web/lib/dashboard.ts:48:30 | `-m` → `+m` | 음수일 때만 실행된다 |
| web/lib/dashboard.ts:81:15 | `neg = false` | 합이 음수일 때만 달라진다(계약 안 입력은 모두 0 이상) |
| web/lib/dashboard.ts:82:19 | `-a.m` → `+a.m` | neg일 때만 실행된다 |
| web/lib/dashboard.ts:92:10 | `neg && abs !== 0n` → `false` | neg일 때만 달라진다 |
| web/lib/dashboard.ts:92:17 | `abs !== 0n` → `abs === 0n` | neg일 때만 평가된다 |
| web/lib/dashboard.ts:92:17 | `abs !== 0n` → `true` | neg일 때만 평가된다 |
| web/lib/dashboard.ts:92:30 | `` `-${body}` `` → `` ` ` `` | neg일 때만 실행된다 |
| web/lib/dashboard.ts:137:7 | `if (!m)` → `if (false)` | 포지션의 `mkt`가 가리키는 마켓이 없을 때만 참(E5). 그때도 다음 줄 `m.col`에서 예외가 나 결과가 같다 |
| web/lib/dashboard.ts:137:27 | 오류 문구 → `""` | 위 분기 안의 문구 |
| web/lib/dashboard.ts:139:7 | `if (!c)` → `if (false)` | 마켓의 `col`이 가리키는 담보가 없을 때만 참(E5) |
| web/lib/dashboard.ts:139:27 | 오류 문구 → `""` | 위 분기 안의 문구 |

### E2E로 확인 (3건)

| 위치 | 변이 | 잡는 E2E 테스트 |
|---|---|---|
| web/app.ts:546:14 | `registerView('dashboard', …)` → `registerView("", …)` | e2e/dash-001-verify.test.ts "AC1 AC2 EX1~EX5 B12", e2e/dash-001.test.ts "AC24 AC28", "AC27", e2e/dash-001-change.test.ts "AC30", "AC31" (카드 3개를 찾는다) |
| web/app.ts:546:27 | `{ render: … }` → `{}` | 위와 같다 |
| web/app.ts:546:37 | `render: () => undefined` | 위와 같다 |

## E2E 테스트

이번에 더한 흐름(e2e/dash-001-verify-4.test.ts)
- AC35, AC8, AC23: 400px에서 Grade 네 등급이 모두 백만 건대(배지 "S 1,111,111" "N 1,111,112" "C 1,111,113" "L 1,111,114")라 배지 줄 자체가 카드 안쪽 폭보다 긴 화면. 카드 1열, 배지가 두 줄 이상으로 내려가고, 네 배지가 모두 카드 안에 있고, 카드 안 가로 스크롤·말줄임·카드 밖 글자가 없고, 큰 TVL 값이 그대로 보이며, 본문 가로 스크롤이 없다. 개발 담당 AC35 테스트(333,333건대)는 배지 줄이 라벨 아래 한 줄에 들어가 `.grades`의 `flex-wrap`을 없애도 통과했다(dev-notes "검증 담당에게 알릴 것"에서 보지 않았다고 한 경우). 이 테스트는 그 경우 실패한다(확인용 임시 변경 1)
- AC35, E12: 400px에서 띄어 쓸 곳이 없는 숫자 한 덩어리가 카드 안쪽 폭보다 긴 TVL 값(볼트 `tvl` 1e45). 값이 여러 줄로 줄바꿈되고, 화면 함수가 만든 값 글자가 모두 보이며, 카드 밖 글자·카드 안 가로 스크롤·본문 가로 스크롤이 없다. 개발 담당 AC35 테스트는 값이 공백에서 줄바꿈되면 들어가는 데이터라 `.v`의 `overflow-wrap`을 지워도 통과했다. 이 테스트는 그 경우 실패한다(확인용 임시 변경 2)

이전 차수와 개발 담당 E2E(그대로 통과)
- e2e/dash-001.test.ts: AC17 이동과 탭, Enter, AC24·AC28(400, 767px 1열), AC27(768, 1280px 3열)
- e2e/dash-001-change.test.ts: AC29(긴 금액 줄바꿈), AC35(400px 긴 금액, 라벨 아래로 내려가는 값·배지 줄), AC30(1280→400→1280 창 크기 변경, CSSOM 규칙과 767·768px), AC31(간격 16px), E9(연달아 누르고 돌아오기)
- e2e/dash-001-verify.test.ts: AC1, AC2, AC18, AC20, AC25, EX1~EX5, B12, E6, E7, E9, AC17, B13, R9(320, 2560px), B10, B14
- e2e/dash-001-verify-2.test.ts: E8
- e2e/dash-001-verify-3.test.ts: AC29(768px Grade 배지 줄 줄바꿈), B10(1280px 긴 값), B11·AC24(400px 긴 값)

E2E로 직접 만들지 못한 것
- AC30의 767.5px 소수 폭: Chrome 뷰포트가 정수 px만 받는다. 개발 담당 E2E가 3열 규칙이 `(min-width: 768px)` 미디어 쿼리 하나뿐임을 CSSOM으로 확인하고 767·768px 실제 배치를 본다. 767.5px 실제 배치는 레포에 재실행 근거 없음(AC30 소수 폭).

## 스펙 항목 대조 (이번 보강으로 바뀌거나 더해진 항목)

| 항목 | 검증 테스트 |
|---|---|
| R9(1열과 3열 모두 줄바꿈), AC35 | e2e/dash-001-change.test.ts(라벨 아래로 내려가는 값·배지 줄), e2e/dash-001-verify-4.test.ts(배지끼리 여러 줄, 숫자 한 덩어리 줄바꿈) |
| 그 밖의 항목 | 이전 차수 대조와 같다(제품 코드와 해당 테스트가 바뀌지 않았다) |

이전 차수의 검증 테스트는 새 스펙과 어긋나거나 느슨한 곳이 없어 고치지 않았다. e2e/dash-001-verify-3.test.ts의 "B11 AC24" 테스트는 400px에서 본문 가로 스크롤과 1열만 보며, AC35의 카드 안 줄바꿈은 이번 파일이 본다.

## 결함 목록

없음

## 품질 지적

이전 차수 지적 3건은 제품 코드가 바뀌지 않아 그대로 남아 있다. 새 지적은 없다.

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/lib/dashboard.ts:35, 37, 137, 139 | 계약 밖 입력(유한하지 않은 수, 없는 마켓·담보)을 막는 방어 분기다. 계약 안에서는 실행되지 않는다. 35행 검사는 37행 검사와 결과가 겹친다 |
| 2 | 하 | web/views/dashboard.ts:18-24 | `toneOf`의 TONES 목록과 `if (!found) throw`는 실행되지 않는 분기이고, 'info'는 쓰이지 않는다. `Record<Grade, Tone>` 매핑으로 충분하다 |
| 3 | 하 | web/lib/dashboard.ts:44-48, 81-92 | `dec`의 음수 부호 처리와 `roundFixed`의 음수 처리는 계약 안(0 이상, E11)에서 실행되지 않는다 |

## 테스트 이의 답변

없음 (dev-notes.md "테스트 이의" 없음)

## 추가하거나 고친 테스트 파일

- e2e/dash-001-verify-4.test.ts (새 파일, 2개): AC35·AC8·AC23(400px Grade 배지 줄 줄바꿈), AC35·E12(400px 숫자 한 덩어리 값 줄바꿈)
- 이전 차수 파일(test/dash-001-verify*.test.ts, e2e/dash-001-verify*.test.ts)은 고치지 않았다

## 스펙 질문

이전 차수 질문 정리
- 이전 2(1열에서 카드 폭보다 긴 값·배지 줄의 처리): Q23 답변으로 정해짐(R9, AC35). 옮기지 않는다

1. `oracleDelay`·`oraclePaused` 값을 `true`일 때만 참으로 본다(dev-notes "구현에서 정한 사항"). 계약 안에서는 늘 boolean이라 결과 차이는 없다. 기록만 한다.
2. dev-notes "구현에서 정한 사항"에서 옮김: 금액을 최소 단위 정수로 바꾸는 대신 정확한 십진 값(BigInt × 10^-e)으로 계산한다. 계약 안 입력(debt·sup 6자리, tvl·avail 12자리 이내)에서는 최소 단위 정수 계산과 결과가 같음을 불변식 500개(test/dash-001-verify-3.test.ts)로 확인했다. 계약 밖(초과 자릿수, 음수)에서만 다를 수 있다.
3. dev-notes "구현에서 정한 사항"에서 옮김: 표시 반올림은 정확한 합을 표시 자릿수로 먼저 반올림(절반은 0에서 먼 쪽)한 뒤 `fmt`에 넘긴다. E12의 문장과 같고, AC3·AC7·AC9의 `fmt(합, n)`을 이 뜻으로 읽었다. 기록만 한다.
4. dev-notes "구현에서 정한 사항"에서 옮김: 계약 밖 입력(가리키는 마켓·담보 없음, 유한하지 않은 수)은 예외를 던진다(E5는 처리 규칙을 두지 않음). 기록만 한다.
