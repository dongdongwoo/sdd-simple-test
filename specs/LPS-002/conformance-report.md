판정: PASS
회차: 1
차수: 1

# LPS-002 정합 체크 리포트

대조 범위: `git diff main...HEAD -- . ':(exclude)specs'` (web/app.ts, web/lib/registerLp.ts, web/views/registerLp.ts, web/styles.css, test/lps-002.test.ts, test/lps-002-verify.test.ts, test/lps-002-change.test.ts, test/lps-002-verify-2.test.ts, e2e/lps-002.test.ts, e2e/lps-002-verify.test.ts, e2e/lps-002-change.test.ts, e2e/lps-002-verify-2.test.ts, e2e/lps-001.test.ts)

보강 차수 1: spec.md가 Q15~Q18 답으로 보강되었다(R14 보강, R15 신설, R7 줄바꿈 범위, 5.3 UI1~UI7 확정, AC45~AC49, EX19). 새 스펙 전체를 기준으로 다시 대조했다. 이전 차수 정합 체크(38ff3c2) 뒤 `git diff --stat 38ff3c2 HEAD -- . ':(exclude)specs'`에는 테스트 파일 4개(test/lps-002-change.test.ts, e2e/lps-002-change.test.ts, test/lps-002-verify-2.test.ts, e2e/lps-002-verify-2.test.ts)만 있고 제품 코드(`web/`)는 바뀌지 않았다. 그래서 AC1~AC44 · EX1~EX18의 구현 위치는 이전 차수와 같고, 새 항목과 보강된 항목은 코드와 테스트를 직접 읽어 판정했다.

직접 실행한 결과(이번 회차): `npm test` 1471개 통과, `npm run lint` · `npm run typecheck` 통과, `npm run e2e` 801개 통과.

## 대조표

