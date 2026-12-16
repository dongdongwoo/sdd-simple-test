# APR-001 릴리스 노트: Approvals › Lending — 요청 목록

- 스펙: specs/APR-001/spec.md (상태: 승인, 요구사항 11개, AC 44개)
- 브랜치: sdd/APR-001 → main
- 근거 문서: specs/APR-001/verify-report.md(보강 2차수, 결함 없음), specs/APR-001/conformance-report.md(1회차 · 2차수, PASS), specs/APR-001/dev-notes.md

## 변경 요약

- Admin Portal의 Approvals 화면이 빈 자리에서 실제 목록 화면이 된다. 제목 "Approvals", 부제 "Requests that need a second person", Lending 탭 하나를 보인다.
- 상태 필터(In Review, Approved, Rejected, All, 기본 In Review, 접근 이름 "Status")로 Lending 요청을 거르고, 카드 제목 "Lending · N"에 거른 건수를 천 단위 구분으로 보인다. 행이 없으면 "No requests"를 보인다.
- 표는 열 8개(Request ID, Type, Target, Key facts, Requested by, Approver role, Requested at, Status)이고, 요청 유형 13종(`RT`)의 표시 이름과 승인 역할, 요청자 이름, 상태 배지를 보인다. 현재 역할이 올린 요청에는 "Your request" 배지가 붙는다.
- Request ID는 검토 화면(`#/review/<id>`)으로 가는 링크이고 행을 눌러도 같은 곳으로 간다. Tab · Enter로 조작할 수 있고 Ctrl/⌘ · Shift · 가운데 클릭은 새 탭만 연다. 이력은 한 칸만 더해지고 뒤로 가기로 목록에 돌아온다(검토 화면 내용은 APR-002 범위).
- 긴 값은 한 줄 말줄임과 `title` 속성으로 보인다. 폭 1280px에서 표가 가로 스크롤 없이 들어가고, 폭 400px에서는 `.table-wrap` 안에서만 가로 스크롤된다.

## 변경 범위

`git diff main...HEAD --stat`: 22개 파일, 2,895줄 추가, 4줄 삭제.

| 구분 | 파일 | 내용 |
|---|---|---|
| 새 모듈 | web/lib/approvals.ts | 필터 값, 상태 거르기, 요청 타입 선언 |
| 새 모듈 | web/views/approvals.ts | Approvals 화면 HTML(순수 함수) |
| 기존 수정 | web/app.ts | Approvals 화면 · 동작 등록(필터, 행 열기), `onClick`에서 `data-action` 행 안 링크는 링크 이동에 맡김 |
| 기존 수정 | web/views/components.ts | `select()`에 선택 인자 `ariaLabel` 추가(기존 호출 출력 불변) |
| 기존 수정 | web/styles.css | `.apr-table` 칸 글자 · 여백 · 최대 폭, 말줄임, 행 마우스 올림 배경, 링크 표시 |
| 테스트 | test/apr-001*.test.ts (3개), e2e/apr-001*.test.ts (5개) | 새 단위 · E2E 테스트 |
| 테스트 수정 | e2e/fnd-001-change.test.ts | 탭 줄 없음 확인 목록에서 `#/approvals` 제외(APR-001이 Lending 탭을 등록해 조건에서 빠짐) |
| 문서 | specs/APR-001/ | 스펙, 검토, 개발 노트, 검증 · 정합 리포트, 상태 파일 |

`package.json`, `package-lock.json`, `vercel.json`, `web/index.html`, `web/data/`는 바뀌지 않았다.

## 테스트와 린트 재실행 결과

릴리스 준비 시점(HEAD ddb8f7e)에 레포 루트에서 다시 실행했다.

| 명령 | 결과 |
|---|---|
| `npm test` | 275개 통과, 실패 0 |
| `npm run lint` (`tsc --noEmit`) | 통과(종료 코드 0) |

E2E(`npm run e2e`)와 변이 테스트는 이 단계에서 다시 돌리지 않았다. 결과는 아래 관문 결과(검증 · 정합 단계 실행값)를 따른다.

## 릴리스 관문

| 관문 | 값 | 통과 여부 |
|---|---|---|
| 테스트 | npm test 275개, 실패 0 | 통과 |
| E2E | npm run e2e 211개, 실패 0 | 통과 |
| 추적 | - | 통과 |
| 변이 분류 | 가 0건, 나 0건, 다 3건, E2E로 확인 16건 | 통과 |
| 변이 점수 | 84.80% (기준 90). 살아남은 19건은 모두 web/app.ts 이벤트 · 등록 줄로 단위 테스트가 닿지 않음. 나머지 변경 파일은 100% | 미달 |
| 미결 | 1건 (AC43 전제 문구: Type · Requested by는 입력 계약 안에서 최대 폭보다 길 수 없음. 보강 차수 2라 질문 수집을 더 하지 않음) | 미달 |

