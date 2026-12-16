# DASH-001 릴리스 노트: Dashboard — Earn · Borrow · Markets 요약

- 스펙: specs/DASH-001/spec.md (상태: 승인, 요구사항 9개, AC 35개, 예시 30행)
- 기준 브랜치: main, 작업 브랜치: sdd/DASH-001
- 작성일: 2026-12-16

## 변경 요약

- 운영자(admin 계열 역할)가 첫 화면인 Dashboard에서 지금까지 보이던 빈 자리 화면 대신 Earn · Borrow · Markets 요약 카드 3개를 본다.
  - Earn: TVL(USDC 백만 단위, 소수 1자리), Depositors, Liquidity warnings(`avail × 10 < tvl`인 볼트 수)
  - Borrow: Borrowed(USDC 정수), Active positions, Grade별 건수 배지(S, N, C, L), LP supplied(Active 행 합)
  - Markets: Active markets, Pending registration, New borrow blocked, Maturing in 7 days, Oracle delayed · paused(정지 우선, 24/5 주식 피드는 장중 지연만 셈)
- 각 카드의 [Open](`dash-open-earn`, `dash-open-borrow`, `dash-open-markets`)을 누르면 Earn, Borrow(탭 All), Markets(탭 Markets) 화면으로 이동한다.
- 금액 합과 비율 경계는 부동소수가 아니라 정확한 십진 계산으로 한다. 표시할 때 한 번만 반올림한다.
- 뷰포트 768px 미만은 1열, 768px 이상은 3열이다. 긴 값과 배지 줄은 카드 안에서 줄바꿈한다(400px 포함).
- Needs attention 목록과 'Market closed' 표시는 2단계라 보이지 않는다.
- lp 역할은 기존 FND-001 규칙대로 Dashboard를 보지 않는다.

## 변경 범위

`git diff main...HEAD --stat`: 23개 파일, 3,723줄 추가, 삭제 0줄.

| 모듈 | 내용 |
|---|---|
| web/lib/dashboard.ts (새 파일, 204줄) | 계산: 정확한 십진 계산(`dec`, `add`, `mul`, `cmp`, `sumDec`, `roundFixed`), `dday`, `matured`, `mStatus`, `oracleIssue`, `isActivePosition`, `gradeOf`, `dashSummary` |
| web/views/dashboard.ts (새 파일, 84줄) | 화면 함수 `dashboardHtml`, `DASH_OPEN_IDS` |
| web/app.ts (+4줄) | import 1줄, `registerView('dashboard', …)` 1줄. 기존 코드 수정 없음 |
| web/styles.css (+12줄) | `.dash-cards`, `.dash-card`, `.kv`, `.kv-row` 규칙 추가. 기존 규칙 수정 없음 |
| test/dash-001*.test.ts (5개 파일) | 단위 테스트 |
| e2e/dash-001*.test.ts (6개 파일) | E2E 테스트 |
| specs/DASH-001/ | 스펙, 검토, 개발 노트, 검증·정합 리포트, 상태 파일 |

커밋: `git log main..HEAD` 63개(main 병합 커밋 포함). 기능 구현 커밋은 dd633c6(요약 카드 3종 구현), c0d5d1f(스펙 변경 반영), e9abcba(AC35 E2E 추가)이고 나머지는 스펙·검증·상태 문서 커밋이다.

## 테스트와 린트 재실행 결과

이 문서를 쓰며 sdd/DASH-001 HEAD(5d6a68b)에서 다시 실행했다.

| 명령 | 결과 |
|---|---|
| `npm test` | 239개 통과, 실패 0 |
| `npm run lint` (`tsc --noEmit`) | 통과(종료 코드 0) |
| `npm run typecheck` | 통과(종료 코드 0) |
| `npm run e2e` (빌드 포함) | 167개 통과, 실패 0 |

변이 테스트는 다시 돌리지 않았다. 값은 verify-report.md(차수 2)의 91.14%다.

## 릴리스 관문

호출 메시지의 관문 결과를 그대로 옮긴다.

| 관문 | 값 | 통과 여부 |
|---|---|---|
| 테스트 | npm test 239개, 실패 0 | 통과 |
| E2E | npm run e2e 167개, 실패 0 | 통과 |
| 추적 | - | 통과 |
| 변이 분류 | 가 0건, 나 0건, 다 28건, E2E로 확인 3건 | 통과 |
| 변이 점수 | 91.14%, 기준 90 | 통과 |
| 미결 | 0건. 리포트의 남은 스펙 질문 4건은 질문 수집에서 입력 계약 밖 또는 스펙에 답이 있다는 이유로 더하지 않은 항목 | 통과 |

결과: 완료(관문 통과). 미달 관문은 없다.

## 사람이 결정할 항목

