# MKT-007 dev-notes

## 상태: 중단 (최초 개발, 구현 전)

스펙 사이의 모순 때문에 구현을 시작하지 않았다. 코드와 테스트는 바꾸지 않았다.

### 중단 사유: AC28 · AC33(주소 매개변수)과 FND-001 R7 · AC110(탭 이외 쿼리 제거)이 서로 맞지 않는다

- MKT-007 AC28, AC33, EX13, EX15, 5장 연결 표, Q9 답: [Open in Borrow]와 Grade 배지는 route `borrow`로 이동하면서 "화면 주소에 매개변수 `market`=마켓 `id`(와 `grade`=Grade)를 붙인다". 5장은 "BRW-001이 받아 필터 초기값으로 쓴다"고 한다.
- FND-001 R7, AC110, 6절: 주소에 "탭 이외의 쿼리"가 있으면 연 화면의 바른 주소(`#/k`, `#/k/i`, `?tab=t`만)로 현재 이력 항목을 바꿔 쓴다(replace). MKT-007 5장도 "주소 문자열 형식은 FND-001이 정한다"고 한다.
- 지금 main의 라우터(`web/lib/route.ts` `resolveRoute`, `web/app.ts` `navigate`)로 확인한 결과:
  - `resolveRoute('#/borrow?market=MKT-1120', 'ops', data).hash` → `#/borrow`
  - `resolveRoute('#/borrow?market=MKT-1120&grade=Caution', 'ops', data).hash` → `#/borrow`
  - `navigate(key, id, tab)`는 탭 말고 다른 매개변수를 받지 않는다.
- 그래서 둘 중 하나를 골라야 한다. 어느 쪽이든 한 스펙을 어긴다.
  - (가) FND-001대로 둔다: 이동한 뒤 주소에서 `market`, `grade`가 곧바로 지워진다. AC28 · AC33의 "화면 주소에 매개변수를 붙인다"가 관찰되지 않고, BRW-001이 받을 값도 남지 않는다.
  - (나) 라우터가 `borrow`의 `market`, `grade`를 남기게 고친다: FND-001 R7 · AC110("탭 이외의 쿼리"는 바른 주소에서 빠진다)을 어기고, 이 스펙 범위 밖인 공통 주소 형식(FND-001 소관)을 바꾼다.
- BRW-001 스펙에도 이 매개변수를 받는 항목이 없다(`specs/BRW-001/spec.md`에 `market` 매개변수, MKT-007 언급 없음).

### 정해 달라고 할 것

1. FND-001 R7 · AC110에 "route `borrow`의 `market`, `grade` 쿼리는 바른 주소에 남긴다"(또는 매개변수 일반 규칙)를 더하는가, 아니면 MKT-007 AC28 · AC33의 전달 방식을 주소 매개변수가 아닌 것(예: 화면 조작 상태)으로 바꾸는가?
2. (1)에서 주소에 남긴다면 바른 주소에서 `tab`과 `market`, `grade`의 순서, 인코딩, 값이 마켓 `id`나 Grade 이름이 아닐 때의 처리, 이 주소를 연 뒤 Borrow 필터를 바꿨을 때 주소를 고치는지를 어느 스펙이 정하는가?

### 그 밖에 확인한 것

- 4.1 EX3, EX4, EX5, EX6의 LTV와 Grade 건수를 예시 데이터로 다시 계산했고 스펙과 같다(MKT-1120 50.78% · 51.86%, MKT-1209 56.93% · 50.49%, MKT-0309A 36.55%, MKT-1031 활성 0건).

## AC별 구현 위치
없음 (구현 전 중단)

## 실행한 명령과 결과
- `npx tsx <scratchpad>/r.ts`: 위 `resolveRoute` 결과 확인
- `npx tsx <scratchpad>/ex.ts`: 예시 LTV 재계산
- 테스트, 린트, 타입체크: 코드 변경이 없어 실행하지 않았다

## 테스트 이의
없음

## 검증 담당에게 알릴 것
없음

## 구현에서 정한 사항
없음

## 스펙과 다르게 구현한 부분
없음
