판정: PASS
회차: 1
차수: 1

# EARN-004 정합 체크 리포트 (보강 1차)

대조 범위: `git diff main...HEAD -- . ':(exclude)specs'` (15개 파일). 보강 1차 스펙(AC1~AC65, EX1~EX47, Q1~Q47) 전체를 기준으로 새로 썼다. 직접 실행한 명령: `npm test` 421개 통과, `npm run lint`(tsc) 통과, `npm run e2e` 306개 통과.

보강 전 리포트 이후 `web/` 제품 코드는 바뀌지 않았고 테스트 파일 3개(`test/earn-004-change.test.ts`, `test/earn-004-change-verify.test.ts`, `e2e/earn-004-change.test.ts`)가 더해졌다. 새로 생긴 AC58~AC65, EX43~EX47과 고친 AC5·AC24·AC27·AC29·AC31·AC51·AC56은 코드와 테스트를 직접 읽어 다시 판정했다. 나머지 항목은 구현과 테스트가 그대로라 이전 판정을 다시 확인해 옮겼다.

## 대조표

약어: U = `test/earn-004.test.ts`, UV = `test/earn-004-verify.test.ts`, C = `test/earn-004-change.test.ts`, CV = `test/earn-004-change-verify.test.ts`, E = `e2e/earn-004.test.ts`, EV = `e2e/earn-004-verify.test.ts`, CE = `e2e/earn-004-change.test.ts`, V = `web/views/vault.ts`, L = `web/lib/vault.ts`, RQ = `web/lib/requests.ts`, A = `web/app.ts`(612~689행)

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | V `headHtml` 뒤로 가기 버튼, A `registerAction(VAULT_ACTIONS.back → navigate('earn'))` | U "AC1", E "AC1" | E가 클릭 뒤 `#/earn`과 H1 "Earn — Vaults"를 확인 |
| AC2 | 충족 | V `headHtml` H1, `statusTone` | U "AC2 AC3 AC4 EX1", U "AC2: status가 Active가 아니면" | H1 글자, 배지 글자, ok/warn 색조 대조 |
| AC3 | 충족 | V `headHtml` `badges` | U "AC2 AC3 AC4 EX1", U "AC3 AC6 EX8" | Exposed(ok)/Hidden(neu) |
| AC4 | 충족 | V `headHtml` `sub`(`fmt(v.min,0)`, `<span class="mono">`) | U "AC2 AC3 AC4 EX1", EV "AC4 EX1" | 아래 줄 글자 일치, 주소만 고정폭 |
| AC5 | 충족 | V `headHtml` `acts` 순서, `VAULT_IDS` | U "AC5 AC6 AC7 AC8 AC11 EX2", C "AC5 (Q42)" | 버튼 순서·글자와 id `vault-csv`, `vault-edit`, `vault-exposed`, `vault-newdep`를 순서대로 대조 |
| AC6 | 충족 | V `headHtml` | U "AC5…", U "AC3 AC6 EX8" | Exposed OFF / ON |
| AC7 | 충족 | V `headHtml` | U "AC5…", U "AC7 EX19" | Close to new deposits / Reopen |
| AC8 | 충족 | V `headHtml`(잠금 없으면 `disabled` 없음) | U "AC5…", E "AC52 AC8" | 두 버튼 활성 |
| AC9 | 충족 | V `headHtml` `lock`(`disabled`, reason "Pending"), components `button`의 `.why` | U "AC9 AC10", E "AC9" | disabled, Tab에서 빠짐, 강제 클릭해도 모달 없음, `.why` "Pending" 3개, Export CSV 활성 |
| AC10 | 충족 | V `vaultHtml` banner, L `pendingFor`(`find`) | U "AC9 AC10", U "AC10: 여러 건이면", UV "AC9 AC10 AC11 불변식" | 배너 글자 완전 일치, 머리와 탭 사이, 목록 앞 요청 |
| AC11 | 충족 | L `pendingFor` 조건 | U "AC11", UV "AC10 AC11 EX2" | 다른 대상·다른 상태면 배너 없음, 모두 활성 |
| AC12 | 충족 | V `VAULT_TABS` | U "AC12" | 탭 두 개, History 없음 |
| AC13 | 충족 | V `vaultHtml` 탭 결정, FND-001 탭 처리 | U "AC13", E "AC13 AC44" | 목록에서 들어오면 Overview, 클릭 시 선택과 내용 변경 |
| AC14 | 충족 | FND-001 `registerView` tabs 검사(A의 `tabs: VAULT_TABS`) | E "AC14 AC38 EX20 EX21" | History → Overview, 주소 교체, `history.length` 그대로 |
| AC15 | 충족 | V `overviewHtml` cards, L `moneyText`, `availPctText` | U "AC15 AC17 EX3", U "AC15 AC17 EX4" | 다섯 칸 순서와 글자 |
| AC16 | 충족 | L `availPctText` | U "AC16 EX7" | "USDC 0.00M · 0%" |
| AC17 | 충족 | L `vaultGateText` | U "AC17 EX17 EX18", U "AC15 AC17 EX3/EX4" | DEF_VG, not registered, not set |
| AC18 | 충족 | V `overviewHtml` rows, `ALLOC_COLUMNS` | U "AC18 AC19 EX5", U "AC18 AC19 EX6" | 열, 행 순서, 글자 |
| AC19 | 충족 | V `CONCENTRATION_PCT` 비교 | U "AC18 AC19 EX5/EX6"(50 경계 포함) | 50 이상만 Concentration(warn) |
| AC20 | 충족 | V `depositorsHtml` stats | U "AC20 AC25 AC26 AC27 EX9", U "EX10", "EX30", UV "AC20 AC25 AC26 AC47 불변식" | dapN, On hold, 필터 무관 |
| AC21 | 충족 | L `filterDepositors`(FND-001 `matchText`) | U "AC21 AC25 EX11 EX34", UV 불변식 | 앞뒤 공백, 대소문자 무시 |
| AC22 | 충족 | L `HOLD_OPTIONS`, `filterDepositors` | U "AC22", U "EX10", E "AC50 AC22 EX10" | 선택지, 처음 값 All, Hold only |
| AC23 | 충족 | L `filterDepositors` `&&` | U "AC23 AC47 EX12", UV 교집합 불변식 | 두 조건 AND |
| AC24 | 충족 | V `depositorsResultsHtml`/`vaultResultsHtml`, A 동작 `q`, FND-001 결과 영역 다시 그리기 | E "AC24 EX11", U "AC24 AC36 AC53", U "AC24 AC50", EV "B13 AC24 AC36", C "AC24 (Q47)" | 한 글자씩 입력 시 표·건수 갱신, 같은 요소와 포커스 유지, id `dq`/`dh` |
| AC25 | 충족 | V `depositorsResultsHtml` 제목 | U "EX9", "EX10", "EX11", "EX12" | `Depositors · {n}` |
| AC26 | 충족 | V `DEPOSITOR_COLUMNS`, `filterDepositors`(순서 유지) | U "EX9", UV 순서 불변식 | 열 8개 순서, 페이지 나눔 없음 |
| AC27 | 충족 | V `depositorRow`, L `accruedYield`(십진 뺄셈, `roundFixed` 한 번, 양수·음수 모두 `fmt(r,2)`) | U "AC27 AC37 EX22", U "AC27 AC55 EX35 EX38 EX40", UV "AC27 AC37 AC55 정답 대조", UV 대칭 불변식, C "AC27 AC37 EX46" | 각 칸 글자, 부호, 반올림, 음수 천 단위 "-1,234.00" |
| AC28 | 충족 | V `depositorRow`(동작 없음) | U "AC28", E "AC28" | 클릭 뒤 주소와 내용 그대로 |
| AC29 | 충족 | V `vaultEditBody`(`required`, `inputmode="decimal"`, form 없음, 제출 id), L `plainNumber`, A Edit 동작 | U "AC29 AC48", U "AC29: 미리 채우는", E "AC29 AC49", EV "AC29: VLT-002", C "AC29 (Q42)" | 제목, `en`/`em` 값·type·inputmode, 필수 표시와 `required`, `<form` 없음, 안내, `vault-edit-submit` |
| AC30 | 충족 | FND-001 모달 cancel/close | E "AC30 AC51 EX36" | 닫힘, 요청 수·seq 그대로 |
| AC31 | 충족 | L `submitVaultEdit`, `normalizeName`, `parseMinDeposit`(정규식 `[0-9]`만), A 제출 동작 | U "AC31 EX25 EX31 EX42", U "AC31 AC57…", UV 형식 불변식 3개, E "AC31 AC57 EX24 EX31 EX42", C "AC31 EX44", CE "AC31 EX44" | 검사 순서, 거절 값 전부(전각·아랍 숫자 포함), 토스트 1개, 모달·입력값 유지 |
| AC32 | 충족 | L `submitVaultEdit`, RQ `createRequest` | U "AC32 AC54 EX14", U "EX26", U "AC32 EX32 EX37 EX39", U "AC32: 제출 시점", E "AC32 AC33 AC51 AC56…" | type, target, summary, payload, by, status, 모달 닫힘 |
| AC33 | 충족 | V `vaultHtml` + A `render()` | U "AC33 EX15", E "AC32 AC33…" | 새 요청 배너와 잠금 |
| AC34 | 충족 | V `vaultHtml`(볼트 값과 `pendingFor`로만 그림) | U "AC34 EX16" | H1, Min deposit, 배너 없음, 모두 활성 |
| AC35 | 충족 | A `VAULT_ACTIONS.csv → toast` | E "AC35" | 두 탭에서 토스트, 다운로드 없음, 주소·요청 그대로 |
| AC36 | 충족 | V `depositorsHtml` `field`, placeholder | U "AC24 AC36 AC53" | 라벨, placeholder, 처음 값 |
| AC37 | 충족 | V `depositorRow` `class="b"`, `t-{tone}`, styles.css `.t-ok/.t-neu/.t-bad` | U "AC27 AC37 EX22", U "AC37", E "AC37 AC55", EV "B14 AC37 AC55" | 굵게, ok/neu/bad 토큰 색 |
| AC38 | 충족 | FND-001 탭 검사 | E "AC14 AC38 EX20 EX21" | 탭 없음 → Overview, `overview`/모르는 값 교체, 이력 그대로 |
| AC39 | 충족 | A 제출 동작 `vaultEditId` 초기화와 모달 닫힘 | E "AC39" | dblclick 뒤 요청 1건 |
| AC40 | 충족 | V 전반 `esc()` | U "AC40" | 이름·Curator·summary·예치자·게이트·검색어 이스케이프 |
| AC41 | 충족 | 역할 제한 없음, RQ `by: state.role` | U "EX26"(appr), U "AC41"(co), E "AC41" | 세 역할 활성, by 일치 |
| AC42 | 충족 | L `submitVaultEdit` stale 판정을 검사보다 먼저, A stale 분기 | U "AC42 EX28 EX33 EX41", E "AC42 AC51 EX28 EX33", E "AC42 AC46 AC51 EX41" | 요청·seq 그대로, 모달 닫힘, 토스트 하나 |
| AC43 | 충족 | A `ui['vaultDep']`, FND-001 메뉴 시 `ui = {}` | E "AC43", U "AC43" | 메뉴 재선택 뒤 빈 검색어, All |
| AC44 | 충족 | FND-001 탭 클릭 replace | E "AC13 AC44" | 주소 탭 값 변경, history.length 그대로 |
| AC45 | 충족 | 메모리 상태, FND-001 주소 변경 시 모달 닫기 | E "AC45" | 새로 고침 뒤 배너 없음·Edit 활성, 주소 변경 시 모달 닫힘 |
| AC46 | 충족 | V `vaultHtml` → `notFoundHtml('vault', id)` | U "AC46 EX29", E "AC46 EX29", EV "AC46: lp 역할" | 안내 글자, 버튼 이동, lp 규칙 우선 |
| AC47 | 충족 | components `table` 빈 행 | U "AC47 EX23", U "AC23 AC47 EX12", U "EX30", U "AC47 5.1" | 머리 유지, colspan "No results" |
| AC48 | 충족 | V `vaultEditBody` maxlength 500, L `normalizeName` | U "AC48: Display Name 정리", U "AC48 EX27", E "AC48" | 500자 제한, trim, 줄바꿈 → 공백, 같은 이름 허용 |
| AC49 | 충족 | FND-001 `openModal`과 키 처리 | E "AC29 AC49" | 첫 포커스 en, Enter 무동작, 바깥 클릭 무동작, Tab 가둠, Esc |
| AC50 | 충족 | FND-001 composition 처리, A 동작 `hold` | E "AC50: IME", E "AC50 AC22 EX10" | 조합 중 거르지 않음, Hold 변경 뒤 포커스 dh |
| AC51 | 충족 | A `focusAfterVaultEdit`, FND-001 모달 닫기 포커스 복귀 | E "AC30 AC51 EX36", E "AC29 AC49", E "AC32 AC33 AC51…", E "AC42 AC51…" 두 개, CE "AC51 AC62" | Edit / H1(tabindex -1, A가 포커스 직전에 담) / ← Vaults. Cancel·✕·Esc는 다시 그리지 않음 |
| AC52 | 충족 | V 두 버튼에 `action` 없음 | U "AC52", E "AC52 AC8" | 모달·토스트·주소 변화 없음 |
| AC53 | 충족 | V `maxlength="500"` | U "AC24 AC36 AC53", E "AC53" | 600자 입력 시 500자 |
| AC54 | 충족 | RQ `createRequest`, `requestId` | U "AC54", U "AC32 AC54 EX14", UV "AC54 부록 A" | id 형식, 맨 앞 삽입, seq+1, by, at, status, 다른 type, DOM 없음 |
| AC55 | 충족 | L `accruedYield` 0 분기 | U "AC27 AC55…", UV 정답 대조·고정 입력, E "AC37 AC55" | "0.00", neu |
| AC56 | 충족 | A 제출 동작 `audit(requestCreatedAction…)`, `toast(requestCreatedToast…)`, RQ 글자 함수 | U "AC56", E "AC32 AC33 AC51 AC56…", CE "AC56 (Q44)" | 감사 기록 action/target/reason, 열린 패널은 다시 그림, 닫힌 패널은 열지 않음, 토스트 글자 |
| AC57 | 충족 | A 제출 동작 `document.getElementById(r.field)?.focus()` | U "AC31 AC57…", E "AC31 AC57…" | 포커스 en / em |
| AC58 | 충족 | L `parseMinDeposit`(`Number(s)`, `fmt(value, digits)`), V `vaultEditBody`(`em`에 maxlength 없음) | C "AC58 EX43", C "AC58 (Q36)", CE "AC58 EX43" | payload 12345678901234567000·Infinity, summary "12,345,678,901,234,567,000"·"∞", 요청 생성, maxlength 없음 |
| AC59 | 충족 | L `plainNumber`, V `vaultEditBody` | C "AC59 EX45", CE "AC59 EX45" | 10000/1e21/0/-5 → "10000"/"1000000000000000000000"/"0"/"-5", 브라우저 `inputValue`로도 확인 |
| AC60 | 충족 | RQ `createRequest`(type 검사 없음), `requestLabel`(`?? type`) | C "AC60 EX47" | "unknown_type" 요청이 맨 앞, seq+1, 감사 동작 "Request created · unknown_type" |
| AC61 | 충족 | A Edit 동작 `if (!v \|\| pendingFor(...)) { render(); return; }` | CE "AC61" 두 개 | 볼트 삭제 → 모달 없음·not found 안내, 잠금 → 모달 없음·배너·세 버튼 disabled·CSV 활성 |
| AC62 | 충족 | FND-001 모달 cancel/close/Esc(다시 그리지 않고 연 버튼으로 포커스) | CE "AC51 AC62" | gone/locked × Cancel/✕/Esc 6경우 모두 모달 닫힘, 요청·seq 그대로, 같은 H1 요소(다시 그리지 않음), 포커스 `vault-edit` |
| AC63 | 충족 | A `VAULT_ACTIONS.csv → toast`(막는 조건 없음) | CE "AC63" | 토스트 표시 중 다시 눌러도 활성, 토스트 다시 보임·1개 |
| AC64 | 충족 | `web/styles.css` `.page-head .sub{overflow-wrap:anywhere}` | CE "AC64" 두 개 | 400px에서 문서·아래 줄 넘침 0, 주소 여러 줄, 다른 화면(/dashboard)에도 적용 |
| AC65 | 충족 | V `headHtml`(FND-001 `pageHead`와 같은 태그 구조), `overviewHtml`/`depositorsHtml` `stats`, 필터 `section.card > div.filters`, `vaultEditBody` `filters vault-edit` | C "AC65", CV "AC65 AC20", CV "AC65 AC29" | `components.ts` `pageHead` 출력 구조와 직접 비교해 같음. 필터 카드·모달 묶음이 제자리에서 닫히는지 태그 짝으로 확인 |

