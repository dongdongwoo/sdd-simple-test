판정: PASS
회차: 1
차수: 1

# MKT-005 정합 체크 리포트 (보강 차수 1)

대조 범위: `git diff main...HEAD -- . ':(exclude)specs'` (13개 파일: web/app.ts, web/lib/gateActions.ts(신규), web/views/gateActions.ts(신규), web/views/gates.ts, test/mkt-005.test.ts, test/mkt-005-verify.test.ts, test/mkt-005-change.test.ts(신규), e2e/mkt-005.test.ts, e2e/mkt-005-verify.test.ts, e2e/mkt-005-change.test.ts(신규), e2e/mkt-004.test.ts, e2e/mkt-004-verify.test.ts, e2e/mkt-004-change.test.ts)

새 스펙 전체(AC1~AC48, EX1~EX28, 6장, Q1~Q25)를 기준으로 다시 대조했다. 직접 실행 결과: `npm test` 1306/1306 통과, `npm run typecheck` · `npm run lint` 통과, `npm run e2e` 650/650 통과.

## 대조표

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | web/lib/gateActions.ts `retrySync`(`TX-${seq.tx}`, `seq.tx += 1`, `txs.unshift`) | test/mkt-005 "AC1 AC2 AC9 EX1", "AC1: id는 그때의 seq.tx" | id · seq.tx · 맨 앞 · 길이 6 값 비교 |
| AC2 | 충족 | `retrySync`의 `tx`, `RETRY_TX` | test/mkt-005 "AC1 AC2 AC9 EX1", e2e/mkt-005 "AC1 … EX5" | 전 필드 비교, st Confirmed |
| AC3 | 충족 | `retrySync` 재판정(`now === 'ok'` → Add pending) + 확정 루프 | test/mkt-005 "AC3 AC4 AC5 AC6 AC10 AC11 EX2", "AC3 AC4: now가 ok면…" | st Member, req · chain 현재 시각 |
| AC4 | 충족 | 같은 위치(그 밖 → Removal pending) | 위 두 테스트 | st Removed |
| AC5 | 충족 | `continue`(Member · Removed) | test/mkt-005 "AC5 AC6", test/mkt-005-verify 불변식 | 행 deepEqual |
| AC6 | 충족 | `(r.gate \|\| DEFAULT_ENTER_GATE) === g.id` 필터 | test/mkt-005 "AC5 AC6" | gate 없음 · null · '' 는 EG-01 |
| AC7 | 충족 | `addAudit(GATE_ACT_TEXT.retryAction, g.name, '')` | test/mkt-005 "AC7 EX3", "AC36: Retry sync 감사 기록" | 전 필드 비교 |
| AC8 | 충족 | `retryToast`, app.ts `onRetrySync`의 `toast` 1회 | e2e/mkt-005 "AC1 … EX5"(`#toast` 1개, 문구) | |
| AC9 | 충족 | `tx.st='Confirmed'`, `txHash` | test/mkt-005 "AC9: 해시…", e2e/mkt-005-verify "6장 Q4 AC9" | 정규식, stage/err 유지 |
| AC10 | 충족 | 확정 루프(Add pending → Member, chain) | test/mkt-005 "AC3 … AC10 AC11 EX2" | 다른 게이트 행 불변 포함 |
| AC11 | 충족 | 같은 루프(Removal pending → Removed) | 같은 테스트 | |
| AC12 | 충족 | `if (g.initial) g.initial = false`, `base` 미접근 | test/mkt-005 "AC12", e2e/mkt-005 "AC12" | |
| AC13 | 충족 | app.ts `onAddLiq` → `openModal(GATE_MODAL_TEXT.addTitle, addLiqBody)`, `GATE_ACT_IDS`(al-inst · al-kyb · la · ld) | test/mkt-005-change "AC13 (Q25)", test/mkt-005 "AC13 … EX6", e2e/mkt-005 "AC13 …" | Q25 답대로 id 확정 |
| AC14 | 충족 | `addLiqBody`(select 1개, 표 없음) | test/mkt-005 "AC13 … EX6" | |
| AC15 | 충족 | `select(I.inst, insts.map(n), it.n)`, idx 0 | test/mkt-005 "AC13 … EX6", e2e | |
| AC16 | 충족 | `field(..., {req, help})`, KYB `readonly` | test/mkt-005 "AC13 … EX6", e2e "AC13 …"(isDisabled false) | |
| AC17 | 충족 | `onAddLiq`의 `liqAdd.gate`(열린 게이트), `submitAddLiq` | test/mkt-005 "AC17 EX23", e2e "AC17 AC21 EX23" | |
| AC18 | 충족 | app.ts `GATE_ACT_ACTIONS.inst`(KYB 칸 값만 바꿈) | e2e/mkt-005 "AC18 EX7" | |
| AC19 | 충족 | `submitAddLiq` 문서 검사 | test/mkt-005 "AC19 EX9", e2e "AC19 AC20 AC37 …" | |
| AC20 | 충족 | 주소 검사가 문서 검사보다 앞, 형식 검사 없음 | test/mkt-005 "AC20 EX16", e2e | |
| AC21 | 충족 | `newReq(state,'liq_add', gate.name, summary, {n, addr, gate})` | test/mkt-005 "AC21 AC22 AC32 EX8", e2e | 문서 값 미포함 확인 |
| AC22 | 충족 | 기존 `newReq`(REQ-L-4자리, 감사 기록), `requestCreatedToast` | 같은 테스트 | |
| AC23 | 충족 | addSubmit 핸들러 `closeModalInternal(true)` | e2e "AC21 … EX8" | |
| AC24 | 충족 | FND-001 모달 부품, 이 기능은 요청을 만들지 않음 | e2e/mkt-005 "AC24"(두 모달 × Cancel · ✕ · Esc) | |
| AC25 | 충족 | `onRemoveLiq`의 `canRemoveLiq` → `toast(lastOne)` | e2e "AC25 EX12", test "AC25 AC26 EX12" | |
| AC26 | 충족 | `activeLiqCount`(liqs 전체 Member) | test "AC25 AC26 EX12", verify 불변식, e2e/mkt-005-verify "6장 AC26" | |
| AC27 | 충족 | `removeLiqTitle(g.name)`(열린 게이트), `removeLiqBody` | test "AC27 EX13 EX24", e2e "AC27 AC29 …", "AC27 AC45 EX22 EX24" | |
| AC28 | 충족 | `submitRemoveLiq` Reason 검사(동시 변경 뒤) | test "AC28 EX11", e2e "AC28 AC41 EX11 EX18" | |
| AC29 | 충족 | `newReq('liq_remove', g.name, 'Remove '+n+' · '+reason, {addr, gate})` | test "AC29 AC30 AC31 AC35 EX10", e2e | |
| AC30 | 충족 | `newReq` 감사 기록, 토스트 뒤 `closeModalInternal` | 같은 테스트, e2e | |
| AC31 | 충족 | `submitRemoveLiq`는 liqs를 쓰지 않음 | test "AC29 …"(liqs deepEqual) | |
| AC32 | 충족 | `submitAddLiq`는 liqs를 쓰지 않음 | test "AC21 AC22 AC32 EX8" | |
| AC33 | 충족 | 표시는 기존 web/views/gates.ts, 반영은 APR-002 `approveRequest` | test/mkt-005 "AC33 AC34 R13", test/mkt-005-verify "AC33 AC17 EX23" | Q25 답대로 `approveRequest`로 실제 반영 뒤 두 카드 확인 |
| AC34 | 충족 | 같은 위치 | test/mkt-005 "AC33 AC34 R13", test/mkt-005-verify "AC34 AC45" | Removed 행 남고 두 카드에서 [Remove] 없음 |
| AC35 | 충족 | `createRequest`, `requestCreatedToast` | test "AC29 … AC35 EX10" | |
| AC36 | 충족 | 역할 검사 없음 | test/mkt-005 "AC36"(2건), e2e "AC36" | |
| AC37 | 충족 | `submitAddLiq` 첫 줄 `kybDone` | test "AC37 5장", "AC37 EX14 EX15", e2e | |
| AC38 | 충족 | `value=""` | test "AC13 … EX6", e2e | |
| AC39 | 충족 | 중복 검사 없음 | test "AC39 EX20" | |
| AC40 | 충족 | `submitRemoveLiq` 206행(주소 · `liqGate(x) === target.gate` · Member 행 탐색) → stale, app.ts에서 모달 닫고 `GATE_ACT_TEXT.stale` | test/mkt-005 "AC40 EX19" 외 2건, test/mkt-005-change "AC40 EX25", "AC40 EX26 AC29", "AC40 (Q20)", verify 불변식 "AC40 AC45 EX25 EX26", e2e "AC40 EX19", e2e/mkt-005-change "AC40 EX25", "AC47 AC40" | Q20 답의 대상 행 정의 그대로, Reason보다 먼저, requests · audit · seq 불변 |
| AC41 | 충족 | `cleanInput` | test "AC41 EX17", "AC41 EX18", verify 불변식 | |
| AC42 | 충족 | `maxlength="500"`(la, ld, lr) | e2e "AC42" | |
| AC43 | 충족 | FND-001 `onKeydown`, textarea 기본 줄바꿈 | e2e "AC43", e2e/mkt-005-verify "AC43 IME", "B13 AC24 AC43" | |
| AC44 | 충족 | web/views/gates.ts `liqCardHtml`의 `canEdit`, `liqRowHtml(…, canEdit)` | test "AC44 EX21", verify "AC44 R14", e2e "AC44 EX21" | |
| AC45 | 충족 | `onRemoveLiq`의 `liqRm = { addr, gate: liqGate(l) }`(열 때 정함), `submitRemoveLiq`의 `target.gate` 사용 | test "AC45 EX22", test/mkt-005-change "AC45 (Q21)", e2e "AC27 AC45 EX22 EX24", e2e/mkt-005-change "AC45 (Q21)" | 열린 사이 gate가 바뀌어도 열 때 값 |
| AC46 | 충족 | app.ts `onRetrySync`: `render()` 뒤 `#gate-retry-sync`가 활성이면 그 버튼, 아니면 `gateSelectId(g.id)`에 focus | e2e/mkt-005-change "AC46 EX27 (Q22)", "AC46 (Q22)" | 활성 분기는 재시도 뒤 도달하지 않음(재시도가 대기 행을 모두 확정) |
| AC47 | 충족 | Add: `closeModalInternal(true)`로 연 버튼 복귀. Remove: `showModal(..., { fallback: #gate-add-liquidator })` + `closeModalInternal(true)` | e2e/mkt-005-change "AC47 EX28 (Q23)", "AC47 AC40 (Q23, Q20)" | 요청 생성 뒤 [Remove] 사라짐 → `gate-add-liquidator`, stale 뒤 [Remove] 남음 → `liq-remove-1` |
| AC48 | 충족 | `submitAddLiq`는 게이트 `st`를 보지 않음 | test/mkt-005-change "AC48 (Q24)"(Pending · Paused · Removed), e2e/mkt-005-change "AC48 (Q24)" | |

