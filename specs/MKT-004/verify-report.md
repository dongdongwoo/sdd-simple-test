판정: PASS
회차: 1
차수: 1

# MKT-004 검증 리포트 (보강 차수 1)

## 회차 이력

- 차수 0, 1회차: PASS, 결함 0건 (품질 지적 하 2건, 스펙 질문 5건 → Q18~Q22로 답이 달림)

## 확인한 범위

- `git diff --stat 3ccbc07 HEAD -- . ':(exclude)specs'`: 이전 차수 리포트 커밋 뒤 바뀐 파일은 `test/mkt-004-change.test.ts`, `e2e/mkt-004-change.test.ts`뿐이다. 제품 코드는 바뀌지 않았다(dev-notes 주장과 같음).
- 새로 정해진 항목: AC8 · AC9(천 단위 구분 없음, Q21), EX22, AC35 근거 확정(Q23), AC41(Q18), AC42(Q19), AC43 · R9 탭 전환(Q20), AC44(Q22), 6장 새 행 5개.
- 이전 차수 검증 테스트(`test/mkt-004-verify.test.ts`, `e2e/mkt-004-verify.test.ts`)를 새 스펙과 대조했다. Pending / Failed에 `fmt`을 기대하는 단언이 없고(검사는 `0 / 0` 비교뿐), 마우스 행 클릭 뒤 포커스를 링크로 기대하는 단언도 없어 새 스펙과 어긋나거나 느슨한 것이 없다. 고치지 않았다.

| 스펙 항목 | 검증하는 테스트 | 확인 |
|---|---|---|
| AC8, 6장 "1,000 이상" | test/mkt-004-change.test.ts "AC8", test/mkt-004-verify-2.test.ts 불변식 | 1000 / 1234, 임의 입력에서 스펙 정의로 센 값과 같음 |
| AC9, EX22 | test/mkt-004-change.test.ts "AC9 EX22", test/mkt-004-verify-2.test.ts "EX22 AC9 6장"(둘째 Liquidator 게이트 포함) | `1000 / 0`, `1,000` 없음 |
| AC35 | test/mkt-004-change.test.ts "AC35(Q23 확정)", 기존 AC35 테스트 | id 이름, 겹침 없음 |
| AC41 | e2e/mkt-004-change.test.ts "AC41" 2개 | 링크 클릭 뒤 포커스 링크, 다른 칸 클릭 뒤 `BODY` |
| AC42, 6장 | e2e/mkt-004-change.test.ts "AC42" 2개 | Gates 탭 버튼 · 탭 · 다른 화면 체크박스 · 메뉴 링크에서 `defaultPrevented` 거짓, 선택 그대로. 링크만 참 |
| AC43, R9, 6장 | e2e/mkt-004-change.test.ts "AC43" | 마우스 · 키보드 탭 전환 동안 VG-01 유지, 메뉴 · 다른 화면 뒤 EG-01 |
| AC44 | test/mkt-004-change.test.ts "AC44" | class 집합을 정확히 비교(비활성 Retry sync 포함) |

AC41 · AC42의 E2E가 실제로 동작을 잡는지 작업 폴더 안 임시 사본(`web/app-mut-tmp.ts`, 확인 뒤 지우고 원본으로 다시 빌드)에 이전 차수의 "나" 변이 3건을 넣어 `e2e/mkt-004-change.test.ts`를 돌렸다. 3건 모두 실패로 잡혔다(아래 "E2E로 확인").

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 통과(904개, 새 검증 테스트 2개 포함) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 통과(482개 중 482개) |
| `npx stryker run --mutate web/app.ts:797-815,web/views/markets.ts:125-125,web/data/sample.ts:1116-1116` | 전체 43, 잡음 6, 살아남음 37. 이전 차수에 살아남은 변이가 있는 줄만 대상으로 했다 |

## 변이 테스트

보강 차수 1이고 이전 차수 리포트(3ccbc07) 뒤 제품 코드가 바뀌지 않아 전체를 다시 돌리지 않았다. 이전 차수에서 살아남은 변이가 있는 줄만 다시 돌렸다. 새 단위 테스트가 새로 잡은 변이는 없다(살아남은 변이는 모두 DOM 연결 코드 `web/app.ts`와 실행되지 않는 방어 분기다). 그래서 점수는 이전 전체 결과 그대로다.

