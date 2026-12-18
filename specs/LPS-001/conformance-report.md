판정: PASS
회차: 1
차수: 1

# LPS-001 정합 체크 리포트

기준 브랜치 `main`, 대상 `sdd/LPS-001`. 대조 범위는 `git diff main...HEAD -- . ':(exclude)specs'`의 12개 파일이다.
web/app.ts(+67, import 2줄과 파일 끝 추가), web/lib/lps.ts(새 파일), web/views/lps.ts(새 파일), web/styles.css(+11), test/lps-001.test.ts, test/lps-001-verify.test.ts, test/lps-001-change.test.ts, test/lps-001-verify-2.test.ts, e2e/lps-001.test.ts, e2e/lps-001-verify.test.ts, e2e/lps-001-change.test.ts, e2e/lps-001-verify-2.test.ts.

이번 차수(보강 1)에서 바뀐 것
- 스펙: `git diff f7f2876 HEAD -- specs/LPS-001/spec.md`는 추가만 있다(AC45~AC48, EX29, EX30, 6장 두 행, Q18~Q21, 5.1의 `sup` 자릿수 문장, 0장 메모). AC1~AC44, EX1~EX28의 문구는 바뀌지 않았다.
- 코드: 차수 0 정합 체크(f7f2876) 뒤 `web/`는 바뀌지 않았다(`git diff --stat f7f2876 HEAD`: 테스트 4개 파일만 추가). 그래서 AC1~AC44 판정은 코드를 다시 읽어 차수 0 대조와 같음을 확인하고 유지했고, 새 항목은 코드와 새 테스트를 직접 읽어 판정했다.

직접 실행한 명령: `npm test` 1425/1425 통과, `npm run lint` 통과, `npm run build` 뒤 `node --import tsx --test --test-concurrency=1 e2e/lps-001*.test.ts` 42/42 통과.
specs/LPS-001/manual-checks.md는 없다. 화면 항목은 모두 E2E(실제 Chrome)로 판정할 수 있었다.

