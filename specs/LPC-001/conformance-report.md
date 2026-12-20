판정: PASS
회차: 1
차수: 0

# LPC-001 정합 체크 리포트

대조 대상: `git diff main...HEAD -- . ':(exclude)specs'` (web/app.ts, web/lib/lp.ts, web/styles.css, web/views/components.ts, web/views/lp-home.ts, web/views/lp-stats.ts, test/lpc-001.test.ts, test/lpc-001-verify.test.ts, e2e/lpc-001.test.ts, e2e/lpc-001-verify.test.ts)

직접 실행: `npm run typecheck` 통과, `npm test` 1629개 통과, `npm run build` 뒤 `e2e/lpc-001.test.ts`, `e2e/lpc-001-verify.test.ts` 25개 통과.

## 대조표

| 스펙 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | web/lib/lp.ts `myLp`, `lpSummary` | test/lpc-001.test.ts "AC1 EX8", test/lpc-001-verify.test.ts 불변식 2(`onlyMine`) | 다른 기관 행 추가·삭제·변경 시 `lpHome` HTML 전체가 같음을 비교 |
| AC2 | 충족 | web/lib/lp.ts `myLp` (`x.lp === lpa.lp`) | "AC2 EX9" | 앞부분만 같은 값, 대소문자 다른 값, 뒤 공백 붙은 값이 자기 행이 아님 |
| AC3 | 충족 | web/views/lp-home.ts `lpHome` + `pageHead` | "AC3", e2e "AC3 AC19" | h1 "Home", 부제 문자열 전체 비교. `lpList`를 읽지 않아 고정 문구 |
| AC4 | 충족 | web/views/lp-stats.ts `lpStats` | "AC4 AC5 EX1" | 라벨과 값 "420,000" |
| AC5 | 충족 | web/views/lp-stats.ts `walletSub`, `link` | "AC4 AC5 EX1" | 보조 줄 글자 전체 비교, 끝이 `<a>` 링크 |
| AC6 | 충족 | lp-stats.ts `href="#/lp_wallet"` | e2e "AC6 AC15 AC18" (click, Enter) | 실제 브라우저에서 주소가 `#/lp_wallet`로 바뀜 |
| AC7 | 충족 | lp.ts `lpOpen`, `unfMicro`; lp-stats.ts `openSub` | "AC7 AC8 EX2", "AC7 AC9 EX10", 검증 불변식 1 | 값=잔량 합계, 보조 줄 `USDC not yet taken · N open offer(s)` |
| AC8 | 충족 | lp.ts `lpOpen` | "AC8", 검증 "6장 AC8 AC10 AC11" | null, Filled, Cancelled, Expired 제외 |
| AC9 | 충족 | lp.ts `lpOpen` (만료일 미사용) | "AC7 AC9 EX10" | exp "11-01" Open 오퍼가 포함되어 700,000 / 2 |
| AC10 | 충족 | lp.ts `lpSummary` act; lp-stats.ts `activeSub` | "AC10 EX3", 검증 불변식 1 | Repaid, null, Matured 제외 확인 |
| AC11 | 충족 | lp.ts `claimMicro`, `claimMarkets` | "AC11 AC12 AC23 EX4", "EX7", "AC11: recv 0…" | 서로 다른 마켓 수, recv 0 행의 마켓 포함 |
| AC12 | 충족 | components.ts `stat` (`warn`), styles.css `.stat .v.t-warn{color:var(--warn)}`, lp-stats.ts `{ warn: hasClaim }` | "AC12 AC14 AC23 EX13", "AC12: 경고 색조는…", e2e "AC12 AC26"(light, dark) | 행 수 기준, 두 테마에서 계산된 색이 `--warn` |
| AC13 | 충족 | lp-home.ts `claimBannerText`, `bannerWithAction(…, 'warn', navButton(… 'btn sm'))` | "AC13 AC15 AC16 EX5", "EX15", "EX16", e2e 검증 "AC13"(light, dark) | 문구, 같은 배너 요소 안 `.btn.sm`, 글자색 `--warn`·배경 `--warn-bg` |
| AC14 | 충족 | lp-home.ts `s.claimMicro > 0` 조건 | "AC12 AC14 AC23 EX13", EX6 테스트, 검증 불변식 1 | Matured 행 있고 recv 0이면 배너·버튼 없음 |
| AC15 | 충족 | lp-home.ts `data-nav="lp_lending"`, app.ts `[data-nav]` 처리 | e2e "AC6 AC15 AC18"(click, Enter), 검증 e2e(Space, 3회 반복) | 주소 `#/lp_lending` |
| AC16 | 충족 | lp-home.ts가 `lpList`를 읽지 않음 | "AC16 AC19 EX11", 검증 "AC16 AC19 EX11" | Revoked/항목 없음에서 HTML 전체가 같고 revoked 문구 없음 |
| AC17 | 충족 | lp-home.ts `shortcuts` | "AC17 AC18 IF4" | 순서, `btn p`는 첫 버튼만, 안내 문구 |
| AC18 | 충족 | lp-home.ts `navButton` data-nav | e2e "AC6 AC15 AC18", 검증 e2e | 세 버튼 각각 click/Enter/Space로 해당 주소 |
| AC19 | 충족 | lp-home.ts `head + lpStats + claim + shortcuts` | "AC19", 검증 "AC19 AC14", e2e "AC3 AC19" | 실제 `#view` 자식 class 순서 비교 |
| AC20 | 충족 | lp-home.ts가 `lpStats(data, lpa)` 결과를 그대로 연결 | "AC20", 검증 불변식 2, "AC19 AC14"(구간이 `lpStats` 결과와 같음) | |
| AC21 | 충족 | lp.ts `fmtMicro` | "AC21 EX12", "AC21: fmtMicro…" | 1234.5→"1,235", 1234.4→"1,234", .5 올림 |
| AC22 | 충족 | lp.ts `toMicroNum`(dec로 정확한 십진 변환), `sumMicro`, `unfMicro` | "EX14", "EX15", "EX16", "EX17", 검증 불변식 1·2·3, "AC22 고정" | 부동소수 합계와 행마다 반올림 구현을 가려내는 예시 통과, 순서 섞기 불변 |
| AC23 | 충족 | lp-stats.ts `claimSub` (`hasClaim = claimRows > 0`) | "EX4", "EX13", EX6 테스트, 검증 불변식 1 | |
| AC24 | 충족 | components.ts, styles.css는 파일 끝에 추가만 함 | "AC24" | diff에서 삭제·변경 줄 없음을 직접 확인. `banner()` 반환값과 기존 규칙 문자열 테스트 |
| AC25 | 충족 | lp.ts `lpUnf` (`unfMicro(...) / MICRO`) | "AC25 EX17", 검증 불변식 1 | 300000 / 300001.5 |
| AC26 | 충족 | lp-stats.ts `claimSub`가 감싸는 요소 없는 글자 | "AC26", e2e "AC12 AC26" | 보조 줄 HTML이 맨 글자, 계산 색이 다른 칸 보조 줄과 같음 |
| AC27 | 충족 | components.ts `stat`(sub 그대로), lp-stats.ts `esc(lpa.wallet)` | "AC27", "6장: LPA.name, LPA.wallet…" | |
| AC28 | 충족 | components.ts `bannerWithAction(text, tone: Exclude<Tone, 'info'>, actionHtml)` | "AC28" | 타입이 `banner()`와 같은 범위, 네 값 모두 확인 |
| EX1 | 충족 | 위 AC4, AC5 | "AC4 AC5 EX1" | |
| EX2 | 충족 | 위 AC7 | "AC7 AC8 EX2" | |
| EX3 | 충족 | 위 AC10 | "AC10 EX3" | |
| EX4 | 충족 | 위 AC11, AC12, AC23 | "AC11 AC12 AC23 EX4" | |
| EX5 | 충족 | 위 AC13, AC16 | "AC13 AC15 AC16 EX5" | |
| EX6 | 충족 | 위 | "AC7 AC10 AC11 AC12 AC14 AC23 EX6" | 4칸 전체 값·보조 줄·class 비교 |
| EX7 | 충족 | 위 | "AC11 AC13 AC23 EX7" | |
| EX8 | 충족 | 위 | "AC1 EX8" | |
| EX9 | 충족 | 위 | "AC2 EX9" | |
| EX10 | 충족 | 위 | "AC7 AC9 EX10" | |
| EX11 | 충족 | 위 | "AC16 AC19 EX11"(단위, 검증) | |
| EX12 | 충족 | 위 | "AC21 EX12" | |
| EX13 | 충족 | 위 | "AC12 AC14 AC23 EX13" | |
| EX14 | 충족 | 위 | "AC21 AC22 EX14"(세 순서) | |
| EX15 | 충족 | 위 | "AC13 AC21 AC22 EX15"(두 순서) | |
| EX16 | 충족 | 위 | "AC13 AC22 EX16" | |
| EX17 | 충족 | 위 | "AC25 EX17" | |
| 6장: 자기 행 없음 | 충족 | lp.ts, lp-home.ts | EX6 테스트 | |
| 6장: order null | 충족 | lp.ts `lpOpen(null)` false, act/cl 필터는 order 무관 | 검증 "6장 AC8 AC10 AC11" | |
| 6장: 다른 기관 행 | 충족 | lp.ts `myLp` | "AC1 EX8" | |
| 6장: Revoked / 항목 없음 | 충족 | lp-home.ts | "AC16 AC19 EX11" | |
| 6장: Matured 있고 recv 합 0 | 충족 | lp-home.ts, lp-stats.ts | "AC12 AC14 AC23 EX13" | |
| 6장: 형식 이탈 입력 | 충족(범위 밖) | 해당 없음 | 해당 없음 | 스펙이 범위 밖으로 정함 |
| 6장: 값 범위 밖 입력 | 충족(범위 밖) | 해당 없음 | 해당 없음 | 스펙이 정하지 않음 |
| 6장: LPA.name, LPA.wallet 특수 문자 | 충족 | `pageHead`의 `esc(o.sub)`, lp-stats.ts `esc(lpa.wallet)` | "6장: LPA.name, LPA.wallet…", "AC27" | |
| 6장: lp 아닌 역할 | 충족(FND-001) | 이 스펙이 정하지 않음 | 해당 없음 | |
| 6장: 이동할 화면 미구현 | 충족 | 버튼·링크가 화면 키로 이동, 이후 처리는 FND-001 | e2e 이동 테스트(주소 확인) | |
| 6장: 같은 버튼 여러 번 | 충족 | 조회 전용, 상태 변경 없음 | 검증 e2e "세 번 실행해도" | |
| 6장: 외부 호출 실패 | 충족 | 새 코드에 외부 호출 없음(코드 확인) | 해당 없음 | |
| Q1~Q12 답 | 충족 | 위 AC·IF로 반영됨 | 위 테스트 | Q4(행 기준 색조, recv 0 마켓 포함), Q8(정수 계산), Q9·Q10(ready to claim), Q11(새 함수로 추가, Number), Q12(EX15·EX17 값, sub HTML, tone 범위, 기본색) 각각 위 행에서 확인 |
| B1 | 충족 | | `npm test` 1629개 통과 | |
| B2 | 충족 | | `npm run typecheck`(= lint) 통과 | |
| B3 | 충족 | 기존 코드 삭제·변경 없음 | 기존 테스트 통과 | |
| B10 | 충족 | styles.css 추가 규칙 | 검증 e2e "B10 B11" 1280px | |
| B11 | 충족 | 〃 | e2e "B11", 검증 e2e 400px | |
| B12 | 충족 | | 모든 e2e에서 `errors` 빈 배열 | |
| B13 | 충족 | button/a 요소 사용 | 검증 e2e "B13"(Tab 순서), Enter/Space 이동 | |
| B14 | 충족 | | 검증 e2e "B14"(light, dark) | |
| B22 | 충족 | lp.ts 최소 단위 정수 계산 | AC22 테스트 | Q8 답으로 화면 계산에도 적용 |

