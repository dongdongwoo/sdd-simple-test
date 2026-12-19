# LST-003 개발 노트

## AC별 구현 위치

구현 파일
- 계산: `web/lib/collateral.ts` (`CA_TEXT`, `CA_TYPES`, `CA_MAX_LEN`, `issuerDisabled`, `issuerRequired`, `checkAdd`, `removeTitle`, `affectedCount`, `removeBanner`, `isBlankReason`, `removeSummary`, `submitAdd`, `submitRemove`). 요청 생성과 감사 기록은 공통 `newReq`(`web/lib/requests.ts`), 영향 마켓 수는 LST-001 `activeLltvs`를 그대로 쓴다
- 화면: `web/views/collateral.ts` (`CA_IDS`, `CA_ACTIONS`, `addBody`, `issuerFieldHtml`, `removeBody`)
- 연결: `web/app.ts` "LST-003" 절(`onAddCollat`, `onCaType`, `onRemoveCollat`, `caForm` · `caNumValue`, 두 제출 동작), LST-001 절의 `LST_ACTIONS.addCollat` · `LST_ACTIONS.remove` 등록을 모달 열기로 바꿈, `onChange`의 `ct` 분기
- 스타일: `web/styles.css` "LST-003" 절(`.ca-fields`, `.ca-issuer-in`, `.cr-banner`)
- 승인 · 반려 반영(AC21~AC26, AC49)은 APR-002 구현(`web/lib/review.ts` `approveRequest` · `targetStale` · `applyRequest` · `histRow`), 표 표시(AC25, AC27, AC48)는 LST-001 구현(`web/views/settings.ts` `collatRow`, `web/lib/settings.ts` `removalPending`)을 바꾸지 않고 쓴다. 이 스펙의 테스트로 그 결과를 확인한다

테스트 파일: 단위 `test/lst-003.test.ts`, E2E `e2e/lst-003.test.ts`. 스펙 변경(Q20~Q24) 분은 단위 `test/lst-003-change.test.ts`, E2E `e2e/lst-003-change.test.ts`(표에서 "(변경)")

