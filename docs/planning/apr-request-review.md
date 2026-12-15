# Approvals › Request — 검토 · 승인 · 반려 (기획서 발췌, 스펙 APR-002)

- 원본: 「Earn · Borrow Admin To-Be」 UX-admin-earn-borrow-003 v4 (2026-12-09), 화면 APR-L Approvals › Lending — 목록 · 검토, 정책 §10
- 이 문서는 원본 기획서에서 이 스펙의 범위만 옮긴 것이다. 기획서 본문의 화면 설명, 시뮬레이터(프로토타입)의 1단계 화면, 프로토타입 코드를 함께 옮겼다.
- 공통 문서 `docs/planning/00-common.md`는 이 기획 문서의 일부다. 스펙을 쓰거나 검토할 때 반드시 함께 읽는다. 원칙, 역할, 메뉴, 화면 주소, 토글 규칙, 승인 요청 규칙, 예시 데이터 설명, 공통 계산, 1단계 범위 규칙이 거기에 있다.
- 범위: 기획서의 "1단계 — 우선 개발"만 다룬다. 2단계 요소는 만들지 않는다.

## 이번 범위

- 요청 검토 화면: 머리(요청 ID, 대상, 요청자, 시각, 상태), Request 카드, Approval checks 카드
- 승인 가능 조건: 요청 유형별 승인 역할과 현재 역할 일치, 본인 요청 승인 불가, 승인 확인 항목 전부 체크
- [Approve]: 상태 Approved, 요청 유형별 반영(applyReq), 감사 기록
- [Reject]: 사유 입력 후 상태 Rejected, 감사 기록
- 요청 유형별 Request 카드 내용(reqDetail)과 승인 확인 항목(유형별 2~3개)
- 요청 생성 공통 함수(newReq): 요청 ID 채번, 상태 In Review, 요청자 기록
- 1단계의 확인 항목 문구: 자동 확인 대신 사람이 확인하는 문구로 바뀌는 유형(MANCK)
- Lending Settings 변경 요청의 저장 검사는 LST-001이 정의한 함수(settingsCheck)를 다시 실행한다

이번 범위에서 빼는 것

- 자동 확인 재실행 표("Auto checks re-run now", 2단계). 단 Lending Settings 변경 요청의 저장 검사는 1단계에도 보이는지 Q로 확인한다
- 요청을 만드는 각 화면의 입력과 검증(해당 스펙)
- 요청 목록(APR-001)

범위 목록은 요약이다. 세부는 아래 화면 설명, 1단계 화면, 프로토타입 코드를 따른다. 셋이 서로 다르면 기획서 본문(화면 설명)을 우선하고, 차이를 스펙의 미결 질문에 올린다.

## 선행 스펙

- FND-001 공통 틀 — 화면 틀 · 메뉴 · 역할 · 공통 부품
- APR-001 Approvals › Lending — 요청 목록
- LST-001 Lending Settings — 조회

선행 스펙은 같은 시기에 따로 작성된다. 아직 구현되지 않았으므로, 이 스펙은 선행 스펙이 맡는 부분을 다시 정의하지 않고 "선행 스펙이 제공한다"고 적는다. 공통 문서가 정한 이름(화면 키, 데이터 필드, 요청 유형, 역할)을 그대로 쓴다.

## 화면 설명 (기획서 APR-L)

기획서 본문을 그대로 옮겼다. 같은 화면 키를 여러 스펙이 나눠 맡는 경우 이 스펙의 범위에 해당하는 부분만 적용한다. 1단계 화면에 없는 요소는 2단계다.

### A. 요청 유형

- 승인 권한 계정
  - 마켓 등록 · 재노출 · 차단 해제 · 신규 예치 재개 · 볼트 등록 · 변경 · Lending Settings 변경(LTV 단계 · 전역 값 · 대출 한도)
- Compliance Officer
  - 승인 담보 추가 · 제외 · 청산자 추가 · 해제
  - 게이트 등록 · 해제
  - LP 등록 · 해제

### B. 검토 화면

- 승인 확인 항목 전부 체크 시 [Approve] 활성
  - 요청자는 자기 요청을 승인할 수 없다(§12.7)
  - 마켓 등록 · 설정 변경은 승인 시 자동 검증 재실행
  - 반려 사유 10자 이상

## 1단계 화면 (시뮬레이터를 1단계 범위로 놓고 읽은 내용)

