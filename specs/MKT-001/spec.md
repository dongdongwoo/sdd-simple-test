# MKT-001: Markets › Market List — Markets 탭

- 상태: 승인
- 기획 문서: docs/planning/mkt-market-list.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 17개, AC 39개, 예시 24행, 미결 질문 12개
- 추정 항목: 5.2의 Market ID 입력 칸 id `mq`, AC39(강조 여부를 DOM에서 구별)
- 검토 반영(spec-review.md, spec-review-2.md)
  - AC27: 프로토타입 `m.supplied?…:"—"`에 맞춰 "`supplied`가 0보다 크면"을 "0이 아니면"으로 고쳤다.
  - AC3: Gates 탭에서도 H1 · [+ Register market] · 탭 줄을 이 스펙이 그린다고 적었다(프로토타입 `head+vGates()`). MKT-004는 탭 내용만 맡는다.
  - AC6: 페이지 나눔 없이 한 표에 모두 보인다고 적었다(1단계 화면에 페이지 나눔 요소 없음).
  - AC33의 "DOM에서 판별" 문장은 기획 근거가 없어 AC39([추정])로 옮겼다.
  - Q2에 하위 질문을 더했고 Q7~Q12를 추가했다.
- 기획 문서 안에서 서로 다른 곳
  - Market ID 필터: 화면 라벨 "Market ID"와 placeholder "0x…", 공통 문서 7장(`addr` = 온체인 Market ID)은 온체인 주소 검색으로 읽히는데, 프로토타입은 내부 `id`와 `addr`를 이어 붙인 문자열에서 찾는다. 고르지 않고 Q3에 올렸다. AC11은 양쪽이 같은 부분(`addr` 일치)만 정했다.
  - New Borrow Blocked · Exposed 열: 범위 목록은 "현재 값만 표시"인데, 프로토타입은 승인 대기 요청이 있으면 스위치를 비활성화하고 New Borrow Blocked 칸에만 "Pending" 표시를 붙인다. Q2에 올렸다.
  - 행 이동: 범위 목록은 "행을 누르면 Market Detail로 이동"인데, 프로토타입은 Pending 행을 이동시키지 않는다. 기획 문서가 "범위 목록은 요약이고 세부는 화면 설명 · 1단계 화면 · 프로토타입을 따른다"고 정했고 화면 설명(본문)은 이 점을 말하지 않으므로 프로토타입을 따랐다(AC38).
- 범위에서 뺀 것
  - 토글 조작(사유 입력, 승인 요청, 즉시 반영, 잠금 규칙): MKT-002 범위다.
  - [+ Register market] 모달 내용: MKT-003 범위다. 이 스펙은 버튼 위치와 "누르면 모달이 열린다"는 연결만 정한다.
  - Gates 탭 내용: MKT-004 범위다. 이 스펙은 탭과 전환 연결만 정한다.
  - Market Detail 내용: MKT-007 범위다. 이 스펙은 이동 연결만 정한다.
  - 화면 설명 A절 "조건이 DAP 정책에 맞지 않으면 Market Risk Manager에게 새 마켓 요청": Admin 밖의 업무이고 화면 요소가 없다.
  - "정책 · 확인 필요"의 고객 앱 노출 조건, Compliance Hold, 마켓 = 담보 1종 × 만기, 피드 Paused 동안의 Grade 유지 · 온체인 청산 동작: 1단계 화면과 프로토타입의 이 목록에 해당 요소나 표시가 없다. 같은 절의 주말 · 공휴일 오라클 처리는 Delayed 배지에 영향을 줄 수 있어 Q6에, Paused 동안 신규 차입 차단 여부는 New Borrow Blocked 칸 표시에 영향을 줄 수 있어 Q12에 올렸다.
  - 장외 "Market closed" 표시: 공통 문서 9장 P0는 Dashboard와 등록 검증에 두고, 1단계 화면과 프로토타입의 목록에는 없다.
  - 화면 틀, 메뉴, 화면 주소, 공통 표 · 배지 부품, 역할별 접근: FND-001이 제공한다.

## 1. 목적

운영자가 등록 신청 중(Pending)이거나 등록된 Lending 마켓을 한 표에서 조회하고, 5개 필터로 좁혀 보고, 오라클 이상이 있는 운영 중 마켓을 바로 알아보고, 행을 눌러 Market Detail로 들어갈 수 있게 한다.

## 2. 범위

### 포함

- Markets 화면 상단: 제목, [+ Register market] 버튼(모달 열기 연결만), 탭 Markets | Gates(전환 연결만)
- Markets 탭의 검색 필터 5개: Market ID, Collateral, Status, Exposed, New Borrow Blocked
- 마켓 목록 표(열 10개), 마켓 상태 판정 표시, 오라클 배지, 행 강조
- New Borrow Blocked · Exposed 열의 현재 값 표시
- 행을 누르면 Market Detail(MKT-007)로 이동

### 제외

