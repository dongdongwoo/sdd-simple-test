판정: 보완 필요

# APR-002 스펙 검토 (변경 검토)

- 기획 문서: docs/planning/apr-request-review.md (공통 문서 docs/planning/00-common.md 포함)
- 스펙: specs/APR-002/spec.md (요구사항 15개, AC 57개, 미결 질문 25개, 모두 답변 있음)
- 지적: 상 0건, 중 0건, 하 1건 (1~5절 합계)
- 사람 답변 점검: 3건 (기획 문서와 다른 답변 2건, 새로 정한 답변 1줄)
- 검토 범위: `git diff a1663a2 HEAD -- specs/APR-002/spec.md`로 본 바뀐 부분. 0절(크기, 분할 제안), AC14(같은 값 행 강조, Q22), AC54(vdep · vault_change · fees · mins 기준, Q23 · Q24), AC56(추가, Q25), AC57(추가, Q23 · Q24), 5.1(이미 바뀜 항목), 6절(바뀐 행 1개, 추가 행 3개), 7절 Q22~Q25 답변. 이 항목이 닿는 기존 AC(AC20, AC26, AC28, AC33, AC46, AC48, AC55)와 EX18은 새 규칙과의 관계만 보았다. 바뀌지 않은 부분은 지적하지 않았다.

## 사람이 먼저 볼 것

1. 6-2 Q24 답(AC54): 질문은 "볼트 `status`의 값 목록이 기획 문서에 없다"고 전제했지만, 기획 문서 earn-vault-list.md는 Active · Closed to New Deposits · Deactivated를 적고, earn-vault-toggles.md 프로토타입은 New deposits OFF 때 `status`를 "Closed to New Deposits"로 바꾼다. 답 (a)대로면 신규 예치만 멈춘 볼트의 vault_change는 승인할 수 없고, 반려 말고는 처리할 방법이 없다. 프로토타입 `applyReq`는 vault_change를 막지 않는다
2. 6-1 Q22 답(AC14): 프로토타입 `reqDetail`은 fees · mins 표의 모든 행을 강조(`hl-warn`)하는데, 답은 Current와 Requested가 다른 행만 강조한다
3. 4-1 AC14의 "다름"과 AC54의 "같음"을 원래 값으로 비교하는지, `glv` 표시 값으로 비교하는지 정해지지 않았다(하)

## 1. 근거 없는 항목

없음 (바뀐 항목의 출처 표시 AC14 [답변 Q22], AC54 [답변 Q23] · [답변 Q24], AC56 [답변 Q25], AC57 [답변 Q23] · [답변 Q24]는 모두 답변 내용과 맞다)

## 2. 기획 문서에 있는데 빠진 항목

없음

## 3. 기획 문서와 다른 항목

없음 (바뀐 부분 중 기획 문서와 다른 것은 모두 답변에서 나왔으므로 6절에 적었다)

## 4. 정해지지 않은 동작

| 번호 | 관점 | 질문 | 선택지와 차이 | 심각도 |
|---|---|---|---|---|
| 4-1 | 부록 A A2, 부록 B B1, B2 | AC14의 "Current와 Requested가 다름"(강조와 "Changed" 배지)과 AC54 · AC57의 "`payload.g`의 키 값이 `globals`의 값과 같음"을 원래 값으로 비교하는가, `glv` 표시 값으로 비교하는가 | 아래 참고 | 하 |

4-1 선택지
- (a) 원래 값으로 비교한다(`!==`): `fee`가 0.5에서 0.501로 바뀌는 요청은 Current · Requested 모두 "0.50%"로 보이는데 "Changed" 배지가 붙는다. 승인 시 AC54로 막히지 않고 반영된다. `feeTo` 주소가 대소문자만 다르면 다른 값으로 본다.
- (b) 표시 값으로 비교한다: 위 행은 강조 없이 보이고, 모든 키가 표시상 같으면 AC54로 막혀 0.501이 반영되지 않는다. 데이터상 다른 값이 승인으로 반영되지 못한다.
- 공통 문서 §8 `glv`가 소수 둘째 자리로 자르므로 둘의 결과가 달라질 수 있다. 앞단 검증(5.1)이 `fee` · `lenderFee`를 소수 둘째 자리까지만 받는다고 보장하면 두 방식의 결과가 같아진다. 그 경우 5.1에 그 범위를 적으면 된다.

