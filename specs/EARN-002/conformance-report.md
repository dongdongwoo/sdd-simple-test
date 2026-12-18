판정: PASS
회차: 2
차수: 0

# EARN-002 정합 체크 리포트

대조 범위: `git diff main...HEAD -- . ':(exclude)specs'` (소스 6개, 테스트 11개 파일)
직접 실행(2회차): `npm test` 1192/1192 통과, `npm run typecheck` 통과, `npm run e2e` 568/568 통과.

2회차 확인 범위: 1회차 리포트 커밋(060b5d3) 뒤 `web/`, `test/` 변경은 없다(`git diff 060b5d3..HEAD --stat -- web test` 결과 비어 있음). 바뀐 파일은 `e2e/earn-002-verify.test.ts` 하나다. 그래서 1회차에 코드를 읽어 내린 판정은 그대로 두고, 1회차 FAIL 사유(AC10 검증 테스트 누락)와 이번에 바뀐 테스트 파일을 다시 확인했다.

- AC10: `e2e/earn-002-verify.test.ts` "AC10 (6장 Cancel 또는 ✕) …"가 목록 스위치 4개(VLT-001·VLT-002의 vdep·vexp)와 상세 버튼 2개(`vault-newdep`, `vault-exposed`)로 끄기 모달을 열고, Reason code·Memo를 바꾼 뒤 [Cancel]과 ✕로 닫는다. 매번 모달이 닫혔는지와 `snap()`(볼트 전체 `vaults`, `requests`, `seq.req`, `audit`, `vaultEvents`)이 처음과 `deepEqual`인지 본다. AC10 기대 결과(모달 닫힘, 볼트 값·감사 기록·볼트 이력 불변)를 모두 검사한다. 충족으로 바꾼다.
- 같은 커밋에서 B14 테스트("B14: {테마} 테마에서 끄기·켜기 모달 글자와 상세 Pending 글자…")의 `#toast` 명도 대비 단언 한 줄이 빠졌다. verify-report.md에는 이 삭제에 대한 설명이 없고 E2E 목록에는 여전히 "토스트"가 적혀 있다. 토스트는 FND-001의 공통 부품(`.toast`, styles.css 95행, 애니메이션 없음)이고 이 스펙은 글자만 넘긴다. 같은 부품의 라이트·다크 대비는 e2e/fnd-001-verify.test.ts 214행, e2e/earn-004-verify.test.ts 221행, e2e/earn-001-verify.test.ts 344행이 검사한다. 그래서 B14 판정은 바꾸지 않고 "검증 agent에게 요청할 사항"에 기록 정정만 적는다(판정에 영향 없음).

