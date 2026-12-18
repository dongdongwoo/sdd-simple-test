판정: FAIL
회차: 1
차수: 0

# LPS-002 정합 체크 리포트

대조 범위: `git diff main...HEAD -- . ':(exclude)specs'` (web/app.ts, web/lib/registerLp.ts, web/views/registerLp.ts, web/styles.css, test/lps-002.test.ts, test/lps-002-verify.test.ts, e2e/lps-002.test.ts, e2e/lps-002-verify.test.ts, e2e/lps-001.test.ts)

직접 실행한 결과: `npm test` 1465개 통과, `npm run typecheck` · `npm run lint` 통과, `npm run e2e` 792개 통과.

FAIL 사유는 하나다. 변이 분류 "다"에 들어간 `web/app.ts:1426`(제출 때 `target.disabled = true`) 변이 3건 중 2건은 AC19의 기대 결과 "첫 누름에서 버튼이 비활성이 되고"를 바꾸는데, 이 부분을 보는 테스트가 없다(아래 "변이 분류 이의"). 구현 자체는 스펙대로다. 개발 agent가 고칠 것은 없다.

## 대조표

구현 위치 약칭: lib = web/lib/registerLp.ts, view = web/views/registerLp.ts, app = web/app.ts. 테스트 약칭: U = test/lps-002.test.ts, UV = test/lps-002-verify.test.ts, E = e2e/lps-002.test.ts, EV = e2e/lps-002-verify.test.ts.

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | app `onRegisterLp`(openModal에 `RL_TEXT.title`, [✕]에 `rl-close`), lib `RL_TEXT.title` | U "AC1", E "AC1 AC2 AC4 …" | E가 `#modal-title` "Register LP", `#rl-close` 글자 "✕"를 본다 |
| AC2 | 충족 | app `onRegisterLp`(`rlCands[0]`, `cand.name`), view `rlBody` | U "AC2 AC4 EX1", E "AC1 AC2 …" | 선택값 "INV-L004 · Institution D", 표시 이름 "Institution D" 확인 |
| AC3 | 충족 | app `onRegisterLp`(열 때마다 본문을 처음 값으로 새로 그림) | E "AC3" | F로 바꾸고 이름을 고친 뒤 Cancel, 다시 열면 D · "Institution D" · 활성 |
| AC4 | 충족 | lib `candLabel`, view `rlBody`(`o.cands.map(candLabel)`) | U "AC4", E "AC1 AC2 AC4 …" | 선택지 3개와 글자, 순서 확인 |
| AC5 | 충족 | view `rlBody`(`req: true`, `help: T.instHelp`) | U "AC5 AC8 AC9", E "AC5 AC8 AC9 AC12 AC21" | `label[for=rl-inst] .req` 1개, 도움말 글자 확인 |
| AC6 | 충족 | view `readonlyInput`, app `onRlInst` | U "AC6 AC7 …", E "AC6 AC10 EX2 …" | D · E · F 각각 KYB · wallet 값 확인 |
| AC7 | 충족 | view `readonlyInput`(`readonly`) | U "AC6 AC7 …", E "AC7" | `readonly` 속성, 입력해도 값 불변 |
| AC8 | 충족 | view `rlBody`(KYB · wallet에 `req` 없음, wallet `help`) | U "AC5 AC8 AC9", E "AC5 AC8 …" | `.req` 0개, 도움말 글자 확인 |
| AC9 | 충족 | view `rlBody`(show `req: true`, `help`) | U "AC5 AC8 AC9", E "AC5 AC8 …" | `.req` 1개, 도움말 글자 확인 |
| AC10 | 충족 | app `onChange` → `onRlInst` | E "AC6 AC10 EX2 EX3 EX4 …", EV "verify R6 B6 AC10 AC26" | 이름을 "Inst D Capital"로 고친 뒤 E로 바꾸면 "Institution E", KYB · wallet도 새 값 |
| AC11 | 충족 | view `rlBody`(편집 가능한 text 칸) | E "AC11 AC33 EX15" | fill 뒤 값 확인 |
| AC12 | 충족 | view `rlBody`(`rl-fields` → `rl-notice` → `rl-foot` 순서) | U "AC12", E "AC5 AC8 AC9 AC12 AC21" | E가 좌표로 칸 아래 · 버튼 줄 위를 확인 |
| AC13 | 충족 | lib `rlBlock`, app `onInput` → `renderRlFoot`, 제출 동작의 `submitLp` 재판정 | E "AC13 AC41 EX5 EX6 AC14", EV "verify AC13", U "AC13 AC26 AC27 AC31" | 포커스가 칸에 남은 채 `disabled`, 눌러도 데이터 불변 |
| AC14 | 충족 | lib `rlBlock`(null), view `rlFootHtml` | E "AC13 AC41 …"(공백 뒤 "x" 입력 → 활성), U "AC14 EX1 EX2" | 칸을 벗어나지 않고 활성 확인 |
| AC15 | 충족 | lib `submitLp` → `newReq` | U "AC15 AC16 AC25 EX7", E "AC15 AC16 AC17 …", UV "verify AC15 AC29" | id "REQ-L-0013", type, status, by, `seq.req` 14 |
| AC16 | 충족 | lib `buildLpRequest` | U "AC15 AC16 AC25 EX7", E 같은 테스트, UV "verify AC16 EX7" | target · summary · payload 전체 비교 |
| AC17 | 충족 | lib `submitLp` → `newReq`(app.ts가 쓰는 공통 `requests.ts`) | U "AC17 EX8", E "AC15 … EX8" | 감사 기록 6개 필드 비교 |
| AC18 | 충족 | app 제출 동작(`toast(requestCreatedToast)`, `closeModalInternal`) | E "AC15 … EX8", EV "verify B13 AC14 AC15 AC18" | 알림 글자와 모달 0개 확인 |
| AC19 | 확인 불가 | app 제출 동작(`target.disabled = true` 뒤 `closeModalInternal`) | E "AC19", EV "verify AC19" | 요청 1건 · `seq.req` 14 · 모달 닫힘은 테스트가 본다. 기대 결과의 "첫 누름에서 버튼이 비활성이 되고"는 어느 테스트도 보지 않고, 이 줄을 지우는 변이가 살아남았다(변이 분류 이의) |
| AC20 | 충족 | 공통 모달 `data-modal="cancel"` · [✕], view `rlFootHtml` | E "AC20 EX9"(cancel · close 둘 다), EV "verify B13 AC20", "verify Q6(D5) A8 AC20" | 열기 전 스냅샷과 같음 |
| AC21 | 충족 | view `rlBody`(자동 확인 표를 그리지 않음) | U "AC21 R9", E "AC5 … AC21" | 세 기관 모두 "Auto check|Pass|Fail" 글자, table · badge 0개 |
| AC22 | 충족 | view `rlBody`(`esc(o.show)`), 공통 `esc` | U "AC22 EX10", E "AC22 EX10", UV "verify R10" | 값 그대로, `#modal-root b` 0개 |
| AC23 | 충족 | APR-002 `approveRequest`(이 diff 밖, 기존 구현), lib `submitLp`가 만든 payload | U "AC23 EX11", E "AC23 EX11" | `lpList` 4건, 앞 3건 그대로, 끝 행 6개 필드 비교 |
| AC24 | 충족 | lib `submitLp`(lpList를 건드리지 않음) | U "AC24 EX8", E "AC15 … AC24 …", UV "verify AC15 AC16 AC24 AC31" | lpList 3건 그대로 |
| AC25 | 충족 | lib `submitLp`(`nowMs` → `newReq`) | U "AC25"(0, 3599999, NOW), E "AC15 … AC25" | `^11-17 08:[0-5]\d$`, 요청과 감사 기록 `at` 같음 |
| AC26 | 충족 | lib `rlBlock`(KYB 판정) | E "AC6 AC10 EX2 EX3 EX4 AC26 AC43", U "AC26 AC43 EX3" | F 선택값, `disabled`, "KYB not completed", force click 뒤 데이터 불변 |
| AC27 | 충족 | lib `rlBlock`(`NO_WALLET`) | E "AC27 AC42"(번들 패치로 D의 wallet을 "—"로), U "AC27 AC42" | `disabled`, "No lending wallet", 눌러도 데이터 불변 |
| AC28 | 충족 | lib `rlBlock` 순서 | E "AC28 EX12", U "AC28 EX12", UV "verify B1 AC43 AC28" | 사유 글자 하나 "KYB not completed" |
| AC29 | 충족 | lib `rlBlock`(중복 · 기존 LP 판정 없음) | E "AC29 EX18", U "AC29 EX18" | REQ-L-0014 생성, REQ-L-0013 In Review 유지, 기존 LP와 같은 inv · 이름 · 지갑도 created |
| AC30 | 충족 | app `onInput`(isComposing · `composing` 검사), `onCompositionEnd` | E "AC30" | 조합 중 비활성 유지, compositionend 뒤 활성 |
| AC31 | 충족 | app 제출 동작(`submitLp` 재판정, 실패 시 `renderRlFoot`) | E "AC31", U "AC13 AC26 AC27 AC31", EV "verify AC31 Q6(D5)" | 값만 바꾸고 바로 click → 데이터 불변, 모달 열림 |
| AC32 | 충족 | app `onKeydown`(모달 안 input의 Enter `preventDefault`) | E "AC32" | Enter와 isComposing Enter 뒤 모달 열림, 값 · 데이터 불변 |
| AC33 | 충족 | view `rlBody`(`maxlength="500"`), lib `RL_SHOW_MAX` | U "AC11 AC33", E "AC11 AC33 EX15", EV "verify AC33"(600자 insertText) | 501자 입력 · 600자 붙여 넣기 모두 500자 |
| AC34 | 충족 | lib `rlBlock`(`trim()`) | U "AC34 EX14", E "AC34 EX14" | 활성, payload.show "\u200b" 길이 1 |
| AC35 | 충족 | lib `normalizeShow` | U "AC35 EX13", E "AC35 EX13", UV "verify AC35 5.2" | 앞뒤 공백 제거, 가운데 2칸 유지, 줄바꿈 → 공백 |
| AC36 | 충족 | app(역할 검사 없음), lib `submitLp` | U "AC36 EX16"(ops · appr · co), E "AC36 EX16"(appr · co) | by · who · role 확인, 버튼 활성 |
| AC37 | 충족 | app `setRole`(`closeModalInternal`), `onLocation`(FND-001 기존 처리) | E "AC37"(역할), E "AC37"(주소) | 모달 0개, 데이터 불변 |
| AC38 | 충족 | 메모리 상태(저장 코드 없음) | E "AC38 EX17" | 새로 고침 뒤 모달 0개, 요청 1 · 감사 0 · seq 13 |
| AC39 | 충족 | view `rlBody`(cand undefined 분기), lib `rlBlock(undefined)` = `''` | U "AC39 R14", E "AC39 AC44"(번들 패치로 후보 0개) | "No results", 네 칸 없음, Submit 보임 · disabled · 사유 글자 없음 |
| AC40 | 충족 | app `onRegisterLp`(`cand.name`), lib `rlBlock` | U "AC40", E "AC40" | 표시 이름 빈 값, 비활성 |
| AC41 | 충족 | lib `rlBlock` | E "AC13 AC41 EX5 EX6 AC14", U "AC13 AC41 EX5 EX6" | 사유 글자 하나 "Display name required" |
| AC42 | 충족 | lib `rlBlock` | E "AC27 AC42", U "AC27 AC42" | 표시 이름을 비워도 "No lending wallet" 하나 |
| AC43 | 충족 | lib `rlBlock` | E "AC6 AC10 … AC43"(F는 KYB 미완료 · 지갑 "—"), U "AC26 AC43 EX3" | "KYB not completed" 하나 |
| AC44 | 충족 | 공통 모달 cancel | E "AC39 AC44", EV "verify R14 A8 AC44 Q6(D5)" | Cancel 뒤 모달 0개, 데이터 불변 |

