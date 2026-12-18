판정: 보완 필요

# APR-002 스펙 검토

변경 검토다. `git diff 2fef880 HEAD -- specs/APR-002/spec.md`로 바뀐 부분만 검토했다. 이번 변경은 Q24의 답이 바뀐 것과 그 반영이다. vault_change를 막는 기준이 "`status`가 Active가 아님"에서 "`status`가 "Deactivated""로 좁아졌다.

검토한 범위
- 0절: 크기 줄(Q24 바뀐 답 반영)
- AC54(바뀜: vault_change 기준), AC57(바뀜: (3) 추가)
- 5.1: "이미 바뀜" 항목
- 6절: 바뀐 행 1개("`status`가 "Deactivated""), 추가된 행 1개("Deactivated"가 아님)
- 7절: Q24 답변
- 대조에만 쓴 기존 항목: AC10, AC22, AC23, AC26, AC28, AC46, AC47, AC48, AC55, 6절 vdep 행, Q19
- 함께 대조한 것: 다른 기획 문서 earn-vault-list.md, earn-vault-toggles.md(볼트 Status 값 목록과 신규 예치 중단 토글), mkt-gates-view.md(`gateUse`), 다른 스펙 EARN-004(AC9, AC29), EARN-001, MKT-004. 이전 검토(2fef880 커밋의 spec-review.md)의 4-1과 6-2도 대조했다.

- 기획 문서: docs/planning/apr-request-review.md (공통 문서 docs/planning/00-common.md 포함)
- 스펙: specs/APR-002/spec.md (요구사항 15개, AC 57개, 미결 질문 25개. 모두 답변이 있다)
- 지적: 상 0건, 중 0건, 하 2건 (1~5절 합계)
- 사람 답변 점검: 1건 (기획 문서와 다른 답변 1건)

## 사람이 먼저 볼 것

1. 6-1 Q24 답(AC54): vault_change는 대상 볼트의 `status`가 "Deactivated"이면 막힌다. 프로토타입 `applyReq`는 볼트 상태와 관계없이 이름과 최소 예치를 반영한다. 이전 답("Active가 아니면 막음")보다 차이가 좁아졌지만, Deactivated 볼트에서는 여전히 결과가 다르다

## 1. 근거 없는 항목

없음. 바뀐 항목(AC54 vault_change 기준, AC57 (3), 5.1, 6절 두 행)은 모두 [답변 Q24]를 근거로 적었다. 쓰인 상태 값 "Deactivated"와 "Closed to New Deposits"는 다른 기획 문서(earn-vault-list.md 화면 설명 B "Status = Active · Closed to New Deposits · Deactivated")에 있는 값과 글자가 같다.

## 2. 기획 문서에 있는데 빠진 항목

없음

## 3. 기획 문서와 다른 항목

없음. 바뀐 부분 중 기획 문서와 다른 곳은 답변에서 나왔다. 그것은 6절에 적었다.

## 4. 정해지지 않은 동작

없음. 바뀐 부분에 대해 부록 A, B, C의 모든 칸을 스펙이 정했거나 해당 없음이다.
- 볼트 `status`가 정확히 "Deactivated"가 아니면(다른 상태 값, 빈 값, 없음 등) 막지 않는다. AC57 (3)과 6절 행이 "Deactivated가 아님"으로 넓게 정했다.
- vault_change 대상 볼트가 없으면서 Deactivated인 경우는 생기지 않는다. 볼트가 없으면 AC46이다.
- 겹치는 조건(상태, 역할, 체크, 대상, 저장 검사)의 순서는 AC48이 그대로 덮는다. vault_change에는 저장 검사가 없다(AC24는 settings와 mkt_register 쪽).

## 5. 스펙 자체의 결함

