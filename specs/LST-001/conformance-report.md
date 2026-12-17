판정: PASS
회차: 1
차수: 0

# LST-001 정합 체크 리포트

대조 범위: `git diff main...HEAD -- . ':(exclude)specs'` (web/app.ts, web/lib/settings.ts, web/views/settings.ts, web/styles.css, test/lst-001.test.ts, test/lst-001-verify.test.ts, e2e/lst-001.test.ts, e2e/lst-001-verify.test.ts)

직접 실행한 명령: `npm test` 993개 통과(실패 0), `npm run lint` 통과, `npm run e2e` 493개 통과(실패 0, 빌드 포함)

표기: U = test/lst-001.test.ts, UV = test/lst-001-verify.test.ts, E = e2e/lst-001.test.ts, EV = e2e/lst-001-verify.test.ts, V = web/views/settings.ts, L = web/lib/settings.ts

## 대조표

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | V `settingsHtml`의 `pageHead({title:'Lending Settings', actions: button('Request change', …)})` | U "AC1", EV "AC1 AC3 …", E "AC1 AC2 AC7 AC13" | h1 글자와 버튼 1개를 문자열과 실제 화면에서 확인한다 |
| AC2 | 충족 | V `LST_ACTIONS.request`, web/app.ts `registerAction(LST_ACTIONS.request, () => undefined)` | U "AC2", E "AC1 AC2 AC7 AC13", EV "B13 AC2 AC7 AC13" | 연결 동작 이름만 두고 누르면(클릭, Enter, Space) `#view` HTML과 주소가 같고 모달이 없다 |
| AC3 | 충족 | L `pendingSettings`, V `bannerHtml` | U "AC3 EX1", "AC3 EX2", UV "AC3 AC5 EX2", UV 불변식 "AC3 AC4 …", EV | 배너 글자 전체와 배열 순서를 비교한다 |
| AC4 | 충족 | L `pendingSettings`(type === 'settings' && status === 'In Review') | U "AC4 EX3", "AC4 EX4", UV 불변식 | 배너 0개, 다른 유형은 배너 없음 |
| AC5 | 충족 | V(행·카드에 잠금 표시 마크업 없음) | U "AC5", UV "AC5: Fees·Minimums …", UV "AC3 AC5 EX2" | 배너를 지운 HTML이 대기 없음 HTML과 같은지 비교한다 |
| AC6 | 충족 | V `LST_COLLAT_COLUMNS`, `collatRow`, `data.collat.map` | U "AC6 EX8", "AC6: collat 순서…", "AC6: collat이 빈 배열…", EV | 제목, 머리 8칸(8번째 빈 글자), 행 순서, Collateral = `a` |
| AC7 | 충족 | V `<div class="ch">` 안 `button('+ Add collateral', …)`, web/app.ts `registerAction(LST_ACTIONS.addCollat, …)` | U "AC7", E "AC1 AC2 AC7 AC13", EV "B13 …" | 카드 머리 안 버튼 1개, 누를 때 변화 없음 |
| AC8 | 충족 | L `issuerText` | U "AC8 AC9 … EX5 EX6 EX7"(BUIDL "External · Securitize"), U "AC28" | |
| AC9 | 충족 | L `issuerText`(`c.issuer ?` 분기) | U "AC9"(issuer 없음), U EX5·EX7(빈 문자열 "DAP-issued") | |
| AC10 | 충족 | V `${c.max}%` 등 | U "AC10 EX10"(40.5, 45.25, 52.125) | 자릿수 그대로 |
| AC11 | 충족 | L `activeLltvs`, `marketsText` | U "AC11 EX9", "AC11: Unregistered …", UV "AC11: 소수", UV 불변식, EV | N=0이면 "0", Unregistered·Pending 제외, 저장된 status만 본다 |
| AC12 | 충족 | L `removalPending`, V `collatRow`의 `rp` 분기 | U "AC12 EX11", "AC12: 제거 요청이 In Review가 아니거나…", UV "AC12" 2개, EV "B11 B12" | warn 배지 "Removal pending", 8번째 칸 빈 문자열 |
| AC13 | 충족 | V `collatRow`의 `ok`, `remove` | U "AC8 … AC13", "AC13 EX12", E, EV "B13 …" | Approved면 ok 배지와 Remove 버튼, 그 밖은 warn 배지와 빈 칸, 누를 때 변화 없음 |
| AC14 | 충족 | V `LST_FEE_COLUMNS`, `FEE_ROWS`, `feesCard` | U "AC14" | 제목, 머리 4열, 행 2개 고정 글자 |
| AC15 | 충족 | V `feesCard`의 `num(g.fee, 2)`, `lenderRate` | U "AC15 EX13", "AC15 EX14", "AC15: 천 단위", UV 불변식, EV | |
| AC16 | 충족 | V `LST_TEXT.feeNote` | U "AC16 EX36", UV "AC16" | 기획 문서 문구와 글자 비교, 요율 변경 시 같음 |
| AC17 | 충족 | L `walletOf`(feeTo trim + 소문자, 전체 비교, 첫 지갑), V `kvRow('Fee recipient', …)`, `kvRow('Wallet', …)` | U "AC17 EX15", "EX16", "EX28", "대소문자 무시…", "첫 지갑", UV "AC17 AC25" 3개, UV "AC17: label이 빈 문자열" | Fee recipient는 원래 글자 그대로 |
| AC18 | 충족 | V `minimumsCard` | U "AC18 EX17", EV | |
| AC19 | 충족 | V `historyCard`, `LST_HIST_COLUMNS` | U "AC19 EX18", EV | 제목 건수, 머리 7열, 행 순서와 칸 순서 |
| AC20 | 충족 | V `table(LST_HIST_COLUMNS, rows, LST_TEXT.histEmpty)` | U "AC20 EX19" | |
| AC21 | 충족 | V `LST_TEXT.histNote` | U "AC21" | |
| AC22 | 충족 | L `settingsCheck`(`{ ...state.globals, ...payload.g }`, 입력 비변경) | U "AC22" 2개, UV "AC22: g가 빈 객체", UV 불변식(입력 비변경) | |
| AC23 | 충족 | L `settingsCheck` collat 분기 | U "AC23 AC33 EX21~EX24", "AC23: minL은 Active…", UV "AC23 AC33", "AC23 AC32", "AC23 6절", UV 불변식 | 문구, 엄격 부등호, minL 100, 순서 원소가 첫 원소 |
| AC24 | 충족 | L fees 분기 첫 원소 | U "EX25", "EX26", "EX27", "AC24: 요율 경계 0", UV "AC24" 2개, UV 불변식 | 0·5 경계 통과 |
| AC25 | 충족 | L fees 분기 둘째 원소(`walletOf`) | U "EX25~EX27", "EX29", "AC25: feeTo 앞뒤 공백", UV "AC17 AC25" | |
| AC26 | 충족 | L mins 분기 | U "EX30", "EX31", UV "AC26", UV 불변식 | |
| AC27 | 충족 | L mins 분기(원소 1개, limits 미참조) | U "AC26 AC27 EX31", "AC27"(limits getter가 던지면 실패하는 함정), UV "AC27 6절" | |
| AC28 | 충족 | V 모든 데이터 값 `esc()` 경유, components `badge`·`table`·`pageHead` | U "AC28 EX20", "AC28: 모든 데이터 값", "AC28: globals 숫자 칸" | 태그 수 비교와 글자 그대로 표시를 함께 본다. 숫자 필드(`max`, `lltv` 등)는 형식상 특수 문자를 담을 수 없어 문자열 주입으로 새 요소가 생기지 않는 것만 확인된다(입력 계약 5.1) |
| AC29 | 충족 | V(Borrow limits 카드 없음) | U "AC29", EV | |
| AC30 | 충족 | V `<div class="banner info">`, web/styles.css `.banner.info` | U "AC30", E "AC30 AC31"(계산된 배경·글자색이 `--info-bg`·`--info`와 같음, 라이트·다크) | |
| AC31 | 충족 | V `class="b"`, `class="mono"`, styles.css 기존 `.b{font-weight:700}`, `.mono` | U "AC31", E "AC30 AC31"(계산된 font-weight ≥ 600, font-family = `--font-mono`) | |
| AC32 | 충족 | L `if (![max, a1, a2].every((v) => v > 0 && v < 100)) out.push(…)` | U "EX32", "EX33", "AC32: 각 단계…", UV "AC32" 2개, UV 불변식 | 원소 2개, 범위 원소 1개 |
| AC33 | 충족 | 같은 곳 | U "EX21~EX24", "AC33: 경계 바로 안쪽", UV 불변식 | |
| AC34 | 충족 | V `num`(`v === 0 ? 0 : v`) | U "AC34 EX34", "AC34: fee와 minLend", UV 불변식 | 네 값 모두 확인 |
| AC35 | 충족 | V `num` → `fmt` | U "AC35 EX35", "AC35: lenderFee와 minBorrow", UV 불변식 | |

