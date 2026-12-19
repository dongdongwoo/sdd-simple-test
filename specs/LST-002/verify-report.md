판정: PASS
회차: 1
차수: 1

# LST-002 검증 리포트 (보강 차수 1)

이전 차수(차수 0) 검증 1회차는 PASS, 결함 0건이었다. 이번 리포트는 보강된 스펙(Q21~Q31 반영, AC47~AC56, EX30~EX39) 전체를 기준으로 새로 썼다.

## 이전 차수 이후 바뀐 것

- 이전 차수 리포트 커밋 4920157 이후 제품 코드는 `web/lib/requestChange.ts`만 바뀌었다(`decimalCount`의 지수 표기, `valueDecimals`, `isBlankNum`, `num` 주석, 판정 함수의 빈 칸 조건). `web/app.ts`, `web/views/requestChange.ts`, `web/styles.css`는 그대로다.
- 이전 차수 검증 테스트(`test/lst-002-verify.test.ts`, `e2e/lst-002-verify.test.ts`)를 새 스펙과 대조했다. 어긋나는 것은 없다. Minimums 자릿수 불변식이 지수 표기(AC50)와 읽을 수 없는 입력(AC49)을 다루지 않아 새 스펙보다 좁으므로, 고치지 않고 새 파일에 그 범위를 넓힌 불변식을 더했다.
- dev-notes.md "검증 담당에게 알릴 것"을 확인했다. AC34 · AC39 E2E는 이전 차수 검증 E2E에 있다. AC28 선택 상자 화살표 키도 이전 차수 검증 E2E에 있다. AC49의 "1.2.3" · "abc"는 Chrome 숫자 칸에 칠 수 없어 단위 테스트로만 보는 것이 맞다(브라우저가 값을 정하므로 5.1의 사용자 입력 경로에서 생기지 않는다).

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 통과(1542개, 이번에 추가한 `test/lst-002-verify-change.test.ts` 8개 포함) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 통과(853개, 이번에 추가한 `e2e/lst-002-verify-change.test.ts` 5개 포함) |
| `npx stryker run --mutate "web/app.ts:62-64,web/app.ts:528-531,web/app.ts:533-536,web/app.ts:585-589,web/app.ts:618-621,web/app.ts:1314-1314,web/app.ts:1452-1544,web/lib/requestChange.ts,web/views/requestChange.ts"` (검증 테스트 추가 전, 기본 설정) | 437개 중 잡음 291, 타임아웃 68, 살아남음 78, 51분. 타임아웃 68개는 모두 app.ts였고 같은 시간에 `npm run e2e`를 돌려 기계가 느려진 탓이었다(아래 재실행 참고) |
| `npx stryker run --mutate "web/app.ts:62-64,web/app.ts:528-531,web/app.ts:533-536,web/app.ts:585-589,web/app.ts:618-621,web/app.ts:1314-1314,web/app.ts:1452-1544"` (다른 작업 없이 다시 실행) | 137개 모두 살아남음, 타임아웃 0. 단위 테스트는 app.ts를 읽지 않으므로 이것이 맞는 결과다. 점수는 이 결과로 고쳐 적는다 |

대상 목록은 `.claude/skills/sdd-build/changed-ranges.sh main`의 출력 그대로다. 제품 코드가 바뀌어(lib) 보강 차수 1회차의 "테스트만 늘었다" 경우가 아니므로 전체 대상으로 돌렸다.

## 변이 테스트

변이 점수: 66.59% (전체 437, 잡음 291, 살아남음 146)
살아남은 변이 분류: 가 0건, 나 0건, 다 46건, E2E로 확인 100건, 범위 밖 0건

- 파일별: lib/requestChange.ts 224개 중 216 잡음(96.43%), views/requestChange.ts 76개 중 75 잡음(98.68%), app.ts 137개 중 0 잡음. 기준 90에 못 미치는 것은 app.ts의 DOM 연결 코드가 단위 테스트로 닿지 않아서다(모두 "다" 또는 "E2E로 확인"). "가"는 0건이므로 판정에는 넣지 않는다.
- 이전 차수의 "가"였던 lib `num`의 `v === 0 ? 0 : v`(지금 147줄)는 이번 실행에서 잡혔다.
- 이번 차수에서 바뀐 lib 줄(126, 133~136, 141, 191, 209)의 변이 중 살아남은 것은 135 · 141 · 191 · 209의 4개이고 모두 "다"다(아래 표).
- app.ts는 이전 차수 리포트 이후 바뀌지 않아 살아남은 137개가 이전 차수와 같은 변이다. 분류도 이전 차수와 같고 아래에 그대로 옮겼다. "E2E로 확인" 100건을 잡는 E2E는 이번 `npm run e2e`에서 모두 통과했다.

