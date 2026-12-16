// Dashboard 화면(DASH-001). 데이터를 받아 HTML 문자열을 돌려주는 순수 함수다.
import { esc, fmt } from '../lib/format.ts';
import { GT } from '../data/sample.ts';
import type { DashData, Dec, Grade } from '../lib/dashboard.ts';
import { dashSummary, roundFixed } from '../lib/dashboard.ts';
import type { Tone } from './components.ts';
import { badge, pageHead } from './components.ts';

/** [Open] 버튼의 고정 id(AC22, 5.2). */
export const DASH_OPEN_IDS = {
  earn: 'dash-open-earn',
  borrow: 'dash-open-borrow',
  markets: 'dash-open-markets',
} as const;

type CardKey = keyof typeof DASH_OPEN_IDS;

const TONES: readonly Tone[] = ['ok', 'neu', 'warn', 'bad', 'info'];

function toneOf(g: Grade): Tone {
  const t = GT[g];
  const found = TONES.find((x) => x === t);
  if (!found) throw new Error(`알 수 없는 배지 색조 ${t}`);
  return found;
}

/** 금액 표시: 정확한 합을 소수 `digits`자리로 한 번 반올림해 fmt로 쓴다. */
function money(d: Dec, digits: number): string {
  return fmt(roundFixed(d, digits), digits);
}

/** 정수 표시(AC23). */
function int(n: number): string {
  return fmt(n, 0);
}

/** 라벨과 값 한 줄. `valueHtml`은 이미 이스케이프된 HTML이다. */
function row(label: string, valueHtml: string): string {
  return `<div class="kv-row"><span class="k">${esc(label)}</span><span class="v">${valueHtml}</span></div>`;
}

function card(key: CardKey, title: string, rows: string): string {
  return (
    `<section class="card dash-card" data-card="${key}">` +
    `<div class="ch"><h2>${esc(title)}</h2><button type="button" class="btn sm" id="${DASH_OPEN_IDS[key]}" data-nav="${key}">Open</button></div>` +
    `<div class="kv">${rows}</div></section>`
  );
}

const GRADE_BADGES: ReadonlyArray<readonly [string, Grade]> = [
  ['S', 'Safe'],
  ['N', 'Normal'],
  ['C', 'Caution'],
  ['L', 'Liquidatable'],
];

/** Dashboard 화면(R1~R4, R7~R9). */
export function dashboardHtml(data: DashData): string {
  const s = dashSummary(data);
  const grades = GRADE_BADGES.map(([k, g]) => badge(`${k} ${int(s.borrow.grades[g])}`, toneOf(g))).join(' ');
  const earn = card(
    'earn',
    'Earn',
    row('TVL', esc(`USDC ${money(s.earn.tvl, 1)}M`)) + row('Depositors', esc(int(s.earn.depositors))) + row('Liquidity warnings', esc(int(s.earn.liquidityWarnings))),
  );
  const borrow = card(
    'borrow',
    'Borrow',
    row('Borrowed', esc(`USDC ${money(s.borrow.borrowed, 0)}`)) +
      row('Active positions', esc(int(s.borrow.activePositions))) +
      row('Grade', `<span class="grades">${grades}</span>`) +
      row('LP supplied', esc(`USDC ${money(s.borrow.lpSupplied, 0)}`)),
  );
  const markets = card(
    'markets',
    'Markets',
    row('Active markets', esc(int(s.markets.active))) +
      row('Pending registration', esc(int(s.markets.pending))) +
      row('New borrow blocked', esc(int(s.markets.blocked))) +
      row('Maturing in 7 days', esc(int(s.markets.maturing7))) +
      row('Oracle delayed · paused', esc(int(s.markets.oracle))),
  );
  return `${pageHead({ title: 'Dashboard', sub: 'Earn · Borrow · Markets' })}<div class="dash-cards">${earn}${borrow}${markets}</div>`;
}
