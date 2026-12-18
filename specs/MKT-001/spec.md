# MKT-001: Markets › Market List — Markets 탭

- 상태: 승인
- 기획 문서: docs/planning/mkt-market-list.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 17개, AC 57개, 예시 28행, 미결 질문 27개(Q1–Q27 모두 답변 반영)
- 분할 제안(AC 40개 초과): (1) 머리 · 탭 · 상태 유지 — R1–R3, R11(AC1–AC4, AC21, AC42–AC44) (2) 필터 — R6–R10(AC11–AC20, AC45, AC46, AC53) (3) 표 표시 — R4, R5, R12–R16(AC5–AC10, AC22–AC36, AC39, AC40, AC50, AC52, AC55, AC57) (4) 행 이동 — R17(AC37, AC38, AC41, AC47–AC49, AC51, AC54, AC56). 스펙은 나누지 않는다
- 추정 항목: 없음(5.2의 `mq`, AC39는 Q27 답으로 확정)
- 답변 반영(Q16–Q27, 모두 "현재 구현대로")
  - Q16: [+ Register market] id `mkt-register`, 스위치 id `mblk-<마켓 id>` · `mexp-<마켓 id>`, 스위치 접근 이름(5.2, 새 AC50)
  - Q17: Pending 행은 포인터 모양 · hover 배경 없음, 그 밖의 행은 포인터 · `--head` hover 배경(새 AC51)
  - Q18: "Pending" 글자는 칸 내용 뒤 공백 하나, `.pend` 모양(새 AC52, EX20, EX25)
  - Q19: 선택지 밖 필터 값과 필터 상태 모양 이탈 처리(새 AC53, 6장)
  - Q20: 행 class `click` · `hl-warn`, Pending 행은 class 없음(새 AC54)
  - Q21: Markets 표 배치와 1280px에서 가로 스크롤 없음(새 AC55)
  - Q22: 수정 키 · 가운데 버튼의 나머지 경우(새 AC56, 6장). spec-review.md 부록 B와 spec-review-2.md가 (2)를 다르게 적었던 것을 이 답으로 정했다
  - Q23: 이용률 계산의 숫자 읽기(가장 짧은 십진 표기, 지수 표기, 2^53 초과, 무한대 · NaN)(4장 머리말, 새 AC57, 새 EX28, 6장)
  - Q24: `borrowed` · `supplied`의 음수와 -0은 입력 계약 밖(5.1, 6장)
  - Q25: AC48의 `history.length` 판정은 앞으로 가기 이력이 없는 상태에서 한다(AC48, 6장)
  - Q26: 링크 Enter 반복은 브라우저 링크 이동에 맡긴다(6장)
  - Q27: `mq`, AC39 근거를 `[답변 Q27]`로 바꾸고 AC39에 class `hl-warn`을 적었다(5.2, AC39)
- 답변 반영(Q1–Q12)
  - Q1: 입력 계약을 "앞단이 보장"으로 확정했다(5.1)
  - Q2, Q12: 두 칸을 `role="switch"` · `aria-checked` · 보이는 글자 On/Off인 disabled 스위치로, 승인 대기 잠금 표시("Pending")는 New Borrow Blocked 칸에만 한 번, "—" 칸에도 붙인다. Paused 여부로 표시를 바꾸지 않는다(R16, AC34, AC36, 새 AC40, 5장, EX3, EX4, EX7, EX20, 새 EX25)
  - Q3: Market ID 필터는 `addr`만 찾는다(AC11, 새 EX26)
  - Q4: Exposed · New Borrow Blocked 필터는 저장 값으로 거른다(AC16, AC17 근거)
  - Q5: 대상 스펙 미구현 동안은 주소 이동까지만 판정하고 모달은 열지 않는다(R2, AC2, AC3, AC37, 6장). 버튼을 누른 뒤 동작과 Gates 탭 내용 자리는 답에 없어 Q13으로 올렸다
  - Q6: Delayed 판정은 프로토타입 규칙대로(AC31 근거, 0장 범위에서 뺀 것)
  - Q7: Market 칸 이름 링크로 키보드 이동(R17, 새 AC41). Pending 행의 링크 여부와 링크 · 행 클릭의 관계는 답에 없어 Q14로 올렸다
  - Q8: 필터는 페이지 메모리에만 두고 탭을 오가는 동안만 유지, 메뉴 · 화면 이동 · 새로 고침에 초기화. 메뉴로 돌아오면 Markets 탭, 주소에 Gates가 담긴 경우만 Gates 탭(R11, AC21, 새 AC42–AC44, 6장)
  - Q9: 입력 칸은 다시 그리지 않고 결과 영역만 바꾸며, IME 조합 중에는 거르지 않는다. 선택 상자 변경 뒤 포커스 유지(AC12, 새 AC45, AC46, 6장)
  - Q10: 이용률은 USDC 최소 단위 정수의 정확한 값으로 구해 표시할 때 한 번 반올림한다(4장 머리말, AC27, 새 EX27, 6장). 소수 자릿수와 금액 표시 반올림은 Q15로 올렸다
  - Q11: 경고 강조는 기존 토큰 `--warn-bg`의 행 배경(AC33)
- 답변 반영(Q13–Q15)
  - Q13: [+ Register market]은 누를 수 있지만 주소 · 모달 · 토스트 변화가 없고, MKT-004 구현 전 Gates 탭 내용 자리에는 "Not built yet."을 보인다(R2, AC2, AC3, 6장)
  - Q14: Pending 행 이름은 링크가 아닌 글자, 링크 클릭은 이동 한 번(이력 항목 하나), 수정 키 · 가운데 버튼 클릭은 브라우저 기본 동작만(R17, AC41, 새 AC47–AC49, EX20, 6장)
  - Q15: 소수 자릿수가 USDC 최소 단위를 넘는 금액은 입력 계약 밖, 금액 표시는 기존 `fmt`(`toLocaleString`) 그대로(4장 머리말, AC27, 5.1, 6장)
- 검토 반영(spec-review.md, spec-review-2.md)
  - AC27: 프로토타입 `m.supplied?…:"—"`에 맞춰 "`supplied`가 0보다 크면"을 "0이 아니면"으로 고쳤다.
  - AC3: Gates 탭에서도 H1 · [+ Register market] · 탭 줄을 이 스펙이 그린다고 적었다(프로토타입 `head+vGates()`). MKT-004는 탭 내용만 맡는다.
  - AC6: 페이지 나눔 없이 한 표에 모두 보인다고 적었다(1단계 화면에 페이지 나눔 요소 없음).
  - AC33의 "DOM에서 판별" 문장은 기획 근거가 없어 AC39로 옮겼다(당시 근거 `[추정]`, Q27 답으로 확정).
  - Q2에 하위 질문을 더했고 Q7~Q12를 추가했다.
- 기획 문서 안에서 서로 다른 곳
  - Market ID 필터: 화면 라벨 "Market ID"와 placeholder "0x…", 공통 문서 7장(`addr` = 온체인 Market ID)은 온체인 주소 검색으로 읽히는데, 프로토타입은 내부 `id`와 `addr`를 이어 붙인 문자열에서 찾는다. Q3 답으로 `addr`만 찾는다(AC11).
  - New Borrow Blocked · Exposed 열: 범위 목록은 "현재 값만 표시"인데, 프로토타입은 승인 대기 요청이 있으면 스위치를 비활성화하고 New Borrow Blocked 칸에만 "Pending" 표시를 붙인다. Q2 답으로 이 스펙이 잠금 표시를 만들고 "Pending"은 New Borrow Blocked 칸에만 둔다(AC40).
  - 행 이동: 범위 목록은 "행을 누르면 Market Detail로 이동"인데, 프로토타입은 Pending 행을 이동시키지 않는다. 기획 문서가 "범위 목록은 요약이고 세부는 화면 설명 · 1단계 화면 · 프로토타입을 따른다"고 정했고 화면 설명(본문)은 이 점을 말하지 않으므로 프로토타입을 따랐다(AC38).
- 범위에서 뺀 것
  - 토글 조작(사유 입력, 승인 요청, 즉시 반영, 잠금 규칙): MKT-002 범위다.
  - [+ Register market] 모달 내용과 모달 열기: MKT-003 범위다. 이 스펙은 버튼 위치만 정하고 모달을 열지 않는다([답변 Q5]).
  - Gates 탭 내용: MKT-004 범위다. 이 스펙은 탭과 전환 연결만 정한다.
  - Market Detail 내용: MKT-007 범위다. 이 스펙은 이동 연결만 정한다.
  - 화면 설명 A절 "조건이 DAP 정책에 맞지 않으면 Market Risk Manager에게 새 마켓 요청": Admin 밖의 업무이고 화면 요소가 없다.
  - "정책 · 확인 필요"의 고객 앱 노출 조건, Compliance Hold, 마켓 = 담보 1종 × 만기, 피드 Paused 동안의 Grade 유지 · 온체인 청산 동작: 1단계 화면과 프로토타입의 이 목록에 해당 요소나 표시가 없다. 같은 절의 주말 · 공휴일 오라클 처리는 Q6 답으로 결정 전까지 프로토타입 규칙(24/5 주식 피드의 장외만 세지 않음)으로 판정하고, Paused 동안 신규 차입 차단 여부는 Q12 답으로 결정 전까지 저장된 `blocked` 값만 보인다.
  - 장외 "Market closed" 표시: 공통 문서 9장 P0는 Dashboard와 등록 검증에 두고, 1단계 화면과 프로토타입의 목록에는 없다.
  - 화면 틀, 메뉴, 화면 주소, 공통 표 · 배지 부품, 역할별 접근: FND-001이 제공한다.

## 1. 목적

운영자가 등록 신청 중(Pending)이거나 등록된 Lending 마켓을 한 표에서 조회하고, 5개 필터로 좁혀 보고, 오라클 이상이 있는 운영 중 마켓을 바로 알아보고, 행을 눌러 Market Detail로 들어갈 수 있게 한다.

## 2. 범위

### 포함

- Markets 화면 상단: 제목, [+ Register market] 버튼(배치만, 모달은 열지 않음), 탭 Markets | Gates(전환 연결만)
- Markets 탭의 검색 필터 5개: Market ID, Collateral, Status, Exposed, New Borrow Blocked
- 마켓 목록 표(열 10개), 마켓 상태 판정 표시, 오라클 배지, 행 강조
- New Borrow Blocked · Exposed 열의 현재 값 표시(비활성 스위치)와 승인 대기 잠금 표시
- 행을 누르거나 Market 칸 이름 링크를 열면 Market Detail(MKT-007) 주소로 이동

