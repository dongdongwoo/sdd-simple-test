# BRW-002: Borrow › Position List — Maturity 뷰

- 상태: 승인
- 기획 문서: docs/planning/brw-position-list-maturity.md (공통 문서 docs/planning/00-common.md 포함)
- 작성일: 2026-12-15

## 0. 검토 요약

- 크기: 요구사항 12개, AC 49개, 예시 25행, 미결 질문 29개(Q1~Q29 답변 반영)
- 추정 항목: 없음
- 답변 반영(Q1~Q15): R1 · R4 · R7 · R9, AC4 · AC9 · AC10 · AC17 · AC20 · AC21 · AC28 · AC31 · AC33 · AC37 · AC38 수정, AC39~AC44 추가, EX2 · EX3 수정, EX13~EX18 추가, 2장 · 5장 · 5.1 · 6장 갱신
- 답변 반영(Q16~Q22): 4장 서두(D-day를 UTC 날짜 차로, 만기일 당일을 만기 경과로), R1 · R5, AC4 · AC5 · AC13 · AC17 · AC18 · AC23 · AC39 · AC43 · AC44 수정, AC45 추가, EX1 · EX4~EX7 · EX17 수정, EX19~EX21 추가, 5.1 · 6장 갱신. EX6은 Q19에 따라 D-0 행이 강조 없음에서 위험 강조 · Liquidatable로 바뀌었다.
- 답변 반영(Q22 답 변경, Q23, Q24): AC44를 FND-001 공통 모달의 `trim()` 처리 그대로로 바꿨다(정리 함수 · 줄바꿈 변환 · 500자 자르기 · `maxlength` 없음). EX17에서 줄바꿈 경우를 뺐고, 6장 Memo 행을 둘로 나눴다. Q23은 정리 함수가 없어 해당 없음. 5.1에 `qty` · `price` · `debt`의 범위(0 이상, 소수 6자리 이하 유한수)를 더했다(Q24).
- 답변 반영(Q25~Q27, 모두 "현재 구현대로"): AC23 · AC25 수정(`notice.t` 판정 규칙 `/^Alert \d/`와 `Number()`), AC46(누르는 순간 판정, 어긋나면 모달 없이 다시 그림) · AC47(버튼 id `brw-resend-<포지션 id>`) 추가, EX22 · EX23 추가, 6장 행 2개 추가. Q25~Q27 답변이 표의 넷째 칸에 적혀 있어 답변 칸으로 옮겼다.
- 답변 반영(Q28): AC46에 포커스 참조를 더하고 AC48(다시 그린 뒤 포커스: 같은 id 버튼 → 그 행의 Position 링크 → 옮기지 않음) · EX24 추가, 6장 행 갱신. Q28 답변이 표의 넷째 칸에 적혀 있어 답변 칸으로 옮겼다.
- 답변 반영(Q29, "현재 구현대로"): AC40 · AC46의 "대상 포지션"을 `positions` 배열에 있는 포지션으로 정한 AC49(목록 대상 여부는 판정하지 않음) · EX25 추가, AC40 · AC46에 AC49 참조를 더하고 6장 행 추가.
- 분할 제안(AC 49개): 스펙은 나누지 않는다. 따로 개발 · 검증한다면 ① 목록과 표시(R1~R5, R11, R12: AC1~AC19, AC35, AC36, AC38, AC39, AC42, AC43, AC45) ② 행 이동과 재발송(R6~R10: AC20~AC34, AC37, AC40, AC41, AC44, AC46~AC49)으로 나눈다. ①을 먼저 하고 ②는 ①의 표시 조건 계산에 기대어 진행한다.
- 기획 문서 안에서 서로 다른 곳:
  - 목록 대상: 본문 §5.2는 "Active 중 만기 D-7 이내 · 만기 경과", 프로토타입은 여기에 `debt>0` 조건을 더한다. Q2 답(본문대로 `debt`와 관계없이 넣는다)을 R1, AC4, AC39에 옮겼다.
  - 오라클 상태 표시: 본문 "정책 · 확인 필요"는 오라클 지연 시 '가격 지연' 표시를 정하지만, 프로토타입 Maturity 뷰의 Grade 칸은 배지만 그리고 오라클 상태 배지를 그리지 않는다(All 뷰는 그린다). Q3 답(All 뷰와 같은 배지)을 R4, AC38에 옮겼다.
  - 재발송 결과: 범위는 "알림 발송 자체는 제외, 재발송 요청과 기록까지"인데 프로토타입은 확인 즉시 마지막 알림을 발송 성공(`ok=true`)으로 바꾼다. Q4 답(즉시 Sent로 반영)을 AC28에 옮겼다.
  - 검색 필터: 본문 §5.3은 Maturity Date를 포함한 Position 목록 필터를 두지만 1단계 화면과 프로토타입의 Maturity 뷰에는 필터가 없다. Q9 답(2단계로 보고 뺀다)에 따라 필터를 두지 않는다.
  - 열 이름: 본문 §5.2는 "Repayment Due · Last Notice", 1단계 화면과 프로토타입은 "Repayment due", "Last notice"다. Q11 답(D1, 본문 우선)에 따라 AC9를 본문 표기로 바꿨다.
  - 오라클 지연 시 Grade: 정책 "마지막 Grade 유지"가 지연 시작 시점의 Grade를 고정하는 뜻인지, 마지막 가격으로 계속 계산하는 뜻인지 기획 문서로 정할 수 없었다. Q10 답(현재 저장 가격으로 계산)을 AC42에 옮겼다.
- 재발송 표시 조건의 알림 단계는 00-common §8 `alv`(LTV가 없거나 Active가 아니면 0, `a2` 이상 2, `a1` 이상 1, 그 밖 0)를 근거로 AC23에 옮겼다.
- 사람이 다시 볼 것(사람 답변 점검): Q10(답의 기호 "(가)"는 질문의 (가) "지연 시작 시점 Grade 고정"과 뜻이 반대이고, 답의 내용 "현재 저장 가격으로 계산"은 질문의 (나)와 같다. 내용대로 AC42에 반영했다), Q11(일반 규칙 D1을 열 이름 표기에 적용해 본문 표기 "Repayment Due", "Last Notice"로 바꿨다), Q15 · Q22(바뀐 Q22 답이 Q15 답의 줄바꿈 변환과 `maxlength` 500 제한을 이 스펙에서 뺐다. BRW-004 Q15와 같은 규칙이라고 한 Q15 답과 BRW-004가 여전히 맞는지 확인 필요), Q19(만기일 당일을 만기 경과로 보아 기획 프로토타입 `dday(...)<0`보다 강조 · Liquidatable 범위가 하루 넓어졌다)
- 범위에서 뺀 것:
  - 화면 머리(H1, Export CSV), 탭 3개와 탭 전환: BRW-001 범위(brw-position-list-all.md "이번 범위")
  - All 뷰의 Grade 요약, 검색 필터, 포지션 표: BRW-001
  - Liquidation 뷰: BRW-003
  - Position Detail 화면과 그 화면의 [Resend notice]: BRW-004. 같은 표시 조건과 재발송 동작을 BRW-004도 정하므로 구현은 하나를 같이 쓰는 것이 맞다. 두 스펙의 내용이 달라지지 않게 확인이 필요하다.
  - Position Detail에서 돌아올 때의 탭 유지: BRW-001(탭) · BRW-004(뒤로 가기) 범위
  - Maturity 탭에서 [Export CSV]가 내보내는 내용: BRW-001 범위(화면 머리)
  - 사유 입력 모달 부품(Reason code · Memo, ✕, Esc, 포커스)과 감사 기록 함수, 새로 고침 뒤 화면 상태 유지 방식: FND-001(fnd-common-shell.md "이번 범위" 공통 부품 · 감사 기록 · 예시 데이터 상태 유지). 이 스펙은 모달에 넣는 제목 · 설명과 확인 시 동작만 정한다.
  - 알림 발송 자체(메일 발송 시스템): 기획 문서 "이번 범위에서 빼는 것". 재발송 "요청"은 이 스펙 범위이며, Q8 답에 따라 `notice` 갱신과 사건 이력 · 감사 기록으로만 남긴다(별도 요청 목록 · 발송 호출 없음).
  - 발송 실패 모의: 1단계 범위 밖(Q4 답).
  - Memo 500자 상한과 줄바꿈 처리: FND-001 공통 부품 변경 후보(Q22 답). 이 스펙에서 정하거나 확인하지 않는다.
  - 검색 필터(Maturity Date 포함): 2단계(Q9 답).
  - 상환, 담보 추가, 추가 차입 버튼: 원칙 3, 본문 §5.1(고객 지시)

## 1. 목적

운영자가 만기 7일 이내이거나 만기가 지난 차입 포지션을 한 표에서 보고, 마지막 알림이 실패했거나 다시 보내야 할 때 사유를 남기고 알림 재발송을 요청할 수 있게 한다.

## 2. 범위

### 포함

- Borrow › Positions 화면의 Maturity 탭 본문: 대상 포지션 목록 카드(제목, 열 8개 표)
- D-day, Repayment Due, Last Notice(Sent · Failed), Grade와 오라클 상태 배지 표시
- 행 선택(Position 링크, 행 클릭) 시 Position Detail로 이동하는 연결
- 행의 [Resend notice]: 표시 조건, 사유 입력 모달, 재발송 기록(포지션 사건 이력, 감사 기록)

### 제외

- 화면 머리(제목, Export CSV)와 탭 3개, 탭 전환(BRW-001)
- All 뷰(BRW-001), Liquidation 뷰(BRW-003), Position Detail 화면(BRW-004)
- 화면 틀, 메뉴, 화면 주소, 공통 부품(표, 배지, 모달, 사유 입력 모달, 토스트), 감사 기록 함수, 화면 상태 유지 방식(FND-001)
- 알림 발송 자체(메일 발송 시스템)와 발송 실패 모의(Q4). 재발송 요청은 포함하며 `notice` 갱신과 기록으로만 남긴다(Q8)
- 검색 필터: 2단계(Q9)
- 상환, 담보 추가, 추가 차입 등 고객 지시 버튼(원칙 3)

