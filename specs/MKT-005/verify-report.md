판정: PASS
회차: 1
차수: 0

# MKT-005 검증 리포트

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 통과 (1299개, 검증 테스트 9개 포함) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 통과 (643개, 검증 E2E 11개 포함. 테스트 이의로 고친 `e2e/mkt-004-verify.test.ts` B13 포함) |
| `npx stryker run --mutate web/app.ts:31-31,web/app.ts:45-49,web/app.ts:1046-1046,web/app.ts:1062-1154,web/lib/gateActions.ts,web/views/gateActions.ts,web/views/gates.ts:158-159,web/views/gates.ts:162-162,web/views/gates.ts:176-176,web/views/gates.ts:179-179,web/views/gates.ts:182-182,web/views/gates.ts:184-184` | 아래 변이 테스트 |
| `npx stryker run --mutate web/app.ts:1110-1110,web/lib/gateActions.ts:114-114,web/lib/gateActions.ts:206-206,web/views/gateActions.ts:55-55` (테스트 추가 뒤 살아남은 줄 다시 실행) | 25개 중 17개 잡음, 8개 살아남음. 살아남은 8개는 첫 실행과 같은 변이다(단위 테스트로는 app.ts를 잡을 수 없고, 나머지는 아래 "나" · "다") |

변이 대상은 `changed-ranges.sh main` 출력 그대로다. 개발 담당은 app.ts를 빼고 97.54%로 적었지만, 이 리포트는 app.ts 변경 줄을 넣은 점수다.

## 변이 테스트

변이 점수: 60.99% (전체 323, 잡음 197, 살아남음 126)
살아남은 변이 분류: 가 0건, 나 7건, 다 37건, E2E로 확인 82건, 범위 밖 0건

변이 점수가 CLAUDE.md 기준 90에 못 미친다. 살아남은 126개 중 122개가 `web/app.ts`(DOM 이벤트 연결)이고 변이 테스트 명령이 단위 테스트만 돌리기 때문이다. lib · views만 보면 200개 중 196개(98.0%)를 잡는다. "가"가 0건이라 판정에는 넣지 않았다(릴리스 관문 대상).

첫 실행에서 "가"였던 1건(`web/app.ts:1110` 정규식 `/^liq-remove-(\d+)$/` → `/^liq-remove-(\d)$/`, 청산자가 10명을 넘으면 10번째부터 [Remove]가 동작하지 않음. R11)은 E2E `e2e/mkt-005-verify.test.ts` "R11 AC27 AC29 AC45: 청산자가 10명을 넘을 때…"를 더해 잡았다. 작업 폴더 안 임시 사본에 그 변이를 넣고 빌드해 그 E2E가 실패하는 것을 확인했고 사본은 지웠다. 그래서 "E2E로 확인"에 셌다.

### 나 (7건)

| 파일 위치 | 변이 | 분류 이유 |
|---|---|---|
| web/lib/gateActions.ts:206 | `liqGate(x) === target.gate` → `true` | 같은 주소의 청산자 행이 `gate`만 다르게 여럿 있거나, 모달을 연 뒤 대상 행의 `gate`가 바뀌면 제출 때 찾는 행이 달라진다. 스펙이 정하지 않았다(spec-review-2 부록 A-3 · B-5 "미정"). 스펙 질문 1 |
| web/app.ts:1081 | `again instanceof HTMLButtonElement && !again.disabled` → `true` | [Retry sync] 뒤 포커스가 비활성 버튼으로 가 `document.body`에 남는다. 재시도 뒤 포커스 위치는 스펙에 없다. 스펙 질문 3 |
| web/app.ts:1081 | `&&` → `\|\|` | 위와 같다 |
| web/app.ts:1081 | `!again.disabled` → `again.disabled` | 위와 같다 |
| web/app.ts:1100 | `{ fallback: … }` → `{}` | [Remove] 제출 뒤 연 버튼이 사라졌을 때 포커스가 [+ Add liquidator] 대신 `document.body`가 된다. 스펙 질문 4 |
| web/app.ts:1100 | `() => document.getElementById(…)` → `() => undefined` | 위와 같다 |
| web/app.ts:1153 | `closeModalInternal(true)` → `false` | Remove 모달 제출(요청 생성 · AC40 동시 변경) 뒤 포커스를 돌리지 않는다. [Submit for approval]로 닫을 때의 포커스는 FND-001 R16 목록(✕, Esc, Cancel, Apply now)에 없다. 스펙 질문 4 |

