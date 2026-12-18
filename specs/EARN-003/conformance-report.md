판정: PASS
회차: 1
차수: 1

# EARN-003 정합 체크 리포트 (보강 차수 1)

대조 범위: `git diff main...HEAD -- . ':(exclude)specs'` (14개 파일). 새 스펙(AC1~AC49, EX1~EX30, 6장 전체, Q1~Q35) 전체를 기준으로 다시 썼다. 이전 차수 정합 체크(63b73a1) 뒤로 제품 코드(`web/`)는 바뀌지 않았고 테스트 파일만 늘었다(`test/earn-003-change.test.ts`, `e2e/earn-003-change.test.ts` 신규, `test/earn-003-verify.test.ts`에 AC49 테스트 2개 추가). 코드와 테스트를 직접 읽어 판단했고, 직접 실행한 결과는 `npm test` 1256 통과, `npm run lint`(tsc) 통과, `npm run e2e` 616 통과다.

약칭
- lib = `web/lib/registerVault.ts`, view = `web/views/registerVault.ts`, app = `web/app.ts`(EARN-003 블록 723~800행, `onInput` 540~543행)
- UT = `test/earn-003.test.ts`, UV = `test/earn-003-verify.test.ts`, UC = `test/earn-003-change.test.ts`
- E2E = `e2e/earn-003.test.ts`, EV = `e2e/earn-003-verify.test.ts`, EC = `e2e/earn-003-change.test.ts`

