판정: PASS
회차: 1
차수: 2

# BRW-002 정합 체크 리포트 (보강 차수 2)

대조 기준: specs/BRW-002/spec.md 전체(AC1~AC49, EX1~EX25, 6장 엣지 케이스, Q1~Q29 답변), specs/_baseline.md B1~B3, B10~B14(화면 변경). B20~B22는 API가 없는 변경이라 해당하지 않는다(금액 비교의 정수 계산은 AC43으로 따로 대조했다).
대조 대상: `git diff main...HEAD -- . ':(exclude)specs'` 17개 파일(web/app.ts, web/lib/borrow.ts, web/views/borrow.ts, test/brw-001.test.ts, e2e/brw-001.test.ts, test/brw-002*.test.ts 6개, e2e/brw-002*.test.ts 6개).
직접 실행: `npm test` 594개 통과 · 실패 0, `npm run typecheck` 통과, `npm run e2e`(빌드 포함) 384개 통과 · 실패 0.

구현 위치 약칭: L = web/lib/borrow.ts, V = web/views/borrow.ts, A = web/app.ts.
테스트 약칭: T = test/brw-002.test.ts, TC = test/brw-002-change.test.ts, TC2 = test/brw-002-change-2.test.ts, TV = test/brw-002-verify.test.ts, TVC = test/brw-002-verify-change.test.ts, TVC2 = test/brw-002-verify-change-2.test.ts, E = e2e/brw-002.test.ts, EC = e2e/brw-002-change.test.ts, EC2 = e2e/brw-002-change-2.test.ts, EV = e2e/brw-002-verify.test.ts, EVC = e2e/brw-002-verify-change.test.ts, EVC2 = e2e/brw-002-verify-change-2.test.ts.

