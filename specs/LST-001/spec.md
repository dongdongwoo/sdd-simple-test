# LST-001: Lending Settings — 조회

- 상태: 승인
- 기획 문서: docs/planning/lst-settings-view.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 20개, AC 39개, 예시 39행, 미결 질문 17개(Q1~Q17 모두 답변 반영, 미답 없음)
- 추정 항목: 없음. 5.2의 모듈 경로와 `state` 인자 형식은 Q17 답변(현재 구현대로)으로 확정했다.
- 기획 문서 안에서 서로 다른 곳
  - "이번 범위"의 "해당 항목 잠금 표시"와 1단계 화면·프로토타입(배너 문구 "only … is locked"만 있고 행별 잠금 표시 없음). 고르지 않고 Q3에 올렸다. Q3 답변(배너 문구만)으로 AC5에 반영했다.
  - "이번 범위"의 "Approved collateral 표(열 8개)"(8번째 칸 = Remove)와 "빼는 것"의 "[+ Add collateral], [Remove](LST-003)". 공통 문서 3장 경계 규칙(버튼 위치와 연결은 화면 스펙이 정한다)과도 겹친다. Q2에 올렸다. Q2 답변((가) 버튼을 그리고 모달 연결만 둔다)으로 AC2, AC7, AC13에 반영했다.
  - 본문 C의 저장 검증 "Min Borrow ≤ 가장 낮은 1인 한도"와 본문 E·공통 문서 2장·7장(대출 한도 = 2단계). Q4에 올렸다. Q4 답변(1단계에는 두지 않는다)으로 R16, AC27에 반영했다.
  - 본문 A의 Request change 탭 "수수료(Borrower Fee · 수령 주소)"와 본문 C의 Lender Fee 변경 요청, 프로토타입 settingsCheck의 Lender Fee 요율 검사. Q7에 올렸다. Q7 답변(넣는다)으로 AC24를 그대로 둔다.
  - 본문 C의 "등록된 DAP 수수료 지갑(BitGo)만 허용"과 프로토타입 `AMATCH`(앞 6자 비교). 기획 문서의 우선 규칙대로 본문을 따라 전체 주소 비교로 고쳤고(AC17, AC25, 6절, EX28, EX29) Q8에 올렸다. Q8 답변(전체 비교, 대소문자 무시, 줄인 표기는 문자열 그대로)으로 확정했다.
- 답변 반영(Q1~Q11): 입력 계약은 앞단 보장(Q1, Q9), Fees 설명 문구는 고정(Q5), 표시 반올림은 `fmt` 그대로이고 -0은 0으로 보임(Q6, AC34, AC35), `collat` LTV 단계 범위 검사 추가(Q10, R20, AC32, AC33). 범위 검사 결과 형식은 Q11 답변대로 범위를 벗어날 때만 순서 원소 바로 뒤에 실패 원소 `LTV steps are between 0% and 100%` 하나를 둔다(AC23, AC32, AC33, EX21~EX24, EX32, EX33).
- 답변 반영(Q12~Q17, 모두 "현재 구현대로"): 반올림하면 0이 되는 음수는 `-`가 붙은 0으로 보임(Q12, AC36, EX37), 네 카드는 형제 `section`(Q13, AC37), 버튼 id·동작 이름(Q14, AC38, EX38, EX39, 5.3), 배너 info 색조는 화면 마크업과 `.banner.info`(Q15, AC30, 5.3), kv-row·muted 문구·표 칸 줄바꿈(Q16, AC39), settingsCheck 위치와 `state` 형식(Q17, 5.2).
- 검토 리포트 반영(spec-review.md, spec-review-2.md): 3-1은 위와 같이 고쳤다. 4-8(리포트 1, `g`에 다른 키)은 Q9, 4-8(리포트 2, LTV 값 범위)은 Q10으로 올렸다. 리포트 2의 `g.fee=null` 통과 문제는 형식 이탈이므로 Q1에 더했다. 4-9(배너 색조, 칸 강조)는 프로토타입에 있으므로 R19, AC30, AC31로 넣었다. 5-1(AC6 문장), 5-2·5-3(AC28 대상)은 고쳤다. 리포트 2의 5-1(AC1·AC6과 Q2의 모순)은 AC1 근거를 보강하고 Q2를 [+ Add collateral]·[Remove]의 유무와 세 버튼의 동작으로 좁혀, EX5~EX7의 Remove 버튼을 Q2 조건부로 고쳤다.
- 공통 기준 B22("API가 있는 변경" 절)를 이 화면에 적용하는지는 이 스펙에서 정하지 않았다. 사람이 정한다.
- 범위에서 뺀 것
  - [Request change] 모달의 내용, 저장 검증 결과 표시, 영향 미리보기: LST-002 범위
  - [+ Add collateral], [Remove]의 동작과 모달: LST-003 범위
  - Borrow limits 카드, settingsCheck의 `limits` 검사: 2단계(class `p2`, `T2` 표시)
  - 승인·반려, 승인 후 설정 반영과 Change history 행 추가: APR-002 범위
  - 적용 시점 계산: 화면에는 이력의 `from` 문자열만 표시한다(본문 D). 계산은 요청·승인 스펙 범위
  - 화면 틀, 메뉴, 화면 주소, 역할 전환, 공통 부품(표, 배지, 배너): FND-001 범위
  - FSRA Q4 · GIRA p.54 정합(법무 확인): 화면 동작과 무관
- 분할 제안: 해당 없음(AC 40개 이하)

## 1. 목적

운영자가 Lending Settings의 현재 값(승인 담보와 LTV 단계, 수수료와 수령 주소, 최소 금액)과 승인된 변경 이력, 승인 대기 중인 변경을 한 화면에서 확인하게 한다. 또 LST-002와 APR-002가 함께 쓰는 설정 값 저장 검사 함수(settingsCheck)를 정의한다.

## 2. 범위

### 포함

- 화면 머리: 제목, [Request change] 버튼 자리
- 승인 대기 배너(`settings` 유형 요청)
- Approved collateral 표(열 8개)와 [+ Add collateral] 버튼 자리
- Fees 표, 설명 문구, Fee recipient와 Wallet 표시
- Minimums
- Change history 표(열 7개)와 안내 문구
- settingsCheck: `collat`(LTV 단계 순서와 가장 낮은 LLTV), `fees`(요율 범위, 등록 지갑), `mins`(최소 금액) 검사

### 제외