시뮬레이터 초기 데이터로 그린 화면의 글자와 컨트롤이다. 값은 예시 데이터(`web/data/sample.js`)에서 나온다. 기준 시각은 2026-11-17 08:00 UTC다.

표기: `H1:` 제목, `BUTTON: [글자]` 버튼(뒤의 `.btn.p` 등은 프로토타입의 class, `(disabled)`는 비활성), `SELECT#id: *선택값 / 다른 값` 선택 상자, `INPUT` 입력 칸, `LABEL:` 입력 칸 이름, `TABLE … ENDTABLE` 표, `<card>` `<filters>` `<tabs>` `<mh>`(모달 머리) `<mf>`(모달 아래 버튼 줄)는 묶음의 시작이다. 표의 `[]` 칸은 토글 컨트롤이다.

#### 화면 APR-REVIEW (위치: TO-BE · policy v0.1  Home / Approvals / Request, 역할: ops)

```text
<ph>
BUTTON: [← Approvals] .back
H1: Review · Lending Settings change In Review
REQ-L-0012 · ACRED LTV steps · requested by Ops Lee · 11-17 09:20
BUTTON: [Reject] (disabled) .btn
BUTTON: [Approve] (disabled) .btn.p
You cannot approve your own request.
<card>
H2: Request
Type Lending Settings change
Target ACRED LTV steps
Change ACRED Alert 2 52% → 50%
TABLE
| Value | Current | Requested |
|---|---|---|
| Max Borrow LTV | 40% | 40% |
| Alert 1 LTV | 45% | 45% |
| Alert 2 LTV | 52% | 50% |
ENDTABLE
<card>
H2: Auto checks re-run now
TABLE
| Check | Result |
|---|---|
| Max Borrow 40% < Alert 1 45% < Alert 2 50% < lowest LLTV 55% | Pass |
ENDTABLE
<card>
H2: Approval checks all required
INPUT type=checkbox placeholder="" value="on" (disabled)
Save check passes
INPUT type=checkbox placeholder="" value="on" (disabled)
Impact preview reviewed
INPUT type=checkbox placeholder="" value="on" (disabled)
Customer notice schedule checked
```

## 프로토타입 코드 (동작의 근거)

시뮬레이터의 해당 함수를 그대로 옮겼다. 화면의 조건, 계산, 검증, 문구의 근거로 쓴다. 구현 방식(전역 상태 `S`, `UI`, 문자열로 만든 `onclick`)은 따르지 않는다. 레포의 구조 규칙(CLAUDE.md)을 따른다.
`AC()`가 참일 때만 보이는 부분, class `p2`가 붙은 요소, `T2`("2단계") 표시가 붙은 요소는 2단계이므로 범위 밖이다. `UI.phase==="p1"` 분기는 1단계 동작이다. `TD`("결정 따라") 표시는 결정 대기 항목이므로 미결 질문에 올린다.
공통 함수(`mkt`, `col`, `ltv`, `gradeOf`, `dday`, `mStatus`, `newReq`, `reasonModal` 등)는 공통 문서에 있다.

