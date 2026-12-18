// Approvals › Request 검토 · 승인 · 반려 계산(APR-002). DOM에 의존하지 않는다.
// 판정과 반영 규칙은 기획 프로토타입 `vReview`, `ckLabel`, `reqDetail`, `applyReq`, `approveReq`, `rejectReq`와
// 공통 문서 8장 `now()`, `eGate`, `lGate`, `glv`, `recalcGrades`를 따른다. 입력 형식은 앞단이 보장한다(5.1).
import { GL, MANCK, ROLES, RT } from '../data/sample.ts';
import type { AppState, RoleKey } from './state.ts';
import { addAudit, auditTime } from './state.ts';
import { fmt } from './format.ts';
import type { Tone } from '../views/components.ts';
import type { SettingsPayload } from './settings.ts';
import { settingsCheck } from './settings.ts';
import type { BrwCollat, BrwData, BrwMarket, BrwPosition } from './borrow.ts';
import { alertLevel, fmtRatio, gradeOfPosition, ltvOf } from './borrow.ts';
import type { Grade } from './dashboard.ts';

// ---- 데이터 모양(5.2, 5.4). 이름은 `web/data/sample.ts`의 필드 그대로다 ----

export interface RvRequest {
  id: string;
  type: string;
  target: string;
  summary: string;
  payload: Readonly<Record<string, unknown>>;
  by: string;
  at: string;
  status: string;
  /** 반려 사유. 반려할 때만 생긴다(5.4, AC40). */
  reason?: string;
}

export interface RvMarket extends BrwMarket {
  inc: number;
  exposed: boolean;
  blocked: boolean;
}

export interface RvCollat extends BrwCollat {
  type: string;
  issuer: string;
  oracle: string;
  a2: number;
  status: string;
}

export type Alloc = (string | number)[][];

export interface RvVault {
  id: string;
  name: string;
  curator: string;
  addr: string;
  /** 등록 승인으로 추가된 볼트의 Vault 게이트(5.4, AC27). null이면 설정 없음(EARN-003 AC39). */
  vg?: string | null;
  tvl: number;
  avail: number;
  apy: number;
  min: number;
  dapN: number;
  dapAmt: number;
  newDep: boolean;
  exposed: boolean;
  status: string;
  alloc: Alloc;
  curatorChanged: boolean;
}

export interface RvGate {
  id: string;
  kind: string;
  name: string;
  addr: string;
  st: string;
  since: string;
  base?: number;
  /** 초기 적재 대상 게이트 여부(5.4, AC29). */
  initial?: boolean;
}

export interface RvEnter {
  inv: string;
  wallet: string;
  st: string;
  reason: string;
  req: string;
  chain: string;
  now: string;
  gate?: string;
}

export interface RvLiq {
  n: string;
  addr: string;
  st: string;
  added: string;
  n30: number;
  last: string;
  /** 청산자가 속한 Liquidator 게이트(5.4, AC36). */
  gate?: string;
}

export interface RvLp {
  inv: string;
  name: string;
  show: string;
  kyb: string;
  st: string;
  wallet: string;
  users: { n: string; e: string }[];
}

export interface RvGlobals {
  fee: number;
  lenderFee: number;
  feeTo: string;
  minBorrow: number;
  minLend: number;
}

export interface RvHist {
  at: string;
  id: string;
  item: string;
  chg: string;
  by: string;
  ap: string;
  from: string;
}

/** 검토 화면과 승인 반영이 읽고 바꾸는 데이터. 화면 상태의 `data`가 이 모양을 가진다. */
export interface ReviewData extends BrwData {
  today: string;
  requests: RvRequest[];
  markets: RvMarket[];
  collat: RvCollat[];
  vaults: RvVault[];
  depositors: Record<string, unknown[]>;
  vaultEvents: Record<string, unknown[]>;
  gates: RvGate[];
  enter: RvEnter[];
  liqs: RvLiq[];
  lpList: RvLp[];
  globals: RvGlobals;
  treasury: { addr: string; label: string }[];
  setHist: RvHist[];
  positions: BrwPosition[];
  posEvents: Record<string, string[][]>;
}

// ---- 요청 유형 표 ----

type TypeKey = keyof typeof RT;
type RoleName = keyof typeof ROLES;

