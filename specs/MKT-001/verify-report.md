판정: PASS
회차: 1
차수: 0

# MKT-001 검증 리포트

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 통과 (825개, 검증 추가 17개 포함) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run build` | 통과 |
| `npm run e2e` | 통과 (454개, 검증 추가 10개 포함) |
| `npx stryker run --mutate "web/app.ts:35-37,web/app.ts:779-797,web/lib/markets.ts,web/views/markets.ts"` | 2회 실행. 1회차(개발 테스트만) 89.67% (전체 397, 잡음 356, 살아남음 41). 검증 테스트를 더한 2회차 결과는 아래 |

변이 대상은 `.claude/skills/sdd-build/changed-ranges.sh main`의 출력 그대로다(이 스펙이 바꾼 줄만 대상).

## 변이 테스트

변이 점수: 91.18% (전체 397, 잡음 362, 살아남음 35)
살아남은 변이 분류: 가 0건, 나 3건, 다 11건, E2E로 확인 21건, 범위 밖 0건

기준 90%를 넘는다.

1회차에서 "가"로 본 변이 6건은 `test/mkt-001-verify.test.ts`에 테스트를 더해 2회차에서 모두 잡았다.
- web/lib/markets.ts:94 `m.status === 'Unregistered'` → `true` (AC7: 저장 상태가 Active여도 In Review 등록 요청이 있으면 Pending이 됨)
- web/lib/markets.ts:95 `m.status === 'Active'` → `true` (AC9: Closed · Unregistered도 만기가 지나면 Matured가 됨)
- web/lib/markets.ts:148 `b.m * 10n ** …` → `/` (AC27: 자릿수가 다른 두 값의 이용률이 틀림, 3.1 / 4.25)
- web/views/markets.ts:86 Pending 행 `''` → 글자, :88 `''` → 글자 (EX20: Pending 행의 `<tr` 시작 태그가 깨짐)
- web/views/markets.ts:99 `'</tr>'` → `''` (행이 닫히지 않음. 같은 형식 검사로 잡힘)

### 나 (스펙이 정하지 않은 동작)

| 위치 | 변이 | 이유 |
|---|---|---|
| web/views/markets.ts:68:141 | 스위치 `aria-label` 값 → 빈 문자열 | 스위치의 접근 이름이 바뀐다. 스펙은 `role`, `aria-checked`, 보이는 글자만 정하고 `aria-label`은 정하지 않는다(개발 노트 "구현에서 정한 사항") |
| web/views/markets.ts:96:25 | `'New Borrow Blocked'`(aria-label 앞부분) → `''` | 같은 이유 |
| web/views/markets.ts:97:25 | `'Exposed'`(aria-label 앞부분) → `''` | 같은 이유 |

### 다 (어떤 입력에서도 결과와 화면이 같음)

| 위치 | 변이 | 이유 |
|---|---|---|
| web/lib/markets.ts:70:34 | `raw === null` → `false` | `mktFilterFromUi`에 들어오는 값은 `ui['mkt']`이고, 이 값은 처음에 없거나(undefined) `setMktFilter`가 넣은 객체뿐이다. null이 들어오는 경로가 없어 실행되지 않는 분기다 |
| web/lib/markets.ts:74:9 | `typeof v === 'string'` → `true` | `ui['mkt']`의 값은 `setMktFilter`가 `MktFilter`(모두 문자열)로만 만든다. 문자열이 아닌 값이 들어오는 경로가 없다 |
| web/lib/markets.ts:178:8 | `q === ''` → `false` | `q`가 빈 문자열이면 `addr.toLowerCase().includes('')`가 늘 true라 결과가 같다 |
| web/lib/markets.ts:178:14 | `''` → `"Stryker was here!"` | `q`는 `toLowerCase()` 결과라 대문자 S가 든 이 문자열과 같을 수 없다. 비교가 늘 false가 되어도 위와 같은 이유로 결과가 같다 |
| web/views/markets.ts:85:15 | `.filter(x => x !== '')` 제거 | class 값에 빈 칸이 더해질 뿐(`"click "`, `" "`) classList와 화면이 같다 |
| web/views/markets.ts:85:86 | `x !== ''` → `true` | 위와 같다 |
| web/views/markets.ts:85:92 | `''` → 글자(filter 비교 값) | 빈 문자열이 걸러지지 않게 될 뿐 위와 같다 |
| web/views/markets.ts:85:35 | Pending 행 class `''` → `"Stryker was here!"` | Pending 행에 `Stryker`, `was`, `here!` class가 붙는다. 이 class를 쓰는 CSS 규칙과 코드가 없어 화면과 동작이 같다 |
| web/views/markets.ts:85:68 | 강조 없는 행 class `''` → `"Stryker was here!"` | 위와 같다. `hl-warn` 판정과 `click` class는 그대로다 |
| web/views/markets.ts:106:13 | Market ID 필드 `kind: 'text'` → `''` | `filters()`(web/views/components.ts:121)는 `kind === 'select'`만 따로 그리고 나머지는 모두 텍스트 입력으로 그린다 |
| web/app.ts:782:16 | `MKT_UI = 'mkt'` → `''` | 필터 값을 넣고 읽는 곳이 모두 이 상수를 쓰므로 `ui`의 키 이름만 바뀌고 동작이 같다. 메뉴 · 화면 이동은 `ui` 전체를 비운다 |

### E2E로 확인 (21건)

모두 web/app.ts 779–797의 화면 등록과 동작 연결이다. 변이 테스트 명령은 단위 테스트(`test/`)만 돌려 이 줄을 실행하지 않는다.

| 위치 | 변이 | 잡는 E2E 테스트 |
|---|---|---|
| 783:56, 784:16 | `setMktFilter` 본문 제거, 패치 결과 `{}` | e2e/mkt-001.test.ts "AC12", "AC45", e2e/mkt-001-verify.test.ts "EX9 … EX19" |
| 786:31, 786:55 | Market ID 동작 제거, `{ q }` → `{}` | e2e/mkt-001.test.ts "AC12", e2e/mkt-001-verify.test.ts "EX16 EX17 EX18 EX26" |
| 787:33, 787:57 | Collateral 동작 | e2e/mkt-001.test.ts "AC45", "AC3 AC4 AC21", e2e/mkt-001-verify.test.ts "EX9 …" |
| 788:32, 788:56 | Status 동작 | 같음 |
| 789:32, 789:56 | Exposed 동작 | e2e/mkt-001.test.ts "AC45", e2e/mkt-001-verify.test.ts "EX9 …"(Exposed = Off 0행) |
| 790:32, 790:56 | New Borrow Blocked 동작 | e2e/mkt-001.test.ts "AC45"(마지막에 On → MKT-0309B 1행) |
| 791:34, 791:51 | 행 이동 동작 제거, `'market'` → `''` | e2e/mkt-001.test.ts "AC37 AC36"(해시 `#/market/MKT-0309B`), "AC42"(3) |
| 792:14, 792:25 | 화면 이름 `'markets'` → `''`, 화면 정의 `{}` | e2e/mkt-001.test.ts "AC1 AC20 EX1" |
| 794:11, 794:30 | `render` 제거, 인자 `{}` | e2e/mkt-001.test.ts "AC1 AC20 EX1" |
| 794:51 | `c.tab ?? …` → `c.tab && …` | e2e/mkt-001.test.ts "AC3 AC4 AC21 AC44(1)"(Gates 탭이 열리지 않음) |
| 795:12, 795:38 | `results` 제거, 인자 `{}` | e2e/mkt-001.test.ts "AC12"(입력 칸을 다시 그리지 않고 결과만 바뀜) |

