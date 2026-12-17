# MKT-004 릴리스 노트: Markets › Gates 탭 — 게이트 목록 · 명단 조회

- 스펙: specs/MKT-004/spec.md (상태: 승인, AC1~AC44, EX1~EX22, Q1~Q23)
- 브랜치: sdd/MKT-004 (기준 브랜치 main)
- 작성일: 2026-12-17
- 근거 문서: specs/MKT-004/verify-report.md(PASS, 차수 1), specs/MKT-004/conformance-report.md(PASS, 차수 1), specs/MKT-004/dev-notes.md

## 변경 요약

- Markets 화면의 Gates 탭이 "Not built yet." 자리 문구 대신 실제 내용을 보인다.
  - 게이트 목록 카드: 제목 `Gates · <게이트 수>`, [+ Register gate] 버튼, 10열 표(Gate, Type, Contract, Members, Pending / Failed, Used by, Sync, 기준 문구, Status, 빈 마지막 열), 표 아래 안내 문구. Out of sync 게이트 행은 경고 강조와 배지로 보인다.
  - 게이트 선택: 처음에는 Registered인 첫 게이트(예시 데이터에서 EG-01)를 선택한다. 행을 누르거나 Gate 칸 이름 링크를 Tab · Enter로 실행하면 선택이 바뀐다. 선택 행은 `▸` 글자 · 왼쪽 막대 · 선택 배경 · `aria-selected`로 표시한다. 선택은 주소에 담지 않으며, 같은 화면 안 탭 전환 동안 유지되고 메뉴 · 새로 고침에서 처음 선택으로 돌아간다.
  - 명단 카드: Enter · Vault 게이트는 명단 행 표, 제목 줄 Sync 배지, [Retry sync](Out of sync일 때만 활성, 비활성이면 이유 글자 `Synced` / `Not registered`)를 보인다. Liquidator 게이트는 청산자 표, [+ Add liquidator], 청산자 행의 [Remove] 또는 `Removal pending` 배지를 보인다.
- [+ Register gate], [Retry sync], [+ Add liquidator], [Remove]는 보이고 누를 수 있지만 아무 동작도 하지 않는다(MKT-005 · MKT-006 범위).
- 역할(ops · appr · co)에 따라 화면이 달라지지 않는다.

## 변경 범위

`git diff main...HEAD --stat`: 26개 파일, +3023 / -15 (커밋은 이 브랜치의 [MKT-004] 커밋들과 main 병합 커밋)

| 모듈 | 내용 |
|---|---|
| web/lib/gates.ts (신규) | 게이트 계산: Members, Pending / Failed, Used by, Sync, 기준 문구, 선택 게이트, 명단 행 톤, Removal pending, Retry sync 비활성 이유 |
| web/views/gates.ts (신규) | Gates 탭 화면 함수 `gatesHtml`, id · 열 · 문구 상수 |
| web/views/markets.ts | Gates 탭 분기가 `gatesHtml`을 그림. `MKT_GATES_PLACEHOLDER` 삭제(다른 사용처 없음 확인), 입력 타입 `MarketsData`와 `gate?` 추가 |
| web/app.ts | 동작 `gate-select`(선택 상태 `ui['gate']`), 문서 전역 `keydown`(href 없는 gate-select 링크의 Enter만 처리), markets render에 선택 게이트 전달 |
| web/styles.css | `.gate-card`, `.gate-members`, `tr.gate-sel`, `.gate-sync` 등 MKT-004 절 추가(기존 토큰만 사용) |
| web/data/sample.ts | `SAMPLE.gates` EG-01에 `"base": 211` 추가(스펙 5.2) |
| test/ | 신규 mkt-004.test.ts, mkt-004-change.test.ts, mkt-004-verify.test.ts, mkt-004-verify-2.test.ts. 수정 mkt-001.test.ts "AC3"(Gates 탭 기대값 교체) |
| e2e/ | 신규 mkt-004.test.ts, mkt-004-change.test.ts, mkt-004-verify.test.ts. 수정 mkt-001.test.ts, mkt-001-verify.test.ts(Gates 탭 기대값), fnd-001.test.ts, fnd-001-verify.test.ts(선택 탭 선택자를 `[data-tab][aria-selected="true"]`로 좁힘) |
| specs/MKT-004/ | 스펙, 검토 · 검증 · 정합 리포트, 개발 노트, 상태 파일 |

## 테스트와 린트 재실행 결과

이 문서 작성 중 sdd/MKT-004 작업 폴더(커밋 cfbd34c 기준)에서 다시 실행했다.

