# EARN-003 릴리스 노트: Earn › Register vault (Modal)

- 스펙: specs/EARN-003/spec.md (상태: 승인, 요구사항 14개, AC 49개, 예시 30행, 질문 Q1~Q35 모두 답변 반영)
- 브랜치: sdd/EARN-003 (기준 main)
- 검증: verify-report.md 판정 PASS(회차 1, 차수 1), conformance-report.md 판정 PASS(회차 1, 차수 1)

## 변경 요약

- Earn 화면의 [+ Register vault]를 누르면 Register vault 모달이 열린다. 전에는 눌러도 아무 일이 없었다(EARN-001 AC27의 빈 동작을 채움).
- 모달에서 Vault address를 넣고 [Read from chain]을 누르면 모의 체인 데이터(`CHAIN`)에서 앞 6자를 대소문자 구분 없이 대조해 읽는다.
  - 성공: 주소 칸이 체인 키 전체로 바뀌고 성공 배너(게이트 표시 포함)와 Display Name, Min Deposit(초기값 `globals.minLend`), Expose on approval(On/Off) 칸이 나온다.
  - 실패: 실패 배너가 나오고 [Submit for approval]은 비활성이며 왼쪽에 "Read from chain first"가 보인다.
  - 읽은 뒤 주소를 고치면 읽기 결과가 바로 지워진다.
- [Submit for approval]은 Display Name(비었거나 공백뿐이면 거절)과 Min Deposit(형식·0 초과 검사)을 검사한다. 통과하면 `vault_register` 승인 요청과 감사 기록을 만들고 토스트를 띄운 뒤 모달을 닫는다. Vault 목록은 바로 바뀌지 않고 APR-002 승인 뒤에 새 볼트가 나온다.
- 승인 반영(APR-002) 때 `payload.vg`가 null이면 새 볼트의 `vg`도 null로 둔다(전에는 문자열로 바뀔 수 있었다). Earn 화면에서는 "not set"으로 보인다.
- 2단계 요소(자동 확인 표, 그 결과에 따른 비활성)는 만들지 않았다.

## 변경 범위

`git diff main...HEAD --stat`: 22개 파일, 3153줄 추가, 11줄 삭제

제품 코드
- web/lib/registerVault.ts (신규): 주소 대조, 체인 읽기, 배너 문구, `alloc` 변환, 요청 생성 검사
- web/views/registerVault.ts (신규): 모달 본문, 읽기 결과, 버튼 줄 HTML
- web/app.ts: Register vault 모달 상태와 동작(열기, 읽기, 주소 입력, 제출), `onInput`의 `va` 분기
- web/views/earn.ts: [+ Register vault]에 `data-action="earn-register"` 연결
- web/lib/review.ts: APR-002 `applyRequest`의 `vault_register` `vg` 한 줄과 `RvVault.vg` 타입(`string | null`)
- web/styles.css: `.rv-addr`, `.rv-result`, `.rv-banner`, `.rv-fields`, `.modal .mf .why`

테스트
- 신규: test/earn-003.test.ts, test/earn-003-verify.test.ts, test/earn-003-change.test.ts, e2e/earn-003.test.ts, e2e/earn-003-verify.test.ts, e2e/earn-003-change.test.ts
- 수정: test/earn-001.test.ts, e2e/earn-001.test.ts (Q24가 허용한 "아무 일도 없다" 단언만 모달이 열리는 단언으로 바꿈)

문서
- specs/EARN-003/ 아래 spec.md, spec-review.md, spec-review-2.md, dev-notes.md, verify-report.md, conformance-report.md, build-state.md, slack-state.md

## 테스트와 린트 재실행 결과

릴리스 담당이 sdd/EARN-003 HEAD(8985359)에서 다시 실행했다.

| 명령 | 결과 |
|---|---|
| `npm test` | 1256개 통과, 실패 0 |
| `npm run lint` (`tsc --noEmit`) | 통과 (오류 없음) |

E2E와 변이 테스트는 이번에 다시 실행하지 않았다(CLAUDE.md의 테스트·린트 명령만 재실행 대상). 아래 관문 결과의 지휘자 실행 값을 따른다.

## 릴리스 관문

지휘자가 넘긴 관문 결과를 그대로 옮긴다.

> 테스트 1256/1256 통과(지휘자 직접 실행), E2E 616/616 통과(직접 실행), 추적 검사 통과, 변이 분류 가 0·나 0(다 21, E2E로 확인 70), 변이 점수 93.97%(기준 90 통과), 미결 0건(dev-notes의 "Read from chain first" 위치는 AC31이 이미 정해 질문 수집에서 더하지 않음). 결과: 완료(관문 통과)

