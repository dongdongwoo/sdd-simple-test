판정: FAIL
회차: 1
차수: 1

# MKT-001 검증 리포트 (보강 차수 1)

이전 차수(0) 리포트: 커밋 b29f2fa, 판정 PASS, 결함 0건. 그 뒤 제품 코드는 바뀌지 않았다(`git diff --stat b29f2fa HEAD`: 테스트와 specs/만 바뀜). 개발 담당은 스펙 변경(Q16–Q27)에 테스트만 더했다.

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 실패 (842개 중 841 통과, 1 실패). 실패한 1개는 이번에 더한 결함 재현 테스트 `test/mkt-001-verify-change.test.ts` "6장 Q19"(결함 1) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run build` | 통과 (`npm run e2e`가 먼저 실행) |
| `npm run e2e` | 통과 (462개) |
| `npx stryker run --mutate "web/lib/markets.ts:70-74,web/lib/markets.ts:178-178,web/views/markets.ts:68-68,web/views/markets.ts:85-85,web/views/markets.ts:96-97,web/views/markets.ts:106-106,web/app.ts:782-782"` | 1회 실행(결함 재현 테스트를 더하기 전). 51개 중 잡음 47, 살아남음 4 |

변이 대상: 제품 코드가 바뀌지 않았으므로 전체를 다시 돌리지 않고, 이전 차수에서 "나" · "다"로 살아남은 변이가 있는 줄만 돌렸다. "E2E로 확인" 21건(web/app.ts 783–795)은 단위 테스트로 잡히지 않는 줄이라 대상에서 뺐고 이전 분류를 그대로 옮긴다.

## 변이 테스트

변이 점수: 93.70% (전체 397, 잡음 372, 살아남음 25)
살아남은 변이 분류: 가 0건, 나 0건, 다 4건, E2E로 확인 21건, 범위 밖 0건

이전 차수 전체 결과(전체 397, 잡음 362, 살아남음 35)에서 이번에 새로 잡힌 10건을 반영했다. 기준 90%를 넘는다.
- 새로 잡힘(이전 "나" 3건): web/views/markets.ts:68:141, 96:25, 97:25 (스위치 `aria-label`) — AC50 테스트(test/mkt-001-change.test.ts "AC50 EX25", test/mkt-001-verify-change.test.ts "AC50 6장")
- 새로 잡힘(이전 "다" 7건): web/lib/markets.ts:70:34(`raw === null`), 74:9(`typeof v === 'string'`) — AC53(2)(3) 테스트. web/views/markets.ts:85의 5건(class 조합) — AC54 테스트(`<tr class="click" `, Pending 행 `<tr>`)

### 다 (어떤 입력에서도 결과와 화면이 같음)

| 위치 | 변이 | 이유 |
|---|---|---|
| web/lib/markets.ts:178:8 | `q === ''` → `false` | `q`가 빈 문자열이면 `addr.toLowerCase().includes('')`가 늘 true라 결과가 같다 |
| web/lib/markets.ts:178:14 | `''` → `"Stryker was here!"` | `q`는 `toLowerCase()` 결과라 대문자 S가 든 이 문자열과 같을 수 없다. 비교가 늘 false여도 위와 같은 이유로 결과가 같다 |
| web/views/markets.ts:106:13 | Market ID 필드 `kind: 'text'` → `''` | `filters()`(web/views/components.ts)는 `kind === 'select'`만 따로 그리고 나머지는 모두 텍스트 입력으로 그린다 |
| web/app.ts:782:16 | `MKT_UI = 'mkt'` → `''` | 필터 값을 넣고 읽는 곳이 모두 이 상수를 쓰므로 `ui`의 키 이름만 바뀌고 동작이 같다. 메뉴 · 화면 이동은 `ui` 전체를 비운다 |

### E2E로 확인 (21건, 이전 차수 그대로)

web/app.ts 783–795의 화면 등록과 동작 연결. 변이 테스트 명령이 단위 테스트만 돌려 실행되지 않는 줄이다.

| 위치 | 변이 | 잡는 E2E 테스트 |
|---|---|---|
| 783:56, 784:16 | `setMktFilter` 본문 제거, 패치 결과 `{}` | e2e/mkt-001.test.ts "AC12", "AC45", e2e/mkt-001-verify.test.ts "EX9 … EX19" |
| 786:31, 786:55 | Market ID 동작 제거, `{ q }` → `{}` | e2e/mkt-001.test.ts "AC12", e2e/mkt-001-verify.test.ts "EX16 EX17 EX18 EX26" |
| 787:33, 787:57 | Collateral 동작 | e2e/mkt-001.test.ts "AC45", "AC3 AC4 AC21", e2e/mkt-001-verify.test.ts "EX9 …" |
| 788:32, 788:56 | Status 동작 | 같음 |
| 789:32, 789:56 | Exposed 동작 | e2e/mkt-001.test.ts "AC45", e2e/mkt-001-verify.test.ts "EX9 …" |
| 790:32, 790:56 | New Borrow Blocked 동작 | e2e/mkt-001.test.ts "AC45" |
| 791:34, 791:51 | 행 이동 동작 제거, `'market'` → `''` | e2e/mkt-001.test.ts "AC37 AC36", "AC42"(3), e2e/mkt-001-change.test.ts "AC56(5)" |
| 792:14, 792:25 | 화면 이름 `'markets'` → `''`, 화면 정의 `{}` | e2e/mkt-001.test.ts "AC1 AC20 EX1" |
| 794:11, 794:30 | `render` 제거, 인자 `{}` | e2e/mkt-001.test.ts "AC1 AC20 EX1" |
| 794:51 | `c.tab ?? …` → `c.tab && …` | e2e/mkt-001.test.ts "AC3 AC4 AC21 AC44(1)" |
| 795:12, 795:38 | `results` 제거, 인자 `{}` | e2e/mkt-001.test.ts "AC12" |

## E2E 테스트

이번 차수에 새로 더한 E2E는 없다. 스펙 변경으로 새로 생긴 화면 흐름은 개발 담당의 e2e/mkt-001-change.test.ts가 실제 브라우저로 본다(직접 실행해 통과 확인).
- AC50 · 5.2: 버튼 `#mkt-register`, `#mq` placeholder, 스위치 id와 접근 이름(getByRole switch name)
- AC51 · AC54 · EX20: Pending이 아닌 행의 포인터와 `--head` hover 배경, Pending 행은 class 없음 · 포인터 없음 · hover 배경 없음(라이트 · 다크)
- AC52: "— Pending", "Off Pending", `.pend` 색 · 11px · 굵게 · 왼쪽 여백 6px
- AC53(1): 고른 담보가 데이터에서 사라지면 선택 상자 All, 5행
- AC55: 1280px에서 `.table-wrap` 가로 스크롤 없음, 칸 12px · 여백 8px 6px, 머리 줄바꿈, 줄바꿈 칸 최소 폭 90px, 배지 nowrap, 링크 색 · 밑줄
- AC56(1)~(6): 링크 Alt · 수정 키 둘 이상 · Ctrl/Shift + Enter, 행 영역 수정 키 클릭, 행 가운데 버튼

