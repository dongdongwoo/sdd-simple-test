판정: PASS
회차: 2
차수: 0

# LPS-002 검증 리포트

## 회차 이력

- 1회차: PASS, 결함 0건(품질 지적 하 1건). 정합 체크 1회차 FAIL: 변이 `web/app.ts:1426` 2건을 "다"로 잘못 분류했고 AC19 "첫 누름에서 버튼이 비활성"을 보는 테스트가 없었다.

## 2회차 처리 (지시: conformance-report.md "검증 agent에게 요청할 사항")

- 요청 1(AC19 · Q12 · 6장 "빠르게 두 번 누름"): e2e/lps-002-verify.test.ts에 "verify AC19 Q12: 첫 누름 직후 잡아 둔 [Submit for approval] 요소가 비활성이고, 다시 눌러도 요청은 한 건"을 더했다. `document.getElementById('rl-submit')`로 요소를 잡아 두고 `click()` 한 번 뒤 `disabled === true`, `isConnected === false`(모달 닫힘)를 보고, 같은 요소를 한 번 더 눌러도 요청 2건(초기 1 + 1) · `seq.req` 14 · 감사 기록 1건 · 모달 0개 · 콘솔 오류 없음을 본다.
- 변이 확인: 작업 폴더 안 임시 사본 `web/app.mut.ts`에 변이를 하나씩 넣어 `web/dist/app.js`로 빌드하고 AC19 E2E를 돌렸다(확인 뒤 사본 삭제, 원래 번들 다시 빌드).
  - `web/app.ts:1426:7` 조건 → `false`: 새 테스트 실패(잡음)
  - `web/app.ts:1426:62` `true` → `false`: 새 테스트 실패(잡음)
  - 두 건을 "다"에서 "E2E로 확인"으로 옮겼다. 정합 체크 리포트의 분류 이의("가")는 이 테스트로 해소되었다.
- 1회차 리포트 커밋(f73fc37) 뒤 제품 코드(`web/`)는 바뀌지 않았다(`git diff --stat f73fc37 HEAD -- web` 비어 있음). 고칠 결함 · 품질 지적("하" 1건)은 그대로다.

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 통과(1465개. 검증 추가 `test/lps-002-verify.test.ts` 11개 포함) (2회차 재실행) |
| `npm run lint` | 통과 (2회차 재실행) |
| `npm run typecheck` | 통과 (2회차 재실행) |
| `npm run build` | 통과(`npm run e2e`가 먼저 실행) |
| `npm run e2e` | 통과(2회차 793개. 검증 추가 `e2e/lps-002-verify.test.ts` 19개 포함) |
| (1회차) `npx stryker run --mutate web/app.ts:31-31,web/app.ts:59-61,web/app.ts:530-533,web/app.ts:569-573,web/app.ts:598-601,web/app.ts:1322-1322,web/app.ts:1364-1431,web/lib/registerLp.ts,web/views/registerLp.ts` | 아래 변이 테스트 |

dev-notes.md의 실행 결과(단위 1454개 통과, E2E 774개 통과)는 직접 실행해 맞음을 확인했다(검증 테스트를 더하기 전 `npm test` 1454개 통과).

## 변이 테스트

대상은 `changed-ranges.sh main`의 출력을 그대로 넣었다(위 명령). 변이 테스트 명령은 단위 테스트(`npm test`)만 돌리므로 `web/app.ts`(DOM 연결, 단위 테스트 대상 아님) 변이 98건은 모두 살아남았다. 이 98건은 작업 폴더 안 임시 사본(`.stryker-tmp/e2emut*`, 확인 뒤 지움)에 변이를 하나씩 넣어 빌드하고 E2E로 다시 돌려 분류했다(먼저 `e2e/lps-002.test.ts` · `e2e/lps-002-verify.test.ts` · `e2e/lps-001.test.ts`, 거기서 살아남은 입력 처리 분기 변이 12건은 `e2e/*.test.ts` 전체).

