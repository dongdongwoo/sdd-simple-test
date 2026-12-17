판정: PASS
회차: 1
차수: 0

# APR-002 검증 리포트

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 통과 (1138개, 실패 0. 검증 추가 56개 포함) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 통과 (520개, 실패 0. 검증 추가 8개 포함) |
| `npx stryker run --mutate …` | 아래 "변이 테스트" |

## 변이 테스트

변이 점수: 94.55% (전체 1082, 잡음 1023, 살아남음 59)
살아남은 변이 분류: 가 0건, 나 11건, 다 48건, E2E로 확인 0건, 범위 밖 0건

- 대상(changed-ranges.sh main 출력 중 단위 테스트로 판정한 것): `web/lib/review.ts`(전체, 새 파일), `web/views/review.ts`(전체, 새 파일), `web/lib/requests.ts:4-5,40-40,45-49,78-94`
- 시간을 줄이려고 commandRunner 명령을 이 변경과 관련된 단위 테스트 파일로 좁힌 임시 설정(커밋하지 않음)으로 돌렸다: `test/apr-002.test.ts`, `test/apr-002-verify.test.ts`, `test/earn-004*.test.ts`(3개), `test/lst-001-change.test.ts`, `test/dash-001-verify-2.test.ts`. 좁힌 범위라 살아남은 수는 전체 테스트로 돌린 것보다 크거나 같다.
- 실행 이력: 1차 1082개 중 132개 생존(87.80%) → 검증 테스트 추가 → 2차 60개 생존(94.45%) → `review.ts:378` 1개를 잡는 테스트 추가 → 3차(그 줄만) 잡음. 위 점수는 2차 결과에 3차를 반영한 값이다.
- 기준 90 이상이다.
- **측정하지 못한 범위: `web/app.ts:28-31,202-212,603-673`(DOM 코드, 단위 테스트로 실행되지 않음).** 활성 변이를 브라우저 번들에 넣어(esbuild banner로 `__stryker__.activeMutant` 주입) E2E(`e2e/apr-002.test.ts`, `e2e/apr-002-verify.test.ts`)로 판정하는 실행을 시도했으나(변이 87개, 공유 sandbox 때문에 동시 실행 1) 58분 제한 안에 끝나지 않아 결과가 없다. 이 줄들의 변이는 점수와 분류에 들어 있지 않다. 이 줄의 동작(체크, 승인, 반려 모달, 두 번 누름, 포커스, 토스트)은 E2E 테스트로 확인했다(아래 E2E 절).

### 나 (스펙이 정하지 않은 동작, 11건)

| 위치 | 변이 | 이유 |
|---|---|---|
| web/lib/review.ts:281 | `if (!c) return null` → `if (false)` | 그리는 시점에 settings collat 대상 담보가 없으면 표를 빼는 대신 오류가 난다. 그리는 시점 대상 없음의 화면은 스펙에 없다(스펙 질문 1) |
| web/lib/review.ts:321 | `if (!m) return null` → `if (false)` | 같은 경우의 mkt_register 대상 마켓(스펙 질문 1) |
| web/lib/review.ts:306 | lp_register 표 `changed: false` → `true` | 2열 표 행에 강조 색(`hl-warn`)이 붙는다. 강조 규칙은 AC13 · AC14(3열 표)만 정했다(스펙 질문 2) |
| web/lib/review.ts:316 | gate_register 표 `changed: false` → `true` | 위와 같다 |
| web/lib/review.ts:328 | mkt_register 표 `changed: false` → `true` | 위와 같다 |
| web/views/review.ts:73 | `d.cols.length === 3` → `true` | 2열 표 마지막 칸이 굵게(`.b`) 보인다. 2열 표 글꼴은 스펙에 없다 |
| web/views/review.ts:48 | `'<div class="acts">'` → `''` | 머리 버튼 묶음이 깨져 배치가 달라진다. 마크업 구조는 스펙이 정하지 않았다(스펙 질문 3) |
| web/views/review.ts:51 | `'</div>'` → `''` | 위와 같다(닫는 태그 누락) |
| web/views/review.ts:54 | `'<header class="page-head"><div class="ph-main">'` → `''` | 머리 틀이 빠져 배치가 달라진다(스펙 질문 3) |
| web/views/review.ts:83 | `'</section>'` → `''` | Request 카드가 닫히지 않아 카드 배치가 달라진다(스펙 질문 3) |
| web/views/review.ts:75 | 강조하지 않는 행의 `''` → `"Stryker was here!"` | `<trStryker was here!>`가 되어 표 행 마크업이 깨진다. 보이는 글자는 같지만 표 구조가 달라질 수 있어 "다"로 두지 않았다(스펙 질문 3) |

