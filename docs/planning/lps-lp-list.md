# Liquidity Providers › LP List — 목록 · 해제 (기획서 발췌, 스펙 LPS-001)

- 원본: 「Earn · Borrow Admin To-Be」 UX-admin-earn-borrow-003 v4 (2026-12-09), 화면 LPS-01 Liquidity Providers — 목록 · 등록 · 해제, 정책 12-02 · §6.6
- 이 문서는 원본 기획서에서 이 스펙의 범위만 옮긴 것이다. 기획서 본문의 화면 설명, 시뮬레이터(프로토타입)의 1단계 화면, 프로토타입 코드를 함께 옮겼다.
- 공통 문서 `docs/planning/00-common.md`는 이 기획 문서의 일부다. 스펙을 쓰거나 검토할 때 반드시 함께 읽는다. 원칙, 역할, 메뉴, 화면 주소, 토글 규칙, 승인 요청 규칙, 예시 데이터 설명, 공통 계산, 1단계 범위 규칙이 거기에 있다.
- 범위: 기획서의 "1단계 — 우선 개발"만 다룬다. 2단계 요소는 만들지 않는다.

## 이번 범위

- 요약 3칸(Approved LPs, Open offers, Lending (active))
- LP 목록 표(열 9개): 표시 이름, KYB, Wallet, Enter Gate, Open offers, Lending, Status
- [Revoke]: 영향 표시(열린 오퍼, 대여 중 금액), 사유, 승인 요청(lp_revoke), 승인 대기 표시
- [Export CSV]

이번 범위에서 빼는 것

- [+ Register LP] 모달(LPS-002)
- LP Detail 화면(마켓별 공급, 2단계)
- LP Console 로그인 계정 발급(기존 Admin 계정 관리)
- 승인 처리(APR-002)

범위 목록은 요약이다. 세부는 아래 화면 설명, 1단계 화면, 프로토타입 코드를 따른다. 셋이 서로 다르면 기획서 본문(화면 설명)을 우선하고, 차이를 스펙의 미결 질문에 올린다.

## 선행 스펙

- FND-001 공통 틀 — 화면 틀 · 메뉴 · 역할 · 공통 부품
- APR-002 Approvals › Request — 검토 · 승인 · 반려

선행 스펙은 같은 시기에 따로 작성된다. 아직 구현되지 않았으므로, 이 스펙은 선행 스펙이 맡는 부분을 다시 정의하지 않고 "선행 스펙이 제공한다"고 적는다. 공통 문서가 정한 이름(화면 키, 데이터 필드, 요청 유형, 역할)을 그대로 쓴다.

## 화면 설명 (기획서 LPS-01)

기획서 본문을 그대로 옮겼다. 같은 화면 키를 여러 스펙이 나눠 맡는 경우 이 스펙의 범위에 해당하는 부분만 적용한다. 1단계 화면에 없는 요소는 2단계다.

### A. 상단

- [+ Register LP]
  - LP 등록 모달(LPS-M1)
- 요약 카드
  - 승인 LP 수 · 열린 오퍼 수 · 대여 잔액

### B. LP 목록

- 컬럼
  - LP · 차입자에게 보이는 이름 · KYB · 대여 지갑 · Enter Gate · 열린 오퍼 · 대여 · 상태
- [By market] (2단계)
  - LP 상세(LPS-02) — 그 LP가 넣은 마켓별 공급
- [Revoke]
  - 사유 입력 → 승인
  - 승인 시 Console 새 오퍼 막음 · 차입자 노출 중단 · Enter Gate에서 제거
  - 열린 오퍼는 만료 · 취소까지 남지만 지갑이 게이트 밖이라 체결 불가 · 대여 · 수령은 계속

### 정책 · 확인 필요

- 차입자가 오퍼를 받을 때 승인 LP의 표시 이름을 보여 준다 · 해제된 LP는 표시하지 않음 · 체결 건별 상대방은 표시하지 않음(Midnight에서 특정 불가).
- 마켓 상세의 LP Supply 탭은 없앴다 — 승인 LP는 마켓별이 아니라 이 메뉴에서 관리하고, 마켓별 공급은 LP 상세(LPS-02, 2단계)에서 본다.
- LP 등록 · 해제는 Compliance Officer 승인(요청자 ≠ 승인자). LP Console 로그인 계정은 기존 Admin 계정 관리에서 발급 · 해지(이 기획 범위 밖).
- 기존 Investor Detail의 LP 플래그를 이 메뉴로 옮김.
- [결정 대기] DAP 계열사 LP 허용 — 결정 전 등록 불가.
- [확인 필요] LP 약정서(LP agreement) 양식 · 보관 위치.

## 1단계 화면 (시뮬레이터를 1단계 범위로 놓고 읽은 내용)

시뮬레이터 초기 데이터로 그린 화면의 글자와 컨트롤이다. 값은 예시 데이터(`web/data/sample.js`)에서 나온다. 기준 시각은 2026-11-17 08:00 UTC다.

표기: `H1:` 제목, `BUTTON: [글자]` 버튼(뒤의 `.btn.p` 등은 프로토타입의 class, `(disabled)`는 비활성), `SELECT#id: *선택값 / 다른 값` 선택 상자, `INPUT` 입력 칸, `LABEL:` 입력 칸 이름, `TABLE … ENDTABLE` 표, `<card>` `<filters>` `<tabs>` `<mh>`(모달 머리) `<mf>`(모달 아래 버튼 줄)는 묶음의 시작이다. 표의 `[]` 칸은 토글 컨트롤이다.

#### 화면 LPS-01 (위치: TO-BE · policy v0.1  Home / Liquidity Providers, 역할: ops)