### 4.1 예시

| 항목 | 판정 | 검증 테스트 |
|---|---|---|
| EX1 | 충족 | test/mkt-005 "AC1 AC2 AC9 EX1", e2e/mkt-005 "AC1 … EX5" |
| EX2 | 충족 | test/mkt-005 "AC3 … EX2", test/mkt-005-verify "EX2" |
| EX3 | 충족 | test/mkt-005 "AC7 EX3", e2e |
| EX4 | 충족 | test/mkt-005 "EX4", e2e(Synced, 비활성, 213) |
| EX5 | 충족 | test/mkt-005 "AC8 EX5", e2e |
| EX6 | 충족 | test/mkt-005 "AC13 … EX6", e2e "AC13 … EX6" |
| EX7 | 충족 | e2e "AC18 EX7" |
| EX8 | 충족 | test "AC21 AC22 AC32 EX8", e2e |
| EX9 | 충족 | test "AC19 EX9", e2e |
| EX10 | 충족 | test "AC29 … EX10", e2e |
| EX11 | 충족 | test "AC28 EX11", e2e |
| EX12 | 충족 | e2e "AC25 EX12", test "AC25 AC26 EX12" |
| EX13 | 충족 | e2e "AC27 AC29 … EX13", test "AC27 EX13 EX24" |
| EX14 | 충족 | test "AC37 EX14 EX15", e2e |
| EX15 | 충족 | test "AC37 EX14 EX15" |
| EX16 | 충족 | test "AC20 EX16", e2e |
| EX17 | 충족 | test "AC41 EX17" |
| EX18 | 충족 | test "AC41 EX18", e2e |
| EX19 | 충족 | test "AC40 EX19", e2e "AC40 EX19" |
| EX20 | 충족 | test "AC39 EX20" |
| EX21 | 충족 | test "AC44 EX21", e2e |
| EX22 | 충족 | test "AC45 EX22", e2e "AC27 AC45 EX22 EX24" |
| EX23 | 충족 | test "AC17 EX23", e2e "AC17 AC21 EX23" |
| EX24 | 충족 | e2e "AC27 AC45 EX22 EX24", test "AC27 EX13 EX24" |
| EX25 | 충족 | test/mkt-005-change "AC40 EX25 (Q20)", e2e/mkt-005-change "AC40 EX25 (Q20)" |
| EX26 | 충족 | test/mkt-005-change "AC40 EX26 AC29 (Q20)" |
| EX27 | 충족 | e2e/mkt-005-change "AC46 EX27 (Q22)" |
| EX28 | 충족 | e2e/mkt-005-change "AC47 EX28 (Q23)" |