### 4.1 예시

| 항목 | 판정 | 검증 테스트 |
|---|---|---|
| EX1 | 충족 | U "AC3 EX1", EV |
| EX2 | 충족 | U "AC3 EX2", UV "AC3 AC5 EX2" |
| EX3 | 충족 | U "AC4 EX3" |
| EX4 | 충족 | U "AC4 EX4" |
| EX5 | 충족 | U "AC8 … EX5 EX6 EX7", EV |
| EX6 | 충족 | 같음 |
| EX7 | 충족 | 같음 |
| EX8 | 충족 | U "AC6 EX8", EV |
| EX9 | 충족 | U "AC11 EX9" |
| EX10 | 충족 | U "AC10 EX10" |
| EX11 | 충족 | U "AC12 EX11" |
| EX12 | 충족 | U "AC13 EX12" |
| EX13 | 충족 | U "AC15 EX13", EV |
| EX14 | 충족 | U "AC15 EX14" |
| EX15 | 충족 | U "AC17 EX15", EV |
| EX16 | 충족 | U "AC17 EX16" |
| EX17 | 충족 | U "AC18 EX17", EV |
| EX18 | 충족 | U "AC19 EX18", EV |
| EX19 | 충족 | U "AC20 EX19" |
| EX20 | 충족 | U "AC28 EX20" |
| EX21~EX24 | 충족 | U "AC23 AC33 EX21"~"EX24"(결과 배열 전체 비교) |
| EX25~EX27 | 충족 | U 해당 테스트(결과 배열 전체 비교) |
| EX28 | 충족 | U "AC17 EX28" |
| EX29 | 충족 | U "AC25 EX29" |
| EX30, EX31 | 충족 | U "AC26 AC27 EX30", "EX31" |
| EX32, EX33 | 충족 | U "AC23 AC32 EX32", "EX33" |
| EX34 | 충족 | U "AC34 EX34" |
| EX35 | 충족 | U "AC35 EX35" |
| EX36 | 충족 | U "AC16 EX36" |

