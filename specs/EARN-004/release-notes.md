# EARN-004 릴리스 노트: Earn › Vault Detail — Overview · Depositors

- 스펙: specs/EARN-004/spec.md (상태: 승인, AC 65개, 예시 47행, 미결 질문 47개 모두 답변)
- 브랜치: sdd/EARN-004 → 기준 브랜치 main
- 작성일: 2026-12-16

## 변경 요약

- Earn 목록에서 볼트 행을 누르면 열리던 빈 자리("Not built yet.")가 Vault Detail 화면으로 바뀐다(`#/vault/<id>`).
- 머리: 뒤로 가기(← Vaults), H1(볼트 이름), 상태 · Exposed/Hidden 배지, 아래 줄(고정폭 주소, 최소 예치), 버튼 Export CSV · Edit · Exposed · New deposits(또는 Reopen).
- 같은 볼트 대상 "In Review" 요청이 있으면 Edit이 잠기고(Pending) 배너가 보인다.
- 탭 두 개(Overview, Depositors). 탭은 주소 `?tab=`에 남고, 없는 탭 값은 Overview로 고쳐진다(이력 replace).
- Overview: 요약 카드 다섯 칸(TVL, Available liquidity, APY, Depositors, Vault gate)과 마켓별 배분 표.
- Depositors: 요약, 검색(`dq`)과 On hold 필터(`dh`), 예치자 표(Accrued yield는 십진 계산, 부호 · 색 · 글자로 구분).
- Edit vault 모달: Display Name(`en`), Min Deposit(`em`) 입력 → 검증 → 승인 요청(`vault_change`) 한 건 생성, 토스트와 감사 기록 남김. 요청은 메모리에만 있고 새로 고침하면 초기 데이터로 돌아간다.
- Export CSV는 파일을 만들지 않고 토스트 "CSV exported"만 보인다.
- 2단계 요소(History 탭, 수익률 시계열, 예치자 행 클릭, Exposed/New deposits 실제 동작)는 만들지 않았다.

## 변경 범위

`git diff main...HEAD --stat`: 23개 파일, 3890줄 추가, 5줄 삭제. 커밋 48개(main 병합 커밋 포함).

제품 코드
- `web/app.ts` (+82): `vault` 화면 등록, 동작 `vault-back`, `vault-csv`, `vault-dq`, `vault-dh`, `vault-edit`, `vault-edit-submit`, 제출 뒤 포커스
- `web/lib/requests.ts` (새 파일, 73줄): 승인 요청 생성 공통 함수(`createRequest` 등, R15)
- `web/lib/vault.ts` (새 파일, 189줄): 잠금 판정, Vault gate, 금액 · 비율 표시, 예치자 필터, Accrued yield, 입력 정리와 제출 검증
- `web/views/vault.ts` (새 파일, 187줄): Vault Detail 화면 HTML(머리, Overview, Depositors, Edit 모달)
- `web/styles.css` (+8): `.t-ok`, `.t-neu`, `.t-bad`, `.page-head .sub{overflow-wrap:anywhere}`, `.vault-dep`, `.vault-edit`

테스트
- 새 파일: `test/earn-004.test.ts`, `test/earn-004-change.test.ts`, `test/earn-004-verify.test.ts`, `test/earn-004-change-verify.test.ts`, `e2e/earn-004.test.ts`, `e2e/earn-004-change.test.ts`, `e2e/earn-004-verify.test.ts`
- 기존 테스트 수정(빈 자리를 가정한 단언을 이 화면 기준으로 바꿈): `e2e/earn-001.test.ts`, `e2e/fnd-001.test.ts`, `e2e/fnd-001-change.test.ts`

문서: `specs/EARN-004/` (spec, 검토 2건, dev-notes, verify-report, conformance-report, 상태 파일)

변경 없음: `web/data/`, `web/index.html`, `web/views/components.ts` 등 FND-001 공통 부품, `package.json`, `package-lock.json`, `vercel.json`

## 테스트와 린트 재실행 결과

2026-12-16, sdd/EARN-004 HEAD(a087f2c)에서 실행.