### 제외

- 토글 조작과 잠금 규칙(MKT-002)
- Register market 모달 열기와 내용(MKT-003)
- Gates 탭 내용(MKT-004)
- Market Detail 내용(MKT-007)
- 화면 틀, 메뉴, 화면 주소, 공통 부품, 역할별 접근 제어(FND-001)
- 2단계 요소 전체

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | Markets 화면 상단에 제목, [+ Register market] 버튼, 탭 Markets · Gates를 둔다. 처음 들어오면 Markets 탭이 선택되어 있다 | [기획] 1단계 화면 MKT-01, 프로토타입 `vMarkets`(`UI.route.tab\|\|"Markets"`) |
| R2 | 머리에 [+ Register market] 버튼을 둔다. 이 스펙에서는 Register market 모달(MKT-003)을 열지 않는다. 버튼은 누를 수 있지만 누르면 아무 일도 일어나지 않는다 | [기획] 화면 설명 A, 공통 문서 3장 "스펙 사이의 경계", [답변 Q5], [답변 Q13] |
| R3 | 탭을 눌러 Markets 탭과 Gates 탭(MKT-004)을 오간다 | [기획] 화면 설명 B, 프로토타입 `mTab` |
| R4 | 목록에는 표시 상태가 Unregistered가 아닌 마켓만 `markets` 데이터 순서대로 보인다 | [기획] 화면 설명 D "목록에는 등록 신청(Pending)과 등록 마켓만", 프로토타입 `vMarkets` 필터 |
| R5 | 마켓의 표시 상태를 공통 판정(`mStatus`)으로 정하고 Status 열에 배지로 보인다 | [기획] 화면 설명 D Status, 공통 문서 8장 `mStatus`, 프로토타입 `B(st,…)` |
| R6 | Market ID 필터는 입력한 문자열로 `addr`를 찾아 행을 거른다 | [기획] 화면 설명 C, 프로토타입 `f.q`, [답변 Q3] |
| R7 | Collateral 필터는 담보로 행을 거른다 | [기획] 화면 설명 C, 프로토타입 `f.col` |
| R8 | Status 필터는 표시 상태로 행을 거른다 | [기획] 화면 설명 C, 프로토타입 `f.st` |
| R9 | Exposed · New Borrow Blocked 필터는 저장된 `exposed` · `blocked` 값으로 행을 거른다 | [기획] 화면 설명 C, 프로토타입 `f.ex`, `f.bl` |
| R10 | 필터는 모두 동시에 적용되고, 카드 제목에 걸러진 행 수를 보인다 | [기획] 1단계 화면 "Markets · 6", 프로토타입 `list` |
| R11 | 필터 값은 페이지 메모리에만 둔다. Markets · Gates 탭을 오가는 동안은 유지되고, 메뉴를 누르거나 다른 화면으로 옮겼다 오거나 새로 고침하면 초기값으로 돌아간다. 메뉴로 돌아오면 Markets 탭이 열리고, 주소에 Gates 탭이 담긴 경우만 Gates 탭이 열린다 | [기획] 프로토타입 `UI.f.m`, [답변 Q8], [코드] specs/FND-001/spec.md R21, AC74, AC115 |
| R12 | 표는 열 10개를 정해진 순서로 보인다 | [기획] 1단계 화면 표 머리, 프로토타입 `table([...])` |
| R13 | Market, Collateral, LLTV, Maturity, Borrowed / Supplied, Positions 열을 규칙대로 표시한다 | [기획] 화면 설명 D Collateral, 프로토타입 `vMarkets` 셀, 공통 문서 8장 `mname`, `ddl`, `fmt` |
| R14 | Oracle 열은 피드 종류와 Paused · Delayed 배지를 보인다 | [기획] 화면 설명 D Oracle, 공통 문서 8장 오라클 판정 |
| R15 | Active 마켓 중 오라클 이상(Paused 또는 세는 Delayed)이 있는 행을 경고 강조한다 | [기획] 범위 "행 강조", 프로토타입 `hl-warn` 조건 |
| R16 | New Borrow Blocked · Exposed 열은 Active 마켓에서 현재 값을 비활성 스위치로 보이고, 그 밖의 상태에서는 "—"를 보인다. 이 스펙에서는 값을 바꾸지 않는다. 같은 마켓을 대상으로 한 검토 중 요청이 있으면 New Borrow Blocked 칸에 잠금 표시("Pending")를 보인다 | [기획] 범위 "현재 값만 표시", 1단계 화면 `[]`, 프로토타입 `st==="Active"?…:"—"`, `pendingFor`, [답변 Q2], [답변 Q12] |
| R17 | Pending이 아닌 행을 누르거나 Market 칸 이름 링크를 열면 그 마켓의 Market Detail(MKT-007) 주소로 이동한다. 링크 클릭은 이동을 한 번만 일으키고, 수정 키 · 가운데 버튼 클릭은 브라우저 기본 동작에 맡긴다. Pending 행의 이름은 링크가 아니다 | [기획] 범위 "행을 누르면 Market Detail(MKT-007)로 이동", 프로토타입 `onclick`, [답변 Q5], [답변 Q7], [답변 Q14] |

## 4. 수용 기준 (AC)

기준 시각 `today`는 `SAMPLE.today`다. D-day, 만기 경과 판정이 이 값을 쓴다(공통 문서 7장, 8장 `dday`).

