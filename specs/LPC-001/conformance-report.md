판정: PASS
회차: 1
차수: 1

# LPC-001 정합 체크 리포트 (보강 차수 1, 1회차)

대조 대상: `git diff main...HEAD -- . ':(exclude)specs'` (web/app.ts, web/lib/lp.ts, web/styles.css, web/views/components.ts, web/views/lp-home.ts, web/views/lp-stats.ts, test/lpc-001.test.ts, test/lpc-001-verify.test.ts, test/lpc-001-change.test.ts, test/lpc-001-change-verify.test.ts, e2e/lpc-001.test.ts, e2e/lpc-001-verify.test.ts, e2e/lpc-001-change.test.ts, e2e/lpc-001-change-verify.test.ts)

이전 차수 정합 체크(8919c46) 뒤 바뀐 것은 테스트 파일뿐이다(test/lpc-001-change.test.ts, test/lpc-001-change-verify.test.ts, e2e/lpc-001-change.test.ts, e2e/lpc-001-change-verify.test.ts 추가, test/lpc-001-verify.test.ts에서 건수·마켓 수 기대값을 `cnt()`(en-US 쉼표)로 바꿈). 제품 코드(`web/`)는 바뀌지 않았다. 보강된 스펙 전체(AC1~AC33, EX1~EX18, Q1~Q18)를 기준으로 다시 대조했다.

직접 실행: `npm run typecheck` 통과(`@ts-expect-error`가 있는 AC32, AC33 테스트도 포함. tsconfig `include`에 test/가 있다), `npm test` 1644개 통과, `npm run build` 뒤 `e2e/lpc-001*.test.ts` 28개 통과.

## 대조표

