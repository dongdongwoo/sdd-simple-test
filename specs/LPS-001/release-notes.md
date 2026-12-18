# LPS-001 릴리스 노트: Liquidity Providers › LP List — 목록 · 해제

- 스펙: specs/LPS-001/spec.md (상태: 승인, AC1~AC48)
- 기준 브랜치: `main`, 대상 브랜치: `sdd/LPS-001` (작성 시점 HEAD `eb06476`)
- 검증 리포트: specs/LPS-001/verify-report.md (PASS, 결함 0건)
- 정합 체크 리포트: specs/LPS-001/conformance-report.md (PASS)

## 변경 요약

관리자 화면 `#/lps`(메뉴 "Liquidity Providers")가 빈 자리에서 실제 LP List 화면으로 바뀐다.

- 머리: 제목, 설명, [Export CSV](토스트 "CSV exported"만 보임, 파일 생성 없음), [+ Register LP](누르면 아무 일도 없음, 모달은 LPS-002에서 생김)
- 요약 3칸(`.stats` 격자 한 줄): Approved LPs, Open offers, Lending (active). Lending은 lpList LP의 Active · Matured 공급 행 `sup`을 최소 단위 정수로 더한 뒤 한 번 반올림해 "USDC 4.00M"처럼 보인다
- LP 표 "LPs · n"(9열): LP, Shown to borrowers as, KYB, Wallet, Enter Gate(`st` 기준 Member / Removed), Open offers, Lending, Status 배지(Approved / Revoked / Revoke pending), 조작 열. 긴 값은 말줄임(LP · Shown 200px, KYB 120px, Wallet 160px)과 전체 값 `title`
- [Revoke](Approved이고 해제 대기가 아닌 LP만): 모달(제목 말줄임, 대여액 배너, 사유 칸 최대 500자) → [Submit for approval]로 `lp_revoke` 승인 요청과 감사 기록을 만든다. 빈 사유면 "Enter a reason" 토스트, 모달을 연 뒤 대상이 바뀌었으면 요청 없이 닫는다(AC33), 누르는 순간 조건을 잃었으면 모달 없이 다시 그린다(AC45)
- 승인 · 반려와 그 뒤의 LP 상태 변경은 이 스펙 범위 밖이다(기존 승인 화면의 `lp_revoke` 처리가 맡는다)
- 모든 결과는 메모리에만 있고 새로고침하면 초기 데이터로 돌아간다(AC38)

## 변경 범위

제품 코드
- `web/lib/lps.ts` (새 파일): 요약 · 대여액 계산(bigint 최소 단위), Revoke 가능 판정, 요청 생성 `submitRevoke`
- `web/views/lps.ts` (새 파일): `lpsHtml`, `revokeBody`
- `web/app.ts` (+67, 추가만): import 2줄, 파일 끝 "LPS-001" 절(`registerView('lps')`, 동작 등록, `focusAfterRevoke`). 기존 코드 수정 없음
- `web/styles.css` (+11, 추가만): `.lps-card`, `.lps-banner`, `.modal .mh h2.clip-1` 규칙

테스트
- 단위: `test/lps-001.test.ts`, `test/lps-001-change.test.ts`, `test/lps-001-verify.test.ts`, `test/lps-001-verify-2.test.ts`
- E2E: `e2e/lps-001.test.ts`, `e2e/lps-001-change.test.ts`, `e2e/lps-001-verify.test.ts`, `e2e/lps-001-verify-2.test.ts`

문서: `specs/LPS-001/` 아래 스펙, 검토, 개발 노트, 검증 · 정합 리포트, 상태 파일

변경되지 않은 것: `package.json`, `package-lock.json`, `vercel.json`, `web/data/sample.ts`, `web/lib/route.ts`(메뉴 `lps` 경로는 main에 이미 있음), `web/index.html`

## 테스트와 린트 재실행 결과

이 문서를 쓰면서 `sdd/LPS-001` HEAD(`eb06476`)에서 직접 다시 실행했다.

| 명령 | 결과 |
|---|---|
| `npm test` | 통과. tests 1425, pass 1425, fail 0 |
| `npm run lint` (`tsc --noEmit`) | 통과(오류 출력 없음, 종료 코드 0) |