## 3. 요구사항

| ID | 요구사항 | 근거 |
|---|---|---|
| R1 | Maturity 뷰는 Active 포지션 중 만기까지 남은 일수(D-day 값)가 7 이하인 포지션을 `debt`와 관계없이 보인다. 만기가 지난 포지션(D-day 값 0 이하)도 모두 포함한다. | [기획] §5.2 "Active 중 만기 D-7 이내 · 만기 경과", 프로토타입 `vBorrow` Maturity 분기. `debt` 무관은 [답변 Q2], 만기 경과 기준은 [답변 Q16], [답변 Q19] |
| R2 | 목록은 마켓 만기일 오름차순으로 정렬한다. | [기획] 프로토타입 `sort((a,b)=>mkt(a.mkt).mat.localeCompare(mkt(b.mkt).mat))` |
| R3 | 카드 제목은 "Due within 7 days or past due · <행 수>"이다. | [기획] 1단계 화면 H2 |
| R4 | 표는 열 8개(Position, Investor, Market, D-day, Repayment Due, Last Notice, Grade, 이름 없는 동작 열)를 이 순서로 보이고, 각 칸을 공통 계산 규칙으로 표시한다. Grade 칸에는 All 뷰와 같은 오라클 상태 배지를 함께 보인다. | [기획] 1단계 화면 TABLE, 프로토타입 `table([...])`, 00-common §8. 열 이름 표기는 [답변 Q11], 오라클 상태 배지는 [답변 Q3] |
| R5 | 만기가 지난 행(만기일 당일 포함)의 D-day 칸과 마지막 알림이 실패한 행을 강조한다. | [기획] 프로토타입 `t-bad b`, `hl-bad`. 만기일 당일 포함은 [답변 Q19] |
| R6 | 행을 고르면 그 포지션의 Position Detail로 이동한다. 동작 열의 버튼은 이동을 일으키지 않는다. | [기획] 프로토타입 `go('position',{id})`, `event.stopPropagation()` |
| R7 | `debt` > 0이고 마지막 알림이 아직 유효한 행에만 [Resend notice] 버튼을 보인다. | [기획] 프로토타입 `canResend`, brw-position-detail.md §5.5 "마지막 알림이 아직 유효할 때만 표시". `debt` > 0은 [답변 Q2] |
| R8 | [Resend notice]를 누르면 사유 입력 모달을 연다. | [기획] 이번 범위 "사유 입력", 프로토타입 `resendPos`, 00-common §8 `reasonModal` |
| R9 | 모달에서 확인하면 실행 시점에 조건을 다시 판정한 뒤 재발송을 요청하고 기록한다: 마지막 알림(`notice`)을 발송 성공으로 갱신, 포지션 사건 이력 추가, 감사 기록 추가, 모달 닫기, 완료 토스트. 별도 요청 목록이나 발송 호출은 두지 않는다. | [기획] 이번 범위 "재발송 기록, 감사 기록", 프로토타입 `resendPos`. `notice` 갱신은 [답변 Q4], 요청 내용은 [답변 Q8], 재판정은 [답변 Q7] |
| R10 | 모달을 취소하거나 닫으면 아무것도 바꾸지 않는다. | [기획] 00-common §8 `reasonModal`의 Cancel · ✕ = `closeM()` |
| R11 | Maturity 뷰의 Admin 동작은 알림 재발송뿐이다. 상환, 담보 추가, 추가 차입 버튼을 두지 않는다. | [기획] §5.1 "Admin 액션 = 알림 재발송뿐", 00-common 원칙 3 |
| R12 | Maturity 탭이 선택되면 화면 머리와 탭 아래에 이 카드 하나만 보인다. 머리와 탭은 BRW-001이 제공한다. | [기획] 1단계 화면 BRW-01:Maturity, 선행 스펙 |

## 4. 수용 기준 (AC)

D-day 값은 `SAMPLE.today`를 UTC 날짜로 내린 날짜에서 마켓 만기일까지의 날짜 차(일, 정수)다. 만기일 당일은 0이다. 기준 시각이 만기일 00:00 UTC 이상이면(D-day 값 0 이하) 만기 경과로 본다 [답변 Q16], [답변 Q19]. Grade, LTV는 00-common §8의 정의를 따르되, Grade의 만기 경과 판정은 이 만기 경과 기준을 쓰고 경계 비교는 AC43, 담보 평가액 0은 AC45를 따른다.

