# LPS-002 개발 노트

## AC별 구현 위치

구현 파일
- 계산: `web/lib/registerLp.ts` (`RL_TEXT`, `RL_SHOW_MAX`, `NO_WALLET`, `candLabel`, `candByLabel`, `rlBlock`, `normalizeShow`, `buildLpRequest`, `submitLp`)
- 화면: `web/views/registerLp.ts` (`rlBody`, `rlFootHtml`, `RL_IDS`, `RL_ACTIONS`)
- 연결: `web/app.ts` "LPS-002" 절(`onRegisterLp`, `onRlInst`, `renderRlFoot`, 제출 동작), `LPS_ACTIONS.register`를 `onRegisterLp`로 다시 등록, `onChange` · `onInput` · `onCompositionEnd`의 rl 분기
- 스타일: `web/styles.css` "LPS-002" 절

테스트 파일: 단위 `test/lps-002.test.ts`, E2E `e2e/lps-002.test.ts`. 스펙 변경(Q15~Q18)분은 단위 `test/lps-002-change.test.ts`, E2E `e2e/lps-002-change.test.ts`

| AC | 구현 위치 | 테스트 |
|---|---|---|
| AC1 | views `rlBody`; app.ts `onRegisterLp`(공통 틀 [✕]에 `rl-close`) | 단위 "AC1", E2E "AC1 AC2 AC4 AC6 AC14 EX1 UI1~UI7" |
| AC2 | app.ts `onRegisterLp`(첫 후보, 그 `name`) | 단위 "AC2 AC4 EX1", E2E "AC1 ..." |
| AC3 | app.ts `onRegisterLp`(열 때마다 본문을 처음 값으로 새로 그림) | E2E "AC3" |
| AC4 | lib `candLabel`; views `rlBody` | 단위 "AC2 AC4 EX1", "AC4", E2E "AC1 ..." |
| AC5, AC8, AC9 | views `rlBody`(`field`의 `req`, `help`) | 단위 "AC5 AC8 AC9", E2E "AC5 AC8 AC9 AC12 AC21" |
| AC6 | views `rlBody`; app.ts `onRlInst` | 단위 "AC6 AC7 EX1 EX2 EX3", E2E "AC6 AC10 EX2 EX3 EX4 AC26 AC43" |
| AC7 | views `readonlyInput`(`readonly`) | 단위 "AC6 AC7 ...", E2E "AC7" |
| AC10 | app.ts `onRlInst` | E2E "AC6 AC10 ..." |
| AC11 | views `rlBody`(text 칸) | 단위 "AC11 AC33", E2E "AC11 AC33 EX15" |
| AC12 | views `rlBody`(`rl-notice`가 칸 묶음 뒤, 버튼 줄 앞) | 단위 "AC12", E2E "AC5 ..." |
| AC13, AC41 | lib `rlBlock`; views `rlFootHtml`; app.ts `onInput` → `renderRlFoot` | 단위 "AC13 AC41 EX5 EX6", "AC13 AC26 AC27 AC31", E2E "AC13 AC41 EX5 EX6 AC14" |
| AC14 | lib `rlBlock` | 단위 "AC14 EX1 EX2", E2E "AC13 AC41 ... AC14", "AC1 ..." |
| AC15, AC16 | lib `submitLp`, `buildLpRequest`(공통 `newReq` 한 번) | 단위 "AC15 AC16 AC25 EX7", E2E "AC15 AC16 AC17 AC18 AC24 AC25 EX7 EX8" |
| AC17 | 공통 `newReq`(lib/requests.ts)의 감사 기록 | 단위 "AC17 EX8", E2E "AC15 ..." |
| AC18 | app.ts 제출 동작(`requestCreatedToast`, `closeModalInternal(true)`) | E2E "AC15 ..." |
| AC19 | app.ts 제출 동작(첫 누름에서 disabled, 모달 닫음. 닫힌 뒤에는 `rlOpen()`이 거짓) | E2E "AC19" |
| AC20 | FND-001 공통 모달 닫기(`data-modal`) | E2E "AC20 EX9" (cancel, close) |
| AC21 | views `rlBody`(자동 확인 표 없음) | 단위 "AC21 R9", E2E "AC5 ..." |
| AC22 | views `rlBody`(`esc`) | 단위 "AC22 EX10", E2E "AC22 EX10" |
| AC23 | APR-002 `applyRequest`(기존 구현, 바꾸지 않음) | 단위 "AC23 EX11", E2E "AC23 EX11" |
| AC24 | lib `submitLp`(`lpList`를 건드리지 않음) | 단위 "AC24 EX8", E2E "AC15 ..." |
| AC25 | 공통 `newReq`의 `auditTime` | 단위 "AC25", "AC15 ...", E2E "AC15 ..." |
| AC26, AC43 | lib `rlBlock`(KYB 먼저) | 단위 "AC26 AC43 EX3", E2E "AC6 AC10 ... AC26 AC43" |
| AC27, AC42 | lib `rlBlock`(지갑 "—") | 단위 "AC27 AC42", E2E "AC27 AC42"(번들의 첫 후보 지갑을 "—"로 바꿔 엶) |
| AC28 | lib `rlBlock`(순서) | 단위 "AC28 EX12", E2E "AC28 EX12" |
| AC29 | lib `rlBlock` · `submitLp`(중복 검사 없음) | 단위 "AC29 EX18", E2E "AC29 EX18" |
| AC30 | app.ts `onInput`(조합 중 제외) · `onCompositionEnd` → `renderRlFoot` | E2E "AC30" |
| AC31 | app.ts 제출 동작이 누르는 순간 값으로 `submitLp`(다시 판정), 실패면 버튼 줄만 다시 그림 | 단위 "AC13 AC26 AC27 AC31", E2E "AC31" |
| AC32 | FND-001 공통 `onKeydown`(모달 안 input의 Enter 막음) | E2E "AC32" |
| AC33 | views `rlBody`(`maxlength="500"`) | 단위 "AC11 AC33", E2E "AC11 AC33 EX15" |
| AC34 | lib `rlBlock`(`trim()` 기준) | 단위 "AC34 EX14", E2E "AC34 EX14" |
| AC35 | lib `normalizeShow` | 단위 "AC35 EX13", E2E "AC35 EX13" |
| AC36 | 역할 검사 없음; 공통 `newReq` | 단위 "AC36 EX16", E2E "AC36 EX16"(appr, co) |
| AC37 | FND-001 `setRole` · `onLocation`이 모달을 닫음 | E2E "AC37" 2개(역할, 주소) |
| AC38 | 메모리 상태(FND-001) | E2E "AC38 EX17" |
| AC39 | views `rlBody`(후보 없음 분기); lib `rlBlock(undefined)` = 빈 사유 | 단위 "AC39 R14", E2E "AC39 AC44"(번들의 `LP_CAND`를 빈 배열로 바꿔 엶) |
| AC40 | app.ts `onRegisterLp`, lib `rlBlock` | 단위 "AC40", E2E "AC40"(번들의 첫 후보 name을 빈 값으로 바꿔 엶) |
| AC44 | FND-001 공통 모달 닫기 | E2E "AC39 AC44" |
| AC45 | views `rlBody`(후보 없음 분기: `field`의 라벨 · `*` · 도움말, `rl-notice`) | 단위 "AC45 R14"(change), E2E "AC45"(change) |
| AC46 | app.ts `renderRlFoot`(포커스가 버튼 줄 밖이면 그대로) | E2E "AC46"(change) |
| AC47 | app.ts `renderRlFoot`(같은 id의 활성 버튼으로 돌림) | E2E "AC47"(change) |
| AC48 | app.ts 제출 동작(막히면 `renderRlFoot`만), `renderRlFoot`(비활성이면 표시 이름 칸) | E2E "AC48"(change) |
| AC49 | lib `normalizeShow` | 단위 "AC49 EX19"(change). 한 줄 입력 칸은 브라우저가 줄바꿈을 지워 화면으로 넣을 수 없으므로 E2E는 두지 않았다 |
| UI1~UI7 | views `RL_IDS` | 단위 "UI1~UI7 5.3"(change), 기존 단위 · E2E "UI1~UI7" |

