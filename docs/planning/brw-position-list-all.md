# Borrow › Position List — All 뷰 (기획서 발췌, 스펙 BRW-001)

- 원본: 「Earn · Borrow Admin To-Be」 UX-admin-earn-borrow-003 v4 (2026-12-09), 화면 BRW-01 Position List, 정책 §5.1 – 5.4
- 이 문서는 원본 기획서에서 이 스펙의 범위만 옮긴 것이다. 기획서 본문의 화면 설명, 시뮬레이터(프로토타입)의 1단계 화면, 프로토타입 코드를 함께 옮겼다.
- 공통 문서 `docs/planning/00-common.md`는 이 기획 문서의 일부다. 스펙을 쓰거나 검토할 때 반드시 함께 읽는다. 원칙, 역할, 메뉴, 화면 주소, 토글 규칙, 승인 요청 규칙, 예시 데이터 설명, 공통 계산, 1단계 범위 규칙이 거기에 있다.
- 범위: 기획서의 "1단계 — 우선 개발"만 다룬다. 2단계 요소는 만들지 않는다.

## 이번 범위

- 탭 3개(All, Maturity, Liquidation) 중 All 뷰
- Grade 요약 카드(Safe, Normal, Caution, Liquidatable)와 카드로 필터 걸기
- 검색 필터(Position ID, Investor, Market, Grade, Status)
- 포지션 목록 표와 표시 규칙(LTV, Grade, 청산가, Hold, 오라클 상태)
- 행을 누르면 Position Detail(BRW-004)로 이동
- [Export CSV]

이번 범위에서 빼는 것

- Maturity 뷰(BRW-002)
- Liquidation 뷰(BRW-003)
- Position Detail(BRW-004)

범위 목록은 요약이다. 세부는 아래 화면 설명, 1단계 화면, 프로토타입 코드를 따른다. 셋이 서로 다르면 기획서 본문(화면 설명)을 우선하고, 차이를 스펙의 미결 질문에 올린다.

## 선행 스펙

- FND-001 공통 틀 — 화면 틀 · 메뉴 · 역할 · 공통 부품

선행 스펙은 같은 시기에 따로 작성된다. 아직 구현되지 않았으므로, 이 스펙은 선행 스펙이 맡는 부분을 다시 정의하지 않고 "선행 스펙이 제공한다"고 적는다. 공통 문서가 정한 이름(화면 키, 데이터 필드, 요청 유형, 역할)을 그대로 쓴다.

## 화면 설명 (기획서 BRW-01)

기획서 본문을 그대로 옮겼다. 같은 화면 키를 여러 스펙이 나눠 맡는 경우 이 스펙의 범위에 해당하는 부분만 적용한다. 1단계 화면에 없는 요소는 2단계다.

### A. 상단 (§5.1)

- Admin 액션 = 알림 재발송뿐
  - 상환 · 담보 추가 · 추가 차입은 고객 지시 — 버튼 없음
  - LP 공급은 Liquidity Providers › LP 상세(LPS-02, 2단계)에서 조회 · LP 활동은 LP Console(LP-01 ~ LP-04)

### B. 뷰 탭 (§5.2)

- All
  - 청산가까지 거리 오름차순 · 상단 Grade별 건수 · 금액
- Maturity
  - Active 중 만기 D-7 이내 · 만기 경과 — D-day · Repayment Due · Last Notice
- Liquidation
  - 청산 대기(Liquidatable) · 청산 이벤트 두 표 — 유형 · 전후 LTV · 처분 담보 · 갚아진 부채 · Shortfall
  - 청산 이벤트 기간 = 최근 30일(기본) · 90일 · 전체 — 전체 히스토리 조회 · CSV 내보내기

### C. 검색 필터 (§5.3)

- Position ID · Investor · Market · Grade · Status · Maturity Date

### D. Position 목록 (§5.4)

- Grade
  - Safe ≤ Max Borrow · Normal < Alert 1 · Caution < LLTV · Liquidatable ≥ LLTV 또는 만기 경과
- Status
  - Active · Repaid · Liquidated — 부분 청산 이력은 'liquidated ×N' 회색
- Debt
  - 만기 상환액
- Hold
  - Compliance Hold 표시만(차단은 Investors)

### 정책 · 확인 필요

