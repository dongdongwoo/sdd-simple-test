판정: PASS
회차: 1
차수: 0

# MKT-004 정합 체크 리포트

대조 기준: specs/MKT-004/spec.md(상태 승인), specs/_baseline.md. 비교 범위: `git diff main...HEAD -- . ':(exclude)specs'`(15개 파일).
직접 실행: `npm test` 898개 통과, `npm run typecheck`(= lint) 통과, `npm run e2e` 477개 통과.
manual-checks.md는 없다. 화면 항목은 모두 E2E(실제 Chrome)로 확인할 수 있어 사람 확인이 필요한 항목이 없다.

약칭: U = test/mkt-004.test.ts, UV = test/mkt-004-verify.test.ts, E = e2e/mkt-004.test.ts, EV = e2e/mkt-004-verify.test.ts, L = web/lib/gates.ts, V = web/views/gates.ts

## 대조표

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | V `listCardHtml`(`Gates · ${fmt(data.gates.length, 0)}`) | U "AC1 AC2 EX1", "AC1 AC2 AC13 AC18 AC19 EX19", "AC1: 제목 수는 fmt(n, 0)" | 3, 4(st Pending 포함), 1,234를 단언 |
| AC2 | 충족 | V `listCardHtml`(`data.gates.map`) | U "AC1 AC2 EX1", EX19 테스트 | 행 이름 순서 [EG, LG, VG], 4행 |
| AC3 | 충족 | V `listCardHtml`, `GATE_TEXT.listNote` | U "AC3 EX12" | 제목 줄 버튼 HTML과 표 아래 문구 전체를 EX12 문자열과 비교 |
| AC4 | 충족 | V `GATE_COLUMNS`, `gateRowHtml` | U "AC4 AC5" | 헤더 10열 순서, Type·Contract = kind·addr |
| AC5 | 충족 | V `gateRowHtml` 마지막 `<td></td>` | U "AC4 AC5" | 모든 행 마지막 칸 HTML이 빈 문자열 |
| AC6 | 충족 | L `gateMembers`, `rowGate`, `gateRows` | U "AC6 EX10 EX17", "AC6 5.1", UV 불변식 | 212, 184, 215, 1,212, base 없음 → 1, gate null·빈 문자열 → EG-01 |
| AC7 | 충족 | L `gateMembers`(liqs 전체 Member 수) | U "AC7 6장", UV 불변식 | Removed 제외, gate 값 무관, LG-02도 같은 값, 0명 → `0` |
| AC8 | 충족 | L `gatePendingFailed`(`/pending/i`, `/failed/i`) | U "AC8" | 대소문자 섞인 입력 `2 / 2`, VG `1 / 0` |
| AC9 | 충족 | L `pendingLiqRequests` | U "AC9 EX16 EX20" | liq_ + In Review만, payload.gate 무관, LG-01·LG-02 같은 값 |
| AC10 | 충족 | L `gateUseCount`, `vaultVg` | U "AC10 EX8 5.1" | vg 없음 → DEF_VG, null → 게이트 없음, Deactivated 제외 |
| AC11 | 충족 | L `gateUseCount`, `marketEg`, `marketLg`(기존 `marketStatus` 사용) | U "AC11 EX5 EX6 EX7", "AC11: eg · lg가 null", "AC11: Active 마켓은…", UV 불변식 | 5, 6(mkt_register 요청), 6(Active 포지션), 기본 주소 대체, 다른 주소 제외 |
| AC12 | 충족 | L `useLabel` | U "AC12", "AC10 EX8"(`1 vault`) | 단위, 복수형, `1,234 markets` |
| AC13 | 충족 | L `gateSync`, V `syncHtml` | U "AC13 AC14 AC15 AC16", EX19 테스트 | Registered 아님 → 칸 HTML `—` |
| AC14 | 충족 | L `hasUnsynced`, V `gateRowHtml`(`hl-warn`) | U "EX2", "AC14 AC15", "AC14 AC23: 목록 행 여는 태그", UV 불변식 | 경고 배지, 행 `hl-warn`, Pending 값 없음 |
| AC15 | 충족 | 같음 | U "AC14 AC15", "EX4" | 정상 배지 `Synced`, `hl-warn` 없음 |
| AC16 | 충족 | L `hasUnsynced`(isAutoGate 조건) | U "AC13 AC14 AC15 AC16", "EX3" | 명단 행을 LG-01로 돌려도 Synced |
| AC17 | 충족 | L `gateBasis` | U "AC17" | EG-02(Registered)도 같은 문구 |
| AC18 | 충족 | V `gateRowHtml` Status 배지 | U "AC18", EX19 테스트 | Registered ok, Retired·Pending neu |
| AC19 | 충족 | L `selectedGate` | U "AC19 AC21 AC22", E "AC19 AC23 AC38 EX1" | 첫 Registered(앞에 비Registered 있어도 EG-01) |
| AC20 | 충족 | app.ts `GATE_ACTIONS.select` 동작, V `gatesHtml` | U "AC20", E "AC20 AC37 EX11 EX15", EV "6장 AC20" | 다른 칸 클릭으로 선택 변경, 명단 카드 1개 |
| AC21 | 충족 | L `selectedGate` | U "AC19 AC21 AC22", "AC21 AC22 6장" | 없는 id → EG-01 |
| AC22 | 충족 | L `selectedGate`, V `gatesHtml`(`if (!sel) return list`) | U "AC21 AC22 6장" | 명단 카드 없음 |
| AC23 | 충족 | V `gateRowHtml`(aria-selected, `gate-sel`, `▸`), styles.css `.gate-card tr.gate-sel`(토큰 `--accent-soft`, `--accent`) | U "AC23 EX1 EX11", "AC14 AC23", E "AC23 6장 (light/dark)", EV "B14" | 선택 행만 aria-selected·▸·배경·막대, 겹칠 때 선택 배경, Out of sync 글자 유지, 선택 이동 시 경고 배경 복귀 |
| AC24 | 충족 | V `autoCardHtml`, `membersHead` | U "AC24 AC25 AC38 EX1 EX9" | 제목과 [Retry sync] 위치 |
| AC25 | 충족 | L `retryDisabledReason`, V `autoCardHtml`, components `button`(disabled + `.why`) | U "AC25 AC38 EX10 EX11 EX14 EX21", "AC21 AC22 6장", E "AC25 B13", UV 불변식 | 활성/비활성, 이유 `Synced`·`Not registered`, Tab 포커스 안 감 |
| AC26 | 충족 | V `autoCardHtml`, `GATE_TEXT.enterDesc/vaultDesc` | U "AC26 AC27 AC28 EX11 EX13 EX14" | EX13 문구와 문자열 비교 |
| AC27 | 충족 | V `autoCardHtml`(`banner neu`) | 같음 | Vault만 중립 배너, Enter 없음 |
| AC28 | 충족 | V `autoCardHtml`(`g.initial === true`, `banner warn`) | 같음, UV 불변식 | true면 있음, 없음·false면 없음 |
| AC29 | 충족 | V `memberRowHtml`, `MEMBER_COLUMNS` | U "AC29 AC30 EX9", "AC29 AC31 EX11 EX17", "AC25…EX21"(No changes) | 열 값, 순서, 빈 문구 |
| AC30 | 충족 | L `memberTone`, `memberRowClass` | U "AC30", "AC29 AC30 EX9" | failed 우선, 대소문자 무시, Removed neu |
| AC31 | 충족 | V `autoCardHtml` 마지막 문단 | U "AC29 AC31 EX11 EX17", UV 불변식 | 184, 212, 1,212 |
| AC32 | 충족 | V `liqCardHtml`, `liqRowHtml`, `LIQ_COLUMNS` | U "AC32 AC33 AC35 AC38 EX15", "AC32 6장" | 비주 버튼, 설명, 열 값, 빈 문구, 두 게이트 같은 명단 |
| AC33 | 충족 | L `liqRemovalPending`, V `liqRowHtml` | U "AC33 EX16 EX20", "AC33: Member가 아닌…" | Removal pending 경고·Remove 없음(payload.gate 무관), 비Member 중립·Remove 없음 |
| AC34 | 충족 | V(네 버튼에 data-action 없음), app.ts(동작 등록 없음) | U "AC34", E "AC34", EV "B13 AC40 AC33" | 클릭·Enter 뒤 #view HTML·주소·모달·토스트 불변, 버튼은 보이고 활성 |
| AC35 | 충족 | V `GATE_IDS`, `gateSelectId`, `liqRemoveId` | U "AC35", "AC40 AC35", "AC33: …행 순번 id" | 모든 id 이름, 중복 없음 |
| AC36 | 충족 | V `gatesHtml`(역할 인자 없음) | U "AC36", EV "AC36" | ops·appr·co에서 두 카드 outerHTML 동일 |
| AC37 | 충족 | app.ts(선택을 `ui`에 두고 주소에 넣지 않음, 기존 메뉴 이동 시 `ui = {}`) | E "AC20 AC37…", "AC37" | 선택 시 hash·이력 불변, 새로 고침·메뉴 후 EG-01, Gates 탭 복원 |
| AC38 | 충족 | V `membersHead` | U "AC24…", "AC25…EX21", "AC32…EX15", E "AC19 AC23 AC38 EX1" | 세 유형 모두 `Sync` + 배지/`—` |
| AC39 | 충족 | V `listCardHtml` + components `table` 기본 `No results` | U "AC39 EX18", "AC39 5.1" | 제목 `Gates · 0`, 헤더, `No results`, 명단 카드 없음 |
| AC40 | 충족 | V 링크(`tabindex="0"`, id), app.ts keydown 처리와 포커스 복원 | U "AC40 AC35", E "AC40 B13", EV "B13 AC40 AC33" | Tab 순서, Enter 선택, 다시 그린 뒤 포커스 유지. 게이트 행 안에 버튼이 없어 "행 안 버튼" 조건은 해당 대상 없음(U "AC40 AC35"가 목록 카드에 data-action 버튼 없음 단언) |

