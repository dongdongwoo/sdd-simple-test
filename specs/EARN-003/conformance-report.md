판정: PASS
회차: 1
차수: 0

# EARN-003 정합 체크 리포트

대조 범위: `git diff main...HEAD -- . ':(exclude)specs'` (12개 파일). 코드와 테스트를 직접 읽어 판단했고, 직접 실행한 결과는 `npm test` 1248 통과, `npm run lint`(tsc) 통과, `npm run e2e` 609 통과다.

약칭
- lib = `web/lib/registerVault.ts`, view = `web/views/registerVault.ts`, app = `web/app.ts`(EARN-003 블록 723~800행, `onInput` 540~543행)
- UT = `test/earn-003.test.ts`, UV = `test/earn-003-verify.test.ts`, E2E = `e2e/earn-003.test.ts`, EV = `e2e/earn-003-verify.test.ts`

## 대조표

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | view `rvBody`, `rvFootHtml`, lib `RV_TEXT`, 공통 `modalFrame`(✕) | UT "AC1 AC24", E2E "AC38 AC1 AC12…", UV "AC1 AC12 AC31 AC37" | 제목, ✕, 라벨과 `*`, 빈 값 `va`, placeholder "0x…", 버튼 셋, 배너·`vn` 없음을 확인한다 |
| AC2 | 충족 | Cancel `data-modal="cancel"` → app `closeModalInternal` | E2E "AC2 AC3 AC32 AC33 EX12", EV "AC2 AC3 AC32 AC33" | 읽기 전·후 Cancel 뒤 요청 1, seq 13, 감사 0, 모달 닫힘 |
| AC3 | 충족 | 공통 모달 ✕ `data-modal="close"` | 같은 테스트 | ✕(읽기 후, 실패 후) 뒤 데이터 그대로 |
| AC4 | 충족 | app `registerAction(EARN_ACTIONS.register)`에서 `rv` 새로 만듦 | E2E "AC16~AC22…"(제출 뒤 다시 열기), EV "AC4 AC11" | 다시 열면 배너·`vn` 없고 Submit 비활성 |
| AC5 | 충족 | lib `matchChainKey` | UT "AC5 AC6 EX1…", UV "AC5 AC6 AC7 불변식", "AC5: CHAIN 키 앞 6자…" | trim, 앞 6자, 소문자 비교 |
| AC6 | 충족 | app rv-read `box.value = r.key` | E2E "AC5 AC6 AC8…"(`'  0X9B2D  '` → "0x9b2d…c7e1") | 주소 칸 값이 키 전체 |
| AC7 | 충족 | lib `readChain` none, view `banner bad`, app `box.value = r.addr` | UT "AC7 EX5…", "AC7: 실패 결과는 bad 배너", E2E "AC7 AC9 AC40 EX5" | 문구, `bad`, 입력 칸 없음, 비활성, 주소 칸 trim 값 |
| AC8 | 충족 | lib `readBannerText` → `vaultGateText` | UT "AC8 EX1 EX2 EX3", "AC8: gates에 없는 vg…", "AC8: neu 색조" | 문구 전체, not set, 미등록 표기, kind/st 무시 |
| AC9 | 충족 | app `renderRv` | E2E "AC7 AC9 AC40 EX5" | 실패 뒤 성공 배너 1개, `neu`, 활성 |
| AC10 | 충족 | view 전 값 `esc()` | UT "AC10", UV "AC10: asset, curator…", E2E "AC10" | 특수 문자가 글자 그대로 |
| AC11 | 충족 | view `rvResultHtml`, app 열 때 `plainNumber(state.data.globals.minLend)` | UT "AC11 AC24 EX14", E2E "AC11 (Q26)"(minLend 25000), EV "AC4 AC11", UV "AC11 AC28" | 라벨·필수 표시, `type="text"` `inputmode="decimal"`, On/Off 순서와 On, 여는 시점의 minLend |
| AC12 | 충족 | view `rvFootHtml(null)` disabled | UT "AC12 AC31 EX26", E2E 첫 테스트 | 막 연 상태 비활성 |
| AC13 | 충족 | view `rvFootHtml` 읽기 성공이면 활성(`ok`, `vg` 보지 않음) | UT "AC13 AC31 EX26"(세 키), E2E "AC7 AC9…"(0x33aa 활성) | `ok=false`, `vg=null`이어도 활성 |
| AC14 | 충족 | lib `buildRegister` 첫 검사 `normalizeName` | UT "AC14 EX11 EX17", UV "AC14 불변식", "AC14 AC15", E2E "AC14 AC15 AC40" | 문구 하나, 모달 유지, 데이터 불변, Min Deposit과 무관 |
| AC15 | 충족 | `parseMinDeposit`(web/lib/vault.ts 기존 함수 재사용) | UT "AC15 EX15 EX24", "AC15 AC19 AC20 EX16 EX23", UV "AC15 불변식" 두 건, "AC15 EX24", EV "AC15 AC19 AC20 EX23 EX24" | 정규식 `^(0|[1-9][0-9]*)(?:\.([0-9]{1,6}))?$`와 `>0`이 스펙 규칙과 같고, 거절·통과 목록 모두 확인 |
| AC16 | 충족 | 공통 `newReq` → `createRequest`(unshift) | UT "AC16…EX8"(나머지 순서 deepEqual), "AC16 AC17 AC21 EX10 EX22" | 길이 +1, 맨 앞, 기존 그대로 |
| AC17 | 충족 | 공통 `createRequest` | UT EX8, UV "AC17" | 4자리 0 채움, seq +1 |
| AC18 | 충족 | 공통 `createRequest`/`now` | UT "AC18", UV "AC18 AC21" 경계, E2E 정규식 `11-17 08:[0-5][0-9]` | type, by, status, at |
| AC19 | 충족 | lib `buildRegister` summary, `normalizeName` | UT EX9, EX18, EX23 케이스, UV "AC19 AC20 불변식" | target 정리, summary 천 단위·소수 자릿수 |
| AC20 | 충족 | lib `buildRegister` payload, `allocPayload` | UT EX8 deepEqual, EX9, "AC20: alloc 꼬리…", UV "AC20 불변식", "AC20: 괄호 꼬리는 끝의 것만" | 필드 7개 값, CHAIN 불변 |
| AC21 | 충족 | 공통 `addAudit`, `requestCreatedAction`(RT label "Vault registration") | UT EX8 감사 deepEqual, EX10 | action, target, reason, who, role, at |
| AC22 | 충족 | app `newReq` 토스트 → `closeModalInternal(true)` | E2E "AC16~AC22 AC26 AC33 EX8" | 토스트 문구, 모달 닫힘 |
| AC23 | 충족 | view에 자동 확인 표 없음 | UT "AC23" | 세 키 모두 Auto check/Pass/Fail/table 없음 |
| AC24 | 충족 | view `RV_IDS` | UT "AC1 AC24", "AC11 AC24 EX14" | va, vn, vm, vx |
| AC25 | 충족 | 기존 APR-002 `applyRequest`(review.ts) | UT "AC25 AC39 EX27", "AC25: vg가 있는 요청…", EV "AC25 AC39 EX27"(Earn 목록 행 +1) | id VLT-003, newDep, Active, tvl 0, exposed, curator, alloc, name/addr/min |
| AC26 | 충족 | app 제출 뒤 모달 닫힘 | E2E "AC16~AC22 AC26…"(같은 버튼 두 번 click) | 요청 2, seq 14, 감사 1 |
| AC27 | 충족 | app `onInput` → `onRvAddrInput` | E2E "AC27 AC40 EX19 EX25" | 성공 뒤·실패 뒤 모두 즉시 지움, 비활성, 이유 글자 |
| AC28 | 충족 | app `captureRvFields`, `RvState.fields` | E2E "AC28 EX20"(세 경로), UT "AC28 EX20" | 바꾼 값 유지 |
| AC29 | 충족 | 제출 경로(`buildRegister`, 공통 `newReq`)가 `vaults`·기존 요청을 읽지 않음 | UT "AC29 EX21 EX22", AC30 테스트(이름 "Hanwha Earn Vault" = VLT-001) | In Review 같은 주소·같은 이름, 기존 볼트 이름 모두 통과. "이미 `vaults`에 있는 주소" 조건은 직접 테스트가 없으나 제출 경로 함수 인자에 `vaults`가 없어 코드로 확인했다 |
| AC30 | 충족 | 역할 검사 없음, 공통 `newReq` | UT "AC30 EX21", EV "AC30 EX21"(appr, co) | by, who, role |
| AC31 | 충족 | view `rvFootHtml` `disabled`와 `<span class="why">` | UT "AC12 AC31", "AC13 AC31", E2E "AC31 AC33"(Tab 제외), "AC27…EX25" | disabled 속성, Tab 제외, 바로 왼쪽 글자, 활성이면 없음 |
| AC32 | 충족 | 공통 `onKeydown` Escape, 오버레이 클릭 처리 없음 | E2E "AC2 AC3 AC32 AC33 EX12"(5,5 클릭 뒤 값 유지) | Escape = Cancel, 바깥 클릭 무동작 |
| AC33 | 충족 | 공통 `showModal` 첫 포커스, `trapTab`, `closeModalInternal(true)` | E2E 첫 테스트(포커스 va), "AC31 AC33", 닫기 테스트들(포커스 earn-register), 제출 테스트 | 네 가지 닫기 모두 복귀 확인 |
| AC34 | 충족 | 공통 `onKeydown` 모달 안 input Enter `preventDefault`, 1053행 모달이면 무시 | E2E "AC34", EV "AC34"(isComposing) | 읽기·제출·토스트 없음, 데이터 불변 |
| AC35 | 충족 | view `maxlength="500"`, `normalizeName`이 U+200B 보존 | UT "AC35: vn에 maxlength", "AC35: U+200B", E2E "AC35" | 600자 → 500자, U+200B 그대로 |
| AC36 | 충족 | 메모리 state, `onLocation` → `closeModalInternal` | E2E "AC36" | 주소 변경·새로 고침 때 닫힘, 새로 고침 뒤 초기값 |
| AC37 | 충족 | lib `RV_TEXT.addrHelp`, view `field(... help)` | UT "AC37", E2E 첫 테스트 | 2단계 문장 없음, 도움말 있음 |
| AC38 | 충족 | web/views/earn.ts `action: EARN_ACTIONS.register`, app 등록 동작 | UT "AC38", E2E 첫 테스트, earn-001 고친 테스트 | 버튼으로 모달 열림 |
| AC39 | 충족 | web/lib/review.ts `vg: p['vg'] === null ? null : s('vg')` | UT "AC25 AC39 EX27", EV "AC25 AC39 EX27"(상세 "not set", "null" 없음) | null 유지, 표시 "not set" |
| AC40 | 충족 | app `renderRv` 포커스 복원, 거절 때 다시 그리지 않음 | E2E "AC7 AC9 AC40"(rv-read 유지), "AC27 AC40"(va), "AC14 AC15 AC40"(rv-submit), EV "AC40" 두 건(비활성 Submit → va, vm 유지) | 직전 컨트롤, 비활성이면 va |

