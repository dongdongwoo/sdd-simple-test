# APR-001 개발 노트

## AC별 구현 위치

공통 파일
- 계산: `web/lib/approvals.ts` (`APR_FILTERS`, `filterValue`, `filterRequests`, `typeLabel`, `approverRole`, `requesterName`, `statusTone`)
- 화면: `web/views/approvals.ts` (`approvalsHtml`, `APR_TABS`, `APR_COLUMNS`, `APR_FILTER_ID`, `APR_FILTER_ACTION`, `APR_OPEN_ACTION`)
- 화면 등록과 동작: `web/app.ts` (`registerView('approvals', { tabs: ['Lending'], render })`, `registerAction('apr-filter')`, `registerAction('apr-open')`, `onClick`에서 동작 요소 안 링크 처리)
- 공통 부품: `web/views/components.ts` `select()`에 선택 인자 `ariaLabel` 추가(주지 않으면 출력이 예전과 같다)
- 배치: `web/styles.css` (`.b`, `tr.click`, `.apr-head`, `.apr-table` 아래 규칙)

단위 테스트: `test/apr-001.test.ts`, E2E 테스트: `e2e/apr-001.test.ts`

| AC | 구현 | 단위 테스트 | E2E |
|---|---|---|---|
| AC1 | views `approvalsHtml`(FND-001 `pageHead`) | AC1 | AC1 AC2 AC3 AC25 EX1 |
| AC2 | views `tabsHtml`(공통 `tabs()` + 선택 탭 class `on`), app.ts `registerView` tabs | AC2 | AC1…, AC2 |
| AC3, AC25 | views `select(APR_FILTER_ID, APR_FILTERS, …, 'Status')`, components `select` `ariaLabel` | AC3, AC25 | AC1 AC2 AC3 AC25 EX1 |
| AC4, AC7, EX20 | lib `filterValue`(없으면 In Review), app.ts `apr-filter` 동작이 `ui['apf']`에 저장(FND-001 R21이 메뉴 클릭·화면 변경 때 비움) | AC4 AC7 | AC4 AC5 AC6 AC8…, AC7 EX20 |
| AC5, AC6, AC10 | lib `filterRequests` | AC5…, AC6…, AC10 EX7 | AC4…, AC10 AC15 AC16 EX7 |
| AC8, AC24, EX22 | views `h2`(`fmt(n, 0)`), 모든 행을 한 표에 | AC8 EX22 AC24 | AC27 AC30(1,234건) |
| AC9 | views `APR_COLUMNS` | AC9 | |
| AC11 | FND-001 `table(…, 'No requests')` | AC11 EX4 | AC4… |
| AC12, AC13 | lib `typeLabel`, `approverRole` | AC12 AC13 EX11~EX19 | |
| AC14, AC15 | lib `requesterName`, views `rowHtml`(`badge('Your request', 'info')`) | AC14, AC15 EX1~EX3 | AC1… |
| AC16 | app.ts render가 `c.role`로 다시 그림(FND-001 역할 전환이 render 호출) | AC16 | AC10 AC15 AC16 EX7 |
| AC17 | lib `statusTone` | AC17 | |
| AC18, EX21 | views 행 `data-action="apr-open" data-value=<id>`, app.ts `apr-open` → `navigate('review', id)` | AC18 AC19 EX21 | AC18 EX21, AC18 AC19 |
| AC19 | views Request ID 칸 `<a href="#/review/<id>">`, app.ts `onClick`(링크는 브라우저 이동 → `onLocation`) | AC18 AC19 EX21 | AC19 |
| AC20, EX10 | views `esc()`로 글자 그대로 | AC20 EX1 EX10 | |
| AC21 | views `td.b`, styles `.b{font-weight:700}` | AC21 AC22 | AC21 AC22 |
| AC22 | views `tr.click`, styles `tr.click{cursor:pointer}` | AC21 AC22 | AC21 AC22 |
| AC23, AC27, AC29 | views `clipCell`(td에 늘 `title`, 안쪽 `.clip`), styles `.apr-table .clip` | AC23 AC27 AC29 EX23, AC23 AC27(특수 문자) | AC23 AC27 AC29 AC30 EX23, AC27 AC30 |
| AC26 | styles 공통 `:focus-visible`(링크 자체가 `.clip`이라 외곽선이 잘리지 않음) | | AC26 |
| AC28 | views `.by`(이름 `.clip` + 배지), styles `.apr-table .by`(flex, 배지 `flex:none`) | AC23 AC27 AC29 EX23 | AC28 |
| AC30 | styles 칸 최대 폭(아래 "구현에서 정한 사항") | | AC23… EX23, AC27 AC30, R11 B10, B11 |
| 6장 빈 목록, 역할별 같은 목록 | views | 6장 두 테스트 | |

