# EARN-001 개발 노트

## AC별 구현 위치

공통 파일
- 상수: `web/data/sample.ts` `LIQ_WARN_PCT = 10`(5장 상수 추가)
- 계산: `web/lib/earn.ts` (`EarnVault`, `EARN_STATUSES`, `EXPOSED_OPTIONS`, `defaultFilter`, `filterFromUi`, `curatorOptions`, `toggleStatus`, `filterVaults`, `isLiqWarn`, `pctText`, `hasPending`, `earnSummary`). 십진 계산은 `web/lib/dashboard.ts`의 `dec`, `mul`, `cmp`, `sumDec`, `roundFixed`를 함께 쓴다(Q26). 검색 비교는 `web/lib/state.ts` `matchText`(FND-001 R23)
- 화면: `web/views/earn.ts` (`earnHtml`, `earnResultsHtml`, `EARN_IDS`, `EARN_ACTIONS`, `EARN_COLUMNS`, `EARN_CSV_TOAST`, `EARN_Q_MAX`)
- 화면 등록과 동작: `web/app.ts` (`registerView('earn', { render, results })`, 동작 `earn-q`, `earn-cur`, `earn-st`, `earn-ex`, `earn-open`, `earn-csv`). 필터 묶음 안의 체크박스 `change`를 처리하도록 `onChange`에 분기를 더했고, `onInput`은 체크박스를 건너뛴다(체크박스는 값이 늘 같아 텍스트 칸의 "같은 값 다시 부르지 않기"에 걸리기 때문)
- 배치: `web/styles.css` (EARN-001 절: `.stats`, `.stat`, `fieldset.checks`, `.chk-row`, `.chk`, `tr.hl-warn`, `.t-warn`, `.sw`, `.pend`, `.earn-card` 표 여백)

단위 테스트: `test/earn-001.test.ts`, E2E 테스트: `e2e/earn-001.test.ts`
스펙 변경(Q30–Q42) 자기 테스트: 단위 `test/earn-001-change.test.ts`, E2E `e2e/earn-001-change.test.ts`(아래 표의 "변경" 표시)

