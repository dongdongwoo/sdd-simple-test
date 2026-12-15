# LP Console › Post offer A안 — 오퍼 목록 (Modal) (기획서 발췌, 스펙 LPC-003)

- 원본: 「Earn · Borrow Admin To-Be」 UX-admin-earn-borrow-003 v4 (2026-12-09), 화면 LP-M1A LP Console — Post offer A안 · 오퍼 목록 (Modal), 정책 서비스 기획 L-01 ② · L-02
- 이 문서는 원본 기획서에서 이 스펙의 범위만 옮긴 것이다. 기획서 본문의 화면 설명, 시뮬레이터(프로토타입)의 1단계 화면, 프로토타입 코드를 함께 옮겼다.
- 공통 문서 `docs/planning/00-common.md`는 이 기획 문서의 일부다. 스펙을 쓰거나 검토할 때 반드시 함께 읽는다. 원칙, 역할, 메뉴, 화면 주소, 토글 규칙, 승인 요청 규칙, 예시 데이터 설명, 공통 계산, 1단계 범위 규칙이 거기에 있다.
- 범위: 기획서의 "1단계 — 우선 개발"만 다룬다. 2단계 요소는 만들지 않는다.
- 주의: A안과 B안은 참고 정보 표시 방식의 대안이다. 기획서는 "라이선스 확인 후 한 가지만 적용"이라고 적었다. 두 안을 각각 스펙으로 정의하고, 어느 안을 개발할지는 미결 질문에 올린다.

## 이번 범위

- Post offer 모달(A안): 그 마켓의 열린 오퍼 목록(금리 오름차순, 내 오퍼와 새 오퍼 위치 표시), [Use this rate]
- 입력: Amount, Rate, Offer valid for
- 검증: 최소 금액, 지갑 잔액, 금리 범위, 유효 기간과 만기
- 체인 금리 환산(가격 눈금)과 만기 수령액 표시
- 확인 항목 3개 체크 후 게시, 오퍼 생성, 감사 기록

이번 범위에서 빼는 것

- B안(LPC-004)
- 기획 비교용 A안 · B안 전환 줄(실제 화면에는 없음)
- 금리 변경(2단계)

범위 목록은 요약이다. 세부는 아래 화면 설명, 1단계 화면, 프로토타입 코드를 따른다. 셋이 서로 다르면 기획서 본문(화면 설명)을 우선하고, 차이를 스펙의 미결 질문에 올린다.

## 선행 스펙

- FND-001 공통 틀 — 화면 틀 · 메뉴 · 역할 · 공통 부품
- LPC-002 LP Console › Offers — 내 오퍼 · 취소 · 게시 가능 마켓

선행 스펙은 같은 시기에 따로 작성된다. 아직 구현되지 않았으므로, 이 스펙은 선행 스펙이 맡는 부분을 다시 정의하지 않고 "선행 스펙이 제공한다"고 적는다. 공통 문서가 정한 이름(화면 키, 데이터 필드, 요청 유형, 역할)을 그대로 쓴다.

## 화면 설명 (기획서 LP-M1A)

기획서 본문을 그대로 옮겼다. 같은 화면 키를 여러 스펙이 나눠 맡는 경우 이 스펙의 범위에 해당하는 부분만 적용한다. 1단계 화면에 없는 요소는 2단계다.

### A. 참고 정보 — A안 오퍼 목록

- Open offers in this market
  - 이 마켓에서 차입자가 지금 받을 수 있는 대여 오퍼를 한 건씩 한 행으로(승인 LP · Earn 볼트)
  - 낮은 금리 순 · 컬럼 = 온체인 금리 · 올린 금액 · 미체결 잔량 · 만료
  - 게시자 이름은 보여 주지 않는다 · 내 오퍼는 'Yours'로 표시
  - 체결 불가(Unfillable) · 만료 · 취소 · 전량 체결 오퍼는 넣지 않는다
- 내 새 오퍼 위치
  - 입력한 금액 · 금리(온체인 금리)를 목록 안에 강조 행으로 표시
  - 그보다 낮은 금리의 오퍼 수와 금액 합계를 한 줄로 안내 — 차입자는 낮은 금리부터 받는다
- [Use this rate]
  - 그 오퍼의 금리를 Rate 입력란에 넣는다
- 오퍼가 없을 때
  - 'No open offers in this market yet' 표시

### B. 입력

- Amount *
  - 최소 = Min Lend(Lending Settings) · 지갑 잔액 표시
- Rate *
  - 연 %, 고정 · 입력 범위 = config 오퍼 금리 범위
  - 참고 정보의 [Use this rate]를 누르면 그 금리가 입력된다
