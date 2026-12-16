판정: PASS
회차: 1
차수: 0

# BRW-001 검증 리포트

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 494개 통과, 실패 0 (개발 482 + 검증 추가 12) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 334개 통과, 실패 0 (테스트 이의 3건을 고친 뒤. 검증 추가 9개 포함) |
| `npx stryker run --mutate "web/app.ts:31-33,web/app.ts:693-718,web/lib/borrow.ts,web/views/borrow.ts"` | 아래 변이 테스트 |

## 변이 테스트

대상(`changed-ranges.sh main` 출력 그대로): `web/app.ts:31-33,web/app.ts:693-718,web/lib/borrow.ts,web/views/borrow.ts`

변이 점수: 90.91% (전체 528, 잡음 480, 살아남음 48)
살아남은 변이 분류: 가 0건, 나 0건, 다 23건, E2E로 확인 25건, 범위 밖 0건

- 실행은 검증 테스트를 더하기 전 상태(개발 단위 테스트만)로 한 번 했다. 살아남은 48건이 모두 "다" 또는 "E2E로 확인"이라 단위 테스트를 더해도 잡을 수 없는 변이뿐이므로 다시 돌리지 않았다. 파일별: lib/borrow.ts 351 중 17 살아남음, views/borrow.ts 150 중 4, app.ts 27 중 27(단위 테스트가 app.ts를 실행하지 않음).
- 변이 점수 기준 90 이상이다.

### "다" 목록 (23건)

| 위치 | 변이 | 이유 |
|---|---|---|
| web/lib/borrow.ts:74:10 | `d < 0n` → `false` | `divRatio`의 나누는 값은 늘 양수다. 호출 세 곳의 분모는 평가액(>0, `ltvOf`가 0을 먼저 거름), `qty × lltv`(`ltvOf`가 null이 아니면 `qty` > 0, `lltv` > 0 계약), 현재 가격 `pr`(평가액 > 0이면 > 0)뿐이라 `d`가 음수인 입력이 계약 안에 없다 |
| web/lib/borrow.ts:74:10 | `d < 0n` → `d <= 0n` | 위와 같이 `d`는 늘 양수라 0과 음수 쪽 분기 결과가 같다 |
| web/lib/borrow.ts:74:19 | 음수 분기 `{ n: -n, d: -d }` → `{}` | 위 이유로 실행되지 않는 분기 |
| web/lib/borrow.ts:74:24 | `-n` → `+n` | 같은 분기, 실행되지 않음 |
| web/lib/borrow.ts:74:31 | `-d` → `+d` | 같은 분기, 실행되지 않음 |
| web/lib/borrow.ts:82:29 | `mulRatio`의 `a.d * b.d` → `a.d / b.d` | `mulRatio`는 `liqGapPct`에서 `b = {100n, 1n}`로만 불린다. `b.d`가 1이라 곱과 몫이 같다 |
| web/lib/borrow.ts:94:15 | `roundRatio`의 `r.n < 0n` → `<= 0n` | `r.n`이 0이면 `neg`만 참이 되고 `m`은 0이다. `roundFixed`가 `abs !== 0n`일 때만 부호를 붙이므로 결과 "0.0"이 같다 |
| web/lib/borrow.ts:105:15 | `group`의 `startsWith('-')` → `endsWith('-')` | 입력은 반올림한 십진 문자열이라 '-'로 끝나지 않는다. 음수 "-1234.5"를 부호째 정규식에 넣어도 '-'와 첫 숫자 사이는 단어 경계라 쉼표가 들어가지 않아 "-1,234.5"로 같다 |
| web/lib/borrow.ts:108:15 | `dot < 0` → `dot <= 0` | `roundFixed` 결과는 정수부를 0으로 채워 '.'로 시작하지 않으므로 `dot`이 0인 입력이 없다 |
| web/lib/borrow.ts:109:16 | `dot < 0` → `dot <= 0` | 위와 같다 |
| web/lib/borrow.ts:127:7 | 마켓 없음 `throw` 조건 → `false` | 5.1 입력 계약(모든 `mkt`가 `markets`에 있다) 안에서 실행되지 않는 방어 분기 |
| web/lib/borrow.ts:127:27 | 오류 문구 → `` | 같은 분기, 실행되지 않음 |
| web/lib/borrow.ts:133:7 | 가격 없음 `throw` 조건 → `false` | 5.1 계약(`col`이 `price`에 있다) 안에서 실행되지 않음 |
| web/lib/borrow.ts:133:41 | 오류 문구 → `` | 같은 분기 |
| web/lib/borrow.ts:157:7 | 담보 없음 `throw` 조건 → `false` | 5.1 계약(`col`이 `collat`에 있다) 안에서 실행되지 않음 |
| web/lib/borrow.ts:157:27 | 오류 문구 → `` | 같은 분기 |
| web/lib/borrow.ts:200:51 | 정렬 비교의 `a.d && b.d` → `a.d \|\| b.d` | 비교는 같은 묶음일 때만 이 식에 온다. 묶음 1은 둘 다 거리가 있고(`sortGroup`이 `liqPriceOf !== null`로 정함), 묶음 0 · 2는 둘 다 null이라 `&&`와 `\|\|`의 참거짓이 늘 같다 |
| web/views/borrow.ts:116:7 | `rowHtml` 마켓 없음 `throw` 조건 → `false` | 5.1 계약 안에서 실행되지 않음 |
| web/views/borrow.ts:116:27 | 오류 문구 → `` | 같은 분기 |
| web/views/borrow.ts:125:54 | `GRADE_TONE[gr] ?? 'neu'`의 `'neu'` → `""` | `GT`에 네 Grade가 모두 있어 `??` 오른쪽이 실행되지 않는다 |
| web/views/borrow.ts:126:15 | `lp && gap` → `lp \|\| gap` | `liqGapPct`는 `liqPriceOf`가 null이면 null, 아니면 값이 있어 둘은 늘 함께 있거나 함께 없다 |
| web/app.ts:694:16 | `BRW_UI = 'brw'` → `''` | 화면 조작 상태의 키 이름일 뿐이고 쓰기(`setBrwFilter`)와 읽기(`render`, `results`)가 같은 상수를 쓴다. `ui`는 화면을 옮길 때 통째로 `{}`가 되므로(app.ts 151, 378, 397, 431) 키 이름과 무관하다. 다른 코드가 `ui['']`를 쓰지 않는다 |
| web/app.ts:707:7 | `sel instanceof HTMLSelectElement` → `true` | 카드는 All 뷰에만 있고 All 뷰에는 늘 `#bg` 선택 상자가 있어 조건이 늘 참이다 |