2회차: 1회차 리포트 커밋(f73fc37) 뒤 제품 코드의 바뀐 줄이 없어 변이 테스트를 다시 돌리지 않았다. 아래 점수는 1회차 전체 실행 결과를 옮긴 것이고, 분류는 `web/app.ts:1426` 2건을 "다"에서 "E2E로 확인"으로 옮겼다(위 "2회차 처리").
재작업 줄 변이: 전체 0, 잡음 0, 살아남음 0

변이 점수: 42.70% (전체 178, 잡음 76, 살아남음 102)
살아남은 변이 분류: 가 0건, 나 12건, 다 29건, E2E로 확인 61건, 범위 밖 0건

- 파일별: `web/lib/registerLp.ts` 97.78%(45 중 44), `web/views/registerLp.ts` 91.43%(35 중 32), `web/app.ts` 0%(98 중 0, 단위 테스트가 닿지 않음). 점수는 CLAUDE.md 기준 90에 못 미친다. "가"가 0건이라 판정에는 넣지 않았다(릴리스 관문이 다룬다). E2E로 잡히는 61건을 잡음으로 치면 137/178 = 77.0%이고, 나머지는 "나" 12건 · "다" 29건이다.
- 검증 단위 테스트를 더한 뒤 변이 테스트를 다시 돌리지 않았다. "가"가 처음부터 0건이었고, 단위 테스트로 남은 lib · views 생존 4건은 "나" 2건 · "다" 2건이라 더한 테스트가 잡을 대상이 아니다.

### 나 (스펙이 정하지 않은 동작, 12건)

| 위치 | 변이 | 이유 |
|---|---|---|
| web/views/registerLp.ts:58:80 | `{ req: true, help: T.instHelp }` → `{}` | 후보 0건일 때 Institution 라벨의 `*`과 도움말이 사라진다. R14 · AC39는 선택 상자와 세 칸만 숨기라고 하고 라벨 · 도움말 표시는 정하지 않았다(spec-review-2 4-1 미정). 스펙 질문 1 |
| web/views/registerLp.ts:58:87 | `req: true` → `false` | 같은 이유(후보 0건일 때 `*` 표시). 스펙 질문 1 |
| web/app.ts:1390:19 | `active instanceof HTMLElement && foot.contains(active)` → `true` | 기관을 바꾸면 포커스가 Institution 선택 상자에서 표시 이름 칸으로 옮겨 간다. 버튼 줄을 다시 그린 뒤의 포커스 위치는 스펙에 없다. 스펙 질문 2 |
| web/app.ts:1390:19 | 같은 조건 → `false` | AC31로 막힌 뒤 포커스가 문서 본문으로 빠진다(Tab은 FND-001 가두기로 모달 안에 돌아온다. `verify AC31 Q6(D5)`로 확인). 스펙 질문 2 |
| web/app.ts:1390:19 | `&&` → `\|\|` | 첫 행과 같은 결과(기관 변경 때 포커스 이동). 스펙 질문 2 |
| web/app.ts:1390:88 | `''` → `"Stryker was here!"` | 다시 그릴 때마다 포커스를 표시 이름 칸으로 옮긴다(기관 변경 때 포커스 이동). 스펙 질문 2 |
| web/app.ts:1392:7 | `!focusId` → `focusId` | 기관 변경 때 포커스 이동, AC31 뒤 포커스 빠짐. 스펙 질문 2 |
| web/app.ts:1392:7 | `!focusId` → `true` | AC31 뒤 포커스가 본문으로 빠진다. 스펙 질문 2 |
| web/app.ts:1392:7 | `!focusId` → `false` | 기관 변경 때 포커스가 표시 이름 칸으로 옮겨 간다. 스펙 질문 2 |
| web/app.ts:1394:4 | `again instanceof HTMLButtonElement && !again.disabled` → `true` | AC31 뒤 비활성 버튼에 포커스를 주려다 실패해 본문으로 빠진다. 스펙 질문 2 |
| web/app.ts:1394:4 | `&&` → `\|\|` | 같은 결과. 스펙 질문 2 |
| web/app.ts:1394:42 | `!again.disabled` → `again.disabled` | 같은 결과. 스펙 질문 2 |

