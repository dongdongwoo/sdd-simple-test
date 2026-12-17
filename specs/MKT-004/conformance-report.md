판정: PASS
회차: 1
차수: 1

# MKT-004 정합 체크 리포트 (보강 차수 1)

대조 기준: specs/MKT-004/spec.md(AC1~AC44, EX1~EX22, 6장 엣지 케이스, Q1~Q23 답), specs/_baseline.md(B1~B3, B10~B14. API 절 B20~B22는 해당 없음)
대조 대상: `git diff main...HEAD -- . ':(exclude)specs'` (web/app.ts, web/data/sample.ts, web/lib/gates.ts, web/views/gates.ts, web/views/markets.ts, web/styles.css, test/mkt-004*.test.ts, e2e/mkt-004*.test.ts, 기존 테스트 5개 파일)
실행 확인: `npm test` 904개 통과, `npm run typecheck` 통과, `npm run e2e` 482개 통과(이 회차에 직접 실행)

## 대조표

구현 위치의 `lib`은 web/lib/gates.ts, `view`는 web/views/gates.ts. 테스트 이름은 앞부분만 적는다. `U`=test/mkt-004.test.ts, `UC`=test/mkt-004-change.test.ts, `UV`=test/mkt-004-verify.test.ts, `UV2`=test/mkt-004-verify-2.test.ts, `E`=e2e/mkt-004.test.ts, `EC`=e2e/mkt-004-change.test.ts, `EV`=e2e/mkt-004-verify.test.ts.

### 수용 기준

