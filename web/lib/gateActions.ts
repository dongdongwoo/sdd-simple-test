// Markets › Gates 조작(MKT-005): [Retry sync], [+ Add liquidator] 제출, 청산자 [Remove] 판정과 제출. DOM에 의존하지 않는다.
// 모달, 토스트, 다시 그리기는 app.ts가 한다. 판정 규칙은 기획 프로토타입 `retrySync` · `alBody` · `rmLiq`와 스펙 답변(Q3, Q7, Q8, Q11, Q13, Q15, Q18)을 따른다.
import type { AppState } from './state.ts';
import { addAudit, auditTime } from './state.ts';
import { newReq } from './requests.ts';
import { DEFAULT_ENTER_GATE } from './gates.ts';

/** 화면 글자(AC8, AC19, AC20, AC28, AC37, AC40, EX5, EX9, EX11, EX12). */
export const GATE_ACT_TEXT = {
  retryAction: 'Retry sync (re-checked current status)',
  kybNotDone: 'KYB not completed',
  noAddr: 'Enter the liquidator address',
  noLetter: 'Attach the address designation letter',
  noReason: 'Enter a reason',
  lastOne: 'At least one active liquidator must remain in this gate',
  stale: 'Changed by another action. Try again.',
} as const;

/** 재시도 Tx의 고정 값(AC2, [답변 Q2]). */
export const RETRY_TX = {
  type: 'Gate update',
  signer: 'Ops wallet',
  dwell: '0 min',
} as const;

/** 입력 칸 최대 길이(AC42). */
export const GATE_INPUT_MAX = 500;

/** `liq_remove` 대상 게이트의 기본값(공통 문서 8장 `lGate`, [답변 Q18]). */
export const DEFAULT_LIQ_GATE = 'LG-01';

/** 이 기능이 읽고 쓰는 게이트 필드(5장). */
export interface ActGate {
  id: string;
  kind: string;
  name: string;
  st: string;
  initial?: boolean | undefined;
}

/** 이 기능이 읽고 쓰는 명단 행 필드(5장). */
export interface ActMemberRow {
  st: string;
  req: string;
  chain: string;
  now: string;
  gate?: string | null | undefined;
}

/** Tx 기록 한 건(AC2, AC9). */
export interface ActTx {
  id: string;
  type: string;
  target: string;
  signer: string;
  at: string;
  dwell: string;
  st: string;
  stage: string;
  err: string;
  parent: string | null;
  hash?: string;
}

/** 이 기능이 읽는 청산자 필드(5장). */
export interface ActLiq {
  n: string;
  addr: string;
  st: string;
  gate?: string | null | undefined;
}

/** 기관 후보(`LIQ_INST`). */
export interface LiqInst {
  n: string;
  kyb: string;
}

/** 16진 4자리. `rand`는 [0, 1) 값을 돌려준다. */
function hex4(rand: () => number): string {
  return Math.floor(rand() * 0x10000)
    .toString(16)
    .padStart(4, '0');
}

/** 재시도 Tx 해시(AC9): "0x" + 16진 4자리 + "…" + 16진 4자리. */
export function txHash(rand: () => number = Math.random): string {
  return `0x${hex4(rand)}…${hex4(rand)}`;
}

/** 재시도 확정 안내(AC8, EX5). */
export function retryToast(txId: string, gateName: string): string {
  return `${txId} confirmed — ${gateName} in sync`;
}

export interface RetryResult {
  txId: string;
  toast: string;
}

/**
 * [Retry sync](R1~R4, AC1~AC12). 선택 게이트의 Member · Removed가 아닌 행을 `now`로 다시 판정하고,
 * Gate update Tx를 만든 뒤 같은 동작 안에서 확정한다. 게이트가 없으면 아무것도 바꾸지 않고 null을 돌려준다.
 */
export function retrySync(state: AppState, gateId: string, nowMs: number = Date.now(), rand: () => number = Math.random): RetryResult | null {
  const d = state.data;
  const gates: ActGate[] = d.gates;
  const g = gates.find((x) => x.id === gateId);
  if (!g) return null;
  const at = auditTime(d.today, nowMs);
  const txs: ActTx[] = d.txs;
  const id = `TX-${d.seq.tx}`;
  d.seq.tx += 1;
  const tx: ActTx = { id, type: RETRY_TX.type, target: g.name, signer: RETRY_TX.signer, at, dwell: RETRY_TX.dwell, st: 'Submitted', stage: '', err: '—', parent: null };
  txs.unshift(tx);
  const enter: ActMemberRow[] = d.enter;
  const rows = enter.filter((r) => (r.gate || DEFAULT_ENTER_GATE) === g.id);
  for (const r of rows) {
    if (r.st === 'Member' || r.st === 'Removed') continue;
    r.st = r.now === 'ok' ? 'Add pending' : 'Removal pending';
    r.req = at;
  }
  addAudit(state, GATE_ACT_TEXT.retryAction, g.name, '', nowMs);
  // 즉시 확정([답변 Q3]).
  tx.st = 'Confirmed';
  tx.hash = txHash(rand);
  for (const r of rows) {
    if (r.st === 'Add pending') {
      r.st = 'Member';
      r.chain = at;
    } else if (r.st === 'Removal pending') {
      r.st = 'Removed';
      r.chain = at;
    }
  }
  if (g.initial) g.initial = false;
  return { txId: id, toast: retryToast(id, g.name) };
}

