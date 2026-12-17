# FND-001 릴리스 노트: 공통 틀 — 화면 틀 · 메뉴 · 역할 · 공통 부품

- 스펙: specs/FND-001/spec.md (상태: 승인, 요구사항 27개, AC 136개, 예시 52행, 미결 질문 55개 모두 답 있음)
- 브랜치: `sdd/FND-001` (HEAD 430cce2), 기준 브랜치 `main` (b0d5d23)
- 커밋 50개(상태 커밋 포함), 35개 파일, +7741 / -51
- 검증 리포트: PASS (차수 2, 2회차), 정합 체크 리포트: PASS (차수 2, 1회차)

## 변경 요약

starter의 메뉴 3개짜리 빈 틀이 Admin Portal과 LP Console 공통 틀로 바뀐다. 각 메뉴 화면의 내용은 아직 없고(다른 스펙), 사용자 눈에 보이는 변화는 다음과 같다.

- 왼쪽 메뉴: Admin Portal 역할(ops, appr, co)은 OVERVIEW(Dashboard, Approvals), LENDING(Earn, Borrow, Markets, Liquidity Providers, Lending Settings) 7항목을 본다. `lp` 역할은 LP Console 메뉴(Home, Offers, Positions, Wallet)와 SIGNED IN 정보(사용자, 기관, 지갑 주소)를 본다. 브랜드는 "DAP"/"Admin Portal" 또는 "DAP Lending"/"LP Console · <기관>"이고 문서 제목은 "DAP"다.
- 화면 위 역할 선택 상자(id `role`)로 역할을 바꾸면 틀이 바뀐다. `lp`는 LP Console만, 나머지는 Admin Portal만 연다.
- Approvals 메뉴에 대기 건수, LP Positions 메뉴에 수령 가능 마켓 수를 보인다(0이면 숨김, 99 초과는 "99+").
- 화면 주소: `#/<화면 키>`, 상세 `#/<화면 키>/<ID>`, 탭 `?tab=<탭>`. 새로 고침, 주소 직접 열기, 뒤로 가기로 같은 화면과 탭이 열린다. 잘못된 주소는 바른 주소로 바꿔 쓰고, 데이터에 없는 상세 ID는 "<종류> <ID> not found"와 목록으로 돌아가는 버튼을 보인다.
- 본문 위 위치 표시(Admin "Home / …", LP "<기관> / <메뉴>"), 선택된 메뉴 표시.
- Admin Portal 역할에게 "Audit log" 버튼과 오른쪽 패널(감사 기록 최신 순, 없으면 "No actions yet").
- 다른 스펙이 쓸 공통 부품과 함수(페이지 머리, 탭, 표, 입력 칸, 선택 상자, 필터, 배지, 모달, 토스트, 사유 입력 모달, 감사 기록, `navigate`, `registerView`, `registerAction` 등)를 `web/app.ts`에서 내보낸다. 이 스펙 범위의 화면은 모두 "빈 자리"라 모달, 토스트, 필터를 실제로 쓰는 화면은 아직 없다.
- 조작으로 바뀐 값은 메모리에만 두고 새로 고침하면 예시 데이터 초기값으로 돌아간다.

## 변경 범위

제품 코드

| 파일 | 내용 |
|---|---|
| web/app.ts (수정, +561) | starter의 `MENU`, `currentKey`, `renderNav`, `renderView`, `render`, `Data` 타입을 새 틀로 교체. 화면 전환, 역할, 주소 이력, 모달·토스트·Audit log 패널의 DOM 처리, 5.2 공통 함수 내보내기 |
| web/lib/route.ts (신규) | 화면 키 15개, 메뉴, 주소 읽기·쓰기(`parseHash`, `formatHash`, `resolveRoute`), 위치 표시 |
| web/lib/state.ts (신규) | 화면 상태(`structuredClone`한 예시 데이터), 대기 건수, 수령 가능 마켓 수, 감사 기록, 사유 문자열, `matchText` |
| web/views/components.ts (신규) | 공통 부품 HTML 함수 |
| web/views/shell.ts (신규) | 메뉴, 브랜드, SIGNED IN, 빈 자리, not found, Audit log 패널 HTML |
| web/index.html (수정) | `<title>` "Admin Starter" → "DAP", 머리 영역(위치 표시, 역할 선택 상자, Audit log 자리), `#audit-root`, `#modal-root` 자리 |
| web/styles.css (수정) | `--info` 토큰과 `.badge.info`, 메뉴 숫자, 선택 메뉴 강조선, 말줄임, 모달·패널·토스트 스타일 |

