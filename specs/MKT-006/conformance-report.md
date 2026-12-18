판정: PASS
회차: 1
차수: 1

# MKT-006 정합 체크 리포트 (보강 차수 1)

대조 기준: 보강된 spec.md 전체(R1~R13, AC1~AC50, EX1~EX27, 6장, Q1~Q26, specs/_baseline.md).
대조 범위: `git diff main...HEAD -- . ':(exclude)specs'` (web/app.ts, web/lib/registerGate.ts, web/views/registerGate.ts, web/styles.css, test/mkt-006.test.ts, test/mkt-006-verify.test.ts, test/mkt-006-change.test.ts, test/mkt-006-verify-change.test.ts, e2e/mkt-006.test.ts, e2e/mkt-006-verify.test.ts, e2e/mkt-006-change.test.ts, e2e/mkt-006-verify-change.test.ts, e2e/mkt-004.test.ts)

직접 실행한 확인: `npm test` 1368개 통과, `npm run typecheck` 통과, `npm run lint` 통과, `npm run e2e` 702개 전체 통과(빌드 포함).

파일 약칭: lib = web/lib/registerGate.ts, view = web/views/registerGate.ts, app = web/app.ts, UT = test/mkt-006.test.ts, UTV = test/mkt-006-verify.test.ts, UC = test/mkt-006-change.test.ts, UVC = test/mkt-006-verify-change.test.ts, E = e2e/mkt-006.test.ts, EV = e2e/mkt-006-verify.test.ts, EC = e2e/mkt-006-change.test.ts, EVC = e2e/mkt-006-verify-change.test.ts