## 대조표

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | view `rvBody`, `rvFootHtml`, lib `RV_TEXT`, 공통 `modalFrame`(✕) | UT "AC1 AC24", E2E "AC38 AC1 AC12…", UV "AC1 AC12 AC31 AC37" | 제목, ✕, 라벨과 `*`, 빈 값 `va`, placeholder "0x…", 버튼 셋, 배너·`vn` 없음 |
| AC2 | 충족 | Cancel `data-modal="cancel"` → app `closeModalInternal` | E2E "AC2 AC3 AC32 AC33 EX12", EV "AC2 AC3 AC32 AC33" | 읽기 전·후 Cancel 뒤 요청 1, seq 13, 감사 0, 모달 닫힘 |
| AC3 | 충족 | 공통 모달 ✕ `data-modal="close"` | 같은 테스트 | ✕ 뒤 데이터 그대로 |
| AC4 | 충족 | app `registerAction(EARN_ACTIONS.register)`에서 `rv`를 새로 만듦 | E2E "AC16~AC22…"(제출 뒤 다시 열기), EV "AC4 AC11" | 다시 열면 배너·`vn` 없고 Submit 비활성 |
| AC5 | 충족 | lib `matchChainKey` | UT "AC5 AC6 EX1…", UV "AC5 AC6 AC7 불변식" | trim, 앞 6자, 소문자 비교 |
| AC6 | 충족 | app rv-read `box.value = r.key` | E2E "AC5 AC6 AC8…", EC "AC43"(성공 때 "0x9b2d…c7e1") | 주소 칸 값이 키 전체 |
| AC7 | 충족 | lib `readChain` none, view `banner bad`, app `box.value = r.addr` | UT "AC7 EX5…", E2E "AC7 AC9 AC40 EX5" | 문구, `bad`, 입력 칸 없음, 비활성, 주소 칸 trim 값 |
| AC8 | 충족 | lib `readBannerText` → `vaultGateText` | UT "AC8 EX1 EX2 EX3", "AC8: gates에 없는 vg…", "AC8: neu 색조" | 문구 전체, not set, 미등록 표기, kind/st 무시 |
| AC9 | 충족 | app `renderRv` | E2E "AC7 AC9 AC40 EX5" | 실패 뒤 성공 배너, 입력 칸, 활성 |
| AC10 | 충족 | view 전 값 `esc()` | UT "AC10", UV "AC10…", E2E "AC10" | 특수 문자가 글자 그대로 |
| AC11 | 충족 | view `rvResultHtml`, app 열 때 `plainNumber(state.data.globals.minLend)` | UT "AC11 AC24 EX14", E2E "AC11 (Q26)", EV "AC4 AC11" | 라벨·필수 표시, `type="text"` `inputmode="decimal"`, On/Off 순서와 On, 여는 시점의 minLend |
| AC12 | 충족 | view `rvFootHtml(null)` disabled | UT "AC12 AC31 EX26", E2E 첫 테스트 | 막 연 상태 비활성 |
| AC13 | 충족 | view `rvFootHtml` 읽기 성공이면 활성(`ok`, `vg` 보지 않음) | UT "AC13 AC31 EX26"(세 키), E2E "AC7 AC9…" | `ok=false`, `vg=null`이어도 활성 |
| AC14 | 충족 | lib `buildRegister` 첫 검사 `normalizeName` | UT "AC14 EX11 EX17", UV "AC14 불변식", E2E "AC14 AC15 AC40", EC "AC42" | 문구 하나, 모달 유지, 데이터 불변, Min Deposit과 무관 |
| AC15 | 충족 | `parseMinDeposit`(web/lib/vault.ts 기존 함수 재사용) | UT "AC15 EX15 EX24", "AC15 AC19 AC20 EX16 EX23", UV "AC15 불변식", EV "AC15 AC19 AC20 EX23 EX24" | 정규식 `^(0|[1-9][0-9]*)(?:\.([0-9]{1,6}))?$`와 `>0`이 스펙 규칙과 같고, 거절·통과 목록 모두 확인 |
| AC16 | 충족 | 공통 `newReq` → `createRequest`(unshift) | UT "AC16…EX8", "AC16 AC17 AC21 EX10 EX22" | 길이 +1, 맨 앞, 기존 그대로 |
| AC17 | 충족 | 공통 `createRequest` | UT EX8, UV "AC17" | 4자리 0 채움, seq +1 |
| AC18 | 충족 | 공통 `createRequest`/`now` | UT "AC18", UV "AC18 AC21", E2E `11-17 08:[0-5][0-9]` | type, by, status, at |
| AC19 | 충족 | lib `buildRegister` summary, `normalizeName` | UT EX9, EX18, EX23, UV "AC19 AC20 불변식" | target 정리, summary 천 단위·소수 자릿수 |
| AC20 | 충족 | lib `buildRegister` payload, `allocPayload` | UT EX8 deepEqual, EX9, UV "AC20 불변식" | 필드 7개 값, CHAIN 불변 |
| AC21 | 충족 | 공통 `addAudit`, `requestCreatedAction` | UT EX8 감사 deepEqual, EX10 | action, target, reason, who, role, at |
| AC22 | 충족 | app `newReq` 토스트 → `closeModalInternal(true)` | E2E "AC16~AC22 AC26 AC33 EX8" | 토스트 문구, 모달 닫힘 |
| AC23 | 충족 | view에 자동 확인 표 없음 | UT "AC23" | 세 키 모두 Auto check/Pass/Fail 없음 |
| AC24 | 충족 | view `RV_IDS` | UT "AC1 AC24", "AC11 AC24 EX14" | va, vn, vm, vx |
| AC25 | 충족 | 기존 APR-002 `applyRequest`(review.ts) | UT "AC25 AC39 EX27", EV "AC25 AC39 EX27" | id, newDep, Active, tvl 0, exposed, curator, alloc, name/addr/min, Earn 목록 +1 |
| AC26 | 충족 | app 제출 뒤 모달 닫힘 | E2E "AC16~AC22 AC26…" | 요청 2, seq 14, 감사 1 |
| AC27 | 충족 | app `onInput` → `onRvAddrInput` | E2E "AC27 AC40 EX19 EX25", EC "AC43" | 성공 뒤·실패 뒤 모두 즉시 지움, 비활성, 이유 글자 |
| AC28 | 충족 | app `captureRvFields`, `RvState.fields` | E2E "AC28 EX20"(세 경로), UT "AC28 EX20" | 바꾼 값 유지 |
| AC29 | 충족 | 제출 경로(`buildRegister`, 공통 `newReq`)가 `vaults`·기존 요청을 읽지 않음 | UT "AC29 EX21 EX22", "AC30 EX21"(VLT-001과 같은 이름) | In Review 같은 주소·같은 이름, 기존 볼트 이름 통과. "이미 `vaults`에 있는 주소"는 제출 경로 함수 인자에 `vaults`가 없어 코드로 확인 |
| AC30 | 충족 | 역할 검사 없음, 공통 `newReq` | UT "AC30 EX21", EV "AC30 EX21"(appr, co) | by, who, role |
| AC31 | 충족 | view `rvFootHtml` `disabled`와 `<span class="why">` | UT "AC12 AC31", "AC13 AC31", E2E "AC31 AC33", "AC27…EX25" | disabled, Tab 제외, 바로 왼쪽 글자, 활성이면 없음 |
| AC32 | 충족 | 공통 `onKeydown` Escape, 오버레이 클릭 처리 없음 | E2E "AC2 AC3 AC32 AC33 EX12" | Escape = Cancel, 바깥 클릭 무동작 |
| AC33 | 충족 | 공통 `showModal` 첫 포커스, `trapTab`, `closeModalInternal(true)` | E2E 첫 테스트, "AC31 AC33", 닫기·제출 테스트 | 첫 포커스 va, 가두기, 네 가지 닫기 모두 복귀 |
| AC34 | 충족 | 공통 `onKeydown` 모달 안 input Enter 무시 | E2E "AC34", EV "AC34"(isComposing) | 읽기·제출·토스트 없음, 데이터 불변 |
| AC35 | 충족 | view `maxlength="500"`, `normalizeName`이 U+200B 보존 | UT "AC35…" 두 건, E2E "AC35" | 600자 → 500자, U+200B 그대로 |
| AC36 | 충족 | 메모리 state, `onLocation` → `closeModalInternal` | E2E "AC36" | 주소 변경·새로 고침 때 닫힘, 새로 고침 뒤 초기값 |
| AC37 | 충족 | lib `RV_TEXT.addrHelp`, view `field(... help)` | UT "AC37", E2E 첫 테스트 | 2단계 문장 없음, 도움말 있음 |
| AC38 | 충족 | web/views/earn.ts `action: EARN_ACTIONS.register`, app 등록 동작 | UT "AC38", E2E 첫 테스트, earn-001 고친 테스트 | 버튼으로 모달 열림 |
| AC39 | 충족 | web/lib/review.ts `vg: p['vg'] === null ? null : s('vg')` | UT "AC25 AC39 EX27", EV "AC25 AC39 EX27" | null 유지, EARN-004 표시 "not set" |
| AC40 | 충족 | app `renderRv` 포커스 복원, 거절 때 `renderRv`를 부르지 않음 | E2E "AC7 AC9 AC40"(rv-read 유지), "AC27 AC40"(va), "AC14 AC15 AC40", EV "AC40" 두 건, EC "AC42" | 직전 컨트롤, 비활성이면 va, 거절 때 다시 그리지 않음 |
| AC41 | 충족 | `parseMinDeposit`에 상한·정밀도 검사 없음, `fmt`의 Infinity "∞" | UC "AC41 EX28", "AC41: 앞뒤 공백…", EC "AC41 EX28" | 세 값 모두 요청 생성, `payload.min` 12345678901.123455 / 9007199254740992 / Infinity, summary 끝 "min 12,345,678,901.123455" / "min 9,007,199,254,740,992" / "min ∞" |
| AC42 | 충족 | app rv-submit `invalid`면 `toast`만 하고 return | EC "AC42" | Min Deposit 거절과 Display Name 거절 모두 `vn`·`rv-submit` 요소 동일(표시 유지), 세 칸 값 유지, 포커스 `rv-submit` |
| AC43 | 충족 | view `rvBody`(va는 여기서만 그림), app `renderRv`(rv-result, rv-foot만 갱신), `onRvAddrInput`(read가 null이면 return) | EC "AC43" | va 요소 동일성(입력·읽기 실패·읽기 성공·수정 뒤), 가운데 삽입 뒤 커서 [6,6], 선택 영역 Backspace 뒤 [2,2], 결과 없을 때 입력하면 `rv-submit` 요소 동일, 성공 때 값이 키. 한글 조합 부분은 저장소 테스트가 없어 직접 확인했다(아래 "검증 agent에게 요청할 사항") |
| AC44 | 충족 | app 열 때 `plainNumber(minLend)` | UC "AC44 EX29", EC "AC44 EX29" | "0.1234567", "1000000000000000000000", 0.1234567 그대로 제출 시 "Enter a positive amount"와 요청 1건 |
| AC45 | 충족 | app 열기 동작이 주소·이력을 건드리지 않음 | EC "AC45", e2e/earn-001.test.ts "AC27" | `location.href`, `history.length` 그대로 |
| AC46 | 충족 | view `RV_IDS`, `rvBody`, `rvFootHtml` | UC "AC46" | 네 id와 각 요소에 붙은 위치 |
| AC47 | 충족 | view `select(RV_IDS.expose, …, 'noop')`, app `ACTIONS`의 `noop` | EC "AC47", E2E "AC28 EX20"(다시 읽기 때 Off 유지) | 값만 바뀜, `vx`·`vn` 요소 동일, 토스트 없음, 포커스 vx, 제출 `payload.expose` false |
| AC48 | 충족 | view `rvBody` 구조, styles.css `.rv-addr`(flex), `.rv-fields`(grid) | UC "AC48", EC "AC48" | 한 줄(같은 높이 범위, display flex), 결과·버튼 줄이 아래, 세 칸 격자(display grid) |
| AC49 | 충족 | lib `allocPayload` 정규식 `\s*\([^()]*\)\s*$` 뒤 `trim()` | UC "AC49 EX30", UV "AC49 EX30 불변식"(300개), "AC49" | "X", "Y", "A (b) C", "Z (a(b))", 탭·공백 0~3칸 |

