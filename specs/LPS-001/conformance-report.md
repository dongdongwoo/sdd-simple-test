판정: PASS
회차: 1
차수: 0

# LPS-001 정합 체크 리포트

기준 브랜치 `main`, 대상 `sdd/LPS-001`. 대조 범위는 `git diff main...HEAD -- . ':(exclude)specs'`의 8개 파일이다.
web/app.ts(+67, 끝부분 추가와 import 2줄), web/lib/lps.ts(새 파일), web/views/lps.ts(새 파일), web/styles.css(+11), test/lps-001.test.ts, test/lps-001-verify.test.ts, e2e/lps-001.test.ts, e2e/lps-001-verify.test.ts.

직접 실행한 명령은 다음과 같다. `npm test` 1417/1417 통과, `npm run lint` 통과, `npm run build` 뒤 `e2e/lps-001.test.ts`와 `e2e/lps-001-verify.test.ts` 31/31 통과.
specs/LPS-001/manual-checks.md는 없다. 화면 항목은 모두 E2E(실제 Chrome)로 판정할 수 있었다.

## 대조표

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | views/lps.ts `lpsHtml`(pageHead, button primary), lib/lps.ts `LPS_TEXT` | test "AC1", e2e "AC1 AC27 EX23" | 머리 부품 안 H1 · 설명 문구 · 버튼 순서 · `btn p`를 확인한다 |
| AC2 | 충족 | lib/lps.ts `lpsSummary` approved | test "AC2 AC3 AC4 EX1", "AC2: 검토 중…", verify "AC2 AC12" | 해제 대기여도 Approved를 센다 |
| AC3 | 충족 | lib/lps.ts `isOpenOffer`, `lpStat`, `lpsSummary` | test "AC3 EX16", "AC3: 상태 무관", "AC3 용어", verify "AC3 AC4 5.1" | Revoked LP 포함, lpList에 없는 `lp` 제외 |
| AC4 | 충족 | lib/lps.ts `toMicro`(bigint), `lendingMText`(roundFixed 한 번) | test "AC4 AC11 EX15", "AC4 AC11: 합산은 최소 단위 정수", verify "AC4 Q8" | 4.005M → "USDC 4.01M", 합산 뒤 한 번만 반올림 |
| AC5 | 충족 | views/lps.ts `<h2>LPs · n` | test "AC5 AC6 AC7 EX2" | "LPs · 3" |
| AC6 | 충족 | views/lps.ts `LPS_COLUMNS` | test "AC5 AC6 AC7 EX2" | 9개 열 순서 일치 |
| AC7 | 충족 | views/lps.ts `lpsHtml` map, components `table` | test "AC5 AC6 AC7 EX2" | lpList 순서, `.table-wrap` |
| AC8 | 충족 | views/lps.ts `rowHtml` (`c-lp b`, `c-wallet mono`) | test "AC8~AC14 EX3" | class `b`, `mono` 확인 |
| AC9 | 충족 | views/lps.ts `rowHtml` shown | test "AC9 AC10 AC13 AC14 EX5" | `<span class="muted">Not shown` |
| AC10 | 충족 | views/lps.ts `rowHtml` Member/Removed | test "AC10: enter 명단은 읽지 않는다" | `enter`를 바꿔도 HTML이 같다 |
| AC11 | 충족 | lib/lps.ts `lendingText`, `isLending` | test "AC4 AC11 …"(Matured sup 포함, null · Repaid 제외) | "2,000,000", "2,005,000" |
| AC12 | 충족 | lib/lps.ts `revokePending` | test "AC12 EX6" | 다른 유형 · Approved · Rejected · 다른 inv 제외 |
| AC13 | 충족 | views/lps.ts `statusBadge` | test "AC13 AC14 AC23 EX11", "EX5" | warn · ok · neu |
| AC14 | 충족 | lib/lps.ts `canRevoke` | test "EX3", "EX5", "AC13 AC14 AC23" | 조건 밖에서 조작 열이 빈다 |
| AC15 | 충족 | views/lps.ts `lps-note`, `LPS_TEXT.note` | test "AC15" | 카드 안, 표 뒤, muted, 문구 일치 |
| AC16 | 충족 | app.ts LPS_ACTIONS.revoke 동작, lib/lps.ts `revokeTitle` | e2e "AC16 AC17 AC18 AC39 EX7" | 제목, ✕ |
| AC17 | 충족 | lib/lps.ts `revokeBanner`, views/lps.ts `revokeBody` | test "AC16 AC17 EX7/EX8", verify e2e "AC17" 2개 | 문구 전체 일치, 연 시점 값 유지 |
| AC18 | 충족 | views/lps.ts `revokeBody` | test "AC18", e2e maxlength | 필수 표시, `lr2`, maxlength 500, [Cancel] · 주 버튼 |
| AC19 | 충족 | lib/lps.ts `isBlankReason`, `submitRevoke`, app.ts 제출 동작 invalid 분기 | test "AC19 EX9", e2e "AC19 AC41 AC43" | 토스트, 모달 유지, 요청 · 감사 · seq 그대로 |
| AC20 | 충족 | lib/lps.ts `submitRevoke`, `revokeSummary`, 기존 `newReq` | test "AC20 AC21 AC22 EX10", "AC20 EX17", "AC20: target과 payload는 제출 순간" | 요청 전체 필드와 `at` "11-17 08:12"(now() 규칙) |
| AC21 | 충족 | app.ts 제출 동작(`closeModalInternal`, `requestCreatedToast`) | e2e "AC20 AC21 AC22 AC23 AC42" | 모달 닫힘, 토스트 문구 일치 |
| AC22 | 충족 | 기존 `newReq`의 감사 기록 | test "AC20 AC21 AC22 EX10" | action · target · reason · at 확인 |
| AC23 | 충족 | app.ts 제출 뒤 `render()` | e2e "AC20 … AC23", test "AC13 AC14 AC23 EX11" | Revoke pending, 조작 열 빈 칸, 다른 칸 · 요약 그대로 |
| AC24 | 충족 | 공통 모달(data-modal cancel/close) | e2e "AC24 AC39"(cancel · close · esc) | 요청 · 감사 · 토스트 없음 |
| AC25 | 충족 | views/lps.ts 행 규칙 | test "AC25 EX12" | Not shown/Removed/Revoked/빈 칸, 요약 "1"/"2"/"USDC 4.00M" |
| AC26 | 충족 | lib/lps.ts `revokePending` | test "AC26 EX13" | Approved 배지와 [Revoke] |
| AC27 | 충족 | app.ts LPS_ACTIONS.csv → toast | e2e "AC1 AC27 EX23", verify "AC27 EX23"(download 0건) | 토스트만, 데이터 변화 없음 |
| AC28 | 충족 | app.ts `registerAction(LPS_ACTIONS.register, () => undefined)` | e2e "AC28 EX28", test "AC1"(disabled 아님) | hash 그대로, 모달 · 토스트 없음 |
| AC29 | 충족 | views/lps.ts 모든 값 `esc()`, 공통 모달 제목 | test "AC29 EX14", "AC29: summary", e2e "AC29" | 표 · 모달 제목에서 글자 그대로. 사유는 화면 · 토스트에 나오지 않는다 |
| AC30 | 충족 | components `table` 빈 표 | test "AC30 EX16", verify e2e "AC30 AC33 AC42" | "No results", "LPs · 0", "0"/"0"/"USDC 0.00M" |
| AC31 | 충족 | views/lps.ts `lpsHtml` | test "AC31", verify "AC5 AC7 AC31" | 253행 한 표, 컨트롤 없음 |
| AC32 | 충족 | views/lps.ts maxlength, `revokeSummary` | e2e "AC32 EX18", test "AC32 EX18" | 600자 → 500자, summary 512자 |
| AC33 | 충족 | lib/lps.ts `revokeTarget`, `submitRevoke`(대상 → 입력 순서), app.ts stale 분기 | test "AC33 EX19", e2e "AC33 AC42 EX19", "AC33 AC42: 사라지면" | 빈 사유여도 stale 토스트만 |
| AC34 | 충족 | lib/lps.ts `submitRevoke`(잠금 · 동시 변경 미검사) | test "AC34 EX20", "AC34: 열린 오퍼…", e2e "AC34 EX20" | REQ-L-0014, requests 3건, seq 15 |
| AC35 | 충족 | app.ts `target.disabled = true`, `lpsRevoke = null` | e2e "AC35 EX22", verify "AC35 EX22" | 첫 누름 뒤 disabled, 요청 1건, seq 14, 감사 1건 |
| AC36 | 충족 | 역할 조건 없음, `newReq` by | test "AC36 EX21"(ops · appr · co), e2e "AC36 EX21" | `by`가 역할 키 |
| AC37 | 충족 | 기존 FND-001 역할 변경 시 모달 닫기 | e2e "AC37 AC44 EX27" | 모달 닫힘, 요청 없음 |
| AC38 | 충족 | 메모리 상태, 기존 hashchange 모달 닫기 | e2e "AC38 EX24", verify "AC38" | 주소 변경 · 새로 고침 · 화면 왕복 결과 일치 |
| AC39 | 충족 | 공통 모달(첫 입력 포커스, Tab 가둠, Esc), app.ts `target.focus()` 뒤 showModal | e2e "AC16 … AC39", "AC24 AC39", "AC39: Tab…Enter는 줄바꿈", verify "Shift+Tab", "IME" | 모든 하위 조건을 확인한다 |
| AC40 | 충족 | views/lps.ts `clipCell`, styles.css `.lps-card .clip`, app.ts 제목 `title` · `clip-1` | e2e "AC40 B11", test "AC40" | nowrap · ellipsis, title 전체 값, 400px · 1280px 문서 가로 스크롤 없음 |
| AC41 | 충족 | app.ts invalid 분기(비활성 안 함) | e2e "AC19 AC41 AC43 EX9 EX25" | disabled 아님, 다시 누르면 REQ-L-0013 |
| AC42 | 충족 | app.ts `render()` 뒤 `focusAfterRevoke` | e2e "AC20 … AC42", "AC33 AC42 EX19", verify "AC30 AC33 AC42" | 다시 그린 목록, 포커스 body. 같은 inv의 [Revoke]가 남는 경우는 입력 계약 안에서 생기지 않는다(제출 뒤 해제 대기, stale 뒤 Approved 아님 · 없음) |
| AC43 | 충족 | app.ts invalid 분기 `box.focus()` | e2e "AC19 AC41 AC43" | 포커스 `lr2` |
| AC44 | 충족 | 기존 FND-001 역할 변경 처리 | e2e "AC37 AC44 EX27" | 포커스가 그 [Revoke]가 아니다 |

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
| EX9 | 충족 | test "AC19 EX9", e2e "AC19 AC41 AC43 EX9 EX25" |
| EX10 | 충족 | test "AC20 AC21 AC22 EX10", e2e "… EX10" |
| EX11 | 충족 | test "AC13 AC14 AC23 EX11", e2e "… EX11" |
| EX12 | 충족 | test "AC25 EX12" |
| EX13 | 충족 | test "AC26 EX13" |
| EX14 | 충족 | test "AC29 EX14" |
| EX15 | 충족 | test "AC4 AC11 EX15", verify e2e "AC17 AC11" |
| EX16 | 충족 | test "AC3 EX16", "AC30 EX16" |
| EX17 | 충족 | test "AC20 EX17", e2e "AC39: … Enter는 줄바꿈"(summary "Line1 Line2") |
| EX18 | 충족 | e2e "AC32 EX18", test "AC32 EX18" |
| EX19 | 충족 | e2e "AC33 AC42 EX19"(사유 있음 · 빈 사유) |
| EX20 | 충족 | e2e "AC34 EX20", test "AC34 EX20" |
| EX21 | 충족 | e2e "AC36 EX21", test "AC36 EX21" |
| EX22 | 충족 | e2e "AC35 EX22", verify "AC35 EX22" |
| EX23 | 충족 | e2e "AC1 AC27 EX23", verify "AC27 EX23" |
| EX24 | 충족 | e2e "AC38 EX24" |
| EX25 | 충족 | e2e "AC19 AC41 AC43 EX9 EX25" |
| EX26 | 충족 | e2e "AC20 … EX26" |
| EX27 | 충족 | e2e "AC37 AC44 EX27" |
| EX28 | 충족 | e2e "AC28 EX28" |

