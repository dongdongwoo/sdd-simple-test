# 공통 틀 — 화면 틀 · 메뉴 · 역할 · 공통 부품 (기획서 발췌, 스펙 FND-001)

- 원본: 「Earn · Borrow Admin To-Be」 UX-admin-earn-borrow-003 v4 (2026-12-09)
- 이 문서는 원본 기획서에서 이 스펙의 범위만 옮긴 것이다. 기획서 본문의 화면 설명, 시뮬레이터(프로토타입)의 1단계 화면, 프로토타입 코드를 함께 옮겼다.
- 공통 문서 `docs/planning/00-common.md`는 이 기획 문서의 일부다. 스펙을 쓰거나 검토할 때 반드시 함께 읽는다. 원칙, 역할, 메뉴, 화면 주소, 토글 규칙, 승인 요청 규칙, 예시 데이터 설명, 공통 계산, 1단계 범위 규칙이 거기에 있다.
- 범위: 기획서의 "1단계 — 우선 개발"만 다룬다. 2단계 요소는 만들지 않는다.

## 이번 범위

- Admin Portal 화면 틀: 왼쪽 메뉴(OVERVIEW: Dashboard, Approvals / LENDING: Earn, Borrow, Markets, Liquidity Providers, Lending Settings), 본문 영역, 위치 표시(Home / …)
- LP Console 화면 틀: 왼쪽 메뉴(Home, Offers, Positions, Wallet), 로그인 기관 표시. Admin Portal과 메뉴가 분리된다
- 역할 4종(Ops 요청자, Approver, Compliance Officer, LP 사용자)과 현재 역할에 따른 화면 틀 전환
- Approvals 메뉴의 대기 건수 표시(내가 올리지 않은 In Review 요청 수)
- 화면 주소 규칙: 메뉴 화면, 상세 화면(Vault, Position, Market, Request), 탭
- 공통 부품: 페이지 머리(제목, 부제, 버튼, 뒤로 가기), 탭, 표(빈 목록 표시 포함), 필터 입력, 배지, 모달(닫기 포함), 토스트, 사유 입력 모달(사유 목록 6종 + 메모)
- 감사 기록: 조치마다 시각, 사용자, 역할, 조치, 대상, 사유를 남기는 공통 함수와 Audit log 패널
- 예시 데이터(web/data/sample.js)를 화면이 받아 쓰는 방식과, 조작으로 바뀐 값을 화면 상태로 유지하는 방식

이번 범위에서 빼는 것

- 각 메뉴의 화면 내용(다른 스펙). 이 스펙에서는 메뉴를 누르면 해당 화면 자리가 열리는 것까지만 정한다
- 시뮬레이터 전용 장치: As-Is / To-Be / Compare 전환, 화면 변경점 표시 막대(diffBar), Simulation 패널(vSim), 1단계 / 전체 범위 전환
- LP Console의 Activity 메뉴(2단계)
- 로그인과 계정 관리(기존 Admin 계정 관리 범위)

범위 목록은 요약이다. 세부는 아래 화면 설명, 1단계 화면, 프로토타입 코드를 따른다. 셋이 서로 다르면 기획서 본문(화면 설명)을 우선하고, 차이를 스펙의 미결 질문에 올린다.

## 선행 스펙

- 없음. 다른 모든 스펙이 이 스펙에 의존한다.

## 1단계 화면 (시뮬레이터를 1단계 범위로 놓고 읽은 내용)

시뮬레이터 초기 데이터로 그린 화면의 글자와 컨트롤이다. 값은 예시 데이터(`web/data/sample.js`)에서 나온다. 기준 시각은 2026-11-17 08:00 UTC다.

표기: `H1:` 제목, `BUTTON: [글자]` 버튼(뒤의 `.btn.p` 등은 프로토타입의 class, `(disabled)`는 비활성), `SELECT#id: *선택값 / 다른 값` 선택 상자, `INPUT` 입력 칸, `LABEL:` 입력 칸 이름, `TABLE … ENDTABLE` 표, `<card>` `<filters>` `<tabs>` `<mh>`(모달 머리) `<mf>`(모달 아래 버튼 줄)는 묶음의 시작이다. 표의 `[]` 칸은 토글 컨트롤이다.

