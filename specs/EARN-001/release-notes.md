# EARN-001 릴리스 노트: Earn › Vault List

- 스펙: specs/EARN-001/spec.md (상태: 승인, AC1–AC51, EX1–EX20, 미결 질문 Q1–Q42 모두 답변 반영)
- 브랜치: sdd/EARN-001 (기준 브랜치 main)
- 작성 시점 HEAD: 314fa7a. main(928b3da)은 merge-base 뒤 `specs/_cloud-state.md` 한 줄만 바뀌었다. `git merge-tree`로 충돌 없음을 확인했다

## 변경 요약

Admin의 Earn 메뉴가 빈 자리 화면("Earn")에서 볼트 목록 화면 "Earn — Vaults"로 바뀐다.

- 요약 카드: Total TVL(전체 볼트 `tvl` 합, 정확한 십진 합산 뒤 표시할 때 한 번 반올림), Depositors 합, Liquidity warnings 건수(가용 유동성이 TVL의 10% 미만인 볼트 수). 요약은 필터와 관계없이 전체 볼트로 계산한다
- 필터: Vault ID / Name 검색(앞뒤 공백 무시, 최대 500자, 한글 조합 중에는 거르지 않음), Curator 선택, Status 체크박스 3개(복수 선택, 아무것도 고르지 않으면 전체), Exposed 선택. 필터를 바꾸면 표만 다시 그려 포커스가 유지된다. 메뉴 이동·뒤로 가기·새로 고침이면 처음 상태로 돌아간다
- 표 10열: 볼트 id 링크(Vault Detail 주소로 이동, 아직 미구현이라 "Not built yet."), Curator changed 배지, TVL, Available liquidity(금액 · 비율, 10% 미만이면 행 강조와 "Low" 배지), 상태 배지, New deposits·Exposed 스위치(비활성, On/Off 글자, 검토 중 요청이 있으면 "Pending")
- [Export CSV]: 파일을 만들지 않고 토스트 "CSV exported — current filter"만 보인다. 누른 뒤 3200ms 동안 버튼이 막힌다
- [+ Register vault]: 보이기만 하고 눌러도 아무 일도 없다(모달 연결은 EARN-003)
- 역할(ops, appr, co)과 관계없이 같은 화면이다

## 변경 범위

제품 코드
- `web/views/earn.ts` (새 파일): Earn 화면 HTML(요약, 필터, 표)
- `web/lib/earn.ts` (새 파일): 필터, 유동성 경고 판정, 비율 표시, 요약 계산. 십진 계산은 `web/lib/dashboard.ts` 도우미를 함께 쓴다
- `web/app.ts`: Earn 화면 등록과 동작(검색, 필터, 행 이동, Export CSV). 공통 이벤트 처리 `onChange`에 필터 묶음 안 체크박스 분기를 더하고, `onInput`에서 체크박스를 뺐다
- `web/data/sample.ts`: 상수 `LIQ_WARN_PCT = 10` 추가
- `web/styles.css`: Earn 전용 클래스(.stats, .stat, fieldset.checks, .chk, .sw, .pend, tr.hl-warn, .earn-card 등) 추가

테스트
- 새 파일: `test/earn-001.test.ts`, `test/earn-001-change.test.ts`, `test/earn-001-verify.test.ts`, `test/earn-001-verify-2.test.ts`, `e2e/earn-001.test.ts`, `e2e/earn-001-change.test.ts`, `e2e/earn-001-verify.test.ts`, `e2e/earn-001-verify-2.test.ts`
- 기대값 수정: `e2e/dash-001.test.ts`, `e2e/fnd-001.test.ts`, `e2e/fnd-001-change.test.ts`, `e2e/fnd-001-change-2.test.ts`, `e2e/fnd-001-verify-7.test.ts` (Earn 화면 제목 "Earn" → "Earn — Vaults", FND-001 AC22 "아직 구현되지 않은 화면"에서 Earn 제외)

문서: `specs/EARN-001/` (spec, 검토 2건, dev-notes, 검증·정합 리포트, 상태 파일)

## 테스트와 린트 재실행 결과

릴리스 담당이 sdd/EARN-001 HEAD(314fa7a)에서 직접 다시 실행했다.