| 번호 | 스펙 위치 | 내용 | 심각도 |
|---|---|---|---|
| 5-1 | AC54, AC10, AC55, 5.1 | Deactivated 볼트에 대한 vault_change 요청은 요청을 만들 때부터 AC54에 걸릴 수 있다. EARN-004 AC29는 볼트 `status`로 Edit을 막지 않는다. 이 경우 화면은 [Approve]를 활성으로 보인다(AC10, AC55는 대상 상태를 보지 않는다). 그런데 누를 때마다 "Changed by another action. Try again."이 뜨고 승인은 결코 되지 않는다. 그동안 그 볼트의 Edit과 토글은 잠긴다(EARN-004 AC9). 반려로만 풀린다. 또 AC54와 5.1은 이것을 "요청 생성 뒤 … 이미 바뀜"이라 부르지만, 실제로는 바뀐 것이 없어도 걸린다. 이 문제는 Q24 답의 이유("잠긴 요청이 반려로만 풀리는 일을 피한다")와 같은 것이다. 이번 변경으로 범위가 "Closed to New Deposits"에서 "Deactivated"로 좁아졌을 뿐 남아 있다. 다만 기획 문서 어디에도 볼트를 Deactivated로 바꾸는 조작은 없다(earn-vault-toggles.md의 신규 예치 중단은 "Closed to New Deposits"로 바꾼다). 그래서 1단계에서는 데이터를 직접 바꿀 때만 생긴다. 사람이 알고 둔 것인지 확인한다 | 하 |
| 5-2 | AC54, AC57 (2), AC26, 6절 vdep 행 | "Deactivated"를 vault_change에서만 비활성으로 본다. 같은 Deactivated 볼트에 대한 toggle_on vdep 요청은 막지 않는다. `newDep`가 false면 AC26대로, true면 AC57 (2)대로 반영하고, `status`를 Active로 바꾼다. vexp도 `exposed`만 본다. 그래서 Deactivated 볼트는 이름 · 최소 예치 변경은 막히지만, 신규 예치 재개 승인으로는 Active로 되살아난다. 그 뒤에는 vault_change도 통과한다. 프로토타입 `applyReq`와 같은 동작이라 근거는 있다. 다만 Q24가 "Deactivated = 비활성"을 새로 정하면서 두 규칙의 뜻이 어긋나게 되었다. 의도한 것인지 확인한다 | 하 |

예시값 대조: 이번 변경으로 바뀌거나 추가된 예시(EX)는 없다. AC57 (3)의 기대값("`name`과 `min`만 바뀌고 `status`는 그대로")을 AC28과 대조했다. 맞다.

## 6. 사람 답변 점검

| 번호 | 질문 번호 | 기획 문서와 다른 점, 또는 다른 답변과 겹치는 점 |
|---|---|---|
| 6-1 | Q24 | 프로토타입 `applyReq`의 vault_change 분기(`v.name=p.name;v.min=p.min`)는 볼트 `status`를 보지 않고 반영한다. 바뀐 답은 `status`가 "Deactivated"이면 막는다(AC54). 이전 답보다 범위가 좁아졌다. 이전 답은 "Active가 아니면 막음"이었고 "Closed to New Deposits"도 막았다. 이 답은 이전 검토 4-1의 선택지 (d)를 고른 것이다. Q19 답("vault_change 대상이 비활성이면 막는다")과는 충돌하지 않는다. Q19의 "비활성"을 Deactivated로 정한 것이다 |

## 7. 크기와 분할 제안

- 요구사항 15개, AC 57개. 40개를 넘는다. 이번 변경으로 AC 수는 바뀌지 않았다.
- 이전 검토의 분할 제안이 그대로 맞다.
  - APR-002a(검토 화면과 승인 · 반려 · 요청 생성): AC1~AC24, AC38~AC45, AC47~AC50, AC52, AC53, AC55, AC56. 40개다.
  - APR-002b(유형별 승인 반영): AC25~AC37, AC46, AC51, AC54, AC57. 17개다.
- 바뀐 AC54와 AC57은 반영 함수의 허용 경계라 002b에 든다.

## 확인하지 못한 것

- 백엔드로 바뀐 뒤 볼트 `status`에 기획 문서의 세 값(Active, Closed to New Deposits, Deactivated) 밖의 값이 오는지는 확인하지 못했다. 지금 스펙은 "Deactivated"와 정확히 같은 글자만 막는다.

## 부록 A. 입력 목록

바뀐 부분이 다루는 입력만 적었다.

