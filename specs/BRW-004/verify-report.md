판정: PASS
회차: 1
차수: 1

## 회차 이력

- 차수 0, 1회차: PASS, 결함 0건(품질 지적 하 3건, 스펙 질문 9건 → 스펙 보강 Q24~Q33으로 모두 답변)

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm run typecheck` | 통과 |
| `npm run lint` | 통과 |
| `npm test` | 756개 모두 통과(검증 담당 `test/brw-004-verify.test.ts` 14개, 개발 담당 `test/brw-004-change.test.ts` 12개 포함) |
| `npm run e2e`(빌드 포함) | 428개 모두 통과(검증 담당 `e2e/brw-004-verify.test.ts` 8개 포함) |
| `npx stryker run --mutate web/lib/position.ts:31-31,web/lib/position.ts:38-38,web/lib/position.ts:45-45,web/lib/position.ts:64-64,web/views/position.ts:82-82,web/views/position.ts:166-172,web/app.ts:747-773` | 71개 중 잡음 28, 살아남음 43. 살아남은 43개는 모두 이전 차수에서 살아남은 변이와 같다(새로 잡힌 변이 없음) |

변이 테스트 범위: 이전 차수 리포트 커밋(`56b8718`) 뒤로 제품 코드(`web/`)가 바뀌지 않았다(`git diff --stat 56b8718 HEAD -- web`가 비어 있다. 바뀐 것은 `specs/`와 `test/brw-004-change.test.ts`뿐). 그래서 전체를 다시 돌리지 않고, 이전 차수에서 살아남은 변이가 있는 줄만 대상으로 돌려 새 테스트가 잡는지 확인했다. 이전 차수의 `web/app.ts:771:26`(화면 등록 설정 객체) 변이는 객체가 774행까지 이어져 이번 줄 범위에 들어가지 않았다. 이 변이는 이전 차수와 같이 "E2E로 확인"으로 둔다.

## 변이 테스트

변이 점수: 86.98% (전체 338, 잡음 294, 살아남음 44)
살아남은 변이 분류: 가 0건, 나 0건, 다 15건, E2E로 확인 29건, 범위 밖 0건

- 점수는 이전 차수 전체 실행 결과(338개 중 294개를 잡음)에 이번 재실행에서 새로 잡힌 0건을 더한 값이다. 기준 90에 못 미친다. 변이 테스트가 단위 테스트만 돌려 `web/app.ts` 변이 32건을 잡을 수 없다. `web/app.ts`를 빼면 306개 중 294개, 96.08%다. "가"가 0건이라 판정에는 넣지 않았다.

"다" 목록(이전 차수와 같음. 제품 코드가 바뀌지 않아 이유도 그대로다)

| 파일 위치 | 변이 | 이유 |
|---|---|---|
| web/lib/position.ts:31:7 | `if (!m)` → `if (false)` | 마켓이 없을 때만 실행된다. 5.1이 "`mkt`에 해당하는 마켓이 있다"를 앞단 보장으로 정해 계약 안의 어떤 입력에서도 `m`이 있으므로 이 분기는 실행되지 않고 결과가 같다 |
| web/lib/position.ts:31:27 | throw 문구 → 빈 글자 | 위 분기 안의 문구라 실행되지 않는다 |
| web/lib/position.ts:38:7 | `if (!c)` → `if (false)` | 마켓 `col`의 `collat` 항목이 있다는 것이 5.1 앞단 보장이라 실행되지 않는다 |
| web/lib/position.ts:38:27 | throw 문구 → 빈 글자 | 위 분기 안의 문구라 실행되지 않는다 |
| web/lib/position.ts:45:7 | `if (pr === undefined)` → `if (false)` | `price[col]`이 있다는 것이 5.1 앞단 보장이라 실행되지 않는다 |
| web/lib/position.ts:45:41 | throw 문구 → 빈 글자 | 위 분기 안의 문구라 실행되지 않는다 |
| web/lib/position.ts:64:10 | `n > 0n` → `n >= 0n` | `n`이 0일 때만 결과가 갈린다. 원래는 `{n:0, d:1}`, 변이는 `{n:0, d:100·10^e}`로 둘 다 값 0이다. 이 값을 쓰는 `fmtRatio`는 "0.00", `addCollateralToMax`는 분자 0이라 `ceilDiv` 결과 0으로 같다 |
| web/views/position.ts:82:15 | `lp && gap` → `lp \|\| gap` | `liqGapPct`는 `liqPriceOf`가 null일 때만 null을 돌려주므로(`web/lib/borrow.ts` 195~196행) 두 값은 늘 함께 null이거나 함께 값이 있다. 값이 있는 Ratio 객체는 0이어도 참이라 두 식의 결과가 같다 |
| web/views/position.ts:166:32 | `e[2] ?? ''` 기본값 → "Stryker was here!" | 사건 한 건은 늘 네 칸이다(5.1 "읽는 필드가 빠지지 않는다", AC26). 기본값이 쓰이지 않는다 |
| web/views/position.ts:169:24 | `e[0] ?? ''` 기본값 변경 | 같은 이유 |
| web/views/position.ts:170:24 | `e[1] ?? ''` 기본값 변경 | 같은 이유 |
| web/views/position.ts:172:41 | `e[3] ?? ''` 기본값 변경 | 같은 이유 |
| web/app.ts:749:102 | `x && view.contains(x)` → `x \|\| view.contains(x)` | `x`가 null이면 `view.contains(null)`이 거짓이라 원래와 같고, `x`가 있으면 원래는 `view.contains(x)`를 본다. id `pos-resend`, `pos-back`은 `positionHtml`만 만들고 그 HTML은 `#view` 안에만 들어가므로 `view.contains(x)`가 늘 참이다 |
| web/app.ts:754:26 | `route.id ?? ''` 기본값 → "Stryker was here!" | `resolveRoute`는 position 화면의 `id`를 늘 글자로 채운다(`#/position`도 `id: ""`). 기본값이 쓰이지 않는다 |
| web/app.ts:773:59 | `c.id ?? ''` 기본값 → "Stryker was here!" | 같은 이유 |

