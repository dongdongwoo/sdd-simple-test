# Markets › Market Detail — Overview · History (기획서 발췌, 스펙 MKT-007)

- 원본: 「Earn · Borrow Admin To-Be」 UX-admin-earn-borrow-003 v4 (2026-12-09), 화면 MKT-OV Market Detail — Overview · History, 정책 §6.4
- 이 문서는 원본 기획서에서 이 스펙의 범위만 옮긴 것이다. 기획서 본문의 화면 설명, 시뮬레이터(프로토타입)의 1단계 화면, 프로토타입 코드를 함께 옮겼다.
- 공통 문서 `docs/planning/00-common.md`는 이 기획 문서의 일부다. 스펙을 쓰거나 검토할 때 반드시 함께 읽는다. 원칙, 역할, 메뉴, 화면 주소, 토글 규칙, 승인 요청 규칙, 예시 데이터 설명, 공통 계산, 1단계 범위 규칙이 거기에 있다.
- 범위: 기획서의 "1단계 — 우선 개발"만 다룬다. 2단계 요소는 만들지 않는다.
- 주의: 이 화면은 1단계 플로우 지도의 목록에는 없다. 다만 시뮬레이터의 1단계 범위 모드에서도 Market List의 행을 누르면 열리고, 화면별 단계 표에 2단계 표시가 없다. 1단계에 포함하는지 스펙의 미결 질문에 올린다.

## 이번 범위

- 머리: 마켓 이름(담보 · 만기), 상태 배지, Exposed 배지, 주소 · 대출 토큰 · LLTV · 만기(D-day)
- Overview 탭: On-chain terms 카드, Borrowing 카드(Active positions, Borrowed, Grade 분포, Loss factor), [Open in Borrow]
- History 탭

이번 범위에서 빼는 것

- Maturity 탭(MKT-02, 2단계)
- LP Supply 탭
- 머리의 토글 버튼 조작(MKT-002). 이 스펙은 버튼 표시만 정한다

범위 목록은 요약이다. 세부는 아래 화면 설명, 1단계 화면, 프로토타입 코드를 따른다. 셋이 서로 다르면 기획서 본문(화면 설명)을 우선하고, 차이를 스펙의 미결 질문에 올린다.

## 선행 스펙

- FND-001 공통 틀 — 화면 틀 · 메뉴 · 역할 · 공통 부품
- MKT-001 Markets › Market List — Markets 탭

선행 스펙은 같은 시기에 따로 작성된다. 아직 구현되지 않았으므로, 이 스펙은 선행 스펙이 맡는 부분을 다시 정의하지 않고 "선행 스펙이 제공한다"고 적는다. 공통 문서가 정한 이름(화면 키, 데이터 필드, 요청 유형, 역할)을 그대로 쓴다.

## 화면 설명 (기획서 MKT-OV)

기획서 본문을 그대로 옮겼다. 같은 화면 키를 여러 스펙이 나눠 맡는 경우 이 스펙의 범위에 해당하는 부분만 적용한다. 1단계 화면에 없는 요소는 2단계다.

### A. Overview

- 온체인 조건(읽기 전용)
  - 대출 토큰 · 담보 · LLTV · 청산 인센티브 · 오라클 · 만기 · 만기 처리 규칙 · 게이트
- 차입 현황
  - 포지션 수 · 차입 총액 · Grade 분포 → Borrow 마켓 필터 · loss factor

### B. History

- 등록 신청 · 등록 · 노출 · 차단 이력

## 1단계 화면 (시뮬레이터를 1단계 범위로 놓고 읽은 내용)

시뮬레이터 초기 데이터로 그린 화면의 글자와 컨트롤이다. 값은 예시 데이터(`web/data/sample.js`)에서 나온다. 기준 시각은 2026-11-17 08:00 UTC다.

표기: `H1:` 제목, `BUTTON: [글자]` 버튼(뒤의 `.btn.p` 등은 프로토타입의 class, `(disabled)`는 비활성), `SELECT#id: *선택값 / 다른 값` 선택 상자, `INPUT` 입력 칸, `LABEL:` 입력 칸 이름, `TABLE … ENDTABLE` 표, `<card>` `<filters>` `<tabs>` `<mh>`(모달 머리) `<mf>`(모달 아래 버튼 줄)는 묶음의 시작이다. 표의 `[]` 칸은 토글 컨트롤이다.

#### 화면 MKT-OV (위치: TO-BE · policy v0.1  Home / Markets / ACRED · 2026-11-20, 역할: ops)

