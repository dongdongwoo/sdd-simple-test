# BRW-004: Borrow › Position Detail

- 상태: 승인
- 기획 문서: docs/planning/brw-position-detail.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 10개, AC 62개, 예시 40행, 미결 질문 33개(모두 답변 반영)
- 답변 반영(Q1~Q16): AC10 · AC16 · AC17 · AC18 · AC20 · AC22 · AC24 · AC26 · AC32 수정, AC41~AC56 추가, EX22~EX32 추가, 2장 제외 · 5장 · 5.1 · 6장 갱신
- 답변 반영(Q15 답 변경, Q17~Q23): 4장 서두(D-day를 UTC 날짜 차로, 만기일 당일을 만기 경과로, `fmt`를 정확한 값에서 한 번 반올림 · 절반은 0에서 먼 쪽으로), AC5 · AC31 · AC32 · AC43 · AC45 · AC48 · AC49 · AC54 수정, AC57~AC60 추가, EX22 · EX23 수정, EX34~EX37 추가, 2장 제외 · 5장 · 5.1 · 6장 갱신. Q15 답 변경으로 AC31의 `maxlength` 500, AC32의 줄바꿈 변환, 6장의 500자 행을 빼고 BRW-002 AC44와 같이 FND-001 공통 모달의 `trim()` 처리만 쓴다. Q12 답의 "fmt 표시"는 Q18 답의 반올림 방식으로 바뀌었다(Q12 답변 칸에 일부 철회 표시). Q17 · Q18 답변이 표의 넷째 칸에 적혀 있어 답변 칸으로 옮겼다.
- 답변 반영(Q24~Q33, 모두 "현재 구현대로"): AC10(숫자로 읽을 수 없는 단계 k) · AC23(Market closed neu) · AC40(근거 `[추정]` → `[답변 Q33]`) · AC46(네 경계선) · AC47(눈금 글자 정렬) · AC55(`GT[Grade]` 배지) · AC57(거절 사유를 포지션 없음 · 표시 조건 불일치로) · AC60(1280px · 400px 판정 폭) 수정, AC61(Repaid · Liquidated인데 `debt` > 0) · AC62(단계값 원값 표시) 추가, EX22 · EX24 · EX34 수정, EX38~EX40 추가, 6장 갱신. Q24~Q33 답변이 표의 넷째 칸에 적혀 있어 답변 칸으로 옮겼다. Q26 답으로 Q20 답의 "감사 기록 대상이 없을 때" 부분을 철회했다(Q20 답변 칸에 일부 철회 표시).
- 사람이 다시 볼 것(사람 답변 점검):
  - Q18: 답은 "LTV · 청산가 · 상환액"의 표시를 정했고, "BRW-001과 같은 규칙"에 따라 BRW-001 AC22 · AC37처럼 데이터 값(`qty`, `debt`, 가격)과 담보 평가액의 표시에도 같은 반올림을 적용했다(AC49).
  - Q16: 답(D35)의 둘째 문장 "선택 행은 막대+배경과 aria-selected로 보인다"는 이 화면에 선택 행이 없어 반영할 곳이 없다. 첫 문장만 AC55에 옮겼다.
  - Q11: 답의 기호 "(나)"는 질문의 (나) "Grade 없음으로 보고 배지·배너를 숨긴다"와 뜻이 반대이고, 답의 내용 "Liquidatable로 본다"는 질문의 (가)와 같다. 내용대로 AC45에 반영했다.
  - Q1 ①: 답의 "Position not found"는 FND-001 R24 안내("<대상 종류> <ID> not found", FND-001 EX37 "Position POS-9999 not found")로 옮겼다(AC56).
- 추정 항목: 없음
- 기획 문서 안에서 서로 다른 곳:
  - 오라클 지연 시 Grade: 개발 요구사항(공통 문서 9장, P0 §3.2)은 "오라클 지연 시 마지막 Grade 유지"라고 하지만, 프로토타입 `gradeOf`와 `vPos`는 지연·정지 중에도 현재 가격으로 LTV와 Grade를 계산한다. Q2 답(현재 저장 가격으로 계산하고 오라클 상태 배지를 함께 보인다)을 AC41에 옮겼다.
  - 게이지: 본문(화면 설명 C "담보별 LTV 단계 위에 현재 LTV")과 1단계 화면 눈금 글자에는 Alert 2가 있지만, 프로토타입 게이지의 구간 경계는 Max, Alert 1, LLTV 세 곳뿐이다. Q9 답(D1, 본문 우선)에 따라 Alert 2 경계를 둔다(AC24, AC46, EX5).
  - Borrower Fee: 개발 요구사항 P0은 포지션 History에 차입액 · 수수료 · 실수령액을 보이라고 하지만, 1단계 화면 History의 POS-0084 개설 행과 예시 데이터 다수 포지션의 개설 사건에는 수수료가 없다. Q7 답(사건 상세 문자열을 그대로 보이고 값은 데이터 쪽 책임)을 AC26에 옮겼다.
  - Resend notice 표시 조건: 화면 설명 A("Alert 1 · 2 = 현재 LTV가 그 단계 이상")와 프로토타입 `canResend`의 공통 `alv`(공통 문서 8장)는 `a1` ≤ `a2`인 데이터에서 같은 결과를 낸다. AC10은 `alv` 정의대로 적었다. 서로 다른 곳은 아니다.
- 범위에서 뺀 것:
  - Orders 탭, Open orders 카드, 체결 불가 표시: 기획 문서 "이번 범위에서 빼는 것", 차입자 주문이 없음(화면 설명 D).
  - 상환, 담보 추가 등 고객 지시 대행 버튼: 원칙 3.
  - 화면 틀, 화면 주소, 배지·표·탭·사유 입력 모달·토스트 부품, 감사 기록 함수, 현재 시각 함수, 없는 ID의 "not found" 안내: FND-001이 제공한다. 게이지 · 배너 부품과 색 토큰도 FND-001 공통 부품 · 토큰으로 더한다(Q10 ⑤, D27).
  - 목록 화면과 목록에서 이 화면으로 들어오는 연결: BRW-001이 제공한다.
  - Grade 변경·위험 알림의 자동 기록·발송, 정책 §3.2 재발송 규칙: 백엔드 몫(Q6 답). 이 화면은 `posEvents`에 이미 있는 기록만 보인다.
  - 실제 알림 발송과 발송 실패 모의: 1단계 범위 밖(Q4 답, D26).
  - Alert 단계 변경의 고객 고지 기간 처리: `collat` 현재 값만 쓴다(Q5 답, D3).
  - 입력 금리 보조 표시, 차입액 · 수수료 · 실수령액 별도 칸: 두지 않는다(Q8, Q7 답).
  - Memo 500자 상한과 줄바꿈 처리: FND-001 공통 부품 변경 후보(Q15 답 변경). 이 스펙에서 정하거나 확인하지 않는다.
- 분할 제안(AC 62개): 스펙은 나누지 않는다. 따로 개발 · 검증한다면 ① 표시(R1, R3~R8, R10: AC1~AC6, AC13~AC29, AC39~AC41, AC45~AC50, AC52, AC53, AC55, AC56, AC60~AC62) ② 재발송(R2, R9: AC7~AC12, AC30~AC38, AC42~AC44, AC51, AC54, AC57~AC59)으로 나눈다. ②의 표시 조건은 ①의 Grade · LTV 계산(AC41, AC45, AC48)에 기대므로 ①을 먼저 한다.

## 1. 목적

운영자가 차입 포지션 한 건의 상태(Grade, LTV, 청산가, Max Borrow LTV 복귀에 필요한 상환액·추가 담보)와 사건 이력을 한 화면에서 확인하고, 아직 유효한 마지막 알림을 사유와 함께 재발송할 수 있게 한다.

## 2. 범위

### 포함

- 머리: 뒤로 가기 버튼, Position ID, Status · Grade · Hold 배지, 투자자 · 담보 · 만기 · 개설 시각 줄
- [Resend notice] 버튼의 표시 조건, 사유 입력 모달 연결, 재발송 결과 기록(알림 상태, History, 감사 기록)
- 상태 배너
- Overview 탭: Position 카드(오라클 상태 배지 포함)와 LTV 게이지
- History 탭: 사건 시간선 표

### 제외

- Orders 탭, Open orders 카드, 체결 불가 표시(차입자 주문 없음)
- 상환, 담보 추가, 추가 차입, 담보 인출 등 고객 지시 대행(원칙 3)
- Grade 변경·알림 사건의 자동 생성과 자동 발송, 정책 §3.2 재발송 규칙: 백엔드 몫이다. 이 화면은 `posEvents`에 이미 있는 기록만 보인다(Q6)
- 실제 알림 발송과 발송 실패 모의(Q4)
- Alert 단계 변경의 고객 고지 기간 처리(Q5)
- 입력 금리 보조 표시(Q8), 차입액 · 수수료 · 실수령액 별도 칸이나 새 필드(Q7)
- Memo의 500자 상한과 줄바꿈 처리: FND-001 공통 부품 변경 후보(Q15)
- 2단계 요소 전부
- FND-001, BRW-001이 맡는 부분(0장 "범위에서 뺀 것")

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | 화면 머리에 뒤로 가기 버튼, Position ID 제목, Status · Grade · Hold 배지, 투자자 · 담보 · 만기(D-day) · 개설 시각 줄을 보인다 | [기획] 이번 범위 "머리", 화면 설명 A, 1단계 화면 BRW-02, 프로토타입 `vPos` |
| R2 | [Resend notice] 버튼은 마지막 알림이 아직 유효할 때만 보인다 | [기획] 화면 설명 A "마지막 알림이 아직 유효할 때만 표시", 프로토타입 `canResend` |
| R3 | Grade가 있는 포지션에 상태 배너(Grade, LTV, 마지막 알림, 청산가, Max Borrow LTV 복귀에 필요한 상환액과 추가 담보)를 보인다 | [기획] 화면 설명 B, 프로토타입 `vPos` 배너 |
| R4 | Overview와 History 두 탭으로 본문을 나눈다 | [기획] 이번 범위, 1단계 화면 BRW-02, BRW-02:History |
| R5 | Overview 탭에 Position 카드(담보, 오라클 가격, 만기 상환액, 금리, LTV, Max Borrow LTV, Alert 1·2, LLTV)를 보인다 | [기획] 화면 설명 C, 1단계 화면 BRW-02 |
| R6 | 오라클 가격 옆에 오라클 상태 배지(Paused, Delayed, Market closed)를 보인다 | [기획] 프로토타입 `vPos` Oracle price, 공통 문서 8장 오라클 판정 |
| R7 | Overview 탭에 담보의 LTV 단계 위에 현재 LTV를 표시한 게이지를 보인다 | [기획] 화면 설명 C "LTV 게이지", 프로토타입 `vPos` gauge |
| R8 | History 탭에 포지션 사건을 Time, Source, Event, Detail 표로 보인다 | [기획] 화면 설명 D, 1단계 화면 BRW-02:History |
| R9 | [Resend notice]를 누르면 사유를 입력받아 마지막 알림을 재발송 처리하고 알림 상태, History, 감사 기록에 남긴다 | [기획] 화면 설명 A "사유 입력 · 감사 기록", 프로토타입 `resendPos` |
| R10 | 범위에서 뺀 요소(Orders 탭, Open orders 카드, 고객 지시 대행 버튼)를 두지 않는다 | [기획] "이번 범위에서 빼는 것", 원칙 3 |

## 4. 수용 기준 (AC)