스펙 변경(Q15~Q22)으로 더한 AC. 이 회차의 E2E는 `e2e/apr-001-change.test.ts`에 둔다.

| AC | 구현 | 단위 테스트 | E2E(`e2e/apr-001-change.test.ts`) |
|---|---|---|---|
| AC31 | app.ts `onClick`(동작 요소 안 링크는 브라우저 링크 처리에 맡김) | | AC31 |
| AC32 | 같은 곳(링크 이동 → FND-001 `onLocation`) | | AC32 두 개(보통 클릭, Tab·Enter) |
| AC33 | styles `.apr-table th,.apr-table td`, `.apr-table td`, 칸별 `max-width` | | AC33 |
| AC34 | styles 칸 최대 폭 + `.apr-table th{padding-right:0;letter-spacing:0}`, `.apr-table td.c-role{width:100px}`(이번 회차에 더함) | | AC34 |
| AC35 | styles `.apr-table th,.apr-table td.c-role{white-space:normal}` | | AC35 |
| AC36 | FND-001 `.table-wrap`, styles 칸 최대 폭 | | AC36 6장(400px) |
| AC37 | app.ts `registerView('approvals', { tabs: APR_TABS })`(FND-001 탭 주소 규칙) | | AC37 |
| AC38 | styles `tr.click:hover td{background:var(--head)}` | | AC38 |
| AC39 | styles `.apr-table a.clip{color:inherit;text-decoration:underline}` | | AC39 |
| AC40 | views `approvalsHtml`의 `.apr-head`(h2 + `select`) | AC40(Q20) | AC40 |
| AC41 | app.ts `apr-filter` 동작 + FND-001 다시 그린 뒤 초점 복원 | | AC41 |
| AC2(바뀐 판정) | views `tabsHtml` | AC2(Q21) | 기존 AC1… , AC37 |
| 6장 "검토 화면에 갔다가 돌아온다"(Q22) | FND-001 `onLocation`/`navigate`가 `ui`를 비움 | | 6장(Q22) |
| 6장 "폭 400px" | 위 AC36 | | AC36 6장(400px) |
| 6장 "수정 키 · 가운데 클릭" | 위 AC31 | | AC31 |

스펙 변경(Q23, Q24)으로 더한 AC. 구현은 바꾸지 않았다. 단위 테스트는 `test/apr-001-change-2.test.ts`, E2E는 `e2e/apr-001-change-2.test.ts`에 둔다.

| AC | 구현 | 단위 테스트 | E2E(`e2e/apr-001-change-2.test.ts`) |
|---|---|---|---|
| AC42 | styles `.apr-table th,.apr-table td{padding:8px 6px}`, `.apr-table th{padding-right:0;letter-spacing:0}`, `.apr-table td.c-role{width:100px}`, `.apr-table th,.apr-table td.c-role{white-space:normal}` | AC42, AC42 AC35 | AC42(ops, appr, co) |
| AC43 | styles 칸 최대 폭 + 위 AC42 규칙, FND-001 `.table-wrap` | | AC43(ops, appr, co) |
| AC44 | views 행 `data-action="apr-open" data-value=<id>`(링크는 Request ID 칸에만), app.ts `apr-open` → `navigate('review', id)` | AC44 | AC44(Request ID 밖 일곱 칸 각각) |

## 실행한 명령과 결과