## 5. 스펙 자체의 결함

없음

- 예시값 대조: 이번 변경으로 바뀌거나 추가된 예시 기대값은 없다. 바뀐 AC14 규칙으로 EX18(행 1개, Current 10000 · Requested 20000이 달라 강조와 배지)을 다시 대 보았고 맞다.
- 0절 분할 수: APR-002a AC1~AC24(24) + AC38~AC45(8) + AC47~AC50(4) + AC52, AC53, AC55, AC56(4) = 40개, APR-002b AC25~AC37(13) + AC46, AC51, AC54, AC57(4) = 17개, 합계 57개로 AC 수와 맞다.

## 6. 사람 답변 점검

| 번호 | 질문 번호 | 기획 문서와 다른 점, 또는 다른 답변과 겹치는 점 |
|---|---|---|
| 6-1 | Q22 | 기획 문서 프로토타입 `reqDetail`의 fees · mins 표는 모든 행에 `class="hl-warn"`을 붙여 강조한다. 답은 Current와 Requested가 다른 행만 강조하고 같은 값 행은 강조하지 않는다(AC14). 승인 뒤 fees · mins 표에는 강조 행이 없게 된다 |
| 6-2 | Q24 | (1) 기획 문서 프로토타입 `applyReq`는 vault_change를 대상 볼트 상태와 관계없이 반영한다. 답은 `status`가 Active가 아니면 막는다(AC54). (2) 질문의 전제 "볼트 `status`의 값 목록이 기획 문서에 없고"는 다른 기획 문서와 다르다: earn-vault-list.md 화면 설명 "Status = Active · Closed to New Deposits · Deactivated", earn-vault-toggles.md 프로토타입 `vdep` OFF가 `v.newDep=false;v.status='Closed to New Deposits'`. 답 (a)대로면 New deposits만 멈춘 볼트(상태 Closed to New Deposits)도 "비활성"이 되어 vault_change 승인이 매번 막힌다. 이때의 토스트는 "Changed by another action. Try again."이지만 다시 해도 결과는 같다. earn-vault-detail.md 프로토타입과 EARN-004 AC32는 볼트 상태와 관계없이 Edit로 vault_change를 만들 수 있다. EARN-004 AC9는 요청이 In Review인 동안 New deposits 버튼을 잠가 예치를 다시 열 수도 없다. 그래서 이 요청은 반려 말고는 처리할 수 없다. 사람이 Closed to New Deposits 볼트까지 막으려 한 것인지 다시 확인이 필요하다 |
| 6-3 | Q23, Q25 | 기획 문서에 없는 내용을 새로 정했다 |

## 7. 크기와 분할 제안

- 요구사항 15개, AC 57개. 40개를 넘는다.
- 스펙 0절의 분할 제안(APR-002a 40개, APR-002b 17개)은 각각 40개 이하이고 수가 맞다(5절 참고). 이 제안을 그대로 쓸 수 있다.
- 참고: APR-002a의 AC48은 "대상(AC46, AC54) 조건"이 깨졌을 때를 포함한다. AC46과 AC54는 APR-002b에 있다. 그래서 APR-002a만 개발했을 때 AC48의 대상 조건 부분은 확인할 수 없다. 나눈다면 AC48의 대상 조건 판정을 APR-002b에서 확인한다고 적어 두면 된다.

## 확인하지 못한 것

- Closed to New Deposits 볼트에 vault_change 요청을 만들 수 있는지는 EARN-004 스펙과 earn-vault-detail.md 프로토타입(`pd`일 때만 Edit 비활성)으로 확인했다. 실제 구현은 확인하지 않았다.
- `status`가 Deactivated인 볼트를 실제로 만드는 화면이나 동작은 찾지 못했다. AC57(2)는 Deactivated 볼트도 vdep 승인으로 Active가 되게 한다. 이것은 프로토타입 `applyReq`와 같고 Q24 답이 정한 것이라 지적하지 않았다.

