# LST-002 개발 노트

## AC별 구현 위치

구현 파일
- 계산: `web/lib/requestChange.ts` (`RC_TEXT`, `RC_FEE_TO_MAX`, `RC_USDC_DECIMALS`, `approvedCollat`, `rcTarget`, `rcLock`, `defaultCollat`, `initialForm`, `feeToValue`, `decimalCount`, `isBlankNum`, `checkBanner`, `rcEval`, `submitRc`). 저장 검사는 LST-001 `settingsCheck`, 요청 생성은 공통 `newReq`(lib/requests.ts), 요약 값은 APR-002의 `glv`(lib/review.ts)를 그대로 쓴다
- 화면: `web/views/requestChange.ts` (`RC_IDS`, `RC_ACTIONS`, `rcTabId`, `rcTabsHtml`, `rcPaneHtml`, `rcLockHtml`, `rcCheckHtml`, `rcFootHtml`, `rcBody`)
- 연결: `web/app.ts` "LST-002" 절(`onRequestChange`, 탭 동작, `onRcCollat`, `onRcFeeToChange`, `renderRcCheck`, `renderRcPane`, 제출 동작), LST-001 절의 `LST_ACTIONS.request` 등록을 `onRequestChange`로 바꿈, `onChange` · `onInput` · `onCompositionEnd`의 rc 분기
- 스타일: `web/styles.css` "LST-002" 절

테스트 파일: 단위 `test/lst-002.test.ts`, E2E `e2e/lst-002.test.ts`. 스펙 변경(Q21~Q31) 몫은 단위 `test/lst-002-change.test.ts`, E2E `e2e/lst-002-change.test.ts`

