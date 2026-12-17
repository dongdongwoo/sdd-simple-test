판정: PASS
회차: 1
차수: 1

# MKT-001 정합 체크 리포트 (보강 차수 1, 1회차)

## 확인 범위

- 대조 기준: specs/MKT-001/spec.md(상태 승인, Q1–Q27 답 반영) 전체, specs/_baseline.md
- 변경 파일(`git diff main...HEAD -- . ':(exclude)specs'`): web/app.ts(+22, 끝에 추가만), web/lib/markets.ts(새 파일), web/views/markets.ts(새 파일), web/styles.css(+9, 끝에 추가만), test/mkt-001*.test.ts 4개(새 파일), e2e/mkt-001*.test.ts 3개(새 파일)
- 직접 실행: `npm test` 843개 통과, `npm run typecheck`(= lint) 통과, `npm run e2e`(build 포함) 462개 통과
- 기반 코드 직접 확인: web/app.ts `onClick`(행 안 링크는 링크로만 처리, `[data-action]` 실행, 메뉴 링크 수정 키 처리), `onInput` · `onCompositionStart/End`(조합 중 거르지 않음), `onChange`(필터 묶음은 결과 영역만 다시 그림), `setTab`(이력 바꿔 쓰기, `ui` 유지), `navigate` · `onLocation`(화면이 바뀌면 `ui = {}`), web/views/components.ts `filters` · `results`, web/styles.css `tr.click`, `tr.click:hover td`, `tr.hl-warn td`, `.sw`, `.pend`
- manual-checks.md: 없음. 화면 항목은 모두 E2E로 판정할 수 있어 필요 없었다.

## 대조표