| ID | 요구사항 | 조건 | 동작 | 기대 결과 | 근거 |
|---|---|---|---|---|---|
| AC1 | R1 | 포지션 `status`가 Active, `debt`>0, D-day 값 ≤ 7 | Maturity 뷰를 연다 | 그 포지션 행이 표에 있다 | [기획] §5.2, 프로토타입 |
| AC2 | R1 | 포지션 D-day 값 ≥ 8 | Maturity 뷰를 연다 | 그 포지션 행이 표에 없다 | [기획] §5.2 "D-7 이내" |
| AC3 | R1 | 포지션 `status`가 Repaid 또는 Liquidated | Maturity 뷰를 연다 | D-day 값과 관계없이 행이 없다 | [기획] §5.2 "Active 중" |
| AC4 | R1 | 포지션 `status`가 Active이고 `debt`가 0이며 D-day 값 ≤ 7 | Maturity 뷰를 연다 | 그 포지션 행이 표에 있다. 칸 표시와 버튼은 AC39를 따른다 | [답변 Q2]. 음수 `debt`는 입력 계약 밖(5.1) [답변 Q21] |
| AC5 | R1 | 포지션 D-day 값이 0 이하(만기 경과) | Maturity 뷰를 연다 | 경과 일수와 관계없이 행이 있다 | [기획] §5.2 "만기 경과". 0 포함은 [답변 Q19] |
| AC6 | R2 | 만기일이 다른 두 대상 포지션 | Maturity 뷰를 연다 | 만기일(YYYY-MM-DD)이 이른 포지션 행이 위에 있다 | [기획] 프로토타입 정렬 |
| AC7 | R2 | 만기일이 같은 두 대상 포지션 | Maturity 뷰를 연다 | `positions` 배열에서 앞에 있는 포지션 행이 위에 있다 | [기획] 프로토타입 `sort`(안정 정렬)와 1단계 화면 순서(POS-0061, POS-0066). 배열 순서는 예시 데이터 `web/data/sample.js`의 `positions` 순서다 |
| AC8 | R3 | 대상 포지션 N개 | Maturity 뷰를 연다 | 카드 제목이 "Due within 7 days or past due · N"이고 표 본문 행이 N개다 | [기획] 1단계 화면 H2 |
| AC9 | R4 | 항상 | Maturity 뷰를 연다 | 표 머리가 Position, Investor, Market, D-day, Repayment Due, Last Notice, Grade, 빈 칸 순서다 | [기획] 1단계 화면 TABLE(열 순서). 표기 "Repayment Due", "Last Notice"는 §5.2, [답변 Q11] |
| AC10 | R4 | 대상 행 | 표를 본다 | Position 칸은 `id`를 글자로 한 링크(AC20), Investor 칸은 "`inv` · `name`"이다 | [기획] 프로토타입 `${p.inv} · ${p.name}`. 링크는 [답변 Q13] |
| AC11 | R4 | 대상 행 | 표를 본다 | Market 칸은 "마켓 `col` · 마켓 `mat`"이다 | [기획] 00-common §8 `mname` |
| AC12 | R4 | 대상 행 | 표를 본다 | D-day 칸은 D-day 값 n이 0 이상이면 "D-n", 음수면 "D+|n|"이다 | [기획] 00-common §8 `ddl` |
| AC13 | R4 | 대상 행 | 표를 본다 | Repayment Due 칸은 `debt`를 천 단위 쉼표와 소수 둘째 자리까지(en-US) 표시한 값이다. `debt`가 0이거나 반올림한 결과가 0이면 부호 없이 "0.00"이다 | [기획] 프로토타입 `fmt(p.debt)`, §5.4 "Debt = 만기 상환액". 0 표시는 [답변 Q21] |
| AC14 | R4 | `notice`가 있고 `notice.ok`가 true | 표를 본다 | Last Notice 칸은 "`notice.t` · Sent" 배지(ok 색조)다 | [기획] 프로토타입 Last notice 칸 |
| AC15 | R4 | `notice`가 있고 `notice.ok`가 false | 표를 본다 | Last Notice 칸은 "`notice.t` · Failed" 배지(bad 색조)다 | [기획] 프로토타입 Last notice 칸 |
| AC16 | R4 | `notice`가 null | 표를 본다 | Last Notice 칸은 "—"다 | [기획] 프로토타입 `:"—"` |
| AC17 | R4 | `debt` > 0인 대상 행 | 표를 본다 | Grade 칸은 00-common §8 `gradeOf` 결과를 글자로 보인 배지이고 색조는 `GT`(Safe ok, Normal neu, Caution warn, Liquidatable bad)를 따른다. D-day 값이 0 이하(만기일 당일 포함)이면 Grade는 Liquidatable이다 | [기획] 프로토타입 `gB`, 00-common §8. 조건의 `debt` > 0(그 밖은 AC39)은 [답변 Q2]. 만기일 당일 Liquidatable은 [답변 Q19] |
| AC18 | R5 | D-day 값이 0 이하(만기일 당일 포함) | 표를 본다 | D-day 칸이 위험 강조(굵게, bad 색 토큰)로 표시된다. D-day 값이 1 이상이면 강조하지 않는다 | [기획] 프로토타입 `dday(...)<0?"t-bad b":""`. 당일 포함은 [답변 Q19] |
| AC19 | R5 | `notice`가 있고 `notice.ok`가 false | 표를 본다 | 그 행 전체가 위험 강조로 표시된다. 그 밖의 행은 강조하지 않는다 | [기획] 프로토타입 `hl-bad` |
| AC20 | R6 | 대상 행 | Position 칸의 링크를 누르거나 Tab으로 링크에 가서 Enter를 누른다. 또는 동작 열 밖의 행 영역을 마우스로 누른다 | 그 포지션 `id`의 Position Detail 화면(BRW-004)으로 이동한다. 행 클릭은 마우스용 보조다 | [기획] 프로토타입 `go('position',{id})`. 링크와 마우스 보조는 [답변 Q13] |
| AC21 | R6 | [Resend notice]가 보이는 행 | 버튼을 마우스로 누르거나 버튼에 포커스를 두고 Enter를 누른다 | 화면 이동 없이 재발송 모달만 열린다 | [기획] 프로토타입 `event.stopPropagation()`. Enter는 [답변 Q13] |
| AC22 | R7 | `notice`가 null | 표를 본다 | 동작 열이 비어 있다(버튼 없음) | [기획] 프로토타입 `canResend` `!p.notice` |
| AC23 | R7 | `notice.t`가 "Alert " 바로 뒤에 숫자 한 글자로 시작(정규식 `/^Alert \d/`에 맞음) | 표를 본다 | n은 `notice.t`의 일곱째 글자부터 끝까지를 JS `Number()`로 바꾼 값이다(예: "Alert 1 "은 1, "Alert 1.5"는 1.5, "Alert 2x"는 NaN). 현재 알림 단계가 n 이상일 때만 버튼이 있고, n이 NaN이면 버튼이 없다. 현재 알림 단계는 LTV가 담보의 `a2` 이상이면 2, `a1` 이상이면 1, 그 밖이면 0이다. 담보 평가액이 0이고 `debt` > 0이면 2다(AC45) | [기획] 프로토타입 `canResend`, 00-common §8 `alv`. 평가액 0은 [답변 Q20]. 판정 규칙은 [답변 Q26] |
| AC24 | R7 | `notice.t`가 "Liquidatable" | 표를 본다 | 현재 Grade가 Liquidatable일 때만 버튼이 있다 | [기획] 프로토타입 `canResend`, brw-position-detail.md §5.5 "Liquidatable = 아직 청산 가능" |
| AC25 | R7 | `notice.t`가 AC23의 조건(`/^Alert \d/`)에 맞지 않고 "Liquidatable"도 아님(예: 만기 알림 "D-7", "xAlert 1") | 표를 본다 | 버튼이 있다 | [기획] 프로토타입 `canResend` `return true`, brw-position-detail.md §5.5 "만기 알림 = 상환할 부채가 남아 있음". "xAlert 1" 등은 [답변 Q26] |
| AC26 | R8 | 버튼이 있는 행 | [Resend notice]를 누른다 | 제목 "Resend notice", 설명 배너, 필수 선택 상자 "Reason code"(`REASONS` 6개, 첫 값 선택), 선택 입력 "Memo"(안내 글 "Shown in the audit log"), 버튼 [Cancel]과 [Apply now]가 있는 모달이 열린다. 모달 부품은 FND-001 사유 입력 모달을 쓴다 | [기획] 00-common §8 `reasonModal`, 프로토타입 `resendPos`, fnd-common-shell.md "이번 범위" 공통 부품 |
| AC27 | R8 | 모달이 열림 | 설명 배너를 본다 | "Resend the last notice (`notice.t`) to `inv`." 이다 | [기획] 프로토타입 `resendPos` |
| AC28 | R9 | 모달에서 [Apply now] | 확인한다 | 해당 포지션 `notice.ok`가 true, `notice.at`이 기록 시각(AC33)으로 바뀌고 `notice.t`는 바뀌지 않는다. 다시 그린 표에서 그 행의 Last Notice 칸은 "`notice.t` · Sent" 배지(ok 색조)이고 AC19의 행 강조가 없다. 별도 요청 목록을 만들거나 발송 시스템을 호출하지 않는다 | [답변 Q4], `notice.t` 유지와 요청 목록 · 호출 없음은 [답변 Q8]. 표시는 AC14, AC19 |
| AC29 | R9 | 모달에서 [Apply now] | 확인한다 | 해당 포지션의 `posEvents[id]` 맨 앞에 [기록 시각, "Admin", "Notice resent", 사유 문자열] 한 건이 더해진다. `posEvents[id]`가 없으면 새로 만든다 | [기획] 프로토타입 `resendPos` |
| AC30 | R9 | 모달에서 [Apply now] | 확인한다 | 감사 기록 맨 앞에 action "Resend notice", target 포지션 `id`, reason 사유 문자열, 현재 역할의 사용자 이름과 역할 표시 이름을 가진 한 건이 더해진다(FND-001의 감사 기록 함수 사용) | [기획] 프로토타입 `audit('Resend notice',id,rs)`, 00-common §8 `audit` |
| AC31 | R9 | 모달에서 [Apply now] | 확인한다 | 사유 문자열은 Memo를 AC44대로 다듬은 값이 비어 있으면 선택한 Reason code, 아니면 "Reason code · 다듬은 Memo"다 | [기획] 00-common §8 `reasonModal`. 다듬기는 [답변 Q15] |
| AC32 | R9 | 모달에서 [Apply now] | 확인한다 | 모달이 닫히고 토스트 "Notice resent"가 보이며 표가 갱신된 데이터로 다시 그려진다 | [기획] 프로토타입 `closeM();toast('Notice resent')` |
| AC33 | R9 | 모달에서 [Apply now] | 확인한다 | 기록 시각은 FND-001의 현재 시각 함수(00-common §8 `now`: `today` 기준, "MM-DD HH:mm" 형식)로 한 번 구한 값이며, 같은 값을 `notice.at`(AC28), `posEvents` 시각(AC29), 감사 기록 `at`(AC30)에 쓴다 | [답변 Q5] |
| AC34 | R10 | 모달이 열림 | [Cancel] 또는 ✕를 누른다 | 모달이 닫히고 `notice`, `posEvents`, 감사 기록이 바뀌지 않는다 | [기획] 00-common §8 `reasonModal` |
| AC35 | R11 | 항상 | Maturity 뷰를 연다 | 표와 카드에 상환, 담보 추가, 추가 차입 버튼이 없다. 행의 버튼은 [Resend notice]뿐이다 | [기획] §5.1, 원칙 3 |
| AC36 | R12 | Maturity 탭 선택 | 화면을 본다 | 탭 아래에는 이 카드만 있다(Grade 요약, 검색 필터, Positions 표 없음). 탭의 선택 상태 표시는 BRW-001이 검증한다 | [기획] 1단계 화면 BRW-01:Maturity |
| AC37 | R9 | 역할 ops, appr, co 중 어느 것 | 표시 조건(AC22–AC25, AC39)이 맞는 행을 보고 [Resend notice]를 누른다 | 세 역할 모두 버튼이 보이고 AC26–AC33대로 처리된다. 역할에 따라 버튼을 숨기거나 실행을 거절하지 않는다. 판정 순서는 권한 → 표시 조건(맞지 않으면 버튼을 그리지 않음) → 실행 시점 재판정(AC40)이다 | [답변 Q6] |
| AC38 | R4 | Grade가 있는 행 | Grade 칸을 본다 | Grade 배지 뒤에 담보의 오라클 상태 배지를 최대 1개 더한다. ① `oraclePaused[담보]`가 참 → "Price paused"(bad) ② 아니고 `oracleDelay[담보]`가 참이며 "담보 피드가 24/5이고 `equityOpen`이 거짓"이 아님 → "Price delayed"(warn) ③ 아니고 담보 피드가 24/5이며 `equityOpen`이 거짓 → "Market closed"(neu) ④ 그 밖 → 더하지 않는다. Grade가 없는 행(AC39)에는 배지를 보이지 않는다. 규칙은 BRW-001 AC27, AC28과 같다 | [답변 Q3](All 뷰와 같은 배지), [기획] 정책 · 확인 필요, 00-common §8 `pausedNow`, `delayCounted`, `closedNow` |
| AC39 | R1, R4, R7 | `debt`가 0인 대상 행 | 표를 본다 | Grade 칸은 "—"이고 오라클 상태 배지가 없다. 동작 열이 비어 있다([Resend notice] 없음). 다른 칸은 AC10–AC16대로 보인다 | [답변 Q2]. 배지 없음은 [답변 Q3](All 뷰와 같은 규칙, BRW-001 AC6) |
| AC40 | R9 | 모달이 열린 뒤 대상 포지션이 없어지거나 표시 조건(`status` Active, `debt` > 0, AC22–AC25)이 맞지 않게 바뀜 | [Apply now]를 누른다 | 실행 순간 대상 존재와 표시 조건을 다시 판정한다. 어긋나면 `notice`, `posEvents`, 감사 기록 중 아무것도 바꾸지 않고 모달을 닫은 뒤 토스트 "Changed by another action. Try again."을 보인다. 맞으면 AC28–AC32를 모두 반영하고 일부만 반영하지 않는다. 기록하는 값은 실행 시점 값이다. 대상 포지션의 뜻은 AC49를 따른다 | [답변 Q7], 모두 확인 뒤 반영은 [답변 Q14], 대상 포지션은 [답변 Q29] |
| AC41 | R9 | 두 운영자가 같은 포지션의 모달을 각각 열고 차례로 [Apply now]를 누름 | 두 번째 운영자가 확인한다 | 두 번째 실행 시점에도 표시 조건이 맞으면 그 실행도 반영되어 사건 이력과 감사 기록이 각각 2건이 된다. 재발송 횟수 제한은 없다 | [답변 Q7] |
| AC42 | R4, R7 | 담보 오라클이 일시 정지, 지연, 장외 중 하나 | Grade, 알림 단계, 버튼 표시를 구한다 | 오라클 상태와 무관하게 지금 저장된 `price`로 계산한다(지연 시작 시점의 Grade를 고정하지 않는다). 오라클 상태는 AC38의 배지로만 보인다 | [답변 Q10], [답변 Q3] |
| AC43 | R4, R7 | LTV가 단계값(`max`, `a1`, `a2`, `lltv`)과 수학적으로 같음 | Grade(AC17)와 알림 단계(AC23)를 구한다 | 금액은 USDC 최소 단위(소수 6자리) 정수로 계산하고, 경계 비교는 곱셈으로 바꿔 부동소수 없이 비교한다(예: `debt` × 100 ≥ 담보 평가액 × 단계값). 담보 평가액(`qty` × `price`)은 소수 6자리를 넘어도 자르거나 반올림하지 않은 정확한 값으로 비교한다. `a1`, `a2`, `lltv` 경계는 수학적으로 같으면 "이상" 쪽에 놓인다. `max` 경계는 `debt` × 100 > 담보 평가액 × `max`일 때만 Normal이고, 같으면 Safe다. 반올림은 표시할 때 한 번만 한다 | [답변 Q12]. 정확한 평가액은 [답변 Q17], `max` 경계는 [답변 Q18] |
| AC44 | R8 | 사유 입력 모달의 Memo 입력 칸 | Memo를 입력하고 [Apply now]를 누른다 | FND-001 공통 사유 입력 모달(한 줄 입력 `rmemo`)이 Memo의 앞뒤 공백을 JS `trim()` 기준으로 지운 값(가운데 공백은 유지)으로 만든 사유 문자열을 그대로 기록한다. 지운 결과가 비면 Memo 없음으로 본다(AC31). 이 스펙은 별도 정리 함수, 줄바꿈 변환, 길이 자르기, `maxlength`를 두지 않는다 | [답변 Q15](앞뒤 공백), [답변 Q22](공통 부품 처리 그대로), [답변 Q23] |
| AC45 | R4, R7 | Active이고 `debt` > 0인 대상 행의 담보 평가액(`qty` × `price`)이 0 | Grade와 알림 단계(AC23)를 구한다 | LTV를 무한대로 보아 Grade는 Liquidatable이고 알림 단계는 2다. 따라서 `notice.t`가 "Alert 1", "Alert 2", "Liquidatable"인 행에 [Resend notice]가 있다 | [답변 Q20] |
| AC46 | R8 | 표를 그린 뒤 대상 포지션이 없어지거나 표시 조건(`status` Active, `debt` > 0, AC22–AC25)이 맞지 않게 바뀜 | 그 행의 [Resend notice]를 누른다 | 누르는 순간 대상 존재와 표시 조건을 판정한다. 어긋나면 모달을 열지 않고 토스트도 보이지 않으며 화면을 현재 데이터로 다시 그린다(그 행의 버튼은 AC22–AC25, AC39대로 다시 판정된다). 맞으면 AC26대로 모달을 연다. 다시 그린 뒤 포커스는 AC48을 따른다. 대상 포지션의 뜻은 AC49를 따른다 | [답변 Q25], 포커스는 [답변 Q28], 대상 포지션은 [답변 Q29] |
| AC47 | R7 | [Resend notice]가 보이는 행 | 표를 본다 | 버튼의 id는 `brw-resend-<포지션 id>`(예: `brw-resend-POS-0061`)다. 모달을 닫은 뒤 포커스를 이 버튼으로 돌리는 데 쓴다 | [답변 Q27] |
| AC48 | R8 | AC46대로 [Resend notice]를 누른 순간 조건이 맞지 않아 화면을 다시 그림 | 다시 그린 뒤 포커스를 본다 | ① 다시 그린 표에 같은 id(`brw-resend-<포지션 id>`) 버튼이 있으면 그 버튼에 포커스가 있다 ② 버튼이 없고 그 포지션 행이 남아 있으면 그 행의 Position 링크에 포커스가 있다 ③ 그 포지션 행도 없으면 포커스를 옮기지 않는다 | [답변 Q28] |
| AC49 | R8, R9 | 표를 그린 뒤(또는 모달을 연 뒤) 포지션이 Maturity 목록 대상(R1)에서 빠졌지만(예: D-day 값이 8 이상이 됨) `positions` 배열에 있고 표시 조건(`status` Active, `debt` > 0, AC22–AC25)은 맞음 | 그 행의 [Resend notice]를 누르거나 모달에서 [Apply now]를 누른다 | AC40, AC46의 "대상 포지션"은 `positions` 배열에 같은 `id`로 있는 포지션이며, 목록 대상 여부(R1의 Active · D-day 값 7 이하)는 판정하지 않는다. 따라서 누르면 AC26대로 모달이 열리고, [Apply now]를 누르면 AC28–AC32대로 반영된다. 다시 그린 표에는 그 행이 없다 | [답변 Q29] |

