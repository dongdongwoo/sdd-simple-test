# BRW-004 릴리스 노트: Borrow › Position Detail

- 스펙: specs/BRW-004/spec.md (상태: 승인)
- 브랜치: sdd/BRW-004 (기준 브랜치 main)
- 검증: verify-report.md 판정 PASS(1회차, 차수 1), conformance-report.md 판정 PASS(1회차, 차수 1)

## 변경 요약

- Borrow 목록에서 포지션을 누르면 지금까지 빈 자리("Not built yet.")였던 Position Detail 화면(`#/position/<ID>`)이 열린다.
- 머리: 포지션 ID 제목, Status · Grade · Hold 배지, 마켓 · 담보 · 만기(D-day) 줄, [← Positions], 조건이 맞을 때만 [Resend notice].
- 배너: Grade가 있을 때 Grade 색조로 알림 상태(sent · failed · —), 청산가와 대비 %, Max Borrow LTV로 돌아가기 위한 상환액 · 추가 담보량을 보인다.
- 탭 두 개(주소에 탭 값을 둔다)
  - Overview: LTV(Grade 배지 함께), 담보 · 차입 값, 단계값, 오라클 상태 배지, 단계 구간 게이지(Max · Alert 1 · Alert 2 · LLTV 경계선과 현재 LTV 막대, 눈금 글자 6개).
  - History: 포지션 사건 목록(시각 · 주체 · 사건 · Detail). 없으면 "No events".
- [Resend notice]: 사유 입력 모달 → Apply now 순간 다시 판정 → 알림 시각 갱신, History 맨 위 행, 감사 기록 추가, 토스트 "Notice resent". 조건이 그 사이 깨졌으면 아무것도 바꾸지 않고 다시 그린다.
- 없는 포지션 ID는 "Position <ID> not found" 안내를 보인다.
- 데이터는 지금처럼 메모리 예시 데이터이고, 실제 알림 발송은 하지 않는다(1단계 범위).

## 변경 범위

제품 코드
- `web/lib/position.ts`(새 파일): 상환액 · 추가 담보 계산, 게이지 위치, 오라클 배지, History 사건 글자
- `web/views/position.ts`(새 파일): Position Detail 화면 HTML
- `web/views/components.ts`: 공통 부품 `banner()`, `gauge()` 추가
- `web/styles.css`: 배너 · 게이지 · Position Detail 스타일 추가. `#view > .banner{overflow-wrap:anywhere}`는 기존 EARN-004 Vault Detail의 Pending 배너에도 걸린다(공백 없는 긴 글자일 때만 줄바꿈이 달라짐)
- `web/app.ts`: `position` 화면 등록, `pos-back` · `pos-resend` 동작, 재발송 뒤 포커스

테스트
- 새 단위 테스트: `test/brw-004.test.ts`, `test/brw-004-html.test.ts`, `test/brw-004-change.test.ts`, `test/brw-004-verify.test.ts`
- 새 E2E: `e2e/brw-004.test.ts`, `e2e/brw-004-verify.test.ts`
- 기존 E2E 기대값 수정 3곳(빈 자리 화면을 가정하던 단언): `e2e/brw-001.test.ts`, `e2e/fnd-001.test.ts`, `e2e/fnd-001-change.test.ts`

문서: `specs/BRW-004/`(spec, 검토, 검증, 정합 리포트, 개발 노트, 상태 파일)

변경하지 않은 것: `package.json`, `package-lock.json`, `vercel.json`, `web/data/`(diff 없음)

## 테스트와 린트 재실행 결과

이 문서를 쓰며 sdd/BRW-004 HEAD(`80fad4e`)에서 다시 실행했다.

| 명령 | 결과 |
|---|---|
| `npm test` | 756개 통과, 실패 0 |
| `npm run lint` | 통과(종료 코드 0) |
| `npm run typecheck` | 통과(종료 코드 0) |
| `npm run e2e`(빌드 포함) | 428개 통과, 실패 0 |
| 변이 테스트 | 다시 실행하지 않았다(아래 관문 값은 verify-report.md의 값) |

## 릴리스 관문

호출 메시지의 관문 결과를 그대로 옮긴다.