## 인터페이스 불일치

없음. IF1 `myLp(data, lpa)`(행에 `mid`), `lpOpen(order)`, `lpUnf(data, lpa)`는 web/lib/lp.ts, IF2 `lpStats(data, lpa)`는 web/views/lp-stats.ts, IF3 `lpHome(data, lpa)`는 web/views/lp-home.ts에 있고 app.ts에서 `registerView('lp_home', …)`로 연결된다. IF4의 id 5개가 그대로 쓰인다. IF5 `stat(label, value, sub, o)`, `bannerWithAction(text, tone, actionHtml)`, `.stat .v.t-warn` 규칙이 스펙대로 있다. 데이터 필드 추가는 없다.

## 스펙 밖 변경

없음.

참고: styles.css에 IF5에 적힌 `.stat .v.t-warn` 말고도 `.banner-act`, `.banner-act .btn`, `.banner-act .btn:not(.p)`, `.lp-stats .x a`, `.lp-stats .x`, `.lp-sc .row`, `.lp-sc .muted` 규칙이 새로 더해졌다. R12가 "없는 규칙(요약 값 경고 강조 등)만 새 CSS 규칙으로 더한다"고 정했고, 이 규칙들은 배너 안 버튼 배치(AC13), Shortcuts 버튼 줄(AC17), 좁은 폭(B11), 명도 대비(B14)를 위한 새 규칙이라 스펙 항목에 연결된다. 기존 규칙은 바뀌지 않았다.