## 대조표

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | views/lps.ts `lpsHtml`(pageHead, button primary), lib/lps.ts `LPS_TEXT` | test "AC1", e2e "AC1 AC27 EX23" | H1 · 설명 · 버튼 순서 · 주 버튼 |
| AC2 | 충족 | lib/lps.ts `lpsSummary` approved | test "AC2 AC3 AC4 EX1", "AC2: 검토 중…", verify "AC2 AC12" | 해제 대기여도 Approved를 센다 |
| AC3 | 충족 | lib/lps.ts `isOpenOffer`, `lpStat`, `lpsSummary` | test "AC3 EX16", "AC3: 상태 무관", verify "AC3 AC4 5.1" | 상태 무관 합, lpList 밖 `lp` 제외 |
| AC4 | 충족 | lib/lps.ts `toMicro`(bigint), `lendingMText`(roundFixed 한 번) | test "AC4 AC11 EX15", verify "AC4 Q8" | 4,005,000 → "USDC 4.01M" |
| AC5 | 충족 | views/lps.ts `<h2>LPs · n` | test "AC5 AC6 AC7 EX2" | "LPs · 3" |
| AC6 | 충족 | views/lps.ts `LPS_COLUMNS` | test "AC5 AC6 AC7 EX2" | 9열 순서 |
| AC7 | 충족 | views/lps.ts map, components `table` | test "AC5 AC6 AC7 EX2" | lpList 순서, `.table-wrap` |
| AC8 | 충족 | views/lps.ts `rowHtml`(`c-lp b`, `c-wallet mono`) | test "AC8~AC14 EX3" | class `b`, `mono` |
| AC9 | 충족 | views/lps.ts `rowHtml` shown | test "AC9 AC10 AC13 AC14 EX5" | `<span class="muted">Not shown` |
| AC10 | 충족 | views/lps.ts Member/Removed(`st` 기준) | test "AC10: enter 명단은 읽지 않는다" | `enter`를 바꿔도 HTML 같음 |
| AC11 | 충족 | lib/lps.ts `lendingText`, `isLending` | test "AC4 AC11 …" | Matured `sup` 포함, Repaid · null 제외 |
| AC12 | 충족 | lib/lps.ts `revokePending` | test "AC12 EX6" | 유형 · inv · In Review 세 조건 |
| AC13 | 충족 | views/lps.ts `statusBadge` | test "AC13 AC14 AC23 EX11", "EX5" | warn · ok · neu |
| AC14 | 충족 | lib/lps.ts `canRevoke` | test "EX3", "EX5", "AC13 AC14 AC23" | 조건 밖 조작 열 빈 칸 |
| AC15 | 충족 | views/lps.ts `lps-note` | test "AC15" | 카드 안 표 아래 muted, 문구 일치 |
| AC16 | 충족 | app.ts LPS_ACTIONS.revoke, lib/lps.ts `revokeTitle` | e2e "AC16 AC17 AC18 AC39 EX7" | 제목, ✕ |
| AC17 | 충족 | lib/lps.ts `revokeBanner`, views/lps.ts `revokeBody` | test "AC16 AC17 EX7/EX8", verify e2e "AC17" 2개 | 문구, 연 시점 값 |
| AC18 | 충족 | views/lps.ts `revokeBody` | test "AC18", e2e | 필수 표시, `lr2`, maxlength 500, 버튼 줄 |
| AC19 | 충족 | lib/lps.ts `isBlankReason`, `submitRevoke`, app.ts invalid 분기 | test "AC19 EX9", e2e "AC19 AC41 AC43" | 토스트, 모달 유지, 데이터 그대로 |
| AC20 | 충족 | lib/lps.ts `submitRevoke`, `revokeSummary`, 기존 `newReq` | test "AC20 AC21 AC22 EX10", "AC20 EX17", "AC20: target과 payload는 제출 순간" | 요청 필드 전체, `at` now() 규칙 |
| AC21 | 충족 | app.ts 제출(`closeModalInternal`, `requestCreatedToast`) | e2e "AC20 AC21 AC22 AC23 AC42" | 모달 닫힘, 토스트 문구 |
| AC22 | 충족 | 기존 `newReq` 감사 기록 | test "AC20 AC21 AC22 EX10" | action · target · reason · at |
| AC23 | 충족 | app.ts 제출 뒤 `render()` | e2e "AC20 … AC23", test "AC13 AC14 AC23 EX11" | Revoke pending, 다른 칸 · 요약 그대로 |
| AC24 | 충족 | 공통 모달 cancel/close/Esc | e2e "AC24 AC39" | 요청 · 감사 · 토스트 없음 |
| AC25 | 충족 | views/lps.ts 행 규칙 | test "AC25 EX12" | "1"/"2"/"USDC 4.00M" |
| AC26 | 충족 | lib/lps.ts `revokePending` | test "AC26 EX13" | Approved와 [Revoke] |
| AC27 | 충족 | app.ts csv → toast | e2e "AC1 AC27 EX23", verify "AC27 EX23"(download 0건) | 토스트만 |
| AC28 | 충족 | app.ts `registerAction(LPS_ACTIONS.register, () => undefined)` | e2e "AC28 EX28", test "AC1" | hash 그대로, 모달 · 토스트 없음, disabled 아님 |
| AC29 | 충족 | views/lps.ts 모든 값 `esc()` | test "AC29 EX14", "AC29: summary", e2e "AC29" | 글자 그대로 |
| AC30 | 충족 | components `table` 빈 표 | test "AC30 EX16", verify e2e "AC30 AC33 AC42" | "No results", "LPs · 0", 0/0/0.00M |
| AC31 | 충족 | views/lps.ts `lpsHtml` | test "AC31", verify "AC5 AC7 AC31" | 한 표, 컨트롤 없음 |
| AC32 | 충족 | maxlength, `revokeSummary` | e2e "AC32 EX18", test "AC32 EX18" | 500자, summary 512자 |
| AC33 | 충족 | lib/lps.ts `revokeTarget`, `submitRevoke`(대상 → 입력), app.ts stale 분기 | test "AC33 EX19", e2e "AC33 AC42 EX19", "AC33 AC42: 사라지면" | 빈 사유여도 stale 토스트만 |
| AC34 | 충족 | `submitRevoke`(잠금 · 동시 변경 미검사) | test "AC34 EX20", "AC34: 열린 오퍼…", e2e "AC34 EX20" | REQ-L-0014, requests 3, seq 15 |
| AC35 | 충족 | app.ts `target.disabled = true`, `lpsRevoke = null` | e2e "AC35 EX22", verify "AC35 EX22" | 요청 1건, seq 14 |
| AC36 | 충족 | 역할 조건 없음, `newReq` by | test "AC36 EX21", e2e "AC36 EX21" | ops · appr · co |
| AC37 | 충족 | 기존 FND-001 역할 변경 처리 | e2e "AC37 AC44 EX27" | 모달 닫힘, 요청 없음 |
| AC38 | 충족 | 메모리 상태, 기존 hashchange 처리 | e2e "AC38 EX24", verify "AC38" | 새로 고침 초기값, 왕복 유지 |
| AC39 | 충족 | 공통 모달, app.ts `target.focus()` 뒤 showModal | e2e "AC16 … AC39", "AC24 AC39", "AC39: Tab…", verify "Shift+Tab", "IME" | 하위 조건 모두 |
| AC40 | 충족 | views/lps.ts `clipCell`, styles.css `.lps-card .clip`, app.ts 제목 `title` · `clip-1` | e2e "AC40 B11", verify-2 "AC48 AC40", test "AC40" | nowrap · ellipsis, title 전체 값, 문서 가로 스크롤 없음 |
| AC41 | 충족 | app.ts invalid 분기(비활성 안 함) | e2e "AC19 AC41 AC43 EX9 EX25" | 다시 누르면 REQ-L-0013 |
| AC42 | 충족 | app.ts `render()` 뒤 `focusAfterRevoke` | e2e "AC20 … AC42", "AC33 AC42 EX19", verify "AC30 AC33 AC42" | 다시 그린 목록, 포커스 body. 같은 inv의 [Revoke]가 남는 경우는 입력 계약 안에서 생기지 않는다 |
| AC43 | 충족 | app.ts invalid 분기 `box.focus()` | e2e "AC19 AC41 AC43" | 포커스 `lr2` |
| AC44 | 충족 | 기존 FND-001 역할 변경 처리 | e2e "AC37 AC44 EX27" | 포커스가 그 [Revoke]가 아님 |
| AC45 | 충족 | app.ts LPS_ACTIONS.revoke의 `if (!x \|\| !canRevoke(x, state.data.requests)) { render(); focusAfterRevoke(inv); return; }`, `focusAfterRevoke`의 blur 분기 | e2e change "AC45 EX29", "AC45: …lpList에 없으면…", "AC45: …해제 대기…", "AC45: …#role…", verify-2 "AC45: …lpList에서 빠졌으면…", "AC45: …Revoke pending…", "AC45 대조" | 모달 · 토스트 없음, 누른 순간 데이터로 요약 · 제목 건수 · 행을 다시 그림, `#role`에 있던 포커스도 body, 요청 · seq · 감사 그대로. 조건과 무관한 변경이면 모달이 열린다 |
| AC46 | 충족 | lib/lps.ts `toMicro`(`d.e > 6`이면 throw), `lpStat`(Active · Matured 행만 `toMicro`) | test change "AC46 EX30", "AC46: Matured…", "AC46: 소수 6자리까지는…", verify-2 불변식 2개 · "AC46 EX30", e2e verify-2 "AC46 EX30" | 1.0000004처럼 반올림하면 정상값이 되는 값도 예외, 6자리 이하는 정확한 정수. 화면에서 `.stats` · 표 · LP 키가 그려지지 않음(app.ts `render`에 catch 없음) |
| AC47 | 충족 | views/lps.ts `statsHtml`(`<div class="stats">` 하나에 세 칸) | test change "AC47", verify-2 "AC47", e2e change "AC47"(display grid, 한 줄) | 순서 · 개수 · 위치 |
| AC48 | 충족 | styles.css `.lps-card .clip{max-width:200px}`, `.c-kyb .clip{120px}`, `.c-wallet .clip{160px}` | e2e change "AC48"(초기 데이터 max-width, 잘림 0), verify-2 "AC48 AC40"(긴 값 실제 폭 200/200/120/160) | 1280px 초기 데이터 말줄임 없음 |