변이 점수: 92.12% (전체 457, 잡음 421, 살아남음 36)
살아남은 변이 분류: 가 0건, 나 0건, 다 11건, E2E로 확인 25건, 범위 밖 1건

- 범위 밖 1건: 이번 대상 범위 797-815에 들어간 web/app.ts:812 `registerView('markets'` → `""`. 이 스펙이 바꾸지 않은 줄이라 분류하지 않는다(이전 전체 실행 457개에는 없음).
- 기준 90 이상이다.

### 나 (0건)

이전 차수의 "나" 3건(web/app.ts:799 `target.tagName === 'A'` → `true`, web/app.ts:802 `if (fromLink)` → `if (true)`, web/app.ts:808 조건 전체 → `false`)은 Q18 · Q19 답으로 AC41 · AC42가 정해져 "E2E로 확인"으로 옮겼다.

### 다 (11건)

이전 차수 분류를 그대로 옮긴다. 제품 코드가 바뀌지 않아 이유도 그대로다.

| 위치 | 변이 | 어떤 입력에서도 같은 이유 |
|---|---|---|
| web/app.ts:797 | `GATE_UI = 'gate'` → `''` | 같은 상수로 `ui`에 쓰고 읽는다(app.ts:800, 815). 다른 화면 조작 상태 키 중 `''`인 것이 없어 충돌하지 않고, `ui`는 메뉴 · 화면 이동에서 통째로 비워진다 |
| web/app.ts:802 | `?.focus()` → `.focus()` | 선택 id는 방금 그린 링크 · 행의 `data-value`에서 오고, `gatesHtml`은 모든 게이트 행에 `gate-select-<id>` 링크를 그리므로 다시 그린 뒤 그 요소가 항상 있다 |
| web/app.ts:808 | `(!(a) \|\| b) && c` | 게이트 링크에서는 원본과 같이 진행한다. 다른 요소는 `c`(동작이 gate-select 아님)가 참이라 돌아간다. gate-select 동작이 붙은 것은 Gate 칸 링크와 `tr`뿐이고 `tr`은 포커스를 받지 않는다 |
| web/app.ts:808 | `!(a) \|\| b` → `false` | 조건이 `c`만 남는다. gate-select 동작이 붙은 포커스 가능한 요소는 href 없는 `a`뿐이다 |
| web/app.ts:808 | `!(a) \|\| b` → `!(a) && b` | 위와 같다. gate-select 동작이 붙은 요소 중 href가 있는 것이 없다 |
| web/app.ts:808 | `hasAttribute('href')` → `hasAttribute('')` | 둘 다 거짓이다. 게이트 링크에는 href가 없고(views/gates.ts:85), 다른 요소는 `c`로 돌아간다 |
| web/app.ts:808 | `c` → `false` | href 없는 `a`는 화면 전체에서 Gate 칸 링크뿐이라 동작 이름 확인을 빼도 같은 요소만 진행한다 |
| web/data/sample.ts:1116 | EG-01 `since` → `""` | 줄이 바뀐 것은 쉼표 때문이고 `gates[].since`를 읽는 코드가 없다 |
| web/views/markets.ts:125 | `enter ?? []` → `["Stryker was here"]` | `enter`가 없을 때만 쓰인다. 최상위 목록 누락은 5.1 · Q1 계약 밖이고 앱은 항상 전체 데이터를 넘긴다(품질 지적 2) |
| web/views/markets.ts:125 | `liqs ?? []` → `["Stryker was here"]` | 위와 같다 |
| web/views/markets.ts:125 | `vaults ?? []` → `["Stryker was here"]` | 위와 같다 |

### E2E로 확인 (25건)

