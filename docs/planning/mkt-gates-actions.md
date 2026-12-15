# Markets › Gates 조작 — 동기화 재시도 · 청산자 추가 · 해제 (기획서 발췌, 스펙 MKT-005)

- 원본: 「Earn · Borrow Admin To-Be」 UX-admin-earn-borrow-003 v4 (2026-12-09), 화면 MKT-04 Gates, 정책 §6.7
- 이 문서는 원본 기획서에서 이 스펙의 범위만 옮긴 것이다. 기획서 본문의 화면 설명, 시뮬레이터(프로토타입)의 1단계 화면, 프로토타입 코드를 함께 옮겼다.
- 공통 문서 `docs/planning/00-common.md`는 이 기획 문서의 일부다. 스펙을 쓰거나 검토할 때 반드시 함께 읽는다. 원칙, 역할, 메뉴, 화면 주소, 토글 규칙, 승인 요청 규칙, 예시 데이터 설명, 공통 계산, 1단계 범위 규칙이 거기에 있다.
- 범위: 기획서의 "1단계 — 우선 개발"만 다룬다. 2단계 요소는 만들지 않는다.

## 이번 범위

- [Retry sync]: 실패 · 대기 중인 명단 변경을 다시 보내는 Tx 생성, 결과 표시, 감사 기록
- [+ Add liquidator] 모달: 기관 선택, KYB 상태, 주소 입력, 승인 요청(liq_add)
- 청산자 [Remove]: 마지막 한 명은 해제 불가, 승인 요청(liq_remove)

이번 범위에서 빼는 것

- 자동 확인 표(2단계)
- 게이트 해제(2단계)
- 명단 조회 화면(MKT-004)
- 승인 처리(APR-002)

범위 목록은 요약이다. 세부는 아래 화면 설명, 1단계 화면, 프로토타입 코드를 따른다. 셋이 서로 다르면 기획서 본문(화면 설명)을 우선하고, 차이를 스펙의 미결 질문에 올린다.

## 선행 스펙

- FND-001 공통 틀 — 화면 틀 · 메뉴 · 역할 · 공통 부품
- MKT-004 Markets › Gates 탭 — 게이트 목록 · 명단 조회
- APR-002 Approvals › Request — 검토 · 승인 · 반려

선행 스펙은 같은 시기에 따로 작성된다. 아직 구현되지 않았으므로, 이 스펙은 선행 스펙이 맡는 부분을 다시 정의하지 않고 "선행 스펙이 제공한다"고 적는다. 공통 문서가 정한 이름(화면 키, 데이터 필드, 요청 유형, 역할)을 그대로 쓴다.

## 화면 설명 (기획서 MKT-04)

기획서 본문을 그대로 옮겼다. 같은 화면 키를 여러 스펙이 나눠 맡는 경우 이 스펙의 범위에 해당하는 부분만 적용한다. 1단계 화면에 없는 요소는 2단계다.

### A. Gates 탭 (§6.7)

- 게이트 = 컨트랙트 주소 + 명단
  - DAP가 게이트 컨트랙트와 명단을 운영 · 마켓과 볼트에 적용하는 것은 STK
  - Enter · Liquidator = STK가 마켓 생성 시 고정
  - Vault = STK(Curator)가 Earn 볼트에 설정
  - 명단 변경은 그 게이트를 쓰는 모든 마켓 · 볼트에 적용
- [+ Register gate] · [Remove]
  - 등록(1단계) = 게이트 계약 주소 입력 → 체인 값 읽기 → 자동 확인 → 승인(Compliance Officer) — MKT-M2 · 처음 쓰는 게이트도 이 화면으로 등록
  - 해제(2단계) = 쓰는 마켓(Active · Pending · 열린 포지션) · 볼트가 없을 때만 · 요청 → 승인
  - 해제 뒤에는 명단을 갱신하지 않고, 그 게이트를 쓰는 마켓 · 볼트는 등록 불가
