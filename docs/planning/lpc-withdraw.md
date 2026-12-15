# LP Console › Withdraw (Modal) (기획서 발췌, 스펙 LPC-007)

- 원본: 「Earn · Borrow Admin To-Be」 UX-admin-earn-borrow-003 v4 (2026-12-09), 화면 LP-M3 LP Console — Withdraw (Modal), 정책 12-04
- 이 문서는 원본 기획서에서 이 스펙의 범위만 옮긴 것이다. 기획서 본문의 화면 설명, 시뮬레이터(프로토타입)의 1단계 화면, 프로토타입 코드를 함께 옮겼다.
- 공통 문서 `docs/planning/00-common.md`는 이 기획 문서의 일부다. 스펙을 쓰거나 검토할 때 반드시 함께 읽는다. 원칙, 역할, 메뉴, 화면 주소, 토글 규칙, 승인 요청 규칙, 예시 데이터 설명, 공통 계산, 1단계 범위 규칙이 거기에 있다.
- 범위: 기획서의 "1단계 — 우선 개발"만 다룬다. 2단계 요소는 만들지 않는다.

## 이번 범위

- [Withdraw] 모달: 잔액과 열린 오퍼 필요 금액 표시, Amount 입력과 [Max], To address 입력
- 출금 후 예상 표(Wallet balance, Needed for open offers, 부족 여부)
- 검증: 금액 범위, 주소 형식, 열린 오퍼가 체결 불가가 되는 경우의 경고
- [Sign and withdraw]: 잔액 차감, Transfers 기록, 감사 기록

이번 범위에서 빼는 것

- Wallet 화면(LPC-006)
- 서명 장치 연동(BitGo). 이 스펙은 화면의 요청과 결과 반영까지 정한다

범위 목록은 요약이다. 세부는 아래 화면 설명, 1단계 화면, 프로토타입 코드를 따른다. 셋이 서로 다르면 기획서 본문(화면 설명)을 우선하고, 차이를 스펙의 미결 질문에 올린다.

## 선행 스펙

- FND-001 공통 틀 — 화면 틀 · 메뉴 · 역할 · 공통 부품
- LPC-006 LP Console › Wallet — 잔액 · 이체 내역 · Deposit

선행 스펙은 같은 시기에 따로 작성된다. 아직 구현되지 않았으므로, 이 스펙은 선행 스펙이 맡는 부분을 다시 정의하지 않고 "선행 스펙이 제공한다"고 적는다. 공통 문서가 정한 이름(화면 키, 데이터 필드, 요청 유형, 역할)을 그대로 쓴다.

## 화면 설명 (기획서 LP-M3)

기획서 본문을 그대로 옮겼다. 같은 화면 키를 여러 스펙이 나눠 맡는 경우 이 스펙의 범위에 해당하는 부분만 적용한다. 1단계 화면에 없는 요소는 2단계다.

### A. 요약

- 지갑 USDC · 열린 오퍼에 필요한 금액 · 출금 가능 금액
  - 열린 오퍼에 필요한 금액 = 아직 받아가지 않은 잔량 합계(잠기지 않음 — 체결 시에만 출금)
  - 잔액이 그보다 작으면 경고 — 해당 오퍼는 Unfillable

### B. [Deposit]

- 입금 주소 표시
  - 네트워크 Base · 토큰 USDC · 기관 대여 지갑 주소(항상 같은 주소) · [Copy]
  - 다른 토큰 · 다른 네트워크 전송은 분실될 수 있다는 경고
  - 온체인 확정 후 잔액 반영 · 최소 금액 없음

### C. [Withdraw]

- 금액 * · 받을 주소 *
  - 금액 ≤ 지갑 잔액 · [Max]
  - 주소 형식 검사 · 대여 지갑 자기 자신은 불가
  - 출금 후 잔액 미리보기 — 열린 오퍼에 필요한 금액보다 작아지면 경고(막지는 않음, 오퍼는 Unfillable · 자동 취소 없음)
  - [Sign and withdraw] — BitGo 서명 · USDC 전송 1 Tx

### D. Transfers

- 입금 · 출금 내역
  - 시각 · 유형 · 금액 · 상대 주소 · 상태
  - 체결로 나간 금액 · 수령한 상환금은 Positions · Activity에서

### 정책 · 확인 필요

- 대여 자금은 선예치하지 않는다 — LP 지갑에 USDC가 있어야 차입자가 오퍼를 받을 수 있다(체결 시 지갑에서 출금).
- 내부 Admin은 LP 지갑 입출금을 대신하지 않는다.
- [결정 대기] 출금 주소를 사전 등록한 주소로만 제한할지(등록 · 변경은 Compliance 승인) — 지금 화면은 주소 직접 입력.
- [확인 필요] 출금 시 BitGo 정책(한도 · 추가 승인) · 가스비 부담 주체.

## 1단계 화면 (시뮬레이터를 1단계 범위로 놓고 읽은 내용)

시뮬레이터 초기 데이터로 그린 화면의 글자와 컨트롤이다. 값은 예시 데이터(`web/data/sample.js`)에서 나온다. 기준 시각은 2026-11-17 08:00 UTC다.

표기: `H1:` 제목, `BUTTON: [글자]` 버튼(뒤의 `.btn.p` 등은 프로토타입의 class, `(disabled)`는 비활성), `SELECT#id: *선택값 / 다른 값` 선택 상자, `INPUT` 입력 칸, `LABEL:` 입력 칸 이름, `TABLE … ENDTABLE` 표, `<card>` `<filters>` `<tabs>` `<mh>`(모달 머리) `<mf>`(모달 아래 버튼 줄)는 묶음의 시작이다. 표의 `[]` 칸은 토글 컨트롤이다.

