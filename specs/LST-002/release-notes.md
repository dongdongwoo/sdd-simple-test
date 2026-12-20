# LST-002 릴리스 노트: Lending Settings › Request change (Modal)

- 기준 브랜치: main (작업 브랜치 sdd/LST-002, main에 없는 커밋 없음. `git log HEAD..main` 결과 비어 있음)
- 스펙: specs/LST-002/spec.md (상태: 승인, AC 56개, 예시 39행, 미결 질문 31개 모두 답변)
- 검증 리포트: PASS(회차 1, 보강 차수 1), 정합 체크 리포트: PASS(회차 1, 보강 차수 1)

## 변경 요약

- Lending Settings 화면의 [Request change] 버튼이 이제 "Request change" 모달을 연다(LST-001 때는 아무 동작이 없었다).
- 모달에는 탭이 3개 있다. Collateral LTV steps(담보별 Max Borrow · Alert 1 · Alert 2), Fees(Borrower Fee, Lender Fee, Fee recipient), Minimums(Min Borrow, Min Lend). 열 때 현재 값으로 채워진다.
- 입력할 때마다 저장 검사 결과(LST-001 settingsCheck) 배너가 바뀐다. 빈 칸·읽을 수 없는 입력은 "Enter a value", USDC 소수 6자리 초과는 "Up to 6 decimal places"로 실패한다.
- 값이 바뀌었고, 검사를 통과했고, 같은 대상에 검토 중인 `settings` 요청이 없을 때만 Submit for approval을 누를 수 있다. 대상이 잠겨 있으면 승인 대기 배너를 보인다.
- 제출하면 승인 요청(`settings`) 1건이 만들어지고(대상, 요약, payload) 모달이 닫힌다. 설정 값과 Change history는 바뀌지 않는다(승인 처리는 APR-002).
- 제출 순간 데이터가 바뀌어 조건이 어긋나면 요청을 만들지 않고 "Changed by another action. Try again." 토스트를 보인다.
- 범위 밖: Borrow limits 탭, 영향 미리보기(2단계), 승인·반영(APR-002), 승인 담보 추가·제외(LST-003).

## 변경 범위

제품 코드
- `web/lib/requestChange.ts` (새 파일): 판정·요청 생성 계산(`rcEval`, `submitRc`, `initialForm`, `feeToValue`, `decimalCount`, `isBlankNum` 등)
- `web/views/requestChange.ts` (새 파일): 모달 본문 HTML(탭, 입력 칸, 잠금·검사 배너, 아래 버튼)
- `web/app.ts`: [Request change] 동작 등록 교체, 모달 탭·담보 변경·입력·제출 연결, `onChange`·`onInput`·`onCompositionEnd`에 모달 분기 추가(+115줄, -2줄)
- `web/styles.css`: 모달 배치 스타일 8줄

테스트
- 단위: `test/lst-002.test.ts`, `test/lst-002-change.test.ts`, `test/lst-002-verify.test.ts`, `test/lst-002-verify-change.test.ts`
- E2E: `e2e/lst-002.test.ts`, `e2e/lst-002-change.test.ts`, `e2e/lst-002-verify.test.ts`, `e2e/lst-002-verify-change.test.ts`
- 기존 테스트 수정: `e2e/lst-001.test.ts` "AC1 AC2 AC7 AC13"에서 "아무 동작 없는 버튼" 목록에서 [Request change]를 뺐다(이제 모달을 열기 때문. 정합 체크가 스펙대로라고 확인)

문서: `specs/LST-002/` 아래 spec.md, spec-review.md, spec-review-2.md, dev-notes.md, verify-report.md, conformance-report.md, build-state.md, slack-state.md

바뀌지 않은 것: `web/data/`, `web/index.html`, `web/lib/settings.ts`(settingsCheck), `package.json`, `package-lock.json`, `vercel.json`

## 테스트와 린트 재실행 결과

