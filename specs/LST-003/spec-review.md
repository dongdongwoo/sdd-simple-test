판정: 보완 필요

# LST-003 스펙 검토 (변경 검토)

- 기획 문서: docs/planning/lst-collateral-add-remove.md (공통 문서 docs/planning/00-common.md 포함)
- 스펙: specs/LST-003/spec.md (요구사항 14개, AC 49개, 미결 질문 17개)
- 지적: 상 0건, 중 2건, 하 2건 (1~5절 합계)
- 사람 답변 점검: 5건
- 변경 검토: `git diff c0460d1 HEAD -- specs/LST-003/spec.md` 기준
  - 검토한 범위: 0절(답변 반영 기록 · 크기 · 분할 제안), 3절 R11 · R12 · R13 · R14, 4절 AC2 · AC3 · AC18 · AC27 · AC28 · AC32 · AC33 · AC39 · AC41 · AC42 · AC44~AC49, 4.1절 EX12 · EX19 · EX32 · EX33~EX39, 5절 `summary` 행, 6절 바뀐 행 · 새 행(Issuer type 전환, 같은 이름 원소, 긴 값, Reason 줄바꿈, Enter/Esc, Remove 제출 뒤 포커스), 7절 Q16~Q19 답변
  - 함께 본 기존 항목: AC14, AC16, AC22, AC25, AC30, AC38, EX1, EX7, EX25, FND-001 R14 · R16 · AC80, APR-002 AC46 · AC48, 코드 web/lib/settings.ts `removalPending`, web/views/settings.ts `collatRow`, web/lib/review.ts `targetStale` · `applyRequest` · `approveRequest` · `rejectRequest`, web/views/components.ts `select` · `field`, web/app.ts Enter 처리(638행)

## 사람이 먼저 볼 것

1. 6-5 Q19(3) 답변 글("첫 원소(상태와 상관없이)를 Removed로 바꾸고 Active 마켓을 막는다")과 본문 AC49 · EX39(첫 원소가 이미 Removed이면 APR-002 AC46대로 아무것도 바꾸지 않음)가 다르다. 0절은 "사람이 다시 볼 질문: Q19"라고 적었지만 7절에는 열린 질문이 없다. 이대로면 뒤쪽의 같은 이름 Approved 원소는 제거할 수 없다
2. 6-3 Q19(1)이 Q13 답(D28: 모달 제목 · 배너 말줄임과 `title`)을 배너에 대해 뒤집었다(AC39, AC44)
3. 6-4 Q19(2)가 Q14 답(D5: 입력 칸 Enter는 아무 동작 없음)과 FND-001 R16을 Reason에서 뒤집었다(AC42, AC45)
4. 6-1 Q16 답은 프로토타입 `rmCollat`의 `'Remove ${a} · '+$('#cr').value`(입력 그대로)와 달리 Reason 앞뒤 공백을 지운다(AC18, EX12, EX33)
5. 6-2 Q17 답은 프로토타입 `addCollat`과 달리 Issuer type에 "Select…" 선택지를 더하고, External일 때 Issuer에 필수 표시를 한다(AC2, AC3, AC47)
6. 4-1 "Select…"를 다른 선택지를 고른 뒤에도 다시 고를 수 있는지, 다시 고르면 Issuer 글자를 지우는지 정해지지 않았다(AC3, AC46, AC47) (중)
7. 4-3 Reason(`cr`)에서 글자 조합(IME) 확정 Enter가 줄바꿈을 넣는지 정해지지 않았다. 이전 AC42는 IME Enter를 다뤘는데 바뀐 AC42는 `cr`을 빼고 AC45는 IME를 말하지 않는다 (중)

## 1. 근거 없는 항목

없음