- [Request change] 모달(LST-002)
- [+ Add collateral], [Remove]의 동작(LST-003). 버튼과 모달을 여는 연결은 이 스펙에 둔다(Q2)
- Borrow limits 카드와 `limits` 검사(2단계)
- 영향 미리보기(LST-002, 대출 한도 미리보기는 2단계)
- 승인 반영과 이력 추가(APR-002)
- 화면 틀, 메뉴, 역할, 공통 부품(FND-001)

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | 화면 머리에 제목 "Lending Settings"와 [Request change] 버튼을 둔다 | [기획] 1단계 화면 "H1: Lending Settings", "BUTTON: [Request change]" |
| R2 | `settings` 유형이면서 검토 중인 요청마다 승인 대기 배너를 한 줄씩 보인다 | [기획] 본문 A "승인 대기 배너", 프로토타입 `vSettings` |
| R3 | 승인 담보 카드에 제목, [+ Add collateral] 버튼 자리, 열 8개 표를 둔다. 행은 승인 담보 하나에 한 행이다 | [기획] 이번 범위 "Approved collateral 표(열 8개)", 본문 B "행 = DAP 승인 담보" |
| R4 | Issuer type 칸에 발행 유형과 발행사를 보인다 | [기획] 본문 B "Issuer Type = DAP 발행 · 외부 발행(발행사)" |
| R5 | LTV 단계 3개(Max Borrow, Alert 1, Alert 2)를 % 값으로 보인다 | [기획] 이번 범위 "LTV 단계 3개" |
| R6 | Markets 칸에 그 담보의 Active 마켓 수와 가장 낮은 LLTV를 보인다 | [기획] 이번 범위 "Markets(수와 가장 낮은 LLTV)", 프로토타입 `vSettings` |
| R7 | Status 칸과 8번째 칸(Remove 자리)은 그 담보의 제거 요청 대기 여부에 따라 바뀐다 | [기획] 프로토타입 `vSettings`의 `rp` 조건 |
| R8 | Fees 표에 Borrower Fee와 Lender Fee의 요율, 부과 기준, 부담 주체를 보인다 | [기획] 이번 범위 "Fees 표와 설명", 본문 C |
| R9 | Fees 표 아래에 수수료 설명 문구를 보인다 | [기획] 1단계 화면 Fees 카드 설명 문구 |
| R10 | 수수료 수령 주소와 그 주소의 등록 지갑 이름을 보인다 | [기획] 이번 범위 "Fee recipient 표시", 본문 C "등록된 DAP 수수료 지갑(BitGo)" |
| R11 | Min Borrow Amount와 Min Lend Amount를 USDC 금액으로 보인다 | [기획] 이번 범위 "Minimums" |
| R12 | 승인된 변경 이력을 열 7개 표로 보이고, 제목에 건수를, 표 아래에 안내 문구를 둔다 | [기획] 본문 A "Change history 카드", 이번 범위 "Change history 표(열 7개)" |
| R13 | settingsCheck는 변경 요청 내용(payload)과 현재 설정을 받아 검사 항목 목록을 돌려준다. 항목은 [표시 문구, 통과 여부]이다 | [기획] 이번 범위 "설정 값 저장 검사 함수", 프로토타입 `settingsCheck` |
| R14 | `collat` 검사: Max Borrow < Alert 1 < Alert 2 < 그 담보의 가장 낮은 LLTV | [기획] 이번 범위 "LTV 단계 순서와 가장 낮은 LLTV", 프로토타입 `settingsCheck` |
| R15 | `fees` 검사: 두 요율이 0% 이상 5% 이하, 수령 주소가 등록된 DAP 수수료 지갑 | [기획] 본문 C "저장 검증: 등록 지갑 여부 · 요율 0~5%" |
| R16 | `mins` 검사: 두 최소 금액이 0보다 크다. 1단계에는 1인 한도와 비교하지 않는다(Q4) | [기획] 프로토타입 `settingsCheck` `mins`, 본문 C "Min Borrow ≤ 가장 낮은 1인 한도" |
| R17 | 화면에 넣는 데이터 값은 모두 `esc()`를 거친다 | [코드] CLAUDE.md 화면 규칙 |
| R18 | 2단계 요소(Borrow limits 카드)는 그리지 않는다 | [기획] 프로토타입 설명 "class `p2` … 2단계이므로 범위 밖", 이번 범위 "Borrow limits(2단계)" |
| R19 | 승인 대기 배너의 색조와 표 칸의 강조(굵게, 고정폭)를 프로토타입대로 둔다 | [기획] 프로토타입 `vSettings`의 `banner info`, class `b`, `mono` |
| R20 | `collat` 검사: LTV 단계 값(Max Borrow, Alert 1, Alert 2)은 각각 0 초과 100 미만이어야 하고, 어긋나면 실패 원소를 돌려준다 | [답변 Q10] |

