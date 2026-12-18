판정: PASS
회차: 1
차수: 0

# LPS-001 검증 리포트

기준 브랜치 `main`, 대상 `sdd/LPS-001`. 판정 기준은 specs/LPS-001/spec.md(AC1~AC44, EX1~EX28, 6장 엣지 케이스, 7장 답변 Q1~Q17)와 specs/_baseline.md(B1~B3, B10~B14, B22)다.

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 통과. tests 1417, pass 1417, fail 0 (검증 테스트 11개 포함) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 통과. tests 733, pass 733, fail 0 (검증 E2E 13개 포함) |
| `npx stryker run --mutate web/app.ts:57-58,web/app.ts:1283-1347,web/lib/lps.ts,web/views/lps.ts` | 끝까지 실행(32분 37초). 결과는 아래 |

변이 대상은 `changed-ranges.sh main`의 출력 그대로다: `web/app.ts:57-58,web/app.ts:1283-1347,web/lib/lps.ts,web/views/lps.ts`.
첫 실행은 백그라운드 시간 제한(30분)으로 중간에 멈춰 같은 명령을 다시 돌렸다. 위 점수는 다시 돌린 실행의 것이고, 검증 테스트(test/lps-001-verify.test.ts)도 포함한 결과다.

## 변이 테스트

변이 점수: 73.91% (전체 276, 잡음 204, 살아남음 72)
살아남은 변이 분류: 가 0건, 나 6건, 다 23건, E2E로 확인 43건, 범위 밖 0건

- 기준 90에 못 미친다. 이유는 `web/app.ts`(DOM 연결)의 변이 65개를 단위 테스트가 돌지 않기 때문이다(stryker 명령 실행기는 `test/*.test.ts`만 돈다). 파일별 점수: web/lib/lps.ts 98.46%, web/views/lps.ts 93.83%, web/app.ts 0%.
- app.ts의 살아남은 변이 65개는 하나씩 작업 폴더 안의 임시 사본(`.stryker-tmp/vcopy-*`, 확인 뒤 지움)에 넣어 빌드하고 `e2e/lps-001.test.ts`와 `e2e/lps-001-verify.test.ts`를 돌려 확인했다. 43개는 E2E가 잡고, 22개는 E2E에서도 살아남았다. 살아남은 22개는 아래 "나"(3건)와 "다"(19건)로 나눴다.
- "가"가 0건이므로 판정에는 넣지 않는다. 기준 미달은 릴리스 관문이 다룬다.

### E2E로 확인 (43건, web/app.ts)

| 위치 | 변이 | 잡는 E2E 테스트 |
|---|---|---|
| 1289:50 | `lpsRevokeOpen` 본문 `{}` | lps-001 "AC20 AC21 AC22 AC23 AC42 EX10…", verify "B13 AC27 AC16 AC20 AC21", "AC35 EX22" 등 16개 |
| 1290:7 | 조건 `true`, `lpsRevoke \|\| …` | 같은 16개 (제출이 아무 일도 하지 않음) |
| 1290:21 | 조건 `true`, `modal \|\| …` | 같은 16개 |
| 1290:31 | `document.getElementById(...)` (부정 제거) | 같은 16개 |
| 1296:29 | `el("")` | verify "B13 AC27 AC16 AC20 AC21", "AC35 EX22" 등 9개(예외) |
| 1296:67 | 선택자 `` ` ` `` | 같은 9개(예외) |
| 1296:121 | `find((b) => true)`, `!== inv` | lps-001 "AC20 AC21 AC22 AC23 AC42 EX10 EX11 EX26"(포커스 body) 등 3개 |
| 1297:7 | `if (true)` | verify "B13 AC27 AC16 AC20 AC21" 등 9개(예외) |
| 1305:33 | [Export CSV] 동작 `() => undefined` | lps-001 "AC1 AC27 EX23", verify "AC27 EX23", "B13 …" |
| 1307:53 | [Revoke] 동작 본문 `{}` | 23개(모달이 열리지 않음) |
| 1308:36, 1308:43 ×3 | `find` 조건 변이 4건 | verify "AC17 AC11", "AC17", "B13 …" 등 |
| 1310:7 `true`, 1310:7 `x`, 1310:13 `canRevoke(...)` | 열기 조건 변이 3건 | 23개(모달이 열리지 않음) |
| 1316:15 | `lpsRevoke = {}` | 12개(제출이 대상 없음 처리) |
| 1320:51, 1323:21 | 제목 선택자 `""`, `classList.add("")` | 14개(예외) |
| 1321:7 `false`, 1321:10 `{}` | 제목 title · 말줄임 생략 | lps-001 "AC40 B11" |
| 1326:56 | 제출 동작 본문 `{}` | 16개 |
| 1329:7 `true`, 1329:7 `c`, 1329:13 | 제출 가드 변이 3건 | 16개 |
| 1332:7 ×3, 1332:18, 1332:29 | 사유 검사 분기 변이 5건 | lps-001 "AC19 AC41 AC43 EX9 EX25", verify "AC17" 등 |
| 1339:7 `false`, 1339:62 `false` | 첫 누름 비활성 생략 | verify "AC35 EX22: 첫 누름에서 … disabled" |
| 1342:9 ×3, 1342:20 | 토스트 분기 변이 4건 | lps-001 "AC20 …", verify "AC30 AC33 AC42" 등 |
| 1346:14, 1346:21, 1346:31 | `registerView` 변이 3건 | 21~22개(화면이 그려지지 않음) |

