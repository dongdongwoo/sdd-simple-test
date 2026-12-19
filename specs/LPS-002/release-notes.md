# LPS-002 릴리스 노트: Liquidity Providers › Register LP (Modal)

- 브랜치: `sdd/LPS-002` (기준 브랜치 `main`)
- 스펙: specs/LPS-002/spec.md (상태: 승인, 요구사항 15개, AC 49개, 예시 19행, 질문 Q1~Q18 모두 답변 반영)
- 검증: verify-report.md 판정 PASS(회차 1, 보강 차수 1), 정합 체크: conformance-report.md 판정 PASS(회차 1, 보강 차수 1)

## 변경 요약

- Liquidity Providers 화면의 [+ Register LP] 버튼이 이제 "Register LP" 모달을 연다(이전에는 눌러도 아무 일이 없었다).
- 모달에서 Ops는 Investors에서 온보딩된 기관 하나를 고르고(`<inv> · <name>`), KYB와 Lending wallet을 읽기 전용으로 보고, 차입자에게 보일 이름(Shown to borrowers as, 최대 500자)을 정한다. 아래에 LP Console 로그인 계정은 기존 Admin 계정 관리에서 발급한다는 안내 문장이 보인다.
- [Submit for approval]은 KYB 미완료, 지갑 없음, 빈 표시 이름이면 비활성이고 버튼 옆에 이유 글자 하나("KYB not completed" → "No lending wallet" → "Display name required" 순서)를 보인다.
- 제출하면 Compliance Officer가 검토할 `lp_register` 승인 요청이 한 건 생긴다(예: REQ-L-0013, 토스트 "REQ-L-0013 created — waiting in Approvals › Lending"). 표시 이름은 줄바꿈(`\r\n`, `\r`, `\n` 각각)을 공백 하나로 바꾸고 앞뒤 공백을 지워 저장한다. 빠르게 두 번 눌러도 요청은 한 건이다.
- 후보 기관이 없으면 "No results"를 보이고 제출할 수 없다.
- 요청 · 감사 기록은 지금처럼 메모리에만 있어 새로 고침하면 예시 데이터로 돌아간다. 승인 후 LP 목록 반영은 기존 APR-002 코드가 한다.

## 변경 범위

제품 코드
- `web/lib/registerLp.ts` (새 파일): 후보 라벨, 비활성 사유 판정, 표시 이름 정규화, 요청 생성
- `web/views/registerLp.ts` (새 파일): 모달 본문과 버튼 줄 HTML
- `web/app.ts`: [+ Register LP] 동작 연결(`() => undefined` → `onRegisterLp()`), 모달 열기 · 기관 변경 · 입력 · IME 조합 끝 처리, 버튼 줄 다시 그리기와 포커스
- `web/styles.css`: `.rl-fields`, `.rl-notice`, `.rl-empty`, `#rl-foot` 규칙 추가

테스트
- 추가: `test/lps-002.test.ts`, `test/lps-002-verify.test.ts`, `test/lps-002-change.test.ts`, `test/lps-002-verify-2.test.ts`, `e2e/lps-002.test.ts`, `e2e/lps-002-verify.test.ts`, `e2e/lps-002-change.test.ts`, `e2e/lps-002-verify-2.test.ts`
- 수정: `e2e/lps-001.test.ts` "AC28" (버튼을 눌렀을 때 열리는 모달 수 기대값 0 → 1. 이 스펙이 요구한 동작 변화)

문서: `specs/LPS-002/` (spec, 검토, 개발 노트, 검증 · 정합 리포트, 상태 파일)

`git diff main...HEAD --stat`: 21개 파일, 3073줄 추가, 4줄 삭제. `package.json`, `package-lock.json`, `vercel.json`, `web/data/`, `web/index.html`은 바뀌지 않았다.

## 테스트와 린트 재실행 결과

