# FND-001 개발 노트

## AC별 구현 위치

공통 파일
- 계산·상태: `web/lib/state.ts` (화면 상태, 메뉴 숫자, 감사 기록, 사유 문자열, 텍스트 필터 비교)
- 화면 키·주소·위치 표시: `web/lib/route.ts`
- 공통 부품: `web/views/components.ts`
- 화면 틀(메뉴, 브랜드, SIGNED IN, 위치 표시, Audit log 패널, 빈 자리, not found): `web/views/shell.ts`
- DOM 연결(주소, 역할, 모달, 토스트, 필터, 패널, 키보드): `web/app.ts`
- 틀 HTML: `web/index.html`, 스타일: `web/styles.css`

단위 테스트: `test/fnd-state.test.ts`, `test/fnd-route.test.ts`, `test/fnd-components.test.ts`, `test/fnd-exact.test.ts`
E2E 테스트: `e2e/fnd-001.test.ts` (기존 `e2e/shell.test.ts`의 메뉴 수 3 → 7, 스펙 0장 "기존 코드와 다른 곳"대로)

| AC | 구현 | 단위 테스트 | E2E |
|---|---|---|---|
| AC1, AC2 | route.ts `ADMIN_MENU`, shell.ts `navHtml` | fnd-components, fnd-exact | fnd-001 |
| AC3, AC4 | route.ts `LP_MENU`, shell.ts `navHtml`, `signedInHtml`, `brandHtml` | fnd-components, fnd-exact | fnd-001 |
| AC5, AC6, AC46 | state.ts `createState`, shell.ts `roleOptions`, index.html `#role` | fnd-state, fnd-components, fnd-exact | fnd-001 |
| AC7, AC8, AC9 | app.ts `setRole`, route.ts `resolveRoute` | fnd-route | fnd-001 |
| AC10, AC11, AC54 | route.ts `resolveRoute` | fnd-route, fnd-exact | fnd-001 |
| AC12~AC14 | state.ts `pendingCount`, shell.ts `menuCounts`, app.ts `refresh` | fnd-state, fnd-components | fnd-001 |
| AC15 | state.ts `claimableCount` | fnd-state, fnd-components | fnd-001 |
| AC16~AC19, AC52 | route.ts `formatHash`, `parseHash`, `resolveRoute`; app.ts `navigate`, `onLocation`, `setTab` | fnd-route | fnd-001 |
| AC20, AC21 | shell.ts `navHtml`(aria-current), route.ts `crumbText` | fnd-route, fnd-components, fnd-exact | fnd-001 |
| AC22, AC81 | shell.ts `placeholderHtml` | fnd-components, fnd-exact | fnd-001 |
| AC23, AC24 | components.ts `pageHead`, app.ts `data-action` 처리 | fnd-components, fnd-exact | fnd-001 |
| AC25 | components.ts `tabs`, app.ts `setTab` | fnd-components, fnd-exact | fnd-001 |
| AC26, AC27 | components.ts `table`, styles.css `.table-wrap` | fnd-components, fnd-exact | fnd-001 |
| AC28, AC29 | components.ts `field`, `select` | fnd-components, fnd-exact | - |
| AC30 | components.ts `badge`, styles.css `.badge.info`, `--info` 토큰 | fnd-components, fnd-exact | fnd-001 |
| AC31, AC32, AC60, AC70~AC72 | app.ts `openModal`, `closeModal`, `showModal`, `trapTab`, `onKeydown`, `onLocation`, `setRole`; components.ts `modalFrame` | fnd-components | fnd-001 |
| AC33, AC82~AC84 | app.ts `toast`, styles.css `.toast` | fnd-components(`toastMessage`) | fnd-001 |
| AC34, AC35, AC47, AC61, AC69, AC73 | app.ts `reasonModal`, `applyReason`; components.ts `reasonModalBody`; state.ts `reasonText` | fnd-state, fnd-components, fnd-exact | fnd-001 |
| AC36 | state.ts `auditTime`, `addAudit`; app.ts `audit` | fnd-state | fnd-001 |
| AC37~AC39, AC55, AC65~AC68, AC89, AC96~AC99 | shell.ts `auditButtonHtml`, `auditPanelHtml`, `auditListHtml`; app.ts `renderPanel`, `setAuditOpen`, `onKeydown` | fnd-components, fnd-exact | fnd-001 |
| AC40, AC41, AC59 | app.ts `state`(메모리), state.ts `createState` | fnd-state | fnd-001 |
| AC42, AC63 | app.ts `navigate`(scrollTo), `setTab`(스크롤 없음, replace) | - | fnd-001 |
| AC43~AC45, AC75 | components.ts `filters`, `results`; app.ts `onChange`, `onInput`, `onCompositionStart/End`, `refreshResults` | fnd-components, fnd-exact | fnd-001 |
| AC48 | route.ts `resolveRoute` | fnd-route | fnd-001 |
| AC49, AC94, AC104 | route.ts `crumbText` + app.ts `textContent`, shell.ts `crumbHtml`, `notFoundHtml` | fnd-route, fnd-components | fnd-001 |
| AC50, AC64 | app.ts `onClick`(같은 메뉴) | - | fnd-001 |
| AC51, AC56~AC58 | shell.ts `brandHtml`, `consoleTagHtml`, index.html `.sample-note` | fnd-components | fnd-001 |
| AC53, AC93, AC95, AC103 | shell.ts `notFoundHtml`, route.ts `detailExists`, app.ts `data-nav` | fnd-route, fnd-components | fnd-001 |
| AC62 | app.ts `setRole`(replace) | fnd-route | fnd-001 |
| AC74 | app.ts `ui`(ViewContext.ui) 초기화 | - | fnd-001 |
| AC76 | state.ts `matchText` | fnd-state | fnd-001 |
| AC77, AC78 | components.ts 전체(esc), shell.ts | fnd-components | fnd-001(토스트) |
| AC79 | components.ts 예외, `Tone` 유니온 타입 | fnd-components(`@ts-expect-error`) | fnd-001(토스트) |
| AC80 | components.ts `button` | fnd-components, fnd-exact | fnd-001 |
| AC85~AC87 | styles.css(`.tabs`, `.modal`, `.audit`, 말줄임), title 속성(shell.ts, components.ts `pageHead`, app.ts `#crumb`) | fnd-components | fnd-001 |
| AC88 | state.ts `countLabel` | fnd-state, fnd-components | - |
| AC90 | index.html `#role`(항상 보임) | - | fnd-001 |
| AC91, AC92, AC100~AC102 | route.ts `resolveTab`, `parseHash`, `formatHash`; app.ts `writeHash`(replace) | fnd-route, fnd-exact | fnd-001 |

