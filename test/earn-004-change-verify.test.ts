// EARN-004 보강 1차 검증 테스트. AC65(Q46)가 정한 감싸는 틀 구조에서 틀이 제자리에서 닫히는지 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE } from '../web/data/sample.ts';
import { defaultDepositorFilter } from '../web/lib/vault.ts';
import { vaultEditBody, vaultHtml } from '../web/views/vault.ts';

/** marker가 처음 나오는 여는 태그의 조상 태그(바깥부터)를 돌려준다. 빈 요소(input 등)는 스택에 넣지 않는다. */
function ancestorsOf(html: string, marker: string): string[] {
  const VOID = new Set(['input', 'br', 'img', 'hr', 'meta', 'link']);
  const stack: string[] = [];
  const re = /<(\/?)([a-zA-Z0-9]+)([^>]*)>/g;
  for (let m = re.exec(html); m; m = re.exec(html)) {
    const [whole, close, name] = m;
    if (whole.includes(marker) && !close) return [...stack];
    const tag = (name ?? '').toLowerCase();
    if (VOID.has(tag)) continue;
    if (close) {
      const top = stack.pop() ?? '';
      assert.ok(top.startsWith(`<${tag}`), `닫는 태그 </${tag}>가 ${top}와 맞지 않음`);
    } else {
      stack.push(whole);
    }
  }
  throw new Error(`표시 없음: ${marker}`);
}

function depositorsPage(): string {
  const d = structuredClone(SAMPLE);
  return vaultHtml({
    id: 'VLT-001',
    vaults: d.vaults,
    depositors: d.depositors,
    gates: d.gates,
    requests: d.requests,
    tab: 'Depositors',
    filter: defaultDepositorFilter(),
  });
}

test('AC65 AC20 (Q46): Depositors 필터 카드는 두 필터 뒤에서 닫히고, 표 카드는 필터 카드 밖에 있다', () => {
  const html = depositorsPage();
  const dq = ancestorsOf(html, 'id="dq"');
  assert.ok(dq.some((t) => /class="card"/.test(t)) && dq.some((t) => /class="filters"/.test(t)), `dq 조상: ${dq.join(' ')}`);
  const table = ancestorsOf(html, 'class="card vault-dep"');
  assert.ok(!table.some((t) => /class="filters"|class="card"/.test(t)), `표 카드 조상: ${table.join(' ')}`);
  assert.deepEqual(ancestorsOf(html, 'class="card vault-dep"'), ancestorsOf(html, 'data-filters').slice(0, -1));
});

test('AC65 AC29 (Q46): Edit vault 모달의 filters vault-edit 묶음은 두 입력 칸만 감싸고, 버튼 줄은 밖에 있다', () => {
  const body = vaultEditBody({ name: 'Hanwha Earn Vault', min: 10000 });
  for (const id of ['id="en"', 'id="em"']) {
    assert.ok(ancestorsOf(body, id).some((t) => t.includes('class="filters vault-edit"')), id);
  }
  for (const mark of ['class="mf"', 'id="vault-edit-submit"', 'data-modal="cancel"']) {
    assert.ok(!ancestorsOf(body, mark).some((t) => t.includes('vault-edit')), mark);
  }
});