이전 차수의 e2e/mkt-001-verify.test.ts(10개)는 새 스펙과 어긋나지 않아 그대로 쓴다.

## 결함 목록

| 번호 | 관련 스펙 항목 | 심각도 | 재현 방법 | 기대값 | 실제값 |
|---|---|---|---|---|---|
| 1 | 6장 "페이지 메모리의 선택 상자 필터 값이 선택지에 없음" 행([답변 Q19]) "내보낸 거르기 함수 `filterMarkets`는 값을 바꾸지 않고 그대로 비교해 선택지 밖 값이면 0행이 된다" | 중 | `node --import tsx --test test/mkt-001-verify-change.test.ts` (테스트 "6장 Q19"). 또는 `filterMarkets(SAMPLE, { q:'', col:'All', st:'All', ex:'All', bl:'off' })` | `bl`이 선택지 밖 값 `'off'`, `'x'`, `'OFF'`, `''`이면 0행. `ex`도 같다(MKT-1209의 `exposed`를 false로 바꾼 데이터에서 `ex:'on'`이면 0행) | `bl:'off'`(또는 `'x'`)는 MKT-1031, MKT-T1231, MKT-1120, MKT-1209, MKT-0309A 5행. `ex:'on'`은 `[MKT-1209]` 1행. web/lib/markets.ts:181–182의 `(f.ex === 'On') === m.exposed`가 `'On'`이 아닌 모든 값을 Off로 다룬다. 화면은 `normalizeMktFilter`로 먼저 All로 바꾸므로 화면 동작(AC53(1))은 맞다 |

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/lib/markets.ts:105–124 (`pausedNow`, `delayCounted`, `mktOracleBadge`) | 이전 차수 그대로. 24/5 피드 장외 지연 제외 판정이 web/lib/borrow.ts(`is245`, `delayCounted`)와 web/lib/dashboard.ts(`oracleIssue`)에 이미 있고 세 번째 사본이다. 기존 함수를 쓰려면 기존 타입을 고쳐야 하므로 "하" |

