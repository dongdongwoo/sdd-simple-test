# LPC-001 개발 노트

## AC별 구현 위치

단위 테스트는 `test/lpc-001.test.ts`, E2E 테스트는 `e2e/lpc-001.test.ts`다. 테스트 이름 앞에 AC ID를 적었다.

| AC | 구현 | 테스트 |
|---|---|---|
| AC1 | `web/lib/lp.ts` `myLp`, `lpSummary` | test/lpc-001.test.ts "AC1 EX8" |
| AC2 | `web/lib/lp.ts` `myLp`(`x.lp === lpa.lp`) | "AC2 EX9", "IF1: myLp…" |
| AC3 | `web/views/lp-home.ts` `lpHome`(`pageHead`) | "AC3", e2e "AC3 AC19" |
| AC4 | `web/views/lp-stats.ts` `lpStats`, `web/lib/lp.ts` `fmtMicro` | "AC4 AC5 EX1" |
| AC5 | `web/views/lp-stats.ts` | "AC4 AC5 EX1" |
| AC6 | `web/views/lp-stats.ts`(`<a href="#/lp_wallet" id="lp-stat-wallet-link">`), 이동은 `web/app.ts`의 기존 hashchange 처리 | "AC6 IF4", e2e "AC6 AC15 AC18" |
| AC7 | `web/lib/lp.ts` `lpOpen`, `unfMicro`, `web/views/lp-stats.ts` | "AC7 AC8 EX2", "AC7 AC9 EX10", "AC25 EX17" |
| AC8 | `web/lib/lp.ts` `lpOpen` | "AC8" |
| AC9 | `web/lib/lp.ts` `lpOpen`(만료일을 보지 않음) | "AC7 AC9 EX10" |
| AC10 | `web/lib/lp.ts` `lpSummary`, `web/views/lp-stats.ts` | "AC10 EX3" |
| AC11 | `web/lib/lp.ts` `lpSummary`(`claimMarkets`) | "AC11 AC12 AC23 EX4", "AC11 AC13 AC23 EX7", "AC11: recv 0…" |
| AC12 | `web/views/components.ts` `stat`(`o.warn`), `web/styles.css` `.stat .v.t-warn`, `web/views/lp-stats.ts`(`claimRows > 0`) | "AC12: 경고 색조는…", "AC12 AC14 AC23 EX13", e2e "AC12 AC26"(라이트·다크) |
| AC13 | `web/views/lp-home.ts` `claimBannerText`, `bannerWithAction` 호출(`claimMicro > 0`) | "AC13 AC15 AC16 EX5", "EX15", "EX16" |
| AC14 | `web/views/lp-home.ts` | "AC12 AC14 AC23 EX13", "AC14: 아주 작은 양수…", "EX6" |
| AC15 | `web/views/lp-home.ts`(`data-nav="lp_lending"`), 이동은 `web/app.ts`의 기존 `data-nav` 처리 | "AC13 AC15 AC16 EX5", e2e "AC6 AC15 AC18" |
| AC16 | `web/views/lp-home.ts`(승인 해제 배너를 그리지 않음, `lpList`를 읽지 않음) | "AC16 AC19 EX11" |
| AC17 | `web/views/lp-home.ts` | "AC17 AC18 IF4" |
| AC18 | `web/views/lp-home.ts`(`data-nav`) | "AC17 AC18 IF4", e2e "AC6 AC15 AC18" |
| AC19 | `web/views/lp-home.ts` `lpHome` | "AC19", e2e "AC3 AC19" |
| AC20 | `web/views/lp-home.ts`(`lpStats` 결과를 그대로 이음) | "AC20" |
| AC21 | `web/lib/lp.ts` `fmtMicro` | "AC21 EX12", "AC21: fmtMicro…", "EX14", "EX15" |
| AC22 | `web/lib/lp.ts` `toMicroNum`, `sumMicro`, `unfMicro` | "AC22: toMicroNum…", "EX14", "EX15", "EX16", "AC25 EX17" |
| AC23 | `web/views/lp-stats.ts`(`LP_STATS_TEXT.ready`) | "EX4", "EX7", "EX13", "EX6" |
| AC24 | `web/views/components.ts`, `web/styles.css`에 추가만 함 | "AC24" |
| AC25 | `web/lib/lp.ts` `lpUnf` | "AC25 EX17" |
| AC26 | `web/views/lp-stats.ts`(보조 줄 글자에 별도 요소·class 없음) | "AC26", e2e "AC12 AC26" |
| AC27 | `web/views/components.ts` `stat`, `web/views/lp-stats.ts`(`esc(lpa.wallet)`) | "AC27", "6장: LPA.name, LPA.wallet…" |
| AC28 | `web/views/components.ts` `bannerWithAction(text, tone: Exclude<Tone, 'info'>, actionHtml)` | "AC28" |

화면 연결: `web/app.ts`에 `registerView('lp_home', { render: (c) => lpHome(c.data, LPA) })`를 더했다(IF3).

## 실행한 명령과 결과

- `npm run typecheck`: 통과
- `npm run lint`: 통과
- `npm test`: 1621개 모두 통과(이 스펙 34개 포함)
- `npm run build`: 통과
- `npm run e2e`: 908개 모두 통과(이 스펙 12개 포함)
- `node --import tsx --test --test-concurrency=1 e2e/lpc-001.test.ts`: 12개 모두 통과

## 테스트 이의

없음

## 검증 담당에게 알릴 것

없음

## 구현에서 정한 사항

- 소수 6자리를 넘는 금액(입력 계약 밖, 5.1)이 들어오면 `toMicroNum`이 예외를 던진다. 기존 `web/lib/lps.ts` `toMicro`와 같은 처리다. 계약 밖이라 표시를 정하지 않았으므로 조용히 잘라 다른 값을 보이는 것보다 보수적이라고 봤다. 이 동작을 고정하는 화면 테스트는 두지 않았다(`toMicroNum` 단위 테스트 한 줄만 있다).
- "Deposit / Withdraw"는 `href="#/lp_wallet"` 링크로 두고 이동은 브라우저 주소 변경(기존 hashchange 처리)에 맡겼다. 버튼([Go to Positions], Shortcuts)은 기존 `data-nav` 속성으로 이동한다. 둘 다 FND-001이 제공하는 이동 방법이다.
- 버튼이 든 배너 안 버튼의 여백, 링크 밑줄, 보조 줄 줄바꿈, Shortcuts 버튼 줄 배치는 새 CSS 규칙(`.banner-act`, `.lp-stats .x`, `.lp-sc`)으로 더했다. 기존 규칙은 바꾸지 않았다.
- `bannerWithAction`은 `banner ${tone}` 뒤에 `banner-act` class를 더하고 글자는 `<span class="banner-text">`로 감싼다.

## 스펙과 다르게 구현한 부분

없음
