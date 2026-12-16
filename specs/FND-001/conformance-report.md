판정: PASS
회차: 1
차수: 0

# FND-001 정합 체크 리포트

- 기준: `git diff main...HEAD -- . ':(exclude)specs'` (18개 파일)
- 직접 실행: `npm test` 113/113 통과, `npm run typecheck` 통과, `npm run e2e` 89/89 통과
- 근거는 코드와 테스트를 직접 읽어 판단했다. dev-notes.md와 verify-report.md의 주장은 근거로 쓰지 않았다(변이 "다" 목록은 코드에서 하나씩 다시 확인했다).
- 테스트 파일 약칭: `U-comp` test/fnd-components.test.ts, `U-exact` test/fnd-exact.test.ts, `U-route` test/fnd-route.test.ts, `U-state` test/fnd-state.test.ts, `U-ver` test/fnd-001-verify.test.ts, `U-ver4` test/fnd-001-verify-4.test.ts, `E` e2e/fnd-001.test.ts, `E-ver` e2e/fnd-001-verify.test.ts, `E-ver2` e2e/fnd-001-verify-2.test.ts, `E-ver4` e2e/fnd-001-verify-4.test.ts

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
| AC52 | 충족 | route.ts `formatHash` | U-route "AC52 EX18~EX20", E "AC19 AC52 EX18", "AC52 EX19", "AC18 AC52 EX20" | |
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
| AC74 | 충족 | app.ts `navigate`/`onLocation`/같은 메뉴 분기의 `ui = {}`, `resolveRoute`의 탭 | E "AC74" | 표의 선택(`ui`)이 초기값, 주소의 탭 복원 확인. 필터 값도 같은 `ui`에 두므로 같은 처리로 초기화된다. 탭 복원 해석은 스펙 질문 2 |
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

### 엣지 케이스·오류 처리(6절)

| 상황 | 판정 | 구현 위치 | 검증 테스트 |
|---|---|---|---|
| 모르는 화면 키 | 충족 | `resolveRoute` 216행 | E "AC48", U-route "AC48 5.1", U-ver "R4 R7 5.1 불변식" |
| 권한 없는 화면 주소 | 충족 | `resolveRoute` 217행 | E "AC10 AC11 AC54 EX22" |
| 권한 없는 화면 + 없는 ID | 충족 | 같음(상세 검사보다 먼저) | E 같은 테스트, U-ver "AC54 R4 R24" |
| 상세 ID가 데이터에 없음 | 충족 | `detailExists`, `notFoundHtml`, `crumbText` | E "AC53 …", "AC94 AC104 EX38", E-ver "B12 AC53 5.1" |
| 없는 탭 값(대소문자만 다름 포함) | 충족 | `resolveTab` | E "AC91 EX31", E-ver "AC101 AC91 R7" |
| 탭 없는 화면에 탭 값 | 충족 | `resolveTab` | E "AC92" |
| 탭 값의 공백·`%20`·`+` | 충족 | `parseHash`, `formatHash` | E "AC100 AC101 AC102 …" |
| 범위 밖 인자 | 충족 | components.ts throw, `Tone` | U-comp "AC79", E "AC79" |
| 주소 ID의 HTML 특수 문자 | 충족 | `crumb.textContent`, `esc` | E "AC49 EX17", "AC94 AC104 EX38" |
| 같은 메뉴 다시 누름 | 충족 | `onClick` 같은 메뉴 분기 | E "AC50 AC64" |
| Apply now 두 번 | 충족 | `applyReason` | E "AC61" |
| 감사 기록 0건 | 충족 | `auditListHtml` | E "AC39 …", U-comp "AC39" |
| 감사 기록 수천 건 | 충족 | `auditListHtml`, `.audit .list` | U-comp "AC89", E "AC86" |
| 모달이 열린 채 역할 변경 | 충족 | `setRole`의 `closeModalInternal` | E "AC31 AC60"(역할 변경 단계) |
| 모달이 열린 채 새로 고침·주소 변경 | 충족 | 메모리 상태, `onLocation` | E "AC31 AC60", E "AC59" |
| 패널이 열린 채 이동·역할 변경 | 충족 | `auditOpen`, `renderPanel` | E "AC65 AC68", "AC66", E-ver "AC65 R20" |
| 모달과 패널이 함께 열림 | 충족 | z-index, `onKeydown` | E "AC67 AC99" |
| 긴 값, 숫자 100 이상, 탭이 많음 | 충족 | styles.css, `countLabel` | E "AC27 AC85 AC87", U-state "AC88 EX30" |
| 외부 호출 실패 | 충족 | 해당 없음. diff에 외부 호출(fetch 등)이 없다 | diff 확인 |