## 4. 수용 기준 (AC)

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | 아무 데이터 | 화면 함수 호출 | h1 글자가 "Lending Settings"이고, 글자가 "Request change"인 버튼이 1개 있다. 누를 때의 동작은 AC2를 따른다 | [기획] 1단계 화면, 빼는 것 "[Request change] 모달(LST-002)"(버튼이 아니라 모달만 뺀다), 공통 3장 "버튼의 위치 … 만 정한다" |
| AC2 | R1 | 화면이 열려 있다 | [Request change]를 누른다 | 이 스펙은 LST-002의 모달을 여는 연결만 둔다. LST-002가 구현되기 전에는 눌러도 아무 동작이 없다. 모달이 열리는지와 연속으로 눌렀을 때의 동작은 LST-002에서 판정한다 | [답변 Q2] |
| AC3 | R2 | `requests`에 `type`이 `settings`이고 `status`가 `In Review`인 요청이 n건 | 화면 함수 호출 | 배너가 n개이고 `requests` 배열 순서를 따른다. 각 배너 글자는 `Pending {id} · {summary} — only {target} is locked until it is resolved`이다 | [기획] 1단계 화면 배너 문구, 프로토타입 `vSettings` |
| AC4 | R2 | 요청의 `type`이 `settings`가 아니거나 `status`가 `In Review`가 아니다 | 화면 함수 호출 | 그 요청으로는 배너를 만들지 않는다 | [기획] 프로토타입 `pds` 조건 |
| AC5 | R2 | 대기 중인 `settings` 요청이 있다 | 화면 함수 호출 | 잠금 표시는 배너 문구("only … is locked")뿐이다. 대상 항목(예: ACRED 행, Fees 카드, Minimums 카드)에 별도 잠금 표시를 두지 않는다. 배너를 뺀 화면은 그 요청이 대기 중이 아닐 때와 같다 | [답변 Q3] |
| AC6 | R3 | `collat`에 n개 | 화면 함수 호출 | 카드 제목 "Approved collateral". 표 머리 칸은 모두 8개이고, 순서대로 Collateral, Issuer type, Max Borrow LTV, Alert 1 LTV, Alert 2 LTV, Markets, Status, 글자가 없는 8번째 칸이다. 본문 행은 n개이고 `collat` 배열 순서를 따른다. Collateral 칸은 `a`다 | [기획] 1단계 화면 표, 프로토타입 `vSettings` |
| AC7 | R3 | 아무 데이터 | 화면 함수 호출 | 승인 담보 카드 머리에 글자가 "+ Add collateral"인 버튼이 1개 있다. 이 스펙은 LST-003의 모달을 여는 연결만 둔다. LST-003이 구현되기 전에는 눌러도 아무 동작이 없다. 모달이 열리는지와 연속으로 눌렀을 때의 동작은 LST-003에서 판정한다 | [답변 Q2] |
| AC8 | R4 | 담보의 `issuer`가 빈 문자열이 아니다 | 화면 함수 호출 | Issuer type 칸은 `{type} · {issuer}`이다 | [기획] 프로토타입 `vSettings` |
| AC9 | R4 | 담보의 `issuer`가 빈 문자열이거나 없다 | 화면 함수 호출 | Issuer type 칸은 `{type}`이다 | [기획] 프로토타입 `vSettings` |
| AC10 | R5 | 아무 담보 | 화면 함수 호출 | Max Borrow LTV, Alert 1 LTV, Alert 2 LTV 칸은 각각 `max`, `a1`, `a2` 값을 자릿수를 바꾸지 않고 쓴 뒤 `%`를 붙인 글자다 | [기획] 프로토타입 `${c.max}%` |
| AC11 | R6 | 담보 `a`에 대해 `markets` 중 `col`이 `a`이고 저장된 `status`가 `Active`인 마켓이 N개 | 화면 함수 호출 | N > 0이면 Markets 칸은 `{N} · lowest LLTV {그 N개 lltv의 최솟값}%`, N = 0이면 `0`이다. 만기가 지났어도 저장된 `status`가 `Active`면 센다. `Unregistered`는 세지 않는다 | [기획] 프로토타입 `ms` 조건 |
| AC12 | R7 | `requests`에 `type`이 `collat_remove`, `payload.a`가 그 담보의 `a`, `status`가 `In Review`인 요청이 있다 | 화면 함수 호출 | Status 칸은 warn 배지 "Removal pending"이고 8번째 칸은 비어 있다 | [기획] 프로토타입 `rp`, `B(...)` |
| AC13 | R7 | 위 제거 대기 요청이 없다 | 화면 함수 호출 | Status 칸은 `status` 값의 배지다. `status`가 `Approved`면 ok, 그 밖은 warn 배지다. `status`가 `Approved`면 8번째 칸에 글자가 "Remove"인 버튼이 있고, 그 밖에는 비어 있다. [Remove]는 LST-003의 모달을 여는 연결만 둔다. LST-003이 구현되기 전에는 눌러도 아무 동작이 없다(Q2) | [기획] 프로토타입 `vSettings` |
| AC14 | R8 | 아무 데이터 | 화면 함수 호출 | 카드 제목 "Fees". 표 머리 열은 Fee, Rate, Charged on, Paid by 4개. 행은 2개이고 첫 행 Fee "Borrower Fee (arrangement)", Charged on "Borrow amount · deducted from proceeds at take", Paid by "Borrower", 둘째 행 Fee "Lender Fee", Charged on "Fixed interest of the taken amount · at take", Paid by "LP (LP Console offers) · Earn vaults excluded"이다 | [기획] 1단계 화면 Fees 표 |
| AC15 | R8 | 아무 데이터 | 화면 함수 호출 | 첫 행 Rate는 `globals.fee`를 소수 2자리 `fmt`로 쓰고 `%`를 붙인다. 둘째 행 Rate는 `globals.lenderFee`를 같은 형식으로 쓰고, 값이 0이면 뒤에 ` · not charged for now`를 붙인다 | [기획] 프로토타입 `glv`, `lenderFee===0` 조건 |
| AC16 | R9 | 아무 데이터 | 화면 함수 호출 | Fees 표 아래 설명 문구는 1단계 화면의 문구("Borrower Fee is taken in the same take transaction … Earn vaults are never charged.")와 글자가 같다. 문구는 고정이며 `globals.fee`, `globals.lenderFee` 값과 관계없이 같다(예시 숫자를 현재 요율로 계산하지 않는다, Q5) | [기획] 1단계 화면 Fees 카드 |
| AC17 | R10 | 아무 데이터 | 화면 함수 호출 | "Fee recipient" 값은 `globals.feeTo` 글자 그대로다. "Wallet" 값은 `treasury`에서 `addr` 전체와 `feeTo`(앞뒤 공백 제거) 전체가 대소문자 무시로 같은 첫 지갑의 `label`이고, 그런 지갑이 없으면 `—`이다. 앞 일부만 같은 주소는 등록 지갑이 아니다. 예시 데이터의 줄인 표기("0x7d1e…a930")는 문자열 그대로 비교한다(Q8) | [기획] 본문 C "등록된 DAP 수수료 지갑(BitGo)만 허용"(본문 우선 규칙), 프로토타입 `treasuryOf`·공통 8장 `AMATCH`(대소문자 무시, 앞뒤 공백 제거) |
| AC18 | R11 | 아무 데이터 | 화면 함수 호출 | 카드 제목 "Minimums". "Min Borrow Amount" 값은 `fmt(globals.minBorrow, 0)` 뒤에 ` USDC`, "Min Lend Amount" 값은 `fmt(globals.minLend, 0)` 뒤에 ` USDC`다 | [기획] 프로토타입 `vSettings`, `GL` |
| AC19 | R12 | `setHist`에 n건 | 화면 함수 호출 | 카드 제목 `Change history · {n}`. 표 머리 열은 Approved, Request, Item, Change, Requested by, Approved by, Applies from 7개. 행은 `setHist` 배열 순서이고 각 칸은 순서대로 `at`, `id`, `item`, `chg`, `by`, `ap`, `from`이다 | [기획] 본문 A, 프로토타입 `vSettings` |
| AC20 | R12 | `setHist`가 빈 배열 | 화면 함수 호출 | 제목 `Change history · 0`, 표 안에 "No approved changes yet"를 보인다 | [기획] 프로토타입 빈 표 문구 |
| AC21 | R12 | 아무 데이터 | 화면 함수 호출 | 이력 표 아래 문구가 "Approved changes to collateral, LTV steps, fees, minimums and limits. Pending and rejected requests are in Approvals › Lending."이다 | [기획] 1단계 화면 |
| AC22 | R13 | payload의 `kind`가 `collat`, `fees`, `mins` 중 하나 | settingsCheck 호출 | 각 원소가 [문자열, 불리언]인 배열을 돌려준다. payload와 현재 설정 객체를 바꾸지 않는다. `fees`, `mins`는 `payload.g`에 있는 항목만 현재 `globals` 값 위에 덮어쓴 값으로 검사한다. `payload.g`에는 그 `kind`의 키(`fees`: `fee`·`lenderFee`·`feeTo`, `mins`: `minBorrow`·`minLend`)만 들어오며 LST-002가 보장한다. settingsCheck는 다른 키를 검사하지 않는다(Q9) | [기획] 프로토타입 `Object.assign({},S.globals,p.g)` |
| AC23 | R14 | `kind`가 `collat`, payload `a`, `max`, `a1`, `a2` | settingsCheck 호출 | 결과에 순서 원소가 있다. 문구 `Max Borrow {max}% < Alert 1 {a1}% < Alert 2 {a2}% < lowest LLTV {minL}%`, 통과는 `max < a1 < a2 < minL`(모두 작다, 같으면 실패)일 때다. minL은 AC11과 같은 마켓 조건(`col` = `a`, 저장된 `status` = `Active`)의 `lltv` 최솟값이고, 그런 마켓이 없으면 100이다. 순서 원소는 결과의 첫 원소다. 단계 값의 범위 검사는 순서 원소와 별도 원소로 두며 AC32, AC33을 따른다(Q11) | [기획] 프로토타입 `settingsCheck` |
| AC24 | R15 | `kind`가 `fees` | settingsCheck 호출 | 첫 원소 문구 "Fee rates are between 0% and 5%", 통과는 덮어쓴 `fee`와 `lenderFee`가 모두 0 이상 5 이하일 때다 | [기획] 본문 C "요율 0~5%", 프로토타입 `settingsCheck` |
| AC25 | R15 | `kind`가 `fees` | settingsCheck 호출 | 둘째 원소: 덮어쓴 `feeTo`가 AC17의 지갑 일치 규칙(주소 전체 비교)으로 `treasury`의 지갑과 맞으면 문구 `Fee recipient is a registered DAP fee wallet ({label})`, 통과. 맞는 지갑이 없으면 문구 "Fee recipient is not a registered DAP fee wallet", 실패 | [기획] 본문 C "등록된 DAP 수수료 지갑(BitGo)만 허용", "등록 지갑 여부", 프로토타입 `settingsCheck` |
| AC26 | R16 | `kind`가 `mins` | settingsCheck 호출 | 첫 원소 문구 "Minimums are positive", 통과는 덮어쓴 `minBorrow`와 `minLend`가 모두 0보다 클 때다 | [기획] 프로토타입 `settingsCheck` |
| AC27 | R16 | `kind`가 `mins` | settingsCheck 호출 | 결과는 AC26의 원소 1개뿐이다. 1인 한도와 비교하는 원소("Min Borrow … ≤ lowest per-investor limit …")를 두지 않고, `state.limits`를 읽지 않는다 | [답변 Q4] |
| AC28 | R17 | 화면에 넣는 데이터 값(`a`, `type`, `issuer`, `max`, `a1`, `a2`, `status`, 마켓 `lltv`, 요청 `id`·`summary`·`target`, `globals`의 `fee`·`lenderFee`·`feeTo`·`minBorrow`·`minLend`, 지갑 `label`, 이력의 모든 칸)에 `<`, `>`, `&`, `"`, `'`가 있다 | 화면 함수 호출 | 그 값은 화면에 원래 글자 그대로 보이고, 값으로 인해 새 HTML 요소가 생기지 않는다 | [코드] CLAUDE.md "반드시 `esc()`를 거친다" |
| AC29 | R18 | `limits`가 데이터에 있다 | 화면 함수 호출 | "Borrow limits", "Platform outstanding", "Platform daily new" 글자가 화면에 없다 | [기획] 이번 범위 "빼는 것" |
| AC30 | R19 | 대기 중인 `settings` 요청이 있다 | 화면 함수 호출 | 승인 대기 배너는 info 색조다. 화면이 class가 `banner info`인 요소를 직접 만들고, 그 색은 `styles.css`의 `.banner.info`(토큰 `--info-bg` 배경, `--info` 글자)다. FND-001 `banner()` 부품은 고치지 않는다(Q15) | [기획] 프로토타입 `banner info`, [답변 Q15] |
| AC31 | R19 | 아무 데이터 | 화면 함수 호출 | 승인 담보 표의 Collateral 칸, Fees 표의 Fee 칸, 이력 표의 Item 칸 글자는 굵게(font-weight 600 이상) 보인다. 이력 표의 Request 칸과 Fee recipient 값은 고정폭 글꼴로 보인다 | [기획] 프로토타입 class `b`, `mono` |
| AC32 | R20 | `kind`가 `collat`이고 `max`, `a1`, `a2` 중 하나 이상이 0 이하이거나 100 이상이다 | settingsCheck 호출 | 결과는 원소 2개다. 첫 원소는 AC23의 순서 원소이고, 바로 뒤 둘째 원소는 `["LTV steps are between 0% and 100%", false]`이다. 범위를 벗어난 단계가 여러 개여도 이 원소는 1개다. 순서가 맞아 순서 원소가 통과여도 마찬가지다 | [답변 Q10], [답변 Q11] |
| AC33 | R20 | `kind`가 `collat`이고 `max`, `a1`, `a2`가 모두 0 초과 100 미만이다 | settingsCheck 호출 | 결과는 AC23의 순서 원소 1개뿐이다. 범위 검사 원소("LTV steps are between 0% and 100%")를 두지 않는다 | [답변 Q10], [답변 Q11] |
| AC34 | R8, R11 | `globals`의 `fee`, `lenderFee`, `minBorrow`, `minLend` 중 값이 -0인 것이 있다 | 화면 함수 호출 | 그 값은 0일 때와 같은 글자로 보인다. 앞에 `-`가 붙지 않는다 | [답변 Q6] |
| AC35 | R8, R11 | `globals`의 `fee`, `lenderFee`, `minBorrow`, `minLend`가 표시 자릿수보다 소수 자리가 많다 | 화면 함수 호출 | `fmt`(toLocaleString 기본 규칙)의 반올림 그대로 보인다. 정확히 절반인 값은 0에서 먼 쪽으로 올린다 | [답변 Q6] |
| AC36 | R8, R11 | `globals`의 `fee`, `lenderFee`, `minBorrow`, `minLend` 중 -0이 아닌 음수이면서 표시 자릿수(수수료 소수 2자리, 최소 금액 소수 없음)로 반올림하면 0이 되는 값이 있다 | 화면 함수 호출 | 그 값은 `fmt` 결과 그대로 앞에 `-`가 붙은 0 글자로 보인다(AC34는 -0에만 적용한다). Lender Fee의 ` · not charged for now`는 값이 0 또는 -0일 때만 붙고, 표시가 0이어도 값이 0이 아니면 붙지 않는다 | [답변 Q12] |
| AC37 | R3, R8, R11, R12 | 아무 데이터 | 화면 함수 호출 | 승인 담보, Fees, Minimums, Change history 카드는 각각 별도 `section` 요소이고 서로 형제로 나란히 놓인다. 어느 카드도 다른 카드 안에 들어가지 않는다 | [답변 Q13] |
| AC38 | R1, R3, R7 | 아무 데이터 | 화면 함수 호출 | 세 버튼의 id와 동작 이름(`data-action`)은 5.3 "버튼 연결" 표와 같다. [Remove]의 id는 `lst-remove-{n}`이고 n은 승인 담보 표 안 그 행의 순번(1부터, `collat` 배열 순서)이며, 제거 대기 등으로 버튼이 없는 행도 순번을 차지한다. [Remove]의 `data-value`는 그 담보의 `a`다 | [답변 Q14] |
| AC39 | R8, R9, R10, R11, R12 | 아무 데이터 | 화면 함수 호출 | Fee recipient, Wallet, Min Borrow Amount, Min Lend Amount는 각각 기존 Dashboard·Position Detail과 같은 `kv-row` 줄(라벨과 값)이다. Fees 설명 문구와 이력 안내 문구는 class `muted`인 `p` 요소다. 표 칸 중 Fees 표의 Charged on·Paid by 칸과 이력 표의 Change·Applies from 칸만 줄바꿈을 허용하고, 이 칸들의 최소 폭은 140px다 | [답변 Q16] |