| 명령 | 결과 |
|---|---|
| `npm test` | 통과 (421개, 실패 0) |
| `npm run lint` (`tsc --noEmit`) | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` | 통과 (306개, 실패 0, 약 4분 37초) |

변이 테스트는 다시 돌리지 않았다(아래 관문 결과의 값을 옮겼다).

## 릴리스 관문

호출 메시지의 관문 결과를 그대로 옮긴다.

> 테스트 421/421 통과(실패 0), E2E 306/306 통과(실패 0), 추적 검사 통과(스펙 항목 112개, 누락 0), 변이 분류 가 0건·나 0건(통과), 변이 점수 81.49%로 기준 90 미달(web/app.ts DOM 코드를 단위 테스트가 실행하지 않음, E2E로 확인 60건), 미결 0건(통과. dev-notes의 요청 생성 함수 인자·not found 다시 그리기·머리 직접 그리기는 질문 수집에서 내부 처리로 빼 커밋 본문에 남김)

| 관문 | 값 | 통과 여부 |
|---|---|---|
| 단위 테스트 | 421/421, 실패 0 | 통과 |
| E2E 테스트 | 306/306, 실패 0 | 통과 |
| 추적 검사 | 스펙 항목 112개, 누락 0 | 통과 |
| 변이 분류 | 가 0건, 나 0건 (다 17건, E2E로 확인 60건) | 통과 |
| 변이 점수 | 81.49% (전체 416, 잡음 339, 살아남음 77), 기준 90 | 미달 |
| 미결 질문 | 0건 | 통과 |

관문 미달 상태다. 미달 항목을 해결하거나 사람이 사유를 적고 승인하기 전에는 머지하지 않는다.

미달 사유 참고(verify-report.md): 살아남은 77건 중 73건이 `web/app.ts`(DOM 코드)라 단위 테스트(Stryker)가 닿지 않는다. 그중 60건은 E2E가 잡는 것을 검증 담당이 확인했다("E2E로 확인"). `web/lib/`와 `web/views/`만 보면 343건 중 339건(98.8%)을 잡고 나머지 4건은 결과가 같은 변이("다")다. 승인하려면 이 사유를 MR에 적는다.

## 사람이 결정할 항목

두 리포트의 내용이 다르다.
- verify-report.md "스펙 질문"은 아래 1, 2를 스펙 질문으로 올렸다(판정에는 넣지 않음).
- conformance-report.md "스펙 질문"은 "없음"이다. 1, 2는 결과가 AC54 · AC42 · AC46으로 정해져 있고 구현 방식의 선택이라 질문으로 올리지 않는다고 적었다.
- 관문 결과는 1~3을 내부 처리로 보고 미결 0건으로 셌다.

dev-notes.md "구현에서 정한 사항"(스펙에 없는 구현 선택, 사용자에게 보이는 결과는 스펙과 같다)
1. 요청 생성 함수의 인자: `createRequest(state: { data: { requests, seq, today }, role }, { type, target, summary, payload }, nowMs = Date.now())`. `at`은 FND-001 `auditTime(today, nowMs)`. 다음 스펙(EARN-002 등)이 같은 함수를 쓸 때 이 인자 형태를 따르게 된다. (verify-report 질문 1)
2. 화면을 그린 뒤 데이터가 바뀌어 볼트가 없어졌을 때 `vaultHtml`이 FND-001 `notFoundHtml('vault', id)`를 그린다(결과는 AC42 · AC46과 같다). (verify-report 질문 2)
3. 머리를 FND-001 `pageHead`로 그리지 않고 `web/views/vault.ts` `headHtml`이 같은 구조로 직접 그린다. `pageHead`의 `sub`가 글자만 받아 주소를 고정폭 글꼴로 감쌀 수 없어서다. 검증 리포트 품질 지적 1(하)도 같은 곳을 중복으로 지적했다. 공통 부품에 마크업을 받는 자리를 둘지는 나중에 정할 일이다.

함께 볼 것(결정이 필요한 것은 아니지만 머지 승인 때 알고 있어야 함)
- Q36~Q47은 모두 "현재 구현대로 (테스트 판단: Claude)"로 답했다. 사람이 직접 답하지 않은 항목이다. 특히 Q36(아주 큰 Min Deposit이 summary "∞", payload `Infinity`인 요청으로 만들어짐, AC58)은 나중에 백엔드가 이 요청을 받으면 문제가 될 수 있다.
- 스펙 검토(spec-review.md, spec-review-2.md)의 "사람이 먼저 볼 것" 중 Q29, Q30, Q33, Q34 답변이 프로토타입 · 공통 결정 D14와 다르다는 지적이 있다. 스펙은 답변대로 반영됐다.

## 스펙 검토가 놓친 것

개발 · 검증 · 정합 체크 뒤 생긴 질문(Q36~Q47)과 dev-notes 사항을 두 스펙 검토 리포트와 대조했다. Q36(검토 4-1), Q37(4-5), Q38(4-2), Q39(spec-review-2 4-3), Q41(spec-review 5-1), Q44(spec-review 4-7, spec-review-2 5-1), dev-notes 1(spec-review 4-6, spec-review-2 4-3), Q40 중 열린 모달 닫기(spec-review 4-4)는 검토가 먼저 지적했으므로 빼고, 지적하지 않은 것만 적는다. Q47(`dq` id)은 스펙이 스스로 `[추정]`으로 표시한 것이라 뺐다.

| 항목 | 검토 관점 파일(specs/_review-checklist.md)에 더할 한 줄 |
|---|---|
| Q40 · AC61: 화면을 그린 뒤 데이터가 바뀌어 대상이 없어졌거나 잠겼는데 아직 활성으로 보이는 버튼을 누를 때의 동작 (dev-notes 2의 not found 다시 그리기도 같은 경우) | `| 낡은 화면에서의 조작 | 화면을 그린 뒤 대상이 사라지거나 잠금 상태가 바뀌었는데 이전 모양 그대로인 버튼 · 링크를 누르면 무엇을 하는지(다시 그리기, 거절 문구, 포커스 위치) | EARN-004 |` |
| Q42 · AC5 · AC29: 스펙에 없던 컨트롤 id(`vault-csv`, `vault-edit`, `vault-exposed`, `vault-newdep`, `vault-edit-submit`)와 입력의 `required` 속성 | `| 컨트롤 식별자와 속성 | 화면 규칙이 고정 id를 요구하면 스펙이 모든 버튼 · 입력의 id와 필수 표시 속성(required 등)을 적었는지 | EARN-004 |` |
| Q43 · AC63: 토스트만 보이는 버튼(Export CSV)을 토스트가 떠 있는 동안 다시 누를 때 막는지. 다른 화면(EARN-001)은 막는다 | `| 반복 조작 | 같은 버튼을 결과(토스트, 요청 생성 등)가 보이는 동안 다시 누를 때 막는지, 다른 화면의 같은 버튼과 동작이 같은지 | EARN-004 |` |
| Q45 · AC64: 이 화면을 위해 넣은 공통 CSS 규칙(`.page-head .sub{overflow-wrap:anywhere}`)이 다른 모든 화면에 적용됨 | `| 공통 부품 영향 | 이 스펙의 요구(긴 글자 줄바꿈 등)를 맞추려면 공통 부품이나 공통 스타일을 바꿔야 하는지, 바꾸면 다른 화면에도 적용되는 것을 허용하는지 | EARN-004 |` |
| Q46 · AC65: 머리 · 요약 카드 · 필터 카드 · 모달 입력 묶음의 감싸는 틀 구조가 정해지지 않아 틀을 없애는 변이가 테스트를 통과함 | `| 배치 구조 | 화면 항목의 이름과 순서뿐 아니라 어느 묶음(카드, 필터 줄, 요약 묶음) 안에 들어가는지를 스펙이 정했는지 | EARN-004 |` |
| dev-notes 3: 공통 머리 부품(`pageHead`)의 `sub`가 글자만 받아 AC4(주소를 고정폭 글꼴로)를 표현할 수 없어 머리를 따로 그림 | `| 공통 부품의 표현 범위 | 스펙이 요구하는 표시(글꼴, 배지, 링크 등)를 공통 부품의 지금 인자로 그릴 수 있는지, 없으면 부품을 넓힐지 화면이 직접 그릴지 | EARN-004 |` |

파일은 고치지 않았다. 사람이 보고 더한다.

## 배포 영향

| 항목 | 영향 |
|---|---|
| DB 스키마 변경과 마이그레이션 | 없음 (정적 웹, 데이터는 `web/data/sample.ts`이고 바뀌지 않음. 요청은 메모리에만 둠) |
| 환경변수와 설정값 추가 · 변경 | 없음 (`vercel.json`, `package.json`, 빌드 설정 변경 없음) |
| API 변경 중 기존 호출자에게 영향이 있는 것 | 없음 (API 없음). 다만 화면 내부 공통 함수가 새로 생겼다: `web/lib/requests.ts` `createRequest`(R15). 뒤에 오는 스펙이 이 인자 형태를 쓴다(사람이 결정할 항목 1). 화면 동작으로는 `#/vault/<id>`가 빈 자리 대신 Vault Detail을 그리고, `.page-head .sub` 줄바꿈 규칙이 모든 화면 머리 아래 줄에 적용된다(AC64, 현재 데이터에서 다른 화면 표시는 같다고 정합 체크가 적음) |
| 외부 서비스 연동 변경 | 없음 |
| 의존성 추가 · 버전 변경 | 없음 (`package.json`, `package-lock.json` 변경 없음) |

