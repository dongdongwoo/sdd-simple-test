판정: PASS
회차: 1
차수: 0

# MKT-001 정합 체크 리포트

대조 범위: `git diff main...HEAD -- . ':(exclude)specs'` (web/app.ts, web/lib/markets.ts, web/views/markets.ts, web/styles.css, test/mkt-001.test.ts, test/mkt-001-verify.test.ts, e2e/mkt-001.test.ts, e2e/mkt-001-verify.test.ts)

직접 실행한 명령과 결과
- `npm test`: 825개 통과 (MKT-001 단위 69개 포함)
- `npm run typecheck`: 통과
- `npm run e2e`: 454개 통과 (MKT-001 E2E 26개 포함)

표기: U = test/mkt-001.test.ts, UV = test/mkt-001-verify.test.ts, E = e2e/mkt-001.test.ts, EV = e2e/mkt-001-verify.test.ts. 테스트 이름은 앞부분만 적는다.

## 대조표

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | views/markets.ts `marketsHtml`(pageHead, button primary, tabs), app.ts `registerView('markets', tabs: MKT_TABS)` | E "AC1 AC20 EX1", U "AC1", UV "AC20 AC1" | H1, 버튼 글자 1개, 탭 순서, 선택 탭 Markets를 브라우저에서 확인 |
| AC2 | 충족 | views/markets.ts `button('+ Register market', {id, primary})`에 data-action 없음 | E "AC2", EV "B13 AC2 AC3 AC4", U "AC2" | disabled 아님, 클릭 · Enter 뒤 hash, history.length, 모달, 토스트 변화 없음 확인 |
| AC3 | 충족 | views/markets.ts `marketsHtml` Gates 분기(`head` + `<p class="empty">Not built yet.</p>`) | E "AC3 AC4 AC21 AC44(1)", U "AC3" | Gates 선택, H1 · 버튼 유지, 표 · #mq 없음, "Not built yet." 확인 |
| AC4 | 충족 | 같은 함수 Markets 분기 | E "AC3 AC4 AC21 AC44(1)", U "AC4" | Markets 선택 뒤 필터 · 행 확인 |
| AC5 | 충족 | lib/markets.ts `filterMarkets`(`st !== 'Unregistered'`) | U "AC5 AC6 AC19 EX1", U "AC5 EX21 6장", UV 불변식 | MKT-0909, MKT-0612 행 없음 |
| AC6 | 충족 | `filterMarkets`(Array.filter, 정렬 없음), `table()` 한 표 | U "AC6: 정렬하지 않고", UV "AC6: 마켓이 많아도" | 순서를 바꾼 입력, 120행 입력에서 한 표 · 데이터 순서 |
| AC7 | 충족 | lib/markets.ts `marketStatus` 첫 분기 | U "AC7 EX20", U "AC7 6장", UV "AC7 AC9" | type · payload.id · status 조건 각각 확인 |
| AC8 | 충족 | `marketStatus` 둘째 분기, `mktDday` | U "AC8 EX24", UV "AC26 AC8" | dday 반올림 경계 포함 |
| AC9 | 충족 | `marketStatus` 마지막 반환 | U "AC9", UV "AC7 AC9" | Active가 아닌 저장 상태는 만기와 무관 |
| AC10 | 충족 | views/markets.ts `rowHtml` Status 칸 `badge(st, …)` | U "AC10", UV 불변식 AC10 | 색조 ok · warn · neu |
| AC11 | 충족 | `filterMarkets`(`m.addr.toLowerCase().includes(q)`, trim 없음) | U "AC11 EX16 …", UV "AC11 6장", UV 불변식 AC11, EV "EX16 EX17 EX18 EX26 AC11" | addr만, 대소문자 무시, 공백 유지, id 불일치 |
| AC12 | 충족 | views/components.ts `filters`(기존) 밖에 `results`, app.ts `onInput`→`refreshResults`(기존), app.ts `registerView` `results` | E "AC12", U "AC12" | 같은 요소 표시(data-old), 포커스, 커서 위치 3, placeholder |
| AC13 | 충족 | lib/markets.ts `collateralOptions` | U "AC13 EX8", UV 불변식 AC13 | All, ACRED, tAAPL, BUIDL |
| AC14 | 충족 | `filterMarkets`(`m.col === f.col`) | U "AC14 EX9", EV "EX9 …" | BUIDL 1행 |
| AC15 | 충족 | `MKT_STATUS_OPTIONS`, `filterMarkets`(`st === f.st`) | U "AC15 EX10 EX11 EX12", EV "EX9 …" | 선택지 순서와 거르기 |
| AC16 | 충족 | `MKT_ONOFF_OPTIONS`, `(f.ex === 'On') === m.exposed` | U "AC16 EX15", EV "EX9 …" | Matured 포함 6행 / 0행 |
| AC17 | 충족 | `(f.bl === 'On') === m.blocked` | U "AC17 EX13 EX14", EV "EX9 …" | Matured 포함 5행 / 1행 |
| AC18 | 충족 | `filterMarkets` `&&` 결합 | U "AC18 EX19", UV 불변식 AC18 | 교집합과 같음 |
| AC19 | 충족 | `marketsResultsHtml` `Markets · ${list.length}` | U "AC19 6장", UV 불변식 AC19, EV "EX9 …" | 0행도 같은 형식 |
| AC20 | 충족 | lib/markets.ts `defaultMktFilter`, `mktFilterFromUi` | U "AC20", UV "AC20 AC1", E "AC1 AC20 EX1" | 빈 값, All 4개 |
| AC21 | 충족 | app.ts `setMktFilter`(ui['mkt']), `setTab`(기존, ui 유지) | E "AC3 AC4 AC21 AC44(1)", U "AC21" | 탭 왕복 뒤 #mq · #mc · #ms 값과 행 유지 |
| AC22 | 충족 | views/markets.ts `MKT_COLUMNS` | U "AC22" | 10열 순서 |
| AC23 | 충족 | views/markets.ts `marketCell`(`span.b`, `span.muted.mono`), styles.css `.b`, `.muted`, `.mono`(기존) | U "AC23 … EX2"(HTML 정규식), E "AC38 AC47 EX20" | 굵게 · 흐린 고정폭 class |
| AC24 | 충족 | `rowHtml` `collat` 문자열 | U EX2 · EX3 · EX7 행, U "AC24 AC29 5.1" | issuer 있음/없음, 항목 없음 "col · —" |
| AC25 | 충족 | `rowHtml` `${m.lltv}%` | U "AC25" | 소수 자릿수 유지 |
| AC26 | 충족 | lib/markets.ts `mktDdl` | U "AC26", U "AC8 EX24", UV "AC26 AC8" | D-n / D+n, D-0 경계 |
| AC27 | 충족 | lib/markets.ts `utilizationText`(BigInt 정수 몫, 절반 올림), `rowHtml` `fmt(...)` | U "AC27 EX27", U "AC27: supplied가 0", UV "AC27 6장", UV "AC27 EX27 6장", UV "AC27: 자릿수", UV 불변식 AC27 | 22.5→23, 77.5→78, 0이면 "—", fmt 결과 그대로(1.005) |
| AC28 | 충족 | lib/markets.ts `activePositions` | U "AC28", UV 불변식 | Repaid 제외 |
| AC29 | 충족 | `rowHtml` `c ? c.oracle : '—'` | U "AC24 AC29 5.1" | 항목 없으면 "—" |
| AC30 | 충족 | lib/markets.ts `mktOracleBadge` 첫 분기 | U "AC30: Paused이고 Delayed여도", U EX3, EV "EX3 EX7 …" | Paused(bad)만 |
| AC31 | 충족 | `delayCounted`, `mktOracleBadge` | U "AC30 AC31 AC32 EX22", U EX7 | 24/5 장외 제외, equityOpen이면 Delayed |
| AC32 | 충족 | `mktOracleBadge` null, 상태 조건 없음 | U "AC31 AC32 AC33 EX23 6장" | Matured 행에도 배지 |
| AC33 | 충족 | lib/markets.ts `isMktWarn`, `rowHtml` `hl-warn`, styles.css `tr.hl-warn td`(기존) | E "AC33 AC39"(라이트 · 다크, 10칸 배경 = --warn-bg), U "AC33 AC39", U "AC31 AC32 AC33 EX23" | Active만 강조, Matured · Pending 제외 |
| AC34 | 충족 | views/markets.ts `switchCell`(role="switch", aria-checked, On/Off, disabled) | U "AC34 AC36", U "AC34 AC12(Q12)", EV "EX3 EX7 …", E "AC41 AC47"(스위치가 Tab 순서에 없음) | Paused여도 저장 값 |
| AC35 | 충족 | `switchCell` `'—'` | U "AC35", U EX2 | 두 칸 "—" |
| AC36 | 충족 | `switchCell` `<td data-action="noop">`, app.ts `ACTIONS` noop(기존, 아무 일 없음) | E "AC37 AC36", U "AC34 AC36" | 칸 · 스위치 클릭 뒤 hash 그대로, aria-checked 그대로, disabled |
| AC37 | 충족 | `rowHtml` `data-action="mkt-open"`, app.ts `registerAction(MKT_ACTIONS.open, navigate('market', id))` | E "AC37 AC36", E "AC42"(3), U "AC37 AC41" | `#/market/MKT-0309B`, 이후 "Not built yet." |
| AC38 | 충족 | `rowHtml` Pending 행은 data-action 없음 | E "AC38 AC47 EX20", U "AC38 AC47 EX20", UV "EX20 AC38" | 클릭 뒤 hash 그대로 |
| AC39 | 충족 | `hl-warn` class | U "AC33 AC39", E "AC33 AC39" | class로 구별 |
| AC40 | 충족 | lib/markets.ts `mktPending`, `switchCell` pending 인자(New Borrow Blocked만 true) | U "AC40 EX25", U "AC40: Rejected …", UV "AC40: Pending(등록 신청) …", EV "EX25 AC40", E "AC38 AC47 EX20"("— Pending") | 한 번, Exposed 칸 없음, 요청 번호 없음 |
| AC41 | 충족 | `marketCell` `<a href=formatHash('market', id)>`, tr에 tabindex 없음 | E "AC41 AC47", U "AC37 AC41" | Tab 순서가 링크 6개, Enter로 이동 |
| AC42 | 충족 | app.ts `navigate` · 메뉴 클릭 · `onLocation`의 `ui = {}`(기존), `mktFilterFromUi` 초기값 | E "AC42" 4가지 경우 | 모두 초기값과 EX1 목록 |
| AC43 | 충족 | 기존 라우팅(`resolveRoute`, 탭 replace) + `MKT_TABS` | E "AC43" | `#/markets`에서 Markets, 뒤로 가기로 `?tab=Gates`에서 Gates |
| AC44 | 충족 | app.ts `setTab`(replace, 기존), `resolveRoute`(없는 탭 → 첫 탭, 기존), `MKT_TABS` | E "AC3 AC4 AC21 AC44(1)", E "AC44(2)"(`gates`, `Nope`) | history.length 그대로, 주소 `?tab=Markets` |
| AC45 | 충족 | app.ts `onChange` 필터 분기 → `refreshResults`(기존) | E "AC45" 선택 상자 4개 | 같은 요소, 포커스 유지 |
| AC46 | 충족 | app.ts `onInput`의 `isComposing` · `composing`, `onCompositionEnd`(기존) | E "AC46" | 조합 중 6행, compositionend 뒤 1행 |
| AC47 | 충족 | `marketCell` Pending 분기(글자만) | E "AC38 AC47 EX20", EV "AC47 B13", U "AC38 AC47 EX20" | a 없음, Tab 순서에 없음 |
| AC48 | 충족 | app.ts `onClick`의 "동작 요소 안 링크는 링크로만" 분기(기존) | E "AC48" | history.length +1, 이동 한 번 |
| AC49 | 충족 | 같은 분기(링크 기본 동작에 맡김) | E "AC49"(Ctrl, Shift, macOS면 Meta, 가운데 버튼) | hash · history.length 그대로 |

