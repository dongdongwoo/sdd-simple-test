# LST-003 릴리스 노트: Lending Settings › 승인 담보 추가 · 제거

- 스펙: specs/LST-003/spec.md (상태: 승인, 요구사항 14개, AC 54개)
- 브랜치: sdd/LST-003 (기준 브랜치 main)
- 검증: verify-report.md 판정 PASS(회차 1, 보강 차수 1), 정합 체크: conformance-report.md 판정 PASS(회차 1, 보강 차수 1)

## 변경 요약

- Lending Settings 화면의 [+ Add collateral] 버튼이 이제 "Add collateral" 모달을 연다(이전에는 아무 동작이 없었다). Collateral, Issuer type(Select… / DAP-issued / External), Issuer, Oracle, Max Borrow · Alert 1 · Alert 2 LTV %를 입력해 "Submit for approval"을 누르면 `collat_add` 승인 요청(REQ-L-xxxx)이 만들어지고 감사 기록이 남는다.
  - 입력 검사는 필수 칸 → 범위(0 초과 100 미만, Infinity 거절) → 순서(Max < Alert 1 < Alert 2) 차례로 하고 첫 사유만 토스트로 보인다. 검사에 걸리면 모달과 입력값이 그대로 남는다.
  - Issuer type이 DAP-issued면 Issuer 칸을 비우고 비활성으로 두며 옆에 "DAP-issued" 글자를 보인다. External이면 Issuer가 필수다.
- 승인 담보 행의 [Remove] 버튼이 "Remove <담보>" 모달을 연다. 저장 상태가 Active인 그 담보의 마켓 수를 경고 배너로 보이고, Reason(필수, 여러 줄)을 받아 `collat_remove` 승인 요청을 만든다. 제출 뒤 그 행은 "Removal pending"이 된다.
- 승인(APR-002 화면)되면 새 담보가 표 맨 뒤에 Approved로 더해지거나, 제거 대상 담보가 Removed가 되고 그 담보의 Active 마켓이 New Borrow Blocked ON이 된다. 이 반영 코드는 기존 APR-002 · LST-001 구현이며 이번에 바꾸지 않았다.
- 요청 · 감사 기록은 지금처럼 메모리에만 있고 새로 고침하면 예시 데이터 초기값으로 돌아간다.

## 변경 범위

제품 코드
- web/app.ts: 두 모달 열기 · 닫기, Issuer type 변경 처리, 제출 처리(+116/-일부). `LST_ACTIONS.addCollat` · `remove`의 빈 동작을 모달 열기로 바꿈
- web/lib/collateral.ts (새 파일): 입력 검사, 요청 생성, 영향 마켓 수, 문구
- web/views/collateral.ts (새 파일): 두 모달 본문 HTML
- web/styles.css: 모달 입력 칸 배치와 배너 줄바꿈 규칙 9줄 추가

테스트
- test/lst-003.test.ts, test/lst-003-verify.test.ts, test/lst-003-change.test.ts, test/lst-003-verify-2.test.ts (새 파일)
- e2e/lst-003.test.ts, e2e/lst-003-verify.test.ts, e2e/lst-003-change.test.ts, e2e/lst-003-verify-2.test.ts (새 파일)
- e2e/lst-001.test.ts: "세 버튼은 ... 대상 스펙 구현 전에는 아무 동작이 없다" 테스트를 지움(LST-003이 그 동작을 바꾸므로). 키보드 조작 확인은 LST-003 E2E가 대신한다

문서: specs/LST-003/ 아래 스펙, 검토, 검증, 정합 체크 리포트

## 테스트와 린트 재실행 결과

이번 릴리스 준비에서 sdd/LST-003 HEAD(32d33bc)로 다시 실행했다.

| 명령 | 결과 |
|---|---|
| `npm test` | 통과(1587개, 실패 0) |
| `npm run lint` (`tsc --noEmit`) | 통과(오류 없음) |

E2E(`npm run e2e`)와 변이 테스트는 이번에 다시 돌리지 않았다. 결과는 아래 관문 결과(지휘자 전달)와 verify-report.md를 따른다.

## 릴리스 관문

