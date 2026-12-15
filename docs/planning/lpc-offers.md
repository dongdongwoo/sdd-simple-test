# LP Console › Offers — 내 오퍼 · 취소 · 게시 가능 마켓 (기획서 발췌, 스펙 LPC-002)

- 원본: 「Earn · Borrow Admin To-Be」 UX-admin-earn-borrow-003 v4 (2026-12-09), 화면 LP-02 LP Console — Offers · 오퍼 게시 · 내 오퍼, 정책 서비스 기획 L-04
- 이 문서는 원본 기획서에서 이 스펙의 범위만 옮긴 것이다. 기획서 본문의 화면 설명, 시뮬레이터(프로토타입)의 1단계 화면, 프로토타입 코드를 함께 옮겼다.
- 공통 문서 `docs/planning/00-common.md`는 이 기획 문서의 일부다. 스펙을 쓰거나 검토할 때 반드시 함께 읽는다. 원칙, 역할, 메뉴, 화면 주소, 토글 규칙, 승인 요청 규칙, 예시 데이터 설명, 공통 계산, 1단계 범위 규칙이 거기에 있다.
- 범위: 기획서의 "1단계 — 우선 개발"만 다룬다. 2단계 요소는 만들지 않는다.

## 이번 범위

- Your offers 표(열 10개)와 보기 전환(Open only, All)
- 오퍼 상태 5종(Open, Partially Filled, Filled, Cancelled, Expired)과 금리 표시(체인 금리, 입력 금리)
- 지갑 잔액이 미체결 금액보다 적을 때의 표시
- [Cancel]: 확인 모달, 되돌릴 수 없음, 체결된 부분은 Positions에 유지
- Post offer 카드: 게시 가능한 마켓 목록(Active이고 Exposed인 마켓)과 [Post offer]
- New Borrow Blocked인 마켓의 [Post offer] 처리

이번 범위에서 빼는 것

- 금리 변경(Change rate, 2단계)
- Post offer 모달 내용(LPC-003, LPC-004)
- 요약 4칸(LPC-001)

범위 목록은 요약이다. 세부는 아래 화면 설명, 1단계 화면, 프로토타입 코드를 따른다. 셋이 서로 다르면 기획서 본문(화면 설명)을 우선하고, 차이를 스펙의 미결 질문에 올린다.

## 선행 스펙

- FND-001 공통 틀 — 화면 틀 · 메뉴 · 역할 · 공통 부품
- LPC-001 LP Console › Home — 요약

선행 스펙은 같은 시기에 따로 작성된다. 아직 구현되지 않았으므로, 이 스펙은 선행 스펙이 맡는 부분을 다시 정의하지 않고 "선행 스펙이 제공한다"고 적는다. 공통 문서가 정한 이름(화면 키, 데이터 필드, 요청 유형, 역할)을 그대로 쓴다.

## 화면 설명 (기획서 LP-02)

기획서 본문을 그대로 옮겼다. 같은 화면 키를 여러 스펙이 나눠 맡는 경우 이 스펙의 범위에 해당하는 부분만 적용한다. 1단계 화면에 없는 요소는 2단계다.

### A. 내 오퍼 목록

- 열린 것만 · 전체
  - 오퍼 ID · 마켓 · 금리 · 올린 금액 · 체결된 금액(Positions로 넘어간 금액) · 남은 금액 · 만료 · Order Status
  - 올린 금액 = 체결된 금액 + 남은 금액
  - 전량 체결(Filled) · 취소 · 만료 오퍼는 'All'에서 조회
  - Unfillable 사유 = 지갑 잔액 부족 · Enter Gate 밖

### B. [Change rate]

- 미체결 잔량을 새 금리로 재게시
  - 취소 + 게시 1 Tx(CancelAndMake) · 만료 유지
  - 그 사이 체결이 늘면 revert → 다시 시도

### C. [Cancel]

- setConsumed Tx
  - 되돌릴 수 없음 · 체결분은 Positions에 남음
  - 확정 전 '취소 중' — 같은 마켓 재게시 차단

### D. 오퍼 게시 — 대여 가능 마켓

- 등록 · Exposed ON · 만기 전 마켓만
  - 마켓 · 담보(발행 유형) · LLTV · 만기 · 오라클 상태 — 마켓을 고르는 용도, 내 오퍼 · 포지션 숫자는 넣지 않음
- [Post offer]
  - 오퍼 게시 모달(LP-M1A · LP-M1B)
  - New Borrow Blocked 마켓은 게시 불가 — 받아갈 차입자가 없음

### 정책 · 확인 필요

- 만료는 이벤트 없이 유효기간으로 계산한다.
- 고객 앱 L-04(대기 중 주문)를 옮김.

## 1단계 화면 (시뮬레이터를 1단계 범위로 놓고 읽은 내용)