## 배포 전 체크리스트

- [ ] 변이 점수 관문 미달(81.49% < 90)에 대해 사람이 사유를 MR에 적고 승인했다(또는 미달을 해결했다)
- [ ] 사람이 결정할 항목 1~3을 확인했다(특히 1의 `createRequest` 인자 형태를 뒤 스펙의 공통 규칙으로 받아들일지)
- [ ] Q36~Q47의 "현재 구현대로 (테스트 판단: Claude)" 답, 특히 Q36(Infinity 요청)과 Q45(공통 CSS 규칙)를 받아들인다
- [ ] main을 sdd/EARN-004에 병합한 뒤(또는 병합 결과에서) `npm test`, `npm run lint`, `npm run e2e`가 통과한다
- [ ] `web/dist/`가 커밋에 들어가지 않았다(`git diff main...HEAD --stat`에 없음, 확인함)
- [ ] 스펙 검토가 놓친 것 6줄을 `specs/_review-checklist.md`에 더할지 정했다

## 배포 후 확인 항목

배포 주소: https://sdd-simple-test.vercel.app/

1. `#/earn` Earn 목록에서 볼트 행(New deposits, Exposed 칸 밖)을 누른다 → `#/vault/VLT-001` 같은 주소로 가고 H1이 볼트 이름(예: "Hanwha Earn Vault")이다. "Not built yet."이 보이면 안 된다.
2. `#/vault/VLT-001` → 머리 아래 줄에 주소(고정폭)와 최소 예치, 버튼 Export CSV · Edit · Exposed · New deposits가 보이고, Overview 탭의 요약 다섯 칸(TVL, Available liquidity, APY, Depositors, Vault gate)과 배분 표가 보인다.
3. Depositors 탭을 누른다 → 주소가 `#/vault/VLT-001?tab=Depositors`가 되고, 검색 칸에 글자를 넣거나 On hold 필터를 바꾸면 표와 제목 건수가 바뀐다. Accrued yield가 "+3,912.30"처럼 천 단위 구분과 부호, 색으로 보인다.
4. `#/vault/VLT-001?tab=History` → Overview로 고쳐진다.
5. `#/vault/없는ID` → not found 안내가 보인다.
6. Edit → 모달에서 Display Name, Min Deposit을 바꾸고 Submit → 토스트가 보이고, 화면에 Pending 잠금 배너가 생기며 Edit이 비활성이 된다. 감사 기록 패널을 열면 "Request created · …" 기록이 있다. Approvals 화면에서 요청이 보이는지도 확인한다.
7. Min Deposit에 "abc", "0"을 넣고 Submit → "Enter a positive amount"로 거절되고 모달이 유지된다.
8. Export CSV → 토스트 "CSV exported"(파일은 내려받아지지 않는 것이 정상).
9. 브라우저 폭 400px, 라이트 · 다크 테마에서 머리의 긴 주소가 줄바꿈되고 본문 전체가 가로로 스크롤되지 않는다. 다른 화면(Dashboard, Earn 목록 등)의 머리 아래 줄도 전과 같게 보이는지 본다(AC64 공통 규칙).
10. 브라우저 콘솔에 오류가 없다.

