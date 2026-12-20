# LPC-001 릴리스 노트: LP Console › Home — 요약

- 스펙: specs/LPC-001/spec.md (상태: 승인)
- 브랜치: sdd/LPC-001, 기준 브랜치: main (42413c7)
- 작성일: 2026-12-20

## 변경 요약

LP 역할(`#role`에서 `lp`)로 들어가면 LP Console 첫 화면 Home(`#/lp_home`)이 보인다. 지금까지 비어 있던 화면이다.

- 제목 "Home"과 부제 `<기관 이름> · approved LP · you see only your institution's offers and positions`
- 요약 4칸: USDC in wallet(지갑 잔액, "Deposit / Withdraw" 링크로 Wallet 이동), Open offers(아직 받아가지 않은 잔량 합계와 열린 오퍼 건수), Positions (active)(대여 중 금액과 만기 상환 예정액), Claimable(수령 가능 금액과 마켓 수. 있으면 경고 색조와 ` · ready to claim`)
- 수령 가능 금액이 0보다 크면 경고 배너 "Repayment is ready to claim in N market(s). It is not paid out automatically."와 [Go to Positions] 버튼
- Shortcuts 카드: [Post or manage offers](Offers), [Positions and claims](Positions), [Deposit or withdraw](Wallet)와 안내 문구
- 자기 기관의 오퍼와 포지션만 계산에 쓰고, 금액은 USDC 최소 단위(소수 6자리) 정수로 더한 뒤 표시할 때 한 번만 반올림한다
- 뒤의 LPC 화면이 같이 쓸 공통 부품 `stat()`, `bannerWithAction()`을 새로 더했다(기존 부품은 그대로)

## 변경 범위

제품 코드 (`git diff main...HEAD --stat` 기준)

| 파일 | 내용 |
|---|---|
| web/lib/lp.ts (새 파일, 111줄) | 자기 행 계산 `myLp`, `lpOpen`, `lpUnf`, 요약 계산 `lpSummary`, 최소 단위 변환 `toMicroNum` (IF1) |
| web/views/lp-stats.ts (새 파일, 48줄) | 요약 4칸 `lpStats` (IF2) |
| web/views/lp-home.ts (새 파일, 54줄) | Home 화면 `lpHome` (IF3, IF4) |
| web/views/components.ts (+22줄) | 새 함수 `stat`, `bannerWithAction`, 타입 `StatOptions` 추가만. 기존 함수 변경 없음 (IF5) |
| web/styles.css (+9줄) | 새 규칙 `.stat .v.t-warn`, `.banner-act`, `.banner-act .btn`, `.banner-act .btn:not(.p)`, `.lp-stats .x a`, `.lp-stats .x`, `.lp-sc .row`, `.lp-sc .muted` 추가만 |
| web/app.ts (+4/−1줄) | `LPA` import, `lpHome` import, `registerView('lp_home', …)` 등록 한 줄 |

테스트: test/lpc-001.test.ts, test/lpc-001-verify.test.ts, test/lpc-001-change.test.ts, test/lpc-001-change-verify.test.ts, e2e/lpc-001.test.ts, e2e/lpc-001-verify.test.ts, e2e/lpc-001-change.test.ts, e2e/lpc-001-change-verify.test.ts (모두 새 파일)

문서: specs/LPC-001/ 아래 spec.md, spec-review.md, spec-review-2.md, dev-notes.md, verify-report.md, conformance-report.md, build-state.md, slack-state.md

## 테스트와 린트 재실행 결과

이 문서를 쓰며 sdd/LPC-001 (fde5f94)에서 다시 실행했다.

| 명령 | 결과 |
|---|---|
| `npm test` | 통과 (tests 1644, pass 1644, fail 0) |
| `npm run lint` (`tsc --noEmit`) | 통과 (exit 0) |

E2E, 빌드, 변이 테스트는 이번에 다시 실행하지 않았다. 결과는 아래 릴리스 관문과 verify-report.md(2회차)의 값이다.

## 릴리스 관문

호출 메시지의 `관문 결과:`를 그대로 옮긴다.

> 테스트 통과(1644/1644), E2E 통과(924/924), 추적 통과(추적 검사: 통과, 51개 항목), 변이 분류 미달(가 0건, 나 1건 — web/lib/lp.ts:45 입력 계약 밖 예외 메시지 변이), 변이 점수 통과(95.71% ≥ 90), 미결 0건(toMicroNum 소수 6자리 초과 예외는 질문 수집에서 입력 계약 밖으로 제외)

