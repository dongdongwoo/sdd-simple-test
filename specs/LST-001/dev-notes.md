# LST-001 개발 노트

## AC별 구현 위치

공통 파일
- 계산과 저장 검사: `web/lib/settings.ts` (`LstData`와 필드 타입, `SettingsState`, `SettingsPayload`, `CheckItem`, `pendingSettings`, `activeLltvs`, `marketsText`, `removalPending`, `issuerText`, `walletOf`, `settingsCheck`)
- 화면: `web/views/settings.ts` (`settingsHtml`, `LST_IDS`, `lstRemoveId`, `LST_ACTIONS`, `LST_COLLAT_COLUMNS`, `LST_FEE_COLUMNS`, `LST_HIST_COLUMNS`, `LST_TEXT`). FND-001 공통 부품 `pageHead`, `button`, `table`, `badge`를 쓴다
- 화면 등록과 연결: `web/app.ts` (`registerView('settings', ...)`, 동작 `lst-request-change`, `lst-add-collateral`, `lst-remove-collateral`을 빈 동작으로 등록)
- 배치: `web/styles.css` (LST-001 절: `.banner.info`, `.lst-card` 카드 제목 줄 · 설명 문구 여백, Fees · 이력 표의 긴 글자 칸 줄바꿈)

단위 테스트: `test/lst-001.test.ts`, E2E 테스트: `e2e/lst-001.test.ts`

| AC | 구현 | 단위 테스트(이름 앞부분) | E2E |
|---|---|---|---|
| AC1 | views `settingsHtml`(pageHead, button primary) | AC1 | AC1 AC2 AC7 AC13 |
| AC2 | views `LST_ACTIONS.request`, app.ts 빈 동작 등록 | AC2 | AC1 AC2 AC7 AC13 |
| AC3 | lib `pendingSettings`, views `bannerHtml` | AC3 EX1, AC3 EX2 | |
| AC4 | lib `pendingSettings` | AC4 EX3, AC4 EX4 | |
| AC5 | 배너 외 잠금 표시 없음 | AC5 | |
| AC6 | views `LST_COLLAT_COLUMNS`, `collatRow` | AC6 EX8, AC6(순서), AC6(빈 배열) | |
| AC7 | views 카드 머리 `button('+ Add collateral')`, app.ts 빈 동작 | AC7 | AC1 AC2 AC7 AC13 |
| AC8 | lib `issuerText` | AC8 AC9 AC10 AC11 AC13 EX5 EX6 EX7 | |
| AC9 | lib `issuerText` | 같음, AC9 | |
| AC10 | views `${c.max}%` 등 | 같음, AC10 EX10 | |
| AC11 | lib `activeLltvs`, `marketsText` | 같음, AC11 EX9, AC11(Unregistered) | |
| AC12 | lib `removalPending`, views `collatRow` | AC12 EX11, AC12(다른 요청) | |
| AC13 | views `collatRow`(배지 · Remove 버튼), app.ts 빈 동작 | AC8…EX7, AC13 EX12 | AC1 AC2 AC7 AC13 |
| AC14 | views `feesCard`, `LST_FEE_COLUMNS` | AC14 | |
| AC15 | views `feesCard`(`num`, `LST_TEXT.notCharged`) | AC15 EX13, AC15 EX14, AC15(천 단위) | |
| AC16 | views `LST_TEXT.feeNote` | AC16 EX36 | |
| AC17 | lib `walletOf`, views `feesCard` | AC17 EX15, EX16, EX28, 대소문자 · 공백, 첫 지갑 | AC30 AC31(고정폭) |
| AC18 | views `minimumsCard` | AC18 EX17 | |
| AC19 | views `historyCard`, `LST_HIST_COLUMNS` | AC19 EX18 | |
| AC20 | views `historyCard`(`LST_TEXT.histEmpty`) | AC20 EX19 | |
| AC21 | views `LST_TEXT.histNote` | AC21 | |
| AC22 | lib `settingsCheck`(스프레드로 덮어씀, 입력 불변) | AC22(불변), AC22(g 일부), AC24 AC25 AC22 EX25 | |
| AC23 | lib `settingsCheck` collat | AC23 AC33 EX21~EX24, AC23(Active만) | |
| AC24 | lib `settingsCheck` fees | AC24 AC25 EX25~EX27, AC24(경계 0) | |
| AC25 | lib `settingsCheck` fees, `walletOf` | 같음, AC25 EX29, AC25(공백) | |
| AC26 | lib `settingsCheck` mins | AC26 AC27 EX30, EX31 | |
| AC27 | lib `settingsCheck` mins(`limits` 읽지 않음) | AC26 AC27 EX31, AC27(getter 덫) | |
| AC28 | views 모든 데이터 값 `esc()` | AC28 EX20, AC28(모든 값), AC28(globals) | |
| AC29 | Borrow limits 카드 없음 | AC29 | |
| AC30 | views `<div class="banner info">`, styles `.banner.info` | AC30 | AC30 AC31(light, dark) |
| AC31 | views `td.b`, `td.mono`, `span.mono` | AC31 | AC30 AC31(light, dark) |
| AC32 | lib `settingsCheck` collat 범위 원소 | AC23 AC32 EX32, EX33, AC32(여러 경우) | |
| AC33 | 같음 | AC23 AC33 EX21~EX24, AC33(경계 안쪽) | |
| AC34 | views `num`(-0을 0으로) | AC34 EX34, AC34(fee, minLend) | |
| AC35 | views `num` → `fmt` | AC35 EX35, AC35(lenderFee, minBorrow) | |

