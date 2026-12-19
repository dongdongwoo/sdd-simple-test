판정: PASS
회차: 1
차수: 0

# LST-002 검증 리포트

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 통과(1527개, 검증 테스트 `test/lst-002-verify.test.ts` 18개 포함) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 통과(840개, 검증 테스트 `e2e/lst-002-verify.test.ts` 14개 포함) |
| `npx stryker run --mutate "web/app.ts:62-64,web/app.ts:528-531,web/app.ts:533-536,web/app.ts:585-589,web/app.ts:618-621,web/app.ts:1314-1314,web/app.ts:1452-1544,web/lib/requestChange.ts,web/views/requestChange.ts"` (검증 테스트 추가 전, 기본 설정 = 전체 단위 테스트) | 423개 중 잡음 278, 살아남음 145, 44분 |
| `npx stryker run --mutate "web/lib/requestChange.ts:130-130"` (검증 테스트 추가 후) | 3개 모두 잡음 |

대상 목록은 `.claude/skills/sdd-build/changed-ranges.sh main`의 출력 그대로다.

## 변이 테스트

변이 점수: 65.96% (전체 423, 잡음 279, 살아남음 144)
살아남은 변이 분류: 가 0건, 나 0건, 다 44건, E2E로 확인 100건, 범위 밖 0건

- 점수는 첫 전체 실행(잡음 278)에 두 번째 실행에서 새로 잡힌 1개(lib 130줄)를 더한 값이다. 기준 90에 못 미치는 것은 `web/app.ts`의 변이 137개가 단위 테스트로 닿지 않는 DOM 연결 코드라서다(lib 96.67%, views 98.68%). "가"는 0건이므로 판정에는 넣지 않는다.
- 첫 실행에서 "가"였던 1건: `web/lib/requestChange.ts:130` `v === 0 ? 0 : v` → `false ? 0 : v`. Borrower Fee Rate에 `-0`을 넣으면 요약이 "0.50% → -0.00%"가 된다. Q2 질문에 적힌 D14("음수 0은 0으로 보인다")가 정한 표시라서 `test/lst-002-verify.test.ts` "AC21 AC33 Q2(D14 …)"를 더했고 두 번째 실행에서 잡혔다.
- 첫 실행에서 E2E에 잡는 테스트가 없던 1건: `web/app.ts:1541` `closeModalInternal(true)` → `false`(제출 뒤 포커스를 [Request change]로 돌리지 않음). Q16 답 "닫으면 연 버튼으로 포커스를 돌린다"가 정한 동작이라 `e2e/lst-002-verify.test.ts` "AC42 Q16 …"을 더했다. 변이를 작업 폴더의 app.ts에 잠시 넣고 빌드해 이 테스트가 실패하는 것을 확인한 뒤 되돌렸다(`git checkout web/app.ts`).

### 나

없음

### 다 (44건)

lib · views (7건)

| 위치 | 변이 | 이유 |
|---|---|---|
| lib/requestChange.ts:84 | `a ?? ''` → `a ?? 'Stryker was here!'` | `a`가 undefined일 때의 대상 글자는 `evalCollat`에서만 만들어지는데, 그때는 담보 `c`를 찾지 못해 잠금도 찾지 않고 요청도 null이다. 글자가 어디에도 쓰이지 않는다 |
| lib/requestChange.ts:173 | `changed: false` → `true`(담보 없음) | `changed`는 app.ts와 views가 읽지 않는다. Submit 상태는 `request`(null)만 본다 |
| lib/requestChange.ts:174 | `changed: false` → `true`(빈 칸) | 같은 이유. `request`는 null |
| lib/requestChange.ts:192 | `changed: false` → `true`(빈 칸) | 같은 이유 |
| lib/requestChange.ts:194 | `changed: false` → `true`(자릿수 초과) | 같은 이유 |
| lib/requestChange.ts:207 | `gl[k]?.[0]` → `gl[k][0]` | `k`는 `g`의 키이고 `g`는 `G_KEYS`(fee, lenderFee, feeTo, minBorrow, minLend)에서만 만든다. 다섯 키 모두 `GL`에 있어(sample.ts 1466~1482줄) `gl[k]`가 undefined인 경우가 없다 |
| views/requestChange.ts:70 | `select(…, 'noop')` → `select(…, '')` | `data-on` 값만 바뀐다. `rca`의 change는 `onChange`가 id로 먼저 받아 `onRcCollat`으로 처리하고 돌아가므로 `runOn`이 `data-on`을 읽지 않는다 |