결과: 완료(관문 미달: 변이 점수, 미결)

**관문 미달 상태다. 미달 항목을 해결하거나 사람이 사유를 적고 승인하기 전에는 머지하지 않는다.**

- 변이 점수 참고: 살아남은 19건 중 16건은 E2E 테스트가 잡는 것으로 검증 리포트가 테스트 이름까지 짝지었고, 3건은 결과가 같은 변이(다)다. 단위 테스트 실행기가 DOM 이벤트 코드(web/app.ts)를 실행하지 않아 생긴 미달이다.
- 미결 참고: 아래 "사람이 결정할 항목" 1번이다. 구현 동작에는 영향이 없고 AC43 문장을 고칠지의 문제다.

## 사람이 결정할 항목

1. **AC43 전제 문구 (verify-report 스펙 질문 1, conformance-report 스펙 질문 1)**
   AC43은 "말줄임 대상 여섯 칸의 값이 각 칸 최대 폭(AC33)보다 길다"를 전제로 하지만, Type과 Requested by는 5.1 입력 계약상 `RT` 표시 이름과 `ROLES` 이름에서만 오고 가장 긴 값("Approved collateral remove", 약 155px)도 Type 최대 폭 158px보다 짧아 이 전제를 만들 수 없다. 전제를 "Request ID, Target, Key facts, Requested at 네 칸은 최대 폭보다 길고, Type과 Requested by는 `RT` · `ROLES`의 가장 긴 값"으로 고칠지 정해야 한다. 지금 E2E AC43은 고친 문장 방식(네 칸 300자, 두 칸은 계약 안의 가장 긴 값)으로 시험한다.
   - **두 리포트의 설명이 다르다.**
     - verify-report.md(와 dev-notes.md): 두 칸까지 계약 밖 긴 값으로 최대 폭을 채우면 칸 합(약 980px)이 1280px의 `.table-wrap` 폭(974px)을 넘어 Approver role 칸이 약 94px로 줄고 "Approver role" 열 머리가 두 줄이 된다(가로 스크롤은 없음). 즉 원래 문장대로라면 AC43("머리는 한 줄")을 지킬 수 없다.
     - conformance-report.md: "CSS 최대 폭이 여섯 칸 모두에 걸려 있어 더 긴 값이 와도 폭은 같다"며 판정에 반영하지 않았다.
     - 칸 폭이 최대 폭을 넘지 않는다는 점은 둘 다 맞지만, 여섯 칸이 모두 최대 폭까지 차는 경우 표 전체 폭이 모자라 머리가 접힌다는 점은 정합 리포트가 다루지 않았다. 계약 밖 입력이라 재현 테스트는 없다(확인 필요).
2. 구현에서 정한 사항(dev-notes.md): 없음. 앞 회차 항목(열 머리 여백 · Approver role 열 폭, 링크 밖 칸 클릭 이력)은 Q23, Q24 답변으로 스펙에 들어가 지워졌다.
3. 참고(결정 필수 아님, 검증 리포트 품질 지적 "하" 2건)
   - web/views/approvals.ts `tabsHtml()`이 공통 `tabs()` 출력을 정규식으로 고쳐 class `on`을 붙인다(Q21 답변으로 유지). FND-001 `tabs()` 형식이 바뀌면 조용히 빠질 수 있다(단위 테스트 AC2(Q21)가 잡음). FND-001 후속 변경 후보.
   - web/lib/approvals.ts `ApprRequest`가 요청 필드 타입을 따로 적었다. CLAUDE.md는 `typeof SAMPLE`로 추론하라고 한다. 동작 영향 없음.

## 스펙 검토가 놓친 것

스펙 검토(spec-review.md, spec-review-2.md)는 Q14 반영 시점(AC 30개)까지를 봤고, 둘 다 4-1(1280px 말줄임 하한과 B10 관계)만 중 심각도로 지적했다. 4-1은 Q16으로 이어졌으므로 놓친 것이 아니다. 아래는 개발 이후 나온 항목 중 검토가 지적하지 않은 것이다.

