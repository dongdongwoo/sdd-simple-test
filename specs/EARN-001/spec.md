# EARN-001: Earn › Vault List

- 상태: 승인
- 기획 문서: docs/planning/earn-vault-list.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 14개, AC 51개, 예시 20행, 미결 질문 42개(Q1–Q42 답변 반영)
- 분할 제안(AC 40개 초과): (1) 요약과 표 표시 — R1, R2, R4–R9, R13, R14(AC1–AC4, AC12–AC22, AC28–AC33, AC47, AC50) (2) 필터 — R3(AC5–AC11, AC34–AC37, AC48, AC49) (3) 머리 버튼과 이동 — R10–R12(AC23–AC27, AC38–AC46, AC51). 스펙은 나누지 않는다
- 추정 항목: 없음(AC6의 Curator 선택지 순서, 5.2의 검색 칸 id `eq`는 Q41 답으로 확정)
- 답변 반영(Q1–Q22)
  - Q1: 입력 계약을 "앞단이 보장"으로 확정(5.1)
  - Q2: Status 필터를 체크박스 3개의 복수 선택으로 바꿨다(AC6, AC9, 5.2, EX8, EX10, EX15)
  - Q3, Q4, Q15, Q16: 경고선 10%(상수 `LIQ_WARN_PCT`), 판정 `avail × 100 < tvl × LIQ_WARN_PCT`를 요약과 행이 함께 쓰고 정수로 비교, `avail` 0도 강조(AC2, AC4, AC19, AC20, 5장, EX12–EX14)
  - Q6, Q19: New deposits, Exposed를 disabled 스위치(On/Off 글자)와 "Pending" 잠금 표시로, 행 열기를 Vault 칸 id 링크로(AC22–AC25, AC30, AC31, 5.2, EX16)
  - Q7, Q20: Export CSV는 토스트만 보이고 파일을 만들지 않는다(R11, AC26, AC38)
  - Q21: [+ Register vault]는 이 스펙에서 모달을 열지 않는다(R12, AC27). 누른 뒤 동작은 Q25로 올렸다
  - Q5 답은 문구와 위치를 정하지 않아 Q23으로, Q7·Q20 답의 토스트 문구가 프로토타입 문구와 달라 Q24로 올렸다
  - AC5를 Status 체크박스에 맞게 조건 문구만 고쳤다
- 답변 반영(Q23–Q29)
  - Q23: 유동성 경고 행의 색 외 표시를 Available liquidity 칸 안 "Low" 배지(경고 톤)로(AC19, AC20, EX4, EX12, EX14)
  - Q24: Export CSV 알림 문구를 "CSV exported — current filter"로(AC26, EX18)
  - Q25: [+ Register vault]는 눌러도 아무 일도 없다(AC27, 6장 중복 요청 행)
  - Q26: 합계와 경고선 비교를 정확한 십진 값(DASH-001과 같은 도우미)으로(4장 머리말, AC2, AC4, AC19, 6장 비율 10% 행). 자릿수를 12자리로 자르지 않는 것은 Q31 답으로 정했다
  - Q27: 검색어 앞뒤 공백을 지운다(AC7, 6장 검색어 공백 행, EX17)
  - Q28: Export CSV 첫 누름에 버튼 `disabled`, 알림이 사라지면 다시 누를 수 있음(AC38, 새 AC39, 6장 중복 요청 행, EX18)
  - Q29: id 링크 클릭은 한 번만 이동, 수정 키·가운데 버튼 클릭은 현재 탭 이동 없음(새 AC40, AC41, 6장 수정 키 행)
- 답변 반영(Q30–Q41, 모두 "현재 구현대로")
  - Q30: 비율 표시는 정확한 십진 값의 몫을 소수 1자리에서 한 번 절반 올림(4장 머리말, AC18, 새 EX19)
  - Q31: 소수 12자리를 넘는 `tvl`, `avail`도 이 화면이 다루며 자르지 않고 계산한다(4장 머리말, 5.1, 6장 소수 자릿수 행, 새 EX20). Q26 답의 "소수 12자리까지"를 일부 철회했다
  - Q32: [Export CSV]는 누른 때부터 3200ms 동안 다시 그려도 막고, 다른 토스트와 관계없이 3200ms에 푼다(AC39, 새 AC42, AC43, 6장 중복 요청 행). Q28 답의 "토스트가 사라지면"을 일부 철회했다
  - Q33: 키보드로 [Export CSV]를 눌러도 포커스를 옮기지 않고 비활성 이유 글자는 없다(새 AC44)
  - Q34: id 링크 클릭은 수정 키 종류와 관계없이 브라우저 기본 동작, 행 영역 클릭은 수정 키를 보지 않고 이동(새 AC45, AC46, 6장 수정 키 행). 행 영역 가운데 버튼 클릭은 답에 없어 Q42로 올렸다
  - Q35: 스위치 접근 이름(새 AC47)
  - Q36: 고른 선택값이 선택지에서 빠지면 "All"로 본다(새 AC48, 6장 선택지에서 빠진 값 행)
  - Q37: 머리 버튼 id `earn-csv`, `earn-register`(5.2)
  - Q38: Status 체크박스 묶음 구조(새 AC49)
  - Q39: "Pending" 글자 위치(새 AC50)
  - Q40: 경고 행 강조 모양(AC19)
  - Q41: AC6 Curator 선택지 순서, 5.2 검색 칸 id `eq`의 근거를 `[답변 Q41]`로
- 답변 반영(Q42, "현재 구현대로")
  - Q42: 링크 밖 행 영역을 가운데 버튼으로 누르면 현재 탭을 옮기지 않는다(새 AC51, 6장 행 영역 수정 키 행)
- 검토 반영(spec-review.md, spec-review-2.md)
  - Status 선택지를 기획 문서 두 곳이 같은 고정 목록 3개로 AC6, R14에 적었다. 단일·복수 선택만 Q2로 남긴다.
  - AC19, AC20의 조건을 고쳐 `tvl` 0 볼트가 AC20에 들게 하고, `avail` 0 볼트는 Q4로 넘겼다(EX11의 AC20 연결이 맞게 됨).
  - AC3에 요약 Depositors 값의 형식(구분 기호 없음)을 프로토타입대로 적었다.
  - 새 미결 질문 Q13–Q22를 더하고, Q1에 형식 이탈 사례를 보탰다.
  - AC6(Status 단일·복수), AC9, AC19, AC22, AC26은 Q2, Q5, Q6, Q7, Q15, Q19, Q20 답을 받은 뒤 다시 써야 판정할 수 있다. 답변 반영에서 다시 썼다. AC19의 색 외 표시 문구(Q23), AC26·AC38의 알림 문구(Q24), AC27의 누른 뒤 동작(Q25)도 Q23–Q25 답으로 다시 썼다.
- 기획 문서 안에서 서로 다른 곳
  - Status 필터: 화면 설명은 "복수 선택", 프로토타입은 단일 선택(`SELECT#est`). Q2 답으로 복수 선택(본문 우선)으로 정했다.
  - 유동성 경고선: 화면 설명은 "경고선(config)", 프로토타입은 10% 고정. Q3 답으로 10%, 상수 `LIQ_WARN_PCT`로 정했다.
  - 가용 유동성 0인 볼트: 프로토타입의 요약 카드는 경고로 세고(`v.tvl&&v.avail/v.tvl<0.1`), 행 강조는 하지 않는다(`pct&&pct<10`). Q4 답으로 행도 강조한다.
  - Export CSV: 범위 목록은 "현재 목록을 CSV로 내보내기", 프로토타입은 알림(`CSV exported — current filter`)만 띄운다. Q7 답으로 알림만 보이고 파일은 만들지 않는다. 알림 문구는 Q24 답으로 프로토타입 문구를 쓴다.
  - 화면 설명은 "TVL = DAP 예치액"이라 하나 예시 데이터는 `tvl`(VLT-001 12.4, VLT-002 3.1)과 `dapAmt`(3.6, 0.61)가 다르다. Q13 답으로 `tvl`을 쓴다.
  - 요약 경고 판정(`avail / tvl < 0.1`)과 행 강조 판정(`pct < 10`)이 부동소수 때문에 정확히 10%에서 갈린다(예: `avail` 0.3, `tvl` 3). Q15, Q26 답으로 한 판정을 정확한 십진 값 비교로 함께 쓴다.
  - 프로토타입은 Curator 선택지를 `["All","Steakhouse"]`로 코드에 적었다. 레포 지침(CLAUDE.md "화면 코드에 데이터 값을 직접 적지 않는다")에 따라 데이터에서 만든다(AC6). 예시 데이터에서는 결과가 같다.
- 범위에서 뺀 것
  - New deposits, Exposed 토글 조작: EARN-002 범위
  - Register vault 모달 내용: EARN-003 범위. 버튼 배치만 다룬다(Q21 답)
  - Vault Detail 화면: EARN-004 범위. 행 클릭 이동만 다룬다
  - 화면 틀, 메뉴, 화면 주소, 역할 선택, 공통 부품: FND-001 범위
  - 고객 앱 목록 노출 규칙(Exposed ON · Deactivated 아님): [답변 Q14] 고객 앱 쪽 규칙이라 이 화면에는 아무것도 하지 않는다
  - Dashboard 처리 필요(Curator 변경 · 미등록 마켓 배분): Dashboard Needs attention은 2단계(공통 문서 2장)
  - 미등록 마켓 배분 경고(정책 §4.4): [답변 Q11] 1단계 화면에 없는 요소라 2단계
  - CSV 파일 생성: [답변 Q7] 1단계 범위 밖. 알림만 보인다
  - Register vault 모달 열기: [답변 Q21] 대상 스펙(EARN-003)의 모달은 이 스펙에서 열지 않는다
  - 인출 가용액 초과분 처리 [결정 대기]: [답변 Q12] 이 화면에 영향 없음. 예시 데이터의 `avail`을 그대로 보인다

## 1. 목적

운영자가 Earn 볼트 전체의 TVL, 예치자 수, 유동성 경고를 한눈에 보고, 조건으로 볼트를 찾아 상세 화면으로 들어갈 수 있게 한다. CSV 내보내기는 1단계에서 알림만 보인다(Q7 답).

## 2. 범위

### 포함

- 화면 머리: 제목, [Export CSV], [+ Register vault] 버튼
- 요약 3칸: Total TVL, Depositors, Liquidity warnings
- 검색 필터 4개: Vault ID / Name, Curator, Status, Exposed
- Vault 목록 표(열 10개)와 표시 규칙(숫자 형식, 유동성 경고 강조, 상태 배지, Curator changed 배지)
- New deposits, Exposed 열의 현재 값 표시(비활성 스위치)와 승인 대기 잠금 표시
- 행 클릭과 Vault 칸 id 링크로 Vault Detail(EARN-004) 주소로 이동
- [Export CSV]를 누르면 알림 표시(파일 생성 없음)
- [+ Register vault] 버튼 배치

