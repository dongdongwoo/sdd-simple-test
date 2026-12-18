# BRW-001 릴리스 노트: Borrow › Position List — All 뷰

- 작성: 2026-12-17 08:32 KST (배포 준비 담당)
- 브랜치: `sdd/BRW-001` → 기준 `main`
- 근거 문서: specs/BRW-001/spec.md(상태 승인, AC1~AC50, Q1~Q33), verify-report.md(차수 2 1회차 PASS), conformance-report.md(차수 2 1회차 PASS), dev-notes.md

## 변경 요약

Borrow 메뉴의 빈 자리("Not built yet.")가 포지션 목록 화면으로 바뀐다.

- 제목 "Borrow — Positions", [Export CSV] 버튼(id `brw-csv`), All · Maturity · Liquidation 탭. Maturity · Liquidation 본문은 아직 "Not built yet."이다(BRW-002, BRW-003 몫).
- Grade별 요약 카드 4개(Safe · Normal · Caution · Liquidatable, 건수와 USDC 대출 합계). 카드를 누르면 Grade 필터가 걸리고, 포커스는 누른 카드에 그대로 남는다.
- 필터: Position ID, Investor ID / Name(입력 칸), Market · Grade · Status(선택 상자). 입력할 때마다 결과 표만 다시 그린다.
- 포지션 표 11열(Position, Investor, Hold, Market(D-day), Collateral, Debt, LTV, Liq. price(거리 %), Grade, Status, Rate). 청산 위험이 큰 순서로 정렬하고, Liquidatable · Caution 행을 강조한다. 오라클 지연 · 정지 · 장외 배지를 보인다.
- 금액 · 비율은 정확한 십진 · 유리수로 계산하고 표시할 때 한 번만 반올림한다(경계값 오판정 없음).
- Position ID 링크나 행을 누르면 `#/position/<id>`로 이동한다(Position Detail은 아직 FND-001 빈 자리).
- [Export CSV]는 "CSV exported" 토스트만 보인다. 파일은 만들지 않는다(1단계 범위).

## 변경 범위

제품 코드
- `web/lib/borrow.ts` (신규, 계산 · 정렬 · 필터)
- `web/views/borrow.ts` (신규, 화면 HTML)
- `web/app.ts` (import와 파일 끝 Borrow 등록 · 동작 코드만 추가, 기존 함수 수정 없음)
- `web/styles.css` (파일 끝에 BRW-001 규칙만 추가, 기존 규칙 수정 없음)

테스트
- 신규: `test/brw-001*.test.ts` 5개, `e2e/brw-001*.test.ts` 5개
- 기존 E2E 기대값 수정(Borrow 제목 "Borrow" → "Borrow — Positions"): `e2e/dash-001.test.ts`, `e2e/fnd-001.test.ts`, `e2e/fnd-001-change.test.ts`, `e2e/fnd-001-verify.test.ts`, `e2e/fnd-001-verify-7.test.ts`

문서: `specs/BRW-001/` 아래

규모: `git diff main...HEAD --stat` 기준 27개 파일, +3923 / -8. 커밋 50개(병합 커밋 3개 포함).

## 테스트와 린트 재실행 결과 (2026-12-17 08:32 KST, 배포 준비 담당이 직접 실행)

| 명령 | 결과 |
|---|---|
| `npm test` | 516개 통과, 실패 0 |
| `npm run lint` (`tsc --noEmit`) | 오류 없음 |

E2E(`npm run e2e`)와 변이 테스트는 이번에 다시 돌리지 않았다. 아래 관문 결과(검증 담당 실행값)를 따른다.

## 릴리스 관문

호출 메시지의 관문 결과를 그대로 옮긴다.

> 테스트 516/516 통과(실패 0), E2E 346/346 통과(실패 0), 추적 검사 통과(스펙 항목 82개, 누락 0), 변이 분류 가 0건·나 0건(통과), 변이 점수 통과(최초 전체 90.91%, 이후 바뀐 줄 범위 100%, 기준 90), 미결 0건(통과)

