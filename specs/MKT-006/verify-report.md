판정: PASS
회차: 1
차수: 0

# MKT-006 검증 리포트

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 통과 (1358개, 검증 추가 `test/mkt-006-verify.test.ts` 13개 포함) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 통과 (694개, 검증 추가 `e2e/mkt-006-verify.test.ts` 16개 포함) |
| `npx stryker run --mutate "web/app.ts:31-31,web/app.ts:51-53,web/app.ts:521-524,web/app.ts:554-559,web/app.ts:580-583,web/app.ts:1172-1266,web/lib/registerGate.ts,web/views/registerGate.ts"` | 아래 변이 테스트 |
| `npx stryker run --mutate "web/lib/registerGate.ts:118-118,web/views/registerGate.ts:55-66"` (단위 테스트 추가 뒤 재실행) | 살아남은 변이 8개가 그대로(lib 118줄 3개, views 5개). 새 단위 테스트는 이 줄들에 닿지 않는다 |

대상 목록은 `.claude/skills/sdd-build/changed-ranges.sh main`의 출력이다.

## 변이 테스트

변이 점수: 44.53% (전체 247, 잡음 110, 살아남음 137)
살아남은 변이 분류: 가 0건, 나 12건, 다 34건, E2E로 확인 91건, 범위 밖 0건

- 기준 90에 못 미치는 것은 `web/app.ts` 변이 129개가 단위 테스트 대상이 아니어서 모두 살아남았기 때문이다(lib 96.15%, views 87.50%). 기준 미달 처리는 릴리스 관문이 다룬다.
- app.ts 변이는 하나씩 작업 폴더 안의 임시 사본에 넣어 빌드하고 E2E로 확인했다(사본은 지웠다).
  - E2E로 확인 91건
    - 87건은 `e2e/mkt-006.test.ts` · `e2e/mkt-006-verify.test.ts`가 잡는다. 줄별 대표: 521(유형 변경 분기) "B13 AC1 AC37 AC19 EX14", "AC7 AC8 AC46 EX3 EX23". 554~559(주소 · 이름 입력) "AC47 AC18 ...", "AC18", "AC16 AC34 AC47 ...". 557 IME 판정 "AC34: IME 조합 중에는 ...", 그리고 검증 추가 "AC34: compositionstart 뒤 ..."(id 28), "AC34: 조합 중임을 알리는 input ..."(id 29). 580(compositionend) "AC34: IME 조합 중에는 ...". 1182~1266(열기, 읽기, 제출, 유형 변경, 버튼 줄) "B13 AC1 ...", "AC1 AC28 AC37 EX2", "AC11 AC13 AC15 EX5 EX7", "AC19 ... EX13", "AC4", "AC31 EX18". 1261 `target.disabled = true` 제거(id 126, 127)는 검증 추가 "AC24: 첫 누름에서 [Submit for approval] 버튼 자체가 비활성이 되고 모달이 닫힌다"가 잡는다.
    - 4건은 다른 스펙 E2E가 잡는다. 521 `true` · `||` 변이(id 2, 3)는 다른 모달 선택 상자(`al-inst`)의 change를 삼킨다. `e2e/mkt-005-verify.test.ts` "B13 R1 R5 R11: [Retry sync], Add liquidator 제출(기관 바꾸기 포함) ..."가 잡는다. 554 `true`(id 7)와 580 `true`(id 31)는 필터 입력 칸의 input · compositionend를 삼킨다. `e2e/brw-001.test.ts` "AC12 AC18 EX11 EX30 ...", "AC41: IME 조합 중에는 거르지 않고 ..."가 잡는다.

### "나" 목록 (12건)

