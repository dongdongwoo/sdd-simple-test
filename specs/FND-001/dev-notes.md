# FND-001 개발 노트

## AC별 구현 위치

공통 파일
- 계산·상태: `web/lib/state.ts` (화면 상태, 메뉴 숫자, 감사 기록, 사유 문자열, 텍스트 필터 비교)
- 화면 키·주소·위치 표시: `web/lib/route.ts`
- 공통 부품: `web/views/components.ts`
- 화면 틀(메뉴, 브랜드, SIGNED IN, 위치 표시, Audit log 패널, 빈 자리, not found): `web/views/shell.ts`
- DOM 연결(주소, 역할, 모달, 토스트, 필터, 패널, 키보드): `web/app.ts`
- 틀 HTML: `web/index.html`, 스타일: `web/styles.css`

단위 테스트: `test/fnd-state.test.ts`, `test/fnd-route.test.ts`, `test/fnd-components.test.ts`, `test/fnd-exact.test.ts`, 스펙 변경분 `test/fnd-spec-change.test.ts`
E2E 테스트: `e2e/fnd-001.test.ts`, 스펙 변경분 `e2e/fnd-001-change.test.ts` (기존 `e2e/shell.test.ts`의 메뉴 수 3 → 7, 스펙 0장 "기존 코드와 다른 곳"대로)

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
| AC105, AC106, AC112 | route.ts `SCREENS.tabs`, `resolveTab`, `resolveRoute`(tabsOf); shell.ts `placeholderHtml`; app.ts `tabsOf`, `registerView` | fnd-spec-change | fnd-001-change |
| AC107, AC108 | route.ts `parseHash`, `safeDecode`, `resolveRoute`, `detailExists`; shell.ts `notFoundHtml` | fnd-spec-change | fnd-001-change |
| AC109~AC111 | route.ts `resolveRoute`(`keyKept`, `hash`); app.ts `writeHash`(replace), `init`, `onLocation` | fnd-spec-change | fnd-001-change |
| AC113~AC115 | app.ts `onClick`(같은 메뉴, 다른 메뉴는 `navigate`), `onLocation`, `setRole`, `setTab`, `ui` | - | fnd-001-change |
| AC116, AC118~AC120 | app.ts `showModal`, `closeModalInternal`, `placeOf`, `findAgain` | - | fnd-001-change |
| AC117, AC121 | components.ts `reasonModalBody`; app.ts `onKeydown`(Enter), `applyReason`(try/finally) | fnd-spec-change | fnd-001-change |
| AC122 | components.ts `toastMessage`; app.ts `toast` | fnd-spec-change | fnd-001-change |
| AC123~AC125 | app.ts `setAuditOpen`, `placePanel`; index.html `#audit-root`(화면 틀 앞); styles.css `.audit` | - | fnd-001-change |
| AC126, AC127 | app.ts `onChange`; components.ts `reasonModalBody`(`rcode`의 `noop`) | - | fnd-001-change |
| AC128 | app.ts `deliverText`(`delivered`) | - | fnd-001-change |
| AC129 | shell.ts `navHtml`(`<a href>`); app.ts `onClick`(수정 키 검사) | fnd-spec-change | fnd-001-change |
| AC130 | index.html `<title>DAP</title>` | fnd-spec-change | fnd-001-change |
| AC131 | state.ts `matchText` | fnd-spec-change | - |
| AC132 | app.ts `init`(`history.scrollRestoration = 'manual'`), `onLocation`(scrollTo) | - | fnd-001-change |
| AC52(ID 인코딩), AC133, EX52 | route.ts `formatHash`(`encodeURIComponent`), `resolveRoute`(바른 주소); app.ts `onLocation`(replace) | fnd-spec-change-2 | fnd-001-change-2 |
| AC134 | app.ts `renderView`(화면 정의가 있으면 그 `render`만 그림); shell.ts `placeholderHtml`(빈 자리만 탭 줄) | - | fnd-001-change-2 |
| AC135 | app.ts `setInert`, `showModal`, `closeModalInternal` | - | fnd-001-change-2 |
| AC136 | app.ts `init`(`history.scrollRestoration = 'manual'`) | - (4회차에서 소스 글자 검사 단위 테스트 삭제) | fnd-001-change-2 |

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

### 3회차 (conformance-report.md 회차 1, 차수 1)

| 번호 | 조치 내용 |
|---|---|
| 1 (5.2, Q46) | `web/app.ts` 23행 공통 부품 다시 내보내기 목록에 `toastMessage`를 더했다. `web/app.ts`는 최상위에서 `init()`을 실행해 Node에서 import할 수 없으므로 E2E로 확인한다. 자기 테스트: `e2e/fnd-001-change.test.ts` "5.2 Q46: web/app.ts가 toastMessage를 내보낸다"(`/dist/app.js`의 `toastMessage`가 함수이고 `'Saved'`, `'   '`를 그대로 돌려주며 빈 문구에 예외를 던짐) |

