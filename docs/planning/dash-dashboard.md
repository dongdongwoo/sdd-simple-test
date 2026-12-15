# Dashboard — Earn · Borrow · Markets 요약 (기획서 발췌, 스펙 DASH-001)

- 원본: 「Earn · Borrow Admin To-Be」 UX-admin-earn-borrow-003 v4 (2026-12-09), 화면 DASH Dashboard — Earn · Borrow cards, 정책 §9
- 이 문서는 원본 기획서에서 이 스펙의 범위만 옮긴 것이다. 기획서 본문의 화면 설명, 시뮬레이터(프로토타입)의 1단계 화면, 프로토타입 코드를 함께 옮겼다.
- 공통 문서 `docs/planning/00-common.md`는 이 기획 문서의 일부다. 스펙을 쓰거나 검토할 때 반드시 함께 읽는다. 원칙, 역할, 메뉴, 화면 주소, 토글 규칙, 승인 요청 규칙, 예시 데이터 설명, 공통 계산, 1단계 범위 규칙이 거기에 있다.
- 범위: 기획서의 "1단계 — 우선 개발"만 다룬다. 2단계 요소는 만들지 않는다.

## 이번 범위

- Dashboard 화면의 Earn, Borrow, Markets 카드 3개와 각 카드의 수치
- 카드의 [Open] 버튼으로 해당 메뉴 화면 이동
- 오라클 지연 · 정지 집계 규칙(주식 피드는 장외에 지연으로 세지 않음)

이번 범위에서 빼는 것

- Needs attention 목록(처리 필요 7유형, 2단계)
- 각 메뉴 화면의 내용

범위 목록은 요약이다. 세부는 아래 화면 설명, 1단계 화면, 프로토타입 코드를 따른다. 셋이 서로 다르면 기획서 본문(화면 설명)을 우선하고, 차이를 스펙의 미결 질문에 올린다.

## 선행 스펙

- FND-001 공통 틀 — 화면 틀 · 메뉴 · 역할 · 공통 부품

선행 스펙은 같은 시기에 따로 작성된다. 아직 구현되지 않았으므로, 이 스펙은 선행 스펙이 맡는 부분을 다시 정의하지 않고 "선행 스펙이 제공한다"고 적는다. 공통 문서가 정한 이름(화면 키, 데이터 필드, 요청 유형, 역할)을 그대로 쓴다.

## 화면 설명 (기획서 DASH)

기획서 본문을 그대로 옮겼다. 같은 화면 키를 여러 스펙이 나눠 맡는 경우 이 스펙의 범위에 해당하는 부분만 적용한다. 1단계 화면에 없는 요소는 2단계다.

### A. 요약 카드 3종

- Earn
  - TVL · 예치자 수 · 유동성 경고 볼트 수
- Borrow
  - 차입 총액 · 활성 포지션 수 · Grade별 건수 · LP 공급 총액(Active)
- Markets
  - 활성 마켓 수 · 등록 대기 · 신규 대출 차단 · 7일 안 만기 · 오라클 지연 · 정지(주식 지연은 장중만)
- [Open]
  - 각 메뉴로 이동

### B. Needs attention (2단계)

- 처리 필요 7유형
  - 만기 경과 미상환(차입)
  - 만기 경과 미수령(LP)
  - 청산 대기
  - 알림 실패(차입 포지션)
  - 오라클 지연 · 정지
  - 게이트 Out of sync
  - 볼트 Curator 변경 · 미등록 마켓 배분
- 동작
  - 0이 아니면 강조, [View]는 필터가 적용된 화면으로 이동
  - 이 목록이 들어오기 전에는 각 메뉴 화면(Borrow › Maturity · Liquidation, Markets)에서 직접 확인
  - Tx 실행 실패 · 지연은 DAP 공통 어드민에서 확인(이 기획 범위 밖)

## 1단계 화면 (시뮬레이터를 1단계 범위로 놓고 읽은 내용)

시뮬레이터 초기 데이터로 그린 화면의 글자와 컨트롤이다. 값은 예시 데이터(`web/data/sample.js`)에서 나온다. 기준 시각은 2026-11-17 08:00 UTC다.

표기: `H1:` 제목, `BUTTON: [글자]` 버튼(뒤의 `.btn.p` 등은 프로토타입의 class, `(disabled)`는 비활성), `SELECT#id: *선택값 / 다른 값` 선택 상자, `INPUT` 입력 칸, `LABEL:` 입력 칸 이름, `TABLE … ENDTABLE` 표, `<card>` `<filters>` `<tabs>` `<mh>`(모달 머리) `<mf>`(모달 아래 버튼 줄)는 묶음의 시작이다. 표의 `[]` 칸은 토글 컨트롤이다.