### "E2E로 확인" 목록 (25건, 모두 web/app.ts. 단위 테스트가 app.ts를 실행하지 않아 살아남음)

| 위치 | 변이 | 잡는 E2E 테스트 |
|---|---|---|
| 695:56 | `setBrwFilter` 본문 → `{}` | e2e/brw-001.test.ts "AC12 AC18 EX11 EX30", "AC13 EX12" |
| 696:16 | 저장 값 → `{}` | 같음 |
| 698:31, 698:55 | `brw-q` 동작 비움 | e2e/brw-001.test.ts "AC12 AC18 EX11 EX30" |
| 699:33, 699:57 | `brw-inv` 동작 비움 | e2e/brw-001.test.ts "AC13 EX12", e2e/brw-001-verify.test.ts "verify 6장: 입력 칸에 <, \", &" |
| 700:32, 700:56 | `brw-mk` 동작 비움 | e2e/brw-001.test.ts "AC14 AC18 EX13 EX14", e2e/brw-001-verify.test.ts "verify B12" |
| 701:32, 701:56 | `brw-gr` 동작 비움 | e2e/brw-001.test.ts "AC15 AC16 AC17", e2e/brw-001-verify.test.ts "verify AC18" |
| 702:32, 702:56 | `brw-st` 동작 비움 | 같음 |
| 704:45, 705:16 | 카드 동작 본문 비움, Grade 값 `{}` | e2e/brw-001.test.ts "AC10 AC9 EX15 EX16", e2e/brw-001-verify.test.ts "verify AC10 6장" |
| 707:7 | 선택 상자 조건 → `false` | 같음(`#bg` 값 "Caution" 확인) |
| 710:34, 710:51 | 행 이동 동작 비움, `'position'` → `''` | e2e/brw-001.test.ts "AC32", e2e/brw-001-verify.test.ts "verify B12" |
| 712:33 | Export CSV 동작 비움 | e2e/brw-001.test.ts "AC33", e2e/brw-001-verify.test.ts "verify AC33 AC44 6장" |
| 713:14, 713:24 | 화면 이름 `''`, 설정 `{}` | e2e/brw-001.test.ts "AC1 EX1 EX2" |
| 715:11, 715:29 | `render` 비움, 입력 `{}` | 같음 |
| 715:50 | `c.tab ?? 'All'` → `c.tab && 'All'` | e2e/brw-001.test.ts "AC2 AC44"(Maturity 탭에 All 뷰가 그려짐) |
| 716:12, 716:37 | `results` 비움, 입력 `{}` | e2e/brw-001.test.ts "AC12 AC18 EX11 EX30" |