구현 위치의 줄 번호는 web/lib/markets.ts(L), web/views/markets.ts(V), web/app.ts(A) 기준이다. 테스트 파일 약칭: U=test/mkt-001.test.ts, UC=test/mkt-001-change.test.ts, UV=test/mkt-001-verify.test.ts, UVC=test/mkt-001-verify-change.test.ts, E=e2e/mkt-001.test.ts, EC=e2e/mkt-001-change.test.ts, EV=e2e/mkt-001-verify.test.ts.

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | V `marketsHtml` 311–314(pageHead H1 "Markets", 주 버튼, `tabs(MKT_TABS)`), A 793–794 탭 기본값 | U "AC1", E "AC1 AC20 EX1" | H1 · 버튼 · tablist 순서, Markets `aria-selected="true"`를 HTML과 브라우저에서 모두 확인 |
| AC2 | 충족 | V 123 `button(..., {id, primary})`에 `data-action` · `data-modal` · `disabled` 없음 | U "AC2", E "AC2", EV "B13 AC2 AC3 AC4" | 클릭 · Enter · Space 뒤 hash · history.length 그대로, `.modal` · `#toast` 0개 |
| AC3 | 충족 | V 124 Gates면 머리 + `<p class="empty">Not built yet.</p>` | U "AC3", E "AC3 AC4 AC21 AC44(1)" | H1 · 버튼 · 탭 줄 유지, 표 · 필터 없음, "Not built yet." |
| AC4 | 충족 | V 125–129 | U "AC4", E "AC3 AC4 …" | Markets 탭 선택, 필터 · 표 다시 보임 |
| AC5 | 충족 | L 182 `st !== 'Unregistered'` | U "AC5 AC6 AC19 EX1", U "AC5 EX21 6장" | MKT-0909 · MKT-0612 없음 |
| AC6 | 충족 | L 177–189 `markets.filter`(정렬 없음), V 117 한 표 | U "AC6", UV "AC6 … 페이지를 나누지 않고" | 순서를 뒤집으면 결과도 뒤집힘, 많은 마켓도 한 표 |
| AC7 | 충족 | L 93–94 | U "AC7 EX20", U "AC7 6장", U "AC5 EX21 6장", UV "AC7 AC9" | type · payload.id · status 조건 각각 어긋나면 Pending 아님 |
| AC8 | 충족 | L 82–84, 95 | U "AC8 EX24", UV "AC26 AC8" | 반올림 dday, -1이면 Matured |
| AC9 | 충족 | L 96 | U "AC9", UV "AC7 AC9" | 저장 status 그대로 |
| AC10 | 충족 | V 98 | U "AC10" | ok · warn · neu 배지 HTML 일치 |
| AC11 | 충족 | L 178, 183 | U "AC11 EX16…", UV "AC11 6장", UV 불변식 AC11, EV "EX16 EX17 EX18 EX26 AC11" | addr만, 대소문자 무시, trim 없음, id 미검색, 줄인 표기 그대로 |
| AC12 | 충족 | V 106(placeholder), V 115 결과만 / app `onInput`→`refreshResults` | U "AC12", E "AC12" | 입력 칸 요소 표식 유지, 포커스 `mq`, selectionStart 3 유지 |
| AC13 | 충족 | L 156–160 | U "AC13 EX8", UV 불변식 AC13 | Unregistered만 가진 담보 포함 |
| AC14 | 충족 | L 184 | U "AC14 EX9", EV "EX9 …" | |
| AC15 | 충족 | L 57, 185 | U "AC15 …", EV "EX9 …" | 선택지 순서와 거르기 |
| AC16 | 충족 | L 60, 169–171, 186 | U "AC16 EX15", EV | Matured · Pending 행 포함 |
| AC17 | 충족 | L 187 | U "AC17 EX13 EX14", EV | |
| AC18 | 충족 | L 181–188 `&&` | U "AC18 EX19", UV 불변식 AC18 | 교집합과 같음 |
| AC19 | 충족 | V 117 | U "AC19 6장", UV 불변식, EV | 0행도 "Markets · 0" |
| AC20 | 충족 | L 63–65, 68–70 | U "AC20", UV "AC20 AC1", E "AC1 AC20 EX1" | |
| AC21 | 충족 | A 783–795(`ui['mkt']`), app `setTab`은 `ui`를 비우지 않음 | U "AC21", E "AC3 AC4 AC21 AC44(1)" | 탭 왕복 뒤 값 · 목록 그대로 |
| AC22 | 충족 | V 46 `MKT_COLUMNS` | U "AC22" | |
| AC23 | 충족 | V 58–62 | U "AC23 … EX2" 외 | 굵게(`span.b`) 첫 줄, `muted mono` 둘째 줄 |
| AC24 | 충족 | V 82 | U EX2 · EX3 · EX7 행, U "AC24 AC29 5.1" | issuer 있으면 괄호, 항목 없으면 "col · —" |
| AC25 | 충족 | V 91 | U "AC25" | 52.5% |
| AC26 | 충족 | L 87–90, V 93 | U "AC26", U EX 행들 | |
| AC27 | 충족 | L 143–153(BigInt 정확한 몫, floor(100b/s + 1/2)), V 84 `fmt` 그대로 | U "AC27 EX27", U "AC27: supplied가 0…", UV "AC27 6장", UV "AC27 EX27 6장", UV 불변식 AC27, UV "3.1 / 4.25" | 22.5→23, 77.5→78, supplied 0 → "—", 1.005 경계는 fmt 결과 그대로 |
| AC28 | 충족 | L 134–136 | U "AC28", EX4 | Repaid 제외 |
| AC29 | 충족 | V 83 | U "AC24 AC29 5.1" | |
| AC30 | 충족 | L 117–119 | U EX3, U "AC30: Paused이고 Delayed여도" | Paused 우선, bad 색조 |
| AC31 | 충족 | L 110–114, 119 | U "AC30 AC31 AC32 EX22", U "AC31 AC32 AC33 EX23", EX7 | 24/5 장외 제외, equityOpen이면 Delayed |
| AC32 | 충족 | L 120, V 83 | U EX4, U EX23(Matured에도 배지) | |
| AC33 | 충족 | L 124–126, V 85, styles `tr.hl-warn td` | U EX3 · EX7 · EX23 · "AC33 AC39", E "AC33 AC39"(라이트 · 다크 10칸 모두 `--warn-bg`) | Matured · Pending 행 강조 없음 |
| AC34 | 충족 | V 65–71 | U EX3 · EX7 · "AC34 AC12(Q12)" · "AC34 AC36", EV "EX3 EX7 …", E "AC41 AC47"(Tab이 스위치를 지나지 않음) | role · aria-checked · On/Off · disabled, Paused여도 저장 blocked |
| AC35 | 충족 | V 69 | U "AC35", EX2 | |
| AC36 | 충족 | V 70 `data-action="noop"` 칸 + disabled 스위치 | U "AC34 AC36", E "AC37 AC36" | 칸 · 스위치 클릭 뒤 hash 그대로, aria-checked 그대로. 데이터를 바꾸는 코드 없음 |
| AC37 | 충족 | V 86 행 `data-action="mkt-open"`, A 789 `navigate('market', id)`(formatHash) | U "AC37 AC41"(encodeURIComponent), E "AC37 AC36", E "AC42"(3) | 클릭 뒤 `#/market/MKT-0309B`, "Not built yet." |
| AC38 | 충족 | V 86(Pending 행은 동작 없음) | U "AC38 AC47 EX20", E "AC38 AC47 EX20" | 눌러도 hash 그대로 |
| AC39 | 충족 | V 85 | UC "AC39 AC54", U "AC33 AC39", E "AC33 AC39" | |
| AC40 | 충족 | L 129–131, V 66, 96–97 | U "AC40 EX25", U "AC40: Rejected …", UV "AC40: Pending(등록 신청)…", EV "EX25 AC40" | New Borrow Blocked 칸에만 한 번, "— Pending", 요청 번호 없음 |
| AC41 | 충족 | V 60 링크, 행에 tabindex 없음 | U "AC37 AC41", E "AC41 AC47", EV "AC47 B13" | Tab 순서가 링크 6개뿐, Enter로 이동 |
| AC42 | 충족 | 기존 app `navigate` · 메뉴 같은 화면 · `onLocation`이 `ui = {}`, A 784–795 | E "AC42" | (1)~(4) 모두 초기값 · EX1 목록 |
| AC43 | 충족 | 기존 FND-001 라우팅 + A 793 `tabs` | E "AC43" | |
| AC44 | 충족 | 기존 `setTab`(replace), `resolve`(없는 탭 → 첫 탭, replace), A 793 `tabs: MKT_TABS`, V 122 | E "AC3 AC4 AC21 AC44(1)", E "AC44(2)" | history.length 그대로, `gates` 포함 |
| AC45 | 충족 | app `onChange` 필터 묶음 분기 + V 115 | E "AC45" | 요소 표식 · 포커스 유지 |
| AC46 | 충족 | app `onInput` · `onCompositionEnd` | E "AC46" | 조합 중 6행, compositionend 뒤 1행 |
| AC47 | 충족 | V 60(Pending이면 글자) | U "AC38 AC47 EX20", E "AC38 AC47 EX20", EV "AC47 B13" | |
| AC48 | 충족 | app `onClick` 행 안 링크면 동작 실행 안 함 | E "AC48" | history.length +1 |
| AC49 | 충족 | 같은 위치(수정 키 · 버튼과 무관하게 링크는 브라우저에 맡김) | E "AC49" | Ctrl · Shift · 가운데 버튼 확인. Cmd는 macOS에서만 실행되나 앱 코드가 키 종류로 갈리지 않는다 |
| AC50 | 충족 | V 68 | UC "AC50 EX25", UVC "AC50 6장", EC "AC50 5.2" | id · aria-label, getByRole 이름 일치 |
| AC51 | 충족 | V 85 `click` class, styles `tr.click`, `tr.click:hover td` | EC "AC51 AC54 EX20"(라이트 · 다크) | Pending 행 포인터 · hover 배경 없음 |
| AC52 | 충족 | V 66, styles `.pend` | UC "AC52 …", EC "AC52 …" | "— Pending" · "Off Pending" · "On Pending", warn 색 · 11px · 700 · 6px |
| AC53 | 충족 | L 68–77, 163–166, V 116 · 127 | UC "AC53(1) 6장", UC "AC53(2) AC53(3)", UVC "불변식 AC53(1)", UVC "AC53(1): 대소문자", EC "AC53(1)" | |
| AC54 | 충족 | V 85, 88 | UC "AC39 AC54", EC "AC51 AC54 EX20" | Pending 행 `<tr>` class 속성 없음 |
| AC55 | 충족 | styles 245–251 `.mkt-card` | EC "AC55" | 1280px scrollWidth ≤ clientWidth, 12px, 8px 6px, 줄바꿈 · 최소 폭 90px, 배지 nowrap, 링크 색 · 밑줄 |
| AC56 | 충족 | app `onClick`(링크는 앱이 처리 안 함, 행 `click`은 수정 키를 보지 않음, 가운데 버튼은 `click` 이벤트가 아님) | EC "AC56(1)~(4)", "AC56(5)", "AC56(6)" | (3) macOS Ctrl은 darwin에서만 실행, 앱 코드는 키 종류로 갈리지 않음 |
| AC57 | 충족 | L 144–145 `dec`(web/lib/dashboard.ts 기존 함수), 147–152 | UC "AC57 EX28", UC "AC57: 지수 표기 …", UVC 불변식 AC57 두 개, UVC "AC57 EX28" | 1e-7/2e-7=50, 2^60, 1e21 |

