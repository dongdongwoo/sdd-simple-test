판정: PASS
회차: 1
차수: 2

# BRW-002 검증 리포트 (보강 차수 2)

검증 기준: specs/BRW-002/spec.md (AC1~AC49, EX1~EX25, 6장, Q1~Q29 답변), specs/_baseline.md B1~B3, B10~B14.
제품 코드 변경 확인: `git diff --stat 7e2a44c HEAD -- . ':(exclude)specs'`(7e2a44c는 이전 차수 검증 리포트 커밋). 바뀐 제품 코드는 `web/app.ts`뿐이다(`focusAfterResendStale` 추가, AC48). 나머지는 개발 담당 테스트 `test/brw-002-change-2.test.ts`, `e2e/brw-002-change-2.test.ts`다. 이전 차수 검증 테스트(`test/brw-002-verify*.test.ts`, `e2e/brw-002-verify*.test.ts`)는 새 스펙과 어긋나거나 느슨한 것이 없어 그대로 쓴다.

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 594개 통과, 실패 0 (이번 차수 검증 테스트 3개 포함) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 384개 통과, 실패 0 (이번 차수 검증 E2E 5개 포함) |
| `npx stryker run --mutate "web/app.ts:32-33,web/app.ts:713-737,web/lib/borrow.ts:6-7,web/lib/borrow.ts:21-29,web/lib/borrow.ts:44-45,web/lib/borrow.ts:341-404,web/views/borrow.ts:5-5,web/views/borrow.ts:10-12,web/views/borrow.ts:53-53,web/views/borrow.ts:68-89,web/views/borrow.ts:178-215,web/views/borrow.ts:221-221"` | 1회 실행(검증 테스트 추가 전). 아래 |

변이 테스트 대상: 이전 차수 리포트 뒤 제품 코드(`web/app.ts`)가 바뀌었으므로 `bash .claude/skills/sdd-build/changed-ranges.sh main` 출력(이 스펙이 main 대비 바꾼 줄 전체)을 그대로 넣어 전체로 돌렸다.

## 변이 테스트

변이 점수: 84.47% (전체 206, 잡음 174, 살아남음 32)
살아남은 변이 분류: 가 0건, 나 0건, 다 13건, E2E로 확인 19건, 범위 밖 0건

이전 차수(198개, 87.88%)보다 변이가 8개 늘었다. 모두 새 `focusAfterResendStale`(web/app.ts:714-722)의 변이이며, 단위 테스트가 `web/app.ts`(DOM 코드)를 실행하지 않아 살아남는다. 7개는 E2E가 잡고 1개는 "다"다. 기준 90에 못 미친다. "가"가 0건이라 판정에는 넣지 않는다(릴리스 관문이 다룬다). 이번 차수에 더한 검증 단위 테스트는 lib 함수만 부르고 남은 lib · views 변이는 모두 "다"라 변이 테스트를 다시 돌리지 않았다.

### 나 (스펙이 정하지 않은 동작)

없음

### 다 (어떤 입력에서도 결과가 같은 변이, 또는 실행되지 않는 코드)

