# Approvals › Lending — 요청 목록 (기획서 발췌, 스펙 APR-001)

- 원본: 「Earn · Borrow Admin To-Be」 UX-admin-earn-borrow-003 v4 (2026-12-09), 화면 APR-L Approvals › Lending — 목록 · 검토, 정책 §10
- 이 문서는 원본 기획서에서 이 스펙의 범위만 옮긴 것이다. 기획서 본문의 화면 설명, 시뮬레이터(프로토타입)의 1단계 화면, 프로토타입 코드를 함께 옮겼다.
- 공통 문서 `docs/planning/00-common.md`는 이 기획 문서의 일부다. 스펙을 쓰거나 검토할 때 반드시 함께 읽는다. 원칙, 역할, 메뉴, 화면 주소, 토글 규칙, 승인 요청 규칙, 예시 데이터 설명, 공통 계산, 1단계 범위 규칙이 거기에 있다.
- 범위: 기획서의 "1단계 — 우선 개발"만 다룬다. 2단계 요소는 만들지 않는다.

## 이번 범위

- Approvals 화면의 Lending 탭과 요청 목록 표(열 8개)
- 상태 필터(In Review, Approved, Rejected, All)
- 요청 유형 13종의 표시 이름과 승인 역할
- 행을 누르면 요청 검토 화면(APR-002)으로 이동
- 내가 올린 요청 표시("Your request")

이번 범위에서 빼는 것

- 요청 검토 화면과 승인 · 반려 처리(APR-002)
- 요청을 만드는 각 화면의 동작(해당 스펙)
- Lending 외 다른 승인 탭

범위 목록은 요약이다. 세부는 아래 화면 설명, 1단계 화면, 프로토타입 코드를 따른다. 셋이 서로 다르면 기획서 본문(화면 설명)을 우선하고, 차이를 스펙의 미결 질문에 올린다.

## 선행 스펙

- FND-001 공통 틀 — 화면 틀 · 메뉴 · 역할 · 공통 부품

선행 스펙은 같은 시기에 따로 작성된다. 아직 구현되지 않았으므로, 이 스펙은 선행 스펙이 맡는 부분을 다시 정의하지 않고 "선행 스펙이 제공한다"고 적는다. 공통 문서가 정한 이름(화면 키, 데이터 필드, 요청 유형, 역할)을 그대로 쓴다.

## 화면 설명 (기획서 APR-L)

기획서 본문을 그대로 옮겼다. 같은 화면 키를 여러 스펙이 나눠 맡는 경우 이 스펙의 범위에 해당하는 부분만 적용한다. 1단계 화면에 없는 요소는 2단계다.

### A. 요청 유형

- 승인 권한 계정
  - 마켓 등록 · 재노출 · 차단 해제 · 신규 예치 재개 · 볼트 등록 · 변경 · Lending Settings 변경(LTV 단계 · 전역 값 · 대출 한도)
- Compliance Officer
  - 승인 담보 추가 · 제외 · 청산자 추가 · 해제
  - 게이트 등록 · 해제
  - LP 등록 · 해제

### B. 검토 화면

- 승인 확인 항목 전부 체크 시 [Approve] 활성
  - 요청자는 자기 요청을 승인할 수 없다(§12.7)
  - 마켓 등록 · 설정 변경은 승인 시 자동 검증 재실행
  - 반려 사유 10자 이상

## 1단계 화면 (시뮬레이터를 1단계 범위로 놓고 읽은 내용)

시뮬레이터 초기 데이터로 그린 화면의 글자와 컨트롤이다. 값은 예시 데이터(`web/data/sample.js`)에서 나온다. 기준 시각은 2026-11-17 08:00 UTC다.

표기: `H1:` 제목, `BUTTON: [글자]` 버튼(뒤의 `.btn.p` 등은 프로토타입의 class, `(disabled)`는 비활성), `SELECT#id: *선택값 / 다른 값` 선택 상자, `INPUT` 입력 칸, `LABEL:` 입력 칸 이름, `TABLE … ENDTABLE` 표, `<card>` `<filters>` `<tabs>` `<mh>`(모달 머리) `<mf>`(모달 아래 버튼 줄)는 묶음의 시작이다. 표의 `[]` 칸은 토글 컨트롤이다.

#### 화면 APR-L (위치: TO-BE · policy v0.1  Home / Approvals, 역할: ops)

