// MKT-006 검증(보강 차수 1) E2E. AC50(R2) 배치를 실제 화면 위치로 본다: Gate type · Name 그리드 아래에 주소 줄,
// 그 아래에 명단 기준 안내(EX1-4), Vault 안내(Vault일 때, EX1-5), 버튼 줄이 차례로 온다. 폭 1280px과 400px에서 유형마다 확인한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { openApp, type App, type OpenOptions } from './helpers.ts';

async function withApp(opts: OpenOptions, fn: (app: App) => Promise<void>): Promise<void> {
  const app = await openApp(opts);
  // tsx가 page.evaluate 함수 안의 화살표 함수에 붙이는 __name 도우미를 브라우저에 둔다.
  const shim = 'globalThis.__name = globalThis.__name || ((f) => f);';
  await app.page.addInitScript(shim);
  await app.page.evaluate(shim);
  try {
    await fn(app);
  } finally {
    await app.close();
  }
}

const GATES = '/markets?tab=Gates';

for (const width of [1280, 400] as const) {
  test(`AC50 R2 EX1: 폭 ${width}px에서 그리드 → 주소 줄 → 명단 기준 안내 → (Vault 안내) → 버튼 줄이 위에서 아래로 놓이고 서로 안에 들어가지 않는다`, async () => {
    await withApp({ hash: GATES, width }, async ({ page, errors }) => {
      await page.locator('#gate-register').click();
      await page.waitForSelector('#rg-kind');
      for (const k of ['Enter', 'Vault', 'Liquidator']) {
        await page.locator('#rg-kind').selectOption(k);
        const r = await page.evaluate(() => {
          const m = document.querySelector('#modal-root .modal') as HTMLElement;
          const fields = m.querySelector('.rg-fields') as HTMLElement;
          const row = m.querySelector('div.rg-addr') as HTMLElement;
          const basis = m.querySelector('.rg-basis') as HTMLElement;
          const vault = m.querySelector('#rg-vault') as HTMLElement;
          const foot = m.querySelector('#rg-foot') as HTMLElement;
          const box = (e: Element | null): DOMRect => (e as HTMLElement).getBoundingClientRect();
          const kindF = box(document.getElementById('rg-kind')?.closest('.f') ?? null);
          const nameF = box(document.getElementById('rg-name')?.closest('.f') ?? null);
          const rowR = box(row);
          const basisR = box(basis);
          const footR = box(foot);
          const vaultShown = vault.textContent !== '';
          const vaultR = box(vault);
          return {
            rowInFields: fields.contains(row),
            basisInRow: row.contains(basis),
            vaultInRow: row.contains(vault),
            footInRow: row.contains(foot),
            footInFields: fields.contains(foot),
            fieldsBottom: Math.max(kindF.bottom, nameF.bottom),
            rowTop: rowR.top,
            rowBottom: rowR.bottom,
            basisTop: basisR.top,
            basisBottom: basisR.bottom,
            vaultShown,
            vaultTop: vaultR.top,
            vaultBottom: vaultR.bottom,
            footTop: footR.top,
            vaultText: vault.textContent ?? '',
          };
        });
        const at = `${width}px ${k} ${JSON.stringify(r)}`;
        assert.equal(r.rowInFields, false, at);
        assert.equal(r.basisInRow || r.vaultInRow || r.footInRow || r.footInFields, false, at);
        assert.ok(r.rowTop >= r.fieldsBottom - 0.5, `주소 줄은 유형 · 이름 칸 아래: ${at}`);
        assert.ok(r.basisTop >= r.rowBottom - 0.5, `명단 기준 안내는 주소 줄 아래: ${at}`);
        if (k === 'Vault') {
          assert.ok(r.vaultShown && r.vaultText.startsWith('After approval, send the contract address'), at);
          assert.ok(r.vaultTop >= r.basisBottom - 0.5, `Vault 안내는 명단 기준 안내 아래: ${at}`);
          assert.ok(r.footTop >= r.vaultBottom - 0.5, `버튼 줄은 Vault 안내 아래: ${at}`);
        } else {
          assert.equal(r.vaultShown, false, at);
          assert.ok(r.footTop >= r.basisBottom - 0.5, `버튼 줄은 명단 기준 안내 아래: ${at}`);
        }
      }
      assert.deepEqual(errors, []);
    });
  });
}
