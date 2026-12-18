판정: PASS
회차: 1
차수: 1

# LPS-002 검증 리포트 (보강 차수 1)

보강 내용: Q15~Q18 답("현재 구현대로")으로 R14 보강 · R15 신설 · R7 줄바꿈 범위 · 5.3 UI1~UI7 확정, AC45~AC49 · EX19 추가. 새 스펙 전체를 기준으로 다시 봤다.

## 이전 차수 처리

- 이전 차수(차수 0) 최종 리포트 커밋 86cc93b 뒤 제품 코드는 바뀌지 않았다. `git diff --stat 86cc93b HEAD`에 `web/`가 없고, 바뀐 것은 개발 담당의 테스트 `test/lps-002-change.test.ts` · `e2e/lps-002-change.test.ts`와 specs/ 문서뿐이다.
- 이전 차수 검증 테스트(`test/lps-002-verify.test.ts`, `e2e/lps-002-verify.test.ts`)를 새 스펙과 대조했다. 어긋나거나 새 스펙보다 느슨한 것은 없다. 저장 값 불변식은 이미 `/\r\n|\r|\n/`를 공백 하나로 바꾸는 규칙(AC49)으로 비교하고, "verify AC31 Q6(D5)"의 사유 글자 "Display name required" 확인은 R15 "버튼 줄만 다시 그린다"와 맞는다. 고치지 않고 그대로 쓴다.
- dev-notes.md "검증 담당에게 알릴 것"(AC23 `users: []`, AC27 · AC39 · AC40 번들 패치)을 확인했다. R11은 6개 필드만 정하므로 `users: []`는 결함이 아니다.

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 통과(1471개. 개발 담당 1468개 + 이번에 더한 `test/lps-002-verify-2.test.ts` 3개) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run build` | 통과(`npm run e2e`가 먼저 실행) |
| `npm run e2e` | 통과(801개. 개발 담당 797개 + 이번에 더한 `e2e/lps-002-verify-2.test.ts` 4개) |
| `npx stryker run --mutate web/lib/registerLp.ts:91-91,web/views/registerLp.ts:58-58,web/views/registerLp.ts:62-62` | 전체 15, 잡음 13, 살아남음 2 (아래) |

dev-notes.md의 실행 결과(스펙 변경 뒤 단위 1468개, E2E 797개 통과)는 직접 실행해 맞음을 확인했다(이번에 더한 3개 · 4개를 빼면 같은 수).

## 변이 테스트

보강 차수 1의 1회차이고 이전 차수 리포트 커밋(86cc93b) 뒤 제품 코드가 바뀌지 않고 테스트만 늘었으므로 전체를 다시 돌리지 않았다. 이전 차수의 살아남은 변이가 있는 줄만 대상으로 새 테스트가 잡는지 확인했다.

- `web/lib/registerLp.ts:91`, `web/views/registerLp.ts:58`, `web/views/registerLp.ts:62`: 위 stryker 명령(단위 테스트 대상). views 58줄의 두 변이(이전 "나", 후보 0건 라벨의 `*` · 도움말)를 개발 담당의 "AC45 R14" 단위 테스트가 잡는다. 91:7 · 62:84는 그대로 살아남았다(이전과 같은 "다").
- `web/app.ts:1390~1394`(이전 "나" 12건과 "다" 2건): 변이 테스트 명령은 단위 테스트만 돌려 app.ts에 닿지 않으므로, 이전 차수와 같이 작업 폴더 안 임시 사본(`web/app.mut.ts`)에 변이를 하나씩 넣어 `web/dist/app.js`로 빌드하고 `e2e/lps-002-change.test.ts`를 돌렸다(확인 뒤 사본 삭제, 원래 번들 다시 빌드). 14건 중 13건을 잡았다(아래 "E2E로 확인"). 1394:3 `?.focus` → `.focus`만 살아남았다(이전과 같은 "다").

점수는 이전 전체 결과(전체 178, 잡음 76, 살아남음 102)에서 단위 테스트가 새로 잡은 2건만큼 고쳤다. app.ts의 E2E로 잡힌 변이는 stryker 점수에 들어가지 않으므로 "E2E로 확인"으로 옮겼다.

변이 점수: 43.82% (전체 178, 잡음 78, 살아남음 100)
살아남은 변이 분류: 가 0건, 나 0건, 다 28건, E2E로 확인 74건, 범위 밖 0건

- 파일별: `web/lib/registerLp.ts` 97.78%(45 중 44), `web/views/registerLp.ts` 97.14%(35 중 34), `web/app.ts` 0%(98 중 0, 단위 테스트가 닿지 않음). CLAUDE.md 기준 90에 못 미친다. "가"가 0건이라 판정에는 넣지 않았다(릴리스 관문이 다룬다). E2E로 잡히는 74건을 잡음으로 치면 152/178 = 85.4%다.
- 이전 차수 대비 바뀐 분류: "나" 12건(app.ts 1390~1394, 버튼 줄 다시 그린 뒤 포커스)은 R15 · AC46~AC48로 스펙이 정한 동작이 되었고 개발 담당의 E2E "AC46" · "AC47" · "AC48"이 모두 잡아 "E2E로 확인"으로 옮겼다. "나" 2건(views 58:80 · 58:87)은 단위 테스트 "AC45 R14"가 잡아 살아남은 변이에서 빠졌다. "다"였던 app.ts:1394:4 조건 → `false`는 이전 이유("버튼 줄 안 포커스로 다시 그려지는 경우는 제출이 막힐 때뿐")가 R15 · AC47(입력으로 다시 그려도 활성이면 같은 버튼으로 돌림)로 틀리게 되었고, E2E "AC47"이 잡아 "E2E로 확인"으로 옮겼다.
- 이번에 더한 테스트는 이미 잡힌 변이를 살리지 않으므로 다시 돌리지 않았다.

### 나 (0건)

없음

### 다 (어떤 입력에서도 결과와 화면이 같은 변이, 28건)

| 위치 | 변이 | 같은 이유 |
|---|---|---|
| web/lib/registerLp.ts:91:7 | `c === undefined \|\| …` → `false \|\| …` | `rlBlock(undefined, …)`는 언제나 `''`(null 아님)을 돌려주므로 뒤 조건만으로도 `invalid`가 된다(이번 stryker 실행에서도 살아남음) |
| web/views/registerLp.ts:62:84 | `'noop'` → `""` | `data-on` 값은 `runOn`만 읽는데, `rl-inst` 변경은 app.ts `onChange`가 id로 먼저 받아 `return`하므로 `runOn`에 닿지 않는다(이번 stryker 실행에서도 살아남음) |
| web/app.ts:569:7 | 조건 → `(… && t.id === RL_IDS.show) \|\| t.closest('#modal-root')` | 모달 안의 다른 입력은 원래 코드에서도 다음 줄 `[data-filters]` 검사에서 아무 일 없이 끝난다(`data-filters`는 `#view`의 화면에만 있다). 변이가 부르는 `renderRlFoot`은 Register LP 모달이 아니면 `rlOpen()`이 거짓이라 아무 일도 없고, Register LP 모달의 `rl-inst` `input` 이벤트에서는 버튼 줄을 한 번 더 그린 직후 `change`의 `onRlInst`가 같은 값으로 다시 그린다(포커스는 선택 상자라 버튼 줄 밖, R15대로 그대로). 읽기 전용 칸에는 `input`이 생기지 않는다 |
| web/app.ts:569:7 | `t instanceof HTMLInputElement && t.id === RL_IDS.show` → `true` | 위와 같다 |
| web/app.ts:569:40 | `t.id === RL_IDS.show` → `true` | 위와 같다(입력 요소로 한정될 뿐) |
| web/app.ts:571:11 | `(isComposing) \|\| composing.has(t)` → `&&` | 브라우저에서 `isComposing`이 참인 `input`은 `compositionstart`와 `compositionend` 사이에만 생기고, 그동안 `composing`에 칸이 들어 있다. 두 조건이 늘 함께 참 · 거짓이다 |
| web/app.ts:571:12 | `e instanceof InputEvent && e.isComposing` → `false` | 위와 같은 이유로 `composing.has(t)`만으로 결과가 같다 |
| web/app.ts:598:7 | 조건 → `(… && t.id === RL_IDS.show) \|\| t.closest('#modal-root')` | `compositionend` 뒤 원래 코드는 `[data-filters]` 안일 때만 동작하는데 모달에는 그런 칸이 없다. 변이가 부르는 `renderRlFoot`은 Register LP 모달이 아니면 아무 일도 없고, 그 모달에서 조합이 일어나는 칸은 `rl-show`뿐이다 |
| web/app.ts:598:7 | `t instanceof HTMLInputElement && t.id === RL_IDS.show` → `true` | 위와 같다 |
| web/app.ts:598:40 | `t.id === RL_IDS.show` → `true` | 위와 같다 |
| web/app.ts:1371:10 | `rlOpen()` 전체 → `true` | `rlOpen()`을 부르는 곳(`renderRlFoot`, `onRlInst`, 제출 동작)은 모두 Register LP 모달 안 요소의 이벤트에서만 불린다. 그 요소들은 모달이 열려 있을 때만 있고, `renderRlFoot`은 `foot`도 따로 검사한다 |
| web/app.ts:1371:10 | `&&` → `\|\|` | 위와 같다 |
| web/app.ts:1371:10 | `modal !== null` → `true` | 위와 같다 |
| web/app.ts:1371:28 | `querySelector(...) !== null` → `true` | 위와 같다 |
| web/app.ts:1382:52 | `''` → `"Stryker was here!"` | 표시 이름 칸이 없는 경우는 후보 0건뿐인데, 그때는 `rlCand()`가 undefined라 `rlBlock`은 표시 이름과 관계없이 `''`, `submitLp`는 `invalid`다 |
| web/app.ts:1388:7 | `!rlOpen() \|\| !foot` → `false` | `renderRlFoot`은 `rl-show` 입력(모달 안), `onRlInst`(rlOpen 검사 뒤), 제출 실패(rlOpen 검사 뒤)에서만 불려 `foot`이 늘 있다 |
| web/app.ts:1388:7 | `\|\|` → `&&` | 위와 같다 |
| web/app.ts:1394:3 | `?.focus` → `.focus` | 대상이 null이 되는 경우는 표시 이름 칸이 없는 후보 0건에서 버튼 줄 안 포커스로 다시 그릴 때뿐인데, 그때 버튼은 `disabled`라 누를 수 없고 `rl-show` 입력 · 기관 변경도 생기지 않는다. 이번 E2E 사본 실행(`e2e/lps-002-change.test.ts`)에서도 살아남음 |
| web/app.ts:1400:7 | `!rlOpen() \|\| !c` → `false` | 선택 상자 값은 늘 선택지 글자 중 하나라 `candByLabel`이 undefined를 돌려주지 않고, 모달은 열려 있다 |
| web/app.ts:1400:7 | `\|\|` → `&&` | 위와 같다 |
| web/app.ts:1404:7 | `kyb instanceof HTMLInputElement` → `true` | 선택 상자가 있으면 KYB 칸도 늘 있다 |
| web/app.ts:1405:7 | `wallet instanceof HTMLInputElement` → `true` | 위와 같다(Lending wallet 칸) |
| web/app.ts:1406:7 | `show instanceof HTMLInputElement` → `true` | 위와 같다(표시 이름 칸) |
| web/app.ts:1412:30 | `''` → `"Stryker was here!"` | 후보 0건일 때만 쓰이는 값인데 그때 `rlBody`는 표시 이름을 그리지 않고 `rlBlock(undefined, …)`은 `''`다 |
| web/app.ts:1414:3 | `?.querySelector` → `.querySelector` | `openModal` 바로 뒤라 `modalEl()`이 늘 있다 |
| web/app.ts:1414:3 | `?.setAttribute` → `.setAttribute` | 공통 모달 틀에는 늘 `.mh [data-modal="close"]`가 있다 |
| web/app.ts:1418:7 | `!rlOpen()` → `false` | `rl-submit` 동작은 Register LP 모달 안의 버튼에서만 일어난다. 빠른 두 번째 누름은 첫 누름이 같은 동작 안에서 모달을 지운 뒤라 버튼에 닿지 않는다(`verify AC19` dblclick) |
| web/app.ts:1426:7 | `target instanceof HTMLButtonElement` → `true` | `data-action`이 달린 요소는 늘 `<button>`이다 |

