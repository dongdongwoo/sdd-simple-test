판정: PASS
회차: 1
차수: 2

# FND-001 정합 체크 리포트 (보강 차수 2)

- 기준: 보강된 spec.md 전체(AC1~AC136, EX1~EX52, 6절, Q1~Q55 답, 5절), `git diff main...HEAD -- . ':(exclude)specs'` (27개 파일)
- 이전 차수 정합 체크(9469b56, 차수 1 2회차) 뒤 바뀐 것: spec.md(R7·AC52·5.1·5.4의 상세 ID 인코딩과 바꿔 쓰기, R12·5.2 `registerView`의 탭 줄을 그리는 쪽, R16의 `inert`, R22·6절의 스크립트 이력 스크롤, AC133~AC136, EX52, Q52~Q55)와 테스트 파일 4개 추가(`test/fnd-spec-change-2.test.ts`, `test/fnd-001-verify-6.test.ts`, `e2e/fnd-001-change-2.test.ts`, `e2e/fnd-001-verify-7.test.ts`)뿐이다. 제품 코드(web/)는 바뀌지 않았다(`git diff --stat 9469b56..HEAD -- . ':(exclude)specs'`). 새 스펙 전체를 기준으로 모든 행을 다시 판정했고, 문구가 바뀐 R7·R12·R16·R22 관련 행(AC52, AC106, AC118, AC132, 6절)은 바뀐 문구로 코드를 다시 읽어 확인했다.
- 직접 실행: `npm test` 152/152 통과, `npm run typecheck`·`npm run lint` 통과, `npm run e2e`(빌드 포함) 139/139 통과
- 근거는 코드(web/app.ts, web/lib/route.ts, web/lib/state.ts, web/views/components.ts, web/views/shell.ts, web/index.html, web/styles.css)와 테스트를 직접 읽어 판단했다. dev-notes.md와 verify-report.md의 주장은 근거로 쓰지 않았다.
- 테스트 파일 약칭: `U-comp` test/fnd-components.test.ts, `U-exact` test/fnd-exact.test.ts, `U-route` test/fnd-route.test.ts, `U-state` test/fnd-state.test.ts, `U-ver` test/fnd-001-verify.test.ts, `U-ver4` test/fnd-001-verify-4.test.ts, `U-ver5` test/fnd-001-verify-5.test.ts, `U-ver6` test/fnd-001-verify-6.test.ts, `U-chg` test/fnd-spec-change.test.ts, `U-chg2` test/fnd-spec-change-2.test.ts, `E` e2e/fnd-001.test.ts, `E-ver` e2e/fnd-001-verify.test.ts, `E-ver2` e2e/fnd-001-verify-2.test.ts, `E-ver4` e2e/fnd-001-verify-4.test.ts, `E-ver5` e2e/fnd-001-verify-5.test.ts, `E-ver6` e2e/fnd-001-verify-6.test.ts, `E-ver7` e2e/fnd-001-verify-7.test.ts, `E-chg` e2e/fnd-001-change.test.ts, `E-chg2` e2e/fnd-001-change-2.test.ts