### 다 (어떤 입력에서도 결과와 화면이 같은 변이, 29건)

| 위치 | 변이 | 같은 이유 |
|---|---|---|
| web/lib/registerLp.ts:91:7 | `c === undefined \|\| …` → `false \|\| …` | `rlBlock(undefined, …)`는 언제나 `''`(null 아님)을 돌려주므로 뒤 조건만으로도 `invalid`가 된다 |
| web/views/registerLp.ts:62:84 | `'noop'` → `""` | `data-on` 값은 `runOn`만 읽는데, `rl-inst` 변경은 app.ts `onChange`가 id로 먼저 받아 `return`하므로 `runOn`에 닿지 않는다 |
| web/app.ts:569:7 | 조건 → `(… && t.id === RL_IDS.show) \|\| t.closest('#modal-root')` | 모달 안의 다른 입력은 원래 코드에서도 다음 줄 `[data-filters]` 검사에서 아무 일 없이 끝난다(`data-filters`는 `#view`의 markets · borrow · earn · vault 화면에만 있다). 변이는 대신 `renderRlFoot`을 부르는데 Register LP 모달이 아니면 `rlOpen()`이 거짓이라 아무 일도 없고, Register LP 모달의 `rl-inst` `input` 이벤트에서는 버튼 줄을 한 번 더 그린 직후 `change`의 `onRlInst`가 같은 값으로 다시 그린다(포커스는 선택 상자라 버튼 줄 밖). 읽기 전용 칸에는 `input`이 생기지 않는다. 전체 E2E 792개도 통과 |
| web/app.ts:569:7 | `t instanceof HTMLInputElement && t.id === RL_IDS.show` → `true` | 위와 같다 |
| web/app.ts:569:40 | `t.id === RL_IDS.show` → `true` | 위와 같다(입력 요소로 한정될 뿐) |
| web/app.ts:571:11 | `(isComposing) \|\| composing.has(t)` → `&&` | 브라우저에서 `isComposing`이 참인 `input`은 `compositionstart`와 `compositionend` 사이에만 생기고, 그동안 `composing`에 칸이 들어 있다. 두 조건이 늘 함께 참 · 거짓이다 |
| web/app.ts:571:12 | `e instanceof InputEvent && e.isComposing` → `false` | 위와 같은 이유로 `composing.has(t)`만으로 결과가 같다 |
| web/app.ts:598:7 | 조건 → `(… && t.id === RL_IDS.show) \|\| t.closest('#modal-root')` | `compositionend` 뒤 원래 코드는 `[data-filters]` 안일 때만 동작하는데 모달에는 그런 칸이 없다. 변이가 부르는 `renderRlFoot`은 Register LP 모달이 아니면 아무 일도 없고, 그 모달에서 조합이 일어나는 칸은 `rl-show`뿐이다. 전체 E2E 통과 |
| web/app.ts:598:7 | `t instanceof HTMLInputElement && t.id === RL_IDS.show` → `true` | 위와 같다 |
| web/app.ts:598:40 | `t.id === RL_IDS.show` → `true` | 위와 같다 |
| web/app.ts:1371:10 | `rlOpen()` 전체 → `true` | `rlOpen()`을 부르는 곳(`renderRlFoot`, `onRlInst`, 제출 동작)은 모두 Register LP 모달 안 요소의 이벤트에서만 불린다. 그 요소들은 모달이 열려 있을 때만 있고, `renderRlFoot`은 `foot`도 따로 검사한다 |
| web/app.ts:1371:10 | `&&` → `\|\|` | 위와 같다 |
| web/app.ts:1371:10 | `modal !== null` → `true` | 위와 같다 |
| web/app.ts:1371:28 | `querySelector(...) !== null` → `true` | 위와 같다 |
| web/app.ts:1382:52 | `''` → `"Stryker was here!"` | 표시 이름 칸이 없는 경우는 후보 0건뿐인데, 그때는 `rlCand()`가 undefined라 `rlBlock`은 표시 이름과 관계없이 `''`, `submitLp`는 `invalid`다 |
| web/app.ts:1388:7 | `!rlOpen() \|\| !foot` → `false` | `renderRlFoot`은 `rl-show` 입력(모달 안), `onRlInst`(rlOpen 검사 뒤), 제출 실패(rlOpen 검사 뒤)에서만 불려 `foot`이 늘 있다 |
| web/app.ts:1388:7 | `\|\|` → `&&` | 위와 같다 |
| web/app.ts:1394:3 | `?.focus` → `.focus` | 대상이 null이 되는 경우는 후보 0건에서 제출이 막힐 때뿐인데 그때 버튼은 `disabled`라 누를 수 없다 |
| web/app.ts:1394:4 | 조건 → `false` | 버튼 줄 안에 포커스가 있을 때 다시 그려지는 경우는 제출이 막힐 때뿐이고, 그때 [Submit for approval]은 늘 비활성이 되어 원래 코드도 표시 이름 칸을 고른다 |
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

