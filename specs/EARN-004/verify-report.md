판정: FAIL
회차: 1
차수: 0

# EARN-004 검증 리포트

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 통과 (409개, 실패 0. 검증 테스트 12개 포함) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` | **실패**: 296개 중 292개 통과, 4개 실패. 실패한 4개는 개발 담당이 "테스트 이의"로 적은 기존 E2E 테스트다(결함 1). 새 E2E `e2e/earn-004.test.ts` 25개와 `e2e/earn-004-verify.test.ts` 8개는 모두 통과 |
| `npx stryker run --mutate "web/app.ts:27-30,web/app.ts:612-689,web/lib/requests.ts,web/lib/vault.ts,web/views/vault.ts"` | 아래 "변이 테스트" |
| `npx stryker run --mutate "web/lib/vault.ts:150-160,web/views/vault.ts:169"` (검증 테스트를 더한 뒤 다시 실행) | 18개 중 14개 잡음. 처음 실행에서 살아남은 "가" 3건(157:59, 157:68, views 169:137)이 이번에 잡혔다 |

## 변이 테스트

대상: `changed-ranges.sh main` 출력 그대로(`web/app.ts:27-30,web/app.ts:612-689,web/lib/requests.ts,web/lib/vault.ts,web/views/vault.ts`).
Stryker는 단위 테스트만 돌리므로 `web/app.ts`(DOM 코드) 변이 73건은 모두 살아남는다. Stryker의 변이 전환은 브라우저 번들 안에서 동작하지 않아, `web/app.ts`의 살아남은 변이 73건은 작업 폴더 안 임시 사본에 변이를 하나씩 넣고 `e2e/earn-004.test.ts`, `e2e/earn-004-verify.test.ts`를 돌려 확인했다(사본은 지웠다).

변이 점수: 78.37% (전체 416, 잡음 326, 살아남음 90)
살아남은 변이 분류: 가 0건, 나 16건, 다 17건, E2E로 확인 57건, 범위 밖 0건

- 점수는 단위 테스트만으로 센 값이다. lib, views만 보면 343건 중 326건(95.0%)을 잡는다. `web/app.ts`는 단위 테스트가 닿지 않아 0%이고, 그 73건 중 57건은 E2E가 잡는다. CLAUDE.md의 기준(90)에 못 미치지만 "가"가 0건이라 판정에 넣지 않는다.
- 처음 실행의 "가" 4건(`web/lib/vault.ts:157:59` `d.e - 1`, `157:68` 채움 문자 `""`, `web/views/vault.ts:169:137` 배너 없음 분기 `"Stryker was here!"`, `web/app.ts:654:43` `x.id === id` → `true`)은 검증 테스트로 잡았다.

### E2E로 확인 (57건, 모두 `web/app.ts`)
- 614~616, 684~687(화면 등록, `vaultInput`): `B10 …`, `B11 …`, `B13 AC24 AC36 …`, `B14 …`, `AC24 EX11 …`
- 621(`c.tab ?? …`): `B13 AC24 AC36 …`, `B14 …`
- 629~641(`focusAfterVaultEdit`의 H1, not found 버튼 분기): `AC32 AC33 AC51 AC56 EX14 EX15 EX36 …`, `AC42 AC51 EX28 EX33 …`, `AC42 AC46 AC51 EX41 …`
- 644, 645(뒤로 가기, Export CSV): `AC1 …`, `AC35 …`, `AC41 …`
- 646~650(검색, Hold 동작): `AC24 EX11 …`, `AC50 AC22 EX10 …`, `B13 AC24 AC36 …`
- 652~654(Edit 동작): `B10 …`, `B14 …`, `AC29 AC49 …`, `AC29: VLT-002 화면에서 Edit …`(검증 추가)
- 656:7 `true`, `v`: `B10 …`, `B14 …`
- 663~677(제출 동작): `AC31 AC57 EX24 EX31 EX42 …`, `AC32 AC33 AC51 AC56 …`, `AC39 …`, `AC42 …`

### 나 (16건)
| 위치 | 변이 | 이유 |
|---|---|---|
| web/lib/requests.ts:62:10 | `table[type]?.label` → `table[type].label` | 요청 유형 표에 없는 `type`의 감사 기록 label은 스펙이 정하지 않았다(spec-review 4-3, 구현에서 정한 사항). 표에 없는 type이면 예외가 난다 |
| web/lib/vault.ts:156:20 | `d.m < 0n` → `false` | `min`이 음수일 때 미리 채우는 글자가 바뀐다. 음수 `min`과 미리 채우는 글자의 형식은 스펙에 없다(spec-review 4-2) |
| web/lib/vault.ts:156:20 | `d.m < 0n` → `d.m <= 0n` | `min`이 0이면 "-0"이 채워진다. 0인 `min`의 미리 채움 형식은 스펙에 없다 |
| web/lib/vault.ts:157:27 | `-d.m` → `+d.m` | 음수 `min`에서만 다르다. 위와 같음 |
| web/lib/vault.ts:159:21 | `` `-${body}` `` → `` ` ` `` | 음수 `min`에서만 다르다. 위와 같음 |
| web/views/vault.ts:89:5 | `<header class="page-head"><div class="ph-main">` → `""` | 머리 틀이 없어져 배치가 달라진다. 틀 구조는 스펙이 정하지 않았다 |
| web/views/vault.ts:104:5, 110:5 | Overview `<div class="stats">`, `</div>` → `""` | 요약 카드 배치가 달라진다. 배치는 스펙에 없다 |
| web/views/vault.ts:145:5, 148:5 | Depositors 요약 `<div class="stats">`, `</div>` → `""` | 위와 같음 |
| web/views/vault.ts:152:5 | `</div></section>` → `""` | 필터 카드가 닫히지 않아 배치가 달라진다 |
| web/views/vault.ts:180:5, 183:5 | 모달 `<div class="filters vault-edit">`, `</div>` → `""` | 모달 입력 칸 배치가 달라진다 |
| web/app.ts:656:7 | `!v \|\| pendingFor(...)` → `false` | 화면을 그린 뒤 데이터가 바뀌어 볼트가 없거나 잠긴 상태에서 (아직 활성으로 남은) Edit을 누를 때의 동작. 스펙은 제출 때(AC42)만 정하고 여는 때는 정하지 않았다(spec-review 4-4, 구현에서 정한 사항) |
| web/app.ts:656:7 | `\|\|` → `&&` | 위와 같음 |
| web/app.ts:656:50 | 분기 본문 → `{}` | 위와 같음 |

### 다 (17건)
| 위치 | 변이 | 어떤 입력에서도 결과가 같은 이유 |
|---|---|---|
| web/lib/vault.ts:97:34 | `raw === null` → `false` | `ui['vaultDep']`는 app.ts가 객체로만 넣고 FND-001은 `ui = {}`로 비운다(app.ts 148, 375, 394, 428). null이 들어오는 길이 없다. 실행되지 않는 방어 분기(품질 지적 2) |
| web/lib/vault.ts:100:7 | `typeof r.hold === 'string'` → `true` | 뒤의 `HOLD_OPTIONS.includes(r.hold)`가 문자열이 아닌 값에 늘 거짓이라 결과가 같다 |
| web/lib/vault.ts:111:70 | `all[id] ?? []` → `["Stryker was here"]` | `hasOwnProperty`가 참이면 값은 입력 계약(5.1)상 배열이라 `??` 오른쪽이 쓰이지 않는다. 실행되지 않는 방어 분기(품질 지적 2) |
| web/lib/vault.ts:126:7 | `/^-?0\.00$/` → `/^-?0\.00/` | `roundFixed(…, 2)`는 소수 정확히 2자리 글자만 돌려주므로 "0.00" 뒤에 글자가 붙는 일이 없다 |
| web/app.ts:613:18 | `'vaultDep'` → `''` | ui 열쇠 이름만 바뀐다. 읽고 쓰는 곳이 모두 같은 상수를 쓰고, FND-001은 ui 전체를 비운다 |
| web/app.ts:616:17 | `c.id ?? ''` → `"Stryker was here!"` | id가 없는 vault 주소는 FND-001 `renderView`가 `route.notFound`로 먼저 not found를 그려(app.ts 356) `render`가 불리지 않는다 |
| web/app.ts:631:7 | Edit 활성 조건 → `false` | `focusAfterVaultEdit`는 제출(요청 생성 → 잠김)이나 AC42 거절(잠김 또는 볼트 없음) 뒤에만 불려 Edit이 활성인 경우가 없다. 실행되지 않는 분기(품질 지적 3) |
| web/app.ts:631:60 | 분기 본문 → `{}` | 위와 같음 |
| web/app.ts:641:3 | `?.focus()` → `.focus()` | not found 안내에는 늘 "← Vaults" 버튼이 있다 |
| web/app.ts:653:26 | `route.id ?? ''` → `"Stryker was here!"` | Edit 버튼은 볼트가 있는 화면에만 있어 `route.id`가 늘 있다 |
| web/app.ts:665:7 | `!modal \|\| id === null` → `false` | 제출 버튼은 Edit vault 모달 안에만 있고, 그 모달이 열릴 때 `vaultEditId`가 정해지며 제출로 닫힐 때만 null이 된다. 버튼이 보이는 동안 조건은 늘 거짓이다 |
| web/app.ts:665:7 | `\|\|` → `&&` | 위와 같음 |
| web/app.ts:665:17 | `id === null` → `false` | 위와 같음 |
| web/app.ts:668:7 | `instanceof` 검사 → `false` | `en`, `em`은 모달 안에서 늘 input 요소다 |
| web/app.ts:668:7 | `\|\|` → `&&` | 위와 같음 |
| web/app.ts:672:5 | `?.focus()` → `.focus()` | `r.field`는 `en` 또는 `em`이고 둘 다 열린 모달 안에 있다 |
| web/app.ts:676:22 | `closeModalInternal(false)` → `true` | 연 버튼으로 포커스를 돌려도 바로 뒤 `render()`와 `focusAfterVaultEdit()`가 최종 포커스를 다시 정한다(잠긴 Edit은 포커스를 받지 않음). 최종 상태가 같다 |

## E2E 테스트

추가한 흐름(`e2e/earn-004-verify.test.ts`)
- B10: 1280px에서 Overview, Depositors(잠금, Pending, 배너, Hold, 손실 값), Edit 모달의 잘림과 영역 안 가로 스크롤
- B11: 400px에서 잠긴 머리, 배너, Depositors 표, not found 안내의 문서 가로 스크롤과 `.table-wrap`
- B13 AC24 AC36: 머리 버튼, 탭, 검색 칸, Hold 선택 상자를 키보드로 조작
- B14 AC37 AC55: 라이트, 다크 테마에서 Overview, 잠금 상태, Depositors(ok/neu/bad), 모달, 토스트, not found의 명도 대비
- AC46: lp 역할이면 없는 볼트 주소에서 not found 안내를 보이지 않는다
- AC4 EX1: 아래 줄의 주소만 고정폭 글꼴
- AC29: VLT-002에서 Edit을 열면 그 볼트의 name, min이 채워진다

## 결함 목록

| 번호 | 관련 스펙 항목 | 심각도 | 재현 방법 | 기대값 | 실제값 |
|---|---|---|---|---|---|
| 1 | 공통 기준 B1(기존 테스트가 모두 통과), EARN-004 AC2, AC12, R1~R9 | 상 | `npm run e2e` | 296개 모두 통과 | 4개 실패: `e2e/earn-001.test.ts` "AC24: … Not built yet.", `e2e/fnd-001-change.test.ts` "AC105 AC112 EX40 EX41 …", "AC107 EX42~EX45 …", `e2e/fnd-001.test.ts` "AC16 AC17 AC20 AC21 AC81 EX9~EX12 …". 네 테스트가 Vault Detail 빈 자리를 가정한 단언 때문에 실패한다. 개발 담당이 고쳐야 한다(아래 "테스트 이의 답변") |

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/views/vault.ts `headHtml` | FND-001 `pageHead`와 같은 구조를 따로 그린다(중복). `pageHead`의 `sub`가 글자만 받기 때문이라 고치려면 스펙이 변경을 요구하지 않은 공통 부품을 고쳐야 한다 |
| 2 | 하 | web/lib/vault.ts:97 `raw === null`, :111 `all[id] ?? []` | 실행되지 않는 방어 분기 |
| 3 | 하 | web/app.ts:631-634 `focusAfterVaultEdit`의 Edit 활성 분기, :665 `!modal \|\| id === null`, :668 `instanceof` 검사 | 지금 흐름에서는 실행되지 않는 분기 |
| 4 | 하 | web/styles.css `.page-head .sub{overflow-wrap:anywhere}` | 다른 화면의 머리 아래 줄에도 적용되는 공통 규칙이 EARN-004 절에 들어 있다. 기존 화면의 넘침 동작이 바뀔 수 있다(지금 E2E는 모두 같음) |

## 테스트 이의 답변

이의가 맞다. 네 테스트는 Vault Detail 화면이 없던 때를 단언한다. EARN-004는 그 자리를 채우도록 정한다. H1은 볼트 `name`(AC2, EX1 "Hanwha Earn Vault")이고, 탭은 Overview와 Depositors다(AC12). 따라서 "Not built yet.", 탭 줄 없음, H1 "Earn"은 이 스펙과 맞지 않는다.

다만 실패한 채로 둘 테스트가 아니다. 네 테스트는 다른 스펙의 개발 담당이 쓴 테스트 파일이다(검증 담당의 `*-verify` 파일이 아니다). 앞선 스펙도 같은 경우에 자기 구현 커밋에서 이런 단언을 고쳤다. EARN-001은 `5ba42d0`에서 fnd-001 계열 테스트의 Earn H1 단언을, APR-001은 `5274201`에서 approvals 탭 단언을 고쳤다. 이 스펙이 요구한 변경이므로 B3 위반도 아니다. 검증 담당은 개발 담당 파일을 고치지 않으므로 결함 1로 올린다. **개발 담당 재작업**으로 다음처럼 고친다(아래 내용으로 바꾼 임시 사본에서 네 테스트가 모두 통과함을 확인했다).

- `e2e/fnd-001.test.ts` 243행: H1 기대값에 `/vault/VLT-001`이면 `'Hanwha Earn Vault'`를 더한다(예: `h === '/earn' ? 'Earn — Vaults' : h === '/vault/VLT-001' ? 'Hanwha Earn Vault' : menu`). 바꾼 이유를 주석으로 남긴다(EARN-004 AC2).
- `e2e/fnd-001-change.test.ts` 71행: 탭을 등록하지 않은 화면 목록에서 `'#/vault/VLT-001'`을 뺀다(EARN-004 AC12가 탭을 등록함. approvals 주석과 같은 방식).
- `e2e/fnd-001-change.test.ts` 104행: `assert.equal(await h1(page), 'Earn')`을 `'Hanwha Earn Vault'`로 바꾼다(EARN-004 AC2).
- `e2e/earn-001.test.ts` 228행: `/Not built yet\./` 단언을 Vault Detail이 열렸다는 단언으로 바꾼다(예: `#view h1`이 `'Hanwha Earn Vault II'`). 테스트 이름의 "Not built yet."도 함께 고친다.