용어: "LTV", "Grade", "D-day 표기", "현재 시각"은 공통 문서 8장의 `ltv`, `gradeOf`, `ddl`, `now` 정의를 따른다. 다만 D-day 값은 만기일(`mat`, UTC 날짜)에서 `today`의 UTC 날짜를 뺀 일수(정수, 만기일 당일 0)이고, 기준 시각 `today`가 만기일 00:00 UTC 이상이면(D-day 값 0 이하) 만기 경과로 본다. Grade의 만기 경과 판정도 이 기준을 쓴다(BRW-001 · BRW-002 · BRW-003과 같음) [답변 Q22](D30). "담보"는 포지션 마켓(`mkt`)의 `col`에 해당하는 `collat` 항목, "가격"은 `price[col]`이다. 숫자 표기 `fmt(값, 자릿수)`는 정확한 값(AC48)을 소수 `자릿수`자리에서 한 번만 반올림(절반은 0에서 먼 쪽)하고 천 단위 쉼표를 넣은 고정 소수 글자이며, 반올림 결과가 0이면 부호 없이 보인다(AC49) [답변 Q18].

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | 포지션 상세 화면을 연다 | 화면을 그린다 | 제목(H1)이 포지션 `id`다. 제목 옆 첫 배지는 `status` 글자이고 색조는 Active면 ok, 그 밖이면 neu다 | [기획] 프로토타입 `vPos` `ph(...)` 배지 인자 |
| AC2 | R1 | 포지션에 Grade가 있다 | 화면을 그린다 | Status 배지 뒤에 Grade 글자 배지를 보이고, 색조는 `GT[Grade]`다. Grade가 없으면 Grade 배지를 그리지 않는다 | [기획] 프로토타입 `vPos`, 공통 문서 8장 `GT` |
| AC3 | R1 | `hold`가 참이다 | 화면을 그린다 | "Hold" 배지를 bad 색조로 보인다. `hold`가 거짓이면 그리지 않는다 | [기획] 프로토타입 `vPos` `p.hold?B("Hold","bad")` |
| AC4 | R1 | 포지션 상세 화면을 연다 | 화면을 그린다 | 제목 아래 줄이 `{inv} · {name} · {담보 col} · matures {마켓 mat} ({D-day 표기}) · opened {opened}` 형식이다 | [기획] 1단계 화면 BRW-02, 프로토타입 `vPos` |
| AC5 | R1 | 만기일까지 남은 일수 n(4장 서두의 D-day 값: UTC 날짜 차, 만기일 당일 0)을 구한다 | 머리 줄을 그린다 | n ≥ 0이면 `D-n`, n < 0이면 `D+{-n}`로 보인다. 만기일 당일은 `D-0`이며 만기 경과로 보아 Active · `debt` > 0 포지션의 Grade는 Liquidatable이다 | [기획] 공통 문서 8장 `ddl`. D-day 값과 만기 경과 기준은 [답변 Q22](D30, [코드] web/lib/dashboard.ts `dday`, `matured`) |
| AC6 | R1 | 화면이 열려 있다 | "← Positions" 버튼을 누른다 | Borrow › Position List(BRW-001) 화면으로 이동한다 | [기획] 1단계 화면 `BUTTON: [← Positions] .back`, 프로토타입 `["Positions","go('borrow')"]` |
| AC7 | R2 | 포지션 `notice`가 null이다 | 화면을 그린다 | [Resend notice] 버튼이 없다 | [기획] 화면 설명 A "숨김: 알림 이력 없음", 프로토타입 `canResend` |
| AC8 | R2 | `status`가 Active가 아니거나 `debt` ≤ 0이다 | 화면을 그린다 | [Resend notice] 버튼이 없다 | [기획] 화면 설명 A "숨김: 상환 완료", 프로토타입 `canResend` |
| AC9 | R2 | Active, `debt` > 0, `notice.t`가 정규식 `^Alert \d`에 맞지 않고 Liquidatable도 아니다(만기 알림 등) | 화면을 그린다 | [Resend notice] 버튼을 보인다 | [기획] 화면 설명 A "만기 알림 = 상환할 부채가 남아 있음", 프로토타입 `canResend` `return true` |
| AC10 | R2 | Active, `debt` > 0, `notice.t`가 정규식 `^Alert \d`에 맞는다 | 화면을 그린다 | 단계 k = `notice.t`의 7번째 글자부터 끝까지를 JS `Number`로 읽은 값. 숫자 뒤에 다른 글자가 붙어 숫자로 읽을 수 없으면(예: "Alert 1 (email)", k는 NaN) 버튼을 보이지 않는다. 도달 단계 alv = LTV가 null이면 0, LTV ≥ `a2`면 2, LTV ≥ `a1`이면 1, 그 밖은 0. 다만 담보 평가액이 0이면 LTV를 무한대로 보아 alv는 2다(AC45). 경계 비교는 AC48을 따른다. alv ≥ k이면 버튼을 보이고, 아니면 보이지 않는다(k가 3 이상이면 보이지 않는다) | [기획] 화면 설명 A "Alert 1 · 2 = 현재 LTV가 그 단계 이상", "숨김: LTV가 내려와 알림 단계 아래", 공통 문서 8장 `alv`, 프로토타입 `canResend`. 평가액 0은 [답변 Q11], 경계 비교는 [답변 Q12]. 숫자로 읽을 수 없는 k는 [답변 Q25] |
| AC11 | R2 | Active, `debt` > 0, `notice.t`가 Liquidatable이다 | 화면을 그린다 | 현재 Grade가 Liquidatable이면 버튼을 보이고, 아니면 보이지 않는다 | [기획] 화면 설명 A "Liquidatable = 아직 청산 가능", 프로토타입 `canResend` |
| AC12 | R2 | `notice.ok`가 거짓(발송 실패)이다 | 화면을 그린다 | 버튼 표시 여부는 AC7~AC11로만 정하며 `ok` 값에 영향받지 않는다 | [기획] 프로토타입 `canResend`(ok를 보지 않음) |
| AC13 | R3 | 포지션에 Grade가 있다 / 없다 | 화면을 그린다 | Grade가 있으면 탭 위에 배너를 보이고, 없으면(Active가 아니거나 부채 0) 배너를 그리지 않는다 | [기획] 프로토타입 `vPos` `gr?banner:""` |
| AC14 | R3 | 배너를 그린다 | Grade를 본다 | 배너 색조는 Liquidatable이면 bad, Caution이면 warn, Safe·Normal이면 neu다 | [기획] 프로토타입 `vPos` banner class |
| AC15 | R3 | 배너를 그린다 | 앞부분을 만든다 | `{Grade} · LTV {fmt(LTV,1)}% · Last notice {알림}` 형식이다. {알림}은 `notice`가 있으면 `{t} · {at} · {sent 또는 failed}`(`ok`가 참이면 sent), 없으면 `—`다 | [기획] 1단계 화면 배너, 프로토타입 `vPos` |
| AC16 | R3 | 배너를 그린다 | 청산가를 만든다 | 청산가 = `debt` ÷ (`qty` × 마켓 `lltv` ÷ 100). 배너에 ` · Liquidation price {fmt(청산가,3)} USD ({fmt((청산가 − 가격) ÷ 가격 × 100, 1)}%)`로 잇는다. 양수에 + 기호를 붙이지 않는다. 반올림한 결과가 0이면 부호 없이 "0.0%"다(AC49). 담보 평가액이 0이면 AC45를 따른다 | [기획] 화면 설명 B "청산가", 공통 문서 8장 `liqPrice`, 프로토타입 `vPos`. 음수 0은 [답변 Q12], 평가액 0은 [답변 Q1], [답변 Q11] |
| AC17 | R3 | 배너를 그린다 | 복귀 필요량을 계산한다 | 상환액 = max(0, `debt` − 담보 `max` ÷ 100 × `qty` × 가격). 추가 담보 = max(0, ceil(`debt` ÷ (`max` ÷ 100) ÷ 가격 − `qty`)). 두 값은 부동소수 없이 정확한 값으로 구한다(AC48). `fmt(상환액)`이 "0.00"이 아니면 ` · To return to Max Borrow LTV {max}%: repay {fmt(상환액)} USDC or add {fmt(추가 담보,0)} {col}`을 잇고, "0.00"이면(상환액 0 포함) 이 부분을 그리지 않는다. 담보 가격이 0이면 이 부분을 그리지 않는다(AC45) | [기획] 화면 설명 B 예시 "(4,604.30 − 40% × 9,120) = 956.30", 프로토타입 `rep`, `addC`. "0.00"과 정확한 계산은 [답변 Q12], 가격 0은 [답변 Q1] |
| AC18 | R4 | 화면을 연다 | 탭을 그린다 | Overview, History 두 탭이 이 순서로 있다. 화면 주소에 탭 값이 없으면 Overview가, History이면 History가 선택되어 그 본문을 보인다. 그 밖의 탭 값은 AC50을 따른다 | [기획] 1단계 화면 BRW-02, 프로토타입 `UI.route.tab||"Overview"`. 그 밖의 탭 값은 [답변 Q13] |
| AC19 | R4 | 화면이 열려 있다 | 다른 탭을 누른다 | 누른 탭이 선택 표시되고 본문이 그 탭 내용으로 바뀐다. 머리와 배너는 그대로다 | [기획] 1단계 화면 BRW-02:History, 프로토타입 `pTab` |
| AC20 | R5 | Overview 탭 | 카드를 그린다 | 제목 "Position" 카드에 이 순서로 행이 있다: Collateral `{fmt(qty,0)} {col} · {fmt(qty×가격)} USD`, Oracle price `{fmt(가격,3)} USD`, Debt at maturity `{fmt(debt)} USDC`, Rate `{rate}% fixed`, LTV `{fmt(LTV,1)}%`, Max Borrow LTV `{max}%`, Alert 1 / Alert 2 `{a1}% / {a2}%`, LLTV `{lltv}%`. Rate는 `rate`를 실제 체결 금리로 보고 그대로 보이며, 입력 금리 보조 표시는 두지 않는다 | [기획] 1단계 화면 BRW-02, 프로토타입 `vPos` Overview. Rate의 뜻과 입력 금리 없음은 [답변 Q8] |
| AC21 | R5 | LTV가 null(부채 0 또는 담보 평가액 0)이거나 `rate`가 없거나 0이다 | 카드를 그린다 | 해당 값 칸에 `—`를 보인다 | [기획] 프로토타입 `vPos` `l?...:"—"`, `p.rate?...:"—"` |
| AC22 | R5 | Overview 탭 | LTV 값을 그린다 | Grade가 Liquidatable이면 bad 글자 색조, Caution이면 warn 글자 색조, 그 밖이면 기본 색조로 보인다. Grade 글자를 함께 보이는 것은 AC55를 따른다 | [기획] 프로토타입 `vPos` `t-bad`, `t-warn`. 글자 함께 보이기는 [답변 Q16] |
| AC23 | R6 | Overview 탭 | 오라클 가격 칸을 그린다 | 담보가 `oraclePaused`면 "Paused · corporate action"(bad) 배지, 아니고 지연으로 세면(공통 `delayCounted`: `oracleDelay`가 참이고 24/5 피드가 장외인 경우가 아님) "Delayed"(warn) 배지, 아니고 24/5 피드이며 `equityOpen`이 거짓이면 "Market closed · last price"(neu) 배지를 붙인다. 셋 다 아니면 배지가 없다 | [기획] 프로토타입 `vPos`, 공통 문서 8장 `pausedNow`, `delayCounted`, `closedNow`. Market closed 색조는 [답변 Q28]([코드] web/lib/borrow.ts `oracleBadge`) |
| AC24 | R7 | LTV가 null이 아니다 | 게이지를 그린다 | 0%~70% 눈금 위에 Max Borrow LTV, Alert 1, Alert 2, LLTV 경계를 각 min(값, 70) ÷ 70 × 100 위치에, 현재 LTV 표시를 min(LTV, 70) ÷ 70 × 100 위치에 둔다. 위치 값은 반올림하지 않는다. 70을 넘는 경계값은 100% 위치에 둔다. LTV가 null이거나 담보 평가액이 0이면(AC45) 게이지를 그리지 않는다. 경계값의 순서(`max` ≤ `a1` ≤ `a2` ≤ `lltv`)는 입력 계약(5.1)이다 | [기획] 화면 설명 C "담보별 LTV 단계 위에 현재 LTV", [답변 Q9](D1 본문 우선. 프로토타입 `vPos` gauge에는 Alert 2 경계가 없다). 70 초과와 순서는 [답변 Q10], 평가액 0은 [답변 Q1] |
| AC25 | R7 | 게이지를 그린다 | 눈금 글자를 그린다 | 게이지 아래에 `0%`, `Max {max}%`, `Alert 1 {a1}%`, `Alert 2 {a2}%`, `LLTV {lltv}%`, `70%`를 이 순서로 보인다 | [기획] 1단계 화면 BRW-02 마지막 줄, 프로토타입 `gl` |
| AC26 | R8 | History 탭 | 표를 그린다 | 제목 "History" 카드에 머리 Time, Source, Event, Detail 표가 있고, `posEvents[id]`의 사건 한 건이 한 행이며 저장된 순서(맨 앞 = 맨 위)대로 보인다. 각 칸은 [시각, 출처, 사건, 상세]의 순서다. Detail 칸은 사건 상세 문자열을 그대로 보인다. 차입액 · 수수료 · 실수령액을 따로 칸이나 형식으로 보이지 않는다 | [기획] 화면 설명 D "이벤트도 한 행씩", 1단계 화면 BRW-02:History, 프로토타입 `vPos` History. 수수료 표시는 [답변 Q7] |
| AC27 | R8 | 사건 글자에 소문자 `multicall`이 들어 있다(대소문자를 구분한다) | Event 칸을 그린다 | 사건 글자에서 처음 나오는 ` · multicall` 한 곳만 지우고 뒤에 "Multicall · 1 tx"(info) 배지를 붙인다. ` · multicall` 없이 `multicall`만 있으면 글자는 그대로 두고 배지만 붙인다. `multicall`이 없으면 사건 글자를 그대로 보인다 | [기획] 화면 설명 D "Multicall 뱃지", 프로토타입 `vPos` History `replace(" · multicall","")`, `/multicall/.test` |
| AC28 | R8 | `posEvents[id]`가 없거나 빈 목록이다 | History 탭을 그린다 | 표 자리에 "No events"를 보인다 | [기획] 프로토타입 `table(...,"No events")` |
| AC29 | R8, R9 | 데이터 값이나 사유 메모에 `<`, `&`, `"` 등 HTML 특수 문자가 있다 | 머리, 배너, 카드, History, 모달을 그린다 | 모든 데이터 값과 입력값을 `esc()`를 거쳐 글자 그대로 보인다(HTML로 해석되지 않는다) | [코드] CLAUDE.md "화면 규칙" |
| AC30 | R9 | [Resend notice] 버튼이 보인다 | 버튼을 누른다 | FND-001의 사유 입력 모달이 열린다. 제목은 "Resend notice", 안내 문구는 `Resend the last notice ({notice.t}) to {inv}.`다 | [기획] 프로토타입 `resendPos` `reasonModal(...)` |
| AC31 | R9 | 모달이 열려 있다 | 사유를 고른다 | Reason code는 필수 선택이고 목록은 `REASONS`, 초기값은 첫 항목이다. Memo는 선택 입력이며 FND-001 공통 모달의 한 줄 입력 칸 `rmemo`를 그대로 쓴다. 이 스펙은 Memo에 `maxlength`나 길이 자르기를 두지 않는다 | [기획] 공통 문서 8장 `reasonModal`, 5장 사유 목록. 공통 부품 그대로와 길이 상한 없음은 [답변 Q15] |
| AC32 | R9 | 모달에서 Reason code와 Memo를 정했다 | "Apply now"를 누른다 | FND-001 공통 사유 입력 모달이 만든 사유 문자열을 그대로 쓴다: Memo의 앞뒤 공백을 JS `trim()` 기준으로 지우고(가운데 공백은 그대로), 지운 Memo가 빈 글자이면 Reason code, 아니면 `{Reason code} · {지운 Memo}`다. 이 스펙은 별도 정리 함수, 줄바꿈 변환, 길이 자르기를 두지 않는다. 이 문자열을 AC33~AC35의 기록에 쓰고 History Detail 칸에 보인다 | [기획] 공통 문서 8장 `reasonModal` onOk 인자. 공통 모달 처리 그대로는 [답변 Q15]([코드] web/lib/state.ts `reasonText`) |
| AC33 | R9 | Apply now를 눌렀다 | 알림 상태를 바꾼다 | 포지션 `notice.at`이 현재 시각(`MM-DD HH:mm`)으로, `notice.ok`가 참으로 바뀐다. `notice.t`는 그대로다. 배너의 마지막 알림이 새 시각과 `sent`로 보인다 | [기획] 프로토타입 `resendPos` `p.notice.ok=true;p.notice.at=now()` |
| AC34 | R9 | Apply now를 눌렀다 | History에 남긴다 | `posEvents[id]`의 맨 앞에 [현재 시각, "Admin", "Notice resent", 사유 문자열] 한 건이 더해지고 History 표 맨 위 행에 보인다 | [기획] 프로토타입 `resendPos` `unshift([now(),'Admin','Notice resent',rs])` |
| AC35 | R9 | Apply now를 눌렀다 | 감사 기록을 남긴다 | FND-001의 감사 기록 함수로 action "Resend notice", target 포지션 `id`, reason 사유 문자열인 기록 한 건이 더해진다 | [기획] 화면 설명 A "감사 기록", 프로토타입 `audit('Resend notice',id,rs)` |
| AC36 | R9 | Apply now를 눌렀다 | 기록을 마친다 | 모달이 닫히고 "Notice resent" 토스트가 보인다. 버튼 표시 여부는 AC7~AC11로 다시 판정한다 | [기획] 프로토타입 `resendPos` `closeM();toast('Notice resent')` |
| AC37 | R9 | 모달이 열려 있다 | Cancel 또는 ✕를 누른다 | 모달이 닫히고 `notice`, `posEvents`, 감사 기록이 바뀌지 않는다 | [기획] 공통 문서 8장 `reasonModal` Cancel |
| AC38 | R9 | 재발송을 한 번 적용했다 | 같은 모달에서 Apply now가 두 번 이상 눌린다(연타 포함) | History 행과 감사 기록이 적용 한 번당 정확히 한 건씩만 더해진다. 모달이 닫힌 뒤 버튼을 다시 눌러 새로 적용하면 그때마다 한 건씩 더해진다 | [기획] 프로토타입 `resendPos`(적용 즉시 `closeM()`, 재발송 횟수 제한 없음) |
| AC39 | R10 | 어떤 포지션이든 | 화면을 그린다 | Orders 탭, Open orders 카드, 체결 불가 표시, 상환·담보 추가·추가 차입·담보 인출 버튼이 없다 | [기획] "이번 범위에서 빼는 것", 화면 설명 D, 원칙 3 |
| AC40 | R1, R2, R4 | 화면을 그린다 | 컨트롤을 찾는다 | ← Positions 버튼 id `pos-back`, [Resend notice] 버튼 id `pos-resend`, Overview 탭 id `pos-tab-overview`, History 탭 id `pos-tab-history`가 붙어 있고, 같은 화면에서 id가 겹치지 않는다 | [답변 Q33] id 이름([코드] web/views/position.ts `POS_IDS`). 고정 id를 두는 것은 CLAUDE.md 화면 규칙 "모든 입력 컨트롤에 고정 id" |
| AC41 | R2, R3, R5, R6, R7 | 담보 오라클이 일시 정지(Paused), 지연(Delayed), 장외(Market closed) 중 하나 | LTV, Grade, 배너, 게이지, [Resend notice] 표시를 구한다 | 오라클 상태와 무관하게 지금 저장된 가격(`price[col]`)으로 계산한다. 지연 전 마지막 Grade를 쓰지 않으며 "마지막 Grade" 데이터 필드를 두지 않는다. 오라클 상태는 AC23의 배지로 함께 보인다 | [답변 Q2](D25) |
| AC42 | R9 | 역할이 ops, appr, co 중 하나 | AC7~AC11의 표시 조건이 맞는 포지션을 열고 [Resend notice]를 누른다 | 세 역할 모두 버튼이 보이고 AC30~AC36대로 처리된다. 역할에 따라 버튼을 숨기거나 실행을 거절하지 않는다. 판정 순서는 권한 → 표시 조건(AC7~AC11, 맞지 않으면 버튼을 그리지 않음) → 실행 시점 재판정(AC43)이다 | [답변 Q3](D8, D10) |
| AC43 | R9 | 모달이 열린 뒤 포지션이 `positions`에서 없어지거나 표시 조건(AC7~AC11)이 맞지 않게 바뀜 | Apply now를 누른다 | 실행 순간 대상 존재와 표시 조건을 다시 판정한다. 어긋나면 `notice`, `posEvents`, 감사 기록 중 아무것도 바꾸지 않고 모달을 닫은 뒤 토스트 "Changed by another action. Try again."을 보이고 화면을 현재 데이터로 다시 그린다(포커스는 AC59). 맞으면 AC33~AC36을 모두 반영하며 일부만 반영하는 경우는 없다(`posEvents`에 그 포지션 키가 없는 경우는 AC57). 기록하는 값은 실행 시점 값이다. 발송은 즉시 성공(`notice.ok` 참)으로 처리하고 발송 실패 표시는 두지 않는다 | [답변 Q4](D12, D26, D48). 다시 그리기는 [답변 Q21] |
| AC44 | R9 | 두 운영자가 같은 포지션의 모달을 각각 열고 차례로 Apply now를 누른다 | 두 번째 운영자가 적용한다 | 두 번째 실행 시점에도 표시 조건이 맞으면 그 실행도 반영되어 History 행과 감사 기록이 각각 2건 더해진다. 재발송 횟수 제한은 없다 | [답변 Q4] |
| AC45 | R2, R3, R5, R7 | `status` Active, `debt` > 0, 담보 평가액(`qty` × 가격)이 0(`qty` 0 또는 가격 0) | 화면을 그린다 | LTV를 무한대로 보아 Grade는 Liquidatable이고(Grade 배지 bad, 배너 bad), AC10의 alv는 2다. Overview 카드의 LTV 칸은 "—"다. 배너의 LTV 부분은 `LTV —`("%" 없음), 청산가 부분은 ` · Liquidation price —`("USD"와 괄호 안 대비 % 없음)로 보인다. 곧 배너 앞부분은 `Liquidatable · LTV — · Last notice {알림} · Liquidation price —`다. 게이지를 그리지 않는다. 가격이 0이면 배너의 복귀 문구를 그리지 않는다. `qty`가 0이고 가격 > 0이면 복귀 문구는 AC17 식대로 그린다 | [답변 Q1](D29, 가격 0), [답변 Q11](D29, `qty` 0). 배너 글자 형식은 [답변 Q17]. `qty` 0의 복귀 문구는 [기획] AC17 식(화면 설명 B, 프로토타입 `rep`, `addC`) |
| AC46 | R7 | 게이지를 그린다 | 구간 색을 본다 | 0~Max는 ok, Max~Alert 1은 neu, Alert 1~LLTV는 warn, LLTV~70%는 bad 색조다. Alert 2는 색 구간을 만들지 않고 warn 구간 안의 경계선으로만 둔다. Max · Alert 1 · Alert 2 · LLTV 네 경계 모두에 같은 모양의 경계선을 그린다. 70을 넘는 경계는 AC24대로 100% 위치로 자른다. 색은 FND-001 공통 토큰(라이트 · 다크 두 테마)으로 쓴다 | [답변 Q10] ①, ⑤(D27). 네 경계선은 [답변 Q29] |
| AC47 | R7 | 게이지를 그린다 | 현재 LTV 표시와 눈금 글자를 본다 | 현재 LTV 표시는 세로 막대 하나이며 수치 글자를 넣지 않는다. AC25의 눈금 글자 6개는 실제 비율 위치가 아니라 게이지 폭을 6등분한 칸에 하나씩 이 순서로 둔다. 첫 글자 "0%"는 칸 안 왼쪽, 마지막 "70%"는 칸 안 오른쪽, 나머지 넷은 칸 안 가운데로 맞춘다 | [답변 Q10] ②, ③. 칸 안 정렬은 [답변 Q30] |
| AC48 | R2, R3, R5 | LTV가 단계값(`max`, `a1`, `a2`, `lltv`)과 수학적으로 같거나 가깝다 | Grade, alv, 상환액, 추가 담보를 구한다 | 부동소수로 계산하지 않는다. 금액은 USDC 최소 단위(소수 6자리) 정수로 계산하고, 비율 경계는 곱셈으로 바꿔 비교한다(예: `debt` × 100 ≥ 담보 평가액 × `lltv`). 담보 평가액(`qty` × 가격), LTV, 청산가, 청산가 대비 %, 상환액은 소수 6자리를 넘어도 자르거나 반올림하지 않은 정확한 값(정확한 유리수 몫)으로 구하고 비교한다. `a1`, `a2`, `lltv`는 같으면 "이상" 쪽에 놓인다. `max`는 공통 `gradeOf`대로 `debt` × 100 > 담보 평가액 × `max`일 때만 Normal이고, 같으면 Safe다. 추가 담보의 올림(`ceil`)도 정확한 값에 한다. 판정은 반올림하지 않은 값으로 하므로 표시값과 판정이 어긋날 수 있다(예: LTV 44.96%는 "45.0%"로 보이지만 Alert 1 미만) | [답변 Q12] ①, ④(D4). `max` 경계는 [기획] 공통 문서 8장 `gradeOf` `l>c.max`. 정확한 평가액 · 몫은 [답변 Q18] ①(BRW-001 Q20 · BRW-002 Q17과 같음) |
| AC49 | R3, R5 | 금액 · 비율을 표시한다 | 숫자 글자를 만든다 | 반올림은 표시할 때 한 번만 한다. 정확한 값(AC48, 데이터 값 `qty`, `debt`, 가격 포함)에서 표시 자릿수로 한 번 반올림하고, 자릿수 바로 아래가 정확히 절반이면 0에서 먼 쪽으로 올린다. 부동소수로 바꾼 뒤 `toLocaleString`으로 반올림하지 않는다. 천 단위 쉼표를 넣는다. 반올림 결과가 0인 음수는 부호 없이 보인다("0.0%", "0.00") | [답변 Q12] ③(D14, 음수 0). 반올림 방식은 [답변 Q18] ②(BRW-001 Q20 · AC22 · AC37과 같음, [코드] web/lib/borrow.ts `fmtRatio`, `fmtDec`) |
| AC50 | R4 | 화면 주소의 탭 값이 Overview, History와 정확히 같지 않음(대소문자 구분) / 탭을 누름 | 화면을 연다 / 탭을 바꾼다 | 탭 값이 다르면 Overview 탭을 열고 주소의 탭 값을 Overview로 고친다. 탭을 누르면 주소의 탭 값을 그 탭으로 바꾼다. 두 경우 모두 브라우저 이력을 바꿔 쓴다(replace, `history.length`가 늘지 않음) | [답변 Q13] ①, ②(D17) |
| AC51 | R9 | 재발송을 적용한 뒤 | 브라우저를 새로 고친다 | `notice`, `posEvents`, 감사 기록은 메모리에만 있으므로 예시 데이터 초기값으로 돌아간다. 열려 있던 모달은 새로 고침이나 화면 주소 변경 때 닫힌다 | [답변 Q13] ③(D7) |
| AC52 | R1 | 목록에서 필터를 바꾼 뒤 이 화면으로 들어옴 | "← Positions"를 누른다 | Borrow 화면이 열리고 목록의 필터 · 선택은 처음 값(BRW-001 AC11)이다. 탭은 이동한 주소에 담긴 탭만 복원하며, ← Positions는 탭 값 없이 Borrow 화면으로 가므로 All 탭이 열린다 | [답변 Q13] ④(D15), [기획] 프로토타입 `go('borrow')`(탭 값 없음), BRW-001 R1 |
| AC53 | R4 | 화면이 열려 있다 | 키보드로 탭을 조작한다 | Overview · History 탭은 button 요소라 Tab 키로 이동하고 Enter · Space로 고른다. 화살표 키 조작은 없다. 탭을 고른 뒤(같은 탭을 다시 고른 경우 포함) 포커스는 누른 탭에 있다 | [답변 Q14] |
| AC54 | R9 | [Resend notice]로 사유 입력 모달을 연다 | 키보드로 조작하고 닫는다 | FND-001 공통 모달대로 열 때 첫 입력 칸(Reason code)에 포커스가 가고, Tab 포커스는 모달 안에 갇힌다. Esc는 Cancel과 같은 결과이고 바깥 클릭으로는 닫히지 않는다. 입력 칸의 Enter와 IME 조합 중 Enter는 아무 동작도 하지 않는다. 닫힌 뒤 포커스는 [Resend notice](`pos-resend`)로 돌아가고, 다시 그린 화면에 그 버튼이 없으면 ← Positions(`pos-back`)로 간다. 포지션이 없어져 not found 화면(AC56)이 되면 포커스를 옮기지 않는다(AC59) | [답변 Q14](D5). not found는 [답변 Q21] |
| AC55 | R5 | Overview 탭, 포지션에 Grade가 있다 | LTV 칸을 그린다 | LTV 값과 함께 Grade 이름(Safe, Normal, Caution, Liquidatable)을 글자로 쓴 배지를 보인다. 배지 색조는 머리의 Grade 배지와 같이 `GT[Grade]`다. Grade가 없으면 더하지 않는다 | [답변 Q16](D35, CLAUDE.md "색만으로 상태를 구분하지 않고 글자나 배지를 함께 쓴다"). 배지와 색조는 [답변 Q31] |
| AC56 | R1 | Admin Portal 역할, 화면 주소의 포지션 ID가 `positions`에 없음 | 화면을 연다 | 상세 자리에 FND-001 R24 안내 "Position {ID} not found"와 "← Positions" 버튼을 보이고, 머리 · 배너 · 탭은 그리지 않는다. 버튼을 누르면 Borrow 화면이 열린다. `lp` 역할이면 FND-001 R4를 먼저 적용해 안내를 보이지 않는다 | [답변 Q1] ①(D31), FND-001 AC53, AC54, AC93 |
| AC57 | R9 | 표시 조건(AC7~AC11)이 맞는 포지션이고 `posEvents`에 그 포지션 `id` 키가 없다 | 모달에서 Apply now를 누른다 | 거절하지 않는다. `posEvents[id]`를 새 목록으로 만들어 [현재 시각, "Admin", "Notice resent", 사유 문자열] 한 건을 넣고, AC33, AC35, AC36도 그대로 반영한다. History 표는 그 한 행을 보인다. AC43의 "아무것도 바꾸지 않음"은 포지션 자체가 `positions`에 없거나 표시 조건(AC7~AC11)이 맞지 않을 때만 해당하며, 그 밖의 거절 사유는 없다 | [답변 Q20]([코드] web/lib/borrow.ts `applyResend` `events[id] ?? []`). 거절 사유 두 가지는 [답변 Q26] |
| AC58 | R2, R9 | [Resend notice]를 그린 뒤 포지션이 `positions`에서 없어지거나 표시 조건(AC7~AC11)이 맞지 않게 바뀜 | [Resend notice]를 누른다 | 누르는 순간 대상 존재와 표시 조건을 판정한다. 어긋나면 모달을 열지 않고 토스트도 보이지 않으며 화면을 현재 데이터로 다시 그린다(버튼은 AC7~AC11로 다시 판정, 포지션이 없으면 AC56 화면). 맞으면 AC30대로 모달을 연다. 다시 그린 뒤 포커스는 AC59를 따른다 | [답변 Q21](BRW-002 AC46과 같은 방식) |
| AC59 | R2, R9 | AC58로 다시 그림, 또는 AC43의 재판정 거절로 모달을 닫고 토스트를 보인 뒤 다시 그림 | 다시 그린 뒤 포커스를 본다 | ① 다시 그린 화면에 [Resend notice](`pos-resend`)가 있으면 그 버튼에 포커스가 있다 ② 없으면 ← Positions(`pos-back`)에 포커스가 있다 ③ 포지션이 없어져 not found 화면(AC56)이 되면 포커스를 옮기지 않는다 | [답변 Q21](BRW-002 AC48과 같은 방식) |
| AC60 | R8 | History Detail 칸에 공백 없는 긴 문자열이 있다 | 화면 폭 1280px과 400px에서 History 탭을 그린다 | 그 칸 안에서 줄을 바꿔(공백 없는 긴 문자열도 중간에서 끊어) 보인다. 표는 `.table-wrap` 안에 둔다. 1280px에서는 `.table-wrap` 안에도 가로 스크롤이 없다. 400px에서는 표가 `.table-wrap` 안에서만 가로로 스크롤될 수 있고, 카드 영역 · 본문 · 문서에는 두 폭 모두 가로 스크롤이 없다 | [답변 Q23](공통 기준 B10, CLAUDE.md 화면 규칙 `.table-wrap`). 판정 폭과 400px의 `.table-wrap` 안 스크롤 허용은 [답변 Q32] |
| AC61 | R5, R7 | `status`가 Active가 아니고(Repaid, Liquidated) `debt` > 0, 담보 평가액 > 0 | Overview 탭을 그린다 | 상태와 무관하게 공통 `ltv`로 LTV를 구해 LTV 칸에 `{fmt(LTV,1)}%`를 보이고 AC24대로 게이지를 그린다. Grade가 없으므로 LTV는 기본 색조이고 Grade 배지(AC2, AC55), 배너(AC13), [Resend notice](AC8)는 없다 | [답변 Q24] |
| AC62 | R3, R5, R7 | 단계값 `max`, `a1`, `a2`와 마켓 `lltv`를 보인다(배너 복귀 문구, Position 카드, 게이지 눈금 글자) | 숫자 글자를 만든다 | `fmt`를 쓰지 않고 JS 기본 숫자 → 글자 변환(`String(값)`)으로 원값을 그대로 보인다(반올림 · 천 단위 쉼표 · 자릿수 맞춤 없음) | [답변 Q27] |

