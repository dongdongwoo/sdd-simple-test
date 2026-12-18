판정: PASS
회차: 1
차수: 1

# LPS-001 검증 리포트

기준 브랜치 `main`, 대상 `sdd/LPS-001`. 판정 기준은 보강된 specs/LPS-001/spec.md(AC1~AC48, EX1~EX30, 6장 엣지 케이스, 7장 답변 Q1~Q21)와 specs/_baseline.md(B1~B3, B10~B14, B22)다.

## 회차 이력

- 차수 0 · 1회차: PASS, 결함 0건(품질 지적 "하" 3건, 스펙 질문 5건. 질문 1~4는 Q18~Q21로 답을 받아 AC45~AC48이 되었다)

## 이번 차수에서 본 범위

- 이전 리포트 커밋(ce065bd) 뒤 제품 코드(`web/`)는 바뀌지 않았다(`git diff --stat ce065bd HEAD`: 테스트 2개 파일 `test/lps-001-change.test.ts`, `e2e/lps-001-change.test.ts`와 specs/만 바뀜). 개발 담당은 AC45~AC48을 "현재 구현과 같다"로 보고 테스트만 더했다.
- 그래서 새 스펙 항목 AC45~AC48, EX29, EX30, 6장의 새 두 행, 5.1의 `sup` 자릿수 문장을 중심으로 보고, 기존 AC1~AC44는 차수 0의 검증 테스트(test/lps-001-verify.test.ts, e2e/lps-001-verify.test.ts)를 그대로 쓴다. 새 스펙과 어긋나거나 느슨한 기존 검증 테스트는 없었다(기존 검증 테스트는 Q18~Q21로 바뀐 동작을 고정하지 않았다).

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 통과. tests 1425, pass 1425, fail 0 (이번에 더한 검증 테스트 4개 포함) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 통과. tests 744, pass 744, fail 0 (이번에 더한 검증 E2E 5개 포함) |
| `npx stryker run --mutate web/lib/lps.ts:85-85,web/views/lps.ts:34-34,web/views/lps.ts:38-38,web/views/lps.ts:58-58,web/views/lps.ts:66-66` | 1분 47초. 11개 중 잡음 6, 살아남음 5 |

변이 대상: 보강 차수 1의 1회차이고 이전 차수 리포트(ce065bd) 뒤 제품 코드가 바뀌지 않았으므로 전체를 다시 돌리지 않았다. 이전 차수에서 살아남은 변이가 있던 줄 중 단위 테스트가 닿는 `web/lib/lps.ts`, `web/views/lps.ts`의 줄만 stryker로 다시 돌렸다. `web/app.ts`의 살아남은 변이는 stryker 명령 실행기(단위 테스트만 돈다)로는 늘 살아남으므로, 새 E2E(AC45, AC48)가 닿는 줄(1295~1302, 1310, 1341)의 변이 15개를 작업 폴더 안 임시 사본(`.stryker-tmp/vcopy-lps/*`, 확인 뒤 지움)에 하나씩 넣어 빌드하고 `e2e/lps-001-change.test.ts`, `e2e/lps-001-verify-2.test.ts`로 확인했다. `web/views/lps.ts:66:14` 변이도 같은 방법으로 AC48 E2E에 돌렸다. 나머지 app.ts 살아남은 변이 줄(1290, 1320, 1321, 1329, 1339)은 새 테스트가 지나지 않는 실행되지 않는 방어 분기라 이전 분류를 그대로 둔다.

## 변이 테스트

변이 점수: 74.64% (전체 276, 잡음 206, 살아남음 70)
살아남은 변이 분류: 가 0건, 나 0건, 다 20건, E2E로 확인 50건, 범위 밖 0건

- 점수는 이전 차수 전체 실행(전체 276, 잡음 204, 살아남음 72)에서 이번 실행으로 새로 잡힌 2건(`web/views/lps.ts:34:5`, `38:5`, AC47 단위 테스트가 잡음)을 고쳐 적은 것이다.
- 기준 90에 못 미친다. 이유는 이전 차수와 같다: `web/app.ts`(DOM 연결) 변이 65개를 단위 테스트가 돌지 않는다. "가"가 0건이므로 판정에는 넣지 않는다. 기준 미달은 릴리스 관문이 다룬다.
- 이전 차수의 "나" 6건은 Q18~Q21 답으로 모두 스펙이 정한 동작이 되었다. 2건은 단위 테스트가 잡고(점수에 반영), 4건은 E2E가 잡는다(아래 "E2E로 확인"에 더함).

