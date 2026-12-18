# MKT-006 릴리스 노트: Markets › Register gate (Modal)

- 스펙: specs/MKT-006/spec.md (상태: 승인)
- 브랜치: sdd/MKT-006 (기준: main)
- 작성일: 2026-12-18

## 변경 요약

Markets의 Gates 화면에서 [+ Register gate]를 누르면 게이트 등록 모달이 열린다(지금까지는 아무 동작이 없었다).
- 사용자는 Gate type(Enter, Liquidator, Vault)을 고르고 Name과 Gate contract address를 입력한 뒤 [Read from chain]으로 체인 값을 읽는다(1단계라 모의 데이터 `GATE_CAND` 조회, Pass · Fail 결과와 자동 확인 표는 보이지 않는다).
- 이름은 열 때 유형별 기본 이름("DAP {유형} Gate {nn}")으로 채워지고, 유형을 바꾸면 고치지 않은 이름만 새 기본 이름으로 바뀐다. 주소 칸은 빈 칸으로 열리고 유형을 바꿔도 유지된다.
- [Submit for approval]은 읽기 결과가 있고 이름 · 주소가 비어 있지 않을 때만 활성이며, 비활성일 때는 버튼 왼쪽에 사유("Read from chain first" 또는 "Enter a gate name")가 보인다.
- 제출하면 `gate_register` 승인 요청이 만들어지고(감사 기록 포함) 토스트가 뜨며 모달이 닫힌다. 게이트 목록(`gates`)은 승인 전에는 바뀌지 않는다.
- ops, appr, co 역할만 열고 제출할 수 있다. lp는 모달이 열리지 않고 제출도 거절된다.

## 변경 범위

제품 코드
- web/lib/registerGate.ts (새 파일): 읽기, 기본 이름, 제출 판정, 요청 생성
- web/views/registerGate.ts (새 파일): 모달 본문과 버튼 줄 HTML
- web/app.ts: Register gate 모달 열기, 유형 변경, 이름 · 주소 입력, 읽기, 제출 연결. `onChange` · `onInput` · `onCompositionEnd`에 RG 모달 분기 추가
- web/styles.css: `.rg-*` 배치 규칙

테스트
- 새 파일: test/mkt-006.test.ts, test/mkt-006-change.test.ts, test/mkt-006-verify.test.ts, test/mkt-006-verify-change.test.ts, e2e/mkt-006.test.ts, e2e/mkt-006-change.test.ts, e2e/mkt-006-verify.test.ts, e2e/mkt-006-verify-change.test.ts
- 고친 파일: e2e/mkt-004.test.ts "AC34"([+ Register gate] 무동작 단언을 "모달이 열려도 선택 게이트 · 주소가 바뀌지 않음"으로 바꿈. MKT-006 R1 · AC1이 대체)

문서: specs/MKT-006/ 아래 스펙, 검토, 개발 노트, 검증 · 정합 리포트, 상태 파일

## 테스트와 린트 재실행 결과

릴리스 담당이 sdd/MKT-006 HEAD(a5fd881)에서 직접 다시 실행했다.

| 명령 | 결과 |
|---|---|
| `npm test` | 통과 (1368개, 실패 0) |
| `npm run lint` (`tsc --noEmit`) | 통과 |
| `npm run e2e` (빌드 포함) | 통과 (702개, 실패 0) |

변이 테스트는 다시 돌리지 않았다(아래 관문 결과는 지휘자 전달값과 verify-report.md 기준).

## 릴리스 관문

지휘자가 전달한 관문 결과(그대로 옮김):

> 테스트 통과(npm test 1368개, 실패 0, 지휘자 직접 실행) / E2E 통과(npm run e2e 702개, 실패 0, 직접 실행) / 추적 통과 / 변이 분류 미달(가 0건, 나 1건: web/app.ts:1202 lp 제출 거절 뒤 포커스, 화면 조작으로는 닿지 않는 상태. 다 32건, E2E로 확인 97건) / 변이 점수 미달(47.37%, 기준 90. 살아남은 변이 대부분이 단위 테스트로 잡을 수 없는 web/app.ts 화면 연결 코드이고 E2E로 확인됨. lib 100%, views 92.5%) / 미결 0건으로 봄(lp 거절 뒤 포커스는 화면 조작으로 생기지 않는 입력 계약 밖 상태, 길이 상한은 5.1이 이미 답함, 질문 수집 커밋에 더하지 않은 항목 기록). 결과: 완료(관문 미달: 변이 분류, 변이 점수)

