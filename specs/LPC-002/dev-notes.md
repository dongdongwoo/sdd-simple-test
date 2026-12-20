# LPC-002 개발 노트

## AC별 구현 위치

단위 테스트는 `test/lpc-002.test.ts`, E2E 테스트는 `e2e/lpc-002.test.ts`다. 테스트 이름 앞에 AC ID를 적었다.

| AC | 구현 | 테스트 |
|---|---|---|
| AC1 | `web/views/lp-offers.ts` `lpOffers`(`pageHead`, `lpStats`, `yourOffersCard`, `postOfferCard`) | test "AC1", e2e "AC1" |
| AC2 | `web/lib/lpOffers.ts` `lpRevoked`, `web/views/lp-offers.ts` `lpOffers`(`banner(…, 'bad')`) | test "AC2 EX10", e2e "AC2" |
| AC3 | `web/lib/lpOffers.ts` `lpRevoked` | test "AC3" |
| AC4, AC5 | `web/lib/lpOffers.ts` `myOffers`(`x.lp !== lpa.lp \|\| x.order === null`) | test "AC4 AC5 EX3" |
| AC6 | `web/lib/lpOffers.ts` `myOffers`(`Object.entries(lps)` 순서, 배열 순서) | test "AC6 EX2", e2e "AC7 AC9 AC10 AC11" |
| AC7 | `web/lib/lpOffers.ts` `offerViewFromUi`, `web/views/lp-offers.ts` `viewButton`(`aria-pressed`), `web/app.ts`(보기 값은 `ui['lpo']`, 메뉴 이동·새로 고침에서 비워짐) | test "AC7", e2e "AC7: 다른 메뉴에서…" |
| AC8, AC9 | `web/lib/lpOffers.ts` `myOffers`(`view === 'Open'`이면 `lpOpen`), `web/app.ts` `LPO_ACTIONS.view` | test "AC8 AC9", e2e "AC7 AC9 AC10 AC11" |
| AC10 | `web/views/lp-offers.ts` `yourOffersCard`(제목 `Your offers · {n}`, 상한 없음) | test "AC10 AC32 E14" |
| AC11 | `web/app.ts` `LPO_ACTIONS.view`(데이터를 바꾸지 않고 다시 그림) | test "AC11", e2e "AC7 AC9 AC10 AC11" |
| AC12 | `web/views/lp-offers.ts` `LPO_COLUMNS` | test "AC12" |
| AC13 | `web/views/lp-offers.ts` `offerRow`, `web/lib/lpOffers.ts` `marketName` | test "AC13 AC14 … EX1", "AC13 AC15 AC16 AC21 EX2" |
| AC14 | `web/views/lp-offers.ts` `rateCell`(`typeof req === 'number'`) | test "AC14 EX16" |
| AC15 | `web/views/lp-offers.ts` `statusTone` | test "EX1", "EX2", "AC15: Expired는 neu" |
| AC16 | `web/lib/lpOffers.ts` `remMicro`, `web/views/lp-offers.ts` `offerRow`(`fmtMicro(remMicro(o))`) | test "EX2", "AC16 AC17 AC18 EX14" |
| AC17 | `web/lib/lpOffers.ts` `isUnfillable`, `unfillableText`, `web/views/lp-offers.ts` `offerRow`(`hl-warn`) | test "AC17 EX4", "AC16 AC17 AC18 EX14" |
| AC18 | `web/lib/lpOffers.ts` `isUnfillable`(`>`만, 열린 오퍼만) | test "AC18 EX5 E10" |
| AC19 | `web/lib/lpOffers.ts` `isUnfillable`(행마다) | test "AC19" |
| AC20, AC21 | `web/views/lp-offers.ts` `offerRow`(`lpOpen(o)`일 때만 [Cancel]) | test "EX1", "EX2", "AC20 EX10" |
| AC22 | `web/views/lp-offers.ts` `offerRow`(9칸) | test "EX1", "EX2" |
| AC23, AC24 | `web/views/lp-offers.ts` `cancelTitle`, `cancelBody`, `web/lib/lpOffers.ts` `cancelBannerText`, `web/app.ts` `LPO_ACTIONS.cancel` | test "AC23 AC24 EX6", "AC24 EX7", e2e "AC23 AC24 AC25 E8" |
| AC25 | `web/app.ts`(FND-001 공통 모달 `showModal`, `closeModalInternal(true)`, Esc, Tab 가둠), [Back]은 `data-modal="cancel"` | e2e "AC23 AC24 AC25 E8" |
| AC26~AC29 | `web/lib/lpOffers.ts` `cancelOffer`, `cancelReason` | test "AC26 AC27 AC28 AC29 EX8", e2e "AC26~AC30 EX8" |
| AC30 | `web/app.ts` `LPO_ACTIONS.sign`(모달 닫기, 토스트, `render()`, 보기 버튼 포커스) | test "AC26 … EX8"(화면), e2e "AC26~AC30 EX8", "AC30: All 보기에서…" |
| AC31 | `web/views/lp-offers.ts` `LPO_VIEW_TEXT.note` | test "AC31" |
| AC32 | `web/views/lp-offers.ts` `yourOffersCard`(`table(…, 'No offers')`) | test "AC32 E3", e2e "AC26~AC30 EX8" |
| AC33 | `web/lib/lpOffers.ts` `lendableMarkets`(`web/lib/dashboard.ts` `mStatus`: 만기일 00:00 UTC부터 Matured) | test "AC33 … EX9", "AC33: Exposed false…", "AC33 AC34 EX11 E11", "AC33 AC35 EX13" |
| AC34 | `web/views/lp-offers.ts` `postOfferCard` | test "EX9", "AC34 E4" |
| AC35 | `web/views/lp-offers.ts` `marketRow`, `web/lib/lpOffers.ts` `marketDday`(`dday`), `offerCollat` | test "EX9", "AC33 AC35 EX13", "AC35 AC36 E5" |
| AC36 | `web/lib/lpOffers.ts` `offerOracleBadge`, `web/views/lp-offers.ts` `oracleCell` | test "EX9", "AC36 EX12", "AC35 AC36 E5" |
| AC37 | `web/views/lp-offers.ts` `postSlot`, `web/app.ts` `LPO_ACTIONS.post`(LPC-003이 다시 등록) | test "EX9", "AC37 EX10 E6", e2e "AC37" |
| AC38 | `web/lib/lp.ts` `lpOpen`(저장된 `st`만 봄), `exp`는 표시만 | test "AC38 EX15 E12" |
| AC39 | `web/lib/lpOffers.ts` `cancelOffer`(`findMyOffer` 후 `lpOpen` 재확인), `web/app.ts` `LPO_ACTIONS.sign`(stale 토스트) | test "AC39 EX17 E9 E13", "AC39 E7", e2e "AC39 EX17"(3개) |
| AC40 | `web/app.ts` `LPO_ACTIONS.sign`(첫 누름에 `disabled`, `lpoCancel = null`, 모달 닫기) | test "AC40", e2e "AC40"(2개) |
| AC41 | `web/lib/lpOffers.ts` `cancelOffer`(실행 시점 `tot − fill`) | test "AC41 EX18", e2e "AC41 EX18" |
| AC42 | `web/lib/state.ts` `createState`(기존, 메모리 보관), `web/app.ts`(기존 주소 변경 시 모달 닫기) | test "AC42", e2e "AC42 E15" |