### 4.1 예시

| 항목 | 판정 | 검증 테스트 | 근거 |
|---|---|---|---|
| EX1 | 충족 | U "AC5 AC6 AC19 EX1", E "AC1 AC20 EX1" | 6행 순서, "Markets · 6" |
| EX2 | 충족 | U "AC23 … EX2" | 칸 값 모두 대조 |
| EX3 | 충족 | U "AC24 AC27 AC30 … EX3", EV "EX3 EX7 …", E "AC33 AC39" | Paused, 스위치 Off/On, 강조 |
| EX4 | 충족 | U "AC26 AC27 AC28 AC32 AC34 EX4" | Positions 2, 배지 없음 |
| EX5, EX6 | 충족 | U "AC26 AC27 AC28 EX5 EX6" | Maturity, 이용률, Positions |
| EX7 | 충족 | U "AC24 AC27 AC31 AC33 AC34 EX7", EV "EX3 EX7 …" | 78%(77.5 올림), Delayed |
| EX8 | 충족 | U "AC13 EX8" | 선택지 순서 |
| EX9~EX15 | 충족 | U "AC14 EX9", "AC15 …", "AC16 EX15", "AC17 EX13 EX14", EV "EX9 … EX19" | 행과 건수 |
| EX16~EX18, EX26 | 충족 | U "AC11 EX16 EX17 EX18 EX26", EV "EX16 EX17 EX18 EX26 AC11" | |
| EX19 | 충족 | U "AC18 EX19", EV "EX9 … EX19" | 3행 |
| EX20 | 충족 | U "AC7 EX20", U "AC38 AC47 EX20", E "AC38 AC47 EX20" | 7행, "— Pending", 링크 아님, 클릭해도 그대로 |
| EX21 | 충족 | U "AC5 EX21 6장" | 행 없음 |
| EX22 | 충족 | U "AC30 AC31 AC32 EX22" | |
| EX23 | 충족 | U "AC31 AC32 AC33 EX23 6장" | |
| EX24 | 충족 | U "AC8 EX24" | D-0 / D+1 Matured |
| EX25 | 충족 | U "AC40 EX25", EV "EX25 AC40" | |
| EX27 | 충족 | U "AC27 EX27", UV "AC27 EX27 6장" | 23% |

