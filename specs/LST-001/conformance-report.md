판정: PASS
회차: 1
차수: 1

# LST-001 정합 체크 리포트 (보강 1차, 1회차)

새 스펙 전체(AC1~AC39, EX1~EX39, 6절, 5.2, 5.3, Q1~Q17, 공통 기준)를 기준으로 다시 썼다. 대조 대상 diff: `git diff main...HEAD -- . ':(exclude)specs'` (web/app.ts, web/lib/settings.ts, web/views/settings.ts, web/styles.css, test/lst-001*.test.ts, e2e/lst-001*.test.ts).

직접 실행: `npm test` 1012 통과 0 실패, `npm run typecheck`(= lint) 통과, `npm run e2e` 498 통과 0 실패.

아래 줄 번호는 각 파일 기준이다. L = web/lib/settings.ts, V = web/views/settings.ts.

## 대조표

| 스펙 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | V `settingsHtml` pageHead(title, button) | test/lst-001.test.ts "AC1", e2e/lst-001.test.ts "AC1 AC2 AC7 AC13" | h1 글자와 버튼 1개를 검사 |
| AC2 | 충족 | web/app.ts `registerAction(LST_ACTIONS.request, () => undefined)` | test/lst-001.test.ts "AC2", e2e/lst-001.test.ts "AC1 AC2 AC7 AC13", e2e/lst-001-verify.test.ts "B13 AC2 AC7 AC13" | 클릭·Enter·Space 뒤 #view HTML, hash 불변, 모달 0개 |
| AC3 | 충족 | L `pendingSettings`, V `bannerHtml` | test/lst-001.test.ts "AC3 EX1", "AC3 EX2", test/lst-001-verify.test.ts 불변식 | 배너 글자와 배열 순서 |
| AC4 | 충족 | L `pendingSettings` | test/lst-001.test.ts "AC4 EX3", "AC4 EX4" | |
| AC5 | 충족 | 배너 외 마크업이 요청과 무관 | test/lst-001.test.ts "AC5", test/lst-001-verify.test.ts "AC5", "AC3 AC5 EX2" | 배너 제거 화면 = 대기 없음 화면 문자열 비교 |
| AC6 | 충족 | V `LST_COLLAT_COLUMNS`, collat 카드 | test/lst-001.test.ts "AC6 EX8", "AC6 collat 순서", "AC6 빈 배열" | 머리 8칸, 순서, 빈 표시 |
| AC7 | 충족 | V collat 카드 `.ch` 안 button, app.ts registerAction(addCollat) | test/lst-001.test.ts "AC7", e2e/lst-001.test.ts | |
| AC8 | 충족 | L `issuerText` | test/lst-001.test.ts "AC8 … EX5 EX6 EX7" (BUIDL "External · Securitize") | |
| AC9 | 충족 | L `issuerText` | test/lst-001.test.ts "AC9" (issuer 삭제), EX5/EX7 (빈 문자열) | |
| AC10 | 충족 | V collatRow `${c.max}%` 등 | test/lst-001.test.ts "AC10 EX10" | 40.5% |
| AC11 | 충족 | L `activeLltvs`, `marketsText` | test/lst-001.test.ts "AC11 EX9", "AC11 Unregistered", test/lst-001-verify.test.ts "AC11 소수" | 만기 지난 Active 포함(SAMPLE ACRED 4) |
| AC12 | 충족 | L `removalPending`, V collatRow | test/lst-001.test.ts "AC12 EX11", "AC12 In Review 아님", test/lst-001-verify.test.ts "AC12" 2개 | |
| AC13 | 충족 | V collatRow `ok`, badge tone | test/lst-001.test.ts "AC13 EX12", EX5~EX7 | Approved ok·Remove, 그 밖 warn·빈 칸 |
| AC14 | 충족 | V `LST_FEE_COLUMNS`, `FEE_ROWS` | test/lst-001.test.ts "AC14" | |
| AC15 | 충족 | V feesCard `num(g.fee,2)`, `lenderFee === 0` | test/lst-001.test.ts "AC15 EX13", "AC15 EX14", "AC15 fmt" | |
| AC16 | 충족 | V `LST_TEXT.feeNote` 고정 | test/lst-001.test.ts "AC16 EX36", test/lst-001-verify.test.ts "AC16" | |
| AC17 | 충족 | L `walletOf`, V feesCard kvRow | test/lst-001.test.ts "AC17 EX15/EX16/EX28", 대소문자·공백, 첫 지갑 | 전체 비교, 대소문자 무시, feeTo trim |
| AC18 | 충족 | V minimumsCard | test/lst-001.test.ts "AC18 EX17" | |
| AC19 | 충족 | V historyCard, `LST_HIST_COLUMNS` | test/lst-001.test.ts "AC19 EX18" | |
| AC20 | 충족 | V historyCard `table(..., histEmpty)` | test/lst-001.test.ts "AC20 EX19" | |
| AC21 | 충족 | V `LST_TEXT.histNote` | test/lst-001.test.ts "AC21" | |
| AC22 | 충족 | L settingsCheck 스프레드 덮어쓰기 | test/lst-001.test.ts "AC22" 2개, test/lst-001-verify.test.ts "AC22", 불변식 | 입력 불변(복사 비교), g 없음·일부 |
| AC23 | 충족 | L settingsCheck collat 순서 원소 | test/lst-001.test.ts EX21~EX24, "AC23 Active만", test/lst-001-verify.test.ts 불변식·MKT-1031 | 첫 원소, minL 100 |
| AC24 | 충족 | L fees 첫 원소 | test/lst-001.test.ts EX25~EX27, "경계 0", test/lst-001-verify.test.ts "AC24" 2개 | |
| AC25 | 충족 | L fees 둘째 원소 `walletOf` | test/lst-001.test.ts EX25~EX27, EX29, "AC25 공백" | |
| AC26 | 충족 | L mins | test/lst-001.test.ts "EX30", "EX31", test/lst-001-verify.test.ts "AC26" | |
| AC27 | 충족 | L mins 원소 1개, limits 미참조 | test/lst-001.test.ts "AC27", test/lst-001-verify.test.ts "AC27 6절" | |
| AC28 | 충족 | V 모든 데이터 삽입부 `esc()` | test/lst-001.test.ts "AC28 EX20", "AC28 모든 데이터 값", "AC28 globals", test/lst-001-verify-2.test.ts "AC38 AC28" | 태그 수 불변, 글자 그대로 |
| AC29 | 충족 | Borrow limits 카드 없음 | test/lst-001.test.ts "AC29" | |
| AC30 | 충족 | V `bannerHtml` `<div class="banner info">`, styles.css `.banner.info` | test/lst-001-change.test.ts "AC30", e2e/lst-001.test.ts "AC30 AC31"(light, dark) | 계산 색 = 토큰 색. components.ts `banner()` 미수정 |
| AC31 | 충족 | V `class="b"`, `class="mono"`, styles.css `.b{font-weight:700}`, `.mono` | test/lst-001.test.ts "AC31", e2e/lst-001.test.ts "AC30 AC31" | 계산 font-weight ≥ 600, font-family = --font-mono |
| AC32 | 충족 | L 133행 범위 원소 push | test/lst-001.test.ts EX32, EX33, "AC32" 단계별, test/lst-001-verify.test.ts "AC32" 2개 | |
| AC33 | 충족 | 같은 위치 | test/lst-001.test.ts "AC33 경계 안쪽", EX21~EX24 | |
| AC34 | 충족 | V `num()` -0 → 0 | test/lst-001.test.ts "AC34 EX34", "AC34 fee·minLend" | |
| AC35 | 충족 | V `num()` → `fmt` | test/lst-001.test.ts "AC35 EX35", "AC35 lenderFee·minBorrow" | |
| AC36 | 충족 | V `num()`(-0만 바꿈), `g.lenderFee === 0` | test/lst-001-change.test.ts "AC36" 3개, test/lst-001-verify.test.ts 불변식, e2e/lst-001-verify-2.test.ts "AC36 EX37" | "-0.00%" not charged 없음, "-0 USDC" |
| AC37 | 충족 | V 네 카드 각각 `<section>`, settingsHtml에서 이어 붙임 | test/lst-001-change.test.ts "AC37", test/lst-001-verify-2.test.ts "AC37", e2e/lst-001-verify-2.test.ts "AC37" | 깊이 1, 형제 4개 |
| AC38 | 충족 | V `LST_IDS`, `LST_ACTIONS`, `lstRemoveId(n)`, collatRow, app.ts registerAction 3개 | test/lst-001-change.test.ts "AC38" 4개, test/lst-001-verify-2.test.ts "AC38" 3개, e2e/lst-001-verify-2.test.ts "AC38 EX38 EX39" | 버튼 없는 행도 순번 차지 |
| AC39 | 충족 | V `kvRow`(Dashboard와 같은 마크업, `<div class="kv">` 안), `<p class="muted lst-note">`, styles.css 마지막 규칙(4칸 `white-space:normal;min-width:140px`, 기본 `th,td` nowrap) | test/lst-001-change.test.ts "AC39" 3개, test/lst-001-verify-2.test.ts "AC39" 2개, e2e/lst-001-verify-2.test.ts "AC39" 2개 | 계산 스타일을 Dashboard와 비교, 1280/400px 칸별 white-space·min-width |
| EX1~EX39 | 충족 | 위 AC와 같음 | 각 EX 이름의 테스트(EX1~EX39 모두 단위 또는 E2E 테스트에 있음) | 기대 글자 그대로 단언 |
| 6절 collat 빈 배열 | 충족 | components.ts `table()` 기본 빈 표시 | test/lst-001.test.ts "AC6 빈 배열" | |
| 6절 Active 마켓 없음 | 충족 | L marketsText, minL 100 | EX9, EX24 테스트 | |
| 6절 만기 지난 Active | 충족 | L activeLltvs | test/lst-001-verify.test.ts "AC23 6절 MKT-1031", EX5 | |
| 6절 Unregistered 낮은 LLTV | 충족 | L activeLltvs | test/lst-001.test.ts "AC11 Unregistered", "AC23 Active만" | |
| 6절 feeTo 불일치 / 앞 6자만 같음 | 충족 | L walletOf | EX16, EX26, EX28, EX29 테스트 | |
| 6절 g에 다른 키 | 충족(계약 밖) | 검사하지 않음 | 해당 없음(스펙이 동작을 정하지 않음) | |
| 6절 단계 값 범위 밖 | 충족 | L 133행 | EX32, AC33 테스트 | |
| 6절 mins limits 없음·작음 | 충족 | L mins | test/lst-001-verify.test.ts "AC27 6절", test/lst-001-change.test.ts "5.2" | |
| 6절 -0 / 반올림 0 음수 | 충족 | V num | AC34, AC36 테스트 | |
| 6절 settings 요청 여러 건 / 다른 유형 | 충족 | L pendingSettings | EX2, EX4 테스트 | |
| 6절 setHist 빈 배열 / 특수 문자 | 충족 | V historyCard, esc | EX19, EX20 테스트 | |
| 6절 권한 lp / ops·appr·co | 충족 | FND-001 메뉴 규칙, 화면에 역할 분기 없음 | e2e/lst-001-verify.test.ts "6절 권한" | |
| 6절 외부 호출 실패, 중복 요청 | 충족(해당 없음) | 외부 호출·쓰기 동작 없음 | diff 확인 | |
| 6절 요율 경계 0·5, LTV 같음 | 충족 | L fees, collat | EX25, "AC24 경계 0", EX23 | |
| 6절 형식 이탈 | 충족(계약 밖) | 스펙이 동작을 정하지 않음 | 해당 없음 | |
| 5.2 settingsCheck 위치·state 형식·반환 | 충족 | L `export function settingsCheck(payload, state)`, `SettingsState.limits?` | test/lst-001-change.test.ts "5.2" | |
| 5.3 화면 키·버튼 연결·.banner.info | 충족 | app.ts `registerView('settings', …)`, registerAction 3개, styles.css | e2e 화면 열기 테스트들, test/lst-001-change.test.ts "AC38 5.3", "AC30" | |
| Q1~Q17 | 충족 | 각 답변이 반영된 AC·5절·6절과 같음 | 위 행 | Q2→AC2·AC7·AC13, Q3→AC5, Q4→AC27, Q5→AC16, Q6→AC34·AC35, Q7→AC24, Q8→AC17·AC25, Q9→AC22, Q10·Q11→AC32·AC33, Q12→AC36, Q13→AC37, Q14→AC38, Q15→AC30, Q16→AC39, Q17→5.2 |
| B1 | 충족 | | `npm test` 1012 통과 | |
| B2 | 충족 | | `npm run lint`, `npm run typecheck` 통과 | |
| B3 | 충족 | 기존 함수 수정 없음(app.ts·styles.css는 추가만) | 기존 테스트 전부 통과, diff | |
| B10 | 충족 | | e2e/lst-001.test.ts "1280px", e2e/lst-001-verify.test.ts "B10 B12" | |
| B11 | 충족 | | e2e/lst-001.test.ts "400px", e2e/lst-001-verify.test.ts "B11 B12" | |
| B12 | 충족 | | 모든 LST E2E가 `errors`가 빈 배열인지 단언 | |
| B13 | 충족 | | e2e/lst-001-verify.test.ts "B13 AC2 AC7 AC13" | |
| B14 | 충족 | | e2e/lst-001-verify.test.ts "B14 AC30"(라이트·다크 4.5:1) | |
| B20~B22 | 해당 없음 | API 변경 없음. B22 적용 여부는 0절이 "사람이 정한다"로 남김 | | 스펙 질문 1 |

