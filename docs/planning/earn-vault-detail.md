# Earn › Vault Detail — Overview · Depositors (기획서 발췌, 스펙 EARN-004)

- 원본: 「Earn · Borrow Admin To-Be」 UX-admin-earn-borrow-003 v4 (2026-12-09), 화면 EARN-02 Vault Detail — Depositors, 정책 §4.5 · 4.6
- 이 문서는 원본 기획서에서 이 스펙의 범위만 옮긴 것이다. 기획서 본문의 화면 설명, 시뮬레이터(프로토타입)의 1단계 화면, 프로토타입 코드를 함께 옮겼다.
- 공통 문서 `docs/planning/00-common.md`는 이 기획 문서의 일부다. 스펙을 쓰거나 검토할 때 반드시 함께 읽는다. 원칙, 역할, 메뉴, 화면 주소, 토글 규칙, 승인 요청 규칙, 예시 데이터 설명, 공통 계산, 1단계 범위 규칙이 거기에 있다.
- 범위: 기획서의 "1단계 — 우선 개발"만 다룬다. 2단계 요소는 만들지 않는다.

## 이번 범위

- 머리: Vault 이름, 상태 배지, Exposed 배지, ID · Curator · 주소 · Min deposit, 뒤로 가기
- Overview 탭: 요약 카드(TVL, Available liquidity, APY, Depositors, Vault gate), Allocation by market 표(집중 표시 포함)
- Depositors 탭: 요약 2칸, 필터 2개(Investor, Hold), 예치자 표(열 8개)
- [Edit]: Vault 변경 모달과 승인 요청(vault_change)
- [Export CSV]

이번 범위에서 빼는 것

- History 탭(2단계)
- 머리의 Exposed, New deposits 버튼 조작(EARN-002). 이 스펙은 버튼의 표시만 정한다
- Investor 상세 화면 이동

범위 목록은 요약이다. 세부는 아래 화면 설명, 1단계 화면, 프로토타입 코드를 따른다. 셋이 서로 다르면 기획서 본문(화면 설명)을 우선하고, 차이를 스펙의 미결 질문에 올린다.

## 선행 스펙

- FND-001 공통 틀 — 화면 틀 · 메뉴 · 역할 · 공통 부품
- EARN-001 Earn › Vault List

선행 스펙은 같은 시기에 따로 작성된다. 아직 구현되지 않았으므로, 이 스펙은 선행 스펙이 맡는 부분을 다시 정의하지 않고 "선행 스펙이 제공한다"고 적는다. 공통 문서가 정한 이름(화면 키, 데이터 필드, 요청 유형, 역할)을 그대로 쓴다.

## 화면 설명 (기획서 EARN-02)

기획서 본문을 그대로 옮겼다. 같은 화면 키를 여러 스펙이 나눠 맡는 경우 이 스펙의 범위에 해당하는 부분만 적용한다. 1단계 화면에 없는 요소는 2단계다.

### A. 헤더 · 조치 (§4.5 · §2.3)

- [Close to new deposits] / [Reopen]
  - 중단 = 사유 입력 후 즉시 · 재개 = 요청 → 승인
  - 인출은 막지 않는다
- [Exposed]
  - OFF = 고객 앱 목록에서 내림(즉시) · ON = 승인
  - 기존 예치 고객은 내 예치 화면에서 계속 조회 · 인출
- [Edit]
  - Display Name · Min Deposit 변경 요청 → 승인 · 새 Min Deposit은 신규 예치부터

### B. 탭

- Overview
  - 목록 항목 · 볼트 게이트 · 마켓별 배분 비중(cap · 만기 · 집중도) · 수익률 시계열
- History
  - 한 표 — 예치 · 인출 Tx · Curator 정책 · 수수료 변경 · 손실 반영 · Owner/Sentinel 온체인 이벤트 · Admin 조치

### C. Depositors 검색

- Investor · Hold만

### D. Depositors 표

- 행 클릭
  - Investor Detail로 이동

### 정책 · 확인 필요

- Owner · Sentinel 조치는 Admin 밖에서 실행 — Admin에서 기록 · 승인하지 않고 온체인 이벤트를 History 한 표에 남긴다(v3.1).
- 예치자 통지(Curator 정책 변경 · 손실 반영 등)는 공통 알림 모듈(Notifications 정책) 소관 — Earn 화면에 통지 상태 · 재발송 없음.

## 1단계 화면 (시뮬레이터를 1단계 범위로 놓고 읽은 내용)

시뮬레이터 초기 데이터로 그린 화면의 글자와 컨트롤이다. 값은 예시 데이터(`web/data/sample.js`)에서 나온다. 기준 시각은 2026-11-17 08:00 UTC다.

