판정: PASS
회차: 1
차수: 1

# APR-002 정합 체크 리포트 (보강 차수 1)

대조 범위: `git diff main...HEAD -- . ':(exclude)specs'` (14개 파일: web/app.ts, web/lib/requests.ts, web/lib/review.ts(새), web/views/review.ts(새), web/styles.css, test/apr-002*.test.ts 4개, e2e/apr-002*.test.ts 4개, e2e/fnd-001.test.ts). 새 스펙 전체(AC1~AC62, EX1~EX25, 6절, Q1~Q36, 공통 기준)를 기준으로 새로 판정했다. dev-notes.md · verify-report.md의 주장은 근거로 쓰지 않았다.

## 직접 실행한 명령

| 명령 | 결과 |
|---|---|
| `npm test` (전체) | 통과: 1156개, 실패 0 |
| `npm run typecheck` (= `npm run lint`) | 통과 |
| `npm run e2e` (전체, 빌드 포함) | 통과: 529개, 실패 0 (약 371초) |

## 대조표

구현 위치 약어: L = web/lib/review.ts, V = web/views/review.ts, A = web/app.ts, Q = web/lib/requests.ts. 테스트 약어: T = test/apr-002.test.ts, TV = test/apr-002-verify.test.ts, TV2 = test/apr-002-verify-2.test.ts, TC = test/apr-002-change.test.ts, E = e2e/apr-002.test.ts, EV = e2e/apr-002-verify.test.ts, EV2 = e2e/apr-002-verify-2.test.ts, EC = e2e/apr-002-change.test.ts.

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | V `headHtml` (title, `badge(r.status, …)`) | T "AC1 AC2 AC3 EX1", TV "AC1 AC12 AC19 AC43"(모든 유형), e2e/fnd-001 제목 | H1 "Review · " + label, 배지 글자 = status를 검사 |
| AC2 | 충족 | V `headHtml` `sub`를 `esc()` | T "AC1 AC2 AC3 EX1", T "AC2 AC12: esc", TV "AC2"(요청자 co) | 요약 줄 형식과 target 이스케이프 검사 |
| AC3 | 충족 | L `reviewStatusTone` | T "AC3: 배지 색조" | In Review warn, Approved ok, Rejected bad |
| AC4 | 충족 | A `registerAction(REVIEW_ACTIONS.back → navigate('approvals'))` | E "AC4" | 누르면 `#/approvals` |
| AC5 | 충족 | V `headHtml` `g.inReview ? acts : ''` | T "AC5 AC56", TV "AC5 AC40 AC56 EX10", TV "AC5 AC18 AC56" | Approved · Rejected에서 버튼 없음 |
| AC6 | 충족 | L `reviewGate` `canReject = inReview && !own && roleOk` | T "AC6 … EX1", EV "AC6 AC20 AC55 EX1"(disabled, Tab 건너뜀) | 두 버튼 disabled |
| AC7 | 충족 | L `reviewGate` | T "AC7 … EX2", EV "AC7 AC10 AC55 EX2" | 두 버튼 disabled |
| AC8 | 충족 | L `reviewGate` `canApprove` | T "AC8 … EX3", T "AC8 AC55 EX4" | Reject 활성, Approve 비활성 |
| AC9 | 충족 | L `reviewGate`, A 체크 동작 뒤 `render()` | T "AC9 AC10 AC55 EX5", E "AC9 AC22 AC53 EX5 EX7"(키보드 체크) | 마지막 항목 체크 뒤 Approve 활성 |
| AC10 | 충족 | L `reviewGate` `why` 분기 순서 | T "AC10 …", TV 우선순위 3건, TV "AC6~AC11 … 불변식" | 문구 5종, 처음 맞는 조건, In Review 아니면 없음 |
| AC11 | 충족 | L `reviewGate` tone, V `reviewHtml` banner class | T EX1 · EX2 · EX3 · EX8 테스트, TV 불변식 | 본인 · 역할 info, 나머지 neu |
| AC12 | 충족 | V `requestCard` kv + `esc` | T "AC2 AC12", T "AC12 AC13 EX6", TV "AC1 AC12 AC19 AC43" | Type/Target/Change, 이스케이프 |
| AC13 | 충족 | L `detailTable` collat 분기, V `requestCard`(hl-warn, "Changed" neu 배지) | T "AC12 AC13 EX6", T "AC13 EX7", TV "AC13: 대상 담보" | 3행 순서, %, 다른 행만 강조 · 배지, 그리는 시점 값 |
| AC14 | 충족 | L `detailTable` fees·mins 분기, L `glv` | T "AC14 EX18", T "AC14: 행 순서 …", T "AC14: glv", TV "AC14" 2건, TC "AC14 Q36", TV2 불변식, EV2 "AC14 AC57 Q36" | payload.g 키 순서, GL 라벨, glv, 원래 값 `!==` 비교로 강조 · 배지 |
| AC15 | 충족 | L `detailTable` lp_register | T "AC15" | Field · Value 4행 순서 |
| AC16 | 충족 | L `detailTable` gate_register | T "AC16", TV "AC14 AC16" | 3행 순서, 열 이름 |
| AC17 | 충족 | L `detailTable` mkt_register | T "AC17 AC19 EX13", TV "AC17" | Term · Value 3행, 대상 마켓 기준 |
| AC18 | 충족 | L `detailTable` → null | T "AC18", TV "AC5 AC18 AC56" | 표 없이 세 값 |
| AC19 | 충족 | L `checkLabels`, `checksOf`, V `checksCard` | T "AC19" 3건, TV "AC1 AC12 AC19 AC43" | RT 순서, MANCK 대체, 처음 모두 해제 |
| AC20 | 충족 | V `checksCard` `off = !g.canReject` | T "AC5 AC56", T EX1 · EX2, EV "AC6 AC20 AC55 EX1" | 모든 체크 상자 disabled |
| AC21 | 충족 | A `reviewChecks`(요청 id별, ui 밖) | E "AC21" | 다른 화면 · 다른 요청 갔다 와도 A 유지, B 독립 |
| AC22 | 충족 | L `approveRequest`, A approve 동작(toast, render, focus) | T "AC22 AC23 AC33 EX7", TV "AC22 AC23"(모든 유형), E "AC9 AC22 AC53 EX5 EX7", EV "AC22 AC26 AC41 EX11 EX12" | 반영 → Approved, 감사 기록, 토스트, 버튼 · 배너 없음 |
| AC23 | 충족 | L `histRow`, `FROM` | T "AC22 AC23 AC33 EX7", T "AC23: 기존 행", T mins · fees · collat_remove · collat_add, TV "AC23" 2건 | 행 필드와 from 문구 3종, 다른 유형 불변 |
| AC24 | 충족 | L `approveRequest` `saveCheckOk` → autofail | T "AC24", EV "AC24 AC48" | 토스트와 무변경 |
| AC25 | 충족 | L `applyRequest` mkt_register | T "AC25 AC50 EX13" | Active, exposed true |
| AC26 | 충족 | L `applyRequest` toggle_on | T "AC26", T "AC22 AC23 AC26 EX11 EX12", TV "AC26" 3건 | kind별 필드만 변경 |
| AC27 | 충족 | L `applyRequest` vault_register, `nextVaultId` | T "AC27 EX23", T "AC27: 볼트 id", TV "AC27" 3건(불변식 포함) | 필드, 최대 번호 + 1, 세 자리 초과, 빈 depositors · vaultEvents |
| AC28 | 충족 | L `applyRequest` vault_change | T "AC28 EX19", TV "AC28" | name · min만 |
| AC29 | 충족 | L `applyRequest` gate_register, `nextGateId` | T "AC29 AC30 EX15", T "AC29: 게이트 id", TV "AC29", TV 불변식 | id 규칙, since = now(), initial, base 0 |
| AC30 | 충족 | L `applyRequest` gate_register(enter 복사), `eGate` | T "AC29 AC30 EX15", TV "AC30" 3건 | 기본 게이트 Member 행만 원래 순서로 끝에, Liquidator 불변 |
| AC31 | 충족 | L `applyRequest` lp_register | T "AC31 EX16", T "AC31 AC32", TV "AC31" 2건 | lpList 행, Registered Enter 게이트별 맨 앞 삽입 순서 |
| AC32 | 충족 | L `applyRequest` lp_revoke | T "AC32 EX17", T "AC31 AC32", TV "AC32" | Revoked, 맨 앞 Removal pending 행 |
| AC33 | 충족 | L `applyRequest` settings, `recalcGrades`, `snapGrades` | T "AC22 AC23 AC33 EX7", T "AC33: recalcGrades", T mins · fees, TV "AC33" 3건 | 반영 범위와 재판정 |
| AC34 | 충족 | L `applyRequest` collat_add | T "AC23 AC34" | 끝에 Approved 담보 |
| AC35 | 충족 | L `applyRequest` collat_remove | T "AC23 AC35 EX14", TV "AC35" 2건 | Removed, Active 마켓만 blocked |
| AC36 | 충족 | L `applyRequest` liq_add, `approvalDate` | T "AC36 EX24", T "AC36: approvalDate", TV "AC36" | added 날짜, gate 기본 LG-01 |
| AC37 | 충족 | L `liqTarget`, `targetStale` liq_remove | T "AC37", TC "AC37 Q33" 2건, TV "AC37", TV2 "AC37 Q33" 2건 | 아직 Removed가 아닌 첫 행만, 없으면 막음 |
| AC38 | 충족 | V `rejectTitle`, `rejectBody`, A reject 동작 · `onKeydown`(Enter는 input만 막음) | T "AC38 AC44", E "AC38", EC "AC38 Q35", EV "B13 AC38 AC40 AC53" | 제목, 필수 표시, textarea, placeholder, maxlength 500, Cancel · ✕ · Esc 닫힘, 바깥 클릭 유지, 포커스, Enter 줄바꿈 |
| AC39 | 충족 | L `normalizeReason`, `rejectRequest` short, A rejectSubmit(누를 때 `box.value`) | T "AC39 EX9", T "AC39: JS 길이", TV 불변식 · 경계, E "AC39 EX9" | 토스트, 모달 유지, 무변경 |
| AC40 | 충족 | L `rejectRequest` ok, V `reviewHtml` 반려 배너, A 모달 닫기 · 토스트 | T "AC40 EX10", T "AC39 AC40 EX20", TV "AC40", E "AC40 AC44 AC53 EX10 EX20" | 상태 · 사유 · 감사 기록 · 토스트 · 배너 · 버튼 없음 |
| AC41 | 충족 | Q `createRequest`(빈 번호 건너뛰기), Q `newReq`(lib), A `newReq`(토스트) | T "AC41 EX11", T "AC41: 네 자리 초과 · 겹침", TV "AC41" 3건, TC "5.3 Q26", E "AC41" | 채번 규칙, seq.req, 요청 필드, 감사 기록, 토스트 |
| AC42 | 충족 | V `headHtml` acts(Reject, Approve primary) | T "AC42" | 순서와 `btn p` |
| AC43 | 충족 | V `requestCard`, `checksCard` | T "AC43", TV "AC1 AC12 AC19 AC43" | 제목, "all required", 카드 순서 |
| AC44 | 충족 | V `rejectBody`(`btn d`), V `reviewHtml`(`banner bad`) | T "AC38 AC44", T "AC44: esc", E "AC40 AC44 …" | 위험 버튼, bad 배너 |
| AC45 | 충족 | A `registerView('review')` → `notFoundHtml`, web/lib/route.ts(기존) | T "AC45 EX21", E "AC45 EX21" | 안내 문구, 버튼 → approvals, lp는 기본 화면 |
| AC46 | 충족 | L `targetStale`, `approveRequest` | T "AC46 EX22", TV "AC46", TV "AC24 AC46 AC48 AC54 불변식", TC "AC59", EV2 "AC59 AC46" | 대상 없음 · 이미 바뀜 7종에서 무변경과 stale 토스트 |
| AC47 | 충족 | A approve(`target.disabled = true`), rejectSubmit(`rejectId = null`, 모달 닫기) | E "AC47" 2건 | 두 번 눌러도 상태 · 감사 · setHist 한 번 |
| AC48 | 충족 | L `approveRequest` 재확인 순서(상태 · 본인 · 역할 · 체크 · 대상 → 저장 검사) | T "AC48" 2건, T "AC54 AC48", EV "AC24 AC48", E "AC48 EX25" | 저장 검사와 관계없이 stale, 기록 값은 실행 시점 |
| AC49 | 충족 | A `setRole` → `closeModalInternal`, L `rejectRequest` stale | T "AC49", TV "AC49" 2건, E "AC49" | 역할 전환 시 닫힘, 조건 깨짐 시 닫고 토스트 |
| AC50 | 충족 | V(카드 없음), L `approveRequest`(mkt_register 자동 검증 없음) | T "AC50", T "AC25 AC50 EX13" | "Auto checks re-run now" 없음, 저장 검사 막음은 유지(AC24 테스트) |
| AC51 | 충족 | L `applyRequest`(중복 검사 없음), `targetStale` default false | T "AC51" 2건, T "AC46 AC54: targetStale … false" | 중복 · 0명 반영 |
| AC52 | 충족 | A `reviewChecks` 메모리, `onLocation` → `closeModalInternal` | T "AC52", E "AC52" | 새로 고침 뒤 상태 · audit · setHist · seq · 체크 초기값, 주소 변경 시 모달 닫힘 |
| AC53 | 충족 | A `focusAfterReview()`(ok면 back) | E "AC9 AC22 AC53 …", E "AC40 AC44 AC53 …", EV "B13 …" | 포커스 rv-back |
| AC54 | 충족 | L `targetStale` toggle_on · lp_revoke · settings · vault_change | T "AC54 EX25", TV "AC54", TC "AC54 Q34", TV2 불변식, E "AC48 EX25" | 이미 바뀜 범위, 빈 payload.g, 원래 값 비교, 저장 검사보다 먼저 |
| AC55 | 충족 | L `reviewGate` `short`, V `button(..., reason)`, `checksCard` `why` | T EX1 · EX2 · EX3 · EX4 · EX5 · EX8 테스트, TV 우선순위 · 불변식, EV EX1 · EX2 | 비활성 컨트롤 옆만 글자, 활성 옆 없음 |
| AC56 | 충족 | V `checksCard` `off && g.inReview` | T "AC5 AC56", TV "AC5 AC40 AC56", TV "AC5 AC18 AC56" | 처리된 요청 체크 상자 옆 글자 없음 |
| AC57 | 충족 | L `targetStale`(모든 키 같을 때만, vdep Active 조건, Deactivated만) | T "AC57", TV "AC57" 4건, TC "AC54 AC57 Q36", TC "AC57 Q36", EV2 | 일부만 같음 · vdep 비Active · 비Deactivated 볼트 반영 |
| AC58 | 충족 | L `approveRequest`가 `recalcGrades` 반환값을 버림, `snapGrades` 반영 직전 | TC "AC58" 2건, EC "AC58" | 토스트 하나, 알림 대상 실제 존재, 이전 값은 반영 직전 |
| AC59 | 충족 | L `detailTable` 대상 없음 → null, `targetStale` | TC "AC59", EV2 "AC59 AC46" | 세 값만, 승인 stale |
| AC60 | 충족 | V `requestCard`(3열일 때 마지막 칸만 `class="b"`, 2열 강조 없음) | TC "AC60" 2건 | 2열 일반, 3열 Requested만 굵게 |
| AC61 | 충족 | L `rejectRequest`(조건 재확인 → 사유 길이 순) | TC "AC61", TV2 "AC61" 2건, EC "AC61" | 모달 닫힘, stale 토스트, 사유 토스트 없음 |
| AC62 | 충족 | A `focusAfterReview(prefer)` | EC "AC62" 4건 | Approve 활성이면 Approve, 아니면 back, 반려 깨짐 시 back |