## 인터페이스 불일치

없음. `settingsCheck(payload, state)` 위치·이름·반환 형식, `state = { globals, limits?, treasury, markets }`, payload 형식(5.2 표), 화면 키 `settings`, 버튼 id·`data-action`·`data-value`(5.3 표), `.banner.info` 모두 스펙과 같다.

## 스펙 밖 변경

없음. styles.css의 `.lst-card{min-width:0}`, `.lst-card .ch`(카드 제목 줄 flex), `.lst-card .lst-note` 여백은 AC7(카드 머리 버튼), AC39(muted 문구), B10·B11(폭 조건)을 위한 배치 규칙이다. web/lib/settings.ts의 `pendingSettings`, `activeLltvs`, `marketsText`, `removalPending`, `issuerText`, `walletOf` 보조 함수와 타입은 각각 AC3·AC4, AC11·AC23, AC12, AC8·AC9, AC17·AC25에 연결된다.

## 기존 코드 수정

없음. web/app.ts는 import 1줄과 파일 끝 등록 5줄을 더했을 뿐 기존 줄을 바꾸지 않았다. web/styles.css는 파일 끝에 규칙을 더했다. 기존 테스트 파일은 바뀌지 않았다(diff의 테스트 파일은 모두 새 파일).

## 제외 항목 침범

