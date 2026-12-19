판정: PASS
회차: 1
차수: 0

# LST-003 검증 리포트

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 통과(1579개. 개발 담당 1568개 + 검증 추가 `test/lst-003-verify.test.ts` 11개) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 통과(885개. 개발 담당 874개 + 검증 추가 `e2e/lst-003-verify.test.ts` 11개) |
| `npx stryker run --mutate "web/app.ts:50-50,web/app.ts:65-67,web/app.ts:540-543,web/app.ts:1322-1323,web/app.ts:1552-1654,web/lib/collateral.ts,web/views/collateral.ts"` | 실행 완료(31분). 아래 점수 |

변이 테스트 대상은 `changed-ranges.sh main`의 출력 그대로다(이 스펙이 바꾼 줄만). 첫 실행은 백그라운드 30분 제한에 걸려 결과 없이 멈췄고, 검증 테스트를 더한 뒤 다시 돌린 한 번이 결과다(실행 2회).

## 변이 테스트

변이 점수: 65.04% (전체 266, 잡음 173, 살아남음 93)
살아남은 변이 분류: 가 0건, 나 0건, 다 29건, E2E로 확인 64건, 범위 밖 0건

- 기준 90에 못 미친다. 살아남은 93개 중 92개가 `web/app.ts`(DOM 연결 코드)에 있고, stryker는 단위 테스트(`test/*.test.ts`)만 돌려 app.ts 변이는 하나도 잡지 못한다(app.ts 0/92). `web/lib/collateral.ts`는 122/122, `web/views/collateral.ts`는 51/52다. "가"가 0건이라 판정에는 넣지 않는다.
- app.ts의 살아남은 92개는 변이마다 임시 사본(`web/app.mut.ts`, 확인 뒤 지움)으로 묶어 `e2e/lst-003.test.ts`와 `e2e/lst-003-verify.test.ts`를 돌려 하나씩 확인했다. 그 결과로 아래처럼 나눴다.

### E2E로 확인 (64건)

