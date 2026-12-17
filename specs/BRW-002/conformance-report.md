판정: PASS
회차: 1
차수: 1

# BRW-002 정합 체크 리포트 (보강 차수 1)

대조 기준: specs/BRW-002/spec.md 전체(AC1~AC47, EX1~EX23, 6장 엣지 케이스, Q1~Q27 답변), specs/_baseline.md B1~B3, B10~B14(화면 변경). B20~B22는 API가 없는 변경이라 해당하지 않는다(금액 비교의 정수 계산은 AC43으로 따로 대조했다).
대조 대상: `git diff main...HEAD -- . ':(exclude)specs'` 13개 파일(web/app.ts, web/lib/borrow.ts, web/views/borrow.ts, test/brw-001.test.ts, e2e/brw-001.test.ts, test/brw-002*.test.ts 4개, e2e/brw-002*.test.ts 4개).

직접 실행한 명령: `npm test` 590개 통과 · 실패 0, `npm run typecheck` 통과, `npm run e2e`(빌드 포함) 375개 통과 · 실패 0.
manual-checks.md는 없다. 화면 표시 항목(강조 색 · 굵기, 대비, 폭)은 E2E가 브라우저 계산 스타일로 검사하므로 그것을 근거로 했다.

## 대조표

구현 위치 약칭: L = web/lib/borrow.ts, V = web/views/borrow.ts, A = web/app.ts. 테스트 약칭: U = test/brw-002.test.ts, UC = test/brw-002-change.test.ts, UV = test/brw-002-verify.test.ts, UVC = test/brw-002-verify-change.test.ts, E = e2e/brw-002.test.ts, EC = e2e/brw-002-change.test.ts, EV = e2e/brw-002-verify.test.ts, EVC = e2e/brw-002-verify-change.test.ts.

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | L `maturityPositions` (status Active, `dday(...) <= 7`) | U "AC1 AC3 AC7 AC8 EX1", "EX4 EX5"; UV 임의 입력 300개 불변식 | D-7 행 포함을 직접 단언 |
| AC2 | 충족 | L `maturityPositions` | U "EX4 EX5"(11-25 → 행 없음), "EX21" | D-day 8 제외 단언 |
| AC3 | 충족 | L `maturityPositions` (`status === 'Active'`) | U "AC3"(Repaid · Liquidated, 만기 전후) | 두 상태 모두 행 없음 |
| AC4 | 충족 | L `maturityPositions` (debt 조건 없음) | U "AC4 AC13 AC15 AC39 EX15", EV "AC4 AC13 AC39 EX15" | debt 0 행이 표에 있음 |
| AC5 | 충족 | L `maturityPositions` (`<= 7`이라 음수 · 0 포함) | U "EX6"(D-0), "EX7"(D+1, 2020-01-01 만기) | 경과 일수와 무관하게 포함 |
| AC6 | 충족 | L `maturityPositions` 정렬(`mat` 문자열 비교) | U "AC6 EX8", "AC6 AC7"; UV 불변식 | 이른 만기가 위 |
| AC7 | 충족 | L 안정 정렬(Array.prototype.sort) | U "AC7", "AC6 AC7"; EX1 | 같은 만기는 배열 순서 |
| AC8 | 충족 | V `maturityHtml` 제목 `${MAT_TEXT.title} · ${list.length}` | U "EX1", "AC8 6장" 2개; E 첫 테스트 | 제목 문자열과 행 수 단언 |
| AC9 | 충족 | V `MAT_COLUMNS` | U "AC9"; E 첫 테스트(thead) | 8개 열 순서 · 표기 일치 |
| AC10 | 충족 | V `maturityRowHtml` c-pos 링크, c-inv | U "EX2"(링크 href, 칸 글자); E "AC20" | `id` 링크와 "inv · name" |
| AC11 | 충족 | V c-mkt `${m.col} · ${m.mat}` | U "EX2", "EX15" | "ACRED · 2026-11-20" |
| AC12 | 충족 | L `ddayLabel`(기존), V c-dday | U EX4 · EX6 · EX7 · EX21 | "D-7", "D-0", "D+1" |
| AC13 | 충족 | V c-due `fmtDec(dec(p.debt), 2)` | U "AC13"(반올림 · 0.004 → "0.00"), EX2 · EX3 · EX15; UV "AC13" 임의 입력 | en-US 둘째 자리, 0은 "0.00" |
| AC14 | 충족 | V `noticeHtml` (ok → "· Sent", ok 색조) | U "EX2"(`badge ok`) | 배지 글자와 색조 |
| AC15 | 충족 | V `noticeHtml` (Failed, bad) | U "EX3"(`badge bad`), "EX15" | 배지 글자와 색조 |
| AC16 | 충족 | V `noticeHtml` "—" | U "AC16 AC22" | null이면 "—" |
| AC17 | 충족 | L `gradeOfPosition`(기존, `matured` 포함), V `GRADE_TONE = GT` | U "AC17" 4색조, EX6 · EX7 · EX21; UV 정수 비교 불변식 | Grade 글자 · 색조, D-0 Liquidatable |
| AC18 | 충족 | V c-dday `past = dday <= 0` → `t-bad b` | U EX4 · EX6 · EX7 · "AC18"; UV "AC12 AC18"; EV "AC17 AC18 AC19 EX6"(계산 색 = `--bad`, 굵기 ≥ 600) | D-0 · 경과만 강조, D-1 이상 없음 |
| AC19 | 충족 | V `<tr class="click hl-bad">` (`!n.ok`) | U "EX3", "AC19"; UV "AC19"; EV 배경 = `--bad-bg` | Failed 행만 강조 |
| AC20 | 충족 | V tr `data-action=brw-open`, 링크; A `BRW_ACTIONS.open`(기존) | E "AC20"(링크 클릭, Tab+Enter, 행 클릭, 동작 열 빈 곳은 이동 없음) | 주소가 `#/position/<id>`로 바뀜 |
| AC21 | 충족 | V 동작 칸 `data-action="noop"`, 버튼 `brw-resend` | E "AC21 AC26 AC27 EX10"(클릭 · Enter 뒤 주소 그대로, 모달 열림) | 이동 없이 모달만 |
| AC22 | 충족 | L `canResend` (`!n` → false) | U "AC16 AC22", "AC39 AC22"; EVC "AC46 AC22" | 버튼 없음 |
| AC23 | 충족 | L `alertLevel`, `canResend` (`/^Alert \d/`, `Number(n.t.slice(6))`) | U "AC23" 3개, "EX9", "EX13"; UC "AC23 AC25 EX22", "AC23"; UVC "verify AC23", "AC23 AC45"; UV 불변식 | 단계 판정, `Number()` 해석, NaN 버튼 없음 |
| AC24 | 충족 | L `canResend` (Liquidatable → Grade 비교) | U "AC24", "EX9"; UVC "AC24 AC25"; EV "AC40 AC24" | Grade Liquidatable일 때만 |
| AC25 | 충족 | L `canResend` `return true` | U "AC25"; UC "AC25"(xAlert 1 · Alert x · alert 1); UVC | 그 밖 알림은 버튼 있음 |
| AC26 | 충족 | A `reasonModal(MAT_TEXT.modalTitle, ...)`(FND-001 부품) | U "AC26 AC27 EX10"(본문 HTML); E "AC21 AC26 AC27 EX10"(제목, Reason code 6개 · 첫 값, Memo 안내 글, Cancel · Apply now) | 모달 구성 일치 |
| AC27 | 충족 | V `resendDesc` | U "EX10", "6장 특수 문자"; E 배너 글자 | "Resend the last notice (D-7) to INV-0201." |
| AC28 | 충족 | L `applyResend` (`ok = true`, `at`, `t` 유지, 요청 목록 · 호출 없음) | U "EX12", "EX18"; UV "AC28 R9 5장"(다른 필드 불변); E "AC28~AC33" | notice 갱신과 다시 그린 행 Sent · 강조 없음 |
| AC29 | 충족 | L `applyResend` `list.unshift([...])`, 없으면 생성 | U "EX12", "AC29"; E "AC28~AC33" | 맨 앞 한 건, 새 배열 생성 |
| AC30 | 충족 | L `applyResend` → state.ts `addAudit`(FND-001) | U "EX12", "AC37"; E "AC28~AC33", "AC37 AC41"; EV "AC30 6장" | action · target · reason · who · role 일치 |
| AC31 | 충족 | A `applyReason` → state.ts `reasonText`(FND-001) | U "AC31 AC44 EX11 EX17"; E "AC28~AC33"(Other · Called customer); EV 키보드 흐름 | 사유 문자열 규칙 일치 |
| AC32 | 충족 | A `toast(MAT_TEXT.done)`, `render()`, `applyReason`의 `closeModalInternal` | E "AC28~AC33"(모달 없음, 토스트, 다시 그린 칸) | 닫힘 · 토스트 · 다시 그림 |
| AC33 | 충족 | L `auditTime(data.today, nowMs)` 한 번, `addAudit`에 같은 `nowMs` 전달 | U "EX12"(세 곳 모두 "11-17 08:23"), "EX18"; E "AC28~AC33" | 같은 문자열 |
| AC34 | 충족 | A FND-001 모달 Cancel · ✕(`onApply` 미호출) | E "AC34 R10"(Cancel · ✕ 뒤 데이터 스냅숏 같음); U "AC34 R10" | 데이터 불변 |
| AC35 | 충족 | V `maturityHtml`(버튼은 Resend notice만) | U "AC35 AC36"(버튼 목록, Repay · Add collateral · Borrow more 없음) | 금지 버튼 없음 |
| AC36 | 충족 | V `borrowHtml` Maturity 분기 → head + `maturityHtml` | U "AC35 AC36"; E 첫 테스트(card 1개, 필터 · stat 없음) | 카드 하나만 |
| AC37 | 충족 | 역할 검사 없음(L `canResend`, `applyResend`), `addAudit`가 역할 이름 기록 | U "AC37"; E "AC37 AC41" | 세 역할 모두 버튼 · 실행 |
| AC38 | 충족 | V `gradeHtml` + L `oracleBadge`(기존, BRW-001과 같은 함수) | U "AC38 AC42 EX14", "AC39"; UV "AC38"; EV B14 배지 대비 | 4가지 경우와 우선순위 |
| AC39 | 충족 | L `gradeOfPosition` null → V "—", 배지 없음; `canResend` debt > 0 | U "EX15", "AC39", "AC39 AC22"; UVC "AC39"; EV "EX15" | Grade "—", 배지 · 버튼 없음 |
| AC40 | 충족 | L `applyResend` 앞부분 재판정 후 반영, A 토스트 `MAT_TEXT.stale` | U "AC40" 3개; UV "AC40 AC45"; UVC "AC40"; E "AC40 EX16"; EV "AC40" 2개 | 불변 · 모달 닫힘 · 토스트, 실행 시점 값 |
| AC41 | 충족 | L `applyResend`(횟수 제한 없음) | U "AC41 6장"; UV "6장 AC41"(3회); E "AC37 AC41" | 2건 · 3건 누적 |
| AC42 | 충족 | L `gradeOfPosition`, `alertLevel`는 `data.price`만 사용 | U "AC38 AC42 EX14"(정지 중 저장 가격으로 Liquidatable) | 오라클 상태와 무관 |
| AC43 | 충족 | L `alertLevel`, `gradeOfPosition`(Dec 정수 `mul` · `cmp`, max만 `> 0`) | U "EX13", "EX19", "AC43"(소수 6자리 초과 평가액); UV 정수 비교 불변식 · 경계 테스트 | 경계값 결과 일치 |
| AC44 | 충족 | 별도 정리 함수 없음. FND-001 `reasonText`(`trim()`), 입력 `rmemo`에 maxlength 없음 | U "AC31 AC44"(가운데 공백 유지); E "AC28~AC33"; U "AC26"(`<input type="text" id="rmemo" placeholder=...>` 정확 일치로 maxlength 없음 확인) | trim 그대로 기록 |
| AC45 | 충족 | L `alertLevel`(평가액 0이면 `debt × 100 ≥ 0` → 2), `gradeOfPosition` | U "AC45 EX20"(qty 0, price 0); UV 부록 A · B; UVC "AC23 AC45" | Grade Liquidatable, 단계 2, 세 알림 버튼 있음 |
| AC46 | 충족 | A `registerAction(BRW_ACTIONS.resend)`: `find` 후 `!p \|\| !canResend` → `render()`만 | EC "AC46 EX23", "AC46" 2개; EVC "AC46" 5개 | 모달 · 토스트 없음, 다시 그림, 맞으면 모달 |
| AC47 | 충족 | V `resendButtonId`, 버튼 `id`; A `closeModalInternal`/`findAgain`(id로 다시 찾음) | U "AC20 AC21"; UC "AC47"; UVC "AC47"; EC "AC47"(Cancel · ✕ · Esc 뒤 포커스); EVC "AC47 AC32"(Apply 뒤 새 버튼으로 포커스) | id 형식과 포커스 복귀 |

