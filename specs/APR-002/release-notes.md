# APR-002 릴리스 노트: Approvals › Request 검토 · 승인 · 반려

- 스펙: specs/APR-002/spec.md (상태: 승인, AC1~AC62, EX1~EX25, Q1~Q36 모두 답변 반영)
- 브랜치: sdd/APR-002 (기준 main, 작성 시점 HEAD b4b334e)
- 검증 리포트: specs/APR-002/verify-report.md (PASS, 회차 1 · 차수 1)
- 정합 체크 리포트: specs/APR-002/conformance-report.md (PASS, 회차 1 · 차수 1)

## 변경 요약

- 요청 목록(Approvals)에서 요청을 열면 검토 화면(`#/review/<요청 ID>`)이 나온다. 머리에 "Review · {요청 유형}" 제목, 요약 줄(요청 ID · 대상 · 요청자 · 시각), 상태 배지(In Review / Approved / Rejected)와 [← Approvals] 버튼이 있다.
- Request 카드에 Type · Target · Change와 요청 유형별 상세 표(담보 LTV 단계, 수수료 · 최소 금액, LP · 게이트 · 마켓 등록 내용)가 보인다. 값이 달라지는 행은 강조하고 "Changed" 배지를 단다.
- Approval checks 카드에서 유형별 확인 항목을 모두 체크해야 [Approve]가 켜진다. 본인 요청이거나 승인 역할이 아니면 두 버튼과 체크 상자가 꺼지고, 배너와 버튼 옆 짧은 글자로 이유를 보인다.
- [Approve]: 요청 유형별 변경(설정 · 마켓 등록 · 노출/차단 토글 · 볼트 등록/변경 · 게이트 등록 · LP 등록/해제 · 담보 추가/제거 · 청산자 추가/제거)이 데이터에 반영되고, 상태가 Approved가 되며 감사 기록 · Change history가 남는다. Lending Settings 요청은 승인 시점에 저장 검사를 다시 돌려 실패하면 막는다. 대상이 없어졌거나 이미 바뀌었으면 "Changed by another action. Try again."으로 막는다.
- [Reject]: 모달에 사유를 10자 이상 적어야 반려된다. 반려된 요청에는 "Rejected · {사유}" 배너가 보인다.
- 요청을 만드는 공통 함수 `newReq`가 생겼다. 요청 ID가 이미 있으면 다음 빈 번호를 쓴다(EARN-004의 볼트 Edit 요청도 같은 채번을 따른다).
- 없는 요청 ID로 들어오면 "Request {ID} not found" 안내가 나온다.
- 데이터는 지금처럼 브라우저 메모리에만 있다. 새로 고치면 예시 데이터로 돌아간다(AC52).

## 변경 범위

`git diff main...HEAD --stat`: 22개 파일, 5030줄 추가, 6줄 삭제.

| 구분 | 파일 | 내용 |
|---|---|---|
| 새 모듈 | web/lib/review.ts | 승인 가능 판정, 상세 표, 승인 · 반려 처리, 유형별 반영, 채번, `recalcGrades` |
| 새 모듈 | web/views/review.ts | 검토 화면 · 반려 모달 HTML |
| 기존 수정 | web/app.ts | `review` 화면 등록, 체크 · 승인 · 반려 동작, 화면 쪽 `newReq`(토스트 포함) |
| 기존 수정 | web/lib/requests.ts | `createRequest` 채번에 겹침 건너뛰기 추가(EARN-004가 만든 함수), lib `newReq` 추가 |
| 기존 수정 | web/styles.css | `.btn.d`, `textarea`, `.card h2 .s`, `.rv-*` 규칙 추가(기존 규칙 변경 없음) |
| 테스트 | test/apr-002*.test.ts (4개), e2e/apr-002*.test.ts (4개) | 새 테스트 |
| 테스트 | e2e/fnd-001.test.ts | 검토 화면 H1 기대값을 "Review · Lending Settings change"로 바꿈(AC1에 따른 변화) |
| 문서 | specs/APR-002/ | 스펙, 검토 · 검증 · 정합 리포트, 개발 노트, 상태 파일 |

## 테스트와 린트 재실행 결과

