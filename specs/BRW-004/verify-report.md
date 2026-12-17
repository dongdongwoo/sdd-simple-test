판정: PASS
회차: 1
차수: 0

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm run typecheck` | 통과 |
| `npm run lint` | 통과 |
| `npm test` | 744개 모두 통과(검증 담당 `test/brw-004-verify.test.ts` 14개 포함) |
| `npm run e2e`(빌드 포함) | 424개 모두 통과(검증 담당 `e2e/brw-004-verify.test.ts` 4개 포함) |
| `npx stryker run --mutate web/app.ts:34-34,web/app.ts:745-775,web/lib/position.ts,web/views/components.ts:154-196,web/views/position.ts` | 1차(검증 테스트를 더하기 전): 338개 중 잡음 293, 살아남음 45, 86.69% |
| `npx stryker run --mutate web/lib/position.ts:29-46,web/lib/position.ts:64-64,web/views/position.ts:82-82,web/views/position.ts:164-173` | 2차(검증 테스트를 더한 뒤, 1차에서 살아남은 lib · views 변이가 있는 줄만): 51개 중 잡음 39, 살아남음 12. 1차 "가"였던 `web/lib/position.ts:37` 변이가 잡혔다 |

변이 대상은 `.claude/skills/sdd-build/changed-ranges.sh main`의 출력 그대로다(위 1차 명령의 `--mutate` 값).

## 변이 테스트

변이 점수: 86.98% (전체 338, 잡음 294, 살아남음 44)
살아남은 변이 분류: 가 0건, 나 0건, 다 15건, E2E로 확인 29건, 범위 밖 0건

- 점수는 1차 전체 실행에 2차 재실행에서 새로 잡힌 1건을 더한 값이다. 기준 90에 못 미친다. 변이 테스트가 단위 테스트(`test/*.test.ts`)만 돌리므로 `web/app.ts` 변이 32건은 단위 테스트로 잡을 수 없다. `web/app.ts`를 빼면 306개 중 294개를 잡아 96.08%다. "가"가 0건이라 판정에는 넣지 않았다.
- 1차의 "가" 1건(테스트를 더해 해결): `web/lib/position.ts:37` `collatOfPos`의 `find((x) => x.a === col)` → `find(() => true)`. BUIDL · tAAPL 포지션의 Max Borrow LTV, Alert 1 / Alert 2, 게이지 경계 · 눈금 글자, 배너 복귀 문구가 ACRED 단계값으로 바뀌는데(AC17, AC20, AC24, AC25) 개발 테스트는 ACRED 포지션의 전체 값만 봤다. `test/brw-004-verify.test.ts`의 "AC17 AC20 AC24 AC25: BUIDL 포지션(POS-0077)…"과 세 포지션 불변식 테스트로 잡는다.

"다" 목록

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
| web/app.ts:749:102 | `x && view.contains(x)` → `x \|\| view.contains(x)` | `x`가 null이면 `view.contains(null)`이 거짓이라 원래와 같고, `x`가 있으면 원래는 `view.contains(x)`를 본다. id `pos-resend`, `pos-back`은 `web/views/position.ts`의 `positionHtml`만 만들고 그 HTML은 `#view` 안에만 들어가므로 `view.contains(x)`가 늘 참이다. 작업 폴더 안 임시 사본에 넣어 `e2e/brw-004.test.ts` 18개를 돌려 모두 통과함을 확인했다(사본은 지웠다) |
| web/app.ts:754:26 | `route.id ?? ''` 기본값 → "Stryker was here!" | `resolveRoute`는 position 화면의 `id`를 늘 글자로 채운다(`#/position`도 `id: ""`). 기본값이 쓰이지 않는다 |
| web/app.ts:773:59 | `c.id ?? ''` 기본값 → "Stryker was here!" | 같은 이유 |

"E2E로 확인" 29건(모두 `web/app.ts`, 단위 테스트가 이 파일을 불러오지 않음)

| 줄 | 변이 | 잡는 E2E 테스트(`e2e/brw-004.test.ts`) |
|---|---|---|
| 747:38, 748:19, 749:18, 749:53, 749:95, 749:102(false, true) | `focusAfterPosResend` 본문 비움 · `el('')` · 빈 배열 · map/find 콜백 바꿈 · 조건 상수화 | "AC43 AC59 EX31 …포커스 pos-back", "AC58 AC59 EX37 …포커스 pos-back" |
| 750:3 | `target?.focus` → `target.focus` | "AC43 AC59: 모달을 연 뒤 포지션이 없어지면 not found…", "AC58 AC59 EX37" (임시 사본에서 이 둘과 "AC43 AC59 EX31"이 실패함을 확인) |
| 752:34, 752:49 | ← Positions 동작 비움 · 동작 이름 빈 글자 | "AC6 AC52: ← Positions는 Borrow 화면 All 탭…" |
| 753:42, 754:14, 755:39, 755:46(true, false, `!==`), 762:63 | [Resend notice] 동작 비움 · id 빈 글자 · 포지션 찾기 바꿈 · 적용 콜백 비움 | "AC30~AC36 EX19: POS-0066 재발송" |
| 757:7(false, `&&`, `p`), 757:40 | 누름 시점 재판정 바꿈 · 다시 그리기 비움 | "AC58 AC59 EX37" (757:40은 임시 사본에서 실패함을 확인) |
| 757:7(true), 757:13 | 늘 다시 그림 · 판정 반대 | "AC30~AC36 EX19" |
| 771:14, 771:26, 773:11, 773:31, 773:51 | 화면 등록 이름 · 설정 · render 바꿈 | "AC1 AC4 AC13 AC18 AC20 EX1~EX4: POS-0084 화면" |
| 773:68 | `c.tab ?? …` → `c.tab && …` | "AC19 AC50 AC53: 탭을 누르면 본문만 바뀌고…"(History 본문 확인) |

## E2E 테스트

추가한 흐름(`e2e/brw-004-verify.test.ts`)
- B14 AC14 AC22 AC25: 라이트 · 다크에서 POS-0084(배너 warn), POS-0091(배너 bad), POS-0102(배너 neu)의 배너 글자, 머리 줄, LTV 색조 글자, 카드 라벨 · 값, 게이지 눈금 글자, ← Positions, 탭, History 칸 글자의 명도 대비가 4.5:1 이상
- B10 B12: 1280px에서 예시 포지션 8개의 Overview · History를 차례로 열어 `#view` 안에서 잘리거나 가로로 스크롤되는 요소가 없고 제목이 잘리지 않으며 콘솔 오류가 없음
- B13 AC6 AC40 AC53: Tab 키만으로 `pos-back`, `pos-resend`, `pos-tab-overview`, `pos-tab-history`에 닿고, `pos-back`에서 Enter를 누르면 `#/borrow`
- B13 AC30 AC33 AC34: 키보드만으로 [Resend notice] 모달을 열고 Reason code를 고르고 Tab으로 Apply now에 가서 Enter. History 맨 위 행과 배너 `sent` 확인

개발 담당 E2E(`e2e/brw-004.test.ts` 18개)는 탭 전환 · replace · 포커스(AC19, AC50, AC53), 잘못된 탭 값(AC18, EX32), ← Positions(AC6, AC52), 재발송 기록(AC30~AC36, EX19, EX20, EX30), 취소 · Esc · 포커스 가둠(AC37, AC54), 연타(AC38), 재판정(AC43, AC58, AC59, EX31, EX37), 키 없는 `posEvents`(AC57, EX36), 역할(AC42), 새로 고침(AC51), not found(AC56, EX33), 게이지 토큰 색(AC46), Detail 줄바꿈 · 폭(AC60, B10, B11)을 다룬다. 검증 내용을 읽고 확인했다.

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 파일 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/lib/position.ts:29~47 | `marketOfPos`, `priceOfPos`는 `web/lib/borrow.ts`의 비공개 `marketOf`, `priceOf`와 같은 로직의 중복이다. 없애려면 기존 `borrow.ts`가 그 함수를 내보내도록 고쳐야 해서 "하"로 둔다 |
| 2 | 하 | web/lib/position.ts:107~112 | `positionOracleBadge`는 `borrow.ts` `oracleBadge`와 판정 순서가 같고 글자만 다르다. 24/5 판정도 `borrow.ts`의 비공개 `is245`를 다시 썼다. 고치려면 기존 `borrow.ts`를 바꿔야 해서 "하" |
| 3 | 하 | web/lib/position.ts:31, 38, 45 / web/views/position.ts:166~172 | 입력 계약(5.1) 안에서는 실행되지 않는 방어 분기(마켓 · 담보 · 가격 없음의 throw, 사건 칸의 `?? ''`). 값이 없을 때를 막는 방어 분기라 "하" |

## 테스트 이의 답변

없음

## 추가하거나 고친 테스트 파일

- `test/brw-004-verify.test.ts`(새 파일, 14개)
  - 불변식: 고정 씨앗(20261217)으로 만든 임의 입력 450개(ACRED · BUIDL · tAAPL 포지션, `qty` · 가격 · `debt` 소수 0~6자리, 평가액 0 · `debt` 0 · Repaid 섞음, 알림 종류 6가지)에서 Grade 배지, [Resend notice] 표시, 배너 전체 글자와 색조, Collateral · Oracle price · Debt at maturity · LTV(+Grade 글자) · Max · Alert · LLTV 칸, 게이지 현재 LTV 위치를 스펙 식(정수 계산, 절반은 0에서 먼 쪽)으로 독립 계산한 값과 비교. 같은 입력은 같은 결과, 탭을 바꿔도 머리 · 배너가 같음. 실패하면 입력을 메시지에 보인다(AC2 AC10 AC11 AC13~AC17 AC19 AC20 AC22~AC24 AC41 AC45 AC48 AC49 AC55)
  - 불변식: 임의 입력 300개에서 배너의 추가 담보 n만큼 더하면 LTV ≤ Max, n−1이면 > Max(AC17 AC48)
  - 고정 입력: BUIDL 포지션의 단계값 · LLTV · 게이지 · 복귀 문구(AC17 AC20 AC24 AC25), LTV 정확히 52% · 55%와 그 1e-6 아래(AC10 AC14 AC48, 부록 B-6), `a1` = `a2`(부록 A-8), `qty` 0 + 가격 0(AC45, 부록 B-8), 만기 경과 + 평가액 0과 먼 날짜 `D+365`(AC5, 부록 B-4), 만기일 00:00Z와 직전 23:59:59.999Z(AC5, 부록 B-3), 청산가 8.3705 → "8.371"과 대비 −8.25% → "-8.3%", 상환액 956.305 → "956.31", Debt 4,604.305 → "4,604.31", 수량 1,000.5 → "1,001", 가격 9.1235 → "9.124", 평가액 9.125 → "9.13"(AC16 AC17 AC20 AC49, 부록 B-7), Rate 소수 6자리 원값(부록 A-6), 빈 Detail(부록 A-10)
- `e2e/brw-004-verify.test.ts`(새 파일, 4개): 위 "E2E 테스트" 목록

## 스펙 질문

1. Repaid · Liquidated 포지션에 `debt` > 0이 남아 있을 때의 LTV 칸과 게이지: 6장 "포지션이 Repaid 또는 Liquidated" 행은 "LTV는 `—`, 게이지 없음"이라고 하지만, AC20 · AC21 · AC24는 공통 `ltv`(상태를 보지 않음)가 null일 때만 `—`와 게이지 없음으로 정해 두 항목이 이 입력에서 맞지 않는다. 재현: 예시 데이터에서 POS-0084의 `status`만 "Liquidated"로 바꾸면 LTV 칸 "50.5%"와 게이지가 그려진다(Grade 배지 · 배너 · 버튼은 없음). 예시 데이터에는 이런 포지션이 없다. 어느 쪽을 따르는가?
2. (구현에서 정한 사항) 오라클 배지 "Market closed · last price"의 색조: AC23이 정하지 않았고 구현은 neu다(BRW-001 `oracleBadge`의 Market closed와 같음).
3. (구현에서 정한 사항) 게이지의 Max · Alert 1 · LLTV 경계에도 Alert 2와 같은 얇은 경계선(`.g-mark`)을 그린다. AC46은 "Alert 2는 warn 구간 안의 경계선으로만 둔다"만 정했다.
4. (구현에서 정한 사항) 눈금 글자 6개를 6등분 칸에 두고 첫 글자는 왼쪽, 마지막은 오른쪽, 나머지는 가운데로 맞춘다(AC47 "고르게 나눈 위치"의 정렬은 스펙에 없음).
5. (구현에서 정한 사항) Overview LTV 칸의 Grade 글자를 `GT` 색조 배지로 보인다(AC55가 배지를 허용).
6. (구현에서 정한 사항, 검토 spec-review 4-1 · spec-review-2 5-2 미정) History Detail 칸은 `min-width:160px`라 400px에서는 표가 `.table-wrap` 안에서 가로로 스크롤될 수 있다. AC60의 판정 폭과 `.table-wrap` 안 스크롤 허용 여부가 정해지지 않았다.
7. (검토 spec-review-2 4-1, 부록 A-7 · A-8 미정) 단계값 · `lltv`에 소수 자릿수가 많은 아주 작은 값이 오면 원값을 그대로 붙여 "1e-7%"처럼 보일 수 있다. 계약에 "소수 6자리 이하"를 더할지, 표시를 `fmt`로 바꿀지 정해지지 않았다. 테스트하지 않았다.
8. (검토 spec-review 4-2 · spec-review-2 4-2, 부록 B-11 미정) AC57의 "감사 기록 대상이 없을 때"가 무엇인지 정해지지 않았다. 지금 코드는 포지션 없음과 표시 조건 불일치만 거절한다. 테스트하지 않았다.
9. AC10의 단계 k를 "`notice.t`의 7번째 글자부터를 숫자로 읽은 값"으로 정했는데, "Alert 1 (email)"처럼 숫자 뒤에 글자가 붙으면 구현(`Number(t.slice(6))`)은 NaN이라 버튼을 숨긴다. 앞의 숫자만 읽는지(parseInt) 정해지지 않았다. 예시 데이터의 `notice.t`는 "Alert 1", "Alert 2", "D-7"뿐이라 지금은 차이가 없다.
