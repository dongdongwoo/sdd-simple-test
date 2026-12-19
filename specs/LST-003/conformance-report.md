판정: PASS
회차: 1
차수: 1

# LST-003 정합 체크 리포트

대조 범위: `git diff main...HEAD -- . ':(exclude)specs'` (13개 파일: web/app.ts, web/lib/collateral.ts, web/views/collateral.ts, web/styles.css, test/lst-003.test.ts, test/lst-003-verify.test.ts, test/lst-003-change.test.ts, test/lst-003-verify-2.test.ts, e2e/lst-003.test.ts, e2e/lst-003-verify.test.ts, e2e/lst-003-change.test.ts, e2e/lst-003-verify-2.test.ts, e2e/lst-001.test.ts)

보강 차수 1: 스펙 변경(Q20~Q24 답변, R11 · R12 문구, AC50~AC54, EX40 · EX41, 6장 행 3개와 Enter 키 행)은 모두 "현재 구현대로"였다. 이전 차수 정합 체크 커밋(b48acc3) 뒤 제품 코드(web/)는 바뀌지 않았고(`git log main..HEAD -- web/`의 마지막 커밋이 63d3400), 테스트 파일 4개만 더해졌다. 새 스펙 전체를 기준으로 다시 대조했다. 제품 코드가 같아 AC1~AC49 판정의 구현 위치와 근거는 이전과 같고, 새 항목은 코드와 새 테스트를 직접 읽어 판정했다.

직접 실행: `npm test` 1587/1587 통과, `npm run typecheck` 통과, `npm run e2e` 896/896 통과.

표기: lib = web/lib/collateral.ts, view = web/views/collateral.ts, app = web/app.ts, U = test/lst-003.test.ts, UV = test/lst-003-verify.test.ts, UC = test/lst-003-change.test.ts, UV2 = test/lst-003-verify-2.test.ts, E = e2e/lst-003.test.ts, EV = e2e/lst-003-verify.test.ts, EC = e2e/lst-003-change.test.ts, EV2 = e2e/lst-003-verify-2.test.ts

