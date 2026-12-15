# 공통 문서 — Earn · Borrow Admin To-Be 1단계 (기획서 발췌)

- 원본: 「Earn · Borrow Admin To-Be」 UX-admin-earn-borrow-003 v4 (2026-12-09). To-Be 기준은 Earn · Borrow 운영 정책 v0.1(개정 초안)과 Figma 10 Earn · 11 Borrow 와이어프레임이다.
- 이 문서는 모든 스펙 단위의 기획 문서(`docs/planning/*.md`)가 함께 쓰는 부분이다. 각 기획 문서의 일부로 본다.
- 원본 파일은 `docs/planning/source/2026-12-09_proposal_admin-earn-borrow.html`에 있다. 스펙 작성과 검토는 발췌 문서(이 문서와 스펙 단위별 문서)를 기준으로 한다. 원본은 크기가 크므로 다시 읽지 않는다.

## 1. 원칙

- 원칙 1. 마켓은 만들지 않고 등록한다. 마켓 조건(LLTV, 오라클, 만기, 게이트)은 Market Risk Manager(STK)가 온체인에서 정한다. DAP는 STK가 보낸 Market ID를 확인해 등록하고 노출을 제어한다.
- 원칙 2. Admin 조치는 4종뿐이다. 노출 제어, 신규 실행 차단, 신규 예치 중단, 알림 재발송. Tx 실패 조회와 재시도는 DAP 공통 어드민 범위다. 위험을 줄이는 토글은 사유 입력 후 즉시, 위험을 늘리는 토글은 승인을 거친다.
- 원칙 3. 고객과 LP의 지시는 대행하지 않는다. 상환, 담보 추가, Take, 예치, 인출은 고객이 PIN으로 지시한다. 오퍼 게시, 취소, 수령은 LP가 LP Console에서 직접 한다. 내부 Admin에는 이 버튼을 두지 않는다.

## 2. 1단계 범위 규칙

- 기획서는 화면과 요소를 1단계(우선 개발)와 2단계(다음 우선순위)로 나눈다. 이번 스펙들은 1단계만 다룬다.
- 시뮬레이터를 1단계 범위로 놓았을 때 보이지 않는 요소는 2단계다. 각 기획 문서의 "1단계 화면"이 그 결과다.
- 프로토타입 코드에서 `AC()`(= `UI.phase!=="p1"`)가 참일 때만 그리는 부분, class `p2` 요소, `T2`("2단계") 표시는 2단계다.
- 1단계의 등록 화면(마켓, 볼트, 게이트, LP, 청산자)은 체인 값 읽기와 필수 입력만 받는다. 자동 확인은 2단계이고, 1단계에서는 승인자가 승인 확인 항목으로 확인한다.
- 2단계로 미룬 것: 등록 자동 확인 5종, Dashboard의 Needs attention, Vault Detail의 History, Liquidation의 기간 필터와 CSV, Market Detail의 Maturity, 게이트 해제, 게이트별 청산자 명단, LP Detail, 대출 한도와 영향 미리보기, 오퍼 금리 변경, LP Console의 Activity.

## 3. 화면 구성과 스펙 단위

Admin Portal 메뉴: OVERVIEW 묶음에 Dashboard, Approvals(대기 건수 표시). LENDING 묶음에 Earn, Borrow, Markets, Liquidity Providers, Lending Settings.
LP Console 메뉴(승인 LP 기관 사용자 전용, Admin Portal과 분리): Home, Offers, Positions(수령 가능 마켓 수 표시), Wallet.