```text
<ph>
BUTTON: [← Markets] .back
H1: ACRED · 2026-11-20 Active Exposed
0x3c4d…77e0 · USDC · LLTV 55% · matures 2026-11-20 (D-3)
BUTTON: [Exposed OFF] .btn
BUTTON: [New Borrow Blocked ON] .btn
<tabs>
BUTTON: [Overview] .tab.on
BUTTON: [History] .tab
<card>
H2: On-chain terms
Loan token USDC
Collateral ACRED
LLTV 55%
Liquidation incentive 4.2%
Oracle Chainlink NAV
Maturity 2026-11-20 00:00 UTC
At maturity Unpaid debt can be liquidated in full
Enter gate DAP Enter Gate 01 · 0xe61a…07c1
Liquidator gate DAP Liquidator Gate 01 · 0x1d0c…a4e2
<card>
H2: Borrowing
BUTTON: [Open in Borrow] .btn.sm
Active positions 2
Borrowed USDC 15,350.50
Grade S 0 N 0 C 2 L 0
Loss factor 0.00%
```

## 프로토타입 코드 (동작의 근거)

시뮬레이터의 해당 함수를 그대로 옮겼다. 화면의 조건, 계산, 검증, 문구의 근거로 쓴다. 구현 방식(전역 상태 `S`, `UI`, 문자열로 만든 `onclick`)은 따르지 않는다. 레포의 구조 규칙(CLAUDE.md)을 따른다.
`AC()`가 참일 때만 보이는 부분, class `p2`가 붙은 요소, `T2`("2단계") 표시가 붙은 요소는 2단계이므로 범위 밖이다. `UI.phase==="p1"` 분기는 1단계 동작이다. `TD`("결정 따라") 표시는 결정 대기 항목이므로 미결 질문에 올린다.
공통 함수(`mkt`, `col`, `ltv`, `gradeOf`, `dday`, `mStatus`, `newReq`, `reasonModal` 등)는 공통 문서에 있다.

