# FND-001: 공통 틀 — 화면 틀 · 메뉴 · 역할 · 공통 부품

- 상태: 초안
- 기획 문서: docs/planning/fnd-common-shell.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 22개, AC 42개, 예시 16행, 미결 질문 8개
- 추정 항목: R21, AC32, AC33, AC36, 5.2의 공통 함수 이름 전체, 5.3 상태 항목 이름
- 분할 제안(AC 40개 초과):
  - FND-001a 화면 틀·역할·주소: R1~R10, R22 (AC1~AC22, AC42)
  - FND-001b 공통 부품: R11~R18 (AC23~AC35)
  - FND-001c 감사 기록·화면 상태: R19~R21 (AC36~AC41). FND-001b의 사유 입력 모달과 함께 검증하면 편하다
- 기획 문서 안에서 서로 다른 곳:
  - 화면 주소에 따른 역할 전환: 프로토타입 `go()`는 `lp_`로 시작하는 화면으로 가면 역할을 `lp`로 바꾸고, `lp` 역할에서 Admin 화면으로 가면 `ops`로 바꾼다. 공통 문서 4장과 개발 요구사항(LP Console 역할 분리)은 "lp 역할은 LP Console만, 나머지 역할은 Admin Portal만 본다"고 한다. 본문을 따라 주소로는 역할이 바뀌지 않고 접근할 수 없는 화면은 그 역할의 기본 화면으로 연다(R4). 확인은 Q2.
  - 범위 목록의 위치 표시는 Admin Portal만 적었지만 프로토타입은 LP Console에도 위치 표시("Institution A / Home")를 그린다. 범위 목록은 요약이라고 적혀 있으므로 프로토타입을 따라 넣었다(R9).
  - 화면 틀의 시뮬레이터 표시("(To-Be)", "TO-BE · policy v0.1", "LP CONSOLE · approved LP only")가 제품 화면에 남는지는 기획 문서가 정하지 않았다. Q4로 올렸다.
- 기존 코드와 다른 곳: web/app.js의 starter 메뉴(Overview, Markets, Settings 3개)와 브랜드 "Admin Starter", e2e/shell.test.js의 "메뉴 링크 3개" 검사는 이 스펙의 메뉴(R1, R2)로 바뀐다. 기획 문서를 따랐고, 해당 E2E 검사는 개발에서 고쳐야 한다
- 범위에서 뺀 것:
  - 각 메뉴의 화면 내용, Dashboard의 카드 내용: 기획 문서 "이번 범위에서 빼는 것"(다른 스펙)
  - As-Is, Compare, diffBar, Simulation 패널, 1단계 / 전체 범위 전환: 시뮬레이터 전용 장치로 기획 문서가 제외
  - LP Console Activity 메뉴, LP Detail 화면(`lpd`): 2단계
  - 로그인과 계정 관리, 서버 권한 검사: 기획 문서가 제외. 이 레포에는 백엔드가 없다
  - 승인 요청 생성 함수(`newReq`): FND-001 범위 목록에 없고 APR-002 기획 문서에 있다
  - 탭에 붙는 "2단계", "결정 따라" 표시: 기획 문서의 범위 표시로, 제품 화면 요소가 아니다

## 1. 목적

Admin Portal과 LP Console이 함께 쓰는 화면 틀, 메뉴, 역할 전환, 화면 주소, 공통 부품, 감사 기록을 정해 다른 모든 스펙이 그 위에 화면을 얹을 수 있게 한다.

## 2. 범위

### 포함

- Admin Portal 화면 틀: 왼쪽 메뉴 2묶음 7항목, 본문, 위치 표시
- LP Console 화면 틀: 왼쪽 메뉴 4항목, 로그인 기관 표시, 위치 표시
- 역할 4종과 현재 역할에 따른 화면 틀 전환, 역할 선택 상자
- Approvals 대기 건수, LP Console Positions 수령 가능 마켓 수
- 화면 주소: 메뉴 화면, 상세 화면(Vault, Position, Market, Request), 탭
- 공통 부품: 페이지 머리, 탭, 표, 입력 칸과 선택 상자, 배지, 모달, 토스트, 사유 입력 모달
- 감사 기록 함수와 Audit log 패널
- 예시 데이터를 화면 상태로 읽어 쓰고, 조작으로 바뀐 값을 화면 이동 뒤에도 유지

### 제외

