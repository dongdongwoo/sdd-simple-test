판정: PASS
회차: 1
차수: 0

# BRW-002 정합 체크 리포트

대조 기준: specs/BRW-002/spec.md (상태 승인), specs/_baseline.md
대조 범위: `git diff main...HEAD -- . ':(exclude)specs'` (web/app.ts, web/lib/borrow.ts, web/views/borrow.ts, test/brw-002.test.ts, test/brw-002-verify.test.ts, test/brw-001.test.ts, e2e/brw-002.test.ts, e2e/brw-002-verify.test.ts, e2e/brw-001.test.ts)

직접 실행한 명령: `npm test` 580개 통과(실패 0), `npm run typecheck` 통과, `npm run lint` 통과, `npm run e2e` 365개 통과(실패 0).
specs/BRW-002/manual-checks.md는 없다. 화면 확인 항목(B10~B14, 강조 스타일)은 모두 E2E 테스트가 브라우저에서 계산값으로 검사하므로 사람 확인이 필요한 항목이 남지 않았다.

## 대조표

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | web/lib/borrow.ts `maturityPositions` (status Active && dday ≤ 7) | test/brw-002.test.ts "AC1 AC3 AC7 AC8 EX1", "AC1 AC2 AC12 AC18 EX4 EX5"; e2e/brw-002.test.ts "AC1 AC8 AC9…" | D-7 포지션 행 존재를 행 id로 검사 |
| AC2 | 충족 | 같은 위치 | test "…EX4 EX5"(2026-11-25 → 행 없음), "…EX21" | D-day 8이면 rowIds가 빈 배열 |
| AC3 | 충족 | 같은 위치(status === 'Active') | test "AC3: Repaid, Liquidated…" (만기 전·후 두 경우) | 두 상태 모두 행 없음 |
| AC4 | 충족 | 같은 위치(debt 조건 없음) | test "AC4 AC13 AC15 AC39 EX15"; e2e/brw-002-verify.test.ts "verify AC4 AC13 AC39 EX15" | debt 0 행이 표에 있음 |
| AC5 | 충족 | 같은 위치(dday ≤ 7, 하한 없음) | test "…EX6"(D-0), "…EX7"(D+1, 2020-01-01) | 당일·경과·오래 지난 만기 모두 행 있음 |
| AC6 | 충족 | `maturityPositions` 정렬(만기일 문자열 비교) | test "AC6 EX8", "AC6 AC7: 만기일이 늦은 포지션이…"; test/brw-002-verify.test.ts 불변식 300개 | 이른 만기 행이 위 |
| AC7 | 충족 | 같은 위치(Array.prototype.sort 안정 정렬, 같으면 0) | test "AC7", "AC6 AC7…", "AC1 AC3 AC7 AC8 EX1" | 배열 순서 유지 |
| AC8 | 충족 | web/views/borrow.ts `maturityHtml` 제목 `MAT_TEXT.title · list.length` | test "AC1 AC3 AC7 AC8 EX1", "AC8 6장"(0개, 60개); e2e "AC1 AC8 AC9…" | 제목 글자와 본문 행 수 일치 |
| AC9 | 충족 | web/views/borrow.ts `MAT_COLUMNS` | test "AC9"; e2e "AC1 AC8 AC9…" | th 8개 순서·표기("Repayment Due", "Last Notice", 빈 칸) |
| AC10 | 충족 | `maturityRowHtml` c-pos `<a href="#/position/id">`, c-inv `inv · name` | test "AC10 AC11 … EX2", "AC20 AC21"; e2e "AC1 AC8 AC9…" | 링크 href와 글자, Investor 글자 |
| AC11 | 충족 | `maturityRowHtml` c-mkt `col · mat` | test "…EX2" | "ACRED · 2026-11-20" |
| AC12 | 충족 | web/lib/borrow.ts `ddayLabel` (기존 함수 재사용) | test "…EX6"(D-0), "…EX7"(D+1), "…EX4"(D-7), test/brw-002-verify.test.ts "verify AC12 AC18" | D-n / D+n |
| AC13 | 충족 | `maturityRowHtml` c-due `fmtDec(dec(debt), 2)` | test "AC13: … 반올림", "…EX2", "…EX3", "…EX15"; verify "verify AC13"(임의 입력과 en-US 비교) | 12,040.00 / 3,310.50 / 0.00 / 0.004 → 0.00 |
| AC14 | 충족 | `maturityRowHtml` noticeHtml | test "…EX2" (`badge ok">D-7 · Sent`) | 글자와 ok 색조 |
| AC15 | 충족 | 같은 위치 | test "…EX3" (`badge bad">D-7 · Failed`) | 글자와 bad 색조 |
| AC16 | 충족 | 같은 위치(`n ? … : '—'`) | test "AC16 AC22" | "—" |
| AC17 | 충족 | web/lib/borrow.ts `gradeOfPosition`(기존, matured = dday ≤ 0) + `GRADE_TONE` | test "AC17: Grade 배지 색조", "…EX6", "…EX7", "…EX21"; e2e verify "verify AC17 AC18 AC19 EX6" | 4개 색조, D-0·D+1 Liquidatable |
| AC18 | 충족 | `maturityRowHtml` c-dday `t-bad b` (dday ≤ 0) | test "…EX6", "…EX7", "AC18: D-day 값이 1 이상이면…", verify "verify AC12 AC18"; e2e verify "verify AC17 AC18 AC19 EX6"(계산된 색 = --bad, 굵기 ≥ 600) | 당일 강조, D-1 이상 강조 없음 |
| AC19 | 충족 | `maturityRowHtml` tr `hl-bad` (notice && !ok) | test "…EX3", "AC19: notice가 없거나 ok인 행", verify "verify AC19"; e2e verify(배경 = --bad-bg) | Failed 행만 강조 |
| AC20 | 충족 | tr `data-action="brw-open"` + a href; web/app.ts onClick(행 안 링크는 링크로 처리) | e2e "AC20"(링크 클릭, 링크 포커스+Enter, 행 칸 클릭 → #/position/id; 동작 열 빈 곳 → 이동 없음) | 세 경로 모두 해당 id로 이동 |
| AC21 | 충족 | c-act `data-action="noop"`, 버튼 `data-action="brw-resend"`; web/app.ts `registerAction(BRW_ACTIONS.resend…)` | e2e "AC21 AC26 AC27 EX10"(클릭, 포커스+Enter → hash 그대로, 모달 열림); e2e verify "verify B13…"(Tab으로 도달) | 이동 없이 모달만 |
| AC22 | 충족 | web/lib/borrow.ts `canResend` (`!n` → false) | test "AC16 AC22", "AC39 AC22" | 버튼 없음 |
| AC23 | 충족 | `alertLevel`(debt×100 ≥ 평가액×a2 → 2, ≥ a1 → 1), `canResend` "Alert n" 분기 | test "AC23 EX9", "AC23: 알림 단계는…", "AC23 AC43 EX13", "AC23: … BUIDL a2 46", verify "verify AC22 AC23 AC24 AC25 AC39 R7"(임의 입력) | 단계·버튼 유무 |
| AC24 | 충족 | `canResend` "Liquidatable" 분기 → `gradeOfPosition` | test "AC24"(LLTV 경계, 만기 당일), "AC23 EX9"; e2e verify "verify AC40 AC24" | Grade Liquidatable일 때만 |
| AC25 | 충족 | `canResend` 그 밖 → true | test "AC25", "…EX2", "…EX3" | D-7, D-1 버튼 있음 |
| AC26 | 충족 | web/app.ts `reasonModal(MAT_TEXT.modalTitle, resendDesc(p), …)`(FND-001 부품) | test "AC26 AC27 EX10"; e2e "AC21 AC26 AC27 EX10"(#modal-title, REASONS 6개, 첫 값 선택, placeholder, Cancel·Apply now) | 모달 구성 일치 |
| AC27 | 충족 | web/views/borrow.ts `resendDesc` | test "AC26 AC27 EX10"; e2e 같은 테스트(INV-0201, INV-0150) | 설명 글자 일치 |
| AC28 | 충족 | `applyResend`(notice.ok = true, at = 기록 시각, t 유지) + app.ts render | test "AC28 AC29 AC30 AC32 AC33 EX12", "…EX18", verify "verify AC28 R9 5장"(다른 필드·포지션 불변); e2e "AC28~AC33…"(다시 그린 행 Sent, class "click") | 별도 요청 목록·발송 호출 없음(diff에 없음, 다른 데이터 키 불변 검사) |
| AC29 | 충족 | `applyResend` `list.unshift([at,'Admin','Notice resent',reason])`, 없으면 새로 만듦 | test "…EX12", "AC29: posEvents[id]가 없으면…"; e2e "AC28~AC33…" | 맨 앞 1건 |
| AC30 | 충족 | `applyResend` → web/lib/state.ts `addAudit`(FND-001) | test "…EX12", "AC37"; e2e "AC28~AC33…", "AC37 AC41"; e2e verify "verify AC30 6장"(패널 표시) | who/role/action/target/reason |
| AC31 | 충족 | FND-001 `applyReason` → `reasonText(code, memo)` 결과를 그대로 기록 | test "AC31 AC44 EX11 EX17"; e2e "AC28~AC33…"("Other · Called customer"), e2e verify "verify B13…"("Oracle issue · Late feed") | 사유 문자열 |
| AC32 | 충족 | web/app.ts onApply: `toast(MAT_TEXT.done)`, `render()`; `applyReason`이 모달 닫음 | e2e "AC28~AC33…"(모달 0개, 토스트, 다시 그린 칸) | 닫힘·토스트·재렌더 |
| AC33 | 충족 | app.ts가 `Date.now()`를 한 번 구해 `applyResend(…, nowMs)`에 넘기고, `auditTime(today, nowMs)`와 `addAudit(…, nowMs)`가 같은 값을 만든다 | test "…EX12"(세 곳 모두 "11-17 08:23"), "…EX18"; e2e "AC28~AC33…"(세 곳 같은 문자열, "11-17 08:mm") | 같은 시각 |
| AC34 | 충족 | FND-001 모달 Cancel/✕ → `closeModalInternal`(onApply 호출 없음) | e2e "AC34 R10"(Cancel, ✕ 각각 뒤 notice·posEvents·audit 동일) | 아무것도 바뀌지 않음 |
| AC35 | 충족 | `maturityHtml`/`maturityRowHtml`에 Resend 외 버튼 없음 | test "AC35 AC36"(페이지 버튼 = Export CSV, 탭 3개, Resend notice ×2) | 상환·담보 추가·추가 차입 없음 |
| AC36 | 충족 | `borrowHtml` `if (tab === 'Maturity') return head + maturityHtml(o.data)` | test "AC35 AC36"(탭 뒤 section 1개, data-filters·stat·"Positions ·" 없음); e2e "AC1 AC8 AC9…" | 카드 하나만 |
| AC37 | 충족 | 역할 검사 없음(app.ts resend 동작, `canResend`) | test "AC37"(ops·appr·co 표시·실행·감사 이름); e2e "AC37 AC41" | 세 역할 허용 |
| AC38 | 충족 | `maturityRowHtml` `gr ? oracleBadge(m.col, data) : null` (BRW-001과 같은 `oracleBadge`) | test "AC38 AC42 EX14", verify "verify AC38"(정지+지연 → paused 하나, 장중 지연) | 4가지 경우 |
| AC39 | 충족 | `gradeOfPosition` debt ≤ 0 → null → "—", 배지 없음; `canResend` debt > 0 조건 | test "…EX15", "AC39: debt 0 행은 오라클 상태가 있어도…", "AC39 AC22"; e2e verify "verify AC4 AC13 AC39 EX15" | Grade "—", 배지·버튼 없음, 다른 칸 표시 |
| AC40 | 충족 | `applyResend` 첫 줄에서 대상 존재·`canResend` 재판정 후 변경 없이 `{ok:false}`; app.ts 토스트 `MAT_TEXT.stale` | test "AC40 EX16", "AC40: 대상 없음, Repaid, …", "AC40: 실행 시점 값", verify "verify AC40 AC45"; e2e "AC40 EX16", verify "verify AC40"(대상 삭제), "verify AC40 AC24" | 아무것도 바뀌지 않고 모달 닫힘·토스트 |
| AC41 | 충족 | 횟수 제한 없음 | test "AC41 6장", verify "verify 6장 AC41"(3회); e2e "AC37 AC41" | 2건(3건) 누적 |
| AC42 | 충족 | `gradeOfPosition`, `alertLevel`이 오라클 상태를 읽지 않고 `data.price`만 씀(코드 확인) | test "AC38 AC42 EX14"(정지 중 저장 가격으로 Liquidatable) | 저장 가격으로 계산 |
| AC43 | 충족 | `gradeOfPosition`(max는 `> 0`, a1·LLTV는 `>= 0`), `alertLevel`(a1·a2 `>= 0`), Dec 정확 곱셈 | test "AC23 AC43 EX13", "AC43 EX19", "AC43: 평가액이 소수 6자리를 넘어도…"; verify "verify AC17 AC23 AC43 AC45 AC39"(BigInt 기준과 비교), "verify AC17 AC43" 두 개 | 경계 방향과 정확 비교 |
| AC44 | 충족 | FND-001 `reasonText`(trim) 그대로; `reasonModalBody`의 `rmemo`에 maxlength 없음, BRW-002에 정리 함수 없음 | test "AC31 AC44 EX11 EX17", "AC26 AC27 EX10"(rmemo 태그 정확 일치); e2e "AC28~AC33 … EX17" | 앞뒤 공백 제거, 가운데 공백 유지 |
| AC45 | 충족 | `gradeOfPosition`(평가액 0이면 debt×100 ≥ 0 → Liquidatable), `alertLevel`(≥ 0 → 2) | test "AC45 EX20"(qty 0, price 0), verify "verify AC23 AC45 부록 A", "verify AC17 AC45 부록 B" | Liquidatable, 단계 2, 버튼 있음 |

### 4.1 예시

| 항목 | 판정 | 검증 테스트 | 근거 |
|---|---|---|---|
| EX1 | 충족 | test "AC1 AC3 AC7 AC8 EX1"; e2e "AC1 AC8 AC9…" | 행 POS-0061, POS-0066 순서, 제목 "· 2" |
| EX2 | 충족 | test "AC10 … EX2"; e2e 같은 흐름 | 8칸 글자, Sent ok, Caution warn, 배지 없음, 강조 없음 |
| EX3 | 충족 | test "… EX3"; e2e 같은 흐름 | Failed bad, hl-bad |
| EX4 | 충족 | test "… EX4 EX5" | D-7, 강조 없음 |
| EX5 | 충족 | 같은 테스트 | 행 없음 |
| EX6 | 충족 | test "… EX6"; e2e verify "verify AC17 AC18 AC19 EX6" | D-0, 강조, Liquidatable |
| EX7 | 충족 | test "… EX7" | D+1, 강조, Liquidatable |
| EX8 | 충족 | test "AC6 EX8" | 2026-11-12 행이 위 |
| EX9 | 충족 | test "AC23 EX9" | 없음 / 있음 / 없음 |
| EX10 | 충족 | test "AC26 AC27 EX10"; e2e 같은 이름 | 설명 글자 |
| EX11 | 충족 | test "AC31 AC44 EX11 EX17" | 두 사유 문자열 |
| EX12 | 충족 | test "AC28 … EX12" | posEvents·audit 첫 건, 토스트 문구 상수 |
| EX13 | 충족 | test "AC23 AC43 EX13" | 단계 2, 버튼, Caution |
| EX14 | 충족 | test "AC38 AC42 EX14" | Price delayed / Price paused / Market closed |
| EX15 | 충족 | test "… EX15"; e2e verify "… EX15" | 8칸 글자 일치 |
| EX16 | 충족 | test "AC40 EX16"; e2e "AC40 EX16" | 기록 불변, 모달 닫힘, 토스트 |
| EX17 | 충족 | test "AC31 AC44 EX11 EX17"; e2e "AC28~AC33 … EX17" | "Other · Called customer" / "Other" |
| EX18 | 충족 | test "AC25 AC28 AC33 EX18"; e2e "AC28~AC33 … EX18" | notice, 시각 일치, Sent, 강조 없음, 버튼 있음 |
| EX19 | 충족 | test "AC43 EX19" | Safe / Normal |
| EX20 | 충족 | test "AC45 EX20" | Liquidatable, 단계 2, 버튼 있음 |
| EX21 | 충족 | test "… EX21" | D-7 포함 / 제외 / D-0 강조 Liquidatable |

### 6장 엣지 케이스

| 상황 | 판정 | 구현 위치 · 검증 테스트 | 근거 |
|---|---|---|---|
| 대상 0개 | 충족 | `table(...)` 기본 빈 문구; test "AC8 6장: 대상 0개면…" | 제목 "· 0", `<td colspan="8" class="empty">No results` |
| 대상이 많음 | 충족 | test "AC8 6장: 대상이 많으면…" | 60행 모두, 제목 60 |
| notice null | 충족 | test "AC16 AC22" | "—", 버튼 없음 |
| 같은 포지션 여러 번 재발송 | 충족 | test "AC41 6장", verify "verify 6장 AC41" | 매번 1건씩, 버튼 유지 |
| 한 모달에서 Apply now 연달아 | 충족 | FND-001 `applyReason`(applied 플래그); e2e verify "verify 6장 AC32"(dblclick → 1건) | 기록 1건 |
| 모달 연 사이 상환·조건 소멸 | 충족 | AC40과 같음 | 위 AC40 |
| 두 운영자 차례로 재발송 | 충족 | AC41과 같음 | 2건 |
| 권한 없는 역할 | 충족 | AC37과 같음 | 막는 역할 없음 |
| 메일 발송 실패 | 충족 | `applyResend` 즉시 ok = true; AC28 테스트 | 실패 모의 없음 |
| 오라클 지연 | 충족 | test "AC38 AC42 EX14" | Price delayed, 저장 가격 |
| 주식 피드 장외 | 충족 | 같은 테스트 | Market closed |
| 오라클 일시 정지 | 충족 | 같은 테스트 | Price paused, 저장 가격으로 Liquidatable |
| LTV가 단계값과 같음(부동소수) | 충족 | test "AC23 AC43 EX13", "AC43 EX19" | 정수 비교 |
| 평가액 소수 6자리 초과 | 충족 | test "AC43: 평가액이 소수 6자리를 넘어도…" | 정확 비교 |
| 평가액 0, debt > 0 | 충족 | test "AC45 EX20" | Liquidatable, 단계 2 |
| 만기일 당일 | 충족 | test "… EX6" | D-0 Liquidatable 강조 |
| today 12:00 UTC 이후 | 충족 | test "… EX21" | UTC 날짜 차 |
| 일부만 성공 | 충족 | `applyResend`가 모든 판정 뒤에 쓰기 시작; test "AC40: 대상 없음 …"(전체 데이터 JSON 불변) | 전부 아니면 무 |
| Memo 공백 | 충족 | test "AC31 AC44 EX11 EX17" | trim, 비면 코드만 |
| Memo 줄바꿈 · 매우 긺 | 충족 | 정리 함수·자르기·maxlength 없음(코드 확인, test "AC26 AC27 EX10"의 rmemo 태그 정확 일치) | 따로 처리하지 않음 |
| 새로 고침 뒤 기록 | 충족 | FND-001 방식 그대로(변경 없음); e2e verify "verify AC30 6장"(메뉴 이동 뒤 유지, 새로 고침 뒤 초기값) | FND-001 동작 그대로 |
| 마켓 · 담보 · 가격 참조 없음 | 충족 | 입력 계약 밖, 처리 의무 없음 | 해당 없음 |
| debt 0 Active D-7 이내 | 충족 | AC4·AC39와 같음 | 0.00, —, 버튼 없음 |
| debt 음수 | 충족 | 입력 계약 밖, 처리 의무 없음 | 해당 없음 |
| Memo HTML 특수 문자 | 충족 | test "6장 Memo 특수 문자"(저장 그대로), "6장 특수 문자"(설명 배너 esc) | 저장 원문, 출력 esc |

### 공통 기준(specs/_baseline.md)

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | `npm test` 580/580, `npm run e2e` 365/365 직접 실행 |
| B2 | 충족 | `npm run lint`, `npm run typecheck` 통과 |
| B3 | 충족 | 기존 동작 변경은 Maturity 탭 본문("Not built yet." → 카드)뿐이며 R12가 요구한 변경이다. All·Liquidation 탭 분기 그대로 |
| B10 | 충족 | e2e verify "verify B10"(1280px 표 영역·문서 넘침 없음, 칸 잘림 없음) |
| B11 | 충족 | e2e "B11", e2e verify "verify B11"(모달 열린 상태 포함) |
| B12 | 충족 | 모든 BRW-002 E2E가 `errors`가 빈 배열인지 검사 |
| B13 | 충족 | e2e verify "verify B13…"(Tab, Enter, 화살표만으로 재발송), e2e "AC20"(링크 포커스 + Enter) |
| B14 | 충족 | e2e verify "verify B14 …" light·dark 두 테스트(강조 칸, Failed 행, 배지 4종, hover, 모달, 토스트 4.5:1) |
| B20, B21 | 해당 없음 | API 변경 없음 |
| B22 | 충족 | 금액 계산은 `dec`/`mul`/`cmp`(BigInt 기반 Dec) 사용, 부동소수 비교 없음. AC43 테스트 |

### 미결 질문 답변

| 항목 | 판정 | 근거 |
|---|---|---|
| Q1 | 충족 | 형식 이탈 처리 없음(예외만 던짐), 5.1 범위 |
| Q2 | 충족 | AC4, AC39 |
| Q3 | 충족 | AC38 |
| Q4 | 충족 | AC28 |
| Q5 | 충족 | AC33 |
| Q6 | 충족 | AC37 |
| Q7 | 충족 | AC40, AC41 |
| Q8 | 충족 | AC28(요청 목록·발송 호출 없음, notice.t 유지) |
| Q9 | 충족 | AC36(필터 없음) |
| Q10 | 충족 | AC42 |
| Q11 | 충족 | AC9 |
| Q12 | 충족 | AC43 |
| Q13 | 충족 | AC10, AC20, AC21 |
| Q14 | 충족 | AC40, 6장 "일부만 성공" |
| Q15 | 충족 | AC31, AC44(Q22로 철회된 부분 제외) |
| Q16 | 충족 | EX21 |
| Q17 | 충족 | AC43 소수 6자리 초과 테스트 |
| Q18 | 충족 | EX19 |
| Q19 | 충족 | EX6, EX21 |
| Q20 | 충족 | AC45 |
| Q21 | 충족 | AC13(0.004 → "0.00"), EX15 |
| Q22 | 충족 | AC44(공통 부품 그대로, maxlength 없음) |
| Q23 | 충족 | 정리 함수 없음 |
| Q24 | 충족 | 5.1 계약 안 값을 정확 계산(AC43 테스트) |

## 인터페이스 불일치

없음. `notice` 쓰기는 `ok`, `at`만 바꾸고 `t`는 유지한다. `posEvents[id]` 맨 앞에 `[시각, "Admin", "Notice resent", 사유]`, 감사 기록은 FND-001 `addAudit`로 action "Resend notice", target 포지션 id를 쓴다. 새 데이터 필드는 없다(타입 `BrwPosition.notice`, `BrwCollat.a2`는 예시 데이터에 이미 있는 필드를 타입에 적은 것).

## 스펙 밖 변경

없음.

## 기존 코드 수정

| 파일 위치 | 내용 | 동작 변화 |
|---|---|---|
| web/views/borrow.ts `borrowHtml` | Maturity 탭이면 `maturityHtml`을 그리는 분기 추가 | 있음. Maturity 탭 본문이 "Not built yet."에서 카드로 바뀜. R12가 요구한 변경 |
| web/lib/borrow.ts `BrwPosition`, `BrwCollat` 인터페이스 | 선택 필드 `notice`, `a2` 추가 | 없음(타입만) |
| web/views/borrow.ts `BRW_ACTIONS` | `resend: 'brw-resend'` 추가 | 없음(기존 키 그대로) |
| test/brw-001.test.ts "AC2 AC44" | "Not built yet." 검사를 Liquidation 탭으로 한정 | 기존 테스트가 BRW-001 시점의 Maturity 빈 본문을 검사하던 부분. R12로 기대가 바뀌어 수정 |
| e2e/brw-001.test.ts "AC2 AC44" | 같은 수정 | 같음 |

## 제외 항목 침범

없음. 화면 머리·탭·Export CSV, All 뷰, Liquidation 뷰("Not built yet." 유지), Position Detail, FND-001 공통 부품(모달·감사 기록 함수·상태 유지), 검색 필터, 고객 지시 버튼 모두 손대지 않았다.

## 스펙 질문

1. [Resend notice]를 누르는 순간(모달을 열기 전) 대상이 없거나 표시 조건이 맞지 않으면, 구현(web/app.ts resend 동작)은 모달을 열지 않고 토스트 없이 화면만 다시 그린다. 스펙은 모달을 연 뒤의 재판정(AC40)만 정한다. 누르는 순간의 처리와 안내(예: AC40과 같은 토스트)를 정할 것인가?
2. `notice.t`가 "Alert 2x", "Alert 1 ", "xAlert 1"처럼 "Alert n"에 딱 맞지 않는 값일 때. 구현은 `/^Alert \d/`로 판정해 "Alert 2x"는 버튼 없음, "xAlert 1"은 AC25대로 버튼 있음이다. 5.1에 `notice.t`의 값 범위("D-n", "Alert n", "Liquidatable")가 없다. 앞단 보장에 넣을 것인가, AC23·AC25의 판정 규칙을 더 정할 것인가?
3. 정렬 비교 함수 일부 변이(web/lib/borrow.ts:352 `a.mat > b.mat ? 1 : 0`)는 V8의 정렬이 비교 결과의 음수 여부만 보기 때문에 결과가 같다. 직접 무작위 입력 3000개로 확인했다. 판정에는 영향 없음.

## 사람 확인 요청

없음.

## 변이 분류 이의

없음. verify-report.md의 "다" 12건을 코드에서 확인했다.
- web/lib/borrow.ts:352 비교 함수 변이 4건: V8 TimSort는 비교 결과가 0보다 작은지만 보므로 순서가 같다. 같은 만기·다른 만기를 섞은 무작위 배열(길이 1~80) 3000개에서 원래 비교 함수와 `-1/0`, `-1/1` 비교 함수의 결과가 모두 같았다.
- web/lib/borrow.ts:364 4건, web/views/borrow.ts:181 2건: 5.1 입력 계약(담보·`a2`·마켓 존재) 안에서는 실행되지 않는 분기다.
- web/views/borrow.ts:82: `resendDesc`는 web/app.ts에서 `canResend`(notice 있음)가 참일 때만 불린다.
- web/views/borrow.ts:184 `?? 'neu'`: `gradeOfPosition`의 4개 결과가 모두 `GT`에 있다.

## 검증 agent에게 요청할 사항

없음.

## 개발 agent에게 요청할 수정 사항

없음.
