# EARN-004 개발 노트

## AC별 구현 위치

공통 파일
- 요청 생성(R15): `web/lib/requests.ts` (`ApprovalRequest`, `RequestStore`, `createRequest`, `requestId`, `requestLabel`, `requestCreatedAction`, `requestCreatedToast`)
- 계산: `web/lib/vault.ts` (`pendingFor`, `vaultGateText`, `moneyText`, `availPctText`, `DepositorFilter`, `HOLD_OPTIONS`, `defaultDepositorFilter`, `depositorFilterFromUi`, `filterDepositors`, `depositorsOf`, `accruedYield`, `normalizeName`, `parseMinDeposit`, `plainNumber`, `submitVaultEdit`). 십진 계산은 `web/lib/dashboard.ts`의 `dec`, `add`, `roundFixed`, 비율은 `web/lib/earn.ts` `pctText`, 검색은 `web/lib/state.ts` `matchText`를 쓴다.
- 화면: `web/views/vault.ts` (`vaultHtml`, `vaultResultsHtml`, `depositorsResultsHtml`, `vaultEditBody`, `VAULT_TABS`, `VAULT_IDS`, `VAULT_ACTIONS`, `VAULT_TEXT`, `DEPOSITOR_COLUMNS`, `ALLOC_COLUMNS`)
- 화면 등록과 동작: `web/app.ts` (`registerView('vault', { tabs, render, results })`, 동작 `vault-back`, `vault-csv`, `vault-dq`, `vault-dh`, `vault-edit`, `vault-edit-submit`, `focusAfterVaultEdit`)
- 스타일: `web/styles.css` (EARN-004 절: `.t-ok`, `.t-neu`, `.t-bad`, `.vault-edit`, `.vault-dep`)

단위 테스트: `test/earn-004.test.ts`, E2E 테스트: `e2e/earn-004.test.ts` (테스트 이름에 AC ID가 있다)

