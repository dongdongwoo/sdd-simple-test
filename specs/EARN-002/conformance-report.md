판정: PASS
회차: 1
차수: 1

# EARN-002 정합 체크 리포트 (보강 차수 1)

대조 범위: `git diff main...HEAD -- . ':(exclude)specs'` (소스 6개: web/app.ts, web/lib/vaultToggle.ts, web/views/components.ts, web/views/earn.ts, web/views/vault.ts, web/views/vaultToggle.ts / 테스트 15개)
기준 스펙: 보강 뒤 spec.md 전체(Q24~Q29 반영, AC47~AC49 추가, R13·5장·6장 보강).
직접 실행: `npm test` 1201/1201 통과, `npm run typecheck`·`npm run lint` 통과, `npm run e2e` 579/579 통과.

차수 0 PASS(7251d23) 뒤 바뀐 파일: `git diff --stat 7251d23..HEAD -- web test e2e` 결과 제품 코드(`web/`) 변경 없음. 테스트 5개 파일만 늘었다(test/earn-002-change*.test.ts, e2e/earn-002-change*.test.ts, e2e/earn-002-verify.test.ts에 `#toast` 단언 한 줄 복구). 그래서 기존 항목은 코드를 다시 읽어 판정을 유지하고, 보강으로 새로 생기거나 바뀐 항목(AC16 시각, AC30 `rs-submit`, AC42 `rows`, AC47, AC48, AC49, R13, 5장 동작 이름·공통 부품 확장, 6장 새 행)은 코드와 새 테스트를 직접 읽어 판정했다.