| AC | 구현 위치 | 테스트 |
|---|---|---|
| AC1 | views `rcBody`, `rcTabsHtml`, `rcFootHtml`; app.ts `onRequestChange`(공통 틀 ✕에 `rc-close`) | 단위 "AC1", E2E "AC1 AC3 AC4 AC5 AC7 AC13 EX1" |
| AC2 | views(영향 미리보기 없음) | 단위 "AC2", E2E "AC2" |
| AC3 | lib `approvedCollat`; views `collatFields` | 단위 "AC3 EX1", E2E "AC1 ..." |
| AC4 | lib `defaultCollat`, `initialForm` | 단위 "AC4 EX1", E2E "AC1 ...", "AC18 ... EX6" |
| AC5 | views `collatFields`; lib `initialForm` | 단위 "AC5 EX1", E2E "AC1 ..." |
| AC6 | app.ts `onRcCollat` → `renderRcPane`; lib `initialForm(…, a)` | 단위 "AC6 EX2", E2E "AC6 AC16 EX2 EX3" |
| AC7 | lib `rcEval`(collat), `checkBanner`; views `rcCheckHtml` | 단위 "AC7 EX1 EX4 EX7 EX8", "AC7 AC11", E2E "AC7 AC12 ..." |
| AC8 | views `globalFields`; lib `initialForm('fees')` | 단위 "AC8 EX10", E2E "AC8 AC11 AC15 ..." |
| AC9 | lib `feeToValue`(LST-001 `walletOf`) | 단위 "AC9 EX13 EX14 EX21", E2E "AC9 AC30 AC46 EX13" |
| AC10 | views `globalFields`; lib `initialForm('mins')` | 단위 "AC10 EX17", E2E "AC10 AC11 AC32 ..." |
| AC11 | lib `rcEval`(fees · mins), `checkBanner` | 단위 "AC11 EX15 EX16 EX19 EX21", "AC7 AC11", E2E "AC8 ...", "AC10 ..." |
| AC12 | app.ts `onInput` → `renderRcCheck`(입력마다) | 단위 "AC12", E2E "AC7 AC12 ..." |
| AC13 | lib `rcEval`(`request`가 null이 아닐 때만 활성); views `rcFootHtml` | 단위 "AC13 EX1 EX3 EX4", "AC13 AC22", E2E 여러 곳 |
| AC14 | lib `evalCollat` | 단위 "AC14 EX9", E2E "AC7 AC12 ..." |
| AC15 | lib `evalGlobals` | 단위 "AC15 EX14", E2E "AC8 ..." |
| AC16 | lib `rcLock`(`find`); views `rcLockHtml`(탭 내용 맨 위) | 단위 "AC16 EX20", E2E "AC6 AC16 ...", "AC16 AC17 EX20" |
| AC17 | lib `rcLock` | 단위 "AC17", E2E "AC16 AC17 EX20" |
| AC18 | lib `submitRc`(공통 `newReq`); app.ts 제출 동작(토스트, 모달 닫기) | 단위 "AC18 ... EX5", E2E "AC18 ... EX5 EX6" |
| AC19, AC20, AC21 | lib `rcTarget`, `evalCollat`, `evalGlobals`(요약은 `glv`) | 단위 "AC19 AC20 AC21 EX11 EX12 EX13 EX18 EX23", E2E "AC18 ...", "AC8 ...", "AC9 ...", "AC10 ..." |
| AC22 | app.ts 제출 동작(첫 누름에서 disabled, 모달 닫음, `rcOpen()` 거짓) | E2E "AC18 ..."(dblclick) |
| AC23 | lib `submitRc`(누르는 순간 `rcEval` 다시 판정, 대상 존재 포함); app.ts 제출 동작(stale 토스트) | 단위 "AC23", E2E "AC23" |
| AC24 | lib `submitRc`(설정 값을 건드리지 않음) | 단위 "AC18 ...", E2E "AC18 ..." |
| AC25 | FND-001 공통 모달 닫기(`data-modal`) | E2E "AC25" |
| AC26 | app.ts 탭 동작(`initialForm`으로 다시 그림) | 단위 "R12 AC26", E2E "AC26 AC40" |
| AC27 | views(`esc`) | 단위 "AC27", E2E "AC27" |
| AC28 | 버튼 · 입력 칸 · 선택 상자, FND-001 키보드 처리 | E2E "AC28 AC42 AC43" |
| AC29 | views `RC_IDS`, `rcTabId` | 단위 "AC29" |
| AC30 | app.ts `onRcFeeToChange`(change 때 다시 채움) | E2E "AC9 AC30 AC46 EX13" |
| AC31 | lib `rcEval`(빈 칸 먼저) | 단위 "AC31 EX22 EX29", E2E "AC31 EX22 EX29" |
| AC32 | lib `decimalCount`(지수 표기가 없으면 입력 글자), `evalGlobals` | 단위 "AC32 EX26 EX28", E2E "AC10 AC11 AC32 ..." |
| AC33 | lib(자릿수 제한 없음, payload는 `Number(입력)`, 음수 0은 AC48) | 단위 "AC33", "AC19 ... EX23", 변경 단위 "AC48 ..." |
| AC34 | lib `defaultCollat` | 단위 "AC34 EX25" |
| AC35 | lib `initialForm`(a undefined), `evalCollat`; views `collatFields` | 단위 "AC35", E2E "AC35" |
| AC36 | 역할 검사 없음; 공통 `newReq`의 `by` | 단위 "AC36", E2E "AC36" |
| AC37 | views `globalFields`(도움말 없음) | 단위 "AC37" |
| AC38 | LST-001 `settingsCheck` + lib `checkBanner` | 단위 "AC38 EX24 EX27", E2E "AC38 EX24 EX27" |
| AC39 | LST-001 `settingsCheck` | 단위 "AC39" |
| AC40 | app.ts 탭 동작(`value === s.kind`면 아무 일도 하지 않음) | E2E "AC26 AC40" |
| AC41 | views `maxlength="500"`; lib `feeToValue`(줄바꿈 → 공백) | 단위 "AC41", E2E "AC41" |
| AC42 | FND-001 공통 모달(첫 폼 컨트롤 포커스: `rca`, 없으면 `rc-close`, 포커스 가두기, Esc, 바깥 클릭 무시, 연 버튼으로 복귀) | E2E "AC28 AC42 AC43", "AC42", 변경 E2E "AC42 AC47 AC55 (가)", "AC42 AC51" |
| AC43 | FND-001 `onKeydown`(모달 안 input의 Enter 막음) | E2E "AC28 AC42 AC43" |
| AC44 | 메모리 상태, FND-001 `onLocation`이 모달을 닫음 | E2E "AC44" |
| AC45 | app.ts `onInput`(조합 중 제외) · `onCompositionEnd` → `renderRcCheck` | E2E "AC45" |
| AC46 | app.ts `renderRcCheck`(검사 배너와 Submit의 disabled만 바꿈) | E2E "AC9 AC30 AC46 EX13", "AC46" |
| AC47 | lib `evalCollat`(담보 없으면 `check` null); views `rcCheckHtml(null)` | 변경 단위 "AC47", 변경 E2E "AC42 AC47 AC55 (가)" |
| AC48 | lib `num`(음수 0 → 0) | 변경 단위 "AC48 EX30 EX38", 변경 E2E "AC48 EX30 EX38" |
| AC49 | lib `isBlankNum`(빈 칸 · 공백 · NaN · 유한하지 않음); views `numInput`(`type="number" step="any"`) | 변경 단위 "AC49 EX37", 변경 E2E "AC49 EX37" |
| AC50 | lib `decimalCount` · `valueDecimals`(지수 표기 "e"/"E"면 숫자 값의 자릿수) | 변경 단위 "AC50 EX31 EX32 EX34 EX35", 변경 E2E "AC50 ..." |
| AC51 | app.ts 탭 동작(새 탭 버튼 focus), `onRcCollat`(`rca` focus) | 변경 E2E "AC42 AC51" |
| AC52 | views `rcTabsHtml`(`role="tab"`, `aria-selected`, 버튼); app.ts `RC_ACTIONS.tab` | 변경 E2E "AC52" |
| AC53 | lib `initialForm(…, a)`(승인 담보에서만 찾음); app.ts `onRcCollat` | 변경 단위 "AC53 AC55 EX39", 변경 E2E "AC53 AC55 (나) EX39" |
| AC54 | lib `feeToValue`(빈 값) + LST-001 `settingsCheck` | 변경 단위 "AC54 EX33", 변경 E2E "AC54 AC56 EX33 EX36" |
| AC55 | views `collatFields`(선택 상자 대신 글자, 칸 비활성); lib `evalCollat`(잠금 · 검사 없음) | 변경 단위 "AC53 AC55 EX39", "AC47", 변경 E2E "AC42 AC47 AC55 (가)", "AC53 AC55 (나) EX39" |
| AC56 | lib `rcEval`(세 탭 모두 빈 칸 → 자릿수 → settingsCheck) | 변경 단위 "AC56 EX36 EX29 EX37", 변경 E2E "AC54 AC56 EX33 EX36" |