### 4.1 예시

기준 데이터는 `web/data/sample.js`(today 2026-11-17T08:00Z)다. "가정"이 붙은 행은 표시한 값만 바꾼 입력이다. 게이지 위치는 소수 둘째 자리에서 반올림해 적었다. 구현값도 같은 자리로 반올림해 비교한다.

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | POS-0084 | 제목 "POS-0084", 배지 "Active"(ok), "Caution"(warn), Hold 배지 없음 | AC1, AC2, AC3 |
| EX2 | POS-0084 | 머리 줄 "INV-0176 · Investor A · ACRED · matures 2026-12-09 (D-22) · opened 2026-10-30 14:02" | AC4, AC5 |
| EX3 | POS-0084 | 배너(warn) "Caution · LTV 50.5% · Last notice Alert 1 · 11-15 09:12 · sent · Liquidation price 8.371 USD (-8.2%) · To return to Max Borrow LTV 40%: repay 956.30 USDC or add 263 ACRED" | AC14, AC15, AC16, AC17 |
| EX4 | POS-0084 Overview | Collateral "1,000 ACRED · 9,120.00 USD", Oracle price "9.120 USD"(배지 없음), Debt at maturity "4,604.30 USDC", Rate "9.4% fixed", LTV "50.5%"(warn), Max Borrow LTV "40%", Alert 1 / Alert 2 "45% / 52%", LLTV "55%" | AC20, AC22, AC23 |
| EX5 | POS-0084 Overview 게이지 | 경계 위치 Max 57.14%, Alert 1 64.29%, Alert 2 74.29%, LLTV 78.57%, 현재 LTV 표시 72.12%. 눈금 글자 "0%", "Max 40%", "Alert 1 45%", "Alert 2 52%", "LLTV 55%", "70%" | AC24, AC25 |
| EX6 | POS-0084 | [Resend notice] 보임(Alert 1, LTV 50.49 ≥ 45) | AC10 |
| EX7 | POS-0084 History | 3행. 1행 "11-15 09:12", "Notice", "1st alert sent · Alert 1 (email)", "LTV 45.6% reached Alert 1 45% · Grade Normal → Caution". 2행 "11-02 16:40", "On-chain", "Liquidation · before maturity · partial". 3행 "10-30 14:02", "On-chain", Event "Supply collateral + Take"와 배지 "Multicall · 1 tx" | AC26, AC27 |
| EX8 | POS-0091 | 배지 "Active", "Liquidatable"(bad), "Hold"(bad). 배너(bad) "Liquidatable · LTV 56.9% · Last notice Alert 2 · 11-16 18:02 · sent · Liquidation price 9.441 USD (3.5%) · To return to Max Borrow LTV 40%: repay 803.04 USDC or add 221 ACRED". [Resend notice] 보임(LTV 56.93 ≥ 52) | AC2, AC3, AC10, AC14~AC17 |
| EX9 | POS-0102 | 배너(neu) "Safe · LTV 36.5% · Last notice — · Liquidation price 6.061 USD (-33.5%)", 복귀 문구 없음(상환액 0). [Resend notice] 없음(notice null) | AC7, AC15, AC16, AC17 |
| EX10 | POS-0066 | 배지 "Active", "Caution", "Hold". 배너 "Caution · LTV 51.9% · Last notice D-7 · 11-13 10:00 · failed · Liquidation price 8.599 USD (-5.7%) · To return to Max Borrow LTV 40%: repay 756.90 USDC or add 208 ACRED". [Resend notice] 보임 | AC9, AC12, AC15~AC17 |
| EX11 | POS-0070 (Repaid, qty 0, debt 0) | 배지 "Repaid"(neu)만, 배너 없음, [Resend notice] 없음. Collateral "0 ACRED · 0.00 USD", Debt at maturity "0.00 USDC", Rate "9.1% fixed", LTV "—", 게이지 없음. History 3행: "Withdraw collateral", "Repay (full)", "Supply collateral + Take" + 배지 "Multicall · 1 tx" | AC1, AC2, AC8, AC13, AC21, AC24, AC27 |
| EX12 | POS-0110 (tAAPL, oraclePaused 참) | Oracle price "230.000 USD" + 배지 "Paused · corporate action"(bad). 배너 "Safe · LTV 39.1% · …" | AC23 |
| EX13 | POS-0077 (BUIDL, oracleDelay 참, 24/5 아님) | Oracle price "1.000 USD" + 배지 "Delayed"(warn) | AC23 |
| EX14 | POS-0061 | 머리 줄 "INV-0150 · Investor E · ACRED · matures 2026-11-20 (D-3) · opened 2026-10-02 09:30". 배너 "Caution · LTV 50.8% · Last notice D-7 · 11-13 10:00 · sent · Liquidation price 8.420 USD (-7.7%) · To return to Max Borrow LTV 40%: repay 2,555.20 USDC or add 701 ACRED" | AC4, AC15~AC17 |
| EX15 | 가정: POS-0061, today 2026-11-21T08:00Z | 머리 줄의 만기 "(D+1)", Grade "Liquidatable"(만기 경과) | AC2, AC5 |
| EX16 | 가정: POS-0091, ACRED 가격 10 | LTV 51.9%, Grade Caution, notice Alert 2 이므로 [Resend notice] 없음(51.92 < 52) | AC10 |
| EX17 | 가정: POS-0084, ACRED 가격 12 | LTV 38.4%, Grade Safe, [Resend notice] 없음(38.37 < 45), 배너 복귀 문구 없음 | AC10, AC17 |
| EX18 | 가정: POS-0084, ACRED 가격 6 | LTV 76.7%, Grade Liquidatable, 게이지 현재 LTV 표시 위치 100% | AC24 |
| EX19 | POS-0066에서 [Resend notice] | 모달 제목 "Resend notice", 안내 "Resend the last notice (D-7) to INV-0201." Reason code "Protocol incident", Memo 비움 → Apply now: 사유 "Protocol incident", 배너 "Last notice D-7 · {현재 시각} · sent", History 맨 위 [현재 시각, "Admin", "Notice resent", "Protocol incident"], 감사 기록 1건(action "Resend notice", target "POS-0066") | AC30~AC36 |
| EX20 | POS-0084에서 [Resend notice], Reason code "Other", Memo "Customer asked" | 사유 "Other · Customer asked". History 4행이 되고 맨 위가 [현재 시각, "Admin", "Notice resent", "Other · Customer asked"]. notice.t는 "Alert 1" 그대로. 토스트 "Notice resent" | AC32~AC36 |
| EX21 | 가정: POS-0084, `notice.t` "Alert 3" | alv 1(LTV 50.49 ≥ 45, < 52), k 3이므로 [Resend notice] 없음 | AC10 |
| EX22 | 가정: POS-0084, `qty` 0 | 배지 "Active", "Liquidatable"(bad). 배너(bad) "Liquidatable · LTV — · Last notice Alert 1 · 11-15 09:12 · sent · Liquidation price — · To return to Max Borrow LTV 40%: repay 4,604.30 USDC or add 1,263 ACRED"(4,604.30 ÷ 0.4 ÷ 9.12 = 1,262.14 → 올림). Collateral "0 ACRED · 0.00 USD", LTV "—"와 "Liquidatable" 배지(bad), 게이지 없음. [Resend notice] 보임(alv 2 ≥ 1) | AC10, AC45, AC55 |
| EX23 | 가정: ACRED 가격 0, POS-0084 | Oracle price "0.000 USD", Collateral "1,000 ACRED · 0.00 USD", LTV "—", Grade "Liquidatable", 게이지 없음, 배너(bad) "Liquidatable · LTV — · Last notice Alert 1 · 11-15 09:12 · sent · Liquidation price —"(복귀 문구 없음), [Resend notice] 보임 | AC45 |
| EX24 | POS-0084 Overview 게이지 | 구간 색 ok 0~57.14%, neu 57.14~64.29%, warn 64.29~78.57%(74.29%에 Alert 2 경계선), bad 78.57~100%. 경계선 4개(57.14%, 64.29%, 74.29%, 78.57%). 72.12% 위치에 세로 막대 하나, 수치 글자 없음. 눈금 글자 6개는 6등분한 칸에 하나씩, "0%" 왼쪽 · "70%" 오른쪽 · 나머지 가운데 정렬 | AC46, AC47 |
| EX25 | 가정: MKT-1209 `lltv` 75, POS-0084 게이지 | LLTV 경계 위치 100%(75 > 70), 눈금 글자 "LLTV 75%" | AC24, AC25, AC46 |
| EX26 | 가정: POS-0084, `qty` 35, `debt` 143.64(평가액 319.2, LTV 정확히 45%) | Grade "Caution", [Resend notice] 보임(alv 1 ≥ 1). 배너(warn) "Caution · LTV 45.0% · Last notice Alert 1 · 11-15 09:12 · sent · Liquidation price 7.462 USD (-18.2%) · To return to Max Borrow LTV 40%: repay 15.96 USDC or add 5 ACRED"(143.64 ÷ 0.4 ÷ 9.12 − 35 = 4.375 → 5) | AC10, AC16, AC17, AC48 |
| EX27 | 가정: POS-0084, `qty` 25, `debt` 91.2(평가액 228, LTV 정확히 40% = Max) | Grade "Safe"(ok 배지), 배너(neu) "Safe · LTV 40.0% · Last notice Alert 1 · 11-15 09:12 · sent · Liquidation price 6.633 USD (-27.3%)", 복귀 문구 없음(상환액 0), [Resend notice] 없음(alv 0) | AC10, AC17, AC48 |
| EX28 | 가정: POS-0084, `debt` 5014.9 | 배너(warn) "Caution · LTV 55.0% · Last notice Alert 1 · 11-15 09:12 · sent · Liquidation price 9.118 USD (0.0%) · To return to Max Borrow LTV 40%: repay 1,366.90 USDC or add 375 ACRED"(Grade Caution: 501,490 < 9,120 × 55 = 501,600. 청산가 대비 −0.02%는 "0.0%"). [Resend notice] 보임 | AC16, AC17, AC48, AC49 |
| EX29 | 가정: POS-0084, `debt` 4100.352(LTV 정확히 44.96%) | 배너(neu) "Normal · LTV 45.0% · Last notice Alert 1 · 11-15 09:12 · sent · Liquidation price 7.455 USD (-18.3%) · To return to Max Borrow LTV 40%: repay 452.35 USDC or add 124 ACRED"(4100.352 ÷ 0.4 ÷ 9.12 − 1000 = 124 정확히, 올려도 124). "45.0%"로 보이지만 Alert 1 미만이라 [Resend notice] 없음 | AC10, AC17, AC48 |
| EX30 | POS-0084에서 [Resend notice], Reason code "Other", Memo "  Customer asked  " / Memo "   " | 사유 "Other · Customer asked" / "Other" | AC32 |
| EX31 | POS-0066의 모달을 연 뒤 데이터에서 POS-0066 `debt`를 0으로 바꾸고 Apply now | `notice`, `posEvents["POS-0066"]`, 감사 기록 그대로. 모달 닫힘, 토스트 "Changed by another action. Try again." | AC43 |
| EX32 | POS-0084 화면 주소의 탭 값 "history"(소문자) | Overview 탭이 열리고 주소의 탭 값이 Overview로 바뀐다. `history.length`는 그대로 | AC50 |
| EX33 | 역할 ops, 주소의 포지션 ID "POS-9999" | 안내 "Position POS-9999 not found"와 버튼 "← Positions". 누르면 Borrow 화면 | AC56 |
| EX34 | 가정: POS-0084, `debt` 4099.44(LTV 정확히 44.95%) | 배너(neu) "Normal · LTV 45.0% · Last notice Alert 1 · 11-15 09:12 · sent · Liquidation price 7.454 USD (-18.3%) · To return to Max Borrow LTV 40%: repay 451.44 USDC or add 124 ACRED"(44.95는 소수 1자리에서 절반이라 0에서 먼 쪽 "45.0". 청산가 4099.44 ÷ 550 = 7.453527…, 대비 −18.27…%. 4099.44 ÷ 0.4 ÷ 9.12 − 1000 = 123.75 → 124). Overview LTV "45.0%"와 "Normal" 배지(neu). Grade Normal(409,944 < 9,120 × 45 = 410,400)이라 [Resend notice] 없음 | AC10, AC48, AC49 |
| EX35 | 가정: POS-0061, today 2026-11-20T08:00Z(만기일 당일) | 머리 줄의 만기 "(D-0)", Grade "Liquidatable"(만기 경과), 배너(bad) | AC2, AC5 |
| EX36 | 가정: `posEvents`에 "POS-0066" 키 없음. POS-0066에서 [Resend notice], Reason code "Other", Memo 비움, Apply now | 거절하지 않는다. `posEvents["POS-0066"]`이 [현재 시각, "Admin", "Notice resent", "Other"] 한 건인 목록이 되고 History 1행, 감사 기록 1건, 토스트 "Notice resent" | AC57 |
| EX37 | POS-0066 화면을 그린 뒤 데이터에서 POS-0066 `debt`를 0으로 바꾸고 `#pos-resend`에 포커스를 두고 Enter / POS-0066을 `positions`에서 지우고 같은 조작 | 모달이 열리지 않고 토스트 없음. 다시 그린 화면에 [Resend notice]가 없고 포커스가 `pos-back`에 있다 / "Position POS-0066 not found" 화면이 되고 포커스를 옮기지 않는다 | AC58, AC59 |
| EX38 | 가정: POS-0084, `status` "Liquidated" | 배지 "Liquidated"(neu)만, 배너 없음, [Resend notice] 없음. Overview LTV "50.5%"(기본 색조, Grade 배지 없음), 게이지를 그리고 현재 LTV 표시 위치 72.12% | AC61 |
| EX39 | 가정: POS-0084, `notice.t` "Alert 1 (email)" | 배너 "Caution · LTV 50.5% · Last notice Alert 1 (email) · 11-15 09:12 · sent · …". k가 NaN이라 [Resend notice] 없음 | AC10 |
| EX40 | 가정: ACRED `max` 1e-7, POS-0084 | Max Borrow LTV "1e-7%", 게이지 눈금 글자 "Max 1e-7%", 배너 복귀 문구 앞부분 "To return to Max Borrow LTV 1e-7%: repay 4,604.30 USDC or add …" | AC17, AC20, AC25, AC62 |