| 관문 | 값 | 통과 |
|---|---|---|
| 테스트 | 516/516, 실패 0 (재실행에서도 같음) | 통과 |
| E2E | 346/346, 실패 0 | 통과 |
| 추적 검사 | 스펙 항목 82개, 누락 0 | 통과 |
| 변이 분류 | 가 0건, 나 0건 | 통과 |
| 변이 점수 | 최초 전체 90.91%, 이후 바뀐 줄 범위 100% (기준 90) | 통과 |
| 미결 | 0건 | 통과 |

모든 관문 통과. 미달 항목 없음.

참고: 정합 체크 리포트(차수 2)는 전체 E2E를 시간 제한으로 끝까지 돌리지 못했다고 적었으나, 검증 리포트(차수 2)는 전체 346개 통과를 적었고 관문 결과도 346/346이다. 제품 코드는 두 실행 사이에 바뀌지 않았다.

## 사람이 결정할 항목

verify-report.md와 conformance-report.md(차수 2)의 "스펙 질문"은 둘 다 "없음"이다. 두 리포트의 내용은 서로 다르지 않다. 이전 차수에 나온 질문은 모두 spec.md Q25~Q33으로 올라가 "현재 구현대로"(테스트 판단: Claude, 테스트 위임)로 답이 반영됐다. 사람이 위임 답을 그대로 받아들일지 확인할 항목만 적는다.

| 항목 | 정해진 내용 | 출처 |
|---|---|---|
| Q25 카드 누른 뒤 포커스 | 누른 카드에 남음(AC45) | verify-report(차수 1), dev-notes |
| Q26 [Export CSV] id | `brw-csv`(AC46) | dev-notes 구현에서 정한 사항 |
| Q27 Market 값이 선택지에 없을 때 | Market · Grade · Status 세 값을 모두 All로 봄, 텍스트 필터는 유지(AC47) | verify-report, dev-notes, conformance-report |
| Q28 말줄임 칸 외 줄바꿈 · 최대 폭 | Collateral · Liq. price · Grade 줄바꿈 허용, 말줄임 최대 폭 Position 90px · Investor 150px · Market 150px(AC48) | verify-report, dev-notes |
| Q29 `qty` 소수 표시 반올림 | 소수 0자리, 절반은 0에서 먼 쪽(AC22, EX32) | verify-report, dev-notes |
| Q30 LTV 강조 굵기 | font-weight 700(AC31) | verify-report, dev-notes |
| Q31 남은 [추정] 항목 | 같은 이름 마켓 구분자 " · ", 입력 칸 id `bq` · `binv`, 카드 금액 반올림 절반은 0에서 먼 쪽 | spec.md [추정] |
| Q32 Grade · Status 저장 값만 선택지 밖 | 그 값만 All, 나머지와 텍스트는 그대로 적용(AC49) | verify-report, conformance-report, 변이 "나" 2건 |
| Q33 AC47 경우 저장 값을 All로 바꾸는 시점 | 그릴 때는 저장 값을 바꾸지 않음. 필터 하나를 바꾸는 순간 All로 확정한 뒤 덮어씀(AC50) | verify-report, dev-notes |
| dev-notes 구현에서 정한 사항 1 | 토스트가 보이는 동안에도 [Export CSV]를 막지 않음(6장 "누를 때마다 토스트"에 근거) | dev-notes |
| dev-notes 구현에서 정한 사항 2 | Maturity · Liquidation 본문은 `<p class="empty">Not built yet.</p>` (Q21 답과 같음) | dev-notes |

참고(결정은 아님): 검증 리포트의 품질 지적 "하" 3건(`web/views/borrow.ts:115-116` 마켓 찾기 중복, `web/lib/borrow.ts:72-75` 실행되지 않는 음수 분모 분기, `web/lib/borrow.ts:127,133,157` 계약 밖 방어 `throw`)은 고치지 않은 채 남아 있다.

## 스펙 검토가 놓친 것

spec-review.md, spec-review-2.md가 지적하지 않았는데 개발 이후(Q25~Q33, dev-notes)에 나온 항목과 검토 관점 파일(specs/_review-checklist.md)에 더할 줄 제안이다. 파일은 고치지 않았다. Q31 ③(카드 금액 반올림)은 spec-review-2 1-1이 이미 지적했으므로 뺐다.

