판정: PASS
회차: 1
차수: 0

# EARN-003 검증 리포트

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` (검증 테스트 추가 후) | 1248개 통과, 실패 0 |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` (검증 E2E 추가 전, 개발 상태) | 594개 통과, 실패 0 |
| `npm run e2e` (검증 E2E 추가 후) | 609개 통과, 실패 0 |
| `node --import tsx --test e2e/earn-003-verify.test.ts` | 15개 통과, 실패 0 |
| `npx stryker run --mutate <changed-ranges 전체>` (1차, 개발 테스트만) | 52.40% (전체 208, 잡음 109, 살아남음 99. app.ts 84건은 단위 테스트가 닿지 않음) |
| `npx stryker run --mutate web/lib/registerVault.ts,web/views/registerVault.ts` (2차, 검증 테스트 추가 후) | 89.66% (아래) |

dev-notes.md의 실행 결과(단위 1231, E2E 594 통과)는 직접 실행해 같음을 확인했다.

## 변이 테스트

변이 점수: 89.66% (전체 116, 잡음 104, 살아남음 12)
살아남은 변이 분류: 가 0건, 나 4건, 다 26건, E2E로 확인 66건, 범위 밖 0건

- 대상(1차): `web/app.ts:27-31,web/app.ts:540-543,web/app.ts:723-800,web/lib/registerVault.ts,web/lib/review.ts:51-52,web/lib/review.ts:570-571,web/views/earn.ts:27-28,web/views/earn.ts:139-139,web/views/registerVault.ts` (changed-ranges.sh 출력).
- 대상(2차, 마지막 실행): 실행 시간을 줄이려고 단위 테스트가 닿는 `web/lib/registerVault.ts`, `web/views/registerVault.ts`로 좁혔다. review.ts, earn.ts 변이(8건)는 1차에서 모두 잡혔고, app.ts는 단위 테스트가 닿지 않아 2차에서 빼고 E2E로 따로 확인했다(아래).
- 1차에서 "가"였던 3건은 검증 테스트로 잡았다: views 45:31(읽기 전 결과 영역에 글자), views 64:20(활성일 때 이유 글자 자리에 글자), lib 67:55 정규식 `$` 제거(끝이 아닌 괄호도 뗌). 2차에서 잡힘.
- app.ts 살아남은 84건은 변이를 작업 폴더 안 임시 사본(`web/.mut-app.ts`)에 넣어 빌드하고 `e2e/earn-003.test.ts`, `e2e/earn-003-verify.test.ts`, `e2e/earn-001.test.ts`를 돌려 확인했다(사본은 지웠다). 63건을 실제로 돌려 52건이 잡혔고 11건이 살아남았다. 시간 때문에 21건(788~791행 등, id 62~82)은 돌리지 못해 코드로 판정했다(아래 표에 "미실행"으로 표시).

### E2E로 확인 (66건, app.ts)

| 위치 | 변이 | 잡는 E2E 테스트 |
|---|---|---|
| 540행 onInput 분기(9건) | 조건 true/false/연산자, '#modal-root' → "", 블록 {} | earn-003 "AC27 AC40 EX19 EX25", earn-003-verify "AC4 AC11", "AC2 AC3 AC32 AC33", earn-001 검색 AC7 |
| 732~733행 rvOpen(5건: 블록{}, true, `||`, `!modal`→true, `modal`) | | earn-003-verify "AC2 AC3 AC32 AC33" |
| 738~744행 captureRvFields(7건) | | earn-003-verify "AC15 AC19 AC20 EX23 EX24", "EX9 EX10 …", "AC2 AC3 …" |
| 748~755행 renderRv(11건: 블록{}, 객체{}, usable 관련 9건) | | earn-003-verify "AC40: 포커스가 [Submit for approval]에 있는 채 …", "B13 AC33 AC40", "AC2 AC3 …" |
| 759~761행 onRvAddrInput(4건: 블록{}, true, `s`, `!==`) | | earn-003 "AC27 AC40 EX19 EX25" |
| 767~769행 열기(6건) | | earn-003-verify "AC4 AC11", earn-001 "AC27" |
| 771~777행 읽기(10건: 블록{}, 조건 true, `s`, `box instanceof`, 777 조건 4건, 774 `!(...)`) | | earn-003-verify "AC2 AC3 …", "AC4 AC11" |
| 777~782행 읽기 분기(4건, 미실행) | 성공 블록{}, read 객체{}, 실패 블록{}, 'none'→"" | earn-003 "AC5 AC6 AC8 …", "AC7 AC9 AC40 EX5" |
| 786~799행 제출(10건 중 799 false는 실행, 9건 미실행) | 블록{}, 788 true, `s`, `s.read !== null`, `!== 'none'`, 791 true/false/`!==`/""/블록{}, 799 false | earn-003 "AC16~AC22 AC26 AC33 EX8", "AC14 AC15 AC40 …", earn-003-verify "B13 AC33 AC40" |