- 마켓별 게이트
  - 게이트는 STK가 마켓 생성 시 고정 — DAP가 마켓마다 고르지 않음
  - 마켓 등록 자동 검증이 그 마켓의 Enter · Liquidator 게이트가 등록 게이트인지 확인
  - 마켓 상세 Overview에 게이트 이름 · 주소 표시
- 볼트 게이트
  - DAP가 게이트 등록(MKT-M2) → 주소 · 인터페이스를 STK에 전달 → STK가 볼트에 설정(Admin 밖)
  - 볼트 등록 확인이 그 볼트의 게이트가 등록된 볼트 게이트인지 확인(EARN-M1)
  - 볼트 상세 Overview에 게이트 이름 표시

### B. Gates 목록

- Sync
  - 게이트마다 따로 — Synced · Pending · Out of sync
  - Out of sync는 Dashboard 처리 필요(게이트 수로 집계)
- Used by
  - Enter · Liquidator = 쓰는 마켓 수 · Vault = 쓰는 볼트 수

### C. Enter Gate 명단(게이트별)

- 기준 = 4항목(KYC · PC 분류 · POA · AML)
  - 게이트 행을 누르면 그 게이트의 명단 · 동기화 상태
  - 기준 = 4항목(KYC · PC 분류 · POA · AML) — 모든 Enter 게이트에 같은 규칙, 온체인 명단 · 동기화는 게이트마다 따로
  - 하나라도 만료 · 미완료 · 적중 또는 계정 해지 시 모든 Enter 게이트에서 해제
  - 빠진 차입자는 Take 불가 · 빠진 LP의 열린 오퍼 = Unfillable
  - [Retry sync] = 그 게이트만, 재시도 시점의 현재 상태로 다시 판정
  - 새 Enter 게이트 등록 시 대상 투자자 전원을 초기 적재(Initial load)

### D. Vault Gate 명단(게이트별)

- 기준 = 4항목(KYC · PC 분류 · POA · AML)
  - 볼트에 예치하고 지분을 보유할 수 있는 명단
  - 추가 = 4항목 완료 시 자동(Enter 게이트와 같은 기준) · 명단 · 동기화는 게이트마다 따로
  - 대상 = 볼트의 지분 수령 게이트 · 지분 전송 게이트
  - 새 Vault 게이트 등록 시 대상 투자자 전원을 초기 적재
  - 제외 기준은 결정 대기(아래)

### E. Liquidator Gate 명단(게이트별)

- [+ Add liquidator] · [Remove]
  - 게이트별로 추가 · 해제 — 같은 청산자를 여러 게이트에 넣으려면 게이트마다 요청
  - 요청 → 승인(Compliance Officer)
  - 입력: 대상 게이트 · KYB를 마친 기관 선택(KYB 상태 표시) · 청산자 주소 · 주소 지정 문서
  - 자동 확인: KYB 완료 · 그 게이트에 이미 없음 · 주소가 승인 담보 토큰을 받을 수 있는지(토큰 허용 목록)
  - 게이트마다 활성 청산자 최소 1명 유지

### 정책 · 확인 필요

