# MKT-005 개발 노트

## AC별 구현 위치

공통 파일
- 계산: `web/lib/gateActions.ts` (`retrySync`, `txHash`, `retryToast`, `kybDone`, `cleanInput`, `activeLiqCount`, `canRemoveLiq`, `liqGate`, `removeLiqTitle`, `submitAddLiq`, `submitRemoveLiq`, `GATE_ACT_TEXT`, `RETRY_TX`, `GATE_INPUT_MAX`). 요청 생성과 감사 기록은 기존 `web/lib/requests.ts` `newReq`, `web/lib/state.ts` `addAudit` · `auditTime`(`now()`)을 쓴다
- 모달 화면: `web/views/gateActions.ts` (`addLiqBody`, `removeLiqBody`, `GATE_ACT_IDS`, `GATE_ACT_ACTIONS`, `GATE_MODAL_TEXT`). 모달 틀 · 입력 칸 · 선택 상자는 FND-001 `modalFrame` · `field` · `select`
- 명단 카드 버튼 표시: `web/views/gates.ts` `liqCardHtml` · `liqRowHtml`(R14, AC44)
- 동작: `web/app.ts` MKT-005 절. MKT-004 버튼(`gate-retry-sync`, `gate-add-liquidator`, `liq-remove-<n>`)은 `data-action` 없이 id만 있어 id로 누름을 받는다

단위 테스트: `test/mkt-005.test.ts`, E2E: `e2e/mkt-005.test.ts`
스펙 변경(Q20~Q25) 자기 테스트: 단위 `test/mkt-005-change.test.ts`, E2E `e2e/mkt-005-change.test.ts`