### E2E로 확인 (50건)

이전 차수 43건(web/app.ts, 목록은 차수 0 리포트와 같다: 1289:50, 1290:7 `true`, 1290:21 `true`, 1290:31, 1296:29, 1296:67, 1296:121 `true`/`!==`, 1297:7 `true`, 1305:33, 1307:53, 1308 ×4, 1310:7 `true`, 1310:7 `x`, 1310:13, 1316:15, 1320:51, 1323:21, 1321:7 `false`, 1321:10, 1326:56, 1329 ×3, 1332 ×5, 1339 ×2, 1342 ×4, 1346 ×3)에 아래 7건을 더했다.

| 위치 | 변이 | 이전 분류 | 잡는 E2E 테스트 |
|---|---|---|---|
| web/app.ts:1310:7 | `if (false)` (누르는 순간 조건 재확인 생략) | 나 | lps-001-change "AC45 EX29", "AC45: …lpList에 없으면…", "AC45: …해제 대기…", "AC45: …#role…", lps-001-verify-2 "AC45: …lpList에서 빠졌으면…", "AC45: …Revoke pending…" |
| web/app.ts:1310:7 | `!x && !canRevoke(...)` | 나 | 같은 6개 |
| web/app.ts:1310:49 | 재확인 분기 본문 `{}` | 나 | 같은 6개 |
| web/views/lps.ts:66:14 | `clipCell('c-kyb', …)` → `clipCell("", …)` (KYB 말줄임 폭 120px → 200px) | 나 | lps-001-change "AC48", lps-001-verify-2 "AC48 AC40" |
| web/app.ts:1295:46 | `focusAfterRevoke` 본문 `{}` | 다 | lps-001-change "AC45: 누르기 전 포커스가 #role에…", lps-001-verify-2 "AC45: …#role에 있던 포커스도 body로" |
| web/app.ts:1302:7 | `if (false) a.blur()` | 다 | 같은 2개 |
| web/app.ts:1302:35 | `a === document.body` | 다 | 같은 2개 |

AC45 흐름에서는 다시 그리기가 `#role`을 DOM에서 빼지 않아, 차수 0에서 "결과가 같다"고 본 blur 분기가 결과를 바꾼다. 그래서 위 3건은 "다"가 아니다.

### 나 (0건)

없음

### 다 (20건)