- 2단계: 자동 확인은 2단계. 1단계는 체인 값 읽기 + 필수 입력만 받고, 승인자가 승인 확인 항목으로 같은 조건을 직접 확인한다.
- 마켓 게이트(Enter)는 대출 · 공급 증가만 제한 — 상환 · 담보 추가 · 회수는 막지 않음(AML 적중 동결은 예외).
- [결정 대기] 명단을 온체인에 반영하는 주체 · 서명 지갑(운영 지갑 vs 게이트 운영자).
- v3의 DAP backstop 청산 지갑 상시 1개 규칙 삭제.
- [결정 대기] Enter 게이트별로 다른 대상(예: 특정 투자자 등급 · LP 전용)이 필요한지 — 필요하면 등록 시 게이트별 명단 기준을 추가.
- [결정 대기] 볼트 게이트 제외 기준 — 지분 전송 게이트까지 같은 명단을 쓰면 명단에서 빠진 예치자는 인출도 막힐 수 있다. '인출은 막지 않는다' 원칙 · Hold 시 인출 범위(Compliance)와 함께 정한다.
- [확인 필요] 볼트 게이트 4종(지분 수령 · 지분 전송 · 자산 수령 · 자산 전송) 중 DAP 게이트를 쓸 범위와 인출 때 검사되는 게이트(Morpho · STK).
- [확인 필요] STK의 볼트 게이트 설정 타임락 기간 — 볼트 오픈 일정에 반영.
- [확인 필요] Earn 볼트 주소가 마켓 Enter Gate 명단에 있어야 하는지 — 볼트가 마켓에 대여하므로(Morpho · STK).

## 1단계 화면 (시뮬레이터를 1단계 범위로 놓고 읽은 내용)

시뮬레이터 초기 데이터로 그린 화면의 글자와 컨트롤이다. 값은 예시 데이터(`web/data/sample.js`)에서 나온다. 기준 시각은 2026-11-17 08:00 UTC다.

표기: `H1:` 제목, `BUTTON: [글자]` 버튼(뒤의 `.btn.p` 등은 프로토타입의 class, `(disabled)`는 비활성), `SELECT#id: *선택값 / 다른 값` 선택 상자, `INPUT` 입력 칸, `LABEL:` 입력 칸 이름, `TABLE … ENDTABLE` 표, `<card>` `<filters>` `<tabs>` `<mh>`(모달 머리) `<mf>`(모달 아래 버튼 줄)는 묶음의 시작이다. 표의 `[]` 칸은 토글 컨트롤이다.

#### 화면 MKT-04 (위치: TO-BE · policy v0.1  Home / Markets, 역할: ops)

```text
<ph>
H1: Markets
BUTTON: [+ Register market] .btn.p
<tabs>
BUTTON: [Markets] .tab
BUTTON: [Gates] .tab.on
<card>
H2: Gates · 3
BUTTON: [+ Register gate] .btn.p
TABLE
| Gate | Type | Contract | Members | Pending / Failed | Used by | Sync | Basis | Status |  |
|---|---|---|---|---|---|---|---|---|---|
| DAP Enter Gate 01 | Enter | 0xe61a…07c1 | 212 | 2 / 1 | 5 markets | Out of sync | Auto · KYC · PC classification · POA · AML | Registered |  |
| DAP Liquidator Gate 01 | Liquidator | 0x1d0c…a4e2 | 2 | 0 / 0 | 5 markets | Synced | Approval · KYB + address designation letter | Registered |  |
| DAP Vault Gate 01 | Vault | 0x5a7e…c310 | 184 | 0 / 0 | 2 vaults | Synced | Auto · KYC · PC classification · POA · AML | Registered |  |
ENDTABLE
Click a gate to see and manage its members — each gate has its own on-chain list. STK fixes a gate into each market when creating it, so DAP does not pick a gate per market; market registration checks that both gates of the market are registered here. A vault gate is set on the vault by STK (Curator): DAP hands over the contract address and interface, and vault registration checks that the vault's gate is registered here. A gate used by any active, pending or open-position market, or by a registered vault, cannot be removed.
<card>
H2: Members · DAP Enter Gate 01
BUTTON: [Retry sync] .btn.p
Auto-sync: an investor is added when the 4 KYC items are complete and removed when any one expires, fails or hits. The rule is the same for every Enter gate; each gate keeps its own on-chain list and sync status.
TABLE
| Investor | Wallet | Status | Reason | Requested | On-chain |
|---|---|---|---|---|---|
| INV-0201 · Investor B | 0x8972…1861 | Add failed | POA renewed · re-add | 11-16 21:04 | — |
| INV-0240 · Investor D | 0xa4a0…0946 | Removal pending | PC classification expired | 11-17 08:10 | — |
| INV-L002 · Institution B | 0x51c0…aa39 | Removal pending | LP flag removed | 11-17 08:11 | — |
| INV-0233 · Investor C | 0x1fe2…0b77 | Member | 4 items complete | 10-30 09:00 | 10-30 09:02 |
ENDTABLE
Showing recent changes and exceptions. 212 members in total.
```