## 대조표

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | web/app.ts `openToggle`(값 true → `offTitle`/`offModalBody`), web/views/earn.ts `switchCell` data-action | e2e/earn-002 "AC1 AC4 AC7 AC8 AC9 EX2", test/earn-002 "AC1 AC2 AC28 R1" | 그 볼트·종류의 끄기 모달이 열린다 |
| AC2 | 충족 | `openToggle` 켜기 분기(`toggleOn` → `onModalBody`) | e2e "AC2 AC19 AC42" | |
| AC3 | 충족 | web/views/vault.ts `headHtml` action `vault-vdep`/`vault-vexp` → 같은 `openToggle` | e2e "AC3" | 목록과 상세 모달 제목·배너·입력 칸 비교 |
| AC4 | 충족 | earn.ts 칸 `data-action="noop"`, 스위치 자체 action | e2e "AC1 AC4 …", e2e/earn-001 "AC23" | hash·history 길이 불변 |
| AC5 | 충족 | vault.ts `headHtml` 버튼 글자 | test "AC5 EX1 EX6 R2"(네 조합) | |
| AC6 | 충족 | 반영 뒤 `render()` | e2e "AC6 AC32 AC37 EX13", test "AC6 AC32 EX13" | |
| AC7 | 충족 | web/lib/vaultToggle.ts `offTitle` | test "AC7 AC8 EX2 EX3", e2e EX2·EX3 | |
| AC8 | 충족 | `offBanner`, views/vaultToggle.ts `offModalBody` | 같은 테스트 | |
| AC9 | 충족 | components.ts `reasonModalBody`(rcode=REASONS, 기본 첫 항목, req 표시, rmemo placeholder) | test "AC9 AC42 EX2", e2e EX2 | |
| AC10 | 충족 | app.ts data-modal cancel/close → `closeModalInternal`(데이터 미변경) | e2e/earn-002-verify "AC10 (6장 Cancel 또는 ✕)", e2e "AC10 AC21 AC37 AC38" | 볼트·요청·seq·감사·볼트 이력 스냅숏 비교 |
| AC11 | 충족 | `applyToggleOff` vdep 분기 | test EX4(볼트 deepEqual), e2e EX4 | |
| AC12 | 충족 | `applyToggleOff` vexp 분기 | test EX5, e2e "AC12 AC14 EX5 EX14" | |
| AC13 | 충족 | state.ts `reasonText`(app.ts `applyReason`) | test "AC13 AC14 EX14 EX15 R12"(U+3000·NBSP 포함) | |
| AC14 | 충족 | 같음 | 같은 테스트, e2e EX14 | |
| AC15 | 충족 | `applyToggleOff` → `addAudit` | test EX4(감사 deepEqual), e2e-verify "AC15 AC22 AC23 AC36" | |
| AC16 | 충족 | `applyToggleOff`: `at = auditTime(today, nowMs)`로 이력 한 건을 만들고, `addAudit`가 같은 `nowMs`로 같은 `auditTime` 값을 만든다 | test EX4·"AC16 5.1", test/earn-002-change "AC16 (Q28)", test/earn-002-change-verify "AC16 (Q28) (불변식)", e2e/earn-002-change-verify "AC16 (Q28) AC15" | 보강(Q28): 이력 시각 = 감사 `at`을 임의 시각 300회와 화면에서 확인 |
| AC17 | 충족 | `offToast`, app.ts onApply 토스트, `applyReason`이 닫음 | e2e EX4, EX5 | |
| AC18 | 충족 | 반영 뒤 `render()` | e2e EX4, test "AC18" | |
| AC19 | 충족 | `onTitle`, `onModalBody` | test "AC19 AC42", e2e "AC2 AC19 AC42" | |
| AC20 | 충족 | `submitToggleOn` invalid → 토스트 "Enter a reason", 모달 유지 | e2e "AC20 EX7", test "AC20 EX7 R5" | |
| AC21 | 충족 | data-modal cancel/close | e2e "AC10 AC21 …", e2e-verify "AC37" | |
| AC22 | 충족 | `submitToggleOn` → requests.ts `newReq`/`createRequest` | test EX8(요청 deepEqual), "AC22 6장"(REQ-L-10000), e2e EX8 | |
| AC23 | 충족 | `newReq` → `addAudit(requestCreatedAction('toggle_on'))` | test EX8, e2e EX8 | |
| AC24 | 충족 | app.ts 제출 처리(`requestCreatedToast`, `closeModalInternal`) | e2e EX8, test EX8 | |
| AC25 | 해당 없음(APR-002 판정) | 이 스펙 몫인 `payload {kind:'vdep', id}` 계약은 구현됨 | test EX8 payload | 스펙이 "이 스펙의 검증 대상이 아니다"로 정함 |
| AC26 | 해당 없음(APR-002 판정) | `payload {kind:'vexp', id}` | test EX11 | 위와 같다 |
| AC27 | 충족 | earn.ts `pending ? ' disabled'`, vault.ts `lock`, `openToggle`의 `toggleTarget` 재확인 | test "AC27 AC34 EX9", e2e EX9, e2e-verify "AC27 AC34 EX9", "AC27 B12" | |
| AC28 | 충족 | `pendingFor`가 target 볼트만 본다 | e2e EX9 끝, test "AC1 AC2 AC28" | |
| AC29 | 충족 | vaultToggle.ts `recheck`(존재·잠금·그 토글 값) | test "AC29 EX16"(a·b·c × 끄기·켜기), e2e "AC29 AC37 EX16", "AC29(c)" | Q29(1) 확정 해석과 같다 |
| AC30 | 충족 | rcode·rmemo(components.ts), rs·rs-submit(views/vaultToggle.ts `TOGGLE_IDS`), vdep-/vexp-(earn.ts), vault-newdep/vault-exposed(vault.ts) | test "AC30", test/earn-002-change "AC30 (Q28)", e2e/earn-002-change-verify "AC30 AC42 5장 동작 이름" | 보강(Q28·Q29) id 모두 일치 |
| AC31 | 충족 | `reasonModalBody`의 `esc(desc)`, 토스트 FND-001 | test "AC31", e2e "AC31 AC35", e2e-verify "AC31 AC14" | |
| AC32 | 충족 | vault.ts 머리 배지 다시 그림 | e2e "AC6 AC32 …", test "AC6 AC32 EX13" | |
| AC33 | 충족 | `recheck`에 상태 검사 없음 | test "AC33", e2e "AC33" | |
| AC34 | 충족 | earn.ts `pend` 칸마다 한 번, vault.ts `lock.reason`("Pending") | test "AC27 AC34 EX9", e2e-verify "AC27 AC34 EX9" | 요청 번호 없음, aria-checked 데이터 값 |
| AC35 | 충족 | `submitToggleOn`이 실행 시점 `v.name` | test "AC35", e2e "AC31 AC35" | |
| AC36 | 충족 | 역할 검사 없음, `addAudit`·`createRequest`가 `state.role` | test "AC36", e2e "AC36" | |
| AC37 | 충족 | app.ts `closeModalInternal`(비활성 button이면 `fallback`), `toggleFallback` | e2e "AC10 AC21 AC37 AC38", "AC6 AC32 AC37", EX9, "AC37 AC38", "AC29 AC37", e2e-verify "AC37" | 다섯 닫힘 경로 |
| AC38 | 충족 | earn.ts `switchCell` role/aria-checked/글자 | test "AC38", e2e "AC10 …", "AC37 AC38" | |
| AC39 | 충족 | `applyReason`(`applied`, `btn.disabled`), 제출 처리 `target.disabled`·`toggleOn = null` | e2e "AC39" 두 개 | |
| AC40 | 충족 | `submitToggleOn`에서 `recheck`가 입력 검사보다 먼저 | test "AC40 R9", e2e "AC40" | |
| AC41 | 충족 | 반영 뒤 `render()`가 ui 필터 유지 | e2e "AC41", test "AC41" | |
| AC42 | 충족 | `offModalBody` → `reasonModalBody(…, 500)`, textarea `rows="4" maxlength="500"` | test "AC9 AC42", "AC19 AC42", test/earn-002-change "AC42 (Q28)", e2e "AC42", e2e/earn-002-change-verify "AC30 AC42 …" | 보강(Q28) `rows="4"` 확인 |
| AC43 | 충족 | `normalizeOnReason` | test·e2e "AC43 AC45 EX17 EX18" | |
| AC44 | 충족 | app.ts `onLocation` → `closeModalInternal(false)`, 메모리 상태 | e2e "AC44", e2e-verify "AC44 R14" | |
| AC45 | 충족 | `normalizeOnReason` `/\r\n|\r|\n/g` | 같은 테스트 | |
| AC46 | 충족 | `reasonModalBody(desc)` 인자 없으면 maxlength 없음 | test "AC46", e2e "AC46" | |
| AC47 | 충족 | app.ts `openToggle`의 `if (!v)` 분기: 모달·토스트 없이 `render()`, 같은 id 요소가 활성 button이면 그것, 아니면 `fallback()`(목록 행 링크, 상세 `vault-csv`) | e2e/earn-002-change "AC47 (Q24)" 4개(a·b × 목록·상세: 모달 없음, 토스트 null, 스냅숏 `vaults·requests·seq·audit·events` 불변, 다시 그림, 포커스 행 링크/Export CSV), e2e/earn-002-change-verify "AC47 (Q24) (b) R13" 2개(포커스 body), "(a) B13"(키보드 Space) | (b)에서 목록 행·상세 Export CSV가 없어지면 R13대로 포커스를 옮기지 않는다. "같은 id 요소가 활성이면" 갈래는 닿을 수 없다(아래 변이 분류 확인) |
| AC48 | 충족 | `closeModalInternal`: opener가 없어지고 `findAgain`·`fallback`(행 링크)이 null이면 focus 호출 없음 | e2e/earn-002-change "AC48 (Q25) R13"(Status 필터·Exposed 필터 두 경우, 행 사라짐, `activeElement === body`) | |
| AC49 | 충족 | requests.ts `createRequest`(`while` 빈 번호, `seq.req = n + 1`) | test/earn-002-change "AC49 (Q27)" 2개, test/earn-002-change-verify "AC49 … (불변식)" 300회·"10000 이상", e2e/earn-002-change-verify "AC49 (Q27) AC22 AC24"(화면 토스트 id 포함) | |