### 6장 엣지 케이스

| 상황 | 판정 | 근거 |
|---|---|---|
| 사유가 비었거나 공백만 | 충족 | AC19 |
| 사유에 HTML 특수 문자 | 충족 | test "AC29: summary에 입력 그대로", 사유는 화면 · 토스트에 출력되지 않는다 |
| 사유 길이 상한 | 충족 | AC18, AC32, AC20 |
| `lp` 역할 사용자 | 충족 | FND-001 몫. route.ts `lps: { frame: 'admin' }`(기존), 이 변경에서 바꾸지 않음 |
| [Revoke] 역할 범위 | 충족 | AC36 |
| 모달이 열린 채 역할 변경 | 충족 | AC37 |
| 거절 사유 겹침(판정 순서) | 충족 | `submitRevoke` 대상 → 입력 순서, AC33 테스트 |
| 요청자 자기 승인 | 범위 밖(APR-002) | 판정 대상 아님 |
| 이미 해제 대기인 LP | 충족 | AC14 |
| 모달 연 뒤 같은 LP 검토 중 요청 생김 | 충족 | AC34 |
| 모달 연 뒤 Revoked · 사라짐 | 충족 | AC33 |
| 모달 연 뒤 열린 오퍼 · 대여액 변경 | 충족 | test "AC34: 열린 오퍼 수 · 대여액이 바뀌어도", test "AC20: target과 payload는 제출 순간" |
| 두 번 누름 | 충족 | AC35 |
| 이미 Revoked인 LP | 충족 | EX5 |
| 제출 뒤 다시 그리는 시점 | 충족 | AC23 |
| 새로 고침 · 이동 · 재시작 | 충족 | AC38 |
| 모달 키보드 동작 | 충족 | AC39, AC42, AC43, AC44 |
| 긴 값 | 충족 | AC40 |
| LPS-002 전 [+ Register LP] | 충족 | AC28 |
| [Export CSV] 연달아 | 충족 | verify e2e "AC27 EX23" |
| 외부 호출 실패 | 충족 | 외부 호출 없음(diff에 fetch 등 없음) |
| lpList 비어 있음 | 충족 | AC30 |
| LP가 매우 많음 | 충족 | AC31 |
| 형식 이탈 | 범위 밖(5.1) | 판정 대상 아님 |
| "Enter a reason" 뒤 | 충족 | AC19, AC41, AC43 |