| 관문 | 값 | 통과 여부 |
|---|---|---|
| 단위 테스트 | 1256/1256 (릴리스 담당 재실행도 1256/1256) | 통과 |
| E2E 테스트 | 616/616 | 통과 |
| 추적 검사 | 통과 | 통과 |
| 변이 분류 | 가 0, 나 0 (다 21, E2E로 확인 70) | 통과 |
| 변이 점수 | 93.97% (기준 90) | 통과 |
| 미결 질문 | 0건 | 통과 |

미달 관문은 없다.

## 사람이 결정할 항목

새로 결정할 미결 항목은 없다. 다만 아래는 사람이 직접 정한 답이 아니라 "테스트 위임"으로 Claude가 정한 답이어서, 머지 전에 훑어보기를 권한다.

1. 개발·검증 뒤 나온 Q27~Q35는 모두 "현재 구현대로 (테스트 판단: Claude)"로 답해 AC41~AC49에 반영했다.
   - Q27/AC41: 형식은 맞지만 JS 숫자 정밀도를 넘는 Min Deposit을 거절하지 않는다. "12345678901.123456"은 `payload.min` 12345678901.123455로, "1" 뒤에 0이 400개인 값은 `Infinity`("min ∞")로 요청에 들어간다.
   - Q28/AC42: 거절 토스트 뒤 세 칸의 입력값과 포커스를 그대로 둔다.
   - Q29/AC43: 주소 칸은 모달을 열 때 한 번만 그려 커서·선택·한글 조합이 끊기지 않는다.
   - Q30/AC44: `globals.minLend`가 소수 7자리 이상이면 초기값을 그대로 제출할 때 "Enter a positive amount"로 거절된다.
   - Q31/AC45: 모달을 열어도 화면 주소와 방문 기록은 그대로다.
   - Q32/AC46: 입력이 아닌 요소의 id는 `rv-read`, `rv-submit`, `rv-result`, `rv-foot`이다.
   - Q33/AC47: Expose on approval을 바꾸면 값만 바뀐다.
   - Q34/AC48: 주소 칸과 [Read from chain]은 한 줄에 두고, 세 입력 칸은 격자로 놓는다.
   - Q35/AC49: `alloc` 항목 끝의 괄호 꼬리는 앞뒤 공백과 관계없이 뗀다.
2. 앞 단계의 Q17~Q26도 "테스트 판단: Claude"다. spec-review.md "사람이 먼저 볼 것"이 기획 문서와 다른 답변 6건을 적었다. 그중 이번 배포의 동작에 닿는 것은 아래와 같다.
   - Q25: 이 스펙이 APR-002 승인 반영 코드(`vg` 한 줄)를 고친다. 기획 문서는 승인 반영을 APR-002 범위로 둔다.
   - Q24: [+ Register vault]와 모달의 연결을 이 스펙이 정하고, EARN-001 테스트 단언을 고쳤다. spec-review.md 5-1은 EARN-001 spec.md AC27("모달이 생기지 않는다") 문장이 그대로 남아 있다고 지적했다. EARN-001 스펙 문서를 고칠지는 확인 필요다(이번 diff에는 EARN-001 spec.md 변경이 없다).
   - Q19, Q20, Q21, Q22: "Read from chain first" 글자 추가, Min Deposit을 `type="text"`로 바꾸고 형식 검사와 천 단위 표기를 더함, 주소를 고치면 실패 배너를 바로 지움. 모두 프로토타입이나 1단계 화면과 다르다.
3. dev-notes.md "구현에서 정한 사항": "Read from chain first" 글자를 [Cancel]과 [Submit for approval] 사이(Submit 바로 왼쪽)에 둔다. verify-report.md는 AC31 "버튼 바로 왼쪽"과 같다고 보아 질문으로 올리지 않았다. 지휘자 관문 결과도 같은 판단이다. 결정할 것은 없다.
4. 두 리포트의 차이: 스펙 질문은 두 리포트 모두 "없음"이다. 판정이 서로 다른 곳은 없다. conformance-report.md만 참고 요청 2건을 적었다.
   - AC43의 한글 조합 입력은 저장소에 회귀 테스트가 없다. 정합 체크가 CDP로 직접 확인했고, 다음 회차가 있으면 테스트를 더하길 권한다.
   - AC29의 "이미 `vaults`에 있는 주소"를 직접 만드는 테스트가 없다. 코드로 확인했다.
   verify-report.md는 이 두 항목을 다루지 않았다.
