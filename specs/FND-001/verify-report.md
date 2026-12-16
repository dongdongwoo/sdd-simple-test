판정: PASS
회차: 1
차수: 1

# FND-001 검증 리포트 (보강 차수 1, 1회차)

새 스펙(Q29~Q51 답 반영, AC1~AC132, EX1~EX51) 전체를 기준으로 다시 썼다. 이전 차수(차수 0) 리포트는 4회차 PASS였다.

## 이전 차수 대비 바뀐 것

- 이전 차수 리포트 커밋(eb1abf5) 뒤 제품 코드 변경: `web/app.ts` 2줄(`init`의 `history.scrollRestoration = 'manual'`, AC132). 나머지는 개발 테스트 `test/fnd-spec-change.test.ts`, `e2e/fnd-001-change.test.ts` 추가뿐이다(`git diff --stat eb1abf5 HEAD -- . ':(exclude)specs'`).
- 제품 코드가 바뀌었으므로 "테스트만 늘었을 때"의 축약 규칙을 쓰지 않고, 이 스펙이 main 대비 바꾼 줄 전체로 변이 테스트를 다시 돌렸다.
- dev-notes "검증 담당에게 알릴 것"을 읽었다. AC132는 메뉴가 화면 아래쪽에 있는 경로까지 넣으라는 안내대로 LP Console 경로와 탭이 있는 화면 경로를 E2E로 더했다.

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 통과 (146개, 이번에 14개 더함) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 통과 (122개, 이번에 7개 더함) |
| `npx stryker run --mutate "$(bash .claude/skills/sdd-build/changed-ranges.sh main)"` | 아래 변이 테스트 |
| `npx stryker run --mutate web/lib/route.ts,web/lib/state.ts,web/views/components.ts,web/views/shell.ts` (테스트 추가 뒤 다시 실행) | 552 잡음, 16 살아남음. 첫 실행과 같은 16건 |

변이 대상(`changed-ranges.sh main` 출력): `web/app.ts:2-19,21-33,36-43,45,47-48,50-51,53-56,58-64,66-70,78-319,321-541,544`, `web/lib/route.ts`, `web/lib/state.ts`, `web/views/components.ts`, `web/views/shell.ts`

## 변이 테스트

변이 점수: 50.83% (전체 1086, 잡음 552, 살아남음 534)
살아남은 변이 분류: 가 0건, 나 0건, 다 19건, E2E로 확인 6건, 범위 밖 0건, 분류 못 함 509건(web/app.ts)

- 기준 90 미달은 이전 차수와 같은 이유다. `web/app.ts`(DOM 코드)는 변이 테스트 명령이 돌리는 단위 테스트(`test/*.test.ts`)가 닿지 않아 518건이 모두 살아남는다. app.ts를 뺀 네 파일은 97.18%(568 중 552 잡음)다.
- app.ts 변이 중 이번 차수에 판단이 바뀐 줄(이전 "나"였다가 Q38, Q39 답으로 스펙이 정한 201, 248, 249행, 이전 "다" 234, 249행)과 새로 바뀐 줄(526행)을 E2E로 확인했다. 방법은 이전 차수와 같다. 변이마다 `web`, `e2e`를 `.stryker-tmp/e2e-mut/m<id>`(작업 폴더 안, git 무시)에 복사해 그 변이 하나만 `web/app.ts`에 넣고 esbuild로 묶은 뒤 `e2e/fnd-001-change.test.ts`, `e2e/fnd-001-verify-5.test.ts`, `e2e/fnd-001-verify-2.test.ts`, `e2e/fnd-001.test.ts`를 실행했다. 변이 위치와 바꿀 글자는 `reports/mutation.json`에서 가져왔다. 임시 폴더와 스크립트는 지웠다.
- 처음에는 "가"가 2건이었다. 개발 테스트로는 잡히지 않았고 검증 테스트를 더한 뒤 잡혔다.
  - 201:24 `{ index: kept.openerIndex, count: kept.openerCount }`→`{}` (겹쳐 연 모달, R16 "처음 모달을 연 요소로 돌린다" + AC120): `e2e/fnd-001-verify-5.test.ts` "AC119 AC120 R16: 같은 종류 버튼으로 연 모달 안에서…"가 잡는다
  - 248:7 `found.length === 1`→`false` (다시 그린 뒤 같은 종류가 하나만 남음, AC120): 같은 파일 "AC120 R16: 같은 종류 버튼 셋 중 하나로…"가 잡는다