## E2E 테스트

개발 담당의 e2e/mkt-001.test.ts(16개)에 더해 e2e/mkt-001-verify.test.ts에 다음 흐름을 더했다.
- EX9~EX15, EX19, AC14~AC19: 선택 상자 4개를 실제로 바꿔 예시마다 행과 카드 제목 확인
- EX16, EX17, EX18, EX26, AC11: Market ID 입력 칸에 키보드로 입력해 addr만 대소문자 무시로 찾고 공백을 자르지 않음, `id`로는 찾지 않음 확인
- 6장 HTML 특수 문자: 입력 칸에 `<img … onerror=…>"'&`를 쳐 넣으면 입력 칸에 글자 그대로, 0행, 요소가 생기지 않고 스크립트가 돌지 않음
- EX3, EX7, AC30, AC31, AC34: 브라우저에서 스위치의 role, aria-checked, On/Off 글자, disabled와 Paused · Delayed 배지, 이용률
- EX25, AC40: 같은 마켓 대상 In Review 요청 2건이면 New Borrow Blocked 칸에만 "Pending" 한 번, 요청 번호 없음
- AC47, B13: Pending 행이 있을 때 Tab이 Pending이 아닌 행의 이름 링크만 지나감
- B13, AC2, AC3, AC4: 키보드만으로 [+ Register market]을 누르고(Space, 변화 없음) Tab · Enter로 Gates · Markets 탭 전환
- B10, B11, B12: Pending 행과 잠금 표시가 있는 7행 목록에서 1280px 잘림 없음, 400px 문서 가로 스크롤 없음, 콘솔 오류 없음
- B14: 라이트 · 다크 테마에서 기본 목록, Pending 행과 잠금 표시, 경고 강조 행과 일반 행에 마우스를 올린 상태, No results, Gates 탭 글자의 명도 대비 4.5:1 이상