"E2E로 확인" 29건(모두 `web/app.ts`, 단위 테스트가 이 파일을 불러오지 않음. 이전 차수와 같음)

| 줄 | 변이 | 잡는 E2E 테스트(`e2e/brw-004.test.ts`) |
|---|---|---|
| 747:38, 748:19, 749:18, 749:53, 749:95, 749:102(false, true) | `focusAfterPosResend` 본문 비움 · `el('')` · 빈 배열 · map/find 콜백 바꿈 · 조건 상수화 | "AC43 AC59 EX31 …포커스 pos-back", "AC58 AC59 EX37 …포커스 pos-back" |
| 750:3 | `target?.focus` → `target.focus` | "AC43 AC59: 모달을 연 뒤 포지션이 없어지면 not found…", "AC58 AC59 EX37" |
| 752:34, 752:49 | ← Positions 동작 비움 · 동작 이름 빈 글자 | "AC6 AC52" |
| 753:42, 754:14, 755:39, 755:46(true, false, `!==`), 762:63 | [Resend notice] 동작 비움 · id 바꿈 · 포지션 찾기 바꿈 · 적용 콜백 비움 | "AC30~AC36 EX19" |
| 757:7(false, `&&`, `p`), 757:40 | 누름 시점 재판정 바꿈 · 다시 그리기 비움 | "AC58 AC59 EX37" |
| 757:7(true), 757:13 | 늘 다시 그림 · 판정 반대 | "AC30~AC36 EX19" |
| 771:14, 771:26, 773:11, 773:31, 773:51 | 화면 등록 이름 · 설정 · render 바꿈 | "AC1 AC4 AC13 AC18 AC20 EX1~EX4" |
| 773:68 | `c.tab ?? …` → `c.tab && …` | "AC19 AC50 AC53"(History 본문 확인) |

## E2E 테스트

이번 차수에 더한 흐름(`e2e/brw-004-verify.test.ts`)
- AC24 AC46 AC47 EX5 EX24: 1280px · 400px에서 POS-0084 게이지를 실제 배치로 잰다. 경계선 4개(Max · Alert 1 · Alert 2 · LLTV)가 같은 크기로 보이고 각 비율 위치(±1.5px)에 있음, 현재 LTV 막대가 하나이고 글자가 없으며 72.12% 위치, 눈금 글자 6개가 순서대로 같은 폭의 칸에 놓여 게이지 폭을 채우고 "0%"는 칸 왼쪽, "70%"는 칸 오른쪽, 나머지 넷은 칸 가운데
- AC61 EX38: POS-0084 `status`를 Liquidated로 바꿔 다시 그리면 배지 "Liquidated"만, 배너 · [Resend notice] 없음, LTV "50.5%", 게이지가 그려지고 막대 72.12%
- AC10 EX39: `notice.t`를 "Alert 1 (email)"로 바꾸면 [Resend notice]가 사라지고 배너에 알림 글자가 그대로 보임
- AC62 EX40: ACRED `max` 1e-7이면 카드 "1e-7%", 눈금 "Max 1e-7%", 배너 "Max Borrow LTV 1e-7%"

