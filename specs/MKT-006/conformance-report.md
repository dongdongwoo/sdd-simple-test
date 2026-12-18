판정: PASS
회차: 1
차수: 0

# MKT-006 정합 체크 리포트

대조 범위: `git diff main...HEAD -- . ':(exclude)specs'` (web/app.ts, web/lib/registerGate.ts, web/views/registerGate.ts, web/styles.css, test/mkt-006.test.ts, test/mkt-006-verify.test.ts, e2e/mkt-006.test.ts, e2e/mkt-006-verify.test.ts, e2e/mkt-004.test.ts)

직접 실행한 확인: `npm test` 1358개 통과, `npm run typecheck` 통과, `npm run lint` 통과, `npm run e2e` 694개 전체 통과, e2e/mkt-006.test.ts · e2e/mkt-006-verify.test.ts · e2e/mkt-004.test.ts 54개 통과.

파일 약칭: lib = web/lib/registerGate.ts, view = web/views/registerGate.ts, app = web/app.ts, UT = test/mkt-006.test.ts, UTV = test/mkt-006-verify.test.ts, E = e2e/mkt-006.test.ts, EV = e2e/mkt-006-verify.test.ts

## 대조표

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | app `onRegisterGate`, 문서 click 리스너(`#view #gate-register`), view `rgBody` · `rgFootHtml`, lib `RG_TEXT.title` | E "AC1 AC28 AC37 EX2", UT "AC1" | 제목 "Register gate", ✕, Cancel, Submit 존재를 실제 화면에서 확인 |
| AC2 | 충족 | 공통 `[data-modal]` 닫기(app `onClick` → `closeModalInternal`), app 1231 `rg-close` id 부여 | E "AC2 AC3 AC35 AC37: close로 …" | 읽은 뒤 ✕로 닫고 requests · audit · seq 스냅샷 동일 확인 |
| AC3 | 충족 | view `rgFootHtml` `data-modal="cancel"` | E "… cancel로 …", EV "B13 AC3" | 읽은 뒤 Cancel, 스냅샷 동일 |
| AC4 | 충족 | app `onRegisterGate`(매번 `rg` 새로 만들고 Enter · 기본 이름 · 빈 주소로 그림) | E "AC4" | 유형 · 이름 · 읽기 뒤 닫고 다시 열어 Enter, 기본 이름, 빈 주소, 비활성 확인 |
| AC5 | 충족 | lib `RG_TEXT.intro/kindHelp/listBasis`, view `rgBody` | E "AC5 AC26 AC29 EX1", UT "AC5 EX1" | UT가 EX1-1·2·4 전문 일치와 passes/fails/Examples 부재를 유형별로 확인. E는 유형을 바꿔 가며 확인 |
| AC6 | 충족 | lib `GATE_KINDS`, view `select(RG_IDS.kind, …)` | UT "AC6", EV "AC6" | 순서, 초기 Enter, 라벨 * 확인 |
| AC7 | 충족 | app `onRgKind`(`s.read = null`) | E "AC7 AC8 AC46 EX3 EX23", EV "AC46 AC7 AC47" | 읽은 뒤 유형 변경 시 비활성 확인 |
| AC8 | 충족 | lib `defaultGateName`, `nameAfterKind` | UT "AC8 EX3", EV "AC10 AC8 R4", UTV 불변식 | st 무관, 0건 → 01, 120건 → 121(자르지 않음) 확인 |
| AC9 | 충족 | app `onRegisterGate`(`addr: ''`), `onRgKind`(주소 칸 건드리지 않음) | E "AC1 … EX2", UT "AC9 EX2" | 빈 주소 칸 확인 |
| AC10 | 충족 | lib `defaultGateName`, app `onRegisterGate` | UT "AC10 EX2", "AC10 EX17", E "AC10 AC30 AC33 EX17", EV "AC10 AC8 R4" | 검토 중 요청을 세지 않음, Enter 100행이면 101 확인 |
| AC11 | 충족 | lib `amatch` · `readGate`, app `rg-read` 동작(주소 칸에 `r.addr`) | UT "AC11 EX5/EX6/EX7", E "AC11 AC13 AC15 EX5 EX7" | 후보 addr · kind · gate · admin 확인 |
| AC12 | 충족 | lib `readGate` 실패 분기 | UT "AC12 EX8 EX9", E "AC12 EX8" | 공백 지운 입력값, "—", false, false 확인 |
| AC13 | 충족 | view(표 · 배지를 그리지 않음) | E "AC11 AC13 …"(table · .badge 0개, Auto check/Pass/Fail 글자 없음), UT "AC13" | |
| AC14 | 충족 | lib `submitBlock(null, …)`, view `disabled` | E "AC1 …"(열자마자 비활성), UT "AC14 AC47 EX24" | |
| AC15 | 충족 | lib `submitBlock`(읽기 결과 값을 보지 않음) | UT "AC15 …"(6개 주소), E "AC11 …"(0x7f00 활성), E "AC12 EX8" | |
| AC16 | 충족 | lib `submitBlock` 이름 trim 검사, app `onInput` → `renderRgFoot` | UT "AC16 EX11 …", E "AC16 AC34 AC47 …" | 빈 값 · 공백만에서 비활성 |
| AC17 | 충족 | lib `submitBlock`(주소 trim 빈 값이면 readFirst) | UT "AC17 EX10 …", E "AC17 EX10 EX26" | 빈 · 공백 주소로 읽어도 비활성 |
| AC18 | 충족 | app `onInput` → `onRgAddrInput`(`read = null`), 읽기 동작은 값만 바꾸고 input 이벤트를 일으키지 않음 | E "AC18", EV "AC47 AC18" | 포커스를 옮기지 않고 한 글자 입력 즉시 비활성, 원래 값으로 되돌려도 비활성, 다시 읽어야 활성 |
| AC19 | 충족 | lib `buildGateRequest` · `submitGate` → `newReq` | UT "AC19 AC20 AC25 EX12", "AC19 EX14", UTV "AC19 AC21", E "AC19 … EX12 EX13" | type · target · summary · payload · by · status, 맨 앞 추가 확인 |
| AC20 | 충족 | 공통 `newReq` 호출 | UT "AC19 AC20 …", UTV "AC20" | REQ-L-0013, seq 14 |
| AC21 | 충족 | 공통 `newReq`(감사 기록) | UT "AC21 EX13", E "AC19 …" | who · role · action · target · reason |
| AC22 | 충족 | app 제출 동작 `toast(requestCreatedToast(r.id))` | E "AC19 …"(#toast 글자 일치) | |
| AC23 | 충족 | app 제출 동작 `closeModalInternal(true)` | E "AC19 …"(모달 0개) | |
| AC24 | 충족 | app 제출 동작(`target.disabled = true`, `rg = null`, 닫기) | E "AC24", EV "AC24: 실제 더블클릭…", EV "AC24: 첫 누름에서 … 버튼 자체가 비활성" | 요청 한 건, seq 1 증가, 버튼 disabled 확인 |
| AC25 | 충족 | lib `submitGate`(gates를 건드리지 않음) | UT "AC19 AC20 AC25 EX12", E "AC19 …"(gates 스냅샷 동일) | |
| AC26 | 충족 | view `rgVaultHtml`, app `onRgKind`(`rg-vault` 갱신) | UT "AC26 EX1", E "AC5 AC26 AC29 EX1" | EX1-5 전문 일치는 UT, 유형 왕복은 E |
| AC27 | 충족 | view `esc(o.name)` · `esc(o.addr)` · `esc(block)` | UT "AC27 EX15", E "AC27 EX15" | b · i 요소 0개, 값 글자 그대로 |
| AC28 | 충족 | view `RG_IDS`, app 1231 `rg-close` | E "AC1 AC28 AC37 EX2"(7개 id 각 1개), UT "AC28 R10" | |
| AC29 | 충족 | view `field(…, {req: true})` | UT "AC29", E "AC5 AC26 AC29 EX1"(라벨 글자 `Gate type *` 등) | |
| AC30 | 충족 | lib `submitBlock`(중복 검사 없음) | UT "AC30 AC33", E "AC10 AC30 AC33 EX17" | 등록 주소 0xe61a…, 같은 주소 재제출 모두 created |
| AC31 | 충족 | lib `RG_ROLES` · `canRegisterGate`, 공통 `newReq` | UT "AC31 R12 EX18"(ops · appr · co), E "AC31 EX18"(appr · co) | by, who, role 확인 |
| AC32 | 충족 | 공통 `setRole` → `closeModalInternal(false)` | E "AC32" | 닫힘, 스냅샷 동일 |
| AC33 | 충족 | lib `submitBlock` | UT "AC30 AC33"(이름 "DAP Enter Gate 01"), E "AC10 AC30 AC33 EX17" | |
| AC34 | 충족 | app `onInput`(isComposing · composing 검사 뒤 `renderRgFoot`), `onCompositionEnd`, 제출 동작에서 `submitGate` 재판정 | E "AC16 AC34 AC47 …", "AC34: IME …", EV "AC34" 4개, UT "AC34 AC16 AC14" | 입력마다 판정, 조합 중 미판정, compositionend 뒤 판정, 누르는 순간 재판정으로 요청 미생성 확인 |
| AC35 | 충족 | 공통 `onKeydown` Escape | E "… esc로 …" | |
| AC36 | 충족 | 공통 모달(배경 클릭 닫기 없음) | E "AC36" | 배경 클릭 뒤 모달 · 입력 · 활성 그대로 |
| AC37 | 충족 | 공통 `openModal` 첫 입력 포커스, `closeModalInternal(true)` 연 버튼 복귀 | E "AC1 …"(rg-kind), E "AC2 AC3 AC35 AC37" 3종, E "AC19 …"(제출 뒤), EV "B13 AC1 AC37 …" | ✕ · Cancel · Esc · 제출 네 경로 모두 gate-register로 복귀 확인 |
| AC38 | 충족 | 공통 `trapTab` | E "AC38 AC40" | Tab · Shift+Tab 12회씩 모달 안 |
| AC39 | 충족 | 입력 칸 Enter를 처리하는 코드 없음(폼 아님) | E "AC39" | 일반 Enter와 isComposing Enter 모두 읽기 · 제출 없음, 값 그대로 |
| AC40 | 충족 | view `rgFootHtml`(`disabled` 속성) | E "AC38 AC40", EV "AC40", UT "AC40 AC47" | disabled 속성, Tab 미도달(두 사유 상태 모두) |
| AC41 | 충족 | 메모리 상태만 사용(저장 코드 없음) | E "AC41 EX19" | 새로 고침 뒤 requests 1건, seq 13, 모달 없음 |
| AC42 | 충족 | 공통 `onLocation` → `closeModalInternal(false)` | E "AC42" | 모달이 열린 동안 메뉴는 inert라 누를 수 없으므로 테스트는 주소 변경(hash)으로 확인. 닫힘과 데이터 불변 확인 |
| AC43 | 충족 | lib `nameAfterKind` | UT "AC43 EX4", "AC43 EX22", "AC43", UTV 부록 A · 불변식, E "AC43 AC45 …" | 유지된 이름 반복 변경, 다른 유형 기본 이름도 유지 |
| AC44 | 충족 | lib `buildGateRequest`(`trim()`) | UT "AC44 EX16", E "AC14 EX14 AC44 EX16" | target, payload.name, audit.target |
| AC45 | 충족 | lib `nameAfterKind` | UT "AC45 EX20 EX21", UTV "R3 AC45 부록 A", E "AC43 AC45 …" | 되돌림 · 빈 값 · 공백만 |
| AC46 | 충족 | app `onRgKind`(주소 칸 유지) | E "AC7 AC8 AC46 EX3 EX23", EV "AC46 AC7 AC47" | 후보 주소 · 빈 주소 · 후보 없는 주소 모두 유지, 비활성 |
| AC47 | 충족 | lib `submitBlock`(읽기 → 이름 순서), view `rgFootHtml`(`why`를 Submit 바로 앞에) | UT "AC14 AC47 EX24", "AC16 … EX25", "AC17 … EX26", "AC40 AC47", E 여러 곳(`whyTexts`), EV "AC47 AC18"(위치 확인) | 사유 하나, 활성이면 없음, 판정 시점이 활성과 같음 |

### 4.1 예시

| 항목 | 판정 | 검증 테스트 | 근거 |
|---|---|---|---|
| EX1 | 충족 | UT "AC5 EX1", "AC26 EX1", E "AC5 AC26 AC29 EX1" | 1 · 2 · 4 · 5 전문 일치, 3 없음 |
| EX2 | 충족 | E "AC1 AC28 AC37 EX2" | |
| EX3 | 충족 | UT "AC8 EX3", E "AC7 … EX3" | |
| EX4 | 충족 | UT "AC43 EX4", E "AC43 AC45 EX4 …" | |
| EX5 | 충족 | UT "AC11 EX5", UT "AC15 …" | |
| EX6 | 충족 | UT "AC11 EX6", E "AC11 …" | |
| EX7 | 충족 | UT "AC11 EX7", E "AC11 AC13 AC15 EX5 EX7" | Fail 배지 없음, 활성 |
| EX8 | 충족 | UT "AC12 EX8 EX9", E "AC12 EX8" | |
| EX9 | 충족 | UT "AC12 EX8 EX9", UT "AC15 …" | |
| EX10 | 충족 | UT "AC17 EX10 …", E "AC17 EX10 EX26" | |
| EX11 | 충족 | UT "AC16 EX11 …", E "AC16 … EX11" | |
| EX12 | 충족 | UT "AC19 AC20 AC25 EX12", E "AC19 … EX12" | |
| EX13 | 충족 | UT "AC21 EX13", E "AC19 … EX13" | 토스트 포함 |
| EX14 | 충족 | UT "AC19 EX14", E "AC14 EX14 …", EV "B13 … EX14" | |
| EX15 | 충족 | UT "AC27 EX15", E "AC27 EX15" | |
| EX16 | 충족 | UT "AC44 EX16", E "… AC44 EX16" | |
| EX17 | 충족 | UT "AC10 EX17", E "AC10 AC30 AC33 EX17" | |
| EX18 | 충족 | UT "AC31 R12 EX18"(co), E "AC31 EX18"(co) | Dana Park, Compliance Officer |
| EX19 | 충족 | E "AC41 EX19" | |
| EX20 | 충족 | UT "AC45 EX20 EX21", E "AC43 AC45 …" | E는 Liquidator 기본 이름으로 되돌린 경우, UT가 EX20 그대로 |
| EX21 | 충족 | UT "AC45 EX20 EX21", E "AC43 AC45 …" | |
| EX22 | 충족 | UT "AC43 EX22", E "AC43 AC45 … EX22" | |
| EX23 | 충족 | E "AC7 AC8 AC46 EX3 EX23" | 주소 유지, 이름, 비활성, 사유 |
| EX24 | 충족 | E "AC1 … EX2"(사유 확인), UT "AC14 AC47 EX24" | |
| EX25 | 충족 | E "AC16 AC34 AC47 EX11 EX25 EX27" | |
| EX26 | 충족 | E "AC17 EX10 EX26", UT "AC17 … EX26" | |
| EX27 | 충족 | E "AC16 … EX27", E "AC11 …"(사유 없음) | |

### 6. 엣지 케이스·오류 처리

| 상황 | 판정 | 구현 위치 | 검증 테스트 |
|---|---|---|---|
| 빈 · 공백 주소로 읽기 | 충족 | lib `readGate`, `submitBlock` | UT "AC17 EX10 5.1", E "AC17 …"(콘솔 오류 없음) |
| GATE_CAND에 없는 주소 | 충족 | lib `readGate` | UT "AC12 …", E "AC12 EX8" |
| 유형과 읽기 결과 유형이 다름 | 충족 | lib `submitBlock` | UT "AC15 …"(Enter로 0x5b80 Vault 후보 활성), E "AC7 …" 이후 경로 |
| 관리자 아닌 주소(0x7f00) | 충족 | lib `submitBlock` | E "AC11 AC13 AC15 EX5 EX7" |
| 등록 주소 · 검토 중 같은 주소 요청 | 충족 | lib `submitBlock` | UT "AC30 AC33", E "AC10 AC30 AC33 EX17" |
| 읽기 뒤 주소 고침 | 충족 | app `onRgAddrInput` | E "AC18" |
| 읽기 뒤 유형 변경 | 충족 | app `onRgKind`, lib `nameAfterKind` | E "AC7 …", "AC43 AC45 …", EV "AC46 AC7 AC47" |
| 이름 빈 값 · 공백만 | 충족 | lib `submitBlock` | UT "AC16 …", E "AC16 …" |
| 이름 고친 직후 포커스 이동 없이 제출 | 충족 | app 제출 동작 재판정 | EV "AC34: 이름 칸 값이 input 이벤트 없이 …" |
| 이름 IME 조합 | 충족 | app `onInput`, `onCompositionEnd` | E "AC34: IME …", EV "AC34" 3개, E "AC39"(조합 중 Enter) |
| 이름 앞뒤 공백 | 충족 | lib `buildGateRequest` | UT "AC44 EX16" |
| 직접 입력 이름 중복 | 충족 | lib `submitBlock` | UT "AC30 AC33" |
| 기본 이름이 검토 중 요청 이름과 같음 | 충족 | lib `defaultGateName` | UT "AC10 EX17", E "AC10 AC30 AC33 EX17" |
| Submit 중복 클릭 | 충족 | app 제출 동작 | E "AC24", EV "AC24" 2개 |
| 비활성 Submit 속성 · 포커스 · 사유 | 충족 | view `rgFootHtml`, lib `submitBlock` | E "AC38 AC40", EV "AC40", EV "AC47 AC18" |
| Esc, 배경 클릭, Enter, 초기 포커스, 닫은 뒤 포커스 | 충족 | 공통 모달 | E "AC2 AC3 AC35 AC37", "AC36", "AC39", "AC1 …" |
| 새로 고침 · 화면 이동 | 충족 | 메모리 상태, 공통 `onLocation` | E "AC41 EX19", "AC42" |
| HTML 특수문자 | 충족 | view `esc` | UT · E "AC27 EX15" |
| 역할: 세 역할 허용, 권한 검사 먼저, 역할 변경 시 닫기 | 충족 | lib `canRegisterGate` · `submitGate`(권한 → 입력 순서), 공통 `setRole` | UT "AC31 …", E "AC31 EX18", "AC32" |
| 체인 조회 실패 | 충족 | 모의 데이터 조회만 있음(실패 경로 없음, 스펙대로) | 해당 없음(스펙이 실패가 없다고 정함) |
| 닫고 다시 열기 | 충족 | app `onRegisterGate` | E "AC4" |

### 미결 질문 답변(Q1~Q21)

| 항목 | 판정 | 근거 |
|---|---|---|
| Q1 | 충족 | 1단계로 구현(2단계 요소 없음) |
| Q2 | 충족 | 읽은 값 미표시(AC13 테스트), EX1-3 문구 없음(AC5 테스트), 실패 주소 제출 허용(AC15 테스트) |
| Q3 | 충족 | 빈 주소 제출 불가(AC17) |
| Q4 | 충족 | AC18 |
| Q5 | 충족 | AC9 |
| Q6 | 충족 | AC10, AC43, EX17 |
| Q7 | 충족 | AC30 |
| Q8 | 충족 | AC31, AC32, `submitGate` 권한 → 입력 순서 |
| Q9 | 충족 | 안내 문구 프로토타입 그대로(EX1 일치) |
| Q10 | 충족 | 자동 확인 없음(AC13) |
| Q11 | 충족 | 전달 기능 없음, Vault 안내 문구만(AC26) |
| Q12 | 충족 | AC33 |
| Q13 | 충족 | AC44 |
| Q14 | 충족 | AC34 |
| Q15 | 충족 | AC35~AC39 |
| Q16 | 충족 | AC40 |
| Q17 | 충족 | AC41, AC42 |
| Q18 | 충족 | AC24 |
| Q19 | 충족 | AC43, AC45, UTV 부록 A |
| Q20 | 충족 | AC46 |
| Q21 | 충족 | AC47 |

### 공통 기준(specs/_baseline.md)

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | `npm test` 1358개 통과, `npm run e2e` 전체 통과(직접 실행) |
| B2 | 충족 | `npm run lint`, `npm run typecheck` 통과(직접 실행) |
| B3 | 충족 | 기존 분기(`onChange` · `onInput` · `onCompositionEnd`)는 RG 모달 id에만 걸리는 분기를 앞에 추가했을 뿐이다. 기존 테스트 통과. 아래 "기존 코드 수정" 참고 |
| B10 | 충족 | EV "B10 B11 R8 AC47: 폭 1280px …" |
| B11 | 충족 | EV "… 폭 400px …", E "B11" |
| B12 | 충족 | E · EV 각 흐름의 `errors` 빈 배열 검사 |
| B13 | 충족 | EV "B13 AC1 AC37 AC19 EX14"(키보드만으로 열기 · 선택 · 입력 · 읽기 · 제출), EV "B13 AC3" |
| B14 | 충족 | EV "B14"(라이트 · 다크, 4.5:1) |
| B20~B22 | 해당 없음 | API 변경 없음 |

## 인터페이스 불일치

없음. 5.2의 id 7개(`rg-kind`, `rg-name`, `rg-addr`, `rg-read`, `rg-cancel`, `rg-submit`, `rg-close`)가 그대로 쓰였고, 5.3 요청 필드(`type`, `target`, `summary`, `payload.kind/addr/name`)가 스펙과 같은 이름과 형식이다. 예시 데이터에 필드를 추가하지 않았다.

## 스펙 밖 변경

없음.
- 보조 id `rg-vault`, `rg-foot`(view `RG_IDS`)은 R8 배너와 R11 버튼 줄을 다시 그리기 위한 틀 요소이고 입력 컨트롤이 아니다.
- web/styles.css의 `.rg-*` 규칙은 모달 배치용이며 B10 · B11을 위한 것이다.

## 기존 코드 수정

| 파일 위치 | 내용 | 동작 변화 |
|---|---|---|
| web/app.ts `onChange`(521~524줄) | `#modal-root` 안 `rg-kind` 선택 상자 change를 먼저 받아 `onRgKind`로 보내는 분기 추가 | 기존 경로 변화 없음(다른 요소는 이 분기에 걸리지 않음) |
| web/app.ts `onInput`(554~559줄) | `#modal-root` 안 `rg-addr` · `rg-name` input 분기 추가 | 기존 경로 변화 없음 |
| web/app.ts `onCompositionEnd`(580~583줄) | `rg-name` compositionend 분기 추가 | 기존 경로 변화 없음 |
| web/app.ts import(31줄) | `GATE_CAND` import 추가 | 없음 |
| e2e/mkt-004.test.ts AC34 테스트 | "[+ Register gate]를 눌러도 모달이 열리지 않는다" 검사를 지우고, 모달이 열려도 선택 · 주소가 바뀌지 않는지 검사하도록 바꿈 | [+ Register gate]가 모달을 여는 것은 이 스펙 R1 · AC1이 요구한 동작 변화다. MKT-004 AC34의 "MKT-006 모달이 열리지 않는다"는 MKT-006 구현 전 상태를 정한 문장이라 이 스펙이 대체한다. 선택 · 주소 불변 검사는 유지됐다 |

## 제외 항목 침범

없음. 자동 확인 표 · Pass · Fail 표시 · 판정에 따른 제출 차단 없음(lib `submitBlock`은 읽기 결과 값을 보지 않음), 게이트 해제 · 승인 처리 · STK 전달 · 실제 체인 조회 코드 없음, `gates`를 바꾸지 않음, [+ Register gate] 버튼 배치는 MKT-004 그대로(id로 누름만 받음).

## 스펙 질문

판정에 영향 없음.

1. 누르는 순간 재판정(AC34)이 실패했을 때의 화면: 구현은 토스트 없이 버튼 줄만 다시 그리고 포커스를 `rg-addr`로 옮긴다(app `renderRgFoot`). 포커스 위치와 안내 여부를 정할지.
2. ops · appr · co 밖의 역할(lp)이 모달을 열거나 제출하는 경우: 구현은 열지 않고 `denied`로 거절한다(lib `submitGate`, app `onRegisterGate`). 현재 lp는 이 화면에 오지 못한다. 스펙에 적을지.
3. 주소 칸의 IME 조합 중 input도 읽기 결과를 바로 지운다. AC18 "값이 바뀌는 즉시"와 맞지만 이름 칸(조합 뒤 판정)과 시점이 다르다. 이대로 둘지.
4. R11 문장은 "읽기 전 Read from chain first"만 적었고, 빈 주소로 읽은 상태의 사유는 AC47 · EX26 · Q21 답("주소 빈 칸 포함")이 정한다. 구현은 AC47을 따랐다. R11 문장을 AC47에 맞춰 고칠지.
5. 모달 안 입력 칸 배치(유형 · 이름 그리드, 주소 칸과 [Read from chain]의 가로 배치)를 스펙이 정하지 않았다.

## 사람 확인 요청

없음

## 변이 분류 이의

없음. verify-report.md "다" 34건을 코드에서 확인했다.
- view 58 `'noop'`: `onChange`가 `rg-kind`를 `runOn` 전에 처리하고 돌아가 `data-on`을 읽지 않는다.
- app 554 · 580 조건 변이: 모달 안에 `data-filters`가 없어 다른 입력이 이 분기에 들어와도 원래 경로와 같이 아무 일도 하지 않는다(`renderRgFoot`은 RG 모달 DOM이 없으면 돌아감).
- app 1202 id 65: 버튼 줄 안에 포커스가 있는 채 다시 그리는 경로는 제출 재판정 실패뿐이고, `submitGate`와 `renderRgFoot`이 같은 `submitBlock`을 같은 값으로 부르므로 다시 그린 버튼은 늘 비활성이라 원래도 `rg-addr`로 간다.
- app 1218 id 81: 같은 값 대입은 포커스가 선택 상자에 있을 때라 화면 차이가 없다.
- app 1226 id 87: lp만 닿는 분기라 스펙 동작(세 역할)에서는 결과가 같다. 닿더라도 스펙이 정하지 않은 동작이라 "가"가 아니다.
- 나머지 방어 조건(1183, 1189, 1196, 1207, 1216, 1231, 1236, 1243, 1253, 1261 id 125)은 RG 모달이 열려 있을 때만 닿는 경로라 결과가 같다.

## 검증 agent에게 요청할 사항

없음

## 개발 agent에게 요청할 수정 사항

없음