## 대조표

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | web/app.ts `openToggle`(`toggleValue`가 true면 `offTitle`/`offModalBody`), web/views/earn.ts `switchCell` data-action | e2e/earn-002 "AC1 AC4 AC7 AC8 AC9 EX2", test/earn-002 "AC1 AC2 AC28 R1" | 목록 스위치를 누르면 그 볼트·종류의 끄기 모달이 열린다 |
| AC2 | 충족 | web/app.ts `openToggle` 켜기 분기(`toggleOn` 설정 → `onModalBody`) | e2e "AC2 AC19 AC42" | false인 스위치를 누르면 켜기 모달(제목·필드 확인) |
| AC3 | 충족 | web/views/vault.ts `headHtml` 버튼 action `vault-vdep`/`vault-vexp` → 같은 `openToggle` | e2e "AC3" | 끄기·켜기 모두 목록과 상세 모달의 제목·배너·입력 칸이 같은지 비교 |
| AC4 | 충족 | earn.ts 칸 `data-action="noop"`, 스위치 자체 action | e2e "AC1 AC4 …"(hash, history.length 그대로), e2e/earn-001 AC23 | 주소와 이력 길이가 바뀌지 않는다 |
| AC5 | 충족 | web/views/vault.ts `headHtml` 버튼 글자 | test "AC5 EX1 EX6 R2"(네 조합) | R2 규칙과 같다 |
| AC6 | 충족 | applyToggleOff 뒤 `render()` | e2e "AC6 AC32 AC37 EX13", test "AC6 AC32 EX13" | 반영 직후 "Reopen"/"Exposed ON" |
| AC7 | 충족 | web/lib/vaultToggle.ts `offTitle` | test "AC7 AC8 EX2 EX3", e2e "AC1 …", "AC7 AC8 EX3" | 제목 일치 |
| AC8 | 충족 | vaultToggle.ts `offBanner`, views/vaultToggle.ts `offModalBody` | 같은 테스트 | 배너 문구 일치 |
| AC9 | 충족 | components.ts `reasonModalBody`(rcode = REASONS, 기본 첫 항목, req 표시, rmemo placeholder) | test "AC9 AC42 EX2", e2e "AC1 …" | 6개 순서, 기본값, 필수 표시, placeholder, 빈 값 확인 |
| AC10 | 충족 | app.ts `onClick` data-modal cancel/close → `closeModalInternal`(상태 변경 없음) | e2e/earn-002-verify "AC10 (6장 Cancel 또는 ✕)"(2회차 추가), e2e "AC10 AC21 AC37 AC38" | 2회차: 추가된 테스트가 목록 4개·상세 2개 끄기 모달을 [Cancel]·✕로 닫은 뒤 볼트 값·요청·seq·감사·볼트 이력 전체 스냅숏을 비교한다. 1회차 기록: | 이 테스트는 끄기 모달을 닫은 뒤 스위치 표시(aria-checked)와 `audit`만 비교한다. 찍어 둔 `before` 스냅숏 중 `events`(볼트 이력)와 볼트 `status`는 비교하지 않는다. 끄기 모달을 Cancel·✕로 닫은 뒤 볼트 이력을 확인하는 테스트는 다른 파일에도 없다. 코드상 취소 경로는 데이터를 만지지 않아 구현은 맞는 것으로 보이지만, 기대 결과 "볼트 이력이 바뀌지 않는다"를 검사하는 테스트가 없다 |
| AC11 | 충족 | vaultToggle.ts `applyToggleOff`(vdep: newDep=false, status="Closed to New Deposits") | test "AC11 AC13 … EX4"(볼트 전체 deepEqual), e2e "AC11 … EX4" | 다른 필드와 VLT-002가 그대로다 |
| AC12 | 충족 | `applyToggleOff`(vexp: exposed=false) | test "AC12 AC14 … EX5"(deepEqual), e2e "AC12 AC14 EX5 EX14" | |
| AC13 | 충족 | state.ts `reasonText`(app.ts `applyReason`에서 사용) | test "AC13 AC14 EX14 EX15 R12"(빈 값, 공백, U+3000·NBSP), e2e EX4 | Reason code 그대로 |
| AC14 | 충족 | 같음 | 같은 테스트, e2e "AC12 AC14 EX5 EX14", e2e-verify "AC31 AC14" | trim, 가운데 공백 유지 |
| AC15 | 충족 | `applyToggleOff` → `addAudit` | test EX4(감사 기록 전체 deepEqual), e2e-verify "AC15 AC22 AC23 AC36" | action, target, reason, who, role |
| AC16 | 충족 | `applyToggleOff` `events.unshift`, 키 없으면 새 목록 | test EX4(5건, 맨 앞), "AC16 5.1", e2e EX4 | |
| AC17 | 충족 | `offToast`, app.ts onApply 토스트, `applyReason`이 닫음 | e2e EX4, EX5 | 모달 닫힘·토스트 글자 |
| AC18 | 충족 | 반영 뒤 `render()` | e2e EX4(VLT-002 행 innerHTML 그대로), test "AC18" | |
| AC19 | 충족 | `onTitle`, `onModalBody` | test "AC19 AC42", e2e "AC2 AC19 AC42" | 제목, 필수 표시, 빈 칸, 두 버튼 |
| AC20 | 충족 | `submitToggleOn` invalid → app.ts 토스트 "Enter a reason", 모달 유지 | e2e "AC20 EX7"(스냅숏 전체 비교, seq 13), test "AC20 EX7 R5" | 공백·U+3000·NBSP·줄바꿈 |
| AC21 | 충족 | data-modal cancel/close → `closeModalInternal` | e2e "AC10 AC21 …"(켜기 모달 ✕ 뒤 스냅숏 전체 비교), e2e-verify "AC37"(✕·Esc 뒤 스냅숏 비교) | [Cancel]은 같은 처리(`onClick`의 data-modal 분기)를 탄다 |
| AC22 | 충족 | `submitToggleOn` → requests.ts `newReq`/`createRequest`/`requestId` | test "AC22 AC23 AC24 EX8"(요청 전체 deepEqual), "AC22 6장"(REQ-L-10000), e2e EX8 | |
| AC23 | 충족 | `newReq` → `addAudit(requestCreatedAction('toggle_on'))` | test EX8(감사 deepEqual), e2e EX8 | "Request created · Re-enable" |
| AC24 | 충족 | app.ts 제출 처리(토스트 `requestCreatedToast`, `closeModalInternal`) | e2e EX8(토스트, 모달 닫힘, events·볼트 값 그대로), test EX8 | |
| AC25 | 충족(이 스펙 몫) | 이 스펙은 `payload` 계약만 판정(R7, Q20). payload `{kind:'vdep', id}` | test EX8 payload | 승인 반영 결과는 APR-002 판정 대상. 참고로 web/lib/review.ts `toggle_on` 분기의 kind 값(vdep/vexp)과 일치 |
| AC26 | 충족(이 스펙 몫) | payload `{kind:'vexp', id}` | test EX11 | 위와 같다 |
| AC27 | 충족 | earn.ts `switchCell` `pending ? ' disabled'`, vault.ts `lock`, app.ts `openToggle`(열 때 `toggleTarget` 재확인) | test "AC27 AC34 EX9"(유형 3종), e2e EX9, e2e-verify "AC27 AC34 EX9", "AC27 B12" | disabled, 모달 없음, 스냅숏 그대로 |
| AC28 | 충족 | `pendingFor`가 target 볼트만 본다 | e2e EX9 끝(VLT-002 모달 열림), test "AC1 AC2 AC28" | |
| AC29 | 충족 | vaultToggle.ts `recheck`(존재·잠금·값) | test "AC29 EX16"(a·b·c × 끄기·켜기), e2e "AC29 AC37 EX16", "AC29 AC37", "AC29(c)" | 스냅숏(events 포함) 그대로, 토스트, 모달 닫힘 |
| AC30 | 충족 | rcode·rmemo(components.ts), rs(views/vaultToggle.ts), vdep-/vexp-(earn.ts), vault-newdep/vault-exposed(vault.ts) | test "AC30", e2e 전반 | |
| AC31 | 충족 | `offModalBody` → `reasonModalBody`의 `esc(desc)`, 저장은 원문 | test "AC31", e2e "AC31 AC35", e2e-verify "AC31 AC14" | |
| AC32 | 충족 | vault.ts 머리 배지(다시 그림) | e2e "AC6 AC32 …", test "AC6 AC32 EX13" | |
| AC33 | 충족 | `recheck`에 상태 검사 없음, vdep에서 status 덮어씀 | test "AC33", e2e "AC33" | |
| AC34 | 충족 | earn.ts `pend` 칸마다 한 번, vault.ts `lock.reason` | test "AC27 AC34 EX9"(On/Off Pending, REQ-X 없음, aria-checked false), e2e-verify "AC27 AC34 EX9" | |
| AC35 | 충족 | `submitToggleOn`이 실행 시점 `v.name` 사용 | test "AC35", e2e "AC31 AC35" | |
| AC36 | 충족 | 역할 검사 없음, `addAudit`·`createRequest`가 `state.role` 사용 | test "AC36"(세 역할), e2e "AC36", e2e-verify "AC15 AC22 AC23 AC36" | |
| AC37 | 충족 | app.ts `closeModalInternal` 비활성 검사 + `fallback`, `toggleFallback` | e2e "AC10 AC21 AC37 AC38", EX4, "AC6 AC32 AC37", EX9(Export CSV), "AC37 AC38"(행 링크), "AC29 AC37", e2e-verify "AC37" | 다섯 가지 닫힘 경로 모두 |
| AC38 | 충족 | earn.ts `switchCell` role/aria-checked/글자 | test "AC38"(네 조합), e2e "AC10 …", "AC37 AC38" | |
| AC39 | 충족 | app.ts `applyReason`(`applied`, `btn.disabled`), 제출 처리 `target.disabled`·`toggleOn = null` | e2e "AC39" 두 개 | 한 번만 반영, seq 14 |
| AC40 | 충족 | `submitToggleOn`이 `recheck`를 입력 검사보다 먼저 | test "AC40 R9", e2e "AC40" | |
| AC41 | 충족 | 반영 뒤 `render()`가 ui의 필터 유지 | e2e "AC41", test "AC41" | |
| AC42 | 충족 | `offModalBody`가 `reasonModalBody(…, 500)`, textarea maxlength 500 | test "AC9 AC42", "AC19 AC42", e2e "AC42"(510자 입력 → 500) | |
| AC43 | 충족 | `normalizeOnReason` | test "AC43 AC45 …", e2e "AC43 AC45 EX17 EX18" | |
| AC44 | 충족 | app.ts `onLocation` → `closeModalInternal(false)`, 메모리 상태 | e2e "AC44", e2e-verify "AC44 R14" | 스냅숏(events 포함) 비교 |
| AC45 | 충족 | `normalizeOnReason` `/\r\n|\r|\n/g` | 같은 테스트 | "a  b c d" |
| AC46 | 충족 | `reasonModalBody(desc)` 인자 없으면 maxlength 없음 | test "AC46", e2e "AC46"(Position Detail 재발송) | |