이용률 계산은 부동소수로 하지 않는다. 백만 USDC 단위 값 `borrowed`, `supplied`를 USDC 최소 단위(소수 6자리) 정수로 바꿔(백만 USDC × 10^12) 정확한 값으로 계산하고, 반올림은 표시할 때 한 번만 한다([답변 Q10]). 소수 자릿수가 이 단위를 넘는 값은 입력 계약(5.1) 밖의 형식 이탈이다. 금액 표시는 `web/lib/format.ts`의 `fmt`(`toLocaleString`)를 그대로 쓰고, 정확한 십진 값 기준 반올림은 이용률에만 적용한다([답변 Q15]). 정수로 바꿀 때는 숫자의 가장 짧은 십진 표기(`String(n)`, 지수 표기 포함)를 정확한 십진 값으로 읽고, 두 값을 같은 소수 자릿수의 정수로 맞춰 계산한다. 2^53을 넘는 값도 그 표기를 그대로 정수로 바꾼다. 무한대나 NaN이면 계산이 오류를 던진다([답변 Q23]).

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | Admin Portal 역할로 Markets 메뉴에 들어온다 | 화면을 연다 | H1 "Markets", 주 버튼 "+ Register market", 탭 "Markets"와 "Gates"가 이 순서로 보이고 Markets 탭이 선택 상태다 | [기획] 1단계 화면 MKT-01 |
| AC2 | R2 | Markets 화면 | [+ Register market]을 누른다 | 버튼은 `disabled`가 아니어서 누를 수 있다. 누른 뒤 `location.hash`가 그대로이고, Register market 모달(MKT-003)과 토스트가 생기지 않는다. 모달 연결은 MKT-003이 한다 | [기획] 화면 설명 A, 공통 문서 3장 경계, [답변 Q5], [답변 Q13] |
| AC3 | R3 | Markets 탭 선택 상태 | Gates 탭을 누른다 | Gates 탭이 선택 상태가 되고 Markets 탭의 필터와 목록 표가 보이지 않는다. H1 "Markets", [+ Register market], 탭 줄은 탭과 무관하게 그대로 보인다(이 머리는 이 스펙이 그린다). Gates 탭 내용은 MKT-004가 정하고, MKT-004 구현 전에는 탭 내용 영역에 FND-001의 빈 자리 문구 "Not built yet."이 보인다 | [기획] 프로토타입 `if(tab==="Gates")return head+vGates()`, [답변 Q5], [답변 Q13] |
| AC4 | R3 | Gates 탭 선택 상태 | Markets 탭을 누른다 | Markets 탭이 선택 상태가 되고 필터와 목록 표가 보인다 | [기획] 프로토타입 `mTab` |
| AC5 | R4 | 표시 상태가 Unregistered인 마켓이 있다 | 목록을 본다 | 그 마켓의 행이 없다 | [기획] 프로토타입 `filter(m=>mStatus(m)!=="Unregistered")` |
| AC6 | R4 | 필터가 모두 초기값 | 목록을 본다 | 표시 상태가 Unregistered가 아닌 마켓마다 한 행이 `markets` 배열 순서대로 보인다. 정렬하지 않고, 페이지를 나누지 않고 한 표에 모두 보인다 | [기획] 프로토타입 `S.markets.filter(...)`, 1단계 화면(페이지 나눔 요소 없음) |
| AC7 | R5 | 저장 상태 `status`가 Unregistered이고, `type`이 `mkt_register`, `payload.id`가 그 마켓 `id`, `status`가 In Review인 요청이 1건 이상 있다 | 목록을 본다 | 표시 상태는 Pending이고 행이 보인다 | [기획] 공통 문서 8장 `mStatus` |
| AC8 | R5 | 저장 상태가 Active이고 `dday(mat) < 0` | 목록을 본다 | 표시 상태는 Matured다 | [기획] 공통 문서 8장 `mStatus` |
| AC9 | R5 | AC7, AC8에 해당하지 않는다 | 목록을 본다 | 표시 상태는 저장된 `status` 값이다 | [기획] 공통 문서 8장 `mStatus` |
| AC10 | R5 | 행이 보인다 | Status 열을 본다 | 배지 글자는 표시 상태이고, 색조는 Active면 ok, Pending이면 warn, 그 밖이면 neu다 | [기획] 프로토타입 `B(st,st==="Active"?"ok":st==="Pending"?"warn":"neu")` |
| AC11 | R6 | Market ID 입력값이 빈 문자열이면 이 필터는 거르지 않는다. 입력값이 있으면 | 입력한다 | 대소문자를 구분하지 않고 입력값이 `addr`에 부분 문자열로 들어 있는 행만 남는다. 내부 `id`는 찾지 않는다(`id`에만 들어 있는 문자열은 맞지 않는다). 앞뒤 공백은 잘라내지 않는다. `addr`의 줄인 표기(…)는 문자열 그대로 비교하므로 전체 주소를 붙여 넣으면 맞지 않는다 | [기획] 프로토타입 `toLowerCase().includes(f.q.toLowerCase())`, 라벨 "Market ID", placeholder "0x…", 공통 문서 7장 `addr`, [답변 Q3] |
| AC12 | R6 | Market ID 입력 칸 | 글자를 입력하거나 지운다 | 별도 버튼 없이 입력할 때마다 결과 영역(카드 제목과 표)만 다시 그려 목록과 건수가 바로 바뀐다. 입력 칸 요소는 다시 그리지 않으므로(입력 전과 같은 요소) 포커스와 커서 위치가 그대로다. 입력 칸은 placeholder "0x…"를 보인다. 글자 조합(IME) 중 동작은 AC46을 따른다 | [기획] 1단계 화면 `INPUT placeholder="0x…"`, 프로토타입 `oninput=…rerenderKeep(this)`, [답변 Q9] |
| AC13 | R7 | Collateral 선택 상자 | 선택지를 연다 | 첫 선택지는 All이고, 그 뒤는 `markets` 전체(Unregistered 포함)의 `col` 값을 처음 나온 순서대로 중복 없이 나열한다 | [기획] 프로토타입 `["All",...new Set(S.markets.map(m=>m.col))]` |
| AC14 | R7 | Collateral에서 All이 아닌 값을 고른다 | 선택한다 | `col`이 그 값과 같은 행만 남는다 | [기획] 프로토타입 `m.col===f.col` |
| AC15 | R8 | Status 선택 상자 | 값을 고른다 | 선택지는 All, Pending, Active, Matured 순서다. All이 아니면 표시 상태(AC7~AC9)가 그 값과 같은 행만 남는다 | [기획] 1단계 화면 `SELECT#ms`, 프로토타입 `mStatus(m)===f.st` |
| AC16 | R9 | Exposed 선택 상자 | 값을 고른다 | 선택지는 All, On, Off 순서다. On이면 `exposed`가 true인 행만, Off이면 false인 행만 남는다. 표시 상태와 무관하게 저장 값으로 거르므로 칸이 "—"인 Matured · Pending 행도 결과에 들어간다 | [기획] 1단계 화면 `SELECT#me`, 프로토타입 `(f.ex==="On")===m.exposed`, [답변 Q4] |
| AC17 | R9 | New Borrow Blocked 선택 상자 | 값을 고른다 | 선택지는 All, On, Off 순서다. On이면 `blocked`가 true인 행만, Off이면 false인 행만 남는다. 표시 상태와 무관하게 저장 값으로 거르므로 칸이 "—"인 Matured · Pending 행도 결과에 들어간다 | [기획] 1단계 화면 `SELECT#mb`, 프로토타입 `(f.bl==="On")===m.blocked`, [답변 Q4] |
| AC18 | R10 | 필터 둘 이상을 초기값이 아닌 값으로 둔다 | 목록을 본다 | 모든 필터 조건을 동시에 만족하는 행만 남는다 | [기획] 프로토타입 `&&` 결합 |
| AC19 | R10 | 필터 적용 결과 N행 | 목록 카드를 본다 | 카드 제목이 "Markets · N"이다. N이 0이어도 같은 형식이다 | [기획] 1단계 화면 `H2: Markets · 6`, 프로토타입 `Markets · ${list.length}` |
| AC20 | R10 | 세션에서 처음 Markets 탭을 연다 | 필터를 본다 | Market ID는 빈 값, 선택 상자 4개는 All이다 | [기획] 1단계 화면 `*All`, 프로토타입 `{q:"",col:"All",…}` |
| AC21 | R11 | 필터를 초기값이 아닌 값으로 바꾼다 | Gates 탭을 눌렀다가 Markets 탭을 누른다 | 필터 값과 걸러진 목록이 떠나기 전과 같다. 메뉴 이동, 다른 화면, 새로 고침 뒤는 AC42를 따른다 | [기획] 프로토타입 `UI.f.m\|\|(UI.f.m=…)`, [답변 Q8], [코드] specs/FND-001/spec.md AC115 |
| AC22 | R12 | 목록 표 | 머리 행을 본다 | 열이 Market, Collateral, LLTV, Oracle, Maturity, Borrowed / Supplied, Positions, New Borrow Blocked, Exposed, Status 순서로 10개다 | [기획] 1단계 화면 표 머리 |
| AC23 | R13 | 행 | Market 칸을 본다 | 첫 줄은 굵게 "`col` · `mat`", 둘째 줄은 `addr`를 고정폭 · 흐린 글자로 보인다 | [기획] 프로토타입 `mname(m)`, `muted mono` |
| AC24 | R13 | 행 | Collateral 칸을 본다 | `collat`에서 `a`가 `col`인 항목이 있으면 "`col` · `type`"이고 `issuer`가 비어 있지 않으면 뒤에 " (`issuer`)"를 붙인다. 항목이 없으면 "`col` · —"다 | [기획] 화면 설명 D Collateral, 프로토타입 Collateral 셀 |
| AC25 | R13 | 행 | LLTV 칸을 본다 | "`lltv`%"다(저장 값을 그대로, 소수 자릿수를 바꾸지 않는다) | [기획] 프로토타입 `${m.lltv}%` |
| AC26 | R13 | 행 | Maturity 칸을 본다 | "`mat` · `ddl(mat)`"이다. `ddl`은 `dday`가 0 이상이면 "D-n", 음수면 "D+n"(n은 절댓값)이다 | [기획] 공통 문서 8장 `dday`, `ddl` |
| AC27 | R13 | 행 | Borrowed / Supplied 칸을 본다 | `supplied`가 0이 아니면 "`fmt(borrowed)`M / `fmt(supplied)`M · `u`%"다. `fmt`는 천 단위 쉼표와 소수 2자리이고 `web/lib/format.ts`의 `fmt`(`toLocaleString`) 결과를 그대로 쓴다(정확한 십진 값 기준으로 반올림을 고치지 않는다). `u`는 `borrowed ÷ supplied × 100`의 정확한 몫(4장 머리말의 USDC 최소 단위 정수로 구한 값, 부동소수 계산값이 아님)을 소수 0자리에서 한 번 반올림(버리는 부분이 정확히 0.5면 올림)한 값이다. 그래서 정확한 값이 x.5이면 부동소수 계산값이 x.4999…여도 올린다. `supplied`가 0이면 "—"다 | [기획] 프로토타입 Borrowed / Supplied 셀, 공통 문서 8장 `fmt`, [답변 Q10], [답변 Q15] |
| AC28 | R13 | 행 | Positions 칸을 본다 | `positions` 중 `mkt`가 그 마켓 `id`이고 `status`가 Active인 건수다 | [기획] 프로토타입 `S.positions.filter(p=>p.mkt===m.id&&p.status==="Active")` |
| AC29 | R14 | 행 | Oracle 칸을 본다 | 담보의 `collat.oracle`(피드 종류)을 보인다. `collat`에 담보 항목이 없으면 "—"다 | [기획] 화면 설명 D "피드 종류만 표시", 프로토타입 `c?c.oracle:"—"` |
| AC30 | R14 | `oraclePaused[col]`이 true | Oracle 칸을 본다 | 피드 종류 뒤에 "Paused" 배지(색조 bad)가 붙는다. Delayed 배지는 붙지 않는다 | [기획] 화면 설명 D Paused, 공통 문서 8장 "Paused가 Delayed보다 우선" |
| AC31 | R14 | Paused가 아니고, `oracleDelay[col]`이 true이고, "담보 `feed`가 24/5이면서 `equityOpen`이 false"가 아니다 | Oracle 칸을 본다 | 피드 종류 뒤에 "Delayed" 배지(색조 warn)가 붙는다 | [기획] 화면 설명 D Delayed "주식 장외는 세지 않음", 공통 문서 8장 `delayCounted`, [답변 Q6] |
| AC32 | R14 | AC30, AC31에 해당하지 않는다 | Oracle 칸을 본다 | 배지가 없다. 배지 판정은 표시 상태와 무관하다(Matured 행에도 붙는다) | [기획] 프로토타입 Oracle 셀(상태 조건 없음) |
| AC33 | R15 | 행 | 행을 본다 | 표시 상태가 Active이고 AC30 또는 AC31에 해당하면 행이 경고 강조로 표시된다. 그 밖의 행(Matured, Pending 포함)은 강조하지 않는다. 경고 강조는 FND-001 공통 토큰 `--warn-bg`(라이트 · 다크 두 테마에 정의됨)를 강조 행의 모든 칸 배경으로 쓴다 | [기획] 프로토타입 `oracleIssue(m.col)&&st==="Active"?"hl-warn":""`, [답변 Q11], [코드] web/styles.css `--warn-bg`, `tr.hl-warn td` |
| AC34 | R16 | 표시 상태가 Active인 행 | New Borrow Blocked 칸과 Exposed 칸을 본다 | 각 칸에 `role="switch"`인 스위치가 하나 있다. `aria-checked`는 값(New Borrow Blocked는 `blocked`, Exposed는 `exposed`)이 true면 "true", false면 "false"이고, 보이는 글자는 true면 "On", false면 "Off"다. 스위치는 `disabled`라 Tab 포커스를 받지 않는다. 오라클 Paused 여부로 New Borrow Blocked 표시를 바꾸지 않고 저장된 `blocked` 값만 보인다 | [기획] 1단계 화면 `[]`, 프로토타입 `sw ${m.blocked?"on":""}`, [코드] CLAUDE.md "색만으로 상태를 구분하지 않고", [답변 Q2], [답변 Q12] |
| AC35 | R16 | 표시 상태가 Active가 아닌 행 | 두 칸을 본다 | 두 칸 모두 "—"다 | [기획] 프로토타입 `:"—"` |
| AC36 | R16 | 행의 New Borrow Blocked 칸 또는 Exposed 칸 | 칸이나 스위치를 누른다 | Market Detail로 이동하지 않고(주소가 바뀌지 않는다), 이 스펙의 구현만으로는 `blocked` · `exposed` 값과 승인 요청 목록이 바뀌지 않는다. 스위치는 `disabled`다. 누를 때의 조작은 MKT-002가 정한다 | [기획] 범위 "토글 조작(MKT-002)" 제외, 프로토타입 `onclick="event.stopPropagation()"`, [답변 Q2], [답변 Q7] |
| AC37 | R17 | 표시 상태가 Pending이 아닌 행 | New Borrow Blocked · Exposed 칸 밖의 행 영역을 마우스로 누른다 | 주소의 해시가 그 마켓의 Market Detail 주소 `#/market/` + encodeURIComponent(`id`)(FND-001 AC52 형식)로 바뀐다. 이 스펙의 판정은 이 주소 이동까지이고, 이동한 뒤 화면은 MKT-007이 정한다(구현 전에는 FND-001의 빈 자리 "Not built yet."). 키보드로 여는 방법은 AC41을 따른다 | [기획] 프로토타입 `go('market',{id:'${m.id}'})`, 공통 문서 3장 표 MKT-007, [답변 Q5], [코드] specs/FND-001/spec.md AC52 |
| AC38 | R17 | 표시 상태가 Pending인 행 | 행을 누른다 | 화면이 바뀌지 않는다 | [기획] 프로토타입 `onclick="${st==="Pending"?"":…}"` |
| AC39 | R15 | 경고 강조 행과 강조 없는 행이 함께 있다 | DOM을 본다 | 강조 행의 `tr`에는 class `hl-warn`이 있고, 강조 없는 행의 `tr`에는 없다 | [답변 Q27] |
| AC40 | R16 | `requests`에 `status`가 In Review이고 `target`이 그 마켓 `id`와 같은 요청이 1건 이상 있는 행(요청 `type`과 표시 상태 무관) | New Borrow Blocked 칸과 Exposed 칸을 본다 | 두 칸의 스위치(있으면)가 `disabled`이고, New Borrow Blocked 칸에만 글자 "Pending"이 한 번 보인다. 요청이 여러 건이어도 한 번이다. 표시 상태가 Active가 아니어서 칸이 "—"이면 "—" 뒤에 "Pending"이 붙는다. Exposed 칸에는 "Pending"이 없고, 요청 번호는 어느 칸에도 보이지 않는다. 그런 요청이 없는 행의 칸에는 "Pending"이 없다 | [기획] 프로토타입 `pd=pendingFor(m.id)`, `${pd?'<span class="pend">Pending</span>':""}`, 공통 문서 `pendingFor`, [답변 Q2] |
| AC41 | R17 | 표시 상태가 Pending이 아닌 행 | Tab으로 Market 칸 이름(첫 줄 "`col` · `mat`")의 링크에 포커스를 옮기고 Enter를 누른다 | AC37과 같은 주소로 이동한다. 링크(`<a>`)의 대상은 AC37의 주소다. 행(`tr`) 자체는 Tab 포커스를 받지 않는다(행 클릭은 마우스용 보조). Pending 행은 AC47, 링크를 마우스로 누를 때는 AC48, AC49를 따른다 | [코드] specs/_baseline.md B13, [답변 Q7], [답변 Q14] |
| AC42 | R11 | Markets 탭에서 필터를 초기값이 아닌 값으로 바꿨다 | (1) 다른 메뉴를 누른 뒤 Markets 메뉴를 누른다 (2) 같은 Markets 메뉴를 다시 누른다 (3) 행을 눌러 Market Detail 주소로 간 뒤 브라우저 뒤로 가기를 한다 (4) 새로 고침한다 | 네 경우 모두 필터가 AC20의 초기값(Market ID 빈 값, 선택 상자 4개 All)이고 목록은 AC6과 같다 | [답변 Q8], [코드] specs/FND-001/spec.md R21, AC74, AC114, AC115 |
| AC43 | R1, R3, R11 | Gates 탭을 열었다 | (1) 다른 메뉴를 누른 뒤 Markets 메뉴를 누른다 (2) 이어서 브라우저 뒤로 가기로 Gates 탭을 연 이력 항목까지 돌아간다 | (1)에서는 주소가 `#/markets`이고 Markets 탭이 열린다. (2)에서는 주소 `#/markets?tab=Gates`의 Gates 탭이 열린다 | [답변 Q8], [코드] specs/FND-001/spec.md AC113 |
| AC44 | R3 | Markets 화면 | (1) 탭을 눌러 바꾼다 (2) 없는 탭 값(대소문자만 다른 `gates` 포함)이 든 주소 `#/markets?tab=…`를 연다 | (1) 주소의 탭 값이 누른 탭이 되고 `history.length`가 바뀌지 않는다(이력을 바꿔 쓴다). (2) Markets 탭이 열리고 주소의 탭 값이 Markets로 바뀌며 `history.length`가 바뀌지 않는다 | [답변 Q8], [코드] specs/FND-001/spec.md AC63, AC91 |
| AC45 | R7, R8, R9 | Collateral, Status, Exposed, New Borrow Blocked 선택 상자 중 하나에 포커스가 있다 | 키보드로 값을 바꾼다 | 결과 영역(카드 제목과 표)만 다시 그려지고, 바꾼 선택 상자 요소는 바뀌지 않으며(바꾸기 전과 같은 요소) 포커스가 그 선택 상자에 남는다 | [답변 Q9] |
| AC46 | R6 | Market ID 입력 칸 | 글자 조합 입력(IME)으로 글자를 조합하는 중이다 | 조합 중에는 다시 거르지 않고, `compositionend` 뒤에 입력 칸의 값으로 AC11대로 거른다 | [답변 Q9] |
| AC47 | R17 | 표시 상태가 Pending인 행 | Market 칸을 보고 Tab으로 포커스를 옮긴다 | Market 칸 이름(첫 줄 "`col` · `mat`")은 링크(`<a>`)가 아닌 글자이고 Tab 포커스를 받지 않는다 | [답변 Q14] |
| AC48 | R17 | 표시 상태가 Pending이 아닌 행. 앞으로 가기 이력이 없는 상태다(뒤로 가기 뒤 앞으로 가기 이력이 있을 때는 6장) | Market 칸 이름 링크를 수정 키 없이 마우스 주 버튼으로 누른다 | 주소의 해시가 AC37의 주소로 바뀌고, 이동은 한 번만 일어난다(행 클릭으로 다시 이동하지 않는다). `history.length`는 누르기 전보다 1만큼 늘어난다 | [답변 Q14], [답변 Q25] |
| AC49 | R17 | 표시 상태가 Pending이 아닌 행 | Market 칸 이름 링크를 Ctrl, Cmd, Shift 중 하나와 함께 누르거나 가운데 버튼으로 누른다 | 현재 탭의 `location.hash`와 `history.length`가 바뀌지 않는다(행 클릭 이동도 일어나지 않는다). 새 탭 열기 등은 브라우저 기본 동작에 맡긴다 | [답변 Q14] |
| AC50 | R16 | 표시 상태가 Active인 행 | 두 스위치의 속성을 본다 | New Borrow Blocked 스위치는 id `mblk-` + 마켓 `id`, 접근 이름(`aria-label`) "New Borrow Blocked · " + 마켓 `id`이고, Exposed 스위치는 id `mexp-` + 마켓 `id`, 접근 이름 "Exposed · " + 마켓 `id`다 | [답변 Q16] |
| AC51 | R17 | 표시 상태가 Pending인 행과 아닌 행 | 마우스를 행 위에 올린다 | Pending이 아닌 행은 마우스 포인터가 손가락 모양(`cursor: pointer`)이고 행의 칸 배경이 토큰 `--head`로 바뀐다. Pending 행은 포인터 모양이 바뀌지 않고 hover 배경도 없다 | [답변 Q17] |
| AC52 | R16 | AC40의 잠금 표시가 붙는 행 | New Borrow Blocked 칸의 글자를 본다 | 칸 내용("—" 또는 스위치 글자 "On" · "Off") 뒤에 공백 하나를 두고 "Pending"이 붙어 보이는 글자가 "— Pending", "Off Pending", "On Pending" 중 하나다. "Pending" 글자는 class `pend`로 warn 색, 11px 굵은 글자, 왼쪽 여백 6px이다 | [답변 Q18], [코드] web/styles.css `.pend` |
| AC53 | R7, R8, R9, R11 | (1) 페이지 메모리의 Collateral · Status · Exposed · New Borrow Blocked 필터 값이 그 선택 상자의 선택지에 없다(데이터가 바뀌어 고른 담보가 사라진 경우 등) (2) 페이지 메모리의 필터 상태가 없거나 객체가 아니다 (3) 필터 상태의 어떤 칸이 문자열이 아니다 | Markets 탭을 연다 | (1) 화면은 그 선택 상자 값을 All로 보고 거른다 (2) 필터는 AC20의 초기값이다 (3) 그 칸만 AC20의 초기값으로 읽는다 | [답변 Q19] |
| AC54 | R15, R17 | 목록 표 | 각 행 `tr`의 class를 본다 | 표시 상태가 Pending이 아닌 행은 class `click`을 가지고, 경고 강조 행(AC33)은 여기에 `hl-warn`을 더한다(`click hl-warn`). Pending 행의 `tr`에는 class 속성이 없다 | [답변 Q20] |
| AC55 | R12, R13 | 화면 폭 1280px, 기본 입력 | 목록 표를 본다 | 표가 `.table-wrap` 안에 가로 스크롤 없이 들어간다. 표 칸 글자는 12px, 칸 여백은 위아래 8px · 좌우 6px이고, 머리 칸은 줄바꿈할 수 있다. Collateral · Oracle · Borrowed / Supplied 칸은 줄바꿈할 수 있고 최소 폭이 90px이다. Oracle 배지 자체는 줄바꿈하지 않는다. Market 칸 이름 링크는 칸의 글자색을 그대로 쓰고 밑줄이 있다 | [답변 Q21], [코드] web/styles.css `.mkt-card` |
| AC56 | R17 | 표시 상태가 Pending이 아닌 행 | (1) Market 칸 이름 링크를 Alt와 함께 누른다 (2) 링크를 수정 키 둘 이상과 함께 누른다 (3) macOS에서 링크를 Ctrl과 함께 누른다 (4) 링크에서 Ctrl + Enter 또는 Shift + Enter를 누른다 (5) 링크 밖 행 영역(New Borrow Blocked · Exposed 칸 제외)을 수정 키와 함께 누른다 (6) 행 영역을 가운데 버튼으로 누른다 | (1)~(4) 앱은 행 이동을 일으키지 않고 브라우저 링크 처리(기본 동작)에 맡긴다. (5) 수정 키와 무관하게 AC37처럼 현재 탭의 해시가 그 마켓의 Market Detail 주소로 바뀐다. (6) 현재 탭의 `location.hash`가 바뀌지 않는다 | [답변 Q22] |
| AC57 | R13 | `borrowed` · `supplied`가 지수 표기로 나타나는 수(예: 1e-7)이거나 2^53을 넘는 수이고 `supplied`가 0이 아니다 | Borrowed / Supplied 칸을 본다 | 이용률 `u`는 두 값의 가장 짧은 십진 표기(`String(n)`)를 정확한 십진 값으로 읽어 AC27 규칙으로 구한 값이다 | [답변 Q23] |

