# LPS-001 개발 노트

## AC별 구현 위치

구현 파일
- 계산: `web/lib/lps.ts` (`lpKey`, `isOpenOffer`, `isLending`, `toMicro`, `supplyRows`, `lpStat`, `lendingText`, `lendingMText`, `lpsSummary`, `revokePending`, `canRevoke`, `revokeTitle`, `revokeBanner`, `isBlankReason`, `revokeSummary`, `revokeTarget`, `submitRevoke`, `LPS_TEXT`, `LPS_REASON_MAX`)
- 화면: `web/views/lps.ts` (`lpsHtml`, `revokeBody`, `LPS_IDS`, `LPS_ACTIONS`, `LPS_COLUMNS`)
- 연결: `web/app.ts` "LPS-001" 절(`registerView('lps')`, Export CSV, Register LP, Revoke 열기, 제출, `focusAfterRevoke`)
- 스타일: `web/styles.css` "Liquidity Providers(LPS-001)" 절

테스트 파일: 단위 `test/lps-001.test.ts`, E2E `e2e/lps-001.test.ts`

| AC | 구현 위치 | 테스트 |
|---|---|---|
| AC1 | views `lpsHtml`(FND-001 `pageHead`, `button`) | 단위 "AC1", E2E "AC1 AC27 EX23" |
| AC2, AC3, AC4 | lib `lpsSummary`, `lpStat`, `toMicro`, `lendingMText`; views `statsHtml` | 단위 "AC2 AC3 AC4 EX1", "AC2: 검토 중…", "AC3 EX16", "AC3: 상태 무관…", "AC4 AC11 EX15", "AC4 AC11: 합산은 최소 단위…", "AC4 AC11: Matured…" |
| AC5, AC6, AC7 | views `lpsHtml`, `LPS_COLUMNS`(FND-001 `table`) | 단위 "AC5 AC6 AC7 EX2" |
| AC8~AC11 | views `rowHtml`, `clipCell`; lib `lpStat`, `lendingText` | 단위 "AC8~AC14 EX3", "AC8~AC14 EX4", "AC9 AC10 AC13 AC14 EX5", "AC10: enter 명단은 읽지 않는다" |
| AC12 | lib `revokePending` | 단위 "AC12 EX6" |
| AC13, AC14 | views `statusBadge`, `rowHtml`; lib `canRevoke` | 단위 "AC13 AC14 AC23 EX11", "AC9 AC10 AC13 AC14 EX5" |
| AC15 | views `lpsHtml`, lib `LPS_TEXT.note` | 단위 "AC15" |
| AC16 | app.ts `LPS_ACTIONS.revoke`; lib `revokeTitle` | 단위 "AC16 AC17 EX7", "AC16 AC17 EX8", E2E "AC16 AC17 AC18 AC39 EX7" |
| AC17 | lib `revokeBanner`; views `revokeBody` | 단위 "AC16 AC17 EX7/EX8", E2E "AC16 AC17 AC18 AC39 EX7" |
| AC18 | views `revokeBody` | 단위 "AC18", E2E "AC16 AC17 AC18 AC39 EX7" |
| AC19 | lib `submitRevoke`, `isBlankReason`; app.ts 제출 동작 | 단위 "AC19 EX9", E2E "AC19 AC41 AC43 EX9 EX25" |
| AC20, AC22 | lib `submitRevoke`, `revokeSummary`(공통 `newReq`) | 단위 "AC20 AC21 AC22 EX10", "AC20 EX17", "AC20: target과 payload…", E2E "AC20 AC21 AC22 AC23 AC42 EX10 EX11 EX26", "AC39: Tab…"(줄바꿈 summary) |
| AC21 | app.ts 제출 동작(`requestCreatedToast`, `closeModalInternal`) | E2E "AC20 AC21 AC22 AC23 AC42 …" |
| AC23 | app.ts 제출 뒤 `render()` | 단위 "AC13 AC14 AC23 EX11", E2E "AC20 AC21 AC22 AC23 AC42 …" |
| AC24 | app.ts 공통 모달 닫기(`data-modal`, Esc) | E2E "AC24 AC39" |
| AC25, AC26 | views `rowHtml`, lib `lpsSummary` | 단위 "AC25 EX12", "AC26 EX13" |
| AC27 | app.ts `LPS_ACTIONS.csv` | E2E "AC1 AC27 EX23" |
| AC28 | app.ts `LPS_ACTIONS.register`(빈 동작) | 단위 "AC1"(disabled 아님), E2E "AC28 EX28" |
| AC29 | views(`esc`), app.ts 토스트(textContent), lib `submitRevoke`(summary 입력 그대로) | 단위 "AC29 EX14", "AC29: 사유의 HTML…", E2E "AC29" |
| AC30 | views `lpsHtml`(FND-001 `table` 빈 표) | 단위 "AC30 EX16", "AC3 EX16" |
| AC31 | views `lpsHtml` | 단위 "AC31" |
| AC32 | views `revokeBody`(maxlength 500), lib `revokeSummary` | 단위 "AC32 EX18", E2E "AC32 EX18" |
| AC33 | lib `revokeTarget`, `submitRevoke`; app.ts 제출 동작 | 단위 "AC33 EX19", E2E "AC33 AC42 EX19", "AC33 AC42: …사라지면…" |
| AC34 | lib `submitRevoke`(잠금 · 동시 변경을 막지 않음) | 단위 "AC34 EX20", "AC34: 열린 오퍼 수…", E2E "AC34 EX20" |
| AC35 | app.ts 제출 동작(첫 누름에서 disabled, 모달 닫음) | E2E "AC35 EX22" |
| AC36 | views `rowHtml`(역할 조건 없음), 공통 `newReq`(by) | 단위 "AC36 EX21", E2E "AC36 EX21" |
| AC37, AC44 | FND-001 `setRole`(`closeModalInternal(false)`) | E2E "AC37 AC44 EX27" |
| AC38 | FND-001 메모리 상태 · `onLocation` | E2E "AC38 EX24" |
| AC39 | FND-001 공통 모달(첫 입력 칸 포커스, Tab 가둠, Esc, 바깥 클릭 무시, 연 버튼 포커스, textarea Enter 허용) | E2E "AC16 AC17 AC18 AC39 EX7", "AC24 AC39", "AC39: Tab…" |
| AC40 | views `clipCell`; app.ts Revoke 열기(제목 `title`, `clip-1`); styles.css | 단위 "AC40", E2E "AC40 B11" |
| AC41, AC43 | app.ts 제출 동작(invalid면 버튼 유지, 사유 칸 포커스) | E2E "AC19 AC41 AC43 EX9 EX25" |
| AC42 | app.ts `focusAfterRevoke` | E2E "AC20 … AC42 …", "AC33 AC42 EX19", "AC33 AC42: …사라지면…" |

