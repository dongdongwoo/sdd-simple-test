# Markets › Market List — Markets 탭 (기획서 발췌, 스펙 MKT-001)

- 원본: 「Earn · Borrow Admin To-Be」 UX-admin-earn-borrow-003 v4 (2026-12-09), 화면 MKT-01 Market List, 정책 §6.1 – 6.2
- 이 문서는 원본 기획서에서 이 스펙의 범위만 옮긴 것이다. 기획서 본문의 화면 설명, 시뮬레이터(프로토타입)의 1단계 화면, 프로토타입 코드를 함께 옮겼다.
- 공통 문서 `docs/planning/00-common.md`는 이 기획 문서의 일부다. 스펙을 쓰거나 검토할 때 반드시 함께 읽는다. 원칙, 역할, 메뉴, 화면 주소, 토글 규칙, 승인 요청 규칙, 예시 데이터 설명, 공통 계산, 1단계 범위 규칙이 거기에 있다.
- 범위: 기획서의 "1단계 — 우선 개발"만 다룬다. 2단계 요소는 만들지 않는다.

## 이번 범위

- 탭 2개(Markets, Gates) 중 Markets 탭
- 검색 필터 5개(Market ID, Collateral, Status, Exposed, New Borrow Blocked)
- 마켓 목록 표(열 10개)와 표시 규칙(상태 판정, 오라클 배지, 행 강조)
- New Borrow Blocked, Exposed 열은 현재 값만 표시
- 행을 누르면 Market Detail(MKT-007)로 이동

이번 범위에서 빼는 것

- 토글 조작(MKT-002)
- [+ Register market] 모달 내용(MKT-003)
- Gates 탭(MKT-004)

범위 목록은 요약이다. 세부는 아래 화면 설명, 1단계 화면, 프로토타입 코드를 따른다. 셋이 서로 다르면 기획서 본문(화면 설명)을 우선하고, 차이를 스펙의 미결 질문에 올린다.

## 선행 스펙

- FND-001 공통 틀 — 화면 틀 · 메뉴 · 역할 · 공통 부품

선행 스펙은 같은 시기에 따로 작성된다. 아직 구현되지 않았으므로, 이 스펙은 선행 스펙이 맡는 부분을 다시 정의하지 않고 "선행 스펙이 제공한다"고 적는다. 공통 문서가 정한 이름(화면 키, 데이터 필드, 요청 유형, 역할)을 그대로 쓴다.

## 화면 설명 (기획서 MKT-01)

기획서 본문을 그대로 옮겼다. 같은 화면 키를 여러 스펙이 나눠 맡는 경우 이 스펙의 범위에 해당하는 부분만 적용한다. 1단계 화면에 없는 요소는 2단계다.

### A. 상단 (§6.1)

- [+ Register market]
  - 마켓 등록 모달(MKT-M1) — STK가 보낸 Market ID 입력. 자동 감지는 두지 않는다
- 마켓 조건은 조회만
  - 조건이 DAP 정책에 맞지 않으면 등록하지 않고 Market Risk Manager에게 새 마켓 요청(Admin 밖)

### B. 탭

- Markets | Gates
  - Gates = 게이트 명단(MKT-04)

### C. 검색 필터 (§6.2)

- Market ID · Collateral · Status · Exposed · New Borrow Blocked

### D. Market 목록 (§6.2)

- Collateral
  - 발행 유형(DAP 발행 · 외부 발행 · 발행사)
- Oracle
  - 피드 종류만 표시 — Chainlink NAV(펀드 · MMF) · Chainlink Price Feed(상장주식, 24/5)
  - Delayed — 허용 지연 초과(주식 장외는 세지 않음)
  - Paused — 기업 행위(분할 · 배당 등) multiplier 반영 중 피드 일시 정지
- Blocked · Exposed 토글
  - Blocked ON = 새 대출(Take) 막음 · LP Console 새 오퍼 게시도 막음(열린 LP 오퍼 · 상환 · 담보 유지)
  - Exposed OFF = 고객 앱 목록 · 새 대출 · 새 공급 막음
  - 위험 감소 즉시 / 위험 증가 승인(§2.3)
- Status
  - Pending · Active · Matured — 목록에는 등록 신청(Pending)과 등록 마켓만

### 정책 · 확인 필요

