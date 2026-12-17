판정: PASS
회차: 1
차수: 0

# APR-002 정합 체크 리포트

- 대조 범위: `git diff main...HEAD -- . ':(exclude)specs'` (10개 파일: web/app.ts, web/lib/requests.ts, web/lib/review.ts(새), web/views/review.ts(새), web/styles.css, test/apr-002.test.ts(새), test/apr-002-verify.test.ts(새), e2e/apr-002.test.ts(새), e2e/apr-002-verify.test.ts(새), e2e/fnd-001.test.ts)
- 직접 실행: `npm test` 1138개 통과, `npm run typecheck` 통과, `npm run e2e` 520개 통과
- 약칭: L = web/lib/review.ts, V = web/views/review.ts, A = web/app.ts, Q = web/lib/requests.ts, T = test/apr-002.test.ts, TV = test/apr-002-verify.test.ts, E = e2e/apr-002.test.ts, EV = e2e/apr-002-verify.test.ts

## 대조표

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | V `headHtml`(42~) | T "AC1 AC2 AC3 EX1", TV "AC1 AC12 AC19 AC43" | H1 "Review · " + `RT[type].label`, 배지 글자 = status를 모든 1단계 유형에서 검사 |
| AC2 | 충족 | V `headHtml` `sub`를 `esc()` | T "AC2 AC12: esc", TV "AC2 요약 줄(요청자 co)" | 형식과 esc를 함께 검사 |
| AC3 | 충족 | L `reviewStatusTone`(243) | T "AC3: 배지 색조" | 세 상태의 tone 클래스 검사 |
| AC4 | 충족 | A 620 `navigate('approvals')` | E "AC4" | 브라우저에서 누른 뒤 해시가 approvals |
| AC5 | 충족 | V `headHtml`의 `g.inReview` 분기 | T "AC5 AC56", TV "AC5 AC40 AC56 EX10" | Approved · Rejected에서 버튼 없음 |
| AC6 | 충족 | L `reviewGate`(212) `canReject`, V `button(disabled)` | T "AC6 AC10 AC11 AC20 AC55 EX1", EV "AC6 AC20 AC55 EX1" | disabled 속성, Tab 건너뜀까지 확인 |
| AC7 | 충족 | 같음 | T "AC7 … EX2", EV "AC7 AC10 AC55 EX2" | |
| AC8 | 충족 | 같음 | T "AC8 … EX3", "AC8 AC55 EX4" | |
| AC9 | 충족 | L `reviewGate` `canApprove`, A 621 체크 동작 | T "AC9 … EX5", E "AC9 AC22 AC53 EX5 EX7" | 키보드로 마지막 항목 체크 후 활성 |
| AC10 | 충족 | L `reviewGate` 우선순위 분기 | T "AC10 …"(여러 건), TV 순서 테스트 3건과 불변식 | 처음 맞는 조건, appr/co 문구, In Review 아닐 때 없음 |
| AC11 | 충족 | L `reviewGate` tone | T, TV 같은 테스트 | info/neu 클래스 검사 |
| AC12 | 충족 | V `requestCard` `kv()`가 esc | T "AC2 AC12", TV "AC1 AC12 AC19 AC43" | |
| AC13 | 충족 | L `detailTable`(277) collat 분기, V `requestCard` Changed 배지 | T "AC12 AC13 EX6", "AC13 EX7", TV "AC13 대상 담보" | 행 순서, %, 다른 행만 hl + neu "Changed" |
| AC14 | 충족 | L `detailTable` fees·mins 분기, L `glv`(263) | T "AC14 EX18", "AC14 fees 순서", "AC14 glv", TV "AC14 GL", "AC14 0 값" | payload.g 키 순서, 같은 값 행 강조·배지 없음 |
| AC15 | 충족 | L `detailTable` lp_register | T "AC15" | |
| AC16 | 충족 | L `detailTable` gate_register | T "AC16", TV "AC14 AC16 열" | |
| AC17 | 충족 | L `detailTable` mkt_register | T "AC17 AC19 EX13", TV "AC17" | |
| AC18 | 충족 | L `detailTable` → null | T "AC18", TV "AC5 AC18 AC56" | |
| AC19 | 충족 | L `checkLabels`(175), `checksOf`(181), V `checksCard` | T "AC19"(3건), TV "AC1 AC12 AC19 AC43" | MANCK 대체, 순서, 처음 해제 |
| AC20 | 충족 | V `checksCard` `off = !g.canReject` | T "AC5 AC56", "AC6…", "AC7…", TV 불변식 | |
| AC21 | 충족 | A 605 `reviewChecks`(요청 id별, ui와 분리) | E "AC21" | 다른 화면 · 다른 요청 왕복 |
| AC22 | 충족 | L `approveRequest`(693), A 631 토스트 · render | T "AC22 AC23 AC33 EX7", TV "AC22 AC23 모든 유형", E "AC9 AC22 AC53" | 상태, 감사 기록, 토스트, 다시 그린 화면 |
| AC23 | 충족 | L `histRow`(672) | T "AC23"(여러 건), TV "AC23" 3건 | from 문구 3종, 다른 유형은 setHist 불변 |
| AC24 | 충족 | L `approveRequest` `saveCheckOk` → autofail, A 토스트 | T "AC24", EV "AC24 AC48" | 아무것도 바뀌지 않음 |
| AC25 | 충족 | L `applyRequest`(539) mkt_register | T "AC25 AC50 EX13" | |
| AC26 | 충족 | L `applyRequest` toggle_on | T "AC22 AC23 AC26", "AC26", TV "AC26" 3건 | 첫 행이 아닌 대상 포함 |
| AC27 | 충족 | L `nextVaultId`(459), `applyRequest` vault_register | T "AC27 EX23", "AC27 번호", TV "AC27" 2건과 불변식 | 최대+1, VLT-1000, 빈 depositors·vaultEvents |
| AC28 | 충족 | L `applyRequest` vault_change | T "AC28 EX19", TV "AC28" | |
| AC29 | 충족 | L `nextGateId`(471), `applyRequest` gate_register | T "AC29 AC30 EX15", "AC29 id", TV "AC29", 불변식 | since = 현재 시각 "MM-DD HH:mm" |
| AC30 | 충족 | L `applyRequest` gate_register 복사 | T "AC29 AC30 EX15", TV "AC30" 3건 | 기본 게이트 Member 행만, 원래 순서, 끝에 |
| AC31 | 충족 | L `applyRequest` lp_register | T "AC31 EX16", "AC31 AC32 여럿", TV "AC31" 2건 | users [], 마지막 게이트 행이 맨 위 |
| AC32 | 충족 | L `applyRequest` lp_revoke | T "AC32 EX17", TV "AC32" | |
| AC33 | 충족 | L `applyRequest` settings, `snapGrades`(490), `recalcGrades`(505) | T "AC22 AC23 AC33 EX7", "AC33 recalcGrades", TV "AC33" 3건(공통 문서 §8 정의 대조 불변식) | "Notices sent" 토스트는 스펙 질문 2 |
| AC34 | 충족 | L `applyRequest` collat_add | T "AC23 AC34" | |
| AC35 | 충족 | L `applyRequest` collat_remove | T "AC23 AC35 EX14", TV "AC35" 2건 | Active 아닌 마켓 불변 |
| AC36 | 충족 | L `approvalDate`(480), `applyRequest` liq_add | T "AC36 EX24", "AC36 approvalDate", TV "AC36" | `auditTime`과 같은 시각 계산 |
| AC37 | 충족 | L `liqTarget`(397), `lGate` | T "AC37", TV "AC37" | |
| AC38 | 충족 | V `rejectBody`(119), A 641, FND-001 공통 모달 | T "AC38 AC44", E "AC38", EV "B13 AC38 AC40 AC53" | 포커스, Cancel·✕·Esc, 바깥 클릭, maxlength 500 |
| AC39 | 충족 | L `normalizeReason`(342), `rejectRequest`(364), A 647 누름 시점 `box.value` | T "AC39 EX9", "AC39 JS 길이", TV 경계·불변식, E "AC39 EX9" | 모달 유지, 무변경 |
| AC40 | 충족 | L `rejectRequest`, V `reviewHtml` 반려 배너 | T "AC40 EX10", "AC39 AC40 EX20", TV "AC40", E "AC40 AC44 AC53" | |
| AC41 | 충족 | Q `createRequest`(43) 채번, Q `newReq`(83) 감사 기록, A `newReq`(206) 토스트 | T "AC41 EX11", "AC41 자릿수·겹침", TV "AC41" 3건, E "AC41", EV "AC22 AC26 AC41" | 인터페이스 위치는 아래 "인터페이스 불일치" 참고 |
| AC42 | 충족 | V `headHtml` 버튼 순서, `primary` | T "AC42" | |
| AC43 | 충족 | V `requestCard`, `checksCard` | T "AC43", TV "AC1 AC12 AC19 AC43" | |
| AC44 | 충족 | V `rejectBody` `btn d`, `reviewHtml` `banner bad` | T "AC38 AC44", "AC44 esc", E "AC40 AC44 AC53" | |
| AC45 | 충족 | A 666 `notFoundHtml('review', id)`, FND-001 lp 규칙 | T "AC45 EX21", E "AC45 EX21" | |
| AC46 | 충족 | L `targetStale`(403), `approveRequest` | T "AC46 EX22"(스펙의 7가지 경우 모두), TV "AC46", TV 무변경 불변식, E "AC48 EX25"(토스트) | |
| AC47 | 충족 | A 631 첫 누름 `disabled`, A 647 `rejectId = null` · 모달 닫음 | E "AC47" 2건 | |
| AC48 | 충족 | L `approveRequest` 조건 순서(대상까지 확인 후 저장 검사) | T "AC48" 2건, "AC54 AC48", EV "AC24 AC48" | 실행 시점 이름·시각 |
| AC49 | 충족 | A `setRole`이 모달 닫음, L `rejectRequest` stale, A 647 | T "AC49", TV "AC49" 2건, E "AC49" | |
| AC50 | 충족 | V(카드 없음), L `saveCheckOk` settings만 | T "AC50", "AC25 AC50 EX13" | |
| AC51 | 충족 | L `targetStale` 추가 유형 false | T "AC51" 2건, "AC46 AC54 targetStale false" | |
| AC52 | 충족 | 메모리 상태, A `onLocation`이 모달 닫음 | T "AC52", E "AC52" | |
| AC53 | 충족 | A `focusAfterReview`(612) | E "AC9 AC22 AC53", "AC40 AC44 AC53", EV "B13" | |
| AC54 | 충족 | L `targetStale` | T "AC54 EX25", "AC54 AC48", TV "AC54" 2건, E "AC48 EX25" | 저장 검사보다 먼저 |
| AC55 | 충족 | L `reviewGate` `short`, V `button(reason)`, V `why()` | T 여러 건, TV 순서·불변식, EV "AC6…", "AC7…" | 활성 컨트롤 옆 글자 없음 |
| AC56 | 충족 | V `checksCard` `off && g.inReview` | T "AC5 AC56", TV "AC5 AC40 AC56", "AC5 AC18 AC56" | |
| AC57 | 충족 | L `targetStale`(일부 키 · vdep · Deactivated 기준) | T "AC57", TV "AC57 (1)", "AC57 (3)", "AC26 AC57 (2)" | |

