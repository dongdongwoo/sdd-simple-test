# Markets › Register market (Modal) (기획서 발췌, 스펙 MKT-003)

- 원본: 「Earn · Borrow Admin To-Be」 UX-admin-earn-borrow-003 v4 (2026-12-09), 화면 MKT-M1 Register market (Modal), 정책 §6.3
- 이 문서는 원본 기획서에서 이 스펙의 범위만 옮긴 것이다. 기획서 본문의 화면 설명, 시뮬레이터(프로토타입)의 1단계 화면, 프로토타입 코드를 함께 옮겼다.
- 공통 문서 `docs/planning/00-common.md`는 이 기획 문서의 일부다. 스펙을 쓰거나 검토할 때 반드시 함께 읽는다. 원칙, 역할, 메뉴, 화면 주소, 토글 규칙, 승인 요청 규칙, 예시 데이터 설명, 공통 계산, 1단계 범위 규칙이 거기에 있다.
- 범위: 기획서의 "1단계 — 우선 개발"만 다룬다. 2단계 요소는 만들지 않는다.

## 이번 범위

- [+ Register market] 모달: Market ID 입력, [Read from chain], 읽은 온체인 조건 표시, [Submit for approval]
- 입력한 ID와 미등록 마켓의 대조 규칙, 예시 ID 2개의 결과
- 제출 시 승인 요청(mkt_register) 생성, 마켓 상태가 목록에서 Pending으로 보임
- 1단계 방식: 체인 값 읽기와 필수 입력만, 확인은 승인자가 승인 확인 항목으로 한다

이번 범위에서 빼는 것

- 자동 검증 5종 표(2단계)
- 승인 처리와 승인 후 Active · Exposed ON 반영(APR-002의 applyReq)
- 마켓 조건 수정(조건은 조회만)

범위 목록은 요약이다. 세부는 아래 화면 설명, 1단계 화면, 프로토타입 코드를 따른다. 셋이 서로 다르면 기획서 본문(화면 설명)을 우선하고, 차이를 스펙의 미결 질문에 올린다.

## 선행 스펙

- FND-001 공통 틀 — 화면 틀 · 메뉴 · 역할 · 공통 부품
- MKT-001 Markets › Market List — Markets 탭
- APR-002 Approvals › Request — 검토 · 승인 · 반려

선행 스펙은 같은 시기에 따로 작성된다. 아직 구현되지 않았으므로, 이 스펙은 선행 스펙이 맡는 부분을 다시 정의하지 않고 "선행 스펙이 제공한다"고 적는다. 공통 문서가 정한 이름(화면 키, 데이터 필드, 요청 유형, 역할)을 그대로 쓴다.

## 화면 설명 (기획서 MKT-M1)

기획서 본문을 그대로 옮겼다. 같은 화면 키를 여러 스펙이 나눠 맡는 경우 이 스펙의 범위에 해당하는 부분만 적용한다. 1단계 화면에 없는 요소는 2단계다.

### A. 마켓 등록 모달 (§6.3)

- Market ID *
  - STK가 보낸 Market ID 입력 → [Read from chain]
  - 미등록 마켓 자동 감지 · 선택 목록 없음

### B. 온체인 조건 (읽기 전용)

- 대출 토큰 · 담보 · LLTV · 청산 인센티브 · 오라클 · 만기 · 만기 처리 규칙 · 게이트

### D. 자동 검증 5종

- 대출 토큰(USDC) · 등록된 DAP 게이트(Enter · Liquidator) · 승인 담보 · 오라클(장중 기준 · Paused 아님) · LTV 단계
  - 하나라도 실패하면 승인 요청 불가
  - 승인 시 재실행

### E. 제출

- [Submit for approval]
  - Approvals › Lending — 승인 확인 항목: 자동 검증 · 고객 공시 일치(§10)
  - 승인 = Active · Exposed ON

### 정책 · 확인 필요

- 2단계: 자동 확인은 2단계. 1단계는 체인 값 읽기 + 필수 입력만 받고, 승인자가 승인 확인 항목으로 같은 조건을 직접 확인한다.
- DAP는 마켓 조건을 정하지 않는다 — 등록 · 노출 여부만 승인(전제 2).
- 등록은 DAP 쪽 기록이라 온체인 Tx 없음.

## 1단계 화면 (시뮬레이터를 1단계 범위로 놓고 읽은 내용)

시뮬레이터 초기 데이터로 그린 화면의 글자와 컨트롤이다. 값은 예시 데이터(`web/data/sample.js`)에서 나온다. 기준 시각은 2026-11-17 08:00 UTC다.

표기: `H1:` 제목, `BUTTON: [글자]` 버튼(뒤의 `.btn.p` 등은 프로토타입의 class, `(disabled)`는 비활성), `SELECT#id: *선택값 / 다른 값` 선택 상자, `INPUT` 입력 칸, `LABEL:` 입력 칸 이름, `TABLE … ENDTABLE` 표, `<card>` `<filters>` `<tabs>` `<mh>`(모달 머리) `<mf>`(모달 아래 버튼 줄)는 묶음의 시작이다. 표의 `[]` 칸은 토글 컨트롤이다.