- 토글 조작과 잠금 규칙(MKT-002)
- Register market 모달 내용(MKT-003)
- Gates 탭 내용(MKT-004)
- Market Detail 내용(MKT-007)
- 화면 틀, 메뉴, 화면 주소, 공통 부품, 역할별 접근 제어(FND-001)
- 2단계 요소 전체

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | Markets 화면 상단에 제목, [+ Register market] 버튼, 탭 Markets · Gates를 둔다. 처음 들어오면 Markets 탭이 선택되어 있다 | [기획] 1단계 화면 MKT-01, 프로토타입 `vMarkets`(`UI.route.tab\|\|"Markets"`) |
| R2 | [+ Register market]을 누르면 Register market 모달(MKT-003)이 열린다 | [기획] 화면 설명 A, 공통 문서 3장 "스펙 사이의 경계" |
| R3 | 탭을 눌러 Markets 탭과 Gates 탭(MKT-004)을 오간다 | [기획] 화면 설명 B, 프로토타입 `mTab` |
| R4 | 목록에는 표시 상태가 Unregistered가 아닌 마켓만 `markets` 데이터 순서대로 보인다 | [기획] 화면 설명 D "목록에는 등록 신청(Pending)과 등록 마켓만", 프로토타입 `vMarkets` 필터 |
| R5 | 마켓의 표시 상태를 공통 판정(`mStatus`)으로 정하고 Status 열에 배지로 보인다 | [기획] 화면 설명 D Status, 공통 문서 8장 `mStatus`, 프로토타입 `B(st,…)` |
| R6 | Market ID 필터는 입력한 문자열로 행을 거른다 | [기획] 화면 설명 C, 프로토타입 `f.q` |
| R7 | Collateral 필터는 담보로 행을 거른다 | [기획] 화면 설명 C, 프로토타입 `f.col` |
| R8 | Status 필터는 표시 상태로 행을 거른다 | [기획] 화면 설명 C, 프로토타입 `f.st` |
| R9 | Exposed · New Borrow Blocked 필터는 저장된 `exposed` · `blocked` 값으로 행을 거른다 | [기획] 화면 설명 C, 프로토타입 `f.ex`, `f.bl` |
| R10 | 필터는 모두 동시에 적용되고, 카드 제목에 걸러진 행 수를 보인다 | [기획] 1단계 화면 "Markets · 6", 프로토타입 `list` |
| R11 | 필터 값은 같은 세션 안에서 다른 탭이나 화면에 갔다 와도 유지된다 | [기획] 프로토타입 `UI.f.m` |
| R12 | 표는 열 10개를 정해진 순서로 보인다 | [기획] 1단계 화면 표 머리, 프로토타입 `table([...])` |
| R13 | Market, Collateral, LLTV, Maturity, Borrowed / Supplied, Positions 열을 규칙대로 표시한다 | [기획] 화면 설명 D Collateral, 프로토타입 `vMarkets` 셀, 공통 문서 8장 `mname`, `ddl`, `fmt` |
| R14 | Oracle 열은 피드 종류와 Paused · Delayed 배지를 보인다 | [기획] 화면 설명 D Oracle, 공통 문서 8장 오라클 판정 |
| R15 | Active 마켓 중 오라클 이상(Paused 또는 세는 Delayed)이 있는 행을 경고 강조한다 | [기획] 범위 "행 강조", 프로토타입 `hl-warn` 조건 |
| R16 | New Borrow Blocked · Exposed 열은 Active 마켓에서 현재 값을 스위치로 보이고, 그 밖의 상태에서는 "—"를 보인다. 이 스펙에서는 값을 바꾸지 않는다 | [기획] 범위 "현재 값만 표시", 1단계 화면 `[]`, 프로토타입 `st==="Active"?…:"—"` |
| R17 | Pending이 아닌 행을 누르면 그 마켓의 Market Detail(MKT-007)로 이동한다 | [기획] 범위 "행을 누르면 Market Detail(MKT-007)로 이동", 프로토타입 `onclick` |

## 4. 수용 기준 (AC)