#### 화면 DASH (위치: TO-BE · policy v0.1  Home / Dashboard, 역할: ops)

```text
<ph>
H1: Dashboard
Earn · Borrow · Markets
<card>
H2: Earn
BUTTON: [Open] .btn.sm
TVL USDC 15.5M
Depositors 184
Liquidity warnings 1
<card>
H2: Borrow
BUTTON: [Open] .btn.sm
Borrowed USDC 42,955
Active positions 7
Grade S 3 N 0 C 3 L 1
LP supplied USDC 3,700,000
<card>
H2: Markets
BUTTON: [Open] .btn.sm
Active markets 5
Pending registration 0
New borrow blocked 1
Maturing in 7 days 1
Oracle delayed · paused 2
```

## 프로토타입 코드 (동작의 근거)

시뮬레이터의 해당 함수를 그대로 옮겼다. 화면의 조건, 계산, 검증, 문구의 근거로 쓴다. 구현 방식(전역 상태 `S`, `UI`, 문자열로 만든 `onclick`)은 따르지 않는다. 레포의 구조 규칙(CLAUDE.md)을 따른다.
`AC()`가 참일 때만 보이는 부분, class `p2`가 붙은 요소, `T2`("2단계") 표시가 붙은 요소는 2단계이므로 범위 밖이다. `UI.phase==="p1"` 분기는 1단계 동작이다. `TD`("결정 따라") 표시는 결정 대기 항목이므로 미결 질문에 올린다.
공통 함수(`mkt`, `col`, `ltv`, `gradeOf`, `dday`, `mStatus`, `newReq`, `reasonModal` 등)는 공통 문서에 있다.

