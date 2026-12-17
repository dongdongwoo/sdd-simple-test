판정: PASS
회차: 1
차수: 0

# MKT-004 검증 리포트

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 통과(898개, 검증 테스트 6개 포함) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 통과(477개). 테스트 이의 2건의 검증 파일을 고친 뒤 실행 |
| `npx stryker run --mutate web/app.ts:38-39,web/app.ts:794-811,web/app.ts:814-815,web/data/sample.ts:1116-1117,web/lib/gates.ts,web/views/gates.ts,web/views/markets.ts:21-22,web/views/markets.ts:50-51,web/views/markets.ts:54-54,web/views/markets.ts:57-58,web/views/markets.ts:124-127,web/views/markets.ts:132-132` | 아래 |

변이 테스트 대상은 `changed-ranges.sh main`의 출력 그대로다(이 스펙이 바꾼 줄만). 첫 실행은 백그라운드 시간 제한(30분)에 걸려 중단되어 같은 대상으로 한 번 더 돌렸다(완료된 실행은 1회).

## 변이 테스트

변이 점수: 92.12% (전체 457, 잡음 421, 살아남음 36)
살아남은 변이 분류: 가 0건, 나 3건, 다 11건, E2E로 확인 22건, 범위 밖 0건

기준 90 이상이다. 변이 테스트는 단위 테스트(`test/*.test.ts`)만 돌리므로 DOM 연결 코드인 `web/app.ts`의 변이는 단위 테스트가 잡을 수 없다.

### 나 (3건)

| 위치 | 변이 | 이유 |
|---|---|---|
| web/app.ts:799 | `target.tagName === 'A'` → `true` | 행의 다른 칸을 마우스로 눌러도 다시 그린 뒤 Gate 칸 링크에 포커스를 둔다. 마우스 행 클릭 뒤 포커스 위치는 스펙이 정하지 않았다(AC40은 Enter로 링크를 누른 경우만 정함). 스펙 질문 1 |
| web/app.ts:802 | `if (fromLink)` → `if (true)` | 위와 같다 |
| web/app.ts:808 | 조건 전체 → `false` | 게이트 링크가 아닌 모든 요소에서 Enter가 `preventDefault` 뒤 `click()`이 된다. 예: Earn 화면 상태 필터 체크박스(`web/views/earn.ts:74`)에 포커스를 두고 Enter를 누르면 체크가 바뀐다(브라우저 기본 동작은 바뀌지 않음). 체크박스의 Enter 동작은 어느 스펙도 정하지 않았다. 스펙 질문 2 |

### 다 (11건)

| 위치 | 변이 | 어떤 입력에서도 같은 이유 |
|---|---|---|
| web/app.ts:797 | `GATE_UI = 'gate'` → `''` | 같은 상수로 `ui`에 쓰고 읽는다(app.ts:800, 815). 다른 화면 조작 상태 키 중 `''`인 것이 없어 충돌하지 않고, `ui`는 메뉴 · 화면 이동에서 통째로 비워진다 |
| web/app.ts:802 | `?.focus()` → `.focus()` | 선택 id는 방금 그린 링크 · 행의 `data-value`에서 오고, `gatesHtml`은 `gates`의 모든 게이트 행에 `gate-select-<id>` 링크를 그리므로 다시 그린 뒤 그 요소가 항상 있다. null이 될 수 없다 |
| web/app.ts:808 | `(!(a) \|\| b) && c` | 게이트 링크(`a` 요소, href 없음, 동작 gate-select)에서는 원본과 같이 진행한다. 다른 요소는 `c`(동작이 gate-select 아님)가 참이라 원본과 같이 돌아간다. 동작 gate-select가 붙은 것은 Gate 칸 링크와 `tr`뿐이고 `tr`은 포커스를 받지 않아 keydown 대상이 되지 않는다 |
| web/app.ts:808 | `!(a) \|\| b` → `false` | 조건이 `c`만 남는다. gate-select 동작이 붙은 포커스 가능한 요소는 href 없는 `a`뿐이라 결과가 같다 |
| web/app.ts:808 | `!(a) \|\| b` → `!(a) && b` | 위와 같다. 동작 gate-select가 붙은 요소 중 href가 있는 것이 없다 |
| web/app.ts:808 | `hasAttribute('href')` → `hasAttribute('')` | 둘 다 거짓이 된다. 게이트 링크에는 href가 없고(views/gates.ts:85), 다른 요소는 `c`로 돌아간다 |
| web/app.ts:808 | `c` → `false` | href 없는 `a`는 화면 전체에서 Gate 칸 링크뿐이다(`web/views`, `web/app.ts`에 href 없는 `<a `는 views/gates.ts:85 하나). 그래서 동작 이름 확인을 빼도 같은 요소만 진행한다 |
| web/data/sample.ts:1116 | EG-01 `since` → `""` | 줄이 바뀐 것은 쉼표 때문이고, `gates[].since`를 읽는 코드가 없다(`web/lib/vault.ts`의 `since`는 예치자 행, `GateInfo`는 `addr` · `name`만 읽음) |
| web/views/markets.ts:125 | `enter ?? []` → `["Stryker was here"]` | 기본값은 `enter`가 없을 때만 쓰인다. 최상위 목록 누락은 5.1 · Q1의 계약 밖이고 앱(app.ts:815)은 항상 전체 데이터를 넘긴다. 계약 안 입력에서는 도달하지 않는 방어 분기다(품질 지적 2) |
| web/views/markets.ts:125 | `liqs ?? []` → `["Stryker was here"]` | 위와 같다 |
| web/views/markets.ts:125 | `vaults ?? []` → `["Stryker was here"]` | 위와 같다 |