### 4.1 예시

| 항목 | 판정 | 검증 테스트 | 근거 |
|---|---|---|---|
| EX1 | 충족 | UT AC5/AC8/AC13, E2E "AC5 AC6 AC8…" | 키, 배너, 활성 |
| EX2 | 충족 | UT AC5/AC8, E2E AC28("0x22ff" 읽기 배너) | 키 "0x22ff…0a10", 배너 |
| EX3 | 충족 | UT AC8, AC13 | 배너 "not set", 활성 |
| EX4 | 충족 | UT AC5, E2E "AC5 AC6…" | 공백·대문자 |
| EX5 | 충족 | UT AC7, E2E "AC7 AC9 AC40 EX5" | 실패, 주소 칸 "0x9b2" |
| EX6 | 충족 | UT AC7 | addr "0x1234abcd" |
| EX7 | 충족 | UT AC7 | 빈 값 실패 |
| EX8 | 충족 | UT "AC16…EX8", E2E "AC16~AC22…" | 요청·감사·seq·토스트·닫힘 |
| EX9 | 충족 | UT "AC19 AC20 EX9", EV "EX9 EX10…" | summary, payload |
| EX10 | 충족 | UT "AC16 AC17 AC21 EX10 EX22", EV "EX9 EX10…" | 순서, payload, seq 15, 감사 2 |
| EX11 | 충족 | UT AC14, E2E AC14 | |
| EX12 | 충족 | E2E "AC2 AC3 AC32 AC33 EX12" | |
| EX13 | 충족 | UT AC7 | addr "0x1234" |
| EX14 | 충족 | E2E 첫 두 테스트 | 빈 주소, 포커스 va, 초기값, 라벨 |
| EX15 | 충족 | UT "AC15 EX15 EX24" | 일곱 값 모두 |
| EX16 | 충족 | UT "AC15 AC19 AC20 EX16 EX23" | 1.123456, 99999999999 |
| EX17 | 충족 | UT AC14(`'   '`, `'0'`) | |
| EX18 | 충족 | UT "AC19 AC20 EX18" | "Vault  Z" |
| EX19 | 충족 | E2E "AC27 AC40 EX19 EX25" | 주소 칸 "0x9b2d…c7e1x" |
| EX20 | 충족 | E2E "AC28 EX20" | |
| EX21 | 충족 | UT "AC30 EX21", EV AC30 | REQ-L-0013, by appr, Sara Kim, Approver |
| EX22 | 충족 | UT "AC29…", "AC16 AC17 AC21 EX10 EX22" | REQ-L-0014 생성. `buildRegister`가 결정적이라 addr·target은 EX8 검사와 같은 경로 |
| EX23 | 충족 | UT "AC15 AC19 AC20 EX16 EX23", EV | 다섯 값과 summary 끝 |
| EX24 | 충족 | UT "AC15 EX15 EX24", EV | 여섯 값 거절 |
| EX25 | 충족 | E2E "AC27 AC40 EX19 EX25" | |
| EX26 | 충족 | UT AC12/AC13, E2E 첫 두 테스트 | |
| EX27 | 충족 | UT "AC25 AC39 EX27", EV "AC25 AC39 EX27" | |

