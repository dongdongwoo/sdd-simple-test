# BRW-002 릴리스 노트: Borrow › Position List — Maturity 뷰

- 스펙: specs/BRW-002/spec.md (상태: 승인, AC1~AC49, EX1~EX25, Q1~Q29 답변 반영)
- 기준 브랜치: main, 작업 브랜치: sdd/BRW-002
- 검증: verify-report.md 판정 PASS(보강 차수 2), conformance-report.md 판정 PASS(보강 차수 2)

## 변경 요약

- Borrow — Positions 화면의 Maturity 탭이 "Not built yet." 대신 카드 "Due within 7 days or past due · n"을 보여 준다. 대상은 Active이고 만기 D-7 이내이거나 만기가 지난 포지션이며(`debt`와 관계없음), 만기일이 이른 순으로 정렬한다.
- 표 열: Position, Investor, Market, D-day, Repayment Due, Last Notice, Grade, 동작 열(머리 빈 칸). 만기 당일·경과 D-day는 빨강 굵게, 마지막 알림이 Failed인 행은 강조 배경으로 보인다. Grade 칸에는 All 뷰와 같은 오라클 상태 배지가 붙는다.
- 행(동작 열 밖)이나 Position 링크를 누르면 Position Detail(`#/position/<id>`)로 간다. Position Detail은 아직 빈 자리(BRW-004)라 주소 이동까지만 된다.
- 조건(AC22~AC25)이 맞는 행에 [Resend notice] 버튼(id `brw-resend-<포지션 id>`)이 생긴다. 누르면 사유 입력 모달이 열리고 [Apply now]로 확인하면 마지막 알림을 즉시 Sent로 바꾸고 포지션 사건 이력·감사 기록에 "Notice resent"/"Resend notice"를 같은 시각으로 남긴다. 토스트 "Notice resent". 실제 메일 발송이나 요청 목록 생성은 없다.
- 모달이 열린 사이 조건이 바뀌면 아무것도 바꾸지 않고 토스트 "Changed by another action. Try again."을 보인다. 버튼을 누르는 순간 이미 조건이 바뀌었으면 모달 없이 다시 그리고, 포커스를 같은 id 버튼 → 그 행의 Position 링크 → 그대로 순으로 둔다(AC48).
- 역할 제한·횟수 제한은 없다.

## 변경 범위

`git diff main...HEAD --stat`: 25개 파일, 3372줄 추가, 7줄 삭제.

| 모듈 | 내용 |
|---|---|
| web/lib/borrow.ts | Maturity 계산(`maturityPositions`, `alertLevel`, `canResend`, `applyResend`), 타입 `BrwNotice`·`ResendResult`, `BrwPosition.notice`·`BrwCollat.a2` 선택 필드 |
| web/views/borrow.ts | Maturity 카드·행(`maturityHtml`, `maturityRowHtml`), `MAT_COLUMNS`, `MAT_TEXT`, `resendDesc`, `resendButtonId`, `BRW_ACTIONS.resend`, `borrowHtml`의 Maturity 분기 |
| web/app.ts | [Resend notice] 동작 등록(FND-001 `reasonModal` 사용), `focusAfterResendStale` |
| test/brw-001.test.ts, e2e/brw-001.test.ts | Maturity 탭 "Not built yet." 단언을 Liquidation 탭에만 적용(R12에 따른 변화) |
| test/brw-002*.test.ts (6개), e2e/brw-002*.test.ts (6개) | 새 단위·E2E 테스트 |
| specs/BRW-002/ | 스펙, 검토·검증·정합 리포트, 개발 노트, 상태 파일 |

package.json, package-lock.json, vercel.json, web/data/, web/styles.css, web/index.html은 바뀌지 않았다.

## 테스트와 린트 재실행 결과

릴리스 준비 단계에서 sdd/BRW-002(커밋 54037ba)에서 직접 다시 실행했다.

| 명령 | 결과 |
|---|---|
| `npm test` | 594개 통과, 실패 0 |
| `npm run lint` (`tsc --noEmit`) | 통과 (오류 없음) |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 384개 통과, 실패 0 |