| AC | 구현 | 단위 테스트 | E2E |
|---|---|---|---|
| AC1 | views `headHtml` 뒤로 가기, app `vault-back` → `navigate('earn')` | AC1 | AC1 |
| AC2 | views `headHtml` H1, `badge(status)` | AC2 AC3 AC4 EX1, AC2 | |
| AC3 | views `headHtml` Exposed/Hidden 배지 | AC2 AC3 AC4 EX1, AC3 AC6 EX8 | |
| AC4 | views `headHtml` 아래 줄(`<span class="mono">` 주소, `fmt(min,0)`) | AC2 AC3 AC4 EX1, AC34 EX16 | |
| AC5 | views `headHtml` 버튼 순서 | AC5 AC6 AC7 AC8 AC11 EX2 | |
| AC6 | views `headHtml` | AC3 AC6 EX8, AC5… | |
| AC7 | views `headHtml` ("Reopen") | AC7 EX19 | |
| AC8 | views(활성 버튼) | AC5… | AC52 AC8 |
| AC9 | lib `pendingFor`, views `button({disabled, reason:'Pending'})` | AC9 AC10 | AC9 |
| AC10 | lib `pendingFor`(find), views 배너 | AC9 AC10, AC10 | AC32 AC33… |
| AC11 | lib `pendingFor` | AC11 | |
| AC12 | views `VAULT_TABS` | AC12 | |
| AC13 | app `registerView` tabs(FND-001 `setTab`) | AC13 | AC13 AC44 |
| AC14 | FND-001 `resolveTab`(등록한 탭 목록) | | AC14 AC38 EX20 EX21 |
| AC15 | views `overviewHtml`, lib `moneyText`, `availPctText` | AC15 AC17 EX3, EX4 | |
| AC16 | lib `availPctText` | AC16 EX7 | |
| AC17 | lib `vaultGateText` | AC17 EX17 EX18, EX3, EX4 | |
| AC18 | views `overviewHtml` 표 | AC18 AC19 EX5, EX6 | |
| AC19 | views `CONCENTRATION_PCT` | AC18 AC19 EX5, EX6 | |
| AC20 | views `depositorsHtml` 요약(`dapN`, 목록의 hold 수) | AC20 AC25… EX9, EX10, EX30, EX13 | AC24 EX11 |
| AC21 | lib `filterDepositors`(`matchText(q, inv+name)`) | AC21 AC25 EX11 EX34 | AC24 EX11 |
| AC22 | lib `HOLD_OPTIONS`, `filterDepositors` | AC22, AC20 AC22 AC25 EX10 | AC50 AC22 EX10 |
| AC23 | lib `filterDepositors`(AND) | AC23 AC47 EX12 | |
| AC24 | views 필터 묶음(`data-filters`, id `dq`/`dh`), `vaultResultsHtml`, FND-001 결과 영역만 다시 그리기 | AC24 AC36 AC53, AC24 AC50 | AC24 EX11 |
| AC25 | views `depositorsResultsHtml` 제목 | EX9, EX10, EX11, EX12 | AC24 |
| AC26 | views `DEPOSITOR_COLUMNS` | AC20 AC25 AC26 AC27 EX9 | |
| AC27 | lib `accruedYield`, `moneyText` | EX9, EX13, AC27 AC37 EX22, AC27 AC55 EX35 EX38 EX40 | AC37 AC55 |
| AC28 | views 행에 동작 없음 | AC28 | AC28 |
| AC29 | views `vaultEditBody`, lib `plainNumber`, app `vault-edit` → `openModal` | AC29 AC48, AC29(plainNumber) | AC29 AC49 |
| AC30 | FND-001 모달 Cancel, ✕ | | AC30 AC51 EX36 |
| AC31 | lib `normalizeName`, `parseMinDeposit`, `submitVaultEdit`, app `vault-edit-submit`(토스트, 모달 유지) | AC31 EX25…, AC31 AC57…, AC31 AC32 AC41 AC48 EX26 | AC31 AC57 EX24 EX31 EX42 |
| AC32 | lib `submitVaultEdit` → `createRequest` | AC32 AC54 EX14, EX26, EX32 EX37 EX39, AC32(현재 name) | AC32 AC33 AC51 AC56 |
| AC33 | app 제출 뒤 `render()` | AC33 EX15 | AC32 AC33… |
| AC34 | views는 볼트 값과 요청 상태로만 그림 | AC34 EX16 | |
| AC35 | app `vault-csv` → `toast('CSV exported')` | | AC35 |
| AC36 | views `depositorsHtml` 라벨, placeholder | AC24 AC36 AC53 | |
| AC37 | views `class="b"`, `t-ok`/`t-neu`/`t-bad`, styles | AC37, AC27 AC37 EX22 | AC37 AC55 |
| AC38 | FND-001 `resolveTab` | | AC14 AC38 EX20 EX21 |
| AC39 | app `vaultEditId`와 `modal` 확인(닫힌 뒤 제출 무시) | | AC39 |
| AC40 | views 모든 값 `esc()` | AC40 | |
| AC41 | 역할 분기 없음, `by`는 `state.role` | AC31 AC32 AC41 AC48 EX26, AC41 | AC41 |
| AC42 | lib `submitVaultEdit`(동시 변경 먼저), app 모달 닫기와 토스트 | AC42 EX28 EX33 EX41 | AC42 AC51 EX28 EX33, AC42 AC46 AC51 EX41 |
| AC43 | app `ui['vaultDep']`(FND-001이 메뉴에서 ui를 비움), lib `depositorFilterFromUi` | AC43 | AC43 |
| AC44 | FND-001 `setTab`(replace) | | AC13 AC44 |
| AC45 | FND-001(메모리 상태, 주소 바뀌면 모달 닫기) | | AC45 |
| AC46 | FND-001 `notFoundHtml`, views `vaultHtml`(데이터가 바뀌어 볼트가 없을 때도 같은 안내) | AC46 EX29 | AC46 EX29 |
| AC47 | FND-001 `table()` 빈 표 | AC47 EX23, AC23 AC47 EX12, AC20 AC47 EX30, AC47 5.1 | |
| AC48 | views `maxlength="500"`, lib `normalizeName` | AC48, AC48 EX27 | AC48 |
| AC49 | FND-001 모달(첫 입력 포커스, Esc, Enter 무시, Tab 가두기, 바깥 클릭 무시) | | AC29 AC49 |
| AC50 | FND-001 IME 처리와 선택 상자 결과 영역 갱신 | AC24 AC50 | AC50, AC50 AC22 EX10 |
| AC51 | app `focusAfterVaultEdit`(제출, AC42), FND-001 모달 닫기(Cancel, ✕, Esc) | | AC30 AC51 EX36, AC32 AC33 AC51 AC56, AC42 AC51…, AC42 AC46 AC51 EX41 |
| AC52 | views Exposed, New deposits 버튼에 동작 없음 | AC52 | AC52 AC8 |
| AC53 | views `maxlength="500"` | AC24 AC36 AC53 | AC53 |
| AC54 | lib `createRequest` | AC54, AC32 AC54 EX14 | |
| AC55 | lib `accruedYield` | AC27 AC55 EX35 EX38 EX40 | AC37 AC55 |
| AC56 | app 제출 뒤 FND-001 `audit()`(기록과 패널 다시 그리기), `toast()`; lib `requestCreatedAction`, `requestCreatedToast` | AC56 | AC32 AC33 AC51 AC56 |
| AC57 | lib `submitVaultEdit`의 `field`, app 포커스 이동 | AC31 AC57 EX24… | AC31 AC57 EX24 EX31 EX42 |

