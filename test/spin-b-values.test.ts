import {requiredFixture} from './fixtures/FixtureIO.ts';
import type { OracleFixtureMap } from './fixtures/OracleFixtureTypes.ts';
import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { canonicalUnitaryPolynomial } from './fixtures/verify-unitary-values.ts';
import * as api from '../src/index.js';
import {
  verifySpinBValueInventory,
  verifySpinBValueCase,
} from './fixtures/verify-spin-b-values.ts';

const fixture = readFixture('spin-b-values.json', new URL('./fixtures/oracles/spin-b-values.json', import.meta.url));

it('pins full exact Spin B matrices and the separate five-odd-block oracle gap', () => {
  verifySpinBValueInventory(fixture);
});

for (const entry of fixture.cases) {
  for (const kind of ['green', 'unipotent'] as const) {
    it(`Spin${entry.dimension} p=${entry.characteristic}: complete exact ${kind}, labels and both column conventions`, () => {
      verifySpinBValueCase(api, entry, kind);
    }, 600000);
  }
}

it('preserves rational unipotent callers and the real square-root Green option', () => {
  const group = api.rootdatum('spin', 11);
  const entry = requiredFixture(fixture.cases.find((entry) => entry.dimension === 11));
  const exact = api.greenTable(group, { exact: true });
  const real = api.greenTable(group, { squareRoots: true });
  expect(
    real.scalar.map((row) => row.map((p) => canonicalUnitaryPolynomial(api, p, entry))),
  ).toEqual(entry.green);
  expect(() => api.greenTable(group)).toThrow(/exact: true/);
  expect(() => exact.specialize(4)).toThrow(/odd characteristic/);
  expect(
    api
      .unipotentValues(group)
      .scalar.map((row) => row.map((p) => canonicalUnitaryPolynomial(api, p, entry))),
  ).toEqual(entry.unipotent);

  for (const q of [3, 5, 27]) {
    const numeric = api.greenTable(group, q, { exact: true });
    const realNumeric = api.greenTable(group, q, { squareRoots: true });

    for (const [i, row] of exact.scalar.entries()) {
      for (const [j, p] of row.entries()) {
        expect(numeric.scalar[i][j].toJSON()).toEqual(p.evaluate(q).toJSON());
        const radical = realNumeric.scalar[i][j];
        const embedded = new api.CyclotomicRadicalValue(radical.a, radical.b, radical.radicand);
        expect(embedded.toJSON()).toEqual(p.evaluate(q).toJSON());
      }
    }
  }
}, 600000);

it('keeps Spin B coefficients invariant under paired integral ambient shears', () => {
  const group = api.rootdatum('spin', 9);
  const shear = new api.RootDatum(
    group.simpleroots.map((row) => row.map((x, i) => (i === 1 ? x + 2 * row[0] : x))),
    group.simplecoroots.map((row) => row.map((x, i) => (i === 0 ? x - 2 * row[1] : x))),
  );
  const entry = requiredFixture(fixture.cases.find((entry) => entry.dimension === 9));
  const table = api.greenTable(shear, { exact: true, fieldSize: 3n ** 33n });
  expect(
    table.scalar.map((row) => row.map((p) => canonicalUnitaryPolynomial(api, p, entry))),
  ).toEqual(entry.green);
  expect(table.columnNames).toEqual(entry.columnNames);
});

it('retains the checked Spin3/SL2 boundary and half-spin table dispatch', () => {
  const spin = api.rootdatum('spin', 3);
  const sl = api.rootdatum('sl', 2);
  expect(api.greenTable(spin, { exact: true })).toMatchObject({
    scalar: api.greenTable(sl, { exact: true }).scalar,
    rowNames: api.greenTable(sl, { exact: true }).rowNames,
    columnNames: api.greenTable(sl, { exact: true }).columnNames,
  });
  expect(api.unipotentValues(spin).scalar).toEqual(api.unipotentValues(sl).scalar);
  expect(api.greenTable(api.rootdatum('halfspin', 8), { exact: true }).scalar.length).toBe(18);
  expect(api.unipotentValues(api.rootdatum('halfspin', 8)).scalar.length).toBe(14);
});
