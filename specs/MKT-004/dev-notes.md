# MKT-004 개발 노트

## AC별 구현 위치

공통 파일
- 계산: `web/lib/gates.ts` (`Gate`, `GateMemberRow`, `Liquidator`, `GateMarket`, `GateData`, `isAutoGate`, `rowGate`, `gateRows`, `gateMembers`, `pendingLiqRequests`, `gatePendingFailed`, `marketEg`, `marketLg`, `vaultVg`, `gateUseCount`, `useLabel`, `hasUnsynced`, `gateSync`, `gateBasis`, `selectedGate`, `memberTone`, `memberRowClass`, `liqRemovalPending`, `retryDisabledReason`, `gateSelFromUi`). 마켓 상태 표시는 MKT-001 `marketStatus`를 쓴다
- 화면: `web/views/gates.ts` (`gatesHtml`, `GATE_IDS`, `GATE_ACTIONS`, `GATE_COLUMNS`, `MEMBER_COLUMNS`, `LIQ_COLUMNS`, `GATE_TEXT`, `gateSelectId`, `liqRemoveId`). `web/views/markets.ts`의 Gates 분기가 "Not built yet." 대신 `gatesHtml`을 그린다(`MarketsInput.gate`, `MarketsData`). `MKT_GATES_PLACEHOLDER`는 지웠다
- 동작: `web/app.ts` MKT-004 절 (`ui['gate']`, 동작 `gate-select`, 링크 Enter 처리 keydown)
- 배치: `web/styles.css` MKT-004 절 (`.gate-card`, `.gate-members`, `tr.gate-sel`, `.gate-sync`)
- 예시 데이터: `web/data/sample.ts` `SAMPLE.gates` EG-01에 `"base": 211`(5.2)

단위 테스트: `test/mkt-004.test.ts`, `test/mkt-004-change.test.ts`(스펙 변경), E2E: `e2e/mkt-004.test.ts`, `e2e/mkt-004-change.test.ts`(스펙 변경)