### 4.1 예시

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| EX1 | 충족 | app `onRegisterLp`, view `rlBody` | E "AC1 AC2 AC4 AC6 AC14 EX1 …" | 선택지 3개 · 선택값 · KYB · wallet · 이름 · 활성 모두 확인 |
| EX2 | 충족 | app `onRlInst` | E "AC6 AC10 EX2 …" | E 값 3개와 활성 |
| EX3 | 충족 | app `onRlInst`, lib `rlBlock` | E "AC6 AC10 … EX3 …" | F 값 3개, disabled, 사유 하나 |
| EX4 | 충족 | app `onRlInst` | E "AC6 AC10 … EX4 …" | "Inst D Capital" → E 선택 → "Institution E" |
| EX5 | 충족 | lib `rlBlock` | E "AC13 AC41 EX5 EX6 AC14" | 빈 값에서 비활성, "Display name required" |
| EX6 | 충족 | lib `rlBlock` | E 같은 테스트 | 공백 3칸에서 같은 결과 |
| EX7 | 충족 | lib `submitLp` · `buildLpRequest` | E "AC15 … EX7 EX8", U "AC15 AC16 AC25 EX7" | 요청 전체 필드와 seq 14 |
| EX8 | 충족 | lib `submitLp`, app 제출 동작 | E 같은 테스트, U "AC17 EX8", "AC24 EX8" | 감사 기록, 알림, 모달 닫힘, lpList 3건 |
| EX9 | 충족 | 공통 모달 cancel | E "AC20 EX9" | 요청 1 · 감사 0 · seq 13 |
| EX10 | 충족 | view `esc` | E "AC22 EX10", U "AC22 EX10" | 값 그대로, b 요소 없음 |
| EX11 | 충족 | APR-002 `approveRequest`(기존) | E "AC23 EX11", U "AC23 EX11" | lpList 4건, 끝 행 일치 |
| EX12 | 충족 | lib `rlBlock` | E "AC28 EX12" | 사유 하나 "KYB not completed" |
| EX13 | 충족 | lib `normalizeShow` | E "AC35 EX13", U "AC35 EX13" | payload.show · summary 일치 |
| EX14 | 충족 | lib `rlBlock` | E "AC34 EX14", U "AC34 EX14" | 활성, REQ-L-0013, 길이 1 |
| EX15 | 충족 | view `maxlength` | E "AC11 AC33 EX15" | 501번 입력 → 500자 |
| EX16 | 충족 | lib `submitLp` | E "AC36 EX16"(appr), U "AC36 EX16" | REQ-L-0013, by appr, Sara Kim · Approver, seq 14 |
| EX17 | 충족 | 메모리 상태 | E "AC38 EX17" | 새로 고침 뒤 초기값 |
| EX18 | 충족 | lib `rlBlock` · `submitLp` | E "AC29 EX18", U "AC29 EX18" | 요청 3건, REQ-L-0014, REQ-L-0013 In Review, seq 15 |