### 엣지 케이스 · 오류 처리

| 행 | 판정 | 검증 테스트 | 근거 |
|---|---|---|---|
| 필터 결과 0행 | 충족 | U "AC19 6장" | "Markets · 0", 공통 `table()` 빈 표 |
| 같은 마켓 In Review 등록 요청 여러 건 | 충족 | U "AC7 6장" | 행 하나 |
| 등록 요청이 Approved · Rejected뿐 | 충족 | U "AC5 EX21 6장" | |
| Active 마켓 만기 경과 | 충족 | U "AC8 EX24", U EX2, E "AC37 AC36"(MKT-1031 칸 클릭), E "AC42"(행 이동) | Matured, "—", 강조 없음. 행 이동은 `rowHtml`이 Pending만 제외 |
| Matured 마켓 오라클 이상 | 충족 | U "AC31 AC32 AC33 EX23 6장" | |
| 24/5 장외 지연만 | 충족 | U "AC30 AC31 AC32 EX22" | |
| Market ID 입력에 HTML 특수 문자 | 충족 | U "6장: 입력값과 데이터의 HTML 특수 문자", EV "6장: Market ID 입력값의 HTML 특수 문자" | |
| 데이터 값에 HTML 특수 문자 | 충족 | U "6장: 입력값과 데이터의 HTML 특수 문자" | 모든 칸이 `esc` 또는 `badge`를 거침 |
| 권한 없음 | 충족(이 스펙 요구 없음) | - | FND-001 소관, 이 스펙이 정할 동작 없음 |
| 외부 호출 실패 · 중복 요청 | 충족(해당 없음) | - | 외부 호출 · 데이터 쓰기 코드 없음 |
| 토글 칸을 누름 | 충족 | E "AC37 AC36", E "AC41 AC47" | |
| 같은 대상 In Review 요청 여러 건 | 충족 | U "AC40 EX25", EV "EX25 AC40" | |
| 오라클 Paused 마켓 | 충족 | U "AC34 AC12(Q12)" | |
| 대상 스펙 미구현 | 충족 | E "AC2", E "AC3 …", E "AC37 AC36"(이동 뒤 "Not built yet.") | |
| 필터 변경 뒤 메뉴 · 뒤로 가기 · 새로 고침 | 충족 | E "AC42" | |
| 없는 탭 값 | 충족 | E "AC44(2)" | |
| IME 조합 | 충족 | E "AC46" | |
| 선택 상자 변경 뒤 | 충족 | E "AC45" | |
| 이용률 x.5 경계 | 충족 | U "AC27 EX27", UV "AC27 EX27 6장" | |
| Pending 행 Market 칸 | 충족 | E "AC38 AC47 EX20", EV "AC47 B13" | |
| 링크 클릭(행 클릭과 겹침) | 충족 | E "AC48" | |
| 링크 수정 키 · 가운데 버튼 | 충족 | E "AC49" | |
| 금액 표시 반올림 경계(1.005) | 충족 | UV "AC27 6장" | `fmt` 결과와 같음 |
| 소수 자릿수 초과 | 충족(범위 밖) | - | 입력 계약 밖, 처리 코드 요구 없음 |