- 각 메뉴 화면의 내용(DASH-001 등 다른 스펙)
- 시뮬레이터 전용 장치: As-Is / To-Be / Compare 전환, diffBar, Simulation 패널, 1단계 / 전체 범위 전환
- LP Console Activity 메뉴, LP Detail 화면(2단계)
- 로그인, 계정 관리, 서버 권한 검사
- 승인 요청 생성(`newReq`)과 승인 반영(APR-002)

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | Admin Portal 역할(`ops`, `appr`, `co`)이면 왼쪽 메뉴에 OVERVIEW 묶음(Dashboard, Approvals)과 LENDING 묶음(Earn, Borrow, Markets, Liquidity Providers, Lending Settings)을 이 순서로 보인다. 머리에 브랜드 "DAP"를 보인다 | [기획] 이번 범위 "Admin Portal 화면 틀", 프로토타입 `render()`의 `#side` |
| R2 | `lp` 역할이면 왼쪽 메뉴에 LENDING 묶음(Home, Offers, Positions, Wallet)과 SIGNED IN 묶음(사용자 이름, 기관 이름과 "approved LP", 지갑 주소)을 보인다. 브랜드는 "DAP Lending"이고 아래에 "LP Console · <기관 이름>"을 보인다. Admin Portal 메뉴는 보이지 않는다 | [기획] 이번 범위 "LP Console 화면 틀", 프로토타입 `if(isLp)` 분기 |
| R3 | 역할은 `ROLES`의 4종이며 초기값은 예시 데이터 `role`이다. 화면 위 선택 상자로 역할을 바꿀 수 있고, 바꾸면 화면 틀이 그 역할의 것으로 바뀐다 | [기획] 공통 문서 4장, 프로토타입 `#role` |
| R4 | `lp` 역할은 LP Console 화면만, 나머지 역할은 Admin Portal 화면만 연다. 접근할 수 없는 화면의 주소가 들어오면 역할을 바꾸지 않고 그 역할의 기본 화면(LP Console은 Home, Admin Portal은 Dashboard)을 연다 | [기획] 공통 문서 4장, 개발 요구사항 "LP Console 역할 분리", 프로토타입 `render()`의 `lp_home` 전환과 `||vDash` |
| R5 | Approvals 메뉴에 현재 역할이 올리지 않은 `In Review` 요청 수를 보인다. 0이면 숫자를 보이지 않는다 | [기획] 이번 범위 "Approvals 메뉴의 대기 건수", 프로토타입 `pend` |
| R6 | LP Console Positions 메뉴에 로그인 기관(`LPA`)의 LP 공급 행 중 상태가 `Matured`인 행이 있는 마켓 수를 보인다. 0이면 숫자를 보이지 않는다 | [기획] 공통 문서 3장 "Positions(수령 가능 마켓 수 표시)", 프로토타입 `cn` |
| R7 | 화면마다 주소가 있다. 메뉴 화면, 상세 화면(Vault, Position, Market, Request), 탭이 주소에 담기고, 주소를 직접 열거나 브라우저 뒤로 가기를 하면 그 화면과 탭이 열린다 | [기획] 이번 범위 "화면 주소 규칙". 주소 형식은 Q1 |
| R8 | 현재 화면에 해당하는 메뉴 하나를 선택 상태로 표시한다. 상세 화면은 상위 메뉴(Vault는 Earn, Position은 Borrow, Market은 Markets, Request는 Approvals)를 선택 상태로 한다 | [기획] 프로토타입 `cur` |
| R9 | 본문 위에 위치 표시를 보인다. Admin Portal은 "Home / <위치>", LP Console은 "<기관 이름> / <메뉴 이름>"이다. 위치 문자열은 5.4 표를 따른다 | [기획] 이번 범위 "위치 표시(Home / …)", 프로토타입 `nav`와 LP `#crumb` |
| R10 | 메뉴를 누르면 해당 화면 자리가 열린다. 화면을 맡은 스펙이 아직 구현되지 않은 화면은 메뉴 이름을 제목으로 한 빈 자리를 보인다 | [기획] 이번 범위에서 빼는 것 "메뉴를 누르면 해당 화면 자리가 열리는 것까지", [코드] web/app.js `renderView()`의 "Not built yet." |
| R11 | 페이지 머리 부품: 제목, 제목 뒤 배지(선택), 부제(선택), 오른쪽 버튼 영역(선택), 뒤로 가기 버튼(선택, "← <이름>")을 그린다 | [기획] 프로토타입 `ph()` |
| R12 | 탭 부품: 탭 이름 목록과 현재 탭을 받아 탭 줄을 그리고 현재 탭을 선택 상태로 표시한다. 탭을 누르면 그 탭이 현재 탭이 된다 | [기획] 프로토타입 `tabsH()` |
| R13 | 표 부품: 열 이름과 행을 받아 표를 그린다. 행이 없으면 모든 열을 합친 한 칸에 빈 목록 문구(기본 "No results", 호출하는 쪽이 바꿀 수 있음)를 보인다. 표는 자기 영역 안에서만 가로로 스크롤된다 | [기획] 프로토타입 `table()`, [코드] CLAUDE.md 화면 규칙 `.table-wrap` |
| R14 | 입력 칸 부품: 이름, 필수 표시("*"), 도움말, 오류 문구를 입력 컨트롤과 함께 그린다. 선택 상자 부품은 고정 id, 선택지, 선택값을 받는다 | [기획] 프로토타입 `fld()`, `sel()`, [코드] CLAUDE.md "모든 입력 컨트롤에 고정 id" |
| R15 | 배지 부품: 글자와 색조(ok, neu, warn, bad, 기본 neu)를 받아 배지를 그린다 | [기획] 프로토타입 `B()`, [코드] web/styles.css `.badge` |
| R16 | 모달 부품: 내용을 받아 화면 위 겹침 층에 연다. 머리의 ✕ 버튼, 모달 바깥 겹침 영역 누르기, 화면 이동으로 닫힌다. 한 번에 하나만 열린다 | [기획] 프로토타입 `openM()`, `closeM()`, `#layer`, `go()`의 `UI.modal=null` |
| R17 | 토스트 부품: 문구를 받아 화면에 3200ms 동안 보인 뒤 지운다. 보이는 동안 새 토스트가 오면 문구를 바꾸고 3200ms를 다시 센다 | [기획] 프로토타입 `toast()`, `drawToast()` |
| R18 | 사유 입력 모달: 제목, 경고 안내문, 필수 "Reason code" 선택 상자(`REASONS` 6종, 기본 첫 항목), "Memo" 입력 칸, Cancel과 "Apply now" 버튼을 보인다. Apply now를 누르면 사유 문자열을 호출한 쪽에 넘긴다 | [기획] 이번 범위 "사유 입력 모달", 프로토타입 `reasonModal()` |
| R19 | 감사 기록 함수: 조치마다 시각, 사용자 이름, 역할 표시 이름, 조치, 대상, 사유를 한 건으로 감사 기록 맨 앞에 더한다 | [기획] 이번 범위 "감사 기록", 프로토타입 `audit()` |
| R20 | Audit log 패널: Admin Portal 역할에게 패널을 여는 버튼을 보이고, 패널은 감사 기록을 최신 순으로 보인다. 기록이 없으면 "No actions yet"을 보인다. `lp` 역할에게는 버튼과 패널을 보이지 않는다 | [기획] 프로토타입 `vAudit()`, `ab.style.display`. 버튼 이름과 위치는 Q3 |
| R21 | 화면은 예시 데이터(`web/data/sample.js`)를 처음 상태로 읽어 그리고, 조작으로 바뀐 값(요청, 토글, 감사 기록, 역할)은 메뉴와 화면을 옮겨 다녀도 유지한다. `web/data/sample.js`의 내보낸 값 자체는 바꾸지 않는다 | [기획] 이번 범위 "조작으로 바뀐 값을 화면 상태로 유지". 내보낸 값을 바꾸지 않는 것은 [추정]. 새로고침 동작은 Q5 |
| R22 | 화면을 옮기면 본문 맨 위로 스크롤한다 | [기획] 프로토타입 `go()`의 `window.scrollTo(0,0)` |

