# Borrow › Position Detail (기획서 발췌, 스펙 BRW-004)

- 원본: 「Earn · Borrow Admin To-Be」 UX-admin-earn-borrow-003 v4 (2026-12-09), 화면 BRW-02 Position Detail, 정책 §5.5
- 이 문서는 원본 기획서에서 이 스펙의 범위만 옮긴 것이다. 기획서 본문의 화면 설명, 시뮬레이터(프로토타입)의 1단계 화면, 프로토타입 코드를 함께 옮겼다.
- 공통 문서 `docs/planning/00-common.md`는 이 기획 문서의 일부다. 스펙을 쓰거나 검토할 때 반드시 함께 읽는다. 원칙, 역할, 메뉴, 화면 주소, 토글 규칙, 승인 요청 규칙, 예시 데이터 설명, 공통 계산, 1단계 범위 규칙이 거기에 있다.
- 범위: 기획서의 "1단계 — 우선 개발"만 다룬다. 2단계 요소는 만들지 않는다.

## 이번 범위

- 머리: Position ID, Status · Grade · Hold 배지, 투자자 · 마켓 · 만기 · 개설 시각
- 상태 배너: Grade, LTV, 마지막 알림, 청산가, Max Borrow LTV로 돌아가는 데 필요한 상환액과 추가 담보
- Overview 탭: Position 카드와 LTV 게이지
- History 탭: 사건 시간선 표(Time, Source, Event, Detail)
- [Resend notice]: 표시 조건, 사유 입력, 기록

이번 범위에서 빼는 것

- Orders 탭, Open orders 카드(차입자 주문이 없으므로 두지 않음)
- 상환 · 담보 추가 등 고객 지시 대행(원칙 3)

범위 목록은 요약이다. 세부는 아래 화면 설명, 1단계 화면, 프로토타입 코드를 따른다. 셋이 서로 다르면 기획서 본문(화면 설명)을 우선하고, 차이를 스펙의 미결 질문에 올린다.

## 선행 스펙

- FND-001 공통 틀 — 화면 틀 · 메뉴 · 역할 · 공통 부품
- BRW-001 Borrow › Position List — All 뷰

선행 스펙은 같은 시기에 따로 작성된다. 아직 구현되지 않았으므로, 이 스펙은 선행 스펙이 맡는 부분을 다시 정의하지 않고 "선행 스펙이 제공한다"고 적는다. 공통 문서가 정한 이름(화면 키, 데이터 필드, 요청 유형, 역할)을 그대로 쓴다.

## 화면 설명 (기획서 BRW-02)

기획서 본문을 그대로 옮겼다. 같은 화면 키를 여러 스펙이 나눠 맡는 경우 이 스펙의 범위에 해당하는 부분만 적용한다. 1단계 화면에 없는 요소는 2단계다.

### A. 헤더 (§5.5)

- Status · Grade · Hold 뱃지
- [Resend notice]
  - 마지막 알림 재발송 — 사유 입력 · 감사 기록
  - 마지막 알림이 아직 유효할 때만 표시: Alert 1 · 2 = 현재 LTV가 그 단계 이상 · Liquidatable = 아직 청산 가능 · 만기 알림 = 상환할 부채가 남아 있음
  - 숨김: 알림 이력 없음 · 상환 완료 · LTV가 내려와 알림 단계 아래(Safe 등)

### B. 상태 배너

- 현재 Grade · 마지막 알림 · 청산가
  - Max Borrow LTV로 돌아가는 데 필요한 상환액 · 추가 담보 — 예시: (4,604.30 − 40% × 9,120) = 956.30

### C. Overview

- 담보 · 오라클 · 부채 · 금리 · LTV 단계
  - LTV 게이지 = 담보별 LTV 단계(Lending Settings) 위에 현재 LTV

### D. History

- History 탭
  - 한 시간선 — 개설(담보 예치 + Take)부터 담보 추가 · 추가 차입 · 상환 · 담보 인출 · 청산 · Grade 변경 · 알림 · Admin 조치까지
  - 위험 알림은 차수별 한 행 — 1차(Alert 1) · 2차(Alert 2), 발송 당시 LTV와 도달한 단계값 표시 · MVP 발송 채널은 이메일만
  - 개설은 항상 담보 예치 + Take 한 Tx(Multicall 뱃지 · Tx 해시 · 받은 금액 · 만기 상환액)
  - 이후 담보 추가 · 추가 차입(Take) · 상환 · 담보 인출은 각각 따로 — 이벤트도 한 행씩
  - 차입자 주문이 없으므로 Orders 탭 · Open orders 카드 · 체결 불가 표시 없음