## 실행한 명령과 결과

- `npm test`: 통과(1406 tests, fail 0)
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run build`: 통과
- `npm run e2e`: 통과(720 tests, fail 0)
- `npx stryker run --mutate web/lib/lps.ts,web/views/lps.ts`: 변이 점수 96.68(기준 90 이상). 211개 중 204 killed, 7 survived(`toMicro`의 형식 이탈 예외 2건(구현에서 정한 사항이라 테스트로 고정하지 않음), 요약 묶음 `stats` 감싸기 글자 2건, 표 칸 class 이름 3건)

## 테스트 이의

없음

## 검증 담당에게 알릴 것

- AC42의 "다시 그린 표에 같은 `inv`의 [Revoke]가 있으면 그 버튼에 포커스" 분기는 제출(AC20)이나 대상 변경(AC33)으로 닫힌 직후에는 실제로 생기지 않는다(제출 뒤에는 해제 대기, 대상 변경 뒤에는 Approved가 아니거나 lpList에 없음). 구현(`focusAfterRevoke`)은 분기를 갖고 있지만 E2E는 `document.body` 쪽만 확인한다.
- [Revoke]를 누를 때 데이터가 이미 바뀌어 조건이 맞지 않는 경우(아래 "구현에서 정한 사항")는 테스트로 고정하지 않았다.

## 구현에서 정한 사항

- 화면을 그린 뒤 데이터가 바뀌어 [Revoke]를 누르는 순간 그 LP가 없거나 [Revoke] 조건(AC14)이 맞지 않으면 모달을 열지 않고 목록을 다시 그린다. 포커스는 AC42와 같은 규칙(같은 `inv`의 [Revoke], 없으면 body)을 쓴다. 스펙은 모달을 연 뒤의 변경만 정했다. 다른 화면(EARN-002, BRW-002)의 같은 경우 처리와 맞췄고, 요청을 만들 수 없는 모달을 보이지 않는 쪽이 보수적이다.
- `sup`을 USDC 최소 단위 정수로 바꿀 때 소수 6자리를 넘는 값은 예외를 던진다(`toMicro`). 5.1에 따라 형식 이탈은 앞단이 보장하므로 이 화면에서 반올림하거나 버리지 않는다.
- 표 칸 말줄임 폭(LP · Shown 200px, KYB 120px, Wallet 160px)과 칸 안쪽 여백은 1280px에서 초기 데이터가 잘리지 않고 표가 `.table-wrap` 안에 맞게 정했다.
- [Revoke] 버튼은 고정 id 없이 `data-action="lps-revoke"`, `data-value="{inv}"`로 구분한다(입력 컨트롤이 아니라 고정 id 규칙 대상이 아니고, `inv`가 id 문자 제약을 넘을 수 있다). 모달 닫힘 뒤 포커스 복귀는 FND-001 공통 모달이 이 값으로 다시 찾는다.

## 스펙과 다르게 구현한 부분

없음