### 4.1 예시

| 항목 | 판정 | 검증 테스트 |
|---|---|---|
| EX1 | 충족 | test "AC5 EX1 EX6 R2" |
| EX2 | 충족 | e2e "AC1 AC4 AC7 AC8 AC9 EX2" |
| EX3 | 충족 | e2e "AC7 AC8 EX3" |
| EX4 | 충족 | test·e2e EX4(감사 who/role, 이력 5건, VLT-002 불변) |
| EX5 | 충족 | test EX5, e2e EX5 |
| EX6 | 충족 | test "AC5 EX1 EX6", e2e "AC6 AC32" |
| EX7 | 충족 | e2e "AC20 EX7", test |
| EX8 | 충족 | test EX8, e2e EX8 |
| EX9 | 충족 | e2e EX9(스냅숏 불변) |
| EX10 | 충족 | e2e EX9 끝 |
| EX11 | 충족 | test EX11 |
| EX12 | 해당 없음(APR-002 판정) | payload 계약은 test EX8 |
| EX13 | 충족 | e2e "AC6 AC32 AC37 EX13" |
| EX14 | 충족 | e2e EX14, test |
| EX15 | 충족 | test "AC13 AC14 EX14 EX15" |
| EX16 | 충족 | e2e "AC29 AC37 EX16"(감사 0건, 이력 4건) |
| EX17 | 충족 | e2e·test EX17 |
| EX18 | 충족 | e2e·test EX18 |

### 6장 엣지 케이스