기준 시각 `today`는 `SAMPLE.today`다. D-day, 만기 경과 판정이 이 값을 쓴다(공통 문서 7장, 8장 `dday`).

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | Admin Portal 역할로 Markets 메뉴에 들어온다 | 화면을 연다 | H1 "Markets", 주 버튼 "+ Register market", 탭 "Markets"와 "Gates"가 이 순서로 보이고 Markets 탭이 선택 상태다 | [기획] 1단계 화면 MKT-01 |
| AC2 | R2 | Markets 화면 | [+ Register market]을 누른다 | Register market 모달(MKT-003이 정하는 모달)이 열린다. MKT-003 구현 전의 동작은 Q5 답변으로 확정한다 | [기획] 화면 설명 A, 공통 문서 3장 경계 |
| AC3 | R3 | Markets 탭 선택 상태 | Gates 탭을 누른다 | Gates 탭이 선택 상태가 되고 Markets 탭의 필터와 목록 표가 보이지 않는다. H1 "Markets", [+ Register market], 탭 줄은 탭과 무관하게 그대로 보인다(이 머리는 이 스펙이 그린다). Gates 탭 내용은 MKT-004가 정한다 | [기획] 프로토타입 `if(tab==="Gates")return head+vGates()` |
| AC4 | R3 | Gates 탭 선택 상태 | Markets 탭을 누른다 | Markets 탭이 선택 상태가 되고 필터와 목록 표가 보인다 | [기획] 프로토타입 `mTab` |
| AC5 | R4 | 표시 상태가 Unregistered인 마켓이 있다 | 목록을 본다 | 그 마켓의 행이 없다 | [기획] 프로토타입 `filter(m=>mStatus(m)!=="Unregistered")` |
| AC6 | R4 | 필터가 모두 초기값 | 목록을 본다 | 표시 상태가 Unregistered가 아닌 마켓마다 한 행이 `markets` 배열 순서대로 보인다. 정렬하지 않고, 페이지를 나누지 않고 한 표에 모두 보인다 | [기획] 프로토타입 `S.markets.filter(...)`, 1단계 화면(페이지 나눔 요소 없음) |
| AC7 | R5 | 저장 상태 `status`가 Unregistered이고, `type`이 `mkt_register`, `payload.id`가 그 마켓 `id`, `status`가 In Review인 요청이 1건 이상 있다 | 목록을 본다 | 표시 상태는 Pending이고 행이 보인다 | [기획] 공통 문서 8장 `mStatus` |
| AC8 | R5 | 저장 상태가 Active이고 `dday(mat) < 0` | 목록을 본다 | 표시 상태는 Matured다 | [기획] 공통 문서 8장 `mStatus` |
| AC9 | R5 | AC7, AC8에 해당하지 않는다 | 목록을 본다 | 표시 상태는 저장된 `status` 값이다 | [기획] 공통 문서 8장 `mStatus` |
| AC10 | R5 | 행이 보인다 | Status 열을 본다 | 배지 글자는 표시 상태이고, 색조는 Active면 ok, Pending이면 warn, 그 밖이면 neu다 | [기획] 프로토타입 `B(st,st==="Active"?"ok":st==="Pending"?"warn":"neu")` |
| AC11 | R6 | Market ID 입력값이 빈 문자열이면 이 필터는 거르지 않는다. 입력값이 있으면 | 입력한다 | 대소문자를 구분하지 않고 입력값이 `addr`에 부분 문자열로 들어 있는 행은 남는다. 앞뒤 공백은 잘라내지 않는다. 내부 `id` 일치를 포함할지는 Q3 답변으로 확정한다 | [기획] 프로토타입 `(m.id+m.addr).toLowerCase().includes(f.q.toLowerCase())` |
| AC12 | R6 | Market ID 입력 칸 | 글자를 입력하거나 지운다 | 별도 버튼 없이 입력할 때마다 목록과 건수가 바로 바뀐다. 입력 칸은 placeholder "0x…"를 보이고, 입력 중 포커스가 입력 칸에 남는다. 커서 위치와 글자 조합(IME) 중 동작은 Q9 답변으로 확정한다 | [기획] 1단계 화면 `INPUT placeholder="0x…"`, 프로토타입 `oninput=…rerenderKeep(this)` |
| AC13 | R7 | Collateral 선택 상자 | 선택지를 연다 | 첫 선택지는 All이고, 그 뒤는 `markets` 전체(Unregistered 포함)의 `col` 값을 처음 나온 순서대로 중복 없이 나열한다 | [기획] 프로토타입 `["All",...new Set(S.markets.map(m=>m.col))]` |
| AC14 | R7 | Collateral에서 All이 아닌 값을 고른다 | 선택한다 | `col`이 그 값과 같은 행만 남는다 | [기획] 프로토타입 `m.col===f.col` |
| AC15 | R8 | Status 선택 상자 | 값을 고른다 | 선택지는 All, Pending, Active, Matured 순서다. All이 아니면 표시 상태(AC7~AC9)가 그 값과 같은 행만 남는다 | [기획] 1단계 화면 `SELECT#ms`, 프로토타입 `mStatus(m)===f.st` |
| AC16 | R9 | Exposed 선택 상자 | 값을 고른다 | 선택지는 All, On, Off 순서다. On이면 `exposed`가 true인 행만, Off이면 false인 행만 남는다. 표시 상태와 무관하게 저장 값으로 거른다(Q4) | [기획] 1단계 화면 `SELECT#me`, 프로토타입 `(f.ex==="On")===m.exposed` |
| AC17 | R9 | New Borrow Blocked 선택 상자 | 값을 고른다 | 선택지는 All, On, Off 순서다. On이면 `blocked`가 true인 행만, Off이면 false인 행만 남는다. 표시 상태와 무관하게 저장 값으로 거른다(Q4) | [기획] 1단계 화면 `SELECT#mb`, 프로토타입 `(f.bl==="On")===m.blocked` |
| AC18 | R10 | 필터 둘 이상을 초기값이 아닌 값으로 둔다 | 목록을 본다 | 모든 필터 조건을 동시에 만족하는 행만 남는다 | [기획] 프로토타입 `&&` 결합 |
| AC19 | R10 | 필터 적용 결과 N행 | 목록 카드를 본다 | 카드 제목이 "Markets · N"이다. N이 0이어도 같은 형식이다 | [기획] 1단계 화면 `H2: Markets · 6`, 프로토타입 `Markets · ${list.length}` |
| AC20 | R10 | 세션에서 처음 Markets 탭을 연다 | 필터를 본다 | Market ID는 빈 값, 선택 상자 4개는 All이다 | [기획] 1단계 화면 `*All`, 프로토타입 `{q:"",col:"All",…}` |
| AC21 | R11 | 필터를 초기값이 아닌 값으로 바꾼다 | Gates 탭이나 다른 메뉴 화면에 갔다가 Markets 탭으로 돌아온다 | 필터 값과 걸러진 목록이 떠나기 전과 같다. 새로 고침 뒤의 필터와 다른 메뉴에서 돌아올 때의 탭은 Q8 답변으로 확정한다 | [기획] 프로토타입 `UI.f.m\|\|(UI.f.m=…)` |
| AC22 | R12 | 목록 표 | 머리 행을 본다 | 열이 Market, Collateral, LLTV, Oracle, Maturity, Borrowed / Supplied, Positions, New Borrow Blocked, Exposed, Status 순서로 10개다 | [기획] 1단계 화면 표 머리 |
| AC23 | R13 | 행 | Market 칸을 본다 | 첫 줄은 굵게 "`col` · `mat`", 둘째 줄은 `addr`를 고정폭 · 흐린 글자로 보인다 | [기획] 프로토타입 `mname(m)`, `muted mono` |
| AC24 | R13 | 행 | Collateral 칸을 본다 | `collat`에서 `a`가 `col`인 항목이 있으면 "`col` · `type`"이고 `issuer`가 비어 있지 않으면 뒤에 " (`issuer`)"를 붙인다. 항목이 없으면 "`col` · —"다 | [기획] 화면 설명 D Collateral, 프로토타입 Collateral 셀 |
| AC25 | R13 | 행 | LLTV 칸을 본다 | "`lltv`%"다(저장 값을 그대로, 소수 자릿수를 바꾸지 않는다) | [기획] 프로토타입 `${m.lltv}%` |
| AC26 | R13 | 행 | Maturity 칸을 본다 | "`mat` · `ddl(mat)`"이다. `ddl`은 `dday`가 0 이상이면 "D-n", 음수면 "D+n"(n은 절댓값)이다 | [기획] 공통 문서 8장 `dday`, `ddl` |
| AC27 | R13 | 행 | Borrowed / Supplied 칸을 본다 | `supplied`가 0이 아니면 "`fmt(borrowed)`M / `fmt(supplied)`M · `u`%"다. `fmt`는 천 단위 쉼표와 소수 2자리, `u`는 `borrowed ÷ supplied × 100`을 소수 0자리로 반올림(0.5는 올림)한 값이다. 정확한 값이 x.5인데 부동소수 계산값이 x.4999…가 되는 경우의 결과는 Q10 답변으로 확정한다. `supplied`가 0이면 "—"다 | [기획] 프로토타입 Borrowed / Supplied 셀, 공통 문서 8장 `fmt` |
| AC28 | R13 | 행 | Positions 칸을 본다 | `positions` 중 `mkt`가 그 마켓 `id`이고 `status`가 Active인 건수다 | [기획] 프로토타입 `S.positions.filter(p=>p.mkt===m.id&&p.status==="Active")` |
| AC29 | R14 | 행 | Oracle 칸을 본다 | 담보의 `collat.oracle`(피드 종류)을 보인다. `collat`에 담보 항목이 없으면 "—"다 | [기획] 화면 설명 D "피드 종류만 표시", 프로토타입 `c?c.oracle:"—"` |
| AC30 | R14 | `oraclePaused[col]`이 true | Oracle 칸을 본다 | 피드 종류 뒤에 "Paused" 배지(색조 bad)가 붙는다. Delayed 배지는 붙지 않는다 | [기획] 화면 설명 D Paused, 공통 문서 8장 "Paused가 Delayed보다 우선" |
| AC31 | R14 | Paused가 아니고, `oracleDelay[col]`이 true이고, "담보 `feed`가 24/5이면서 `equityOpen`이 false"가 아니다 | Oracle 칸을 본다 | 피드 종류 뒤에 "Delayed" 배지(색조 warn)가 붙는다 | [기획] 화면 설명 D Delayed "주식 장외는 세지 않음", 공통 문서 8장 `delayCounted` |
| AC32 | R14 | AC30, AC31에 해당하지 않는다 | Oracle 칸을 본다 | 배지가 없다. 배지 판정은 표시 상태와 무관하다(Matured 행에도 붙는다) | [기획] 프로토타입 Oracle 셀(상태 조건 없음) |
| AC33 | R15 | 행 | 행을 본다 | 표시 상태가 Active이고 AC30 또는 AC31에 해당하면 행이 경고 강조로 표시된다. 그 밖의 행(Matured, Pending 포함)은 강조하지 않는다. 강조의 표현(색 토큰 등)은 Q11 답변으로 확정한다 | [기획] 프로토타입 `oracleIssue(m.col)&&st==="Active"?"hl-warn":""` |
| AC34 | R16 | 표시 상태가 Active인 행 | New Borrow Blocked 칸과 Exposed 칸을 본다 | 각각 `blocked`, `exposed` 값을 스위치로 보인다. on · off 상태를 색만이 아니라 글자나 상태 속성으로도 판별할 수 있다. 승인 대기 요청이 있을 때의 표시(비활성화, "Pending" 표시)는 Q2 답변으로, 오라클 Paused 마켓의 New Borrow Blocked 표시는 Q12 답변으로 확정한다 | [기획] 1단계 화면 `[]`, 프로토타입 `sw ${m.blocked?"on":""}`, [코드] CLAUDE.md "색만으로 상태를 구분하지 않고" |
| AC35 | R16 | 표시 상태가 Active가 아닌 행 | 두 칸을 본다 | 두 칸 모두 "—"다 | [기획] 프로토타입 `:"—"` |
| AC36 | R16 | 행의 New Borrow Blocked 칸 또는 Exposed 칸 | 칸이나 스위치를 누른다 | Market Detail로 이동하지 않고, 이 스펙의 구현만으로는 `blocked` · `exposed` 값이 바뀌지 않는다. 누를 때의 조작은 MKT-002가 정한다 | [기획] 범위 "토글 조작(MKT-002)" 제외, 프로토타입 `onclick="event.stopPropagation()"` |
| AC37 | R17 | 표시 상태가 Pending이 아닌 행 | New Borrow Blocked · Exposed 칸 밖의 행 영역을 누른다 | 그 마켓 `id`를 대상으로 Market Detail 화면(화면 이름 `market`)으로 이동한다. 화면 주소 형식은 FND-001이 정한다. MKT-007 구현 전의 동작은 Q5 답변으로, 키보드로 행을 여는 방법은 Q7 답변으로 확정한다 | [기획] 프로토타입 `go('market',{id:'${m.id}'})`, 공통 문서 3장 표 MKT-007 |
| AC38 | R17 | 표시 상태가 Pending인 행 | 행을 누른다 | 화면이 바뀌지 않는다 | [기획] 프로토타입 `onclick="${st==="Pending"?"":…}"` |
| AC39 | R15 | 경고 강조 행과 강조 없는 행이 함께 있다 | DOM을 본다 | 강조 여부를 class나 속성으로 구별할 수 있다 | [추정] |