### 4.1 예시

| 항목 | 판정 | 검증 테스트 | 근거 |
|---|---|---|---|
| EX1 | 충족 | U "AC1 AC2 EX1", "AC23 EX1 EX11", "AC24 AC25 AC38 EX1 EX9", E "AC19 AC23 AC38 EX1", E "AC23 6장" | 제목, 순서, 선택, ▸, 선택 배경, 명단 제목, Sync 표시 |
| EX2 | 충족 | U "EX2" | 행 값 전체 비교, 배지, hl-warn |
| EX3 | 충족 | U "EX3" | |
| EX4 | 충족 | U "EX4" | |
| EX5 | 충족 | U "AC11 EX5 EX6 EX7" | 수 5. 제외 3개 마켓은 수로 간접 확인 |
| EX6 | 충족 | U "AC11 EX5 EX6 EX7" | EG·LG `6 markets` |
| EX7 | 충족 | 같음 | 6 |
| EX8 | 충족 | U "AC10 EX8 5.1" | `1 vault` |
| EX9 | 충족 | U "AC24…EX9", "AC29 AC30 EX9", "AC29 AC31…" | 행 순서·배지·강조·INV-0233 값·212 |
| EX10 | 충족 | U "AC6 EX10 EX17", "AC14 AC15", "AC25…EX10" | 215, 0 / 0, Synced, 비활성 `Synced` |
| EX11 | 충족 | U "AC25…EX11", "AC26…EX11", "AC29 AC31 EX11", "AC23 EX1 EX11", E "AC20 AC37 EX11" | |
| EX12 | 충족 | U "AC3 EX12" | 문자열 전체 비교 |
| EX13 | 충족 | U "AC26…EX13", "AC32…EX15" | 다섯 문구 문자열 비교 |
| EX14 | 충족 | U "AC26…EX14", "AC25…EX14" | 두 배너, 비활성 `Synced` |
| EX15 | 충족 | U "AC32 AC33 AC35 AC38 EX15" | 두 행 전체 값과 Remove |
| EX16 | 충족 | U "AC9 EX16 EX20", "AC33 EX16 EX20" | `1 / 0`, Removal pending, A는 그대로 |
| EX17 | 충족 | U "AC6 EX10 EX17", "AC29 AC31 EX11 EX17" | `1,212` |
| EX18 | 충족 | U "AC39 EX18" | |
| EX19 | 충족 | U "AC1 AC2 AC13 AC18 AC19 EX19" | |
| EX20 | 충족 | U "AC9 EX16 EX20", "AC33 EX16 EX20" | payload.gate LG-02, 설명 문구 그대로 |
| EX21 | 충족 | U "AC25…EX21" | 제목, `—`, `Not registered`, `No changes` |

