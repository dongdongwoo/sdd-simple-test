# 스펙 31개 대조 점검 결과

- 대상: 스펙 31개의 머리, "2. 범위", "5. 인터페이스·데이터 변경" 절와 공통 문서 00-common.md, 의심 지점은 스펙 원문 해당 절을 열어 확인했다.
- 판정 기준: 구현이 갈리거나 검증이 충돌하는 것만 올렸다. 어느 쪽이 맞는지는 정하지 않았다.
- "확정 대 질문"은 한쪽은 AC나 R로 정했고 다른 쪽은 미결 질문으로 남긴 경우다.

## 요약

불일치 35건이다.

| 종류 | 건수 |
|---|---|
| 다르게 정함 | 20 |
| 이름 충돌 | 0 |
| 소유 겹침 | 5 |
| 소유 공백 | 6 |
| 선행 관계 | 4 |

가장 먼저 볼 것 5건

1. 1번과 2번. 수수료 수령 주소 일치 규칙이 다르다. LST-001은 주소 전체 비교, LST-002는 앞 6자 `treasuryOf`로 입력을 등록 지갑 주소로 바꿔 넣는다. 앞 6자만 같은 주소를 LST-001은 거절하고 LST-002는 등록 지갑으로 바꿔 통과시킨다.
2. 13번. 담보 제거 모달이 보이는 영향 마켓 수(LST-003, 그 담보의 모든 마켓)와 승인 때 실제로 차단되는 마켓(APR-002, 저장 상태 Active만)이 다르다. 예시 데이터 ACRED에서 모달 숫자와 실제 차단 수가 다르다.
3. 8번과 9번. 오퍼 만료와 Unfillable 판정이 LPC-002, LPC-003, LPC-004에서 셋 다 다르다. LPC-004는 "LPC-002와 같은 규칙"이라고 적었지만 LPC-002는 만료를 계산하지 않고 Enter Gate 사유도 넣지 않는다.
4. 6번. Exposed 재활성화 요청의 `payload.kind`를 APR-002는 "vexp"로 정했고 EARN-002는 Q2로 남겼다. 값이 다르면 승인해도 볼트가 바뀌지 않는다.
5. 17번, 30번, 32번. 요청 생성 함수 `newReq`와 시각 함수 `now`의 제공 주체를 스펙마다 다르게 적었다. EARN-004는 `newReq`를 FND-001이 준다고 보고 APR-002를 선행 스펙에 두지 않는다. `now`는 FND-001 함수 목록에 없다.

## 불일치 표

