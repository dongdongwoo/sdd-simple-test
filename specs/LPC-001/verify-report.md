판정: PASS
회차: 1
차수: 0

# LPC-001 검증 리포트

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 통과 (1629개, 검증 추가 8개 포함) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run build` | 통과 (`npm run e2e`가 먼저 실행) |
| `npm run e2e` | 통과 (921개, 검증 추가 13개 포함) |
| `npx stryker run --mutate "web/app.ts:31-31,web/app.ts:67-67,web/app.ts:1656-1658,web/lib/lp.ts,web/views/components.ts:198-219,web/views/lp-home.ts,web/views/lp-stats.ts"` | 1차 전체 실행: 140개, 잡음 132(timeout 15 포함), 살아남음 8, 94.29% |
| `npx stryker run --mutate "web/lib/lp.ts:45-45,web/lib/lp.ts:74-74,web/views/lp-home.ts:43-46,web/views/lp-stats.ts:40-47"` | 검증 테스트 추가 뒤 살아남은 변이 줄만 재실행: 27개, 잡음 24, 살아남음 3 (이 부분 실행만의 점수 88.89%) |
| `git diff main...HEAD -- web/styles.css web/views/components.ts \| grep -E "^-[^-]"` | 0줄. 기존 함수와 CSS 규칙에서 지우거나 바꾼 줄이 없다(AC24) |

변이 대상은 `changed-ranges.sh main`의 출력 그대로다(위 첫 stryker 명령의 목록).

## 변이 테스트

변이 점수: 95.71% (전체 140, 잡음 134, 살아남음 6)
살아남은 변이 분류: 가 0건, 나 1건, 다 2건, E2E로 확인 3건, 범위 밖 0건

점수는 1차 전체 실행 결과에서 재실행으로 새로 잡힌 2건(아래 "가" 처리)을 반영해 고쳐 적었다. 기준 90 이상이다.

1차 실행의 "가" 2건(검증 테스트를 더해 재실행에서 잡힘)
- `web/views/lp-home.ts:46` `: ''` → `"Stryker was here!"`: 배너가 없을 때 머리·4칸·Shortcuts 사이에 다른 글자가 끼는 변이(AC14, AC19). test/lpc-001-verify.test.ts "AC19 AC14: 배너가 없을 때는…"가 잡는다.
- `web/views/lp-stats.ts:46` `'</div>'` → `""`: 4칸 격자 요소가 닫히지 않아 배너와 Shortcuts가 격자 안으로 들어가는 변이(R10, AC19, AC20). e2e/lpc-001.test.ts "AC3 AC19"도 잡지만 단위 테스트로도 "R10 AC20 AC19: lpStats와 lpHome의 div 여닫음…"을 더했다.

나
- `web/lib/lp.ts:45:43` 오류 메시지 `` `toMicroNum: …` `` → ``` `` ```: 소수 6자리를 넘는 금액(입력 계약 5.1 밖)에서만 달라지고, 바뀌는 것은 처리되지 않은 예외의 메시지(브라우저 콘솔)뿐이다. 스펙 5.1이 "앞단에서 검증한다"이므로 지침에 따라 테스트하지 않고 스펙 질문으로도 올리지 않는다.

다
- `web/lib/lp.ts:45:7` `if (d.e > MICRO_DIGITS)` → `if (false)`: 계약 안(소수 6자리 이내)에서는 `d.e ≤ 6`이라 원래 조건도 거짓이다. `d.e > 6`이면 다음 줄 `10n ** BigInt(6 - d.e)`의 지수가 음수라 RangeError를 던지므로 어느 입력에서도 "예외를 던진다"는 결과가 같다(메시지만 다르며 그것은 위 "나"의 변이다).
- `web/lib/lp.ts:74:33` `x.order !== null && lpOpen(x.order)` → `true && lpOpen(x.order)`: `lpOpen(null)`은 `order !== null &&`로 시작해 항상 false이므로 두 식은 모든 입력에서 같은 값이다. 앞의 null 비교는 TypeScript 타입 좁히기용이다(품질 지적 2).

E2E로 확인
- `web/app.ts:1657:25` `{ render: … }` → `{}`, `web/app.ts:1657:35` `render` → `() => undefined`, `web/app.ts:1657:14` `'lp_home'` → `""`: 셋 다 lp 역할의 Home이 그려지지 않는 변이다. e2e/lpc-001.test.ts "AC3 AC19"(h1 "Home"과 요소 순서), e2e/lpc-001-verify.test.ts 전체(`#view .lp-stats` 대기)가 잡는다. 단위 테스트 명령만 돌리는 변이 실행에서는 살아남는다.

## E2E 테스트