바뀐 항목의 출처 표시를 하나씩 대 봤다. AC2 · AC3 · AC28 · AC32 · AC33 · AC46 · AC47은 Q17 답, AC18 · EX12 · EX33은 Q16 답, AC41 · EX35는 Q18 답, AC39 · AC42 · AC44 · AC45 · EX36 · EX37은 Q19(1)(2) 답, AC27 · AC48 · AC49 · R14 · EX38 · EX39는 Q19(3) 답과 코드(web/lib/settings.ts `removalPending`, web/views/settings.ts `collatRow`, web/lib/review.ts `targetStale` · `applyRequest` · `approveRequest`)로 확인했다. AC27의 "그 행의 `status`와 상관없이"는 LST-001 기획 문서 `vSettings`의 `rp?"Removal pending":c.status`와도 맞는다.

## 2. 기획 문서에 있는데 빠진 항목

없음

## 3. 기획 문서와 다른 항목

없음 (바뀐 부분 중 기획 문서와 다른 것은 모두 답변에서 왔으므로 6절에 적었다)

## 4. 정해지지 않은 동작

| 번호 | 관점 | 질문 | 선택지와 차이 | 심각도 |
|---|---|---|---|---|
| 4-1 | 입력(`ct`) 반복 · 조건 분기 | 다른 선택지를 고른 뒤 "Select…"를 다시 고를 수 있는가, 고를 수 있다면 External → "Select…"에서 Issuer 글자를 지우는가 | 아래 | 중 |
| 4-2 | 화면 부품 | 값이 빈 "Select…" 선택지를 어떻게 그리는가 | 아래 | 하 |
| 4-3 | 화면 · IME | Reason(`cr`)에서 IME 조합을 확정하는 Enter가 줄바꿈을 넣는가 | 아래 | 중 |

4-1 (AC3, AC46, AC47, R11, 부록 A-1, B-1)
- AC3은 열 때 "Select…"가 선택된다고만 하고, AC47은 "DAP-issued이거나 'Select…'(선택 없음)이면 필수 표시가 없다"고 한다. 다른 선택지를 고른 뒤 "Select…"를 다시 고를 수 있는지는 적지 않았다. R11 · AC46은 DAP-issued로 바꿀 때만 Issuer 글자를 지운다.
- (가) "Select…"는 처음에만 보이고 다시 고를 수 없다(`disabled` 선택지 또는 고른 뒤 목록에서 뺌): 선택 없음 상태로 돌아갈 수 없고, AC47의 "Select…일 때" 경우는 모달을 연 직후에만 생긴다.
- (나) 다시 고를 수 있고 Issuer 글자는 그대로 둔다: External → Select… → External에서 이전 글자가 남아, AC46(이전 글자는 돌아오지 않는다)과 결과가 다른 경로가 생긴다.
- (다) 다시 고를 수 있고 Issuer 글자를 지운다: External에서 벗어날 때마다 글자가 지워진다.

4-2 (AC3, 부록 C 화면)
- FND-001 선택 상자 부품 web/views/components.ts `select(id, options, value, ...)`는 선택지 글자를 그대로 `value`로 쓴다(`<option value="${esc(o)}">${esc(o)}</option>`). 그래서 "글자는 'Select…', 값은 빈 문자열"인 선택지를 이 부품으로 만들 수 없다.
- (가) FND-001 부품을 넓혀 값과 글자를 따로 받게 한다: 공통 부품을 바꾸므로 다른 스펙의 기존 동작(B3)을 함께 확인해야 한다.
- (나) 이 모달만 선택 상자를 따로 그린다: FND-001 R14의 "모달 안 선택 상자는 모달을 다시 그리지 않는다" 동작을 이 스펙이 따로 맞춰야 한다.
- 사용자가 보는 결과는 같으므로 하.

4-3 (AC42, AC45, R12, 부록 A-5, B-4, C 화면)
- 바뀌기 전 AC42는 "Add · Remove 모달의 입력 칸 ... Enter(글자 조합(IME) 중의 Enter 포함)"를 다뤘다. 바뀐 AC42는 Reason을 빼고 AC45로 넘겼는데, AC45는 "커서 위치에 줄바꿈이 하나 들어간다"고만 하고 IME 조합 중 Enter를 말하지 않는다.
- (가) 조합 확정 Enter는 조합만 확정하고 줄바꿈을 넣지 않는다(브라우저 기본 동작): 한글로 "사유" 입력 뒤 Enter 한 번이면 줄바꿈이 없다. 줄바꿈을 넣으려면 Enter를 한 번 더 누른다.
- (나) 조합 확정 Enter도 줄바꿈을 넣는다: keydown에서 따로 처리해야 하고, `summary`의 공백 수(AC18)가 달라질 수 있다.
- E2E 기대값이 이 선택에 따라 달라진다.

