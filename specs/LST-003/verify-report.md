판정: PASS
회차: 1
차수: 1

# LST-003 검증 리포트 (보강 차수 1)

이전 차수(차수 0) 검증 1회차: PASS, 결함 0건, 품질 지적 하 2건. 이번 차수의 스펙 변경은 Q20~Q24 답변(모두 "현재 구현대로")으로 더해진 R11 · R12 문구, AC50~AC54, EX40 · EX41, 6장 행 3개와 Enter 키 행이다. `git diff --stat 265ed33 HEAD -- . ':(exclude)specs'`(265ed33 = 이전 차수 리포트 커밋)로 확인한 결과 그 뒤 바뀐 파일은 `test/lst-003-change.test.ts`, `e2e/lst-003-change.test.ts` 두 개뿐이고 제품 코드는 바뀌지 않았다(개발 담당 보고와 같다).

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 통과(1587개. 개발 담당 1573개(변경분 `test/lst-003-change.test.ts` 5개 포함) + 검증 이전 차수 11개 + 이번 `test/lst-003-verify-2.test.ts` 3개) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 통과(896개. 개발 담당 변경분 `e2e/lst-003-change.test.ts` 7개, 이번 `e2e/lst-003-verify-2.test.ts` 4개 포함). 그 뒤 `e2e/lst-003-verify-2.test.ts`의 타입 표기만 고쳐 그 파일을 다시 돌려 4개 통과 |
| `npx stryker run --mutate "web/app.ts:540-540,web/app.ts:1322-1322,web/app.ts:1323-1323,web/app.ts:1558-1558,web/app.ts:1559-1559,web/app.ts:1562-1562,web/app.ts:1563-1563,web/app.ts:1567-1567,web/app.ts:1569-1569,web/app.ts:1576-1576,web/app.ts:1578-1578,web/app.ts:1582-1582,web/app.ts:1583-1583,web/app.ts:1594-1594,web/app.ts:1597-1597,web/app.ts:1601-1601,web/app.ts:1603-1603,web/app.ts:1607-1607,web/app.ts:1609-1609,web/app.ts:1613-1613,web/app.ts:1615-1615,web/app.ts:1616-1616,web/app.ts:1618-1618,web/app.ts:1622-1622,web/app.ts:1623-1623,web/app.ts:1625-1625,web/app.ts:1631-1631,web/app.ts:1632-1632,web/app.ts:1635-1635,web/app.ts:1638-1638,web/app.ts:1640-1640,web/app.ts:1642-1642,web/app.ts:1646-1646,web/app.ts:1648-1648,web/app.ts:1652-1652,web/views/collateral.ts:71-71"` | 2회 실행. 아래 설명 |

## 변이 테스트

보강 차수 1의 1회차이고 이전 차수 리포트 커밋(265ed33) 뒤 제품 코드가 바뀌지 않았으므로 전체를 다시 돌리지 않았다. 이전 차수의 살아남은 변이 93개가 있는 줄(위 대상 목록)만 돌려 새 테스트가 잡는지 확인했다.

- 1번째 실행: 전체 E2E(`npm run e2e`)와 동시에 돌려 CPU가 모자라 48개가 시간 초과(20초)로 나왔다. 이전 차수에서 "다"로 둔 변이(예: app.ts 1559:28 `true`, 1603:7 `false`)까지 시간 초과로 나와 잡힌 것이 아니라고 보고 결과로 쓰지 않았다.
- 2번째 실행(다른 작업 없이, `test/lst-003-verify-2.test.ts` 포함): 대상 80개 중 잡음 2, 살아남음 78. 잡힌 2개는 views/collateral.ts 71줄의 이전부터 잡히던 변이(71:5 템플릿 `""`, 71:58 두 번째 인자)다. app.ts 77개는 모두 살아남았고, views/collateral.ts 71:54(이전 "다")도 살아남았다. 이전에 살아남은 변이 중 새로 잡힌 것은 0개다.
- 줄 범위로 자르면 여러 줄에 걸친 변이(함수 본문 `{}` 등 app.ts 15개)는 대상에 들지 않는다. 이번 차수에 더해진 단위 테스트(`test/lst-003-change.test.ts`, `test/lst-003-verify-2.test.ts`)는 `web/app.ts`를 import하지도 읽지도 않으므로 그 15개도 잡을 수 없다. 이전 분류를 그대로 둔다.
- 새로 잡힌 변이가 0개라 점수는 이전 차수의 전체 실행 결과와 같다.

변이 점수: 65.04% (전체 266, 잡음 173, 살아남음 93)
살아남은 변이 분류: 가 0건, 나 0건, 다 29건, E2E로 확인 64건, 범위 밖 0건

- 기준 90에 못 미친다. 살아남은 93개 중 92개가 `web/app.ts`(DOM 연결 코드)에 있고 stryker는 단위 테스트만 돌린다. "가"가 0건이라 판정에는 넣지 않는다.
- 아래 목록은 이전 차수의 분류를 그대로 옮긴 것이다(제품 코드가 바뀌지 않아 위치와 이유가 같다).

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