| 입력 | 0이나 빈 값 | 음수나 형식이 틀린 값 | 없음(누락, null) | 매우 큰 값이나 긴 값 | 가리키는 대상이 없음 | 같은 값의 반복 |
|---|---|---|---|---|---|---|
| vault_change 대상 볼트 `status`(승인 시점) | 빈 글자는 "Deactivated"가 아니므로 반영(AC57 (3)) | 대소문자나 공백이 다른 값도 "Deactivated"가 아니므로 반영(AC57 (3)). 데이터 형식은 해당 없음 (입력 계약) | 해당 없음 (입력 계약). 값이 없어도 "Deactivated"가 아니므로 반영(AC57 (3)) | 해당 없음 (값 비교만 하고 길이는 결과에 영향 없음) | 볼트가 없으면 AC46 | 해당 없음 (한 볼트에 값 하나) |
| vault_change `payload.id` | 해당 없음 (입력 계약) | 해당 없음 (입력 계약) | 해당 없음 (입력 계약) | 해당 없음 (입력 계약) | AC46, EX22 | 같은 볼트를 대상으로 하는 요청이 여러 건: 각 승인 시점의 `status`로 판정(AC54, AC57 (3)) |
| vault_change `payload.name`, `payload.min` | 해당 없음 (입력 계약, 형식은 EARN-004가 검증) | 해당 없음 (입력 계약) | 해당 없음 (입력 계약) | 해당 없음 (입력 계약) | 해당 없음 (볼트를 가리키지 않음) | 이미 볼트 값과 같아도 Deactivated가 아니면 반영(AC57 (3), AC28) |
| toggle_on vdep 대상 볼트 `newDep`, `status`(승인 시점) | `newDep` false: AC26대로 반영 | 해당 없음 (입력 계약) | 해당 없음 (입력 계약) | 해당 없음 (불리언과 상태 값) | 볼트 없음: AC46 | `newDep` true이고 Active면 막음(AC54). Active가 아니면(Deactivated 포함) 반영(AC57 (2)) |

## 부록 B. 연산 목록

| 연산 | 스펙 위치 | 종류 | 대 볼 것마다의 값 |
|---|---|---|---|
| vault_change 비활성 판정(`status` === "Deactivated") | AC54, AC57 (3), 6절 | 조건 분기 | 볼트 없음과 Deactivated는 함께 맞을 수 없다(없으면 AC46). 다른 대상 조건과 함께 깨지면 같은 토스트라 순서 영향 없음(AC48). 정확히 같은 글자일 때만 막음(AC57 (3)) |
| 승인 거절 사유의 순서(상태 · 본인 · 역할 · 체크 · 대상) | AC48, AC54 | 오류 판정 | 모두 "Changed by another action. Try again." 하나라 겹쳐도 결과가 같다(AC48). vault_change는 저장 검사가 없다(해당 없음). 목록에 없는 실패는 바뀐 부분에 없다(해당 없음) |
| vault_change 반영(Deactivated가 아닐 때) | AC57 (3), AC28 | 상태 변경 | `name`, `min`만 바꾸고 `status`는 그대로(AC57 (3)). 두 번 누름은 AC47. 이미 Approved인 요청은 AC48. 동시 요청은 실행 시점 재확인(AC48, AC54). 도중 실패: 반영 전에 확인한다(AC54) |
| vault_change 막음(Deactivated일 때) | AC54 | 상태 변경 | 데이터, 상태(In Review), `setHist`, 감사 기록이 그대로이고 토스트(AC54). 다시 눌러도 같은 결과(AC54. 5-1 참고) |
| toggle_on vdep "이미 그 상태" 판정 | AC54, AC57 (2) | 조건 분기 | `newDep` true이고 Active일 때만 막음(AC54). `status`가 Deactivated여도 반영해 Active로 바꿈(AC57 (2), AC26. 5-2 참고) |
| 승인 뒤 기록 | AC57, AC22, AC23 | 식별자와 기록 | 감사 기록은 AC22. vault_change는 `setHist`에 쌓이지 않는다(AC23) |

## 부록 C. 그 밖의 관점

| 관점 | 대 볼 것 | 값 |
|---|---|---|
| 상태 유지 | 새로 고침 뒤 | 볼트 `status`와 요청 상태는 예시 데이터 초기값으로 돌아간다(AC52) |
| 화면 | 막힌 뒤 표시 | 토스트(AC54). 그릴 때 대상 상태를 보이지 않는 것은 AC10, AC55가 정했다(5-1 참고) |
| 양 | 0건, 많음 | 해당 없음 (요청 한 건, 볼트 한 개를 판정) |
| 권한 | 권한 확인과 대상 확인의 순서 | AC48. 어느 쪽이든 같은 토스트 |
| 검토 관점 파일: 비활성 컨트롤 | 비활성 속성과 포커스 | 바뀐 부분은 컨트롤을 바꾸지 않는다. 두 번 누름 때의 비활성은 AC47(해당 없음, 변경 없음) |
| 검토 관점 파일: 응답 본문의 시점 | 다시 보냈을 때 돌려주는 값 | 해당 없음 (응답이 없는 화면 동작. 다시 누르면 실행 시점 상태로 다시 판정한다, AC48) |