| 항목 | 판정 | 구현 위치 | 검증 테스트 | 근거 |
|---|---|---|---|---|
| AC1 | 충족 | view `listCardHtml` (`Gates · ${fmt(data.gates.length, 0)}`) | U "AC1 AC2 EX1", "AC1 AC2 AC13 AC18 AC19 EX19", "AC1: 제목 수는 fmt", E "AC19 AC23 AC38 EX1" | 제목 수가 `gates` 길이(st 무관), 1,234개면 `Gates · 1,234` 검사 |
| AC2 | 충족 | view `listCardHtml` (`data.gates.map`) | U "AC1 AC2 EX1", "…EX19" | 행 수 4, 행 순서 EG·LG·VG 검사 |
| AC3 | 충족 | view `listCardHtml`, `GATE_TEXT.listNote` | U "AC3 EX12", "AC3 R1" | 제목 오른쪽 버튼 HTML과 표 뒤 문구 전체 일치 |
| AC4 | 충족 | view `GATE_COLUMNS`, `gateRowHtml` | U "AC4 AC5" | 헤더 10열 순서, Type·Contract 값 비교 |
| AC5 | 충족 | view `gateRowHtml` 마지막 `<td></td>` | U "AC4 AC5" | 모든 행 마지막 칸 HTML이 빈 문자열 |
| AC6 | 충족 | lib `gateMembers`, `gateRows`, `rowGate` | U "AC6 EX10 EX17", "AC6 5.1", UV 불변식 | base+Member 수, base 없음 0, gate null·빈 문자열은 EG-01, `1,212` 표시 |
| AC7 | 충족 | lib `gateMembers` (liqs 전체) | U "AC7 6장", UV "불변식 AC7 AC9" | Removed 제외, gate 값 무관, LG-02도 같은 값, 0명 `0` |
| AC8 | 충족 | lib `gatePendingFailed` | U "AC8", UC "AC8: 자동 게이트 pending 1,000행", UV2 불변식 | 대소문자 무시, `1000 / 1234`(천 단위 구분 없음) |
| AC9 | 충족 | lib `pendingLiqRequests`, `gatePendingFailed` | U "AC9 EX16 EX20", UC "AC9 EX22", UV2 2개 | `liq_` 접두·In Review만, payload.gate 무관, LG-02도 같음, `1000 / 0` |
| AC10 | 충족 | lib `gateUseCount`, `vaultVg` | U "AC10 EX8 5.1" | vg 없음→DEF_VG, null→게이트 없음, Deactivated 제외 |
| AC11 | 충족 | lib `gateUseCount`, `marketEg`, `marketLg`, lib/markets.ts `marketStatus`(00-common `mStatus`와 같은 판정) | U "AC11 EX5 EX6 EX7", "AC11: eg · lg가 null", "AC11: Active 마켓은" | 기본 5, 검토 중 등록 요청·Active 포지션 추가 시 6, 주소 불일치 제외 |
| AC12 | 충족 | lib `useLabel` | U "AC12" | 단수·복수, vault/market, `1,234 markets` |
| AC13 | 충족 | lib `gateSync`, view `syncHtml` | U "AC13~AC16", "…EX19" | Registered 아님 → 칸 HTML `—` |
| AC14 | 충족 | lib `hasUnsynced`, view `gateRowHtml`(`hl-warn`) | U "EX2", "AC13~AC16", "AC14 AC15", "AC14 AC23" | 경고 배지, 행 `hl-warn`, Pending 값 없음 |
| AC15 | 충족 | 같음 | U "AC14 AC15", "6장: 자동 게이트 명단 행 0개" | 정상 배지, 강조 없음 |
| AC16 | 충족 | lib `gateSync` (`isAutoGate` 조건) | U "EX3", "AC13~AC16"(liqs 상태·enter gate가 LG-01이어도 Synced) | 명단 내용과 무관 |
| AC17 | 충족 | lib `gateBasis` | U "AC17" | Enter 두 게이트·Vault·Liquidator 문구 |
| AC18 | 충족 | view `gateRowHtml` Status 배지 | U "AC18", "EX2", "…EX19" | Registered ok, 그 밖 neu |
| AC19 | 충족 | lib `selectedGate` | U "AC19 AC21 AC22", E "AC19 AC23 AC38 EX1" | 첫 Registered 선택, Registered 아닌 게이트가 앞에 있어도 EG-01 |
| AC20 | 충족 | app.ts `registerAction(GATE_ACTIONS.select)`, view `gatesHtml` | U "AC20", E "AC20 AC37 EX11 EX15", EV "6장 AC20" | 행 클릭 시 명단 카드 교체, 카드 1개 |
| AC21 | 충족 | lib `selectedGate` | U "AC19 AC21 AC22", "AC21 AC22 6장" | 없는 id → EG-01 |
| AC22 | 충족 | view `gatesHtml` (`if (!sel) return list`) | U "AC21 AC22 6장" | 명단 카드 없음 |
| AC23 | 충족 | view `gateRowHtml`(aria-selected, `gate-sel`, `▸`), styles.css `.gate-card tr.gate-sel td` | U "AC23 EX1 EX11", "AC14 AC23", E "AC23 6장 (light/dark)" | 선택 행만 표식, 실제 배경이 `--accent-soft`, 막대(inset box-shadow), 경고 배지 유지, 선택 해제 시 경고 배경 복귀 |
| AC24 | 충족 | view `membersHead`, `autoCardHtml` | U "AC24 AC25 AC38 EX1 EX9" | 제목·버튼 HTML 일치 |
| AC25 | 충족 | lib `retryDisabledReason`, view `autoCardHtml`, components `button(reason)` | U "AC25 AC38 EX10 EX11 EX14 EX21", "AC21 AC22 6장", E "AC25 B13" | Out of sync 활성, Synced/Not registered 이유 글자와 `disabled`, Tab 포커스 안 감 |
| AC26 | 충족 | view `autoCardHtml`, `GATE_TEXT.enterDesc/vaultDesc` | U "AC26 AC27 AC28 EX11 EX13 EX14", "AC26 AC27 AC28: Enter 카드는" | 문구 전체 일치 |
| AC27 | 충족 | view `autoCardHtml` (`banner neu`) | 같음 | Vault만 배너, Enter 없음 |
| AC28 | 충족 | view `autoCardHtml` (`g.initial === true`) | 같음 | initial true면 경고 배너, false·없음이면 없음 |
| AC29 | 충족 | view `memberRowHtml`, `MEMBER_COLUMNS` | U "AC29 AC30 EX9", "AC29 AC31", "AC25 … EX21"(No changes) | 열 값, 데이터 순서, 빈 문구 |
| AC30 | 충족 | lib `memberTone`, `memberRowClass` | U "AC30", "AC29 AC30 EX9" | failed 우선, 대소문자 무시 |
| AC31 | 충족 | view `autoCardHtml` 표 아래 문구 | U "AC29 AC31 EX11 EX17" | 184, 212, 1,212 |
| AC32 | 충족 | view `liqCardHtml`, `liqRowHtml`, `LIQ_COLUMNS` | U "AC32 AC33 AC35 AC38 EX15", "AC32 6장" | 제목·버튼(class `btn`, p 없음)·설명·열 값·빈 문구, LG-02도 같은 명단 |
| AC33 | 충족 | lib `liqRemovalPending`, view `liqRowHtml` | U "AC33 EX16 EX20", "AC33: Member가 아닌" | Removal pending 경고·Remove 없음(payload.gate 무관), Member 아닌 청산자 중립·Remove 없음 |
| AC34 | 충족 | 네 버튼에 `data-action` 없음, app.ts `onClick`은 동작 없는 요소를 무시 | U "AC34", E "AC34", EV "B13 AC40 AC33" | 누른 뒤 `#view` HTML·hash·모달·토스트 불변, 버튼 비활성·숨김 아님 |
| AC35 | 충족 | view `GATE_IDS`, `gateSelectId`, `liqRemoveId` | U "AC35", "AC40 AC35", UC "AC35(Q23 확정)" | id 이름과 중복 없음 |
| AC36 | 충족 | `gatesHtml(data, selId)`에 역할 입력 없음 | U "AC36", EV "AC36" | ops·appr·co에서 카드 outerHTML 동일 |
| AC37 | 충족 | app.ts `ui[GATE_UI]`(주소에 쓰지 않음), `navigate`·같은 메뉴 재클릭의 `ui = {}` | E "AC20 AC37 …"(hash·history 불변), E "AC37" | 새로 고침·메뉴 후 EG-01, Gates 탭 복원 |
| AC38 | 충족 | view `membersHead` (`gate-sync`) | U "AC24 …", "AC25 … EX21", "AC32 …", E "AC19 …" | Enter·Vault·Liquidator 카드 모두 `Sync` + 같은 값 |
| AC39 | 충족 | view `listCardHtml` + components `table` 기본 `No results` | U "AC39 EX18" | 제목 0, 헤더, `No results`, 명단 카드 없음 |
| AC40 | 충족 | view 링크 `<a role="link" tabindex="0" … data-action="gate-select">`, app.ts keydown 처리와 선택 동작의 포커스 복원 | U "AC40 AC35", E "AC40 B13", EV "B13 AC40 AC33", EC "AC41" 두 번째 | Tab 순서, Enter 선택, 포커스 유지, 행 다른 칸 클릭 선택. 1단계 게이트 행 안에는 버튼이 없어 "행 안 버튼" 조건은 해당 요소가 없음(U "AC40 AC35"가 목록 카드에 동작 버튼 없음을 검사) |
| AC41 | 충족 | app.ts 선택 동작 `fromLink` 분기 | EC "AC41" 2개 | 링크 클릭 → 포커스 링크, 다른 칸 클릭 → activeElement BODY |
| AC42 | 충족 | app.ts keydown 조건(href 없는 `a` + gate-select 동작만) | EC "AC42" 2개 | 버튼·탭·체크박스·메뉴 링크에서 defaultPrevented 거짓, 선택 불변 |
| AC43 | 충족 | app.ts `setTab`은 `ui`를 비우지 않음, `navigate`는 비움 | EC "AC43" | 탭 왕복 후 VG-01 유지, 메뉴·다른 화면 후 EG-01 |
| AC44 | 충족 | view `listCardHtml`·`autoCardHtml`(`primary: true`), `liqRowHtml`(`btn sm`), `liqCardHtml`(primary 없음) | UC "AC44" | class 집합 비교(비활성 Retry sync 포함) |