E2E(`npm run e2e`)와 변이 테스트는 이번에 다시 실행하지 않았다. 아래 관문 결과(지휘자 실행)와 verify-report.md를 따른다.

## 릴리스 관문

호출 메시지의 관문 결과를 그대로 옮긴다.

> 테스트 통과(npm test 1425개, 실패 0, 지휘자 직접 실행) / E2E 통과(npm run e2e 744개, 실패 0, 직접 실행) / 추적 통과 / 변이 분류 통과(가 0건, 나 0건, 다 20건, E2E로 확인 50건) / 변이 점수 미달(74.64%, 기준 90. 살아남은 변이 대부분이 단위 테스트로 잡을 수 없는 web/app.ts 화면 연결 코드이고 E2E로 확인됨. lib 98%대, views 93%대) / 미결 0건으로 봄([Revoke] 고정 id는 레포 지침 해석이라 질문 수집에서 제외, sup 자릿수 적용 범위·같은 inv 중복은 5.1 형식 이탈 입력, 칸 여백은 화면 결과가 거의 바뀌지 않는 표시 세부). 결과: 완료(관문 미달: 변이 점수)

| 관문 | 값 | 통과 여부 |
|---|---|---|
| 단위 테스트 | 1425개, 실패 0 (이번 재실행도 같음) | 통과 |
| E2E | 744개, 실패 0 | 통과 |
| 추적 | - | 통과 |
| 변이 분류 | 가 0, 나 0, 다 20, E2E로 확인 50 | 통과 |
| 변이 점수 | 74.64% (전체 276, 잡음 206, 살아남음 70), 기준 90 | **미달** |
| 미결 질문 | 0건으로 봄 (아래 "사람이 결정할 항목"의 3~4건을 질문으로 올리지 않은 판단 포함) | 통과(판단 포함) |

**관문 미달 상태다. 미달 항목을 해결하거나 사람이 사유를 적고 승인하기 전에는 머지하지 않는다.**

미달 사유 참고(verify-report.md): 살아남은 변이 70건 중 65건이 `web/app.ts` DOM 연결 코드라 stryker의 단위 테스트 실행으로는 잡히지 않는다. 그중 50건은 임시 사본 빌드 + E2E로 잡히는 것을 확인했고, 20건은 결과가 같은 변이("다")다. 승인하려면 사람이 이 사유를 받아들인다고 MR에 적어야 한다.

## 사람이 결정할 항목

출처: verify-report.md "스펙 질문" 3건, conformance-report.md "스펙 질문" 3건, dev-notes.md "구현에서 정한 사항" 2건. 겹치는 것을 합쳐 4건이다. 관문은 이 항목들을 미결로 세지 않았다(위 관문 결과의 괄호 안 판단). 그 판단을 받아들일지도 사람이 정한다.

1. **[Revoke] 버튼의 고정 id** (verify 질문 1, conformance 질문 1, dev-notes 구현 결정 1. 세 곳 내용 같음)
   - 지금: 고정 id 없이 `data-action="lps-revoke"`, `data-value="{inv}"`로 구분한다. CLAUDE.md의 "모든 입력 컨트롤에 고정 id" 규칙은 입력 컨트롤 대상이라 행마다 반복되는 버튼은 해당하지 않는다고 봤다.
   - 결정: 이대로 두는가, 버튼에도 고정 id 규칙을 적용하는가.
2. **`sup` 소수 6자리 초과 예외의 적용 범위** (verify 질문 2, conformance 질문 2. 내용 같음, 재현 행만 다르게 적음)
   - 스펙 안에서 서로 다르다: 0장과 AC46은 "lpList LP의 Active · Matured 행"에서만 예외라 하고, 5.1과 6장 행은 행을 가리지 않는다.
   - 지금: 0장 · AC46대로. Repaid 행, `st` null 행, lpList에 없는 `lp`의 행은 7자리 `sup`이어도 예외 없이 그린다(두 리포트 모두 `npx tsx`로 확인).
   - 결정: 대여액에 들어가지 않는 행에서도 예외를 던질 것인가. 아니라면 5.1 · 6장 문구를 AC46에 맞게 고친다.