구현 위치 약칭: lib = web/lib/registerLp.ts, view = web/views/registerLp.ts, app = web/app.ts. 테스트 약칭: U = test/lps-002.test.ts, UV = test/lps-002-verify.test.ts, UC = test/lps-002-change.test.ts, UV2 = test/lps-002-verify-2.test.ts, E = e2e/lps-002.test.ts, EV = e2e/lps-002-verify.test.ts, EC = e2e/lps-002-change.test.ts, EV2 = e2e/lps-002-verify-2.test.ts.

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
| AC19 | 충족 | app 제출 동작(`target.disabled = true` 뒤 `closeModalInternal`) | E "AC19", EV "verify AC19", EV "verify AC19 Q12" | 요청 1건 · `seq.req` 14 · 감사 기록 1건 · 모달 닫힘, 그리고 첫 `click()` 직후 잡아 둔 버튼의 `disabled === true`, 같은 요소를 다시 눌러도 요청 1건(2회차 추가 테스트) |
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
| AC31 | 충족 | app 제출 동작(`submitLp` 재판정, 실패 시 `renderRlFoot`) | E "AC31", U "AC13 AC26 AC27 AC31", EV "verify AC31 Q6(D5)", EV2 "verify R15 AC31 AC48" | 값만 바꾸고 바로 click → 데이터 불변, 모달 열림 |
| AC32 | 충족 | app `onKeydown`(모달 안 input의 Enter `preventDefault`) | E "AC32" | Enter와 isComposing Enter 뒤 모달 열림, 값 · 데이터 불변 |
| AC33 | 충족 | view `rlBody`(`maxlength="500"`), lib `RL_SHOW_MAX` | U "AC11 AC33", E "AC11 AC33 EX15", EV "verify AC33"(600자 insertText) | 501자 입력 · 600자 붙여 넣기 모두 500자 |
| AC34 | 충족 | lib `rlBlock`(`trim()`) | U "AC34 EX14", E "AC34 EX14" | 활성, payload.show "\u200b" 길이 1 |
| AC35 | 충족 | lib `normalizeShow` | U "AC35 EX13", E "AC35 EX13", UV "verify AC35 5.2" | 앞뒤 공백 제거, 가운데 2칸 유지, 줄바꿈 → 공백 |
| AC36 | 충족 | app(역할 검사 없음), lib `submitLp` | U "AC36 EX16"(ops · appr · co), E "AC36 EX16"(appr · co) | by · who · role 확인, 버튼 활성 |
| AC37 | 충족 | app `setRole`(`closeModalInternal`), `onLocation`(FND-001 기존 처리) | E "AC37"(역할), E "AC37"(주소) | 모달 0개, 데이터 불변 |
| AC38 | 충족 | 메모리 상태(저장 코드 없음) | E "AC38 EX17" | 새로 고침 뒤 모달 0개, 요청 1 · 감사 0 · seq 13 |
| AC39 | 충족 | view `rlBody`(cand undefined 분기), lib `rlBlock(undefined)` = `''`, view `rlFootHtml`(빈 사유면 글자 없음) | U "AC39 R14", E "AC39 AC44"(번들 패치로 후보 0개) | "No results", 네 칸 없음, Submit 보임 · disabled · 사유 글자 없음 |
| AC40 | 충족 | app `onRegisterLp`(`cand.name`), lib `rlBlock` | U "AC40", E "AC40" | 표시 이름 빈 값, 비활성 |
| AC41 | 충족 | lib `rlBlock` | E "AC13 AC41 EX5 EX6 AC14", U "AC13 AC41 EX5 EX6" | 사유 글자 하나 "Display name required" |
| AC42 | 충족 | lib `rlBlock` | E "AC27 AC42", U "AC27 AC42" | 표시 이름을 비워도 "No lending wallet" 하나 |
| AC43 | 충족 | lib `rlBlock` | E "AC6 AC10 … AC43"(F는 KYB 미완료 · 지갑 "—"), U "AC26 AC43 EX3" | "KYB not completed" 하나 |
| AC44 | 충족 | 공통 모달 cancel | E "AC39 AC44", EV "verify R14 A8 AC44 Q6(D5)" | Cancel 뒤 모달 0개, 데이터 불변 |
| AC45 | 충족 | view `rlBody` cand undefined 분기: `field(T.instLabel, '<div class="rl-empty">No results</div>', { req: true, help: T.instHelp })` 뒤에 `rl-notice`, 그 뒤 `rl-foot` | UC "AC45 R14"(HTML에서 `<label>Institution <span class="req">*</span></label>` → "No results" → 도움말 → 안내 문장 → `rl-foot` 위치 순서), EC "AC45"(번들 패치로 후보 0개, 화면 innerText에서 "Institution" → "*" → "No results" → 도움말 → 안내 문장 → "Submit for approval" 순서, `.req` 보임) | 라벨 · "*" · "No results" · 도움말 · 안내 문장이 스펙 순서대로 보인다 |
| AC46 | 충족 | app `renderRlFoot`(포커스가 `foot` 밖이면 `focusId`가 빈 값이라 포커스를 건드리지 않음), `onRlInst` | EC "AC46"(선택 상자에 포커스, ArrowDown 두 번: E(활성) · F(비활성) 모두 `activeElement.id === 'rl-inst'`), EV2 "verify R15 AC46"(End → Home) | 키보드로 기관을 바꿔 버튼 줄이 다시 그려져도 포커스가 선택 상자에 남는다 |
| AC47 | 충족 | app `renderRlFoot`(포커스가 `foot` 안이면 같은 id를 찾아 활성 버튼이면 그 버튼에 `focus()`) | EC "AC47" | Submit에 포커스, `rl-show` input 이벤트로 다시 그린 뒤 버튼 요소가 새것(이전 핸들과 다름)이고 활성이며 `activeElement.id === 'rl-submit'` |
| AC48 | 충족 | app 제출 동작(`submitLp`가 invalid면 `renderRlFoot`만 부르고 return), `renderRlFoot`(다시 그린 버튼이 `disabled`면 `rl-show`에 `focus()`) | EC "AC48"(키보드 Enter), EV2 "verify R15 AC31 AC48"(마우스 클릭), EV2 "verify R15 AC48 6장 …"(입력 경로) | 값만 공백으로 바꾸고 누름 → 모달 1개, `disabled` 속성, 포커스 `rl-show`, 요청 · 감사 기록 · `seq` 스냅샷 그대로 |
| AC49 | 충족 | lib `normalizeShow`(`raw.replace(/\r\n\|\r\|\n/g, ' ').trim()`, `\r\n`이 대안 순서에서 먼저 맞아 공백 하나), `buildLpRequest`가 payload.show와 summary에 같은 값을 넣음 | UC "AC49 EX19", UV2 "verify AC49 5.2"(`\r\n` 하나 · `\n\r` 둘 · `\r\r\n` 둘 · 줄바꿈만이면 빈 값), UV2 "verify AC49 불변식"(씨앗 고정 2000건), UV2 "verify AC49 EX19"(submitLp로 payload.show · summary · 감사 reason) | 한 줄 입력 칸은 브라우저가 줄바꿈을 지우므로(6장) 화면 경로가 아닌 lib 단위 테스트가 맞는 확인 수단이다. app 제출 동작은 칸 값 그대로를 `submitLp`에 넘기고 정리는 lib에서만 한다(코드 확인) |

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
| EX19 | 충족 | lib `normalizeShow` · `buildLpRequest` | UC "AC49 EX19", UV2 "verify AC49 EX19" | `A\r\nB\rC\nD` → payload.show "A B C D", summary "Register LP · shown as A B C D" |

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
| 후보 목록이 비어 있음 | 충족 | view `rlBody`, lib `rlBlock` | E "AC39 AC44", UC "AC45 R14", EC "AC45" | AC39 · AC44 · AC45와 같음(라벨 "Institution *", 도움말, R5 안내 문장 보임) |
| 형식 이탈 | 충족(범위 밖) | 해당 없음 | 해당 없음 | 5.1 입력 계약 밖. 처리 코드를 더하지 않았다 |
| 빠르게 두 번 누름 | 충족 | app 제출 동작 | E "AC19", EV "verify AC19", EV "verify AC19 Q12" | AC19와 같음 |
| 다시 그려지기 전에 누름 | 충족 | app 제출 동작, `renderRlFoot` | E "AC31", EC "AC48", EV2 "verify R15 AC31 AC48" | AC31 · AC48과 같음(모달 유지, 버튼 줄만 다시 그림, 포커스는 표시 이름 칸) |
| 버튼 줄을 다시 그림(기관 변경, 입력 등) | 충족 | app `renderRlFoot` | EC "AC46" · "AC47" · "AC48", EV2 "verify R15 …" 네 개(포커스가 표시 이름 칸이면 그대로 남는 경우 포함) | AC46~AC48과 같음 |
| 표시 이름 칸 Enter | 충족 | app `onKeydown` | E "AC32" | AC32와 같음 |
| 500자 초과 | 충족 | view `maxlength` | E "AC11 AC33 EX15", EV "verify AC33" | AC33과 같음 |
| 제로폭 공백 · 제어 문자만 | 충족 | lib `rlBlock`(trim 기준, 문자 제한 없음) | E "AC34 EX14" | AC34와 같음 |
| 줄바꿈 · 앞뒤 공백 | 충족 | lib `normalizeShow` | U "AC35 EX13", UV "verify AC35 5.2", UC "AC49 EX19", UV2 "verify AC49 …" 세 개 | AC35 · AC49와 같음(`\r\n` 공백 하나, `\r` · `\n` 단독 각각 공백 하나) |
| 기존 LP · 다른 후보와 같은 이름 · 지갑 | 충족 | lib `rlBlock` | U "AC29 EX18" | `rlBlock(twin, lp.show)` · `rlBlock(D, E.name)` null |
| 열린 채 역할 · 주소 변경 | 충족 | app `setRole`, `onLocation`(기존) | E "AC37" 두 개 | AC37과 같음 |
| 새로 고침 | 충족 | 메모리 상태 | E "AC38 EX17" | AC38과 같음 |
| DAP 계열사 기관 | 충족 | lib `LpCand`(계열사 필드 없음), `rlBlock` | 해당 필드가 없어 판정 대상 없음. `web/data/sample.ts` 변경 없음(diff) | 막지 않고 필드를 더하지 않음 |
| 외부 호출 실패 | 충족(해당 없음) | 외부 호출 코드 없음 | 해당 없음 | diff에 fetch 등 없음 |
| HTML 특수 문자 | 충족 | view `esc` | E "AC22 EX10", UV "verify R10" | AC22와 같음 |
| [Cancel] · [✕]로 닫음 | 충족 | 공통 모달 | E "AC20 EX9" | AC20과 같음 |