| 파일 위치 | 변이 | 분류 이유 |
|---|---|---|
| web/lib/registerGate.ts:118 (3건) | `if (!canRegisterGate(...))` → `false`, 반환 `{kind:'denied'}` → `{}`, 문자열 → `""` | ops · appr · co 밖의 역할(lp)에서 허용 · 거절이 달라진다. 스펙은 세 역할 허용만 정하고 그 밖 역할의 결과는 정하지 않았다(스펙 질문 2) |
| web/app.ts:1198 (id 57) | `focusId` 조건 → `false` | 누르는 순간 재판정이 실패해 버튼 줄을 다시 그릴 때 포커스가 `rg-addr` 대신 문서 본문으로 간다. 스펙이 정하지 않았다(스펙 질문 1) |
| web/app.ts:1200 (id 61) | `if (!focusId) return` → `if (true)` | 위와 같다 |
| web/app.ts:1202 (id 64, 66, 67) | 포커스 대상 선택 `cond ? again : rg-addr`의 조건 변이 | 재판정 실패 뒤 비활성 버튼에 포커스를 주려다 포커스를 잃는다. 위와 같다 |
| web/views/registerGate.ts:57 | `'<div class="filters rg-fields">'` → `""` | 입력 칸 묶음의 배치(그리드)가 달라진다. 배치는 스펙이 정하지 않았다(B10 · B11 넘침 검사에는 걸리지 않음) |
| web/views/registerGate.ts:60 | `'</div>'`(rg-fields 닫기) → `""` | 주소 줄이 위 그리드 안으로 들어가 배치가 달라진다. 위와 같다 |
| web/views/registerGate.ts:61 | `'<div class="rg-addr">'` → `""` | 주소 칸과 [Read from chain]의 가로 배치가 달라진다. 위와 같다 |
| web/views/registerGate.ts:64 | `'</div>'`(rg-addr 닫기) → `""` | 명단 기준 안내, Vault 안내, 버튼 줄이 주소 줄 flex 안으로 들어가 배치가 달라진다. 위와 같다 |

### "다" 목록 (34건)