## 대조표

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | lib/route.ts `ADMIN_MENU`, views/shell.ts `navHtml` | E "AC1 AC2 AC5 …", U-comp "AC1", U-exact "AC1 AC3 AC12 AC20" | 묶음 제목 OVERVIEW, LENDING과 7개 항목 순서를 정확히 비교 |
| AC2 | 충족 | shell.ts `navHtml`(역할별 메뉴) | E "AC1 AC2 …", U-comp "AC2 AC3" | Home/Offers/Positions/Wallet 링크 0개 확인 |
| AC3 | 충족 | route.ts `LP_MENU` | E "AC3 AC4 AC38 …", U-comp "AC2 AC3" | 4개 순서 비교, body에 "Activity" 없음 |
| AC4 | 충족 | shell.ts `signedInHtml`, `brandHtml` | E "AC3 AC4 …", U-comp "AC4 EX8" | SIGNED IN 세 줄 순서와 브랜드 아래 글자 비교 |
| AC5 | 충족 | lib/state.ts `createState`, app.ts `init`/`render`의 `#role` 값 | E "AC1 AC2 AC5 …", U-state "AC5 EX1" | 선택값 `ops` |
| AC6 | 충족 | shell.ts `roleOptions` | U-comp "AC6 EX1", U-exact "AC6", E(선택 글자) | "<name> — <label>" 4개 |
| AC7 | 충족 | app.ts `setRole`, route.ts `resolveRoute`(frame 검사) | E "AC7 AC62" | `#/lp_home`, h1 Home, 위치 표시 |
| AC8 | 충족 | 같음 | E "AC8"(ops, appr, co 각각), E-ver "AC8 AC62" | `#/dashboard`, Admin 메뉴 |
| AC9 | 충족 | app.ts `setRole`(같은 frame이면 route 유지, replace 없음) | E "AC9", E-ver "AC9 R3", U-route "AC9" | 주소, history.length, 탭, 선택값 확인 |
| AC10 | 충족 | route.ts `resolveRoute` 216~217행 | E "AC10 AC11 AC54 EX22", U-route, U-exact | 역할 lp 유지, Home |
| AC11 | 충족 | 같음 | 같음 | 역할 appr 유지, Dashboard |
| AC12 | 충족 | state.ts `pendingCount`, shell.ts `menuCounts` | U-state, U-ver 불변식, E "AC12 AC13 AC14" | |
| AC13 | 충족 | state.ts `countLabel`(0이면 빈 문자열) | U-state "AC13", E(ops에서 `.cnt` 0개) | |
| AC14 | 충족 | `render`가 매번 `menuCounts` 계산 | E "AC12 AC13 AC14"(요청 추가 뒤 2), E-ver "AC14 AC88", U-state "AC14 EX5 EX6" | |
| AC15 | 충족 | state.ts `claimableCount` | U-state, U-ver, E "AC15 EX7" | 서로 다른 마켓 수, 다른 메뉴 숫자 없음 |
| AC16 | 충족 | app.ts `init` → `resolveRoute` | E "AC16 AC17 AC20 AC21 AC81", E-ver "B10 B11 B12 AC16" | 새 페이지를 주소로 열어 확인 |
| AC17 | 충족 | route.ts `parseHash`, `crumbText`, app.ts `ctx()`의 `id` | E 같은 테스트, U-route "AC17" | |
| AC18 | 충족 | app.ts `setTab`, route.ts `resolveTab` | E "AC18 AC52 EX20"(새로 고침 뒤 같은 탭), U-ver "AC18 AC100 AC102" | |
| AC19 | 충족 | app.ts `navigate`(push), `onLocation`(popstate) | E "AC19 AC52 EX18", E-ver "AC19 R7" | |
| AC20 | 충족 | shell.ts `navHtml`의 `aria-current="page"` | E, U-comp "AC20 …", U-ver "AC20 R8" | 선택 1개, 5.4 표 전 화면 |
| AC21 | 충족 | route.ts `crumbText` | U-route "AC21 EX9~EX13", E(Admin 11개, LP 4개) | |
| AC22 | 충족 | shell.ts `placeholderHtml`, app.ts `renderView` | E "AC22"(7개 메뉴, 콘솔 오류 없음) | |
| AC23 | 충족 | views/components.ts `pageHead` | U-comp "AC23", U-exact | |
| AC24 | 충족 | `pageHead`, app.ts `onClick`의 `data-action` | U-comp "AC24", E "AC24"(누르면 동작 실행) | |
| AC25 | 충족 | `tabs`, app.ts `setTab` | U-comp "AC25", U-exact, E "AC18 …"(누른 탭이 선택) | |
| AC26 | 충족 | `table` | U-comp "AC26", U-ver "AC26" | colspan n, 기본 "No results", 바꾼 문구 |
| AC27 | 충족 | `table`의 `.table-wrap`, styles.css | E "AC27 AC85 AC87"(400px, 문서 넘침 없음, 표 영역 overflow auto) | |
| AC28 | 충족 | `field` | U-comp "AC28", U-exact | |
| AC29 | 충족 | `select` | U-comp "AC29", U-exact | |
| AC30 | 충족 | `badge`, styles.css `.badge.info`와 `--info` 토큰 | U-comp "AC30", E "AC30"(다섯 색조 계산 색 5개 서로 다름) | |
| AC31 | 충족 | app.ts `onClick`(`data-modal`), `onKeydown` Esc, `navigate`의 `closeModalInternal` | E "AC31 AC72", E "AC31 AC60" | 바깥·안쪽 누르기에 닫히지 않음 확인 |
| AC32 | 충족 | app.ts `showModal`(`#modal-root` 하나를 바꿔 씀) | E "AC32" | |
| AC33 | 충족 | app.ts `toast` | E "AC33 AC77" | 2000ms 뒤 새 토스트, 새로 띄운 때부터 3200ms 전후 확인 |
| AC34 | 충족 | `reasonModalBody` | U-comp "AC34 AC47", E "AC34 AC47" | |
| AC35 | 충족 | state.ts `reasonText`, app.ts `applyReason` | U-state "AC35 EX14 …", U-ver, U-ver4, E "AC35 EX14 EX23", E-ver4 "EX24" | Cancel은 넘기지 않음 |
| AC36 | 충족 | state.ts `addAudit`, `auditTime`, app.ts `audit` | U-state "AC36 EX26", "AC36 EX16", U-ver "AC36" | |
| AC37 | 충족 | shell.ts `auditListHtml`, `auditPanelHtml` | U-comp "AC37", E "AC36 AC37 AC40"(Close로 닫힘), E-ver "AC37 AC40" | |
| AC38 | 충족 | shell.ts `auditButtonHtml`, app.ts `renderPanel`(lp면 비움) | E "AC3 AC4 AC38 …"(DOM 0개), E "AC38"(Tab) | |
| AC39 | 충족 | `auditListHtml` | U-comp "AC39", E "AC39 AC55 AC96" | |
| AC40 | 충족 | app.ts 모듈 상태 `state` | E "AC36 AC37 AC40", E-ver "AC37 AC40" | |
| AC41 | 충족 | `state.role` | E "AC41" | |
| AC42 | 충족 | `navigate`의 `scrollTo(0,0)` | E "AC42", E-ver "R22 AC42", "R22 AC19" | |
| AC43 | 충족 | `filters` | U-comp "AC43", U-exact | |
| AC44 | 충족 | app.ts `onChange` | E "AC44"(필터 밖은 요소 교체, 필터 안은 요소 유지·포커스·결과 영역만), U-comp "AC44 R14" | |
| AC45 | 충족 | app.ts `onInput`, `refreshResults` | E "AC45" | 같은 요소, 포커스, selectionStart 4, 이어 입력 |
| AC46 | 충족 | web/index.html `select#role` | E "AC1 … AC46 …" | |
| AC47 | 충족 | `reasonModalBody` | U-comp, E "AC34 AC47" | |
| AC48 | 충족 | `resolveRoute` 216행 | E "AC48", U-route "AC48 5.1" | 콘솔 오류 없음 |
| AC49 | 충족 | app.ts `render`(`crumb.textContent`), shell.ts `crumbHtml` | E "AC49 EX17", U-comp | `#crumb b` 0개 |
| AC50 | 충족 | app.ts `onClick` 같은 메뉴 분기 | E "AC50 AC64" | 감사 기록·요청 건수·역할 같음 |
| AC51 | 충족 | `brandHtml` | E 두 화면 틀 테스트, U-comp "AC51 AC56" | |
| AC52 | 충족 | route.ts `formatHash`(ID는 `encodeURIComponent`, 136행) | U-route "AC52 EX18~EX20", U-chg2 "AC52 Q52"(`a b`→`a%20b`, `VLT-001/x`→`VLT-001%2Fx`), E "AC19 AC52 EX18", "AC52 EX19", "AC18 AC52 EX20", E-chg2 "AC133 AC52"(`navigate()` 뒤 주소) | i는 `encodeURIComponent`로 인코딩한 값 |
| AC53 | 충족 | shell.ts `notFoundHtml`, app.ts `data-nav` | E "AC53 AC93 …"(4종, 버튼 눌러 상위 목록, 콘솔 오류 없음) | |
| AC54 | 충족 | `resolveRoute`(frame 검사가 상세 검사보다 먼저) | E "AC10 AC11 AC54 EX22", U-route, U-ver | |
| AC55 | 충족 | `auditButtonHtml`, index.html `.who` 안 `#audit-slot` | E "AC1 … AC55", E "AC39 AC55 AC96" | |
| AC56 | 충족 | `brandHtml` | E, U-comp | |
| AC57 | 충족 | shell.ts `consoleTagHtml` | E "AC3 AC4 … AC57", U-comp | |
| AC58 | 충족 | index.html `.sample-note`(그대로) | E "AC58"(4개 역할) | |
| AC59 | 충족 | app.ts `state = createState()`(메모리), state.ts `structuredClone` | E "AC59", U-state "AC59 R21" | |
| AC60 | 충족 | app.ts `onLocation`의 `closeModalInternal` | E "AC31 AC60"(뒤로 가기, 주소 수정) | |
| AC61 | 충족 | `applyReason`(`applied`, `disabled`) | E "AC61" | 호출 1회, 호출 시점 disabled, 닫힘 |
| AC62 | 충족 | `setRole`의 `writeHash(…, false)` | E "AC7 AC62", E-ver "AC8 AC62" | |
| AC63 | 충족 | `setTab`(replace, 스크롤 없음) | E "AC63" | |
| AC64 | 충족 | `onClick` 같은 메뉴 분기(주소를 쓰지 않음) | E "AC50 AC64" | |
| AC65 | 충족 | `renderPanel`(`auditOpen` 유지) | E "AC65 AC68", E-ver "AC65 R20" | |
| AC66 | 충족 | 같음 | E "AC66" | |
| AC67 | 충족 | styles.css z-index(모달 50 > 패널 40), `setInert` | E "AC67 AC99" | 겹친 자리 맨 위가 `#modal-root`, 바깥 누른 뒤 둘 다 열림 |
| AC68 | 충족 | `onClick`의 `#audit-btn` → `setAuditOpen(!auditOpen)` | E "AC65 AC68" | |
| AC69 | 충족 | `onKeydown` Esc → `closeModalInternal` | E "AC69 AC73" | 함수 불리지 않음 |
| AC70 | 충족 | `showModal`의 첫 입력 칸, 없으면 첫 버튼 | E "AC70" | |
| AC71 | 충족 | `trapTab`, `onFocusIn`, `setInert` | E "AC71" | |
| AC72 | 충족 | `closeModalInternal`, `findAgain` | E "AC31 AC72", E 재작업 1·2회차 테스트, E-ver "결함 AC72", E-ver2 AC72 4건 | ✕, Esc, Cancel 모두 |
| AC73 | 충족 | `onKeydown` Enter preventDefault | E "AC69 AC73"(일반 Enter, IME 조합 중 Enter) | |
| AC74 | 충족 | app.ts `navigate`/`onLocation`/같은 메뉴 분기의 `ui = {}`, `resolveRoute`의 탭 | E "AC74" | 표의 선택(`ui`)이 초기값, 주소의 탭 복원 확인. 필터 값도 같은 `ui`에 두므로 같은 처리로 초기화된다. 탭 복원 범위는 R21(Q34 답)대로 AC113에서 확인 |
| AC75 | 충족 | `onCompositionStart/End`, `onInput`의 `isComposing`, `delivered` | E "AC75"(CDP IME) | 조합 중 0회, 끝난 뒤 1회, 요소 유지 |
| AC76 | 충족 | state.ts `matchText` | U-state, U-ver, U-ver4, E-ver4 "EX28" | |
| AC77 | 충족 | components.ts 모든 글자 인자 `esc`, `toast`의 `textContent` | U-comp "AC77", E "AC33 AC77"(토스트) | |
| AC78 | 충족 | `pageHead.actions`, `table.rows`, `field.inner` | U-comp "AC78" | |
| AC79 | 충족 | `select`, `tabs`, `table`, `toastMessage`의 throw, `Tone` 유니온 | U-comp "AC79"(`@ts-expect-error`로 typecheck 실패 확인), U-ver "AC79" 2건, E "AC79" | |
| AC80 | 충족 | components.ts `button`(disabled, `.why`) | U-comp "AC80 R25", E "AC80"(Tab이 건너뜀) | |
| AC81 | 충족 | `placeholderHtml`의 `menuLabel` | E "AC16 … AC81"(상세 4종 h1), U-comp "AC22 AC81" | |
| AC82 | 충족 | `toast`의 `role="status"`, `.toast` z-index 60 | E "AC82" | |
| AC83 | 충족 | `.toast` fixed, `pointer-events:none` | E "AC83"(400px, 가운데 200, 누르기가 아래 버튼에 전달) | |
| AC84 | 충족 | 토스트가 `#view` 밖 `body`에 있음 | E "AC84" | |
| AC85 | 충족 | `.tabs{overflow-x:auto}` | E "AC27 AC85 AC87" | |
| AC86 | 충족 | `.modal{max-height:100%;overflow-y:auto}`, `.audit .list{overflow-y:auto}` | E "AC86" | 마지막 내용까지 보임 |
| AC87 | 충족 | styles.css 말줄임 규칙, `title` 속성(h1, crumb, brand small, signed 줄) | E "AC27 AC85 AC87", U-comp "AC87" 2건 | 기관 이름·지갑 주소는 고정 예시 값이라 CSS 규칙과 `title` 값으로 확인 |
| AC88 | 충족 | `countLabel` | U-state "AC88 EX30", U-ver, E-ver "AC14 AC88" | |
| AC89 | 충족 | `auditListHtml`(전체) | U-comp "AC89" | |
| AC90 | 충족 | index.html `#role`(역할과 무관하게 있음) | E "AC3 … AC90"(키보드 ArrowUp) | |
| AC91 | 충족 | `resolveTab`, `writeHash(…, false)` | E "AC91 EX31", U-route, U-ver | |
| AC92 | 충족 | `resolveTab`(탭 없으면 `urlTab` 없음) | E "AC92", U-route | |
| AC93 | 충족 | `notFoundHtml`, `SCREENS[].detail.kind` | E "AC53 AC93 …", U-comp, U-ver | |
| AC94 | 충족 | `notFoundHtml`의 `esc(id)` | E "AC94 AC104 EX38", U-comp | |
| AC95 | 충족 | `crumbText` | E "AC53 AC93 AC95 …", U-route "AC95 …" | |
| AC96 | 충족 | `setAuditOpen`의 `#audit-title` focus | E "AC39 AC55 AC96" | |
| AC97 | 충족 | `setAuditOpen(false)`의 `#audit-btn` focus | E "AC97" | |
| AC98 | 충족 | 패널에는 Tab 가두기 없음(`onKeydown`은 모달 있을 때만) | E "AC98" | |
| AC99 | 충족 | `onKeydown` Esc 분기 순서 | E "AC67 AC99" | |
| AC100 | 충족 | `parseHash`의 `URLSearchParams` | E "AC100 AC101 AC102", U-route, U-ver | |
| AC101 | 충족 | `resolveTab`(정확히 같을 때만) | 같음 | history.length 유지 |
| AC102 | 충족 | `formatHash`의 `encodeURIComponent` | E(탭 눌러 `Beta%20Gamma`), U-route "AC102 EX35" | |
| AC103 | 충족 | `notFoundHtml`의 `listName` | E "AC53 … AC103", U-comp | |
| AC104 | 충족 | `crumbText` market 분기 | E "AC53 … AC104", E "AC94 AC104 EX38", U-route | |
| AC105 | 충족 | lib/route.ts `SCREENS`의 `tabs`(borrow, markets), views/shell.ts `placeholderHtml`(탭 목록이 있으면 `tabs(list, tab)`) | E-chg "AC105 AC112 EX40 EX41", U-chg "AC105 …" 3건, U-ver5 "AC105 5.4 EX40 EX41" | borrow·markets 탭 줄 이름과 순서, 선택 탭이 첫 탭, 나머지 9개 Admin 화면(상세 market 포함)에 tablist 0개 |
| AC106 | 충족 | app.ts `tabsOf`(`VIEWS[key]?.tabs ?? SCREENS[key].tabs`)를 `resolveRoute`에 넘김 | E-chg "AC106", U-chg "AC106", U-ver5 "AC105 AC106 AC112 R12 불변식" | T 순서 탭 줄(화면 정의가 `tabs(T, ctx.tab)`로 그림), `?tab=Maturity`(T에 없음) → T의 첫 탭 Zeta와 주소 `?tab=Zeta` |
| AC107 | 충족 | route.ts `parseHash`(첫 `/` 뒤 전체를 ID로), `safeDecode`, `detailExists`(=== 비교) | E-chg "AC107 EX42~EX45", E-ver5 "AC107 AC108 …"(market), E-ver "B12 AC53 AC107 AC108 5.1", U-chg EX42~EX45, U-ver5 불변식 3건 | 해독, 실패 시 원문, `/` 포함, 대소문자 구분, 콘솔 오류 없음 |
| AC108 | 충족 | `resolveRoute` 222행 `id = p.id ?? ''`, `notFoundHtml` | E-chg "AC108 EX46"(`#/vault`, `#/vault/` → "Vault  not found"), U-chg, U-ver5 "AC108 …" 2건 | 공백 두 칸 문구를 textContent로 정확히 비교 |
| AC109 | 충족 | `SCREENS.market`에 tabs 없음 → `resolveTab`이 `{}` → 주소에 탭 없음 | E-chg "AC109 EX47", E-ver5 "AC109"(빈 탭 값), U-chg, U-ver5 | 안내, 주소 `#/market/MKT-9999`, history.length 그대로 |
| AC110 | 충족 | `resolveRoute`의 `hash`(바른 주소), app.ts `init`·`onLocation`의 `writeHash(…, false)`(replaceState) | E-chg "AC110 EX48 EX49"(새 페이지 5경우 + lp 역할), U-chg, U-ver5 "AC110 R7 불변식" | 바뀐 주소와 history.length 확인 |
| AC111 | 충족 | `resolveRoute` 218·225행(`keyKept`가 아니면 탭 값 `null`) | E-chg "AC111 EX50"(기본 화면에 탭 등록 후 첫 탭), E-ver5 "AC111 R7"(lp), U-chg, U-ver5 2건 | 주소에 `?tab=` 없음, 첫 탭 |
| AC112 | 충족 | `resolveTab`의 `raw === null` → `{ tab: first }`(urlTab 없음) | E-chg "AC105 AC112 …", U-chg "AC112", U-ver5 | 주소 `#/borrow` 그대로, history.length 그대로 |
| AC113 | 충족 | `onClick` 메뉴 → `navigate(key)`(탭 없는 주소 push), `onLocation`(popstate) → `resolveRoute`가 주소의 탭 복원 | E-chg "AC113" | 메뉴로 돌아오면 `#/borrow`·All, 뒤로 두 번이면 `#/borrow?tab=Maturity`·Maturity |
| AC114 | 충족 | `onClick` 같은 메뉴 분기(414~420행: 주소 그대로, `ui = {}`, render, scrollTo) | E-chg "AC114" | 주소 `?tab=Two`, 탭 Two, history.length 그대로, ui 비움, 필터 칸 빈 값, 선택 none, scrollY 0 |
| AC115 | 충족 | `onLocation`·`setRole`의 `moved`일 때만 `ui = {}`, `setTab`은 ui를 건드리지 않음 | E-chg "AC115" | (1) 주소 수정·뒤로 가기·역할 변경(lp) 뒤 ui 비움 (2) 탭 변경 유지 (3) 같은 화면 appr 전환 유지 |
| AC116 | 충족 | `showModal` 206행(입력 칸 없으면 첫 버튼), components.ts `modalFrame`(머리 ✕가 DOM 첫 버튼) | E-chg "AC116" | activeElement가 `.modal .mh [data-modal="close"]` |
| AC117 | 충족 | `reasonModalBody`의 `<input type="text" id="rmemo">`, `onKeydown` Enter preventDefault | E-chg "AC117", U-chg "AC117" | tagName INPUT, type text, Enter 뒤 값 'ab', 모달 열림, 함수 호출 0회 |
| AC118 | 충족 | `applyReason`의 `closeModalInternal(true)`, `navigate`·`onLocation`·`setRole`의 `closeModalInternal(false)` | E-chg "AC118" | (1) Apply now 뒤 포커스 open-reason (2) navigate, 주소 변경, 역할 변경(스크립트로 change 이벤트 발송, R16의 "스크립트로 역할을 바꿀 때") 뒤 open-reason이 아님 |
| AC119 | 충족 | `showModal` 198행(열린 모달이 있으면 처음 opener 유지), 201행(처음 위치 유지) | E-chg "AC119"(✕, Esc, Cancel), E-ver5 "AC119 AC120 R16" 2건 | 포커스가 처음 버튼 |
| AC120 | 충족 | `placeOf`, `sameKind`, `findAgain` | E-chg "AC120"(같은 id, 하나, 여럿·같은 개수, 여럿·다른 개수, id 사라짐), E-ver5 "AC120 R16", "AC119 AC120 R16" 2건 | 각 경우 대상 요소 또는 `document.body` |
| AC121 | 충족 | `applyReason`의 try/finally(닫은 뒤 예외 전파) | E-chg "AC121" | 모달 0개, 페이지 오류에 'boom-from-apply' |
| AC122 | 충족 | components.ts `toastMessage`(`''`만 throw), app.ts `toast`의 textContent | U-chg "AC122", E-chg "AC122", E-chg "5.2 Q46", E-ver6 "5.2 Q46 R17 AC122" | 빈 문자열 예외, '   ' 토스트 보임. web/app.ts에서 받은 `toastMessage`도 `''`에만 예외 |
| AC123 | 충족 | `onClick`의 `[data-audit="close"]` → `setAuditOpen(false)` → `#audit-btn` focus | E-chg "AC123" | 패널 0개, 포커스 audit-btn |
| AC124 | 충족 | app.ts `placePanel`(머리 `.top` 아래), scroll·resize 리스너, styles.css `.audit` 오른쪽 고정 | E-chg "AC124"(400px·1280px, 열기·스크롤·창 크기 변경) | 오른쪽 끝, 위쪽 ≥ 머리 아래, 버튼 가운데 elementFromPoint가 버튼 |
| AC125 | 충족 | index.html `#audit-root`가 `#shell` 앞, 패널에 Tab 가두기 없음 | E-chg "AC125" | Close에서 Tab → `#nav a` |
| AC126 | 충족 | `onChange` 463~474행(runOn, render, 같은 id에 값과 focus) | E-chg "AC126" | ArrowDown으로 B, 처리 1회, 요소 교체됨, 값 B, 포커스 s-out |
| AC127 | 충족 | `onChange`(모달은 `#view` 밖이라 render가 `#modal-root`를 다시 그리지 않음), `reasonModalBody`의 `rcode`에 `noop` | E-chg "AC127" | msel·rcode 값 변경, 포커스 유지, 모달 요소 표지 유지, 처리 로그 ['B'] |
| AC128 | 충족 | `deliverText`의 `delivered` 비교 | E-chg "AC128" | 같은 값의 input·compositionend 뒤 호출 1회 그대로 |
| AC129 | 충족 | shell.ts `navHtml`의 `href="${formatHash(i.key)}"`, `onClick` 410행(수정 키·다른 버튼이면 가로채지 않음) | E-chg "AC129"(4개 역할, 모든 항목, 새로 읽지 않음 표지, 이력 +1 또는 같은 메뉴면 그대로), U-chg "AC129" | |
| AC130 | 충족 | index.html `<title>DAP</title>`, 코드가 title을 바꾸지 않음 | E-chg "AC130"(4개 역할), U-chg "AC130" | |
| AC131 | 충족 | state.ts `matchText` | U-chg "AC131 EX51", U-ver5 "AC131" 불변식·고정 입력 | |
| AC132 | 충족 | app.ts `init` 526행 `history.scrollRestoration = 'manual'`, `onLocation`의 `scrollTo(0,0)` | E-chg "AC132"(3경로), E-ver5 "AC132 R22"(LP 2경로, 탭 화면, 아래쪽 메뉴) | 뒤로 간 뒤 scrollY 0 |
| AC133 | 충족 | route.ts `parseHash`(ID `safeDecode`), `resolveRoute`(`id = p.id ?? ''`, `hash: formatHash(key, id, t.urlTab)`), `formatHash`의 `encodeURIComponent(id)`, app.ts `init`·`onLocation`의 `writeHash(…, false)`(주소가 다를 때만 `replaceState`) | U-chg2 "AC133 EX52", "AC133: 바른 주소는 …", U-ver6 3건(불변식, 네 상세 화면, 데이터에 있는 ID), E-chg2 "AC133 EX52"(새 페이지 6경우 주소·history.length·콘솔 오류, 열린 뒤 주소 수정은 이력 +1만), E-ver7 "AC133 …" 4건(네 상세 화면, market 데이터 ID, 뒤로·앞으로 가기, 탭 값이 붙은 상세) | 인코딩된 일반 글자, `/`, 공백, 풀 수 없는 퍼센트 인코딩, ID 없는 `#/vault`가 `#/<키>/<encodeURIComponent(읽은 ID)>`로 바뀌고 history.length 그대로. 이미 그 모양인 `#/vault/VLT-001`은 그대로 |
| AC134 | 충족 | app.ts `renderView`(화면 정의가 있으면 `def.render(ctx())`만, 없을 때만 `placeholderHtml(route.key, route.tab)`), `tabsOf`(`VIEWS[key]?.tabs ?? SCREENS[key].tabs`)를 `resolveRoute`에 넘김 | E-chg2 "AC134"(render가 그린 탭 줄 1개, 탭 줄을 그리지 않는 render는 tablist 0개, 주소 탭 값을 T로 검사: `?tab=Q` 유지, `?tab=Gates`→`?tab=P`), E-ver7 "AC133 AC134 R7 R12", "AC134 R12 R10", "AC134 R12"(기본 탭 없는 화면에 tabs 등록, 탭을 눌러도 탭 줄 하나) | |
| AC135 | 충족 | app.ts `setInert`(`#shell`, `#audit-root`의 `inert`), `showModal`의 `setInert(true)`, `closeModalInternal`의 `setInert(false)`. index.html에서 `#role`과 메뉴는 `#shell` 안, 패널은 `#audit-root` 안 | E-chg2 "AC135"(둘 다 inert, 메뉴·역할 선택 상자·패널 Close 누르기 뒤 주소·h1·역할·패널·모달 그대로, Tab 8번에 포커스가 틀·패널 밖, Esc로 닫으면 inert 해제), E-ver7 "AC135 R16" 2건(닫는 경로 8가지 모두 해제, 겹친 모달·Shift+Tab) | |
| AC136 | 충족 | app.ts `init` 526행 `history.scrollRestoration = 'manual'`, `onLocation`의 `if (moved) window.scrollTo(0, 0)` | E-chg2 "AC136"(`scrollRestoration` 값 `manual` 확인, 세 경로에서 스크롤 1200 뒤 `navigate()`, 뒤로 가기 뒤 scrollY 0), E-ver7 "AC136 R22"(상세 화면 경로) | |

