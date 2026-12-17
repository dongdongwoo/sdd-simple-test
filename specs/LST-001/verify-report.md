판정: PASS
회차: 1
차수: 1

# LST-001 검증 리포트 (보강 1차)

보강 차수 1의 1회차다. 이전 차수(차수 0) 리포트는 PASS였고, 커밋 2960ce7 이후 제품 코드(web/)는 바뀌지 않았다(`git diff --stat 2960ce7 HEAD`에서 바뀐 것은 specs/와 test/lst-001-change.test.ts뿐). 새 스펙 전체(AC1~AC39, EX1~EX39, 6절, 5.2, 5.3)를 기준으로 다시 봤다.

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 통과 (1012개 통과, 0 실패. 검증 테스트 lst-001-verify 26개, lst-001-verify-2 6개 포함) |
| `npm run lint` | 통과 (exit 0) |
| `npm run typecheck` | 통과 (exit 0) |
| `npm run e2e` | 통과 (498개 통과, 0 실패. 빌드 포함. 검증 E2E lst-001-verify 6개, lst-001-verify-2 5개 포함) |
| `npx stryker run --mutate "web/lib/settings.ts:101-101,web/views/settings.ts:15-16,web/views/settings.ts:80-80,web/views/settings.ts:103-103,web/views/settings.ts:131-131,web/views/settings.ts:154-156,web/app.ts:825-825"` (테스트 추가 전) | 27개 중 잡음 20, 살아남음 7 |
| 같은 명령 (테스트 추가 뒤) | 27개 중 잡음 21, 살아남음 6 |

## 변이 테스트

제품 코드가 바뀌지 않고 테스트만 늘었으므로 전체를 다시 돌리지 않았다. 이전 차수에서 살아남은 변이가 있던 줄만 대상으로 돌렸다(위 명령의 대상 목록). 점수는 이전 전체 결과(전체 261, 잡음 250, 살아남음 11)에서 새로 잡힌 5개를 옮긴 값이다.

새로 잡힌 변이
- web/views/settings.ts:156:5 `'</section>'` → `""` (이전 "나"): AC37이 정해져 test/lst-001-change.test.ts "AC37"과 test/lst-001-verify-2.test.ts "AC37"이 잡는다
- web/views/settings.ts:15:48, 16:10, 154:46 (이전 "E2E로 확인"): AC38이 정해져 test/lst-001-change.test.ts "AC38 EX38" 등이 단위 테스트로 잡는다
- web/views/settings.ts:103:5 `'<div class="kv">'` → `""` (이전 "E2E로 확인"): 1차 재실행에서 살아남았다. AC39("Dashboard와 같은 kv-row 줄", Dashboard는 kv-row를 `<div class="kv">` 안에 둔다)로 스펙이 정한 동작이라 "가"로 분류하고 test/lst-001-verify-2.test.ts "AC39: Fees·Minimums의 kv-row는 …"을 더했다. 2차 재실행에서 잡혔다

변이 점수: 97.70% (전체 261, 잡음 255, 살아남음 6)
살아남은 변이 분류: 가 0건, 나 0건, 다 3건, E2E로 확인 3건, 범위 밖 0건

"나": 없음

"다"
| 위치 | 변이 | 이유 |
|---|---|---|
| web/lib/settings.ts:101:89 | `r.payload?.['a']` → `r.payload['a']` | `&&` 앞의 `r.type === 'collat_remove' && r.status === 'In Review'`가 참일 때만 실행된다. 5.1 입력 계약상 `collat_remove` 요청의 `payload` 누락은 계약 밖 형식 이탈이다. 계약 안의 입력에서는 `payload`가 항상 있어 두 식이 같은 값을 낸다 |
| web/views/settings.ts:80:5 | 승인 담보 행의 `'</tr>'` → `""` | HTML 규칙상 `</tr>`는 생략할 수 있는 끝 태그다. 행 뒤에는 항상 다음 `<tr>`이나 `table()`이 붙이는 `</tbody>`가 오므로 파서가 같은 DOM을 만든다 |
| web/views/settings.ts:131:7 | 이력 행의 `'</tr>'` → `""` | 위와 같다 |

"E2E로 확인" (변이 테스트는 단위 테스트만 돌린다)
| 위치 | 변이 | 잡는 E2E |
|---|---|---|
| web/app.ts:825:14 | `'settings'` → `""` (화면 등록 키) | e2e/lst-001-verify.test.ts "AC1 AC3 … 메뉴로 Lending Settings를 열면", e2e/lst-001-verify-2.test.ts "AC37", e2e/lst-001.test.ts "AC1 AC2 AC7 AC13" (h1이 Lending Settings가 아니게 된다) |
| web/app.ts:825:26 | `{ render: … }` → `{}` | 위와 같음 |
| web/app.ts:825:36 | `render` → `() => undefined` | 위와 같음 |

## E2E 테스트

이전 차수 흐름(e2e/lst-001-verify.test.ts)은 그대로 통과한다: 메뉴로 열기와 SAMPLE 값, 6절 역할별 화면, B13 키보드, B14 대비(라이트·다크), B10 1280px, B11 400px.