이 문서를 쓰며 레포 루트에서 다시 실행했다.

| 명령 | 결과 |
|---|---|
| `npm test` | 통과(1542개, 실패 0, 건너뜀 0) |
| `npm run lint` (`tsc --noEmit`) | 통과(종료 코드 0) |

E2E와 변이 테스트는 다시 실행하지 않았다. 값은 아래 관문 결과(검증 리포트와 같은 값)를 따른다.

## 릴리스 관문

| 관문 | 값 | 통과 여부 |
|---|---|---|
| 테스트 | 1542개, 실패 0 | 통과 |
| E2E | 853개, 실패 0 | 통과 |
| 추적 | 스펙 항목 95개, 누락 0 | 통과 |
| 변이 분류 | 가 0, 나 0, 다 46, E2E로 확인 100 | 통과 |
| 변이 점수 | 66.59% (기준 90) | **미달** |
| 미결 | 1건(숫자 칸 글자가 공백뿐일 때 빈 칸으로 보는지. 브라우저 숫자 칸에서는 생기지 않는 입력 계약 밖 항목이라 질문 수집을 건너뜀) | 1건 남음 |

관문 미달 상태다. 미달 항목을 해결하거나 사람이 사유를 적고 승인하기 전에는 머지하지 않는다.

미달 사유(검증 리포트 기준, 판단 자료)
- 변이 점수 66.59%는 단위 테스트가 닿지 않는 `web/app.ts`(DOM 연결 코드) 변이 137개가 모두 살아남아서다. 파일별로는 `web/lib/requestChange.ts` 96.43%(224개 중 216), `web/views/requestChange.ts` 98.68%(76개 중 75), `web/app.ts` 0%(137개 중 0)다.
- app.ts 137개 중 100개는 E2E가 잡는다고 분류됐고(검증 리포트 "E2E로 확인" 표), 37개는 실제 흐름에서 닿지 않는 방어 분기("다")로 분류됐다. 정합 체크가 "다" 46건을 코드에서 다시 확인했고 이의는 없다.
- 승인자가 확인할 것: lib·views만 보면 기준 90을 넘는다는 점과 app.ts는 E2E로만 확인된다는 점을 받아들일지, 아니면 app.ts의 변이를 E2E로 다시 재는 등의 보강을 요구할지.

## 사람이 결정할 항목

1. 숫자 칸 글자가 공백뿐일 때(예: `"  "`) 빈 칸("Enter a value")으로 볼지, `Number("  ")`대로 0으로 볼지
   - 출처: dev-notes.md "구현에서 정한 사항", verify-report.md 스펙 질문 1, conformance-report.md 스펙 질문 1. 두 리포트의 내용은 같다.
   - 현재 구현: 빈 칸으로 본다(`web/lib/requestChange.ts` `isBlankNum`의 `trim()`). 브라우저 숫자 칸(`type="number"`)은 이런 값을 주지 않아 지금 화면에서는 생기지 않는다. 나중에 다른 입력 경로(백엔드·API)가 생기면 영향이 있다.
   - 관문 결과의 "미결 1건"과 같은 항목이다. 질문 수집을 건너뛰었으므로 승인자가 현재 구현을 받아들일지 정해야 한다.
2. 제출 순간 거절할 때(AC23)도 성공 때와 같이 화면을 다시 그리고 모달을 닫은 뒤 포커스를 [Request change]로 돌린다
   - 출처: dev-notes.md "구현에서 정한 사항". 검증 리포트는 이 동작을 Q16 답("닫으면 연 버튼으로 포커스를 돌린다")이 정한다고 보고 스펙 질문으로 올리지 않았고 검증 E2E("AC42 Q16 …")로 고정했다. 정합 체크도 Q16을 충족으로 판정했다. 두 리포트 사이에 다른 점은 없다.
   - 확인만 하면 되는 항목이다.

## 스펙 검토가 놓친 것