## 프로토타입 코드 (동작의 근거)

시뮬레이터의 해당 함수를 그대로 옮겼다. 화면의 조건, 계산, 검증, 문구의 근거로 쓴다. 구현 방식(전역 상태 `S`, `UI`, 문자열로 만든 `onclick`)은 따르지 않는다. 레포의 구조 규칙(CLAUDE.md)을 따른다.
`AC()`가 참일 때만 보이는 부분, class `p2`가 붙은 요소, `T2`("2단계") 표시가 붙은 요소는 2단계이므로 범위 밖이다. `UI.phase==="p1"` 분기는 1단계 동작이다. `TD`("결정 따라") 표시는 결정 대기 항목이므로 미결 질문에 올린다.
공통 함수(`mkt`, `col`, `ltv`, `gradeOf`, `dday`, `mStatus`, `newReq`, `reasonModal` 등)는 공통 문서에 있다.

```js
function vGates(){const gs=S.gates.filter(g=>g.st==="Registered");const sel=S.gates.find(g=>g.id===UI.route.gate)||gs[0];
 const gp=g=>S.requests.find(r=>r.type==="gate_remove"&&r.payload.addr===g.addr&&r.status==="In Review");
 let h=`<div class="card"><div class="ch"><h2>Gates · ${gs.length}</h2><button class="btn p" onclick="registerGate()">+ Register gate</button></div>${table(["Gate","Type","Contract","Members","Pending / Failed","Used by","Sync","Basis","Status",""],S.gates.map(g=>{const use=gateUse(g),p=gp(g),out=gOut(g);
  const pf=autoGate(g)?gRows(g).filter(e=>/pending/i.test(e.st)).length+" / "+gRows(g).filter(e=>/failed/i.test(e.st)).length:S.requests.filter(r=>r.type.startsWith("liq_")&&r.status==="In Review"&&(r.payload.gate||"LG-01")===g.id).length+" / 0";
  return `<tr class="click ${out?"hl-warn":""}" style="${sel&&sel.id===g.id?"box-shadow:inset 3px 0 0 #2f6fd6;background:#f3f7ff":""}" onclick="UI.route.gate='${g.id}';render()"><td class="b">${esc(g.name)}</td><td>${g.kind}</td><td class="mono">${g.addr}</td><td>${gMembers(g)}</td><td>${pf}</td><td>${useLbl(g,use.length)}</td><td>${g.st!=="Registered"?"—":out?B("Out of sync","warn"):B("Synced","ok")}</td><td>${autoGate(g)?"Auto · KYC · PC classification · POA · AML":"Approval · KYB + address designation letter"}</td><td>${B(p?"Removal pending":g.st,g.st==="Registered"&&!p?"ok":p?"warn":"neu")}</td><td onclick="event.stopPropagation()">${g.st==="Registered"&&!p?`<button class="btn sm p2" ${use.length?`disabled title="Used by ${useLbl(g,use.length)}"`:""} onclick="rmGate('${g.addr}')">Remove${T2}</button>`:""}</td></tr>`}))}
 <div class="muted">Click a gate to see and manage its members — each gate has its own on-chain list. STK fixes a gate into each market when creating it, so DAP does not pick a gate per market; market registration checks that both gates of the market are registered here. A vault gate is set on the vault by STK (Curator): DAP hands over the contract address and interface, and vault registration checks that the vault's gate is registered here. A gate used by any active, pending or open-position market, or by a registered vault, cannot be removed.</div></div>`;
 if(!sel)return h;
 if(autoGate(sel)){const out=gOut(sel);const isV=sel.kind==="Vault";
  h+=`<div class="card"><div class="ch"><h2>Members · ${esc(sel.name)}</h2><button class="btn p" ${out?"":"disabled"} onclick="retrySync('${sel.id}')">Retry sync</button></div>
  <div class="muted">${isV?"Auto-sync: an investor is added when the 4 KYC items are complete — the same basis as the Enter gate. Vaults that use this gate check the list when shares are received (deposit) or sent. Each gate keeps its own on-chain list and sync status.":"Auto-sync: an investor is added when the 4 KYC items are complete and removed when any one expires, fails or hits. The rule is the same for every Enter gate; each gate keeps its own on-chain list and sync status."}</div>
  ${isV?`<div class="banner neu">Decision pending — when to remove a depositor. If this gate also guards sending shares, a removed depositor may be unable to withdraw.</div>`:""}
  ${sel.initial?`<div class="banner warn">Initial load — every eligible investor is being added to this new gate. Retry sync once to push the remaining adds.</div>`:""}
  ${table(["Investor","Wallet","Status","Reason","Requested","On-chain"],gRows(sel).map(e=>`<tr class="${/failed/i.test(e.st)?"hl-bad":/pending/i.test(e.st)?"hl-warn":""}"><td class="b">${e.inv}</td><td class="mono">${e.wallet}</td><td>${B(e.st,e.st==="Member"?"ok":e.st==="Removed"?"neu":/failed/i.test(e.st)?"bad":"warn")}</td><td>${e.reason}</td><td>${e.req}</td><td>${e.chain}</td></tr>`),"No changes")}
  <div class="muted">Showing recent changes and exceptions. ${gMembers(sel)} members in total.</div></div>`}
 else{const rows=S.liqs.filter(l=>lGate(l)===sel.id);
  h+=`<div class="card"><div class="ch"><h2>Members · ${esc(sel.name)}</h2><button class="btn" onclick="addLiq('${sel.id}')">+ Add liquidator</button></div>
  <div class="muted">Liquidators are added and removed per gate, so a liquidator can serve some gates and not others (for example, where an external issuer allows only named liquidators).</div>
  ${table(["Liquidator","Address","Status","Added","Liquidations (30d)","Last liquidation",""],rows.map(l=>{const pd=S.requests.find(r=>r.type==="liq_remove"&&r.payload.addr===l.addr&&(r.payload.gate||"LG-01")===sel.id&&r.status==="In Review");return `<tr><td class="b">${l.n}</td><td class="mono">${l.addr}</td><td>${B(pd?"Removal pending":l.st,l.st==="Member"&&!pd?"ok":pd?"warn":"neu")}</td><td>${l.added}</td><td>${l.n30}</td><td>${l.last}</td><td>${l.st==="Member"&&!pd?`<button class="btn sm" onclick="rmLiq('${l.addr}','${sel.id}')">Remove</button>`:""}</td></tr>`}),"No liquidators in this gate")}</div>`}
 return h}