이전 차수 품질 지적의 처리
- 이전 2(`mktFilterFromUi` 방어 분기가 실행되지 않음): AC53(2)(3)이 그 동작을 정했고 테스트가 실행한다(변이 70:34, 74:9가 잡힘). 해결
- 이전 3(`filterMarkets`와 화면 결과가 다름): 6장 Q19 행이 정했다. 정한 규칙과 다른 부분은 결함 1로 옮겼다

## 테스트 이의 답변

없음 (dev-notes.md에 테스트 이의가 없다)

## 추가하거나 고친 테스트 파일

- test/mkt-001-verify-change.test.ts (새 파일, 7개)
  - 불변식 AC53(1) 6장(씨앗 53, 600개): 선택지 안팎 값(대소문자만 다른 값, 저장 상태 `Closed` · `Unregistered`, 사라진 담보, 빈 문자열)을 섞은 필터에서 화면 행 = 선택지 밖 칸만 All로 바꾼 참조 판정 결과, 선택 상자 4개의 선택 값, 카드 제목 건수(AC19)
  - AC53(1) 고정 입력: `on`, `OFF`, `active`는 선택지 밖이라 All
  - 불변식 AC57 AC27 4장(씨앗 57, 4000개): 지수 표기 작은 수(1e-7~1e-12, 소수 12자리 이하), 2^53 초과 정수, 1e21 이상 지수 표기 수, 보통 수를 섞어 `utilizationText`가 `String(n)`을 따로 읽은 참조(정확한 몫 절반 올림)와 같음. 입력에 지수 표기와 2^53 초과가 각각 500개 넘게 들어 있는지도 확인
  - 불변식 AC57(씨앗 5757, 2000개): 두 값을 같은 10의 거듭제곱(10^-12~10^25)으로 옮겨도 이용률이 같음
  - AC57 EX28 고정 입력: 1e-7/2e-7 = 50, 1.5e-7/4e-7 = 38, 2^53+1 표기 그대로, 1e-12/8e-12 = 13(x.5 경계), 지수 · 일반 표기 섞음
  - AC50 6장: 마켓 id에 `<"&'`가 있어도 스위치 id와 접근 이름이 글자 그대로
  - 6장 Q19 결함 재현: `filterMarkets`의 Exposed · New Borrow Blocked 선택지 밖 값 → 0행 (지금 실패, 결함 1)
- test/mkt-001-verify.test.ts (이전 차수 파일): `randomFilter`의 주석 "선택지에 없는 값의 처리는 스펙이 정하지 않았다"를 새 스펙(AC53)에 맞게 고쳤다. 검사 내용은 바꾸지 않았다

## 스펙 질문

1. 6장 Q19 행의 "`filterMarkets`는 값을 바꾸지 않고 그대로 비교해 선택지 밖 값이면 0행"은 Status 칸에서 두 구절이 서로 맞지 않는 입력이 있다. Status 선택지 밖인 `'Closed'`를 그대로 비교하면 저장 상태가 Closed인 마켓(표시 상태도 Closed, 목록에 보임)이 남는다(예: `markets`에 `status:'Closed'`인 마켓이 있고 `filterMarkets(d, {…, st:'Closed'})`이면 그 마켓 1행). 이 경우 "그대로 비교"(1행)와 "0행" 중 어느 쪽인가? 결함 1 테스트는 두 구절이 같은 답을 내는 Exposed · New Borrow Blocked만 본다.

이전 차수 스펙 질문의 처리: 1~12는 모두 이번 보강의 답(Q16–Q26)이 spec.md에 적혀 옮기지 않는다.