### 다 (37건)

| 파일 위치 | 변이 | 어떤 입력에서도 결과가 같은 이유 |
|---|---|---|
| web/lib/gateActions.ts:114 | 새 Tx의 `st: 'Submitted'` → `""` | 같은 함수 안에서 돌려주기 전에 `tx.st = 'Confirmed'`로 덮어쓴다. 중간 값을 읽는 코드가 없다 |
| web/views/gateActions.ts:55 | `if (!it)` → `if (false)` | `it`가 없으면 다음 줄 `it.n`에서 예외가 나므로 어느 쪽이든 예외로 끝난다(테스트도 `assert.throws`만 본다). 화면에서는 순번 0 또는 `findIndex` 결과로만 불러 `it`가 늘 있다 |
| web/views/gateActions.ts:55 | 예외 문구 → `` ` ` `` | 위와 같다. 문구는 어디에도 보이지 않는다 |
| web/app.ts:1075 | `!g \|\| !isAutoGate(g)` → `false` | [Retry sync] 버튼은 MKT-004가 Enter · Vault 카드에만 그리므로 누를 때 `g`는 늘 있는 자동 게이트다 |
| web/app.ts:1075 | `\|\|` → `&&` | 위와 같은 이유로 원래 식과 변이 식이 모두 거짓이다 |
| web/app.ts:1077 | `!r` → `false` | `retrySync`는 게이트 id가 `gates`에 없을 때만 null인데 `g`는 `gates`에서 고른 것이다 |
| web/app.ts:1081 | `(…)?.focus()` → `(…).focus()` | 고르는 대상은 버튼이거나 `gate-select-<id>` 링크이고, 선택된 게이트의 링크는 목록에 늘 있다 |
| web/app.ts:1081 | 조건 → `false` | 재시도 뒤 그 게이트의 행은 모두 Member · Removed가 되어 `gateSync`가 Synced이므로 다시 그린 [Retry sync]는 늘 비활성이다. 원래 식도 늘 링크를 고른다 |
| web/app.ts:1086 | 조건 · 부분 조건 → `false` (6건: 전체 2건, `\|\|` · `&&` 바꾸기 2건, `g.kind !== …` 1건, `g.st !== …` 1건) | [+ Add liquidator] 버튼은 Registered인 Liquidator 카드에만 그려지므로(R14) 누를 때 원래 식이 늘 거짓이다 |
| web/app.ts:1094 | `!l \|\| !g` → `false`, `\|\|` → `&&` (2건) | `liq-remove-<n>`은 `liqs` 순번으로 그려져 `l`이 늘 있고 선택 게이트 `g`도 늘 있다 |
| web/app.ts:1105 | `t?.closest` → `t.closest` | 마우스 · 키보드 click 이벤트의 target은 늘 Element다 |
| web/app.ts:1110 | 정규식 `^` 지움, `$` 지움 (2건) | `.gate-members` 안 id 있는 버튼은 `gate-retry-sync`, `gate-add-liquidator`, `liq-remove-<n>`뿐이라 앞뒤 고정 여부로 결과가 달라지지 않는다 |
| web/app.ts:1111 | `if (m)` → `true` | 이 분기에 오는 버튼은 `liq-remove-<n>`뿐이라 `m`이 늘 있다 |
| web/app.ts:1119 | 조건 · 부분 조건 → `false` (2건), `\|\|` → `&&` (2건) | 기관 선택은 Add 모달 안에만 있고 모달을 열 때 `liqAdd`가 정해지며, 선택지 값은 `LIQ_INST`의 `n`이라 `it`와 KYB 칸이 늘 있다 |
| web/app.ts:1128 | 조건 · 부분 조건 → `false` (4건), `\|\|` → `&&` (4건) | 제출 버튼은 Add 모달 안에만 있어 `modal`, `liqAdd`, 기관, 두 입력 칸이 늘 있다 |
| web/app.ts:1131 | `r.kind === 'invalid'` → `true` | `submitAddLiq`는 `stale`을 돌려주지 않으므로 이 줄에 오면 늘 `invalid`다 |
| web/app.ts:1142 | 조건 · 부분 조건 → `false` (2건), `\|\|` → `&&` (2건) | 제출 버튼은 Remove 모달 안에만 있어 `modal`, `liqRm`, Reason 칸이 늘 있다 |