변이 테스트는 다시 돌리지 않았다(아래 관문 값은 verify-report.md의 결과).

## 릴리스 관문

호출 메시지의 `관문 결과:`를 그대로 옮긴다.

| 관문 | 값 | 통과 여부 |
|---|---|---|
| 테스트 | 594 통과·실패 0 | 통과 |
| E2E | 384 통과·실패 0 | 통과 |
| 추적 | 추적 검사: 통과 | 통과 |
| 변이 분류 | 가 0건, 나 0건 (다 13건, E2E로 확인 19건) | 통과 |
| 변이 점수 | 84.47%, 기준 90 | 미달 — 살아남은 32건 중 19건은 web/app.ts DOM 코드로 E2E가 잡음, 13건은 동작 차이 없음 |
| 미결 | 1건 | 미달 — [Apply now] 뒤 그 행·버튼이 사라질 때 포커스 위치 미정, verify-report·conformance-report 스펙 질문. 보강 차수 2라 스펙 보강 절차를 건너뜀 |

**관문 미달 상태다. 미달 항목을 해결하거나 사람이 사유를 적고 승인하기 전에는 머지하지 않는다.**

- 변이 점수 미달 사유 판단 자료: 살아남은 32건 중 19건은 단위 테스트가 실행하지 않는 `web/app.ts`(DOM 코드)의 변이이며 verify-report.md "E2E로 확인" 표에 잡는 E2E 테스트가 하나씩 적혀 있다. 13건("다")은 실행되지 않는 방어 분기·V8 정렬 비교·항상 참인 조건으로, conformance-report.md "변이 분류 이의: 없음"에서 다시 확인되었다.
- 미결 1건: 아래 "사람이 결정할 항목" 1번.
- 사람 승인 사유 기록란: (사람이 적는다)

## 사람이 결정할 항목

### 스펙 질문

1. **[Apply now] 뒤 그 행(버튼)이 사라질 때 포커스 위치** (AC47, AC49, AC40, B13)
   - 상황 ①: 모달을 연 뒤 그 포지션이 Maturity 목록 대상에서 빠지고(예: EX25, MKT-1120 만기가 2026-11-25로 바뀜) [Apply now]로 반영하면, 다시 그린 표에 행이 없어 `document.activeElement`가 BODY가 된다.
   - 상황 ②: AC40으로 거절되어(EX16, 토스트 "Changed by another action. Try again.") 다시 그린 표에서 버튼이 사라질 때도 포커스가 정해져 있지 않다.
   - 선택지: AC48과 같은 순서(같은 id 버튼 → 그 행의 Position 링크 → 옮기지 않음)를 쓸 것인지, 다른 곳(예: 카드 제목)에 둘 것인지.
   - 현재 구현: FND-001 모달의 opener 복귀(같은 id 요소, 없으면 `body`)만 적용된다. 테스트로 고정하지 않았다.
   - 두 리포트의 내용: verify-report.md와 conformance-report.md가 같은 질문을 적었다. verify-report.md는 재현 절차(키보드 Enter로 모달을 열고 `state.data`를 바꾼 뒤 [Apply now] Enter → BODY)를 더 자세히 적었고, conformance-report.md는 AC40을 근거 목록에 더해 EX16(거절) 경우를 예로 들었다. verify-report.md도 본문 끝에 AC40 거절 경우를 적어서 다루는 범위는 같다. 서로 어긋나는 내용은 없다.

### 구현에서 정한 사항 (dev-notes.md)

1. 동작 열 머리는 빈 `<th></th>`로 두었다(AC9 "빈 칸"). 스펙 문구와 같으며 따로 결정할 것은 없다. 확인만 하면 된다.

### 스펙에 남아 있는 사람 답변 점검 (spec.md 0장 "사람이 다시 볼 것")