| 명령 | 결과 |
|---|---|
| `npm test` | 통과(904개 중 904개, 실패 0) |
| `npm run lint` (= `tsc --noEmit`, 타입체크와 같음) | 통과 |
| `npm run e2e` (빌드 포함) | 통과(482개 중 482개, 실패 0). 실행 중 Chrome의 외부 업데이트 호스트 연결 1건이 프록시에서 거부됐으나 테스트 결과와 무관하다 |
| 변이 테스트 | 다시 실행하지 않았다. 아래 관문 결과의 값을 옮긴다 |

## 릴리스 관문

호출 메시지의 관문 결과를 그대로 옮긴다.

> 관문 결과: 테스트 904 통과/0 실패, E2E 482 통과/0 실패, 추적 검사 통과, 변이 점수 92.12%(기준 90), 변이 분류 가 0·나 3(정합 체크 변이 분류 이의 3건: web/views/markets.ts:125 `enter/liqs/vaults ?? []` 변이, 입력 계약 5.1 밖 입력에서만 결과가 달라짐)·다 8, 미결 1건(dev-notes 구현에서 정한 사항: 목록이 없으면 빈 목록으로 봄 — 입력 계약 밖이라 질문 수집을 건너뜀). 결과: 완료(관문 미달: 변이 분류 나 3, 미결 1 — 모두 입력 계약 밖)

| 관문 | 값 | 통과 여부 |
|---|---|---|
| 단위 테스트 | 904 통과 / 0 실패 (재실행 결과 같음) | 통과 |
| E2E 테스트 | 482 통과 / 0 실패 (재실행 결과 같음) | 통과 |
| 추적 검사 | 통과 | 통과 |
| 변이 점수 | 92.12% (기준 90) | 통과 |
| 변이 분류 | 가 0 · 나 3 · 다 8 | 미달(나 3건) |
| 미결 항목 | 1건 | 미달 |

**관문 미달 상태다. 미달 항목을 해결하거나 사람이 사유를 적고 승인하기 전에는 머지하지 않는다.**

미달 항목은 모두 같은 한 곳(web/views/markets.ts:125 `gateData`의 빈 목록 기본값)에서 나온다. 결과가 달라지는 입력은 최상위 목록 `enter` · `liqs` · `vaults`가 없는 데이터이고, 이것은 스펙 5.1 · Q1 답(D2 (가): 형식은 앞단이 보장, 화면 스펙에서 형식 이탈은 범위 밖)에서 범위 밖이다. 앱은 항상 전체 데이터를 넘긴다. 승인할지는 아래 "사람이 결정할 항목" 1번을 보고 정한다.

## 사람이 결정할 항목

1. 최상위 목록이 없을 때 빈 목록으로 보는 처리 (dev-notes "구현에서 정한 사항", conformance-report "스펙 질문" 1)
   - 내용: `marketsHtml`의 입력 타입이 Gates 탭 목록(`gates`, `enter`, `liqs`, `vaults`)을 선택 필드로 받고, 없으면 빈 목록으로 본다. Markets 탭만 그리는 기존 호출 타입을 그대로 받기 위해서다.
   - 결정할 것: (가) 입력 계약 밖이므로 이대로 두고 관문 미달(나 3, 미결 1)을 사유를 적어 승인한다 (나) 기본값을 없애고 타입을 필수로 바꿔 방어 분기를 지운다(코드 수정 필요, 기존 MKT-001 테스트 호출 타입 조정 필요).
   - 두 리포트의 차이: verify-report.md는 같은 3개 변이를 "다"(어떤 입력에서도 같음)로 분류했고, conformance-report.md는 "나"(계약 밖 입력에서만 다름)로 이의를 냈다. 관문 결과는 정합 체크의 "나"를 따랐다. conformance-report는 "판정 영향 없음"으로 적었고 verify-report는 같은 곳을 품질 지적 2(하)로 적었다.
2. 스펙 질문: verify-report.md 이번 차수 "없음", conformance-report.md는 위 1번 하나뿐이다. 이전 검증 차수의 스펙 질문 5건은 Q18~Q22로 이미 답이 달렸다("현재 구현대로", 테스트 판단: Claude).
3. 참고(이번 관문 대상은 아니나 스펙 검토가 사람에게 먼저 보라고 올린 답변): Q14 답과 Q11 답의 선택지 차이(네 버튼이 눌려도 아무 일 없음), Q15 답(청산자 요청의 `payload.gate`를 대조하지 않음)과 Liquidator 설명 문구 "added and removed per gate … serve some gates and not others"가 실제 동작(모든 Liquidator 게이트가 같은 명단)과 맞지 않는 점. 답에 "문구 변경은 후속 스펙"이라 적혀 있으므로 후속 스펙이 잡혀 있는지 확인 필요.
4. 참고(품질 지적 하, 결정 불필요할 수 있음): web/views/gates.ts:162 청산자 [Remove]가 공통 부품 `button()`을 쓰지 않고 직접 적혔다(verify-report 품질 지적 1).

