판정: PASS
회차: 1
차수: 0

# LST-001 검증 리포트

## 실행한 명령과 결과

| 명령 | 결과 |
|---|---|
| `npm test` | 통과 (993개 통과, 0 실패. 검증 테스트 26개 포함) |
| `npm run lint` | 통과 (exit 0) |
| `npm run typecheck` | 통과 (exit 0) |
| `npm run e2e` | 통과 (493개 통과, 0 실패. 검증 E2E 6개 포함) |
| `npx stryker run --mutate "web/app.ts:40-40,web/app.ts:820-826,web/lib/settings.ts,web/views/settings.ts"` | 완료. 261개 중 잡음 249, 살아남음 12 |
| `npx stryker run --mutate "web/views/settings.ts:146-150"` (테스트 추가 뒤 재실행) | 3개 모두 잡음. 1차에서 살아남은 views 148행 변이가 잡혔다 |

`npm run e2e`의 빌드(`npm run build`)도 이 명령 안에서 통과했다.

## 변이 테스트

대상(`changed-ranges.sh main`의 출력): `web/app.ts:40-40,web/app.ts:820-826,web/lib/settings.ts,web/views/settings.ts`

변이 점수: 95.79% (전체 261, 잡음 250, 살아남음 11)
살아남은 변이 분류: 가 0건, 나 1건, 다 3건, E2E로 확인 7건, 범위 밖 0건

1차 실행 점수는 95.40%(잡음 249, 살아남음 12)였다. 살아남은 `web/views/settings.ts:148` `.join('')` → `.join("Stryker was here!")`는 "가"로 분류했다. 배너가 2개 이상일 때 배너 사이에 글자가 생기는데, AC5("배너를 뺀 화면은 그 요청이 대기 중이 아닐 때와 같다")에 어긋난다. 테스트 `AC3 AC5 EX2`를 더했고, 재실행에서 이 변이가 잡혔다. 그래서 위 점수는 1차 결과에서 이 변이 하나를 잡음으로 옮긴 값이다.

"나"
| 위치 | 변이 | 이유 |
|---|---|---|
| web/views/settings.ts:156:5 | 승인 담보 카드의 `'</section>'` → `""` | 닫는 태그가 없어지면 Fees, Minimums, Change history 카드가 승인 담보 카드 안에 들어가 카드 안의 카드로 보인다(테두리와 여백이 겹친다). 화면 배치가 달라지지만, 스펙은 카드끼리 어떻게 놓이는지 정하지 않았다(AC6, AC14, AC18, AC19는 카드 제목과 표만 정한다). 스펙 질문 4 |

"다"
| 위치 | 변이 | 이유 |
|---|---|---|
| web/lib/settings.ts:101:89 | `r.payload?.['a']` → `r.payload['a']` | `&&` 앞의 `r.type === 'collat_remove' && r.status === 'In Review'`가 참일 때만 실행된다. 5.1 입력 계약상 `collat_remove` 요청에는 항상 `payload`가 있다(누락은 계약 밖 형식 이탈로 명시됨). 그래서 계약 안의 어떤 입력에서도 `payload`가 있고, 두 식은 같은 값을 낸다 |
| web/views/settings.ts:80:5 | 승인 담보 행의 `'</tr>'` → `""` | HTML 규칙상 `</tr>`는 생략할 수 있는 끝 태그다. 다음 `<tr>`이나 `</tbody>`를 만나면 파서가 행을 닫는다. 어떤 데이터에서도 만들어지는 DOM과 화면이 같다 |
| web/views/settings.ts:131:7 | 이력 행의 `'</tr>'` → `""` | 위와 같다. 이력 표 행 뒤에는 항상 다음 `<tr>`이나 `table()`이 붙이는 `</tbody>`가 온다 |

