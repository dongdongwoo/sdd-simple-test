# LST-001 릴리스 노트: Lending Settings 조회

- 스펙: specs/LST-001/spec.md (상태: 승인, AC 39개, EX 39개, Q1~Q17 답변 반영)
- 작업 브랜치: sdd/LST-001, 기준 브랜치: main
- 근거 리포트: verify-report.md (PASS, 보강 1차), conformance-report.md (PASS, 보강 1차), dev-notes.md
- 작성일: 2026-12-17

## 1. 변경 요약

- 운영 콘솔 왼쪽 메뉴 LENDING > Lending Settings(`#/settings`)를 누르면 이제 실제 화면이 보인다. 메뉴와 주소는 FND-001이 이미 만들어 두었고, 이번 변경으로 화면 내용이 생겼다.
- 화면 구성(조회 전용)
  - 머리: 제목 "Lending Settings"와 [Request change] 버튼
  - 승인 대기 배너: In Review 상태의 `settings` 유형 요청이 있으면 info 색조 배너가 보인다
  - Approved collateral 표(8열): 발행처, LTV 단계, 활성 마켓 LLTV, 제거 대기 표시, 상태 배지, Approved 행에는 [Remove] 버튼. 카드 머리에 [+ Add collateral] 버튼
  - Fees 표와 설명 문구, Fee recipient와 등록 지갑(Wallet) 표시. 지갑 판정은 주소 전체 비교, 대소문자 무시
  - Minimums(Min Borrow Amount, Min Lend Amount)
  - Change history 표(7열)와 안내 문구
- [Request change], [+ Add collateral], [Remove]는 눌러도 아무 동작이 없다. LST-002, LST-003이 같은 동작 이름으로 모달을 연결할 자리만 등록해 두었다.
- 설정 값 저장 검사 함수 `settingsCheck(payload, state)`(web/lib/settings.ts)가 생겼다. LST-002와 APR-002가 쓸 함수이며, 이번 화면에서는 호출하지 않는다.
- `lp` 역할은 이 화면을 볼 수 없고(FND-001 메뉴 규칙), `ops`, `appr`, `co`는 같은 화면을 본다.

## 2. 변경 범위

`git diff main...HEAD --stat` 기준 19개 파일, 3067줄 추가, 삭제 0줄. 커밋 47개(`git log main..HEAD`, main 병합 커밋 포함).