### E2E로 확인 (74건)

| 위치(변이 id) | 잡는 E2E 테스트 |
|---|---|
| app.ts:530 (0) | e2e/lps-001.test.ts "AC36 EX21: appr 역할로 INV-L003 요청" |
| app.ts:530 (1, 4, 5, 6), 569 (8, 13, 15), 571 (16, 18, 19, 23), 1386 (46), 1388 (47, 50, 51), 1398 (64), 1400 (65, 68, 69), 1406 (75) | e2e/lps-002-verify.test.ts "verify R6 B6 AC10 AC26" (e2e/lps-002.test.ts AC6 AC10 · AC13 AC41도 본다) |
| app.ts:530 (2, 3) | 전체 E2E의 "AC127: 모달 안 선택 상자(rcode 포함)는 처리를 실행하고 모달을 다시 만들지 않는다" |
| app.ts:569 (7, 11) | 전체 E2E의 "AC47: 고른 마켓이 데이터 변경으로 사라지면 …" |
| app.ts:569 (14), 1370 (34), 1371 (36, 39, 41, 42), 1375 (43), 1380 (44), 1413 (80), 1417 (85), 1418 (86, 87), 1421 (89, 91, 92) | e2e/lps-002-verify.test.ts "verify B13 AC14 AC15 AC18" (e2e/lps-002.test.ts AC15 … EX8도 본다) |
| app.ts:571 (17, 20), 598 (25, 30, 31, 32) | e2e/lps-002.test.ts "AC30" |
| app.ts:598 (24, 28) | 전체 E2E의 "AC41: IME 조합 중에는 거르지 않고 compositionend 뒤에 거른다 …" |
| app.ts:1322 (33), 1410 (76), 1414 (83, 84) | e2e/lps-001.test.ts "AC28: [+ Register LP]는 …(모달은 LPS-002)" |
| app.ts:1404 (71), 1405 (73) | e2e/lps-002.test.ts "AC6 AC10 EX2 EX3 EX4 AC26 AC43" |
| app.ts:1412 (77) | e2e/lps-002-verify.test.ts "verify AC19" |
| app.ts:1412 (78) | e2e/lps-002-verify.test.ts "verify R14 A8 AC44 Q6(D5)" |
| app.ts:1421 (90, 93) | e2e/lps-002.test.ts "AC31" |
| app.ts:1426:7 조건 → `false`, 1426:62 `true` → `false` | e2e/lps-002-verify.test.ts "verify AC19 Q12" |
| app.ts:1429 (97) | e2e/lps-002.test.ts "AC15 AC16 AC17 AC18 AC24 AC25 EX7 EX8" |
| app.ts:1390:19 조건 → `true`, 1390:19 `&&` → `\|\|`, 1390:88 `''` → `"Stryker was here!"`, 1392:7 `!focusId` → `false` (이번 차수에 "나"에서 옮김) | e2e/lps-002-change.test.ts "AC46" |
| app.ts:1390:19 조건 → `false`, 1392:7 `!focusId` → `true` (이번 차수에 "나"에서 옮김) | e2e/lps-002-change.test.ts "AC47" · "AC48" |
| app.ts:1392:7 `!focusId` → `focusId` (이번 차수에 "나"에서 옮김) | e2e/lps-002-change.test.ts "AC46" · "AC47" · "AC48" |
| app.ts:1394:4 조건 → `true`, 1394:4 `&&` → `\|\|` (이번 차수에 "나"에서 옮김) | e2e/lps-002-change.test.ts "AC48" |
| app.ts:1394:42 `!again.disabled` → `again.disabled` (이번 차수에 "나"에서 옮김) | e2e/lps-002-change.test.ts "AC47" · "AC48" |
| app.ts:1394:4 조건 → `false` (이번 차수에 "다"에서 옮김) | e2e/lps-002-change.test.ts "AC47" |