### 5장 입력 계약(5.1)과 화면 요소 id(5.2)

| 항목 | 판정 | 검증 테스트 | 근거 |
|---|---|---|---|
| 5.1 `col`이 `collat`에 없음 | 충족 | U "AC24 AC29 5.1" | |
| 5.1 `supplied` 0 | 충족 | U "AC27: supplied가 0" | |
| 5.1 오라클 키 없음 | 충족 | U "5.1: oracleDelay · oraclePaused" | |
| 5.1 `markets` 빈 배열, `requests` · `positions` 빈 배열 | 충족 | U "5.1: markets가 빈 배열" | |
| 5.2 id mq, mc, ms, me, mb | 충족 | U "5.2", E 전반 | |

### 미결 질문 답

| 질문 | 판정 | 근거 |
|---|---|---|
| Q1 | 충족 | 형식 이탈 처리 코드 없음(5.1 범위만 처리) |
| Q2 | 충족 | AC34, AC36, AC40 행 참고 |
| Q3 | 충족 | AC11 행 참고 |
| Q4 | 충족 | AC16, AC17 행 참고 |
| Q5 | 충족 | AC2, AC3, AC37 행 참고 |
| Q6 | 충족 | AC31 행 참고 |
| Q7 | 충족 | AC41 행 참고 |
| Q8 | 충족 | AC21, AC42~AC44 행 참고 |
| Q9 | 충족 | AC12, AC45, AC46 행 참고 |
| Q10 | 충족 | AC27 행 참고 |
| Q11 | 충족 | AC33 행 참고(기존 토큰 `--warn-bg`) |
| Q12 | 충족 | AC34 행 참고 |
| Q13 | 충족 | AC2, AC3 행 참고 |
| Q14 | 충족 | AC47~AC49 행 참고 |
| Q15 | 충족 | AC27 행 참고(`fmt` 그대로) |