## 스펙 검토가 놓친 것

스펙 검토(spec-review.md, spec-review-2.md)와 개발 이후 나온 항목(Q18~Q23, 정합 체크 스펙 질문 1, dev-notes 구현에서 정한 사항)을 대조했다. Q18(마우스 선택 뒤 포커스)과 Q21(Pending / Failed 천 단위 구분)은 두 검토 모두 4장에서 지적했으므로 놓친 것이 아니다(질문으로 올라가지 않았던 것이 문제다). 최상위 목록 누락 처리는 Q1 답(입력 계약 밖)이 이미 다뤘으므로 놓친 것으로 보지 않는다.

| 항목 | 개발 이후 나온 곳 | specs/_review-checklist.md에 더할 한 줄 제안 |
|---|---|---|
| Q19: 링크 Enter 처리가 다른 요소에 번지지 않아야 하는가(AC42) | 검증 1회차 스펙 질문 → Q19 | `\| 전역 키 처리 범위 \| 화면이 키보드 동작(Enter, Space 등)을 직접 처리할 때 그 처리가 적용되지 않아야 하는 요소(다른 버튼 · 링크 · 입력, 다른 화면의 컨트롤)와 그때 기본 동작이 유지되는지 \| MKT-004 \|` |
| Q20: 같은 화면 안 탭 전환 동안 선택 상태를 유지하는가(AC43) | 검증 1회차 스펙 질문 → Q20 | `\| 화면 안 상태의 수명 \| 선택 · 필터 · 펼침 같은 화면 조작 상태가 탭 전환, 메뉴 이동, 새로 고침, 다른 화면 왕복 각각에서 유지되는지 비워지는지 \| MKT-004 \|` |
| Q22: 버튼 모양(주 버튼 · 작은 버튼)을 정하는가(AC44) | 검증 1회차 스펙 질문 → Q22 | `\| 컨트롤 모양 \| 스펙이 일부 버튼의 모양(주 버튼 여부, 크기)만 정하고 같은 화면의 나머지 버튼은 비워 두지 않았는지 \| MKT-004 \|` |
| Q23: AC35 컨트롤 id가 `[추정]` 근거로 남아 있었음 | 릴리스 관문 미결 집계 → Q23 | `\| 추정 근거 \| 근거가 [추정]인 AC가 남아 있으면 확정 질문으로 올렸는지(릴리스 관문에서 미결로 센다) \| MKT-004 \|` |

파일은 고치지 않았다. 사람이 보고 더한다.

## 배포 영향

| 항목 | 영향 |
|---|---|
| DB 스키마 변경과 마이그레이션 | 없음(정적 웹, DB 없음) |
| 환경변수와 설정값 추가·변경 | 없음(vercel.json, package.json 변경 없음) |
| API 변경 중 기존 호출자 영향 | 없음(서버 API 없음). 참고: 예시 데이터 `gates[]`에 `base` 필드가 추가됐다(5.2). 나중에 백엔드 응답으로 바꿀 때 이 필드를 응답에 포함해야 EG-01 Members가 같은 값(1,212 등)이 된다. 내부 export `MKT_GATES_PLACEHOLDER`가 삭제됐고 다른 사용처는 없다 |
| 외부 서비스 연동 변경 | 없음(외부 호출 코드 없음) |
| 의존성 추가·버전 변경 | 없음(package.json, package-lock.json 변경 없음) |

## 배포 전 체크리스트

- [ ] 관문 미달(변이 분류 나 3, 미결 1)에 대해 "사람이 결정할 항목" 1번을 정하고, 이대로 승인하면 MR에 사유를 적는다
- [ ] "사람이 결정할 항목" 3번(Liquidator 설명 문구와 동작 불일치)의 후속 스펙 여부를 확인한다
- [ ] main을 이 브랜치에 다시 병합해야 하는지 확인한다(작성 시점에는 로컬 main이 이 브랜치보다 앞선 커밋이 없었다. 원격 main은 확인 필요. 앞서 있으면 병합 뒤 `npm test`, `npm run lint`, `npm run e2e` 재실행)
- [ ] CI 또는 로컬에서 `npm ci && npm run build`가 성공하는지 확인한다(Vercel 빌드 명령과 같음)
- [ ] 머지와 `deploy` 브랜치 갱신은 `/sdd-cloud` 지휘자가 정한 절차로만 한다