| 위치 | 변이 | 잡는 E2E 테스트 |
|---|---|---|
| app.ts 540:7 | 조건 전체 `false`, `t.id !== CA_IDS.type`, 블록 `{}`(540:57) | e2e/lst-003.test.ts "AC33 AC46 AC47 EX34", e2e/lst-003-verify.test.ts "B13 AC33" |
| app.ts 540:7 | 조건 전체 `true` | e2e/lst-003.test.ts "AC36 EX30", "AC35 EX29"(역할 선택 상자 change가 Issuer 처리로 빠져 모달이 닫히지 않음) |
| app.ts 540:7 | 왼쪽 `t.id === CA_IDS.type` → `true`, `&&` → `\|\|` | e2e/mkt-006.test.ts "AC5 AC26 AC29 EX1", "AC7 AC8 AC46 EX3 EX23" 등 4개(다른 모달의 선택 상자 change가 이 분기에서 먹혀 Register gate 유형 전환이 멈춤). LST-003 E2E로는 잡히지 않아 따로 돌려 확인했다 |
| app.ts 540:41 | `'#modal-root'` → `""` | e2e/lst-003.test.ts "AC6 AC11 AC41 EX1 EX2" 외 9개(closest('')가 예외) |
| app.ts 1322:39, 1323:36 | 등록 동작을 `() => undefined` | 두 파일의 모든 모달 테스트(모달이 열리지 않아 시간 초과) |
| app.ts 1558:28, 1559:10(`false`, `modal === null`), 1559:28(`=== null`), 1559:51(``` `` ```) | caOpen이 늘 거짓 또는 예외 | e2e/lst-003.test.ts "AC6 AC11 AC41 EX1 EX2", e2e/lst-003-verify.test.ts "B13 AC1 AC6 AC11 AC41 EX1" |
| app.ts 1562:42, 1563:7(`true`, `crm \|\| ...`), 1563:15(`true`, `modal`, 부정 제거), 1563:49(``` `` ```) | crmOpen이 늘 null 또는 예외 | e2e/lst-003.test.ts "AC16 AC17 AC27 AC41 EX10 EX11 EX35", e2e/lst-003-verify.test.ts "B13 AC13 AC17 AC41 EX11 EX35" |
| app.ts 1567:38, 1569:10(`false` 2건, `(input\|\|select) && textarea`, `input && select`) | caValue가 빈 값 또는 undefined | e2e/lst-003.test.ts "AC6 AC11 AC41 EX1 EX2", "AC45 EX37" |
| app.ts 1576:41, 1578:7(`true`, `false`, `input \|\| badInput`), 1578:68(`'NaN'` → `""`) | 숫자 칸 읽기 | e2e/lst-003.test.ts "AC29 EX21 EX22"(키보드로 친 1e309가 범위 토스트가 아님), "AC6 AC11 AC41 EX1 EX2" |
| app.ts 1582:27, 1583:10 | caForm이 undefined · `{}` | e2e/lst-003.test.ts "AC6 AC11 AC41 EX1 EX2" |
| app.ts 1594:30, 1607:63 | 모달 여는 함수 본문 `{}` | 두 파일의 모든 모달 테스트(시간 초과) |
| app.ts 1597:41, 1597:83, 1613:33, 1613:75, 1615:43, 1618:21 | 선택자 · 속성 이름 · 클래스 이름을 `""` | e2e/lst-003.test.ts "AC1 AC2 AC3 AC32 EX19"(✕ id), "AC13 AC14 AC15 EX7", "AC39 AC44 AC20" |
| app.ts 1601:39, 1603:7(`true`), 1603:20(`box`), 1603:7(`caOpen()`) | Issuer 칸을 다시 그리지 않음 | e2e/lst-003.test.ts "AC33 AC46 AC47 EX34" |
| app.ts 1609:9 | `crm = {}` | e2e/lst-003.test.ts "AC16 AC17 AC27 AC41 EX10 EX11 EX35"(summary "Remove undefined · ...") |
| app.ts 1616:10, 1616:7(`false`) | 제목 `title` · 말줄임을 달지 않음 | e2e/lst-003.test.ts "AC39 AC44 AC20" |
| app.ts 1622:58, 1623:7(`true`, `caOpen()`), 1625:7(`true`, `false`, `!==`), 1625:18, 1625:29 | Add 제출 분기 | e2e/lst-003.test.ts "AC4 AC28 AC29 AC30 EX3 EX17 EX20 EX23", "AC6 AC11 AC41 EX1 EX2" |
| app.ts 1638:57, 1640:7(`true`, `c`), 1642:7(`true`, `false`, `!==`), 1642:18, 1642:29 | Remove 제출 분기 | e2e/lst-003.test.ts "AC16 AC17 AC27 AC41 EX10 EX11 EX35", "AC45 EX37" |

### 다 (29건)

모두 "이 코드에 닿는 모든 경로에서 조건 값이 이미 정해져 있어 결과와 화면이 같다"는 이유다. 각 변이를 임시 사본에 넣어 LST-003 E2E 33개가 모두 통과하는 것도 확인했다.