### 제외

- New deposits, Exposed 토글 조작과 사유 입력, 승인 요청(EARN-002)
- Register vault 모달 열기, 모달의 내용과 동작(EARN-003)
- Vault Detail 화면(EARN-004)
- CSV 파일 생성(1단계 범위 밖)
- 고객 앱 노출 여부 표시, 미등록 마켓 배분 경고
- 화면 틀, 메뉴, 화면 주소, 역할, 공통 부품, 감사 기록(FND-001)
- 예치, 인출 조작. Admin에 버튼을 두지 않는다(공통 문서 원칙 3)
- 2단계 요소 전체

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | Earn 메뉴의 화면은 제목 "Earn — Vaults"와 머리 버튼 [Export CSV], [+ Register vault]를 보인다 | [기획] 1단계 화면 EARN-01, 프로토타입 `vEarn` `ph(...)` |
| R2 | 요약 3칸(Total TVL, Depositors, Liquidity warnings)을 전체 볼트 기준으로 계산해 보인다 | [기획] 화면 설명 A "요약 카드", 프로토타입 `<div class="stats">` |
| R3 | 검색 필터 4개(Vault ID / Name, Curator, Status, Exposed)로 목록을 거른다. 필터는 모두 함께(AND) 적용한다 | [기획] 화면 설명 B, 프로토타입 `list=S.vaults.filter(...)` |
| R4 | 거른 볼트를 열 10개 표로 보이고, 표 제목에 거른 결과 건수를 보인다 | [기획] 화면 설명 C, 1단계 화면 표, 프로토타입 `table([...])` |
| R5 | Vault 열은 볼트 이름, ID, 주소를 보이고, Curator가 바뀐 볼트에는 "Curator changed" 배지를 붙인다 | [기획] 프로토타입 `v.curatorChanged?B("Curator changed","warn")`, 정책 "등록 뒤 Curator 변경 … 경고" |
| R6 | TVL, Available liquidity, APY, Min deposit, Depositors 열을 정해진 숫자 형식으로 보인다 | [기획] 프로토타입 `fmt(v.tvl,1)` 등, 공통 문서 8장 `fmt` |
| R7 | 가용 유동성 비율이 경고선(10%, 상수 `LIQ_WARN_PCT`) 미만인 볼트를 강조하고 요약의 Liquidity warnings에 센다. 요약과 행 강조는 같은 판정을 쓴다 | [기획] 화면 설명 C "경고선(config) 아래면 강조", 프로토타입 `hl-warn`, [답변 Q3], [답변 Q4] |
| R8 | Status 열은 상태 값을 배지로 보인다 | [기획] 프로토타입 `B(v.status,v.status==="Active"?"ok":"warn")` |
| R9 | New deposits, Exposed 열은 현재 값을 비활성 스위치로 보이며 이 스펙에서는 값을 바꾸지 않는다. 같은 볼트에 검토 중인 요청이 있으면 잠금 표시("Pending")를 보인다 | [기획] 이번 범위 "New deposits, Exposed 열은 현재 값만 표시", [답변 Q6], [답변 Q19] |
| R10 | 행을 누르거나 Vault 칸의 볼트 id 링크를 열면 그 볼트의 Vault Detail(EARN-004) 주소로 이동한다 | [기획] 이번 범위 "행을 누르면 Vault Detail(EARN-004)로 이동", 프로토타입 `go('vault',{id})`, [답변 Q19], [답변 Q21] |
| R11 | [Export CSV]를 누르면 알림(토스트)을 보인다. 1단계에서는 CSV 파일을 만들지 않는다 | [기획] 이번 범위 "[Export CSV]: 현재 목록을 CSV로 내보내기", 프로토타입 `'CSV exported — current filter'`, [답변 Q7] |
| R12 | 머리에 [+ Register vault] 버튼을 둔다. 이 스펙에서는 Register vault 모달(EARN-003)을 열지 않는다 | [기획] 이번 범위 "버튼 위치와 모달이 열린다는 연결만 정한다", [답변 Q21] |
| R13 | 화면에 예치, 인출 버튼을 두지 않는다 | [기획] 정책 "예치 · 인출은 고객 지시 — Admin 버튼 없음" |
| R14 | 화면의 값과 Curator 선택지는 데이터(`web/data/sample.js`의 `SAMPLE.vaults`, `SAMPLE.requests`)에서 만든다. Status, Exposed 선택지는 기획 문서가 정한 고정 목록이다 | [코드] CLAUDE.md "화면의 값은 `web/data/`에서 받아 그린다", [기획] 화면 설명 B "Status = Active · Closed to New Deposits · Deactivated", 1단계 화면 `SELECT#eex`, [답변 Q2] |

## 4. 수용 기준 (AC)

