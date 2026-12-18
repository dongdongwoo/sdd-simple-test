판정: PASS
회차: 2
차수: 0

# EARN-002 검증 리포트

## 회차 이력

- 1회차: PASS, 결함 0건 (정합 체크 1회차: FAIL. AC10 "볼트 이력이 바뀌지 않는다"를 검사하는 테스트 누락)

## 2회차 지시 처리

지시: conformance-report.md "검증 agent에게 요청할 사항" 1(AC10, 6장 "Cancel 또는 ✕" 행).

- `e2e/earn-002-verify.test.ts`에 "AC10 (6장 Cancel 또는 ✕): …" 테스트를 더했다. 실제 Chrome에서 아래를 본다.
  - 목록: VLT-001·VLT-002의 `vdep-`·`vexp-` 스위치 4개 각각에 대해 끄기 모달을 열고, Reason code를 다른 값으로 바꾸고 Memo를 채운 뒤 [Cancel]과 ✕로 닫는다(8회).
  - 상세(VLT-001): `vault-newdep`·`vault-exposed` 버튼으로 끄기 모달을 열고 Memo를 채운 뒤 [Cancel]과 ✕로 닫는다(4회).
  - 매번 모달이 닫혔는지, 그리고 처음 찍은 스냅숏(볼트 전체 값 `newDep`·`exposed`·`status` 포함, 요청, `seq.req`, 감사 기록, 볼트 이력 `vaultEvents`)과 지금 스냅숏이 `deepEqual`인지 본다. 끝에 상세 머리 배지가 `Active`·`Exposed` 그대로인지, 콘솔 오류가 없는지(B12) 본다.
- 결과: 통과. 구현은 AC10을 충족한다. 기존 개발 테스트(`e2e/earn-002.test.ts`)는 고치지 않았다.
- 2회차 규칙대로 새 지적은 늘리지 않았다. 1회차 품질 지적 5건(모두 "하")은 제품 코드가 바뀌지 않아 그대로 남는다.

## 실행한 명령과 결과

2회차 실행(AC10 E2E 추가 뒤):

