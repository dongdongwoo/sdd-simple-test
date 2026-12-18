# EARN-002 릴리스 노트: Earn › Vault 토글 — New deposits · Exposed

- 스펙: specs/EARN-002/spec.md (상태: 승인, 개발 기준 스펙 f5d9815, 보강 차수 1)
- 브랜치: sdd/EARN-002 → 기준 브랜치 main
- 검증: verify-report.md 판정 PASS(차수 1, 1회차), 정합 체크: conformance-report.md 판정 PASS(차수 1, 1회차)
- main에는 이 브랜치의 분기점 뒤로 새 커밋이 없다(`git log HEAD..main` 결과 없음).

## 변경 요약

운영자가 Earn 볼트의 신규 예치(New deposits)와 고객 앱 노출(Exposed)을 화면에서 끄고 켤 수 있다.

- Vault List(`#/earn`) 각 행의 New deposits·Exposed 스위치와 Vault Detail(`#/vault/{id}`) 머리의 [Close to new deposits]/[Reopen], [Exposed OFF]/[Exposed ON] 버튼이 같은 조작을 연다. 이전에는 스위치가 늘 비활성이었고 상세 버튼은 눌러도 아무 일이 없었다.
- 끄기: 사유 모달(Reason code 필수, Memo 선택, 500자 상한) → [Apply now]로 즉시 반영. New deposits 끄기는 `newDep`=false, `status`="Closed to New Deposits", Exposed 끄기는 `exposed`=false. 감사 기록·볼트 이력 한 건씩, 토스트 "{New deposits|Exposed} OFF applied".
- 켜기: "Why it is safe to re-enable" 사유(필수, 500자, 줄바꿈은 공백으로) → [Submit for approval]로 승인 요청 `toggle_on`(예: REQ-L-0013) 생성, 감사 기록 "Request created · Re-enable". 볼트 값은 승인 반영(APR-002) 뒤에 바뀐다.
- 같은 볼트를 대상으로 한 "In Review" 요청이 있으면 두 스위치·두 버튼이 `disabled`가 되고 "Pending" 글자가 붙는다.
- 모달을 연 뒤 값·잠금·볼트 존재가 바뀌었으면 반영하지 않고 토스트 "Changed by another action. Try again."을 보인다.
- 조작 결과는 브라우저 메모리에만 있다. 새로 고침하면 예시 데이터 초기값으로 돌아간다(R14).

## 변경 범위

제품 코드(6개 파일, +259/-13)

| 모듈 | 내용 |
|---|---|
| web/lib/vaultToggle.ts (새 파일) | 토글 계산: 현재 값, 끄기 반영, 켜기 요청 생성, 재확인(거절), 사유 다듬기, 화면 글자 |
| web/views/vaultToggle.ts (새 파일) | 끄기·켜기 모달 본문, 동작 이름(`data-action`)과 id |
| web/app.ts | 토글 이벤트 연결, 모달 열기·제출, 포커스 복귀. FND-001 공통 모달 `showModal`에 선택 인자 `fallback` 추가 |
| web/views/components.ts | FND-001 공통 부품 `reasonModalBody`에 선택 인자 `memoMax` 추가(주지 않으면 이전과 같음) |
| web/views/earn.ts | 목록 스위치에 동작 연결, 잠긴 볼트에서만 `disabled` |
| web/views/vault.ts | 상세 머리 두 버튼에 동작 연결 |

테스트: 새 파일 test/earn-002*.test.ts 4개, e2e/earn-002*.test.ts 4개. 다른 스펙의 기존 테스트 7개(test/earn-001*.test.ts 3개, test/earn-004.test.ts, e2e/earn-001*.test.ts 2개, e2e/earn-004.test.ts)에서 "스위치는 늘 disabled", "상세 버튼은 아무 일 없음"을 고정한 단언을 EARN-002 뒤 동작으로 바꿨다(dev-notes.md "다른 스펙의 기존 테스트에서 고친 단언", 정합 체크가 요구된 변화로 판정).

문서: specs/EARN-002/ 아래 스펙, 검토, 개발 노트, 검증·정합 리포트, 상태 파일.

## 테스트와 린트 재실행 결과

이 문서를 쓰면서 sdd/EARN-002 HEAD(bf4c496)에서 다시 실행했다.