최초 개발
- `npm test`: 262개 통과, 실패 0
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run e2e`(빌드 포함): 182개 통과, 실패 0 (기존 FND-001, DASH-001 E2E 포함)
- `npx stryker run --mutate web/lib/approvals.ts,web/views/approvals.ts,web/views/components.ts:72-78`: 변이 점수 96.85% (lib/approvals.ts 100%, views/approvals.ts 98.33%, components.ts 72~78행 88.89%). components.ts의 남은 변이 3개는 범위에 걸린 기존 FND-001 코드(73~74행의 예외 문구와 조건)이고 이번에 바꾼 줄이 아니다. views/approvals.ts에 남았던 `</section>` 변이는 그 뒤 테스트를 더해 잡았다(단위 테스트 다시 실행해 통과 확인).

스펙 변경(Q15~Q22) 회차
- `npm test`: 272개 통과, 실패 0
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run e2e`(빌드 포함): 206개 통과, 실패 0
- 변이 테스트: 이번 회차에 바꾼 소스는 `web/styles.css` 두 줄뿐이고 TypeScript 소스는 바꾸지 않아 실행하지 않았다(Stryker의 변이 대상이 아님).

스펙 변경(Q23, Q24) 회차
- `npm test`: 275개 통과, 실패 0
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run e2e`(빌드 포함): 209개 통과, 실패 0
- 변이 테스트: 소스 파일을 바꾸지 않아(테스트만 추가) 실행하지 않았다.

## 스펙 변경 조치 내역

| 스펙 항목 | 조치 |
|---|---|
| R1, AC37, 5장 "Approvals 탭 주소"(Q17) | 테스트만 추가(E2E AC37) |
| R2, AC40, AC41(Q20) | 테스트만 추가(단위 AC40, E2E AC40, AC41) |
| R8, AC31, AC32, 6장 수정 키 행(Q15) | 테스트만 추가(E2E AC31, AC32 두 개). 리눅스에서는 ⌘(Meta) 클릭이 새 탭 동작이 아니라서 Meta는 macOS에서만 확인한다 |
| R10, AC38(Q18) | 테스트만 추가(E2E AC38, 라이트·다크) |
| R10, AC39(Q19) | 테스트만 추가(E2E AC39, 라이트·다크) |
| R11, AC33, AC35, AC36, 6장 400px 행, 6장 긴 값 행(Q16) | 테스트만 추가(E2E AC33, AC35, AC36) |
| R11, AC34(Q16) | 구현 변경. 예시 데이터, RT 13종, ROLES 4명(현재 역할 배지 포함)을 한 표에 함께 그리면 1280px에서 "Requested at" 열 머리가(co 역할이면 "Approver role" 머리도) 두 줄로 접혔다. 칸 최대 폭, 글자 12px, td 여백 6px는 그대로 두고 `web/styles.css`에 `.apr-table th{padding-right:0;letter-spacing:0}`와 `.apr-table td.c-role{width:100px}`를 더했다. E2E AC34 추가 |
| AC2(Q21) | 테스트만 추가(단위 AC2(Q21): 공통 `tabs()` 출력은 class `on`이 없음) |
| 6장 "검토 화면에 갔다가 돌아온다"(Q22, [추정] 해제) | 테스트만 추가(E2E 6장(Q22), 뒤로 가기와 메뉴 두 경로) |
| 0장(분할 제안, FND-001 후속 후보) | 변경 없음 |

스펙 변경(Q23, Q24) 회차

| 스펙 항목 | 조치 |
|---|---|
| R11, AC42(Q23) | 테스트만 추가(단위 AC42, AC42 AC35, E2E AC42). 지금 구현이 이미 같다 |
| R11, AC43(Q23) | 테스트만 추가(E2E AC43). 지금 구현이 이미 같다 |
| R8, AC44(Q24) | 테스트만 추가(단위 AC44, E2E AC44). 지금 구현이 이미 같다 |
| 0장(크기, 분할 제안, 선행 스펙 의존에 AC42~AC44 추가) | 변경 없음 |

## 테스트 이의

없음

## 검증 담당에게 알릴 것

- (Q23, Q24 회차) AC42의 열 머리 letter-spacing: 규칙은 `letter-spacing:0`인데 Chrome은 0(0px로 적어도)의 계산값을 "0px"가 아니라 "normal"로 돌려준다(CSS Text 3에서 normal은 추가 간격 0). `getComputedStyle(th).letterSpacing === '0px'`로 판정하면 구현과 관계없이 실패한다. `e2e/apr-001-change-2.test.ts` AC42는 계산값 "normal" 또는 "0px"를 받고, th에 적용된 규칙의 letter-spacing 값이 0px인지 따로 본다.
- (Q23, Q24 회차) AC43 조건 "말줄임 대상 여섯 칸의 값이 각 칸 최대 폭보다 길다" 중 Type과 Requested by는 값이 `RT` 표시 이름과 `ROLES` 이름에서만 온다(5.1 입력 계약). 가장 긴 `RT` 표시 이름("Approved collateral remove")도 약 155px로 Type 최대 폭 158px보다 짧아, 계약 안의 데이터로는 이 두 칸을 최대 폭보다 길게 만들 수 없다. E2E AC43은 Request ID, Target, Key facts, Requested at에 300자 값을 넣고 Type과 Requested by에는 `RT` 13종과 `ROLES` 전부를 돌려 넣어(현재 역할 ops, appr, co 각각, 배지 포함) 계약 안의 가장 긴 값으로 본다. 참고로 그려진 DOM의 Type · Requested by 글자를 계약 밖의 긴 글자로 바꿔 두 칸도 최대 폭까지 차게 하면, 여섯 칸 최대 폭과 td 여백(AC33), Approver role 100px(AC42), Status 칸을 더한 폭(약 980px)이 1280px의 `.table-wrap` 폭(974px)보다 커서 Approver role 칸이 약 94px로 줄고 "Approver role" 머리가 두 줄이 된다(`.table-wrap`과 문서 가로 스크롤은 여전히 없다). 스펙이 정한 값들로는 이 경우를 한 줄로 만들 수 없다. 실제 데이터로 생기지 않는 경우라 구현을 바꾸지 않았다.
- (스펙 변경 회차) `e2e/apr-001-verify.test.ts`의 "B10 AC30: 1280px에서 RT 13종 …" 테스트는 열 머리가 한 줄인지를 `th` 높이가 모두 같은지로 본다. 같은 행의 `th`는 늘 높이가 같아서 머리가 두 줄로 접혀도 통과한다. 실제로 이번 회차 전 구현에서 "Requested at" 머리가 두 줄이었는데 이 테스트는 통과했다. 머리 글자의 줄 수(Range의 client rect 줄 수 등)로 확인해야 AC34를 잡는다(`e2e/apr-001-change.test.ts` AC34 참고).

- 기존 E2E `e2e/fnd-001-change.test.ts`의 "AC105 AC112 EX40 EX41" 테스트에서 `'#/approvals'`를 탭 줄 없음 확인 목록에서 뺐다. 이 테스트의 조건은 "화면 스펙이 탭을 등록하지 않았다"인데 APR-001(R1, AC2)이 Approvals에 Lending 탭을 등록해 조건에서 빠졌다. 나머지 주소는 그대로 확인한다. FND-001 개발 담당의 자기 테스트(검증 담당 파일 `*-verify*` 아님)이며 다른 확인은 바꾸지 않았다.
- Requested by 칸은 이름과 배지를 flex로 놓기 때문에 `innerText`가 "Ops Lee\nYour request"(줄바꿈)다. `textContent`는 "Ops Lee Your request"다. 화면에서는 한 줄에 이름 뒤 배지로 보인다.
- `title` 속성은 칸(`td`)에 단다. 말줄임(`text-overflow: ellipsis`)은 칸 안쪽 요소에 건다. Request ID 칸은 링크 `a.clip` 자체, Requested by 칸은 이름 `span.clip`, 나머지 네 칸은 `span.clip`이다.

## 구현에서 정한 사항

없음(앞 회차의 "열 머리 여백과 Approver role 열 폭"은 Q23 답변으로 R11 · AC42 · AC43이, "링크 밖 칸을 누를 때의 이동"은 Q24 답변으로 R8 · AC44가 정해 지웠다)

## 스펙과 다르게 구현한 부분

없음