### 4.1 예시

| 항목 | 판정 | 검증 테스트 | 근거 |
|---|---|---|---|
| EX1 | 충족 | test "AC5 EX1 EX6 R2" | 두 볼트 글자, disabled 없음 |
| EX2 | 충족 | e2e "AC1 AC4 AC7 AC8 AC9 EX2" | |
| EX3 | 충족 | e2e "AC7 AC8 EX3" | |
| EX4 | 충족 | test·e2e EX4 | 감사 who/role 포함, 이력 5건 |
| EX5 | 충족 | test EX5, e2e EX5 | |
| EX6 | 충족 | test "AC5 EX1 EX6", e2e "AC6 AC32" | |
| EX7 | 충족 | e2e "AC20 EX7", test | |
| EX8 | 충족 | test EX8, e2e EX8 | |
| EX9 | 충족 | e2e "AC22 … EX9" | 스냅숏 그대로 |
| EX10 | 충족 | e2e EX9 끝 | |
| EX11 | 충족 | test EX11, e2e "AC37 AC38" | |
| EX12 | 충족(이 스펙 몫) | test EX8 payload | 승인 반영은 APR-002 판정 |
| EX13 | 충족 | e2e "AC6 AC32 AC37 EX13" | |
| EX14 | 충족 | e2e EX14, test | |
| EX15 | 충족 | test "AC13 AC14 EX14 EX15" | |
| EX16 | 충족 | e2e "AC29 AC37 EX16" | 감사 0건, 이력 4건 |
| EX17 | 충족 | e2e·test EX17 | |
| EX18 | 충족 | e2e·test EX18 | |