지휘자가 전달한 관문 결과를 그대로 옮긴다.

> 테스트 통과(1587개, 실패 0) / E2E 통과(896개, 실패 0) / 추적 통과 / 변이 분류 통과(가 0, 나 0, 다 29, E2E로 확인 64) / 변이 점수 미달(65.04%, 기준 90. 단위 테스트가 닿지 않는 web/app.ts 변이 92개 때문이며 lib/collateral.ts 100%, views/collateral.ts 51/52) / 미결 0건(제출 버튼 disabled 항목은 질문 수집 때 화면 결과가 바뀌지 않는 내부 처리로 제외)

| 관문 | 값 | 통과 여부 |
|---|---|---|
| 테스트 | 1587개, 실패 0 | 통과 |
| E2E | 896개, 실패 0 | 통과 |
| 추적 | - | 통과 |
| 변이 분류 | 가 0, 나 0, 다 29, E2E로 확인 64 | 통과 |
| 변이 점수 | 65.04% (기준 90) | 미달 |
| 미결 | 0건 | 통과 |

변이 점수 미달 내용: 단위 테스트가 닿지 않는 web/app.ts(DOM 처리)의 변이 92개가 점수를 낮췄다. 그중 64개는 E2E로 잡힘을 확인했고 29개는 "다"(결과가 같은 변이, 방어 분기 등)로 분류됐다. 계산 코드 web/lib/collateral.ts는 100%, web/views/collateral.ts는 51/52(남은 1개는 등가 변이)다.

**관문 미달 상태다. 미달 항목을 해결하거나 사람이 사유를 적고 승인하기 전에는 머지하지 않는다.**

## 사람이 결정할 항목

1. 제출 버튼 `disabled` 처리 (출처: dev-notes.md "구현에서 정한 사항", verify-report.md 스펙 질문 1 · 품질 지적 2)
   - 구현: 요청을 만든 첫 누름에서 제출 버튼을 `disabled`로 두고 바로 모달을 닫는다. 다른 요청 모달(LPS-001 · LPS-002)과 같은 방식이다. 스펙 6장 "연달아 누름"의 결과(요청 1건)는 스펙대로이고, 버튼 `disabled` 자체는 스펙이 정하지 않았다. 모달 DOM을 바로 지우므로 `disabled`는 실제 효과가 없다.
   - 두 리포트가 다르다: verify-report.md는 이 항목을 스펙 질문으로 남겼고, conformance-report.md는 "스펙 질문: 없음"이다. 관문 결과는 "질문 수집 때 화면 결과가 바뀌지 않는 내부 처리로 제외"로 미결에서 뺐다. 이대로 두는 데 동의하는지 확인한다.

참고(스펙 검토에서 넘어온 것, 개발 이후 항목은 아님): spec-review.md 6-5와 spec-review-2.md 6-1 · 6-2는 Q19(3) 답 안의 두 문장이 다른 결과를 낸다고 지적했다. 스펙(R14, AC48, AC49, EX38, EX39)은 기존 구현을 따라, 같은 이름의 첫 원소가 이미 Removed이면 그 이름의 제거 요청은 승인할 수 없고(토스트 "Changed by another action. Try again.") 반려될 때까지 같은 이름 행 모두가 "Removal pending"으로 보인다. 스펙 0절은 "사람이 다시 볼 질문: Q19"라고 적었다. 7장 Q19에 "[답 변경]" 표시가 있어 다시 답한 것으로 보이지만, 이 동작을 사람이 받아들였는지는 확인 필요.

## 스펙 검토가 놓친 것

개발 이후 나온 질문 Q20~Q24와 위 1번 항목을 스펙 검토 리포트(spec-review.md, spec-review-2.md)와 대조했다. Q20(Select… 다시 고름)은 spec-review.md 4-1, Q21(Reason IME 확정 Enter)은 spec-review.md 4-3이 이미 지적했으므로 놓친 것이 아니다(spec-review-2.md는 Q21을 "브라우저 기본 동작"으로 보고 지적하지 않았다). 나머지는 두 검토 모두 지적하지 않았다.