테스트와 문서

- 단위 테스트 신규 10개 파일(`test/fnd-*.test.ts`, `test/fnd-001-verify*.test.ts`)
- E2E 신규 9개 파일(`e2e/fnd-001*.test.ts`), 기존 `e2e/shell.test.ts` 메뉴 링크 수 기대값 3 → 7(스펙 0절이 정한 수정)
- specs/FND-001/ 산출물

바뀌지 않은 것: `web/data/sample.ts`, `web/lib/format.ts`, `package.json`, `package-lock.json`, `vercel.json`, `tsconfig`.

## 테스트와 린트 재실행 결과

2026-12-16, `sdd/FND-001` HEAD 430cce2에서 이 문서를 쓰기 전에 다시 실행했다.

| 명령 | 결과 |
|---|---|
| `npm test` | 통과 (152개, 실패 0) |
| `npm run lint` | 통과 (`tsc --noEmit`, 종료 코드 0) |
| `npm run typecheck` | 통과 |
| `npm run e2e` (빌드 포함) | 통과 (139개, 실패 0) |

변이 테스트는 몇 분이 걸려 다시 실행하지 않았다. 값은 아래 관문 결과(검증 리포트의 실행 결과)를 따른다.

## 릴리스 관문

| 관문 | 값 | 통과 여부 |
|---|---|---|
| 테스트 | `npm test` 152개, 실패 0 | 통과 |
| E2E | `npm run e2e` 139개, 실패 0 | 통과 |
| 추적 | 스펙 항목 전부 테스트 있음 | 통과 |
| 변이 분류 | 가 0건, 나 0건, 다 19건, E2E로 확인 6건, 분류 못 함 509건(web/app.ts) | 통과 |
| 변이 점수 | 50.83% (기준 90). web/app.ts의 DOM 코드는 단위 테스트가 닿지 않음. app.ts를 뺀 파일은 97.18% | 미달 |
| 미결 | 2건 (1. 공통 기준 B14가 비활성 버튼 글자 대비(라이트 4.18:1)에 적용되는지 — _baseline.md 문제, 2. dev-notes 구현에서 정한 사항: 토스트 요소를 띄울 때 만들고 3200ms 뒤 지움. 보강 차수 2라 질문 수집을 더 하지 않음) | 미달 |

결과: 완료(관문 미달: 변이 점수, 미결)

관문 미달 상태다. 미달 항목을 해결하거나 사람이 사유를 적고 승인하기 전에는 머지하지 않는다.

- 변이 점수 미달 사유 참고: 살아남은 변이 534건 중 509건이 web/app.ts의 DOM 코드로, 단위 테스트(`test/`)가 닿지 않아 분류하지 못했다. 이 동작은 E2E 139개가 검사하지만 변이 테스트는 E2E를 돌리지 않는다. "가"(놓친 결함 후보)는 0건이다.

## 사람이 결정할 항목

1. 공통 기준 B14와 비활성 컨트롤 (verify-report.md 스펙 질문 1, conformance-report.md 스펙 질문 1)
   - 라이트 테마 비활성 버튼(`.btn:disabled`, opacity .55) 글자 대비가 4.18:1이다(다크 5.2:1). WCAG는 비활성 컨트롤을 대비 기준에서 빼지만, specs/_baseline.md B14 "본문 글자 4.5:1 이상"에 비활성 컨트롤이 드는지 정해져 있지 않다. 검증 테스트는 비활성 컨트롤을 빼고 검사했다.
   - 결정할 것: (가) B14에서 비활성 컨트롤을 뺀다고 _baseline.md에 적는다 (나) 비활성 버튼도 4.5:1을 맞추도록 styles.css를 고친다(재개발 필요).