화면 연결: `web/app.ts`에 `registerView('lp_offers', { render: (c) => lpOffers(c.data, LPA, offerViewFromUi(c.ui['lpo'])) })`를 더했다.

### 컨트롤 고정 id(5장, Q14: 구현자가 정함)

| 컨트롤 | id | 그 밖의 속성 |
|---|---|---|
| [Open only] | `lpo-view-open` | `data-action="lpo-view" data-value="Open"`, `aria-pressed` |
| [All] | `lpo-view-all` | `data-action="lpo-view" data-value="All"`, `aria-pressed` |
| 행별 [Cancel] | `lpo-cancel-{order.id}` (예: `lpo-cancel-ORD-2207`) | `data-action="lpo-cancel" data-value="{order.id}"` |
| 마켓별 [Post offer] | `lpo-post-{market.id}` (예: `lpo-post-MKT-1120`) | `data-action="lpo-post" data-value="{market.id}"` |
| 모달 [Back] | `lpo-cancel-back` | `data-modal="cancel"` |
| 모달 ✕ | `lpo-cancel-close` | `data-modal="close"`(FND-001 `modalFrame`의 닫기 버튼에 id를 붙임) |
| 모달 [Sign and cancel] | `lpo-cancel-sign` | `data-action="lpo-sign" data-value="{order.id}"` |