### 6장 엣지 케이스

| 상황 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| 표시 이름이 빈 값이거나 공백만 | 충족 | lib `rlBlock` | E "AC13 AC41 …", EV "verify AC13" | AC13 · AC41과 같음 |
| 표시 이름을 고친 뒤 Institution을 바꿈 | 충족 | app `onRlInst` | E "AC6 AC10 … EX4 …" | AC10과 같음 |
| KYB 심사 중 기관 | 충족 | lib `rlBlock` | E "AC6 AC10 … AC26 AC43" | AC26과 같음 |
| 지갑이 없는 기관 | 충족 | lib `rlBlock` | E "AC27 AC42", E "… AC43" | AC27 · AC42 · AC43과 같음 |
| 4항목 미완료 기관 | 충족 | lib `rlBlock`(4항목 판정 없음) | E "AC6 AC10 EX2 …"(POA 미완료 E가 활성) | 막지 않음 |
| KYB 미완료와 빈 표시 이름 | 충족 | lib `rlBlock` 순서 | E "AC28 EX12" | AC28과 같음 |
| 이미 LP · 검토 중 요청 · Revoked | 충족 | lib `rlBlock` | E "AC29 EX18", U "AC29 EX18" | 막지 않음. U는 Approved LP(`lpList[0]`)와 같은 inv · 이름 · 지갑의 후보가 created인 것을 본다. `rlBlock` · `submitLp`는 `lpList`와 요청 목록을 읽지 않으므로 Revoked 행(INV-L002)에도 같은 결과다(코드 확인) |
| ops가 아닌 역할 | 충족 | app(역할 검사 없음) | E "AC36 EX16" | AC36과 같음 |
| 후보 목록이 비어 있음 | 충족 | view `rlBody`, lib `rlBlock` | E "AC39 AC44" | AC39 · AC44와 같음 |
| 형식 이탈 | 충족(범위 밖) | 해당 없음 | 해당 없음 | 5.1 입력 계약 밖. 처리 코드를 더하지 않았다 |
| 빠르게 두 번 누름 | 확인 불가 | app 제출 동작 | E "AC19", EV "verify AC19" | AC19와 같음. "첫 누름에서 버튼을 비활성으로" 부분을 보는 테스트가 없다 |
| 다시 그려지기 전에 누름 | 충족 | app 제출 동작 | E "AC31" | AC31과 같음 |
| 표시 이름 칸 Enter | 충족 | app `onKeydown` | E "AC32" | AC32와 같음 |
| 500자 초과 | 충족 | view `maxlength` | E "AC11 AC33 EX15", EV "verify AC33" | AC33과 같음 |
| 제로폭 공백 · 제어 문자만 | 충족 | lib `rlBlock`(trim 기준, 문자 제한 없음) | E "AC34 EX14" | AC34와 같음 |
| 줄바꿈 · 앞뒤 공백 | 충족 | lib `normalizeShow` | U "AC35 EX13", UV "verify AC35 5.2" | AC35와 같음 |
| 기존 LP · 다른 후보와 같은 이름 · 지갑 | 충족 | lib `rlBlock` | U "AC29 EX18" | `rlBlock(twin, lp.show)` · `rlBlock(D, E.name)` null |
| 열린 채 역할 · 주소 변경 | 충족 | app `setRole`, `onLocation`(기존) | E "AC37" 두 개 | AC37과 같음 |
| 새로 고침 | 충족 | 메모리 상태 | E "AC38 EX17" | AC38과 같음 |
| DAP 계열사 기관 | 충족 | lib `LpCand`(계열사 필드 없음), `rlBlock` | 해당 필드가 없어 판정 대상 없음. `web/data/sample.ts` 변경 없음(diff) | 막지 않고 필드를 더하지 않음 |
| 외부 호출 실패 | 충족(해당 없음) | 외부 호출 코드 없음 | 해당 없음 | diff에 fetch 등 없음 |
| HTML 특수 문자 | 충족 | view `esc` | E "AC22 EX10", UV "verify R10" | AC22와 같음 |
| [Cancel] · [✕]로 닫음 | 충족 | 공통 모달 | E "AC20 EX9" | AC20과 같음 |