## 대조표

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | app `onRegisterGate`, 문서 click 리스너(`#view #gate-register`), view `rgBody` · `rgFootHtml`, lib `RG_TEXT.title` | E "AC1 AC28 AC37 EX2", UT "AC1" | 제목, ✕, Cancel, Submit 존재를 화면에서 확인 |
| AC2 | 충족 | 공통 `[data-modal]` 닫기, app `onRegisterGate`의 `rg-close` id 부여 | E "AC2 AC3 AC35 AC37: close" | requests · audit · seq 스냅샷 동일 |
| AC3 | 충족 | view `rgFootHtml` `data-modal="cancel"` | E "… cancel", EV "B13 AC3" | 읽은 뒤 Cancel, 스냅샷 동일 |
| AC4 | 충족 | app `onRegisterGate`(매번 `rg` 새로 만들고 Enter · 기본 이름 · 빈 주소) | E "AC4" | |
| AC5 | 충족 | lib `RG_TEXT.intro/kindHelp/listBasis`, view `rgBody` | UT "AC5 EX1", E "AC5 AC26 AC29 EX1" | EX1-1·2·4 전문 일치, passes/fails 문구 없음, 유형 변경 뒤 동일 |
| AC6 | 충족 | lib `GATE_KINDS`, view `select(RG_IDS.kind, …)` | UT "AC6", EV "AC6" | |
| AC7 | 충족 | app `onRgKind`(`s.read = null`) | E "AC7 AC8 AC46 EX3 EX23", EV "AC46 AC7 AC47" | |
| AC8 | 충족 | lib `defaultGateName`, `nameAfterKind` | UT "AC8 EX3", EV "AC10 AC8 R4" | st 무관, 두 자리 초과 자르지 않음 |
| AC9 | 충족 | app `onRegisterGate`(`addr: ''`), `onRgKind`(주소 칸 건드리지 않음) | UT "AC9 EX2", E "AC1 … EX2" | |
| AC10 | 충족 | lib `defaultGateName`, app `onRegisterGate` | UT "AC10 EX2", "AC10 EX17", E "AC10 AC30 AC33 EX17", EV "AC10 AC8 R4" | 검토 중 요청 세지 않음 |
| AC11 | 충족 | lib `amatch` · `readGate`, app `rg-read` 동작(`box.value = r.addr`) | UT "AC11 EX5/EX6/EX7", E "AC11 AC13 AC15 EX5 EX7" | |
| AC12 | 충족 | lib `readGate` 실패 분기 | UT "AC12 EX8 EX9", E "AC12 EX8" | |
| AC13 | 충족 | view(표 · 배지를 그리지 않음) | UT "AC13", E "AC11 AC13 …" | |
| AC14 | 충족 | lib `submitBlock(null, …)`, view `disabled` | UT "AC14 AC47 EX24", E "AC1 …" | |
| AC15 | 충족 | lib `submitBlock`(읽기 결과 값을 보지 않음) | UT "AC15 …", E "AC11 …", "AC12 EX8" | |
| AC16 | 충족 | lib `submitBlock` 이름 trim 검사, app `onInput` → `renderRgFoot` | UT "AC16 EX11 …", E "AC16 AC34 AC47 …" | |
| AC17 | 충족 | lib `submitBlock`(주소 trim 빈 값이면 readFirst) | UT "AC17 EX10 …", E "AC17 EX10 EX26" | |
| AC18 | 충족 | app `onInput` → `onRgAddrInput`(isComposing 검사 없이 `read = null`), 읽기 동작은 값만 바꾸고 input 이벤트를 일으키지 않음 | E "AC18", EV "AC47 AC18", EC "AC18: 주소 칸에서 IME 조합 중인 input에도 …" | 보강된 "IME 조합 중인 입력 포함"을 EC가 compositionstart + isComposing input으로 확인하고, compositionend 뒤에도 읽기 결과가 되살아나지 않음을 확인 |
| AC19 | 충족 | lib `buildGateRequest` · `submitGate` → `newReq` | UT "AC19 AC20 AC25 EX12", "AC19 EX14", UTV, E "AC19 … EX12 EX13" | |
| AC20 | 충족 | 공통 `newReq` | UT "AC19 AC20 …", UTV "AC20" | |
| AC21 | 충족 | 공통 `newReq`(감사 기록) | UT "AC21 EX13", E "AC19 …" | |
| AC22 | 충족 | app 제출 동작 `toast(requestCreatedToast(r.id))` | E "AC19 …" | |
| AC23 | 충족 | app 제출 동작 `closeModalInternal(true)` | E "AC19 …" | |
| AC24 | 충족 | app 제출 동작(`target.disabled = true`, `rg = null`, 닫기) | E "AC24", EV "AC24" 2개 | |
| AC25 | 충족 | lib `submitGate`(gates 미변경) | UT "AC19 AC20 AC25 EX12", E "AC19 …" | |
| AC26 | 충족 | view `rgVaultHtml`, app `onRgKind` | UT "AC26 EX1", E "AC5 AC26 AC29 EX1" | |
| AC27 | 충족 | view `esc(o.name)` · `esc(o.addr)` · `esc(block)` | UT "AC27 EX15", E "AC27 EX15" | |
| AC28 | 충족 | view `RG_IDS`, app `onRegisterGate`의 `rg-close` | E "AC1 AC28 AC37 EX2"(7개 id 각 1개), UT "AC28 R10", UC "R10 AC28 5.2" | Q26으로 확정된 이름과 같음 |
| AC29 | 충족 | view `field(…, {req: true})` | UT "AC29", E "AC5 AC26 AC29 EX1" | |
| AC30 | 충족 | lib `submitBlock`(중복 검사 없음) | UT "AC30 AC33", E "AC10 AC30 AC33 EX17" | |
| AC31 | 충족 | lib `RG_ROLES` · `canRegisterGate`, 공통 `newReq` | UT "AC31 R12 EX18", E "AC31 EX18" | |
| AC32 | 충족 | 공통 `setRole` → 모달 닫기 | E "AC32" | |
| AC33 | 충족 | lib `submitBlock` | UT "AC30 AC33", E "AC10 AC30 AC33 EX17" | |
| AC34 | 충족 | app `onInput`(이름 칸 isComposing · composing 검사 뒤 `renderRgFoot`), `onCompositionEnd`, 제출 동작의 `submitGate` 재판정 | E "AC16 AC34 AC47 …", "AC34: IME …", EV "AC34" 4개, UT "AC34 AC16 AC14" | |
| AC35 | 충족 | 공통 `onKeydown` Escape | E "… esc" | |
| AC36 | 충족 | 공통 모달(배경 클릭 닫기 없음) | E "AC36" | |
| AC37 | 충족 | 공통 `openModal` 첫 입력 포커스, `closeModalInternal(true)` 연 버튼 복귀 | E "AC1 …", "AC2 AC3 AC35 AC37" 3종, "AC19 …", EV "B13 …" | 네 경로 모두 확인 |
| AC38 | 충족 | 공통 Tab 가두기 | E "AC38 AC40" | |
| AC39 | 충족 | 입력 칸 Enter 처리 코드 없음(폼 아님) | E "AC39" | |
| AC40 | 충족 | view `rgFootHtml`(`disabled` 속성) | E "AC38 AC40", EV "AC40", UT "AC40 AC47" | |
| AC41 | 충족 | 메모리 상태만 사용 | E "AC41 EX19" | |
| AC42 | 충족 | 공통 위치 변경 처리 → 모달 닫기 | E "AC42" | |
| AC43 | 충족 | lib `nameAfterKind` | UT "AC43 EX4", "AC43 EX22", "AC43", E "AC43 AC45 …" | |
| AC44 | 충족 | lib `buildGateRequest`(`trim()`) | UT "AC44 EX16", E "AC14 EX14 AC44 EX16" | |
| AC45 | 충족 | lib `nameAfterKind` | UT "AC45 EX20 EX21", UTV, E "AC43 AC45 …" | |
| AC46 | 충족 | app `onRgKind`(주소 칸 유지) | E "AC7 AC8 AC46 EX3 EX23", EV "AC46 AC7 AC47" | |
| AC47 | 충족 | lib `submitBlock`(읽기 → 이름 순서), view `rgFootHtml`(`why`를 Submit 바로 앞에), app `renderRgFoot`(활성 판정과 같은 함수 · 시점) | UT "AC14 AC47 EX24", "AC16 … EX25", "AC17 … EX26", "AC40 AC47", E 여러 곳, EV "AC47 AC18" | |
| AC48 | 충족 | app 제출 동작(`submitGate`가 `invalid`면 `renderRgFoot`만 호출, 토스트 · 닫기 없음), app `renderRgFoot`(포커스가 버튼 줄에 있었고 다시 그린 버튼이 비활성이면 `rg-addr`로 포커스) | UC "AC48" 2개, EC "AC48: 활성으로 그려진 뒤 …"(클릭), EC "AC48: 키보드(Enter)로 눌러도 같다" | 스냅샷 동일, `#toast` 0개, 모달 1개, 버튼 비활성, 사유 "Enter a gate name" 하나, activeElement `rg-addr`, 입력값 유지를 실제 화면에서 확인 |
| AC49 | 충족 | app `onRegisterGate`(`canRegisterGate` 거짓이면 열지 않음), lib `submitGate`(권한 검사가 입력 판정보다 먼저, `{kind:'denied'}`에 reason 없음), app 제출 동작(created가 아니면 버튼 줄만 다시 그림) | UC "AC49" 3개, EC "AC49: 역할이 lp면 …열리지 않는다", EC "AC49: 역할이 lp로 바뀐 채 제출하면 …" | lp 열기 시 모달 0개 · 데이터 불변, lp 제출 시 데이터 · 토스트 없음 · 사유 글자 0개 확인 |
| AC50 | 충족 | view `rgBody`(`rg-fields` 그리드 → `rg-addr` 줄 → `rg-basis` → `rg-vault` → `rg-foot`), web/styles.css `.rg-fields` · `.rg-addr` | UC "AC50" 2개, UVC "AC50 R2" 2개(div 깊이로 형제 관계), EC "AC50", EVC "AC50 R2 EX1" 1280px · 400px | 포함 관계, 순서, 주소 입력과 [Read from chain]의 같은 줄 배치, Vault일 때만 안내를 DOM과 화면 위치로 확인 |