app.ts (37건). 아래 "닿지 않음"은 그 함수가 Request change 모달이 열려 있고 해당 요소가 있을 때만 불린다는 뜻이다. `rc`는 열 때마다 새로 정해지고(1502줄) 제출 때 비워지며, `RC_INPUTS` 칸 · 탭 버튼 · `rca` · Submit 버튼은 이 모달 안에만 있다.

| 위치 | 변이 | 이유 |
|---|---|---|
| 528 | `t instanceof HTMLInputElement \|\| (t.id === feeTo && closest)` | 바뀌기 전에도 select가 아닌 input은 다음 줄(`!(t instanceof HTMLSelectElement)`)에서 그냥 돌아갔다. 이제 `onRcFeeToChange`로 가지만 Fees 탭이 아니면 바로 돌아가고, Fees 탭의 숫자 칸은 `feeToValue`가 같은 글자를 돌려줘(지갑 주소와 같은 숫자 글자가 없고 공백 · 줄바꿈이 없다) 값을 바꾸지 않으며 같은 값으로 배너만 다시 계산한다 |
| 528:40 | `t.id === feeTo` → `true` | 위와 같다(모달 안 input만 해당) |
| 585 | `… \|\| t.closest('#modal-root')` | 모달 안에서 앞 분기(RV · RG · RL)가 받지 않은 input 이벤트는 원래 마지막 줄 `[data-filters]` 검사에서 돌아갔다. 이제 `renderRcCheck`로 가는데 다른 모달이면 `rcOpen()`이 null이라 돌아가고, Request change 모달이면 남은 대상은 `rca`의 input 이벤트뿐이며 곧 이어지는 change가 탭 내용을 다시 그려 최종 화면이 같다 |
| 585 | `(t instanceof HTMLInputElement && RC_INPUTS.has(t.id))` → `true` | 위와 같다 |
| 587:11 | `(e instanceof InputEvent && e.isComposing)` → `false` | IME 조합 중인 input 이벤트 앞에는 항상 compositionstart가 와서 `composing`에 칸이 들어 있으므로 `composing.has(t)`만으로도 막힌다 |
| 587:12 | `e instanceof InputEvent` → `false` | 위와 같다 |
| 587:11 | `A && B \|\| C` → `A && B && C` | 조합 중 Chrome의 input 이벤트는 `isComposing`이 참이고 칸이 `composing`에 있어 두 조건이 함께 참이다. 조합이 끝난 뒤에는 둘 다 거짓이다 |
| 618 | `… \|\| t.closest('#modal-root')` | 모달 안의 다른 compositionend는 원래 `[data-filters]` 검사에서 아무 일도 하지 않았고, 이제 `renderRcCheck`가 `rcOpen()` null로 돌아간다. Request change 모달 안의 글자 칸은 모두 `RC_INPUTS`다 |
| 618 | `(t instanceof HTMLInputElement && RC_INPUTS.has(t.id))` → `true` | 위와 같다 |
| 1460 | 조건 → `false` | `rcOpen()`은 모달이 열려 있고 `#rc-foot`가 있을 때만 불리므로(닿지 않음) 원래 조건도 항상 거짓이다 |
| 1460 | `!modal \|\| !qs` → `!modal && !qs` | 위와 같다 |
| 1466 | `''` → `'Stryker was here!'` | `rcForm`은 지금 탭에 있는 칸 id만 읽고, 승인 담보가 없어도 세 숫자 칸은 비활성으로 남아 있어 input이 아닌 경우가 없다 |
| 1482 | 조건 전체 → `false` | `renderRcCheck`는 닿지 않음 조건에서만 불려 `s`, `#rc-check`, `#rc-submit`이 항상 있다 |
| 1482 | `!s \|\| !box` → `false` | 위와 같다 |
| 1482 | `(!s \|\| !box) && !(submit …)` | 위와 같다 |
| 1482 | `!s && !box` | 위와 같다 |
| 1492 | 조건 전체 → `false` | `renderRcPane`은 `onRcCollat`(Collateral 탭이 열려 있을 때)에서만 불려 `#rc-pane`, `#rc-submit`이 항상 있다 |
| 1492 | `!pane && !(submit …)` | 위와 같다 |
| 1495 | `e.request === null` → `true` | `renderRcPane`은 `initialForm`(현재 값)으로만 불려 항상 변경 없음이라 `request`가 null이다. 원래도 항상 `disabled = true`다 |
| 1504 | `?.setAttribute` → `.setAttribute` | 공통 모달 틀은 항상 `.mh [data-modal="close"]`를 그린다 |
| 1504 | `modalEl()?.` → `modalEl().` | 바로 앞 줄에서 모달을 열었다 |
| 1510 | `modalEl()?.` → `modalEl().` | 탭 버튼은 모달 안에만 있어 누를 때 모달이 있다 |
| 1511 | `!s \|\| !body \|\| !isRcKind` → `false` | 닿지 않음. 탭 버튼 세 개의 `data-value`는 모두 `RcKind`다 |
| 1511 | `!s \|\| !body` → `false` | 위와 같다 |
| 1511 | `(!s \|\| !body) && !isRcKind(value) \|\| …` | 위와 같다 |
| 1511 | `!s && !body` | 위와 같다 |
| 1515 | `?.focus` → `.focus` | 방금 그린 본문에 새 탭 버튼이 있다 |
| 1520 | `kind !== 'collat'` → `false` | `rca`는 Collateral 탭에만 있어 원래 조건도 항상 거짓이다 |
| 1520 | `rcOpen()?.kind` → `rcOpen().kind` | 닿지 않음 |
| 1522 | `?.focus` → `.focus` | 방금 그린 탭 내용에 `rca`가 있다(승인 담보가 있어야 `rca`의 change가 생긴다) |
| 1527 | `kind !== 'fees'` → `false` | `rc-feeTo`는 Fees 탭에만 있다 |
| 1527 | `rcOpen()?.kind` → `rcOpen().kind` | 닿지 않음 |
| 1529 | `v !== box.value` → `true` | 같은 글자를 다시 넣는 것뿐이다. 이 change는 칸을 벗어날 때만 생기고(Enter는 FND-001 `onKeydown`이 막는다) 그때 커서 위치는 화면에 남지 않는다 |
| 1535 | `!s` → `false` | Submit 버튼은 모달 안에만 있어 누를 때 `rc`가 있다 |
| 1538 | 조건 → `true` | `target`은 항상 Submit 버튼(HTMLButtonElement)이다 |
| 1538 | 조건 → `false` | 바로 뒤에 `rc = null`과 `closeModalInternal`이 버튼을 DOM에서 지워 두 번째 누름이 버튼에 닿지 않고, 닿더라도 `rcOpen()`이 null이다 |
| 1538 | `disabled = true` → `false` | 위와 같다 |