아래는 모두 스펙 답변이나 입력 계약으로 이미 정해졌거나 계약 안에서 결과 차이가 없는 "기록" 성격이다. 관문의 "미결 0건"과 같은 판단이다. 그래도 머지 승인 전에 사람이 한 번 읽고 그대로 받아들일지 정하면 된다.

| 번호 | 항목 | 출처 | 지금 상태 |
|---|---|---|---|
| 1 | `oracleDelay`·`oraclePaused`는 값이 `true`일 때만 참으로 본다 | verify-report 스펙 질문 1, dev-notes 구현에서 정한 사항 | 입력 계약상 항상 boolean이라 결과 차이 없음 |
| 2 | 금액을 최소 단위 정수로 바꾸는 대신 정확한 십진 값(BigInt × 10^-e)으로 계산한다 | verify-report 스펙 질문 2, dev-notes, conformance-report 기록 | 계약 안 입력(debt·sup 소수 6자리, tvl·avail 12자리 이내)에서 최소 단위 정수 계산과 같다(불변식 500개로 확인). 계약 밖(초과 자릿수, 음수)에서만 다를 수 있다. 공통 결정 D4("최소 단위 정수로 계산")를 다른 스펙(BRW-001 등)이 정수 방식으로 구현하면 계약 밖 입력에서 화면마다 값이 달라질 수 있다 |
| 3 | 표시 반올림은 정확한 합을 표시 자릿수로 먼저 반올림(절반은 0에서 먼 쪽)한 뒤 `fmt`에 넘긴다 | verify-report 스펙 질문 3, dev-notes | E12 문장과 같고 AC3·AC7·AC9의 `fmt(합, n)`을 이 뜻으로 읽었다 |
| 4 | 계약 밖 입력(가리키는 마켓·담보 없음, 유한하지 않은 수)은 예외를 던진다 | verify-report 스펙 질문 4, dev-notes | 스펙(5.1, E5)은 처리 규칙을 두지 않는다. 앞단이 이런 데이터를 넘기면 Dashboard 렌더링이 실패한다. 실제 화면에서 어떻게 보이는지(빈 화면, 오류 표시)는 확인 필요 |
| 5 | E7(역할에 따라 수치가 같음)은 화면 함수가 역할을 받지 않는 구조로 보장한다 | dev-notes | 검증 담당이 UV·EV "E7" 테스트를 더해 확인함 |
| 6 | AC30의 767.5px 소수 폭은 Chrome에서 만들 수 없어 CSSOM으로 미디어 쿼리 `(min-width: 768px)` 하나뿐임을 확인하고 767·768px 실제 배치를 본다 | dev-notes, verify-report | 767.5px 실제 배치는 재실행 근거 없음 |
| 7 | 스펙 0장 "사람이 다시 볼 것": Q18 답변의 `tvl`·`avail` 소수 12자리 해석 | conformance-report 기록, spec-review 1-1 | 구현은 12자리 해석을 따른다. 필드 값 자체의 소수 6자리로 읽어야 한다면 스펙을 고쳐야 한다 |

두 리포트가 서로 다른 곳
- verify-report.md는 "스펙 질문" 4건(위 1~4)을 적었고, conformance-report.md는 "스펙 질문: 없음"이라 적고 위 2와 7만 "기록"으로 남겼다. 두 리포트 모두 판정에 영향이 없다고 보지만, 질문으로 올릴지에 대한 표기가 다르다.
- conformance-report.md 공통 기준 B1 칸은 `npm run e2e` 164개라 적었고, 같은 리포트 머리말과 verify-report.md, 이번 재실행은 167개다. 리포트 안의 표기 차이이며 이번 재실행 결과는 167개 통과다.

## 스펙 검토가 놓친 것

spec-review.md, spec-review-2.md(현재 파일)와 개발 전 검토 커밋(b9031d5, fe0c383)의 검토 내용에 대조했다. 정확한 십진 계산(위 2)은 spec-review 4-2와 spec-review-2 6-1이, 표시 반올림 순서(위 3)는 spec-review-2 4-1이, `tvl`·`avail` 12자리(위 7)는 spec-review 1-1이 이미 지적해 놓친 것으로 보지 않았다.

