판정: PASS
회차: 1
차수: 1

# BRW-003 검증 리포트 (보강 차수 1)

보강 내용: Q15~Q16 답("현재 구현대로")으로 AC11 수정, AC33 · EX20 · EX21 추가, 5.1 · 6장 갱신. 이전 차수 리포트 커밋(80345f8) 뒤로 제품 코드(`web/`)는 바뀌지 않았고 테스트(`test/brw-003-change.test.ts`)와 스펙 문서만 늘었다(`git diff --stat 80345f8 HEAD`로 확인).

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 654개 통과, 실패 0 (새 `test/brw-003-verify-2.test.ts` 4개 포함) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 402개 통과, 실패 0 (새 `e2e/brw-003-verify-2.test.ts` 2개 포함) |
| `npx stryker run --mutate web/lib/borrow.ts:437-437,web/views/borrow.ts:233-233,web/views/borrow.ts:257-257` | 1회 실행. 대상 16개, 잡음 12, 살아남음 4 |

변이 테스트 대상: 제품 코드가 바뀌지 않고 테스트만 늘었으므로 전체로 다시 돌리지 않고, 이전 차수의 살아남은 변이가 있는 줄(위 세 줄)만 돌려 새 테스트가 잡는지 확인했다. 새로 잡힌 변이는 없어 점수는 이전 전체 결과 그대로다.

## 변이 테스트

변이 점수: 95.35% (전체 86, 잡음 82, 살아남음 4)
살아남은 변이 분류: 가 0건, 나 0건, 다 4건, E2E로 확인 0건, 범위 밖 0건

기준 90 이상이다.

"다" 목록
| 파일 위치 | 변이 | 분류 이유 |
|---|---|---|
| web/lib/borrow.ts:437:59 | `e[0] ?? ''` → `e[0] ?? "Stryker was here!"` | 5.1 입력 계약상 `liqEvents` 한 건은 값 8개이고 0번째 값은 늘 시각 문자열이다. 계약 안 입력에서 `e[0]`이 undefined인 경우가 없어 대체값이 쓰이지 않는다(실행되지 않는 방어 분기, 품질 지적 2) |
| web/views/borrow.ts:233:7 | `if (!m) throw …` → `if (false) throw …` | 포지션의 마켓이 없음은 5.1 형식 이탈(앞단 보장)이다. 계약 안 입력에서는 `m`이 늘 있어 조건이 늘 거짓이다(품질 지적 2) |
| web/views/borrow.ts:233:27 | 오류 문구 → 빈 문자열 | 위와 같은 분기 안의 문구다. 계약 안 입력에서는 던지지 않는다 |
| web/views/borrow.ts:257:52 | `data.liqEvents ?? []` → `?? ["Stryker was here"]` | 이번 차수에 AC33으로 대체 분기 자체는 스펙이 정한 동작이 되었고 실행된다(`test/brw-003-change.test.ts`, `test/brw-003-verify-2.test.ts` AC33). 그래도 이 변이는 결과가 같다. 대체 배열의 원소는 문자열 `"Stryker was here"`라 `e[0]`이 `"S"`이고, `liqEventTime("S")` = `Date.parse("S:00Z")` = NaN, `base − NaN ≤ 30일`은 늘 거짓이라 그 원소는 걸러져 늘 빈 목록이 된다. 필드가 없을 때만 쓰이는 값이므로 어떤 입력에서도 제목 `· 0`과 빈 표가 같다 |

## E2E 테스트

이번 차수에 추가한 흐름(`e2e/brw-003-verify-2.test.ts`, 앱 상태 데이터를 바꾼 뒤 다시 그려 본다. 콘솔 오류 없음(B12)도 본다)
- AC33 EX20 6장: Liquidation 탭에서 `liqEvents` 필드를 지우면 이벤트 카드 제목 `Liquidation events · Last 30 days · 0`, 빈 표 표시 한 줄(`td.empty`), Waiting for liquidation 카드는 HTML이 지우기 전과 같고 EX1 행 그대로
- AC2 AC11 EX21 6장: MKT-1209 `lltv`를 0.0000001로 바꾸면 POS-0091 행이 보이고 LLTV 칸 `1e-7%`

이전 차수에 추가한 흐름(`e2e/brw-003-verify.test.ts`)은 그대로 쓴다. 새 스펙과 어긋나거나 느슨한 것은 없었다: AC26 AC27 AC28 EX15~EX17 배지, B14 명도 대비(라이트·다크), B10 1280px 잘림 없음, B11 400px 가로 스크롤 없음, AC32 EX19 다시 그리기 횟수, 6장 중복 요청, AC24 AC16 AC30 EX11 특수 문자.

## 회차 이력

이전 차수(차수 0) 1회차: PASS, 결함 0

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 파일 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/views/borrow.ts:232-233 | 마켓 찾기와 없을 때 throw가 `web/lib/borrow.ts` `marketOf`(비공개)와 같은 로직이다. 같은 파일의 기존 행 함수도 같은 방식이라 기존 패턴과는 맞다. 공통으로 묶으려면 기존 코드를 바꿔야 한다 |
| 2 | 하 | web/lib/borrow.ts:437 `e[0] ?? ''`, web/views/borrow.ts:233 `if (!m) throw` | 계약 안 입력에서 실행되지 않는 방어 분기(변이 "다" 3건). 이전 차수에 함께 적었던 web/views/borrow.ts:257 `data.liqEvents ?? []`는 AC33으로 스펙이 정한 동작이 되어 뺐다 |

## 테스트 이의 답변

없음 (dev-notes.md "테스트 이의" 없음)

## 추가하거나 고친 테스트 파일

- `test/brw-003-verify-2.test.ts` (새 파일, 4개)
  - AC11 EX21 6장 고정 입력: lltv 1e-7, 5e-7, 1.5e-7, 1e-10, 0.000001, 0.0000012, 100, 55, 0.5에서 LLTV 칸이 `String(lltv)%`(`1e-7%`, `5e-7%` 등 지수 표기 그대로)
  - AC11 불변식(씨앗 고정, 실패 시 lltv 목록 출력): 임의 lltv 200회(10^-9 ~ 100 자릿수, 0 초과 100 이하)에서 대기 행마다 LLTV 칸 = `String(마켓 lltv) + "%"`
  - AC33 EX20 불변식(씨앗 고정, 실패 시 today·debt 출력): 임의 today·debt 40회에서 필드 없음 화면 = 빈 배열 화면, 대기 카드 = 필드가 있을 때와 같음, 이벤트 제목 `· 0`, 데이터 행 0
  - AC33 6장: 필드 없음 + positions 빈 배열이면 두 카드 모두 0건 빈 표
- `e2e/brw-003-verify-2.test.ts` (새 파일, 2개, 위 "E2E 테스트" 목록)
- 이전 차수 검증 테스트(`test/brw-003-verify.test.ts`, `e2e/brw-003-verify.test.ts`)는 새 스펙과 대조했고 고칠 것이 없었다. 기존 AC11 불변식은 `${of6(lltv)}%`(JS 기본 문자열 변환)와 비교해 새 AC11과 같다

## 스펙 질문

없음

이전 차수 스펙 질문 처리
- 1(`liqEvents` 필드 없음): spec.md Q15에 답이 적혔고 AC33 · EX20으로 반영되어 옮기지 않는다
- 2(아주 작은 `lltv`의 지수 표기): spec.md Q16에 답이 적혔고 AC11 · EX21로 반영되어 옮기지 않는다