## 실행한 명령과 결과

- `npm test`: 통과 (85개)
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run e2e`(빌드 포함): 통과 (61개, 기존 shell 3개 포함)
- 참고로 `npx stryker run --mutate web/lib/state.ts,web/lib/route.ts,web/views/components.ts,web/views/shell.ts`: route 95.86, state 96.88, components 93.08, shell 92.86. 남은 생존 변이는 오류 문구 문자열, 같은 결과가 되는 변이(빈 목록 검사가 includes 검사와 겹침 등), 아래 "구현에서 정한 사항" 1번의 탭 목록이다. `web/app.ts`는 DOM 코드라 단위 테스트가 아니라 E2E로 검증했고 변이 테스트 대상에서 뺐다.

## 재작업 조치 내역

### 1회차 (verify-report.md 회차 1)

| 번호 | 조치 내용 |
|---|---|
| 결함 1 (AC72, R16, 상) | `web/app.ts` `closeModalInternal`: 모달이 열린 사이 화면을 다시 그려 저장해 둔 연 버튼이 문서에서 떨어졌으면(`isConnected`가 거짓), 새 함수 `findAgain`으로 다시 그려진 같은 버튼을 찾아 포커스를 돌린다. 찾는 순서는 같은 id, 그다음 같은 태그·`data-action`·`data-value`를 가진 요소가 정확히 하나일 때다. 사유 코드 변경(구현 결정 15의 다시 그리기)과 `onApply` 안의 `refresh()` 두 경우를 모두 고친다. 자기 테스트: `e2e/fnd-001.test.ts` "AC72 R16 재작업 1회차 결함 1"(id 있는 버튼 + onApply의 refresh, id 없는 버튼 + 사유 코드 변경 뒤 ✕/Esc/Cancel/Apply now). 수정 전 코드에서 실패, 수정 뒤 통과를 확인했다. 검증 테스트 `결함 AC72 R16`도 통과 |

품질 지적 1, 2는 심각도 "하"라 고치지 않았다.

### 1회차 실행한 명령과 결과

- `npm test`: 통과 (111개)
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run e2e`(빌드 포함): 통과 (80개)