interface TypeInfo {
  label: string;
  role: string;
  checks: readonly string[];
}

/** `RT[type]`. `type`은 RT의 키임을 앞단이 보장한다(5.1). */
export function typeInfo(type: string): TypeInfo {
  return RT[type as TypeKey];
}

/** 역할 이름(`ROLES[key].name`). */
export function roleName(key: string): string {
  return ROLES[key as RoleName].name;
}

/** 승인 역할 이름: `co`는 Compliance Officer, 그 밖에는 Approver(AC10, AC55). */
export function approverName(role: string): string {
  return role === 'co' ? 'Compliance Officer' : 'Approver';
}

/** 확인 항목 문구(AC19). "Auto checks pass"로 시작하면 `MANCK[type]`이 있을 때 그 문구로 바꾼다. */
export function checkLabels(type: string): string[] {
  const man: Readonly<Record<string, string>> = MANCK;
  return typeInfo(type).checks.map((c) => (/^Auto checks pass/.test(c) ? (man[type] ?? c) : c));
}

/** 요청의 체크 상태. 없거나 길이가 다르면 모두 해제로 본다(AC19, AC21). */
export function checksOf(store: Readonly<Record<string, readonly boolean[]>>, req: Pick<RvRequest, 'id' | 'type'>): boolean[] {
  const n = typeInfo(req.type).checks.length;
  const got = store[req.id];
  return Array.from({ length: n }, (_, i) => got?.[i] === true);
}

// ---- 승인 가능 판정(R2, R3) ----

/** 저장 검사 통과(4장 용어). settings가 아닌 요청은 항상 통과다. */
export function saveCheckOk(req: Pick<RvRequest, 'type' | 'payload'>, data: Pick<ReviewData, 'globals' | 'treasury' | 'markets'>): boolean {
  if (req.type !== 'settings') return true;
  return settingsCheck(req.payload as unknown as SettingsPayload, { globals: data.globals, treasury: data.treasury, markets: data.markets }).every((c) => c[1]);
}

export interface ReviewGate {
  inReview: boolean;
  own: boolean;
  roleOk: boolean;
  saveOk: boolean;
  allChecked: boolean;
  /** [Approve] 활성(AC9). */
  canApprove: boolean;
  /** [Reject]와 체크 상자 활성(AC6~AC8, AC20). */
  canReject: boolean;
  /** 안내 배너(AC10). 없으면 null. */
  why: { text: string; tone: 'info' | 'neu' } | null;
  /** 비활성 컨트롤 옆 짧은 글자(AC55). In Review가 아니거나 이유가 없으면 null. */
  short: string | null;
}

/** 검토 화면의 승인 가능 판정(R2, R3, AC6~AC11, AC55). */
export function reviewGate(req: Pick<RvRequest, 'type' | 'by' | 'status' | 'payload'>, role: string, checks: readonly boolean[], data: Pick<ReviewData, 'globals' | 'treasury' | 'markets'>): ReviewGate {
  const t = typeInfo(req.type);
  const inReview = req.status === 'In Review';
  const own = req.by === role;
  const roleOk = role === t.role;
  const saveOk = saveCheckOk(req, data);
  const allChecked = checks.length === t.checks.length && checks.every(Boolean);
  const canReject = inReview && !own && roleOk;
  const canApprove = canReject && saveOk && allChecked;
  let why: ReviewGate['why'] = null;
  let short: string | null = null;
  if (inReview) {
    const need = approverName(t.role);
    if (own) {
      why = { text: 'You cannot approve your own request.', tone: 'info' };
      short = 'Own request';
    } else if (!roleOk) {
      why = { text: `Needs ${need} — switch the account at the top.`, tone: 'info' };
      short = `Needs ${need}`;
    } else if (!saveOk) {
      why = { text: 'Auto checks failing.', tone: 'neu' };
      short = 'Checks failing';
    } else if (!allChecked) {
      why = { text: 'Check every item to approve.', tone: 'neu' };
      short = 'Check all items';
    }
  }
  return { inReview, own, roleOk, saveOk, allChecked, canApprove, canReject, why, short };
}

/** 상태 배지 색조(AC3). */
export function reviewStatusTone(status: string): Tone {
  if (status === 'Approved') return 'ok';
  if (status === 'Rejected') return 'bad';
  return 'warn';
}