### 예시

| 항목 | 판정 | 검증 테스트 | 근거 |
|---|---|---|---|
| EX1 | 충족 | T "AC1 AC2 AC3 EX1", T "AC6 … EX1", EV "AC6 AC20 AC55 EX1" | 제목 · 요약 · 배지 · 비활성 · 배너 · 문구 3개 · "Own request" 5곳 |
| EX2 | 충족 | T "AC7 … EX2", EV "AC7 AC10 AC55 EX2" | |
| EX3 | 충족 | T "AC8 … EX3", TV "… EX3" | |
| EX4 | 충족 | T "AC8 AC55 EX4" | |
| EX5 | 충족 | T "AC9 AC10 AC55 EX5", TV "… EX5", E | |
| EX6 | 충족 | T "AC12 AC13 EX6" | |
| EX7 | 충족 | T "AC22 AC23 AC33 EX7", T "AC13 EX7", E "… EX5 EX7" | 반영 · 감사 · setHist · 토스트 · 다시 그린 표 · 포커스 |
| EX8 | 충족 | T "AC9 AC10 AC11 AC55 EX8" | |
| EX9 | 충족 | T "AC39 EX9", E "AC39 EX9" | |
| EX10 | 충족 | T "AC40 EX10", E "AC40 AC44 AC53 EX10 EX20" | |
| EX11 | 충족 | T "AC41 EX11", E "AC41", EV | |
| EX12 | 충족 | T "AC22 AC23 AC26 EX11 EX12", EV | |
| EX13 | 충족 | T "AC17 AC19 EX13", T "AC25 AC50 EX13" | |
| EX14 | 충족 | T "AC23 AC35 EX14" | |
| EX15 | 충족 | T "AC29 AC30 EX15", TV | |
| EX16 | 충족 | T "AC31 EX16" | |
| EX17 | 충족 | T "AC32 EX17" | |
| EX18 | 충족 | T "AC14 EX18", T "AC23 EX18" | |
| EX19 | 충족 | T "AC28 EX19" | |
| EX20 | 충족 | T "AC39 AC40 EX20", E "… EX20" | |
| EX21 | 충족 | T "AC45 EX21", E "AC45 EX21" | |
| EX22 | 충족 | T "AC46 EX22" | |
| EX23 | 충족 | T "AC27 EX23" | |
| EX24 | 충족 | T "AC36 EX24" | |
| EX25 | 충족 | T "AC54 EX25", E "AC48 EX25" | |

