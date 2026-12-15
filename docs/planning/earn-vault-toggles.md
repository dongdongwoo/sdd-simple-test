# Earn › Vault 토글 — New deposits · Exposed (기획서 발췌, 스펙 EARN-002)

- 원본: 「Earn · Borrow Admin To-Be」 UX-admin-earn-borrow-003 v4 (2026-12-09), 화면 EARN-01 Vault List, 정책 §4.2 – 4.4
- 이 문서는 원본 기획서에서 이 스펙의 범위만 옮긴 것이다. 기획서 본문의 화면 설명, 시뮬레이터(프로토타입)의 1단계 화면, 프로토타입 코드를 함께 옮겼다.
- 공통 문서 `docs/planning/00-common.md`는 이 기획 문서의 일부다. 스펙을 쓰거나 검토할 때 반드시 함께 읽는다. 원칙, 역할, 메뉴, 화면 주소, 토글 규칙, 승인 요청 규칙, 예시 데이터 설명, 공통 계산, 1단계 범위 규칙이 거기에 있다.
- 범위: 기획서의 "1단계 — 우선 개발"만 다룬다. 2단계 요소는 만들지 않는다.

## 이번 범위

- Vault List의 New deposits, Exposed 토글 조작
- Vault Detail 머리의 [Exposed OFF / ON], [Close to new deposits / Reopen] 버튼 조작(같은 규칙)
- 토글 규칙(정책 §2.3): 위험을 줄이는 변경은 사유 입력 후 즉시 반영, 위험을 늘리는 변경은 승인 요청(toggle_on)
- 승인 대기 중인 대상은 잠금, 동시 변경 거절
- 즉시 반영과 요청 모두 감사 기록

이번 범위에서 빼는 것

- 목록과 상세 화면의 표시(EARN-001, EARN-004)
- 승인 처리(APR-002)
- Market 토글(MKT-002)

범위 목록은 요약이다. 세부는 아래 화면 설명, 1단계 화면, 프로토타입 코드를 따른다. 셋이 서로 다르면 기획서 본문(화면 설명)을 우선하고, 차이를 스펙의 미결 질문에 올린다.

## 선행 스펙

- FND-001 공통 틀 — 화면 틀 · 메뉴 · 역할 · 공통 부품
- EARN-001 Earn › Vault List
- APR-002 Approvals › Request — 검토 · 승인 · 반려

선행 스펙은 같은 시기에 따로 작성된다. 아직 구현되지 않았으므로, 이 스펙은 선행 스펙이 맡는 부분을 다시 정의하지 않고 "선행 스펙이 제공한다"고 적는다. 공통 문서가 정한 이름(화면 키, 데이터 필드, 요청 유형, 역할)을 그대로 쓴다.

## 화면 설명 (기획서 EARN-01)

기획서 본문을 그대로 옮겼다. 같은 화면 키를 여러 스펙이 나눠 맡는 경우 이 스펙의 범위에 해당하는 부분만 적용한다. 1단계 화면에 없는 요소는 2단계다.

### A. 상단 · 요약 (§4.1 · §4.4)

- [+ Register vault]
  - 볼트 등록 모달(EARN-M1) — 주소 입력 → 체인 값 읽기 → 자동 확인 → 승인 요청
- 요약 카드
  - Total TVL · 예치자 수 · 유동성 경고 볼트 수(경고선 아래 가용 유동성)
  - 예치는 DAP를 통해서만 들어오므로(볼트 게이트 — Markets › Gates) TVL = DAP 예치액 — 따로 표시하지 않음

### B. 검색 필터 (§4.2)

- Vault ID / Name · Curator · Status · Exposed
  - Status = Active · Closed to New Deposits · Deactivated (복수 선택)

### C. Vault 목록 (§4.3 · 행 클릭 → EARN-02)

- Available Liquidity
  - 가용 유동성 · 총 예치 대비 % — 경고선(config) 아래면 강조
- Min Deposit
  - 볼트 등록 값. 고객 앱 E-00 · E-02 최소 예치액의 원본
- New Deposits · Exposed 토글
  - 끄기 = 사유 입력 후 즉시 · 켜기 = 요청 → 승인(§2.3)
  - 인출은 막지 않는다

### 정책 · 확인 필요

- 예치 · 인출은 고객 지시 — Admin 버튼 없음(전제 4).
- 고객 앱 목록 = Exposed ON · Deactivated 아님.
- 등록 뒤 Curator 변경 · 미등록 마켓 배분 시 경고 + Dashboard 처리 필요(§4.4).
- [결정 대기] 인출 가용액 초과분 처리 — 대기열 없음 vs FSRA 시연 7-B 접수 · 재시도.

## 1단계 화면 (시뮬레이터를 1단계 범위로 놓고 읽은 내용)

시뮬레이터 초기 데이터로 그린 화면의 글자와 컨트롤이다. 값은 예시 데이터(`web/data/sample.js`)에서 나온다. 기준 시각은 2026-11-17 08:00 UTC다.

표기: `H1:` 제목, `BUTTON: [글자]` 버튼(뒤의 `.btn.p` 등은 프로토타입의 class, `(disabled)`는 비활성), `SELECT#id: *선택값 / 다른 값` 선택 상자, `INPUT` 입력 칸, `LABEL:` 입력 칸 이름, `TABLE … ENDTABLE` 표, `<card>` `<filters>` `<tabs>` `<mh>`(모달 머리) `<mf>`(모달 아래 버튼 줄)는 묶음의 시작이다. 표의 `[]` 칸은 토글 컨트롤이다.

#### 화면 EARN-01 (위치: TO-BE · policy v0.1  Home / Earn / Vaults, 역할: ops)

