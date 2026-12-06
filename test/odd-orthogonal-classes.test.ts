import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import { verifyOrthogonalCase, verifyOrthogonalInventory } from './fixtures/verify-orthogonal.ts';
const fixture = readFixture(
  'odd-orthogonal-classes.json',
  new URL('./fixtures/oracles/odd-orthogonal-classes.json', import.meta.url),
);
it('retains the complete odd-characteristic oracle matrix', () =>
  verifyOrthogonalInventory(fixture));
for (const c of fixture.cases) {
  it(`odd classes ${c.family}${c.dimension} p=${c.characteristic} q=${c.fieldSize}`, () =>
    verifyOrthogonalCase(api, c));
}

it('uses split SO class records directly for value tables', () => {
  const uc = api.unipotentClasses(api.rootdatum('so', 10), 3);
  expect(api.greenTable(uc).uc).toBe(uc);
  expect(api.greenTable(uc).columnNames).toHaveLength(28);
  expect(api.unipotentValues(uc).columnNames).toEqual(uc.rationalClassNames);
});