## 5. 인터페이스·데이터 변경

- API, DB 스키마, 이벤트: 없음. 새 데이터 필드: 없음. 공통 문서 7장 `positions`, `posEvents`, `markets`, `collat`, `price`, `oracleDelay`, `oraclePaused`, `equityOpen`, `audit` 필드를 그대로 쓴다.
- 재발송(Apply now)이 바꾸는 데이터
  - `positions[i].notice.at`: 현재 시각 문자열(`MM-DD HH:mm`)
  - `positions[i].notice.ok`: true
  - `posEvents[id]` 맨 앞에 `[at, "Admin", "Notice resent", reason]` 추가. `posEvents`에 `id` 키가 없으면 이 한 건만 든 새 목록을 만든다(AC57)
  - `audit` 맨 앞에 `{at, who, role, action: "Resend notice", target: id, reason}` 추가(FND-001 감사 기록 함수)
  - 실행 시점 재판정(AC43)에서 어긋나면 위 넷 중 아무것도 바꾸지 않는다
  - 바뀐 값은 메모리에만 있고 새로 고침하면 예시 데이터 초기값으로 돌아간다(AC51)
- 별도 발송 요청 목록이나 발송 시스템 호출은 없다. 적용 즉시 발송 성공으로 반영한다(Q4, D26).
- "마지막 Grade" 필드는 두지 않는다. 오라클 상태와 무관하게 현재 저장 가격으로 계산한다(AC41).
- 화면 주소의 탭 값: Overview, History. 그 밖의 값과 탭 변경은 replace로 고쳐 쓴다(AC50). 주소 형식은 FND-001이 정한다.
- 고정 id: `pos-back`, `pos-resend`, `pos-tab-overview`, `pos-tab-history`(AC40). 사유 입력 모달의 `rcode`, `rmemo`는 FND-001 부품의 id다.
- 선행 스펙이 제공하는 것: 화면 주소(포지션 ID와 선택 탭을 담는 방식 포함), 배지·표·탭·모달·토스트 부품, 사유 입력 모달, 감사 기록 함수, 현재 시각 함수, 없는 ID의 "not found" 안내(FND-001), 게이지 · 배너 공통 부품과 색 토큰(FND-001에 더한다, Q10 ⑤ D27), 목록에서 이 화면으로 들어오는 연결(BRW-001).