### 4.1 예시

| 항목 | 판정 | 검증 테스트 | 근거 |
|---|---|---|---|
| EX1 | 충족 | T "AC1 AC2 AC3 EX1", "AC6 … EX1", EV "AC6 AC20 AC55 EX1" | |
| EX2 | 충족 | T "AC7 … EX2", EV "AC7 AC10 AC55 EX2" | |
| EX3 | 충족 | T "AC8 … EX3", TV "… EX3 보이는 글자" | |
| EX4 | 충족 | T "AC8 AC55 EX4" | |
| EX5 | 충족 | T "AC9 … EX5", TV "… EX5", E "… EX5 EX7" | |
| EX6 | 충족 | T "AC12 AC13 EX6" | |
| EX7 | 충족 | T "AC22 AC23 AC33 EX7", "AC13 EX7", E "… EX7" | |
| EX8 | 충족 | T "AC9 AC10 AC11 AC55 EX8" | |
| EX9 | 충족 | T "AC39 EX9", E "AC39 EX9" | |
| EX10 | 충족 | T "AC40 EX10", TV "… EX10", E "… EX10 EX20" | |
| EX11 | 충족 | T "AC41 EX11", EV "… EX11 EX12" | |
| EX12 | 충족 | T "AC22 AC23 AC26 EX11 EX12", EV | |
| EX13 | 충족 | T "AC17 AC19 EX13", "AC25 AC50 EX13" | |
| EX14 | 충족 | T "AC23 AC35 EX14" | |
| EX15 | 충족 | T "AC29 AC30 EX15", TV "AC30 EX15" 2건 | |
| EX16 | 충족 | T "AC31 EX16" | |
| EX17 | 충족 | T "AC32 EX17" | |
| EX18 | 충족 | T "AC14 EX18", "AC23 EX18" | |
| EX19 | 충족 | T "AC28 EX19" | |
| EX20 | 충족 | T "AC39 AC40 EX20", E "… EX20" | |
| EX21 | 충족 | T "AC45 EX21", E "AC45 EX21" | |
| EX22 | 충족 | T "AC46 EX22" | |
| EX23 | 충족 | T "AC27 EX23" | |
| EX24 | 충족 | T "AC36 EX24" | |
| EX25 | 충족 | T "AC54 EX25", E "AC48 EX25" | |

