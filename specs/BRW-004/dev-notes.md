# BRW-004 개발 노트

## AC별 구현 위치

공통 파일
- 계산: `web/lib/position.ts`(새 파일). 복귀 상환액 `repayToMax`, 추가 담보 `addCollateralToMax`, 게이지 위치 `gaugePos` · `gaugeLtvPos`, 오라클 배지 `positionOracleBadge`, History 사건 글자 `eventText`, 사건 목록 `eventsOf`, 탭 `POS_TABS`. LTV · Grade · 청산가 · 대비 % · 알림 단계 · 재발송 표시 조건 · 재발송 기록은 BRW-001 · BRW-002의 `web/lib/borrow.ts`(`ltvOf`, `gradeOfPosition`, `liqPriceOf`, `liqGapPct`, `alertLevel`, `canResend`, `applyResend`, `fmtRatio`, `fmtDec`, `ddayLabel`)를 그대로 쓴다. D-day · 만기 경과는 `web/lib/dashboard.ts`의 `dday` · `matured`(D30)
- 화면: `web/views/position.ts`(새 파일). `positionHtml`, `posBannerText`, `posSubLine`, `POS_IDS`, `POS_ACTIONS`, `POS_TEXT`, `POS_HISTORY_COLUMNS`. 모달 안내 문구는 BRW-002의 `resendDesc`(`web/views/borrow.ts`)를 그대로 쓴다
- 공통 부품(Q10 ⑤, D27): `web/views/components.ts`에 `banner()`, `gauge()`를 더했다. `web/styles.css`에 `.banner.bad/.neu/.ok`, `.gauge` · `.g-*`(기존 `--ok`, `--neu`, `--warn`, `--bad`, `--panel`, `--ink`, `--head` 토큰, 라이트 · 다크)와 Position Detail 스타일(`.pos-card`, `.pos-history td.c-detail` 줄바꿈)을 더했다
- 연결: `web/app.ts` 끝에 `registerView('position', { tabs: POS_TABS, … })`, 동작 `pos-back`(→ `navigate('borrow')`), `pos-resend`(누르는 순간 재판정 → FND-001 `reasonModal` → `applyResend` → 토스트 → 다시 그림 → 포커스 `focusAfterPosResend`)

단위 테스트: `test/brw-004.test.ts`, `test/brw-004-html.test.ts`(예시 데이터 화면 HTML 전체 비교), `test/brw-004-change.test.ts`(스펙 변경 Q24~Q33 항목). E2E: `e2e/brw-004.test.ts`

