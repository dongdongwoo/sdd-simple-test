# EARN-003: Earn › Register vault (Modal)

- 상태: 승인
- 기획 문서: docs/planning/earn-register-vault.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 14개, AC 49개, 예시 30행, 미결 질문 35개(Q1~Q35 모두 답변 반영됨. 미결 0개)
- 추정 항목: 없음
- 분할 제안(AC 40개 초과): 스펙은 하나로 두고, 따로 개발·검증한다면 (1) 모달 열기·닫기·키보드·배치(R1, R12, R13, R14: AC1~AC4, AC32~AC34, AC36, AC38, AC40, AC43, AC45, AC48), (2) 주소 읽기와 배너(R2, R3, R9: AC5~AC10, AC23, AC27, AC37), (3) 입력 칸과 제출 검사(R4, R5, R6, R10: AC11~AC15, AC24, AC28, AC31, AC35, AC41, AC42, AC44, AC46, AC47), (4) 요청·감사 기록 생성과 승인 반영(R7, R8, R11: AC16~AC22, AC25, AC26, AC29, AC30, AC39, AC49)으로 나눈다
- 기획 문서 안에서 서로 다른 곳:
  - 화면 설명 C는 Display Name과 Min Deposit을 둘 다 필수(`*`)로 적었으나, 프로토타입 제출 코드는 Display Name만 비었는지 검사한다. Q1 답변으로 둘 다 검사한다(AC14, AC15).
  - Min Deposit 칸의 라벨이 화면 설명 C는 "Min Deposit *", 프로토타입은 "Min Deposit (USDC)"다. Q11 답변(본문 우선)으로 "Min Deposit"(필수 표시)로 정했다(AC11).
  - 주소 칸 도움말은 "0x22ff… … fails", "0x33aa… … fails"라고 하지만, 1단계 규칙(화면 설명 "정책 · 확인 필요", 프로토타입 `!AC()` 분기)에서는 자동 확인이 없어 두 주소도 제출할 수 있다. 제출 가능 여부는 1단계 규칙을 따랐고(R5), Q2 답변으로 2단계 결과 문장을 없앴다(AC37). 남는 "The first 6 characters are enough."는 Q18 답변으로 주소 칸 도움말로 보인다(AC37).
  - 프로토타입은 주소, Display Name, Min Deposit 칸에 초기값을 적어 두었으나 레포 지침(CLAUDE.md "화면 코드에 데이터 값을 직접 적지 않는다")과 맞지 않는다. Q4 답변으로 빈 칸, Min Deposit만 `globals.minLend`로 정했다(AC1, AC11).
  - 프로토타입이 쓰는 `gname()`(Q3)과 `now()`(Q8)는 공통 문서 8장 정의로 정해져 본문(AC8, AC18, AC21, 5장)에 옮겼다. Q3, Q8은 지우지 않고 "공통 문서 8절로 정해짐" 메모를 남겼다.
- 범위에서 뺀 것:
  - 자동 확인 표 3종과 그 결과에 따른 [Submit for approval] 비활성: 2단계(기획 문서 "이번 범위에서 빼는 것", 프로토타입 `acT`의 class `p2`, `AC()` 분기)
  - 승인 처리와 승인 후 Vault 목록 반영의 처리(`applyReq`), 요청자 본인 승인 금지(§12.7), 승인 확인 항목 표시(`MANCK`): APR-002 범위. 반영 결과로 Vault 목록에 나타나야 하는 변화는 공통 문서 3장 경계 규칙에 따라 R11에 "APR-002의 승인 반영 뒤"로 적었다. 예외로 Q25 답변에 따라 APR-002 `vault_register` 반영 코드의 `vg` 한 줄만 이 스펙에서 고친다(AC39). `appr`가 올린 요청을 승인할 역할이 없는 것은 Q23 답변으로 APR-002 규칙을 바꾸지 않고 받아들인다(6장)
  - Vault 조건 변경(Edit, `vault_change`): EARN-004 범위(기획 문서 "이번 범위에서 빼는 것")
  - Earn 화면의 [+ Register vault] 버튼 위치: EARN-001 범위(공통 문서 3장 "스펙 사이의 경계"). 버튼을 누르면 이 모달이 열리는 연결은 Q24 답변으로 이 스펙이 정한다(R14, AC38)
  - 모달 틀, 토스트(공통 부품), 감사 기록 함수: FND-001 범위(공통 문서 3장). 역할 선택: FND-001 범위(공통 문서 4장). `at` 값은 공통 문서 8장 `now()`를 따른다
  - 볼트 게이트 준비 절차(게이트 등록 MKT-M2 → STK 설정): 게이트 등록은 MKT-006 범위(공통 문서 3장)
  - Vault Gate 명단 자동 동기화(개발 요구사항 P1, "MKT-04 · EARN-M1")와 결정 대기 항목 "볼트 게이트 제외 기준 · 볼트 게이트 적용 범위(4종 중)": Q10 답변으로 이 모달에 닿지 않고 게이트 관리 스펙(MKT-004, MKT-006) 범위다. 이 모달은 `CHAIN`의 `vg`를 지금처럼 배너에 보이고 `payload.vg`로 넘긴다
  - 실제 체인 조회와 백엔드 연동: 공통 문서 7장 "이번 범위 밖". 체인 읽기는 `CHAIN` 모의 데이터 조회로 대신한다
- 검토 반영(spec-review.md, spec-review-2.md):
  - Q27~Q35(검증·정합에서 나온 질문)는 모두 "현재 구현대로" 답변으로 AC41~AC49, EX28~EX30, AC40, 5장, 5.1, 6장에 반영했다
  - Q17~Q21 답변 반영으로 AC15(형식 경계), AC19·EX8·EX9(summary 소수 자릿수), AC20·EX8·EX9(`payload.alloc` 형식), AC27(읽기 실패 뒤 주소 수정), AC31(비활성 이유 글자), AC37(남는 도움말 문장)의 미정 부분을 채웠다. Q22~Q26(검토에서 나온 질문) 답변은 AC11, AC25, AC38~AC40, 2장, 5장, 6장에 반영했다
  - 사람 답변 점검 대상: 없음

## 1. 목적

운영자(Ops)가 STK가 만든 Earn 볼트의 주소를 입력해 체인 값(모의 데이터)을 읽고, 고객 앱 표시 이름과 최소 예치액을 넣어 볼트 등록 승인 요청(`vault_register`)을 올린다. 1단계에서는 자동 확인 없이 승인자가 승인 확인 항목으로 조건을 직접 확인한다.

## 2. 범위

### 포함

- Register vault 모달의 구성: 제목, 닫기, Vault address 입력, [Read from chain], [Cancel], [Submit for approval]
- 주소 대조 규칙(입력 앞 6자와 `CHAIN` 키 앞 6자를 대소문자 구분 없이 비교)과 읽기 결과 표시(성공 배너, 실패 배너)
- 읽기 성공 뒤의 입력 칸: Display Name, Min Deposit, Expose on approval
- 1단계 제출 활성 규칙, 필수 입력 검사
- 모달의 키보드·포커스 동작(FND-001 공통 모달 부품을 따름), 데이터 보존 범위(메모리)
- 제출 시 승인 요청(`vault_register`) 생성, 감사 기록, 완료 토스트, 모달 닫기
- APR-002의 승인 반영 뒤 Vault 목록에 나타나야 하는 변화의 명시(반영 처리는 APR-002)
- Earn 화면의 [+ Register vault]를 누르면 이 모달이 열리는 연결. EARN-001 AC27의 "아직 만들지 않은 동작"을 채우며, EARN-001 테스트 가운데 "아무 일도 없다"를 확인하는 단언만 이 동작에 맞게 고친다(Q24)
- APR-002 `vault_register` 반영 코드에서 `vg` 한 줄: `payload.vg`가 `null`이면 새 볼트의 `vg`도 `null`로 둔다(Q25)

### 제외

- 0장 "범위에서 뺀 것"의 항목 전부

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | 모달을 열면 읽기 결과가 없는 상태로 시작하고, ✕와 [Cancel]은 데이터를 바꾸지 않고 모달을 닫는다 | [기획] 프로토타입 `registerVault()`, `closeM()` |
| R2 | [Read from chain]은 주소 입력을 대조 규칙으로 `CHAIN`의 키와 비교해 일치하는 볼트를 읽고, 일치하면 입력 칸을 그 키로 바꾼다 | [기획] 프로토타입 `AMATCH`, 범위 "주소 대조 규칙(앞 6자 일치)" |
| R3 | 읽기 결과를 배너로 보인다. 성공이면 자산, Curator, 수수료, 배분 마켓, 볼트 게이트를 보이고, 실패면 볼트가 없다는 문구를 보인다 | [기획] 화면 설명 A "체인에서 자산 · Curator · 수수료 · 배분 마켓 · 볼트 게이트 읽기", 프로토타입 `rvBody` |
| R4 | 읽기가 성공했을 때만 Display Name(필수), Min Deposit(필수), Expose on approval(On, Off, 기본 On) 입력 칸을 보인다 | [기획] 화면 설명 C, 프로토타입 `rvBody` |
| R5 | 1단계에서 [Submit for approval]은 읽기가 성공한 상태일 때만 활성이고, 읽은 값의 내용(배분 마켓 등록 여부, 볼트 게이트 유무)과 관계없이 활성이다 | [기획] "정책 · 확인 필요" 1단계 문장, 프로토타입 `!AC()` 분기 |
| R6 | 제출 시 Display Name, Min Deposit 순서로 입력을 검사하고, 걸리면 요청을 만들지 않고 첫 사유 하나만 안내한다 | [기획] 프로토타입 제출 코드 `toast('Fill the required fields')`, 화면 설명 C, [답변 Q1] |
| R7 | 제출하면 승인 요청 한 건(`vault_register`)을 공통 형식으로 만들어 요청 목록 맨 앞에 넣는다 | [기획] 범위 "제출 시 승인 요청(vault_register) 생성", 프로토타입 `newReq(...)`, 공통 문서 6장 |
| R8 | 요청을 만들면 감사 기록 한 건을 남기고, 완료 토스트를 보이고, 모달을 닫는다 | [기획] 범위 "감사 기록", 공통 문서 8장 `newReq`, `audit` |
| R9 | 2단계 요소(자동 확인 표)는 그리지 않는다 | [기획] 범위 "자동 확인 표(2단계)" 제외, 프로토타입 `acT` class `p2` |
| R10 | 입력 컨트롤은 고정 id를 가진다 | [코드] CLAUDE.md 화면 규칙 "모든 입력 컨트롤에 고정 id", [기획] 프로토타입 id |
| R11 | APR-002의 승인 반영 뒤 Earn Vault 목록에 요청한 볼트가 나타나고, Expose on approval이 On이었으면 승인 즉시 노출된다 | [기획] 이번 범위에서 빼는 것 "승인 후 Vault 목록 반영(APR-002의 applyReq)", 화면 설명 C "승인 즉시 노출 기본 On", 공통 문서 3장 "스펙 사이의 경계" |
| R12 | 모달의 키보드·포커스 동작은 FND-001 공통 모달 부품을 따른다(Esc로 닫기, 바깥 클릭으로 닫지 않기, 첫 포커스, 포커스 가두기, 닫은 뒤 포커스 복귀, 입력 칸 Enter 무동작) | [답변 Q13] |
| R13 | 만든 요청, 감사 기록, `seq.req`는 메모리에만 두고, 열린 모달은 새로 고침·화면 주소 변경 때 닫는다 | [답변 Q16] |
| R14 | Earn 화면의 [+ Register vault]를 누르면 이 모달이 열린다(EARN-001 AC27의 "아무 동작 없음"을 대신한다) | [답변 Q24] |