### 6. 엣지 케이스·오류 처리

| 행 | 판정 | 근거 |
|---|---|---|
| 주소 칸 비었거나 불일치 | 충족 | AC7, EX7, EX13 테스트 |
| 앞뒤 공백, 대문자 | 충족 | AC5, EX4 테스트 |
| `ok` = false | 충족 | AC13 테스트(0x22ff 활성) |
| `vg` = null | 충족 | AC8, AC13 테스트(0x33aa "not set", 활성) |
| Display Name 비었거나 공백뿐 | 충족 | AC14 테스트 |
| Min Deposit 규칙 밖, 둘 다 틀림 | 충족 | AC15, EX15, EX17, EX24 테스트 |
| 읽기 뒤 주소 수정 | 충족 | AC27 E2E |
| 이미 있는 주소, In Review 같은 주소 | 충족 | AC29 테스트, 제출 경로에 중복 검사 없음 |
| 권한(ops, appr, co) | 충족 | AC30 UT, EV |
| `appr`가 올린 요청 | 충족 | 요청 생성은 AC30 테스트. APR-002의 자기 요청 승인 금지 코드는 diff에서 바뀌지 않았다(review.ts 변경은 `vg` 한 줄과 타입뿐) |
| `vg` null 요청 승인 반영 | 충족 | AC39 UT, EV |
| 외부 호출 실패 | 충족 | 체인 읽기는 `CHAIN` 조회(lib `readChain`)뿐이라 호출 실패 경로가 없다 |
| 중복 제출 | 충족 | AC26 E2E |
| 다시 읽기 때 입력 유지 | 충족 | AC28 E2E |
| 긴 이름, 폭 없는 문자, 같은 이름 | 충족 | AC35, AC29 테스트 |
| 비활성 Submit 포커스·키보드 | 충족 | AC31 E2E |
| Enter, 조합 중 Enter, Escape, 바깥 클릭 | 충족 | AC32, AC34 E2E, EV |
| 다시 그림 뒤 포커스 | 충족 | AC40 E2E, EV |
| 새로 고침, 메뉴 이동 | 충족 | AC36 E2E |
| HTML 특수 문자 | 충족 | AC10 UT, UV, E2E |