### 5.1 입력 계약

- 보장하는 곳: 앞단. 형식 검증은 `web/data/` 모듈 경계(나중에 백엔드 응답 스키마 검증)가 하고, 이 화면은 형식이 맞는 입력만 받는다. 형식 이탈 입력의 처리는 이 스펙의 범위 밖이다 [답변 Q1](D2)
- 앞단이 보장하는 형식(이 화면은 처리하지 않는다)
  - 포지션의 `mkt`에 해당하는 마켓이 있고, 마켓의 `col`에 해당하는 `collat` 항목과 `price` 값이 있다
  - 이 화면이 읽는 필드가 빠지지 않는다
  - 담보의 단계값 순서는 `max` ≤ `a1` ≤ `a2` ≤ 마켓 `lltv`다 [답변 Q10] ④
  - `qty`, 가격(`price`), `debt`, `rate`는 0 이상, 소수 6자리 이하의 유한한 수다. 마켓 `lltv`는 % 값으로 0보다 크고 100 이하인 유한한 수다. 단계값 `max`, `a1`, `a2`는 0보다 큰 유한한 수다. 범위 밖 값은 이 화면이 처리하지 않는다. 계약 안의 값은 자르지 않고 정확히 계산한다(AC48) [답변 Q19](BRW-002 Q24 · BRW-003 Q12와 같음)
