# BRW-003 릴리스 노트: Borrow › Position List — Liquidation 뷰

- 스펙: specs/BRW-003/spec.md (상태: 승인)
- 작업 브랜치: sdd/BRW-003, 기준 브랜치: main
- 근거 리포트: verify-report.md(판정 PASS, 회차 1, 보강 차수 1), conformance-report.md(판정 PASS, 회차 1, 보강 차수 1)

## 변경 요약

Borrow › Positions 화면의 Liquidation 탭이 "Not built yet." 대신 실제 내용을 보인다.

- Waiting for liquidation 카드: Grade가 Liquidatable인 포지션을 `positions` 순서대로 보인다. 제목은 `Waiting for liquidation · {행 수}`. 열은 Position, Investor, LTV, LLTV, Past maturity, Last notice. 행 배경은 `--bad-bg`, LTV 칸은 `--bad` 색과 굵기 700.
  - LTV ≥ LLTV 판정은 정확한 값으로 비교하고, 표시할 때만 소수 1자리로 반올림한다(절반은 0에서 먼 쪽).
  - 담보 평가액이 0이고 `debt` > 0이면 LTV를 무한대로 보아 목록에 넣고 LTV 칸은 `—`로 보인다.
  - 만기일 00:00 UTC부터 만기 경과(Past maturity `Yes`)로 본다.
  - 오라클 상태 배지(Price paused / Price delayed / Market closed)를 LTV 칸 값 뒤에 붙인다. 판정은 지금 저장된 가격으로 한다.
  - Position 칸은 링크다. 링크(마우스, Tab+Enter)나 행 클릭으로 `#/position/<id>`로 한 번 이동한다.
- Liquidation events 카드: 기준 시각 `today`에서 30일 넘게 지난 이벤트를 뺀 청산 이벤트를 `liqEvents` 순서대로 보인다(하한 없음). 제목은 `Liquidation events · Last 30 days · {행 수}`. 8개 열에 이벤트 값을 그대로 보인다. `liqEvents` 필드가 없으면 빈 배열과 같게 본다.
- 두 카드에는 조작 버튼, 기간 선택, 검색 필터가 없다(2단계 범위).

## 변경 범위

제품 코드
- `web/lib/borrow.ts`: `BrwData.liqEvents`(선택 필드), `LiqEvent` 타입, `liquidationPositions`, `LIQ_WINDOW_DAYS`, `liqEventTime`, `recentLiqEvents` 추가. 기존 함수는 바뀌지 않았다.
- `web/views/borrow.ts`: `liquidationHtml`과 행 그리기 함수, `LIQ_*` 상수 추가. `borrowHtml`이 Liquidation 탭에서 `liquidationHtml`을 부른다.

테스트
- 추가: `test/brw-003.test.ts`, `test/brw-003-verify.test.ts`, `test/brw-003-change.test.ts`, `test/brw-003-verify-2.test.ts`, `e2e/brw-003.test.ts`, `e2e/brw-003-verify.test.ts`, `e2e/brw-003-verify-2.test.ts`
- 수정: `test/brw-001.test.ts`, `e2e/brw-001.test.ts`. Liquidation 탭에 "Not built yet."이 보인다는 기존 단언을 "두 탭 모두 없다"로 바꿨다.

문서: `specs/BRW-003/` 아래 스펙, 검토, 검증, 정합 리포트, dev-notes, 상태 파일

바뀌지 않은 것(`git diff main...HEAD --stat`로 확인): `web/app.ts`, `web/index.html`, `web/styles.css`, `web/data/`, `package.json`, `package-lock.json`, `vercel.json`

## 테스트와 린트 재실행 결과

2026-12-17, sdd/BRW-003 HEAD(ae2d114)에서 다시 실행했다.

| 명령 | 결과 |
|---|---|
| `npm test` | 654개 통과, 실패 0 |
| `npm run lint` (`tsc --noEmit`) | 통과(종료 코드 0) |
| `npm run e2e` (빌드 포함) | 402개 통과, 실패 0 |

변이 테스트는 다시 실행하지 않았다. 값은 아래 관문 결과를 옮긴 것이다.

## 릴리스 관문

호출 메시지의 관문 결과를 그대로 옮긴다.

> 테스트 654 통과·실패 0(통과) / E2E 402 통과·실패 0(통과) / 추적: 추적 검사: 통과(통과) / 변이 분류: 가 0건, 나 0건(통과; 다 4건) / 변이 점수: 95.35%, 기준 90(통과) / 미결: 0건(통과; 리포트 스펙 질문 없음, dev-notes 구현에서 정한 사항 없음, [추정]·보류 없음)