### 6. 엣지 케이스·오류 처리

| 상황 | 판정 | 구현 위치 | 검증 테스트 |
|---|---|---|---|
| `collat` 빈 배열 | 충족 | components `table` 기본 빈 표시 | U "AC6: collat이 빈 배열" |
| Active 마켓 없음 | 충족 | L `marketsText`, `settingsCheck` minL | U "EX9", "EX24" |
| 만기 지났지만 Active | 충족 | L `activeLltvs`(status만 봄) | UV "AC23 6절", EX5 ACRED "4 · …"(MKT-1031 포함) |
| LLTV 더 낮은 Unregistered | 충족 | 같음 | U "AC11: Unregistered", EX6 |
| `feeTo` 불일치 | 충족 | L `walletOf` | U "EX16", "EX26" |
| 앞 6자만 같음 | 충족 | L `walletOf` 전체 비교 | U "EX28", "EX29" |
| `payload.g`에 다른 키 | 충족(계약 밖, 검사 안 함) | L fees/mins 분기는 정해진 키만 읽음 | 해당 없음(스펙이 동작을 정하지 않음) |
| collat 단계 값 범위 밖 | 충족 | L | U "EX32", "AC32" |
| mins에서 limits 없음·작음 | 충족 | L | U "EX31", "AC27", UV "AC27 6절" |
| 표시 값 -0 | 충족 | V `num` | U "AC34" |
| 대기 settings 여러 건 | 충족 | L `pendingSettings` | U "EX2" |
| 다른 유형 대기 요청 | 충족 | L `pendingSettings` | U "EX4" |
| `setHist` 빈 배열 | 충족 | V `historyCard` | U "EX19" |
| HTML 특수 문자 | 충족 | V `esc()` | U "AC28" 3개 |
| 권한 lp | 충족 | FND-001 메뉴 규칙(변경 없음) | EV "6절 권한" |
| 권한 ops·appr·co | 충족 | V(역할 분기 없음) | EV "6절 권한"(세 역할 `#view` HTML 동일) |
| 외부 호출 실패 | 해당 없음 | 외부 호출 없음 | - |
| 중복 요청 | 해당 없음 | 쓰기 동작 없음 | - |
| 요율 경계 0·5 | 충족 | L | U "EX25", "AC24: 요율 경계 0" |
| LTV 단계가 서로 같음 | 충족 | L 엄격 부등호 | U "EX23" |
| settingsCheck 형식 이탈 | 해당 없음(계약 밖) | - | - |

### 미결 질문 답변

| 항목 | 판정 | 근거 |
|---|---|---|
| Q1 | 충족 | 형식 검사를 두지 않고 kind 3종만 다룬다(L `SettingsPayload` 유니온) |
| Q2 | 충족 | 세 버튼을 그리고 빈 동작으로 연결만 둔다(AC2, AC7, AC13) |
| Q3 | 충족 | AC5 |
| Q4 | 충족 | AC27 |
| Q5 | 충족 | AC16 |
| Q6 | 충족 | AC34, AC35 |
| Q7 | 충족 | AC24(lenderFee 검사 포함) |
| Q8 | 충족 | AC17, AC25 |
| Q9 | 충족 | AC22 |
| Q10 | 충족 | AC32, AC33, AC26 |
| Q11 | 충족 | AC32, AC33(순서 원소 뒤, 범위 밖일 때만, 원소 1개) |

