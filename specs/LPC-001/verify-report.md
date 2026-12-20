판정: FAIL
회차: 1
차수: 1

# LPC-001 검증 리포트 (보강 차수 1)

이전 차수(0) 검증 1회차 리포트 커밋 d895d1d 이후 제품 코드(`web/`)는 바뀌지 않았다(`git diff --stat d895d1d HEAD -- web/` 0줄). 바뀐 것은 스펙(Q13~Q18 답 반영: AC21 건수·마켓 수 쉼표, AC29~AC33, EX18, IF1~IF5 확정)과 개발 담당의 테스트 test/lpc-001-change.test.ts, e2e/lpc-001-change.test.ts다.

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 통과 (1644개, 검증 추가 5개 포함) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 (개발 테스트의 `@ts-expect-error` AC32, AC33 포함) |
| `npm run build` | 통과 (`npm run e2e`가 먼저 실행) |
| `npm run e2e` | 통과 (924개, 검증 추가 1개 포함) |
| `npx stryker run --mutate "web/app.ts:31-31,web/app.ts:67-67,web/app.ts:1656-1658,web/lib/lp.ts,web/views/components.ts:198-219,web/views/lp-home.ts,web/views/lp-stats.ts"` (`changed-ranges.sh main` 출력 그대로) | **실패** (exit 1). 초기 실행(dry run)에서 test/lpc-001-change.test.ts "IF1 IF2 IF3 IF4: 확정된 모듈, 함수, id가 있다"가 실패해 Stryker가 `There were failed tests in the initial test run.`으로 멈춘다. 품질 지적 1 |
| `npx stryker run --mutate "web/lib/lp.ts:45-45,web/lib/lp.ts:74-74,web/app.ts:1657-1657"` (이전 차수 살아남은 변이 줄) | **실패** (같은 원인) |
| `npx stryker run --mutate "web/lib/lp.ts:45-45,web/lib/lp.ts:74-74"` (app.ts를 뺀 살아남은 변이 줄) | 13개, 잡음 10, 살아남음 3. 이전 차수에 살아남은 3건이 그대로 살아남음(새 테스트가 새로 잡은 것 없음) |
| `git diff main...HEAD -- web/styles.css web/views/components.ts \| grep -cE "^-[^-]"` | 0. 기존 함수와 CSS 규칙에서 지우거나 바꾼 줄이 없다(AC24) |

## 변이 테스트

변이 점수: 95.71% (전체 140, 잡음 134, 살아남음 6)
살아남은 변이 분류: 가 0건, 나 1건, 다 2건, E2E로 확인 3건, 범위 밖 0건

보강 차수 1의 1회차이고 이전 차수 리포트 커밋(d895d1d) 뒤 제품 코드가 바뀌지 않아 전체 실행은 하지 않았다. 지침대로 이전 차수의 살아남은 변이 줄(web/lib/lp.ts:45, web/lib/lp.ts:74, web/app.ts:1657)만 돌렸다. lp.ts 두 줄의 3건은 그대로 살아남았고 새로 잡힌 것이 없어 점수는 이전 전체 결과 그대로다. web/app.ts:1657의 3건은 app.ts를 대상에 넣으면 초기 실행이 실패해 다시 확인하지 못했다(품질 지적 1). 제품 코드가 그대로이므로 이전 분류를 옮긴다.

나
- `web/lib/lp.ts:45:43` 오류 메시지 `` `toMicroNum: …` `` → ``` `` ```: 소수 6자리를 넘는 금액(입력 계약 5.1 밖)에서만 달라지고, 바뀌는 것은 처리되지 않은 예외의 메시지뿐이다. 5.1이 "앞단에서 검증한다"이므로 테스트하지 않고 스펙 질문으로도 올리지 않는다.

다
- `web/lib/lp.ts:45:7` `if (d.e > MICRO_DIGITS)` → `if (false)`: 계약 안(소수 6자리 이내)에서는 `d.e ≤ 6`이라 원래 조건도 거짓이다. `d.e > 6`이면 다음 줄 `10n ** BigInt(6 - d.e)`가 음수 지수로 RangeError를 던지므로 어느 입력에서도 "예외를 던진다"는 결과가 같다(메시지만 다르며 그것은 위 "나").
- `web/lib/lp.ts:74:33` `x.order !== null && lpOpen(x.order)` → `true && lpOpen(x.order)`: `lpOpen(null)`은 `order !== null &&`로 시작해 항상 false이므로 모든 입력에서 같은 값이다(품질 지적 3).

E2E로 확인
- `web/app.ts:1657:25` `{ render: … }` → `{}`, `web/app.ts:1657:35` `render` → `() => undefined`, `web/app.ts:1657:14` `'lp_home'` → `""`: 셋 다 lp 역할의 Home이 그려지지 않는 변이다. e2e/lpc-001.test.ts "AC3 AC19", e2e/lpc-001-verify.test.ts 전체, e2e/lpc-001-change-verify.test.ts "AC29"(`#view h1` "Home", 컨트롤 DOM)가 잡는다.

## E2E 테스트

이번 차수에 추가한 흐름(e2e/lpc-001-change-verify.test.ts)
- AC29: lp 역할로 Home을 열고 실제 DOM에서 "Deposit / Withdraw"가 `href="#/lp_wallet"`인 `A`(data-nav 없음), [Go to Positions]와 Shortcuts 3개가 `type="button"`인 `BUTTON`이며 `data-nav`가 각각 `lp_lending`, `lp_offers`, `lp_lending`, `lp_wallet`인지 확인. 링크를 눌러 주소가 `#/lp_wallet`이 되고, 뒤로 가기(hashchange)로 `#/lp_home`과 Home이 다시 그려지는지 확인. 콘솔 오류 없음(B12)