이전 차수에 더한 흐름(그대로 씀): B14 명도 대비(라이트 · 다크), B10 B12 1280px 잘림 · 가로 스크롤 · 콘솔 오류, B13 Tab 키 도달과 `pos-back` Enter, B13 키보드만으로 재발송.

AC60의 1280px · 400px 판정(Q32)은 개발 담당 `e2e/brw-004.test.ts` "AC60 B10 B11"이 두 폭에서 문서 · `.main` · 카드에 가로 스크롤이 없음, Detail 칸 줄바꿈, 1280px에서 `.table-wrap` 안 가로 스크롤도 없음을 검사한다. 400px에서는 `.table-wrap` 안 스크롤을 단언하지 않아 AC60이 허용한 범위와 맞다. 검증 내용을 읽고 확인했다.

## 결함 목록

없음

## 품질 지적

제품 코드가 이전 차수 뒤로 바뀌지 않아 이전 지적을 그대로 옮긴다.

| 번호 | 심각도 | 파일 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/lib/position.ts:29~47 | `marketOfPos`, `priceOfPos`는 `web/lib/borrow.ts`의 비공개 `marketOf`, `priceOf`와 같은 로직의 중복이다. 없애려면 기존 `borrow.ts`가 그 함수를 내보내도록 고쳐야 해서 "하"로 둔다 |
| 2 | 하 | web/lib/position.ts:107~112 | `positionOracleBadge`는 `borrow.ts` `oracleBadge`와 판정 순서가 같고 글자만 다르다. 24/5 판정도 `borrow.ts`의 비공개 `is245`를 다시 썼다. 고치려면 기존 `borrow.ts`를 바꿔야 해서 "하" |
| 3 | 하 | web/lib/position.ts:31, 38, 45 / web/views/position.ts:166~172 | 입력 계약(5.1) 안에서는 실행되지 않는 방어 분기(마켓 · 담보 · 가격 없음의 throw, 사건 칸의 `?? ''`). 값이 없을 때를 막는 방어 분기라 "하" |

## 테스트 이의 답변

없음

## 추가하거나 고친 테스트 파일

- `test/brw-004-verify.test.ts`(고침): 새 스펙에 맞춰 불변식 입력을 넓혔다. 알림 종류에 숫자로 읽을 수 없는 단계 "Alert 1 (email)", "Alert 2x"를 더하고(AC10, EX39, Q25), 상태에 Liquidated를 더해 Repaid · Liquidated에 `debt` > 0이 남은 입력을 섞었다(AC61, Q24). 기대값 계산은 원래도 상태와 무관하게 LTV · 게이지를 구하고 k를 `Number(t.slice(6))`로 읽어 새 스펙과 맞았고, 입력만 이 경우를 만들지 않았다. 테스트 이름에 AC61을 더했다.
- `e2e/brw-004-verify.test.ts`(고침, 4개 더함): 위 "E2E 테스트"의 이번 차수 흐름

보강으로 새로 정해진 항목의 단위 테스트는 개발 담당 `test/brw-004-change.test.ts`가 다룬다. 검증 내용을 읽고 확인했다: AC10 EX39 · 평가액 0 + 읽을 수 없는 k, AC23 Market closed neu, AC40 id 이름 · 중복 없음, AC46 네 경계선 · 구간 색, AC47 6등분 칸 · CSS 정렬, AC55 `GT[Grade]` 배지 다섯 경우, AC57 거절 사유 두 가지(키 없음 · 감사 기록 비어 있음은 반영), AC61 Liquidated · Repaid, AC62 `max` 1e-7과 소수 단계값 · `lltv` 원값. spec-review 부록에서 `미정`이던 칸(A-7 · A-8 아주 작은 단계값, A-9 · A-12 · B-16 판정 폭, A-15 · B-11 감사 기록 대상 없음)은 이번 보강으로 정해졌고 위 테스트와 이번 E2E가 검사한다.

## 스펙 질문

없음

이전 차수 스펙 질문 9건은 모두 spec.md에 답이 적혀 옮기지 않는다: 1 → Q24(AC61), 2 → Q28(AC23), 3 → Q29(AC46), 4 → Q30(AC47), 5 → Q31(AC55), 6 → Q32(AC60), 7 → Q27(AC62), 8 → Q26(AC57), 9 → Q25(AC10).