// ---- Request 카드 상세 표(R4) ----

export interface DetailRow {
  cells: string[];
  /** Current와 Requested가 다른 행(AC13, AC14). */
  changed: boolean;
}

export interface DetailTable {
  cols: string[];
  rows: DetailRow[];
}

/** 공통 문서 8장 `glv`: `feeTo`는 그대로, `fee` · `lenderFee`는 소수 둘째 자리, 나머지는 정수, 뒤에 `GL[key][1]`. */
export function glv(key: string, value: unknown): string {
  if (key === 'feeTo') return String(value);
  const gl: Readonly<Record<string, readonly string[]>> = GL;
  return fmt(value as number, key === 'fee' || key === 'lenderFee' ? 2 : 0) + (gl[key]?.[1] ?? '');
}

function str(v: unknown): string {
  return String(v);
}

/**
 * 요청 유형별 상세 표(AC13~AC18). 표가 없는 유형은 null이다.
 * 대상(담보, 마켓)이 데이터에 없으면 표를 그릴 수 없으므로 null이다(구현에서 정한 사항).
 */
export function detailTable(req: Pick<RvRequest, 'type' | 'payload'>, data: Pick<ReviewData, 'collat' | 'globals' | 'markets'>): DetailTable | null {
  const p = req.payload;
  if (req.type === 'settings' && p['kind'] === 'collat') {
    const c = data.collat.find((x) => x.a === p['a']);
    if (!c) return null;
    const rows: [string, number, unknown][] = [
      ['Max Borrow LTV', c.max, p['max']],
      ['Alert 1 LTV', c.a1, p['a1']],
      ['Alert 2 LTV', c.a2, p['a2']],
    ];
    return { cols: ['Value', 'Current', 'Requested'], rows: rows.map(([k, cur, rq]) => ({ cells: [k, `${cur}%`, `${str(rq)}%`], changed: cur !== rq })) };
  }
  if (req.type === 'settings' && (p['kind'] === 'fees' || p['kind'] === 'mins')) {
    const g = (p['g'] ?? {}) as Readonly<Record<string, unknown>>;
    const cur = data.globals as unknown as Readonly<Record<string, unknown>>;
    const gl: Readonly<Record<string, readonly string[]>> = GL;
    return {
      cols: ['Value', 'Current', 'Requested'],
      rows: Object.keys(g).map((k) => ({ cells: [gl[k]?.[0] ?? k, glv(k, cur[k]), glv(k, g[k])], changed: cur[k] !== g[k] })),
    };
  }
  if (req.type === 'lp_register') {
    return {
      cols: ['Field', 'Value'],
      rows: [
        ['Institution', `${str(p['inv'])} · ${str(p['name'])}`],
        ['KYB', str(p['kyb'])],
        ['Lending wallet', str(p['wallet'])],
        ['Shown to borrowers as', str(p['show'])],
      ].map((cells) => ({ cells, changed: false })),
    };
  }
  if (req.type === 'gate_register') {
    return {
      cols: ['Field', 'Value'],
      rows: [
        ['Type', str(p['kind'])],
        ['Name', str(p['name'])],
        ['Contract', str(p['addr'])],
      ].map((cells) => ({ cells, changed: false })),
    };
  }
  if (req.type === 'mkt_register') {
    const m = data.markets.find((x) => x.id === p['id']);
    if (!m) return null;
    return {
      cols: ['Term', 'Value'],
      rows: [
        ['Loan token · Collateral', `USDC · ${m.col}`],
        ['LLTV · Liquidation incentive', `${m.lltv}% · ${m.inc}%`],
        ['Maturity', `${m.mat} 00:00 UTC · unpaid debt can be liquidated in full`],
      ].map((cells) => ({ cells, changed: false })),
    };
  }
  return null;
}

// ---- 반려(R13) ----

/** 반려 사유 하한(JS 문자열 길이, AC39). */
export const REJECT_MIN = 10;
/** 반려 사유 입력 상한(maxlength, AC38). */
export const REJECT_MAX = 500;

/** 반려 사유 정리(AC39, AC40): 앞뒤 공백을 빼고 줄바꿈마다 공백 하나로 바꾼다. */
export function normalizeReason(raw: string): string {
  return raw.trim().replace(/\r\n|\r|\n/g, ' ');
}