### 4.1 예시

| 항목 | 판정 | 검증 테스트 | 근거 |
|---|---|---|---|
| EX1 | 충족 | U "AC1 AC2 EX1", "AC23 EX1 EX11", "AC24 …", E "AC19 AC23 AC38 EX1", E "AC23 6장" | 제목, 순서, 선택 EG-01, `▸`, 선택 배경, 제목 줄 Sync |
| EX2 | 충족 | U "EX2", "EX2 EX3 EX4 EX15" | 칸 값 전부와 hl-warn |
| EX3 | 충족 | U "EX3" | 칸 값 전부 |
| EX4 | 충족 | U "EX4" | 칸 값 전부 |
| EX5 | 충족 | U "AC11 EX5 EX6 EX7", "AC11: eg · lg가 null" | 기본 5개. MKT-0909·MKT-1031은 EX6·EX7에서 각각 더해질 때만 6이 되어 기본에서 빠짐을 확인, 주소 불일치(MKT-0612 경우) 제외는 eg 변경 테스트로 확인. 샘플 데이터를 직접 계산해 세는 5개가 MKT-T1231·1120·1209·0309A·0309B임을 확인 |
| EX6 | 충족 | U "AC11 EX5 EX6 EX7" | EG·LG `6 markets` |
| EX7 | 충족 | 같음 | EG·LG 6 |
| EX8 | 충족 | U "AC10 EX8 5.1" | `1 vault` |
| EX9 | 충족 | U "AC29 AC30 EX9", "AC24 …", "AC29 AC31" | 행 순서·배지·강조·INV-0233 시각·212 |
| EX10 | 충족 | U "AC6 EX10 EX17", "AC14 AC15", "AC25 …" | 215, 0 / 0, Synced, Retry 비활성 `Synced` |
| EX11 | 충족 | U "AC23 EX1 EX11", "AC25 …", "AC26 …", "AC29 AC31", E "AC20 AC37 EX11 EX15" | 제목, Synced, 비활성, `▸`, 설명·배너, 행, 184 |
| EX12 | 충족 | U "AC3 EX12" | 문구 전체 일치 |
| EX13 | 충족 | U "AC26 …", "AC32 …" | 다섯 문구 전체 일치 |
| EX14 | 충족 | U "AC25 …", "AC26 …" | 두 배너, Retry 비활성 `Synced` |
| EX15 | 충족 | U "AC32 AC33 AC35 AC38 EX15", E "AC20 AC37 EX11 EX15" | 행 1·2 칸 값과 Remove |
| EX16 | 충족 | U "AC9 EX16 EX20", "AC33 EX16 EX20" | `1 / 0`, Liquidator B Removal pending·Remove 없음, A 그대로 |
| EX17 | 충족 | U "AC6 EX10 EX17", "AC29 AC31 EX11 EX17" | `1,212`, 문구 |
| EX18 | 충족 | U "AC39 EX18" | |
| EX19 | 충족 | U "AC1 AC2 AC13 AC18 AC19 EX19" | 4행, Sync `—`, 중립 Pending, 선택 EG-01 |
| EX20 | 충족 | U "AC9 EX16 EX20", "AC33 EX16 EX20" | payload.gate LG-02여도 `1 / 0`·Removal pending, 설명 그대로 |
| EX21 | 충족 | U "AC25 AC38 … EX21" | 제목, Sync `—`, `Not registered`, No changes |
| EX22 | 충족 | UC "AC9 EX22", UV2 "EX22 AC9 6장" | `1000 / 0`, `1,000 / 0` 아님 |