### 4.1 예시

| 항목 | 판정 | 검증 테스트 | 근거 |
|---|---|---|---|
| EX1 | 충족 | U "AC1 AC3 AC7 AC8 EX1"; E 첫 테스트 | 두 행 · 순서 · 제목 |
| EX2 | 충족 | U "EX2"; E 첫 테스트 | 8칸 글자, 배지 색조, 오라클 배지 없음, 강조 없음 |
| EX3 | 충족 | U "EX3"; E 첫 테스트 | 칸 글자, Failed bad, 행 강조 |
| EX4 | 충족 | U "EX4 EX5" | D-7 포함, 강조 없음 |
| EX5 | 충족 | U "EX4 EX5" | 제외 |
| EX6 | 충족 | U "EX6"; EV "EX6" | D-0, 강조, Liquidatable |
| EX7 | 충족 | U "EX7" | D+1, 강조, Liquidatable |
| EX8 | 충족 | U "AC6 EX8" | 11-12 행이 위 |
| EX9 | 충족 | U "AC23 EX9" | 없음 / 있음 / 없음 |
| EX10 | 충족 | U "EX10"; E "EX10" | 설명 배너 |
| EX11 | 충족 | U "AC31 AC44 EX11 EX17" | 두 사유 문자열 |
| EX12 | 충족 | U "EX12" | 이력 · 감사 기록 · 토스트 문구 |
| EX13 | 충족 | U "EX13" | 단계 2, 버튼, Caution |
| EX14 | 충족 | U "AC38 AC42 EX14" | 세 배지와 저장 가격 계산 |
| EX15 | 충족 | U "EX15"; EV "EX15" | 칸 전체 일치 |
| EX16 | 충족 | U "AC40 EX16"; E "AC40 EX16" | 불변, 모달 닫힘, 토스트 |
| EX17 | 충족 | U "EX17"; E "EX17" | "Other · Called customer" / "Other" |
| EX18 | 충족 | U "EX18"; E "EX18" | notice, 세 시각 같음, 다시 그린 행 |
| EX19 | 충족 | U "AC43 EX19" | Safe / Normal |
| EX20 | 충족 | U "AC45 EX20" | Liquidatable, 단계 2, 버튼 |
| EX21 | 충족 | U "EX21" | 13:00Z에서도 날짜 차 |
| EX22 | 충족 | UC "AC23 AC25 EX22"; EVC "AC23 EX22" | 다섯 경우 버튼 유무 |
| EX23 | 충족 | EC "AC46 EX23" | 모달 · 토스트 없음, 버튼 사라짐 |