표기: `H1:` 제목, `BUTTON: [글자]` 버튼(뒤의 `.btn.p` 등은 프로토타입의 class, `(disabled)`는 비활성), `SELECT#id: *선택값 / 다른 값` 선택 상자, `INPUT` 입력 칸, `LABEL:` 입력 칸 이름, `TABLE … ENDTABLE` 표, `<card>` `<filters>` `<tabs>` `<mh>`(모달 머리) `<mf>`(모달 아래 버튼 줄)는 묶음의 시작이다. 표의 `[]` 칸은 토글 컨트롤이다.

#### 화면 EARN-02:Overview (위치: TO-BE · policy v0.1  Home / Earn / Vaults / VLT-001, 역할: ops)

```text
<ph>
BUTTON: [← Vaults] .back
H1: Hanwha Earn Vault Active Exposed
VLT-001 · Curator Steakhouse · 0x7a3f…6a90 · Min deposit 10,000 USDC
BUTTON: [Export CSV] .btn
BUTTON: [Edit] .btn
BUTTON: [Exposed OFF] .btn
BUTTON: [Close to new deposits] .btn
<tabs>
BUTTON: [Overview] .tab.on
BUTTON: [Depositors] .tab
<card>
TVL USDC 12.4M
Available liquidity USDC 2.30M · 18.5%
APY 4.35%
Depositors 142
Vault gate DAP Vault Gate 01
<card>
H2: Allocation by market
TABLE
| Market | Share | Supply cap |
|---|---|---|
| ACRED · 2026-12-09 | 52% Concentration | 2.40M cap |
| BUIDL · 2027-03-09 | 31% | 4.00M cap |
| ACRED · 2027-03-09 | 11% | 1.60M cap |
| Idle | 6% | — |
ENDTABLE
```

#### 화면 EARN-02 (위치: TO-BE · policy v0.1  Home / Earn / Vaults / VLT-001, 역할: ops)

```text
<ph>
BUTTON: [← Vaults] .back
H1: Hanwha Earn Vault Active Exposed
VLT-001 · Curator Steakhouse · 0x7a3f…6a90 · Min deposit 10,000 USDC
BUTTON: [Export CSV] .btn
BUTTON: [Edit] .btn
BUTTON: [Exposed OFF] .btn
BUTTON: [Close to new deposits] .btn
<tabs>
BUTTON: [Overview] .tab
BUTTON: [Depositors] .tab.on
Depositors
142
On hold
1
<card>
<filters>
<f>
LABEL: Investor ID / Name
INPUT type=text placeholder="Search investor" value=""
<f>
LABEL: Hold
SELECT#dh: *All / Hold only
<card>
H2: Depositors · 3
TABLE
| Investor | Hold | Shares | Principal | Current value | Accrued yield | Since | Last activity |
|---|---|---|---|---|---|---|---|
| INV-0176 · Investor A | — | 1,652.31 | 170,000.00 | 173,912.30 | +3,912.30 | 2026-07-02 | Deposit 50,000 · 10-30 |
| INV-0201 · Investor B | Hold | 512.10 | 50,000.00 | 51,410.20 | +1,410.20 | 2026-08-15 | Withdraw 20,000 · 11-12 |
| INV-0233 · Investor C | — | 98.44 | 10,000.00 | 10,036.10 | +36.10 | 2026-11-01 | Deposit 10,000 · 11-01 |
ENDTABLE
```

## 프로토타입 코드 (동작의 근거)

시뮬레이터의 해당 함수를 그대로 옮겼다. 화면의 조건, 계산, 검증, 문구의 근거로 쓴다. 구현 방식(전역 상태 `S`, `UI`, 문자열로 만든 `onclick`)은 따르지 않는다. 레포의 구조 규칙(CLAUDE.md)을 따른다.
`AC()`가 참일 때만 보이는 부분, class `p2`가 붙은 요소, `T2`("2단계") 표시가 붙은 요소는 2단계이므로 범위 밖이다. `UI.phase==="p1"` 분기는 1단계 동작이다. `TD`("결정 따라") 표시는 결정 대기 항목이므로 미결 질문에 올린다.
공통 함수(`mkt`, `col`, `ltv`, `gradeOf`, `dday`, `mStatus`, `newReq`, `reasonModal` 등)는 공통 문서에 있다.