| AC | 구현 | 단위 테스트 | E2E |
|---|---|---|---|
| AC1 | views `earnHtml`(FND-001 `pageHead`, `button`) | AC1 | AC1 AC32 |
| AC2 | lib `earnSummary`(`sumDec`), views `statsHtml`(`roundFixed` 한 번 → `fmt`) | AC2 AC3 AC4 EX1 EX2, AC2(정확한 합), EX11, EX13, EX14, 6장 빈 목록 | AC2 AC3 AC4 AC12 EX1 EX2 |
| AC3 | lib `earnSummary.depositors`, views `String()`(구분 기호 없음) | AC3 | 같음 |
| AC4 | lib `isLiqWarn`, `earnSummary.liquidityWarnings` | AC4 EX12, AC4 AC19 AC20(판정) | 같음 |
| AC5 | views 요약은 `o.vaults` 전체로 계산 | AC5 EX5 EX8 | AC7 EX5, AC35 AC9 EX8 |
| AC6 | views `filtersHtml`, lib `curatorOptions`, `EARN_STATUSES`, `EXPOSED_OPTIONS`, `defaultFilter` | AC6, AC6 AC29 | AC34 |
| AC7 | lib `filterVaults`(`matchText(q, id + name)`), app.ts `earn-q`(FND-001 R23 입력 처리) | AC7 EX5 EX6 EX7 EX17, AC7(이스케이프) | AC7 EX5, EX17 |
| AC8 | lib `filterVaults` | AC8 | AC35 AC8 AC10 EX9 |
| AC9 | lib `filterVaults`, `toggleStatus`, app.ts `earn-st` | AC9 EX8 EX15, AC9(checked), AC9(toggleStatus) | AC35 AC9 EX8 |
| AC10 | lib `filterVaults` | AC10 EX9 | AC35 AC8 AC10 EX9 |
| AC11 | lib `filterVaults`(AND) | AC11 EX10 | AC11 EX10 |
| AC12 | views `earnResultsHtml` h2 | AC12 AC13 AC14 EX1, AC12 6장 매우 많음 | AC2…, 여러 테스트 |
| AC13 | views `EARN_COLUMNS` | AC12 AC13 AC14 EX1 | AC35 AC9 EX8(th 10개) |
| AC14 | lib `filterVaults`(정렬 없음) | AC12 AC13 AC14 EX1 | AC2… |
| AC15 | views `rowHtml` Vault 칸(`<a href="#/vault/<id>">`) | EX3 행, AC15 AC24 | AC25, AC40 |
| AC16 | views `rowHtml`(`curatorChanged === true`) | AC16, EX11 | B10(1280) |
| AC17 | views `rowHtml`(`money`, `fmt`) | EX3 행, EX4 행, AC17 | |
| AC18 | lib `pctText`, views `money(avail, 2)` | AC18, EX3, EX4, EX11~EX14, 변경: AC18 EX19, AC18(절반 올림), EX20 | 변경: EX19, EX20 |
| AC19 | lib `isLiqWarn`, views `hl-warn`, `t-warn b`, `badge('Low','warn')`, styles `tr.hl-warn td`(`--warn-bg`), `tr.hl-warn td.t-warn`(`--warn`) | EX4 행, AC19 EX12, EX14, 변경: AC19(Q40), EX19, EX20 | AC19, 변경: AC19(Q40 라이트·다크 토큰 색), EX19, EX20 |
| AC20 | 같음 | AC20, EX11, EX13, EX3 행 | AC19 |
| AC21 | views `badge(status, Active ? ok : warn)` | AC21 EX15, EX3 행 | |
| AC22 | views `switchCell`(On/Off 글자, class `on`) | AC22 AC30 | AC22 AC30 |
| AC23 | views 스위치 칸 `data-action="noop"`, 스위치 `disabled` | AC23 | AC23 |
| AC24 | views 행 `data-action="earn-open"`, app.ts `earn-open` → `navigate('vault', id)` | AC15 AC24 | AC24 |
| AC25 | views id 링크(행에 tabindex 없음) | | AC25 |
| AC26 | app.ts `earn-csv`(FND-001 `toast`) | AC38 AC39(문구) | AC26 AC38 AC39 EX18 |
| AC27 | views `+ Register vault`에 동작 없음 | AC27 | AC27 |
| AC28 | views(예치·인출 버튼 없음) | AC28 | |
| AC29 | views, lib가 데이터에서 계산 | AC29, AC6 AC29 | |
| AC30 | views `switchCell`(`role="switch"`, id `vdep-`/`vexp-`, `aria-checked`, `disabled`) | EX3 행, AC22 AC30 | AC22 AC30 |
| AC31 | lib `hasPending`, views `.pend` | AC31 EX16, AC31(판정) | AC31 EX16 |
| AC32 | 역할 분기 없음 | AC32 | AC1 AC32 |
| AC33 | FND-001 `table()` 빈 목록 | AC33 EX8, 6장 빈 목록 | AC35 AC9 EX8 |
| AC34 | `ui['earn']`(FND-001 R21이 메뉴·뒤로 가기에서 비움), lib `filterFromUi` | AC34 | AC34 |
| AC35 | views `results()` 영역, app.ts `refreshResults`(체크박스 분기 포함) | AC35 | AC35 AC9 EX8, AC35 AC8 AC10 EX9 |
| AC36 | FND-001 IME 처리(app.ts `composing`) | | AC36 |
| AC37 | views `maxlength="500"` | AC37 | AC37 |
| AC38 | app.ts `earn-csv`(첫 누름에 `disabled`, `earnCsvBusy`), views `csvBusy` | AC38 AC39 | AC26 AC38 AC39 EX18 |
| AC39 | app.ts `earn-csv` 누른 때부터 3200ms 뒤 해제 | AC38 AC39 | AC26 AC38 AC39 EX18, 변경: AC39(3200ms 전 disabled) |
| AC40 | app.ts `onClick`(동작 요소 안 링크는 브라우저 링크 처리, APR-001과 같음) | | AC40 |
| AC41 | 같음(수정 키·가운데 버튼은 브라우저 기본 동작) | | AC41 |
| AC42 | app.ts `earnCsvBusy`를 `earnInput`이 `csvBusy`로 넘겨 다시 그려도 막힌 상태, views `disabled` | AC38 AC39(csvBusy) | 변경: AC42 |
| AC43 | app.ts `earn-csv`가 토스트 타이머와 따로 3200ms 타이머로 해제 | | 변경: AC43 |
| AC44 | app.ts `earn-csv`(포커스를 옮기지 않음, 이유 글자 없음) | | 변경: AC44(Enter, Space) |
| AC45 | app.ts `onClick`(동작 요소 안 링크는 수정 키와 관계없이 return) | | 변경: AC45 |
| AC46 | app.ts `onClick`(행 동작은 수정 키를 보지 않음) | | 변경: AC46 |
| AC47 | views `switchCell` `aria-label` | 변경: AC47 | |
| AC48 | views `normalized` | 변경: AC48(Curator), AC48(Exposed) | |
| AC49 | views `filtersHtml`(`fieldset`/`legend`, `label.chk`, `field()`의 `label for`) | AC6, 변경: AC49 | |
| AC50 | views `.pend`(스위치 뒤), styles `.earn-card .c-sw .pend{display:block}` | AC31 EX16, 변경: AC50 | B10, 변경: AC50 |
| AC51 | app.ts `onClick`이 `click`만 받음(가운데 버튼은 `click`이 오지 않음) | | 변경: AC51 |
| 5.2 머리 버튼 id, 검색 칸 id | views `EARN_IDS` | AC1, 변경: 5.2 | |
| 6장 HTML 특수 문자 | views `esc()` | 6장 특수 문자 | |
| B10, B11 | styles `.earn-card` 표 여백, 머리 줄바꿈, Pending 줄바꿈, FND-001 `.table-wrap` | | B10, B11 |