#### 화면 DASH (위치: TO-BE · policy v0.1  Home / Dashboard, 역할: ops)

```text
<ph>
H1: Dashboard
Earn · Borrow · Markets
<card>
H2: Earn
BUTTON: [Open] .btn.sm
TVL USDC 15.5M
Depositors 184
Liquidity warnings 1
<card>
H2: Borrow
BUTTON: [Open] .btn.sm
Borrowed USDC 42,955
Active positions 7
Grade S 3 N 0 C 3 L 1
LP supplied USDC 3,700,000
<card>
H2: Markets
BUTTON: [Open] .btn.sm
Active markets 5
Pending registration 0
New borrow blocked 1
Maturing in 7 days 1
Oracle delayed · paused 2
```

## 프로토타입 코드 (동작의 근거)

시뮬레이터의 해당 함수를 그대로 옮겼다. 화면의 조건, 계산, 검증, 문구의 근거로 쓴다. 구현 방식(전역 상태 `S`, `UI`, 문자열로 만든 `onclick`)은 따르지 않는다. 레포의 구조 규칙(CLAUDE.md)을 따른다.
`AC()`가 참일 때만 보이는 부분, class `p2`가 붙은 요소, `T2`("2단계") 표시가 붙은 요소는 2단계이므로 범위 밖이다. `UI.phase==="p1"` 분기는 1단계 동작이다. `TD`("결정 따라") 표시는 결정 대기 항목이므로 미결 질문에 올린다.
공통 함수(`mkt`, `col`, `ltv`, `gradeOf`, `dday`, `mStatus`, `newReq`, `reasonModal` 등)는 공통 문서에 있다.

```js
function vDash(){const act=S.positions.filter(p=>p.status==="Active"&&p.debt>0);const by=g=>act.filter(p=>gradeOf(p)===g).length;
 const att=attention();
 const mk=S.markets;const actM=mk.filter(m=>mStatus(m)==="Active");
 return ph("Dashboard","Earn · Borrow · Markets")+`
 <div class="two" style="grid-template-columns:repeat(3,1fr)">
  <div class="card"><div class="ch"><h2>Earn</h2><button class="btn sm" onclick="go('earn')">Open</button></div>
   <div class="kv"><div><span>TVL</span>USDC ${fmt(S.vaults.reduce((a,v)=>a+v.tvl,0),1)}M</div><div><span>Depositors</span>${S.vaults.reduce((a,v)=>a+v.dapN,0)}</div><div><span>Liquidity warnings</span>${S.vaults.filter(v=>v.avail/v.tvl<0.1).length}</div></div></div>
  <div class="card"><div class="ch"><h2>Borrow</h2><button class="btn sm" onclick="go('borrow')">Open</button></div>
   <div class="kv"><div><span>Borrowed</span>USDC ${fmt(act.reduce((a,p)=>a+p.debt,0),0)}</div><div><span>Active positions</span>${act.length}</div><div><span>Grade</span>${B("S "+by("Safe"),"ok")} ${B("N "+by("Normal"))} ${B("C "+by("Caution"),"warn")} ${B("L "+by("Liquidatable"),"bad")}</div><div><span>LP supplied</span>USDC ${fmt(Object.values(S.lps).flat().filter(l=>l.st==="Active").reduce((a,l)=>a+l.sup,0),0)}</div></div></div>
  <div class="card"><div class="ch"><h2>Markets</h2><button class="btn sm" onclick="go('markets')">Open</button></div>
   <div class="kv"><div><span>Active markets</span>${actM.length}</div><div><span>Pending registration</span>${mk.filter(m=>mStatus(m)==="Pending").length}</div><div><span>New borrow blocked</span>${actM.filter(m=>m.blocked).length}</div><div><span>Maturing in 7 days</span>${actM.filter(m=>dday(m.mat)>=0&&dday(m.mat)<=7).length}</div><div><span>Oracle delayed · paused</span>${actM.filter(m=>oracleIssue(m.col)).length}</div></div></div>
 </div>
 <div class="card p2"><h2>Needs attention${T2}</h2>${table(["Type","Count",""],att.map(([l,n,f])=>`<tr class="${n?"hl-warn":""}"><td>${l}</td><td class="b ${n?"t-warn":""}">${n}</td><td style="text-align:right">${n?`<button class="btn sm" onclick="${typeof f==="function"?f():f}">View</button>`:""}</td></tr>`))}</div>`}
```