| 위치 | 변이 | 어떤 입력에서도 결과가 같은 이유 |
|---|---|---|
| views/collateral.ts 71:54 | `addBody`의 `issuerFieldHtml('', '')` 첫 인자를 "Stryker was here!" | 첫 인자는 Issuer type이다. `issuerDisabled` · `issuerRequired`는 "DAP-issued" · "External"일 때만 참이라 그 밖의 모든 글자는 빈 문자열과 같은 HTML을 낸다 |
| app.ts 1559:10 | `caOpen` 전체를 `true` | caOpen은 `ca-submit` 동작과 `ct` change에서만 불린다. `ca-submit` 버튼과 `ct`는 Add 모달 안에만 있고, 제출하면 `closeModalInternal`이 `#modal-root`를 같은 동기 흐름에서 비워 떨어진 요소의 click은 문서 위임 처리기에 닿지 않는다. 그래서 불릴 때는 늘 참이다 |
| app.ts 1559:10 | 왼쪽 `modal !== null` → `true` | 위와 같다(불릴 때 modal은 늘 열려 있다) |
| app.ts 1559:10 | `&&` → `\|\|` | 위와 같다(두 항이 불릴 때 늘 참) |
| app.ts 1559:28 | 오른쪽 `querySelector(...) !== null` → `true` | 위와 같다 |
| app.ts 1563:7 | crmOpen 재설정 조건 `false` | crmOpen은 `cr-submit` 동작에서만 불리고 그 버튼은 Remove 모달이 열려 있을 때만 있다. 그때 재설정 조건은 늘 거짓이다. `crm`은 Remove를 열 때마다 새로 정해진다 |
| app.ts 1563:15 | `!modal \|\| !qs` → `!modal && !qs` | 위와 같다(불릴 때 두 항 모두 거짓) |
| app.ts 1569:10 | caValue 조건 `true` | caValue가 읽는 id(`ca` `ct` `ci` `co` `cm` `c1` `c2` `cr`)는 읽을 때 늘 그 모달에 input · select · textarea로 있다 |
| app.ts 1569:122 | 대체값 `''` → "Stryker was here!" | 위 이유로 대체값 분기는 실행되지 않는다 |
| app.ts 1597:3 (2건) | `?.` 제거 | `openModal` 직후라 `modalEl()`과 머리의 ✕ 버튼이 늘 있다 |
| app.ts 1603:7 | `if (!caOpen() \|\| !box)` → `false` | onCaType은 Add 모달의 `ct` change에서만 불리고 그때 caOpen은 참, `#ca-issuer`는 늘 있다 |
| app.ts 1603:7 | `\|\|` → `&&` | 위와 같다 |
| app.ts 1613:3 (2건), 1615:13 | `?.` 제거 | `openModal` 직후라 모달, ✕, `#modal-title`이 늘 있다 |
| app.ts 1616:7 | `if (h)` → `true` | 위와 같다(`#modal-title`은 늘 있다) |
| app.ts 1623:7 | `if (!caOpen())` → `false` | 1559와 같은 이유로 caOpen은 불릴 때 늘 참 |
| app.ts 1631:7 (2건), 1631:62 | Add 제출 버튼 `disabled = true`를 늘 함 · 안 함 · `false` | 바로 다음 줄 `closeModalInternal`이 `#modal-root`를 같은 동기 흐름에서 비워 버튼이 문서에서 사라진다. 두 번째 click은 떨어진 버튼에서 일어나 위임 처리기에 닿지 않는다(e2e/lst-003-verify.test.ts "6장 연달아 누름" 통과로 확인) |
| app.ts 1646:7 (2건), 1646:62 | Remove 제출 버튼 같은 변이 | 위와 같다(e2e/lst-003.test.ts "6장 연달아 누름" 통과) |
| app.ts 1632:22 | `closeModalInternal(false)` → `true` | 연 버튼은 [+ Add collateral] 자신이라 복귀 포커스와 다음 줄의 명시 포커스가 같은 요소다 |
| app.ts 1648:22 | `closeModalInternal(false)` → `true` | 포커스가 잠깐 [Remove]로 갔다가 `render()` 뒤 다음 줄이 [+ Add collateral]로 옮겨, 끝 상태(포커스, 화면)가 같다 |
| app.ts 1635:3, 1652:3 | `?.` 제거 | `render()` 뒤 Lending Settings 화면에 `lst-add-collateral`이 늘 있다(모달은 이 화면에서만 열린다) |
| app.ts 1640:7 | `if (!c)` → `false` | 1563과 같은 이유로 crmOpen은 불릴 때 늘 값이 있다 |

## E2E 테스트

추가한 흐름(e2e/lst-003-verify.test.ts, 11개)
- B13 · AC1 · AC6 · AC11 · AC41 · EX1: 키보드만으로 [+ Add collateral] 열기 → 칸 순서대로 Tab · 입력 → 화살표로 Issuer type 선택 → Cancel 다음 Submit에서 Enter → 요청 생성, 포커스 복귀
- B13 · AC33: 키보드로 DAP-issued를 고르면 비활성 Issuer 칸을 Tab이 건너뜀
- B13 · AC13 · AC17 · AC41 · EX11 · EX35: 키보드만으로 BUIDL [Remove] → Reason → Submit
- AC14 · EX8 · EX9: BUIDL · tAAPL 배너 "1 market(s)", 마켓 이름 없음
- AC21 · AC26 · EX13: Add 제출 → co로 승인 화면에서 확인 항목 체크 · Approve → Lending Settings 마지막 행 · Change history
- AC22 · AC25 · EX14: BUIDL 제거 제출 → co 승인 → BUIDL 행 Removed · [Remove] 없음, MKT-0309B 막힘
- AC27 · AC48 · AC49 · EX25 · EX38 · EX39: 같은 이름 ACRED 추가 · 승인, 넷째 행 제거 · 승인, 다시 제거 · 승인 시 토스트 "Changed by another action. Try again."와 데이터 그대로
- 6장 연달아 누름: Add collateral 제출 두 번 → 요청 1건
- AC38 · AC45: 500자가 찬 Reason에서 Enter → 글자 수 그대로, 제출 안 됨
- B14 · AC33 · AC14: 라이트 · 다크에서 두 모달 제목 · 라벨 · 필수 표시 · "DAP-issued" 글자 · 배너 · 버튼 대비 4.5:1 이상

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/app.ts 1558~1565, 1603, 1616, 1623, 1640 | `caOpen` · `crmOpen` 검사와 `if (!box)` · `if (h)`의 거짓 쪽 분기는 닿는 경로가 없다(변이 "다" 목록 참고). 값이 없을 때를 막는 방어 분기다 |
| 2 | 하 | web/app.ts 1631, 1646 | 제출 버튼에 `disabled = true`를 두지만 바로 다음 줄에서 모달 DOM을 비워 효과가 없다. 연달아 누름은 모달을 지우는 것만으로 막힌다. 다른 요청 모달(LPS-001 · LPS-002)과 같은 모양이라 패턴 차이는 아니다 |

