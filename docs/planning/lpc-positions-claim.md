# LP Console › Positions · Claim (기획서 발췌, 스펙 LPC-005)

- 원본: 「Earn · Borrow Admin To-Be」 UX-admin-earn-borrow-003 v4 (2026-12-09), 화면 LP-03 LP Console — Positions · Claim, 정책 서비스 기획 L-05
- 이 문서는 원본 기획서에서 이 스펙의 범위만 옮긴 것이다. 기획서 본문의 화면 설명, 시뮬레이터(프로토타입)의 1단계 화면, 프로토타입 코드를 함께 옮겼다.
- 공통 문서 `docs/planning/00-common.md`는 이 기획 문서의 일부다. 스펙을 쓰거나 검토할 때 반드시 함께 읽는다. 원칙, 역할, 메뉴, 화면 주소, 토글 규칙, 승인 요청 규칙, 예시 데이터 설명, 공통 계산, 1단계 범위 규칙이 거기에 있다.
- 범위: 기획서의 "1단계 — 우선 개발"만 다룬다. 2단계 요소는 만들지 않는다.

## 이번 범위

- Claimable 표(만기가 지난 마켓별): Lent, Claimable, Loss, [Claim]
- [Claim all]: 여러 마켓을 한 번에(전부 성공하거나 전부 실패)
- Active 표(마켓별): Lent, Receive at maturity, Early exit 불가 표시
- Closed 표
- Claim 확인 모달, 지갑 잔액 반영, 기록

이번 범위에서 빼는 것

- 차입자 · 담보 · 포지션 단위 표시(마켓 단위 풀이라 보이지 않음)
- 요약 4칸(LPC-001)

범위 목록은 요약이다. 세부는 아래 화면 설명, 1단계 화면, 프로토타입 코드를 따른다. 셋이 서로 다르면 기획서 본문(화면 설명)을 우선하고, 차이를 스펙의 미결 질문에 올린다.

## 선행 스펙

- FND-001 공통 틀 — 화면 틀 · 메뉴 · 역할 · 공통 부품
- LPC-001 LP Console › Home — 요약

선행 스펙은 같은 시기에 따로 작성된다. 아직 구현되지 않았으므로, 이 스펙은 선행 스펙이 맡는 부분을 다시 정의하지 않고 "선행 스펙이 제공한다"고 적는다. 공통 문서가 정한 이름(화면 키, 데이터 필드, 요청 유형, 역할)을 그대로 쓴다.

## 화면 설명 (기획서 LP-03)

기획서 본문을 그대로 옮겼다. 같은 화면 키를 여러 스펙이 나눠 맡는 경우 이 스펙의 범위에 해당하는 부분만 적용한다. 1단계 화면에 없는 요소는 2단계다.

### A. Claimable

- 마켓별 행 · 합계
  - [Claim] 마켓 1개 · [Claim all] = multicall 1 Tx(전부 성공 또는 전부 취소)
  - 자동 입금 아님 · 마켓 풀에서 선착순

### B. Active

- 마켓(만기) 1행 · 만기 순
  - 원금 · 만기 수령 예정 · 만기 전 회수 없음

### C. Closed

- 수령 완료 · 손실
  - 청산 부족분은 마켓 LP 전체에 비례 반영(loss factor) → Loss

### 정책 · 확인 필요

- 차입자 · 담보 등급 · 포지션은 보이지 않는다 — LP 대여는 마켓 풀 단위.
- 수령 가능 금액이 남아 있으면 주 1회 리마인드 이메일.
- 고객 앱 L-05(내 대여)를 옮김.

## 1단계 화면 (시뮬레이터를 1단계 범위로 놓고 읽은 내용)

시뮬레이터 초기 데이터로 그린 화면의 글자와 컨트롤이다. 값은 예시 데이터(`web/data/sample.js`)에서 나온다. 기준 시각은 2026-11-17 08:00 UTC다.

표기: `H1:` 제목, `BUTTON: [글자]` 버튼(뒤의 `.btn.p` 등은 프로토타입의 class, `(disabled)`는 비활성), `SELECT#id: *선택값 / 다른 값` 선택 상자, `INPUT` 입력 칸, `LABEL:` 입력 칸 이름, `TABLE … ENDTABLE` 표, `<card>` `<filters>` `<tabs>` `<mh>`(모달 머리) `<mf>`(모달 아래 버튼 줄)는 묶음의 시작이다. 표의 `[]` 칸은 토글 컨트롤이다.

#### 화면 LP-03 (위치: LP CONSOLE · approved LP only  Institution A / Positions, 역할: lp)

```text
<ph>
H1: Positions
Institution A · taken offers, by market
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
H2: Claimable · 1
TABLE
| Market | Matured | Lent | Claimable | Loss |  |
|---|---|---|---|---|---|
| ACRED · 2026-10-31 | 2026-10-31 · D+17 | 300,000.00 | 302,450.00 | 0.00 | Claim |
ENDTABLE
Repayment is not paid out automatically. Claim withdraws from the market pool to your wallet — first come, first served. Claim all is one multicall transaction: all succeed or none.
<card>
H2: Active · 1 market(s)
TABLE
| Market | Maturity | Lent | Receive at maturity | Early exit |
|---|---|---|---|---|
| ACRED · 2026-12-09 | 2026-12-09 · D-22 | 1,700,000.00 | 1,717,920.00 | Not available |
ENDTABLE
Lending is pooled per market, so no borrower, collateral grade or position is shown. If a collateral sale falls short, the loss is shared by all lenders in the market and shown as Loss.
<card>
H2: Closed · 0
TABLE
| Market | Matured | Lent | Claimed | Loss |
|---|---|---|---|---|
| None |
ENDTABLE
```

