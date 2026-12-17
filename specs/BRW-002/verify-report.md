판정: PASS
회차: 1
차수: 0

# BRW-002 검증 리포트

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 580개 통과, 실패 0 (검증 테스트 16개 포함) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 365개 통과, 실패 0 (검증 E2E 11개 포함) |
| `npx stryker run --mutate <아래 대상>` | 2회 실행. 결과는 아래 |

변이 테스트 대상(`.claude/skills/sdd-build/changed-ranges.sh main` 출력 그대로):
`web/app.ts:32-33,web/app.ts:713-726,web/lib/borrow.ts:6-7,web/lib/borrow.ts:21-29,web/lib/borrow.ts:44-45,web/lib/borrow.ts:341-404,web/views/borrow.ts:5-5,web/views/borrow.ts:10-12,web/views/borrow.ts:53-53,web/views/borrow.ts:68-89,web/views/borrow.ts:178-215,web/views/borrow.ts:221-221`

dev-notes.md가 적은 94.30%는 `web/app.ts`를 대상에서 뺀 값이다. 이번 대상에는 `web/app.ts`의 재발송 동작 줄(713~726)이 들어가며, 변이 테스트는 단위 테스트만 돌리므로 이 줄의 변이 12개가 모두 살아남는다(아래 "E2E로 확인", "나").

## 변이 테스트

변이 점수: 87.37% (전체 198, 잡음 173, 살아남음 25)
살아남은 변이 분류: 가 0건, 나 4건, 다 12건, E2E로 확인 9건, 범위 밖 0건

기준 90에 못 미친다. "가"가 0건이라 판정에는 넣지 않는다(릴리스 관문이 다룬다). 1차(개발 담당 테스트만)와 2차(검증 테스트 추가 뒤) 결과가 같다. 검증 테스트가 더한 불변식 테스트는 아래 "다"의 정렬 변이를 잡지 못했고, 그 이유가 "다"의 근거다.

### 나 (스펙이 정하지 않은 동작)

| 위치 | 변이 | 이유 |
|---|---|---|
| web/app.ts:717:7 | 조건 → `false` | 버튼을 누른 순간(모달 열기 전) 다시 판정하지 않고 모달을 연다. 그린 뒤 누르기 전에 데이터가 바뀐 경우에만 달라진다. 스펙은 모달을 연 뒤의 재판정(AC40)만 정한다. 스펙 질문 1 |
| web/app.ts:717:7 | `!p \|\| !canResend` → `!p && !canResend` | 위와 같음(대상이 있으면 조건이 맞지 않아도 모달을 연다). 스펙 질문 1 |
| web/app.ts:717:40 | 블록 → `{}` | 위와 같음(조건이 맞지 않아도 다시 그리지 않고 모달을 연다). 스펙 질문 1 |
| web/lib/borrow.ts:379:7 | `/^Alert \d/` → `/Alert \d/` | "xAlert 1"처럼 "Alert" 앞에 글자가 붙은 알림 종류에서만 달라진다. 이런 `notice.t`를 AC23으로 볼지 AC25로 볼지, 입력 계약 밖인지 스펙이 정하지 않았다. 스펙 질문 2 |

### 다 (어떤 입력에서도 결과가 같은 변이, 또는 실행되지 않는 코드)

| 위치 | 변이 | 이유 |
|---|---|---|
| web/lib/borrow.ts:352:46 | `a.mat > b.mat` → `false` | 비교 함수가 `a.mat > b.mat`일 때 1 대신 0을 돌려준다. V8의 `Array.prototype.sort`(TimSort)는 비교 결과가 0보다 작은지만 보고 0과 양수를 구분하지 않으므로 어떤 입력에서도 순서가 같다. 검증 테스트의 임의 입력 300개 불변식(정렬 · 안정성)도 이 변이를 잡지 못해 경험으로도 확인했다 |
| web/lib/borrow.ts:352:46 | `a.mat > b.mat` → `true` | 같은 만기일에 0 대신 1을 돌려준다. 위와 같은 이유로 0과 1이 같게 다뤄져 순서가 같다 |
| web/lib/borrow.ts:352:46 | `>` → `>=` | 이 자리에 오면 `a.mat < b.mat`가 아니므로 `>=`는 항상 참, 곧 위 `true` 변이와 같다 |
| web/lib/borrow.ts:352:46 | `>` → `<=` | 이 자리에서는 같을 때 1, 클 때 0을 돌려준다. 둘 다 0 이상이라 위와 같은 이유로 순서가 같다 |
| web/lib/borrow.ts:364:7 | 조건 → `false` | 담보나 `a2`가 없을 때의 예외. 5.1 입력 계약(마켓의 `col`에 해당하는 담보가 있고 5장 필드가 빠지지 않음)상 실행되지 않는다. 품질 지적 1 |
| web/lib/borrow.ts:364:7 | `\|\|` → `&&` | 계약 안에서는 `c`가 있어 `!c`가 거짓이므로 원래 조건과 같이 항상 거짓이다 |
| web/lib/borrow.ts:364:13 | `c.a2 === undefined` → `false` | 계약 안에서는 `a2`가 있어 원래도 거짓이다 |
| web/lib/borrow.ts:364:49 | 예외 문구 → 빈 문자열 | 실행되지 않는 예외의 문구다 |
| web/views/borrow.ts:82:67 | `''` → `"Stryker was here!"` | `resendDesc`의 `notice` 없음 분기. `resendDesc`는 `web/app.ts`가 `canResend`(=`notice` 있음)를 확인한 뒤에만 부르므로 실행되지 않는다. 품질 지적 1 |
| web/views/borrow.ts:181:7 | `if (!m)` → `false` | 마켓이 없을 때의 예외. 5.1 입력 계약상 실행되지 않는다. 품질 지적 1 |
| web/views/borrow.ts:181:27 | 예외 문구 → 빈 문자열 | 실행되지 않는 예외의 문구다 |
| web/views/borrow.ts:184:54 | `?? 'neu'` → `?? ""` | `gr`은 `gradeOfPosition`이 돌려주는 4개 Grade 중 하나이고 `GT`는 4개 모두를 가져서 기본값이 쓰이지 않는다 |