| 행 | 판정 | 근거 |
|---|---|---|
| Cancel 또는 ✕ | 충족 | AC10, AC21 |
| 켜기 사유 비었거나 공백뿐 | 충족 | AC20 |
| Memo 공백뿐 | 충족 | AC13 |
| 승인 대기 중 조작 | 충족 | AC27, AC34 |
| 중복 켜기 요청 | 충족 | e2e EX9 |
| 빠른 두 번 누름 | 충족 | AC39 |
| 모달 열린 사이 변경 | 충족 | AC29 |
| 권한 없는 역할 | 충족 | AC36 |
| Deactivated | 충족 | AC33 |
| 거절 사유 겹침 | 충족 | AC40(권한·대상 상태는 거절 사유가 없다) |
| 값 안 바뀐 뒤 표시·포커스 | 충족 | AC37, AC38 |
| 모달 열기 전 잠김·없어짐(새 행) | 충족 | AC47 |
| 필터로 행이 빠져 돌릴 곳 없음(새 행) | 충족 | AC48 |
| 새 요청 id 겹침(새 행) | 충족 | AC49 |
| 필터 걸린 채 반영 | 충족 | AC41 |
| 긴 입력·줄바꿈 | 충족 | AC42, AC43, AC45 |
| 새로 고침·재시작 | 충족 | AC44 |
| newDep/status 불일치 | 충족 | 맞추는 코드 없음. 버튼은 `newDep`, Status 열은 `status`를 그대로 따른다 |
| seq.req 10000 이상 | 충족 | test "AC22 6장", test/earn-002-change-verify "6장 seq.req 10000 이상" |
| 외부 호출 실패(보강) | 충족 | 코드로 확인. `applyToggleOff`는 `at`·이력 한 건을 먼저 만든 뒤 볼트 값 → `vaultEvents` → `addAudit` 순서로 쓰고, `newReq`는 `createRequest` → `addAudit` 순서다. 되돌리기 없음. 스펙이 "예외 조건이 없어 AC를 두지 않는다"고 정해 관찰할 동작이 없고, 쓰인 최종 값은 AC11~AC16·AC22·AC23 테스트가 검사한다 |
| HTML 특수 문자 | 충족 | AC31 |

### 공통 기준

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | npm test 1201, e2e 579 통과(직접 실행) |
| B2 | 충족 | lint, typecheck 통과(직접 실행) |
| B3 | 충족 | 바뀐 기존 동작은 스펙이 요구한 것뿐(아래 "기존 코드 수정") |
| B10 | 충족 | e2e-verify "B10 B11" |
| B11 | 충족 | e2e "B11 B13", e2e-verify "B10 B11" |
| B12 | 충족 | earn-002 E2E가 모두 `errors` 빈 배열 확인(새 AC47·AC48 테스트 포함) |
| B13 | 충족 | e2e "B11 B13", e2e-verify "AC27 AC34 B13", e2e/earn-002-change-verify "AC47 (Q24) (a) B13" |
| B14 | 충족 | e2e-verify "B14" 라이트·다크(모달, 상세 Pending, 되살린 `#toast` 단언) |
| B20~B22 | 해당 없음 | API·금액 계산 없음 |

### 미결 질문 답

Q1~Q29 모두 답이 있고 R·AC·EX·5장·6장에 반영돼 위 표에서 판정했다. 보강분: Q24 → AC47, Q25 → AC48·R13, Q26 → 5장 공통 부품 확장(아래 인터페이스), Q27 → AC49, Q28 → AC16·AC30·AC42·5장 동작 이름, Q29 → AC29·AC30·AC34·6장 외부 호출 실패.

## 인터페이스 불일치

없음.
- 요청 필드(`id`, `type`="toggle_on", `target`, `summary`, `payload {kind, id}`, `by`, `at`, `status`="In Review"), 감사 action 3종, 볼트 이력 한 건 형식이 5장과 같다. `kind` 값 vdep/vexp는 APR-002 구현(web/lib/review.ts)과 같다.
- 동작 이름: `earn-vdep`·`earn-vexp`(earn.ts), `vault-vdep`·`vault-vexp`(vault.ts), `vault-toggle-submit`(rs-submit)가 5장 표와 같다(views/vaultToggle.ts `TOGGLE_ACTIONS`).
- 공통 부품 확장: `showModal`의 선택 인자 `fallback`(app.ts `ModalExtra`), `reasonModalBody(desc, memoMax?)`가 5장 이름과 뜻이 같다. 주지 않으면 기존 동작과 같다. BRW-002·BRW-004·MKT-002 호출부는 바뀌지 않았다.
- 버튼 id `vault-newdep`·`vault-exposed`, `rs-submit`, `rmemo`·`rs` maxlength 500, `rs` rows 4가 5장과 같다.