| AC | 구현 | 단위 테스트 | E2E |
|---|---|---|---|
| AC1 | views `listCardHtml` 제목 `fmt(gates.length, 0)` | AC1 AC2 EX1, AC1 … EX19, AC1(fmt) | AC19 AC23 AC38 EX1 |
| AC2 | views `listCardHtml`(`data.gates.map`) | AC1 AC2 EX1, EX19 | |
| AC3 | views `listCardHtml`(`button` id `gate-register`, `GATE_TEXT.listNote`) | AC3 EX12, AC3 R1 | |
| AC4 | views `GATE_COLUMNS`, `gateRowHtml` | AC4 AC5, EX2~EX4 | |
| AC5 | views `gateRowHtml` 마지막 `<td></td>` | AC4 AC5 | |
| AC6 | lib `gateMembers`, `gateRows`, `rowGate` | AC6 EX10 EX17, AC6 5.1, EX2, EX4 | |
| AC7 | lib `gateMembers`(Liquidator) | AC7 6장, EX3 | |
| AC8 | lib `gatePendingFailed`(천 단위 구분 없음) | AC8, EX2, change: AC8 | |
| AC9 | lib `pendingLiqRequests`, `gatePendingFailed` | AC9 EX16 EX20, change: AC9 EX22 | |
| AC10 | lib `gateUseCount`(Vault), `vaultVg` | AC10 EX8 5.1 | |
| AC11 | lib `gateUseCount`, `marketEg`, `marketLg` | AC11 EX5 EX6 EX7, AC11(null · 빈 문자열) | |
| AC12 | lib `useLabel` | AC12 | |
| AC13~AC16 | lib `gateSync`, `hasUnsynced`, views `syncHtml`, 행 class `hl-warn` | AC13 AC14 AC15 AC16, AC14 AC15, EX19 | |
| AC17 | lib `gateBasis` | AC17 | |
| AC18 | views Status 칸 `badge` | AC18, EX19 | |
| AC19 | lib `selectedGate` | AC19 AC21 AC22, EX19 | AC19 AC23 AC38 EX1 |
| AC20 | app.ts `gate-select` 동작 → `ui['gate']` → `render()` | AC20 | AC20 AC37 EX11 EX15 |
| AC21 | lib `selectedGate` | AC19 AC21 AC22, AC21 AC22 6장 | |
| AC22 | views `gatesHtml`(선택 없으면 목록 카드만) | AC21 AC22 6장 | |
| AC23 | views `gateRowHtml`(`aria-selected="true"`, class `gate-sel`, `▸`), styles `tr.gate-sel td`(`--accent-soft` 배경, `--accent` 막대) | AC23 EX1 EX11 | AC23 6장 (light · dark) |
| AC24 | views `membersHead`, `autoCardHtml` | AC24 AC25 AC38 EX1 EX9 | |
| AC25 | lib `retryDisabledReason`, views `button(... disabled, reason)` | AC25 AC38 EX10 EX11 EX14 EX21 | AC25 B13 |
| AC26~AC28 | views `autoCardHtml` 설명 · 배너 | AC26 AC27 AC28 EX11 EX13 EX14 | |
| AC29 | views `autoCardHtml` 표(`No changes`) | AC29 AC30 EX9, AC29 AC31 EX11 EX17, EX21 | |
| AC30 | lib `memberTone`, `memberRowClass` | AC30, AC29 AC30 EX9 | |
| AC31 | views `autoCardHtml` 표 아래 문구 | AC29 AC31 EX11 EX17, 6장(명단 0개) | |
| AC32 | views `liqCardHtml` | AC32 AC33 AC35 AC38 EX15, AC32 6장 | AC20 AC37 EX11 EX15 |
| AC33 | lib `liqRemovalPending`, views `liqRowHtml` | AC33 EX16 EX20, AC33 | |
| AC34 | 네 버튼에 `data-action`이 없음(app.ts 동작 없음) | AC34 | AC34 |
| AC35 | views `GATE_IDS`, `gateSelectId`, `liqRemoveId` | AC35, AC40 AC35, change: AC35(Q23 확정) | AC40 B13 |
| AC36 | views는 역할을 받지 않는다 | AC36 | |
| AC37 | app.ts `ui['gate']`(메뉴 · 화면 이동 · 새로 고침에서 비워짐, 주소에 쓰지 않음) | | AC37, AC20 AC37 EX11 EX15, change: AC43 |
| AC38 | views `membersHead`(`Sync` + `syncHtml`) | AC24 AC25 AC38 EX1 EX9, AC25 AC38 …, AC32 … EX15 | AC19 AC23 AC38 EX1 |
| AC39 | views `table(GATE_COLUMNS, [])`(FND-001 `No results`) | AC39 EX18 | |
| AC40 | views Gate 칸 `<a role="link" tabindex="0" id="gate-select-<id>" data-action="gate-select">`, app.ts keydown(Enter → click), 동작 뒤 링크에 포커스 | AC40 AC35 | AC40 B13 |
| AC41 | app.ts `gate-select` 동작(`fromLink`일 때만 링크에 포커스) | | change: AC41 (2개) |
| AC42 | app.ts keydown(href 없는 `a`이고 동작이 `gate-select`일 때만 `preventDefault`) | | change: AC42 (2개) |
| AC43 | app.ts `ui['gate']`(FND-001 `setTab`은 `ui`를 비우지 않음) | | change: AC43 |
| AC44 | views `button(..., { primary: true })`(Register gate, Retry sync), `liqRowHtml`의 `btn sm`, Add liquidator는 `primary` 없음 | change: AC44 | |

## 실행한 명령과 결과

### 스펙 변경(Q18~Q23) 뒤