## E2E 테스트

추가한 흐름(e2e/brw-001-verify.test.ts)
- B14: 라이트 · 다크 테마에서 기본 화면, 위험 · 경고 행과 카드에 마우스를 올린 상태, No results, Maturity 탭의 글자 명도 대비 4.5:1 이상
- B12: 카드 누름, 필터 5개 입력 · 선택, 탭 전환, Export CSV, 행 클릭 이동을 차례로 해도 콘솔 오류 없음
- AC42: 마켓 이름(`col`)이 긴 행의 Market 칸 말줄임 · `title` 전체 값 · 문서 가로 스크롤 없음
- AC10 · 6장: 같은 카드를 세 번 눌러도 한 번 누른 상태와 같고 다른 필터 값은 그대로
- 6장 특수 문자: `<img …>"&` 입력이 태그로 해석되지 않고 글자 그대로 비교됨, 같은 글자를 가진 이름은 맞음
- AC33 · AC44 · 6장: 세 탭에서 Export CSV를 연달아 눌러도 토스트만 보이고 내려받기가 없으며 화면이 바뀌지 않음
- AC18: Grade · Status 선택 상자를 바꾸면 결과만 다시 그리고 선택 상자 요소 · 포커스 유지
- AC2(spec-review-2 부록 A9): 같은 탭을 다시 눌러도 주소가 같고 이력이 늘지 않음

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/views/borrow.ts:115-116 | `rowHtml`이 마켓 찾기와 "마켓 없음" 예외를 다시 구현한다. 같은 일을 하는 `marketOf`가 web/lib/borrow.ts:125에 있다(내보내지 않음). 계약 안에서는 실행되지 않는 분기다 |
| 2 | 하 | web/lib/borrow.ts:72-75 | `divRatio`의 음수 분모 정규화 분기는 호출하는 곳의 분모가 늘 양수라 실행되지 않는다(변이 74:10 등 5건이 살아남음) |
| 3 | 하 | web/lib/borrow.ts:127, 133, 157 | 마켓 · 가격 · 담보가 없을 때의 방어 `throw`는 5.1 입력 계약 안에서 실행되지 않는다(값이 없을 때를 막는 방어 분기) |

## 테스트 이의 답변

dev-notes.md "테스트 이의" 3건은 이의가 맞다. BRW-001 R1 · AC1은 Borrow 화면 제목을 "Borrow — Positions"로 정했고, AC44는 Maturity · Liquidation 탭에서도 제목이 All 뷰와 같다고 정했다. 세 테스트는 FND-001 빈 자리(제목 = 메뉴 이름)를 가정한 것이라 h1 기대값만 고쳤고 다른 단언은 그대로 두었다.
- e2e/fnd-001-verify-7.test.ts "AC136 R22 …": `/borrow` 경우의 기대 제목 'Borrow' → 'Borrow — Positions'
- e2e/fnd-001-verify.test.ts "B13 AC53 R24 …": `#/borrow` 뒤 h1 'Borrow' → 'Borrow — Positions'(AC1)
- e2e/fnd-001-verify.test.ts "AC19 R7 …": `#/borrow?tab=Maturity` 뒤 h1 'Borrow' → 'Borrow — Positions'(AC44)

고친 뒤 세 테스트 모두 통과한다(`npm run e2e` 334개 통과).