### 6장 엣지 케이스

| 행 | 판정 | 근거 |
|---|---|---|
| Cancel 또는 ✕ | 충족 | AC10(2회차 추가 테스트), AC21 |
| 켜기 사유 비었거나 공백뿐 | 충족 | AC20 |
| Memo 공백뿐 | 충족 | AC13 |
| 승인 대기 중 조작 | 충족 | AC27, AC34 |
| 중복 켜기 요청 | 충족 | e2e EX9(요청 뒤 잠김, 눌러도 요청 그대로) |
| 빠른 두 번 누름 | 충족 | AC39 |
| 모달 열린 사이 변경 | 충족 | AC29 |
| 권한 없는 역할 | 충족 | AC36 |
| Deactivated | 충족 | AC33 |
| 거절 사유 겹침(순서) | 충족 | AC40. 권한·대상 상태는 거절 사유가 없어 잠금 → 동시 변경 → 입력 순 |
| 값 안 바뀐 뒤 표시·포커스 | 충족 | AC37, AC38 |
| 필터 걸린 채 반영 | 충족 | AC41 |
| 긴 입력·줄바꿈 | 충족 | AC42, AC43, AC45 |
| 새로 고침·재시작 | 충족 | AC44 |
| newDep/status 불일치 | 충족 | 한쪽에 맞추는 코드 없음. 버튼은 `newDep`, Status 열은 `status`를 그대로 따른다(vault.ts, earn.ts) |
| seq.req 10000 이상 | 충족 | test "AC22 6장" |
| 외부 호출 실패 | 충족(정의된 부분) | 외부 호출 없음, 갱신은 동기 함수 하나에서 일어난다. 예외 때 부분 반영 여부는 스펙이 조건을 정하지 않아 판정하지 않는다(스펙 질문 2) |
| HTML 특수 문자 | 충족 | AC31 |