### E2E로 확인 (22건)

| 위치 | 변이 | 잡는 E2E 테스트 |
|---|---|---|
| web/app.ts:798 | 선택 동작 본문 `{}` | e2e/mkt-004.test.ts "AC20 AC37 EX11 EX15", e2e/mkt-004-verify.test.ts "6장 AC20" |
| web/app.ts:799 | `=== 'A'` → `false`, `!==`, `'A'` → `''` (3건) | e2e/mkt-004.test.ts "AC40 B13"(Enter 뒤 포커스가 링크에 남음) |
| web/app.ts:802 | `if (fromLink)` → `false` | e2e/mkt-004.test.ts "AC40 B13" |
| web/app.ts:805 | 이벤트 이름 `''`, 처리 본문 `{}` (2건) | e2e/mkt-004.test.ts "AC40 B13"(Enter로 선택) |
| web/app.ts:806 | 조건 → `true`, `e.key === 'Enter'`, `'Enter'` → `''` (3건) | e2e/mkt-004.test.ts "AC40 B13"(Enter로 선택되지 않음) |
| web/app.ts:806 | 조건 → `false`, 앞 두 항 → `false`, `e.key` 비교 → `false`, `(…) && modal`, `e.key !== 'Enter' && e.defaultPrevented` (5건) | e2e/mkt-004-verify.test.ts "B13 AC40 AC33"(링크에서 Tab이 click + preventDefault로 바뀌어 다음 링크로 가지 못함) |
| web/app.ts:808 | 조건 → `true`, `!` 제거, `c`의 `===`, `'action'` → `''` (4건) | e2e/mkt-004.test.ts "AC40 B13" |
| web/app.ts:814 | `render` → `() => undefined` | e2e/mkt-004.test.ts 전체, e2e/mkt-001.test.ts |
| web/app.ts:815 | 인자 `{}`, `c.tab && …` (2건) | e2e/mkt-004.test.ts "AC19 AC23 AC38 EX1"(`?tab=Gates`로 열면 게이트 카드) |

## E2E 테스트

개발 담당 e2e/mkt-004.test.ts 10개에 더해 e2e/mkt-004-verify.test.ts에 다음 흐름을 더했다.
- B14 AC23 AC25 AC27 AC38: 라이트 · 다크에서 세 게이트를 차례로 골라 목록 카드(제목, 헤더, 칸, 링크, `▸`, 배지, 설명)와 명단 카드(제목, `Sync` 글자, 배지, 설명, 배너, 표, 버튼 옆 이유 글자) 글자의 명도 대비 4.5:1 이상
- B10 B12: 1280px에서 세 게이트 선택마다 `#view` 안 요소가 잘리거나 가로로 넘치지 않고 문서 가로 스크롤과 콘솔 오류가 없다
- AC36: 역할 ops · appr · co에서 세 게이트의 목록 카드와 명단 카드 HTML이 같다
- 6장 AC20: 이미 선택된 행을 다시 누름, 다른 행을 빠르게 두 번 누름 → 선택 유지, 명단 카드 1개
- B13 AC40 AC33 AC34: 키보드만으로 EG-01 링크에서 Tab으로 LG-01 링크로 가 Enter로 고르고, Tab으로 [+ Add liquidator] · [Remove] 2개에 가서 Enter를 눌러도 모달 · 주소 · 명단 카드가 그대로이고 포커스가 남는다

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/views/gates.ts:162 | 청산자 [Remove]만 공통 부품 `button()`을 쓰지 않고 `<button type="button" class="btn sm" …>`를 직접 적었다. 다른 세 버튼은 `button()`을 쓴다 |
| 2 | 하 | web/views/markets.ts:125 | `enter` · `liqs` · `vaults`가 없을 때의 기본 빈 목록은 계약 안 입력(5.1)과 앱 호출에서 실행되지 않는 방어 분기다. Markets 탭만 그리는 기존 테스트의 타입을 받으려는 것이라 동작 문제는 없다 |