### 나

없음

### 다 (46건)

lib · views (9건)

| 위치 | 변이 | 이유 |
|---|---|---|
| lib/requestChange.ts:84 | `a ?? ''` → `a ?? 'Stryker was here!'` | `a`가 undefined일 때의 대상 글자는 `evalCollat`에서만 만들어지는데, 그때는 담보 `c`를 찾지 못해 잠금을 찾지 않고(189줄 `c ? … : undefined`) 요청도 null이다. 글자가 어디에도 쓰이지 않는다 |
| lib/requestChange.ts:135 | `dot < 0` → `dot <= 0` | `dot`은 `String(v)`의 가수에서 "."의 위치다. JS의 숫자 글자는 "."으로 시작하지 않고(0.5는 "0.5", -0.5는 "-0.5") 앞에 숫자나 "-"가 반드시 있어 `dot`이 0인 경우가 없다 |
| lib/requestChange.ts:141 | `raw.trim() === ''` → `raw === ''` | 공백만 있는 글자를 빈 칸으로 볼지의 차이다. 숫자 칸은 `type="number"`라 브라우저가 값을 빈 글자이거나 공백 없는 유효한 숫자 글자로만 준다(HTML 값 정리 규칙). 화면 흐름에서 공백만 있는 값이 `rcEval`에 닿지 않아 어떤 사용자 입력에서도 결과가 같다. 직접 호출 기준 동작은 dev-notes "구현에서 정한 사항"이라 스펙 질문 1로 옮겼다 |
| lib/requestChange.ts:190 | `changed: false` → `true`(담보 없음) | `RcEval.changed`는 app.ts와 views가 읽지 않는다(`grep changed web/app.ts web/views/requestChange.ts` 결과 없음). Submit 상태와 제출은 `request`(여기서 null)만 본다 |
| lib/requestChange.ts:191 | `changed: false` → `true`(빈 칸) | 같은 이유. `request`는 null |
| lib/requestChange.ts:209 | `changed: false` → `true`(빈 칸) | 같은 이유 |
| lib/requestChange.ts:211 | `changed: false` → `true`(자릿수 초과) | 같은 이유 |
| lib/requestChange.ts:224 | `gl[k]?.[0]` → `gl[k][0]` | `k`는 `g`의 키이고 `g`는 `G_KEYS`(fee, lenderFee, feeTo, minBorrow, minLend)에서만 만든다. 다섯 키 모두 `GL`에 있어 `gl[k]`가 undefined인 경우가 없다 |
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
| 1541 | 1 | `closeModalInternal(false)` | V "AC42 Q16 …"(이전 차수 검증에서 추가, 변이를 넣어 실패 확인) |
| 1542 | 4 | 토스트 조건 true · false · `!==` · `''` | L "AC18 …"(생성 토스트), L "AC23"(거절 토스트) |

## E2E 테스트

이번에 추가한 흐름(`e2e/lst-002-verify-change.test.ts`, 5개)
- AC52 AC40: 선택된 탭 버튼에 포커스를 두고 Enter · Space를 눌러도 고른 담보(tAAPL) · 입력 · 배너 · Submit 상태가 그대로다(Collateral LTV steps, Fees 탭)
- AC53 AC55 (나) AC26: 연 뒤 ACRED를 `collat`에서 뺀 상태에서 ACRED를 고르면 빈 상태(선택 상자 · 잠금 배너 · 검사 배너 없음, 칸 빈 값 · 비활성, Submit 비활성). 이어서 탭 버튼으로 Fees · Minimums로 옮길 수 있고, Collateral 탭으로 돌아오면 기본 담보 BUIDL 35/40/46으로 열린다
- AC53 AC6 AC51: 연 뒤 tAAPL의 현재 값을 바꾸고 tAAPL을 고르면 바뀐 값(41/45/51)과 그 기준 배너로 채우고 `rca`에 포커스
- AC50 AC32: Min Lend에 키보드로 "1.234567891E2" · "100e-9"(거절), "0.0000001e1" · "1.23456789e2" · "2.5E4"(받음)를 치고, 마지막 값을 제출하면 요약 "Min Lend Amount 10,000 USDC → 25,000 USDC", payload `{kind:"mins", g:{minLend:25000}}`
- AC42 AC55 (가) B13: 승인 담보가 없을 때 Tab · Shift+Tab을 12번씩 눌러도 포커스가 모달 안에 있고, Esc로 닫으면 요청 없이 [Request change]로 포커스가 돌아온다

