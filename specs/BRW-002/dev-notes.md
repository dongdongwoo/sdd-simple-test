# BRW-002 개발 노트

## AC별 구현 위치

공통 파일
- 계산: `web/lib/borrow.ts` Maturity 절(`maturityPositions`, `alertLevel`, `canResend`, `applyResend`, `BrwNotice`, `ResendResult`). `BrwPosition.notice`, `BrwCollat.a2`를 선택 필드로 더했다(BRW-001 테스트의 데이터 모양을 깨지 않으려고). Grade · 오라클 배지 · D-day 표기는 BRW-001의 `gradeOfPosition`, `oracleBadge`, `ddayLabel`, 날짜는 `web/lib/dashboard.ts`의 `dday`를 그대로 쓴다. 기록 시각과 감사 기록은 FND-001 `web/lib/state.ts`의 `auditTime`(00-common `now`), `addAudit`
- 화면: `web/views/borrow.ts` (`MAT_COLUMNS`, `MAT_TEXT`, `resendDesc`, `resendButtonId`, `maturityRowHtml`, `maturityHtml`, `BRW_ACTIONS.resend`). `borrowHtml`이 Maturity 탭이면 머리 + 이 카드를 그린다
- 동작: `web/app.ts` `registerAction(BRW_ACTIONS.resend, …)` → FND-001 `reasonModal` → `applyResend` → 토스트 → 다시 그림

단위 테스트: `test/brw-002.test.ts`, E2E: `e2e/brw-002.test.ts`. 스펙 변경(Q25~Q27) 회차에 더한 테스트: `test/brw-002-change.test.ts`, `e2e/brw-002-change.test.ts`. 스펙 변경(Q28, Q29) 회차에 더한 테스트: `test/brw-002-change-2.test.ts`, `e2e/brw-002-change-2.test.ts`

| AC | 구현 | 단위 테스트(이름의 AC ID) | E2E |
|---|---|---|---|
| AC1 | lib `maturityPositions` | AC1 AC3 AC7 AC8 EX1, AC1 AC2 … EX4 EX5, EX21 | AC1 AC8 AC9 … |
| AC2 | lib `maturityPositions`(`dday ≤ 7`) | EX4 EX5, EX21 | |
| AC3 | lib `maturityPositions`(`status === 'Active'`) | AC3, EX1 | |
| AC4 | lib `maturityPositions`(`debt` 조건 없음) | AC4 … EX15 | |
| AC5 | lib `maturityPositions` | EX6, EX7 | |
| AC6 | lib `maturityPositions` 정렬 | AC6 EX8, AC6 AC7 | |
| AC7 | 안정 정렬 | AC7, AC6 AC7 | |
| AC8 | views `maturityHtml` h2 | EX1, AC8 6장 2개 | AC1 … |
| AC9 | views `MAT_COLUMNS` | AC9 | AC1 … |
| AC10~AC16 | views `maturityRowHtml` | EX2, EX3, AC13, AC16 AC22, EX15 | AC1 … |
| AC17 | lib `gradeOfPosition`, views 배지 `GT` | AC17, EX2, EX3, EX6, EX7, EX21 | |
| AC18 | views `c-dday t-bad b`(`dday ≤ 0`) | EX4 EX5, EX6, EX7, EX21, AC18 | |
| AC19 | views 행 `hl-bad` | EX3, AC19 | AC1 … (배경색) |
| AC20 | views 링크 `#/position/<id>`, 행 `brw-open`, 동작 열 `data-action="noop"` | AC20 AC21 | AC20 |
| AC21 | views 버튼 `brw-resend` | AC20 AC21 | AC21 AC26 AC27 EX10 |
| AC22~AC25 | lib `canResend`(`/^Alert \d/`, `Number(t.slice(6))`), `alertLevel` | AC16 AC22, AC23 EX9, AC23 3개, EX13, AC24, AC25, AC39 AC22. 변경 회차: change "AC23 AC25 EX22", "AC23: n은 …", "AC25: /^Alert \d/에 …" | |
| AC26, AC27 | views `MAT_TEXT`, `resendDesc`, FND-001 `reasonModalBody` | AC26 AC27 EX10 | AC21 AC26 AC27 EX10 |
| AC28~AC30, AC33 | lib `applyResend` | EX12, EX18, AC29 | AC28~AC33 … EX18 |
| AC31, AC44 | FND-001 `reasonText`(trim) 결과를 그대로 기록 | AC31 AC44 EX11 EX17 | AC28~AC33 AC31 AC44 EX17 EX18 |
| AC32 | app.ts 토스트 · 다시 그림, FND-001 모달 닫기 | EX12(문구) | AC28~AC33 … |
| AC34 | FND-001 Cancel · ✕ | AC34 R10 | AC34 R10 |
| AC35, AC36 | views `borrowHtml` Maturity 분기 | AC35 AC36 | AC1 … |
| AC37 | 역할 검사 없음 | AC37 | AC37 AC41 |
| AC38 | BRW-001 `oracleBadge` | EX2, AC38 AC42 EX14 | |
| AC39 | lib `gradeOfPosition` null, `canResend` | EX15, AC39 2개 | |
| AC40 | lib `applyResend` 재판정(대상 존재 · `notice` · `canResend`를 모두 확인한 뒤 반영) | AC40 EX16, AC40 2개 | AC40 EX16 |
| AC41 | 횟수 제한 없음 | AC41 6장 | AC37 AC41 |
| AC42 | 계산이 오라클 상태를 보지 않음 | AC38 AC42 EX14 | |
| AC43 | 정확한 십진 비교(`cmp`, `mul`) | EX13, EX19, AC43 | |
| AC45 | `alertLevel`(평가액 0 → `debt × 100 ≥ 0`) | AC45 EX20, AC23 AC39 | |
| AC46 | app.ts `registerAction(BRW_ACTIONS.resend, …)`의 누르는 순간 판정(대상 없음 또는 `!canResend` → `render()`만) | (DOM 동작이라 E2E) | change "AC46 EX23", "AC46: … Enter로 …", "AC46: … 모달을 연다" |
| AC48 | app.ts `focusAfterResendStale`(AC46의 `render()` 뒤 같은 id 버튼 → 그 행 `td.c-pos a` → 옮기지 않음) | (DOM 동작이라 E2E) | change-2 "AC46 AC48 EX24", "AC48 EX24", "AC48: 행이 표에서 사라지면 …" |
| AC49 | app.ts `positions.find` + `canResend`, lib `applyResend`(목록 대상 여부를 보지 않음) | change-2 "AC49 EX25" | change-2 "AC46 AC49 EX25" |
| AC47 | views `resendButtonId`, `maturityRowHtml` 버튼 id. 포커스 돌리기는 FND-001 모달 | change "AC47" | change "AC47" |
| 6장 특수 문자 | `esc()` | 6장 2개 | |
| B11 | `.table-wrap` | | B11 |