### 2회차 (verify-report.md 회차 2)

| 번호 | 조치 내용 |
|---|---|
| 결함 2 (AC72, R16, 상) | `web/app.ts`: 모달을 열 때(`showModal`) 연 버튼이 같은 태그·`data-action`·`data-value`를 가진 요소들(새 함수 `sameKind`) 가운데 몇 번째인지와 그 개수를 `ModalState.openerIndex`, `openerCount`에 기억한다(새 함수 `placeOf`). 닫을 때 연 버튼이 문서에서 떨어졌으면 `findAgain`이 같은 id, 그다음 같은 종류 요소가 하나면 그것, 여럿이면 지금 개수가 열 때와 같을 때 같은 순서의 요소로 포커스를 돌린다. 자기 테스트: `e2e/fnd-001.test.ts` "AC72 R16 재작업 2회차 결함 2"(id와 `data-value`가 없는 같은 동작 버튼 셋 × ✕/Esc/Cancel/Apply now, 사유 코드 변경과 onApply의 refresh). 수정 전 코드에서 이 테스트와 검증 테스트 `결함 2 AC72 R16`이 실패하고 수정 뒤 통과함을 확인했다 |

품질 지적 1~3은 심각도 "하"라 고치지 않았다. 다만 `findAgain`을 고치면서 품질 지적 3의 `if (action === undefined) return null;` 줄은 `sameKind`로 옮기는 과정에서 없어졌고(결과는 같다, 변이 "다" 224:7 근거), 주석에 태그 조건을 적었다.

### 2회차 실행한 명령과 결과

