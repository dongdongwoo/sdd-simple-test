판정: PASS
회차: 1
차수: 1

# LST-002 정합 체크 리포트 (보강 차수 1)

- 기준: 보강된 spec.md 전체(AC1~AC56, EX1~EX39, 6절 엣지 케이스, Q1~Q31), `git diff main...HEAD -- . ':(exclude)specs'`
- 변경 파일 13개: web/app.ts, web/lib/requestChange.ts, web/views/requestChange.ts, web/styles.css, test/lst-002.test.ts, test/lst-002-verify.test.ts, test/lst-002-change.test.ts, test/lst-002-verify-change.test.ts, e2e/lst-002.test.ts, e2e/lst-002-verify.test.ts, e2e/lst-002-change.test.ts, e2e/lst-002-verify-change.test.ts, e2e/lst-001.test.ts
- 이전 차수 이후 제품 코드 변경은 web/lib/requestChange.ts뿐이다(`decimalCount`의 지수 표기, `valueDecimals`, `isBlankNum`, 판정 함수의 빈 칸 조건). app.ts · views · styles.css는 이전 차수와 같아 다시 읽고 새 AC(AC42 · AC47 · AC51~AC55)와 대조했다.
- 직접 실행: `npm test` 1542/1542 통과, `npm run typecheck` 통과, `npm run e2e` 853/853 통과
- 약어: lib = web/lib/requestChange.ts, view = web/views/requestChange.ts, U = test/lst-002.test.ts, UV = test/lst-002-verify.test.ts, UC = test/lst-002-change.test.ts, UVC = test/lst-002-verify-change.test.ts, E = e2e/lst-002.test.ts, EV = e2e/lst-002-verify.test.ts, EC = e2e/lst-002-change.test.ts, EVC = e2e/lst-002-verify-change.test.ts