| 위치 | 변이 | 어떤 입력에서도 결과가 같은 이유 |
|---|---|---|
| web/lib/lps.ts:85:7 | `if (d.e > MICRO_DIGITS)` → `if (false)` | 소수 6자리 이하면 원래도 조건이 거짓이다. 6자리를 넘으면 변이는 다음 줄 `10n ** BigInt(6 - d.e)`(음수 지수)에서 RangeError를 던진다. AC46이 정한 결과("반올림 · 버림 없이 예외, 요약과 표가 그려지지 않음")가 같다. 예외 종류와 글자는 화면 · 데이터에 쓰이지 않는다(render에 catch 없음). 이번 실행에서도 살아남음 |
| web/lib/lps.ts:85:43 | 예외 글자 → `` ` ` `` | 예외 글자는 화면 · 데이터 어디에도 쓰이지 않는다 |
| web/views/lps.ts:58:37 | Approved 행 Shown 칸 class `c-show` → `""` | `c-show`를 참조하는 CSS 규칙 · JS 선택자가 없다. 칸 말줄임 폭 200px(AC48)은 `.lps-card .clip` 기본 규칙에서 온다 |
| web/views/lps.ts:58:66 | Not shown 칸 class `c-show` → `""` | 같은 이유 |
| web/app.ts:1290:7 | `lpsRevokeOpen`의 비우기 조건 `false` | [Submit for approval]은 Revoke 모달 본문에만 있고, 모달은 [Revoke] 동작이 `lpsRevoke`를 새로 채운 뒤에만 열린다. 제출 순간 `lpsRevoke`는 늘 지금 모달의 대상이다 |
| web/app.ts:1290:21 | `!modal && !getElementById(...)` | 같은 이유 |
| web/app.ts:1296:114 | `find(() => undefined)` | 제출(AC20) 뒤에는 그 LP가 해제 대기, 대상 변경(AC33) 뒤와 AC45 흐름에서는 그 LP가 없거나 AC14 조건을 잃어 다시 그린 표에 같은 `inv`의 [Revoke]가 없다(입력 계약상 `inv` 중복 없음). 원래도 `undefined`다. 이번 임시 사본 E2E에서도 살아남음 |
| web/app.ts:1296:121 | `find((b) => false)` | 같은 이유. 살아남음 |
| web/app.ts:1296:131 | `b.dataset[""]` | 같은 이유. 살아남음 |
| web/app.ts:1297:7 | `if (false)` | 원래도 `btn`이 늘 `undefined`다. 살아남음 |
| web/app.ts:1297:12 | `if (btn)` 본문 `{}` | 실행되지 않는 분기. 살아남음 |
| web/app.ts:1302:7 | `if (true) a.blur()` | 원래 조건이 거짓인 경우는 `activeElement`가 body일 때뿐이고, `body.blur()`는 아무 일도 하지 않는다. 살아남음 |
| web/app.ts:1302:7 | `a instanceof HTMLElement \|\| a !== body` | body와 다른 HTMLElement 모두 blur한다. body blur는 아무 일도 하지 않으므로 같다. 살아남음 |
| web/app.ts:1302:35 | `a instanceof HTMLElement && true` | 같은 이유. 살아남음 |
| web/app.ts:1320:13 | `modalEl()?.` → `modalEl().` | 바로 앞 `showModal`이 모달을 만들었으므로 null이 아니다 |
| web/app.ts:1321:7 | `if (h)` → `if (true)` | 공통 모달 머리에 `#modal-title`이 늘 있다 |
| web/app.ts:1329:7 | 제출 가드 `if (false) return` | 1290과 같은 이유로 `c`는 늘 있고, `lr2`는 늘 HTMLTextAreaElement다 |
| web/app.ts:1329:7 | `!c && !(box instanceof …)` | 같은 이유 |
| web/app.ts:1339:7 | `if (true) target.disabled = true` | 제출 동작의 `target`은 [Submit for approval] `<button>`뿐이다 |
| web/app.ts:1341:22 | `closeModalInternal(true)` | 포커스가 연 [Revoke]로 갔다가 바로 뒤 `render()`가 그 버튼을 DOM에서 빼 body가 된다. 이번 임시 사본 E2E에서도 살아남음 |

## E2E 테스트

이번에 추가한 흐름(e2e/lps-001-verify-2.test.ts)
- AC45: 화면을 연 뒤 INV-L003을 lpList에서 빼고 그 [Revoke]를 누르면 모달 · 토스트 없음, 요약 3칸이 누른 순간 데이터("1" / "2" / "USDC 2.00M"), 카드 제목 "LPs · 2", 행 2개, 포커스 body, 요청 · `seq.req` · 감사 기록 그대로
- AC45: 누르는 순간 INV-L003이 해제 대기가 되었으면(포커스는 `#role`에 두고 click 이벤트만 보냄) 다시 그린 행은 Shown "Institution C" / Member / "Revoke pending" / 조작 열 비어 있음, 요약 그대로, 다른 LP의 [Revoke]는 남음, 포커스 body
- AC45 대조: 다른 LP만 조건을 잃었으면 누른 LP의 모달은 열린다
- AC46 · EX30: 다른 화면에서 MKT-1209 INV-L001 Active 행 `sup`을 0.0000001로 바꾼 뒤 `#/lps`로 가면 `.stats`, 표, "Lending (active)", LP 키가 화면에 없다(정상 `sup`이면 이 테스트가 실패하는 것도 확인했다)
- AC48 · AC40: 긴 `inv` · `name` · `show` · `kyb` · `wallet`을 넣고 다시 그리면 말줄임 칸의 실제 폭이 200 / 200 / 120 / 160px, 넘침 · ellipsis · nowrap, 칸 `title`은 전체 값, 네 칸 높이 같음(한 줄), 문서 가로 스크롤 없음

