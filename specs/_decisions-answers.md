# 공통 결정 답

`/sdd-cloud`가 Slack 공통 결정 답을 옮겨 적는 표다. 이번 테스트는 루피가 판단을 Claude에게 맡겨(2026-12-16) Claude가 답을 적었다. 실제 개발 때는 루피가 검토한다.

| 결정 | 답 | 작성자 | 답 ts | 반영한 스펙 |
|---|---|---|---|---|
| D1 | 범위(그 요소가 1단계에 있는지)는 공통 문서 2장(1단계 화면에 없는 요소는 2단계)을 따른다. 1단계에 있는 요소의 동작·값이 본문과 프로토타입에서 다르면 본문을 따른다. | Claude (테스트 위임) | 없음 | APR-001, BRW-002, BRW-004, DASH-001, EARN-001, EARN-003, EARN-004, LPC-001, LPC-002, LPC-003, LPC-004, LPC-005, LPS-001, MKT-003, MKT-004, MKT-006, MKT-007 |
| D2 | (가) 앞단이 보장한다. 형식 검증 위치는 web/data/ 모듈 경계(나중에 백엔드 응답 스키마 검증)로 하고, 화면은 형식이 맞는 입력만 받는다. 화면 스펙에서 형식 이탈 처리는 범위 밖이다. | Claude (테스트 위임) | 없음 | APR-001, BRW-001, BRW-002, BRW-003, BRW-004, DASH-001, EARN-001, EARN-002, EARN-004, LPC-001, LPC-002, LPC-003, LPC-005, LPC-006, LPC-007, LPS-001, LPS-002, LST-001, LST-002, MKT-001, MKT-002, MKT-004, MKT-007 |
| D3 | (가) 결정 전까지 현재 예시 데이터·프로토타입 값과 문구로 1단계를 개발한다. | Claude (테스트 위임) | 없음 | BRW-001, BRW-004, DASH-001, EARN-001, EARN-003, LPC-002, LPC-003, LPC-004, LPC-007, LPS-002, LST-001, MKT-001, MKT-002, MKT-004, MKT-005, MKT-006 |
| D4 | B22를 API가 없는 화면 계산에도 적용한다. (다) 금액은 USDC 최소 단위(소수 6자리) 정수로 계산하고, 비율 경계는 곱셈으로 바꿔 정수끼리 비교한다(예: debt×100 ≥ value×LLTV). 반올림은 표시할 때 한 번만 한다. | Claude (테스트 위임) | 없음 | BRW-001, BRW-002, BRW-003, BRW-004, DASH-001, EARN-001, LPC-001, LPC-002, LPC-003, LPC-004, LPC-005, LPC-006, LPC-007, LPS-001, MKT-001, MKT-007 |
| D5 | FND-001 공통 모달 부품을 따른다. Esc로 닫고(Cancel과 같은 결과) 바깥 클릭으로는 닫지 않는다. 열 때 첫 입력 칸(없으면 첫 버튼)에 포커스, Tab 포커스는 모달 안에 가두고, 닫으면 연 버튼으로 포커스를 돌린다. 입력 칸 Enter는 아무 동작 없음, IME 조합 중 Enter는 무시한다. | Claude (테스트 위임) | 없음 | APR-002, BRW-004, EARN-003, EARN-004, FND-001, LPC-002, LPC-003, LPC-007, LPS-001, LPS-002, LST-002, LST-003, MKT-003, MKT-005, MKT-006 |
| D6 | (가) disabled 속성. 비활성 이유가 있으면 옆에 짧은 글자(예: Pending)를 함께 보여 색만으로 구분하지 않는다. | Claude (테스트 위임) | 없음 | APR-002, EARN-001, EARN-002, EARN-003, EARN-004, FND-001, LPC-003, LPC-004, LPC-007, LPS-002, LST-001, LST-003, MKT-001, MKT-003, MKT-004, MKT-006 |
| D7 | (가) 메모리에만 둔다(새로 고침하면 예시 데이터 초기값). 열린 모달은 새로 고침·화면 주소 변경 때 닫는다. | Claude (테스트 위임) | 없음 | APR-002, BRW-004, EARN-002, EARN-003, EARN-004, FND-001, LPC-002, LPC-007, LPS-001, LPS-002, LST-002, LST-003, MKT-002, MKT-003, MKT-006 |
| D8 | (가) 모든 Admin 역할(ops, appr, co)에 허용한다(프로토타입). | Claude (테스트 위임) | 없음 | BRW-002, BRW-004, EARN-001, EARN-002, EARN-003, EARN-004, LPS-001, LPS-002, LST-002, LST-003, MKT-002, MKT-003, MKT-005, MKT-006, MKT-007 |
| D9 | 상한 500자(JS length), 입력 칸 maxlength로 더 입력하지 못하게 막는다. 줄바꿈은 공백 하나로 바꿔 저장한다. | Claude (테스트 위임) | 없음 | APR-002, BRW-001, BRW-002, BRW-004, EARN-001, EARN-002, EARN-003, EARN-004, LPS-001, LPS-002, LST-002, LST-003, MKT-002, MKT-005 |
| D10 | 한 순서로 판정하고 첫 사유만 보인다: 권한 → 대상 상태 → 잠금 → 동시 변경 → 입력 검사. | Claude (테스트 위임) | 없음 | BRW-002, BRW-004, EARN-002, EARN-003, LPS-001, LPS-002, LST-003, MKT-002, MKT-005, MKT-006 |
| D11 | (나) 앞뒤 공백을 지우고 저장하며 공백만이면 빈 값으로 본다. 공백 범위는 JS trim() 기준, 가운데 공백은 그대로 둔다. | Claude (테스트 위임) | 없음 | BRW-002, BRW-004, EARN-002, EARN-003, EARN-004, FND-001, LPS-002, LST-003, MKT-005, MKT-006 |
| D12 | (a) 실행 순간 상태·잠금·대상 존재를 다시 확인하고 어긋나면 바꾸지 않고 모달을 닫은 뒤 토스트 "Changed by another action. Try again."을 보인다. 기록하는 값은 실행 시점 값이다. 테스트는 데이터를 직접 바꿔 재현한다. | Claude (테스트 위임) | 없음 | APR-002, BRW-002, BRW-004, EARN-002, EARN-004, LPC-002, LPC-004, LPC-005, LPC-007, LPS-001, LST-002, MKT-002 |
| D13 | (a)+(b) 첫 누름에서 버튼을 비활성으로 두고 모달을 닫아 한 번만 반영한다. 요청은 한 건, seq.req는 1만 증가한다. | Claude (테스트 위임) | 없음 | APR-002, EARN-001, EARN-002, FND-001, LPC-002, LPC-004, LPS-001, LPS-002, MKT-002, MKT-006 |
| D14 | fmt(toLocaleString) 반올림을 그대로 쓴다. 음수 0은 0으로 보인다("0.0%", "0.00"). | Claude (테스트 위임) | 없음 | BRW-001, BRW-004, LPC-003, LPC-004, LPC-005, LPC-006, LPC-007, LST-001, LST-002, MKT-007 |
| D15 | (나) 메뉴를 누르면 필터·선택을 초기화하고, 주소에 담긴 탭만 복원한다. | Claude (테스트 위임) | 없음 | APR-001, BRW-001, BRW-004, EARN-001, EARN-004, FND-001, LPC-002, MKT-001, MKT-004 |
| D16 | (나)+(다) 대상 화면으로 가는 버튼·행은 주소 이동까지만 하고(대상이 없으면 FND-001의 "Not built yet."), 대상 스펙의 모달은 열지 않는다. 이 스펙의 AC는 이동 요청까지만 판정하고 나머지는 대상 스펙에서 판정한다. | Claude (테스트 위임) | 없음 | BRW-001, EARN-001, EARN-002, LPS-001, LST-001, MKT-001, MKT-004, MKT-007 |
| D17 | (가) 없는 탭이면 첫 탭을 열고 주소를 고친다(이력에 남기지 않음). 대소문자는 구분한다. 탭을 바꾸면 주소에 반영하되 브라우저 이력은 바꿔 쓴다(replace). | Claude (테스트 위임) | 없음 | BRW-001, BRW-004, EARN-004, FND-001, MKT-001, MKT-007 |
| D18 | (가)+(나) 토글은 role="switch"와 aria-checked에 보이는 글자 On/Off를 더한다. 보기 선택 버튼·칩은 aria-pressed를 쓴다. 선택된 칩을 다시 눌러도 선택을 유지한다. | Claude (테스트 위임) | 없음 | EARN-001, EARN-002, LPC-002, LPC-003, LPC-004, MKT-001, MKT-002 |
| D19 | 모두 한 표에 그린다(1단계). 제목 건수는 필터 뒤 보이는 건수다. | Claude (테스트 위임) | 없음 | APR-001, BRW-001, EARN-001, EARN-004, FND-001, LPC-002, LPS-001, MKT-007 |
| D20 | (a) 막지 않고 승인자가 확인한다(프로토타입). | Claude (테스트 위임) | 없음 | EARN-003, LPS-001, LPS-002, LST-003, MKT-003, MKT-005, MKT-006 |
| D21 | (나) ID 칸을 링크로 둔다(Tab, Enter). 행 클릭은 마우스용 보조로 두고, 행 안 버튼의 클릭·Enter는 행 이동을 일으키지 않는다. | Claude (테스트 위임) | 없음 | APR-001, BRW-001, BRW-002, BRW-003, EARN-001, MKT-001, MKT-004 |
| D22 | (가) 빈 칸으로 연다. 데이터에 기본값이 있는 칸은 (다) 데이터 값을 넣는다(예: Min Deposit은 globals.minLend). | Claude (테스트 위임) | 없음 | EARN-003, LPC-003, LPC-007, LST-003, MKT-003, MKT-005, MKT-006 |
| D23 | (a) 입력할 때마다 반영한다. IME 조합 중에는 판정을 미루고 compositionend 뒤 판정한다. 누르는 순간 현재 값으로 한 번 더 판정한다. | Claude (테스트 위임) | 없음 | APR-002, LPC-003, LPC-004, LPC-007, LPS-002, LST-002, MKT-006 |
| D24 | (a) 모달을 닫는다. | Claude (테스트 위임) | 없음 | APR-002, FND-001, LPC-007, LPS-001, LPS-002, LST-003, MKT-006 |
| D25 | (가) 현재 저장 가격으로 계산하고 오라클 지연 배지를 함께 보인다. Paused·장외도 같은 규칙이고, Maturity·Liquidation 뷰에도 All 뷰와 같은 배지를 붙인다. | Claude (테스트 위임) | 없음 | BRW-001, BRW-002, BRW-003, BRW-004, DASH-001, MKT-007 |
| D26 | 누르면 즉시 성공(Confirmed, Sent)으로 반영한다(프로토타입). 실패 모의는 1단계 범위 밖이다. | Claude (테스트 위임) | 없음 | BRW-002, BRW-004, LPC-002, LPC-004, LPC-005, LPC-007, MKT-005 |
| D27 | (가) FND-001 공통 부품·토큰으로 추가한다. 기존 토큰에 대응시킬 수 있으면 대응시키고, 없으면 새 토큰을 라이트·다크 둘 다 더한다. | Claude (테스트 위임) | 없음 | APR-001, BRW-003, BRW-004, LPC-001, LPC-003, LPC-004, MKT-001 |
| D28 | (가) 말줄임으로 보이고 title 속성으로 전체 값을 보인다. 표는 .table-wrap 규칙으로 충분하다. 메뉴 숫자는 99+로 줄인다. | Claude (테스트 위임) | 없음 | APR-001, BRW-001, FND-001, LPS-001, LST-003, MKT-002 |
| D29 | (나) LTV를 무한대로 보고 Liquidatable로 본다. LTV·청산가 칸은 "—"로 보인다. | Claude (테스트 위임) | 없음 | BRW-001, BRW-003, BRW-004, DASH-001 |
| D30 | (나) 기준 시각이 만기일 00:00 UTC 이상이면 만기 경과로 본다. 만기일 당일 D-day 표시는 D-0이다. 기준 시간대는 UTC다. | Claude (테스트 위임) | 없음 | BRW-001, BRW-003, DASH-001, LPC-002, MKT-002, MKT-007 |
| D31 | (나) 상세 자리에 "... not found" 안내와 목록으로 돌아가는 버튼을 보인다. lp 역할 규칙(R4)을 먼저 적용한다. | Claude (테스트 위임) | 없음 | APR-002, BRW-004, EARN-004, FND-001, MKT-007 |
| D32 | 스펙에 [추정]으로 적힌 id는 그대로 확정한다. 스펙에 없는 id는 구현자가 정하고 dev-notes에 적으며 검증은 구현에 맞춘다. | Claude (테스트 위임) | 없음 | APR-002, DASH-001, LPC-002, LPC-004, LPC-005, MKT-003 |
| D33 | (나) 입력 칸은 다시 그리지 않고 결과 영역만 바꾼다. 조합 중에는 거르지 않고 compositionend 뒤에 거른다. 선택 상자 변경 뒤에는 표만 다시 그려 포커스가 그대로 남는다. | Claude (테스트 위임) | 없음 | BRW-001, EARN-001, EARN-004, FND-001, MKT-001 |
| D34 | 토스트("CSV exported")만 보인다(프로토타입). 실제 파일 생성은 1단계 범위 밖이다. | Claude (테스트 위임) | 없음 | BRW-001, EARN-001, EARN-004, LPS-001 |
| D35 | (a) 글자나 배지를 더한다. 선택 행은 막대+배경과 aria-selected로 보인다. | Claude (테스트 위임) | 없음 | APR-002, BRW-004, EARN-001, LPC-001, MKT-004 |
| D36 | (가) 입력값을 유지한다. | Claude (테스트 위임) | 없음 | EARN-003, LPC-003, LPC-004, MKT-005, MKT-006 |
| D37 | FND-001 표 부품의 빈 표 표시("No results")를 따른다. | Claude (테스트 위임) | 없음 | EARN-001, EARN-004, LPS-001, LPS-002, MKT-004 |
| D38 | (c) 2단계 검증 결과를 설명하는 도움말은 1단계에서 없앤다. | Claude (테스트 위임) | 없음 | EARN-003, LST-002, MKT-003, MKT-006 |
| D39 | 넣지 않는다(공통 문서 2장, 6장 MANCK). "Auto checks re-run now" 카드도 두지 않는다. 저장 검사(settingsCheck) 실패 때 승인을 막는 것은 둔다. | Claude (테스트 위임) | 없음 | APR-002, MKT-006 |
| D40 | USDC 소수 6자리까지 허용하고, 넘는 입력은 오류로 거절한다. | Claude (테스트 위임) | 없음 | LPC-003, LPC-004, LPC-007, LST-002 |
| D41 | (a) 허용하고 승인자가 확인한다(프로토타입). | Claude (테스트 위임) | 없음 | EARN-003, EARN-004, LPS-002, MKT-006 |
| D42 | 순서 검사에 더해, LTV 단계는 0 초과 100 미만, 최소 금액은 0 초과를 검사하고 어긋나면 settingsCheck가 실패 문구를 돌려준다. | Claude (테스트 위임) | 없음 | LST-001, LST-002, LST-003 |
| D43 | 빈 값, 0, 음수, 숫자가 아닌 값(2e4, 020000 포함)은 거절하고 "Enter a positive amount"를 보인다. 소수는 USDC 6자리까지 허용한다. summary에는 숫자로 바꾼 값을 fmt 천 단위로 쓴다. 상한은 없다. | Claude (테스트 위임) | 없음 | EARN-003, EARN-004 |
| D44 | 2단계로 보고 뺀다. | Claude (테스트 위임) | 없음 | BRW-001, BRW-002, BRW-003 |
| D45 | A안(LPC-003)을 개발해 [Post offer]에 연결한다. B안(LPC-004)은 이번에 개발하지 않는다. | Claude (테스트 위임) | 없음 | LPC-002, LPC-003, LPC-004 |
| D46 | 지갑 잔액 부족만 사유로 본다(프로토타입 lpUnfill). | Claude (테스트 위임) | 없음 | LPC-002, LPC-003, LPC-004 |
| D47 | 목록 스펙(EARN-001, MKT-001)이 토글 모양과 잠금 표시를 만든다. 토글 스펙 구현 전에는 비활성 스위치에 On/Off 글자를 보인다. 잠기면 disabled에 "Pending" 글자를 칸마다 한 번 보이고, 요청 번호는 보이지 않는다. | Claude (테스트 위임) | 없음 | EARN-001, EARN-002, MKT-001 |
| D48 | (가) 반영 전에 대상을 모두 확인하고, 하나라도 없으면 아무것도 바꾸지 않는다. | Claude (테스트 위임) | 없음 | APR-002, BRW-002, BRW-004 |
| D49 | 저장된 order.st를 그대로 쓴다(프로토타입). | Claude (테스트 위임) | 없음 | LPC-002, LPC-003, LPC-004 |
| D50 | 두지 않는다(프로토타입, 즉시 Cancelled). | Claude (테스트 위임) | 없음 | LPC-002, LPC-003 |
| D51 | (나) 입력을 고치면 읽은 결과를 지우고 제출을 비활성으로 돌린다. | Claude (테스트 위임) | 없음 | EARN-003, MKT-003, MKT-006 |
| D52 | (나) fmt(n, 0)으로 쓴다(1,234). | Claude (테스트 위임) | 없음 | APR-001, DASH-001, MKT-004 |
| D53 | (가) 반영 직후 다시 그려 필터를 적용한다. 다시 그린 뒤 검색어와 선택값은 유지한다. | Claude (테스트 위임) | 없음 | EARN-002, LPS-001, MKT-002 |
| D54 | (나) 전체 주소가 같아야 일치로 본다. 대소문자는 무시한다. 예시 데이터의 줄인 표기는 문자열 그대로 비교한다. | Claude (테스트 위임) | 없음 | LST-001, LST-002, MKT-003 |
| D55 | (나) 명단 하나(모든 Liquidator 게이트에 같은 명단). 공통 문서 2장을 따른다. | Claude (테스트 위임) | 없음 | MKT-004, MKT-005 |
| D56 | (b) 선택은 되지만 제출을 막고 "KYB not completed"를 보인다. | Claude (테스트 위임) | 없음 | LPS-002, MKT-005 |
| D57 | 넣는다(프로토타입, 본문 C). | Claude (테스트 위임) | 없음 | LST-001, LST-002 |
| D58 | (다) 보이되 Active가 아니면 비활성으로 둔다. | Claude (테스트 위임) | 없음 | MKT-002, MKT-007 |
| D59 | 이번 범위에서 뺀다. | Claude (테스트 위임) | 없음 | LPC-003, LPC-004 |
| D60 | 1단계에는 두지 않는다(대출 한도는 2단계). | Claude (테스트 위임) | 없음 | LST-001, LST-002 |
| D61 | step을 0.01로 바꾼다. 범위만 검사한다. | Claude (테스트 위임) | 없음 | LPC-003, LPC-004 |
| D62 | Amount > 0을 별도 오류로 검사한다. | Claude (테스트 위임) | 없음 | LPC-003, LPC-004 |
| D63 | 마켓 id 기준으로 다루고, 같은 표시 이름이 둘 이상이면 이름 뒤에 마켓 id를 덧붙여 구분한다. | Claude (테스트 위임) | 없음 | BRW-001, LPC-005 |
| D64 | 두지 않는다(프로토타입). | Claude (테스트 위임) | 없음 | MKT-004, MKT-005 |
| D65 | 모든 마켓 공통 상수로 web/data/에 둔다. | Claude (테스트 위임) | 없음 | MKT-003, MKT-007 |
| D66 | payload에 curator·alloc을 더한다. id는 기존 볼트 id의 다음 번호(VLT-xxx)로 채번하고, newDep true, status Active, tvl 0으로 시작한다. | Claude (테스트 위임) | 없음 | APR-002, EARN-003 |
| D67 | (나) 기준 시각 + n×24시간이 만기 시각(만기일 00:00 UTC) 이전일 때만 그 칩을 허용한다. | Claude (테스트 위임) | 없음 | LPC-003, LPC-004 |
| D68 | (나) 오류 배너를 보이고 예상 표 값은 "—"로 보인다. | Claude (테스트 위임) | 없음 | LPC-003, LPC-004 |