"E2E로 확인" (변이 테스트는 단위 테스트만 돌린다)
| 위치 | 변이 | 잡는 E2E |
|---|---|---|
| web/app.ts:825:14 | `'settings'` → `""` (화면 등록 키) | e2e/lst-001-verify.test.ts "AC1 AC3 … 메뉴로 Lending Settings를 열면", e2e/lst-001.test.ts "AC1 AC2 AC7 AC13" (h1이 Lending Settings가 아니게 된다) |
| web/app.ts:825:26 | `{ render: … }` → `{}` | 위와 같음 |
| web/app.ts:825:36 | `render` 화살표 함수 → `() => undefined` | 위와 같음 |
| web/views/settings.ts:15:48 | `lstRemoveId` 본문 → `{}` | e2e/lst-001.test.ts "AC1 AC2 AC7 AC13", e2e/lst-001-verify.test.ts "B13 AC2 AC7 AC13" (`#lst-remove-1`이 없어진다) |
| web/views/settings.ts:16:10 | `lst-remove-${n}` → `""` | 위와 같음 |
| web/views/settings.ts:154:46 | `i + 1` → `i - 1` | 위와 같음 (`#lst-remove-3`이 없어진다) |
| web/views/settings.ts:103:5 | `'<div class="kv">'` → `""` | e2e/lst-001-verify.test.ts "AC1 AC3 … 메뉴로 Lending Settings를 열면" (`#view .lst-fees .kv`를 읽는다) |

## E2E 테스트

추가한 흐름(e2e/lst-001-verify.test.ts)
- 대시보드에서 메뉴 "Lending Settings"를 누른다. 그 뒤 주소 `#/settings`, 경로 표시 `Home / Lending Settings`, h1을 확인한다. EX1 배너, EX5~EX8 행 8칸, EX13 Rate, EX15 Fee recipient와 Wallet, EX17 Minimums, EX18 이력 제목과 행 순서를 실제 화면 글자로 확인한다. Borrow limits 글자가 없는지(AC29)와 콘솔 오류가 없는지(B12)도 본다.
- 6절 권한: 역할을 ops, appr, co로 바꿔 열면 같은 화면이 나온다. lp는 화면을 열 수 없고 메뉴에도 항목이 없다.
- B13, AC2, AC7, AC13: Tab만으로 [Request change], [+ Add collateral], [Remove] 3개에 차례로 닿는다. Enter를 눌러도 화면과 주소가 바뀌지 않는다.
- B14, AC30: 라이트와 다크 테마에서, 대기 배너 2개와 제거 대기 행을 더한 화면의 h1, h2, 배너, 표, 배지, 설명 문구, kv, 버튼 글자 대비가 4.5:1 이상이다.
- B10, B12: 1280px에서 배너 2개와 제거 대기 행이 있어도 `#view` 안의 요소가 넘치지 않고, 문서에 가로 스크롤이 없다.
- B11, B12: 400px에서 같은 데이터일 때 문서에 가로 스크롤이 없고, 제거 대기 행의 Status는 "Removal pending"이다.

## 결함 목록

없음

## 품질 지적

| 번호 | 심각도 | 위치 | 내용 |
|---|---|---|---|
| 1 | 하 | web/views/settings.ts `bannerHtml` | FND-001 `banner()` 부품을 쓰지 않고 `<div class="banner info">` 마크업을 화면에서 직접 만든다. `banner()`의 tone 타입이 `Exclude<Tone, 'info'>`라서 부품을 쓰려면 기존 FND-001 코드를 고쳐야 한다. 그래서 심각도를 "하"로 둔다 |
| 2 | 하 | web/lib/settings.ts `walletOf` | `String(addr)`, `String(t.addr)` 변환은 필요 없다. 타입이 이미 `string`이고 입력 형식은 앞단이 보장한다(5.1) |

## 테스트 이의 답변

없음 (dev-notes.md에 테스트 이의가 없다)

## 추가하거나 고친 테스트 파일