### 6장 엣지 케이스

| 상황 | 판정 | 구현 위치 | 검증 테스트 |
|---|---|---|---|
| gates 빈 목록 | 충족 | V `listCardHtml`, `gatesHtml` | U "AC39 EX18" |
| Liquidator 게이트 둘 이상 | 충족 | L `gateMembers`, `pendingLiqRequests`, `liqRemovalPending` | U "AC7 6장", "AC9…", "AC32 6장", UV 불변식 |
| payload.gate가 없는 id·다른 id | 충족 | L 같음 | U "AC9 EX16 EX20", "AC33 EX16 EX20" |
| 선택 행이 Out of sync | 충족 | styles.css `.gate-card tr.gate-sel td` | E "AC23 6장 (light/dark)" |
| 메뉴·새로 고침 | 충족 | app.ts | E "AC37" |
| Member 청산자 1명뿐 | 충족 | V `liqRowHtml`(인원 조건 없음) | U "AC33: Member가 아닌…"(Member 1명에게 liq-remove-2) |
| Registered 아닌 게이트만 | 충족 | L `selectedGate`, V | U "AC21 AC22 6장"(목록 1행, Sync `—`, 카드 없음, 선택 시 비활성 Not registered) |
| 같은 행 다시·빠르게 두 번 | 충족 | app.ts 선택 동작 | E "AC20 AC37…"(dblclick), EV "6장 AC20" |
| 없는 게이트 id | 충족 | L `selectedGate` | U "AC21 AC22 6장" |
| 자동 게이트 명단 0개 | 충족 | L, V | U "6장: 자동 게이트 명단 행 0개" |
| 청산자 0명 | 충족 | L, V | U "AC7 6장", "AC32 6장" |
| `<`, `&`, `"` 데이터 | 충족 | V 전체 `esc()` | U "6장: 데이터 값은 이스케이프한다" |
| lp 역할 | 충족 | FND-001(이 변경이 손대지 않음) | 기존 FND-001 테스트 통과 |
| 외부 호출 실패 | 충족 | 외부 호출 없음(diff에 fetch 등 없음) | 해당 없음(코드 확인) |
| 네 버튼 클릭 | 충족 | V, app.ts | U "AC34", E "AC34", EV "B13 AC40 AC33" |
| 링크 Enter 뒤 다시 그림 | 충족 | app.ts `focus()` | E "AC40 B13" |

