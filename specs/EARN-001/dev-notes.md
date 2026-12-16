# EARN-001 개발 노트

## AC별 구현 위치

공통 파일
- 상수: `web/data/sample.ts` `LIQ_WARN_PCT = 10`(5장 상수 추가)
- 계산: `web/lib/earn.ts` (`EarnVault`, `EARN_STATUSES`, `EXPOSED_OPTIONS`, `defaultFilter`, `filterFromUi`, `curatorOptions`, `toggleStatus`, `filterVaults`, `isLiqWarn`, `pctText`, `hasPending`, `earnSummary`). 십진 계산은 `web/lib/dashboard.ts`의 `dec`, `mul`, `cmp`, `sumDec`, `roundFixed`를 함께 쓴다(Q26). 검색 비교는 `web/lib/state.ts` `matchText`(FND-001 R23)
- 화면: `web/views/earn.ts` (`earnHtml`, `earnResultsHtml`, `EARN_IDS`, `EARN_ACTIONS`, `EARN_COLUMNS`, `EARN_CSV_TOAST`, `EARN_Q_MAX`)
- 화면 등록과 동작: `web/app.ts` (`registerView('earn', { render, results })`, 동작 `earn-q`, `earn-cur`, `earn-st`, `earn-ex`, `earn-open`, `earn-csv`). 필터 묶음 안의 체크박스 `change`를 처리하도록 `onChange`에 분기를 더했고, `onInput`은 체크박스를 건너뛴다(체크박스는 값이 늘 같아 텍스트 칸의 "같은 값 다시 부르지 않기"에 걸리기 때문)
- 배치: `web/styles.css` (EARN-001 절: `.stats`, `.stat`, `fieldset.checks`, `.chk-row`, `.chk`, `tr.hl-warn`, `.t-warn`, `.sw`, `.pend`, `.earn-card` 표 여백)

단위 테스트: `test/earn-001.test.ts`, E2E 테스트: `e2e/earn-001.test.ts`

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
| AC18 | lib `pctText`, views `money(avail, 2)` | AC18, EX3, EX4, EX11~EX14 | |
| AC19 | lib `isLiqWarn`, views `hl-warn`, `t-warn b`, `badge('Low','warn')`, styles | EX4 행, AC19 EX12, EX14 | AC19 |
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
| AC39 | app.ts `earn-csv` 3200ms 뒤 해제 | AC38 AC39 | AC26 AC38 AC39 EX18 |
| AC40 | app.ts `onClick`(동작 요소 안 링크는 브라우저 링크 처리, APR-001과 같음) | | AC40 |
| AC41 | 같음(수정 키·가운데 버튼은 브라우저 기본 동작) | | AC41 |
| 6장 HTML 특수 문자 | views `esc()` | 6장 특수 문자 | |
| B10, B11 | styles `.earn-card` 표 여백, 머리 줄바꿈, Pending 줄바꿈, FND-001 `.table-wrap` | | B10, B11 |

## 실행한 명령과 결과

최초 개발
- `npm test`: 321개 통과, 실패 0
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run e2e`(빌드 포함): 233개 중 232개 통과, 1개 실패. 실패는 검증 담당 테스트 `e2e/fnd-001-verify-7.test.ts` "AC136 R22"(아래 "테스트 이의")
- `npx stryker run --mutate web/lib/earn.ts,web/views/earn.ts`: 변이 점수 97.61%(살아남은 변이 6개). 그 뒤 살아남은 변이 중 3개(`pctText`의 자릿수 맞춤 `*`→`/`, Register vault `primary`, 체크박스 `join('')`·필터 묶음 닫는 `</div>`)를 잡는 단위 테스트 단언을 더했다(단위 테스트 다시 실행해 통과). 남은 `isLiqWarn`의 `tvl > 0` 변이 2개(`true`, `>=`)는 같은 동작이다(입력 계약상 `avail` ≥ 0이라 `tvl` 0이면 `avail × 100 < 0`이 늘 거짓)

## 테스트 이의

- `e2e/fnd-001-verify-7.test.ts` "AC136 R22: 스크립트 navigate()로 상세 화면으로 옮긴 뒤 뒤로 가면 앞 화면이 맨 위에서 시작한다": 첫 경우 `['/earn', 'Earn', ['vault', 'VLT-001']]`가 Earn 화면의 h1을 "Earn"(FND-001 빈 자리의 메뉴 이름)으로 기대한다. EARN-001 AC1이 Earn 화면 제목을 "Earn — Vaults"로 정했으므로 이 단언만 실패한다(실제 값 "Earn — Vaults"). 주소와 스크롤 단언은 이 단언 뒤라 실행되지 않지만, 같은 동작을 보는 개발 담당 테스트(`e2e/fnd-001-change-2.test.ts` AC136의 `/earn` 경우)는 통과한다. 검증 담당 파일이라 고치지 않고 실패한 채로 둔다.

## 검증 담당에게 알릴 것

- 다른 스펙 개발 담당의 기존 E2E(검증 담당 파일 `*-verify*` 아님) 중 Earn 화면을 FND-001 빈 자리(h1 "Earn")로 가정한 단언을 EARN-001 AC1의 "Earn — Vaults"로 바꿨다. 다른 확인은 바꾸지 않았다.
  - `e2e/dash-001.test.ts` "AC17 E9": `#dash-open-earn`의 기대 제목
  - `e2e/fnd-001-change-2.test.ts` "AC136": `/earn` 두 경우의 기대 제목
  - `e2e/fnd-001-change.test.ts` "AC110 EX48 EX49"의 `/earn/VLT-001` 경우, "AC132"의 `/earn` 두 경우
  - `e2e/fnd-001.test.ts` "AC16 AC17 AC20 AC21 AC81 EX9~EX12"(`/earn`만 h1 "Earn — Vaults"), "AC19 AC52 EX18", "AC50 AC64", "AC92"의 h1, "AC22: 아직 구현되지 않은 화면은 메뉴 이름을 h1로 연다"에서 Earn을 뺐다(이 AC의 조건인 "아직 구현되지 않은 화면"에서 빠졌다)
