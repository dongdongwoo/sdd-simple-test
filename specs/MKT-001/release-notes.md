# MKT-001 릴리스 노트: Markets › Market List — Markets 탭

- 스펙: specs/MKT-001/spec.md (상태 승인, Q1–Q27 답 반영)
- 브랜치: sdd/MKT-001 (기준 main)
- 검증: verify-report.md 2회차 PASS, conformance-report.md 1회차 PASS

## 변경 요약

- 메뉴의 Markets 화면(`#/markets`)이 생긴다. 머리 "Markets", [+ Register market] 버튼, 탭 Markets · Gates가 있다.
- Markets 탭에 마켓 표가 나온다. Unregistered 마켓은 빼고, 데이터 순서 그대로 한 표에 보인다. 칸은 Market(이름 링크 + 주소), Collateral, LLTV, Maturity, Borrowed / Supplied(이용률), Positions, Oracle(Paused · Delayed 배지), Status(Active · Matured · Pending 배지), Exposed, New Borrow Blocked다.
- 필터 5개: Market ID(주소 부분 일치, 대소문자 무시), Collateral, Status, Exposed, New Borrow Blocked. 필터 값은 탭을 오가는 동안 유지되고, 메뉴 · 다른 화면 이동 · 새로 고침이면 처음 상태로 돌아간다.
- 오라클 이상(Paused, 24/5 장외를 뺀 Delayed)인 Active 마켓 행은 경고 배경(`hl-warn`)으로 강조한다.
- Exposed · New Borrow Blocked는 비활성 스위치(On/Off 글자)로만 보인다. 조작은 MKT-002 몫이다. 승인 대기 중이면 "Pending" 표시가 붙는다.
- 행이나 Market 이름 링크를 누르면 `#/market/<id>`로 이동한다. Market Detail(MKT-007)이 아직 없어 그 화면은 "Not built yet."이다. 등록 대기(Pending) 행은 이동하지 않는다.
- [+ Register market]은 아직 아무 동작이 없다(MKT-003 몫). Gates 탭은 "Not built yet."만 보인다(MKT-004 몫).

## 변경 범위

`git diff main...HEAD --stat` 기준 19개 파일, 3782줄 추가, 삭제 없음.

| 모듈 | 변경 |
|---|---|
| web/lib/markets.ts | 새 파일(190줄). 상태 · 오라클 배지 · 이용률 · 필터 계산 |
| web/views/markets.ts | 새 파일(130줄). 화면 HTML |
| web/app.ts | +22줄. import 3줄과 파일 끝의 `registerView('markets')` · 동작 등록. 기존 코드 수정 없음 |
| web/styles.css | +9줄. 파일 끝에 `.mkt-card` 범위 규칙만 추가 |
| test/mkt-001*.test.ts | 새 단위 테스트 4개 |
| e2e/mkt-001*.test.ts | 새 E2E 테스트 3개 |
| specs/MKT-001/ | 스펙과 검토 · 검증 · 정합 문서 |

## 테스트와 린트 재실행 결과

이 문서 작성 시점(sdd/MKT-001, 커밋 928aa8d)에 레포 루트에서 다시 실행했다.

| 명령 | 결과 |
|---|---|
| `npm test` | 통과 (843개 통과, 0 실패) |
| `npm run lint` | 통과 (`tsc --noEmit`, 종료 코드 0) |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 통과 (462개 통과, 0 실패) |
| 변이 테스트 | 다시 실행하지 않음. verify-report.md의 93.70%를 따른다 |

## 릴리스 관문

| 관문 | 값 | 판정 |
|---|---|---|
| 테스트 | 843 통과 / 0 실패 | 통과 |
| E2E | 462 통과 / 0 실패 | 통과 |
| 추적 검사 | 통과 | 통과 |
| 변이 분류 | 가 0 · 나 0 (다 4, E2E 확인 21) | 통과 |
| 변이 점수 | 93.70% (기준 90) | 통과 |
| 미결 | 1건 (6장 Q19 행: 선택지 밖 Status 값 예 'Closed'를 `filterMarkets`가 그대로 비교해 1행을 돌려줌 — 입력 계약 5.1 밖 입력이라 질문 수집을 건너뜀) | 미달 |

지휘자 판정 원문: "결과: 완료(관문 미달: 미결 1건, 입력 계약 밖)"

관문 미달 상태다. 미달 항목을 해결하거나 사람이 사유를 적고 승인하기 전에는 머지하지 않는다.

## 사람이 결정할 항목