시뮬레이터 초기 데이터로 그린 화면의 글자와 컨트롤이다. 값은 예시 데이터(`web/data/sample.js`)에서 나온다. 기준 시각은 2026-11-17 08:00 UTC다.

표기: `H1:` 제목, `BUTTON: [글자]` 버튼(뒤의 `.btn.p` 등은 프로토타입의 class, `(disabled)`는 비활성), `SELECT#id: *선택값 / 다른 값` 선택 상자, `INPUT` 입력 칸, `LABEL:` 입력 칸 이름, `TABLE … ENDTABLE` 표, `<card>` `<filters>` `<tabs>` `<mh>`(모달 머리) `<mf>`(모달 아래 버튼 줄)는 묶음의 시작이다. 표의 `[]` 칸은 토글 컨트롤이다.

#### 화면 LP-02 (위치: LP CONSOLE · approved LP only  Institution A / Offers, 역할: lp)

```text
<ph>
H1: Offers
Institution A · post offers and manage the ones your institution posted
USDC in wallet
420,000
0x5c3d…71a0 · debited only when a borrower takes your offer · Deposit / Withdraw
Open offers
1
300,000 USDC not yet taken
Positions (active)
1,700,000
USDC lent · 1,717,920 due at maturity
Claimable
302,450
USDC · 1 market(s)
<card>
H2: Your offers · 1
BUTTON: [Open only] .chip.on
BUTTON: [All] .chip
TABLE
| Offer | Market | Rate | Offered | Taken (in Positions) | Not yet taken | Expires | Status |  |  |
|---|---|---|---|---|---|---|---|---|---|
| ORD-2207 | ACRED · 2026-12-09 | 9.18% entered 9.10% | 500,000 | 200,000 | 300,000 | 11-20 | Partially Filled |  | Cancel |
ENDTABLE
Status: Open · Partially Filled · Filled · Cancelled · Expired. Change rate cancels the offer and re-posts the unfilled amount in one transaction (same expiry). Cancel cannot be undone; taken parts stay in Positions.
<card>
H2: Post offer · markets you can lend to · 5
Borrowers only take offers; approved LPs and Earn vaults only post them. Your offer fills when a borrower takes it.
TABLE
| Market | Collateral | LLTV | Maturity | Oracle |  |
|---|---|---|---|---|---|
| tAAPL · 2026-12-31 0x6e1f…d2a8 | tAAPL · DAP-issued | 55% | 2026-12-31 · D-44 | Chainlink Price Feed Paused | Post offer |
| ACRED · 2026-11-20 0x3c4d…77e0 | ACRED · DAP-issued | 55% | 2026-11-20 · D-3 | Chainlink NAV | Post offer |
| ACRED · 2026-12-09 0x1a2b…9f3c | ACRED · DAP-issued | 55% | 2026-12-09 · D-22 | Chainlink NAV | Post offer |
| ACRED · 2027-03-09 0x5c6d…aa01 | ACRED · DAP-issued | 55% | 2027-03-09 · D-112 | Chainlink NAV | Post offer |
| BUIDL · 2027-03-09 0x7e8f…b210 | BUIDL · External | 50% | 2027-03-09 · D-112 | Chainlink NAV Delayed | New borrows blocked |
ENDTABLE
Only registered, exposed markets before maturity are listed. Other lenders' offers appear only as the reference in Post offer. Borrowers and positions are not shown.
```

## 프로토타입 코드 (동작의 근거)

시뮬레이터의 해당 함수를 그대로 옮겼다. 화면의 조건, 계산, 검증, 문구의 근거로 쓴다. 구현 방식(전역 상태 `S`, `UI`, 문자열로 만든 `onclick`)은 따르지 않는다. 레포의 구조 규칙(CLAUDE.md)을 따른다.
`AC()`가 참일 때만 보이는 부분, class `p2`가 붙은 요소, `T2`("2단계") 표시가 붙은 요소는 2단계이므로 범위 밖이다. `UI.phase==="p1"` 분기는 1단계 동작이다. `TD`("결정 따라") 표시는 결정 대기 항목이므로 미결 질문에 올린다.
공통 함수(`mkt`, `col`, `ltv`, `gradeOf`, `dday`, `mStatus`, `newReq`, `reasonModal` 등)는 공통 문서에 있다.