| 스펙 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | web/lib/lp.ts `myLp`, `lpSummary` | test/lpc-001.test.ts "AC1 EX8", test/lpc-001-verify.test.ts 불변식 2 | 다른 기관 행을 추가·삭제·변경해도 `lpHome` HTML 전체가 같다 |
| AC2 | 충족 | lp.ts `myLp` (`x.lp === lpa.lp`) | "AC2 EX9" | 앞부분만 같은 값, 대소문자가 다른 값은 자기 행이 아니다 |
| AC3 | 충족 | web/views/lp-home.ts `lpHome` + `pageHead` | "AC3", e2e "AC3 AC19" | h1 "Home", 부제 문자열 전체 비교. `lpList`를 읽지 않으므로 고정 문구다 |
| AC4 | 충족 | web/views/lp-stats.ts `lpStats` | "AC4 AC5 EX1" | 라벨, 값 "420,000" |
| AC5 | 충족 | lp-stats.ts `walletSub`, `link` | "AC4 AC5 EX1" | 보조 줄 글자 전체 비교, 링크 |
| AC6 | 충족 | lp-stats.ts `href="#/lp_wallet"` | e2e "AC6 AC15 AC18", e2e/lpc-001-change-verify.test.ts "AC29" | 클릭과 Enter로 주소 `#/lp_wallet` |
| AC7 | 충족 | lp.ts `lpOpen`, `unfMicro`, lp-stats.ts `openSub` | "AC7 AC8 EX2", "AC7 AC9 EX10", 검증 불변식 1 | 값은 잔량 합계, 보조 줄 `USDC not yet taken · N open offer(s)` |
| AC8 | 충족 | lp.ts `lpOpen` | "AC8", 검증 "6장 AC8 AC10 AC11" | null, Filled, Cancelled, Expired 제외 |
| AC9 | 충족 | lp.ts `lpOpen`(만료일을 보지 않음) | "AC7 AC9 EX10" | |
| AC10 | 충족 | lp.ts `lpSummary` `act`, lp-stats.ts `activeSub` | "AC10 EX3", 검증 불변식 1 | Matured, Repaid, null 제외 |
| AC11 | 충족 | lp.ts `claimMicro`, `claimMarkets` | "AC11 AC12 AC23 EX4", "EX7", recv 0 행 테스트 | 서로 다른 마켓 수, recv 0 행의 마켓 포함 |
| AC12 | 충족 | components.ts `stat`(`warn`), styles.css `.stat .v.t-warn{color:var(--warn)}`, lp-stats.ts `{ warn: hasClaim }` | "AC12 AC14 AC23 EX13", e2e "AC12 AC26"(light, dark) | 행 수 기준, 두 테마에서 계산된 색이 `--warn` |
| AC13 | 충족 | lp-home.ts `claimBannerText`, `bannerWithAction(…, 'warn', navButton(…, 'btn sm'))` | "AC13 AC15 AC16 EX5", "EX15", "EX16", 검증 e2e "AC13"(light, dark) | 문구, 같은 배너 요소 안의 `.btn.sm`, 톤 `--warn`·`--warn-bg` |
| AC14 | 충족 | lp-home.ts `s.claimMicro > 0` | "AC12 AC14 AC23 EX13", EX6 테스트, 검증 불변식 1 | |
| AC15 | 충족 | lp-home.ts `data-nav="lp_lending"`, app.ts 493행 `[data-nav]` 처리 | e2e "AC6 AC15 AC18", 검증 e2e | |
| AC16 | 충족 | lp-home.ts가 `lpList`를 읽지 않음 | "AC16 AC19 EX11"(단위, 검증) | Revoked·항목 없음에서 HTML 전체가 같다 |
| AC17 | 충족 | lp-home.ts `shortcuts` | "AC17 AC18 IF4" | 순서, `btn p`는 첫 버튼만, 안내 문구 |
| AC18 | 충족 | lp-home.ts `navButton` | e2e "AC6 AC15 AC18", 검증 e2e | |
| AC19 | 충족 | lp-home.ts `head + lpStats + claim + shortcuts` | "AC19", e2e "AC3 AC19" | |
| AC20 | 충족 | lp-home.ts가 `lpStats(data, lpa)` 결과를 그대로 연결 | "AC20", 검증 불변식 2 | |
| AC21 | 충족 | lp.ts `fmtMicro`, lp-stats.ts `int`(`fmt(n, 0)`), lp-home.ts `claimBannerText`(`fmt(markets, 0)`) | "AC21 EX12", "AC21 EX18", "AC21: 배너 문구의 마켓 수도…", test/lpc-001-change-verify.test.ts "AC21 AC7 AC11 AC13 고정"·"불변식" | 금액 반올림, 건수·마켓 수 999/1,000/1,001 경계의 쉼표를 보조 줄과 배너에서 확인 |
| AC22 | 충족 | lp.ts `toMicroNum`, `sumMicro`, `unfMicro` | "EX14"~"EX17", 검증 불변식 1·2·3 | 부동소수 합계와 행마다 반올림 구현을 가려내는 예시 통과 |
| AC23 | 충족 | lp-stats.ts `claimSub`(`hasClaim = claimRows > 0`) | "EX4", "EX13", EX6 테스트 | |
| AC24 | 충족 | components.ts, styles.css는 파일 끝에 추가만 함 | "AC24" | diff에 삭제·변경 줄이 없음을 직접 확인. 테스트가 `banner()` 반환값과 기존 규칙 6개 문자열을 확인 |
| AC25 | 충족 | lp.ts `lpUnf`(`unfMicro(...) / MICRO`) | "AC25 EX17", 검증 불변식 1 | 300000 / 300001.5 |
| AC26 | 충족 | lp-stats.ts `claimSub`(감싸는 요소 없음) | "AC26", e2e "AC12 AC26" | |
| AC27 | 충족 | components.ts `stat`(`sub` 그대로), lp-stats.ts `esc(lpa.wallet)` | "AC27", "6장: LPA.name, LPA.wallet…" | |
| AC28 | 충족 | components.ts `bannerWithAction(text, tone: Exclude<Tone, 'info'>, actionHtml)` | "AC28", "AC31 AC28 불변식" | |
| AC29 | 충족 | lp-stats.ts `<a href="#/lp_wallet" id="lp-stat-wallet-link">`, lp-home.ts `navButton`(`button type="button"`, `data-nav`), app.ts 493행 `[data-nav]`, 669행 `hashchange` | test/lpc-001-change.test.ts "AC29", e2e/lpc-001-change-verify.test.ts "AC29" | 실제 DOM에서 링크 태그·href·data-nav 없음, 버튼 4개의 type과 data-nav 값을 비교하고 링크 이동·뒤로 가기 확인 |
| AC30 | 충족 | styles.css `.banner-act .btn:not(.p){color:var(--ink)}`, `.lp-stats .x a{color:inherit;text-decoration:underline}` | e2e/lpc-001-change.test.ts "AC30"(light, dark), test/lpc-001-change.test.ts "AC30 IF5" | 두 테마에서 버튼 계산색이 `--ink`이고 `--warn`이 아님, 링크 색이 보조 줄과 같고 밑줄 |
| AC31 | 충족 | components.ts `bannerWithAction` | "AC31", "AC31 AC28 불변식"(400개 임의 입력) | 반환 문자열 전체 비교, 바깥 div 하나 |
| AC32 | 충족 | components.ts `stat(…, o: StatOptions = {})`, `sub: string` 필수 | "AC32: stat의 o를 생략하면…", "AC32 불변식", "AC32: stat의 sub를 생략하면…"(`@ts-expect-error`, typecheck 통과로 거부 확인) | |
| AC33 | 충족 | components.ts `bannerWithAction` | "AC33: actionHtml이 빈 문자열이면…"(네 tone), "AC33: 범위 밖 tone은…"(`@ts-expect-error`로 `info`, `red` 거부) | |
| EX1~EX17 | 충족 | 위 AC 행 | test/lpc-001.test.ts 각 EX 테스트 | 이전 차수와 같은 코드·테스트를 다시 확인. 테스트 통과 |
| EX18 | 충족 | lp-stats.ts `int`, lp-home.ts `claimBannerText` | "AC21 EX18" | 예시 입력 그대로 "300,999", "1,000 open offer(s)", "303,449", "1,000 market(s) · ready to claim", 배너 문구 |
| 6장: 자기 행 없음 | 충족 | lp.ts, lp-home.ts | EX6 테스트 | |
| 6장: order null | 충족 | lp.ts `lpOpen(null)`이 false, `act`/`cl` 필터는 order와 무관 | 검증 "6장 AC8 AC10 AC11" | |
| 6장: 다른 기관 행 | 충족 | lp.ts `myLp` | "AC1 EX8" | |
| 6장: Revoked / 항목 없음 | 충족 | lp-home.ts | "AC16 AC19 EX11" | |
| 6장: Matured 있고 recv 합 0 | 충족 | lp-home.ts, lp-stats.ts | "AC12 AC14 AC23 EX13" | |
| 6장: 형식 이탈 입력 | 충족(범위 밖) | 해당 없음 | 해당 없음 | 스펙이 범위 밖으로 정함 |
| 6장: 값 범위 밖 입력 | 충족(범위 밖) | 해당 없음 | 해당 없음 | 스펙이 정하지 않음 |
| 6장: LPA.name, LPA.wallet 특수 문자 | 충족 | `pageHead`의 esc, lp-stats.ts `esc(lpa.wallet)` | "6장: LPA.name, LPA.wallet…", "AC27" | |
| 6장: IF5 인자 생략·빈 값 | 충족 | components.ts `stat`, `bannerWithAction` | AC32, AC33 테스트 | |
| 6장: lp 아닌 역할 | 충족(FND-001) | 이 스펙이 정하지 않음 | 해당 없음 | |
| 6장: 이동할 화면 미구현 | 충족 | 버튼·링크가 화면 키로 이동 | e2e 이동 테스트(주소 확인) | |
| 6장: 같은 버튼 여러 번 | 충족 | 조회 전용 | 검증 e2e "세 번 실행해도" | |
| 6장: 외부 호출 실패 | 충족 | 새 코드에 외부 호출 없음(코드 확인) | 해당 없음 | |
| Q1~Q12 답 | 충족 | 위 AC·IF로 반영 | 위 테스트 | |
| Q13 답 | 충족 | AC21, EX18 행 | AC21 테스트 | 건수·마켓 수 en-US 쉼표 |
| Q14 답 | 충족 | AC29 행 | AC29 테스트 | |
| Q15 답 | 충족 | AC30, IF5 행 | "AC30 IF5", e2e "AC30" | 더한 규칙 8개가 IF5 목록과 일치 |
| Q16 답 | 충족 | AC31 행 | AC31 테스트 | |
| Q17 답 | 충족 | AC32, AC33 행 | AC32, AC33 테스트 | |
| Q18 답 | 충족 | 아래 "인터페이스 불일치" | "IF1 IF2 IF3 IF4", e2e "AC3 AC19"(lp_home 연결) | |
| B1 | 충족 | | `npm test` 1644개 통과 | |
| B2 | 충족 | | `npm run typecheck`(= lint) 통과 | |
| B3 | 충족 | 기존 코드 삭제·변경 없음 | 기존 테스트 통과 | |
| B10 | 충족 | styles.css 추가 규칙 | 검증 e2e "B10 B11" 1280px | |
| B11 | 충족 | 〃 | e2e "B11", 검증 e2e 400px | |
| B12 | 충족 | | 모든 LPC-001 e2e에서 `errors` 빈 배열 | |
| B13 | 충족 | button, a 요소 | 검증 e2e "B13", Enter/Space 이동 | |
| B14 | 충족 | | 검증 e2e "B14"(light, dark) | |
| B22 | 충족 | lp.ts 최소 단위 정수 계산 | AC22 테스트 | |