## 부록 A. 입력 목록

바뀐 부분이 다루는 입력만 적는다.

| 입력 | 0이나 빈 값 | 음수나 형식이 틀린 값 | 없음(누락, null) | 매우 큰 값이나 긴 값 | 가리키는 대상이 없음 | 같은 값의 반복 |
|---|---|---|---|---|---|---|
| A1 settings fees · mins `payload.g`(키 집합) | 해당 없음 (입력 계약 5.1 · 5.2: `globals`의 키 일부) | 해당 없음 (입력 계약) | 해당 없음 (입력 계약) | `globals` 키는 5개뿐이라 행 수는 최대 5개, 키마다 한 행(AC14) | 해당 없음 (입력 계약: `globals`의 키) | 해당 없음 (객체 키는 반복되지 않는다) |
| A2 `payload.g[key]` 값 | 0이면 `glv`로 표시(AC14), `globals`와 비교(AC54 · AC57) | 해당 없음 (입력 계약) | 해당 없음 (입력 계약) | `glv` 표시(AC14). 소수 셋째 자리 이하 값은 4-1 | 해당 없음 (입력 계약) | `globals`와 같은 값: 모든 키면 막음(AC54), 일부 키면 반영(AC57). 원래 값으로 비교하는지 표시 값으로 비교하는지 `미정`(4-1) |
| A3 `globals[key]`(Current, 데이터) | `glv`로 표시(AC14) | 해당 없음 (예시 데이터 형식, 공통 문서 §7) | 해당 없음 (예시 데이터 형식) | `glv` 표시(AC14) | 해당 없음 (A1과 같음) | A2와 같음 |
| A4 볼트 `status`(vault_change · toggle_on vdep 대상) | 빈 값도 "Active가 아님": vault_change는 막음(AC54), vdep는 반영해 Active로 바꿈(AC57) | Active가 아닌 모든 값: A4 첫 칸과 같음(AC54, AC57) | 없음도 "Active가 아님"으로 같음(AC54, AC57) | 해당 없음 (값 목록 비교) | 대상 볼트 없음: 막음(AC46) | 이미 Active: vault_change는 반영(AC28), vdep는 `newDep`에 따라 B4 |
| A5 볼트 `newDep`(toggle_on vdep 대상) | false: 반영(AC26) | 해당 없음 (데이터 형식, 공통 문서 §7 boolean) | 해당 없음 (데이터 형식) | 해당 없음 (boolean) | 대상 볼트 없음: 막음(AC46) | 이미 true: `status` Active면 막음(AC54), Active가 아니면 반영(AC57) |
| A6 vault_change `payload.name` · `payload.min`(대상 볼트 현재 값과 비교) | 해당 없음 (입력 계약) | 해당 없음 (입력 계약) | 해당 없음 (입력 계약) | 해당 없음 (입력 계약, 형식은 EARN-004) | 대상 볼트 없음: 막음(AC46) | 이미 같은 값: AC54 목록에 없으므로 AC28대로 반영 |
| A7 요청 `status`(AC56 표시 분기) | 해당 없음 (공통 문서 §7: 세 값) | 해당 없음 (공통 문서 §7) | 해당 없음 (공통 문서 §7) | 해당 없음 (세 값) | 해당 없음 (요청 없음은 AC45) | In Review는 AC55, Approved · Rejected는 AC56 |
| A8 Approval checks 체크 상자(Approved · Rejected 요청) | 비활성(AC20), 옆 글자 없음(AC56) | 해당 없음 (체크 상자) | 해당 없음 (항목은 `RT[type].checks`) | 해당 없음 (항목 2~3개) | 해당 없음 | 해당 없음 (비활성이라 조작 불가, AC20) |

## 부록 B. 연산 목록