## 대조표

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | L `maturityPositions`(Active, `dday ≤ 7`) | T "AC1 AC3 AC7 AC8 EX1", "EX4 EX5", TV 임의 입력 300개 | 예시 행 목록과 D-7 포함을 값으로 비교 |
| AC2 | 충족 | L `maturityPositions` | T "EX4 EX5"(11-25 없음), "EX21" | D-day 8 행 없음 |
| AC3 | 충족 | L `maturityPositions`(`status === 'Active'`) | T "AC3"(Repaid · Liquidated, 만기 전후), EX1 | 행 없음 확인 |
| AC4 | 충족 | L `maturityPositions`(`debt` 조건 없음) | T "AC4 AC13 AC15 AC39 EX15", EV "verify AC4 …" | debt 0 행이 있고 칸 전체 값 비교 |
| AC5 | 충족 | L `maturityPositions` | T "EX6"(D-0), "EX7"(D+1, 2020-01-01) | 경과 일수 무관 포함 |
| AC6 | 충족 | L `maturityPositions` 정렬 | T "AC6 EX8", "AC6 AC7"(5행) | 이른 만기가 위 |
| AC7 | 충족 | L 안정 정렬(Array.sort) | T "AC7", "AC6 AC7", EX1 | 같은 만기 배열 순서 |
| AC8 | 충족 | V `maturityHtml` 제목 | T "EX1", "AC8 6장" 2개 | 제목 숫자와 행 수 |
| AC9 | 충족 | V `MAT_COLUMNS` | T "AC9", E 첫 테스트 | 머리 8개 순서 문자열 비교 |
| AC10 | 충족 | V `maturityRowHtml` c-pos, c-inv | T "EX2"(링크 href · 글자), E | `id` 링크, "inv · name" |
| AC11 | 충족 | V c-mkt | T "EX2", E | "ACRED · 2026-11-20" |
| AC12 | 충족 | V c-dday `ddayLabel` | T "EX4~EX7", "EX21", TV "verify AC12 AC18" | D-n / D+n |
| AC13 | 충족 | V c-due `fmtDec(dec(debt),2)` | T "AC13"(반올림, 0.004→"0.00"), "EX15", TV 임의 debt | en-US 쉼표, 부호 없는 0.00 |
| AC14 | 충족 | V `noticeHtml` | T "EX2"(`badge ok` "D-7 · Sent") | 글자와 색조 |
| AC15 | 충족 | V `noticeHtml` | T "EX3", "EX15" (`badge bad`) | 글자와 색조 |
| AC16 | 충족 | V `noticeHtml` "—" | T "AC16 AC22" | "—" |
| AC17 | 충족 | V `gradeOfPosition`(기존) + `GRADE_TONE` | T "AC17" 색조 4종, "EX6", "EX7", "EX21", TV 임의 입력 정수 비교 | 배지 글자 · 색조, D-0 이하 Liquidatable |
| AC18 | 충족 | V c-dday `past ? ' t-bad b'` | T "EX4"(강조 없음), "EX6", "AC18", TV "verify AC12 AC18", EV "verify AC17 AC18 AC19 EX6"(계산된 색 = `--bad`, 굵기 ≥ 600) | 당일 포함, 1 이상 강조 없음 |
| AC19 | 충족 | V `<tr class="click hl-bad">` | T "EX3", "AC19", TV "verify AC19", EV(배경 = `--bad-bg`) | Failed 행만 강조 |
| AC20 | 충족 | V 링크 + `data-action="brw-open"`, A `BRW_ACTIONS.open` | E "AC20"(링크 클릭, 포커스+Enter, 칸 클릭, 동작 열 빈 곳 클릭 시 이동 없음) | 이동 주소 비교 |
| AC21 | 충족 | V c-act `data-action="noop"`, A `noop` 동작 | E "AC21 AC26 AC27 EX10"(클릭 · Enter 뒤 주소 그대로, 모달 열림) | 이동 없음 |
| AC22 | 충족 | L `canResend`(`!n` → false) | T "AC16 AC22", "AC39 AC22", EVC "verify AC46 AC22" | 버튼 없음 |
| AC23 | 충족 | L `canResend`(`/^Alert \d/`, `Number(n.t.slice(6))`), `alertLevel` | T "EX9", "AC23" 3개, "EX13", TC "EX22", "AC23", TVC "verify AC23" 2개, TV 임의 입력 | 단계 계산과 NaN · 소수 처리 |
| AC24 | 충족 | L `canResend`(`gradeOfPosition === 'Liquidatable'`) | T "AC24"(LLTV 경계, D-0), "EX9", TVC "verify AC24 AC25" | 현재 Grade 기준 |
| AC25 | 충족 | L `canResend` `return true` | T "AC25", TC "AC25", "EX22"("xAlert 1"), TVC | 버튼 있음 |
| AC26 | 충족 | A `reasonModal(MAT_TEXT.modalTitle, resendDesc(p), …)`(FND-001 부품) | T "AC26 AC27 EX10", E "AC21 AC26 AC27 EX10" | 제목, 배너, `REASONS` 6개 첫 값 선택, Memo 안내 글, Cancel · Apply now |
| AC27 | 충족 | V `resendDesc` | T "EX10", E, EC2 "EX25"(INV-0150) | 설명 문자열 비교 |
| AC28 | 충족 | L `applyResend`(`ok`, `at` 갱신, `t` 유지) | T "EX12", "EX18", E "AC28~AC33", TV "verify AC28 R9 5장"(다른 필드 · 포지션 불변) | 다시 그린 칸 Sent · 강조 없음. 요청 목록 · 발송 호출 코드 없음 |
| AC29 | 충족 | L `applyResend` `unshift` | T "EX12", "AC29"(없으면 생성), E | 4원소 배열 비교 |
| AC30 | 충족 | L `addAudit`(FND-001 state.ts) | T "EX12", "AC37", E "AC37 AC41", EV "verify AC30 6장" | 감사 기록 객체 전체 비교 |
| AC31 | 충족 | FND-001 `reasonText`(state.ts) → A 콜백 `reason` | T "AC31 AC44 EX11 EX17", E "AC28~AC33"(Other · Called customer) | 결합 문자열 |
| AC32 | 충족 | A 콜백 `toast(MAT_TEXT.done)`, `render()` | E "AC28~AC33", EV "verify 6장 AC32" | 모달 닫힘, 토스트, 다시 그린 칸 |
| AC33 | 충족 | L `applyResend`의 `auditTime(today, nowMs)` 한 번, `addAudit(…, nowMs)` 같은 값 | T "EX12"(세 곳 "11-17 08:23"), "EX18", E | 같은 문자열 |
| AC34 | 충족 | FND-001 모달 Cancel · ✕(콜백 미호출) | E "AC34 R10"(Cancel · ✕ 뒤 notice · posEvents · audit 그대로) | 상태 스냅숏 비교 |
| AC35 | 충족 | V `maturityHtml` | T "AC35 AC36"(버튼 목록 정확히 비교) | 상환 · 담보 · 차입 버튼 없음 |
| AC36 | 충족 | V `borrowHtml` Maturity 분기 | T "AC35 AC36", E 첫 테스트 | 카드 1개, 필터 · 요약 · Positions 표 없음 |
| AC37 | 충족 | 역할 검사 없음(A, L) | T "AC37"(ops · appr · co), E "AC37 AC41" | 세 역할 표시 · 실행 · 감사 이름 |
| AC38 | 충족 | V `oracleBadge`(BRW-001 기존) 호출 | T "EX14"(지연 · 정지 · 장외 · 장중 지연), TV "verify AC38", EV B14 | 배지 글자 · 색조 · 1개 |
| AC39 | 충족 | V `gr ? … : '—'`, L `canResend` debt 조건 | T "EX15", "AC39"(오라클 상태 있어도 배지 없음), TVC "verify AC39 …" | Grade "—", 배지 · 버튼 없음 |
| AC40 | 충족 | L `applyResend`(쓰기 전 전부 판정), A `toast(r.ok ? done : stale)` | T "EX16", "AC40" 3개, TV "verify AC40 AC45", TVC "verify AC40 …", E "EX16", EV "verify AC40" 2개 | 변경 없음 + 토스트 문구, 실행 시점 값 |
| AC41 | 충족 | 횟수 제한 없음 | T "AC41 6장", TV "verify 6장 AC41"(3회), E "AC37 AC41" | 기록 2건 |
| AC42 | 충족 | L `gradeOfPosition` · `alertLevel`이 저장 `price` 사용 | T "EX14"(정지 중 Liquidatable 계산) | 오라클 상태 무관 |
| AC43 | 충족 | L `alertLevel`(`mul`, `cmp` 정확 십진), 기존 `gradeOfPosition` | T "EX13", "EX19", "AC43"(평가액 소수 7자리), TV 경계 · 단조성 · 임의 입력 | 정수 비교, `max` 같으면 Safe |
| AC44 | 충족 | FND-001 `reasonText`(`trim`) 그대로, 별도 정리 함수 없음 | T "AC31 AC44 EX11 EX17"(가운데 공백 유지), T "AC26"(`rmemo`에 maxlength 없음), E | trim만 적용 |
| AC45 | 충족 | L `alertLevel`(평가액 0 → `debt×100 ≥ 0` → 2), 기존 Grade | T "AC45 EX20"(qty 0, price 0, 알림 3종), TV "부록 A/B" | 단계 2, Liquidatable |
| AC46 | 충족 | A `registerAction(BRW_ACTIONS.resend)`의 `find` + `canResend` 판정, 어긋나면 `render()` | EC "AC46 EX23" 3개, EVC "verify AC46 …" 5개, EC2 | 모달 · 토스트 없음, 다시 그림, 맞으면 모달 |
| AC47 | 충족 | V `resendButtonId`, FND-001 모달 opener 복귀 | TC "AC47", TVC "verify AC47", EC "AC47"(Cancel · ✕ · Esc), E "AC28~AC33", EVC "verify AC47 AC32" | id 값과 포커스 복귀 |
| AC48 | 충족 | A `focusAfterResendStale` | EC2 "AC46 AC48 EX24", "AC48 EX24", "AC48", EVC2 "verify AC48 ①②③" | ① 같은 id 버튼 ② Position 링크 ③ BODY 그대로 |
| AC49 | 충족 | A `positions.find`(목록 대상 판정 없음), L `applyResend` | TC2 "AC49 EX25", TVC2 3개(임의 400개 포함), EC2 "EX25", EVC2 "verify AC49" | 모달 열림 · 반영, 다시 그린 표에 행 없음 |

