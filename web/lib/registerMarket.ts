// Markets › Register market 계산(MKT-003). DOM에 의존하지 않는다.
// 체인 읽기는 예시 데이터 `markets`, `gates`, `collat` 조회로 대신한다(5장).
// 게이트 표시는 공통 문서 8장 `gname`(EARN-003과 같은 `vaultGateText`), 기본 게이트 주소는 `mEG`·`mLG`(MKT-004의 `marketEg`·`marketLg`)를 쓴다.
import { MKT_AT_MATURITY, MKT_LOAN_TOKEN } from '../data/sample.ts';
import type { GateMarket } from './gates.ts';
import { marketEg, marketLg } from './gates.ts';
import type { MktCollat } from './markets.ts';
import { collatOf } from './markets.ts';
import type { GateInfo } from './vault.ts';
import { vaultGateText } from './vault.ts';
import { RV_TEXT } from './registerVault.ts';

/** 이 모달이 읽는 마켓 필드. */
export type RmMarket = GateMarket & { inc: number };

/** 조건 표가 읽는 데이터. */
export interface RmData {
  collat: readonly MktCollat[];
  gates: readonly GateInfo[];
}

/** 읽기 결과. 성공이면 찾은 마켓, 실패면 앞뒤 공백을 지운 입력값(AC10, AC13). */
export type RmReadResult<M extends RmMarket> = { kind: 'ok'; market: M } | { kind: 'none'; addr: string };

/** 화면 글자(AC1, AC2, AC4, AC10, AC14, AC40). 버튼 글자와 비활성 이유는 EARN-003 Register vault와 같다. */
export const RM_TEXT = {
  title: 'Register market',
  banner: 'Markets are created on-chain by the Market Risk Manager (STK). Enter the Market ID they sent. There is no automatic detection.',
  idLabel: 'Market ID',
  placeholder: '0x…',
  read: RV_TEXT.read,
  cancel: RV_TEXT.cancel,
  submit: RV_TEXT.submit,
  readFirst: RV_TEXT.readFirst,
  notFound: 'No unregistered market with this ID.',
} as const;

/** 조건 표 머리(AC14). */
export const RM_COLUMNS: readonly string[] = ['On-chain term', 'Value'];

/**
 * 대조 규칙(R2, AC7~AC9): 입력의 앞뒤 공백을 지운 값 전체와 `addr` 전체를 소문자로 비교한다.
 * 상태가 Unregistered인 마켓 가운데 목록 순서에서 처음 맞는 것을 돌려준다.
 */
export function matchMarket<M extends RmMarket>(input: string, markets: readonly M[]): M | undefined {
  const key = input.trim().toLowerCase();
  return markets.find((m) => m.status === 'Unregistered' && m.addr.toLowerCase() === key);
}

/** [Read from chain](R2~R4, AC10, AC13). */
export function readMarket<M extends RmMarket>(input: string, markets: readonly M[]): RmReadResult<M> {
  const m = matchMarket(input, markets);
  return m ? { kind: 'ok', market: m } : { kind: 'none', addr: input.trim() };
}

/** 조건 표의 행 [이름, 값](AC14~AC16). */
export function termRows(m: RmMarket, data: RmData): [string, string][] {
  const gname = (addr: string): string => vaultGateText({ vg: addr }, data.gates);
  return [
    ['Loan token · Collateral', `${MKT_LOAN_TOKEN} · ${m.col}`],
    ['LLTV · Liquidation incentive', `${m.lltv}% · ${m.inc}%`],
    ['Oracle', collatOf(m.col, data)?.oracle ?? '—'],
    ['Maturity · At maturity', `${m.mat} 00:00 UTC · ${MKT_AT_MATURITY}`],
    ['Enter gate · Liquidator gate', `${gname(marketEg(m))} · ${gname(marketLg(m))}`],
  ];
}

/** 만들 승인 요청의 내용(R6, AC19, 5장). id · by · at · status와 감사 기록은 공통 `newReq`가 정한다. */
export function marketRegisterRequest(m: Pick<RmMarket, 'id' | 'col' | 'mat' | 'lltv'>): {
  type: 'mkt_register';
  target: string;
  summary: string;
  payload: { id: string };
} {
  return { type: 'mkt_register', target: m.id, summary: `${m.col} · ${m.mat} · LLTV ${m.lltv}%`, payload: { id: m.id } };
}
