# Lending Settings — 조회 (기획서 발췌, 스펙 LST-001)

- 원본: 「Earn · Borrow Admin To-Be」 UX-admin-earn-borrow-003 v4 (2026-12-09), 화면 LST-01 Lending Settings, 정책 §7
- 이 문서는 원본 기획서에서 이 스펙의 범위만 옮긴 것이다. 기획서 본문의 화면 설명, 시뮬레이터(프로토타입)의 1단계 화면, 프로토타입 코드를 함께 옮겼다.
- 공통 문서 `docs/planning/00-common.md`는 이 기획 문서의 일부다. 스펙을 쓰거나 검토할 때 반드시 함께 읽는다. 원칙, 역할, 메뉴, 화면 주소, 토글 규칙, 승인 요청 규칙, 예시 데이터 설명, 공통 계산, 1단계 범위 규칙이 거기에 있다.
- 범위: 기획서의 "1단계 — 우선 개발"만 다룬다. 2단계 요소는 만들지 않는다.

## 이번 범위

- Approved collateral 표(열 8개): Issuer type, LTV 단계 3개, Markets(수와 가장 낮은 LLTV), Status
- Fees 표와 설명, Fee recipient 표시
- Minimums(Min Borrow Amount, Min Lend Amount)
- Change history 표(열 7개)
- 승인 대기 중인 변경 요청 안내 줄과 해당 항목 잠금 표시
- 설정 값 저장 검사 함수(settingsCheck: LTV 단계 순서와 가장 낮은 LLTV, 수수료, 최소 금액 검사). 화면에는 쓰지 않지만 LST-002(입력 검증)와 APR-002(승인 시 재검사)가 함께 쓰므로 선행 관계가 없는 이 스펙이 정의한다

이번 범위에서 빼는 것

- [Request change] 모달(LST-002)
- [+ Add collateral], [Remove](LST-003)
- Borrow limits(대출 한도, 2단계)

범위 목록은 요약이다. 세부는 아래 화면 설명, 1단계 화면, 프로토타입 코드를 따른다. 셋이 서로 다르면 기획서 본문(화면 설명)을 우선하고, 차이를 스펙의 미결 질문에 올린다.

## 선행 스펙

- FND-001 공통 틀 — 화면 틀 · 메뉴 · 역할 · 공통 부품

선행 스펙은 같은 시기에 따로 작성된다. 아직 구현되지 않았으므로, 이 스펙은 선행 스펙이 맡는 부분을 다시 정의하지 않고 "선행 스펙이 제공한다"고 적는다. 공통 문서가 정한 이름(화면 키, 데이터 필드, 요청 유형, 역할)을 그대로 쓴다.

## 화면 설명 (기획서 LST-01)

기획서 본문을 그대로 옮겼다. 같은 화면 키를 여러 스펙이 나눠 맡는 경우 이 스펙의 범위에 해당하는 부분만 적용한다. 1단계 화면에 없는 요소는 2단계다.

### A. 상단 (§7.1)

- [Request change]
  - 탭 4개: 담보 LTV 단계 · 수수료(Borrower Fee · 수령 주소) · 최소 금액 · 대출 한도
  - 바꿀 값만 입력 → 저장 검증 · 영향 미리보기 → 요청
- 승인 대기 배너
  - 대기 중인 항목만 잠금(예: ACRED LTV 단계) · 다른 담보 · 수수료 · 최소 금액 · 한도는 변경 가능
- Change history 카드
  - 승인된 변경만 — 승인 시각 · 요청 ID · 항목 · 변경 전 → 후 · 요청자 · 승인자 · 적용 시점
  - 대기 · 반려는 Approvals › Lending에서

### B. 승인 담보 (§7.2)

- 행 = DAP 승인 담보
  - Issuer Type = DAP 발행 · 외부 발행(발행사)
  - 추가 · 제외 = 요청 → 승인(Compliance Officer)
  - 제외 시 그 담보 마켓 New Borrow Blocked ON · 기존 포지션 유지

### C. 수수료 · 최소 금액 (§7.3)

- Borrower Fee (주선료)
  - 차입 금액 기준 · Take Tx 안에서 차입금에서 차감 → 수령 주소
  - Morpho 번들 컨트랙트(MidnightBundlesV2) 수수료 기능 — 자체 컨트랙트 없음
  - 예: 10,000 대여 · 0.50% → 차입자 9,950 · DAP 50
- Lender Fee
  - 초기값 0% — 처음에는 받지 않고, 나중에 받을 수 있도록 설정만 둠
  - 체결분 확정 이자 기준 · Take 시 차감 · 대상 = LP Console 오퍼(Earn 볼트 제외)
  - 변경 = 요청 → 승인 · 승인 후 게시되는 오퍼부터