- `e2e/fnd-001-verify.test.ts` "B10 B11 B12 AC16"(검증 담당)이 처음 구현에서 1280px `/earn` 표 영역 가로 스크롤(989 > 974)로 실패해, 표 칸 여백을 줄이고(`8px 6px`) 열 머리 줄바꿈을 허용하고 "Pending"을 스위치 아래 줄에 두어 고쳤다. 지금 초기 데이터와, 두 볼트 모두 Curator changed · Low · Pending · "Closed to New Deposits" 배지를 단 경우 모두 1280px에서 표 영역 가로 스크롤이 없다(최소 내용 폭 약 936px / 영역 974px).
- AC41의 Cmd(Meta) 클릭은 macOS에서만 새 탭 수정 키다. Linux에서 Meta 클릭은 보통 클릭이라 링크를 따라 이동한다. `e2e/earn-001.test.ts` AC41은 APR-001처럼 Meta를 macOS에서만 본다.
- AC23: Chrome은 `disabled` 버튼 위의 클릭을 버튼에 보내지 않는다. 스위치 칸(td)에 `data-action="noop"`을 달아 칸의 빈 곳을 눌러도 행 이동이 일어나지 않게 했다. E2E는 스위치(force 클릭)와 칸 빈 곳을 모두 누른다.

## 구현에서 정한 사항

- Status 묶음의 모양: `<fieldset class="f checks"><legend>Status</legend>` 안에 `<label class="chk"><input type="checkbox" id="est-…" value="<상태 값>">상태 값</label>` 세 개. 다른 세 필터는 FND-001 `field()`의 `<label for>`다. 라벨 순서(AC6)는 문서 순서로 Vault ID / Name, Curator, Status(legend), Exposed다. FND-001 `filters()`는 체크박스와 `maxlength`를 지원하지 않아 같은 class(`filters`, `data-filters`)로 필터 묶음을 화면에서 직접 그렸다.
- 머리 버튼 id: `earn-csv`, `earn-register`(스펙이 정하지 않음. CLAUDE.md "고정 id").
- 스위치의 접근 이름: `aria-label="New deposits · <id>"`, `"Exposed · <id>"`. 보이는 글자 On/Off만으로는 어느 열·볼트의 스위치인지 알 수 없어서다. 상태는 `aria-checked`가 알린다.
- "Pending"은 스위치 뒤에 두되 CSS로 스위치 아래 줄에 보인다(1280px 표 폭 때문).
- 유동성 경고 강조: 행 전체 배경 `--warn-bg`, Available liquidity 칸 글자 `--warn` + 굵게(`.t-warn.b`). 라이트 `--mute` 글자/`--warn-bg` 4.52:1, 다크 5.39:1.
- 비율 표시(AC18)는 `avail / tvl × 100`을 부동소수가 아니라 정확한 십진 나눗셈으로 구해 소수 1자리에서 한 번 반올림(절반 올림)한다. 부동소수로 나누면 1.25 같은 절반 경계 값이 1.2499…가 되어 반올림이 달라질 수 있어서다(4장 "반올림은 표시할 때 한 번만"). TVL과 Available liquidity 금액 표시도 `roundFixed`로 한 번 반올림한다.
- Export CSV 버튼은 알림을 띄운 때부터 3200ms(FND-001 토스트 표시 시간) 동안 막는다. 그 사이 화면이 다시 그려져도(역할 전환 등) 막힌 상태로 그린다. 그 사이 다른 토스트가 알림을 바꿔 써도 버튼은 3200ms에 풀린다.
- 화면 조작 상태의 Curator, Exposed 값이 선택지에 없으면(데이터가 바뀐 경우) 선택 상자와 거르기 모두 "All"로 본다.

위 사항 가운데 스펙이 정하지 않은 동작(스위치 aria-label, 선택지 밖 값의 "All" 처리, 다시 그릴 때 Export CSV 막힘 유지 등)은 테스트로 고정하지 않았다.

## 스펙과 다르게 구현한 부분

없음
