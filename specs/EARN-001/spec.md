# EARN-001: Earn › Vault List

- 상태: 승인
- 기획 문서: docs/planning/earn-vault-list.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 14개, AC 29개, 예시 11행, 미결 질문 22개
- 추정 항목: AC6(Curator 선택지 순서), AC25(행을 키보드로 여는 키, Q19), AC26(CSV 행 순서, Q20), 5.2의 검색 칸 id `eq`, 0장 "범위에서 뺀 것"의 고객 앱 노출 규칙을 뺀 이유(Q14)
- 검토 반영(spec-review.md, spec-review-2.md)
  - Status 선택지를 기획 문서 두 곳이 같은 고정 목록 3개로 AC6, R14에 적었다. 단일·복수 선택만 Q2로 남긴다.
  - AC19, AC20의 조건을 고쳐 `tvl` 0 볼트가 AC20에 들게 하고, `avail` 0 볼트는 Q4로 넘겼다(EX11의 AC20 연결이 맞게 됨).
  - AC3에 요약 Depositors 값의 형식(구분 기호 없음)을 프로토타입대로 적었다.
  - 새 미결 질문 Q13–Q22를 더하고, Q1에 형식 이탈 사례를 보탰다.
  - AC6(Status 단일·복수), AC9, AC19, AC22, AC26은 Q2, Q5, Q6, Q7, Q15, Q19, Q20 답을 받은 뒤 다시 써야 판정할 수 있다.
- 기획 문서 안에서 서로 다른 곳
  - Status 필터: 화면 설명은 "복수 선택", 프로토타입은 단일 선택(`SELECT#est`). 고르지 않고 Q2로 올렸다.
  - 유동성 경고선: 화면 설명은 "경고선(config)", 프로토타입은 10% 고정. Q3으로 올렸다.
  - 가용 유동성 0인 볼트: 프로토타입의 요약 카드는 경고로 세고(`v.tvl&&v.avail/v.tvl<0.1`), 행 강조는 하지 않는다(`pct&&pct<10`). Q4로 올렸다.
  - Export CSV: 범위 목록은 "현재 목록을 CSV로 내보내기", 프로토타입은 알림(`CSV exported — current filter`)만 띄운다. 파일 내용이 정해지지 않아 Q7로 올렸다.
  - 화면 설명은 "TVL = DAP 예치액"이라 하나 예시 데이터는 `tvl`(VLT-001 12.4, VLT-002 3.1)과 `dapAmt`(3.6, 0.61)가 다르다. 어느 값을 쓰느냐에 따라 Total TVL이 "USDC 15.5M"과 "USDC 4.2M"으로 갈리고 유동성 비율도 바뀐다. Q13으로 올렸다. 답이 오기 전까지 본문과 예시는 프로토타입의 `tvl`로 적었다.
  - 요약 경고 판정(`avail / tvl < 0.1`)과 행 강조 판정(`pct < 10`)이 부동소수 때문에 정확히 10%에서 갈린다(예: `avail` 0.3, `tvl` 3). Q15로 올렸다.
  - 프로토타입은 Curator 선택지를 `["All","Steakhouse"]`로 코드에 적었다. 레포 지침(CLAUDE.md "화면 코드에 데이터 값을 직접 적지 않는다")에 따라 데이터에서 만든다(AC6). 예시 데이터에서는 결과가 같다.
- 범위에서 뺀 것
  - New deposits, Exposed 토글 조작: EARN-002 범위
  - Register vault 모달 내용: EARN-003 범위. 버튼과 모달 열기 연결만 다룬다
  - Vault Detail 화면: EARN-004 범위. 행 클릭 이동만 다룬다
  - 화면 틀, 메뉴, 화면 주소, 역할 선택, 공통 부품: FND-001 범위
  - 고객 앱 목록 노출 규칙(Exposed ON · Deactivated 아님): [추정] 고객 앱 쪽 규칙으로 보고 뺐다. 기획 문서는 이 줄을 EARN-01 정책에 두므로, 이 목록에 고객 앱 노출 여부를 보일지 Q14로 올렸다
  - Dashboard 처리 필요(Curator 변경 · 미등록 마켓 배분): Dashboard Needs attention은 2단계(공통 문서 2장)

## 1. 목적

운영자가 Earn 볼트 전체의 TVL, 예치자 수, 유동성 경고를 한눈에 보고, 조건으로 볼트를 찾아 상세 화면으로 들어가거나 목록을 CSV로 내보낼 수 있게 한다.

## 2. 범위

### 포함

- 화면 머리: 제목, [Export CSV], [+ Register vault] 버튼
- 요약 3칸: Total TVL, Depositors, Liquidity warnings
- 검색 필터 4개: Vault ID / Name, Curator, Status, Exposed
- Vault 목록 표(열 10개)와 표시 규칙(숫자 형식, 유동성 경고 강조, 상태 배지, Curator changed 배지)
- New deposits, Exposed 열의 현재 값 표시
- 행 클릭 시 Vault Detail(EARN-004)로 이동
- [Export CSV]로 현재 목록 내보내기
- [+ Register vault]를 누르면 Register vault 모달(EARN-003)이 열리는 연결

### 제외