기존 테스트 수정: `e2e/lps-001.test.ts`의 "AC28 EX28" 테스트(개발 담당이 LPS-001 때 쓴 것)는 "LPS-002 구현 전 [+ Register LP]는 아무 일도 없다"를 고정하고 있었다. 이 스펙이 그 버튼으로 모달을 열게 하므로(2절 "다른 스펙과의 경계") 모달이 1개 열리는 것으로 바꾸고, 주소와 토스트가 바뀌지 않는 판정은 그대로 두었다(MKT-006이 `e2e/mkt-004.test.ts` AC34를 바꾼 방식과 같다). 단위 `test/lps-001.test.ts`의 AC28(버튼이 있고 비활성이 아님)은 그대로 통과한다.

## 실행한 명령과 결과

- `npm test`: 통과(1454개, 새 `test/lps-002.test.ts` 29개 포함)
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run build`: 통과
- `npm run e2e`: 통과(774개, 새 `e2e/lps-002.test.ts` 30개 포함)
- `npx stryker run --mutate web/lib/registerLp.ts,web/views/registerLp.ts`: 첫 실행 90.48%(84개 중 76개 잡힘). 뷰의 중복 조건(`c === undefined || o.cands.length === 0` → `c === undefined`)을 줄이고 단위 테스트의 지갑 없음 값을 상수 대신 글자 "—"로 바꾼 뒤 다시 실행해 95.00%(80개 중 76개 잡힘, 기준 90 이상. lib 97.78, views 91.43)
  - lib 91줄 `c === undefined`: `rlBlock(undefined)`가 이미 빈 사유를 돌려주므로 같은 동작인 변이다(타입 좁히기용 조건)
  - views 58줄 2개: 후보 0개일 때 Institution 라벨의 `*`와 도움말. "구현에서 정한 사항"이라 테스트로 고정하지 않았다 (스펙 변경 뒤 AC45 테스트가 이 둘을 확인한다)
  - views 62줄 `'noop'`: 선택 상자의 `data-on` 이름. app.ts가 `rl-inst` 변경을 id로 먼저 받아 처리하므로 값이 쓰이지 않는다
- `app.ts`는 단위 테스트 대상이 아니라 변이 테스트에서 뺐다(E2E로 확인)

### 스펙 변경(a6ce6ba → HEAD) 뒤 실행

- `npm test`: 통과(1468개, 새 `test/lps-002-change.test.ts` 3개 포함)
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run build`: 통과
- `npm run e2e`: 통과(797개, 새 `e2e/lps-002-change.test.ts` 4개 포함)
- 변이 테스트: 소스 파일을 바꾸지 않아(테스트만 추가) 대상 파일이 없어 실행하지 않았다

