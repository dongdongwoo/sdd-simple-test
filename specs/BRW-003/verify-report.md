판정: PASS
회차: 1
차수: 0

# BRW-003 검증 리포트

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 647개 통과, 실패 0 (검증 테스트 `test/brw-003-verify.test.ts` 15개 포함) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 400개 통과, 실패 0 (검증 테스트 `e2e/brw-003-verify.test.ts` 8개 포함) |
| `npx stryker run --mutate web/lib/borrow.ts:59-63,web/lib/borrow.ts:66-68,web/lib/borrow.ts:413-438,web/views/borrow.ts:5-6,web/views/borrow.ts:18-18,web/views/borrow.ts:26-26,web/views/borrow.ts:218-265,web/views/borrow.ts:272-272` | 2회 실행(검증 테스트 추가 전, 추가 후). 두 번 모두 같은 결과 |

변이 테스트 대상은 `changed-ranges.sh main` 출력 그대로다.

## 변이 테스트

변이 점수: 95.35% (전체 86, 잡음 82, 살아남음 4)
살아남은 변이 분류: 가 0건, 나 0건, 다 4건, E2E로 확인 0건, 범위 밖 0건

기준 90 이상이다.

"다" 목록
| 파일 위치 | 변이 | 분류 이유 |
|---|---|---|
| web/lib/borrow.ts:437:59 | `e[0] ?? ''` → `e[0] ?? "Stryker was here!"` | 5.1 입력 계약상 `liqEvents` 한 건은 값 8개이고 0번째 값은 늘 시각 문자열이다. `e[0]`이 undefined인 입력은 계약 안에 없으므로 대체값은 어떤 계약 안 입력에서도 쓰이지 않는다. 실행되지 않는 방어 분기(품질 지적 2) |
| web/views/borrow.ts:233:7 | `if (!m) throw …` → `if (false) throw …` | 포지션의 마켓이 없음은 5.1 형식 이탈(앞단 보장)이다. 계약 안 입력에서는 `m`이 늘 있어 조건이 늘 거짓이므로 결과가 같다. 실행되지 않는 방어 분기(품질 지적 2) |
| web/views/borrow.ts:233:27 | 오류 문구 → 빈 문자열 | 위와 같은 분기 안의 문구다. 계약 안 입력에서는 던지지 않는다 |
| web/views/borrow.ts:257:52 | `data.liqEvents ?? []` → `?? ["Stryker was here"]` | 5장·5.1이 `liqEvents`를 읽는 데이터로 정하고 앞단이 형식을 보장한다. 앱 상태 데이터(`web/data/sample.ts` 복제)에는 늘 `liqEvents`가 있어 대체값이 쓰이지 않는다. 개발 담당이 "구현에서 정한 사항"으로 적은 선택 필드 처리이며 스펙 질문 1로 옮겼다 |

## E2E 테스트

추가한 흐름(`e2e/brw-003-verify.test.ts`, 앱 상태 데이터를 바꾼 뒤 다시 그려 본다)
- AC26 AC27 AC28 EX15 EX16 EX17: ACRED 정지, BUIDL 지연, tAAPL 장외(24/5, `equityOpen` 거짓) 담보의 Liquidatable 행 3개. LTV 칸이 `56.9% Price paused`, `… Price delayed`, 평가액 0 행 `— Market closed`이고 배지는 행마다 1개, LTV 칸 안, 열 6개 유지
- B14 AC15 AC27: 라이트·다크 테마에서 두 카드(강조 행, 굵은 LTV, 세 배지)와 행에 마우스를 올린 상태, 링크 포커스 상태의 명도 대비 4.5:1 이상
- B10: 폭 1280px에서 두 `.table-wrap` 안 가로 넘침 없음, 칸·제목 잘림 없음(배지가 붙은 행 포함)
- B11: 폭 400px에서 배지 행이 있어도 문서 가로 스크롤 없음
- AC32 EX19: 링크 클릭과 Enter가 행 클릭과 같은 횟수만큼만 `#view`를 다시 그린다(행 처리기가 같은 주소로 `navigate`를 다시 부르면 주소 변경은 한 번이라도 다시 그리기가 늘어 잡힌다. spec-review-2 5-2의 판정 한계를 보완)
- 6장 중복 요청 AC16: 같은 행을 세 번 열고 돌아와도 매번 `#/position/POS-0091`이고 앱 데이터가 바뀌지 않는다
- AC24 AC16 AC30 EX11 A-6: 이름 `<b>X</b>`, id `P<&"1>`가 글자 그대로 보이고 `b` 요소가 없으며, 행 클릭과 링크 클릭 모두 `#/position/` + `encodeURIComponent(id)`로 이동