| 스펙 ID | 화면 | 기획서 화면 키 | 시뮬레이터 화면 이름(route) | 선행 스펙 |
|---|---|---|---|---|
| FND-001 | 공통 틀 — 화면 틀 · 메뉴 · 역할 · 공통 부품 | 없음 | 전체 | 없음 |
| DASH-001 | Dashboard — Earn · Borrow · Markets 요약 | DASH | dashboard | FND-001 |
| APR-001 | Approvals › Lending — 요청 목록 | APR-L | approvals | FND-001 |
| APR-002 | Approvals › Request — 검토 · 승인 · 반려 | APR-L | review | FND-001, APR-001, LST-001 |
| EARN-001 | Earn › Vault List | EARN-01 | earn | FND-001 |
| EARN-002 | Earn › Vault 토글 — New deposits · Exposed | EARN-01 | earn, vault | FND-001, EARN-001, EARN-004, APR-002 |
| EARN-003 | Earn › Register vault (Modal) | EARN-M1 | earn (모달) | FND-001, EARN-001, APR-002 |
| EARN-004 | Earn › Vault Detail — Overview · Depositors | EARN-02 | vault | FND-001, EARN-001 |
| BRW-001 | Borrow › Position List — All 뷰 | BRW-01 | borrow (탭 All) | FND-001 |
| BRW-002 | Borrow › Position List — Maturity 뷰 | BRW-01 | borrow (탭 Maturity) | FND-001, BRW-001 |
| BRW-003 | Borrow › Position List — Liquidation 뷰 | BRW-01 | borrow (탭 Liquidation) | FND-001, BRW-001 |
| BRW-004 | Borrow › Position Detail | BRW-02 | position | FND-001, BRW-001 |
| MKT-001 | Markets › Market List — Markets 탭 | MKT-01 | markets (탭 Markets) | FND-001 |
| MKT-002 | Markets › Market 토글 — New Borrow Blocked · Exposed | MKT-01 | markets, market | FND-001, MKT-001, MKT-007, APR-002 |
| MKT-003 | Markets › Register market (Modal) | MKT-M1 | markets (모달) | FND-001, MKT-001, APR-002 |
| MKT-004 | Markets › Gates 탭 — 게이트 목록 · 명단 조회 | MKT-04 | markets (탭 Gates) | FND-001, MKT-001 |
| MKT-005 | Markets › Gates 조작 — 동기화 재시도 · 청산자 추가 · 해제 | MKT-04 | markets (탭 Gates) | FND-001, MKT-004, APR-002 |
| MKT-006 | Markets › Register gate (Modal) | MKT-M2 | markets (탭 Gates, 모달) | FND-001, MKT-004, APR-002 |
| MKT-007 | Markets › Market Detail — Overview · History | MKT-OV | market | FND-001, MKT-001 |
| LPS-001 | Liquidity Providers › LP List — 목록 · 해제 | LPS-01 | lps | FND-001, APR-002 |
| LPS-002 | Liquidity Providers › Register LP (Modal) | LPS-M1 | lps (모달) | FND-001, LPS-001, APR-002 |
| LST-001 | Lending Settings — 조회 | LST-01 | settings | FND-001 |
| LST-002 | Lending Settings › Request change (Modal) | LST-01 | settings (모달) | FND-001, LST-001, APR-002 |
| LST-003 | Lending Settings › 승인 담보 추가 · 제거 | LST-01 | settings (모달) | FND-001, LST-001, APR-002 |
| LPC-001 | LP Console › Home — 요약 | LP-01 | lp_home | FND-001 |
| LPC-002 | LP Console › Offers — 내 오퍼 · 취소 · 게시 가능 마켓 | LP-02 | lp_offers | FND-001, LPC-001 |
| LPC-003 | LP Console › Post offer A안 — 오퍼 목록 (Modal) | LP-M1A | lp_offers (모달) | FND-001, LPC-002 |
| LPC-004 | LP Console › Post offer B안 — 참고 금리 1개 (Modal) | LP-M1B | lp_offers (모달) | FND-001, LPC-002 |
| LPC-005 | LP Console › Positions · Claim | LP-03 | lp_lending | FND-001, LPC-001 |
| LPC-006 | LP Console › Wallet — 잔액 · 이체 내역 · Deposit | LP-05 | lp_wallet | FND-001, LPC-001 |
| LPC-007 | LP Console › Withdraw (Modal) | LP-M3 | lp_wallet (모달) | FND-001, LPC-006 |

스펙 사이의 경계

- 한 화면에 다른 스펙이 맡는 버튼이나 모달이 있으면, 그 화면의 스펙은 버튼의 위치와 "누르면 그 모달이나 화면이 열린다"는 연결만 정한다. 모달과 조작의 내용은 맡은 스펙이 정한다.
- 승인 요청을 만드는 스펙은 요청의 유형, 대상, 요약 문구, 내용(payload)까지 정한다. 승인과 반려, 승인 후 반영은 APR-002가 정한다. 반영 결과로 자기 화면에 나타나야 하는 변화는 요청을 만드는 스펙이 "APR-002의 승인 반영 뒤"라고 밝혀 적는다.
- 화면 틀, 메뉴, 화면 주소, 공통 부품, 감사 기록 함수는 FND-001이 정한다. 다른 스펙은 다시 정의하지 않는다.