### 4.1 예시

| 항목 | 판정 | 검증 테스트 |
|---|---|---|
| EX1 | 충족 | E "AC1 … EX1", U-comp "AC6 EX1", U-state "AC5 EX1" |
| EX2~EX4 | 충족 | U-state "AC12 EX2~EX4", E "AC12 AC13 AC14 EX2~EX5" |
| EX5, EX6 | 충족 | U-state "AC14 EX5 EX6", E(EX5) |
| EX7 | 충족 | U-state, E "AC15 EX7" |
| EX8 | 충족 | E "AC3 AC4 … EX8", U-comp "AC4 EX8" |
| EX9~EX13 | 충족 | U-route "AC21 EX9~EX13", E(Admin 11화면, LP 4화면) |
| EX14, EX15, EX23~EX25 | 충족 | U-state "AC35 EX14 …", U-ver4 "EX24", E "AC35 EX14 EX23", E-ver4 "EX24" |
| EX16 | 충족 | U-state "AC36 EX16" |
| EX17 | 충족 | E "AC49 EX17", U-route, U-comp |
| EX18~EX20 | 충족 | U-route "AC52 EX18~EX20", E |
| EX21 | 충족 | E "AC53 AC93 …"(버튼 누르면 `#/earn`) |
| EX22 | 충족 | E "AC10 AC11 AC54 EX22", U-route "AC54 EX22" |
| EX26 | 충족 | U-state "AC36 EX26"(정확히 "11-17 08:37") |
| EX27~EX29 | 충족 | U-state "AC76 EX27~EX29", U-ver, U-ver4 "EX28", E-ver4 "EX28" |
| EX30 | 충족 | U-state "AC88 EX30" |
| EX31 | 충족 | U-route "AC91 EX31", E "AC91 EX31" |
| EX32~EX35 | 충족 | U-route, U-ver "AC100 AC101 EX32~EX34", E "AC100 AC101 AC102 EX32~EX35" |
| EX36, EX37, EX39 | 충족 | E "AC53 AC93 …", U-comp "AC93 AC103 EX21 EX36 EX37 EX39", U-route |
| EX38 | 충족 | E "AC94 AC104 EX38", U-comp "AC94 EX38" |
| EX40 | 충족 | E-chg "AC105 AC112 EX40 EX41"(탭 줄, 선택 All, 주소 `#/borrow`), U-chg "AC105 AC112 EX40" |
| EX41 | 충족 | E-chg 같은 테스트, U-chg "AC105 EX41" |
| EX42 | 충족 | E-chg "AC107 EX42~EX45"(VLT-001 상세, 위치 표시), U-chg "AC107 EX42" |
| EX43 | 충족 | E-chg 같은 테스트("Vault %E0%A4%A not found"), U-chg "AC107 EX43" |
| EX44 | 충족 | E-chg 같은 테스트("Vault VLT-001/x not found"), U-chg "AC107 EX44" |
| EX45 | 충족 | E-chg 같은 테스트("Vault vlt-001 not found"), U-chg "AC107 EX45" |
| EX46 | 충족 | E-chg "AC108 EX46", U-chg "AC108 EX46" |
| EX47 | 충족 | E-chg "AC109 EX47", U-chg "AC109 EX47" |
| EX48 | 충족 | E-chg "AC110 EX48 EX49"(4경우 주소와 history.length), U-chg "AC110 EX48" |
| EX49 | 충족 | E-chg 같은 테스트(lp, `#/lp_home`), U-chg "AC110 EX49" |
| EX50 | 충족 | E-chg "AC111 EX50", U-chg "AC111 EX50" |
| EX51 | 충족 | U-chg "AC131 EX51", U-ver5 "AC131 EX51 고정 입력" |
| EX52 | 충족 | U-chg2 "AC133 EX52"(6경우 `r.hash`와 ID), E-chg2 "AC133 EX52"(브라우저에서 6경우 주소), U-ver6, E-ver7 |