### 공통 기준

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | npm test 1192 통과, e2e 568 통과(2회차) |
| B2 | 충족 | lint, typecheck 통과 |
| B3 | 충족 | 바뀐 기존 동작은 이 스펙이 요구한 것뿐이다(스위치 활성화, 상세 버튼 동작). 아래 "기존 코드 수정" 참고 |
| B10 | 충족 | e2e-verify "B10 B11"(1280px 표 영역) |
| B11 | 충족 | e2e "B11 B13", e2e-verify "B10 B11" |
| B12 | 충족 | 모든 earn-002 E2E가 `errors`를 빈 배열로 확인 |
| B13 | 충족 | e2e "B11 B13", e2e-verify "AC27 AC34 B13"(Tab, Space, Enter) |
| B14 | 충족 | e2e-verify "B14"(라이트·다크 끄기·켜기 모달 글자, 상세 Pending 글자 대비). 토스트는 FND-001 공통 부품이라 fnd-001-verify "B14"가 두 테마를 검사한다. 2회차에 이 스펙 테스트의 `#toast` 단언이 빠진 것은 아래 "검증 agent에게 요청할 사항" 참고 |
| B20~B22 | 해당 없음 | API 없음, 금액 계산 없음 |

### 미결 질문 답

Q1~Q23 답은 모두 위 R·AC·EX·6장에 반영돼 있고 각각 위 표에서 판정했다. Q2(vexp)는 AC26·EX11, Q20은 AC25·AC26·EX12, Q22는 AC30, Q23은 AC42·AC46에서 확인했다.

## 인터페이스 불일치

없음. 요청 필드(`id`, `type`="toggle_on", `target`, `summary`, `payload {kind, id}`, `by`, `at`, `status`), 감사 action 3종, 볼트 이력 한 건 형식, 상세 버튼 id, `rmemo`·`rs` maxlength가 5장과 같다. `payload.kind` 값은 APR-002 구현(web/lib/review.ts)과 같다.

## 스펙 밖 변경

없음.

## 기존 코드 수정

| 위치 | 내용 | 동작 변화 |
|---|---|---|
| web/app.ts `ModalState`, `showModal`(인자 타입 `ModalExtra`), `closeModalInternal` | `fallback` 추가. 연 버튼이 비활성 `<button>`이면 `fallback`으로 포커스 | 다른 화면 모달은 `fallback`이 없어 이전과 같다(비활성 버튼의 `focus()`는 원래 효과가 없다) |
| web/views/components.ts `reasonModalBody` | 선택 인자 `memoMax` 추가 | 인자 없이 부르는 기존 화면은 같다(Q23, AC46이 요구) |
| web/views/earn.ts `switchCell` | 스위치에 토글 동작을 달고, 잠긴 볼트에서만 disabled | 바뀜. R1·R8·AC1·AC2·AC27이 요구한 변화 |
| web/views/vault.ts `headHtml` | Exposed·New deposits 버튼에 토글 동작 | 바뀜. R1·AC3이 요구한 변화 |
| test/earn-001.test.ts, test/earn-001-change.test.ts, test/earn-001-verify.test.ts, test/earn-004.test.ts, e2e/earn-001.test.ts, e2e/earn-001-verify.test.ts, e2e/earn-004.test.ts | "스위치는 늘 disabled", "상세 버튼은 아무 일 없음"을 검사하던 기대값을 EARN-002 뒤의 동작으로 바꿈 | 위 두 줄의 요구된 변화를 반영. 바뀌지 않은 나머지 검사(role, aria-checked, aria-label, Pending 수, 이동 없음)는 남아 있다 |