- Fee recipient
  - 수수료 수령 주소 = 등록된 DAP 수수료 지갑(BitGo)만 허용
  - 저장 검증: 등록 지갑 여부 · 요율 0~5%
  - 변경 후 체결분부터 새 주소로 · 이미 받은 수수료는 기존 지갑에 남음
- Min Borrow · Min Lend
  - Min Borrow = Take 1건 최소 · Min Lend = LP 오퍼 게시 최소(부분 체결로 잔여가 작아져도 됨)
  - 저장 검증: Min Borrow ≤ 가장 낮은 1인 한도
  - 영향 미리보기: 새 Min Lend보다 작은 열린 LP 오퍼 수(유지됨)

### D. 적용 시점

- 적용 시점
  - Borrower Fee · Min Borrow · 대출 한도 = 승인 후 Take부터
  - Lender Fee · Min Lend = 승인 후 게시되는 LP 오퍼부터 · 열린 오퍼는 게시 당시 조건 유지
  - Fee recipient = 승인 후 체결분부터
  - Max Borrow LTV = 승인 후 Take부터
  - Grade 경계 · 알림 단계 = 고객 고지 후 기존 포지션에도
  - 화면에는 표로 두지 않고, 변경 이력의 'Applies from'과 승인 요청 영향 미리보기에 건별로 표시

### E. 대출 한도 (도입 가정) (§7.4)

- 투자자 등급별 1인 잔액 · 플랫폼 총 잔액 · 플랫폼 일일 신규
  - Lending 모듈 오프체인 검사 · 신규 대출에만 · 초과 시 사유 코드로 거절
  - 대상 = Professional Client만 · 값은 예시
- 변경
  - 다른 설정과 같은 요청 → 승인 → 이력
  - 저장 검증: 1인 한도 · 일일 신규 ≤ 플랫폼 총 잔액 · 가장 낮은 1인 한도 ≥ Min Borrow
  - 영향 미리보기: 새 1인 한도를 이미 넘은 투자자 수(포지션 유지 · 추가 대출만 거절) · 플랫폼 잔액이 새 한도 이상이면 신규 대출 전부 거절 경고

### 정책 · 확인 필요

- 담보는 오라클 가격 그대로 평가(Haircut 없음).
- LTV 단계는 DAP 내부 실행 한도이며 마켓 조건이 아니다(전제 3).
- [결정 대기] 고객 고지 기간 · 반올림.
- [확인 필요] FSRA Q4 · GIRA p.54 서술과 정합(법무).
- [결정 대기] 대출 한도 도입 여부 · 등급별 기준값.
- [확인 필요] Lender Fee 차감 방식 — Morpho 번들 수수료로 대여자 쪽에서도 받을 수 있는지(Take 1건에 수수료 2종) Morpho 확인.

## 1단계 화면 (시뮬레이터를 1단계 범위로 놓고 읽은 내용)

시뮬레이터 초기 데이터로 그린 화면의 글자와 컨트롤이다. 값은 예시 데이터(`web/data/sample.js`)에서 나온다. 기준 시각은 2026-11-17 08:00 UTC다.

표기: `H1:` 제목, `BUTTON: [글자]` 버튼(뒤의 `.btn.p` 등은 프로토타입의 class, `(disabled)`는 비활성), `SELECT#id: *선택값 / 다른 값` 선택 상자, `INPUT` 입력 칸, `LABEL:` 입력 칸 이름, `TABLE … ENDTABLE` 표, `<card>` `<filters>` `<tabs>` `<mh>`(모달 머리) `<mf>`(모달 아래 버튼 줄)는 묶음의 시작이다. 표의 `[]` 칸은 토글 컨트롤이다.

#### 화면 LST-01 (위치: TO-BE · policy v0.1  Home / Lending Settings, 역할: ops)