### 미결 질문 답변(Q1~Q18)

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
| Q12 | 충족 | AC19와 같음(EV "verify AC19 Q12") |
| Q13 | 충족 | AC27 · AC41 · AC42 · AC43 |
| Q14 | 충족 | AC39 · AC44 |
| Q15 | 충족 | AC45 |
| Q16 | 충족 | AC46 · AC47 · AC48 |
| Q17 | 충족 | AC49 · EX19 |
| Q18 | 충족 | 5.3 UI1~UI7(아래 표) |

### 5.3 화면 요소 id

| 항목 | 판정 | 구현 위치 | 검증 테스트 |
|---|---|---|---|
| UI1~UI6 (`rl-inst`, `rl-kyb`, `rl-wallet`, `rl-show`, `rl-cancel`, `rl-submit`) | 충족 | view `RL_IDS`, `rlBody`, `rlFootHtml` | U "UI1~UI7 5.3", UC "UI1~UI7 5.3", E "AC1 AC2 … UI1~UI7"(그 밖의 E · EC · EV 테스트도 이 id로 요소를 잡는다) |
| UI7 (`rl-close`) | 충족 | app `onRegisterLp`(공통 틀의 [✕]에 id를 단다) | E "AC1 AC2 … UI1~UI7"(`#rl-close` 1개, 글자 "✕") |