### 3회차 실행한 명령과 결과

- `npm test`: 통과 (146개)
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run e2e`(빌드 포함): 통과 (123개)

### 4회차 (verify-report.md 회차 1, 차수 2)

| 번호 | 조치 내용 |
|---|---|
| 품질 지적 3 (중) | `test/fnd-spec-change-2.test.ts`에서 `web/app.ts` 소스 글자를 정규식으로 검사하던 자기 테스트 `AC136 Q55: 앱 시작 때 history.scrollRestoration을 manual로 둔다`와 쓰이지 않게 된 `readFileSync` import를 지웠다. 같은 동작(`history.scrollRestoration === 'manual'`, 뒤로 가기 후 `scrollY` 0)은 `e2e/fnd-001-change-2.test.ts` `AC136`과 검증 `e2e/fnd-001-verify-7.test.ts` `AC136 R22`가 브라우저에서 검사한다. `web/app.ts`는 최상위에서 `init()`을 실행해 Node에서 import할 수 없어 소스 글자에 의존하지 않는 단위 테스트로 바꿀 수 없으므로 삭제를 택했다. 제품 코드는 바꾸지 않았다. 품질 지적 1, 2(하)는 고치지 않았다 |

### 4회차 실행한 명령과 결과

- `npm test`: 통과 (152개)
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run e2e`(빌드 포함): 통과 (139개)
- `npx stryker run --mutate web/app.ts:526-526`: 초기 실행 통과, 정상 종료(변이 1개 `'manual'`→`""` 살아남음. 단위 테스트가 app.ts를 실행하지 않으며 E2E로 확인되는 변이)

## 스펙 변경 조치 내역

### 1회 (`git diff 55d8a7f HEAD -- specs/FND-001/spec.md`, Q29~Q51 답 "현재 구현대로" 반영)

| 스펙 항목 | 조치 |
|---|---|
| R10, R12, AC105, AC106, 5.4 탭 목록, EX40, EX41 (Q29) | 테스트만 추가 |
| R7, AC107, AC108, EX42~EX46 (Q30) | 테스트만 추가 |
| AC109, EX47 (Q31) | 테스트만 추가 |
| R7, AC110, EX48, EX49 (Q32) | 테스트만 추가 |
| R7, AC111, EX50 (Q33) | 테스트만 추가 |
| R7, R21, AC112, AC113, AC114 (Q34) | 테스트만 추가 |
| R21, AC115 (Q35) | 테스트만 추가 |
| R16, AC116 (Q36) | 테스트만 추가 |
| R18, AC117 (Q37) | 테스트만 추가 |
| R16, AC118, AC119 (Q38) | 테스트만 추가 |
| R16, AC120 (Q39) | 테스트만 추가(같은 종류 개수가 달라졌을 때와 연 요소가 사라졌을 때 `document.body`도 고정) |
| R18, AC121 (Q40) | 테스트만 추가 |
| R17, AC122 (Q41) | 테스트만 추가 |
| R20, AC123 (Q42) | 테스트만 추가 |
| R20, AC124, AC125 (Q43) | 테스트만 추가 |
| R14, AC126, AC127 (Q44) | 테스트만 추가 |
| R23, AC128 (Q45) | 테스트만 추가 |
| 5.2 (Q46, Q51) | 변경 없음(기존 형태 그대로. 기존 테스트가 쓰는 함수 이름과 형태와 같다) |
| R10, AC129 (Q47) | 테스트만 추가 |
| R1, AC130 (Q48) | 테스트만 추가 |
| R23, AC131, EX51 (Q49) | 테스트만 추가 |
| R22, AC132 (Q50) | 구현 변경. Q50의 "현재 구현" 설명과 달리, 화면 A를 스크롤한 뒤 메뉴로 B(Borrow, Lending Settings 등)로 옮기고 뒤로 가면 Chrome의 스크롤 되살리기가 `onLocation`의 `scrollTo(0, 0)` 뒤에 돌아 A가 13px, 125px 같은 위치에서 시작했다(Dashboard→Earn만 0이라 기존 검사는 통과했다). `web/app.ts` `init`에서 `history.scrollRestoration = 'manual'`로 바꿔 뒤로 가기에서도 앱의 `scrollTo(0, 0)`만 적용되게 했다. 고치기 전 자기 테스트 `AC132`가 실패하고 고친 뒤 통과함을 확인했다 |
| R21, AC36, AC50, 5.3 (Q51) | 변경 없음(기존 테스트 AC36, AC50이 이미 같은 동작을 검사) |

### 2회 (`git diff 4b637dc HEAD -- specs/FND-001/spec.md`, Q52~Q55 답 "현재 구현대로" 반영)