| 번호 | 종류 | 관련 스펙과 위치 | 한쪽 내용 | 다른 쪽 내용 | 영향 |
|---|---|---|---|---|---|
| 1 | 다르게 정함 | LST-001의 0장, AC17, AC25, EX28, EX29, Q8 | 수수료 수령 주소가 등록 지갑인지는 주소 전체를 대소문자 무시로 비교해 판정한다. 앞 6자만 같으면 등록 지갑이 아니다(확정, Q8은 확인 요청). | LST-002는 AC9에서 공통 `treasuryOf`(앞 6자 `AMATCH`)로 지갑을 찾고, Q6으로 질문한다. 0장에 "settingsCheck도 같은 treasuryOf를 쓴다"고 전제했다. | 같은 입력 "0x7d1e…0000"을 LST-001 settingsCheck는 실패로, LST-002 모달은 Wallet 1 주소로 바꿔 통과로 처리한다. LST-002의 전제가 LST-001 확정 내용과 맞지 않는다. |
| 2 | 다르게 정함 | LST-002의 AC9와 EX14, LST-001의 AC25 | LST-002는 앞 6자가 맞는 입력을 등록 지갑의 `addr`로 바꿔 payload `g.feeTo`에 넣는다. | LST-001과 APR-002(승인 시 settingsCheck 재실행)는 payload `feeTo`를 전체 비교로 검사한다. | LST-002의 바꿔 넣기 때문에 LST-001의 전체 비교 규칙이 모달 경로에서는 작동하지 않는다. 1번과 함께 정해야 한다. |
| 3 | 다르게 정함 | BRW-004의 AC33, BRW-002의 AC28과 Q4 | 재발송 [Apply now] 뒤 `notice.ok`를 true, `notice.at`을 현재 시각으로 바꾼다(확정). | BRW-002는 `notice` 갱신 여부를 Q4로 남겼다. | 같은 포지션을 Maturity 뷰와 Position Detail에서 재발송한 결과가 다르게 구현될 수 있다. 두 스펙의 E2E 기대값이 충돌한다. |
| 4 | 다르게 정함 | BRW-004의 AC8, BRW-002의 AC4, AC25, Q2 | Active가 아니거나 `debt`가 0 이하이면 [Resend notice]를 숨긴다(확정). | BRW-002는 Active이고 `debt` ≤ 0인 포지션을 목록에 넣을지 Q2로 남겼다. 넣으면 AC25에 따라 만기 알림 행에 버튼이 보인다. | Q2 답이 "넣는다"이면 같은 포지션에 목록은 버튼을 보이고 상세는 숨긴다. |
| 5 | 다르게 정함 | EARN-002의 R2와 AC6, EARN-004의 AC7과 Q2 | `newDep`이 false일 때 상세 버튼 글자는 "Reopen"이다(확정). | EARN-004는 "Reopen"과 "Reopen new deposits" 중 무엇인지 Q2로 남겼다. | 같은 버튼 글자를 두 스펙이 따로 판정한다. EARN-004 답이 다르면 EARN-002 EX6이 깨진다. |
| 6 | 다르게 정함 | APR-002의 5.2와 AC26, EARN-002의 5장 payload와 Q2 | `toggle_on`의 Exposed 볼트 값은 `kind` "vexp"다(확정). | EARN-002는 Exposed 켜기 요청의 `kind` 값을 Q2로 남겼다. | 값이 다르면 승인해도 볼트 `exposed`가 바뀌지 않는다. EARN-002 EX11은 kind를 비워 둔 채 판정한다. |
| 7 | 다르게 정함 | MKT-002의 AC18, MKT-007의 AC15, EARN-004의 Q14, EARN-002의 Q12, MKT-004의 Q9, FND-001의 Q19 | Market 토글과 Detail 버튼의 잠금은 `disabled` 속성으로 한다(MKT-002, MKT-007 확정). | Earn 잠금(EARN-002, EARN-004), Gates [Retry sync](MKT-004), 공통 비활성 표현(FND-001)은 `disabled`와 `aria-disabled` 중 무엇인지 질문으로 남겼다. | 공통 답이 `aria-disabled`이면 MKT-002 AC18("Tab 포커스가 가지 않는다")과 충돌한다. 같은 성격의 잠금이 화면마다 다르게 구현될 수 있다. |
| 8 | 다르게 정함 | LPC-004의 R3, AC8, Q10, LPC-002의 E12와 Q4, LPC-003의 AC3 | LPC-004는 `st`가 Open이어도 유효 기간이 지난 내 오퍼를 참고 금리 후보에서 뺀다(본문 우선으로 확정, Q10은 확인 요청). | LPC-002는 만료를 계산할지 Q4로 남겼고 지금은 저장된 `order.st`를 그대로 보인다. LPC-003 AC3은 저장된 `st`만으로 내 오퍼를 넣는다. | 만료일이 지난 Open 오퍼가 Offers 목록과 A안 목록에는 열린 오퍼로, B안에서는 빠진 오퍼로 나온다. LPC-004 R3의 "LPC-002와 같은 규칙" 문장이 사실과 다르다. |
| 9 | 다르게 정함 | LPC-004의 R3, AC8, Q9, LPC-002의 R8, AC17, Q6, LPC-003의 AC3 | LPC-004는 내 기관이 Enter Gate 밖이면 Unfillable로 보고 후보에서 뺀다(본문 우선으로 확정). | LPC-002는 지갑 잔액 부족만 Unfillable로 표시하고 Enter Gate 사유는 Q6 답 전까지 넣지 않는다. LPC-003은 잔액만 본다. | Unfillable 판정 함수가 화면마다 다르게 구현된다. B안 후보와 Offers 화면의 Unfillable 배지가 서로 다른 오퍼를 가리킬 수 있다. |
| 10 | 다르게 정함 | LPC-006의 0장과 Q5, LPC-002의 AC17과 AC19 | Wallet 화면 경고는 열린 오퍼 잔량 합계와 잔액을 비교한다(LPC-006, LPC-007도 `lpUnf` 합계 사용). | Offers 화면 Unfillable은 오퍼마다 잔량과 잔액을 따로 비교하고 합하지 않는다(확정). | 잔액 300,000에 잔량 200,000 오퍼 2건이면 Wallet은 부족 경고를, Offers는 Unfillable 없음을 보인다. LPC-006은 Q5로 질문, LPC-002는 확정이다. |
| 11 | 다르게 정함 | DASH-001의 AC3, AC5, Q4, EARN-001의 AC2, AC4, Q3, Q13 | Dashboard Liquidity warnings는 `avail ÷ tvl` < 0.1로 고정한다. `tvl`이 0인 볼트는 Q4로 남겼다. | EARN-001은 경고선을 Q3(설정값 가능)으로 남기고, `tvl`이 0인 볼트는 세지 않는다고 확정했다. TVL로 쓸 필드도 Q13(`dapAmt` 가능)이다. | 같은 이름의 요약 값(Liquidity warnings, TVL)이 Dashboard와 Vault List에서 다른 수가 될 수 있다. |
| 12 | 다르게 정함 | DASH-001의 AC9, LPS-001의 0장, AC4, Q9 | Dashboard LP supplied는 `lps` 모든 행 중 `st`가 Active인 행의 `sup` 합이다(확정). | LPS-001 Lending (active)는 `lpList`에 있는 LP의 행 중 `st`가 Active 또는 Matured인 행의 `sup` 합이다(본문 우선으로 확정, Q9는 확인 요청). | 예시 데이터에서 LPS-001은 USDC 4.00M, Dashboard는 Active만이라 다른 값이다. 같은 "LP 공급 총액"을 두 화면이 다르게 보인다. |
| 13 | 다르게 정함 | LST-003의 0장, AC14, Q8, APR-002의 AC35와 EX14 | Remove 모달 배너의 n은 `col`이 그 담보인 모든 마켓 수다. 저장 상태, 만기 경과와 무관하다(확정, Q8은 확인 요청). | 승인 반영은 `col`이 그 담보이고 저장 `status`가 Active인 마켓만 `blocked`를 true로 바꾼다. EX14에서 ACRED는 4개만 바뀌고 MKT-0909, MKT-0612는 그대로다. | 모달이 "n market(s) switch to New Borrow Blocked"라고 보인 수와 실제로 차단되는 수가 다르다. |
| 14 | 다르게 정함 | MKT-004의 5.1, EARN-004의 5.1과 Q8, EARN-003의 5장 `payload.vg` | MKT-004는 볼트 `vg`가 null이면 어느 게이트도 쓰지 않는 볼트로 본다(확정). | EARN-004는 `vg`가 null일 때의 Vault gate 표시를 Q8로 남겼다. EARN-003은 `CHAIN`의 `vg` null을 그대로 payload에 넣고 APR-002 AC27이 그대로 볼트에 넣는다. | `vg` null 볼트가 등록되면 Gates 탭 Used by와 Vault Detail의 Vault gate 표시가 서로 다른 기준으로 구현된다. |
| 15 | 다르게 정함 | EARN-003의 5장 `at`, LST-003의 5장, LPS-001의 5장, LPC-005의 5장, LPC-007의 AC24, BRW-004의 5장 대 FND-001의 Q7, APR-002의 Q5, BRW-002의 Q5, LPC-004의 Q15 | 시각은 공통 `now()`로 기준 시각 + 실제 시각의 시 안 경과분, "MM-DD HH:mm" UTC로 확정해 AC와 예시에 썼다. | 감사 기록 함수를 맡은 FND-001과 요청 생성을 맡은 APR-002, BRW-002, LPC-004는 시각 기준과 형식을 질문으로 남겼다. | FND-001 Q7 답이 다르면 확정 쪽 스펙의 AC와 예시가 함께 깨진다. |
| 16 | 다르게 정함 | MKT-002의 0장과 선행 스펙 절, FND-001의 R16과 Q13 | MKT-002는 FND-001 모달 틀이 Esc 닫기와 포커스 이동을 제공한다고 본다. | FND-001 R16은 ✕, 바깥 누르기, 화면 이동으로만 닫는다고 정했고 Esc와 포커스는 Q13으로 남겼다. | MKT-002 키보드 검증이 FND-001에 없는 동작에 기댄다. |
| 17 | 다르게 정함 | APR-002의 2장과 5.3, FND-001의 2장 제외, LPS-002의 2장, APR-001의 2장 대 EARN-002의 0장, EARN-004의 2장 제외, MKT-005의 2장 제외 | `newReq`는 APR-002가 `web/lib/requests.js`에서 제공한다. FND-001은 범위에서 뺐다. | EARN-002는 "요청 번호 채번 방식"을, EARN-004는 "요청 생성 함수"를, MKT-005는 `newReq`를 FND-001이 제공한다고 적었다. | 구현 순서와 import 경로가 갈린다. 30번 선행 관계 누락과 이어진다. |
| 18 | 다르게 정함 | MKT-005의 5장 `gates[]`, 2장 제외, APR-002의 AC29와 AC30, MKT-006의 5.3, MKT-004의 5.2 | MKT-005는 `initial`을 MKT-006이 켜고, 초기 적재 시작도 MKT-006 범위라고 적었다. | APR-002 AC29가 게이트 등록 승인 때 `initial`을 true로, AC30이 초기 적재 행을 만든다. MKT-006은 요청만 만들고 `initial`을 다루지 않는다. MKT-004는 넣는 쪽을 정하지 않았다. | MKT-005가 가정한 제공 주체가 실제로는 APR-002다. MKT-005 검증 데이터 준비(AC33, AC34)가 잘못된 스펙에 기댈 수 있다. |
| 19 | 다르게 정함 | APR-002의 AC36과 AC37, MKT-004의 0장과 Q3, MKT-005의 Q13, 공통 문서 2장 | APR-002는 청산자 추가와 해제를 `payload.gate`(없으면 LG-01) 기준으로 게이트별 반영한다(확정, 질문 없음). | MKT-004와 MKT-005는 공통 문서 2장이 게이트별 청산자 명단을 2단계로 둔 것과 어긋난다며 게이트별 처리 자체를 질문으로 남겼다. | 질문 답이 "1단계는 게이트 구분 없음"이면 APR-002 반영 규칙과 화면 판정이 갈린다. |
| 20 | 소유 겹침 | APR-002의 5.4, MKT-004의 5.2 | APR-002가 `gates[].initial` 필드 추가를 자기 표에 적고 승인 때 `base` 0도 쓴다. | MKT-004도 `initial`과 `base` 필드 추가를 자기 표에 적었다(`EG-01` base 211). | 같은 데이터 필드 추가를 두 스펙이 각자 정한다. 예시 데이터 수정이 두 번 일어나거나 서로 다른 기본값이 들어갈 수 있다. |
| 21 | 소유 겹침 | EARN-002의 R2, R8, AC5, AC27, EARN-004의 AC6, AC7, AC9 | EARN-002가 상세 머리 버튼의 글자와 잠금을 정한다. | EARN-004도 같은 버튼의 글자와 잠금(`disabled`)을 정한다. | 지금 내용은 대부분 같지만 5번처럼 한쪽만 바뀌면 판정이 갈린다. 공통 문서 3장 경계 규칙상 한 스펙이 맡아야 한다. |
| 22 | 소유 겹침 | MKT-002의 AC4와 AC18, MKT-007의 R5, AC13, AC14, AC15 | MKT-002가 Detail 머리 버튼의 글자와 잠금을 정한다. | MKT-007도 같은 버튼의 글자, 잠금, 표시 상태를 정한다. | 표시 상태는 이미 갈렸다(23번). 두 스펙 AC가 같은 요소를 따로 판정한다. |
| 23 | 다르게 정함 | MKT-007의 R5, EX9, Q14, MKT-002의 R1, AC5, Q2 | MKT-007은 Detail 버튼 2개를 마켓 상태와 관계없이 보인다(AC로 확정, Q14는 확인 요청). | MKT-002는 목록은 Active에만 토글을 두고, Detail 버튼을 어떤 상태에서 보일지는 Q2로 남겼다. AC5는 Active 마켓만 다룬다. | Matured, Pending, Unregistered 마켓을 Detail에서만 조작할 수 있는지가 두 스펙에서 다르다. |
| 24 | 소유 겹침 | BRW-002의 R7, R8, R9, BRW-004의 R2, R9, AC7부터 AC12, AC30부터 AC38 | BRW-002가 [Resend notice] 표시 조건과 재발송 기록을 정한다. | BRW-004도 같은 표시 조건과 재발송 동작을 따로 정한다. BRW-002 0장은 "구현은 하나를 같이 쓰는 것이 맞다"고 적었다. | 3번, 4번처럼 내용이 이미 갈렸다. 공용 구현을 어느 스펙이 만드는지 정해져 있지 않다. |
| 25 | 소유 겹침 | LPC-003의 R10과 AC24, LPC-004의 R9와 AC23 | LPC-003이 체인 금리 환산 `chainRate`를 정한다. 반올림이 정확히 절반이면 큰 쪽이다. | LPC-004도 같은 환산을 따로 정하고 절반일 때 규칙은 적지 않았다. | 공용 함수 제공 주체가 없다. 절반 경계에서 두 모달의 체인 금리가 달라질 수 있다. |
| 26 | 소유 공백 | EARN-001의 Q6, EARN-002의 Q5와 Q13 | Vault List에서 승인 대기 볼트의 토글 옆 "Pending" 표시를 이 스펙에서 할지 EARN-001은 질문으로 남겼다. | EARN-002도 잠긴 목록 토글의 표시 방식을 질문으로 남겼다. | 아무도 목록 잠금 표시를 정하지 않았다. Market 쪽은 MKT-002 AC25가 맡았다. |
| 27 | 소유 공백 | LST-003의 2장 경계, LST-001의 0장, 2장 제외, Q2 | LST-003은 [+ Add collateral]과 [Remove]의 위치와 표시 조건을 LST-001이 맡는다고 적었다. | LST-001은 두 버튼을 이 스펙에 둘지 Q2로 남겼다. AC12는 Remove 칸이 비는 조건만 정했다. | 답이 나기 전에는 두 버튼을 만드는 스펙이 없다. LST-003의 모달을 열 진입점이 없다. |
| 28 | 소유 공백 | MKT-007의 5장 연결과 Q9, BRW-001의 AC14 | MKT-007 [Open in Borrow]와 Grade 배지는 Borrow 목록에 마켓, Grade 필터 값을 넘긴다. 넘기는 방식은 Q9다. | BRW-001은 외부에서 필터를 받는 인터페이스를 정하지 않았다. | 필터 전달 계약을 만드는 스펙이 없다. 31번 선행 관계와 이어진다. |
| 29 | 소유 공백 | EARN-003의 5장과 Q9, APR-002의 AC27과 Q6 | EARN-003은 `vault_register` payload에 `curator`, `alloc`를 넣을지 Q9로 남겼다. | APR-002는 새 볼트의 ID, curator, alloc을 Q6으로 남겼다. | 등록 승인된 볼트의 Curator와 배분이 어디서 오는지 아무도 정하지 않았다. EARN-001 목록과 EARN-004 상세의 해당 칸이 빈다. |
| 30 | 소유 공백 | FND-001의 5.2 함수 표, EARN-002의 선행 스펙 절, BRW-004의 5장, MKT-005의 2장 제외, APR-002의 Q5 | FND-001 공통 함수 표에 `now`가 없다. | EARN-002, BRW-004, MKT-005는 현재 시각 함수를 FND-001이 제공한다고 적었다. APR-002는 `now()`의 형식을 Q5로 질문한다. | 공통 시각 함수를 만드는 스펙이 없다. 15번 형식 문제와 함께 정해야 한다. |
| 31 | 소유 공백 | LPC-002의 R11과 AC28, LPC-003의 AC33, LPC-004의 R14, LPC-005의 5장, LPC-007의 AC25 | LPC 스펙들은 활동 기록과 감사 기록을 함께 남기는 프로토타입 `lpEv`를 근거로 각자 같은 형식을 적었다. | `lpEv`를 공용 함수로 제공한다고 적은 스펙이 없다. | 다섯 스펙이 같은 기록 로직을 따로 구현한다. action 접두어 "LP · "나 시각 형식이 어긋날 위험이 있다. |
| 32 | 선행 관계 | EARN-004의 2장, 5장 만드는 데이터, 공통 문서 3장 표 | EARN-004는 `vault_change` 요청을 만들지만 3장 표의 선행 스펙은 FND-001, EARN-001뿐이다. | `newReq`와 `vault_change` 반영은 APR-002가 맡는다. | EARN-004를 APR-002보다 먼저 구현하면 요청 생성(AC32, AC33)을 구현하거나 검증할 수 없다. |
| 33 | 선행 관계 | EARN-001의 6장과 Q21, 공통 문서 3장 표 | EARN-001은 EARN-003, EARN-004를 자기 선행 스펙이라고 적었다. | 3장 표는 EARN-003과 EARN-004가 EARN-001을 선행 스펙으로 둔다. | 두 방향을 모두 따르면 순환이 된다. EARN-001의 행 이동(AC24)과 모달 열기(AC27) 판정 시점이 정해지지 않는다. |
| 34 | 선행 관계 | LPC-001의 IF1과 Q6, FND-001의 R6과 AC15 | LPC-001은 `web/lib/lp.js`(`myLp`, `lpOpen`, `lpUnf`)를 제공하고 FND-001 메뉴 배지도 이를 쓴다고 적었다. 제공 주체는 Q6이다. | FND-001은 선행 스펙이 없고 AC15에서 같은 계산을 정한다. | LPC-001이 모듈을 제공하면 FND-001이 LPC-001에 기대게 되어 3장 표의 순서(LPC-001이 FND-001 뒤)와 거꾸로다. |
| 35 | 선행 관계 | MKT-007의 Q9, 공통 문서 3장 표 | MKT-007은 [Open in Borrow]로 BRW-001 목록과 필터에 기댄다. | 3장 표의 MKT-007 선행 스펙은 FND-001, MKT-001뿐이다. | MKT-007의 연결 AC를 BRW-001 없이 검증할 수 없다. |