### 4.1 예시

| 항목 | 판정 | 검증 테스트 | 근거 |
|---|---|---|---|
| EX1 | 충족 | UT "AC5 EX1", "AC26 EX1", E "AC5 AC26 AC29 EX1", EVC "AC50 R2 EX1" | 1 · 2 · 4 · 5 전문 일치, 3 없음 |
| EX2 | 충족 | E "AC1 AC28 AC37 EX2", UT "AC9 EX2", "AC10 EX2" | |
| EX3 | 충족 | UT "AC8 EX3", E "AC7 … EX3" | |
| EX4 | 충족 | UT "AC43 EX4", E "AC43 AC45 EX4 …" | |
| EX5 | 충족 | UT "AC11 EX5", E "AC11 … EX5" | |
| EX6 | 충족 | UT "AC11 EX6" | |
| EX7 | 충족 | UT "AC11 EX7", E "AC11 AC13 AC15 EX5 EX7" | |
| EX8 | 충족 | UT "AC12 EX8 EX9", E "AC12 EX8" | |
| EX9 | 충족 | UT "AC12 EX8 EX9", UT "AC15 …" | |
| EX10 | 충족 | UT "AC17 EX10 …", E "AC17 EX10 EX26" | |
| EX11 | 충족 | UT "AC16 EX11 …", E "AC16 … EX11" | |
| EX12 | 충족 | UT "AC19 AC20 AC25 EX12", E "AC19 … EX12" | |
| EX13 | 충족 | UT "AC21 EX13", E "AC19 … EX13" | |
| EX14 | 충족 | UT "AC19 EX14", E "AC14 EX14 …", EV "B13 … EX14" | |
| EX15 | 충족 | UT "AC27 EX15", E "AC27 EX15" | |
| EX16 | 충족 | UT "AC44 EX16", E "… AC44 EX16" | |
| EX17 | 충족 | UT "AC10 EX17", E "AC10 AC30 AC33 EX17" | |
| EX18 | 충족 | UT "AC31 R12 EX18", E "AC31 EX18" | |
| EX19 | 충족 | E "AC41 EX19" | |
| EX20 | 충족 | UT "AC45 EX20 EX21" | |
| EX21 | 충족 | UT "AC45 EX20 EX21", E "AC43 AC45 …" | |
| EX22 | 충족 | UT "AC43 EX22", E "AC43 AC45 … EX22" | |
| EX23 | 충족 | E "AC7 AC8 AC46 EX3 EX23" | |
| EX24 | 충족 | UT "AC14 AC47 EX24", E "AC1 … EX2" | |
| EX25 | 충족 | E "AC16 AC34 AC47 EX11 EX25 EX27", UT "AC16 … EX25" | |
| EX26 | 충족 | E "AC17 EX10 EX26", UT "AC17 … EX26" | |
| EX27 | 충족 | E "AC16 … EX27", UT "AC15 … EX27" | |

