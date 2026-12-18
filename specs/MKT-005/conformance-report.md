판정: PASS
회차: 1
차수: 0

# MKT-005 정합 체크 리포트

대조 범위: `git diff main...HEAD -- . ':(exclude)specs'` (11개 파일: web/app.ts, web/lib/gateActions.ts(신규), web/views/gateActions.ts(신규), web/views/gates.ts, test/mkt-005.test.ts, test/mkt-005-verify.test.ts, e2e/mkt-005.test.ts, e2e/mkt-005-verify.test.ts, e2e/mkt-004.test.ts, e2e/mkt-004-verify.test.ts, e2e/mkt-004-change.test.ts)

직접 실행 결과: `npm test` 1299/1299 통과, `npm run typecheck` 통과, `npm run e2e` 643/643 통과.

## 대조표

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | web/lib/gateActions.ts `retrySync`(id `TX-${seq.tx}`, `seq.tx += 1`, `txs.unshift`) | test/mkt-005 "AC1 AC2 AC9 EX1", "AC1: id는 그때의 seq.tx" | id · seq.tx · 맨 앞 추가 · txs 길이 6을 값으로 비교 |
| AC2 | 충족 | `retrySync`의 `tx` 객체, `RETRY_TX` | test/mkt-005 "AC1 AC2 AC9 EX1"(deepEqual 전 필드), e2e/mkt-005 "AC1 … EX5" | type · target · signer · at(auditTime=now()) · dwell · stage · err · parent · st Confirmed 비교 |
| AC3 | 충족 | `retrySync` 재판정 루프(`now === 'ok'` → Add pending) + 확정 루프 | test/mkt-005 "AC3 AC4 AC5 AC6 AC10 AC11 EX2", "AC3 AC4: now가 ok면…" | st Member, req · chain 현재 시각 |
| AC4 | 충족 | 같은 위치(그 밖 → Removal pending) | 위 두 테스트 | st Removed, req · chain 현재 시각, 상태 이름과 무관 |
| AC5 | 충족 | `retrySync`의 `continue`(Member · Removed) | test/mkt-005 "AC5 AC6", test/mkt-005-verify 불변식 | 행 deepEqual 그대로 |
| AC6 | 충족 | `rows` 필터 `(r.gate \|\| DEFAULT_ENTER_GATE) === g.id` | test/mkt-005 "AC5 AC6"(gate 없음 · null · ''는 EG-01, 다른 게이트 그대로) | 다른 게이트 행 deepEqual 그대로 |
| AC7 | 충족 | `retrySync`의 `addAudit(GATE_ACT_TEXT.retryAction, g.name, '')` | test/mkt-005 "AC7 EX3", "AC36: Retry sync 감사 기록" | audit 1건 전 필드 비교 |
| AC8 | 충족 | `retryToast`, app.ts `onRetrySync`의 `toast(r.toast)` 1회 | e2e/mkt-005 "AC1 … EX5"(`#toast` 1개, 문구 EX5) | 토스트 수와 문구 확인 |
| AC9 | 충족 | `retrySync` 확정부(`tx.st='Confirmed'`, `txHash`) | test/mkt-005 "AC9: 해시…", "AC1 AC2 AC9 EX1", e2e/mkt-005-verify "6장 Q4 AC9" | 해시 정규식, st Confirmed, stage/err 유지 |
| AC10 | 충족 | `retrySync` 확정 루프(Add pending → Member, chain) | test/mkt-005 "AC3 AC4 AC5 AC6 AC10 AC11 EX2" | 다른 게이트 행 불변 포함 |
| AC11 | 충족 | 같은 루프(Removal pending → Removed) | 같은 테스트 | 같음 |
| AC12 | 충족 | `if (g.initial) g.initial = false`, `base` 미접근 | test/mkt-005 "AC12", e2e/mkt-005 "AC12"(배너 꺼짐, base 182) | initial false, base 그대로, 필드 생성 없음 |
| AC13 | 충족 | app.ts `onAddLiq` → `openModal(GATE_MODAL_TEXT.addTitle, addLiqBody(...))`, web/views/gateActions.ts `GATE_ACT_IDS` | e2e/mkt-005 "AC13 AC15 AC16 AC38 EX6", test/mkt-005 "AC13 … EX6" | 제목, id al-inst · al-kyb · la · ld |
| AC14 | 충족 | `addLiqBody`(select 1개, 표 없음) | test/mkt-005 "AC13 … EX6"(select 1개, table 없음, input 3개) | 게이트 선택 칸 · 자동 확인 표 없음 |
| AC15 | 충족 | `addLiqBody`의 `select(I.inst, insts.map(x=>x.n), it.n, …)`, `onAddLiq`의 idx 0 | test/mkt-005 "AC13 … EX6", e2e/mkt-005 "AC13 …" | 선택지 순서와 첫 번째 선택 |
| AC16 | 충족 | `addLiqBody`의 `field(..., {req, help})`, KYB `readonly` | test/mkt-005 "AC13 … EX6", e2e/mkt-005 "AC13 …"(라벨 *, readonly, isDisabled false) | 라벨 · 도움말 · 필수 표시 · readonly |
| AC17 | 충족 | `onAddLiq`의 `liqAdd.gate = {id, name}`(열린 게이트), `submitAddLiq`의 target · payload.gate | test/mkt-005 "AC17 EX23", e2e/mkt-005 "AC17 AC21 EX23" | LG-02 카드 → target LG-02 이름, payload.gate LG-02 |
| AC18 | 충족 | app.ts `registerAction(GATE_ACT_ACTIONS.inst)`(KYB 칸 값만 바꿈, 다시 그리지 않음) | e2e/mkt-005 "AC18 EX7" | KYB In review, la · ld 유지 |
| AC19 | 충족 | `submitAddLiq`의 `cleanInput(letterRaw) === ''` | test/mkt-005 "AC19 EX9", e2e/mkt-005 "AC19 AC20 AC37 …" | 안내 문구, 상태 불변, 모달 열림 |
| AC20 | 충족 | `submitAddLiq` 주소 검사가 문서 검사보다 앞 | test/mkt-005 "AC20 EX16"(형식 검사 없음 포함), e2e "AC19 AC20 AC37 …" | 주소 안내 먼저, 형식 검사 없음 |
| AC21 | 충족 | `submitAddLiq` → `newReq(state,'liq_add', gate.name, summary, {n, addr, gate})` | test/mkt-005 "AC21 AC22 AC32 EX8"(요청 deepEqual, 문서 값 미포함), e2e "AC21 …" | 전 필드 비교 |
| AC22 | 충족 | web/lib/requests.ts `createRequest`(REQ-L-4자리), `newReq`의 감사 기록, app.ts `requestCreatedToast` | test/mkt-005 "AC21 AC22 AC32 EX8", e2e "AC21 … EX8"(토스트) | id · seq.req 14 · audit · 안내 |
| AC23 | 충족 | addSubmit 핸들러의 `closeModalInternal(true)` | e2e/mkt-005 "AC21 … EX8"(모달 0개) | |
| AC24 | 충족 | FND-001 모달 부품(`data-modal="cancel"`, ✕, Esc), 이 기능은 요청을 만들지 않음 | e2e/mkt-005 "AC24"(두 모달 × Cancel · ✕ · Esc, requests · seq · audit 불변) | |
| AC25 | 충족 | app.ts `onRemoveLiq`의 `canRemoveLiq` → `toast(GATE_ACT_TEXT.lastOne)` | e2e/mkt-005 "AC25 EX12", test/mkt-005 "AC25 AC26 EX12" | 모달 0개, 문구, requests 불변 |
| AC26 | 충족 | `activeLiqCount`(liqs 전체 Member 수, gate · 요청 무관) | test/mkt-005 "AC25 AC26 EX12", test/mkt-005-verify 불변식, e2e/mkt-005-verify "6장 AC26" | |
| AC27 | 충족 | `onRemoveLiq`의 `removeLiqTitle(g.name)`(열린 게이트), `removeLiqBody` | test/mkt-005 "AC27 EX13 EX24", e2e/mkt-005 "AC27 AC29 …", "AC27 AC45 EX22 EX24" | 제목 · 안내 · textarea#lr · 버튼 |
| AC28 | 충족 | `submitRemoveLiq`의 Reason 검사(동시 변경 검사 뒤) | test/mkt-005 "AC28 EX11", e2e "AC28 AC41 EX11 EX18" | 안내 · 상태 불변 · 모달 열림 |
| AC29 | 충족 | `submitRemoveLiq` → `newReq('liq_remove', g.name, 'Remove '+n+' · '+reason, {addr, gate})` | test/mkt-005 "AC29 AC30 AC31 AC35 EX10", e2e 같은 이름 | 전 필드 비교 |
| AC30 | 충족 | `newReq`의 감사 기록, removeSubmit 핸들러의 토스트 뒤 `closeModalInternal` | test/mkt-005 "AC29 …"(audit deepEqual), e2e "AC27 AC29 …"(토스트, 모달 0개) | |
| AC31 | 충족 | `submitRemoveLiq`는 liqs를 쓰지 않음 | test/mkt-005 "AC29 …"(liqs deepEqual SAMPLE), e2e(liqs[1].st Member) | |
| AC32 | 충족 | `submitAddLiq`는 liqs를 쓰지 않음 | test/mkt-005 "AC21 AC22 AC32 EX8", e2e "AC21 …"(liqs 길이 2) | |
| AC33 | 충족 | 표시는 기존 web/views/gates.ts(liqs 전체를 모든 Liquidator 카드에 그림), 반영은 APR-002 `approveRequest` | test/mkt-005 "AC33 AC34 R13", test/mkt-005-verify "AC33 AC17 EX23" | 실제 승인 반영 뒤 LG-01 · LG-02 두 카드에 Member 행 |
| AC34 | 충족 | 같은 위치 | test/mkt-005 "AC33 AC34 R13", test/mkt-005-verify "AC34 AC45" | Removed 행이 남고 두 카드에서 [Remove] 없음 |
| AC35 | 충족 | `createRequest`(id · seq · at), `requestCreatedToast` | test/mkt-005 "AC29 … AC35 EX10", e2e 같은 이름 | |
| AC36 | 충족 | 역할 검사 없음(onRetrySync · onAddLiq · onRemoveLiq) | test/mkt-005 "AC36"(2건), e2e/mkt-005 "AC36"(appr · co 화면 조작) | by · who · role 값 |
| AC37 | 충족 | `submitAddLiq` 첫 줄 `kybDone` 검사, 선택지는 LIQ_INST 전체 | test/mkt-005 "AC37 5장", "AC37 EX14 EX15", e2e "AC19 AC20 AC37 …" | 입력과 무관하게 KYB 안내 먼저, Institution F 선택 가능 |
| AC38 | 충족 | `addLiqBody`의 `value=""` | test/mkt-005 "AC13 … EX6", e2e "AC13 …" | |
| AC39 | 충족 | `submitAddLiq`에 중복 검사 없음 | test/mkt-005 "AC39 EX20" | 같은 주소 두 번 모두 생성 |
| AC40 | 충족 | `submitRemoveLiq` 첫 판정(대상 Member 행 · canRemoveLiq) → stale, app.ts에서 모달 닫고 `GATE_ACT_TEXT.stale` | test/mkt-005 "AC40 EX19" 외 2건(Reason 비어도 stale), e2e "AC40 EX19" | requests · audit · seq 불변, 모달 닫힘, 문구 |
| AC41 | 충족 | `cleanInput`(줄바꿈 → 공백, trim), 주소 · Reason 모두 적용 | test/mkt-005 "AC41 EX17", "AC41 EX18", test/mkt-005-verify 불변식, e2e "AC28 AC41 …" | |
| AC42 | 충족 | `maxlength="500"`(la, ld, lr) | e2e/mkt-005 "AC42"(505자 입력 → 500), test/mkt-005 HTML 비교 | |
| AC43 | 충족 | FND-001 `onKeydown`(모달 안 input Enter preventDefault, Esc 닫기), textarea는 기본 줄바꿈 | e2e/mkt-005 "AC43", e2e/mkt-005-verify "AC43 IME", "B13 AC24 AC43" | Enter 무동작, lr 줄바꿈, 바깥 클릭 무시, IME, Tab 가둠 |
| AC44 | 충족 | web/views/gates.ts `liqCardHtml`의 `canEdit = g.st === 'Registered'`, `liqRowHtml(…, canEdit)` | test/mkt-005 "AC44 EX21", test/mkt-005-verify "AC44 R14"(여러 상태), e2e "AC44 EX21" | |
| AC45 | 충족 | `onRemoveLiq`의 `liqGate(l)`, `submitRemoveLiq`의 `gates.find(id === target.gate).name` | test/mkt-005 "AC45 EX22", e2e "AC27 AC45 EX22 EX24" | 열린 카드 LG-02에서도 target LG-01 |