- New deposits, Exposed 토글 조작과 사유 입력, 승인 요청(EARN-002)
- Register vault 모달의 내용과 동작(EARN-003)
- Vault Detail 화면(EARN-004)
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
| R7 | 가용 유동성 비율이 경고선 아래인 볼트를 강조하고 요약의 Liquidity warnings에 센다 | [기획] 화면 설명 C "경고선(config) 아래면 강조", 프로토타입 `hl-warn` |
| R8 | Status 열은 상태 값을 배지로 보인다 | [기획] 프로토타입 `B(v.status,v.status==="Active"?"ok":"warn")` |
| R9 | New deposits, Exposed 열은 현재 값만 보이며 이 스펙에서는 값을 바꾸지 않는다 | [기획] 이번 범위 "New deposits, Exposed 열은 현재 값만 표시" |
| R10 | 행을 누르면 그 볼트의 Vault Detail(EARN-004)로 이동한다 | [기획] 이번 범위 "행을 누르면 Vault Detail(EARN-004)로 이동", 프로토타입 `go('vault',{id})` |
| R11 | [Export CSV]는 현재 필터가 적용된 목록을 CSV 파일로 내보낸다 | [기획] 이번 범위 "[Export CSV]: 현재 목록을 CSV로 내보내기", 프로토타입 `'CSV exported — current filter'` |
| R12 | [+ Register vault]를 누르면 Register vault 모달(EARN-003)이 열린다 | [기획] 이번 범위 "버튼 위치와 모달이 열린다는 연결만 정한다" |
| R13 | 화면에 예치, 인출 버튼을 두지 않는다 | [기획] 정책 "예치 · 인출은 고객 지시 — Admin 버튼 없음" |
| R14 | 화면의 값과 Curator 선택지는 데이터(`web/data/sample.js`의 `SAMPLE.vaults`, `SAMPLE.requests`)에서 만든다. Status, Exposed 선택지는 기획 문서가 정한 고정 목록이다 | [코드] CLAUDE.md "화면의 값은 `web/data/`에서 받아 그린다", [기획] 화면 설명 B "Status = Active · Closed to New Deposits · Deactivated", 1단계 화면 `SELECT#est`, `SELECT#eex` |

## 4. 수용 기준 (AC)