### 6장 엣지 케이스

| 상황 | 판정 | 검증 테스트 | 근거 |
|---|---|---|---|
| gates 빈 목록 | 충족 | U "AC39 EX18" | |
| Liquidator 게이트 둘 이상 | 충족 | U "AC7 6장", "AC9 EX16 EX20", "AC32 6장", UV "불변식 AC7 AC9", UV2 | 같은 명단·Members·Pending / Failed |
| payload.gate가 없는 id·다른 Liquidator id | 충족 | U "AC9 EX16 EX20", "AC33 EX16 EX20" | |
| 선택 행이 Out of sync | 충족 | E "AC23 6장 (light/dark)" | 선택 배경 표시, 배지 글자 유지 |
| 메뉴·새로 고침 | 충족 | E "AC37" | |
| Member 청산자 1명 | 충족 | U "AC33: Member가 아닌 청산자는"(1명만 Member일 때 그 행에 Remove) | 인원 조건 없음(view `liqRowHtml`) |
| Registered 게이트 없음 | 충족 | U "AC21 AC22 6장" | 명단 카드 없음, 선택 시 Retry 비활성 `Not registered` |
| 같은 행 재클릭·빠른 두 번 | 충족 | E "AC20 AC37 …", EV "6장 AC20" | |
| 없는 게이트 id | 충족 | U "AC21 AC22 6장" | |
| 자동 게이트 명단 0행 | 충족 | U "6장: 자동 게이트 명단 행 0개" | 0 / 0, Synced, No changes, 211 |
| 청산자 0명 | 충족 | U "AC7 6장"(Members 0), "AC32 6장"(No liquidators in this gate) | |
| `<`, `&`, `"` 값 | 충족 | U "6장: 데이터 값은 이스케이프한다" | view 모든 데이터 값이 `esc()`/`badge()` 거침 |
| `lp` 역할 | 충족 | 이 스펙 변경 없음(FND-001 접근 제어 그대로) | 기존 FND-001 테스트 통과 |
| 외부 호출 실패 | 충족 | 외부 호출 코드 없음(diff 확인) | |
| 네 버튼 클릭 | 충족 | U "AC34", E "AC34" | |
| Enter 선택 후 다시 그림 | 충족 | E "AC40 B13" | |
| 마우스 다른 칸 선택 후 다시 그림 | 충족 | EC "AC41" | |
| 링크 아닌 요소 Enter | 충족 | EC "AC42" 2개 | |
| Gates·Markets 탭 오감 | 충족 | EC "AC43" | |
| Pending / Failed 1,000 이상 | 충족 | UC 2개, UV2 | |