### 4.1 예시

| 항목 | 판정 | 검증 테스트 |
|---|---|---|
| EX1 | 충족 | U "AC2 AC3 AC4 EX1", EV "AC4 EX1" |
| EX2 | 충족 | U "AC5 … EX2", UV "AC10 AC11 EX2" |
| EX3, EX4 | 충족 | U "AC15 AC17 EX3", "EX4" |
| EX5, EX6 | 충족 | U "AC18 AC19 EX5", "EX6" |
| EX7 | 충족 | U "AC16 EX7" |
| EX8 | 충족 | U "AC3 AC6 EX8" |
| EX9 | 충족 | U "AC20 AC25 AC26 AC27 EX9" |
| EX10 | 충족 | U "EX10", E "AC50 AC22 EX10" |
| EX11 | 충족 | U "EX11 EX34", E "AC24 EX11" |
| EX12 | 충족 | U "AC23 AC47 EX12" |
| EX13 | 충족 | U "AC20 AC27 EX13" |
| EX14 | 충족 | U "AC32 AC54 EX14", E "AC32 AC33 …EX14" |
| EX15 | 충족 | U "AC33 EX15", E "…EX15" |
| EX16 | 충족 | U "AC34 EX16" |
| EX17, EX18 | 충족 | U "AC17 EX17 EX18" |
| EX19 | 충족 | U "AC7 EX19" |
| EX20, EX21 | 충족 | E "AC14 AC38 EX20 EX21" |
| EX22 | 충족 | U "AC27 AC37 EX22" |
| EX23 | 충족 | U "AC47 EX23" |
| EX24 | 충족 | U/E "AC31 AC57 EX24 …" |
| EX25 | 충족 | U "AC31 EX25 …", U "AC31 AC57 … EX25" |
| EX26 | 충족 | U "AC31 AC32 AC41 AC48 EX26" |
| EX27 | 충족 | U "AC48 EX27" |
| EX28 | 충족 | U "AC42 EX28 …", E "AC42 AC51 EX28 EX33" |
| EX29 | 충족 | U/E "AC46 EX29" |
| EX30 | 충족 | U "AC20 AC47 EX30" |
| EX31 | 충족 | U "AC31 EX25 EX31 EX42", E "AC31 AC57 … EX31" (네 값 모두, 입력값 유지) |
| EX32 | 충족 | U "AC32 EX32 EX37 EX39" |
| EX33 | 충족 | U "AC42 … EX33", E 이름 '' 경우 |
| EX34 | 충족 | U "AC21 AC25 EX11 EX34" |
| EX35 | 충족 | U "AC27 AC55 EX35 …", UV 고정 입력 |
| EX36 | 충족 | E "AC30 AC51 EX36", E "AC32 … EX36" |
| EX37 | 충족 | U "AC32 EX32 EX37 EX39" |
| EX38 | 충족 | U "AC27 AC55 … EX38", UV 고정 입력 |
| EX39 | 충족 | U "AC32 EX32 EX37 EX39" |
| EX40 | 충족 | U "AC27 AC55 … EX40", UV 고정 입력 |
| EX41 | 충족 | U "AC42 … EX41", E "AC42 AC46 AC51 EX41" |
| EX42 | 충족 | U/E "AC31 AC57 … EX42" |
| EX43 | 충족 | C "AC58 EX43", CE "AC58 EX43" |
| EX44 | 충족 | C "AC31 EX44", CE "AC31 EX44" |
| EX45 | 충족 | C "AC59 EX45", CE "AC59 EX45" |
| EX46 | 충족 | C "AC27 AC37 EX46" |
| EX47 | 충족 | C "AC60 EX47" |