### 6장 엣지 케이스

| 상황 | 판정 | 검증 테스트 | 근거 |
|---|---|---|---|
| 대상 0개 | 충족 | U "AC8 6장"(제목 "· 0", `colspan="8" class="empty">No results`) | 공통 표 빈 문구 |
| 대상이 많음 | 충족 | U "AC8 6장"(60행, 제목 60) | 페이지 나눔 없음 |
| `notice` null | 충족 | U "AC16 AC22" | "—", 버튼 없음 |
| 같은 포지션 여러 번 재발송 | 충족 | UV "6장 AC41"(3회, 버튼 유지); U "AC41" | 매번 1건씩 |
| 그린 뒤 누르기 전 조건 사라짐 | 충족 | EC · EVC "AC46" | AC46과 같음 |
| `notice.t` 형식 벗어남 | 충족 | UC, UVC, UV 불변식 | AC23 · AC25와 같음 |
| [Apply now] 연달아 누름 | 충족 | EV "6장 AC32"; 구현 A `applyReason`의 `modal.applied` · `btn.disabled` | 기록 1건 |
| 모달 열린 사이 상환 · 조건 사라짐 | 충족 | U "AC40"; E "AC40 EX16"; EV "AC40" 2개 | AC40과 같음 |
| 두 운영자 차례로 재발송 | 충족 | U "AC41 6장"; E "AC37 AC41" | 2건 |
| 권한 없는 역할 | 충족 | U "AC37"; E "AC37 AC41" | 숨기기 · 거절 없음(`lp` 진입 차단은 FND-001 기존 동작) |
| 메일 발송 실패 | 충족 | U "EX12", "EX18" | 즉시 Sent, 실패 모의 없음 |
| 오라클 지연 · 장외 · 정지 | 충족 | U "AC38 AC42 EX14"; UV "AC38" | 배지와 저장 가격 계산 |
| LTV가 단계값과 같음 | 충족 | U "EX13", "EX19"; UV 경계 테스트 | 정수 비교 |
| 평가액 소수 6자리 초과 | 충족 | U "AC43" | 정확한 값 비교 |
| 평가액 0, debt > 0 | 충족 | U "AC45 EX20" | Liquidatable, 단계 2 |
| 만기일 당일 | 충족 | U "EX6"; EV "EX6" | Liquidatable, 강조 |
| `today` 12:00 UTC 이후 | 충족 | U "EX21"; UV "AC12 AC18"(23:59:59Z) | 날짜 차 |
| 일부만 성공 | 충족 | L `applyResend`(모든 확인 뒤 반영); U "AC40" 스냅숏 비교 | 판정 전 변경 없음 |
| Memo 공백만 · 앞뒤 공백 | 충족 | U "EX17"; E "EX17" | trim 뒤 Memo 없음 |
| Memo 줄바꿈 · 매우 긺 | 충족 | 별도 처리 없음(코드에 정리 함수 · maxlength 없음, U "AC26" 입력 태그 일치) | 이 스펙은 확인하지 않는다고 정함 |
| 새로 고침 뒤 기록 | 충족 | EV "AC30 6장"(메뉴 이동 뒤 유지, 새로 고침 뒤 초기값) | FND-001 방식 그대로 |
| 참조 없음 · `debt` 음수 | 충족 | 입력 계약 밖, 처리 없음 | 스펙이 처리하지 않는다고 정함 |
| debt 0 Active 포지션 | 충족 | U "EX15"; EV "EX15" | "0.00", "—", 버튼 없음 |
| Memo HTML 특수 문자 | 충족 | U "6장 Memo 특수 문자"(저장 그대로), "6장 특수 문자"(배너 `esc()`); V 모든 값 `esc()` | 저장 원문, 표시 이스케이프 |