### 6. 엣지 케이스 · 오류 처리

| 행 | 판정 | 구현 · 검증 | 근거 |
|---|---|---|---|
| 반려 사유 10자 미만 | 충족 | AC39 | |
| 500자 초과 · 줄바꿈 | 충족 | AC38(maxlength), AC40(`normalizeReason`) | |
| 본인 요청 | 충족 | AC6, AC10, AC20, AC55 | |
| 승인 역할이 아닌 계정 | 충족 | AC7, AC10, AC20, AC55 | |
| 이미 Approved · Rejected | 충족 | AC5, AC20, AC40, AC56 | |
| settings 승인 시 저장 검사 실패 | 충족 | AC24 | |
| 외부 호출 실패 | 해당 없음 | 스펙이 "해당 없음"으로 적음 | |
| 같은 요청에 두 번 들어옴 | 충족 | AC47, AC48, AC49 | |
| 요청 ID 없음 | 충족 | AC45 | |
| payload 대상 없음 · 이미 바뀜 | 충족 | AC46, AC54 | |
| fees · mins 일부 키만 같음 | 충족 | AC57 | |
| vault_change Deactivated | 충족 | AC54 | |
| vault_change Deactivated 아님 | 충족 | AC57 | |
| vdep newDep true · Active 아님 | 충족 | AC57 | |
| 저장 검사 실패와 다른 조건이 함께 깨짐 | 충족 | AC48, T "AC54 AC48", "AC48 저장 검사와 관계없이" | |
| 체크 도중 다른 화면 왕복 | 충족 | AC21 | |
| 새로 고침 · 재시작 | 충족 | AC52 | |
| 반려 모달 연 채 역할 변경 등 | 충족 | AC49 | |
| 1단계 범위 밖 요청 | 해당 없음 | 5.1 · Q13에 따라 다루지 않음 | |
| 같은 대상 이미 있음 · 마지막 청산자 해제 | 충족 | AC51 | |
| ID 자릿수 초과 · 같은 ID | 충족 | AC27, AC29, AC41 | |