## 실행한 명령과 결과

최초 개발
- `npm test`: 321개 통과, 실패 0
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run e2e`(빌드 포함): 233개 중 232개 통과, 1개 실패. 실패는 검증 담당 테스트 `e2e/fnd-001-verify-7.test.ts` "AC136 R22"(아래 "테스트 이의")
- `npx stryker run --mutate web/lib/earn.ts,web/views/earn.ts`: 변이 점수 97.61%(살아남은 변이 6개). 그 뒤 살아남은 변이 중 3개(`pctText`의 자릿수 맞춤 `*`→`/`, Register vault `primary`, 체크박스 `join('')`·필터 묶음 닫는 `</div>`)를 잡는 단위 테스트 단언을 더했다(단위 테스트 다시 실행해 통과). 남은 `isLiqWarn`의 `tvl > 0` 변이 2개(`true`, `>=`)는 같은 동작이다(입력 계약상 `avail` ≥ 0이라 `tvl` 0이면 `avail × 100 < 0`이 늘 거짓)

스펙 변경(Q30–Q42, `git diff 1ab2e78 HEAD -- specs/EARN-001/spec.md`)
- 구현 코드는 바꾸지 않았다(아래 "스펙 변경 조치 내역"). 자기 테스트만 더했다.
- `npx tsx --test test/earn-001-change.test.ts`: 12개 통과
- `npm run build` 후 `node --import tsx --test --test-concurrency=1 e2e/earn-001-change.test.ts`: 12개 통과
- `npm test`: 342개 통과, 실패 0
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run e2e`(빌드 포함): 260개 통과, 실패 0
- 변이 테스트: 이번 회차에 바뀐 소스 파일이 없어(테스트 파일만 더함) 실행하지 않았다

## 스펙 변경 조치 내역

| 스펙 항목 | 조치 |
|---|---|
| 4장 머리말(정확한 십진 값, 12자리 넘어도 자르지 않음, 비율 절반 올림), AC18, EX19, 6장 비율 표시 행 (Q30) | 테스트만 추가(`pctText`가 이미 정확한 몫을 절반 올림) |
| 4장 머리말, 5.1, 6장 소수 자릿수 행, EX20 (Q31) | 테스트만 추가(`dec`가 이미 자르지 않음) |
| AC19 강조 모양 (Q40) | 테스트만 추가(styles 규칙과 라이트·다크 계산된 색) |
| AC39 (3200ms 전 disabled), AC42, AC43, 6장 중복 요청 행 (Q32) | 테스트만 추가 |
| AC44 (Q33) | 테스트만 추가 |
| AC45, AC46, 6장 수정 키 행, 행 영역 수정 키 행 (Q34) | 테스트만 추가 |
| AC47 (Q35) | 테스트만 추가 |
| AC48, 6장 선택지에서 빠진 값 행 (Q36) | 테스트만 추가 |
| 5.2 머리 버튼 id `earn-csv`, `earn-register` (Q37) | 테스트만 추가 |
| AC49 (Q38) | 테스트만 추가 |
| AC50 (Q39) | 테스트만 추가 |
| AC6 Curator 선택지 순서, 5.2 검색 칸 id `eq` (Q41) | 테스트만 추가 |
| AC51, 6장 행 영역 수정 키 행 (Q42) | 테스트만 추가 |
| 0장 검토 요약, Q26·Q28 답의 일부 철회 표기 | 변경 없음(동작 변화 없음) |