## 스펙 밖 변경

없음.

## 기존 코드 수정

| 위치 | 내용 | 동작 변화 |
|---|---|---|
| web/app.ts `ModalState`, `showModal`(인자 타입 `ModalExtra`), `closeModalInternal` | `fallback` 추가. 연 버튼이 비활성 `<button>`이면 `fallback`으로 포커스 | 다른 화면 모달은 `fallback`이 없어 이전과 같다(비활성 버튼의 `focus()`는 원래 효과가 없다). 5장(Q26)이 정한 확장 |
| web/views/components.ts `reasonModalBody` | 선택 인자 `memoMax` | 인자 없는 기존 호출은 같다(AC46, 5장) |
| web/views/earn.ts `switchCell` | 스위치에 토글 동작, 잠긴 볼트에서만 disabled | 바뀜. R1·R8·AC1·AC2·AC27이 요구 |
| web/views/vault.ts `headHtml` | Exposed·New deposits 버튼에 토글 동작 | 바뀜. R1·AC3이 요구 |
| test/earn-001.test.ts, test/earn-001-change.test.ts, test/earn-001-verify.test.ts, test/earn-004.test.ts, e2e/earn-001.test.ts, e2e/earn-001-verify.test.ts, e2e/earn-004.test.ts | "스위치는 늘 disabled", "상세 버튼은 아무 일 없음" 기대값을 EARN-002 뒤 동작으로 바꿈 | 위 두 줄의 요구된 변화 반영. 나머지 검사(role, aria-checked, aria-label, Pending 수, 이동 없음)는 남아 있다 |

## 제외 항목 침범

없음. 승인 처리, Market 토글, History 표시, 고객 앱 노출 동작, 인출 가용액 처리는 건드리지 않았다. 목록·상세 표시는 스위치 동작과 disabled 조건 말고 바꾸지 않았다.

## 스펙 질문

1. (판정에 영향 없음) 0장이 "Q20 답을 보기 (b)로 읽어 AC25, AC26, EX12를 APR-002에서 판정하도록 적었다. 사람이 다시 확인해 달라"고 적은 것이 아직 남아 있다. 이 리포트는 스펙 문구대로 세 항목을 판정하지 않고 `payload` 계약만 확인했다.

## 사람 확인 요청

없음.

## 변이 분류 이의

없음. verify-report.md의 "다" 10건을 코드에서 직접 확인했다.
- app.ts:811:9 `again instanceof HTMLButtonElement && !again.disabled` → `false`: 이 분기는 `toggleTarget`이 undefined일 때(볼트 없음 또는 `pendingFor` 참)만 온다. 볼트가 없으면 다시 그린 목록에서 행이 빠지고(`filterVaults`는 데이터의 볼트만 그림) 상세는 not found라 같은 id 요소가 없다. 잠겼으면 목록 `hasPending`(earn.ts:111)과 상세 `pendingFor`(vault.ts:169, `headHtml(v, pd !== undefined)`)가 `toggleTarget`의 `pendingFor`와 같은 조건(`status === 'In Review' && target === id`)이라 같은 id 요소가 disabled로 그려진다. 원래 조건이 늘 거짓이라 결과가 같다.
- app.ts:249 `if (extra.fallback)` → `true`: `modal.fallback`을 읽는 곳은 `fallback?.()` 하나라 undefined와 속성 없음이 같다.
- app.ts:833·834 `route.id ?? ''` 기본값: 상세 버튼은 볼트를 찾았을 때만 그려지고, 기본값이 쓰여도 없는 볼트 id라 `toggleTarget`이 undefined다.
- app.ts:838 조건 변이 5건: `#rs-submit`은 켜기 모달 안에만 있고, 켜기 모달은 `toggleOn`을 정한 직후에만 열린다. 버튼이 있는 동안 `modal`·`toggleOn`은 null이 아니고 `#rs`는 textarea다. 첫 제출 뒤 버튼이 비활성이 되고 모달이 지워진다.
- app.ts:847 `target instanceof HTMLButtonElement` → `true`: 이 동작의 target은 `<button id="rs-submit">`뿐이다.

## 검증 agent에게 요청할 사항

없음. 차수 0 2회차의 요청(B14 `#toast` 단언)은 e2e/earn-002-verify.test.ts 326행에서 되살아났다.

## 개발 agent에게 요청할 수정 사항

없음. 보강된 스펙 전체와 코드·테스트를 대조해 어긋난 곳을 찾지 못했다.
