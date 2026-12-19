## 개발 명령

agent는 아래 명령으로 통과 여부를 판정한다. 레포 루트에서 그대로 실행되는 명령이다.

- 의존성 설치: `npm install`
- 테스트: `npm test`
- 린트: `npm run lint` (지금은 타입체크와 같다)
- 빌드: `npm run build` (`web/app.ts`를 `web/dist/app.js`로 묶는다. E2E 명령이 먼저 실행한다)
- 타입체크: `npm run typecheck`
- E2E 테스트: `npm run e2e`
- 변이 테스트: `npx stryker run --mutate {files}`
- 변이 점수 기준: 90

E2E 테스트는 `e2e/*.test.ts`에 둔다. `e2e/helpers.ts`의 `openApp()`이 `web/` 폴더를 로컬 서버로 띄우고 컴퓨터에 설치된 Chrome으로 연다. 단위 테스트(`test/`)와 따로 실행된다.
변이 테스트의 `{files}`는 변경된 소스 파일을 쉼표로 이은 목록이다. 줄 범위를 붙일 수 있다. 예: `npx stryker run --mutate web/lib/format.ts:10-20,web/app.ts`. 실행에 몇 분이 걸린다. 결과는 터미널 표와 `reports/mutation.json`에 나온다.

## 구조

- 기술 스택: TypeScript(strict) 정적 웹. 화면 코드는 esbuild로 `web/dist/app.js` 하나로 묶어 브라우저에서 연다. 실행 시 외부 라이브러리는 쓰지 않는다. 테스트는 Node.js 22의 node:test를 tsx로 실행한다.
- 모든 코드는 `.ts`로 쓴다. 새 `.js` 파일을 만들지 않는다. `any`를 쓰지 않고, 화면 함수와 계산 함수의 인자와 반환 타입을 적는다. import는 `./lib/format.ts`처럼 확장자까지 적는다.
- 스펙과 기획 문서에 적힌 `web/**/*.js`, `test/*.test.js`, `e2e/*.test.js` 경로는 같은 이름의 `.ts` 파일을 뜻한다(스펙은 JavaScript 시절에 썼다). 기획 문서의 프로토타입 코드는 JavaScript지만 동작만 참고하고 TypeScript로 옮긴다.
- `web/index.html`: 진입점. 메뉴와 본문 틀만 있고 `dist/app.js`를 읽는다. `web/dist/`는 빌드 결과라 커밋하지 않는다.
- `web/app.ts`: 메뉴와 화면 전환, 이벤트 연결. DOM을 만지는 코드는 이 파일에만 둔다.
- `web/views/`: 화면. 화면 함수는 데이터를 받아 HTML 문자열을 돌려주는 순수 함수로 쓴다. Node에서 테스트할 수 있어야 한다.
- `web/lib/`: 계산과 표시 도우미. DOM에 의존하지 않는다.
- `web/data/sample.ts`: 예시 데이터(`SAMPLE`과 상수들). 타입은 값에서 추론한다(`typeof SAMPLE`). 나중에 백엔드 응답으로 바뀔 자리다.
- `web/styles.css`: 색과 글꼴 토큰, 공통 부품(card, table, badge).
- 테스트 위치와 파일 이름 규칙: 단위 테스트는 `test/*.test.ts`, E2E 테스트는 `e2e/*.test.ts`

## 기획 문서

- 기획 문서는 `docs/planning/`에 있다. 스펙 단위마다 한 파일이고, `00-common.md`는 모든 스펙이 함께 쓰는 공통 문서다.
- 예시 데이터 `web/data/sample.ts`는 기획서 시뮬레이터의 초기 데이터를 그대로 옮긴 것이다. 필드 이름과 뜻을 바꾸지 않는다. 항목 설명은 공통 문서 7장에 있다.
- 이번 개발 범위는 기획서의 1단계(우선 개발)다. 2단계 요소는 만들지 않는다.

## 화면 규칙

- 화면 라벨은 영어로 쓴다(기획서의 화면 표기를 따른다).

- 화면의 값은 `web/data/`에서 받아 그린다. 화면 코드에 데이터 값을 직접 적지 않는다.
- 사용자 입력이나 데이터 값을 HTML에 넣을 때는 반드시 `esc()`를 거친다.
- 색은 `styles.css`의 토큰으로만 쓴다. 라이트와 다크 두 테마에서 모두 읽혀야 한다. 색만으로 상태를 구분하지 않고 글자나 배지를 함께 쓴다.
- 넓은 표는 `.table-wrap` 안에 두어 그 안에서만 가로로 스크롤되게 한다. 본문 전체가 가로로 스크롤되면 안 된다. 폭 400px에서도 깨지지 않아야 한다.
- 모든 입력 컨트롤에 고정 id를 주고, 키보드로 조작할 수 있게 한다.

## SDD 규칙

- 스펙은 `specs/<ID>/spec.md`에 둔다.
- 상태가 "승인"인 스펙만 구현한다.
- 작업 브랜치는 `sdd/<ID>`를 쓴다.
- agent는 배포를 실행하지 않는다. 배포는 Vercel이 `deploy` 브랜치 push를 받아 스스로 한다(`vercel.json`). `/sdd-cloud`는 스펙을 main에 병합할 때만 `deploy`를 main과 같은 커밋으로 올린다. 머지는 "## Slack 질문"의 `테스트 위임: 예`일 때 `/sdd-cloud`가 완료된 `sdd/<ID>`를 main에 병합하는 경우만 허용한다. push는 `/sdd-cloud`를 실행하는 지휘자만, 그 스킬이 정한 범위(`sdd/<ID>` 브랜치, 상태 브랜치 `sdd-state`, main 병합, 배포 브랜치 `deploy`)에서 한다. 서브에이전트는 push하지 않는다.
- SDD 키트(에이전트, `/sdd-spec`, `/sdd-build`, `/sdd-cloud`)는 `.claude/`에 들어 있다. 클라우드 세션도 이것을 쓴다.

## Slack 질문
- 전송: 봇
- 스레드: 하나
- 보낼 곳: D0CT1CSNTPT
- 답변 허용: U0AH524UAAD
- 테스트 위임: 예
- 배포 주소: https://sdd-simple-test.vercel.app/
- 상태 위치: sdd-state
- 지켜보기 예약 작업: 없음
- 병합 커밋 작성자: Rupee Park <dongdongwoo@users.noreply.github.com>
