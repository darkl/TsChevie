import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import * as icc from '../src/unipotent/green/ICCTable.js';
import * as signed from '../src/unipotent/classical/characters/SignedCharacters.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import {
  verifyClassicalFieldCase,
  verifyClassicalFieldInventory,
} from './fixtures/verify-classical-fields.ts';

const fixture = readFixture(
  'classical-field-metadata.json',
  new URL('./fixtures/oracles/classical-field-metadata.json', import.meta.url),
);
it('pins full geometric and finite-field metadata with separate class and character indices', () =>
  verifyClassicalFieldInventory(fixture));

for (const entry of fixture.cases) {
  for (const kind of ['rational', 'springer'] as const) {
    it(`${entry.family}${entry.dimension} p=${entry.characteristic}: exact ${kind} field metadata`, () => {
      const solve = vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
        throw new Error('Green blocked');
      });
      const factor = vi.spyOn(icc, 'exactICCSeriesData').mockImplementation(() => {
        throw new Error('ICC blocked');
      });
      const weyl = vi.spyOn(signed, 'signedCharacterData').mockImplementation(() => {
        throw new Error('Weyl table blocked');
      });

      try {
        verifyClassicalFieldCase(api, entry, kind);
      } finally {
        solve.mockRestore();
        factor.mockRestore();
        weyl.mockRestore();
      }
    });
  }
}

it('validates prime powers and keeps generic odd and characteristic-two records separate', () => {
  for (const group of [api.rootdatum('sp', 6), api.rootdatum('so', 8), api.rootdatum('pso', 8)]) {
    const odd = api.unipotentClasses(group);
    const even = api.unipotentClasses(group, 2);

    for (const query of [
      (uc: api.UnipotentClasses, q: number) => uc.springerSeriesAt(q),
      (uc: api.UnipotentClasses, q: number) => uc.rationalClassesAt(q),
      (uc: api.UnipotentClasses, q: number) => uc.rationalClassNamesAt(q),
      (uc: api.UnipotentClasses, q: number) => uc.rationalClassCounts(q),
    ]) {
      expect(() => query(odd, 4)).toThrow(/characteristic-two class data/);
      expect(() => query(even, 3)).toThrow(/characteristic/);
      expect(() => query(odd, 6)).toThrow(/prime power/);
      expect(() => query(odd, 1)).toThrow(/prime power/);
    }

    expect(() => api.unipotentClasses(group, 3).springerSeriesAt(5)).toThrow(/characteristic/);
  }
});

it('keeps characteristic-two triality separate from the deferred order-two field API', () => {
  const triality = api.unipotentClasses(api.rootdatum('3D4'), 2);
  expect(triality.rationalClassNamesAt(4)).toHaveLength(8);
  expect(triality.springerSeriesAt(4).map((s) => s.localSystems.length)).toEqual([7, 1]);
  const twisted = api.unipotentClasses(api.rootdatum('so-', 8), 2);
  expect(() => twisted.springerSeriesAt(4)).toThrow(/verified in odd characteristic/);
  expect(() => twisted.rationalClassCounts(4)).toThrow(/verified in odd characteristic/);
});