### 미결 질문 답변(Q1~Q14)

| 항목 | 판정 | 근거 |
|---|---|---|
| Q1 | 충족 | 형식 검증 코드를 더하지 않았다(5.1). 후보 0건 "No results"(AC39), name 빈 후보 비활성(AC40) 충족 |
| Q2 | 충족 | AC26 · AC27 · AC43 |
| Q3 | 충족 | AC29 · EX18 |
| Q4 | 충족 | AC36. 권한 검사 없음, 판정 순서는 lib `rlBlock` |
| Q5 | 충족 | AC35 |
| Q6 | 충족 | 입력마다 판정(app `onInput`), IME(AC30), 누름 순간 재판정(AC31), Enter 무동작(AC32). D5 공통 모달 동작(Esc, 포커스 가두기, 포커스 복귀)은 EV "verify Q6(D5) …" 테스트들이 본다 |
| Q7 | 충족 | AC33 · AC34 · AC35 |
| Q8 | 충족 | AC29 |
| Q9 | 충족 | Submit `disabled` 속성(view `rlFootHtml`), KYB · wallet `readonly`(AC7) |
| Q10 | 충족 | AC37 · AC38 |
| Q11 | 충족 | `LP_CAND`에 필드 추가 없음, 막지 않음 |
| Q12 | 확인 불가 | AC19와 같음 |
| Q13 | 충족 | AC27 · AC41 · AC42 · AC43 |
| Q14 | 충족 | AC39 · AC44 |