### 4.1 예시

기본 입력은 `web/data/sample.js`의 `SAMPLE` 그대로다(`today` 2026-11-17T08:00:00Z, `equityOpen` false, 요청은 REQ-L-0012 settings 1건). "변경:"은 그 행에서만 바꾼 값이다.

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | 기본 입력, 필터 초기값 | 행 6개가 MKT-1031, MKT-T1231, MKT-1120, MKT-1209, MKT-0309A, MKT-0309B 순서. MKT-0909, MKT-0612는 없음. 카드 제목 "Markets · 6" | AC5, AC6, AC19 |
| EX2 | 기본 입력, MKT-1031 행 | Market "ACRED · 2026-10-31" 아래 "0x2b7a…41c9". Collateral "ACRED · DAP-issued". LLTV "55%". Oracle "Chainlink NAV", 배지 없음. Maturity "2026-10-31 · D+17". Borrowed / Supplied "0.00M / 0.50M · 0%". Positions "0". New Borrow Blocked "—". Exposed "—". Status 배지 "Matured"(neu). 강조 없음 | AC8, AC10, AC23~AC28, AC35 |
| EX3 | 기본 입력, MKT-T1231 행 | Market "tAAPL · 2026-12-31" 아래 "0x6e1f…d2a8". Collateral "tAAPL · DAP-issued". LLTV "55%". Oracle "Chainlink Price Feed" + "Paused"(bad). Maturity "2026-12-31 · D-44". Borrowed / Supplied "0.88M / 1.30M · 68%". Positions "1". New Borrow Blocked 스위치 off. Exposed 스위치 on. Status "Active"(ok). 경고 강조 있음 | AC24, AC27, AC30, AC33, AC34 |
| EX4 | 기본 입력, MKT-1120 행 | Oracle "Chainlink NAV", 배지 없음. Maturity "2026-11-20 · D-3". Borrowed / Supplied "0.41M / 0.60M · 68%". Positions "2"(POS-0070 Repaid는 세지 않음). 스위치 Blocked off, Exposed on. Status "Active". 강조 없음 | AC26, AC27, AC28, AC32 |
| EX5 | 기본 입력, MKT-1209 행 | Maturity "2026-12-09 · D-22". Borrowed / Supplied "1.82M / 2.40M · 76%". Positions "2". Status "Active" | AC26, AC27, AC28 |
| EX6 | 기본 입력, MKT-0309A 행 | Market "ACRED · 2027-03-09" 아래 "0x5c6d…aa01". Maturity "2027-03-09 · D-112". Borrowed / Supplied "0.95M / 1.60M · 59%". Positions "1". Status "Active" | AC26, AC27, AC28 |
| EX7 | 기본 입력, MKT-0309B 행 | Collateral "BUIDL · External (Securitize)". LLTV "50%". Oracle "Chainlink NAV" + "Delayed"(warn). Maturity "2027-03-09 · D-112". Borrowed / Supplied "3.10M / 4.00M · 78%"(77.5를 올림). Positions "1". New Borrow Blocked 스위치 on. Exposed 스위치 on. Status "Active". 경고 강조 있음 | AC24, AC27, AC31, AC33, AC34 |
| EX8 | 기본 입력, Collateral 선택지 | All, ACRED, tAAPL, BUIDL 순서 | AC13 |
| EX9 | 기본 입력, Collateral = BUIDL | MKT-0309B 1행, "Markets · 1" | AC14, AC19 |
| EX10 | 기본 입력, Status = Matured | MKT-1031 1행, "Markets · 1" | AC15 |
| EX11 | 기본 입력, Status = Active | MKT-T1231, MKT-1120, MKT-1209, MKT-0309A, MKT-0309B 5행 | AC15 |
| EX12 | 기본 입력, Status = Pending | 0행, "Markets · 0" | AC15, AC19 |
| EX13 | 기본 입력, New Borrow Blocked = On | MKT-0309B 1행 | AC17 |
| EX14 | 기본 입력, New Borrow Blocked = Off | MKT-1031, MKT-T1231, MKT-1120, MKT-1209, MKT-0309A 5행(Matured인 MKT-1031 포함) | AC17 |
| EX15 | 기본 입력, Exposed = Off | 0행. Exposed = On이면 6행(Matured인 MKT-1031 포함) | AC16 |
| EX16 | 기본 입력, Market ID = "0x7E8F" | MKT-0309B 1행 | AC11 |
| EX17 | 기본 입력, Market ID = "0x9a0b" | 0행(MKT-0909는 Unregistered라 목록에 없음) | AC5, AC11 |
| EX18 | 기본 입력, Market ID = " 0x7e8f"(앞에 공백) | 0행 | AC11 |
| EX19 | 기본 입력, Collateral = ACRED, Status = Active | MKT-1120, MKT-1209, MKT-0309A 3행, "Markets · 3" | AC18 |
| EX20 | 변경: `requests`에 `{type:"mkt_register", payload:{id:"MKT-0909"}, status:"In Review"}` 추가 | 7행. MKT-0909가 MKT-0309B 다음에 보임. Market "ACRED · 2027-09-09" 아래 "0x9a0b…cc12". Maturity "2027-09-09 · D-296". Borrowed / Supplied "—". Positions "0". Exposed "—". Status "Pending"(warn). 행을 눌러도 화면이 바뀌지 않음. New Borrow Blocked 칸 표시는 Q2 | AC7, AC10, AC27, AC35, AC38 |
| EX21 | 변경: EX20의 요청 `status`를 Rejected로 | MKT-0909 행 없음, 6행 | AC5, AC7 |
| EX22 | 변경: `oraclePaused.tAAPL` false (`oracleDelay.tAAPL` true, `equityOpen` false 그대로) | MKT-T1231 Oracle 배지 없음, 강조 없음. 여기에 `equityOpen` true로 바꾸면 "Delayed"(warn) 배지와 강조가 생김 | AC31, AC32, AC33 |
| EX23 | 변경: `oracleDelay.ACRED` true | MKT-1031(Matured) Oracle에 "Delayed" 배지, 강조 없음. MKT-1120, MKT-1209, MKT-0309A는 "Delayed" 배지와 강조 있음 | AC31, AC32, AC33 |
| EX24 | 변경: `today` 2026-11-20T08:00:00Z | MKT-1120 Maturity "2026-11-20 · D-0", Status "Active". `today`를 2026-11-20T13:00:00Z로 바꾸면 `dday` = round(-13/24) = -1이므로 "2026-11-20 · D+1", Status "Matured" | AC8, AC26 |