### 엣지 케이스·오류 처리(6절)

| 상황 | 판정 | 구현 위치 | 검증 테스트 |
|---|---|---|---|
| 모르는 화면 키 | 충족 | `resolveRoute` 216행 | E "AC48", U-route "AC48 5.1", U-ver "R4 R7 5.1 불변식" |
| 권한 없는 화면 주소 | 충족 | `resolveRoute` 217행 | E "AC10 AC11 AC54 EX22" |
| 권한 없는 화면 + 없는 ID | 충족 | 같음(상세 검사보다 먼저) | E 같은 테스트, U-ver "AC54 R4 R24" |
| 상세 ID가 데이터에 없음 | 충족 | `detailExists`, `notFoundHtml`, `crumbText` | E "AC53 …", "AC94 AC104 EX38", E-ver "B12 AC53 AC107 AC108 5.1" |
| 없는 탭 값(대소문자만 다름 포함) | 충족 | `resolveTab` | E "AC91 EX31", E-ver "AC101 AC91 R7" |
| 탭 없는 화면에 탭 값 | 충족 | `resolveTab` | E "AC92" |
| 탭 값의 공백·`%20`·`+` | 충족 | `parseHash`, `formatHash` | E "AC100 AC101 AC102 …" |
| 범위 밖 인자 | 충족 | components.ts throw, `Tone` | U-comp "AC79", E "AC79" |
| 주소 ID의 HTML 특수 문자 | 충족 | `crumb.textContent`, `esc` | E "AC49 EX17", "AC94 AC104 EX38" |
| 같은 메뉴 다시 누름 | 충족 | `onClick` 같은 메뉴 분기 | E "AC50 AC64", E-chg "AC114" |
| 상세 ID의 풀 수 없는 인코딩, `/`, 대소문자, 빈 ID | 충족 | `parseHash`, `safeDecode`, `resolveRoute` 222행 | E-chg "AC107 …", "AC108 EX46", E-ver5 market, E-ver "B12 …" |
| 없는 ID의 market 주소에 탭 값 | 충족 | `SCREENS.market` tabs 없음 | E-chg "AC109 EX47", E-ver5 "AC109" |
| 바른 형식이 아닌 주소 | 충족 | `resolveRoute`의 `hash`, `keyKept` | E-chg "AC110 …", "AC111 EX50" |
| 모달이 열린 사이 연 버튼이 바뀜 | 충족 | `findAgain` | E-chg "AC120", E-ver5 3건 |
| 사유 입력 모달의 함수가 예외 | 충족 | `applyReason` try/finally | E-chg "AC121" |
| 토스트 빈 문구·공백 문구 | 충족 | `toastMessage` | U-chg, E-chg "AC122" |
| 텍스트 필터에 같은 값이 다시 옴 | 충족 | `deliverText` | E-chg "AC128" |
| 상세 ID가 `encodeURIComponent` 모양과 다름 | 충족 | `resolveRoute`의 `hash`, `formatHash`, `writeHash(…, false)` | U-chg2, U-ver6, E-chg2 "AC133 EX52", E-ver7 "AC133 …" |
| 스크립트 `navigate()`로 쌓인 이력 항목의 뒤로 가기 | 충족 | `init`의 `scrollRestoration = 'manual'`, `onLocation`의 `scrollTo(0,0)` | E-chg2 "AC136", E-ver7 "AC136 R22" |
| Apply now 두 번 | 충족 | `applyReason` | E "AC61" |
| 감사 기록 0건 | 충족 | `auditListHtml` | E "AC39 …", U-comp "AC39" |
| 감사 기록 수천 건 | 충족 | `auditListHtml`, `.audit .list` | U-comp "AC89", E "AC86" |
| 모달이 열린 채 역할 변경 | 충족 | `setInert`(사용자는 역할 선택 상자를 쓸 수 없음), 스크립트 역할 변경은 `setRole`의 `closeModalInternal(false)` | E-chg2 "AC135", E-ver7 "AC135 R16", E "AC31 AC60", E-chg "AC118" |
| 모달이 열린 채 새로 고침·주소 변경 | 충족 | 메모리 상태, `onLocation` | E "AC31 AC60", E "AC59" |
| 패널이 열린 채 이동·역할 변경 | 충족 | `auditOpen`, `renderPanel` | E "AC65 AC68", "AC66", E-ver "AC65 R20" |
| 모달과 패널이 함께 열림 | 충족 | z-index, `onKeydown` | E "AC67 AC99" |
| 긴 값, 숫자 100 이상, 탭이 많음 | 충족 | styles.css, `countLabel` | E "AC27 AC85 AC87", U-state "AC88 EX30" |
| 외부 호출 실패 | 충족 | 해당 없음. diff에 외부 호출(fetch 등)이 없다 | diff 확인 |