### 4.1 예시

| 항목 | 판정 | 검증 테스트 | 근거 |
|---|---|---|---|
| EX1 | 충족 | UT AC5/AC8/AC13, E2E "AC5 AC6 AC8…" | 키, 배너, 활성 |
| EX2 | 충족 | UT AC5/AC8, E2E AC28 | 키 "0x22ff…0a10", 배너 |
| EX3 | 충족 | UT AC8, AC13 | "not set", 활성 |
| EX4 | 충족 | UT AC5, E2E "AC5 AC6…" | 공백·대문자 |
| EX5 | 충족 | UT AC7, E2E "AC7 AC9 AC40 EX5" | 실패, 주소 칸 "0x9b2" |
| EX6 | 충족 | UT AC7 | addr "0x1234abcd" |
| EX7 | 충족 | UT AC7 | 빈 값 실패 |
| EX8 | 충족 | UT "AC16…EX8", E2E "AC16~AC22…" | 요청·감사·seq·토스트·닫힘 |
| EX9 | 충족 | UT "AC19 AC20 EX9", EV "EX9 EX10…" | summary, payload |
| EX10 | 충족 | UT "AC16 AC17 AC21 EX10 EX22", EV | 순서, payload, seq 15, 감사 2 |
| EX11 | 충족 | UT AC14, E2E AC14 | |
| EX12 | 충족 | E2E "AC2 AC3 AC32 AC33 EX12" | |
| EX13 | 충족 | UT AC7 | addr "0x1234" |
| EX14 | 충족 | E2E 첫 두 테스트 | 빈 주소, 포커스 va, 초기값, 라벨 |
| EX15 | 충족 | UT "AC15 EX15 EX24" | 일곱 값 |
| EX16 | 충족 | UT "AC15 AC19 AC20 EX16 EX23" | 1.123456, 99999999999 |
| EX17 | 충족 | UT AC14 | |
| EX18 | 충족 | UT "AC19 AC20 EX18" | "Vault  Z" |
| EX19 | 충족 | E2E "AC27 AC40 EX19 EX25" | |
| EX20 | 충족 | E2E "AC28 EX20" | |
| EX21 | 충족 | UT "AC30 EX21", EV AC30 | |
| EX22 | 충족 | UT "AC29…", "AC16 AC17 AC21 EX10 EX22" | |
| EX23 | 충족 | UT "AC15 AC19 AC20 EX16 EX23", EV | 다섯 값과 summary 끝 |
| EX24 | 충족 | UT "AC15 EX15 EX24", EV | 여섯 값 거절 |
| EX25 | 충족 | E2E "AC27 AC40 EX19 EX25" | |
| EX26 | 충족 | UT AC12/AC13, E2E 첫 두 테스트 | |
| EX27 | 충족 | UT "AC25 AC39 EX27", EV "AC25 AC39 EX27" | |
| EX28 | 충족 | UC "AC41 EX28", EC "AC41 EX28" | 세 값의 `payload.min`과 summary 끝 |
| EX29 | 충족 | UC "AC44 EX29", EC "AC44 EX29" | 두 초기값, 0.1234567 제출 거절과 요청 1건 |
| EX30 | 충족 | UC "AC49 EX30", UV "AC49" | 네 값 |