2. 토스트 요소의 생성 시점 (dev-notes.md "구현에서 정한 사항" 1, verify-report.md 스펙 질문 2)
   - 구현은 프로토타입처럼 토스트를 띄울 때 `#toast` 요소(`role="status"`)를 만들고 3200ms 뒤 지운다.
   - 확인 필요: 일부 화면 낭독기는 미리 DOM에 있던 live region의 내용 변화만 읽는다. 요소를 띄울 때 새로 만드는 방식에서 R17 "화면 낭독기에 알린다"가 실제 낭독기로 지켜지는지는 이번 테스트가 확인하지 않았다(E2E는 `role="status"` 속성만 본다).
   - 결정할 것: 현재 구현대로 확정하는가, 빈 `role="status"` 요소를 미리 두고 문구만 바꾸는 방식으로 바꾸는가.

두 리포트의 차이: 항목 1은 두 리포트가 같은 내용이다. 항목 2는 verify-report.md만 스펙 질문으로 옮겼고, conformance-report.md는 스펙 질문으로 적지 않았다(정합 체크는 "스펙 질문"에 1건만 적음).

## 스펙 검토가 놓친 것

spec-review.md, spec-review-2.md는 Q27·Q28 변경 범위(not found 버튼 글자, `market` 위치 표시, 상세 ID 해석)를 지적했다. 위 두 항목은 두 검토 어디에도 지적이 없고 개발과 검증 뒤에 나왔다. 두 검토 모두 "검토 관점: 비활성 컨트롤" 칸을 "이번 변경에는 비활성 컨트롤이 없다"로 두었다.

| 항목 | specs/_review-checklist.md에 더할 한 줄 제안 |
|---|---|
| B14와 비활성 컨트롤의 글자 대비 | `\| 공통 기준의 적용 범위 \| 공통 기준(_baseline.md)의 각 항목이 비활성·숨김·장식 요소 같은 예외 상태에도 적용되는지, 스펙이 그 예외를 적었는지 \| FND-001 \|` |
| 토스트 요소를 띄울 때 만들고 지움 | `\| 알림과 일시 표시 요소의 수명 \| 화면 낭독기 알림 영역이나 일시 표시 요소를 미리 DOM에 두는지 표시할 때 만드는지, 사라진 뒤 DOM에 남는지 \| FND-001 \|` |

참고: 개발 이후 질문 수집으로 나온 Q29~Q55(27개)도 두 스펙 검토가 지적하지 않은 것이지만, 모두 "현재 구현대로" 등으로 답이 정해져 스펙에 반영되었으므로 위 표에는 넣지 않았다. 파일은 고치지 않았다.

## 배포 영향

| 항목 | 영향 |
|---|---|
| DB 스키마 변경과 마이그레이션 | 없음 (백엔드와 DB가 없는 정적 웹. 스펙 5절 "외부 API, DB, 이벤트는 없다") |
| 환경변수와 설정값 추가·변경 | 없음 (`vercel.json`, `package.json` 변경 없음. 새 환경변수 참조 없음) |
| API 변경 중 기존 호출자에게 영향이 있는 것 | 있음(레포 안 계약과 주소 형식). (1) `web/app.ts`가 내보내던 `MENU`, `MenuItem`, `Data`가 없어지고 5.2 공통 함수로 바뀐다. 레포 안에서 이것을 가져다 쓰는 다른 코드는 없다(`npm run typecheck` 통과). (2) 화면 주소가 `#overview`, `#markets`, `#settings`에서 `#/<화면 키>` 형식으로 바뀐다. 예전 주소는 바른 주소로 바꿔 쓴다: `#overview`는 모르는 화면 키라 `#/dashboard`, `#markets`는 `#/markets`(Markets 탭), `#settings`는 `#/settings`(Lending Settings)로 간다(`resolveRoute`로 직접 확인). 외부 HTTP API는 없다 |
| 외부 서비스 연동 변경 | 없음 (배포는 기존대로 Vercel `deploy` 브랜치. 실행 시 외부 라이브러리나 외부 호출 없음) |
| 의존성 추가·버전 변경 | 없음 (`package.json`, `package-lock.json` 변경 없음) |

