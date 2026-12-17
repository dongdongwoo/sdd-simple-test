# APR-002 개발 노트

## AC별 구현 위치

공통 파일
- 계산(판정, 상세 표, 승인 · 반려 처리, 유형별 반영, 채번, recalcGrades): `web/lib/review.ts`
- 요청 생성: `web/lib/requests.ts` (`newReq` 추가, `createRequest` 채번에 겹침 건너뛰기 추가), 화면 쪽 공통 함수 `web/app.ts`의 `newReq(type, target, summary, payload)`(토스트 포함, 다른 스펙이 부르는 자리)
- 화면: `web/views/review.ts` (`reviewHtml`, `rejectTitle`, `rejectBody`, `REVIEW_IDS`, `REVIEW_ACTIONS`, `checkId`)
- 화면 등록과 동작: `web/app.ts` (`registerView('review')`, 동작 `rv-back`, `rv-check`, `rv-approve`, `rv-reject`, `rv-reject-submit`, 체크 상태 `reviewChecks`, `focusAfterReview`)
- 스타일: `web/styles.css` (APR-002 절: `.btn.d`, `textarea`, `.rv-detail`, `.rv-checks`)

단위 테스트: `test/apr-002.test.ts`, E2E 테스트: `e2e/apr-002.test.ts` (테스트 이름에 AC ID가 있다)