개발 담당이 다른 스펙의 개발 담당 E2E에서 바꾼 단언도 확인했다. 모두 맞다.
- e2e/dash-001.test.ts "AC17 E9": `#dash-open-borrow`로 연 화면 제목 → "Borrow — Positions". AC1에 맞다. 주소 확인(`#/borrow`)은 그대로다.
- e2e/fnd-001-change.test.ts "AC110 EX48 EX49": `/borrow?tab=Maturity&x=1` → "Borrow — Positions". AC44(Maturity 탭에서도 같은 제목)에 맞다. 고친 주소 확인은 그대로다.
- e2e/fnd-001.test.ts "AC16 AC17 AC20 AC21 AC81 EX9~EX12": `/borrow`만 "Borrow — Positions"로 바꿨고 `/position/POS-0091`은 Position Detail(BRW-004) 미구현이라 "Borrow" 그대로다. 맞다.
- e2e/fnd-001.test.ts "AC22: 아직 구현되지 않은 화면은 메뉴 이름을 h1로 연다": Borrow를 대상에서 뺐다. 이 AC의 조건이 "아직 구현되지 않은 화면"이고 BRW-001이 Borrow를 구현했으므로 맞다(EARN-001 때 Earn을 뺀 것과 같다). 나머지 메뉴 확인은 그대로다.

## 추가하거나 고친 테스트 파일

- test/brw-001-verify.test.ts (새 파일, 12개)
  - 불변식(씨앗 고정 300개 임의 입력, 실패 시 입력 출력): 행마다 Collateral · Debt · LTV · Liq. price · Grade 칸이 BigInt로 따로 구한 정확한 값과 표시 반올림 결과와 같다(AC4~AC6, AC22~AC24, AC37. 경계값과 정확히 같은 `debt`, 평가액 소수 12자리, `qty`/`price` 0, 만기 당일 · 경과 포함) / 표 순서가 묶음 ①②③ · 정확한 거리 · 안정 순서와 같다(AC29) / 같은 입력 같은 결과, 정렬 결과를 다시 넣어도 같다 / 필터 결과는 부분집합이고 조건 하나씩의 교집합이며 각 조건의 뜻과 같고 제목 건수 = 행 수(AC12~AC17, AC30) / 카드 건수 · 금액이 정확한 합과 같고 필터와 무관(AC8, AC9, AC37) / Grade 4개 필터의 합집합 = Grade가 있는 포지션(AC15)
  - 고정 입력: EX20, EX24, EX25, EX29, EX31, 6장 특수 문자
- e2e/brw-001-verify.test.ts (새 파일, 9개): 위 "E2E 테스트" 목록
- e2e/fnd-001-verify-7.test.ts, e2e/fnd-001-verify.test.ts: 테스트 이의 3건의 h1 기대값만 고침

## 스펙 질문

dev-notes.md "구현에서 정한 사항"에서 옮긴 것(스펙이 정하지 않음. 결함 아님)
1. 요약 카드를 누른 뒤 포커스가 카드에 남는다(AC10, AC40은 포커스 위치를 정하지 않음). 이대로 둘지.
2. Market 선택 상자 값이 선택지에 없으면(데이터가 바뀐 경우) Market · Grade · Status 각각 "All"로 본다. 이대로 둘지.
3. `qty`에 소수가 있으면 Collateral 수량을 소수 0자리로 절반 올림해 보인다(AC22는 소수 0자리만 정함, 반올림 방식은 AC37을 따름). 수량 칸에도 AC37 반올림을 쓰는 것이 맞는지.
4. 1280px에서 표가 들어오도록 Collateral · Liq. price · Grade 칸은 줄바꿈을 허용하고 말줄임 칸 최대 폭을 Position 90px, Investor · Market 150px로 정했다. AC42가 말줄임을 정한 칸 밖의 줄바꿈 허용을 그대로 둘지.
5. LTV 칸 강조의 굵기를 700으로 정했다(AC31은 "굵게"만 정함).

그 밖에 점검한 엣지 케이스(권한 없는 호출, 동시 · 중복 요청, 외부 호출 실패)는 이 화면이 서버 호출 없이 예시 데이터만 읽어 해당하지 않는다(6장 "외부 호출 실패", `lp` 역할은 FND-001 몫). 불변식 테스트에서 스펙에 답이 없는 입력은 찾지 못했다.