## 4. 수용 기준 (AC)

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | 역할이 `ops`, `appr`, `co` 중 하나 | 화면을 연다 | 메뉴 묶음 제목이 OVERVIEW, LENDING 순이고 메뉴 항목이 Dashboard, Approvals, Earn, Borrow, Markets, Liquidity Providers, Lending Settings 순으로 7개 보인다 | [기획] 프로토타입 `#side` |
| AC2 | R1 | Admin Portal 역할 | 화면을 연다 | LP Console 메뉴 항목(Home, Offers, Positions, Wallet)이 보이지 않는다 | [기획] 공통 문서 3장 "Admin Portal과 분리" |
| AC3 | R2 | 역할이 `lp` | 화면을 연다 | 메뉴 항목이 Home, Offers, Positions, Wallet 순으로 4개만 보이고 Activity와 Admin Portal 메뉴 항목은 보이지 않는다 | [기획] 이번 범위, 이번 범위에서 빼는 것 "Activity 메뉴(2단계)" |
| AC4 | R2 | 역할이 `lp` | 화면을 연다 | SIGNED IN 묶음에 `ROLES.lp.name`, "<`LPA.name`> · approved LP", `LPA.wallet`이 이 순서로 보이고 브랜드 아래에 "LP Console · <`LPA.name`>"이 보인다 | [기획] 프로토타입 `if(isLp)` 분기 |
| AC5 | R3 | 처음 화면을 연다 | 아무 조작도 하지 않는다 | 역할 선택 상자의 선택값이 예시 데이터 `role`의 역할이다 | [기획] 공통 문서 7장 `role` |
| AC6 | R3 | 역할 선택 상자 | 선택지를 본다 | 선택지가 `ROLES`의 4개 역할이고 각 선택지 글자는 "<name> — <label>"이다 | [기획] 프로토타입 `#role` |
| AC7 | R3 | 역할이 `ops`이고 Dashboard가 열려 있다 | 역할을 `lp`로 바꾼다 | LP Console 화면 틀로 바뀌고 Home 화면이 열린다 | [기획] 프로토타입 `render()`의 `UI.route={v:"lp_home"}` |
| AC8 | R3 | 역할이 `lp`이고 LP Console 화면이 열려 있다 | 역할을 `ops`, `appr`, `co` 중 하나로 바꾼다 | Admin Portal 화면 틀로 바뀌고 Dashboard가 열린다 | [기획] 프로토타입 `render()`의 `||vDash` |
| AC9 | R3 | Admin Portal 역할이고 Dashboard가 아닌 Admin 화면이 열려 있다 | 다른 Admin Portal 역할로 바꾼다 | Q2 답변으로 확정한다 | [기획] Q2 |
| AC10 | R4 | 역할이 `lp` | Admin Portal 화면의 주소를 연다 | 역할은 `lp`로 남고 LP Console Home이 열린다 | [기획] 공통 문서 4장 |
| AC11 | R4 | 역할이 Admin Portal 역할 | LP Console 화면의 주소를 연다 | 역할은 바뀌지 않고 Admin Portal Dashboard가 열린다 | [기획] 공통 문서 4장, 개발 요구사항 "LP Console 역할 분리" |
| AC12 | R5 | Admin Portal 역할 | 화면을 그린다 | Approvals 메뉴의 숫자는 요청 중 `status`가 `In Review`이고 `by`가 현재 역할 키와 다른 요청의 수다 | [기획] 프로토타입 `pend` |
| AC13 | R5 | AC12의 수가 0 | 화면을 그린다 | Approvals 메뉴에 숫자가 보이지 않는다 | [기획] 프로토타입 `N()`의 `c?` |
| AC14 | R5 | 화면 상태의 요청 목록이 바뀐다(요청 추가, 상태 변경) | 다음 화면을 그린다 | Approvals 숫자가 바뀐 목록으로 다시 계산된 값이다 | [기획] 프로토타입 `render()`가 매번 `pend` 계산 |
| AC15 | R6 | 역할이 `lp` | 화면을 그린다 | Positions 메뉴의 숫자는 `lps`의 마켓별 행 중 `lp`가 `LPA.lp`이고 `st`가 `Matured`인 행을 가진 서로 다른 마켓 수다. 0이면 숫자가 보이지 않는다 | [기획] 프로토타입 `cn`, lpc-home.md `myLp` |
| AC16 | R7 | 5.4 표의 화면 | 그 화면의 주소를 새 탭에서 연다 | 해당 화면이 열리고 R8, R9가 그 화면 기준으로 표시된다 | [기획] 이번 범위 "화면 주소 규칙" |
| AC17 | R7 | 상세 화면 | 상세 화면 주소를 연다 | 주소의 대상 ID가 해당 화면에 넘어가고 위치 표시에 반영된다 | [기획] 프로토타입 `UI.route.id` |
| AC18 | R7 | 탭이 있는 화면에서 탭을 바꾼다 | 주소를 다시 연다 | 바꾼 탭이 열린다 | [기획] 이번 범위 "화면 주소 규칙: … 탭" |
| AC19 | R7 | 화면을 두 번 옮겼다 | 브라우저 뒤로 가기를 한다 | 바로 앞 화면이 열린다 | [기획] 이번 범위 "화면 주소 규칙". 주소 형식은 Q1 |
| AC20 | R8 | 5.4 표의 각 화면 | 화면을 연다 | 5.4 표의 "선택 메뉴" 항목 하나만 선택 상태로 표시되고, 선택 상태는 글자나 속성(`aria-current="page"`)으로도 구분된다 | [기획] 프로토타입 `cur`, [코드] web/app.js `aria-current` |
| AC21 | R9 | 5.4 표의 각 화면 | 화면을 연다 | 위치 표시가 5.4 표의 "위치 표시" 규칙대로 나온다 | [기획] 프로토타입 `nav`, LP `#crumb` |
| AC22 | R10 | 아직 구현되지 않은 화면 | 메뉴를 누른다 | 본문에 메뉴 이름을 `h1`으로 한 자리가 열리고 브라우저 콘솔에 오류가 없다 | [코드] web/app.js `renderView()` |
| AC23 | R11 | 제목만 준다 | 페이지 머리를 그린다 | 제목만 그리고 부제, 버튼 영역 내용, 뒤로 가기 버튼은 그리지 않는다 | [기획] 프로토타입 `ph()` |
| AC24 | R11 | 제목, 배지, 부제, 버튼, 뒤로 가기(이름과 동작)를 모두 준다 | 페이지 머리를 그리고 뒤로 가기를 누른다 | 뒤로 가기 버튼 "← <이름>", 제목과 그 뒤 배지, 부제, 버튼이 모두 보이고, 누르면 준 동작이 실행된다 | [기획] 프로토타입 `ph()` |
| AC25 | R12 | 탭 3개와 현재 탭 | 탭 줄을 그리고 다른 탭을 누른다 | 탭이 준 순서로 보이고 현재 탭 하나만 선택 상태이며, 누른 탭이 새 현재 탭이 된다 | [기획] 프로토타입 `tabsH()` |
| AC26 | R13 | 열 n개, 행 0개 | 표를 그린다 | 머리 행에 열 n개가 있고 본문에는 `colspan`이 n인 칸 하나에 빈 목록 문구가 있다. 문구를 주지 않으면 "No results"다 | [기획] 프로토타입 `table()` |
| AC27 | R13 | 열이 많은 표, 화면 폭 400px | 표가 있는 화면을 연다 | 문서 전체에 가로 스크롤이 생기지 않고 표 영역 안에서만 가로로 스크롤된다 | [코드] CLAUDE.md 화면 규칙 |
| AC28 | R14 | 필수, 도움말, 오류를 준다 | 입력 칸을 그린다 | 이름 뒤에 "*", 컨트롤 아래에 도움말과 오류 문구가 보인다. 주지 않은 것은 그리지 않는다 | [기획] 프로토타입 `fld()` |
| AC29 | R14 | id, 선택지, 선택값을 준다 | 선택 상자를 그린다 | 선택 상자의 id가 준 값이고 선택지가 준 순서이며 선택값과 같은 선택지가 선택되어 있다 | [기획] 프로토타입 `sel()` |
| AC30 | R15 | 글자와 색조 | 배지를 그린다 | 배지가 준 글자를 보이고 색조를 주지 않으면 neu 색조다. 글자 안의 HTML 특수 문자는 이스케이프된다 | [기획] 프로토타입 `B()` |
| AC31 | R16 | 모달이 열려 있다 | ✕ 버튼을 누르거나, 모달 바깥 겹침 영역을 누르거나, 화면을 옮긴다 | 세 경우 모두 모달이 닫힌다. 모달 안쪽을 누르면 닫히지 않는다 | [기획] 프로토타입 `#layer`의 `event.target===this`, `go()` |
| AC32 | R16 | 모달이 열려 있다 | 다른 모달을 연다 | 앞의 모달은 사라지고 새 모달 하나만 보인다 | [추정] 프로토타입 `UI.modal`이 하나의 값 |
| AC33 | R17 | 토스트를 띄운다 | 3200ms가 지난다 | 토스트가 사라진다. 3200ms 전에 새 토스트를 띄우면 화면에 토스트는 하나이고 새 문구이며, 새로 띄운 때부터 3200ms 뒤 사라진다 | [기획] 프로토타입 `toast()`의 `clearTimeout`, 3200. 하나만 보이는 것은 [추정] |
| AC34 | R18 | 사유 입력 모달을 연다 | 아무것도 바꾸지 않고 본다 | Reason code 선택지가 `REASONS` 6종이고 첫 항목이 선택되어 있으며, Memo 입력 칸의 안내 문구가 "Shown in the audit log"이다 | [기획] 프로토타입 `reasonModal()` |
| AC35 | R18 | 사유 입력 모달 | Apply now를 누른다 | 호출한 쪽이 받은 사유 문자열은 메모가 비었으면 선택한 사유 코드, 아니면 "<사유 코드> · <메모>"다. Cancel을 누르면 아무것도 넘기지 않고 모달이 닫힌다 | [기획] 프로토타입 `reasonModal()`. 공백만 있는 메모는 Q6 |
| AC36 | R19 | 현재 역할 r | 감사 기록 함수를 조치, 대상, 사유로 호출한다 | 감사 기록 맨 앞에 `{at, who: ROLES[r].name, role: ROLES[r].label, action, target, reason}` 한 건이 더해진다. 사유를 주지 않으면 `reason`은 빈 문자열이다. `at` 형식은 Q7 | [기획] 프로토타입 `audit()`. 함수를 다른 스펙이 같은 형태로 부르는 것은 [추정] |
| AC37 | R20 | Admin Portal 역할, 감사 기록 2건 이상 | Audit log 패널을 연다 | 기록이 최신 순으로 보이고 각 건에 굵은 조치, " · 대상", 그 아래 "<시각> · <사용자> (<역할>)"와 사유가 있으면 " · <사유>"가 보인다. Close 버튼을 누르면 패널이 닫힌다 | [기획] 프로토타입 `vAudit()` |
| AC38 | R20 | 역할이 `lp` | 화면을 연다 | Audit log 패널을 여는 버튼과 패널이 보이지 않는다 | [기획] 프로토타입 `ab.style.display=isLp?"none":""` |
| AC39 | R20 | Admin Portal 역할, 감사 기록 0건 | 패널을 연다 | "No actions yet"이 보인다 | [기획] 프로토타입 `vAudit()` |
| AC40 | R21 | 감사 기록 함수로 1건을 더했다 | 다른 메뉴로 갔다가 돌아와 패널을 연다 | 더한 1건이 남아 있다 | [기획] 이번 범위 "조작으로 바뀐 값을 화면 상태로 유지" |
| AC41 | R21 | 역할을 바꿨다 | 다른 메뉴로 옮긴다 | 바꾼 역할이 유지된다 | [기획] 이번 범위 |
| AC42 | R22 | 본문을 아래로 스크롤했다 | 메뉴를 눌러 화면을 옮긴다 | 새 화면이 맨 위에서 시작한다 | [기획] 프로토타입 `go()` |