## 다른 스펙의 기존 테스트에서 고친 단언

BRW-001 개발 담당 테스트(검증 담당 파일 아님) 중 Maturity 탭 본문을 "Not built yet."으로 가정한 단언만 Liquidation 탭에 한정했다. 이 스펙 R12가 Maturity 본문을 이 카드로 정한다. 다른 단언(머리 한 벌, 탭 선택, 필터 · 카드 없음, 토스트)은 그대로 둔다.
- `test/brw-001.test.ts` "AC2 AC44: Maturity, Liquidation 탭은 …"
- `e2e/brw-001.test.ts` "AC2 AC44: Maturity · Liquidation 탭은 …"

## 실행한 명령과 결과

### 최초 개발 회차

- `npm test`: 564개 통과, 실패 0
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run e2e`(빌드 포함): 354개 모두 통과(새 `e2e/brw-002.test.ts` 8개 포함)
- `npx stryker run --mutate web/lib/borrow.ts:342-404,web/views/borrow.ts:68-214`: 1차 92.95%(277개 중 21개 살아남음). 정렬의 "늦은 만기가 앞" 경우, D-day 칸 class, `debt` 0 · 평가액 0의 알림 단계, 담보별 단계값을 잡는 테스트를 더한 뒤 2차 결과는 아래 "2차"에 적는다
- 2차: 94.30%(281개 중 17개 살아남음, lib 92.17, views 95.63, 기준 90 이상). 남은 것은 계약 밖 값의 예외 분기(마켓 · 담보 · 단계값 없음의 throw와 그 문구), 만기일 비교 함수의 "큼" 분기(V8 정렬이 0과 1을 이 데이터에서 같은 결과로 다룸), `/^Alert \d/`의 `^`(앞에 글자가 붙은 알림 종류는 스펙이 정하지 않음), `resendDesc`의 `notice` 없음 분기(버튼이 `notice`가 있을 때만 보여 닿지 않음), `GT`에 없는 Grade의 기본 색조, BRW-001 영역(142~152행)의 기존 변이다

### 스펙 변경 회차(Q25~Q27 반영)

- `npm test`: 584개 통과, 실패 0
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run e2e`(빌드 포함): 369개 모두 통과(새 `e2e/brw-002-change.test.ts` 4개 포함)
- 변이 테스트: 소스 파일을 바꾸지 않아 실행하지 않았다

### 스펙 변경 회차 2(Q28, Q29 반영)