### 4.1 예시

기본 입력은 `web/data/sample.js`의 `SAMPLE` 그대로다(`today` 2026-11-17T08:00:00Z, `equityOpen` false, 요청은 REQ-L-0012 settings 1건). "변경:"은 그 행에서만 바꾼 값이다.

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | 기본 입력, 필터 초기값 | 행 6개가 MKT-1031, MKT-T1231, MKT-1120, MKT-1209, MKT-0309A, MKT-0309B 순서. MKT-0909, MKT-0612는 없음. 카드 제목 "Markets · 6" | AC5, AC6, AC19 |
| EX2 | 기본 입력, MKT-1031 행 | Market "ACRED · 2026-10-31" 아래 "0x2b7a…41c9". Collateral "ACRED · DAP-issued". LLTV "55%". Oracle "Chainlink NAV", 배지 없음. Maturity "2026-10-31 · D+17". Borrowed / Supplied "0.00M / 0.50M · 0%". Positions "0". New Borrow Blocked "—". Exposed "—". Status 배지 "Matured"(neu). 강조 없음 | AC8, AC10, AC23~AC28, AC35 |
| EX3 | 기본 입력, MKT-T1231 행 | Market "tAAPL · 2026-12-31" 아래 "0x6e1f…d2a8". Collateral "tAAPL · DAP-issued". LLTV "55%". Oracle "Chainlink Price Feed" + "Paused"(bad). Maturity "2026-12-31 · D-44". Borrowed / Supplied "0.88M / 1.30M · 68%". Positions "1". New Borrow Blocked 스위치 "Off"(`aria-checked` "false", `disabled`, Paused여도 저장 값 그대로). Exposed 스위치 "On"(`aria-checked` "true"). "Pending" 없음. Status "Active"(ok). 경고 강조 있음(행 배경 `--warn-bg`) | AC24, AC27, AC30, AC33, AC34, AC40 |
| EX4 | 기본 입력, MKT-1120 행 | Oracle "Chainlink NAV", 배지 없음. Maturity "2026-11-20 · D-3". Borrowed / Supplied "0.41M / 0.60M · 68%". Positions "2"(POS-0070 Repaid는 세지 않음). 스위치 New Borrow Blocked "Off", Exposed "On". Status "Active". 강조 없음 | AC26, AC27, AC28, AC32, AC34 |
| EX5 | 기본 입력, MKT-1209 행 | Maturity "2026-12-09 · D-22". Borrowed / Supplied "1.82M / 2.40M · 76%". Positions "2". Status "Active" | AC26, AC27, AC28 |
| EX6 | 기본 입력, MKT-0309A 행 | Market "ACRED · 2027-03-09" 아래 "0x5c6d…aa01". Maturity "2027-03-09 · D-112". Borrowed / Supplied "0.95M / 1.60M · 59%". Positions "1". Status "Active" | AC26, AC27, AC28 |
| EX7 | 기본 입력, MKT-0309B 행 | Collateral "BUIDL · External (Securitize)". LLTV "50%". Oracle "Chainlink NAV" + "Delayed"(warn). Maturity "2027-03-09 · D-112". Borrowed / Supplied "3.10M / 4.00M · 78%"(77.5를 올림). Positions "1". New Borrow Blocked 스위치 "On"(`aria-checked` "true"). Exposed 스위치 "On". Status "Active". 경고 강조 있음 | AC24, AC27, AC31, AC33, AC34 |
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
| EX20 | 변경: `requests`에 `{type:"mkt_register", target:"MKT-0909", payload:{id:"MKT-0909"}, status:"In Review"}` 추가(MKT-003 프로토타입 `newReq('mkt_register', m.id, …)`처럼 `target`이 마켓 `id`) | 7행. MKT-0909가 MKT-0309B 다음에 보임. Market "ACRED · 2027-09-09" 아래 "0x9a0b…cc12". Maturity "2027-09-09 · D-296". Borrowed / Supplied "—". Positions "0". New Borrow Blocked 칸 글자 "— Pending". Exposed "—"("Pending" 없음). Status "Pending"(warn). 행을 눌러도 화면이 바뀌지 않음. Market 칸 "ACRED · 2027-09-09"는 링크가 아닌 글자. 행 `tr`에 class 속성 없음, 포인터 모양 · hover 배경 없음 | AC7, AC10, AC27, AC35, AC38, AC40, AC47, AC51, AC52, AC54 |
| EX21 | 변경: EX20의 요청 `status`를 Rejected로 | MKT-0909 행 없음, 6행 | AC5, AC7 |
| EX22 | 변경: `oraclePaused.tAAPL` false (`oracleDelay.tAAPL` true, `equityOpen` false 그대로) | MKT-T1231 Oracle 배지 없음, 강조 없음. 여기에 `equityOpen` true로 바꾸면 "Delayed"(warn) 배지와 강조가 생김 | AC31, AC32, AC33 |
| EX23 | 변경: `oracleDelay.ACRED` true | MKT-1031(Matured) Oracle에 "Delayed" 배지, 강조 없음. MKT-1120, MKT-1209, MKT-0309A는 "Delayed" 배지와 강조 있음 | AC31, AC32, AC33 |
| EX24 | 변경: `today` 2026-11-20T08:00:00Z | MKT-1120 Maturity "2026-11-20 · D-0", Status "Active". `today`를 2026-11-20T13:00:00Z로 바꾸면 `dday` = round(-13/24) = -1이므로 "2026-11-20 · D+1", Status "Matured" | AC8, AC26 |
| EX25 | 변경: `requests`에 `{type:"settings", target:"MKT-1120", status:"In Review"}` 2건 추가 | MKT-1120 Status "Active" 그대로(`mkt_register`가 아님). New Borrow Blocked 스위치 "Off"(`disabled`) 뒤에 "Pending" 한 번(칸 글자 "Off Pending"). Exposed 스위치 "On"(`disabled`), "Pending" 없음. 요청 번호는 보이지 않음. 다른 행에는 "Pending" 없음. 스위치 id `mblk-MKT-1120`(접근 이름 "New Borrow Blocked · MKT-1120"), `mexp-MKT-1120`(접근 이름 "Exposed · MKT-1120") | AC34, AC40, AC50, AC52 |
| EX28 | 변경: MKT-1120의 `borrowed` 1e-7, `supplied` 2e-7 | Borrowed / Supplied "0.00M / 0.00M · 50%"(`String` 표기 "1e-7", "2e-7"을 정확한 값 0.0000001, 0.0000002로 읽은 몫 50) | AC27, AC57 |
| EX26 | 기본 입력, Market ID = "MKT-1120" / "MKT" | 둘 다 0행, "Markets · 0"(`id`는 찾지 않음) | AC11, AC19 |
| EX27 | 변경: MKT-1120의 `borrowed` 0.09, `supplied` 0.4 | Borrowed / Supplied "0.09M / 0.40M · 23%"(정확한 몫 22.5를 올림. 부동소수 계산값 22.4999…로는 "22%") | AC27 |