| 항목 | 개발 이후 나온 곳 | 검토 관점 파일에 더할 한 줄 (관점 / 대 볼 것) |
|---|---|---|
| Q22: Remove 모달이 열린 사이 대상 담보의 상태가 바뀐 경우 제출을 막는가 | dev-notes "구현에서 정한 사항" → AC52 | 열린 입력 화면의 대상 변경 / 모달이나 입력 화면이 열린 뒤 제출 전에 대상 데이터의 상태가 바뀌면 제출 때 다시 확인해 막는지, 그대로 요청을 만들고 뒤 단계에 맡기는지 |
| Q23: 입력 검사에 걸려 토스트를 보일 때 포커스 위치 | dev-notes "구현에서 정한 사항" → AC53, EX41 | 검사 실패 뒤 포커스 / 입력 검사에 걸려 안내를 보일 때 포커스를 누른 버튼에 두는지 처음 걸린 칸으로 옮기는지, 그 칸을 어떻게 표시하는지 |
| Q24: 비활성 칸 옆 짧은 사유 글자("DAP-issued")의 표시 모양 | dev-notes "구현에서 정한 사항" → AC54 | 비활성 사유 글자의 모양 / 비활성 컨트롤 옆에 보이는 사유 글자가 다른 화면의 같은 종류 글자와 같은 스타일 · 대비를 쓰는지 |
| 제출 버튼 `disabled`(사람이 결정할 항목 1) | dev-notes "구현에서 정한 사항", verify-report 스펙 질문 1 | 연달아 누름의 처리 방식 / 연달아 누름에서 결과(요청 수)뿐 아니라 막는 방법(버튼 비활성, 화면 닫기, 처리 중 표시)과 그 동안 보이는 상태를 정했는지 |

`specs/_review-checklist.md`는 이 문서에서 고치지 않았다. 사람이 보고 더한다.

## 배포 영향

| 항목 | 영향 |
|---|---|
| DB 스키마 변경과 마이그레이션 | 없음. 정적 웹이고 데이터는 메모리의 예시 데이터(`web/data/sample.ts`, 변경 없음)뿐이다 |
| 환경변수와 설정값 추가 · 변경 | 없음. `vercel.json`, `package.json` 변경 없음 |
| API 변경 중 기존 호출자에게 영향이 있는 것 | 없음. 서버 API가 없다. 화면 안 내부 동작으로는 [+ Add collateral] · [Remove]가 아무 동작 없음에서 모달 열기로 바뀌었고(스펙 R1 · R5), 요청 종류 `collat_add` · `collat_remove`는 APR-002가 이미 처리하던 형식 그대로다 |
| 외부 서비스 연동 변경 | 없음. 새 코드에 `fetch` 등 외부 호출이 없다 |
| 의존성 추가 · 버전 변경 | 없음. `package.json` · `package-lock.json` 변경 없음 |

## 배포 전 체크리스트

- [ ] 변이 점수 관문 미달(65.04%, 기준 90)에 대해 사람이 사유를 적고 승인했다(또는 미달을 해결했다)
- [ ] 사람이 결정할 항목 1(제출 버튼 `disabled`)에 동의했다
- [ ] Q19(3) 같은 이름 담보 제거 동작(AC49 · EX39)을 받아들였는지 확인했다
- [ ] main에 병합한 커밋에서 `npm test`, `npm run lint`, `npm run e2e`가 통과한다(병합 뒤 main 기준으로 다시 확인)
- [ ] `deploy` 브랜치를 main과 같은 커밋으로 올리는 것은 `/sdd-cloud` 지휘자(또는 사람)가 한다. 서브에이전트는 push하지 않는다

## 배포 후 확인 항목

배포 주소 https://sdd-simple-test.vercel.app/ 에서 확인한다. 새로 고침하면 데이터가 초기값으로 돌아가므로 한 번에 이어서 확인한다.

