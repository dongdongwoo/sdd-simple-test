// BRW-004 검증 담당 단위 테스트. 임의 입력에 대한 불변식(AC10 AC15~AC17 AC20 AC24 AC45 AC48 AC49),
// 경계 칸(부록 A · B), 표시 반올림(절반은 0에서 먼 쪽)을 스펙에서 따라 나오는 값과 비교한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { GT, SAMPLE } from '../web/data/sample.ts';
import type { PosData } from '../web/lib/position.ts';
import { positionHtml } from '../web/views/position.ts';

type Pos = (typeof SAMPLE.positions)[number];
type Mkt = (typeof SAMPLE.markets)[number];
type MData = Omit<typeof SAMPLE, 'positions' | 'markets' | 'posEvents' | 'price'> & {
  positions: Pos[];
  markets: Mkt[];
  posEvents: Record<string, string[][]>;
  price: Record<string, number>;
};

const unesc = (s: string): string =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = (s: string): string => unesc(s.replace(/<[^>]+>/g, ''));
const data = (): MData => structuredClone(SAMPLE) as unknown as MData;
function pos(d: MData, id: string): Pos {
  const p = d.positions.find((x) => x.id === id);
  if (!p) throw new Error(id);
  return p;
}
function with84(patch: Partial<Pos>, f?: (d: MData) => void): MData {
  const d = data();
  Object.assign(pos(d, 'POS-0084'), patch);
  f?.(d);
  return d;
}
const page = (d: MData, id = 'POS-0084', tab = 'Overview'): string => positionHtml({ data: d as unknown as PosData, id, tab });
const bannerOf = (html: string): { tone: string; text: string } | null => {
  const m = /<div class="banner (\w+)">(.*?)<\/div>/.exec(html);
  return m ? { tone: m[1] ?? '', text: unesc(m[2] ?? '') } : null;
};
const headBadges = (html: string): Array<[string, string]> => {
  const head = /<div class="ph-title">(.*?)<\/div>/.exec(html)?.[1] ?? '';
  return [...head.matchAll(/<span class="badge (\w+)">(.*?)<\/span>/g)].map((m) => [unesc(m[2] ?? ''), m[1] ?? '']);
};
const hasResend = (html: string): boolean => html.includes('id="pos-resend"');
function kv(html: string, label: string): string {
  const m = new RegExp(`<span class="k">${label}</span><span class="v">(.*?)</span></div>`).exec(html);
  if (!m) throw new Error(`${label} 행이 없다`);
  return text(m[1] ?? '');
}
const nowPos = (html: string): number | null => {
  const m = /<i class="g-now" style="left:([\d.e+-]+)%"><\/i>/.exec(html);
  return m ? Number(m[1]) : null;
};

// ---- 스펙에서 직접 따라 나오는 기대값(독립 계산) ----

const S = 1_000_000n; // 소수 6자리(입력 계약 5.1)
const scaled = (x: number): bigint => {
  const [i, f = ''] = x.toFixed(6).split('.');
  return BigInt(i ?? '0') * S + BigInt(f.padEnd(6, '0'));
};
const group = (s: string): string => s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
/** AC49: 정확한 값 n/d를 소수 digits자리에서 한 번 반올림(절반은 0에서 먼 쪽), 쉼표, 결과 0이면 부호 없음. */
function fmtExact(n: bigint, d: bigint, digits: number): string {
  if (d < 0n) {
    n = -n;
    d = -d;
  }
  const neg = n < 0n;
  const a = neg ? -n : n;
  const k = 10n ** BigInt(digits);
  let q = (a * k) / d;
  const r = (a * k) % d;
  if (r * 2n >= d) q += 1n;
  const s = q.toString().padStart(digits + 1, '0');
  const int = s.slice(0, s.length - digits);
  const frac = digits > 0 ? `.${s.slice(s.length - digits)}` : '';
  return `${neg && q !== 0n ? '-' : ''}${group(int)}${frac}`;
}
const ceilPos = (n: bigint, d: bigint): bigint => (n <= 0n ? 0n : (n + d - 1n) / d);

