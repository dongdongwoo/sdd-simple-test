# MKT-005 릴리스 노트: Markets › Gates 조작 (동기화 재시도 · 청산자 추가 · 해제)

- 스펙: specs/MKT-005/spec.md (상태: 승인)
- 브랜치: sdd/MKT-005 (기준 main)
- 근거 리포트: verify-report.md (PASS, 보강 차수 1), conformance-report.md (PASS, 보강 차수 1), dev-notes.md

## 변경 요약

Markets › Gates 화면에서 MKT-004가 그려 두기만 했던 세 버튼이 이제 동작한다.

- [Retry sync] (Enter · Vault 자동 게이트 명단 카드): 누르면 재시도 Tx(`TX-<seq>`, signer 포함)가 즉시 Confirmed로 기록되고, 그 게이트의 대기 행(Add pending · Removal pending)이 Member · Removed로 확정된다. 감사 기록 1건과 토스트 1개가 남고, 포커스는 그 게이트의 Gate 칸 링크로 간다(AC1~AC12, AC46).
- [+ Add liquidator] (Liquidator 게이트 명단 카드): "Add liquidator" 모달이 열린다. 기관 선택, KYB(읽기 전용), 주소, 주소 지정 문서를 받는다. KYB 미완료 기관, 주소 빔, 문서 빔이면 제출하지 않고 안내한다. 제출하면 `liq_add` 승인 요청(REQ-L-xxxx)이 만들어지고 명단은 승인 전까지 바뀌지 않는다(AC13~AC24, AC37~AC39, AC48).
- [Remove] (청산자 행): 활성 청산자가 1명뿐이면 막고 안내한다. 아니면 "Remove liquidator · <열린 게이트 이름>" 모달에서 Reason을 받아 `liq_remove` 승인 요청을 만든다. 요청 대상 게이트는 청산자 행의 `gate`(없으면 LG-01)이며 열린 카드와 다를 수 있다. 모달이 열린 사이 데이터가 바뀌면 "Changed by another action. Try again."으로 막는다(AC25~AC31, AC35, AC40, AC45, AC47).
- Registered가 아닌 Liquidator 게이트의 명단 카드에서는 [+ Add liquidator]와 [Remove]가 보이지 않는다(R14, AC44). MKT-004 표시 조건이 바뀌는 부분이다.
- 승인 반영(APR-002 `approveRequest`) 뒤에는 추가 · 해제 결과가 모든 Liquidator 게이트 명단 카드에 보인다(AC33, AC34).

## 변경 범위

`git diff main...HEAD --stat`: 21개 파일, +3206 / -16