| 명령 | 결과 |
|---|---|
| `npm test` | 1192개 모두 통과 |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run build` | 통과 (`npm run e2e`가 먼저 실행) |
| `npm run e2e` | 568개 모두 통과 (1회차 567 + AC10 1) |
| 변이 테스트 | 실행하지 않음. 1회차 리포트 커밋(fa24f8f) 이후 `git diff --stat fa24f8f HEAD -- . ':(exclude)specs'` 결과 바뀐 줄이 없다(이번 회차에 더한 것은 E2E 테스트뿐이고 Stryker는 단위 테스트만 돌린다). 아래 점수와 분류는 1회차 전체 실행 결과를 그대로 옮긴 것이다 |

1회차 실행: `npm test` 1192 통과, lint·typecheck 통과, `npm run e2e` 567 통과, `npx stryker run --mutate <아래 대상>` 209개 중 130개 잡음, 79개 살아남음.

변이 테스트 대상(`changed-ranges.sh main` 출력 그대로):
`web/app.ts:44-46,web/app.ts:91-92,web/app.ts:236-241,web/app.ts:249-249,web/app.ts:261-261,web/app.ts:267-268,web/app.ts:792-853,web/lib/vaultToggle.ts,web/views/components.ts:139-141,web/views/components.ts:145-145,web/views/earn.ts:8-8,web/views/earn.ts:87-91,web/views/earn.ts:95-95,web/views/earn.ts:115-116,web/views/vault.ts:18-18,web/views/vault.ts:78-78,web/views/vault.ts:84-85,web/views/vaultToggle.ts`

## 변이 테스트

변이 점수: 62.20% (전체 209, 잡음 130, 살아남음 79)
살아남은 변이 분류: 가 0건, 나 2건, 다 9건, E2E로 확인 68건, 범위 밖 0건
재작업 줄 변이: 전체 0, 잡음 0, 살아남음 0 (1회차 리포트 뒤 바뀐 제품 코드 줄 없음)

- 기준 90에 못 미친다. 살아남은 변이는 모두 `web/app.ts`이고 Stryker는 단위 테스트(`test/*.test.ts`)만 돌린다. `web/lib/vaultToggle.ts`, `web/views/*` 변경 줄은 100%다. 점수 미달은 /sdd-build 릴리스 관문이 다룬다.
- 검증 담당 단위 테스트 `test/earn-002-verify.test.ts`는 변이 실행 전에 더했다. E2E 테스트는 Stryker 점수에 들어가지 않으므로 E2E를 더한 뒤 Stryker를 다시 돌리지 않았다(다시 돌려도 결과가 같다).
- 처음 분류에서 "가" 5건이 있었다. 스펙이 정한 동작(AC27 잠긴 볼트는 조작되지 않음, R9 거절된 조작은 아무것도 바꾸지 않음, 공통 기준 B12 콘솔 오류 없음)인데 어느 테스트도 잡지 못했다. `e2e/earn-002-verify.test.ts`에 테스트 2개를 더했고, 변이를 작업 폴더 안 임시 사본(`web/app.mut.ts` → `web/dist/app.js`)에 넣어 실행해 그 테스트가 잡는 것을 확인했다. 사본은 지웠다. 이 5건은 "E2E로 확인"으로 셌다.
  - app.ts:807 `if (!v)` → `if (false)`, app.ts:807 블록 비움: 잠긴 볼트에서 `toggleValue(undefined)` 예외. "AC27 B12: 화면을 그린 뒤 데이터에서 잠긴 볼트…"가 잡는다
  - app.ts:812 `fallback()?.focus()` → `fallback().focus()`, app.ts:811 조건 → `true`, app.ts:811 `&&` → `||`: 없어진 볼트에서 `null.focus` 예외. "R9 B12: 화면을 그린 뒤 데이터에서 없어진 볼트…"가 잡는다

### "나" 목록

| 위치 | 변이 | 분류 이유 |
|---|---|---|
| app.ts:811:9 | `again instanceof HTMLButtonElement && !again.disabled` → `false` | 모달을 열기 전에 볼트가 잠겼거나 없어져 다시 그린 뒤의 포커스 위치만 달라진다(늘 대체 위치로). AC37은 모달이 닫힐 때의 포커스만 정하고, 모달을 열지 않은 경우의 포커스는 정하지 않았다. 임시 사본에서 earn-002 E2E 전체가 통과함을 확인했다 |
| app.ts:811:47 | `!again.disabled` → `again.disabled` | 위와 같다(활성 버튼이면 대체 위치로 감). 포커스 위치만 달라진다 |

### "다" 목록

| 위치 | 변이 | 어떤 입력에서도 결과가 같은 이유 |
|---|---|---|
| app.ts:249:7 | `if (extra.fallback)` → `true` | `fallback`을 주지 않은 모달은 `modal.fallback = undefined`가 된다. 읽는 곳은 `closeModalInternal`의 `fallback?.()` 한 곳뿐이라 속성이 없을 때와 `undefined`일 때 동작이 같다. 임시 사본에서 earn-002·fnd-001 E2E 86개 통과 |
| app.ts:833:86 | `route.id ?? ''` → `route.id ?? "Stryker was here!"` | `vault-vdep` 동작은 상세 화면 버튼에만 있고, 상세 화면은 `route.id`가 있을 때만 버튼을 그린다. 기본값은 쓰이지 않는다. 쓰이더라도 두 값 모두 없는 볼트라 `toggleTarget`이 undefined다 |
| app.ts:834:86 | 위와 같음(`vault-vexp`) | 위와 같다 |
| app.ts:838:7 | 조건 전체 → `false` | `#rs`와 `#rs-submit`는 켜기 모달 안에만 있다. 켜기 모달은 `toggleOn`을 정한 뒤 `showModal`로 열리고(`modal` 있음), `toggleOn`은 모달을 닫는 같은 처리에서만 null이 된다. 그래서 이 처리가 불릴 때 세 조건은 늘 거짓이다 |
| app.ts:838:7 | `!modal \|\| c === null` → `false` | 위와 같다 |
| app.ts:838:7 | `(!modal \|\| c === null) && !(box …)` | 위와 같다(두 쪽 모두 늘 거짓) |
| app.ts:838:7 | `!modal && c === null` | 위와 같다 |
| app.ts:838:17 | `c === null` → `false` | 위와 같다 |
| app.ts:847:7 | `target instanceof HTMLButtonElement` → `true` | 이 동작의 `target`은 `data-action="vault-toggle-submit"`가 달린 요소, 곧 `<button id="rs-submit">` 하나뿐이다. 임시 사본에서 earn-002 E2E 38개 통과 |

### "E2E로 확인" 68건 (잡는 E2E 테스트)

- app.ts:249 `false`: `e2e/earn-002.test.ts` "AC22 … EX9"(포커스 Export CSV), "AC37 AC38"(포커스 행 링크), "AC29 AC37" (임시 사본으로 확인)
- app.ts:267 조건 `true`·`false`, 267:17, 267:7 `||`, 267:19 `true`·`false`·`||`(7건): `false`/`!` 제거/`||` 쪽은 연 버튼으로 돌아가지 않아 "AC10 AC21 AC37 AC38"이, `true` 쪽은 비활성 버튼에 포커스가 안 가 "AC37 AC38"과 "AC22 … EX9"가 잡는다
- app.ts:268 `fallback()?.focus()`: fnd-001·mkt·pos 등 다른 화면의 모달 E2E 9개가 잡는다(임시 사본으로 전체 E2E 실행해 확인). app.ts:268 `fallback?.().focus()`: "AC29(c)", "AC41"이 잡는다(임시 사본으로 확인)
- app.ts:798 블록, 799 `inList`·`true`·`false`, 799:23, 800:10, 800:54, 800:19(8건): 대체 포커스가 바뀌거나 예외. "AC37 AC38"(목록), "AC22 … EX9"·"AC29 AC37"(상세)
- app.ts:803 블록, 807 `v`·`true`(3건): 모달이 열리지 않음. "AC1 AC4 …", "AC2 AC19 AC42"
- app.ts:807 `false`, 807:11 블록, 811:9 `true`, 811:9 `||`, 812:10(5건): 위 "가" 설명. `e2e/earn-002-verify.test.ts` "AC27 B12 …", "R9 B12 …"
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

`e2e/earn-002-verify.test.ts`에 더한 흐름(실제 Chrome):
- AC27 AC34 B13: 잠긴 볼트의 스위치는 Tab 순서에서 빠지고, 잠기지 않은 볼트는 링크 → 두 스위치 순서로 Tab이 가며 Space로 모달을 연다
- AC27 AC34 EX9: 처음부터 잠긴 볼트 상세의 두 버튼은 disabled, 옆에 Pending, 버튼 줄에 요청 번호 없음, 눌러도 아무것도 바뀌지 않음
- AC27 B12: 화면을 그린 뒤 데이터에서 잠긴 볼트의 스위치·상세 버튼을 누르면 모달이 열리지 않고 값이 그대로이며 콘솔 오류가 없다
- R9 B12: 화면을 그린 뒤 데이터에서 없어진 볼트의 스위치·상세 버튼을 누르면 값이 그대로이고 콘솔 오류가 없다
- AC15 AC22 AC23 AC36: appr, co 역할의 끄기 감사·요청 감사의 who·role이 그 역할의 이름·표시 이름, 요청 by가 그 역할 키
- AC37: 상세 켜기 모달을 ✕와 Esc로 닫으면 연 버튼으로 포커스가 돌아가고 값이 그대로
- AC20 AC22: 빈 사유로 거절된 같은 모달에서 사유를 넣어 다시 내면 요청 한 건
- AC31 AC14: Memo의 `<`, `&`, `"`는 감사 reason과 볼트 이력에 원문 그대로, 화면에 태그가 생기지 않음
- AC44 R14: 모달이 열린 채 새로 고침하면 모달이 없고 데이터는 예시 초기값
- B10 B11: 잠긴 행(Pending)이 있어도 1280px 표 영역 안 가로 스크롤 없음, 400px에서 켜기 모달(500자 입력)을 열어도 문서 가로 스크롤 없음
- B14: 라이트·다크 테마에서 끄기·켜기 모달 글자, 상세 Pending, 토스트의 명도 대비 4.5:1 이상
- (2회차) AC10 (6장 Cancel 또는 ✕): 목록 스위치 4개와 상세 버튼 2개의 끄기 모달을 Reason code·Memo를 바꾼 뒤 [Cancel]·✕로 닫으면 볼트 값·요청·seq·감사 기록·볼트 이력이 모두 처음과 같다

`e2e/earn-001-verify.test.ts` "B13 AC25 AC30"은 아래 "테스트 이의 답변"대로 고쳤다.

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/app.ts:838 | `!modal \|\| c === null \|\| !(box instanceof HTMLTextAreaElement)`는 실행될 수 없는 방어 분기다(제출 버튼은 켜기 모달 안에만 있고, 그 모달이 열려 있으면 세 조건이 모두 거짓). 변이 5건이 "다"로 남는 이유다 |
| 2 | 하 | web/app.ts:833-834 | `route.id ?? ''`의 기본값은 쓰이지 않는다(상세 버튼은 `route.id`가 있을 때만 그려진다) |
| 3 | 하 | web/lib/vaultToggle.ts:26 | `TOGGLE_TEXT.closed`의 'Closed to New Deposits'가 `web/lib/earn.ts:34` `EARN_STATUSES`의 같은 값과 따로 적혀 있다 |
| 4 | 하 | web/lib/vaultToggle.ts:66-68 | `offReason`은 FND-001 `reasonText`를 그대로 부르기만 하는 함수다. app.ts의 실제 끄기 경로는 `applyReason` → `reasonText`를 쓰고 `offReason`은 테스트만 쓴다 |
| 5 | 하 | web/app.ts:795 | `toggleOn`은 Cancel·✕·Esc·주소 변경으로 모달이 닫혀도 지우지 않는다. 다음 켜기 모달이 열 때 덮어쓰고 제출 버튼은 켜기 모달에만 있어 동작에는 영향이 없다 |

## 테스트 이의 답변

개발 담당의 이의 2건 모두 맞다. 두 테스트를 고쳤다.

- 근거: EARN-001 Q6 답(공통 결정 D47)은 "토글 스펙 구현 전에는 비활성 스위치에 On/Off 글자를 보인다"고 했다. 늘 `disabled`는 EARN-002 구현 전의 임시 상태다. EARN-002 R8은 잠긴 볼트의 토글만 `disabled`로 둔다. AC1·AC2는 잠기지 않은 볼트의 토글을 누르면 모달이 열린다고 정한다. AC37은 모달이 닫히면 포커스가 스위치로 돌아간다고 정한다. 공통 기준 B13은 모든 조작을 키보드로 할 수 있어야 한다고 정한다. 그래서 잠기지 않은 스위치는 활성이고 Tab 순서에 들어야 한다.
- `test/earn-001-verify.test.ts` "AC31 (불변식)…": 마지막 단언 "스위치는 늘 disabled"(행마다 2개)를 "잠긴 볼트에서만 disabled"(Pending이면 2개, 아니면 0개)로 바꿨다. 스위치가 행마다 2개라는 단언을 더했다. 같은 임의 입력에 대해 EARN-002 R8을 불변식으로 검사한다.
- `e2e/earn-001-verify.test.ts` "B13 AC25 AC30…": "스위치는 건너뛴다"를 "잠기지 않은 스위치에 Tab으로 갈 수 있다"로 바꿨다. Tab 횟수를 12에서 16으로 늘리고 `vdep-`·`vexp-` 네 스위치가 Tab 순서에 있는지 본다. 잠긴 스위치를 건너뛰는지는 `e2e/earn-002-verify.test.ts` "AC27 AC34 B13"에서 본다.

개발 담당이 다른 스펙의 개발 테스트(`test/earn-001.test.ts`, `test/earn-001-change.test.ts`, `test/earn-004.test.ts`, `e2e/earn-001.test.ts`, `e2e/earn-004.test.ts`)에서 고친 단언도 diff로 확인했다. 늘 `disabled`인 스위치나 동작 없는 상세 버튼을 고정한 단언만 바뀌었다. 바뀐 내용은 EARN-002 R1, R8과 EARN-004 AC8("두 버튼의 조작은 EARN-002가 정한다")에 맞다. 다른 확인은 그대로다.

## 추가하거나 고친 테스트 파일

- 추가: `test/earn-002-verify.test.ts`. 고정 씨앗 임의 입력으로 불변식 7개를 본다.
  - 끄기 반영 조건과 바뀌는 범위
  - 켜기 판정 순서(동시 변경 → 입력)와 만든 요청·감사의 형식, 만든 뒤 잠겨 중복 요청이 거절되는 것
  - 켜기 사유 다듬기의 길이·글자 보존
  - 끄기 사유 문자열
  - 연속 조작의 감사 수, 요청 수, seq, 이력 수 합
  - 볼트 순서를 섞어도 결과가 같은 것
  - 잠금과 스위치·상세 버튼의 disabled, Pending, 값
- 추가: `e2e/earn-002-verify.test.ts`. 위 "E2E 테스트"의 13개다. 2회차에 AC10 테스트 1개를 더했다.
- 고침: `test/earn-001-verify.test.ts` "AC31 (불변식)…", `e2e/earn-001-verify.test.ts` "B13 AC25 AC30…". 이의 답변대로 고쳤다.

## 스펙 질문

| 번호 | 내용 |
|---|---|
| SQ1 | 화면을 그린 뒤 데이터에서 잠기거나 없어진 볼트의 토글·상세 버튼을 누를 때(모달을 열기 전) 포커스는 어디로 가는가? 구현은 다시 그린 같은 id 요소가 활성이면 그것, 아니면 AC37의 대체 위치(목록 행 링크, 상세 Export CSV)로 둔다. 스펙에는 모달이 닫힐 때의 포커스(AC37)만 있다. 변이 app.ts:811:9(`false`), 811:47(`again.disabled`)이 이 동작을 바꿔도 살아남는다(분류 "나"). 이때 토스트를 보일지도 정해지지 않았다(구현은 보이지 않는다) |
| SQ2 | 화면을 그린 뒤 데이터에서 없어진 볼트의 토글·상세 버튼을 누르면 모달을 열어야 하는가? 구현은 열지 않고 다시 그린다(목록 행이 사라지고 상세는 not found). AC29(c)는 모달을 연 뒤에 없어진 경우만 정한다. 검증 테스트는 값이 그대로이고 콘솔 오류가 없는 것만 본다 |
| SQ3 | AC41과 AC37이 겹칠 때(필터가 걸린 목록에서 끄기를 반영해 그 행이 목록에서 빠짐) 포커스는 어디로 가는가? 연 스위치와 같은 행 링크가 모두 없어진다. 구현은 포커스를 옮기지 않는다(document.body) |
| SQ4 | (dev-notes "구현에서 정한 사항") 켜기 모달 [Submit for approval] 버튼의 고정 id `rs-submit`. R10은 모든 버튼에 고정 id를 요구하지만 AC30은 이 id를 정하지 않았다 |
| SQ5 | (dev-notes "구현에서 정한 사항") 동작 이름 `earn-vdep`·`earn-vexp`·`vault-vdep`·`vault-vexp`·`vault-toggle-submit`, textarea `rows="4"`. 스펙에 정해진 값이 없다 |
| SQ6 | (dev-notes "구현에서 정한 사항") FND-001 모달에 선택 인자 `fallback`을 더했다(AC37 대체 포커스). 스펙 검토 5-3이 지적한 것처럼 공통 부품(`reasonModalBody`의 `memoMax`, 모달의 `fallback`) 인터페이스 변경이 스펙 5장에 적혀 있지 않다. 같은 부품을 쓰는 BRW-002·BRW-004·MKT-002와 맞출지 확인이 필요하다 |
| SQ7 | (dev-notes "구현에서 정한 사항") 끄기 반영 때 값을 쓰는 순서는 볼트 값 → 볼트 이력 → 감사 기록이다. 6장 "외부 호출 실패"는 갱신 중 예외가 나도 일부만 바뀐 상태를 남기지 않는다고 하지만, 예외 조건이 없어 AC가 없고 테스트하지 않았다. `addAudit`이 예외를 내면 볼트 값과 이력만 바뀐 상태가 남을 수 있다(재현할 입력은 형식이 맞는 데이터 안에서는 없다) |
| SQ8 | (dev-notes "구현에서 정한 사항") 요청 id는 APR-002의 `createRequest`를 쓴다. 같은 id가 이미 있으면 다음 빈 번호를 쓴다(APR-002 AC41). AC22의 "`seq.req`를 4자리로 0 채움"과 이 경우에 다를 수 있다. 예시 데이터에서는 겹치지 않는다 |
| SQ9 | AC25, AC26, EX12는 스펙대로 APR-002에서 판정하므로 이 리포트에서 판정하지 않았다(`payload` `{kind, id}` 계약은 AC22 테스트로 확인). 0장이 "사람이 다시 확인해 달라"고 적은 Q20 해석은 아직 그대로다 |