| 관문 | 값 | 통과 여부 |
|---|---|---|
| 테스트 | 756 통과 · 실패 0 | 통과 |
| E2E | 428 통과 · 실패 0 | 통과 |
| 추적 | 추적 검사: 통과 | 통과 |
| 변이 분류 | 가 0건, 나 0건(다 15건, E2E로 확인 29건) | 통과 |
| 변이 점수 | 86.98%, 기준 90 | 미달 — 살아남은 44건 중 32건은 `web/app.ts` DOM 코드로 단위 테스트가 닿지 않음. `web/app.ts`를 빼면 96.08% |
| 미결 | 0건(리포트 스펙 질문 없음, dev-notes의 Detail 칸 `min-width:160px`은 Q32 답으로 정해짐, [추정] · 보류 없음) | 통과 |

관문 미달 상태다. 미달 항목을 해결하거나 사람이 사유를 적고 승인하기 전에는 머지하지 않는다.

참고(사유 판단용): verify-report.md에 따르면 `web/app.ts`의 살아남은 변이 32건 중 29건은 E2E(`e2e/brw-004.test.ts`)가 잡는 것으로 분류됐고, 3건(`app.ts:749`, `754`, `773`)은 결과가 같은 변이("다")다. 정합 체크도 "다" 15건을 코드에서 확인했다고 적었다.

## 사람이 결정할 항목

verify-report.md와 conformance-report.md의 "스펙 질문"은 이번 차수에서 둘 다 "없음"이다. 이전 차수 질문(검증 9건, 정합 6건)은 모두 Q24~Q33으로 spec.md에 답이 반영됐다. 두 리포트의 내용은 서로 다르지 않다.

Q24~Q33은 모두 "현재 구현대로 (테스트 판단: Claude)"로 답해졌다. 사람이 직접 답한 것이 아니므로, 머지 전에 아래 판단이 의도와 맞는지 한 번 보는 것을 권한다.

| 항목 | 정해진 내용 |
|---|---|
| Q24 / AC61 | Repaid · Liquidated인데 `debt` > 0이 남은 포지션도 LTV를 계산해 보이고 게이지를 그린다(Grade 배지 · 배너 · 버튼은 없음) |
| Q25 / AC10 | `notice.t`가 "Alert 1 (email)"처럼 숫자로 읽을 수 없으면 [Resend notice]를 숨긴다 |
| Q26 / AC57 | 재발송 거절 사유는 포지션 없음 · 표시 조건 불일치 두 가지뿐 |
| Q27 / AC62 | 단계값 · LLTV는 원값 그대로 보인다(아주 작으면 "1e-7%") |
| Q28 / AC23 | Market closed 오라클 배지는 neu |
| Q29 / AC46 | 게이지에 네 경계선(Max · Alert 1 · Alert 2 · LLTV) |
| Q30 / AC47 | 눈금 글자는 6등분 칸, "0%" 왼쪽 · "70%" 오른쪽 · 나머지 가운데 |
| Q31 / AC55 | Overview LTV 칸의 Grade는 `GT[Grade]` 색조 배지 |
| Q32 / AC60 | 1280px · 400px 판정. 400px에서는 History 표가 `.table-wrap` 안에서만 가로 스크롤될 수 있다 |
| Q33 / AC40 | 고정 id `pos-back`, `pos-resend`, `pos-tab-overview`, `pos-tab-history` |

dev-notes.md "구현에서 정한 사항"(모두 스펙 범위 안의 구현 방법이며 남은 결정은 없다)
- Apply now 뒤 포커스: 공통 모달이 닫힌 뒤 `queueMicrotask`로 `pos-resend` → `pos-back` → (not found) 옮기지 않음 순으로 정한다(AC54, AC59). FND-001 함수는 바꾸지 않았다.
- 다시 그리는 사이 포지션이 없어지면 `positionHtml`이 FND-001 `notFoundHtml`을 돌려준다(AC56, AC58, AC59).
- History Detail 칸 `min-width:160px` + `overflow-wrap:anywhere`. 최소 폭 값은 Q32 답(현재 구현대로)으로 정해졌다.

추가로 사람이 결정할 것: 변이 점수 관문 미달(86.98%)을 사유를 적고 승인할지.

## 스펙 검토가 놓친 것