### 6장 엣지 케이스

| 행 | 판정 | 근거 |
|---|---|---|
| 없는 볼트 id | 충족 | AC46과 같음 |
| 데이터 형식 이탈 | 해당 없음(범위 밖) | 5.1. 구현에 형식 이탈 처리 코드가 들어가지 않았다(`depositorsOf`의 `?? []`는 5.1의 "볼트 항목 없음" 처리) |
| History 탭 | 충족 | AC14 |
| 탭 값 없음 | 충족 | AC38 |
| 모르는 탭 값(대소문자) | 충족 | AC38, EX20 |
| tvl 0 | 충족 | AC16 |
| 예치자 0건 · 필터 0건 | 충족 | AC47 |
| alloc 빈 목록 | 충족 | AC47 |
| cur < prin | 충족 | AC27, EX22, EX46("-1,234.00") |
| 부동소수 오차 값 | 충족 | AC27, EX40 |
| 게이트 미등록 | 충족 | AC17 |
| vg null | 충족 | AC17 |
| 승인 대기 볼트 | 충족 | AC9, AC10 |
| 같은 볼트 In Review 여러 건 | 충족 | U "AC10: 여러 건이면" |
| Edit 입력 비었거나 형식 틀림 | 충족 | AC31, AC57 |
| 현재 값과 같음 · minLend보다 작음 | 충족 | U "AC48 EX27"(현재 값과 같은 값 통과). `globals.minLend`는 코드에서 읽지 않는다 |
| Display Name 공백 · 줄바꿈 · 500자 · 같은 이름 | 충족 | AC48 |
| Min Deposit `2e4`, `020000`, `+5`, 전각 숫자 | 충족 | AC29(`type="text"`), AC31, EX44 |
| Min Deposit 소수 · 공백 · 큰 정수 | 충족 | AC31, AC32 |
| Enter, Esc, 닫은 뒤 포커스 | 충족 | AC49, AC51 |
| IME 조합 | 충족 | AC50 |
| 검색어 공백 · 500자 | 충족 | AC21, AC53 |
| Accrued yield 0 | 충족 | AC55 |
| EARN-002 연결 전 버튼 | 충족 | AC52 |
| 모달 열린 동안 잠금 · 볼트 삭제 | 충족 | AC42 |
| 빠른 두 번 제출 | 충족 | AC39 |
| appr, co 역할 | 충족 | AC41 |
| 새로 고침 · 주소 변경 | 충족 | AC45 |
| 메뉴 재선택 | 충족 | AC43 |
| 행 클릭 | 충족 | AC28 |
| HTML 특수 문자 | 충족 | AC40 |
| 16자리 넘는 정수, Infinity가 되는 Min Deposit | 충족 | AC58, EX43 |
| 그린 뒤 볼트 삭제·잠금 상태에서 활성 Edit 클릭 | 충족 | AC61 |
| 모달 열린 사이 삭제·잠금 뒤 Cancel·✕·Esc | 충족 | AC62 |
| Export CSV 토스트 중 다시 누름 | 충족 | AC63 |
| 요청 유형 표에 없는 type | 충족 | AC60, EX47 |
| 폭 400px 긴 주소 | 충족 | AC64 |
| 외부 호출 실패 | 해당 없음 | 외부 호출 코드가 없다 |