```js
const B=(x,t="neu")=>`<span class="badge bg-${t}">${esc(x)}</span>`;
function toast(m){UI.toast=m;drawToast();clearTimeout(toast._t);toast._t=setTimeout(()=>{UI.toast=null;drawToast()},3200)}
function drawToast(){let t=$("#toast");if(!UI.toast){t&&t.remove();return}if(!t){t=document.createElement("div");t.id="toast";t.className="toast";document.body.appendChild(t)}t.textContent=UI.toast}
function audit(action,target,reason){S.audit.unshift({at:now(),who:ROLES[S.role].name,role:ROLES[S.role].label,action,target,reason:reason||""})}
function go(v,extra){if(String(v).startsWith("lp_"))S.role="lp";else if(S.role==="lp"&&!String(v).startsWith("a_")&&v!=="compare")S.role="ops";UI.route=Object.assign({v},extra||{});UI.modal=null;UI.modalKey=null;render();window.scrollTo(0,0)}
function jump(mode,v,extra){UI.mode=mode;go(v,extra)}
function render(){
 document.body.className=(UI.mode==="asis"?"mode-asis":"")+(UI.phase==="p1"?" phase-p1":"");
 setTimeout(()=>{try{parent.onSim&&parent.onSim({mode:UI.mode,route:JSON.parse(JSON.stringify(UI.route)),modal:UI.modalKey||null})}catch(e){}},0);
 $("#seg").style.display=EMBED?"none":"";$("#seg").innerHTML=[["asis","As-Is"],["tobe","To-Be"],["compare","Compare"]].map(([k,l])=>`<button class="${UI.mode===k?"on":""}" onclick="setMode('${k}')">${l}</button>`).join("");
 $("#role").style.display=UI.mode==="tobe"?"":"none";
 $("#role").innerHTML=Object.entries(ROLES).map(([k,r])=>`<option value="${k}" ${S.role===k?"selected":""}>${r.name} — ${r.label}</option>`).join("");
 if(UI.mode==="asis"){
  const curA=UI.route.v==="a_earnd"?"a_earn":UI.route.v==="a_defi"?"a_defi:"+UI.route.menu:UI.route.v;
  const NA=(k,l,ex)=>`<button class="nav ${curA===k?"on":""}" onclick="go('${k.split(":")[0]}'${ex?","+ex:""})"><span>${l}</span></button>`;
  $("#side").innerHTML=`<div class="brand"><i>D</i><div><b>DAP</b><small>Admin · Orynt dev (As-Is)</small></div></div>
   <div class="grp">OVERVIEW</div>${NA("a_appr","Approvals")}
   <div class="grp">INVESTORS &amp; FUNDS</div>${NA("a_earn","Earn")}${NA("a_borrow","Borrow")}
   <div class="grp">DEFI</div>${DEFI.map(([n])=>NA("a_defi:"+n,n,`{menu:'${n}'}`)).join("")}`;
  const VA={a_earn:aEarn,a_earnd:aEarnD,a_borrow:aBorrow,a_defi:aDefi,a_appr:aAppr}[UI.route.v];
  $("#view").innerHTML=diffBar()+VA();
  $("#layer").innerHTML="";$("#sim").innerHTML="";
  $("#crumb").innerHTML=`<span class="asis-tag bg-neu">AS-IS · admin.dev · 2026-11-15</span> &nbsp;Home / ${{a_earn:"Earn",a_earnd:"Earn / Run",a_borrow:"Borrow",a_defi:"DeFi / "+(UI.route.menu||""),a_appr:"Approvals"}[UI.route.v]}`;
  return}
 const isLp=S.role==="lp"&&UI.mode==="tobe";if(isLp&&!String(UI.route.v).startsWith("lp_"))UI.route={v:"lp_home"};
 const ab=document.querySelector(".who > .btn.sm");if(ab)ab.style.display=isLp?"none":"";
 const pend=S.requests.filter(r=>r.status==="In Review"&&r.by!==S.role).length;
 const cur={vault:"earn",position:"borrow",market:"markets",review:"approvals",lpd:"lps"}[UI.route.v]||UI.route.v;
 const N=(k,l,c,x)=>`<button class="nav ${cur===k?"on":""} ${x||""}" onclick="UI.mode='tobe';go('${k}')"><span>${l}${x==="p2"?T2:""}</span>${c?`<span class="cnt">${c}</span>`:""}</button>`;
 $("#side").innerHTML=`<div class="brand"><i>D</i><div><b>DAP</b><small>Admin Portal (To-Be)</small></div></div>
  <div class="grp">OVERVIEW</div>${N("dashboard","Dashboard")}${N("approvals","Approvals",pend)}
  <div class="grp">LENDING</div>${N("earn","Earn")}${N("borrow","Borrow")}${N("markets","Markets")}${N("lps","Liquidity Providers")}${N("settings","Lending Settings")}`;
 if(isLp){const cn=new Set(myLp().filter(x=>x.st==="Matured").map(x=>x.mid)).size;
  $("#side").innerHTML=`<div class="brand"><i style="background:#2f6fd6;color:#fff">L</i><div><b>DAP Lending</b><small>LP Console · ${LPA.name}</small></div></div>
  <div class="grp">LENDING</div>${N("lp_home","Home")}${N("lp_offers","Offers")}${N("lp_lending","Positions",cn)}${N("lp_wallet","Wallet")}${N("lp_activity","Activity",0,"p2")}
  <div class="grp">SIGNED IN</div><div style="padding:4px 10px;color:#aab3aa;font-size:11.5px;line-height:1.5">${ROLES.lp.name}<br>${LPA.name} · approved LP<br><span class="mono">${LPA.wallet}</span></div>`;
  const LV={lp_home:vLpHome,lp_offers:vLpOffers,lp_lending:vLpLending,lp_wallet:vLpWallet,lp_activity:vLpActivity}[UI.route.v];
  $("#view").innerHTML=diffBar()+LV();
  $("#layer").innerHTML=UI.modal?`<div class="ov" onclick="if(event.target===this)closeM()"><div class="modal">${UI.modal()}</div></div>`:"";
  $("#sim").innerHTML=vSim();
  $("#crumb").innerHTML=`<span class="asis-tag" style="background:#e3edfb;color:#1f4f9a">LP CONSOLE · approved LP only</span> &nbsp;${LPA.name} / ${{lp_home:"Home",lp_offers:"Offers",lp_lending:"Positions",lp_wallet:"Wallet",lp_activity:"Activity"}[UI.route.v]}`;
  return}
 if(UI.mode==="compare"){$("#view").innerHTML=vCompare();$("#layer").innerHTML="";$("#sim").innerHTML="";$("#crumb").textContent="As-Is vs To-Be";return}
 const V={dashboard:vDash,approvals:vAppr,review:vReview,earn:vEarn,vault:vVault,borrow:vBorrow,position:vPos,markets:vMarkets,market:vMarket,lps:vLps,lpd:vLpd,settings:vSettings}[UI.route.v]||vDash;
 $("#view").innerHTML=diffBar()+V();
 $("#layer").innerHTML=(UI.modal?`<div class="ov" onclick="if(event.target===this)closeM()"><div class="modal">${UI.modal()}</div></div>`:"")+(UI.audit?vAudit():"");
 $("#sim").innerHTML=vSim();
 const nav={dashboard:"Dashboard",approvals:"Approvals",review:"Approvals / Request",earn:"Earn / Vaults",vault:"Earn / Vaults / "+(UI.route.id||""),borrow:"Borrow / Positions",position:"Borrow / Positions / "+(UI.route.id||""),markets:"Markets",market:"Markets / "+(UI.route.v==="market"?mname(mkt(UI.route.id)):""),settings:"Lending Settings",lps:"Liquidity Providers",lpd:"Liquidity Providers / LP detail"}[UI.route.v];
 $("#crumb").innerHTML=`<span class="asis-tag bg-ok">TO-BE · policy v0.1</span> &nbsp;Home / ${nav}`;
}
function ph(h,sub,acts,back,badges){return `<div class="ph"><div>${back?`<button class="back" onclick="${back[1]}">← ${back[0]}</button>`:""}<h1>${esc(h)}${(badges||[]).join("")}</h1>${sub?`<div class="sub">${sub}</div>`:""}</div><div class="acts">${acts||""}</div></div>`}
function tabsH(list,cur,fn,p2,pd){p2=p2||[];pd=pd||[];return `<div class="tabs">${list.map(t=>`<button class="tab ${t===cur?"on":""} ${p2.includes(t)?"p2":""}" onclick="${fn}('${t}')">${t}${p2.includes(t)?T2:""}${pd.includes(t)?TD:""}</button>`).join("")}</div>`}
function table(cols,rows,empty){return `<div class="tw"><table><thead><tr>${cols.map(c=>`<th>${c}</th>`).join("")}</tr></thead><tbody>${rows.length?rows.join(""):`<tr><td colspan="${cols.length}" class="empty">${empty||"No results"}</td></tr>`}</tbody></table></div>`}
function fld(label,inner,o={}){return `<div class="f"><label>${label}${o.req?' <span class="req">*</span>':""}</label>${inner}${o.h?`<div class="h">${o.h}</div>`:""}${o.err?`<div class="err">${o.err}</div>`:""}</div>`}
function sel(id,opts,val,on){return `<select id="${id}" onchange="${on||"render()"}">${opts.map(o=>`<option ${o===val?"selected":""}>${o}</option>`).join("")}</select>`}
function closeM(){UI.modal=null;UI.modalKey=null;render()}
function openM(f){UI.modal=f;render()}
function reasonModal(title,desc,onOk){openM(()=>`<div class="mh"><h3>${title}</h3><button onclick="closeM()">✕</button></div>
 <div class="banner warn">${desc}</div>
 ${fld("Reason code",sel("rcode",REASONS,REASONS[0],"0"),{req:1})}${fld("Memo",`<textarea id="rmemo" placeholder="Shown in the audit log"></textarea>`)}
 <div class="mf"><button class="btn" onclick="closeM()">Cancel</button><button class="btn p" onclick="(${onOk})($('#rcode').value+($('#rmemo').value?' · '+$('#rmemo').value:''))">Apply now</button></div>`)}
function vAudit(){return `<div class="audit"><header><b>Audit log</b><button class="btn sm" onclick="UI.audit=false;render()">Close</button></header><div class="list">${S.audit.length?S.audit.map(a=>`<div class="it"><b>${esc(a.action)}</b> · ${esc(a.target)}<br><span class="muted">${a.at} · ${a.who} (${a.role})${a.reason?" · "+esc(a.reason):""}</span></div>`).join(""):'<div class="empty">No actions yet</div>'}</div></div>`}
```
