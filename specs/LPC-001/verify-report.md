판정: PASS
회차: 2
차수: 1

# LPC-001 검증 리포트 (보강 차수 1, 2회차)

## 회차 이력

- 1회차(차수 1): FAIL, 결함 0건, 품질 지적 중 1건(test/lpc-001-change.test.ts가 web/app.ts 소스 글자를 읽어 Stryker 초기 실행이 실패), 하 3건

## 이전 지적 해결 여부

| 번호 | 내용 | 결과 |
|---|---|---|
| 품질 1 (중) | "IF1 IF2 IF3 IF4" 테스트가 `web/app.ts` 소스 글자를 `/registerView\('lp_home',/`로 맞춰 봐 Stryker 계측 뒤 실패 | **해결**. 95e4936에서 소스 읽기를 지우고 `typeof lpHome === 'function'`으로 바꿨다. 연결 확인은 e2e/lpc-001.test.ts "AC3 AC19"가 맡는다(이번 회차 `npm run e2e` 통과). `npx stryker run --mutate "web/app.ts:1657-1657"`의 초기 실행이 이제 통과한다(exit 0) |
| 품질 2~4 (하) | 중복 계산, 겹치는 null 비교, import 위치 | 제품 코드가 바뀌지 않아 그대로 남는다(하) |

1회차 리포트 커밋(282727a) 뒤 바뀐 것은 test/lpc-001-change.test.ts(5줄), dev-notes.md, build-state.md뿐이다. 제품 코드(`web/`)는 바뀌지 않았다. 수정으로 새로 생긴 문제는 없다(test/lpc-001-change.test.ts의 `readFileSync` import는 76행 styles.css 읽기에서 계속 쓰여 린트·타입체크 통과).

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 통과 (1644개) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run build` | 통과 (`npm run e2e`가 먼저 실행) |
| `npm run e2e` | 통과 (924개) |
| `bash ~/.claude/skills/sdd-build/changed-ranges.sh 282727a` | 출력 없음(이전 회차 리포트 뒤 바뀐 소스 줄 없음) |
| `npx stryker run --mutate "web/app.ts:1657-1657"` (1회차에 초기 실행 실패로 확인하지 못한 이전 차수 살아남은 변이 줄) | 통과(exit 0). 초기 실행 성공, 3개 중 살아남음 3(아래 "E2E로 확인"과 같은 3건) |

## 변이 테스트

변이 점수: 95.71% (전체 140, 잡음 134, 살아남음 6)
살아남은 변이 분류: 가 0건, 나 1건, 다 2건, E2E로 확인 3건, 범위 밖 0건

재작업 줄 변이: 전체 0, 잡음 0, 살아남음 0

이전 회차 리포트 커밋(282727a) 뒤 바뀐 소스 줄이 없어 재작업 줄 대상 변이 실행은 없다. 점수와 분류는 이전 전체 결과를 옮긴다. 1회차에 확인하지 못한 web/app.ts:1657의 3건은 이번에 직접 돌려 초기 실행이 통과하고 3건 모두 단위 테스트에서 살아남는 것을 확인했다(이전 분류 "E2E로 확인"과 같다).

나
- `web/lib/lp.ts:45:43` 오류 메시지 `` `toMicroNum: …` `` → 빈 템플릿: 소수 6자리를 넘는 금액(입력 계약 5.1 밖)에서만 달라지고, 바뀌는 것은 처리되지 않은 예외의 메시지뿐이다. 5.1이 "앞단에서 검증한다"이므로 테스트하지 않고 스펙 질문으로도 올리지 않는다.

다
- `web/lib/lp.ts:45:7` `if (d.e > MICRO_DIGITS)` → `if (false)`: 계약 안(소수 6자리 이내)에서는 `d.e ≤ 6`이라 원래 조건도 거짓이다. `d.e > 6`이면 다음 줄 `10n ** BigInt(6 - d.e)`가 음수 지수로 RangeError를 던지므로 어느 입력에서도 "예외를 던진다"는 결과가 같다(메시지만 다르며 그것은 위 "나").
- `web/lib/lp.ts:74:33` `x.order !== null && lpOpen(x.order)` → `true && lpOpen(x.order)`: `lpOpen(null)`은 `order !== null &&`로 시작해 항상 false이므로 모든 입력에서 같은 값이다(품질 지적 3).

E2E로 확인
- `web/app.ts:1657:14` `'lp_home'` → `""`, `web/app.ts:1657:25` `{ render: … }` → `{}`, `web/app.ts:1657:35` `render` → `() => undefined`: 셋 다 lp 역할의 Home이 그려지지 않는 변이다. e2e/lpc-001.test.ts "AC3 AC19", e2e/lpc-001-verify.test.ts 전체, e2e/lpc-001-change-verify.test.ts "AC29"(`#view h1` "Home", 컨트롤 DOM)가 잡는다.

## E2E 테스트

이번 회차에 추가한 흐름 없음(제품 코드 변경 없음). 1회차에 추가한 e2e/lpc-001-change-verify.test.ts(AC29 링크·버튼 DOM, 링크 이동, 뒤로 가기, B12)와 이전 차수 e2e/lpc-001-verify.test.ts가 모두 통과한다.

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 2 | 하 | web/views/lp-home.ts `lpHome`, web/views/lp-stats.ts `lpStats` | `lpHome`이 `lpSummary`를 계산하고 안에서 부르는 `lpStats`도 같은 계산을 다시 한다. 결과는 같다(AC20) |
| 3 | 하 | web/lib/lp.ts:74 `unfMicro` | `x.order !== null &&`가 `lpOpen`의 null 검사와 겹친다. 타입 좁히기용이며 결과는 같다 |
| 4 | 하 | web/app.ts:67 | `import { lpHome }`이 collateral 관련 import 두 줄 사이에 끼어 있다 |

(1회차 품질 지적 1은 해결되어 뺐다.)

## 테스트 이의 답변

없음 (dev-notes.md에 테스트 이의가 없다)

## 추가하거나 고친 테스트 파일

이번 회차에는 없음. 1회차에 추가한 test/lpc-001-change-verify.test.ts, e2e/lpc-001-change-verify.test.ts와 고친 test/lpc-001-verify.test.ts를 그대로 쓴다.

## 스펙 질문

없음

- dev-notes "구현에서 정한 사항"(소수 6자리 초과 금액에서 `toMicroNum`이 예외)은 입력 계약 5.1 밖이라 질문으로 올리지 않는다(1회차와 같음).
