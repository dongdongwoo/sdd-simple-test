판정: PASS
회차: 1
차수: 1

# EARN-002 검증 리포트 (보강 차수 1)

## 이전 차수 이력

- 차수 0 검증 1회차: PASS, 결함 0건 (정합 체크 1회차: FAIL. AC10 "볼트 이력이 바뀌지 않는다" 검사 누락)
- 차수 0 검증 2회차: PASS, 결함 0건 (정합 체크 2회차: PASS. 기록 정정 요청 1건, 아래 "정합 체크 요청 처리")
- 이번 차수는 Q24~Q29 답을 반영한 스펙(f5d9815) 전체를 기준으로 새로 썼다. 답이 모두 "현재 구현대로"라 제품 코드는 바뀌지 않았다. `git diff --stat 33b6c28 HEAD -- . ':(exclude)specs'` 결과 개발 담당의 `test/earn-002-change.test.ts`, `e2e/earn-002-change.test.ts` 두 파일만 더해졌다.

## 정합 체크 요청 처리

요청: 차수 0 conformance-report.md 2회차 "검증 agent에게 요청할 사항" 1. `e2e/earn-002-verify.test.ts` B14 테스트의 `assert.deepEqual(await lowContrast(page, '#toast'), [], ...)` 줄이 검증 2회차 커밋 33b6c28에서 설명 없이 빠졌다.

- 경위: 33b6c28의 커밋 메시지와 리포트 어디에도 뺀 이유가 없다. AC10 테스트를 더하면서 함께 지워진 것으로, 의도한 삭제로 볼 근거가 없다. 단언을 되살려 실행해 보니 라이트·다크 모두 통과했다(B14 테스트만 3번 반복 실행, 그리고 `npm run e2e` 전체에서 통과). 뺄 이유가 없으므로 단언을 되살렸다(주석에 경위를 적었다).
- 그래서 아래 "E2E 테스트" 목록의 B14 줄 "토스트의 명도 대비 4.5:1 이상"은 이제 실제 검사 범위와 같다. 토스트는 FND-001 공통 부품(`.toast`)이라 fnd-001-verify "B14"도 같은 부품의 두 테마 대비를 검사한다.

## 실행한 명령과 결과

검증 테스트 추가 뒤 실행:

| 명령 | 결과 |
|---|---|
| `npm test` | 1201개 모두 통과 (개발 1198 + 이번 검증 3) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run build` | 통과 (`npm run e2e`가 먼저 실행) |
| `npm run e2e` | 579개 모두 통과 (개발 573 + 이번 검증 6. B14 2개는 되살린 `#toast` 단언 포함) |
| `npx stryker run --mutate web/app.ts:249-249,web/app.ts:267-268,web/app.ts:798-851` | 78개 모두 살아남음(새로 잡힌 변이 0). 아래 설명 |

dev-notes 주장 확인: 개발 담당이 적은 `npm test` 1198, `npm run e2e` 573 통과는 이번 검증 테스트를 빼면 같은 수다. 새 개발 테스트(`test/earn-002-change.test.ts` 6개, `e2e/earn-002-change.test.ts` 5개)는 내용을 읽고 각 항목을 실제로 검사하는 것을 확인했다.

## 변이 테스트

변이 점수: 62.20% (전체 209, 잡음 130, 살아남음 79)
살아남은 변이 분류: 가 0건, 나 0건, 다 10건, E2E로 확인 69건, 범위 밖 0건