### 엣지 케이스 · 오류 처리(6절)

| 행 | 판정 | 근거(AC 대조 결과) |
|---|---|---|
| 사유 10자 미만 | 충족 | AC39 |
| 500자 초과 · 줄바꿈 | 충족 | AC38(maxlength e2e), AC40(줄바꿈 정리) |
| 본인 요청 | 충족 | AC6, AC10, AC20, AC55 |
| 승인 역할이 아닌 계정 | 충족 | AC7, AC10, AC20, AC55 |
| 이미 Approved · Rejected 요청 | 충족 | AC5, AC20, AC40, AC56 |
| 승인 시점 저장 검사 실패 | 충족 | AC24 |
| 외부 호출 실패 | 해당 없음 | 체인 · 백엔드 연동 없음 |
| 두 번 들어옴 | 충족 | AC47, AC48, AC49 |
| 요청 ID 없음 | 충족 | AC45 |
| payload 대상 없음 · 이미 바뀜 | 충족 | AC46, AC54 |
| fees · mins 일부 키만 같음 | 충족 | AC57 |
| vault_change 대상 Deactivated | 충족 | AC54 |
| vault_change 대상 Deactivated 아님 | 충족 | AC57 |
| vdep newDep true이지만 Active 아님 | 충족 | AC57 |
| 저장 검사 실패와 다른 조건 동시 | 충족 | AC48(T "AC54 AC48", T "AC48") |
| 체크 도중 다른 화면 다녀옴 | 충족 | AC21 |
| 새로 고침 · 재시작 | 충족 | AC52 |
| 모달 연 채 역할 변경 · 실행 시점 조건 깨짐 | 충족 | AC49 |
| 1단계 범위 밖 요청 | 해당 없음 | 5.1에서 다루지 않음 |
| 같은 대상 이미 있음, 마지막 활성 청산자 해제 | 충족 | AC51 |
| 빈 `payload.g` | 충족 | AC54(TC "AC54 Q34") |
| 상세 표 대상 없음 | 충족 | AC59 |
| 같은 addr · 게이트 청산자 여럿 | 충족 | AC37 |
| 반려 시 조건 깨짐 + 사유 짧음 | 충족 | AC61 |
| 조건 깨짐 · 저장 검사 실패 후 포커스 | 충족 | AC62 |
| Reason 칸 Enter | 충족 | AC38(EC "AC38 Q35") |
| ID 자릿수 초과 · 겹침 | 충족 | AC27, AC29, AC41 |