| AC | 구현 | 단위 테스트 (`test/mkt-005.test.ts`) | E2E (`e2e/mkt-005.test.ts`) |
|---|---|---|---|
| AC1 | lib `retrySync`(`TX-` + `seq.tx`, `seq.tx += 1`, `txs.unshift`) | AC1 AC2 AC9 EX1, AC1 | AC1 … EX5 |
| AC2 | lib `retrySync`, `RETRY_TX` | AC1 AC2 AC9 EX1 | AC1 … EX5 |
| AC3, AC4 | lib `retrySync` 재판정(`now === 'ok'`) | AC3 AC4 AC5 AC6 AC10 AC11 EX2, AC3 AC4 | AC1 … EX5 |
| AC5, AC6 | lib `retrySync`(선택 게이트 행만, `gate` 없으면 EG-01) | AC3 … EX2, AC5 AC6 | |
| AC7 | lib `retrySync` → `addAudit` | AC7 EX3 | AC1 … EX5 |
| AC8 | lib `retryToast`, app.ts `onRetrySync`(토스트 한 번) | AC8 EX5 | AC1 … EX5 |
| AC9 | lib `retrySync` 즉시 확정, `txHash` | AC1 AC2 AC9 EX1, AC9 | AC1 … EX5 |
| AC10, AC11 | lib `retrySync` 확정 처리 | AC3 … EX2, AC3 AC4 | AC1 … EX5 |
| AC12 | lib `retrySync`(`initial`만 끔) | AC12, EX4 | AC12 |
| AC13 | views `addLiqBody`, `GATE_ACT_IDS`, app.ts `onAddLiq` | AC13 … EX6, change "AC13 (Q25)" | AC13 … EX6 |
| AC14 | views `addLiqBody`(게이트 선택 칸 · 표 없음) | AC13 … EX6 | |
| AC15 | views `addLiqBody`(`select`, 첫 기관) | AC13 … EX6 | AC13 … EX6 |
| AC16 | views `addLiqBody`(`field` req · help, `readonly`) | AC13 … EX6 | AC13 … EX6 |
| AC17 | app.ts `onAddLiq`(열린 게이트 기억), lib `submitAddLiq` | AC17 EX23 | AC17 AC21 EX23 |
| AC18 | app.ts 동작 `liq-add-inst`(KYB 칸 값만 바꿈) | AC6 AC18 | AC18 EX7 |
| AC19, AC20 | lib `submitAddLiq`(주소 → 문서 순) | AC19 EX9, AC20 EX16 | AC19 AC20 AC37 … |
| AC21, AC22 | lib `submitAddLiq` → `newReq`, app.ts 토스트 | AC21 AC22 AC32 EX8 | AC21 AC22 AC23 AC32 EX8 |
| AC23 | app.ts `liq-add-submit`(`closeModalInternal`) | | AC21 AC22 AC23 AC32 EX8 |
| AC24 | FND-001 모달(`data-modal="cancel"`, ✕, Esc) | | AC24 |
| AC25, AC26 | lib `activeLiqCount`, `canRemoveLiq`, app.ts `onRemoveLiq` | AC25 AC26 EX12 | AC25 EX12 |
| AC27 | lib `removeLiqTitle`, views `removeLiqBody`, app.ts `onRemoveLiq`(열린 카드 게이트 이름) | AC27 EX13 EX24 | AC27 … EX13, AC27 AC45 EX22 EX24 |
| AC28 | lib `submitRemoveLiq` | AC28 EX11 | AC28 AC41 EX11 EX18 |
| AC29, AC30, AC31, AC35 | lib `submitRemoveLiq` → `newReq`, app.ts 토스트 · 닫기 | AC29 AC30 AC31 AC35 EX10 | AC27 AC29 … EX10 EX13 |
| AC32 | lib `submitAddLiq`(`liqs` 안 바꿈) | AC21 AC22 AC32 EX8 | AC21 … EX8 |
| AC33, AC34 | APR-002 `approveRequest` 반영 + MKT-004 명단 카드(이 스펙은 코드 변경 없음) | AC33 AC34 R13(`approveRequest`로 실제 반영) | |
| AC36 | 역할 검사 없음 | AC36(2개) | AC36 |
| AC37 | lib `kybDone`, `submitAddLiq`(KYB 먼저) | AC37 5장, AC37 EX14 EX15 | AC19 AC20 AC37 … |
| AC38 | views `addLiqBody`(`value=""`) | AC13 … EX6 | AC13 … EX6 |
| AC39 | lib `submitAddLiq`(중복 검사 없음) | AC39 EX20 | |
| AC40 | lib `submitRemoveLiq`(동시 변경 먼저, 주소 · 게이트 · Member로 대상 행), app.ts 모달 닫고 안내 | AC40 EX19, AC40, change "AC40 EX25" · "AC40 EX26 AC29" · "AC40 (Q20)" | AC40 EX19, change "AC40 EX25" · "AC47 AC40" |
| AC41 | lib `cleanInput` | AC41 EX17, AC41 EX18 | AC28 AC41 EX11 EX18 |
| AC42 | views `maxlength="500"` | AC13 … EX6, AC27 EX13 EX24 | AC42 |
| AC43 | FND-001 모달 keydown(입력 칸 Enter 막음, Esc 닫음, 바깥 클릭 무시) | | AC43 |
| AC44 | views/gates.ts `liqCardHtml` · `liqRowHtml`(`canEdit`) | AC44 EX21 | AC44 EX21 |
| AC45 | lib `liqGate`, `submitRemoveLiq`, app.ts `onRemoveLiq`(열 때 `liqRm` 기억) | AC45 EX22, change "AC45 (Q21)" | AC27 AC45 EX22 EX24, change "AC45 (Q21)" |
| AC46 | app.ts `onRetrySync`(다시 그린 뒤 포커스) | | change "AC46 EX27", "AC46 (Q22)" |
| AC47 | app.ts `liq-add-submit` · `liq-remove-submit`(`closeModalInternal(true)`), `onRemoveLiq`(`fallback` [+ Add liquidator]) | | change "AC47 EX28", "AC47 AC40" |
| AC48 | lib `submitAddLiq`(게이트 상태 재확인 없음) | change "AC48 (Q24)" | change "AC48 (Q24)" |

## 실행한 명령과 결과