### 4.1 예시

기준 시각은 예시 데이터 `today` 2026-11-17T08:00:00Z다. ACRED 가격 9.12, ACRED `a1` 45, `a2` 52, MKT-1120 LLTV 55.

| ID | 입력 | 기대 결과 | 관련 AC |
|---|---|---|---|
| EX1 | 예시 데이터 초기값 | 표 행은 POS-0061, POS-0066 두 개, 이 순서. 제목 "Due within 7 days or past due · 2". POS-0091, POS-0084(MKT-1209, D-day 2026-12-09 − 2026-11-17 = 22), POS-0077, POS-0102, POS-0110(만기 2027-03-09 또는 2026-12-31)은 없다. POS-0070(Repaid)은 없다 | AC1, AC2, AC3, AC7, AC8 |
| EX2 | POS-0061(INV-0150, Investor E, MKT-1120, qty 2600, debt 12040, notice D-7 · ok true) | Position "POS-0061", Investor "INV-0150 · Investor E", Market "ACRED · 2026-11-20", D-day "D-3", Repayment Due "12,040.00", Last Notice "D-7 · Sent"(ok), Grade "Caution"(LTV 12040 ÷ 23712 × 100 = 50.78%), 오라클 상태 배지 없음(ACRED 정지 · 지연 아님, 24/5 피드 아님), [Resend notice] 있음, 행 강조 없음 | AC10–AC14, AC17, AC25, AC38 |
| EX3 | POS-0066(INV-0201, Investor B, MKT-1120, qty 700, debt 3310.5, notice D-7 · ok false) | D-day "D-3", Repayment Due "3,310.50", Last Notice "D-7 · Failed"(bad), Grade "Caution"(LTV 3310.5 ÷ 6384 × 100 = 51.86%), 오라클 상태 배지 없음, [Resend notice] 있음, 행 위험 강조 | AC13, AC15, AC17, AC19, AC25, AC38 |
| EX4 | Active, debt>0 포지션의 마켓 만기 2026-11-24 | D-day 값 7(2026-11-24 − 2026-11-17), "D-7", 표에 있음, D-day 칸 강조 없음 | AC1, AC12, AC18 |
| EX5 | Active, debt>0 포지션의 마켓 만기 2026-11-25 | D-day 값 8, 표에 없음 | AC2 |
| EX6 | Active, debt>0 포지션의 마켓 만기 2026-11-17 | D-day 값 0, "D-0", 표에 있음, D-day 칸 위험 강조(만기일 당일), Grade "Liquidatable" | AC5, AC12, AC17, AC18 |
| EX7 | Active, debt>0 포지션의 마켓 만기 2026-11-16 | D-day 값 −1, "D+1", 표에 있음, D-day 칸 위험 강조, Grade "Liquidatable" | AC5, AC12, AC17, AC18 |
| EX8 | 대상 포지션 두 개, 만기 2026-11-20과 2026-11-12 | 2026-11-12 포지션 행이 위 | AC6 |
| EX9 | ACRED 담보 포지션 LTV 50%, notice "Alert 2" / 같은 LTV에 notice "Alert 1" / Grade Caution에 notice "Liquidatable" | 순서대로 버튼 없음(알림 단계 1 < 2) / 버튼 있음(1 ≥ 1) / 버튼 없음 | AC23, AC24 |
| EX10 | POS-0066에서 [Resend notice] | 모달 설명 "Resend the last notice (D-7) to INV-0201." | AC27 |
| EX11 | Reason code "Other", Memo "Called customer" / Reason code "Oracle issue", Memo 비움 | 사유 문자열 "Other · Called customer" / "Oracle issue" | AC31 |
| EX12 | 역할 ops(Ops Lee)로 POS-0061 재발송, Reason code "Protocol incident", Memo 비움 | `posEvents["POS-0061"]` 첫 건의 출처 "Admin", 사건 "Notice resent", 상세 "Protocol incident". 감사 기록 첫 건 who "Ops Lee", role "Ops · requester", action "Resend notice", target "POS-0061", reason "Protocol incident". 토스트 "Notice resent" | AC29–AC32 |
| EX13 | ACRED 담보, MKT-1120(만기 2026-11-20, D-3), Active, qty 1000, debt 4742.4, notice "Alert 2" | 담보 평가액 9120. `debt` × 100 = 474240 = 9120 × 52(`a2`)이므로 알림 단계 2, [Resend notice] 있음. Grade "Caution"(474240 ≥ 9120 × 45 = 410400, 474240 < 9120 × 55 = 501600) | AC17, AC23, AC43 |
| EX14 | 예시 데이터의 오라클 상태(BUIDL `oracleDelay` true · `oraclePaused` false, tAAPL `oraclePaused` true · 피드 24/5, `equityOpen` false)에서 Grade가 있는 대상 행 / 같은 조건에서 tAAPL `oraclePaused`만 false로 바꿈 | BUIDL 담보 행: Grade 배지 뒤 "Price delayed"(warn). tAAPL 담보 행: "Price paused"(bad) / tAAPL 담보 행: "Market closed"(neu)(장외라 지연으로 세지 않음). Grade는 모두 저장된 `price`로 계산 | AC38, AC42 |
| EX15 | Active, MKT-1120(D-3), qty 500, debt 0, notice "D-7" · ok false | 표에 있음. D-day "D-3", Repayment Due "0.00", Last Notice "D-7 · Failed"(bad), Grade "—", 오라클 상태 배지 없음, [Resend notice] 없음 | AC4, AC13, AC15, AC39 |
| EX16 | POS-0061의 모달을 연 뒤 데이터에서 POS-0061 `debt`를 0으로 바꾸고 [Apply now] | `notice`, `posEvents["POS-0061"]`, 감사 기록 그대로. 모달 닫힘, 토스트 "Changed by another action. Try again." | AC40 |
| EX17 | Reason code "Other", Memo "  Called customer  " / Memo "   " | 사유 문자열 "Other · Called customer" / "Other" | AC31, AC44 |
| EX18 | POS-0066에서 [Resend notice], Reason code "Other", Memo 비움, [Apply now] | `notice`는 t "D-7", ok true, at은 기록 시각. `posEvents["POS-0066"]` 첫 건 시각과 감사 기록 첫 건 `at`이 `notice.at`과 같은 문자열("11-17 HH:mm" 형식). 다시 그린 표에서 Last Notice "D-7 · Sent"(ok), 행 강조 없음, [Resend notice] 있음 | AC25, AC28, AC33 |
| EX19 | ACRED 담보(`max` 40), MKT-1120(D-3), Active, qty 1000, debt 3648 / 같은 조건에 debt 3648.000001 | 담보 평가액 9120. `debt` × 100 = 364800 = 9120 × 40이므로 Grade "Safe" / 364800.0001 > 364800이므로 Grade "Normal" | AC17, AC43 |
| EX20 | ACRED 담보, MKT-1120(D-3), Active, qty 0, debt 100, notice "Alert 2" · ok false | 담보 평가액 0. Grade "Liquidatable", 알림 단계 2, [Resend notice] 있음 | AC23, AC45 |
| EX21 | `today` 2026-11-17T13:00:00Z, Active, debt>0 포지션의 마켓 만기 2026-11-24 / 2026-11-25 / 2026-11-17 | D-day 값 7, "D-7", 표에 있음 / 8, 표에 없음 / 0, "D-0", D-day 칸 위험 강조, Grade "Liquidatable" | AC1, AC2, AC12, AC17, AC18 |
| EX22 | ACRED 담보 포지션 LTV 50%(알림 단계 1), notice "Alert 2x" / "Alert 1.5x" / "Alert 1 " / "Alert 1.5" / "xAlert 1" | 순서대로 버튼 없음(NaN) / 버튼 없음(NaN) / 버튼 있음(1 ≥ 1) / 버튼 없음(1 < 1.5) / 버튼 있음(AC25) | AC23, AC25 |
| EX23 | POS-0061 행이 그려진 뒤 데이터에서 POS-0061 `debt`를 0으로 바꾸고 그 행의 [Resend notice]를 누름 | 모달이 열리지 않고 토스트가 없다. 다시 그린 표의 POS-0061 행에 [Resend notice]가 없다 | AC46 |
| EX24 | EX23을 키보드로 재현: `#brw-resend-POS-0061`에 포커스를 두고 Enter / POS-0061 `status`를 Repaid로 바꾸고 같은 조작 | 포커스가 POS-0061 행의 Position 링크(글자 "POS-0061")에 있다 / POS-0061 행이 표에 없고 포커스를 옮기지 않는다 | AC46, AC48 |
| EX25 | POS-0061 행이 그려진 뒤 데이터에서 MKT-1120 `mat`을 2026-11-25로 바꾸고(D-day 값 8) POS-0061의 [Resend notice]를 누름, Reason code "Other", Memo 비움, [Apply now] | 모달이 열린다(설명 "Resend the last notice (D-7) to INV-0150."). 확인하면 `notice.ok` true, `posEvents["POS-0061"]` 첫 건 "Notice resent", 감사 기록 첫 건 target "POS-0061" · reason "Other", 토스트 "Notice resent". 다시 그린 표에 POS-0061 · POS-0066 행이 없고 제목 "Due within 7 days or past due · 0" | AC46, AC49 |