- "분류 못 함" 509건은 위에서 본 9건을 뺀 app.ts 변이다. 이전 차수와 같이 변이 하나마다 E2E를 돌리는 데 1분 남짓 걸려 전부 돌리지 않았다.

### E2E로 확인 (6건)

| 위치 | 변이 | 잡는 E2E 테스트 |
|---|---|---|
| web/app.ts:201:24 | 겹쳐 연 모달의 위치 기억 `{…}`→`{}` | 검증 `AC119 AC120 R16: 같은 종류 버튼으로 연 모달 안에서 다른 모달을 연 뒤…` |
| web/app.ts:248:7 | `found.length === 1`→`false` | 검증 `AC120 R16: 같은 종류 버튼 셋 중 하나로 모달을 연 뒤…` |
| web/app.ts:249:7 | 조건 전체→`true` | 개발 `AC120: 모달이 열린 사이 다시 그렸을 때 포커스를 돌릴 요소`, 검증 `AC119 AC120 R16: 겹쳐 연 모달이 열린 사이 같은 종류 개수가…` |
| web/app.ts:249:7 | `&&`→`\|\|` | 같음 |
| web/app.ts:249:7 | `found.length === count`→`true` | 같음 |
| web/app.ts:526:31 | `'manual'`→`""` | 개발 `AC132: 화면 A를 스크롤하고 메뉴로 B로 옮긴 뒤…` |

### "나" 목록

없음. 이전 차수의 "나" 14건은 모두 스펙 변경으로 정해졌다. route.ts 탭 이름 4건(Q29)과 route.ts:218 `keyKept`(Q33)는 이번 실행에서 개발 테스트가 잡았고, app.ts 5건은 위 "E2E로 확인"이며, shell.ts:96 4건 중 남은 2건은 아래 "다"로 옮겼다(이유는 그 행).

### "다" 목록 (어떤 입력에서도 결과와 화면이 같음)

| 위치 | 변이 | 이유 |
|---|---|---|
| web/lib/route.ts:121:19 | `menuLabel` 오류 문구→빈 문자열 | 모든 ScreenKey의 `menu`가 ADMIN_MENU나 LP_MENU에 있어 throw가 실행되지 않는다(품질 지적 2) |
| web/lib/route.ts:153:25 | `?`가 없을 때의 query `''`→`"Stryker was here!"` | `new URLSearchParams("Stryker was here!").get('tab')`도 `null`이라 결과가 같다 |
| web/lib/state.ts:34:7 | `!isRoleKey(data.role)`→`false` | `SAMPLE.role`은 고정값 `'ops'`이다(5.1 "예시 데이터: 앞단에서 검증"). 조건이 늘 거짓이다(품질 지적 2) |
| web/lib/state.ts:34:46 | 오류 문구→빈 문자열 | 위 분기가 실행되지 않는다 |
| web/views/components.ts:35:7 | `list.length === 0`→`false` | 빈 목록이면 다음 줄 `!list.includes(current)`가 참이라 어차피 예외가 난다 |
| web/views/components.ts:35:42 | 오류 문구→빈 문자열 | 예외는 그대로 난다. 문구는 개발 중 오류이고 화면에 보이지 않는다 |
| web/views/components.ts:36:48 | 오류 문구→빈 문자열 | 같음 |
| web/views/components.ts:45:42 | 오류 문구→빈 문자열 | 같음 |
| web/views/components.ts:70:7 | `options.length === 0`→`false` | 빈 선택지면 다음 줄 `!options.includes(value)`가 참이라 어차피 예외가 난다 |
| web/views/components.ts:70:45 | 오류 문구→빈 문자열 | 예외는 그대로 난다 |
| web/views/components.ts:71:49 | 오류 문구→빈 문자열 | 같음 |
| web/views/components.ts:147:35 | 오류 문구→빈 문자열 | 같음 |
| web/views/shell.ts:96:18 | `list && tab !== undefined`→`list \|\| tab !== undefined` | `placeholderHtml`을 부르는 곳은 `renderView` 하나이고 `route.tab`을 넘긴다. `resolveRoute`는 탭 목록이 있는 화면이면 늘 목록 안의 탭(값 없으면 첫 탭)을, 없는 화면이면 `undefined`를 준다(검증 테스트 `AC105 AC106 AC112 R12 불변식`, `R4 R7 5.1 불변식`). 그래서 `list`가 있으면 `tab`도 있고 `list`가 없으면 `tab`도 없어, 두 식의 값이 늘 같다. 등록한 탭(`registerView`)이 있는 화면은 `render`가 있어 `placeholderHtml`이 불리지 않는다 |
| web/views/shell.ts:96:26 | `tab !== undefined`→`true` | 같은 이유로 `list`가 참이면 `tab`이 늘 정의되어 있다(품질 지적 2) |
| web/views/shell.ts:103:7 | `!d`→`false` | `DetailKey` 넷은 모두 SCREENS에 `detail`이 있어 조건이 늘 거짓이다(품질 지적 2) |
| web/views/shell.ts:103:27 | 오류 문구→빈 문자열 | 위 분기가 실행되지 않는다 |
| web/app.ts:234:36 | `placeOf`의 `{ index: -1, count: 0 }`→`{}` | 이 반환은 연 요소가 없거나 id가 있을 때만 쓰인다. 연 요소가 없으면 `closeModalInternal`이 `!opener`에서 끝나고, id가 있으면 `findAgain`이 id 줄에서 돌아가 `index`, `count`를 읽지 않는다. E2E 4개 파일 통과로도 확인 |
| web/app.ts:234:45 | `-1`→`+1` | 같은 이유로 그 값이 읽히지 않는다. E2E로 확인 |
| web/app.ts:249:33 | `index >= 0`→`true` | `index`가 음수인 것은 id 없는 연 요소에 `data-action`이 없을 때뿐이다(`sameKind`가 `[data-action]` 요소만 모아 목록이 비므로 `index` -1, `count` 0). 그때 닫을 때의 목록도 비어 `found[-1] ?? null`이 `null`이라 원본과 같다. E2E로 확인 |