| 관문 | 값 | 통과 여부 |
|---|---|---|
| 테스트 | npm test 1368개, 실패 0 | 통과 |
| E2E | npm run e2e 702개, 실패 0 | 통과 |
| 추적 | conformance-report.md AC1~AC50, EX1~EX27, 6장, Q1~Q26 전부 충족 | 통과 |
| 변이 분류 | 가 0, 나 1(web/app.ts:1202 id 65), 다 32, E2E로 확인 97 | 미달 |
| 변이 점수 | 47.37% (기준 90). lib 100%, views 92.5% | 미달 |
| 미결 질문 | 0건으로 봄 (아래 "사람이 결정할 항목" 참고) | 통과(지휘자 판단) |

관문 미달 상태다. 미달 항목을 해결하거나 사람이 사유를 적고 승인하기 전에는 머지하지 않는다.

미달 사유(승인 판단 참고용)
- 변이 점수: 247개 중 살아남은 130개는 대부분 web/app.ts 화면 연결 코드다. 단위 테스트(`test/`)는 app.ts를 부르지 않아 stryker로는 잡히지 않고, 그중 97개는 검증 담당이 임시 사본으로 E2E가 잡는 것을 확인했다. 32개는 결과가 같은 변이("다", 방어 분기 등)다.
- 변이 분류 "나" 1건: lp 제출 거절 뒤 포커스 위치를 스펙이 정하지 않았다. 화면 조작으로는 닿지 않는 상태다(역할을 바꾸면 AC32대로 모달이 닫힌다).

## 사람이 결정할 항목

1. lp 제출 거절(`denied`, AC49) 뒤 포커스 위치
   - 출처: verify-report.md 스펙 질문 2, conformance-report.md 스펙 질문 1 (두 리포트 내용 같음)
   - 현재 구현: 버튼 줄을 다시 그리고 포커스를 다시 그린 활성 [Submit for approval]에 돌린다. 입력 재판정 실패(AC48)는 `rg-addr`로 옮기는데 권한 거절은 스펙에 없다.
   - 함께 정할 것: AC49 "사유 글자는 보이지 않는다"가 권한 사유만 뜻하는지(같은 상태에서 읽기 전이면 입력 사유 "Read from chain first"는 남는다).
   - 재현은 모달을 연 채 역할 값만 lp로 바꿔야 하며 화면 조작으로는 생기지 않는다. 지휘자는 미결 0건으로 봤다(입력 계약 밖 상태).
2. 이름 · 주소 칸에 길이 상한(`maxlength`)이 없다
   - 출처: dev-notes.md "구현에서 정한 사항", verify-report.md 스펙 질문 1, conformance-report.md 스펙 질문 2 (세 곳 내용 같음)
   - 스펙 5.1 "어떤 문자열이든 예외 없이 받는다"와 맞는다. 확인만 필요하다.

두 리포트의 내용이 서로 다른 곳은 없다(번호 순서만 다르다).

참고: 개발 중 나온 Q22~Q26은 모두 "현재 구현대로"로 답변되어 스펙(R2, R6, R10, R12, AC18, AC28, AC47~AC50)에 반영됐다. 답변자 표기는 "테스트 판단: Claude"다. 사람이 다시 볼 필요가 있으면 spec.md 7장 Q22~Q26을 본다.

## 스펙 검토가 놓친 것

스펙 검토(spec-review.md, spec-review-2.md)가 지적하지 않았는데 개발 이후에 나온 항목이다. 길이 상한은 spec-review-2.md 부록 A("비교만 하고 길이 제한 없음, 5.1")가 다뤘으므로 놓친 것에 넣지 않았다.