1. 6장 Q19 행의 두 구절이 Status 값에서 서로 다른 답을 낸다.
   - 스펙 문장: "`filterMarkets`는 값을 바꾸지 않고 그대로 비교해 선택지 밖 값이면 0행이 된다"
   - 충돌하는 입력: 데이터에 저장 `status`가 `'Closed'`인 마켓이 있고 `filterMarkets(d, {…, st: 'Closed'})`로 부르면, "그대로 비교"로는 1행, "0행" 문장으로는 0행이다. 지금 구현은 그대로 비교해 1행을 돌려준다. Collateral 필터도 같은 방식(그대로 비교)이다.
   - 화면 영향: 화면 경로는 `normalizeMktFilter`가 선택지 밖 값을 먼저 All로 바꾸므로 사용자 화면에는 영향이 없다. 내보낸 함수를 직접 부를 때만 차이가 난다.
   - 선택지: (가) 공통 문서 7장(`status`는 Active · Unregistered)과 5.1(앞단이 형식 보장)에 따라 계약 밖 입력으로 확정하고 6장 문장을 고친다 (나) 0행으로 정하고 구현을 고친다.
   - 두 리포트의 차이: 없음. verify-report.md 스펙 질문 1과 conformance-report.md 스펙 질문 1은 같은 내용이다. 두 리포트 모두 판정에 반영하지 않았다(검증 PASS, 정합 PASS).
2. 구현에서 정한 사항(dev-notes.md): 없음.
3. 참고(결정 요청 아님): verify-report.md 품질 지적 1(하). 24/5 장외 지연 제외 판정이 web/lib/borrow.ts, web/lib/dashboard.ts에 이어 web/lib/markets.ts에 세 번째 사본으로 있다. 판정에는 영향이 없고 고치지 않았다.

## 스펙 검토가 놓친 것

| 항목 | 경위 | specs/_review-checklist.md에 더할 줄 제안 |
|---|---|---|
| 6장 Q19 행 "그대로 비교해 선택지 밖 값이면 0행" — 저장 데이터 값이 필터 선택지 목록 밖이면 두 구절이 다른 결과를 낸다 | spec-review.md · spec-review-2.md 모두 지적하지 않았다. Q19는 개발 · 검증 중에 생겼고, 그 답은 두 스펙 검토 뒤에 스펙에 들어가 검토를 거치지 않았다. 검증 1회차에서 처음 나왔다 | `\| 동작 설명의 두 구절 \| 한 문장에 방법("그대로 비교한다")과 결과("0행이다")를 함께 적었으면, 데이터 값이 선택지나 열거 목록 밖에 있는 경우까지 두 구절이 같은 결과를 내는지 \| MKT-001 \|` |

함께 참고할 점: Q16–Q26이 모두 "개발 · 검증 중 생김"이었고, 그 답(AC50–AC57)은 스펙 검토를 다시 거치지 않고 반영되었다. 이 항목은 답이 모두 "현재 구현대로"라 이번 관문에는 들지 않았다. 체크리스트 줄을 더할지는 사람이 판단한다. 후보: `| 개발 중 답변 반영 \| 개발 · 검증 중 생긴 질문의 답으로 바뀐 스펙 문장도 다음 검토 범위에 넣었는지 \| MKT-001 \|`

## 배포 영향

| 항목 | 판정 |
|---|---|
| DB 스키마 변경과 마이그레이션 | 없음. 정적 웹이고 데이터는 web/data/sample.ts를 읽기만 한다. sample.ts 변경 없음 |
| 환경변수와 설정값 추가 · 변경 | 없음. vercel.json, package.json 변경 없음 |
| API 변경 중 기존 호출자에게 영향이 있는 것 | 없음. 백엔드 API가 없다. web/app.ts는 새 화면 등록만 더했고 기존 함수 · 기존 화면은 바뀌지 않았다(정합 리포트 "기존 코드 수정: 없음"). 새 URL `#/markets`, `#/markets?tab=Gates`, `#/market/<id>`(Market Detail 자리)가 생긴다 |
| 외부 서비스 연동 변경 | 없음 |
| 의존성 추가 · 버전 변경 | 없음. package.json · package-lock.json 변경 없음 |

## 배포 전 체크리스트

- [ ] "사람이 결정할 항목" 1(Q19 Status 선택지 밖 값)을 정하거나, 미달 사유를 적고 승인한다. 이것 전에는 머지하지 않는다
- [ ] 결정이 (나) 0행이면 구현을 고치고 테스트 · E2E · 변이 관문을 다시 돈다
- [ ] main 최신과 충돌이 없는지 확인한다(이 브랜치는 main을 여러 번 병합했다)
- [ ] 병합 뒤 main에서 `npm test`, `npm run lint`, `npm run e2e`가 통과하는지 확인한다
- [ ] Vercel 빌드 명령 `npm run build`가 통과하는지 확인한다(이번 재실행에서 E2E가 빌드를 포함해 통과했다)
- [ ] `web/dist/`가 커밋되지 않았는지 확인한다(현재 작업 트리는 깨끗하다)