이번 릴리스에서 새로 생긴 질문은 아니지만 스펙이 사람 확인을 요청한 항목이다.
- Q10: 답의 기호 "(가)"와 답의 내용("현재 저장 가격으로 계산" = 질문의 (나))이 다르다. 내용대로 AC42에 반영되었다.
- Q11: 열 이름을 본문 표기 "Repayment Due", "Last Notice"로 바꿨다.
- Q15 · Q22: 바뀐 Q22 답이 줄바꿈 변환과 `maxlength` 500 제한을 뺐다. BRW-004 Q15와 같은 규칙이어야 하는지 확인 필요.
- Q19: 만기일 당일을 만기 경과로 보아 프로토타입(`dday(...)<0`)보다 강조·Liquidatable 범위가 하루 넓다.

## 스펙 검토가 놓친 것

| 항목 | 검토 관점 파일(specs/_review-checklist.md)에 더할 한 줄 |
|---|---|
| [Apply now] 확인 뒤 다시 그린 화면에서 모달을 연 버튼(또는 그 행)이 사라질 때 포커스 위치. spec-review.md · spec-review-2.md는 버튼을 누르는 순간 어긋난 경우(AC48)와 모달을 닫을 때의 복귀(AC47)는 대 보았지만, 확인(반영 또는 거절)으로 데이터가 바뀌어 복귀 대상이 없어지는 경우는 지적하지 않았다. 검증·정합 체크에서 처음 나왔다. | `\| 동작 뒤 포커스 대상 소멸 \| 모달 확인·삭제·상태 변경처럼 화면을 다시 그리는 동작마다, 동작이 성공·거절된 뒤 원래 포커스 대상(연 버튼, 그 행)이 사라지면 포커스를 어디에 두는지 \| BRW-002 \|` |

dev-notes.md "구현에서 정한 사항"(동작 열 빈 머리)은 스펙 AC9에 이미 적혀 있어 검토가 놓친 것으로 보지 않는다.

## 배포 영향

| 항목 | 영향 |
|---|---|
| DB 스키마 변경과 마이그레이션 | 없음 (백엔드·DB 없음. 데이터는 `web/data/sample.ts` 메모리 상태이고 이 파일은 바뀌지 않았다. 타입에 예시 데이터에 이미 있던 `notice`, `a2` 필드를 적었을 뿐이다) |
| 환경변수와 설정값 추가·변경 | 없음 (vercel.json, package.json 변경 없음) |
| API 변경 중 기존 호출자에게 영향이 있는 것 | 없음 (HTTP API 없음). 화면 동작 변화는 Maturity 탭 본문이 "Not built yet."에서 카드로 바뀐 것뿐이며 스펙 R12가 요구한 것이다. 모듈 내보내기는 추가만 있다 |
| 외부 서비스 연동 변경 | 없음 (재발송은 메일 발송·외부 호출 없이 상태만 바꾼다, AC28) |
| 의존성 추가·버전 변경 | 없음 (package.json, package-lock.json 변경 없음) |

## 배포 전 체크리스트

- [ ] 릴리스 관문 미달 2건(변이 점수 84.47%, 미결 1건)에 대해 해결하거나 사람이 승인 사유를 위 "사람 승인 사유 기록란"에 적었다
- [ ] "사람이 결정할 항목" 1번(포커스 위치)을 결정했다. 지금 동작(BODY)으로 내보내고 후속 스펙에서 정할지, 이번에 스펙을 고칠지 정한다
- [ ] spec.md 0장 "사람이 다시 볼 것"(Q10, Q11, Q15 · Q22, Q19)을 확인했다. 특히 BRW-004와 Memo 규칙이 맞는지 확인 필요
- [ ] main 병합 직전에 sdd/BRW-002를 최신 main과 합친 상태에서 `npm test`, `npm run lint`, `npm run e2e`가 다시 통과한다 (이 노트의 결과는 커밋 54037ba 기준이다)
- [ ] `npm run build`가 성공한다 (`web/dist/`는 커밋하지 않는다)

## 배포 후 확인 항목

배포 주소: https://sdd-simple-test.vercel.app/ (`deploy` 브랜치 push 뒤 Vercel 배포 완료 후)