export const STALE_TOAST = 'Changed by another action. Try again.';
export const AUTO_FAIL_TOAST = 'Auto checks failed on re-run';
export const SHORT_REASON_TOAST = 'Reason must be at least 10 characters';

export function approvedToast(id: string): string {
  return `${id} approved — applied`;
}

export function rejectedToast(id: string): string {
  return `${id} rejected`;
}

export type RejectResult = { kind: 'short' } | { kind: 'stale' } | { kind: 'ok'; reason: string };

/**
 * 반려 처리(AC39, AC40, AC49). 실행 순간 상태 In Review, 본인 요청 아님, 역할 일치를 다시 확인하고 어긋나면 아무것도 바꾸지 않는다.
 * 조건이 맞을 때 사유 길이를 판정한다.
 */
export function rejectRequest(state: AppState, id: string, raw: string, nowMs: number = Date.now()): RejectResult {
  const data: ReviewData = state.data;
  const r = data.requests.find((x) => x.id === id);
  if (!r || r.status !== 'In Review' || r.by === state.role || state.role !== typeInfo(r.type).role) return { kind: 'stale' };
  const reason = normalizeReason(raw);
  if (reason.length < REJECT_MIN) return { kind: 'short' };
  r.status = 'Rejected';
  r.reason = reason;
  addAudit(state, `Rejected · ${typeInfo(r.type).label}`, r.target, reason, nowMs);
  return { kind: 'ok', reason };
}

// ---- 승인(R6~R12, R15) ----

const DEFAULT_EG = 'EG-01';
const DEFAULT_LG = 'LG-01';

/** 공통 문서 8장 `eGate`. */
export function eGate(e: Pick<RvEnter, 'gate'>): string {
  return e.gate || DEFAULT_EG;
}

/** 공통 문서 8장 `lGate`. */
export function lGate(l: Pick<RvLiq, 'gate'>): string {
  return l.gate || DEFAULT_LG;
}

function liqGateOf(p: Readonly<Record<string, unknown>>): string {
  const g = p['gate'];
  return typeof g === 'string' && g !== '' ? g : DEFAULT_LG;
}

/** 해제 대상 청산자 행: addr과 게이트가 맞고 아직 Removed가 아닌 첫 행(AC37, AC46). */
function liqTarget(data: Pick<ReviewData, 'liqs'>, p: Readonly<Record<string, unknown>>): RvLiq | undefined {
  const gate = liqGateOf(p);
  return data.liqs.find((l) => l.addr === p['addr'] && lGate(l) === gate && l.st !== 'Removed');
}

/** 승인 시점 대상 확인(AC46, AC54). 대상이 없거나 이미 바뀌었으면 true. */
export function targetStale(req: Pick<RvRequest, 'type' | 'payload'>, data: ReviewData): boolean {
  const p = req.payload;
  const mkt = (): RvMarket | undefined => data.markets.find((m) => m.id === p['id']);
  const vault = (): RvVault | undefined => data.vaults.find((v) => v.id === p['id']);
  const col = (): RvCollat | undefined => data.collat.find((c) => c.a === p['a']);
  switch (req.type) {
    case 'mkt_register': {
      const m = mkt();
      return !m || m.status === 'Active';
    }
    case 'toggle_on': {
      const k = p['kind'];
      if (k === 'mexp' || k === 'mblk') {
        const m = mkt();
        if (!m) return true;
        return k === 'mexp' ? m.exposed : !m.blocked;
      }
      if (k === 'vexp' || k === 'vdep') {
        const v = vault();
        if (!v) return true;
        return k === 'vexp' ? v.exposed : v.newDep && v.status === 'Active';
      }
      return false;
    }
    case 'vault_change': {
      const v = vault();
      return !v || v.status === 'Deactivated';
    }
    case 'settings': {
      if (p['kind'] === 'collat') {
        const c = col();
        return !c || c.status === 'Removed';
      }
      if (p['kind'] === 'fees' || p['kind'] === 'mins') {
        const g = (p['g'] ?? {}) as Readonly<Record<string, unknown>>;
        const cur = data.globals as unknown as Readonly<Record<string, unknown>>;
        return Object.keys(g).every((k) => cur[k] === g[k]);
      }
      return false;
    }
    case 'collat_remove': {
      const c = col();
      return !c || c.status === 'Removed';
    }
    case 'liq_remove':
      return liqTarget(data, p) === undefined;
    case 'lp_revoke': {
      const x = data.lpList.find((z) => z.inv === p['inv']);
      return !x || x.st === 'Revoked';
    }
    default:
      return false;
  }
}