5. 품질 지적(verify-report.md, 모두 "하", 수정 요구 아님): `readChain`의 실행되지 않는 방어 분기, `rvOpen`에서 모달이 닫혔을 때 rv를 비우는 분기, 쓰이지 않는 `RegisterOutcome.field`. 남겨 둘지 사람이 정한다.

## 스펙 검토가 놓친 것

개발 이후 나온 Q27~Q35를 spec-review.md, spec-review-2.md와 대조했다. Q27(spec-review-2 4-1), Q28(4-2), Q29(4-3, spec-review 4-4), Q30(4-4, spec-review 4-2), Q31(4-5)은 검토가 이미 지적했고, 답이 없는 채로 개발로 넘어갔다가 나중에 정해졌다. 검토가 지적하지 않은 항목은 아래 4건이다.

| 항목 | 나온 곳 | 검토 관점 파일(specs/_review-checklist.md)에 더할 한 줄 제안 |
|---|---|---|
| Q32/AC46: 입력이 아닌 요소(버튼, 결과 영역, 버튼 줄)의 고정 id | dev-notes 구현에서 정한 사항 | `\| 비입력 요소 id \| 테스트와 포커스 복원이 가리키는 버튼·결과 영역·버튼 줄 같은 비입력 요소의 고정 id를 스펙이 정했는지 \| EARN-003 \|` |
| Q33/AC47: 선택 상자 값을 바꿀 때 다른 동작(다시 그림, 안내)이 있는지 | 변이 "나"(views 56:78) | `\| 값 변경의 부수 동작 \| 선택 상자·체크박스처럼 값을 바꾸는 컨트롤마다 값 외에 다시 그림, 안내, 저장 같은 다른 동작이 있는지 없는지 \| EARN-003 \|` |
| Q34/AC48: 모달 안 배치(한 줄 배치, 결과·버튼 줄 위치, 입력 칸 격자) | 변이 "나"(views 53:5, 76:5, 79:5) | `\| 배치 \| 새 화면·모달의 요소 순서와 줄 배치(한 줄인지, 위아래인지, 격자인지)를 기획 덤프나 스펙이 정했는지 \| EARN-003 \|` |
| Q35/AC49: `alloc` 문자열 괄호 꼬리 앞뒤 공백 처리 | 정합 체크 스펙 질문 | `\| 문자열 변환 규칙의 변형 입력 \| 문자열을 나누거나 떼어 내는 규칙이 지금 데이터에 없는 변형(공백 유무, 중첩 괄호, 구분자 위치)에서 어떻게 되는지. "입력 계약"으로 넘기기 전에 규칙 문장이 그 변형을 덮는지 \| EARN-003 \|` |

참고: spec-review-2.md는 `alloc` 변형을 "해당 없음 (입력 계약)"으로 넘겼다. 위 마지막 줄은 이 판단을 다시 보게 하려는 것이다. 이 파일은 직접 고치지 않았다.

## 배포 영향

| 항목 | 영향 |
|---|---|
| DB 스키마 변경과 마이그레이션 | 없음. 백엔드와 DB가 없는 정적 웹이고 데이터는 메모리 상태다(AC36). `web/data/sample.ts`도 바뀌지 않았다 |
| 환경변수와 설정값 추가·변경 | 없음. package.json, vercel.json, 설정 파일 변경 없음 |
| API 변경 중 기존 호출자에게 영향이 있는 것 | 없음(외부 API 없음). 내부 영향은 있음: `RvVault.vg` 타입이 `string`에서 `string \| null`로 넓어졌고, `applyRequest`가 `payload.vg`가 null이면 null을 넣는다. 기존 테스트는 모두 통과한다 |
| 외부 서비스 연동 변경 | 없음. 체인 읽기는 `CHAIN` 모의 데이터 조회뿐이고 네트워크 호출을 더하지 않았다 |
| 의존성 추가·버전 변경 | 없음. package.json, package-lock.json 변경 없음 |

## 배포 전 체크리스트

- [ ] 위 "사람이 결정할 항목" 1~2의 Claude 판단 답변(Q17~Q35)을 사람이 훑어보고 받아들인다
- [ ] EARN-001 spec.md AC27 문장을 고칠지 정한다(확인 필요, 이번 diff에 없음)
- [ ] "스펙 검토가 놓친 것"의 제안 4줄을 specs/_review-checklist.md에 더할지 정한다
- [ ] sdd/EARN-003이 main 최신과 충돌 없이 합쳐지는지 확인한다(확인 필요, 릴리스 담당은 main 최신을 다시 가져오지 않았다)
- [ ] 머지 뒤 main에서 `npm test`, `npm run lint`, `npm run e2e`가 통과하는지 확인한다
- [ ] `npm run build`가 `web/dist/app.js`를 만드는지 확인한다(Vercel 빌드와 같은 명령인지는 확인 필요)

