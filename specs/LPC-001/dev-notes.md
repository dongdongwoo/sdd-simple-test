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
| AC21 | `web/lib/lp.ts` `fmtMicro`, 건수·마켓 수는 `web/views/lp-stats.ts` `int`(`fmt(n, 0)`), `web/views/lp-home.ts` `claimBannerText` | "AC21 EX12", "AC21: fmtMicro…", "EX14", "EX15", test/lpc-001-change.test.ts "AC21 EX18", "AC21: 배너 문구…" |
| AC22 | `web/lib/lp.ts` `toMicroNum`, `sumMicro`, `unfMicro` | "AC22: toMicroNum…", "EX14", "EX15", "EX16", "AC25 EX17" |
| AC23 | `web/views/lp-stats.ts`(`LP_STATS_TEXT.ready`) | "EX4", "EX7", "EX13", "EX6" |
| AC24 | `web/views/components.ts`, `web/styles.css`에 추가만 함 | "AC24" |
| AC25 | `web/lib/lp.ts` `lpUnf` | "AC25 EX17" |
| AC26 | `web/views/lp-stats.ts`(보조 줄 글자에 별도 요소·class 없음) | "AC26", e2e "AC12 AC26" |
| AC27 | `web/views/components.ts` `stat`, `web/views/lp-stats.ts`(`esc(lpa.wallet)`) | "AC27", "6장: LPA.name, LPA.wallet…" |
| AC28 | `web/views/components.ts` `bannerWithAction(text, tone: Exclude<Tone, 'info'>, actionHtml)` | "AC28" |
| AC29 | `web/views/lp-stats.ts`(링크 `href="#/lp_wallet"`), `web/views/lp-home.ts` `navButton`(`type="button"`, `data-nav`), `web/app.ts`의 기존 hashchange·`data-nav` 처리 | test/lpc-001-change.test.ts "AC29", e2e/lpc-001.test.ts "AC6 AC15 AC18" |
| AC30 | `web/styles.css` `.banner-act .btn:not(.p)`, `.lp-stats .x a` | test/lpc-001-change.test.ts "AC30 IF5", e2e/lpc-001-change.test.ts "AC30"(라이트·다크) |
| AC31 | `web/views/components.ts` `bannerWithAction` | test/lpc-001-change.test.ts "AC31" |
| AC32 | `web/views/components.ts` `stat`(`o: StatOptions = {}`, `sub: string` 필수) | test/lpc-001-change.test.ts "AC32"(2개, 하나는 `@ts-expect-error`) |
| AC33 | `web/views/components.ts` `bannerWithAction` | test/lpc-001-change.test.ts "AC33"(2개, 하나는 `@ts-expect-error`) |

IF1~IF5의 이름, 위치, id, 선택자는 test/lpc-001-change.test.ts "IF1 IF2 IF3 IF4", "AC30 IF5"가 본다. IF3의 `lp_home` 연결은 e2e/lpc-001.test.ts "AC3 AC19"가 동작으로 본다(재작업 1회차 품질 지적 1).

화면 연결: `web/app.ts`에 `registerView('lp_home', { render: (c) => lpHome(c.data, LPA) })`를 더했다(IF3).

## 실행한 명령과 결과

- `npm run typecheck`: 통과
- `npm run lint`: 통과
- `npm test`: 1621개 모두 통과(이 스펙 34개 포함)
- `npm run build`: 통과
- `npm run e2e`: 908개 모두 통과(이 스펙 12개 포함)
- `node --import tsx --test --test-concurrency=1 e2e/lpc-001.test.ts`: 12개 모두 통과

### 스펙 변경(Q13~Q18 반영) 후

- `npm run typecheck`: 통과
- `npm run lint`: 통과
- `npm test`: 1639개 모두 통과(test/lpc-001-change.test.ts 10개 추가)
- `npm run build`: 통과
- `node --import tsx --test --test-concurrency=1 e2e/lpc-001-change.test.ts`: 2개 모두 통과
- `npm run e2e`: 923개 모두 통과(e2e/lpc-001-change.test.ts 2개 포함)

### 재작업 1회차 후

- `npm run typecheck`: 통과
- `npm run lint`: 통과
- `npm test`: 1644개 모두 통과
- `npx stryker run --mutate "web/app.ts:1657-1657"`: 초기 실행 통과, 변이 3개 모두 살아남음(단위 테스트로 잡지 않는 화면 연결 변이, E2E로 확인)
- `npm run e2e`(빌드 포함): 924개 모두 통과

## 스펙 변경 조치 내역

변경 확인: `git diff 2004684 HEAD -- specs/LPC-001/spec.md`. 모든 답이 "현재 구현대로"라 코드는 고치지 않았다.

| 스펙 항목 | 조치 |
|---|---|
| R11, AC21, EX18(Q13: 건수·마켓 수의 천 단위 쉼표) | 테스트만 추가("AC21 EX18", "AC21: 배너 문구…") |
| AC29, 5.2(Q14: 컨트롤별 이동 방식) | 테스트만 추가("AC29") |
| AC30, IF5(Q15: 더한 CSS 규칙, 배너 안 버튼 글자색 `--ink`) | 테스트만 추가("AC30 IF5", e2e "AC30" 라이트·다크) |
| AC31, IF5(Q16: `bannerWithAction` HTML 구조) | 테스트만 추가("AC31") |
| AC32, AC33, 6장(Q17: 인자 생략·빈 값) | 테스트만 추가("AC32" 2개, "AC33" 2개) |
| IF1~IF5 [추정] 해제(Q18: 이름·위치·id·선택자) | 테스트만 추가("IF1 IF2 IF3 IF4") |
| 0장 검토 요약 | 변경 없음(문서 요약) |

## 재작업 조치 내역

### 1회차 (verify-report.md 회차 1, 차수 1)

| 번호 | 조치 내용 |
|---|---|
| 1 (중) | test/lpc-001-change.test.ts "IF1 IF2 IF3 IF4"에서 `web/app.ts` 소스 글자를 읽어 `/registerView\('lp_home',/`로 맞춰 보던 두 줄을 지웠다. Stryker 계측 뒤에도 깨지지 않도록 IF3은 `typeof lpHome === 'function'`으로 함수 존재만 보고, `lp_home` 연결은 e2e/lpc-001.test.ts "AC3 AC19"(lp 역할에서 `#/lp_home`과 Home 제목·구성 확인)가 동작으로 본다. 제품 코드는 바꾸지 않았다. `npx stryker run --mutate "web/app.ts:1657-1657"`이 초기 실행을 통과해 끝까지 도는 것을 확인했다(3건 살아남음, 리포트의 "E2E로 확인" 분류와 같다) |
| 2~4 (하) | 지시대로 고치지 않았다 |

## 테스트 이의

없음

## 검증 담당에게 알릴 것

없음

## 구현에서 정한 사항

- 소수 6자리를 넘는 금액(입력 계약 밖, 5.1)이 들어오면 `toMicroNum`이 예외를 던진다. 기존 `web/lib/lps.ts` `toMicro`와 같은 처리다. 계약 밖이라 표시를 정하지 않았으므로 조용히 잘라 다른 값을 보이는 것보다 보수적이라고 봤다. 이 동작을 고정하는 화면 테스트는 두지 않았다(`toMicroNum` 단위 테스트 한 줄만 있다).

## 스펙과 다르게 구현한 부분

없음