### E2E로 확인 (61건)

| 위치(변이 id) | 잡는 E2E 테스트 |
|---|---|
| app.ts:530 (0) | e2e/lps-001.test.ts "AC36 EX21: appr 역할로 INV-L003 요청"(역할 선택이 막힘) |
| app.ts:530 (1, 4, 5, 6), 569 (8, 13, 15), 571 (16, 18, 19, 23), 1386 (46), 1388 (47, 50, 51), 1398 (64), 1400 (65, 68, 69), 1406 (75) | e2e/lps-002-verify.test.ts "verify R6 B6 AC10 AC26" (같은 변이를 e2e/lps-002.test.ts AC6 AC10 · AC13 AC41도 본다) |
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
| app.ts:1426:7 조건 → `false`, 1426:62 `true` → `false` (2회차에 "다"에서 옮김) | e2e/lps-002-verify.test.ts "verify AC19 Q12: 첫 누름 직후 잡아 둔 [Submit for approval] 요소가 비활성이고 …" |
| app.ts:1429 (97) | e2e/lps-002.test.ts "AC15 AC16 AC17 AC18 AC24 AC25 EX7 EX8" |

## E2E 테스트

추가한 흐름(e2e/lps-002-verify.test.ts, 19개)
- B13 · AC14 · AC15 · AC18: Tab과 Enter만으로 [+ Register LP] 열기 → 표시 이름 고치기 → [Submit for approval] → 알림 · 요청 확인
- B13 · AC20 · D5: 키보드로 [Cancel] → 요청 없음, 포커스가 [+ Register LP]로 돌아옴
- Q6(D5) · 부록 A8 · AC20: Esc로 닫기 → 요청 · 감사 기록 · `seq.req` 그대로, 포커스 복귀
- Q6(D5): Tab · Shift+Tab 15번씩 해도 포커스가 모달 안
- R14 · A8 · AC44 · D5: 후보 0건 모달의 첫 포커스가 모달 안 버튼, Esc · [✕]로 요청 없이 닫힘
- R6 · B6 · AC10 · AC26: F로 바꿨다가 D로 돌아오면 사유가 사라지고 활성, 빈 표시 이름에서 E로 바꾸면 이름이 채워지고 활성
- AC13: 공백만 넣어 비활성이 된 버튼을 눌러도 요청 없음, 모달 열림
- AC33: 600자를 한 번에 붙여 넣으면(insertText) 500자, 제출된 `payload.show`도 500자
- AC19: 실제 마우스 dblclick → 요청 1건, `seq.req` 14, 감사 기록 1건
- AC19 · Q12(2회차): 잡아 둔 [Submit for approval] 요소를 click → 바로 `disabled` 참 · 문서에서 빠짐, 같은 요소를 다시 click해도 요청 1건 · `seq.req` 14
- B10 · B11: 1280px · 400px에서 D · F · 빈 표시 이름 상태와 후보 0건 모달 안 요소가 모달 밖으로 나가거나 영역 안 가로 스크롤이 생기지 않고, 문서 가로 스크롤 없음(4개)
- B14: 라이트 · 다크에서 모달 글자(라벨, 도움말, 읽기 전용 칸 값, 안내 문장, "Display name required" · "KYB not completed" · "No lending wallet", "No results"), 알림의 명도 대비 4.5:1 이상(4개)
- AC31 · D5: 키보드로 누른 제출이 누르는 순간 판정에 막혀도 사유 글자가 보이고 Tab 포커스가 모달 안