### E2E로 확인 (82건, 모두 `web/app.ts`)

`e2e/mkt-005.test.ts`(개발 담당)와 `e2e/mkt-005-verify.test.ts`(검증)가 잡는다. 줄별로 잡는 테스트:
- 1069, 1073, 1075(`true`, `g`, `isAutoGate(g)`), 1077(`r`, `true`), 1103, 1105(선택자 `""`), 1106(4건), 1107(`!==`, `false`): "AC1 AC2 … EX5: [Retry sync]를 누르면 즉시 확정되고 안내는 하나다"(토스트 · Tx · 콘솔 오류 없음)
- 1084, 1086(`true`, `g`, `===` 2건, `""` 2건), 1107(`true`), 1108(`false`, `!==`): "AC13 AC15 AC16 AC38 EX6: [+ Add liquidator] 모달"
- 1087(2건), 1123, 1128(`true`, 불리언 5건), 1130(`true`, `""`), 1137: "AC21 AC22 AC23 AC32 EX8"(요청 · 모달 닫힘 · 포커스)
- 1130(`===`, `false`, `{}`), 1131(`false`, `!==`, `""`): "AC19 AC20 AC37 EX9 EX14 EX16"(안내 문구 · 모달 열림)
- 1115, 1116(4건), 1119(`true`, 불리언 4건): "AC18 EX7"(KYB 값)
- 1091, 1092, 1094(`true`, `l`, `g`), 1095(`canRemoveLiq`, `true`), 1099, 1108(`true`), 1109, 1110(`\D+`), 1111(`false`), 1139, 1142(`true`, 불리언 3건), 1145(`true`, `!==`, `""`), 1151(`false`, `!==`, `""`): "AC27 AC29 AC30 AC31 AC35 EX10 EX13"
- 1095(`false`, `{}`): "AC25 EX12"
- 1145(`false`, `{}`): "AC28 AC41 EX11 EX18"
- 1151(`true`): "AC40 EX19"
- 1110(`(\d)`): 검증 "R11 AC27 AC29 AC45: 청산자가 10명을 넘을 때 11번째 행의 [Remove]…"

## E2E 테스트

추가한 흐름(`e2e/mkt-005-verify.test.ts`)
- 6장 "빠르게 두 번": Add · Remove의 [Submit for approval]을 두 번 눌러도 요청이 한 건씩
- 6장 · Q4: [Retry sync]를 두 번 눌러도 Tx 한 건, 버튼 비활성
- 6장 · AC26: Member 2명 중 1명이 해제 검토 중일 때 나머지 1명의 [Remove]가 모달을 열고 요청을 만든다
- AC43: IME 조합 중 Enter(`la`, `ld`, `lr`)로 제출되지 않는다
- B13: [Retry sync], Add(키보드로 기관 바꾸기 포함), Remove를 키보드만으로 끝까지 한다
- B13 · AC43: 두 모달에서 Tab 포커스가 모달 안에 머문다
- B10 · B11 · B12: 폭 1280px · 400px에서 두 모달(긴 주소 · Reason, LG-02 카드 포함)과 재시도 뒤 화면이 넘치지 않고 문서 가로 스크롤 · 콘솔 오류가 없다
- B14: 두 모달 글자 대비 4.5:1 이상(라이트 · 다크)
- R11 · AC27 · AC29 · AC45: 청산자 11명일 때 `liq-remove-11`

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 파일 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/app.ts:1081 | 재시도 뒤 다시 그린 [Retry sync]가 활성인 경우를 고르는 분기는 실행되지 않는다. 재시도가 그 게이트의 대기 행을 모두 확정해 버튼이 늘 비활성이다. 버튼이 아직 남는 경우를 막는 방어 분기라 "하" |
| 2 | 하 | web/app.ts:1131 | `if (r.kind === 'invalid')`는 늘 참이다(`submitAddLiq`는 `stale`을 돌려주지 않는다). 두 제출 함수가 같은 결과 타입을 써서 생긴 방어 분기 |
| 3 | 하 | web/app.ts:1075, 1077, 1086, 1094, 1119, 1128, 1142 | 값이 없을 때를 막는 조건이 화면에서는 실행되지 않는다(위 "다" 목록). 값이 없을 때를 막는 방어 분기 |

## 테스트 이의 답변