### 미결 질문 답변(Q1~Q36)

모든 답이 위 AC에 반영돼 있고 각 AC가 충족이다. 답별 확인: Q1 → AC45 · AC46 · AC47, Q2 · Q3 → AC50(카드 없음, mkt_register 재검증 없음, 저장 검사 막음 유지), Q4 → AC19 · EX1, Q5 → `auditTime`(today + 한 시간 미만 경과분, UTC "MM-DD HH:mm"), 게이트 since(AC29), `eGate` · `lGate`, `glv`, Q6 → AC27 · AC31(users 빈 목록), Q7 → AC36, Q8 → AC23, Q9 → AC13 · AC14, Q10 → AC22 · AC46 · AC48 · AC49, Q11 → AC38~AC40, Q12 → disabled 속성(4절 용어), AC53, Q13 → 5.1(구현은 limits · gate_remove를 다루지 않음), Q14 → AC51, Q15 → AC52, Q16 → AC14 · AC31 · AC32, Q17 · Q21 → AC27 · AC29 · AC41, Q18 · Q20 · Q22 → AC13 · AC14 · AC55, Q19 → AC48 · AC54, Q23 · Q24 → AC54 · AC57, Q25 → AC56, Q26 → 5.3, Q27 → AC58, Q28 → AC59, Q29 → AC60, Q30 → 4절 용어(마크업 고정 안 함), Q31 → AC61, Q32 → AC62, Q33 → AC37, Q34 → AC54, Q35 → AC38, Q36 → AC14 · AC54 · AC57. 판정: 모두 충족.