| 항목 | 검토가 본 것 | 검토 관점 파일(specs/_review-checklist.md)에 더할 한 줄 제안 |
|---|---|---|
| 허용 역할 밖(lp)이 모달을 열거나 제출할 때의 동작 (Q23 → R12, AC49) | 두 검토 모두 "세 역할 허용, 권한 사유 해당 없음"으로 넘어감 | `\| 허용 밖 역할 \| 허용 역할만 적은 동작에서, 그 밖의 역할이 화면을 열거나 동작을 호출하면 어떻게 되는지(열지 않음, 거절, 사유 표시 여부) \| MKT-006 \|` |
| 제출이 거절되거나 누르는 순간 재판정에 실패한 뒤의 포커스 위치 (Q22 → AC48, 그리고 lp 거절 뒤 포커스는 아직 미정) | spec-review-2 4-1이 재판정 실패 때 버튼 · 사유 글자는 물었지만 포커스는 묻지 않음. 권한 거절은 다루지 않음 | `\| 거절 뒤 포커스 \| 동작이 거절되거나 실패해 화면 일부를 다시 그릴 때 포커스가 어디로 가는지, 거절 사유(입력, 권한 등)마다 \| MKT-006 \|` |
| 주소 칸의 IME 조합 중 입력 반영 시점 (Q24 → R6, AC18) | 두 검토 모두 이름 칸 IME(AC34)만 보고 주소 칸은 보지 않음 | `\| 칸별 IME 시점 \| 같은 화면의 입력 칸마다 IME 조합 중 입력을 언제 반영하는지, 칸마다 시점이 다르면 그 차이가 의도인지 \| MKT-006 \|` |
| 모달 안 입력 칸 배치(그리드, 한 줄 배치, 순서) (Q25 → R2, AC50) | 폭 400px 넘침만 공통 기준 B11로 봄 | `\| 입력 칸 배치 \| 모달 · 폼 안 입력 칸과 버튼의 묶음과 순서를 스펙이 정했는지(테스트가 위치로 판정할 근거가 있는지) \| MKT-006 \|` |

## 배포 영향

| 항목 | 영향 |
|---|---|
| DB 스키마 변경과 마이그레이션 | 없음 (백엔드 · DB 없음. 메모리 상태만 쓰며 `web/data/sample.ts`의 필드를 바꾸지 않았다) |
| 환경변수와 설정값 추가 · 변경 | 없음 (`vercel.json`, `package.json` 변경 없음) |
| API 변경 중 기존 호출자에게 영향이 있는 것 | 없음 (HTTP API 없음). 화면 동작 변화: [+ Register gate]가 무동작에서 모달 열기로 바뀐다(MKT-004 AC34 단언을 이에 맞춰 고침). `app.ts`의 공통 `onChange` · `onInput` · `onCompositionEnd`에 RG 모달 전용 분기가 앞에 붙었다(기존 경로 동작 변화 없음, 기존 테스트 통과) |
| 외부 서비스 연동 변경 | 없음 (체인 읽기는 모의 데이터 `GATE_CAND` 조회이고 실제 체인 호출 코드 없음) |
| 의존성 추가 · 버전 변경 | 없음 (`package.json`, `package-lock.json` 변경 없음) |

## 배포 전 체크리스트

- [ ] 관문 미달(변이 분류, 변이 점수)에 대해 사람이 사유를 적고 승인했는가
- [ ] "사람이 결정할 항목" 1(lp 거절 뒤 포커스)을 지금 정할지, 이대로 둘지 정했는가
- [ ] Q22~Q26 "현재 구현대로" 답변(테스트 판단: Claude)을 사람이 받아들이는가
- [ ] main을 이 브랜치에 병합한 뒤에도 `npm test`, `npm run lint`, `npm run e2e`가 통과하는가 (이번 재실행은 sdd/MKT-006 HEAD 기준)
- [ ] `web/dist/`가 커밋되지 않았는가 (Vercel 빌드에서 `npm run build`로 만든다)
- [ ] 배포는 `/sdd-cloud`의 main 병합 뒤 `deploy` 브랜치 push로만 일어난다

## 배포 후 확인 항목

배포 주소: https://sdd-simple-test.vercel.app/