아래에서 "볼트 목록"은 `SAMPLE.vaults`, "거른 목록"은 R3의 필터를 적용한 결과다. `fmt`는 공통 문서 8장과 `web/lib/format.js`의 `fmt`다. `pct`는 `tvl`이 0이 아니면 `avail / tvl × 100`, 0이면 0이다.

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | Admin Portal 역할 | Earn 화면을 연다 | 제목 "Earn — Vaults"가 보이고, 머리에 글자 "Export CSV" 버튼과 "+ Register vault" 버튼이 이 순서로 있다 | [기획] 1단계 화면 EARN-01 |
| AC2 | R2 | 볼트 목록 n건 | 화면을 연다 | Total TVL 칸의 값은 "USDC " + fmt(모든 볼트 `tvl`의 합, 1) + "M", 보조 글자는 n + " vaults"다. TVL로 쓸 필드는 Q13 답에, 합계 계산 방식(부동소수 여부)은 Q16 답에 따른다 | [기획] 프로토타입 `USDC ${fmt(...reduce(tvl),1)}M`, `${S.vaults.length} vaults` |
| AC3 | R2 | 볼트 목록 | 화면을 연다 | Depositors 칸의 값은 모든 볼트 `dapN`의 합을 천 단위 구분 기호 없이 그대로 쓴 것(예: 1234), 보조 글자는 "All via DAP (deposit gate)"다 | [기획] 프로토타입 `reduce(dapN)`, 화면 설명 A |
| AC4 | R2, R7 | 볼트 목록 | 화면을 연다 | Liquidity warnings 칸의 값은 `tvl`이 0이 아니고 `avail / tvl`이 경고선(Q3) 미만인 볼트 수다. 비교에 쓰는 값과 정밀도는 Q15 답에 따른다 | [기획] 프로토타입 `filter(v=>v.tvl&&v.avail/v.tvl<0.1).length` |
| AC5 | R2 | 필터가 하나 이상 All이 아니거나 검색어가 있음 | 필터를 바꾼다 | 요약 3칸의 값은 필터와 관계없이 AC2–AC4대로 볼트 목록 전체로 계산한 값이다 | [기획] 프로토타입 요약이 `S.vaults`를 쓰고 `list`를 쓰지 않음 |
| AC6 | R3, R14 | 화면을 처음 연다 | 필터를 본다 | 라벨 순서는 "Vault ID / Name", "Curator", "Status", "Exposed"다. 검색 칸은 비어 있고 placeholder는 "Search vault"다. Curator 선택지는 "All"과 볼트 목록 `curator` 값의 중복 없는 목록(처음 나온 순서)이다. Status 선택지는 "All", "Active", "Closed to New Deposits", "Deactivated" 순서의 고정 목록이며 볼트 데이터에 없는 값도 보인다. 단일 선택인지 복수 선택인지는 Q2 답에 따른다. Exposed 선택지는 "All", "On", "Off"다. 선택 상자의 처음 값은 모두 "All"이다 | [기획] 1단계 화면 `<filters>`, `SELECT#est`, 화면 설명 B "Status = Active · Closed to New Deposits · Deactivated", [코드] CLAUDE.md(Curator 선택지를 데이터에서), [추정] Curator 선택지 순서 |
| AC7 | R3 | 검색어 q | 검색 칸에 입력한다 | 볼트의 `id`와 `name`을 이어 붙인 문자열을 소문자로 바꾼 값이 q를 소문자로 바꾼 값을 포함하는 볼트만 남는다. q가 빈 문자열이면 거르지 않는다. 글자를 하나 입력할 때마다 바로 다시 거르고, 입력 칸의 포커스와 커서 위치는 유지된다. 글자 조합 입력(IME) 중의 동작과 최대 길이는 Q18 답에 따른다 | [기획] 프로토타입 `(v.id+v.name).toLowerCase().includes(f.q.toLowerCase())`, `oninput`, `rerenderKeep` |
| AC8 | R3 | Curator 선택값 c | 선택을 바꾼다 | c가 "All"이면 거르지 않고, 아니면 `curator`가 c와 같은 볼트만 남는다 | [기획] 프로토타입 `f.cur==="All"||v.curator===f.cur` |
| AC9 | R3 | Status 선택값 | 선택을 바꾼다 | "All"이면 거르지 않고, 아니면 `status`가 선택값과 같은 볼트만 남는다. 여러 값을 고를 수 있는지와 그때의 규칙은 Q2 답에 따른다 | [기획] 프로토타입 `f.st==="All"||v.status===f.st` |
| AC10 | R3 | Exposed 선택값 | 선택을 바꾼다 | "All"이면 거르지 않고, "On"이면 `exposed`가 true인 볼트만, "Off"이면 false인 볼트만 남는다 | [기획] 프로토타입 `f.ex==="All"||(f.ex==="On")===v.exposed` |
| AC11 | R3 | 둘 이상의 필터 값이 있음 | 화면을 본다 | 모든 필터 조건을 동시에 만족하는 볼트만 남는다 | [기획] 프로토타입 `&&`로 이은 조건 |
| AC12 | R4 | 거른 목록 k건 | 화면을 본다 | 표 제목은 "Vaults · " + k다 | [기획] 프로토타입 `Vaults · ${list.length}` |
| AC13 | R4 | 화면을 연다 | 표 머리를 본다 | 열 제목이 "Vault", "Curator", "TVL", "Available liquidity", "APY", "Min deposit", "Depositors", "New deposits", "Exposed", "Status" 순서로 10개다 | [기획] 1단계 화면 표, 프로토타입 `table([...])` |
| AC14 | R4 | 거른 목록 | 표를 본다 | 볼트 한 건이 한 행이고, 행 순서는 볼트 목록의 순서와 같다 | [기획] 프로토타입 `S.vaults.filter(...).map(...)`(정렬 없음) |
| AC15 | R5 | 볼트 한 건 | 행의 Vault 칸을 본다 | 첫 줄에 `name`, 둘째 줄에 `id` + " · " + `addr`가 보인다 | [기획] 프로토타입 `${esc(v.name)}<br>${v.id} · ${v.addr}` |
| AC16 | R5 | `curatorChanged`가 true인 볼트 | 행의 Vault 칸을 본다 | 셋째 줄에 글자 "Curator changed" 배지(경고 톤)가 보인다. `curatorChanged`가 false이거나 없으면 배지가 없다 | [기획] 프로토타입 `v.curatorChanged?B("Curator changed","warn"):""` |
| AC17 | R6 | 볼트 한 건 | 행을 본다 | Curator 칸 = `curator`, TVL 칸 = fmt(`tvl`, 1) + "M", APY 칸 = fmt(`apy`, 2) + "%", Min deposit 칸 = fmt(`min`, 0), Depositors 칸 = `dapN` 값 그대로다 | [기획] 프로토타입 `fmt(v.tvl,1)M`, `fmt(v.apy)%`, `fmt(v.min,0)`, `v.dapN` |
| AC18 | R6 | 볼트 한 건 | Available liquidity 칸을 본다 | 값은 fmt(`avail`, 2) + "M · " + fmt(`pct`, 1) + "%"다 | [기획] 프로토타입 `${fmt(v.avail,2)}M · ${fmt(pct,1)}%` |
| AC19 | R7 | `tvl`과 `avail`이 0보다 크고 `pct`가 경고선(Q3) 미만인 볼트. `tvl` > 0, `avail` = 0인 볼트는 Q4 답에 따른다. 비교 방식은 Q15 답에 따른다 | 행을 본다 | 그 행과 Available liquidity 칸이 경고로 강조되고(경고 색, 굵은 글자), 색 외에 Q5 답의 글자나 배지가 함께 보인다 | [기획] 프로토타입 `pct&&pct<10?"hl-warn"`, `t-warn b`, [코드] CLAUDE.md "색만으로 상태를 구분하지 않고" |
| AC20 | R7 | `pct`가 경고선 이상인 볼트, 또는 `tvl`이 0인 볼트 | 행을 본다 | 그 행과 Available liquidity 칸에 경고 강조와 경고 표시가 없다 | [기획] 프로토타입 `pct&&pct<10`, `v.tvl?...:0` |
| AC21 | R8 | 볼트 한 건 | Status 칸을 본다 | `status` 값이 글자인 배지가 보이고, "Active"면 정상(ok) 톤, 그 밖의 값이면 경고(warn) 톤이다 | [기획] 프로토타입 `B(v.status,v.status==="Active"?"ok":"warn")` |
| AC22 | R9 | 볼트 한 건 | New deposits, Exposed 칸을 본다 | New deposits 칸은 `newDep`이 true면 켜짐, false면 꺼짐을 보이고, Exposed 칸은 `exposed` 값으로 같게 보인다. 켜짐과 꺼짐은 색 외의 방법으로도 구분된다. 보이는 형태는 Q6 답에 따른다 | [기획] 프로토타입 `sw ${v.newDep?"on":""}`, `sw ${v.exposed?"on":""}`, [코드] CLAUDE.md "색만으로 상태를 구분하지 않고" |
| AC23 | R9 | 볼트 한 건 | New deposits 칸이나 Exposed 칸을 마우스나 키보드로 누른다 | 화면 이동이 일어나지 않고, 볼트 데이터와 승인 요청 목록이 바뀌지 않는다 | [기획] 프로토타입 `onclick="event.stopPropagation()"`, 이번 범위 "현재 값만 표시" |
| AC24 | R10 | 볼트 한 건 | New deposits, Exposed 칸 밖의 행 영역을 누른다 | 그 볼트 `id`를 대상으로 한 Vault Detail 화면(EARN-004, 시뮬레이터 route `vault`)으로 이동한다. 화면 주소 형식은 FND-001이 정한다 | [기획] 프로토타입 `go('vault',{id:'${v.id}'})` |
| AC25 | R10 | 볼트 한 건 | 키보드로 행에 포커스를 옮기고 Enter를 누른다 | AC24와 같이 그 볼트의 Vault Detail로 이동한다. 행의 요소 종류와 Enter 외의 키는 Q19 답에 따른다 | [코드] specs/_baseline.md B13, [추정] Enter 키 |
| AC26 | R11 | 거른 목록 k건 | [Export CSV]를 누른다 | CSV 파일 1개가 내려받아지고, 데이터 행은 거른 목록의 k건이 표와 같은 순서로 들어 있다. 열, 값 형식, 파일 이름, 알림 여부는 Q7 답에, 이스케이프, 인코딩, 수식 문자, 연타는 Q20 답에 따른다 | [기획] 이번 범위 "현재 목록을 CSV로", 프로토타입 `'CSV exported — current filter'`, [추정] 파일 1개, 표와 같은 행 순서 |
| AC27 | R12 | Earn 화면 | [+ Register vault]를 누른다 | Register vault 모달(EARN-003)이 열린다. 모달의 내용은 EARN-003이 정한다 | [기획] 이번 범위 제외 항목, 공통 문서 3장 "스펙 사이의 경계" |
| AC28 | R13 | Earn 화면 | 화면의 모든 버튼을 본다 | 예치(Deposit), 인출(Withdraw)을 실행하는 버튼이 없다 | [기획] 정책 "Admin 버튼 없음(전제 4)", 공통 문서 원칙 3 |
| AC29 | R14 | 볼트 목록에 볼트를 하나 더한 데이터 | 화면을 연다 | 화면 코드를 고치지 않고 요약, Curator 선택지, 표가 더한 볼트를 반영한다 | [코드] CLAUDE.md "화면 코드에 데이터 값을 직접 적지 않는다" |