아래에서 "볼트 목록"은 `SAMPLE.vaults`, "거른 목록"은 R3의 필터를 적용한 결과다. `fmt`는 공통 문서 8장과 `web/lib/format.js`의 `fmt`다. `pct`는 `tvl`이 0이 아니면 `avail / tvl × 100`, 0이면 0이다. "유동성 경고 볼트"는 `tvl` > 0이고 `avail × 100 < tvl × LIQ_WARN_PCT`인 볼트다(`LIQ_WARN_PCT` = 10). 금액 합계와 이 비교는 DASH-001과 같게, 백만 USDC 단위 값(`tvl`, `avail`)을 숫자의 십진 표기(`String(n)`)가 나타내는 정확한 십진 값(BigInt 정수 × 10^-자릿수. `web/lib/dashboard.ts`의 십진 도우미 `dec`를 함께 쓴다)으로 바꿔 계산하고, 소수 자릿수가 12자리를 넘어도 자르지 않는다. 반올림은 표시할 때 한 번만 한다([답변 Q3], [답변 Q4], [답변 Q15], [답변 Q16], [답변 Q26], [답변 Q31]). Available liquidity 칸의 비율 표시 fmt(`pct`, 1)는 `pct`를 이 정확한 십진 값으로 나눈 정확한 몫(유리수)으로 구해 소수 1자리에서 한 번 절반 올림(버리는 부분이 정확히 절반이면 올림)한 값이다([답변 Q30]).

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | Admin Portal 역할 | Earn 화면을 연다 | 제목 "Earn — Vaults"가 보이고, 머리에 글자 "Export CSV" 버튼과 "+ Register vault" 버튼이 이 순서로 있다 | [기획] 1단계 화면 EARN-01 |
| AC2 | R2 | 볼트 목록 n건 | 화면을 연다 | Total TVL 칸의 값은 "USDC " + fmt(모든 볼트 `tvl`의 합, 1) + "M", 보조 글자는 n + " vaults"다. TVL은 `tvl` 필드를 쓰고 `dapAmt`는 쓰지 않는다. 합은 4장 머리말의 정확한 십진 값으로 계산해 부동소수 오차가 없고 반올림은 표시할 때 한 번만 한다 | [기획] 프로토타입 `USDC ${fmt(...reduce(tvl),1)}M`, `${S.vaults.length} vaults`, [답변 Q13], [답변 Q16], [답변 Q26] |
| AC3 | R2 | 볼트 목록 | 화면을 연다 | Depositors 칸의 값은 모든 볼트 `dapN`의 합을 천 단위 구분 기호 없이 그대로 쓴 것(예: 1234), 보조 글자는 "All via DAP (deposit gate)"다 | [기획] 프로토타입 `reduce(dapN)`, 화면 설명 A |
| AC4 | R2, R7 | 볼트 목록 | 화면을 연다 | Liquidity warnings 칸의 값은 유동성 경고 볼트(`tvl` > 0, `avail × 100 < tvl × LIQ_WARN_PCT`, 4장 머리말의 정확한 십진 값 비교)의 수다. `avail`이 0인 볼트도 `tvl` > 0이면 센다 | [기획] 프로토타입 `filter(v=>v.tvl&&v.avail/v.tvl<0.1).length`, [답변 Q3], [답변 Q4], [답변 Q15], [답변 Q26] |
| AC5 | R2 | 선택 상자가 하나 이상 All이 아니거나, Status 체크박스가 하나 이상 체크되었거나, 검색어가 있음 | 필터를 바꾼다 | 요약 3칸의 값은 필터와 관계없이 AC2–AC4대로 볼트 목록 전체로 계산한 값이다 | [기획] 프로토타입 요약이 `S.vaults`를 쓰고 `list`를 쓰지 않음 |
| AC6 | R3, R14 | 화면을 처음 연다 | 필터를 본다 | 라벨 순서는 "Vault ID / Name", "Curator", "Status", "Exposed"다. 검색 칸은 비어 있고 placeholder는 "Search vault"다. Curator 선택지는 "All"과 볼트 목록 `curator` 값의 중복 없는 목록(처음 나온 순서)이다. Status는 Status 묶음 안의 체크박스 3개 "Active", "Closed to New Deposits", "Deactivated"가 이 순서로 있는 복수 선택이며 볼트 데이터에 없는 값도 보인다. 처음에는 체크박스가 하나도 체크되어 있지 않다. Exposed 선택지는 "All", "On", "Off"다. Curator, Exposed 선택 상자의 처음 값은 "All"이다 | [기획] 1단계 화면 `<filters>`, 화면 설명 B "Status = Active · Closed to New Deposits · Deactivated (복수 선택)", [답변 Q2], [코드] CLAUDE.md(Curator 선택지를 데이터에서), [답변 Q41] Curator 선택지 순서 |
| AC7 | R3 | 검색어 q | 검색 칸에 입력한다 | 볼트의 `id`와 `name`을 이어 붙인 문자열을 소문자로 바꾼 값이 q의 앞뒤 공백을 지우고 소문자로 바꾼 값을 포함하는 볼트만 남는다(FND-001 R23 `matchText`). 앞뒤 공백을 지운 q가 빈 문자열이면 거르지 않는다. 글자를 하나 입력할 때마다 바로 다시 거르고, 입력 칸의 포커스와 커서 위치는 유지된다. 글자 조합 입력(IME) 중의 동작은 AC36, 최대 길이는 AC37을 따른다 | [기획] 프로토타입 `(v.id+v.name).toLowerCase().includes(f.q.toLowerCase())`, `oninput`, `rerenderKeep`, [답변 Q18], [답변 Q27] |
| AC8 | R3 | Curator 선택값 c | 선택을 바꾼다 | c가 "All"이면 거르지 않고, 아니면 `curator`가 c와 같은 볼트만 남는다 | [기획] 프로토타입 `f.cur==="All"||v.curator===f.cur` |
| AC9 | R3 | Status 체크박스의 체크 집합 S | 체크박스를 체크하거나 해제한다 | S가 비었으면 거르지 않고, 하나 이상이면 `status`가 S의 값 중 하나와 같은 볼트만 남는다 | [기획] 프로토타입 `f.st==="All"||v.status===f.st`, 화면 설명 B "(복수 선택)", [답변 Q2] |
| AC10 | R3 | Exposed 선택값 | 선택을 바꾼다 | "All"이면 거르지 않고, "On"이면 `exposed`가 true인 볼트만, "Off"이면 false인 볼트만 남는다 | [기획] 프로토타입 `f.ex==="All"||(f.ex==="On")===v.exposed` |
| AC11 | R3 | 둘 이상의 필터 값이 있음 | 화면을 본다 | 모든 필터 조건을 동시에 만족하는 볼트만 남는다 | [기획] 프로토타입 `&&`로 이은 조건 |
| AC12 | R4 | 거른 목록 k건 | 화면을 본다 | 표 제목은 "Vaults · " + k다 | [기획] 프로토타입 `Vaults · ${list.length}` |
| AC13 | R4 | 화면을 연다 | 표 머리를 본다 | 열 제목이 "Vault", "Curator", "TVL", "Available liquidity", "APY", "Min deposit", "Depositors", "New deposits", "Exposed", "Status" 순서로 10개다 | [기획] 1단계 화면 표, 프로토타입 `table([...])` |
| AC14 | R4 | 거른 목록 | 표를 본다 | 볼트 한 건이 한 행이고, 행 순서는 볼트 목록의 순서와 같다 | [기획] 프로토타입 `S.vaults.filter(...).map(...)`(정렬 없음) |
| AC15 | R5 | 볼트 한 건 | 행의 Vault 칸을 본다 | 첫 줄에 `name`, 둘째 줄에 `id` + " · " + `addr`가 보인다. `id` 글자는 링크(`<a>`)이고 링크 대상은 AC24의 주소다 | [기획] 프로토타입 `${esc(v.name)}<br>${v.id} · ${v.addr}`, [답변 Q19] |
| AC16 | R5 | `curatorChanged`가 true인 볼트 | 행의 Vault 칸을 본다 | 셋째 줄에 글자 "Curator changed" 배지(경고 톤)가 보인다. `curatorChanged`가 false이거나 없으면 배지가 없다 | [기획] 프로토타입 `v.curatorChanged?B("Curator changed","warn"):""` |
| AC17 | R6 | 볼트 한 건 | 행을 본다 | Curator 칸 = `curator`, TVL 칸 = fmt(`tvl`, 1) + "M", APY 칸 = fmt(`apy`, 2) + "%", Min deposit 칸 = fmt(`min`, 0), Depositors 칸 = `dapN` 값 그대로다 | [기획] 프로토타입 `fmt(v.tvl,1)M`, `fmt(v.apy)%`, `fmt(v.min,0)`, `v.dapN` |
| AC18 | R6 | 볼트 한 건 | Available liquidity 칸을 본다 | 값은 fmt(`avail`, 2) + "M · " + fmt(`pct`, 1) + "%"다. fmt(`pct`, 1)는 부동소수 나눗셈이 아니라 4장 머리말의 정확한 몫을 소수 1자리에서 한 번 절반 올림한 값이다 | [기획] 프로토타입 `${fmt(v.avail,2)}M · ${fmt(pct,1)}%`, [답변 Q30] |
| AC19 | R7 | 유동성 경고 볼트(`tvl` > 0, `avail × 100 < tvl × LIQ_WARN_PCT`, 정확한 십진 값 비교. `avail` = 0 포함) | 행을 본다 | 그 행 전체의 배경이 `--warn-bg` 토큰 색이고, Available liquidity 칸 글자가 `--warn` 토큰 색의 굵은 글자이며, 색 외 표시로 Available liquidity 칸 안, 금액·비율 글자 뒤에 FND-001 공통 배지(경고 톤) "Low"가 하나 보인다 | [기획] 프로토타입 `pct&&pct<10?"hl-warn"`, `t-warn b`, [코드] CLAUDE.md "색만으로 상태를 구분하지 않고", [답변 Q4], [답변 Q5], [답변 Q15], [답변 Q23], [답변 Q40] |
| AC20 | R7 | `avail × 100 ≥ tvl × LIQ_WARN_PCT`인 볼트, 또는 `tvl`이 0인 볼트 | 행을 본다 | 그 행과 Available liquidity 칸에 경고 강조와 "Low" 배지가 없다 | [기획] 프로토타입 `pct&&pct<10`, `v.tvl?...:0`, [답변 Q3], [답변 Q15], [답변 Q23] |
| AC21 | R8 | 볼트 한 건 | Status 칸을 본다 | `status` 값이 글자인 배지가 보이고, "Active"면 정상(ok) 톤, 그 밖의 값이면 경고(warn) 톤이다 | [기획] 프로토타입 `B(v.status,v.status==="Active"?"ok":"warn")` |
| AC22 | R9 | 볼트 한 건 | New deposits, Exposed 칸을 본다 | New deposits 칸은 `newDep`이 true면 켜짐, false면 꺼짐을 보이고, Exposed 칸은 `exposed` 값으로 같게 보인다. 켜짐과 꺼짐은 색 외의 방법으로도 구분된다. 보이는 형태는 AC30을 따른다 | [기획] 프로토타입 `sw ${v.newDep?"on":""}`, `sw ${v.exposed?"on":""}`, [코드] CLAUDE.md "색만으로 상태를 구분하지 않고", [답변 Q6] |
| AC23 | R9 | 볼트 한 건 | New deposits 칸이나 Exposed 칸(스위치 포함)을 마우스로 누른다 | 화면 이동이 일어나지 않고, 볼트 데이터와 승인 요청 목록이 바뀌지 않는다 | [기획] 프로토타입 `onclick="event.stopPropagation()"`, 이번 범위 "현재 값만 표시", [답변 Q19] |
| AC24 | R10 | 볼트 한 건 | New deposits, Exposed 칸 밖의 행 영역을 마우스로 누른다 | 주소의 해시가 그 볼트의 Vault Detail 주소 `#/vault/` + encodeURIComponent(`id`)(FND-001 AC52 형식)로 바뀐다. 이 스펙의 판정은 이 주소 이동까지이고, 이동한 뒤 화면은 EARN-004가 정한다(구현 전에는 FND-001의 빈 자리 "Not built yet.") | [기획] 프로토타입 `go('vault',{id:'${v.id}'})`, [답변 Q21], [코드] web/lib/route.ts `SCREENS.vault` |
| AC25 | R10 | 볼트 한 건 | Tab으로 Vault 칸의 `id` 링크에 포커스를 옮기고 Enter를 누른다 | AC24와 같은 주소로 이동한다. 행(`tr`) 자체는 Tab 포커스를 받지 않고, 링크에서 Space를 눌러도 이동하지 않는다 | [코드] specs/_baseline.md B13, [답변 Q19] |
| AC26 | R11 | 거른 목록 k건 | [Export CSV]를 누른다 | FND-001 토스트 부품으로 문구 "CSV exported — current filter"인 알림 하나가 보이고 파일은 내려받아지지 않는다. 문구는 k와 관계없이 같다 | [기획] 프로토타입 `'CSV exported — current filter'`, [답변 Q7], [답변 Q20], [답변 Q24] |
| AC27 | R12 | Earn 화면 | [+ Register vault]를 누른다 | 아무 일도 일어나지 않는다. 버튼은 보이고 누를 수 있으며(`disabled` 아님), 누른 뒤 `location.hash`가 그대로이고 모달(Register vault 모달 EARN-003 포함)과 토스트가 생기지 않는다 | [기획] 이번 범위 제외 항목, 공통 문서 3장 "스펙 사이의 경계", [답변 Q21], [답변 Q25] |
| AC28 | R13 | Earn 화면 | 화면의 모든 버튼을 본다 | 예치(Deposit), 인출(Withdraw)을 실행하는 버튼이 없다 | [기획] 정책 "Admin 버튼 없음(전제 4)", 공통 문서 원칙 3 |
| AC29 | R14 | 볼트 목록에 볼트를 하나 더한 데이터 | 화면을 연다 | 화면 코드를 고치지 않고 요약, Curator 선택지, 표가 더한 볼트를 반영한다 | [코드] CLAUDE.md "화면 코드에 데이터 값을 직접 적지 않는다" |
| AC30 | R9 | 볼트 한 건 | New deposits, Exposed 칸을 본다 | 각 칸에 `role="switch"`인 스위치가 하나 있고 id는 New deposits가 `vdep-` + `id`, Exposed가 `vexp-` + `id`다. 스위치는 `disabled`라 Tab 포커스를 받지 않고, `aria-checked`는 값(`newDep`, `exposed`)이 true면 "true", false면 "false"이며, 보이는 글자는 true면 "On", false면 "Off"다 | [답변 Q6], [답변 Q19] |
| AC31 | R9 | `SAMPLE.requests`에 `status`가 "In Review"이고 `target`이 볼트 `id`와 같은 요청이 있는 볼트 | New deposits, Exposed 칸을 본다 | 두 칸의 스위치가 `disabled`이고 각 칸에 글자 "Pending"이 한 번씩 보인다. 요청 번호는 보이지 않는다. 그런 요청이 없는 볼트의 칸에는 "Pending"이 없다 | [기획] 프로토타입(Q6 질문의 `requests` 조건), [답변 Q6] |
| AC32 | R1 | `ops`, `appr`, `co` 역할 각각 | Earn 화면을 연다 | 세 역할 모두 [Export CSV]와 [+ Register vault] 버튼이 보인다 | [답변 Q8] |
| AC33 | R4 | 거른 목록 0건(볼트 목록이 비었거나 필터 결과 0건) | 표를 본다 | 표 머리의 열 10개는 그대로이고, 본문에는 FND-001 표 부품의 빈 목록 문구 "No results"가 한 칸에 보인다 | [답변 Q9] |
| AC34 | R3 | 검색어, 선택 상자, Status 체크박스를 처음 값과 다르게 바꿨다 | (1) 다른 메뉴를 누른 뒤 Earn 메뉴를 누른다 (2) 행을 눌러 Vault Detail 주소로 간 뒤 브라우저 뒤로 가기를 한다 (3) 새로 고침한다 | 세 경우 모두 필터가 AC6의 처음 상태(빈 검색어, 선택 상자 "All", 체크 없음)로 돌아가고 표는 볼트 목록 전체를 보인다 | [답변 Q10](FND-001 R21과 같음) |
| AC35 | R3 | Curator 또는 Exposed 선택 상자, 또는 Status 체크박스에 포커스가 있다 | 키보드로 값을 바꾼다 | 결과 영역(표 제목과 표)만 다시 그려지고, 바꾼 컨트롤 요소는 바뀌지 않으며(바꾸기 전과 같은 요소) 포커스가 그 컨트롤에 남는다 | [답변 Q17] |
| AC36 | R3 | 검색 칸 | 글자 조합 입력(IME)으로 글자를 조합하는 중이다 | 조합 중에는 다시 거르지 않고, `compositionend` 뒤에 입력 칸의 값으로 AC7대로 거른다 | [답변 Q18] |
| AC37 | R3 | 검색 칸 | 500자를 넘게 입력하거나 붙여 넣는다 | 검색 칸의 `maxlength`가 500이고, 값의 길이(JS `length`)가 500을 넘지 않는다 | [답변 Q18] |
| AC38 | R11 | Earn 화면 | [Export CSV]를 빠르게 두 번 누른다 | 첫 누름 직후 [Export CSV] 버튼이 `disabled`이고, 내보내기 처리가 한 번만 일어나 알림(AC26) 표시가 한 번만 일어난다 | [답변 Q20], [답변 Q28] |
| AC39 | R11 | [Export CSV]를 눌러 알림(AC26)이 보이고 버튼이 `disabled`다 | 누른 때부터 3200ms(FND-001 토스트 표시 시간)가 지날 때까지 기다린다 | 3200ms가 지나면 [Export CSV] 버튼이 `disabled`가 아니고, 다시 누르면 AC26대로 알림이 한 번 더 보인다. 3200ms가 되기 전에는 `disabled`다 | [답변 Q28], [답변 Q32], [코드] specs/FND-001/spec.md R17(3200ms) |
| AC40 | R10 | 볼트 한 건 | Vault 칸의 `id` 링크를 수정 키 없이 마우스 왼쪽 버튼으로 누른다 | 주소가 AC24의 주소로 한 번만 바뀌고(행 클릭으로 다시 이동하지 않는다), 브라우저 이력 항목은 하나만 더해진다(뒤로 가기 한 번으로 Earn 화면으로 돌아온다) | [답변 Q29] |
| AC41 | R10 | 볼트 한 건 | Vault 칸의 `id` 링크를 Ctrl, Cmd, Shift 중 하나와 함께 누르거나 가운데 버튼으로 누른다 | 현재 탭의 `location.hash`가 바뀌지 않는다(행 클릭으로도 이동하지 않는다). 새 탭 열기 같은 브라우저 기본 동작은 막지 않는다 | [답변 Q29] |
| AC42 | R11 | [Export CSV]를 누른 때부터 3200ms가 지나지 않았다 | 화면을 다시 그린다(역할을 바꾸거나, 다른 메뉴에 갔다가 Earn 메뉴로 돌아온다) | 다시 그린 [Export CSV] 버튼이 `disabled`이고, 누른 때부터 3200ms가 지나면 `disabled`가 풀린다 | [답변 Q32] |
| AC43 | R11 | [Export CSV]를 누른 때부터 3200ms가 지나지 않았다 | 그 사이 다른 토스트가 알림을 바꿔 써서 표시 시간을 다시 센다 | [Export CSV] 버튼의 `disabled`는 다른 토스트와 관계없이 처음 누른 때부터 3200ms에 풀린다 | [답변 Q32] |
| AC44 | R11 | [Export CSV]에 키보드 포커스가 있다 | Enter 또는 Space로 누른다 | AC26 알림이 보이고 버튼이 `disabled`가 된다. 화면 코드는 포커스를 다른 요소로 옮기지 않고(다른 입력 컨트롤이나 버튼에 포커스가 가지 않는다), 비활성 이유를 알리는 글자를 보이지 않는다 | [답변 Q33] |
| AC45 | R10 | 볼트 한 건 | Vault 칸의 `id` 링크를 Alt와 함께, 수정 키(Ctrl, Cmd, Shift, Alt) 둘 이상과 함께, 또는 macOS에서 Ctrl과 함께 누른다 | 화면 코드는 브라우저 링크 기본 동작을 막지 않고, 행 클릭으로 주소를 옮기지 않는다. 수정 키 종류와 관계없이 링크 클릭은 브라우저 기본 동작에 맡긴다 | [답변 Q34] |
| AC46 | R10 | 볼트 한 건 | New deposits, Exposed 칸과 `id` 링크 밖의 행 영역을 Ctrl, Cmd, Shift, Alt 중 하나 이상과 함께 마우스 왼쪽 버튼으로 누른다 | 수정 키를 보지 않고 AC24대로 현재 탭의 주소가 그 볼트의 Vault Detail 주소로 바뀐다 | [답변 Q34] |
| AC47 | R9 | 볼트 한 건 | New deposits, Exposed 스위치의 접근 이름을 본다 | New deposits 스위치의 `aria-label`은 "New deposits · " + `id`, Exposed 스위치는 "Exposed · " + `id`다. 켜짐·꺼짐은 `aria-checked`(AC30)로 알린다 | [답변 Q35] |
| AC48 | R3 | Curator 또는 Exposed 선택 상자에서 "All"이 아닌 값을 골랐다 | 데이터가 바뀌어 고른 값이 그 선택 상자의 선택지에서 빠진 뒤 화면을 다시 그린다 | 선택 상자는 "All"이 선택된 상태로 보이고, 그 필터는 "All"일 때처럼 거르지 않는다 | [답변 Q36] |
| AC49 | R3 | 화면을 처음 연다 | 필터의 마크업을 본다 | Status 체크박스 3개는 `<fieldset>` 안에 있고 묶음 이름 "Status"는 그 `<legend>`다. 각 체크박스(`est-…`)는 상태 값 글자와 함께 그 글자를 감싼 `<label>` 안에 있다. Vault ID / Name, Curator, Exposed 세 필터는 컨트롤 id를 가리키는 `<label for>`로 라벨을 잇는다 | [답변 Q38] |
| AC50 | R9 | AC31의 "Pending"이 보이는 볼트 | New deposits, Exposed 칸을 본다 | 각 칸에서 "Pending" 글자는 문서 순서상 스위치 뒤에 있고 화면에서는 스위치 아래 줄에 보인다. 폭 1280px에서 표가 `.table-wrap` 안에서 가로로 넘치지 않는다 | [답변 Q39] |
| AC51 | R10 | 볼트 한 건 | New deposits, Exposed 칸과 `id` 링크 밖의 행 영역을 마우스 가운데 버튼으로 누른다 | 현재 탭의 `location.hash`가 바뀌지 않는다 | [답변 Q42] |