### 5장 데이터, 5.2

| 항목 | 판정 | 구현 위치 | 검증 테스트 |
|---|---|---|---|
| 5.2 EG-01 `base` 211, `initial` 넣지 않음 | 충족 | web/data/sample.ts | U "5.2" |
| 5.1 기본값(enter.gate, eg/lg null·빈 문자열, vg undefined/null, base, initial) | 충족 | L `rowGate`, `marketEg/Lg`, `vaultVg`, `gateMembers`, V `g.initial === true` | U "AC6 5.1", "AC11: eg · lg…", "AC10 EX8 5.1", "AC6…noBase", "AC26…off" |
| liqs.gate · payload.gate를 읽지 않음 | 충족 | L | U "AC7 6장", "AC9…", "AC33…" |

### 미결 질문 답변

| 질문 | 판정 | 근거 |
|---|---|---|
| Q1 | 충족 | 형식 검증 코드를 넣지 않음(제외 준수) |
| Q2 | 충족 | `SyncState`에 Pending 없음, AC14 테스트 |
| Q3 | 충족 | AC7, AC32 |
| Q4 | 충족 | AC1, EX19 |
| Q5 | 충족 | AC37 |
| Q6 | 충족 | AC17, AC26, AC27 |
| Q7 | 충족 | AC23 |
| Q8 | 충족 | AC40 |
| Q9 | 충족 | AC25 |
| Q10 | 충족 | AC1, AC6, AC7, AC12, AC31 |
| Q11 | 충족 | AC34 |
| Q12 | 충족 | AC38 |
| Q13 | 충족 | AC39 |
| Q14 | 충족 | AC34 |
| Q15 | 충족 | AC9, AC32, AC33, EX20 |
| Q16 | 충족 | AC23, AC25 |
| Q17 | 충족 | AC40 |