## 4. 역할

| 역할 키 | 예시 사용자 | 설명 |
|---|---|---|
| `ops` | Ops Lee | Ops · requester |
| `appr` | Sara Kim | Approver |
| `co` | Dana Park | Compliance Officer |
| `lp` | Mira Hassan | LP user · Institution A |

- 시뮬레이터는 화면 위의 선택 상자로 역할을 바꾼다. 실제 제품에서 역할을 어떻게 정하는지(로그인 계정의 권한)는 기획서가 정하지 않았다. FND-001의 미결 질문에 올린다.
- `lp` 역할은 LP Console만 본다. 나머지 역할은 Admin Portal만 본다.
- 요청을 올린 사람은 자기 요청을 승인할 수 없다.

## 5. 토글 규칙 (정책 §2.3)

- 위험을 줄이는 변경(Exposed OFF, New Borrow Blocked ON, New deposits 중단)은 사유를 입력하면 즉시 반영한다.
- 위험을 늘리는 변경(Exposed ON, New Borrow Blocked OFF, New deposits 재개)은 승인 요청(`toggle_on`)을 올리고 승인 뒤 반영한다.
- 같은 대상에 승인 대기 중인 요청이 있으면 그 대상의 토글은 잠긴다. 동시에 들어온 변경은 거절한다.
- 사유 목록: Protocol incident, Oracle issue, Curator issue, Cap exhausted, Regulatory request, Other. 사유와 함께 메모를 받는다.

## 6. 승인 요청 규칙

요청 유형, 표시 이름, 승인 역할, 승인 확인 항목은 아래와 같다(시뮬레이터 `RT`). 승인자는 확인 항목을 모두 체크해야 승인할 수 있다.

| 유형 키 | 표시 이름 | 승인 역할 | 승인 확인 항목 |
|---|---|---|---|
| `mkt_register` | Market registration | `appr` | Auto checks pass (re-run on approval) ; Maturity · at-maturity rule · LLTV match customer disclosure |
| `toggle_on` | Re-enable | `appr` | Evidence that the block / pause reason is resolved ; Customer notice need checked |
| `vault_register` | Vault registration | `appr` | Auto checks pass ; Curator and vault policy checked ; Min Deposit checked |
| `vault_change` | Vault change | `appr` | Auto checks pass ; Curator and vault policy checked ; Min Deposit checked |
| `settings` | Lending Settings change | `appr` | Save check passes ; Impact preview reviewed ; Customer notice schedule checked |
| `collat_add` | Approved collateral add | `co` | Issuer type and issuer checked ; Oracle checked ; (External) issuer terms and liquidator permission checked |
| `collat_remove` | Approved collateral remove | `co` | Affected markets will be blocked for new borrows ; Customer notice need checked |
| `liq_add` | Liquidator add | `co` | Institution KYB completed ; Designation letter names this exact address ; Address can receive every approved collateral token |
| `liq_remove` | Liquidator remove | `co` | At least one active liquidator remains ; Reason checked |
| `gate_register` | Gate registration | `co` | Gate type and list basis checked ; DAP operations wallet is the gate admin |
| `gate_remove` | Gate removal | `co` | No market depends on this gate ; Reason checked |
| `lp_register` | LP registration | `co` | LP agreement signed ; KYB and the 4 KYC items complete ; Display name checked |
| `lp_revoke` | LP revoke | `co` | Open offers and lending impact checked ; Reason checked |

1단계에서는 자동 확인을 하지 않으므로 "Auto checks pass…"로 시작하는 확인 항목을 아래 문구로 바꿔 보인다(시뮬레이터 `MANCK`). 표에 없는 유형은 원래 문구를 쓴다.

