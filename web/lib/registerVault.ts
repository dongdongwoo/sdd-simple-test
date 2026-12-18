// Earn › Register vault 계산(EARN-003). DOM에 의존하지 않는다.
// 체인 읽기는 예시 데이터 `CHAIN` 조회로 대신한다(5장). Display Name, Min Deposit 규칙은 EARN-004와 같다(AC15, AC19).
import type { GateInfo } from './vault.ts';
import { normalizeName, parseMinDeposit, vaultGateText } from './vault.ts';

/** `CHAIN` 항목 하나(5장). `ok`는 2단계 자동 확인용이라 1단계에서는 읽지 않는다. */
export interface ChainEntry {
  asset: string;
  curator: string;
  fee: string;
  alloc: string;
  ok: boolean;
  vg: string | null;
}

export type ChainTable = Readonly<Record<string, ChainEntry>>;

/** 읽기 결과. 성공이면 일치한 키, 실패면 앞뒤 공백을 지운 입력값(AC6, AC7). */
export type ReadResult = { kind: 'ok'; key: string; entry: ChainEntry } | { kind: 'none'; addr: string };

/** 화면 글자(AC1, AC7, AC14, AC15, AC31, AC37). */
export const RV_TEXT = {
  title: 'Register vault',
  addrLabel: 'Vault address',
  addrHelp: 'The first 6 characters are enough.',
  placeholder: '0x…',
  read: 'Read from chain',
  cancel: 'Cancel',
  submit: 'Submit for approval',
  notFound: 'No vault found at this address.',
  readFirst: 'Read from chain first',
  required: 'Fill the required fields',
  amount: 'Enter a positive amount',
  nameLabel: 'Display Name',
  minLabel: 'Min Deposit',
  exposeLabel: 'Expose on approval',
} as const;

/** Expose on approval 선택지(AC11). */
export const EXPOSE_OPTIONS: readonly string[] = ['On', 'Off'];

/** Display Name 최대 길이(AC35). */
export const RV_NAME_MAX = 500;

/** 대조 규칙(AC5): 입력의 앞뒤 공백을 지운 값의 앞 6자와 키의 앞 6자를 소문자로 비교한다. 같은 첫 키를 돌려준다. */
export function matchChainKey(input: string, chain: ChainTable): string | undefined {
  const head = input.trim().slice(0, 6).toLowerCase();
  return Object.keys(chain).find((k) => k.slice(0, 6).toLowerCase() === head);
}

/** [Read from chain](AC5~AC7). */
export function readChain(input: string, chain: ChainTable): ReadResult {
  const key = matchChainKey(input, chain);
  const entry = key === undefined ? undefined : chain[key];
  if (key === undefined || entry === undefined) return { kind: 'none', addr: input.trim() };
  return { kind: 'ok', key, entry };
}

/** 성공 배너 문구(AC8). 게이트 표시는 공통 문서 8장 `gname`: null이면 "not set", 등록 게이트면 이름, 아니면 "{vg} (not registered)". */
export function readBannerText(e: ChainEntry, gates: readonly GateInfo[]): string {
  const gate = vaultGateText({ vg: e.vg }, gates);
  return `Asset ${e.asset} · Curator ${e.curator} · Fee ${e.fee} · Allocations: ${e.alloc} · Share gates (receive · send): ${gate}`;
}

/** `payload.alloc`(AC20, Q17): 쉼표로 나눈 항목마다 끝의 괄호 꼬리와 앞뒤 공백을 떼어 `[이름, 0, "—"]`로 만든다. */
export function allocPayload(alloc: string): [string, number, string][] {
  return alloc.split(',').map((part) => [part.replace(/\s*\([^()]*\)\s*$/, '').trim(), 0, '—']);
}

/** 제출 입력 검사와 요청 내용 만들기의 결과. `field`는 처음 걸린 칸의 id다. */
export type RegisterOutcome =
  | { kind: 'invalid'; field: 'vn' | 'vm'; message: string }
  | { kind: 'ok'; type: 'vault_register'; target: string; summary: string; payload: RegisterPayload };

export type RegisterPayload = {
  addr: string;
  vg: string | null;
  name: string;
  min: number;
  expose: boolean;
  curator: string;
  alloc: [string, number, string][];
};

/**
 * 제출(R6, R7, AC14~AC15, AC19, AC20). Display Name, Min Deposit 순서로 검사하고 첫 사유 하나만 돌려준다.
 * 통과하면 `vault_register` 요청의 target, summary, payload를 만든다. 요청 생성과 감사 기록은 공통 `newReq`가 한다.
 */
export function buildRegister(key: string, entry: ChainEntry, nameRaw: string, minRaw: string, expose: string): RegisterOutcome {
  const name = normalizeName(nameRaw);
  if (name === '') return { kind: 'invalid', field: 'vn', message: RV_TEXT.required };
  const min = parseMinDeposit(minRaw);
  if (!min) return { kind: 'invalid', field: 'vm', message: RV_TEXT.amount };
  return {
    kind: 'ok',
    type: 'vault_register',
    target: name,
    summary: `New vault ${key} · min ${min.text}`,
    payload: { addr: key, vg: entry.vg, name, min: min.value, expose: expose === 'On', curator: entry.curator, alloc: allocPayload(entry.alloc) },
  };
}
