# LP Console › Home — 요약 (기획서 발췌, 스펙 LPC-001)

- 원본: 「Earn · Borrow Admin To-Be」 UX-admin-earn-borrow-003 v4 (2026-12-09), 화면 LP-01 LP Console — Home · 요약, 정책 12-01 결정 · 서비스 기획 L-01
- 이 문서는 원본 기획서에서 이 스펙의 범위만 옮긴 것이다. 기획서 본문의 화면 설명, 시뮬레이터(프로토타입)의 1단계 화면, 프로토타입 코드를 함께 옮겼다.
- 공통 문서 `docs/planning/00-common.md`는 이 기획 문서의 일부다. 스펙을 쓰거나 검토할 때 반드시 함께 읽는다. 원칙, 역할, 메뉴, 화면 주소, 토글 규칙, 승인 요청 규칙, 예시 데이터 설명, 공통 계산, 1단계 범위 규칙이 거기에 있다.
- 범위: 기획서의 "1단계 — 우선 개발"만 다룬다. 2단계 요소는 만들지 않는다.

## 이번 범위

- 요약 4칸(USDC in wallet, Open offers, Positions (active), Claimable). 이 4칸은 Offers, Positions 화면에서도 같은 내용으로 쓴다
- Claimable이 있을 때의 안내 배너와 [Go to Positions]
- Shortcuts 카드의 버튼 3개와 이동
- 자기 기관의 오퍼와 포지션만 보인다는 범위 규칙

이번 범위에서 빼는 것

- Offers, Positions, Wallet 화면 내용(LPC-002 ~ LPC-007)
- Activity 메뉴(2단계)
- LP Console 화면 틀(FND-001)

범위 목록은 요약이다. 세부는 아래 화면 설명, 1단계 화면, 프로토타입 코드를 따른다. 셋이 서로 다르면 기획서 본문(화면 설명)을 우선하고, 차이를 스펙의 미결 질문에 올린다.

## 선행 스펙

- FND-001 공통 틀 — 화면 틀 · 메뉴 · 역할 · 공통 부품

선행 스펙은 같은 시기에 따로 작성된다. 아직 구현되지 않았으므로, 이 스펙은 선행 스펙이 맡는 부분을 다시 정의하지 않고 "선행 스펙이 제공한다"고 적는다. 공통 문서가 정한 이름(화면 키, 데이터 필드, 요청 유형, 역할)을 그대로 쓴다.

## 화면 설명 (기획서 LP-01)

기획서 본문을 그대로 옮겼다. 같은 화면 키를 여러 스펙이 나눠 맡는 경우 이 스펙의 범위에 해당하는 부분만 적용한다. 1단계 화면에 없는 요소는 2단계다.

### A. 접근 · 권한

- LP Console = 승인 LP 기관 사용자 전용
  - 같은 Admin Portal, 로그인 역할로 분리 · 브랜드 · 메뉴가 내부 Admin과 다름
  - 메뉴 5개만: Home · Offers · Positions · Wallet · Activity
  - 자기 기관 오퍼 · 대여만 조회 — 내부 Admin 메뉴 · 다른 LP · 차입자 · 포지션 접근 불가(서버 권한 검사)
  - 계정 · 로그인 인증 = 기존 Admin 계정 관리(이 기획 범위 밖)

### B. 요약 카드

- 지갑 USDC · 열린 오퍼 · 대여 중(Positions) · 받을 수 있는 금액
  - 열린 오퍼 = 아직 받아가지 않은 잔량 합계
  - 대여 중 = 원금 · 만기 수령 예정

### C. 바로가기

- [Post or manage offers] · [Positions and claims] · [Deposit or withdraw]
  - 오퍼 게시는 Home이 아니라 Offers 메뉴에서
  - 받을 수 있는 금액이 있으면 배너 → Positions

### 정책 · 확인 필요

- 12-03 결정(MVP 단방향): 차입자 = Taker, 대여자(승인 LP · Earn 볼트) = Maker. 양방향은 2차 범위. 고객 웹앱의 대여(L-01 ~ L-05)는 LP Console로 옮김.
- 다른 대여자의 오퍼 · 체결 금리는 Post offer의 참고 정보로만 보여 준다 — A안(열린 오퍼 목록) 또는 B안(금리 1개). 게시자 이름은 어느 안에서도 보여 주지 않는다.
- 내부 Admin은 LP Console 기능을 대신 실행하지 않는다 — Liquidity Providers › LP 상세(2단계)에서 조회만.
- [결정 대기] Post offer 참고 정보 A안 · B안 — 라이선스 확인 후 결정(LP-M1A · LP-M1B).
- [결정 대기] LP 기관 내부 이중 승인(작성자 · 승인자) 필요 여부 — BitGo 정책으로 처리 가능.

## 1단계 화면 (시뮬레이터를 1단계 범위로 놓고 읽은 내용)

시뮬레이터 초기 데이터로 그린 화면의 글자와 컨트롤이다. 값은 예시 데이터(`web/data/sample.js`)에서 나온다. 기준 시각은 2026-11-17 08:00 UTC다.