### 공통 기준(specs/_baseline.md)

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | `npm test` 152/152, `npm run e2e` 139/139 통과(직접 실행) |
| B2 | 충족 | `npm run lint`, `npm run typecheck` 통과 |
| B3 | 충족 | 바뀐 기존 동작은 모두 스펙이 바꾸라고 한 것(아래 "기존 코드 수정") |
| B10, B11, B12 | 충족 | E-ver "B10 B11 B12 AC16"(5.4 전 화면과 없는 ID, 1280px·400px), E-ver "B12 AC53 AC107 AC108 5.1", E-ver2 "B12" 2건 |
| B13 | 충족 | E-ver "B13" 3건(메뉴·탭·패널, not found 버튼, 사유 입력 모달을 키보드만으로) |
| B14 | 충족 | E-ver "B14" 2건(라이트·다크 대비 4.5:1 이상). 비활성 버튼을 넣는지는 스펙 질문 1 |
| B20~B22 | 해당 없음 | API 변경 없음 |

### 미결 질문 답변

| 질문 | 판정 | 반영 확인 |
|---|---|---|
| Q1~Q28 | 충족 | 위 AC 행 참고(AC9~AC11, AC31, AC35, AC36, AC52~AC104) |
| Q29 | 충족 | `SCREENS` 탭 목록, 빈 자리 탭 줄, `registerView` tabs(AC105, AC106) |
| Q30 | 충족 | `parseHash`·`safeDecode`, 빈 ID(AC107, AC108) |
| Q31 | 충족 | market 탭 값 지움(AC109) |
| Q32 | 충족 | 바른 주소로 replace(AC110) |
| Q33 | 충족 | `keyKept`(AC111) |
| Q34 | 충족 | 탭 값 없는 주소, 메뉴 누르기, 같은 메뉴(AC112~AC114) |
| Q35 | 충족 | `moved`일 때만 `ui` 비움(AC115) |
| Q36 | 충족 | ✕ 버튼 포커스(AC116) |
| Q37 | 충족 | 한 줄 input, Enter 기본 동작 막음(AC117) |
| Q38 | 충족 | `closeModalInternal(restoreFocus)`, 처음 opener 유지(AC118, AC119) |
| Q39 | 충족 | `findAgain`(AC120) |
| Q40 | 충족 | try/finally(AC121) |
| Q41 | 충족 | `toastMessage`(AC122) |
| Q42 | 충족 | Close → audit-btn 포커스(AC123) |
| Q43 | 충족 | `placePanel`, DOM 순서(AC124, AC125) |
| Q44 | 충족 | `onChange`(AC126, AC127) |
| Q45 | 충족 | `delivered`(AC128) |
| Q46 | 충족 | web/app.ts 23행 `export { …, tabs, toastMessage } from './views/components.ts'`. 5.2 표의 함수 21개와 `state`를 web/app.ts가 모두 내보낸다. E-ver6 "5.2 Q46: web/app.ts가 5.2 표의 이름을 모두 내보낸다"가 실제 묶음(`/dist/app.js`)에서 함수 여부를 보고, 같은 이름 목록을 `satisfies readonly (keyof typeof import('../web/app.ts'))[]`로 적어 typecheck로도 확인한다(직접 실행해 통과). E-chg "5.2 Q46"은 반환값과 빈 문구 예외를 본다 |
| Q47 | 충족 | `<a href>`와 가로채기(AC129) |
| Q48 | 충족 | `<title>DAP</title>`(AC130) |
| Q49 | 충족 | `toLowerCase()` 양쪽(AC131) |
| Q50 | 충족 | 사용자가 누른 이동은 뒤로 가기에서도 맨 위(AC132). 스크립트 이동 경우는 Q55 답으로 바뀜 |
| Q51 | 충족 | `web/data/sample.ts` diff 없음, `structuredClone`, `audit(action, target, reason?)`, 같은 메뉴에 상태 유지, `state.data`·`state.role` |
| Q52 | 충족 | 상세 ID `encodeURIComponent`, 인코딩 형태만 다른 주소 replace(AC52, AC133, EX52) |
| Q53 | 충족 | 화면 정의가 있으면 `render`만 그리고 틀은 탭 줄을 그리지 않음, 탭 값 검사는 `tabsOf`(AC134) |
| Q54 | 충족 | 모달이 열린 동안 `#shell`·`#audit-root` `inert`(AC135) |
| Q55 | 충족 | `history.scrollRestoration = 'manual'`(AC136) |