## 5. 인터페이스·데이터 변경

새로 추가하는 필드는 없다. 예시 데이터(`web/data/sample.js`)의 기존 필드를 이름과 뜻 그대로 쓴다.

| 대상 | 읽기 · 쓰기 | 필드 |
|---|---|---|
| `SAMPLE.today` | 읽기 | D-day 기준 시각 |
| `SAMPLE.positions[]` | 읽기 | `id`, `inv`, `name`, `mkt`, `qty`, `debt`, `status`, `notice`(`t`, `at`, `ok`) |
| `SAMPLE.positions[].notice` | 쓰기 | `ok` ← true, `at` ← 기록 시각(AC33). `t`는 바꾸지 않는다(AC28) |
| `SAMPLE.markets[]` | 읽기 | `id`, `col`, `mat`, `lltv` |
| `SAMPLE.collat[]` | 읽기 | `a`, `max`, `a1`, `a2`, `feed` |
| `SAMPLE.price` | 읽기 | 담보별 가격 |
| `SAMPLE.oracleDelay`, `SAMPLE.oraclePaused`, `SAMPLE.equityOpen` | 읽기 | 오라클 상태 배지(AC38) |
| `SAMPLE.posEvents[<포지션 id>]` | 쓰기(맨 앞에 추가) | [시각, "Admin", "Notice resent", 사유 문자열] |
| `SAMPLE.audit` | 쓰기(FND-001 감사 기록 함수) | `at`, `who`, `role`, `action` "Resend notice", `target` 포지션 id, `reason` |
| `REASONS`, `GT`, `ROLES` | 읽기 | 사유 목록, Grade 색조, 역할 표시 이름 |

메일 발송 자체는 범위 밖이지만 재발송 요청은 이 스펙 범위다(기획 "이 스펙은 재발송 요청과 기록까지 정한다"). 이 레포에서는 별도 요청 목록이나 발송 호출을 두지 않고, `notice` 갱신과 사건 이력 · 감사 기록 한 건씩으로만 남긴다. 기록 내용은 포지션 id(target), 알림 종류(`notice.t`, 바꾸지 않음), 사유 문자열이다 [답변 Q8]. 확인 즉시 발송 성공(Sent)으로 반영하며 발송 실패 모의는 1단계 범위 밖이다 [답변 Q4].

### 5.1 입력 계약

- 보장하는 곳: 앞단. 형식 검증은 `web/data/` 모듈 경계(나중에 백엔드 응답 스키마 검증)가 하고, 이 화면은 형식이 맞는 입력만 받는다. 형식 이탈 입력의 처리는 이 스펙의 범위 밖이다 [답변 Q1]
- 앞단이 보장하는 형식(이 화면은 처리하지 않는다):
  - 포지션의 `mkt`에 해당하는 마켓이 있고, 마켓의 `col`에 해당하는 담보와 가격이 있다
  - 이 화면이 읽는 필드(5장 표)가 빠지지 않는다
  - `debt`는 0 이상이다. 음수 `debt`는 범위 밖이다 [답변 Q21]
  - `qty`, `price`, `debt`는 0 이상, 소수 6자리 이하의 유한한 수다. 이 화면은 계약 안의 값을 자르지 않고 정확히 계산한다(AC43) [답변 Q24]
- 이 화면이 처리하는 값(형식 안의 값):
  - 대상 포지션이 0개(6장)
  - `notice`가 null(AC16, AC22)
  - 가격이나 수량이 0이라 담보 평가액이 0(AC45: `debt` > 0이면 Grade Liquidatable, 알림 단계 2)
  - `debt`가 0인 Active 포지션(AC4, AC39)

## 6. 엣지 케이스·오류 처리