### 4.1 예시

예시 데이터 초기값(`web/data/sample.js`) 기준이다. 요청은 REQ-L-0012 한 건(`by: ops`, `In Review`)이다.

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | 초기 상태 | 역할 선택값 "Ops Lee — Ops · requester", Admin Portal 틀, Dashboard | AC5, AC6 |
| EX2 | 역할 `ops` | Approvals 숫자 없음 | AC12, AC13 |
| EX3 | 역할 `appr` | Approvals 숫자 1 | AC12 |
| EX4 | 역할 `co` | Approvals 숫자 1 | AC12 |
| EX5 | 역할 `appr`, `by: ops`인 `In Review` 요청 1건을 더함 | Approvals 숫자 2 | AC14 |
| EX6 | 역할 `appr`, `by: appr`인 `In Review` 요청 1건을 더함 | Approvals 숫자 1 | AC14 |
| EX7 | 역할 `lp` | Positions 숫자 1(MKT-1031). Home, Offers, Wallet은 숫자 없음 | AC15 |
| EX8 | 역할 `lp` | SIGNED IN: "Mira Hassan", "Institution A · approved LP", "0x5c3d…71a0". 브랜드 아래 "LP Console · Institution A" | AC4 |
| EX9 | Dashboard | 위치 "Home / Dashboard", 선택 메뉴 Dashboard | AC20, AC21 |
| EX10 | Vault 상세 VLT-001 | 위치 "Home / Earn / Vaults / VLT-001", 선택 메뉴 Earn | AC17, AC20, AC21 |
| EX11 | Market 상세 MKT-1209 | 위치 "Home / Markets / ACRED · 2026-12-09", 선택 메뉴 Markets | AC17, AC21 |
| EX12 | Position 상세 POS-0091 | 위치 "Home / Borrow / Positions / POS-0091", 선택 메뉴 Borrow | AC21 |
| EX13 | 역할 `lp`, Positions | 위치 "Institution A / Positions", 선택 메뉴 Positions | AC21 |
| EX14 | 사유 Oracle issue, 메모 "feed stale" | 사유 문자열 "Oracle issue · feed stale" | AC35 |
| EX15 | 사유 Other, 메모 없음 | 사유 문자열 "Other" | AC35 |
| EX16 | 역할 `co`, audit("Gate OFF", "EG-01") | 새 기록 who "Dana Park", role "Compliance Officer", reason "" | AC36 |