| AC | 구현 | 단위 테스트(이름의 AC ID) | E2E |
|---|---|---|---|
| AC1 | views `headHtml` 제목 · Status 배지 | AC1 AC2 AC3 EX1, AC1 AC2 EX11, AC1(Liquidated) | AC1 AC4 … EX1~EX4 |
| AC2 | `gradeOfPosition` + `GT` | AC2 …, EX8, EX15, EX35 | |
| AC3 | `p.hold` 배지 | EX1, EX8 | |
| AC4, AC5 | `posSubLine`, `ddayLabel`(D30) | AC4 AC5 EX2 EX14, EX15, EX35 | AC1 AC4 … |
| AC6, AC52 | app.ts `pos-back` → `navigate('borrow')` | AC6 AC40 | AC6 AC52 |
| AC7~AC12 | `canResend`(BRW-002) | AC7, AC8, AC9 AC12, AC10(EX6 EX8 EX16 EX17 EX21), AC11, AC12 | |
| AC13~AC17 | `posBannerText` / `bannerText`, `repayToMax`, `addCollateralToMax`, `banner()` | AC13, EX3, EX8, EX9, EX10, EX14, AC14, AC17(0.00), AC17 AC48 | AC1 … |
| AC18, AC50 | `registerView` tabs + FND-001 `resolveTab` · `setTab`(replace) | AC18 AC40, AC18 AC50 EX32 | AC19 AC50 AC53, AC18 AC50 EX32 |
| AC19 | 탭은 본문만 바꾼다 | AC19 | AC19 AC50 AC53 |
| AC20~AC23, AC55 | `overviewHtml` | AC20 AC22 AC23 EX4, EX11, AC21, AC22 AC55, EX12 EX13, AC23(장외) | |
| AC24, AC25, AC46, AC47 | `gauge()`, `gaugePos`, `gaugeLtvPos` | EX5, EX18, EX25, AC24(반올림 없음), EX24 | AC46 B14(라이트 · 다크 토큰 색) |
| AC26~AC28, AC60 | `historyHtml`, `eventText`, FND-001 `table(…, 'No events')` | EX7, EX11, AC27, AC26, AC28, AC60 | AC60 B10 B11(1280 · 400px) |
| AC29 | 모든 값 `esc()` | AC29 2개 | |
| AC30~AC36 | app.ts `pos-resend` + FND-001 `reasonModal` + `applyResend` | AC30, AC31, AC32, EX19, EX20 | AC30~AC36 EX19, AC32 EX20 EX30 |
| AC37, AC54 | FND-001 모달(Cancel · ✕ · Esc, 포커스 가둠, Enter 무시) | | AC37 AC54 |
| AC38, AC44 | FND-001 `applyReason`의 `applied` 막기, 재발송 횟수 제한 없음 | AC38 AC44 | AC38 |
| AC39 | 그 요소를 그리지 않음 | AC39 | |
| AC40 | `POS_IDS` | AC40, AC18 AC40, AC6 AC40 | |
| AC41 | 계산이 오라클 상태를 보지 않음 | AC41 | |
| AC42 | 역할 검사 없음 | AC42 | AC42 |
| AC43, AC57 | `applyResend`(실행 순간 재판정, `events[id] ?? []`) | AC43 EX31, AC57 EX36 | AC43 AC59 EX31, AC43 AC59(not found), AC57 EX36 |
| AC45 | `gradeOfPosition`(평가액 0 → Liquidatable), `alertLevel`(2), `ltvOf` null, `addCollateralToMax` 가격 0 → null | EX22, EX23, AC10 AC45 | |
| AC48, AC49 | 정확한 유리수 · `fmtRatio`(절반은 0에서 먼 쪽, 음수 0 없음) | EX26, EX27, EX28, EX29, EX34, AC17 AC48 | |
| AC51 | 상태는 메모리, FND-001 `navigate`/`onLocation`이 모달을 닫음 | | AC51 |
| AC53 | 탭 button + FND-001 `setTab` 포커스 | | AC19 AC50 AC53 |
| AC56 | FND-001 `notFoundHtml`(주소 해석 시), 다시 그릴 때 포지션이 없으면 `positionHtml`이 같은 안내 | AC56 EX33, AC29 AC56 | AC56 EX33 |
| AC58, AC59 | app.ts `pos-resend` 누를 때 재판정, `focusAfterPosResend` | AC58 | AC58 AC59 EX37, AC43 AC59 2개 |
| AC61 | views `overviewHtml`(LTV · 게이지는 상태를 보지 않는 `ltvOf`), `gradeOfPosition`(Active 아니면 없음) | (brw-004-change) AC61 EX38, AC61(Repaid) | |
| AC62 | views `overviewHtml` · `bannerText`의 `${c.max}%` 등 템플릿 문자열(String 변환) | (brw-004-change) AC62 EX40, AC62 | |

스펙 변경 회차에 더한 자기 테스트(`test/brw-004-change.test.ts`): AC10 EX39, AC10(평가액 0), AC23(Market closed neu), AC40, AC46 EX24(네 경계선), AC47 EX24(6등분 칸 · 정렬), AC55 EX22 EX34(`GT[Grade]` 배지), AC57(거절 사유 두 가지), AC61 EX38, AC61(Repaid), AC62 EX40, AC62

## 실행한 명령과 결과

### 최초 개발 회차

- `npm run typecheck`: 통과
- `npm run lint`: 통과
- `npm test`: 730개 통과, 실패 0(새 `test/brw-004.test.ts` 73개, `test/brw-004-html.test.ts` 3개 포함)
- `npm run e2e`(빌드 포함): 420개 모두 통과(새 `e2e/brw-004.test.ts` 18개 포함)
- `npx stryker run --mutate web/lib/position.ts,web/views/position.ts,web/views/components.ts:154-196`: 1차 89.30%(기준 미달). 같은 뜻인 분기(`ceilDiv`의 `n > 0n`, `r.n === 0n` 조기 반환, 도달하지 않는 `?? 'neu'` · `?? ''`)를 걷어 내고 화면 HTML 전체 비교 테스트(`test/brw-004-html.test.ts`)를 더한 뒤 2차 95.75%(293개 중 13개 살아남음, lib 92.23, views/position 97.06, components 100). 남은 것은 계약 밖 경우(마켓 · 담보 · 가격 없음의 throw와 문구), 같은 뜻 변이(`repayToMax`의 `n > 0n` → `>=`, 청산가 `lp && gap` → `||`), `e[i] ?? ''` 기본값이다
- 브라우저 확인(E2E로): 1280px · 400px에서 Detail 칸 600자 공백 없는 문자열이 칸 안에서 줄바꿈되고 문서 · 본문 · 카드 가로 스크롤 없음(1280px은 `.table-wrap` 안도 없음). 콘솔 오류 없음