1. Borrow — Positions 화면에서 Maturity 탭을 연다. 카드 제목이 "Due within 7 days or past due · 2"이고 행이 POS-0061, POS-0066 순인지 본다(예시 데이터 기준, EX1).
2. 표 머리 8칸(Position, Investor, Market, D-day, Repayment Due, Last Notice, Grade, 빈 칸)과 Last Notice 배지("… · Sent" / "… · Failed"), Failed 행 강조, D-0 이하 D-day 빨강 굵게를 라이트·다크 두 테마에서 본다.
3. POS-0061의 [Resend notice]를 누른다. 모달 제목 "Resend notice", 설명 "Resend the last notice (…) to INV-…."를 본다. Cancel·✕·Esc로 닫으면 아무 기록 없이 포커스가 버튼으로 돌아오는지 본다.
4. 다시 열어 Reason을 고르고 [Apply now]를 누른다. 토스트 "Notice resent", 그 행 Last Notice가 Sent로 바뀌고 Failed 강조가 없어지는지, 감사 기록에 "Resend notice"가 생기는지 본다.
5. 행 빈 곳·Position 링크를 누르면 `#/position/<id>`로 이동하고, 동작 열 빈 곳을 누르면 이동하지 않는지 본다.
6. 키보드(Tab, Enter)만으로 3~4를 할 수 있는지, 폭 400px에서 본문 전체가 가로로 스크롤되지 않는지 본다.
7. All 탭과 Liquidation 탭("Not built yet.")이 이전과 같은지 본다. 브라우저 콘솔에 오류가 없는지 본다.

## 롤백 방법

- DB·설정·의존성 변경이 없으므로 코드만 되돌리면 된다. 데이터 정리는 필요 없다(재발송 기록은 메모리 상태라 새로 고침하면 초기값으로 돌아간다).
- main에서 BRW-002 병합 커밋을 `git revert -m 1 <병합 커밋>`으로 되돌린 뒤, `/sdd-cloud`의 규칙대로 `deploy` 브랜치를 그 main 커밋으로 올리면 Vercel이 다시 배포한다.
- 급할 때는 Vercel 대시보드에서 이전 배포(BRW-002 병합 전)를 Promote/Rollback한다.
- 되돌리면 Maturity 탭은 다시 "Not built yet."을 보인다. `test/brw-001.test.ts`, `e2e/brw-001.test.ts`의 단언 변경도 같이 되돌아가므로 테스트는 맞게 유지된다.

## MR 설명 초안

```
[BRW-002] Borrow › Position List — Maturity 뷰

## 무엇을 바꾸나
- Maturity 탭에 "Due within 7 days or past due · n" 카드를 그린다 (Active, 만기 D-7 이내·경과, 만기일 오름차순).
- 열: Position, Investor, Market, D-day, Repayment Due, Last Notice, Grade, 동작. 만기 당일·경과 강조, Failed 알림 행 강조, 오라클 상태 배지.
- [Resend notice]: 사유 모달 → 마지막 알림을 Sent로 갱신하고 사건 이력·감사 기록에 같은 시각으로 남김. 실행 순간 재판정(AC40), 누르는 순간 재판정과 포커스 처리(AC46, AC48).

## 변경 파일
- web/lib/borrow.ts, web/views/borrow.ts, web/app.ts
- test/brw-002*.test.ts, e2e/brw-002*.test.ts (새 파일)
- test/brw-001.test.ts, e2e/brw-001.test.ts: Maturity 탭 "Not built yet." 단언을 Liquidation에 한정

## 확인
- npm test 594 통과 / npm run lint 통과 / npm run e2e 384 통과
- 검증 PASS, 정합 체크 PASS (보강 차수 2)

## 릴리스 관문 (미달 2건, 사람 승인 필요)
- 변이 점수 84.47% (기준 90): 살아남은 32건 중 19건은 web/app.ts DOM 코드로 E2E가 잡음, 13건은 동작 차이 없음
- 미결 1건: [Apply now] 뒤 그 행·버튼이 사라질 때 포커스 위치 미정

## 배포 영향
DB·환경변수·API·외부 연동·의존성 변경 없음.

자세한 내용: specs/BRW-002/release-notes.md

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018M6rXUDgSffM4s3bCoSakv
```