## 5. 인터페이스·데이터 변경

외부 API, DB, 이벤트는 없다. 아래는 다른 스펙이 이 스펙의 틀 위에 화면을 얹을 때 맞춰야 하는 레포 안 계약이다.

### 5.1 입력 계약

- 보장하는 곳:
  - 예시 데이터: 앞단에서 검증한다. 입력은 `web/data/sample.js`의 고정 값이고 형식은 공통 문서 7장이 정한다. 형식 이탈은 이 스펙에서 다루지 않는다.
  - 화면 주소: 이 기능이 처리한다. 사용자가 주소를 직접 고칠 수 있으므로, 모르는 화면 키는 현재 역할의 기본 화면(Admin Portal은 Dashboard, LP Console은 Home)으로 열고 예외를 내지 않는다. 상세 화면의 대상 ID가 데이터에 없을 때의 동작은 Q1.
- 실제로 들어올 수 있는 형식 이탈:
  - 주소에 화면 키가 없거나 모르는 키
  - 상세 화면 주소의 대상 ID가 없거나 데이터에 없는 ID
  - 감사 기록이 0건(`audit: []`), 요청이 0건

### 5.2 공통 함수 (다른 스펙이 부르는 것)

이름은 [추정]이다. 같은 뜻이면 구현에서 바꿀 수 있고, 바꾸면 dev-notes에 적는다.