### 5.3 화면 요소 id

| 항목 | 판정 | 구현 위치 | 검증 테스트 |
|---|---|---|---|
| UI1~UI6 (`rl-inst`, `rl-kyb`, `rl-wallet`, `rl-show`, `rl-cancel`, `rl-submit`) | 충족 | view `RL_IDS`, `rlBody`, `rlFootHtml` | U "UI1~UI7 5.3", E "AC1 AC2 … UI1~UI7" |
| UI7 (`rl-close`) | 충족 | app `onRegisterLp`(공통 틀의 [✕]에 id를 단다) | E "AC1 AC2 … UI1~UI7"(`#rl-close` 1개, 글자 "✕") |

### 공통 기준(specs/_baseline.md)

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | `npm test` 1465개, `npm run e2e` 792개 통과(직접 실행) |
| B2 | 충족 | `npm run lint`, `npm run typecheck` 통과(직접 실행) |
| B3 | 충족 | 바뀐 기존 동작은 [+ Register LP]가 모달을 여는 것 하나이고 이 스펙이 요구한다(2절 경계). 아래 "기존 코드 수정" |
| B10 | 충족 | EV "verify B10 B11: 폭 1280px …" 두 개(D · F · 빈 이름, 후보 0건) |
| B11 | 충족 | E "B11", EV "verify B10 B11: 폭 400px …" 두 개 |
| B12 | 충족 | E · EV 테스트의 `errors` 빈 배열 검사 |
| B13 | 충족 | E "B13", EV "verify B13 AC14 AC15 AC18", "verify B13 AC20", "verify Q6(D5)" Tab 가두기 |
| B14 | 충족 | EV "verify B14" 라이트 · 다크 각 두 개(라벨, 도움말, 읽기 전용 값, 안내 문장, 사유 글자 셋, "No results") |
| B20~B22 | 해당 없음 | API 변경 없음 |