### 4.1 예시

| 항목 | 판정 | 검증 테스트 |
|---|---|---|
| EX1 | 충족 | test "AC2 AC3 AC4 EX1" |
| EX2 | 충족 | test "AC5 AC6 AC7 EX2" |
| EX3 | 충족 | test "AC8~AC14 EX3" |
| EX4 | 충족 | test "AC8~AC14 EX4" |
| EX5 | 충족 | test "AC9 AC10 AC13 AC14 EX5" |
| EX6 | 충족 | test "AC12 EX6" |
| EX7 | 충족 | test "AC16 AC17 EX7", e2e "AC16 AC17 AC18 AC39 EX7" |
| EX8 | 충족 | test "AC16 AC17 EX8" |
| EX9 | 충족 | test "AC19 EX9", e2e "… EX9 EX25" |
| EX10 | 충족 | test "AC20 AC21 AC22 EX10", e2e "… EX10" |
| EX11 | 충족 | test "AC13 AC14 AC23 EX11", e2e "… EX11" |
| EX12 | 충족 | test "AC25 EX12" |
| EX13 | 충족 | test "AC26 EX13" |
| EX14 | 충족 | test "AC29 EX14" |
| EX15 | 충족 | test "AC4 AC11 EX15" |
| EX16 | 충족 | test "AC3 EX16", "AC30 EX16" |
| EX17 | 충족 | test "AC20 EX17", e2e "AC39: … Enter는 줄바꿈" |
| EX18 | 충족 | e2e "AC32 EX18", test "AC32 EX18" |
| EX19 | 충족 | e2e "AC33 AC42 EX19" |
| EX20 | 충족 | e2e "AC34 EX20", test "AC34 EX20" |
| EX21 | 충족 | e2e "AC36 EX21", test "AC36 EX21" |
| EX22 | 충족 | e2e "AC35 EX22", verify "AC35 EX22" |
| EX23 | 충족 | e2e "AC1 AC27 EX23", verify "AC27 EX23" |
| EX24 | 충족 | e2e "AC38 EX24" |
| EX25 | 충족 | e2e "AC19 AC41 AC43 EX9 EX25" |
| EX26 | 충족 | e2e "AC20 … EX26" |
| EX27 | 충족 | e2e "AC37 AC44 EX27" |
| EX28 | 충족 | e2e "AC28 EX28" |
| EX29 | 충족 | e2e change "AC45 EX29"(Not shown / Removed / Revoked / 빈 칸, 요약 "1"/"2"/"USDC 4.00M", 포커스 body, 모달 · 토스트 없음) |
| EX30 | 충족 | test change "AC46 EX30", e2e verify-2 "AC46 EX30" |