### 정책 · 확인 필요

- Grade 알림은 한 단계 아래로 내려갔다 다시 오를 때만 재발송(§3.2).
- Alert 단계 변경은 고객 고지 후 기존 포지션에도 적용 — [결정 대기] 고지 기간.

## 1단계 화면 (시뮬레이터를 1단계 범위로 놓고 읽은 내용)

시뮬레이터 초기 데이터로 그린 화면의 글자와 컨트롤이다. 값은 예시 데이터(`web/data/sample.js`)에서 나온다. 기준 시각은 2026-11-17 08:00 UTC다.

표기: `H1:` 제목, `BUTTON: [글자]` 버튼(뒤의 `.btn.p` 등은 프로토타입의 class, `(disabled)`는 비활성), `SELECT#id: *선택값 / 다른 값` 선택 상자, `INPUT` 입력 칸, `LABEL:` 입력 칸 이름, `TABLE … ENDTABLE` 표, `<card>` `<filters>` `<tabs>` `<mh>`(모달 머리) `<mf>`(모달 아래 버튼 줄)는 묶음의 시작이다. 표의 `[]` 칸은 토글 컨트롤이다.

#### 화면 BRW-02 (위치: TO-BE · policy v0.1  Home / Borrow / Positions / POS-0084, 역할: ops)

```text
<ph>
BUTTON: [← Positions] .back
H1: POS-0084 Active Caution
INV-0176 · Investor A · ACRED · matures 2026-12-09 (D-22) · opened 2026-10-30 14:02
BUTTON: [Resend notice] .btn.p
Caution · LTV 50.5% · Last notice Alert 1 · 11-15 09:12 · sent · Liquidation price 8.371 USD (-8.2%) · To return to Max Borrow LTV 40%: repay 956.30 USDC or add 263 ACRED
<tabs>
BUTTON: [Overview] .tab.on
BUTTON: [History] .tab
<card>
H2: Position
Collateral 1,000 ACRED · 9,120.00 USD
Oracle price 9.120 USD
Debt at maturity 4,604.30 USDC
Rate 9.4% fixed
LTV 50.5%
Max Borrow LTV 40%
Alert 1 / Alert 2 45% / 52%
LLTV 55%
0% Max 40% Alert 1 45% Alert 2 52% LLTV 55% 70%
```

#### 화면 BRW-02:History (위치: TO-BE · policy v0.1  Home / Borrow / Positions / POS-0084, 역할: ops)