/** KYB 완료 여부(5장 `LIQ_INST`). */
export function kybDone(kyb: string): boolean {
  return kyb.startsWith('Completed');
}

/** 입력 정리(AC41): 줄바꿈마다 공백 하나로 바꾸고 앞뒤 공백을 지운다. */
export function cleanInput(raw: string): string {
  return raw.replace(/\r\n|\r|\n/g, ' ').trim();
}

/** 청산자 수 판정(AC26): `liqs` 전체에서 `st`가 Member인 행 수. */
export function activeLiqCount(liqs: readonly ActLiq[]): number {
  return liqs.filter((l) => l.st === 'Member').length;
}

/** [Remove]를 눌렀을 때 모달을 열 수 있는지(R10, AC25). */
export function canRemoveLiq(liqs: readonly ActLiq[]): boolean {
  return activeLiqCount(liqs) > 1;
}

/** 청산자 행의 대상 게이트 id(AC45). `gate`가 없으면 LG-01. */
export function liqGate(l: ActLiq): string {
  return l.gate || DEFAULT_LIQ_GATE;
}

/** Remove liquidator 모달 제목(AC27). `gateName`은 명단 카드가 열린 게이트 이름이다. */
export function removeLiqTitle(gateName: string): string {
  return `Remove liquidator · ${gateName}`;
}

export type LiqSubmitResult = { kind: 'invalid'; message: string } | { kind: 'stale' } | { kind: 'created'; id: string };

/**
 * Add liquidator [Submit for approval](R7, R8, AC17, AC19~AC22, AC32, AC37, AC39, AC41).
 * KYB → 주소 → 주소 지정 문서 순으로 판정하고 첫 사유만 돌려준다. 통과하면 `liq_add` 요청과 감사 기록을 남긴다. `liqs`는 바꾸지 않는다.
 */
export function submitAddLiq(
  state: AppState,
  gate: Pick<ActGate, 'id' | 'name'>,
  inst: LiqInst,
  addrRaw: string,
  letterRaw: string,
  nowMs: number = Date.now(),
): LiqSubmitResult {
  if (!kybDone(inst.kyb)) return { kind: 'invalid', message: GATE_ACT_TEXT.kybNotDone };
  const addr = cleanInput(addrRaw);
  if (addr === '') return { kind: 'invalid', message: GATE_ACT_TEXT.noAddr };
  if (cleanInput(letterRaw) === '') return { kind: 'invalid', message: GATE_ACT_TEXT.noLetter };
  const id = newReq(state, 'liq_add', gate.name, `Add ${inst.n} · ${addr}`, { n: inst.n, addr, gate: gate.id }, nowMs);
  return { kind: 'created', id };
}

/** Remove liquidator 모달이 기억하는 대상(모달을 열 때의 청산자 주소와 대상 게이트 id). */
export interface RemoveTarget {
  addr: string;
  gate: string;
}

/**
 * Remove liquidator [Submit for approval](R12, AC28~AC31, AC35, AC40, AC41, AC45).
 * 먼저 동시 변경(대상 청산자가 아직 Member인지, `liqs` 전체 Member가 2명 이상인지)을 다시 판정하고, 다음에 Reason을 검사한다.
 * 통과하면 `liq_remove` 요청과 감사 기록을 남긴다. `liqs`는 바꾸지 않는다.
 */
export function submitRemoveLiq(state: AppState, target: RemoveTarget, reasonRaw: string, nowMs: number = Date.now()): LiqSubmitResult {
  const d = state.data;
  const liqs: ActLiq[] = d.liqs;
  const l = liqs.find((x) => x.addr === target.addr && liqGate(x) === target.gate && x.st === 'Member');
  const gates: ActGate[] = d.gates;
  const g = gates.find((x) => x.id === target.gate);
  if (!l || !canRemoveLiq(liqs) || !g) return { kind: 'stale' };
  const reason = cleanInput(reasonRaw);
  if (reason === '') return { kind: 'invalid', message: GATE_ACT_TEXT.noReason };
  const id = newReq(state, 'liq_remove', g.name, `Remove ${l.n} · ${reason}`, { addr: l.addr, gate: target.gate }, nowMs);
  return { kind: 'created', id };
}