## 배포 후 확인 항목

배포 주소: https://sdd-simple-test.vercel.app/

1. Earn 화면(`#/earn`)에서 [+ Register vault]를 누른다. "Register vault" 모달이 열리고, 주소 칸(`va`)에 포커스가 있고, [Submit for approval]이 비활성이며 왼쪽에 "Read from chain first"가 보이는지 본다. 화면 주소가 `#/earn` 그대로인지 본다.
2. 주소 칸에 `0x9b2`를 넣고 [Read from chain]. 실패 배너가 나오고 Submit이 비활성인지 본다.
3. 주소 칸에 `0x9b2d`(`CHAIN`에 있는 키의 앞 6자)를 넣고 [Read from chain]. 주소 칸이 전체 키로 바뀌고 성공 배너, Display Name, Min Deposit(초기값 10000), Expose on approval(On)이 나오는지 본다.
4. Display Name을 비운 채 제출해 거절 토스트가 나오고 입력값이 그대로인지, Min Deposit에 `0`을 넣고 제출해 "Enter a positive amount"가 나오는지 본다.
5. Display Name을 넣고 제출한다. 토스트가 나오고 모달이 닫히며 포커스가 [+ Register vault]로 돌아오는지 본다. 승인 대기 목록(APR-002 화면)에 새 `vault_register` 요청이 맨 앞에 있는지 본다.
6. 승인 권한 역할로 그 요청을 승인한 뒤 Earn 목록에 새 볼트가 Active, TVL 0으로 나오는지 본다. 게이트가 없는 키(`vg` null)로 등록했다면 게이트가 "not set"으로 보이는지 본다.
7. 라이트·다크 테마와 폭 400px에서 모달이 깨지지 않는지, Escape로 닫히는지, 브라우저 콘솔에 오류가 없는지 본다.

## 롤백 방법

- 데이터와 설정 변경이 없어 코드만 되돌리면 된다.
- main에서 EARN-003 병합 커밋을 `git revert -m 1 <병합 커밋>`으로 되돌리고, `/sdd-cloud`가 정한 절차대로 `deploy` 브랜치를 되돌린 main과 같은 커밋으로 올리면 Vercel이 다시 배포한다.
- 급할 때는 Vercel 대시보드에서 직전 배포로 되돌릴 수 있다(Instant Rollback). 이 경우 `deploy` 브랜치와 배포 상태가 달라지므로 위 revert를 뒤따라 맞춘다.
- 되돌리면 [+ Register vault]는 다시 아무 동작도 하지 않고, APR-002 `vg` null 처리도 이전으로 돌아간다. 메모리 상태라 남는 데이터는 없다.

## MR 설명 초안

```
[EARN-003] Earn › Register vault 모달

## 무엇이 바뀌나
- Earn 화면의 [+ Register vault]가 Register vault 모달을 연다.
- 주소를 넣고 [Read from chain]으로 모의 체인(CHAIN)에서 볼트를 읽는다(앞 6자, 대소문자 무시).
- 읽기에 성공하면 Display Name, Min Deposit, Expose on approval을 넣고 [Submit for approval]로
  vault_register 승인 요청과 감사 기록을 만든다. Vault 목록은 APR-002 승인 뒤에 바뀐다.
- APR-002 승인 반영에서 payload.vg가 null이면 새 볼트의 vg도 null로 둔다(Q25, AC39).
- 2단계(자동 확인 표)는 포함하지 않는다.

## 변경 파일
- 신규: web/lib/registerVault.ts, web/views/registerVault.ts
- 수정: web/app.ts, web/views/earn.ts, web/lib/review.ts(vg 한 줄), web/styles.css
- 테스트: test/earn-003*.test.ts, e2e/earn-003*.test.ts 신규, earn-001 단위·E2E의 AC27 단언 수정(Q24)

## 검증
- npm test 1256/1256, npm run lint 통과, npm run e2e 616/616
- 변이 점수 93.97%(기준 90), 변이 분류 가 0·나 0
- 검증 리포트 PASS, 정합 체크 PASS, 미결 질문 0

## 배포 영향
- DB, 환경변수, 외부 API, 의존성 변경 없음. 정적 웹 코드만 바뀐다.

## 리뷰어가 볼 것
- Q17~Q35 답변은 테스트 위임으로 Claude가 정했다(specs/EARN-003/spec.md 7장).
- EARN-001 spec.md AC27 문장은 그대로다(고칠지 결정 필요).
- 자세한 내용: specs/EARN-003/release-notes.md

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018M6rXVzm7yc9n1Km2bNF2Q
```