## 실행한 명령과 결과

- `npm test`: 통과 (397개 통과, 0개 실패)
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run e2e`: 288개 중 284개 통과, 4개 실패. 실패한 4개는 모두 아래 "테스트 이의"에 적은 기존 테스트다. 새 E2E `e2e/earn-004.test.ts` 25개는 모두 통과한다.
- `npx stryker run --mutate web/lib/vault.ts,web/lib/requests.ts,web/views/vault.ts`: 변이 점수 94.17(기준 90 이상). 343개 중 323개 잡힘, 20개 살아남음(파일별 lib/requests.ts 92.86, lib/vault.ts 93.94, views/vault.ts 94.51). 살아남은 것은 HTML 틀 문자열(`<div class="stats">` 등), 음수 `min`의 `plainNumber` 분기(입력 계약상 `min`은 양수), 표에 없는 요청 유형의 label 처리(구현에서 정한 사항이라 테스트로 고정하지 않음) 등이다.

### 재작업 1회차

- `npm test`: 통과 (409개 통과, 0개 실패. 검증 테스트 포함)
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run e2e`: 통과 (296개 통과, 0개 실패)

## 재작업 조치 내역

### 1회차 (verify-report.md 회차 1)

| 번호 | 심각도 | 조치 내용 |
|---|---|---|
| 1 | 상 | 리포트 "테스트 이의 답변"대로 Vault Detail 빈 자리를 가정한 기존 E2E 단언 4곳을 EARN-004 기준으로 고쳤다. 구현 코드는 바꾸지 않았다. `e2e/fnd-001.test.ts` "AC16 AC17 AC20 AC21 AC81 EX9~EX12 …": `/vault/VLT-001`의 H1 기대값을 'Hanwha Earn Vault'로(EARN-004 AC2, 주석 추가). `e2e/fnd-001-change.test.ts` "AC105 AC112 EX40 EX41 …": 탭 등록 없는 화면 목록에서 `#/vault/VLT-001`을 뺐다(EARN-004 AC12, 주석 추가). 같은 파일 "AC107 EX42~EX45 …": H1 기대값 'Earn' → 'Hanwha Earn Vault'(EARN-004 AC2). `e2e/earn-001.test.ts` "AC24 …": "Not built yet." 단언을 `#view h1`이 'Hanwha Earn Vault II'라는 단언으로 바꾸고 테스트 이름을 "… 이동하고 Vault Detail이 열린다"로 고쳤다. 동작이 바뀐 구현은 없어 자기 테스트는 더하지 않았다(이 네 단언이 곧 바뀐 기대를 고정한다). |