| 항목 | 개발 이후 나온 곳 | 검토 관점 파일에 더할 한 줄 (관점 / 대 볼 것) |
|---|---|---|
| AC43 전제가 입력 계약 안에서 만들어지지 않음(지금 미결) | 개발 노트, 검증 · 정합 리포트 스펙 질문 | 수용 기준 전제의 실현 가능성 / AC의 전제 조건(값이 길다, 비어 있다 등)을 입력 계약 안의 값으로 실제로 만들 수 있는지, 못 만드는 칸은 "계약 안의 가장 긴 값"처럼 따로 적었는지 |
| 여러 칸의 최대 폭 합이 표준 폭의 표 폭을 넘는지(열 머리 접힘, Q16 · Q23 · AC34) | 개발(AC34 구현 중 머리 두 줄 발견) | 수치 제약의 합산 / 칸별 최대 폭 · 여백처럼 따로 정한 수치를 모두 최대로 채웠을 때 합이 표준 폭의 영역 폭 안에 들어가는지, 정하지 않은 칸(열 머리, 남은 열)의 폭까지 셈했는지 |
| 행 안 링크의 수정 키 · 가운데 클릭 동작, 링크 밖 칸 클릭의 이력 칸 수(Q15, Q24) | 개발 · 검증 | 링크와 클릭 영역 / 누를 수 있는 행 안에 링크가 있을 때 보통 클릭 · Enter · 수정 키 · 가운데 클릭 · 링크 밖 클릭 각각의 주소와 브라우저 이력 변화를 정했는지 |
| 탭이 하나뿐인 화면에서 탭을 누를 때의 주소 변화(Q17) | 개발 | 상태 변화 없는 조작 / 화면 내용이 바뀌지 않는 조작(이미 선택된 탭, 같은 값 재선택)이 주소 · 이력 · 다른 입력 값에 주는 영향을 정했는지 |
| 마우스 올림 표시, 링크 평소 표시, 필터 배치 · 값 변경 뒤 초점(Q18, Q19, Q20) | 개발 | 상호작용 표시 / 누를 수 있는 요소의 마우스 올림 · 평소 · 초점 표시와 값 변경 뒤 초점 위치, 컨트롤의 화면 배치를 정했는지 |
| 스펙이 이름 붙인 공통 부품 동작이 실제 공통 부품에 있는지(Q21: `tabs()`의 class `on`, Q20: `filters()`의 보이는 라벨) | 개발 | 공통 부품 가정 / 스펙이 기대는 공통 부품의 class · 속성 · 출력이 선행 스펙이나 현재 코드에 실제로 있는지, 스펙의 다른 요구(라벨 없음 등)와 충돌하지 않는지 |
| `[추정]` 항목이 검토 뒤까지 남음(Q22) | 개발 | 추정 표시 / 스펙에 남은 `[추정]` 항목마다 확정 질문이 7장에 있는지 |

위 줄은 specs/_review-checklist.md에 직접 더하지 않았다. 사람이 보고 고른 것만 "추가한 계기: APR-001"로 더한다.

## 배포 영향

| 항목 | 영향 |
|---|---|
| DB 스키마 변경과 마이그레이션 | 없음(정적 웹, DB 없음. `web/data/` 변경 없음) |
| 환경변수와 설정값 추가 · 변경 | 없음(`vercel.json`, `package.json` 변경 없음) |
| API 변경 중 기존 호출자에게 영향이 있는 것 | 없음(백엔드 API 없음). 내부 함수 `select()`에 선택 인자 `ariaLabel`이 더해졌으나 기존 호출 출력은 같다(단위 테스트 AC25 확인). `onClick`은 `data-action` 요소 안 `a[href]` 클릭을 링크 이동에 맡기도록 바뀌었고, 기존 화면에는 그런 링크가 없어 동작이 같다(정합 리포트 "기존 코드 수정") |
| 외부 서비스 연동 변경 | 없음 |
| 의존성 추가 · 버전 변경 | 없음(`package.json`, `package-lock.json` 변경 없음) |

## 배포 전 체크리스트

- [ ] 관문 미달 2건(변이 점수 84.80%, 미결 1건)에 대해 해결하거나 사람이 사유를 적고 승인했다
- [ ] "사람이 결정할 항목" 1번(AC43 전제 문구)을 정했다. 고치기로 했다면 spec.md를 고칠지, 후속으로 넘길지도 정했다
- [ ] sdd/APR-001이 main 최신을 포함한다(병합 충돌 없음)
- [ ] 병합 결과에서 `npm install`, `npm test`, `npm run lint`, `npm run build`, `npm run e2e`가 통과한다
- [ ] `web/dist/`가 커밋에 들어가지 않았다
- [ ] 배포는 `/sdd-cloud`가 main 병합 뒤 `deploy`를 main과 같은 커밋으로 올리는 방식으로만 한다