### 엣지 케이스 · 오류 처리

| 행 | 판정 | 구현 위치 · 검증 |
|---|---|---|
| 대기 행 0개 / Registered 아님 → [Retry sync] 비활성 | 충족 | MKT-004 기존 표시, 재검사 없음. test "EX4" |
| 초기 적재 중 새 게이트 | 충족 | `retrySync` initial 끔. e2e "AC12" |
| Submitted 동안 화면 이동 | 충족 | 즉시 확정(AC9) |
| Registered 아닌 Liquidator 게이트 | 충족 | AC44 |
| 주소 · 문서 둘 다 빔 | 충족 | test "AC20 EX16" |
| 500자 초과 | 충족 | e2e "AC42" |
| Enter, Esc | 충족 | e2e "AC43", "AC24" |
| Reason 줄바꿈 | 충족 | test "AC41 EX18" |
| Submitted 동안 재클릭 | 충족 | e2e/mkt-005-verify "6장 Q4 AC9" |
| 재시도 Tx 실패 | 충족 | 실패 처리 코드 없음 |
| 역할 ops · appr · co | 충족 | AC36 |
| 문서 빔 · 공백 | 충족 | AC19 |
| 주소 빔 · 공백 | 충족 | AC20 |
| KYB 미완료 기관 | 충족 | AC37 |
| 중복 주소 추가 | 충족 | AC39 |
| Reason 빔 · 공백 | 충족 | AC28 |
| 마지막 Member에 [Remove] | 충족 | AC25 |
| 2명 중 1명 해제 검토 중 | 충족 | e2e/mkt-005-verify "6장 AC26" |
| 모달 열린 뒤 데이터 변경 | 충족 | AC40 |
| 같은 주소 행이 gate만 다르게 여럿 | 충족 | AC40, EX25 (test · e2e mkt-005-change) |
| 모달 열린 사이 행의 gate가 바뀜 | 충족 | AC45 (Q21), AC40 (test "AC40 (Q20)", e2e "AC47 AC40") |
| Add 모달 열린 사이 게이트가 Registered가 아니게 됨 | 충족 | AC48 |
| Liquidator 게이트 둘 이상 | 충족 | AC17, AC26, AC27, AC45 테스트 |
| 이미 해제 검토 중인 청산자 | 충족 | MKT-004 표시. e2e "AC27 AC29 …"(요청 뒤 `#liq-remove-2` 없음) |
| [Submit for approval] 빠르게 두 번 | 충족 | e2e/mkt-005-verify "6장 빠르게 두 번" |
| APR-002 반려 | 충족 | 이 기능은 liqs를 바꾸지 않음(AC31, AC32). 표시는 MKT-004 |