## 인터페이스 불일치

없음. IF1 `myLp(data, lpa)`(행에 `mid`), `lpOpen(order)`, `lpUnf(data, lpa)`는 web/lib/lp.ts, IF2 `lpStats(data, lpa)`는 web/views/lp-stats.ts, IF3 `lpHome(data, lpa)`는 web/views/lp-home.ts에 있고 web/app.ts 1657행 `registerView('lp_home', …)`로 연결된다. IF4의 id 5개가 그대로 쓰인다. IF5 `stat(label, value, sub, o)`, `bannerWithAction(text, tone, actionHtml)`가 web/views/components.ts에 있고, web/styles.css에 더한 규칙(`.stat .v.t-warn`, `.banner-act`, `.banner-act .btn`, `.banner-act .btn:not(.p)`, `.lp-stats .x a`, `.lp-stats .x`, `.lp-sc .row`, `.lp-sc .muted`)이 IF5 목록과 정확히 같다. 데이터 필드 추가는 없다.

## 스펙 밖 변경

없음.

## 기존 코드 수정

- web/app.ts 31행: 기존 `import { CHAIN, GATE_CAND, LIQ_INST, LP_CAND }`에 `LPA`를 더함. 동작 변화 없음(IF3 연결에 필요).
- web/app.ts 67행: `import { lpHome }` 줄을 collateral import 두 줄 사이에 추가. 동작 변화 없음.