## 프로토타입 코드 (동작의 근거)

시뮬레이터의 해당 함수를 그대로 옮겼다. 화면의 조건, 계산, 검증, 문구의 근거로 쓴다. 구현 방식(전역 상태 `S`, `UI`, 문자열로 만든 `onclick`)은 따르지 않는다. 레포의 구조 규칙(CLAUDE.md)을 따른다.
`AC()`가 참일 때만 보이는 부분, class `p2`가 붙은 요소, `T2`("2단계") 표시가 붙은 요소는 2단계이므로 범위 밖이다. `UI.phase==="p1"` 분기는 1단계 동작이다. `TD`("결정 따라") 표시는 결정 대기 항목이므로 미결 질문에 올린다.
공통 함수(`mkt`, `col`, `ltv`, `gradeOf`, `dday`, `mStatus`, `newReq`, `reasonModal` 등)는 공통 문서에 있다.

```js
function lpGroups(st){const g={};myLp().filter(x=>x.st===st).forEach(x=>{const k=x.mid;g[k]=g[k]||{mid:k,sup:0,recv:0,loss:0};g[k].sup+=x.sup;g[k].recv+=x.recv;g[k].loss+=x.loss});return Object.values(g).sort((a,b)=>mkt(a.mid).mat.localeCompare(mkt(b.mid).mat))}
function vLpLending(){const act=lpGroups("Active"),cl=lpGroups("Matured"),done=lpGroups("Repaid");
 return ph("Positions",`${LPA.name} · taken offers, by market`)+lpStats()+
 `<div class="card"><div class="ch"><h2>Claimable · ${cl.length}</h2>${cl.length>1?`<button class="btn p" onclick="claim('ALL')">Claim all · ${fmt(cl.reduce((a,g)=>a+g.recv,0))} USDC</button>`:""}</div>
 ${table(["Market","Matured","Lent","Claimable","Loss",""],cl.map(g=>{const m=mkt(g.mid);return `<tr class="hl-warn"><td class="b">${mname(m)}</td><td>${m.mat} · ${ddl(m.mat)}</td><td>${fmt(g.sup)}</td><td class="b">${fmt(g.recv)}</td><td>${fmt(g.loss)}</td><td><button class="btn sm p" onclick="claim('${g.mid}')">Claim</button></td></tr>`}),"Nothing to claim")}
 <div class="muted">Repayment is not paid out automatically. Claim withdraws from the market pool to your wallet — first come, first served. Claim all is one multicall transaction: all succeed or none.</div></div>
 <div class="card"><h2>Active · ${act.length} market(s)</h2>${table(["Market","Maturity","Lent","Receive at maturity","Early exit"],act.map(g=>{const m=mkt(g.mid);return `<tr><td class="b">${mname(m)}</td><td>${m.mat} · ${ddl(m.mat)}</td><td>${fmt(g.sup)}</td><td>${fmt(g.recv)}</td><td class="muted">Not available</td></tr>`}),"No active lending")}
 <div class="muted">Lending is pooled per market, so no borrower, collateral grade or position is shown. If a collateral sale falls short, the loss is shared by all lenders in the market and shown as Loss.</div></div>
 <div class="card"><h2>Closed · ${done.length}</h2>${table(["Market","Matured","Lent","Claimed","Loss"],done.map(g=>{const m=mkt(g.mid);return `<tr><td>${mname(m)}</td><td>${m.mat}</td><td>${fmt(g.sup)}</td><td>${fmt(g.recv)}</td><td>${fmt(g.loss)}</td></tr>`}),"None")}</div>`}
function claim(w){const rows=myLp().filter(x=>x.st==="Matured"&&(w==="ALL"||x.mid===w));const amt=rows.reduce((a,x)=>a+x.recv,0);const ms=[...new Set(rows.map(x=>x.mid))];UI.modalKey="LP-03";
 openM(()=>`<div class="mh"><h3>Claim repayment</h3><button onclick="closeM()">✕</button></div>${table(["Market","Amount"],ms.map(mid=>`<tr><td>${mname(mkt(mid))}</td><td>${fmt(rows.filter(x=>x.mid===mid).reduce((a,x)=>a+x.recv,0))} USDC</td></tr>`))}<div class="kv"><div><span>To wallet</span>${LPA.wallet}</div><div><span>Total</span><b>${fmt(amt)} USDC</b></div><div><span>Transactions</span>${ms.length>1?"1 · multicall, all or nothing":"1"}</div></div><div class="mf"><button class="btn" onclick="closeM()">Cancel</button><button class="btn p" onclick="doClaim('${w}')">Sign and claim</button></div>`)}
function doClaim(w){const rows=[];Object.entries(S.lps).forEach(([mid,l])=>l.forEach(x=>{if(x.lp===LPA.lp&&x.st==="Matured"&&(w==="ALL"||mid===w)){x.st="Repaid";rows.push([mid,x])}}));const amt=rows.reduce((a,r)=>a+r[1].recv,0);S.lpBal+=amt;
 lpEv("Repayment claimed",`${[...new Set(rows.map(r=>mname(mkt(r[0]))))].join(", ")} · ${fmt(amt)} USDC${rows.length>1?" · multicall":""} · 1 tx`);closeM();toast("Claimed "+fmt(amt)+" USDC")}
/* ---- LP Console · Wallet ---- */
```