## 테스트 이의 답변

없음

## 추가하거나 고친 테스트 파일

- test/lst-003-verify.test.ts (새 파일, 11개)
  - `checkAdd` 불변식: 고정 씨앗 임의 입력 3000개에서 판정(필수 → 범위 → 순서), `target` · `summary` · `payload`, 거절이면 요청 · 감사 기록 · 번호 · 담보 · 마켓이 그대로, 통과면 각각 1씩 늘어남. 실패하면 입력을 메시지로 낸다
  - Reason 불변식: 임의 Reason 3000개에서 공백뿐 판정(JS `trim()`)과 summary 규칙(줄바꿈 → 공백 하나 → 앞뒤 trim)
  - 경계값 고정 입력(0.0001, 99.99, -1e309, "NaN", 필수 + 범위 + 순서 겹침), AC7 번호 1 · 999 · 9999 · 123456, `at` 형식
  - AC22 · AC23: ACRED 승인 때 바뀐 마켓은 Active 4개의 `blocked`뿐, Unregistered MKT-0909 · MKT-0612 · 다른 담보 마켓 · 포지션 그대로. 승인 전 마켓 상태가 바뀌면 반영 때 다시 고름
  - AC26 제거 승인 이력 행, AC48 같은 이름 원소의 제거 요청 반려 뒤 표시, AC49 같은 이름 셋 중 첫 원소만 Removed, AC27 Removed 행의 Removal pending
- e2e/lst-003-verify.test.ts (새 파일, 11개, 위 E2E 목록)

## 스펙 질문

| 번호 | 내용 |
|---|---|
| 1 | (spec-review.md 4-1, 부록 A-1 · B-1 "미정") 다른 Issuer type을 고른 뒤 "Select…"를 다시 고를 수 있는지. 구현은 다시 고를 수 있고, External → Select…에서는 Issuer 글자를 그대로 두며(External로 돌아오면 글자가 남아 있음), DAP-issued → Select…에서는 이미 지운 빈 칸이 활성으로 돌아온다. 테스트하지 않았다 |
| 2 | (spec-review.md 4-3, 부록 A-5 · B-4 "미정") Reason에서 IME 조합 확정 Enter가 줄바꿈을 넣는지. 구현은 브라우저 기본 동작에 맡긴다. 테스트하지 않았다 |
| 3 | (dev-notes "구현에서 정한 사항") Remove 모달이 열린 사이 그 담보 상태가 바뀌어도 제출을 막지 않고 AC17대로 요청을 만든다. 이 화면에서는 역할 · 주소 변경 · 새로 고침이 모달을 닫아 실제로는 생기지 않는다 |
| 4 | (dev-notes "구현에서 정한 사항") 첫 제출에서 버튼을 `disabled`로 두고 바로 모달을 닫는다(품질 지적 2) |
| 5 | (dev-notes "구현에서 정한 사항") 입력 검사 토스트 때 포커스는 누른 Submit for approval에 남는다 |
| 6 | (dev-notes "구현에서 정한 사항") Issuer 칸 옆 "DAP-issued"는 공통 비활성 사유 글자 스타일(`.why`)로 보인다. 라이트 · 다크 대비 4.5:1 이상은 확인했다 |