### 미결 질문 답

| 항목 | 판정 | 근거 |
|---|---|---|
| Q1 | 충족 | 형식 검증 코드 없음(범위 밖대로). 5.1 기본값(enter gate, eg·lg null·빈 문자열, vg undefined/null, base 없음, initial 없음)은 U "AC6 5.1", "AC11: eg · lg", "AC10 EX8 5.1", "AC6 EX10 EX17"(base 없음), "AC26 …"(initial false)로 확인 |
| Q2 | 충족 | `SyncState`에 Pending 없음, U "AC14 AC15" |
| Q3 | 충족 | AC7 · AC32 행 참조. `Liquidator` 타입에 gate 없음 |
| Q4 | 충족 | AC1 · EX19 |
| Q5 | 충족 | AC37 |
| Q6 | 충족 | AC17 · AC26 · AC27 |
| Q7 | 충족 | AC23 |
| Q8 | 충족 | AC40 |
| Q9 | 충족 | AC25 (`disabled` + 이유 글자) |
| Q10 | 충족 | AC1 · AC6 · AC7 · AC12 · AC31 fmt 검사 |
| Q11 | 충족 | AC34. 대상 스펙 모달을 열지 않음 |
| Q12 | 충족 | AC38 |
| Q13 | 충족 | AC39 |
| Q14 | 충족 | AC34 (보이고 누를 수 있음, 변화 없음) |
| Q15 | 충족 | AC9 · AC33 · EX20, 설명 문구 그대로 |
| Q16 | 충족 | AC23 `▸`, AC25 이유 글자 |
| Q17 | 충족 | AC40 |
| Q18 | 충족 | AC41 |
| Q19 | 충족 | AC42 |
| Q20 | 충족 | AC43 |
| Q21 | 충족 | AC8 · AC9 · EX22 |
| Q22 | 충족 | AC44 |
| Q23 | 충족 | AC35 |

### 공통 기준

| 항목 | 판정 | 근거 |
|---|---|---|
| B1 | 충족 | `npm test` 904 통과, `npm run e2e` 482 통과 |
| B2 | 충족 | `npm run typecheck`(= lint) 통과 |
| B3 | 충족 | 바뀐 기존 동작은 MKT-001 Gates 탭 자리 문구 → Gates 탭 내용뿐이고 이는 이 스펙 R1이 요구한다(MKT-001 AC3 "MKT-004 구현 전에는"). 아래 "기존 코드 수정" 참고 |
| B10 | 충족 | E "B10", EV "B10 B12"(1280px, 세 게이트 선택마다 넘침 없음) |
| B11 | 충족 | E "B11"(400px, 세 게이트 선택마다 문서 가로 스크롤 0) |
| B12 | 충족 | 모든 MKT-004 E2E가 `errors`가 빈 배열인지 검사 |
| B13 | 충족 | E "AC40 B13", "AC25 B13", EV "B13 AC40 AC33" |
| B14 | 충족 | EV "B14 …"(라이트·다크, 세 게이트, 카드 글자 대비 4.5 이상) |

## 인터페이스 불일치

없음. 스펙 5장의 읽는 필드와 구현이 같다(`gates.since`·`liqs.gate`·`requests.payload.gate`는 읽지 않음). 5.2 `base: 211`이 EG-01에 추가됐고 `initial`은 예시 데이터에 없다(U "5.2").

## 스펙 밖 변경

없음

## 기존 코드 수정