function retrySync(gid){const g=S.gates.find(x=>x.id===(gid||"EG-01"));const id="TX-"+S.seq.tx++;S.txs.unshift({id,type:"Gate update",target:g.name,signer:"Ops wallet",at:now(),dwell:"0 min",st:"Submitted",stage:"",err:"—",parent:null});
 gRows(g).forEach(e=>{if(e.st==="Member"||e.st==="Removed")return;e.st=e.now==="ok"?"Add pending":"Removal pending";e.req=now()});audit("Retry sync (re-checked current status)",g.name);toast(id+" submitted — status re-checked for each investor");render();
 setTimeout(()=>{const t=S.txs.find(x=>x.id===id);t.st="Confirmed";t.hash="0x"+Math.random().toString(16).slice(2,6)+"…"+Math.random().toString(16).slice(2,6);gRows(g).forEach(e=>{if(e.st==="Add pending"){e.st="Member";e.chain=now()}if(e.st==="Removal pending"){e.st="Removed";e.chain=now()}});if(g.initial){g.base=211;g.initial=false}toast(id+" confirmed — "+g.name+" in sync");render()},2200)}
function addLiq(gid){UI.al={i:0,gate:gid||"LG-01"};openM(alBody)}
function alBody(){const it=LIQ_INST[UI.al.i];const kybOk=it.kyb.startsWith("Completed");const toks=S.collat.filter(c=>c.status==="Approved");const lgs=S.gates.filter(g=>g.kind==="Liquidator"&&g.st==="Registered");const g=lgs.find(x=>x.id===UI.al.gate)||lgs[0];
 return `<div class="mh"><h3>Add liquidator</h3><button onclick="closeM()">✕</button></div>
 <div class="filters" style="grid-template-columns:1fr 1fr"><div class="p2">${fld("Liquidator gate"+T2,`<select onchange="UI.al.gate=this.value;render()">${lgs.map(x=>`<option value="${x.id}" ${x.id===g.id?"selected":""}>${esc(x.name)}</option>`).join("")}</select>`,{req:1,h:"Added to this gate only — markets that use it"})}</div>${fld("Institution",`<select onchange="UI.al.i=+this.value;render()">${LIQ_INST.map((x,k)=>`<option value="${k}" ${k===UI.al.i?"selected":""}>${x.n}</option>`).join("")}</select>`,{req:1,h:"Institutions onboarded through KYB"})}${fld("KYB",`<input readonly value="${it.kyb}">`,{h:"From the institution's onboarding record"})}${fld("Liquidator address",`<input id="la" value="0x3b9e…77c2">`,{req:1})}${fld("Address designation letter",`<input id="ld" placeholder="Attach file name">`,{req:1,h:"Signed by the institution: this address is its liquidator wallet under the agreement with DAP"})}</div>
 ${acT([["KYB completed",kybOk],["Not already a member of this gate",!S.liqs.some(l=>l.addr===$('#la')?.value&&lGate(l)===g.id&&l.st==="Member")],...toks.map(c=>[`Address can receive ${c.a} (token allowlist)`,true])].map(c=>`<tr><td>${c[0]}</td><td>${c[1]?B("Pass","ok"):B("Fail","bad")}</td></tr>`))}
 <div class="mf"><button class="btn" onclick="closeM()">Cancel</button><button class="btn p" ${kybOk||!AC()?"":"disabled"} onclick="if(!$('#ld').value.trim()){toast('Attach the address designation letter');return}newReq('liq_add','${esc(g.name)}','Add '+LIQ_INST[UI.al.i].n+' · '+$('#la').value,{n:LIQ_INST[UI.al.i].n,addr:$('#la').value,gate:'${g.id}'});closeM()">Submit for approval</button></div>`}
function rmLiq(addr,gid){gid=gid||"LG-01";const g=S.gates.find(x=>x.id===gid);const l=S.liqs.find(x=>x.addr===addr&&lGate(x)===gid);if(S.liqs.filter(x=>lGate(x)===gid&&x.st==="Member").length<=1){toast("At least one active liquidator must remain in this gate");return}openM(()=>`<div class="mh"><h3>Remove liquidator · ${esc(g.name)}</h3><button onclick="closeM()">✕</button></div><div class="muted">Removed from this gate only. Other gates are not changed.</div>${fld("Reason",`<textarea id="lr"></textarea>`,{req:1})}<div class="mf"><button class="btn" onclick="closeM()">Cancel</button><button class="btn p" onclick="if(!$('#lr').value.trim()){toast('Enter a reason');return}newReq('liq_remove','${esc(g.name)}','Remove ${l.n} · '+$('#lr').value,{addr:'${addr}',gate:'${gid}'});closeM()">Submit for approval</button></div>`)}
```