### 4.1 예시

입력이 따로 적히지 않은 행은 `web/data/sample.js`의 초기 데이터(볼트 VLT-001, VLT-002)를 쓴다. 볼트를 바꾼 행은 바꾼 필드만 적는다. TVL과 비율은 `tvl` 필드로 계산했다(Q13 답에 따라 바뀔 수 있음).

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | 초기 데이터, 필터 없음 | Total TVL "USDC 15.5M", 보조 "2 vaults". Depositors "184", 보조 "All via DAP (deposit gate)". 표 제목 "Vaults · 2", 행 순서 VLT-001, VLT-002 | AC2, AC3, AC12, AC14 |
| EX2 | 초기 데이터, 경고선 10%(프로토타입 값, Q3 답으로 바뀔 수 있음) | Liquidity warnings "1"(VLT-002만 해당: 0.25 / 3.1 = 8.06%) | AC4 |
| EX3 | 초기 데이터, VLT-001 행 | Vault 칸 "Hanwha Earn Vault" / "VLT-001 · 0x7a3f…6a90", Curator changed 배지 없음. Curator "Steakhouse", TVL "12.4M", Available liquidity "2.30M · 18.5%"(강조 없음), APY "4.35%", Min deposit "10,000", Depositors "142", New deposits 켜짐, Exposed 켜짐, Status 배지 "Active"(ok) | AC15, AC16, AC17, AC18, AC20, AC21, AC22 |
| EX4 | 초기 데이터, VLT-002 행, 경고선 10% | Vault 칸 "Hanwha Earn Vault II" / "VLT-002 · 0x4c1e…1e05". TVL "3.1M", Available liquidity "0.25M · 8.1%"(경고 강조), APY "4.10%", Min deposit "10,000", Depositors "42" | AC17, AC18, AC19 |
| EX5 | 검색어 "ii" | VLT-002만 남음, 표 제목 "Vaults · 1". 요약은 EX1과 같음 | AC5, AC7, AC12 |
| EX6 | 검색어 "VLT-001" | VLT-001만 남음, 표 제목 "Vaults · 1" | AC7 |
| EX7 | 검색어 "vlt-00" | 두 볼트 모두 남음, 표 제목 "Vaults · 2" | AC7 |
| EX8 | Status "Deactivated" | 남는 볼트 없음, 표 제목 "Vaults · 0", 요약은 EX1, EX2와 같음 | AC5, AC9, AC12 |
| EX9 | Exposed "Off" / Exposed "On" | "Off"는 0건, "On"은 2건 | AC10 |
| EX10 | Curator "Steakhouse", Status "Active", Exposed "On", 검색어 "Earn Vault II" | VLT-002만 남음, 표 제목 "Vaults · 1" | AC8, AC9, AC11 |
| EX11 | VLT-002의 `curatorChanged`를 true로, `tvl`을 0으로 바꾼 데이터 | VLT-002 Vault 칸에 "Curator changed" 배지. Available liquidity "0.25M · 0.0%", 강조 없음. Total TVL "USDC 12.4M", Liquidity warnings "0" | AC2, AC4, AC16, AC18, AC20 |

## 5. 인터페이스·데이터 변경

- API, DB 스키마, 이벤트 변경: 없음. 1단계는 `web/data/sample.js`의 `SAMPLE`을 읽는다(공통 문서 7장).
- 읽는 필드: `SAMPLE.vaults`의 `id`, `name`, `curator`, `addr`, `tvl`, `avail`, `apy`, `min`, `dapN`, `newDep`, `exposed`, `status`, `curatorChanged`. Q6 답에 따라 `SAMPLE.requests`의 `status`, `target`을, Q13 답에 따라 `SAMPLE.vaults`의 `dapAmt`를 읽을 수 있다.
- 데이터 필드 추가: Q3 답이 경고선을 설정값으로 두기로 하면 그 필드를 여기 적는다. 지금은 없음.
- CSV 파일 형식: Q7 답으로 정한다.