### 6장 엣지 케이스

| 상황 | 판정 | 근거 |
|---|---|---|
| 사유가 비었거나 공백만 | 충족 | AC19 |
| 사유에 HTML 특수 문자 | 충족 | test "AC29: summary에 입력 그대로", e2e "AC29" |
| 사유 길이 상한 | 충족 | AC18, AC32, AC20 |
| `lp` 역할 사용자 | 충족 | FND-001 몫, 이 변경이 바꾸지 않음 |
| [Revoke] 역할 범위 | 충족 | AC36 |
| 모달이 열린 채 역할 변경 | 충족 | AC37 |
| 거절 사유 겹침(판정 순서) | 충족 | `submitRevoke` 대상 → 입력, AC33 테스트(빈 사유) |
| 요청자 자기 승인 | 범위 밖(APR-002) | 판정 대상 아님 |
| 이미 해제 대기인 LP | 충족 | AC14 |
| 모달 연 뒤 같은 LP 검토 중 요청 생김 | 충족 | AC34 |
| 모달 연 뒤 Revoked · 사라짐 | 충족 | AC33 |
| 모달 연 뒤 열린 오퍼 · 대여액 변경 | 충족 | test "AC34: 열린 오퍼 수 · 대여액이 바뀌어도", "AC20: target과 payload는 제출 순간" |
| 두 번 누름 | 충족 | AC35 |
| 이미 Revoked인 LP | 충족 | EX5 |
| 제출 뒤 다시 그리는 시점 | 충족 | AC23 |
| 새로 고침 · 이동 · 재시작 | 충족 | AC38 |
| 모달 키보드 동작 | 충족 | AC39, AC42, AC43, AC44 |
| 긴 값 | 충족 | AC40, AC48 |
| LPS-002 전 [+ Register LP] | 충족 | AC28 |
| [Export CSV] 연달아 | 충족 | verify e2e "AC27 EX23" |
| 외부 호출 실패 | 충족 | 외부 호출 없음(diff에 fetch 등 없음) |
| lpList 비어 있음 | 충족 | AC30 |
| LP가 매우 많음 | 충족 | AC31 |
| 형식 이탈 | 범위 밖(5.1) | 판정 대상 아님 |
| [Revoke]를 누르는 순간 대상 변경 | 충족 | AC45 |
| 공급 행 `sup`이 소수 6자리 초과 | 충족 | AC46(대여액에 들어가는 행에서 예외). 대여액에 들어가지 않는 행의 경우는 스펙 질문 2 |
| "Enter a reason" 뒤 | 충족 | AC19, AC41, AC43 |