/** 볼트 id: 기존 볼트 id 번호 중 가장 큰 값 + 1을 세 자리로 채운다(AC27). */
export function nextVaultId(vaults: readonly Pick<RvVault, 'id'>[]): string {
  let max = 0;
  for (const v of vaults) {
    const m = /^VLT-(\d+)$/.exec(v.id);
    if (m) max = Math.max(max, Number(m[1]));
  }
  return `VLT-${String(max + 1).padStart(3, '0')}`;
}

const GATE_PREFIX: Readonly<Record<string, string>> = { Enter: 'EG-', Liquidator: 'LG-', Vault: 'VG-' };

/** 게이트 id: 같은 kind 게이트 수 + 1부터 이미 있는 id를 건너뛴 첫 번호를 두 자리로 채운다(AC29). */
export function nextGateId(gates: readonly Pick<RvGate, 'id' | 'kind'>[], kind: string): string {
  const prefix = GATE_PREFIX[kind] ?? '';
  let n = gates.filter((g) => g.kind === kind).length + 1;
  const idOf = (x: number): string => `${prefix}${String(x).padStart(2, '0')}`;
  while (gates.some((g) => g.id === idOf(n))) n += 1;
  return idOf(n);
}

/** 승인 시점 기준 시각의 UTC 날짜 "YYYY-MM-DD"(AC36). `now()`와 같은 시각을 쓴다. */
export function approvalDate(todayIso: string, nowMs: number): string {
  return new Date(Date.parse(todayIso) + (nowMs % 3600000)).toISOString().slice(0, 10);
}

interface GradeSnap {
  g: Grade | null;
  a: number;
}

/** `recalcGrades` 앞의 Grade · 알림 단계(공통 문서 8장 `snapGrades`). */
export function snapGrades(data: ReviewData): Map<string, GradeSnap> {
  const out = new Map<string, GradeSnap>();
  for (const p of data.positions) out.set(p.id, { g: gradeOfPosition(p, data), a: alertLevel(p, data) });
  return out;
}

function ltvText(p: BrwPosition, data: ReviewData): string {
  const l = ltvOf(p, data);
  return l ? fmtRatio(l, 1) : '0.0';
}

/**
 * 공통 문서 8장 `recalcGrades(src)`. 반영 앞의 Grade · 알림 단계(`before`)와 지금 값을 견주어
 * Grade 변경 · 알림 발송 · Liquidatable 알림을 `posEvents` 맨 앞에 쓰고 `notice`를 바꾼다. 알린 포지션 문구 목록을 돌려준다.
 */
export function recalcGrades(data: ReviewData, before: ReadonlyMap<string, GradeSnap>, src: string, at: string): string[] {
  const msgs: string[] = [];
  for (const p of data.positions) {
    const g = gradeOfPosition(p, data);
    const prev = before.get(p.id);
    const o = prev?.g ?? null;
    const a = alertLevel(p, data);
    const ao = prev?.a ?? 0;
    const m = data.markets.find((x) => x.id === p.mkt);
    const c = data.collat.find((x) => x.a === m?.col);
    const ev = (data.posEvents[p.id] = data.posEvents[p.id] ?? []);
    if (g && o && g !== o) ev.unshift([at, 'DAP', `Grade ${o} → ${g}`, `LTV ${ltvText(p, data)}% · source: ${src}`]);
    if (a > ao) {
      for (let k = ao + 1; k <= a; k++) {
        ev.unshift([
          at,
          'Notice',
          k === 1 ? '1st alert sent · Alert 1 (email)' : '2nd alert sent · Alert 2 (email)',
          `LTV ${ltvText(p, data)}% reached Alert ${k} ${k === 1 ? c?.a1 : c?.a2}%`,
        ]);
        p.notice = { t: `Alert ${k}`, at, ok: true };
      }
      msgs.push(`${p.id} → Alert ${a}`);
    }
    if (g === 'Liquidatable' && o && o !== 'Liquidatable') {
      ev.unshift([at, 'Notice', 'Liquidatable notice sent', `LTV ${ltvText(p, data)}% reached LLTV ${m?.lltv}%`]);
      p.notice = { t: 'Liquidatable', at, ok: true };
      msgs.push(`${p.id} → Liquidatable`);
    }
  }
  return msgs;
}