- Offer valid for *
  - 1 · 3 · 7일 — 만기를 넘을 수 없음 · 상한 Max Order Validity
  - 만료되면 미체결 잔량 자동 취소

### C. 오늘 체결 시 예상

- 입력 금리 · 온체인 금리 · 대여 금액 · 만기까지 이자 · Lender Fee · 만기 수령 예정
  - Midnight는 정해진 가격 눈금으로만 체결 → 온체인 금리는 입력값과 조금 다름(예: 7% 입력 시 6.86 ~ 7.04%)
  - 실제 금리(온체인 금리)를 주황색 강조 행으로 — 입력한 금리가 아니라 이 금리로 게시 · 체결되고, 이자 · 수령액도 이 금리로 계산
  - 화면 · 오퍼 목록 · 활동 기록에는 온체인 금리를 표시하고 입력 금리는 보조로
  - Lender Fee = 이자 기준(Lending Settings, 초기 0%) — 0%면 차감 없음

### D. 확인 · 서명

- 확인 3개
  - 만기까지 보유 · 만기 후 직접 수령
  - 차입자 미상환 시 담보 처분으로 상환 · 부족분은 손실
  - DAP는 상대방이 아니고 조건을 권유하지 않음
- [Sign and post]
  - BitGo 서명 · CancelAndMake 1 Tx · USDC는 체결 시 출금(선예치 없음)
  - 최초 1회 USDC approve · setIsAuthorized는 첫 게시 서명에 함께

### 정책 · 확인 필요

- [결정 대기] 참고 정보는 A안(오퍼 목록) · B안(참고 금리 1개) 중 한 가지만 적용. 시뮬레이터 상단 '기획 비교' 줄에서 바꿔 볼 수 있다.
- [확인 필요] 라이선스 — 다른 대여자의 오퍼를 LP에게 보여 주는 것이 인가 범위에 걸리는지 자문사 확인. 문제가 없으면 A안, 있으면 B안. B안도 금리 1개를 보여 주므로 함께 질의한다.
- 지갑 잔액이 금액보다 작아도 게시 가능 — Unfillable로 표시, 잔액이 채워지면 해제(자동 취소 없음).
- 고객 앱 L-01 ②(원하는 금리로 기다리기) · L-02를 옮김. ①(지금 대여하기 = take)은 없음.
- [확인 필요] Base 마켓 가격 눈금 간격 — Morpho 확인(시뮬레이터 값은 예시).
- [확인 필요] LP가 서명할 때의 추가 인증(인증 코드 등) — 정해진 바 없어 화면에 넣지 않음. 기존 Admin · BitGo 서명 정책을 따른다.

## 1단계 화면 (시뮬레이터를 1단계 범위로 놓고 읽은 내용)

시뮬레이터 초기 데이터로 그린 화면의 글자와 컨트롤이다. 값은 예시 데이터(`web/data/sample.js`)에서 나온다. 기준 시각은 2026-11-17 08:00 UTC다.

표기: `H1:` 제목, `BUTTON: [글자]` 버튼(뒤의 `.btn.p` 등은 프로토타입의 class, `(disabled)`는 비활성), `SELECT#id: *선택값 / 다른 값` 선택 상자, `INPUT` 입력 칸, `LABEL:` 입력 칸 이름, `TABLE … ENDTABLE` 표, `<card>` `<filters>` `<tabs>` `<mh>`(모달 머리) `<mf>`(모달 아래 버튼 줄)는 묶음의 시작이다. 표의 `[]` 칸은 토글 컨트롤이다.

#### 화면 LP-M1A (위치: LP CONSOLE · approved LP only  Institution A / Offers, 역할: lp)