| AC | 구현 위치 | 테스트 |
|---|---|---|
| AC1 | views `addBody`; app.ts `onAddCollat`(✕에 `ca-close`) | 단위 "AC1 AC2 AC3 AC32", E2E "AC1 AC2 AC3 AC32 EX19" |
| AC2 | views `addBody`, `issuerFieldHtml` | 단위 "AC1 AC2 AC3 AC32", E2E "AC1 ..." |
| AC3 | views `typeSelect` | 단위 "AC1 AC2 AC3 AC32", E2E "AC1 ..." |
| AC4 | lib `checkAdd`(순서); app.ts 제출 동작(토스트, 모달 유지) | 단위 "AC4 EX3 EX4", E2E "AC4 AC28 AC29 AC30 ..." |
| AC5 | lib `checkAdd`(`Number`로 비교) | 단위 "AC5 EX5" |
| AC6 | lib `submitAdd` → `newReq` | 단위 "AC6 ... EX1 EX2", E2E "AC6 AC11 AC41 EX1 EX2" |
| AC7 | 공통 `createRequest`(`requestId`) | 단위 "AC6 ...", "AC7: seq.req가 10000 이상" |
| AC8 | lib `checkAdd`(summary) | 단위 "AC6 ...", "AC5 EX5", "AC8 AC9 AC33 EX6", "AC29 ..." |
| AC9 | lib `checkAdd`(payload, DAP-issued면 issuer "") | 단위 "AC6 ...", "AC8 AC9 AC33 EX6", E2E "AC6 AC33 EX6" |
| AC10 | 공통 `newReq` → `addAudit` | 단위 "AC6 ...", "AC10 AC11 AC17 AC18 EX11" |
| AC11 | app.ts 제출 동작(`requestCreatedToast`, 모달 닫기) | 단위 "AC6 ...", E2E "AC6 AC11 AC41 ...", "AC16 AC17 AC27 ..." |
| AC12 | FND-001 공통 닫기(`data-modal`) | E2E "AC12 AC32 AC41 EX32" |
| AC13 | lib `removeTitle`; app.ts `onRemoveCollat`(✕에 `cr-close`); views `removeBody` | 단위 "AC13 AC14 AC15 ...", E2E "AC13 AC14 AC15 EX7" |
| AC14 | lib `affectedCount`, `removeBanner` | 단위 "AC13 AC14 AC15 EX7 EX8 EX9", "AC14: n은 ...", E2E "AC13 ..." |
| AC15 | views `removeBody` | 단위 "AC13 ...", E2E "AC13 ..." |
| AC16 | lib `isBlankReason`, `submitRemove` | 단위 "AC16 EX10 EX28", E2E "AC16 AC17 AC27 ..." |
| AC17 | lib `submitRemove` | 단위 "AC10 AC11 AC17 AC18 EX11", E2E "AC16 AC17 AC27 ..." |
| AC18 | lib `removeSummary` | 단위 "AC18 EX12 EX27 EX33 EX37", E2E "AC45 EX37" |
| AC19 | FND-001 공통 닫기 | E2E "AC19 AC40 AC41" |
| AC20 | views(`esc`), 공통 `modalFrame` | 단위 "AC20" |
| AC21 | APR-002 `applyRequest`; LST-001 `collatRow` | 단위 "AC21 AC26 EX13" |
| AC22 | APR-002 `applyRequest` | 단위 "AC22 AC23 AC25 AC26 EX14", "AC22: ACRED ..." |
| AC23 | APR-002 `applyRequest`(포지션을 건드리지 않음) | 단위 "AC22 AC23 AC25 AC26 EX14" |
| AC24 | APR-002 `rejectRequest` | 단위 "AC24" |
| AC25 | APR-002 `applyRequest`; LST-001 `collatRow` | 단위 "AC22 AC23 AC25 AC26 EX14" |
| AC26 | APR-002 `histRow` | 단위 "AC21 AC26 EX13", "AC22 AC23 AC25 AC26 EX14" |
| AC27 | LST-001 `removalPending` · `collatRow` | 단위 "AC27 AC34 EX15 EX26", E2E "AC16 AC17 AC27 ..." |
| AC28 | lib `checkAdd`(필수 칸) | 단위 "AC28 EX17 EX18 EX19", E2E "AC4 AC28 ...", "AC33 AC46 AC47 EX34" |
| AC29 | lib `checkAdd`(범위); app.ts `caNumValue`(`badInput`) | 단위 "AC29 EX20 EX21 EX22", E2E "AC29 EX21 EX22", "AC4 AC28 ..." |
| AC30 | lib `checkAdd`(필수 → 범위 → 순서) | 단위 "AC30 EX23 EX24", E2E "AC4 AC28 AC29 AC30 ..." |
| AC31 | lib `checkAdd`(trim) | 단위 "AC31 EX16" |
| AC32 | views `addBody`(열 때마다 새로 그림) | 단위 "AC1 ...", E2E "AC1 ...", "AC12 AC32 AC41 EX32" |
| AC33 | views `issuerFieldHtml`; app.ts `onCaType` | 단위 "AC33 AC46 AC47", "AC8 AC9 AC33 EX6", E2E "AC33 AC46 AC47 EX34", "AC6 AC33 EX6" |
| AC34 | LST-001 `collatRow`(LTV 요청과 무관); lib `submitRemove` | 단위 "AC27 AC34 EX15 EX26" |
| AC35 | 역할 검사 없음; 공통 `newReq`의 `by` · 감사 기록 | 단위 "AC35 EX29", E2E "AC35 EX29" |
| AC36 | FND-001 `setRole` → `closeModalInternal` | E2E "AC36 EX30" |
| AC37 | lib `checkAdd`(이름 중복 검사 없음) | 단위 "AC37 EX25" |
| AC38 | views `maxlength="500"` | 단위 "AC38", E2E "AC38" |
| AC39 | app.ts `onRemoveCollat`(`title`, `.clip-1`) | E2E "AC39 AC44 AC20" |
| AC40 | FND-001 `onKeydown`(Esc), 바깥 누름 무시 | E2E "AC12 AC32 AC41 EX32", "AC19 AC40 AC41" |
| AC41 | FND-001 공통 모달(첫 입력 칸 포커스, 가두기, 연 버튼 복귀); app.ts 제출 뒤 `lst-add-collateral` focus | E2E "AC1 ...", "AC6 AC11 AC41 ...", "AC12 ...", "AC16 AC17 AC27 AC41 ... EX35", "AC19 AC40 AC41", "AC41: Tab" |
| AC42 | FND-001 `onKeydown`(모달 안 input의 Enter 막음) | E2E "AC42" |
| AC43 | 메모리 상태, FND-001 `onLocation` | E2E "AC43 EX31" |
| AC44 | styles `.cr-banner`(감싸기, 단어 중간 줄바꿈) | E2E "AC39 AC44 AC20", "AC44 EX36" |
| AC45 | `onKeydown`가 textarea의 Enter를 막지 않음 | E2E "AC45 EX37" |
| AC46 | app.ts `onCaType`(DAP-issued에서 지운 빈 값을 그대로 다시 그림) | 단위 "AC33 AC46 AC47", E2E "AC33 AC46 AC47 EX34" |
| AC47 | views `issuerFieldHtml`(`issuerRequired`) | 단위 "AC33 AC46 AC47", E2E "AC33 AC46 AC47 EX34" |
| AC48 | LST-001 `removalPending` · `collatRow` | 단위 "AC48 AC49 EX38 EX39" |
| AC49 | APR-002 `approveRequest` · `targetStale` · `applyRequest` | 단위 "AC48 AC49 EX38 EX39" |
| AC50 | app.ts `onCaType`(칸 글자를 그대로 넘겨 다시 그림); views `issuerFieldHtml` | 단위(변경) "AC50: ...", "AC50 EX40: ...", E2E(변경) "AC50 EX40: ...", "AC50: DAP-issued → Select…..." |
| AC51 | FND-001 `onKeydown`가 textarea의 Enter를 막지 않음 | E2E(변경) "AC51: ..." |
| AC52 | lib `submitRemove`(담보 상태를 보지 않음); 승인 때 APR-002 `targetStale` | 단위(변경) "AC52: ..." 2개, E2E(변경) "AC52: ..." |
| AC53 | app.ts 두 제출 동작(검사에 걸리면 토스트만, 포커스 이동 없음) | E2E(변경) "AC53 EX41: ..." |
| AC54 | views `issuerFieldHtml`(`.why`); styles `.why` | 단위(변경) "AC54: ...", E2E(변경) "AC54: ...(light)", "(dark)" |