표기: `H1:` 제목, `BUTTON: [글자]` 버튼(뒤의 `.btn.p` 등은 프로토타입의 class, `(disabled)`는 비활성), `SELECT#id: *선택값 / 다른 값` 선택 상자, `INPUT` 입력 칸, `LABEL:` 입력 칸 이름, `TABLE … ENDTABLE` 표, `<card>` `<filters>` `<tabs>` `<mh>`(모달 머리) `<mf>`(모달 아래 버튼 줄)는 묶음의 시작이다. 표의 `[]` 칸은 토글 컨트롤이다.

#### 화면 LP-01 (위치: LP CONSOLE · approved LP only  Institution A / Home, 역할: lp)

```text
<ph>
H1: Home
Institution A · approved LP · you see only your institution's offers and positions
USDC in wallet
420,000
0x5c3d…71a0 · debited only when a borrower takes your offer · Deposit / Withdraw
Open offers
1
300,000 USDC not yet taken
Positions (active)
1,700,000
USDC lent · 1,717,920 due at maturity
Claimable
302,450
USDC · 1 market(s)
<banner>
BUTTON: [Go to Positions] .btn.sm
<card>
H2: Shortcuts
BUTTON: [Post or manage offers] .btn.p
BUTTON: [Positions and claims] .btn
BUTTON: [Deposit or withdraw] .btn
Offers are posted from the Offers menu. Borrowers only take offers; approved LPs and Earn vaults only post them.
```

## 프로토타입 코드 (동작의 근거)

시뮬레이터의 해당 함수를 그대로 옮겼다. 화면의 조건, 계산, 검증, 문구의 근거로 쓴다. 구현 방식(전역 상태 `S`, `UI`, 문자열로 만든 `onclick`)은 따르지 않는다. 레포의 구조 규칙(CLAUDE.md)을 따른다.
`AC()`가 참일 때만 보이는 부분, class `p2`가 붙은 요소, `T2`("2단계") 표시가 붙은 요소는 2단계이므로 범위 밖이다. `UI.phase==="p1"` 분기는 1단계 동작이다. `TD`("결정 따라") 표시는 결정 대기 항목이므로 미결 질문에 올린다.
공통 함수(`mkt`, `col`, `ltv`, `gradeOf`, `dday`, `mStatus`, `newReq`, `reasonModal` 등)는 공통 문서에 있다.

```js
const myLp=()=>Object.entries(S.lps).flatMap(([mid,l])=>l.filter(x=>x.lp===LPA.lp).map(x=>Object.assign({mid},x)));
const lpOpen=o=>!!o&&(o.st==="Open"||o.st==="Partially Filled");
function lpStats(){const my=myLp();const op=my.filter(x=>lpOpen(x.order));const act=my.filter(x=>x.st==="Active");const cl=my.filter(x=>x.st==="Matured");
 return `<div class="stats"><div class="stat"><div class="l">USDC in wallet</div><div class="v">${fmt(S.lpBal,0)}</div><div class="x">${LPA.wallet} · debited only when a borrower takes your offer · <a href="#" onclick="go('lp_wallet');return false">Deposit / Withdraw</a></div></div><div class="stat"><div class="l">Open offers</div><div class="v">${op.length}</div><div class="x">${fmt(op.reduce((a,x)=>a+x.order.tot-x.order.fill,0),0)} USDC not yet taken</div></div><div class="stat"><div class="l">Positions (active)</div><div class="v">${fmt(act.reduce((a,x)=>a+x.sup,0),0)}</div><div class="x">USDC lent · ${fmt(act.reduce((a,x)=>a+x.recv,0),0)} due at maturity</div></div><div class="stat"><div class="l">Claimable</div><div class="v ${cl.length?"t-warn":""}">${fmt(cl.reduce((a,x)=>a+x.recv,0),0)}</div><div class="x">USDC · ${new Set(cl.map(x=>x.mid)).size} market(s)</div></div></div>`}
function vLpHome(){const my=myLp();const cl=my.filter(x=>x.st==="Matured");
 return ph("Home",`${LPA.name} · approved LP · you see only your institution's offers and positions`)+lpStats()+((S.lpList.find(z=>z.inv===LPA.inv)||{}).st!=="Approved"?`<div class="banner bad">Your institution's LP approval was revoked — new offers are off. You can still change or cancel open offers, see your positions and claim repayment.</div>`:"")+
 (cl.length?`<div class="banner warn">Repayment is ready to claim in ${new Set(cl.map(x=>x.mid)).size} market(s). It is not paid out automatically. <button class="btn sm" onclick="go('lp_lending')">Go to Positions</button></div>`:"")+
 `<div class="card"><h2>Shortcuts</h2><div class="row" style="justify-content:flex-start"><button class="btn p" onclick="go('lp_offers')">Post or manage offers</button><button class="btn" onclick="go('lp_lending')">Positions and claims</button><button class="btn" onclick="go('lp_wallet')">Deposit or withdraw</button></div><div class="muted">Offers are posted from the Offers menu. Borrowers only take offers; approved LPs and Earn vaults only post them.</div></div>`}
const lpUnf=()=>myLp().filter(x=>lpOpen(x.order)).reduce((a,x)=>a+x.order.tot-x.order.fill,0);
```