- MVP는 단방향 — 차입자는 Taker(승인 LP · Earn 볼트가 올린 오퍼를 받기만), 대여자는 Maker(12-03 결정). 차입 주문 게시 · 대기 주문 없음. 포지션은 항상 담보 예치 + Take로 열린다. 양방향은 2차 범위.
- LTV = 만기 상환액 ÷ 담보 평가액(오라클 가격, Haircut 없음).
- 오라클 지연 시 마지막 Grade 유지 + '가격 지연' 표시.
- 포지션 = 투자자 · 마켓 단위 1개. 종결 뒤 다시 담보를 넣으면 새 ID(§3.1).
- 오라클 지연은 주식 피드(24/5)면 장중에만 판정 — 장외에는 마지막 가격과 'Market closed' 표시, 지연으로 세지 않는다.

## 1단계 화면 (시뮬레이터를 1단계 범위로 놓고 읽은 내용)

시뮬레이터 초기 데이터로 그린 화면의 글자와 컨트롤이다. 값은 예시 데이터(`web/data/sample.js`)에서 나온다. 기준 시각은 2026-11-17 08:00 UTC다.

표기: `H1:` 제목, `BUTTON: [글자]` 버튼(뒤의 `.btn.p` 등은 프로토타입의 class, `(disabled)`는 비활성), `SELECT#id: *선택값 / 다른 값` 선택 상자, `INPUT` 입력 칸, `LABEL:` 입력 칸 이름, `TABLE … ENDTABLE` 표, `<card>` `<filters>` `<tabs>` `<mh>`(모달 머리) `<mf>`(모달 아래 버튼 줄)는 묶음의 시작이다. 표의 `[]` 칸은 토글 컨트롤이다.

#### 화면 BRW-01 (위치: TO-BE · policy v0.1  Home / Borrow / Positions, 역할: ops)

```text
<ph>
H1: Borrow — Positions
BUTTON: [Export CSV] .btn
<tabs>
BUTTON: [All] .tab.on
BUTTON: [Maturity] .tab
BUTTON: [Liquidation] .tab
Safe
3
USDC 20,300
Normal
0
USDC 0
Caution
3
USDC 19,955
Liquidatable
1
USDC 2,700
<card>
<filters>
<f>
LABEL: Position ID
INPUT type=text placeholder="POS-" value=""
<f>
LABEL: Investor ID / Name
INPUT type=text placeholder="Search investor" value=""
<f>
LABEL: Market
SELECT#bm: *All / ACRED · 2026-10-31 / tAAPL · 2026-12-31 / ACRED · 2026-11-20 / ACRED · 2026-12-09 / ACRED · 2027-03-09 / BUIDL · 2027-03-09
<f>
LABEL: Grade
SELECT#bg: *All / Safe / Normal / Caution / Liquidatable
<f>
LABEL: Status
SELECT#bs: *All / Active / Repaid / Liquidated
<card>
H2: Positions · 8
TABLE
| Position | Investor | Hold | Market | Collateral | Debt | LTV | Liq. price | Grade | Status | Rate |
|---|---|---|---|---|---|---|---|---|---|---|
| POS-0091 | INV-0201 · Investor B | Hold | ACRED · 12-09 · D-22 | 520 · 4,742 USD | 2,700.00 | 56.9% | 9.441 · 3.5% | Liquidatable | Active | 9.2% |
| POS-0066 | INV-0201 · Investor B | Hold | ACRED · 11-20 · D-3 | 700 · 6,384 USD | 3,310.50 | 51.9% | 8.599 · -5.7% | Caution | Active | 9% |
| POS-0061 | INV-0150 · Investor E | — | ACRED · 11-20 · D-3 | 2,600 · 23,712 USD | 12,040.00 | 50.8% | 8.420 · -7.7% | Caution | Active | 8.9% |
| POS-0084 | INV-0176 · Investor A | — | ACRED · 12-09 · D-22 | 1,000 · 9,120 USD | 4,604.30 | 50.5% | 8.371 · -8.2% | Caution | Active liquidated ×1 | 9.4% |
| POS-0110 | INV-0251 · Investor F | — | tAAPL · 12-31 · D-44 | 20 · 4,600 USD | 1,800.00 | 39.1% | 163.636 · -28.9% | Safe Price paused | Active | 8.6% |
| POS-0077 | INV-0233 · Investor C | — | BUIDL · 03-09 · D-112 | 50,000 · 50,000 USD | 17,500.00 | 35.0% | 0.700 · -30.0% | Safe Price delayed | Active | 9.8% |
| POS-0102 | INV-0240 · Investor D | — | ACRED · 03-09 · D-112 | 300 · 2,736 USD | 1,000.00 | 36.5% | 6.061 · -33.5% | Safe | Active | 9% |
| POS-0070 | INV-0233 · Investor C | — | ACRED · 11-20 · D-3 | 0 · 0 USD | 0.00 | — | — | — | Repaid | 9.1% |
ENDTABLE
```