이번에 추가한 흐름(e2e/lst-001-verify-2.test.ts)
- AC37: 메뉴로 Lending Settings를 열고, 대기 배너와 제거 대기 행을 더하기 전과 뒤에 `#view` 안 section 4개가 같은 부모를 둔 형제이고 어느 것도 다른 section 안에 없는지, 제목 순서를 본다
- AC38 EX38 EX39: 실제 DOM의 버튼 5개 id, `data-action`, `data-value`를 읽고, BUIDL 제거 대기를 더하면 `#lst-remove-2`가 없어지고 1, 3이 남는지 본다
- AC39(줄바꿈 칸): 1280px, 400px에서 모든 표 칸의 계산된 `white-space`, `min-width`를 읽어 Fees 표 3·4열과 이력 표 4·7열만 `normal`·`140px`(실제 폭 140px 이상)이고 나머지는 `nowrap`인지 본다
- AC39(kv-row): Fee recipient, Wallet, Min Borrow Amount, Min Lend Amount 4줄의 계산 스타일(display, justify-content, 라벨 색, 값 굵기, 부모 class)이 Dashboard의 kv-row와 같은지 본다
- AC36 EX37: 데이터를 바꿔 다시 그린 화면에 "-0.00%"(not charged 없음)와 "-0 USDC"가 보이는지 본다

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/views/settings.ts `bannerHtml` | FND-001 `banner()` 부품을 쓰지 않고 `<div class="banner info">`를 직접 만든다. Q15 답으로 확정된 방식이다. 다만 57행 주석 "FND-001 배너 부품의 info 색조다"는 부품을 쓰는 것처럼 읽혀 실제와 다르다 |
| 2 | 하 | web/lib/settings.ts `walletOf` | `String(addr)`, `String(t.addr)` 변환은 필요 없다. 타입이 이미 `string`이고 입력 형식은 앞단이 보장한다(5.1) |
| 3 | 하 | web/views/settings.ts:84 `kvRow` | web/views/dashboard.ts:39, web/views/position.ts:128의 `kvRow`와 글자까지 같은 함수를 세 번째로 둔다. 하나로 합치려면 이 스펙이 변경을 요구하지 않은 기존 dashboard.ts·position.ts를 고쳐야 하므로 "하"다 |

## 테스트 이의 답변

없음 (dev-notes.md에 테스트 이의가 없다)

## 추가하거나 고친 테스트 파일

- test/lst-001-verify.test.ts (고침): 표시 불변식(AC15 AC18 AC34 AC35)의 입력 값에 -0이 아닌 음수(-0.001, -0.004, -0.4, -0.005, -1.5, -1234.5)를 더했다. "화면 글자에 `-`가 없다"는 단언은 AC36과 어긋나므로 "-0이 아닌 음수일 때만 `-`로 시작한다"로 바꿨다. 이름에 AC36을 더했다
- test/lst-001-verify-2.test.ts (새 파일, 6개)
  - AC37: SAMPLE, 목록 모두 빈 배열, 대기 배너·제거 대기를 더한 데이터에서 최상위 section 4개, 깊이 1, 제목 순서, 각 카드 안 div 태그 짝
  - AC38 EX38: 화면의 버튼 전체 목록(글자, id, data-action, data-value)
  - AC38 AC28: 특수 문자가 든 담보 `a`가 `data-value`에 글자 그대로 들어가고 요소를 만들지 않는다
  - AC38 AC12 AC13 불변식(200개, 씨앗 고정, 실패 시 입력 출력): [Remove] 목록은 버튼이 있어야 할 행만, id는 collat 순번
  - AC39: Fees·Minimums의 kv-row 4줄이 Dashboard와 같은 모양이고 `<div class="kv">` 안에 있다
  - AC39 AC16 AC21: 두 설명 문구가 class muted인 p이고 각 표 바로 아래에 있다
- e2e/lst-001-verify-2.test.ts (새 파일, 5개, 위 "E2E 테스트" 참조)

## 스펙 질문

1. (이전 차수 스펙 질문 2, 0절) 공통 기준 B22(금액·수량을 부동소수로 계산하지 않는다)를 이 화면과 settingsCheck의 요율·최소 금액 비교에 적용하는지. 지금 구현은 `number`로 비교한다(`v >= 0 && v <= 5`, `> 0`). 0절에 "사람이 정한다"고 적혀 있고 답이 없다.
2. (dev-notes "구현에서 정한 사항") `walletOf`는 `feeTo`만 앞뒤 공백을 지우고 지갑 `addr`는 지우지 않는다. 지갑 `addr`에 공백이 있으면(`" 0x7d1e…a930 "`) 등록 지갑으로 보지 않는다(test/lst-001-verify.test.ts "AC17 AC25: 지갑 addr 앞뒤의 공백…"이 이 동작을 고정한다). AC17은 `feeTo`의 공백 제거만 적었으므로 글자 그대로 읽으면 이 동작과 맞다. 지갑 쪽 공백 처리를 따로 정할 필요가 있는지 확인 바란다.

옮기지 않은 이전 스펙 질문
- 이전 1(반올림하면 0이 되는 음수 표시): Q12 답으로 AC36, EX37에 정해졌다
- 이전 3(구현에서 정한 위치·id·배너·kv-row·줄바꿈 칸): Q14~Q17 답으로 AC30, AC38, AC39, 5.2, 5.3에 정해졌다
- 이전 4(카드 형제 배치, 변이 "나"): Q13 답으로 AC37에 정해졌다