## 5. 인터페이스·데이터 변경

- API, DB 스키마, 이벤트, 컨트랙트 함수: 없음. 데이터는 `web/data/sample.js`에서 읽는다(공통 문서 7장, 실제 체인 조회와 백엔드 연동은 범위 밖).
- 데이터 필드 추가: 없음. 읽는 필드는 다음과 같다.
  - `today`, `oracleDelay`, `oraclePaused`, `equityOpen`
  - `markets`: `id`, `addr`, `col`, `mat`, `lltv`, `status`, `exposed`, `blocked`, `borrowed`, `supplied`
  - `collat`: `a`, `type`, `issuer`, `oracle`, `feed`
  - `positions`: `mkt`, `status`
  - `requests`: `type`, `payload.id`, `status`, `target`(`target`은 Q2 답에 따라 쓴다)
- 화면 연결: Markets 화면(화면 이름 `markets`, 탭 Markets 기본), Market Detail 이동(화면 이름 `market`, 인자 마켓 `id`). 화면 주소 형식은 FND-001이 정한다.

### 5.1 입력 계약

- 보장하는 곳: Q1 답변으로 확정한다.
- 실제로 들어올 수 있는 형식 이탈과 처리(프로토타입 근거)
  - 마켓의 `col`이 `collat`에 없다: Collateral "`col` · —", Oracle "—"(AC24, AC29)
  - `supplied`가 0이다(등록 신청 중 마켓): Borrowed / Supplied "—"(AC27)
  - `oracleDelay`나 `oraclePaused`에 담보 키가 없다: 지연 · 정지가 아닌 것으로 본다(공통 문서 8장 `delayCounted`, `pausedNow`)
  - `markets`가 빈 배열이다: 행 0개, "Markets · 0", Collateral 선택지는 All만
  - `requests`나 `positions`가 빈 배열이다: Pending 없음, Positions 0