| 항목 | 어떻게 나왔나 | specs/_review-checklist.md에 더할 한 줄 제안 |
|---|---|---|
| 불리언 플래그(`oracleDelay`, `oraclePaused`)를 `true`일 때만 참으로 본다(위 1) | 개발이 정함. 검토에서 지적 없음 | `\| 불리언 플래그 해석 \| 참·거짓 플래그가 빠졌거나 boolean이 아닐 때 어느 쪽으로 보는지, 입력 계약이 형식을 보장하는지 \| DASH-001 \|` |
| 계약 밖 입력에서 예외를 던져 화면이 그려지지 않을 수 있다(위 4) | 개발이 정함. 검토는 "입력 계약"으로 표시하고 실패 시 화면 모습은 묻지 않음 | `\| 계약 밖 입력의 실패 모습 \| 입력 계약을 어긴 데이터가 들어왔을 때 화면 전체가 실패하는지, 해당 항목만 빠지는지, 사용자에게 무엇이 보이는지 \| DASH-001 \|` |
| AC30의 767.5px을 테스트 도구로 만들 수 없었다(위 6) | 개발 중 확인. spec-review-2는 "확인하지 못한 것"에만 적음 | `\| 조건의 재현 가능성 \| AC 조건 값(소수 px 폭, 특정 시각, 네트워크 상태 등)을 이 레포의 테스트 도구로 실제로 만들 수 있는지, 못 만들면 무엇으로 대신 판정하는지 \| DASH-001 \|` |
| 음수 금액·수량이 계약 안인지(Q19) | 1차 개발 뒤 질문 수집에서 나옴. 개발 전 검토(b9031d5)는 음수를 "해당 없음 (입력 계약)"으로 적었지만 스펙 5.1 계약 밖 목록에 음수가 없었다 | `\| 입력 계약의 닫힌 목록 \| "입력 계약"을 근거로 해당 없음이라 적기 전에, 그 경우가 계약 밖 목록에 실제로 적혀 있는지 \| DASH-001 \|` |
| 1열(좁은 폭)에서 카드보다 긴 값의 처리(Q23) | 개발 뒤 spec-review-2에서 나옴. 개발 전 검토(fe0c383)는 3열 넘침만 지적 | `\| 넘침의 모든 배치 \| 넘침 처리를 정할 때 넓은 배치뿐 아니라 좁은 배치(1열, 400px)에서도 같은 규칙인지 \| DASH-001 \|` |
| 카드 간격과 HTML 구조(Q17) | 1차 개발 뒤 질문 수집에서 나옴 | `\| 정하지 않은 화면 세부 \| 간격, 요소 구조(class, 데이터 속성)처럼 테스트가 기대할 화면 세부가 스펙이나 프로토타입에 정해져 있는지 \| DASH-001 \|` |
| 공통 계산 함수(`dday`, `mStatus`, `gradeOf`, `oracleIssue`)를 어느 스펙이 정의하고 어디에 두는지(Q21) | 1차 개발 뒤 질문 수집에서 나옴 | `\| 공유 함수의 소유 \| 여러 스펙이 같이 쓰는 계산 함수를 어느 스펙이 정의하고 어느 모듈에 두는지, 이 스펙이 따로 두면 규칙이 갈릴 위험이 있는지 \| DASH-001 \|` |
| 768px 경계가 뷰포트 폭인지 본문 폭인지(Q16 일부) | 1차 개발 뒤 질문 수집에서 나옴. 개발 전 검토는 창 크기 변경만 지적 | `\| 반응형 경계의 기준 \| 폭 경계가 뷰포트 폭인지 컨테이너(본문) 폭인지 \| DASH-001 \|` |
| [추정]으로 적힌 E9(연달아 누름)의 확정(Q14) | 1차 개발 뒤 질문 수집에서 나옴. 개발 전 검토는 E9를 근거로 썼지만 [추정] 상태를 지적하지 않음 | `\| 추정 표시의 확정 \| 다른 항목의 근거로 쓰인 [추정] 항목이 승인 전에 답변으로 확정됐는지 \| DASH-001 \|` |

파일은 고치지 않았다. 사람이 보고 더한다.

## 배포 영향

| 항목 | 영향 |
|---|---|
| DB 스키마 변경과 마이그레이션 | 없음(DB 없음, 정적 웹) |
| 환경변수와 설정값 추가·변경 | 없음(`vercel.json`, `package.json`, 설정 파일 변경 없음) |
| API 변경 중 기존 호출자에게 영향이 있는 것 | 없음(API 없음). 코드 내부 인터페이스는 기존 `registerView`에 `dashboard` 화면을 등록하는 추가뿐이다 |
| 외부 서비스 연동 변경 | 없음(외부 호출 없음, E8을 E2E로 확인) |
| 의존성 추가·버전 변경 | 없음(`package.json`, `package-lock.json` 변경 없음) |

화면 영향: admin 계열 역할의 첫 화면(`dashboard`)이 빈 자리 화면에서 요약 카드로 바뀐다. `web/styles.css`에는 새 클래스 규칙만 더했다.

## 배포 전 체크리스트