이번 릴리스 준비에서 `sdd/LPS-002` HEAD(297a458)로 직접 실행했다.

| 명령 | 결과 |
|---|---|
| `npm test` | 통과 (1471개 중 1471 통과, 실패 0) |
| `npm run lint` | 통과 (`tsc --noEmit`, 종료 코드 0) |
| `npm run e2e` | 통과 (801개 중 801 통과, 실패 0. 빌드 포함) |

E2E 실행 중 Chrome의 업데이트 확인 연결(redirector.gvt1.com)이 프록시에서 막혔지만 테스트 결과에는 영향이 없었다.

## 릴리스 관문

지휘자가 전달한 관문 결과를 그대로 옮긴다.

> 테스트 통과(1471/1471, 지휘자 직접 실행), E2E 통과(801/801, 지휘자 직접 실행), 추적 통과(추적 검사: 통과), 변이 분류 통과(가 0건, 나 0건, 다 28건), 변이 점수 미달(43.82%, 기준 90. web/app.ts 변이는 단위 테스트가 닿지 않아 살아남음으로 세며, 그중 74건은 E2E로 확인), 미결 0건(dev-notes의 남은 2건은 질문 수집에서 "더하지 않은 항목"으로 이유를 남김)

| 관문 | 값 | 통과 여부 |
|---|---|---|
| 테스트 | 1471/1471 | 통과 |
| E2E | 801/801 | 통과 |
| 추적 | 추적 검사: 통과 | 통과 |
| 변이 분류 | 가 0건, 나 0건, 다 28건 | 통과 |
| 변이 점수 | 43.82% (기준 90) | 미달 |
| 미결 | 0건 | 통과 |

변이 점수 참고(verify-report.md): `web/lib/registerLp.ts` 97.78%, `web/views/registerLp.ts` 97.14%, `web/app.ts` 0%(98건 모두 단위 테스트가 닿지 않음). app.ts 변이 중 74건은 E2E로 잡히는 것을 확인했고, 이를 잡음으로 치면 152/178 = 85.4%로 여전히 90에 못 미친다. 남은 "다" 28건은 실행되지 않는 방어 분기 등 결과가 같은 변이다(verify-report.md 품질 지적 1).

**관문 미달 상태다. 미달 항목을 해결하거나 사람이 사유를 적고 승인하기 전에는 머지하지 않는다.**

## 사람이 결정할 항목

1. 변이 점수 미달(43.82%)을 사유와 함께 승인할지, 보강을 요구할지 (위 릴리스 관문)
2. Q13~Q18 답이 모두 "테스트 판단: Claude"(CLAUDE.md "테스트 위임: 예")로 정해졌다. 사람이 확인하지 않은 답이므로 다음을 그대로 둘지 확인한다(spec-review-2.md "확인하지 못한 것"도 같은 점을 적었다).
   - Q13: 비활성 이유 문구 "No lending wallet" · "Display name required"와 KYB → 지갑 → 표시 이름 판정 순서. 공통 결정 D56(Q2 답)은 "제출을 막고 'KYB not completed'를 보인다"고 했는데 지갑 없음에는 다른 문구를 쓴다(spec-review.md 6-1, spec-review-2.md 6-2).
   - Q14: 후보 0건이면 [Submit for approval]은 비활성이지만 버튼 옆 이유 글자가 없고 "No results"가 대신한다. 공통 결정 D6 · FND-001 AC80("비활성 이유가 있으면 옆에 짧은 글자")과 다르다(spec-review.md 6-2, spec-review-2.md 6-1).
   - Q15: 후보 0건일 때 "Institution *" 라벨 · 도움말 · R5 안내 문장 표시(현재 구현대로)
   - Q16: 버튼 줄을 다시 그린 뒤 포커스 위치, 누르는 순간 판정에 막힌 제출 뒤 모달 유지(현재 구현대로)
   - Q17: `\r\n`, `\r`, `\n`을 각각 공백 하나로 바꾼다(현재 구현대로)
   - Q18: 화면 요소 id `rl-inst`, `rl-kyb`, `rl-wallet`, `rl-show`, `rl-cancel`, `rl-submit`, `rl-close`(현재 구현대로)