### 4.1 예시

입력이 따로 적히지 않은 행은 `web/data/sample.js`의 초기 데이터(볼트 VLT-001, VLT-002)를 쓴다. 볼트를 바꾼 행은 바꾼 필드만 적는다. TVL과 비율은 `tvl` 필드로 계산했다(Q13 답). 경고선은 `LIQ_WARN_PCT` = 10이다(Q3 답).

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | 초기 데이터, 필터 없음 | Total TVL "USDC 15.5M", 보조 "2 vaults". Depositors "184", 보조 "All via DAP (deposit gate)". 표 제목 "Vaults · 2", 행 순서 VLT-001, VLT-002 | AC2, AC3, AC12, AC14 |
| EX2 | 초기 데이터 | Liquidity warnings "1"(VLT-002만 해당: 0.25 × 100 = 25 < 3.1 × 10 = 31. VLT-001은 230 ≥ 124) | AC4 |
| EX3 | 초기 데이터, VLT-001 행 | Vault 칸 "Hanwha Earn Vault" / "VLT-001 · 0x7a3f…6a90", Curator changed 배지 없음. Curator "Steakhouse", TVL "12.4M", Available liquidity "2.30M · 18.5%"(강조 없음), APY "4.35%", Min deposit "10,000", Depositors "142", New deposits 스위치 `vdep-VLT-001` "On"(`aria-checked` "true", `disabled`), Exposed 스위치 `vexp-VLT-001` "On", "Pending" 없음, Status 배지 "Active"(ok) | AC15, AC16, AC17, AC18, AC20, AC21, AC22, AC30, AC31 |
| EX4 | 초기 데이터, VLT-002 행 | Vault 칸 "Hanwha Earn Vault II" / "VLT-002 · 0x4c1e…1e05". TVL "3.1M", Available liquidity "0.25M · 8.1%"(경고 강조, 글자 뒤 "Low" 배지(warn)), APY "4.10%", Min deposit "10,000", Depositors "42" | AC17, AC18, AC19 |
| EX5 | 검색어 "ii" | VLT-002만 남음, 표 제목 "Vaults · 1". 요약은 EX1과 같음 | AC5, AC7, AC12 |
| EX6 | 검색어 "VLT-001" | VLT-001만 남음, 표 제목 "Vaults · 1" | AC7 |
| EX7 | 검색어 "vlt-00" | 두 볼트 모두 남음, 표 제목 "Vaults · 2" | AC7 |
| EX8 | Status 체크박스 "Deactivated"만 체크 | 남는 볼트 없음, 표 제목 "Vaults · 0", 표 본문 "No results", 요약은 EX1, EX2와 같음 | AC5, AC9, AC12, AC33 |
| EX9 | Exposed "Off" / Exposed "On" | "Off"는 0건, "On"은 2건 | AC10 |
| EX10 | Curator "Steakhouse", Status 체크박스 "Active"만 체크, Exposed "On", 검색어 "Earn Vault II" | VLT-002만 남음, 표 제목 "Vaults · 1" | AC8, AC9, AC11 |
| EX11 | VLT-002의 `curatorChanged`를 true로, `tvl`을 0으로 바꾼 데이터 | VLT-002 Vault 칸에 "Curator changed" 배지. Available liquidity "0.25M · 0.0%", 강조 없음. Total TVL "USDC 12.4M", Liquidity warnings "0" | AC2, AC4, AC16, AC18, AC20 |
| EX12 | VLT-002의 `avail`을 0으로 바꾼 데이터 | VLT-002 Available liquidity "0.00M · 0.0%", 경고 강조와 "Low" 배지 있음. Liquidity warnings "1" | AC4, AC18, AC19 |
| EX13 | VLT-002의 `avail`을 0.3, `tvl`을 3으로 바꾼 데이터 | VLT-002 Available liquidity "0.30M · 10.0%", 강조 없음(0.3 × 100 = 30, 3 × 10 = 30, 미만 아님). Total TVL "USDC 15.4M", Liquidity warnings "0" | AC2, AC4, AC18, AC20 |
| EX14 | VLT-002의 `avail`을 0.2988, `tvl`을 3으로 바꾼 데이터 | VLT-002 Available liquidity "0.30M · 10.0%", 경고 강조와 "Low" 배지 있음(29.88 < 30). Total TVL "USDC 15.4M", Liquidity warnings "1" | AC4, AC18, AC19 |
| EX15 | VLT-002의 `status`를 "Closed to New Deposits"로 바꾼 데이터 | 체크 없음: 2건. "Active"와 "Deactivated" 체크: VLT-001만, 표 제목 "Vaults · 1". "Closed to New Deposits"만 체크: VLT-002만. VLT-002 Status 배지 "Closed to New Deposits"(warn) | AC9, AC21 |
| EX16 | `SAMPLE.requests`에 `status` "In Review", `target` "VLT-001"인 요청을 더한 데이터 | VLT-001의 `vdep-VLT-001`, `vexp-VLT-001`이 `disabled`이고 New deposits 칸과 Exposed 칸에 "Pending"이 하나씩 보임. VLT-002 칸에는 "Pending" 없음 | AC31 |
| EX17 | 검색어 "  VLT-002  "(앞뒤 공백 2칸) / 검색어 "   "(공백만) | 앞은 공백을 지운 "vlt-002"로 비교해 VLT-002만 남음, 표 제목 "Vaults · 1". 뒤는 지운 값이 빈 문자열이라 두 볼트 모두 남음, 표 제목 "Vaults · 2" | AC7 |
| EX18 | 초기 데이터, [Export CSV]를 한 번 누름 | 토스트 "CSV exported — current filter"가 하나 보이고 버튼 `disabled`. 3200ms 뒤 토스트가 사라지고 버튼 다시 누를 수 있음 | AC26, AC38, AC39 |
| EX19 | VLT-002의 `avail`을 0.29, `tvl`을 4로 바꾼 데이터 | VLT-002 Available liquidity "0.29M · 7.3%"(정확한 몫 7.25를 소수 1자리에서 절반 올림), 경고 강조와 "Low" 배지 있음(29 < 40). Total TVL "USDC 16.4M", Liquidity warnings "1" | AC2, AC4, AC18, AC19 |
| EX20 | VLT-002의 `avail`을 0.3, `tvl`을 3.0000000000001(소수 13자리)로 바꾼 데이터 | VLT-002 TVL "3.0M", Available liquidity "0.30M · 10.0%", 경고 강조와 "Low" 배지 있음(0.3 × 100 = 30 < 3.0000000000001 × 10 = 30.000000000001. 12자리에서 잘랐다면 30 = 30이라 경고가 아니다). Total TVL "USDC 15.4M", Liquidity warnings "1" | AC2, AC4, AC17, AC18, AC19 |