## 기존 코드 수정

- web/app.ts 31행: 기존 `import { CHAIN, GATE_CAND, LIQ_INST, LP_CAND }`에 `LPA`를 더함. 동작 변화 없음(IF3 연결에 필요).
- web/app.ts 67행: `import { lpHome }` 줄을 collateral import 두 줄 사이에 추가. 동작 변화 없음.

## 제외 항목 침범

없음. 승인 해제 배너 없음, 기존 `banner()`와 CSS 규칙 변경 없음, Offers·Positions·Wallet 화면 내용 없음, Activity 메뉴 없음, 화면 틀·메뉴·라우팅 변경 없음, 백엔드 연동 없음.

## 스펙 질문

1. AC21 "건수와 마켓 수는 정수 그대로 표시한다": 구현은 건수와 마켓 수를 `fmt(n, 0)`으로 표시해 1,000 이상이면 천 단위 쉼표가 붙는다(lp-stats.ts `int`, lp-home.ts `claimBannerText`). "정수 그대로"가 쉼표 없는 숫자를 뜻하는지, 소수 없는 정수(쉼표 포함)를 뜻하는지 정해 달라. 예시 데이터 범위(1000 미만)에서는 결과가 같아 판정에 반영하지 않았다.

## 사람 확인 요청

없음. 화면 항목(색조, 배너 톤, 폭, 명도 대비, 키보드 조작)은 E2E가 실제 Chrome에서 확인한다.

## 변이 분류 이의

없음. verify-report.md의 "다" 2건을 코드에서 직접 확인했다.
- web/lib/lp.ts:45 `if (d.e > MICRO_DIGITS)` → `if (false)`: `d.e > 6`이면 다음 줄 `10n ** BigInt(6 - d.e)`가 음수 지수로 RangeError를 던지므로 어느 입력에서도 예외를 던진다는 결과가 같다.
- web/lib/lp.ts:74 `x.order !== null && lpOpen(x.order)` → `true && lpOpen(x.order)`: `lpOpen(null)`이 false이므로 모든 입력에서 같은 값이다.

## 검증 agent에게 요청할 사항

없음

## 개발 agent에게 요청할 수정 사항

없음