```text
<ph>
H1: Lending Settings
BUTTON: [Request change] .btn.p
Pending REQ-L-0012 · ACRED Alert 2 52% → 50% — only ACRED LTV steps is locked until it is resolved
<card>
H2: Approved collateral
BUTTON: [+ Add collateral] .btn
TABLE
| Collateral | Issuer type | Max Borrow LTV | Alert 1 LTV | Alert 2 LTV | Markets | Status |  |
|---|---|---|---|---|---|---|---|
| ACRED | DAP-issued | 40% | 45% | 52% | 4 · lowest LLTV 55% | Approved | Remove |
| BUIDL | External · Securitize | 35% | 40% | 46% | 1 · lowest LLTV 50% | Approved | Remove |
| tAAPL | DAP-issued | 40% | 45% | 50% | 1 · lowest LLTV 55% | Approved | Remove |
ENDTABLE
<card>
H2: Fees
TABLE
| Fee | Rate | Charged on | Paid by |
|---|---|---|---|
| Borrower Fee (arrangement) | 0.50% | Borrow amount · deducted from proceeds at take | Borrower |
| Lender Fee | 0.00% · not charged for now | Fixed interest of the taken amount · at take | LP (LP Console offers) · Earn vaults excluded |
ENDTABLE
Borrower Fee is taken in the same take transaction by the Morpho bundle fee (MidnightBundlesV2) and sent to the fee recipient — example: 10,000 lent → borrower receives 9,950, DAP 50 at 0.50%. Lender Fee starts at 0% and is kept so it can be switched on later; Earn vaults are never charged.
Fee recipient 0x7d1e…a930
Wallet DAP Fee Wallet 1 · BitGo
<card>
H2: Minimums
Min Borrow Amount 1,000 USDC
Min Lend Amount 10,000 USDC
<card>
H2: Change history · 3
TABLE
| Approved | Request | Item | Change | Requested by | Approved by | Applies from |
|---|---|---|---|---|---|---|
| 11-14 16:05 | REQ-L-0011 | Minimums | Min Lend Amount 5,000 USDC → 10,000 USDC | Ops Lee | Sara Kim | LP offers posted after 11-14 16:05 |
| 11-10 11:30 | REQ-L-0009 | BUIDL LTV steps | Alert 1 46% → 45% | Ops Lee | Sara Kim | Grade · alerts after customer notice (11-12) |
| 10-28 15:12 | REQ-L-0006 | Approved collateral | Add tAAPL · DAP issued | Ops Lee | Dana Park | On approval |
ENDTABLE
Approved changes to collateral, LTV steps, fees, minimums and limits. Pending and rejected requests are in Approvals › Lending.
```

## 프로토타입 코드 (동작의 근거)

시뮬레이터의 해당 함수를 그대로 옮겼다. 화면의 조건, 계산, 검증, 문구의 근거로 쓴다. 구현 방식(전역 상태 `S`, `UI`, 문자열로 만든 `onclick`)은 따르지 않는다. 레포의 구조 규칙(CLAUDE.md)을 따른다.
`AC()`가 참일 때만 보이는 부분, class `p2`가 붙은 요소, `T2`("2단계") 표시가 붙은 요소는 2단계이므로 범위 밖이다. `UI.phase==="p1"` 분기는 1단계 동작이다. `TD`("결정 따라") 표시는 결정 대기 항목이므로 미결 질문에 올린다.
공통 함수(`mkt`, `col`, `ltv`, `gradeOf`, `dday`, `mStatus`, `newReq`, `reasonModal` 등)는 공통 문서에 있다.