1. 역할 ops로 Markets › Gates 화면을 열고 [+ Register gate]를 누른다. "Register gate" 모달이 열리고 포커스가 Gate type 선택 상자에 있는지, Name이 "DAP Enter Gate 02", 주소 칸이 빈 칸, [Submit for approval]이 비활성이고 왼쪽에 "Read from chain first"가 보이는지 본다.
2. 주소에 "0xE62B"를 넣고 [Read from chain]을 누른다. 주소 칸이 "0xe62b…91d0"으로 바뀌고 버튼이 활성이 되며 사유 글자가 사라지는지 본다. Pass · Fail 표는 보이지 않아야 한다.
3. Gate type을 Vault로 바꾼다. 이름이 "DAP Vault Gate 02"로 바뀌고, 주소는 유지되며, 버튼이 다시 비활성("Read from chain first")이 되고 Vault 안내 문구가 보이는지 본다.
4. 다시 읽고 [Submit for approval]을 누른다. 토스트가 뜨고 모달이 닫히며 포커스가 [+ Register gate]로 돌아오는지, Approvals 화면에 `gate_register` 요청이 생기고 Gates 목록에는 아직 행이 늘지 않았는지 본다.
5. Esc, [✕], [Cancel]로 닫을 때 요청이 생기지 않는지 본다.
6. 폭 400px(브라우저 개발자 도구)과 다크 테마에서 모달이 가로로 넘치지 않고 읽히는지 본다.
7. 브라우저 콘솔에 오류가 없는지 본다.

## 롤백 방법

- 백엔드 · DB · 설정 변경이 없으므로 코드만 되돌리면 된다.
- main에서 MKT-006 병합 커밋을 `git revert -m 1 <병합 커밋>`으로 되돌리고, `/sdd-cloud` 절차대로 `deploy` 브랜치를 그 main 커밋으로 올리면 Vercel이 다시 배포한다.
- 급하면 Vercel 대시보드에서 이전 배포(Promote to Production / Instant Rollback)로 돌린다. 이 경우에도 `deploy` 브랜치를 맞춰 두지 않으면 다음 push 때 다시 올라간다.
- 되돌리면 [+ Register gate]는 다시 무동작이 된다. e2e/mkt-004.test.ts "AC34"도 함께 되돌려진다.
- 메모리 상태만 쓰므로 되돌린 뒤 정리할 데이터는 없다.

## MR 설명 초안

```
[MKT-006] Markets › Register gate 모달

Markets › Gates 화면의 [+ Register gate]에 게이트 등록 모달을 단다(1단계).

변경
- 유형(Enter/Liquidator/Vault) · 이름 · 주소 입력, [Read from chain](모의 조회), 유형별 기본 이름 "DAP {유형} Gate {nn}"
- 읽기 결과가 있고 이름 · 주소가 비지 않을 때만 [Submit for approval] 활성, 비활성 사유 글자 표시
- 제출 시 gate_register 승인 요청 생성(감사 기록, 토스트, 모달 닫기). gates는 승인 전 불변
- ops/appr/co만 열기 · 제출, lp는 열기 · 제출 거절
- 새 파일: web/lib/registerGate.ts, web/views/registerGate.ts. web/app.ts 연결, web/styles.css 배치
- e2e/mkt-004.test.ts AC34: [+ Register gate] 무동작 단언을 이 스펙 동작에 맞게 바꿈

검증
- npm test 1368 통과, npm run lint 통과, npm run e2e 702 통과
- 정합 체크 PASS(AC1~AC50, EX1~EX27)

관문 미달(승인 필요)
- 변이 점수 47.37%(기준 90): 살아남은 변이 대부분이 web/app.ts 화면 연결 코드로 E2E가 확인(97건). lib 100%, views 92.5%
- 변이 분류 "나" 1건: lp 제출 거절 뒤 포커스 위치(스펙 미정, 화면 조작으로 닿지 않음)

배포 영향: DB · 환경변수 · API · 외부 연동 · 의존성 변경 없음
롤백: 병합 커밋 revert 후 deploy 브랜치 갱신

자세한 내용: specs/MKT-006/release-notes.md

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018M6rXSabz8BMkagzd4ChEb
```
