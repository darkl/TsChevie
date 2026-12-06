import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import {
  spinComponents,
  spinFaithfulFixed,
} from '../src/unipotent/classical/isogeny/SpinComponents.js';
import { typeDSpringerData } from '../src/unipotent/type-d/TypeDSpringer.js';
import { canonicalUnitaryPolynomial } from './fixtures/verify-unitary-values.ts';
import {
  verifySpinValueInventory,
  verifySpinValueCase,
  verifySpinComponent,
} from './fixtures/verify-spin-values.ts';

const fixture = readFixture('spin-values.json', new URL('./fixtures/oracles/spin-values.json', import.meta.url));

it('pins exact Spin values separately from raw source component discrepancies', () => {
  verifySpinValueInventory(fixture);
});

for (const entry of fixture.componentCases) {
  it(`checks exact Clifford component characters for rank ${entry.rank}, outer=${entry.outer}`, () => {
    verifySpinComponent(api, entry);
    const so = typeDSpringerData(entry.rank, 0, false);
    const c = so.classes.findIndex((c) => c.partition.join(',') === entry.partition.join(','));
    const actual = spinComponents(so, entry.rank, !entry.outer)[c];
    expect(actual.order).toBe(entry.order);
    expect(actual.classNames).toEqual(entry.classNames);
    expect(actual.characterNames).toEqual(entry.characterNames);
    expect(actual.classSizes).toEqual(entry.classSizes);
    expect(actual.retainedClasses).toEqual(entry.retained);
    expect(actual.activeCharacters).toEqual(entry.active);
    expect(actual.weights.map(String)).toEqual(entry.weights);
    expect(actual.characters.map((row) => row.map((x) => x.toCanonical(4)))).toEqual(
      entry.characters,
    );
  });
}

for (const entry of fixture.cases) {
  for (const kind of ['green', 'unipotent'] as const) {
    it(`${entry.family}${entry.dimension} q-branch=${entry.fieldBranch}: full exact ${kind} values and both column conventions`, () => {
      verifySpinValueCase(api, entry, kind);
    }, 600000);
  }
}

it('selects the actual Spin center action at large fields and in changed ambient bases', () => {
  const q = 3n ** 33n;

  for (const rank of [4, 5, 6, 7, 8, 9, 12]) {
    const group = api.rootdatum('spin', 2 * rank);
    const shear = new api.RootDatum(
      group.simpleroots.map((row) => row.map((x, i) => (i === 1 ? x + 2 * row[0] : x))),
      group.simplecoroots.map((row) => row.map((x, i) => (i === 0 ? x - 2 * row[1] : x))),
    );

    for (const datum of [group, shear]) {
      const permutation = Array.from({ length: rank }, (_, i) => (i < 2 ? 1 - i : i));
      const twist = api.spets(datum, permutation);

      for (const field of [3n, 5n, 9n, q]) {
        let split = true;
        let twisted = false;

        if (rank % 2 !== 0) {
          split = field % 4n === 1n;
          twisted = !split;
        }

        expect(spinFaithfulFixed(datum, undefined, field)).toBe(split);
        expect(spinFaithfulFixed(datum, twist, field)).toBe(twisted);
      }
    }
  }
});

it('preserves full value coefficients under paired integral lattice shears', () => {
  const group = api.rootdatum('spin', 10);
  const shear = new api.RootDatum(
    group.simpleroots.map((row) => row.map((x, i) => (i === 1 ? x + 2 * row[0] : x))),
    group.simplecoroots.map((row) => row.map((x, i) => (i === 0 ? x - 2 * row[1] : x))),
  );
  const twist = api.spets(shear, [1, 0, 2, 3, 4]);
  const entry = fixture.cases[0];
  const table = api.greenTable(twist, { exact: true, fieldSize: 3 });
  expect(
    table.scalar.map((row) => row.map((p) => canonicalUnitaryPolynomial(api, p, entry))),
  ).toEqual(entry.green);
  expect(table.columnNames).toEqual(entry.columnNames);
});

it('keeps symbolic central branches and exact Green scalar modes explicit', () => {
  const group = api.rootdatum('spin-', 10);
  const exact = api.greenTable(group, { exact: true, fieldSize: 3 });
  expect(() => exact.specialize(9)).toThrow(/different Spin central-character branch/);
  expect(() => exact.specialize(4)).toThrow(/odd characteristic/);
  expect(() => api.greenTable(group, { fieldSize: 3 })).toThrow(/exact: true/);
  expect(() => api.greenTable(group, { squareRoots: true, fieldSize: 3 })).toThrow(/exact: true/);
  expect(api.unipotentValues(group, 3).columnNames).toEqual(exact.columnNames);
});