## 대조표

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | app `onAddCollat`(openModal + ✕ id), view `addBody` `foot` | U "AC1 AC2 AC3 AC32", E "AC1 AC2 AC3 AC32 EX19" | 제목 "Add collateral", ✕, Cancel, Submit for approval을 브라우저에서 확인 |
| AC2 | 충족 | view `addBody` · `issuerFieldHtml` | U "AC1 AC2 AC3 AC32" | id 순서 ca, ct, ci, co, cm, c1, c2와 형식(text/select/number), 라벨 필수 표시(Issuer만 없음)를 정확히 비교 |
| AC3 | 충족 | view `typeSelect` | U "AC1…", E "AC1…" | 선택지 ["", Select…(selected)], DAP-issued, External 비교 |
| AC4 | 충족 | lib `checkAdd` 순서 검사 | U "AC4 EX3 EX4", E "AC4 AC28 AC29 AC30…", UV 불변식 | 같은 값 포함 순서 토스트, 상태 스냅샷 불변, 모달 · 입력값 유지 |
| AC5 | 충족 | lib `checkAdd` `raw.map(Number)` | U "AC5 EX5" | 9/10/45 통과 |
| AC6 | 충족 | lib `submitAdd` → lib/requests `newReq` | U "AC6…EX1 EX2"(요청 전체 deepEqual), UV "AC6 AC17"(at 형식) | type, target, by, at, status, 맨 앞 추가 |
| AC7 | 충족 | lib/requests `newReq`(공통) | U "AC7", UV "AC7" | 0007, 0013, 9999, 10000, 123456, seq+1 |
| AC8 | 충족 | lib `checkAdd` summary | U EX1 · EX6 · AC29(35.5) | 숫자 그대로 표기 |
| AC9 | 충족 | lib `checkAdd` payload | U EX1(feed 없음), EX6(issuer ""), UV 불변식(키 목록) | |
| AC10 | 충족 | lib/requests `newReq` → `addAudit` | U EX1(who/role/action/target/reason), U EX11, U AC35 | |
| AC11 | 충족 | app `CA_ACTIONS.addSubmit` · `rmSubmit` 처리기 | E "AC6 AC11 AC41", E "AC16 AC17 AC27 AC41" | 토스트 문구와 모달 닫힘 |
| AC12 | 충족 | view `foot`(data-modal="cancel"), 공통 ✕ | E "AC12 AC32 AC41 EX32" | Cancel · ✕ · Esc 뒤 counts 불변 |
| AC13 | 충족 | app `onRemoveCollat`, lib `removeTitle` | U "AC13 AC14 AC15", E "AC13 AC14 AC15 EX7" | |
| AC14 | 충족 | lib `affectedCount`(=settings `activeLltvs`, col 일치 · status Active), `removeBanner` | U "AC14: n은…", E EX7(4), EV "AC14 EX8 EX9"(1, 마켓 이름 없음) | blocked · exposed 무관, Unregistered 제외 확인 |
| AC15 | 충족 | view `removeBody` | U "AC13 AC14 AC15", E EX7 | textarea id cr, 필수 표시, 입력 칸 하나 |
| AC16 | 충족 | lib `isBlankReason`, `submitRemove` | U "AC16 EX10 EX28"(U+3000, \n 포함), UV 불변식, E EX10 | |
| AC17 | 충족 | lib `submitRemove` | U "AC10 AC11 AC17 AC18 EX11"(요청 전체 deepEqual), E EX11 | |
| AC18 | 충족 | lib `removeSummary` | U "AC18 EX12…", UV 불변식, E "AC45 EX37" | 줄바꿈→공백 하나, 앞뒤 trim, 가운데 공백 유지 |
| AC19 | 충족 | view `foot`, 공통 ✕ · Esc | E "AC19 AC40 AC41" | |
| AC20 | 충족 | 공통 `modalFrame` esc(title), view `esc(removeBanner)`, `issuerFieldHtml` esc(value), app `h.title` 속성 대입 | U "AC20", E "AC39 AC44 AC20" | 제목 · 배너 · Issuer 칸 값과 title 속성이 글자 그대로 |
| AC21 | 충족 | APR-002 `applyRequest`(이 스펙은 payload 형식만 제공) | U "AC21 AC26 EX13", EV "AC21 AC26 EX13" | collat[3] deepEqual(feed 없음), 표 마지막 행 |
| AC22 | 충족 | payload `{a}`(lib `submitRemove`), 반영은 APR-002 | U "AC22…", UV "AC22 AC23 EX7", UV "AC22 AC14"(반영 시점 재선택) | |
| AC23 | 충족 | 위와 같다 | U "AC22 AC23 AC25 AC26 EX14", UV "AC22 AC23 EX7" | positions JSON 동일 |
| AC24 | 충족 | APR-002 `rejectRequest` | U "AC24", UV "AC48 AC24" | |
| AC25 | 충족 | APR-002 반영, LST-001 표 | U EX14, EV "AC22 AC25 EX14" | |
| AC26 | 충족 | APR-002 `approveRequest` | U EX13, UV "AC26 EX14"(at 형식, from), EV EX13 | |
| AC27 | 충족 | LST-001 `removalPending` · `collatRow`(변경 없음) | U "AC27 AC34…", UV "AC27"(Removed 행), E EX35 | |
| AC28 | 충족 | lib `checkAdd` 필수 칸 | U "AC28…"(11개 경우, DAP-issued 빈 Issuer 통과), E | |
| AC29 | 충족 | lib `inRange`, app `caNumValue`(badInput → "NaN") | U "AC29…", UV 경계값, E "AC29 EX21 EX22"(브라우저에서 1e309 입력) | |
| AC30 | 충족 | lib `checkAdd` 순서 | U "AC30", UV 경계값, E | |
| AC31 | 충족 | lib `checkAdd` trim | U "AC31 EX16", UV 불변식 | |
| AC32 | 충족 | view `addBody`(열 때마다 새로 그림) | E "AC1…EX19", E "AC12 AC32 AC41 EX32" | 닫았다 다시 열어도 빈 칸, ct "", ci 활성 |
| AC33 | 충족 | app `onCaType` → view `issuerFieldHtml`, lib `checkAdd` | U "AC33 AC46 AC47", E "AC33 AC46 AC47 EX34", E EX6 | |
| AC34 | 충족 | LST-001 표(변경 없음) | U "AC27 AC34 EX15 EX26", E "AC35 EX29"(lst-remove-1 비활성 아님) | |
| AC35 | 충족 | 역할 검사 없음 | U "AC35 EX29", E "AC35 EX29" | |
| AC36 | 충족 | FND-001 역할 변경 처리 | E "AC36 EX30" | Add · Remove 모두 닫힘, counts 불변 |
| AC37 | 충족 | lib `checkAdd`(이름 중복 검사 없음) | U "AC37 EX25" | |
| AC38 | 충족 | view `textInput` · `issuerFieldHtml` · `removeBody` maxlength | U "AC38", E "AC38", EV "AC38 AC45" | |
| AC39 | 충족 | app `onRemoveCollat`(title, clip-1), styles `.clip-1` | E "AC39 AC44 AC20" | nowrap, ellipsis, title 전체 값(특수 문자 포함) |
| AC40 | 충족 | FND-001 `onKeydown` Escape, 바깥 누름 처리 없음 | E "AC12…", E "AC19 AC40 AC41" | |
| AC41 | 충족 | FND-001 포커스 처리, app 제출 뒤 `LST_IDS.addCollat` focus | E "AC1…"(ca), E EX7(cr), E "AC41: Tab", E "AC12…", E "AC19…", E EX35 | |
| AC42 | 충족 | FND-001 `onKeydown`(input에서 Enter preventDefault) | E "AC42"(7칸 + isComposing) | |
| AC43 | 충족 | 메모리 상태(FND-001) | E "AC43 EX31" | |
| AC44 | 충족 | styles `.cr-banner` | E "AC39 AC44 AC20"(1280 · 400), E "AC44 EX36" | |
| AC45 | 충족 | textarea Enter를 막지 않음 | E "AC45 EX37", EV "AC38 AC45" | |
| AC46 | 충족 | view `issuerFieldHtml`(DAP면 value 비움) | E "AC33 AC46 AC47 EX34" | |
| AC47 | 충족 | lib `issuerRequired` | U "AC33 AC46 AC47", E EX34 | External만 필수 표시, Select…에서 없음 |
| AC48 | 충족 | LST-001(변경 없음) | U "AC48 AC49…", UV "AC48 AC24", EV EX38 | |
| AC49 | 충족 | APR-002 `targetStale` · `applyRequest`(변경 없음) | U "AC48 AC49…", UV "AC49 R14", EV EX38 · EX39 | |
| AC50 | 충족 | app `onCaType`(지금 칸의 글자 `caValue(ci)`로 `issuerFieldHtml`을 다시 그림), view `issuerFieldHtml`(DAP-issued일 때만 value를 비우고 disabled · `.why`, 필수 표시는 External만) | UC "AC50", UC "AC50 EX40", UV2 3개, EC "AC50 EX40", EC "AC50: DAP-issued → Select…", EV2 "AC50 EX40", EV2 "AC50 AC33" | 브라우저에서 External → Select…(값 "") 때 글자 유지 · 활성 · 필수 표시와 "DAP-issued" 없음, External로 되돌리면 글자 그대로, DAP-issued → Select…는 빈 칸 · 활성을 확인. 키보드 화살표로 Select…를 고를 수 있음(EV2) |
| AC51 | 충족 | app은 Reason keydown을 다루지 않고, FND-001 공통 keydown은 textarea Enter를 막지 않음 | EC "AC51"(isComposing Enter의 defaultPrevented 거짓), EV2 "AC51"(CDP 실제 IME 조합 확정 Enter) | Enter keydown이 막히지 않고, 모달 · 포커스 유지, 요청 목록 · 감사 기록 · seq 그대로, 확정 글자가 칸에 들어감 |
| AC52 | 충족 | lib `submitRemove`(담보 상태 · 기존 요청을 보지 않음), app `rmSubmit`(crm 이름만 확인) | UC "AC52" 2개(Removed 담보, 이미 검토 중인 collat_remove; 승인 시 stale · collat · markets 그대로 · In Review 유지), EC "AC52" | 모달이 열린 사이 상태를 바꾸고 제출해 요청(type · target · summary · payload)이 만들어짐을 브라우저에서 확인 |
| AC53 | 충족 | app `addSubmit` · `rmSubmit`의 invalid 분기가 toast만 하고 포커스를 옮기지 않음 | EC "AC53 EX41"(클릭), EV2 "AC53 EX41"(키보드 Enter) | 순서 · 필수 칸 · 범위 · 빈 Reason 네 검사 모두 activeElement가 누른 Submit 버튼 |
| AC54 | 충족 | view `issuerFieldHtml` `<span class="why">`, styles 기존 `.why` 규칙(LST-003은 `.ca-issuer-in .why`에 배치만 더함) | UC "AC54", UV2 불변식, EC "AC54"(light · dark) | 계산된 color · font-size가 기준 `.why` 요소와 같고 대비 4.5:1 이상을 두 테마에서 측정 |