| 명령 | 결과 |
|---|---|
| `npm test` | 345개 통과, 실패 0 |
| `npm run lint` | 통과(종료 코드 0) |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 263개 통과, 실패 0 |

변이 테스트는 다시 실행하지 않았다(아래 관문 결과의 값을 옮겼다).

## 릴리스 관문

호출 메시지의 관문 결과: 테스트 345/345 통과(실패 0), E2E 263/263 통과(실패 0), 추적 검사 통과(스펙 항목 71개, 누락 0), 변이 분류 가 0건·나 0건(통과), 변이 점수 78.21%로 기준 90 미달(web/app.ts DOM 코드를 단위 테스트가 실행하지 않음, E2E로 확인 48건), 미결 0건(통과)

| 관문 | 값 | 통과 여부 |
|---|---|---|
| 테스트 | 345/345 통과, 실패 0 | 통과 |
| E2E | 263/263 통과, 실패 0 | 통과 |
| 추적 검사 | 스펙 항목 71개, 누락 0 | 통과 |
| 변이 분류 | 가 0건, 나 0건 | 통과 |
| 변이 점수 | 78.21% (기준 90) | 미달 |
| 미결 질문 | 0건 | 통과 |

관문 미달 상태다. 미달 항목을 해결하거나 사람이 사유를 적고 승인하기 전에는 머지하지 않는다.

미달 사유(verify-report.md 기준, 승인 판단용 참고): 살아남은 변이 68개 중 48개는 `web/app.ts`의 DOM 코드라 단위 테스트가 실행하지 않고 E2E가 잡는다(변이 594:17은 직접 넣어 E2E 실패를 확인). 나머지 20개는 "다"(어떤 입력에서도 결과가 같은 변이)로 분류됐고 정합 체크가 코드에서 다시 확인했다. "가"(결함 가능)와 "나"(스펙 미정)는 0건이다.

## 사람이 결정할 항목

없음.

- verify-report.md "스펙 질문": 없음(이전 차수 질문 1–8은 Q30–Q40으로 답이 spec.md에 반영됨)
- conformance-report.md "스펙 질문": 없음
- dev-notes.md "구현에서 정한 사항": 없음(이전에 적은 항목은 Q30–Q41 답으로 스펙에 들어갔다)
- 두 리포트의 내용은 서로 다르지 않다. 둘 다 PASS, 결함 0, 스펙 질문 0이고, conformance-report는 verify-report의 변이 "다" 20건에 이의가 없다

참고(결정 필요 아님): Q30–Q42 답은 모두 "현재 구현대로 (테스트 판단: Claude)"로 위임 답변이다. 사람이 직접 고른 답이 아니므로 승인 때 훑어볼 수 있다. verify-report의 품질 지적 4건(모두 "하")은 남아 있다. 특히 1번: Export CSV 버튼을 푸는 3200ms가 `web/app.ts`의 `toast()` 표시 시간과 따로 숫자로 적혀 있어 한쪽만 바뀔 수 있다.

## 스펙 검토가 놓친 것

개발 이후(검증·정합 체크·dev-notes)에 나온 Q30–Q42 가운데, spec-review.md와 spec-review-2.md가 지적한 Q30(비율 반올림, 검토 4-2/4-1), Q31(12자리 초과, 4-1/4-2), Q32(비활성 중 다시 그림, 4-4/4-3), Q33(비활성 뒤 포커스, 4-3/4-4), Q34·Q42(수정 키·가운데 버튼, 4-5)는 제외했다. 검토가 지적하지 않은 항목은 다음과 같다.