### 미결 질문 답(Q1~Q17)

| 질문 | 판정 | 근거 |
|---|---|---|
| Q1 | 충족 | 형식 이탈 처리 코드 없음(5.1대로) |
| Q2 | 충족 | AC10 |
| Q3 | 충족 | AC27 |
| Q4 | 충족 | AC30, AC31 |
| Q5 | 충족 | AC33, AC34, AC35 |
| Q6 | 충족 | AC18, AC20, AC32 |
| Q7 | 충족 | AC33, AC36, AC37 |
| Q8 | 충족 | bigint 최소 단위 합산, 표시 때 한 번 반올림(verify "AC4 Q8") |
| Q9 | 충족 | Active · Matured `sup` 합(요약 · 표 · 배너), 칸 이름 "Lending (active)" 유지 |
| Q10 | 충족 | AC23 |
| Q11 | 충족 | AC38 |
| Q12 | 충족 | AC39 |
| Q13 | 충족 | AC28 |
| Q14 | 충족 | AC40 |
| Q15 | 충족 | AC28 |
| Q16 | 충족 | AC41 |
| Q17 | 충족 | AC39, AC42, AC43, AC44 |

### 공통 기준(specs/_baseline.md)

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | `npm test` 1417/1417 |
| B2 | 충족 | `npm run lint`(tsc) 통과 |
| B3 | 충족 | 기존 함수 · 테스트 수정 없음(아래 "기존 코드 수정" 참고) |
| B10 | 충족 | e2e "B10", "AC40 B11"(1280px) |
| B11 | 충족 | e2e "AC40 B11"(400px) |
| B12 | 충족 | e2e 각 테스트의 `errors` 빈 배열 확인 |
| B13 | 충족 | verify e2e "B13 AC27 AC16 AC20 AC21", "B13 AC24 AC39" |
| B14 | 충족 | verify e2e "B14"(라이트 · 다크) |
| B22 | 충족 | lib/lps.ts `toMicro` bigint 합산(이 화면에도 적용, Q8) |