| 항목 | `_review-checklist.md`에 더할 한 줄 (관점 / 대 볼 것) |
|---|---|
| Q25 (카드 누른 뒤 포커스 위치) | 조작 뒤 포커스 위치 / 버튼 · 카드 · 필터를 누른 뒤 화면 일부를 다시 그릴 때 키보드 포커스가 어디에 남는지 |
| Q26, Q31 ② (버튼 · 입력 칸 id 미정) | 컨트롤 고정 id / 스펙이 만드는 모든 버튼 · 입력 칸 · 선택 상자의 고정 id가 AC에 적혀 있는지 |
| Q27, Q32 (저장된 필터 값이 선택지 밖) | 선택지 밖 저장 값 / 선택 상자의 저장 값이 데이터 변경 등으로 선택지에 없을 때 그 필터와 다른 필터를 어떻게 적용하고 무엇을 보이는지 |
| Q33 (선택지 밖 값을 언제 확정하는가) | 보정 값의 저장 시점 / 화면이 값을 보정해 보일 때 저장된 원래 값을 언제 바꾸는지, 원래 조건이 돌아오면 예전 값이 되살아나는지 |
| Q28 (말줄임 외 칸 줄바꿈, 최대 폭) | 표 칸별 넘침 규칙 / 말줄임을 정한 칸의 최대 폭과, 나머지 칸의 줄바꿈 허용 여부가 기준 화면 폭에서 정해졌는지 |
| Q29 (`qty` 소수 표시 반올림) | 모든 표시 값의 반올림 / 금액 · 비율뿐 아니라 수량 등 소수가 올 수 있는 모든 표시 값의 자릿수와 반올림 방향이 정해졌는지 |
| Q30 (강조 "굵게"의 굵기) | 강조 표현의 구체 값 / "굵게" "강조" 같은 표현에 굵기 · 색 토큰 등 검증할 수 있는 값이 적혀 있는지, 공통 스타일과 겹칠 때 어느 쪽이 이기는지 |
| Q31 ① (같은 이름 구분 형식) | 남은 [추정] 표시 / 스펙에 남은 [추정] 항목을 모두 질문으로 올렸는지(검토가 일부만 지적하지 않았는지) |
| dev-notes: 토스트 보이는 동안 버튼 | 피드백 중 재조작 / 토스트 · 처리 중 표시가 보이는 동안 같은 버튼을 다시 누를 수 있는지 |

## 배포 영향

| 항목 | 영향 |
|---|---|
| DB 스키마 변경과 마이그레이션 | 없음 (DB 없음, 정적 웹. `web/data/` 변경 없음) |
| 환경변수와 설정값 추가 · 변경 | 없음 (`vercel.json`, `package.json` 변경 없음, `process.env` 사용 없음) |
| API 변경 중 기존 호출자에게 영향이 있는 것 | 없음 (API 없음). 화면상 기존 동작 변화는 Borrow 화면 제목이 "Borrow"에서 "Borrow — Positions"로 바뀌는 것뿐이고, 이를 기대하던 기존 E2E 5개 파일은 같이 고쳤다 |
| 외부 서비스 연동 변경 | 없음 (외부 호출 없음, CSV도 토스트만) |
| 의존성 추가 · 버전 변경 | 없음 (`package.json`, `package-lock.json` 변경 없음) |

## 배포 전 체크리스트

- [ ] 위 "사람이 결정할 항목"의 위임 답(Q25~Q33, 구현에서 정한 사항 2건)을 받아들이는지 확인
- [ ] `sdd/BRW-001`가 최신 `main`을 포함하는지 확인(마지막 main 병합 79f3a7d 뒤 main에 새 커밋이 있으면 병합 후 `npm test`, `npm run lint`, `npm run e2e` 재실행)
- [ ] `web/dist/`가 커밋되지 않았는지 확인(빌드는 Vercel에서)
- [ ] main 병합 뒤 `deploy` 브랜치를 main과 같은 커밋으로 올리는 것은 `/sdd-cloud` 지휘자 몫(서브에이전트는 push하지 않음)
- [ ] "스펙 검토가 놓친 것" 제안 줄 중 받아들일 것을 `specs/_review-checklist.md`에 더할지 결정

## 배포 후 확인 항목