### 미결 질문 답

| 질문 | 판정 | 근거 |
|---|---|---|
| Q1 | 충족 | AC36 |
| Q2 | 충족 | AC2 signer |
| Q3 | 충족 | AC9, 실패 처리 없음 |
| Q4 | 충족 | e2e/mkt-005-verify "6장 Q4 AC9" |
| Q5 | 충족 | AC12, EX4 |
| Q6 | 충족 | Sync Pending 추가 없음 |
| Q7 | 충족 | AC37 |
| Q8 | 충족 | AC19, AC20, AC38, 판정 순서 |
| Q9 | 충족 | AC21 |
| Q10 | 충족 | AC39 |
| Q11 | 충족 | AC26, AC40 |
| Q12 | 충족 | 철회, AC33 · AC34 |
| Q13 | 충족 | AC26 |
| Q14 | 충족 | AC18 |
| Q15 | 충족 | AC41 |
| Q16 | 충족 | AC41~AC43 |
| Q17 | 충족 | AC44 |
| Q18 | 충족 | AC17, AC27, AC45 |
| Q19 | 충족 | AC27, EX24 |
| Q20 | 충족 | AC40, EX25, EX26 |
| Q21 | 충족 | AC45 |
| Q22 | 충족 | AC46, EX27 |
| Q23 | 충족 | AC47, EX28 |
| Q24 | 충족 | AC48 |
| Q25 | 충족 | AC13 id, AC33 · AC34 `approveRequest` 방식 |