### 미결 질문 답(Q1~Q21)

| 질문 | 판정 | 근거 |
|---|---|---|
| Q1 | 충족 | 형식 이탈 처리 코드 없음(Q19가 정한 `sup` 자릿수 제외) |
| Q2 | 충족 | AC10 |
| Q3 | 충족 | AC27 |
| Q4 | 충족 | AC30, AC31 |
| Q5 | 충족 | AC33, AC34, AC35 |
| Q6 | 충족 | AC18, AC20, AC32 |
| Q7 | 충족 | AC33, AC36, AC37 |
| Q8 | 충족 | bigint 최소 단위 합산, 표시 때 한 번 반올림 |
| Q9 | 충족 | Active · Matured `sup` 합(요약 · 표 · 배너), 칸 이름 유지 |
| Q10 | 충족 | AC23 |
| Q11 | 충족 | AC38 |
| Q12 | 충족 | AC39 |
| Q13 | 충족 | AC28 |
| Q14 | 충족 | AC40 |
| Q15 | 충족 | AC28 |
| Q16 | 충족 | AC41 |
| Q17 | 충족 | AC39, AC42, AC43, AC44 |
| Q18 | 충족 | AC45 |
| Q19 | 충족 | AC46 |
| Q20 | 충족 | AC47 |
| Q21 | 충족 | AC48 |

### 공통 기준(specs/_baseline.md)

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | `npm test` 1425/1425 |
| B2 | 충족 | `npm run lint`(tsc) 통과 |
| B3 | 충족 | 기존 함수 · 기존 테스트 수정 없음 |
| B10 | 충족 | e2e "B10", change "AC48"(1280px 잘림 0) |
| B11 | 충족 | e2e "AC40 B11"(400px) |
| B12 | 충족 | e2e 각 테스트의 `errors` 빈 배열 확인(AC46은 스펙이 정한 예외라 제외) |
| B13 | 충족 | verify e2e "B13 AC27 AC16 AC20 AC21", "B13 AC24 AC39" |
| B14 | 충족 | verify e2e "B14"(라이트 · 다크) |
| B22 | 충족 | lib/lps.ts `toMicro` bigint 합산(Q8) |

## 인터페이스 불일치

