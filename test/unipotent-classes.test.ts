import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { verifyClassCase, verifyClassInventory } from './fixtures/verify-classes.ts';
const fixture = readFixture('unipotent-classes.json', new URL('./fixtures/oracles/unipotent-classes.json', import.meta.url));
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
it('keeps type A and symplectic scalar requirements explicit for class records', () => {
  const uc = api.unipotentClasses(api.rootdatum('sl', 4), 3);
  expect(() => api.greenTable(uc)).toThrow(/exact/);
  expect(api.unipotentValues(uc, 3).columnNames).toHaveLength(7);
  expect(uc.classes.at(-1)?.componentGroupOrder).toBe(4);
  expect(() => api.cyclotomicGreenTable(uc)).toThrow(/exact/);

  const sp = api.unipotentClasses(api.rootdatum('sp', 4), 3);
  expect(() => api.greenTable(sp)).toThrow(/squareRoots/);
  expect(() => api.cyclotomicGreenTable(sp)).toThrow(/squareRoots/);
  expect(api.unipotentValues(sp, 3).scalar).toHaveLength(6);
  expect(api.greenTable(api.unipotentClasses(api.rootdatum('sp', 6), 2)).uc.characteristic).toBe(2);
});