기존 테스트 수정: `e2e/lst-001.test.ts`의 "AC1 AC2 AC7 AC13: 세 버튼은 키보드로 누를 수 있고 대상 스펙 구현 전에는 아무 동작이 없다"(개발 담당이 LST-001 때 쓴 것)는 [+ Add collateral] · [Remove]를 눌러도 모달이 열리지 않는 것을 고정하고 있었다. LST-001 AC7 · AC13이 "LST-003이 구현되기 전에는"이라고 정했고 이 스펙이 그 버튼으로 모달을 열게 한다. LST-002가 [Request change]를 반복 목록에서 뺐으므로 남은 버튼이 없어져, 그 테스트를 지우고 자리에 이유를 주석으로 남겼다(쓰지 않게 된 import도 지움). 검증 담당의 테스트는 바꾸지 않았다.

## 실행한 명령과 결과

- `npm test`: 통과(1568개, 새 `test/lst-003.test.ts` 26개 포함)
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run build`: 통과(`npm run e2e`가 먼저 실행)
- `npm run e2e`: 통과(874개, 새 `e2e/lst-003.test.ts` 22개 포함)
- `npx stryker run --mutate web/lib/collateral.ts,web/views/collateral.ts`: 1회차 95.40(166 killed, 8 survived). 살아남은 변이를 잡는 단언(공백뿐인 Max · Alert 2 · Issuer type, 본문 틀 HTML)을 단위 테스트에 더해 다시 실행: 99.43(173 killed, 1 survived, 기준 90 통과). 남은 1개(`addBody`의 `issuerFieldHtml('', '')` 인자를 다른 글자로 바꿈)는 DAP-issued · External이 아닌 값이면 같은 HTML이 나오는 등가 변이다

### 스펙 변경(Q20~Q24 반영) 회차

- `npm test`: 통과(1584개, 새 `test/lst-003-change.test.ts` 5개 포함)
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run build`: 통과(`npm run e2e`가 먼저 실행)
- `npm run e2e`: 통과(892개, 새 `e2e/lst-003-change.test.ts` 7개 포함)
- 변이 테스트: 소스 파일을 바꾸지 않아 실행하지 않았다