| 이름 | 입력 | 하는 일 |
|---|---|---|
| `navigate` | 화면 키, 대상 ID(선택), 탭(선택) | 주소를 바꾸고 화면을 연다. 열린 모달을 닫고 맨 위로 스크롤한다 |
| `audit` | 조치, 대상, 사유(선택) | R19 |
| `toast` | 문구 | R17 |
| `openModal`, `closeModal` | 모달 내용 | R16 |
| `reasonModal` | 제목, 안내문, 적용 시 받을 함수(사유 문자열) | R18 |
| `pageHead`, `tabs`, `table`, `field`, `select`, `badge` | R11~R15의 입력 | HTML 문자열을 돌려준다. DOM에 의존하지 않는다 |

### 5.3 화면 상태

이름은 [추정]이다.

| 항목 | 내용 |
|---|---|
| 데이터 | `SAMPLE`의 복사본. 조작은 이 복사본을 바꾼다. `audit`, `requests` 필드를 그대로 쓴다 |
| 현재 역할 | `ROLES`의 키. 초기값은 `SAMPLE.role` |

`web/data/sample.js`에 필드를 더하거나 바꾸지 않는다.

### 5.4 화면 키, 선택 메뉴, 위치 표시

화면 키는 시뮬레이터 화면 이름(공통 문서 3장 표)을 쓴다. 주소에 담는 형식은 Q1이다.