## 배포 전 체크리스트

- [ ] 릴리스 관문 미달 2건(변이 점수, 미결)을 해결하거나 사람이 사유를 적고 승인했다
- [ ] "사람이 결정할 항목" 1(B14 비활성 컨트롤), 2(토스트 요소 생성 시점)를 정했다
- [ ] `sdd/FND-001`의 `npm test`, `npm run lint`, `npm run e2e`가 통과한다(이 문서 기준 HEAD 430cce2에서 통과, 이후 커밋이 있으면 다시 실행)
- [ ] main에 병합한 결과에서 `npm run build`가 성공한다(`web/dist/`는 커밋하지 않으며 Vercel이 `npm run build`로 만든다)
- [ ] `web/data/sample.ts`가 바뀌지 않았다(`git diff main...HEAD -- web/data/` 비어 있음)
- [ ] 예전 주소가 새 화면으로 옮겨지는 것(`#overview`→Dashboard, `#markets`→Markets, `#settings`→Lending Settings)을 받아들인다
- [ ] 병합 뒤 `deploy`를 main과 같은 커밋으로 올리는 것은 `/sdd-cloud` 지휘자가 한다(이 agent는 push, 머지, 배포를 하지 않았다)

## 배포 후 확인 항목

배포 주소: https://sdd-simple-test.vercel.app/

1. 첫 화면: 주소가 `#/dashboard`로 바뀌고, 왼쪽 메뉴에 OVERVIEW(Dashboard, Approvals), LENDING(Earn, Borrow, Markets, Liquidity Providers, Lending Settings) 7항목, 브랜드 "DAP"/"Admin Portal", 탭 제목 "DAP", 위치 표시 "Home / Dashboard"가 보인다. 브라우저 콘솔에 오류가 없다.
2. Approvals 메뉴 옆에 대기 건수 숫자가 보인다.
3. 메뉴를 차례로 누른다: 각 화면에 메뉴 이름 제목의 빈 자리가 열리고 선택 메뉴와 위치 표시가 바뀐다. Borrow는 탭 줄(All, Maturity, Liquidation), Markets는 탭 줄(Markets, Gates)이 보인다. 뒤로 가기로 앞 화면이 맨 위에서 열린다.
4. `#/borrow?tab=Maturity`를 직접 열고 새로 고침해도 Maturity 탭이 선택되어 있다.
5. `#/vault/VLT-999`를 연다: "Vault VLT-999 not found"와 "← Vaults" 버튼, 위치 표시 "Home / Earn / Vaults / VLT-999". 버튼을 누르면 `#/earn`으로 간다.
6. `#/foo`, `#overview`(예전 주소)를 연다: Dashboard가 열리고 주소가 `#/dashboard`로 바뀐다. `#settings`는 `#/settings`로 바뀐다.
7. 역할 선택 상자에서 `lp`를 고른다: `#/lp_home`, LP Console 메뉴 4개와 SIGNED IN 정보, 브랜드 "DAP Lending", 위치 표시 "<기관 이름> / Home"과 "LP CONSOLE · approved LP only" 표지, Audit log 버튼 없음. 이 상태로 `#/dashboard`를 열면 역할은 그대로 `lp`이고 Home이 열린다.
8. Admin 역할로 돌아와 "Audit log"를 누른다: 오른쪽 패널에 감사 기록이 최신 순으로 보이고 Esc로 닫히며 포커스가 버튼으로 돌아온다.
9. 라이트·다크 테마, 폭 400px에서 본문 전체가 가로로 스크롤되지 않는다.
10. 모달, 토스트, 사유 입력 모달, 필터는 이 스펙 범위에 실제로 쓰는 화면이 없어 배포 화면에서 눌러 볼 수 없다. 필요하면 브라우저 콘솔에서 `const m = await import('/dist/app.js'); m.toast('hello')`로 토스트가 아래 가운데에 3.2초 보이는지 확인한다.