1. Lending Settings 화면에서 [+ Add collateral]을 누르면 "Add collateral" 모달이 열리고 첫 입력 칸에 포커스가 간다. Issuer type 첫 선택지가 "Select…"이다.
2. Issuer type을 DAP-issued로 바꾸면 Issuer 칸이 비고 비활성이 되며 옆에 "DAP-issued"가 보인다. External이면 Issuer에 필수 표시가 붙는다.
3. 빈 칸으로 제출하면 토스트 "Fill in all required fields", LTV 40/35/45처럼 순서가 틀리면 "Steps must increase: Max < Alert 1 < Alert 2", 100 이상이면 "LTV steps must be above 0% and below 100%"가 보이고 모달이 남는다.
4. 올바른 값(예: 스펙 EX1)으로 제출하면 모달이 닫히고 승인 요청 목록 맨 앞에 `collat_add` 요청(REQ-L-0013)이 생긴다.
5. ACRED 행의 [Remove]를 누르면 "Remove ACRED" 모달과 배너 "On approval, 4 market(s) using ACRED switch to New Borrow Blocked. Existing positions stay."가 보인다(EX7). Reason을 비우고 제출하면 "Enter a reason", 입력하고 제출하면 그 행이 "Removal pending"이 되고 포커스가 [+ Add collateral]로 간다.
6. 승인 화면(APR-002)에서 다른 역할로 두 요청을 승인하면, 새 담보가 승인 담보 표 맨 뒤에 Approved로 보이고 ACRED가 Removed가 되며 ACRED의 Active 마켓이 New Borrow Blocked ON이 된다.
7. 라이트 · 다크 테마와 폭 400px에서 모달 배너가 줄바꿈되어 본문이 가로로 스크롤되지 않는다.

## 롤백 방법

- DB · 설정 변경이 없으므로 코드만 되돌리면 된다.
- main에서 LST-003 병합 커밋을 `git revert -m 1 <병합 커밋>`으로 되돌리고, `deploy` 브랜치를 그 커밋으로 올리면 Vercel이 다시 배포한다(push는 지휘자나 사람이 한다).
- 급하면 Vercel 대시보드에서 이전 배포를 다시 올리는 방법도 있다(이 레포에서 해 본 기록은 없어 확인 필요).
- 요청 · 감사 기록은 메모리에만 있어 되돌릴 데이터가 없다.

## MR 설명 초안

```
[LST-003] Lending Settings: 승인 담보 추가 · 제거 모달

## 무엇이 바뀌나
- Lending Settings의 [+ Add collateral]이 "Add collateral" 모달을 연다. 입력 검사(필수 칸 → 범위 → 순서)를 통과하면 `collat_add` 승인 요청을 만든다. Issuer type이 DAP-issued면 Issuer 칸을 비우고 비활성으로 두며, External이면 Issuer가 필수다.
- 승인 담보 행의 [Remove]가 "Remove <담보>" 모달을 연다. 영향받는 Active 마켓 수를 배너로 보이고, Reason을 받아 `collat_remove` 승인 요청을 만든다. 제출 뒤 그 행은 Removal pending이 된다.
- 승인 뒤 반영은 기존 APR-002 · LST-001 코드를 그대로 쓴다.

## 변경 파일
- web/app.ts, web/lib/collateral.ts(새 파일), web/views/collateral.ts(새 파일), web/styles.css
- 테스트: test/lst-003*.test.ts 4개, e2e/lst-003*.test.ts 4개(새 파일). e2e/lst-001.test.ts에서 "버튼 동작 없음" 테스트 1개를 지움

## 검증
- npm test 1587/1587, npm run lint 통과, npm run e2e 896/896
- 검증 PASS, 정합 체크 PASS
- 변이 점수 65.04%(기준 90) 미달: web/app.ts의 DOM 처리 변이 92개는 단위 테스트가 닿지 않는다(E2E로 확인 64, 등가 · 방어 분기 29). lib/collateral.ts 100%, views/collateral.ts 51/52

## 배포 영향
- DB · 환경변수 · API · 외부 연동 · 의존성 변경 없음

## 승인 전에 볼 것
- 변이 점수 관문 미달에 대한 승인 사유
- 제출 버튼 disabled 처리(스펙에 없는 구현 결정, 화면 결과는 같음)
- Q19(3) 같은 이름 담보의 제거 승인 동작(AC49 · EX39)

자세한 내용: specs/LST-003/release-notes.md

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018M6rXWSoHbaPd47h8dMb7o
```