| 상황 | 기대 동작 |
|---|---|
| 대상 포지션이 0개 | 제목 "Due within 7 days or past due · 0", 표는 머리만 있고 본문에 "No results" 한 행(FND-001 공통 표의 기본 빈 문구)이 보인다. [기획] 프로토타입 Maturity 분기는 빈 문구를 넘기지 않음, fnd-common-shell.md `table(cols,rows,empty)` |
| 대상 포지션이 많음 | 모든 대상 행을 한 표에 보인다(페이지 나눔 없음). 제목 숫자는 전체 행 수다. [기획] 1단계 화면, 프로토타입 `table(...)` |
| `notice`가 null | Last Notice "—", 버튼 없음(AC16, AC22). [기획] 프로토타입 |
| 같은 포지션을 여러 번 재발송 | 표시 조건(AC22–AC25)이 맞는 동안 버튼이 계속 보이고, 확인할 때마다 사건 이력 1건과 감사 기록 1건이 더해진다. [기획] 프로토타입 `canResend`, `resendPos` |
| 표를 그린 뒤 [Resend notice]를 누르기 전에 포지션이 없어지거나 표시 조건이 사라짐 | 누르는 순간 판정해 모달을 열지 않고 토스트 없이 화면만 다시 그린다(AC46, EX23). 포커스는 같은 id 버튼이 있으면 그 버튼, 없고 행이 남아 있으면 그 행의 Position 링크, 행도 없으면 옮기지 않는다(AC48, EX24). [답변 Q25], [답변 Q28] |
| `notice.t`가 "Alert 2x", "Alert 1.5", "Alert 1 ", "xAlert 1"처럼 "Alert n" 형식에서 벗어남 | `/^Alert \d/`에 맞으면 뒷부분을 `Number()`로 바꿔 알림 단계와 비교하고(NaN이면 버튼 없음), 맞지 않으면 AC25대로 버튼이 있다(AC23, AC25, EX22). [답변 Q26] |
| 한 모달에서 [Apply now]를 연달아 누름 | 첫 확인에서 모달이 닫히므로 기록은 1건이다. [기획] 프로토타입 `closeM()` |
| 표를 그린 뒤 또는 모달이 열린 사이 포지션이 Maturity 목록 대상에서 빠졌지만(D-day 값 8 이상) 배열에 있고 표시 조건은 맞음 | 목록 대상 여부는 판정하지 않으므로 누르면 모달이 열리고 [Apply now]는 그대로 반영된다. 다시 그린 표에는 그 행이 없다(AC49, EX25). [답변 Q29] |
| 모달이 열린 사이 포지션이 상환되거나 알림 조건이 사라짐 | 실행 순간 다시 판정해 아무것도 바꾸지 않고 모달을 닫은 뒤 토스트 "Changed by another action. Try again."을 보인다(AC40, EX16). [답변 Q7] |
| 두 운영자가 같은 포지션을 차례로 재발송 | 각 실행 시점에 조건이 맞으면 각각 기록해 2건이 된다(AC41). [답변 Q7] |
| 권한이 없는 역할이 재발송 시도 | ops, appr, co 모두 허용하므로 막는 역할이 없고 숨기기 · 거절 처리는 두지 않는다(AC37). `lp` 역할은 Admin Portal에 들어올 수 없다(FND-001). [답변 Q6], [기획] 00-common §4 |
| 메일 발송 실패(외부 호출 실패) | 확인 즉시 발송 성공(Sent)으로 반영한다. 발송 실패 모의는 1단계 범위 밖이다(AC28). [답변 Q4] |
| 오라클 지연 | 현재 저장된 가격으로 Grade를 계산하고 "Price delayed" 배지를 함께 보인다(AC38, AC42). [답변 Q10], [답변 Q3] |
| 주식 피드(24/5) 장외 | 현재 저장된 가격으로 Grade를 계산하며 지연으로 세지 않고 "Market closed" 배지를 보인다(AC38, AC42). [기획] 정책 · 확인 필요 "장외에는 마지막 가격과 'Market closed' 표시", [답변 Q3] |
| 오라클 일시 정지(Paused) | 현재 저장된 가격으로 Grade를 계산하고 "Price paused" 배지를 보인다(AC38, AC42). [답변 Q3], [답변 Q10] |
| LTV가 단계값(`max`, `a1`, `a2`, LLTV)과 수학적으로 같은데 부동소수 계산값이 조금 작음 | 부동소수 없이 비교해 `a1`, `a2`, LLTV는 "이상" 쪽에 놓고, `max`와 같으면 Safe다(AC43, EX13, EX19). [답변 Q12], [답변 Q18] |
| 담보 평가액이 소수 6자리를 넘음 | 자르거나 반올림하지 않은 정확한 값으로 비교한다(AC43). [답변 Q17] |
| 담보 평가액이 0이고 `debt` > 0 | Grade Liquidatable, 알림 단계 2(AC45, EX20). [답변 Q20] |
| 만기일 당일(D-0) | 만기 경과로 보아 Grade Liquidatable, D-day 칸 위험 강조(AC17, AC18, EX6). [답변 Q19] |
| `today` 시각이 12:00 UTC 이후 | D-day는 UTC 날짜 차라 시각과 관계없이 같은 날이면 같은 값이다(EX21). [답변 Q16] |
| 확인 처리 중 사건 이력 · 감사 기록 · `notice` 갱신 중 일부만 성공 | 반영 전에 대상을 모두 확인하고 하나라도 없으면 아무것도 바꾸지 않는다(AC40). [답변 Q14] |
| Memo가 공백만, 앞뒤 공백 포함 | FND-001 공통 모달이 앞뒤 공백을 `trim()`으로 지우고 비면 Memo 없음으로 본다(AC44, EX17). [답변 Q15], [답변 Q22] |
| Memo에 줄바꿈 포함, 매우 긺 | 이 스펙은 따로 처리하지 않는다(정리 함수 · 자르기 · `maxlength` 없음). 500자 상한과 줄바꿈 처리는 FND-001 공통 부품 변경 후보이며 이 스펙에서 확인하지 않는다. [답변 Q22], [답변 Q23] |
| 새로 고침 · 재시작 뒤 재발송 기록 | FND-001의 화면 상태 유지 방식을 따른다. [기획] fnd-common-shell.md "이번 범위" 예시 데이터 상태 유지 |
| 마켓 · 담보 · 가격 참조가 없음 | 입력 계약 밖이다(5.1). 이 화면은 따로 처리하지 않는다. [답변 Q1] |
| `debt`가 0인 Active 포지션이 D-7 이내 | 목록에 넣고 Repayment Due "0.00", Grade "—", 버튼 없음(AC4, AC13, AC39, EX15). [답변 Q2], [답변 Q21] |
| `debt`가 음수 | 입력 계약 밖이다(5.1). 이 화면은 따로 처리하지 않는다. [답변 Q21] |
| Memo에 HTML 특수 문자 | 저장은 입력 그대로, 화면에 넣을 때 `esc()`를 거친다. [코드] CLAUDE.md "화면 규칙" |

## 7. 미결 질문