- 이번 차수 실행 방식: 이전 차수 리포트 커밋(33b6c28) 뒤 제품 코드가 바뀌지 않고 테스트만 늘었다(`git diff --stat 33b6c28 HEAD`). 그래서 전체로 다시 돌리지 않고 이전 차수의 살아남은 변이 79개가 있는 줄(`web/app.ts` 249, 267-268, 798-851)만 대상으로 돌렸다. Stryker는 이 범위에서 변이 78개를 만들었다. 나머지 1개(app.ts:835 화살표 함수 블록 비움)는 블록이 852행까지 이어져 줄 범위 지정에서 빠졌다. 단위 테스트는 `web/app.ts`를 읽지 않으므로(78개 모두 살아남음) 이 1개도 단위 테스트로는 잡히지 않는다. 새로 잡힌 변이가 0이라 점수는 이전 전체 결과(209개 중 130개 잡음) 그대로다.
- 기준 90에 못 미친다. 살아남은 변이는 모두 `web/app.ts`(DOM 연결)이고 Stryker는 단위 테스트만 돌린다. `web/lib/vaultToggle.ts`, `web/views/*` 변경 줄은 100%다. 점수 미달은 /sdd-build 릴리스 관문이 다룬다.
- 분류 변경(스펙이 AC47로 모달을 열기 전 포커스를 정했기 때문): 이전 "나" 2건을 다시 분류했다.
  - app.ts:811:47 `!again.disabled` → `again.disabled`: "E2E로 확인"으로 옮겼다. 잠긴 볼트에서 다시 그린 비활성 버튼에 `focus()`를 불러 포커스가 body에 남는다. 변이를 작업 폴더 안 임시 사본(`web/app.mut.ts` → `web/dist/app.js`)에 넣어 `e2e/earn-002-change.test.ts` "AC47 (Q24) (a) 목록", "AC47 (Q24) (a) 상세"와 `e2e/earn-002-change-verify.test.ts` "AC47 (Q24) (a) B13"이 실패하는 것을 확인했다. 사본은 지웠다.
  - app.ts:811:9 조건 → `false`: "다"로 옮겼다. 이유는 아래 "다" 목록. 임시 사본에서 `e2e/earn-002*.test.ts` 50개 모두 통과했다.

### "나" 목록

없음

### "다" 목록

| 위치 | 변이 | 어떤 입력에서도 결과가 같은 이유 |
|---|---|---|
| app.ts:811:9 | `again instanceof HTMLButtonElement && !again.disabled` → `false` | 이 분기는 `toggleTarget`이 undefined일 때만 온다. undefined는 볼트가 없거나 `pendingFor`(In Review이고 target이 볼트 id)가 참일 때다. 볼트가 없으면 다시 그린 화면에 같은 id 요소가 없고(목록 행 사라짐, 상세 not found), 잠겼으면 목록 `hasPending`·상세 `pendingFor`가 같은 조건이라 같은 id 요소가 `disabled`로 그려진다. 그래서 원래 조건은 늘 거짓이고 변이와 같다(dev-notes "검증 담당에게 알릴 것"도 같은 내용) |
| app.ts:249:7 | `if (extra.fallback)` → `true` | `fallback`을 주지 않은 모달은 `modal.fallback = undefined`가 된다. 읽는 곳은 `closeModalInternal`의 `fallback?.()` 한 곳뿐이라 속성이 없을 때와 `undefined`일 때 동작이 같다. 임시 사본에서 earn-002·fnd-001 E2E 86개 통과 |
| app.ts:833:86 | `route.id ?? ''` → `route.id ?? "Stryker was here!"` | `vault-vdep` 동작은 상세 화면 버튼에만 있고, 상세 화면은 `route.id`가 있을 때만 버튼을 그린다. 기본값은 쓰이지 않는다. 쓰이더라도 두 값 모두 없는 볼트라 `toggleTarget`이 undefined다 |
| app.ts:834:86 | 위와 같음(`vault-vexp`) | 위와 같다 |
| app.ts:838:7 | 조건 전체 → `false` | `#rs`와 `#rs-submit`는 켜기 모달 안에만 있다. 켜기 모달은 `toggleOn`을 정한 뒤 `showModal`로 열리고(`modal` 있음), `toggleOn`은 모달을 닫는 같은 처리에서만 null이 된다. 그래서 이 처리가 불릴 때 세 조건은 늘 거짓이다 |
| app.ts:838:7 | `!modal \|\| c === null` → `false` | 위와 같다 |
| app.ts:838:7 | `(!modal \|\| c === null) && !(box …)` | 위와 같다(두 쪽 모두 늘 거짓) |
| app.ts:838:7 | `!modal && c === null` | 위와 같다 |
| app.ts:838:17 | `c === null` → `false` | 위와 같다 |
| app.ts:847:7 | `target instanceof HTMLButtonElement` → `true` | 이 동작의 `target`은 `data-action="vault-toggle-submit"`가 달린 요소, 곧 `<button id="rs-submit">` 하나뿐이다. 임시 사본에서 earn-002 E2E 38개 통과 |

