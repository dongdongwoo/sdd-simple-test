# Markets › Register gate (Modal) (기획서 발췌, 스펙 MKT-006)

- 원본: 「Earn · Borrow Admin To-Be」 UX-admin-earn-borrow-003 v4 (2026-12-09), 화면 MKT-M2 Register gate (Modal), 정책 §6.7
- 이 문서는 원본 기획서에서 이 스펙의 범위만 옮긴 것이다. 기획서 본문의 화면 설명, 시뮬레이터(프로토타입)의 1단계 화면, 프로토타입 코드를 함께 옮겼다.
- 공통 문서 `docs/planning/00-common.md`는 이 기획 문서의 일부다. 스펙을 쓰거나 검토할 때 반드시 함께 읽는다. 원칙, 역할, 메뉴, 화면 주소, 토글 규칙, 승인 요청 규칙, 예시 데이터 설명, 공통 계산, 1단계 범위 규칙이 거기에 있다.
- 범위: 기획서의 "1단계 — 우선 개발"만 다룬다. 2단계 요소는 만들지 않는다.
- 주의: 기획서 안에서 이 화면의 단계 표시가 서로 다르다. 플로우 지도는 1단계 목록에 넣었고, 화면별 단계 표(PHASE)는 2단계로 적었다. 이 문서는 플로우 지도를 따라 1단계로 다룬다. 스펙의 미결 질문에 올린다.

## 이번 범위

- [+ Register gate] 모달: Gate type(Enter, Liquidator, Vault), Name(유형별 기본 이름), Gate contract address, [Read from chain], [Submit for approval]
- 예시 주소의 결과
- 제출 시 승인 요청(gate_register) 생성

이번 범위에서 빼는 것

- 자동 확인 표(2단계)
- 게이트 해제(2단계)
- 승인 처리(APR-002)

범위 목록은 요약이다. 세부는 아래 화면 설명, 1단계 화면, 프로토타입 코드를 따른다. 셋이 서로 다르면 기획서 본문(화면 설명)을 우선하고, 차이를 스펙의 미결 질문에 올린다.

## 선행 스펙

- FND-001 공통 틀 — 화면 틀 · 메뉴 · 역할 · 공통 부품
- MKT-004 Markets › Gates 탭 — 게이트 목록 · 명단 조회
- APR-002 Approvals › Request — 검토 · 승인 · 반려

선행 스펙은 같은 시기에 따로 작성된다. 아직 구현되지 않았으므로, 이 스펙은 선행 스펙이 맡는 부분을 다시 정의하지 않고 "선행 스펙이 제공한다"고 적는다. 공통 문서가 정한 이름(화면 키, 데이터 필드, 요청 유형, 역할)을 그대로 쓴다.

## 화면 설명 (기획서 MKT-M2)

기획서 본문을 그대로 옮겼다. 같은 화면 키를 여러 스펙이 나눠 맡는 경우 이 스펙의 범위에 해당하는 부분만 적용한다. 1단계 화면에 없는 요소는 2단계다.

### A. 게이트 등록 모달

- Gate type * · Name * · Contract address *
  - Enter = 빌리고 빌려줄 수 있는 명단 · Liquidator = 청산자 명단 · Vault = 볼트에 예치하고 지분을 보유할 수 있는 명단
  - 주소 입력 → [Read from chain]

### B. 자동 확인 4종

- 게이트 인터페이스 · DAP 운영 지갑이 게이트 관리자 · 미등록 · 유형 일치
  - 하나라도 실패하면 승인 요청 불가

### C. 제출

- [Submit for approval]
  - Approvals › Lending — Compliance Officer
  - 승인 확인 항목: 유형 · 명단 기준 · 관리자 지갑
- Vault 유형 — 승인 뒤
  - 게이트 주소 · 인터페이스를 STK에 전달
  - STK가 볼트에 설정(Admin 밖 · 볼트 쪽 타임락)

### 정책 · 확인 필요

- 2단계: 자동 확인은 2단계. 1단계는 체인 값 읽기 + 필수 입력만 받고, 승인자가 승인 확인 항목으로 같은 조건을 직접 확인한다.
- 게이트 계약 배포는 Admin 밖(개발). Admin은 DAP가 운영하는 게이트를 등록 · 해제만 한다. 게이트를 마켓 · 볼트에 적용하는 것은 STK.
- [결정 대기] 게이트 명단을 온체인에 반영하는 주체 · 서명 지갑(운영 지갑 vs 게이트 운영자).

## 1단계 화면 (시뮬레이터를 1단계 범위로 놓고 읽은 내용)

시뮬레이터 초기 데이터로 그린 화면의 글자와 컨트롤이다. 값은 예시 데이터(`web/data/sample.js`)에서 나온다. 기준 시각은 2026-11-17 08:00 UTC다.