## 인터페이스 불일치

없음. 새 API · 스키마 · 이벤트가 없고 예시 데이터(`web/data/sample.ts`)는 바뀌지 않았다. `lp_register` 요청의 type · target · summary · payload 다섯 필드는 5.2와 같은 이름 · 형식이고 `newReq(state, type, target, summary, payload, nowMs)`를 한 번 부른다. 화면 id는 5.3과 같다.

## 스펙 밖 변경

없음.

## 기존 코드 수정

| 위치 | 내용 | 동작 변화 |
|---|---|---|
| web/app.ts `registerAction(LPS_ACTIONS.register, …)` | `() => undefined` → `() => onRegisterLp()` | 있음. [+ Register LP]가 모달을 연다. 이 스펙 2절 "모달은 LPS-001의 [+ Register LP]로 연다"가 요구한 변화다 |
| e2e/lps-001.test.ts "AC28" | 이름에서 EX28을 빼고 `modalCount`의 기대값을 0 → 1로 바꿈. 주소 · 토스트 불변 검사는 그대로 | 위 동작 변화에 맞춘 기존 테스트 수정 |
| web/app.ts `onChange`, `onInput`, `onCompositionEnd` | `rl-inst` · `rl-show`(모달 안) 분기를 앞쪽에 더함 | 없음. 다른 요소의 경로는 그대로다(분기 조건이 `rl-` id와 `#modal-root`로 한정) |
| web/app.ts import | `LP_CAND`와 registerLp 모듈 import 추가 | 없음 |
| web/styles.css | 파일 끝에 `.rl-fields`, `.rl-notice`, `.rl-empty`, `#rl-foot` 규칙 추가 | 없음(새 클래스 · id에만 적용) |