| 위치 | 변이 | 이유 |
|---|---|---|
| web/app.ts:717:7 | `btn && view.contains(btn)` → `btn \|\| view.contains(btn)` | `btn`이 null이면 `view.contains(null)`이 false라 원래와 같다. `btn`이 있으면 둘 다 참이다. `brw-resend-<id>` id는 `web/views/borrow.ts:190`(Maturity 표 행)에서만 만들어지고 그 표는 `#view` 안에만 그려지므로 "`btn`은 있는데 `#view` 밖" 경우가 생기지 않는다. 품질 지적 6 |
| web/lib/borrow.ts:352:46 | `a.mat > b.mat` → `false` | 비교 함수가 `a.mat > b.mat`일 때 1 대신 0을 돌려준다. Node 22(V8)의 `Array.prototype.sort`(TimSort)는 비교 결과가 0보다 작은지만 보고 0과 양수를 구분하지 않으므로 어떤 입력에서도 순서가 같다 |
| web/lib/borrow.ts:352:46 | `a.mat > b.mat` → `true` | 같은 만기일에 0 대신 1을 돌려준다. 위와 같은 이유로 순서가 같다 |
| web/lib/borrow.ts:352:46 | `>` → `>=` | 이 자리에 오면 `a.mat < b.mat`가 아니므로 `>=`는 항상 참이라 위 `true` 변이와 같다 |
| web/lib/borrow.ts:352:46 | `>` → `<=` | 같을 때 1, 클 때 0을 돌려준다. 둘 다 0 이상이라 위와 같은 이유로 순서가 같다 |
| web/lib/borrow.ts:364:7 | 조건 → `false` | 담보나 `a2`가 없을 때의 예외. 5.1 입력 계약상 실행되지 않는다. 품질 지적 1 |
| web/lib/borrow.ts:364:7 | `\|\|` → `&&` | 계약 안에서는 `c`가 있어 `!c`가 거짓이므로 원래 조건과 같이 항상 거짓이다 |
| web/lib/borrow.ts:364:13 | `c.a2 === undefined` → `false` | 계약 안에서는 `a2`가 있어 원래도 거짓이다 |
| web/lib/borrow.ts:364:49 | 예외 문구 → 빈 문자열 | 실행되지 않는 예외의 문구다 |
| web/views/borrow.ts:82:67 | `''` → `"Stryker was here!"` | `resendDesc`의 `notice` 없음 분기. `web/app.ts`가 `canResend`(`notice`가 있어야 참)를 확인한 뒤에만 부르므로 실행되지 않는다. 품질 지적 1 |
| web/views/borrow.ts:181:7 | `if (!m)` → `false` | 마켓이 없을 때의 예외. 5.1 입력 계약상 실행되지 않는다. 품질 지적 1 |
| web/views/borrow.ts:181:27 | 예외 문구 → 빈 문자열 | 실행되지 않는 예외의 문구다 |
| web/views/borrow.ts:184:54 | `?? 'neu'` → `?? ""` | `gr`은 `gradeOfPosition`이 돌려주는 4개 Grade 중 하나이고 `GT`는 4개 모두를 가져서 기본값이 쓰이지 않는다 |

### E2E로 확인 (19건)

새 `focusAfterResendStale`(AC48, 7건)

| 위치 | 변이 | 잡는 E2E 테스트 |
|---|---|---|
| web/app.ts:714:50 | 함수 본문 → `{}` | e2e/brw-002-change-2.test.ts "AC46 AC48 EX24", e2e/brw-002-verify-change-2.test.ts "verify AC48 ①", "verify AC48 ②" 2개 (포커스가 버튼 · 링크로 가지 않음) |
| web/app.ts:715:19 | `el('view')` → `el('')` | 같은 테스트들 (`el`이 예외를 던져 포커스가 옮겨지지 않고 콘솔 오류) |
| web/app.ts:717:7 | 조건 → `false` | e2e/brw-002-verify-change-2.test.ts "verify AC48 ①" (같은 id 버튼이 있어도 Position 링크로 감). 변이를 작업 폴더 사본에 넣어 이 테스트만 실패하는 것을 확인했다 |
| web/app.ts:717:7 | 조건 → `true` | e2e/brw-002-change-2.test.ts "AC46 AC48 EX24", "verify AC48 ②" (버튼이 없을 때 `null.focus()` 예외, 콘솔 오류 · 링크 포커스 없음) |
| web/app.ts:717:34 | 블록 → `{}` | "verify AC48 ①" (버튼에 포커스를 주지 않고 링크로 감) |
| web/app.ts:721:3 | `?.focus()` → `.focus()` | e2e/brw-002-change-2.test.ts "AC48 EX24", "AC48: 행이 표에서 사라지면 …", "verify AC48 ③" (행이 없을 때 `null.focus()` 예외로 콘솔 오류) |
| web/app.ts:721:35 | 선택자 → 빈 문자열 | "AC46 AC48 EX24", "verify AC48 ②" 2개 (`querySelector('')` 예외, 링크 포커스 없음) |

이전 차수부터 있던 재발송 동작(줄 번호만 10줄 밀림, 12건)