### 공통 기준(specs/_baseline.md)

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | `npm test` 1138 통과, `npm run e2e` 520 통과(직접 실행) |
| B2 | 충족 | `npm run typecheck` 통과(린트와 같음) |
| B3 | 충족 | 아래 "기존 코드 수정" 참고. 스펙이 요구하지 않은 동작 변화 없음 |
| B10 | 충족 | EV "B10 B12" |
| B11 | 충족 | E "B11", EV "B11" |
| B12 | 충족 | EV "B10 B12" |
| B13 | 충족 | E "AC9 AC22 AC53"(키보드 체크), EV "B13 AC38 AC40 AC53" |
| B14 | 충족 | EV "B14"(라이트 · 다크) |
| B20~B22 | 해당 없음 | API 없음 |

### 미결 질문(답이 적힌 행)

Q1~Q25는 모두 답이 본문(AC, 5절, 6절)에 반영돼 있고, 위 AC 대조로 함께 판정했다. 답 내용과 본문이 다른 곳은 찾지 못했다.

| 질문 | 반영 AC | 판정 |
|---|---|---|
| Q1 | AC45, AC46, AC47 | 충족 |
| Q2, Q3 | AC50 | 충족 |
| Q4 | AC19, EX1 | 충족 |
| Q5 | AC29, AC30, AC33, AC37, 용어 "현재 시각" | 충족 |
| Q6 | AC27, AC31 | 충족 |
| Q7 | AC36 | 충족 |
| Q8 | AC23 | 충족 |
| Q9 | AC13, AC14 | 충족 |
| Q10 | AC22, AC46, AC48, AC49 | 충족 |
| Q11 | AC38, AC39, AC40 | 충족 |
| Q12 | 용어 "비활성"(disabled), AC38, AC53 | 충족 |
| Q13 | 5.1 | 충족(다루지 않음) |
| Q14 | AC46, AC51 | 충족 |
| Q15 | AC52 | 충족 |
| Q16 | AC14, AC31, AC32 | 충족 |
| Q17, Q21 | AC27, AC29, AC41 | 충족 |
| Q18, Q20, Q22 | AC13, AC14, AC55 | 충족 |
| Q19 | AC48, AC54 | 충족 |
| Q23, Q24 | AC54, AC57 | 충족 |
| Q25 | AC56 | 충족 |