## 인터페이스 불일치

없음. 요청 필드(`type` "lp_revoke", `target` "{inv} · {name}", `summary`, `payload` `{ inv }`, `id` · `by` · `at` · `status`), 입력 id `lr2`(maxlength 500), 화면 이름 `lps`가 5장과 같다. 데이터 필드 추가 · 변경 없음.

## 스펙 밖 변경

없음.
- styles.css 추가 규칙은 AC40(말줄임 · 제목 한 줄), AC15(안내 문구), B10 · B11(칸 여백 · 머리 줄바꿈, 배너 줄바꿈)에 연결된다.
- app.ts [Revoke] 동작의 "누르는 순간 조건 재확인" 분기는 스펙이 정하지 않은 동작이라 아래 스펙 질문 1에 적었다.

## 기존 코드 수정

없음. web/app.ts는 import 2줄과 파일 끝 추가뿐이다. 기존 함수 · 기존 테스트는 바뀌지 않았다.

## 제외 항목 침범

없음. [+ Register LP]는 빈 동작, [Export CSV]는 토스트만 보이고 파일은 만들지 않는다. By market · LP Detail · 승인 처리 · 계정 발급 코드는 없다.

## 스펙 질문

1. 화면을 그린 뒤 데이터가 바뀌어, [Revoke]를 누르는 순간 그 LP가 lpList에 없거나 AC14 조건을 잃었으면 어떻게 합니까? 지금 구현(web/app.ts `registerAction(LPS_ACTIONS.revoke, …)`의 `!x || !canRevoke` 분기)은 모달을 열지 않고 목록을 다시 그린 뒤 포커스를 둡니다. 토스트는 없습니다. 스펙은 모달을 연 뒤의 변경(AC33, AC34)만 정했습니다.
2. `sup`이 소수 6자리를 넘으면 `toMicro`가 예외를 던져 화면이 그려지지 않습니다. 이 값이 5.1의 "형식 이탈"에 들어가는지 확인해 주십시오.

