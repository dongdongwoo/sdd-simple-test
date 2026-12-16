판정: FAIL
회차: 1
차수: 1

# BRW-001 검증 리포트 (보강 차수 1)

이전 차수(차수 0) 1회차: PASS, 결함 0건. 이번 차수는 Q25~Q31 답 반영(AC14 · AC22 · AC31 · AC35 · AC37 수정, AC45~AC48 · EX32 추가) 뒤의 재개발을 본다.

## 확인한 변경

- `git diff --stat ee1d865 HEAD`(이전 차수 리포트 커밋 이후): 제품 코드 변경은 `web/lib/borrow.ts`의 `normalizeFilter`(AC47)뿐이다. 개발 담당 보고와 같다. 나머지는 개발 담당의 테스트 `test/brw-001-change.test.ts`, `e2e/brw-001-change.test.ts`와 specs/ 산출물이다.
- 새 · 바뀐 스펙 항목별 테스트 확인(검증 내용을 읽음)
  - AC14 구분자, AC35 id, AC46 id, AC22 · AC37 · EX32 수량 반올림, AC37 카드 금액 반올림: 단위 테스트가 실제 칸 글자 · id를 비교한다. 충분하다.
  - AC31 굵기 700, AC45 포커스 · 요소 유지, AC48 칸 폭 · 줄바꿈 · 가로 스크롤: E2E가 계산된 스타일, 표시 달린 요소 유지, `document.activeElement`를 본다. 충분하다.
  - AC47: 단위 · E2E가 "마켓이 사라진 순간의 결과"만 본다. 그 뒤 사용자가 선택 상자를 다시 고르는 흐름이 없어 검증 테스트를 더했고 결함 1을 찾았다.

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 503개 통과, 실패 0 |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 343개 중 341개 통과, 2개 실패. 실패 2개는 이번에 더한 `e2e/brw-001-verify-2.test.ts`의 결함 1 재현 테스트다(개발 담당 E2E 340개는 모두 통과) |
| `npx stryker run --mutate "web/lib/borrow.ts:294-297,web/lib/borrow.ts:299-300"` | 아래 변이 테스트 |

## 변이 테스트

대상: 이전 차수 리포트 커밋(ee1d865) 뒤 바뀐 제품 코드 줄. `changed-ranges.sh ee1d865` 출력 그대로 `web/lib/borrow.ts:294-297,web/lib/borrow.ts:299-300`. 제품 코드가 바뀌었으므로 "테스트만 늘어난 경우"의 생략은 쓰지 않고 바뀐 줄 범위로 줄여 실행했다. 재현 테스트(E2E)는 변이 테스트 뒤에 더했다(변이 테스트는 단위 테스트만 돌린다).

변이 점수: 89.47% (전체 19, 잡음 17, 살아남음 2)
살아남은 변이 분류: 가 0건, 나 2건, 다 0건, E2E로 확인 0건, 범위 밖 0건

- 기준 90에 못 미치나 "가"가 0건이라 판정에 넣지 않는다. 이전 차수의 전체 실행 결과는 90.91%(전체 528, 잡음 480, 살아남음 48, 가 0 · 나 0 · 다 23 · E2E로 확인 25)였고, 그 "다" · "E2E로 확인" 목록의 줄은 이번에 바뀌지 않았다(이전 목록에 `normalizeFilter` 줄은 없었다).

### "나" 목록 (2건)

| 위치 | 변이 | 이유 |
|---|---|---|
| web/lib/borrow.ts:300:60 | Market 값이 유효할 때 선택지 밖 Grade 값의 대체 `'All'` → `""` | Market 값은 선택지에 있고 Grade 값만 선택지에 없을 때의 동작이다. AC47은 Market 값이 선택지에 없는 경우만 정한다. 거르는 결과가 달라지므로 "다"가 아니다. 스펙 질문 1 |
| web/lib/borrow.ts:300:110 | 같은 경우의 Status 값 대체 `'All'` → `""` | 위와 같다(Status). 스펙 질문 1 |

## E2E 테스트