## 배포 후 확인 항목

배포 주소: https://sdd-simple-test.vercel.app/

1. https://sdd-simple-test.vercel.app/#/approvals 를 연다. 제목 "Approvals", 부제 "Requests that need a second person", Lending 탭, 카드 제목 "Lending · N", 상태 필터(기본 In Review)가 보이는지 본다.
2. 필터를 Approved, Rejected, All로 바꿔 카드 제목 숫자와 행이 바뀌고, 바꾼 뒤 초점이 필터에 남는지 본다. 행이 없는 상태에서는 "No requests"가 보이는지 본다.
3. 표 열 8개와 Type · Approver role 값, 현재 역할(기본 ops)이 올린 요청의 "Your request" 배지, 상태 배지를 본다. 역할을 appr, co로 바꿔 배지가 바뀌는지 본다.
4. Request ID 링크와 다른 칸을 각각 눌러 주소가 `#/review/<id>`로 바뀌고, 뒤로 가기 한 번으로 `#/approvals`(필터 In Review)에 돌아오는지 본다. Ctrl(또는 ⌘)+클릭이 새 탭만 열고 현재 탭은 목록에 남는지 본다.
5. Tab으로 필터와 Request ID 링크에 초점이 가고 Enter로 열리는지 본다.
6. 창 폭 1280px에서 표 가로 스크롤이 없고 열 머리가 한 줄인지, 폭 400px에서 표 영역 안에서만 가로 스크롤되고 본문 전체는 가로로 스크롤되지 않는지 본다. 라이트 · 다크 테마 둘 다 본다.
7. Dashboard 등 기존 화면과 메뉴 이동이 그대로인지 본다(onClick 변경 영향).
8. 브라우저 콘솔에 오류가 없는지 본다.

## 롤백 방법

- 데이터 · 설정 변경이 없어 코드만 되돌리면 된다.
- 빠른 복구: Vercel 대시보드에서 직전 배포를 다시 Production으로 올린다(Promote / Instant Rollback).
- 코드 복구: main에서 APR-001 병합 커밋을 `git revert -m 1 <병합 커밋>`으로 되돌리고, `/sdd-cloud` 규칙대로 `deploy`를 main과 같은 커밋으로 올린다(push는 지휘자만 한다).
- 되돌리면 Approvals 화면은 FND-001의 빈 자리로 돌아가고, e2e/fnd-001-change.test.ts의 `#/approvals` 제외도 함께 되돌아간다.

## MR 설명 초안

```
[APR-001] Approvals › Lending 요청 목록

## 무엇이 바뀌나
- Approvals 화면에 Lending 탭과 요청 목록 표(열 8개)를 더한다.
- 상태 필터(In Review 기본, Approved, Rejected, All)와 "Lending · N" 건수 표시.
- 요청 유형 13종의 표시 이름과 승인 역할, 현재 역할이 올린 요청의 "Your request" 배지.
- Request ID 링크 · 행 클릭으로 검토 화면(#/review/<id>)으로 이동(이력 한 칸, 수정 키 클릭은 새 탭만).
- 긴 값은 한 줄 말줄임 + title. 1280px 가로 스크롤 없음, 400px은 표 안에서만 스크롤.

## 변경 파일
- 새: web/lib/approvals.ts, web/views/approvals.ts, 단위 테스트 3개, E2E 테스트 5개
- 수정: web/app.ts(화면 · 동작 등록, data-action 안 링크 처리), web/views/components.ts(select의 ariaLabel 선택 인자), web/styles.css(.apr-table), e2e/fnd-001-change.test.ts(#/approvals 탭 줄 확인 제외)

## 검증
- npm test 275/275, npm run lint 통과, npm run e2e 211/211
- 검증 리포트: 결함 없음 / 정합 체크: PASS

## 릴리스 관문
- 미달: 변이 점수 84.80% (기준 90, 살아남은 19건은 web/app.ts 이벤트 · 등록 줄. 16건 E2E로 확인, 3건 결과 같은 변이)
- 미달: 미결 1건 (AC43 전제 문구, Type · Requested by는 입력 계약 안에서 최대 폭을 넘을 수 없음)
- 관문 미달 상태다. 미달 항목을 해결하거나 사람이 사유를 적고 승인하기 전에는 머지하지 않는다.

## 배포 영향
- DB · 환경변수 · API · 외부 연동 · 의존성 변경 없음

자세한 내용: specs/APR-001/release-notes.md

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018M6rXVECjavpurzwd1uToU
```
