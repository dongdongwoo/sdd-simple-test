// 화면 키, 메뉴, 화면 주소, 위치 표시(FND-001 R1, R2, R4, R7~R10, R24, 5.4). DOM에 의존하지 않는다.
import { LPA } from '../data/sample.ts';
import type { Data, RoleKey } from './state.ts';
import { isLpRole } from './state.ts';

export type Frame = 'admin' | 'lp';

export type ScreenKey =
  | 'dashboard'
  | 'approvals'
  | 'review'
  | 'earn'
  | 'vault'
  | 'borrow'
  | 'position'
  | 'markets'
  | 'market'
  | 'lps'
  | 'settings'
  | 'lp_home'
  | 'lp_offers'
  | 'lp_lending'
  | 'lp_wallet';

export type DetailKey = 'review' | 'vault' | 'position' | 'market';

export interface MenuItem {
  key: ScreenKey;
  label: string;
}

export interface MenuGroup {
  title: string;
  items: MenuItem[];
}

/** Admin Portal 왼쪽 메뉴(R1). */
export const ADMIN_MENU: MenuGroup[] = [
  {
    title: 'OVERVIEW',
    items: [
      { key: 'dashboard', label: 'Dashboard' },
      { key: 'approvals', label: 'Approvals' },
    ],
  },
  {
    title: 'LENDING',
    items: [
      { key: 'earn', label: 'Earn' },
      { key: 'borrow', label: 'Borrow' },
      { key: 'markets', label: 'Markets' },
      { key: 'lps', label: 'Liquidity Providers' },
      { key: 'settings', label: 'Lending Settings' },
    ],
  },
];

/** LP Console 왼쪽 메뉴(R2). */
export const LP_MENU: MenuGroup[] = [
  {
    title: 'LENDING',
    items: [
      { key: 'lp_home', label: 'Home' },
      { key: 'lp_offers', label: 'Offers' },
      { key: 'lp_lending', label: 'Positions' },
      { key: 'lp_wallet', label: 'Wallet' },
    ],
  },
];

interface DetailInfo {
  /** 대상 종류(R24 안내 문구). */
  kind: string;
  /** 상위 목록 화면의 목록 이름(R24 버튼 글자). */
  listName: string;
}

export interface ScreenInfo {
  frame: Frame;
  /** 선택 상태로 표시할 메뉴(R8). */
  menu: ScreenKey;
  detail?: DetailInfo;
  /** 화면의 탭. 공통 문서 3장 표에 탭으로 적힌 화면만 둔다. */
  tabs?: string[];
}

/** 5.4 표. */
export const SCREENS: Record<ScreenKey, ScreenInfo> = {
  dashboard: { frame: 'admin', menu: 'dashboard' },
  approvals: { frame: 'admin', menu: 'approvals' },
  review: { frame: 'admin', menu: 'approvals', detail: { kind: 'Request', listName: 'Approvals' } },
  earn: { frame: 'admin', menu: 'earn' },
  vault: { frame: 'admin', menu: 'earn', detail: { kind: 'Vault', listName: 'Vaults' } },
  borrow: { frame: 'admin', menu: 'borrow', tabs: ['All', 'Maturity', 'Liquidation'] },
  position: { frame: 'admin', menu: 'borrow', detail: { kind: 'Position', listName: 'Positions' } },
  markets: { frame: 'admin', menu: 'markets', tabs: ['Markets', 'Gates'] },
  market: { frame: 'admin', menu: 'markets', detail: { kind: 'Market', listName: 'Markets' } },
  lps: { frame: 'admin', menu: 'lps' },
  settings: { frame: 'admin', menu: 'settings' },
  lp_home: { frame: 'lp', menu: 'lp_home' },
  lp_offers: { frame: 'lp', menu: 'lp_offers' },
  lp_lending: { frame: 'lp', menu: 'lp_lending' },
  lp_wallet: { frame: 'lp', menu: 'lp_wallet' },
};

export function isScreenKey(value: string): value is ScreenKey {
  return Object.prototype.hasOwnProperty.call(SCREENS, value);
}

export function isDetailKey(key: ScreenKey): key is DetailKey {
  return SCREENS[key].detail !== undefined;
}

/** 메뉴 이름. 상세 화면은 상위 메뉴 이름(R8, R10). */
export function menuLabel(key: ScreenKey): string {
  const menu = SCREENS[key].menu;
  for (const g of [...ADMIN_MENU, ...LP_MENU]) {
    const item = g.items.find((i) => i.key === menu);
    if (item) return item.label;
  }
  throw new Error(`메뉴가 없는 화면 ${key}`);
}

export function frameOf(role: RoleKey): Frame {
  return isLpRole(role) ? 'lp' : 'admin';
}

/** 역할의 기본 화면(R4). */
export function defaultScreen(role: RoleKey): ScreenKey {
  return isLpRole(role) ? 'lp_home' : 'dashboard';
}

/** 주소 해시를 만든다(R7, AC52, AC102). */
export function formatHash(key: ScreenKey, id?: string, tab?: string): string {
  let h = `#/${key}`;
  if (id !== undefined) h += `/${encodeURIComponent(id)}`;
  if (tab !== undefined) h += `?tab=${encodeURIComponent(tab)}`;
  return h;
}