### 공통 기준(specs/_baseline.md)

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | `npm test` 421개, `npm run e2e` 306개 통과(직접 실행) |
| B2 | 충족 | `npm run lint`(= typecheck) 통과 |
| B3 | 충족 | 기존 테스트 통과. 바뀐 기존 기대값 3곳은 AC2·AC12로 생긴 변화다("기존 코드 수정" 참고) |
| B10 | 충족 | EV "B10" |
| B11 | 충족 | E "B11 B12", EV "B11", CE "AC64" |
| B12 | 충족 | 모든 E·EV·CE 테스트의 `errors` 빈 배열 단언 |
| B13 | 충족 | EV "B13 AC24 AC36", E "AC29 AC49" |
| B14 | 충족 | EV "B14 AC37 AC55"(라이트·다크 4.5:1) |
| B20, B21 | 해당 없음 | API 없음 |
| B22 | 충족 | Accrued yield와 금액 표시는 십진 도우미(`dec`, `add`, `roundFixed`). `payload.min`의 Number 변환은 AC32·AC58이 정한 값이다 |

### 미결 질문 답변(Q1~Q47)

모든 답변이 AC로 반영돼 있고 각 AC가 충족이다. Q1→AC46·5.1, Q2→AC7, Q3→AC35, Q4·Q16·Q17·Q21·Q22·Q31→AC31·AC32·AC48, Q5·Q28·Q30·Q34→AC27·AC37·AC55, Q6→AC47, Q7→AC20·AC26, Q8→AC17, Q9→AC41, Q10·Q24→AC42, Q11→R5·AC15, Q12→AC43, Q13→AC28, Q14·Q23→AC9, Q15→AC14·AC38·AC44, Q18·Q25·Q32·Q35→AC49·AC51·AC57, Q19→AC24·AC50, Q20→AC45, Q26→AC52, Q27→AC21·AC53, Q29→AC54·AC56, Q33→AC29, Q36→AC58, Q37→AC31·EX44, Q38→AC59, Q39→AC60, Q40→AC51·AC61·AC62, Q41→AC27·EX46, Q42→AC5·AC29, Q43→AC63, Q44→AC56, Q45→AC64, Q46→AC65, Q47→AC24. 모두 충족.