### E2E로 확인 (9건)

| 위치 | 변이 | 잡는 E2E 테스트 |
|---|---|---|
| web/app.ts:714:44 | 동작 본문 → `{}` | e2e/brw-002.test.ts "AC21 AC26 AC27 EX10" (모달이 열리지 않음) |
| web/app.ts:715:39 | `find` 콜백 → `() => undefined` | 같은 테스트 (대상을 못 찾아 모달이 열리지 않음) |
| web/app.ts:715:46 | `x.id === id` → `false` | 같은 테스트 (위와 같음) |
| web/app.ts:715:46 | `x.id === id` → `true` | 같은 테스트 (첫 포지션 POS-0091로 모달을 열어 설명이 "… to INV-0201."이 아님, 또는 열리지 않음) |
| web/app.ts:715:46 | `===` → `!==` | 같은 테스트 (다른 포지션으로 모달을 열어 설명이 다름) |
| web/app.ts:717:7 | 조건 → `true` | 같은 테스트 (모달이 열리지 않음) |
| web/app.ts:717:7 | `!p` → `p` | 같은 테스트 (대상이 있으면 모달이 열리지 않음) |
| web/app.ts:717:13 | `!canResend(...)` → `canResend(...)` | 같은 테스트 (조건이 맞으면 모달이 열리지 않음) |
| web/app.ts:721:63 | 확인 콜백 → `{}` | e2e/brw-002.test.ts "AC28~AC33 AC31 AC44 EX17 EX18" (기록 · 토스트가 없음) |

## E2E 테스트

추가한 흐름(`e2e/brw-002-verify.test.ts`, 11개):
1. B13, AC21, AC26, AC28~AC32: 키보드만으로 Tab → POS-0066 [Resend notice] → Enter → Reason code를 화살표로 바꿈 → Memo 입력 → Tab → [Apply now] Enter → 기록 · 토스트 · Sent
2. 6장 "[Apply now]를 연달아 누름": 두 번 눌러도 기록 1건
3. AC17, AC18, AC19, EX6: 만기일 당일 행의 D-day 칸이 bad 색 토큰 · 굵게, Grade Liquidatable. D-3 칸은 강조 없음. Failed 행 칸 배경이 `--bad-bg`
4. B14 라이트 · 다크: Maturity 카드(만기 경과 칸, Failed 행, Liquidatable · Price paused · Price delayed · Market closed 배지, 마우스를 올린 행), 재발송 모달, 토스트의 명도 대비 4.5:1 이상
5. B10: 1280px에서 표 영역 · 문서 가로 넘침 없음, 칸 내용 잘림 없음
6. B11: 400px에서 모달을 열어도 문서 가로 넘침 없음
7. AC4, AC13, AC39, EX15: debt 0 행 표시(0.00, —, 버튼 없음)
8. AC40: 모달을 연 뒤 포지션이 없어지면 아무것도 바꾸지 않고 토스트 "Changed by another action. Try again."
9. AC40, AC24: 모달을 연 뒤 "Liquidatable" 알림 행의 Grade가 내려가면 거절
10. AC30, 6장 상태 유지: 열린 Audit log 패널에 기록이 바로 보임, 다른 메뉴를 다녀와도 Sent 유지, 새로 고침하면 초기값