- 이 화면이 처리하는 값
  - 화면 주소의 포지션 ID가 `positions`에 없음(→ AC56, FND-001 "not found") [답변 Q1] ①
  - `posEvents`에 해당 포지션 키가 없음(→ AC28 "No events")
  - `notice`가 null(→ AC7, AC15 `—`)
  - `rate`가 없거나 0(→ AC21 `—`)
  - `debt`가 0(Repaid 등, → AC13, AC21)
  - Active이고 `debt` > 0인데 담보 평가액이 0(`qty` 0 또는 가격 0)(→ AC45) [답변 Q1] ②, [답변 Q11]
  - 경계값이 70을 넘음(→ AC24, 100% 위치) [답변 Q10] ④

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 |
|---|---|
| 포지션 ID가 없는 주소로 들어옴 | 상세 자리에 "Position {ID} not found"와 "← Positions" 버튼(FND-001 R24). `lp` 역할은 FND-001 R4를 먼저 적용한다(AC56, EX33) |
| 마켓·담보·가격 참조가 없음 | 입력 계약 밖(5.1). 이 화면은 따로 처리하지 않는다 |
| 담보 가격 0 또는 `qty` 0(담보 평가액 0)인 Active, `debt` > 0 포지션 | LTV를 무한대로 보아 Grade Liquidatable, alv 2. LTV · 청산가 "—", 게이지 없음. 가격 0이면 복귀 문구 없음(AC45, EX22, EX23). 배너는 `LTV —`, `Liquidation price —`(단위 · 괄호 % 없음)로 보인다 [답변 Q17] |
| 포지션이 Repaid 또는 Liquidated | Grade 배지, 배너, [Resend notice] 없음. Overview는 저장값을 보인다. `debt` 0이면(또는 담보 평가액 0) LTV는 `—`, 게이지 없음(AC2, AC8, AC13, AC21, AC24) |
| Repaid 또는 Liquidated인데 `debt` > 0, 담보 평가액 > 0 | 상태와 무관하게 LTV를 계산해 보이고 게이지를 그린다. Grade 배지 · 배너 · [Resend notice]는 없다(AC61, EX38) [답변 Q24] |
| 만기가 지난 Active 포지션 | LTV와 무관하게 Grade Liquidatable, 머리 줄 `D+n`(AC2, AC5, 공통 문서 8장) |
| 만기일 당일(`today` ≥ 만기일 00:00 UTC)인 Active 포지션 | 만기 경과로 보아 Grade Liquidatable, 머리 줄 `D-0`. D-day는 UTC 날짜 차라 같은 날이면 시각과 관계없이 같다(4장 서두, AC5, EX35) [답변 Q22] |
| LTV가 70%를 넘음 | 게이지 현재 LTV 표시를 오른쪽 끝(100%)에 둔다(AC24) |
| 사건 이력이 없음 | History에 "No events"(AC28) |
| 마지막 알림 발송 실패(`ok` 거짓) | 배너에 `failed`로 보이고, 표시 조건을 만족하면 [Resend notice]를 보인다(AC12, AC15) |
| 데이터·메모에 HTML 특수 문자 | 글자 그대로 보인다(AC29) |
| 사유 입력 모달 취소(Cancel, ✕, Esc) | 아무 데이터도 바꾸지 않는다(AC37, AC54) |
| Apply now 중복 클릭 | 적용 한 번당 기록 한 건(AC38) |
| 권한 없음: `lp` 역할 | Admin Portal에 들어올 수 없다(FND-001 역할 규칙, 공통 문서 4장) |
| 권한: `appr`, `co` 역할의 [Resend notice] | ops와 같이 버튼을 보고 실행한다. 숨기기 · 거절 처리는 없다(AC42) |
| 재발송 외부 호출 실패 | 발송 연동이 없으며 적용 즉시 성공(`notice.ok` 참)으로 반영한다. 실패 모의는 1단계 범위 밖(AC43) |
| 모달이 열린 사이 포지션이 없어지거나 표시 조건이 더는 맞지 않음 | 아무것도 바꾸지 않고 모달을 닫은 뒤 토스트 "Changed by another action. Try again."(AC43, EX31) |
| 두 운영자가 같은 포지션을 차례로 재발송 | 각 실행 시점에 조건이 맞으면 각각 1건씩 기록한다(AC44) |
| `notice`, `posEvents`, 감사 기록 중 일부만 바뀔 수 있음 | 반영 전에 대상을 모두 확인하고, 포지션 자체가 `positions`에 없거나 표시 조건(AC7~AC11)이 맞지 않으면 아무것도 바꾸지 않는다(AC43). `posEvents`에 그 포지션 키가 없는 것은 거절 사유가 아니다(AC57) [답변 Q20], [답변 Q26] |
| `posEvents`에 그 포지션 키가 없는데 재발송 | 새 목록을 만들어 한 건을 기록하고 나머지도 그대로 반영한다(AC57, EX36) [답변 Q20] |
| 그린 뒤 조건이 깨진 [Resend notice]를 누름 | 모달을 열지 않고 토스트 없이 다시 그린다. 포커스는 `pos-resend` → `pos-back` → not found면 옮기지 않음(AC58, AC59, EX37) [답변 Q21] |
| Apply now 재판정 거절 뒤 | 모달을 닫고 토스트를 보인 뒤 다시 그리고, 포커스는 AC59를 따른다 [답변 Q21] |
| 오라클 Delayed, Paused, 장외인 담보의 Grade·LTV | 현재 저장 가격으로 계산하고 오라클 상태 배지를 함께 보인다(AC23, AC41) |
| Alert 단계 변경이 승인됐으나 고객 고지 기간 중 | `collat`의 현재 값만 쓴다. 고지 기간 처리는 두지 않는다(D3) |
| `notice.t`가 `Alert 3`처럼 담보에 없는 단계 | [Resend notice] 없음(AC10, EX21) |
| `notice.t`가 "Alert 1 (email)"처럼 숫자 뒤에 글자가 붙음 | 단계를 숫자로 읽을 수 없어 [Resend notice] 없음(AC10, EX39) [답변 Q25] |
| 단계값 · `lltv`가 아주 작거나 소수 자릿수가 많음(예: 1e-7) | 원값을 JS 기본 변환 그대로 보인다(예: "1e-7%")(AC62, EX40) [답변 Q27] |
| LTV가 단계값과 수학적으로 같음(부동소수 오차) | 정확한 값으로 비교한다. `a1`, `a2`, `lltv`는 같으면 이상 쪽, `max`와 같으면 Safe(AC48, EX26, EX27) |
| 상환액이 표시상 "0.00" | 복귀 문구를 그리지 않는다(AC17, EX27) |
| 청산가 대비 %가 "-0.0%"로 반올림됨 | "0.0%"로 보인다(AC16, AC49, EX28) |
| 표시값은 단계값 이상인데 실제 값은 미만(예: 44.96% → "45.0%") | 판정은 실제 값으로 한다(AC48, EX29) |
| 담보 평가액이 소수 6자리를 넘음 | 자르거나 반올림하지 않은 정확한 값으로 비교한다(AC48) [답변 Q18] |
| 표시 자릿수 바로 아래가 정확히 절반(예: LTV 44.95%) | 정확한 값에서 0에서 먼 쪽으로 올려 "45.0%"로 보인다. 부동소수 오차로 내려가지 않는다(AC49, EX34) [답변 Q18] |
| `qty`, 가격, `debt`, `rate`가 음수 · 유한하지 않음 · 소수 6자리 초과, `lltv`가 0 이하 · 100 초과, 단계값이 0 이하 | 입력 계약 밖(5.1). 이 화면은 따로 처리하지 않는다 [답변 Q19] |
| History Detail에 공백 없는 긴 문자열 | 칸 안에서 끊어 줄을 바꾸고, 카드 · 본문에 가로 스크롤이 생기지 않는다. 400px에서는 `.table-wrap` 안 가로 스크롤만 허용한다(AC60) [답변 Q23], [답변 Q32] |
| 화면 주소의 탭 값이 Overview·History가 아님(대소문자 다름 포함) | Overview를 열고 주소를 replace로 고친다(AC50, EX32) |
| 새로 고침 | 재발송 기록은 사라지고 예시 데이터 초기값으로 돌아간다. 열린 모달은 닫힌다(AC51) |
| ← Positions 뒤 목록 상태 | 필터 · 선택은 처음 값, All 탭(AC52) |
| 게이지 경계값이 70%를 넘음 | 100% 위치에 둔다(AC24, EX25) |
| 게이지 경계값의 순서가 뒤집힘 | 입력 계약 밖(5.1) |
| Memo가 공백뿐이거나 앞뒤 공백이 있음 | FND-001 공통 모달이 앞뒤 공백을 `trim()`으로 지우고, 비면 Reason code만 쓴다(AC32, EX30) |
| Memo에 줄바꿈이 있음, 매우 긺 | 이 스펙은 따로 처리하지 않는다(정리 함수 · 줄바꿈 변환 · 자르기 · `maxlength` 없음). Memo는 공통 모달의 한 줄 입력 칸이다. 500자 상한과 줄바꿈 처리는 FND-001 공통 부품 변경 후보이며 이 스펙에서 확인하지 않는다(AC31, AC32) [답변 Q15] |
| 모달을 닫은 뒤 [Resend notice]가 사라짐 | 포커스를 ← Positions(`pos-back`)로 옮긴다(AC54) |
| 사건 글자의 `multicall` 변형(여러 번, 대문자, 구분자 없음) | AC27 |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 입력 계약: 이 화면이 받는 데이터(`web/data/`에서 오는 포지션·마켓·담보·가격, 화면 주소의 포지션 ID)의 형식을 누가 보장하는가? (가) 앞단(데이터 모듈, 이후 백엔드 응답 검증)이 보장하고 이 화면은 형식이 맞는 입력만 받는다, (나) 이 화면이 처리한다. (나)라면 ① 없는 포지션 ID로 들어왔을 때 보일 화면(예: "Position not found"와 ← Positions 버튼), ② 마켓·담보·가격 참조가 없거나 가격이 0일 때 LTV·Grade·청산가·게이지 표시(예: 값 `—`, 배너·게이지 숨김)를 정해 달라. 프로토타입은 두 경우 모두 정의가 없다 — D2에서 정한 부분((가) 및 (나) 선택 부분(① 없는 ID, ② 가격 0은 다른 묶음)): (가) 앞단이 보장한다. 형식 검증 위치는 web/data/ 모듈 경계(나중에 백엔드 응답 스키마 검증)로 하고, 화면은 형식이 맞는 입력만 받는다. 화면 스펙에서 형식 이탈 처리는 범위 밖이다. — D29에서 정한 부분(② 가격 0일 때 표시): (나) LTV를 무한대로 보고 Liquidatable로 본다. LTV·청산가 칸은 "—"로 보인다. — D31에서 정한 부분(①): (나) 상세 자리에 "... not found" 안내와 목록으로 돌아가는 버튼을 보인다. lp 역할 규칙(R4)을 먼저 적용한다. | 문서대로: D2(가)로 앞단이 형식을 보장한다. ① 없는 포지션 ID는 D31대로 상세 자리에 "Position not found"와 ← Positions 버튼을 보이고, ② 가격 0은 D29대로 Liquidatable로 보며 LTV·청산가는 "—", 게이지는 그리지 않고(AC24) 배너의 복귀 문구도 그리지 않는다. (테스트 판단: Claude) (반영: AC16, AC17, AC24, AC45, AC56, 5장, 5.1, 6장, EX23, EX33, 0장. 배너 글자 형식은 Q17로 올림) |
| Q2 | 담보 오라클이 Delayed 또는 Paused일 때 이 화면의 LTV, Grade, 배너, [Resend notice] 판정은 어느 가격·Grade로 하는가? 개발 요구사항(P0 §3.2)은 "오라클 지연 시 마지막 Grade 유지"인데, 프로토타입은 현재 저장된 가격으로 계산한다. "마지막 Grade"를 쓴다면 그 값의 출처(새 데이터 필드 필요 여부)도 정해 달라 | (가) 현재 저장 가격으로 계산하고 오라클 지연 배지를 함께 보인다. Paused·장외도 같은 규칙이고, Maturity·Liquidation 뷰에도 All 뷰와 같은 배지를 붙인다. (공통 결정 D25, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC41, 5장, 6장, 0장. 배지 글자는 기존 AC23 그대로) |
| Q3 | [Resend notice] 버튼을 `ops` 외에 `appr`(Approver), `co`(Compliance Officer) 역할에도 보이고 실행하게 하는가? 기획서 본문은 역할을 정하지 않았고 프로토타입은 역할을 검사하지 않는다. 막는다면 버튼을 숨기는지, 보이되 누르면 거절하는지, 역할 검사를 표시 조건(AC7~AC11)보다 먼저 하는지도 정해 달라 — D8에서 정한 부분(권한 부분): (가) 모든 Admin 역할(ops, appr, co)에 허용한다(프로토타입). — D10에서 정한 부분(역할 검사와 표시 조건의 순서): 한 순서로 판정하고 첫 사유만 보인다: 권한 → 대상 상태 → 잠금 → 동시 변경 → 입력 검사. | D8대로 ops·appr·co 모두 버튼을 보고 실행하며, 막는 역할이 없으므로 숨기기·거절 처리는 두지 않는다. 판정은 D10 순서(권한 → 표시 조건 AC7~AC11 → 실행 시점 재검사)로 하고, 표시 조건이 맞지 않으면 버튼을 그리지 않는다(BRW-002 Q6과 같은 규칙). (테스트 판단: Claude) (반영: AC42, 6장) |
| Q4 | 재발송의 실제 동작: 이 레포에는 발송 연동이 없으므로 Apply now는 AC33~AC35의 기록만 하고 발송은 성공(`ok` 참)으로 처리하면 되는가? 실제 발송이 실패하는 경우(또는 모달을 연 사이 포지션이 상환되는 등 표시 조건이 더는 맞지 않는 경우) 화면에 보일 결과(`notice.ok`, History 행, 오류 문구)를 정해야 하는가, 아니면 이번 범위 밖인가? 정해야 한다면 Apply now 시점에 표시 조건을 다시 판정해 거절하는지, 두 운영자가 동시에 재발송할 때, `notice`·History·감사 기록 중 일부만 바뀐 경우 되돌리는지도 정해 달라 — D12에서 정한 부분(Apply now 시점 재판정과 동시 재발송 부분): (a) 실행 순간 상태·잠금·대상 존재를 다시 확인하고 어긋나면 바꾸지 않고 모달을 닫은 뒤 토스트 "Changed by another action. Try again."을 보인다. 기록하는 값은 실행 시점 값이다. 테스트는 데이터를 직접 바꿔 재현한다. — D26에서 정한 부분(발송 성공 처리와 실패 표시 부분): 누르면 즉시 성공(Confirmed, Sent)으로 반영한다(프로토타입). 실패 모의는 1단계 범위 밖이다. — D48에서 정한 부분(일부만 바뀐 경우 되돌림 부분): (가) 반영 전에 대상을 모두 확인하고, 하나라도 없으면 아무것도 바꾸지 않는다. | 문서대로: D26대로 Apply now는 즉시 성공(notice.ok 참, at 현재 시각)으로 처리하고 실패 표시는 두지 않으며, D12대로 실행 시점에 표시 조건(AC7~AC11)을 다시 판정해 어긋나면 바꾸지 않고 토스트를 보이고, D48대로 일부만 바뀌는 경우는 없게 한다. 두 운영자가 차례로 실행해도 각 시점에 조건이 맞으면 각각 1건씩 기록한다(BRW-002 Q7과 같은 규칙). (테스트 판단: Claude) (반영: AC43, AC44, 2장, 5장, 6장, EX31, 0장) |
| Q5 | 정책 "Alert 단계 변경은 고객 고지 후 기존 포지션에도 적용 — [결정 대기] 고지 기간": Lending Settings의 Alert 단계 변경이 승인됐지만 고지 기간 중일 때, 이 화면의 Alert 1·2 표시, 게이지, Grade, [Resend notice] 판정은 이전 값과 새 값 중 무엇을 쓰는가? 이번 범위에서는 `collat`의 현재 값만 쓰는 것으로 해도 되는가? — D3에서 정한 부분(고객 고지 기간): (가) 결정 전까지 현재 예시 데이터·프로토타입 값과 문구로 1단계를 개발한다. | 그렇다. 이번 범위에서는 collat의 현재 값만 쓰고 고지 기간 처리는 두지 않는다(D3). (테스트 판단: Claude) (반영: 2장, 6장, 0장) |
| Q6 | Grade 변경·위험 알림 사건의 자동 기록과 자동 발송, 정책 §3.2 "Grade 알림은 한 단계 아래로 내려갔다 다시 오를 때만 재발송"을 이 스펙이 맡는가? 공통 문서 3장 31개 스펙 중 공통 `recalcGrades`를 부르는 곳은 APR-002(설정 변경 승인 반영 직후)뿐이고, 오라클 가격 변동으로 Grade가 바뀔 때의 자동 기록·발송을 맡는 스펙은 1단계 표에 없다. (가) 이 스펙이 맡는다: 언제(가격 변경 시점 등) `recalcGrades`에 해당하는 판정을 하는지, History 행·`notice` 갱신·토스트를 AC로 더한다. (나) 범위 밖(백엔드 등)으로 둔다: 이 화면은 기록된 사건을 보여 주기만 하고, 맡을 곳을 적어 둔다 | (나) 범위 밖(백엔드 몫)으로 둔다. Grade 변경·위험 알림의 자동 기록·발송과 §3.2 재발송 규칙은 1단계 화면 범위가 아니며, 이 화면은 posEvents에 이미 있는 기록만 보인다. (테스트 판단: Claude) (반영: 2장, 0장) |
| Q7 | 개발 요구사항 P0 "Borrower Fee — 포지션 History에 차입액 · 수수료 · 실수령액 표시(BRW-02)"를 이 화면이 어떻게 맡는가? 1단계 화면 History의 POS-0084 개설 행과 예시 데이터 POS-0084·0091·0061·0066·0110·0070의 개설 사건 상세에는 수수료가 없고, POS-0077·POS-0102에만 있다. (가) 사건 상세 문자열을 그대로 보이면 되고 값은 데이터 쪽 책임이다, (나) 이 화면이 차입액·수수료·실수령액을 따로 칸이나 형식으로 보인다(새 데이터 필드 필요 여부와, 값이 없을 때의 표시를 함께 정해 달라) | (가) 사건 상세 문자열을 그대로 보이고, 차입액·수수료·실수령액 값은 데이터 쪽 책임으로 둔다. 새 칸이나 필드는 더하지 않는다. (테스트 판단: Claude) (반영: AC26, 2장, 0장) |
| Q8 | 개발 요구사항 P0 "온체인 금리 표시 — 가격 눈금 기준 실제 체결 금리를 … 포지션에 표시, 입력 금리는 보조": Position 카드의 Rate(`rate`, 공통 문서 7장 "고정 금리(%)")가 실제 체결 금리인가? 입력 금리를 보조로 함께 보여야 하는가(그렇다면 필드와 표시 형식)? | rate 필드를 실제 체결 금리로 보고 Rate 칸에 그대로 보인다. 입력 금리 보조 표시는 1단계에 두지 않는다. (테스트 판단: Claude) (반영: AC20, 2장, 0장) |
| Q9 | 게이지 구간 경계에 Alert 2를 넣는가? 본문(화면 설명 C "담보별 LTV 단계 위에 현재 LTV")과 1단계 화면 눈금 글자에는 Alert 2가 있지만 프로토타입 게이지 경계는 Max, Alert 1, LLTV뿐이다. 기획 문서 규칙(본문 우선)에 따라 AC24에 Alert 2 경계를 넣었다. 맞는가? | 범위(그 요소가 1단계에 있는지)는 공통 문서 2장(1단계 화면에 없는 요소는 2단계)을 따른다. 1단계에 있는 요소의 동작·값이 본문과 프로토타입에서 다르면 본문을 따른다. (공통 결정 D1, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC24, 0장) |
| Q10 | 게이지와 배너의 표현: `web/styles.css`에 게이지·배너 스타일이 없고 FND-001 제공 부품 목록에도 없다. ① 구간별 색 토큰과 Grade(Safe·Normal·Caution·Liquidatable)의 대응, ② 현재 LTV 표시의 모양과 수치 글자 표시 여부, ③ 눈금 글자 위치(실제 비율 위치 / 고르게 나눔), ④ 경계값(`max`·`a1`·`a2`·`lltv`)이 70%를 넘을 때(100%로 자름 / 축을 늘림)와 순서가 뒤집혔을 때, ⑤ 배너·게이지 부품을 FND-001이 제공하는지 이 스펙이 만드는지 정해 달라 — D27에서 정한 부분(⑤ 부품 제공 주체): (가) FND-001 공통 부품·토큰으로 추가한다. 기존 토큰에 대응시킬 수 있으면 대응시키고, 없으면 새 토큰을 라이트·다크 둘 다 더한다. | ① 구간 색은 GT를 따라 0~Max ok, Max~Alert 1 neu, Alert 1~LLTV warn, LLTV~70% bad로 하고 Alert 2는 warn 구간 안의 경계선으로만 둔다. ② 현재 LTV는 세로 막대 표시만 두고 수치 글자는 넣지 않는다(LTV 값은 카드에 있다). ③ 눈금 글자는 프로토타입대로 고르게 나눠 둔다. ④ 70%를 넘는 경계값은 100% 위치로 자르고, 순서가 뒤집힌 경우는 D2(앞단 보장)로 처리하지 않는다. (테스트 판단: Claude) (반영: AC24, AC46, AC47, 5장, 5.1, 6장, EX24, EX25, 0장) |
| Q11 | Active, `debt` > 0인데 담보 평가액이 0(`qty` 0, 예: 청산으로 담보가 모두 넘어가고 부족액이 남음)일 때: 공통 `ltv`는 null인데 `gradeOf`는 Safe를 돌려, 배너가 "Safe · LTV 0.0%", 청산가 "∞ USD (∞%)", "repay {debt 전액} … or add …"로 그려진다. (가) Grade를 Liquidatable로 본다, (나) Grade 없음으로 보고 배지·배너를 숨긴다, (다) Safe를 두되 배너의 LTV·청산가·복귀 문구를 `—`로 보인다. 가격 0(Q1)과 같은 규칙으로 묶을지도 정해 달라 | (나) LTV를 무한대로 보고 Liquidatable로 본다. LTV·청산가 칸은 "—"로 보인다. (공통 결정 D29, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC10, AC16, AC24, AC45, 5.1, 6장, EX22. 답의 기호 "(나)"는 이 질문의 (나) "Grade 없음"과 뜻이 달라 답의 내용(질문의 (가))대로 반영. 배너 글자 형식은 Q17로 올림) |
| Q12 | 계산 방식과 경계: 프로토타입은 부동소수로 계산하는데 공통 기준 B22는 "금액과 수량은 부동소수로 계산하지 않는다"이다. 예: ACRED 9.12, `qty` 35, `debt` 143.64는 LTV가 수학적으로 45%인데 44.99999999999999로 Normal이 되고 Alert 1 버튼이 숨는다. `qty` 25, `debt` 91.2는 정확히 Max인데 "repay 0.00 USDC or add 1 ACRED"가 붙는다. ① 판정과 금액을 (가) 부동소수 그대로, (나) 비교 전 정한 자릿수로 반올림, (다) 센트·bp 같은 정수 단위 중 어느 것으로 계산하는가, ② 상환액이 표시상 0.00이면 복귀 문구를 숨기는가, ③ 청산가 대비 %가 "-0.0%"일 때 "0.0%"로 보이는가, ④ LTV 44.96%가 "45.0%"로 보이는데 Alert 1 미만으로 판정되는 것처럼 표시값과 판정이 어긋나는 것을 허용하는가 — D4에서 정한 부분(① ④): B22를 API가 없는 화면 계산에도 적용한다. (다) 금액은 USDC 최소 단위(소수 6자리) 정수로 계산하고, 비율 경계는 곱셈으로 바꿔 정수끼리 비교한다(예: debt×100 ≥ value×LLTV). 반올림은 표시할 때 한 번만 한다. — D14에서 정한 부분(②의 0.00 판정과 ③): fmt(toLocaleString) 반올림을 그대로 쓴다. 음수 0은 0으로 보인다("0.0%", "0.00"). | ② 상환액이 fmt 표시로 "0.00"이면 복귀 문구를 그리지 않는다. (테스트 판단: Claude) (반영: AC10, AC16, AC17, AC48, AC49, 6장, EX26~EX29. 평가액 정밀도와 정확한 값의 표시 반올림은 Q18로 올림) (Q18 답변으로 일부 철회) |
| Q13 | 상태 유지: ① 화면 주소의 탭 값이 Overview·History가 아닐 때 보일 탭(프로토타입은 본문이 비어 보인다), ② 탭을 바꿀 때 주소와 브라우저 기록에 남기는가(FND-001 화면 주소 방식이 정한다면 그대로 따른다고 적는다), ③ 재발송으로 바뀐 `notice`, `posEvents`, `audit`가 새로 고침 뒤에도 남는가(예시 데이터는 메모리에 있다), ④ ← Positions로 돌아갈 때 목록의 뷰·필터를 들어오기 전 상태로 되살리는가 — D7에서 정한 부분(③): (가) 메모리에만 둔다(새로 고침하면 예시 데이터 초기값). 열린 모달은 새로 고침·화면 주소 변경 때 닫는다. — D15에서 정한 부분(④): (나) 메뉴를 누르면 필터·선택을 초기화하고, 주소에 담긴 탭만 복원한다. — D17에서 정한 부분(① ②): (가) 없는 탭이면 첫 탭을 열고 주소를 고친다(이력에 남기지 않음). 대소문자는 구분한다. 탭을 바꾸면 주소에 반영하되 브라우저 이력은 바꿔 쓴다(replace). | 문서대로: ① ②는 D17(없는 탭은 Overview를 열고 주소를 replace로 고침, 탭 변경은 replace), ③은 D7(메모리에만 두어 새로 고침하면 초기값), ④는 D15(필터·선택 초기화, 주소에 담긴 탭만 복원)를 따른다. (테스트 판단: Claude) (반영: AC18, AC50, AC51, AC52, 5장, 6장, EX32) |
| Q14 | 키보드와 포커스: Overview·History 탭이 `role="tab"`과 화살표 키 조작을 쓰는가, Tab 키 이동만 하는가? 탭을 바꾼 뒤(같은 탭을 다시 누른 경우 포함)와 사유 모달을 적용·취소한 뒤 포커스는 어디로 가는가(누른 컨트롤 / 본문 처음 / [Resend notice]가 사라졌을 때의 대체 위치)? FND-001 탭·모달 부품이 정한다면 그대로 따른다고 적는다 — D5에서 정한 부분(사유 모달 적용 및 취소 뒤 포커스): FND-001 공통 모달 부품을 따른다. Esc로 닫고(Cancel과 같은 결과) 바깥 클릭으로는 닫지 않는다. 열 때 첫 입력 칸(없으면 첫 버튼)에 포커스, Tab 포커스는 모달 안에 가두고, 닫으면 연 버튼으로 포커스를 돌린다. 입력 칸 Enter는 아무 동작 없음, IME 조합 중 Enter는 무시한다. | FND-001 탭 부품을 따르며 Overview·History 탭은 button 요소로 Tab 키 이동과 Enter·Space 선택만 하고 화살표 키 조작은 두지 않는다. 탭을 바꾼 뒤(같은 탭 포함) 포커스는 누른 탭에 두고, 모달을 닫은 뒤 [Resend notice]가 사라졌으면 포커스를 ← Positions 버튼(pos-back)으로 옮긴다. (테스트 판단: Claude) (반영: AC53, AC54, 6장) |
| Q15 | Memo 정리: 프로토타입은 Memo가 공백뿐이어도 그대로 붙여 "Other ·    "을 만든다(AC32). 앞뒤 공백을 지우고 비면 Reason code만 쓰는가? 줄바꿈이 있는 Memo를 History Detail 칸에 한 줄로 보이는가 줄을 나누는가? 길이 상한(없음 / N자에서 거절 / 자르기)을 두는가? FND-001 사유 모달이 정한다면 그대로 따른다고 적는다 — D9에서 정한 부분(줄바꿈 및 길이 부분): 상한 500자(JS length), 입력 칸 maxlength로 더 입력하지 못하게 막는다. 줄바꿈은 공백 하나로 바꿔 저장한다. — D11에서 정한 부분(공백 부분): (나) 앞뒤 공백을 지우고 저장하며 공백만이면 빈 값으로 본다. 공백 범위는 JS trim() 기준, 가운데 공백은 그대로 둔다. | BRW-002 Q22와 같이 FND-001 공통 사유 모달과 그 처리를 그대로 쓴다: Memo는 공통 모달(한 줄 입력 `rmemo`, `reasonText`의 trim() 뒤 "코드 · 메모" 결합)이 만든 사유 문자열을 그대로 기록하고, 이 스펙에서 따로 maxlength·줄바꿈 변환·자르기를 두지 않는다. 500자 상한과 줄바꿈 처리(D9)는 공통 부품 변경 후보로 남긴다. (테스트 판단: Claude) [답 변경] (반영: AC31, AC32, 2장, 6장, 0장. 이전 반영의 `maxlength` 500 · 줄바꿈 변환 · 6장 500자 행을 뺌) |
| Q16 | Overview 카드의 LTV 값은 Grade를 색조(AC22)로만 나타내고 카드 안에는 Grade 글자가 없다. CLAUDE.md "색만으로 상태를 구분하지 않고 글자나 배지를 함께 쓴다"에 맞추려면 (가) 같은 화면 머리의 Grade 배지와 배너 글자로 충분하다고 보고 그대로 둔다, (나) 카드의 LTV 옆에 Grade 글자나 배지를 더한다. 어느 쪽인가? | (a) 글자나 배지를 더한다. 선택 행은 막대+배경과 aria-selected로 보인다. (공통 결정 D35, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC22, AC55, EX22, 0장. 둘째 문장은 이 화면에 선택 행이 없어 반영할 곳 없음) |
| Q17 | (Q1 · Q11 답 반영 중) 담보 평가액이 0(`qty` 0 또는 가격 0)인 Active, `debt` > 0 포지션의 배너 글자 형식: 답은 "LTV · 청산가는 '—'"만 정했다. ① LTV 부분을 "LTV —"로 보이는가, "LTV —%"인가? ② 청산가 부분을 "Liquidation price —"로 보이는가(단위 "USD"와 괄호 안 대비 %를 빼는가), 청산가 부분 전체를 그리지 않는가? 예: `qty` 0인 POS-0084의 배너 앞부분 "Liquidatable · LTV — · Last notice Alert 1 · 11-15 09:12 · sent · Liquidation price —" 가 맞는가? | ① "LTV —"(% 없음) ② "Liquidation price —"(USD와 괄호 % 없음). 질문의 예시 문장이 맞다. (테스트 판단: Claude) (반영: AC45, EX22, EX23, 6장, 0장) |
| Q18 | (Q12 답 반영 중) Q12 답(D4: 금액은 USDC 최소 단위 정수, 반올림은 표시할 때 한 번 / D14: fmt(toLocaleString) 반올림)만으로 정해지지 않는 두 가지. ① 담보 평가액(`qty` × 가격)이 소수 6자리를 넘을 때(예: `qty` 1.5, 가격 9.123457 → 13.6851855) 자르거나 반올림하지 않은 정확한 값으로 비교하는가, 소수 6자리로 맞춘 뒤 비교하는가(BRW-001 Q20 · BRW-002 Q17 답은 정확한 값)? ② 정확히 구한 LTV · 청산가 · 상환액을 표시할 때 (가) 부동소수로 바꾼 뒤 `toLocaleString`으로 반올림하는가(D14 그대로), (나) 정확한 값에서 표시 자릿수로 한 번 반올림하는가(BRW-001 Q20 답 "절반은 0에서 먼 쪽", `web/lib/borrow.ts` `fmtRatio`)? 예: POS-0084 `debt` 4099.44이면 LTV는 정확히 44.95%라 (나)는 "45.0%", (가)는 부동소수 44.949999…라 "44.9%"다. | BRW-001 Q20·BRW-002·BRW-003과 같은 규칙을 쓴다: ① 평가액·LTV·청산가는 자르거나 반올림하지 않은 정확한 값으로 비교한다 ② 표시는 정확한 값에서 한 번만 반올림하고 절반은 0에서 먼 쪽으로 올린다(`web/lib/borrow.ts` `fmtRatio` 재사용). 예: 44.95%는 "45.0%". (테스트 판단: Claude) (반영: 4장 서두, AC48, AC49, EX34, 6장, 0장. Q12 답의 "fmt 표시"는 이 반올림 방식으로 읽음) |
| Q19 | (검토 spec-review 4-3) 5.1 입력 계약의 수치 범위 | BRW-002 Q24·BRW-003 Q12와 같이 앞단 보장에 더한다: `qty`, `price`, `debt`, `rate`는 0 이상, 소수 6자리 이하의 유한한 수이고, `lltv`는 0보다 크고 100 이하인 % 값, 단계값(`max`, `a1`, `a2`)은 0보다 큰 유한한 수다. 범위 밖 값은 이 화면이 처리하지 않는다. (테스트 판단: Claude) (반영: 5.1, 6장) |
| Q20 | (검토 spec-review-2 5-2) 6장 "일부만 바뀔 수 있음" 행대로 읽으면 `posEvents`에 그 포지션 키가 없을 때 재발송을 거절하는가? | 거절하지 않는다. 기존 `applyResend`와 프로토타입처럼 그 포지션의 사건 목록을 새로 만들어 기록한다. "하나라도 없으면 아무것도 바꾸지 않는다"는 포지션 자체와 감사 기록 대상이 없을 때만 해당한다. (테스트 판단: Claude) (반영: AC43, AC57, EX36, 5장, 6장) (Q26 답변으로 일부 철회) |
| Q21 | (검토 spec-review 4-4, spec-review-2 4-3) AC43으로 거절한 뒤, 그리고 그린 뒤 조건이 깨진 [Resend notice]를 누를 때의 화면과 포커스는? | BRW-002 AC46·AC48과 같은 방식이다. 누르는 순간 조건이 맞지 않으면 모달을 열지 않고 화면을 다시 그린다. [Apply now] 재판정 거절이면 모달을 닫고 토스트를 보인 뒤 다시 그린다. 다시 그린 뒤 포커스는 같은 id 버튼이 있으면 그 버튼, 없으면 `pos-back`이고, 포지션이 없어져 not found 화면이 되면 포커스를 옮기지 않는다. (테스트 판단: Claude) (반영: AC43, AC54, AC58, AC59, EX37, 6장) |
| Q22 | (검토 spec-review 참고) 만기 경과·D-day 계산을 공통 `dday`(반올림)로 하는가, BRW-001·BRW-002의 D30(UTC 날짜 차, 만기일 00:00 UTC부터 경과)으로 하는가? | D30을 따른다. 목록(BRW-001~003)과 같은 기존 `web/lib/dashboard.ts` `dday`·`matured`를 써서 같은 포지션의 Grade가 목록과 상세에서 같게 한다. (공통 결정 D30, 테스트 판단: Claude) (반영: 4장 서두, AC5, EX35, 6장) |
| Q23 | (검토 spec-review 4-6) History Detail 칸에 긴 공백 없는 문자열이 들어오면? | 칸 안에서 줄을 바꿔(긴 단어도 끊어) 보이고, 카드 영역에 가로 스크롤이 생기지 않게 한다(B10). 표는 기존 `.table-wrap` 규칙을 그대로 쓴다. (테스트 판단: Claude) (반영: AC60, 6장) |
| Q24 | (검증 스펙 질문 1, 정합 스펙 질문 1) `status`가 Repaid · Liquidated인데 `debt` > 0이 남은 포지션의 Overview LTV 칸과 게이지: 6장 "포지션이 Repaid 또는 Liquidated" 행은 "LTV는 `—`, 게이지 없음"이고, AC20 · AC21 · AC24는 상태를 보지 않는 공통 `ltv`가 null일 때만 `—`와 게이지 없음으로 정해 이 입력에서 서로 다른 결과를 요구한다. 어느 쪽을 따르는가? 예시 데이터에는 이런 포지션이 없다. (현재 구현: AC20 · AC24 쪽. 상태와 무관하게 LTV를 계산해 보이고 게이지를 그린다. 예: POS-0084의 `status`만 "Liquidated"로 바꾸면 LTV "50.5%"와 게이지가 그려지고, Grade 배지 · 배너 · [Resend notice]는 없다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC61, EX38, 6장) |
| Q25 | (검증 스펙 질문 9, 정합 스펙 질문 2) AC10의 단계 k "`notice.t`의 7번째 글자부터를 숫자로 읽은 값": "Alert 1 (email)"처럼 숫자 뒤에 글자가 붙은 `notice.t`이면 앞의 숫자만 읽는가(1), 숫자로 읽을 수 없는 값으로 보는가? 또는 `notice.t` 형식("Alert {n}" 뒤에 글자 없음)을 입력 계약(5.1)에 더하는가? 예시 데이터의 `notice.t`는 "Alert 1", "Alert 2", "D-7"뿐이다. (현재 구현: `Number(t.slice(6))`이라 NaN이 되어 [Resend notice]를 숨긴다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC10, EX39, 6장) |
| Q26 | (검증 스펙 질문 8, 정합 스펙 질문 3) AC57 · 6장의 "감사 기록 대상이 없을 때"(이때는 재발송을 거절하고 아무것도 바꾸지 않음)는 어떤 경우를 뜻하는가? 해당하는 경우가 없다면 이 구절을 지워도 되는가? (현재 구현: 포지션이 `positions`에 없을 때와 표시 조건(AC7~AC11)이 맞지 않을 때만 거절한다. "감사 기록 대상 없음"에 따로 해당하는 판정은 없다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC57, 6장. "감사 기록 대상이 없을 때" 구절을 지우고 거절 사유를 포지션 없음 · 표시 조건 불일치로 적음) |
| Q27 | (검증 스펙 질문 7, 정합 스펙 질문 6) 단계값(`max`, `a1`, `a2`)과 마켓 `lltv`는 AC20 · AC25 · AC17에서 원값을 그대로 붙여 `{max}%`처럼 보인다. 5.1은 이 값들의 소수 자릿수를 정하지 않아 아주 작은 값이면 "1e-7%"처럼 보일 수 있다. (가) 입력 계약에 "소수 6자리 이하"(또는 다른 자릿수)를 더한다, (나) 표시를 `fmt`(자릿수 지정)로 바꾼다 중 어느 쪽인가? (현재 구현: JS 기본 숫자 → 글자 변환으로 원값을 그대로 보인다. 예: 1e-7이면 "1e-7%") | 현재 구현대로 (테스트 판단: Claude) (반영: AC62, EX40, 6장) |
| Q28 | (검증 스펙 질문 2, 정합 스펙 질문 4, 개발 노트 "구현에서 정한 사항") AC23의 "Market closed · last price" 오라클 배지 색조를 정해 달라. (현재 구현: neu. BRW-001 `oracleBadge`의 Market closed와 같음) | 현재 구현대로 (테스트 판단: Claude) (반영: AC23) |
| Q29 | (검증 스펙 질문 3, 정합 스펙 질문 5, 개발 노트 "구현에서 정한 사항") AC46은 "Alert 2는 warn 구간 안의 경계선으로만 둔다"만 정했다. Max · Alert 1 · LLTV 경계에도 경계선을 그리는가? (현재 구현: Max · Alert 1 · Alert 2 · LLTV 네 경계 모두에 같은 얇은 경계선(`.g-mark`)을 그린다. 구간 색은 AC46대로이고 Alert 2만 색 구간을 만들지 않는다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC46, EX24) |
| Q30 | (검증 스펙 질문 4, 개발 노트 "구현에서 정한 사항") AC47 "눈금 글자 6개를 게이지 폭을 고르게 나눈 위치에 둔다"에서 각 글자의 정렬(칸 안 왼쪽 · 가운데 · 오른쪽, 또는 나눈 점 위 가운데)을 정해 달라. (현재 구현: 게이지 폭을 6등분한 칸에 하나씩 두고, 첫 글자 "0%"는 왼쪽, 마지막 "70%"는 오른쪽, 나머지는 가운데로 맞춘다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC47, EX24) |
| Q31 | (검증 스펙 질문 5, 개발 노트 "구현에서 정한 사항") AC55는 Overview LTV 칸의 Grade 이름을 "배지로 보여도 된다"고만 했다. 글자로 보일지 배지로 보일지, 배지라면 색조를 정해 달라. (현재 구현: 머리의 Grade 배지와 같이 `GT[Grade]` 색조 배지로 보인다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC55, EX22, EX34) |
| Q32 | (검증 스펙 질문 6, 개발 노트 "구현에서 정한 사항", 검토 spec-review 4-1 · spec-review-2 5-2) AC60의 판정 폭(1280px만, 400px 포함)과, 좁은 폭에서 History 표가 `.table-wrap` 안에서 가로로 스크롤되는 것을 허용하는지 정해 달라. AC60은 "카드 영역이나 본문에 가로 스크롤이 생기지 않는다"만 정했다. (현재 구현: Detail 칸은 `min-width:160px`와 `overflow-wrap:anywhere`. 1280px에서는 `.table-wrap` 안에도 가로 스크롤이 없고, 400px에서는 표가 `.table-wrap` 안에서만 가로로 스크롤될 수 있으며 카드 · 본문 · 문서에는 가로 스크롤이 없다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC60, 6장) |
| Q33 | 다음 `[추정]` 항목을 현재 구현대로 확정하는가? ① AC40: 고정 id 이름 ← Positions `pos-back`, [Resend notice] `pos-resend`, Overview 탭 `pos-tab-overview`, History 탭 `pos-tab-history` (현재 구현: 네 id를 이 이름 그대로 쓴다(`web/views/position.ts` `POS_IDS`)) | 현재 구현대로 (테스트 판단: Claude) (반영: AC40, 0장) |