### 공통 기준(specs/_baseline.md)

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | `npm test` 1248 통과, `npm run e2e` 609 통과(직접 실행) |
| B2 | 충족 | `npm run lint`(tsc --noEmit) 통과 |
| B3 | 충족 | 기존 테스트 통과. 바뀐 기존 동작은 스펙이 요구한 EARN-001 AC27(Q24)과 APR-002 `vg` 한 줄(Q25)뿐 |
| B10 | 충족 | EV "B10 B11"(1280px) |
| B11 | 충족 | E2E "B11", EV "B10 B11"(400px) |
| B12 | 충족 | E2E 각 테스트의 `errors` 빈 배열 단언 |
| B13 | 충족 | EV "B13 AC33 AC40"(키보드만으로 열기·읽기·입력·Expose 변경·제출) |
| B14 | 충족 | EV "B14"(라이트·다크 4.5:1) |
| B20~B22 | 해당 없음 | API 없음. 금액 계산 없음(`payload.min`은 입력을 숫자로 바꾼 값을 그대로 담는다) |

### 미결 질문(답이 적힌 행)

| 질문 | 판정 | 근거 |
|---|---|---|
| Q1 | 충족 | AC14, AC15, AC19, AC20 |
| Q2 | 충족 | AC37 |
| Q3 | 충족 | AC8 |
| Q4 | 충족 | AC1, AC11 |
| Q5 | 충족 | AC27 |
| Q6 | 충족 | AC29 |
| Q7 | 충족 | AC30 |
| Q8 | 충족 | AC18, AC21 |
| Q9 | 충족 | AC20, AC25 |
| Q10 | 충족 | 배너에 `vg` 표시, `payload.vg` 전달. 게이트 동기화 코드 없음 |
| Q11 | 충족 | AC11 라벨 "Min Deposit" |
| Q12 | 충족 | AC31 |
| Q13 | 충족 | AC32~AC34 |
| Q14 | 충족 | AC28 |
| Q15 | 충족 | AC19, AC29, AC35 |
| Q16 | 충족 | AC36 |
| Q17 | 충족 | AC20 alloc |
| Q18 | 충족 | AC37 |
| Q19 | 충족 | AC31 |
| Q20 | 충족 | AC15, AC19 |
| Q21 | 충족 | AC27 |
| Q22 | 충족 | AC11 `type="text"`, `inputmode="decimal"` |
| Q23 | 충족 | APR-002 규칙 코드 변경 없음 |
| Q24 | 충족 | AC38, earn-001 테스트 수정 범위(아래 "기존 코드 수정") |
| Q25 | 충족 | AC39 |
| Q26 | 충족 | AC11(여는 시점 minLend), AC40 |