B10 · B11 · B12의 기본 목록은 FND-001 검증 테스트(e2e/fnd-001-verify.test.ts, `/markets` 포함)도 본다.

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/lib/markets.ts:105–124 (`pausedNow`, `delayCounted`, `mktOracleBadge`) | 24/5 피드 장외 지연 제외 판정이 web/lib/borrow.ts:225–232(`is245`, `delayCounted`)와 web/lib/dashboard.ts:118–123(`oracleIssue`)에 이미 있고, 여기에 세 번째 사본이 생겼다. Q6(주말 · 공휴일 오라클 처리)이 결정되면 세 곳을 함께 고쳐야 한다. 기존 함수를 쓰려면 기존 타입(`BrwData['collat']`, `DashData['collat']`가 `max`, `a1`을 요구)을 고쳐야 하므로 "하"로 둔다 |
| 2 | 하 | web/lib/markets.ts:70, 74 (`mktFilterFromUi`) | `raw === null`과 문자열이 아닌 값을 막는 방어 분기가 실행되지 않는다(변이 70:34, 74:9가 살아남음). 값이 없을 때를 막는 방어 분기다 |
| 3 | 하 | web/lib/markets.ts:172 (`filterMarkets`) | 화면(`marketsResultsHtml`)은 `normalizeMktFilter`로 선택지에 없는 값을 All로 바꾼 뒤 거르지만, export한 `filterMarkets`는 바꾸지 않는다. 예: `filterMarkets(SAMPLE, {q:'', col:'ZZZ', st:'All', ex:'All', bl:'All'})`은 0개인데 같은 필터로 화면은 6행을 그린다. 지금 화면 동작에는 영향이 없다 |

## 테스트 이의 답변

없음 (dev-notes.md에 테스트 이의가 없다)

## 추가하거나 고친 테스트 파일