(test/lpc-001-verify.test.ts 수정은 이 브랜치에서 만든 테스트라 main 기준 기존 코드가 아니다.)

## 제외 항목 침범

없음. 승인 해제 배너 없음, 기존 `banner()`와 CSS 규칙 변경 없음, Offers·Positions·Wallet 화면 내용 없음, Activity 메뉴 없음, 화면 틀·메뉴·라우팅 변경 없음, 백엔드 연동 없음.

## 스펙 질문

없음

## 사람 확인 요청

없음. 화면 항목(색조, 배너 톤, 버튼·링크 글자색, 폭, 명도 대비, 키보드 조작)은 E2E가 실제 Chrome에서 확인한다.

## 변이 분류 이의

없음. verify-report.md의 "다" 2건을 코드에서 직접 확인했다.
- web/lib/lp.ts:45 `if (d.e > MICRO_DIGITS)` → `if (false)`: `d.e > 6`이면 다음 줄 `10n ** BigInt(6 - d.e)`가 음수 지수로 RangeError를 던지므로, 어느 입력에서도 예외를 던진다는 결과가 같다(그런 입력은 5.1 계약 밖이기도 하다).
- web/lib/lp.ts:74 `x.order !== null && lpOpen(x.order)` → `true && lpOpen(x.order)`: `lpOpen(null)`이 항상 false이므로 모든 입력에서 같은 값이다.

## 검증 agent에게 요청할 사항

없음

## 개발 agent에게 요청할 수정 사항

없음