### 5.2 화면 요소 id

| 요소 | id | 근거 |
|---|---|---|
| Market ID 입력 칸 | `mq` | [추정] |
| Collateral 선택 상자 | `mc` | [기획] 1단계 화면 `SELECT#mc` |
| Status 선택 상자 | `ms` | [기획] 1단계 화면 `SELECT#ms` |
| Exposed 선택 상자 | `me` | [기획] 1단계 화면 `SELECT#me` |
| New Borrow Blocked 선택 상자 | `mb` | [기획] 1단계 화면 `SELECT#mb` |

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 |
|---|---|
| 필터 결과가 0행 | 카드 제목 "Markets · 0". 빈 표의 표시는 FND-001 공통 표 부품을 따른다 [기획] 공통 문서 3장 경계 |
| 같은 마켓에 In Review `mkt_register` 요청이 여러 건 | 행은 하나, 표시 상태 Pending [기획] 공통 문서 8장 `mStatus`(`some`) |
| Unregistered 마켓의 등록 요청이 Approved 또는 Rejected뿐 | 행을 보이지 않는다 [기획] 공통 문서 8장 `mStatus` |
| Active 마켓의 만기일이 기준 시각 이전 | 표시 상태 Matured, 토글 칸 "—", 강조 없음, 행 클릭 시 이동 [기획] AC8, AC33, AC35, AC37 |
| Matured 마켓의 담보에 오라클 이상 | Oracle 배지는 보이고 행 강조는 없다 [기획] 프로토타입 Oracle 셀, `hl-warn` 조건 |
| 주식 피드(24/5) 담보가 장외이고 지연만 있음 | 배지 없음, 강조 없음 [기획] 화면 설명 D "주식 장외는 세지 않음" |
| Market ID 입력값에 HTML 특수 문자(`<`, `"` 등) | 입력 칸과 화면에 글자 그대로 보이고 HTML로 해석되지 않는다. 일치하는 행이 없으면 0행 [코드] CLAUDE.md "반드시 `esc()`를 거친다" |
| 데이터 값에 HTML 특수 문자 | 글자 그대로 보인다 [코드] CLAUDE.md, web/lib/format.js `esc` |
| 권한 없음(`lp` 역할 등 Admin Portal 밖 역할) | 이 화면 접근 제어는 FND-001이 정한다. 이 스펙에서 따로 정하지 않는다 [기획] 공통 문서 3장 경계, 4장 역할 |
| 외부 호출 실패 | 해당 없음. 이 화면은 외부 호출을 하지 않고 `web/data/sample.js`만 읽는다 [기획] 공통 문서 7장 |
| 중복 요청 | 해당 없음. 이 화면은 데이터를 쓰지 않는다. 토글 조작의 동시 변경 거절은 MKT-002 범위다 [기획] 범위 제외 |
| 토글 칸을 누름 | 이동하지 않고 값이 바뀌지 않는다(AC36) [기획] 프로토타입 `event.stopPropagation()` |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 입력 계약: 이 화면이 받는 데이터(`SAMPLE`, 나중에는 백엔드 응답)의 형식을 누가 보장하는가? (가) 앞단에서 검증한다 — 레포가 관리하는 `web/data/sample.js`와 이후 백엔드 응답 스키마 검증이 형식을 보장하고, 이 스펙은 5.1에 적은 이탈만 다룬다. (나) 이 기능이 처리한다 — 필드 누락이나 다른 타입도 예외 없이 "—"로 표시하고 계산하지 않는다. 어느 쪽인가? | (가) 앞단이 보장한다. 형식 검증 위치는 web/data/ 모듈 경계(나중에 백엔드 응답 스키마 검증)로 하고, 화면은 형식이 맞는 입력만 받는다. 화면 스펙에서 형식 이탈 처리는 범위 밖이다. (공통 결정 D2, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q2 | New Borrow Blocked · Exposed 칸: MKT-002 구현 전 이 스펙의 스위치는 어떤 모양인가(비활성 표시인지, 누를 수 있지만 아무 일도 없는지, 키보드 포커스를 받는지)? 또 프로토타입은 대상 `target`이 마켓 `id`인 In Review 요청이 있으면 두 스위치를 비활성화하고 New Borrow Blocked 칸에만 "Pending" 글자를 붙인다(Pending 상태 행에도 "— Pending"이 될 수 있다). 이 잠금 표시를 MKT-001에서 만드는가, MKT-002에서 만드는가? "Pending" 글자는 New Borrow Blocked 칸에만 두는가? 같은 대상의 In Review 요청이 여러 건이면 한 번만 붙는가? 스위치의 on · off는 글자로 보이는가, `aria-checked`나 `aria-pressed` 같은 속성으로 보이는가? — D6에서 정한 부분(MKT-002 구현 전 스위치의 포커스 부분): (가) disabled 속성. 비활성 이유가 있으면 옆에 짧은 글자(예: Pending)를 함께 보여 색만으로 구분하지 않는다. — D18에서 정한 부분(on 및 off 표현 부분): (가)+(나) 토글은 role="switch"와 aria-checked에 보이는 글자 On/Off를 더한다. 보기 선택 버튼·칩은 aria-pressed를 쓴다. 선택된 칩을 다시 눌러도 선택을 유지한다. — D47에서 정한 부분(잠금 표시 소유 및 Pending 글자 부분): 목록 스펙(EARN-001, MKT-001)이 토글 모양과 잠금 표시를 만든다. 토글 스펙 구현 전에는 비활성 스위치에 On/Off 글자를 보인다. 잠기면 disabled에 "Pending" 글자를 칸마다 한 번 보이고, 요청 번호는 보이지 않는다. | 남은 부분: "Pending" 글자는 New Borrow Blocked 칸에만 붙이고 Exposed 칸에는 붙이지 않는다(MKT-002 AC25와 같음). 같은 대상의 In Review 요청이 여러 건이어도 한 번만 붙이고, 표시 상태가 Active가 아니어서 "—"인 칸에도 붙인다. (테스트 판단: Claude) |
| Q7 | 키보드로 행 열기: AC37은 행 영역을 누르는 것만 정한다(공통 기준 B13 "모든 조작을 키보드로"). (가) 행에 포커스를 주고 Enter(또는 Space)로 이동 — 행마다 Tab 순서가 늘어난다. (나) Market 칸 이름을 링크(또는 버튼)로 두어 그것으로 이동 — 행 클릭 이동과 함께 둔다. (다) 키보드 이동 없음. 어느 쪽인가? Pending 행(이동 없음, AC38)은 포커스를 받는가? | (나) ID 칸을 링크로 둔다(Tab, Enter). 행 클릭은 마우스용 보조로 두고, 행 안 버튼의 클릭·Enter는 행 이동을 일으키지 않는다. (공통 결정 D21, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q8 | 상태 유지 범위: R11은 "같은 세션 안에서"만 정한다. (가) 페이지 수명 — 새로 고침하면 필터가 초기값으로 돌아간다(프로토타입 `UI.f.m`). (나) 브라우저 세션 저장소에 둠 — 새로 고침 뒤에도 남는다. (다) 화면 주소에 담음 — 링크를 공유하면 필터가 따라간다. 또 Gates 탭을 보다가 다른 메뉴에 갔다 Markets로 돌아오면 Gates 탭인가 Markets 탭인가? 탭이 주소에 들어간다면 알 수 없는 탭 값일 때 무엇을 보이는가(주소 형식 자체는 FND-001)? — D15에서 정한 부분(필터 및 탭 유지 부분): (나) 메뉴를 누르면 필터·선택을 초기화하고, 주소에 담긴 탭만 복원한다. — D17에서 정한 부분(알 수 없는 탭 값): (가) 없는 탭이면 첫 탭을 열고 주소를 고친다(이력에 남기지 않음). 대소문자는 구분한다. 탭을 바꾸면 주소에 반영하되 브라우저 이력은 바꿔 쓴다(replace). | (가) 페이지 수명(메모리)으로 두어 새로 고침하면 필터가 초기값으로 돌아간다. 다른 메뉴에 갔다가 Markets 메뉴로 돌아오면 Markets 탭이 열리고, 뒤로 가기처럼 주소에 Gates 탭이 담겨 있을 때만 Gates 탭을 연다. (테스트 판단: Claude) |
| Q9 | Market ID 입력마다 목록을 다시 그릴 때: 가운데 글자를 고치면 커서가 그 자리에 남는가, 끝으로 가는가? 한글 등 글자 조합(IME) 중에도 거르는가, 조합이 끝난 뒤에만 거르는가? | (나) 입력 칸은 다시 그리지 않고 결과 영역만 바꾼다. 조합 중에는 거르지 않고 compositionend 뒤에 거른다. 선택 상자 변경 뒤에는 표만 다시 그려 포커스가 그대로 남는다. (공통 결정 D33, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q10 | Borrowed / Supplied의 이용률 반올림 경계: 정확한 값이 x.5인데 부동소수 계산값이 x.4999…가 되는 조합이 있다(예: 0.09 / 0.40 → 계산값 22.4999…, 프로토타입 `fmt(…,0)` 결과 "22%", 정확한 값 기준 "23%"). (가) 정확한 값 기준으로 0.5를 올린다. (나) 프로토타입과 같은 부동소수 결과를 반올림한다. 어느 쪽인가? | B22를 API가 없는 화면 계산에도 적용한다. (다) 금액은 USDC 최소 단위(소수 6자리) 정수로 계산하고, 비율 경계는 곱셈으로 바꿔 정수끼리 비교한다(예: debt×100 ≥ value×LLTV). 반올림은 표시할 때 한 번만 한다. (공통 결정 D4, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q11 | 행 경고 강조의 표현: 프로토타입 class `hl-warn`에 해당하는 표현이 레포 스타일에 없다. 배경색(예: warn 배경 토큰)인가, 왼쪽 띠 같은 다른 표현인가? 라이트 · 다크 테마 모두 공통 기준 B14 대비를 지켜야 한다 | (가) FND-001 공통 부품·토큰으로 추가한다. 기존 토큰에 대응시킬 수 있으면 대응시키고, 없으면 새 토큰을 라이트·다크 둘 다 더한다. (공통 결정 D27, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q12 | [확인 필요] 피드 Paused 동안 신규 차입 차단 여부(Chainlink 질의 중): 답에 따라 Paused 마켓(예: MKT-T1231)의 New Borrow Blocked 칸 표시가 달라질 수 있다. 결정 전까지 프로토타입대로 저장된 `blocked` 값만 보여도 되는가? — D3에서 정한 부분([확인 필요] 피드 Paused 동안 신규 차입 차단): (가) 결정 전까지 현재 예시 데이터·프로토타입 값과 문구로 1단계를 개발한다. | 그렇다. 결정 전까지 저장된 `blocked` 값만 보이고, Paused 여부로 New Borrow Blocked 표시를 바꾸지 않는다. (테스트 판단: Claude) |
| Q3 | Market ID 필터 대상: 라벨 "Market ID"와 placeholder "0x…"는 온체인 Market ID(`addr`) 검색으로 읽히는데, 프로토타입은 내부 `id`(예: MKT-1120)와 `addr`를 이어 붙인 문자열에서 찾는다(그래서 "MKT"를 넣으면 모든 행이 남고, `id` 끝과 `addr` 앞을 걸친 문자열도 맞는다). `addr`만 찾는가, `id`와 `addr` 각각에서 찾는가, 프로토타입대로 이어 붙인 문자열에서 찾는가? 또 `addr`는 줄인 표기(…)라 전체 주소를 붙여 넣으면 맞지 않는데, 이것을 허용하는가? | `addr`만 대상으로 대소문자를 무시한 부분 일치로 찾는다(라벨 Market ID, placeholder "0x…", 공통 문서 7장 `addr` = 온체인 Market ID, D1 본문 우선). 예시 데이터의 줄인 표기는 문자열 그대로 비교하므로 전체 주소를 붙여 넣으면 맞지 않는 것을 허용한다. (테스트 판단: Claude) |
| Q4 | Exposed · New Borrow Blocked 필터는 프로토타입대로 저장 값으로 거른다. 그래서 토글 칸이 "—"인 Matured · Pending 행도 Exposed On/Off, New Borrow Blocked On/Off 결과에 들어간다(EX14, EX15). 이대로 두는가, 아니면 Active 행만 On/Off 결과에 넣는가? | 프로토타입대로 둔다. Exposed와 New Borrow Blocked 필터는 표시 상태와 관계없이 저장 값으로 거르므로 "—"인 Matured·Pending 행도 결과에 들어간다(EX14, EX15). (테스트 판단: Claude) |
| Q5 | 다른 스펙이 맡는 연결 대상(Register market 모달 MKT-003, Gates 탭 MKT-004, Market Detail MKT-007)이 아직 구현되지 않은 동안 버튼 · 탭 · 행을 누르면 무엇을 보이는가? 현재 `web/app.js`는 만들지 않은 메뉴 화면에 "Not built yet."을 보인다. 같은 방식으로 하는가? | (나)+(다) 대상 화면으로 가는 버튼·행은 주소 이동까지만 하고(대상이 없으면 FND-001의 "Not built yet."), 대상 스펙의 모달은 열지 않는다. 이 스펙의 AC는 이동 요청까지만 판정하고 나머지는 대상 스펙에서 판정한다. (공통 결정 D16, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q6 | [결정 대기] 주말 · 공휴일 오라클 처리(Chainlink 질의 중): 결정 전까지 Delayed 배지와 행 강조를 프로토타입 규칙(24/5 주식 피드의 장외만 제외)대로 판정해도 되는가? — D3에서 정한 부분(주말 및 공휴일 오라클 처리): (가) 결정 전까지 현재 예시 데이터·프로토타입 값과 문구로 1단계를 개발한다. | 그렇다. 결정 전까지 프로토타입 규칙(24/5 주식 피드의 장외만 세지 않음)으로 Delayed 배지와 행 강조를 판정한다. (테스트 판단: Claude) |
