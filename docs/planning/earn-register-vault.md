# Earn › Register vault (Modal) (기획서 발췌, 스펙 EARN-003)

- 원본: 「Earn · Borrow Admin To-Be」 UX-admin-earn-borrow-003 v4 (2026-12-09), 화면 EARN-M1 Register vault (Modal), 정책 §4.4
- 이 문서는 원본 기획서에서 이 스펙의 범위만 옮긴 것이다. 기획서 본문의 화면 설명, 시뮬레이터(프로토타입)의 1단계 화면, 프로토타입 코드를 함께 옮겼다.
- 공통 문서 `docs/planning/00-common.md`는 이 기획 문서의 일부다. 스펙을 쓰거나 검토할 때 반드시 함께 읽는다. 원칙, 역할, 메뉴, 화면 주소, 토글 규칙, 승인 요청 규칙, 예시 데이터 설명, 공통 계산, 1단계 범위 규칙이 거기에 있다.
- 범위: 기획서의 "1단계 — 우선 개발"만 다룬다. 2단계 요소는 만들지 않는다.

## 이번 범위

- [+ Register vault] 모달: Vault address 입력, [Read from chain], 읽은 값 표시, 필수 입력, [Submit for approval]
- 주소 대조 규칙(앞 6자 일치)과 예시 주소 3개의 결과
- 제출 시 승인 요청(vault_register) 생성과 감사 기록
- 1단계 방식: 체인 값 읽기와 필수 입력만 받고, 확인은 승인자가 승인 확인 항목으로 한다

이번 범위에서 빼는 것

- 자동 확인 표(2단계)
- 승인 처리와 승인 후 Vault 목록 반영(APR-002의 applyReq)
- Vault 조건 변경(Edit, EARN-004)

범위 목록은 요약이다. 세부는 아래 화면 설명, 1단계 화면, 프로토타입 코드를 따른다. 셋이 서로 다르면 기획서 본문(화면 설명)을 우선하고, 차이를 스펙의 미결 질문에 올린다.

## 선행 스펙

- FND-001 공통 틀 — 화면 틀 · 메뉴 · 역할 · 공통 부품
- EARN-001 Earn › Vault List
- APR-002 Approvals › Request — 검토 · 승인 · 반려

선행 스펙은 같은 시기에 따로 작성된다. 아직 구현되지 않았으므로, 이 스펙은 선행 스펙이 맡는 부분을 다시 정의하지 않고 "선행 스펙이 제공한다"고 적는다. 공통 문서가 정한 이름(화면 키, 데이터 필드, 요청 유형, 역할)을 그대로 쓴다.

## 화면 설명 (기획서 EARN-M1)

기획서 본문을 그대로 옮겼다. 같은 화면 키를 여러 스펙이 나눠 맡는 경우 이 스펙의 범위에 해당하는 부분만 적용한다. 1단계 화면에 없는 요소는 2단계다.

### A. 볼트 등록 모달 (§4.4)

- Vault address *
  - 주소 입력 → 체인에서 자산 · Curator · 수수료 · 배분 마켓 · 볼트 게이트 읽기(읽기 전용)

### B. 자동 확인

- 3종
  - 예치 자산 = USDC
  - 배분 마켓이 모두 DAP 등록 마켓
  - 볼트 게이트(지분 수령 · 전송)가 등록된 DAP 볼트 게이트
  - 하나라도 실패하면 [Submit for approval] 비활성

### C. 입력 · 제출

- Display Name * · Min Deposit *
  - 고객 앱 볼트명 · 최소 예치액(E-00 · E-02)
- Expose on approval
  - 승인 즉시 노출 기본 On
- [Submit for approval]
  - Approvals › Lending 요청 생성 — 승인 확인 항목: 자동 확인 · Curator · 볼트 정책 · Min Deposit(§10)

### 정책 · 확인 필요

- 2단계: 자동 확인은 2단계. 1단계는 체인 값 읽기 + 필수 입력만 받고, 승인자가 승인 확인 항목으로 같은 조건을 직접 확인한다.
- 요청자는 자기 요청을 승인할 수 없다(§12.7).
- 볼트 변경(Display Name · Min Deposit)도 같은 요청 → 승인.
- 볼트 게이트는 볼트 등록 전에 준비한다 — DAP가 게이트 등록(MKT-M2) → 주소 · 인터페이스를 STK에 전달 → STK가 볼트에 설정 → 볼트 등록.