모달:
```text
<mh>
H3: Post offer
BUTTON: [✕]
기획 비교
참고 정보
BUTTON: [A안 · 오퍼 목록] .chip.on
BUTTON: [B안 · 참고 금리 1개] .chip
실제 화면에는 이 줄이 없습니다 · 라이선스 확인 후 한 가지만 적용
ACRED · 2026-12-09 · LLTV 55% · matures 2026-12-09 (D-22). Borrowers only take offers (Taker). Approved LPs and Earn vaults only post them (Maker).
H4: Open offers in this market · 6
Every offer a borrower can take now, one row per offer, lowest rate first. Amounts in USDC. Lender names are not shown.
TABLE
| Rate (on chain) | Offered | Not yet taken | Expires |  |  |
|---|---|---|---|---|---|
| 9.01% | 400,000 | 400,000 | 11-19 |  | Use this rate |
| 9.18% | 500,000 | 300,000 | 11-20 | Yours | Use this rate |
| 9.34% | 500,000 | 400,000 | 11-21 |  | Use this rate |
| 9.34% | 250,000 | 250,000 | 11-18 |  | Use this rate |
| 9.51% | 100,000 | 100,000 | — | Your new offer |  |
| 9.68% | 300,000 | 300,000 | 11-23 |  | Use this rate |
| 10.01% | 800,000 | 500,000 | 11-24 |  | Use this rate |
ENDTABLE
4 offer(s) · 1,350,000 USDC are at lower rates than 9.51% — borrowers take lower rates first.
<filters>
<f>
LABEL: Amount (USDC) *
INPUT type=number placeholder="" value="100000"
Min 10,000 · wallet 420,000
<f>
LABEL: Rate (% a year, fixed) *
INPUT type=number placeholder="" value="9.5"
4% – 15% (config)
<f>
LABEL: Offer valid for *
BUTTON: [1 day] .chip
BUTTON: [3 days] .chip
BUTTON: [7 days] .chip
Choose 1, 3 or 7 days to post. How long borrowers can take this offer. It cannot run past maturity, and the amount not taken by then is cancelled automatically.
TABLE
| If taken today | Value |
|---|---|
| Rate you entered | 9.50% |
| Actual rate — your offer is posted at this rate On chain · nearest price tick to the rate you entered | 9.51% |
| Lent | 100,000.00 USDC |
| Interest to maturity | 573.27 USDC |
| Lender fee 0.00% of interest | 0.00 USDC |
| Receive at maturity | 100,573.27 USDC |
ENDTABLE
Borrowers see and take 9.51%, not 9.50%. Midnight fills only at fixed price ticks, so the posted rate is the nearest tick to what you enter. Interest and the amount you receive are calculated at 9.51%. No lender fee at the moment (0%). USDC stays in your wallet until a borrower takes the offer.
<f>
LABEL: Confirm before posting *
INPUT type=checkbox placeholder="" value="on"
I will hold this lending to maturity and claim the repayment myself after maturity.
INPUT type=checkbox placeholder="" value="on"
If a borrower does not repay, the collateral is sold to repay lenders. Any shortfall is my loss.
INPUT type=checkbox placeholder="" value="on"
DAP is not the counterparty to this lending and does not recommend its terms.
All three are required.
<mf>
BUTTON: [Cancel] .btn
BUTTON: [Sign and post] (disabled) .btn.p
```

모달 뒤의 화면은 생략한다(해당 화면 스펙의 덤프 참고).

## 프로토타입 코드 (동작의 근거)

시뮬레이터의 해당 함수를 그대로 옮겼다. 화면의 조건, 계산, 검증, 문구의 근거로 쓴다. 구현 방식(전역 상태 `S`, `UI`, 문자열로 만든 `onclick`)은 따르지 않는다. 레포의 구조 규칙(CLAUDE.md)을 따른다.
`AC()`가 참일 때만 보이는 부분, class `p2`가 붙은 요소, `T2`("2단계") 표시가 붙은 요소는 2단계이므로 범위 밖이다. `UI.phase==="p1"` 분기는 1단계 동작이다. `TD`("결정 따라") 표시는 결정 대기 항목이므로 미결 질문에 올린다.
공통 함수(`mkt`, `col`, `ltv`, `gradeOf`, `dday`, `mStatus`, `newReq`, `reasonModal` 등)는 공통 문서에 있다.

