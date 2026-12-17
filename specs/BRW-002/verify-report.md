판정: PASS
회차: 1
차수: 1

# BRW-002 검증 리포트 (보강 차수 1)

검증 기준: specs/BRW-002/spec.md (AC1~AC47, EX1~EX23, 6장, Q1~Q27 답변), specs/_baseline.md B1~B3, B10~B14.
제품 코드 변경 확인: `git diff --stat d53e328 HEAD -- . ':(exclude)specs'` 결과 이전 차수 검증 리포트 커밋(d53e328) 뒤로 바뀐 것은 `test/brw-002-change.test.ts`, `e2e/brw-002-change.test.ts` 두 테스트 파일뿐이다. `web/` 소스는 그대로다. 스펙 변경(Q25~Q27, AC23 · AC25 수정, AC46 · AC47 · EX22 · EX23 추가)은 모두 "현재 구현대로"이므로 기존 구현이 새 스펙을 만족하는지 테스트로 확인했다.

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 590개 통과, 실패 0 (검증 테스트 22개 = 기존 16 + 새 파일 6) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 375개 통과, 실패 0 (검증 E2E 17개 = 기존 11 + 새 파일 6) |
| `npx stryker run --mutate web/app.ts:714-721,web/lib/borrow.ts:352-352,web/lib/borrow.ts:364-364,web/lib/borrow.ts:379-379,web/views/borrow.ts:82-82,web/views/borrow.ts:181-181,web/views/borrow.ts:184-184` | 1회 실행. 아래 |

변이 테스트 대상: 보강 차수 1의 1회차이고 이전 리포트 커밋 뒤 제품 코드가 바뀌지 않았으므로 전체로 돌리지 않고, 이전 차수에서 살아남은 변이가 있는 줄만 대상으로 했다(위 명령의 목록). 이 범위의 변이 28개 중 살아남은 것은 22개다. `web/app.ts:714:44`(동작 본문 → `{}`)와 `web/app.ts:721:63`(확인 콜백 → `{}`) 두 변이는 줄 범위를 넘어 끝나서 이번 실행 대상에 들지 않았다. 코드가 그대로이므로 이전 결과(살아남음, E2E로 확인)를 그대로 옮긴다.

## 변이 테스트

변이 점수: 87.88% (전체 198, 잡음 174, 살아남음 24)
살아남은 변이 분류: 가 0건, 나 0건, 다 12건, E2E로 확인 12건, 범위 밖 0건

이전 차수 전체 결과(198개 중 173개 잡음, 87.37%)에서 이번 실행으로 새로 잡힌 1개를 더했다.
- 새로 잡힘: `web/lib/borrow.ts:379:7` `/^Alert \d/` → `/Alert \d/`. 이전 차수에서는 스펙이 정하지 않은 동작("나")이었으나 AC25 · EX22("xAlert 1" → 버튼 있음)로 정해졌고, `test/brw-002-change.test.ts` "AC23 AC25 EX22"와 `test/brw-002-verify-change.test.ts`가 잡는다.
- 분류 변경: `web/app.ts:717`의 이전 "나" 3건은 AC46으로 스펙이 정한 동작이 되었다. 화면 이벤트 코드라 단위 테스트로는 닿지 않고 E2E가 잡으므로 "E2E로 확인"으로 옮겼다(아래 표).

기준 90에 못 미친다. "가"가 0건이라 판정에는 넣지 않는다(릴리스 관문이 다룬다).

### 나 (스펙이 정하지 않은 동작)

없음

### 다 (어떤 입력에서도 결과가 같은 변이, 또는 실행되지 않는 코드)