export interface ParsedHash {
  key: string;
  id?: string;
  /** `tab` 쿼리 값. 없으면 null. */
  tab: string | null;
}

/** 주소 해시를 나눈다. ID는 퍼센트 인코딩을 풀고, 탭 값은 URLSearchParams 규칙으로 읽는다(R7). */
export function parseHash(hash: string): ParsedHash {
  const raw = hash.replace(/^#/, '');
  const q = raw.indexOf('?');
  const path = q < 0 ? raw : raw.slice(0, q);
  const query = q < 0 ? '' : raw.slice(q + 1);
  const trimmed = path.replace(/^\//, '');
  const slash = trimmed.indexOf('/');
  const key = slash < 0 ? trimmed : trimmed.slice(0, slash);
  const out: ParsedHash = { key, tab: new URLSearchParams(query).get('tab') };
  if (slash >= 0) out.id = safeDecode(trimmed.slice(slash + 1));
  return out;
}

function safeDecode(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

export interface TabChoice {
  /** 화면에 열 탭. 탭 없는 화면이면 undefined. */
  tab?: string;
  /** 주소에 둘 탭 값. 주소에 탭 값이 없었으면 undefined. */
  urlTab?: string;
}

/** 주소의 탭 값으로 열 탭을 정한다(R7, AC91, AC92, AC100, AC101). 탭 이름과 정확히 같을 때만 그 탭이다. */
export function resolveTab(tabs: readonly string[] | undefined, raw: string | null): TabChoice {
  if (!tabs || tabs.length === 0) return {};
  const first = tabs[0] as string;
  if (raw === null) return { tab: first };
  if (tabs.includes(raw)) return { tab: raw, urlTab: raw };
  return { tab: first, urlTab: first };
}

export interface Route {
  key: ScreenKey;
  id?: string;
  tab?: string;
  /** 상세 화면의 대상 ID가 데이터에 없음(R24). */
  notFound: boolean;
  /** 이 화면의 바른 주소. 지금 주소와 다르면 이력 항목을 바꿔 쓴다. */
  hash: string;
}

/** 상세 화면 대상이 데이터에 있는지. */
export function detailExists(key: DetailKey, id: string, data: Data): boolean {
  switch (key) {
    case 'review':
      return data.requests.some((r) => r.id === id);
    case 'vault':
      return data.vaults.some((v) => v.id === id);
    case 'position':
      return data.positions.some((p) => p.id === id);
    case 'market':
      return data.markets.some((m) => m.id === id);
  }
}

/**
 * 주소를 화면으로 바꾼다(R4, R7, R24, 5.1).
 * 모르는 화면 키와 역할이 열 수 없는 화면은 역할의 기본 화면, R4를 먼저 적용한 뒤 상세 대상이 없으면 notFound.
 */
export function resolveRoute(hash: string, role: RoleKey, data: Data, tabsOf: (key: ScreenKey) => readonly string[] | undefined = (k) => SCREENS[k].tabs): Route {
  const p = parseHash(hash);
  let key: ScreenKey = isScreenKey(p.key) ? p.key : defaultScreen(role);
  if (SCREENS[key].frame !== frameOf(role)) key = defaultScreen(role);
  const keyKept = key === p.key;
  let id: string | undefined;
  let notFound = false;
  if (isDetailKey(key)) {
    id = p.id ?? '';
    notFound = !detailExists(key, id, data);
  }
  const t = resolveTab(tabsOf(key), keyKept ? p.tab : null);
  const route: Route = { key, notFound, hash: formatHash(key, id, t.urlTab) };
  if (id !== undefined) route.id = id;
  if (t.tab !== undefined) route.tab = t.tab;
  return route;
}

/** 위치 표시 글자(R9, R24, 5.4). HTML에 넣을 때는 esc()를 거친다. */
export function crumbText(route: Pick<Route, 'key' | 'id'>, data: Data): string {
  const id = route.id ?? '';
  switch (route.key) {
    case 'dashboard':
      return 'Home / Dashboard';
    case 'approvals':
      return 'Home / Approvals';
    case 'review':
      return 'Home / Approvals / Request';
    case 'earn':
      return 'Home / Earn / Vaults';
    case 'vault':
      return `Home / Earn / Vaults / ${id}`;
    case 'borrow':
      return 'Home / Borrow / Positions';
    case 'position':
      return `Home / Borrow / Positions / ${id}`;
    case 'markets':
      return 'Home / Markets';
    case 'market': {
      const m = data.markets.find((x) => x.id === id);
      return `Home / Markets / ${m ? `${m.col} · ${m.mat}` : id}`;
    }
    case 'lps':
      return 'Home / Liquidity Providers';
    case 'settings':
      return 'Home / Lending Settings';
    case 'lp_home':
    case 'lp_offers':
    case 'lp_lending':
    case 'lp_wallet':
      return `${LPA.name} / ${menuLabel(route.key)}`;
  }
}

/** 상위 목록 화면(R24 버튼). */
export function parentList(key: DetailKey): ScreenKey {
  return SCREENS[key].menu;
}