### 4.1 예시

| 항목 | 판정 | 검증 테스트 | 근거 |
|---|---|---|---|
| EX1 | 충족 | U "AC5 AC6 AC19 EX1", E "AC1 AC20 EX1" | 6행 순서, "Markets · 6" |
| EX2 | 충족 | U "AC23 … EX2" | 모든 칸 값 일치 |
| EX3 | 충족 | U "… EX3", EV "EX3 EX7 …", E "AC33 AC39" | 강조 배경 `--warn-bg` 포함 |
| EX4 | 충족 | U "… EX4" | |
| EX5 | 충족 | U "… EX5 EX6" | |
| EX6 | 충족 | U "… EX5 EX6" | |
| EX7 | 충족 | U "… EX7", EV | 78% |
| EX8 | 충족 | U "AC13 EX8" | |
| EX9–EX15 | 충족 | U AC14–AC17 테스트, EV "EX9 … EX19" | EX15 On이면 6행 포함 |
| EX16–EX18 | 충족 | U "AC11 …", EV "EX16 EX17 EX18 EX26" | |
| EX19 | 충족 | U "AC18 EX19", EV | |
| EX20 | 충족 | U "AC7 EX20", U "AC38 AC47 EX20", UC "AC52", UC "AC39 AC54", E "AC38 AC47 EX20", EC "AC51 AC54 EX20", UV "EX20 AC38" | 7행, 칸 값, 비링크, class 없음, 포인터 · hover 없음 |
| EX21 | 충족 | U "AC5 EX21 6장" | |
| EX22 | 충족 | U "AC30 AC31 AC32 EX22" | |
| EX23 | 충족 | U "AC31 AC32 AC33 EX23 6장" | |
| EX24 | 충족 | U "AC8 EX24" | |
| EX25 | 충족 | U "AC40 EX25", UC "AC50 EX25", UC "AC52 …", EV "EX25 AC40", EC "AC50 5.2" | |
| EX26 | 충족 | U "AC11 …", EV | |
| EX27 | 충족 | U "AC27 EX27", UV "AC27 EX27 6장" | 0.09/0.4 → 23 |
| EX28 | 충족 | UC "AC57 EX28", UVC "AC57 EX28" | "0.00M / 0.00M · 50%" |