## 5. 인터페이스·데이터 변경

- API, DB 스키마, 이벤트, 컨트랙트 함수: 없음. 데이터는 `web/data/sample.js`에서 읽는다(공통 문서 7장, 실제 체인 조회와 백엔드 연동은 범위 밖).
- 데이터 필드 추가: 없음. 읽는 필드는 다음과 같다.
  - `today`, `oracleDelay`, `oraclePaused`, `equityOpen`
  - `markets`: `id`, `addr`, `col`, `mat`, `lltv`, `status`, `exposed`, `blocked`, `borrowed`, `supplied`
  - `collat`: `a`, `type`, `issuer`, `oracle`, `feed`
  - `positions`: `mkt`, `status`
  - `requests`: `type`, `payload.id`, `status`, `target`(`target`은 잠금 표시 AC40에 쓴다, [답변 Q2])
- 화면 연결: Markets 화면(화면 이름 `markets`, 탭 Markets 기본, Gates 탭 주소 `#/markets?tab=Gates`), Market Detail 이동(화면 이름 `market`, 주소 `#/market/` + encodeURIComponent(마켓 `id`)). 화면 주소 형식은 FND-001이 정한다(FND-001 AC52).

### 5.1 입력 계약

- 보장하는 곳: 앞단이 보장한다([답변 Q1]). 형식 검증은 `web/data/` 모듈 경계(나중에 백엔드 응답 스키마 검증)에서 하고, 이 화면은 5장 형식이 맞는 입력만 받는다. 필드 누락이나 다른 타입 같은 형식 이탈 입력에 대한 동작은 이 스펙의 범위 밖이다. `borrowed`, `supplied`의 소수 자릿수가 USDC 최소 단위(백만 USDC 기준 소수 12자리)를 넘는 값도 형식 이탈로 보고 이 화면은 따로 다루지 않는다([답변 Q15]). `borrowed`, `supplied`가 음수이거나 -0인 값도 형식 이탈로 보고 이 화면은 따로 다루지 않는다([답변 Q24]).
- 형식 안에서 들어올 수 있는 값과 처리(이 화면이 다룬다, 프로토타입 근거)
  - 마켓의 `col`이 `collat`에 없다: Collateral "`col` · —", Oracle "—"(AC24, AC29)
  - `supplied`가 0이다(등록 신청 중 마켓): Borrowed / Supplied "—"(AC27)
  - `oracleDelay`나 `oraclePaused`에 담보 키가 없다: 지연 · 정지가 아닌 것으로 본다(공통 문서 8장 `delayCounted`, `pausedNow`)
  - `markets`가 빈 배열이다: 행 0개, "Markets · 0", Collateral 선택지는 All만
  - `requests`나 `positions`가 빈 배열이다: Pending 없음, Positions 0

### 5.2 화면 요소 id