## 제외 항목 침범

없음. 자동 확인 표 없음(view, AC21 테스트), 승인 · 반영은 기존 APR-002 코드를 쓰고 바꾸지 않음, 요청 생성은 기존 `requests.ts` `newReq`를 그대로 부름, `LP_CAND` · 예시 데이터 · 모달 공통 부품 · 감사 함수는 diff에 없음, 체인 · 백엔드 호출 없음.

## 스펙 질문

1. 후보가 0개일 때 Institution 라벨의 "*"와 도움말 "Institutional investors onboarded in Investors"를 보이는가? 지금 구현은 둘 다 보인다(view `rlBody` cand undefined 분기). R14 · AC39는 선택 상자와 세 칸만 숨기라고 하고 라벨 · 도움말은 정하지 않았다. 판정에는 넣지 않았다.
2. 버튼 줄을 다시 그린 뒤 포커스를 어디에 두는가? 지금 구현은 포커스가 버튼 줄 안에 있었으면 같은 버튼으로, 그 버튼이 비활성이 되었으면 표시 이름 칸으로 옮긴다(app `renderRlFoot`). Q6(D5)는 열 때 · 닫을 때 포커스만 정했다. 판정에는 넣지 않았다.

## 사람 확인 요청

없음.

## 변이 분류 이의

| 변이 위치 | 결과가 달라지는 입력 | 맞는 분류 |
|---|---|---|
| web/app.ts:1426:7 `if (target instanceof HTMLButtonElement) target.disabled = true` 조건 → `false` | 모달을 열고 [Submit for approval] 요소를 `const b = document.getElementById('rl-submit')`로 잡아 둔 뒤 `b.click()` 한 번. 원래 코드는 `b.disabled === true`, 변이는 `false` | 가. AC19 기대 결과 "첫 누름에서 버튼이 비활성이 되고"(R7 "첫 누름에서 버튼을 비활성으로 두고", Q12 답)를 바꾼다. 검증 리포트의 이유 "같은 동작 안에서 버튼을 지우므로"는 화면에 남지 않는다는 뜻일 뿐이고, 버튼 요소의 `disabled` 값은 달라진다 |
| web/app.ts:1426:62 `true` → `false` | 같은 입력. 원래 `b.disabled === true`, 변이 `false` | 가. 위와 같다 |

나머지 "다" 29건은 코드에서 확인했고 이의가 없다(`web/app.ts:1426:7` `target instanceof HTMLButtonElement` → `true`는 `data-action`이 `<button>`에만 달려 결과가 같다).

## 검증 agent에게 요청할 사항

1. AC19(Q12, 6장 "빠르게 두 번 누름"): 첫 누름 뒤 버튼이 비활성이 되는지를 보는 검사를 더한다. 예: e2e/lps-002.test.ts "AC19"처럼 `b`를 잡아 두고 첫 `b.click()` 직후 `b.disabled === true`를 확인한다(모달이 닫혀 요소가 문서에서 빠져도 잡아 둔 요소의 속성은 읽힌다). 이 검사로 `web/app.ts:1426` 변이 2건이 잡히는지 확인하고 verify-report.md의 변이 분류를 고친다.

## 개발 agent에게 요청할 수정 사항

없음. AC19 구현(`web/app.ts` 제출 동작에서 `target.disabled = true` 뒤 모달 닫기)은 스펙대로이고, 빠진 것은 이 부분을 보는 테스트다.