### 공통 기준(specs/_baseline.md)

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | `npm test` 825개, `npm run e2e` 454개 통과 |
| B2 | 충족 | `npm run typecheck` 통과(린트 = 타입체크) |
| B3 | 충족 | 기존 함수 · 기존 테스트 수정 없음(아래 "기존 코드 수정" 참고). 기존 테스트 모두 통과 |
| B10 | 충족 | EV "B10 B11 B12"(1280px 잘림 없음) |
| B11 | 충족 | E "B11", EV "B10 B11 B12" |
| B12 | 충족 | E 각 테스트 `errors` 빈 배열, EV "B10 B11 B12" |
| B13 | 충족 | EV "B13 AC2 AC3 AC4", EV "AC47 B13", E "AC41 AC47", E "AC45" |
| B14 | 충족 | EV "B14: light …", EV "B14: dark …" |
| B22 | 충족 | 이용률은 BigInt 정수 몫(`utilizationText`). 금액 표시는 Q15 답대로 `fmt` |
| B20, B21 | 해당 없음 | API 변경 없음 |

## 인터페이스 불일치

없음. API · 스키마 · 이벤트 변경이 없고, 데이터 필드 추가가 없다. 읽는 필드는 5장 목록과 같다. 화면 이름 `markets`, 탭 Markets 기본, Gates 주소 `#/markets?tab=Gates`, Market Detail 이동 `navigate('market', id)` · 링크 `formatHash('market', id)` = `#/market/` + encodeURIComponent(id)(E "AC37 AC36", U "AC37 AC41"에서 확인).

## 스펙 밖 변경

없음.