이번 차수에 추가한 흐름(e2e/lst-003-verify-2.test.ts, 4개)
- AC50 · EX40: 키보드 화살표로 Issuer type을 "Select…"까지 다시 고를 수 있음. External에서 특수 문자 · 앞뒤 공백이 든 Issuer 글자를 넣고 "Select…"로 바꾸면 글자가 그대로 · 활성 · 필수 표시와 "DAP-issued" 없음, Tab이 Issuer 칸으로 감, External로 되돌리면 글자 그대로 · 필수 표시 있음
- AC50 · AC33: External(글자) → Select… → DAP-issued → Select… → External에서 DAP-issued를 거친 뒤에는 빈 칸 · 활성
- AC53 · EX41: 키보드 Enter로 Submit for approval을 눌러 순서(EX3) · 범위(키보드로 친 1e309, EX21) · 필수 칸(Oracle 공백뿐, EX17) 검사와 Remove의 공백 · 줄바꿈뿐 Reason에 걸릴 때 포커스가 누른 버튼에 남고 모달 · 입력값 유지
- AC51: Chrome DevTools 프로토콜(`Input.imeSetComposition`)로 실제 글자 조합을 만들고 조합 중 Enter(keyCode 229)로 확정. Reason에 닿은 Enter keydown은 `isComposing` 참이고 막히지 않았으며, 모달 · 포커스 유지, 요청 · 감사 기록 · 번호 그대로, 확정 글자 "사유"가 칸에 들어가 제출하면 summary "Remove BUIDL · 사유"

이전 차수에 추가한 흐름(e2e/lst-003-verify.test.ts, 11개)은 새 스펙과 어긋나지 않아 그대로 쓴다.

## 결함 목록

없음

## 품질 지적

이전 차수 지적을 그대로 둔다(제품 코드 변경 없음).

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/app.ts 1558~1565, 1603, 1616, 1623, 1640 | `caOpen` · `crmOpen` 검사와 `if (!box)` · `if (h)`의 거짓 쪽 분기는 닿는 경로가 없다(변이 "다" 목록 참고). 값이 없을 때를 막는 방어 분기다 |
| 2 | 하 | web/app.ts 1631, 1646 | 제출 버튼에 `disabled = true`를 두지만 바로 다음 줄에서 모달 DOM을 비워 효과가 없다. 연달아 누름은 모달을 지우는 것만으로 막힌다. 다른 요청 모달(LPS-001 · LPS-002)과 같은 모양이라 패턴 차이는 아니다 |

## 테스트 이의 답변

없음

## 추가하거나 고친 테스트 파일

- test/lst-003-verify-2.test.ts (새 파일, 3개)
  - AC50 · AC33 · AC47 · AC54 불변식: 고정 씨앗(20261220) 임의 Issuer 글자 2000개(특수 문자, 전각 공백, 한글 포함) × Issuer type 3개에서 `issuerFieldHtml`의 칸 글자 · `disabled` · 필수 표시 · `.why` "DAP-issued"가 스펙 규칙과 같고 같은 입력은 같은 결과. 실패하면 입력을 메시지로 낸다
  - AC50 · EX40: External → Select… → External 연쇄로 글자가 이어지고, Select… 제출은 필수 칸 토스트 · 상태 그대로, External 제출은 EX1 요청
  - AC50: DAP-issued를 거친 뒤 Select… → External이면 빈 Issuer라 필수 칸 토스트
- e2e/lst-003-verify-2.test.ts (새 파일, 4개, 위 E2E 목록)
- 이전 차수 파일(test/lst-003-verify.test.ts, e2e/lst-003-verify.test.ts)은 새 스펙과 어긋나거나 느슨한 곳이 없어 고치지 않았다

## 스펙 질문

이전 리포트 스펙 질문의 처리
- 1(Select… 다시 고름): Q20 답변(AC50, EX40)으로 정해져 옮기지 않는다. 테스트를 더했다
- 2(Reason IME 확정 Enter): Q21 답변(AC51)으로 정해져 옮기지 않는다. 테스트를 더했다
- 3(Remove 모달이 열린 사이 담보 상태 변경): Q22 답변(AC52)으로 정해져 옮기지 않는다
- 5(검사 토스트 때 포커스): Q23 답변(AC53, EX41)으로 정해져 옮기지 않는다. 테스트를 더했다
- 6(".why" 스타일): Q24 답변(AC54)으로 정해져 옮기지 않는다

| 번호 | 내용 |
|---|---|
| 1 | (이전 리포트 스펙 질문 4, dev-notes "구현에서 정한 사항") 첫 제출에서 버튼을 `disabled`로 두고 바로 모달을 닫는다(품질 지적 2). 6장 "연달아 누름"의 결과(요청 1건)는 스펙대로이고, 버튼 `disabled` 자체는 스펙이 정하지 않았다 |