3. **lpList에 같은 `inv`가 두 번 있는 입력** (conformance 질문 3만 있음. verify-report에는 질문이 아니라 품질 지적 1과 변이 "다" 근거로만 나옴)
   - AC42 · AC45의 "같은 `inv`의 [Revoke]가 있으면 그 버튼에 포커스" 분기는 이 경우에만 실행된다. 5.1의 형식 이탈 목록은 "같은 LP 키의 반복"만 적어 `inv` 반복(다른 `name`)이 포함되는지 분명하지 않다.
   - 결정: `inv` 중복을 형식 이탈로 볼 것인가. 그렇다면 이 분기는 실행되지 않는 코드다(스펙이 요구한 분기라 지우지 않았다).
4. **표 칸 안쪽 여백과 머리줄 줄바꿈** (verify 질문 3, dev-notes 구현 결정 2. conformance에는 없음)
   - 지금: `.lps-card th, .lps-card td { padding: 8px 6px }`, 머리줄 `white-space: normal`을 구현이 정했다. AC48은 말줄임 폭과 1280px에서 초기 데이터가 잘리지 않는 것만 정한다.
   - 결정: 스펙으로 정할 필요가 있는가.

두 리포트의 차이: 3번 질문이 다르다. verify-report의 3번은 칸 여백(위 4)이고, conformance-report의 3번은 `inv` 중복(위 3)이다. 1, 2번은 두 리포트가 같은 내용이다.

## 스펙 검토가 놓친 것

spec-review.md와 spec-review-2.md는 둘 다 AC44 시점의 변경 검토이고, 아래 항목은 그 뒤 개발 · 검증에서 나왔다. 제안 줄은 specs/_review-checklist.md 표(관점 | 대 볼 것 | 추가한 계기)에 더할 형태로 적는다. 파일은 고치지 않았다.

| 항목 | 개발 이후 나온 곳 | 검토에서 다룬 정도 | _review-checklist.md에 더할 한 줄 |
|---|---|---|---|
| 그린 뒤 데이터가 바뀌고 조작 버튼을 누르는 경우(모달을 열기 전 재확인) → Q18 · AC45 | 개발 · 검증 | 모달을 연 뒤의 변경(AC33)만 봤다 | `\| 조작 시점의 재확인 \| 화면을 그린 뒤 데이터가 바뀐 채 버튼을 누를 때, 모달을 열기 전 단계(연 뒤만이 아니라)에서 조건을 다시 보는지와 그때의 화면 · 토스트 · 포커스 \| LPS-001 \|` |
| 금액이 최소 단위보다 잘게 들어온 경우의 처리 → Q19 · AC46 | 개발 · 검증 | 지적 없음 | `\| 금액 자릿수 \| 합산 · 표시하는 금액이 통화 최소 단위보다 많은 소수 자리를 가질 때 형식 이탈인지, 반올림 · 버림 · 예외 중 무엇인지 \| LPS-001 \|` |
| 요약 칸들의 배치 → Q20 · AC47 | 검증 | 지적 없음 | `\| 묶음 배치 \| 여러 요약 칸 · 카드를 정할 때 이름과 값뿐 아니라 어느 공통 묶음(격자 등) 안에 어떤 순서로 놓이는지 \| LPS-001 \|` |
| 말줄임이 시작되는 칸 폭과 칸 여백 → Q21 · AC48, 사람이 결정할 항목 4 | 개발 · 검증 | 지적 없음 | `\| 말줄임 기준 \| 말줄임을 요구한 칸마다 시작 폭, 기준 화면 폭에서 초기 데이터가 잘리지 않는지, 칸 여백을 누가 정하는지 \| LPS-001 \|` |
| 답변 반영 뒤 스펙 안 문장끼리 범위가 어긋남(0장 · AC46과 5.1 · 6장) → 사람이 결정할 항목 2 | 검증 · 정합 체크 | 답변(Q19) 반영 뒤 검토가 없었다 | `\| 답변 반영 뒤 일관성 \| 한 답변을 여러 절(0장, AC, 입력 계약, 엣지 케이스 표)에 반영했을 때 각 문장이 같은 적용 범위(어느 행 · 어느 상태)를 말하는지 \| LPS-001 \|` |
| 반복되는 행 버튼의 식별 속성(고정 id 규칙 대상인지) → 사람이 결정할 항목 1 | 개발 · 검증 · 정합 체크 | spec-review.md "확인하지 못한 것"에 언급만 하고 지적으로 올리지 않음 | `\| 반복 컨트롤 식별 \| 표의 행마다 반복되는 버튼 · 컨트롤이 레포의 고정 id 규칙 대상인지, 아니면 어떤 속성(data-* 등)으로 식별 · 포커스 복귀하는지 \| LPS-001 \|` |