| 위치 | 내용 | 동작 변화 |
|---|---|---|
| web/views/markets.ts | `MKT_GATES_PLACEHOLDER` 삭제, `marketsHtml`의 Gates 탭 분기가 `gatesHtml`을 그림, `MarketsInput.data`를 `MarketsData`(gates·enter·liqs·vaults 선택)로 넓히고 `gate?` 추가, `gateData`가 없는 목록을 빈 목록으로 채움 | 있음. Gates 탭 내용이 `Not built yet.`에서 게이트 목록·명단 카드로 바뀜(R1이 요구). Markets 탭 출력은 그대로 |
| web/app.ts | `registerView('markets')`의 render가 `gate: gateSelFromUi(c.ui['gate'])`를 넘김. 문서 전역 `keydown` 리스너 추가(gate-select 링크에만 작용) | Markets 탭 동작 변화 없음. keydown은 AC40 · AC42 범위 |
| web/data/sample.ts | EG-01에 `base: 211` 추가(5.2) | 5.2가 요구 |
| test/mkt-001.test.ts "AC3" | 기대를 `Not built yet.`에서 gate-card 존재로 바꿈 | MKT-004 구현에 따른 기대 변경 |
| e2e/mkt-001.test.ts "AC3 AC4 AC21 AC44(1)", e2e/mkt-001-verify.test.ts "B13 AC2 AC3 AC4" | 같은 이유로 Gates 탭 기대를 gate-card로 바꿈, `#view table` 0개 검사를 `.mkt-card` 0개로 바꿈 | 같음 |
| e2e/fnd-001.test.ts "AC9", e2e/fnd-001-verify.test.ts "B13 AC1 AC12 R10 R12" | 선택 탭 선택자를 `[aria-selected="true"]`에서 `[data-tab][aria-selected="true"]`로 좁힘(Gates 탭의 선택 행도 aria-selected를 가짐) | 검사 대상(선택 탭)은 같음 |

## 제외 항목 침범

없음. 네 버튼에 동작·모달 연결 없음, 게이트 Remove 버튼과 Removal pending 게이트 상태 없음(마지막 열 빈 칸), 청산자 명단 게이트별 분리 없음, 선택을 주소에 담지 않음, 형식 검증 없음, Dashboard·마켓/볼트 상세 변경 없음, 머리·탭 줄은 MKT-001 것을 그대로 씀.

## 스펙 질문

1. (판정 영향 없음) web/views/markets.ts:125 `gateData`의 `enter ?? []`, `liqs ?? []`, `vaults ?? []` 기본값은 `gates`가 있는데 `enter`·`liqs`·`vaults`가 없는 입력에서만 결과를 바꾼다. 이 입력은 5.1 · Q1 답에서 "최상위 목록이 없음"으로 범위 밖이라 새로 정할 것은 없다. 아래 변이 분류 이의의 근거로만 적는다.

## 사람 확인 요청

없음

## 변이 분류 이의

| 변이 위치 | 결과가 달라지는 입력 | 맞는 분류 |
|---|---|---|
| web/views/markets.ts:125 `enter ?? []` → `["Stryker was here"]` | `marketsHtml({ data: { …SAMPLE에서 enter만 뺀 것 }, tab: 'Gates', … })` — 원본은 EG-01 Members 211·명단 No changes, 변이는 문자열 행을 명단 행으로 읽어(gate 없음 → EG-01) Members·Pending / Failed·Sync·명단 표가 달라진다 | 나 (5.1 · Q1로 범위 밖인 입력. 판정에 반영하지 않음) |
| web/views/markets.ts:125 `liqs ?? []` → `["Stryker was here"]` | `liqs`만 뺀 데이터로 LG-01 선택 — 원본은 Members 0·`No liquidators in this gate`, 변이는 청산자 1행을 그림 | 나 (같은 이유) |
| web/views/markets.ts:125 `vaults ?? []` → `["Stryker was here"]` | `vaults`만 뺀 데이터 — 원본 VG-01 Used by `0 vaults`, 변이는 문자열 항목의 `vg`가 undefined라 DEF_VG로 보고 `status`가 Deactivated가 아니어서 `1 vault` | 나 (같은 이유) |

나머지 "다" 8건(web/app.ts:797, 802 `?.focus()`, 808의 5건, web/data/sample.ts:1116)은 코드에서 직접 확인했다. href 없는 `a` 요소는 web 전체에서 Gate 칸 링크(view 85행)뿐이고, gate-select 동작이 붙은 다른 요소(`tr`)는 포커스를 받지 않으며, 선택 동작의 id는 방금 그린 요소에서 오고, `gates[].since`를 읽는 코드가 없다(web/views/vault.ts의 `since`는 예치자 필드). 동작이 같다는 분류에 동의한다.

## 검증 agent에게 요청할 사항

없음

## 개발 agent에게 요청할 수정 사항

없음