| 스펙 항목 | 조치 |
|---|---|
| R7, AC52, AC133, 5.1, 5.4, 6절, EX52 (Q52) | 테스트만 추가(단위: `formatHash`, `resolveRoute`의 바른 주소와 EX52 6행. E2E: 주소를 열 때 바뀐 주소와 `history.length`, `navigate()`가 쓰는 주소) |
| R12, AC134, 5.2 `registerView` (Q53) | 테스트만 추가(`render`가 탭 줄을 그리지 않으면 탭 줄이 없고, 그리면 하나뿐이며, 주소 탭 값은 등록한 T로 검사) |
| R16, AC135, 6절 (Q54) | 테스트만 추가(모달이 열린 동안 `#shell`, `#audit-root`의 `inert`, 메뉴·역할 선택 상자·패널 Close 누르기 무시, Tab 포커스가 틀과 패널로 가지 않음, 닫으면 `inert` 해제) |
| R22, AC136, 6절 (Q55) | 테스트만 추가(스크립트 `navigate()`로 쌓인 이력 항목에서 뒤로 가기 후 `scrollY` 0, `history.scrollRestoration`이 `manual`). `scrollRestoration`을 `auto`로 바꾸면 이 테스트가 실패함을 확인했다 |

### 스펙 변경 2회 실행한 명령과 결과

- `npm test`: 통과 (150개)
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run e2e`(빌드 포함): 통과 (130개)

### 스펙 변경 1회 실행한 명령과 결과

- `npm test`: 통과 (132개)
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run e2e`(빌드 포함): 통과 (115개)

## 테스트 이의

없음

## 검증 담당에게 알릴 것

- 이 스펙 범위에는 모달, 사유 입력 모달, 필터, 토스트를 실제로 쓰는 화면이 없다. E2E에서 이것들을 검증하려면 페이지 안에서 `await import('/dist/app.js')`로 번들 모듈을 가져와(스크립트 태그와 같은 URL이라 같은 인스턴스다) `registerView`, `registerAction`, `openModal`, `reasonModal`, `toast`, `audit`, `navigate`, `state`를 쓴다. 예: `e2e/fnd-001.test.ts`의 `mountModalView`.
- tsx가 `page.evaluate`에 넘기는 함수 안의 이름 있는 화살표 함수에 `__name` 도우미를 넣는다. 브라우저에 그 함수가 없어 `ReferenceError: __name is not defined`가 난다. `e2e/fnd-001.test.ts`의 `withApp`처럼 `globalThis.__name = (f) => f`를 먼저 넣으면 된다.
- AC75(IME)는 CDP `Input.imeSetComposition`과 `Input.insertText`로 조합을 흉내 냈다.
- 이 스펙의 화면은 모두 빈 자리라 "탭이 있는 화면"은 5.4 탭 목록의 `borrow`, `markets`뿐이다. 공백이 든 탭(AC100~AC102)은 `registerView`로 탭을 준 화면에서 검증했다.
- AC28, AC29, AC88은 DOM 동작이 없어 단위 테스트로만 검증했다.
- 검증 테스트 `R22 AC19: 브라우저 뒤로 가기로 화면을 옮겨도 맨 위에서 시작한다`는 Dashboard→Earn 한 경로만 본다. 이 경로는 스펙 변경 전 코드에서도 0이었지만, Earn→Borrow, Earn→Lending Settings 경로는 뒤로 가기 뒤 13px, 125px에서 시작했다(AC132 결함, 이번에 고침). AC132 검증은 누른 메뉴가 화면 아래쪽에 있는 경로도 넣어야 드러난다.
- AC118의 "역할 변경으로 닫힘"은 모달이 열린 사이 화면 틀이 `inert`라 사용자 조작으로는 일어날 수 없다. 내 테스트는 역할 선택 상자에 `change` 이벤트를 직접 보내 검증했다.
- AC136은 스크립트 `navigate()`로 쌓인 이력 항목의 경로(Earn→Borrow, Earn→Lending Settings, Dashboard→Earn)를 넣어야 `scrollRestoration`이 `auto`일 때 드러난다(`e2e/fnd-001-change-2.test.ts`).

## 구현에서 정한 사항

스펙 변경 1회(Q29~Q51 답)로 이전 항목 1~8, 10, 11, 13~23과 12의 예외 조건을, 스펙 변경 2회(Q54, Q55 답)로 모달이 열린 동안의 `inert`와 `history.scrollRestoration = 'manual'` 항목을 스펙이 정했으므로 지웠다. 남은 항목:

1. 토스트는 프로토타입처럼 띄울 때 `#toast` 요소를 만들고 3200ms 뒤 지운다.

## 스펙과 다르게 구현한 부분

없음