| 파일 위치 | 변이 | 어떤 입력에서도 결과가 같은 이유 |
|---|---|---|
| web/views/registerGate.ts:58 | `'noop'` → `""` (`rg-kind`의 `data-on`) | `onChange`가 `rg-kind`를 521줄에서 먼저 처리하고 돌아가므로 `data-on` 값은 읽히지 않는다 |
| web/app.ts:554 (id 9, 10, 11, 13) | 모달 · 입력 요소 · id 조건 일부를 `true`나 `||`로 | 달라지는 것은 다른 모달 입력 칸이나 input이 아닌 요소의 input 이벤트가 이 분기에 들어오는 경우다. 들어와도 `renderRgFoot`이 RG 모달이 아니면 아무것도 하지 않고 돌아간다. 원래 경로도 `data-filters` 밖이라 아무것도 하지 않는다. 모달 안에는 `data-filters`가 없다(views 검색으로 확인). `rg-addr` · `rg-name` id는 RG 모달에만 있다 |
| web/app.ts:580 (id 33, 34, 35, 36) | compositionend 분기의 요소 · id 조건 일부를 `true`나 `||`로 | 달라지는 것은 다른 모달 입력 칸의 compositionend가 이 분기에 들어오는 경우다. `renderRgFoot`은 아무것도 하지 않고, 원래 경로도 `data-filters` 밖이라 아무것도 하지 않는다 |
| web/app.ts:1183 (id 42, 45) | `rgOpen`의 낡은 상태 비우기 조건 | `rg`를 쓰는 곳(`renderRgFoot`, 유형 변경, 읽기, 제출)은 모두 RG 모달 DOM(`rg-foot`, `rg-name`, `rg-addr`, `rg-kind`)이 있어야 동작한다. 모달을 다시 열면 `rg`를 새로 만든다. 그래서 낡은 `rg`가 남아도 결과가 같다 |
| web/app.ts:1189 (id 49) | `rgValue`의 대체값 `''` → `"Stryker was here!"` | 호출하는 두 곳(`renderRgFoot`, 제출)은 RG 모달이 열려 입력 칸이 있을 때만 이 줄에 오므로 대체값은 쓰이지 않는다 |
| web/app.ts:1196 (id 52, 53) | `if (!s \|\| !foot) return` → `false`나 `&&` | `renderRgFoot`은 RG 모달의 이름 · 주소 · 유형 · 읽기 · 제출 처리에서만 불리고, 그때는 `s`와 `rg-foot`이 늘 있다 |
| web/app.ts:1202 (id 63) | `?.focus()` → `.focus()` | 대상은 다시 그린 버튼이나 `rg-addr`이고 둘 다 늘 있다 |
| web/app.ts:1202 (id 65) | 포커스 대상 조건 → `false`(늘 `rg-addr`) | 버튼 줄 안에 포커스가 있는 채로 다시 그려지는 경우는 재판정 실패뿐이다. 그때 [Submit]은 비활성이 되므로 원래도 `rg-addr`로 간다. 활성 버튼으로 돌아가는 경로는 `submitGate`의 `invalid`와 `submitBlock`이 같은 함수라 생기지 않는다. `denied`는 lp만 생기고 lp는 이 화면에 오지 못한다 |
| web/app.ts:1207 (id 71) | `if (!s) return` → `false` | 주소 칸 input은 RG 모달이 열려 `rg`가 있을 때만 생긴다 |
| web/app.ts:1216 (id 74, 75, 76, 77) | 유형 변경의 방어 조건 | `rg`는 모달이 열려 있으면 늘 있고, 선택 상자 값은 세 유형뿐이며, `rg-name`은 늘 input이다 |
| web/app.ts:1218 (id 81) | `if (next !== name.value)` → `true` | 같은 값을 다시 넣는 것은 화면에 차이가 없다. 이때 포커스는 선택 상자에 있다 |
| web/app.ts:1226 (id 87) | `if (!canRegisterGate(...)) return` → `false` | lp 역할은 LP Console 틀만 써서(FND-001) Markets › Gates의 [+ Register gate]가 화면에 없다. 사용자 조작으로 이 분기에 닿지 않는다 |
| web/app.ts:1230 (id 92) | `submitBlock(null, name, '')`의 `''` → 다른 문자열 | 읽기 결과가 `null`이면 주소와 관계없이 "Read from chain first"다 |
| web/app.ts:1231 (id 93, 94) | `?.` 제거 | `openModal` 직후라 모달과 [✕]가 늘 있다 |
| web/app.ts:1236 (id 99) | `t?.closest` → `t.closest` | 클릭 이벤트의 target은 늘 Element다. 요소가 아닌 target으로 click을 보내는 사용자 조작은 없다 |
| web/app.ts:1243 (id 107, 108) | 읽기 동작의 방어 조건 | [Read from chain]은 RG 모달 안에만 있고, 그때 `rg`와 `rg-addr`이 늘 있다 |
| web/app.ts:1253 (id 113, 114, 115, 116) | 제출 동작의 방어 조건 | [Submit]은 RG 모달 안에만 있고, 그때 `rg`와 `rg-kind`(세 유형 중 하나)가 늘 있다 |
| web/app.ts:1261 (id 125) | `if (target instanceof HTMLButtonElement)` → `true` | `data-action="rg-submit"`이 붙은 요소는 button 하나뿐이다 |

## E2E 테스트

`e2e/mkt-006-verify.test.ts`에 추가한 흐름:
- B13 AC1 AC37 AC19 EX14: 키보드만으로(Tab으로 [+ Register gate], Enter, 방향키로 Vault, 주소 입력, [Read from chain], [Submit]) 등록하고 요청 확인. 포커스 복귀
- B13 AC3: 키보드(Space)로 [Cancel]을 누르면 닫히고 데이터 불변
- AC6: 선택지 순서와 초기값(DOM)
- AC34: input 이벤트 없이 이름이 빈 채로 누르면 요청을 만들지 않음. IME 조합 중 비운 채 누를 때도 같음
- AC34: compositionstart 뒤(isComposing false인 input 포함)에는 판정하지 않고 compositionend 뒤 판정. isComposing true인 input에서도 판정하지 않음
- AC24: 실제 더블클릭에도 요청 한 건. 첫 누름에서 버튼 자체가 disabled가 되고 모달이 닫힘
- AC10 AC8 R4: `gates`를 바꿔(Enter 100행, st 섞음, Liquidator 0행) 기본 이름 "DAP Enter Gate 101", "DAP Liquidator Gate 01" 확인
- AC46 AC7 AC47: 빈 주소와 후보에 없는 주소가 유형을 여러 번 바꿔도 유지되고, 읽기 결과가 매번 지워짐
- AC47 AC18: 사유 순서(이름 빈 칸 + 주소 고침이면 "Read from chain first", 다시 읽으면 "Enter a gate name")와 사유가 버튼 바로 왼쪽에 있는지
- AC40: "Enter a gate name" 상태에서도 disabled 속성이 있고 Tab 포커스가 가지 않음
- B10 B11: 1280px · 400px에서 긴 이름 · 주소, Vault 안내, 사유 글자가 있어도 모달 안이 넘치지 않고 문서 가로 스크롤이 없음
- B14: 라이트 · 다크 모두 제목, 안내, 라벨, 도움말, 입력값, 버튼, 사유 글자의 대비가 4.5:1 이상
- B12: 위 흐름마다 콘솔 오류 없음

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 파일 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/lib/registerGate.ts:118, web/app.ts:1226 | 권한 거절 분기(`canRegisterGate`, `denied`)는 lp만 닿는데, lp는 이 화면에 오지 못해 실행되지 않는다. 값이 없을 때를 막는 방어 분기와 같은 성격이다 |
| 2 | 하 | web/app.ts:1183, 1196, 1207, 1216, 1243, 1253 | `rg`와 DOM 요소 존재를 겹쳐 확인하는 방어 분기들이 실행되지 않는다(변이 "다" 목록). 모달을 닫을 때 `rg`를 비우지 않고 다음 호출의 `rgOpen`에 맡긴다 |