| 유형 키 | 1단계 확인 항목 문구 |
|---|---|
| `mkt_register` | Checked by hand: loan token USDC · both gates registered · collateral approved · oracle live · LTV steps below LLTV |
| `vault_register` | Checked by hand: deposit asset USDC · every allocated market registered · vault gate is a registered DAP gate |
| `vault_change` | Checked by hand: deposit asset USDC · every allocated market registered · vault gate is a registered DAP gate |

요청 한 건의 형식(예시 데이터 `requests`): `id`(REQ-L-0012 형식), `type`, `target`, `payload`, `summary`, `by`(요청자 역할 키), `at`, `status`(In Review, Approved, Rejected).

## 7. 예시 데이터

`web/data/sample.js`는 시뮬레이터의 초기 데이터를 그대로 옮긴 것이다. 실제 데이터가 아니며, 나중에 백엔드 응답으로 바뀔 자리다. 스펙은 이 파일의 필드 이름을 그대로 쓴다. 필요한 필드가 없으면 스펙의 "5. 인터페이스·데이터 변경"에 추가할 필드를 적는다. 있는 필드의 이름이나 뜻을 바꾸지 않는다.

`SAMPLE`의 최상위 항목

| 항목 | 내용 |
|---|---|
| `today` | 기준 시각(ISO 문자열). D-day와 만기 경과 판정에 쓴다 |
| `role` | 현재 역할 키의 초기값 |
| `price` | 담보별 오라클 가격(USD) |
| `oracleDelay` | 담보별 오라클 가격 갱신 지연 여부 |
| `oraclePaused` | 담보별 오라클 일시 정지 여부(기업 행위 반영 중) |
| `equityOpen` | 주식 시장이 장중인지 |
| `collat` | 승인 담보. `a` 담보 이름, `type` 발행 유형, `issuer` 발행사, `oracle` 피드 종류, `feed`가 "24/5"면 주식 피드, `max` Max Borrow LTV, `a1` Alert 1 LTV, `a2` Alert 2 LTV(모두 %), `status` |
| `limits` | 대출 한도(2단계에서 쓴다) |
| `tier` | 투자자별 한도 구분(2단계에서 쓴다) |
| `globals` | 수수료와 최소 금액. `fee` Borrower Fee(%), `lenderFee` Lender Fee(%), `feeTo` 수수료 수령 주소, `minBorrow`, `minLend`(USDC) |
| `treasury` | 수수료 수령 지갑 목록 |
| `markets` | 마켓. `id`, `addr` 온체인 Market ID(줄인 표기), `col` 담보, `mat` 만기일, `lltv`(%), `inc` 청산 인센티브(%), `status`(Active, Unregistered), `exposed`, `blocked`, `borrowed`, `supplied`(백만 USDC), 그 밖에 `eg`, `lg`(게이트 주소, 없으면 기본 게이트) |
| `positions` | 차입 포지션. `id`, `inv` 투자자 ID, `name`, `hold`, `mkt` 마켓 ID, `qty` 담보 수량, `debt` 만기 상환액(USDC), `rate` 고정 금리(%), `status`(Active, Repaid, Liquidated), `opened`, `notice` 마지막 알림(`t` 종류, `at` 시각, `ok` 발송 성공 여부) |
| `posEvents` | 포지션별 사건 이력. 한 건은 [시각, 출처, 사건, 상세] |
| `liqEvents` | 청산 이벤트. 한 건은 [시각, 포지션, 유형, LTV 전후, 가져간 담보, 상환된 부채, 부족액, 이후 상태] |
| `vaults` | Earn 볼트. `id`, `name`, `curator`, `addr`, `tvl`, `avail`(백만 USDC), `apy`(%), `min` 최소 예치(USDC), `dapN` 예치자 수, `newDep` 신규 예치 허용, `exposed`, `status`, `alloc` 마켓별 배분 [이름, 비중 %, 공급 한도] |
| `depositors` | 볼트별 예치자 |
| `vaultEvents` | 볼트별 이력(2단계 History에서 쓴다) |
| `lps` | 마켓별 LP 공급 행. `lp` 기관, `order` 오퍼(`id`, `rate`, `fill` 체결액, `tot` 총액, `exp` 만료일, `st` 상태), `sup` 공급액, `recv` 만기 수령액, `loss`, `st`(Active, Matured, Repaid) |
| `book` | 마켓별 다른 LP의 열린 오퍼. 한 건은 [금리 %, 총액, 체결액, 만료일] |
| `lastFill` | 마켓별 마지막 체결 금리와 시각 |
| `lpList` | 승인 LP 목록. `inv`, `name`, `show` 차입자에게 보이는 이름, `kyb` 완료일, `st`(Approved, Revoked), `wallet`, `users` |
| `enter` | Enter 게이트 명단의 최근 변경과 예외 행 |
| `liqs` | 청산자 명단 |
| `txs` | 온체인 Tx 기록(게이트 갱신 등) |
| `requests` | 승인 요청 목록(6장 형식) |
| `audit` | 감사 기록. 처음에는 비어 있다 |
| `setHist` | Lending Settings 변경 이력 |
| `seq` | 채번용 다음 번호(`req`, `tx`, `ord`) |
| `lpBal` | LP Console 로그인 기관의 지갑 USDC 잔액 |
| `gates` | 게이트 목록. `id`, `kind`(Enter, Liquidator, Vault), `name`, `addr`, `st`, `since` |
| `lpXfer` | LP 지갑 입출금 내역 |
| `lpEvents` | LP 활동 내역(2단계 Activity에서 쓴다) |