B12(콘솔 오류)는 위 모든 흐름에서 `errors`가 비어 있음을 확인한다.

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/lib/borrow.ts:364, web/views/borrow.ts:82, web/views/borrow.ts:181 | 입력 계약(5.1)이나 호출 순서상 실행되지 않는 방어 분기(담보 · `a2` 없음 예외, `notice` 없음 설명, 마켓 없음 예외). 변이가 살아남는 원인이다 |
| 2 | 하 | web/views/borrow.ts:184 | Grade 칸 HTML 조립이 BRW-001 `rowHtml`(151행)과 한 줄 그대로 같다. 없애려면 기존 BRW-001 코드를 고쳐야 한다 |
| 3 | 하 | web/lib/borrow.ts:360-371 | `alertLevel`의 앞부분(마켓 · 담보 찾기, 평가액, `debt × 100`)이 `gradeOfPosition`과 같다. 공통 도우미로 묶으려면 기존 BRW-001 함수를 고쳐야 한다 |
| 4 | 하 | web/lib/borrow.ts:349-351 | `maturityPositions`가 포지션마다 `marketOf`를 두 번 부른다 |
| 5 | 하 | web/lib/borrow.ts:402 | 다른 화면은 `web/app.ts`의 `audit()`로 감사 기록을 남기는데 여기는 lib에서 `addAudit`를 직접 부른다. AC33(한 시각을 세 곳에 씀) 때문에 `nowMs`를 넘기려는 것이고, 확인 뒤 `render()`가 패널을 다시 그려 동작 차이는 없다(E2E 10번으로 확인) |

## 테스트 이의 답변

없음

## 추가하거나 고친 테스트 파일

- test/brw-002-verify.test.ts (새 파일, 16개)
  - 불변식(씨앗 고정, 실패 시 입력 출력): 임의 입력 300개에서 대상 선별(완전성 · 정확성, `debt` 무관), 만기일 오름차순 · 안정 정렬, 화면 행 순서와 제목 숫자, 같은 입력 같은 결과, 입력 순서 뒤집기(AC1~AC8). Grade · 알림 단계가 BigInt 정수 기준 계산과 같음(AC17, AC23, AC43, AC45, AC39). 버튼 표시가 AC22~AC25 · AC39 규칙과 같음. Repayment Due가 en-US 소수 둘째 자리 표기와 같음(AC13, 정확히 절반인 고정 입력 포함). `debt`를 늘리면 알림 단계와 Grade가 줄지 않음
  - 부록 A · B 경계: LTV = `a1` → Caution, LTV = LLTV → Liquidatable, `max` 0 → Normal, LLTV 0 → Liquidatable, 평가액 0 행의 "Alert 3" → 버튼 없음, 평가액 0과 만기 경과가 함께 맞음 → Liquidatable
  - AC38 정지 · 지연이 함께면 "Price paused" 하나, AC12 · AC18 today 23:59:59Z의 D-1/D-0/D+1, AC19 강조는 `notice.ok`만으로, 6장 세 번 재발송, R9 · 5장 다른 포지션 · 필드 불변, AC40 실행 시점 값(가격 0이 되어 조건이 생김 / qty가 늘어 조건이 사라짐)
- e2e/brw-002-verify.test.ts (새 파일, 11개, 위 "E2E 테스트" 목록)

## 스펙 질문

1. (dev-notes "구현에서 정한 사항", 변이 web/app.ts:717) [Resend notice]를 누른 순간(모달을 열기 전) 대상이 없거나 표시 조건이 맞지 않으면, 구현은 모달을 열지 않고 토스트 없이 화면만 다시 그린다. 스펙은 모달을 연 뒤의 변화(AC40)만 정한다. 누르는 순간의 판정과 안내(토스트 "Changed by another action. Try again."을 보일지)를 정할 것인가?
2. (dev-notes "구현에서 정한 사항", 변이 web/lib/borrow.ts:379) `notice.t`가 "Alert 2x", "Alert 1.5", "xAlert 1", "Alert 1 "처럼 "Alert n(n은 숫자)"에 딱 맞지 않을 때. 구현은 `/^Alert \d/`에 맞으면 `Number(t.slice(6))`와 비교하므로 "Alert 2x"는 버튼 없음(NaN), "Alert 1 "은 "Alert 1"로 보고, "xAlert 1"은 AC25대로 버튼 있음이다. AC25의 글자("Alert n"도 "Liquidatable"도 아님 → 버튼 있음)대로면 "Alert 2x"에도 버튼이 있어야 한다. spec-review-2 부록 A는 형식이 틀린 `notice.t`를 입력 계약 밖으로 적었지만 5.1에는 `notice.t`의 형식이 없다. `notice.t`의 값 범위("D-n", "Alert n", "Liquidatable")를 5.1 앞단 보장에 넣을 것인가?