## 제외 항목 침범

없음. 승인 처리(APR-002), Market 토글, History 표시, 고객 앱 노출 동작은 건드리지 않았다. 목록·상세 표시는 스위치 동작과 disabled 조건 말고는 바꾸지 않았다.

## 스펙 질문

1. 화면을 그린 뒤 데이터에서 볼트가 잠기거나 없어진 상태로 토글·상세 버튼을 누르면(모달을 열기 전) 구현은 다시 그리고 포커스를 같은 id의 활성 요소, 없으면 AC37의 대체 위치에 둔다. 토스트는 보이지 않는다. 스펙은 모달이 닫힐 때의 포커스(AC37)만 정한다. 이때의 포커스 위치와 토스트 여부를 정할지 묻는다(verify-report SQ1, 변이 "나" 2건과 같은 내용).
2. 6장 "외부 호출 실패": `applyToggleOff`는 볼트 값과 이력을 바꾼 뒤 `addAudit`를 부르고, `newReq`는 요청을 만든 뒤 감사 기록을 더한다. 마지막 단계에서 예외가 나면 일부만 바뀐다. 지금 데이터로는 예외가 날 조건이 없다. 스펙은 예외 조건을 정하지 않았다고 적었으므로 판정에 넣지 않는다. 보장해야 하는 예외 조건이 있으면 정해 달라.

## 사람 확인 요청

없음.

## 변이 분류 이의

없음. "다" 9건을 코드에서 확인했다.
- app.ts:249 `if (extra.fallback)` → `true`: `modal.fallback`을 읽는 곳은 `fallback?.()` 하나라 undefined와 속성 없음이 같다.
- app.ts:833·834 `route.id ?? ''`: 상세 버튼은 볼트를 찾았을 때만 그려지고, 두 기본값 모두 없는 볼트 id라 `toggleTarget`이 undefined다.
- app.ts:838 조건 변이 5건: `#rs-submit`은 켜기 모달 안에만 있고, 켜기 모달은 `toggleOn`을 정한 직후에만 열린다. 버튼이 DOM에 있는 동안 `modal`과 `toggleOn`은 null이 아니고 `#rs`는 textarea다. 첫 제출 뒤에는 버튼이 비활성이 되고 모달이 지워져 두 번째 호출이 오지 않는다.
- app.ts:847 `target instanceof HTMLButtonElement` → `true`: 이 동작의 target은 `<button id="rs-submit">`뿐이다.

## 검증 agent에게 요청할 사항

1. (판정에 영향 없음) 2회차 커밋 33b6c28에서 e2e/earn-002-verify.test.ts B14 테스트의 `assert.deepEqual(await lowContrast(page, '#toast'), [], ...)` 줄이 빠졌는데 verify-report.md에 이유가 없고, "E2E 테스트" 목록의 B14 줄은 아직 "토스트의 명도 대비 4.5:1 이상"이라고 적혀 있다. 뺀 이유를 리포트에 적거나 목록 문구를 실제 검사 범위에 맞게 고쳐 달라. 토스트 대비는 fnd-001-verify "B14"가 검사하므로 이번 판정은 PASS로 둔다.

## 개발 agent에게 요청할 수정 사항

없음. 코드에서 스펙과 어긋난 곳을 찾지 못했다. 1회차 FAIL 사유(AC10 검증 테스트 누락)는 2회차 검증 테스트 추가로 해소됐다.