### 공통 기준

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | `npm test` 898개, `npm run e2e` 477개 통과(직접 실행) |
| B2 | 충족 | `npm run typecheck`(lint와 같음) 통과 |
| B3 | 충족 | 기존 동작 변화는 MKT-001 AC3가 "MKT-004 구현 전에는"으로 한정한 Gates 탭 자리 문구뿐이고, 이는 R1이 요구한 것이다. 아래 "기존 코드 수정" 참고 |
| B10 | 충족 | E "B10", EV "B10 B12" |
| B11 | 충족 | E "B11"(세 게이트 선택마다 400px 문서 가로 스크롤 0) |
| B12 | 충족 | EV "B10 B12", E 각 테스트의 `errors` 빈 목록 |
| B13 | 충족 | E "AC40 B13", "AC25 B13", EV "B13 AC40 AC33" |
| B14 | 충족 | EV "B14"(라이트·다크, 세 게이트 선택, 두 카드 글자 4.5:1 이상) |

## 인터페이스 불일치

없음. API·스키마·이벤트 변경은 스펙대로 없다. 데이터 필드 이름(5장 표)과 5.2 `base`가 스펙과 같다.

## 스펙 밖 변경

없음.

## 기존 코드 수정

| 위치 | 내용 | 동작 변화 |
|---|---|---|
| web/views/markets.ts | `MKT_GATES_PLACEHOLDER` 삭제, Gates 탭 분기를 `gatesHtml` 호출로 바꿈, `MarketsInput`에 `gate` 추가, `data` 타입을 `MarketsData`(gates·enter·liqs·vaults 선택)로 넓히고 `gateData`가 없는 목록을 빈 목록으로 채움 | 있음. Gates 탭이 "Not built yet." 대신 게이트 목록을 그린다. MKT-001 AC3가 "MKT-004 구현 전에는"으로 한정했고 MKT-004 R1이 요구한 변경이라 스펙 밖 변경이 아니다 |
| web/app.ts | markets 화면 `render`에 `gate` 인자 추가, 문서 전역 `keydown` 처리 추가(href 없는 gate-select 링크에서만 Enter → click) | Gates 탭 외 동작 변화 없음(조건이 Gate 칸 링크로 한정됨을 코드로 확인. href 없는 `<a>`는 views/gates.ts:85 하나뿐) |
| web/data/sample.ts | EG-01에 `base: 211` | 5.2가 요구한 변경. 다른 화면은 gates[].base를 읽지 않음 |
| test/mkt-001.test.ts "AC3" | "Not built yet." 단언을 게이트 카드 단언으로 바꿈 | 테스트 기대값 변경. MKT-001 AC3 문구에 맞음 |
| e2e/mkt-001.test.ts, e2e/mkt-001-verify.test.ts | 같은 이유로 Gates 탭 단언 변경 | 같음 |
| e2e/fnd-001.test.ts, e2e/fnd-001-verify.test.ts | 선택 탭 찾기를 `[data-tab][aria-selected="true"]`로 좁힘 | 검사 대상 동작은 같음. AC23의 선택 행 aria-selected와 겹치지 않게 한 것 |