## 테스트 이의 답변

없음 (dev-notes.md "테스트 이의: 없음")

## 추가하거나 고친 테스트 파일

- test/mkt-006-verify.test.ts (새 파일): 부록 A 이름 비교 경계(대소문자 · 가운데 공백 · 탭 줄바꿈), AC20 번호 형식, Liquidator 제출, 불변식 테스트(기본 이름, 유형 변경 이름 규칙, 반복 유형 변경, 읽기, 활성 · 사유 판정, 요청 내용, 제출 전후 개수). 씨앗 6001~6007 고정, 실패하면 입력을 메시지에 적는다
- e2e/mkt-006-verify.test.ts (새 파일): 위 E2E 목록
- 개발 담당의 테스트 파일은 고치지 않았다

## 스펙 질문

1. 누르는 순간 재판정(AC34)이 실패했을 때의 화면(spec-review-2 부록 B B5 `미정`, 4-1). 구현은 토스트 없이 버튼 줄(비활성과 사유 글자)을 다시 그리고 포커스를 `rg-addr`로 옮긴다. 포커스를 어디에 둘지 스펙이 정하지 않아 변이 id 57, 61, 64, 66, 67(web/app.ts:1198~1202)이 "나"로 남았다. 재현 입력: 읽기 뒤 input 이벤트 없이 이름 칸을 "   "로 바꾸고 [Submit]을 누른다.
2. ops · appr · co 밖의 역할(lp)이 등록 모달을 열거나 제출할 때의 결과(dev-notes "구현에서 정한 사항"). 구현은 열지 않고 `denied`로 거절하며 사유 글자는 없다. 변이 web/lib/registerGate.ts:118 3건이 "나"다. 현재 lp는 이 화면에 오지 못한다.
3. 주소 칸의 IME 조합 중 input도 읽기 결과를 바로 지운다(dev-notes "구현에서 정한 사항"). AC18 "값이 바뀌는 즉시"와 맞지만 이름 칸(AC34, 조합 뒤 판정)과 시점이 다르다. 이대로 둘지 확인이 필요하다.
4. 이름 · 주소 칸에 길이 상한이 없다(dev-notes "구현에서 정한 사항", 5.1 "어떤 문자열이든 받는다"와 맞음). 확인만 필요하다.
5. 모달 안 입력 칸의 배치(유형 · 이름 그리드, 주소 칸과 [Read from chain]의 가로 배치)를 스펙이 정하지 않았다. 변이 web/views/registerGate.ts:57, 60, 61, 64가 "나"로 남았다.
6. R11 문장과 AC47의 차이(spec-review.md 5-1): 빈 주소로 읽은 상태를 R11은 "읽기 전"으로 적지 않았지만, AC47 · EX26은 "Read from chain first"다. 구현과 테스트는 AC47을 따랐다. R11 문장을 맞출지 확인이 필요하다.