```text
<ph>
BUTTON: [← Positions] .back
H1: POS-0084 Active Caution
INV-0176 · Investor A · ACRED · matures 2026-12-09 (D-22) · opened 2026-10-30 14:02
BUTTON: [Resend notice] .btn.p
Caution · LTV 50.5% · Last notice Alert 1 · 11-15 09:12 · sent · Liquidation price 8.371 USD (-8.2%) · To return to Max Borrow LTV 40%: repay 956.30 USDC or add 263 ACRED
<tabs>
BUTTON: [Overview] .tab
BUTTON: [History] .tab.on
<card>
H2: History
TABLE
| Time | Source | Event | Detail |
|---|---|---|---|
| 11-15 09:12 | Notice | 1st alert sent · Alert 1 (email) | LTV 45.6% reached Alert 1 45% · Grade Normal → Caution |
| 11-02 16:40 | On-chain | Liquidation · before maturity · partial | Seized 40 ACRED · debt repaid 330.12 USDC · stays Active |
| 10-30 14:02 | On-chain | Supply collateral + Take Multicall · 1 tx | 1 tx 0x7be2…11d4 · 1,000 ACRED supplied · 4,557.35 USDC received · 4,604.30 USDC due at maturity · 9.4% fixed |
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
function canResend(p){if(!p.notice||p.status!=="Active"||p.debt<=0)return false;const t=p.notice.t;
 if(/^Alert \d/.test(t))return alv(p)>=+t.slice(6);if(t==="Liquidatable")return gradeOf(p)==="Liquidatable";return true}
function resendPos(id){const p=S.positions.find(x=>x.id===id);reasonModal("Resend notice",`Resend the last notice${p.notice?" ("+p.notice.t+")":""} to ${p.inv}.`,`function(rs){const p=S.positions.find(x=>x.id==='${id}');if(p.notice){p.notice.ok=true;p.notice.at=now()}(S.posEvents['${id}']=S.posEvents['${id}']||[]).unshift([now(),'Admin','Notice resent',rs]);audit('Resend notice','${id}',rs);closeM();toast('Notice resent')}`)}
function vPos(){const p=S.positions.find(x=>x.id===UI.route.id);const m=mkt(p.mkt),c=col(m.col),pr=S.price[m.col],val=p.qty*pr,l=ltv(p),gr=gradeOf(p),lp=liqPrice(p);const tab=UI.route.tab||"Overview";
 const rep=p.debt>0?Math.max(0,p.debt-c.max/100*val):0,addC=p.debt>0?Math.max(0,Math.ceil(p.debt/(c.max/100)/pr-p.qty)):0;
 let body="";
 if(tab==="Overview")body=`<div class="card"><h2>Position</h2><div class="kv"><div><span>Collateral</span>${fmt(p.qty,0)} ${m.col} · ${fmt(val)} USD</div><div><span>Oracle price</span>${fmt(pr,3)} USD${pausedNow(m.col)?" "+B("Paused · corporate action","bad"):delayCounted(m.col)?" "+B("Delayed","warn"):closedNow(m.col)?" "+B("Market closed · last price"):""}</div><div><span>Debt at maturity</span>${fmt(p.debt)} USDC</div><div><span>Rate</span>${p.rate?p.rate+"% fixed":"—"}</div>
  <div><span>LTV</span><b class="${gr==="Liquidatable"?"t-bad":gr==="Caution"?"t-warn":""}">${l?fmt(l,1)+"%":"—"}</b></div><div><span>Max Borrow LTV</span>${c.max}%</div><div><span>Alert 1 / Alert 2</span>${c.a1}% / ${c.a2}%</div><div><span>LLTV</span>${m.lltv}%</div></div>
  ${l?`<div><div class="gauge" style="--a:${c.max/70*100}%;--b:${c.a1/70*100}%;--c:${m.lltv/70*100}%"><i style="left:${Math.min(l,70)/70*100}%"></i></div><div class="gl"><span>0%</span><span>Max ${c.max}%</span><span>Alert 1 ${c.a1}%</span><span>Alert 2 ${c.a2}%</span><span>LLTV ${m.lltv}%</span><span>70%</span></div></div>`:""}</div>`;
 if(tab==="History")body=`<div class="card"><h2>History</h2>${table(["Time","Source","Event","Detail"],(S.posEvents[p.id]||[]).map(e=>`<tr><td>${e[0]}</td><td>${e[1]}</td><td>${e[2].replace(" · multicall","")}${/multicall/.test(e[2])?" "+B("Multicall · 1 tx","info"):""}</td><td>${esc(e[3])}</td></tr>`),"No events")}</div>`;
 return ph(p.id,`${p.inv} · ${p.name} · ${m.col} · matures ${m.mat} (${ddl(m.mat)}) · opened ${p.opened}`,`${canResend(p)?`<button class="btn p" onclick="resendPos('${p.id}')">Resend notice</button>`:""}`,["Positions","go('borrow')"],[B(p.status,p.status==="Active"?"ok":"neu"),gr?B(gr,GT[gr]):"",p.hold?B("Hold","bad"):""])+
 (gr?`<div class="banner ${gr==="Liquidatable"?"bad":gr==="Caution"?"warn":"neu"}">${gr} · LTV ${fmt(l,1)}% · Last notice ${p.notice?p.notice.t+" · "+p.notice.at+" · "+(p.notice.ok?"sent":"failed"):"—"} · Liquidation price ${fmt(lp,3)} USD (${fmt((lp-pr)/pr*100,1)}%)${rep>0?` · To return to Max Borrow LTV ${c.max}%: repay ${fmt(rep)} USDC or add ${fmt(addC,0)} ${m.col}`:""}</div>`:"")+tabsH(["Overview","History"],tab,"pTab")+body}
function pTab(t){UI.route.tab=t;render()}
```
