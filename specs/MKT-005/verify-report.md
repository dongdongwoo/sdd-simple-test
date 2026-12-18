판정: PASS
회차: 1
차수: 1

# MKT-005 검증 리포트 (보강 차수 1)

보강 차수 1은 스펙 보강(Q20~Q25 "현재 구현대로")에 따른 재개발이다. 이전 차수 리포트 커밋(c7a696f) 뒤 `git diff --stat c7a696f HEAD`로 보면 제품 코드(`web/`)는 바뀌지 않았고 테스트(`test/mkt-005-change.test.ts`, `e2e/mkt-005-change.test.ts`)만 늘었다. 그래서 새 스펙 전체를 다시 대조하되, 변이 테스트는 이전 차수의 살아남은 변이가 있는 줄만 다시 돌렸다.

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 통과 (1306개, 이번에 더한 검증 불변식 1개 포함) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 통과 (650개. 개발 담당의 `e2e/mkt-005-change.test.ts` 7개, 이전 차수 검증 E2E 포함) |
| `npx stryker run --mutate web/lib/gateActions.ts:114-114,web/lib/gateActions.ts:206-206,web/views/gateActions.ts:55-55` | 21개 중 18개 잡음, 3개 살아남음. 이전 차수에 살아남은 `gateActions.ts:206`(`liqGate(x) === target.gate` → `true`)이 이제 잡힌다(`test/mkt-005-change.test.ts` "AC40 EX25 (Q20)", "AC40 (Q20)"). 살아남은 3개는 이전 차수의 "다"와 같다 |
| 작업 폴더 안 임시 사본에서 `web/app.ts` 변이 6건을 하나씩 넣고 빌드한 뒤 `e2e/mkt-005-change.test.ts` 실행 | 6건 모두 실패로 잡힘(아래). 사본은 지웠다 |

변이 대상: `web/app.ts`의 이전 차수 살아남은 변이는 단위 테스트를 돌리는 변이 명령으로는 다시 돌려도 결과가 같으므로 넣지 않았다. 이전 차수에 "나"였던 `web/app.ts` 1081 · 1100 · 1153행 6건은 Q22 · Q23 답으로 AC46 · AC47에 정해져, 임시 사본에서 E2E로 잡히는지 직접 확인했다.

## 변이 테스트

변이 점수: 61.30% (전체 323, 잡음 198, 살아남음 125)
살아남은 변이 분류: 가 0건, 나 0건, 다 37건, E2E로 확인 88건, 범위 밖 0건

점수는 이전 차수 전체 실행(323개 중 197개)에서 이번에 새로 잡힌 1개(`web/lib/gateActions.ts:206`)를 더한 값이다. CLAUDE.md 기준 90에 못 미친다. 살아남은 125개 중 122개가 `web/app.ts`(DOM 이벤트 연결)이고 변이 명령이 단위 테스트만 돌리기 때문이다. "가"가 0건이라 판정에는 넣지 않았다(릴리스 관문 대상).

### 이전 차수 "나" 7건의 처리

| 파일 위치 | 변이 | 이번 처리 |
|---|---|---|
| web/lib/gateActions.ts:206 | `liqGate(x) === target.gate` → `true` | Q20으로 AC40에 정해졌다. 단위 테스트가 잡는다(잡음으로 셈). 검증 불변식 "AC40 AC45 EX25 EX26 불변식(Q20, Q21)"도 이 변이에서 실패하는 것을 확인했다 |
| web/app.ts:1081 | 조건 → `true` | AC46(Q22). E2E "AC46 EX27 (Q22)", "AC46 (Q22)"가 잡는다(E2E로 확인) |
| web/app.ts:1081 | `&&` → `\|\|` | 위와 같다 |
| web/app.ts:1081 | `!again.disabled` → `again.disabled` | 위와 같다 |
| web/app.ts:1100 | `{ fallback: … }` → `{}` | AC47(Q23). E2E "AC47 EX28 (Q23)"가 잡는다(E2E로 확인) |
| web/app.ts:1100 | fallback 함수 → `() => undefined` | 위와 같다 |
| web/app.ts:1153 | `closeModalInternal(true)` → `false` | AC47(Q23). E2E "AC47 EX28 (Q23)", "AC47 AC40 (Q23, Q20)"가 잡는다(E2E로 확인) |

### 나 (0건)

없음

### 다 (37건)

이전 차수와 같다. 제품 코드가 바뀌지 않아 이유도 그대로다.