추가한 흐름(e2e/lpc-001-verify.test.ts)
- AC13: lp 역할로 Home을 열고 수령 안내 배너의 글자색이 `--warn`, 배경이 `--warn-bg`이며 [Go to Positions](.btn.sm)가 같은 배너 요소 안에 있는지 확인(라이트, 다크)
- AC15, AC18, 6장(같은 버튼 반복): 개발 테스트가 보지 않은 조작 조합(Shortcuts Positions 클릭, Wallet Enter, Offers Enter, Go to Positions·Positions·Wallet Space)을 세 번씩 실행해 매번 같은 화면 주소로 이동
- B13: Tab 키만으로 Deposit / Withdraw → Go to Positions → Shortcuts 3개 순서로 포커스 이동
- B10, B11: 폭 1280px, 400px에서 #view 안 요소가 부모나 영역 밖으로 넘치지 않고 영역 안·문서 가로 스크롤이 없음
- B14: 라이트, 다크 테마에서 #view 안 글자(경고 색조 값, 보조 줄, 배너, 버튼, 안내 문구) 명도 대비 4.5:1 이상
- B12: 위 모든 흐름에서 콘솔 오류 없음

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/views/lp-home.ts `lpHome`, web/views/lp-stats.ts `lpStats` | `lpHome`이 `lpSummary`를 계산하고, 안에서 부르는 `lpStats`도 같은 계산을 다시 한다. 결과는 같고(AC20) 조회 전용이라 동작 영향은 없다 |
| 2 | 하 | web/lib/lp.ts:74 `unfMicro` | `x.order !== null && lpOpen(x.order)`의 앞 비교는 `lpOpen`이 이미 하는 null 검사와 겹친다. 타입 좁히기 때문이며 결과는 같다(변이 "다") |
| 3 | 하 | web/app.ts:67 | `import { lpHome }`이 collateral 관련 import 두 줄 사이에 끼어 있다. 스타일 문제다 |

## 테스트 이의 답변

없음 (dev-notes.md에 테스트 이의가 없다)

## 추가하거나 고친 테스트 파일

- test/lpc-001-verify.test.ts (새 파일)
  - 불변식 3개(씨앗 고정 300개 입력, 실패 시 씨앗과 입력 JSON 출력): 4칸 값이 정확한 최소 단위 합계를 한 번 반올림한 값(AC7, AC10, AC11, AC12, AC13, AC14, AC21, AC22, AC23, AC25) / 마켓·행 순서를 섞거나 다른 기관 행을 빼도 Home HTML이 같고 같은 입력은 같은 결과, Home이 4칸 부품 결과를 담음(AC1, AC20, AC22) / 마켓별 합계의 합이 전체 합계(AC7, AC11, AC22)
  - 고정 입력: 0.1 + 0.2 잔량, 큰 금액 + 소수(AC22)
  - 6장 order null인 Active·Matured 행이 Positions (active), Claimable에 들어감
  - AC19 AC14 배너 없을 때 순서, AC16 AC19 EX11 Revoked일 때 배너 포함 순서
  - R10 AC20 AC19 4칸 부품과 Home의 div 여닫음
- e2e/lpc-001-verify.test.ts (새 파일, 위 E2E 목록)

개발 담당의 test/lpc-001.test.ts, e2e/lpc-001.test.ts는 고치지 않았다.

## 스펙 질문

1. AC21 "건수와 마켓 수는 정수 그대로 표시한다"의 뜻: 지금 구현은 건수와 마켓 수도 `fmt(n, 0)`(en-US 천 단위 쉼표)로 표시한다. 열린 오퍼가 1,000건이면 보조 줄이 `USDC not yet taken · 1,000 open offer(s)`, Matured 행의 마켓이 1,000개면 `USDC · 1,000 market(s)`와 배너 `… in 1,000 market(s). …`가 된다. "정수 그대로"가 쉼표 없는 `1000`을 뜻하는지, 소수 없이 표시한다는 뜻(지금 동작)인지 정해 달라. 위치: web/views/lp-stats.ts `int`, web/views/lp-home.ts `claimBannerText`.
2. (dev-notes "구현에서 정한 사항"에서 옮김) "Deposit / Withdraw"는 `href="#/lp_wallet"` 링크로, [Go to Positions]와 Shortcuts 버튼은 `data-nav`로 이동한다. 스펙은 이동할 화면만 정했고 이동 방식은 FND-001에 맡겼다(AC6, AC15, AC18). 이대로 두는가?
3. (dev-notes "구현에서 정한 사항"에서 옮김) 새 CSS 규칙 `.banner-act`, `.banner-act .btn`, `.banner-act .btn:not(.p){color:var(--ink)}`, `.lp-stats .x a`(링크 색 inherit, 밑줄), `.lp-sc .row`, `.lp-sc .muted`, `.lp-stats .x`를 더했다. 특히 배너 안 [Go to Positions] 글자색이 `--warn`이 아니라 `--ink`이다. 스펙은 배너 톤(`--warn`, `--warn-bg`)과 `.btn.sm`만 정했다. 이대로 두는가?
4. (dev-notes "구현에서 정한 사항"에서 옮김) `bannerWithAction`이 `banner ${tone}` 뒤에 `banner-act` class를 더하고 글자를 `<span class="banner-text">`로 감싼다. IF5는 함수 이름·인자만 [추정]으로 정했다. 이대로 두는가?
5. IF5 `stat`의 `sub`·`o` 생략, `bannerWithAction`의 `actionHtml` 빈 값, 범위 밖 `tone` 값(spec-review.md 부록 A·B `미정` 칸, 4-1, 4-2): 스펙에 답이 없어 테스트하지 않았다. 지금 구현은 `o` 생략 시 강조 없음, `tone`은 타입으로 막힌다.

(dev-notes의 "소수 6자리 초과 금액은 `toMicroNum`이 예외를 던진다"는 입력 계약 5.1 밖이고 스펙이 그때의 표시를 정하지 않는다고 적어 두었으므로 질문으로 올리지 않는다.)