| 항목 | 검토 관점 파일(specs/_review-checklist.md)에 더할 한 줄 제안 |
|---|---|
| 숫자 칸 값이 공백뿐인 글자일 때의 판정. 스펙 검토(spec-review.md, spec-review-2.md)는 Fee recipient의 "공백만"은 다뤘지만(A-8) 숫자 칸의 공백뿐인 값과 `Number("  ") === 0` 문제는 지적하지 않았고, 개발 중 구현에서 정한 사항으로 나왔다 | \| 숫자 입력의 빈 값 정의 \| 숫자로 읽는 입력에서 빈 글자·공백뿐인 글자·읽을 수 없는 글자가 각각 어떤 값으로 읽히는지(언어의 변환 함수가 0으로 바꾸는 경우 포함), 화면 컨트롤 밖의 입력 경로에서도 같은지 \| LST-002 \| |

제출 거절 뒤 포커스(위 결정 항목 2)는 스펙의 Q16 답이 이미 정하고 있어 놓친 것으로 보지 않았다. 파일은 고치지 않았다.

## 배포 영향

| 항목 | 영향 |
|---|---|
| DB 스키마 변경과 마이그레이션 | 없음(정적 웹, 스펙 5절 "API, DB 스키마, 컨트랙트 변경은 없다". `web/data/` 변경 없음) |
| 환경변수와 설정값 추가·변경 | 없음(`vercel.json` 변경 없음, 코드에 환경변수 참조 추가 없음) |
| API 변경 중 기존 호출자에게 영향이 있는 것 | 없음(API 없음). 화면 동작 변화: [Request change] 버튼이 아무 일도 하지 않던 것에서 모달을 여는 것으로 바뀜. 만들어지는 `settings` 요청의 형식(스펙 5.2)은 APR-001·APR-002의 요청 목록·승인 반영과 맞아야 한다 |
| 외부 서비스 연동 변경 | 없음(외부 호출 코드 없음, 정합 체크가 diff로 확인) |
| 의존성 추가·버전 변경 | 없음(`package.json`, `package-lock.json` 변경 없음) |

## 배포 전 체크리스트

- [ ] 변이 점수 관문 미달(66.59%)에 대해 사람이 사유를 적고 승인했거나, 보강을 마쳤다
- [ ] "사람이 결정할 항목" 1(공백뿐인 숫자 칸)의 현재 구현을 받아들일지 정했다
- [ ] 머지 직전 main이 sdd/LST-002 이후로 앞서 나가지 않았는지 다시 확인했다(이 문서를 쓸 때는 앞서 나간 커밋 없음). 앞서 나갔다면 병합 뒤 `npm test`, `npm run lint`, `npm run e2e`를 다시 돌렸다
- [ ] `web/dist/`가 커밋되지 않았는지 확인했다(빌드 결과는 Vercel이 만든다)
- [ ] main 병합 뒤 `deploy` 브랜치를 main과 같은 커밋으로 올리는 것은 `/sdd-cloud` 지휘자가 한다(서브에이전트는 push하지 않는다)

## 배포 후 확인 항목

배포 주소: https://sdd-simple-test.vercel.app/