| 관문 | 값 | 통과 여부 |
|---|---|---|
| 테스트 | 654 통과, 실패 0 | 통과 |
| E2E | 402 통과, 실패 0 | 통과 |
| 추적 | 추적 검사 통과 | 통과 |
| 변이 분류 | 가 0건, 나 0건 (다 4건) | 통과 |
| 변이 점수 | 95.35%, 기준 90 | 통과 |
| 미결 | 0건 | 통과 |

미달 관문 없음. "다" 4건(같은 결과를 내는 변이)은 conformance-report.md "변이 분류 이의"에 코드로 확인한 근거가 있다.

## 사람이 결정할 항목

없음.

- verify-report.md "스펙 질문": 없음
- conformance-report.md "스펙 질문": 없음
- dev-notes.md "구현에서 정한 사항": 없음
- 두 리포트의 내용은 서로 같다.

참고: 이전 차수(검증 80345f8, 정합 0947a63)에서 나온 스펙 질문 2개는 spec.md Q15, Q16으로 올라가 답이 적혔다. 두 답 모두 "현재 구현대로(테스트 판단: Claude)"로, `테스트 위임: 예` 설정에 따라 Claude가 정했다. 사람이 다르게 원하면 머지 전에 이 두 답을 확인한다.
- Q15: `liqEvents` 필드가 없으면 빈 배열과 같게 본다(AC33, EX20).
- Q16: `lltv`가 아주 작은 값이면 LLTV 칸에 지수 표기(예: `1e-7%`)를 그대로 보인다(AC11, EX21).

## 스펙 검토가 놓친 것

spec-review.md, spec-review-2.md와 대조했다. 개발 이후 나온 질문은 Q15, Q16 두 개다(Q1~Q14는 개발 전 스펙 검토 단계에서 정해졌다).

| 항목 | 검토가 본 정도 | 검토 관점 파일에 더할 한 줄 제안 |
|---|---|---|
| Q15: 입력 데이터에 `liqEvents` 필드 자체가 없을 때. 5.1은 빈 배열만 다뤘고 필드가 없는 경우를 정하지 않았다. 개발이 `?? []`로 정했고 검증·정합에서 질문이 되었다 | 두 검토 모두 언급하지 않았다 | \| 컬렉션 필드 없음 \| 입력의 목록 필드가 빈 배열일 때와 필드 자체가 없거나 null일 때를 각각 정했는지(같게 보는지, 입력 계약 위반으로 보는지) \| BRW-003 \| |
| Q16: 범위 안의 아주 작은 `lltv`가 "형식 변환 없이" 규칙 때문에 지수 표기(`1e-7%`)로 보이는 것 | spec-review-2.md가 "확인하지 못한 것"에 적었지만 지적이나 질문으로 올리지 않았다 | \| 숫자 그대로 표시 \| "형식 변환 없이" 보이는 숫자가 허용 범위의 아주 작은 값·아주 큰 값에서 지수 표기나 긴 소수로 바뀌지 않는지, 바뀌면 그대로 둘지 \| BRW-003 \| |

파일(specs/_review-checklist.md)은 고치지 않았다. 사람이 보고 더한다.

## 배포 영향

| 항목 | 영향 |
|---|---|
| DB 스키마 변경과 마이그레이션 | 없음. 데이터는 정적 모듈 `web/data/sample.ts`에서 읽고 이 파일은 바뀌지 않았다 |
| 환경변수와 설정값 추가·변경 | 없음. `vercel.json`, `package.json` 변경 없음 |
| API 변경 중 기존 호출자에게 영향이 있는 것 | 없음. 외부 API는 없다. 내부 타입 `BrwData`에 선택 필드 `liqEvents`가 더해졌지만 선택 필드라 기존 호출(All, Maturity 뷰)은 그대로 컴파일·동작한다(typecheck, 기존 테스트 통과로 확인) |
| 외부 서비스 연동 변경 | 없음. 이 뷰는 외부 호출을 하지 않는다 |
| 의존성 추가·버전 변경 | 없음. `package.json`, `package-lock.json` 변경 없음 |

## 배포 전 체크리스트