## 5. 인터페이스·데이터 변경

- API, DB 스키마, 이벤트 변경: 없음. 1단계는 `web/data/sample.js`의 `SAMPLE`을 읽는다(공통 문서 7장).
- 읽는 필드: `SAMPLE.vaults`의 `id`, `name`, `curator`, `addr`, `tvl`, `avail`, `apy`, `min`, `dapN`, `newDep`, `exposed`, `status`, `curatorChanged`, `SAMPLE.requests`의 `status`, `target`(AC31, [답변 Q6]). `SAMPLE.vaults`의 `dapAmt`는 읽지 않는다([답변 Q13]).
- 상수 추가: `web/data/`에서 내보내는 공통 상수 `LIQ_WARN_PCT = 10`(유동성 경고선, 퍼센트). 1단계에는 이 값을 바꾸는 화면이 없다([답변 Q3]).
- CSV 파일 형식: 없음. 1단계는 파일을 만들지 않는다([답변 Q7]).

### 5.1 입력 계약

- 보장하는 곳: 앞단이 보장한다([답변 Q1]). 형식 검증은 `web/data/` 모듈 경계(나중에 백엔드 응답 스키마 검증)에서 하고, 이 화면은 5장 형식이 맞는 입력만 받는다. 형식 이탈 입력(숫자가 아니거나 없는 값, 음수, `avail` > `tvl`, 같은 `id`의 볼트 둘, 불리언이 아닌 `newDep`·`exposed`·`curatorChanged`, Status 고정 목록 밖의 `status`, 대소문자·공백만 다른 `curator`)에 대한 동작은 이 스펙의 범위 밖이다.
- 형식 안에서 들어올 수 있는 값(이 화면이 다룬다)
  - 볼트 목록이 비어 있음
  - `tvl`이 0
  - `avail`이 0
  - `tvl`, `avail`의 소수 자릿수가 12자리를 넘음. 자르지 않은 정확한 십진 값으로 합산·비교한다(4장 머리말, [답변 Q31])
  - `curatorChanged`가 없음(선택 항목). 프로토타입대로 false로 본다(AC16)
  - 승인 요청 목록이 비어 있음

### 5.2 화면 컨트롤 id

CLAUDE.md "모든 입력 컨트롤에 고정 id를 주고"에 따라 E2E 테스트가 쓰는 id를 정한다.