## 4. 수용 기준 (AC)

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | Earn 화면 | 모달을 연다 | 제목 "Register vault", 닫기 버튼 "✕", 라벨 "Vault address"와 필수 표시, 주소 입력 칸(placeholder "0x…", 값은 빈 칸), [Read from chain], [Cancel], [Submit for approval]이 보인다([Submit for approval]의 활성 여부는 AC12, 도움말은 AC37). 읽기 결과 배너와 Display Name 칸은 없다 | [기획] 1단계 화면 EARN-M1, 빈 주소 칸은 [답변 Q4] |
| AC2 | R1 | 모달이 열려 있다(읽기 전이든 후든) | [Cancel]을 누른다 | 모달이 닫히고 요청 목록, 감사 기록, `seq.req`가 열기 전과 같다 | [기획] 프로토타입 `closeM()` |
| AC3 | R1 | 모달이 열려 있다 | ✕를 누른다 | AC2와 같다 | [기획] 프로토타입 `closeM()` |
| AC4 | R1 | 읽기에 성공한 뒤 모달을 닫았다 | 모달을 다시 연다 | 읽기 결과 배너와 Display Name 칸이 없고 [Submit for approval]이 비활성이다 | [기획] 프로토타입 `registerVault()`의 `read:null` |
| AC5 | R2 | 주소 칸에 임의 문자열 | [Read from chain] | 입력의 앞뒤 공백을 지운 값의 앞 6자와 `CHAIN` 각 키의 앞 6자를 소문자로 바꿔 비교한다. 같은 키가 있으면 그 키의 값을 읽은 것으로 한다 | [기획] 프로토타입 `AMATCH` |
| AC6 | R2 | AC5에서 일치하는 키가 있다 | [Read from chain] | 주소 칸의 값이 일치한 키 전체로 바뀐다 | [기획] 프로토타입 `if(k)UI.rv.addr=k` |
| AC7 | R2, R3 | AC5에서 일치하는 키가 없다(빈 입력, 6자 미만 입력 포함. `CHAIN` 키는 모두 6자 이상이므로 6자 미만 입력은 항상 일치하지 않는다) | [Read from chain] | "No vault found at this address." 배너가 오류(`bad`) 색조로 보이고, Display Name 등 입력 칸이 없고, [Submit for approval]이 비활성이다. 주소 칸은 입력값의 앞뒤 공백을 지운 값으로 바뀐다 | [기획] 프로토타입 `read='none'` 분기, `banner bad`, `UI.rv.addr=$('#va').value.trim()` |
| AC8 | R3 | 읽기 성공 | 배너를 본다 | 배너는 중립(`neu`) 색조이고, 문구는 "Asset {asset} · Curator {curator} · Fee {fee} · Allocations: {alloc} · Share gates (receive · send): {게이트 표시}"이다. 중괄호 값은 읽은 `CHAIN` 항목의 같은 이름 필드다. 게이트 표시는 `vg`가 `null`이면 "not set"이다. 아니면 `gates`에서 `addr`가 `vg`와 같은 게이트를 찾아(`kind`, `st`는 보지 않는다) 있으면 그 `name`, 없으면 "{vg} (not registered)"다 | [기획] 프로토타입 `rvBody` 배너, `banner neu`, 공통 문서 8장 `gname`, `gateOf` |
| AC9 | R3 | 읽기 실패 뒤 | 맞는 주소로 다시 [Read from chain] | 실패 배너가 사라지고 성공 배너와 입력 칸이 보인다 | [기획] 프로토타입 `render()` 재그리기 |
| AC10 | R3 | 주소 칸에 `<`, `>`, `"`, `&`가 든 문자열을 넣고 읽기 실패 | 화면을 본다 | 입력한 문자가 HTML로 해석되지 않고 글자 그대로 보인다. 배너와 입력 칸에 넣는 데이터 값도 같다 | [코드] CLAUDE.md "반드시 `esc()`를 거친다" |
| AC11 | R4 | 모달을 연 뒤 처음으로 읽기 성공 | 입력 칸을 본다 | 라벨 "Display Name"(필수 표시), 라벨 "Min Deposit"(필수 표시, 입력 칸은 `type="text"`, `inputmode="decimal"`), "Expose on approval"(선택 상자, 선택지 On, Off 순서, 선택값 On)이 보인다. 초기값은 Display Name 빈 칸, Min Deposit은 모달을 여는 시점의 현재 `globals.minLend` 값(Lending Settings 승인으로 바뀌었으면 바뀐 값)이다 | [기획] 프로토타입 `rvBody`, 화면 설명 C "Display Name * · Min Deposit *", "승인 즉시 노출 기본 On", 라벨은 [답변 Q11], 초기값은 [답변 Q4], [답변 Q26], 입력 형식은 [답변 Q22] |
| AC12 | R5 | 모달을 막 열었다 | [Submit for approval]을 본다 | 비활성이다 | [기획] 1단계 화면 "(disabled)" |
| AC13 | R5 | 읽기 성공. 읽은 항목의 `ok`가 `false`이거나 `vg`가 `null`이어도 같다 | [Submit for approval]을 본다 | 활성이다 | [기획] 프로토타입 `r&&r!=="none"&&(...||!AC())` |
| AC14 | R6 | 읽기 성공, Display Name이 비었거나 공백뿐이다(JS `trim()` 기준. Min Deposit 값과 관계없음) | [Submit for approval] | "Fill the required fields" 토스트 하나만 보이고 모달은 열린 채로 남는다. 요청 목록, 감사 기록, `seq.req`는 바뀌지 않는다 | [기획] 프로토타입 제출 코드, 검사 순서는 [답변 Q1] |
| AC15 | R6 | 읽기 성공, Display Name은 AC14를 통과했다 | [Submit for approval] | Min Deposit은 앞뒤 공백을 지운 값이 `정수부` 또는 `정수부.소수부` 형식이고 0보다 클 때만 통과한다. 숫자는 ASCII `0`~`9`만이다. 정수부는 숫자 1자리 이상이고 "0" 한 자리가 아니면 0으로 시작하지 않으며("0.5"는 통과, "020000"은 거절), 소수부는 숫자 1~6자리다. 정수부 자릿수 상한은 없다. 그 밖의 값(빈 값, 0, 음수, "+5", ".5", "5.", "2e4", "020000", 전각 숫자 같은 ASCII 밖의 숫자, 소수 7자리 이상)이면 "Enter a positive amount" 토스트 하나만 보이고 모달은 열린 채로 남는다. 요청 목록, 감사 기록, `seq.req`는 바뀌지 않는다(EARN-004 AC31과 같은 규칙) | [기획] 화면 설명 C "Min Deposit *", [답변 Q1], [답변 Q20] |
| AC16 | R7 | 읽기 성공, 필수 입력이 채워졌다 | [Submit for approval] | 요청 목록 길이가 1 늘고, 새 요청이 목록 맨 앞에 있다. 기존 요청의 순서와 내용은 바뀌지 않는다 | [기획] 공통 문서 8장 `newReq`의 `unshift` |
| AC17 | R7 | AC16 | 새 요청을 본다 | `id`는 "REQ-L-" 뒤에 제출 직전 `seq.req`를 4자리로 0을 채워 붙인 값이고, 제출 뒤 `seq.req`는 1 크다 | [기획] 공통 문서 8장 `newReq` |
| AC18 | R7 | AC16 | 새 요청을 본다 | `type`은 "vault_register", `by`는 제출 시점의 현재 역할 키, `status`는 "In Review"다. `at`은 기준 시각(`SAMPLE.today`)에 현재 실제 시각을 1시간(3,600,000ms)으로 나눈 나머지를 더한 시각을 UTC "MM-DD HH:mm" 형식으로 쓴 값이다 | [기획] 공통 문서 8장 `newReq`, `now`, 7장 `today` |
| AC19 | R7 | AC16 | 새 요청을 본다 | `target`은 저장용 Display Name(입력값의 앞뒤 공백을 JS `trim()`으로 지우고 줄바꿈을 공백 하나로 바꾼 값, 가운데 공백은 그대로), `summary`는 "New vault {주소} · min {Min Deposit}"이다. {주소}는 읽기에 성공한 `CHAIN` 키, {Min Deposit}은 Min Deposit을 숫자로 바꾼 값을 `fmt` 천 단위 구분으로 쓴 값이다. Min Deposit(앞뒤 공백을 지운 값)에 소수부가 없으면 소수 0자리("10,000"), 소수부가 있으면 끝자리 0을 포함해 입력한 소수 자릿수 그대로("1.5", "1.123456", "12,345.50")로 쓴다 | [기획] 프로토타입 `newReq('vault_register', ...)`, 공백 처리는 [답변 Q1](D11), 줄바꿈은 [답변 Q15](D9), summary 표기는 [답변 Q1](D43), 소수 자릿수는 [답변 Q20] |
| AC20 | R7 | AC16 | 새 요청의 `payload`를 본다 | `addr`는 읽은 `CHAIN` 키, `vg`는 읽은 항목의 `vg`(없으면 `null`), `name`은 `target`과 같은 저장용 Display Name, `min`은 Min Deposit 입력값의 앞뒤 공백을 지운 값을 숫자로 바꾼 값, `expose`는 Expose on approval이 On이면 `true`, Off이면 `false`, `curator`는 읽은 항목의 `curator`다. `alloc`은 읽은 항목의 `alloc` 문자열을 쉼표로 나눈 항목마다 끝의 괄호 꼬리(" (registered)", " (not registered)" 등)와 앞뒤 공백을 떼어 마켓 이름으로 하고 `[이름, 0, "—"]`로 만든 배열의 배열이다. `CHAIN` 예시 데이터는 바꾸지 않는다 | [기획] 프로토타입 `newReq` payload, `name`은 [답변 Q1](D11), `curator`·`alloc`은 [답변 Q9], `alloc` 형식은 [답변 Q17], `min` 공백은 [답변 Q20] |
| AC21 | R8 | AC16 | 감사 기록을 본다 | 감사 기록 맨 앞에 한 건이 늘고, `action`은 "Request created · Vault registration", `target`은 요청의 `target`, `reason`은 요청의 `summary`, `who`와 `role`은 현재 역할의 `ROLES` 이름과 라벨이다. `at`은 AC18과 같은 규칙(공통 문서 8장 `now`)으로 만든 값이다 | [기획] 공통 문서 8장 `audit`, `newReq`, `now` |
| AC22 | R8 | AC16 | 화면을 본다 | "{새 요청 id} created — waiting in Approvals › Lending" 토스트가 보이고 모달이 닫힌다 | [기획] 공통 문서 8장 `newReq`, 프로토타입 `closeM()` |
| AC23 | R9 | 예시 주소 3개 중 어느 것을 읽어도 | 모달을 본다 | "Auto check" 표와 Pass, Fail 배지가 없다 | [기획] 프로토타입 `acT` class `p2` |
| AC24 | R10 | 모달 | 컨트롤 id를 본다 | Vault address 입력은 `va`, Display Name은 `vn`, Min Deposit은 `vm`, Expose on approval은 `vx`다 | [기획] 프로토타입 `id="va"`, `id="vn"`, `id="vm"`, `sel("vx",...)` |
| AC25 | R11 | AC16의 요청이 APR-002에서 승인 반영되었다 | Earn Vault 목록을 본다 | 요청한 볼트가 목록에 한 건 늘어나 있고, 그 볼트의 `exposed`는 요청의 `payload.expose`와 같다. `curator`, `alloc`은 요청의 `payload.curator`, `payload.alloc`에서 온다. `id`는 기존 볼트 id 번호의 다음 번호("VLT-xxx"), `newDep`은 `true`, `status`는 "Active", `tvl`은 0이다. `name`, `addr`, `min`은 `payload`의 값 그대로다. 반영 처리 자체는 APR-002가 한다(`vg`는 AC39) | [기획] 이번 범위에서 빼는 것 "승인 후 Vault 목록 반영", 화면 설명 C "승인 즉시 노출 기본 On", 공통 문서 3장, [답변 Q9], [답변 Q25] |
| AC26 | R7, R8 | 읽기 성공, 필수 입력이 채워졌다 | [Submit for approval]을 연달아 두 번 누른다 | 요청 목록 길이와 감사 기록 길이가 각각 1만 늘고, `seq.req`는 1만 크다 | [기획] 프로토타입 제출 코드 끝의 `closeM()` |
| AC27 | R5 | 읽기 성공 | 주소 칸의 내용을 고친다(글자를 넣거나 지운다) | 그 즉시 성공 배너와 Display Name 등 입력 칸이 사라지고 [Submit for approval]이 비활성이 된다. 다시 [Read from chain]을 눌러야 AC5~AC8대로 결과가 보인다. 읽기 실패 뒤 주소 칸을 고쳐도 그 즉시 실패 배너가 사라지고 [Submit for approval]은 비활성이다 | [답변 Q5], 읽기 실패 뒤는 [답변 Q21] |
| AC28 | R4 | 읽기 성공 뒤 Display Name, Min Deposit, Expose on approval을 바꿨다 | [Read from chain]으로 다시 읽어 성공한다(성공→성공, 성공→실패→성공, AC27로 결과가 지워진 뒤 성공 모두) | 세 칸의 값이 바꾼 값 그대로 남는다(AC11의 초기값으로 되돌아가지 않는다) | [답변 Q14] |
| AC29 | R7 | 읽은 주소가 이미 `vaults`의 `addr`에 있거나, 같은 주소의 `vault_register` 요청이 In Review이거나, Display Name이 기존 볼트의 `name` 또는 In Review `vault_register` 요청의 `target`과 같다 | 필수 입력을 채워 [Submit for approval] | 막지 않고 AC16~AC22대로 요청을 만든다. 읽기와 제출 어디에서도 중복 안내를 보이지 않는다 | [답변 Q6], [답변 Q15](D41) |
| AC30 | R7 | 현재 역할이 `ops`, `appr`, `co` 중 하나 | 모달을 열어 읽고 필수 입력을 채워 제출한다 | 세 역할 모두 막히지 않고 요청이 만들어진다. `by`와 감사 기록의 `who`, `role`은 AC18, AC21대로 그 역할의 값이다 | [답변 Q7] |
| AC31 | R5 | [Submit for approval]이 비활성이다(AC12, AC7, AC27) | 버튼을 보고 Tab으로 포커스를 옮긴다 | 버튼에 `disabled` 속성이 있고 Tab 포커스가 가지 않으며, 눌러도 아무 일도 없다. 버튼 바로 왼쪽에 "Read from chain first" 글자가 보인다. [Submit for approval]이 활성이면(AC13) 이 글자는 없다 | [답변 Q12], 이유 글자는 [답변 Q19] |
| AC32 | R12 | 모달이 열려 있다(읽기 전이든 후든) | Escape를 누른다 / 모달 바깥(오버레이)을 클릭한다 | Escape는 AC2와 같은 결과다. 바깥 클릭으로는 모달이 닫히지 않고 입력과 읽기 결과가 그대로다 | [답변 Q13] |
| AC33 | R12 | Earn 화면 | [+ Register vault]로 모달을 연 뒤 Tab, Shift+Tab을 반복하고, ✕·[Cancel]·Escape·제출 중 하나로 닫는다 | 열자마자 포커스는 주소 칸(`va`)에 있다. Tab, Shift+Tab 포커스는 모달 안의 컨트롤만 돈다. 닫은 뒤 포커스는 [+ Register vault] 버튼에 있다 | [답변 Q13] |
| AC34 | R12 | 모달이 열려 있다 | 주소 칸, Display Name 칸, Min Deposit 칸에서 Enter를 누른다(한글 조합 중 Enter 포함) | 읽기도 제출도 일어나지 않고, 토스트가 없으며, 요청 목록·감사 기록·`seq.req`·읽기 결과가 그대로다 | [답변 Q13] |
| AC35 | R6 | 읽기 성공 | Display Name 칸에 500자를 넘게 입력하거나 붙여 넣는다 / 폭 없는 문자(U+200B)만 넣고 Min Deposit을 통과하는 값으로 제출한다 | 칸(`vn`)에 `maxlength="500"`이 있어 JS `length` 500자를 넘게 들어가지 않는다 / U+200B는 `trim()`이 지우지 않으므로 빈 값이 아니며, 요청이 만들어지고 `target`과 `payload.name`은 그 문자 그대로다 | [답변 Q15](D9, D11) |
| AC36 | R13 | 요청을 하나 이상 만들었다 / 모달이 열려 있다 | 새로 고침한다 / 화면 주소(메뉴)를 바꾼다 | 새로 고침 뒤 요청 목록, 감사 기록, `seq.req`는 예시 데이터 초기값이다. 새로 고침과 화면 주소 변경 모두 열린 모달이 닫힌다 | [답변 Q16] |
| AC37 | R9 | 모달을 열었다(읽기 전이든 후든) | 주소 칸 주변을 본다 | "Examples: 0x9b2d… passes · 0x22ff… allocates to an unregistered market and fails · 0x33aa… has no DAP vault gate set and fails." 문장과 "passes", "fails" 글자가 없다. 주소 칸 도움말로 "The first 6 characters are enough."가 보인다 | [답변 Q2], 남는 문장은 [답변 Q18] |
| AC38 | R14 | Earn 화면 | [+ Register vault]를 누른다 | AC1의 모달이 열린다(EARN-001 AC27의 "아무 일도 없다"를 대신한다) | [답변 Q24] |
| AC39 | R11 | 읽은 항목의 `vg`가 `null`이라 `payload.vg`가 `null`인 요청(EX9)이 APR-002에서 승인 반영되었다 | 새 볼트를 본다 | 새 볼트의 `vg`는 `null`이다(문자열 "null"이 아니다). EARN-004 화면의 게이트 표시는 "not set"이고 "null (not registered)"는 보이지 않는다 | [답변 Q25] |
| AC40 | R12 | 모달이 열려 있다 | [Read from chain]으로 읽거나(성공, 실패), AC27로 결과가 지워져 모달 안이 다시 그려진다. 거절 토스트(AC14, AC15) 때는 다시 그리지 않는다(AC42) | 포커스는 다시 그리기 직전에 포커스가 있던 컨트롤과 같은 컨트롤에 있다. 그 컨트롤이 비활성이면 주소 칸 `va`에 있다 | [답변 Q26], 거절 토스트는 [답변 Q28] |
| AC41 | R6, R7 | 읽기 성공, Display Name은 AC14를 통과했다 | Min Deposit에 AC15 형식은 통과하지만 JS 숫자 정밀도를 넘는 값(소수 포함 유효 자릿수가 많은 값, 안전 정수 범위를 넘는 정수, 숫자로 바꾸면 `Infinity`가 되는 값)을 넣고 [Submit for approval] | 거절하지 않고 AC16~AC22대로 요청을 만든다. `payload.min`은 입력(앞뒤 공백을 지운 값)을 JS 숫자로 바꾼 값 그대로(반올림된 값, `Infinity` 포함)이고, `summary`의 {Min Deposit}은 그 숫자를 AC19 규칙(입력한 소수 자릿수)으로 `fmt` 천 단위 구분해 쓴 값이다(`Infinity`는 "∞") | [답변 Q27] |
| AC42 | R6 | 읽기 성공 뒤 Display Name, Min Deposit, Expose on approval에 값을 넣었다 | [Submit for approval]이 AC14 또는 AC15로 거절된다 | 모달 안은 다시 그려지지 않는다. 세 칸의 입력값이 거절 전과 같고, 포커스는 [Submit for approval]에 그대로 있다 | [답변 Q28] |
| AC43 | R5 | 모달이 열려 있다 | 주소 칸에 글자를 넣거나 지우거나 한글을 조합하거나 영역을 선택한 상태에서, 주소를 고치거나(AC27) [Read from chain]으로 읽는다 | 주소 칸(`va`) 요소는 모달을 열 때 한 번만 만들어지고, 읽기와 주소 수정 때는 결과 영역과 버튼 줄만 다시 그려진다. 주소 수정 때 주소 칸의 커서 위치, 선택 영역, 한글 조합 중 입력이 끊기지 않는다. 결과 지움(AC27)은 주소 칸의 `input` 이벤트마다 판단하고, 읽기 결과가 이미 없으면 결과 영역과 버튼 줄도 다시 그리지 않는다. 읽기 성공 때 주소 칸 값은 AC6대로 바뀐다 | [답변 Q29] |
| AC44 | R4 | `globals.minLend`가 소수 7자리 이상이거나 아주 큰 값이다 | 모달을 열고 읽기에 성공한다 | Min Deposit 칸의 초기값은 그 숫자를 지수 표기 없이 쓴 글자다. 이 값이 AC15를 통과하지 않으면 그대로 제출할 때 AC15대로 거절된다 | [답변 Q30] |
| AC45 | R14 | Earn 화면 | [+ Register vault]로 모달을 연다 | 화면 주소와 방문 기록(`history.length`)이 열기 전과 같다 | [답변 Q31] |
| AC46 | R10 | 모달 | 입력 컨트롤이 아닌 요소의 id를 본다 | [Read from chain]은 `rv-read`, [Submit for approval]은 `rv-submit`, 읽기 결과 영역은 `rv-result`, 버튼 줄은 `rv-foot`이다 | [답변 Q32] |
| AC47 | R4 | 읽기 성공 | Expose on approval(`vx`)의 선택값을 바꾼다 | 선택값만 바뀌고 모달 안이 다시 그려지지 않으며 토스트 등 다른 동작이 없다. 바꾼 값은 제출(AC20 `payload.expose`)과 다시 읽기(AC28) 때 쓰인다 | [답변 Q33] |
| AC48 | R1, R4 | 모달을 열었다 / 읽기 성공 | 모달 안 배치를 본다 | 주소 칸과 [Read from chain]은 한 줄(`.rv-addr`, flex)에 있다. 결과 영역(`rv-result`)과 버튼 줄(`rv-foot`)은 그 줄 아래에 있다. 읽기 성공 뒤 세 입력 칸(Display Name, Min Deposit, Expose on approval)은 격자(`filters rv-fields`)로 놓인다 | [답변 Q34] |
| AC49 | R7 | 읽은 항목의 `alloc` 문자열의 항목 끝 괄호 꼬리 앞이나 뒤에 공백이 있거나 없다 | 요청을 만든다 | AC20의 `payload.alloc` 마켓 이름은 항목 끝의 괄호 꼬리를 앞뒤 공백 유무와 관계없이 떼고 남은 앞뒤 공백을 지운 값이다. 끝이 아닌 곳의 괄호와, 안에 괄호가 든 꼬리는 떼지 않는다 | [답변 Q35] |