### 4.1 예시

| 항목 | 판정 | 검증 테스트 |
|---|---|---|
| EX1 · EX2 | 충족 | U "AC6…EX1 EX2", E "AC6 AC11 AC41" |
| EX3 · EX4 | 충족 | U "AC4 EX3 EX4", E |
| EX5 | 충족 | U "AC5 EX5" |
| EX6 | 충족 | U "AC8 AC9 AC33 EX6", E "AC6 AC33 EX6" |
| EX7 · EX8 · EX9 | 충족 | U "AC13…", E EX7, EV EX8 EX9 |
| EX10 | 충족 | U, E |
| EX11 | 충족 | U, E |
| EX12 | 충족 | U "AC18 EX12…"(순서, seq 15) |
| EX13 | 충족 | U, EV |
| EX14 | 충족 | U, EV, UV "AC26 EX14" |
| EX15 | 충족 | U "AC27 AC34 EX15 EX26" |
| EX16 | 충족 | U "AC31 EX16" |
| EX17 · EX18 · EX19 | 충족 | U "AC28…", E "AC1…EX19" |
| EX20 · EX21 · EX22 | 충족 | U "AC29…", E "AC29 EX21 EX22" |
| EX23 · EX24 | 충족 | U "AC30", E |
| EX25 | 충족 | U "AC37 EX25", EV EX25 |
| EX26 | 충족 | U "AC27 AC34 EX15 EX26" |
| EX27 · EX28 | 충족 | U |
| EX29 | 충족 | U, E |
| EX30 | 충족 | E "AC36 EX30" |
| EX31 | 충족 | E "AC43 EX31" |
| EX32 | 충족 | E "AC12 AC32 AC41 EX32" |
| EX33 | 충족 | U |
| EX34 | 충족 | E "AC33 AC46 AC47 EX34" |
| EX35 | 충족 | E, EV |
| EX36 | 충족 | E "AC44 EX36" |
| EX37 | 충족 | E "AC45 EX37" |
| EX38 · EX39 | 충족 | U "AC48 AC49…", EV |
| EX40 | 충족 | UC "AC50 EX40", UV2 "AC50 EX40", EC "AC50 EX40", EV2 "AC50 EX40" |
| EX41 | 충족 | EC "AC53 EX41", EV2 "AC53 EX41" |

