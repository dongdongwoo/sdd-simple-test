판정: PASS
회차: 1
차수: 1

# APR-002 검증 리포트 (보강 차수 1)

이전 차수 리포트 커밋(122c568) 뒤 `web/` 소스는 바뀌지 않았고(`git diff --stat 122c568 HEAD`: e2e/apr-002-change.test.ts, test/apr-002-change.test.ts, specs/ 만 바뀜) 테스트와 스펙만 바뀌었다. 바뀐 스펙 항목: AC14 · AC54 · AC57(Q34 · Q36), AC37(Q33), AC38(Q35), 새 AC58~AC62(Q27~Q32), 5.3(Q26), 4절 용어(Q30), 6절 새 행.

## 실행한 명령과 결과

호출 지시에 따라 테스트 명령을 관련 파일로 좁혔다.

| 명령 | 결과 |
|---|---|
| `npm run typecheck` (= `npm run lint`) | 통과 |
| `node --import tsx --test test/apr-002*.test.ts test/earn-004*.test.ts test/lst-001*.test.ts test/fnd-001*.test.ts` | 통과 (373개, 실패 0. 검증 추가 5개 포함) |
| `npm run build` 뒤 `node --import tsx --test --test-concurrency=1 e2e/apr-002-verify-2.test.ts e2e/apr-002-change.test.ts` | 통과 (9개, 실패 0. 검증 추가 2개 포함) |
| `node --import tsx --test --test-concurrency=1 e2e/apr-002.test.ts e2e/apr-002-verify.test.ts e2e/fnd-001.test.ts` | 통과 (82개, 실패 0) |
| `npx stryker run <임시 설정> --mutate …` | 아래 "변이 테스트" |

전체 `npm test` · `npm run e2e`는 시간 제한으로 돌리지 않았다(제품 코드가 바뀌지 않아 다른 스펙 테스트 결과는 이전 차수와 같다).

## 변이 테스트

변이 점수: 95.10% (전체 1082, 잡음 1029, 살아남음 53)
살아남은 변이 분류: 가 0건, 나 5건, 다 48건, E2E로 확인 0건, 범위 밖 0건

- 제품 코드가 바뀌지 않고 테스트만 늘어 전체로 다시 돌리지 않았다. 대상: 이전 차수에서 살아남은 변이가 있던 줄 전부와 새 · 바뀐 AC에 닿는 줄(`web/lib/review.ts:287`(AC60), `295`(AC14 Q36), `364-369`(AC61), `391-400`(AC37), `436-446`(AC54 Q34 · Q36)), `web/views/review.ts:38,48-51,54,73,75,83,96`. 테스트 명령은 `test/apr-002*.test.ts`(4개), `test/earn-004*.test.ts`(4개), `test/lst-001-change.test.ts`, `test/dash-001-verify-2.test.ts`로 좁힌 임시 설정(커밋하지 않음, 지움)을 썼다.
- 이번 실행: 297개 중 245 잡음, 52 살아남음. 새 · 바뀐 AC 줄의 변이는 모두 잡혔다.
- 이전 차수의 살아남은 59개 중 6개가 새로 잡혔다: `lib/review.ts:281`, `321`(AC59, 개발 담당 test/apr-002-change.test.ts), `306`, `316`, `328`, `views/review.ts:73`(AC60, 같은 파일). 점수는 이전 전체 결과(잡음 1023)에 6을 더했다.
- `lib/review.ts:659` switch `default` 변이는 여러 줄에 걸친 변이라 줄 범위 지정으로 생성되지 않아 다시 돌리지 못했다. 이전 분류("다")를 그대로 옮긴다.
- 기준 90 이상이다.
- 이전 차수와 같이 `web/app.ts`의 DOM 코드 줄은 단위 테스트로 실행되지 않아 점수에 들어 있지 않다. 새 AC 중 app.ts 동작(AC38 Enter, AC58 토스트, AC61 반려 순서, AC62 포커스)은 E2E(`e2e/apr-002-change.test.ts`)로 확인했다.

### 나 (5건)