## 인터페이스 불일치

없음. `vault_register` 요청의 `id`, `type`, `target`, `summary`, `payload.{addr, vg, name, min, expose, curator, alloc}`, `by`, `at`, `status`가 5장 표와 같은 이름과 형식이다(UT EX8 deepEqual). 컨트롤 id `va`, `vn`(maxlength 500), `vm`(text, decimal), `vx`가 5장과 같다. `CHAIN`, `globals.minLend`, `gates`는 읽기만 한다.

## 스펙 밖 변경

없음.

- `web/styles.css` 추가 규칙(.rv-addr, .rv-result, .rv-banner, .rv-fields, `.modal .mf .why`)은 모달 배치와 B10·B11을 위한 것이다.
- 버튼 id `rv-read`, `rv-submit`과 영역 id `rv-result`, `rv-foot`는 스펙이 정하지 않은 구현 세부지만 입력 컨트롤이 아니고 스펙 동작을 바꾸지 않는다.
- lib `RegisterOutcome.field`는 쓰이지 않는 값이고 동작을 바꾸지 않는다.

## 기존 코드 수정

| 위치 | 내용 | 동작 변화 |
|---|---|---|
| web/app.ts `onInput`(540~543행) | 모달 안 `va` 입력이면 `onRvAddrInput`을 부르고 끝내는 분기를 앞에 더함 | 다른 입력에는 없음(`va` id는 이 모달에만 있다). AC27 구현 |
| web/views/earn.ts `earnHtml`, `EARN_ACTIONS` | [+ Register vault]에 `data-action="earn-register"` | 있음. 스펙이 요구한 변경(R14, AC38, Q24) |
| web/lib/review.ts `applyRequest`의 `vault_register` `vg` 줄, `RvVault.vg` 타입 | `payload.vg`가 null이면 null | 있음. 스펙이 요구한 변경(AC39, Q25) |
| test/earn-001.test.ts "AC1" 테스트 | 버튼 HTML 정규식에 `data-action="earn-register"`를 더함 | 테스트 단언 변경. "아무 일도 없다" 단언은 아니지만 같은 버튼에 동작 속성이 붙어 깨지는 HTML 일치 단언이라 Q24 변경의 직접 결과다 |
| test/earn-001.test.ts "AC27" 테스트 | `data-action` 없음 → 있음 | Q24가 허용한 "아무 일도 없다" 단언 수정 |
| e2e/earn-001.test.ts "AC27" 테스트 | 모달 빈 값 → 모달 제목 "Register vault", 반복마다 Escape로 닫기 | Q24가 허용한 수정. 주소·토스트·이력 단언은 그대로 |