### "E2E로 확인" 69건 (잡는 E2E 테스트)

- app.ts:249 `false`: `e2e/earn-002.test.ts` "AC22 … EX9"(포커스 Export CSV), "AC37 AC38"(포커스 행 링크), "AC29 AC37" (임시 사본으로 확인)
- app.ts:267 조건 `true`·`false`, 267:17, 267:7 `||`, 267:19 `true`·`false`·`||`(7건): `false`/`!` 제거/`||` 쪽은 연 버튼으로 돌아가지 않아 "AC10 AC21 AC37 AC38"이, `true` 쪽은 비활성 버튼에 포커스가 안 가 "AC37 AC38"과 "AC22 … EX9"가 잡는다
- app.ts:268 `fallback()?.focus()`: fnd-001·mkt·pos 등 다른 화면의 모달 E2E 9개가 잡는다(임시 사본으로 전체 E2E 실행해 확인). app.ts:268 `fallback?.().focus()`: "AC29(c)", "AC41"이 잡는다(임시 사본으로 확인)
- app.ts:798 블록, 799 `inList`·`true`·`false`, 799:23, 800:10, 800:54, 800:19(8건): 대체 포커스가 바뀌거나 예외. "AC37 AC38"(목록), "AC22 … EX9"·"AC29 AC37"(상세)
- app.ts:803 블록, 807 `v`·`true`(3건): 모달이 열리지 않음. "AC1 AC4 …", "AC2 AC19 AC42"
- app.ts:807 `false`, 807:11 블록, 811:9 `true`, 811:9 `||`, 812:10(5건): 차수 0 검증 1회차에 "가"였던 것으로 검증 E2E를 더해 잡았다. `e2e/earn-002-verify.test.ts` "AC27 B12 …", "R9 B12 …"
- app.ts:811:47 `again.disabled`(1건, 이번 차수에 "나"에서 옮김): 포커스가 대체 위치로 가지 않는다. `e2e/earn-002-change.test.ts` "AC47 (Q24) (a) 목록"·"(a) 상세", `e2e/earn-002-change-verify.test.ts` "AC47 (Q24) (a) B13"(임시 사본으로 확인)
- app.ts:816 `true`·`false`·블록, 817 `{}`, 819 블록(5건): 끄기·켜기 모달이 바뀌거나 반영되지 않음. "AC1 …", "AC2 …", "AC11 … EX4"
- app.ts:821 `true`·`false`·`!==`·`""`(4건): 토스트 글자. "AC11 … EX4", "AC29 AC37 EX16"·"AC29 AC37"·"AC29(c)" (`true`는 임시 사본으로 확인)
- app.ts:827 `{}`, 828 `{}`(2건): 켜기 요청이 stale이 되거나 대체 포커스 없음. "AC22 … EX9", "AC37 AC38"
- app.ts:831~834 동작 등록(`() => undefined` 4건, 종류 `""` 4건, `inList` 4건, `route.id && ''` 2건 = 14건): 모달이 안 열리거나 다른 종류 모달, 대체 포커스가 바뀜. "AC1 …", "AC3", "AC37 AC38", "AC22 … EX9", "AC29 AC37" (834 `true`는 임시 사본으로 확인)
- app.ts:835 블록, 838 `true`, 838 `modal`, 838 `c !== null`, 838:31(5건): 켜기 제출이 아무것도 안 함. "AC22 … EX8 EX9"
- app.ts:841 `true`·`false`·`!==`·`""`·블록(5건): "AC20 EX7"(모달 유지·Enter a reason), "AC22 …"
- app.ts:847 `false`, 847:62 `false`(2건): "AC39: 첫 누름에서 버튼이 비활성이 되고 모달이 닫힌다"
- app.ts:849 `true`·`false`·`!==`·`""`(4건): 토스트 글자. "AC22 …", "AC29 AC37"
- app.ts:851 `false`: 포커스 복귀 없음. "AC22 … EX9"(포커스 Export CSV), "AC37 AC38"