개발 담당 E2E와 차수 0 검증 E2E가 이미 확인하는 흐름: AC1, AC16~AC24, AC27~AC29, AC32~AC44, AC45(EX29, lpList에 없음, 해제 대기, `#role` 포커스), AC47(1280px 한 줄 격자), AC48(초기 데이터 칸별 max-width, 잘림 없음), B10~B14.

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 파일 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/app.ts:1296-1299 `focusAfterRevoke` | AC42 · AC45가 정한 "같은 `inv`의 [Revoke]에 포커스" 분기는 입력 계약 안에서는 실행되지 않는다(변이 1296 ×3, 1297 ×2 "다"). 스펙이 요구한 분기라 지울 대상은 아니다. 차수 0의 지적 1에서 blur 분기(1302)는 AC45 흐름에서 결과를 바꾸므로 빠졌다. dev-notes.md "검증 담당에게 알릴 것"과 같은 내용 |
| 2 | 하 | web/app.ts:1290, 1320-1321, 1329, 1339 | 실행되지 않는 방어 분기(차수 0과 같음). 값이 없을 때를 막는 방어 분기라 "하" |
| 3 | 하 | web/views/lps.ts:58, 64 | `c-show`, `c-lp` class는 CSS · JS 어디에서도 참조하지 않는다(차수 0과 같음) |

## 테스트 이의 답변

없음 (dev-notes.md의 "테스트 이의"가 "없음")

## 추가하거나 고친 테스트 파일

- test/lps-001-verify-2.test.ts (새 파일, 4개)
  - AC46 불변식: 씨앗 4600~4609, 소수 6자리 이하 임의 금액 5,000개가 예외 없이 정확한 최소 단위 정수가 된다(반올림 · 버림 없음)
  - AC46 불변식: 씨앗 4610~4619, 소수 7~9자리 임의 금액(2,000개 넘게 검사)이 모두 예외를 던진다. 실패하면 씨앗과 입력을 출력한다
  - AC46 · EX30: Active와 Matured 행(INV-L003, MKT-T1231)에서 소수 7자리 `sup`이면 `lpStat`, `lpsSummary`, `lpsHtml`이 모두 예외
  - AC47: `.stats`는 머리 뒤 · 표 카드 앞에 하나, 칸 3개, 값 "2" / "2" / "USDC 4.00M"
- e2e/lps-001-verify-2.test.ts (새 파일, 5개). 위 "E2E 테스트" 목록
- 차수 0의 검증 테스트(test/lps-001-verify.test.ts, e2e/lps-001-verify.test.ts)는 새 스펙과 어긋나거나 느슨한 곳이 없어 고치지 않았다. 개발 담당 테스트 파일은 고치지 않았다

## 스펙 질문

이전 질문 1~4는 Q18~Q21 답(AC45~AC48)으로 전제가 없어져 옮기지 않는다.

1. (차수 0 질문 5, dev-notes "구현에서 정한 사항" 1, spec.md에 답 없음) [Revoke] 버튼에 고정 id가 없고 `data-action="lps-revoke"`, `data-value="{inv}"`로 구분합니다. CLAUDE.md의 고정 id 규칙은 입력 컨트롤 대상이라 버튼은 해당하지 않는다고 본 결정입니다. 이대로 둡니까?
2. (AC46 범위) 0장은 "예외는 lpList LP의 Active · Matured 행(대여액에 들어가는 행)에서만 생긴다"고 적고, 5.1은 "공급 행 `sup`이 소수 6자리를 넘는 값도 형식 이탈이며, 이 화면은 … 예외를 던져 그리지 않는다"고 행을 가리지 않고 적었습니다. 현재 구현은 0장대로입니다. 재현: 초기 데이터에서 INV-L003의 Repaid 행이나 INV-L002의 `st` null 행 `sup`을 0.0000001로 바꾸고 `lpsHtml(state.data)`를 부르면 예외 없이 그려지고 HTML은 초기 데이터와 같습니다(`npx tsx`로 확인). lpList에 없는 `lp`의 행도 구현상 대여액 계산에 들어가지 않아 같습니다. 이 행들에서도 예외를 던져야 합니까, 아니면 0장대로 대여액에 들어가는 행에서만입니까? (테스트하지 않았다)
3. (dev-notes "구현에서 정한 사항" 2) 표 칸 안쪽 여백(`.lps-card th, .lps-card td { padding: 8px 6px }`)과 머리줄 `white-space: normal`은 구현이 정했습니다. AC48은 말줄임 폭과 1280px에서 초기 데이터가 잘리지 않는 것만 정합니다. 정할 필요가 있습니까?