### 4.1 예시

데이터는 `web/data/sample.js`의 `SAMPLE`이다. 행에 적은 변경만 더한다.

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | SAMPLE | 배너 1개: "Pending REQ-L-0012 · ACRED Alert 2 52% → 50% — only ACRED LTV steps is locked until it is resolved" | AC3 |
| EX2 | SAMPLE에 `requests` 끝에 `{id:"REQ-L-0013", type:"settings", target:"Fees", summary:"Borrower Fee 0.50% → 0.60%", status:"In Review"}` 추가 | 배너 2개, 순서 REQ-L-0012, REQ-L-0013. 둘째 글자 "Pending REQ-L-0013 · Borrower Fee 0.50% → 0.60% — only Fees is locked until it is resolved" | AC3 |
| EX3 | SAMPLE에서 REQ-L-0012의 `status`를 `Approved`로 | 배너 0개 | AC4 |
| EX4 | SAMPLE에 `{id:"REQ-L-0014", type:"collat_add", target:"tMSFT", status:"In Review"}` 추가 | 배너는 EX1의 1개뿐 | AC4 |
| EX5 | SAMPLE, ACRED 행 | ACRED · DAP-issued · 40% · 45% · 52% · "4 · lowest LLTV 55%" · ok 배지 "Approved" · 8번째 칸 Remove 버튼 | AC6, AC9, AC10, AC11, AC13 |
| EX6 | SAMPLE, BUIDL 행 | BUIDL · "External · Securitize" · 35% · 40% · 46% · "1 · lowest LLTV 50%" · ok 배지 "Approved" · 8번째 칸 Remove 버튼 | AC8, AC10, AC11, AC13 |
| EX7 | SAMPLE, tAAPL 행 | tAAPL · DAP-issued · 40% · 45% · 50% · "1 · lowest LLTV 55%" · ok 배지 "Approved" · 8번째 칸 Remove 버튼 | AC9, AC10, AC11, AC13 |
| EX8 | SAMPLE, 행 순서 | ACRED, BUIDL, tAAPL | AC6 |
| EX9 | SAMPLE에서 `markets` 중 `col`이 tAAPL인 MKT-T1231의 `status`를 `Unregistered`로 | tAAPL 행 Markets 칸 "0" | AC11 |
| EX10 | SAMPLE에서 ACRED `max`를 40.5로 | ACRED Max Borrow LTV 칸 "40.5%" | AC10 |
| EX11 | SAMPLE에 `{id:"REQ-L-0015", type:"collat_remove", target:"BUIDL", payload:{a:"BUIDL"}, status:"In Review"}` 추가 | BUIDL Status 칸 warn 배지 "Removal pending", 8번째 칸 비어 있음. ACRED, tAAPL 행은 EX5, EX7과 같음 | AC12 |
| EX12 | SAMPLE에서 tAAPL `status`를 `Suspended`로 | tAAPL Status 칸 warn 배지 "Suspended", 8번째 칸 비어 있음 | AC13 |
| EX13 | SAMPLE | Fees Rate 칸: Borrower Fee "0.50%", Lender Fee "0.00% · not charged for now" | AC15 |
| EX14 | SAMPLE에서 `globals.lenderFee`를 0.1로 | Lender Fee Rate 칸 "0.10%" | AC15 |
| EX15 | SAMPLE | Fee recipient "0x7d1e…a930", Wallet "DAP Fee Wallet 1 · BitGo" | AC17 |
| EX16 | SAMPLE에서 `globals.feeTo`를 "0x9999…0000"으로 | Fee recipient "0x9999…0000", Wallet "—" | AC17 |
| EX17 | SAMPLE | Min Borrow Amount "1,000 USDC", Min Lend Amount "10,000 USDC" | AC18 |
| EX18 | SAMPLE | 제목 "Change history · 3". 첫 행: 11-14 16:05 · REQ-L-0011 · Minimums · Min Lend Amount 5,000 USDC → 10,000 USDC · Ops Lee · Sara Kim · LP offers posted after 11-14 16:05. 행 순서 REQ-L-0011, REQ-L-0009, REQ-L-0006 | AC19 |
| EX19 | SAMPLE에서 `setHist`를 [] | 제목 "Change history · 0", 표 안 "No approved changes yet" | AC20 |
| EX20 | SAMPLE에서 `setHist[0].item`을 "A<B>&C" | Item 칸 글자 "A<B>&C", 새 요소 없음 | AC28 |
| EX21 | settingsCheck `{kind:"collat", a:"ACRED", max:40, a1:45, a2:50}`, 현재 설정 SAMPLE | `[["Max Borrow 40% < Alert 1 45% < Alert 2 50% < lowest LLTV 55%", true]]` | AC23, AC33 |
| EX22 | settingsCheck `{kind:"collat", a:"BUIDL", max:35, a1:40, a2:50}`, SAMPLE | `[["Max Borrow 35% < Alert 1 40% < Alert 2 50% < lowest LLTV 50%", false]]` | AC23, AC33 |
| EX23 | settingsCheck `{kind:"collat", a:"ACRED", max:45, a1:45, a2:50}`, SAMPLE | `[["Max Borrow 45% < Alert 1 45% < Alert 2 50% < lowest LLTV 55%", false]]` | AC23, AC33 |
| EX24 | settingsCheck `{kind:"collat", a:"tMSFT", max:40, a1:45, a2:60}`, SAMPLE | `[["Max Borrow 40% < Alert 1 45% < Alert 2 60% < lowest LLTV 100%", true]]` | AC23, AC33 |
| EX25 | settingsCheck `{kind:"fees", g:{fee:5}}`, SAMPLE | `[["Fee rates are between 0% and 5%", true], ["Fee recipient is a registered DAP fee wallet (DAP Fee Wallet 1 · BitGo)", true]]` | AC22, AC24, AC25 |
| EX26 | settingsCheck `{kind:"fees", g:{fee:5.01, feeTo:"0x1234…abcd"}}`, SAMPLE | `[["Fee rates are between 0% and 5%", false], ["Fee recipient is not a registered DAP fee wallet", false]]` | AC24, AC25 |
| EX27 | settingsCheck `{kind:"fees", g:{lenderFee:-0.1, feeTo:"0x51AB…0e77"}}`, SAMPLE | `[["Fee rates are between 0% and 5%", false], ["Fee recipient is a registered DAP fee wallet (DAP Fee Wallet 2 · BitGo)", true]]` | AC24, AC25 |
| EX28 | SAMPLE에서 `globals.feeTo`를 "0x7d1e…0000"으로(앞 6자만 Wallet 1과 같음) | Fee recipient "0x7d1e…0000", Wallet "—" | AC17 |
| EX29 | settingsCheck `{kind:"fees", g:{feeTo:"0x7d1e…0000"}}`, SAMPLE | `[["Fee rates are between 0% and 5%", true], ["Fee recipient is not a registered DAP fee wallet", false]]` | AC25 |
| EX30 | settingsCheck `{kind:"mins", g:{minLend:0}}`, SAMPLE | `[["Minimums are positive", false]]` | AC26, AC27 |
| EX31 | settingsCheck `{kind:"mins", g:{minBorrow:2000}}`, SAMPLE | `[["Minimums are positive", true]]`(SAMPLE `limits`의 값과 관계없다) | AC26, AC27 |
| EX32 | settingsCheck `{kind:"collat", a:"ACRED", max:-5, a1:0, a2:1}`, SAMPLE | `[["Max Borrow -5% < Alert 1 0% < Alert 2 1% < lowest LLTV 55%", true], ["LTV steps are between 0% and 100%", false]]` | AC23, AC32 |
| EX33 | settingsCheck `{kind:"collat", a:"tMSFT", max:40, a1:45, a2:100}`, SAMPLE | `[["Max Borrow 40% < Alert 1 45% < Alert 2 100% < lowest LLTV 100%", false], ["LTV steps are between 0% and 100%", false]]` | AC23, AC32 |
| EX34 | SAMPLE에서 `globals.lenderFee`를 -0, `globals.minBorrow`를 -0으로 | Lender Fee Rate 칸 "0.00% · not charged for now", Min Borrow Amount "0 USDC" | AC15, AC34 |
| EX35 | SAMPLE에서 `globals.fee`를 0.125, `globals.minLend`를 1000.5로 | Borrower Fee Rate 칸 "0.13%", Min Lend Amount "1,001 USDC" | AC15, AC18, AC35 |
| EX36 | SAMPLE에서 `globals.fee`를 0.6으로 | Fees 표 아래 설명 문구는 SAMPLE일 때와 같다("… DAP 50 at 0.50%. …") | AC16 |
| EX37 | SAMPLE에서 `globals.lenderFee`를 -0.001, `globals.minBorrow`를 -0.4로 | Lender Fee Rate 칸 "-0.00%"(` · not charged for now` 없음), Min Borrow Amount "-0 USDC" | AC36 |
| EX38 | SAMPLE | [Request change] id `lst-request-change`, `data-action` `lst-request-change`. [+ Add collateral] id `lst-add-collateral`, `data-action` `lst-add-collateral`. [Remove] 3개: id `lst-remove-1`·`lst-remove-2`·`lst-remove-3`, `data-value` ACRED·BUIDL·tAAPL, `data-action`은 모두 `lst-remove-collateral` | AC38 |
| EX39 | EX11과 같은 데이터(BUIDL 제거 대기) | [Remove]는 2개: id `lst-remove-1`(`data-value` ACRED), `lst-remove-3`(`data-value` tAAPL). `lst-remove-2`는 없다 | AC38 |

