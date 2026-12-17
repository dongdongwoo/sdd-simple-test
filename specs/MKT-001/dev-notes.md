# MKT-001 개발 노트

## AC별 구현 위치

공통 파일
- 계산: `web/lib/markets.ts` (`MktData`, `MktFilter`, `defaultMktFilter`, `mktFilterFromUi`, `mktDday`, `mktDdl`, `marketStatus`, `collatOf`, `pausedNow`, `delayCounted`, `mktOracleBadge`, `isMktWarn`, `mktPending`, `activePositions`, `utilizationText`, `collateralOptions`, `normalizeMktFilter`, `filterMarkets`). 이용률은 `web/lib/dashboard.ts`의 `dec`로 정확한 정수를 만들어 정수 나눗셈으로 구한다
- 화면: `web/views/markets.ts` (`marketsHtml`, `marketsResultsHtml`, `MKT_TABS`, `MKT_IDS`, `MKT_ACTIONS`, `MKT_COLUMNS`, `MKT_GATES_PLACEHOLDER`). FND-001 공통 부품 `pageHead`, `button`, `tabs`, `filters`, `results`, `table`, `badge`를 쓴다
- 화면 등록과 동작: `web/app.ts` (`registerView('markets', { tabs, render, results })`, 동작 `mkt-q`, `mkt-col`, `mkt-st`, `mkt-ex`, `mkt-bl`, `mkt-open`). 필터 값은 `ui['mkt']`
- 배치: `web/styles.css` (MKT-001 절: `.mkt-card` 표 여백 · 글자 크기 · 줄바꿈 칸, Market 칸 링크). 행 강조와 스위치는 기존 `tr.hl-warn td`(`--warn-bg`), `.sw`, `.pend`를 쓴다

단위 테스트: `test/mkt-001.test.ts`, `test/mkt-001-change.test.ts`(스펙 변경), E2E 테스트: `e2e/mkt-001.test.ts`, `e2e/mkt-001-change.test.ts`(스펙 변경)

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
| AC39 | views class `hl-warn` | AC33 AC39, change: AC39 AC54 | AC33 AC39 |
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
| AC50 | views `switchCell`(id `mblk-`/`mexp-` + id, `aria-label`), `MKT_IDS.register` | change: 5.2 Q16 Q27, AC50 EX25 | change: AC50 5.2 |
| AC51 | styles `tr.click`, `tr.click:hover td`, views Pending 행은 class 없음 | | change: AC51 AC54 EX20 |
| AC52 | views `switchCell`(`' <span class="pend">Pending</span>'`), styles `.pend` | change: AC52 EX20 EX25 | change: AC52 EX20 EX25 |
| AC53 | lib `normalizeMktFilter`, `mktFilterFromUi` | change: AC53(1) 6장, 6장 Q19, AC53(2) AC53(3) | change: AC53(1) |
| AC54 | views `rowHtml` class 조합 | change: AC39 AC54 | change: AC51 AC54 EX20 |
| AC55 | styles MKT-001 절(`.mkt-card`) | | change: AC55 |
| AC56 | app.ts `onClick`(동작 요소 안 링크는 무처리, 행은 수정 키 무관, 가운데 버튼은 click 없음) | | change: AC56(1)~(4), AC56(5), AC56(6) |
| AC57 | lib `utilizationText`, `web/lib/dashboard.ts` `dec` | change: AC57 EX28, AC57, 6장 Q23 | |

## 실행한 명령과 결과

재작업 1회차(verify-report 회차 1, 차수 1)
- `npm test`: 통과(843개, 검증 담당의 "6장 Q19" 결함 재현 테스트 포함)
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run build`: 통과
- `npm run e2e`: 통과(462개)

스펙 변경(Q16–Q27 반영) 회차
- `npm test`: 통과(835개)
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run build`: 통과
- `npm run e2e`: 통과(462개)

최초 개발 회차