| 연산 | 스펙 위치 | 종류 | 대 볼 것마다의 값 |
|---|---|---|---|
| B1 fees · mins 행 강조와 "Changed" 배지 판정 | AC14 | 임계값 비교 | 같은 값: 강조 없음, 배지 없음(AC14). 계산 오차와 표시상 같은 값(0.5와 0.501): `미정`(4-1) |
| B2 fees · mins "이미 바뀜" 판정(모든 키 같음) | AC54, AC57(1), 5.1, 6절 | 조건 분기 | 모든 키 같음: 막음(AC54). 일부 같음: 반영(AC57). 모두 다름: 반영(AC33). 비교 기준: `미정`(4-1) |
| B3 vault_change 대상 비활성 판정 | AC54, 6절 | 조건 분기 | `status`가 Active가 아니면 막음(AC54). 대상 없음(AC46)과 함께 맞으면 결과가 같다(같은 토스트, 아무것도 바뀌지 않음) |
| B4 toggle_on vdep "이미 그 상태" 판정 | AC54, AC57(2), 6절 | 조건 분기 | `newDep` true이고 Active: 막음(AC54). `newDep` true이고 Active 아님: 반영(AC57). `newDep` false: 반영(AC26) |
| B5 AC57 반영(일부 같은 fees · mins, Active 아닌 vdep 대상) | AC57, AC33, AC26 | 상태 변경 | 허용되지 않는 전이: Active가 아닌 볼트(Deactivated 포함)를 Active로 바꾸는 것은 허용(AC57, Q24). 같은 요청 반복: 상태가 이미 Approved라 막음(AC48). 동시: 첫 누름만(AC47). 도중 실패: 반영 전 대상 확인(AC46) |
| B6 거절 사유 겹침(AC46 · AC54 · AC48 · 저장 검사) | AC48, AC54 | 오류 판정 | 상태 · 역할 · 체크 · 대상(AC46, AC54)이 하나라도 깨지면 "Changed by another action. Try again.", 모두 맞을 때만 저장 검사(AC48, AC54). 목록에 없는 실패: 해당 없음 (바뀐 부분은 대상 확인을 반영 전에 하고 새 실패 경로를 더하지 않는다) |
| B7 컨트롤 옆 짧은 글자 표시 분기 | AC55, AC56 | 조건 분기 | In Review이고 비활성: AC55. Approved · Rejected: 체크 상자 옆 글자 없음(AC56), 버튼 없음(AC5) |

## 부록 C. 그 밖의 관점

| 관점 | 대 볼 것 | 값 |
|---|---|---|
| 상태 유지 | 새로 고침 뒤 | 바뀐 부분이 더한 상태 없음. 반영 결과는 AC52대로 초기값으로 돌아간다 |
| 화면 | 색만으로 구분 | AC14: 강조 행은 색과 "Changed" 배지를 함께 쓰고, 같은 값 행은 강조하지 않아 색만으로 구분되는 행이 없다(Q22). AC56: 처리된 요청에서 옆 글자 없음 |
| 화면 | 표시상 같은 값의 강조 | 4-1 |
| 양 | `payload.g` 키 0개 | 해당 없음 (입력 계약 5.1 · 5.2) |
| 양 | `payload.g` 키가 많음 | `globals` 키 5개가 최대(AC14) |
| 권한 | 권한과 대상 확인의 순서 | AC48: 상태 · 역할 · 체크 · 대상을 모두 본 뒤 저장 검사. 대상 확인(AC54)과 역할 확인 사이 순서는 같은 토스트라 결과가 같다 |
| 검토 관점 파일: 비활성 컨트롤 | 비활성 컨트롤의 속성과 포커스 | AC56의 체크 상자는 4절 용어대로 `disabled`(Tab으로 가지 않음), AC20 |
| 검토 관점 파일: 응답 본문의 시점 | 다시 보낸 요청의 값 시점 | 해당 없음 (응답 없음). 표의 Current 시점은 AC14(화면을 그리는 시점, Q9) |