같은 파일의 다른 내보내기(시뮬레이터의 상수를 같은 이름으로 옮겼다)

| 이름 | 내용 |
|---|---|
| `ROLES` | 역할 4종 |
| `RT` | 요청 유형(6장) |
| `MANCK` | 1단계 확인 항목 문구(6장) |
| `REASONS` | 사유 목록 |
| `GT` | Grade별 배지 색조 |
| `CHAIN` | Register vault에서 "체인에서 읽은 값"으로 쓰는 모의 데이터(주소별) |
| `GATE_CAND` | Register gate의 모의 체인 조회 결과 |
| `LP_CAND` | Register LP에서 고를 수 있는 기관 후보 |
| `LIQ_INST` | Add liquidator에서 고를 수 있는 기관 후보 |
| `FOUR` | KYC 4항목 이름 |
| `LPA` | LP Console에 로그인한 기관 |
| `LPW` | LP 지갑(전체 주소, 네트워크, 토큰) |
| `RATE_BAND` | 오퍼 금리 허용 범위(%) |
| `PTICK` | 오퍼 가격 눈금 |
| `GL` | 수수료 · 최소 금액 항목의 표시 이름과 단위 |
| `LIM` | 대출 한도 항목 이름(2단계) |
| `DEF_EG, DEF_LG, DEF_VG` | 기본 Enter, Liquidator, Vault 게이트 주소 |

"체인에서 읽기"는 이 레포에서는 위 모의 데이터를 조회하는 것으로 대신한다. 실제 체인 조회와 백엔드 연동은 이번 범위 밖이다.

## 8. 공통 계산과 판정 (프로토타입 코드)

여러 화면이 함께 쓰는 계산이다. 스펙은 이 정의를 근거로 쓴다. 구현 방식(전역 상태 `S`)은 따르지 않는다.