### 공통 기준(specs/_baseline.md)

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | `npm test` 1306/1306, `npm run e2e` 650/650 직접 실행 |
| B2 | 충족 | `npm run lint` · `npm run typecheck` 통과 |
| B3 | 충족 | 바뀐 기존 동작은 MKT-004 버튼에 동작이 생긴 것(AC13, AC27, R1)과 R14 표시 조건뿐이고 모두 이 스펙이 요구한다 |
| B10 | 충족 | e2e/mkt-005-verify "B10 B11 B12: 폭 1280px…" |
| B11 | 충족 | e2e/mkt-005-verify "B10 B11 B12: 폭 400px…" |
| B12 | 충족 | 모든 MKT-005 E2E가 `errors` 빈 배열 확인 |
| B13 | 충족 | e2e/mkt-005-verify "B13 R1 R5 R11", "B13 AC24 AC43" |
| B14 | 충족 | e2e/mkt-005-verify "B14" |
| B20~B22 | 해당 없음 | API 변경 없음 |

## 인터페이스 불일치

없음. `txs[]`(AC2 필드 + `hash`), `seq.tx` · `seq.req`, `requests[]`(liq_add payload {n, addr, gate}, liq_remove payload {addr, gate}), `audit[]`(FND-001 형식), `gates[].initial` 쓰기 · `base` 미접근, `enter[]`의 st · req · chain 쓰기, `liqs[]` 읽기만, `LIQ_INST` 읽기가 5장과 같다. 고정 id(`al-inst`, `al-kyb`, `la`, `ld`, `lr`, `gate-retry-sync`, `gate-add-liquidator`, `gate-select-<id>`)가 AC13 · AC27 · AC46 · AC47과 같다.

## 스펙 밖 변경

없음.

## 기존 코드 수정

| 파일 위치 | 내용 | 동작 변화 |
|---|---|---|
| web/views/gates.ts `liqRowHtml`, `liqCardHtml` | `canEdit`(게이트 `st === 'Registered'`)로 Registered가 아니면 [+ Add liquidator] · [Remove]를 그리지 않음 | 있음. R14 · AC44가 요구한 변경(스펙 밖 변경 아님) |
| web/app.ts MKT-004 절 주석, import 줄 | 주석을 "나머지 세 버튼은 MKT-005 절이 받는다"로 고침, import 추가 | 없음 |
| e2e/mkt-004.test.ts "AC34" | 세 버튼 무동작 검사를 빼고, 모달을 연 뒤 Esc로 닫아도 선택 · 주소가 그대로인지 보도록 고침 | 테스트 기대값 변화. AC13 · AC27로 버튼이 동작하게 되어 필요한 수정 |
| e2e/mkt-004-verify.test.ts "B13 AC40 AC33" | Enter로 모달이 열리고 Esc로 닫으면 연 버튼으로 포커스가 돌아오는지 보도록 고침 | 같은 이유 |
| e2e/mkt-004-change.test.ts "AC42" | 모달이 열리면 Esc로 닫는 한 줄 추가 | 같은 이유 |

## 제외 항목 침범

