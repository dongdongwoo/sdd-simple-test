# EARN-003 개발 노트

## AC별 구현 위치

공통 파일
- 계산: `web/lib/registerVault.ts` (`matchChainKey`, `readChain`, `readBannerText`, `allocPayload`, `buildRegister`, `RV_TEXT`, `EXPOSE_OPTIONS`, `RV_NAME_MAX`). Display Name 정리와 Min Deposit 검사·표기는 EARN-004와 같은 규칙이라 `web/lib/vault.ts`의 `normalizeName`, `parseMinDeposit`를, 게이트 표시는 `vaultGateText`를 그대로 쓴다. 요청 생성과 감사 기록은 공통 `newReq`(`web/lib/requests.ts`, app.ts의 `newReq`)를 쓴다.
- 화면: `web/views/registerVault.ts` (`rvBody`, `rvResultHtml`, `rvFootHtml`, `RV_IDS`, `RV_ACTIONS`)
- 동작: `web/app.ts` (EARN-003 절: `rv` 상태, `rvOpen`, `captureRvFields`, `renderRv`, `onRvAddrInput`, 동작 `earn-register`, `rv-read`, `rv-submit`, `onInput`의 `va` 분기)
- Earn 버튼 연결: `web/views/earn.ts` (`EARN_ACTIONS.register`, [+ Register vault]에 `data-action`)
- APR-002 반영 `vg` 한 줄: `web/lib/review.ts` `applyRequest`의 `vault_register` (`RvVault.vg` 타입에 `null` 추가)
- 스타일: `web/styles.css` (EARN-003 절: `.rv-addr`, `.rv-result`, `.rv-banner`, `.rv-fields`, `.modal .mf .why`)

단위 테스트: `test/earn-003.test.ts`, E2E: `e2e/earn-003.test.ts` (테스트 이름에 AC ID가 있다)

| AC | 구현 | 단위 테스트 | E2E |
|---|---|---|---|
| AC1 | views `rvBody`, app `earn-register` → `openModal` | AC1 AC24 | AC38 AC1 … |
| AC2, AC3 | FND-001 모달(`data-modal="cancel"`, ✕) | | AC2 AC3 AC32 … |
| AC4 | app `earn-register`가 `rv`를 새로 만든다 | | AC16~AC22 … (끝 부분) |
| AC5, AC6 | lib `matchChainKey`, `readChain`, app `rv-read` | AC5 AC6 … | AC5 AC6 AC8 … |
| AC7 | lib `readChain`, views `rvResultHtml`, `rvFootHtml` | AC7 … (2개) | AC7 AC9 AC40 EX5 |
| AC8 | lib `readBannerText`(+`vaultGateText`) | AC8 … (3개) | AC5 AC6 AC8 …, AC7 AC9 … |
| AC9 | app `renderRv` | | AC7 AC9 AC40 EX5 |
| AC10 | views 모든 값 `esc()` | AC10 | AC10 |
| AC11 | views `rvResultHtml`, app 열 때 `plainNumber(globals.minLend)` | AC11 AC24 EX14 | AC5 …, AC11 (Q26) |
| AC12, AC13 | views `rvFootHtml` | AC12 AC31 EX26, AC13 AC31 EX26 | AC38 AC1 AC12 …, AC5 … |
| AC14, AC15 | lib `buildRegister`(`normalizeName`, `parseMinDeposit`), app `rv-submit` | AC14 …, AC15 … (2개) | AC14 AC15 AC40 … |
| AC16~AC22 | lib `buildRegister` + 공통 `newReq`, app `rv-submit`(토스트, 닫기) | AC16 AC17 … EX8, AC18, AC19 AC20 EX9, EX18, AC20, EX10 EX22 | AC16~AC22 AC26 AC33 EX8 |
| AC23 | views(자동 확인 표 없음) | AC23 | |
| AC24 | views `RV_IDS` | AC1 AC24, AC11 AC24 | |
| AC25, AC39 | APR-002 `applyRequest`(`vg` 한 줄) | AC25 AC39 EX27, AC25 | |
| AC26 | app `rv-submit` 첫 제출에서 `rv = null`, 모달 닫기 | | AC16~AC22 AC26 … |
| AC27 | app `onInput` → `onRvAddrInput` | | AC27 AC40 EX19 EX25 |
| AC28 | app `captureRvFields`, views `rvResultHtml(fields)` | AC28 EX20 | AC28 EX20 |
| AC29 | 중복 검사 없음 | AC29 EX21 EX22 | |
| AC30 | 역할 검사 없음 | AC30 EX21 | |
| AC31 | views `rvFootHtml`(`disabled`, 왼쪽 `.why`) | AC12 AC31, AC13 AC31 | AC31 AC33, AC27 … |
| AC32 | FND-001 모달(Escape, 바깥 클릭 무시) | | AC2 AC3 AC32 … |
| AC33 | FND-001 모달(첫 포커스, Tab 가두기, 포커스 복귀) | | AC38 AC1 … AC33, AC31 AC33, AC2 AC3 … |
| AC34 | FND-001 모달(입력 칸 Enter 무시) | | AC34 |
| AC35 | views `maxlength="500"`, lib `normalizeName`(trim) | AC35 (2개) | AC35 |
| AC36 | FND-001(메모리 상태, 주소 변경 시 모달 닫기) | | AC36 |
| AC37 | views 주소 칸 도움말 | AC37 | AC38 AC1 … AC37 |
| AC38 | views/earn `data-action="earn-register"`, app 동작 | AC38 | AC38 …, e2e/earn-001 AC27 |
| AC40 | app `renderRv`(직전 id로 포커스, 없거나 비활성이면 `va`), 거절 때는 다시 그리지 않아 포커스 유지 | | AC7 AC9 AC40, AC27 AC40, AC14 AC15 AC40 |
| AC41 | lib `buildRegister`(`parseMinDeposit`: 형식만 보고 `Number`로 바꾼다, `fmt`의 ∞) | change: AC41 EX28, AC41 | change: AC41 EX28 |
| AC42 | app `rv-submit`(거절 때 토스트만, 다시 그리지 않음) | | change: AC42 |
| AC43 | views `rvBody`(주소 칸은 열 때만), app `renderRv`·`onRvAddrInput`(결과 없으면 그리지 않음) | | change: AC43 |
| AC44 | app 열 때 `plainNumber(globals.minLend)`, lib `parseMinDeposit` | change: AC44 EX29 | change: AC44 EX29 |
| AC45 | app `earn-register`(주소·기록을 바꾸지 않는 `openModal`) | | change: AC45 |
| AC46 | views `RV_IDS` | change: AC46 | |
| AC47 | views `select(..., 'noop')` | | change: AC47 |
| AC48 | views `rvBody`, `rvResultHtml`, styles `.rv-addr`, `.rv-fields` | change: AC48 | change: AC48 |
| AC49 | lib `allocPayload`(정규식 `\s*\([^()]*\)\s*$`) | change: AC49 EX30 | |