### 4.1 예시

기준 데이터는 `web/data/sample.js`의 초기값이다(`seq.req` = 13, 요청 1건 `REQ-L-0012`, 감사 기록 0건, 현재 역할 `ops`).

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | 주소 "0x9b2d…c7e1", [Read from chain] | 주소 칸 "0x9b2d…c7e1". 배너 "Asset USDC · Curator Steakhouse · Fee 10% performance · Allocations: ACRED · 2026-12-09 (registered), BUIDL · 2027-03-09 (registered) · Share gates (receive · send): DAP Vault Gate 01". [Submit for approval] 활성 | AC5, AC6, AC8, AC13 |
| EX2 | 주소 "0x22ff", [Read from chain] | 주소 칸 "0x22ff…0a10". 배너 "Asset USDC · Curator Steakhouse · Fee 10% performance · Allocations: ACRED · 2027-09-09 (not registered) · Share gates (receive · send): DAP Vault Gate 01". [Submit for approval] 활성 | AC6, AC8, AC13 |
| EX3 | 주소 "0x33aa…7b02", [Read from chain] | 배너 "Asset USDC · Curator Steakhouse · Fee 10% performance · Allocations: ACRED · 2026-12-09 (registered) · Share gates (receive · send): not set". [Submit for approval] 활성 | AC8, AC13 |
| EX4 | 주소 "  0X9B2D  ", [Read from chain] | 공백을 지우고 대소문자 구분 없이 일치. 주소 칸 "0x9b2d…c7e1", EX1과 같은 배너 | AC5, AC6 |
| EX5 | 주소 "0x9b2", [Read from chain] | 앞 6자 "0x9b2"가 "0x9b2d"와 달라 실패. "No vault found at this address." 배너, 입력 칸 없음, [Submit for approval] 비활성, 주소 칸 "0x9b2" | AC7 |
| EX6 | 주소 "0x1234abcd", [Read from chain] | EX5와 같은 실패 결과, 주소 칸 "0x1234abcd" | AC7 |
| EX7 | 주소 "" (빈 값), [Read from chain] | EX5와 같은 실패 결과 | AC7 |
| EX8 | EX1 뒤 Display Name "Hanwha Earn Vault III", Min Deposit "10000", Expose on approval On, [Submit for approval] | 요청 2건, 맨 앞 `{id: "REQ-L-0013", type: "vault_register", target: "Hanwha Earn Vault III", summary: "New vault 0x9b2d…c7e1 · min 10,000", payload: {addr: "0x9b2d…c7e1", vg: "0x5a7e…c310", name: "Hanwha Earn Vault III", min: 10000, expose: true, curator: "Steakhouse", alloc: [["ACRED · 2026-12-09", 0, "—"], ["BUIDL · 2027-03-09", 0, "—"]]}, by: "ops", status: "In Review"}`. `at`은 "11-17 08:00" ~ "11-17 08:59" 중 하나. `seq.req` 14. 감사 기록 1건 `{who: "Ops Lee", role: "Ops · requester", action: "Request created · Vault registration", target: "Hanwha Earn Vault III", reason: 요청의 summary와 같음}`. 토스트 "REQ-L-0013 created — waiting in Approvals › Lending". 모달 닫힘 | AC16 – AC22 |
| EX9 | EX3 뒤 Display Name "Vault X", Min Deposit "25000", Expose on approval Off, [Submit for approval] | 새 요청 `summary` "New vault 0x33aa…7b02 · min 25,000", `payload` `{addr: "0x33aa…7b02", vg: null, name: "Vault X", min: 25000, expose: false, curator: "Steakhouse", alloc: [["ACRED · 2026-12-09", 0, "—"]]}` | AC19, AC20 |
| EX10 | EX8을 마친 뒤 모달을 다시 열어 EX2를 읽고 Display Name "Vault Y", Min Deposit "20000"으로 제출 | 요청 3건, 순서 REQ-L-0014, REQ-L-0013, REQ-L-0012. REQ-L-0014의 `payload.addr` "0x22ff…0a10", `payload.vg` "0x5a7e…c310", `payload.alloc` `[["ACRED · 2027-09-09", 0, "—"]]`, `summary` "New vault 0x22ff…0a10 · min 20,000". `seq.req` 15. 감사 기록 2건, 맨 앞이 REQ-L-0014의 기록 | AC16, AC17, AC21 |
| EX11 | EX1 뒤 Display Name "   ", [Submit for approval] | 토스트 "Fill the required fields", 모달 열림, 요청 1건, `seq.req` 13, 감사 기록 0건 | AC14 |
| EX12 | EX1 뒤 [Cancel] | 모달 닫힘, 요청 1건, `seq.req` 13, 감사 기록 0건 | AC2 |
| EX13 | 주소 "  0x1234  ", [Read from chain] | EX5와 같은 실패 결과, 주소 칸 "0x1234" | AC7 |
| EX14 | 모달을 열고 EX1을 읽는다 | 열었을 때 주소 칸 "", 포커스 주소 칸. 읽은 뒤 Display Name "", Min Deposit "10000", Expose on approval On, 라벨 "Min Deposit" | AC1, AC11, AC33 |
| EX15 | EX1 뒤 Display Name "Vault X", Min Deposit을 "", "0", "-5", "abc", "2e4", "020000", "1.1234567" 중 하나로 [Submit for approval] | 일곱 경우 모두 토스트 "Enter a positive amount", 모달 열림, 요청 1건, `seq.req` 13, 감사 기록 0건 | AC15 |
| EX16 | EX1 뒤 Display Name "Vault X", Min Deposit "1.123456" / "99999999999"로 [Submit for approval] | 둘 다 요청이 만들어진다. `payload.min`은 1.123456 / 99999999999 | AC15, AC20 |
| EX17 | EX1 뒤 Display Name "   ", Min Deposit "0", [Submit for approval] | 토스트 "Fill the required fields" 하나만, 요청 1건 | AC14 |
| EX18 | EX1 뒤 Display Name "  Vault  Z  ", Min Deposit "10000", [Submit for approval] | `target`과 `payload.name`은 "Vault  Z"(가운데 공백 두 칸 그대로) | AC19, AC20 |
| EX19 | EX1 뒤 주소 칸 끝에 "x"를 넣는다 | 성공 배너와 입력 칸이 사라지고 [Submit for approval] 비활성, 주소 칸 "0x9b2d…c7e1x" | AC27 |
| EX20 | EX1 뒤 Display Name "Vault Z", Min Deposit "20000", Expose on approval Off로 바꾸고 EX2를 읽는다 | 성공 배너는 EX2의 배너, Display Name "Vault Z", Min Deposit "20000", Expose on approval Off 그대로 | AC28 |
| EX21 | 역할 `appr`로 EX1 뒤 Display Name "Hanwha Earn Vault", Min Deposit "10000", [Submit for approval] | 요청 REQ-L-0013 생성(`target` "Hanwha Earn Vault"는 VLT-001의 `name`과 같아도 통과), `by` "appr", 감사 기록 `who` "Sara Kim", `role` "Approver" | AC29, AC30 |
| EX22 | EX8을 마친 뒤(REQ-L-0013이 In Review) 모달을 다시 열어 EX1을 읽고 Display Name "Hanwha Earn Vault III", Min Deposit "10000"으로 제출 | 막히지 않는다. 요청 3건, 맨 앞 REQ-L-0014의 `payload.addr` "0x9b2d…c7e1", `target` "Hanwha Earn Vault III". `seq.req` 15 | AC29 |
| EX23 | EX1 뒤 Display Name "Vault X", Min Deposit을 " 10000 ", "0.5", "1.5", "1.123456", "12345.50" 중 하나로 [Submit for approval] | 다섯 경우 모두 요청이 만들어진다. `payload.min`은 차례로 10000, 0.5, 1.5, 1.123456, 12345.5이고, `summary`의 끝은 차례로 "min 10,000", "min 0.5", "min 1.5", "min 1.123456", "min 12,345.50"이다 | AC15, AC19, AC20 |
| EX24 | EX1 뒤 Display Name "Vault X", Min Deposit을 "+5", ".5", "5.", "１００００"(전각), "00.5", "0.0" 중 하나로 [Submit for approval] | 여섯 경우 모두 토스트 "Enter a positive amount", 모달 열림, 요청 1건, `seq.req` 13, 감사 기록 0건 | AC15 |
| EX25 | EX5 뒤 주소 칸 끝에 "d"를 넣는다 | 실패 배너가 바로 사라지고 입력 칸이 없다. 주소 칸 "0x9b2d", [Submit for approval] 비활성, 버튼 왼쪽에 "Read from chain first" | AC27, AC31 |
| EX26 | 모달을 막 연다 / EX1까지 마친다 | 막 열었을 때 [Submit for approval] 비활성, 왼쪽에 "Read from chain first". EX1 뒤에는 [Submit for approval] 활성, "Read from chain first" 없음 | AC12, AC13, AC31 |
| EX27 | EX9의 요청이 APR-002에서 승인 반영된 뒤 | 새 볼트 `vg` `null`, `alloc` `[["ACRED · 2026-12-09", 0, "—"]]`, `name` "Vault X", `addr` "0x33aa…7b02", `min` 25000, `exposed` `false`. EARN-004의 게이트 표시 "not set" | AC25, AC39 |
| EX28 | EX1 뒤 Display Name "Vault X", Min Deposit을 "12345678901.123456", "9007199254740993", "1" 뒤에 0이 400개인 값 중 하나로 [Submit for approval] | 세 경우 모두 요청이 만들어진다. `payload.min`은 차례로 12345678901.123455, 9007199254740992, `Infinity`이고, `summary`의 끝은 차례로 "min 12,345,678,901.123455", "min 9,007,199,254,740,992", "min ∞"이다 | AC41 |
| EX29 | `globals.minLend`가 0.1234567 / 1e21일 때 모달을 열고 EX1을 읽는다 | Min Deposit 칸은 "0.1234567" / "1000000000000000000000". "0.1234567"을 그대로 두고 Display Name "Vault X"로 제출하면 토스트 "Enter a positive amount", 요청 1건 | AC44 |
| EX30 | 읽은 항목의 `alloc`이 "X(registered)" / "Y (registered) " / "A (b) C (registered)" / "Z (a(b))"인 경우 요청을 만든다 | `payload.alloc`의 마켓 이름은 차례로 "X", "Y", "A (b) C", "Z (a(b))" | AC49 |