품질 지적 1~4는 심각도 "하"라 고치지 않았다.

## 테스트 이의

없음 (1회차 재작업에서 아래 이전 이의는 검증 담당 답변대로 해소했다)

### 이전 이의 (최초 개발, 해소됨)

네 테스트는 Vault Detail 화면이 아직 없던 때(FND-001 빈 자리 "Not built yet.", 탭 줄 없음, 제목은 메뉴 이름 "Earn")를 고정한다. EARN-004가 이 화면을 채우므로 스펙대로 구현하면 실패한다. 고치지 않고 실패한 채로 둔다.

| 테스트 | 실패 내용 | 스펙 근거 |
|---|---|---|
| `e2e/earn-001.test.ts` "AC24: New deposits, Exposed 칸 밖의 행 영역을 누르면 #/vault/<id>로 이동하고 Not built yet." | 이동은 맞지만 화면에 "Not built yet."이 없다(Vault Detail이 그려진다) | EARN-004 R1~R9, AC2(H1은 볼트 `name`), AC12(탭), AC15(Overview 요약 카드) |
| `e2e/fnd-001-change.test.ts` "AC105 AC112 EX40 EX41: 화면 스펙이 탭을 등록하지 않은 빈 자리의 탭 줄" | `#/vault/VLT-001`에 탭 줄이 있다(1개) | EARN-004 R4, AC12(탭은 Overview, Depositors), AC13. 이 FND 테스트의 조건("탭을 등록하지 않은 빈 자리")에서 vault가 빠졌다(같은 파일의 주석처럼 approvals가 빠진 것과 같은 경우) |
| `e2e/fnd-001-change.test.ts` "AC107 EX42~EX45: 상세 주소의 ID(퍼센트 인코딩, 풀 수 없는 인코딩, /, 대소문자)" | `#/vault/VLT%2D001`의 H1이 "Earn"이 아니라 "Hanwha Earn Vault"다 | EARN-004 AC2 "H1은 볼트 `name`이다", EX1 |
| `e2e/fnd-001.test.ts` "AC16 AC17 AC20 AC21 AC81 EX9~EX12: 5.4 표의 Admin 화면 주소를 열면 그 화면, 선택 메뉴, 위치 표시" | `/vault/VLT-001`의 H1이 "Earn"이 아니라 "Hanwha Earn Vault"다(위치 표시와 선택 메뉴는 맞다) | EARN-004 AC2, EX1 |

## 검증 담당에게 알릴 것

- (최초 개발) 위 네 테스트는 EARN-004 화면 기준으로 바꿔야 한다. → 1회차 재작업에서 바꿨다.
- AC56의 "감사 기록 패널"은 패널이 열려 있을 때 화면에서 확인했고(E2E), 닫혀 있을 때는 FND-001 `audit()`대로 `audit` 데이터에만 남는다(spec-review-2 5-1).
- AC14, AC38의 `history.length`는 이미 열린 화면에서 주소를 바꾼 뒤의 값으로 확인했다. 처음 열 때(`page.goto`)는 Playwright가 about:blank 항목을 남기므로 처음 값은 확인하지 않았다.

## 구현에서 정한 사항