### 공통 기준(specs/_baseline.md)

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | `npm test` 993개 통과, `npm run e2e` 493개 통과 |
| B2 | 충족 | `npm run lint`(= typecheck) 통과 |
| B3 | 충족 | 기존 파일 변경은 web/app.ts 추가 줄과 web/styles.css 끝의 새 규칙뿐이고 기존 테스트 모두 통과 |
| B10 | 충족 | EV "B10 B12", E "폭 1280px" |
| B11 | 충족 | EV "B11 B12", E "폭 400px" |
| B12 | 충족 | 모든 E·EV 테스트의 `errors` 빈 배열 확인 |
| B13 | 충족 | EV "B13 AC2 AC7 AC13"(Tab으로 다섯 버튼 도달) |
| B14 | 충족 | EV "B14 AC30"(라이트·다크 4.5:1) |
| B20~B22 | 해당 없음 | API가 없는 변경이다. B22 적용 여부는 스펙 0절이 사람에게 남겼다(스펙 질문 1) |

## 인터페이스 불일치

없음. `settingsCheck(payload, state)`는 web/lib/settings.ts(CLAUDE.md 규칙상 스펙의 `.js` 경로 = `.ts`)에 있고, `state`는 `{ globals, limits?, treasury, markets }`, 반환은 `[string, boolean][]`이다. 화면 함수는 `settingsHtml(data) => string`이고 화면 키 `settings`로 등록됐다(web/app.ts).

## 스펙 밖 변경

없음. 연결 확인
- web/app.ts: import와 `registerAction` 3개, `registerView('settings', …)` → 5.3, AC2, AC7, AC13
- web/styles.css `.banner.info` → AC30. `.lst-card` 등 배치 규칙 → B10, B11과 CLAUDE.md 화면 규칙(폭 400px)
- web/lib/settings.ts의 보조 함수(`pendingSettings`, `activeLltvs`, `marketsText`, `removalPending`, `issuerText`, `walletOf`) → AC3, AC4, AC11, AC12, AC8, AC9, AC17, AC25
- 버튼 고정 id(`lst-request-change`, `lst-add-collateral`, `lst-remove-{n}`) → CLAUDE.md "모든 입력 컨트롤에 고정 id"

## 기존 코드 수정

없음. web/app.ts는 import 한 줄과 파일 끝 `init()` 앞에 등록 코드를 더했고, web/styles.css는 끝에 새 규칙을 더했다. 기존 함수, 기존 규칙, 기존 테스트는 바뀌지 않았다.

## 제외 항목 침범

없음. [Request change] 모달, [+ Add collateral]·[Remove] 동작과 모달, Borrow limits 카드와 `limits` 검사, 영향 미리보기, 승인 반영과 이력 추가가 들어가지 않았다. 세 버튼의 동작은 `() => undefined`다.

## 스펙 질문

판정에 영향 없음.

1. 공통 기준 B22(금액·수량을 부동소수로 계산하지 않는다)를 이 화면과 settingsCheck의 요율·최소 금액 비교에 적용하는지. 스펙 0절이 사람이 정한다고 남겼다. 지금 구현은 `number` 비교다.
2. 반올림하면 0이 되는 음수(`lenderFee = -0.001`, `minBorrow = -0.4`)의 표시. AC34는 -0만 정한다. 지금은 "-0.00%"(뒤에 " · not charged for now" 없음), "-0 USDC"로 보인다.
3. 승인 담보, Fees, Minimums, Change history 카드가 서로 형제로 놓여야 하는지(검증 리포트의 변이 "나", web/views/settings.ts 156행 `'</section>'` 제거). 스펙은 카드 배치를 정하지 않았다.

## 사람 확인 요청

없음. 화면 항목(AC30, AC31, B10~B14)은 E2E 테스트가 계산된 스타일과 배치로 확인한다.

## 변이 분류 이의

없음. verify-report.md의 "다" 3건을 코드에서 확인했다.
- web/lib/settings.ts:101 `r.payload?.['a']` → `r.payload['a']`: `r.type === 'collat_remove' && r.status === 'In Review'`가 참일 때만 실행된다. 이런 요청에 `payload`가 없는 것은 5.1이 형식 이탈로 정한 입력이라 계약 안에서는 결과가 같다.
- web/views/settings.ts:80, 131 `'</tr>'` 제거: 각 행 뒤에는 항상 다음 `<tr>` 또는 `table()`이 붙이는 `</tbody>`가 와서 HTML 파서가 행을 닫는다. 만들어지는 DOM이 같다.

## 검증 agent에게 요청할 사항

없음

## 개발 agent에게 요청할 수정 사항

없음