| 위치 | 변이 | 잡는 E2E 테스트 |
|---|---|---|
| web/app.ts:724:44 | 동작 본문 → `{}` | e2e/brw-002.test.ts "AC21 AC26 AC27 EX10" (모달이 열리지 않음) |
| web/app.ts:725:39 | `find` 콜백 → `() => undefined` | 같은 테스트 (대상을 못 찾아 모달이 열리지 않음) |
| web/app.ts:725:46 | `x.id === id` → `false` | 같은 테스트 |
| web/app.ts:725:46 | `x.id === id` → `true` | 같은 테스트 (첫 포지션 POS-0091로 판정해 모달이 열리지 않음) |
| web/app.ts:725:46 | `===` → `!==` | 같은 테스트 (다른 포지션으로 판정) |
| web/app.ts:727:7 | 조건 → `true` | 같은 테스트 (모달이 열리지 않음) |
| web/app.ts:727:7 | `!p` → `p` | 같은 테스트 |
| web/app.ts:727:13 | `!canResend(...)` → `canResend(...)` | 같은 테스트 |
| web/app.ts:727:7 | 조건 → `false` | e2e/brw-002-change.test.ts "AC46 EX23", e2e/brw-002-verify-change.test.ts "verify AC46 …" 4개, e2e/brw-002-change-2.test.ts "AC46 AC48 EX24" (조건이 맞지 않는데 모달이 열림) |
| web/app.ts:727:7 | `\|\|` → `&&` | 같은 테스트들 (대상이 있으면 조건이 맞지 않아도 모달이 열림) |
| web/app.ts:727:40 | 블록 → `{}` | 같은 테스트들 (다시 그리지 않고 모달이 열림, 포커스 처리 없음) |
| web/app.ts:732:63 | 확인 콜백 → `{}` | e2e/brw-002.test.ts "AC28~AC33 AC31 AC44 EX17 EX18" (기록 · 토스트가 없음) |

## E2E 테스트

이번 차수에 추가한 흐름(`e2e/brw-002-verify-change-2.test.ts`, 5개):
1. AC48 ①: 누르는 순간의 판정만 어긋나고(그 순간 `positions.find` 결과를 한 번만 `debt` 0으로 보이게 함) 다시 그린 표에는 같은 id 버튼이 있음 → 키보드 Enter → 모달 · 토스트 없음, 데이터 그대로, 옛 버튼은 사라지고 새 `#brw-resend-POS-0061`에 포커스. 개발 담당은 이 경우를 "화면 조작으로 재현할 수 없다"며 테스트하지 않았고, 이 테스트가 없으면 717행 분기를 지워도 잡는 테스트가 없었다
2. AC48 ② AC20: `notice`가 null이 된 행의 버튼을 마우스로 누름 → 그 행 첫 칸의 Position 링크(글자 "POS-0061")에 포커스, POS-0066 버튼은 그대로, 이어서 Enter → `#/position/POS-0061`
3. AC48 ② AC23 AC24: `notice.t`가 "Liquidatable"(Grade Caution) · "Alert 2x"(NaN)로 바뀐 뒤 키보드로 누름 → Position 링크에 포커스
4. AC48 ③: POS-0061이 Liquidated가 되어 행이 사라짐 → 마우스로 누름 → 포커스가 POS-0066 등 다른 요소로 가지 않고 `body`
5. AC49 AC40 EX25 B13: 키보드로 POS-0066 모달을 연 **뒤** MKT-1120 만기를 2026-11-25(D-day 8)로 바꾸고 Reason "Other", Memo "  Called customer  ", [Apply now] Enter → 토스트 "Notice resent", `notice` t "D-7" · ok true, `notice.at` · 사건 이력 · 감사 기록 시각 같음, 사건 이력 · 감사 기록 사유 "Other · Called customer", 다시 그린 표에 행 없음, 제목 "· 0"

이전 차수 흐름(`e2e/brw-002-verify.test.ts` 11개, `e2e/brw-002-verify-change.test.ts` 6개)은 그대로 쓴다. 모든 흐름에서 B12(콘솔 오류 없음)를 함께 확인한다.