- `e2e/mkt-004-verify.test.ts` "B13 AC40 AC33": 이의가 맞다. MKT-005 R5 · AC13은 [+ Add liquidator]를 누르면 모달을 열고, R11 · AC27은 Member가 2명 이상이면 [Remove]가 모달을 연다. 이 테스트가 고정한 "모달 0개"는 MKT-004 R12의 "대상 스펙 구현 전" 동작이다. 테스트를 고쳐 Enter로 모달이 열리고(1개), Esc로 닫으면(MKT-005 AC43, FND-001 R16) 연 버튼으로 포커스가 돌아오며, 선택 · 주소는 그대로인지를 본다.

## 추가하거나 고친 테스트 파일

- 추가: `test/mkt-005-verify.test.ts` (Retry sync · 청산자 수 · 입력 정리 · Add · Remove 제출의 불변식, 씨앗 고정 임의 입력. EX2 행 이름 대조, AC33 · AC34의 LG-02 대상, AC44 여러 상태)
- 추가: `e2e/mkt-005-verify.test.ts` (위 E2E 흐름)
- 고침: `e2e/mkt-004-verify.test.ts` "B13 AC40 AC33" (테스트 이의)

불변식 테스트의 임의 입력 수: Retry sync 200, 청산자 수 300, 입력 정리 500, Add 제출 300, Remove 제출 300. 실패하면 그 입력을 메시지로 출력한다.

## 스펙 질문

1. (spec-review-2 부록 A-3 · B-5 "미정", 개발 노트 "구현에서 정한 사항") Remove 제출 때 "그 청산자"를 어떻게 찾는가. 구현은 모달을 열 때 기억한 주소와 그 행의 게이트(`gate`, 없으면 LG-01)가 같고 `st`가 Member인 행을 찾는다. 같은 주소의 행이 `gate`만 다르게 여럿 있거나, 모달이 열린 사이 대상 행의 `gate`가 바뀌면 결과가 달라진다(예: `liqs`에 {addr "0x1", gate 없음, Member}와 {addr "0x1", gate "LG-02", Member}가 있고 gate 없음 행의 [Remove]로 모달을 연 뒤 그 행이 Removed가 되면 구현은 stale로 처리한다. 주소만 보면 Member 행이 남아 있어 AC40의 "그 청산자 주소의 행이 … Member가 아니거나"를 어느 행으로 읽는지 정해지지 않았다). 변이 `web/lib/gateActions.ts:206`.
2. (spec-review-2 부록 B-1 "미정") `liq_remove`의 대상 게이트(`payload.gate`, `target`)를 모달을 열 때 정하는가, 제출할 때 정하는가. 구현은 열 때 정한다.
3. (개발 노트 "구현에서 정한 사항") [Retry sync] 뒤 포커스 위치. 구현은 다시 그린 [Retry sync]가 활성이면 그 버튼, 비활성이면 그 게이트의 Gate 칸 링크(`gate-select-<id>`)에 둔다. 변이 `web/app.ts:1081`.
4. (개발 노트 "구현에서 정한 사항") Remove 모달을 [Submit for approval]로 닫은 뒤(요청 생성, AC40 동시 변경) 포커스 위치. FND-001 R16은 ✕ · Esc · Cancel · Apply now로 닫을 때 연 버튼으로 돌리고, 연 버튼이 없으면 `document.body`에 둔다고 한다. 구현은 연 [Remove]가 해제 검토 중이 되어 사라지면 [+ Add liquidator]에 둔다. Add 모달 제출 뒤에는 연 버튼으로 돌아간다. 변이 `web/app.ts:1100`, `web/app.ts:1153`.
5. (개발 노트 "구현에서 정한 사항") `liq_remove` 대상 게이트 id가 `gates`에 없으면 구현은 AC40과 같이 요청을 만들지 않고 "Changed by another action. Try again."을 띄운다. 5.1 입력 계약으로는 생기지 않는 경우다.
6. (개발 노트 "구현에서 정한 사항") Add liquidator 제출 때 열린 게이트가 아직 Registered인지 다시 확인하지 않는다. AC40 같은 제출 시 재확인은 Remove에만 있다.
7. (개발 노트 "구현에서 정한 사항") 재시도 Tx 해시의 16진 4자리는 `Math.random()`으로 0~0xffff를 뽑아 4자리로 0 채움한다(프로토타입은 4자리가 안 될 수 있다). AC9 형식에는 맞는다.