- `npm test`: 통과(902개)
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run build`: 통과
- `npm run e2e`: 통과(482개 중 482개). 최초 개발 때 이의를 적은 2개도 지금은 통과한다
- `npx tsx --test e2e/mkt-004-change.test.ts`: 5개 모두 통과
- 코드 변경이 없어 변이 테스트는 다시 돌리지 않았다

### 최초 개발

- `npm test`: 통과(892개)
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run build`: 통과
- `npm run e2e`: 472개 중 470개 통과, 2개 실패. 실패 2개는 검증 담당 파일의 테스트이며 아래 "테스트 이의"에 적었다. 새 `e2e/mkt-004.test.ts` 10개는 모두 통과한다
- `npx stryker run --mutate web/lib/gates.ts,web/views/gates.ts,web/views/markets.ts:124-132`: 1차 95.12%(lib 98.63, views/gates 94.21, markets 변경 줄 66.67, 430개 중 21개 살아남음, 기준 90 이상). 살아남은 변이 중 Used by의 `st === 'Active'` · 포지션 `status` 조건, 목록 행 class · `aria-selected` 조합, `</tr>`, 배너 없음의 빈 문자열, Gates 탭 전체 데이터 전달을 잡는 단위 테스트를 더했다
- 그 뒤 바뀐 범위만 다시 돌림: `--mutate web/lib/gates.ts:121-121` 100%(21개), `--mutate web/views/gates.ts:78-100,web/views/gates.ts:130-140` 100%(49개), `--mutate web/views/markets.ts:124-127` 70%(10개 중 3개 살아남음). 남은 3개는 `gates`가 없을 때 `enter` · `liqs` · `vaults` 기본 빈 목록을 다른 값으로 바꾸는 변이로, `gates`가 빈 목록이면 세 목록을 읽지 않아 결과가 같다(같은 동작). 위 1차 결과에 이 보강을 더하면 전체 점수는 기준 이상이다

## 다른 스펙의 기존 테스트에서 고친 단언

다른 스펙 개발 담당의 기존 테스트(검증 담당 파일 `*-verify*` 아님) 중 MKT-004가 바꾸는 동작을 고정한 단언만 고쳤다. 다른 확인은 바꾸지 않았다.
- `test/mkt-001.test.ts` "AC3": Gates 탭 내용이 "Not built yet."이고 `<table`이 없다는 단언을 "Not built yet."이 없고 Gates 목록 카드가 있으며 Markets 탭 카드(`mkt-card`)가 없다로 바꿨다(MKT-001 AC3 "MKT-004 구현 전에는", MKT-004 R1)
- `e2e/mkt-001.test.ts` "AC3 AC4 AC21 AC44(1)": `#view table` 0개와 "Not built yet." 단언을 `.mkt-card` 0개와 `.gate-card` 1개로 바꿨다
- `e2e/fnd-001.test.ts` "AC9: Admin 역할끼리 바꾸면 화면, 탭, 주소가 그대로다": 선택 탭 찾기 `#view [aria-selected="true"]`를 `#view [data-tab][aria-selected="true"]`로 좁혔다. Gates 탭에서는 선택 게이트 행에도 `aria-selected="true"`가 있다(MKT-004 AC23)

## 스펙 변경 조치 내역

스펙 변경 확인: `git diff 4ae9a5a HEAD -- specs/MKT-004/spec.md`. 새 답(Q18~Q23)이 모두 "현재 구현대로"라 코드는 바꾸지 않고 자기 테스트만 더했다.