### 4.1 예시

| 항목 | 판정 | 검증 테스트 | 근거 |
|---|---|---|---|
| EX1 | 충족 | test/mkt-005 "AC1 AC2 AC9 EX1", e2e/mkt-005 "AC1 … EX5" | |
| EX2 | 충족 | test/mkt-005 "AC3 … EX2", test/mkt-005-verify "EX2"(inv 대조) | |
| EX3 | 충족 | test/mkt-005 "AC7 EX3", e2e "AC1 … EX5" | |
| EX4 | 충족 | test/mkt-005 "EX4", e2e "AC1 … EX5"(Synced, 버튼 비활성, 213) | |
| EX5 | 충족 | test/mkt-005 "AC8 EX5", e2e | |
| EX6 | 충족 | test/mkt-005 "AC13 … EX6", e2e "AC13 … EX6" | |
| EX7 | 충족 | e2e "AC18 EX7" | |
| EX8 | 충족 | test/mkt-005 "AC21 AC22 AC32 EX8", e2e 같은 이름 | |
| EX9 | 충족 | test/mkt-005 "AC19 EX9", e2e "AC19 AC20 AC37 …" | |
| EX10 | 충족 | test/mkt-005 "AC29 … EX10", e2e | |
| EX11 | 충족 | test/mkt-005 "AC28 EX11", e2e | |
| EX12 | 충족 | e2e "AC25 EX12", test "AC25 AC26 EX12" | |
| EX13 | 충족 | e2e "AC27 AC29 … EX13", test "AC27 EX13 EX24" | |
| EX14 | 충족 | test "AC37 EX14 EX15"(seq.req 13), e2e | |
| EX15 | 충족 | test "AC37 EX14 EX15", e2e | |
| EX16 | 충족 | test "AC20 EX16", e2e | |
| EX17 | 충족 | test "AC41 EX17" | |
| EX18 | 충족 | test "AC41 EX18", e2e "AC28 AC41 EX11 EX18" | |
| EX19 | 충족 | test "AC40 EX19", e2e "AC40 EX19" | |
| EX20 | 충족 | test "AC39 EX20" | |
| EX21 | 충족 | test "AC44 EX21", e2e "AC44 EX21" | |
| EX22 | 충족 | test "AC45 EX22", e2e "AC27 AC45 EX22 EX24" | |
| EX23 | 충족 | test "AC17 EX23", e2e "AC17 AC21 EX23" | |
| EX24 | 충족 | e2e "AC27 AC45 EX22 EX24", test "AC27 EX13 EX24" | |