## E2E 테스트

`e2e/earn-002-change-verify.test.ts`에 이번 차수에 더한 흐름(실제 Chrome):
- AC47 (Q24) (b) R13 목록: 그린 뒤 없어진 볼트의 New deposits 스위치를 누르면 모달·토스트 없이 그 행이 사라지고(다른 행은 남음) 볼트 값·요청·`seq.req`·감사 기록·볼트 이력이 그대로이며, 같은 id 요소도 대체 위치도 없어 포커스는 옮겨지지 않는다(body). 개발 테스트는 이 경우의 포커스를 보지 않았다
- AC47 (Q24) (b) R13 상세: 그린 뒤 없어진 볼트의 Exposed 버튼을 누르면 모달·토스트 없이 not found가 되고 값이 그대로이며, Export CSV도 없어 포커스는 옮겨지지 않는다. 화면 주소는 그대로다
- AC47 (Q24) (a) B13: 그린 뒤 `vault_change` 요청으로 잠긴 볼트(VLT-002)의 두 스위치·두 상세 버튼에 포커스를 두고 Space를 누르면 모달·토스트 없이 값이 그대로이고, 다시 그린 요소가 `disabled`라 목록은 같은 행 볼트 id 링크, 상세는 Export CSV로 포커스가 간다. 다른 볼트는 잠기지 않는다
- AC49 (Q27) AC22 AC24: EX4 뒤 REQ-L-0013·0014(볼트가 아닌 대상, Approved)를 넣고 상세 [Reopen]으로 요청을 내면 새 요청은 REQ-L-0015, 토스트 "REQ-L-0015 created — waiting in Approvals › Lending", 기존 REQ-L-0013은 하나 그대로, `seq.req`=16, 감사 기록 action·reason이 스펙대로다
- AC16 (Q28) AC15: 목록(VLT-002 Exposed)과 상세(VLT-001 New deposits)에서 끄기를 반영하면 각 볼트 이력 맨 앞 시각이 같은 반영의 감사 기록 `at`과 같다
- AC30 AC42 5장 동작 이름 (Q28): 실제 DOM에서 `#rs`는 textarea `rows="4"` `maxlength="500"`, `#rs-submit`은 글자 "Submit for approval"인 버튼 하나이고 `data-action="vault-toggle-submit"`, 목록 스위치 `earn-vdep`·`earn-vexp`, 상세 버튼 `vault-vdep`·`vault-vexp`

이전 차수에 `e2e/earn-002-verify.test.ts`에 더한 흐름(그대로 쓴다. 새 스펙과 어긋나거나 느슨한 것은 없었다):
- AC27 AC34 B13: 잠긴 볼트의 스위치는 Tab 순서에서 빠지고, 잠기지 않은 볼트는 링크 → 두 스위치 순서로 Tab이 가며 Space로 모달을 연다
- AC27 AC34 EX9: 처음부터 잠긴 볼트 상세의 두 버튼은 disabled, 옆에 Pending, 버튼 줄에 요청 번호 없음, 눌러도 아무것도 바뀌지 않음
- AC27 B12: 화면을 그린 뒤 데이터에서 잠긴 볼트의 스위치·상세 버튼을 누르면 모달이 열리지 않고 값이 그대로이며 콘솔 오류가 없다(AC47 (a)의 값 불변 부분과 겹친다)
- R9 B12: 화면을 그린 뒤 데이터에서 없어진 볼트의 스위치·상세 버튼을 누르면 값이 그대로이고 콘솔 오류가 없다(AC47 (b)의 값 불변 부분과 겹친다)
- AC15 AC22 AC23 AC36: appr, co 역할의 끄기 감사·요청 감사의 who·role이 그 역할의 이름·표시 이름, 요청 by가 그 역할 키
- AC37: 상세 켜기 모달을 ✕와 Esc로 닫으면 연 버튼으로 포커스가 돌아가고 값이 그대로
- AC20 AC22: 빈 사유로 거절된 같은 모달에서 사유를 넣어 다시 내면 요청 한 건
- AC31 AC14: Memo의 `<`, `&`, `"`는 감사 reason과 볼트 이력에 원문 그대로, 화면에 태그가 생기지 않음
- AC44 R14: 모달이 열린 채 새로 고침하면 모달이 없고 데이터는 예시 초기값
- B10 B11: 잠긴 행(Pending)이 있어도 1280px 표 영역 안 가로 스크롤 없음, 400px에서 켜기 모달(500자 입력)을 열어도 문서 가로 스크롤 없음
- B14: 라이트·다크 테마에서 끄기·켜기 모달 글자, 상세 Pending, 토스트의 명도 대비 4.5:1 이상(토스트 단언은 이번 차수에 되살림, 위 "정합 체크 요청 처리")
- AC10 (6장 Cancel 또는 ✕): 목록 스위치 4개와 상세 버튼 2개의 끄기 모달을 Reason code·Memo를 바꾼 뒤 [Cancel]·✕로 닫으면 볼트 값·요청·seq·감사 기록·볼트 이력이 모두 처음과 같다