이전 차수 검증 E2E(`e2e/lst-002-verify.test.ts`, 14개)는 그대로 쓰고, 모두 통과했다. 각 E2E는 콘솔 오류가 없음(B12)도 확인한다.

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/app.ts:1460, 1466, 1482, 1492, 1504, 1510, 1515, 1520, 1522, 1527, 1535 | 값이 없을 때를 막는 방어 분기(`rcOpen`의 비우기 조건, `rcValue`의 `''`, 요소 없음 검사, `?.`)가 실제 흐름에서 실행되지 않는다(위 "다" 목록). 이전 차수에서 옮김 |
| 2 | 하 | web/lib/requestChange.ts:180, 190~211 | `RcEval.changed`는 화면 코드가 읽지 않고, 빈 칸 · 자릿수 초과 · 담보 없음일 때는 실제 변경 여부와 관계없이 false로 둔다. 테스트에서만 쓰이는 필드라 이름과 뜻이 어긋날 여지가 있다. 이전 차수에서 옮김 |
| 3 | 하 | web/lib/requestChange.ts:141 | `isBlankNum`의 `trim()`은 화면 흐름에서 닿지 않는 경우(숫자 칸에 공백만 있는 값)를 막는 방어 코드라 변이 테스트에서 살아남는다(위 "다" 141줄) |

## 테스트 이의 답변

없음(dev-notes.md "테스트 이의"가 없음)

## 추가하거나 고친 테스트 파일

- `test/lst-002-verify-change.test.ts`(새 파일, 8개)
  - 고정 입력: AC50 지수 표기는 입력 글자가 아니라 값으로 센다("0.0000001e1"은 글자로는 7자리지만 값 0.000001이라 받음, "100e-8" 받음 · "100e-9" 거절, "1.23456789e2" 받음 · "1.234567891E2" 거절, "2.5E4" 제출 시 payload · 요약, 현재 값과 같은 "1E3" · "1.0e4"는 변경 없음), AC50 AC48 "-1e-400", AC56 AC33 Fees · Collateral에는 자릿수 단계가 없음, AC54 AC56 "1e400"과 빈 Fee recipient, AC53 AC6 바뀐 현재 값과 그 대상의 잠금으로 다시 채움
  - 불변식(씨앗 고정, 실패하면 입력을 메시지로 낸다): Minimums 판정이 빈 칸 → 스펙 자릿수(지수 표기는 값의 자릿수를 글자 계산으로 구한 기준값) > 6 → Minimums are positive 순서이고 payload가 숫자 값인지(504개, 고정 입력 4개 포함). 세 탭 어느 숫자 칸이든 음수 0 입력 8가지가 "0"과 판정 · payload · 요약이 같은지(AC48, 500개). 세 탭 어느 숫자 칸이든 읽을 수 없거나 유한하지 않은 입력 11가지가 빈 칸과 같고 "Enter a value"만 보이며 제출이 거절되는지(AC49 AC31 AC56, 500개)
- `e2e/lst-002-verify-change.test.ts`(새 파일, 5개): 위 "E2E 테스트" 목록
- 이전 차수 검증 테스트와 개발 담당 테스트 파일은 고치지 않았다

## 스펙 질문

dev-notes.md "구현에서 정한 사항"에서 옮긴 것
1. 숫자 칸 글자가 공백뿐이면 빈 칸과 같이 본다(`isBlankNum`의 `trim()`). 브라우저 숫자 칸은 이런 값을 주지 않아 화면에서는 생기지 않는다. `rcEval`을 직접 부르는 경우(예: 나중에 다른 입력 경로가 생길 때) `minBorrow: "  "`를 "Enter a value"로 볼지, `Number("  ")`대로 0으로 볼지 스펙이 정하지 않았다.

이전 차수 스펙 질문 중 이번 스펙 보강으로 답이 생겨 옮기지 않은 것
- 승인 담보 없음일 때 배너 → AC47(Q21)
- "-0" payload → AC48(Q22, Q31)
- 숫자로 읽을 수 없는 입력 → AC49(Q23, Q31)
- 지수 표기 자릿수 → AC50(Q24, Q30)
- 제출 거절 뒤 포커스 복귀 → Q16 답("닫으면 연 버튼으로 포커스를 돌린다")이 정하고 이전 차수 검증 E2E가 고정
- 탭 · 담보 변경 뒤 포커스 → AC51(Q25)
- 모달 탭 버튼 → AC52(Q26)
- 사라진 담보를 고름 → AC53(Q27)
- 빈 Fee recipient → AC54(Q28)
