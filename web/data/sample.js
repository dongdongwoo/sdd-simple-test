// 예시 데이터. 실제 데이터가 아니다.
// 화면 코드는 값을 직접 적지 않고 이 모듈에서 받아 쓴다. 나중에 백엔드 응답으로 바꿀 자리다.

export const SAMPLE = {
  // 기준 시각
  today: '2026-11-17T08:00:00Z',

  // 마켓 목록. borrowed, supplied 단위는 백만 USD.
  markets: [
    { id: 'MKT-0001', collateral: 'ACRED', lltv: 55, borrowed: 1.82, supplied: 2.4 },
    { id: 'MKT-0002', collateral: 'BUIDL', lltv: 50, borrowed: 0, supplied: 1.3 },
    { id: 'MKT-0003', collateral: 'tAAPL', lltv: 45, borrowed: 0, supplied: 0 },
  ],
};
