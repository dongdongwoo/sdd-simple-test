// LP Console › Home 화면(LPC-001 IF3, R1~R9). 데이터를 받아 HTML 문자열을 돌려주는 순수 함수다. DOM에 의존하지 않는다.
// 이동은 버튼의 `data-nav`(화면 키)로 app.ts가 한다.
import { esc, fmt } from '../lib/format.ts';
import type { LpAccount, LpData } from '../lib/lp.ts';
import { lpSummary } from '../lib/lp.ts';
import { bannerWithAction, pageHead } from './components.ts';
import { lpStats } from './lp-stats.ts';

/** Home의 고정 id(IF4). */
export const LP_HOME_IDS = {
  goPositions: 'lp-home-go-positions',
  scOffers: 'lp-home-sc-offers',
  scPositions: 'lp-home-sc-positions',
  scWallet: 'lp-home-sc-wallet',
} as const;

/** Home의 글자(AC3, AC13, AC17). */
export const LP_HOME_TEXT = {
  title: 'Home',
  subTail: "approved LP · you see only your institution's offers and positions",
  goPositions: 'Go to Positions',
  shortcuts: 'Shortcuts',
  scOffers: 'Post or manage offers',
  scPositions: 'Positions and claims',
  scWallet: 'Deposit or withdraw',
  scNote: 'Offers are posted from the Offers menu. Borrowers only take offers; approved LPs and Earn vaults only post them.',
} as const;

/** 수령 안내 배너 문구(AC13). */
export function claimBannerText(markets: number): string {
  return `Repayment is ready to claim in ${fmt(markets, 0)} market(s). It is not paid out automatically.`;
}

function navButton(label: string, id: string, key: string, cls: string): string {
  return `<button type="button" class="${cls}" id="${id}" data-nav="${esc(key)}">${esc(label)}</button>`;
}

/** Home HTML(R1~R9, AC19): 화면 머리 → 요약 4칸 → 수령 안내 배너(있을 때) → Shortcuts 카드. */
export function lpHome(data: LpData, lpa: LpAccount): string {
  const T = LP_HOME_TEXT;
  const s = lpSummary(data, lpa);
  const head = pageHead({ title: T.title, sub: `${lpa.name} · ${T.subTail}` });
  const claim =
    s.claimMicro > 0
      ? bannerWithAction(claimBannerText(s.claimMarkets), 'warn', navButton(T.goPositions, LP_HOME_IDS.goPositions, 'lp_lending', 'btn sm'))
      : '';
  const shortcuts =
    `<section class="card lp-sc"><h2>${esc(T.shortcuts)}</h2><div class="row">` +
    navButton(T.scOffers, LP_HOME_IDS.scOffers, 'lp_offers', 'btn p') +
    navButton(T.scPositions, LP_HOME_IDS.scPositions, 'lp_lending', 'btn') +
    navButton(T.scWallet, LP_HOME_IDS.scWallet, 'lp_wallet', 'btn') +
    `</div><div class="muted">${esc(T.scNote)}</div></section>`;
  return head + lpStats(data, lpa) + claim + shortcuts;
}