```js
const fmt=(n,d=2)=>Number(n).toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d});
const now=()=>{const d=new Date(TODAY.getTime()+ (Date.now()%3600000));return d.toISOString().slice(5,16).replace("T"," ")};
const mkt=id=>S.markets.find(m=>m.id===id);
const col=a=>S.collat.find(c=>c.a===a);
const mname=m=>`${m.col} · ${m.mat}`;
const dday=d=>Math.round((new Date(d+"T00:00:00Z")-TODAY)/864e5);
const ddl=d=>{const n=dday(d);return n>=0?`D-${n}`:`D+${-n}`};
function ltv(p){const m=mkt(p.mkt);const v=p.qty*S.price[m.col];return p.debt>0&&v>0?p.debt/v*100:null}
function gradeOf(p,c){c=c||col(mkt(p.mkt).col);const m=mkt(p.mkt);if(p.status!=="Active"||p.debt<=0)return null;const l=ltv(p);
  if(l>=m.lltv||dday(m.mat)<0)return"Liquidatable";if(l>=c.a1)return"Caution";if(l>c.max)return"Normal";return"Safe"}
const GT={Safe:"ok",Normal:"neu",Caution:"warn",Liquidatable:"bad"};
const liqPrice=p=>{const m=mkt(p.mkt);return p.debt>0?p.debt/(p.qty*m.lltv/100):null};
const pendingFor=t=>S.requests.find(r=>r.status==="In Review"&&r.target===t);
const is245=a=>{const c=col(a);return !!c&&c.feed==="24/5"};
const delayCounted=a=>S.oracleDelay[a]&&!(is245(a)&&!S.equityOpen);
const closedNow=a=>is245(a)&&!S.equityOpen;
const pausedNow=a=>!!(S.oraclePaused&&S.oraclePaused[a]);
const oracleIssue=a=>pausedNow(a)||delayCounted(a);
const AC=()=>UI.phase!=="p1";function acT(rows){return `<div class="p2">${table(["Auto check"+T2,"Result"],rows)}</div>`}
const T2='<span class="tg2">2단계</span>',TD='<span class="tgd">결정 따라</span>';
let PREV={},PREVA={};const alv=p=>{const l=ltv(p),c=col(mkt(p.mkt).col);return !l||p.status!=="Active"?0:l>=c.a2?2:l>=c.a1?1:0};
function snapGrades(){S.positions.forEach(p=>{PREV[p.id]=gradeOf(p);PREVA[p.id]=alv(p)})}
function recalcGrades(src){const msgs=[];S.positions.forEach(p=>{const g=gradeOf(p),o=PREV[p.id],a=alv(p),ao=PREVA[p.id]||0,c=col(mkt(p.mkt).col);const ev=(S.posEvents[p.id]=S.posEvents[p.id]||[]);
  if(g&&o&&g!==o)ev.unshift([now(),"DAP",`Grade ${o} → ${g}`,`LTV ${fmt(ltv(p),1)}% · source: ${src}`]);
  if(a>ao){for(let k=ao+1;k<=a;k++){ev.unshift([now(),"Notice",k===1?"1st alert sent · Alert 1 (email)":"2nd alert sent · Alert 2 (email)",`LTV ${fmt(ltv(p),1)}% reached Alert ${k} ${k===1?c.a1:c.a2}%`]);p.notice={t:"Alert "+k,at:now(),ok:true}}msgs.push(`${p.id} → Alert ${a}`)}
  if(g==="Liquidatable"&&o&&o!=="Liquidatable"){ev.unshift([now(),"Notice","Liquidatable notice sent",`LTV ${fmt(ltv(p),1)}% reached LLTV ${mkt(p.mkt).lltv}%`]);p.notice={t:"Liquidatable",at:now(),ok:true};msgs.push(`${p.id} → Liquidatable`)}
  PREV[p.id]=g;PREVA[p.id]=a});if(msgs.length)toast("Notices sent: "+msgs.join(" · "))}
const AMATCH=(a,b)=>String(a).slice(0,6).toLowerCase()===String(b).trim().slice(0,6).toLowerCase();
const myLp=()=>Object.entries(S.lps).flatMap(([mid,l])=>l.filter(x=>x.lp===LPA.lp).map(x=>Object.assign({mid},x)));
const lpOpen=o=>!!o&&(o.st==="Open"||o.st==="Partially Filled");
const lpUnf=()=>myLp().filter(x=>lpOpen(x.order)).reduce((a,x)=>a+x.order.tot-x.order.fill,0);
const DEF_EG="0xe61a…07c1",DEF_LG="0x1d0c…a4e2";const mEG=m=>m.eg||DEF_EG,mLG=m=>m.lg||DEF_LG;const DEF_VG="0x5a7e…c310";const vVG=v=>v.vg===undefined?DEF_VG:v.vg;const autoGate=g=>g.kind==="Enter"||g.kind==="Vault";const vgOk=a=>{const g=a&&S.gates.find(x=>x.addr===a);return !!g&&g.st==="Registered"&&g.kind==="Vault"};const useLbl=(g,n)=>n+" "+(g.kind==="Vault"?"vault":"market")+(n===1?"":"s");
const gateOf=a=>S.gates.find(g=>g.addr===a);
const gname=a=>{const g=gateOf(a);return g?g.name:a+" (not registered)"};
function mStatus(m){if(m.status==="Unregistered"&&S.requests.some(r=>r.type==="mkt_register"&&r.payload.id===m.id&&r.status==="In Review"))return"Pending";if(m.status==="Active"&&dday(m.mat)<0)return"Matured";return m.status}
const eGate=e=>e.gate||"EG-01",lGate=l=>l.gate||"LG-01";
const glv=(k,v)=>k==="feeTo"?String(v):fmt(v,k==="fee"||k==="lenderFee"?2:0)+GL[k][1];
const treasuryOf=a=>S.treasury.find(t=>AMATCH(t.addr,a));
```

