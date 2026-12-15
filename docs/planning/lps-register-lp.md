# Liquidity Providers › Register LP (Modal) (기획서 발췌, 스펙 LPS-002)

- 원본: 「Earn · Borrow Admin To-Be」 UX-admin-earn-borrow-003 v4 (2026-12-09), 화면 LPS-M1 Register LP (Modal), 정책 12-02 · §6.6
- 이 문서는 원본 기획서에서 이 스펙의 범위만 옮긴 것이다. 기획서 본문의 화면 설명, 시뮬레이터(프로토타입)의 1단계 화면, 프로토타입 코드를 함께 옮겼다.
- 공통 문서 `docs/planning/00-common.md`는 이 기획 문서의 일부다. 스펙을 쓰거나 검토할 때 반드시 함께 읽는다. 원칙, 역할, 메뉴, 화면 주소, 토글 규칙, 승인 요청 규칙, 예시 데이터 설명, 공통 계산, 1단계 범위 규칙이 거기에 있다.
- 범위: 기획서의 "1단계 — 우선 개발"만 다룬다. 2단계 요소는 만들지 않는다.

## 이번 범위

- [+ Register LP] 모달: Institution 선택, KYB · Lending wallet 표시(읽기 전용), Shown to borrowers as 입력, [Submit for approval]
- KYB 미완료 기관의 처리
- 제출 시 승인 요청(lp_register) 생성

이번 범위에서 빼는 것

- 자동 확인 표(2단계)
- 승인 처리와 승인 후 목록 반영(APR-002의 applyReq)
- 기관 온보딩(Investors 메뉴)

범위 목록은 요약이다. 세부는 아래 화면 설명, 1단계 화면, 프로토타입 코드를 따른다. 셋이 서로 다르면 기획서 본문(화면 설명)을 우선하고, 차이를 스펙의 미결 질문에 올린다.

## 선행 스펙

- FND-001 공통 틀 — 화면 틀 · 메뉴 · 역할 · 공통 부품
- LPS-001 Liquidity Providers › LP List — 목록 · 해제
- APR-002 Approvals › Request — 검토 · 승인 · 반려

선행 스펙은 같은 시기에 따로 작성된다. 아직 구현되지 않았으므로, 이 스펙은 선행 스펙이 맡는 부분을 다시 정의하지 않고 "선행 스펙이 제공한다"고 적는다. 공통 문서가 정한 이름(화면 키, 데이터 필드, 요청 유형, 역할)을 그대로 쓴다.

## 화면 설명 (기획서 LPS-M1)

기획서 본문을 그대로 옮겼다. 같은 화면 키를 여러 스펙이 나눠 맡는 경우 이 스펙의 범위에 해당하는 부분만 적용한다. 1단계 화면에 없는 요소는 2단계다.

### A. 입력

- Institution *
  - Investors에서 온보딩된 기관 투자자 선택
  - KYB · 대여 지갑(BitGo)은 투자자 기록에서 읽기 전용
- Shown to borrowers as *
  - 차입자가 오퍼를 받을 때 보이는 이름

### B. 자동 확인

- KYB 완료 · 4항목(KYC · PC 분류 · POA · AML) 완료 · 이미 LP 아님
  - 4항목은 Enter Gate 추가 조건과 같음
  - 하나라도 실패하면 승인 요청 불가

### C. 제출

- [Submit for approval]
  - Approvals › Lending — Compliance Officer
  - 승인 확인 항목: LP 약정 · KYB · 4항목 · 표시 이름

### 정책 · 확인 필요

- 2단계: 자동 확인은 2단계. 1단계는 체인 값 읽기 + 필수 입력만 받고, 승인자가 승인 확인 항목으로 같은 조건을 직접 확인한다.
- 예시: Institution D는 통과, Institution E는 POA 미완료로 실패, Institution F는 KYB 심사 중.

## 1단계 화면 (시뮬레이터를 1단계 범위로 놓고 읽은 내용)

시뮬레이터 초기 데이터로 그린 화면의 글자와 컨트롤이다. 값은 예시 데이터(`web/data/sample.js`)에서 나온다. 기준 시각은 2026-11-17 08:00 UTC다.

표기: `H1:` 제목, `BUTTON: [글자]` 버튼(뒤의 `.btn.p` 등은 프로토타입의 class, `(disabled)`는 비활성), `SELECT#id: *선택값 / 다른 값` 선택 상자, `INPUT` 입력 칸, `LABEL:` 입력 칸 이름, `TABLE … ENDTABLE` 표, `<card>` `<filters>` `<tabs>` `<mh>`(모달 머리) `<mf>`(모달 아래 버튼 줄)는 묶음의 시작이다. 표의 `[]` 칸은 토글 컨트롤이다.