## 인터페이스 불일치

없음. 요청 객체 필드(`id`, `type`, `target`, `summary`, `payload {id, name, min}`, `by`, `at`, `status`), `vault_change` 유형, 탭 값 Overview/Depositors, 입력 id `dq`, `dh`, `en`, `em`, 버튼 id `vault-csv`, `vault-edit`, `vault-exposed`, `vault-newdep`, `vault-edit-submit`이 스펙과 같다. 새 데이터 필드는 추가되지 않았다.

## 스펙 밖 변경

없음. 이전 차수에 스펙 질문이던 동작(낡은 Edit 버튼 클릭 시 다시 그리기, 큰 Min Deposit, `.page-head .sub` 공통 적용)은 Q40·Q36·Q45 답변으로 AC61·AC58·AC64가 되어 스펙 안의 변경이다.

## 기존 코드 수정

| 위치 | 내용 | 동작 변화 |
|---|---|---|
| e2e/earn-001.test.ts 220~230행 | AC24 테스트의 "Not built yet." 단언을 Vault Detail H1 "Hanwha Earn Vault II" 단언으로 바꿈 | 앱 동작 변화는 이 스펙의 AC2(빈 자리 → Vault Detail)로 생긴 것 |
| e2e/fnd-001-change.test.ts 71, 105행 | 탭 없는 화면 목록에서 `#/vault/VLT-001` 제외, H1 기대값을 'Hanwha Earn Vault'로 | 이 스펙의 AC12, AC2로 생긴 변화 |
| e2e/fnd-001.test.ts 243행 | `/vault/VLT-001`의 H1 기대값을 'Hanwha Earn Vault'로 | 이 스펙의 AC2로 생긴 변화 |