| 명령 | 결과 | 비고 |
|---|---|---|
| `npm run lint` (= `tsc --noEmit`) | 통과 | 이번에 다시 실행 (HEAD b4b334e) |
| `npm run typecheck` | 통과 | lint와 같은 명령이라 위 결과로 갈음 |
| `npm test` | 통과 1156, 실패 0 | 다시 돌리지 않음. 호출 메시지의 관문 결과와 conformance-report.md(전체 실행)를 옮김 |
| `npm run e2e` (빌드 포함) | 통과 529, 실패 0 | 다시 돌리지 않음. 위와 같은 출처 |

정합 체크 이후 커밋은 상태 파일(b4b334e)뿐이고 `web/` · `test/` · `e2e/`는 바뀌지 않았다.

## 릴리스 관문

| 관문 | 값 | 판정 |
|---|---|---|
| 테스트 | 1156 통과 / 실패 0 | 통과 |
| E2E | 529 통과 / 실패 0 | 통과 |
| 추적 | 82항목, 누락 0 | 통과 |
| 변이 분류 | 가 0 · 나 5 (web/views/review.ts 48 · 51 · 54 · 75 · 83행 마크업 변이. Q30 답으로 스펙이 마크업 구조를 고정하지 않기로 한 부분) | 미달 |
| 변이 점수 | 95.10% (기준 90). web/app.ts의 바뀐 줄은 변이 측정 못 함, E2E로 동작 확인 | 통과 |
| 미결 | verify 스펙 질문 2건(Deactivated 볼트의 vault_change 요청은 반려로만 끝남, Deactivated 볼트도 vdep 승인으로 Active가 됨). 질문 수집에서 Q24 답으로 이미 정해졌다고 보아 더하지 않음 | 확인 필요(아래 "사람이 결정할 항목" 1 · 2) |

관문 미달 상태다. 미달 항목을 해결하거나 사람이 사유를 적고 승인하기 전에는 머지하지 않는다.

- 미달 항목: 변이 분류 "나" 5건. 모두 검토 화면 마크업 문자열(머리 버튼 묶음 `<div class="acts">`, 머리 틀, 카드 닫는 `</section>`, 강조 없는 `<tr>`)이다. Q30 답으로 마크업 구조를 단위 테스트로 고정하지 않고 배치는 B10 · B11 E2E로 본다고 정했다. 사람이 이 사유로 승인할지, 마크업 단위 테스트를 더할지 정해야 한다.
- 승인 사유 기록 칸: ____________________ (승인자 · 날짜)

## 사람이 결정할 항목

verify-report.md 스펙 질문

1. Deactivated 볼트의 vault_change 요청은 [Approve]가 활성으로 보이지만 누를 때마다 "Changed by another action. Try again."으로 막혀 반려로만 풀린다(AC54). 그동안 그 볼트의 Edit · 토글은 잠긴다(EARN-004 AC9). 의도인지 확인한다. 1단계에는 볼트를 Deactivated로 바꾸는 화면이 없어 데이터를 직접 바꿀 때만 생긴다(spec-review.md 5-1).
2. Deactivated 볼트도 toggle_on vdep 승인으로 Active가 된다(AC57 (2)). vault_change만 막고 vdep는 막지 않는 것이 의도인지 확인한다(spec-review.md 5-2).
   - 위 두 건은 호출 메시지에 따르면 질문 수집 단계에서 "Q24 답으로 이미 정해졌다"고 보아 질문으로 다시 올리지 않았다. 스펙 검토는 두 건 모두 "사람이 알고 둔 것인지 확인한다"로 남겼고 사람의 명시적 확인 기록은 찾지 못했다. 확인 필요.

conformance-report.md 스펙 질문

- 없음.

두 리포트의 차이

- verify-report.md는 위 2건을 스펙 질문으로 남겼고, conformance-report.md는 스펙 질문이 "없음"이며 6절 "vault_change 대상 Deactivated" · "vdep newDep true이지만 Active 아님" 행을 AC54 · AC57로 "충족" 판정했다. 정합 체크는 스펙에 적힌 대로 구현됐는지를 보았고, verify는 그 스펙 내용이 의도인지를 물은 것이라 판정 대상이 다르다.