추가한 흐름(e2e/brw-001-verify-2.test.ts)
- AC47 · AC11: Market · Grade · Status를 고른 뒤 고른 마켓을 데이터에서 없애면 세 선택 상자가 "All"을 보인다 (통과)
- AC47 · AC15: 고른 마켓이 사라진 뒤 Grade 선택 상자에서 Caution을 고르면 Caution 행만 남는다 (실패, 결함 1)
- AC47 · AC16: 고른 마켓이 사라진 뒤 Status 선택 상자에서 Repaid를 고르면 Repaid 행만 남는다 (실패, 결함 1)

## 결함 목록

| 번호 | 스펙 항목 | 심각도 | 재현 방법 | 기대값 | 실제값 |
|---|---|---|---|---|---|
| 1 | AC15, AC16 (AC47 뒤의 흐름) | 상 | `npm run build && node --import tsx --test e2e/brw-001-verify-2.test.ts`. 수동: `#/borrow`에서 Market "ACRED · 2026-11-20"을 고른 뒤 그 마켓을 데이터에서 Unregistered로 바꾸고 다시 그린다(`state` 변경 + `refresh()`). 이때 화면의 Market 선택 상자는 "All"을 보인다. 이어서 Grade 선택 상자에서 Caution(또는 Status에서 Repaid)을 고른다 | AC15: Grade가 Caution인 포지션만 남는다. AC16: `status`가 Repaid인 포지션만 남는다. 화면의 Market 선택 상자 값은 "All"(선택지에 있음)이므로 AC47 조건이 아니다 | 8행 전부가 그대로 남는다(`행 수 8 / 전체 8`). `#bg`는 "Caution"을 보이는데 표는 거르지 않는다. 원인: 화면 조작 상태(`ui['brw']`)의 `mk`가 사라진 마켓 글자로 남아(web/app.ts:695-702 `setBrwFilter`가 이전 값을 이어 씀) `normalizeFilter`(web/lib/borrow.ts:299)가 그릴 때마다 Grade · Status를 "All"로 되돌린다. Market 상자에서 다른 값을 다시 고르기 전까지 Grade · Status 선택이 듣지 않는다 |

## 품질 지적

이전 차수 지적(바뀌지 않은 기존 줄, 모두 "하")
| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/views/borrow.ts:115-116 | `rowHtml`이 마켓 찾기와 "마켓 없음" 예외를 다시 구현한다(`marketOf`와 중복, 계약 안에서 실행되지 않는 분기) |
| 2 | 하 | web/lib/borrow.ts:72-75 | `divRatio`의 음수 분모 분기는 실행되지 않는다 |
| 3 | 하 | web/lib/borrow.ts:127, 133, 157 | 마켓 · 가격 · 담보 없음 방어 `throw`는 5.1 계약 안에서 실행되지 않는다 |

새 지적 없음.

## 테스트 이의 답변

없음(dev-notes.md 스펙 변경 회차의 테스트 이의 없음. 최초 회차 이의 3건은 이전 차수에서 고쳤고 지금 통과한다).

## 추가하거나 고친 테스트 파일

- e2e/brw-001-verify-2.test.ts (새 파일, 3개. AC47 · AC11 · AC15 · AC16)
- 이전 차수의 test/brw-001-verify.test.ts, e2e/brw-001-verify.test.ts는 새 스펙과 어긋나지 않아 그대로 쓴다(모두 통과).

## 스펙 질문

이전 차수 스펙 질문 1~5는 Q25~Q30 답으로 spec.md에 반영돼 옮기지 않는다(AC45, AC47, AC22 · EX32, AC48, AC31).

1. (dev-notes "구현에서 정한 사항", 변이 web/lib/borrow.ts:300:60 · 300:110) Market 값은 선택지에 있고 Grade 또는 Status 값 하나만 선택지에 없을 때 그 값만 "All"로 보는가? AC47은 Market 값이 선택지에 없는 경우만 정한다.
2. (dev-notes "구현에서 정한 사항") AC47 경우 화면 조작 상태에 사라진 마켓 값을 그대로 두는가, "All"로 바꾸는가? 그대로 두면 결함 1처럼 선택 상자는 "All"인데 Grade · Status 선택이 듣지 않는다. 결함 1을 고치는 방향(상태를 "All"로 바꾸기 등)을 정할 때 함께 정해 달라.