## 추가하거나 고친 테스트 파일

- `test/earn-004-verify.test.ts` (새 파일, 12개)
  - 불변식(씨앗 고정, 실패하면 입력 출력): 필터 결과는 순서를 지킨 부분집합이고 AND는 교집합(AC21~AC23, AC26). 제목 건수는 행 수와 같고 요약은 필터와 관계없다(AC20, AC25, AC47). Accrued yield는 천분의 1 단위 정수 정답과 대조하고, cur와 prin을 바꾸면 대칭이다(AC27, AC37, AC55). Min Deposit 형식 통과/거절과 summary 글자(AC31, AC32). 잠금 요청과 배너(AC9~AC11). 미리 채운 min을 그대로 제출하면 통과한다(AC29, AC31).
  - 고정 입력: 반올림 경계(EX35, EX38, EX40), "0.0…0"과 0.000001(AC31), seq.req 0과 빈 requests(AC54), 요청이 없으면 머리와 탭 사이가 빈다(AC10, AC11, EX2).
- `e2e/earn-004-verify.test.ts` (새 파일, 8개): 위 "E2E 테스트"의 흐름

## 스펙 질문

dev-notes.md의 "구현에서 정한 사항"과 검토에서 `미정`으로 남은 칸을 옮겼다. 판정에는 넣지 않는다.