- LTV = 만기 상환액 ÷ 담보 평가액(수량 × 오라클 가격) × 100.
- Grade: LTV가 LLTV 이상이거나 만기가 지났으면 Liquidatable, Alert 1 이상이면 Caution, Max Borrow LTV 초과면 Normal, 그 밖은 Safe. Active가 아니거나 부채가 0이면 Grade가 없다.
- 마켓 상태 표시: Unregistered인데 검토 중인 등록 요청이 있으면 Pending, Active인데 만기가 지났으면 Matured, 그 밖은 저장된 값.
- 오라클: 주식 피드(24/5)는 장외일 때 지연으로 세지 않는다. Paused가 Delayed보다 우선한다.

요청 생성, 사유 입력, 승인 반영의 공통 코드

```js
function audit(action,target,reason){S.audit.unshift({at:now(),who:ROLES[S.role].name,role:ROLES[S.role].label,action,target,reason:reason||""})}
const REASONS=["Protocol incident","Oracle issue","Curator issue","Cap exhausted","Regulatory request","Other"];
function reasonModal(title,desc,onOk){openM(()=>`<div class="mh"><h3>${title}</h3><button onclick="closeM()">✕</button></div>
 <div class="banner warn">${desc}</div>
 ${fld("Reason code",sel("rcode",REASONS,REASONS[0],"0"),{req:1})}${fld("Memo",`<textarea id="rmemo" placeholder="Shown in the audit log"></textarea>`)}
 <div class="mf"><button class="btn" onclick="closeM()">Cancel</button><button class="btn p" onclick="(${onOk})($('#rcode').value+($('#rmemo').value?' · '+$('#rmemo').value:''))">Apply now</button></div>`)}
function newReq(type,target,summary,payload){const id="REQ-L-"+String(S.seq.req++).padStart(4,"0");S.requests.unshift({id,type,target,summary,payload,by:S.role,at:now(),status:"In Review"});audit("Request created · "+RT[type].label,target,summary);toast(id+" created — waiting in Approvals › Lending");return id}
```

## 9. 개발 요구사항 (기획서 "개발 요구사항" 목록 전체)