## 결함 목록

없음

## 품질 지적

1~5는 이전 차수에서 옮긴다(해당 코드가 바뀌지 않음). 6은 이번 변경에서 새로 본 것이다.

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/lib/borrow.ts:364, web/views/borrow.ts:82, web/views/borrow.ts:181 | 입력 계약(5.1)이나 호출 순서상 실행되지 않는 방어 분기(담보 · `a2` 없음 예외, `notice` 없음 설명, 마켓 없음 예외). 변이가 살아남는 원인이다 |
| 2 | 하 | web/views/borrow.ts:184 | Grade 칸 HTML 조립이 BRW-001 `rowHtml`(151행)과 한 줄 그대로 같다. 없애려면 기존 BRW-001 코드를 고쳐야 한다 |
| 3 | 하 | web/lib/borrow.ts:360-371 | `alertLevel`의 앞부분(마켓 · 담보 찾기, 평가액, `debt × 100`)이 `gradeOfPosition`과 같다. 공통 도우미로 묶으려면 기존 BRW-001 함수를 고쳐야 한다 |
| 4 | 하 | web/lib/borrow.ts:349-351 | `maturityPositions`가 포지션마다 `marketOf`를 두 번 부른다 |
| 5 | 하 | web/lib/borrow.ts:402 | 다른 화면은 `web/app.ts`의 `audit()`로 감사 기록을 남기는데 여기는 lib에서 `addAudit`를 직접 부른다. AC33 때문이고 동작 차이는 없다 |
| 6 | 하 | web/app.ts:717 | `focusAfterResendStale`의 `view.contains(btn)`는 버튼 id가 `#view` 안에서만 만들어져 항상 참인 방어 조건이다(변이 `&&` → `\|\|`가 살아남음) |

## 테스트 이의 답변

없음 (dev-notes.md "테스트 이의" 없음)

## 추가하거나 고친 테스트 파일

- test/brw-002-verify-change-2.test.ts (새 파일, 3개): AC49 · AC40 불변식(씨앗 20261217 고정 임의 입력 400개: 만기 D-day −5~34, status, debt, notice를 섞어 `applyResend` 반영 여부가 실행 시점 `canResend`와 같고 목록 대상 여부와 무관함, 반영 안 되면 `notice` · 사건 이력 · 감사 기록 그대로, 반영되면 다시 그린 표의 행 유무가 목록 대상 여부와 같음. 실패 시 입력을 출력), AC49 처음부터 목록 밖인 POS-0084(D-22) 재발송 반영, AC49 · AC40 배열에 같은 id가 없으면 반영 없음
- e2e/brw-002-verify-change-2.test.ts (새 파일, 5개, 위 "E2E 테스트" 목록)
- 이전 차수 검증 테스트는 고치지 않았다

## 스펙 질문

이전 차수의 스펙 질문 1(누르는 순간 판정 뒤 포커스)은 Q28 답으로 AC48에 반영되어 옮기지 않는다.

1. (AC47, AC49, 공통 기준 B13) AC47은 모달을 닫은 뒤 포커스를 `brw-resend-<포지션 id>` 버튼으로 돌린다고 하지만, AC49 · EX25처럼 [Apply now] 뒤 다시 그린 표에서 그 행(버튼)이 사라지면 포커스를 어디에 두는지 정하지 않는다. 재현: Maturity 탭에서 `#brw-resend-POS-0061`에 포커스를 두고 Enter로 모달을 연 뒤 `state.data`의 MKT-1120 `mat`을 2026-11-25로 바꾸고 [Apply now]에 포커스를 두고 Enter → `document.activeElement`가 BODY. AC48처럼 버튼 → 행의 Position 링크 → 옮기지 않음 순서를 쓸 것인가, 다른 곳(예: 카드 제목)으로 둘 것인가? 기대 동작이 스펙에 없어 테스트로 남기지 않았다. AC40으로 거절되어 모달이 닫힐 때(토스트 "Changed by another action. Try again.") 버튼이 사라진 경우의 포커스도 스펙이 정하지 않는다.