spec-review.md · spec-review-2.md와 대조했다. Q26(감사 기록 대상, spec-review 4-2), Q27(단계값 자릿수, spec-review-2 4-1), Q32(AC60 판정 폭, spec-review 4-1)는 검토가 이미 지적했다. Q33은 스펙 작성 때부터 `[추정]`으로 표시된 항목의 확정이라 놓친 것으로 보지 않았다. 아래는 검토가 지적하지 않았는데 개발 · 검증 뒤에 나온 항목이다. `specs/_review-checklist.md`는 고치지 않았다.

| 항목 | 검토 관점 파일에 더할 한 줄(관점 / 대 볼 것) |
|---|---|
| Q24: Repaid · Liquidated인데 `debt` > 0일 때 6장 행("LTV —, 게이지 없음")과 AC20 · AC24(상태를 보지 않는 공통 계산)가 서로 다른 결과를 요구 | 상태별 규칙과 계산 규칙의 겹침 / 상태(status)로 정한 표시 규칙과 상태를 보지 않는 계산 규칙이 함께 걸리는 입력(예: 종료 상태인데 잔액이 남음)에서 두 규칙이 같은 결과를 내는지 |
| Q25: `notice.t`의 7번째 글자부터 숫자로 읽을 때 "Alert 1 (email)"처럼 뒤에 글자가 붙은 값 | 문자열에서 값 뽑기 / 문자열 필드의 일부를 숫자 · 코드로 읽는 규칙이 있으면, 그 필드의 형식이 입력 계약에 있는지와 형식에서 벗어난 값의 처리가 정해졌는지 |
| Q28: AC23 Market closed 배지 색조가 정해지지 않음 | 배지 · 상태 표시의 빠진 값 / 배지나 상태 표시를 나열할 때 모든 경우에 글자와 색조가 함께 정해졌는지 |
| Q29: AC46이 Alert 2 경계선만 말하고 나머지 경계에 선을 그리는지는 말하지 않음 | 예외 하나만 적은 규칙 / "X만 다르게 한다"는 문장이 있으면 나머지 항목의 기본 처리가 따로 적혀 있는지 |
| Q30: AC47 "고르게 나눈 위치"의 글자 정렬(칸 안 왼쪽 · 가운데 · 오른쪽, 점 위 가운데)이 정해지지 않음 | 배치 문구의 기준점 / 위치를 "고르게", "나란히"처럼 적은 곳에서 기준점(칸 · 점)과 정렬, 양 끝 처리가 E2E로 잴 수 있게 정해졌는지 |
| Q31: AC55 "배지로 보여도 된다"처럼 선택을 열어 둠 | 허용형 문구 / "~해도 된다", "~할 수 있다"로 둔 표시 방식이 있으면 고른 쪽과 그 세부(색조 등)를 정했는지 |

## 배포 영향

| 항목 | 영향 |
|---|---|
| DB 스키마 변경과 마이그레이션 | 없음(DB 없음, 데이터는 메모리 예시 데이터. `web/data/` 변경 없음) |
| 환경변수와 설정값 추가 · 변경 | 없음(`vercel.json`, `package.json` 변경 없음) |
| API 변경 중 기존 호출자에게 영향이 있는 것 | 없음(API 없음). 화면 주소 `#/position/<ID>`가 빈 자리에서 상세 화면으로 바뀌고 `?tab=Overview|History`를 받는다. 공통 부품 `banner()`, `gauge()`는 추가만 했다. 공통 스타일 `#view > .banner{overflow-wrap:anywhere}`가 기존 Vault Detail(EARN-004) 배너에도 적용된다(긴 공백 없는 글자의 줄바꿈만 달라짐) |
| 외부 서비스 연동 변경 | 없음(재발송은 실제 발송 없이 데이터만 바꾼다) |
| 의존성 추가 · 버전 변경 | 없음(`package.json`, `package-lock.json` 변경 없음) |

## 배포 전 체크리스트

- [ ] 변이 점수 관문 미달(86.98%, 기준 90)을 해결하거나 사람이 사유를 적고 승인했다
- [ ] Q24~Q33("테스트 판단: Claude"로 정해진 답)을 사람이 보고 이의가 없다
- [ ] 위 "스펙 검토가 놓친 것"의 제안 줄을 `specs/_review-checklist.md`에 더할지 정했다
- [ ] main을 sdd/BRW-004에 병합한 뒤(또는 병합 결과에서) `npm test`, `npm run lint`, `npm run e2e`가 통과한다
- [ ] `web/dist/`가 커밋에 들어 있지 않다(빌드 결과)
- [ ] 배포는 `/sdd-cloud`가 main 병합 뒤 `deploy`를 main과 같은 커밋으로 올리는 방식으로만 한다