## 5. 인터페이스·데이터 변경

API, DB, 이벤트, 컨트랙트 함수: 없음. 체인 읽기는 `web/data/sample.js`의 `CHAIN`을 조회하는 것으로 대신한다(공통 문서 7장).

예시 데이터에 추가하는 필드: 없음. 아래 항목을 이름 그대로 쓴다.

| 항목 | 쓰는 방식 |
|---|---|
| `CHAIN` | 읽기만 한다. 키는 볼트 주소(줄인 표기), 값은 `asset`, `curator`, `fee`, `alloc`(문자열), `ok`(2단계 자동 확인용, 1단계에서는 쓰지 않음), `vg`(볼트 게이트 주소 또는 `null`). `curator`, `alloc`은 `payload`에도 넣는다(Q9, `alloc`은 Q17 형식으로 바꿔 넣는다). 예시 데이터는 바꾸지 않는다 |
| `globals.minLend` | 읽기만 한다. 모달을 여는 시점의 현재 값이 Min Deposit 칸의 초기값(Q4, Q26) |
| `requests` | 새 요청 한 건을 맨 앞에 넣는다 |
| `seq.req` | 요청 한 건을 만들 때 1 늘린다 |
| `audit` | 기록 한 건을 맨 앞에 넣는다(기록 함수는 FND-001) |
| `gates` | 읽기만 한다. 배너의 게이트 표시에 `addr`, `name`을 쓴다(공통 문서 8장 `gname`) |