### 나 (6건)

| 위치 | 변이 | 분류 이유 |
|---|---|---|
| web/views/lps.ts:34:5 | `'<div class="stats">'` → `""` | 요약 3칸을 묶는 격자(`.stats`)가 없어져 칸 배치가 바뀐다. 스펙은 요약 3칸의 값과 이름만 정하고 배치는 정하지 않았다. 스펙 질문 3 |
| web/views/lps.ts:38:5 | `'</div>'` → `""` | 요약 묶음이 닫히지 않아 아래 카드가 격자 안으로 들어가 배치가 바뀐다. 같은 이유. 스펙 질문 3 |
| web/views/lps.ts:66:14 | `clipCell('c-kyb', …)` → `clipCell("", …)` | KYB 칸 말줄임 폭이 120px에서 200px로 바뀌어 긴 KYB 값이 잘리는 위치가 달라진다. 스펙(AC40)은 말줄임과 title만 정하고 폭은 정하지 않았다(구현에서 정한 사항). 스펙 질문 4 |
| web/app.ts:1310:7 | `if (false)` ([Revoke]를 누르는 순간 조건 재확인 생략) | 화면을 그린 뒤 데이터가 바뀌어 대상이 [Revoke] 조건을 잃은 상태로 [Revoke]를 누르면 모달이 열린다(원래는 다시 그림). 스펙은 모달을 연 뒤의 변경만 정했다(구현에서 정한 사항). 스펙 질문 1 |
| web/app.ts:1310:7 | `!x && !canRevoke(...)` | 같은 경우에 대상이 lpList에 있으면 모달이 열리고, 없으면 예외가 난다. 같은 이유. 스펙 질문 1 |
| web/app.ts:1310:49 | 재확인 분기 본문 `{}` | 같은 경우에 모달이 열리거나(대상 있음) 예외가 난다(대상 없음). 같은 이유. 스펙 질문 1 |

### 다 (23건)