스펙 항목별 확인(이번 차수에 새로 정해진 항목):
- AC47: 개발 E2E "AC47 (Q24)" 4개 + 위 검증 E2E 3개. "같은 id 요소가 활성이면 그것으로" 갈래는 닿을 수 없다(위 "다" app.ts:811:9 이유)
- AC48: 개발 E2E "AC48 (Q25) R13"(Status·Exposed 필터 각각, 행이 빠지고 포커스가 body)
- AC49: 개발 단위 "AC49 (Q27)" 2개 + 검증 단위 불변식·10000 이상 + 검증 E2E
- AC16(Q28 시각 하나): 개발 단위 "AC16 (Q28)" + 검증 단위 불변식 + 검증 E2E
- AC30 `rs-submit`, AC42 `rows="4"`, 5장 동작 이름: 개발 단위 3개 + 검증 E2E(실제 DOM)
- 5장 FND-001 공통 부품 확장(`fallback`, `memoMax`): 기존 AC37·AC42·AC46 테스트가 본다(인자를 주지 않는 다른 화면의 `rmemo`에 `maxlength`가 없는 것은 단위·E2E "AC46")
- 6장 "외부 호출 실패" 행: 스펙이 예외 조건이 없다고 보고 AC를 두지 않았다. 쓰기 순서는 예외 없이 화면·데이터로 관찰할 수 없어 테스트하지 않았다. `web/lib/vaultToggle.ts` `applyToggleOff`·`submitToggleOn`(→ `newReq`)의 코드 순서가 끄기 볼트 값 → 볼트 이력 → 감사 기록, 켜기 요청 → 감사 기록인 것은 읽어서 확인했다
- AC25, AC26, EX12: 스펙대로 APR-002에서 판정한다(이 스펙 검증 대상 아님)

## 결함 목록

없음

## 품질 지적

제품 코드가 바뀌지 않아 이전 차수의 지적 5건(모두 "하")이 그대로 남는다. 새 지적은 없다.

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/app.ts:838 | `!modal \|\| c === null \|\| !(box instanceof HTMLTextAreaElement)`는 실행될 수 없는 방어 분기다(제출 버튼은 켜기 모달 안에만 있고, 그 모달이 열려 있으면 세 조건이 모두 거짓). 변이 5건이 "다"로 남는 이유다 |
| 2 | 하 | web/app.ts:833-834 | `route.id ?? ''`의 기본값은 쓰이지 않는다(상세 버튼은 `route.id`가 있을 때만 그려진다) |
| 3 | 하 | web/lib/vaultToggle.ts:26 | `TOGGLE_TEXT.closed`의 'Closed to New Deposits'가 `web/lib/earn.ts:34` `EARN_STATUSES`의 같은 값과 따로 적혀 있다 |
| 4 | 하 | web/lib/vaultToggle.ts:66-68 | `offReason`은 FND-001 `reasonText`를 그대로 부르기만 하는 함수다. app.ts의 실제 끄기 경로는 `applyReason` → `reasonText`를 쓰고 `offReason`은 테스트만 쓴다 |
| 5 | 하 | web/app.ts:795 | `toggleOn`은 Cancel·✕·Esc·주소 변경으로 모달이 닫혀도 지우지 않는다. 다음 켜기 모달이 열 때 덮어쓰고 제출 버튼은 켜기 모달에만 있어 동작에는 영향이 없다 |
| 6 | 하 | web/app.ts:811 | AC47의 "같은 id 요소가 활성이면 그것으로" 분기(`again instanceof HTMLButtonElement && !again.disabled`)는 닿을 수 없다(위 "다" app.ts:811:9). 스펙 문구대로 둔 방어 분기라 "하"다. 이전 차수에 "나"로 두었던 변이가 스펙 확정으로 드러난 것이라 새 지적이 아니라 분류 정리로 적는다 |