3. 구현에서 정한 사항(dev-notes.md). 지휘자 전달에 따르면 질문 수집에서 "더하지 않은 항목"으로 이유를 남겼다.
   - 선택 상자 `option`의 `value`를 선택지 글자(`<inv> · <name>`)와 같게 둔다. 글자가 같은 후보가 둘이면 첫 후보가 골라진다. 중복 `inv`는 입력 계약(5.1) 밖이고 지금 데이터에는 없다. 실제 백엔드 데이터로 바뀔 때 `inv`가 유일한지 확인 필요.
   - 제출 뒤 포커스는 FND-001 공통 처리(D5)대로 [+ Register LP]로 돌아간다. 이미 정해진 공통 결정과 같아 결정할 것은 없다.
4. 리포트 사이의 차이: verify-report.md "스펙 질문"은 위 3번의 두 항목을 적었고(둘째는 "질문이 아니다, 기록만"), conformance-report.md "스펙 질문"은 "없음"이다. 내용이 충돌하지는 않지만 두 리포트의 기재가 다르다.
5. 참고(결정 아님): AC23(승인 뒤 `lpList` 행)에서 APR-002의 `applyReq`는 R11의 6개 필드에 `users: []`를 더 넣는다. 검증 담당은 결함이 아니라고 판정했다.

## 스펙 검토가 놓친 것

개발 이후에 나온 항목(Q15~Q18, dev-notes "구현에서 정한 사항")을 spec-review.md · spec-review-2.md와 이전 검토 커밋(d3b50bf, 7155704)에 대 봤다.

| 항목 | 검토가 지적했는가 | 검토 관점 파일(specs/_review-checklist.md)에 더할 한 줄 제안 |
|---|---|---|
| Q16 앞부분: 버튼 줄을 다시 그린 뒤 키보드 포커스 위치 | 놓침. 검토는 막힌 제출 뒤 버튼을 다시 그리는지(4-2)와 모달 유지만 물었고, 다시 그린 뒤 포커스가 어디로 가는지는 묻지 않았다 | `| 부분 다시 그리기와 포커스 | 입력이나 판정 결과로 화면 일부(버튼 줄, 목록 행 등)를 새로 그릴 때, 그 안에 있던 키보드 포커스가 어디로 가는지(같은 요소, 가까운 입력 칸, 사라짐) | LPS-002 |` |
| dev-notes: 선택지 `value`가 표시 글자와 같아 글자가 같은 후보가 둘이면 첫 후보가 골라짐 | 놓침. 두 검토 모두 선택 상자의 값 식별 방식을 묻지 않았다 | `| 선택지의 식별 값 | 선택 컨트롤이 고른 항목을 무엇으로 찾는지(표시 글자, 고유 키, 순번)와, 표시 글자가 같은 항목이 둘 이상일 때 어느 것이 골라지는지 | LPS-002 |` |
| Q15: 후보 0건일 때 라벨 · 도움말 · 안내 문장 표시 | 지적함(spec-review.md · spec-review-2.md 4-1). 놓친 것 아님 | 없음 |
| Q16 뒷부분: 막힌 제출 뒤 모달 유지 · 비활성 다시 그림 | 지적함(4-2, spec-review-2.md 4-2 풀이). 놓친 것 아님 | 없음 |
| Q17: `\r\n` · `\r`의 줄바꿈 범위 | 지적함(7155704 검토 4-5 "`\r\n`을 공백 하나로 보는지 둘로 보는지"). 검토는 잡았으나 당시 답이 범위를 정하지 않아 개발 뒤 다시 질문이 되었다. 검토 관점 문제가 아니라 답변 반영 점검의 문제다 | 없음 |
| Q18: 화면 요소 id `[추정]` | 지적함(d3b50bf 검토 1-1). 놓친 것 아님 | 없음 |
| 제출 뒤 포커스 복귀 | FND-001 공통 결정(D5)이 정한 사항이라 검토 대상 아님 | 없음 |