B12(콘솔 오류 없음)는 개발 담당과 검증 테스트의 `errors` 검사로 본다.

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/app.ts:1382, 1388(`!foot`), 1394(`?.`), 1400(`!c`), 1404~1406(`instanceof`), 1414(`?.`), 1418(`!rlOpen()`) | 값이 없을 때를 막는 방어 분기가 어느 경로로도 실행되지 않는다(변이 "다" 목록). 동작에는 영향이 없다 |

## 테스트 이의 답변

없음(dev-notes.md에 테스트 이의 없음)

## 추가하거나 고친 테스트 파일

- 추가: test/lps-002-verify.test.ts (11개. 불변식 5개: 사유 판정 순서 2000건, 앞뒤 공백 덧붙임 불변 1000건, 저장 값 정리 2000건, 제출 결과와 5.2 값 · 상태 불변 500건, k번 제출의 채번. 씨앗 고정, 실패 시 입력 출력. 고정 입력: 부록 A2 · B1 · B2 · B3 경계, 버튼 줄 사유 하나, R10 데이터 값 이스케이프, buildLpRequest 결정성)
- 추가: e2e/lps-002-verify.test.ts (19개, 위 E2E 목록. 2회차에 "verify AC19 Q12" 1개 추가)
- 개발 담당 테스트 파일은 고치지 않았다.

## 스펙 질문

1. (dev-notes "구현에서 정한 사항", spec-review-2 4-1, 변이 views 58:80 · 58:87) 후보 0건일 때 "Institution *" 라벨, 도움말 "Institutional investors onboarded in Investors", R5 안내 문장을 보이는가? 구현은 셋 다 보이고 "No results"를 라벨과 도움말 사이에 둔다. R14 · AC39는 선택 상자와 세 칸을 숨기라고만 했다.
2. (dev-notes "구현에서 정한 사항", 변이 app.ts 1390~1394) 버튼 줄을 다시 그린 뒤의 포커스 위치. 구현은 (a) 기관을 바꾸면 포커스를 선택 상자에 두고 (b) AC31로 제출이 막혀 버튼이 비활성이 되면 표시 이름 칸으로 옮긴다. 스펙은 Tab을 모달 안에 가두라는 것(D5)만 정했다.
3. (dev-notes "구현에서 정한 사항") 선택지 `option`의 `value`를 선택지 글자(`<inv> · <name>`)와 같게 둔다. 같은 글자의 후보가 둘이면 첫 후보가 골라진다(중복 `inv`는 입력 계약 5.1 밖이지만, `inv`가 다르고 글자가 같은 경우는 없다).
4. (dev-notes "구현에서 정한 사항") 줄바꿈 바꾸기에서 `\r\n`을 줄바꿈 하나(공백 하나)로 본다. 스펙은 "줄바꿈을 공백 하나로"만 적었다. 한 줄 입력 칸(`input type=text`)은 브라우저가 줄바꿈을 지우므로 화면에서는 생기지 않는다.
5. (dev-notes "구현에서 정한 사항") 제출 뒤 포커스가 [+ Register LP]로 돌아가는 것은 Q6 답(D5 "닫으면 연 버튼으로 포커스")과 같아 질문이 아니다. 기록만 남긴다.
(1회차 스펙 질문 6(AC19 "첫 누름에서 버튼이 비활성"을 볼 수 없다)은 전제가 없어져 옮기지 않는다. 잡아 둔 버튼 요소의 `disabled`로 판정할 수 있다.)