### 6. 엣지 케이스·오류 처리

| 행 | 판정 | 근거 |
|---|---|---|
| 주소 칸 비었거나 불일치 | 충족 | AC7, EX7, EX13 테스트 |
| 앞뒤 공백, 대문자 | 충족 | AC5, EX4 테스트 |
| `ok` = false | 충족 | AC13 테스트(0x22ff 활성) |
| `vg` = null | 충족 | AC8, AC13 테스트 |
| Display Name 비었거나 공백뿐 | 충족 | AC14 테스트 |
| Min Deposit 규칙 밖, 둘 다 틀림 | 충족 | AC15, EX15, EX17, EX24 테스트 |
| 읽기 뒤 주소 수정 | 충족 | AC27 E2E |
| 이미 있는 주소, In Review 같은 주소 | 충족 | AC29 테스트, 제출 경로에 중복 검사 없음 |
| 권한(ops, appr, co) | 충족 | AC30 UT, EV |
| `appr`가 올린 요청 | 충족 | 요청 생성은 AC30 테스트. APR-002 자기 요청 승인 금지 코드는 diff에서 바뀌지 않았다 |
| `vg` null 요청 승인 반영 | 충족 | AC39 UT, EV |
| 외부 호출 실패 | 충족 | 체인 읽기는 `CHAIN` 조회(lib `readChain`)뿐이라 호출 실패 경로가 없다 |
| 중복 제출 | 충족 | AC26 E2E |
| 다시 읽기 때 입력 유지 | 충족 | AC28 E2E |
| 긴 이름, 폭 없는 문자, 같은 이름 | 충족 | AC35, AC29 테스트 |
| 비활성 Submit 포커스·키보드 | 충족 | AC31 E2E |
| Enter, 조합 중 Enter, Escape, 바깥 클릭 | 충족 | AC32, AC34 E2E, EV |
| 다시 그림 뒤 포커스 | 충족 | AC40 E2E, EV |
| 거절 토스트 뒤 | 충족 | EC "AC42" |
| 정밀도를 넘는 Min Deposit | 충족 | UC, EC "AC41 EX28" |
| `globals.minLend` 소수 7자리 이상·아주 큰 값 | 충족 | UC, EC "AC44 EX29" |
| 주소 칸 입력 중 커서, 선택, 한글 조합 | 충족 | EC "AC43"(커서, 선택, 요소 동일성). 조합은 직접 확인(AC43 행) |
| `alloc` 괄호 꼬리 공백 차이 | 충족 | UC "AC49 EX30", UV AC49 두 건 |
| 새로 고침, 메뉴 이동 | 충족 | AC36 E2E |
| HTML 특수 문자 | 충족 | AC10 UT, UV, E2E |