- `npm test`: 통과(1290개)
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run build`: 통과
- `npm run e2e`: 633개 중 632개 통과, 1개 실패. 실패 1개는 검증 담당 파일의 테스트이며 아래 "테스트 이의"에 적었다. 새 `e2e/mkt-005.test.ts` 17개는 모두 통과한다
- `npx stryker run --mutate web/lib/gateActions.ts,web/views/gateActions.ts,web/views/gates.ts:162-162,web/views/gates.ts:179-184`: 97.54%(203개 중 198개 잡힘, 기준 90 이상. lib 98.68, views/gateActions 93.33, views/gates 변경 줄 95.45). 살아남은 5개 중 2개(`gateActions.ts` 206줄 대상 Member 조건, `gates.ts` 182줄 빈 버튼 영역)를 잡는 단위 테스트를 더했다
- 그 뒤 `npx stryker run --mutate web/lib/gateActions.ts:206-206,web/views/gates.ts:182-182`: 93.75%(16개 중 15개). 남은 것은 206줄 `liqGate(x) === target.gate`를 참으로 바꾸는 변이로, 당시 "구현에서 정한 사항"이라 테스트로 고정하지 않았다(스펙 변경 Q20으로 AC40에 정해져 이번 회차 `test/mkt-005-change.test.ts` "AC40 EX25"가 잡는다)
- 그 밖에 살아남은 3개: 확정 전 중간 값 `st: 'Submitted'`(같은 동작 안에서 Confirmed로 바뀌어 결과가 같음), `addLiqBody`의 없는 순번 예외 조건과 문구(조건을 없애도 `it.n` 접근에서 예외가 나 결과가 같음)
- `app.ts`는 단위 테스트 대상이 아니라 변이 테스트에서 뺐다(E2E로 확인)

### 스펙 변경(Q20~Q25 반영) 회차

- `npm test`: 통과(1305개, 새 `test/mkt-005-change.test.ts` 6개 포함)
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run build`: 통과
- `npm run e2e`: 통과(650개, 새 `e2e/mkt-005-change.test.ts` 7개 포함). 최초 개발 때 이의를 적은 `e2e/mkt-004-verify.test.ts` B13은 검증 담당이 고쳐(c7a696f) 지금 통과한다
- 변이 테스트: 소스 코드를 바꾸지 않아(테스트만 추가) 실행하지 않았다

## 스펙 변경 조치 내역

| 스펙 항목 | 조치 |
|---|---|
| AC13(Q25, `al-inst` · `al-kyb` 확정) | 변경 없음 + 테스트만 추가(`test/mkt-005-change.test.ts` "AC13 (Q25)") |
| AC33 · AC34(Q25, `approveRequest`로 실제 반영) | 변경 없음. 기존 자기 테스트 `test/mkt-005.test.ts` "AC33 AC34 R13"이 이미 `approveRequest`로 반영한 뒤 본다 |
| AC40, EX25, EX26, 6장 "같은 주소" 행(Q20) | 테스트만 추가(단위 "AC40 EX25", "AC40 EX26 AC29", "AC40 (Q20)", E2E "AC40 EX25") |
| AC45, 6장 "`gate`가 바뀜" 행(Q21) | 테스트만 추가(단위 · E2E "AC45 (Q21)", E2E "AC47 AC40") |
| AC46, EX27(Q22) | 테스트만 추가(E2E "AC46 EX27", "AC46 (Q22)") |
| AC47, EX28(Q23) | 테스트만 추가(E2E "AC47 EX28", "AC47 AC40") |
| AC48, 6장 "Registered가 아니게 됨" 행(Q24) | 테스트만 추가(단위 · E2E "AC48 (Q24)") |
| 0장 검토 요약 | 해당 코드 없음 |

## 다른 스펙의 기존 테스트에서 고친 단언

