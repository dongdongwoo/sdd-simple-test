// LP Console 요약 4칸(LPC-001 IF2, R3~R6, R10). Home, Offers, Positions 화면이 같은 내용으로 쓴다.
// 데이터를 받아 HTML 문자열을 돌려주는 순수 함수다. DOM에 의존하지 않는다.
import { esc, fmt } from '../lib/format.ts';
import type { LpAccount, LpData } from '../lib/lp.ts';
import { fmtMicro, lpSummary } from '../lib/lp.ts';
import { formatHash } from '../lib/route.ts';
import { stat } from './components.ts';

/** 요약 4칸의 고정 id(IF4). */
export const LP_STATS_IDS = {
  walletLink: 'lp-stat-wallet-link',
} as const;

/** 요약 4칸의 글자(AC4~AC11, AC23). */
export const LP_STATS_TEXT = {
  wallet: 'USDC in wallet',
  walletNote: 'debited only when a borrower takes your offer',
  walletLink: 'Deposit / Withdraw',
  open: 'Open offers',
  active: 'Positions (active)',
  claim: 'Claimable',
  ready: ' · ready to claim',
} as const;

/** 건수, 마켓 수 표시(AC21). */
function int(n: number): string {
  return fmt(n, 0);
}

/** 요약 4칸 HTML(R3~R6, R10, AC27). 보조 줄 안의 데이터 글자는 esc()를 거쳐 넣는다. */
export function lpStats(data: LpData, lpa: LpAccount): string {
  const s = lpSummary(data, lpa);
  const T = LP_STATS_TEXT;
  const link = `<a href="${esc(formatHash('lp_wallet'))}" id="${LP_STATS_IDS.walletLink}">${esc(T.walletLink)}</a>`;
  const walletSub = `${esc(lpa.wallet)} · ${esc(T.walletNote)} · ${link}`;
  const openSub = esc(`USDC not yet taken · ${int(s.openCount)} open offer(s)`);
  const activeSub = esc(`USDC lent · ${fmtMicro(s.activeRecvMicro)} due at maturity`);
  const hasClaim = s.claimRows > 0;
  const claimSub = esc(`USDC · ${int(s.claimMarkets)} market(s)${hasClaim ? T.ready : ''}`);
  return (
    '<div class="stats lp-stats">' +
    stat(T.wallet, fmtMicro(s.balMicro), walletSub) +
    stat(T.open, fmtMicro(s.openMicro), openSub) +
    stat(T.active, fmtMicro(s.activeSupMicro), activeSub) +
    stat(T.claim, fmtMicro(s.claimMicro), claimSub, { warn: hasClaim }) +
    '</div>'
  );
}