## 인터페이스 불일치

없음.

web/app.ts는 `navigate`, `audit`, `toast`, `openModal`, `closeModal`, `reasonModal`, `pageHead`, `tabs`, `table`, `field`, `select`, `badge`, `filters`, `results`, `matchText`, `registerView`, `registerAction`, `refresh`, `currentRoute`, `state`, `button`, `toastMessage`를 5.2와 같은 이름과 형태로 내보낸다. 처리는 동작 이름으로 받는다(`select`의 `on`, `pageHead`의 `back.action`, 필터의 `on`). 5.3 `state.data`(SAMPLE `structuredClone`, `audit`만 `AuditEntry[]`), `state.role`. 5.2 `registerView`의 `tabs`는 주소 탭 값 검사(`tabsOf`)에 쓰이고 탭 줄은 화면 정의의 `render`가 그린다(Q53). 5.4 화면 키 15개, 선택 메뉴, 위치 표시, 탭 목록, 상세 ID의 `encodeURIComponent`와 빈 ID `#/<화면 키>/`가 lib/route.ts와 일치한다. `web/data/sample.ts`는 바뀌지 않았다.

## 스펙 밖 변경

없음.

## 기존 코드 수정

| 위치 | 내용 | 동작 변화 |
|---|---|---|
| e2e/shell.test.ts 8행 | 메뉴 링크 수 3 → 7 | 기대값 변경. 스펙 0절이 "해당 E2E 검사는 개발에서 고쳐야 한다"고 정한 수정 |
| web/app.ts | starter의 `MENU`, `currentKey`, `renderNav`, `renderView`, `render`와 `Data = typeof SAMPLE`을 새 구현으로 바꿈 | 있음. 스펙 0절과 R1~R10이 요구한 변경 |
| web/index.html | `<title>` "Admin Starter" → "DAP", 브랜드 고정 글자 제거, 머리 영역·모달·패널 자리 추가 | 있음. 0절, R1(Q48), R3, R9, R16, R20의 자리 |
| web/styles.css `.brand` | `color:#fff` → `var(--side-strong)`(같은 값) | 없음 |
| web/styles.css `.nav a:hover` | `rgba(255,255,255,.08)` → `var(--side-hover)`(같은 값) | 없음 |
| web/styles.css `.nav a` | `display:block` → flex(숫자 배지 자리) | 있음(R5, R6) |
| web/styles.css `.nav a[aria-current="page"]` | 색 토큰화와 왼쪽 강조선 | 있음(R8) |
| web/styles.css `.page-head h1` | `text-wrap:balance` 제거, 한 줄 말줄임 | 있음(R27) |