#### 화면 LP-M3 (위치: LP CONSOLE · approved LP only  Institution A / Wallet, 역할: lp)

모달:
```text
<mh>
H3: Withdraw USDC
BUTTON: [✕]
Network Base
From 0x5c3d…71a0
Wallet balance 420,000 USDC
Needed for open offers 300,000 USDC
<filters>
<f>
LABEL: Amount (USDC) *
INPUT type=number placeholder="" value="10000"
BUTTON: [Max] .btn
<f>
LABEL: To address *
INPUT type=text placeholder="" value="0x8f2A6c11D4b9E07a35C8f0B2619dE74a0c3B55e1"
Receives USDC on Base. Check the address — a transfer cannot be reversed.
TABLE
| After this withdrawal | Value |
|---|---|
| Wallet balance | 410,000.00 USDC |
| Needed for open offers | 300,000.00 USDC |
ENDTABLE
<mf>
BUTTON: [Cancel] .btn
BUTTON: [Sign and withdraw] .btn.p
```

모달 뒤의 화면은 생략한다(해당 화면 스펙의 덤프 참고).

## 프로토타입 코드 (동작의 근거)

시뮬레이터의 해당 함수를 그대로 옮겼다. 화면의 조건, 계산, 검증, 문구의 근거로 쓴다. 구현 방식(전역 상태 `S`, `UI`, 문자열로 만든 `onclick`)은 따르지 않는다. 레포의 구조 규칙(CLAUDE.md)을 따른다.
`AC()`가 참일 때만 보이는 부분, class `p2`가 붙은 요소, `T2`("2단계") 표시가 붙은 요소는 2단계이므로 범위 밖이다. `UI.phase==="p1"` 분기는 1단계 동작이다. `TD`("결정 따라") 표시는 결정 대기 항목이므로 미결 질문에 올린다.
공통 함수(`mkt`, `col`, `ltv`, `gradeOf`, `dday`, `mStatus`, `newReq`, `reasonModal` 등)는 공통 문서에 있다.

```js
const lpUnf=()=>myLp().filter(x=>lpOpen(x.order)).reduce((a,x)=>a+x.order.tot-x.order.fill,0);
function lpWithdraw(){UI.modalKey="LP-05";UI.wd={amt:10000,to:"0x8f2A6c11D4b9E07a35C8f0B2619dE74a0c3B55e1"};openM(wdBody)}
function wdBody(){const d=UI.wd;const unf=lpUnf();const left=S.lpBal-(d.amt||0);const errs=[];
 if(!(d.amt>0))errs.push("Enter an amount");else if(d.amt>S.lpBal)errs.push(`Amount is above the wallet balance ${fmt(S.lpBal,0)} USDC`);
 if(!/^0x[0-9a-fA-F]{40}$/.test(d.to))errs.push("Enter a valid address (0x + 40 characters)");else if(d.to.toLowerCase()===LPW.full.toLowerCase())errs.push("This is the lending wallet itself");
 return `<div class="mh"><h3>Withdraw USDC</h3><button onclick="closeM()">✕</button></div>
 <div class="kv"><div><span>Network</span><b>${LPW.net}</b></div><div><span>From</span>${LPA.wallet}</div><div><span>Wallet balance</span>${fmt(S.lpBal,0)} USDC</div><div><span>Needed for open offers</span>${fmt(unf,0)} USDC</div></div>
 <div class="filters" style="grid-template-columns:1fr">${fld("Amount (USDC)",`<div class="row" style="justify-content:flex-start"><input type="number" value="${d.amt}" style="flex:1" onchange="UI.wd.amt=+this.value;render()"><button class="btn" onclick="UI.wd.amt=S.lpBal;render()">Max</button></div>`,{req:1})}${fld("To address",`<input class="mono" value="${esc(d.to)}" onchange="UI.wd.to=this.value.trim();render()">`,{req:1,h:`Receives ${LPW.tok} on ${LPW.net}. Check the address — a transfer cannot be reversed.`})}</div>
 ${table(["After this withdrawal","Value"],[["Wallet balance",fmt(Math.max(left,0))+" USDC"],["Needed for open offers",fmt(unf)+" USDC"]].map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`))}
 ${!errs.length&&left<unf?`<div class="banner warn">After this withdrawal the balance is below what open offers still need. Those offers will show Unfillable and cannot be taken until USDC is deposited. They are not cancelled.</div>`:""}
 ${errs.length?`<div class="banner bad">${errs.join(" · ")}</div>`:""}
 <div class="mf"><button class="btn" onclick="closeM()">Cancel</button><button class="btn p" ${errs.length?"disabled":""} onclick="doWithdraw()">Sign and withdraw</button></div>`}
function doWithdraw(){const d=UI.wd;S.lpBal-=d.amt;const cp=d.to.slice(0,6)+"…"+d.to.slice(-4);S.lpXfer.unshift({at:now(),t:"Withdrawal",amt:d.amt,cp,st:"Confirmed"});lpEv("Withdrawal",`${fmt(d.amt)} USDC to ${cp} · ${LPW.net} · 1 tx`);closeM();toast("Withdrawn "+fmt(d.amt,0)+" USDC")}
```