### 다 (어떤 입력에서도 결과와 화면이 같음, 48건)

| 위치 | 변이 | 같은 이유 |
|---|---|---|
| lib/review.ts:177 | `/^Auto checks pass/` → `/Auto checks pass/` | `RT`는 고정 상수이고 "Auto checks pass"를 포함하는 항목은 모두 그 글자로 시작한다 |
| lib/review.ts:218, 698 | `checks.length === t.checks.length` → `true` (2건) | `reviewGate` · `approveRequest`의 `checks`는 app.ts가 항상 `checksOf`(길이 = 항목 수)로 만든다. 길이가 다른 배열이 들어올 경로가 없다 |
| lib/review.ts:266 | `gl[key]?.[1]` 옵셔널 제거, `?? ''` → 다른 글자 (2건) | `payload.g`의 키는 `globals` 키(5.1 · 5.2)이고 다섯 키 모두 `GL`에 있어 `gl[key]`가 늘 있다 |
| lib/review.ts:295 | `gl[k]?.[0]` 옵셔널 제거 | 위와 같다 |
| lib/review.ts:279 | `req.type === 'settings'` → `true` | `kind: "collat"`은 settings payload에만 있다(5.2). 다른 유형의 kind는 mexp · Enter 등이라 둘째 조건에서 갈린다 |
| lib/review.ts:289 (3건) | `&&` → `\|\|`, 각 조건 → `true` | fees · mins kind는 settings에만 있고, settings의 그 밖의 kind(limits)는 1단계에 생기지 않는다(5.1, Q13) |
| lib/review.ts:436, 441, 635 (3건) | settings kind 분기 → `true` / `return false` → `true` | 위와 같다(limits는 계약 밖) |
| lib/review.ts:420, 425 (2건) | toggle_on vexp · vdep 분기 → `true`, 알 수 없는 kind의 `return false` → `true` | toggle_on kind는 mexp · mblk · vexp · vdep 넷뿐이다(5.2). mexp · mblk는 앞 분기에서 끝난다 |
| lib/review.ts:393 (2건) | `g !== ''` → `true`, `''` → 다른 글자 | `payload.gate`는 게이트 id 문자열이거나 없다(5.2). 빈 문자열이 들어올 경로가 없다 |
| lib/review.ts:462 (2건), 463 | 정규식 앵커 제거, `if (m)` → `true` | 볼트 id는 예시 데이터와 AC27 채번 모두 "VLT-" + 숫자라 앵커 유무와 관계없이 늘 일치한다 |
| lib/review.ts:472 | `GATE_PREFIX[kind] ?? ''` → 다른 글자 | 게이트 kind는 Enter · Liquidator · Vault뿐이다(5.2) |
| lib/review.ts:498 | `'0.0'` → `''` | `ltvText`는 알림 기록을 만들 때만 불린다. LTV가 null인 포지션(평가액 0)은 승인 전에도 이미 Liquidatable · Alert 2라 settings 승인으로 새 기록이 생기지 않는다 |
| lib/review.ts:506, 527, 532 (3건) | `msgs` 초기값 · 문구 | `recalcGrades`의 반환값은 `applyRequest`가 버린다(다른 호출처 없음). 화면과 데이터에 나타나지 않는다 |
| lib/review.ts:517 (2건) | `a > ao` → `true` / `>=` | `a <= ao`면 반복문이 돌지 않아 달라지는 것은 버려지는 `msgs`뿐이다 |
| lib/review.ts:510, 512 (2건) | `prev?.g`, `prev?.a` 옵셔널 제거 | `before`는 반영 직전에 같은 positions로 만들어 모든 포지션 키가 있다 |
| lib/review.ts:514, 523 (2건), 530 | `m?.col`, `c?.a1`, `c?.a2`, `m?.lltv` 옵셔널 제거 | 모든 포지션의 마켓과 그 마켓의 담보가 데이터에 있다(공통 문서 §7). 승인으로 마켓 · 담보 행이 지워지지 않는다 |
| lib/review.ts:516 (2건) | `g && o` → `true` / `g \|\| o` | Grade가 null인지는 포지션 status와 debt로만 정해지고 settings 승인은 이 둘을 바꾸지 않는다. 그래서 g와 o는 함께 null이거나 함께 null이 아니다 |
| lib/review.ts:545, 590, 630, 647, 656 (5건) | 대상 확인 `if (x)` → `true` | `applyRequest`는 `approveRequest`에서 `targetStale`이 대상 존재를 확인한 뒤에만 불린다. 품질 지적 1 |
| lib/review.ts:619 | `if (!x) return` → `false` | 위와 같다(lp_revoke) |
| lib/review.ts:659 | switch `default` 변이 | default에 오는 유형은 gate_remove뿐이고 1단계에 생기지 않는다(5.1, Q13) |
| lib/review.ts:682 | `'On approval'` → `''` | `histRow`에 오는 kind는 collat · fees · mins뿐이라 대체 문구가 쓰이지 않는다. 품질 지적 2 |
| views/review.ts:38 | `why()`의 `''` → 다른 글자 | `why()`는 체크 상자가 비활성이고 In Review일 때만 불리며, 그때 `g.short`는 늘 값이 있다(본인 요청 또는 역할 불일치) |
| views/review.ts:49, 50 (2건) | `g.short ?? ''` → 다른 글자 | `button()`은 비활성일 때만 이유를 그린다. In Review에서 비활성이면 `g.short`가 늘 있다 |
| views/review.ts:96 (2건) | 체크 상자의 `' checked'` · `' disabled'` 대체 `''` → 다른 글자 | `<input>` 안에 알 수 없는 속성(`stryker`, `was`, `here!`)만 더해진다. 화면과 동작이 같다 |