### 기존 E2E 단언 수정(빈 자리를 가정한 단언)

Position Detail 화면이 빈 자리("Not built yet.", 탭 없음, 제목 "Borrow")였던 것을 가정한 기존 개발 E2E 단언 세 곳을 이 스펙(AC1, AC18)에 맞게 고쳤다. EARN-004가 Vault Detail을 채우며 같은 방식으로 고친 선례(`dd53763`)를 따랐다. 검증 담당 테스트(`*-verify*`)는 고치지 않았다.
- `e2e/brw-001.test.ts` "AC32: Position 링크 클릭 …": "Not built yet." 단언 → 상세 제목 `POS-0066` 단언
- `e2e/fnd-001-change.test.ts` "AC105 AC112 EX40 EX41": 탭 없는 화면 목록에서 `#/position/POS-0091`을 뺐다(BRW-004 AC18이 탭을 등록)
- `e2e/fnd-001.test.ts` "AC16 AC17 AC20 AC21 AC81 EX9~EX12": `/position/POS-0091`의 제목 기대값을 `POS-0091`로(BRW-004 AC1)

### 스펙 변경 회차(Q24~Q33 반영)

- `npm test`: 756개 통과, 실패 0(새 `test/brw-004-change.test.ts` 12개 포함)
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run e2e`(빌드 포함): 424개 모두 통과
- 소스 코드를 바꾸지 않아 변이 테스트는 다시 돌리지 않았다

## 스펙 변경 조치 내역

확인 명령: `git diff 9590f46 HEAD -- specs/BRW-004/spec.md`. 모든 답이 "현재 구현대로"여서 소스는 바꾸지 않았다.

| 스펙 항목 | 조치 |
|---|---|
| AC10(숫자로 읽을 수 없는 k, Q25), EX39 | 테스트만 추가(`canResend`의 `Number(t.slice(6))` NaN → 숨김) |
| AC23(Market closed neu, Q28) | 테스트만 추가 |
| AC40(근거 `[추정]` → `[답변 Q33]`) | 테스트만 추가(id 이름 고정) |
| AC46(네 경계선, Q29), EX24 | 테스트만 추가 |
| AC47(6등분 칸 · 정렬, Q30), EX24 | 테스트만 추가(HTML grid와 `styles.css` 정렬 규칙) |
| AC55(`GT[Grade]` 배지, Q31), EX22, EX34 | 테스트만 추가 |
| AC57(거절 사유 두 가지, Q26), 6장 "일부만 바뀔 수 있음" 행 | 테스트만 추가 |
| AC60(1280px · 400px 판정 폭, Q32), 6장 | 변경 없음. 기존 E2E `e2e/brw-004.test.ts` "AC60 B10 B11"이 두 폭에서 문서 · 본문 · 카드 가로 스크롤 없음, 1280px `.table-wrap` 안 스크롤 없음을 이미 검사한다 |
| AC61(Repaid · Liquidated인데 `debt` > 0, Q24), EX38, 6장 | 테스트만 추가 |
| AC62(단계값 원값 표시, Q27), EX40, 6장 | 테스트만 추가 |
| 0장 검토 요약 | 변경 없음(문서 요약) |

## 테스트 이의

없음

## 검증 담당에게 알릴 것

없음

## 구현에서 정한 사항

- 모달 Apply now 뒤 포커스(AC54, AC59): FND-001 공통 모달은 `onApply` 뒤에 닫으며 연 버튼(`pos-resend`)으로 포커스를 돌리고, 그 버튼이 없으면 돌리지 않는다. 그래서 `onApply`에서 `queueMicrotask`로 모달이 닫힌 뒤 `pos-resend` → `pos-back` → (not found) 옮기지 않음 순으로 포커스를 정한다. FND-001 함수는 바꾸지 않았다
- 다시 그린 사이 포지션이 데이터에서 없어진 경우: 주소 해석(`route.notFound`)은 화면을 열 때만 하므로, `positionHtml`이 포지션을 못 찾으면 FND-001 `notFoundHtml('position', id)`를 그대로 돌려준다(AC56, AC58, AC59 ③)
- History Detail 칸은 `min-width:160px`에 `overflow-wrap:anywhere`로 둔다(최소 폭 값은 스펙이 정하지 않았다. 400px에서 `.table-wrap` 안 가로 스크롤 허용은 이제 AC60이 정했다)

## 스펙과 다르게 구현한 부분

없음