### E2E로 확인 (100건)

변이 테스트는 단위 테스트(`test/*.test.ts`)만 돌리므로 DOM 연결 코드인 app.ts의 변이는 모두 살아남는다. 잡는 E2E는 아래와 같다(`L` = `e2e/lst-002.test.ts`, `V` = `e2e/lst-002-verify.test.ts`).

| 위치 | 건수 | 변이 | 잡는 E2E |
|---|---|---|---|
| 528 | 7 | 조건 false · true, `\|\| closest`, `true && closest`, `closest("")`, `!==`, 블록 비움 | L "AC9 AC30 AC46 EX13"(칸을 벗어나면 정한 값), L "AC6 AC16 EX2 EX3"(rca change가 feeTo 처리로 빠짐), L "AC36"(역할 선택 상자) |
| 533 | 7 | 조건 false · true, `\|\|`, `!==`, `true && closest`, 블록 비움, `closest("")` | L "AC6 AC16 EX2 EX3", L "AC36", `e2e/mkt-006.test.ts`(모달 안 `rg-kind` 선택 상자가 `onRcCollat`로 빠짐) |
| 585 | 5 | 조건 true · false, `closest("")`, 블록 비움, `instanceof \|\| …` | L "AC7 AC12 AC13 AC14 EX4 EX7 EX9", `e2e/earn-001.test.ts`(필터 글자 칸이 `deliverText`에 닿지 않음) |
| 587 | 5 | `!` 제거, 87:9 true · false, 87:11 true, `instanceof \|\| isComposing` | L "AC7 AC12 …", L "AC45" |
| 618 | 5 | 조건 true · false, `closest("")`, 블록 비움, `instanceof \|\| …` | L "AC45", `e2e/earn-001.test.ts` "AC36"(필터 compositionend) |
| 1314 | 1 | `() => undefined` | L 전체(모달이 열리지 않음) |
| 1456 | 1 | `[]` | L "AC7 AC12 …" |
| 1459~1460 | 7 | 블록 비움, true, `rc \|\|`, `rc && true`, `modal`, `qs`, `qs('')` | L 전체(rcOpen이 null이 되거나 예외) |
| 1464 | 1 | 블록 비움 | L "AC7 AC12 …" |
| 1470~1474 | 12 | rcForm의 탭 분기 · 객체 | L "AC8 AC11 AC15 EX10 EX11 EX12", L "AC10 AC11 AC32 …", L "AC7 AC12 …" |
| 1478, 1482, 1485 | 8 | 블록 비움, true, `s`, `box`, `submit instanceof`, Submit disabled 식 3개 | L "AC7 AC12 …" |
| 1489, 1492, 1495 | 6 | 블록 비움, true, `pane`, `submit instanceof`, disabled 식 2개 | L "AC6 AC16 EX2 EX3"(바꾼 뒤 Submit 비활성 · 값) |
| 1499~1504 | 6 | 블록 비움, `initialForm('')`, `rc={kind:''}`, `rc={}`, `querySelector('')`, `setAttribute('')` | L "AC1 AC3 …"(aria-selected, #rc-close), L "AC26 AC40", L "AC25" |
| 1508~1511 | 10 | 블록 비움, `querySelector('')`, 조건 true · false, `&& value === s.kind`, `s`, `body`, `isRcKind`, `\|\| false`, `!==` | L "AC8 …", L "AC26 AC40"(선택된 탭 다시 누름) |
| 1519~1521 | 5 | 블록 비움, true, `=== 'collat'`, `''`, `initialForm('')` | L "AC6 AC16 EX2 EX3" |
| 1526~1529 | 6 | 블록 비움, true, `=== 'fees'`, `''`, 1529 false, `v === box.value` | L "AC9 AC30 AC46 EX13" |
| 1533~1535 | 3 | 블록 비움, `if (s)`, true | L "AC18 …" |
| 1541 | 1 | `closeModalInternal(false)` | V "AC42 Q16 …"(이번 회차에 추가, 변이를 넣어 실패 확인) |
| 1542 | 4 | 토스트 조건 true · false · `!==` · `''` | L "AC18 …"(생성 토스트), L "AC23"(거절 토스트) |

## E2E 테스트

추가한 흐름(`e2e/lst-002-verify.test.ts`, 14개)
- AC34 EX6 EX25: BUIDL · tAAPL을 차례로 제출한 뒤 다시 열면 ACRED와 잠금 배너, 탭을 오가도 같은 기본 담보(AC26)
- AC39: BUIDL의 Active 마켓을 모두 Paused로 바꾸면 lowest LLTV 100, Alert 2 99 통과
- AC23: (다) 검사 실패(LLTV 47 마켓 추가), (가) Fees 잠금, (다) Minimums 변경 없음 — 누르는 순간 거절 · 토스트 · 요청 없음
- AC28 AC6 B13: Collateral 선택 상자를 화살표 키로 바꾸고, Tab으로 Submit에 가서 Enter로 제출
- AC29: 5.3 표의 id 전부, `rc-feeTo`의 maxlength 500, 요율 칸이 숫자 칸
- AC37: Fees 탭에 Examples 도움말 없음
- AC41 AC9: 줄바꿈이 든 값을 실제 클립보드로 붙여 넣으면 공백으로 바뀌고 정한 값으로 판정 · 다시 채움
- AC43: IME 조합 중 Enter와 각 입력 칸의 Enter로 요청이 생기지 않음
- AC40: 기본이 아닌 담보 + 값 변경 뒤 선택된 탭을 키보드로 다시 눌러도 그대로
- B14(라이트 · 다크): 모달 배너(info · ok · bad) · 라벨 · 탭 · 버튼 · 제목 · "No approved collateral" 대비 4.5:1 이상
- B10 B11 AC27(1280 · 400): 500자 Fee recipient와 400자 잠금 요약이 있어도 모달 안 요소가 넘치지 않고 문서 가로 스크롤 없음
- AC42 Q16: 제출(생성 · 거절) · Cancel · ✕로 닫으면 포커스가 [Request change]로 돌아옴

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/app.ts:1460, 1466, 1482, 1492, 1504, 1510, 1515, 1520, 1522, 1527, 1535 | 값이 없을 때를 막는 방어 분기(`rcOpen`의 비우기 조건, `rcValue`의 `''`, 요소 없음 검사, `?.`)가 실제 흐름에서 실행되지 않는다(위 "다" 목록) |
| 2 | 하 | web/lib/requestChange.ts:163~194 | `RcEval.changed`는 화면 코드가 읽지 않고, 빈 칸 · 자릿수 초과 · 담보 없음일 때는 실제 변경 여부와 관계없이 false로 둔다. 테스트에서만 쓰이는 필드라 이름과 뜻이 어긋날 여지가 있다 |

## 테스트 이의 답변

없음(dev-notes.md에 테스트 이의가 없다)

## 추가하거나 고친 테스트 파일

- `test/lst-002-verify.test.ts`(새 파일, 18개): 고정 입력(AC3 AC4 승인 아닌 담보가 섞인 경우, AC34 승인 아닌 담보가 맨 앞, AC16 AC17 Rejected · Approved · 다른 type · 빈 requests, AC21 Fees 세 항목 순서, AC23 Fees 잠금 · 변경 없음 · 누른 시점 id와 at, AC32 글자 기준 자릿수, AC31 AC32 판정 순서, AC38 경계값, AC39 Paused 제외, AC41 AC9 줄바꿈, Q2 D14 음수 0 표시)와 불변식 6개(Collateral 판정 공식, Fees · Minimums g · 요약 · 제출 가능, Minimums 자릿수, Fee recipient 정규화, checkBanner, 반복 제출). 난수 씨앗 고정, 실패하면 입력을 메시지로 낸다
- `e2e/lst-002-verify.test.ts`(새 파일, 14개): 위 "E2E 테스트" 목록
- 개발 담당 테스트 파일은 고치지 않았다

## 스펙 질문

dev-notes.md "구현에서 정한 사항"에서 옮긴 것
1. 승인 담보가 없을 때(AC35) Collateral LTV steps 탭에는 검사 배너가 없다. 스펙은 배너를 정하지 않았다.
2. 숫자 칸 "-0"은 0으로 읽는다. 요약 표시는 Q2(D14)대로 0이지만, payload에 `0`을 담을지 입력 그대로 `-0`을 담을지(AC33 "payload에는 입력 값 그대로")는 스펙이 정하지 않았다. 예: Borrower Fee Rate `-0` 제출 → 지금 payload `{kind:"fees", g:{fee:0}}`.
3. 숫자 칸은 `type="number" step="any"`이고, 브라우저가 숫자로 읽지 못하는 글자는 빈 값이 되어 "Enter a value"로 판정된다.
4. 소수 자릿수(AC32)는 첫 "." 뒤의 숫자 개수로 센다. 지수 표기는 "."이 없으면 0자리다. 예: Min Borrow `1e-7` → 값은 소수 7자리지만 "Save check passes · Minimums are positive", Submit 활성. 이 입력을 받을지 정해 달라.
5. 제출 순간 거절(AC23) 뒤에도 포커스를 [Request change]로 돌린다(Q16 답과 같아 이번 회차에 E2E로 고정했다).
6. 탭을 바꾸면 포커스를 새 탭 버튼에, 담보를 바꾸면 Collateral 선택 상자에 둔다.
7. 모달 안 탭은 FND-001 `tabs` 부품 대신 같은 class의 버튼으로 그렸다.
8. 모달을 연 뒤 고른 담보가 데이터에서 사라진 상태에서 다른 담보를 고르면 그 담보로 채우고, 승인 담보가 아니면 AC35와 같은 빈 상태로 그린다.

검증 중 생긴 것
9. Fee recipient 칸을 비우면(숫자 칸이 아니라 AC31 밖) "Save check fails · Fee recipient is not a registered DAP fee wallet"이 나오고 Submit이 비활성이다. 빈 Fee recipient에 "Enter a value"를 보일지 스펙이 정하지 않았다.