interface Expect {
  grade: string | null;
  alv: number;
  banner: { tone: string; text: string } | null;
  resend: boolean;
  collateral: string;
  oracle: string;
  debt: string;
  ltvCell: string;
  now: number | null;
}

/** 4장 서두, AC2, AC5, AC10, AC11, AC14~AC17, AC20, AC21, AC24, AC45, AC48, AC49, AC61로 기대값을 만든다(today는 만기 전). */
function expected(p: { qty: number; debt: number; status: string; notice: { t: string; at: string; ok: boolean } | null }, price: number, c: { max: number; a1: number; a2: number }, lltv: number, col: string): Expect {
  for (const v of [c.max, c.a1, c.a2, lltv]) assert.ok(Number.isInteger(v));
  const Q = scaled(p.qty);
  const P = scaled(price);
  const D = scaled(p.debt);
  const QP = Q * P; // 평가액 × 1e12
  const D100 = D * 100n * S; // debt × 100 × 1e12
  const active = p.status === 'Active' && D > 0n;
  let grade: string | null = null;
  if (active) {
    if (QP === 0n || D100 >= QP * BigInt(lltv)) grade = 'Liquidatable';
    else if (D100 >= QP * BigInt(c.a1)) grade = 'Caution';
    else if (D100 > QP * BigInt(c.max)) grade = 'Normal';
    else grade = 'Safe';
  }
  let alv = 0;
  if (active) alv = QP === 0n || D100 >= QP * BigInt(c.a2) ? 2 : D100 >= QP * BigInt(c.a1) ? 1 : 0;
  let resend = false;
  if (p.notice && active) {
    if (/^Alert \d/.test(p.notice.t)) resend = alv >= Number(p.notice.t.slice(6));
    else if (p.notice.t === 'Liquidatable') resend = grade === 'Liquidatable';
    else resend = true;
  }
  const ltvText = QP > 0n && D > 0n ? `${fmtExact(D100, QP, 1)}%` : '—';
  let banner: Expect['banner'] = null;
  if (grade) {
    const n = p.notice ? `${p.notice.t} · ${p.notice.at} · ${p.notice.ok ? 'sent' : 'failed'}` : '—';
    let liq = '—';
    if (QP > 0n) {
      // 청산가 = debt ÷ (qty × lltv ÷ 100) = D × 100 ÷ (Q × lltv)
      const lpN = D * 100n;
      const lpD = Q * BigInt(lltv);
      // (청산가 − 가격) ÷ 가격 × 100 = (D × 100 × 1e6 − P × Q × lltv) × 100 ÷ (Q × lltv × P)
      const gN = (D * 100n * S - P * Q * BigInt(lltv)) * 100n;
      const gD = Q * BigInt(lltv) * P;
      liq = `${fmtExact(lpN, lpD, 3)} USD (${fmtExact(gN, gD, 1)}%)`;
    }
    let s = `${grade} · LTV ${ltvText} · Last notice ${n} · Liquidation price ${liq}`;
    // 상환액 = max(0, debt − max ÷ 100 × 평가액) = (D × 1e8 − QP × max) ÷ 1e14
    const repN = D * 100n * S - QP * BigInt(c.max);
    const rep = repN > 0n ? fmtExact(repN, 100n * S * S, 2) : '0.00';
    if (P > 0n && rep !== '0.00') {
      // 추가 담보 = ceil((D × 100 × 1e6 − Q × P × max) ÷ (max × P × 1e6))
      const add = ceilPos(repN, BigInt(c.max) * P * S);
      s += ` · To return to Max Borrow LTV ${c.max}%: repay ${rep} USDC or add ${group(add.toString())} ${col}`;
    }
    banner = { tone: grade === 'Liquidatable' ? 'bad' : grade === 'Caution' ? 'warn' : 'neu', text: s };
  }
  let now: number | null = null;
  if (QP > 0n && D > 0n) {
    const ltv = Number(D100) / Number(QP);
    now = (Math.min(ltv, 70) / 70) * 100;
  }
  return {
    grade,
    alv,
    banner,
    resend,
    collateral: `${fmtExact(Q, S, 0)} ${col} · ${fmtExact(QP, S * S, 2)} USD`,
    oracle: `${fmtExact(P, S, 3)} USD`,
    debt: `${fmtExact(D, S, 2)} USDC`,
    ltvCell: `${ltvText}${grade ? ` ${grade}` : ''}`,
    now,
  };
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 'Alert 1 (email)', 'Alert 2x'는 숫자로 읽을 수 없는 단계 k(AC10, EX39, 답변 Q25)
const NOTICES = ['Alert 1', 'Alert 2', 'Alert 3', 'Liquidatable', 'D-7', 'Alert 1 (email)', 'Alert 2x', null] as const;

function randomCase(rnd: () => number): { qty: number; price: number; debt: number; notice: (typeof NOTICES)[number]; ok: boolean; status: string } {
  const dec6 = (max: number, places: number): number => {
    const k = 10 ** places;
    return Math.floor(rnd() * max * k) / k;
  };
  const r = rnd();
  const qty = r < 0.08 ? 0 : dec6(r < 0.5 ? 2000 : 50, Math.floor(rnd() * 7));
  const price = rnd() < 0.08 ? 0 : Math.max(0.000001, dec6(rnd() < 0.5 ? 20 : 2, Math.floor(rnd() * 7)));
  const value = qty * price;
  // LTV가 단계값 근처에 자주 오도록 평가액에 비율을 곱해 debt를 만든다
  const ratio = [0.4, 0.45, 0.52, 0.55][Math.floor(rnd() * 4)] ?? 0.5;
  let debt = rnd() < 0.5 && value > 0 ? Number((value * ratio).toFixed(Math.floor(rnd() * 7))) : dec6(value > 0 ? value * 0.9 : 5000, Math.floor(rnd() * 7));
  if (rnd() < 0.05) debt = 0;
  const notice = NOTICES[Math.floor(rnd() * NOTICES.length)] ?? null;
  // Repaid · Liquidated에 debt > 0이 남은 경우도 섞는다(AC61, 답변 Q24)
  const st = rnd();
  return { qty, price, debt, notice, ok: rnd() < 0.5, status: st < 0.06 ? 'Repaid' : st < 0.12 ? 'Liquidated' : 'Active' };
}

test('불변식 AC2 AC10 AC11 AC13~AC17 AC20 AC22 AC24 AC45 AC48 AC49 AC55 AC61: 임의 입력의 Grade · 버튼 · 배너 · 카드 · 게이지가 스펙 식과 같다', () => {
  const rnd = mulberry32(20261217);
  const N = 450;
  // 담보 · 마켓이 서로 다른 세 포지션(ACRED lltv 55, BUIDL lltv 50, tAAPL lltv 55)을 돌아가며 쓴다
  const IDS = ['POS-0084', 'POS-0077', 'POS-0110'] as const;
  for (let i = 0; i < N; i++) {
    const c = randomCase(rnd);
    const id = IDS[i % IDS.length] ?? 'POS-0084';
    const d = data();
    const p = pos(d, id);
    Object.assign(p, { qty: c.qty, debt: c.debt, status: c.status, hold: false, notice: c.notice ? { t: c.notice, at: '11-15 09:12', ok: c.ok } : null });
    const m = d.markets.find((x) => x.id === p.mkt);
    if (!m) throw new Error('예시 데이터');
    d.price[m.col] = c.price;
    const col = d.collat.find((x) => x.a === m.col);
    if (!col || col.a2 === undefined) throw new Error('예시 데이터');
    const e = expected(p as never, c.price, { max: col.max, a1: col.a1, a2: col.a2 }, m.lltv, m.col);
    const html = page(d, id);
    const msg = `${id} 입력 ${JSON.stringify(c)}`;
    assert.equal(kv(html, 'Max Borrow LTV'), `${col.max}%`, `AC20 ${msg}`);
    assert.equal(kv(html, 'Alert 1 / Alert 2'), `${col.a1}% / ${col.a2}%`, `AC20 ${msg}`);
    assert.equal(kv(html, 'LLTV'), `${m.lltv}%`, `AC20 ${msg}`);
    const b = headBadges(html);
    assert.deepEqual(b[1] ?? null, e.grade ? [e.grade, GT[e.grade as keyof typeof GT]] : null, `AC2 ${msg}`);
    if (!e.grade) assert.equal(b.length, 1, `AC2 ${msg}`);
    assert.equal(hasResend(html), e.resend, `AC10 AC11 ${msg}`);
    assert.deepEqual(bannerOf(html), e.banner, `AC14~AC17 ${msg}`);
    assert.equal(kv(html, 'Collateral'), e.collateral, `AC20 ${msg}`);
    // 오라클 배지(AC23)는 가격과 무관하다: BUIDL은 Delayed, tAAPL은 Paused, ACRED는 없음(예시 데이터)
    const badge = { 'POS-0084': '', 'POS-0077': ' Delayed', 'POS-0110': ' Paused · corporate action' }[id];
    assert.equal(kv(html, 'Oracle price'), `${e.oracle}${badge}`, `AC20 AC23 AC41 ${msg}`);
    assert.equal(kv(html, 'Debt at maturity'), e.debt, `AC20 ${msg}`);
    assert.equal(kv(html, 'LTV'), e.ltvCell, `AC20 AC55 ${msg}`);
    const np = nowPos(html);
    if (e.now === null) {
      assert.equal(np, null, `AC24 ${msg}`);
      assert.equal(html.includes('class="gauge"'), false, `AC24 ${msg}`);
    } else {
      assert.ok(np !== null && Math.abs(np - e.now) < 1e-6, `AC24 ${msg} 기대 ${e.now} 실제 ${np}`);
    }
    // 같은 입력은 같은 결과, 탭을 바꿔도 머리 · 배너가 같다(AC19)
    assert.equal(page(d, id), html, msg);
    const cut = (s: string): string => s.slice(0, s.indexOf('<div class="tabs"'));
    assert.equal(cut(page(d, id, 'History')), cut(html), `AC19 ${msg}`);
  }
});

test('불변식 AC17 AC48: 추가 담보만큼 더하면 LTV ≤ Max, 하나 덜 더하면 > Max (임의 입력)', () => {
  const rnd = mulberry32(4242);
  for (let i = 0; i < 300; i++) {
    const c = randomCase(rnd);
    if (c.price === 0 || c.debt === 0) continue;
    const d = with84({ qty: c.qty, debt: c.debt }, (x) => {
      x.price['ACRED'] = c.price;
    });
    const t = bannerOf(page(d))?.text ?? '';
    const m = / or add ([\d,]+) ACRED$/.exec(t);
    if (!m) continue;
    const add = BigInt((m[1] ?? '').replace(/,/g, ''));
    const Q = scaled(c.qty);
    const P = scaled(c.price);
    const D100 = scaled(c.debt) * 100n * S;
    const msg = `입력 ${JSON.stringify(c)} add ${add}`;
    // (Q + add × 1e6) × P × 40 ≥ D × 100 × 1e6
    assert.ok((Q + add * S) * P * 40n >= D100, msg);
    if (add > 0n) assert.ok((Q + (add - 1n) * S) * P * 40n < D100, msg);
  }
});

test('AC17 AC20 AC24 AC25: BUIDL 포지션(POS-0077)은 자기 담보의 단계값과 마켓 LLTV로 카드 · 게이지 · 배너 복귀 문구를 그린다', () => {
  const d = data();
  pos(d, 'POS-0077').debt = 20000;
  const h = page(d, 'POS-0077');
  assert.equal(kv(h, 'Max Borrow LTV'), '35%');
  assert.equal(kv(h, 'Alert 1 / Alert 2'), '40% / 46%');
  assert.equal(kv(h, 'LLTV'), '50%');
  // 20,000 ÷ 50,000 = 40% = Alert 1 → Caution. 상환액 20,000 − 0.35 × 50,000 = 2,500. 추가 담보 ceil(20,000 ÷ 0.35 − 50,000) = 7,143
  assert.deepEqual(bannerOf(h), {
    tone: 'warn',
    text: 'Caution · LTV 40.0% · Last notice — · Liquidation price 0.800 USD (-20.0%) · To return to Max Borrow LTV 35%: repay 2,500.00 USDC or add 7,143 BUIDL',
  });
  const labels = [...(/<div class="g-labels"[^>]*>(.*?)<\/div>/.exec(h)?.[1] ?? '').matchAll(/<span>(.*?)<\/span>/g)].map((x) => x[1]);
  assert.deepEqual(labels, ['0%', 'Max 35%', 'Alert 1 40%', 'Alert 2 46%', 'LLTV 50%', '70%']);
  const marks: Record<string, number> = {};
  for (const m of h.matchAll(/<span class="g-mark" data-k="(\w+)" style="left:([\d.e-]+)%"><\/span>/g)) marks[m[1] ?? ''] = Number(m[2]);
  assert.deepEqual(
    Object.fromEntries(Object.entries(marks).map(([k, v]) => [k, Math.round(v * 100) / 100])),
    { max: 50, a1: 57.14, a2: 65.71, lltv: 71.43 },
  );
  assert.equal(kv(page(data(), 'POS-0110'), 'Alert 1 / Alert 2'), '45% / 50%');
});

// ---- 고정 입력: 경계(부록 A-8, B-6) ----

test('AC10 AC48 B-6: LTV 정확히 Alert 2(52%)면 alv 2라 Alert 2 알림 버튼을 보이고, 1e-6 아래면 숨긴다', () => {
  // 평가액 9,120 × 0.52 = 4,742.4
  const on = with84({ debt: 4742.4 }, (d) => {
    const n = pos(d, 'POS-0084').notice;
    if (n) n.t = 'Alert 2';
  });
  assert.equal(hasResend(page(on)), true);
  const off = with84({ debt: 4742.399999 }, (d) => {
    const n = pos(d, 'POS-0084').notice;
    if (n) n.t = 'Alert 2';
  });
  assert.equal(hasResend(page(off)), false);
});

test('AC14 AC48 B-6: LTV 정확히 LLTV(55%)면 Liquidatable(bad), Liquidatable 알림 버튼 보임 / 1e-6 아래는 Caution, 버튼 없음', () => {
  const at = with84({ debt: 5016 }, (d) => {
    const n = pos(d, 'POS-0084').notice;
    if (n) n.t = 'Liquidatable';
  });
  const h = page(at);
  assert.deepEqual(headBadges(h)[1], ['Liquidatable', 'bad']);
  assert.deepEqual(bannerOf(h), {
    tone: 'bad',
    text: 'Liquidatable · LTV 55.0% · Last notice Liquidatable · 11-15 09:12 · sent · Liquidation price 9.120 USD (0.0%) · To return to Max Borrow LTV 40%: repay 1,368.00 USDC or add 375 ACRED',
  });
  assert.equal(hasResend(h), true);
  const below = with84({ debt: 5015.999999 }, (d) => {
    const n = pos(d, 'POS-0084').notice;
    if (n) n.t = 'Liquidatable';
  });
  assert.deepEqual(headBadges(page(below))[1], ['Caution', 'warn']);
  assert.equal(hasResend(page(below)), false);
});

test('AC10 AC48 부록 A-8: a1 = a2이면 같은 값에서 alv 2(이상 쪽)라 Alert 2 알림 버튼을 보인다', () => {
  const d = with84({ debt: 4104 }, (x) => {
    const c = x.collat.find((y) => y.a === 'ACRED') as { a2?: number } | undefined;
    if (c) c.a2 = 45;
    const n = pos(x, 'POS-0084').notice;
    if (n) n.t = 'Alert 2';
  });
  // 4,104 ÷ 9,120 = 45%
  assert.equal(hasResend(page(d)), true);
  assert.match(kv(page(d), 'Alert 1 / Alert 2'), /^45% \/ 45%$/);
});

test('AC45 B-8: qty 0과 가격 0이 함께면 가격 0 규칙대로 복귀 문구 없음', () => {
  const d = with84({ qty: 0 }, (x) => {
    x.price['ACRED'] = 0;
  });
  const h = page(d);
  assert.deepEqual(bannerOf(h), { tone: 'bad', text: 'Liquidatable · LTV — · Last notice Alert 1 · 11-15 09:12 · sent · Liquidation price —' });
  assert.equal(kv(h, 'LTV'), '— Liquidatable');
  assert.equal(h.includes('class="gauge"'), false);
  assert.equal(hasResend(h), true);
});

test('AC5 AC45 B-4: 만기 경과와 평가액 0이 함께여도 Liquidatable, 머리 줄 D+n(먼 날짜)', () => {
  const d = with84({ qty: 0 }, (x) => {
    x.today = '2027-12-09T00:00:00.000Z';
  });
  const h = page(d);
  assert.deepEqual(headBadges(h)[1], ['Liquidatable', 'bad']);
  assert.match(text(/<div class="sub">(.*?)<\/div>/.exec(h)?.[1] ?? ''), /matures 2026-12-09 \(D\+365\)/);
});

test('AC5 B-3: 만기일 00:00Z 정확히는 만기 경과(Liquidatable), 하루 전 23:59:59.999Z는 D-1이고 LTV대로 Caution', () => {
  const d = data();
  d.today = '2026-12-09T00:00:00.000Z';
  const h = page(d);
  assert.match(h, /\(D-0\)/);
  assert.deepEqual(headBadges(h)[1], ['Liquidatable', 'bad']);
  d.today = '2026-12-08T23:59:59.999Z';
  const g = page(d);
  assert.match(g, /\(D-1\)/);
  assert.deepEqual(headBadges(g)[1], ['Caution', 'warn']);
});

// ---- 고정 입력: 표시 반올림(AC49, 부록 B-7) ----

test('AC16 AC49 B-7: 청산가 8.3705는 "8.371", 대비 −8.25%는 0에서 먼 쪽 "-8.3%"', () => {
  // 청산가 = debt ÷ 550. debt 4,603.775 → 8.3705
  assert.match(bannerOf(page(with84({ debt: 4603.775 })))?.text ?? '', / · Liquidation price 8\.371 USD \(/);
  // debt 4,602.18 → 청산가 8.3676, (8.3676 − 9.12) ÷ 9.12 = −8.25%
  assert.match(bannerOf(page(with84({ debt: 4602.18 })))?.text ?? '', / · Liquidation price 8\.368 USD \(-8\.3%\)/);
});

test('AC17 AC20 AC49: 상환액 956.305는 "956.31", Debt at maturity 4,604.305는 "4,604.31"', () => {
  const h = page(with84({ debt: 4604.305 }));
  assert.match(bannerOf(h)?.text ?? '', /repay 956\.31 USDC or add 263 ACRED$/);
  assert.equal(kv(h, 'Debt at maturity'), '4,604.31 USDC');
});

test('AC20 AC49: Collateral 수량 0자리와 평가액 2자리, Oracle price 3자리도 정확한 값에서 절반은 올린다', () => {
  // qty 1,000.5 → "1,001", 평가액 1,000.5 × 9.12 = 9,124.56
  assert.equal(kv(page(with84({ qty: 1000.5 })), 'Collateral'), '1,001 ACRED · 9,124.56 USD');
  // 가격 9.1235(3자리에서 절반) → "9.124", qty 1 × 9.125 → "9.13"
  const a = with84({}, (x) => {
    x.price['ACRED'] = 9.1235;
  });
  assert.equal(kv(page(a), 'Oracle price'), '9.124 USD');
  const b = with84({ qty: 1 }, (x) => {
    x.price['ACRED'] = 9.125;
  });
  assert.equal(kv(page(b), 'Collateral'), '1 ACRED · 9.13 USD');
});

// ---- 고정 입력: 카드 · History(부록 A-6, A-10) ----

test('AC20 부록 A-6: Rate는 rate 원값 그대로 "{rate}% fixed"(소수 6자리)', () => {
  assert.equal(kv(page(with84({ rate: 9.123456 })), 'Rate'), '9.123456% fixed');
});

test('AC26 부록 A-10: 빈 Detail은 빈 칸 그대로, 행은 저장 순서대로', () => {
  const d = data();
  d.posEvents['POS-0084'] = [
    ['t1', 's1', 'e1', ''],
    ['t2', 's2', 'e2', 'd2'],
  ];
  const h = page(d, 'POS-0084', 'History');
  assert.match(h, /<tr><td>t1<\/td><td>s1<\/td><td class="c-event">e1<\/td><td class="c-detail"><\/td><\/tr><tr><td>t2<\/td>/);
});