| 우선순위 | 요구사항 | 정책 |
|---|---|---|
| P0 | 포지션 생성 · 종결 규칙(투자자 · 마켓 단위, 개설 = 담보 예치 + Take, Active · Repaid · Liquidated) | §3.1 |
| P0 | Grade 계산 — LTV = 만기 상환액 ÷ 담보 평가액, 만기 경과 = LTV와 무관하게 Liquidatable, 오라클 지연 시 마지막 Grade 유지 | §3.2 |
| P0 | 오라클 상태 — Delayed(주식 피드 24/5는 장중에만 판정) · Paused(기업 행위 multiplier 반영 중), 장외는 'Market closed' 표시(Dashboard · 등록 검증 공통) | §3.2 · §6.2 |
| P0 | 토글 규칙 — 위험 감소 즉시(사유) · 위험 증가 승인, 동시 변경 거절, 승인 대기 중 잠금 | §2.3 |
| P0 | 마켓 등록 — STK Market ID 입력(자동 감지 없음) · 자동 검증 5종 + 승인 시 재실행, 승인 = Active · Exposed ON | §6.3 |
| P0 | 승인 LP 목록 차입자 노출 — 오퍼를 받을 때, Approved LP 표시 이름 | §6.6 |
| P0 | Approvals › Lending 요청 유형 · 승인 Role · 승인 확인 항목 | §10 |
| P0 | LP Console 역할 분리 — LP 계정은 LP 메뉴만 · 자기 기관 데이터만(서버 권한 검사), 내부 Admin 메뉴 · 다른 LP · 차입자 정보 접근 불가 | LP-01 |
| P0 | LP Console Tx — 오퍼 게시(CancelAndMake) · 금리 변경(CancelAndMake) · 취소(setConsumed) · 수령(withdraw, 여러 마켓은 multicall), BitGo 서명 | LP-M1A · LP-M1B · LP-02 · LP-03 |
| P0 | MVP 단방향 — 차입자 = Taker(LP · 볼트 오퍼 Take만), 대여자 = Maker. 대기 주문 · Open orders · 차입 주문 Unfillable 없음 | BRW-02 |
| P0 | 게이트 등록 · 해제 — 자동 확인(인터페이스 · 관리자 지갑 · 미등록) · Compliance 승인, 사용 중 게이트 해제 불가, 마켓 · 볼트 등록 확인이 등록 게이트 기준 · 유형 = Enter · Liquidator · Vault | MKT-04 · MKT-M2 |
| P0 | LP 등록 · 해제 — KYB · 4항목 자동 확인 · Compliance 승인, 승인 시 Enter Gate 반영 · LP Console 계정은 기존 Admin 계정 관리 | LPS-01 · LPS-M1 |
| P0 | Borrower Fee — Take 번들(MidnightBundlesV2) 수수료로 차입금에서 차감 · 수령 주소로 전송, 포지션 History에 차입액 · 수수료 · 실수령액 표시 · Lender Fee 설정 유지(초기 0%) | LST-01 · BRW-02 |
| P0 | 온체인 금리 표시 — 가격 눈금 기준 실제 체결 금리를 LP Console · 오퍼 목록 · 포지션에 표시, 입력 금리는 보조 | LP-M1A · LP-M1B · LP-02 |
| P0 | LP 지갑 — 입금 주소 표시(Base · USDC) · 출금(금액 · 받을 주소, BitGo 서명) · 입출금 내역, 출금으로 잔액이 열린 오퍼 잔량보다 작아지면 경고 | LP-05 |
| P1 | Lending Settings 저장 검증 · 영향 미리보기 · 적용 시점(체결분 / 고객 고지 후) | §7 |
| P1 | 대출 한도(도입 가정) — 투자자 등급별 · 플랫폼 한도, 신규 대출 전 오프체인 검사 | §7.4 |
| P1 | LP 공급 상태 Active → Matured · unclaimed → Repaid · claimed, 오퍼 상태 Cancelled · Expired 포함 | §6.6 |
| P1 | Enter Gate 4항목 자동 동기화(모든 Enter 게이트 같은 규칙, 명단 · 동기화는 게이트별) · Retry sync는 게이트별 현재 상태로 재판정 · 새 게이트 초기 적재 · 빠진 LP 오퍼 Unfillable 표시 | §6.7 |
| P1 | Dashboard 처리 필요 7유형 집계(만기 경과 미수령 LP 추가) | §9 |
| P1 | Vault Gate 4항목 자동 동기화(게이트별 명단 · 새 게이트 초기 적재) — DAP가 주소 · 인터페이스를 STK에 전달, STK가 볼트에 설정 · 제외 기준은 결정 대기 | MKT-04 · EARN-M1 |
| P1 | Liquidator Gate 명단 게이트별 추가 · 해제 — 게이트마다 활성 청산자 최소 1명 | MKT-04 |
| 결정 대기 | Post offer 참고 정보 — A안(열린 오퍼 목록 · 게시자 비표시) 또는 B안(최근 체결 금리, 없으면 최저 오퍼, 둘 다 없으면 없음) 중 한 가지 | LP-M1A · LP-M1B |
| 결정 대기 | 게이트 명단 반영 주체 · 인출 초과분 · 계열사 LP · 고객 고지 기간 · 주선료 산식 · 주말 · 공휴일 오라클 처리 · 대출 한도 도입 여부 · Post offer 참고 정보 A안 · B안(라이선스 확인) · LP 기관 내부 이중 승인 · Base 마켓 가격 눈금 간격(Morpho 확인) · LP 출금 주소 사전 등록 제한 여부 · 볼트 게이트 제외 기준 · 볼트 게이트 적용 범위(4종 중) | 작성 노트 C |

목록에는 2단계 항목과 결정 대기 항목이 섞여 있다. 각 스펙은 자기 범위에 해당하는 항목만 적용하고, 결정 대기 항목은 미결 질문에 올린다.