```js
function vVault(){const v=S.vaults.find(x=>x.id===UI.route.id);let tab=UI.route.tab||"Overview";if(UI.phase==="p1"&&tab==="History")tab="Overview";const pd=pendingFor(v.id);
 const acts=`<button class="btn" onclick="toast('CSV exported')">Export CSV</button><button class="btn" ${pd?"disabled":""} onclick="editVault('${v.id}')">Edit</button><button class="btn" ${pd?"disabled":""} onclick="vToggle('${v.id}','vexp')">${v.exposed?"Exposed OFF":"Exposed ON"}</button><button class="btn" ${pd?"disabled":""} onclick="vToggle('${v.id}','vdep')">${v.newDep?"Close to new deposits":"Reopen new deposits"}</button>`;
 let body="";
 if(tab==="Overview")body=`<div class="card"><div class="kv"><div><span>TVL</span>USDC ${fmt(v.tvl,1)}M</div><div><span>Available liquidity</span>USDC ${fmt(v.avail)}M · ${v.tvl?fmt(v.avail/v.tvl*100,1):0}%</div><div><span>APY</span>${fmt(v.apy)}%</div><div><span>Depositors</span>${v.dapN}</div><div><span>Vault gate</span>${esc(gname(vVG(v)))}</div></div></div>
  <div class="card"><h2>Allocation by market</h2>${table(["Market","Share","Supply cap"],v.alloc.map(a=>`<tr><td>${a[0]}</td><td>${a[1]}%${a[1]>=50?" "+B("Concentration","warn"):""}</td><td>${a[2]}</td></tr>`))}</div>`;
 if(tab==="Depositors"){const ds=S.depositors[v.id]||[];const f=UI.f.d||(UI.f.d={q:"",hold:"All"});const list=ds.filter(d=>(!f.q||(d.inv+d.name).toLowerCase().includes(f.q.toLowerCase()))&&(f.hold==="All"||(f.hold==="Hold only")===d.hold));
  body=`<div class="stats"><div class="stat"><div class="l">Depositors</div><div class="v">${v.dapN}</div></div><div class="stat"><div class="l">On hold</div><div class="v">${ds.filter(d=>d.hold).length}</div></div></div>
  <div class="card"><div class="filters">${fld("Investor ID / Name",`<input value="${esc(f.q)}" placeholder="Search investor" oninput="UI.f.d.q=this.value;rerenderKeep(this)">`)}${fld("Hold",sel("dh",["All","Hold only"],f.hold,"UI.f.d.hold=this.value;render()"))}</div></div>
  <div class="card"><h2>Depositors · ${list.length}</h2>${table(["Investor","Hold","Shares","Principal","Current value","Accrued yield","Since","Last activity"],list.map(d=>`<tr><td class="b">${d.inv} · ${d.name}</td><td>${d.hold?B("Hold","bad"):"—"}</td><td>${d.shares}</td><td>${fmt(d.prin)}</td><td>${fmt(d.cur)}</td><td class="t-ok">+${fmt(d.cur-d.prin)}</td><td>${d.since}</td><td>${d.act}</td></tr>`))}</div>`}
 if(tab==="History"){const ev=(S.vaultEvents[v.id]||[]);
  body=`<div class="banner neu">One timeline: deposits · withdrawals, Curator policy and fee changes, losses applied, Owner / Sentinel on-chain events and Admin actions. Owner · Sentinel actions run outside the Admin and are not approved here.</div>
  <div class="card"><h2>History</h2>${table(["Time","Source","Event","Detail"],ev.map(e=>`<tr class="${e[1]==="Owner / Sentinel"?"hl-warn":""}"><td>${e[0]}</td><td>${e[1]}</td><td>${e[2]}</td><td>${esc(e[3])}</td></tr>`),"No events")}</div>`}
 return ph(v.name,`${v.id} · Curator ${v.curator} · <span class="mono">${v.addr}</span> · Min deposit ${fmt(v.min,0)} USDC`,acts,["Vaults","go('earn')"],[B(v.status,v.status==="Active"?"ok":"warn"),B(v.exposed?"Exposed":"Hidden",v.exposed?"ok":"neu")])+
  (pd?`<div class="banner warn">Pending ${pd.id} · ${esc(pd.summary)} — edits locked until it is resolved</div>`:"")+tabsH(["Overview","Depositors","History"],tab,"vTab",["History"])+body}
function vTab(t){UI.route.tab=t;render()}
function editVault(id){const v=S.vaults.find(x=>x.id===id);openM(()=>`<div class="mh"><h3>Edit vault</h3><button onclick="closeM()">✕</button></div><div class="filters" style="grid-template-columns:1fr 1fr">${fld("Display Name",`<input id="en" value="${esc(v.name)}">`,{req:1})}${fld("Min Deposit (USDC)",`<input id="em" type="number" value="${v.min}">`,{req:1,h:"New value applies to new deposits after approval"})}</div>
 <div class="mf"><button class="btn" onclick="closeM()">Cancel</button><button class="btn p" onclick="newReq('vault_change','${id}','${v.name} · name '+$('#en').value+' · min '+$('#em').value,{id:'${id}',name:$('#en').value,min:+$('#em').value});closeM()">Submit for approval</button></div>`)}
```