### 공통 기준

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | 전체 `npm test` 1156개, 전체 `npm run e2e` 529개 모두 통과(직접 실행) |
| B2 | 충족 | `npm run typecheck`(= lint) 통과 |
| B3 | 충족 | diff 확인. 기존 동작 변화는 "기존 코드 수정"의 Q `createRequest` 한 건이며 AC41이 정한 동작이다 |
| B10 | 충족 | EV "B10 B12"(1280px, 여러 유형) |
| B11 | 충족 | E "B11"(검토 화면, 반려 모달), EV "B11"(fees 긴 주소) |
| B12 | 충족 | EV "B10 B12", 각 E 테스트의 `errors` 빈 배열 검사 |
| B13 | 충족 | EV "B13 AC38 AC40 AC53", E "AC9 AC22 AC53"(키보드 체크 · 승인) |
| B14 | 충족 | EV "B14"(라이트 · 다크, 배너 · 옆 글자 · 배지 · 표 · 체크 항목 · 버튼 · 모달) |
| B20~B22 | 해당 없음 | API 없음 |

## 인터페이스 불일치

없음. 5.3의 `newReq(type, target, summary, payload)` → id(web/app.ts, 토스트 포함, 화면 다시 그리기는 부른 쪽)와 `newReq(state, type, target, summary, payload, nowMs?)` → id(web/lib/requests.ts, 토스트 없음)가 이름 · 형식대로 있다. 5.4 필드 `requests[].reason`(AC40), `vaults[].vg`(AC27), `gates[].initial`(AC29), `liqs[].gate`(AC36)가 이름대로 쓰인다. `setHist` · `enter` 행은 기존 필드만 쓴다. app의 `newReq`가 부르는 `renderPanel()`은 감사 기록 패널만 새로 그리며 본문 화면을 다시 그리지 않는다.

