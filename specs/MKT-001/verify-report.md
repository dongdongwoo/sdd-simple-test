판정: PASS
회차: 2
차수: 1

# MKT-001 검증 리포트 (보강 차수 1, 2회차)

## 회차 이력

- 1회차(차수 1, 커밋 217367f): FAIL, 결함 1건(중 1), 품질 지적 1건(하 1)

## 이전 회차 지적의 처리

| 이전 지적 | 처리 |
|---|---|
| 결함 1 (중, 6장 [답변 Q19] `filterMarkets`의 Exposed · New Borrow Blocked 선택지 밖 값 → 0행) | 해결. web/lib/markets.ts에 `onOffMatch`(168–172)를 두고 186–187에서 쓴다. `All`이면 통과, `On`은 저장 값 true, `Off`는 false만 맞고 그 밖의 값은 맞지 않는다. 1회차 재현 테스트 test/mkt-001-verify-change.test.ts "6장 Q19"가 이제 통과한다(`bl:'off'`, `'x'`, `'OFF'`, `''` → 0행, MKT-1209 `exposed=false`에서 `ex:'on'` → 0행). 화면은 `normalizeMktFilter`가 먼저 All로 바꾸므로 AC53(1) 화면 동작과 E2E는 그대로 통과한다 |
| 품질 1 (하, 24/5 지연 제외 판정 세 번째 사본) | 고치지 않음(지시에 따름). "하"라 판정에 영향 없음. 아래 품질 지적에 그대로 옮긴다 |

수정으로 새로 생긴 문제: 없음. 선택지 안 값(`All`, `On`, `Off`)의 결과는 이전과 같다(개발 담당 테스트 "6장 Q19 (재작업 1회차 결함 1)"과 이전 차수 불변식 테스트가 통과).

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 통과 (843개) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run build` | 통과 (`npm run e2e`가 먼저 실행) |
| `npm run e2e` | 통과 (462개) |
| `npx stryker run --mutate "web/lib/markets.ts:168-172,web/lib/markets.ts:186-187"` | 1회. 20개 모두 잡음 |

변이 대상: `changed-ranges.sh 217367f`(이전 회차 리포트 커밋 뒤에 바뀐 줄)의 출력 그대로.

## 변이 테스트

변이 점수: 93.70% (전체 397, 잡음 372, 살아남음 25)
살아남은 변이 분류: 가 0건, 나 0건, 다 4건, E2E로 확인 21건, 범위 밖 0건

재작업 줄 변이: 전체 20, 잡음 20, 살아남음 0

위 점수와 분류는 1회차의 결과를 그대로 옮겼다. 재작업으로 없어진 옛 181–182줄의 변이는 1회차에 모두 잡혀 살아남은 목록에 없었으므로 뺄 것이 없다. 기준 90%를 넘는다.

### 다 (어떤 입력에서도 결과와 화면이 같음, 1회차 그대로)

| 위치 | 변이 | 이유 |
|---|---|---|
| web/lib/markets.ts:183:8 (1회차 178:8, 줄 번호만 밀림) | `q === ''` → `false` | `q`가 빈 문자열이면 `addr.toLowerCase().includes('')`가 늘 true라 결과가 같다 |
| web/lib/markets.ts:183:14 (1회차 178:14) | `''` → `"Stryker was here!"` | `q`는 `toLowerCase()` 결과라 대문자 S가 든 이 문자열과 같을 수 없다. 비교가 늘 false여도 위와 같은 이유로 결과가 같다 |
| web/views/markets.ts:106:13 | Market ID 필드 `kind: 'text'` → `''` | `filters()`(web/views/components.ts)는 `kind === 'select'`만 따로 그리고 나머지는 모두 텍스트 입력으로 그린다 |
| web/app.ts:782:16 | `MKT_UI = 'mkt'` → `''` | 필터 값을 넣고 읽는 곳이 모두 이 상수를 쓰므로 `ui`의 키 이름만 바뀌고 동작이 같다. 메뉴 · 화면 이동은 `ui` 전체를 비운다 |

### E2E로 확인 (21건, 1회차 그대로)

web/app.ts 783–795의 화면 등록과 동작 연결(`setMktFilter`, `mkt-q` · `mkt-col` · `mkt-st` · `mkt-ex` · `mkt-bl` · `mkt-open` 동작, `registerView('markets', …)`의 `render` · `results` · 탭 기본값). 잡는 E2E: e2e/mkt-001.test.ts "AC1 AC20 EX1", "AC12", "AC45", "AC3 AC4 AC21 AC44(1)", "AC37 AC36", "AC42", e2e/mkt-001-verify.test.ts "EX9 … EX19", "EX16 EX17 EX18 EX26", e2e/mkt-001-change.test.ts "AC56(5)". 변이별 표는 1회차 리포트(커밋 217367f)와 같다.

## E2E 테스트

이번 회차에 새로 더한 E2E는 없다. 재작업은 `filterMarkets`의 선택지 밖 On/Off 값 처리뿐이고 화면 경로에서는 `normalizeMktFilter`가 먼저 All로 바꿔 들어오지 않는 값이라 브라우저 흐름이 바뀌지 않는다. 기존 E2E 462개(e2e/mkt-001.test.ts, e2e/mkt-001-change.test.ts, e2e/mkt-001-verify.test.ts 포함)를 실행해 모두 통과했다.

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/lib/markets.ts:105–124 (`pausedNow`, `delayCounted`, `mktOracleBadge`) | 이전 회차 그대로. 24/5 피드 장외 지연 제외 판정이 web/lib/borrow.ts(`is245`, `delayCounted`)와 web/lib/dashboard.ts(`oracleIssue`)에 이미 있고 세 번째 사본이다. 기존 함수를 쓰려면 기존 타입을 고쳐야 하므로 "하" |

## 테스트 이의 답변

없음 (dev-notes.md에 테스트 이의가 없다)

## 추가하거나 고친 테스트 파일

없음 (1회차에 더한 test/mkt-001-verify-change.test.ts의 "6장 Q19" 재현 테스트가 이제 통과한다)

## 스펙 질문

1. (1회차에서 옮김, spec.md에 답이 없음) 6장 Q19 행의 "`filterMarkets`는 값을 바꾸지 않고 그대로 비교해 선택지 밖 값이면 0행"은 Status 칸에서 두 구절이 서로 맞지 않는 입력이 있다. Status 선택지 밖인 `'Closed'`를 그대로 비교하면 저장 상태가 Closed인 마켓(표시 상태도 Closed, 목록에 보임)이 남는다(예: `markets`에 `status:'Closed'`인 마켓이 있고 `filterMarkets(d, {…, st:'Closed'})`이면 그 마켓 1행). 이 경우 "그대로 비교"(1행)와 "0행" 중 어느 쪽인가? 지금 구현은 Status · Collateral을 그대로 비교한다(dev-notes "검증 담당에게 알릴 것"). Exposed · New Borrow Blocked는 이번 재작업으로 두 구절이 같은 답(0행)을 낸다.