기존 테스트 수정: `e2e/lst-001.test.ts`의 "AC1 AC2 AC7 AC13" 테스트(개발 담당이 LST-001 때 쓴 것)는 "[Request change]를 눌러도 아무 일도 없다"를 고정하고 있었다. LST-001 AC2가 "LST-002가 구현되기 전에는"이라고 정했고 이 스펙이 그 버튼으로 모달을 열게 하므로, 반복 목록에서 [Request change]만 빼고(주석으로 이유를 적음) 나머지 버튼 판정은 그대로 두었다(LPS-002가 `e2e/lps-001.test.ts`를, MKT-006이 `e2e/mkt-004.test.ts`를 바꾼 방식과 같다). 검증 담당의 테스트는 바꾸지 않았다.

## 실행한 명령과 결과

### 스펙 변경(Q21~Q31 반영, 기준 8d07bc8 → HEAD)

- `npm test`: 통과(1534개, 새 `test/lst-002-change.test.ts` 7개 포함)
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run build`: 통과(`npm run e2e`가 먼저 실행)
- `npm run e2e`: 통과(848개, 새 `e2e/lst-002-change.test.ts` 8개 포함)
- `npx stryker run <임시 설정> --mutate web/lib/requestChange.ts:121-148,web/lib/requestChange.ts:185-215`: 94.44%(90개 중 85개 잡힘, 기준 90 이상). 최초 개발 때와 같이 기본 설정은 전체 단위 테스트를 변이마다 실행해 오래 걸리므로, 실행 명령만 `node --import tsx --test "test/lst-002*.test.ts"`로 바꾼 임시 설정(scratchpad, 커밋하지 않음)을 썼다. 변경 범위는 이번에 바꾼 `decimalCount` · `valueDecimals` · `isBlankNum` · `num`과 판정 함수다. 남은 5개
  - 135줄 `dot < 0` → `dot <= 0`: `String(v)`는 "."으로 시작하지 않아 결과가 같다
  - 190 · 191 · 209 · 211줄 `changed: false` → `true`: 담보 없음 · 빈 칸 · 자릿수 초과일 때의 변경 판정. 이때 `request`는 null이고 화면은 `changed`를 따로 쓰지 않는다(최초 개발 때와 같은 생존 변이)
- `web/views/requestChange.ts`, `web/app.ts`는 이번에 바꾸지 않았다

### 최초 개발

- `npm test`: 통과(1509개, 새 `test/lst-002.test.ts` 38개 포함)
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run build`: 통과
- `npm run e2e`: 통과(826개, 새 `e2e/lst-002.test.ts` 25개 포함)
- `npx stryker run --mutate web/lib/requestChange.ts,web/views/requestChange.ts`: 기본 설정(전체 단위 테스트 1500여 개를 변이마다 실행)은 30분 안에 끝나지 않아 멈췄다. 같은 설정에서 실행 명령만 `node --import tsx --test test/lst-002.test.ts`로 바꾼 임시 설정(scratchpad, 커밋하지 않음)으로 다시 실행했다. 이 변이를 잡는 테스트는 이 파일에만 있으므로 점수는 기본 설정보다 낮거나 같다
  - 첫 실행 91.22%(lib 95.37, views 80.00). views의 중복 조건(`f.a === undefined || opts.length === 0` → `f.a === undefined`)과 lib의 중복 분기(`f.a === undefined ? undefined : …`)를 줄이고 본문 구조 · 다른 담보 채우기 · 승인 담보 없음 테스트를 더함
  - 두 번째 실행 97.20%(278개 중 270개 잡힘, 기준 90 이상). 남은 8개
    - lib 84줄 `a ?? ''`: `a`가 없을 때의 대상 글자. 담보가 없으면 잠금을 찾지 않고 요청도 만들지 않으므로 결과가 같다
    - lib 130줄 `v === 0 ? 0 : v`: -0을 0으로 읽는 것. "구현에서 정한 사항"이라 테스트로 고정하지 않았다
    - lib 173 · 174 · 192 · 194줄 `changed: false`: 빈 칸 · 자릿수 초과 · 담보 없음일 때의 변경 판정. 이때 Submit은 검사 실패로 이미 비활성이고 화면은 `changed`를 따로 쓰지 않는다
    - lib 207줄 `gl[k]?.[0]`: `k`는 항상 `GL`에 있는 키다
    - views 70줄 `'noop'`: 선택 상자의 `data-on` 이름. app.ts가 `rca` 변경을 id로 먼저 받아 처리하므로 값이 쓰이지 않는다