카드 class: Your offers `section.card.lpo-card.lpo-offers`, Post offer `section.card.lpo-card.lpo-post`.

## 실행한 명령과 결과

- `npm run typecheck`: 통과
- `npm run lint`: 통과
- `npm test`: 1685개 모두 통과(이 스펙 41개 포함)
- `npm run build`: 통과
- `node --import tsx --test --test-concurrency=1 e2e/lpc-002.test.ts`: 17개 모두 통과
- `npm run e2e`(빌드 포함): 941개 모두 통과(이 스펙 17개 포함)
- `npx stryker run --mutate web/lib/lpOffers.ts,web/views/lp-offers.ts`: 변이 점수 94.38(기준 90 이상). killed 207, survived 15, 시간 초과 45. 이 실행 뒤 살아남은 변이 일부(행별 id 함수, 카드·모달 HTML 구조, 로그인 기관의 `order` null 행)를 잡는 단위 테스트 2개("5장 Q14…", "AC39 E7: 로그인 기관에 order가 null인 행…")를 더했고 다시 돌리지는 않았다(한 번에 42분 걸림). 남은 것은 계약 밖(5.1)인 마켓 없음 분기 3개(`web/lib/lpOffers.ts` `cancelOffer`의 `if (!m)`, `web/views/lp-offers.ts` `offerRow`의 Market 칸 빈 값), 승인 상태의 빈 배너 문자열, 행 class 빈 문자열이다

## 테스트 이의

없음

## 검증 담당에게 알릴 것

- AC37의 [Post offer]는 LPC-003(Post offer 모달 A안)이 아직 개발되지 않아 누르면 아무 일도 하지 않는다. `web/app.ts`에 `registerAction(LPO_ACTIONS.post, () => undefined)`로 연결 자리만 두었고, LPC-003이 같은 동작 이름(`lpo-post`, 값은 마켓 ID)을 `registerAction`으로 다시 등록해 모달을 연다. LST-001·LPS-001이 후속 스펙 모달에 쓴 방식과 같다. 그래서 "누르면 Post offer 모달이 열린다"는 이 브랜치에서 확인할 수 없다.
- 모달이 열릴 때 첫 포커스는 FND-001 공통 모달 규칙대로 모달의 첫 버튼인 머리의 ✕(`lpo-cancel-close`)다. 문서 순서는 ✕ → [Back] → [Sign and cancel]이다.

## 구현에서 정한 사항

- AC39(실행 시점에 열린 오퍼가 아님)로 모달을 닫은 뒤의 포커스: 스펙은 정하지 않았다. 연 [Cancel]이 다시 그린 화면에 남아 있으면 그 버튼, 없으면 현재 선택된 보기 버튼으로 옮긴다(AC30의 규칙을 그대로 넓힘). 테스트로 고정하지 않았다.
- 화면을 그린 뒤 데이터가 바뀌어 [Cancel]을 누른 순간 그 오퍼가 열린 오퍼가 아니면 모달을 열지 않고 화면을 다시 그린 뒤 현재 보기 버튼에 포커스를 둔다(LPS-001 [Revoke]와 같은 처리). 스펙은 모달을 연 뒤의 변경만 정했다. 테스트로 고정하지 않았다.
- 보기 버튼 표시: 선택된 버튼은 `aria-pressed="true"`에 더해 accent 테두리·배경과 글자 밑줄로 보인다(`.chip[aria-pressed="true"]`). 색만으로 구분하지 않기 위해 밑줄을 더했다.
- `lps`의 마켓 키가 `markets`에 없는 행(5.1 계약 밖)은 Market 칸을 비워 그리고, 취소는 바꾸지 않음(stale)으로 처리한다. 계약 밖이라 테스트로 고정하지 않았다.
- 표 폭: 1280px에서 Unfillable 보조 줄과 9칸이 `.table-wrap` 안에서 넘치지 않도록 Your offers 머리글과 보조 줄은 줄을 바꿀 수 있게 했고(`.lpo-offers th`, `.lpo-card td.c-st .muted`), 두 카드의 칸 여백을 8px 6px로 줄였다.
- 소수 6자리를 넘는 금액(5.1 계약 밖)은 기존 `toMicroNum`(LPC-001)이 예외를 던진다. 이 화면에서 새로 정하지 않았다.

## 스펙과 다르게 구현한 부분

없음