## 5. 스펙 자체의 결함

| 번호 | 스펙 위치 | 내용 | 심각도 |
|---|---|---|---|
| 5-1 | AC39, AC44 | AC39의 조건은 아직 "제목 ... 또는 경고 배너 글자가 한 줄에 들어가지 않는다"이고, 결과에서 배너는 "말줄임하지 않는다(AC44)"로 넘긴다. 배너 표시는 AC44가 따로 정하므로 AC39의 배너 조건은 AC44와 겹친다. 배너에 `title` 속성을 두는지도 AC39 · AC44 어느 쪽에도 적혀 있지 않다(Q19(1) 답은 "`title` 속성은 모달 제목에만 쓴다") | 하 |

예시값 대조(바뀌거나 추가된 기대값 전부)
- EX12 · EX33 · EX37 · EX27의 `summary`: AC18 규칙(줄바꿈 → 공백 하나 → JS `trim()`)을 node로 계산했다. " x " → "Remove BUIDL · x", "  Issuer terms ended \n" → "Remove BUIDL · Issuer terms ended", "a\nb" → "Remove BUIDL · a b". 모두 맞다. EX28 "\u3000\n"의 `trim()`은 빈 문자열이라 AC16에 걸린다. 맞다.
- EX38: 예시 데이터에 web/lib/review.ts `applyRequest`로 EX25의 `collat_add`를 반영하고 `collat_remove`(ACRED)를 반영해 계산했다. `targetStale`은 false, 결과 `collat`은 ACRED:Removed, BUIDL, tAAPL, ACRED:Approved이고 `blocked`가 true인 마켓은 MKT-1031 · MKT-1120 · MKT-1209 · MKT-0309A(와 원래 true인 MKT-0309B)다. 배너 n = 4(ACRED Active 마켓 4개), 요청 번호 REQ-L-0014. 맞다.
- EX39: 이어서 같은 이름의 `collat_remove`에 `targetStale`이 true, `removalPending`이 true다. web/lib/review.ts `approveRequest`가 `stale`을 돌려주고 web/app.ts가 `STALE_TOAST`("Changed by another action. Try again.")를 보인다. 요청 번호 REQ-L-0015. 맞다.
- EX19 · EX32 · EX34 · EX35 · EX36은 계산 값이 아닌 화면 상태라 규칙과 문장만 대조했다. 어긋난 곳 없음.
- 0절 크기: R 14개, AC 49개, EX 39행, Q 17개를 직접 셌다. 맞다. 분할 제안 네 묶음의 AC는 21 + 10 + 11 + 7 = 49개로 AC1~AC49를 빠짐없이 한 번씩 담는다.

## 6. 사람 답변 점검