### 6. 엣지 케이스·오류 처리

| 상황 | 판정 | 구현 위치 | 검증 테스트 |
|---|---|---|---|
| 빈 · 공백 주소로 읽기 | 충족 | lib `readGate`, `submitBlock` | UT "AC17 EX10 5.1", E "AC17 …" |
| GATE_CAND에 없는 주소 | 충족 | lib `readGate` | UT "AC12 …", E "AC12 EX8" |
| 유형과 읽기 결과 유형이 다름 | 충족 | lib `submitBlock` | UT "AC15 …" |
| 관리자 아닌 주소(0x7f00) | 충족 | lib `submitBlock` | E "AC11 AC13 AC15 EX5 EX7" |
| 등록 주소 · 검토 중 같은 주소 요청 | 충족 | lib `submitBlock` | UT "AC30 AC33", E "AC10 AC30 AC33 EX17" |
| 읽기 뒤 주소 고침 | 충족 | app `onRgAddrInput` | E "AC18", EC "AC18" |
| 읽기 뒤 유형 변경 | 충족 | app `onRgKind`, lib `nameAfterKind` | E "AC7 …", "AC43 AC45 …", EV "AC46 AC7 AC47" |
| 이름 빈 값 · 공백만 | 충족 | lib `submitBlock` | UT "AC16 …", E "AC16 …" |
| 이름 고친 직후 포커스 이동 없이 제출 | 충족 | app 제출 동작 재판정 | EV "AC34: 이름 칸 값이 input 이벤트 없이 …", EC "AC48" |
| 이름 IME 조합 | 충족 | app `onInput`, `onCompositionEnd` | E "AC34: IME …", EV "AC34" 3개, E "AC39" |
| 주소 IME 조합 | 충족 | app `onInput`(주소 칸은 조합 여부를 보지 않음) | EC "AC18: … IME 조합 중인 input에도 …" |
| 누르는 순간 재판정 실패 | 충족 | app 제출 동작 → `renderRgFoot` | EC "AC48" 2개, UC "AC48" 2개 |
| 이름 앞뒤 공백 | 충족 | lib `buildGateRequest` | UT "AC44 EX16" |
| 직접 입력 이름 중복 | 충족 | lib `submitBlock` | UT "AC30 AC33" |
| 기본 이름이 검토 중 요청 이름과 같음 | 충족 | lib `defaultGateName` | UT "AC10 EX17", E "AC10 AC30 AC33 EX17" |
| Submit 중복 클릭 | 충족 | app 제출 동작 | E "AC24", EV "AC24" 2개 |
| 비활성 Submit 속성 · 포커스 · 사유 | 충족 | view `rgFootHtml`, lib `submitBlock` | E "AC38 AC40", EV "AC40", EV "AC47 AC18" |
| Esc, 배경 클릭, Enter, 초기 포커스, 닫은 뒤 포커스 | 충족 | 공통 모달 | E "AC2 AC3 AC35 AC37", "AC36", "AC39", "AC1 …" |
| 새로 고침 · 화면 이동 | 충족 | 메모리 상태, 공통 위치 변경 처리 | E "AC41 EX19", "AC42" |
| HTML 특수문자 | 충족 | view `esc` | UT · E "AC27 EX15" |
| 역할: 세 역할 허용, lp 열기 · 제출 거절(사유 글자 없음), 권한 검사 먼저, 역할 변경 시 닫기 | 충족 | lib `canRegisterGate` · `submitGate`, app `onRegisterGate`, 공통 `setRole` | UT "AC31 …", UC "AC49" 3개(입력이 틀려도 denied 포함), EC "AC49" 2개, E "AC31 EX18", "AC32" |
| 체인 조회 실패 | 충족 | 모의 데이터 조회만 있음(스펙이 실패가 없다고 정함) | 해당 없음 |
| 닫고 다시 열기 | 충족 | app `onRegisterGate` | E "AC4" |