| 파일 위치 | 변이 | 어떤 입력에서도 결과가 같은 이유 |
|---|---|---|
| web/lib/gateActions.ts:114 | 새 Tx의 `st: 'Submitted'` → `""` | 같은 함수 안에서 돌려주기 전에 `tx.st = 'Confirmed'`로 덮어쓴다. 중간 값을 읽는 코드가 없다 |
| web/views/gateActions.ts:55 | `if (!it)` → `if (false)` | `it`가 없으면 다음 줄 `it.n`에서 예외가 나므로 어느 쪽이든 예외로 끝난다. 화면에서는 순번 0 또는 `findIndex` 결과로만 불러 `it`가 늘 있다 |
| web/views/gateActions.ts:55 | 예외 문구 → `` ` ` `` | 위와 같다. 문구는 어디에도 보이지 않는다 |
| web/app.ts:1075 | `!g \|\| !isAutoGate(g)` → `false` | [Retry sync] 버튼은 MKT-004가 Enter · Vault 카드에만 그리므로 누를 때 `g`는 늘 있는 자동 게이트다 |
| web/app.ts:1075 | `\|\|` → `&&` | 위와 같은 이유로 원래 식과 변이 식이 모두 거짓이다 |
| web/app.ts:1077 | `!r` → `false` | `retrySync`는 게이트 id가 `gates`에 없을 때만 null인데 `g`는 `gates`에서 고른 것이다 |
| web/app.ts:1081 | `(…)?.focus()` → `(…).focus()` | 고르는 대상은 버튼이거나 `gate-select-<id>` 링크이고, 선택된 게이트의 링크는 목록에 늘 있다 |
| web/app.ts:1081 | 조건 → `false` | 재시도 뒤 그 게이트의 행은 모두 Member · Removed가 되어 `gateSync`가 Synced이므로(`hasUnsynced` 거짓) 다시 그린 [Retry sync]는 늘 비활성이다. 원래 식도 늘 링크를 고른다. AC46의 "활성이면 그 버튼" 분기는 도달할 수 없다 |
| web/app.ts:1086 | 조건 · 부분 조건 → `false` (6건) | [+ Add liquidator] 버튼은 Registered인 Liquidator 카드에만 그려지므로(R14) 누를 때 원래 식이 늘 거짓이다 |
| web/app.ts:1094 | `!l \|\| !g` → `false`, `\|\|` → `&&` (2건) | `liq-remove-<n>`은 `liqs` 순번으로 그려져 `l`이 늘 있고 선택 게이트 `g`도 늘 있다 |
| web/app.ts:1105 | `t?.closest` → `t.closest` | 마우스 · 키보드 click 이벤트의 target은 늘 Element다 |
| web/app.ts:1110 | 정규식 `^` 지움, `$` 지움 (2건) | `.gate-members` 안 id 있는 버튼은 `gate-retry-sync`, `gate-add-liquidator`, `liq-remove-<n>`뿐이라 앞뒤 고정 여부로 결과가 달라지지 않는다 |
| web/app.ts:1111 | `if (m)` → `true` | 이 분기에 오는 버튼은 `liq-remove-<n>`뿐이라 `m`이 늘 있다 |
| web/app.ts:1119 | 조건 · 부분 조건 → `false` (2건), `\|\|` → `&&` (2건) | 기관 선택은 Add 모달 안에만 있고 모달을 열 때 `liqAdd`가 정해지며, 선택지 값은 `LIQ_INST`의 `n`이라 `it`와 KYB 칸이 늘 있다 |
| web/app.ts:1128 | 조건 · 부분 조건 → `false` (4건), `\|\|` → `&&` (4건) | 제출 버튼은 Add 모달 안에만 있어 `modal`, `liqAdd`, 기관, 두 입력 칸이 늘 있다 |
| web/app.ts:1131 | `r.kind === 'invalid'` → `true` | `submitAddLiq`는 `stale`을 돌려주지 않으므로 이 줄에 오면 늘 `invalid`다 |
| web/app.ts:1142 | 조건 · 부분 조건 → `false` (2건), `\|\|` → `&&` (2건) | 제출 버튼은 Remove 모달 안에만 있어 `modal`, `liqRm`, Reason 칸이 늘 있다 |

### E2E로 확인 (88건, 모두 `web/app.ts`)