없음. 자동 확인 표 · 게이트 선택 칸 없음(AC14 테스트), 게이트 해제 · 승인 처리 · 게이트 등록 · 재시도 실패 모의 코드 없음. FND-001의 모달 · 토스트 · 감사 기록 · `newReq`는 기존 함수를 그대로 쓴다. web/views/gates.ts의 버튼 표시 조건 변경은 "제외"의 "버튼의 표시 조건(MKT-004)"에 걸리지만 R14 · AC44가 이 스펙에 명시적으로 요구하므로 침범으로 보지 않는다(스펙 질문 1).

## 스펙 질문

판정에 영향 없음.

1. 2장 "제외"는 버튼의 위치 · 표시 · 활성 조건을 MKT-004 범위로 두지만 R14 · AC44는 이 스펙이 표시 조건을 정한다. 제외 문구에 "R14는 예외"라고 적어 두면 좋다.
2. `liq_remove` 대상 게이트 id가 `gates`에 없을 때 구현은 stale 안내로 처리한다(web/lib/gateActions.ts 209행 `!g`). 5.1 입력 계약으로는 생기지 않는다.
3. 화면이 다시 그려지지 않은 채 데이터가 바뀐 뒤(AC40 · AC48처럼 테스트가 데이터를 직접 바꾸는 경우) 남아 있는 버튼을 누를 때의 동작을 스펙이 정하지 않았다. (가) 열린 Liquidator 게이트의 `st`가 Registered가 아니게 바뀐 뒤 아직 화면에 남은 [+ Add liquidator]를 누르면 구현은 모달을 열지 않고 아무 안내도 없다(web/app.ts `onAddLiq`). (나) `liqs`가 줄어 [Remove] id의 순번에 해당하는 행이 없으면 구현은 아무 동작도 하지 않는다(web/app.ts `onRemoveLiq`). 각각 모달을 열지, 안내를 띄울지 정해 주세요(아래 변이 분류 이의 1, 2).
4. 재시도 Tx 해시의 16진 4자리는 `Math.random()`으로 0~0xffff를 뽑아 4자리로 0 채움한다(AC9 형식에는 맞음).

## 사람 확인 요청

없음. 화면 항목(B10~B14, AC43 · AC46 · AC47 포커스)은 E2E로 확인됐다.

## 변이 분류 이의

verify-report.md의 "다" 37건을 코드에서 확인했다. gateActions.ts:114(곧바로 덮어씀), views/gateActions.ts:55(어느 쪽이든 예외), app.ts:1081 조건 → false(재시도가 그 게이트의 대기 행을 모두 확정해 `hasUnsynced`가 거짓이므로 다시 그린 [Retry sync]는 늘 비활성), 1105 · 1110 · 1111 · 1119 · 1128 · 1131 · 1142는 동의한다. 아래 2건은 화면이 다시 그려지기 전에 데이터가 바뀌면 결과가 달라진다. 그 결과를 스펙이 정하지 않았으므로 맞는 분류는 "나"다(스펙 질문 3).

| 번호 | 변이 위치 | 결과가 달라지는 입력 | 맞는 분류 |
|---|---|---|---|
| 1 | web/app.ts:1086 `!g \|\| g.kind !== 'Liquidator' \|\| g.st !== 'Registered'` → `false`(및 `g.st !== 'Registered'` 부분 조건 → `false`) | LG-01 명단 카드를 연 뒤 다시 그리지 않고 `gates`의 LG-01 `st`를 "Paused"로 바꾸고 화면에 남은 [+ Add liquidator]를 누른다. 원래: 모달이 열리지 않는다. 변이: Add liquidator 모달이 열리고 제출하면 Paused 게이트 대상 `liq_add` 요청이 생긴다 | 나 |
| 2 | web/app.ts:1094 `!l \|\| !g` → `false`(및 `\|\|` → `&&`) | LG-01 카드에서 `liqs`에 Member 3명이 있는 상태로 그린 뒤 다시 그리지 않고 `liqs`를 앞 2명으로 줄이고 `#liq-remove-3`을 누른다. 원래: 아무 동작 없음. 변이: `l`이 undefined라 `l.addr`에서 TypeError가 나 콘솔 오류가 생긴다 | 나 |

## 검증 agent에게 요청할 사항

없음.

## 개발 agent에게 요청할 수정 사항

없음.