```js
function lpRow(id){for(const [mid,l] of Object.entries(S.lps)){const x=l.find(z=>z.order&&z.order.id===id&&z.lp===LPA.lp);if(x)return [mid,x]}return [null,null]}
function lpUnfill(x){const o=x.order;if(!lpOpen(o))return "";const rem=o.tot-o.fill;return rem>S.lpBal?`Wallet ${fmt(S.lpBal,0)} USDC < unfilled ${fmt(rem,0)} — takes revert until topped up`:""}
function lpMarkets(){return S.markets.filter(m=>mStatus(m)==="Active"&&m.exposed)}
function lpEv(ev,det){S.lpEvents.unshift([now(),ev,det]);audit("LP · "+ev,LPA.inv,det)}
function vLpOffers(){const my=myLp();const all=my.filter(x=>x.order);const show=UI.f.lpo||"Open";const list=all.filter(x=>show==="All"||lpOpen(x.order));
 return ph("Offers",`${LPA.name} · post offers and manage the ones your institution posted`)+lpStats()+((S.lpList.find(z=>z.inv===LPA.inv)||{}).st!=="Approved"?`<div class="banner bad">Your institution's LP approval was revoked — new offers are off.</div>`:"")+
 `<div class="card"><div class="ch"><h2>Your offers · ${list.length}</h2><div class="acts">${[["Open","Open only"],["All","All"]].map(([k,l])=>`<button class="chip ${show===k?"on":""}" onclick="UI.f.lpo='${k}';render()">${l}</button>`).join("")}</div></div>
 ${table(["Offer","Market","Rate","Offered","Taken (in Positions)","Not yet taken","Expires","Status","",""],list.map(x=>{const o=x.order,u=lpUnfill(x),m=mkt(x.mid);return `<tr class="${u?"hl-warn":""}"><td class="b">${o.id}</td><td>${mname(m)}</td><td>${fmt(o.rate,2)}%${o.req!==undefined?`<div class="muted">entered ${fmt(o.req,2)}%</div>`:""}</td><td>${fmt(o.tot,0)}</td><td>${fmt(o.fill,0)}</td><td>${lpOpen(o)?fmt(o.tot-o.fill,0):"—"}</td><td>${o.exp}</td><td>${B(o.st,o.st==="Filled"?"ok":lpOpen(o)?"info":"neu")}${u?" "+B("Unfillable","warn")+`<div class="muted">${u}</div>`:""}</td><td>${lpOpen(o)?`<button class="btn sm p2" onclick="changeRate('${o.id}')">Change rate${T2}</button>`:""}</td><td>${lpOpen(o)?`<button class="btn sm" onclick="cancelOffer('${o.id}')">Cancel</button>`:""}</td></tr>`}),"No offers")}
 <div class="muted">Status: Open · Partially Filled · Filled · Cancelled · Expired. Change rate cancels the offer and re-posts the unfilled amount in one transaction (same expiry). Cancel cannot be undone; taken parts stay in Positions.</div></div>`+
 `<div class="card"><div class="ch"><h2>Post offer · markets you can lend to · ${lpMarkets().length}</h2><span class="s">Borrowers only take offers; approved LPs and Earn vaults only post them. Your offer fills when a borrower takes it.</span></div>
 ${table(["Market","Collateral","LLTV","Maturity","Oracle",""],lpMarkets().map(m=>{const mine=my.filter(x=>x.mid===m.id);const c=col(m.col);const op=mine.filter(x=>lpOpen(x.order));
  return `<tr><td class="b">${mname(m)}<br><span class="muted mono">${m.addr}</span></td><td>${m.col} · ${c?c.type:"—"}</td><td>${m.lltv}%</td><td>${m.mat} · ${ddl(m.mat)}</td><td>${c?c.oracle:"—"}${pausedNow(m.col)?" "+B("Paused","bad"):delayCounted(m.col)?" "+B("Delayed","warn"):""}</td><td>${(S.lpList.find(z=>z.inv===LPA.inv)||{}).st!=="Approved"?B("LP revoked · new offers off","neu"):m.blocked?B("New borrows blocked","warn"):`<button class="btn sm p" onclick="postOffer('${m.id}')">Post offer</button>`}</td></tr>`}),"No market is open for lending")}
 <div class="muted">Only registered, exposed markets before maturity are listed. Other lenders' offers appear only as the reference in Post offer. Borrowers and positions are not shown.</div></div>`}
function cancelOffer(id){const [mid,x]=lpRow(id);UI.modalKey="LP-02";
 openM(()=>`<div class="mh"><h3>Cancel offer · ${id}</h3><button onclick="closeM()">✕</button></div><div class="banner warn">Cancelling cannot be undone. ${fmt(x.order.tot-x.order.fill,0)} USDC not yet taken will no longer be available to borrowers.${x.order.fill?` The ${fmt(x.order.fill,0)} USDC already taken stays in Positions.`:""}</div><div class="mf"><button class="btn" onclick="closeM()">Back</button><button class="btn p" onclick="doCancel('${id}')">Sign and cancel</button></div>`)}
function doCancel(id){const [mid,x]=lpRow(id);x.order.st="Cancelled";lpEv("Offer cancelled",`${id} · ${mname(mkt(mid))} · ${fmt(x.order.tot-x.order.fill,0)} USDC not taken · 1 tx`);closeM();toast("Offer cancelled")}
```