### 6장 엣지 케이스

| 상황 | 판정 | 근거 |
|---|---|---|
| LTV 순서 어긋남 | 충족 | AC4와 같다 |
| Reason 빈칸 · 공백뿐 | 충족 | AC16 |
| 필수 칸 비었음 | 충족 | AC28 |
| LTV 범위 밖 · Infinity · 숫자 아님 | 충족 | AC29(브라우저 1e309는 app `caNumValue` badInput 처리, E로 확인) |
| 검사 겹침 | 충족 | AC30 |
| DAP-issued | 충족 | AC33 |
| External → DAP → External, 선택 없음 | 충족 | AC46 · AC47 |
| Issuer type을 External · DAP-issued에서 다시 Select…로 | 충족 | AC50 |
| 입력 검사 토스트 때 포커스 | 충족 | AC53 |
| Remove 모달이 열린 사이 담보 상태 변경 | 충족 | AC52 |
| 같은 이름 원소 여럿 | 충족 | AC48 · AC49, LST-001 · APR-002 코드 변경 없음(diff 확인) |
| 중복 이름 추가 | 충족 | AC37 |
| 검토 중 collat_remove | 충족 | AC27 |
| Removed 행 | 충족 | AC25, UV "AC27" |
| LTV settings 요청 중 Remove | 충족 | AC34 |
| 마켓 없음(n = 0) | 충족 | U `affectedCount(...,'NONE')` 0, E "AC39…"(0 market(s)) |
| 마켓 상태 변화 · 반영 시점 | 충족 | UV "AC22 AC14" |
| toggle_on · mkt_register 허용(Q12) | 충족 | 이 diff는 그 요청들을 막는 코드를 더하지 않았다(diff 확인) |
| 긴 값 | 충족 | AC38 · AC39 · AC44 |
| 전각 공백 · 줄바꿈 Reason | 충족 | AC16 · AC18 |
| Enter · Esc · 바깥 누름 | 충족 | AC40 · AC42 · AC45 · AC51 |
| Remove 제출 뒤 포커스 | 충족 | AC41, E EX35 |
| seq.req 10000 이상 | 충족 | U "AC7" |
| 새로 고침 · 주소 변경 | 충족 | AC43 |
| 연달아 누름 | 충족 | E "6장 연달아 누름"(Remove), EV(Add) |
| 권한 없는 역할 | 충족 | AC35 |
| 모달 연 뒤 역할 변경 | 충족 | AC36 |
| 외부 호출 실패 | 충족 | diff에 외부 호출 없음 |
| HTML 특수 문자 | 충족 | AC20 |