### 엣지 케이스 · 오류 처리

| 행 | 판정 | 구현 위치 · 검증 | 근거 |
|---|---|---|---|
| 대기 행 0개 / Registered 아님 → [Retry sync] 비활성 | 충족 | MKT-004 기존 표시(gateSync), 이 기능은 다시 검사하지 않음. test "EX4" | 스펙대로 행 수 재검사 없음 |
| 초기 적재 중 새 게이트 | 충족 | `retrySync` initial 끔. e2e "AC12" | |
| Submitted 동안 화면 이동 | 충족 | 즉시 확정. test "AC1 AC2 AC9 EX1" | 생기지 않음 |
| Registered 아닌 Liquidator 게이트 | 충족 | AC44와 같음 | |
| 주소 · 문서 둘 다 빔 | 충족 | test "AC20 EX16" | |
| 500자 초과 | 충족 | e2e "AC42" | |
| Enter, Esc | 충족 | e2e "AC43", "AC24" | |
| Reason 줄바꿈 | 충족 | test "AC41 EX18" | |
| Submitted 동안 재클릭 | 충족 | e2e/mkt-005-verify "6장 Q4 AC9" | Tx 1건, 버튼 비활성 |
| 재시도 Tx 실패 | 충족 | 실패 처리 없음(코드 확인) | |
| 역할 ops · appr · co | 충족 | AC36과 같음 | |
| 문서 빔 · 공백 | 충족 | AC19 | |
| 주소 빔 · 공백 | 충족 | AC20 | |
| KYB 미완료 기관 | 충족 | AC37 | |
| 중복 주소 추가 | 충족 | AC39 | |
| Reason 빔 · 공백 | 충족 | AC28 | |
| 마지막 Member에 [Remove] | 충족 | AC25 | |
| 2명 중 1명 해제 검토 중 | 충족 | e2e/mkt-005-verify "6장 AC26" | |
| 모달 열린 뒤 데이터 변경 | 충족 | AC40 | |
| Liquidator 게이트 둘 이상 | 충족 | AC17, AC26, AC27, AC45 테스트 | |
| 이미 해제 검토 중인 청산자 | 충족 | MKT-004 표시. e2e "AC27 AC29 …"(요청 뒤 `#liq-remove-2` 없음) | |
| [Submit for approval] 빠르게 두 번 | 충족 | e2e/mkt-005-verify "6장 빠르게 두 번" | 요청 1건씩 |
| APR-002 반려 | 충족 | 이 기능의 변경 없음(liqs 미변경은 AC31 · AC32로 확인). 표시는 MKT-004 범위 | |