### 엣지 케이스 · 오류 처리(6장)

| 상황 | 판정 | 구현 위치 / 검증 테스트 | 근거 |
|---|---|---|---|
| 필터 결과 0행 | 충족 | V 117, 공통 `table` / U "AC19 6장" | "No results" 공통 부품 |
| 같은 마켓 In Review 등록 요청 여러 건 | 충족 | L 94 `some` / U "AC7 6장" | 행 하나 |
| 등록 요청이 Approved · Rejected뿐 | 충족 | L 94 / U "AC5 EX21 6장" | |
| Active 만기 경과 | 충족 | L 95, V 69, 85–86 / U EX2 · EX24, E "AC37 AC36"(MKT-1031 칸 누름) | Matured, "—", 강조 없음, 행 동작 있음(U "AC37 AC41"에서 모든 비 Pending 행에 `mkt-open`) |
| Matured 담보 오라클 이상 | 충족 | U EX23 | 배지 있고 강조 없음 |
| 24/5 장외 지연만 | 충족 | L 110–114 / U EX22 | |
| Market ID 입력 HTML 특수 문자 | 충족 | components `filters` `esc`, V 117 / U "6장: 입력값과 데이터…", EV "6장: Market ID 입력값의 HTML 특수 문자" | |
| 데이터 HTML 특수 문자 | 충족 | V 전부 `esc` / U "6장", UVC "AC50 6장" | |
| 권한 없음 | 해당 없음 | FND-001 소관 | 스펙이 따로 정하지 않음 |
| 외부 호출 실패, 중복 요청 | 해당 없음 | 외부 호출 · 쓰기 없음 | |
| 토글 칸 누름 | 충족 | AC34 · AC36과 같음 | |
| 같은 대상 In Review 여러 건 | 충족 | AC40과 같음 | |
| 오라클 Paused 마켓 | 충족 | U "AC34 AC12(Q12)" | |
| 대상 스펙 미구현 | 충족 | AC2 · AC3 · AC37과 같음 | |
| 메뉴 · 화면 이동 · 새로 고침 후 필터 | 충족 | E "AC42" | |
| 없는 탭 값 | 충족 | E "AC44(2)" | |
| IME 조합 | 충족 | E "AC46" | |
| 선택 상자 변경 뒤 포커스 | 충족 | E "AC45" | |
| 이용률 x.5 | 충족 | UV "AC27 EX27 6장" | |
| Pending 행 Market 칸 | 충족 | AC47과 같음 | |
| 링크 클릭이 행 클릭과 겹침 | 충족 | E "AC48" | |
| 링크 수정 키 · 가운데 버튼 | 충족 | E "AC49" | |
| 금액 반올림 경계 1.005 | 충족 | UV "AC27 6장" | fmt 결과 그대로 |
| 소수 자릿수 초과, 음수 · -0 | 해당 없음 | 입력 계약 밖(5.1) | 스펙이 동작을 정하지 않음 |
| 지수 표기 · 2^53 초과 | 충족 | AC57과 같음 | |
| 무한대 · NaN | 충족 | L 144–145(`dec`가 던짐) / UC "6장 Q23" | 네 경우 모두 throws |
| 선택지 밖 필터 값 · 필터 상태 모양 이탈 | 충족 | L 68–77, 163–171, 177–189 / UC "AC53(1)", "AC53(2)(3)", "6장 Q19", "6장 Q19 (재작업…)", UVC "6장 Q19" | 화면은 All, `filterMarkets`는 그대로 비교. 5.1 계약 안(공통 문서 7장 `status`는 Active · Unregistered)의 선택지 밖 값은 모두 0행. 계약 밖 저장 상태는 스펙 질문 1 |
| 링크 Alt · 수정 키 둘 이상 · macOS Ctrl · Ctrl/Shift+Enter | 충족 | EC "AC56(1)~(4)" | |
| 링크 밖 행 영역 + 수정 키 | 충족 | EC "AC56(5)" | |
| 행 영역 가운데 버튼 | 충족 | EC "AC56(6)" | |
| 뒤로 가기 뒤 링크 클릭(앞으로 가기 이력 있음) | 충족 | 앱이 이력을 따로 다루지 않음(app `onClick` 링크 조기 반환) | 스펙은 앱이 개입하지 않는 것만 정함. 판정 대상 수치 없음 |
| 링크 Enter 반복 | 충족 | 같은 위치 | 앱이 막거나 세지 않음 |