| 항목 | 내용 | `specs/_review-checklist.md`에 더할 한 줄 (관점 \| 대 볼 것) |
|---|---|---|
| Q35 | 스위치의 접근 이름(스크린 리더가 읽는 이름) | 접근 이름 \| 글자 라벨이 없거나 표 안에 반복되는 컨트롤(스위치, 아이콘 버튼, 행마다 같은 버튼)을 보조 기술이 무슨 이름으로 읽는지, 행끼리 구분되는지 |
| Q36 | 고른 필터 값이 데이터가 바뀌어 선택지에서 빠질 때 | 선택지의 출처 \| 데이터에서 만드는 선택지가 바뀌어 이미 고른 값이 목록에서 빠지면 선택 컨트롤과 거르기가 어떻게 되는지 |
| Q37 | 머리 버튼([Export CSV], [+ Register vault])의 고정 id | 컨트롤 id 목록 \| 입력 칸뿐 아니라 버튼, 링크, 스위치 등 테스트와 다른 스펙이 가리킬 모든 조작 요소에 고정 id가 정해져 있는지 |
| Q38 | Status 체크박스 묶음의 구조(묶음 이름 요소, 글자와 체크박스 연결) | 묶음 컨트롤 구조 \| 체크박스·라디오 묶음의 묶음 이름을 어떤 요소로 보이고 각 항목 글자를 컨트롤과 어떻게 잇는지(눌러지는 범위, 읽히는 이름) |
| Q39 | "Pending" 글자가 스위치와 같은 줄인지 아래 줄인지 | 좁은 칸의 보조 글자 배치 \| 표 칸 안에 컨트롤과 상태 글자·배지를 함께 둘 때 같은 줄인지 줄바꿈인지, 그 배치로 기준 폭에서 표가 넘치지 않는지 |
| Q40 | 경고 행 "강조"의 모양(행 배경, 글자 색, 굵기) | 강조의 모양 \| "강조한다", "눈에 띄게"처럼 모양 없는 표현에 대해 무엇에(행, 칸, 글자) 어떤 토큰을 쓰는지 판정 가능한 기준이 있는지 |
| Q41 | 스펙에 `[추정]`으로 남은 항목(Curator 선택지 순서, 검색 칸 id)이 확정되지 않은 채 개발에 들어감 | 남은 추정 \| 스펙에 `[추정]` 표시가 남아 있으면 미결 질문으로 올려 승인 전에 확정했는지 |

파일은 고치지 않았다. 사람이 보고 더한다.

## 배포 영향

| 항목 | 영향 |
|---|---|
| DB 스키마 변경과 마이그레이션 | 없음(백엔드·DB 없는 정적 웹. 데이터는 `web/data/sample.ts`) |
| 환경변수와 설정값 추가·변경 | 있음(코드 상수만): `web/data/sample.ts`에 `LIQ_WARN_PCT = 10`(유동성 경고선 %) 추가. 환경변수, `vercel.json`, 빌드 설정 변경은 없다 |
| API 변경 중 기존 호출자 영향 | 없음(API 없음). 화면 동작 변화: Earn 메뉴(`#/earn`) 제목이 "Earn"에서 "Earn — Vaults"로 바뀌고 빈 자리 화면 대신 목록이 나온다. 공통 이벤트 처리(`onChange`, `onInput`)에 체크박스 분기가 더해졌으나 main의 다른 화면에는 필터 묶음 안 체크박스가 없어 동작 변화가 없다(정합 체크 확인, E2E 263개 통과) |
| 외부 서비스 연동 변경 | 없음(변경 코드에 fetch 등 외부 호출 없음. 배포는 기존대로 Vercel `deploy` 브랜치) |
| 의존성 추가·버전 변경 | 없음(`package.json`, `package-lock.json` 변경 없음) |

## 배포 전 체크리스트

- [ ] 변이 점수 관문 미달(78.21% / 90)에 대해 사람이 사유를 적고 승인했는지, 또는 보강했는지
- [ ] Q30–Q42 위임 답변("현재 구현대로")을 사람이 받아들이는지
- [ ] main과 병합 시 충돌 없음(작성 시점 확인. 병합 직전 다시 확인)
- [ ] 병합 결과에서 `npm test`, `npm run lint`, `npm run e2e`가 통과하는지
- [ ] `web/dist/`가 커밋에 들어가지 않았는지(빌드 결과물)
- [ ] `deploy` 브랜치를 main 병합 커밋과 같은 커밋으로 올리는지(`/sdd-cloud` 범위)

## 배포 후 확인 항목

배포 주소: https://sdd-simple-test.vercel.app/

