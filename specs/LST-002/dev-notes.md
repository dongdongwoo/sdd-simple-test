# LST-002 개발 노트

## AC별 구현 위치

구현 파일
- 계산: `web/lib/requestChange.ts` (`RC_TEXT`, `RC_FEE_TO_MAX`, `RC_USDC_DECIMALS`, `approvedCollat`, `rcTarget`, `rcLock`, `defaultCollat`, `initialForm`, `feeToValue`, `decimalCount`, `checkBanner`, `rcEval`, `submitRc`). 저장 검사는 LST-001 `settingsCheck`, 요청 생성은 공통 `newReq`(lib/requests.ts), 요약 값은 APR-002의 `glv`(lib/review.ts)를 그대로 쓴다
- 화면: `web/views/requestChange.ts` (`RC_IDS`, `RC_ACTIONS`, `rcTabId`, `rcTabsHtml`, `rcPaneHtml`, `rcLockHtml`, `rcCheckHtml`, `rcFootHtml`, `rcBody`)
- 연결: `web/app.ts` "LST-002" 절(`onRequestChange`, 탭 동작, `onRcCollat`, `onRcFeeToChange`, `renderRcCheck`, `renderRcPane`, 제출 동작), LST-001 절의 `LST_ACTIONS.request` 등록을 `onRequestChange`로 바꿈, `onChange` · `onInput` · `onCompositionEnd`의 rc 분기
- 스타일: `web/styles.css` "LST-002" 절

테스트 파일: 단위 `test/lst-002.test.ts`, E2E `e2e/lst-002.test.ts`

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
| AC32 | lib `decimalCount`, `evalGlobals` | 단위 "AC32 EX26 EX28", E2E "AC10 AC11 AC32 ..." |
| AC33 | lib(자릿수 제한 없음, payload는 `Number(입력)`) | 단위 "AC33", "AC19 ... EX23" |
| AC34 | lib `defaultCollat` | 단위 "AC34 EX25" |
| AC35 | lib `initialForm`(a undefined), `evalCollat`; views `collatFields` | 단위 "AC35", E2E "AC35" |
| AC36 | 역할 검사 없음; 공통 `newReq`의 `by` | 단위 "AC36", E2E "AC36" |
| AC37 | views `globalFields`(도움말 없음) | 단위 "AC37" |
| AC38 | LST-001 `settingsCheck` + lib `checkBanner` | 단위 "AC38 EX24 EX27", E2E "AC38 EX24 EX27" |
| AC39 | LST-001 `settingsCheck` | 단위 "AC39" |
| AC40 | app.ts 탭 동작(`value === s.kind`면 아무 일도 하지 않음) | E2E "AC26 AC40" |
| AC41 | views `maxlength="500"`; lib `feeToValue`(줄바꿈 → 공백) | 단위 "AC41", E2E "AC41" |
| AC42 | FND-001 공통 모달(첫 입력 칸 포커스, 포커스 가두기, Esc, 바깥 클릭 무시, 연 버튼으로 복귀) | E2E "AC28 AC42 AC43", "AC42" |
| AC43 | FND-001 `onKeydown`(모달 안 input의 Enter 막음) | E2E "AC28 AC42 AC43" |
| AC44 | 메모리 상태, FND-001 `onLocation`이 모달을 닫음 | E2E "AC44" |
| AC45 | app.ts `onInput`(조합 중 제외) · `onCompositionEnd` → `renderRcCheck` | E2E "AC45" |
| AC46 | app.ts `renderRcCheck`(검사 배너와 Submit의 disabled만 바꿈) | E2E "AC9 AC30 AC46 EX13", "AC46" |

기존 테스트 수정: `e2e/lst-001.test.ts`의 "AC1 AC2 AC7 AC13" 테스트(개발 담당이 LST-001 때 쓴 것)는 "[Request change]를 눌러도 아무 일도 없다"를 고정하고 있었다. LST-001 AC2가 "LST-002가 구현되기 전에는"이라고 정했고 이 스펙이 그 버튼으로 모달을 열게 하므로, 반복 목록에서 [Request change]만 빼고(주석으로 이유를 적음) 나머지 버튼 판정은 그대로 두었다(LPS-002가 `e2e/lps-001.test.ts`를, MKT-006이 `e2e/mkt-004.test.ts`를 바꾼 방식과 같다). 검증 담당의 테스트는 바꾸지 않았다.

## 실행한 명령과 결과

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

## 테스트 이의

없음

## 검증 담당에게 알릴 것

- AC23 (다)의 "검사 실패가 되었다" 경우는 단위 테스트에서 BUIDL에 lowest LLTV 47인 Active 마켓을 더해 확인했고, E2E는 (가) · (나) 두 가지와 (다)의 "변경 없음"(`a2`를 48로 바꿈)만 확인한다.
- AC28 E2E는 탭 전환 · 입력 · 제출 · 취소 · Esc를 키보드로 하지만, Collateral 선택 상자를 키보드 화살표로 바꾸는 것은 따로 확인하지 않았다(선택 상자 `change`는 AC6 E2E에서 `selectOption`으로 본다).
- AC34 · AC39는 단위 테스트로만 확인했다.

## 구현에서 정한 사항

- 승인 담보가 없을 때(AC35) Collateral 칸은 선택 상자 대신 "No approved collateral" 글자를 보이고, 세 숫자 칸은 빈 값으로 비활성이다. 검사할 담보가 없으므로 검사 배너는 보이지 않는다. 스펙은 배너를 정하지 않았고, 검사 입력(`a`)이 없어 settingsCheck를 부를 수 없기 때문이다.
- 숫자 칸 입력 "-0"은 0으로 읽는다(검사, 변경 판정, payload, 요약 모두). 공통 결정 D14(Q2 질문 본문)의 "음수 0은 0으로 보인다"에 맞춘 보수적 선택이다.
- 숫자 칸은 `type="number" step="any"`다. 브라우저의 step 검증이 소수 입력을 막거나 표시를 바꾸지 않게 했다. 브라우저가 숫자로 읽지 못하는 글자는 `value`가 빈 값이 되어 "Enter a value"로 판정된다.
- 소수 자릿수(AC32)는 입력 글자의 첫 "." 뒤에 이어지는 숫자 개수로 센다. 지수 표기("1e-7")는 "."이 없으면 0자리로 본다.
- 제출 순간 판정이 어긋나 거절할 때(AC23)도 성공 때와 같이 화면을 다시 그리고 모달을 닫은 뒤 포커스를 [Request change]로 돌린다(FND-001 공통 닫기와 같다).
- 탭을 바꾸면 포커스를 새 탭 버튼에, 담보를 바꾸면 Collateral 선택 상자에 둔다. 입력할 때는 아무것도 다시 그리지 않으므로 포커스가 그대로다.
- 모달 안 탭은 FND-001 `tabs` 부품이 화면 본문(`#view`)의 탭 전환에 묶여 있어 쓰지 않고, 같은 class(`tabs`, `tab`, `role="tab"`, `aria-selected`)로 고정 id와 `data-action`을 단 버튼을 그렸다.
- 모달을 연 뒤 고른 담보가 데이터에서 사라진 상태에서 다른 담보를 고르면 그 담보로 다시 채운다. 고른 담보도 승인 담보가 아니면 AC35와 같은 빈 상태로 그린다.

## 스펙과 다르게 구현한 부분

없음