| 위치 | 변이 | 이유 |
|---|---|---|
| web/views/review.ts:48 | `'<div class="acts">'` → `''` | 머리 버튼 묶음 마크업. 4절 용어(Q30 답)가 마크업 구조를 고정하지 않는다고 정했고 배치는 B10 · B11 E2E로 본다. 그래서 단위 테스트를 더하지 않는다(질문은 답이 났으므로 스펙 질문으로 올리지 않는다) |
| web/views/review.ts:51 | `'</div>'` → `''` | 위와 같다 |
| web/views/review.ts:54 | `'<header class="page-head"><div class="ph-main">'` → `''` | 위와 같다 |
| web/views/review.ts:83 | `'</section>'` → `''` | 위와 같다(카드 닫는 위치) |
| web/views/review.ts:75 | 강조하지 않는 행의 `''` → `"Stryker was here!"` | 위와 같다(표 행 태그) |

### 다 (48건)

이전 차수 리포트의 "다" 48건을 그대로 옮긴다. 제품 코드가 바뀌지 않아 이유도 같다. 새 스펙 항목이 이 중 어떤 것을 정한 동작으로 바꾸지는 않았다(AC37 Q33은 `liqTarget`의 Removed 건너뛰기를 정했고 그 줄 변이는 모두 잡힘).

| 위치 | 변이 | 같은 이유 |
|---|---|---|
| lib/review.ts:177 | `/^Auto checks pass/` → `/Auto checks pass/` | `RT`는 고정 상수이고 그 글자를 포함하는 항목은 모두 그 글자로 시작한다 |
| lib/review.ts:218, 698 (2건) | `checks.length === t.checks.length` → `true` | app.ts가 항상 `checksOf`(길이 = 항목 수)로 만든다 |
| lib/review.ts:266 (2건), 295 | `gl[key]?.` 옵셔널 제거, `?? ''` 대체 | `payload.g` 키는 `globals` 키이고 모두 `GL`에 있다 |
| lib/review.ts:279 | `req.type === 'settings'` → `true` | `kind: "collat"`은 settings payload에만 있다(5.2) |
| lib/review.ts:289 (3건) | 조건 변이 | fees · mins kind는 settings에만 있고 limits는 1단계에 없다(5.1) |
| lib/review.ts:436, 441, 635 (3건) | settings kind 분기 변이 | 위와 같다 |
| lib/review.ts:420, 425 (2건) | toggle_on 분기 변이 | toggle_on kind는 넷뿐이다(5.2, 5.1 입력 계약) |
| lib/review.ts:393 (2건) | `g !== ''` 변이 | `payload.gate`는 게이트 id이거나 없다(5.2) |
| lib/review.ts:462 (2건), 463 | 정규식 앵커 제거, `if (m)` → `true` | 볼트 id는 늘 "VLT-" + 숫자다 |
| lib/review.ts:472 | `?? ''` 대체 | 게이트 kind는 셋뿐이다(5.2) |
| lib/review.ts:498 | `'0.0'` → `''` | LTV null 포지션은 이미 Alert 2라 settings 승인으로 새 기록이 생기지 않는다 |
| lib/review.ts:506, 527, 532 (3건) | `msgs` 초기값 · 문구 | 반환값을 호출처가 버린다(AC58이 토스트를 띄우지 않도록 정함) |
| lib/review.ts:517 (2건) | `a > ao` 변이 | 달라지는 것은 버려지는 `msgs`뿐이다 |
| lib/review.ts:510, 512, 514, 523 (2건), 530 (6건) | 옵셔널 제거 | `before`와 마켓 · 담보 행이 늘 있다 |
| lib/review.ts:516 (2건) | `g && o` 변이 | g와 o는 함께 null이거나 함께 null이 아니다 |
| lib/review.ts:545, 590, 630, 647, 656 (5건), 619 | 대상 확인 분기 변이 | `targetStale`이 먼저 확인한다(품질 지적 1) |
| lib/review.ts:659 | switch `default` 변이 | gate_remove는 1단계에 생기지 않는다 |
| lib/review.ts:682 | `'On approval'` → `''` | 대체 문구가 쓰이지 않는다(품질 지적 2) |
| views/review.ts:38, 49, 50 (3건) | `?? ''` 대체 | 비활성일 때 `g.short`는 늘 값이 있다 |
| views/review.ts:96 (2건) | 체크 상자 속성 대체 `''` → 다른 글자 | `<input>`에 알 수 없는 속성만 더해진다 |