## 테스트 이의 답변

없음. dev-notes.md "테스트 이의" 2건은 최초 개발 회차 기록이며, 차수 0 검증 1회차에 이의가 맞다고 보고 두 테스트(`test/earn-001-verify.test.ts` "AC31 (불변식)…", `e2e/earn-001-verify.test.ts` "B13 AC25 AC30…")를 고쳤다. 지금 둘 다 통과한다.

## 추가하거나 고친 테스트 파일

- 추가: `e2e/earn-002-change-verify.test.ts`. 위 "E2E 테스트"의 이번 차수 6개(AC47 (b) 목록·상세 포커스, AC47 (a) 키보드, AC49, AC16, AC30·AC42·5장 동작 이름).
- 추가: `test/earn-002-change-verify.test.ts`. 고정 씨앗 임의 입력 불변식 2개와 고정 입력 1개.
  - AC49 (Q27) AC22 5장 요청 id: `seq.req`(1~12000, 예시 요청 REQ-L-0012와 겹치는 8~13 구간을 20% 섞음)와 그 근처의 이미 있는 id를 임의로 두고 켜기 요청을 내면, 새 id는 `seq.req` 이상에서 처음 비어 있는 번호이고 기존 id와 겹치지 않으며 `seq.req`는 쓴 번호 + 1, 10000 이상은 자르지 않는다
  - AC49 6장 10000 이상: REQ-L-10000이 이미 있으면 REQ-L-10001, `seq.req`=10002
  - AC16 (Q28): 임의 시각으로 두 볼트의 끄기를 연달아 반영해도 각 볼트 이력 맨 앞 시각은 같은 반영의 감사 기록 `at`과 같다
- 고침: `e2e/earn-002-verify.test.ts` B14 테스트에 `#toast` 명도 대비 단언을 되살렸다(위 "정합 체크 요청 처리").
- 이전 차수의 `test/earn-002-verify.test.ts`, `e2e/earn-002-verify.test.ts`의 나머지 테스트는 새 스펙과 대조해 그대로 둔다. 새 스펙과 어긋나거나 새 스펙보다 느슨해 고쳐야 할 단언은 없었다(모달을 열기 전 잠김·없어짐 테스트 2개는 값 불변과 콘솔 오류만 보고, AC47의 모달·토스트·포커스는 개발 테스트와 이번 검증 테스트가 본다).

## 스펙 질문

이전 차수 스펙 질문의 처리:
- SQ1, SQ2: Q24 답(AC47, 6장)으로 정해졌다. 옮기지 않는다
- SQ3: Q25 답(R13, AC48)으로 정해졌다
- SQ4, SQ5: Q28 답(AC30 `rs-submit`, AC42 `rows="4"`, 5장 동작 이름)으로 정해졌다
- SQ6: Q26 답(5장 FND-001 공통 부품 확장)으로 정해졌다
- SQ7: Q29 (4) 답(6장 "외부 호출 실패" 행을 현재 쓰기 순서로, 되돌리기는 1단계 범위 밖)으로 정해졌다
- SQ8: Q27 답(AC49)으로 정해졌다
- SQ9: 아래로 옮긴다

| 번호 | 내용 |
|---|---|
| SQ1 | (이전 SQ9) AC25, AC26, EX12는 스펙대로 APR-002에서 판정하므로 이 리포트에서 판정하지 않았다(`payload` `{kind, id}` 계약은 AC22 테스트로 확인). 0장이 "Q20 답을 보기 (b)로 읽었다. 사람이 다시 확인해 달라"고 적은 것이 아직 그대로다 |