- Accrued yield의 천 단위 구분(spec-review 5-1): AC27은 `+{반올림한 값}`이라고만 적었고, 같은 행의 Principal · Current value와 EX9("+3,912.30", "+1,410.20")가 천 단위 구분을 쓴다. 반올림은 `roundFixed`로 한 번 하고, 그 결과를 `fmt(..., 2)`로 천 단위 구분해 쓴다(EX9와 같음). 음수도 "-1,234.00"처럼 구분한다.
- Min Deposit의 매우 큰 값(spec-review 4-1, spec-review-2 4-1): 스펙 문장대로 `Number(입력)`과 그 값을 `fmt(값, 입력 소수 자릿수)`로 쓴다. Number로 정확히 나타낼 수 없는 입력은 summary와 payload가 입력과 다를 수 있고, 400자리 같은 값은 `Infinity`("∞")가 된다. 스펙이 정하지 않은 거절 사유를 더하지 않으려고 따로 막지 않았다. `em` 칸에 `maxlength`도 두지 않았다(스펙에 없음). 테스트로 고정하지 않았다.
- `em`에 미리 채우는 문자열(spec-review 4-2): 현재 `min`을 지수 표기 없는 십진 문자열로 채운다(10000 → "10000", 1e21 → "1000000000000000000000"). 고치지 않고 제출해도 AC31을 통과하게 하려는 것이다. 보통 값(정수, 짧은 소수)은 `String(min)`과 같다.
- AC31의 "숫자"(spec-review 4-5): ASCII 0~9만 숫자로 본다. 전각 숫자("２００００")는 "Enter a positive amount"로 거절된다. 입력을 바꾸지 않는 쪽이라 보수적으로 골랐다.
- 감사 기록을 남기는 쪽(spec-review 4-3, spec-review-2 4-4): 화면(`web/app.ts`)이 FND-001 `audit()`를 부른다(기록과 패널 다시 그리기를 함께 한다). `web/lib/requests.ts` `createRequest`는 R15대로 요청 삽입과 `seq.req` 증가만 한다.
- 요청 생성 함수의 인자(spec-review 4-6, spec-review-2 4-3): `createRequest(state: { data: { requests, seq, today }, role }, { type, target, summary, payload }, nowMs = Date.now())`. `at`은 FND-001 `auditTime(today, nowMs)`(공통 문서 8장 `now()`와 같은 식)다. 요청 유형 표(`RT`)에 없는 `type`도 거절하지 않고 만든다. 감사 기록 글자의 label은 표에 없으면 `type` 값을 그대로 쓴다(`requestLabel`).
- 모달이 열린 사이 볼트가 없어지거나 잠긴 뒤 Cancel, ✕, Esc로 닫을 때(spec-review 4-4): FND-001 모달 동작 그대로다. 다시 그리지 않고 Edit 버튼(연 버튼)으로 포커스를 돌린다. 그 뒤 Edit을 누르면 모달을 열지 않고 화면을 다시 그린다(볼트가 없으면 not found 안내, 잠겼으면 잠금 표시).
- 데이터가 바뀌어 볼트가 없어진 뒤 화면을 다시 그릴 때: 주소 해석(FND-001 `route.notFound`)은 그대로이므로 `vaultHtml`이 볼트를 못 찾으면 FND-001 `notFoundHtml('vault', id)`를 그린다(AC42 · AC51 · EX41의 not found 안내).
- 머리: FND-001 `pageHead`의 `sub`는 글자만 받아 주소를 고정폭 글꼴(AC4)로 감쌀 수 없다. 공통 부품을 고치지 않으려고 `web/views/vault.ts`의 `headHtml`이 같은 구조(`page-head`, `ph-main`, `ph-title`, `sub`, `acts`)를 직접 그린다.
- 컨트롤 id: 머리 버튼은 `vault-csv`, `vault-edit`, `vault-exposed`, `vault-newdep`, 모달 제출 버튼은 `vault-edit-submit`(스펙에 없는 id).
- Display Name 칸(`en`)과 Min Deposit 칸(`em`)에 필수 표시(`*`)와 함께 `required` 속성을 달았다. form이 아니라 브라우저 검사는 일어나지 않는다.
- Export CSV(Vault Detail)는 EARN-001과 달리 토스트가 보이는 동안 버튼을 막지 않는다(EARN-004 스펙에 없음).

## 스펙과 다르게 구현한 부분

없음
