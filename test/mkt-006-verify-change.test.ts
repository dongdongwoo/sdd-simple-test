// MKT-006 검증(보강 차수 1) 단위 테스트. AC50(R2) 배치: rg-fields 그리드, rg-addr 줄, 그 아래의 명단 기준 안내 · Vault 안내 · 버튼 줄이
// 서로 안에 들어가지 않고 차례로 놓이는지를 HTML의 div 깊이로 본다(닫는 태그가 빠져 다음 블록이 앞 블록 안으로 들어가는 경우를 잡는다).
import test from 'node:test';
import assert from 'node:assert/strict';
import type { GateKind } from '../web/lib/registerGate.ts';
import { GATE_KINDS, RG_TEXT } from '../web/lib/registerGate.ts';
import { rgBody } from '../web/views/registerGate.ts';

/** html 안 idx 위치의 div 깊이(그 앞에서 열린 div 수 - 닫힌 div 수). */
function depthAt(html: string, idx: number): number {
  const head = html.slice(0, idx);
  const opens = (head.match(/<div[\s>]/g) ?? []).length;
  const closes = (head.match(/<\/div>/g) ?? []).length;
  return opens - closes;
}

/** 본문 전체의 div 짝이 맞는지. */
function balanced(html: string): boolean {
  return depthAt(html, html.length) === 0;
}

function body(kind: GateKind, block: string | null): string {
  return rgBody({ kind, name: 'DAP Enter Gate 02', addr: '0xe62b…91d0', block });
}

test('AC50 R2: rg-fields, rg-addr 줄, rg-basis, rg-vault, rg-foot은 모두 본문 맨 위 단계의 형제다(rg-addr 줄은 그리드 밖, 안내와 버튼 줄은 rg-addr 줄 밖)', () => {
  for (const k of GATE_KINDS) {
    for (const block of [RG_TEXT.readFirst, null]) {
      const h = body(k, block);
      const marks = [
        '<div class="filters rg-fields">',
        '<div class="rg-addr">',
        '<div class="muted rg-basis">',
        '<div id="rg-vault"',
        '<div class="mf" id="rg-foot">',
      ];
      let prev = -1;
      for (const m of marks) {
        const i = h.indexOf(m);
        assert.ok(i > prev, `${k} ${String(block)}: ${m} 위치 ${i}가 앞 블록(${prev})보다 뒤여야 한다`);
        assert.equal(depthAt(h, i), 0, `${k} ${String(block)}: ${m}는 다른 블록 안에 있으면 안 된다`);
        prev = i;
      }
      assert.ok(balanced(h), `${k} ${String(block)}: div 짝이 맞아야 한다`);
    }
  }
});

test('AC50 R2: rg-kind · rg-name은 rg-fields 안(깊이 1 이상), 주소 입력과 [Read from chain]은 rg-addr 줄 안에 있고 그 줄이 닫힌 뒤에 명단 기준 안내가 온다', () => {
  for (const k of GATE_KINDS) {
    const h = body(k, RG_TEXT.readFirst);
    const iFields = h.indexOf('<div class="filters rg-fields">');
    const iRow = h.indexOf('<div class="rg-addr">');
    const iBasis = h.indexOf('<div class="muted rg-basis">');
    for (const id of ['id="rg-kind"', 'id="rg-name"']) {
      const i = h.indexOf(id);
      assert.ok(iFields < i && i < iRow && depthAt(h, i) >= 1, `${k}: ${id}`);
    }
    for (const id of ['<input type="text" id="rg-addr"', 'id="rg-read"']) {
      const i = h.indexOf(id);
      assert.ok(iRow < i && i < iBasis && depthAt(h, i) >= 1, `${k}: ${id}`);
    }
    // rg-fields가 rg-addr 줄 앞에서 닫히고, rg-addr 줄이 명단 기준 안내 앞에서 닫힌다.
    assert.equal(depthAt(h, iRow), 0, k);
    assert.equal(depthAt(h, iBasis), 0, k);
  }
});
