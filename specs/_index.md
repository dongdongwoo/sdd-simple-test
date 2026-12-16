# 1단계 스펙 목록

- 기획서: docs/planning/source/2026-12-09_proposal_admin-earn-borrow.html (1단계 화면)
- 상태: 31건 모두 초안. 스펙마다 초안 작성, 독립 검토 2회, 검토 반영까지 마쳤다. 미결 질문은 모두 답변 전이고 개발은 시작하지 않았다.
- 스펙 파일은 브랜치 `sdd/<ID>`의 `specs/<ID>/spec.md`에 있다. 검토 리포트는 같은 폴더의 `spec-review.md`, `spec-review-2.md`다.
- 여러 스펙에 걸친 결정은 `specs/_common-decisions.md`, 스펙 사이의 불일치는 `specs/_cross-check.md`에 있다.

| ID | 화면 | 선행 스펙 | 요구사항 | AC | 예시 | 미결 질문 | 추정 표시 |
|---|---|---|---|---|---|---|---|
| FND-001 | 공통 틀 — 화면 틀 · 메뉴 · 역할 · 공통 부품 | 없음 | 23 | 51 | 17 | 23 | 14 |
| DASH-001 | Dashboard — Earn · Borrow · Markets 요약 | FND-001 | 7 | 18 | 17 | 12 | 1 |
| APR-001 | Approvals › Lending — 요청 목록 | FND-001 | 10 | 22 | 21 | 11 | 2 |
| APR-002 | Approvals › Request — 검토 · 승인 · 반려 | FND-001, APR-001, LST-001 | 15 | 44 | 19 | 18 | 1 |
| EARN-001 | Earn › Vault List | FND-001 | 14 | 29 | 11 | 22 | 5 |
| EARN-002 | Earn › Vault 토글 — New deposits · Exposed | FND-001, EARN-001, EARN-004, APR-002 | 10 | 32 | 13 | 20 | 3 |
| EARN-003 | Earn › Register vault (Modal) | FND-001, EARN-001, APR-002 | 11 | 26 | 13 | 16 | 0 |
| EARN-004 | Earn › Vault Detail — Overview · Depositors | FND-001, EARN-001 | 13 | 40 | 17 | 20 | 1 |
| BRW-001 | Borrow › Position List — All 뷰 | FND-001 | 13 | 35 | 22 | 18 | 1 |
| BRW-002 | Borrow › Position List — Maturity 뷰 | FND-001, BRW-001 | 12 | 38 | 12 | 15 | 0 |
| BRW-003 | Borrow › Position List — Liquidation 뷰 | FND-001, BRW-001 | 12 | 25 | 11 | 9 | 1 |
| BRW-004 | Borrow › Position Detail | FND-001, BRW-001 | 10 | 40 | 21 | 16 | 1 |
| MKT-001 | Markets › Market List — Markets 탭 | FND-001 | 17 | 39 | 24 | 12 | 3 |
| MKT-002 | Markets › Market 토글 — New Borrow Blocked · Exposed | FND-001, MKT-001, MKT-007, APR-002 | 11 | 27 | 18 | 10 | 3 |
| MKT-003 | Markets › Register market (Modal) | FND-001, MKT-001, APR-002 | 11 | 28 | 13 | 15 | 0 |
| MKT-004 | Markets › Gates 탭 — 게이트 목록 · 명단 조회 | FND-001, MKT-001 | 12 | 36 | 16 | 13 | 5 |
| MKT-005 | Markets › Gates 조작 — 동기화 재시도 · 청산자 추가 · 해제 | FND-001, MKT-004, APR-002 | 13 | 35 | 13 | 17 | 3 |
| MKT-006 | Markets › Register gate (Modal) | FND-001, MKT-004, APR-002 | 10 | 29 | 15 | 18 | 5 |
| MKT-007 | Markets › Market Detail — Overview · History | FND-001, MKT-001 | 14 | 33 | 16 | 20 | 0 |
| LPS-001 | Liquidity Providers › LP List — 목록 · 해제 | FND-001, APR-002 | 12 | 29 | 15 | 14 | 1 |
| LPS-002 | Liquidity Providers › Register LP (Modal) | FND-001, LPS-001, APR-002 | 11 | 25 | 11 | 12 | 11 |
| LST-001 | Lending Settings — 조회 | FND-001 | 19 | 31 | 29 | 10 | 3 |
| LST-002 | Lending Settings › Request change (Modal) | FND-001, LST-001, APR-002 | 14 | 30 | 20 | 17 | 4 |
| LST-003 | Lending Settings › 승인 담보 추가 · 제거 | FND-001, LST-001, APR-002 | 10 | 27 | 15 | 13 | 0 |
| LPC-001 | LP Console › Home — 요약 | FND-001 | 11 | 21 | 13 | 9 | 4 |
| LPC-002 | LP Console › Offers — 내 오퍼 · 취소 · 게시 가능 마켓 | FND-001, LPC-001 | 15 | 37 | 13 | 18 | 1 |
| LPC-003 | LP Console › Post offer A안 — 오퍼 목록 (Modal) | FND-001, LPC-002 | 17 | 40 | 14 | 22 | 0 |
| LPC-004 | LP Console › Post offer B안 — 참고 금리 1개 (Modal) | FND-001, LPC-002 | 15 | 39 | 17 | 22 | 0 |
| LPC-005 | LP Console › Positions · Claim | FND-001, LPC-001 | 11 | 36 | 13 | 13 | 1 |
| LPC-006 | LP Console › Wallet — 잔액 · 이체 내역 · Deposit | FND-001, LPC-001 | 8 | 17 | 8 | 5 | 6 |
| LPC-007 | LP Console › Withdraw (Modal) | FND-001, LPC-006 | 13 | 32 | 16 | 14 | 1 |
| 합계 | 31건 |  | 394 | 991 | 493 | 474 | 81 |