## 제외 항목 침범

없음. 자동 확인 표와 그 결과에 따른 비활성(2단계), 승인 처리 본체(`vg` 한 줄 제외), 승인 확인 항목 표시, Vault 조건 변경, 게이트 등록·동기화, 실제 체인 조회 모두 diff에 없다.

## 스펙 질문

판정에 영향 없음.

1. (AC15, AC19, AC20) 정밀도를 넘는 큰 Min Deposit("9007199254740993", 소수부가 긴 큰 수, 아주 긴 정수부 → Infinity)도 형식 규칙을 통과해 `payload.min`과 summary가 입력과 다른 수로 저장된다. 상한이 없다는 규칙(Q1 D43)과 별개로 이런 값을 거절할지 정해 주세요.
2. (AC11) `globals.minLend`가 소수 7자리 이상이면 초기값이 그대로 제출 때 거절된다. 그런 데이터가 생길 수 있는지, 초기값 표기를 어떻게 할지 정해 주세요.
3. (AC20) "끝의 괄호 꼬리"가 앞 공백 없이 붙은 경우("X(registered)")의 처리는 스펙이 정하지 않았다. 현재 `CHAIN` 데이터에는 그런 값이 없다.

## 사람 확인 요청

없음. 화면 항목(B10, B11, B13, B14 포함)은 실제 Chrome E2E로 확인됐다.

## 변이 분류 이의

없음. verify-report.md의 "다" 26건을 코드에서 확인했다.
- lib 54~55행 4건: `key`가 `Object.keys(chain)`에서 오므로 entry가 늘 있어 같다.
- lib 67:55 `\s*` → `\S*`, `\s` 2건: 앞 공백 없는 괄호 꼬리에서는 결과가 달라지지만, 함수는 고정 모의 데이터 `CHAIN`의 `alloc`으로만 불리고(5.1) 그 값의 꼬리 앞에는 모두 공백이 있어 앱에서 닿는 입력으로는 같다. 앞 공백이 없는 꼬리 처리는 스펙이 정하지 않았다(스펙 질문 3).
- view 57:5, 68:105, app 733·750·754·755·761·768·774·788행: 설명대로 DOM, 활성 여부, 포커스, 데이터가 같다.

## 검증 agent에게 요청할 사항

없음. (참고: AC29의 "이미 `vaults`의 `addr`에 있는 주소" 조건을 직접 만드는 테스트는 없다. 제출 경로가 `vaults`를 읽지 않아 판정에는 영향이 없다.)

## 개발 agent에게 요청할 수정 사항

없음.