### 미결 질문 답변(Q1~Q26)

| 항목 | 판정 | 근거 |
|---|---|---|
| Q1 | 충족 | 1단계로 구현, 2단계 요소 없음 |
| Q2 | 충족 | 읽은 값 미표시(AC13), EX1-3 없음(AC5), 실패 주소 제출 허용(AC15) |
| Q3 | 충족 | AC17 |
| Q4 | 충족 | AC18 |
| Q5 | 충족 | AC9 |
| Q6 | 충족 | AC10, AC43, EX17 |
| Q7 | 충족 | AC30 |
| Q8 | 충족 | AC31, AC32, `submitGate` 권한 → 입력 순서 |
| Q9 | 충족 | 문구 프로토타입 그대로(EX1 일치) |
| Q10 | 충족 | 자동 확인 없음(AC13) |
| Q11 | 충족 | 전달 기능 없음, Vault 안내 문구만(AC26) |
| Q12 | 충족 | AC33 |
| Q13 | 충족 | AC44 |
| Q14 | 충족 | AC34 |
| Q15 | 충족 | AC35~AC39 |
| Q16 | 충족 | AC40 |
| Q17 | 충족 | AC41, AC42 |
| Q18 | 충족 | AC24 |
| Q19 | 충족 | AC43, AC45 |
| Q20 | 충족 | AC46 |
| Q21 | 충족 | AC47 |
| Q22 | 충족 | AC48 |
| Q23 | 충족 | AC49 |
| Q24 | 충족 | AC18(주소 칸 IME 조합 중 즉시 지움) |
| Q25 | 충족 | AC50 |
| Q26 | 충족 | AC28 id 이름, AC18 시점, AC47 시점 |

### 공통 기준(specs/_baseline.md)

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | `npm test` 1368개, `npm run e2e` 702개 전체 통과(직접 실행) |
| B2 | 충족 | `npm run lint`, `npm run typecheck` 통과(직접 실행) |
| B3 | 충족 | 기존 이벤트 처리 함수에는 RG 모달 id에만 걸리는 분기를 앞에 추가했을 뿐이다. 기존 테스트 통과. 아래 "기존 코드 수정" 참고 |
| B10 | 충족 | EV "B10 B11 R8 AC47: 폭 1280px …", EVC 1280px |
| B11 | 충족 | EV "… 폭 400px …", E "B11", EVC 400px |
| B12 | 충족 | E · EV · EC · EVC 각 흐름의 `errors` 빈 배열 검사 |
| B13 | 충족 | EV "B13 AC1 AC37 AC19 EX14", EV "B13 AC3", EC "AC48: 키보드(Enter)로 …" |
| B14 | 충족 | EV "B14"(라이트 · 다크, 4.5:1) |
| B20~B22 | 해당 없음 | API 변경 없음 |

## 인터페이스 불일치

없음. 5.2의 id 7개(`rg-kind`, `rg-name`, `rg-addr`, `rg-read`, `rg-cancel`, `rg-submit`, `rg-close`)가 그대로 쓰였고 `rg-close`는 열린 직후 공통 틀의 [✕]에 달린다. `rg-addr`는 주소 입력의 id이자 주소 줄의 class다(5.2 문구대로). 5.3 요청 필드(`type`, `target`, `summary`, `payload.kind/addr/name`)가 스펙과 같은 이름과 형식이다. 예시 데이터에 필드를 추가하지 않았다.

## 스펙 밖 변경