### 미결 질문 답

| 질문 | 판정 | 근거 |
|---|---|---|
| Q1 | 충족 | AC36 |
| Q2 | 충족 | AC2 signer "Ops wallet" |
| Q3 | 충족 | AC9 즉시 확정, 실패 처리 없음 |
| Q4 | 충족 | e2e/mkt-005-verify "6장 Q4 AC9" |
| Q5 | 충족 | AC12, EX4(213) |
| Q6 | 충족 | Sync Pending 상태 추가 없음(코드 확인) |
| Q7 | 충족 | AC37 |
| Q8 | 충족 | AC19, AC20, AC38, 판정 순서 KYB → 주소 → 문서 / 동시 변경 → Reason |
| Q9 | 충족 | AC21(문서 값 미포함 검사) |
| Q10 | 충족 | AC39 |
| Q11 | 충족 | AC26, AC40 |
| Q12 | 충족 | 철회, AC33 · AC34 |
| Q13 | 충족 | AC26 |
| Q14 | 충족 | AC18 |
| Q15 | 충족 | AC41 |
| Q16 | 충족 | AC41, AC42, AC43 |
| Q17 | 충족 | AC44 |
| Q18 | 충족 | AC17, AC27(문구 그대로), AC45 |
| Q19 | 충족 | AC27, EX24 |