1. Min Deposit의 매우 큰 값(spec-review-2 4-1): `parseMinDeposit('1' + '0'.repeat(400))` → `{ value: Infinity, text: '∞' }`이라 요청이 만들어진다. `12345678901234567890` → payload 12345678901234567000, summary "12,345,678,901,234,567,000"(입력과 다름). `em`에 maxlength가 없다. 스펙 문장("Number로 바꾼 값")과는 맞지만 이대로 둘지 정해야 한다.
2. 전각 숫자(spec-review-2 4-5): "２００００"은 "Enter a positive amount"로 거절된다(구현 결정: ASCII만 숫자로 봄).
3. `em`에 미리 채우는 글자 형식(spec-review-2 4-2): 지수 표기 없는 십진 글자(1e21 → "1000000000000000000000"). `min`이 0이거나 음수일 때 채울 글자는 스펙에 없다(변이 vault.ts:156~159 "나").
4. 요청 유형 표에 없는 `type`의 감사 기록 label(spec-review-2 4-3): 지금은 type 값 그대로 쓴다(변이 requests.ts:62 "나").
5. 화면을 그린 뒤 볼트가 없어지거나 잠겼는데 아직 활성으로 남은 Edit을 누르거나, 모달을 Cancel/✕/Esc로 닫을 때의 동작(spec-review 4-4): 지금은 모달을 열지 않고 다시 그리며, 닫을 때는 Edit으로 포커스를 돌린다(변이 app.ts:656 "나").
6. Accrued yield의 천 단위 구분: AC27 문장은 `+{반올림한 값}`만 적었다. 구현은 EX9처럼 천 단위로 구분한다("+3,912.30", 음수 "-1,234.00").
7. 컨트롤 id `vault-csv`, `vault-edit`, `vault-exposed`, `vault-newdep`, `vault-edit-submit`, `en`/`em`의 `required` 속성, Vault Detail의 Export CSV가 토스트가 보이는 동안 버튼을 막지 않는 것은 스펙에 없어 구현이 정했다.
8. AC56 "감사 기록 패널에 보인다"는 패널이 열려 있을 때만 판정할 수 있다(spec-review-2 5-1). 닫혀 있으면 `audit` 데이터에만 남는다.