/** 유형별 반영(R7~R12, AC25~AC37). 대상 확인(`targetStale`)을 통과한 뒤에만 부른다. */
export function applyRequest(req: RvRequest, data: ReviewData, at: string, nowMs: number): void {
  const p = req.payload;
  const s = (k: string): string => String(p[k]);
  switch (req.type) {
    case 'mkt_register': {
      const m = data.markets.find((x) => x.id === p['id']);
      if (m) {
        m.status = 'Active';
        m.exposed = true;
      }
      return;
    }
    case 'toggle_on': {
      const m = data.markets.find((x) => x.id === p['id']);
      const v = data.vaults.find((x) => x.id === p['id']);
      if (p['kind'] === 'mexp' && m) m.exposed = true;
      if (p['kind'] === 'mblk' && m) m.blocked = false;
      if (p['kind'] === 'vexp' && v) v.exposed = true;
      if (p['kind'] === 'vdep' && v) {
        v.newDep = true;
        v.status = 'Active';
      }
      return;
    }
    case 'vault_register': {
      const id = nextVaultId(data.vaults);
      const v: RvVault = {
        id,
        name: s('name'),
        curator: s('curator'),
        addr: s('addr'),
        // EARN-003 AC39(Q25): payload.vg가 null이면 새 볼트의 vg도 null로 둔다(문자열 "null"이 아니다).
        vg: p['vg'] === null ? null : s('vg'),
        tvl: 0,
        avail: 0,
        apy: 0,
        min: p['min'] as number,
        dapN: 0,
        dapAmt: 0,
        newDep: true,
        exposed: p['expose'] === true,
        status: 'Active',
        alloc: p['alloc'] as Alloc,
        curatorChanged: false,
      };
      data.vaults.push(v);
      data.depositors[id] = [];
      data.vaultEvents[id] = [];
      return;
    }
    case 'vault_change': {
      const v = data.vaults.find((x) => x.id === p['id']);
      if (v) {
        v.name = s('name');
        v.min = p['min'] as number;
      }
      return;
    }
    case 'gate_register': {
      const kind = s('kind');
      const gid = nextGateId(data.gates, kind);
      const g: RvGate = { id: gid, kind, name: s('name'), addr: s('addr'), st: 'Registered', since: at, initial: kind !== 'Liquidator', base: 0 };
      data.gates.push(g);
      if (kind !== 'Liquidator') {
        const base = kind === 'Vault' ? 'VG-01' : DEFAULT_EG;
        const rows = data.enter.filter((e) => eGate(e) === base && e.st === 'Member');
        for (const e of rows) {
          data.enter.push({ inv: e.inv, wallet: e.wallet, st: 'Add pending', reason: 'Initial load · 4 items complete', req: at, chain: '—', now: 'ok', gate: gid });
        }
      }
      return;
    }
    case 'lp_register': {
      data.lpList.push({ inv: s('inv'), name: s('name'), show: s('show'), kyb: s('kyb').replace('Completed · ', ''), st: 'Approved', wallet: s('wallet'), users: [] });
      for (const g of data.gates.filter((x) => x.kind === 'Enter' && x.st === 'Registered')) {
        data.enter.unshift({ inv: `${s('inv')} · ${s('name')}`, wallet: s('wallet'), st: 'Add pending', reason: 'LP registered · 4 items complete', req: at, chain: '—', now: 'ok', gate: g.id });
      }
      return;
    }
    case 'lp_revoke': {
      const x = data.lpList.find((z) => z.inv === p['inv']);
      if (!x) return;
      x.st = 'Revoked';
      for (const g of data.gates.filter((y) => y.kind === 'Enter' && y.st === 'Registered')) {
        data.enter.unshift({ inv: `${x.inv} · ${x.name}`, wallet: x.wallet, st: 'Removal pending', reason: 'LP revoked', req: at, chain: '—', now: 'remove', gate: g.id });
      }
      return;
    }
    case 'settings': {
      const before = snapGrades(data);
      if (p['kind'] === 'collat') {
        const c = data.collat.find((x) => x.a === p['a']);
        if (c) {
          c.max = p['max'] as number;
          c.a1 = p['a1'] as number;
          c.a2 = p['a2'] as number;
        }
      } else if (p['kind'] === 'fees' || p['kind'] === 'mins') {
        const g = (p['g'] ?? {}) as Readonly<Record<string, unknown>>;
        Object.assign(data.globals, g);
      }
      recalcGrades(data, before, 'settings', at);
      return;
    }
    case 'collat_add':
      data.collat.push({ a: s('a'), type: s('type'), issuer: s('issuer'), oracle: s('oracle'), max: p['max'] as number, a1: p['a1'] as number, a2: p['a2'] as number, status: 'Approved' });
      return;
    case 'collat_remove': {
      const c = data.collat.find((x) => x.a === p['a']);
      if (c) c.status = 'Removed';
      for (const m of data.markets) if (m.col === p['a'] && m.status === 'Active') m.blocked = true;
      return;
    }
    case 'liq_add':
      data.liqs.push({ n: s('n'), addr: s('addr'), st: 'Member', added: approvalDate(data.today, nowMs), n30: 0, last: '—', gate: liqGateOf(p) });
      return;
    case 'liq_remove': {
      const l = liqTarget(data, p);
      if (l) l.st = 'Removed';
      return;
    }
    default:
      return;
  }
}