### 공통 기준(specs/_baseline.md)

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | `npm test` 1471개, `npm run e2e` 801개 통과(이번 회차 직접 실행) |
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

없음. 이전 차수의 질문 1(후보 0건 라벨 · 도움말)은 Q15 답(R14 · AC45), 질문 2(버튼 줄 다시 그린 뒤 포커스)는 Q16 답(R15 · AC46~AC48)으로 spec.md에 정해졌다.

## 사람 확인 요청

없음.

## 변이 분류 이의

없음. verify-report.md(보강 차수 1)의 "다" 28건을 코드에서 다시 확인했다. 제품 코드는 이전 차수 뒤 바뀌지 않았다. 이전 차수 "다"였던 `web/app.ts:1394:4` 조건 → `false`는 R15 · AC47로 결과가 달라지는 변이가 되었고, 리포트가 "다"에서 빼 EC "AC47"이 잡는 "E2E로 확인"으로 옮겼다(코드 확인: 변이하면 활성 버튼에 있던 포커스가 `rl-show`로 가서 EC "AC47"의 `activeElement.id === 'rl-submit'`이 실패). 남은 28건 중 R15로 새로 의미가 생길 수 있는 `web/app.ts:1394:3` `?.focus` → `.focus`는 대상이 null인 경우가 후보 0건(표시 이름 칸 없음)에서 버튼 줄 안 포커스로 다시 그릴 때뿐인데, 그때 [Submit for approval]은 `disabled`라 누를 수 없고 `rl-show` 입력 · 기관 변경이 없어 `renderRlFoot`이 불리지 않는다. 입력 이벤트 분기(569 · 571 · 598)의 변이는 `[data-filters]`가 `#view` 화면(components `filters`, earn · vault · borrow)에만 있어 모달 안 다른 입력의 결과가 같다.

## 검증 agent에게 요청할 사항

없음.

## 개발 agent에게 요청할 수정 사항

없음.