## 배포 후 확인 항목

배포 주소: https://sdd-simple-test.vercel.app/

1. 메뉴에서 Markets를 누른다. 주소가 `#/markets`, 머리 "Markets", [+ Register market] 버튼, 탭 Markets(선택됨) · Gates가 보이는지
2. 표 제목이 "Markets · 6"이고 6행이 보이는지(Unregistered인 MKT-0909, MKT-0612 없음)
3. 오라클 Paused 또는 Delayed 배지가 있는 Active 마켓 행이 경고 배경으로 보이는지. 라이트 · 다크 테마 모두
4. 필터를 하나씩 바꿔 목록이 줄어드는지. Market ID에 주소 일부(예: `0x`)를 넣고 입력 칸 포커스가 유지되는지
5. Gates 탭으로 갔다 돌아와도 필터 값이 남는지. 새로 고침하면 초기값(All, 빈 입력)으로 돌아가는지
6. 행이나 Market 이름 링크를 누르면 `#/market/<id>`로 바뀌고 "Not built yet."이 보이는지. Pending 행은 눌러도 주소가 그대로인지
7. [+ Register market]을 눌러도 아무 일이 없는지(주소 그대로, 모달 · 토스트 없음)
8. 폭 400px에서 본문 전체가 가로로 스크롤되지 않는지(표만 `.table-wrap` 안에서 스크롤). 1280px에서는 표도 가로 스크롤이 없는지
9. 브라우저 콘솔에 오류가 없는지
10. 기존 화면(Dashboard, Borrow, Position 등)이 그대로 열리는지

## 롤백 방법

- 이번 변경은 새 파일과 기존 파일 끝 추가뿐이고 데이터 · 설정 변경이 없어, 코드만 되돌리면 된다.
- main에서 MKT-001 병합 커밋을 `git revert -m 1 <병합 커밋>`으로 되돌리고, `/sdd-cloud` 절차대로 `deploy` 브랜치를 그 커밋으로 올리면 Vercel이 다시 배포한다.
- 급할 때는 Vercel 대시보드에서 직전 배포를 Promote(Instant Rollback)한다. 이 경우에도 다음 배포 전에 main을 revert해 둔다.
- 롤백해도 다른 화면에는 영향이 없다(Markets 메뉴는 FND-001의 "Not built yet." 자리로 돌아간다).

## MR 설명 초안

```
[MKT-001] Markets › Market List — Markets 탭

## 요약
- Markets 화면(#/markets): 머리, [+ Register market](동작 없음, MKT-003), 탭 Markets · Gates(Gates는 "Not built yet.", MKT-004)
- 마켓 표: Unregistered 제외, 상태(Active · Matured · Pending), 이용률, 오라클 배지와 경고 행 강조, Exposed · New Borrow Blocked 비활성 스위치와 Pending 표시
- 필터 5개(Market ID · Collateral · Status · Exposed · New Borrow Blocked), 탭 전환 동안 유지
- 행 · 이름 링크로 #/market/<id> 이동(Market Detail은 MKT-007), Pending 행은 이동 없음

## 변경 범위
- 새 파일: web/lib/markets.ts, web/views/markets.ts, 단위 테스트 4개, E2E 3개
- 기존 파일: web/app.ts(+22, 끝에 화면 등록), web/styles.css(+9, 끝에 .mkt-card 규칙)
- 데이터 · 설정 · 의존성 변경 없음

## 검증
- npm test 843 통과, npm run lint 통과, npm run e2e 462 통과
- 변이 점수 93.70%(기준 90), 가 0 · 나 0
- 검증 2회차 PASS, 정합 체크 PASS

## 관문
- 관문 미달: 미결 1건(6장 Q19, 선택지 밖 Status 값 'Closed'를 filterMarkets가 그대로 비교해 1행 반환. 입력 계약 5.1 밖, 화면 경로에는 영향 없음)
- 사람이 결정하거나 사유를 적고 승인하기 전에는 머지하지 않는다

## 롤백
- 병합 커밋 revert 후 deploy 브랜치 갱신

상세: specs/MKT-001/release-notes.md

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018M6rXU4jCQMh8bfsqYbpJ8
```