### 공통 기준(specs/_baseline.md)

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | `npm test` 113/113, `npm run e2e` 89/89 통과(직접 실행) |
| B2 | 충족 | `npm run typecheck`(= lint) 통과 |
| B3 | 충족 | 바뀐 기존 동작은 모두 스펙이 바꾸라고 한 것(아래 "기존 코드 수정") |
| B10, B11, B12 | 충족 | E-ver "B10 B11 B12 AC16"(5.4 전 화면과 없는 ID, 1280px·400px, 넘침·잘림·콘솔 오류), E-ver "B12 AC53 5.1", E-ver2 "B12" 2건 |
| B13 | 충족 | E-ver "B13" 3건(메뉴·탭·패널, not found 버튼, 사유 입력 모달을 키보드만으로) |
| B14 | 충족 | E-ver "B14" 2건(라이트·다크, 화면 틀·부품·패널·LP·not found·모달·토스트 대비 4.5:1 이상) |
| B20~B22 | 해당 없음 | API 변경 없음 |

### 미결 질문 답변

| 질문 | 판정 | 반영 확인 |
|---|---|---|
| Q1 | 충족 | 주소 형식 `formatHash`/`parseHash`, 없는 ID는 `notFoundHtml`(AC52, AC53) |
| Q2 | 충족 | 선택 상자 유지, Admin 역할끼리 화면 유지, 주소로 역할 안 바뀜(AC9~AC11) |
| Q3 | 충족 | `#role` 옆 "Audit log" 버튼(AC55) |
| Q4 | 충족 | "(To-Be)", "TO-BE · policy v0.1" 없음, LP 표지와 "Sample data" 있음(AC56~AC58) |
| Q5 | 충족 | 메모리 상태, 주소 변경 때 모달 닫힘(AC59, AC60) |
| Q6 | 충족 | `reasonText`의 `trim()`(AC35) |
| Q7 | 충족 | `auditTime`(EX26) |
| Q8 | 충족 | `applyReason`(AC61) |
| Q9 | 충족 | push/replace 구분(AC19, AC62~AC64) |
| Q10 | 충족 | LP 위치 표시(EX13) |
| Q11 | 충족 | 역할 변경 때 모달 닫힘, 패널 유지, 모달이 위, 버튼 재누름 닫힘(AC65~AC68) |
| Q12 | 충족 | 사유 입력 모달이 스스로 닫음(AC61) |
| Q13 | 충족 | Esc, 바깥 누르기 무시, 포커스 규칙, Enter 무시(AC31, AC69~AC73) |
| Q14 | 충족 | 메뉴 누르면 `ui` 초기화(AC74) |
| Q15 | 충족 | 결과 영역만 다시 그림, compositionend 뒤 처리(AC44, AC45, AC75) |
| Q16 | 충족 | 탭 처리와 R4 우선(AC54, AC91, AC92) |
| Q17 | 충족 | 글자 인자 이스케이프, HTML 인자 분리(AC77, AC78) |
| Q18 | 충족 | 예외와 유니온 타입, `matchText`(AC76, AC79) |
| Q19 | 충족 | `disabled` 속성과 이유 글자(AC80) |
| Q20 | 충족 | 상세 빈 자리 제목은 상위 메뉴 이름(AC81) |
| Q21 | 충족 | `role="status"`, 위 겹침, 아래 가운데 고정, 이동 뒤 유지(AC82~AC84) |
| Q22 | 충족 | 말줄임·title, 99+, 탭 가로 스크롤, 모달·패널 세로 스크롤, 전체 한 목록(AC85~AC89) |
| Q23 | 충족 | lp에게 버튼·패널 DOM 없음, 역할 선택 상자 보임(AC38, AC90) |
| Q24 | 충족 | 안내 문구, 버튼, 위치 표시(AC93~AC95) |
| Q25 | 충족 | 패널 키보드 규칙(AC96~AC99) |
| Q26 | 충족 | `URLSearchParams` 읽기, `encodeURIComponent` 쓰기(AC100~AC102) |
| Q27 | 충족 | 목록 이름 버튼(AC103) |
| Q28 | 충족 | market 위치 표시 "Home / Markets / <마켓 ID>"(AC104) |

## 인터페이스 불일치

없음.

5.2의 이름은 [추정]이고 구현은 모두 같은 이름으로 내보낸다(web/app.ts: `navigate`, `audit`, `toast`, `openModal`, `closeModal`, `reasonModal`, `pageHead`, `tabs`, `table`, `field`, `select`, `badge`, `filters`, `matchText`). `filters`의 결과 영역 지정은 스펙이 구현에 맡겼고 `results()`와 `ViewDef.results`로 정했다. 5.3의 화면 상태는 `state.data`(SAMPLE 복사본, `audit`·`requests` 필드 그대로)와 `state.role`이다. `web/data/sample.ts`는 바뀌지 않았다(diff 없음). 5.4의 화면 키 15개와 선택 메뉴, 위치 표시는 lib/route.ts `SCREENS`, `crumbText`와 일치한다.

5.2에 없는 내보내기(`registerView`, `registerAction`, `currentRoute`, `refresh`, `button`, `results`, `state`)가 더 있다. 다른 스펙이 화면 자리를 채우는 수단(R10)과 비활성 컨트롤(R25), 결과 영역(R23)에 연결되므로 스펙 밖 변경으로 보지 않았다.

## 스펙 밖 변경

없음.

## 기존 코드 수정