`vault_register` 요청 한 건의 형식(공통 문서 6장 형식에 이 스펙이 정하는 값을 채운 것)

| 필드 | 타입 | 값 |
|---|---|---|
| `id` | 문자열 | "REQ-L-" + `seq.req` 4자리 0 채움 |
| `type` | 문자열 | "vault_register" |
| `target` | 문자열 | 저장용 Display Name(앞뒤 공백을 `trim()`으로 지우고 줄바꿈을 공백 하나로 바꾼 값) |
| `summary` | 문자열 | "New vault {payload.addr} · min {payload.min을 `fmt` 천 단위 구분으로 쓴 값}". 소수 자릿수는 입력(앞뒤 공백을 지운 값)에 소수부가 없으면 0자리, 있으면 끝자리 0을 포함해 입력한 자릿수 그대로(Q20) |
| `payload.addr` | 문자열 | 읽기에 성공한 `CHAIN` 키 |
| `payload.vg` | 문자열 또는 `null` | 읽은 `CHAIN` 항목의 `vg` |
| `payload.name` | 문자열 | `target`과 같은 저장용 Display Name |
| `payload.min` | 숫자 | Min Deposit 입력값의 앞뒤 공백을 지운 값을 숫자로 바꾼 값(USDC). 정밀도를 넘는 값은 JS 숫자로 바꾼 값 그대로(반올림, `Infinity` 포함, Q27) |
| `payload.expose` | 불리언 | Expose on approval이 On이면 `true` |
| `payload.curator` | 문자열 | 읽은 `CHAIN` 항목의 `curator` |
| `payload.alloc` | `[문자열, 숫자, 문자열]`의 배열 | 읽은 `CHAIN` 항목의 `alloc` 문자열을 쉼표로 나눈 항목마다 끝의 괄호 꼬리와 앞뒤 공백을 뗀 마켓 이름으로 `[이름, 0, "—"]`를 만든 배열. 볼트 `alloc`의 [이름, 비중, 한도] 형식(APR-002 5.2)과 같고, 체인 읽기에 비중과 한도가 없어 0과 "—"를 넣는다(Q17). 끝의 괄호 꼬리는 앞뒤 공백 유무와 관계없이 떼고, 끝이 아닌 괄호와 안에 괄호가 든 꼬리는 떼지 않는다(Q35) |
| `by` | 문자열 | 현재 역할 키 |
| `at` | 문자열 | 공통 문서 8장 `now()`: 기준 시각 + (현재 실제 시각 mod 1시간), UTC "MM-DD HH:mm" |
| `status` | 문자열 | "In Review" |

승인 반영 때 새 볼트의 `id`(기존 볼트 id의 다음 번호 "VLT-xxx"), `newDep`(`true`), `status`("Active"), `tvl`(0)은 APR-002가 정한다(Q9 답변). 새 볼트의 `vg`는 `payload.vg`가 `null`이면 `null`, 아니면 그 값이다. 이 한 줄은 이 스펙에서 APR-002 반영 코드를 고쳐 맞춘다(Q25 답변). `name`, `addr`, `min`은 `payload` 값 그대로다.

화면 컨트롤 id: `va`(Vault address), `vn`(Display Name, `maxlength="500"`), `vm`(Min Deposit, `type="text"`, `inputmode="decimal"`), `vx`(Expose on approval). 입력 컨트롤이 아닌 요소의 id(Q32): `rv-read`([Read from chain]), `rv-submit`([Submit for approval]), `rv-result`(읽기 결과 영역), `rv-foot`(버튼 줄).

### 5.1 입력 계약

- 보장하는 곳: 이 기능이 처리한다.
  - Vault address: 어떤 문자열이든 받는다. 대조 규칙(AC5)으로 찾지 못하면 실패 배너를 보이고 예외를 내지 않는다.
  - Display Name: `trim()`으로 앞뒤 공백을 지운 값이 비면 제출하지 않는다(AC14). 저장할 때는 앞뒤 공백을 지우고 줄바꿈을 공백 하나로 바꾼다(AC19). 입력은 500자에서 막는다(AC35). 같은 이름은 막지 않는다(AC29).
  - Min Deposit: 앞뒤 공백을 지운 값이 ASCII 숫자의 `정수부` 또는 `정수부.소수부`(소수부 1~6자리, 정수부는 "0" 한 자리가 아니면 0으로 시작하지 않음)이고 0보다 클 때만 받는다. 그 밖의 값은 "Enter a positive amount"로 거절한다. 상한은 없고, JS 숫자 정밀도를 넘는 값도 거절하지 않는다(AC15, AC41).
  - `globals.minLend`: 값의 범위를 검사하지 않는다. 지수 표기 없이 Min Deposit 칸 초기값으로 넣는다(AC44).
  - `CHAIN` 데이터: `web/data/sample.js`에 고정된 모의 데이터이며 형식은 5장 표와 같다. `vg`가 `null`인 항목은 "not set"으로, `gates`에 없는 `vg`는 "{vg} (not registered)"로 표시한다(AC8).