참고(놓친 것이 아님): `inv` 중복(사람이 결정할 항목 3)은 spec-review-2.md 4절이 "입력 계약 밖의 형식 이탈"로 보고 일부러 질문하지 않았다. 다만 spec-review.md 5-1이 지적한 "AC42의 실행될 수 없는 포커스 갈래"는 스펙에서 지워지지 않았고, AC45가 같은 갈래를 다시 넣었다. 지적이 반영되지 않은 채 남은 사례다.

## 배포 영향

| 항목 | 영향 |
|---|---|
| DB 스키마 변경과 마이그레이션 | 없음. 백엔드 · DB가 없는 정적 웹이고 `web/data/sample.ts`도 바뀌지 않았다. 결과는 메모리에만 있다 |
| 환경변수와 설정값 추가 · 변경 | 없음. `vercel.json`, `package.json`, 빌드 설정 변경 없음 |
| API 변경 중 기존 호출자에게 영향이 있는 것 | 없음. 서버 API가 없다. 앱 내부에서는 `web/app.ts`에 동작과 화면을 추가만 했고 기존 함수 수정은 없다. 새로 만드는 `lp_revoke` 요청은 기존 `web/lib/review.ts`(승인 화면)가 이미 처리하는 종류다. 승인 화면에서 이 화면이 만든 요청이 바르게 보이는지는 이 스펙 테스트 범위 밖이라 확인 필요 |
| 외부 서비스 연동 변경 | 없음. 실행 시 외부 라이브러리 · 서비스 호출 없음 |
| 의존성 추가 · 버전 변경 | 없음. `package.json`, `package-lock.json` 변경 없음 |

## 배포 전 체크리스트

- [ ] 변이 점수 미달(74.64% < 90)을 해결하거나, 사람이 사유를 MR에 적고 승인했다
- [ ] "사람이 결정할 항목" 1~4에 대한 결정을 적었다(이대로 둠 / 후속 스펙으로 넘김 / 이번에 고침)
- [ ] 특히 2번(`sup` 예외 범위)은 스펙 문장끼리 어긋나므로, 이대로 두더라도 5.1 · 6장 문구를 고칠지 정했다
- [ ] `sdd/LPS-001`가 최신 `main`과 충돌 없이 병합되는지 확인했다(main이 앞서 갔다면 병합 뒤 `npm test`, `npm run lint`, `npm run e2e`를 다시 돌린다)
- [ ] 병합 결과에서 `npm run build`가 통과한다(`web/dist/`는 커밋하지 않는다)
- [ ] specs/_review-checklist.md에 위 제안 줄을 더할지 정했다(선택)

## 배포 후 확인 항목

배포 주소: https://sdd-simple-test.vercel.app/