## 제외 항목 침범

없음. 네 버튼에 동작·모달 연결 없음(MKT-005·006), Register gate 모달 없음, 게이트 Remove 버튼·Removal pending 게이트 상태 없음(마지막 열 비어 있음), 청산자 게이트별 분리 없음, 선택을 주소에 담지 않음, 형식 검증 없음, Dashboard·마켓/볼트 상세 변경 없음, 화면 머리·탭 줄은 기존 MKT-001 코드 그대로.

## 스펙 질문

판정에 반영하지 않는다.

1. 행의 다른 칸을 마우스로 눌러 선택한 뒤 포커스 위치: AC40은 링크 Enter만 정한다. 구현은 행 클릭 뒤 포커스를 옮기지 않는다(다시 그리며 body로 감).
2. Markets ↔ Gates 탭 전환 동안 게이트 선택 유지 여부: R9·AC37은 메뉴·새로 고침만 정한다. 구현은 탭 전환 동안 선택을 유지한다.
3. Pending / Failed 칸의 수에 천 단위 구분을 쓰는가: Q10 대상에 이 칸이 없다. 구현은 구분 없이 보인다.
4. [+ Register gate]·[Retry sync]의 주 버튼 여부, [Remove]의 작은 버튼 모양: AC32는 [+ Add liquidator]가 주 버튼이 아님만 정한다.
5. 전역 Enter 처리가 다른 요소에 번지지 않아야 한다는 기준이 없다(검증 리포트 변이 "나" app.ts:808). 현재 구현은 번지지 않는다.
6. `marketsHtml`에 gates·enter·liqs·vaults가 없는 데이터를 주면 빈 목록으로 본다(markets.ts `gateData`). 5.1·Q1에서 최상위 목록 누락은 범위 밖이라 스펙이 정하지 않은 동작이다.

## 사람 확인 요청

없음.

## 변이 분류 이의

없음. verify-report.md의 "다" 11건을 코드로 확인했다.
- app.ts:797 `GATE_UI` → `''`: 쓰기·읽기가 같은 상수이고 `ui['']`를 쓰는 다른 코드가 없다.
- app.ts:802 `?.focus()` → `.focus()`: 선택 id는 방금 그린 링크·행의 data-value에서 오며, 다시 그린 Gates 탭에 그 링크가 항상 있다.
- app.ts:808 5건: gate-select 동작을 가진 요소는 Gate 칸 링크(href 없는 `a`)와 `tr`뿐이고 `tr`은 포커스를 받지 않는다. href 없는 `<a>`는 views/gates.ts:85 하나뿐(views·app·index.html 검색). 계약 안 입력에서 결과가 달라지는 경우를 찾지 못했다.
- sample.ts:1116 EG-01 `since`: gates[].since를 읽는 코드가 없다(vault.ts의 since는 예치자 행).
- markets.ts:125 `?? []` 3건: 앱은 항상 전체 데이터를 넘기고, 목록 누락은 5.1 계약 밖이다. gates가 함께 없는 단위 테스트 입력에서는 게이트 행이 없어 enter·liqs·vaults 값이 결과에 나타나지 않는다.

## 검증 agent에게 요청할 사항

없음.

## 개발 agent에게 요청할 수정 사항

없음.