- `app.ts`는 단위 테스트 대상이 아니라 변이 테스트에서 뺐다(E2E로 확인)

## 스펙 변경 조치 내역

기준: `git diff 8d07bc8 HEAD -- specs/LST-002/spec.md`

| 스펙 항목 | 조치 |
|---|---|
| AC29, 5.3 (Q29, [추정] → 확정) | 변경 없음(코드 · 테스트 그대로. 단위 "AC29"가 이미 고정) |
| AC32 (지수 표기는 AC50으로) | 구현 변경(`decimalCount`가 지수 표기를 AC50대로 셈). 지수 표기가 없는 입력은 그대로 |
| AC33 ("-0"은 AC48) | 테스트만 추가(AC48 테스트) |
| AC42 (첫 폼 컨트롤 `rca`, 없으면 `rc-close`, Q25) | 테스트만 추가(변경 E2E "AC42 AC47 AC55 (가)", "AC42 AC51") |
| AC47 (Q21) | 테스트만 추가(현재 구현대로) |
| AC48 (Q22, Q31 (3)) | 테스트만 추가(`num`이 이미 `Number` 값의 음수 0을 0으로 읽어 "-0.0", "-0e0"도 같다) |
| AC49 (Q23, Q31 (2)) | 구현 변경(`isBlankNum`: 숫자로 읽을 수 없거나 유한하지 않은 입력을 빈 칸과 같이 봄. 전에는 빈 글자만 봤다) + 테스트 추가 |
| AC50 (Q24, Q30) | 구현 변경(`decimalCount`가 "e"/"E"가 있으면 숫자 값을 풀어 쓴 자릿수로 셈, `valueDecimals` 추가) + 테스트 추가. 예전 결정("1e-7"은 0자리)을 고정한 자기 테스트는 없었다 |
| AC51 (Q25) | 테스트만 추가(현재 구현대로) |
| AC52 (Q26) | 테스트만 추가(현재 구현대로) |
| AC53 (Q27) | 테스트만 추가(현재 구현대로) |
| AC54 (Q28, Q31 (1)) | 테스트만 추가(현재 구현대로) |
| AC55 (Q31 (4)) | 테스트만 추가(현재 구현대로) |
| AC56 (Q31 (1)) | 테스트만 추가(`evalGlobals` · `evalCollat`이 이미 빈 칸을 먼저 봄. AC49로 빈 칸 범위가 넓어진 것은 위 구현 변경) |
| EX30~EX39 | 위 AC의 테스트에 포함 |
| 5.1, 6절 | 위 AC 조치에 포함 |