### 4.1 예시

| 항목 | 판정 | 검증 테스트 | 근거 |
|---|---|---|---|
| EX1 | 충족 | T "AC1 AC3 AC7 AC8 EX1", E 첫 테스트 | 행 목록이 정확히 [POS-0061, POS-0066]이라 나머지 포지션 없음 포함 |
| EX2 | 충족 | T "EX2", E | 칸 8개, 배지 색조, 강조 없음, 오라클 배지 없음 |
| EX3 | 충족 | T "EX3", E | 칸, `hl-bad` |
| EX4 | 충족 | T "EX4 EX5" | D-7, 강조 없음 |
| EX5 | 충족 | T "EX4 EX5" | 없음 |
| EX6 | 충족 | T "EX6", EV "verify … EX6" | D-0, 강조, Liquidatable |
| EX7 | 충족 | T "EX7" | D+1, 강조, Liquidatable |
| EX8 | 충족 | T "AC6 EX8" | 순서 |
| EX9 | 충족 | T "AC23 EX9" | 없음 / 있음 / 없음 |
| EX10 | 충족 | T "AC26 AC27 EX10", E | 설명 문자열 |
| EX11 | 충족 | T "AC31 AC44 EX11 EX17" | 두 문자열 |
| EX12 | 충족 | T "EX12" | 사건 이력 · 감사 기록 값 전체 |
| EX13 | 충족 | T "EX13" | 단계 2, 버튼, Caution |
| EX14 | 충족 | T "EX14" | 배지 3종, 저장 가격 계산 |
| EX15 | 충족 | T "EX15", EV | 칸 전체 |
| EX16 | 충족 | T "EX16", E "EX16" | 변경 없음, 모달 닫힘, 토스트 |
| EX17 | 충족 | T "EX17", E(앞뒤 공백 Memo) | "Other · Called customer" / "Other" |
| EX18 | 충족 | T "EX18", E | `notice`, 시각 일치, 다시 그린 칸, 버튼 있음 |
| EX19 | 충족 | T "AC43 EX19" | Safe / Normal |
| EX20 | 충족 | T "AC45 EX20" | Liquidatable, 단계 2, 버튼 |
| EX21 | 충족 | T "EX21" | D-7 / 없음 / D-0 강조 Liquidatable |
| EX22 | 충족 | TC "AC23 AC25 EX22" | 다섯 값의 버튼 유무 |
| EX23 | 충족 | EC "AC46 EX23" | 모달 · 토스트 없음, 버튼 없음 |
| EX24 | 충족 | EC2 "AC46 AC48 EX24", "AC48 EX24" | 링크 포커스 / 행 없음 · BODY |
| EX25 | 충족 | EC2 "AC46 AC49 EX25", TC2, EVC2 | 모달 설명, 반영, 제목 "· 0" |