| 관문 | 값 | 통과 여부 |
|---|---|---|
| 테스트 | 1644/1644 | 통과 |
| E2E | 924/924 | 통과 |
| 추적 | 추적 검사 통과, 51개 항목 | 통과 |
| 변이 분류 | 가 0건, 나 1건 (web/lib/lp.ts:45 입력 계약 밖 예외 메시지 변이) | **미달** |
| 변이 점수 | 95.71% (기준 90) | 통과 |
| 미결 | 0건 (toMicroNum 소수 6자리 초과 예외는 입력 계약 밖으로 제외) | 통과 |

**관문 미달 상태다. 미달 항목을 해결하거나 사람이 사유를 적고 승인하기 전에는 머지하지 않는다.**

미달 항목 설명 (verify-report.md "나"): `web/lib/lp.ts:45:43`의 오류 메시지 템플릿 `` `toMicroNum: …` ``을 빈 템플릿으로 바꾼 변이가 살아남았다. 소수 6자리를 넘는 금액(입력 계약 5.1 밖)에서만 달라지고, 바뀌는 것은 처리되지 않은 예외의 메시지 글자뿐이다. 화면 결과에는 영향이 없다. 사람이 고를 길은 두 가지다.
- (가) 사유("입력 계약 밖, 예외 메시지 글자만 다름")를 적고 승인한다
- (나) 메시지를 고정하는 단위 테스트를 더해 해결한다(그러려면 계약 밖 동작을 스펙에 적어야 한다. 아래 "사람이 결정할 항목" 2번)

## 사람이 결정할 항목

현재 verify-report.md(2회차)와 conformance-report.md(1회차)의 "스펙 질문"은 둘 다 "없음"이라 두 리포트의 내용은 같다. 이전 차수에 나온 스펙 질문(Q13~Q18)은 모두 "현재 구현대로 (테스트 판단: Claude)"로 답해 스펙에 반영되어 있다. 테스트 위임으로 Claude가 판단한 답이므로 사람이 다시 볼 수 있게 함께 적는다.

1. 변이 분류 "나" 1건의 처리(위 릴리스 관문). 사유를 적고 승인할지, 테스트로 해결할지
2. dev-notes.md "구현에서 정한 사항": 소수 6자리를 넘는 금액(입력 계약 5.1 밖)이 들어오면 `toMicroNum`이 예외를 던져 Home 화면 그리기가 실패한다(기존 `web/lib/lps.ts` `toMicro`와 같은 처리). 조용히 잘라 다른 값을 보이는 것보다 보수적이라고 봤다. verify-report는 계약 밖이라 질문으로 올리지 않았고, 관문의 "미결 0건"도 이 항목을 입력 계약 밖으로 제외했다. 나중에 백엔드 응답으로 바뀔 때 형식 검증이 앞단(`web/data/` 경계)에 실제로 있는지는 확인 필요
3. Claude가 답한 스펙 질문 (테스트 위임)
   - Q13: 건수와 마켓 수도 en-US 천 단위 쉼표로 표시(`1,000 open offer(s)`) (출처: verify-report와 conformance-report 둘 다)
   - Q14: "Deposit / Withdraw"는 `href="#/lp_wallet"` 링크, 버튼은 기존 `data-nav`로 이동 (출처: dev-notes, verify-report)
   - Q15: 더한 CSS 규칙들과 배너 안 [Go to Positions] 글자색 `--ink`(`--warn` 아님) (출처: dev-notes, verify-report)
   - Q16: `bannerWithAction` HTML 구조 `banner <tone> banner-act` + `span.banner-text` (출처: dev-notes, verify-report)
   - Q17: `stat`의 `o` 생략은 강조 없음, `sub` 생략과 범위 밖 `tone`은 타입체크가 거부, 빈 `actionHtml`은 버튼 없는 배너 (출처: verify-report)
   - Q18: IF1~IF5의 이름, 위치, id, 선택자를 현재 구현대로 확정 (출처: 스펙의 `[추정]` 항목)
4. 남은 품질 지적(하 3건, verify-report): `lpHome`과 `lpStats`의 같은 계산 중복, `unfMicro`의 겹치는 null 검사, web/app.ts 67행 import 위치. 결과는 같고 지시대로 고치지 않았다. 그대로 둘지

## 스펙 검토가 놓친 것

개발 이후에 나온 항목(Q13~Q18, dev-notes 구현에서 정한 사항)을 spec-review.md, spec-review-2.md와 그 이전 판(5f2d231, 48300cc, acc2a1b, 53de43c)과 대조했다.

