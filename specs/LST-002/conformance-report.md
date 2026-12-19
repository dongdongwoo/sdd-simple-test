판정: PASS
회차: 1
차수: 0

# LST-002 정합 체크 리포트

- 기준: `git diff main...HEAD -- . ':(exclude)specs'` (변경 파일 9개: web/app.ts, web/lib/requestChange.ts, web/views/requestChange.ts, web/styles.css, test/lst-002.test.ts, test/lst-002-verify.test.ts, e2e/lst-002.test.ts, e2e/lst-002-verify.test.ts, e2e/lst-001.test.ts)
- 직접 실행: `npm test` 1527/1527 통과, `npm run typecheck` 통과, `npm run e2e` 840/840 통과
- 약어: lib = web/lib/requestChange.ts, view = web/views/requestChange.ts, U = test/lst-002.test.ts, UV = test/lst-002-verify.test.ts, E = e2e/lst-002.test.ts, EV = e2e/lst-002-verify.test.ts

## 대조표

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | view `rcTabsHtml`, `rcFootHtml`; app.ts `onRequestChange`(제목 RC_TEXT.title, ✕에 `rc-close`) | E "AC1 AC3 AC4 …", U "AC1" | 제목·✕·탭 3개 순서·aria-selected·Borrow limits 없음·Cancel/Submit 글자를 브라우저에서 검사 |
| AC2 | 충족 | view(영향 미리보기 없음) | E "AC2", U "AC2" | 세 탭마다 "Impact preview" 없음 검사 |
| AC3 | 충족 | lib `approvedCollat`, view `collatFields` | E "AC1 …", U "AC3", UV "AC3 AC4" | 옵션 ACRED/BUIDL/tAAPL, 승인 아닌 담보 제외·순서 검사 |
| AC4 | 충족 | lib `defaultCollat` | E "AC1 …", U "AC4", UV "AC3 AC4" | 잠기지 않은 첫 승인 담보 BUIDL |
| AC5 | 충족 | view `collatFields`, lib `initialForm` | E "AC1 …", U "AC5" | 라벨 순서와 값 35/40/46 |
| AC6 | 충족 | app.ts `onRcCollat` → `renderRcPane` | E "AC6 AC16 EX2 EX3", EV "AC28 AC6 B13", U "AC6" | 이전 입력 44가 사라지고 40/45/52, 잠금·검사 배너가 ACRED 기준, BUIDL로 돌아가면 잠금 배너 없음 |
| AC7 | 충족 | lib `evalCollat`, `checkBanner`; view `rcCheckHtml`(ok/bad) | E "AC7 AC12 …", U "AC7 …", UV 불변식 | 통과/실패 글자와 배너 종류(.ok/.bad) 검사 |
| AC8 | 충족 | view `globalFields`, lib `initialForm` | E "AC8 AC11 AC15 …", EV "AC29"(type=number), U "AC8" | 0.5/0/0x7d1e…a930, 숫자 칸 type |
| AC9 | 충족 | lib `feeToValue` → settings.ts `walletOf`(전체 일치, 대소문자 무시, trim) | U "AC9 …", UV 불변식 AC9, E "AC9 AC30 AC46 EX13" | 대소문자·공백·앞 일부 불일치 검사 |
| AC10 | 충족 | view `globalFields`, lib `initialForm` | E "AC10 AC11 AC32 …", U "AC10" | 1000/10000, 라벨 순서 |
| AC11 | 충족 | lib `evalGlobals`, `checkBanner` | U "AC11 …", UV 불변식, E Fees·Minimums 테스트 | 통과면 전부, 실패면 실패 문구만 |
| AC12 | 충족 | app.ts `onInput` → `renderRcCheck` | E "AC7 AC12 …"(키 입력마다 배너·Submit 변화), U "AC12" | 칸을 벗어나지 않고도 배너·Submit이 바뀜 |
| AC13 | 충족 | lib `request = changed && check.ok && !lock`, view `rcFootHtml` | U "AC13 …", E 다수 | 세 조건별 disabled 검사 |
| AC14 | 충족 | lib `evalCollat` changed(숫자 비교) | U "AC14 EX9", E "AC7 AC12 … EX9" | 되돌리면 비활성 |
| AC15 | 충족 | lib `evalGlobals` g 계산 | U "AC15 EX14" | Fee recipient 정규화 값으로 비교 |
| AC16 | 충족 | lib `rcLock`(find, 가장 앞), view `rcLockHtml`(맨 위) | U "AC16 EX20", E "AC16 AC17 EX20", E "AC6 AC16" | 배너 글자, 입력 가능, Submit 비활성, 여러 건 중 첫 건 |
| AC17 | 충족 | lib `rcLock` 조건 | U "AC17", UV "AC16 AC17", E "AC16 AC17 EX20" | 다른 대상·다른 상태·다른 type 무잠금 |
| AC18 | 충족 | lib `submitRc` → requests.ts `newReq`; app.ts submit 동작(닫기, 토스트) | U "AC18 …", E "AC18 …" | id REQ-L-0013, by ops, status, at, 감사 기록 1건, 맨 앞 추가, 모달 닫힘 |
| AC19 | 충족 | lib `rcTarget` | U "AC19 AC20 AC21 …" | 세 대상 글자 |
| AC20 | 충족 | lib `evalCollat`/`evalGlobals` payload | U "AC19 AC20 AC21 …", E 제출 테스트 | 바뀐 항목만 g |
| AC21 | 충족 | lib summary(글자 조합, `glv`, GL 이름) | U "AC19 AC20 AC21 …", UV "AC21" | 탭 항목 순서, ", " 연결 |
| AC22 | 충족 | app.ts submit(버튼 disabled, rc=null, 모달 닫기) | E "AC18 …"(dblclick 뒤 2건), UV 불변식 AC18 AC22 | 정확히 1건 |
| AC23 | 충족 | app.ts submit이 `rcForm`으로 `submitRc` 재판정, `RC_TEXT.stale` 토스트 | E "AC23"((가)(나) 두 형태(다)), EV "AC23 (다) · (가) Fees", U "AC23", UV "AC23" | 거절 시 requests·seq.req 그대로, 토스트 글자, 통과 시 누른 시점 id·at |
| AC24 | 충족 | lib `submitRc`(설정 값 미변경) | U "AC18 …", E "AC18 …", UV 불변식 | collat·globals·setHist 동일 |
| AC25 | 충족 | view `data-modal="cancel"`, 공통 ✕ | E "AC25" | Cancel·✕ 각각 requests·collat·globals·seq 동일 |
| AC26 | 충족 | app.ts `RC_ACTIONS.tab` → `initialForm` | E "AC26 AC40", U "R12 AC26" | Fees 0.5로 복원, Collateral은 BUIDL 46 |
| AC27 | 충족 | view `esc()` 사용(입력 value, 잠금 배너) | E "AC27", U "AC27", EV "B10 B11 AC27" | `b` 요소 0개, 글자 그대로 |
| AC28 | 충족 | 버튼·입력·select 사용, 공통 모달 | E "AC28 AC42 AC43", EV "AC28 AC6 B13" | 키보드만으로 탭 전환·입력·담보 변경·제출·취소 |
| AC29 | 충족 | view `RC_IDS`, `rcTabId`, app.ts `rc-close` 부여 | EV "AC29", U "AC29" | 5.3 표 id 전부와 maxlength 500 |
| AC30 | 충족 | app.ts `onRcFeeToChange`(change 때 다시 채움), `onInput`은 칸 미수정 | E "AC9 AC30 AC46 EX13" | 입력 중 "0x51AB…0E77" 유지, Tab 뒤 "0x51ab…0e77" |
| AC31 | 충족 | lib 빈 칸 검사(evalCollat, evalGlobals) | E "AC31 EX22 EX29", U "AC31 …" | "Enter a value", .bad, 다시 채우면 원래 배너 |
| AC32 | 충족 | lib `decimalCount`, `RC_USDC_DECIMALS`, 판정 순서 | E "AC10 AC11 AC32 …", U "AC32 …", UV "AC32", UV "AC31 AC32" | 7자리 거절, 6자리 수용, 글자 기준(10000.1200000, 1000.0000000), 빈 칸 우선 |
| AC33 | 충족 | lib `num`(그대로), 요약 `glv` | U "AC33", U EX23 | payload 0.125, 요약 0.13%, LTV 자릿수 제한 없음 |
| AC34 | 충족 | lib `defaultCollat`(`?? ok[0]`) | U "AC34 EX25", UV "AC34", EV "AC34 EX6 EX25" | 모두 잠기면 ACRED, 잠금 배너, 비활성 |
| AC35 | 충족 | lib `initialForm`(a undefined), view "No approved collateral", 칸 disabled | E "AC35", U "AC35" 2건 | 칸 disabled, Submit 비활성, Fees 탭은 제출 가능 |
| AC36 | 충족 | 역할 제한 없음, newReq가 현재 역할을 by에 기록 | E "AC36", U "AC36" | appr·co 제출, by 일치 |
| AC37 | 충족 | view(도움말 없음) | U "AC37", EV "AC37" | "Examples", "0x9f00" 없음 |
| AC38 | 충족 | settingsCheck 범위 원소 + `checkBanner` | E "AC38 EX24 EX27", U "AC38 …", UV "AC38" 경계값 | -5, 100, 0, 100 경계 |
| AC39 | 충족 | settingsCheck(LST-001) 그대로 사용 | EV "AC39", U "AC39", UV "AC39 EX2" | Active 없음 100, Alert 2 99 통과, 만기 지난 Active 포함 |
| AC40 | 충족 | app.ts tab 동작 `value === s.kind` 무시 | E "AC26 AC40", EV "AC40" | 기본 아닌 담보·값·배너·Submit 유지 |
| AC41 | 충족 | view `maxlength="500"`, lib `feeToValue` 줄바꿈 → 공백 | E "AC41", EV "AC41 AC9", U "AC41" | 600자 중 500자, 붙여 넣은 "ab\ncd" → "ab cd" |
| AC42 | 충족 | FND-001 공통 모달(showModal 첫 입력 포커스, 가두기, Esc, 바깥 클릭 무시, 포커스 복귀) | E "AC28 AC42 AC43", E "AC42", EV "AC42 Q16" | 열면 `rca` 포커스, Tab/Shift+Tab 20회 모달 안, Esc 닫기 후 [Request change] 포커스, 바깥 클릭 무시 (선택 상자를 첫 입력 칸으로 본 점은 스펙 질문 1) |
| AC43 | 충족 | app.ts 공통 `onKeydown`(입력 칸 Enter preventDefault) | E "AC28 AC42 AC43", EV "AC43" | Enter·IME 중 Enter 후 요청 수·모달 그대로 |
| AC44 | 충족 | 메모리 state, FND-001 hashchange 닫기 | E "AC44" | 새로 고침 뒤 requests 1건·BUIDL 기본, 주소 변경 시 모달 닫힘, 모달 연 채 새로 고침 시 닫힘 |
| AC45 | 충족 | app.ts `onInput`(isComposing/composing 시 건너뜀), `onCompositionEnd` | E "AC45" | 조합 중 Wallet 1·비활성 유지, compositionend 뒤 Wallet 2·활성 |
| AC46 | 충족 | app.ts `renderRcCheck`(#rc-check, Submit만 갱신) | E "AC46", E "AC9 AC30 AC46" | 칸 중간 입력 후 selectionStart 6, 포커스 유지 |

### 4.1 예시

| 항목 | 판정 | 검증 테스트 | 근거 |
|---|---|---|---|
| EX1 | 충족 | E "AC1 AC3 …", U "AC3/AC4/AC5/AC7" | 옵션, BUIDL, 35/40/46, 배너, 비활성 |
| EX2 | 충족 | E "AC6 AC16 EX2 EX3" | 잠금 배너 글자, 40/45/52, lowest 55 |
| EX3 | 충족 | E "AC6 AC16 EX2 EX3" | 통과 배너, 잠금으로 비활성 |
| EX4 | 충족 | E "AC7 AC12 …" | 48 배너, 활성 |
| EX5 | 충족 | E "AC18 …", U "AC18 …" | 요청 필드 전부, 2건, collat 그대로 |
| EX6 | 충족 | E "AC18 …", EV "AC34 EX6 EX25" | tAAPL 40/45/50 배너 |
| EX7 | 충족 | E "AC7 AC12 …", U "AC7 …" | 실패 배너 |
| EX8 | 충족 | U "AC7 EX1 EX4 EX7 EX8" | 실패 배너 |
| EX9 | 충족 | E "AC7 AC12 …", U "AC14 EX9" | 되돌리면 비활성 |
| EX10 | 충족 | E "AC8 AC11 …", U "AC8 EX10" | 값·배너·비활성 |
| EX11 | 충족 | U "AC19 AC20 AC21 …" | target·summary·payload |
| EX12 | 충족 | E "AC8 AC11 …", U | summary·payload |
| EX13 | 충족 | E "AC9 AC30 AC46 EX13", U | 입력 중·벗어난 뒤 값, 배너, summary, payload |
| EX14 | 충족 | U "AC9 …", U "AC15 EX14" | 정규화 값 = 현재 값, 비활성 |
| EX15 | 충족 | U "AC11 EX15 …" | 실패 배너, 비활성 |
| EX16 | 충족 | U "AC11 … EX16" | 실패 배너 |
| EX17 | 충족 | E "AC10 …", U "AC10 EX17" | 1000/10000, "Minimums are positive" |
| EX18 | 충족 | E "AC10 … EX18", U | target·summary·payload |
| EX19 | 충족 | U "AC11 … EX19" | 실패 배너 |
| EX20 | 충족 | E "AC16 AC17 EX20", U "AC16 EX20" | 잠금 배너 글자, Minimums 무잠금 |
| EX21 | 충족 | U "AC9 … EX21", U "AC11 … EX21" | "0x51ab" 불일치, 실패 |
| EX22 | 충족 | E "AC31 EX22 EX29", U | Enter a value, 46 재입력 후 EX1 배너·비활성 |
| EX23 | 충족 | U "AC19 AC20 AC21 … EX23" | 0.13%, payload 0.125 |
| EX24 | 충족 | E "AC38 EX24 EX27", U | 범위 문구만 |
| EX25 | 충족 | EV "AC34 EX6 EX25", U "AC34 EX25" | tAAPL 요약, 다시 열면 ACRED·잠금 배너·40/45/52·비활성 |
| EX26 | 충족 | E "AC10 … EX26", U "AC32 EX26 EX28" | 7자리 거절, 6자리 통과·활성 |
| EX27 | 충족 | E "AC38 EX24 EX27", U | 순서 + 범위 문구 |
| EX28 | 충족 | E "AC10 … EX28", U | 10000.1200000 거절 |
| EX29 | 충족 | E "AC31 EX22 EX29", U "AC31 … EX29" | 빈 칸 우선 |

### 엣지 케이스·오류 처리

| 상황 | 판정 | 검증 테스트 |
|---|---|---|
| 값을 하나도 바꾸지 않음 | 충족 | E "AC1 …", E "AC8 …" (배너 보임, 비활성) |
| 값을 바꿨다가 되돌림 | 충족 | U "AC14 EX9", E "AC7 AC12 …" |
| 저장 검사 실패 | 충족 | E "AC7 AC12 …", U "AC11 …" |
| 같은 대상에 검토 중 요청 | 충족 | E "AC6 AC16 EX2 EX3", E "AC16 AC17 EX20" |
| 연 뒤 잠김·대상 없어짐·현재 값 바뀜 | 충족 | E "AC23", EV "AC23 …" |
| Submit 연속 클릭 | 충족 | E "AC18 …"(dblclick), UV 불변식 AC18 AC22 |
| 등록되지 않은 Fee recipient | 충족 | U "AC11 EX15 …" |
| 앞뒤 공백·대소문자 | 충족 | U "AC9 …", UV 불변식 AC9 |
| 앞부분만 같음 | 충족 | U "AC9 … EX21" |
| HTML 특수 문자 | 충족 | E "AC27", U "AC27" |
| 숫자 칸 비움 | 충족 | E "AC31 …" |
| USDC 소수 6자리 초과 | 충족 | E "AC10 AC11 AC32 …", UV "AC31 AC32" |
| 승인 담보 모두 잠김 | 충족 | EV "AC34 EX6 EX25" |
| 승인 담보 없음 | 충족 | E "AC35" |
| Active 마켓 없음 | 충족 | EV "AC39" |
| ops가 아닌 역할 | 충족 | E "AC36" |
| LTV 0 이하·100 이상 | 충족 | E "AC38 …", UV "AC38" |
| Min Lend 매우 큰 값 | 충족 | lib는 상한 검사 없음(settingsCheck 그대로). UV 불변식 AC11 AC15 … 가 settingsCheck 결과와 배너 일치를 검사 |
| 선택된 탭 다시 누름 | 충족 | E "AC26 AC40", EV "AC40" |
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
| Q1 | 충족 | 형식 이탈 처리 코드 없음, limits 미사용(lib `RcData`) |
| Q2 | 충족 | AC31·AC32·AC33 참조 |
| Q3 | 충족 | AC36 |
| Q4 | 충족 | Lender Fee 칸(AC8) |
| Q5 | 충족 | EX17 배너에 1인 한도 문구 없음 |
| Q6 | 충족 | AC9 |
| Q7 | 충족 | AC37 |
| Q8 | 충족 | AC21 요약 형식, 예시 데이터 REQ-L-0012 미변경(diff에 web/data 변경 없음) |
| Q9 | 충족 | AC34, AC35 |
| Q10 | 충족 | AC39 |
| Q11 | 충족 | AC23 |
| Q12 | 충족 | AC12, AC43, AC45 |
| Q13 | 충족 | AC38 |
| Q14 | 충족 | AC40 |
| Q15 | 충족 | AC41 |
| Q16 | 충족 | AC42 (EV "AC42 Q16"이 제출·거절·Cancel·✕ 뒤 포커스 복귀까지 검사) |
| Q17 | 충족 | AC44 |
| Q18 | 충족 | AC7, AC38 |
| Q19 | 충족 | AC32 |
| Q20 | 충족 | AC30, AC46 |

### 공통 기준(specs/_baseline.md)

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | `npm test` 1527/1527, `npm run e2e` 840/840 직접 실행 |
| B2 | 충족 | `npm run typecheck` 통과(린트 = 타입체크) |
| B3 | 충족 | 아래 "기존 코드 수정" 참조. 동작이 바뀐 것은 스펙이 요구한 [Request change] 연결뿐 |
| B10 | 충족 | E "B10 B11"(1280), EV "B10 B11 AC27"(1280, 500자·긴 요약) |
| B11 | 충족 | E "B10 B11"(400), EV "B10 B11 AC27"(400) |
| B12 | 충족 | E·EV 다수 테스트가 `errors`가 빈 배열인지 검사 |
| B13 | 충족 | E "AC28 AC42 AC43", EV "AC28 AC6 B13" |
| B14 | 충족 | EV "B14"(light, dark: 배너·라벨·탭·버튼·제목·빈 담보 문구 4.5:1 이상) |
| B20~B22 | 해당 없음 | API 변경 없음 |

## 인터페이스 불일치

없음. 5.2 형식(target, payload `{kind:"collat", a, max, a1, a2}` / `{kind:"fees"|"mins", g}`, summary)과 5.3 id(`rca`, `rc-max`, `rc-a1`, `rc-a2`, `rc-fee`, `rc-lenderFee`, `rc-feeTo` maxlength 500, `rc-minBorrow`, `rc-minLend`, `rc-tab-collat|fees|mins`, `rc-close`, `rc-cancel`, `rc-submit`)가 스펙과 같다. 예시 데이터에 새 필드 없음(web/data 변경 없음).

## 스펙 밖 변경

없음. web/styles.css 추가분(`.rc-*`, `#rc-foot`)은 모달 배치(B10, B11)용이고, view의 `rc-pane`·`rc-check`·`rc-foot` id는 내부 다시 그리기용(AC46)이다.

## 기존 코드 수정

| 위치 | 내용 | 동작 변화 |
|---|---|---|
| web/app.ts `registerAction(LST_ACTIONS.request, …)` | LST-001이 비워 둔 [Request change] 동작을 모달 열기로 교체 | 있음. 스펙(R1, AC1)이 요구한 변화이고 LST-001 주석도 LST-002가 다시 등록한다고 적고 있다 |
| web/app.ts `onChange`, `onInput`, `onCompositionEnd` | Request change 모달 칸(`rca`, `RC_INPUTS`)을 처리하는 분기 추가 | 기존 분기 동작 변화 없음(모달 안의 해당 id에만 반응) |
| e2e/lst-001.test.ts "AC1 AC2 AC7 AC13" | 아무 동작도 하지 않는 버튼 목록에서 [Request change] 제외 | 테스트 범위 축소. 버튼이 이제 모달을 열게 되었기 때문이며 해당 동작은 e2e/lst-002.test.ts가 본다 |

## 제외 항목 침범

없음. Borrow limits 탭·영향 미리보기 없음(AC1, AC2 테스트), 승인·반영·Change history 코드 없음(submitRc는 newReq만 호출, setHist 미변경), settingsCheck 정의 미변경(web/lib/settings.ts diff 없음), LST-001 화면·LST-003 동작 변경 없음.

## 스펙 질문

1. AC42 "열면 첫 입력 칸에 포커스": 구현은 FND-001 공통 모달 부품대로 첫 폼 컨트롤인 Collateral 선택 상자 `rca`에 포커스를 둔다. 이 스펙은 AC5 등에서 "입력 칸"을 숫자 칸(`rc-max` 등)에 쓰고 선택 상자는 "Collateral 선택 상자"로 따로 부른다. 선택 상자가 "첫 입력 칸"에 드는지 정해 두면 좋다(FND-001을 따른다는 Q16 답에 따라 지금 동작을 충족으로 보았다).
2. AC33 "payload에는 입력 값 그대로": 입력 "-0"은 lib `num()`이 0으로 바꾸어 payload에 0이 담긴다(JSON으로는 같다). D14는 표시만 정하므로 payload의 음수 0 처리를 정할지 확인이 필요하다.

## 사람 확인 요청

없음

## 변이 분류 이의

없음. verify-report.md "다" 44건을 코드에서 확인했다. lib의 `changed` 값은 app.ts·views가 읽지 않고(`.changed` 참조는 무관한 review.ts뿐), app.ts 변이는 Request change 모달 안에서만 닿는 분기이거나 항상 같은 값이 되는 조건이었다. 결과가 달라지는 입력을 찾지 못했다.

## 검증 agent에게 요청할 사항

없음

## 개발 agent에게 요청할 수정 사항

없음