### 6장 엣지 케이스

| 상황 | 판정 | 구현 위치 | 검증 테스트 |
|---|---|---|---|
| 대상 0개 | 충족 | V `table(MAT_COLUMNS, [])`(FND-001 기본 "No results") | T "AC8 6장"(colspan 8 "No results") |
| 대상이 많음 | 충족 | V 페이지 나눔 없음 | T "AC8 6장"(60행) |
| `notice` null | 충족 | V, L | T "AC16 AC22" |
| 같은 포지션 여러 번 재발송 | 충족 | L | TV "verify 6장 AC41"(3회, 버튼 계속 보임) |
| 그린 뒤 누르기 전 조건 사라짐 | 충족 | A | EC, EVC, EC2, EVC2 |
| `notice.t` 형식 이탈 | 충족 | L `canResend` | TC "EX22", TVC |
| [Apply now] 연달아 누름 | 충족 | FND-001 모달 닫힘 | EV "verify 6장 AC32"(기록 1건) |
| 목록 대상에서 빠졌지만 배열에 있음 | 충족 | A, L | TC2, TVC2, EC2, EVC2 |
| 모달 열린 사이 상환 · 조건 사라짐 | 충족 | L `applyResend` | T "AC40", E "EX16", EV |
| 두 운영자 차례로 재발송 | 충족 | L | T "AC41 6장", E |
| 권한 없는 역할 | 충족 | 역할 검사 없음 | T "AC37", E |
| 메일 발송 실패 | 충족 | L 즉시 `ok = true` | T "EX12", "EX18" |
| 오라클 지연 | 충족 | V `oracleBadge`, L 저장 가격 | T "EX14" |
| 주식 피드 장외 | 충족 | 같음 | T "EX14"(Market closed) |
| 오라클 일시 정지 | 충족 | 같음 | T "EX14"(정지 중 Liquidatable 계산) |
| LTV = 단계값, 부동소수 오차 | 충족 | L 정확 십진 비교 | T "EX13", "EX19", TV |
| 평가액 소수 6자리 초과 | 충족 | L `collateralValue`(자르지 않음) | T "AC43"(9.123457 × 1.5) |
| 평가액 0, `debt` > 0 | 충족 | L | T "EX20" |
| 만기일 당일 | 충족 | L `dday`, 기존 `matured` | T "EX6", EV |
| `today` 12:00 UTC 이후 | 충족 | 기존 `dday`(UTC 날짜 차) | T "EX21", TV "verify AC12 AC18"(23:59:59Z) |
| 일부만 성공 | 충족 | L 쓰기 전에 대상 · 조건을 모두 판정, 쓰기 단계에 실패 경로 없음 | T "AC40"(5가지 거절 시 전체 JSON 불변) |
| Memo 공백만 · 앞뒤 공백 | 충족 | FND-001 `reasonText` | T "EX17", E |
| Memo 줄바꿈 · 매우 긺 | 충족 | 따로 처리하지 않음(정리 함수 · `maxlength` 없음) | T "AC26"(`rmemo` 태그에 maxlength 없음). diff에 정리 함수 없음 |
| 새로 고침 뒤 재발송 기록 | 충족 | FND-001 메모리 상태(R21) | EV "verify AC30 6장"(메뉴 왕복 유지, 새로 고침 초기값) |
| 마켓 · 담보 · 가격 참조 없음 | 충족(범위 밖) | 입력 계약 밖. 예외만 던짐 | 해당 없음(스펙이 처리를 요구하지 않음) |
| `debt` 0 Active D-7 이내 | 충족 | V, L | T "EX15", EV |
| `debt` 음수 | 충족(범위 밖) | 입력 계약 밖 | 해당 없음 |
| Memo HTML 특수 문자 | 충족 | 저장은 그대로(L), 화면은 `esc()`(V `resendDesc` 배너는 FND-001 `reasonModalBody`의 esc, 감사 패널 web/views/shell.ts `auditListHtml` esc) | T "6장 Memo 특수 문자", "6장 특수 문자" |