| 구분 | 파일 | 내용 |
|---|---|---|
| 계산 | web/lib/settings.ts (새 파일) | 타입, `pendingSettings`, `activeLltvs`, `marketsText`, `removalPending`, `issuerText`, `walletOf`, `settingsCheck` |
| 화면 | web/views/settings.ts (새 파일) | `settingsHtml`, `LST_IDS`, `lstRemoveId`, `LST_ACTIONS`, 열 이름과 문구 상수 |
| 화면 연결 | web/app.ts | import 1줄, 파일 끝에 `registerView('settings', …)`와 빈 동작 3개 등록. 기존 줄 수정 없음 |
| 스타일 | web/styles.css | 파일 끝에 `.banner.info`, `.lst-card` 배치, Fees·이력 표의 줄바꿈 칸 규칙 추가. 기존 규칙 수정 없음 |
| 단위 테스트 | test/lst-001.test.ts, test/lst-001-change.test.ts, test/lst-001-verify.test.ts, test/lst-001-verify-2.test.ts (모두 새 파일) | |
| E2E 테스트 | e2e/lst-001.test.ts, e2e/lst-001-verify.test.ts, e2e/lst-001-verify-2.test.ts (모두 새 파일) | |
| 스펙 문서 | specs/LST-001/* | 스펙, 검토, 검증, 정합 리포트, 개발 노트, 상태 파일 |

기존 공통 부품(web/views/components.ts 등)과 기존 테스트 파일은 바뀌지 않았다.

## 3. 테스트와 린트 재실행 결과

2026-12-17, sdd/LST-001 HEAD(8a0c9e2)에서 다시 실행했다.

| 명령 | 결과 |
|---|---|
| `npm test` | 통과 (1012개 통과, 0 실패) |
| `npm run lint` | 통과 (exit 0, `tsc --noEmit`) |
| `npm run typecheck` | 통과 (`tsc --noEmit`, 오류 출력 없음) |
| `npm run e2e` | 통과 (exit 0, 498개 통과, 0 실패, 빌드 포함) |

변이 테스트는 다시 실행하지 않았다. 값은 아래 관문 결과(검증 리포트 기준)를 따른다.

## 4. 릴리스 관문

호출 메시지의 관문 결과를 그대로 옮긴다.

> 테스트 1012 통과/실패 0, E2E 498 통과/실패 0, 추적 통과(71항목 이상, 누락 0), 변이 분류 가 0·나 0(다 3, E2E로 확인 3), 변이 점수 97.70%(기준 90), 미결 1건(공통 기준 B22를 settingsCheck의 요율·최소 금액 비교에 적용할지 — 스펙 0절에 사람이 정한다로 남음, 질문 수집에서 공통 기준 범위라 스펙 질문으로 넣지 않음)

| 관문 | 값 | 통과 여부 |
|---|---|---|
| 단위 테스트 | 1012 통과 / 실패 0 | 통과 (재실행 결과와 같다) |
| E2E | 498 통과 / 실패 0 | 통과 (재실행 결과와 같다) |
| 추적 | 71항목 이상, 누락 0 | 통과 |
| 변이 분류 | 가 0, 나 0 (다 3, E2E로 확인 3) | 통과 |
| 변이 점수 | 97.70% (기준 90) | 통과 |
| 미결 | 1건 (B22 적용 여부) | 확인 필요. 관문 결과에 통과·미달 표기가 없다. 미결 0건이 기준이라면 미달이다 |

미결 관문을 미달로 본다면: 관문 미달 상태다. 미달 항목을 해결하거나 사람이 사유를 적고 승인하기 전에는 머지하지 않는다. 남은 미결은 아래 5절 1번(B22) 하나이며, 사람이 "적용하지 않는다"로 정하거나 사유를 적어 승인하면 해소된다.

## 5. 사람이 결정할 항목

1. 공통 기준 B22(금액·수량을 부동소수로 계산하지 않는다)를 이 화면과 `settingsCheck`의 요율·최소 금액 비교에 적용하는가
   - 출처: 스펙 0절("사람이 정한다"), verify-report.md 스펙 질문 1, conformance-report.md 스펙 질문 1, spec-review-2.md 4-3
   - 현재 구현: `number`로 그대로 비교한다(`v >= 0 && v <= 5`, `> 0`). 더하기·곱하기가 없어 결과 차이는 거의 없다. 비교 전에 반올림하는 방식을 택하면 `5.004` 같은 값의 통과 여부가 달라진다
   - 선택지: (가) 적용하지 않는다(현재 구현 유지) (나) bp 정수 등 수 표현을 정해 적용한다(구현 변경 필요)
2. 등록 지갑 판정에서 지갑 `addr`의 앞뒤 공백 처리
   - 출처: dev-notes.md "구현에서 정한 사항", verify-report.md 스펙 질문 2
   - 현재 구현: `walletOf`는 `feeTo`만 앞뒤 공백을 지우고 `treasury[].addr`는 지우지 않는다. `addr`가 `" 0x7d1e…a930 "`이면 등록 지갑으로 보지 않는다(Wallet "—", settingsCheck fees 실패). test/lst-001-verify.test.ts가 이 동작을 고정한다
   - AC17은 `feeTo`의 공백 제거만 적었으므로 글자 그대로 읽으면 현재 구현과 맞다. 지갑 쪽도 지울지 따로 정할지 확인 바란다

두 리포트의 차이
- verify-report.md는 스펙 질문 2건(B22, 지갑 `addr` 공백)을 올렸고, conformance-report.md는 1건(B22)만 올렸다. 정합 리포트는 지갑 `addr` 공백을 "AC17 충족(전체 비교, 대소문자 무시, feeTo trim)"으로 보고 질문으로 올리지 않았다. 판정(둘 다 PASS)에는 차이가 없다.

참고(결정 사항은 아님, verify-report.md 품질 지적, 모두 "하")
- web/views/settings.ts `bannerHtml` 주석이 FND-001 `banner()` 부품을 쓰는 것처럼 읽히지만 실제로는 마크업을 직접 만든다(Q15로 확정된 방식)
- web/lib/settings.ts `walletOf`의 불필요한 `String()` 변환
- `kvRow`가 dashboard.ts, position.ts에 이어 세 번째로 같은 모양으로 있다

## 6. 스펙 검토가 놓친 것

개발 이후(최초 개발·검증·정합 체크 1차)에 스펙 질문으로 나와 Q12~Q17로 답한 항목과 위 5절 항목을 spec-review.md, spec-review-2.md와 대조했다. Q12(반올림 0 음수, 리뷰 2의 4-2), Q14(버튼 연결 형태, 5-3), Q15(배너 info 색조, 5-2), B22(4-3), 지갑 `addr` 공백(리뷰 2 입력 표에서 "AC17, 불일치"로 짚음)은 검토가 이미 다뤘다. 아래 3건은 검토가 지적하지 않았다.

| 항목 | 검토가 놓친 내용 | specs/_review-checklist.md에 더할 한 줄 (제안) |
|---|---|---|
| Q13 카드 형제 배치 (AC37) | 화면의 카드가 서로 형제인지 한 카드 안에 들어가는지 정하지 않아, `</section>` 제거 변이가 살아남는 "나"로 나왔다 | `\| 화면 구역의 구조 \| 카드·구역이 서로 형제인지 중첩되는지처럼, 테스트로 고정해야 할 DOM 구조를 AC가 정하는지 \| LST-001 \|` |
| Q16 라벨-값 줄·안내 문구·칸 줄바꿈 (AC39) | 글자만 정하고 마크업과 배치(기존 kv-row를 따르는지, 안내 문구 형식, 긴 글자 칸 줄바꿈)를 정하지 않아 구현이 정했다 | `\| 글자 외 표시 형식 \| 글자만 정한 항목(라벨-값 줄, 안내 문구, 긴 글자 칸)이 기존 화면의 어떤 부품·마크업을 따르는지, 줄바꿈과 최소 폭을 정했는지 \| LST-001 \|` |
| Q17 settingsCheck 위치와 `state` 형식 (5.2) | 다른 스펙(LST-002, APR-002)이 함께 쓰는 함수의 모듈 경로·인자 형식이 `[추정]`으로 남은 채 승인되었고, `limits`가 필수인지 선택인지도 정하지 않았다 | `\| 스펙 간 공유 인터페이스 \| 다른 스펙이 함께 쓰는 함수·동작 이름의 위치, 이름, 인자 형식에 [추정]이 남았는지, 각 인자가 필수인지 선택인지 \| LST-001 \|` |

파일은 고치지 않았다. 사람이 보고 더한다.

## 7. 배포 영향

| 항목 | 영향 |
|---|---|
| DB 스키마 변경과 마이그레이션 | 없음 (백엔드·DB 없는 정적 웹, 데이터는 web/data/sample.ts이며 바뀌지 않음) |
| 환경변수와 설정값 추가·변경 | 없음 (package.json, vercel.json, 설정 파일 변경 없음) |
| API 변경 중 기존 호출자에게 영향이 있는 것 | 없음 (서버 API 없음. 새로 내보낸 `settingsCheck`, `LST_ACTIONS` 등은 새 코드라 기존 호출자가 없다. app.ts에 등록한 동작 이름 `lst-request-change`, `lst-add-collateral`, `lst-remove-collateral`은 LST-002·LST-003이 다시 등록해 쓸 이름이다) |
| 외부 서비스 연동 변경 | 없음 (외부 호출 없음. 배포 경로 Vercel 설정은 그대로) |
| 의존성 추가·버전 변경 | 없음 (package.json, package-lock.json 변경 없음) |

## 8. 배포 전 체크리스트

- [ ] 5절 1번(B22 적용 여부)을 정하거나, 미결로 둔 채 머지하는 사유를 적고 승인한다
- [ ] 5절 2번(지갑 `addr` 공백 처리)을 현재 구현대로 둘지 정한다
- [ ] 6절의 검토 관점 제안 3줄을 specs/_review-checklist.md에 더할지 정한다
- [ ] sdd/LST-001이 최신 main을 포함하는지 확인한다(머지 전 `git log HEAD..main`이 비어 있어야 한다)
- [ ] 머지 대상 커밋에서 `npm test`, `npm run lint`, `npm run e2e`가 통과하는지 확인한다(이 노트 작성 시점 8a0c9e2 기준 통과)
- [ ] web/dist/가 커밋에 들어가지 않았는지 확인한다(빌드 결과는 Vercel이 만든다)

## 9. 배포 후 확인 항목

배포 주소: https://sdd-simple-test.vercel.app/

1. `https://sdd-simple-test.vercel.app/#/settings`를 `ops` 역할로 연다. 왼쪽 메뉴 LENDING > Lending Settings가 선택되고 제목 "Lending Settings"와 [Request change] 버튼이 보인다
2. 예시 데이터에 In Review `settings` 요청이 있으면 상단에 info 색 배너가 보인다
3. Approved collateral 표 8열, Fees 표와 설명 문구, Fee recipient·Wallet, Minimums, Change history 표와 안내 문구가 모두 보인다
4. [Request change], [+ Add collateral], [Remove]를 마우스와 키보드(Tab 후 Enter, Space)로 눌러도 화면, 주소, 모달에 변화가 없다
5. 브라우저 개발자 도구 콘솔에 오류가 없다(특히 버튼을 누를 때 "등록되지 않은 동작" 예외가 없다)
6. 라이트·다크 테마를 바꿔 배너와 배지 글자가 읽히는지 본다
7. 창 폭을 400px로 줄였을 때 본문 전체가 가로로 스크롤되지 않고 표만 `.table-wrap` 안에서 스크롤된다
8. 역할을 `appr`, `co`로 바꿔도 같은 화면이 보이고, `lp`로 바꾸면 이 메뉴가 보이지 않는다
9. 다른 화면(Dashboard, Markets 등)이 전과 같이 열리는지 몇 개 확인한다

## 10. 롤백 방법

- DB·설정 변경이 없으므로 코드만 되돌리면 된다.
- 빠른 복구: Vercel 대시보드에서 직전 배포를 다시 Promote(Instant Rollback)한다. 이후 `deploy` 브랜치를 맞추기 전까지 다음 push가 다시 배포한다는 점에 유의한다.
- 정식 복구: main에서 LST-001 병합 커밋을 `git revert -m 1 <병합 커밋>`으로 되돌리고, `/sdd-cloud` 절차대로 `deploy`를 main과 같은 커밋으로 올린다(push는 지휘자가 한다).
- 되돌린 뒤 `#/settings`는 FND-001의 원래 상태(화면 내용 없음)로 돌아간다. LST-002·LST-003이 이미 이 화면과 `settingsCheck`에 기대어 머지되었다면 함께 되돌려야 하는지 확인한다.

## 11. MR 설명 초안

```
[LST-001] Lending Settings 조회 화면과 settingsCheck

## 요약
- Lending Settings(#/settings) 조회 화면을 추가했다: 승인 대기 배너, Approved collateral(8열),
  Fees와 등록 지갑 표시, Minimums, Change history.
- [Request change], [+ Add collateral], [Remove]는 버튼과 동작 이름만 등록했다(동작 없음).
  LST-002, LST-003이 같은 이름으로 모달을 연결한다.
- LST-002/APR-002가 쓸 설정 저장 검사 함수 settingsCheck(payload, state)를 web/lib/settings.ts에 추가했다.

## 변경 파일
- web/lib/settings.ts (새 파일), web/views/settings.ts (새 파일)
- web/app.ts: 화면 등록과 빈 동작 3개 등록(추가만)
- web/styles.css: .banner.info, .lst-card 배치, 표 줄바꿈 칸(추가만)
- 테스트: test/lst-001*.test.ts 4개, e2e/lst-001*.test.ts 3개

## 검증
- npm test 1012 통과, npm run lint/typecheck 통과, npm run e2e 498 통과
- 변이 점수 97.70% (기준 90), 변이 분류 가 0 · 나 0
- 검증 리포트 PASS, 정합 체크 PASS

## 배포 영향
- DB, 환경변수, API, 외부 연동, 의존성 변경 없음

## 결정 필요
- 공통 기준 B22를 settingsCheck 요율·최소 금액 비교에 적용할지(미결 1건, 현재는 number 비교)
- 지갑 addr 앞뒤 공백을 지우지 않는 현재 동작을 유지할지

상세: specs/LST-001/release-notes.md

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018M6rXSGSLVfugrk6vBqow1
```