1. `https://sdd-simple-test.vercel.app/#/lps`를 열면(메뉴 "Liquidity Providers") 콘솔 오류 없이 제목, [Export CSV], [+ Register LP]가 보인다
2. 요약 3칸이 한 줄로 "Approved LPs 2", "Open offers 2", "Lending (active) USDC 4.00M"으로 보인다(초기 데이터 기준, AC47 · EX1)
3. 표 제목이 "LPs · 3"이고 9열이며, INV-L001 · INV-L003은 Approved + [Revoke], INV-L002는 Revoked · Removed · 조작 열 비어 있음이다
4. [Export CSV]를 누르면 토스트 "CSV exported"만 뜨고 파일은 내려받아지지 않는다. [+ Register LP]는 아무 일도 하지 않는다
5. INV-L001의 [Revoke] → 모달 제목 · 대여액 배너 확인 → 사유 없이 [Submit for approval]이면 "Enter a reason" 토스트, 모달 유지 → 사유를 넣고 제출하면 요청 생성 토스트, 그 행이 "Revoke pending"이 되고 [Revoke]가 사라진다
6. 승인 화면(요청 목록)에서 방금 만든 `lp_revoke` 요청이 보이는지 본다(연동은 이 스펙 테스트 범위 밖이라 확인 필요)
7. 새로고침하면 초기 상태로 돌아온다(AC38)
8. 창 폭 400px과 다크 테마에서 본문 가로 스크롤 없이 표가 `.table-wrap` 안에서만 스크롤되고 글자가 읽힌다
9. 다른 메뉴 화면(대시보드, 승인 등)이 전과 같이 열린다(app.ts 추가로 다른 화면이 깨지지 않았는지)

## 롤백 방법

- 데이터 · 설정 변경이 없어 코드만 되돌리면 된다. 되돌릴 마이그레이션이나 환경변수는 없다.
- main에서 LPS-001 병합 커밋을 `git revert -m 1 <병합 커밋>`으로 되돌리고, `/sdd-cloud`가 정한 방식대로 `deploy` 브랜치를 그 main 커밋으로 올리면 Vercel이 다시 배포한다(push는 지휘자만 한다).
- 급할 때는 Vercel 대시보드에서 직전 배포로 Promote(Instant Rollback)할 수 있다. 이 경우에도 뒤이어 main · deploy를 되돌려 다음 배포에서 다시 나오지 않게 한다.
- 되돌리면 `#/lps`는 병합 전 상태(이 화면이 없는 상태)로 돌아간다. 메모리 상태라 사용자 데이터 손실은 없다.

## MR 설명 초안

```
[LPS-001] Liquidity Providers › LP List — 목록 · Revoke 요청

## 무엇이 바뀌나
- `#/lps`에 LP List 화면을 추가한다: 요약 3칸(Approved LPs, Open offers, Lending (active)), LP 표 9열, 긴 값 말줄임.
- [Revoke] → 사유 입력 모달 → `lp_revoke` 승인 요청과 감사 기록 생성. 승인 · 반려 처리는 기존 승인 화면이 맡는다.
- [Export CSV]는 토스트만, [+ Register LP]는 동작 없음(LPS-002 예정).
- 결과는 메모리에만 있다. 백엔드 · 설정 · 의존성 변경 없음.

## 변경 파일
- 새 파일: web/lib/lps.ts, web/views/lps.ts
- 추가만: web/app.ts(+67), web/styles.css(+11)
- 테스트: test/lps-001*.test.ts 4개, e2e/lps-001*.test.ts 4개

## 검증
- npm test 1425/1425, npm run lint 통과, npm run e2e 744/744
- 검증 리포트 PASS(결함 0), 정합 체크 PASS
- 변이 점수 74.64%(기준 90) **미달**. 살아남은 변이 대부분은 web/app.ts DOM 연결 코드로 단위 테스트가 닿지 않으며, 50건은 E2E로 잡히는 것을 확인, 20건은 결과가 같은 변이. lib 98%대, views 93%대.
  → 머지 전 사람이 이 사유를 받아들인다고 적어야 한다.

## 리뷰어가 정할 것
1. [Revoke] 버튼 고정 id 없이 data-action/data-value로 구분 — 이대로 둘지
2. sup 소수 6자리 초과 예외 범위: AC46(대여액 행만)과 5.1·6장(모든 행) 문구가 다름 — 구현은 AC46대로
3. lpList의 같은 inv 중복을 형식 이탈로 볼지(AC42·AC45 포커스 분기의 필요 여부)
4. 표 칸 여백 · 머리줄 줄바꿈을 스펙으로 정할지

자세한 내용: specs/LPS-001/release-notes.md

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018M6rXSabz8BMkagzd4ChEb
```