이전 차수에 추가한 흐름(e2e/lpc-001-verify.test.ts, 그대로 통과)
- AC13 배너 색(라이트·다크), AC15·AC18·6장 같은 버튼 반복 이동, B13 Tab 순서, B10·B11 폭 1280px·400px, B14 명도 대비(라이트·다크), B12 콘솔 오류

AC30(배너 안 버튼 `--ink`, 링크 색 이어받기·밑줄, 라이트·다크)은 개발 담당의 e2e/lpc-001-change.test.ts가 실제 계산 스타일로 보고 있어 더하지 않았다.

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 중 | test/lpc-001-change.test.ts:142-143 ("IF1 IF2 IF3 IF4: 확정된 모듈, 함수, id가 있다") | `web/app.ts`의 소스 글자를 읽어 `/registerView\('lp_home',/`로 맞춰 본다. Stryker는 대상 파일을 `registerView(stryMutAct_9fa48("0") ? "" : (stryCov_9fa48("0"), 'lp_home'), …`처럼 계측하므로, `web/app.ts`가 변이 대상에 들어가면 이 테스트가 초기 실행에서 실패하고 CLAUDE.md의 변이 테스트 명령이 아예 돌지 않는다. 이 스펙의 변경 범위(`changed-ranges.sh main`)에 `web/app.ts`가 들어 있어 릴리스 관문의 변이 실행도 같은 이유로 멈춘다. 재현: `npx stryker run --mutate "web/app.ts:1657-1657"` → `not ok … IF1 IF2 IF3 IF4`, `ERROR Stryker There were failed tests in the initial test run.`, exit 1. IF3의 연결은 소스 글자가 아니라 동작으로 봐야 한다(예: e2e/lpc-001.test.ts "AC3 AC19"가 이미 lp 역할에서 Home이 그려지는 것을 본다). 검증 담당은 개발 테스트 파일을 고치지 않으므로 개발 담당이 고친다 |
| 2 | 하 | web/views/lp-home.ts `lpHome`, web/views/lp-stats.ts `lpStats` | `lpHome`이 `lpSummary`를 계산하고, 안에서 부르는 `lpStats`도 같은 계산을 다시 한다. 결과는 같고(AC20) 조회 전용이라 동작 영향은 없다(이전 차수에서 옮김, 코드 변경 없음) |
| 3 | 하 | web/lib/lp.ts:74 `unfMicro` | `x.order !== null && lpOpen(x.order)`의 앞 비교는 `lpOpen`이 이미 하는 null 검사와 겹친다. 타입 좁히기용이며 결과는 같다(변이 "다", 이전 차수에서 옮김) |
| 4 | 하 | web/app.ts:67 | `import { lpHome }`이 collateral 관련 import 두 줄 사이에 끼어 있다(이전 차수에서 옮김) |

## 테스트 이의 답변

없음 (dev-notes.md에 테스트 이의가 없다)

## 추가하거나 고친 테스트 파일

- test/lpc-001-change-verify.test.ts (새 파일)
  - AC21 AC7 AC11 AC13 고정: 건수·마켓 수 0, 1, 999, 1,000, 1,001 경계에서 Open offers 보조 줄, Claimable 보조 줄, 수령 안내 배너의 en-US 쉼표(다른 기관 행과 마켓 하나에 Matured 2건이 섞인 입력, 서로 다른 마켓만 셈)
  - AC21 AC7 AC11 AC13 불변식: 씨앗 고정 12개 입력(0~2,600건, 경계값 섞음, 실패 시 입력 출력)
  - AC31 AC28 불변식: 임의 글자(HTML 특수 문자, 줄바꿈 포함) 400개 × 네 tone × actionHtml 4종에서 반환이 `<div class="banner <tone> banner-act"><span class="banner-text">esc(text)</span> actionHtml</div>`이고 바깥 div와 span이 하나씩
  - AC33: 네 tone 모두 빈 actionHtml이면 버튼·링크 없이 글자만(개발 테스트는 warn만 봤다)
  - AC32 불변식: 임의 label·value·sub 300개에서 `o` 생략 = `{warn:false}` = `{}`, `t-warn` 없음, `{warn:true}`일 때만 값 class가 `v t-warn`
- test/lpc-001-verify.test.ts (이전 차수 파일 수정): 불변식의 건수·마켓 수 기대값을 새 AC21(Q13, 천 단위 쉼표)에 맞춰 en-US 형식으로 바꿨다. 이전 기대값은 쉼표 없는 숫자라 새 스펙과 어긋난다(생성 입력이 1,000 미만이라 결과는 같았다)
- e2e/lpc-001-change-verify.test.ts (새 파일, 위 E2E 목록)

개발 담당의 test/lpc-001.test.ts, test/lpc-001-change.test.ts, e2e/lpc-001.test.ts, e2e/lpc-001-change.test.ts는 고치지 않았다.

## 스펙 질문

없음

- 이전 차수 스펙 질문 1~5는 spec.md Q13~Q17에 답이 적혀(모두 "현재 구현대로") 옮기지 않는다. 답은 AC21·EX18, AC29, AC30, AC31, AC32·AC33으로 반영됐고 위 테스트로 확인했다.
- spec-review.md, spec-review-2.md 부록 A·B의 `미정` 칸(IF5 인자 생략, 빈 actionHtml, 범위 밖 tone)은 Q17 답(AC32, AC33)으로 정해져 남은 `미정`이 없다.
- dev-notes "구현에서 정한 사항"(소수 6자리 초과 금액에서 `toMicroNum`이 예외)은 입력 계약 5.1 밖이고 스펙이 그때의 표시를 정하지 않는다고 적어 두었으므로 질문으로 올리지 않는다.