MKT-004 개발 담당의 기존 E2E 테스트(검증 담당 파일 아님) 중 MKT-004 AC34 "MKT-005 구현 전에는 버튼을 눌러도 모달이 열리지 않는다"를 고정한 단언만 고쳤다. MKT-005 R1 · R5 · R11이 이 버튼들에 동작을 단다.
- `e2e/mkt-004.test.ts` "AC34": [Retry sync] · [+ Add liquidator] · [Remove]가 화면을 바꾸지 않는다는 단언을 지우고, [+ Register gate]만 무동작(MKT-006 전)으로 남겼다. [+ Add liquidator] · [Remove]는 모달이 열려도 선택 게이트와 주소가 바뀌지 않는다로 바꿨다
- `e2e/mkt-004-change.test.ts` "AC42: Gates 탭의 버튼 · 탭에서 Enter는…": 버튼에서 Enter를 누른 뒤 모달이 열렸으면 Esc로 닫고 다음 버튼으로 가게 했다. Enter의 기본 동작이 막히지 않는다는 단언은 그대로다

`test/mkt-004.test.ts` "AC34"(버튼 HTML에 `data-action`이 없다)는 이 구현에서도 그대로 맞아 고치지 않았다.

## 테스트 이의

스펙 변경 회차: 없음

최초 개발 회차(해소됨: 검증 담당이 c7a696f에서 테스트를 고쳐 지금 통과한다)

| 테스트 | 실패 내용 | 스펙 근거 |
|---|---|---|
| `e2e/mkt-004-verify.test.ts` "B13 AC40 AC33: 키보드만으로 LG-01을 고르고 [+ Add liquidator] · [Remove]에 Tab으로 가며 눌러도 선택 · 주소가 그대로다" | [+ Add liquidator]에서 Enter를 누르면 Add liquidator 모달이 열려 `#modal-root .modal` 개수가 0이 아니다 | MKT-005 R5 · AC13([+ Add liquidator]를 누르면 모달이 열린다), R11 · AC27([Remove]는 Member 2명 이상이면 모달을 연다). 이 테스트가 고정하는 MKT-004 AC34는 "MKT-005 구현 전" 동작이다(MKT-004 R12 "대상 스펙이 구현되기 전에도… 눌러도 화면이 바뀌지 않는다") |

## 검증 담당에게 알릴 것

- 최초 개발 회차의 "테스트 이의" 1건은 해소됐다.
- 스펙 변경 회차: AC46은 다시 그린 [Retry sync]가 활성인 분기를 E2E로 보지 않았다. 재시도하면 그 게이트의 대기 행이 모두 확정되어 Synced가 되므로(EX4) 예시 데이터 흐름에서 활성으로 남는 경우가 없다.
- MKT-004 버튼은 `data-action`이 없어 app.ts가 `#view .gate-members button[id]` 누름을 id로 받는다. [Remove]의 `liq-remove-<n>`은 `liqs` 순번(1부터)으로 청산자를 찾는다(MKT-004 AC35 id 규칙).
- AC33 · AC34는 APR-002가 이미 구현되어 있어 단위 테스트에서 `approveRequest`(역할 co, 모든 확인 체크)로 실제 반영한 뒤 명단 카드 HTML을 본다.
- 0장 "사람이 먼저 볼 것"의 Q18 · MKT-004 관련 표시(LG-02 카드에서 `payload.gate` LG-01 해제 요청이 Removal pending으로 보이는지)는 MKT-004 구현대로다. MKT-004 `liqRemovalPending`은 `payload.gate`를 대조하지 않으므로(MKT-004 Q15) LG-02 카드에서도 Removal pending으로 보이고 [Remove]가 없다.

## 구현에서 정한 사항

- `liq_remove` 대상 게이트 id가 `gates`에 없으면 `target` 이름을 정할 수 없어 AC40과 같이 요청을 만들지 않고 "Changed by another action. Try again."으로 처리한다. 요청을 만들지 않는 쪽이 보수적이다.
- 재시도 해시의 16진 4자리는 `Math.random()`으로 0~0xffff 값을 뽑아 4자리로 0 채움한다(프로토타입은 `toString(16).slice(2,6)`이라 4자리가 안 될 수 있다).

## 스펙과 다르게 구현한 부분

없음