### 5.1 입력 계약

- 보장하는 곳: 미정. Q1 답으로 정한다. 1단계 데이터는 레포 안의 예시 데이터 모듈이라 형식이 맞지만, 나중에 백엔드 응답으로 바뀔 자리(공통 문서 7장)라서 형식 검증을 어디서 하는지 기획 문서와 기존 코드로 정할 수 없다.
- 실제로 들어올 수 있는 형식 이탈
  - 볼트 목록이 비어 있음
  - `tvl`이 0
  - `avail`이 0
  - `curatorChanged`가 없음(선택 항목). 프로토타입대로 false로 본다(AC16)
  - 승인 요청 목록이 비어 있음

### 5.2 화면 컨트롤 id

CLAUDE.md "모든 입력 컨트롤에 고정 id를 주고"에 따라 E2E 테스트가 쓰는 id를 정한다.

| 컨트롤 | id | 근거 |
|---|---|---|
| Vault ID / Name 검색 칸 | `eq` | [추정] 프로토타입에 id 없음 |
| Curator 선택 상자 | `ecur` | [기획] 1단계 화면 `SELECT#ecur` |
| Status 선택 상자 | `est` | [기획] 1단계 화면 `SELECT#est` |
| Exposed 선택 상자 | `eex` | [기획] 1단계 화면 `SELECT#eex` |

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 | 근거 |
|---|---|---|
| 볼트 목록이 비어 있음 | Total TVL "USDC 0.0M", 보조 "0 vaults", Depositors "0", Liquidity warnings "0", 표 제목 "Vaults · 0". 빈 표에 보일 안내는 Q9 답에 따른다 | [기획] 프로토타입 계산식(합 0, 건수 0) |
| 필터 결과가 0건 | 표 제목 "Vaults · 0", 요약은 그대로. 빈 표 안내는 Q9 답에 따른다 | [기획] 프로토타입 `list.length` |
| `tvl`이 0 | `pct`는 0, Available liquidity는 fmt(`avail`, 2) + "M · 0.0%", 경고 강조 없음, Liquidity warnings에 세지 않음 | [기획] 프로토타입 `v.tvl?...:0`, `v.tvl&&...` |
| `tvl`이 0이 아니고 `avail`이 0 | 요약과 행 강조의 판정이 프로토타입에서 서로 다르다. Q4 답에 따른다 | [기획] 프로토타입 `v.tvl&&v.avail/v.tvl<0.1` 대 `pct&&pct<10` |
| 검색어 앞뒤에 공백 | 공백을 지우지 않고 그대로 포함 여부를 판정한다(예: " VLT"는 어떤 볼트와도 맞지 않음) | [기획] 프로토타입 `f.q.toLowerCase()`(trim 없음) |
| 검색어나 데이터에 HTML 특수 문자(`<`, `&`, `"`) | 글자 그대로 보이고 HTML로 해석되지 않는다 | [코드] CLAUDE.md "반드시 `esc()`를 거친다", web/lib/format.js `esc` |
| 권한 없음: `lp` 역할 | 이 화면에 들어올 수 없다. 메뉴와 화면 접근 제어는 FND-001이 제공한다 | [기획] 공통 문서 4장 "`lp` 역할은 LP Console만 본다" |
| `ops`, `appr`, `co` 역할별 버튼 노출 | Q8 답에 따른다 | [기획] 공통 문서 4장(역할별 화면 권한 미정) |
| New deposits, Exposed 칸 누름 | 이동하지 않고 값도 바뀌지 않는다(AC23). 칸의 속성과 키보드 포커스는 Q19 답에 따른다 | [기획] 이번 범위 |
| 선택 상자 값을 바꾼 뒤 | 거른 결과는 AC8–AC10대로 바뀐다. 바꾼 뒤 포커스 위치는 Q17 답에 따른다 | [기획] 프로토타입 `render()`(포커스 복원은 검색 칸만) |
| 볼트가 매우 많음 | 페이지 나눔이나 최대 행 수는 Q22 답에 따른다 | [기획] 프로토타입은 모든 볼트를 한 표에 그림 |
| 선행 스펙(FND-001, EARN-003, EARN-004)이 아직 구현되지 않음 | 진입(AC1), 행 이동(AC24, AC25), 모달 열기(AC27)의 구현과 판정 방법은 Q21 답에 따른다 | [코드] web/app.js `MENU`에 Earn 없음 |
| 외부 호출 실패 | 1단계는 레포 안 데이터 모듈만 읽고 외부 호출이 없다 | [기획] 공통 문서 7장 "실제 체인 조회와 백엔드 연동은 이번 범위 밖" |
| 중복 요청 | 이 화면은 데이터를 바꾸거나 승인 요청을 만들지 않는다. [+ Register vault]의 중복 동작은 EARN-003이 정한다 | [기획] 이번 범위, 공통 문서 3장 "스펙 사이의 경계" |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 입력 계약: 볼트 데이터(`SAMPLE.vaults`, 나중에 백엔드 응답)의 형식을 누가 보장하는가? (가) 앞단(데이터 모듈 또는 백엔드 응답 스키마 검증)이 5장 형식을 보장하고 이 화면은 형식이 맞는 입력만 받는다, (나) 이 화면이 처리한다 — 예: 숫자가 아니거나 없는 값은 "—"로 보이고 합계와 경고 판정에서 뺀다. (가)면 어디서 검증하는지도 적어 주세요. (나)면 다음 경우의 동작도 정해 주세요: 음수(`fmt`가 "-0.0"을 만들 수 있음), `avail` > `tvl`(비율 100% 초과), 같은 `id`의 볼트 둘, 불리언이 아닌 `newDep`·`exposed`·`curatorChanged`, Status 고정 목록 밖의 `status` 값(All에서만 보임), 대소문자나 앞뒤 공백만 다른 `curator` 값(선택지를 합치는지) — D2에서 정한 부분((가)면 전체, (나)면 나열된 경우가 남는다): (가) 앞단이 보장한다. 형식 검증 위치는 web/data/ 모듈 경계(나중에 백엔드 응답 스키마 검증)로 하고, 화면은 형식이 맞는 입력만 받는다. 화면 스펙에서 형식 이탈 처리는 범위 밖이다. | D2대로 (가)이므로 (나)에 나열한 경우는 이 화면에서 다루지 않는다. 형식 검증은 web/data/ 모듈 경계에서 한다. (테스트 판단: Claude) |
| Q2 | Status 필터: 화면 설명은 "Active · Closed to New Deposits · Deactivated (복수 선택)", 프로토타입은 All을 포함한 단일 선택 상자다. 어느 쪽인가? 복수 선택이면 처음 상태(아무것도 고르지 않음 = 전체인지)와 컨트롤 형태를 정해 주세요 — D1에서 정한 부분(단일 및 복수 선택(복수면 컨트롤 형태가 남는다)): 범위(그 요소가 1단계에 있는지)는 공통 문서 2장(1단계 화면에 없는 요소는 2단계)을 따른다. 1단계에 있는 요소의 동작·값이 본문과 프로토타입에서 다르면 본문을 따른다. | 복수 선택이다(D1, 본문 우선). 컨트롤은 Status 묶음 안의 체크박스 3개(Active, Closed to New Deposits, Deactivated 순서, id est-active, est-closed, est-deactivated)로 두고, 처음에는 아무것도 고르지 않으며 아무것도 고르지 않으면 전체, 하나 이상이면 고른 값 중 하나와 같은 볼트만 남긴다. (테스트 판단: Claude) |
| Q3 | 유동성 경고선: 화면 설명은 "경고선(config)", 프로토타입은 10% 고정(`avail/tvl<0.1`)이다. 값은 10%인가? 설정값이라면 어느 데이터 필드(예: `SAMPLE.globals`의 새 필드)에 두고, 누가 바꾸는가(Lending Settings 화면 포함 여부)? 판정은 "미만"이 맞는가? | 경고선은 10%이고 판정은 미만이다. 값은 web/data/의 공통 상수(LIQ_WARN_PCT = 10)로 두고 바꾸는 화면은 1단계에 두지 않는다. (테스트 판단: Claude) |
| Q4 | 가용 유동성이 0인 볼트(`tvl` > 0, `avail` = 0): 프로토타입은 요약 Liquidity warnings에는 세고 행 강조는 하지 않는다(`pct&&pct<10`). 행도 강조해야 하는가? | 행도 강조한다. 요약과 행 강조는 같은 판정(tvl > 0 이고 avail×100 < tvl×경고선, D4 정수 비교)을 쓴다. (테스트 판단: Claude) |
| Q5 | 유동성 경고 행의 색 외 표시: 프로토타입은 경고 색과 굵은 글자만 쓰지만 레포 지침은 색만으로 상태를 구분하지 말라고 한다. 어떤 글자나 배지를 함께 보이는가(예: Available liquidity 칸에 "Low" 배지)? | (a) 글자나 배지를 더한다. 선택 행은 막대+배경과 aria-selected로 보인다. (공통 결정 D35, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q6 | New deposits, Exposed 열의 표시 형태와 승인 대기 표시: (1) 이 스펙에서는 조작하지 않으므로 비활성 스위치로 보일지, "On"/"Off" 글자로 보일지? (2) 프로토타입은 같은 볼트에 검토 중인 요청(`requests`의 `status` "In Review", `target` = 볼트 `id`)이 있으면 두 스위치를 잠그고 New deposits 옆에 "Pending"을 보인다. 이 표시를 이 스펙에서 만드는가, EARN-002에서 만드는가? — D18에서 정한 부분((1)): (가)+(나) 토글은 role="switch"와 aria-checked에 보이는 글자 On/Off를 더한다. 보기 선택 버튼·칩은 aria-pressed를 쓴다. 선택된 칩을 다시 눌러도 선택을 유지한다. — D47에서 정한 부분((2)): 목록 스펙(EARN-001, MKT-001)이 토글 모양과 잠금 표시를 만든다. 토글 스펙 구현 전에는 비활성 스위치에 On/Off 글자를 보인다. 잠기면 disabled에 "Pending" 글자를 칸마다 한 번 보이고, 요청 번호는 보이지 않는다. | 남은 부분 없음: 이 스펙이 role="switch" 스위치(보이는 글자 On/Off)와 잠금 표시(disabled + "Pending")를 만든다(D18, D47). 스위치 id는 EARN-002 AC30과 같은 vdep-{볼트 id}, vexp-{볼트 id}로 둔다. (테스트 판단: Claude) |
| Q7 | Export CSV 파일 내용: 프로토타입은 알림 "CSV exported — current filter"만 띄운다. (1) 열 목록과 순서(표의 10열과 같은지, 주소 전체나 `id`를 따로 넣는지) (2) 값 형식(화면 표시 문자열 "12.4M"인지, 원래 수치 12.4인지, 단위) (3) 머리 행 유무 (4) 파일 이름 (5) 내보낸 뒤 알림을 보일지와 문구 (6) 거른 결과가 0건일 때 머리 행만 있는 파일을 내려받는지, 버튼을 막는지 | 토스트("CSV exported")만 보인다(프로토타입). 실제 파일 생성은 1단계 범위 밖이다. (공통 결정 D34, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q8 | 역할별 버튼 노출: [+ Register vault]와 [Export CSV]를 `ops`, `appr`, `co` 모두에게 보이는가? 프로토타입은 역할과 관계없이 보인다 | (가) 모든 Admin 역할(ops, appr, co)에 허용한다(프로토타입). (공통 결정 D8, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q9 | 볼트가 없거나 필터 결과가 0건일 때 표에 안내 문구를 보이는가? 보인다면 문구는? | FND-001 표 부품의 빈 표 표시("No results")를 따른다. (공통 결정 D37, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q10 | 필터 상태 유지: Vault Detail에 갔다가 돌아오거나 다른 메뉴에 갔다 오면 검색어와 필터 값을 유지하는가, 처음 값(All, 빈 검색어)으로 돌리는가? 새로 고침 뒤는? | (나) 메뉴를 누르면 필터·선택을 초기화하고, 주소에 담긴 탭만 복원한다. (공통 결정 D15, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q11 | 정책 §4.4 "미등록 마켓 배분 시 경고": Curator changed 배지처럼 이 목록에도 경고를 보이는가? 보인다면 판정 기준(예: `alloc`의 마켓이 `markets`에서 Active가 아님)과 배지 문구는? 예시 데이터에는 이 판정용 필드가 없다 | 보이지 않는다. 1단계 화면에 없는 요소라 2단계로 본다(D1, 공통 문서 2장). (테스트 판단: Claude) |
| Q12 | [결정 대기] 인출 가용액 초과분 처리(대기열 없음 vs FSRA 시연 7-B 접수 · 재시도): 이 목록 화면(Available liquidity 표시, 경고 판정)에 영향이 있는가? 없으면 "영향 없음"으로 답해 주세요 — D3에서 정한 부분(인출 가용액 초과분): (가) 결정 전까지 현재 예시 데이터·프로토타입 값과 문구로 1단계를 개발한다. | 영향 없음. 이 화면은 현재 예시 데이터의 avail을 그대로 보인다(D3). (테스트 판단: Claude) |
| Q13 | TVL 값: 화면 설명은 "TVL = DAP 예치액 — 따로 표시하지 않음"인데 예시 데이터는 `tvl`(12.4, 3.1)과 `dapAmt`(3.6, 0.61)가 다르다. Total TVL, 행의 TVL, 유동성 비율(`avail / TVL`)에 `tvl`을 쓰는가(프로토타입, "USDC 15.5M"), `dapAmt`를 쓰는가("USDC 4.2M")? 예시 데이터가 잘못된 것이라면 어느 값을 고쳐야 하는가? | tvl을 쓴다(프로토타입과 1단계 화면의 "USDC 15.5M"). "TVL = DAP 예치액"은 DAP 예치액을 따로 표시하지 않는다는 뜻으로 보고, 예시 데이터는 고치지 않으며 dapAmt는 이 화면에서 읽지 않는다. (테스트 판단: Claude) |
| Q14 | 기획 문서 EARN-01 정책 "고객 앱 목록 = Exposed ON · Deactivated 아님": 이 목록에 볼트가 고객 앱에 보이는지를 표시하는가(예: 열이나 배지), 고객 앱 쪽 규칙이라 이 화면에는 아무것도 하지 않는가? | 이 화면에는 아무것도 하지 않는다. 고객 앱 노출 규칙은 고객 앱 쪽 규칙이라 이 레포 범위 밖이다(EARN-002와 같음). (테스트 판단: Claude) |
| Q15 | 유동성 경고 비교 방식: 요약(AC4)은 `avail / tvl < 0.1`, 행 강조(AC19)는 `pct = avail / tvl × 100 < 10`이라 부동소수 때문에 정확히 10%에서 결과가 갈린다(`avail` 0.3, `tvl` 3이면 요약에 세지만 행은 강조 안 됨, 칸에는 "10.0%"). (가) 판정 식 하나를 요약과 행이 함께 쓴다 (나) 표시 자릿수(소수 1자리)로 반올림한 값으로 판정한다 (다) 정수(bp 등)로 바꿔 비교한다 (라) 프로토타입대로 둔다. 함께: `pct` 9.96처럼 "10.0%"로 보이는 값이 강조되어도 되는가? | B22를 API가 없는 화면 계산에도 적용한다. (다) 금액은 USDC 최소 단위(소수 6자리) 정수로 계산하고, 비율 경계는 곱셈으로 바꿔 정수끼리 비교한다(예: debt×100 ≥ value×LLTV). 반올림은 표시할 때 한 번만 한다. (공통 결정 D4, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q16 | Total TVL 합계 계산: 공통 기준 B22("금액과 수량은 부동소수로 계산하지 않는다")는 "API가 있는 변경" 절에 있다. 이 화면의 TVL 합계(백만 USDC)에 적용하는가? (가) 적용하지 않고 프로토타입대로 더한 뒤 fmt로 반올림 (나) 정수 단위(예: 1/100 백만 USDC, USDC 최소 단위)로 바꿔 더한다 | B22를 API가 없는 화면 계산에도 적용한다. (다) 금액은 USDC 최소 단위(소수 6자리) 정수로 계산하고, 비율 경계는 곱셈으로 바꿔 정수끼리 비교한다(예: debt×100 ≥ value×LLTV). 반올림은 표시할 때 한 번만 한다. (공통 결정 D4, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q17 | 선택 상자(Curator, Status, Exposed) 값을 바꾼 뒤 포커스: (가) 바꾼 선택 상자로 되돌린다 (나) 복원하지 않는다(키보드 사용자가 포커스를 잃음, B13과 충돌 가능) (다) 표만 다시 그려 필터 컨트롤을 유지한다 | (나) 입력 칸은 다시 그리지 않고 결과 영역만 바꾼다. 조합 중에는 거르지 않고 compositionend 뒤에 거른다. 선택 상자 변경 뒤에는 표만 다시 그려 포커스가 그대로 남는다. (공통 결정 D33, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q18 | 검색 칸 입력: (1) 한글 같은 글자 조합 입력(IME) 중에도 한 글자마다 다시 거르는가, 조합이 끝난 뒤에 거르는가, 조합 입력은 대상 밖으로 두는가? (2) 검색어 최대 길이를 두는가? — D9에서 정한 부분((2)): 상한 500자(JS length), 입력 칸 maxlength로 더 입력하지 못하게 막는다. 줄바꿈은 공백 하나로 바꿔 저장한다. — D33에서 정한 부분((1)): (나) 입력 칸은 다시 그리지 않고 결과 영역만 바꾼다. 조합 중에는 거르지 않고 compositionend 뒤에 거른다. 선택 상자 변경 뒤에는 표만 다시 그려 포커스가 그대로 남는다. | 남은 부분 없음: (1) 조합 중에는 거르지 않고 compositionend 뒤에 거르며(D33), (2) maxlength 500으로 막는다(D9). (테스트 판단: Claude) |
| Q19 | 키보드와 조작하지 않는 컨트롤: (1) New deposits, Exposed 칸을 `disabled`(Tab으로 가지 않음), `aria-disabled`(포커스는 가고 눌러도 동작 없음), 컨트롤이 아닌 글자 중 무엇으로 두는가? (2) 행을 링크로 두어 Enter로만 여는가, 버튼 역할로 두어 Enter와 Space로 여는가(AC25의 Enter는 추정)? 포커스 가는 토글이 행 안에 있으면 중첩 상호작용 요소가 되는 것도 함께 정해 주세요 — D6에서 정한 부분((1)): (가) disabled 속성. 비활성 이유가 있으면 옆에 짧은 글자(예: Pending)를 함께 보여 색만으로 구분하지 않는다. — D21에서 정한 부분((2)): (나) ID 칸을 링크로 둔다(Tab, Enter). 행 클릭은 마우스용 보조로 두고, 행 안 버튼의 클릭·Enter는 행 이동을 일으키지 않는다. | 남은 부분 없음: (1) disabled 스위치(D6), (2) Vault 칸의 볼트 id를 링크로 두어 Tab·Enter로 연다(D21). 행(tr) 자체는 포커스를 받지 않아 링크와 스위치가 중첩 상호작용 요소가 되지 않고, Space로 행을 여는 동작은 두지 않는다. (테스트 판단: Claude) |
| Q20 | Export CSV 세부(Q7 외): (1) 쉼표, 따옴표, 줄바꿈이 든 값을 RFC 4180식 따옴표로 감싸는가 (2) 인코딩과 BOM(주소의 "…" U+2026이 있음) (3) `=`, `+`, `-`, `@`로 시작하는 값 앞에 `'`를 붙이는가 (4) 빠르게 두 번 누르면 파일 2개를 내려받는가 (5) 데이터 행 순서가 표와 같은가(AC26의 순서는 추정) — D13에서 정한 부분((4) CSV 연타): (a)+(b) 첫 누름에서 버튼을 비활성으로 두고 모달을 닫아 한 번만 반영한다. 요청은 한 건, seq.req는 1만 증가한다. — D34에서 정한 부분((1)~(3)(5)): 토스트("CSV exported")만 보인다(프로토타입). 실제 파일 생성은 1단계 범위 밖이다. | 파일을 만들지 않으므로 (1)~(3)(5)는 해당 없다(D34). (4) 연타는 D13대로 한 번만 처리해 토스트 "CSV exported"가 한 번만 보인다. (테스트 판단: Claude) |
| Q21 | 선행 스펙 미구현: 지금 `web/app.js`의 `MENU`에 Earn이 없고 FND-001, EARN-003, EARN-004 스펙과 구현이 없다. (가) 선행 스펙이 구현될 때까지 이 스펙을 구현하지 않는다 (나) 이 스펙이 임시 연결을 둔다(메뉴 항목, 행 이동 주소, 빈 모달) — 이때 AC1, AC24, AC27의 판정 기준(주소, 요소)도 정해 주세요 (다) 화면 함수와 단위 테스트까지만 하고 AC1의 진입, AC24, AC27은 이번에 판정하지 않는다 | (나)+(다) 대상 화면으로 가는 버튼·행은 주소 이동까지만 하고(대상이 없으면 FND-001의 "Not built yet."), 대상 스펙의 모달은 열지 않는다. 이 스펙의 AC는 이동 요청까지만 판정하고 나머지는 대상 스펙에서 판정한다. (공통 결정 D16, 테스트 판단: Claude, 루피 위임 2026-12-16) |
| Q22 | 볼트가 매우 많을 때: 페이지 나눔, 최대 행 수, 표 높이 제한을 두는가, 모두 한 표에 그리는가? 둔다면 표 제목 "Vaults · k"의 k는 전체 건수인가 보이는 건수인가? | 모두 한 표에 그린다(1단계). 제목 건수는 필터 뒤 보이는 건수다. (공통 결정 D19, 테스트 판단: Claude, 루피 위임 2026-12-16) |