### 공통 기준

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | `npm test` 590 통과, `npm run e2e` 375 통과(직접 실행) |
| B2 | 충족 | `npm run typecheck` 통과(린트와 같은 명령) |
| B3 | 충족 | 기존 동작 변화는 Maturity 탭 본문("Not built yet." → 카드)뿐이며 스펙 R12가 요구한다. All · Liquidation 탭 동작은 BRW-001 테스트가 그대로 통과 |
| B10 | 충족 | EV "B10"(1280px, 표 영역 가로 스크롤 · 잘림 없음) |
| B11 | 충족 | E "B11", EV "B11"(400px, 모달 포함) |
| B12 | 충족 | 모든 E · EC · EV · EVC 흐름이 `errors`가 빈 배열인지 단언 |
| B13 | 충족 | EV "B13 ..."(키보드만으로 재발송), E "AC20"(Tab+Enter), EC "AC46"(Enter) |
| B14 | 충족 | EV "B14" 라이트 · 다크(강조 칸, Failed 행, 배지, hover 행, 모달 4.5:1 이상) |

### 미결 질문 답변

| 항목 | 판정 | 근거 |
|---|---|---|
| Q1~Q24 | 충족 | 답변 내용이 R · AC · EX · 5장 · 6장에 반영되어 있고 위 대조로 확인했다(Q2 → AC4 · AC39, Q3 → AC38, Q4 · Q8 → AC28, Q5 → AC33, Q6 → AC37, Q7 · Q14 → AC40 · AC41, Q9 → 필터 없음(AC36), Q10 → AC42, Q11 → AC9, Q12 · Q17 · Q18 → AC43, Q13 → AC20 · AC21, Q15 · Q22 · Q23 → AC44, Q16 · Q19 → AC5 · AC17 · AC18, Q20 → AC45, Q21 → AC13, Q24 → 입력 계약) |
| Q25 | 충족 | AC46과 같음 |
| Q26 | 충족 | AC23 · AC25 · EX22와 같음 |
| Q27 | 충족 | AC47과 같음 |