표기: `H1:` 제목, `BUTTON: [글자]` 버튼(뒤의 `.btn.p` 등은 프로토타입의 class, `(disabled)`는 비활성), `SELECT#id: *선택값 / 다른 값` 선택 상자, `INPUT` 입력 칸, `LABEL:` 입력 칸 이름, `TABLE … ENDTABLE` 표, `<card>` `<filters>` `<tabs>` `<mh>`(모달 머리) `<mf>`(모달 아래 버튼 줄)는 묶음의 시작이다. 표의 `[]` 칸은 토글 컨트롤이다.

#### 화면 MKT-M2 (위치: TO-BE · policy v0.1  Home / Markets, 역할: ops)

모달:
```text
<mh>
H3: Register gate
BUTTON: [✕]
DAP runs the gate contracts and their lists. STK applies them: Enter and Liquidator gates are fixed into a market when STK creates it, and a Vault gate is set on an Earn vault by STK. Register a gate here first so market and vault registration can check it.
<filters>
<f>
LABEL: Gate type *
SELECT: *Enter / Liquidator / Vault
Enter = who can borrow and lend · Liquidator = who can liquidate · Vault = who can deposit into an Earn vault and hold its shares
<f>
LABEL: Name *
INPUT type=text placeholder="" value="DAP Enter Gate 02"
<f>
LABEL: Gate contract address *
INPUT#ga type=text placeholder="" value="0xe62b…91d0"
Examples: 0xe62b… passes · 0x7f00… fails (DAP is not the gate admin) · Vault type: 0x5b80… passes
BUTTON: [Read from chain] .btn
List basis follows the type: Enter and Vault = auto-sync from the 4 KYC items · Liquidator = approval per liquidator.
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
function rgKind(k){const n=S.gates.filter(g=>g.kind===k).length+1;UI.rg.kind=k;UI.rg.read=null;UI.rg.name="DAP "+k+" Gate "+String(n).padStart(2,"0");UI.rg.addr=k==="Vault"?"0x5b80…d2f4":"0xe62b…91d0";render()}
function registerGate(){UI.modalKey="MKT-M2";UI.rg={kind:"Enter",addr:"0xe62b…91d0",name:"DAP Enter Gate 02",read:null};openM(rgBody)}
function rgBody(){const d=UI.rg;const c=d.read;const ck=c?[["Contract implements the gate interface",c.gate],["DAP operations wallet is the gate admin (can update the list)",c.admin],["Not registered yet",!gateOf(c.addr)],["Gate type matches",c.kind===d.kind]]:[];const ok=c&&(!AC()||ck.every(x=>x[1]))&&d.name.trim();
 return `<div class="mh"><h3>Register gate</h3><button onclick="closeM()">✕</button></div>
 <div class="banner neu">DAP runs the gate contracts and their lists. STK applies them: Enter and Liquidator gates are fixed into a market when STK creates it, and a Vault gate is set on an Earn vault by STK. Register a gate here first so market and vault registration can check it.</div>
 <div class="filters" style="grid-template-columns:1fr 1fr">${fld("Gate type",`<select onchange="rgKind(this.value)">${["Enter","Liquidator","Vault"].map(k=>`<option ${d.kind===k?"selected":""}>${k}</option>`).join("")}</select>`,{req:1,h:"Enter = who can borrow and lend · Liquidator = who can liquidate · Vault = who can deposit into an Earn vault and hold its shares"})}${fld("Name",`<input value="${esc(d.name)}" onchange="UI.rg.name=this.value;render()">`,{req:1})}</div>
 <div class="row" style="align-items:flex-end">${fld("Gate contract address",`<input id="ga" value="${esc(d.addr)}">`,{req:1,h:"Examples: 0xe62b… passes · 0x7f00… fails (DAP is not the gate admin) · Vault type: 0x5b80… passes"})}<button class="btn" onclick="UI.rg.addr=$('#ga').value.trim();const x=GATE_CAND.find(z=>AMATCH(z.addr,UI.rg.addr));UI.rg.read=x?Object.assign({},x):{addr:UI.rg.addr,kind:'—',gate:false,admin:false};if(x)UI.rg.addr=x.addr;render()">Read from chain</button></div>
 ${c?acT(ck.map(x=>`<tr><td>${x[0]}</td><td>${x[1]?B("Pass","ok"):B("Fail","bad")}</td></tr>`)):""}
 <div class="muted">List basis follows the type: Enter and Vault = auto-sync from the 4 KYC items · Liquidator = approval per liquidator.</div>
 ${d.kind==="Vault"?`<div class="banner neu">After approval, send the contract address and the gate interface to STK. STK sets the gate on the vault — outside the Admin, and timelocked on the vault side.</div>`:""}
 <div class="mf"><button class="btn" onclick="closeM()">Cancel</button><button class="btn p" ${ok?"":"disabled"} onclick="newReq('gate_register',UI.rg.name,'Register '+UI.rg.kind+' gate · '+UI.rg.addr,{kind:UI.rg.kind,addr:UI.rg.addr,name:UI.rg.name});closeM()">Submit for approval</button></div>`}
```