## 스펙 밖 변경

없음.

## 기존 코드 수정

| 파일 위치 | 내용 | 동작 변화 |
|---|---|---|
| web/lib/requests.ts `createRequest` (EARN-004가 만든 함수) | 같은 id가 `requests`에 이미 있으면 다음 빈 번호를 쓰고 `seq.req`를 실제로 쓴 번호 + 1로 둔다 | 있음. 같은 id가 이미 있을 때만 달라진다. 이 함수는 공통 문서 8장 `newReq`의 채번 부분(공통 요청 생성)이고 APR-002 R14 · AC41 · Q17 · Q21이 정한 동작이라 스펙 밖 변경으로 보지 않는다. EARN-004의 볼트 변경 요청(web/lib/vault.ts:187)도 같은 채번을 따르게 된다. 기존 EARN-004 테스트는 모두 통과한다 |
| e2e/fnd-001.test.ts AC16 등 화면 주소 테스트 | `/review/REQ-L-0012`의 기대 H1을 메뉴 이름에서 "Review · Lending Settings change"로 바꿈 | 테스트 기대값만 바뀜. 화면이 AC1을 구현하면서 생긴 정해진 변화다 |
| web/styles.css | `.btn.d`, `textarea`, `.card h2 .s` 등 새 규칙을 더함. 기존 규칙은 바꾸지 않음 | 없음. `textarea` · `.card h2 .s`는 전역 선택자지만 다른 화면에는 해당 요소가 없다(grep 확인) |