## 인터페이스 불일치

없음.
- 5장 쓰기 대상: `notice.ok` ← true, `notice.at` ← 기록 시각, `t` 유지(L `applyResend`), `posEvents[id]` 맨 앞 `[시각, "Admin", "Notice resent", 사유]`, `audit`는 FND-001 `addAudit`로 `at`, `who`, `role`, `action` "Resend notice", `target`, `reason`. 스펙과 같다.
- 읽기 필드: `today`, positions(`id`, `inv`, `name`, `mkt`, `qty`, `debt`, `status`, `notice`), markets(`id`, `col`, `mat`, `lltv`), collat(`a`, `max`, `a1`, `a2`, `feed`), `price`, `oracleDelay`, `oraclePaused`, `equityOpen`, `REASONS`, `GT`, `ROLES`. 새 필드 추가 없음. `web/data/sample.ts`는 바뀌지 않았다.
- `BrwPosition.notice`, `BrwNotice`, `BrwCollat.a2`는 예시 데이터에 이미 있는 필드를 TypeScript 타입에 적은 것이다.

## 스펙 밖 변경

없음. 새로 더한 내보내기(`maturityPositions`, `alertLevel`, `canResend`, `applyResend`, `ResendResult`, `MAT_COLUMNS`, `MAT_TEXT`, `resendDesc`, `resendButtonId`, `BRW_ACTIONS.resend`)는 모두 위 AC의 구현이다.