- 실제로 들어올 수 있는 형식 이탈:
  - 주소 칸의 빈 값, 6자 미만 값, 앞뒤 공백, 대문자
  - Display Name의 공백뿐인 값, 폭 없는 문자만 있는 값(빈 값이 아닌 것으로 받는다, AC35), 매우 긴 값(AC35)
  - Min Deposit의 빈 값, 소수, 음수, 0, "1e4"·"010000"처럼 숫자로 읽히지만 글자가 다른 값, "+5"·".5"·"5."·ASCII 밖의 숫자(거절), 앞뒤 공백(지우고 검사)(AC15, EX23, EX24), JS 숫자 정밀도를 넘는 값(받는다, AC41, EX28)
  - `CHAIN` 항목의 `vg` = `null`
  - `CHAIN` 항목 `alloc`의 괄호 꼬리 앞뒤 공백 차이(AC49, EX30)

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 |
|---|---|
| 주소 칸이 비었거나 일치하는 `CHAIN` 키가 없음 | "No vault found at this address." 배너, 입력 칸 없음, 제출 비활성, 주소 칸은 앞뒤 공백을 지운 값(AC7, EX13) [기획] 프로토타입 |
| 주소 입력에 앞뒤 공백, 대문자 | 공백을 지우고 대소문자 구분 없이 대조(AC5, EX4) [기획] 프로토타입 `AMATCH` |
| 배분 마켓에 미등록 마켓이 있음(`ok` = `false`) | 1단계에서는 제출 가능. 확인은 승인자가 APR-002의 승인 확인 항목(`MANCK.vault_register`)으로 한다(AC13) [기획] "정책 · 확인 필요" |
| 볼트 게이트가 없음(`vg` = `null`) | 배너에 "not set", 1단계에서는 제출 가능(AC8, AC13) [기획] 프로토타입 |
| Display Name이 비었거나 공백뿐 | "Fill the required fields", 요청 미생성, 모달 유지(AC14) [기획] 프로토타입 |
| Min Deposit이 비었거나 0 이하이거나 숫자가 아니거나 소수 7자리 이상 | "Enter a positive amount", 요청 미생성, 모달 유지. Display Name도 비었으면 "Fill the required fields" 하나만 보인다(AC14, AC15, EX15, EX17) [답변 Q1]. "+5", ".5", "5.", ASCII 밖의 숫자, 0으로 시작하는 정수부("0" 한 자리 제외)도 거절하고, 앞뒤 공백은 지우고 검사한다(AC15, EX23, EX24) [답변 Q20] |
| 읽기 성공 뒤 주소 칸을 고치고 다시 읽지 않고 제출 | 주소를 고치는 즉시 읽기 결과가 지워지고 제출이 비활성이 되어 제출할 수 없다(AC27, EX19) [답변 Q5]. 읽기 실패 뒤 주소를 고쳐도 실패 배너를 바로 지우고 제출은 비활성이다(AC27, EX25) [답변 Q21] |
| 이미 `vaults`에 있는 주소, 또는 같은 주소의 `vault_register` 요청이 In Review인 상태에서 다시 등록 | 막지 않고 요청을 만든다. 확인은 승인자가 한다(AC29, EX22) [답변 Q6] |
| 권한(Ops가 아닌 역할이 모달을 열거나 제출) | `ops`, `appr`, `co` 모두 허용한다(AC30, EX21) [답변 Q7] |
| `appr`가 올린 `vault_register` 요청(승인 역할도 `appr`) | 요청은 막지 않고 만든다. APR-002의 자기 요청 승인 금지 규칙대로 그 역할로는 승인할 수 없어 In Review로 남는다. 이 스펙은 APR-002 규칙을 바꾸지 않는다 [답변 Q23] |
| 읽은 항목의 `vg`가 `null`인 요청의 승인 반영 | 새 볼트의 `vg`는 `null`(문자열 "null" 아님), EARN-004 게이트 표시 "not set"(AC39, EX27) [답변 Q25] |
| 외부 호출 실패 | 이 레포의 체인 읽기는 `CHAIN` 조회이므로 호출 실패 경로가 없다. 실제 체인 조회 실패 처리는 범위 밖이다 [기획] 공통 문서 7장 |
| 중복 제출(같은 모달에서 [Submit for approval]을 연달아 누름) | 첫 제출에서 모달이 닫히므로 요청은 한 건만 생긴다(AC26) [기획] 프로토타입 `closeM()` |
| 읽기 성공 뒤 입력 칸을 채우고 [Read from chain]을 다시 누름 | 입력값을 유지한다(AC28, EX20) [답변 Q14] |
| Display Name이 매우 길거나, 폭 없는 문자만 있거나, 기존 볼트·검토 중 요청과 같은 이름 | 500자에서 입력을 막는다. 폭 없는 문자는 그대로 받는다. 같은 이름은 막지 않는다(AC29, AC35, EX21) [답변 Q15] |
| 비활성 [Submit for approval]에 키보드 포커스가 가거나 키보드로 누름 | `disabled` 속성이라 포커스가 가지 않고 눌리지 않는다(AC31) [답변 Q12]. 읽기 결과가 없어 비활성이면 버튼 왼쪽에 "Read from chain first"를 보인다(AC31, EX25, EX26) [답변 Q19] |
| 입력 칸에서 Enter, 모달에서 Escape, 한글 조합 중 Enter, 바깥 클릭 | Enter(조합 중 포함)는 아무 동작 없음, Escape는 Cancel과 같음, 바깥 클릭은 닫지 않음(AC32, AC34) [답변 Q13] |
| 읽기, AC27로 모달 안을 다시 그림 | 포커스는 직전 컨트롤에 다시 둔다. 그 컨트롤이 비활성이면 주소 칸 `va`(AC40) [답변 Q26] |
| 거절 토스트(AC14, AC15) 뒤 | 다시 그리지 않는다. 세 칸 입력값 유지, 포커스는 [Submit for approval]에 그대로(AC42) [답변 Q28] |
| Min Deposit이 형식은 맞지만 JS 숫자 정밀도를 넘음 | 거절하지 않고 요청을 만든다. `payload.min`은 숫자로 바꾼 값 그대로(반올림, `Infinity` 포함), summary는 그 값으로 쓴다(AC41, EX28) [답변 Q27] |
| `globals.minLend`가 소수 7자리 이상이거나 아주 큰 값 | 지수 표기 없이 초기값으로 넣는다. AC15를 통과하지 않는 값은 그대로 제출하면 거절된다(AC44, EX29) [답변 Q30] |
| 주소 칸 입력 중 커서, 선택, 한글 조합 | 주소 칸은 다시 그리지 않아 끊기지 않는다(AC43) [답변 Q29] |
| `CHAIN` `alloc` 항목의 괄호 꼬리 앞뒤 공백이 없거나 더 있음 | 끝의 괄호 꼬리를 떼고 앞뒤 공백을 지운다. 끝이 아닌 괄호, 안에 괄호가 든 꼬리는 남긴다(AC49, EX30) [답변 Q35] |
| 새로 고침이나 메뉴 이동 뒤 요청, 감사 기록, `seq.req` | 메모리에만 두어 새로 고침하면 초기값. 열린 모달은 새로 고침·화면 주소 변경 때 닫힌다(AC36) [답변 Q16] |
| 주소 칸이나 데이터 값에 HTML 특수 문자 | 글자 그대로 표시(AC10) [코드] CLAUDE.md |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | (입력 계약) Min Deposit의 입력 규칙을 정해 주세요. 화면 설명 C는 필수(`*`)인데 프로토타입은 Display Name만 검사하고, Min Deposit이 비면 `payload.min`이 0이 됩니다. 빈 값, 0, 음수, 소수, 숫자가 아닌 값을 각각 거절할지와 안내 문구를 정해 주세요. 함께, Display Name을 저장할 때 앞뒤 공백을 지운 값으로 저장할지(프로토타입은 입력값 그대로 저장)도 정해 주세요. 또 `summary`의 "min {값}"을 입력 원문으로 쓸지 숫자로 바꾼 값으로 쓸지(프로토타입은 원문이라 "010000", "1e4"이면 `summary`와 `payload.min`의 글자가 다릅니다. 숫자로 쓴다면 천 단위 구분 표기 여부도), Display Name과 Min Deposit이 함께 잘못됐을 때 안내를 한 문구로 묶을지, 어느 칸부터 몇 개 보일지도 정해 주세요. — D10에서 정한 부분(두 칸이 함께 잘못됐을 때 안내): 한 순서로 판정하고 첫 사유만 보인다: 권한 → 대상 상태 → 잠금 → 동시 변경 → 입력 검사. — D11에서 정한 부분(Display Name 앞뒤 공백 부분): (나) 앞뒤 공백을 지우고 저장하며 공백만이면 빈 값으로 본다. 공백 범위는 JS trim() 기준, 가운데 공백은 그대로 둔다. — D43에서 정한 부분(Min Deposit 부분): 빈 값, 0, 음수, 숫자가 아닌 값(2e4, 020000 포함)은 거절하고 "Enter a positive amount"를 보인다. 소수는 USDC 6자리까지 허용한다. summary에는 숫자로 바꾼 값을 fmt 천 단위로 쓴다. 상한은 없다. | Display Name을 먼저 검사해 비면 "Fill the required fields"를, 다음으로 Min Deposit이 D43 기준(소수 7자리 이상 포함)에 어긋나면 "Enter a positive amount"를 토스트로 하나만 보인다(D10 첫 사유만). (테스트 판단: Claude) (반영: R6, AC14, AC15, AC19, AC20, 5장 target·summary·payload.name 행, 5.1, 6장 Min Deposit 행, EX8, EX9, EX15~EX18. 형식 경계와 summary 소수 자릿수는 Q20) |
| Q2 | 주소 칸 도움말 "Examples: 0x9b2d… passes · 0x22ff… allocates to an unregistered market and fails · 0x33aa… has no DAP vault gate set and fails. The first 6 characters are enough."를 1단계에서도 그대로 보일까요? 1단계에는 자동 확인이 없어 0x22ff…와 0x33aa…도 제출할 수 있으므로 "fails"가 실제 동작과 다릅니다. | (c) 2단계 검증 결과를 설명하는 도움말은 1단계에서 없앤다. (공통 결정 D38, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC1, AC37, 0장. "The first 6 characters are enough."는 Q18) |
| Q3 | 배너의 "Share gates (receive · send):" 뒤에 무엇을 보일지 정해 주세요. 프로토타입은 `gname(vg)`를 쓰는데 정의가 공통 문서에 없습니다. 예: `gates`에서 `addr`가 `vg`와 같은 게이트의 `name`(EX1이면 "DAP Vault Gate 01")을 보이고, 등록 게이트가 아니면 주소를 그대로 보이는지. (메모: 공통 문서 8절로 정해짐. `gname`, `gateOf` 정의를 AC8, EX1, EX2, 5장 `gates` 행에 옮겼다) | 문서대로: 공통 문서 8장 gname, gateOf 정의(AC8, EX1, EX2, 5장 gates 행에 반영). (테스트 판단: Claude) (반영: AC8, EX1, EX2, 5장 gates 행) |
| Q4 | 모달 칸의 초기값을 정해 주세요. 프로토타입은 주소 "0x9b2d…c7e1", Display Name "Hanwha Earn Vault III", Min Deposit 10000을 미리 넣어 두었고 1단계 화면 덤프에도 주소 초기값이 있습니다. 레포 지침은 화면 코드에 데이터 값을 직접 적지 않게 합니다. 빈 칸으로 시작할지, 초기값을 둔다면 어디에서 가져올지(예: Min Deposit을 `globals.minLend`에서) 정해 주세요. | (가) 빈 칸으로 연다. 데이터에 기본값이 있는 칸은 (다) 데이터 값을 넣는다(예: Min Deposit은 globals.minLend). (공통 결정 D22, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC1, AC11, 5장 globals.minLend 행, EX14) |
| Q5 | 읽기에 성공한 뒤 주소 칸을 고치고 [Read from chain]을 다시 누르지 않으면 어떻게 할까요? 프로토타입은 이전에 읽은 주소로 요청을 만듭니다. 이전 읽기 결과를 지우고 제출을 비활성으로 돌릴지 정해 주세요. | (나) 입력을 고치면 읽은 결과를 지우고 제출을 비활성으로 돌린다. (공통 결정 D51, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC27, 6장, EX19. 읽기 실패 뒤는 Q21) |
| Q6 | 이미 등록된 볼트(`vaults`의 `addr`와 같은 주소)이거나 같은 주소의 `vault_register` 요청이 In Review일 때 등록을 막을까요? 막는다면 어느 시점(읽기, 제출)에 어떤 문구로 막을지 정해 주세요. 프로토타입은 막지 않습니다. | (a) 막지 않고 승인자가 확인한다(프로토타입). (공통 결정 D20, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC29, 6장, EX22) |
| Q7 | 볼트 등록 요청을 올릴 수 있는 역할을 정해 주세요. 1단계 화면은 역할 `ops`로 그려졌고 공통 문서는 `ops`를 requester로 적었지만, 프로토타입은 역할과 관계없이 제출할 수 있습니다. `appr`, `co`가 모달을 열거나 제출할 때 막을지, 막는다면 버튼을 숨길지(EARN-001과 맞춤) 비활성으로 둘지 정해 주세요. | (가) 모든 Admin 역할(ops, appr, co)에 허용한다(프로토타입). (공통 결정 D8, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC30, 6장, EX21) |
| Q8 | 요청과 감사 기록의 `at` 값을 정해 주세요. 공통 문서 8장의 `newReq`, `audit`은 `now()`를 쓰지만 정의가 없고, 공통 문서 3장은 현재 시각 함수를 FND-001 범위로 들지 않습니다. 기준 시계(실제 시계, `SAMPLE.today` 기준), 형식(기존 요청과 같은 "MM-DD HH:mm", ISO 문자열 등), 시간대(UTC, 사용자 지역)를 정하거나 FND-001이 정한다고 답해 주세요. (메모: 공통 문서 8절로 정해짐. `now()` 정의를 AC18, AC21, EX8, 5장 `at` 행에 옮겼다) | 문서대로: 공통 문서 8장 now() 정의(AC18, AC21, EX8, 5장 at 행에 반영). (테스트 판단: Claude) (반영: AC18, AC21, EX8, 5장 at 행) |
| Q9 | APR-002의 승인 반영 뒤 Vault 목록에 생기는 볼트의 각 필드를 정해 주세요. `vaults` 행에는 `id`, `name`, `curator`, `addr`, `tvl`, `avail`, `apy`, `min`, `dapN`, `newDep`, `exposed`, `status`, `alloc` 등이 있는데 `payload`에는 `addr`, `vg`, `name`, `min`, `expose`만 있습니다. `curator`, `alloc`(현재 `CHAIN`의 `alloc`은 문자열, `vaults`의 `alloc`은 [이름, 비중, 한도] 배열)을 `payload`에 더할지, APR-002가 승인 시점에 `CHAIN`을 다시 읽을지, `id` 채번과 `newDep`, `status`, `tvl` 등의 초기값을 정해 주세요. | payload에 curator·alloc을 더한다. id는 기존 볼트 id의 다음 번호(VLT-xxx)로 채번하고, newDep true, status Active, tvl 0으로 시작한다. (공통 결정 D66, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC20, AC25, 5장 CHAIN·payload.curator·payload.alloc 행과 표 아래 문장, EX8, EX9. alloc 형식은 Q17) |
| Q10 | 개발 요구사항 P1 "Vault Gate 4항목 자동 동기화 … MKT-04 · EARN-M1"과 결정 대기 항목 "볼트 게이트 제외 기준 · 볼트 게이트 적용 범위(4종 중)"가 이 모달에 닿나요? 닿는다면 배너의 "Share gates (receive · send)" 표시나 `payload.vg`가 어떻게 달라지는지 정해 주세요. 닿지 않으면 게이트 관리 스펙(MKT-004, MKT-006) 쪽이라고 답해 주세요. — D3에서 정한 부분(볼트 게이트 제외 기준 및 적용 범위): (가) 결정 전까지 현재 예시 데이터·프로토타입 값과 문구로 1단계를 개발한다. | 닿지 않는다. 게이트 동기화와 제외 기준은 게이트 관리 스펙(MKT-004, MKT-006) 쪽이고, 이 모달은 CHAIN의 vg를 지금처럼 배너에 보이고 payload.vg로 넘긴다(D3). (테스트 판단: Claude) (반영: 0장 범위에서 뺀 것) |
| Q11 | Min Deposit 칸의 라벨 문구를 정해 주세요. 화면 설명 C는 "Min Deposit *", 프로토타입은 "Min Deposit (USDC)"입니다. 기획 문서는 둘이 다르면 화면 설명을 우선하라고 합니다. | 범위(그 요소가 1단계에 있는지)는 공통 문서 2장(1단계 화면에 없는 요소는 2단계)을 따른다. 1단계에 있는 요소의 동작·값이 본문과 프로토타입에서 다르면 본문을 따른다. (공통 결정 D1, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC11, 2장, EX14, 0장) |
| Q12 | 비활성 [Submit for approval]의 표현을 정해 주세요. `disabled` 속성(프로토타입과 같음, 탭 순서에서 빠짐)인가요, `aria-disabled="true"`와 클릭 무시(포커스는 감)인가요? | (가) disabled 속성. 비활성 이유가 있으면 옆에 짧은 글자(예: Pending)를 함께 보여 색만으로 구분하지 않는다. (공통 결정 D6, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC31, 6장. 비활성 이유 글자는 Q19) |
| Q13 | 모달의 키보드 동작을 정해 주세요. 주소 칸에서 Enter를 누르면 [Read from chain]을 실행할지, Display Name·Min Deposit 칸에서 Enter를 누르면 제출할지(제출한다면 한글 조합 중 Enter는 무시할지), Escape와 바깥(오버레이) 클릭으로 닫을지(닫는다면 AC2와 같은 결과), 열 때 첫 포커스와 닫은 뒤 포커스 위치를 정해 주세요. FND-001의 모달 틀을 따른다고 답할 수도 있습니다. | FND-001 공통 모달 부품을 따른다. Esc로 닫고(Cancel과 같은 결과) 바깥 클릭으로는 닫지 않는다. 열 때 첫 입력 칸(없으면 첫 버튼)에 포커스, Tab 포커스는 모달 안에 가두고, 닫으면 연 버튼으로 포커스를 돌린다. 입력 칸 Enter는 아무 동작 없음, IME 조합 중 Enter는 무시한다. (공통 결정 D5, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R12, AC32, AC33, AC34, 2장, 6장) |
| Q14 | 읽기 성공 뒤 Display Name, Min Deposit, Expose on approval을 입력하고 [Read from chain]을 다시 누르면(성공→성공, 성공→실패→성공) 입력값을 유지할까요, 초기값(Q4)으로 되돌릴까요? 프로토타입은 다시 그릴 때마다 초기값으로 되돌립니다. | (가) 입력값을 유지한다. (공통 결정 D36, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC28, 6장, EX20) |
| Q15 | Display Name의 최대 길이(없음, N자에서 거절, N자에서 입력 막음), 공백으로 보는 문자의 범위(전각 공백, 폭 없는 문자 U+200B 등), 기존 볼트(`vaults`의 `name`)나 In Review `vault_register` 요청의 `target`과 같은 이름을 허용할지 정해 주세요. 막는다면 시점과 문구도 정해 주세요. — D9에서 정한 부분(최대 길이 부분): 상한 500자(JS length), 입력 칸 maxlength로 더 입력하지 못하게 막는다. 줄바꿈은 공백 하나로 바꿔 저장한다. — D11에서 정한 부분(공백 범위 부분): (나) 앞뒤 공백을 지우고 저장하며 공백만이면 빈 값으로 본다. 공백 범위는 JS trim() 기준, 가운데 공백은 그대로 둔다. — D41에서 정한 부분(같은 이름 허용 부분): (a) 허용하고 승인자가 확인한다(프로토타입). | 남은 부분 없음: 500자 maxlength(D9), trim() 기준 공백(D11), 같은 이름 허용(D41). 폭 없는 문자(U+200B)는 trim()이 지우지 않으므로 그대로 받는다. (테스트 판단: Claude) (반영: AC19, AC29, AC35, 5장 target·vn, 5.1, 6장, EX18, EX21) |
| Q16 | 만든 요청, 감사 기록, `seq.req`가 새로 고침이나 메뉴 이동 뒤에도 남아야 하나요? 열려 있던 모달은 메뉴 이동 시 닫나요? FND-001이 정한다고 답할 수도 있습니다. | (가) 메모리에만 둔다(새로 고침하면 예시 데이터 초기값). 열린 모달은 새로 고침·화면 주소 변경 때 닫는다. (공통 결정 D7, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R13, AC36, 2장, 6장) |
| Q17 | (Q9 답변 반영 중 생김) `payload.alloc`의 형식을 정해 주세요. APR-002(AC27, 5.2)는 승인 때 볼트의 `alloc`을 `payload.alloc` 그대로 쓰며 볼트 `alloc`과 같은 [이름, 비중, 한도] 배열을 기대합니다. 그런데 `CHAIN.alloc`은 "ACRED · 2026-12-09 (registered), BUIDL · 2027-03-09 (registered)" 같은 문자열이라 비중과 한도가 없습니다. (가) `CHAIN` 문자열을 그대로 넣는다(APR-002와 형식이 다름), (나) 쉼표로 나눈 마켓 이름마다 [이름, 비중, 한도] 배열로 바꾼다(비중·한도 값과 "(registered)" 꼬리를 어떻게 할지 함께), (다) `CHAIN` 예시 데이터에 배열 형식 필드를 더한다 중에서 골라 주세요. | (나) 쉼표로 나눈 항목마다 끝의 괄호 꼬리(" (registered)" 등)와 앞뒤 공백을 떼어 마켓 이름으로 하고 [이름, 0, "—"] 배열로 넣는다. 체인 읽기 결과에 비중과 한도가 없으므로 값을 지어내지 않는다. 예시 데이터(`CHAIN`)는 바꾸지 않는다. (테스트 판단: Claude) (반영: AC20, 5장 CHAIN·payload.alloc 행, EX8, EX9, EX10, EX27) |
| Q18 | (Q2 답변 반영 중 생김) 주소 칸 도움말에서 2단계 결과 문장("Examples: … passes · … fails · … fails.")을 없앤 뒤, 남는 "The first 6 characters are enough."(대조 규칙 설명이며 2단계 결과 설명은 아님)를 1단계에서 보일까요, 도움말 전체를 없앨까요? | "The first 6 characters are enough."는 주소 대조 규칙 설명이라 1단계에서도 주소 칸 도움말로 보인다. 2단계 결과 문장만 없앤다. (테스트 판단: Claude) (반영: AC37, 0장) |
| Q19 | (Q12 답변 반영 중 생김) Q12 답은 "비활성 이유가 있으면 옆에 짧은 글자(예: Pending)를 함께 보인다"입니다. [Submit for approval]이 비활성인 경우(모달을 막 열었을 때, 읽기 실패, AC27로 결과가 지워졌을 때)에 이유 글자를 보일지, 보인다면 문구(예: "Read from chain first")와 위치를 정해 주세요. | 보인다. [Submit for approval]이 읽기 결과가 없어(열었을 때, 읽기 실패, AC27로 지워짐) 비활성이면 버튼 바로 왼쪽에 "Read from chain first" 글자를 보인다. 활성이면 보이지 않는다. (테스트 판단: Claude) (반영: AC31, 6장 비활성 행, EX25, EX26) |
| Q20 | (Q1 답변 반영 중 생김) Min Deposit 검사와 표기의 남은 경계를 정해 주세요. (1) "+5", "0.5", ".5", "5.", 앞뒤 공백이 있는 숫자(" 10000 "), 전각 숫자("１００００") 같은 ASCII 밖의 숫자를 통과시킬지 거절할지. (2) `summary`의 "min {값}"을 `fmt` 천 단위로 쓸 때 소수 자릿수(10000이 "10,000"인지 `fmt` 기본 2자리 "10,000.00"인지, 1.5나 1.123456은 어떻게 쓰는지). 참고로 EARN-004(AC31, AC32)는 정수부 0 시작 금지·"0.5" 통과·"+5" 거절·앞뒤 공백 제거·ASCII 숫자만, 소수가 없으면 0자리 천 단위, 있으면 입력한 소수 자릿수 그대로로 정했습니다. 같게 맞출지 답해 주셔도 됩니다. | EARN-004(AC31, AC32)와 같게 맞춘다. 앞뒤 공백 제거, ASCII 숫자만, 정수부 0 시작 거절, "0.5" 통과, "+5"·".5"·"5."·전각 숫자 거절. summary는 소수가 없으면 0자리 천 단위("10,000"), 있으면 입력한 소수 자릿수 그대로("1.5", "1.123456"). (테스트 판단: Claude) (반영: AC15, AC19, AC20, 5장 summary·payload.min 행, 5.1, 6장 Min Deposit 행, EX8, EX9, EX10, EX23, EX24) |
| Q21 | (Q5 답변 반영 중 생김) 읽기 실패 뒤 주소 칸을 고치면 실패 배너("No vault found at this address.")도 바로 지울까요, 다음 [Read from chain]까지 남길까요? (제출은 어느 쪽이든 비활성입니다.) | 바로 지운다. 주소를 고치면 읽기 결과와 실패 배너를 모두 지우고 제출은 비활성이다(Q5·D51과 같은 규칙). (테스트 판단: Claude) (반영: AC27, 6장 주소 수정 행, EX25) |
| Q22 | (스펙 검토 4-2) Min Deposit 칸 `vm`의 input 형식은? `type="number"`이면 브라우저가 "+5", "5.", " 10000 " 등을 검사 전에 빈 값으로 바꿔 Q20 규칙을 화면에서 확인할 수 없다. | EARN-004와 같게 `type="text"`와 `inputmode="decimal"`로 둔다. (테스트 판단: Claude) (반영: AC11, 5장 컨트롤 id) |
| Q23 | (스펙 검토 2의 6-7) Q7로 `appr`도 볼트 등록 요청을 올릴 수 있는데, `vault_register`의 승인 역할도 `appr`이고 자기 요청은 승인할 수 없다(APR-002). `appr`가 올린 요청은 승인할 역할이 없다. 어떻게 하는가? | Q7대로 세 역할 모두 올릴 수 있게 둔다. `appr`가 올린 요청은 APR-002 규칙대로 그 역할로는 승인할 수 없고 In Review로 남는다(1단계 데모 범위에서 받아들인다). 이 스펙에서 APR-002 규칙은 바꾸지 않는다. (테스트 판단: Claude) (반영: 6장 appr 요청 행, 0장) |
| Q24 | (스펙 검토 2의 5-2) EARN-001 AC27은 [+ Register vault]가 아무 동작도 하지 않는다고 정했고 테스트도 있다. 이 스펙은 같은 버튼으로 모달을 연다. 기존 테스트는? | 이 스펙이 EARN-001 AC27의 "아직 만들지 않은 동작"을 채우는 것이다. 버튼이 이 모달을 열도록 바꾸고, EARN-001 테스트 가운데 "아무 일도 없다"를 확인하는 단언만 이 동작에 맞게 고친다. (테스트 판단: Claude) (반영: R14, AC38, 2장, 0장) |
| Q25 | (스펙 검토 2의 4-7) 읽기 결과에 vault gate가 없어 `payload.vg`가 null이면, APR-002 반영 코드가 `String(null)`로 넣어 새 볼트 `vg`가 "null" 문자열이 되고 EARN-004에 "null (not registered)"가 보인다. 어떻게 하는가? | 승인 반영 때 `payload.vg`가 null이면 새 볼트의 `vg`도 null로 둔다(EARN-004에 "not set"). 이 스펙에서 APR-002의 `vault_register` 반영 코드의 `vg` 한 줄만 그만큼 고친다. 나머지 필드(name, addr, min)는 payload 값 그대로다. (테스트 판단: Claude) (반영: AC25, AC39, 2장, 5장 표 아래 문장, 6장 vg null 행, EX27, 0장) |
| Q26 | (스펙 검토 4-5, 4-6) (1) Min Deposit 초기값은 고정 `SAMPLE.globals.minLend`인가, Lending Settings 승인으로 바뀐 현재 값인가? (2) 모달 안을 다시 그린 뒤(읽기 뒤, 거절 토스트 뒤, AC27로 결과가 지워질 때) 키보드 포커스는 어디에 두는가? | (1) 모달을 여는 시점의 현재 `globals.minLend` 값을 쓴다. (2) 다시 그리기 직전에 포커스가 있던 컨트롤(같은 id)에 다시 둔다. 그 컨트롤이 비활성이면 주소 칸 `va`에 둔다. (테스트 판단: Claude) (반영: AC11, AC40, 5장 globals.minLend 행, 6장 다시 그림 행) |
| Q27 | (검증·정합 스펙 질문) 형식 규칙(AC15)은 통과하지만 JS 숫자 정밀도를 넘는 Min Deposit을 거절할지 정해 주세요. 예: "12345678901.123456", "9007199254740993", "1" 뒤에 0이 400개인 값. 거절한다면 기준(자릿수, 안전 정수 범위 등)과 문구도 정해 주세요. (현재 구현: 거절하지 않고 요청을 만든다. `payload.min`은 각각 12345678901.123455, 9007199254740992, Infinity이고, `summary`는 "min 12,345,678,901.123455", "min 9,007,199,254,740,992", "min ∞"다) | 현재 구현대로 (EARN-004 Q36 등과 같게 1단계 범위를 넓히지 않음) (테스트 판단: Claude) (반영: AC41, EX28, 5장 payload.min 행, 5.1, 6장 정밀도 행) |
| Q28 | (검증 스펙 질문, dev-notes) 거절 토스트(AC14, AC15) 뒤 Display Name, Min Deposit, Expose on approval의 입력값을 유지하는지 정해 주세요. (현재 구현: 모달 안을 다시 그리지 않아 세 칸의 입력값이 그대로 남고 포커스도 [Submit for approval]에 그대로 있다) | 현재 구현대로 (EARN-004 Q36 등과 같게 1단계 범위를 넓히지 않음) (테스트 판단: Claude) (반영: AC42, AC40 조건, 6장 거절 토스트 행과 다시 그림 행) |
| Q29 | (검증 스펙 질문, dev-notes) 주소 칸을 고칠 때(AC27)와 읽을 때 주소 칸의 커서 위치, 선택 영역, 한글 조합 중 입력이 유지되는지, 결과 지움을 언제 판단하는지 정해 주세요. (현재 구현: 주소 칸은 모달을 열 때 한 번만 그리고, 읽기·주소 수정 때는 결과 영역과 버튼 줄만 다시 그려 주소 칸의 커서·선택·조합이 끊기지 않는다. 주소 칸의 `input` 이벤트마다 확인하고, 읽기 결과가 이미 없으면 아무것도 다시 그리지 않는다. 읽기 성공 때 주소 칸 값을 키로 바꾸는 것은 AC6대로다) | 현재 구현대로 (EARN-004 Q36 등과 같게 1단계 범위를 넓히지 않음) (테스트 판단: Claude) (반영: AC43, 6장 주소 칸 입력 행) |
| Q30 | (검증·정합 스펙 질문) `globals.minLend`가 소수 7자리 이상(예: 0.1234567)이거나 아주 큰 값(예: 1e21)일 때 Min Deposit 초기값(AC11)을 어떻게 쓸지 정해 주세요. 그런 값이 데이터에 생길 수 있는지도 함께 답해 주세요. (현재 구현: 숫자를 지수 표기 없이 그대로 넣는다. 0.1234567은 "0.1234567"로 들어가 그대로 제출하면 "Enter a positive amount"로 거절되고, 1e21은 "1000000000000000000000"로 들어간다) | 현재 구현대로 (EARN-004 Q36 등과 같게 1단계 범위를 넓히지 않음) (테스트 판단: Claude) (반영: AC44, EX29, 5.1, 6장 minLend 행) |
| Q31 | (검증 스펙 질문) [+ Register vault]로 모달을 열 때 화면 주소와 방문 기록을 바꾸는지 정해 주세요. (현재 구현: 화면 주소와 방문 기록은 그대로다. EARN-001 E2E도 그대로임을 확인한다) | 현재 구현대로 (EARN-004 Q36 등과 같게 1단계 범위를 넓히지 않음) (테스트 판단: Claude) (반영: AC45) |
| Q32 | (dev-notes 구현에서 정한 사항) 입력 컨트롤이 아닌 요소의 고정 id를 스펙으로 정할지 정해 주세요. (현재 구현: [Read from chain]은 `rv-read`, [Submit for approval]은 `rv-submit`, 읽기 결과 영역은 `rv-result`, 버튼 줄은 `rv-foot`이다) | 현재 구현대로 (EARN-004 Q36 등과 같게 1단계 범위를 넓히지 않음) (테스트 판단: Claude) (반영: AC46, 5장 화면 컨트롤 id) |
| Q33 | (verify 변이 "나" 56:78, dev-notes) Expose on approval 선택 상자를 바꿀 때 값이 바뀌는 것 외에 다른 동작(다시 그림, 안내 등)이 있는지 정해 주세요. (현재 구현: 공통 선택 상자에 빈 동작 `noop`을 달아 값만 바뀌고 다른 동작은 없다. 바꾼 값은 제출과 다시 읽기(AC28) 때 쓰인다) | 현재 구현대로 (EARN-004 Q36 등과 같게 1단계 범위를 넓히지 않음) (테스트 판단: Claude) (반영: AC47) |
| Q34 | (verify 변이 "나" 53:5, 76:5, 79:5) 모달 안 배치를 정할지 정해 주세요. 주소 칸과 [Read from chain]의 줄 배치, 결과 영역과 버튼 줄의 위치, 입력 칸 묶음(Display Name, Min Deposit, Expose on approval)의 배치가 대상입니다. (현재 구현: 주소 칸과 [Read from chain]은 한 줄(flex, `.rv-addr`)이고, 결과 영역과 버튼 줄은 그 줄 아래에 있으며, 세 입력 칸은 격자(`filters rv-fields`)로 놓인다) | 현재 구현대로 (EARN-004 Q36 등과 같게 1단계 범위를 넓히지 않음) (테스트 판단: Claude) (반영: AC48) |
| Q35 | (정합 스펙 질문 3) `payload.alloc`(AC20)을 만들 때 괄호 꼬리 앞에 공백이 없는 항목(예: "X(registered)")이나 꼬리 뒤에 공백이 있는 항목을 어떻게 처리할지 정해 주세요. 현재 `CHAIN` 데이터에는 그런 값이 없습니다. (현재 구현: 항목 끝의 괄호 꼬리를 앞뒤 공백 유무와 관계없이 떼고 남은 앞뒤 공백을 지운다. "X(registered)"는 "X"가 된다. 끝이 아닌 곳의 괄호와 안에 괄호가 든 꼬리는 떼지 않는다) | 현재 구현대로 (EARN-004 Q36 등과 같게 1단계 범위를 넓히지 않음) (테스트 판단: Claude) (반영: AC49, EX30, 5장 payload.alloc 행, 5.1, 6장 alloc 꼬리 행) |