- [ ] 위 "사람이 결정할 항목" 1~7을 읽고 그대로 받아들인다(특히 2: 다른 스펙과 계산 방식이 갈릴 수 있음, 4: 계약 밖 데이터에서 화면 실패)
- [ ] "스펙 검토가 놓친 것"의 제안 줄 중 더할 것을 골라 specs/_review-checklist.md에 반영할지 정한다(머지와 별개)
- [ ] sdd/DASH-001이 main 최신을 포함하는지 확인하고, 병합 뒤 main에서 `npm test`, `npm run lint`, `npm run e2e`가 통과하는지 확인한다
- [ ] `npm run build`가 성공하는지 확인한다(Vercel `buildCommand`). 이번 E2E 실행에서 빌드는 성공했다
- [ ] 배포는 `/sdd-cloud`가 main 병합 뒤 `deploy` 브랜치를 main과 같은 커밋으로 올리는 방식으로만 한다

## 배포 후 확인 항목

배포 주소: https://sdd-simple-test.vercel.app/

- [ ] 주소를 열면 admin 역할의 첫 화면이 Dashboard이고 제목 "Dashboard", 부제 "Earn · Borrow · Markets", 카드 3개(Earn, Borrow, Markets 순서)가 보인다
- [ ] 예시 데이터 기준 수치가 EX1~EX5와 같다. 예: Borrowed "USDC 42,955"(EX2). 나머지 값은 spec.md 4.1 EX1~EX5 표와 대조한다
- [ ] Borrow 카드에 Grade 배지 S, N, C, L 네 개가 글자와 숫자로 보인다
- [ ] [Open] 세 개를 각각 눌러 Earn, Borrow(탭 All), Markets(탭 Markets)로 이동하고, 뒤로 가서 Dashboard 수치가 그대로인지 본다. Tab으로 버튼에 가서 Enter·Space로도 동작한다
- [ ] 창 폭 1280px에서 3열, 400px에서 1열이고 본문 가로 스크롤이 없다
- [ ] 라이트·다크 테마 모두에서 글자가 읽힌다
- [ ] 브라우저 콘솔에 오류가 없고, 네트워크 탭에 외부 호출이 없다
- [ ] lp 역할로 바꾸면 Dashboard 메뉴가 보이지 않는다
- [ ] Needs attention 목록과 'Market closed' 표시가 없다

## 롤백 방법

- DB, 설정, 의존성 변경이 없어 코드만 되돌리면 된다.
- main에서 DASH-001 병합 커밋을 `git revert -m 1 <병합 커밋>`으로 되돌리고 `/sdd-cloud` 절차대로 `deploy` 브랜치를 그 커밋으로 올린다. Vercel이 다시 배포한다.
- 급하면 Vercel 대시보드에서 직전 배포(Production)로 Promote/Rollback할 수 있다. 이 경우에도 `deploy` 브랜치를 맞춰 두지 않으면 다음 push 때 다시 배포된다.
- 되돌리면 Dashboard는 FND-001의 빈 자리 화면으로 돌아간다. 다른 화면에는 영향이 없다(app.ts와 styles.css는 추가만 있었다).

## MR 설명 초안

```
[DASH-001] Dashboard — Earn · Borrow · Markets 요약 카드

## 무엇이 바뀌나
- admin 계열 첫 화면 Dashboard에 Earn · Borrow · Markets 요약 카드 3개를 보인다
  - Earn: TVL, Depositors, Liquidity warnings
  - Borrow: Borrowed, Active positions, Grade별 건수(S/N/C/L), LP supplied
  - Markets: Active markets, Pending registration, New borrow blocked, Maturing in 7 days, Oracle delayed · paused
- [Open]으로 Earn, Borrow(탭 All), Markets(탭 Markets)로 이동한다
- 금액 합과 비율 경계는 정확한 십진 계산, 표시할 때 한 번 반올림
- 768px 미만 1열, 이상 3열. 긴 값과 배지 줄은 카드 안에서 줄바꿈
- Needs attention, 'Market closed'는 2단계라 넣지 않았다

## 변경 파일
- 새 파일: web/lib/dashboard.ts, web/views/dashboard.ts
- 추가만: web/app.ts(import 1줄, registerView 1줄), web/styles.css(새 클래스 규칙)
- 테스트: test/dash-001*.test.ts 5개, e2e/dash-001*.test.ts 6개

## 확인
- npm test 239 통과, npm run lint·typecheck 통과, npm run e2e 167 통과
- 변이 점수 91.14%(기준 90), 변이 분류 가 0 · 나 0 · 다 28 · E2E 확인 3
- 릴리스 관문 전부 통과

## 배포 영향
- DB, 환경변수, API, 외부 연동, 의존성 변경 없음

## 리뷰어가 볼 것
- specs/DASH-001/release-notes.md "사람이 결정할 항목"(계산 방식, 계약 밖 입력에서 예외)
- 스펙 검토 관점 추가 제안(specs/_review-checklist.md 후보)

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018M6rXVECjavpurzwd1uToU
```