1. Lending Settings 화면을 연다. [Request change]를 누르면 제목 "Request change" 모달이 뜨고, 탭이 Collateral LTV steps, Fees, Minimums 3개이며 "Borrow limits" 탭과 "Impact preview"가 없다.
2. Collateral LTV steps 탭: 선택 상자(`rca`)에 승인 담보가 있고, 잠기지 않은 첫 담보의 Max Borrow · Alert 1 · Alert 2가 채워져 있다. 처음에는 Submit for approval이 비활성이다.
3. Alert 2 값을 바꾸면 배너가 바로 바뀌고, 칸을 비우면 "Save check fails · Enter a value"가 나오고 Submit이 비활성이다.
4. 승인 대기 요청이 있는 대상(예시 데이터 REQ-L-0012가 In Review인 ACRED)을 고르면 승인 대기 배너가 보이고 Submit이 비활성이다.
5. Minimums 탭: Min Lend에 소수 7자리 값을 넣으면 "Save check fails · Up to 6 decimal places"가 나온다. 정상 값으로 바꿔 제출하면 토스트가 뜨고 모달이 닫히며, 요청 목록(Approvals › Lending)에 대상 "Minimums"의 `settings` 요청이 새로 보인다. Lending Settings의 현재 값과 Change history는 그대로다.
6. Fees 탭: Fee recipient에 등록 지갑 주소를 대소문자만 바꿔 넣고 칸을 벗어나면 등록 주소로 다시 채워진다.
7. Cancel, ✕, Esc로 닫으면 요청이 생기지 않고 포커스가 [Request change]로 돌아온다.
8. 라이트·다크 테마와 폭 400px에서 모달이 깨지지 않고 본문 전체가 가로로 스크롤되지 않는다. 브라우저 콘솔에 오류가 없다.

## 롤백 방법

- 정적 웹이고 DB·환경변수·의존성 변경이 없어 코드만 되돌리면 된다. 데이터 정리는 필요 없다(요청은 메모리에만 있고 새로 고침하면 사라진다).
- 방법 1: main에서 LST-002 병합 커밋을 `git revert -m 1 <병합 커밋>`으로 되돌리고, `deploy` 브랜치를 그 커밋으로 올린다(push 권한이 있는 사람 또는 지휘자가 한다).
- 방법 2: Vercel 대시보드에서 직전 배포(Production)로 되돌린다(Instant Rollback). 이후 `deploy` 브랜치도 방법 1로 맞춘다.
- 되돌리면 [Request change] 버튼은 LST-001 때처럼 아무 동작도 하지 않는 상태로 돌아간다. `e2e/lst-001.test.ts` 수정도 함께 되돌려진다.

## MR 설명 초안

```
[LST-002] Lending Settings › Request change 모달

## 무엇이 바뀌나
- Lending Settings의 [Request change]가 "Request change" 모달을 연다
- 탭 3개: Collateral LTV steps / Fees / Minimums. 현재 값으로 채우고, 입력마다 저장 검사(LST-001 settingsCheck) 배너를 갱신한다
- 변경 있음 · 검사 통과 · 같은 대상 승인 대기 없음일 때만 Submit for approval 가능. 제출 시 settings 승인 요청 1건 생성(설정 값·Change history는 그대로)
- 빈 칸·읽을 수 없는 숫자는 "Enter a value", USDC 소수 6자리 초과는 "Up to 6 decimal places"
- 범위 밖: Borrow limits 탭, 영향 미리보기(2단계), 승인 반영(APR-002)

## 변경 파일
- 새 파일: web/lib/requestChange.ts, web/views/requestChange.ts
- 수정: web/app.ts(모달 연결), web/styles.css(모달 배치)
- 테스트: test/lst-002*.test.ts, e2e/lst-002*.test.ts, e2e/lst-001.test.ts([Request change]를 "동작 없음" 목록에서 제외)

## 확인 결과
- npm test 1542/1542, npm run lint 통과, npm run e2e 853/853
- 추적: 스펙 항목 95개 누락 0
- 검증 리포트 PASS, 정합 체크 PASS

## 관문 미달 (승인 필요)
- 변이 점수 66.59% (기준 90). lib 96.43%, views 98.68%. app.ts(DOM 연결) 137개는 단위 테스트가 닿지 않음(E2E로 확인 100, 방어 분기 37)
- 미결 1건: 숫자 칸이 공백뿐일 때 빈 칸으로 볼지(현재 구현: 빈 칸. 브라우저 숫자 칸에서는 생기지 않음)

## 배포 영향
DB·환경변수·API·외부 연동·의존성 변경 없음. 정적 웹 코드만 바뀜.

자세한 내용: specs/LST-002/release-notes.md

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018M6rXWSoHbaPd47h8dMb7o
```