배포 주소: https://sdd-simple-test.vercel.app/

1. `#/borrow` 열기: 제목 "Borrow — Positions", [Export CSV], 탭 All(선택) · Maturity · Liquidation, 요약 카드 4개, 필터 5개, 표 "Positions · N"이 보이고 브라우저 콘솔 오류가 없는지.
2. 정렬 · 강조: 표 맨 앞에 Liquidatable(빨강 강조) · Caution 행이 오고, LTV 칸이 굵게 보이는지. 라이트 · 다크 테마 둘 다.
3. 요약 카드 Safe를 누르기: Grade 선택 상자가 Safe로 바뀌고 표가 Safe 행만 보이며 카드 숫자는 그대로인지. Tab · Enter로도 되는지.
4. Position ID에 "pos-01" 입력: 입력 칸 포커스가 유지된 채 표만 줄어드는지.
5. Market 선택 상자에서 같은 이름 마켓이 "ACRED · 2026-12-09 · MKT-1209"처럼 구분되는지.
6. Position ID 링크 클릭: 주소가 `#/position/<id>`로 바뀌는지(대상 화면은 아직 빈 자리).
7. [Export CSV]: "CSV exported" 토스트만 뜨고 파일은 내려받지 않는지.
8. Maturity · Liquidation 탭: 머리는 한 벌, 본문은 "Not built yet."인지. `#/borrow?tab=Nope`이면 All로 열리고 주소가 고쳐지는지.
9. 폭 400px: 본문 가로 스크롤 없이 표만 `.table-wrap` 안에서 스크롤되는지.
10. 다른 메뉴(Overview, Markets, Earn, Vault 등)가 전과 같이 열리는지(`styles.css` 추가 규칙의 영향 없음 확인).

## 롤백 방법

정적 사이트라 데이터 · 설정 되돌림은 없다.
- 방법 1: main에서 BRW-001 병합 커밋을 `git revert -m 1 <병합 커밋>`하고, `deploy` 브랜치를 그 커밋으로 올린다(push는 사람 또는 `/sdd-cloud` 지휘자).
- 방법 2: Vercel 대시보드에서 직전 배포를 Promote(Instant Rollback)한다. 이 경우 `deploy` 브랜치와 실제 배포가 어긋나므로 이후 방법 1로 브랜치도 맞춘다.
- 되돌린 뒤 `#/borrow`가 이전처럼 "Borrow" 제목과 "Not built yet."을 보이는지 확인한다.

## MR 설명 초안

```
[BRW-001] Borrow › Position List — All 뷰

Borrow 메뉴의 빈 자리를 포지션 목록(All 뷰)으로 채운다.

## 변경
- web/lib/borrow.ts(신규): LTV · Grade · 청산가 · 거리 % 계산(정확한 십진/유리수, 표시 때 한 번 반올림), 위험순 정렬, 필터(AC47/49/50 선택지 밖 값 정규화 포함)
- web/views/borrow.ts(신규): 페이지 머리 · 탭, Grade 요약 카드, 필터, 11열 표
- web/app.ts: Borrow 화면 등록과 필터 · 카드 · 행 이동 · Export CSV 동작(추가만)
- web/styles.css: BRW-001 규칙 추가(기존 규칙 수정 없음)
- Maturity · Liquidation 탭 본문은 "Not built yet."(BRW-002/003), Export CSV는 토스트만(1단계)
- 기존 E2E 5개 파일의 Borrow 제목 기대값을 "Borrow — Positions"로 변경

## 확인
- npm test 516/516, npm run lint 통과
- E2E 346/346, 추적 검사 82항목 누락 0, 변이 점수 전체 90.91% · 바뀐 범위 100%(기준 90), 변이 분류 가/나 0건, 미결 0건
- 검증 리포트 · 정합 체크 리포트 PASS(차수 2)

## 배포 영향
DB · 환경변수 · API · 외부 연동 · 의존성 변경 없음. 정적 웹 화면 추가만.

## 사람이 확인할 것
Q25~Q33은 테스트 위임으로 "현재 구현대로" 답했다. specs/BRW-001/release-notes.md "사람이 결정할 항목" 참고.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018M6rXUS5aLP5gZtPETNmJZ
```