## 5. 인터페이스·데이터 변경

### 5.1 입력 계약

- 보장하는 곳: 앞단이 검증한다(Q1 (가)). 화면 데이터의 형식은 `web/data/` 모듈 경계(나중에 백엔드 응답 스키마 검증)에서, settingsCheck의 `payload`·`state` 형식은 호출 스펙(LST-002, APR-002)이 5장 형식대로 보장한다. 이 스펙은 형식이 맞는 입력만 다루고, 형식 이탈 입력(필수 필드 누락, 숫자 자리에 `null`이나 문자열, `collat_remove` 요청의 `payload` 누락, `collat`의 같은 `a` 중복 등)에 대한 동작은 정하지 않는다.
- settingsCheck의 `kind`는 `collat`, `fees`, `mins` 중 하나만 들어온다. 2단계 `limits`는 LST-002·APR-002가 넘기지 않는다(Q1).
- settingsCheck의 `payload.g`에는 그 `kind`의 키만 들어온다. LST-002가 보장한다(Q9).
- 정상 입력으로 다루는 경우
  - 빈 목록: `collat`, `requests`, `setHist`, `markets`, `treasury`
  - 선택 항목의 누락: 담보의 `issuer`가 빈 문자열이거나 없음, 요청의 `payload`에 `a`가 없음(`settings` 외 유형)
  - settingsCheck의 `payload.g`가 일부 항목만 있거나 없음(없는 항목은 현재 값으로 검사한다)

### 5.2 settingsCheck

LST-002(입력 검증)와 APR-002(승인 시 재검사)가 이 형식으로 부른다.

- 위치와 이름: `web/lib/settings.ts`의 `export function settingsCheck(payload, state)` — `[답변 Q17]`
- `state`: `{ globals, limits?, treasury, markets }`. 필드 이름과 뜻은 `SAMPLE`의 같은 이름 항목이다. `limits`는 읽지 않으므로 선택 항목이다 — `[답변 Q17]`(프로토타입은 전역 `S`를 읽는다. 레포는 `web/lib/`가 DOM과 전역에 의존하지 않는다). 1단계 settingsCheck는 `limits`를 읽지 않는다(Q4)
- 반환: `[[label: string, ok: boolean], ...]` — 프로토타입과 같다