| 구분 | 파일 |
|---|---|
| 계산 (신규) | web/lib/gateActions.ts |
| 모달 화면 (신규) | web/views/gateActions.ts |
| 명단 카드 표시 (수정) | web/views/gates.ts (`liqRowHtml`, `liqCardHtml`에 `canEdit` 조건) |
| 이벤트 연결 (수정) | web/app.ts (MKT-005 절, import 추가) |
| 단위 테스트 (신규) | test/mkt-005.test.ts, test/mkt-005-verify.test.ts, test/mkt-005-change.test.ts |
| E2E (신규) | e2e/mkt-005.test.ts, e2e/mkt-005-verify.test.ts, e2e/mkt-005-change.test.ts |
| E2E (기존 수정) | e2e/mkt-004.test.ts, e2e/mkt-004-verify.test.ts, e2e/mkt-004-change.test.ts (MKT-005 전 "버튼 무동작" 단언을 모달 열림 · Esc 닫힘으로 바꿈) |
| 스펙 문서 | specs/MKT-005/* |

package.json, package-lock.json, vercel.json, web/index.html, web/styles.css, web/data/sample.ts는 바뀌지 않았다.

## 테스트와 린트 재실행 결과

릴리스 준비 단계에서 sdd/MKT-005 HEAD(408de04)로 직접 다시 실행했다.

| 명령 | 결과 |
|---|---|
| `npm test` | 통과 (1306개, 실패 0) |
| `npm run lint` | 통과 |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 통과 (650개, 실패 0, 약 10분) |

변이 테스트는 다시 돌리지 않았다(아래 관문 결과는 검증 리포트 값).

## 릴리스 관문

호출 메시지의 관문 결과를 그대로 옮긴다.

> 테스트 통과(npm test 1306개, 실패 0) / E2E 통과(npm run e2e 650개, 실패 0) / 추적 통과(추적 검사: 통과, 스펙 항목 전부 테스트 있음) / 변이 분류 미달(가 0건, 나 2건: conformance-report.md 변이 분류 이의 2건(web/app.ts:1086, 1094, 화면 재그리기 전 남은 버튼)을 다에서 나로 옮김. 다 35건, E2E로 확인 88건) / 변이 점수 미달(61.30%, 기준 90. 살아남은 변이 대부분이 단위 테스트로 잡을 수 없는 web/app.ts DOM 연결 코드이고 E2E로 확인됨. lib·views만은 98% 수준) / 미결 0건으로 봄(dev-notes 남은 2건은 질문 수집에서 입력 계약 밖·스펙에 이미 답 있음으로 제외, 정합 체크 스펙 질문 3번(재그리기 전 남은 버튼)은 입력 계약 밖, 1번은 문구 제안). 결과: 완료(관문 미달: 변이 분류, 변이 점수)

| 관문 | 값 | 통과 여부 |
|---|---|---|
| 테스트 | npm test 1306개, 실패 0 | 통과 |
| E2E | npm run e2e 650개, 실패 0 | 통과 |
| 추적 | 스펙 항목 전부 테스트 있음 | 통과 |
| 변이 분류 | 가 0, 나 2(web/app.ts:1086, 1094), 다 35, E2E로 확인 88 | 미달 |
| 변이 점수 | 61.30% (기준 90) | 미달 |
| 미결 질문 | 0건으로 봄 | 통과 |

관문 미달 상태다. 미달 항목을 해결하거나 사람이 사유를 적고 승인하기 전에는 머지하지 않는다.

참고(판단 재료, 승인을 대신하지 않음)
- 변이 점수: 살아남은 125개 중 122개가 web/app.ts(DOM 이벤트 연결)이고 stryker 명령이 단위 테스트만 돌린다. 그중 88건은 E2E로 잡히는 것이 검증 리포트에 기록돼 있다. lib · views만 보면 98% 수준이다.
- 변이 분류 "나" 2건: 화면을 다시 그리기 전에 데이터가 바뀐 뒤 남아 있는 버튼을 누를 때의 동작이다(아래 "사람이 결정할 항목" 1). 실제 앱에서는 모든 변경 뒤 `render()`가 화면을 다시 그리므로 사용자 조작으로는 생기기 어렵다(확인 필요: 다른 탭 · 백엔드 연동 이후에도 그런지).

## 사람이 결정할 항목

| 번호 | 출처 | 내용 | 현재 구현 |
|---|---|---|---|
| 1 | conformance-report 스펙 질문 3, 변이 분류 이의 1 · 2 | 화면을 다시 그리기 전에 데이터가 바뀐 뒤 남아 있는 버튼을 누를 때의 동작이 스펙에 없다. (가) 열린 Liquidator 게이트가 Registered가 아니게 된 뒤 남은 [+ Add liquidator] (나) `liqs`가 줄어 순번에 해당하는 행이 없는 [Remove] | (가) 모달을 열지 않고 안내도 없음 (나) 아무 동작 없음. 모달을 열지, 안내를 띄울지 결정 필요. 이 결정이 변이 분류 관문 "나" 2건을 정리한다 |
| 2 | conformance-report 스펙 질문 1 | 2장 "제외"는 버튼의 표시 조건을 MKT-004 범위로 두는데 R14 · AC44는 이 스펙이 표시 조건을 정한다. 제외 문구에 "R14는 예외"를 적을지 | 스펙 문구 제안. 구현은 R14대로 |
| 3 | dev-notes "구현에서 정한 사항" 1, verify-report 스펙 질문 1, conformance-report 스펙 질문 2 | `liq_remove` 대상 게이트 id가 `gates`에 없을 때 | 요청을 만들지 않고 "Changed by another action. Try again." (5.1 입력 계약으로는 생기지 않음) |
| 4 | dev-notes "구현에서 정한 사항" 2, verify-report 스펙 질문 2, conformance-report 스펙 질문 4 | 재시도 Tx 해시의 16진 4자리 | `Math.random()`으로 0~0xffff를 뽑아 4자리 0 채움(프로토타입은 4자리가 안 될 수 있음). AC9 형식에 맞음 |
| 5 | spec.md Q17~Q25 (테스트 판단: Claude) | Q17~Q25 답은 모두 "(테스트 판단: Claude)"로 적혀 있고 Q20~Q25는 "현재 구현대로"다. 사람이 따로 확인했는지는 레포에서 확인하지 못했다 | 확인 필요 |
| 6 | spec.md 0장 "사람이 먼저 볼 것", spec-review.md 6-1 | Remove 모달은 제목 "Remove liquidator · <열린 게이트>"와 안내 "Removed from this gate only. Other gates are not changed."를 보이지만, 요청 대상은 청산자 행의 `gate`(없으면 LG-01)이고 승인 결과는 모든 Liquidator 게이트 카드에 반영된다(EX24). Liquidator 게이트가 둘 이상일 때 화면 문구와 실제 결과가 다르다 | 스펙대로 구현. 알고 정한 것인지 사람 확인 필요 |

두 리포트의 차이
- 변이 분류: verify-report.md는 web/app.ts:1086(조건 → false 등 6건 중 해당분)과 1094(2건)를 "다"(어떤 입력에서도 결과가 같음)로 분류했고, conformance-report.md는 그중 2건을 "나"(스펙이 정하지 않은 동작)로 이의를 냈다. 관문 결과는 정합 체크 쪽을 따랐다(나 2건, 다 35건).
- 스펙 질문: verify-report.md는 위 3 · 4만 적었고, conformance-report.md는 1 · 2를 더 적었다. 3 · 4는 두 리포트 내용이 같다.

## 스펙 검토가 놓친 것

스펙 검토 리포트(spec-review.md, spec-review-2.md)와 대조했다. spec-review-2.md 4-2가 같은 주소 행이 여럿일 때와 대상 게이트를 정하는 시점을 지적했으므로 Q20 · Q21은 검토가 잡았으나 개발 전에 답이 정해지지 않은 것이고 놓친 것으로 세지 않았다. Q25(추정 항목 확정), 위 3(입력 계약 밖), 4(형식은 AC9에 있음)도 세지 않았다.

| 항목 | 개발 이후 나온 곳 | specs/_review-checklist.md에 더할 한 줄 제안 |
|---|---|---|
| 동작 직후 포커스 위치(Retry sync 뒤, Q22 · AC46) | 개발 · 검증, spec Q22 | `\| 동작 뒤 포커스 \| 버튼 동작이 화면을 다시 그리거나 그 버튼을 없애고 비활성으로 만들 때 키보드 포커스가 어디로 가는지 \| MKT-005 \|` |
| 모달을 닫는 경로별 포커스 복귀(제출로 닫힐 때, 연 버튼이 사라졌을 때, Q23 · AC47) | 개발 · 검증, spec Q23 | `\| 모달 닫힘 경로 \| 모달이 취소 · 제출 · 오류 안내 각 경로로 닫힐 때 포커스가 돌아갈 곳과, 연 버튼이 닫힌 뒤 사라지거나 비활성이 된 경우 \| MKT-005 \|` |
| 제출 때 재확인의 비대칭(Remove는 다시 판정, Add는 게이트 상태를 다시 보지 않음, Q24 · AC48) | 개발 · 검증, spec Q24 | `\| 제출 시점 재확인 \| 모달 · 폼을 연 때의 전제 조건(대상 상태, 표시 조건)을 제출할 때 다시 확인하는지를 같은 화면의 모든 제출 동작마다 정했는지 \| MKT-005 \|` |
| 다시 그리기 전 남은 컨트롤(정합 체크 스펙 질문 3, 변이 분류 "나" 2건) | 정합 체크 | `\| 다시 그리기 전 남은 컨트롤 \| 화면이 다시 그려지기 전에 데이터가 바뀌어 표시 조건이 깨진 컨트롤(사라져야 할 버튼, 가리키는 행이 없어진 버튼)을 누를 때의 결과 \| MKT-005 \|` |
| 범위 "제외" 문구와 요구사항의 충돌(정합 체크 스펙 질문 1, R14 vs 제외) | 정합 체크 | `\| 제외 범위와 요구사항의 충돌 \| "제외"에 적은 다른 스펙의 범위를 이 스펙의 요구사항이 바꾸고 있지 않은지, 바꾼다면 예외로 적었는지 \| MKT-005 \|` |

파일은 고치지 않았다. 사람이 보고 더한다.

## 배포 영향

| 항목 | 영향 |
|---|---|
| DB 스키마 변경과 마이그레이션 | 없음 (DB 없음. 상태는 브라우저 메모리의 예시 데이터, `web/data/sample.ts` 변경 없음) |
| 환경변수와 설정값 추가 · 변경 | 없음 (`vercel.json`, `package.json` 변경 없음) |
| API 변경 중 기존 호출자에게 영향이 있는 것 | 없음 (서버 API 없음). 화면 내부 영향은 있음: MKT-004 명단 카드에서 Registered가 아닌 Liquidator 게이트의 [+ Add liquidator] · [Remove]가 사라지고(R14), 세 버튼이 무동작에서 동작으로 바뀐다 |
| 외부 서비스 연동 변경 | 없음 (재시도 Tx는 즉시 Confirmed로 기록하는 모의 동작이고 외부 호출 없음) |
| 의존성 추가 · 버전 변경 | 없음 (package.json, package-lock.json 변경 없음) |

## 배포 전 체크리스트

- [ ] 릴리스 관문 미달 2건(변이 분류, 변이 점수)을 해결하거나 사람이 사유를 적고 승인했다
- [ ] "사람이 결정할 항목" 1(다시 그리기 전 남은 버튼)을 결정했다. 현재 구현을 받아들이면 그 뜻을 스펙에 남긴다
- [ ] "사람이 결정할 항목" 5 · 6(Claude 판단 답, Remove 모달 문구와 실제 결과의 차이)을 확인했다
- [ ] MKT-004 · APR-002가 main에 병합된 상태와 이 브랜치가 충돌 없이 합쳐지는지 확인했다(이 브랜치는 main을 병합한 상태. 병합 뒤 main이 더 나아갔는지 확인 필요)
- [ ] main 병합 뒤 `npm test`, `npm run lint`, `npm run e2e`가 다시 통과했다
- [ ] `web/dist/`가 커밋되지 않았다(Vercel이 `npm run build`로 만든다)

## 배포 후 확인 항목

배포 주소 https://sdd-simple-test.vercel.app/ 에서 Markets › Gates 화면을 연다.

1. Enter 게이트(EG-01) 명단 카드: 대기 행이 있으면 [Retry sync]가 활성이다. 누르면 토스트 1개가 뜨고, 대기 행이 Member · Removed로 바뀌며 동기화 표시가 Synced, [Retry sync]가 비활성이 된다. 포커스가 Gate 칸의 EG-01 링크에 있다. Activity(감사 기록)에 재시도 기록 1건이 맨 위에 있다.
2. Liquidator 게이트(LG-01) 명단 카드: [+ Add liquidator]를 누르면 "Add liquidator" 모달이 열린다. KYB In review 기관을 고르면 제출이 막히고, 주소 · 문서를 비우면 안내가 뜬다. KYB 완료 기관과 값을 채워 제출하면 "REQ-L-…" 요청 생성 토스트가 뜨고 모달이 닫히며 포커스가 [+ Add liquidator]로 돌아온다. 명단은 바뀌지 않는다.
3. 같은 카드에서 Member 행의 [Remove]: 모달 제목이 "Remove liquidator · DAP Liquidator Gate 01"이다. Reason을 비우면 안내, 채워 제출하면 요청이 만들어지고 그 행이 Removal pending이 되어 [Remove]가 사라진다. Member가 1명만 남은 상태에서 [Remove]를 누르면 막는 토스트가 뜬다.
4. 승인 화면(APR-002)에서 위 요청을 승인하면 Gates 명단 카드에 추가 · 해제가 반영된다.
5. Registered가 아닌 Liquidator 게이트(예시 데이터에 있으면)의 명단 카드에 [+ Add liquidator] · [Remove]가 없다. 예시 데이터에 그런 게이트가 있는지는 확인 필요.
6. 라이트 · 다크 테마, 폭 400px에서 모달과 명단 카드가 깨지지 않고 본문이 가로로 스크롤되지 않는다. Tab · Enter · Esc만으로 세 동작을 끝낼 수 있다. 브라우저 콘솔에 오류가 없다.

## 롤백 방법

- DB · 설정 · 의존성 변경이 없어 코드만 되돌리면 된다.
- main에서 MKT-005 병합 커밋을 `git revert -m 1 <병합 커밋>`으로 되돌리고, `deploy` 브랜치를 그 커밋으로 올리면 Vercel이 다시 배포한다(push는 사람 또는 `/sdd-cloud` 지휘자가 한다).
- 더 빠르게는 Vercel 대시보드에서 직전 배포를 Promote(Instant Rollback)한다. 이 경우 `deploy` 브랜치와 실제 배포가 어긋나므로 뒤이어 revert 커밋을 올린다.
- 되돌린 뒤에는 MKT-004 버튼이 다시 무동작이 된다. MKT-004 E2E 3개 파일은 MKT-005 동작을 전제로 고쳐졌으므로 revert에 함께 포함되어야 한다(병합 커밋 revert면 함께 되돌아간다).
- 메모리 상태라 되돌릴 데이터는 없다.

## MR 설명 초안

```
[MKT-005] Markets › Gates 조작: Retry sync · Add liquidator · Remove liquidator

## 내용
- [Retry sync]: 재시도 Tx를 즉시 Confirmed로 기록하고 그 게이트의 대기 행을 확정한다. 감사 기록 · 토스트 · 포커스(AC46)
- [+ Add liquidator]: Add liquidator 모달(기관 · KYB · 주소 · 주소 지정 문서), 입력 검사 뒤 `liq_add` 승인 요청 생성
- [Remove]: 마지막 활성 청산자 보호, Remove liquidator 모달(Reason), 제출 때 재판정(AC40), `liq_remove` 승인 요청 생성. 대상 게이트는 청산자 행의 `gate`(없으면 LG-01)
- Registered가 아닌 Liquidator 게이트 카드에서 [+ Add liquidator] · [Remove]를 숨김(R14, AC44, MKT-004 표시 조건 변경)
- 신규: web/lib/gateActions.ts, web/views/gateActions.ts. 수정: web/app.ts, web/views/gates.ts
- MKT-004 E2E 3개 파일의 "버튼 무동작" 단언을 모달 동작 기준으로 고침

## 검증
- npm test 1306/1306, npm run e2e 650/650, lint · typecheck 통과
- 검증 PASS, 정합 체크 PASS (specs/MKT-005/verify-report.md, conformance-report.md)

## 릴리스 관문: 미달 2건
- 변이 분류: 나 2건(web/app.ts:1086, 1094, 다시 그리기 전 남은 버튼의 동작이 스펙에 없음)
- 변이 점수: 61.30% (기준 90). 살아남은 변이 대부분이 web/app.ts DOM 연결 코드이고 88건은 E2E로 확인. lib · views는 98% 수준
- 관문 미달 상태다. 미달 항목을 해결하거나 사람이 사유를 적고 승인하기 전에는 머지하지 않는다

## 사람이 결정할 항목
- 다시 그리기 전 남은 [+ Add liquidator] · [Remove]를 누를 때의 동작
- Q17~Q25 Claude 판단 답 확인, Remove 모달 문구("this gate only")와 실제 요청 대상 · 반영 범위의 차이
- 자세한 내용: specs/MKT-005/release-notes.md

## 배포 영향
DB · 환경변수 · 외부 연동 · 의존성 변경 없음. 롤백은 병합 커밋 revert.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018M6rXSabz8BMkagzd4ChEb
```