- test/lst-001-verify.test.ts (새 파일, 26개)
  - 고정 입력 테스트
    - AC24: fee와 lenderFee가 -0이면 통과. lenderFee 5.0001과 fee -0.0001은 실패
    - AC17, AC25: 지갑 addr 앞뒤의 공백은 지우지 않는다. treasury가 빈 배열일 때. 대소문자 무시로 전체 비교하고, 앞 일부만 같거나 뒤에 글자가 더 붙으면 불일치
    - AC22: g가 빈 객체
    - AC26: 음수와 아주 작은 양수
    - AC27: state.limits가 없을 때
    - AC32: -0, 순서와 범위가 함께 실패
    - AC23, AC33: 소수 자릿수를 그대로 쓴다. 100을 넘는 LLTV. 만기가 지난 Active 마켓
    - AC12: Suspended 담보의 제거 대기. 다른 유형 요청의 payload.a
    - AC3, AC5, EX2: 배너 2개 사이에 다른 글자가 없다
    - AC5: target이 Fees, Minimums일 때
    - AC16: lenderFee를 바꿨을 때
    - AC11: 소수 lowest LLTV
    - AC17: label이 빈 문자열일 때
    - 6절: 목록 4개가 모두 빈 배열일 때
  - 불변식 테스트. 씨앗을 고정한 mulberry32를 쓰고, 실패하면 입력을 JSON으로 출력한다
    - collat(400개): 스펙 식과 같다. 마켓 순서를 섞어도, 다른 담보나 Active가 아닌 마켓을 더해도 결과가 같다. 같은 입력은 같은 결과를 낸다
    - fees(400개): 덮어쓴 값의 스펙 식과 같다. 지갑 순서와 limits에 영향받지 않는다. 입력을 바꾸지 않는다
    - mins(400개): 스펙 식과 같고 limits와 관계없다
    - 화면(150개): 배너 목록은 `settings`·`In Review` 요청을 순서대로 거른 것이다. 행은 collat 순서를 따른다. Markets, Status, 8번째 칸은 스펙 식과 같고 마켓 순서와 관계없다
    - 표시(200개): 요율과 최소 금액은 `fmt` 그대로이고, -0은 0과 같은 글자로 보인다
- e2e/lst-001-verify.test.ts (새 파일, 6개, 위 "E2E 테스트" 참조)

## 스펙 질문

1. (spec-review-2 4-2, 부록 A·B `미정`) 반올림하면 0이 되는 음수 값의 표시를 정하지 않았다. AC34는 -0만 정한다. `globals.lenderFee = -0.001`이면 Lender Fee Rate 칸이 `-0.00%`이고 ` · not charged for now`가 붙지 않는다. `globals.minBorrow = -0.4`이면 `-0 USDC`다. Q6 답 "음수 0은 0으로 보인다"가 이 경우까지 뜻하는지 정해 주기 바란다. 테스트는 추가하지 않았다.
2. (spec-review-2 4-3, 부록 B `미정`, 0절) 공통 기준 B22(금액·수량을 부동소수로 계산하지 않는다)를 이 화면과 settingsCheck의 요율·최소 금액 비교에 적용하는지. 지금 구현은 `number`로 비교한다(`v >= 0 && v <= 5`, `> 0`). 0절에 "사람이 정한다"고 적혀 있다.
3. (dev-notes "구현에서 정한 사항") 다음은 개발 담당이 정했다. 스펙이 정한 규칙과 다른 결과가 나오는 입력은 찾지 못했다.
   - settingsCheck의 위치와 state 형식: `web/lib/settings.ts`의 `settingsCheck(payload, state)`, `state = { globals, limits?, treasury, markets }`. 5.2의 `[추정]` 그대로다
   - 버튼 고정 id와 동작 이름: `lst-request-change`, `lst-add-collateral`, `lst-remove-{행 순번, 1부터}`. 동작은 `lst-request-change`, `lst-add-collateral`, `lst-remove-collateral`이고 `data-value`는 담보 `a`다. LST-002와 LST-003이 이 이름을 그대로 써야 한다
   - 배너 info 색조: `styles.css`에 `.banner.info`(`--info-bg`, `--info`)를 더했다
   - Fee recipient·Wallet과 Minimums는 `kv-row` 마크업이다. 설명 문구는 `<p class="muted">`다
   - Fees 표의 Charged on·Paid by 칸과 이력 표의 Change·Applies from 칸만 줄바꿈을 허용하고 최소 폭은 140px다
4. (변이 "나", web/views/settings.ts:156) 승인 담보, Fees, Minimums, Change history 카드가 서로 형제로 나란히 놓여야 하는지(한 카드 안에 다른 카드가 들어가면 안 되는지)를 스펙이 정하지 않았다. 정하면 테스트로 고정할 수 있다.