### 공통 기준(specs/_baseline.md)

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | `npm test` 1256 통과, `npm run e2e` 616 통과(직접 실행) |
| B2 | 충족 | `npm run lint`(tsc --noEmit) 통과 |
| B3 | 충족 | 기존 테스트 통과. 바뀐 기존 동작은 스펙이 요구한 EARN-001 AC27(Q24)과 APR-002 `vg` 한 줄(Q25)뿐. 새 CSS `.modal .mf .why`는 다른 모달의 `.mf`에 `.why`가 없어 기존 화면에 닿지 않는다 |
| B10 | 충족 | EV "B10 B11"(1280px) |
| B11 | 충족 | E2E "B11", EV "B10 B11"(400px) |
| B12 | 충족 | E2E, EV, EC 각 테스트의 `errors` 빈 배열 단언 |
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
| Q10 | 충족 | 배너에 `vg` 표시, `payload.vg` 전달, 게이트 동기화 코드 없음 |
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
| Q26 | 충족 | AC11, AC40 |
| Q27 | 충족 | AC41, EX28 |
| Q28 | 충족 | AC42, AC40 조건 |
| Q29 | 충족 | AC43 |
| Q30 | 충족 | AC44, EX29 |
| Q31 | 충족 | AC45 |
| Q32 | 충족 | AC46 |
| Q33 | 충족 | AC47 |
| Q34 | 충족 | AC48 |
| Q35 | 충족 | AC49, EX30 |

## 인터페이스 불일치

없음. `vault_register` 요청의 `id`, `type`, `target`, `summary`, `payload.{addr, vg, name, min, expose, curator, alloc}`, `by`, `at`, `status`가 5장 표와 같은 이름과 형식이다(UT EX8 deepEqual). 컨트롤 id `va`, `vn`(maxlength 500), `vm`(text, decimal), `vx`와 비입력 요소 id `rv-read`, `rv-submit`, `rv-result`, `rv-foot`가 5장과 같다. `CHAIN`, `globals.minLend`, `gates`는 읽기만 한다.

## 스펙 밖 변경

없음.