없음.
- 보조 id `rg-vault`, `rg-foot`(view `RG_IDS`)은 R8 배너와 R11 버튼 줄을 다시 그리기 위한 틀 요소이고 입력 컨트롤이 아니다.
- web/styles.css의 `.rg-*` 규칙은 R2 · AC50 배치와 B10 · B11을 위한 것이다.

## 기존 코드 수정

| 파일 위치 | 내용 | 동작 변화 |
|---|---|---|
| web/app.ts `onChange`(521~524줄) | `#modal-root` 안 `rg-kind` change를 먼저 받아 `onRgKind`로 보내는 분기 추가 | 기존 경로 변화 없음 |
| web/app.ts `onInput`(554~559줄) | `#modal-root` 안 `rg-addr` · `rg-name` input 분기 추가 | 기존 경로 변화 없음 |
| web/app.ts `onCompositionEnd`(580~583줄) | `rg-name` compositionend 분기 추가 | 기존 경로 변화 없음 |
| web/app.ts import(31줄) | `GATE_CAND` import 추가 | 없음 |
| e2e/mkt-004.test.ts AC34 테스트 | "[+ Register gate]를 눌러도 모달이 열리지 않는다" 검사를 지우고, 모달이 열려도 선택 · 주소가 바뀌지 않는지 검사하도록 바꿈 | [+ Register gate]가 모달을 여는 것은 이 스펙 R1 · AC1이 요구한 동작 변화다. MKT-004 AC34의 무동작 조건은 MKT-006 구현 전 상태를 정한 것이라 이 스펙이 대체한다. 선택 · 주소 불변 검사는 유지됐다 |

## 제외 항목 침범

없음. 자동 확인 표 · Pass · Fail 표시 · 판정에 따른 제출 차단 없음(lib `submitBlock`은 읽기 결과 값을 보지 않음), 게이트 해제 · 승인 처리 · STK 전달 · 실제 체인 조회 코드 없음, `gates`를 바꾸지 않음, [+ Register gate] 버튼 배치는 MKT-004 그대로(id로 누름만 받음).

## 스펙 질문

판정에 영향 없음.

1. lp 제출 거절(`denied`, AC49) 뒤의 포커스 위치를 스펙이 정하지 않았다. 재현: ops로 모달을 열고 "0xE62B"로 [Read from chain] → 모달을 연 채 역할 값만 lp로 바꿈(화면 조작으로는 AC32 때문에 닿지 않고 상태를 직접 바꿔야 한다) → [Submit] 클릭. 구현은 버튼 줄을 다시 그리고 포커스를 다시 그린 활성 [Submit]에 돌린다(app `renderRgFoot`). AC48(입력 재판정 실패)은 `rg-addr`로 옮기라고 정했지만 권한 거절은 정하지 않았다. 같은 상태에서 입력이 맞지 않으면(읽기 전) [Submit]이 비활성이라 제출이 일어나지 않고 입력 사유 글자 "Read from chain first"는 남는다. AC49 "사유 글자는 보이지 않는다"가 권한 사유만 뜻하는지도 정하면 좋다.
2. 이름 · 주소 칸에 길이 상한이 없다. 5.1 "어떤 문자열이든 예외 없이 받는다"와 맞으므로 확인만 필요하다.

## 사람 확인 요청

없음. 화면 배치(AC50)와 폭 · 대비 기준은 E2E가 실제 브라우저의 위치 · 계산 값으로 확인한다.

## 변이 분류 이의

없음. verify-report.md "다" 목록(view 58줄 `'noop'`, app 554 · 580 · 1183 · 1189 · 1196 · 1202(id 63) · 1207 · 1216 · 1218 · 1230 · 1231 · 1236 · 1243 · 1253 · 1261줄)을 코드에서 직접 확인했다. `rg-kind` change는 `onChange`가 `runOn` 전에 처리하고 돌아가므로 `data-on`이 읽히지 않는다. 554 · 580 조건이 넓어져 다른 모달 입력이 들어와도 `rgOpen()`이 null이라 아무것도 하지 않고, 원래 경로도 모달 입력은 `[data-filters]` 밖이라(`data-filters`는 web/views의 화면 필터에만 있음) 아무것도 하지 않는다. 나머지 방어 조건은 RG 모달이 열려 `rg`와 해당 DOM이 있을 때만 그 줄에 도달한다. 결과가 달라지는 입력을 찾지 못했다. "나" 1건(app 1202 id 65)은 위 스펙 질문 1과 같다.

## 검증 agent에게 요청할 사항

없음

## 개발 agent에게 요청할 수정 사항

없음