없음. 요청 필드(`type` "lp_revoke", `target` "{inv} · {name}", `summary`, `payload` `{ inv }`, `id` · `by` · `at` · `status`), 입력 id `lr2`(maxlength 500), 화면 이름 `lps`가 5장과 같다. 데이터 필드 추가 · 변경 없음.

## 스펙 밖 변경

없음. 차수 0에서 스펙 밖이던 "누르는 순간 조건 재확인" 분기는 Q18 답으로 AC45가 되었다. styles.css 규칙은 AC15, AC40, AC48, B10 · B11에 연결된다.

## 기존 코드 수정

없음. web/app.ts는 import 2줄과 파일 끝 추가, web/styles.css는 파일 끝 추가뿐이다.

## 제외 항목 침범

없음. [+ Register LP]는 빈 동작, [Export CSV]는 토스트만, By market · LP Detail · 승인 처리 · 계정 발급 코드 없음.

## 스펙 질문

1. [Revoke] 버튼에 고정 id가 없고 `data-action="lps-revoke"`, `data-value="{inv}"`로 구분한다. CLAUDE.md의 고정 id 규칙은 "입력 컨트롤" 대상이라 위반으로 보지 않았다. 행마다 반복되는 버튼에 고정 id가 필요한지 정할 필요가 있는가?
2. `sup` 자릿수 예외의 범위: AC46과 0장은 "lpList LP의 Active · Matured 행"으로 한정하고, 5.1과 6장 행("공급 행 `sup`이 소수 6자리를 넘는 값이다")은 행을 가리지 않는다. 구현은 AC46대로다. 재현: 초기 데이터에서 MKT-1031의 INV-L003 Repaid 행 `sup`을 0.0000001로 바꾸고 `lpsHtml(state.data)`를 부르면 예외 없이 초기 데이터와 같은 HTML이 나온다(`npx tsx`로 확인). 대여액에 들어가지 않는 행(Repaid, `st` null, lpList에 없는 `lp`)에서도 예외를 던져야 하는가?
3. AC42 · AC45의 "같은 `inv`의 [Revoke]가 있으면 그 버튼에 포커스" 분기는 lpList에 같은 `inv`가 두 번 있을 때만 실행된다. 같은 `inv`·다른 `name`의 반복이 5.1의 "같은 LP 키의 반복"처럼 형식 이탈인지 정하면 이 분기의 필요 여부가 분명해진다(판정에는 반영하지 않음).

## 사람 확인 요청

없음

## 변이 분류 이의

없음. verify-report.md의 "다" 20건(lps.ts:85 ×2, views/lps.ts:58 ×2, app.ts:1290 ×2, 1296 ×3, 1297 ×2, 1302 ×3, 1320:13, 1321:7, 1329 ×2, 1339:7, 1341:22)을 코드에서 직접 확인했다.
- lps.ts:85 `if (false)`: 6자리 초과면 다음 줄 `10n ** BigInt(음수)`가 RangeError를 던져 AC46 결과(예외, 화면 안 그려짐)가 같다.
- app.ts:1296 · 1297(같은 inv의 [Revoke] 찾기): 제출 뒤에는 해제 대기, stale · AC45 뒤에는 그 LP가 없거나 조건을 잃어 입력 계약 안에서는 늘 버튼이 없다. lpList의 `inv` 중복(스펙 질문 3)에서만 결과가 달라진다.
- app.ts:1302의 `true` · `||` · `&& true`: 차이는 `document.body.blur()`뿐이라 결과가 같다. 차수 0에서 이의를 적었던 1295:46, 1302 `false`, 1302 `===`은 이번에 E2E로 잡는 것으로 옮겨졌다(e2e change "AC45: …#role…", verify-2 "AC45: …Revoke pending…"에서 확인).
- app.ts:1341:22 `closeModalInternal(true)`: 연 [Revoke]로 간 포커스가 바로 뒤 `render()`로 그 버튼이 빠지며 body가 되어 같다.

## 검증 agent에게 요청할 사항

없음

## 개발 agent에게 요청할 수정 사항

없음