- `web/styles.css` 추가 규칙은 AC48 배치와 B10·B11을 위한 것이다.
- lib `RegisterOutcome.field`는 쓰이지 않는 값이고 동작을 바꾸지 않는다.

## 기존 코드 수정

| 위치 | 내용 | 동작 변화 |
|---|---|---|
| web/app.ts `onInput`(540~543행) | 모달 안 `va` 입력이면 `onRvAddrInput`을 부르고 끝내는 분기를 앞에 더함 | 다른 입력에는 없음(`va` id는 이 모달에만 있다). AC27, AC43 구현 |
| web/views/earn.ts `earnHtml`, `EARN_ACTIONS` | [+ Register vault]에 `data-action="earn-register"` | 있음. 스펙이 요구한 변경(R14, AC38, Q24) |
| web/lib/review.ts `applyRequest`의 `vault_register` `vg` 줄, `RvVault.vg` 타입 | `payload.vg`가 null이면 null | 있음. 스펙이 요구한 변경(AC39, Q25) |
| test/earn-001.test.ts "AC1" 테스트 | 버튼 HTML 정규식에 `data-action="earn-register"`를 더함 | 테스트 단언 변경. Q24 변경으로 같은 버튼 HTML이 바뀐 직접 결과 |
| test/earn-001.test.ts "AC27" 테스트 | `data-action` 없음 → 있음 | Q24가 허용한 "아무 일도 없다" 단언 수정 |
| e2e/earn-001.test.ts "AC27" 테스트 | 모달 빈 값 → 모달 제목 "Register vault", 반복마다 Escape로 닫기 | Q24가 허용한 수정. 주소·토스트·이력 단언은 그대로 |

## 제외 항목 침범

없음. 자동 확인 표와 그 결과에 따른 비활성(2단계), 승인 처리 본체(`vg` 한 줄 제외), 승인 확인 항목 표시, Vault 조건 변경, 게이트 등록·동기화, 실제 체인 조회 모두 diff에 없다.

## 스펙 질문

없음. 이전 차수의 스펙 질문 1~3은 Q27, Q30, Q35 답변(AC41, AC44, AC49)으로 정해졌다.

## 사람 확인 요청

없음. 화면 항목(B10, B11, B13, B14, AC48 포함)은 실제 Chrome E2E로 확인됐다.

## 변이 분류 이의

없음. verify-report.md의 "다" 21건을 코드에서 확인했다.
- lib 54~55행 4건: `key`가 `Object.keys(chain)`에서 오므로 key가 있으면 entry가 늘 있고, 없으면 둘 다 undefined라 같다.
- view 57:5: `rvResultHtml`의 성공 결과는 app에서 `rv-result`의 `innerHTML`로만 들어가 파서가 열린 div를 닫는다. `rvBody`는 app에서 `read: null`로만 불린다.
- view 68:105: 활성 버튼 태그에 값 없는 속성 이름만 더해진다.
- app 733(rvOpen), 750:63, 754:86, 755:3, 768:96(`captureRvFields`가 읽기·제출 때 선택 상자 값을 다시 읽고 선택지 밖 값은 On으로 그림), 774(읽기 가드), 788(제출 가드, 읽기 결과가 없으면 버튼이 `disabled`라 동작이 불리지 않음): 설명대로 DOM, 활성 여부, 포커스, 데이터가 같다.

## 검증 agent에게 요청할 사항

판정에 영향 없음(참고).
1. AC43의 "한글 조합 중 입력이 끊기지 않는다"를 직접 검사하는 저장소 테스트가 없다(EC "AC43"은 커서·선택·요소 동일성까지 본다). 정합 체크에서 CDP `Input.imeSetComposition`으로 직접 확인했다: 성공 읽기 뒤 va 끝에서 조합을 시작하면 첫 `input`(isComposing true)에서 성공 배너가 지워지고 Submit이 비활성이 되지만, va 요소는 같고 포커스는 va에 남고 blur가 없으며, 조합이 "ㅎ" → "하" → "한"으로 이어져 `compositionend`로 끝나고 값 "0x9b2d…c7e1한", 커서 [12,12], 콘솔 오류 없음. 다음 회차가 있으면 같은 방법으로 회귀 테스트를 더하길 권한다.
2. AC29의 "이미 `vaults`의 `addr`에 있는 주소" 조건을 직접 만드는 테스트는 없다. 제출 경로가 `vaults`를 읽지 않아 판정에는 영향이 없다.

## 개발 agent에게 요청할 수정 사항

없음.
