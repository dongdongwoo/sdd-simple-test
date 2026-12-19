// Markets › Register gate 모달 계산(MKT-006). DOM에 의존하지 않는다.
// 체인 읽기는 공통 문서 7장 `GATE_CAND` 모의 데이터 조회로 대신한다(R5). 자동 확인과 Pass·Fail은 2단계라 두지 않는다.
import type { AppState, RoleKey } from './state.ts';
import { newReq } from './requests.ts';

/** Gate type 선택지(AC6). 순서가 화면 순서다. */
export const GATE_KINDS = ['Enter', 'Liquidator', 'Vault'] as const;
export type GateKind = (typeof GATE_KINDS)[number];

export function isGateKind(value: string): value is GateKind {
  return (GATE_KINDS as readonly string[]).includes(value);
}

/** 모달을 열고 제출할 수 있는 역할(R12, AC31). */
export const RG_ROLES: readonly RoleKey[] = ['ops', 'appr', 'co'];

export function canRegisterGate(role: RoleKey): boolean {
  return RG_ROLES.includes(role);
}

/** 화면 글자(R2, R8, R11, EX1). 주소 예시 안내(EX1-3)는 1단계에서 두지 않는다(Q2). */
export const RG_TEXT = {
  title: 'Register gate',
  intro:
    'DAP runs the gate contracts and their lists. STK applies them: Enter and Liquidator gates are fixed into a market when STK creates it, and a Vault gate is set on an Earn vault by STK. Register a gate here first so market and vault registration can check it.',
  kindLabel: 'Gate type',
  kindHelp: 'Enter = who can borrow and lend · Liquidator = who can liquidate · Vault = who can deposit into an Earn vault and hold its shares',
  nameLabel: 'Name',
  addrLabel: 'Gate contract address',
  read: 'Read from chain',
  listBasis: 'List basis follows the type: Enter and Vault = auto-sync from the 4 KYC items · Liquidator = approval per liquidator.',
  vaultNote: 'After approval, send the contract address and the gate interface to STK. STK sets the gate on the vault — outside the Admin, and timelocked on the vault side.',
  cancel: 'Cancel',
  submit: 'Submit for approval',
  readFirst: 'Read from chain first',
  nameFirst: 'Enter a gate name',
} as const;

/** `GATE_CAND` 항목(공통 문서 7장). */
export interface GateCand {
  addr: string;
  kind: string;
  gate: boolean;
  admin: boolean;
}

/** 읽기 결과(R5). 못 찾으면 `kind` "—", `gate`·`admin` false. */
export interface GateRead {
  addr: string;
  kind: string;
  gate: boolean;
  admin: boolean;
}

/** 공통 문서 8장 `AMATCH`: a의 앞 6글자와 b의 앞뒤 공백을 지운 값의 앞 6글자를 대소문자 무시로 비교한다. */
export function amatch(a: string, b: string): boolean {
  return a.slice(0, 6).toLowerCase() === b.trim().slice(0, 6).toLowerCase();
}

/** [Read from chain](R5, AC11, AC12). 돌려준 `addr`를 주소 칸에 넣는다. */
export function readGate(input: string, cands: readonly GateCand[]): GateRead {
  const addr = input.trim();
  const x = cands.find((c) => amatch(c.addr, addr));
  if (x) return { addr: x.addr, kind: x.kind, gate: x.gate, admin: x.admin };
  return { addr, kind: '—', gate: false, admin: false };
}

/** 유형별 기본 이름(R4, AC8, AC10): "DAP {유형} Gate {nn}". nn은 같은 유형 `gates` 행 수(`st` 무관) + 1, 두 자리 0 채움. */
export function defaultGateName(kind: string, gates: ReadonlyArray<{ kind: string }>): string {
  const n = gates.filter((g) => g.kind === kind).length + 1;
  return `DAP ${kind} Gate ${String(n).padStart(2, '0')}`;
}

/**
 * 유형을 바꿀 때의 이름(R3, AC8, AC43, AC45). 현재 값(앞뒤 공백을 지운 값)이 비었거나 바꾸기 전 유형의 기본 이름과 같으면
 * 새 유형의 기본 이름, 다르면 현재 값 그대로다.
 */
export function nameAfterKind(prev: string, next: string, current: string, gates: ReadonlyArray<{ kind: string }>): string {
  const t = current.trim();
  if (t === '' || t === defaultGateName(prev, gates)) return defaultGateName(next, gates);
  return current;
}

/** [Submit for approval]의 첫 비활성 사유(R6, R11, AC47). 활성이면 null. 읽기 → 이름 순서. */
export function submitBlock(read: GateRead | null, name: string, addr: string): string | null {
  if (read === null || addr.trim() === '') return RG_TEXT.readFirst;
  if (name.trim() === '') return RG_TEXT.nameFirst;
  return null;
}

/** `gate_register` 요청 내용(R7, AC19, AC44, 5.3). */
export interface GateRequest {
  type: 'gate_register';
  target: string;
  summary: string;
  payload: { kind: GateKind; addr: string; name: string };
}

export function buildGateRequest(kind: GateKind, nameRaw: string, addr: string): GateRequest {
  const name = nameRaw.trim();
  return { type: 'gate_register', target: name, summary: `Register ${kind} gate · ${addr}`, payload: { kind, addr, name } };
}

export type GateSubmitResult = { kind: 'created'; id: string } | { kind: 'denied' } | { kind: 'invalid'; reason: string };

/**
 * 제출(R6, R7, R12, AC19~AC21, AC24, AC34). 누르는 순간의 값으로 권한 → 입력 순서로 다시 판정하고,
 * 통과하면 공통 `newReq`로 요청과 감사 기록을 남긴다. `gates`는 바꾸지 않는다(AC25). 토스트는 화면이 띄운다.
 */
export function submitGate(
  state: AppState,
  kind: GateKind,
  nameRaw: string,
  addr: string,
  read: GateRead | null,
  nowMs: number = Date.now(),
): GateSubmitResult {
  if (!canRegisterGate(state.role)) return { kind: 'denied' };
  const why = submitBlock(read, nameRaw, addr);
  if (why !== null) return { kind: 'invalid', reason: why };
  const r = buildGateRequest(kind, nameRaw, addr);
  const id = newReq(state, r.type, r.target, r.summary, r.payload, nowMs);
  return { kind: 'created', id };
}