dev-notes.md "구현에서 정한 사항"

3. toggle_on의 `kind`가 mexp · mblk · vexp · vdep 밖이면 대상 확인과 반영을 하지 않는다(5.1 입력 계약 밖이라고 봄).
4. 검토 화면 체크 상태는 화면 조작 상태(`ui`)가 아니라 app.ts의 요청 id별 메모리에 둔다(AC21). 새로 고치면 비워진다(AC52).

테스트 위임으로 Claude가 답한 항목(Q1~Q36)

5. 7절 미결 질문 Q1~Q36의 답이 모두 "(테스트 판단: Claude)"로 들어가 있다(Q26~Q36은 개발 뒤 "현재 구현대로"). 특히 기획 프로토타입과 다르게 정한 것: Q33(liq_remove는 아직 Removed가 아닌 첫 행, 프로토타입은 Removed 포함 첫 행), Q27(settings 승인 뒤 "Notices sent" 토스트를 띄우지 않음), Q22(fees · mins 표는 값이 다른 행만 강조, 프로토타입은 모든 행), Q24(Deactivated 볼트 vault_change 막음, 프로토타입은 막지 않음). 사람이 이 판단을 받아들이는지 확인한다.

## 스펙 검토가 놓친 것

대조 범위: 현재 spec-review.md(2fef880 이후 변경 검토), spec-review-2.md(a1663a2 이후 변경 검토)와, 이 두 파일의 이전 버전(git 이력 c7ec569, f778c47, afc0c8d, a1663a2, 2fef880, 7d24f64). 개발 이후에 나온 질문은 Q26~Q36과 verify 질문 2건이다.

이전 검토가 이미 지적한 것(놓친 것이 아님): Q26(newReq 위치, c7ec569 1-1 · f778c47 4-5), Q27(PREV · Notices sent, f778c47 4-1 · 4-2), Q28(상세 표 대상 없음, f778c47 4절 풀이), Q32(실패 뒤 포커스, f778c47 4-3 · 4-6), Q33(같은 행 여럿, f778c47 4-4), Q35(Reason 칸 Enter, f778c47 4-7), Q36(원래 값 · 표시 값 비교, spec-review-2.md 4-1), verify 질문 1 · 2(spec-review.md 5-1 · 5-2). 이 중 Q26 · Q27 · Q28 · Q32 · Q33 · Q35는 검토가 지적했는데도 스펙에 답이 반영되지 않아 개발 뒤 다시 질문이 됐다. 검토의 문제가 아니라 지적 항목이 답변 수집으로 이어지지 않은 흐름의 문제로 보인다(확인 필요).

검토가 지적하지 않았던 것

| 항목 | 내용 | specs/_review-checklist.md에 더할 줄 제안 (관점 \| 대 볼 것) |
|---|---|---|
| Q29 | 2열 상세 표(lp_register, gate_register, mkt_register)의 행 강조와 값 칸 글꼴이 정해지지 않았다. 3열 표에만 강조 규칙이 있었다 | 같은 화면 안 비슷한 부품의 표시 규칙 \| 같은 카드 · 표 부품이 유형별로 여러 모양(열 수, 항목 종류)으로 나올 때, 한 모양에만 정한 강조 · 굵기 · 배지 규칙을 나머지 모양에도 적용하는지 |
| Q30 | 검토 화면 마크업 구조(머리 틀, 버튼 묶음, 카드 닫는 위치, 행 태그)를 스펙으로 고정하는지 정하지 않아 변이 테스트에서 살아남은 변이(관문 "나" 5건)가 됐다 | 화면 구조의 검증 수준 \| 화면 마크업 구조(묶음 요소, 틀, 태그)를 스펙으로 고정할지, 배치 E2E로만 볼지. 정하지 않으면 변이 테스트에서 판정할 수 없는 변이가 남는다 |
| Q31 | 반려 실행 시 조건 깨짐(AC49)과 사유 길이 부족(AC39)이 함께일 때 어느 쪽을 먼저 적용하는지. 검토는 승인 쪽 판정 순서(AC48)만 대 보았다 | 같은 동작의 짝 동작 판정 순서 \| 한 동작(예: 승인)에 판정 순서를 정했으면 짝이 되는 동작(예: 반려 · 취소)에서도 입력 검증과 실행 시점 상태 재확인이 겹칠 때 순서를 정했는지 |
| Q34 | settings fees · mins 요청의 `payload.g`가 빈 객체일 때. 검토(2fef880 부록 A)는 "입력 계약"이라 해당 없음으로 넘겼지만 5.1 입력 계약에 빈 객체를 막는 문장은 없었다 | 입력 계약의 실제 근거 \| "입력 계약상 해당 없음"으로 넘기는 빈 값 · 빈 목록 · 빈 객체가 스펙 5절 입력 계약 문장에 실제로 적혀 있는지. 없으면 그 경우의 동작을 묻는다 |