```js
function chainRate(r,mat){const t=Math.max(dday(mat),1)/365;const p=1/(1+r/100*t);const q=Math.round(p/PTICK)*PTICK;return (1/q-1)/t*100}
function nextOrd(){S.seq.ord=S.seq.ord||2300;return "ORD-"+(S.seq.ord++)}
function postOffer(mid,v){if(v)UI.poVar=v;UI.poVar=UI.poVar||"A";UI.poDemo=null;UI.modalKey="LP-M1"+UI.poVar;UI.po={mid,amt:100000,rate:9.5,days:null};openM(poBody)}
function setPoVar(v){UI.poVar=v;UI.poDemo=null;UI.modalKey="LP-M1"+v;render()}
function lpBook(mid){const m=mkt(mid);const out=[];
 (S.book[mid]||[]).forEach(([r,tot,fill,exp])=>out.push({rate:chainRate(r,m.mat),tot,rem:tot-fill,exp,mine:false}));
 (S.lps[mid]||[]).filter(x=>x.lp===LPA.lp&&lpOpen(x.order)&&!lpUnfill(x)).forEach(x=>out.push({rate:x.order.rate,tot:x.order.tot,rem:x.order.tot-x.order.fill,exp:x.order.exp,mine:true}));
 return out.sort((a,b)=>a.rate-b.rate)}
function lpRef(mid){const m=mkt(mid);const demo=UI.poDemo;const lf=demo?null:S.lastFill[mid];const bk=demo==="none"?[]:lpBook(mid);
 if(lf)return {kind:"last",rate:chainRate(lf.rate,m.mat),at:lf.at};
 if(bk.length)return {kind:"low",rate:bk[0].rate,mine:bk[0].mine};
 return {kind:"none"}}
function poUse(r){UI.po.rate=+r.toFixed(2);render()}
function poRefA(d,m,cr){const bk=lpBook(d.mid);const valid=d.amt>0&&d.rate>0;const ahead=bk.filter(l=>l.rate<cr-0.005);
 const me=`<tr class="newoff"><td>${fmt(cr,2)}%</td><td>${fmt(d.amt,0)}</td><td>${fmt(d.amt,0)}</td><td>${d.days?new Date(TODAY.getTime()+d.days*864e5).toISOString().slice(5,10):"—"}</td><td style="white-space:nowrap">Your new offer</td><td></td></tr>`;
 const rows=[];let put=!valid;
 bk.forEach(l=>{if(!put&&l.rate>cr+0.005){rows.push(me);put=true}
  rows.push(`<tr class="${l.mine?"mineoff":""}"><td class="b">${fmt(l.rate,2)}%</td><td>${fmt(l.tot,0)}</td><td>${fmt(l.rem,0)}</td><td>${l.exp}</td><td>${l.mine?B("Yours","info"):""}</td><td style="text-align:right"><button class="btn sm" onclick="poUse(${l.rate})" style="white-space:nowrap">Use this rate</button></td></tr>`)});
 if(!put)rows.push(me);
 return `<div class="refcard"><div><h4>Open offers in this market · ${bk.length}</h4><div class="s">Every offer a borrower can take now, one row per offer, lowest rate first. Amounts in USDC. Lender names are not shown.</div></div>
 ${table(["Rate (on chain)","Offered","Not yet taken","Expires","",""],rows,"No open offers in this market yet — yours would be the first")}
 ${valid&&bk.length?`<div class="s">${ahead.length?`<b style="color:var(--ink)">${ahead.length} offer(s) · ${fmt(ahead.reduce((a,l)=>a+l.rem,0),0)} USDC</b> are at lower rates than ${fmt(cr,2)}% — borrowers take lower rates first.`:`<b style="color:var(--ink)">${fmt(cr,2)}% would be the lowest rate in this market</b> — it is taken first.`}</div>`:""}</div>`}
function poBody(){const d=UI.po,m=mkt(d.mid);const left=dday(m.mat);const minL=S.globals.minLend;const V=UI.poVar||"A";
 const errs=[];if(!(d.amt>=minL))errs.push(`Minimum offer ${fmt(minL,0)} USDC`);if(!(d.rate>=RATE_BAND[0]&&d.rate<=RATE_BAND[1]))errs.push(`Rate must be ${RATE_BAND[0]}% – ${RATE_BAND[1]}%`);
 const cr=chainRate(d.rate||0,m.mat);const int=(d.amt||0)*cr/100*Math.max(left,0)/365,lf=int*S.globals.lenderFee/100,recv=(d.amt||0)+int-lf;const short=d.amt>S.lpBal;
 return `<div class="mh"><h3>Post offer</h3><button onclick="closeM()">✕</button></div>
 <div class="varbar"><div class="vr"><b>기획 비교</b><span>참고 정보</span><button class="chip ${V==="A"?"on":""}" onclick="setPoVar('A')">A안 · 오퍼 목록</button><button class="chip ${V==="B"?"on":""}" onclick="setPoVar('B')">B안 · 참고 금리 1개</button><small>실제 화면에는 이 줄이 없습니다 · 라이선스 확인 후 한 가지만 적용</small></div>
 ${V==="B"?`<div class="vr"><span>B안 상태 미리보기</span>${[[null,"이 마켓 데이터"],["nofill","체결 없음 → 최저 오퍼"],["none","체결 · 오퍼 모두 없음"]].map(([k,l])=>`<button class="chip ${(UI.poDemo||null)===k?"on":""}" onclick="UI.poDemo=${k?`'${k}'`:"null"};render()">${l}</button>`).join("")}</div>`:""}</div>
 <div class="banner neu">${mname(m)} · LLTV ${m.lltv}% · matures ${m.mat} (${ddl(m.mat)}). Borrowers only take offers (Taker). Approved LPs and Earn vaults only post them (Maker).</div>
 ${V==="A"?poRefA(d,m,cr):poRefB(d,m)}
 <div class="filters" style="grid-template-columns:1fr 1fr">${fld("Amount (USDC)",`<input type="number" value="${d.amt}" onchange="UI.po.amt=+this.value;render()">`,{req:1,h:`Min ${fmt(minL,0)} · wallet ${fmt(S.lpBal,0)}`})}${fld("Rate (% a year, fixed)",`<input type="number" step="0.1" value="${d.rate}" onchange="UI.po.rate=+this.value;render()">`,{req:1,h:`${RATE_BAND[0]}% – ${RATE_BAND[1]}% (config)`})}</div>
 ${fld("Offer valid for",`<div class="row" style="justify-content:flex-start">${[1,3,7].map(n=>`<button class="chip ${d.days===n?"on":""}" ${n>left?"disabled":""} onclick="UI.po.days=${n};render()">${n} day${n>1?"s":""}</button>`).join("")}</div>`,{req:1,h:(d.days?"":"Choose 1, 3 or 7 days to post. ")+"How long borrowers can take this offer. It cannot run past maturity, and the amount not taken by then is cancelled automatically."})}
 ${table(["If taken today","Value"],[["Rate you entered",fmt(d.rate||0,2)+"%"],["Actual rate — your offer is posted at this rate<small>On chain · nearest price tick to the rate you entered</small>",`<span class="big">${fmt(cr,2)}%</span>`,1],["Lent",fmt(d.amt||0)+" USDC"],["Interest to maturity",fmt(int)+" USDC"],[`Lender fee ${fmt(S.globals.lenderFee)}% of interest`,(lf?"− ":"")+fmt(lf)+" USDC"],["Receive at maturity",`<b>${fmt(recv)} USDC</b>`]].map(r=>`<tr class="${r[2]?"act-rate":""}"><td>${r[0]}</td><td>${r[1]}</td></tr>`))}
 <div class="muted"><span class="act-note">Borrowers see and take ${fmt(cr,2)}%, not ${fmt(d.rate||0,2)}%.</span> Midnight fills only at fixed price ticks, so the posted rate is the nearest tick to what you enter. Interest and the amount you receive are calculated at ${fmt(cr,2)}%. ${S.globals.lenderFee?`Lender fee ${fmt(S.globals.lenderFee)}% of interest is deducted at take.`:"No lender fee at the moment (0%)."} USDC stays in your wallet until a borrower takes the offer.</div>
 ${short?`<div class="banner warn">Wallet balance is below the offer amount — the offer shows Unfillable until USDC is deposited (Wallet menu). It is not cancelled.</div>`:""}
 <div class="f"><label>Confirm before posting <span class="req">*</span></label><div class="checks">${["I will hold this lending to maturity and claim the repayment myself after maturity.","If a borrower does not repay, the collateral is sold to repay lenders. Any shortfall is my loss.","DAP is not the counterparty to this lending and does not recommend its terms."].map((t,k)=>`<label class="chk"><input type="checkbox" class="poc" ${(d.ck||[])[k]?"checked":""} onchange="(UI.po.ck=UI.po.ck||[])[${k}]=this.checked"><span>${t}</span></label>`).join("")}</div><div class="h">All three are required.</div></div>
 
 ${errs.length?`<div class="banner bad">${errs.join(" · ")}</div>`:""}
 <div class="mf"><button class="btn" onclick="closeM()">Cancel</button><button class="btn p" ${errs.length||!d.days?"disabled":""} onclick="submitOffer()">Sign and post</button></div>`}
function submitOffer(){if([...document.querySelectorAll(".poc")].some(c=>!c.checked)){toast("Confirm all three items");return}
 const d=UI.po,m=mkt(d.mid);const id=nextOrd();const exp=new Date(TODAY.getTime()+d.days*864e5).toISOString().slice(5,10);
 (S.lps[d.mid]=S.lps[d.mid]||[]).unshift({lp:LPA.lp,order:{id,rate:chainRate(d.rate,m.mat),req:d.rate,fill:0,tot:d.amt,exp,st:"Open"},sup:0,recv:0,loss:0,st:null});
 lpEv("Offer posted",`${id} · ${mname(m)} · ${fmt(d.amt,0)} USDC · ${fmt(chainRate(d.rate,m.mat),2)}% on chain (entered ${fmt(d.rate,2)}%) · expires ${exp} · 1 tx`);closeM();toast("Offer posted — "+id);go("lp_offers")}
```