| 위치 | 변이 | 잡는 E2E 테스트 |
|---|---|---|
| web/app.ts:799 | `=== 'A'` → `true` | e2e/mkt-004-change.test.ts "AC41: 마우스로 행의 링크가 아닌 칸을 누르면 …"(임시 사본으로 실패 확인) |
| web/app.ts:802 | `if (fromLink)` → `true` | 같은 테스트(임시 사본으로 실패 확인) |
| web/app.ts:808 | 조건 전체 → `false` | e2e/mkt-004-change.test.ts "AC42" 2개(임시 사본으로 실패 확인) |
| web/app.ts:798 | 선택 동작 본문 `{}` | e2e/mkt-004.test.ts "AC20 AC37 EX11 EX15", e2e/mkt-004-verify.test.ts "6장 AC20" |
| web/app.ts:799 | `=== 'A'` → `false`, `!==`, `'A'` → `''` (3건) | e2e/mkt-004.test.ts "AC40 B13", e2e/mkt-004-change.test.ts "AC41: 마우스로 Gate 칸 링크를 누르면 …" |
| web/app.ts:802 | `if (fromLink)` → `false` | e2e/mkt-004.test.ts "AC40 B13" |
| web/app.ts:805 | 이벤트 이름 `''`, 처리 본문 `{}` (2건) | e2e/mkt-004.test.ts "AC40 B13" |
| web/app.ts:806 | 조건 → `true`, `e.key === 'Enter'`, `'Enter'` → `''` (3건) | e2e/mkt-004.test.ts "AC40 B13" |
| web/app.ts:806 | 조건 → `false`, 앞 두 항 → `false`, `e.key` 비교 → `false`, `(…) && modal`, `e.key !== 'Enter' && e.defaultPrevented` (5건) | e2e/mkt-004-verify.test.ts "B13 AC40 AC33", e2e/mkt-004-change.test.ts "AC42" |
| web/app.ts:808 | 조건 → `true`, `!` 제거, `c`의 `===`, `'action'` → `''` (4건) | e2e/mkt-004.test.ts "AC40 B13" |
| web/app.ts:814 | `render` → `() => undefined` | e2e/mkt-004.test.ts 전체 |
| web/app.ts:815 | 인자 `{}`, `c.tab && …` (2건) | e2e/mkt-004.test.ts "AC19 AC23 AC38 EX1" |

## E2E 테스트

이번 차수에 새 E2E 파일을 더하지 않았다. 새 스펙 항목의 사용자 흐름(AC41 마우스 링크 · 다른 칸 클릭, AC42 다른 요소 Enter, AC43 탭 전환)은 개발 담당의 e2e/mkt-004-change.test.ts가 실제 브라우저로 검사하고, 그 검사가 해당 동작을 바꾸는 변이를 잡는 것을 임시 사본으로 확인했다. 이전 차수에 더한 e2e/mkt-004-verify.test.ts 5개는 그대로 통과한다.

## 결함 목록

없음

## 품질 지적

이전 차수 지적을 그대로 둔다(제품 코드 변경 없음).

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/views/gates.ts:162 | 청산자 [Remove]만 공통 부품 `button()`을 쓰지 않고 `<button type="button" class="btn sm" …>`를 직접 적었다 |
| 2 | 하 | web/views/markets.ts:125 | `enter` · `liqs` · `vaults`가 없을 때의 기본 빈 목록은 계약 안 입력(5.1)과 앱 호출에서 실행되지 않는 방어 분기다 |

## 테스트 이의 답변

없음(dev-notes의 스펙 변경 회차 이의 없음. 최초 개발 회차 2건은 이전 차수에 답했고 지금 통과한다)

## 추가하거나 고친 테스트 파일

- 추가 test/mkt-004-verify-2.test.ts
  - 불변식 AC8 AC9 Q21: 씨앗 1~60, 명단 행 · 요청 최대 2만 개(1,000 이상 경우를 실제로 검사하는지 셈). 모든 게이트(둘째 Liquidator 게이트 LG-02 추가)의 Pending / Failed가 스펙 정의(명단 행 소속 규칙, 대소문자 무시, `liq_` 접두 · In Review, `payload.gate` 무관)로 센 `<p> / <f>`와 같고, 목록 표 5번째 칸에도 쉼표 없이 같은 글자가 보인다
  - EX22 AC9 6장: `liq_add` 검토 중 요청 1,000개면 LG-01과 LG-02가 모두 `1000 / 0`

## 스펙 질문

없음

이전 차수 스펙 질문 5건은 모두 spec.md에 답이 적혀 옮기지 않는다: 1 → Q18(AC41), 2 → Q19(AC42), 3 → Q20(AC43), 4 → Q21(AC8 · AC9), 5 → Q22(AC44).