- `npm run typecheck`: 통과
- `npm run lint`: 통과
- `npm test`: 591개 통과, 실패 0
- `npm run e2e`(빌드 포함): 379개 모두 통과(새 `e2e/brw-002-change-2.test.ts` 4개 포함)
- `npx stryker run --mutate web/app.ts:714-731`: 0.00%(18개 모두 살아남음). 단위 테스트가 `web/app.ts`(DOM 코드)를 실행하지 않기 때문이다. FND-001 dev-notes와 같이 app.ts는 E2E로 검증한다(위 AC48 · AC49 E2E). 바꾼 소스는 app.ts뿐이다

## 스펙 변경 조치 내역

### 회차 2(Q28, Q29)

변경 확인: `git diff 64b1786 HEAD -- specs/BRW-002/spec.md`.

| 스펙 항목 | 조치 |
|---|---|
| AC46 수정(포커스는 AC48, 대상 포지션은 AC49 참조) | 구현 변경(AC48 포커스 처리 추가). 테스트 추가(E2E change-2 "AC46 AC48 EX24", "AC46 AC49 EX25") |
| AC48 추가(다시 그린 뒤 포커스: 같은 id 버튼 → Position 링크 → 옮기지 않음) | 구현 변경(`web/app.ts` `focusAfterResendStale`). 테스트 추가(E2E change-2 3개). ①(같은 id 버튼이 남는 경우)은 누른 순간 조건이 어긋나면 다시 그린 표도 같은 데이터로 판정해 버튼이 없으므로 화면 조작으로 재현할 수 없어 테스트하지 않았다 |
| AC49 추가(대상 포지션은 `positions` 배열 기준, 목록 대상 여부는 판정하지 않음) | 테스트만 추가(단위 change-2 "AC49 EX25", E2E change-2 "AC46 AC49 EX25"). 현재 구현이 이미 그렇다 |
| AC40 수정(AC49 참조) | 테스트만 추가(위 AC49 테스트가 [Apply now] 반영을 본다) |
| EX24 추가 | 테스트 추가(E2E "AC46 AC48 EX24", "AC48 EX24") |
| EX25 추가 | 테스트 추가(단위 · E2E "AC49 EX25") |
| 6장 행 갱신 · 추가 | 위 AC48 · AC49 테스트 |
| 0장 검토 요약 갱신 | 변경 없음 |

### 회차 1(Q25~Q27)

변경 확인: `git diff 2cb007b HEAD -- specs/BRW-002/spec.md`. Q25~Q27 답이 모두 "현재 구현대로"라 소스 코드는 바꾸지 않고 자기 테스트만 더했다.

| 스펙 항목 | 조치 |
|---|---|
| AC23 수정(`/^Alert \d/`, 일곱째 글자부터 `Number()`, NaN이면 버튼 없음) | 테스트만 추가(`test/brw-002-change.test.ts` "AC23 AC25 EX22", "AC23: n은 …") |
| AC25 수정(`/^Alert \d/`에 맞지 않으면 버튼 있음, "xAlert 1") | 테스트만 추가("AC23 AC25 EX22", "AC25: /^Alert \d/에 …") |
| AC46 추가(누르는 순간 판정, 어긋나면 모달 · 토스트 없이 다시 그림) | 테스트만 추가(`e2e/brw-002-change.test.ts` AC46 3개) |
| AC47 추가(버튼 id `brw-resend-<포지션 id>`, 포커스 돌리기) | 테스트만 추가(단위 "AC47", E2E "AC47") |
| EX22 추가 | 테스트만 추가("AC23 AC25 EX22") |
| EX23 추가 | 테스트만 추가(E2E "AC46 EX23") |
| 6장 행 2개 추가(누르기 전 조건 사라짐, "Alert n" 형식 이탈) | 테스트만 추가(위 AC46, AC23 · AC25 테스트) |
| 0장 검토 요약 갱신 | 변경 없음 |

## 테스트 이의

없음

## 검증 담당에게 알릴 것

- AC20의 "동작 열 밖의 행 영역" 판정: 동작 열 칸(`td.c-act`) 전체를 `data-action="noop"`으로 두어, 버튼이 없는 빈 곳을 눌러도 이동하지 않는다(프로토타입의 `td onclick="event.stopPropagation()"`과 같음).
- AC28 E2E의 Memo 앞뒤 공백 처리는 FND-001 `reasonText`가 한다(AC44대로 이 스펙에서 따로 두지 않음).
- AC40 E2E는 모달이 열린 뒤 `/dist/app.js`의 `state.data`를 직접 바꿔 재현한다(Q7 답 "테스트는 데이터를 직접 바꿔 재현한다").
- 대상 화면(Position Detail, BRW-004)은 아직 FND-001 빈 자리라 AC20 E2E는 주소 이동까지만 본다.

## 구현에서 정한 사항

- 동작 열 머리는 빈 `<th></th>`다(AC9 "빈 칸").

## 스펙과 다르게 구현한 부분

없음