이전 차수의 82건(줄별 잡는 테스트는 이전 차수 리포트와 같다. `e2e/mkt-005.test.ts`, `e2e/mkt-005-verify.test.ts`)에 위 표의 6건(1081행 3건: `e2e/mkt-005-change.test.ts` "AC46 EX27 (Q22)" · "AC46 (Q22)", 1100행 2건: "AC47 EX28 (Q23)", 1153행 1건: "AC47 EX28 (Q23)" · "AC47 AC40 (Q23, Q20)")을 더했다. 6건은 임시 사본에 변이를 하나씩 넣고 빌드해 해당 E2E가 실패하는 것을 직접 확인했다.

## E2E 테스트

이번 차수에 새로 더한 E2E는 없다. 스펙 보강으로 새로 정해진 화면 흐름(AC40 EX25, AC45 시점, AC46 EX27, AC47 EX28 · AC40 뒤 포커스, AC48)은 개발 담당의 `e2e/mkt-005-change.test.ts`가 실제 흐름(카드 열기, 버튼 누르기, 데이터 동시 변경, 제출, 토스트 · 포커스 · 데이터 확인)으로 보고 있고, 그 테스트가 위 변이 6건을 잡는 것을 확인했다. 이전 차수에 더한 `e2e/mkt-005-verify.test.ts`(빠르게 두 번, Retry 두 번, 해제 검토 중 나머지 1명, IME Enter, 키보드만으로 조작, Tab 가둠, 400px · 1280px 넘침, 대비, 청산자 11명)는 새 스펙과 어긋나지 않아 그대로 두었고 모두 통과한다.

## 결함 목록

없음

## 품질 지적

이전 차수 지적을 그대로 옮긴다(제품 코드가 바뀌지 않았다).

| 번호 | 심각도 | 파일 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/app.ts:1081 | 재시도 뒤 다시 그린 [Retry sync]가 활성인 경우를 고르는 분기는 실행되지 않는다. 재시도가 그 게이트의 대기 행을 모두 확정해 버튼이 늘 비활성이다. AC46이 정한 분기지만 도달할 수 없는 방어 분기라 "하" |
| 2 | 하 | web/app.ts:1131 | `if (r.kind === 'invalid')`는 늘 참이다(`submitAddLiq`는 `stale`을 돌려주지 않는다). 두 제출 함수가 같은 결과 타입을 써서 생긴 방어 분기 |
| 3 | 하 | web/app.ts:1075, 1077, 1086, 1094, 1119, 1128, 1142 | 값이 없을 때를 막는 조건이 화면에서는 실행되지 않는다(위 "다" 목록). 값이 없을 때를 막는 방어 분기 |

## 테스트 이의 답변

없음 (dev-notes.md 스펙 변경 회차의 테스트 이의 없음. 최초 개발 회차 이의 1건은 이전 차수에 해소)

## 추가하거나 고친 테스트 파일

- 고침(추가): `test/mkt-005-verify.test.ts`에 "AC40 AC45 EX25 EX26 불변식(Q20, Q21)" 1개를 더했다. 이전 차수의 Remove 제출 불변식은 주소가 모두 달라 Q20(같은 주소 · 다른 `gate` 행)과 Q21(모달이 열린 사이 `gate` 변경)을 보지 못해 새 스펙보다 느슨했다. 씨앗 2026 고정, 임의 입력 400개(주소 2개 풀, `gate` LG-01 · LG-02 · 없음, 모달을 연 뒤 `st` · `gate`를 0~2번 바꿈). 실패하면 제출 순간의 `liqs`와 기억한 대상을 메시지로 출력한다. stale · created 두 갈래가 각각 30번 넘게 나오는지도 본다
- 이전 차수의 `e2e/mkt-005-verify.test.ts`, `e2e/mkt-004-verify.test.ts`는 새 스펙과 어긋나거나 느슨한 곳이 없어 그대로다

## 스펙 질문

이전 차수 질문 1~4, 6은 spec.md Q20 · Q21 · Q22 · Q23 · Q24에 답이 적혀(AC40, AC45, AC46, AC47, AC48) 옮기지 않았다. 답이 없는 것만 옮긴다.

1. (이전 질문 5, 개발 노트 "구현에서 정한 사항") `liq_remove` 대상 게이트 id가 `gates`에 없으면 구현은 AC40과 같이 요청을 만들지 않고 "Changed by another action. Try again."을 띄운다. 5.1 입력 계약으로는 생기지 않는 경우다.
2. (이전 질문 7, 개발 노트 "구현에서 정한 사항") 재시도 Tx 해시의 16진 4자리는 `Math.random()`으로 0~0xffff를 뽑아 4자리로 0 채움한다(프로토타입은 4자리가 안 될 수 있다). AC9 형식에는 맞는다.