| 위치 | 변이 | 어떤 입력에서도 결과가 같은 이유 |
|---|---|---|
| web/lib/lps.ts:85:7 | `if (d.e > MICRO_DIGITS)` → `if (false)` | 소수 6자리 이하면 조건이 거짓이라 같다. 6자리를 넘으면 원래는 Error를 던지고, 변이는 다음 줄 `10n ** BigInt(음수)`에서 RangeError를 던진다. 둘 다 예외로 화면 그리기가 멈추고(render에 catch 없음) 예외 글자는 화면에 나오지 않는다 |
| web/lib/lps.ts:85:43 | 예외 글자 → `` ` ` `` | 예외 글자는 화면·데이터 어디에도 쓰이지 않는다 |
| web/views/lps.ts:58:37 | Approved 행 Shown 칸 class `c-show` → `""` | `c-show`를 참조하는 CSS 규칙·JS 선택자가 없다(`grep c-show web` 결과 views/lps.ts뿐). 칸 모양은 `.lps-card .clip` 규칙만 받는다 |
| web/views/lps.ts:58:66 | Not shown 칸 class `c-show` → `""` | 같은 이유 |
| web/app.ts:1290:7 | `lpsRevokeOpen`의 비우기 조건 `false` | [Submit for approval]은 Revoke 모달 본문에만 있고, 모달은 [Revoke] 동작이 `lpsRevoke`를 새로 채운 뒤에만 열린다. 그래서 제출이 눌리는 순간 `lpsRevoke`는 늘 지금 모달의 대상이고, 비우기를 건너뛰어도 결과가 같다 |
| web/app.ts:1290:21 | `!modal && !getElementById(...)` | 같은 이유(비우는 경우만 줄어든다) |
| web/app.ts:1295:46 | `focusAfterRevoke` 본문 `{}` | 제출(AC20) 뒤에는 그 LP가 해제 대기, 대상 변경(AC33) 뒤에는 그 LP가 없거나 Approved가 아니라 같은 `inv`의 [Revoke]가 없다(AC14, 입력 계약상 `inv` 중복 없음). 포커스가 있던 [Submit for approval]은 모달과 함께, 옛 [Revoke]는 `render()`로 DOM에서 빠져 `document.activeElement`는 이미 `document.body`다. 함수가 아무 일도 하지 않아도 결과가 같다 |
| web/app.ts:1296:114 | `find(() => undefined)` | 위와 같이 같은 `inv`의 [Revoke]가 없어 원래도 `undefined`다 |
| web/app.ts:1296:121 | `find((b) => false)` | 같은 이유 |
| web/app.ts:1296:131 | `b.dataset[""]` | `undefined === inv`는 늘 거짓이고 원래도 일치하는 버튼이 없다 |
| web/app.ts:1297:7 | `if (false)` | 원래도 `btn`이 늘 `undefined`다 |
| web/app.ts:1297:12 | `if (btn)` 본문 `{}` | 실행되지 않는 분기다 |
| web/app.ts:1302:7 | `if (false) a.blur()` | 위와 같이 이 시점의 `activeElement`는 이미 `document.body`라 원래도 blur하지 않는다 |
| web/app.ts:1302:7 | `if (true) a.blur()` | `activeElement`가 body이므로 `body.blur()`는 아무 일도 하지 않는다(body가 있는 문서에서 `activeElement`는 null이 아니다) |
| web/app.ts:1302:7 | `a instanceof HTMLElement \|\| a !== body` | body는 HTMLElement라 `body.blur()`가 되어 같다 |
| web/app.ts:1302:35 | `a instanceof HTMLElement && true` | 같은 이유 |
| web/app.ts:1302:35 | `a === document.body` | 같은 이유 |
| web/app.ts:1320:13 | `modalEl()?.` → `modalEl().` | 바로 앞 `showModal`이 모달을 만들었으므로 `modalEl()`은 null이 아니다 |
| web/app.ts:1321:7 | `if (h)` → `if (true)` | 공통 모달 머리에 `#modal-title`이 늘 있어 `h`는 null이 아니다 |
| web/app.ts:1329:7 | 제출 가드 `if (false) return` | 위 1290:7과 같은 이유로 `c`는 늘 있고, `lr2`는 Revoke 모달의 textarea라 `box`는 늘 HTMLTextAreaElement다 |
| web/app.ts:1329:7 | `!c && !(box instanceof …)` | 같은 이유 |
| web/app.ts:1339:7 | `if (true) target.disabled = true` | 제출 동작의 `target`은 `data-action`이 달린 [Submit for approval] `<button>`뿐이라 늘 HTMLButtonElement다 |
| web/app.ts:1341:22 | `closeModalInternal(true)` | 포커스가 연 [Revoke]로 갔다가 바로 뒤 `render()`가 표를 다시 그려 그 버튼이 DOM에서 빠지므로 `activeElement`는 body가 된다. 원래와 같다(E2E "AC20 … AC42", "AC33 AC42 EX19", verify "AC30 AC33 AC42"가 body를 확인하고 이 변이에서도 통과) |