| 요소 | id | 근거 |
|---|---|---|
| Market ID 입력 칸 | `mq` | [답변 Q27] |
| Collateral 선택 상자 | `mc` | [기획] 1단계 화면 `SELECT#mc` |
| Status 선택 상자 | `ms` | [기획] 1단계 화면 `SELECT#ms` |
| Exposed 선택 상자 | `me` | [기획] 1단계 화면 `SELECT#me` |
| New Borrow Blocked 선택 상자 | `mb` | [기획] 1단계 화면 `SELECT#mb` |
| [+ Register market] 버튼 | `mkt-register` | [답변 Q16] |
| New Borrow Blocked 스위치(Active 행) | `mblk-` + 마켓 `id` | [답변 Q16] |
| Exposed 스위치(Active 행) | `mexp-` + 마켓 `id` | [답변 Q16] |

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
| 토글 칸을 누름 | 이동하지 않고 값이 바뀌지 않는다. 스위치는 `disabled`라 Tab 포커스를 받지 않는다(AC34, AC36) [기획] 프로토타입 `event.stopPropagation()`, [답변 Q2] |
| 같은 마켓을 대상으로 한 In Review 요청이 여러 건 | New Borrow Blocked 칸에 "Pending"을 한 번만 보인다(AC40) [답변 Q2] |
| 오라클 Paused 마켓 | New Borrow Blocked 칸은 저장된 `blocked` 값만 보이고 Paused 여부로 바꾸지 않는다(AC34) [답변 Q12] |
| 대상 스펙(MKT-003, MKT-004, MKT-007)이 아직 구현되지 않음 | 행 이동(AC37, AC41)은 주소 이동까지만 판정하고, 대상이 없으면 FND-001의 "Not built yet." 자리가 보인다. [+ Register market]을 누르면 주소 · 모달 · 토스트 변화가 없다(AC2). Gates 탭 내용 자리에는 "Not built yet."이 보인다(AC3) [답변 Q5], [답변 Q13] |
| 필터를 바꾼 뒤 메뉴 이동, 다른 화면에 갔다 뒤로 가기, 새로 고침 | 필터가 초기값으로 돌아간다. Markets · Gates 탭 사이 이동에서만 유지된다(AC21, AC42) [답변 Q8] |
| 주소의 탭 값이 없는 탭(대소문자만 다른 값 포함) | Markets 탭을 열고 주소를 고친다. 이력 항목을 더하지 않는다(AC44) [답변 Q8] |
| Market ID 입력 칸에 IME 조합 입력 | 조합 중에는 거르지 않고 `compositionend` 뒤에 거른다(AC46) [답변 Q9] |
| 선택 상자 값을 바꾼 뒤 | 결과 영역만 다시 그려 포커스가 그 선택 상자에 남는다(AC45) [답변 Q9] |
| 이용률의 정확한 값이 x.5(부동소수 계산값은 x.4999…) | 정확한 값 기준으로 올린다(AC27, EX27) [답변 Q10] |
| Pending 행의 Market 칸 | 이름은 링크가 아닌 글자이고 포커스를 받지 않는다(AC47) [답변 Q14] |
| Market 칸 이름 링크를 누름(행 클릭과 겹침) | 이동은 한 번, 이력 항목도 하나만 더해진다(AC48) [답변 Q14] |
| Market 칸 이름 링크를 수정 키(Ctrl, Cmd, Shift)와 함께 또는 가운데 버튼으로 누름 | 현재 탭은 이동하지 않고 브라우저 기본 동작만 따른다(AC49) [답변 Q14] |
| 금액 표시의 반올림 경계(예: 1.005) | `web/lib/format.ts`의 `fmt`(`toLocaleString`) 결과를 그대로 보인다. 정확한 십진 값 기준으로 고치지 않는다(AC27) [답변 Q15] |
| `borrowed`, `supplied`의 소수 자릿수가 USDC 최소 단위(백만 USDC 기준 소수 12자리)를 넘음 | 입력 계약 밖의 형식 이탈이다. 이 화면은 따로 다루지 않는다(5.1) [답변 Q15] |
| `borrowed`, `supplied`가 음수이거나 -0 | 입력 계약 밖의 형식 이탈이다. 이 화면은 따로 다루지 않는다(5.1) [답변 Q24] |
| `borrowed`, `supplied`가 지수 표기 값이거나 2^53을 넘음 | 가장 짧은 십진 표기를 정확한 값으로 읽어 이용률을 구한다(4장 머리말, AC57, EX28) [답변 Q23] |
| `borrowed`, `supplied`가 무한대 또는 NaN | 이용률 계산이 오류를 던진다(4장 머리말) [답변 Q23] |
| 페이지 메모리의 선택 상자 필터 값이 선택지에 없음(데이터가 바뀌어 고른 담보가 사라짐 등) | 화면은 그 값을 All로 보고 거른다. 필터 상태가 없거나 객체가 아니면 AC20 초기값, 문자열이 아닌 칸은 그 칸의 초기값으로 읽는다(AC53). 내보낸 거르기 함수 `filterMarkets`는 값을 바꾸지 않고 그대로 비교해 선택지 밖 값이면 0행이 된다. 앱 경로로는 null이나 문자열이 아닌 값이 들어오지 않는다 [답변 Q19] |
| 링크를 Alt, 수정 키 둘 이상, macOS Ctrl과 함께 누르거나 링크에서 Ctrl · Shift + Enter | 앱은 행 이동을 일으키지 않고 브라우저 기본 동작에 맡긴다(AC56) [답변 Q22] |
| 링크 밖 행 영역을 수정 키와 함께 누름 | 수정 키와 무관하게 현재 탭에서 Market Detail 주소로 이동한다(AC56) [답변 Q22] |
| 행 영역을 가운데 버튼으로 누름 | 이동하지 않는다(AC56) [답변 Q22] |
| 뒤로 가기를 한 뒤(앞으로 가기 이력이 있을 때) Market 칸 이름 링크를 누름 | 링크 클릭은 브라우저 링크 이동 한 번이고 앱이 이력을 따로 다루지 않는다. AC48의 `history.length` 판정은 앞으로 가기 이력이 없는 상태에서만 한다 [답변 Q25] |
| Market 칸 이름 링크에서 Enter를 반복하거나 빠르게 겹쳐 누름 | 앱은 링크 Enter를 따로 막거나 세지 않고 브라우저 링크 이동에 맡긴다 [답변 Q26] |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 입력 계약: 이 화면이 받는 데이터(`SAMPLE`, 나중에는 백엔드 응답)의 형식을 누가 보장하는가? (가) 앞단에서 검증한다 — 레포가 관리하는 `web/data/sample.js`와 이후 백엔드 응답 스키마 검증이 형식을 보장하고, 이 스펙은 5.1에 적은 이탈만 다룬다. (나) 이 기능이 처리한다 — 필드 누락이나 다른 타입도 예외 없이 "—"로 표시하고 계산하지 않는다. 어느 쪽인가? | (가) 앞단이 보장한다. 형식 검증 위치는 web/data/ 모듈 경계(나중에 백엔드 응답 스키마 검증)로 하고, 화면은 형식이 맞는 입력만 받는다. 화면 스펙에서 형식 이탈 처리는 범위 밖이다. (공통 결정 D2, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: 5.1) |
| Q2 | New Borrow Blocked · Exposed 칸: MKT-002 구현 전 이 스펙의 스위치는 어떤 모양인가(비활성 표시인지, 누를 수 있지만 아무 일도 없는지, 키보드 포커스를 받는지)? 또 프로토타입은 대상 `target`이 마켓 `id`인 In Review 요청이 있으면 두 스위치를 비활성화하고 New Borrow Blocked 칸에만 "Pending" 글자를 붙인다(Pending 상태 행에도 "— Pending"이 될 수 있다). 이 잠금 표시를 MKT-001에서 만드는가, MKT-002에서 만드는가? "Pending" 글자는 New Borrow Blocked 칸에만 두는가? 같은 대상의 In Review 요청이 여러 건이면 한 번만 붙는가? 스위치의 on · off는 글자로 보이는가, `aria-checked`나 `aria-pressed` 같은 속성으로 보이는가? — D6에서 정한 부분(MKT-002 구현 전 스위치의 포커스 부분): (가) disabled 속성. 비활성 이유가 있으면 옆에 짧은 글자(예: Pending)를 함께 보여 색만으로 구분하지 않는다. — D18에서 정한 부분(on 및 off 표현 부분): (가)+(나) 토글은 role="switch"와 aria-checked에 보이는 글자 On/Off를 더한다. 보기 선택 버튼·칩은 aria-pressed를 쓴다. 선택된 칩을 다시 눌러도 선택을 유지한다. — D47에서 정한 부분(잠금 표시 소유 및 Pending 글자 부분): 목록 스펙(EARN-001, MKT-001)이 토글 모양과 잠금 표시를 만든다. 토글 스펙 구현 전에는 비활성 스위치에 On/Off 글자를 보인다. 잠기면 disabled에 "Pending" 글자를 칸마다 한 번 보이고, 요청 번호는 보이지 않는다. | 남은 부분: "Pending" 글자는 New Borrow Blocked 칸에만 붙이고 Exposed 칸에는 붙이지 않는다(MKT-002 AC25와 같음). 같은 대상의 In Review 요청이 여러 건이어도 한 번만 붙이고, 표시 상태가 Active가 아니어서 "—"인 칸에도 붙인다. (테스트 판단: Claude) (반영: 0장, 2장, R16, AC34, AC36, AC40, 5장 읽는 필드, 6장 토글 칸 · 요청 여러 건 행, EX3, EX4, EX7, EX20, EX25) |
| Q7 | 키보드로 행 열기: AC37은 행 영역을 누르는 것만 정한다(공통 기준 B13 "모든 조작을 키보드로"). (가) 행에 포커스를 주고 Enter(또는 Space)로 이동 — 행마다 Tab 순서가 늘어난다. (나) Market 칸 이름을 링크(또는 버튼)로 두어 그것으로 이동 — 행 클릭 이동과 함께 둔다. (다) 키보드 이동 없음. 어느 쪽인가? Pending 행(이동 없음, AC38)은 포커스를 받는가? | (나) ID 칸을 링크로 둔다(Tab, Enter). 행 클릭은 마우스용 보조로 두고, 행 안 버튼의 클릭·Enter는 행 이동을 일으키지 않는다. (공통 결정 D21, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: 2장, R17, AC36, AC41. Pending 행 링크와 링크 · 행 클릭 관계는 Q14) |
| Q8 | 상태 유지 범위: R11은 "같은 세션 안에서"만 정한다. (가) 페이지 수명 — 새로 고침하면 필터가 초기값으로 돌아간다(프로토타입 `UI.f.m`). (나) 브라우저 세션 저장소에 둠 — 새로 고침 뒤에도 남는다. (다) 화면 주소에 담음 — 링크를 공유하면 필터가 따라간다. 또 Gates 탭을 보다가 다른 메뉴에 갔다 Markets로 돌아오면 Gates 탭인가 Markets 탭인가? 탭이 주소에 들어간다면 알 수 없는 탭 값일 때 무엇을 보이는가(주소 형식 자체는 FND-001)? — D15에서 정한 부분(필터 및 탭 유지 부분): (나) 메뉴를 누르면 필터·선택을 초기화하고, 주소에 담긴 탭만 복원한다. — D17에서 정한 부분(알 수 없는 탭 값): (가) 없는 탭이면 첫 탭을 열고 주소를 고친다(이력에 남기지 않음). 대소문자는 구분한다. 탭을 바꾸면 주소에 반영하되 브라우저 이력은 바꿔 쓴다(replace). | (가) 페이지 수명(메모리)으로 두어 새로 고침하면 필터가 초기값으로 돌아간다. 다른 메뉴에 갔다가 Markets 메뉴로 돌아오면 Markets 탭이 열리고, 뒤로 가기처럼 주소에 Gates 탭이 담겨 있을 때만 Gates 탭을 연다. (테스트 판단: Claude) (반영: R11, AC21, AC42, AC43, AC44, 5장 화면 연결, 6장 필터 · 탭 값 행) |
| Q9 | Market ID 입력마다 목록을 다시 그릴 때: 가운데 글자를 고치면 커서가 그 자리에 남는가, 끝으로 가는가? 한글 등 글자 조합(IME) 중에도 거르는가, 조합이 끝난 뒤에만 거르는가? | (나) 입력 칸은 다시 그리지 않고 결과 영역만 바꾼다. 조합 중에는 거르지 않고 compositionend 뒤에 거른다. 선택 상자 변경 뒤에는 표만 다시 그려 포커스가 그대로 남는다. (공통 결정 D33, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC12, AC45, AC46, 6장 IME · 선택 상자 행) |
| Q10 | Borrowed / Supplied의 이용률 반올림 경계: 정확한 값이 x.5인데 부동소수 계산값이 x.4999…가 되는 조합이 있다(예: 0.09 / 0.40 → 계산값 22.4999…, 프로토타입 `fmt(…,0)` 결과 "22%", 정확한 값 기준 "23%"). (가) 정확한 값 기준으로 0.5를 올린다. (나) 프로토타입과 같은 부동소수 결과를 반올림한다. 어느 쪽인가? | B22를 API가 없는 화면 계산에도 적용한다. (다) 금액은 USDC 최소 단위(소수 6자리) 정수로 계산하고, 비율 경계는 곱셈으로 바꿔 정수끼리 비교한다(예: debt×100 ≥ value×LLTV). 반올림은 표시할 때 한 번만 한다. (공통 결정 D4, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: 4장 머리말, AC27, 6장 이용률 x.5 행, EX27. 자릿수와 금액 표시 반올림은 Q15) |
| Q11 | 행 경고 강조의 표현: 프로토타입 class `hl-warn`에 해당하는 표현이 레포 스타일에 없다. 배경색(예: warn 배경 토큰)인가, 왼쪽 띠 같은 다른 표현인가? 라이트 · 다크 테마 모두 공통 기준 B14 대비를 지켜야 한다 | (가) FND-001 공통 부품·토큰으로 추가한다. 기존 토큰에 대응시킬 수 있으면 대응시키고, 없으면 새 토큰을 라이트·다크 둘 다 더한다. (공통 결정 D27, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC33, EX3) |
| Q12 | [확인 필요] 피드 Paused 동안 신규 차입 차단 여부(Chainlink 질의 중): 답에 따라 Paused 마켓(예: MKT-T1231)의 New Borrow Blocked 칸 표시가 달라질 수 있다. 결정 전까지 프로토타입대로 저장된 `blocked` 값만 보여도 되는가? — D3에서 정한 부분([확인 필요] 피드 Paused 동안 신규 차입 차단): (가) 결정 전까지 현재 예시 데이터·프로토타입 값과 문구로 1단계를 개발한다. | 그렇다. 결정 전까지 저장된 `blocked` 값만 보이고, Paused 여부로 New Borrow Blocked 표시를 바꾸지 않는다. (테스트 판단: Claude) (반영: R16, AC34, 6장 Paused 행, EX3, 0장 범위에서 뺀 것) |
| Q3 | Market ID 필터 대상: 라벨 "Market ID"와 placeholder "0x…"는 온체인 Market ID(`addr`) 검색으로 읽히는데, 프로토타입은 내부 `id`(예: MKT-1120)와 `addr`를 이어 붙인 문자열에서 찾는다(그래서 "MKT"를 넣으면 모든 행이 남고, `id` 끝과 `addr` 앞을 걸친 문자열도 맞는다). `addr`만 찾는가, `id`와 `addr` 각각에서 찾는가, 프로토타입대로 이어 붙인 문자열에서 찾는가? 또 `addr`는 줄인 표기(…)라 전체 주소를 붙여 넣으면 맞지 않는데, 이것을 허용하는가? | `addr`만 대상으로 대소문자를 무시한 부분 일치로 찾는다(라벨 Market ID, placeholder "0x…", 공통 문서 7장 `addr` = 온체인 Market ID, D1 본문 우선). 예시 데이터의 줄인 표기는 문자열 그대로 비교하므로 전체 주소를 붙여 넣으면 맞지 않는 것을 허용한다. (테스트 판단: Claude) (반영: R6, AC11, EX26, 0장 기획 문서 안에서 서로 다른 곳) |
| Q4 | Exposed · New Borrow Blocked 필터는 프로토타입대로 저장 값으로 거른다. 그래서 토글 칸이 "—"인 Matured · Pending 행도 Exposed On/Off, New Borrow Blocked On/Off 결과에 들어간다(EX14, EX15). 이대로 두는가, 아니면 Active 행만 On/Off 결과에 넣는가? | 프로토타입대로 둔다. Exposed와 New Borrow Blocked 필터는 표시 상태와 관계없이 저장 값으로 거르므로 "—"인 Matured·Pending 행도 결과에 들어간다(EX14, EX15). (테스트 판단: Claude) (반영: AC16, AC17) |
| Q5 | 다른 스펙이 맡는 연결 대상(Register market 모달 MKT-003, Gates 탭 MKT-004, Market Detail MKT-007)이 아직 구현되지 않은 동안 버튼 · 탭 · 행을 누르면 무엇을 보이는가? 현재 `web/app.js`는 만들지 않은 메뉴 화면에 "Not built yet."을 보인다. 같은 방식으로 하는가? | (나)+(다) 대상 화면으로 가는 버튼·행은 주소 이동까지만 하고(대상이 없으면 FND-001의 "Not built yet."), 대상 스펙의 모달은 열지 않는다. 이 스펙의 AC는 이동 요청까지만 판정하고 나머지는 대상 스펙에서 판정한다. (공통 결정 D16, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: 0장 범위에서 뺀 것, 2장, R2, R17, AC2, AC3, AC37, 6장 대상 스펙 미구현 행. 버튼을 누른 뒤 동작과 Gates 탭 내용 자리는 Q13) |
| Q6 | [결정 대기] 주말 · 공휴일 오라클 처리(Chainlink 질의 중): 결정 전까지 Delayed 배지와 행 강조를 프로토타입 규칙(24/5 주식 피드의 장외만 제외)대로 판정해도 되는가? — D3에서 정한 부분(주말 및 공휴일 오라클 처리): (가) 결정 전까지 현재 예시 데이터·프로토타입 값과 문구로 1단계를 개발한다. | 그렇다. 결정 전까지 프로토타입 규칙(24/5 주식 피드의 장외만 세지 않음)으로 Delayed 배지와 행 강조를 판정한다. (테스트 판단: Claude) (반영: AC31, 0장 범위에서 뺀 것) |
| Q13 | (Q5 답 반영 중 생김) 대상 스펙 구현 전 동작: (1) [+ Register market]을 누르면 무엇이 일어나는가? (가) 아무 일도 없다(버튼은 보이고 누를 수 있으며 주소 · 모달 · 토스트 변화 없음) (나) 버튼을 `disabled`로 둔다 (다) 안내 토스트를 보인다(문구 포함) (2) MKT-004 구현 전 Gates 탭을 열면 탭 내용 자리에 무엇을 보이는가(예: FND-001 빈 자리 "Not built yet.", 빈 영역)? 각각 이 스펙에서 판정할 기준도 정해 주세요 | (1) (가) 아무 일도 없다. 버튼은 보이고 누를 수 있지만 모달, 주소 변경, 토스트가 모두 없다. 판정: 누른 뒤 `location.hash`가 그대로이고 모달과 토스트가 생기지 않는다. 모달 연결은 MKT-003이 한다(EARN-001 Q25와 같게). (2) MKT-004 구현 전 Gates 탭 내용 자리에는 FND-001의 빈 자리 문구 "Not built yet."을 보인다. 판정: Gates 탭을 열면 탭 내용 영역에 "Not built yet."이 보이고 마켓 표와 필터는 보이지 않는다. (테스트 판단: Claude) (반영: R2, AC2, AC3, 6장 대상 스펙 미구현 행, 0장) |
| Q14 | (Q7 답 반영 중 생김) Market 칸 이름 링크: (1) 이동하지 않는 Pending 행(AC38)의 이름도 링크로 두는가, 글자로만 두어 포커스를 받지 않게 하는가? (2) 링크를 수정 키 없이 누르면 행 클릭과 겹쳐 두 번 이동하지 않고 이력 항목이 하나만 더해지는가? (3) 링크를 Ctrl · Cmd · Shift와 함께 또는 가운데 버튼으로 누르면 현재 탭을 이동시키지 않고 브라우저 기본 동작(새 탭 등)에 맡기는가? | (1) 이동하지 않는 Pending 행의 이름은 링크가 아닌 글자로 두어 포커스를 받지 않는다. (2) 링크 클릭은 이동을 한 번만 일으킨다(행 클릭으로 다시 이동하지 않아 이력 항목은 하나). (3) 수정 키(Ctrl, Cmd, Shift)와 함께 누르거나 가운데 버튼으로 누르면 브라우저 기본 동작(새 탭 등)만 따르고 현재 탭은 이동하지 않는다(EARN-001 Q29와 같게). (테스트 판단: Claude) (반영: R17, AC41, AC47, AC48, AC49, EX20, 6장 링크 행 3개, 0장) |
| Q15 | (Q10 답 반영 중 생김) 금액 정수 변환의 경계: (1) `borrowed`, `supplied`의 소수 자릿수가 USDC 최소 단위(백만 USDC 기준 소수 12자리)를 넘으면 입력 계약(5.1) 밖의 형식 이탈로 보는가, 이 화면이 다루는가(다룬다면 자르는지, 반올림하는지, 자르지 않고 계산하는지)? (2) 금액 표시 `fmt(borrowed, 2)`, `fmt(supplied, 2)`의 반올림도 정확한 십진 값 기준(절반 올림)으로 하는가, 지금 `web/lib/format.ts`의 `fmt`(`toLocaleString`, 부동소수 값 기준)를 그대로 쓰는가? 결과가 갈리는 예: 1.005 → 정확한 값 기준 "1.01", `toLocaleString`은 "1.00"이 될 수 있다 | (1) 입력 계약(5.1, Q1 답) 밖의 형식 이탈로 본다. 이 화면은 따로 다루지 않는다. (2) 금액 표시는 지금 `web/lib/format.ts`의 `fmt`(`toLocaleString`)를 그대로 쓴다(공통 결정 D14). 정확한 십진 값 기준 반올림은 이용률(Q10)에만 적용한다. (테스트 판단: Claude) (반영: 4장 머리말, AC27, 5.1, 6장 금액 반올림 · 소수 자릿수 행, 0장) |
| Q16 | (개발 · 검증 중 생김) [+ Register market] 버튼과 비활성 스위치의 고정 id, 스위치의 접근 이름(`aria-label`)을 스펙에서 정하는가? 5.2는 필터 입력 칸 id만 정하고, AC34는 `role`, `aria-checked`, 보이는 글자만 정한다. 접근 이름이 비어도 테스트가 잡지 못한다(변이 web/views/markets.ts:68, 96, 97). (현재 구현: 버튼 id `mkt-register`, 스위치 id `mblk-<마켓 id>` · `mexp-<마켓 id>`, `aria-label` "New Borrow Blocked · <마켓 id>", "Exposed · <마켓 id>". EARN-001과 같은 방식) | 현재 구현대로 (테스트 판단: Claude) (반영: 5.2, AC50, EX25, 0장) |
| Q17 | (개발 · 검증 중 생김) 이동하지 않는 Pending 행(AC38)의 마우스 표시: 다른 행처럼 포인터 모양과 행 hover 배경을 두는가, 두지 않는가? (현재 구현: Pending 행에는 둘 다 없다. Pending이 아닌 행은 포인터 모양이고 마우스를 올리면 칸 배경이 `--head`다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC51, EX20, 0장) |
| Q18 | (개발 · 검증 중 생김) "Pending" 잠금 글자(AC40)와 칸 내용 사이의 구분과 모양을 정하는가? (현재 구현: 칸 내용 뒤에 공백 하나를 두고 붙여 보이는 글자가 "— Pending", "Off Pending"이다. 글자는 `.pend`(warn 색, 11px 굵게, 왼쪽 여백 6px)) | 현재 구현대로 (테스트 판단: Claude) (반영: AC52, EX20, EX25, 0장) |
| Q19 | (개발 · 검증 중 생김) 필터 상태 값이 선택지에 없거나 모양이 다를 때(데이터가 바뀌어 고른 담보가 사라진 경우 등) 무엇을 보이는가? (현재 구현: 화면은 선택지에 없는 선택 상자 값을 All로 보고 거른다(`normalizeMktFilter`). 저장된 필터 상태가 없거나 객체가 아니면 처음 상태(AC20)로, 문자열이 아닌 칸은 그 칸의 초기값으로 읽는다(`mktFilterFromUi`). 내보낸 `filterMarkets`는 값을 바꾸지 않아 선택지 밖 값이면 0행이 되어 화면 결과와 다르다. 앱 경로로는 null이나 문자열이 아닌 값이 들어오지 않는다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC53, 6장 선택지 밖 필터 값 행, 0장) |
| Q20 | (개발 · 검증 중 생김) 표 행의 class 값을 정하는가? AC39는 강조 여부를 class나 속성으로 구별할 수 있으면 된다고만 정한다. (현재 구현: Pending이 아닌 행은 `click`, 강조 행은 여기에 `hl-warn`을 더한다. Pending 행에는 class 속성이 없다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC54, EX20, 0장) |
| Q21 | (개발 · 검증 중 생김) 1280px에서 표가 영역 안에 들어가도록 한 표 배치(글자 크기, 줄바꿈)를 이대로 두는가? 스펙은 표 글자 크기와 칸 줄바꿈을 정하지 않는다. (현재 구현: Markets 카드 표 칸 글자 12px, 칸 여백 8px 6px, 머리 줄바꿈 허용, Collateral · Oracle · Borrowed / Supplied 칸은 줄바꿈 허용(최소 폭 90px), Oracle 배지 자체는 줄바꿈하지 않음, Market 칸 이름 링크는 글자색 그대로에 밑줄) | 현재 구현대로 (테스트 판단: Claude) (반영: AC55, 0장) |
| Q22 | (개발 · 검증 중 생김) 수정 키 · 가운데 버튼 클릭의 나머지 경우: AC49는 링크를 Ctrl, Cmd, Shift 중 하나와 함께 또는 가운데 버튼으로 누를 때만 정한다. (1) 링크를 Alt와 함께 누를 때 (2) 수정 키 둘 이상을 함께 누를 때 (3) macOS에서 Ctrl과 함께 누를 때 (4) 링크에서 Ctrl · Shift + Enter (5) 링크 밖 행 영역을 수정 키와 함께 누를 때 (6) 행 영역을 가운데 버튼으로 누를 때 각각 무엇을 하는가? spec-review.md 부록 B는 (2)를 "AC49(하나라도 있으면 기본 동작)"로, spec-review-2.md는 "미정"으로 적어 서로 다르다. (현재 구현: 링크 위 클릭은 수정 키 · 버튼과 무관하게 앱이 행 이동을 일으키지 않고 브라우저 링크 처리에 맡긴다. 그래서 (1)~(4)는 브라우저 기본 동작이다. (5)는 수정 키와 무관하게 행 클릭처럼 현재 탭에서 Market Detail 주소로 이동한다. (6)은 앱의 click 처리에 걸리지 않아 이동하지 않는다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC56, 6장 수정 키 · 가운데 버튼 행 3개, 0장) |
| Q23 | (개발 · 검증 중 생김) 이용률 계산(4장 머리말, AC27)에서 숫자를 USDC 최소 단위 정수로 바꿀 때: 소수 자릿수를 무엇으로 세는가(숫자의 가장 짧은 십진 표기인가), 지수 표기 값(예: 1e-7)은 어떻게 읽는가, 2^53을 넘는 값은 어떻게 바꾸는가? (현재 구현: 숫자의 가장 짧은 십진 표기(`String(n)`, 지수 표기 포함)를 정확한 십진 값으로 읽어 두 값을 같은 자릿수의 정수로 맞춰 계산한다(`web/lib/dashboard.ts` `dec`). 2^53을 넘는 값도 그 표기를 그대로 정수로 바꾼다. 무한대와 NaN이면 오류를 던진다) | 현재 구현대로 (테스트 판단: Claude) (반영: 4장 머리말, AC57, EX28, 6장 지수 표기 · 무한대 행, 0장) |
| Q24 | (개발 · 검증 중 생김) `borrowed` · `supplied`가 음수이거나 -0일 때: 입력 계약(5.1) 밖의 형식 이탈로 보는가, 이 화면이 다루는가? 다룬다면 금액 표시, 이용률 반올림 방향, "-0%" 표시는 어떻게 하는가? (현재 구현: 따로 다루지 않는다(코드 주석은 음수를 입력 계약 밖으로 본다). 금액은 `fmt` 결과를 그대로 보인다. 이용률은 `(2 × borrowed × 100 + supplied) ÷ (2 × supplied)`를 0 쪽으로 자르는 정수 나눗셈으로 구하므로 음수에서는 절반 올림이 되지 않을 수 있다. -0은 0과 같게 계산해 이용률에 "-0%"는 나오지 않는다) | 현재 구현대로. 음수와 -0은 입력 계약(5.1) 밖의 형식 이탈로 보고 이 화면이 따로 다루지 않는다. (테스트 판단: Claude) (반영: 5.1, 6장 음수 · -0 행, 0장) |
| Q25 | (개발 · 검증 중 생김) AC48의 "`history.length`가 1만큼 늘어난다"는 앞으로 가기 이력이 있을 때(뒤로 가기를 한 뒤 링크를 누를 때) 어떻게 판정하는가? 브라우저는 새 이동에서 앞으로 가기 항목을 지우므로 길이가 늘지 않거나 줄 수 있다. (현재 구현: 링크 클릭은 브라우저 링크 이동 한 번이고 앱이 이력을 따로 다루지 않는다. 테스트는 앞으로 가기 이력이 없는 상태만 본다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC48, 6장 앞으로 가기 이력 행, 0장) |
| Q26 | (개발 · 검증 중 생김) Market 칸 이름 링크에서 Enter를 반복하거나 빠르게 겹쳐 누를 때의 판정: R17은 "이동을 한 번만" 말하지만 AC가 없다. 이동과 이력 항목이 몇 번 생겨야 하는가? (현재 구현: 앱은 링크 Enter를 따로 막거나 세지 않고 브라우저 링크 이동에 맡긴다) | 현재 구현대로 (테스트 판단: Claude) (반영: 6장 Enter 반복 행, 0장) |
| Q27 | 다음 `[추정]` 항목을 현재 구현대로 확정하는가? (1) 5.2 Market ID 입력 칸 id `mq` (2) AC39 경고 강조 여부를 DOM에서 class나 속성으로 구별할 수 있다 (현재 구현: (1) 입력 칸 id `mq` (2) 강조 행에 class `hl-warn`) | 현재 구현대로 (테스트 판단: Claude) (반영: 5.2, AC39, 0장) |