const FROM_COLLAT = 'Max Borrow: takes after approval · Grade and alerts: after customer notice';
const FROM: Readonly<Record<string, string>> = {
  collat: FROM_COLLAT,
  fees: 'Borrower fee: takes · Lender fee: offers posted after approval · recipient: fills after approval',
  mins: 'Min Borrow: takes · Min Lend: offers posted after approval',
};

/** Change history 행(AC23). settings · collat_add · collat_remove가 아니면 null. */
export function histRow(req: RvRequest, approver: RoleKey, at: string): RvHist | null {
  if (req.type !== 'settings' && req.type !== 'collat_add' && req.type !== 'collat_remove') return null;
  const kind = req.type === 'settings' ? String(req.payload['kind']) : 'collat';
  return {
    at,
    id: req.id,
    item: req.type === 'settings' ? req.target : 'Approved collateral',
    chg: req.summary,
    by: roleName(req.by),
    ap: roleName(approver),
    from: FROM[kind] ?? 'On approval',
  };
}

export type ApproveResult = { kind: 'stale' } | { kind: 'autofail' } | { kind: 'ok' };

/**
 * 승인 처리(AC22~AC24, AC46, AC48, AC54). 실행 순간 상태 · 본인 요청 · 역할 · 체크 · 대상을 다시 확인해 하나라도 어긋나면
 * 아무것도 바꾸지 않고 `stale`. 모두 맞을 때만 저장 검사를 다시 실행하고 실패하면 `autofail`.
 * 통과하면 유형별 반영 → 상태 Approved → Change history → 감사 기록 순으로 쓴다. 시각과 이름은 실행 시점 값이다.
 */
export function approveRequest(state: AppState, id: string, checks: readonly boolean[], nowMs: number = Date.now()): ApproveResult {
  const data: ReviewData = state.data;
  const r = data.requests.find((x) => x.id === id);
  if (!r) return { kind: 'stale' };
  const t = typeInfo(r.type);
  const allChecked = checks.length === t.checks.length && checks.every(Boolean);
  if (r.status !== 'In Review' || r.by === state.role || state.role !== t.role || !allChecked || targetStale(r, data)) return { kind: 'stale' };
  if (!saveCheckOk(r, data)) return { kind: 'autofail' };
  const at = auditTime(data.today, nowMs);
  applyRequest(r, data, at, nowMs);
  r.status = 'Approved';
  const h = histRow(r, state.role, at);
  if (h) data.setHist.unshift(h);
  addAudit(state, `Approved · ${t.label}`, r.target, r.summary, nowMs);
  return { kind: 'ok' };
}
