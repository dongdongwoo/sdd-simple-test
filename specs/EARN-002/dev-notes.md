# EARN-002 개발 노트

## AC별 구현 위치

공통: 계산은 `web/lib/vaultToggle.ts`, 모달 본문은 `web/views/vaultToggle.ts`, 목록 스위치는 `web/views/earn.ts` `switchCell`, 상세 버튼은 `web/views/vault.ts` `headHtml`, 이벤트 연결과 모달·포커스는 `web/app.ts`("EARN-002: Vault 토글" 묶음, `showModal`/`closeModalInternal`의 `fallback`). 단위 테스트는 `test/earn-002.test.ts`, E2E는 `e2e/earn-002.test.ts`.

| AC | 구현 위치 | 테스트 |
|---|---|---|
| AC1, AC2 | lib `toggleTarget`, `toggleValue`; app `openToggle`; views/earn `switchCell`(`data-action` `earn-vdep`·`earn-vexp`) | 단위 "AC1 AC2 AC28 R1", E2E "AC1 AC4 …", "AC2 AC19 AC42" |
| AC3 | views/vault `headHtml`(`vault-vdep`·`vault-vexp`); app `openToggle` | E2E "AC3" |
| AC4 | 스위치 자체의 `data-action`(행 동작보다 먼저 잡힘) | E2E "AC1 AC4 …" |
| AC5 | views/vault `headHtml`(EARN-004 기존) | 단위 "AC5 EX1 EX6 R2" |
| AC6, AC32 | app `openToggle`의 `onApply` 뒤 `render()` | 단위 "AC6 AC32 EX13", E2E "AC6 AC32 AC37 EX13" |
| AC7, AC8 | lib `offTitle`, `offBanner`; views `offModalBody` | 단위 "AC7 AC8 EX2 EX3", E2E "AC1 …", "AC7 AC8 EX3" |
| AC9 | views `offModalBody` → components `reasonModalBody` | 단위 "AC9 AC42 EX2", E2E "AC1 …" |
| AC10, AC21 | app 공통 모달 닫기 | E2E "AC10 AC21 AC37 AC38" |
| AC11~AC17 | lib `applyToggleOff`, `offReason`, `offToast` | 단위 "AC11 AC13 …EX4", "AC12 AC14 …EX5", "AC13 AC14 EX14 EX15 R12", "AC16 5.1", E2E "AC11 … EX4", "AC12 AC14 EX5 EX14" |
| AC18 | app `render()` 후 views/earn | 단위 "AC18", E2E "AC11 … AC18 …" |
| AC19 | lib `onTitle`; views `onModalBody` | 단위 "AC19 AC42", E2E "AC2 AC19 AC42" |
| AC20 | lib `submitToggleOn`(invalid); app submit 동작 | 단위 "AC20 EX7 R5", E2E "AC20 EX7" |
| AC22~AC24 | lib `submitToggleOn` → lib/requests `newReq`; app 토스트 `requestCreatedToast` | 단위 "AC22 AC23 AC24 EX8", "AC22 AC24 EX11", "AC22 6장", E2E "AC22 AC23 AC24 AC27 AC34 AC37 EX8 EX9", "AC37 AC38" |
| AC25, AC26 | APR-002에서 판정(이 스펙 대상 아님). `payload` 계약은 AC22 테스트로 확인 | — |
| AC27, AC34 | views/earn `switchCell`(잠기면 `disabled`+Pending), views/vault `headHtml`(EARN-004 기존 `lock`); lib `toggleTarget`; app `openToggle`(잠겼으면 열지 않음) | 단위 "AC27 AC34 EX9", "AC27 5.1", E2E "AC22 … EX9" |
| AC28 | 같은 | 단위 "AC1 AC2 AC28 R1", E2E "AC22 … EX9" 끝부분 |
| AC29 | lib `recheck`(잠금·값·존재) | 단위 "AC29 EX16", E2E "AC29 AC37 EX16", "AC29 AC37", "AC29(c)" |
| AC30 | views/earn, views/vault, components(`rcode`, `rmemo`), views/vaultToggle(`rs`) | 단위 "AC30" |
| AC31 | 모든 값 `esc()`; 토스트는 `textContent` | 단위 "AC31", E2E "AC31 AC35" |
| AC33 | lib(상태 검사 없음) | 단위 "AC33", E2E "AC33" |
| AC35 | lib `submitToggleOn`이 실행 시점 볼트를 읽음 | 단위 "AC35", E2E "AC31 AC35" |
| AC36 | lib(역할 검사 없음), `addAudit`·`createRequest`가 현재 역할을 씀 | 단위 "AC36", E2E "AC36" |
| AC37 | app `ModalState.fallback`, `toggleFallback`, `closeModalInternal` | E2E "AC10 AC21 AC37 AC38", "AC11 … AC37 EX4", "AC6 … AC37", "AC22 … AC37 …", "AC37 AC38", "AC29 AC37 EX16", "AC29 AC37" |
| AC38 | views/earn `switchCell`(데이터 값으로만 그림) | 단위 "AC38", E2E "AC10 AC21 AC37 AC38", "AC37 AC38" |
| AC39 | app `applyReason`(기존, 첫 누름 비활성) · submit 동작(`target.disabled = true` 후 닫음) | E2E "AC39" 두 개 |
| AC40 | lib `submitToggleOn`(동시 변경 → 입력 순서) | 단위 "AC40 R9", E2E "AC40" |
| AC41 | app `render()`가 `ui['earn']` 필터로 다시 그림 | 단위 "AC41", E2E "AC41" |
| AC42 | components `reasonModalBody(desc, memoMax)`, views `onModalBody` | 단위 "AC9 AC42 EX2", "AC19 AC42", E2E "AC42" |
| AC43, AC45 | lib `normalizeOnReason` | 단위 "AC43 AC45 EX17 EX18 R12", E2E "AC43 AC45 EX17 EX18" |
| AC44 | app `onLocation`·`navigate`가 모달을 닫음(FND-001 기존), 상태는 메모리(`createState`) | E2E "AC44" |
| AC46 | components `reasonModalBody`(인자 없으면 `maxlength` 없음) | 단위 "AC46", E2E "AC46" |
| AC16(Q28 시각 하나) | lib `applyToggleOff`(`auditTime` 한 번, `addAudit`에 같은 `nowMs`) | 단위 `test/earn-002-change.test.ts` "AC16 (Q28)" |
| AC30(`rs-submit`), AC42(`rows="4"`), 5장 동작 이름 | views/vaultToggle `TOGGLE_IDS`, `TOGGLE_ACTIONS`, `onModalBody` | 단위 `test/earn-002-change.test.ts` "AC30 (Q28)", "AC42 (Q28)", "5장 동작 이름 (Q28)" |
| AC47 | app `openToggle`(볼트가 없거나 잠겼으면 `render()` 뒤 같은 id 활성 요소 또는 `toggleFallback`) | E2E `e2e/earn-002-change.test.ts` "AC47 (Q24)" 4개 |
| AC48 | app `closeModalInternal`(`fallback()`이 없으면 포커스를 옮기지 않음) | E2E `e2e/earn-002-change.test.ts` "AC48 (Q25) R13" |
| AC49 | lib/requests `createRequest`(APR-002) ← lib `submitToggleOn` → `newReq` | 단위 `test/earn-002-change.test.ts` "AC49 (Q27)" 2개 |