## E2E 테스트

이번 차수에 추가한 흐름(e2e/lps-002-verify-2.test.ts, 4개)
- R15 · AC48 · 6장 "버튼 줄을 다시 그림": 포커스가 활성 [Submit for approval]에 있을 때 입력으로 표시 이름이 비어 버튼이 비활성이 되면 포커스가 표시 이름 칸으로 옮겨 간다(제출 경로가 아닌 입력 경로), 사유 "Display name required", 데이터 그대로
- R15: 포커스가 표시 이름 칸(버튼 줄 밖)일 때 키보드로 지우고 다시 입력해 버튼이 비활성 · 활성으로 바뀌어도 포커스가 표시 이름 칸에 남는다
- R15 · AC31 · AC48: 마우스로 누른 제출이 누르는 순간 판정에 막히면 모달 유지, `disabled`, 사유 글자, 포커스는 표시 이름 칸, 데이터 그대로. 이어서 키보드로 값을 넣으면 활성이 되고 제출되어 REQ-L-0013이 생긴다
- R15 · AC46: 선택 상자에서 End(F, 비활성) → Home(D, 활성)으로 바꿔도 포커스가 선택 상자에 남는다

이전 차수에 추가한 흐름(e2e/lps-002-verify.test.ts, 19개)은 그대로 쓴다: B13 키보드만으로 열기 · 제출 · Cancel, Esc 닫기 · 포커스 복귀, Tab 가두기, 후보 0건 모달의 포커스 · Esc · [✕], 기관 되돌림 때 사유 갱신, AC13 비활성 누름, AC33 붙여 넣기, AC19 dblclick · 첫 누름 비활성, B10 · B11 1280px · 400px 넘침(후보 0건 모달 포함), B14 라이트 · 다크 명도 대비(후보 0건 "No results" 포함), AC31 막힌 뒤 Tab 포커스.