```js
function mktChecks(m){const c=col(m.col);return [["Loan token is USDC",true],[`Enter · Liquidator gates are registered DAP gates (${gname(mEG(m))} · ${gname(mLG(m))})`,gateReg(mEG(m))&&gateReg(mLG(m))],[`Collateral is approved (${m.col})`,!!c&&c.status==="Approved"],[pausedNow(m.col)?"Oracle responding — feed paused (corporate action multiplier update)":closedNow(m.col)?"Oracle responding — market closed, judged on last market-hours update":"Oracle responding",!oracleIssue(m.col)],[c?`${m.col} steps ${c.max}% < ${c.a1}% < ${c.a2}% < LLTV ${m.lltv}%`:"LTV steps",!!c&&c.max<c.a1&&c.a1<c.a2&&c.a2<m.lltv]]}
function mStatus(m){if(m.status==="Unregistered"&&S.requests.some(r=>r.type==="mkt_register"&&r.payload.id===m.id&&r.status==="In Review"))return"Pending";if(m.status==="Active"&&dday(m.mat)<0)return"Matured";return m.status}
function vMarket(){const m=mkt(UI.route.id);let tab=UI.route.tab||"Overview";if(tab==="LP Supply"||(UI.phase==="p1"&&tab==="Maturity"))tab="Overview";const pd=pendingFor(m.id);const pos=S.positions.filter(p=>p.mkt===m.id);
 const acts=`<button class="btn" ${pd?"disabled":""} onclick="mToggle('${m.id}','mexp')">${m.exposed?"Exposed OFF":"Exposed ON"}</button><button class="btn" ${pd?"disabled":""} onclick="mToggle('${m.id}','mblk')">${m.blocked?"New Borrow Blocked OFF":"New Borrow Blocked ON"}</button>`;
 let body="";
 if(tab==="Overview"){const act=pos.filter(p=>p.status==="Active"&&p.debt>0);body=`<div class="card"><h2>On-chain terms</h2><div class="kv"><div><span>Loan token</span>USDC</div><div><span>Collateral</span>${m.col}</div><div><span>LLTV</span>${m.lltv}%</div><div><span>Liquidation incentive</span>${m.inc}%</div><div><span>Oracle</span>${col(m.col)?col(m.col).oracle:"—"}</div><div><span>Maturity</span>${m.mat} 00:00 UTC</div><div><span>At maturity</span>Unpaid debt can be liquidated in full</div><div><span>Enter gate</span>${gname(mEG(m))} · <span class="mono">${mEG(m)}</span></div><div><span>Liquidator gate</span>${gname(mLG(m))} · <span class="mono">${mLG(m)}</span></div></div></div>
  <div class="card"><div class="ch"><h2>Borrowing</h2><button class="btn sm" onclick="UI.f.b={q:'',inv:'',mk:'${mname(m)}',gr:'All',st:'All'};go('borrow')">Open in Borrow</button></div><div class="kv"><div><span>Active positions</span>${act.length}</div><div><span>Borrowed</span>USDC ${fmt(act.reduce((a,p)=>a+p.debt,0))}</div><div><span>Grade</span>${["Safe","Normal","Caution","Liquidatable"].map(g=>B(g[0]+" "+act.filter(p=>gradeOf(p)===g).length,GT[g])).join(" ")}</div><div><span>Loss factor</span>0.00%</div></div></div>`}
 if(tab==="Maturity"){const rec=pos.filter(p=>p.status!=="Closed");
  body=`<div class="card"><h2>Notice wording</h2>${table(["Line","Text"],[["1","Repayment due and maturity date"],["2","To keep borrowing, repay and borrow again in another market (link to the market list — the customer chooses)"],["3","If unpaid at maturity, the position can be liquidated regardless of LTV"]].map(x=>`<tr><td>${x[0]}</td><td>${x[1]}</td></tr>`))}<div class="muted">No rollover, no successor market and no move tracking. If no longer maturity exists for this collateral, DAP asks the Market Risk Manager outside the Admin.</div></div>
  <div class="card"><h2>Maturity notices</h2>${table(["Step","Scheduled (UTC+4)","Recipients","Sent","Failed"],[["D-7",-7],["D-3",-3],["D-1",-1],["Due",0],["Past due",1]].map(([s,o])=>{const d=new Date(new Date(m.mat+"T06:00:00Z").getTime()+o*864e5);const past=d<TODAY;const n=rec.filter(p=>p.status==="Active"&&p.debt>0).length;const fl=past&&s==="D-7"?rec.filter(p=>p.notice&&!p.notice.ok).length:0;return `<tr><td>${s}</td><td>${d.toISOString().slice(5,10)} 10:00${past?"":" · scheduled"}</td><td>${n}</td><td>${past?n-fl:"—"}</td><td class="${fl?"t-bad b":""}">${past?fl:"—"}</td></tr>`}))}</div>
  <div class="card"><div class="ch"><h2>Recipients · ${rec.length}</h2><button class="btn" onclick="resendFailed('${m.id}')">Resend failed</button></div>${table(["Position","Investor","Repayment due","Last notice","Status",""],rec.map(p=>`<tr class="${p.notice&&!p.notice.ok?"hl-bad":""}"><td class="b">${p.id}</td><td>${p.inv} · ${p.name}</td><td>${fmt(p.debt)}</td><td>${p.status==="Repaid"?'<span class="muted">Excluded · repaid</span>':p.notice?B(p.notice.t+" · "+(p.notice.ok?"Sent":"Failed"),p.notice.ok?"ok":"bad"):"—"}</td><td>${p.status}</td><td>${canResend(p)?`<button class="btn sm" onclick="resendPos('${p.id}')">Resend notice</button>`:""}</td></tr>`))}</div>`}
 if(tab==="History")body=`<div class="card"><h2>History</h2>${table(["Time","Event","By","Detail"],S.audit.filter(a=>a.target===m.id).map(a=>`<tr><td>${a.at}</td><td>${a.action}</td><td>${a.who}</td><td>${esc(a.reason)}</td></tr>`).concat([`<tr><td>10-01 09:00</td><td>Registered · Exposed ON</td><td>System</td><td>Approved request</td></tr>`,`<tr><td>09-30 18:20</td><td>Registration requested</td><td>Ops Lee</td><td>Market ID from STK</td></tr>`]))}</div>`;
 return ph(mname(m),`<span class="mono">${m.addr}</span> · USDC · LLTV ${m.lltv}% · matures ${m.mat} (${ddl(m.mat)})`,acts,["Markets","go('markets')"],[B(mStatus(m),"ok"),B(m.exposed?"Exposed":"Hidden",m.exposed?"ok":"neu"),m.blocked?B("New borrow blocked","warn"):""])+(pd?`<div class="banner warn">Pending ${pd.id} · ${esc(pd.summary)}</div>`:"")+tabsH(["Overview","Maturity","History"],tab,"mdTab",["Maturity"])+body}
function mdTab(t){UI.route.tab=t;render()}
```