파일은 고치지 않았다. 사람이 보고 더한다.

## 배포 영향

| 항목 | 영향 |
|---|---|
| DB 스키마 변경과 마이그레이션 | 없음 (DB가 없다. 요청 · 감사 기록은 메모리에만 있고 `web/data/sample.ts`는 바뀌지 않았다) |
| 환경변수와 설정값 추가 · 변경 | 없음 (`vercel.json`, `package.json`, 빌드 설정 변경 없음) |
| API 변경 중 기존 호출자에게 영향이 있는 것 | 없음 (서버 API가 없다). 화면 동작 변화는 있음: [+ Register LP]가 아무 일도 하지 않던 것에서 모달을 여는 것으로 바뀐다(LPS-001 E2E AC28 기대값을 맞춰 고침). 기존 `onChange` · `onInput` · `onCompositionEnd`에 `rl-` id와 `#modal-root`로 한정한 분기가 앞쪽에 더해졌다. 다른 화면 동작은 바뀌지 않는다고 정합 체크가 판정했고, 전체 E2E 801개가 통과했다 |
| 외부 서비스 연동 변경 | 없음 (체인 · 백엔드 호출 없음. 요청 생성은 기존 `newReq`를 그대로 쓴다) |
| 의존성 추가 · 버전 변경 | 없음 (`package.json`, `package-lock.json` 변경 없음) |

## 배포 전 체크리스트

- [ ] 변이 점수 관문 미달(43.82%, 기준 90)에 대해 보강하거나, 사람이 사유를 적고 승인했다
- [ ] "사람이 결정할 항목" 2번(Q13~Q18의 Claude 판단 답)을 사람이 확인했다. 특히 Q13(D56과 다른 지갑 없음 문구)과 Q14(D6 · FND-001 AC80과 다른 후보 0건 표시)
- [ ] main 최신과 충돌 없이 병합되는지 확인했다(브랜치에 main 병합 커밋이 여러 번 있다. 병합 뒤 `npm test`, `npm run lint`, `npm run e2e`를 main 기준으로 다시 통과)
- [ ] `web/dist/`가 커밋되지 않았는지 확인했다(빌드 결과)
- [ ] 배포는 `/sdd-cloud`가 main 병합 뒤 `deploy` 브랜치를 main과 같은 커밋으로 올려 Vercel이 한다. 서브에이전트는 push하지 않는다

## 배포 후 확인 항목

배포 주소: https://sdd-simple-test.vercel.app/

1. `https://sdd-simple-test.vercel.app/#/lps`를 열고 [+ Register LP]를 누른다 → 제목 "Register LP" 모달이 열리고, Institution은 "INV-L004 · Institution D", KYB "Completed · 2026-11-20", Lending wallet "0x9ab1…3f20", Shown to borrowers as "Institution D", 안내 문장 "LP Console login accounts for this institution are issued in the existing Admin account management, not here."가 보인다.
2. Institution을 KYB "In review"인 기관(Institution F)으로 바꾼다 → 표시 이름이 그 기관 이름으로 바뀌고 [Submit for approval]이 비활성, 옆에 "KYB not completed".
3. Institution D로 되돌리고 표시 이름을 지운다 → 비활성, 옆에 "Display name required". 다시 "Inst D Capital"을 입력하면 활성이 된다.
4. [Submit for approval]을 누른다 → 모달이 닫히고 토스트 "REQ-L-0013 created — waiting in Approvals › Lending"(새로 고침 직후 첫 제출 기준). Approvals › Lending에 요약 "Register LP · shown as Inst D Capital" 요청이 보인다.
5. [Cancel], [✕], Esc로 닫으면 요청이 생기지 않고 포커스가 [+ Register LP]로 돌아오는지 키보드로 확인한다.
6. 라이트 · 다크 테마와 폭 400px에서 모달이 깨지지 않고 본문이 가로로 스크롤되지 않는지 본다.
7. 다른 화면(Earn, Vault, Borrow의 필터 입력)이 전과 같이 동작하는지 한 번 본다(입력 이벤트 분기가 더해졌다).

