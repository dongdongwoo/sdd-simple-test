# MKT-006 개발 노트

## AC별 구현 위치

구현 파일
- 계산: `web/lib/registerGate.ts` (`readGate`, `amatch`, `defaultGateName`, `nameAfterKind`, `submitBlock`, `buildGateRequest`, `submitGate`, `RG_TEXT`, `GATE_KINDS`)
- 화면: `web/views/registerGate.ts` (`rgBody`, `rgFootHtml`, `rgVaultHtml`, `RG_IDS`, `RG_ACTIONS`)
- 연결: `web/app.ts` "MKT-006" 절(열기, 유형 변경, 이름 · 주소 입력, 읽기, 제출), `onChange` · `onInput` · `onCompositionEnd`의 rg 분기
- 스타일: `web/styles.css` "MKT-006" 절

테스트 파일: 단위 `test/mkt-006.test.ts`, E2E `e2e/mkt-006.test.ts`. 스펙 변경(AC48~AC50 등) 테스트는 단위 `test/mkt-006-change.test.ts`, E2E `e2e/mkt-006-change.test.ts`

| AC | 구현 위치 | 테스트 |
|---|---|---|
| AC1 | views/registerGate.ts `rgBody`, `rgFootHtml`; app.ts `onRegisterGate`(#gate-register 클릭) | 단위 "AC1", E2E "AC1 AC28 AC37 EX2" |
| AC2, AC3 | app.ts 공통 모달 닫기(`data-modal`) | E2E "AC2 AC3 AC35 AC37" (close, cancel) |
| AC4 | app.ts `onRegisterGate`(열 때마다 초기값으로 본문을 새로 그림) | E2E "AC4" |
| AC5 | lib `RG_TEXT`, views `rgBody` | 단위 "AC5 EX1", E2E "AC5 AC26 AC29 EX1" |
| AC6 | lib `GATE_KINDS`, views `rgBody` | 단위 "AC6" |
| AC7 | app.ts `onRgKind` | E2E "AC7 AC8 AC46 EX3 EX23" |
| AC8 | lib `defaultGateName`, `nameAfterKind` | 단위 "AC8 EX3", "AC8 AC45", E2E "AC7 AC8 AC46 EX3 EX23" |
| AC9 | app.ts `onRegisterGate`(주소 빈 칸), `onRgKind`(주소 유지) | 단위 "AC9 EX2", E2E "AC1 ..." "AC7 ..." |
| AC10 | lib `defaultGateName` | 단위 "AC10 EX2", "AC10 EX17", E2E "AC10 AC30 AC33 EX17" |
| AC11, AC12 | lib `readGate`, `amatch`; app.ts `RG_ACTIONS.read` | 단위 "AC11 EX5/EX6/EX7", "AC12 EX8 EX9", E2E "AC11 AC13 AC15 EX5 EX7", "AC12 EX8" |
| AC13 | views `rgBody`(자동 확인 표 없음) | 단위 "AC13", E2E "AC11 AC13 AC15 EX5 EX7" |
| AC14 | lib `submitBlock` | 단위 "AC14 AC47 EX24", E2E "AC1 ..." |
| AC15 | lib `submitBlock` | 단위 "AC15 ...", E2E "AC11 ...", "AC12 EX8" |
| AC16 | lib `submitBlock` | 단위 "AC16 EX11 AC47 EX25", E2E "AC16 AC34 AC47 ..." |
| AC17 | lib `readGate`, `submitBlock` | 단위 "AC17 EX10 5.1", "AC17 EX10 AC47 EX26", E2E "AC17 EX10 EX26" |
| AC18 | app.ts `onRgAddrInput`(input 이벤트마다, IME 조합 중 포함) | E2E "AC18", 변경 E2E "AC18: 주소 칸에서 IME 조합 중인 input..." |
| AC19, AC20, AC21, AC25 | lib `submitGate`, `buildGateRequest`(공통 `newReq` 호출) | 단위 "AC19 AC20 AC25 EX12", "AC21 EX13", "AC19 EX14", E2E "AC19 AC20 AC21 AC22 AC23 AC25 AC37 EX12 EX13" |
| AC22 | app.ts 제출 동작(`requestCreatedToast`) | E2E "AC19 ... EX13" |
| AC23 | app.ts 제출 동작(`closeModalInternal(true)`) | E2E "AC19 ... EX13" |
| AC24 | app.ts 제출 동작(첫 누름에서 disabled, rg 비움, 모달 닫음) | E2E "AC24" |
| AC26 | views `rgVaultHtml`; app.ts `onRgKind` | 단위 "AC26 EX1", E2E "AC5 AC26 AC29 EX1" |
| AC27 | views `rgBody`(`esc`) | 단위 "AC27 EX15", E2E "AC27 EX15" |
| AC28 | views `RG_IDS`; app.ts `onRegisterGate`(공통 틀의 [✕]에 `rg-close`) | 단위 "AC28 R10", 변경 단위 "R10 AC28 5.2", E2E "AC1 AC28 AC37 EX2" |
| AC29 | views `rgBody` | 단위 "AC29", E2E "AC5 AC26 AC29 EX1" |
| AC30, AC33 | lib `submitBlock`(중복 검사 없음) | 단위 "AC30 AC33", E2E "AC10 AC30 AC33 EX17" |
| AC31 | lib `canRegisterGate`, `submitGate` | 단위 "AC31 R12 EX18"(ops, appr, co), E2E "AC31 EX18"(appr, co) |
| AC32 | app.ts 기존 `setRole`이 모달을 닫음 | E2E "AC32" |
| AC34 | app.ts `onInput`(조합 중 제외) · `onCompositionEnd` → `renderRgFoot`; 제출 때 `submitGate`로 다시 판정 | 단위 "AC34 AC16 AC14", E2E "AC16 AC34 AC47 ...", "AC34: IME 조합 중..." |
| AC35, AC36, AC38 | FND-001 공통 모달(`onKeydown`, `trapTab`, 배경 클릭 무처리) | E2E "AC2 AC3 AC35 AC37"(esc), "AC36", "AC38 AC40" |
| AC37 | 공통 `showModal`(첫 입력 컨트롤 = `rg-kind`), `closeModalInternal(true)` | E2E "AC1 ...", "AC2 AC3 AC35 AC37", "AC19 ... EX13" |
| AC39 | 공통 `onKeydown`(모달 안 input의 Enter 막음) | E2E "AC39" |
| AC40 | views `rgFootHtml`(`disabled` 속성) | 단위 "AC40 AC47", E2E "AC38 AC40" |
| AC41, AC42 | 메모리 상태(기존 FND-001), `navigate`/`onLocation`이 모달을 닫음 | E2E "AC41 EX19", "AC42" |
| AC43, AC45 | lib `nameAfterKind` | 단위 "AC43 EX4", "AC43 EX22", "AC43", "AC45 EX20 EX21", E2E "AC43 AC45 EX4 EX20 EX21 EX22" |
| AC44 | lib `buildGateRequest`(`trim()`) | 단위 "AC44 EX16", E2E "AC14 EX14 AC44 EX16" |
| AC46 | app.ts `onRgKind`(주소 칸 건드리지 않음) | E2E "AC7 AC8 AC46 EX3 EX23" |
| AC47 | lib `submitBlock`, views `rgFootHtml` | 단위 "AC14 AC47 EX24", "AC16 ... EX25", "AC17 ... EX26", "AC40 AC47", 변경 단위 "AC48 AC47", E2E 여러 곳 |
| AC48 | lib `submitGate`(`invalid`); app.ts `RG_ACTIONS.submit` → `renderRgFoot`(포커스가 버튼 줄에 있었고 버튼이 비활성이 되면 `rg-addr`로) | 변경 단위 "AC48" 2개, 변경 E2E "AC48" 2개(클릭, Enter) |
| AC49 | lib `canRegisterGate`, `submitGate`(`denied`); app.ts `onRegisterGate` | 변경 단위 "AC49" 3개, 변경 E2E "AC49" 2개(열기, 제출) |
| AC50 | views `rgBody`(`rg-fields`, `rg-addr` 줄, `rg-basis`, `rg-vault`, `rg-foot` 순서); styles.css "MKT-006" 절 | 변경 단위 "AC50" 2개, 변경 E2E "AC50" |

## 실행한 명령과 결과

- `npm test`: 통과(1345개, 새 `test/mkt-006.test.ts` 39개 포함)
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run build`: 통과
- `npm run e2e`: 통과(678개, 새 `e2e/mkt-006.test.ts` 28개 포함)
- `npx stryker run --mutate web/lib/registerGate.ts,web/views/registerGate.ts`: 91.53%(118개 중 108개 잡힘, 기준 90 이상. lib 96.15, views 82.50)
  - lib 118줄 살아남은 3개: `submitGate`의 권한 거절 분기. 아래 "구현에서 정한 사항"이라 테스트로 고정하지 않았다
  - views 살아남은 7개 중 2개(활성 버튼 줄의 빈 사유, `disabled` 없음)는 그 뒤 `rgFootHtml(null)` 전체 문자열 단언을 더해 잡았다(단위 테스트 "AC40 AC47"). 나머지 5개는 배치용 CSS class 이름(`rg-intro`, `rg-fields`, `rg-addr`, `rg-basis`, `rg-vault`) 문자열이다
- `app.ts`는 단위 테스트 대상이 아니라 변이 테스트에서 뺐다(E2E로 확인)

### 스펙 변경(851af25 → 5c5474e) 회차

- `npm test`: 통과(1366개, 새 `test/mkt-006-change.test.ts` 8개 포함)
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run build`: 통과
- `npm run e2e`: 통과(700개, 새 `e2e/mkt-006-change.test.ts` 6개 포함)
- `npx stryker run --mutate web/lib/registerGate.ts,web/views/registerGate.ts`: 97.46%(118개 중 115개 잡힘, 기준 90 이상. lib 100.00, views 92.50). views 살아남은 3개는 58:64(`select`에 넘기는 동작 이름 `'noop'`)와 60:5 · 64:5(그리드와 주소 줄을 닫는 `'</div>'`)다. 닫는 태그를 빼도 브라우저가 스스로 닫거나 단위 테스트의 정규식 범위가 그대로 맞아 잡히지 않는다. 기존 동작이라 고치지 않았다

## 스펙 변경 조치 내역

바뀐 스펙 항목은 모두 Q22~Q26 "현재 구현대로" 답변을 반영한 것이라 코드는 고치지 않았다.

| 스펙 항목 | 조치 |
|---|---|
| R2, AC50 (Q25 모달 배치) | 테스트만 추가(변경 단위 "AC50" 2개, 변경 E2E "AC50") |
| R6, AC48, 6장 (Q22 누르는 순간 다시 판정한 뒤 화면) | 테스트만 추가(변경 단위 "AC48", "AC48 AC47", 변경 E2E "AC48" 2개) |
| R6, AC18, 6장 (Q24 주소 칸 IME 조합 중 input) | 테스트만 추가(변경 E2E "AC18: 주소 칸에서 IME 조합 중인 input...") |
| R12, AC49, 6장 (Q23 lp 열기 · 제출 거절) | 테스트만 추가(변경 단위 "AC49" 3개, 변경 E2E "AC49" 2개) |
| R10, AC28, 5.2 (Q26 id 이름 확정, `rg-close`를 공통 틀에 다는 것) | 테스트만 추가(변경 단위 "R10 AC28 5.2"). 기존 단위 "AC28 R10", E2E "AC1 AC28 AC37 EX2"가 이미 고정 |
| AC47 (Q26 사유 글자 시점) | 변경 없음(기존 E2E "AC16 AC34 AC47 ..."이 입력마다 사유가 바뀌는 것을 이미 고정). 변경 단위 "AC48 AC47"을 더했다 |
| 0절 검토 요약(크기, 추정 항목 없음, 분할 제안) | 변경 없음(문서 정리) |

## 다른 스펙의 기존 테스트에서 고친 단언

MKT-004 개발 담당의 기존 E2E 테스트(검증 담당 파일 아님) 중 "MKT-006 구현 전에는 [+ Register gate]가 무동작"을 고정한 단언만 고쳤다. MKT-006 R1 · AC1이 이 버튼에 모달을 단다.
- `e2e/mkt-004.test.ts` "AC34": [+ Register gate]가 화면 · 모달을 바꾸지 않는다는 단언을 지우고, MKT-005 버튼과 같이 "모달이 열려도 선택 게이트와 주소가 바뀌지 않는다"로 바꿨다

`test/mkt-004.test.ts` "AC34"(버튼 HTML에 `data-action`이 없다)는 이 구현에서도 그대로 맞아(id로 누름을 받음) 고치지 않았다. `e2e/mkt-004-change.test.ts` "AC42"는 모달이 열리면 Esc로 닫게 되어 있어 고치지 않았다.

## 테스트 이의

없음

## 검증 담당에게 알릴 것

- [✕]의 id `rg-close`는 FND-001 공통 모달 틀(`modalFrame`)을 바꾸지 않고, 모달을 연 직후 app.ts가 그 버튼에 단다. 그래서 단위 테스트(`rgBody`)로는 `rg-close`를 볼 수 없고 E2E로 본다.
- AC42는 모달이 열린 동안 화면 틀이 `inert`라 메뉴를 실제로 누를 수 없어, E2E에서 `location.hash`를 바꿔 확인했다. AC32 역할 변경도 같은 이유로 `#role`에 값과 change 이벤트를 직접 넣어 확인했다.

## 구현에서 정한 사항

- 이름 · 주소 칸에 길이 상한(`maxlength`)을 두지 않았다(5.1 "어떤 문자열이든 예외 없이 받는다").

(스펙 변경으로 지운 항목: lp 권한 거절 → R12 · AC49, 주소 칸 IME 조합 중 즉시 지움 → R6 · AC18, 누르는 순간 다시 판정한 뒤 토스트 없이 버튼 줄만 다시 그림 → R6 · AC48)

## 스펙과 다르게 구현한 부분

없음