## 배포 후 확인 항목

배포 주소: https://sdd-simple-test.vercel.app/

1. https://sdd-simple-test.vercel.app/#/markets?tab=Gates 를 연다(또는 메뉴 Markets → Gates 탭).
   - 제목 `Gates · 4`, 행 순서 EG · LG · VG, "Not built yet."이 없다.
   - EG-01 행이 선택(`▸`, 선택 배경)이고 아래에 `Members · DAP Enter Gate 01` 명단 카드와 Sync 배지가 있다.
2. VG-01 행을 마우스로 누른다: 명단 카드가 VG-01로 바뀌고 Vault 배너가 보인다. 주소(`#…`)는 바뀌지 않는다.
3. Markets 탭으로 갔다가 Gates 탭으로 돌아온다: VG-01 선택이 유지된다. 메뉴로 다른 화면에 갔다 오거나 새로 고치면 EG-01로 돌아간다.
4. Tab으로 Gate 칸 링크에 가서 Enter: 선택이 바뀌고 포커스가 그 링크에 남는다.
5. LG-01 선택: 청산자 표와 [+ Add liquidator], Member 청산자 행의 [Remove]가 보인다. 네 버튼을 눌러도 아무 변화가 없다.
6. 다크 테마와 폭 400px에서 본문 가로 스크롤이 없고 글자가 읽힌다.
7. 브라우저 콘솔에 오류가 없다.
8. Markets 탭(기존 MKT-001 화면)이 이전과 같다.

## 롤백 방법

- 정적 사이트라 데이터 · 설정 되돌림이 없다.
- 빠른 방법: Vercel 대시보드에서 이전 배포(이 변경 전 `deploy` 커밋의 배포)를 Promote/Rollback 한다.
- 코드 되돌림: main에서 MKT-004 병합 커밋을 `git revert -m 1 <병합 커밋>`으로 되돌리고, `/sdd-cloud` 절차대로 `deploy`를 main과 같은 커밋으로 올린다. 되돌리면 Gates 탭은 "Not built yet."으로 돌아간다.

## MR 설명 초안

```
[MKT-004] Markets › Gates 탭: 게이트 목록 · 명단 조회

## 무엇이 바뀌나
- Markets › Gates 탭에 게이트 목록 카드(10열 표, Out of sync 강조)와 선택 게이트의 명단 카드(Enter · Vault 명단 / Liquidator 청산자)를 그린다.
- 처음에는 Registered인 첫 게이트를 선택한다. 행 클릭 또는 Gate 칸 링크(Tab · Enter)로 선택을 바꾼다. 선택은 주소에 담지 않고 탭 전환 동안 유지한다.
- [+ Register gate], [Retry sync], [+ Add liquidator], [Remove]는 표시만 한다(동작은 MKT-005 · MKT-006).
- 예시 데이터 EG-01에 `base: 211` 추가(스펙 5.2).

## 변경 파일
- 신규: web/lib/gates.ts, web/views/gates.ts, test/mkt-004*.test.ts, e2e/mkt-004*.test.ts
- 수정: web/views/markets.ts, web/app.ts, web/styles.css, web/data/sample.ts
- 기존 테스트 기대값 조정: test/mkt-001.test.ts, e2e/mkt-001*.test.ts, e2e/fnd-001*.test.ts (Gates 탭 자리 문구 → 실제 내용)

## 검증
- npm test 904/904, npm run lint 통과, npm run e2e 482/482
- 변이 점수 92.12% (기준 90)
- 검증 리포트 PASS, 정합 체크 PASS

## 관문 미달 (승인 전 확인)
- 변이 분류 나 3건, 미결 1건. 모두 web/views/markets.ts:125의 빈 목록 기본값(최상위 목록이 없는 입력, 입력 계약 5.1 · Q1 밖)에서 나온다.
- 관문 미달 상태다. 미달 항목을 해결하거나 사람이 사유를 적고 승인하기 전에는 머지하지 않는다.
- 승인 사유: (사람이 적는다)

## 배포 영향
DB · 환경변수 · API · 외부 연동 · 의존성 변경 없음. 롤백은 Vercel 이전 배포로 되돌리거나 병합 커밋 revert.

자세한 내용: specs/MKT-004/release-notes.md

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018M6rXU4jCQMh8bfsqYbpJ8
```