## 스펙 변경 조치 내역

스펙 변경 `git diff 6413489 HEAD -- specs/LST-003/spec.md`(Q20~Q24, 모두 "현재 구현대로"). 소스 코드는 바꾸지 않았다.

| 스펙 항목 | 조치 |
|---|---|
| R11(Select… 재선택 시 Issuer 글자 유지, 검사에 걸려도 포커스 이동 없음) | 테스트만 추가(AC50, AC53) |
| R12(Reason의 IME 조합 확정 Enter도 막지 않음) | 테스트만 추가(AC51) |
| AC50 · EX40 | 테스트만 추가: 단위 "AC50: ...", "AC50 EX40: ...", E2E "AC50 EX40: ...", "AC50: DAP-issued → Select…..." |
| AC51 | 테스트만 추가: E2E "AC51: ..." |
| AC52 | 테스트만 추가: 단위 "AC52: ..." 2개, E2E "AC52: ..." |
| AC53 · EX41 | 테스트만 추가: E2E "AC53 EX41: ..." |
| AC54 | 테스트만 추가: 단위 "AC54: ...", E2E "AC54: ...(light / dark)" |
| 6장 새 행 3개, Enter 키 행 | 위 AC 테스트로 확인. 변경 없음 |
| 0절 | 변경 없음(구현 대상 아님) |

## 테스트 이의

없음

## 검증 담당에게 알릴 것

- Chrome은 `type="number"` 칸에 숫자로 읽을 수 없는 글자(예: "1e309", "e")가 들어가면 `value`를 빈 문자열로 돌려준다. 그대로 읽으면 EX21(Alert 2 1e309)이 범위 토스트가 아니라 필수 칸 토스트가 된다. app.ts `caNumValue`가 `validity.badInput`이면 "NaN"을 넘겨 범위 검사(AC29 "숫자가 아님 포함")에 걸리게 했다. E2E "AC29 EX21 EX22"가 키보드로 "1e309"를 쳐서 확인한다. `evaluate`로 `value`에 "1e309"를 직접 넣으면 `badInput`이 서지 않아 빈 칸(필수 칸 토스트)으로 처리되므로, 브라우저 테스트는 키보드 입력으로 해야 한다.
- 승인 반영(AC21~AC26, AC49)과 표 표시(AC25, AC27, AC48)는 이 스펙에서 코드를 바꾸지 않았고 APR-002 · LST-001 구현 결과를 단위 테스트로만 확인했다.

## 구현에서 정한 사항

- 제출 버튼은 요청을 만든 첫 누름에서 `disabled`로 두고 바로 모달을 닫는다(6장 "연달아 누름"). 다른 요청 모달(LPS-001, LPS-002)과 같은 방식이다.

## 스펙과 다르게 구현한 부분

없음