| AC | 구현 | 단위 테스트 | E2E |
|---|---|---|---|
| AC1 | views `headHtml` H1, 배지 | AC1 AC2 AC3 EX1 | fnd-001 AC16… (제목) |
| AC2 | views `headHtml` 요약 줄(`esc`) | AC1 AC2 AC3 EX1, AC2 AC12 | |
| AC3 | lib `reviewStatusTone` | AC3 | AC9 AC22 AC53… |
| AC4 | views 뒤로 가기 버튼(`rv-back`), app `rv-back` → `navigate('approvals')` | AC4 | AC4 |
| AC5 | views `headHtml`(In Review일 때만 버튼) | AC5 AC56 | |
| AC6 · AC7 · AC8 | lib `reviewGate`(`canReject`, `canApprove`), views `button({disabled})` | AC6…, AC7…, AC8… | |
| AC9 | lib `reviewGate`, `saveCheckOk` | AC9 … EX5, AC9 … EX8 | AC9 AC22 AC53 |
| AC10 · AC11 | lib `reviewGate.why`, views 배너 | AC6…, AC7…, AC10 (co), AC8…, AC10 (순서) | |
| AC12 | views `requestCard` kv | AC2 AC12, AC12 AC13 EX6 | |
| AC13 | lib `detailTable`(collat), views 강조 행 `hl-warn` + `Changed` 배지 | AC12 AC13 EX6, AC13 EX7 | |
| AC14 | lib `detailTable`(fees · mins), `glv` | AC14 EX18, AC14(순서 · 같은 값), AC14(glv) | |
| AC15 · AC16 · AC17 | lib `detailTable` | AC15, AC16, AC17 AC19 EX13 | |
| AC18 | lib `detailTable` → null | AC18 | |
| AC19 | lib `checkLabels`, `checksOf`, views `checksCard` | AC19(전 유형), AC19 AC21, AC19(id) | |
| AC20 | views `checksCard`(`disabled`) | AC6…, AC7…, AC5 AC56 | |
| AC21 | app `reviewChecks`(요청 id별, ui 밖), lib `checksOf` | AC19 AC21 | AC21 |
| AC22 | lib `approveRequest`, app `rv-approve`(토스트, 다시 그림) | AC22 AC23 AC33 EX7, AC22 … EX12 | AC9 AC22 AC53 |
| AC23 | lib `histRow` | AC22 AC23 AC33 EX7, AC23(기존 행), AC23 EX18, AC23 AC33(fees), AC23 AC35 EX14, AC23 AC34 | |
| AC24 | lib `approveRequest` → `autofail`, app 토스트 | AC24 | |
| AC25 | lib `applyRequest` mkt_register | AC25 AC50 EX13 | |
| AC26 | lib `applyRequest` toggle_on | AC22 … EX12, AC26 | |
| AC27 | lib `applyRequest` vault_register, `nextVaultId` | AC27 EX23, AC27(id) | |
| AC28 | lib `applyRequest` vault_change | AC28 EX19 | |
| AC29 · AC30 | lib `applyRequest` gate_register, `nextGateId`, `eGate` | AC29 AC30 EX15, AC29(id) | |
| AC31 · AC32 | lib `applyRequest` lp_register · lp_revoke | AC31 EX16, AC31 AC32(여러 게이트), AC32 EX17 | |
| AC33 | lib `applyRequest` settings, `snapGrades`, `recalcGrades` | AC22 AC23 AC33 EX7, AC33(recalc), AC23 EX18 | |
| AC34 · AC35 | lib `applyRequest` collat_add · collat_remove | AC23 AC34, AC23 AC35 EX14 | |
| AC36 | lib `applyRequest` liq_add, `approvalDate` | AC36 EX24, AC36(approvalDate) | |
| AC37 | lib `applyRequest` liq_remove, `lGate` | AC37 | |
| AC38 | views `rejectBody`(`maxlength="500"`), app `rv-reject` → `openModal`(FND-001 공통 모달) | AC38 AC44 | AC38 |
| AC39 | lib `normalizeReason`, `rejectRequest` → `short`, app 토스트 · 모달 유지 | AC39 EX9, AC39(JS length) | AC39 EX9 |
| AC40 | lib `rejectRequest`, views 반려 배너 | AC40 EX10, AC39 AC40 EX20 | AC40 AC44 AC53 … |
| AC41 | lib `requests.ts` `createRequest`(겹침 건너뛰기) · `newReq`, app `newReq`(토스트) | AC41 EX11, AC41(자릿수 · 겹침) | AC41, AC21 |
| AC42 | views `headHtml` 버튼 순서, `primary` | AC42 | |
| AC43 | views 카드 제목 | AC43 | |
| AC44 | views `rejectBody`(`btn d`), 반려 배너 `banner bad` | AC38 AC44, AC44(esc) | AC40 AC44 … |
| AC45 | FND-001 `resolveRoute` · `notFoundHtml`(그대로 씀), app review 화면에도 같은 안내 대비 | AC45 EX21 | AC45 EX21 |
| AC46 | lib `targetStale` | AC46 EX22, AC46 AC54 | |
| AC47 | app `rv-approve`(첫 누름에서 `disabled`), `rv-reject-submit`(`disabled`, 모달 닫기, `rejectId` 비움) | | AC47 ×2 |
| AC48 | lib `approveRequest`(상태 · 본인 · 역할 · 체크 · 대상 → 저장 검사 순) | AC48 ×2, AC54 AC48 | AC48 EX25 |
| AC49 | lib `rejectRequest` → `stale`, FND-001 `setRole`의 모달 닫기 | AC49 | AC49 |
| AC50 | views(자동 확인 카드 없음), lib(mkt_register 재검증 없음) | AC50, AC25 AC50 EX13 | |
| AC51 | lib `applyRequest`(중복 검사 없음) | AC51 ×2 | |
| AC52 | 메모리 상태(FND-001 `createState`), app 체크 상태 메모리, FND-001 주소 변경 시 모달 닫기 | AC52 | AC52 |
| AC53 | app `focusAfterReview`(처리 뒤 `rv-back`) | | AC9 AC22 AC53, AC40 AC44 AC53 |
| AC54 | lib `targetStale` | AC54 EX25, AC54 AC48 | AC48 EX25 |
| AC55 | lib `reviewGate.short`, views `button({reason})` · 체크 상자 옆 `.why` | AC6…, AC7…, AC10(co), AC8…, AC9…EX8 | |
| AC56 | views `checksCard`(In Review일 때만 글자) | AC5 AC56 | |
| AC57 | lib `targetStale`(모든 키 같을 때만, vdep Active 조건, Deactivated만) | AC57 | |

### 컨트롤 고정 id (4장 용어, Q12)
- `rv-back`: [← Approvals]
- `rv-reject`: 머리의 [Reject]
- `rv-approve`: [Approve]
- `rv-ck-0`, `rv-ck-1`, …: 확인 항목 체크 상자(항목 순서)
- `rv-reason`: 반려 모달 Reason 입력 칸(textarea)
- `rv-reject-submit`: 반려 모달의 [Reject]

## 실행한 명령과 결과