1. `#/earn`을 열거나 메뉴 Earn을 누른다: 제목 "Earn — Vaults", 버튼 [Export CSV], [+ Register vault]가 보인다. 브라우저 콘솔에 오류가 없다
2. 요약 카드: Total TVL "USDC 15.5M"(보조 "2 vaults"), Depositors "184", Liquidity warnings "1"(예시 데이터 기준 EX1, EX2)
3. 표: "Vaults · 2"와 10열, VLT-001, VLT-002 순서. VLT-002 행만 강조되고 Available liquidity 칸에 "Low" 배지
4. 검색 칸에 "002"를 한 글자씩 입력: 입력 중 포커스가 유지되고 표가 1건으로 줄며 요약 카드는 그대로
5. Status 체크박스 하나를 Tab/Space로 체크: 표만 바뀌고 포커스가 체크박스에 남는다
6. [Export CSV]를 누름: 토스트 "CSV exported — current filter", 파일 내려받기 없음, 약 3초 동안 버튼 비활성 뒤 다시 켜짐
7. [+ Register vault]를 누름: 주소·모달·토스트 변화 없음
8. 볼트 id 링크 클릭: 주소가 `#/vault/<id>`로 바뀌고 "Not built yet.". 뒤로 가기 한 번에 Earn으로 돌아오고 필터는 처음 상태
9. 다크 테마로 바꿔 경고 행, 배지, 스위치 On/Off 글자가 읽히는지
10. 창 폭 400px: 본문 전체 가로 스크롤 없이 표 영역 안에서만 가로 스크롤
11. Dashboard의 Earn 바로가기(`#dash-open-earn`), Approvals 화면 필터가 이전처럼 동작하는지(공통 이벤트 처리 변경 회귀 확인)

## 롤백 방법

- 데이터·스키마 변경이 없어 코드만 되돌리면 된다
- main에서 EARN-001 병합 커밋을 `git revert -m 1 <병합 커밋>`으로 되돌리고, `deploy` 브랜치를 그 커밋으로 올리면 Vercel이 다시 배포한다(사람 또는 `/sdd-cloud` 지휘자가 실행)
- 더 빠르게는 Vercel 대시보드에서 직전 배포(병합 전 `deploy` 커밋)를 Promote/Instant Rollback 한다. 이 경우 `deploy` 브랜치와 실제 배포가 어긋나므로 뒤이어 revert를 반영한다
- 되돌리면 Earn 메뉴는 FND-001의 빈 자리 화면("Earn")으로 돌아간다. 함께 수정된 다른 스펙 E2E 기대값도 revert로 같이 돌아간다

## MR 설명 초안

```
[EARN-001] Earn › Vault List

Earn 메뉴의 빈 자리 화면을 볼트 목록 화면 "Earn — Vaults"로 바꿉니다.

변경
- 요약 카드(Total TVL, Depositors, Liquidity warnings). 금액 합산과 10% 경고선 비교는 정확한 십진 값으로 계산
- 필터: Vault ID / Name 검색, Curator, Status(체크박스 복수 선택), Exposed. 표만 다시 그려 포커스 유지
- 10열 표: 볼트 id 링크(Vault Detail 주소로 이동), Curator changed 배지, 유동성 경고 행 강조와 "Low" 배지, 비활성 스위치(On/Off, Pending)
- [Export CSV]: 토스트만 표시(파일 생성 없음), 3200ms 동안 버튼 비활성
- [+ Register vault]: 버튼만 배치(모달 연결은 EARN-003)
- web/data/sample.ts에 LIQ_WARN_PCT = 10 추가
- 공통 onChange/onInput에 필터 묶음 안 체크박스 처리 추가(기존 화면 동작 변화 없음)
- 다른 스펙 E2E의 Earn 제목 기대값을 "Earn — Vaults"로 수정

검증
- npm test 345/345, npm run e2e 263/263, lint·typecheck 통과
- 검증 리포트 PASS(결함 0), 정합 체크 PASS(AC1–AC51, EX1–EX20, 6장 전 행 충족, 스펙 밖 변경 없음)

관문
- 변이 점수 78.21%로 기준 90 미달. web/app.ts DOM 코드는 단위 테스트가 실행하지 않으며 살아남은 변이 68개 중 48개는 E2E가 잡고 20개는 결과가 같은 변이로 분류됨(가 0, 나 0)
- 관문 미달 상태입니다. 사람이 사유를 적고 승인하기 전에는 머지하지 않습니다.

배포 영향
- DB, 환경변수, API, 외부 연동, 의존성 변경 없음. 롤백은 병합 커밋 revert 후 deploy 갱신

자세한 내용: specs/EARN-001/release-notes.md

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018M6rXUS5aLP5gZtPETNmJZ
```