| 위치 | 변이 | 이유 |
|---|---|---|
| web/lib/borrow.ts:352:46 | `a.mat > b.mat` → `false` | 비교 함수가 `a.mat > b.mat`일 때 1 대신 0을 돌려준다. Node 22(V8)의 `Array.prototype.sort`(TimSort)는 비교 결과가 0보다 작은지만 보고 0과 양수를 구분하지 않으므로 어떤 입력에서도 순서가 같다. 검증 테스트의 임의 입력 300개 불변식(정렬 · 안정성)도 잡지 못했다 |
| web/lib/borrow.ts:352:46 | `a.mat > b.mat` → `true` | 같은 만기일에 0 대신 1을 돌려준다. 위와 같은 이유로 0과 1이 같게 다뤄져 순서가 같다 |
| web/lib/borrow.ts:352:46 | `>` → `>=` | 이 자리에 오면 `a.mat < b.mat`가 아니므로 `>=`는 항상 참이라 위 `true` 변이와 같다 |
| web/lib/borrow.ts:352:46 | `>` → `<=` | 이 자리에서는 같을 때 1, 클 때 0을 돌려준다. 둘 다 0 이상이라 위와 같은 이유로 순서가 같다 |
| web/lib/borrow.ts:364:7 | 조건 → `false` | 담보나 `a2`가 없을 때의 예외. 5.1 입력 계약(마켓의 `col`에 해당하는 담보가 있고 5장 필드가 빠지지 않음)상 실행되지 않는다. 품질 지적 1 |
| web/lib/borrow.ts:364:7 | `\|\|` → `&&` | 계약 안에서는 `c`가 있어 `!c`가 거짓이므로 원래 조건과 같이 항상 거짓이다 |
| web/lib/borrow.ts:364:13 | `c.a2 === undefined` → `false` | 계약 안에서는 `a2`가 있어 원래도 거짓이다 |
| web/lib/borrow.ts:364:49 | 예외 문구 → 빈 문자열 | 실행되지 않는 예외의 문구다 |
| web/views/borrow.ts:82:67 | `''` → `"Stryker was here!"` | `resendDesc`의 `notice` 없음 분기. `resendDesc`는 `web/app.ts`가 `canResend`(`notice`가 있어야 참)를 확인한 뒤에만 부르므로 실행되지 않는다. 품질 지적 1 |
| web/views/borrow.ts:181:7 | `if (!m)` → `false` | 마켓이 없을 때의 예외. 5.1 입력 계약상 실행되지 않는다. 품질 지적 1 |
| web/views/borrow.ts:181:27 | 예외 문구 → 빈 문자열 | 실행되지 않는 예외의 문구다 |
| web/views/borrow.ts:184:54 | `?? 'neu'` → `?? ""` | `gr`은 `gradeOfPosition`이 돌려주는 4개 Grade 중 하나이고 `GT`는 4개 모두를 가져서 기본값이 쓰이지 않는다 |

### E2E로 확인 (12건)

| 위치 | 변이 | 잡는 E2E 테스트 |
|---|---|---|
| web/app.ts:714:44 | 동작 본문 → `{}` (이전 결과를 옮김) | e2e/brw-002.test.ts "AC21 AC26 AC27 EX10" (모달이 열리지 않음) |
| web/app.ts:715:39 | `find` 콜백 → `() => undefined` | 같은 테스트 (대상을 못 찾아 모달이 열리지 않음) |
| web/app.ts:715:46 | `x.id === id` → `false` | 같은 테스트 (위와 같음) |
| web/app.ts:715:46 | `x.id === id` → `true` | 같은 테스트 (첫 포지션 POS-0091로 판정해 모달이 열리지 않거나 설명이 다름) |
| web/app.ts:715:46 | `===` → `!==` | 같은 테스트 (다른 포지션으로 모달을 열어 설명이 다름) |
| web/app.ts:717:7 | 조건 → `true` | 같은 테스트 (모달이 열리지 않음) |
| web/app.ts:717:7 | `!p` → `p` | 같은 테스트 (대상이 있으면 모달이 열리지 않음) |
| web/app.ts:717:13 | `!canResend(...)` → `canResend(...)` | 같은 테스트 (조건이 맞으면 모달이 열리지 않음) |
| web/app.ts:717:7 | 조건 → `false` (이전 "나", AC46으로 정해짐) | e2e/brw-002-change.test.ts "AC46 EX23", e2e/brw-002-verify-change.test.ts "verify AC46 …" 4개 (조건이 맞지 않는데 모달이 열림) |
| web/app.ts:717:7 | `!p \|\| !canResend` → `!p && !canResend` (이전 "나") | 같은 테스트들 (대상이 있으면 조건이 맞지 않아도 모달이 열림) |
| web/app.ts:717:40 | 블록 → `{}` (이전 "나") | 같은 테스트들 (다시 그리지 않고 모달이 열림) |
| web/app.ts:721:63 | 확인 콜백 → `{}` (이전 결과를 옮김) | e2e/brw-002.test.ts "AC28~AC33 AC31 AC44 EX17 EX18" (기록 · 토스트가 없음) |

## E2E 테스트

이번 차수에 추가한 흐름(`e2e/brw-002-verify-change.test.ts`, 6개):
1. AC46: 표를 그린 뒤 POS-0061이 Repaid가 됨 → 버튼 클릭 → 모달 · 토스트 없음, 데이터 전체 그대로, 다시 그린 목록에서 행이 빠지고 제목 "· 1", 주소 그대로
2. AC46 AC22: 그린 뒤 `notice`가 null → 클릭 → 모달 없음, Last Notice "—", 동작 열 빔
3. AC46 AC24: 그린 뒤 Caution 행의 `notice.t`가 "Liquidatable" → 클릭 → 모달 없음, 버튼 사라짐
4. AC46 AC23 EX22: 그린 뒤 `notice.t`가 "Alert 2x"(NaN) → 클릭 → 모달 없음, 버튼 사라짐
5. AC46 AC25 AC27: 그린 뒤 `notice.t`가 "xAlert 1"로 바뀌어도 조건이 맞음 → 포커스 + Enter → 모달이 열리고 설명 "Resend the last notice (xAlert 1) to INV-0150."
6. AC47 AC32: [Apply now] 뒤 표를 다시 그려 버튼이 새 요소로 바뀌어도 포커스가 `brw-resend-POS-0066`으로 돌아옴