1290·1329·1320·1321·1339의 실행되지 않는 방어 분기와 `focusAfterRevoke`는 품질 지적 1, 2에 적었다.

## E2E 테스트

추가한 흐름(e2e/lps-001-verify.test.ts)
- B13 · AC27 · AC16 · AC20 · AC21: 키보드만으로 [Export CSV](Enter) → 토스트, Tab으로 INV-L003 [Revoke] → Enter로 모달 → 사유 입력 → Tab으로 [Submit for approval] → Enter로 요청 생성 · 토스트
- B13 · AC24 · AC39: Space로 [Revoke]를 열고, 키보드로 [Cancel]을 눌러 닫으면 요청이 없고 포커스는 연 [Revoke]
- AC39: Shift+Tab도 모달 밖으로 나가지 않는다
- AC39: 사유 칸에서 IME 조합 중 Enter는 제출하지 않는다
- AC35 · EX22: 첫 누름 직후 [Submit for approval]이 `disabled`이고, 두 번째 누름은 요청을 더 만들지 않는다(요청 2건, `seq.req` 14, 감사 기록 1건)
- AC17: 모달을 연 뒤 공급 행이 바뀌어도 배너 값은 연 시점 그대로
- AC17 · AC11 · EX15 변형: INV-L003 공급 행 `sup`을 705,000으로 바꾸고 열면 배너 "Lending (2,005,000 USDC)", "0 open offer(s)"
- AC30 · AC33 · AC42: 모달을 연 뒤 lpList가 비면 stale 토스트, 다시 그린 표 "No results", 카드 제목 "LPs · 0", 요약 "0"/"0"/"USDC 0.00M", 포커스 body
- AC20 · AC33 · AC42: 모달을 연 뒤 다른 LP(INV-L001)만 Revoked가 되면 대상(INV-L003) 요청은 생기고, 다시 그린 요약 Approved LPs는 "1"
- AC27 · EX23: [Export CSV]를 두 번 눌러도 내려받기 이벤트 0건, 주소 · 요청 · `seq.req` · 감사 기록 그대로
- AC38: 모달이 열린 채 새로 고치면 모달이 없고 데이터는 초기값
- B14: 라이트 · 다크 테마에서 LP 목록 화면(요약, 표, Revoke pending · Approved · Revoked · Member · Removed 배지, Not shown, 안내 문구), Revoke 모달, 토스트 글자의 명도 대비 4.5:1 이상

개발 담당 E2E(e2e/lps-001.test.ts)가 이미 확인하는 흐름: AC1, AC16~AC21, AC23, AC24, AC28, AC29, AC32~AC38, AC39(Tab 가둠, 바깥 클릭, Enter 줄바꿈), AC40 · B11(400px · 1280px), AC41~AC44, B10, B12(각 테스트의 `errors` 확인).

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 파일 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/app.ts:1294-1303 `focusAfterRevoke` | AC42가 정한 "같은 `inv`의 [Revoke]에 포커스" 분기와 blur 분기는 입력 계약 안에서는 결과를 바꾸지 못한다. 함수 본문을 비워도 E2E가 모두 통과한다(변이 1295:46 등 11건 "다"). 스펙이 요구한 분기를 둔 것이라 지울 대상은 아니지만, 실제로 포커스가 body가 되는 이유는 이 함수가 아니라 DOM에서 요소가 빠지는 것이다. dev-notes.md "검증 담당에게 알릴 것"과 같은 내용 |
| 2 | 하 | web/app.ts:1290, 1320-1321, 1329, 1339 | 실행되지 않는 방어 분기: `lpsRevokeOpen`의 비우기, 제출 가드 `!c \|\| !(box instanceof HTMLTextAreaElement)`, `modalEl()?.`, `if (h)`, `target instanceof HTMLButtonElement`. 값이 없을 때를 막는 방어 분기라 "하" |
| 3 | 하 | web/views/lps.ts:58, 64 | `c-show`, `c-lp` class는 CSS · JS 어디에서도 참조하지 않는다(`c-kyb`, `c-wallet`만 styles.css가 쓴다) |