### 미결 질문 답변

| 항목 | 판정 | 근거 |
|---|---|---|
| Q1, Q21, Q24 | 충족 | 형식 검증을 화면에 두지 않음. 계약 안의 값(debt 0, 평가액 0, 소수 6자리)은 위 AC4 · AC13 · AC43 · AC45로 확인 |
| Q2 | 충족 | AC4, AC39 |
| Q3, Q10 | 충족 | AC38, AC42 |
| Q4, Q8 | 충족 | AC28(요청 목록 · 발송 호출 없음) |
| Q5 | 충족 | AC33 |
| Q6 | 충족 | AC37 |
| Q7, Q14 | 충족 | AC40, AC41 |
| Q9 | 충족 | AC36(필터 없음) |
| Q11 | 충족 | AC9 |
| Q12, Q17, Q18 | 충족 | AC43 |
| Q13 | 충족 | AC10, AC20, AC21 |
| Q15, Q22, Q23 | 충족 | AC44 |
| Q16, Q19 | 충족 | AC5, AC17, AC18, EX21 |
| Q20 | 충족 | AC45 |
| Q25 | 충족 | AC46 |
| Q26 | 충족 | AC23, AC25, EX22 |
| Q27 | 충족 | AC47 |
| Q28 | 충족 | AC48 |
| Q29 | 충족 | AC49 |

### 공통 기준

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | `npm test` 594개, `npm run e2e` 384개 모두 통과(직접 실행) |
| B2 | 충족 | `npm run typecheck`(= lint) 통과(직접 실행) |
| B3 | 충족 | 기존 동작 변화는 Maturity 탭 본문("Not built yet." → 카드)뿐이며 R12가 요구한 것. BRW-001 All 뷰 테스트는 그대로 통과 |
| B10 | 충족 | EV "verify B10"(1280px, 표 영역 가로 스크롤 · 잘림 없음) |
| B11 | 충족 | E "B11", EV "verify B11"(400px, 모달 포함) |
| B12 | 충족 | 모든 BRW-002 E2E가 `errors`(콘솔 오류) 빈 배열 확인 |
| B13 | 충족 | EV "verify B13 …"(키보드만으로 재발송), E "AC20"·"AC21"(Enter), EC2 · EVC2(키보드 Enter 뒤 포커스), EVC2 "verify AC49 … B13" |
| B14 | 충족 | EV "verify B14 …" light · dark(강조 칸, Failed 행, 배지 4종, 마우스 올린 행, 모달, 토스트 대비 4.5 이상) |

## 인터페이스 불일치