## E2E 테스트

추가한 흐름(`e2e/apr-002-verify.test.ts`)
- AC6 AC20 AC55 EX1: 역할 ops로 열면 버튼 · 체크 상자가 disabled, Tab이 건너뛰고, 다섯 컨트롤 옆에 "Own request", 강제로 눌러도 상태가 바뀌지 않는다
- AC7 AC10 AC55 EX2: 역할 co로 열면 모두 비활성, 배너와 옆 글자 "Needs Approver"
- B13 AC38 AC40 AC53: 키보드만으로 반려 모달 열기, 사유 입력, 반려, 포커스 [← Approvals]
- AC24 AC48: 화면을 그린 뒤 저장 검사가 실패하게 바뀌면 [Approve]가 "Auto checks failed on re-run" 토스트를 띄우고 아무것도 바뀌지 않는다
- AC22 AC26 AC41 EX11 EX12: ops가 `newReq`로 만든 요청을 appr가 화면에서 체크하고 승인한다
- B10 B12: 1280px에서 settings collat · fees(긴 주소) · mkt_register · lp_register · gate_register 검토 화면이 잘리거나 가로 스크롤되지 않고 콘솔 오류가 없다
- B11: 400px에서 fees · mkt_register · lp_register 검토 화면의 문서 가로 스크롤이 없다
- B14: 라이트 · 다크에서 배너, 옆 글자, 배지, 표, 체크 항목, 활성 버튼, 반려 모달, 반려 배너의 명도 대비가 4.5:1 이상

개발 담당 E2E(`e2e/apr-002.test.ts`)가 덮는 흐름: AC4, AC9 AC22 AC53, AC21, AC38, AC39, AC40 AC44, AC47(두 건), AC48 EX25, AC49, AC52, AC41, AC45, B11.

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/lib/review.ts:545, 590, 619, 630, 647, 656 | `applyRequest`의 대상 확인 분기(`if (m)`, `if (v)`, `if (!x) return`, `if (c)`, `if (l)`)는 `targetStale`가 먼저 확인하므로 실행되지 않는다. 값이 없을 때를 막는 방어 분기다 |
| 2 | 하 | web/lib/review.ts:682 | `FROM[kind] ?? 'On approval'`의 대체 문구는 1단계에서 쓰이지 않는다(limits는 5.1에서 빠짐) |
| 3 | 하 | web/lib/review.ts:505-535 | `recalcGrades`가 문구 목록을 돌려주지만 호출처(`applyRequest`)가 버린다. 쓰이지 않는 반환값이다(dev-notes에 이유가 있다) |
| 4 | 하 | web/lib/review.ts:218, 698 | 체크 완료 판정(`checks.length === … && every`)이 `reviewGate`와 `approveRequest`에 중복돼 있다 |