파일은 고치지 않았다. 사람이 보고 더한다.

## 배포 영향

| 항목 | 판정 |
|---|---|
| DB 스키마 변경과 마이그레이션 | 없음. 백엔드 · DB가 없고 데이터는 브라우저 메모리의 예시 데이터다. 5.4에서 필드(`requests[].reason`, `vaults[].vg`, `gates[].initial`, `liqs[].gate`)를 쓰지만 메모리 객체에만 있다. `localStorage` 등 저장소 사용 없음(`web/`에서 grep 확인) |
| 환경변수와 설정값 추가 · 변경 | 없음. package.json, vercel.json, stryker.config.json, tsconfig 등 설정 파일이 diff에 없다 |
| API 변경 중 기존 호출자에게 영향이 있는 것 | 있음(코드 내부 함수, 외부 API 아님). `web/lib/requests.ts`의 `createRequest`가 같은 id가 이미 있으면 다음 빈 번호를 쓰고 `seq.req`를 쓴 번호 + 1로 둔다. 기존 호출자는 EARN-004 볼트 Edit 제출(web/lib/vault.ts). 겹치는 id가 없으면 결과가 이전과 같고 EARN-004 테스트는 모두 통과했다. 새 공개 함수 `newReq`(lib, app.ts) 추가. HTTP API는 없음 |
| 외부 서비스 연동 변경 | 없음. 외부 호출 없음(6절 "외부 호출 실패: 해당 없음") |
| 의존성 추가 · 버전 변경 | 없음. package.json · package-lock.json이 diff에 없다 |

## 배포 전 체크리스트

- [ ] 릴리스 관문의 변이 분류 미달(나 5건)을 해결하거나, 사람이 사유를 적고 승인한다
- [ ] "사람이 결정할 항목" 1 · 2(Deactivated 볼트 처리)를 확인한다
- [ ] "사람이 결정할 항목" 5(테스트 위임으로 Claude가 정한 Q1~Q36 답)를 확인한다
- [ ] 선행 스펙 FND-001, APR-001, LST-001이 main에 병합돼 있는지 확인한다(c21250f에서 LST-001 병합 확인 기록 있음. 머지 시점에 다시 확인 필요)
- [ ] main과 충돌 없이 병합되는지, 병합 뒤 `npm test` · `npm run lint` · `npm run e2e`가 통과하는지 확인한다(main이 그 뒤 바뀌었다면 다시 실행)
- [ ] `web/dist/`가 커밋에 들어가지 않았는지 확인한다(diff --stat에는 없음)

## 배포 후 확인 항목

배포 주소: https://sdd-simple-test.vercel.app/ (Vercel이 `deploy` 브랜치 push로 배포)

