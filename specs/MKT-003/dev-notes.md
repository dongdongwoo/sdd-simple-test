# MKT-003 개발 노트

## AC별 구현 위치

공통 파일
- 계산: `web/lib/registerMarket.ts` (`matchMarket`, `readMarket`, `termRows`, `marketRegisterRequest`, `RM_TEXT`, `RM_COLUMNS`). 버튼 글자와 비활성 이유 글자는 EARN-003의 `RV_TEXT`를 그대로 쓴다. 게이트 표시(`gname`)는 EARN-003이 쓰는 `vaultGateText`(`web/lib/vault.ts`), 기본 게이트 주소(`mEG`, `mLG`)는 MKT-004의 `marketEg`·`marketLg`(`web/lib/gates.ts`), 담보 조회는 MKT-001의 `collatOf`, 상태 판정은 MKT-001의 `marketStatus`(`mStatus`)를 쓴다. 요청 생성과 감사 기록은 공통 `newReq`(`web/lib/requests.ts`, app.ts의 `newReq`)를 쓴다.
- 공통 상수(Q9): `web/data/sample.ts` `MKT_LOAN_TOKEN`("USDC"), `MKT_AT_MATURITY`
- 화면: `web/views/registerMarket.ts` (`rmBody`, `rmResultHtml`, `rmFootHtml`, `RM_IDS`, `RM_ACTIONS`)
- 동작: `web/app.ts` (MKT-003 절: `rm` 상태, `rmOpen`, `renderRm`, `onRmAddrInput`, 동작 `mkt-register`, `rm-read`, `rm-submit`, `onInput`의 `mid` 분기)
- 버튼 연결: `web/views/markets.ts` (`MKT_ACTIONS.register`, [+ Register market]에 `data-action="mkt-register"`. Markets · Gates 탭 모두 같은 머리를 그린다)
- 스타일: `web/styles.css` (MKT-003 절: `.rm-banner`, `.rm-addr`, `.rm-result`)

단위 테스트: `test/mkt-003.test.ts`, E2E: `e2e/mkt-003.test.ts` (테스트 이름에 AC ID가 있다)

| AC | 구현 | 단위 테스트 | E2E |
|---|---|---|---|
| AC1 | views/markets `data-action`, app `mkt-register` → `openModal` | AC1 R17 | AC1 AC2 … EX18 |
| AC2~AC6 | views `rmBody`, `rmFootHtml` | AC2 AC4 AC5 AC6 AC40 EX18 | AC1 AC2 … EX18 |
| AC3 | views(도움말 없음) | AC17 AC27 AC3 | AC1 AC2 AC3 … |
| AC7~AC9 | lib `matchMarket`, `readMarket` | AC7 …(2개), AC9 EX5, AC8 | AC7 AC13 …, AC10 AC37 … |
| AC10 | lib `readMarket`(실패면 trim 값), app `rm-read`, views `rmResultHtml` | AC7 AC10 …, AC10 AC37 … | AC10 AC37 AC33 … |
| AC11, AC12 | app `rm-read` → `renderRm` | | AC11 AC12 EX8 |
| AC13 | app `rm-read`(입력 칸 값을 `addr`로) | AC13 EX3 | AC7 AC13 … |
| AC14~AC16 | lib `termRows`, views `rmResultHtml`(`table`) | AC14, AC15 AC16 EX1, EX2, AC15, AC16 | AC7 AC13 …, AC15 AC16 AC18 EX2 |
| AC17 | views(입력 칸 하나, 표는 글자) | AC17 AC27 AC3 | AC7 AC13 … |
| AC18 | views `rmFootHtml` | AC18 AC40 EX1 EX2 | AC15 AC16 AC18 EX2 |
| AC19, AC20 | lib `marketRegisterRequest` + 공통 `newReq` | AC19 AC20 EX9 EX10, AC19 EX11 | AC19 AC20 AC21 … |
| AC21 | app `rm-submit`(토스트는 공통 `newReq`, 모달 닫기) | | AC19 AC20 AC21 … |
| AC22, AC23 | MKT-001 `marketStatus` | AC22 AC24 EX10, AC23 | AC19 …(마켓 데이터 status) |
| AC24 | Tx 기록을 만들지 않음 | AC22 AC24 EX10 | |
| AC25 | FND-001 모달(`data-modal="cancel"`, ✕) | | AC25 AC34 AC35 AC43 EX12 |
| AC26 | app `mkt-register`가 `rm`을 새로 만들고 빈 입력 칸으로 연다 | | AC26 AC31 EX17 |
| AC27 | views(자동 검증 표 없음) | AC17 AC27 AC3 | AC7 AC13 … |
| AC28 | app `rm-submit`의 `render()` | | AC19 … EX13 |
| AC29, AC39 | app `onInput` → `onRmAddrInput` | | AC29 AC39 AC40 EX15 EX19 |
| AC30 | 역할 검사 없음 | AC30 EX16 | |
| AC31, AC32 | 중복 · 만기 검사 없음 | AC31 EX17, AC32 | AC26 AC31 EX17 |
| AC33 | views `disabled` 속성 | AC10 AC37 AC33 AC40 | AC33 AC35, AC10 … |
| AC34, AC35 | FND-001 모달(Escape, 바깥 클릭 무시, 첫 포커스, Tab 가두기, 포커스 복귀: 버튼 id `mkt-register`로 다시 찾음) | | AC25 AC34 …, AC33 AC35, AC1 … |
| AC36 | FND-001 모달(입력 칸 Enter 무시) | | AC36 |
| AC37 | views `role="alert"`, app은 입력 칸 · 버튼 줄 밖의 [Read from chain]을 다시 그리지 않아 포커스 유지 | AC10 AC37 … | AC7 AC13 …, AC10 AC37 … |
| AC38 | FND-001(메모리 상태, 주소 변경 시 모달 닫기) | | AC38 |
| AC40 | views `rmFootHtml`(`.why`) | AC2 …, AC10 …, AC18 … | AC1 …, AC29 AC39 AC40 … |
| AC41 | app `rm-submit`의 `render()`(현재 탭 그대로) | AC1 R17 | AC41 AC43 EX20 |
| AC42 | app `render()`는 화면 조작 상태(`ui.mkt`)를 비우지 않는다 | | AC42 EX21 |
| AC43 | `openModal`은 주소 · 기록을 바꾸지 않는다 | | AC19 …, AC25 …, AC41 … |
| AC44 | app `rm-submit` 첫 누름에서 `rm = null`, 모달 닫기 | | AC19 … AC44 EX22 |