후보 0건 · 지갑 없음 화면은 예시 데이터로 만들 수 없어 배포 화면에서는 확인할 수 없다(E2E가 번들을 바꿔 확인했다).

## 롤백 방법

- DB · 설정 · 의존성 변경이 없어 코드만 되돌리면 된다. 데이터 정리 작업은 없다(상태가 메모리에만 있다).
- 방법 1: main에서 이 스펙의 병합 커밋을 되돌리는 커밋(`git revert -m 1 <병합 커밋>`)을 만들고, `deploy` 브랜치를 그 커밋으로 올려 Vercel이 다시 배포하게 한다(사람 또는 `/sdd-cloud` 지휘자가 한다).
- 방법 2(빠른 복구): Vercel 대시보드에서 직전 배포를 다시 Production으로 올린다. 이후 main · `deploy`도 방법 1로 맞춘다.
- 되돌리면 [+ Register LP]는 다시 아무 일도 하지 않는다. LPS-001의 E2E "AC28"은 이 브랜치에서 모달 1개를 기대하도록 바뀌었으므로 되돌릴 때 함께 되돌아간다.

## MR 설명 초안

```
[LPS-002] Liquidity Providers › Register LP 모달

## 무엇이 바뀌나
- [+ Register LP]가 Register LP 모달을 연다.
- 기관 선택(Investors 온보딩 기관), KYB · Lending wallet 읽기 전용 표시, 차입자에게 보일 이름 입력(최대 500자).
- KYB 미완료 · 지갑 없음 · 빈 표시 이름이면 [Submit for approval] 비활성, 이유 글자 하나 표시.
- 제출 시 `lp_register` 승인 요청 한 건 생성(기존 newReq 사용). 표시 이름은 줄바꿈을 공백으로 바꾸고 앞뒤 공백을 지워 저장. 중복 제출 방지.
- 후보 기관이 없으면 "No results"와 비활성 버튼.

## 변경 파일
- 새 파일: web/lib/registerLp.ts, web/views/registerLp.ts
- 수정: web/app.ts(모달 연결 · 입력 처리), web/styles.css(모달 스타일)
- 테스트: test/lps-002*.test.ts 4개, e2e/lps-002*.test.ts 4개 추가, e2e/lps-001.test.ts AC28 기대값 수정

## 검증
- npm test 1471/1471, npm run lint 통과, npm run e2e 801/801 (릴리스 준비 때 재실행)
- 검증 리포트 PASS, 정합 체크 PASS, 추적 검사 통과
- 변이 점수 43.82% (기준 90) 미달: web/app.ts는 단위 테스트가 닿지 않아 0%로 셈(98건 중 74건은 E2E로 잡힘). lib 97.78%, views 97.14%
  → 관문 미달. 사람이 사유를 적고 승인하기 전에는 머지하지 않는다.

## 배포 영향
- DB · 환경변수 · 의존성 · 외부 연동 변경 없음. 롤백은 병합 커밋 revert 후 deploy 브랜치 갱신.

## 확인 요청
- Q13~Q18 답이 "테스트 판단: Claude"로 정해졌다. 특히 Q13(지갑 없음 문구가 D56과 다름), Q14(후보 0건일 때 이유 글자 없음, D6과 다름)를 확인해 주세요.

자세한 내용: specs/LPS-002/release-notes.md

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018M6rXViGgyLzmQQy4CFkn8
```