## 테스트 이의 답변

없음 (dev-notes.md의 "테스트 이의"가 "없음")

## 추가하거나 고친 테스트 파일

- test/lps-001-verify.test.ts (새 파일, 11개)
  - 불변식(씨앗 1000~1299 고정 임의 입력 300개, 실패하면 씨앗과 입력 JSON 출력): AC2~AC4 요약 = 스펙 용어대로 따로 센 값, 요약 = LP별 값의 합, lpList · 공급 행 · 마켓 배치 · 요청 순서를 섞어도 요약이 같음, lpList에 없는 `lp`의 행을 더해도 화면이 같음(5.1), 요청을 바꿔도 요약이 같음(AC2 · AC12), 행 수 = 항목 수 = 제목 건수 · lpList 순서(AC5 · AC7 · AC31), 행마다 Shown · Enter Gate · Open offers · Lending · Status · 조작 열이 AC9~AC14 규칙과 같음, 같은 입력은 같은 화면
  - 표시 반올림(AC4 · AC11 · Q8): 임의 최소 단위 값 2,000개에서 정확히 절반이면 0에서 먼 쪽, 고정 경계 값, 반올림은 합산 뒤 한 번만(행마다 0.4 USDC 3건 → "1", 1,666.67 × 3 → "USDC 0.01M")
- e2e/lps-001-verify.test.ts (새 파일, 13개). 위 "E2E 테스트" 목록
- 개발 담당 테스트 파일은 고치지 않았다

## 스펙 질문

1. (dev-notes "구현에서 정한 사항" 1, 변이 web/app.ts:1310:7 ×2, 1310:49) 화면을 그린 뒤 데이터가 바뀌어 [Revoke]를 누르는 순간 그 LP가 lpList에 없거나 AC14 조건(Approved이고 해제 대기가 아님)을 잃었으면 무엇을 합니까? 구현은 모달을 열지 않고 목록을 다시 그린 뒤 AC42 규칙으로 포커스를 둡니다(토스트 없음). 스펙은 모달을 연 뒤의 변경(AC33 · AC34)만 정했습니다. 재현: 화면을 연 뒤 `state.data.lpList[0].st = 'Revoked'`로 바꾸고(다시 그리지 않음) INV-L001 [Revoke]를 누른다.
2. (dev-notes "구현에서 정한 사항" 2, 변이 web/lib/lps.ts:85) `sup`이 소수 6자리를 넘으면(예: 0.0000001) 구현은 예외를 던져 화면이 그려지지 않습니다. 5.1 입력 계약상 형식 이탈로 보아 앞단이 막는다고 읽었습니다. 소수 6자리 초과 `sup`이 5.1의 "형식 이탈"에 들어가는지 확인해 주십시오.
3. (변이 web/views/lps.ts:34, 38) 요약 3칸의 배치(한 줄 격자 등)는 스펙에 없습니다. 지금은 공통 `.stats` 격자입니다. 정할 필요가 있습니까?
4. (dev-notes "구현에서 정한 사항" 3, 변이 web/views/lps.ts:66) 표 칸 말줄임 폭(LP · Shown 200px, KYB 120px, Wallet 160px)은 구현이 정했습니다. AC40은 말줄임과 title만 정합니다. 폭을 스펙으로 정할지 확인해 주십시오.
5. (dev-notes "구현에서 정한 사항" 4) [Revoke] 버튼에 고정 id가 없고 `data-action="lps-revoke"`, `data-value="{inv}"`로 구분합니다. CLAUDE.md의 고정 id 규칙은 입력 컨트롤 대상이라 버튼은 해당하지 않는다고 본 결정입니다. 이대로 둡니까?