- `npm test`: 통과 (111개)
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run e2e`(빌드 포함): 통과 (87개)

## 테스트 이의

없음

## 검증 담당에게 알릴 것

- 이 스펙 범위에는 모달, 사유 입력 모달, 필터, 토스트를 실제로 쓰는 화면이 없다. E2E에서 이것들을 검증하려면 페이지 안에서 `await import('/dist/app.js')`로 번들 모듈을 가져와(스크립트 태그와 같은 URL이라 같은 인스턴스다) `registerView`, `registerAction`, `openModal`, `reasonModal`, `toast`, `audit`, `navigate`, `state`를 쓴다. 예: `e2e/fnd-001.test.ts`의 `mountModalView`.
- tsx가 `page.evaluate`에 넘기는 함수 안의 이름 있는 화살표 함수에 `__name` 도우미를 넣는다. 브라우저에 그 함수가 없어 `ReferenceError: __name is not defined`가 난다. `e2e/fnd-001.test.ts`의 `withApp`처럼 `globalThis.__name = (f) => f`를 먼저 넣으면 된다.
- AC75(IME)는 CDP `Input.imeSetComposition`과 `Input.insertText`로 조합을 흉내 냈다.
- 이 스펙의 화면은 모두 빈 자리라 "탭이 있는 화면"은 아래 "구현에서 정한 사항" 1번의 `borrow`, `markets`뿐이다. 내 E2E는 탭 이름을 고정하지 않고 화면에 그려진 탭을 읽어 쓴다. 공백이 든 탭(AC100~AC102)은 `registerView`로 탭을 준 화면에서 검증했다.
- AC28, AC29, AC88은 DOM 동작이 없어 단위 테스트로만 검증했다.

## 구현에서 정한 사항

1. 탭 목록: 공통 문서 3장 표가 탭으로 적은 화면만 탭을 둔다. `borrow`는 All, Maturity, Liquidation, `markets`는 Markets, Gates(`web/lib/route.ts` `SCREENS`). 빈 자리 화면에 탭 줄을 함께 그린다. 스펙 예시(EX20, 5.4)가 `#/borrow?tab=Maturity`를 쓰는데 탭이 없으면 AC92대로 지워지기 때문이다. 화면 스펙이 `registerView(key, { tabs })`로 바꿀 수 있다. 이 목록 자체는 테스트로 고정하지 않았다.
2. 주소가 바른 형식과 다르면(모르는 화면 키, 역할이 열 수 없는 화면, 빈 주소, 상세가 아닌 화면에 붙은 ID, 탭 이외의 쿼리) 연 화면의 바른 주소로 현재 이력 항목을 바꿔 쓴다(replace). 스펙은 AC62, AC91, AC92에서만 주소를 고치라고 정했고, 나머지도 같은 방식으로 맞췄다. 이력 항목은 더하지 않는다.
3. 탭이 있는 화면을 탭 값 없이 열면 첫 탭을 열고 주소에 탭을 더하지 않는다.
4. 다른 메뉴를 누르면 탭 없는 주소(`#/<키>`)로 가서 첫 탭이 열린다. 같은 메뉴를 다시 누르면 지금 주소(탭 포함)를 그대로 두고 화면 조작 상태를 비운 뒤 다시 그리고 맨 위로 스크롤한다(프로토타입 `go()`의 scrollTo). R21 "주소에 담긴 탭만 복원"을 이렇게 읽었다.
5. 화면 조작 상태(`ViewContext.ui`, 필터 값과 표의 선택을 둘 곳)는 메뉴를 누를 때와 화면(키, ID)이 바뀔 때(뒤로 가기, 주소 수정, 역할 변경으로 화면이 바뀔 때 포함) 비운다. 탭 변경과 같은 화면에 머무는 Admin 역할끼리의 변경에서는 유지한다.
6. 상세 화면 주소에 ID가 없으면(`#/vault`, `#/vault/`) 빈 ID로 보고 R24의 not found 안내를 보인다("Vault  not found").
7. 버튼만 있는 모달의 "첫 버튼"은 DOM 순서의 첫 버튼, 곧 머리의 ✕ 버튼이다.
8. Memo 입력 칸은 프로토타입의 textarea 대신 한 줄 `<input type="text">`로 했다. R16 "모달 안 입력 칸에서 Enter는 아무 동작도 하지 않는다"를 지키기 위해서다(textarea는 Enter가 줄을 바꾼다). 모달 안 input에서 Enter는 기본 동작도 막는다.
9. 모달이 열리면 화면 틀과 Audit log 패널에 `inert`를 걸어 누르기와 포커스를 막는다. 모달 바깥 겹침 영역 누르기는 아무것도 하지 않는다.
10. 모달을 닫을 때 포커스를 돌리는 것은 ✕, Esc, Cancel, Apply now로 닫을 때다. 화면 이동, 주소 변경, 역할 변경으로 닫힐 때는 돌리지 않는다. 모달이 열린 채 다른 모달을 열면 처음 모달을 연 요소를 그대로 기억한다.
11. 사유 입력 모달에 넘긴 함수가 예외를 던져도 모달은 닫고 예외는 그대로 올린다(Q12 "스스로 닫는다").
12. 토스트는 프로토타입처럼 띄울 때 `#toast` 요소를 만들고 3200ms 뒤 지운다. 예외는 빈 문자열(`''`)일 때만 던지고 공백만 있는 문구는 그대로 보인다.
13. Audit log 패널의 Close 버튼으로 닫아도 "Audit log" 버튼으로 포커스를 돌린다(Close 버튼이 사라지므로).
14. Audit log 패널은 화면 오른쪽에 고정하고, 위쪽은 머리 영역("Audit log" 버튼이 있는 줄) 아래에서 시작해 버튼을 가리지 않는다(스크롤과 창 크기 변경 때 다시 맞춘다). DOM에서는 화면 틀 앞에 두어 패널 안에서 Tab을 누르면 왼쪽 메뉴로 간다(AC98).
15. 필터 묶음 밖의 선택 상자 값이 바뀌면 처리를 실행하고 화면 틀과 본문을 다시 그린 뒤, 같은 id의 선택 상자에 고른 값을 다시 넣고 포커스를 둔다(AC44 "선택 상자에 새 값이 선택되어 있다", 키보드 조작 유지). 모달 안의 선택 상자는 처리를 실행하고 화면 틀과 본문을 다시 그리되 모달은 다시 그리지 않아 값과 포커스가 그대로 남는다. 사유 입력 모달의 `rcode`는 아무것도 하지 않는 처리(`noop`)를 준다(프로토타입 `"0"`).
16. 필터 텍스트 칸은 직전에 처리에 넘긴 값과 같은 값이면 다시 부르지 않는다(조합 끝의 input과 compositionend가 함께 와도 한 번만 부르기 위해).
17. 결과 영역 지정(5.2 "구현이 정한다"): 본문 안의 `data-results` 요소(`results()` 부품)를 화면 정의의 `results(ctx)`로 다시 그린다. 화면 정의에 `results`가 없으면 처리만 실행한다.
18. 5.2 공통 함수 이름과 형태: `navigate(key, id?, tab?)`, `audit(action, target, reason?)`, `toast(msg)`, `openModal(title, bodyHtml)`, `closeModal()`, `reasonModal(title, desc, onApply)`는 `web/app.ts`, `pageHead(options 객체)`, `tabs(list, current)`, `table(cols, rows, empty?)`, `field(label, innerHtml, {req, help, err, for})`, `select(id, options, value, on?)`, `badge(text, tone?)`, `filters(controls)`는 `web/views/components.ts`(app.ts에서도 다시 내보냄), `matchText`는 `web/lib/state.ts`. 문자열로 동작을 넘길 수 없어 처리는 "동작 이름"으로 받는다(`select`의 `on`, `pageHead`의 `back.action`, 필터의 `on`). 이름에 함수를 붙이는 `registerAction(name, fn)`을 더했다. 페이지 머리의 배지는 HTML이 아니라 `{ text, tone }` 목록으로 받는다(R11 HTML 인자는 버튼 영역, 표 행, 입력 칸 안쪽 컨트롤뿐이므로).
19. 5.2에 없던 함수를 더했다: `registerView(key, def)`(화면 스펙이 빈 자리를 채우는 곳), `registerAction`, `refresh()`(상태를 바꾼 뒤 다시 그리기, AC14), `currentRoute()`, `state`(5.3 화면 상태), `button()`(R25 비활성 표현), `results()`(결과 영역), `toastMessage()`(빈 문구 검사).
20. 5.3 화면 상태의 데이터 타입은 `typeof SAMPLE`에서 `audit`만 감사 기록 타입으로 바꾼 것이다(`SAMPLE.audit`은 빈 배열이라 never[]로 추론된다). `web/data/sample.ts`는 고치지 않았다.
21. 메뉴 항목은 `<a href="#/<키>">`로 두어 새 탭 열기를 지원하고, 수정 키 없이 누르면 앱이 가로채 이력을 처리한다.
22. 문서 제목(`<title>`)을 "Admin Starter"에서 "DAP"로 바꿨다(브랜드와 맞춤).

23. (재작업 1회차, 2회차에 고침) 모달을 연 버튼이 다시 그리기로 바뀌었는데 같은 id가 없고, 같은 종류 요소(태그·`data-action`·`data-value`)가 여럿이면서 그 개수가 열 때와 다르면(다시 그리며 버튼이 늘거나 줄면) 어느 요소가 연 버튼인지 정할 수 없어 포커스를 돌리지 않는다. 연 버튼이 사라진 경우도 같다. 이 동작은 테스트로 고정하지 않았다.

## 스펙과 다르게 구현한 부분

없음
