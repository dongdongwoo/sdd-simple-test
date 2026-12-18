판정: PASS
회차: 1
차수: 1

# EARN-003 검증 리포트 (보강 차수 1)

이전 차수(차수 0, 1회차) 리포트 커밋은 d28579b다. 그 뒤 `git diff --stat d28579b HEAD`로 보면 제품 코드(`web/`)는 바뀌지 않았고, 개발 담당이 `test/earn-003-change.test.ts`, `e2e/earn-003-change.test.ts`(AC41~AC49 자기 테스트)만 더했다. 새 스펙(Q27~Q35 반영, AC41~AC49, EX28~EX30) 전체를 기준으로 다시 봤다.

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm run typecheck` (검증 테스트 추가 전·후) | 통과 |
| `npm run lint` | 통과 |
| `npm test` (검증 테스트 추가 후) | 1256개 통과, 실패 0 |
| `npm run e2e` (빌드 포함) | 616개 통과, 실패 0 |
| `node --import tsx --test test/earn-003-verify.test.ts` | 19개 통과, 실패 0 |
| `npx stryker run --mutate "web/lib/registerVault.ts:54-55,web/lib/registerVault.ts:67-67,web/views/registerVault.ts:53-57,web/views/registerVault.ts:68-68,web/views/registerVault.ts:76-79"` | 42개 중 잡음 35, 살아남음 7 (아래) |

dev-notes.md의 실행 결과(단위 1254, E2E 616 통과)는 직접 실행해 확인했다(단위는 검증 테스트 2개를 더해 1256).

## 변이 테스트

변이 점수: 93.97% (전체 116, 잡음 109, 살아남음 7)
살아남은 변이 분류: 가 0건, 나 0건, 다 21건, E2E로 확인 70건, 범위 밖 0건

- 제품 코드가 이전 차수 리포트 커밋(d28579b) 뒤로 바뀌지 않고 테스트만 늘었으므로 전체를 다시 돌리지 않았다. 이전 차수의 마지막 실행(대상 `web/lib/registerVault.ts`, `web/views/registerVault.ts`, 전체 116, 잡음 104, 살아남음 12)에서 살아남은 변이가 있는 줄만 대상으로 돌렸다. 대상: `web/lib/registerVault.ts:54-55, 67`, `web/views/registerVault.ts:53-57, 68, 76-79`.
- 새로 잡힌 변이 5건(새 테스트 `test/earn-003-change.test.ts` AC48, AC49): lib 67:55 `\s*`→`\S*`, `\s*`→`\s`(AC49 "X(registered)"), views 53:5, 76:5, 79:5(AC48 배치 단언). 점수는 104+5=109로 고쳐 적었다.
- app.ts 변이는 단위 테스트가 닿지 않는다. 새 스펙이 정한 동작(AC43, AC47)과 관련된 이전 "나"·"다" 변이는 작업 폴더 안 임시 사본(`.mutw/`)에 변이를 넣어 `web/dist/app.js`로 빌드하고 E2E를 돌려 확인했다. 사본은 지우고 정상 빌드(`npm run e2e`)로 되돌렸다.
  - views 56:78 `'noop'` → `""`: `e2e/earn-003-change.test.ts` "AC47"이 잡는다(선택 변경 때 "등록되지 않은 동작" 예외가 `errors`에 쌓임). 이전 "나" → "E2E로 확인".
  - app.ts 761행 #40(`if (false) return`), #41(`!s && …`), #43(`!s || false`): `e2e/earn-003-change.test.ts` "AC43"이 잡는다(결과가 없을 때 입력하면 버튼 줄이 다시 그려져 표시한 `rv-submit` 요소가 바뀜). 이전 "다" → "E2E로 확인". AC43이 "읽기 결과가 이미 없으면 결과 영역과 버튼 줄도 다시 그리지 않는다"로 정해 이제 결과가 다른 변이다.

### E2E로 확인 (70건)

이전 차수의 66건(app.ts, 이전 리포트 표 그대로: 540행 onInput 9건, rvOpen 5건, captureRvFields 7건, renderRv 11건, onRvAddrInput 4건, 열기 6건, 읽기 10건, 읽기 분기 4건, 제출 10건)에 아래 4건을 더했다.

| 위치 | 변이 | 잡는 E2E 테스트 |
|---|---|---|
| web/views/registerVault.ts 56:78 | Expose 선택 상자 `'noop'` → `""` | e2e/earn-003-change.test.ts "AC47: Expose on approval을 바꾸면 …" |
| web/app.ts 761:7 (#40) | `!s \|\| s.read === null` → `false` | e2e/earn-003-change.test.ts "AC43: 주소 칸 요소는 …" |
| web/app.ts 761:7 (#41) | `\|\|` → `&&` | 같은 테스트 |
| web/app.ts 761:13 (#43) | `s.read === null` → `false` | 같은 테스트 |

### 나 (0건)

이전 "나" 4건은 AC47, AC48로 스펙이 정했고 모두 잡힌다(53:5, 76:5, 79:5는 단위, 56:78은 E2E).

### 다 (21건)

| 위치 | 변이 | 어떤 입력에서도 결과가 같은 이유 |
|---|---|---|
| lib/registerVault.ts 54:17 | `key === undefined ? undefined : chain[key]` 조건 false | key가 undefined면 `chain[undefined]`도 undefined라 같다 |
| lib/registerVault.ts 55:7 | `\|\|` → `&&` | key가 정의되면 `Object.keys(chain)`에서 온 키라 entry가 항상 있다. key가 undefined면 entry도 undefined라 두 식이 같다 |
| lib/registerVault.ts 55:7 | `key === undefined` → false | key가 undefined일 때 entry도 undefined라 뒷항으로 같은 판정 |
| lib/registerVault.ts 55:28 | `entry === undefined` → false | entry는 key가 있을 때 항상 있다 |
| views/registerVault.ts 57:5 | 입력 칸 묶음 `'</div>'` → "" | `rvResultHtml`의 성공 결과는 app.ts `renderRv`가 `rv-result`의 `innerHTML`로만 넣는다. 파서가 조각 끝에서 열린 div를 닫아 DOM이 같다(격자 안에 세 칸, AC48 E2E 통과와 같은 구조). `rvBody`는 app에서 `read: null`로만 불려 입력 칸을 그리지 않는다 |
| views/registerVault.ts 68:105 | 활성 버튼의 `''` → "Stryker was here!" | 버튼 태그에 값 없는 속성 이름만 더해지고 글자 · 활성 여부 · 동작 · id가 같다 |
| app.ts 733:7 (#11) | rvOpen 조건 false | rv를 읽는 동작(rv-read, rv-submit, va 입력)은 Register vault 모달이 열린 동안에만 있고, 열 때 rv를 새로 만들어 지난 값이 읽히지 않는다 |
| app.ts 733:14 (#14) | `\|\|` → `&&` | 같은 이유 |
| app.ts 750:63 (#25) | focusId 기본값 '' → "Stryker was here!" | 그런 id의 요소가 없어 `again`이 null로 같고 주소 칸으로 간다 |
| app.ts 754:86 (#36) | `modalEl()?.contains` → `modalEl().contains` | renderRv는 모달이 열린 동안에만 불려 modalEl()이 null이 아니다 |
| app.ts 755:3 (#37) | `?.focus` → `.focus` | 대상은 again이거나 모달 안에 늘 있는 va라 null이 아니다 |
| app.ts 768:96 (#49) | 기억 expose 'On' → "" | `rvResultHtml`이 선택지 밖 값을 On으로 그리고, 제출과 다시 읽기 때 `captureRvFields`가 선택 상자 값을 다시 읽는다 |
| app.ts 774:7 (#54, #55) | 읽기 가드 false / `&&` | rv-read 버튼은 모달이 열려 rv와 va가 있을 때만 있어 가드가 걸리는 경우가 없다 |
| app.ts 788행 7건(#68 false, #69 `&&` 조합, #70 false, #71 `!s &&`, #73 false, #75 false, #77 'none'→"") | 제출 가드 | 읽기 결과가 null이나 'none'이면 [Submit for approval]이 `disabled`라 동작이 불리지 않고, 성공 결과에서는 원래 식과 변이 식이 모두 false다 |

## E2E 테스트

이전 차수에 추가한 흐름(e2e/earn-003-verify.test.ts)을 그대로 쓴다. 새 스펙과 어긋나거나 느슨한 것은 없었다.
- AC2 AC3 AC32 AC33, AC4 AC11, AC15 AC19 AC20 EX23 EX24, EX9 EX10 AC16 AC17 AC20 AC21, AC30 EX21, AC34(조합 중 Enter), AC25 AC39 EX27, B13 AC33 AC40(키보드만), B10 B11(1280px, 400px), B14(라이트·다크 대비), AC40(비활성 → va, 같은 칸 유지)

새 AC41~AC48의 사용자 흐름은 개발 담당의 `e2e/earn-003-change.test.ts`(AC41 EX28, AC42, AC43, AC44 EX29, AC45, AC47, AC48)가 실제 브라우저로 검사한다. 검증 내용을 읽어 확인했고(값·요소 동일성·포커스·`errors` 빈 배열까지 단언), 위 변이 확인으로 실제로 결함을 잡는 것도 확인해 E2E를 더하지 않았다. AC46, AC49는 화면 흐름이 아니라 id와 계산 규칙이라 단위 테스트로 본다.

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/lib/registerVault.ts 54~55행 `readChain` | `entry === undefined` 검사는 key가 `Object.keys`에서 오므로 실행되지 않는 방어 분기다(값이 없을 때를 막는 방어 분기) |
| 2 | 하 | web/app.ts 732~735행 `rvOpen` | 모달이 닫혔을 때 rv를 비우는 분기가 어떤 사용자 흐름에서도 결과를 바꾸지 않는다(변이 #11, #14 생존) |
| 3 | 하 | web/lib/registerVault.ts `RegisterOutcome.field` | 처음 걸린 칸 id를 돌려주지만 app.ts에서 쓰지 않는다 |

## 테스트 이의 답변

없음 (dev-notes.md "테스트 이의" 없음)

## 추가하거나 고친 테스트 파일

- test/earn-003-verify.test.ts: 테스트 2개 추가
  - "AC49 EX30 불변식": 씨앗 4903으로 만든 300개 `alloc` 문자열(이름 1~4개, 가운데 괄호, 끝 괄호 꼬리 앞뒤 공백 0~3칸, 꼬리 없음 섞음)에서 마켓 이름이 이름의 앞뒤 공백을 지운 값인지 본다. 실패하면 입력을 출력한다.
  - "AC49": 안에 괄호가 든 꼬리 보존(앞뒤 공백 포함), 공백 없는 꼬리, 탭으로 둘러싼 꼬리
- 확인용 임시 사본 `.mutw/`는 지웠고 커밋하지 않았다.

## 스펙 질문

없음

- 이전 차수 스펙 질문 1~7은 spec.md Q27~Q35 답변(AC41~AC49)으로 모두 정해졌다.
- dev-notes "구현에서 정한 사항"의 "Read from chain first를 [Cancel]과 [Submit] 사이에 둠"은 AC31 "버튼 바로 왼쪽"과 같아 질문으로 옮기지 않는다.