AC45(후보 0건의 라벨 · 도움말 · 안내 문장 순서)는 개발 담당의 e2e/lps-002-change.test.ts "AC45"가 실제 화면 글자 순서로 본다. AC49(줄바꿈 범위)는 한 줄 입력 칸이 브라우저에서 줄바꿈을 지워 화면으로 넣을 수 없는 값이라(스펙 6장 줄바꿈 행) 단위 테스트로만 본다.

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/app.ts:1382, 1388(`!foot`), 1394(`?.`), 1400(`!c`), 1404~1406(`instanceof`), 1414(`?.`), 1418(`!rlOpen()`) | 값이 없을 때를 막는 방어 분기가 어느 경로로도 실행되지 않는다(변이 "다" 목록). 동작에는 영향이 없다. (이전 차수에서 옮김. 1394의 삼항 조건은 R15 · AC47로 실행되는 분기가 되어 목록에서 뺐다) |

## 테스트 이의 답변

없음(dev-notes.md에 테스트 이의 없음)

## 추가하거나 고친 테스트 파일

- 추가: test/lps-002-verify-2.test.ts (3개. AC49 · 5.2 고정 입력(`\r\n` 하나 · `\n\r` 둘 · `\r\r\n` 둘 · 줄바꿈 옆 공백 유지 · 줄바꿈만이면 빈 값), AC49 불변식(씨앗 고정 2000건: 가운데 줄바꿈 n개는 공백 n개, 줄바꿈 아닌 글자는 순서 그대로, 실패 시 입력 출력), AC49 · EX19 제출 시 `payload.show` · `summary` · 감사 기록 `reason`)
- 추가: e2e/lps-002-verify-2.test.ts (4개, 위 E2E 목록)
- 이전 차수 검증 테스트(test/lps-002-verify.test.ts, e2e/lps-002-verify.test.ts)는 새 스펙과 어긋나지 않아 고치지 않았다. 개발 담당 테스트 파일은 고치지 않았다.

## 스펙 질문

1. (이전 리포트 질문 3, dev-notes "구현에서 정한 사항") 선택지 `option`의 `value`를 선택지 글자(`<inv> · <name>`)와 같게 둔다. 같은 글자의 후보가 둘이면 첫 후보가 골라진다(중복 `inv`는 입력 계약 5.1 밖이고, `inv`가 다르고 글자가 같은 경우는 없다).
2. (이전 리포트 기록 5, dev-notes "구현에서 정한 사항") 제출 뒤 포커스가 [+ Register LP]로 돌아가는 것은 Q6 답(D5 "닫으면 연 버튼으로 포커스")과 같아 질문이 아니다. 기록만 남긴다.

(이전 리포트 질문 1(후보 0건 라벨 · 도움말 · 안내 문장)은 Q15 답(R14 · AC45), 질문 2(버튼 줄 다시 그린 뒤 포커스)는 Q16 답(R15 · AC46~AC48), 질문 4(`\r\n` 처리)는 Q17 답(R7 · AC49)으로 spec.md에 답이 적혀 옮기지 않는다.)