없음. [Request change] 모달, [+ Add collateral]·[Remove]의 동작(세 동작은 빈 함수로 등록), Borrow limits 카드와 `limits` 검사, 영향 미리보기, 승인 반영·이력 추가, FND-001 공통 부품(components.ts `banner()` 미수정) 모두 구현에 들어가지 않았다.

## 스펙 질문

1. 공통 기준 B22(금액·수량을 부동소수로 계산하지 않는다)를 settingsCheck의 요율·최소 금액 비교(`number` 비교)에 적용하는지. 0절에 "사람이 정한다"로 남아 있다. 판정에 반영하지 않았다.

## 사람 확인 요청

없음. 화면 항목(AC30, AC31, AC37~AC39, B10~B14)은 E2E가 계산 스타일과 DOM으로 검사한다.

## 변이 분류 이의

없음. verify-report.md의 "다" 3건을 코드로 확인했다.
- L 101 `r.payload?.['a']` → `r.payload['a']`: `type === 'collat_remove' && status === 'In Review'`일 때만 평가된다. 이런 요청의 `payload` 누락은 5.1이 형식 이탈로 정해 계약 밖이다. `settings` 등 다른 유형의 `payload` 누락은 앞 조건에서 끝나므로 계약 안 입력에서 결과가 같다.
- V 80, V 131 `'</tr>'` 제거: 뒤에 항상 `<tr>` 또는 `</tbody>`가 와 HTML 파서가 같은 DOM을 만든다. 화면 결과가 같다.

## 검증 agent에게 요청할 사항

없음.

## 개발 agent에게 요청할 수정 사항

없음.