- `npm test`: 통과 (1082개, 실패 0)
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run build`: 통과
- `npm run e2e`: 처음 실행에서 `e2e/fnd-001.test.ts`의 "AC16 AC17 AC20 AC21 AC81 EX9~EX12" 1건 실패(검토 화면 제목을 빈 자리 제목 "Approvals"로 기대). APR-002 AC1이 이 화면 제목을 정했으므로 다른 스펙들이 해 온 방식대로 그 테스트의 기대 제목 분기에 검토 화면을 더했다(주석 포함). 고친 뒤 `e2e/fnd-001.test.ts` 60개 통과, `e2e/apr-002.test.ts` 14개 통과. 나머지 E2E는 첫 실행에서 모두 통과(512개 중 위 1건만 실패).
- `npx stryker run --mutate web/lib/review.ts,web/views/review.ts`: 변이 1072개를 만들었고 초기 테스트 실행은 통과했으나, 변이마다 전체 단위 테스트를 돌려 60분 제한 안에 끝나지 않아 중지됐다. 점수는 얻지 못했다(절차의 필수 명령은 아니다)

## 테스트 이의

없음

## 검증 담당에게 알릴 것

- `e2e/fnd-001.test.ts`(FND-001 개발 테스트)의 화면 제목 기대값에 검토 화면 분기를 더했다. 스펙(APR-002 AC1)이 제목을 정했기 때문이다.
- `web/lib/requests.ts`의 `createRequest`(EARN-004가 만든 공통 요청 생성)에 AC41의 겹침 건너뛰기를 넣었다. 겹치는 id가 없으면 이전과 같은 결과다. EARN-004의 Edit vault 제출도 같은 채번을 쓴다.
- settings 승인 반영 뒤 `recalcGrades("settings")`가 알림 단계가 오른 포지션의 `posEvents`와 `notice`를 바꾼다. 예시 데이터에서 REQ-L-0012(EX7)를 승인하면 ACRED 마켓의 POS-0084, POS-0061, POS-0066이 Alert 2가 되어 알림 기록이 더해진다.

## 구현에서 정한 사항

- 요청 생성 함수 위치(5.3 [추정]): 계산 부분은 `web/lib/requests.ts`의 `newReq(state, type, target, summary, payload, nowMs?)`로 두고(요청 추가와 감사 기록), 토스트는 DOM이 필요해 `web/app.ts`의 `newReq(type, target, summary, payload)`가 lib 함수를 부른 뒤 띄운다. 다른 스펙은 app.ts의 `newReq`를 쓰면 프로토타입과 같은 동작이 된다. 화면을 다시 그리는 것은 부른 쪽이 한다.
- `recalcGrades`의 이전 값(`PREV`): 프로토타입은 시작할 때 찍은 값과 마지막 재판정 값을 쓴다. 1단계에는 가격을 바꾸는 화면이 없어 반영 직전 값과 같으므로 반영 직전에 찍은 값(`snapGrades`)과 비교한다. 프로토타입의 "Notices sent: …" 토스트는 바로 뒤의 승인 토스트가 덮어 보이지 않으므로 띄우지 않는다(`recalcGrades`는 문구 목록을 돌려주기만 한다).
- 반려 실행 시점에 조건이 깨졌고 사유도 짧을 때: 조건 재확인(AC49)을 먼저 해 모달을 닫고 "Changed by another action. Try again."을 보인다. 둘 다 아무것도 바꾸지 않는다.
- 승인 · 반려가 `stale` 또는 `autofail`로 끝난 뒤의 포커스: 다시 그린 화면에서 누른 버튼([Approve] 또는 머리의 [Reject])이 활성이면 그 버튼, 아니면 [← Approvals].
- 같은 addr · 게이트의 청산자 행이 여럿일 때(AC51로 생길 수 있음) liq_remove는 아직 Removed가 아닌 첫 행을 대상으로 한다. 그런 행이 없으면 대상 없음(AC46)이다.
- 화면을 그리는 시점에 Request 카드 상세 표의 대상(settings collat의 담보, mkt_register의 마켓)이 데이터에 없으면 상세 표를 그리지 않는다(AC12의 세 값만 보인다). 승인은 AC46대로 막힌다.
- `payload.g`가 빈 settings fees · mins 요청은 "모든 키가 이미 같다"(AC54)를 그대로 적용해 막는다.
- toggle_on의 `kind`가 mexp · mblk · vexp · vdep가 아니면 대상 확인과 반영을 하지 않는다(5.1 입력 계약 밖).
- 반려 모달 Reason 칸의 Enter는 줄바꿈을 넣는다(여러 줄 입력 칸이고 줄바꿈 저장 규칙이 AC40에 있다). FND-001 공통 모달의 "입력 칸 Enter는 아무 동작 없음"은 한 줄 입력 칸(`input`)에만 적용된다.
- 검토 화면의 체크 상태는 `ui`(메뉴를 누르면 비우는 화면 조작 상태)가 아니라 app.ts의 요청 id별 메모리에 둔다(AC21). 새로 고치면 비워진다(AC52).

## 스펙과 다르게 구현한 부분

없음