| 명령 | 결과 |
|---|---|
| `npm test` | 1201개 모두 통과(fail 0, skipped 0) |
| `npm run lint` (`tsc --noEmit`) | 통과(종료 코드 0, 출력 없음) |

E2E(`npm run e2e`)와 변이 테스트는 이번에 다시 실행하지 않았다. 아래 관문 결과(지휘자 직접 실행)를 따른다.

## 릴리스 관문

지휘자가 전달한 관문 결과를 그대로 옮긴다.

> 테스트 1201/1201 통과(지휘자 직접 실행), E2E 579/579 통과(직접 실행), 추적 검사 통과, 변이 분류 가 0·나 0(다 10, E2E로 확인 69), 변이 점수 62.20% — 기준 90 미달(살아남은 79건은 모두 web/app.ts DOM 코드로 단위 테스트가 닿지 않고 E2E로 확인), 미결 0건(Q20 해석 재확인 요청은 표에 답이 있어 세지 않음). 결과: 완료(관문 미달: 변이 점수)

| 관문 | 값 | 통과 여부 |
|---|---|---|
| 단위 테스트 | 1201/1201 | 통과(이번 재실행도 1201/1201) |
| E2E 테스트 | 579/579 | 통과 |
| 추적 검사 | 통과 | 통과 |
| 변이 분류 | 가 0, 나 0 (다 10, E2E로 확인 69) | 통과 |
| 변이 점수 | 62.20% (전체 209, 잡음 130, 살아남음 79), 기준 90 | **미달** |
| 미결 질문 | 0건 | 통과 |

**관문 미달 상태다. 미달 항목을 해결하거나 사람이 사유를 적고 승인하기 전에는 머지하지 않는다.**