새로 고침하면 만든 요청과 잠금이 사라지는 것은 정상이다(AC45).

## 롤백 방법

- DB, 설정, 의존성 변경이 없으므로 코드만 되돌리면 된다.
- main에서 이 스펙의 병합 커밋을 되돌린다: `git revert -m 1 <병합 커밋>`. 그 뒤 `deploy` 브랜치를 되돌린 main과 같은 커밋으로 올리면 Vercel이 다시 배포한다(push는 `/sdd-cloud` 지휘자 또는 사람이 한다).
- 더 빠른 방법: Vercel 대시보드에서 직전 배포를 Promote(Instant Rollback)한다. 이때 `deploy` 브랜치는 그대로이므로 다음 push 전에 위 revert를 해 둔다.
- 되돌리면 `#/vault/<id>`가 FND-001 빈 자리("Not built yet.")로 돌아간다. 되돌린 뒤에는 이번에 고친 기존 E2E 단언 3개 파일(`e2e/earn-001.test.ts`, `e2e/fnd-001.test.ts`, `e2e/fnd-001-change.test.ts`)도 함께 되돌아가므로 테스트는 맞는다.

## MR 설명 초안

```
[EARN-004] Earn › Vault Detail — Overview · Depositors

## 요약
Earn 목록에서 볼트를 누르면 열리던 빈 자리를 Vault Detail 화면으로 채운다.
- 머리(이름, 상태 · Exposed 배지, 주소 · 최소 예치, Export CSV · Edit · Exposed · New deposits 버튼), In Review 요청이 있을 때 Edit 잠금과 배너
- Overview 탭: 요약 다섯 칸, 마켓별 배분 표
- Depositors 탭: 요약, 검색 · On hold 필터, 예치자 표(Accrued yield 십진 계산)
- Edit vault 모달: 입력 검증 뒤 승인 요청(vault_change) 생성, 토스트 · 감사 기록
- 공통 요청 생성 함수 web/lib/requests.ts 추가(R15)

스펙: specs/EARN-004/spec.md (AC 65개, 예시 47행)

## 변경 파일
- web/app.ts, web/lib/requests.ts(새), web/lib/vault.ts(새), web/views/vault.ts(새), web/styles.css
- 테스트: test/earn-004*.test.ts 4개, e2e/earn-004*.test.ts 3개
- 기존 E2E 단언 수정(빈 자리 → Vault Detail): e2e/earn-001.test.ts, e2e/fnd-001.test.ts, e2e/fnd-001-change.test.ts

## 검증
- npm test 421/421, npm run lint 통과, npm run typecheck 통과, npm run e2e 306/306
- 추적 검사 112개 누락 0, 변이 분류 가 0 · 나 0
- 변이 점수 81.49% (기준 90 미달): 살아남은 77건 중 73건이 web/app.ts DOM 코드로
  단위 테스트가 닿지 않음. 그중 60건은 E2E가 잡는 것을 확인. lib · views만은 98.8%.
  → 머지 전에 사람이 이 사유로 승인할지 정해야 한다.

## 배포 영향
DB · 환경변수 · API · 외부 연동 · 의존성 변경 없음.
.page-head .sub{overflow-wrap:anywhere}가 모든 화면 머리 아래 줄에 적용된다(AC64).

## 리뷰어가 볼 것
- createRequest 인자 형태(뒤 스펙이 따르게 됨)
- Q36~Q47은 "현재 구현대로 (테스트 판단: Claude)" 답이다. 특히 Q36(아주 큰 Min Deposit → payload Infinity)
- 머리를 공통 pageHead 대신 headHtml로 직접 그림(공통 부품이 고정폭 주소를 못 받음)

자세한 내용: specs/EARN-004/release-notes.md

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018M6rXUS5aLP5gZtPETNmJZ
```