```text
<ph>
H1: Approvals
Requests that need a second person
<tabs>
BUTTON: [Lending] .tab.on
<card>
H2: Lending · 1
<f>
SELECT#apf: *In Review / Approved / Rejected / All
TABLE
| Request ID | Type | Target | Key facts | Approver role | Requested by | Requested at | Status |
|---|---|---|---|---|---|---|---|
| REQ-L-0012 | Lending Settings change | ACRED LTV steps | ACRED Alert 2 52% → 50% | Approver | Ops Lee Your request | 11-17 09:20 | In Review |
ENDTABLE
```

## 프로토타입 코드 (동작의 근거)

시뮬레이터의 해당 함수를 그대로 옮겼다. 화면의 조건, 계산, 검증, 문구의 근거로 쓴다. 구현 방식(전역 상태 `S`, `UI`, 문자열로 만든 `onclick`)은 따르지 않는다. 레포의 구조 규칙(CLAUDE.md)을 따른다.
`AC()`가 참일 때만 보이는 부분, class `p2`가 붙은 요소, `T2`("2단계") 표시가 붙은 요소는 2단계이므로 범위 밖이다. `UI.phase==="p1"` 분기는 1단계 동작이다. `TD`("결정 따라") 표시는 결정 대기 항목이므로 미결 질문에 올린다.
공통 함수(`mkt`, `col`, `ltv`, `gradeOf`, `dday`, `mStatus`, `newReq`, `reasonModal` 등)는 공통 문서에 있다.

```js
const RT={
 mkt_register:{label:"Market registration",role:"appr",checks:["Auto checks pass (re-run on approval)","Maturity · at-maturity rule · LLTV match customer disclosure"]},
 toggle_on:{label:"Re-enable",role:"appr",checks:["Evidence that the block / pause reason is resolved","Customer notice need checked"]},
 vault_register:{label:"Vault registration",role:"appr",checks:["Auto checks pass","Curator and vault policy checked","Min Deposit checked"]},
 vault_change:{label:"Vault change",role:"appr",checks:["Auto checks pass","Curator and vault policy checked","Min Deposit checked"]},
 settings:{label:"Lending Settings change",role:"appr",checks:["Save check passes","Impact preview reviewed","Customer notice schedule checked"]},
 collat_add:{label:"Approved collateral add",role:"co",checks:["Issuer type and issuer checked","Oracle checked","(External) issuer terms and liquidator permission checked"]},
 collat_remove:{label:"Approved collateral remove",role:"co",checks:["Affected markets will be blocked for new borrows","Customer notice need checked"]},
 liq_add:{label:"Liquidator add",role:"co",checks:["Institution KYB completed","Designation letter names this exact address","Address can receive every approved collateral token"]},
 liq_remove:{label:"Liquidator remove",role:"co",checks:["At least one active liquidator remains","Reason checked"]},
 gate_register:{label:"Gate registration",role:"co",checks:["Gate type and list basis checked","DAP operations wallet is the gate admin"]},
 gate_remove:{label:"Gate removal",role:"co",checks:["No market depends on this gate","Reason checked"]},
 lp_register:{label:"LP registration",role:"co",checks:["LP agreement signed","KYB and the 4 KYC items complete","Display name checked"]},
 lp_revoke:{label:"LP revoke",role:"co",checks:["Open offers and lending impact checked","Reason checked"]}};
function vAppr(){const f=UI.f.ap||(UI.f.ap="In Review");const list=S.requests.filter(r=>f==="All"||r.status===f);
 return ph("Approvals","Requests that need a second person")+tabsH(["Lending"],"Lending","void")+`
 <div class="card"><div class="ch"><h2>Lending · ${list.length}</h2><div class="f" style="width:200px">${sel("apf",["In Review","Approved","Rejected","All"],f,"UI.f.ap=this.value;render()")}</div></div>
 ${table(["Request ID","Type","Target","Key facts","Approver role","Requested by","Requested at","Status"],list.map(r=>`<tr class="click" onclick="go('review',{id:'${r.id}'})"><td class="b">${r.id}</td><td>${RT[r.type].label}</td><td>${esc(r.target)}</td><td>${esc(r.summary)}</td><td>${RT[r.type].role==="co"?"Compliance Officer":"Approver"}</td><td>${ROLES[r.by].name}${r.by===S.role?` ${B("Your request","info")}`:""}</td><td>${r.at}</td><td>${B(r.status,r.status==="Approved"?"ok":r.status==="Rejected"?"bad":"warn")}</td></tr>`),"No requests")}</div>`}
```