## 제외 항목 침범

없음. "Auto checks re-run now" 카드, 영향 미리보기, settings `limits` 표 · 반영, `gate_remove` 반영, 요청 생성 화면의 입력 · 검증, 요청 목록, `settingsCheck` 정의가 diff에 없다(`settingsCheck`는 web/lib/settings.ts의 것을 가져다 쓰기만 한다).

## 스펙 질문

없음.

## 사람 확인 요청

없음. 화면 항목(배치, 폭, 대비, 키보드)은 E2E로 확인됐다.

## 변이 분류 이의

없음. verify-report.md의 "다" 48건을 코드에서 확인했다. 각 변이가 결과를 바꾸는 입력은 5.1 입력 계약이 1단계에 들어오지 않는다고 정한 것(`limits` · `gate_remove`, RT에 없는 toggle_on · gate kind, 빈 문자열 gate, 형식 밖 볼트 id)이거나, 앞선 `targetStale` · `checksOf`가 막는 경로이거나, 호출처가 버리는 `recalcGrades` 반환값(AC58)이거나, 화면에 보이지 않는 속성 문자열이다. 예: `lib/review.ts:498` `'0.0'`은 평가액 0인 포지션에서만 쓰이는데 그 포지션은 반영 전후 모두 Liquidatable · Alert 2라 기록이 생기지 않는다. `lib/review.ts:177` 정규식 앵커는 RT의 "Auto checks pass" 항목 3개가 모두 그 글자로 시작해 결과가 같다.

## 검증 agent에게 요청할 사항

없음.

## 개발 agent에게 요청할 수정 사항

없음.