화면 컨트롤 id(5장, Q14): Market ID 입력 칸 `mid`, [Read from chain] `rm-read`, [Submit for approval] `rm-submit`, 결과 영역 `rm-result`, 버튼 줄 `rm-foot`, [+ Register market] `mkt-register`(MKT-001). [Cancel]은 id 없이 `#rm-foot [data-modal="cancel"]`, [✕]는 FND-001 모달 틀의 `#modal-root .x`다.

MKT-001 테스트 수정(Q21, 2장 "MKT-001 테스트 가운데 '아무 일도 없다'를 확인하는 단언만 고친다")
- `test/mkt-001.test.ts` "AC1: H1 Markets …": `id="mkt-register">`로 끝나던 정규식이 동작 속성이 없음을 함께 단언하고 있어 `id="mkt-register" data-action="mkt-register">`로 바꿨다. 다른 단언은 그대로다.
- `test/mkt-001.test.ts` "AC2": `data-action`이 없다는 단언을 `data-action="mkt-register"`가 있다는 단언으로 바꾸고 이름을 고쳤다.
- `e2e/mkt-001.test.ts` "AC2": 모달이 없다는 단언을 Register market 모달이 열린다는 단언으로 바꾸고, 클릭과 Enter 사이에 Escape로 닫는다. 주소, 이력, 토스트 단언은 그대로다.
- `e2e/mkt-001-verify.test.ts` "B13 AC2 AC3 AC4": Space 뒤 모달이 없다는 단언을 모달이 열린다는 단언으로 바꾸고 Escape로 닫은 뒤 이어지는 Tab 단언은 그대로 둔다.

## 실행한 명령과 결과

최초 개발
- `npm run typecheck`: 통과
- `npm run lint`: 통과
- `npm test`: 1279개 통과, 실패 0
- `npm run e2e`(빌드 포함): 631개 통과, 실패 0

## 테스트 이의

없음

## 검증 담당에게 알릴 것

- MKT-001 검증 테스트 `e2e/mkt-001-verify.test.ts`의 B13 한 곳을 Q21에 따라 고쳤다(위 "MKT-001 테스트 수정"). 모달이 열린다는 단언과 Escape 한 줄만 바뀌었다.
- AC44 E2E는 같은 버튼 요소에 `click()`을 연달아 두 번 부르는 방식으로 확인했다(EARN-003과 같은 방식).
- AC36의 IME 조합 중 Enter는 `isComposing: true`인 keydown을 직접 보내 확인했다. 실제 IME 입력은 확인하지 않았다.

## 구현에서 정한 사항

- [Cancel]과 [✕]는 FND-001 모달 부품의 닫기 버튼(`data-modal`)을 그대로 써서 고정 id를 따로 주지 않았다(Q14는 구현자가 정하게 했다).
- 마켓의 `eg`·`lg`가 빈 문자열이나 null이면 "없음"으로 보고 기본 게이트 주소를 쓴다. MKT-004의 `marketEg`·`marketLg`와 같은 규칙을 따랐다.
- 입력 칸을 고칠 때 이미 읽기 결과가 없으면(막 연 상태 등) 다시 그리지 않는다. 보이는 결과는 같다.

## 스펙과 다르게 구현한 부분

없음