- `npm test`: 통과(808개)
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run build`: 통과
- `npm run e2e`: 통과(444개, MKT-001 16개 포함). 첫 실행에서 FND-001의 B10 검사(`e2e/fnd-001-verify.test.ts`)가 1280px에서 Markets 표가 표 영역보다 넓다고 실패해, `.mkt-card`의 글자 크기를 12px로 하고 Collateral · Oracle · Borrowed / Supplied 칸을 줄바꿈 가능하게 해 고쳤다
- 변이 테스트: 실행하지 않음(개발 절차의 명령 목록 밖)

## 재작업 조치 내역

### 재작업 1회차 (verify-report 회차 1, 차수 1)

| 번호 | 조치 |
|---|---|
| 결함 1 (중) | `web/lib/markets.ts`의 `filterMarkets`에서 Exposed · New Borrow Blocked 비교를 `onOffMatch`로 바꿨다. 값이 `All`이면 통과, `On`이면 저장 값 true, `Off`이면 저장 값 false만 맞고, 그 밖의 값(`on`, `off`, `OFF`, `x`, `''` 등)은 어떤 행과도 맞지 않아 0행이 된다(6장 [답변 Q19] "그대로 비교해 선택지 밖 값이면 0행"). 화면은 `normalizeMktFilter`로 먼저 All로 바꾸므로 화면 동작은 바뀌지 않는다. 자기 테스트: `test/mkt-001-change.test.ts` "6장 Q19 (재작업 1회차 결함 1)" |
| 품질 1 (하) | 지시에 따라 고치지 않음 |

## 스펙 변경 조치 내역

`git diff c191935 HEAD -- specs/MKT-001/spec.md`로 확인했다. 답이 모두 "현재 구현대로"라 코드는 바꾸지 않았고 자기 테스트만 더했다.

| 스펙 항목 | 조치 |
|---|---|
| 5.2 `mq`(Q27), `mkt-register` · `mblk-` · `mexp-`(Q16) | 테스트만 추가 |
| AC39(class `hl-warn`, Q27) | 테스트만 추가 |
| AC48(앞으로 가기 이력이 없는 상태, Q25) · 6장 앞으로 가기 이력 행 | 변경 없음(기존 E2E AC48이 새 페이지에서 앞으로 가기 이력 없이 판정한다) |
| AC50(Q16) | 테스트만 추가 |
| AC51(Q17) | 테스트만 추가 |
| AC52(Q18), EX20 · EX25 변경 | 테스트만 추가 |
| AC53(Q19) · 6장 선택지 밖 필터 값 행 | 테스트만 추가 |
| AC54(Q20) | 테스트만 추가 |
| AC55(Q21) | 테스트만 추가 |
| AC56(Q22) · 6장 수정 키 · 가운데 버튼 행 3개 | 테스트만 추가 |
| AC57, EX28(Q23) · 4장 머리말 · 6장 지수 표기 · 무한대 행 | 테스트만 추가 |
| 5.1 · 6장 음수 · -0 행(Q24) | 변경 없음(입력 계약 밖, 테스트하지 않음) |
| 6장 링크 Enter 반복 행(Q26) | 변경 없음(브라우저 링크 이동에 맡김, 앱 코드 없음) |
| 0장 검토 요약 | 변경 없음 |

## 테스트 이의

없음

## 검증 담당에게 알릴 것

- 검증 리포트 스펙 질문 1(Status 칸에 선택지 밖 `'Closed'`를 넣은 경우)은 스펙이 정하지 않아 손대지 않았다. Collateral · Status는 지금처럼 값을 그대로 비교한다(`st:'Closed'`이면 표시 상태가 Closed인 마켓이 남는다).
- 기존 `matchText`(FND-001 R23)는 검색어 앞뒤 공백을 자르지만 AC11은 자르지 않으므로 `filterMarkets`는 `matchText`를 쓰지 않는다.
- 기존 `web/lib/dashboard.ts`의 `dday`/`mStatus`는 DASH-001 Q11 기준(날짜 단위, 당일 만기)이라 EX24와 다르다. MKT-001은 공통 문서 8장 프로토타입 규칙(`Math.round((만기 00:00Z − today) / 1일)`, `dday < 0`이면 Matured)을 `web/lib/markets.ts`에 따로 두었다.

## 구현에서 정한 사항

없음(이전 항목은 모두 스펙 변경 Q16–Q23으로 스펙이 정해 지웠다)

## 스펙과 다르게 구현한 부분

없음