| 번호 | 질문 번호 | 기획 문서와 다른 점, 또는 다른 답변과 겹치는 점 |
|---|---|---|
| 6-1 | Q16 | 기획 문서 프로토타입 `rmCollat`은 `'Remove ${a} · '+$('#cr').value`로 Reason을 입력 그대로 붙인다. 답은 앞뒤 공백을 지운다(AC18, 5절 `summary`, EX12 "Remove BUIDL · x", EX33) |
| 6-2 | Q17 | 프로토타입 `addCollat`의 `sel("ct",["DAP-issued","External"],...)`은 선택지가 두 개이고 `fld("Issuer",...)`에는 필수 표시(`{req:1}`)가 없다. 답 (1)은 값이 빈 "Select…" 선택지를 더하고(AC3), (3)은 External일 때 Issuer에 필수 표시를 한다(AC2, AC47) |
| 6-3 | Q19(1) ↔ Q13 | Q13 답(D28)은 "모달 제목·배너는 말줄임과 title 속성"이다. Q19(1) 답은 배너를 말줄임하지 않고 여러 줄로 감싼다. 본문은 Q19를 따랐다(R13, AC39, AC44, 6절 긴 값 행) |
| 6-4 | Q19(2) ↔ Q14 | Q14 답(D5)과 FND-001 R16은 "입력 칸 Enter는 아무 동작 없음"이다. Q19(2) 답은 Reason(textarea)의 Enter가 줄바꿈을 넣는다. 본문은 Q19를 따랐다(R12, AC42, AC45). 프로토타입의 `<textarea id="cr">` 기본 동작과는 맞는다. 구현(web/app.ts 638행)은 `HTMLInputElement`에서만 Enter를 막는다 |
| 6-5 | Q19(3) ↔ APR-002 AC46 | Q19(3) 답 글은 "이름이 같은 첫 원소(상태와 상관없이)를 Removed로 바꾸고 그 담보의 Active 마켓을 막는다"이다. APR-002 기획 문서 `applyReq`(`col(p.a).status="Removed"`)도 같은 동작이다. 본문 AC49 · EX39와 6절은 APR-002 AC46(APR-002 답변 Q1 · Q10)과 구현 `targetStale`을 따라, 첫 원소가 이미 Removed이면 승인을 막고 아무것도 바꾸지 않는다. 그래서 뒤쪽의 같은 이름 Approved 원소는 제거할 수 없다. 그 제거 요청은 반려될 때까지 그 이름의 모든 행을 Removal pending으로 둔다(AC48). 0절은 "사람이 다시 볼 질문: Q19"라고 적었지만 7절의 Q19에는 답이 있고 0절은 "답이 없는 질문은 없다"라고 적어, 다시 물을 질문이 열려 있지 않다 |

기획 문서에 없는 내용을 새로 정한 답변: Q17(2) · (4) 및 "DAP-issued" 옆 글자, Q18

## 7. 크기와 분할 제안

요구사항 14개, AC 49개로 AC가 40개를 넘는다. 0절의 분할 제안을 대 봤다. 네 묶음(Add 모달 21개, Remove 모달 10개, 공통 동작 11개, 승인 반영 뒤 7개)은 각각 40개 이하이고 AC1~AC49를 빠짐없이 나눈다. 그대로 쓸 수 있다. 다만 R14는 (2) "표시"와 (4) "반영"으로 갈려 두 묶음에 걸친다. (4)는 APR-002 반영 동작에 기대므로 (1) · (2) 뒤에 검증한다는 순서도 0절에 적혀 있다.

## 확인하지 못한 것

- AC44 · EX36: 배너가 1280px · 400px에서 실제로 여러 줄로 감싸지고 넘치지 않는지는 브라우저로 확인하지 않았다(styles.css의 배너 규칙을 대조하지 않았다).
- AC42의 `ct`(선택 상자)에서 Enter를 누를 때 Chrome이 선택 목록을 여는지는 확인하지 않았다. AC42는 "제출되지 않고 모달도 닫히지 않는다"만 요구하므로 결과에는 영향이 없을 것으로 보지만 실행으로 확인하지 않았다.

## 부록 A. 입력 목록

바뀐 부분이 다루는 입력만 적었다. 화면 데이터는 5.1 입력 계약("앞단에서 검증한다")에 따른다.