## E2E 테스트

`e2e/fnd-001-verify-5.test.ts`를 더했다(7개).

- `AC120 R16`: 같은 종류 버튼 셋 중 하나로 모달 열기 → 다시 그려 하나만 남김 → ✕, Esc로 닫기 → 남은 하나에 포커스
- `AC119 AC120 R16`: 같은 종류 버튼(둘째)으로 모달 열기 → 모달 안 버튼으로 사유 입력 모달 열기 → 같은 개수로 다시 그리기 → ✕, Esc, Cancel로 닫기 → 같은 순서(둘째) 버튼에 포커스
- `AC119 AC120 R16`: 위 흐름에서 개수를 바꿔 다시 그리면 포커스가 `document.body`
- `AC107 AC108 AC103 AC104`: `#/market`, `#/market/` → "Market  not found", 버튼 "← Markets", 위치 "Home / Markets / ", 선택 메뉴 Markets. `#/market/MKT%2D1209` → 상세 자리와 "Home / Markets / ACRED · 2026-12-09". `#/market/MKT-1209/x` → not found 안내와 위치, 버튼을 누르면 `#/markets`
- `AC109`: `#/market/MKT-9999?tab=`(빈 탭 값) → 안내, 주소 `#/market/MKT-9999`, 이력 그대로
- `AC111 R7`: `lp` 역할, Home에 탭을 등록한 뒤 `#/dashboard?tab=Two`, `#/borrow?tab=Two`, `#/nope?tab=Two` → 역할 `lp`, Home 첫 탭, 주소 `#/lp_home`
- `AC132 R22`: LP Console(Home→Wallet, Wallet→Home), 탭이 있는 화면(`#/borrow?tab=Maturity`→Lending Settings), 아래쪽 메뉴 화면(Lending Settings→Dashboard)에서 스크롤 뒤 메뉴로 옮기고 뒤로 가기 → 맨 위, 탭 Maturity 유지

`e2e/fnd-001-verify.test.ts`의 `B12 AC53 … 형식이 틀린 상세 주소` 테스트는 새 스펙보다 느슨해(콘솔 오류와 HTML 해석만 봄) Q30 답(AC107, AC108)대로 안내 문구까지 보도록 고쳤다.

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/app.ts `navigate`, `setRole`, `onLocation`, `onClick`(같은 메뉴) | (이전 차수에서 이어짐) 화면 전환 순서(모달 닫기, 주소 쓰기, `ui` 비우기, 그리기, 스크롤)가 네 곳에 조금씩 다르게 되풀이된다 |
| 2 | 하 | web/lib/route.ts:121, web/lib/state.ts:34, web/views/shell.ts:96(`tab !== undefined`), web/views/shell.ts:103 | 실행되지 않는 방어 분기. shell.ts:96은 이번에 더했다(위 "다" 목록 이유) |

