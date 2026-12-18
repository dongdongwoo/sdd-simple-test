// Lending Settings 계산과 설정 값 저장 검사(LST-001). DOM과 전역 상태에 의존하지 않는다.
// 판정 규칙은 기획 문서 프로토타입(`vSettings`, `settingsCheck`, `treasuryOf`)을 따르되, 등록 지갑은 주소 전체를 비교한다(Q8).
// 입력 형식은 앞단(데이터 모듈, LST-002, APR-002)이 보장한다(5.1).

/** 화면과 검사가 읽는 마켓 필드. */
export interface LstMarket {
  col: string;
  lltv: number;
  status: string;
}

/** 승인 담보 한 행. `issuer`는 빈 문자열이거나 없을 수 있다(5.1). */
export interface LstCollat {
  a: string;
  type: string;
  issuer?: string;
  max: number;
  a1: number;
  a2: number;
  status: string;
}

/** 요청 필드. `payload`의 `a`는 `collat_remove` 요청에만 있다(5.1). `summary`는 배너가 읽는다(AC3). */
export interface LstRequest {
  id: string;
  type: string;
  target: string;
  summary: string;
  status: string;
  payload?: Readonly<Record<string, unknown>>;
}

export interface LstGlobals {
  fee: number;
  lenderFee: number;
  feeTo: string;
  minBorrow: number;
  minLend: number;
}

export interface LstWallet {
  addr: string;
  label: string;
}

export interface LstHist {
  at: string;
  id: string;
  item: string;
  chg: string;
  by: string;
  ap: string;
  from: string;
}

/** 화면이 읽는 데이터(5.3). 이름은 `web/data/sample.ts`의 필드 그대로다. */
export interface LstData {
  collat: readonly LstCollat[];
  markets: readonly LstMarket[];
  requests: readonly LstRequest[];
  globals: LstGlobals;
  treasury: readonly LstWallet[];
  setHist: readonly LstHist[];
}

/** settingsCheck가 받는 현재 설정(5.2). 1단계에는 `limits`를 읽지 않는다(Q4). */
export interface SettingsState {
  globals: LstGlobals;
  limits?: unknown;
  treasury: readonly LstWallet[];
  markets: readonly LstMarket[];
}

/** settingsCheck의 payload(5.2). */
export type SettingsPayload =
  | { kind: 'collat'; a: string; max: number; a1: number; a2: number }
  | { kind: 'fees'; g?: Partial<Pick<LstGlobals, 'fee' | 'lenderFee' | 'feeTo'>> }
  | { kind: 'mins'; g?: Partial<Pick<LstGlobals, 'minBorrow' | 'minLend'>> };

/** 검사 항목: [표시 문구, 통과 여부](R13). */
export type CheckItem = [string, boolean];

/** 승인 대기 배너 대상: `settings` 유형이면서 In Review인 요청. 데이터 순서를 따른다(AC3, AC4). */
export function pendingSettings<T extends { type: string; status: string }>(requests: readonly T[]): T[] {
  return requests.filter((r) => r.type === 'settings' && r.status === 'In Review');
}

/** 담보 `a`의 Active 마켓 lltv 목록. 저장된 `status`만 본다(만기와 무관, Unregistered 제외)(AC11, AC23). */
export function activeLltvs(markets: readonly LstMarket[], a: string): number[] {
  return markets.filter((m) => m.col === a && m.status === 'Active').map((m) => m.lltv);
}

/** Markets 칸 글자(AC11). */
export function marketsText(markets: readonly LstMarket[], a: string): string {
  const ls = activeLltvs(markets, a);
  return ls.length ? `${ls.length} · lowest LLTV ${Math.min(...ls)}%` : '0';
}

/** 그 담보의 제거 요청이 대기 중인지(AC12). */
export function removalPending(requests: readonly LstRequest[], a: string): boolean {
  return requests.some((r) => r.type === 'collat_remove' && r.status === 'In Review' && r.payload?.['a'] === a);
}

/** Issuer type 칸 글자(AC8, AC9). */
export function issuerText(c: Pick<LstCollat, 'type' | 'issuer'>): string {
  return c.issuer ? `${c.type} · ${c.issuer}` : c.type;
}

/** 주소가 등록 지갑과 맞는 첫 지갑. 주소 전체를 대소문자 무시로 비교하고 `addr`의 앞뒤 공백은 지운다(AC17, Q8). */
export function walletOf(treasury: readonly LstWallet[], addr: string): LstWallet | undefined {
  const a = String(addr).trim().toLowerCase();
  return treasury.find((t) => String(t.addr).toLowerCase() === a);
}

/** 설정 값 저장 검사(R13~R16, R20). payload와 state를 바꾸지 않는다(AC22). */
export function settingsCheck(payload: SettingsPayload, state: SettingsState): CheckItem[] {
  if (payload.kind === 'fees') {
    const g = { ...state.globals, ...payload.g };
    const tw = walletOf(state.treasury, g.feeTo);
    return [
      ['Fee rates are between 0% and 5%', [g.fee, g.lenderFee].every((v) => v >= 0 && v <= 5)],
      [tw ? `Fee recipient is a registered DAP fee wallet (${tw.label})` : 'Fee recipient is not a registered DAP fee wallet', tw !== undefined],
    ];
  }
  if (payload.kind === 'mins') {
    const g = { ...state.globals, ...payload.g };
    return [['Minimums are positive', g.minBorrow > 0 && g.minLend > 0]];
  }
  const ls = activeLltvs(state.markets, payload.a);
  const minL = ls.length ? Math.min(...ls) : 100;
  const { max, a1, a2 } = payload;
  const out: CheckItem[] = [[`Max Borrow ${max}% < Alert 1 ${a1}% < Alert 2 ${a2}% < lowest LLTV ${minL}%`, max < a1 && a1 < a2 && a2 < minL]];
  if (![max, a1, a2].every((v) => v > 0 && v < 100)) out.push(['LTV steps are between 0% and 100%', false]);
  return out;
}