## 스펙 변경 조치 내역

변경 확인: `git diff a6ce6ba HEAD -- specs/LPS-002/spec.md`. Q15~Q18 답이 모두 "현재 구현대로"라 코드는 바꾸지 않았다.

| 스펙 항목 | 조치 |
|---|---|
| R14, AC45, 6장 빈 목록 행 (Q15) | 테스트만 추가(단위 "AC45 R14", E2E "AC45") |
| R15, AC46, AC47, AC48, 6장 누름 순간 · 버튼 줄 다시 그림 행 (Q16) | 테스트만 추가(E2E "AC46", "AC47", "AC48") |
| R7, AC49, EX19, 5.2, 6장 줄바꿈 행 (Q17) | 테스트만 추가(단위 "AC49 EX19") |
| 5.3 UI1~UI7 (Q18) | 테스트만 추가(단위 "UI1~UI7 5.3". 기존 테스트도 이미 같은 id를 확인한다) |
| 0장 검토 요약 | 변경 없음(문서 요약) |

## 테스트 이의

없음

## 검증 담당에게 알릴 것

- AC23: APR-002의 `applyReq`(lp_register)는 R11의 6개 필드에 더해 `users: []`를 넣는다. 단위 · E2E 테스트는 R11의 6개 필드만 비교한다.
- AC27 · AC39 · AC40은 예시 데이터로 만들 수 없는 조건이다. E2E에서는 `page.route`로 `dist/app.js`의 `LP_CAND` 글자를 바꿔 열었다(`e2e/lps-002.test.ts`의 `patch`).

## 구현에서 정한 사항

- 선택 상자 `option`의 `value`는 선택지 글자(`<inv> · <name>`)와 같다(FND-001 `select` 부품 규칙). 같은 글자의 후보가 둘이면 첫 후보를 고르게 되지만, 중복 `inv`는 입력 계약(5.1) 밖이다.
- 제출 뒤 포커스는 FND-001 공통 처리대로 모달을 연 [+ Register LP]로 돌아간다.

(스펙 변경으로 지움: 후보 0개일 때 라벨 · 도움말 · 안내 문장 배치는 R14 · AC45가, 줄바꿈 문자 범위는 R7 · AC49가, 막힌 제출 뒤 모달 유지와 포커스는 R15 · AC46~AC48이 정했다.)

## 스펙과 다르게 구현한 부분

없음