### 미결 질문 답(Q1–Q27)

| 항목 | 판정 | 근거 |
|---|---|---|
| Q1, Q15(1), Q24 | 충족 | 형식 이탈 처리 코드 없음(5.1). L 150 주석만 |
| Q2, Q12 | 충족 | AC34, AC40, AC52 판정과 같음 |
| Q3 | 충족 | AC11 |
| Q4 | 충족 | AC16, AC17 |
| Q5, Q13 | 충족 | AC2, AC3, AC37 |
| Q6 | 충족 | AC31 |
| Q7, Q14 | 충족 | AC41, AC47–AC49 |
| Q8 | 충족 | AC21, AC42–AC44 |
| Q9 | 충족 | AC12, AC45, AC46 |
| Q10, Q15(2) | 충족 | AC27 |
| Q11 | 충족 | AC33 |
| Q16 | 충족 | AC50, 5.2 |
| Q17 | 충족 | AC51 |
| Q18 | 충족 | AC52 |
| Q19 | 충족 | AC53, 6장 행 |
| Q20 | 충족 | AC54 |
| Q21 | 충족 | AC55 |
| Q22 | 충족 | AC56 |
| Q23 | 충족 | AC57, 6장 무한대 행 |
| Q25, Q26 | 충족 | 6장 해당 행 |
| Q27 | 충족 | 5.2 `mq`, AC39 |

### 공통 기준