개발 담당 E2E(`e2e/brw-003.test.ts`)가 이미 보는 흐름: AC1 AC8 AC22 EX1 EX3(탭 선택, 두 카드, 머리·행), AC23, AC15(라이트·다크 색·굵기), AC16 AC30 EX19(행 클릭), AC30 AC32(링크 클릭, Tab → Enter 주소 변경 한 번), 6장 이벤트 행 클릭 무반응, B11. 모든 E2E는 콘솔 오류 없음(B12)을 함께 본다.

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 파일 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/views/borrow.ts:232-233 | 마켓 찾기와 없을 때 throw가 `web/lib/borrow.ts` `marketOf`(비공개)와 같은 로직이다. 같은 파일의 기존 행 함수(143, 182행)도 같은 방식이라 기존 패턴과는 맞다. 공통으로 묶으려면 기존 코드를 바꿔야 한다 |
| 2 | 하 | web/lib/borrow.ts:437 `e[0] ?? ''`, web/views/borrow.ts:233 `if (!m) throw`, web/views/borrow.ts:257 `data.liqEvents ?? []` | 계약 안 입력에서 실행되지 않는 방어 분기(변이 "다" 4건) |

## 테스트 이의 답변

없음

## 추가하거나 고친 테스트 파일

- `test/brw-003-verify.test.ts` (새 파일, 15개)
  - 불변식(씨앗 고정, 실패 시 입력 출력): 임의 포지션 60회 × 12개에서 대기 목록 = 스펙 4장 정의를 BigInt로 계산한 기준값(Active, debt > 0, debt×100 ≥ 평가액×lltv 또는 평가액 0 또는 today ≥ mat 00:00Z), 배열 순서, 제목 건수, LTV 칸(정확한 값을 소수 1자리로 절반은 0에서 먼 쪽, 천 단위), LLTV 칸, Past maturity 칸(R2 AC2~AC6 AC10 AC11 AC12 AC26 AC29 AC31). 경계와 정확히 같은 경우 8건이 실제로 나온다
  - 불변식: positions 순서를 섞어도 대기 목록 집합은 같고 순서는 입력 순서(AC6)
  - 불변식: 임의 이벤트 80회 × 15개에서 이벤트 표 = (today − 시각) ≤ 30일, 배열 순서, 제목 건수(AC17~AC21). today를 뒤로 옮기면 결과가 이전 결과의 부분집합, 같은 입력은 같은 결과(R7 AC25)
  - 고정 입력: 평가액 61728.394506 × lltv 50의 정확한 경계(AC29), 매우 큰 qty·debt(A-1 A-3, AC29, AC10 천 단위), lltv 소수 6자리 표시와 비교(AC11 A-4), today가 ms 단위일 때 30일 경계(AC17 AC18 AC19), 만기일 00:00 UTC −1ms와 정각(AC12 AC25)
  - LTV 칸이 `—`인 행의 배지 위치(AC27 B-4), 세 조건이 함께 맞을 때 배지 하나와 우선순위(AC27 A-5), 배지가 다른 칸에 없음(AC27 AC8)
  - 특수 문자 id의 링크 글자·data-value 이스케이프와 href 인코딩(AC24 AC16 AC30 A-6), 이벤트 값 특수 문자(AC24), positions가 비어도 이벤트 행은 보임(6장)
- `e2e/brw-003-verify.test.ts` (새 파일, 8개, 위 "E2E 테스트" 목록)

## 스펙 질문

1. (dev-notes "구현에서 정한 사항"에서 옮김) `BrwData.liqEvents`를 선택 필드로 두고 없으면 빈 배열로 본다. 5.1은 `liqEvents`가 없는 경우를 형식 이탈 목록에 따로 적지 않았다(빈 배열만 6장에서 다룬다). `liqEvents` 필드 자체가 없을 때를 앞단 보장(형식 이탈)으로 볼지, 빈 배열과 같게 볼지 정해 달라. 지금 구현은 빈 배열과 같게 보여 제목 `Liquidation events · Last 30 days · 0`과 빈 표가 나온다(변이 web/views/borrow.ts:257:52).
2. (spec-review-2 "확인하지 못한 것"과 같음) `lltv`가 계약 안의 아주 작은 값(예: 0.0000001)이면 AC11 "형식 변환 없이"에 따라 LLTV 칸이 JavaScript 문자열 변환 결과 `1e-7%`가 된다. 이 표시가 의도한 것인지 정해 달라. 이번 검증은 이 경우를 테스트하지 않았다.