`web/styles.css`의 `.page-head .sub{overflow-wrap:anywhere}`는 AC64(Q45)가 모든 화면 적용을 정해 이제 스펙이 요구한 변경이다.

## 제외 항목 침범

없음. History 탭 없음(V `VAULT_TABS`), 수익률 시계열 없음, Exposed/New deposits 버튼에 `action` 없음(EARN-002 몫), 행 클릭 없음, CSV 파일 생성 없음(토스트만), 통지 상태(`notice`) 미사용, 승인·반려 코드 없음, FND-001 공통 부품(`web/views/components.ts`, `shell.ts`, H1 부품) 수정 없음.

## 스펙 질문

없음. 검증 리포트의 스펙 질문 1(요청 생성 함수의 인자 형태)과 2(not found를 `notFoundHtml`로 그리는 방식)는 결과가 AC54·AC42·AC46으로 정해져 있고 구현 방식의 선택이라 질문으로 올리지 않는다.

## 사람 확인 요청

없음. 화면 항목(B10~B14, AC64)은 E2E가 실제 브라우저에서 단언한다.

## 변이 분류 이의

없음. verify-report.md의 "다" 17건을 코드에서 직접 확인했다. `web/lib/vault.ts:97`(ui 값이 null로 들어오는 길 없음), `:100`(`includes`가 문자열 아닌 값에 거짓), `:111`(`hasOwnProperty` 참이면 값은 배열), `:126`(`roundFixed(…,2)`는 소수 정확히 2자리), `web/app.ts:631`(`focusAfterVaultEdit`는 제출·AC42 거절 뒤에만 불리고 그때 Edit은 늘 disabled이거나 없음), `:665`·`:668`·`:672`(제출 버튼은 열린 모달 안에만 있고 `en`, `em`이 늘 input), `:676`(뒤의 `render()`와 `focusAfterVaultEdit()`가 최종 포커스를 정함), `:613`·`:616`·`:641`·`:653` 모두 어떤 입력에서도 결과가 같다.

## 검증 agent에게 요청할 사항

없음.

## 개발 agent에게 요청할 수정 사항

없음.