## 롤백 방법

- 데이터와 설정 변경이 없어 코드만 되돌리면 된다. 메모리 상태만 쓰므로 사용자 데이터 정리가 필요 없다.
- 빠른 롤백: Vercel 대시보드에서 직전 프로덕션 배포(main b0d5d23 기준)로 Instant Rollback 한다.
- 코드 롤백: main에서 FND-001 병합 커밋을 `git revert -m 1 <병합 커밋>`으로 되돌린 뒤, `deploy` 브랜치를 그 커밋으로 올린다(`/sdd-cloud` 절차를 따르는 사람이나 지휘자가 한다).
- 롤백 뒤 화면 주소는 다시 `#overview` 형식이 되어, 롤백 사이에 저장된 `#/<화면 키>` 주소는 starter의 첫 화면(Overview)으로 간다.
- FND-001 위에 다른 스펙(화면 스펙)이 병합된 뒤에는 그 스펙들이 FND-001의 5.2 공통 함수에 기대므로 FND-001만 따로 되돌릴 수 없다. 함께 되돌려야 한다.

## MR 설명 초안

```
[FND-001] 공통 틀: 화면 틀 · 메뉴 · 역할 · 공통 부품

## 무엇이 바뀌나
- starter 틀을 Admin Portal / LP Console 공통 틀로 교체
  - 역할 4종(ops, appr, co, lp)과 역할 선택 상자, 역할별 메뉴와 브랜드
  - Approvals 대기 건수, LP Positions 수령 가능 마켓 수
  - 화면 주소 `#/<화면 키>[/<ID>][?tab=<탭>]`, 뒤로 가기, 잘못된 주소 바꿔 쓰기, not found 안내
  - 위치 표시, 선택 메뉴, Audit log 패널
- 다른 스펙이 쓸 공통 부품과 함수를 web/app.ts에서 내보냄(스펙 5.2)
- 각 메뉴 화면의 내용은 이번 범위 밖(빈 자리로 보임)

## 변경 파일
- web/app.ts, web/index.html, web/styles.css
- 신규: web/lib/route.ts, web/lib/state.ts, web/views/components.ts, web/views/shell.ts
- 테스트: test/fnd-*.test.ts, e2e/fnd-001*.test.ts, e2e/shell.test.ts(메뉴 수 3→7)

## 확인
- npm test 152/152, npm run lint 통과, npm run e2e 139/139
- 검증 PASS, 정합 체크 PASS

## 릴리스 관문: 미달 2건
- 변이 점수 50.83%(기준 90). 분류 못 한 509건이 web/app.ts DOM 코드. app.ts를 뺀 파일은 97.18%. "가" 0건
- 미결 2건: B14가 비활성 버튼 대비(라이트 4.18:1)에 적용되는지, 토스트 요소를 띄울 때 만들고 지우는 구현을 확정할지
관문 미달 상태다. 미달 항목을 해결하거나 사람이 사유를 적고 승인하기 전에는 머지하지 않는다.

## 배포 영향
- DB, 환경변수, 외부 연동, 의존성: 없음
- 주소 형식 변경: 예전 `#overview`는 `#/dashboard`, `#markets`는 `#/markets`, `#settings`는 `#/settings`로 바꿔 씀
- web/app.ts의 `MENU`, `MenuItem`, `Data` 내보내기 제거(레포 안 사용처 없음)

자세한 내용: specs/FND-001/release-notes.md

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018M6rXVECjavpurzwd1uToU
```