## 테스트 이의 답변

dev-notes.md의 테스트 이의 2건은 모두 맞다. 해당 검증 테스트를 고쳤다.

| 테스트 | 판단 | 근거와 수정 |
|---|---|---|
| e2e/mkt-001-verify.test.ts "B13 AC2 AC3 AC4" | 이의가 맞다 | MKT-001 AC3는 "MKT-004 구현 전에는" 빈 자리 문구로 한정했고, MKT-004 R1 · AC1~AC3는 Gates 탭에 목록 카드를 그리게 한다. `#view p.empty`가 `Not built yet.`이라는 단언을 `#view .gate-card` 1개, `#view .mkt-card` 0개로 바꿨다 |
| e2e/fnd-001-verify.test.ts "B13 AC1 AC12 R10 R12" | 이의가 맞다 | MKT-004 AC23 · AC19로 Gates 탭을 처음 열면 EG-01 행에 `aria-selected="true"`가 생긴다. 선택 탭 찾기를 `#view [data-tab][aria-selected="true"]`로 좁혔다(같은 파일의 다른 단언은 그대로) |

## 추가하거나 고친 테스트 파일

- 추가 test/mkt-004-verify.test.ts: 불변식 테스트 6개(씨앗 1~200 고정, 실패하면 씨앗과 입력을 출력)
  - AC6 AC8 AC13~AC16: 명단 행 순서를 섞어도 Members · Pending / Failed · Sync가 같다
  - 용어 "게이트의 명단 행" AC6: 각 명단 행은 정확히 한 게이트에 속하고(gate 없음 · null · 빈 문자열은 EG-01), Members = base + Member 행 수
  - AC7 AC9 6장: 모든 Liquidator 게이트가 같은 Members와 `p / 0`
  - AC8 AC14: Registered 자동 게이트에 pending · failed 행이 있으면 Out of sync, Synced이면 `0 / 0`, Registered가 아니면 `—`
  - AC10 AC11: Active 포지션을 더하면 Used by가 줄지 않고, 볼트를 빼면 늘지 않고, 마켓 순서를 섞어도 같다
  - AC1 AC2 AC14 AC19 AC20 AC22 AC23 AC25 AC28 AC31: 같은 입력은 같은 HTML, 제목 수, 행 수와 순서, `hl-warn` ⇔ Out of sync, 명단 카드 수 ⇔ 선택 게이트 유무, `aria-selected` 1개, 전체 인원 문구 = Members, [Retry sync] `disabled` ⇔ Out of sync 아님, 초기 적재 배너 ⇔ `initial === true`
- 추가 e2e/mkt-004-verify.test.ts: 위 "E2E 테스트"의 5개
- 고침 e2e/mkt-001-verify.test.ts, e2e/fnd-001-verify.test.ts: 테스트 이의 답변대로

## 스펙 질문

1. 행의 다른 칸을 마우스로 눌러 게이트를 고른 뒤 포커스 위치(dev-notes "구현에서 정한 사항"): 구현은 링크를 눌렀을 때만 링크에 포커스를 두고 행 클릭은 포커스를 옮기지 않는다. 다시 그리면서 포커스가 `body`로 간다. AC40은 Enter로 링크를 누른 경우만 정한다. 변이 web/app.ts:799, 802(`true`)가 살아남는다.
2. 화면 전역 Enter 처리의 범위: 게이트 링크 Enter 처리(web/app.ts:805~811)가 다른 요소에 번지지 않아야 하는지 정한 스펙이 없다. 조건을 지우는 변이(web/app.ts:808 → `false`)에서 Earn 상태 필터 체크박스가 Enter로 바뀌지만 이 동작을 정한 스펙이 없어 테스트하지 않았다.
3. Markets ↔ Gates 탭을 오가는 동안 게이트 선택 유지(dev-notes "구현에서 정한 사항"): 스펙은 메뉴 · 새로 고침에서 초기화만 정했다(R9, AC37). 구현은 같은 화면 안 탭 전환 동안 선택을 유지한다.
4. Pending / Failed 칸의 수 표시 형식(dev-notes "구현에서 정한 사항"): Q10의 `fmt(n, 0)` 대상에 이 칸이 없다. 구현은 천 단위 구분 없이 보인다(예: 1000개면 `1000 / 0`).
5. [+ Register gate] · [Retry sync]를 주 버튼, [Remove]를 작은 버튼으로 둔 것(dev-notes "구현에서 정한 사항"): AC32는 [+ Add liquidator]가 주 버튼이 아니라는 것만 정한다.