```js
function settingsCheck(p){
 if(p.kind==="limits"){const l=Object.assign({},S.limits,p.l);const per=Math.min(l.ap,l.dp,l.mc);return [["Values are positive",Object.values(l).every(v=>v>0)],[`Per-investor limits ≤ platform outstanding ${fmt(l.pt,0)}`,Math.max(l.ap,l.dp,l.mc)<=l.pt],[`Platform daily new ${fmt(l.pd,0)} ≤ platform outstanding`,l.pd<=l.pt],[`Lowest per-investor limit ${fmt(per,0)} ≥ Min Borrow ${fmt(S.globals.minBorrow,0)}`,per>=S.globals.minBorrow]]}
 if(p.kind==="mins"){const g=Object.assign({},S.globals,p.g);const per=Math.min(S.limits.ap,S.limits.dp,S.limits.mc);return [["Minimums are positive",g.minBorrow>0&&g.minLend>0],[`Min Borrow ${fmt(g.minBorrow,0)} ≤ lowest per-investor limit ${fmt(per,0)}`,g.minBorrow<=per]]}
 if(p.kind==="fees"){const g=Object.assign({},S.globals,p.g);const tw=treasuryOf(g.feeTo);return [["Fee rates are between 0% and 5%",[g.fee,g.lenderFee].every(v=>v>=0&&v<=5)],[tw?`Fee recipient is a registered DAP fee wallet (${tw.label})`:"Fee recipient is not a registered DAP fee wallet",!!tw]]}const ms=S.markets.filter(m=>m.col===p.a&&m.status==="Active");const minL=ms.length?Math.min(...ms.map(m=>m.lltv)):100;
 return [[`Max Borrow ${p.max}% < Alert 1 ${p.a1}% < Alert 2 ${p.a2}% < lowest LLTV ${minL}%`,p.max<p.a1&&p.a1<p.a2&&p.a2<minL]]}
const glv=(k,v)=>k==="feeTo"?String(v):fmt(v,k==="fee"||k==="lenderFee"?2:0)+GL[k][1];
const treasuryOf=a=>S.treasury.find(t=>AMATCH(t.addr,a));
function vSettings(){const pds=S.requests.filter(r=>r.type==="settings"&&r.status==="In Review");
 return ph("Lending Settings","",`<button class="btn p" onclick="reqChange()">Request change</button>`)+
 pds.map(pd=>`<div class="banner info">Pending ${pd.id} · ${esc(pd.summary)} — only ${esc(pd.target)} is locked until it is resolved</div>`).join("")+`
 <div class="card"><div class="ch"><h2>Approved collateral</h2><button class="btn" onclick="addCollat()">+ Add collateral</button></div>${table(["Collateral","Issuer type","Max Borrow LTV","Alert 1 LTV","Alert 2 LTV","Markets","Status",""],S.collat.map(c=>{const ms=S.markets.filter(m=>m.col===c.a&&m.status==="Active");const rp=S.requests.find(r=>r.type==="collat_remove"&&r.payload.a===c.a&&r.status==="In Review");
  return `<tr><td class="b">${c.a}</td><td>${c.type}${c.issuer?" · "+c.issuer:""}</td><td>${c.max}%</td><td>${c.a1}%</td><td>${c.a2}%</td><td>${ms.length}${ms.length?" · lowest LLTV "+Math.min(...ms.map(m=>m.lltv))+"%":""}</td><td>${B(rp?"Removal pending":c.status,c.status==="Approved"&&!rp?"ok":"warn")}</td><td>${c.status==="Approved"&&!rp?`<button class="btn sm" onclick="rmCollat('${c.a}')">Remove</button>`:""}</td></tr>`}))}</div>
 <div class="card"><h2>Fees</h2>${table(["Fee","Rate","Charged on","Paid by"],[["Borrower Fee (arrangement)",glv("fee",S.globals.fee),"Borrow amount · deducted from proceeds at take","Borrower"],["Lender Fee",glv("lenderFee",S.globals.lenderFee)+(S.globals.lenderFee===0?" · not charged for now":""),"Fixed interest of the taken amount · at take","LP (LP Console offers) · Earn vaults excluded"]].map(r=>`<tr><td class="b">${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`))}
 <div class="muted">Borrower Fee is taken in the same take transaction by the Morpho bundle fee (MidnightBundlesV2) and sent to the fee recipient — example: 10,000 lent → borrower receives 9,950, DAP 50 at 0.50%. Lender Fee starts at 0% and is kept so it can be switched on later; Earn vaults are never charged.</div>
 <div class="kv"><div><span>Fee recipient</span><span class="mono">${esc(S.globals.feeTo)}</span></div><div><span>Wallet</span>${(treasuryOf(S.globals.feeTo)||{label:"—"}).label}</div></div></div>
 <div class="card"><h2>Minimums</h2><div class="kv"><div><span>Min Borrow Amount</span>${fmt(S.globals.minBorrow,0)} USDC</div><div><span>Min Lend Amount</span>${fmt(S.globals.minLend,0)} USDC</div></div></div>
 <div class="card p2"><div class="ch"><h2>Borrow limits${T2} <span class="badge bg-warn">Assumed adoption</span></h2><span class="s">Off-chain check by the Lending module before a new borrow · Professional Clients only</span></div>
 ${table(["Investor tier","Can borrow","Outstanding per investor (USD)"],[["Assessed Professional Client","Yes",S.limits.ap],["Deemed Professional Client","Yes",S.limits.dp],["Market Counterparty","Yes",S.limits.mc]].map(x=>`<tr><td>${x[0]}</td><td>${x[1]}</td><td>${fmt(x[2],0)}</td></tr>`))}
 <div class="kv"><div><span>Platform outstanding</span>${fmt(S.limits.pt,0)} USD · now ${fmt(platOut(),0)}</div><div><span>Platform daily new</span>${fmt(S.limits.pd,0)} USD</div><div><span>Applies to</span>New borrows only</div><div><span>Over limit</span>Rejected with reason code</div></div>
 <div class="muted">Values are examples. Whether to adopt limits and the tier values are team decisions.</div></div>
 <div class="card"><h2>Change history · ${S.setHist.length}</h2>${table(["Approved","Request","Item","Change","Requested by","Approved by","Applies from"],S.setHist.map(h=>`<tr><td>${h.at}</td><td class="mono">${h.id}</td><td class="b">${esc(h.item)}</td><td>${esc(h.chg)}</td><td>${h.by}</td><td>${h.ap}</td><td>${h.from}</td></tr>`),"No approved changes yet")}
 <div class="muted">Approved changes to collateral, LTV steps, fees, minimums and limits. Pending and rejected requests are in Approvals › Lending.</div></div></div>`}
```