이번 차수의 제품 코드 변경(`web/app.ts` 525~526행)에는 새 지적이 없다.

## 테스트 이의 답변

없음 (dev-notes.md "테스트 이의" 없음)

## 추가하거나 고친 테스트 파일

- `test/fnd-001-verify-5.test.ts` (새 파일, 14개): AC107 ID 읽기 불변식(원문 `/`·퍼센트·해독 실패), AC107 AC52 ID 왕복 불변식, AC107 대소문자 불변식, AC108 네 상세 화면의 빈 ID와 위치 표시, AC107 market ID(spec-review A1), AC109 AC92 market 탭 값(빈 값 포함, spec-review A3), AC110 상세가 아닌 화면의 ID와 탭 이외 쿼리 불변식, AC111 기본 화면에 탭이 있을 때의 불변식과 `lp` 경우, AC105 5.4 탭 목록 전체, AC105 AC106 AC112 첫 탭 불변식, AC131 유니코드 대소문자 불변식과 EX51 고정 입력
- `e2e/fnd-001-verify-5.test.ts` (새 파일, 7개): 위 "E2E 테스트" 목록
- `e2e/fnd-001-verify.test.ts` (검증 담당 파일 수정): `B12 AC53 AC107 AC108 5.1` 테스트에 안내 문구 검사 추가

개발 담당의 테스트 파일은 고치지 않았다.

## 스펙 질문

이전 차수 스펙 질문 중 답이 적혀 옮기지 않은 것: 1(상세 ID 읽기, Q30), 2(없는 ID market의 탭 값, Q31), 3(탭 목록, Q29), 4(route.ts:218 탭 값, Q33), 5(구현 결정 2~22, Q32·Q34~Q48), 7(유니코드 대소문자, Q49), 8(스크립트 navigate 뒤 뒤로 가기, Q50), 9(연 버튼이 바뀐 경우, Q39), 10(겹쳐 연 모달, Q38).

1. (이전 차수 6에서 이어짐) B14와 비활성 컨트롤: 라이트 테마의 비활성 버튼(`.btn:disabled`, opacity .55)은 글자 대비가 4.18:1이다(다크 5.2:1). WCAG는 비활성 컨트롤을 예외로 두지만 공통 기준 B14 "본문 글자"에 들어가는지 정해야 한다. 검증 테스트는 비활성 컨트롤을 뺐다.
2. (새로) 바른 상세 주소를 인코딩 형태만 바꿔 다시 쓰는가? 구현은 상세 ID를 주소에 쓸 때 `encodeURIComponent`를 거친 형태를 "바른 주소"로 보고 현재 이력 항목을 바꿔 쓴다. 예: `#/vault/VLT%2D001` → `#/vault/VLT-001`, `#/vault/VLT-001/x` → `#/vault/VLT-001%2Fx`, `#/vault/%E0%A4%A` → `#/vault/%25E0%25A4%25A`, `#/vault/a b` → `#/vault/a%20b`. 열리는 화면과 ID는 R7, AC107대로이고 이력 항목은 늘지 않는다. R7은 바꿔 쓰는 경우로 "모르는 화면 키, 열 수 없는 화면, 빈 주소, 상세가 아닌 화면의 ID, 탭 이외의 쿼리"만 들고, ID를 주소에 쓸 때의 인코딩(탭은 `encodeURIComponent`로 정함)과 AC52의 `#/k/i`에서 i에 `/`나 공백이 있을 때의 모양은 정하지 않았다.
3. dev-notes "구현에서 정한 사항":
   - 1: 모달이 열리면 화면 틀과 Audit log 패널에 `inert`를 건다. 그래서 모달이 열린 사이 역할 선택 상자를 마우스나 키보드로 바꿀 수 없다(AC118 "역할 변경으로 닫힘"은 사용자 조작으로는 일어나지 않는다).
   - 2: 토스트 요소 `#toast`를 띄울 때 만들고 3200ms 뒤 지운다.
   - 3: `history.scrollRestoration`을 `manual`로 둔다. 이 때문에 스크립트로 `navigate()`해 쌓인 이력 항목으로 뒤로 가도 맨 위에서 시작한다. R22는 이 경우를 정하지 않는다고 적었으므로 답이 필요한지만 확인한다.