```text
<ph>
H1: Liquidity Providers
Approved LP institutions that lend through the LP Console
BUTTON: [Export CSV] .btn
BUTTON: [+ Register LP] .btn.p
Approved LPs
2
Open offers
2
Lending (active)
USDC 3.70M
<card>
H2: LPs · 3
TABLE
| LP | Shown to borrowers as | KYB | Wallet | Enter Gate | Open offers | Lending | Status |  |
|---|---|---|---|---|---|---|---|---|
| INV-L001 · Institution A | Institution A | 2026-09-12 | 0x5c3d…71a0 | Member | 1 | 1,700,000 | Approved | Revoke |
| INV-L003 · Institution C | Institution C | 2026-10-02 | 0x0e9d…54ab | Member | 0 | 2,000,000 | Approved | Revoke |
| INV-L002 · Institution B | Not shown | 2026-09-30 | 0x51c0…aa39 | Removed | 1 | 0 | Revoked |  |
ENDTABLE
Revoke stops new offers only — open offers stay until they expire or the LP cancels, and the LP can still see its lending and claim. Register and revoke need Compliance Officer approval. LP Console login accounts are issued in the existing Admin account management.
```

## 프로토타입 코드 (동작의 근거)

시뮬레이터의 해당 함수를 그대로 옮겼다. 화면의 조건, 계산, 검증, 문구의 근거로 쓴다. 구현 방식(전역 상태 `S`, `UI`, 문자열로 만든 `onclick`)은 따르지 않는다. 레포의 구조 규칙(CLAUDE.md)을 따른다.
`AC()`가 참일 때만 보이는 부분, class `p2`가 붙은 요소, `T2`("2단계") 표시가 붙은 요소는 2단계이므로 범위 밖이다. `UI.phase==="p1"` 분기는 1단계 동작이다. `TD`("결정 따라") 표시는 결정 대기 항목이므로 미결 질문에 올린다.
공통 함수(`mkt`, `col`, `ltv`, `gradeOf`, `dday`, `mStatus`, `newReq`, `reasonModal` 등)는 공통 문서에 있다.

```js
const lpOpen=o=>!!o&&(o.st==="Open"||o.st==="Partially Filled");
function lpStat(x){const rows=Object.values(S.lps).flat().filter(z=>z.lp===x.inv+" · "+x.name);return {open:rows.filter(z=>lpOpen(z.order)).length,lent:rows.filter(z=>z.st==="Active").reduce((a,z)=>a+z.sup,0)}}
function vLps(){const pd=t=>S.requests.find(r=>r.type==="lp_revoke"&&r.payload.inv===t&&r.status==="In Review");
 return ph("Liquidity Providers","Approved LP institutions that lend through the LP Console",`<button class="btn" onclick="toast('CSV exported')">Export CSV</button><button class="btn p" onclick="registerLp()">+ Register LP</button>`)+
 `<div class="stats"><div class="stat"><div class="l">Approved LPs</div><div class="v">${S.lpList.filter(x=>x.st==="Approved").length}</div></div><div class="stat"><div class="l">Open offers</div><div class="v">${S.lpList.reduce((a,x)=>a+lpStat(x).open,0)}</div></div><div class="stat"><div class="l">Lending (active)</div><div class="v">USDC ${fmt(S.lpList.reduce((a,x)=>a+lpStat(x).lent,0)/1e6)}M</div></div></div>
 <div class="card"><h2>LPs · ${S.lpList.length}</h2>${table(["LP","Shown to borrowers as","KYB","Wallet","Enter Gate","Open offers","Lending","Status",""],S.lpList.map(x=>{const st=lpStat(x),p=pd(x.inv);return `<tr class="${x.st!=="Approved"?"":""}"><td class="b">${x.inv} · ${x.name}</td><td>${x.st==="Approved"?esc(x.show):'<span class="muted">Not shown</span>'}</td><td>${x.kyb}</td><td class="mono">${x.wallet}</td><td>${x.st==="Approved"?B("Member","ok"):B("Removed","neu")}</td><td>${st.open}</td><td>${fmt(st.lent,0)}</td><td>${B(p?"Revoke pending":x.st,x.st==="Approved"&&!p?"ok":p?"warn":"neu")}</td><td style="white-space:nowrap"><button class="btn sm p2" onclick="go('lpd',{id:'${x.inv}'})">By market${T2}</button> ${x.st==="Approved"&&!p?`<button class="btn sm" onclick="revokeLp('${x.inv}')">Revoke</button>`:""}</td></tr>`}))}
 <div class="muted">Revoke stops new offers only — open offers stay until they expire or the LP cancels, and the LP can still see its lending and claim. Register and revoke need Compliance Officer approval. LP Console login accounts are issued in the existing Admin account management.</div></div>`}
function revokeLp(inv){const x=S.lpList.find(z=>z.inv===inv);const st=lpStat(x);
 openM(()=>`<div class="mh"><h3>Revoke LP · ${x.name}</h3><button onclick="closeM()">✕</button></div><div class="banner warn">On approval: LP Console blocks new offers, the name is no longer shown to borrowers and the wallet leaves the Enter Gate. ${st.open} open offer(s) stay until expiry or cancel — fills revert once the wallet leaves the gate. Lending (${fmt(st.lent,0)} USDC) and claims are unaffected.</div>${fld("Reason",`<textarea id="lr2"></textarea>`,{req:1})}<div class="mf"><button class="btn" onclick="closeM()">Cancel</button><button class="btn p" onclick="if(!$('#lr2').value.trim()){toast('Enter a reason');return}newReq('lp_revoke','${x.inv} · ${x.name}','Revoke LP · '+$('#lr2').value,{inv:'${inv}'});closeM()">Submit for approval</button></div>`)}
```