"change"는 `test/earn-003-change.test.ts`, `e2e/earn-003-change.test.ts`다.

## 실행한 명령과 결과

최초 개발
- `npm run typecheck`: 통과
- `npm run lint`: 통과
- `npm test`: 1231개 통과, 실패 0
- `npm run e2e`(빌드 포함): 594개 통과, 실패 0

스펙 변경(Q27~Q35 반영, bc77b4b..HEAD)
- `npm run typecheck`: 통과
- `npm run lint`: 통과
- `npm test`: 1254개 통과, 실패 0
- `npm run e2e`(빌드 포함): 616개 통과, 실패 0

## 스펙 변경 조치 내역

Q27~Q35 답이 모두 "현재 구현대로"라 코드는 고치지 않았다. 항목마다 자기 테스트만 더했다.

| 스펙 항목 | 조치 |
|---|---|
| AC41, EX28, 5장 `payload.min` 행, 5.1, 6장 정밀도 행 (Q27) | 테스트만 추가 (단위 2개, E2E 1개) |
| AC42, AC40 조건, 6장 거절 토스트 행 (Q28) | 테스트만 추가 (E2E 1개) |
| AC43, 6장 주소 칸 입력 행 (Q29) | 테스트만 추가 (E2E 1개: 요소 유지, 커서·선택 유지, 결과 없을 때 버튼 줄 유지) |
| AC44, EX29, 5.1, 6장 minLend 행 (Q30) | 테스트만 추가 (단위 1개, E2E 1개) |
| AC45 (Q31) | 테스트만 추가 (E2E 1개) |
| AC46, 5장 화면 컨트롤 id (Q32) | 테스트만 추가 (단위 1개) |
| AC47 (Q33) | 테스트만 추가 (E2E 1개) |
| AC48 (Q34) | 테스트만 추가 (단위 1개, E2E 1개) |
| AC49, EX30, 5장 `payload.alloc` 행, 5.1, 6장 alloc 꼬리 행 (Q35) | 테스트만 추가 (단위 1개) |
| 0장 크기·분할 제안, 검토 반영 문구 | 변경 없음 (문서 내용) |

## 테스트 이의

없음

## 검증 담당에게 알릴 것

- EARN-001 테스트 수정(Q24, 2장 "EARN-001 테스트 가운데 '아무 일도 없다'를 확인하는 단언만 고친다")
  - `test/earn-001.test.ts` "AC27: + Register vault 버튼은 …": `data-action`이 없다는 단언을 `data-action="earn-register"`가 있다는 단언으로 바꿨다.
  - `test/earn-001.test.ts` "AC1: 제목 … 머리 버튼 …": `id="earn-register">`(속성이 더 없음)로 끝나던 정규식이 동작 속성이 없음을 함께 단언하고 있어 `id="earn-register" data-action="earn-register">`로 바꿨다. 다른 단언은 그대로다.
  - `e2e/earn-001.test.ts` "AC27: + Register vault를 눌러도 …": 모달이 비었다는 단언을 Register vault 모달이 열린다는 단언으로 바꾸고, 반복 사이에 Escape로 닫는다. 주소, 이력, 토스트 단언은 그대로다.
- AC26 E2E는 같은 버튼 요소에 `click()`을 연달아 두 번 부르는 방식으로 확인했다. 실제 마우스 더블클릭은 두 번째 클릭이 모달이 닫힌 뒤 그 자리의 Earn 화면 요소에 떨어져 포커스가 [+ Register vault]에서 그 요소로 옮겨 갈 수 있다(요청은 한 건만 생긴다).

## 구현에서 정한 사항

(스펙 변경으로 AC46, AC43, AC42, AC47이 정한 id, 주소 칸 다시 그리기, 거절 토스트 포커스, Expose 선택 상자 항목은 지웠다.)

- "Read from chain first" 글자는 [Cancel]과 [Submit for approval] 사이(Submit 바로 왼쪽)에 둔다.

## 스펙과 다르게 구현한 부분

없음