검토가 미리 짚은 항목 (놓친 것 아님)
- Q16: 53de43c spec-review.md 5-1이 `bannerWithAction` 결과 구조(`banner <tone>` class, `actionHtml` 순서)가 없다고 지적
- Q17: 53de43c spec-review.md 4-1, 4-2와 spec-review-2.md 4-1이 인자 생략, 빈 값, 범위 밖 `tone`을 지적
- Q18: 5f2d231 spec-review.md, spec-review-2.md 1-1이 IF1~IF4 `[추정]`을 지적
- `toMicroNum` 소수 6자리 초과: 48300cc 이후 검토가 "해당 없음 (입력 계약)"으로 다뤘다

놓친 항목

| 항목 | 내용 | specs/_review-checklist.md에 더할 한 줄 (관점 / 대 볼 것) |
|---|---|---|
| Q13 | 금액은 천 단위 쉼표를 정했지만 같은 화면의 건수·개수 표시 형식은 "정수 그대로"로만 적혀 쉼표 유무가 정해지지 않았다. 예시 데이터가 1000 미만이라 드러나지 않았다 | 숫자 표시 형식 / 금액뿐 아니라 건수·개수처럼 같은 화면에 나오는 모든 숫자에 자릿수 구분, 소수, 단위 표시 규칙이 정해졌는지, 예시가 1,000 이상인 경우도 있는지 |
| Q14 | 이동할 화면만 정하고 컨트롤별 이동 방법(주소 링크인지, 버튼 속성인지)과 그에 따른 요소 종류는 정하지 않았다. 검토는 "FND-001 이동 방식 확인 못함"으로만 남겼다 | 이동 컨트롤의 방식 / 화면을 옮기는 컨트롤마다 링크(`a href`)인지 버튼인지, 어느 이동 방식을 쓰는지, 뒤로 가기와 키보드 조작 결과가 정해졌는지 |
| Q15 | 배너 톤 색만 정하고 톤이 있는 배너 안에 든 버튼·링크의 글자색과, 새로 더할 배치용 CSS 규칙은 정하지 않았다. 검토는 기존 규칙 재사용 여부만 보았다 | 색조 영역 안의 컨트롤 색 / 경고·상태 색조가 칠해진 영역 안에 놓인 버튼과 링크의 글자색이 정해졌는지(영역 색을 이어받는지), 두 테마에서 읽히는지, 새 CSS 규칙을 더한다면 그 목록이 스펙에 있는지 |

## 배포 영향

| 항목 | 영향 |
|---|---|
| DB 스키마 변경과 마이그레이션 | 없음 (이 레포는 정적 웹이고 DB가 없다. 데이터는 web/data/sample.ts이며 이번에 바뀌지 않았다) |
| 환경변수와 설정값 추가·변경 | 없음 (vercel.json, package.json, tsconfig 변경 없음. `.env` 파일 없음) |
| API 변경 중 기존 호출자에게 영향이 있는 것 | 없음 (백엔드 API 없음. 코드 안의 모듈 API는 web/views/components.ts에 `stat`, `bannerWithAction`을 새로 더했을 뿐 기존 함수의 이름·인자·반환은 그대로다. web/app.ts는 `lp_home` 화면 등록 한 줄 추가) |
| 외부 서비스 연동 변경 | 없음 (배포는 기존대로 Vercel이 `deploy` 브랜치 push를 받아 한다) |
| 의존성 추가·버전 변경 | 없음 (package.json, package-lock.json 변경 없음) |

## 배포 전 체크리스트

- [ ] 릴리스 관문 미달(변이 분류 "나" 1건)을 해결하거나, 사람이 사유를 적고 승인했다
- [ ] "사람이 결정할 항목"의 Claude 답변(Q13~Q18)과 `toMicroNum` 예외 동작을 사람이 보고 받아들였다
- [ ] sdd/LPC-001이 main의 최신 커밋을 포함하는지 확인했다(기준 42413c7. 이후 main이 움직였으면 다시 병합하고 `npm test`, `npm run lint`, `npm run e2e`를 다시 돌린다)
- [ ] `npm run build`가 통과한다(Vercel `buildCommand`와 같다)
- [ ] `web/dist/`가 커밋에 들어 있지 않다
- [ ] "스펙 검토가 놓친 것"의 세 줄을 specs/_review-checklist.md에 더할지 정했다

## 배포 후 확인 항목

배포 주소: https://sdd-simple-test.vercel.app/

