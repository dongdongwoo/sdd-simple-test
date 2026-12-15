## 개발 명령

agent는 아래 명령으로 통과 여부를 판정한다. 레포 루트에서 그대로 실행되는 명령이다.

- 의존성 설치: `npm install`
- 테스트: `npm test`
- 린트: `npm run lint`
- 타입체크: 없음
- E2E 테스트: `npm run e2e`
- 변이 테스트: `npx stryker run --mutate {files}`
- 변이 점수 기준: 90

E2E 테스트는 `e2e/*.test.js`에 둔다. `e2e/helpers.js`의 `openApp()`이 `web/` 폴더를 로컬 서버로 띄우고 컴퓨터에 설치된 Chrome으로 연다. 단위 테스트(`test/`)와 따로 실행된다.
변이 테스트의 `{files}`는 변경된 소스 파일을 쉼표로 이은 목록이다. 줄 범위를 붙일 수 있다. 예: `npx stryker run --mutate web/lib/format.js:10-20,web/app.js`. 실행에 몇 분이 걸린다. 결과는 터미널 표와 `reports/mutation.json`에 나온다.

## 구조

- 기술 스택: 빌드 없는 정적 웹. 브라우저 ES 모듈, 외부 라이브러리 없음. 테스트는 Node.js 22의 node:test.
- `web/index.html`: 진입점. 메뉴와 본문 틀만 있다.
- `web/app.js`: 메뉴와 화면 전환, 이벤트 연결. DOM을 만지는 코드는 이 파일에만 둔다.
- `web/views/`: 화면. 화면 함수는 데이터를 받아 HTML 문자열을 돌려주는 순수 함수로 쓴다. Node에서 테스트할 수 있어야 한다.
- `web/lib/`: 계산과 표시 도우미. DOM에 의존하지 않는다.
- `web/data/sample.js`: 예시 데이터. 나중에 백엔드 응답으로 바뀔 자리다.
- `web/styles.css`: 색과 글꼴 토큰, 공통 부품(card, table, badge).
- 테스트 위치와 파일 이름 규칙: 단위 테스트는 `test/*.test.js`, E2E 테스트는 `e2e/*.test.js`

## 화면 규칙

- 화면의 값은 `web/data/`에서 받아 그린다. 화면 코드에 데이터 값을 직접 적지 않는다.
- 사용자 입력이나 데이터 값을 HTML에 넣을 때는 반드시 `esc()`를 거친다.
- 색은 `styles.css`의 토큰으로만 쓴다. 라이트와 다크 두 테마에서 모두 읽혀야 한다. 색만으로 상태를 구분하지 않고 글자나 배지를 함께 쓴다.
- 넓은 표는 `.table-wrap` 안에 두어 그 안에서만 가로로 스크롤되게 한다. 본문 전체가 가로로 스크롤되면 안 된다. 폭 400px에서도 깨지지 않아야 한다.
- 모든 입력 컨트롤에 고정 id를 주고, 키보드로 조작할 수 있게 한다.

## SDD 규칙

- 스펙은 `specs/<ID>/spec.md`에 둔다.
- 상태가 "승인"인 스펙만 구현한다.
- 작업 브랜치는 `sdd/<ID>`를 쓴다.
- agent는 push, 머지, 배포를 실행하지 않는다.