## 인터페이스 불일치

- 5.4 필드(`requests[].reason`, `vaults[].vg`, `gates[].initial`, `liqs[].gate`)와 5.2 payload 필드는 이름과 형식이 스펙과 같다.
- 5.3 `newReq`: 스펙은 "`newReq(type, target, summary, payload)` → 요청 ID 문자열, `web/lib/requests.js`에서 내보낸다 [추정]"이다. 구현은 둘로 나뉜다.
  - `web/lib/requests.ts`의 `newReq(state, type, target, summary, payload, nowMs?)`: 스펙이 정한 파일에 있지만 인자 형식이 다르고(상태와 시각을 받는다) 토스트를 띄우지 않는다.
  - `web/app.ts`의 `newReq(type, target, summary, payload)`: 스펙 형식과 AC41 동작(토스트 포함)이 같지만 파일이 다르다.
  - 레포 규칙(CLAUDE.md: `web/lib/`는 DOM에 의존하지 않는다, DOM 코드는 `app.ts`에만 둔다) 때문에 토스트를 띄우는 4인자 함수를 `web/lib/`에 둘 수 없다. 스펙의 파일 위치가 [추정] 표시였으므로, 이 차이는 판정에 반영하지 않고 스펙 질문 1로 올린다.

## 스펙 밖 변경

없음

## 기존 코드 수정

| 위치 | 내용 | 동작 변화 |
|---|---|---|
| web/lib/requests.ts `createRequest`(43~) | 같은 id가 `requests`에 있으면 다음 빈 번호를 쓰고 `seq.req`를 실제로 쓴 번호 + 1로 둔다. 이 함수는 기존 주석에서도 공통 문서 §8 `newReq`의 요청 생성 부분이고, 새 `newReq`가 이 함수를 부른다 | 있음. id가 겹칠 때만 달라진다(EARN-004 볼트 변경 요청에도 적용됨). AC41(Q17, Q21)이 공통 요청 생성 함수에 요구한 동작이라 스펙 밖 변경으로 보지 않았다. 겹치지 않는 경우는 그대로이고 EARN-004 테스트도 통과한다 |
| web/lib/requests.ts 머리 import, `createRequest` 주석 | `AppState`, `addAudit` import 추가, 주석에 APR-002 AC41 병기 | 없음 |
| e2e/fnd-001.test.ts 243~ | 5.4 화면 주소 순회 테스트의 `/review/REQ-L-0012` 기대 제목을 "Review · Lending Settings change"로 더함 | 테스트 기대값 변경. APR-002 AC1 · EX1이 정한 제목이다 |
| web/styles.css 끝 | `.btn.d`, 전역 `textarea`, `.card h2 .s`, `.rv-*` 규칙 추가 | 기존 규칙 수정 없음. `textarea`는 이 화면 밖에 쓰는 곳이 없다 |

## 제외 항목 침범

없음
- "Auto checks re-run now" 카드 없음, mkt_register 자동 검증 재실행 없음(`saveCheckOk`는 settings만 검사)
- 영향 미리보기 없음
- settings `limits`: 표시 분기와 반영 분기가 없다(`detailTable`은 null, `applyRequest`는 collat · fees · mins만 바꿈)
- `gate_remove`: 반영 없음(`applyRequest` default)
- `settingsCheck`는 LST-001의 `web/lib/settings.ts`를 가져다 쓰기만 하고 바꾸지 않았다