### 미결 질문(답 있는 행)

| 항목 | 판정 | 근거 |
|---|---|---|
| Q1 | 충족 | AC28~AC31 |
| Q2 | 충족 | AC32 |
| Q3 | 충족 | AC28 · AC33 |
| Q4 | 충족 | AC9 · AC21(feed 없음) |
| Q5 | 충족 | AC37 |
| Q6 | 충족 | AC34 |
| Q7 | 충족 | AC35 · AC36 |
| Q8 | 충족 | AC14(Active만, 수만 표시) |
| Q11 | 충족 | AC22, UV "AC22 AC14" |
| Q12 | 충족 | 막는 코드 없음 |
| Q13 | 충족 | AC16 · AC18 · AC38 · AC39 |
| Q14 | 충족 | AC40~AC42 |
| Q15 | 충족 | AC43 |
| Q16 | 충족 | AC18, EX12 · EX33 |
| Q17 | 충족 | AC2 · AC3 · AC32 · AC33 · AC46 · AC47 |
| Q18 | 충족 | AC41, EX35 |
| Q19 | 충족 | AC39 · AC44 · AC45 · AC48 · AC49 |
| Q20 | 충족 | AC50, EX40 |
| Q21 | 충족 | AC51 |
| Q22 | 충족 | AC52 |
| Q23 | 충족 | AC53, EX41 |
| Q24 | 충족 | AC54 |