종류별 번호: 다르게 정함은 1번부터 19번과 23번, 소유 겹침은 20, 21, 22, 24, 25번, 소유 공백은 26번부터 31번, 선행 관계는 32번부터 35번이다.

## 확인했지만 일치한 지점

- `AMATCH` 앞 6자 대조: EARN-003, MKT-003, MKT-006이 같은 규칙을 쓰고 각자 질문으로 남겼다(LST-001만 다르다, 1번).
- 요청 payload 형식: MKT-002와 EARN-002(`toggle_on`의 kind와 id), MKT-003(`mkt_register`), EARN-003(`vault_register`), EARN-004(`vault_change`), MKT-005(`liq_add`, `liq_remove`), MKT-006(`gate_register`), LPS-001(`lp_revoke`), LPS-002(`lp_register`, `kyb` 변환 포함), LST-002(`settings`), LST-003(`collat_add`, `collat_remove`)가 APR-002 5.2 표와 같다. Exposed kind만 다르다(6번).
- 요청 생성 감사 기록 action "Request created · " + 표시 이름, 토스트 문구, `REQ-L-` 4자리 채번이 요청 생성 스펙들과 APR-002 `newReq`에서 같다.
- 승인 대기 잠금 판정: EARN-002, EARN-004, MKT-002, MKT-007이 모두 `target`이 대상 ID인 In Review 요청이면 유형과 무관하게 잠근다.
- Market 목록 토글 표시 상태(Active만), "Pending" 글자, Detail 배너 문구가 MKT-001, MKT-002, MKT-007에서 같다.
- 마켓 상태 판정 `mStatus`(Pending, Matured)가 DASH-001, MKT-001, MKT-003, MKT-004, MKT-007에서 같다.
- Dashboard Borrowed, Active positions, Grade 건수가 BRW-001 요약 카드와 같은 기준(Active이고 `debt` > 0)이다.
- Gates Members 계산(`base` + Member 행 수, Liquidator는 Member 수), Pending / Failed, Removal pending 판정이 MKT-004, MKT-005, APR-002 사이에 맞는다. Sync 3상태의 구분 조건은 MKT-004 Q2와 MKT-005 Q6이 함께 미결이다.
- 화면 주소: 다른 스펙은 주소 형식을 가정하지 않고 FND-001에 맡겼다. 화면 키(route)와 탭 이름이 FND-001 5.4 표와 같다.
- 사유 입력 모달 id `rcode`, `rmemo`와 재개 사유 id `rs`가 FND-001, EARN-002, MKT-002에서 같다.
- LPC-003과 LPC-004의 오퍼 생성 형식(`lps` 행, `exp` 계산, `seq.ord`), 활동 기록 문구 "Offer posted"가 같다.
- 스펙 머리의 선행 스펙 줄(APR-002, MKT-002)은 3장 표와 같다. 나머지 스펙은 머리에 선행 스펙 줄이 없다.

## 확인하지 못한 것

- 같은 화면에 함께 그려지는 스펙 사이의 DOM id 중복은 interfaces.md와 일부 원문 AC에 적힌 id만 대조했다. 원문 전체의 id 목록은 대조하지 않았다.
- LPC-001 요약 4칸 계산과 LPC-006 Needed for open offers의 세부 식은 원문을 열어 대조하지 않았다.
- APR-001 표의 열 정의와 APR-002 Request 카드 표시를 요청 생성 스펙의 `summary` 형식과 글자 단위로 맞춰 보지 않았다. 둘 다 `summary`를 그대로 보이는 것으로만 확인했다.
- BRW-003 청산 이벤트 표와 DASH-001 사이의 합계 정의는 대조하지 않았다(Dashboard에 해당 요약이 없음).
- `vaultEvents`, `posEvents` 등 이력 한 건의 출처 문자열("Admin" 등)은 EARN-002, BRW-002, BRW-004만 확인했다.