## 사람 확인 요청

없음

## 변이 분류 이의

| 변이 위치 | 결과가 달라지는 입력 | 맞는 분류 |
|---|---|---|
| web/app.ts:1295:46 `focusAfterRevoke` 본문 `{}`, 1302:7 `if (false) a.blur()`, 1302:35 `a === document.body` | 화면을 그린 뒤 `state.data.lpList[0].st = 'Revoked'`로 바꾸고(다시 그리지 않음) `#role`에 포커스를 둔 채 INV-L001 [Revoke]를 스크립트로 `click()`한다. 원래 코드는 [Revoke] 동작의 재확인 분기에서 `focusAfterRevoke`가 `#role`을 blur해 포커스가 `document.body`로 간다. 변이에서는 포커스가 `#role`에 남는다. 제출 경로에서는 결과가 같다(포커스가 있던 모달 요소가 DOM에서 빠진다) | 나. 이 경로는 스펙이 정하지 않은 동작이다(스펙 질문 1) |

나머지 "다" 변이(lps.ts:85 ×2, views/lps.ts:58 ×2, app.ts:1290 ×2, 1296 ×4, 1297 ×2, 1302의 `true` · `||` · `&& true`, 1320:13, 1321:7, 1329 ×2, 1339:7, 1341:22)는 코드에서 직접 확인했고 결과가 같다.

## 검증 agent에게 요청할 사항

없음

## 개발 agent에게 요청할 수정 사항

없음