참고: 아래는 스펙이 정하지 않은 세부를 구현에서 정한 것으로, 동작 차이가 스펙 항목과 충돌하지 않아 "스펙 질문"으로 옮겼다.
- web/lib/markets.ts `normalizeMktFilter`: 선택 상자 값이 선택지에 없으면 All로 본다.
- web/views/markets.ts `switchCell`: 스위치 id `mblk-<id>`, `mexp-<id>`, `aria-label`.
- web/views/markets.ts `rowHtml`: Pending 행에 `click` class가 없어 포인터 모양 · 행 hover 배경이 없다.
- web/styles.css 끝 `.mkt-card` 규칙 7줄: 표 여백 · 줄바꿈 · 링크 밑줄. B10 · B11(폭) 충족을 위한 배치 규칙으로 보았다.

## 기존 코드 수정

없음. web/app.ts는 import 3줄과 파일 끝 등록 코드(`setMktFilter`, `registerAction` 6개, `registerView('markets', …)`)만 더했고, web/styles.css는 파일 끝에 규칙을 더했다. 기존 함수와 기존 테스트 파일은 바뀌지 않았다.

## 제외 항목 침범

없음. 스위치는 모두 `disabled`이고 토글 동작이 없다(MKT-002). [+ Register market]에 동작이 없다(MKT-003). Gates 탭은 "Not built yet."만 보인다(MKT-004). Market Detail은 주소 이동까지만 한다(MKT-007). 화면 틀 · 메뉴 · 라우팅 · 공통 부품은 기존 FND-001 코드를 그대로 쓴다.

## 스펙 질문

판정에 영향 없음.
1. 선택 상자 값이 선택지에 없을 때(데이터가 바뀌어 담보가 사라진 경우 등) 무엇을 보이는가? 지금은 All로 본다(`normalizeMktFilter`). 반면 export된 `filterMarkets`는 바꾸지 않고 0행이 된다.
2. 비활성 스위치의 접근 이름(`aria-label`)을 정할 것인가? 지금은 "New Borrow Blocked · <id>", "Exposed · <id>"다.
3. Pending 행(이동 없음)에 포인터 모양과 행 hover 배경을 두지 않는 지금 표시를 그대로 둘 것인가?
4. "Pending" 잠금 글자와 칸 내용 사이 구분(지금은 공백 하나, "— Pending", "Off Pending")을 정할 것인가?
5. 행 class 값(Pending 행 · 강조 없는 행의 class 속성)을 정할 것인가? AC39는 강조 여부를 구별할 수 있으면 된다고만 정한다(아래 변이 분류 이의 3).

## 사람 확인 요청

없음. 화면 항목(강조 배경, 폭, 대비, 키보드)은 E2E 테스트로 확인했다.

## 변이 분류 이의

| 번호 | 변이 위치 | 결과가 달라지는 입력 | 맞는 분류 |
|---|---|---|---|
| 1 | web/lib/markets.ts:70:34 `raw === null` → `false` | `mktFilterFromUi(null)`을 직접 부르면 원래는 처음 상태 필터를 돌려주지만 변이에서는 `null[k]` 접근으로 TypeError가 난다. 앱 경로(`ui['mkt']`)로는 null이 들어오지 않는다 | 나(이 함수의 방어 동작은 스펙이 정하지 않음) |
| 2 | web/lib/markets.ts:74:9 `typeof v === 'string'` → `true` | `mktFilterFromUi({ q: 5 })`이면 원래는 q가 ''이지만 변이에서는 5가 들어가고, 이어서 `filterMarkets`의 `f.q.toLowerCase()`가 TypeError를 낸다. 앱 경로로는 들어오지 않는다 | 나(같은 이유) |
| 3 | web/views/markets.ts:85:35, 85:68 class `''` → `"Stryker was here!"` | 기본 입력의 강조 없는 행(예: MKT-1120)과 EX20의 Pending 행의 `tr` class 속성에 `Stryker`, `was`, `here!`가 더해져 DOM이 달라진다. 화면 모양과 동작, `hl-warn` 판정은 같다 | 나(행 class 값은 스펙이 정하지 않음, 스펙 질문 5) |

"다"로 분류된 나머지 변이(web/lib/markets.ts 178:8 · 178:14 `q === ''`, 85:15 · 85:86 · 85:92 filter 제거, 106:13 `kind`, app.ts 782:16 `MKT_UI`)는 코드에서 결과가 같음을 확인했다(classList 동일, `includes('')`는 늘 true, `filters()`는 select가 아니면 텍스트 입력, `ui` 키 이름만 바뀜).

## 검증 agent에게 요청할 사항

없음.

## 개발 agent에게 요청할 수정 사항

없음.