```text
<ph>
H1: Earn — Vaults
BUTTON: [Export CSV] .btn
BUTTON: [+ Register vault] .btn.p
Total TVL
USDC 15.5M
2 vaults
Depositors
184
All via DAP (deposit gate)
Liquidity warnings
1
<card>
<filters>
<f>
LABEL: Vault ID / Name
INPUT type=text placeholder="Search vault" value=""
<f>
LABEL: Curator
SELECT#ecur: *All / Steakhouse
<f>
LABEL: Status
SELECT#est: *All / Active / Closed to New Deposits / Deactivated
<f>
LABEL: Exposed
SELECT#eex: *All / On / Off
<card>
H2: Vaults · 2
TABLE
| Vault | Curator | TVL | Available liquidity | APY | Min deposit | Depositors | New deposits | Exposed | Status |
|---|---|---|---|---|---|---|---|---|---|
| Hanwha Earn Vault VLT-001 · 0x7a3f…6a90 | Steakhouse | 12.4M | 2.30M · 18.5% | 4.35% | 10,000 | 142 | [] | [] | Active |
| Hanwha Earn Vault II VLT-002 · 0x4c1e…1e05 | Steakhouse | 3.1M | 0.25M · 8.1% | 4.10% | 10,000 | 42 | [] | [] | Active |
ENDTABLE
```

#### 화면 EARN-02:Overview (위치: TO-BE · policy v0.1  Home / Earn / Vaults / VLT-001, 역할: ops)

```text
<ph>
BUTTON: [← Vaults] .back
H1: Hanwha Earn Vault Active Exposed
VLT-001 · Curator Steakhouse · 0x7a3f…6a90 · Min deposit 10,000 USDC
BUTTON: [Export CSV] .btn
BUTTON: [Edit] .btn
BUTTON: [Exposed OFF] .btn
BUTTON: [Close to new deposits] .btn
<tabs>
BUTTON: [Overview] .tab.on
BUTTON: [Depositors] .tab
<card>
TVL USDC 12.4M
Available liquidity USDC 2.30M · 18.5%
APY 4.35%
Depositors 142
Vault gate DAP Vault Gate 01
<card>
H2: Allocation by market
TABLE
| Market | Share | Supply cap |
|---|---|---|
| ACRED · 2026-12-09 | 52% Concentration | 2.40M cap |
| BUIDL · 2027-03-09 | 31% | 4.00M cap |
| ACRED · 2027-03-09 | 11% | 1.60M cap |
| Idle | 6% | — |
ENDTABLE
```

## 프로토타입 코드 (동작의 근거)

시뮬레이터의 해당 함수를 그대로 옮겼다. 화면의 조건, 계산, 검증, 문구의 근거로 쓴다. 구현 방식(전역 상태 `S`, `UI`, 문자열로 만든 `onclick`)은 따르지 않는다. 레포의 구조 규칙(CLAUDE.md)을 따른다.
`AC()`가 참일 때만 보이는 부분, class `p2`가 붙은 요소, `T2`("2단계") 표시가 붙은 요소는 2단계이므로 범위 밖이다. `UI.phase==="p1"` 분기는 1단계 동작이다. `TD`("결정 따라") 표시는 결정 대기 항목이므로 미결 질문에 올린다.
공통 함수(`mkt`, `col`, `ltv`, `gradeOf`, `dday`, `mStatus`, `newReq`, `reasonModal` 등)는 공통 문서에 있다.

```js
const pendingFor=t=>S.requests.find(r=>r.status==="In Review"&&r.target===t);
function reasonModal(title,desc,onOk){openM(()=>`<div class="mh"><h3>${title}</h3><button onclick="closeM()">✕</button></div>
 <div class="banner warn">${desc}</div>
 ${fld("Reason code",sel("rcode",REASONS,REASONS[0],"0"),{req:1})}${fld("Memo",`<textarea id="rmemo" placeholder="Shown in the audit log"></textarea>`)}
 <div class="mf"><button class="btn" onclick="closeM()">Cancel</button><button class="btn p" onclick="(${onOk})($('#rcode').value+($('#rmemo').value?' · '+$('#rmemo').value:''))">Apply now</button></div>`)}
function vToggle(id,kind){const v=S.vaults.find(x=>x.id===id);const on=kind==="vdep"?v.newDep:v.exposed;const lbl=kind==="vdep"?"New deposits":"Exposed";
 if(on){reasonModal(kind==="vdep"?"Close to new deposits":"Exposed OFF",kind==="vdep"?`New deposits to ${v.name} stop now. Withdrawals stay open.`:`${v.name} is removed from the customer app now. Existing depositors can still view and withdraw.`,
   `function(rs){const v=S.vaults.find(x=>x.id==='${id}');${kind==="vdep"?"v.newDep=false;v.status='Closed to New Deposits'":"v.exposed=false"};audit('${lbl} OFF','${id}',rs);(S.vaultEvents['${id}']=S.vaultEvents['${id}']||[]).unshift([now(),'Admin','${lbl} OFF',rs]);closeM();toast('${lbl} OFF applied')}`)}
 else{openM(()=>`<div class="mh"><h3>${kind==="vdep"?"Reopen new deposits":"Exposed ON"}</h3><button onclick="closeM()">✕</button></div>${fld("Why it is safe to re-enable",`<textarea id="rs"></textarea>`,{req:1})}<div class="mf"><button class="btn" onclick="closeM()">Cancel</button><button class="btn p" onclick="const s=$('#rs').value.trim();if(!s){toast('Enter a reason');return}newReq('toggle_on','${id}','${v.name} · ${lbl} ON · '+s,{kind:'${kind}',id:'${id}'});closeM()">Submit for approval</button></div>`)}}
```
