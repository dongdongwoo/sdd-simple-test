# MKT-001 개발 노트

## AC별 구현 위치

공통 파일
- 계산: `web/lib/markets.ts` (`MktData`, `MktFilter`, `defaultMktFilter`, `mktFilterFromUi`, `mktDday`, `mktDdl`, `marketStatus`, `collatOf`, `pausedNow`, `delayCounted`, `mktOracleBadge`, `isMktWarn`, `mktPending`, `activePositions`, `utilizationText`, `collateralOptions`, `normalizeMktFilter`, `filterMarkets`). 이용률은 `web/lib/dashboard.ts`의 `dec`로 정확한 정수를 만들어 정수 나눗셈으로 구한다
- 화면: `web/views/markets.ts` (`marketsHtml`, `marketsResultsHtml`, `MKT_TABS`, `MKT_IDS`, `MKT_ACTIONS`, `MKT_COLUMNS`, `MKT_GATES_PLACEHOLDER`). FND-001 공통 부품 `pageHead`, `button`, `tabs`, `filters`, `results`, `table`, `badge`를 쓴다
- 화면 등록과 동작: `web/app.ts` (`registerView('markets', { tabs, render, results })`, 동작 `mkt-q`, `mkt-col`, `mkt-st`, `mkt-ex`, `mkt-bl`, `mkt-open`). 필터 값은 `ui['mkt']`
- 배치: `web/styles.css` (MKT-001 절: `.mkt-card` 표 여백 · 글자 크기 · 줄바꿈 칸, Market 칸 링크). 행 강조와 스위치는 기존 `tr.hl-warn td`(`--warn-bg`), `.sw`, `.pend`를 쓴다

단위 테스트: `test/mkt-001.test.ts`, E2E 테스트: `e2e/mkt-001.test.ts`

| AC | 구현 | 단위 테스트 | E2E |
|---|---|---|---|
| AC1 | views `marketsHtml`(pageHead, button primary, tabs) | AC1 | AC1 AC20 EX1 |
| AC2 | views `+ Register market`에 동작 없음(id `mkt-register`) | AC2 | AC2 |
| AC3 | views `marketsHtml` Gates 분기("Not built yet.") | AC3 | AC3 AC4 AC21 AC44(1) |
| AC4 | 같음 | AC4 | 같음 |
| AC5 | lib `filterMarkets`(Unregistered 제외) | AC5 AC6 AC19 EX1, AC5 EX21 6장 | AC1 AC20 EX1 |
| AC6 | lib `filterMarkets`(정렬 없음), FND-001 `table`(페이지 나눔 없음) | AC5 AC6 AC19 EX1, AC6 | 같음 |
| AC7 | lib `marketStatus` | AC7 EX20, AC7 6장 | AC38 AC47 EX20 |
| AC8 | lib `marketStatus`, `mktDday`(공통 문서 8장 반올림 규칙) | AC8 EX24, EX2 행 | |
| AC9 | lib `marketStatus` | AC9 | |
| AC10 | views Status 칸 `badge` | AC10 | |
| AC11 | lib `filterMarkets`(`addr`만, 소문자 비교, 자르지 않음) | AC11 EX16 EX17 EX18 EX26 | AC12 |
| AC12 | FND-001 `filters`/`results`, app.ts `refreshResults` | AC12 | AC12 |
| AC13 | lib `collateralOptions` | AC13 EX8 | |
| AC14 | lib `filterMarkets` | AC14 EX9 | |
| AC15 | lib `MKT_STATUS_OPTIONS`, `filterMarkets` | AC15 EX10 EX11 EX12 | |
| AC16 | lib `MKT_ONOFF_OPTIONS`, `filterMarkets`(저장 값) | AC16 EX15 | AC45 |
| AC17 | 같음 | AC17 EX13 EX14 | AC45 |
| AC18 | lib `filterMarkets`(AND) | AC18 EX19 | AC3 AC4 AC21 |
| AC19 | views `marketsResultsHtml` h2 | AC19 6장 등 | 여러 테스트 |
| AC20 | lib `defaultMktFilter`, `mktFilterFromUi` | AC20 | AC1 AC20 EX1 |
| AC21 | app.ts `ui['mkt']`(탭 전환 `setTab`은 ui를 비우지 않음) | AC21 | AC3 AC4 AC21 AC44(1) |
| AC22 | views `MKT_COLUMNS` | AC22 | |
| AC23 | views `marketCell` | EX2 행, AC38 AC47 EX20 | |
| AC24 | views Collateral 칸, lib `collatOf` | EX2, EX3, EX7 행, AC24 AC29 5.1 | |
| AC25 | views `${lltv}%` | EX2 행, AC25 | |
| AC26 | lib `mktDdl` | EX2~EX6 행, AC26 | |
| AC27 | lib `utilizationText`, views `fmt` | AC27 EX27, AC27(— · fmt), EX2~EX7 행 | |
| AC28 | lib `activePositions` | AC28, EX2~EX7 행 | |
| AC29 | views Oracle 칸 | AC24 AC29 5.1 | |
| AC30 | lib `mktOracleBadge` | EX3 행, AC30 | |
| AC31 | lib `delayCounted` | EX7 행, AC30 AC31 AC32 EX22, EX23 | |
| AC32 | 같음 | 같음 | |
| AC33 | lib `isMktWarn`, views class `hl-warn`, styles `tr.hl-warn td` | AC33 AC39, EX3, EX7 행, EX23 | AC33 AC39(라이트 · 다크) |
| AC34 | views `switchCell`(`role="switch"`, `aria-checked`, On/Off, `disabled`) | EX3 행, AC34 AC12(Q12), AC34 AC36 | AC41 AC47(Tab 순서에 스위치 없음) |
| AC35 | views `switchCell` "—" | AC35, EX2 행 | |
| AC36 | views 칸 `data-action="noop"`, 스위치 `disabled` | AC34 AC36 | AC37 AC36 |
| AC37 | views 행 `data-action="mkt-open"`, app.ts `navigate('market', id)` | AC37 AC41 | AC37 AC36, AC42 |
| AC38 | views Pending 행은 `data-action` 없음 | AC38 AC47 EX20 | AC38 AC47 EX20 |
| AC39 | views class `hl-warn` | AC33 AC39 | AC33 AC39 |
| AC40 | lib `mktPending`, views `.pend`(New Borrow Blocked 칸만) | AC40 EX25, AC40 | AC38 AC47 EX20 |
| AC41 | views 이름 링크 `<a href="#/market/…">`, 행에 tabindex 없음 | AC37 AC41 | AC41 AC47 |
| AC42 | FND-001 메뉴 · 화면 이동이 `ui`를 비움 | | AC42 |
| AC43 | FND-001 `resolveRoute`(주소의 탭만 복원) | | AC43 |
| AC44 | FND-001 `setTab`(replace), `resolveTab` | | AC3 AC4 AC21 AC44(1), AC44(2) |
| AC45 | FND-001 `onChange` 필터 묶음 분기(`refreshResults`) | | AC45 |
| AC46 | FND-001 `composing` 처리 | | AC46 |
| AC47 | views Pending 행 이름은 글자 | AC38 AC47 EX20 | AC38 AC47 EX20 |
| AC48 | app.ts `onClick`(동작 요소 안 링크는 브라우저 링크 처리) | | AC48 |
| AC49 | 같음(수정 키 · 가운데 버튼은 브라우저 기본 동작) | | AC49 |