payload 형식

| kind | 필드 | 내용 |
|---|---|---|
| `collat` | `a` | 담보 이름(`collat[].a`) |
| `collat` | `max` | 새 Max Borrow LTV(%) |
| `collat` | `a1` | 새 Alert 1 LTV(%) |
| `collat` | `a2` | 새 Alert 2 LTV(%) |
| `fees` | `g` | `fee`, `lenderFee`, `feeTo` 중 바꿀 항목만 |
| `mins` | `g` | `minBorrow`, `minLend` 중 바꿀 항목만 |

`collat` 형식은 예시 데이터의 REQ-L-0012 `payload`와 같다.

### 5.3 화면 함수

- 형식: `(data) => string`. `data`는 `SAMPLE`과 같은 모양이다(`web/app.js`의 `VIEWS[key](SAMPLE)`).
- 화면 키: `settings`(공통 문서 3장 route). 메뉴 등록과 화면 틀은 FND-001이 제공한다.
- 읽는 항목: `collat`, `markets`, `requests`, `globals`, `treasury`, `setHist`
- 승인 대기 배너 색: `styles.css`에 `.banner.info`(기존 토큰 `--info-bg`, `--info`)를 둔다. FND-001 `banner()` 부품은 고치지 않는다(Q15).

버튼 연결(Q14). LST-002·LST-003은 아래 동작 이름으로 모달을 연결한다. 이 스펙은 `web/app.ts`에 세 동작을 빈 동작으로 등록해 둔다.

| 버튼 | id | 동작 이름(`data-action`) | `data-value` |
|---|---|---|---|
| [Request change] | `lst-request-change` | `lst-request-change` | 없음 |
| [+ Add collateral] | `lst-add-collateral` | `lst-add-collateral` | 없음 |
| [Remove] | `lst-remove-{n}`(n = 승인 담보 표 행 순번, 1부터) | `lst-remove-collateral` | 그 행 담보의 `a` |

### 5.4 데이터 변경