- 고객 앱 노출 = 등록 · Exposed ON · 만기 전(만기 지나면 자동 제외).
- 법령상 동결 대상(AML 적중)은 Compliance Hold로 상환 외 동작 차단(§6.1 예외).
- 마켓 = 담보 1종 × 만기(확정).
- [결정 대기] 주말 · 공휴일 오라클 처리 — Chainlink 질의 중, 확정 후 반영.
- [확인 필요] 피드 Paused 동안 처리 — 마지막 Grade 유지 · 신규 차입 차단 여부 · 온체인 청산 동작(Chainlink 질의).

## 1단계 화면 (시뮬레이터를 1단계 범위로 놓고 읽은 내용)

시뮬레이터 초기 데이터로 그린 화면의 글자와 컨트롤이다. 값은 예시 데이터(`web/data/sample.js`)에서 나온다. 기준 시각은 2026-11-17 08:00 UTC다.

표기: `H1:` 제목, `BUTTON: [글자]` 버튼(뒤의 `.btn.p` 등은 프로토타입의 class, `(disabled)`는 비활성), `SELECT#id: *선택값 / 다른 값` 선택 상자, `INPUT` 입력 칸, `LABEL:` 입력 칸 이름, `TABLE … ENDTABLE` 표, `<card>` `<filters>` `<tabs>` `<mh>`(모달 머리) `<mf>`(모달 아래 버튼 줄)는 묶음의 시작이다. 표의 `[]` 칸은 토글 컨트롤이다.

#### 화면 MKT-01 (위치: TO-BE · policy v0.1  Home / Markets, 역할: ops)

```text
<ph>
H1: Markets
BUTTON: [+ Register market] .btn.p
<tabs>
BUTTON: [Markets] .tab.on
BUTTON: [Gates] .tab
<card>
<filters>
<f>
LABEL: Market ID
INPUT type=text placeholder="0x…" value=""
<f>
LABEL: Collateral
SELECT#mc: *All / ACRED / tAAPL / BUIDL
<f>
LABEL: Status
SELECT#ms: *All / Pending / Active / Matured
<f>
LABEL: Exposed
SELECT#me: *All / On / Off
<f>
LABEL: New Borrow Blocked
SELECT#mb: *All / On / Off
<card>
H2: Markets · 6
TABLE
| Market | Collateral | LLTV | Oracle | Maturity | Borrowed / Supplied | Positions | New Borrow Blocked | Exposed | Status |
|---|---|---|---|---|---|---|---|---|---|
| ACRED · 2026-10-31 0x2b7a…41c9 | ACRED · DAP-issued | 55% | Chainlink NAV | 2026-10-31 · D+17 | 0.00M / 0.50M · 0% | 0 | — | — | Matured |
| tAAPL · 2026-12-31 0x6e1f…d2a8 | tAAPL · DAP-issued | 55% | Chainlink Price Feed Paused | 2026-12-31 · D-44 | 0.88M / 1.30M · 68% | 1 | [] | [] | Active |
| ACRED · 2026-11-20 0x3c4d…77e0 | ACRED · DAP-issued | 55% | Chainlink NAV | 2026-11-20 · D-3 | 0.41M / 0.60M · 68% | 2 | [] | [] | Active |
| ACRED · 2026-12-09 0x1a2b…9f3c | ACRED · DAP-issued | 55% | Chainlink NAV | 2026-12-09 · D-22 | 1.82M / 2.40M · 76% | 2 | [] | [] | Active |
| ACRED · 2027-03-09 0x5c6d…aa01 | ACRED · DAP-issued | 55% | Chainlink NAV | 2027-03-09 · D-112 | 0.95M / 1.60M · 59% | 1 | [] | [] | Active |
| BUIDL · 2027-03-09 0x7e8f…b210 | BUIDL · External (Securitize) | 50% | Chainlink NAV Delayed | 2027-03-09 · D-112 | 3.10M / 4.00M · 78% | 1 | [] | [] | Active |
ENDTABLE
```

## 프로토타입 코드 (동작의 근거)

시뮬레이터의 해당 함수를 그대로 옮겼다. 화면의 조건, 계산, 검증, 문구의 근거로 쓴다. 구현 방식(전역 상태 `S`, `UI`, 문자열로 만든 `onclick`)은 따르지 않는다. 레포의 구조 규칙(CLAUDE.md)을 따른다.
`AC()`가 참일 때만 보이는 부분, class `p2`가 붙은 요소, `T2`("2단계") 표시가 붙은 요소는 2단계이므로 범위 밖이다. `UI.phase==="p1"` 분기는 1단계 동작이다. `TD`("결정 따라") 표시는 결정 대기 항목이므로 미결 질문에 올린다.
공통 함수(`mkt`, `col`, `ltv`, `gradeOf`, `dday`, `mStatus`, `newReq`, `reasonModal` 등)는 공통 문서에 있다.