## 실행한 명령과 결과

- `npm test`: 통과(808개)
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run build`: 통과
- `npm run e2e`: 통과(444개, MKT-001 16개 포함). 첫 실행에서 FND-001의 B10 검사(`e2e/fnd-001-verify.test.ts`)가 1280px에서 Markets 표가 표 영역보다 넓다고 실패해, `.mkt-card`의 글자 크기를 12px로 하고 Collateral · Oracle · Borrowed / Supplied 칸을 줄바꿈 가능하게 해 고쳤다
- 변이 테스트: 실행하지 않음(개발 절차의 명령 목록 밖)

## 테스트 이의

없음

## 검증 담당에게 알릴 것

- 기존 `matchText`(FND-001 R23)는 검색어 앞뒤 공백을 자르지만 AC11은 자르지 않으므로 `filterMarkets`는 `matchText`를 쓰지 않는다.
- 기존 `web/lib/dashboard.ts`의 `dday`/`mStatus`는 DASH-001 Q11 기준(날짜 단위, 당일 만기)이라 EX24와 다르다. MKT-001은 공통 문서 8장 프로토타입 규칙(`Math.round((만기 00:00Z − today) / 1일)`, `dday < 0`이면 Matured)을 `web/lib/markets.ts`에 따로 두었다.

## 구현에서 정한 사항

- [+ Register market] 버튼에 고정 id `mkt-register`를 주었다(CLAUDE.md "모든 입력 컨트롤에 고정 id"). 스위치에는 `mblk-<id>`, `mexp-<id>` id와 `aria-label`("New Borrow Blocked · <id>", "Exposed · <id>")을 주었다(EARN-001과 같은 방식).
- Pending 행에는 `click` class(마우스 포인터 모양)를 붙이지 않았다. 이동하지 않는 행이라 누를 수 있는 것처럼 보이지 않게 했다.
- "Pending" 잠금 글자는 칸 내용 뒤에 공백 하나를 두고 붙인다(보이는 글자 "— Pending", "Off Pending").
- 필터 선택 상자 값이 선택지에 없으면(데이터가 바뀐 경우) All로 본다(EARN-001과 같음).
- 1280px에서 표가 영역 안에 들어가도록(공통 기준 B10) 표 칸 글자를 12px로 하고 Collateral · Oracle · Borrowed / Supplied 칸은 줄바꿈을 허용했다(Oracle 배지 자체는 줄바꿈하지 않음).
- 이용률은 두 값을 같은 소수 자릿수의 정수로 맞춰 계산한다. 입력 계약(소수 12자리 이하) 안에서는 USDC 최소 단위 정수로 계산한 값과 같다. 계약 밖 자릿수도 그대로 정확히 계산한다(5.1에 따라 따로 다루지 않음).
- Pending 행이 아닌 행을 Ctrl 등 수정 키와 함께 행 영역(링크 밖)을 누르면 행 클릭과 같이 이동한다(스펙은 링크의 수정 키 클릭만 정했다).

## 스펙과 다르게 구현한 부분

없음
