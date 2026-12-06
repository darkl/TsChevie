import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import * as icc from '../src/unipotent/green/ICCTable.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import {
  verifyTorusICC,
  verifyTorusMetadata,
  verifyTorusTableInventory,
  verifyTorusValues,
} from './fixtures/verify-torus-tables.ts';

const fixture = readFixture(
  'torus-tables.json',
  new URL('./fixtures/oracles/torus-tables.json', import.meta.url),
);
it('pins exact torus and whole-product oracles with literal component and class conventions', () =>
  verifyTorusTableInventory(api, fixture));

for (const entry of fixture.cases) {
  for (const kind of ['green', 'unipotent'] as const) {
    it(`${entry.name} p=${entry.characteristic}: complete ${kind} coefficients in both column modes`, () =>
      verifyTorusValues(api, entry, kind));
  }

  it(`${entry.name} p=${entry.characteristic}: exact ICC factors and indices`, () =>
    verifyTorusICC(api, entry));
  it(`${entry.name} p=${entry.characteristic}: pure class and Springer metadata`, () => {
    const solve = vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
      throw new Error('Green blocked');
    });
    const factor = vi.spyOn(icc, 'exactICCSeriesData').mockImplementation(() => {
      throw new Error('ICC blocked');
    });

    try {
      verifyTorusMetadata(api, entry);
    } finally {
      solve.mockRestore();
      factor.mockRestore();
    }
  });
}

it('retains rational, square-root and exact scalar contracts at finite fields in every characteristic', () => {
  for (const input of [
    api.torus(0),
    api.rootdatum('gl', 1),
    api.rootdatum('u', 1),
    api.torus(9),
    api.torus([
      [0, -1],
      [1, 1],
    ]),
  ]) {
    for (const q of [2, 3, 4, 9, 49]) {
      expect(
        api.greenTable(input, { squareRoots: true }).specialize(q).scalar[0][0].toBigInt(),
      ).toBe(1n);
    }

    for (const make of [api.greenTable, api.unipotentValues]) {
      const table = make(input);
      expect(table.rowNames).toEqual(['Id']);
      expect(table.columnNames).toEqual(['1']);
      expect(table.scalar[0][0].toJSON()).toEqual({ coefficients: ['1'], valuation: 0 });

      for (const q of [2, 3, 4, 9, 49]) {
        expect(make(input, q).scalar).toEqual([[1n]]);
        expect(table.specialize(q).cardClass).toEqual([1n]);
        expect(make(input, { exact: true }).specialize(q).scalar[0][0].toBigInt()).toBe(1n);
      }

      const fixed = make(api.unipotentClasses(input, 3));
      expect(() => fixed.specialize(4)).toThrow(/characteristic/);
      expect(() => fixed.specialize(6)).toThrow(/prime power/);
    }
  }
});
