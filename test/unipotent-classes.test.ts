import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { verifyClassCase, verifyClassInventory } from './fixtures/verify-classes.mjs';
const fixture = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/unipotent-classes.json', import.meta.url), 'utf8'),
);
it('retains the complete pinned geometric-class inventory', () => verifyClassInventory(fixture));
for (const e of fixture.cases)
  it(`geometric classes ${e.family}${e.parameters.join('/')} p=${e.characteristic}`, () =>
    verifyClassCase(api, e));
it('distinguishes symplectic component groups before requesting value tables', () => {
  const orders = (name: 'sp' | 'psp' | 'csp') =>
    api.unipotentClasses(api.rootdatum(name, 4)).classes.map((c) => c.componentGroupOrder);
  expect(orders('sp')).toEqual([2, 1, 2, 2]);
  expect(orders('psp')).toEqual([2, 1, 1, 1]);
  expect(orders('csp')).toEqual([2, 1, 1, 1]);
});
it('removes only the characteristic-primary part of type A component groups', () => {
  const G = api.rootdatum('sl', 6);
  const regular = (p: number) => api.unipotentClasses(G, p).classes.at(-1)!.componentGroupOrder;
  expect([regular(0), regular(2), regular(3), regular(5)]).toEqual([6, 3, 2, 6]);
});
it('keeps value-table limitations explicit for newly supported class records', () => {
  for (const G of [api.rootdatum('sl', 4), api.rootdatum('so', 8)]) {
    const uc = api.unipotentClasses(G, 3);
    expect(() => api.greenTable(uc)).toThrow(/connected center/);
    expect(() => api.unipotentValues(uc, 3)).toThrow(/connected center/);
    expect(() => api.cyclotomicGreenTable(uc)).toThrow(/connected center/);
  }
  const sp = api.unipotentClasses(api.rootdatum('sp', 4), 3);
  expect(() => api.greenTable(sp)).toThrow(/squareRoots/);
  expect(() => api.cyclotomicGreenTable(sp)).toThrow(/squareRoots/);
  expect(api.unipotentValues(sp, 3).scalar).toHaveLength(6);
  expect(() => api.greenTable(api.unipotentClasses(api.rootdatum('sp', 6), 2))).toThrow(
    /odd characteristic/,
  );
});