## 테스트 이의 답변

없음

## 추가하거나 고친 테스트 파일

- `test/apr-002-verify.test.ts` (새 파일, 56개): 1단계 모든 유형의 머리 · 카드 · 확인 항목(AC1 AC12 AC19 AC43), 모든 유형 승인의 감사 기록 · setHist(AC22 AC23), 판정 순서(AC10 AC11 AC55), 판정 · 화면 불변식(임의 400건), 승인 실패 시 무변경 불변식(임의 300건), 반려 사유 규칙 불변식(임의 400건), 채번 불변식(AC27 AC29 AC41), recalcGrades를 공통 문서 §8 정의와 대조하는 불변식(AC33, 임의 150건), 스펙 검토 부록 A의 vault_change · vdep 칸(AC26 AC28 AC54 AC57), 첫 행이 아닌 대상(AC26 AC32 AC33 AC35), 보이는 글자 전체(R1~R5), 토스트 문구, AC30 · AC31 · AC36 · AC37 · AC49 경계
- `e2e/apr-002-verify.test.ts` (새 파일, 8개): 위 E2E 절
- 개발 담당 테스트 파일은 고치지 않았다

## 스펙 질문

1. (dev-notes 구현에서 정한 사항, 변이 review.ts:281, 321) 화면을 그리는 시점에 settings collat 대상 담보나 mkt_register 대상 마켓이 데이터에 없으면 Request 카드를 어떻게 보이는가? 구현은 상세 표를 빼고 AC12의 세 값만 보인다.
2. (변이 review.ts:306, 316, 328, views/review.ts:73) 2열 상세 표(AC15~AC17)의 행 강조와 값 칸 글꼴은 정하지 않았다. 구현은 강조하지 않고 일반 글꼴이다. 이대로 고정할지 정해 주세요.
3. (변이 views/review.ts:48, 51, 54, 75, 83) 검토 화면 마크업 구조(머리 틀, 버튼 묶음, 카드 닫기, 표 행 태그)는 스펙이 정하지 않아 단위 테스트로 고정하지 않았다. 배치는 B10 · B11 E2E로만 본다.
4. (dev-notes) 반려 실행 시점에 조건(AC49 (2))도 깨지고 사유도 10자 미만이면 어느 쪽이 먼저인가? 구현은 조건 재확인을 먼저 해 모달을 닫고 "Changed by another action. Try again."을 보인다.
5. (dev-notes) 승인 · 반려가 stale · autofail로 끝났을 때의 포커스. AC53은 처리가 끝났을 때만 정했다. 구현은 누른 버튼이 활성이면 그 버튼, 아니면 [← Approvals].
6. (dev-notes) 같은 addr · 게이트의 청산자 행이 여럿일 때(AC51로 생김) liq_remove 대상. 구현은 Removed가 아닌 첫 행.
7. (dev-notes) `payload.g`가 빈 fees · mins 요청은 "모든 키가 이미 같다"(AC54)로 보아 막는다.
8. (dev-notes) 반려 모달 Reason 칸(textarea)의 Enter는 줄바꿈을 넣는다. AC38이 따르는 FND-001 공통 모달의 "입력 칸 Enter는 아무 동작 없음"이 여러 줄 칸에도 적용되는지 정해 주세요.
9. (dev-notes) AC33 `recalcGrades`의 "Notices sent: …" 토스트를 띄우지 않는다(바로 뒤 승인 토스트가 덮는다는 이유). 이전 값은 반영 직전 값을 쓴다.
10. (스펙 검토 2 4-1, 부록 A2 · B1 · B2 `미정`) AC14 강조와 AC54 · AC57 "같은 값" 판정을 원래 값으로 비교하는가, `glv` 표시 값으로 비교하는가(예: fee 0.5 → 0.501). 구현은 원래 값(`!==`)으로 비교한다. 테스트하지 않았다.
11. (스펙 검토 5-1) Deactivated 볼트의 vault_change 요청은 [Approve]가 활성으로 보이지만 누를 때마다 막혀 반려로만 풀린다. 의도인지 확인이 필요하다.
12. (스펙 검토 5-2) Deactivated 볼트도 toggle_on vdep 승인으로 Active가 된다(AC57 (2)). vault_change만 막는 것이 의도인지 확인이 필요하다.