## 1단계 화면 (시뮬레이터를 1단계 범위로 놓고 읽은 내용)

시뮬레이터 초기 데이터로 그린 화면의 글자와 컨트롤이다. 값은 예시 데이터(`web/data/sample.js`)에서 나온다. 기준 시각은 2026-11-17 08:00 UTC다.

표기: `H1:` 제목, `BUTTON: [글자]` 버튼(뒤의 `.btn.p` 등은 프로토타입의 class, `(disabled)`는 비활성), `SELECT#id: *선택값 / 다른 값` 선택 상자, `INPUT` 입력 칸, `LABEL:` 입력 칸 이름, `TABLE … ENDTABLE` 표, `<card>` `<filters>` `<tabs>` `<mh>`(모달 머리) `<mf>`(모달 아래 버튼 줄)는 묶음의 시작이다. 표의 `[]` 칸은 토글 컨트롤이다.

#### 화면 EARN-M1 (위치: TO-BE · policy v0.1  Home / Earn / Vaults, 역할: ops)

모달:
```text
<mh>
H3: Register vault
BUTTON: [✕]
<f>
LABEL: Vault address *
INPUT#va type=text placeholder="0x…" value="0x9b2d…c7e1"
Examples: 0x9b2d… passes · 0x22ff… allocates to an unregistered market and fails · 0x33aa… has no DAP vault gate set and fails. The first 6 characters are enough.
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
function registerVault(){UI.modalKey='EARN-M1';UI.rv={addr:"0x9b2d…c7e1",read:null};openM(rvBody)}
function rvBody(){const d=UI.rv;const r=d.read;return `<div class="mh"><h3>Register vault</h3><button onclick="closeM()">✕</button></div>
 <div class="row" style="align-items:flex-end">${fld("Vault address",`<input id="va" value="${esc(d.addr)}" placeholder="0x…">`,{req:1,h:"Examples: 0x9b2d… passes · 0x22ff… allocates to an unregistered market and fails · 0x33aa… has no DAP vault gate set and fails. The first 6 characters are enough."})}<button class="btn" onclick="UI.rv.addr=$('#va').value.trim();const k=Object.keys(CHAIN).find(k=>AMATCH(k,UI.rv.addr));UI.rv.read=k?CHAIN[k]:'none';if(k)UI.rv.addr=k;render()">Read from chain</button></div>
 ${r==="none"?`<div class="banner bad">No vault found at this address.</div>`:""}
 ${r&&r!=="none"?`<div class="banner neu">Asset ${r.asset} · Curator ${r.curator} · Fee ${r.fee} · Allocations: ${r.alloc} · Share gates (receive · send): ${r.vg?esc(gname(r.vg)):"not set"}</div>
 ${acT([["Deposit asset is USDC",r.asset==="USDC"],["All allocated markets are DAP-registered",r.ok],["Share gates (receive · send) are a registered DAP vault gate",vgOk(r.vg)]].map(c=>`<tr><td>${c[0]}</td><td>${c[1]?B("Pass","ok"):B("Fail","bad")}</td></tr>`))}
 <div class="filters" style="grid-template-columns:1fr 1fr">${fld("Display Name",`<input id="vn" value="Hanwha Earn Vault III">`,{req:1})}${fld("Min Deposit (USDC)",`<input id="vm" type="number" value="10000">`,{req:1})}${fld("Expose on approval",sel("vx",["On","Off"],"On","0"))}</div>`:""}
 <div class="mf"><button class="btn" onclick="closeM()">Cancel</button><button class="btn p" ${r&&r!=="none"&&((r.ok&&vgOk(r.vg))||!AC())?"":"disabled"} onclick="if(!$('#vn').value.trim()){toast('Fill the required fields');return}newReq('vault_register',$('#vn').value,'New vault '+UI.rv.addr+' · min '+$('#vm').value,{addr:UI.rv.addr,vg:UI.rv.read.vg,name:$('#vn').value,min:+$('#vm').value,expose:$('#vx').value==='On'});closeM()">Submit for approval</button></div>`}
```