### 공통 기준(specs/_baseline.md)

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | `npm test` 1299/1299, `npm run e2e` 643/643 직접 실행 |
| B2 | 충족 | `npm run typecheck`(= lint) 통과 |
| B3 | 충족 | 바뀐 기존 동작은 MKT-004 버튼이 동작을 갖게 된 것(AC13, AC27)과 R14 표시 조건뿐이다. 모두 이 스펙이 요구한다. 아래 "기존 코드 수정" 참고 |
| B10 | 충족 | e2e/mkt-005-verify "B10 B11 B12: 폭 1280px…" |
| B11 | 충족 | e2e/mkt-005-verify "B10 B11 B12: 폭 400px…"(문서 가로 스크롤 없음) |
| B12 | 충족 | 모든 MKT-005 E2E가 `errors` 빈 배열 확인 |
| B13 | 충족 | e2e/mkt-005-verify "B13 R1 R5 R11", "B13 AC24 AC43" |
| B14 | 충족 | e2e/mkt-005-verify "B14"(라이트 · 다크 4.5:1 이상) |
| B20~B22 | 해당 없음 | API 변경 없음 |

## 인터페이스 불일치

없음. `txs[]`(AC2 필드 + `hash`), `seq.tx` · `seq.req`, `requests[]`(liq_add payload {n, addr, gate}, liq_remove payload {addr, gate}), `audit[]`(FND-001 형식), `gates[].initial` 쓰기 · `base` 미접근, `enter[]`의 st · req · chain 쓰기, `liqs[]` 읽기만, `LIQ_INST` 읽기가 5장과 같다.

## 스펙 밖 변경

없음.

## 기존 코드 수정