| 입력 | 0이나 빈 값 | 음수나 형식이 틀린 값 | 없음(누락, null) | 매우 큰 값이나 긴 값 | 가리키는 대상이 없음 | 같은 값의 반복 |
|---|---|---|---|---|---|---|
| A-1 Issuer type `ct` | "Select…"(값 "")는 AC28에 걸림. 그때 Issuer 활성 · 필수 표시 없음은 AC32 · AC47 | 해당 없음 (선택 상자는 세 선택지 밖의 값을 받지 않는다) | 해당 없음 (선택 상자는 늘 값이 있고 열 때 "Select…", AC3) | 해당 없음 (고정 선택지) | 해당 없음 (대상을 가리키지 않는다) | 같은 값 다시 고름은 바뀜이 없어 해당 없음. External → DAP-issued → External은 AC46. 다른 선택지 뒤 "Select…" 다시 고름은 미정(4-1) |
| A-2 Issuer `ci`(Issuer type 전환 중) | External에서 빈칸은 AC28. DAP-issued에서는 비우고 `disabled`, `payload.issuer` ""는 AC33 | 해당 없음 (자유 글자. 특수 문자는 AC20) | DAP-issued일 때 `disabled` 칸의 값은 ""(AC33) | AC38(500자) | 해당 없음 (대상을 가리키지 않는다) | 지운 글자는 External로 돌아와도 돌아오지 않는다(AC46). Select… → External에서는 지우지 않는다(R11: DAP-issued일 때만 지움) |
| A-3 Reason `cr`(`summary` 만들기) | 빈칸 · 공백뿐은 AC16 | 줄바꿈 · 전각 공백 · 앞뒤 공백은 AC16 · AC18. `\r`은 해당 없음 (textarea 값의 줄바꿈은 `\n`으로 온다) | 해당 없음 (칸은 늘 있다) | AC38(500자) | 해당 없음 (대상을 가리키지 않는다) | 연속 줄바꿈 "a\n\nb"는 AC18(하나마다 공백 하나 → "a  b") |
| A-4 Add 모달 입력 칸의 Enter(`ca` `ct` `ci` `co` `cm` `c1` `c2`) | 해당 없음 (키 입력) | IME 조합 중 Enter도 AC42 | 해당 없음 (키 입력) | 해당 없음 (키 입력) | 해당 없음 (키 입력) | 여러 번 눌러도 AC42(아무 동작 없음) |
| A-5 Reason `cr`의 Enter | 빈 칸에서 Enter는 AC45(줄바꿈 하나, 제출 안 함) | IME 조합 확정 Enter는 미정(4-3) | 해당 없음 (키 입력) | 500자가 찬 칸에서 Enter는 AC38(더 들어가지 않음) | 해당 없음 (키 입력) | 여러 번 누르면 하나마다 줄바꿈(AC45), 저장 때 AC18 |
| A-6 `collat[].a`(같은 이름) | 해당 없음 (입력 계약) | 해당 없음 (입력 계약) | 해당 없음 (입력 계약) | 긴 이름: 제목은 AC39, 배너는 AC44 | 해당 없음 (입력 계약) | 같은 이름 원소 여럿: 표시는 AC48, 제거 승인은 AC49 |
| A-7 같은 이름 첫 원소의 `collat[].status` | 해당 없음 (입력 계약) | 해당 없음 (입력 계약) | 해당 없음 (입력 계약) | 해당 없음 (값 목록) | 해당 없음 (입력 계약) | Approved면 그 원소만 Removed, Removed면 승인 막음(AC49) |
| A-8 검토 중 `collat_remove`의 `payload.a` | 해당 없음 (입력 계약) | 해당 없음 (입력 계약) | 해당 없음 (입력 계약) | 해당 없음 (이름 길이는 A-6) | `collat`에 없는 이름은 해당 없음 (입력 계약) | 같은 이름의 검토 중 제거 요청 둘은 해당 없음 (AC27 · AC48로 [Remove]가 없어 만들 수 없다) |
| A-9 화면 폭(배너) | 해당 없음 (폭 0은 없다) | 해당 없음 | 해당 없음 | 1280px은 AC44 · EX36, 400px은 AC44 · B11 | 해당 없음 | 해당 없음 |

## 부록 B. 연산 목록