이전 차수 흐름(`e2e/brw-002-verify.test.ts`, 11개)은 그대로 쓴다: B13 키보드만으로 재발송, 6장 연달아 누름, AC17 · AC18 · AC19 · EX6 강조 스타일, B14 라이트 · 다크 대비, B10 1280px, B11 400px, AC4 · AC13 · AC39 · EX15 debt 0 행, AC40 대상 삭제, AC40 · AC24 Grade 하락, AC30 · 6장 상태 유지. 모든 흐름에서 B12(콘솔 오류 없음)를 함께 확인한다. 새 스펙과 어긋나는 것은 없었다.

## 결함 목록

없음

## 품질 지적

제품 코드가 이전 차수 검증 뒤 바뀌지 않아 이전 지적을 그대로 옮긴다.

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/lib/borrow.ts:364, web/views/borrow.ts:82, web/views/borrow.ts:181 | 입력 계약(5.1)이나 호출 순서상 실행되지 않는 방어 분기(담보 · `a2` 없음 예외, `notice` 없음 설명, 마켓 없음 예외). 변이가 살아남는 원인이다 |
| 2 | 하 | web/views/borrow.ts:184 | Grade 칸 HTML 조립이 BRW-001 `rowHtml`(151행)과 한 줄 그대로 같다. 없애려면 기존 BRW-001 코드를 고쳐야 한다 |
| 3 | 하 | web/lib/borrow.ts:360-371 | `alertLevel`의 앞부분(마켓 · 담보 찾기, 평가액, `debt × 100`)이 `gradeOfPosition`과 같다. 공통 도우미로 묶으려면 기존 BRW-001 함수를 고쳐야 한다 |
| 4 | 하 | web/lib/borrow.ts:349-351 | `maturityPositions`가 포지션마다 `marketOf`를 두 번 부른다 |
| 5 | 하 | web/lib/borrow.ts:402 | 다른 화면은 `web/app.ts`의 `audit()`로 감사 기록을 남기는데 여기는 lib에서 `addAudit`를 직접 부른다. AC33(한 시각을 세 곳에 씀) 때문이고 동작 차이는 없다 |

## 테스트 이의 답변

없음 (dev-notes.md "테스트 이의" 없음)

## 추가하거나 고친 테스트 파일

- test/brw-002-verify.test.ts (고침): 새 스펙보다 느슨했던 불변식 "verify AC22 AC23 AC24 AC25 AC39 AC47 R7 EX22"의 기준 판정을 `/^Alert \d+$/`에서 새 AC23 규칙(`/^Alert \d/`에 맞으면 `Number(t.slice(6))`, NaN이면 버튼 없음)으로 바꿨다. 임의 `notice.t` 목록에 "Alert 2x", "Alert 1.5", "Alert 1 ", "xAlert 1", "Alert 0", "Alert 1e0", "Alert 0x2", "Alert x", "Liquidatable ", "alert 1"을 더했다. 보이는 버튼의 id가 `brw-resend-<id>`이고 화면 안에서 겹치지 않는지(AC47)도 검사한다
- test/brw-002-verify-change.test.ts (새 파일, 6개): AC23 `Number()` 해석 고정 입력("Alert 1e0", "Alert 0x2", "Alert 1.0", "Alert 2\t", "Alert 0", "Alert 0.5", "Alert 9"), AC23 · AC45 평가액 0에서 NaN이면 버튼 없음, AC24 · AC25 "Liquidatable"과 정확히 같지 않은 글자는 버튼 있음, AC39 debt 0이면 형식과 관계없이 버튼 없음, AC40 실행 시점 재판정도 새 규칙("Alert 2x" 거절 · 데이터 불변, "xAlert 1" 반영), AC47 예시 밖 id
- e2e/brw-002-verify-change.test.ts (새 파일, 6개, 위 "E2E 테스트" 목록)

## 스펙 질문

이전 차수의 스펙 질문 1(누르는 순간 판정)과 2(`notice.t` 형식)는 Q25 · Q26 답으로 AC46, AC23 · AC25에 반영되어 옮기지 않는다.

1. (AC46, 공통 기준 B13) 누르는 순간 조건이 맞지 않아 화면을 다시 그리면 키보드로 누른 버튼이 사라지거나 새 요소로 바뀌어 포커스가 문서 본문(`body`)으로 떨어진다(재현: Maturity 탭을 연 뒤 POS-0061 `debt`를 0으로 바꾸고 `#brw-resend-POS-0061`에 포커스를 둔 채 Enter → `document.activeElement`가 BODY. 기대 동작이 스펙에 없어 테스트로 남기지 않았다). 스펙은 이때의 포커스 위치를 정하지 않는다. 버튼이 남아 있으면 같은 id 버튼으로, 사라졌으면 어디로(예: 그 행의 Position 링크) 돌릴지 정할 것인가?