#### 화면 MKT-M1 (위치: TO-BE · policy v0.1  Home / Markets, 역할: ops)

모달:
```text
<mh>
H3: Register market
BUTTON: [✕]
Markets are created on-chain by the Market Risk Manager (STK). Enter the Market ID they sent. There is no automatic detection.
<f>
LABEL: Market ID *
INPUT#mid type=text placeholder="0x…" value="0x9a0b…cc12"
Examples: 0x9a0b… passes · 0x4e2c… fails (not the DAP gate, Alert 2 52% ≥ LLTV 50%)
BUTTON: [Read from chain] .btn
<mf>
BUTTON: [Cancel] .btn
BUTTON: [Submit for approval] (disabled) .btn.p
```

모달 뒤의 화면은 생략한다(해당 화면 스펙의 덤프 참고).

## 프로토타입 코드 (동작의 근거)

시뮬레이터의 해당 함수를 그대로 옮겼다. 화면의 조건, 계산, 검증, 문구의 근거로 쓴다. 구현 방식(전역 상태 `S`, `UI`, 문자열로 만든 `onclick`)은 따르지 않는다. 레포의 구조 규칙(CLAUDE.md)을 따른다.
`AC()`가 참일 때만 보이는 부분, class `p2`가 붙은 요소, `T2`("2단계") 표시가 붙은 요소는 2단계이므로 범위 밖이다. `UI.phase==="p1"` 분기는 1단계 동작이다. `TD`("결정 따라") 표시는 결정 대기 항목이므로 미결 질문에 올린다.
공통 함수(`mkt`, `col`, `ltv`, `gradeOf`, `dday`, `mStatus`, `newReq`, `reasonModal` 등)는 공통 문서에 있다.

```js
const AMATCH=(a,b)=>String(a).slice(0,6).toLowerCase()===String(b).trim().slice(0,6).toLowerCase();
function mktChecks(m){const c=col(m.col);return [["Loan token is USDC",true],[`Enter · Liquidator gates are registered DAP gates (${gname(mEG(m))} · ${gname(mLG(m))})`,gateReg(mEG(m))&&gateReg(mLG(m))],[`Collateral is approved (${m.col})`,!!c&&c.status==="Approved"],[pausedNow(m.col)?"Oracle responding — feed paused (corporate action multiplier update)":closedNow(m.col)?"Oracle responding — market closed, judged on last market-hours update":"Oracle responding",!oracleIssue(m.col)],[c?`${m.col} steps ${c.max}% < ${c.a1}% < ${c.a2}% < LLTV ${m.lltv}%`:"LTV steps",!!c&&c.max<c.a1&&c.a1<c.a2&&c.a2<m.lltv]]}
function registerMarket(){UI.modalKey='MKT-M1';UI.rm={addr:"0x9a0b…cc12",id:null};openM(rmBody)}
function rmBody(){const m=UI.rm.id?mkt(UI.rm.id):null;const ac=m?mktChecks(m):[];const ok=m&&(!AC()||ac.every(c=>c[1]));
 return `<div class="mh"><h3>Register market</h3><button onclick="closeM()">✕</button></div>
 <div class="banner neu">Markets are created on-chain by the Market Risk Manager (STK). Enter the Market ID they sent. There is no automatic detection.</div>
 <div class="row" style="align-items:flex-end">${fld("Market ID",`<input id="mid" value="${esc(UI.rm.addr)}" placeholder="0x…">`,{req:1,h:"Examples: 0x9a0b… passes · 0x4e2c… fails (not the DAP gate, Alert 2 52% ≥ LLTV 50%)"})}<button class="btn" onclick="UI.rm.addr=$('#mid').value.trim();const x=S.markets.find(z=>AMATCH(z.addr,UI.rm.addr)&&z.status==='Unregistered');if(x)UI.rm.addr=x.addr;UI.rm.id=x?x.id:null;UI.rm.nf=!x;render()">Read from chain</button></div>
 ${UI.rm.nf?`<div class="banner bad">No unregistered market with this ID.</div>`:""}
 ${m?`${table(["On-chain term","Value"],[["Loan token · Collateral","USDC · "+m.col],["LLTV · Liquidation incentive",m.lltv+"% · "+m.inc+"%"],["Maturity · At maturity",m.mat+" 00:00 UTC · unpaid debt can be liquidated in full, regardless of LTV"],["Enter gate · Liquidator gate",gname(mEG(m))+" · "+gname(mLG(m))]].map(x=>`<tr><td>${x[0]}</td><td>${x[1]}</td></tr>`))}
 ${acT(ac.map(c=>`<tr><td>${c[0]}</td><td>${c[1]?B("Pass","ok"):B("Fail","bad")}</td></tr>`))}`:""}
 <div class="mf"><button class="btn" onclick="closeM()">Cancel</button><button class="btn p" ${ok?"":"disabled"} onclick="newReq('mkt_register','${m?m.id:""}','${m?mname(m):""} · LLTV ${m?m.lltv:""}%',{id:'${m?m.id:""}'});closeM()">Submit for approval</button></div>`}
```