## 대조표

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | view `rcTabsHtml`, `rcFootHtml`; app.ts `onRequestChange`(제목 RC_TEXT.title, ✕에 `rc-close`) | E "AC1 AC3 AC4 …", U "AC1" | 제목·✕·탭 3개 순서·aria-selected·Borrow limits 없음·Cancel/Submit 글자 |
| AC2 | 충족 | view(영향 미리보기 없음) | E "AC2", U "AC2" | 세 탭 모두 "Impact preview" 없음 |
| AC3 | 충족 | lib `approvedCollat`, view `collatFields` | E "AC1 …", U "AC3", UV "AC3 AC4" | 승인 담보만 collat 순서 |
| AC4 | 충족 | lib `defaultCollat` | E "AC1 …", U "AC4", UV "AC3 AC4" | 잠기지 않은 첫 승인 담보 BUIDL |
| AC5 | 충족 | view `collatFields`, lib `initialForm` | E "AC1 …", U "AC5" | 라벨 순서, 35/40/46 |
| AC6 | 충족 | app.ts `onRcCollat` → `renderRcPane` | E "AC6 AC16 EX2 EX3", EV "AC28 AC6 B13", U "AC6" | 이전 입력 사라짐, 잠금·검사 배너 새 담보 기준 |
| AC7 | 충족 | lib `evalCollat`, `checkBanner`; view `rcCheckHtml`(ok/bad) | E "AC7 AC12 …", U "AC7 …", UV 불변식 | 통과/실패 글자와 배너 종류 |
| AC8 | 충족 | view `globalFields`, lib `initialForm` | E "AC8 AC11 AC15 …", EV "AC29", U "AC8" | 0.5/0/0x7d1e…a930, 숫자 칸 type |
| AC9 | 충족 | lib `feeToValue` → settings.ts `walletOf`(전체 일치, 대소문자 무시, trim) | U "AC9 …", UV 불변식 AC9, E "AC9 AC30 AC46 EX13" | 대소문자·공백·앞 일부 불일치 |
| AC10 | 충족 | view `globalFields` | E "AC10 AC11 AC32 …", U "AC10" | 1000/10000, 라벨 순서 |
| AC11 | 충족 | lib `evalGlobals`, `checkBanner` | U "AC11 …", UV 불변식 | 통과면 전부, 실패면 실패 문구만 원래 순서 |
| AC12 | 충족 | app.ts `onInput` → `renderRcCheck` | E "AC7 AC12 …", U "AC12" | 키 입력마다 배너·Submit 갱신 |
| AC13 | 충족 | lib `request = changed && check.ok && !lock`, view `rcFootHtml` | U "AC13 …", E 다수 | 조건별 disabled |
| AC14 | 충족 | lib `evalCollat` changed(숫자 비교) | U "AC14 EX9", E "AC7 AC12 …" | 되돌리면 비활성 |
| AC15 | 충족 | lib `evalGlobals` g 계산 | U "AC15 EX14" | Fee recipient 정규화 값으로 비교 |
| AC16 | 충족 | lib `rcLock`(find), view `rcLockHtml`(탭 내용 맨 위) | U "AC16 EX20", E "AC16 AC17 EX20", E "AC6 AC16 …" | 배너 글자, 입력 가능, 비활성, 여러 건 중 첫 건 |
| AC17 | 충족 | lib `rcLock` 조건 | U "AC17", UV "AC16 AC17", E "AC16 AC17 EX20" | 다른 대상·상태·type 무잠금 |
| AC18 | 충족 | lib `submitRc` → requests.ts `newReq`; app.ts submit | U "AC18 …", E "AC18 …" | id·by·status·at·감사 기록, 맨 앞 추가, 모달 닫힘 |
| AC19 | 충족 | lib `rcTarget` | U "AC19 AC20 AC21 …" | 세 대상 글자 |
| AC20 | 충족 | lib `evalCollat`/`evalGlobals` payload | U "AC19 AC20 AC21 …", E 제출 테스트 | 바뀐 항목만 g |
| AC21 | 충족 | lib summary(`glv`, GL 이름) | U "AC19 AC20 AC21 …", UV "AC21" | 탭 항목 순서, ", " 연결 |
| AC22 | 충족 | app.ts submit(disabled, rc=null, 닫기) | E "AC18 …"(dblclick), UV 불변식 AC18 AC22 | 정확히 1건 |
| AC23 | 충족 | app.ts submit이 `rcForm`으로 `submitRc` 재판정, `RC_TEXT.stale` | E "AC23", EV "AC23 …", U "AC23", UV "AC23" | 거절 시 requests·seq.req 그대로, 토스트, 누른 시점 id·at |
| AC24 | 충족 | lib `submitRc`(설정 값 미변경) | U "AC18 …", E "AC18 …", UV 불변식 | collat·globals·setHist 동일 |
| AC25 | 충족 | view `data-modal="cancel"`, 공통 ✕ | E "AC25" | Cancel·✕ 각각 데이터 그대로 |
| AC26 | 충족 | app.ts `RC_ACTIONS.tab` → `initialForm` | E "AC26 AC40", U "R12 AC26", EVC "AC53 AC55 (나) AC26" | 현재 값·기본 담보로 다시 열림 |
| AC27 | 충족 | view `esc()`(입력 value, 잠금 배너) | E "AC27", U "AC27" | `b` 요소 0개 |
| AC28 | 충족 | 버튼·input·select, 공통 모달 | E "AC28 AC42 AC43", EV "AC28 AC6 B13" | 키보드만으로 전체 조작 |
| AC29 | 충족 | view `RC_IDS`, `rcTabId`, app.ts `rc-close` | EV "AC29", U "AC29" | 5.3 표 id 전부, maxlength 500 |
| AC30 | 충족 | app.ts `onRcFeeToChange`(change 때 다시 채움) | E "AC9 AC30 AC46 EX13" | 입력 중 글자 유지, 벗어나면 정규화 값 |
| AC31 | 충족 | lib `isBlankNum`(evalCollat 191줄, evalGlobals 209줄) | E "AC31 EX22 EX29", U "AC31 …" | "Enter a value", .bad, 다시 채우면 원래 배너 |
| AC32 | 충족 | lib `decimalCount`(지수 표기 없으면 글자), `RC_USDC_DECIMALS`, 판정 순서 | E "AC10 AC11 AC32 …", U "AC32 …", UV "AC32", UV "AC31 AC32" | 7자리 거절, 6자리 수용, 글자 기준, 빈 칸 우선 |
| AC33 | 충족 | lib `num`(값 그대로, 음수 0만 0), 요약 `glv` | U "AC33", U EX23, UVC "AC56 AC33" | payload 0.125, 요약 0.13%, LTV·요율 자릿수 제한 없음 |
| AC34 | 충족 | lib `defaultCollat`(`?? ok[0]`) | U "AC34 EX25", UV "AC34", EV "AC34 EX6 EX25" | 모두 잠기면 ACRED, 잠금 배너, 비활성 |
| AC35 | 충족 | lib `initialForm`(a undefined), view "No approved collateral", 칸 disabled | E "AC35", U "AC35" 2건, EC "AC42 AC47 AC55 (가)" | 칸 disabled, Submit 비활성, Fees·Minimums 영향 없음 |
| AC36 | 충족 | 역할 제한 없음, newReq가 by에 현재 역할 | E "AC36", U "AC36" | appr·co 제출, by 일치 |
| AC37 | 충족 | view(도움말 없음) | U "AC37", EV "AC37" | "Examples" 없음 |
| AC38 | 충족 | settingsCheck 범위 원소 + `checkBanner` | E "AC38 EX24 EX27", U "AC38 …", UV "AC38" | -5, 100, 0·100 경계 |
| AC39 | 충족 | settingsCheck(LST-001) 그대로 | EV "AC39", U "AC39", UV "AC39 EX2" | Active 없음 100, 만기 지난 Active 포함 |
| AC40 | 충족 | app.ts tab 동작 `value === s.kind` 무시 | E "AC26 AC40", EV "AC40", EVC "AC52 AC40" | 클릭·Enter·Space 모두 그대로 |
| AC41 | 충족 | view `maxlength="500"`, lib `feeToValue` 줄바꿈 → 공백 | E "AC41", EV "AC41 AC9", U "AC41" | 500자, "ab\ncd" → "ab cd" |
| AC42 | 충족 | FND-001 공통 모달(첫 폼 컨트롤 포커스, 가두기, Esc, 바깥 클릭 무시, 포커스 복귀) | E "AC28 AC42 AC43", E "AC42", EV "AC42 Q16", EC "AC42 AC51", EC "AC42 AC47 AC55 (가)", EVC "AC42 AC55 (가) B13" | 승인 담보 있으면 `rca`, 없으면 `rc-close`, 가두기, Esc 뒤 [Request change] 포커스 |
| AC43 | 충족 | app.ts 공통 `onKeydown` | E "AC28 AC42 AC43", EV "AC43" | Enter·IME 중 Enter 무동작 |
| AC44 | 충족 | 메모리 state, FND-001 hashchange 닫기 | E "AC44" | 새로 고침 뒤 초기값, 주소 변경 시 닫힘 |
| AC45 | 충족 | app.ts `onInput`(조합 중 건너뜀), `onCompositionEnd` | E "AC45" | 조합 중 미판정, compositionend 뒤 판정 |
| AC46 | 충족 | app.ts `renderRcCheck`(#rc-check, Submit만 갱신) | E "AC46", E "AC9 AC30 AC46" | 커서 위치·포커스 유지 |
| AC47 | 충족 | lib `evalCollat` 190줄(`!c` → check null), view `rcCheckHtml(null)` = '' | UC "AC47", EC "AC42 AC47 AC55 (가)", U "AC35: … 검사 배너도 잠금 배너도 없다" | 배너 0개, "No approved collateral" |
| AC48 | 충족 | lib `num`(`v === 0 ? 0 : v`), 지수 표기 `decimalCount`(-0 → "0" → 0자리) | UC "AC48 EX30 EX38", UVC 불변식 AC48, UVC "AC50 AC48", EC "AC48 EX30 EX38" | "-0"·"-0.0"·"-0e0" 배너·요약·payload 0, `Object.is(fee, -0)` 거짓, 세 탭 모든 숫자 칸 |
| AC49 | 충족 | view `numInput`(`type="number" step="any"`), lib `isBlankNum`(빈 칸 또는 `!Number.isFinite`) | UC "AC49 EX37", UVC 불변식 AC49, EC "AC49 EX37" | "1.2.3"·"abc"(단위), "1e400"·"1e"·"1-"(브라우저) → "Enter a value", 비활성, type·step 속성 검사 |
| AC50 | 충족 | lib `decimalCount`(`/[eE]/`면 `valueDecimals(Number(raw))`), `valueDecimals` | UC "AC50 …", UVC "AC50 …", UVC 불변식, EC "AC50 …", EVC "AC50 AC32" | 1e-7·1.5e-6·1E-7 거절, 1.5e-5·1.50e-5·1e2 수용, 1e-400 → Minimums are positive 실패, 제출 요약·payload |
| AC51 | 충족 | app.ts tab 동작 `rcTabId(value).focus()`, `onRcCollat`의 `rca.focus()` | EC "AC42 AC51", EVC "AC53 AC6 AC51" | 탭 전환 뒤 새 탭 버튼, 담보 변경 뒤 `rca` |
| AC52 | 충족 | view `rcTabsHtml`(`<button role="tab" aria-selected>`, data-action `rc-tab`; FND-001 본문 탭 전환 미사용) | EC "AC52", EVC "AC52 AC40" | role·aria-selected, Tab 이동, Enter·Space, location.hash·#view 그대로 |
| AC53 | 충족 | lib `initialForm(…, a)`(승인 담보 중에서만 찾음, 없으면 빈 상태), app.ts `onRcCollat` | UC "AC53 AC55 EX39", UVC "AC53 AC6", EC "AC53 AC55 (나) EX39", EVC "AC53 …" 2건 | 승인 담보면 현재 값, 승인 아님·collat에서 빠짐이면 빈 상태 |
| AC54 | 충족 | lib `feeToValue`("" → 불일치), settingsCheck 지갑 원소 | UC "AC54 EX33", UVC "AC54 AC56", EC "AC54 AC56 EX33 EX36" | "", "   ", "\n" → 불일치 문구, 다른 실패와 이음, 비활성 |
| AC55 | 충족 | view `collatFields`(`none`이면 선택 상자 대신 "No approved collateral", 칸 빈 값·disabled), lib `evalCollat`(lock·check 없음) | EC "AC42 AC47 AC55 (가)", EC "AC53 AC55 (나) EX39"(Tab → rc-close, Shift+Tab → rc-cancel, 포커스 모달 밖), EVC "AC53 AC55 (나) AC26", EVC "AC42 AC55 (가) B13" | (가)(나) 모두 선택 상자·잠금·검사 배너 없음(REQ-L-0012가 있어도), 포커스 위치, 다른 탭 이동 |
| AC56 | 충족 | lib `evalCollat`(빈 칸 → settingsCheck), `evalGlobals`(빈 칸 → mins만 자릿수 → settingsCheck) | UC "AC56 …", UVC "AC56 AC33", UVC "AC54 AC56", UVC 불변식, EC "AC54 AC56 …" | 앞 단계 문구만, Fees 빈 숫자 칸이면 Fee recipient 문구 없음 |

### 4.1 예시

| 항목 | 판정 | 검증 테스트 | 근거 |
|---|---|---|---|
| EX1 | 충족 | E "AC1 AC3 …", U | 옵션, BUIDL, 35/40/46, 배너, 비활성 |
| EX2 | 충족 | E "AC6 AC16 EX2 EX3", U "AC6 EX2" | 잠금 배너 글자, 40/45/52, lowest 55 |
| EX3 | 충족 | E "AC6 AC16 EX2 EX3" | 통과 배너, 잠금으로 비활성 |
| EX4 | 충족 | E "AC7 AC12 …" | 48 배너, 활성 |
| EX5 | 충족 | E "AC18 …", U "AC18 …" | 요청 필드 전부, 2건, collat 그대로 |
| EX6 | 충족 | E "AC18 …", EV "AC34 EX6 EX25" | tAAPL 40/45/50 배너 |
| EX7 | 충족 | E "AC7 AC12 …", U | 실패 배너 |
| EX8 | 충족 | U "AC7 EX1 EX4 EX7 EX8" | 실패 배너 |
| EX9 | 충족 | E "AC7 AC12 …", U "AC14 EX9" | 되돌리면 비활성 |
| EX10 | 충족 | E "AC8 AC11 …", U "AC8 EX10" | 값·배너·비활성 |
| EX11 | 충족 | U "AC19 AC20 AC21 …", E "AC8 …" | target·summary·payload |
| EX12 | 충족 | E "AC8 AC11 …", U | summary·payload |
| EX13 | 충족 | E "AC9 AC30 AC46 EX13", U | 입력 중·벗어난 뒤 값, 배너, summary, payload |
| EX14 | 충족 | U "AC9 …", U "AC15 EX14" | 현재 값과 같아 비활성 |
| EX15 | 충족 | U "AC11 EX15 …" | 실패 배너 |
| EX16 | 충족 | U "AC11 … EX16" | 실패 배너 |
| EX17 | 충족 | E "AC10 …", U "AC10 EX17" | "Minimums are positive"만 |
| EX18 | 충족 | E "AC10 … EX18", U | target·summary·payload |
| EX19 | 충족 | U "AC11 … EX19" | 실패 배너 |
| EX20 | 충족 | E "AC16 AC17 EX20", U "AC16 EX20" | 잠금 배너 글자, Minimums 무잠금 |
| EX21 | 충족 | U "AC9 … EX21", U "AC11 … EX21" | 앞 일부 불일치 |
| EX22 | 충족 | E "AC31 EX22 EX29", U | Enter a value, 46 재입력 후 EX1 배너·비활성 |
| EX23 | 충족 | U "AC19 AC20 AC21 … EX23" | 0.13%, payload 0.125 |
| EX24 | 충족 | E "AC38 EX24 EX27", U | 범위 문구만 |
| EX25 | 충족 | EV "AC34 EX6 EX25", U "AC34 EX25" | 요약, 다시 열면 ACRED·잠금 배너·비활성 |
| EX26 | 충족 | E "AC10 … EX26", U "AC32 EX26 EX28" | 7자리 거절, 6자리 통과·활성 |
| EX27 | 충족 | E "AC38 EX24 EX27", U | 순서 + 범위 문구 |
| EX28 | 충족 | E "AC10 … EX28", U | 10000.1200000 거절 |
| EX29 | 충족 | E "AC31 EX22 EX29", U, UC "AC56 …" | 빈 칸 우선 |
| EX30 | 충족 | UC "AC48 EX30 EX38", EC "AC48 EX30 EX38" | 배너, summary "0.50% → 0.00%", payload `{fee:0}` |
| EX31 | 충족 | UC "AC50 …", EC "AC50 …" | 1e-7, 1.5e-6 거절, 비활성 |
| EX32 | 충족 | UC "AC50 …", EC "AC50 …" | 1.5e-5 · 1e2 수용·활성, 제출 summary "1,000 USDC → 100 USDC", payload `{minBorrow:100}` |
| EX33 | 충족 | UC "AC54 EX33", EC "AC54 AC56 EX33 EX36" | 값 "", 불일치 문구, 비활성 |
| EX34 | 충족 | UC "AC50 …", EC "AC50 …" | 1.50e-5 수용·활성, 1E-7 거절·비활성 |
| EX35 | 충족 | UC "AC50 …", EC "AC50 …" | 1e-400 → "Minimums are positive" 실패, 비활성 |
| EX36 | 충족 | UC "AC56 …", EC "AC54 AC56 EX33 EX36" | Enter a value만 |
| EX37 | 충족 | UC "AC49 EX37", EC "AC49 EX37" | Min Lend 1e400 → Enter a value, 비활성 |
| EX38 | 충족 | UC "AC48 EX30 EX38", EC "AC48 EX30 EX38" | -0.0, -0e0 모두 EX30과 같음 |
| EX39 | 충족 | UC "AC53 AC55 EX39", EC "AC53 AC55 (나) EX39" | ACRED status 변경 뒤 선택: 빈 상태, 잠금 배너 없음, 포커스 모달 밖, Tab → ✕ |

### 엣지 케이스·오류 처리

| 상황 | 판정 | 검증 테스트 |
|---|---|---|
| 값을 하나도 바꾸지 않음 | 충족 | E "AC1 …", E "AC8 …" |
| 값을 바꿨다가 되돌림 | 충족 | U "AC14 EX9", E "AC7 AC12 …" |
| 저장 검사 실패 | 충족 | E "AC7 AC12 …", U "AC11 …" |
| 같은 대상에 검토 중 요청 | 충족 | E "AC6 AC16 …", E "AC16 AC17 EX20" |
| 연 뒤 잠김·대상 없어짐·현재 값 바뀜 | 충족 | E "AC23", EV "AC23 …" |
| Submit 연속 클릭 | 충족 | E "AC18 …"(dblclick), UV 불변식 |
| 등록되지 않은 Fee recipient | 충족 | U "AC11 EX15 …" |
| 앞뒤 공백·대소문자 | 충족 | U "AC9 …", UV 불변식 AC9 |
| 앞부분만 같음 | 충족 | U "AC9 … EX21" |
| HTML 특수 문자 | 충족 | E "AC27", U "AC27" |
| 숫자 칸 비움 | 충족 | E "AC31 …" |
| USDC 소수 6자리 초과 | 충족 | E "AC10 AC11 AC32 …", UV "AC31 AC32" |
| 승인 담보 모두 잠김 | 충족 | EV "AC34 EX6 EX25" |
| 승인 담보 없음 | 충족 | E "AC35", EC "AC42 AC47 AC55 (가)" |
| 연 뒤 선택 상자의 담보가 빠지거나 승인 아님 | 충족 | EC "AC53 AC55 (나) EX39", EVC "AC53 AC55 (나) AC26" |
| 숫자 칸 음수 0 | 충족 | EC "AC48 EX30 EX38", UVC 불변식 AC48 |
| 숫자로 읽을 수 없음·유한하지 않음 | 충족 | EC "AC49 EX37", UVC 불변식 AC49 |
| USDC 지수 표기(e, E) | 충족 | EC "AC50 …", EVC "AC50 AC32" |
| Fee recipient 비움·공백만 | 충족 | EC "AC54 AC56 …", UC "AC54 EX33" |
| 숫자 칸 빈 값과 다른 실패가 함께 | 충족 | UC "AC56 …", EC "AC54 AC56 …" |
| Active 마켓 없음 | 충족 | EV "AC39" |
| ops가 아닌 역할 | 충족 | E "AC36" |
| LTV 0 이하·100 이상 | 충족 | E "AC38 …", UV "AC38" |
| Min Lend 매우 큰 값 | 충족 | lib에 상한 검사 없음(settingsCheck 그대로), UV 불변식 AC11 AC15 …가 배너와 settingsCheck 결과 일치를 검사 |
| 선택된 탭 다시 누름 | 충족 | E "AC26 AC40", EV "AC40", EVC "AC52 AC40" |
| Fee recipient 긴 값·줄바꿈 | 충족 | E "AC41", EV "AC41 AC9" |
| Esc, 바깥 클릭 | 충족 | E "AC28 AC42 AC43", E "AC42" |
| 입력 칸 Enter, IME 중 Enter | 충족 | EV "AC43" |
| 입력 중 포커스·커서 | 충족 | E "AC46" |
| 새로 고침 뒤 요청·잠금 | 충족 | E "AC44" |
| 같은 대상 대기 요청 여러 건 | 충족 | U "AC16 EX20" |
| 외부 호출 실패 | 충족(해당 없음) | 외부 호출 코드 없음(diff 확인) |

### 미결 질문 답변

| 질문 | 판정 | 근거 |
|---|---|---|
| Q1 | 충족 | 형식 이탈 처리 코드 없음, `RcData`에 limits 없음 |
| Q2 | 충족 | AC31 · AC32 · AC33 |
| Q3 | 충족 | AC36 |
| Q4 | 충족 | Lender Fee 칸(AC8) |
| Q5 | 충족 | EX17 배너에 1인 한도 문구 없음 |
| Q6 | 충족 | AC9 |
| Q7 | 충족 | AC37 |
| Q8 | 충족 | AC21 형식, web/data 변경 없음(REQ-L-0012 그대로) |
| Q9 | 충족 | AC34, AC35 |
| Q10 | 충족 | AC39 |
| Q11 | 충족 | AC23 |
| Q12 | 충족 | AC12, AC43, AC45 |
| Q13 | 충족 | AC38 |
| Q14 | 충족 | AC40 |
| Q15 | 충족 | AC41 |
| Q16 | 충족 | AC42(EV "AC42 Q16"이 제출·거절·Cancel·✕ 뒤 포커스 복귀까지 검사) |
| Q17 | 충족 | AC44 |
| Q18 | 충족 | AC7, AC38 |
| Q19 | 충족 | AC32 |
| Q20 | 충족 | AC30, AC46 |
| Q21 | 충족 | AC47 |
| Q22 | 충족 | AC48 |
| Q23 | 충족 | AC49 |
| Q24 | 충족 | AC50 |
| Q25 | 충족 | AC42, AC51 |
| Q26 | 충족 | AC52 |
| Q27 | 충족 | AC53 |
| Q28 | 충족 | AC54 |
| Q29 | 충족 | AC29, 5.3 |
| Q30 | 충족 | AC50(가수 끝 0 제외: 1.50e-5 수용, 대문자 E: 1E-7 거절, 1e-400 → 0) |
| Q31 | 충족 | (1) AC56·AC54·EX36, (2) AC49·EX37, (3) AC48·EX38, (4) AC55·AC42·AC51·EX39 |

### 공통 기준(specs/_baseline.md)

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | `npm test` 1542/1542, `npm run e2e` 853/853 통과 직접 실행 |
| B2 | 충족 | `npm run typecheck` 통과(린트 = 타입체크) |
| B3 | 충족 | 아래 "기존 코드 수정" 참조. 동작이 바뀐 것은 스펙이 요구한 [Request change] 연결뿐 |
| B10 | 충족 | E "B10 B11"(1280), EV "B10 B11 AC27" |
| B11 | 충족 | E "B10 B11"(400), EV "B10 B11 AC27" |
| B12 | 충족 | E·EV·EC·EVC 다수 테스트가 콘솔 `errors`가 빈 배열인지 검사 |
| B13 | 충족 | E "AC28 AC42 AC43", EV "AC28 AC6 B13", EVC "AC42 AC55 (가) B13" |
| B14 | 충족 | EV "B14"(light, dark 4.5:1 이상). 보강으로 바뀐 화면 요소 없음 |
| B20~B22 | 해당 없음 | API 변경 없음 |

## 인터페이스 불일치

없음. 5.2 형식(target, payload `{kind:"collat", a, max, a1, a2}` / `{kind:"fees"|"mins", g}`, summary)과 5.3 id(`rca`, `rc-max`, `rc-a1`, `rc-a2`, `rc-fee`, `rc-lenderFee`, `rc-feeTo` maxlength 500, `rc-minBorrow`, `rc-minLend`, `rc-tab-collat|fees|mins`, `rc-close`, `rc-cancel`, `rc-submit`)가 스펙과 같다. 숫자 칸은 AC49대로 `type="number" step="any"`. 예시 데이터에 새 필드 없음(web/data 변경 없음).

## 스펙 밖 변경

없음. web/styles.css 추가분(`.rc-*`, `#rc-foot`)은 모달 배치(B10, B11)용이고, view의 `rc-pane`·`rc-check`·`rc-foot` id는 내부 다시 그리기용(AC46)이다.

## 기존 코드 수정

| 위치 | 내용 | 동작 변화 |
|---|---|---|
| web/app.ts `registerAction(LST_ACTIONS.request, …)` | LST-001이 비워 둔 [Request change] 동작을 모달 열기로 교체 | 있음. 스펙(R1, AC1)이 요구한 변화이고 LST-001 주석도 LST-002가 다시 등록한다고 적고 있다 |
| web/app.ts `onChange`, `onInput`, `onCompositionEnd` | Request change 모달 칸(`rca`, `RC_INPUTS`)을 처리하는 분기 추가 | 기존 분기 동작 변화 없음(모달 안의 해당 id에만 반응) |
| e2e/lst-001.test.ts "AC1 AC2 AC7 AC13" | 아무 동작도 하지 않는 버튼 목록에서 [Request change] 제외 | 테스트 범위 축소. 버튼이 이제 모달을 열기 때문이며 해당 동작은 e2e/lst-002.test.ts가 본다 |

## 제외 항목 침범

없음. Borrow limits 탭·영향 미리보기 없음(AC1, AC2 테스트), 승인·반영·Change history 코드 없음(`submitRc`는 `newReq`만 호출, setHist 미변경), settingsCheck 정의 미변경(web/lib/settings.ts diff 없음), LST-001 화면·LST-003 동작 변경 없음.

## 스펙 질문

1. 숫자 칸 값이 공백뿐인 글자(예: `"  "`)를 `rcEval`에 직접 넘기면 lib `isBlankNum`의 `trim()` 때문에 빈 칸("Enter a value")으로 본다. 브라우저 숫자 칸(`type="number"`)은 이런 값을 주지 않아 화면에서는 생기지 않으므로 판정에는 넣지 않았다. 나중에 다른 입력 경로(예: 백엔드 · API)가 생기면 공백뿐인 값을 빈 칸으로 볼지, 0으로 볼지 정해야 한다(verify-report 스펙 질문 1과 같은 내용).

## 사람 확인 요청

없음

## 변이 분류 이의

없음. verify-report.md "다" 46건을 코드에서 확인했다.
- lib 84줄(`a ?? ''`): 대상 글자는 `c`가 없을 때 잠금 조회와 요청 생성에 쓰이지 않는다.
- lib 135줄(`dot < 0` → `<= 0`): `String(number)`의 가수는 "."으로 시작하지 않는다.
- lib 141줄(`trim()` 제거): 화면의 숫자 칸 값은 브라우저가 빈 글자 또는 공백 없는 유효 숫자 글자로만 준다. 5.1이 정한 사용자 입력 경로에서 결과가 달라지는 입력이 없다. 직접 호출 기준 동작은 위 스펙 질문 1로 남겼다.
- lib 190 · 191 · 209 · 211줄(`changed`): `RcEval.changed`는 app.ts와 views가 읽지 않는다(`grep .changed web/` 결과는 무관한 views/review.ts뿐). Submit 상태와 제출은 `request`만 본다.
- lib 224줄(`gl[k]?.[0]`): `g`의 키는 다섯 개 모두 `GL`에 있다.
- views 70줄(`'noop'`): `rca`의 change는 `onChange` 533줄이 먼저 받아 돌아가 `data-on`을 읽지 않는다.
- app.ts 37건: Request change 모달이 열려 있고 해당 요소가 있을 때만 닿는 방어 분기이거나, 528줄 · 585줄처럼 넓힌 조건이 다른 칸에서 같은 최종 결과를 내는 경우다(528줄: 모달 안 다른 input의 change는 Fees 탭이 아니면 바로 돌아가고, Fees 숫자 칸은 `feeToValue`가 같은 글자를 돌려준다. 585줄: 다른 모달은 `rcOpen()`이 null, `[data-filters]`는 화면 본문에만 있다). 결과가 달라지는 입력을 찾지 못했다.

## 검증 agent에게 요청할 사항

없음

## 개발 agent에게 요청할 수정 사항

없음