예전 결정을 고정해 둔 자기 테스트 가운데 새 스펙과 다른 것은 없었다(`test/earn-001.test.ts`, `e2e/earn-001.test.ts`는 고치지 않았다).

## 테스트 이의

없음

(최초 개발 때 적은 `e2e/fnd-001-verify-7.test.ts` "AC136 R22" 이의는 이번 회차 `npm run e2e`에서 그 테스트가 통과해 더 이상 해당하지 않는다.)

## 검증 담당에게 알릴 것

- (스펙 변경 회차) `e2e/earn-001-change.test.ts` AC44는 버튼이 `disabled`가 된 뒤 `document.activeElement`가 그 버튼이거나 `body`이면 통과로 본다. Chrome은 포커스된 버튼이 `disabled`가 되면 포커스를 `body`로 놓을 수 있고, 스펙은 "화면 코드가 다른 요소로 옮기지 않는다"만 정했기 때문이다.
- (스펙 변경 회차) AC45의 "macOS에서 Ctrl 클릭"은 Linux에서 재현할 수 없다. 화면 코드는 링크 클릭에서 수정 키를 보지 않으므로 Linux의 Ctrl 클릭(창 단계에서 `defaultPrevented`가 false인지)으로 같은 코드 경로를 본다. AC45, AC51 테스트는 창(window) 단계에서 기본 동작을 막아 새 탭·내려받기가 생기지 않게 한 뒤 `defaultPrevented`와 주소를 확인한다.
- (스펙 변경 회차) AC39, AC42, AC43 E2E는 실제 시간(2800ms에 `disabled`, 3500ms에 풀림)으로 본다.

- 다른 스펙 개발 담당의 기존 E2E(검증 담당 파일 `*-verify*` 아님) 중 Earn 화면을 FND-001 빈 자리(h1 "Earn")로 가정한 단언을 EARN-001 AC1의 "Earn — Vaults"로 바꿨다. 다른 확인은 바꾸지 않았다.
  - `e2e/dash-001.test.ts` "AC17 E9": `#dash-open-earn`의 기대 제목
  - `e2e/fnd-001-change-2.test.ts` "AC136": `/earn` 두 경우의 기대 제목
  - `e2e/fnd-001-change.test.ts` "AC110 EX48 EX49"의 `/earn/VLT-001` 경우, "AC132"의 `/earn` 두 경우
  - `e2e/fnd-001.test.ts` "AC16 AC17 AC20 AC21 AC81 EX9~EX12"(`/earn`만 h1 "Earn — Vaults"), "AC19 AC52 EX18", "AC50 AC64", "AC92"의 h1, "AC22: 아직 구현되지 않은 화면은 메뉴 이름을 h1로 연다"에서 Earn을 뺐다(이 AC의 조건인 "아직 구현되지 않은 화면"에서 빠졌다)
- `e2e/fnd-001-verify.test.ts` "B10 B11 B12 AC16"(검증 담당)이 처음 구현에서 1280px `/earn` 표 영역 가로 스크롤(989 > 974)로 실패해, 표 칸 여백을 줄이고(`8px 6px`) 열 머리 줄바꿈을 허용하고 "Pending"을 스위치 아래 줄에 두어 고쳤다. 지금 초기 데이터와, 두 볼트 모두 Curator changed · Low · Pending · "Closed to New Deposits" 배지를 단 경우 모두 1280px에서 표 영역 가로 스크롤이 없다(최소 내용 폭 약 936px / 영역 974px).
- AC41의 Cmd(Meta) 클릭은 macOS에서만 새 탭 수정 키다. Linux에서 Meta 클릭은 보통 클릭이라 링크를 따라 이동한다. `e2e/earn-001.test.ts` AC41은 APR-001처럼 Meta를 macOS에서만 본다.
- AC23: Chrome은 `disabled` 버튼 위의 클릭을 버튼에 보내지 않는다. 스위치 칸(td)에 `data-action="noop"`을 달아 칸의 빈 곳을 눌러도 행 이동이 일어나지 않게 했다. E2E는 스위치(force 클릭)와 칸 빈 곳을 모두 누른다.

## 구현에서 정한 사항

없음(최초 개발 때 적은 Status 묶음 구조, 머리 버튼 id, 스위치 접근 이름, "Pending" 위치, 경고 강조 모양, 비율 반올림, Export CSV 막힘 유지, 선택지 밖 값 처리는 스펙이 Q30–Q41 답으로 AC18, AC19, AC39, AC42, AC43, AC47–AC50, 5.2에 정해 지웠다)

## 스펙과 다르게 구현한 부분

없음