## 스펙 질문

판정에 영향 없음.

1. (5.3) `newReq`의 위치와 형식. 레포 규칙상 토스트를 띄우는 4인자 `newReq`는 `web/app.ts`에 있고, `web/lib/requests.ts`의 `newReq`는 상태를 인자로 받고 토스트를 띄우지 않는다. 5.3의 "`web/lib/requests.js`에서 내보낸다 [추정]"을 "요청 생성과 감사 기록은 `web/lib/requests.ts`의 `newReq(state, …)`, 토스트까지 포함한 4인자 형식은 `web/app.ts`의 `newReq`"로 확정할지 정해 주세요. 요청을 만드는 다른 스펙이 어느 쪽을 부를지가 달라진다.
2. (AC33) 공통 문서 §8 `recalcGrades`는 알린 포지션이 있으면 토스트 "Notices sent: …"를 띄운다. AC22는 승인 토스트 "{id} approved — applied"만 적었다. 구현은 "Notices sent" 토스트를 띄우지 않는다. 승인 뒤 알림 토스트를 띄우는지(띄운다면 승인 토스트와의 순서 · 함께 보이는 방식) 정해 주세요.
3. 화면을 그리는 시점에 settings collat 대상 담보나 mkt_register 대상 마켓이 데이터에 없으면 Request 카드를 어떻게 보이는가. 구현은 상세 표를 빼고 AC12의 세 값만 보인다.
4. 같은 addr · 게이트의 청산자 행이 여럿일 때(AC51로 생김) liq_remove의 대상 행. 구현은 Removed가 아닌 첫 행이다. 프로토타입은 조건이 맞는 첫 행(Removed 포함)이다.
5. `payload.g`가 빈 fees · mins 요청. 구현은 "모든 키가 이미 같다"(AC54)로 보아 막는다.
6. 반려 실행 시점에 조건도 깨지고(AC49 (2)) 사유도 10자 미만일 때의 우선. 구현은 조건 재확인을 먼저 해 모달을 닫고 "Changed by another action. Try again."을 보인다.
7. 승인 · 반려가 stale · autofail로 끝났을 때의 포커스. AC53은 처리가 끝났을 때만 정했다. 구현은 누른 버튼이 활성이면 그 버튼, 아니면 [← Approvals].
8. (AC38) 반려 사유 칸(여러 줄)에서 Enter는 줄바꿈을 넣는다. FND-001 공통 모달의 "입력 칸 Enter는 아무 동작 없음"을 "제출하지 않는다"로 읽으면 맞고, 6절과 EX20이 줄바꿈 입력을 전제하므로 어긋남으로 보지 않았다. 문구를 확정할 필요가 있으면 정해 주세요.

## 사람 확인 요청

없음. 화면 항목(색조, 강조, 배치, 대비, 400px · 1280px 폭, 키보드 조작)은 HTML 클래스 검사와 E2E(B10~B14)로 확인됐다.

## 변이 분류 이의

없음. verify-report.md의 "다" 48건을 코드에서 직접 확인했다.
- `RT`의 "Auto checks pass" 항목은 모두 그 글자로 시작한다(web/data/sample.ts 1213, 1229, 1238).
- `GL`에 `globals`의 다섯 키가 모두 있다.
- `ltvOf`가 null인 포지션(평가액 0, debt > 0)은 `gradeOfPosition`이 늘 Liquidatable, `alertLevel`이 늘 2라 settings 승인으로 새 기록이 생기지 않는다(`'0.0'` 변이).
- `applyRequest`의 대상 분기는 `approveRequest`가 `targetStale`로 같은 조건을 먼저 확인한 뒤에만 불린다.
- `recalcGrades`의 반환값을 쓰는 곳이 없다.
- `checks` 길이는 app.ts에서 늘 `checksOf`로 만든다.
입력 계약(5.1, 5.2) 안에서 결과가 달라지는 경우를 찾지 못했다.

## 검증 agent에게 요청할 사항

없음

## 개발 agent에게 요청할 수정 사항

없음