## 제외 항목 침범

없음. As-Is/Compare/diffBar/Simulation 패널/1단계 전환, LP Activity 메뉴와 LP Detail(`lpd`), 로그인, 서버 권한 검사, `newReq`와 승인 반영이 web/에 없다(검색 확인).

## 스펙 질문

판정에 영향 없음. 이전 차수 질문 1~3은 Q52, Q53, Q54 답으로 정해져 옮기지 않았다.

1. B14와 비활성 컨트롤: `.btn:disabled{opacity:.55}`인 비활성 버튼 글자가 B14 "본문 글자"의 4.5:1 대상에 드는가? (이전 차수에서 이어짐)

## 사람 확인 요청

없음.

## 변이 분류 이의

없음. verify-report.md "다" 목록 19건을 코드에서 직접 확인했다(제품 코드가 이전 차수와 같아 위치와 내용이 같다).

- route.ts 121행, state.ts 34행 두 건, shell.ts 103행 두 건: 조건이 늘 거짓인 분기와 그 오류 문구. 모든 `ScreenKey`의 메뉴가 메뉴 목록에 있고, `SAMPLE.role`은 `'ops'`이며, `DetailKey` 넷은 모두 `detail`이 있다.
- route.ts 153행: `new URLSearchParams("Stryker was here!").get('tab')`는 `null`이다.
- components.ts 35·36·45·70·71·147행: 빈 목록이면 다음 검사에서 예외가 나고, 문구만 바뀌는 변이는 예외 여부가 같다.
- shell.ts 96행 두 건(`list || tab !== undefined`, `tab !== undefined`→`true`): `placeholderHtml`은 app.ts `renderView`에서 화면 정의(`VIEWS[key]`)가 없을 때만 불리고, 그때 `tabsOf(key)`는 `SCREENS[key].tabs`와 같으므로 `resolveRoute`가 준 `route.tab`은 `SCREENS[key].tabs`가 있으면 늘 정의되고 없으면 늘 `undefined`다. 두 변이 모두 어떤 주소에서도 결과가 같다. 화면 정의가 등록된 화면은 `renderView`가 `def.render`를 부르고 `placeholderHtml`을 부르지 않으므로(AC134) 등록한 `tabs`도 이 판단에 영향이 없다.
- app.ts 234행 두 건: `{ index: -1, count: 0 }`은 연 요소가 없거나(`!opener`에서 끝남) id가 있을 때(`findAgain`이 id 줄에서 돌아감)만 쓰여 값이 읽히지 않는다.
- app.ts 249행 `index >= 0`→`true`: `index`가 -1인 것은 id 없는 연 요소에 `data-action`이 없을 때뿐이고(`sameKind`가 `[data-action]`만 모음), 그때 닫을 때 목록도 비어 `found.length === count`(0)에서 `found[-1] ?? null`이 `null`이다.

## 검증 agent에게 요청할 사항

없음.

## 개발 agent에게 요청할 수정 사항

없음.