## 배포 후 확인 항목

배포 주소: https://sdd-simple-test.vercel.app/

- Borrow 목록에서 POS-0084를 누른다 → `#/position/POS-0084`, 제목 "POS-0084", Status · Grade 배지, 배너, Overview 탭이 선택된 상태로 열린다. 콘솔 오류가 없다.
- Overview: LTV 칸에 Grade 배지, 게이지에 경계선 4개와 현재 LTV 막대, 눈금 글자 6개가 보인다.
- History 탭을 누른다 → 주소에 `tab=History`, 사건 표가 보이고 머리 · 배너는 그대로다. 뒤로 가기 기록이 늘지 않는다.
- [Resend notice]가 보이는 포지션에서 눌러 사유를 넣고 Apply now → 토스트 "Notice resent", 배너 알림 시각 갱신, History 맨 위 "Notice resent" 행. Cancel · ✕ · Esc로 닫으면 아무것도 바뀌지 않는다.
- [← Positions] → `#/borrow`, All 탭과 처음 필터.
- `#/position/POS-9999` → "Position POS-9999 not found".
- 라이트 · 다크 테마와 폭 400px에서 본문 · 카드에 가로 스크롤이 없다(History 표는 표 영역 안에서만 스크롤될 수 있다).
- 영향 확인: Vault Detail(EARN-004)의 Pending 배너가 이전과 같이 보인다.
- 새로 고침하면 재발송 결과가 초기값으로 돌아간다(메모리 데이터, 정상 동작).

## 롤백 방법

- DB · 설정 · 외부 연동 변경이 없어 코드만 되돌리면 된다.
- main의 병합 커밋을 `git revert -m 1 <병합 커밋>`으로 되돌리고, `deploy` 브랜치를 그 커밋으로 올리면 Vercel이 다시 배포한다. 또는 Vercel 대시보드에서 직전 배포를 다시 Promote한다.
- 되돌리면 Position Detail이 빈 자리 화면으로 돌아가므로, 기존 E2E 3곳(`e2e/brw-001.test.ts`, `e2e/fnd-001.test.ts`, `e2e/fnd-001-change.test.ts`)의 기대값도 함께 되돌려진다(같은 병합에 들어 있음).

## MR 설명 초안

```
[BRW-004] Borrow › Position Detail

## 무엇이 바뀌나
- 포지션 상세 화면(#/position/<ID>)을 빈 자리에서 실제 화면으로 채웠다.
  - 머리(Status · Grade · Hold 배지, 마켓 · 만기 줄, ← Positions, Resend notice)
  - Grade 배너(알림 상태, 청산가 대비, Max LTV 복귀 상환액 · 추가 담보)
  - Overview 탭(LTV, 단계값, 오라클 배지, 단계 게이지) · History 탭(사건 목록)
  - Resend notice: 사유 모달 → 실행 순간 재판정 → 알림 시각 · History · 감사 기록 갱신
- 공통 부품 banner(), gauge()와 스타일을 추가했다.
- 빈 자리 화면을 가정하던 기존 E2E 기대값 3곳을 새 화면에 맞게 고쳤다.

## 검증
- npm test 756 통과, npm run lint · typecheck 통과, npm run e2e 428 통과
- 검증 리포트 PASS, 정합 체크 PASS(AC1~AC62, EX1~EX40 충족)
- 변이 점수 86.98%(기준 90 미달). 살아남은 44건 중 32건은 web/app.ts DOM 코드로
  단위 테스트가 닿지 않으며 그중 29건은 E2E가 잡는다. app.ts를 빼면 96.08%.
  → 사유 승인 필요

## 배포 영향
- DB · 환경변수 · API · 외부 연동 · 의존성 변경 없음
- 공통 스타일 #view > .banner 줄바꿈 규칙이 Vault Detail 배너에도 적용됨

## 리뷰어 확인 요청
- Q24~Q33 답이 "현재 구현대로(테스트 판단: Claude)"로 정해졌다. 의도와 맞는지 확인 부탁.

상세: specs/BRW-004/release-notes.md

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018M6rXUDgSffM4s3bCoSakv
```