1. 주소를 열고 상단 역할 선택(`#role`)에서 `lp`를 고른다. 주소가 `#/lp_home`이 되고 제목 "Home"이 보인다. 부제가 `<기관 이름> · approved LP · you see only your institution's offers and positions`이다
2. 요약 4칸이 예시 데이터 기준으로 다음과 같다(스펙 EX1~EX4)
   - USDC in wallet "420,000", 보조 줄 "0x5c3d…71a0 · debited only when a borrower takes your offer · Deposit / Withdraw"
   - Open offers "300,000", "USDC not yet taken · 1 open offer(s)"
   - Positions (active) "1,700,000", "USDC lent · 1,717,920 due at maturity"
   - Claimable "302,450"(경고 색조), "USDC · 1 market(s) · ready to claim"
3. 경고 배너 "Repayment is ready to claim in 1 market(s). It is not paid out automatically."와 [Go to Positions]가 보인다. 승인 해제 배너는 없다
4. 이동: "Deposit / Withdraw" → `#/lp_wallet`, [Go to Positions] → `#/lp_lending`, [Post or manage offers] → `#/lp_offers`, [Positions and claims] → `#/lp_lending`, [Deposit or withdraw] → `#/lp_wallet`. Tab으로 포커스해 Enter로도 같게 이동하고, 브라우저 뒤로 가기로 Home에 돌아온다
5. 라이트·다크 두 테마에서 Claimable 값 색조, 배너, 배너 안 버튼 글자가 읽힌다
6. 브라우저 폭을 400px로 줄여도 본문 전체가 가로로 스크롤되지 않는다
7. 개발자 도구 콘솔에 오류가 없다
8. 다른 역할(기존 화면)로 바꿔 기존 화면이 그대로 보이는지 한두 곳 확인한다(기존 함수와 CSS 규칙은 바뀌지 않았다)

## 롤백 방법

- 정적 웹이고 DB·설정 변경이 없어 코드만 되돌리면 된다
- 가장 빠른 방법: Vercel 대시보드에서 이전 배포(LPC-001 병합 직전 `deploy` 커밋의 배포)를 다시 Promote한다
- 코드로 되돌리기: main에서 LPC-001 병합 커밋을 `git revert -m 1 <병합 커밋>`으로 되돌리고, `deploy`를 그 커밋으로 올린다(`/sdd-cloud`의 push 범위에서 지휘자가 한다)
- 되돌리면 `lp_home`은 LPC-001 이전 상태(FND-001의 미구현 화면 처리로 보임. 실제 표시는 확인 필요)로 돌아간다. `stat`, `bannerWithAction`을 쓰는 다른 스펙(LPC-002 이후)이 이미 병합되었다면 함께 영향을 받으므로, 그때는 revert 대신 이전 배포 Promote를 쓴다

## MR 설명 초안

```
[LPC-001] LP Console › Home — 요약

## 무엇이 바뀌나
- LP 역할의 첫 화면 Home(#/lp_home)을 만든다
  - 요약 4칸: USDC in wallet, Open offers, Positions (active), Claimable
  - 수령 가능 금액이 있으면 경고 배너와 [Go to Positions]
  - Shortcuts 버튼 3개(Offers, Positions, Wallet)
- 자기 기관 행만 계산하고, 금액은 USDC 최소 단위 정수로 더해 표시할 때 한 번만 반올림한다
- 뒤의 LPC 화면이 같이 쓸 공통 부품 stat(), bannerWithAction()과 CSS 규칙을 새로 더한다. 기존 함수와 규칙은 바꾸지 않았다

## 변경 파일
- 새 파일: web/lib/lp.ts, web/views/lp-stats.ts, web/views/lp-home.ts
- 추가만: web/views/components.ts, web/styles.css
- web/app.ts: lp_home 화면 등록 한 줄과 import

## 검증
- npm test 1644/1644, npm run lint 통과, E2E 924/924
- 추적 검사 통과(51개 항목), 변이 점수 95.71%(기준 90)
- 변이 분류 미달: "나" 1건(web/lib/lp.ts:45, 입력 계약 밖 소수 6자리 초과 금액의 예외 메시지 글자). 사람의 사유 기재와 승인 필요

## 배포 영향
- DB, 환경변수, 외부 연동, 의존성 변경 없음. 기존 공통 부품 API 변경 없음

## 사람이 볼 것
- 변이 분류 "나" 1건 처리
- 테스트 위임으로 Claude가 답한 Q13~Q18(건수 쉼표, 이동 방식, 배너 안 버튼 글자색, 배너 HTML 구조, 인자 생략 동작, IF 이름 확정)
- 소수 6자리 초과 금액에서 toMicroNum이 예외를 던지는 동작

자세한 내용: specs/LPC-001/release-notes.md

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018M6rXTRtPPvDfmfR5nxYT7
```