| 파일 위치 | 내용 | 동작 변화 |
|---|---|---|
| web/views/gates.ts `liqRowHtml`, `liqCardHtml` | `canEdit`(게이트 `st === 'Registered'`) 인자를 더해 Registered가 아니면 [+ Add liquidator] · [Remove]를 그리지 않음 | 있음. R14 · AC44가 요구한 변경이다(스펙 밖 변경 아님) |
| web/app.ts 1046행 주석, import 줄 | MKT-004 절 주석을 "나머지 세 버튼은 MKT-005가 받는다"로 고침, import 추가 | 없음 |
| e2e/mkt-004.test.ts "AC34" | [Retry sync] · [+ Add liquidator] · [Remove]가 무동작이라는 검사를 빼고, 모달이 열린 뒤 Esc로 닫아도 선택 · 주소가 그대로인지 보도록 고침 | 테스트 기대값 변화. MKT-005 AC13 · AC27로 버튼이 동작하게 되어 필요한 수정 |
| e2e/mkt-004-verify.test.ts "B13 AC40 AC33" | Enter로 모달이 열리고(1개) Esc로 닫으면 포커스가 연 버튼으로 돌아오는지 보도록 고침 | 같은 이유 |
| e2e/mkt-004-change.test.ts "AC42" | 모달이 열리면 Esc로 닫고 다음 버튼으로 가도록 한 줄 추가 | 같은 이유 |

## 제외 항목 침범

없음. 자동 확인 표 · 게이트 선택 칸 없음(AC14 테스트), 게이트 해제 · 승인 처리 · 게이트 등록 · 재시도 실패 모의 코드 없음. FND-001의 모달 · 토스트 · 감사 기록 · `newReq` · `now`는 기존 함수를 그대로 쓴다. web/views/gates.ts의 버튼 표시 조건 변경은 "제외"의 "버튼의 표시 조건(MKT-004)"에 걸리지만 R14 · AC44가 이 스펙에 명시적으로 요구하므로 침범으로 보지 않는다(스펙 질문 1).

## 스펙 질문

판정에 영향 없음.

1. 2장 "제외"는 버튼의 위치 · 표시 · 활성 조건을 MKT-004 범위로 두지만 R14 · AC44는 이 스펙이 표시 조건을 정한다. 이번 구현은 R14를 따라 web/views/gates.ts를 고쳤다. 제외 문구에 "R14는 예외"라고 적어 두면 좋다.
2. AC40의 "그 청산자 주소의 행"을 어느 행으로 읽는지. 구현은 모달을 열 때 기억한 주소와 행의 게이트(`gate`, 없으면 LG-01)가 모두 같고 Member인 행을 찾는다. 같은 주소의 행이 `gate`만 다르게 여럿 있으면 주소만으로 찾을 때와 결과가 다르다(web/lib/gateActions.ts `submitRemoveLiq`).
3. `liq_remove` 대상 게이트를 모달을 열 때 정하는지 제출할 때 정하는지. 구현은 열 때 정한다.
4. `liq_remove` 대상 게이트 id가 `gates`에 없을 때. 구현은 stale 안내("Changed by another action. Try again.")로 처리한다. 5.1 입력 계약으로는 생기지 않는다.
5. [Retry sync] 뒤 포커스 위치(구현: 그 게이트의 Gate 칸 링크), Remove 제출 뒤 연 버튼이 사라졌을 때 포커스 위치(구현: [+ Add liquidator]). 스펙과 FND-001 R16이 [Submit for approval]로 닫을 때의 포커스를 정하지 않았다.
6. Add liquidator 제출 때 열린 게이트가 아직 Registered인지 다시 확인하는지. 구현은 다시 확인하지 않는다(AC40 같은 재확인은 Remove에만 있다).

## 사람 확인 요청

없음. 화면 항목(B10~B14, AC43 포커스)은 E2E로 확인됐다.

## 변이 분류 이의

없음. verify-report.md의 "다" 37건을 코드에서 확인했다. gateActions.ts:114(곧바로 덮어씀), views/gateActions.ts:55(어느 쪽이든 예외), app.ts의 방어 조건들(버튼이 그 조건을 만족하는 카드 · 모달에만 그려짐, `.gate-members` 안 id 있는 버튼은 세 종류뿐, `submitAddLiq`는 stale을 돌려주지 않음, 재시도 뒤 그 게이트는 늘 Synced라 [Retry sync]가 비활성) 모두 화면에서 결과가 달라지는 입력을 찾지 못했다.

## 검증 agent에게 요청할 사항

없음.

## 개발 agent에게 요청할 수정 사항

없음.