| 화면 키 | 화면 틀 | 대상 ID | 선택 메뉴 | 위치 표시 |
|---|---|---|---|---|
| `dashboard` | Admin | 없음 | Dashboard | Home / Dashboard |
| `approvals` | Admin | 없음 | Approvals | Home / Approvals |
| `review` | Admin | 요청 ID | Approvals | Home / Approvals / Request |
| `earn` | Admin | 없음 | Earn | Home / Earn / Vaults |
| `vault` | Admin | 볼트 ID | Earn | Home / Earn / Vaults / <볼트 ID> |
| `borrow` | Admin | 없음 | Borrow | Home / Borrow / Positions |
| `position` | Admin | 포지션 ID | Borrow | Home / Borrow / Positions / <포지션 ID> |
| `markets` | Admin | 없음 | Markets | Home / Markets |
| `market` | Admin | 마켓 ID | Markets | Home / Markets / <담보> · <만기일> |
| `lps` | Admin | 없음 | Liquidity Providers | Home / Liquidity Providers |
| `settings` | Admin | 없음 | Lending Settings | Home / Lending Settings |
| `lp_home` | LP | 없음 | Home | <기관 이름> / Home |
| `lp_offers` | LP | 없음 | Offers | <기관 이름> / Offers |
| `lp_lending` | LP | 없음 | Positions | <기관 이름> / Positions |
| `lp_wallet` | LP | 없음 | Wallet | <기관 이름> / Wallet |