미달 사유 참고(검증 리포트): 살아남은 79건은 모두 web/app.ts의 DOM 이벤트·포커스 코드다. 69건은 E2E 테스트가 잡는 것으로 확인했고(verify-report.md "E2E로 확인" 목록), 10건("다")은 닿을 수 없는 방어 분기나 결과가 같은 변이라고 검증·정합 두 리포트가 같게 판단했다. 계산 코드(web/lib/vaultToggle.ts, web/views/*)는 개발 회차의 변이 점수가 100%(144/144)였다. 이것으로 승인할지는 사람이 정한다.

## 사람이 결정할 항목

### 스펙 질문 (검증·정합 리포트)

| 번호 | 내용 | 두 리포트 비교 |
|---|---|---|
| 1 | Q20 해석 재확인. Q20은 AC25·AC26·EX12(승인 반영 뒤 볼트 값)를 (a) 이 스펙이 반영 함수를 제공해 판정할지 (b) APR-002로 옮길지 물었는데, 답은 공통 결정 D16("화면 이동 버튼은 주소 이동까지만, 나머지는 대상 스펙에서 판정")이다. 스펙 작성자가 이를 (b)로 읽어 세 항목을 APR-002에서 판정하도록 적었고 0장에 "사람이 다시 확인해 달라"고 남겼다. 이 브랜치는 `payload {kind, id}` 계약만 확인했다(`kind` vdep/vexp는 APR-002 web/lib/review.ts와 같음). (b)가 맞는지, APR-002 쪽에서 AC25·AC26·EX12에 해당하는 판정이 실제로 있는지 확인이 필요하다 | verify SQ1과 conformance 스펙 질문 1이 같은 내용이다. 다르지 않다 |

### 구현에서 정한 사항 (dev-notes.md)

없음. 최초 개발 회차에 구현이 정했던 사항은 모두 Q24~Q29로 올려 스펙에 반영했다.

### 참고: 개발 뒤 나온 질문 Q24~Q29의 답은 "테스트 판단: Claude"다

Q24~Q29는 개발·검증 중에 나온 질문이고, 답이 모두 "현재 구현대로"이며 사람이 아니라 테스트 위임(Claude 판단)으로 정해졌다. 미결은 아니지만 사람이 내용을 알고 승인하는 것이 좋다.

| 질문 | 정한 내용 |
|---|---|
| Q24 | 화면을 그린 뒤 볼트가 잠겼거나 없어진 상태에서 토글을 누르면 모달을 열지 않고 다시 그린다. 토스트 없음 |
| Q25 | 필터 때문에 반영된 행이 목록에서 빠지면 포커스를 옮기지 않는다(document.body) |
| Q26 | FND-001 공통 부품에 선택 인자 `fallback`·`memoMax`를 더하고 BRW-002·BRW-004·MKT-002에는 적용하지 않는다. 그래서 Earn 토글 모달의 Memo만 500자 상한이 있고 Position·Matured 재발송 모달의 Memo는 상한이 없다(spec-review-2.md 6-3) |
| Q27 | 요청 id가 이미 있으면 APR-002 `createRequest`대로 다음 빈 번호 |
| Q28 | `rs-submit` id, `rows="4"`, 동작 이름, 감사 기록과 볼트 이력의 시각을 한 값으로 |
| Q29 | 끄기는 볼트 값 → 볼트 이력 → 감사 기록, 켜기는 요청 → 감사 기록 순서로 쓰고 중간 실패 때 되돌리기는 없다(1단계 범위 밖). 백엔드가 붙을 때 다시 정해야 한다 |

## 스펙 검토가 놓친 것

현재 spec-review.md, spec-review-2.md와 그 이전 판(이 브랜치의 git 이력)을 대 보았다. 개발 뒤 나온 Q24~Q29 가운데 Q25(필터로 행이 빠질 때 포커스, 검토 4-2·4-3), Q27의 유일성(검토 4-6), Q29 (4) 원자성(검토 1-1·1-2), Q26의 `memoMax`(검토 4-1·5-3)는 검토가 먼저 지적했다. 이들은 검토는 잡았지만 답이 구현 전에 확정되지 않아 다시 나온 것이다. 검토가 지적하지 않은 항목은 아래와 같다. 아래 "더할 한 줄"은 specs/_review-checklist.md 표(관점 | 대 볼 것 | 추가한 계기)에 넣을 제안이며, 파일은 고치지 않았다.

| 항목 | 놓친 내용 | 검토 관점 파일에 더할 한 줄 |
|---|---|---|
| Q24 | 화면을 그린 뒤 데이터가 바뀌어, 컨트롤을 누르는 순간(모달을 열기 전) 대상이 잠겼거나 없어진 경우의 동작·포커스·안내. 스펙은 모달을 연 뒤의 변경(AC29)만 정했다 | `\| 조작 시작 시점의 재확인 \| 화면을 그린 뒤 데이터가 바뀌어, 조작을 시작하는 순간(모달·확인창을 열기 전) 대상이 잠겼거나 없어졌을 때의 동작, 포커스, 안내가 정해졌는지. 실행 순간의 재확인만 정해 두지 않았는지 \| EARN-002 \|` |
| Q26 `fallback` | AC37(비활성 버튼일 때 다른 곳으로 포커스)을 지키려면 공통 모달 부품의 인터페이스를 넓혀야 한다는 것. 검토는 `memoMax`만 짚었다 | `\| 공통 부품 확장 \| AC를 지키려면 공통 부품(모달, 입력 부품 등)에 인자나 동작을 더해야 하는지 AC마다 대 보고, 그렇다면 5장에 확장 이름과 다른 스펙에 적용할지를 적었는지 \| EARN-002 \|` |
| Q28 (1) | R10이 "모든 버튼에 고정 id"를 요구하는데 모달 안 [Submit for approval]의 id가 AC·5장에 없었다 | `\| 고정 id 누락 \| 요구사항이 모든 컨트롤에 고정 id를 요구하면, 모달 안의 버튼·입력까지 포함해 AC나 5장 id 표에 빠진 컨트롤이 없는지 \| EARN-002 \|` |
| Q28 (3) | 새 컨트롤의 동작 이름(`data-action`)처럼 다른 스펙·테스트가 의존할 화면 계약 이름이 없었다 | `\| 화면 계약 이름 \| 새 컨트롤을 다른 스펙이나 테스트가 가리킬 때 쓰는 이름(동작 이름, data 속성 등)이 5장에 정해졌는지 \| EARN-002 \|` |
| Q28 (4) | 한 조작이 감사 기록과 볼트 이력 두 곳에 시각을 남길 때 같은 값 하나를 쓰는지 | `\| 한 조작의 여러 기록 \| 한 조작이 여러 기록(감사 기록, 이력, 요청 등)을 남길 때 시각·식별자 같은 공통 값을 한 번 정해 같이 쓰는지 \| EARN-002 \|` |
| Q28 (2) | 켜기 사유 textarea의 높이(`rows`) | 다른 기능에도 쓸 관점으로 일반화할 만한 항목이 아니라 줄을 제안하지 않는다(표시 세부값이고 사용자 영향이 작다) |

## 배포 영향

| 항목 | 영향 |
|---|---|
| DB 스키마 변경과 마이그레이션 | 없음. 백엔드·DB가 없는 정적 웹이고 `web/data/sample.ts`도 바뀌지 않았다. 새 필드 없음(스펙 5장). 조작 결과는 메모리에만 있다 |
| 환경변수와 설정값 추가·변경 | 없음. `vercel.json`, `package.json`, 설정 파일 변경 없음. 코드에 환경변수 참조 없음 |
| API 변경 중 기존 호출자에게 영향이 있는 것 | 있음(코드 내부 함수 한정, 외부 API 아님). FND-001 공통 부품 `showModal`(인자 `fallback`)과 `reasonModalBody`(인자 `memoMax`)에 선택 인자를 더했다. 기존 호출부(BRW-002·BRW-004·재발송 모달)는 바뀌지 않았고 인자를 주지 않으면 이전과 같다(정합 체크 확인, AC46 테스트). 화면 동작 변화: Vault List 스위치가 비활성 → 조작 가능, 상세 두 버튼이 무동작 → 모달 열기. 이에 맞춰 EARN-001·EARN-004 기존 테스트 단언을 바꿨다 |
| 외부 서비스 연동 변경 | 없음. 외부 호출(fetch 등) 없음. Vercel 배포 방식(`deploy` 브랜치 push)도 그대로다 |
| 의존성 추가·버전 변경 | 없음. `package.json`, `package-lock.json` 변경 없음 |

## 배포 전 체크리스트

- [ ] 릴리스 관문 미달(변이 점수 62.20% < 90)에 대해 사람이 사유를 적고 승인했는가(또는 미달을 해결했는가)
- [ ] "사람이 결정할 항목" 1(Q20 해석, AC25·AC26·EX12를 APR-002에서 판정)을 확인했는가
- [ ] Q24~Q29의 Claude 판단 답(특히 Q26 Memo 상한이 Earn 토글 모달에만 있는 것, Q29 되돌리기 없음)을 받아들이는가
- [ ] main이 이 브랜치 분기 뒤로 바뀌었다면 병합 뒤 `npm test`, `npm run lint`, `npm run e2e`를 다시 통과하는가(이 문서 작성 시점에는 main에 새 커밋 없음)
- [ ] `npm run build`가 통과하는가(Vercel 빌드와 같은 명령. 관문의 E2E 실행이 먼저 빌드했다)
- [ ] 병합과 `deploy` 브랜치 갱신은 `/sdd-cloud` 지휘자가 정한 범위에서 한다(이 agent는 push·머지·배포를 하지 않았다)

## 배포 후 확인 항목

배포 주소: https://sdd-simple-test.vercel.app/ (조작 결과는 메모리에만 있으므로 확인 뒤 새로 고침하면 초기값으로 돌아간다)

1. Vault List `https://sdd-simple-test.vercel.app/#/earn`
   - VLT-001 행의 New deposits 스위치(`#vdep-VLT-001`)가 활성이고 "On"이다. 행 클릭과 달리 스위치를 눌러도 상세로 이동하지 않는다.
   - 스위치를 누르면 "Close to new deposits" 모달이 열린다. [Apply now] → 토스트 "New deposits OFF applied", 스위치 "Off", Status 배지 "Closed to New Deposits".
   - 같은 스위치를 다시 누르면 "Reopen new deposits" 모달. 사유를 비우고 제출 → "Enter a reason". 사유를 넣고 [Submit for approval] → 토스트 "REQ-L-0013 created — waiting in Approvals › Lending". 그 뒤 VLT-001의 두 스위치가 비활성이고 "Pending"이 보인다.
2. Vault Detail `https://sdd-simple-test.vercel.app/#/vault/VLT-002`
   - [Exposed OFF] 버튼(`#vault-exposed`) → 모달 → [Apply now] → 토스트 "Exposed OFF applied", 버튼 글자가 "Exposed ON"으로 바뀐다.
   - [Close to new deposits] 버튼(`#vault-newdep`)도 같은 방식으로 "Reopen"으로 바뀐다.
3. Approvals `https://sdd-simple-test.vercel.app/#/approvals`: 1에서 만든 요청 REQ-L-0013(유형 toggle_on, 대상 VLT-001)이 In Review로 보인다(Approvals 화면의 표시 방식은 APR-002가 정한다. 이 문서 작성 중 화면으로 확인하지 않았다: 확인 필요).
4. 키보드: 목록에서 Tab으로 스위치에 가서 Enter/Space로 모달이 열리고, Esc로 닫으면 포커스가 스위치로 돌아온다.
5. 다크 테마와 폭 400px에서 모달·토스트가 깨지지 않는다. 브라우저 콘솔 오류가 없다.
6. 회귀: Position·Matured 재발송 사유 모달(Borrow 화면)의 Memo에 500자 상한이 생기지 않았다(공통 부품 기본 동작 유지).

## 롤백 방법

- 데이터 변경·마이그레이션·설정 변경이 없어 코드만 되돌리면 된다. 사용자 데이터는 브라우저 메모리에만 있어 정리할 것이 없다.
- 방법 1(빠름): Vercel 대시보드에서 직전 배포를 Promote(Instant Rollback)한다.
- 방법 2(코드): main에서 EARN-002 병합 커밋을 `git revert -m 1 <병합 커밋>`으로 되돌리고, `/sdd-cloud`가 정한 절차로 `deploy` 브랜치를 main과 같은 커밋으로 올린다. 되돌리면 Vault List 스위치는 다시 비활성, 상세 두 버튼은 무동작이 되고 EARN-001·EARN-004 기존 테스트의 이전 단언과 맞는다.

## MR 설명 초안

```
[EARN-002] Earn › Vault 토글 — New deposits · Exposed

## 무엇이 바뀌나
- Vault List의 New deposits·Exposed 스위치와 Vault Detail 머리의 [Close to new deposits]/[Reopen], [Exposed OFF]/[Exposed ON] 버튼을 조작할 수 있다.
- 끄기: 사유 모달(Reason code, Memo 500자) → 즉시 반영, 감사 기록·볼트 이력 기록, 토스트.
- 켜기: 사유 입력 → 승인 요청 `toggle_on` 생성(payload {kind: vdep|vexp, id}), 감사 기록. 반영은 APR-002 승인 뒤.
- 승인 대기 중인 볼트는 토글·버튼이 disabled + "Pending". 모달을 연 뒤 상태가 바뀌면 "Changed by another action. Try again."으로 거절.
- FND-001 공통 부품에 선택 인자 추가: showModal `fallback`, reasonModalBody `memoMax`. 기존 호출부 동작은 같다.

## 변경 파일
web/lib/vaultToggle.ts(새), web/views/vaultToggle.ts(새), web/app.ts, web/views/components.ts, web/views/earn.ts, web/views/vault.ts
테스트: test/earn-002*.test.ts, e2e/earn-002*.test.ts(새), EARN-001·EARN-004 기존 테스트의 "스위치 늘 disabled" 단언 갱신

## 검증
- npm test 1201/1201, npm run lint 통과, npm run e2e 579/579
- 검증 PASS, 정합 체크 PASS
- 변이 점수 62.20% (기준 90 미달). 살아남은 79건은 모두 web/app.ts DOM 코드이며 69건 E2E로 확인, 10건 도달 불가 분기. 계산 코드는 100%
- 관문 미달 상태다. 사람이 사유를 적고 승인하기 전에는 머지하지 않는다.

## 사람이 확인할 것
- Q20 해석: AC25·AC26·EX12를 APR-002에서 판정하는 것이 맞는가
- Q24~Q29 답은 테스트 위임(Claude 판단)으로 "현재 구현대로" 정해졌다

## 배포 영향
DB·환경변수·외부 연동·의존성 변경 없음. 롤백은 Vercel 직전 배포 Promote 또는 병합 커밋 revert.

상세: specs/EARN-002/release-notes.md

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018M6rXVzm7yc9n1Km2bNF2Q
```