| 스펙 항목 | 조치 |
|---|---|
| R9(탭 전환 동안 선택 유지), AC43, 6장 "Gates · Markets 탭을 오감" (Q20) | 테스트만 추가: `e2e/mkt-004-change.test.ts` "AC43" |
| AC41, 6장 "마우스로 행의 링크가 아닌 칸" (Q18) | 테스트만 추가: `e2e/mkt-004-change.test.ts` "AC41" 2개 |
| AC42, 6장 "Gate 칸 링크가 아닌 요소에서 Enter" (Q19) | 테스트만 추가: `e2e/mkt-004-change.test.ts` "AC42" 2개 |
| AC8, AC9, EX22, 6장 "Pending / Failed 수가 1,000 이상" (Q21) | 테스트만 추가: `test/mkt-004-change.test.ts` "AC9 EX22", "AC8" |
| AC44 (Q22) | 테스트만 추가: `test/mkt-004-change.test.ts` "AC44" |
| AC35 근거 `[추정]` → `[답변 Q23]` | 테스트만 추가: `test/mkt-004-change.test.ts` "AC35(Q23 확정)" |
| 0장 검토 요약(크기, 분할 제안) | 변경 없음(구현 대상 아님) |

## 테스트 이의

스펙 변경 회차: 없음. 아래 최초 개발 회차의 2건은 지금 `npm run e2e`에서 통과한다(기록으로 남긴다).

두 테스트는 MKT-004 구현 전 Gates 탭(FND-001 빈 자리, 본문에 `aria-selected="true"`가 탭 하나뿐)을 고정한다. MKT-004가 이 탭을 채우므로 스펙대로 구현하면 실패한다. 검증 담당 파일이라 고치지 않고 실패한 채로 둔다.

| 테스트 | 실패 내용 | 스펙 근거 |
|---|---|---|
| `e2e/mkt-001-verify.test.ts` "B13 AC2 AC3 AC4: 키보드만으로 [+ Register market]을 누르고(변화 없음) 탭을 Gates · Markets로 바꾼다" | Gates 탭에서 `#view p.empty`가 "Not built yet."이 아니다(Gates 탭 내용이 그려져 그 요소가 없다) | MKT-004 R1, AC1~AC3. MKT-001 AC3도 "MKT-004 구현 전에는"으로 한정한다 |
| `e2e/fnd-001-verify.test.ts` "B13 AC1 AC12 R10 R12: 키보드만으로 메뉴를 옮기고 탭을 바꾸고 Audit log 패널을 열고 닫는다" | Markets의 두 번째 탭(Gates)으로 바꾼 뒤 `#view [aria-selected="true"]`가 탭과 선택 게이트 행 두 요소에 맞아 Playwright strict mode 위반 | MKT-004 AC23 "선택된 행에만 `aria-selected="true"`가 있고", AC19(처음 열면 EG-01 선택) |

## 검증 담당에게 알릴 것

- 위 "테스트 이의" 2건.
- AC40: Gate 칸 링크는 `href`가 없는 `<a role="link" tabindex="0">`다. `href`를 주면 브라우저가 주소를 옮길 수 있어(AC37 "선택해도 `location.hash`가 바뀌지 않는다") 링크 이동을 쓰지 않았다. Enter는 app.ts의 keydown 처리로 click을 일으킨다.
- AC23: 선택 행은 class `gate-sel`이고 `hl-warn` class는 그대로 둔다(AC14). 보이는 배경은 CSS로 선택 배경(`--accent-soft`)이 이긴다. 막대는 첫 칸의 `box-shadow: inset 3px 0 0 var(--accent)`다.
- AC34: 네 버튼에는 `data-action`을 달지 않았다(MKT-001 [+ Register market]과 같은 방식). 눌러도 아무 일이 없다.

## 구현에서 정한 사항

- `marketsHtml`이 받는 데이터 타입은 `MktData`에 Gates 탭 목록(`gates`, `enter`, `liqs`, `vaults`)을 선택으로 더한 것이다. 기존 호출(Markets 탭만 그리는 테스트)의 타입을 그대로 받기 위해서이고, 앱은 항상 전체 데이터를 넘긴다. 목록이 없으면 빈 목록으로 본다(5.1 빈 목록).

## 스펙과 다르게 구현한 부분

없음