#### 화면 LPS-M1 (위치: TO-BE · policy v0.1  Home / Liquidity Providers, 역할: ops)

모달:
```text
<mh>
H3: Register LP
BUTTON: [✕]
<filters>
<f>
LABEL: Institution *
SELECT: *INV-L004 · Institution D / INV-L005 · Institution E / INV-L006 · Institution F
Institutional investors onboarded in Investors
<f>
LABEL: KYB
INPUT type=text placeholder="" value="Completed · 2026-11-20"
<f>
LABEL: Lending wallet
INPUT type=text placeholder="" value="0x9ab1…3f20"
The institution's BitGo wallet from its investor record
<f>
LABEL: Shown to borrowers as *
INPUT type=text placeholder="" value="Institution D"
Display name borrowers see when they take an offer
LP Console login accounts for this institution are issued in the existing Admin account management, not here.
<mf>
BUTTON: [Cancel] .btn
BUTTON: [Submit for approval] .btn.p
```

모달 뒤의 화면은 생략한다(해당 화면 스펙의 덤프 참고).

## 프로토타입 코드 (동작의 근거)

시뮬레이터의 해당 함수를 그대로 옮겼다. 화면의 조건, 계산, 검증, 문구의 근거로 쓴다. 구현 방식(전역 상태 `S`, `UI`, 문자열로 만든 `onclick`)은 따르지 않는다. 레포의 구조 규칙(CLAUDE.md)을 따른다.
`AC()`가 참일 때만 보이는 부분, class `p2`가 붙은 요소, `T2`("2단계") 표시가 붙은 요소는 2단계이므로 범위 밖이다. `UI.phase==="p1"` 분기는 1단계 동작이다. `TD`("결정 따라") 표시는 결정 대기 항목이므로 미결 질문에 올린다.
공통 함수(`mkt`, `col`, `ltv`, `gradeOf`, `dday`, `mStatus`, `newReq`, `reasonModal` 등)는 공통 문서에 있다.

```js
function registerLp(){UI.modalKey="LPS-M1";UI.rl={i:0,show:LP_CAND[0].name};openM(rlBody)}
function rlBody(){const d=UI.rl,c=LP_CAND[d.i];const kybOk=c.kyb.startsWith("Completed");
 const ck=[["Institution KYB completed",kybOk],...FOUR.map((f,k)=>[f+" complete (needed for the Enter Gate)",c.four[k]]),["Not already an LP",!S.lpList.some(x=>x.inv===c.inv)]];const ok=(!AC()||ck.every(x=>x[1]))&&d.show.trim();
 return `<div class="mh"><h3>Register LP</h3><button onclick="closeM()">✕</button></div>
 <div class="filters" style="grid-template-columns:1fr 1fr">${fld("Institution",`<select onchange="UI.rl.i=+this.value;UI.rl.show=LP_CAND[UI.rl.i].name;render()">${LP_CAND.map((x,k)=>`<option value="${k}" ${k===d.i?"selected":""}>${x.inv} · ${x.name}</option>`).join("")}</select>`,{req:1,h:"Institutional investors onboarded in Investors"})}${fld("KYB",`<input readonly value="${c.kyb}">`)}${fld("Lending wallet",`<input readonly value="${c.wallet}">`,{h:"The institution's BitGo wallet from its investor record"})}${fld("Shown to borrowers as",`<input value="${esc(d.show)}" onchange="UI.rl.show=this.value;render()">`,{req:1,h:"Display name borrowers see when they take an offer"})}</div>
 <div class="muted">LP Console login accounts for this institution are issued in the existing Admin account management, not here.</div>
 ${acT(ck.map(x=>`<tr><td>${x[0]}</td><td>${x[1]?B("Pass","ok"):B("Fail","bad")}</td></tr>`))}
 <div class="mf"><button class="btn" onclick="closeM()">Cancel</button><button class="btn p" ${ok?"":"disabled"} onclick="const c=LP_CAND[UI.rl.i];newReq('lp_register',c.inv+' · '+c.name,'Register LP · shown as '+UI.rl.show,{inv:c.inv,name:c.name,kyb:c.kyb,wallet:c.wallet,show:UI.rl.show});closeM()">Submit for approval</button></div>`}
```