위치 표시에 들어가는 ID와 데이터 값은 이스케이프한다.

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 |
|---|---|
| 주소에 모르는 화면 키 | 현재 역할의 기본 화면을 연다. 콘솔 오류 없음 |
| `lp` 역할로 Admin 화면 주소, Admin 역할로 LP 화면 주소(권한 없음) | R4대로 기본 화면을 연다. 역할은 바뀌지 않는다 |
| 상세 화면 주소의 ID가 데이터에 없음 | Q1 답변으로 확정한다 |
| 주소의 ID에 HTML 특수 문자 | 위치 표시와 화면에 이스케이프된 글자로 보이고 HTML로 해석되지 않는다 |
| 같은 메뉴를 다시 누름(중복 요청) | 같은 화면이 다시 그려지고 화면 상태(감사 기록, 요청)는 바뀌지 않는다 |
| Apply now를 빠르게 두 번 누름(중복 요청) | Q8 답변으로 확정한다 |
| 감사 기록 0건 | Audit log 패널에 "No actions yet" |
| 모달이 열린 채 역할을 바꿈 | 화면 이동과 같이 모달이 닫힌다 |
| 외부 호출 실패 | 이 스펙에는 외부 호출이 없다 |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 화면 주소 형식과 상세 ID 처리. 기획서는 화면 키와 대상 ID만 있고 주소 형식이 없다. 제안: `#/<화면 키>`, 상세는 `#/<화면 키>/<ID>`, 탭은 `?tab=<탭 이름>`을 붙임(예: `#/vault/VLT-001`, `#/borrow?tab=Maturity`). 이 형식으로 확정하는가? 또 데이터에 없는 ID의 상세 주소가 들어오면 (가) 상위 목록 화면을 열기 (나) 상세 화면 자리에 "Not found" 표시 중 무엇인가? |  |
| Q2 | 역할 결정 방식. 실제 제품에서 역할을 어떻게 정하는지(로그인 계정 권한) 기획서가 정하지 않았다. 이 레포에서는 화면 위 역할 선택 상자로 바꾸는 방식을 유지하는가? 유지하면 Admin 역할끼리 바꿀 때 현재 화면을 유지하는가, Dashboard로 가는가? 또 프로토타입 `go()`처럼 LP 화면 주소를 열면 역할이 `lp`로 바뀌는 동작은 넣지 않는 것(R4)으로 확정하는가? |  |
| Q3 | Audit log 패널을 여는 버튼의 글자와 위치. 프로토타입은 머리 영역(`.who`)의 작은 버튼을 LP에게 숨기는 것만 보인다. 제안: 역할 선택 상자 옆 "Audit log" 버튼. 확정하는가? |  |
| Q4 | 시뮬레이터 표시를 제품 화면에 남기는가? 대상: Admin 브랜드 아래 "Admin Portal (To-Be)"의 "(To-Be)", 위치 표시 앞 "TO-BE · policy v0.1" 표지, LP 위치 표시 앞 "LP CONSOLE · approved LP only" 표지, 기존 starter의 "Sample data" 문구. 제안: "(To-Be)"와 "TO-BE · policy v0.1"은 빼고, Admin 브랜드 아래는 "Admin Portal", LP 표지와 "Sample data"는 유지 |  |
| Q5 | 새로고침하면 조작으로 바뀐 값(요청, 토글, 감사 기록, 역할)을 예시 데이터 초기값으로 되돌리는가(시뮬레이터 동작), 브라우저에 저장해 유지하는가? |  |
| Q6 | 사유 입력 모달의 Memo가 공백만 있으면 비어 있는 것으로 보고 사유 코드만 남기는가? 앞뒤 공백을 지우는가? 프로토타입은 공백을 그대로 붙인다 |  |
| Q7 | 감사 기록 시각(`at`)의 기준과 형식. 기준이 실제 현재 시각인가, 예시 데이터 `today`(2026-11-17 08:00 UTC)인가? 형식은 예시 데이터의 다른 기록과 같은 "MM-DD HH:mm"(UTC)인가? |  |
| Q8 | 사유 입력 모달에서 Apply now를 빠르게 두 번 누르면 조치와 감사 기록이 한 번만 남아야 하는가? 프로토타입은 막지 않는다. 제안: 첫 누름에서 모달을 닫아 한 번만 반영 |  |