| 항목 | 판정 | 검증 | 근거 |
|---|---|---|---|
| B1 | 충족 | `npm test` 843개 통과 | 직접 실행 |
| B2 | 충족 | `npm run lint`, `npm run typecheck` 통과 | 직접 실행 |
| B3 | 충족 | diff | 기존 파일은 app.ts · styles.css 끝에 추가만, 기존 테스트 수정 없음, 전체 테스트 통과 |
| B10 | 충족 | EV "B10 B11 B12"(1280px에서 #view 안 잘림 · 가로 스크롤 요소 없음), EC "AC55" | |
| B11 | 충족 | E "B11", EV "B10 B11 B12"(400px 문서 가로 스크롤 없음) | |
| B12 | 충족 | 모든 MKT-001 E2E가 `errors` 빈 배열 확인 | |
| B13 | 충족 | EV "B13 AC2 AC3 AC4", E "AC41 AC47", E "AC45", E "AC12" | 버튼 · 탭 · 필터 · 링크 모두 키보드로 조작 |
| B14 | 충족 | EV "B14: light/dark …" | 머리, 필터, 표, 경고 행, 배지, 스위치, Pending, hover 행, No results, Gates 탭 4.5:1 이상 |
| B20–B22 | 해당 없음 | API 변경 없음 | 이용률은 그래도 BigInt로 계산 |

## 인터페이스 불일치

없음. 화면 이름 `markets`(탭 Markets · Gates, Gates 주소 `#/markets?tab=Gates`), Market Detail 이동 `navigate('market', id)` → `#/market/` + encodeURIComponent(id), 5.2 id(`mq`, `mc`, `ms`, `me`, `mb`, `mkt-register`, `mblk-<id>`, `mexp-<id>`) 모두 스펙과 같다. 데이터 필드 추가 없음. 읽는 필드는 5장 목록 안이다.

## 스펙 밖 변경

없음. web/styles.css의 `.mkt-card .results h2{margin:0 0 12px}`은 새 화면의 카드 제목(AC19) 여백이고, `.mkt-card th{letter-spacing:0}`은 AC55 표 배치의 일부다. 기존 요소의 동작이나 모양을 바꾸지 않는다(`.mkt-card` 범위 안).

## 기존 코드 수정

없음. web/app.ts는 import 3줄과 파일 끝 등록 코드만 더했고, web/styles.css는 파일 끝에 규칙만 더했다. 기존 함수 · 기존 테스트는 바뀌지 않았다.

## 제외 항목 침범

없음.
- 토글 조작(MKT-002): 스위치는 disabled, 칸은 `noop`, 값을 바꾸는 코드 없음
- Register market 모달(MKT-003): 버튼에 동작 없음
- Gates 탭 내용(MKT-004): "Not built yet."만
- Market Detail(MKT-007): `registerView('market')` 없음, 주소 이동만
- FND-001 틀 · 메뉴 · 주소 · 공통 부품 · 접근 제어: 기존 것을 그대로 씀

## 스펙 질문

1. (판정에 영향 없음, 검증 리포트 스펙 질문 1과 같은 내용) 6장 Q19 행 "`filterMarkets`는 값을 바꾸지 않고 그대로 비교해 선택지 밖 값이면 0행"은, 저장 `status`가 공통 문서 7장 목록(Active, Unregistered) 밖인 값(예: `Closed`)이고 Status 필터가 같은 값이면 두 구절이 다른 답을 낸다(그대로 비교하면 1행, 0행 문장대로면 0행). 지금 구현은 그대로 비교해 1행이다. 공통 문서 7장과 5.1(앞단이 형식 보장)에 따르면 이 입력은 계약 밖이라 미충족으로 보지 않았다. 계약 밖으로 확정하는지, 0행으로 정하는지 정해야 한다.

## 사람 확인 요청

없음

## 변이 분류 이의

없음. verify-report.md의 "다" 4건을 코드에서 직접 확인했다.
- web/lib/markets.ts:183 `q === ''` → `false`: `q`가 빈 문자열이면 `includes('')`가 늘 true라 같다.
- web/lib/markets.ts:183 `''` → `"Stryker was here!"`: `q`는 `toLowerCase()` 결과라 대문자가 든 문자열과 같을 수 없고, 비교가 늘 false여도 위와 같다.
- web/views/markets.ts:106 `kind: 'text'` → `''`: web/views/components.ts `filters`는 `kind === 'select'`만 갈라 그리고 나머지는 같은 텍스트 입력으로 그린다.
- web/app.ts:782 `MKT_UI = 'mkt'` → `''`: 쓰고 읽는 곳이 모두 이 상수이고 다른 코드가 `ui['']`를 쓰지 않는다. 화면 이동은 `ui` 전체를 비운다.

## 검증 agent에게 요청할 사항

없음

## 개발 agent에게 요청할 수정 사항

없음