| 컨트롤 | id | 근거 |
|---|---|---|
| Vault ID / Name 검색 칸 | `eq` | [답변 Q41] |
| Curator 선택 상자 | `ecur` | [기획] 1단계 화면 `SELECT#ecur` |
| Status 체크박스 Active, Closed to New Deposits, Deactivated | `est-active`, `est-closed`, `est-deactivated` | [답변 Q2] |
| Exposed 선택 상자 | `eex` | [기획] 1단계 화면 `SELECT#eex` |
| New deposits 스위치(볼트마다) | `vdep-` + 볼트 `id` | [답변 Q6] |
| Exposed 스위치(볼트마다) | `vexp-` + 볼트 `id` | [답변 Q6] |
| [Export CSV] 버튼 | `earn-csv` | [답변 Q37] |
| [+ Register vault] 버튼 | `earn-register` | [답변 Q37] |

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 | 근거 |
|---|---|---|
| 볼트 목록이 비어 있음 | Total TVL "USDC 0.0M", 보조 "0 vaults", Depositors "0", Liquidity warnings "0", 표 제목 "Vaults · 0", 표 본문 "No results"(AC33) | [기획] 프로토타입 계산식(합 0, 건수 0), [답변 Q9] |
| 필터 결과가 0건 | 표 제목 "Vaults · 0", 요약은 그대로, 표 본문 "No results"(AC33) | [기획] 프로토타입 `list.length`, [답변 Q9] |
| `tvl`이 0 | `pct`는 0, Available liquidity는 fmt(`avail`, 2) + "M · 0.0%", 경고 강조 없음, Liquidity warnings에 세지 않음 | [기획] 프로토타입 `v.tvl?...:0`, `v.tvl&&...` |
| `tvl`이 0이 아니고 `avail`이 0 | 유동성 경고 볼트다. 행을 강조하고(AC19) Liquidity warnings에 센다(AC4) | [답변 Q4] |
| 비율이 정확히 10%이거나 표시가 "10.0%"로 반올림되는 값 | 판정은 반올림 전 값의 정확한 십진 값 비교(4장 머리말)로 한다. 정확히 10%는 강조하지 않고, 9.96%처럼 "10.0%"로 보이는 값은 강조한다(EX13, EX14) | [답변 Q15], [답변 Q26] |
| `tvl`, `avail`의 소수 자릿수가 12자리를 넘음 | 자르거나 반올림하지 않은 정확한 십진 값으로 합산하고 경고선과 비교한다. 반올림은 표시할 때 한 번만 한다(4장 머리말, EX20) | [답변 Q31] |
| 비율 표시가 소수 1자리로 나누어떨어지지 않음 | 정확한 몫을 소수 1자리에서 한 번 절반 올림한다(AC18, EX19) | [답변 Q30] |
| 검색어 앞뒤에 공백 | FND-001 R23 `matchText`대로 앞뒤 공백을 지운 뒤 포함 여부를 판정한다. 공백만 있는 검색어는 거르지 않는다(AC7, EX17) | [답변 Q27] |
| 검색어나 데이터에 HTML 특수 문자(`<`, `&`, `"`) | 글자 그대로 보이고 HTML로 해석되지 않는다 | [코드] CLAUDE.md "반드시 `esc()`를 거친다", web/lib/format.js `esc` |
| 권한 없음: `lp` 역할 | 이 화면에 들어올 수 없다. 메뉴와 화면 접근 제어는 FND-001이 제공한다 | [기획] 공통 문서 4장 "`lp` 역할은 LP Console만 본다" |
| `ops`, `appr`, `co` 역할별 버튼 노출 | 세 역할 모두 [Export CSV]와 [+ Register vault]가 보인다(AC32) | [답변 Q8] |
| New deposits, Exposed 칸 누름 | 이동하지 않고 값도 바뀌지 않는다(AC23). 스위치는 `disabled`라 Tab 포커스를 받지 않는다(AC30) | [기획] 이번 범위, [답변 Q19] |
| 선택 상자나 Status 체크박스 값을 바꾼 뒤 | 거른 결과는 AC8–AC10대로 바뀌고, 결과 영역만 다시 그려 포커스가 바꾼 컨트롤에 남는다(AC35) | [기획] 프로토타입 `render()`, [답변 Q17] |
| 고른 Curator 또는 Exposed 값이 데이터가 바뀌어 선택지에서 빠짐 | 선택 상자와 거르기 모두 "All"로 본다(AC48) | [답변 Q36] |
| 볼트가 매우 많음 | 페이지 나눔이나 최대 행 수 없이 모두 한 표에 그린다. 표 제목의 건수는 거른 뒤 보이는 건수다(AC12) | [기획] 프로토타입은 모든 볼트를 한 표에 그림, [답변 Q22] |
| 대상 스펙(EARN-003, EARN-004)이 아직 구현되지 않음 | 행 이동(AC24, AC25)은 주소 이동까지만 판정하고, 대상이 없으면 FND-001의 "Not built yet." 자리가 보인다. Register vault 모달은 열지 않는다(AC27) | [답변 Q21], [코드] web/lib/route.ts `ADMIN_MENU`의 `earn`, `SCREENS.vault` |
| 외부 호출 실패 | 1단계는 레포 안 데이터 모듈만 읽고 외부 호출이 없다 | [기획] 공통 문서 7장 "실제 체인 조회와 백엔드 연동은 이번 범위 밖" |
| 중복 요청 | 이 화면은 데이터를 바꾸거나 승인 요청을 만들지 않는다. [Export CSV]는 첫 누름에서 `disabled`가 되어 빠르게 두 번 눌러도 한 번만 처리하고, 누른 때부터 3200ms가 지나면 다시 누를 수 있다(AC38, AC39). 그 사이 화면을 다시 그려도 막힌 상태로 그리고, 다른 토스트가 표시 시간을 다시 세도 3200ms에 푼다(AC42, AC43). [+ Register vault]는 누를 때마다 아무 일도 일어나지 않는다(AC27). 모달 연결 뒤의 중복 동작은 EARN-003이 정한다 | [기획] 이번 범위, 공통 문서 3장 "스펙 사이의 경계", [답변 Q20], [답변 Q25], [답변 Q28], [답변 Q32] |
| Vault 칸 `id` 링크를 수정 키(Ctrl, Cmd, Shift)와 함께 또는 가운데 버튼으로 누름 | 현재 탭은 이동하지 않고 브라우저 기본 동작만 일어난다(AC41). Alt, 수정 키 둘 이상, macOS의 Ctrl 클릭도 브라우저 기본 동작에 맡긴다(AC45). 수정 키 없는 왼쪽 클릭은 행 클릭과 겹치지 않고 한 번만 이동한다(AC40) | [답변 Q29], [답변 Q34] |
| 링크 밖 행 영역을 수정 키(Ctrl, Cmd, Shift, Alt)와 함께 왼쪽 버튼으로 누름 | 수정 키를 보지 않고 현재 탭을 Vault Detail 주소로 옮긴다(AC46). 가운데 버튼으로 누르면 현재 탭을 옮기지 않는다(AC51) | [답변 Q34], [답변 Q42] |
| 검색 칸에 IME 조합 입력, 500자 초과 입력 | 조합 중에는 거르지 않고 `compositionend` 뒤에 거른다(AC36). 500자를 넘게 입력할 수 없다(AC37) | [답변 Q18] |
| 필터를 바꾼 뒤 메뉴 이동, 뒤로 가기, 새로 고침 | 필터가 처음 상태로 돌아간다(AC34) | [답변 Q10] |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 입력 계약: 볼트 데이터(`SAMPLE.vaults`, 나중에 백엔드 응답)의 형식을 누가 보장하는가? (가) 앞단(데이터 모듈 또는 백엔드 응답 스키마 검증)이 5장 형식을 보장하고 이 화면은 형식이 맞는 입력만 받는다, (나) 이 화면이 처리한다 — 예: 숫자가 아니거나 없는 값은 "—"로 보이고 합계와 경고 판정에서 뺀다. (가)면 어디서 검증하는지도 적어 주세요. (나)면 다음 경우의 동작도 정해 주세요: 음수(`fmt`가 "-0.0"을 만들 수 있음), `avail` > `tvl`(비율 100% 초과), 같은 `id`의 볼트 둘, 불리언이 아닌 `newDep`·`exposed`·`curatorChanged`, Status 고정 목록 밖의 `status` 값(All에서만 보임), 대소문자나 앞뒤 공백만 다른 `curator` 값(선택지를 합치는지) — D2에서 정한 부분((가)면 전체, (나)면 나열된 경우가 남는다): (가) 앞단이 보장한다. 형식 검증 위치는 web/data/ 모듈 경계(나중에 백엔드 응답 스키마 검증)로 하고, 화면은 형식이 맞는 입력만 받는다. 화면 스펙에서 형식 이탈 처리는 범위 밖이다. | D2대로 (가)이므로 (나)에 나열한 경우는 이 화면에서 다루지 않는다. 형식 검증은 web/data/ 모듈 경계에서 한다. (테스트 판단: Claude) (반영: 5.1) |
| Q2 | Status 필터: 화면 설명은 "Active · Closed to New Deposits · Deactivated (복수 선택)", 프로토타입은 All을 포함한 단일 선택 상자다. 어느 쪽인가? 복수 선택이면 처음 상태(아무것도 고르지 않음 = 전체인지)와 컨트롤 형태를 정해 주세요 — D1에서 정한 부분(단일 및 복수 선택(복수면 컨트롤 형태가 남는다)): 범위(그 요소가 1단계에 있는지)는 공통 문서 2장(1단계 화면에 없는 요소는 2단계)을 따른다. 1단계에 있는 요소의 동작·값이 본문과 프로토타입에서 다르면 본문을 따른다. | 복수 선택이다(D1, 본문 우선). 컨트롤은 Status 묶음 안의 체크박스 3개(Active, Closed to New Deposits, Deactivated 순서, id est-active, est-closed, est-deactivated)로 두고, 처음에는 아무것도 고르지 않으며 아무것도 고르지 않으면 전체, 하나 이상이면 고른 값 중 하나와 같은 볼트만 남긴다. (테스트 판단: Claude) (반영: R14, AC5, AC6, AC9, 5.2, EX8, EX10, EX15) |
| Q3 | 유동성 경고선: 화면 설명은 "경고선(config)", 프로토타입은 10% 고정(`avail/tvl<0.1`)이다. 값은 10%인가? 설정값이라면 어느 데이터 필드(예: `SAMPLE.globals`의 새 필드)에 두고, 누가 바꾸는가(Lending Settings 화면 포함 여부)? 판정은 "미만"이 맞는가? | 경고선은 10%이고 판정은 미만이다. 값은 web/data/의 공통 상수(LIQ_WARN_PCT = 10)로 두고 바꾸는 화면은 1단계에 두지 않는다. (테스트 판단: Claude) (반영: R7, 4장 머리말, AC4, AC19, AC20, 5장 상수 추가, EX2, EX4) |
| Q4 | 가용 유동성이 0인 볼트(`tvl` > 0, `avail` = 0): 프로토타입은 요약 Liquidity warnings에는 세고 행 강조는 하지 않는다(`pct&&pct<10`). 행도 강조해야 하는가? | 행도 강조한다. 요약과 행 강조는 같은 판정(tvl > 0 이고 avail×100 < tvl×경고선, D4 정수 비교)을 쓴다. (테스트 판단: Claude) (반영: R7, AC4, AC19, 6장 `avail` 0 행, EX12) |
| Q5 | 유동성 경고 행의 색 외 표시: 프로토타입은 경고 색과 굵은 글자만 쓰지만 레포 지침은 색만으로 상태를 구분하지 말라고 한다. 어떤 글자나 배지를 함께 보이는가(예: Available liquidity 칸에 "Low" 배지)? | (a) 글자나 배지를 더한다. 선택 행은 막대+배경과 aria-selected로 보인다. (공통 결정 D35, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC19. 문구와 위치는 Q23) |
| Q6 | New deposits, Exposed 열의 표시 형태와 승인 대기 표시: (1) 이 스펙에서는 조작하지 않으므로 비활성 스위치로 보일지, "On"/"Off" 글자로 보일지? (2) 프로토타입은 같은 볼트에 검토 중인 요청(`requests`의 `status` "In Review", `target` = 볼트 `id`)이 있으면 두 스위치를 잠그고 New deposits 옆에 "Pending"을 보인다. 이 표시를 이 스펙에서 만드는가, EARN-002에서 만드는가? — D18에서 정한 부분((1)): (가)+(나) 토글은 role="switch"와 aria-checked에 보이는 글자 On/Off를 더한다. 보기 선택 버튼·칩은 aria-pressed를 쓴다. 선택된 칩을 다시 눌러도 선택을 유지한다. — D47에서 정한 부분((2)): 목록 스펙(EARN-001, MKT-001)이 토글 모양과 잠금 표시를 만든다. 토글 스펙 구현 전에는 비활성 스위치에 On/Off 글자를 보인다. 잠기면 disabled에 "Pending" 글자를 칸마다 한 번 보이고, 요청 번호는 보이지 않는다. | 남은 부분 없음: 이 스펙이 role="switch" 스위치(보이는 글자 On/Off)와 잠금 표시(disabled + "Pending")를 만든다(D18, D47). 스위치 id는 EARN-002 AC30과 같은 vdep-{볼트 id}, vexp-{볼트 id}로 둔다. (테스트 판단: Claude) (반영: R9, AC22, AC30, AC31, 5장 읽는 필드, 5.2, EX3, EX16) |
| Q7 | Export CSV 파일 내용: 프로토타입은 알림 "CSV exported — current filter"만 띄운다. (1) 열 목록과 순서(표의 10열과 같은지, 주소 전체나 `id`를 따로 넣는지) (2) 값 형식(화면 표시 문자열 "12.4M"인지, 원래 수치 12.4인지, 단위) (3) 머리 행 유무 (4) 파일 이름 (5) 내보낸 뒤 알림을 보일지와 문구 (6) 거른 결과가 0건일 때 머리 행만 있는 파일을 내려받는지, 버튼을 막는지 | 토스트("CSV exported")만 보인다(프로토타입). 실제 파일 생성은 1단계 범위 밖이다. (공통 결정 D34, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: 0장 범위에서 뺀 것, 2장, R11, AC26, 5장 CSV 파일 형식. 알림 문구는 Q24) |
| Q8 | 역할별 버튼 노출: [+ Register vault]와 [Export CSV]를 `ops`, `appr`, `co` 모두에게 보이는가? 프로토타입은 역할과 관계없이 보인다 | (가) 모든 Admin 역할(ops, appr, co)에 허용한다(프로토타입). (공통 결정 D8, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC32, 6장 역할별 버튼 행) |
| Q9 | 볼트가 없거나 필터 결과가 0건일 때 표에 안내 문구를 보이는가? 보인다면 문구는? | FND-001 표 부품의 빈 표 표시("No results")를 따른다. (공통 결정 D37, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC33, 6장 빈 목록 행, EX8) |
| Q10 | 필터 상태 유지: Vault Detail에 갔다가 돌아오거나 다른 메뉴에 갔다 오면 검색어와 필터 값을 유지하는가, 처음 값(All, 빈 검색어)으로 돌리는가? 새로 고침 뒤는? | (나) 메뉴를 누르면 필터·선택을 초기화하고, 주소에 담긴 탭만 복원한다. (공통 결정 D15, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC34, 6장 필터 유지 행) |
| Q11 | 정책 §4.4 "미등록 마켓 배분 시 경고": Curator changed 배지처럼 이 목록에도 경고를 보이는가? 보인다면 판정 기준(예: `alloc`의 마켓이 `markets`에서 Active가 아님)과 배지 문구는? 예시 데이터에는 이 판정용 필드가 없다 | 보이지 않는다. 1단계 화면에 없는 요소라 2단계로 본다(D1, 공통 문서 2장). (테스트 판단: Claude) (반영: 0장 범위에서 뺀 것, 2장 제외) |
| Q12 | [결정 대기] 인출 가용액 초과분 처리(대기열 없음 vs FSRA 시연 7-B 접수 · 재시도): 이 목록 화면(Available liquidity 표시, 경고 판정)에 영향이 있는가? 없으면 "영향 없음"으로 답해 주세요 — D3에서 정한 부분(인출 가용액 초과분): (가) 결정 전까지 현재 예시 데이터·프로토타입 값과 문구로 1단계를 개발한다. | 영향 없음. 이 화면은 현재 예시 데이터의 avail을 그대로 보인다(D3). (테스트 판단: Claude) (반영: 0장 범위에서 뺀 것) |
| Q13 | TVL 값: 화면 설명은 "TVL = DAP 예치액 — 따로 표시하지 않음"인데 예시 데이터는 `tvl`(12.4, 3.1)과 `dapAmt`(3.6, 0.61)가 다르다. Total TVL, 행의 TVL, 유동성 비율(`avail / TVL`)에 `tvl`을 쓰는가(프로토타입, "USDC 15.5M"), `dapAmt`를 쓰는가("USDC 4.2M")? 예시 데이터가 잘못된 것이라면 어느 값을 고쳐야 하는가? | tvl을 쓴다(프로토타입과 1단계 화면의 "USDC 15.5M"). "TVL = DAP 예치액"은 DAP 예치액을 따로 표시하지 않는다는 뜻으로 보고, 예시 데이터는 고치지 않으며 dapAmt는 이 화면에서 읽지 않는다. (테스트 판단: Claude) (반영: AC2, 4.1 머리말, 5장 읽는 필드, 0장 기획 문서 안에서 서로 다른 곳) |
| Q14 | 기획 문서 EARN-01 정책 "고객 앱 목록 = Exposed ON · Deactivated 아님": 이 목록에 볼트가 고객 앱에 보이는지를 표시하는가(예: 열이나 배지), 고객 앱 쪽 규칙이라 이 화면에는 아무것도 하지 않는가? | 이 화면에는 아무것도 하지 않는다. 고객 앱 노출 규칙은 고객 앱 쪽 규칙이라 이 레포 범위 밖이다(EARN-002와 같음). (테스트 판단: Claude) (반영: 0장 범위에서 뺀 것, 2장 제외) |
| Q15 | 유동성 경고 비교 방식: 요약(AC4)은 `avail / tvl < 0.1`, 행 강조(AC19)는 `pct = avail / tvl × 100 < 10`이라 부동소수 때문에 정확히 10%에서 결과가 갈린다(`avail` 0.3, `tvl` 3이면 요약에 세지만 행은 강조 안 됨, 칸에는 "10.0%"). (가) 판정 식 하나를 요약과 행이 함께 쓴다 (나) 표시 자릿수(소수 1자리)로 반올림한 값으로 판정한다 (다) 정수(bp 등)로 바꿔 비교한다 (라) 프로토타입대로 둔다. 함께: `pct` 9.96처럼 "10.0%"로 보이는 값이 강조되어도 되는가? | B22를 API가 없는 화면 계산에도 적용한다. (다) 금액은 USDC 최소 단위(소수 6자리) 정수로 계산하고, 비율 경계는 곱셈으로 바꿔 정수끼리 비교한다(예: debt×100 ≥ value×LLTV). 반올림은 표시할 때 한 번만 한다. (공통 결정 D4, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: 4장 머리말, AC4, AC19, AC20, 6장 비율 10% 행, EX13, EX14) |
| Q16 | Total TVL 합계 계산: 공통 기준 B22("금액과 수량은 부동소수로 계산하지 않는다")는 "API가 있는 변경" 절에 있다. 이 화면의 TVL 합계(백만 USDC)에 적용하는가? (가) 적용하지 않고 프로토타입대로 더한 뒤 fmt로 반올림 (나) 정수 단위(예: 1/100 백만 USDC, USDC 최소 단위)로 바꿔 더한다 | B22를 API가 없는 화면 계산에도 적용한다. (다) 금액은 USDC 최소 단위(소수 6자리) 정수로 계산하고, 비율 경계는 곱셈으로 바꿔 정수끼리 비교한다(예: debt×100 ≥ value×LLTV). 반올림은 표시할 때 한 번만 한다. (공통 결정 D4, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: 4장 머리말, AC2, EX13, EX14) |
| Q17 | 선택 상자(Curator, Status, Exposed) 값을 바꾼 뒤 포커스: (가) 바꾼 선택 상자로 되돌린다 (나) 복원하지 않는다(키보드 사용자가 포커스를 잃음, B13과 충돌 가능) (다) 표만 다시 그려 필터 컨트롤을 유지한다 | (나) 입력 칸은 다시 그리지 않고 결과 영역만 바꾼다. 조합 중에는 거르지 않고 compositionend 뒤에 거른다. 선택 상자 변경 뒤에는 표만 다시 그려 포커스가 그대로 남는다. (공통 결정 D33, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC35, 6장 선택 상자 행) |
| Q18 | 검색 칸 입력: (1) 한글 같은 글자 조합 입력(IME) 중에도 한 글자마다 다시 거르는가, 조합이 끝난 뒤에 거르는가, 조합 입력은 대상 밖으로 두는가? (2) 검색어 최대 길이를 두는가? — D9에서 정한 부분((2)): 상한 500자(JS length), 입력 칸 maxlength로 더 입력하지 못하게 막는다. 줄바꿈은 공백 하나로 바꿔 저장한다. — D33에서 정한 부분((1)): (나) 입력 칸은 다시 그리지 않고 결과 영역만 바꾼다. 조합 중에는 거르지 않고 compositionend 뒤에 거른다. 선택 상자 변경 뒤에는 표만 다시 그려 포커스가 그대로 남는다. | 남은 부분 없음: (1) 조합 중에는 거르지 않고 compositionend 뒤에 거르며(D33), (2) maxlength 500으로 막는다(D9). (테스트 판단: Claude) (반영: AC7, AC36, AC37, 6장 IME 행) |
| Q19 | 키보드와 조작하지 않는 컨트롤: (1) New deposits, Exposed 칸을 `disabled`(Tab으로 가지 않음), `aria-disabled`(포커스는 가고 눌러도 동작 없음), 컨트롤이 아닌 글자 중 무엇으로 두는가? (2) 행을 링크로 두어 Enter로만 여는가, 버튼 역할로 두어 Enter와 Space로 여는가(AC25의 Enter는 추정)? 포커스 가는 토글이 행 안에 있으면 중첩 상호작용 요소가 되는 것도 함께 정해 주세요 — D6에서 정한 부분((1)): (가) disabled 속성. 비활성 이유가 있으면 옆에 짧은 글자(예: Pending)를 함께 보여 색만으로 구분하지 않는다. — D21에서 정한 부분((2)): (나) ID 칸을 링크로 둔다(Tab, Enter). 행 클릭은 마우스용 보조로 두고, 행 안 버튼의 클릭·Enter는 행 이동을 일으키지 않는다. | 남은 부분 없음: (1) disabled 스위치(D6), (2) Vault 칸의 볼트 id를 링크로 두어 Tab·Enter로 연다(D21). 행(tr) 자체는 포커스를 받지 않아 링크와 스위치가 중첩 상호작용 요소가 되지 않고, Space로 행을 여는 동작은 두지 않는다. (테스트 판단: Claude) (반영: R10, AC15, AC23, AC25, AC30, 6장 New deposits 칸 행) |
| Q20 | Export CSV 세부(Q7 외): (1) 쉼표, 따옴표, 줄바꿈이 든 값을 RFC 4180식 따옴표로 감싸는가 (2) 인코딩과 BOM(주소의 "…" U+2026이 있음) (3) `=`, `+`, `-`, `@`로 시작하는 값 앞에 `'`를 붙이는가 (4) 빠르게 두 번 누르면 파일 2개를 내려받는가 (5) 데이터 행 순서가 표와 같은가(AC26의 순서는 추정) — D13에서 정한 부분((4) CSV 연타): (a)+(b) 첫 누름에서 버튼을 비활성으로 두고 모달을 닫아 한 번만 반영한다. 요청은 한 건, seq.req는 1만 증가한다. — D34에서 정한 부분((1)~(3)(5)): 토스트("CSV exported")만 보인다(프로토타입). 실제 파일 생성은 1단계 범위 밖이다. | 파일을 만들지 않으므로 (1)~(3)(5)는 해당 없다(D34). (4) 연타는 D13대로 한 번만 처리해 토스트 "CSV exported"가 한 번만 보인다. (테스트 판단: Claude) (반영: AC26, AC38, 6장 중복 요청 행. 알림 문구는 Q24) |
| Q21 | 선행 스펙 미구현: 지금 `web/app.js`의 `MENU`에 Earn이 없고 FND-001, EARN-003, EARN-004 스펙과 구현이 없다. (가) 선행 스펙이 구현될 때까지 이 스펙을 구현하지 않는다 (나) 이 스펙이 임시 연결을 둔다(메뉴 항목, 행 이동 주소, 빈 모달) — 이때 AC1, AC24, AC27의 판정 기준(주소, 요소)도 정해 주세요 (다) 화면 함수와 단위 테스트까지만 하고 AC1의 진입, AC24, AC27은 이번에 판정하지 않는다 | (나)+(다) 대상 화면으로 가는 버튼·행은 주소 이동까지만 하고(대상이 없으면 FND-001의 "Not built yet."), 대상 스펙의 모달은 열지 않는다. 이 스펙의 AC는 이동 요청까지만 판정하고 나머지는 대상 스펙에서 판정한다. (공통 결정 D16, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: 2장, R10, R12, AC24, AC27, 6장 대상 스펙 미구현 행. 버튼 누른 뒤 동작은 Q25) |
| Q22 | 볼트가 매우 많을 때: 페이지 나눔, 최대 행 수, 표 높이 제한을 두는가, 모두 한 표에 그리는가? 둔다면 표 제목 "Vaults · k"의 k는 전체 건수인가 보이는 건수인가? | 모두 한 표에 그린다(1단계). 제목 건수는 필터 뒤 보이는 건수다. (공통 결정 D19, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: 6장 볼트가 매우 많음 행) |
| Q23 | 유동성 경고 행의 색 외 표시(Q5 답 "글자나 배지를 더한다"의 세부): 글자와 배지 중 무엇인가, 문구는 무엇인가(예: "Low"), 어디에 두는가(예: Available liquidity 칸 안)? | 배지다. Available liquidity 칸 안, 금액·비율 글자 뒤에 FND-001 공통 배지(경고 톤)로 "Low"를 보인다. 경고가 아닌 행에는 배지를 두지 않는다. (테스트 판단: Claude) (반영: AC19, AC20, EX4, EX12, EX14) |
| Q24 | Export CSV 알림 문구: Q7, Q20 답은 토스트 문구를 "CSV exported"라 하고 "(프로토타입)"이라 덧붙였는데, 프로토타입 문구는 "CSV exported — current filter"다. 어느 문구를 보이는가? | 프로토타입 문구 "CSV exported — current filter"를 보인다. Q7, Q20 답의 "(프로토타입)" 표기를 근거로 프로토타입 문구를 따른다. (테스트 판단: Claude) (반영: AC26, EX18, 0장 기획 문서 안에서 서로 다른 곳) |
| Q25 | [+ Register vault]를 누른 뒤 동작: Q21 답은 대상 스펙(EARN-003)의 모달을 열지 않는다고 정했으나 버튼을 누르면 무엇이 일어나는지 정하지 않았다. (가) 아무 일도 없다 (나) 버튼을 비활성(`disabled`)으로 둔다 (다) 안내 토스트를 보인다(문구 포함) (라) 그 밖. 이 스펙에서 판정할 기준도 함께 정해 주세요 | (가) 아무 일도 없다. 버튼은 보이고 누를 수 있지만 모달, 주소 변경, 토스트가 모두 없다. 판정: 누른 뒤 `location.hash`가 그대로이고 모달과 토스트가 생기지 않는다. 모달 연결은 EARN-003이 한다. (테스트 판단: Claude) (반영: AC27, 6장 중복 요청 행) |
| Q26 | (검토 spec-review 4-1, spec-review-2 4-1) 정수 비교의 단위와 방식: 백만 USDC 단위 값(`tvl`, `avail`)을 어떤 배율로, 어떤 정수 형식으로 바꾸어 비교·합산하는가? | DASH-001과 같게 한다. 값을 소수 12자리까지의 정확한 십진 값(BigInt 정수 × 10^-12, `web/lib/dashboard.ts`의 십진 도우미를 함께 쓴다)으로 바꾸어 합산과 경고선 비교를 하고, 반올림은 표시할 때 한 번만 한다. (테스트 판단: Claude) (반영: 4장 머리말, AC2, AC4, AC19, 6장 비율 10% 행) (Q31 답변으로 일부 철회) |
| Q27 | (검토 spec-review 4-2) 검색어 앞뒤 공백: 6장은 지우지 않는다고 했으나 FND-001 R23의 `matchText`는 `trim()` 뒤 비교한다. 어느 쪽인가? | FND-001 R23(`matchText`)을 따라 앞뒤 공백을 지우고 비교한다. 6장의 해당 행도 이에 맞춘다. (테스트 판단: Claude) (반영: AC7, 6장 검색어 공백 행, EX17) |
| Q28 | (검토 spec-review 4-3, spec-review-2 4-5) AC38 Export CSV 연타의 처리 방식과 판정 기준 | D13대로 첫 누름에서 버튼을 `disabled`로 두고 토스트가 사라지면 다시 누를 수 있게 한다. 판정: 첫 누름 직후 버튼이 `disabled`이고, 연달아 두 번 눌러도 토스트 표시가 한 번만 일어난다. (테스트 판단: Claude) (반영: AC38, AC39, 6장 중복 요청 행, EX18) (Q32 답변으로 일부 철회) |
| Q29 | (검토 spec-review 4-4, spec-review-2 4-6) Vault 칸 `id` 링크를 누를 때 행 클릭과의 관계, 수정 키(Ctrl/Cmd/Shift) 클릭 | 링크 클릭은 이동을 한 번만 일으킨다(행 클릭으로 다시 이동하지 않아 이력 항목은 하나). 수정 키와 함께 누르거나 가운데 버튼으로 누르면 브라우저 기본 동작(새 탭 등)만 따르고 현재 탭은 이동하지 않는다. (테스트 판단: Claude) (반영: AC40, AC41, 6장 수정 키 행) |
| Q30 | (검증 스펙 질문 1, 정합 스펙 질문 1, dev-notes 구현에서 정한 사항) AC18의 비율 표시 fmt(`pct`, 1)에서 `pct`를 무엇으로 계산하고 어떻게 반올림하는가? (가) 부동소수 `avail / tvl × 100`을 `fmt`로 반올림 (나) 정확한 십진 값(4장 머리말)으로 나눠 소수 1자리에서 한 번 반올림. 결과가 갈리는 입력: `avail` 0.29, `tvl` 4 → (가) "7.2%", (나) "7.3%". (나)면 나누어떨어지지 않는 몫의 반올림 규칙(절반 올림인지)도 정해 주세요 (현재 구현: (나). `web/lib/earn.ts` `pctText`가 정확한 유리수로 구해 소수 1자리에서 절반 올림한다. 검증 테스트도 이 방식을 기준값으로 쓴다) | 현재 구현대로 (테스트 판단: Claude) (반영: 4장 머리말, AC18, 6장 비율 표시 행, EX19) |
| Q31 | (검증 스펙 질문 2) 소수 12자리를 넘는 `tvl`, `avail` 값(예: 0.1234567890123)을 입력 계약(5.1) 밖의 형식 이탈로 보는가, 이 화면이 다루는가? 다룬다면 12자리에서 자르는지, 반올림하는지, 자르지 않고 계산하는지 정해 주세요 (현재 구현: 자르지 않은 정확한 십진 값으로 합산·비교한다(`web/lib/dashboard.ts` `dec`)) | 현재 구현대로 (테스트 판단: Claude) (반영: 4장 머리말, 5.1, 6장 소수 자릿수 행, EX20, 0장 Q26 줄) |
| Q32 | (검증 스펙 질문 3, 정합 스펙 질문 2, 변이 web/app.ts:594:17 "나", dev-notes 구현에서 정한 사항) [Export CSV]가 `disabled`인 동안의 버튼 상태: (1) 그 사이 화면을 다시 그리면(역할 바꿈, 다른 메뉴에 갔다 돌아옴) 버튼을 계속 막는가, 켜진 채로 그리는가? (2) 그 사이 다른 토스트가 알림을 바꿔 써서 표시 시간을 다시 세면 버튼은 언제 켜지는가(첫 누름부터 3200ms인지, 마지막 토스트가 사라질 때인지)? (현재 구현: 누른 때부터 3200ms 동안 다시 그려도 막힌 상태로 그리고, 다른 토스트와 관계없이 3200ms에 푼다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC39, AC42, AC43, 6장 중복 요청 행) |
| Q33 | (검증 스펙 질문 4) 키보드(Enter, Space)로 [Export CSV]를 눌러 버튼이 `disabled`가 되면 포커스를 어디에 두는가? 비활성 이유를 알리는 글자를 보이는가(보인다면 문구와 위치)? (현재 구현: 포커스를 옮기지 않고, 비활성 이유 글자는 없다. 알림 토스트만 보인다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC44) |
| Q34 | (검증 스펙 질문 5, 정합 스펙 질문 3) AC40, AC41이 정하지 않은 클릭: (1) `id` 링크의 Alt 클릭, 수정 키 둘 이상, macOS의 Ctrl 클릭 (2) 링크 밖 행 영역을 수정 키(Ctrl, Cmd, Shift, Alt)와 함께 누르거나 가운데 버튼으로 누를 때 현재 탭을 옮기는가? (현재 구현: (1) 링크 클릭은 수정 키 종류와 관계없이 브라우저 기본 동작에 맡긴다 (2) 행 영역 클릭은 수정 키를 보지 않고 현재 탭을 Vault Detail 주소로 옮긴다(코드 확인, 브라우저에서 확인하지 않음)) | 현재 구현대로 (테스트 판단: Claude) (반영: AC45, AC46, 6장 수정 키 행, 6장 행 영역 수정 키 행. 행 영역 가운데 버튼은 Q42) |
| Q35 | (검증 스펙 질문 6, 정합 스펙 질문 5, 변이 web/views/earn.ts:91:139, 111:25, 112:25 "나", dev-notes 구현에서 정한 사항) New deposits, Exposed 스위치의 접근 이름(스크린 리더가 읽는 이름)을 정해 주세요 (현재 구현: `aria-label` "New deposits · <볼트 id>", "Exposed · <볼트 id>". 상태는 `aria-checked`로 알린다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC47) |
| Q36 | (검증 스펙 질문 7, 정합 스펙 질문 4, 변이 web/views/earn.ts:120:72 "나", dev-notes 구현에서 정한 사항) 고른 Curator(또는 Exposed) 값이 데이터가 바뀌어 선택지에서 빠지면 선택 상자와 거르기를 어떻게 하는가? (가) "All"로 본다 (나) 고른 값을 유지해 0건을 보인다 (다) 그 밖 (현재 구현: (가). 선택 상자와 거르기 모두 "All"로 본다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC48, 6장 선택지에서 빠진 값 행) |
| Q37 | (검증 스펙 질문 8, 정합 스펙 질문 5, dev-notes 구현에서 정한 사항) 머리 버튼 [Export CSV], [+ Register vault]의 고정 id를 5.2에 정해 주세요 (현재 구현: `earn-csv`, `earn-register`) | 현재 구현대로 (테스트 판단: Claude) (반영: 5.2) |
| Q38 | (검증 스펙 질문 8, dev-notes 구현에서 정한 사항) Status 체크박스 묶음의 구조: 묶음 이름 "Status"를 어떤 요소로 보이고 체크박스와 글자를 어떻게 잇는가? (현재 구현: `<fieldset>`의 `<legend>Status</legend>` 안에 `<label class="chk"><input type="checkbox" id="est-…">상태 값</label>` 세 개. 다른 세 필터는 `<label for>`) | 현재 구현대로 (테스트 판단: Claude) (반영: AC49) |
| Q39 | (검증 스펙 질문 8, dev-notes 구현에서 정한 사항) AC31의 "Pending" 글자 위치: 스위치와 같은 줄인가, 스위치 아래 줄인가? (현재 구현: 스위치 뒤에 두고 CSS로 스위치 아래 줄에 보인다(1280px에서 표가 가로로 넘치지 않게)) | 현재 구현대로 (테스트 판단: Claude) (반영: AC50) |
| Q40 | (검증 스펙 질문 8, dev-notes 구현에서 정한 사항) AC19의 "그 행이 경고로 강조"의 모양: 행 전체에 배경색을 넣는가, 그 밖의 방법인가? (현재 구현: 행 전체 배경 `--warn-bg`, Available liquidity 칸 글자 `--warn` 색과 굵게) | 현재 구현대로 (테스트 판단: Claude) (반영: AC19) |
| Q41 | 다음 `[추정]` 항목을 현재 구현대로 확정하는가? (1) AC6: Curator 선택지 순서(볼트 목록에서 처음 나온 순서) (2) 5.2: Vault ID / Name 검색 칸 id `eq` (현재 구현: (1) `curatorOptions`가 "All" 뒤에 처음 나온 순서로 중복 없이 둔다 (2) 검색 칸 id `eq`) | 현재 구현대로 (테스트 판단: Claude) (반영: AC6, 5.2, 0장 추정 항목) |
| Q42 | (Q34 답 반영 중 생김) 링크 밖 행 영역을 마우스 가운데 버튼으로 누르면 현재 탭을 Vault Detail 주소로 옮기는가? Q34의 현재 구현 설명은 수정 키만 다루고 가운데 버튼은 다루지 않는다 (현재 구현: `web/app.ts` `onClick`이 `click` 이벤트만 받는다. Chrome은 가운데 버튼에 `click`을 보내지 않으므로 이동하지 않을 것으로 보인다(코드 확인, 브라우저에서 확인하지 않음)) | 현재 구현대로. 가운데 버튼 누름은 현재 탭을 이동시키지 않는다(`click`만 받음). (테스트 판단: Claude) (반영: AC51, 6장 행 영역 수정 키 행) |