- test/mkt-001-verify.test.ts (새 파일, 17개)
  - 고정 입력: AC6(120행이어도 한 표, 페이지 나눔 없음), AC27 · 6장(`fmt` 결과 그대로, 1.005), AC27 · EX27 · 6장(부동소수 계산값이 x.4999…인 x.5 경계를 찾아 모두 올림), AC26 · AC8(기준 시각 12:00Z에서 D-0, Active), AC11(공백만 입력하면 0행), AC40(Pending 행 "— Pending"), AC7 · AC9(저장 상태가 Unregistered가 아니면 Pending 아님, Active가 아닌 저장 상태는 만기와 무관), AC27(자릿수가 다른 두 값의 이용률), EX20 · AC38(Pending 행의 `<tr>` 형식), AC1 · AC20
  - 불변식(씨앗 고정, 실패하면 입력 출력): 걸러진 목록 = 스펙 판정 참조 결과(400개), 결과 ⊆ 거르지 않은 목록이고 순서 유지, 필터 하나씩의 교집합 = 동시 적용 결과(AC18), On+Off · 담보별 · 상태별 건수 합 = All 건수(AC14~AC17), 카드 제목 = 행 수(AC19), 같은 입력은 같은 결과, addr 부분 문자열(대소문자 섞음)은 늘 남고 앞 공백을 붙이면 남지 않음(AC11), Collateral 선택지(AC13), 이용률 = 정확한 몫의 절반 올림(3000개, AC27), 행마다 상태 배지 · Positions · 강조 · 스위치 · Pending · 링크 · Maturity가 스펙 판정과 같음(AC10, AC26, AC28, AC33~AC35, AC40, AC41)
- e2e/mkt-001-verify.test.ts (새 파일, 10개, 위 "E2E 테스트" 목록)

## 스펙 질문

개발 노트 "구현에서 정한 사항"에서 옮긴 것
1. [+ Register market]에 id `mkt-register`, 스위치에 id `mblk-<id>` · `mexp-<id>`와 `aria-label` "New Borrow Blocked · <id>", "Exposed · <id>"를 주었다. 스위치 접근 이름은 스펙이 정하지 않는다(변이 web/views/markets.ts:68:141, 96:25, 97:25가 "나"로 살아남음). 접근 이름을 정할 것인가?
2. Pending 행에는 마우스 포인터 모양(`click` class)과 행 hover 배경이 없다. 스펙에 없는 화면 차이다. 이대로 두는가?
3. "Pending" 잠금 글자는 칸 내용 뒤에 공백 하나를 두고 붙인다("— Pending", "Off Pending"). 이대로 두는가?
4. 선택 상자 값이 선택지에 없으면(데이터가 바뀐 경우) All로 본다. 스펙은 이 경우를 정하지 않는다.
5. 1280px에서 표가 영역 안에 들어가도록 표 칸 글자를 12px로 하고 Collateral · Oracle · Borrowed / Supplied 칸은 줄바꿈을 허용했다.
6. 소수 12자리를 넘는 금액도 그대로 정확히 계산한다(5.1에 따라 계약 밖).
7. Pending이 아닌 행에서 링크 밖 행 영역을 Ctrl 등 수정 키와 함께 누르면 행 클릭처럼 이동한다. 스펙은 링크의 수정 키 클릭만 정한다(spec-review-2 부록 A · B의 "미정 (4-1)").

spec-review.md · spec-review-2.md 부록에서 `미정`으로 남은 칸(테스트하지 않음)
8. (4-1) 링크를 Alt와 함께 누를 때, 수정 키 둘 이상을 함께 누를 때, macOS에서 Ctrl과 함께 누를 때, 링크에서 Ctrl · Shift + Enter, 행 영역을 수정 키와 함께 또는 가운데 버튼으로 누를 때의 동작. spec-review.md 부록 B는 "수정 키 여럿 동시: AC49(하나라도 있으면 기본 동작)"로, spec-review-2.md는 "미정"으로 적어 서로 다르다.
9. (4-2) 금액을 최소 단위 정수로 바꿀 때 자릿수를 세는 기준과 지수 표기(예: 1e-7), 2^53을 넘는 값의 변환 방식.
10. (4-3) `borrowed` · `supplied`가 음수이거나 -0일 때의 금액 표시, 이용률 반올림 방향, "-0%" 표시.
11. (5-1) 앞으로 가기 이력이 있을 때 링크 클릭의 `history.length` 판정(AC48).
12. (5-2) 링크에서 Enter를 반복하거나 겹칠 때의 판정. R17은 이동 한 번만 말하고 AC는 없다.