| 연산 | 스펙 위치 | 종류 | 대 볼 것마다의 값 |
|---|---|---|---|
| B-1 Issuer type 바뀜 처리(Issuer 지움 · 비활성 · 옆 글자 · 필수 표시) | R11, AC33, AC46, AC47 | 조건 분기 · 상태 변경 | DAP-issued / External / Select… 세 경우는 AC33 · AC47. 조건이 겹치지 않는다. 같은 값 반복은 해당 없음 (바뀜 없음). "Select…"로 다시 바꾸는 전이는 미정(4-1) |
| B-2 필수 칸 판정(값이 빈 "Select…" 포함) | AC28, AC30 | 오류 판정 | 겹칠 때 필수 → 범위 → 순서(AC30). 목록에 없는 실패는 해당 없음 (메모리 안 동기 처리, 5.1 "예외를 내지 않는다") |
| B-3 Reason → `summary`(줄바꿈 → 공백, `trim()`) | AC18, 5절 `summary` | 표시 형식 | 순서는 바꾼 뒤 지움(AC18). 가운데 공백 유지(AC18). 공백뿐은 AC16에서 먼저 거절 |
| B-4 Enter 분기(Add 입력 칸 / Reason) | R12, AC42, AC45 | 조건 분기 | Add 입력 칸은 AC42, Reason은 AC45. Reason의 IME 조합 확정 Enter는 미정(4-3) |
| B-5 닫은 뒤 포커스 | R12, AC41 | 조건 분기 | Cancel · ✕ · Esc는 연 버튼, Add 제출과 Remove 제출은 [+ Add collateral], 역할 · 주소 변경은 FND-001(R16: 돌리지 않음). 경우가 겹치지 않는다(AC41) |
| B-6 Removal pending 판정 | R14, AC27, AC48 | 조건 분기 | 이름만 비교, 행 `status`와 상관없이 표시(AC27). 같은 이름 여럿이면 모든 행(AC48). 요청이 승인 · 반려되면 자기 `status`(AC48) |
| B-7 제거 승인 대상 고르기와 반영 | R14, AC49, AC22 | 상태 변경 | 첫 원소(배열 순서)를 고름(AC49). 첫 원소가 Removed면 막음(AC49, APR-002 AC46). 같은 요청 반복 · 동시 요청은 APR-002 AC48. 도중 실패는 해당 없음 (메모리 안 동기 처리) |
| B-8 제목 말줄임 · 배너 감싸기 | R13, AC39, AC44 | 표시 형식 | 제목은 한 줄 말줄임과 `title`(AC39), 배너는 감싸기(AC44). 공백 없는 긴 이름은 단어 중간에서 줄바꿈(AC44) |

## 부록 C. 그 밖의 관점

| 관점 | 대 볼 것 | 값 |
|---|---|---|
| 상태 유지 | 다시 열 때 Issuer type · Issuer 상태 | AC32("Select…", Issuer 활성, 빈칸). 새로 고침은 AC43 |
| 화면 | 넘침, 좁은 폭 | 배너는 AC44, 제목은 AC39, 400px은 B11 |
| 화면 | 포커스와 키보드 | Remove 제출 뒤 AC41, Enter는 AC42 · AC45 |
| 화면 | 글자 조합 입력(IME) | Add 입력 칸은 AC42. Reason은 미정(4-3) |
| 화면 | 표현(비활성, 필수 표시) | Issuer `disabled`와 옆 글자 "DAP-issued"는 AC33, 필수 표시는 AC47 |
| 화면 | 부품 | 값이 빈 "Select…" 선택지를 FND-001 `select` 부품으로 그릴 수 없음: 미정(4-2) |
| 양 | 같은 이름 원소가 매우 많을 때 | 모든 행 Removal pending(AC48), 승인은 첫 원소만(AC49) |
| 권한 | 권한 없는 호출 | 바뀐 부분 없음. 해당 없음 (AC35 · AC36은 바뀌지 않았다) |
| 검토 관점 파일: 비활성 컨트롤 | 비활성 컨트롤의 속성과 키보드 포커스 | Issuer는 `disabled` 속성(AC33), FND-001 AC80으로 Tab 포커스가 가지 않는다 |
| 검토 관점 파일: 응답 본문의 시점 | 같은 요청을 다시 보냈을 때의 값 | 해당 없음 (응답을 돌려주는 API가 없다. 승인 반복은 APR-002 AC48) |