| 번호 | 질문 | 답변 |
|---|---|---|
| Q1 | 입력 계약: 포지션 · 마켓 · 담보 · 가격 데이터의 형식(마켓 참조 없음, 가격 없음, 필드 누락)을 누가 보장하는가? (가) 앞단(백엔드 응답 · 예시 데이터)이 보장하고 이 화면은 형식이 맞는 입력만 받는다, (나) 이 화면이 처리한다 — 예: 참조를 찾을 수 없는 포지션은 목록에서 빼거나 해당 칸을 "—"로 보이고 버튼을 숨긴다. (나)라면 처리 규칙을 정해 달라. | (가) 앞단이 보장한다. 형식 검증 위치는 web/data/ 모듈 경계(나중에 백엔드 응답 스키마 검증)로 하고, 화면은 형식이 맞는 입력만 받는다. 화면 스펙에서 형식 이탈 처리는 범위 밖이다. (공통 결정 D2, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: 5.1, 6장) |
| Q2 | 본문 §5.2는 "Active 중 만기 D-7 이내 · 만기 경과"이고 프로토타입은 `debt>0`을 더 건다. `status`가 Active인데 `debt`가 0 이하인 포지션을 Maturity 목록에 넣는가, 빼는가? | D1(본문 우선)에 따라 본문대로 Active이고 D-day 7 이하인 포지션을 debt와 관계없이 넣는다. debt가 0 이하인 행의 Grade 칸은 "—"이고, [Resend notice]는 BRW-004 AC8과 같이 Active이고 debt > 0일 때만 보인다. (테스트 판단: Claude) (반영: R1, R7, AC4, AC17, AC39, 5.1, 6장, EX15, 0장) |
| Q3 | 정책은 "오라클 지연 시 마지막 Grade 유지 + '가격 지연' 표시", 장외 시 'Market closed' 표시를 정하지만 프로토타입 Maturity 뷰는 Grade 배지만 보인다(All 뷰는 Price paused · Price delayed · Market closed 배지를 붙인다). Maturity 뷰의 Grade 칸에도 All 뷰와 같은 오라클 상태 배지를 붙이는가? | (가) 현재 저장 가격으로 계산하고 오라클 지연 배지를 함께 보인다. Paused·장외도 같은 규칙이고, Maturity·Liquidation 뷰에도 All 뷰와 같은 배지를 붙인다. (공통 결정 D25, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R4, AC38, AC39, AC42, 2장, 5장, 6장, EX2, EX3, EX14, 0장) |
| Q4 | 범위는 "알림 발송 자체는 제외, 재발송 요청과 기록까지"인데 프로토타입은 확인 즉시 `notice.ok`를 true(Sent), `notice.at`을 현재 시각으로 바꾼다. 확인 직후 Last notice를 (가) 프로토타입대로 "Sent"로 바꾸는가, (나) 실제 발송 결과가 올 때까지 이전 값을 유지하는가(또는 별도 표시)? 발송이 실패하거나 지연되면 어떻게 보이는가? | 누르면 즉시 성공(Confirmed, Sent)으로 반영한다(프로토타입). 실패 모의는 1단계 범위 밖이다. (공통 결정 D26, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R9, AC28, 2장, 5장, 6장, EX18, 0장) |
| Q5 | 재발송 기록 시각(`notice.at`, 사건 이력, 감사 기록)의 기준과 형식: 프로토타입 `now()`는 시뮬레이터용으로 `today`에 현재 분을 더해 "MM-DD HH:mm"으로 만든다. 이 레포에서는 무엇을 기준으로, 어떤 형식으로 기록하는가? | FND-001 현재 시각 함수(공통 문서 8장 now: today 기준, "MM-DD HH:mm")로 한 번 구한 같은 값을 notice.at, posEvents 시각, 감사 기록 at에 쓴다(BRW-004 AC33과 같은 규칙). (테스트 판단: Claude) (반영: AC33, 5장, EX18) |
| Q6 | [Resend notice]를 보거나 쓸 수 있는 역할은? 프로토타입은 역할 검사가 없어 Admin Portal 역할(ops, appr, co) 모두 가능하다. 그대로 두는가, ops로 제한하는가? 제한한다면 다른 역할에서 버튼을 숨기는가, 보이되 막는가? 권한 검사와 표시 조건 검사(AC22–AC25), 확인 시 재검사(Q7) 중 무엇을 먼저 보고 어떤 안내를 보이는가? — D8에서 정한 부분(권한 부분(판정 순서는 '거절 사유 판정 순서' 묶음)): (가) 모든 Admin 역할(ops, appr, co)에 허용한다(프로토타입). — D10에서 정한 부분(판정 순서 부분): 한 순서로 판정하고 첫 사유만 보인다: 권한 → 대상 상태 → 잠금 → 동시 변경 → 입력 검사. | D8대로 ops·appr·co 모두 버튼을 보고 실행하며, 막는 역할이 없으므로 숨기기·거절 처리는 두지 않는다. 판정은 D10 순서(권한 → 표시 조건(AC22~AC25) → 실행 시점 재검사(Q7))로 하고, 표시 조건이 맞지 않으면 버튼을 그리지 않는다(BRW-004와 같은 규칙). (테스트 판단: Claude) (반영: AC37, 6장) |
| Q7 | 모달을 연 뒤 [Apply now]를 누르기 전에 포지션이 상환되거나 표시 조건(AC22–AC25)이 사라지면, 확인 시 조건을 다시 검사해 거절하는가? 거절한다면 안내 문구와 모달 처리(닫기 또는 유지)는? 두 운영자가 같은 포지션을 동시에 확인하면 기록이 2건인가 1건인가? (프로토타입은 다시 검사하지 않는다) — D12에서 정한 부분(재검사 부분): (a) 실행 순간 상태·잠금·대상 존재를 다시 확인하고 어긋나면 바꾸지 않고 모달을 닫은 뒤 토스트 "Changed by another action. Try again."을 보인다. 기록하는 값은 실행 시점 값이다. 테스트는 데이터를 직접 바꿔 재현한다. | Apply now 때 D12대로 표시 조건(Active, debt > 0, AC22~AC25)을 다시 판정해 어긋나면 바꾸지 않고 모달을 닫은 뒤 "Changed by another action. Try again." 토스트를 보인다. 두 운영자가 차례로 확인해도 각 실행 시점에 조건이 맞으면 각각 기록해 2건이 된다(재발송 횟수 제한 없음, BRW-004와 같은 규칙). (테스트 판단: Claude) (반영: R9, AC40, AC41, 6장, EX16) |
| Q8 | 기획 문서는 "이 스펙은 재발송 요청과 기록까지 정한다"고 하지만 요청의 내용을 정하지 않는다. 재발송 요청에 담을 내용(예: 포지션 id, 알림 종류 `notice.t`, 대상 투자자, 사유)과 요청이 남는 곳(메일 발송 시스템 호출, 별도 요청 목록, 또는 이 레포에서는 사건 이력 · 감사 기록만)은 무엇인가? | 이 레포에서는 별도 요청 목록이나 발송 호출을 두지 않고, notice 갱신(D26: ok 참, at 현재 시각)과 사건 이력·감사 기록 한 건씩만 남긴다. 기록 내용은 포지션 id(target), 알림 종류(notice.t, 바꾸지 않음), 사유 문자열이다. (테스트 판단: Claude) (반영: R9, AC28, 2장, 5장, 0장) |
| Q9 | 본문 §5.3은 Position 목록 검색 필터(Position ID · Investor · Market · Grade · Status · Maturity Date)를 두지만 1단계 화면과 프로토타입의 Maturity 뷰에는 필터가 없다. Maturity 뷰에 필터를 두는가? 둔다면 어떤 필터인가? | 2단계로 보고 뺀다. (공통 결정 D44, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: 2장 제외, 0장. AC36이 이미 필터 없음을 판정) |
| Q10 | 정책 "오라클 지연 시 마지막 Grade 유지"는 (가) 지연 시작 시점의 Grade를 고정해 보이는 것(지연 중 만기가 지나거나 부채가 바뀌어도 Grade 불변, 마지막 Grade를 담을 필드 필요)인가, (나) 마지막 가격으로 계속 계산하는 것(지연 중 만기가 지나면 Liquidatable로 바뀜, AC24 버튼 표시도 바뀜)인가? 오라클 일시 정지(Paused)일 때도 같은가? | (가) 현재 저장 가격으로 계산하고 오라클 지연 배지를 함께 보인다. Paused·장외도 같은 규칙이고, Maturity·Liquidation 뷰에도 All 뷰와 같은 배지를 붙인다. (공통 결정 D25, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC42, 6장, EX14, 0장. 답의 기호 "(가)"는 이 질문의 (가)와 뜻이 달라 답의 내용대로 반영) |
| Q11 | 열 이름 표기: 본문 §5.2는 "Repayment Due", "Last Notice", 1단계 화면과 프로토타입은 "Repayment due", "Last notice"다. 어느 표기로 하는가? | 범위(그 요소가 1단계에 있는지)는 공통 문서 2장(1단계 화면에 없는 요소는 2단계)을 따른다. 1단계에 있는 요소의 동작·값이 본문과 프로토타입에서 다르면 본문을 따른다. (공통 결정 D1, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: R4, AC9, AC13~AC16, 2장, EX2, EX3, 0장) |
| Q12 | LTV와 단계값(`max`, `a1`, `a2`, LLTV) 비교의 부동소수 오차: 예) ACRED 가격 9.12, qty 1000, debt 4742.4면 LTV는 수학적으로 52%(= `a2`)지만 계산값이 51.99999999999999라 알림 단계 1이 되어 "Alert 2" 알림의 [Resend notice]가 숨는다. (가) 공통 계산 그대로 비교, (나) 정해진 자릿수로 반올림한 뒤 비교(자릿수 지정 필요, BRW-001 · BRW-004와 공통) 중 무엇인가? | B22를 API가 없는 화면 계산에도 적용한다. (다) 금액은 USDC 최소 단위(소수 6자리) 정수로 계산하고, 비율 경계는 곱셈으로 바꿔 정수끼리 비교한다(예: debt×100 ≥ value×LLTV). 반올림은 표시할 때 한 번만 한다. (공통 결정 D4, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC43, 6장, EX13. 소수 6자리를 넘는 평가액은 Q17로 올림) |
| Q13 | 행 이동과 행 안 버튼의 키보드 조작: 행을 탭 순서에 넣고 Enter(또는 Space)로 이동하는가, Position 칸을 링크로 두는가? [Resend notice]에 포커스가 있을 때 Enter가 행 이동을 일으키지 않아야 하는가? | (나) ID 칸을 링크로 둔다(Tab, Enter). 행 클릭은 마우스용 보조로 두고, 행 안 버튼의 클릭·Enter는 행 이동을 일으키지 않는다. (공통 결정 D21, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC10, AC20, AC21, 2장) |
| Q14 | 확인 처리 중 `notice` 갱신, 사건 이력 추가, 감사 기록 추가 중 일부만 성공하면 (가) 모두 되돌리는가, (나) 된 것만 남기는가? | (가) 반영 전에 대상을 모두 확인하고, 하나라도 없으면 아무것도 바꾸지 않는다. (공통 결정 D48, 테스트 판단: Claude, 루피 위임 2026-12-16) (반영: AC40, 6장) |
| Q15 | Memo 입력: 공백만 입력하면 (가) 프로토타입처럼 그대로 붙이는가("Other ·    "), (나) 앞뒤 공백을 지우고 비었으면 Memo 없음으로 보는가? 줄바꿈은 그대로 두는가 공백으로 바꾸는가? 길이 상한을 두는가, 두면 초과 시 자르는가 막는가? — D9에서 정한 부분(줄바꿈 및 길이 부분): 상한 500자(JS length), 입력 칸 maxlength로 더 입력하지 못하게 막는다. 줄바꿈은 공백 하나로 바꿔 저장한다. — D11에서 정한 부분(공백 부분): (나) 앞뒤 공백을 지우고 저장하며 공백만이면 빈 값으로 본다. 공백 범위는 JS trim() 기준, 가운데 공백은 그대로 둔다. | 문서대로: D11대로 Memo 앞뒤 공백을 trim()으로 지우고 비면 Memo 없음으로 보아 사유 문자열은 Reason code만 쓰며, D9대로 줄바꿈은 공백 하나로 바꾸고 maxlength 500자로 막는다(BRW-004 Q15와 같은 규칙). (테스트 판단: Claude) (반영: AC31, AC44, 6장, EX17) (Q22 답변으로 일부 철회) |
| Q16 | (답변 반영 중 확인) D-day 계산 기준: 이 스펙 4장 서두는 00-common §8 `dday`대로 (만기일 00:00 UTC − `today`)를 일 단위로 나눠 반올림한다. 기존 코드 `web/lib/dashboard.ts` `dday`는 `today`를 UTC 날짜로 내린 뒤 차이를 구하며(만기일 당일 0), BRW-001 Q10 답(공통 결정 D30, "기준 시각이 만기일 00:00 UTC 이상이면 만기 경과, 당일 D-0")과 같다. `today` 시각이 12:00 UTC 이후면 결과가 갈린다(예: `today` 2026-11-17T13:00Z, 만기 2026-11-24 → 반올림 6 "D-6", 날짜 차 7 "D-7"로 표시가 다르고, 만기 2026-11-25면 반올림 7은 목록에 포함 · 날짜 차 8은 제외). Maturity 뷰도 D30(UTC 날짜 차)을 따르는가? 현재 예시(`today` 08:00Z)는 두 방식의 값이 같다. | D30을 따른다. D-day는 `today`를 UTC 날짜로 내린 뒤 만기일과의 날짜 차로 구하고(기존 web/lib/dashboard.ts `dday`, BRW-001과 같은 규칙), 기준 시각이 만기일 00:00 UTC 이상이면 만기 경과, 당일 표시는 D-0이다. (공통 결정 D30, 테스트 판단: Claude) (반영: 4장 서두, R1, AC5, EX1, EX4~EX7, EX21, 6장, 0장) |
| Q17 | (Q12 답 반영 중) Q12 답은 "금액은 USDC 최소 단위(소수 6자리) 정수로 계산"이다. 담보 평가액(`qty` × `price`)은 소수 6자리를 넘을 수 있다(예: `qty` 1.5, `price` 9.123457 → 13.6851855). 이때 평가액을 (가) 자르거나 반올림하지 않은 정확한 값으로 비교하는가(BRW-001 Q20 답과 같음), (나) 소수 6자리로 맞춘 뒤 비교하는가(맞추는 방식 지정 필요)? | (가) 자르거나 반올림하지 않은 정확한 값으로 비교한다(BRW-001 Q20 답과 같음, 기존 web/lib/borrow.ts 계산을 그대로 쓴다). 반올림은 표시할 때 한 번만 한다. (테스트 판단: Claude) (반영: AC43, 6장) |
| Q18 | (검토 spec-review 3-1, spec-review-2 3-1) AC43은 `max`도 "수학적으로 같으면 이상 쪽"에 넣지만 기획 §5.4는 "Safe ≤ Max Borrow"(`gradeOf`는 `l>c.max`)다. LTV가 `max`와 정확히 같으면 Safe인가 Normal인가? | 기획 §5.4대로 Safe다. `max` 경계만 "초과"(debt × 100 > 평가액 × max)일 때 Normal이고, `a1`·`a2`·LLTV는 AC43대로 "이상" 쪽이다. 정확한 값 비교는 Q17 답과 같다. (테스트 판단: Claude) (반영: AC43, 6장, EX19) |
| Q19 | (검토 spec-review 4-1, spec-review-2 4-3) 만기일 당일(D-0) 행의 Grade와 D-day 강조는? D30을 따르면 당일이 만기 경과다. | D30과 BRW-001(기존 코드 `matured`)대로 만기일 당일(기준 시각 ≥ 만기일 00:00 UTC)은 만기 경과로 보아 Grade는 Liquidatable이고, D-day 칸은 "D-0"으로 보이며 만기 경과 행과 같은 강조를 쓴다. (공통 결정 D30, 테스트 판단: Claude) (반영: 4장 서두, R1, R5, AC5, AC17, AC18, EX6, EX21, 6장) |
| Q20 | (검토 spec-review 4-3, spec-review-2 4-5) 담보 평가액이 0이고 `debt` > 0이면 Grade와 알림 단계는? (AC23 "LTV 없음 → 단계 0"과 AC43 정수 비교 결과가 다르다) | D29대로 LTV를 무한대로 보아 Grade는 Liquidatable, 알림 단계는 가장 높은 단계(2)로 본다. LTV 칸은 "—"다(BRW-001과 같은 규칙). (공통 결정 D29, 테스트 판단: Claude) (반영: 4장 서두, AC23, AC45, 5.1, 6장, EX20. Maturity 뷰에는 LTV 칸이 없어 LTV 칸 표시는 반영할 곳이 없다) |
| Q21 | (검토 spec-review 4-4, spec-review-2 4-4) `debt` ≤ 0 행의 Repayment Due 표시는? 음수나 반올림 뒤 −0이면? | 1단계 입력 계약(Q1, D2)상 `debt`는 0 이상이며 음수는 범위 밖이다. `debt` 0이면 공통 금액 표시대로 보이고, 반올림 결과가 0이면 부호 없이 보인다(BRW-001 Q20과 같음). (테스트 판단: Claude) (반영: AC4, AC13, AC39, 5.1, 6장) |
| Q22 | (검토 spec-review 5-1, spec-review-2 5-1) AC44의 Memo maxlength 500·줄바꿈 처리는 FND-001 공통 모달 부품(한 줄 `<input type="text" id="rmemo">`, maxlength 없음)과 맞지 않는다. 어떻게 하는가? | 공통 부품과 그 처리를 그대로 쓴다: Memo는 FND-001 모달(한 줄 입력 `rmemo`, `applyReason`·`reasonText`의 trim() 뒤 "코드 · 메모" 결합)이 정리한 사유 문자열을 그대로 기록하고, BRW-002는 따로 정리 함수·자르기·maxlength를 두지 않는다. 500자 상한과 줄바꿈 처리(D9)는 공통 부품의 일이므로 이 스펙의 AC에서 빼고 공통 부품 변경 후보로 남긴다. EX17의 줄바꿈·500자 경우는 이 스펙에서 확인하지 않는다. (테스트 판단: Claude) [답 변경] (반영: AC44, EX17, 6장, 0장) |
| Q23 | (Q22 답 반영 중) Memo 정리 함수에서 500자 자르기와 `trim()`의 순서는? 예) 앞 공백 10자 + 글자 495자: (가) `trim()` 뒤 자르면 495자가 모두 남고, (나) 500자로 자른 뒤 `trim()`하면 490자만 남는다. 또 자른 결과의 끝이 공백이면 다시 지우는가? 줄바꿈 "\r\n"은 공백 하나인가 둘인가? | Q22 답 변경으로 이 스펙에는 정리 함수가 없어 해당하지 않는다. 정리는 FND-001 공통 부품의 trim()만 적용된다. (테스트 판단: Claude) (반영: AC44, 6장, 0장) |
| Q24 | (검토 spec-review 4-4, spec-review-2 4-3·4-4) 입력 계약의 소수 자릿수와 범위: `qty`·`price`·`debt`의 소수 자릿수와 음수 허용 여부 | BRW-001 Q23 답과 같이 5.1 앞단 보장에 더한다: `qty`, `price`, `debt`는 0 이상, 소수 6자리 이하의 유한한 수다. 이 화면은 계약 안의 값을 자르지 않고 정확히 계산한다(Q17). (테스트 판단: Claude) (반영: 5.1, 0장) |
| Q25 | (개발 · 검증 중, dev-notes "구현에서 정한 사항", 검증 변이 "나" web/app.ts:717 3건, 두 리포트 스펙 질문 1) [Resend notice]를 누른 순간(모달을 열기 전)에 대상 포지션이 없거나 표시 조건(`status` Active, `debt` > 0, AC22–AC25)이 맞지 않으면 어떻게 하는가? 스펙은 모달을 연 뒤의 재판정(AC40)만 정한다. 누르는 순간에도 판정하는가, 판정한다면 모달을 열지 않는지와 안내(예: AC40과 같은 토스트 "Changed by another action. Try again.")를 보이는지 정해 달라. (현재 구현: 누르는 순간 대상 존재와 `canResend`를 판정해, 어긋나면 모달을 열지 않고 토스트 없이 화면만 다시 그린다. 맞으면 모달을 연다. 테스트로 고정하지 않았다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC46, EX23, 6장, 0장) |
| Q26 | (개발 · 검증 중, dev-notes "구현에서 정한 사항", 검증 변이 "나" web/lib/borrow.ts:379, 두 리포트 스펙 질문 2) `notice.t`의 값 범위: "Alert 2x", "Alert 1.5", "Alert 1 "(끝 공백), "xAlert 1"처럼 "Alert n(n은 숫자)"에 딱 맞지 않는 값을 (가) 5.1 앞단 보장에 넣어(`notice.t`는 "D-n", "Alert n", "Liquidatable" 중 하나) 입력 계약 밖으로 볼 것인가, (나) AC23 · AC25의 판정 규칙을 더 정할 것인가? (나)라면 각 값의 버튼 유무를 정해 달라. AC25의 글자("Alert n"도 "Liquidatable"도 아님 → 버튼 있음)대로면 "Alert 2x"에도 버튼이 있어야 한다. (현재 구현: 프로토타입 `canResend`대로 `notice.t`가 `/^Alert \d/`에 맞으면 `Number(t.slice(6))`를 알림 단계와 비교한다. "Alert 2x" · "Alert 1.5x"처럼 숫자가 아니면 NaN이라 버튼 없음, "Alert 1 "은 "Alert 1"과 같이 봄, "xAlert 1"은 AC25대로 버튼 있음. 테스트로 고정하지 않았다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC23, AC25, EX22, 6장, 0장) |
| Q27 | (개발 중, dev-notes "구현에서 정한 사항") [Resend notice] 버튼의 고정 id 값은? CLAUDE.md 화면 규칙은 고정 id만 요구하고 스펙은 값을 정하지 않는다. (현재 구현: `brw-resend-<포지션 id>`. 모달을 닫은 뒤 포커스를 이 버튼으로 돌리는 데 쓴다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC47, 0장) |
| Q28 | (검증 · 정합 체크 중, 두 리포트 스펙 질문 1, 공통 기준 B13) AC46에서 [Resend notice]를 누른 순간 조건이 맞지 않아 화면을 다시 그리면, 키보드로 누른 버튼이 사라지거나 새 요소로 바뀌어 포커스가 문서 본문(`body`)으로 떨어진다. 이때 포커스를 어디에 두는가? 같은 id(`brw-resend-<포지션 id>`) 버튼이 다시 그린 표에 남아 있으면 그 버튼으로 돌리는가? 버튼이나 행이 사라졌으면 어디로 두는가(예: 그 행의 Position 링크, 카드 제목, 그대로 `body`)? (현재 구현: `web/app.ts` `registerAction(BRW_ACTIONS.resend, …)`가 `render()`만 하고 포커스를 되돌리지 않는다. 재현: Maturity 탭을 연 뒤 POS-0061 `debt`를 0으로 바꾸고 `#brw-resend-POS-0061`에 포커스를 둔 채 Enter → `document.activeElement`가 BODY. 테스트로 고정하지 않았다) | 다시 그린 뒤 같은 id(`brw-resend-<포지션 id>`) 버튼이 있으면 그 버튼에, 버튼이 없고 그 포지션 행이 남아 있으면 그 행의 Position 링크에 포커스를 둔다. 행도 사라졌으면 현재 구현대로 둔다(포커스를 옮기지 않음). AC47의 포커스 복귀와 같은 방식이다. (테스트 판단: Claude) (반영: AC46, AC48, EX24, 6장, 0장) |
| Q29 | (검토 spec-review 4-1, spec-review-2 4-1) AC40·AC46·AC48의 "대상 포지션"은 데이터 배열에 있는 포지션인가, Maturity 목록 대상(R1: Active, D-day 7 이하)인 포지션인가? 목록에서 빠졌지만 버튼 표시 조건은 맞는 행의 버튼을 누르면 모달을 여는가? (현재 구현: `web/app.ts`가 `positions.find`로 배열에서 찾고 `canResend`만 판정하므로 모달을 연다) | 현재 구현대로 (테스트 판단: Claude) (반영: AC40, AC46, AC49, EX25, 6장, 0장) |