없음. 필요한 필드가 모두 `SAMPLE`에 있다.

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 | 근거 |
|---|---|---|
| `collat`이 빈 배열 | 표 머리 8열만 그리고, 빈 목록 표시는 FND-001 표 부품의 기본 동작을 따른다 | [기획] 공통 3장 "공통 부품은 FND-001이 정한다" |
| 담보에 Active 마켓이 없다 | Markets 칸 "0"(EX9). settingsCheck `collat`의 minL은 100(EX24) | [기획] 프로토타입 `ms.length?…:""`, `:100` |
| 만기가 지났지만 저장된 `status`가 `Active`인 마켓 | Markets 칸 수와 최저 LLTV에 포함한다(SAMPLE의 MKT-1031) | [기획] 프로토타입 `m.status==="Active"` |
| LLTV가 더 낮은 `Unregistered` 마켓이 있다 | 셈과 최솟값에서 뺀다(SAMPLE의 MKT-0612, LLTV 50%) | [기획] 프로토타입 `m.status==="Active"` |
| `feeTo`가 등록 지갑과 맞지 않는다 | Wallet "—"(EX16). settingsCheck `fees` 둘째 원소 실패(EX26) | [기획] 프로토타입 `treasuryOf` |
| `feeTo`의 앞 6자만 등록 지갑과 같다 | 등록 지갑이 아니다. Wallet "—"(EX28), settingsCheck `fees` 둘째 원소 실패(EX29). 전체 주소 비교, 대소문자 무시 | [답변 Q8] |
| settingsCheck `payload.g`에 그 `kind`가 검사하지 않는 키(예: `kind:"fees"`에 `minBorrow`) | 입력 계약 밖이다. LST-002가 그 `kind`의 키만 담는 것을 보장하고, settingsCheck는 다른 키를 검사하지 않는다 | [답변 Q9] |
| settingsCheck `collat`의 단계 값이 0 이하이거나 100 이상(순서는 맞음) | 순서 원소 바로 뒤에 실패 원소 `["LTV steps are between 0% and 100%", false]` 하나를 돌려준다(AC32, EX32). 모두 범위 안이면 이 원소가 없다(AC33) | [답변 Q10], [답변 Q11] |
| settingsCheck `mins`에서 `state.limits`가 없거나 값이 작다 | 결과에 영향이 없다. `limits`를 읽지 않는다(AC27, EX31) | [답변 Q4] |
| 표시 값이 -0 | 0과 같은 글자로 보인다(AC34, EX34) | [답변 Q6] |
| 표시 값이 -0이 아닌 음수이고 반올림하면 0 | `-`가 붙은 0 글자로 보이고, Lender Fee에 ` · not charged for now`가 붙지 않는다(AC36, EX37) | [답변 Q12] |
| 대기 중인 `settings` 요청이 여러 건 | 배너를 건마다 한 줄씩(EX2) | [기획] 프로토타입 `pds.map` |
| 대기 중인 `collat_add` 등 다른 유형 요청 | 배너를 만들지 않는다(EX4) | [기획] 프로토타입 `r.type==="settings"` |
| `setHist`가 빈 배열 | EX19 | [기획] 프로토타입 빈 표 문구 |
| 데이터 값에 HTML 특수 문자 | 글자 그대로 보이고 요소가 생기지 않는다(EX20) | [코드] CLAUDE.md |
| 권한: `lp` 역할 | 이 화면을 볼 수 없다. 처리는 FND-001의 역할별 메뉴 규칙을 따른다 | [기획] 공통 4장 "`lp` 역할은 LP Console만 본다" |
| 권한: `ops`, `appr`, `co` 역할 | 같은 화면을 보인다. 역할에 따른 분기는 없다 | [기획] 프로토타입 `vSettings`(역할 조건 없음) |
| 외부 호출 실패 | 해당 없음. 이 스펙은 예시 데이터 모듈에서 읽고 외부를 부르지 않는다 | [기획] 공통 7장 "실제 체인 조회와 백엔드 연동은 이번 범위 밖" |
| 중복 요청 | 해당 없음. 이 화면은 쓰기 동작이 없다. 요청 생성은 LST-002, LST-003이 맡는다 | [기획] 이번 범위 "빼는 것" |
| settingsCheck 경계 값: 요율 0 또는 5 | 통과(EX25) | [기획] 본문 C "요율 0~5%" |
| settingsCheck 경계 값: LTV 단계가 서로 같다 | 실패(EX23) | [기획] 프로토타입 `p.max<p.a1&&…` |
| settingsCheck 형식 이탈(`kind` 범위 밖, 필드 누락, 숫자가 아님) | 입력 계약 밖이다. 호출 스펙(LST-002, APR-002)과 데이터 모듈이 보장하며 이 스펙은 동작을 정하지 않는다(5.1) | [답변 Q1] |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 입력 계약: 화면 데이터(`SAMPLE`, 나중에 백엔드 응답)와 settingsCheck의 `payload`·`state` 형식을 누가 보장하는가. (가) 앞단에서 검증: 데이터 모듈과 호출 스펙(LST-002, APR-002)이 5장 형식을 보장하고, 이 스펙은 형식이 맞는 입력만 다룬다. (나) 이 기능이 처리: 형식 이탈 시 규칙을 정한다(예: `kind`가 범위 밖이면 빈 배열, 숫자가 아닌 값은 그 항목 실패). 프로토타입은 `limits`·`mins`·`fees`가 아닌 `kind`를 모두 `collat`으로 처리한다. 2단계 `limits`가 들어오면 어떻게 할지도 함께 정한다. (나)를 고르면 함께 정할 것: `g`의 값이 `null`이거나 문자열일 때(프로토타입식 비교에서는 `g.fee=null`이 `null>=0 && null<=5`로 0~5% 검사를 통과하고, `"3"`도 통과한다. LST-002 프로토타입은 입력을 `+this.value`로 숫자로 만든다), `markets[].lltv`가 없을 때(Markets 칸 "lowest LLTV NaN%"), 화면 데이터의 필수 필드가 없을 때("undefined" 표시), `collat_remove` 요청에 `payload`가 없을 때(프로토타입은 예외로 멈춘다), `collat`에 같은 `a`가 두 행일 때. 빈 배열을 돌려주는 규칙이면 LST-002·APR-002가 `every`로 판정할 때 통과로 읽힌다는 점도 함께 본다 — D2에서 정한 부분((가)면 전체): (가) 앞단이 보장한다. 형식 검증 위치는 web/data/ 모듈 경계(나중에 백엔드 응답 스키마 검증)로 하고, 화면은 형식이 맞는 입력만 받는다. 화면 스펙에서 형식 이탈 처리는 범위 밖이다. | 문서대로: D2 (가) 앞단이 보장한다. settingsCheck에는 `kind`가 collat·fees·mins인 payload만 들어오며 2단계 `limits`는 LST-002·APR-002가 넘기지 않으므로 이 스펙은 다루지 않는다. (테스트 판단: Claude) (반영: 5.1, 6절) |
| Q2 | [+ Add collateral], [Remove] 버튼을 이 스펙에서 둘 것인가, 그리고 세 버튼([Request change] 포함)을 LST-002·LST-003이 구현되기 전에 누르면 어떻게 되는가. "이번 범위"는 표 8열(Remove 칸 포함)을 넣고 "빼는 것"은 [+ Add collateral], [Remove](LST-003)를 뺀다. [Request change]는 모달만 빠지므로 버튼은 둔다(AC1). 공통 3장은 "버튼 위치와 '누르면 그 모달이 열린다'는 연결은 화면 스펙이 정한다"고 한다. 선택지: (가) 버튼을 두고 연결만 정한다(구현 전에는 아무 동작 없음) (나) 비활성으로 둔다 — `disabled` 속성인지 `aria-disabled`인지, 키보드 포커스가 가는지, 공통 기준 B13과의 관계도 정한다 (다) [+ Add collateral], [Remove]는 그리지 않고 LST-003이 더한다 — 이때 8번째 칸은 빈 칸으로 남는다. 연결을 이 스펙이 맡으면 연속으로 눌렀을 때 모달이 두 번 열리는지도 정한다 — D6에서 정한 부분((나)의 비활성 속성 부분): (가) disabled 속성. 비활성 이유가 있으면 옆에 짧은 글자(예: Pending)를 함께 보여 색만으로 구분하지 않는다. — D16에서 정한 부분(구현 전 동작 부분): (나)+(다) 대상 화면으로 가는 버튼·행은 주소 이동까지만 하고(대상이 없으면 FND-001의 "Not built yet."), 대상 스펙의 모달은 열지 않는다. 이 스펙의 AC는 이동 요청까지만 판정하고 나머지는 대상 스펙에서 판정한다. | (가) [+ Add collateral]과 [Remove](AC13 조건)를 그리고, 세 버튼은 LST-002·LST-003의 모달을 여는 연결만 이 스펙이 둔다. 대상 스펙 구현 전에는 눌러도 아무 동작이 없고, 모달 열림과 연속 누름은 LST-002·LST-003에서 판정한다. (테스트 판단: Claude) (반영: 2절 제외, AC2, AC7, AC13, EX5~EX7) |
| Q3 | "이번 범위"의 "해당 항목 잠금 표시"가 배너 문구("only … is locked")만을 뜻하는가, 아니면 대기 중인 항목(예: ACRED 행)에 별도 잠금 표시를 하는가. 1단계 화면과 프로토타입에는 배너만 있다. 별도 표시라면 모양과 대상 판정 규칙(요청 `target`("ACRED LTV steps", "Fees", "Minimums")과 행·카드의 대응, LST-002의 `rcLock`과 같은 판정인지), `collat_add`·`collat_remove` 대기도 잠금으로 볼지도 정한다 | 배너 문구만 뜻한다. 1단계 화면과 프로토타입대로 행이나 카드에 별도 잠금 표시를 두지 않는다. (테스트 판단: Claude) (반영: AC5) |
| Q4 | `mins` 저장 검증의 "Min Borrow ≤ 가장 낮은 1인 한도"(본문 C, 프로토타입)를 1단계에도 두는가. 대출 한도(`limits`)는 2단계이고 도입 여부가 결정 대기다. 둔다면 프로토타입대로 `limits`의 `ap`, `dp`, `mc` 최솟값과 비교하고 문구는 `Min Borrow {fmt(minBorrow,0)} ≤ lowest per-investor limit {fmt(최솟값,0)}`인가. 그 경우 1단계에서 쓰지 않는 예시 값(`ap` 1,000,000)이 Min Borrow의 상한이 되는 것과, `state.limits`가 없을 때의 동작도 정한다. 두지 않으면 1단계에는 Min Borrow 상한 검사가 없다 | 1단계에는 두지 않는다(대출 한도는 2단계). (공통 결정 D60, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R16, AC27, EX30, EX31, 5.2, 6절) |
| Q5 | Fees 설명 문구의 예시("10,000 lent → borrower receives 9,950, DAP 50 at 0.50%")를 고정 문구로 둘지, 현재 `globals.fee`로 계산해 보일지. 고정이면 요율이 바뀌어도 0.50% 예시가 남는다(CLAUDE.md "화면 코드에 데이터 값을 직접 적지 않는다"와도 걸린다). 계산이면 예시 금액(10,000)의 출처, 반올림(Q6), 요율이 0%일 때의 문구를 정한다. 결정 대기 항목인 주선료 산식과 Lender Fee 차감 방식(Morpho 확인)이 정해지면 문구와 Fees 표의 Charged on 글자가 바뀌는지도 정한다 — D3에서 정한 부분(주선료 산식 결정 뒤 문구 변경 부분): (가) 결정 전까지 현재 예시 데이터·프로토타입 값과 문구로 1단계를 개발한다. | 고정 문구로 둔다. D3에 따라 1단계 화면의 문구를 그대로 쓰고 현재 요율로 계산하지 않는다. (테스트 판단: Claude) (반영: AC16, EX36) |
| Q6 | 결정 대기 "반올림"이 이 화면의 표시 자릿수에 적용되는가. 현재 프로토타입대로면 LTV 단계는 저장값 그대로(예: 40.5%), 수수료는 소수 2자리, 최소 금액은 소수 없이 반올림 표시다. 함께 정할 것: Markets 칸 가장 낮은 LLTV의 표시 자릿수, 정확히 절반인 값(`fmt`의 `toLocaleString` 기본 규칙으로 0.125 → "0.13", 1000.5 → "1,001"), 음수 0(`lenderFee`가 -0이면 "-0.00% · not charged for now", 최소 금액은 "-0 USDC"), 0보다 크고 0.005 미만인 `lenderFee`("0.00%"로 보이지만 " · not charged for now"가 붙지 않는다. 표시 0과 판정 0 중 어느 쪽에 맞출지) | fmt(toLocaleString) 반올림을 그대로 쓴다. 음수 0은 0으로 보인다("0.0%", "0.00"). (공통 결정 D14, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC34, AC35, EX34, EX35, 6절) |
| Q7 | Lender Fee를 변경 요청 대상에 넣는가. 본문 A의 Request change 탭은 "수수료(Borrower Fee · 수령 주소)"만 적고, 본문 C는 Lender Fee도 "변경 = 요청 → 승인"이라 하며, 프로토타입 settingsCheck는 `lenderFee`의 0~5% 범위도 검사한다. 이 스펙은 프로토타입대로 `fees` 검사에 `lenderFee`를 넣었다(AC24). 바꿀 수 없는 값이면 검사에서 빼는가 | 넣는다(프로토타입, 본문 C). (공통 결정 D57, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC24 그대로 유지, 0절) |
| Q8 | 수수료 수령 주소의 등록 지갑 판정을 주소 전체 비교로 확정해도 되는가. 본문 C는 "등록된 DAP 수수료 지갑(BitGo)만 허용"이고, 프로토타입(공통 8장 `AMATCH`)은 앞 6자만 비교한다(`0x` 포함이라 실제로는 16진수 4자). 기획 문서의 우선 규칙에 따라 본문대로 전체 비교로 고쳤고(AC17, AC25, EX28, EX29), 대소문자 무시와 `feeTo` 앞뒤 공백 제거는 프로토타입을 따랐다. 확인할 것: 전체 비교가 맞는지, 대소문자를 무시하는지(EX27의 `0x51AB…0e77`이 통과하는 근거), 예시 데이터의 줄인 표기("0x7d1e…a930")를 그대로 비교하는지. LST-002 프로토타입의 입력 안내("0x51ab… passes")와 입력값을 지갑 주소로 바꾸는 동작도 이 답에 맞춰야 한다 | (나) 전체 주소가 같아야 일치로 본다. 대소문자는 무시한다. 예시 데이터의 줄인 표기는 문자열 그대로 비교한다. (공통 결정 D54, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC17, 6절) |
| Q9 | settingsCheck의 `payload.g`에 그 `kind`가 검사하지 않는 키가 섞여 오면 어떻게 하는가(예: `kind:"fees"`에 `g.minBorrow:0`). 지금 규칙(AC22)으로는 `fees` 검사가 `minBorrow`를 보지 않아 통과하고, APR-002 프로토타입 `applyReq`는 승인 때 `g` 전체를 `globals`에 덮어쓰므로 검사 없이 값이 바뀐다. LST-002 프로토타입은 그 `kind`의 키(`fees`: `fee`, `lenderFee`, `feeTo` · `mins`: `minBorrow`, `minLend`)만 담는다. 선택지: (가) 무시하고 통과 (나) 그 `kind`의 키 밖의 키가 있으면 실패 원소를 더한다(문구도 정한다) (다) Q1 (가)로 보고 LST-002가 보장한다 | (다) D2(Q1 (가))에 따라 LST-002가 그 `kind`의 키(`fees`: fee·lenderFee·feeTo, `mins`: minBorrow·minLend)만 담는 것을 보장하고, settingsCheck는 다른 키를 검사하지 않는다. (테스트 판단: Claude) (반영: AC22, 5.1, 6절) |
| Q10 | `collat` 검사에 LTV 단계 값 자체의 범위 검사를 더하는가. 지금은 순서와 가장 낮은 LLTV만 보므로 `{max:-5, a1:0, a2:1}`도 통과한다. 본문은 순서와 가장 낮은 LLTV만 적었다. 더한다면 하한(0 초과), 상한, 자릿수 제한과 문구를 정한다 | 순서 검사에 더해, LTV 단계는 0 초과 100 미만, 최소 금액은 0 초과를 검사하고 어긋나면 settingsCheck가 실패 문구를 돌려준다. (공통 결정 D42, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R20, AC23, AC32, AC33, EX21~EX24, EX32, EX33, 6절. 최소 금액 0 초과는 기존 AC26과 같다. 문구와 원소 구성은 Q11) |
| Q11 | Q10에 따른 `collat` LTV 단계 범위 검사(0 초과 100 미만)의 결과 형식. (가) 순서 원소와 별도 원소로 둔다 — 문구(예: `LTV steps are between 0% and 100%`), 원소 위치(순서 원소 앞인지 뒤인지), 통과일 때도 원소를 두는지 정한다 (나) 순서 원소 하나에 합친다 — 문구를 어떻게 바꾸는지 정한다. 이 경우 AC23의 순서 원소 문구와 EX21~EX24, EX32, EX33도 바뀐다. LST-002가 이 문구를 그대로 보여 주므로 사용자가 보는 글자가 달라진다. 자릿수 제한은 Q10 답에 없어 두지 않았다 | (가) 별도 원소로 둔다. 범위를 벗어난 단계가 하나라도 있을 때만 순서 원소 바로 뒤에 통과 여부 false인 원소 하나를 두고, 문구는 `LTV steps are between 0% and 100%`로 한다. 모두 범위 안이면 이 원소를 두지 않아 AC23의 순서 원소 문구와 EX21~EX24는 바뀌지 않는다. (테스트 판단: Claude) (반영: AC23, AC32, AC33, EX21~EX24, EX32, EX33, 6절, 0절) |
| Q12 | 반올림하면 0이 되는 음수 값의 표시를 정한다. AC34는 -0만 정한다. `globals.lenderFee`가 -0.001처럼 0보다 작지만 소수 2자리로 0이 되는 값, `globals.minBorrow`·`minLend`가 -0.4처럼 정수로 0이 되는 값, `globals.fee`도 같다. Q6 답 "음수 0은 0으로 보인다"가 이 경우까지 뜻하는지, Lender Fee에 ` · not charged for now`를 붙이는지(판정 기준이 표시 0인지 값 0인지)도 함께 정한다 (현재 구현: `lenderFee = -0.001`이면 Rate 칸 "-0.00%"이고 ` · not charged for now`가 붙지 않는다. `minBorrow = -0.4`이면 "-0 USDC"다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC36, EX37, 6절) |
| Q13 | 승인 담보, Fees, Minimums, Change history 카드가 서로 형제로 나란히 놓여야 하는지(한 카드 안에 다른 카드가 들어가면 안 되는지) 정한다. 정하면 테스트로 고정할 수 있다(검증 변이 "나", web/views/settings.ts:156 승인 담보 카드의 `</section>` 제거) (현재 구현: 네 카드가 각각 `<section>`으로 형제로 놓인다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC37) |
| Q14 | 세 버튼의 고정 id와 동작 이름을 정한다. LST-002·LST-003이 이 이름으로 모달을 연결해야 한다 (현재 구현: id `lst-request-change`, `lst-add-collateral`, `lst-remove-{행 순번, 1부터}`. 동작 이름 `lst-request-change`, `lst-add-collateral`, `lst-remove-collateral`이고 [Remove]의 `data-value`는 담보 `a`. 세 동작은 app.ts에 빈 동작으로 등록되어 있다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC38, EX38, EX39, 5.3) |
| Q15 | AC30의 "FND-001 배너 부품의 info 색조"를 어떻게 만족하는가. FND-001 `banner()` 부품은 `info` 색조를 받지 않는다(tone 타입이 `Exclude<Tone, 'info'>`). 화면에서 같은 마크업을 직접 쓰는 것으로 둘지, FND-001 부품에 `info`를 더할지 정한다 (현재 구현: 기존 부품을 고치지 않고 화면이 `<div class="banner info">`를 직접 만들며, `styles.css`에 기존 토큰 `--info-bg`, `--info`로 `.banner.info`를 더했다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC30, 5.3) |
| Q16 | Fees·Minimums 카드의 라벨-값 줄과 안내 문구의 표시 형식, 표 칸 줄바꿈을 정한다. 스펙은 글자만 정하고 배치를 정하지 않았다 (현재 구현: Fee recipient·Wallet, Min Borrow Amount·Min Lend Amount는 기존 Dashboard·Position Detail의 `kv-row` 마크업이다. Fees 설명 문구와 이력 안내 문구는 `<p class="muted">`다. Fees 표의 Charged on·Paid by 칸과 이력 표의 Change·Applies from 칸만 줄바꿈을 허용하고 최소 폭은 140px다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC39) |
| Q17 | 다음 `[추정]` 항목을 현재 구현대로 확정하는가? (1) 5.2 settingsCheck의 위치와 이름 `web/lib/settings.js`(= `.ts`)의 `settingsCheck(payload, state)` (2) 5.2 `state` 형식 `{ globals, limits, treasury, markets }` (현재 구현: `web/lib/settings.ts`의 `settingsCheck(payload, state)`, `state = { globals, limits?, treasury, markets }`. `limits`는 읽지 않으므로 선택 항목이다) | 현재 구현대로 (테스트 판단: Claude) (반영: 5.2, 0절) |