## 테스트 이의

없음

## 검증 담당에게 알릴 것

- AC23 (다)의 "검사 실패가 되었다" 경우는 단위 테스트에서 BUIDL에 lowest LLTV 47인 Active 마켓을 더해 확인했고, E2E는 (가) · (나) 두 가지와 (다)의 "변경 없음"(`a2`를 48로 바꿈)만 확인한다.
- AC28 E2E는 탭 전환 · 입력 · 제출 · 취소 · Esc를 키보드로 하지만, Collateral 선택 상자를 키보드 화살표로 바꾸는 것은 따로 확인하지 않았다(선택 상자 `change`는 AC6 E2E에서 `selectOption`으로 본다).
- AC34 · AC39는 단위 테스트로만 확인했다.
- AC49 E2E: Chrome 숫자 칸은 "1.2.3"을 칠 때 두 번째 "."을 받지 않아 값이 "1.23"이 되고, "abc"는 글자 자체를 받지 않아 빈 값이다. 그래서 브라우저에서 숫자로 읽을 수 없는 입력은 "1e" · "1-"(값이 빈 값, `validity.badInput`)로 확인했고, "1.2.3" · "abc" 글자 자체는 단위 테스트(`rcEval`)로 확인했다.

## 구현에서 정한 사항

- 제출 순간 판정이 어긋나 거절할 때(AC23)도 성공 때와 같이 화면을 다시 그리고 모달을 닫은 뒤 포커스를 [Request change]로 돌린다(FND-001 공통 닫기와 같다).
- 숫자 칸 글자가 공백뿐이면 빈 칸과 같이 본다(`isBlankNum`). 브라우저 숫자 칸은 이런 값을 주지 않지만, `Number(" ")`이 0이라 0으로 읽히지 않게 하는 보수적 선택이다(AC31 "빈 칸을 0으로 읽지 않는다").

(스펙 변경으로 스펙이 정한 항목은 지웠다: 승인 담보 없음일 때 배너(AC47), "-0"(AC48), `type="number" step="any"`와 읽을 수 없는 글자(AC49), 지수 표기 자릿수(AC50), 탭 · 담보 변경 뒤 포커스(AC51), 모달 탭 버튼(AC52), 사라진 담보를 고름(AC53))

## 스펙과 다르게 구현한 부분

없음