### 공통 기준(_baseline.md)

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | npm test 1587, npm run e2e 896 모두 통과(직접 실행) |
| B2 | 충족 | npm run typecheck 통과(lint는 타입체크와 같다) |
| B3 | 충족 | 아래 "기존 코드 수정" 참고. 바뀐 기존 동작은 스펙이 요구한 버튼 연결뿐이다 |
| B10 | 충족 | E "B10 B11"(1280), E "AC44 EX36" |
| B11 | 충족 | E "B10 B11"(400), E "AC39 AC44 AC20"(400, doc 가로 스크롤 없음) |
| B12 | 충족 | E · EV 여러 테스트가 `errors`가 빈 배열인지 확인 |
| B13 | 충족 | EV "B13 …" 3개(키보드만으로 열기 · 입력 · 제출), EV2(키보드로 Select… 선택, Enter 제출) |
| B14 | 충족 | EV "B14 AC33 AC14", EC "AC54"(라이트 · 다크 4.5:1) |
| B20~B22 | 해당 없음 | API 없음, 금액 계산 없음 |

## 인터페이스 불일치

없음. `collat_add` · `collat_remove` 요청 필드(id, type, target, summary, payload, by, at, status)와 payload 형식, 컨트롤 id(ca, ct, ci, co, cm, c1, c2, cr), maxlength 500, 감사 기록 형식이 5장과 같다. `RT` 표시 이름은 기존 `requestCreatedAction`이 쓴다(EX2 action 문구 일치).

## 스펙 밖 변경

없음

## 기존 코드 수정

| 위치 | 내용 | 동작 변화 |
|---|---|---|
| e2e/lst-001.test.ts | 기존 테스트 "AC1 AC2 AC7 AC13: 세 버튼은 키보드로 누를 수 있고 대상 스펙 구현 전에는 아무 동작이 없다"를 지우고 import 2개를 뺐다 | 테스트 삭제. 이 테스트는 [+ Add collateral] · [Remove]가 아무 동작을 하지 않음을 검사했으므로 LST-003 R1 · R5가 요구한 동작과 맞지 않아 그대로 둘 수 없었다. 다만 이 테스트가 함께 보던 "LST-001 버튼을 Enter · Space로 누를 수 있다"는 이제 E · EV의 키보드 흐름(EV "B13 …")이 대신 확인한다 |
| web/app.ts 1322~1323 | `registerAction(LST_ACTIONS.addCollat/remove, () => undefined)`를 모달을 여는 처리로 바꿨다 | 있음. 스펙이 요구한 변경(R1, R5)이다. 바로 위 주석(1319행 "동작은 비워 둔다")은 고치지 않아 지금 코드와 맞지 않는다(판정 영향 없음) |
| web/app.ts `onChange` | `ct` change 분기를 더했다 | 다른 모달에는 id `ct`가 없어(grep 확인) 기존 동작 변화 없음 |

## 제외 항목 침범

없음. 승인 · 반려 · 반영(lib/review.ts), LST-002 모달, LST-001 표 · 버튼 배치(views/settings.ts, lib/settings.ts)는 diff에 없다. 2단계 요소나 백엔드 연동도 없다.

## 스펙 질문

없음. 이전 차수의 스펙 질문 1 · 2는 Q20 · Q21 답변(AC50 · AC51)으로 정해졌다.

## 사람 확인 요청

없음

## 변이 분류 이의

없음. verify-report.md(보강 차수 1)의 "다" 29건은 이전 차수와 같은 목록이고 제품 코드도 같다. 코드에서 다시 확인했다. `caOpen` · `crmOpen` · `onCaType` 가드, `?.` 제거, 제출 버튼 `disabled`, `closeModalInternal(true)` 변이는 그 코드에 닿는 모든 경로(버튼 · `ct`가 해당 모달 안에만 있고 `ct` · `ca-submit` · `cr-submit` · `ca-issuer` id가 다른 화면에 없음, 제출 직후 모달 DOM 제거)에서 결과가 같다. views 71:54의 첫 인자 변이도 `issuerDisabled` · `issuerRequired`가 두 값에서만 참이라 같은 HTML을 낸다.

## 검증 agent에게 요청할 사항

없음

## 개발 agent에게 요청할 수정 사항

없음