1. `#/approvals`에서 REQ-L-0012를 눌러 `#/review/REQ-L-0012`로 가는지, H1 "Review · Lending Settings change", 배지 "In Review"가 보이는지
2. 역할 ops로 같은 화면: [Reject] · [Approve] · 체크 상자 3개가 비활성이고 배너 "You cannot approve your own request."와 "Own request" 글자가 보이는지(EX1)
3. 역할 appr로 체크 3개를 키보드(Tab · Space)로 체크하면 [Approve]가 켜지는지. [Approve]를 누르면 토스트 "REQ-L-0012 approved — applied", 배지 "Approved", 버튼 없음, 감사 기록 맨 앞 "Approved · Lending Settings change"가 보이는지(EX5, EX7)
4. 새로 고친 뒤 역할 appr로 [Reject] → 모달에 "Need data"(9자) 입력 → "Reason must be at least 10 characters"와 모달 유지(EX9). "  Missing impact memo  " 입력 → 토스트 "REQ-L-0012 rejected", 배너 "Rejected · Missing impact memo"(EX10)
5. `#/review/REQ-L-9999` → "Request REQ-L-9999 not found"와 [← Approvals](EX21)
6. 라이트 · 다크 테마, 폭 1280px · 400px에서 본문 가로 스크롤 없이 보이는지, 브라우저 콘솔 오류가 없는지
7. Earn › Vault 상세에서 볼트 Edit 요청을 만들면 토스트 "REQ-L-00xx created — waiting in Approvals › Lending"이 뜨고 요청 목록에 생기는지(채번 변경 영향 확인)

## 롤백 방법

- 데이터 변경이 없어 코드만 되돌리면 된다.
- 방법 1: Vercel 대시보드에서 직전 배포(Production)를 다시 Promote한다(Instant Rollback).
- 방법 2: main에서 이 스펙의 병합 커밋을 `git revert -m 1 <병합 커밋>`으로 되돌린 뒤, 정해진 절차(`/sdd-cloud` 지휘자)로 `deploy` 브랜치를 main과 같은 커밋으로 올린다. 서브에이전트는 이 명령을 실행하지 않는다.
- 되돌리면 web/lib/requests.ts의 채번 변경도 함께 되돌아간다. EARN-004 볼트 Edit 요청은 이전 채번으로 돌아가며 동작에는 영향이 없다(겹치는 id가 없는 예시 데이터 기준).

## MR 설명 초안

```
[APR-002] Approvals › Request 검토 · 승인 · 반려

## 무엇이 바뀌나
- 요청 검토 화면(#/review/<ID>) 추가: 머리(제목 · 요약 · 상태 배지), Request 카드(유형별 상세 표), Approval checks 카드
- 승인 가능 조건(승인 역할, 본인 요청 불가, 확인 항목 전부 체크)과 이유 배너 · 버튼 옆 글자
- [Approve]: 요청 유형별 반영, Approved, 감사 기록, Change history. settings는 저장 검사 재실행, 대상 없음 · 이미 바뀜은 막음
- [Reject]: 사유 10자 이상, Rejected, 반려 사유 배너
- 요청 생성 공통 함수 newReq 추가, createRequest 채번에 겹침 건너뛰기 추가(EARN-004 볼트 Edit도 따름)

## 변경 파일
- 새: web/lib/review.ts, web/views/review.ts
- 수정: web/app.ts, web/lib/requests.ts, web/styles.css(규칙 추가만), e2e/fnd-001.test.ts(검토 화면 H1 기대값)
- 테스트: test/apr-002*.test.ts, e2e/apr-002*.test.ts

## 검증
- npm test 1156 통과 · npm run e2e 529 통과 · lint/typecheck 통과
- 추적 82항목 누락 0, 변이 점수 95.10%(기준 90)
- 검증 · 정합 체크 PASS

## 관문 미달
- 변이 분류 "나" 5건(web/views/review.ts 48·51·54·75·83행 마크업 변이, Q30 답으로 마크업 구조를 고정하지 않기로 함)
- 해결하거나 사람이 사유를 적고 승인하기 전에는 머지하지 않는다

## 사람이 확인할 것
- Deactivated 볼트의 vault_change 요청은 반려로만 끝남, Deactivated 볼트도 vdep 승인으로 Active가 됨(Q24)
- 테스트 위임으로 Claude가 답한 Q1~Q36(Q26~Q36은 개발 뒤 "현재 구현대로")

## 배포 영향
- DB · 환경변수 · 외부 연동 · 의존성 변경 없음
- 내부 함수 createRequest 채번 동작 변경(겹치는 id가 있을 때만 다름)

자세한 내용: specs/APR-002/release-notes.md

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018M6rXSGSLVfugrk6vBqow1
```