- [ ] MR의 관문 결과가 모두 통과인지 확인한다(위 표: 미달 없음)
- [ ] spec.md Q15, Q16의 Claude 판단 답("현재 구현대로")을 사람이 받아들이는지 확인한다
- [ ] "스펙 검토가 놓친 것"의 두 줄을 specs/_review-checklist.md에 더할지 정한다
- [ ] main에 sdd/BRW-003 이후 들어온 변경이 있으면 병합 뒤 `npm test`, `npm run lint`, `npm run e2e`를 다시 돌린다
- [ ] 배포는 `/sdd-cloud`가 main 병합 뒤 `deploy` 브랜치를 main과 같은 커밋으로 올리면 Vercel이 한다. 서브에이전트는 push하지 않는다

## 배포 후 확인 항목

배포 주소: https://sdd-simple-test.vercel.app/

1. Borrow › Positions 화면을 열고 Liquidation 탭을 누른다. "Not built yet."이 없고 Waiting for liquidation 카드, Liquidation events 카드가 이 순서로 보이는지 본다.
2. 예시 데이터(`today` 2026-11-17T08:00:00.000Z) 기준으로 두 카드 제목의 건수가 스펙 4.1 예시(EX1 등)의 기대 건수와 같은지 본다.
3. Waiting for liquidation 행의 배경이 위험 톤이고 LTV 칸이 빨간 굵은 글자인지 라이트·다크 두 테마에서 본다. 오라클 상태 배지가 붙는 담보의 행이면 LTV 값 뒤에 배지가 보이는지 본다.
4. Position 링크를 누르면 주소가 `#/position/<id>`로 한 번 바뀌는지 본다. Tab으로 링크에 가서 Enter를 눌러도 같은지 본다. (Position Detail 화면 내용은 BRW-004 범위라 아직 비어 있을 수 있다)
5. Liquidation events 행을 눌러도 화면이 바뀌지 않는지 본다.
6. 창 폭을 400px로 줄여 표가 카드 안에서만 가로로 스크롤되고 본문 전체가 가로로 스크롤되지 않는지 본다.
7. All, Maturity 탭이 이전과 같게 보이는지 본다.

## 롤백 방법

DB나 설정 변경이 없어 코드만 되돌리면 된다.

1. main에서 BRW-003 병합 커밋을 되돌린다: `git revert -m 1 <병합 커밋>`(병합 커밋이 아니면 `git revert <커밋>`).
2. 되돌린 main을 `deploy` 브랜치에 올리면 Vercel이 이전 화면("Not built yet.")으로 다시 배포한다. 급하면 Vercel 대시보드에서 이전 배포를 Promote해도 된다.
3. 되돌린 뒤 `test/brw-001.test.ts`, `e2e/brw-001.test.ts`의 단언도 함께 되돌아가므로 테스트는 이전 상태와 맞는다.

(이 명령들은 사람이나 `/sdd-cloud` 지휘자가 실행한다. 이 문서를 쓴 에이전트는 실행하지 않았다.)

## MR 설명 초안

```
[BRW-003] Borrow › Positions — Liquidation 뷰

## 무엇이 바뀌나
- Liquidation 탭에 Waiting for liquidation 표(Liquidatable 포지션, 열 6개)와
  Liquidation events 표(최근 30일, 열 8개)를 보인다.
- Liquidatable 판정은 정확한 값 비교, 담보 평가액 0은 LTV 무한대(칸은 —),
  만기일 00:00 UTC부터 만기 경과, 오라클 상태 배지는 LTV 칸 뒤.
- Position 링크/행 클릭으로 #/position/<id>로 한 번 이동한다.
- 조작 버튼, 기간 선택, 검색 필터는 없다(2단계).

## 변경 파일
- web/lib/borrow.ts: liquidationPositions, recentLiqEvents 등 계산 추가, BrwData.liqEvents(선택)
- web/views/borrow.ts: liquidationHtml 추가, Liquidation 탭 연결
- 테스트: test/brw-003*.test.ts, e2e/brw-003*.test.ts 추가, brw-001 테스트의 "Not built yet." 단언 갱신

## 검증
- npm test 654 통과 / npm run lint 통과 / npm run e2e 402 통과
- 변이 점수 95.35%(기준 90), 변이 분류 가 0 · 나 0 · 다 4
- 검증·정합 체크 PASS, 미결 0건

## 배포 영향
- DB, 환경변수, 외부 API, 외부 서비스, 의존성 변경 없음

## 확인 부탁
- spec.md Q15(liqEvents 필드 없음 = 빈 배열), Q16(아주 작은 lltv는 지수 표기 그대로)은
  테스트 위임에 따라 Claude가 "현재 구현대로"로 답했다.

상세: specs/BRW-003/release-notes.md

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018M6rXUDgSffM4s3bCoSakv
```