## 기존 코드 수정

| 위치 | 내용 | 동작 변화 |
|---|---|---|
| web/views/borrow.ts `borrowHtml` | Maturity 탭이면 `head + maturityHtml(...)`를 돌려주는 분기를 더했다 | 있음. Maturity 탭 본문이 "Not built yet."에서 카드로 바뀐다. R12 · AC36이 요구하는 변화다. All · Liquidation은 그대로 |
| web/lib/borrow.ts `BrwPosition`, `BrwCollat` 타입 | 선택 필드 `notice`, `a2`를 더했다 | 없음(타입만) |
| web/app.ts import 2줄 | 새 함수 import 추가 | 없음 |
| test/brw-001.test.ts "AC2 AC44" | "Not built yet." 단언을 Liquidation 탭에만 적용하도록 바꿨다 | 기존 테스트의 검사 범위 축소. 위 `borrowHtml` 변화(스펙 요구)에 맞춘 것이며 Maturity 쪽은 BRW-002 테스트가 검사한다 |
| e2e/brw-001.test.ts "AC2 AC44" | 위와 같이 "Not built yet." 단언을 Liquidation에만 적용 | 위와 같음 |

## 제외 항목 침범

없음. 화면 머리 · 탭(BRW-001 기존 `pageHead`, `tabs` 그대로 사용), All · Liquidation 뷰, Position Detail, 공통 부품(FND-001 `reasonModal`, `addAudit`, `reasonText`, `toast` 그대로 사용, 수정 없음), 발송 호출 · 요청 목록 · 실패 모의, 검색 필터, 상환 · 담보 추가 · 추가 차입 버튼 모두 구현에 없다.

## 스펙 질문

1. (AC46, B13) 누르는 순간 조건이 맞지 않아 화면을 다시 그리면 키보드로 누른 버튼이 사라지거나 새 요소로 바뀌어 포커스가 본문(`body`)으로 떨어진다(A `registerAction(BRW_ACTIONS.resend)`의 `render()` 뒤 포커스 복원 없음). 스펙은 이때 포커스를 어디에 둘지 정하지 않는다. 같은 id 버튼이 남아 있으면 그 버튼, 사라졌으면 어디(예: 그 행의 Position 링크, 카드 제목)로 둘지 정할 것인가? 판정에는 넣지 않았다.

## 사람 확인 요청

없음

## 변이 분류 이의

없음. verify-report.md의 "다" 12건을 코드에서 직접 확인했다.
- web/lib/borrow.ts:352 비교 함수 4건: 바뀐 비교 함수는 `a.mat < b.mat`일 때만 음수를 돌려주는 점이 원래와 같고, 나머지 경우에 0과 1을 바꿀 뿐이다. V8 정렬은 비교 결과가 0보다 작은지만 본다. 임의 배열 20,000개(길이 1~80, 같은 만기 다수)로 원래 비교 함수와 세 변이 함수(`false`, `true`, `<=`)의 정렬 결과를 비교해 차이 0건을 확인했다(scratchpad 스크립트, 코드 미수정).
- web/lib/borrow.ts:364 4건, web/views/borrow.ts:181 2건: 담보 · `a2` · 마켓이 없을 때의 예외로, 5.1 입력 계약(앞단 보장, 화면은 처리하지 않음) 안에서는 실행되지 않는다.
- web/views/borrow.ts:82: `resendDesc`의 notice 없음 분기는 A에서 `canResend`(notice 필수)가 참일 때만 부르므로 실행되지 않는다.
- web/views/borrow.ts:184: `gradeOfPosition`은 4개 Grade만 돌려주고 `GT`가 4개를 모두 가지므로 기본값이 쓰이지 않는다.

## 검증 agent에게 요청할 사항

없음

## 개발 agent에게 요청할 수정 사항

없음