| 위치 | 내용 | 동작 변화 |
|---|---|---|
| e2e/shell.test.ts 8행 | 메뉴 링크 수 3 → 7 | 기대값 변경. 스펙 0절이 "해당 E2E 검사는 개발에서 고쳐야 한다"고 정한 수정 |
| web/app.ts | starter의 `MENU`, `currentKey`, `renderNav`, `renderView`, `render`와 `Data = typeof SAMPLE`을 새 구현으로 바꿈. `Data`는 `audit`만 `AuditEntry[]`로 둔 타입이 됨 | 있음. 스펙 0절 "starter 메뉴와 브랜드는 R1, R2로 바뀐다"와 R1~R10이 요구한 변경 |
| web/index.html | `<title>` "Admin Starter" → "DAP", 브랜드 고정 글자 제거, 머리 영역·모달·패널 자리 추가 | 있음. 브랜드 교체(0절, R1)와 R3, R9, R16, R20의 자리. `<title>`은 스펙 질문 1 |
| web/styles.css `.brand` | `color:#fff` → `var(--side-strong)`(라이트·다크 모두 #FFFFFF) | 없음 |
| web/styles.css `.nav a:hover` | `rgba(255,255,255,.08)` → `var(--side-hover)`(같은 값) | 없음 |
| web/styles.css `.nav a` | `display:block` → flex(숫자 배지 자리) | 있음(R5, R6 숫자 배치) |
| web/styles.css `.nav a[aria-current="page"]` | 색을 토큰으로 바꾸고 왼쪽 강조선(inset box-shadow) 추가 | 있음(R8 선택 표시). 판정에 영향 없음 |
| web/styles.css `.page-head h1` | `text-wrap:balance` 제거, 한 줄 말줄임 | 있음(R27) |

## 제외 항목 침범

없음. As-Is/Compare/diffBar/Simulation 패널/1단계 전환, LP Activity 메뉴와 LP Detail(`lpd`), 로그인, 서버 권한 검사, `newReq`와 승인 반영이 구현에 없다(web/ 전체 검색 확인).

## 스펙 질문

판정에 영향 없음.

1. 문서 제목(`<title>`): 구현은 역할과 무관하게 "DAP"다. LP Console 브랜드는 "DAP Lending"이다. 문서 제목을 정할 것인가?
2. AC74·R21 "주소에 담긴 탭만 복원": 메뉴 링크 주소(`#/<화면 키>`)에는 탭이 없어서 다른 메뉴에서 메뉴를 눌러 돌아오면 구현은 첫 탭을 연다. 탭 복원은 뒤로 가기·주소 직접 열기에서만 일어난다. (가) 지금처럼 메뉴 주소에 탭이 없으므로 첫 탭 (나) 그 화면에서 마지막으로 연 탭을 다시 연다 중 어느 쪽인가?
3. 화면별 탭 목록: 구현은 공통 문서 3장 표를 따라 `borrow`에 All, Maturity, Liquidation, `markets`에 Markets, Gates를 두고, 아직 구현되지 않은 탭 화면의 빈 자리(R10)에 탭 줄을 함께 그린다. 스펙은 EX20의 Maturity만 정한다. 탭 목록과 빈 자리의 탭 줄을 FND-001이 정하는가, 각 화면 스펙이 정하는가?
4. 상세 주소 ID 읽기: 퍼센트 해독(실패 시 원문), ID 안의 `/` 포함, 빈 ID(`#/vault/` 또는 `#/vault`는 "Vault  not found"), 대소문자 구분을 스펙이 정하지 않았다.
5. 모르는 화면·열 수 없는 화면 주소의 `?tab=` 값: 구현은 기본 화면으로 갈 때 탭 값을 버린다. 기본 화면에 탭이 생기면 어떻게 할지 정해지지 않았다.

## 사람 확인 요청

없음.

## 변이 분류 이의

없음. verify-report.md "다" 목록 17건을 코드에서 직접 확인했다.

- route.ts 121행, state.ts 34행, shell.ts 103행: 조건이 늘 거짓인 분기와 그 오류 문구. 모든 `ScreenKey`의 메뉴가 메뉴 목록에 있고, `SAMPLE.role`은 `'ops'`이며, `DetailKey` 넷은 모두 `detail`이 있다.
- route.ts 153행: `new URLSearchParams("Stryker was here!").get('tab')`는 `null`이라 결과가 같다.
- components.ts 35·36·45·70·71·147행: 빈 목록이면 다음 검사에서 예외가 나고 문구만 바뀌는 변이는 예외 여부가 같다.
- app.ts 234행 두 건: `{ index: -1, count: 0 }`은 연 요소가 없거나(닫을 때 `!opener`에서 끝남) id가 있을 때(`findAgain`이 id 줄에서 돌아감)만 쓰여 값이 읽히지 않는다.
- app.ts 249행 `index >= 0` → `true`: `index`가 -1인 경우는 연 요소에 `data-action`이 없을 때뿐이고, 그때 닫을 때 목록도 비어 `found[-1] ?? null`이 `null`이다.

## 검증 agent에게 요청할 사항

없음.

## 개발 agent에게 요청할 수정 사항

없음.