없음. 5장 표의 필드를 같은 이름으로 읽고 쓴다: `notice`(`t` 유지, `ok` ← true, `at` ← 기록 시각), `posEvents[id]` 맨 앞 [시각, "Admin", "Notice resent", 사유], `audit`(FND-001 `addAudit`, action "Resend notice", target id). 새 데이터 필드는 없다. `BrwPosition.notice`, `BrwCollat.a2`는 예시 데이터에 이미 있는 필드를 lib 타입에 적은 것이다.

## 스펙 밖 변경

없음

## 기존 코드 수정

| 파일 위치 | 내용 | 동작 변화 |
|---|---|---|
| web/views/borrow.ts `borrowHtml` | `tab === 'Maturity'`이면 `maturityHtml`을 그리는 분기 추가 | 있음. Maturity 탭 본문이 "Not built yet."에서 카드로 바뀜. R12 · AC36이 요구한 변화라 스펙 밖 변경이 아니다 |
| web/views/borrow.ts `BRW_ACTIONS` | `resend: 'brw-resend'` 키 추가 | 없음(기존 키 그대로) |
| web/lib/borrow.ts `BrwPosition`, `BrwCollat` 인터페이스 | 선택 필드 `notice`, `a2` 추가 | 없음(타입만) |
| web/app.ts import 줄 | `applyResend`, `canResend`, `MAT_TEXT`, `resendButtonId`, `resendDesc` 가져오기 추가 | 없음 |
| test/brw-001.test.ts "AC2 AC44" | "Not built yet." 단언을 Liquidation 탭에만 적용 | 테스트 범위 축소. 위 Maturity 본문 변화(R12)에 맞춘 것 |
| e2e/brw-001.test.ts "AC2 AC44" | 같은 내용 | 같음 |

## 제외 항목 침범

없음. 화면 머리 · 탭 · All 뷰 · Liquidation 뷰 · Position Detail · 공통 부품 · 감사 기록 함수는 바꾸지 않았고(Liquidation은 여전히 "Not built yet."), 검색 필터 · 발송 실패 모의 · 발송 호출 · 요청 목록 · Memo 정리 함수 · `maxlength` · 상환 등 고객 지시 버튼이 없다.

## 스펙 질문

1. (AC47, AC49, AC40, 공통 기준 B13) [Apply now] 뒤 다시 그린 표에서 그 행(버튼)이 사라지면 포커스를 어디에 두는지 스펙이 정하지 않는다. 예: EX25처럼 모달을 연 뒤 MKT-1120 만기가 2026-11-25가 되어 확인하면 행이 사라지고 포커스가 `body`로 간다. AC40으로 거절되어 버튼이 사라질 때(EX16)도 같다. AC48처럼 버튼 → 그 행의 Position 링크 → 옮기지 않음 순서를 쓸 것인지 정해 달라. 판정에는 넣지 않았다.

## 사람 확인 요청

없음 (화면 표시 · 강조 · 대비 · 폭 · 키보드 항목을 모두 E2E가 브라우저에서 직접 확인한다)

## 변이 분류 이의

없음. verify-report.md의 "다" 13건을 코드에서 직접 확인했다.
- web/app.ts:717 `&&` → `||`: `btn`이 null이면 `view.contains(null)`이 false라 같고, `brw-resend-<id>` id는 V 190행(`#view` 안의 Maturity 표)에서만 만들어져 "버튼은 있는데 `#view` 밖" 입력이 없다.
- web/lib/borrow.ts:352 정렬 비교 4건: V8 정렬은 비교 결과가 음수인지만 본다. 원래 비교와 네 변이를 길이 1~3000, 만기 값 6종의 임의 배열 2만여 개로 돌려 순서가 모두 같음을 확인했다.
- web/lib/borrow.ts:364(4건), web/views/borrow.ts:181(2건): 입력 계약(5.1: 담보 · `a2` · 마켓이 있음) 안에서는 실행되지 않는다. 예시 데이터 담보 3개 모두 `a2`가 있다.
- web/views/borrow.ts:82: `resendDesc`는 A에서 `canResend`(notice 필수)가 참일 때만 불린다.
- web/views/borrow.ts:184: `GT`가 4개 Grade를 모두 가져 기본값이 쓰이지 않는다.

## 검증 agent에게 요청할 사항

없음

## 개발 agent에게 요청할 수정 사항

없음