### 나 (4건)

| 위치 | 변이 | 이유 |
|---|---|---|
| web/views/registerVault.ts 53:5 | `'<div class="filters rv-fields">'` → "" | 입력 칸 묶음의 배치(격자)가 달라진다. 스펙은 모달 배치를 정하지 않았다 |
| web/views/registerVault.ts 76:5 | `'<div class="rv-addr">'` → "" | 주소 줄 배치와 닫는 태그 짝이 달라진다. 배치는 스펙 미정 |
| web/views/registerVault.ts 79:5 | 주소 줄 `'</div>'` → "" | 결과 영역과 버튼 줄이 주소 줄(flex) 안으로 들어가 배치가 달라진다. 스펙 미정 |
| web/views/registerVault.ts 56:78 | Expose 선택 상자 `'noop'` → "" | 선택을 바꾸면 `runOn`이 등록되지 않은 동작 이름으로 예외를 내야 하는데 E2E(B12 콘솔 오류 검사 포함)에서 살아남았다. 화면 결과 차이를 확인하지 못해 "다"로 두지 않았다. 선택 상자 변경 때의 동작은 스펙이 정하지 않았다 |

### 다 (26건)

| 위치 | 변이 | 어떤 입력에서도 결과가 같은 이유 |
|---|---|---|
| lib/registerVault.ts 54:17 | `key === undefined ? undefined : chain[key]` 조건 false | key가 undefined면 `chain[undefined]`도 undefined라 같다 |
| lib/registerVault.ts 55:7 | `||` → `&&` | key가 정의되면 `Object.keys(chain)`에서 온 키라 entry가 항상 있다. key가 undefined면 entry도 undefined라 두 식이 같다 |
| lib/registerVault.ts 55:7 | `key === undefined` → false | key가 undefined일 때 entry도 undefined라 뒷항으로 같은 판정 |
| lib/registerVault.ts 55:28 | `entry === undefined` → false | entry는 key가 있을 때 항상 있다 |
| lib/registerVault.ts 67:55 | `\s*` → `\S*` | `allocPayload`는 `CHAIN` 항목의 `alloc`으로만 불리고(5.1 고정 모의 데이터), 그 모든 괄호 꼬리 앞에 공백이 있어 `\S*`는 빈 문자열에만 맞는다. 결과 같음 |
| lib/registerVault.ts 67:55 | `\s*` → `\s` | 같은 이유로 꼬리 앞 공백이 늘 하나 있다. 더 많은 공백은 `trim()`이 지운다 |
| views/registerVault.ts 57:5 | 입력 칸 묶음 `'</div>'` → "" | 결과 영역은 app.ts `renderRv`가 `innerHTML`로만 넣고 파서가 조각 끝에서 열린 div를 닫아 DOM이 같다. `rvBody`는 app에서 `read: null`로만 불려 입력 칸을 그리지 않는다 |
| views/registerVault.ts 68:105 | 활성 버튼의 `''` → "Stryker was here!" | 버튼 태그에 이름뿐인 속성만 더해지고 글자 · 활성 여부 · 동작이 같다 |
| app.ts 733:7 (#11) | rvOpen 조건 false | rv를 읽는 동작(rv-read, rv-submit 버튼, va 입력)은 Register vault 모달이 열린 동안에만 있고, 열 때 rv를 새로 만들어 지난 값이 읽히지 않는다 |
| app.ts 733:14 (#14) | `||` → `&&` | 같은 이유 |
| app.ts 750:63 (#25) | focusId 기본값 '' → "Stryker was here!" | 그런 id의 요소가 없어 `again`이 null로 같고 주소 칸으로 간다 |
| app.ts 754:86 (#36) | `modalEl()?.contains` → `modalEl().contains` | renderRv는 모달이 열린 동안에만 불려 modalEl()이 null이 아니다 |
| app.ts 755:3 (#37) | `?.focus` → `.focus` | 대상은 again이거나 모달 안에 늘 있는 va라 null이 아니다 |
| app.ts 761:7 (#40, #41), 761:13 (#43) | 결과가 없을 때도 다시 그림 | 결과가 없으면 다시 그려도 결과 영역 ''와 같은 버튼 줄이 나오고 va 요소는 바뀌지 않으며 포커스도 va 그대로다 |
| app.ts 768:96 (#49) | 기억 expose 'On' → "" | `rvResultHtml`이 선택지 밖 값을 On으로 그리고, 제출 때 `captureRvFields`가 선택 상자 값을 다시 읽는다 |
| app.ts 774:7 (#54, #55) | 읽기 가드 false / `&&` | rv-read 버튼은 모달이 열려 rv와 va가 있을 때만 있어 가드가 걸리는 경우가 없다 |
| app.ts 788행 7건(#68 false, #69 `&&` 조합, #70 false, #71 `!s &&`, #73 false, #75 false, #77 'none'→"", 미실행) | 제출 가드 | 읽기 결과가 null이나 'none'이면 [Submit for approval]이 `disabled`라 동작이 불리지 않고, 성공 결과에서는 원래 식과 변이 식이 모두 false다 |

## E2E 테스트

추가한 흐름(e2e/earn-003-verify.test.ts):
- AC2 AC3 AC32 AC33: 읽기 전 [Cancel], 실패 뒤 ✕, 읽기 전 Escape로 닫기, 데이터 불변, 포커스 복귀
- AC4 AC11: 입력을 바꾸고 닫은 뒤 다시 열면 처음 상태, 처음 읽기의 초기값과 라벨 · type · inputmode
- AC15 AC19 AC20 EX23 EX24: 화면 칸에서 " 10000 ", "12345.50" 통과, "+5", "5.", 전각, "0.0", 소수 7자리 거절
- EX9 EX10 AC16 AC17 AC20 AC21: 0x33aa Off 제출 뒤 0x22ff 제출, 순서 · seq · 감사 기록
- AC30 EX21: appr, co 역할로 제출
- AC34: 조합 중 Enter(isComposing) 무동작
- AC25 AC39 EX27: appr 승인 뒤 Earn 목록 한 건 증가, 상세 Vault gate "not set"
- B13 AC33 AC40: 키보드만으로 열기 · 읽기 · 입력 · Expose 변경 · 제출
- B10 B11: 1280px, 400px에서 넘침 · 가로 스크롤 없음(긴 주소 실패, 500자 이름 포함)
- B14: 라이트 · 다크 테마 명도 대비(열기, 실패, 성공, 토스트)
- AC40: 포커스한 컨트롤이 비활성이 되면 va, 같은 칸이 다시 그려지면 그 칸

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/lib/registerVault.ts 54~55행 `readChain` | `entry === undefined` 검사는 key가 `Object.keys`에서 오므로 실행되지 않는 방어 분기다 |
| 2 | 하 | web/app.ts 732~735행 `rvOpen` | 모달이 닫혔을 때 rv를 비우는 분기가 어떤 사용자 흐름에서도 결과를 바꾸지 않는다(변이 #11, #14 생존) |
| 3 | 하 | web/lib/registerVault.ts `RegisterOutcome.field` | 처음 걸린 칸 id를 돌려주지만 app.ts에서 쓰지 않는다 |

## 테스트 이의 답변

없음

## 추가하거나 고친 테스트 파일

- test/earn-003-verify.test.ts (새 파일): 대조 규칙 · Min Deposit 형식 · 이름 정리 · 검사 순서 · payload 불변식(씨앗 고정), alloc 끝 괄호, id 자릿수, at 경계, AC10 모든 값 이스케이프, AC1/AC31 보이는 글자
- e2e/earn-003-verify.test.ts (새 파일): 위 E2E 흐름

## 스펙 질문

1. (spec-review-2 4-1, AC15·AC19·AC20) 정밀도를 넘는 큰 Min Deposit: `buildRegister`에 "12345678901.123456" → `payload.min` 12345678901.123455, summary "min 12,345,678,901.123455". "9007199254740993" → "min 9,007,199,254,740,992". "1" 뒤 0 400개 → `payload.min` Infinity, summary "min ∞"로 요청이 만들어진다. 거절할지 정해 주세요.
2. (4-2, AC14·AC15·AC40) 거절 토스트 뒤 입력값 유지 여부가 스펙에 없다. 구현은 다시 그리지 않아 값과 포커스(Submit)가 그대로다.
3. (4-3, AC27·AC40) 주소 칸 수정 때 커서 · 선택 영역 · 한글 조합 처리가 스펙에 없다. 구현은 주소 칸을 다시 만들지 않는다.
4. (4-4, AC11) `globals.minLend`가 소수 7자리 이상(예: 0.1234567)이면 칸에 "0.1234567"이 들어가 그대로 제출하면 "Enter a positive amount"로 거절된다. 1e21은 "1000000000000000000000"로 들어간다. 정해 주세요.
5. (4-5, AC38) 모달을 열 때 화면 주소 · 방문 기록이 그대로인지 스펙에 없다(구현과 EARN-001 E2E는 그대로).
6. (dev-notes 구현에서 정한 사항) 버튼 id `rv-read`, `rv-submit`, 결과 영역 · 버튼 줄만 다시 그림, 주소 칸 `input` 이벤트마다 검사, 거절 때 다시 그리지 않음, Expose 선택 상자의 `noop` 동작, "Read from chain first"를 [Cancel]과 [Submit] 사이에 둠.
7. (변이 "나") 모달 배치(주소 줄, 입력 칸 묶음 격자)와 Expose 선택 상자 변경 때의 동작은 스펙이 정하지 않았다. 위치: web/views/registerVault.ts 53, 56, 76, 79행.