## 실행한 명령과 결과

### 최초 개발 회차

- `npm test`: 1185개 중 1184개 통과, 1개 실패. 실패 1개는 검증 담당 파일의 테스트이며 아래 "테스트 이의"에 적었다. 새 `test/earn-002.test.ts` 29개는 모두 통과한다.
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run build`: 통과
- `npm run e2e`: 555개 중 554개 통과, 1개 실패. 실패 1개는 검증 담당 파일의 테스트이며 아래 "테스트 이의"에 적었다. 새 `e2e/earn-002.test.ts` 26개는 모두 통과한다.
- `npx stryker run --mutate web/lib/vaultToggle.ts,web/views/vaultToggle.ts,web/views/earn.ts:91-99,web/views/earn.ts:115-116,web/views/vault.ts:84-85,web/views/components.ts:140-147`: 변이 점수 100%(144개 모두 잡힘, 기준 90 이상). 레포 설정 그대로는 초기 실행에서 위 이의 대상 단위 테스트 1개가 실패해 Stryker가 멈추므로, 레포 밖(스크래치) 사본 설정에서 테스트 명령에 `--test-skip-pattern="AC31 \(불변식\)"`만 더해 실행했다. 레포의 `stryker.config.json`은 바꾸지 않았다.

### 스펙 변경 회차(Q24~Q29 반영)

- `npm test`: 1198개 모두 통과(새 `test/earn-002-change.test.ts` 6개 포함)
- `npm run lint`: 통과
- `npm run typecheck`: 통과
- `npm run build`: 통과
- `npm run e2e`: 573개 모두 통과(새 `e2e/earn-002-change.test.ts` 5개 포함)
- 변이 테스트: 소스 코드를 바꾸지 않아 실행하지 않았다.

## 스펙 변경 조치 내역

바뀐 스펙 항목의 답이 모두 "현재 구현대로"라 소스 코드는 바꾸지 않고 자기 테스트만 더했다.

| 스펙 항목 | 조치 |
|---|---|
| R13, AC48 (Q25) | 테스트만 추가(E2E "AC48 (Q25) R13": Status·Exposed 필터 각각) |
| AC47, 6장 "모달을 열기 전 잠김·없어짐" 행 (Q24) | 테스트만 추가(E2E "AC47 (Q24)": 목록·상세 × 잠김·없어짐) |
| AC49, 5장 요청 `id`, 6장 "같은 id" 행 (Q27) | 테스트만 추가(단위 "AC49 (Q27)" 2개) |
| AC16 시각 값 하나 (Q28) | 테스트만 추가(단위 "AC16 (Q28)") |
| AC30 `rs-submit` (Q28) | 테스트만 추가(단위 "AC30 (Q28)") |
| AC42 `rows="4"` (Q28) | 테스트만 추가(단위 "AC42 (Q28)") |
| 5장 동작 이름 `data-action` (Q28) | 테스트만 추가(단위 "5장 동작 이름 (Q28)") |
| 5장 FND-001 공통 부품 확장 `fallback`, `memoMax` (Q26) | 변경 없음(기존 테스트 AC37·AC42·AC46이 이미 확인한다) |
| AC29, AC30 목록 토글 id, AC34 "Pending" (Q29 (1)~(3), 추정 해제) | 변경 없음(기존 테스트 AC29·AC30·AC34가 이미 확인한다) |
| 6장 "외부 호출 실패" 행 쓰기 순서 (Q29 (4)) | 변경 없음(구현이 이미 끄기 볼트 값 → 볼트 이력 → 감사 기록, 켜기 요청 → 감사 기록 순서다. 스펙이 AC를 두지 않아 테스트를 더하지 않았다) |
| 0장 검토 요약 | 변경 없음(구현 대상 아님) |

## 테스트 이의

(스펙 변경 회차: 아래 두 테스트는 지금 모두 통과한다. 최초 개발 회차 기록으로 남긴다.)

두 테스트는 EARN-002 구현 전 목록 스위치가 늘 `disabled`인 상태(EARN-001 Q6/D47 "토글 스펙 구현 전에는 비활성 스위치")를 고정한다. EARN-002가 스위치를 조작할 수 있게 하므로 스펙대로 구현하면 실패한다. 검증 담당 파일이라 고치지 않고 실패한 채로 둔다.

| 테스트 | 실패 내용 | 스펙 근거 |
|---|---|---|
| `test/earn-001-verify.test.ts` "AC31 (불변식): Pending은 In Review이고 target이 볼트 id인 요청이 있는 볼트에만, 칸마다 한 번" | 마지막 단언 "AC30: 스위치는 늘 disabled"(`role="switch"[^>]* disabled>`가 행마다 2개)가 잠기지 않은 볼트에서 0개라 실패한다. Pending 관련 단언은 통과한다 | EARN-002 R1, R8(잠긴 볼트만 `disabled`), AC1, AC2, AC27. EARN-001 Q6 답(D47) "토글 스펙 구현 전에는 비활성 스위치" |
| `e2e/earn-001-verify.test.ts` "B13 AC25 AC30: Tab만으로 머리 버튼, 필터 컨트롤 전부, 볼트 id 링크에 갈 수 있고 스위치는 건너뛴다" | 잠기지 않은 스위치가 Tab 포커스를 받아 `vdep-`·`vexp-`가 Tab 순서에 나온다 | EARN-002 R8("잠긴 토글·버튼은 `disabled`"), R13, AC1, AC2, AC37(포커스가 스위치로 돌아간다), 공통 기준 B13(모든 조작을 키보드로) |

## 검증 담당에게 알릴 것

- 위 "테스트 이의" 2건(최초 개발 회차. 스펙 변경 회차에는 둘 다 통과한다).
- AC47의 "다시 그린 화면의 같은 id 요소가 있고 `disabled`가 아니면 그것으로" 갈래는 실제로는 닿지 않는다. 볼트가 잠기면 그 토글·버튼은 다시 그릴 때 `disabled`이고, 볼트가 없어지면 그 요소가 없기 때문이다. 그래서 E2E는 대체 위치로 가는 경우와 (b)의 행 사라짐·not found만 본다. 목록에서 볼트가 없어지면 대체 위치(같은 행 링크)도 없어 포커스를 옮기지 않는다.
- AC25, AC26, EX12는 스펙대로 APR-002에서 판정하므로 이 스펙의 테스트를 두지 않았다. `payload`는 `{ kind: 'vdep' | 'vexp', id }`이고 APR-002 `web/lib/review.ts`의 반영 분기와 같은 값이다.
- AC39 E2E(두 번 누름)에서 두 번째 누름은 모달이 닫힌 뒤 그 자리의 화면 요소(목록 행 등)에 닿아 행 이동이 일어날 수 있다. 테스트는 그 뒤 목록으로 돌아와 기록 수를 본다. 반영·요청이 한 번인 것은 그대로 확인한다.
- AC29(c)의 "볼트가 없어짐"은 끄기 모달에서만 E2E로 확인했고, 켜기 모달은 단위 테스트로 확인했다.

## 구현에서 정한 사항

없음. 최초 개발 회차에 적었던 항목(`rs-submit`·`rows="4"`, 동작 이름, 모달을 열기 전 잠김·없어짐 처리, `fallback`, 끄기 반영 시각과 쓰기 순서, 요청 id의 `createRequest`)은 Q24~Q29 답으로 스펙이 정해 지웠다.

## 다른 스펙의 기존 테스트에서 고친 단언

다른 스펙 개발 담당의 기존 테스트(검증 담당 파일 `*-verify*` 아님) 중 EARN-002가 바꾸는 동작(스위치 늘 `disabled`, 상세 두 버튼에 동작 없음)을 고정한 단언만 고쳤다. 다른 확인은 바꾸지 않았다.
- `test/earn-001.test.ts` "AC15 … EX3: VLT-001 행": 스위치 태그 끝의 ` disabled>On` 기대를 `data-value="VLT-001">On`으로(EARN-002 R1, R8)
- `test/earn-001.test.ts` "AC22 AC30 …": 이름의 "늘 disabled"를 바꾸고 ` disabled>Off` 기대를 `data-value="VLT-002">Off`로
- `test/earn-001-change.test.ts` "AC47 (Q35)": aria-label 뒤 ` disabled>` 기대를 `[^>]*>`로(aria-label 확인은 그대로)
- `test/earn-004.test.ts` "AC52": 두 버튼에 `data-action="vault-vexp"`·`"vault-vdep"`가 붙는 것으로(EARN-004 AC8 "두 버튼을 눌렀을 때의 조작은 EARN-002가 정한다", AC52는 "EARN-002가 아직 연결되지 않았다"일 때)
- `e2e/earn-001.test.ts` "AC23": 스위치를 누르면 모달이 열리는 것을 확인하고 Esc로 닫은 뒤 기존 확인(이동 없음, 데이터 그대로)을 한다
- `e2e/earn-001.test.ts` "AC22 AC30": `isDisabled` 기대를 false로, Tab이 볼트 링크 → 두 스위치 → 다음 링크 순서로 가는 것으로
- `e2e/earn-004.test.ts` "AC52 AC8": 두 버튼을 누르면 모달이 열리고 Esc로 닫으면 토스트·주소 변화가 없는 것으로

## 스펙과 다르게 구현한 부분

없음