## 프로토타입 코드 (동작의 근거)

시뮬레이터의 해당 함수를 그대로 옮겼다. 화면의 조건, 계산, 검증, 문구의 근거로 쓴다. 구현 방식(전역 상태 `S`, `UI`, 문자열로 만든 `onclick`)은 따르지 않는다. 레포의 구조 규칙(CLAUDE.md)을 따른다.
`AC()`가 참일 때만 보이는 부분, class `p2`가 붙은 요소, `T2`("2단계") 표시가 붙은 요소는 2단계이므로 범위 밖이다. `UI.phase==="p1"` 분기는 1단계 동작이다. `TD`("결정 따라") 표시는 결정 대기 항목이므로 미결 질문에 올린다.
공통 함수(`mkt`, `col`, `ltv`, `gradeOf`, `dday`, `mStatus`, `newReq`, `reasonModal` 등)는 공통 문서에 있다.

```js
function ltv(p){const m=mkt(p.mkt);const v=p.qty*S.price[m.col];return p.debt>0&&v>0?p.debt/v*100:null}
function gradeOf(p,c){c=c||col(mkt(p.mkt).col);const m=mkt(p.mkt);if(p.status!=="Active"||p.debt<=0)return null;const l=ltv(p);
  if(l>=m.lltv||dday(m.mat)<0)return"Liquidatable";if(l>=c.a1)return"Caution";if(l>c.max)return"Normal";return"Safe"}
const liqPrice=p=>{const m=mkt(p.mkt);return p.debt>0?p.debt/(p.qty*m.lltv/100):null};
function vBorrow(){const tab=UI.route.tab||"All";const f=UI.f.b||(UI.f.b={q:"",inv:"",mk:"All",gr:"All",st:"All"});
 let list=S.positions.filter(p=>(!f.q||p.id.toLowerCase().includes(f.q.toLowerCase()))&&(!f.inv||(p.inv+p.name).toLowerCase().includes(f.inv.toLowerCase()))&&(f.mk==="All"||mname(mkt(p.mkt))===f.mk)&&(f.gr==="All"||gradeOf(p)===f.gr)&&(f.st==="All"||p.status===f.st));
 const act=S.positions.filter(p=>p.status==="Active"&&p.debt>0);const g=x=>act.filter(p=>gradeOf(p)===x);
 const stat=(x,t)=>`<div class="stat link" onclick="UI.f.b.gr='${x}';render()"><div class="l">${x}</div><div class="v">${g(x).length}</div><div class="x ${t||""}">USDC ${fmt(g(x).reduce((a,p)=>a+p.debt,0),0)}</div></div>`;
 const head=ph("Borrow — Positions","",`<button class="btn" onclick="toast('CSV exported')">Export CSV</button>`)+tabsH(["All","Maturity","Liquidation"],tab,"bTab");
 if(tab==="Maturity"){list=S.positions.filter(p=>p.status==="Active"&&p.debt>0&&dday(mkt(p.mkt).mat)<=7).sort((a,b)=>mkt(a.mkt).mat.localeCompare(mkt(b.mkt).mat));
  return head+`<div class="card"><h2>Due within 7 days or past due · ${list.length}</h2>${table(["Position","Investor","Market","D-day","Repayment due","Last notice","Grade",""],list.map(p=>`<tr class="click ${p.notice&&!p.notice.ok?"hl-bad":""}" onclick="go('position',{id:'${p.id}'})"><td class="b">${p.id}</td><td>${p.inv} · ${p.name}</td><td>${mname(mkt(p.mkt))}</td><td class="${dday(mkt(p.mkt).mat)<0?"t-bad b":""}">${ddl(mkt(p.mkt).mat)}</td><td>${fmt(p.debt)}</td><td>${p.notice?B(p.notice.t+" · "+(p.notice.ok?"Sent":"Failed"),p.notice.ok?"ok":"bad"):"—"}</td><td>${gB(p)}</td><td onclick="event.stopPropagation()">${canResend(p)?`<button class="btn sm" onclick="resendPos('${p.id}')">Resend notice</button>`:""}</td></tr>`))}</div>`}
 if(tab==="Liquidation"){const w=S.positions.filter(p=>gradeOf(p)==="Liquidatable");
  return head+`<div class="card"><h2>Waiting for liquidation · ${w.length}</h2>${table(["Position","Investor","LTV","LLTV","Past maturity","Last notice"],w.map(p=>`<tr class="click hl-bad" onclick="go('position',{id:'${p.id}'})"><td class="b">${p.id}</td><td>${p.inv} · ${p.name}</td><td class="t-bad b">${fmt(ltv(p),1)}%</td><td>${mkt(p.mkt).lltv}%</td><td>${dday(mkt(p.mkt).mat)<0?"Yes":"No"}</td><td>${p.notice?p.notice.t+" · "+p.notice.at:"—"}</td></tr>`))}</div>
  <div class="card"><div class="ch"><h2>Liquidation events · ${UI.f.lq||"Last 30 days"} · ${lqList().length}</h2><div class="acts"><span class="p2" style="display:inline-flex;gap:6px;align-items:center">${["Last 30 days","Last 90 days","All"].map(x=>`<button class="chip ${(UI.f.lq||"Last 30 days")===x?"on":""}" onclick="UI.f.lq='${x}';render()">${x}</button>`).join("")}<button class="btn sm" onclick="toast('CSV exported — current period')">Export CSV</button>${T2}</span></div></div>${table(["Time","Position","Type","LTV before → after","Collateral seized","Debt repaid","Shortfall","After"],lqList().map(e=>`<tr><td>${e[0]}</td><td class="b">${e[1]}</td><td>${e[2]}</td><td>${e[3]}</td><td>${e[4]}</td><td>${e[5]}</td><td>${e[6]}</td><td>${e[7]}</td></tr>`))}</div>`}
 list.sort((a,b)=>{const la=liqPrice(a),lb=liqPrice(b);if(la==null)return 1;if(lb==null)return -1;const da=(S.price[mkt(a.mkt).col]-la)/S.price[mkt(a.mkt).col],db=(S.price[mkt(b.mkt).col]-lb)/S.price[mkt(b.mkt).col];return da-db});
 return head+`<div class="stats">${stat("Safe")}${stat("Normal")}${stat("Caution","warn")}${stat("Liquidatable","bad")}</div>
 <div class="card"><div class="filters">${fld("Position ID",`<input value="${esc(f.q)}" placeholder="POS-" oninput="UI.f.b.q=this.value;rerenderKeep(this)">`)}${fld("Investor ID / Name",`<input value="${esc(f.inv)}" placeholder="Search investor" oninput="UI.f.b.inv=this.value;rerenderKeep(this)">`)}${fld("Market",sel("bm",["All",...S.markets.filter(m=>m.status!=="Unregistered").map(mname)],f.mk,"UI.f.b.mk=this.value;render()"))}${fld("Grade",sel("bg",["All","Safe","Normal","Caution","Liquidatable"],f.gr,"UI.f.b.gr=this.value;render()"))}${fld("Status",sel("bs",["All","Active","Repaid","Liquidated"],f.st,"UI.f.b.st=this.value;render()"))}</div></div>
 <div class="card"><h2>Positions · ${list.length}</h2>${table(["Position","Investor","Hold","Market","Collateral","Debt","LTV","Liq. price","Grade","Status","Rate"],list.map(p=>{const m=mkt(p.mkt),gr=gradeOf(p),l=ltv(p),lp=liqPrice(p),pr=S.price[m.col];
  return `<tr class="click ${gr==="Liquidatable"?"hl-bad":gr==="Caution"?"hl-warn":""}" onclick="go('position',{id:'${p.id}'})"><td class="b">${p.id}</td><td>${p.inv} · ${p.name}</td><td>${p.hold?B("Hold","bad"):"—"}</td><td>${m.col} · ${m.mat.slice(5)} · ${ddl(m.mat)}</td><td>${fmt(p.qty,0)} · ${fmt(p.qty*pr,0)} USD</td><td>${fmt(p.debt)}</td><td class="${gr==="Liquidatable"?"t-bad b":gr==="Caution"?"t-warn b":""}">${l?fmt(l,1)+"%":"—"}</td><td>${lp?fmt(lp,3)+" · "+fmt((lp-pr)/pr*100,1)+"%":"—"}</td><td>${gB(p)}${pausedNow(m.col)&&gr?" "+B("Price paused","bad"):delayCounted(m.col)&&gr?" "+B("Price delayed","warn"):closedNow(m.col)&&gr?" "+B("Market closed"):""}</td><td>${p.status}${p.liqN?`<br><span class="muted">liquidated ×${p.liqN}</span>`:""}</td><td>${p.rate?p.rate+"%":"—"}</td></tr>`}))}</div>`}
function gB(p){const g=gradeOf(p);return g?B(g,GT[g]):"—"}
function bTab(t){UI.route.tab=t;render()}
```