## E2E 테스트

추가한 흐름(`e2e/apr-002-verify-2.test.ts`)
- AC59 AC46: 대상 담보가 없는 settings collat 요청의 검토 화면을 열면 Request 카드에 표가 없고 Type · Target · Change만 보인다. 체크하고 [Approve]를 누르면 "Changed by another action. Try again."이 뜨고 In Review 그대로다
- AC14 AC57 Q36: fee 0.5 → 0.501 요청은 Current · Requested가 둘 다 "0.50%"여도 그 행에 강조와 "Changed"가 있고 lenderFee 같은 값 행에는 없다. 승인하면 "REQ-L-0012 approved — applied"와 `globals.fee` 0.501

개발 담당 E2E(`e2e/apr-002-change.test.ts`)가 덮는 새 흐름: AC38 Q35(Enter 줄바꿈), AC58(토스트 하나), AC61, AC62(네 경우). 이전 차수 E2E는 그대로 통과했다.

## 결함 목록

없음

## 품질 지적

이전 차수와 같다(제품 코드 변경 없음).

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/lib/review.ts:545, 590, 619, 630, 647, 656 | `applyRequest`의 대상 확인 분기는 `targetStale`이 먼저 확인해 실행되지 않는다(방어 분기) |
| 2 | 하 | web/lib/review.ts:682 | `FROM[kind] ?? 'On approval'`의 대체 문구는 1단계에서 쓰이지 않는다 |
| 3 | 하 | web/lib/review.ts:505-535 | `recalcGrades`가 돌려주는 문구 목록을 호출처가 버린다(AC58로 토스트를 띄우지 않게 정해져 쓸 곳이 없다) |
| 4 | 하 | web/lib/review.ts:218, 698 | 체크 완료 판정이 `reviewGate`와 `approveRequest`에 중복돼 있다 |

## 테스트 이의 답변

없음

## 추가하거나 고친 테스트 파일

- `test/apr-002-verify-2.test.ts` (새 파일, 5개): AC37 Q33(`payload.gate`가 있을 때 다른 게이트 · Removed 행 건너뛰기, gate 없는 요청이 다른 게이트 행만 남으면 막힘), AC14 · AC54 · AC57 Q34 · Q36 불변식(고정 씨앗 임의 300건: 강조 = 원래 값 `!==`, stale = 모든 키 같음(빈 객체 포함), 승인 시 `payload.g` 키만 반영), AC61(사유가 빈 칸 · 공백 · 9자여도 조건이 깨졌으면 stale), AC39 대조
- `e2e/apr-002-verify-2.test.ts` (새 파일, 2개): 위 E2E 절
- 이전 차수 검증 테스트(`test/apr-002-verify.test.ts`, `e2e/apr-002-verify.test.ts`)는 새 스펙과 어긋나지 않아 고치지 않았다. 개발 담당 테스트 파일은 고치지 않았다

## 스펙 질문

이전 차수 질문 1~10은 spec.md에 답이 적혀 옮기지 않는다(1 → AC59, 2 → AC60, 3 → 4절 용어 Q30, 4 → AC61, 5 → AC62, 6 → AC37, 7 → AC54 Q34, 8 → AC38 Q35, 9 → AC58, 10 → AC14 · AC54 · AC57 Q36).

1. (이전 11, 스펙 검토 5-1) Deactivated 볼트의 vault_change 요청은 [Approve]가 활성으로 보이지만 누를 때마다 막혀 반려로만 풀린다. 의도인지 확인이 필요하다.
2. (이전 12, 스펙 검토 5-2) Deactivated 볼트도 toggle_on vdep 승인으로 Active가 된다(AC57 (2)). vault_change만 막는 것이 의도인지 확인이 필요하다.