```js
const RT={
 mkt_register:{label:"Market registration",role:"appr",checks:["Auto checks pass (re-run on approval)","Maturity · at-maturity rule · LLTV match customer disclosure"]},
 toggle_on:{label:"Re-enable",role:"appr",checks:["Evidence that the block / pause reason is resolved","Customer notice need checked"]},
 vault_register:{label:"Vault registration",role:"appr",checks:["Auto checks pass","Curator and vault policy checked","Min Deposit checked"]},
 vault_change:{label:"Vault change",role:"appr",checks:["Auto checks pass","Curator and vault policy checked","Min Deposit checked"]},
 settings:{label:"Lending Settings change",role:"appr",checks:["Save check passes","Impact preview reviewed","Customer notice schedule checked"]},
 collat_add:{label:"Approved collateral add",role:"co",checks:["Issuer type and issuer checked","Oracle checked","(External) issuer terms and liquidator permission checked"]},
 collat_remove:{label:"Approved collateral remove",role:"co",checks:["Affected markets will be blocked for new borrows","Customer notice need checked"]},
 liq_add:{label:"Liquidator add",role:"co",checks:["Institution KYB completed","Designation letter names this exact address","Address can receive every approved collateral token"]},
 liq_remove:{label:"Liquidator remove",role:"co",checks:["At least one active liquidator remains","Reason checked"]},
 gate_register:{label:"Gate registration",role:"co",checks:["Gate type and list basis checked","DAP operations wallet is the gate admin"]},
 gate_remove:{label:"Gate removal",role:"co",checks:["No market depends on this gate","Reason checked"]},
 lp_register:{label:"LP registration",role:"co",checks:["LP agreement signed","KYB and the 4 KYC items complete","Display name checked"]},
 lp_revoke:{label:"LP revoke",role:"co",checks:["Open offers and lending impact checked","Reason checked"]}};
function newReq(type,target,summary,payload){const id="REQ-L-"+String(S.seq.req++).padStart(4,"0");S.requests.unshift({id,type,target,summary,payload,by:S.role,at:now(),status:"In Review"});audit("Request created · "+RT[type].label,target,summary);toast(id+" created — waiting in Approvals › Lending");return id}
const MANCK={mkt_register:"Checked by hand: loan token USDC · both gates registered · collateral approved · oracle live · LTV steps below LLTV",vault_register:"Checked by hand: deposit asset USDC · every allocated market registered · vault gate is a registered DAP gate",vault_change:"Checked by hand: deposit asset USDC · every allocated market registered · vault gate is a registered DAP gate"};
function ckLabel(r,c){return !AC()&&/^Auto checks pass/.test(c)?(MANCK[r.type]||c):c}
function autoChecks(r){ if(r.type==="mkt_register")return mktChecks(mkt(r.payload.id));
  if(r.type==="settings")return settingsCheck(r.payload);
  if(r.type==="vault_register"||r.type==="vault_change")return [["Deposit asset is USDC",true],["All allocated markets are DAP-registered",true],["Share gates (receive · send) are a registered DAP vault gate",true]];
  return []}
function applyReq(r){const p=r.payload;
 if(r.type==="mkt_register"){const m=mkt(p.id);m.status="Active";m.exposed=true;}
 if(r.type==="toggle_on"){ if(p.kind==="mexp")mkt(p.id).exposed=true; if(p.kind==="mblk")mkt(p.id).blocked=false; if(p.kind==="vexp")S.vaults.find(v=>v.id===p.id).exposed=true; if(p.kind==="vdep"){const v=S.vaults.find(v=>v.id===p.id);v.newDep=true;v.status="Active"} }
 if(r.type==="vault_register"){S.vaults.push({id:"VLT-00"+(S.vaults.length+1),name:p.name,curator:"Steakhouse",addr:p.addr,vg:p.vg,tvl:0,avail:0,apy:0,min:p.min,dapN:0,dapAmt:0,newDep:true,exposed:p.expose,status:"Active",alloc:[["ACRED · 2026-12-09",60,"2.40M cap"],["BUIDL · 2027-03-09",40,"4.00M cap"]],curatorChanged:false});S.depositors["VLT-00"+S.vaults.length]=[];S.vaultEvents["VLT-00"+S.vaults.length]=[]}
 if(r.type==="vault_change"){const v=S.vaults.find(v=>v.id===p.id);v.name=p.name;v.min=p.min}
 if(r.type==="gate_register"){const gid=({Enter:"EG-",Liquidator:"LG-",Vault:"VG-"})[p.kind]+String(S.gates.filter(g=>g.kind===p.kind).length+1).padStart(2,"0");S.gates.push({id:gid,kind:p.kind,name:p.name,addr:p.addr,st:"Registered",since:now(),initial:p.kind!=="Liquidator",base:0});
  if(p.kind!=="Liquidator")S.enter.filter(e=>eGate(e)===(p.kind==="Vault"?"VG-01":"EG-01")&&e.st==="Member").forEach(e=>S.enter.push({inv:e.inv,wallet:e.wallet,st:"Add pending",reason:"Initial load · 4 items complete",req:now(),chain:"—",now:"ok",gate:gid}))}
 if(r.type==="gate_remove")gateOf(p.addr).st="Removed";
 if(r.type==="lp_register"){S.lpList.push({inv:p.inv,name:p.name,show:p.show,kyb:p.kyb.replace("Completed · ",""),st:"Approved",wallet:p.wallet});S.gates.filter(g=>g.kind==="Enter"&&g.st==="Registered").forEach(g=>S.enter.unshift({inv:p.inv+" · "+p.name,wallet:p.wallet,st:"Add pending",reason:"LP registered · 4 items complete",req:now(),chain:"—",now:"ok",gate:g.id}))}
 if(r.type==="lp_revoke"){const x=S.lpList.find(z=>z.inv===p.inv);x.st="Revoked";S.gates.filter(g=>g.kind==="Enter"&&g.st==="Registered").forEach(g=>S.enter.unshift({inv:x.inv+" · "+x.name,wallet:x.wallet,st:"Removal pending",reason:"LP revoked",req:now(),chain:"—",now:"remove",gate:g.id}))}
 if(r.type==="settings"){ if(p.kind==="collat"){const c=col(p.a);Object.assign(c,{max:p.max,a1:p.a1,a2:p.a2})} else if(p.kind==="limits") Object.assign(S.limits,p.l); else Object.assign(S.globals,p.g); recalcGrades("settings") }
 if(r.type==="collat_add")S.collat.push({a:p.a,type:p.type,issuer:p.issuer,oracle:p.oracle,max:p.max,a1:p.a1,a2:p.a2,status:"Approved"});
 if(r.type==="collat_remove"){col(p.a).status="Removed";S.markets.filter(m=>m.col===p.a&&m.status==="Active").forEach(m=>m.blocked=true)}
 if(r.type==="liq_add")S.liqs.push({n:p.n,addr:p.addr,st:"Member",added:"2026-11-17",n30:0,last:"—",gate:p.gate||"LG-01"});
 if(r.type==="liq_remove")S.liqs.find(l=>l.addr===p.addr&&lGate(l)===(p.gate||"LG-01")).st="Removed";
}
function vReview(){const r=S.requests.find(x=>x.id===UI.route.id);const t=RT[r.type];const own=r.by===S.role;const roleOk=S.role===t.role;
 const acAlways=r.type==="settings";const ac=autoChecks(r);const acOk=(!acAlways&&!AC())||ac.every(c=>c[1]);UI.ck=UI.ck||{};const ck=UI.ck[r.id]=UI.ck[r.id]||t.checks.map(()=>false);
 const can=r.status==="In Review"&&!own&&roleOk&&acOk&&ck.every(Boolean);
 let why=r.status!=="In Review"?"":own?"You cannot approve your own request.":!roleOk?`Needs ${t.role==="co"?"Compliance Officer":"Approver"} — switch the account at the top.`:!acOk?"Auto checks failing.":!ck.every(Boolean)?"Check every item to approve.":"";
 return ph(`Review · ${t.label}`,`${r.id} · ${esc(r.target)} · requested by ${ROLES[r.by].name} · ${r.at}`,
  r.status==="In Review"?`<button class="btn" ${own||!roleOk?"disabled":""} onclick="rejectReq('${r.id}')">Reject</button><button class="btn p" ${can?"":"disabled"} onclick="approveReq('${r.id}')">Approve</button>`:"",["Approvals","go('approvals')"],[B(r.status,r.status==="Approved"?"ok":r.status==="Rejected"?"bad":"warn")])+`
 ${why?`<div class="banner ${own||!roleOk?"info":"neu"}">${why}</div>`:""}
 <div class="card"><h2>Request</h2><div class="kv"><div><span>Type</span>${t.label}</div><div><span>Target</span>${esc(r.target)}</div><div style="grid-column:span 2"><span>Change</span>${esc(r.summary)}</div></div>${reqDetail(r)}</div>
 ${ac.length?`<div class="card ${acAlways?"":"p2"}"><h2>Auto checks${acAlways?"":T2} <span class="s muted">re-run now</span></h2>${table(["Check","Result"],ac.map(c=>`<tr><td>${c[0]}</td><td>${c[1]?B("Pass","ok"):B("Fail","bad")}</td></tr>`))}</div>`:""}
 <div class="card"><h2>Approval checks <span class="s muted">all required</span></h2><div class="checks">${t.checks.map((c,i)=>`<label class="chk"><input type="checkbox" ${ck[i]?"checked":""} ${r.status!=="In Review"||own||!roleOk?"disabled":""} onchange="UI.ck['${r.id}'][${i}]=this.checked;render()"><span>${ckLabel(r,c)}</span></label>`).join("")}</div></div>
 ${r.reason?`<div class="banner bad">Rejected · ${esc(r.reason)}</div>`:""}`}
function reqDetail(r){const p=r.payload||{};
 if(r.type==="settings"&&p.kind==="collat"){const c=col(p.a);const imp=impact(p);return table(["Value","Current","Requested"],[["Max Borrow LTV",c.max,p.max],["Alert 1 LTV",c.a1,p.a1],["Alert 2 LTV",c.a2,p.a2]].map(x=>`<tr class="${x[1]!==x[2]?"hl-warn":""}"><td>${x[0]}</td><td>${x[1]}%</td><td class="b">${x[2]}%</td></tr>`))+`<div class="banner neu p2">2단계 · Impact preview · ${imp} active position(s) change Grade on approval</div>`}
 if(r.type==="settings"&&p.kind==="limits")return table(["Value","Current","Requested"],Object.keys(p.l).map(k=>`<tr class="hl-warn"><td>${LIM[k]}</td><td>${fmt(S.limits[k],0)}</td><td class="b">${fmt(p.l[k],0)}</td></tr>`))+settingsImpact(p).map(x=>`<div class="banner neu p2">2단계 · Impact preview · ${x}</div>`).join("");
 if(r.type==="settings"&&(p.kind==="mins"||p.kind==="fees"))return table(["Value","Current","Requested"],Object.keys(p.g).map(k=>`<tr class="hl-warn"><td>${GL[k][0]}</td><td>${glv(k,S.globals[k])}</td><td class="b">${glv(k,p.g[k])}</td></tr>`))+settingsImpact(p).map(x=>`<div class="banner neu p2">2단계 · Impact preview · ${x}</div>`).join("");
 if(r.type==="lp_register")return table(["Field","Value"],[["Institution",p.inv+" · "+p.name],["KYB",p.kyb],["Lending wallet",p.wallet],["Shown to borrowers as",esc(p.show)]].map(x=>`<tr><td>${x[0]}</td><td>${x[1]}</td></tr>`));
 if(r.type==="gate_register")return table(["Field","Value"],[["Type",p.kind],["Name",esc(p.name)],["Contract",p.addr]].map(x=>`<tr><td>${x[0]}</td><td>${x[1]}</td></tr>`));
 if(r.type==="mkt_register"){const m=mkt(p.id);return table(["Term","Value"],[["Loan token · Collateral","USDC · "+m.col],["LLTV · Liquidation incentive",m.lltv+"% · "+m.inc+"%"],["Maturity",m.mat+" 00:00 UTC · unpaid debt can be liquidated in full"]].map(x=>`<tr><td>${x[0]}</td><td>${x[1]}</td></tr>`))}
 return ""}
function approveReq(id){const r=S.requests.find(x=>x.id===id);if((r.type==="mkt_register"&&AC())||r.type==="settings"){if(!autoChecks(r).every(c=>c[1])){toast("Auto checks failed on re-run");return}}
 applyReq(r);r.status="Approved";if(r.type==="settings"||r.type==="collat_add"||r.type==="collat_remove"){const k=r.type!=="settings"?"collat":r.payload.kind;S.setHist.unshift({at:now(),id:r.id,item:r.type==="settings"?r.target:"Approved collateral",chg:r.summary,by:ROLES[r.by].name,ap:ROLES[S.role].name,from:{collat:"Max Borrow: takes after approval · Grade and alerts: after customer notice",fees:"Borrower fee: takes · Lender fee: offers posted after approval · recipient: fills after approval",mins:"Min Borrow: takes · Min Lend: offers posted after approval",limits:"Takes after approval"}[k]||"On approval"})}audit("Approved · "+RT[r.type].label,r.target,r.summary);toast(id+" approved — applied");render()}
function rejectReq(id){openM(()=>`<div class="mh"><h3>Reject ${id}</h3><button onclick="closeM()">✕</button></div>${fld("Reason",`<textarea id="rj" placeholder="At least 10 characters"></textarea>`,{req:1})}
 <div class="mf"><button class="btn" onclick="closeM()">Cancel</button><button class="btn d" onclick="const v=$('#rj').value.trim();if(v.length<10){toast('Reason must be at least 10 characters');return}const r=S.requests.find(x=>x.id==='${id}');r.status='Rejected';r.reason=v;audit('Rejected · '+RT[r.type].label,r.target,v);closeM();toast('${id} rejected')">Reject</button></div>`)}
```