```js
const is245=a=>{const c=col(a);return !!c&&c.feed==="24/5"};
const delayCounted=a=>S.oracleDelay[a]&&!(is245(a)&&!S.equityOpen);
const closedNow=a=>is245(a)&&!S.equityOpen;
const pausedNow=a=>!!(S.oraclePaused&&S.oraclePaused[a]);
const oracleIssue=a=>pausedNow(a)||delayCounted(a);
function vMarkets(){const tab=UI.route.tab||"Markets";
 const head=ph("Markets","",`<button class="btn p" onclick="registerMarket()">+ Register market</button>`)+tabsH(["Markets","Gates"],tab,"mTab");
 if(tab==="Gates")return head+vGates();
 const f=UI.f.m||(UI.f.m={q:"",col:"All",st:"All",ex:"All",bl:"All"});
 const list=S.markets.filter(m=>mStatus(m)!=="Unregistered").filter(m=>(!f.q||(m.id+m.addr).toLowerCase().includes(f.q.toLowerCase()))&&(f.col==="All"||m.col===f.col)&&(f.st==="All"||mStatus(m)===f.st)&&(f.ex==="All"||(f.ex==="On")===m.exposed)&&(f.bl==="All"||(f.bl==="On")===m.blocked));
 return head+`<div class="card"><div class="filters">${fld("Market ID",`<input value="${esc(f.q)}" placeholder="0x…" oninput="UI.f.m.q=this.value;rerenderKeep(this)">`)}${fld("Collateral",sel("mc",["All",...new Set(S.markets.map(m=>m.col))],f.col,"UI.f.m.col=this.value;render()"))}${fld("Status",sel("ms",["All","Pending","Active","Matured"],f.st,"UI.f.m.st=this.value;render()"))}${fld("Exposed",sel("me",["All","On","Off"],f.ex,"UI.f.m.ex=this.value;render()"))}${fld("New Borrow Blocked",sel("mb",["All","On","Off"],f.bl,"UI.f.m.bl=this.value;render()"))}</div></div>
 <div class="card"><h2>Markets · ${list.length}</h2>${table(["Market","Collateral","LLTV","Oracle","Maturity","Borrowed / Supplied","Positions","New Borrow Blocked","Exposed","Status"],list.map(m=>{const c=col(m.col),st=mStatus(m),pd=pendingFor(m.id);const pos=S.positions.filter(p=>p.mkt===m.id&&p.status==="Active");
  return `<tr class="click ${oracleIssue(m.col)&&st==="Active"?"hl-warn":""}" onclick="${st==="Pending"?"":`go('market',{id:'${m.id}'})`}"><td><span class="b">${mname(m)}</span><br><span class="muted mono">${m.addr}</span></td><td>${m.col} · ${c?c.type+(c.issuer?" ("+c.issuer+")":""):"—"}</td><td>${m.lltv}%</td><td>${c?c.oracle:"—"}${pausedNow(m.col)?" "+B("Paused","bad"):delayCounted(m.col)?" "+B("Delayed","warn"):""}</td><td>${m.mat} · ${ddl(m.mat)}</td><td>${m.supplied?fmt(m.borrowed)+"M / "+fmt(m.supplied)+"M · "+fmt(m.borrowed/m.supplied*100,0)+"%":"—"}</td><td>${pos.length}</td>
  <td onclick="event.stopPropagation()">${st==="Active"?`<button class="sw ${m.blocked?"on":""}" ${pd?"disabled":""} onclick="mToggle('${m.id}','mblk')"></button>`:"—"}${pd?'<span class="pend">Pending</span>':""}</td><td onclick="event.stopPropagation()">${st==="Active"?`<button class="sw ${m.exposed?"on":""}" ${pd?"disabled":""} onclick="mToggle('${m.id}','mexp')"></button>`:"—"}</td><td>${B(st,st==="Active"?"ok":st==="Pending"?"warn":"neu")}</td></tr>`}))}</div>`}
function mStatus(m){if(m.status==="Unregistered"&&S.requests.some(r=>r.type==="mkt_register"&&r.payload.id===m.id&&r.status==="In Review"))return"Pending";if(m.status==="Active"&&dday(m.mat)<0)return"Matured";return m.status}
function mTab(t){UI.route.tab=t;render()}
```