공통 기준: B10(1280px 표 영역 가로 스크롤 없음), B11(400px 문서 가로 스크롤 없음), B12(콘솔 오류 없음)는 `e2e/lst-001.test.ts`에서 확인한다.

## 실행한 명령과 결과

- `npm test`: 통과 (967개 통과, 0 실패)
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run e2e`: 통과 (487개 통과, 0 실패)
- `npx stryker run --mutate web/lib/settings.ts,web/views/settings.ts`: 변이 점수 96.51 (기준 90 이상). lib 99.28, views 93.33. 살아남은 변이 9개는 `payload?.` 선택 연결(형식 계약상 `collat_remove`에는 `payload`가 있다), 카드 class 이름(`lst-card` 등, 배치용), [Remove] id 함수(`lstRemoveId`, 구현에서 정한 값이라 단위 테스트로 고정하지 않고 E2E에서 상수로 누른다)이다

## 테스트 이의

없음

## 검증 담당에게 알릴 것

- AC2, AC7, AC13의 버튼 연결은 동작 이름(`LST_ACTIONS`)을 app.ts에 빈 동작으로 등록해 두었다. 등록되지 않은 `data-action`을 누르면 app.ts가 예외를 던지므로(콘솔 오류) 빈 동작이 필요하다. LST-002 · LST-003은 같은 이름으로 `registerAction`을 다시 불러 모달을 연다.
- AC28의 마켓 `lltv`는 화면에 `Math.min`을 거쳐 숫자로만 들어간다. 숫자가 아닌 값이면 `NaN`으로 보이며 HTML 요소는 생기지 않는다(형식 이탈은 5.1 범위 밖).

## 구현에서 정한 사항

- 모듈 위치와 `state` 형식: 5.2의 `[추정]`대로 `web/lib/settings.ts`의 `settingsCheck(payload, state)`, `state = { globals, limits?, treasury, markets }`로 두었다. `limits`는 읽지 않으므로 선택 항목으로 두었다.
- 버튼 고정 id와 동작 이름: `lst-request-change`, `lst-add-collateral`, `lst-remove-{행 순번}`(1부터), 동작 `lst-request-change`, `lst-add-collateral`, `lst-remove-collateral`(`data-value` = 담보 `a`). CLAUDE.md의 고정 id 규칙에 맞추고, 기존 `liq-remove-{n}`처럼 행 순번을 쓴다(담보 이름은 id에 넣기에 글자 제한이 없다). 테스트는 상수(`LST_IDS`, `lstRemoveId`, `LST_ACTIONS`)로만 참조한다.
- 배너 색조: FND-001 `banner()` 부품은 `info` 색조를 받지 않는다. 기존 함수를 고치지 않고 같은 마크업(`<div class="banner info">`)을 화면에서 쓰고 `styles.css`에 기존 토큰(`--info-bg`, `--info`)으로 `.banner.info`를 더했다.
- Fee recipient · Wallet, Minimums의 라벨-값 줄은 기존 Dashboard · Position Detail의 `kv-row` 마크업을 따랐다. Fees 설명 문구와 이력 안내 문구는 `<p class="muted">`로 두었다.
- 1280px에서 Fees 표와 이력 표가 표 영역 안에서 가로로 넘쳐(B10), Fees 표 Charged on · Paid by 칸과 이력 표 Change · Applies from 칸만 줄바꿈을 허용했다(최소 폭 140px).
- `walletOf`는 스펙대로 `feeTo`만 앞뒤 공백을 지우고, 지갑 `addr`는 지우지 않고 대소문자만 무시해 비교한다.

## 스펙과 다르게 구현한 부분

없음
