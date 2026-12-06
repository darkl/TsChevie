import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import { integralPolynomial } from './fixtures/FixtureTypes.ts';
import {
  verifySplitSOCase,
  verifySplitSOInventory,
  verifySplitSOLiterature,
} from './fixtures/verify-split-so-values.ts';

const fixture = readFixture(
  'split-so-values.json',
  new URL('./fixtures/oracles/split-so-values.json', import.meta.url),
);

it('pins full split SO tables and canonical exact coefficient conventions', () => {
  verifySplitSOInventory(api, fixture);
}, 60000);

it('rechecks repeated terms and rejects noncanonical fractions, half powers and imaginary coefficients', () => {
  const terms: Array<[number, [string, string]]> = [[0, ['1', '0']]] as const;
  const repeated = {
    ...fixture,
    cases: fixture.cases.map((entry) => ({
      ...entry,
      green: [[terms, terms]],
      unipotent: [[terms]],
      localGreen: [[terms]],
      localUnipotent: [[terms]],
    })),
  };

  verifySplitSOInventory(api, repeated);
  terms[0][1][0] = '2/2';
  expect(() => verifySplitSOInventory(api, repeated)).toThrow();

  terms[0][1][0] = '1';
  terms[0][0] = 1;
  expect(() => verifySplitSOInventory(api, repeated)).toThrow();

  terms[0][0] = 0;
  terms[0][1][1] = '1';
  expect(() => verifySplitSOInventory(api, repeated)).toThrow();
});

for (const entry of fixture.cases) {
  for (const kind of ['green', 'unipotent'] as const) {
    it(`SO${entry.dimension} p=${entry.characteristic}: complete ${kind} coefficients, both column bases and adjoint fusion`, () => {
      verifySplitSOCase(api, entry, kind);
    }, 600000);
  }
}

it('checks all 18 SO8 class sizes and the nonprincipal block against independent formulas', () => {
  verifySplitSOLiterature(api);
});

it('retains the unequal 3311 pair and fuses exactly five SO8 pairs in the adjoint group', () => {
  const entry = fixture.cases[0];
  const green = api.greenTable(api.rootdatum('so', 8));
  const values = api.unipotentValues(api.rootdatum('so', 8));
  const fibers = new Map<number, number[]>();

  for (const [i, j] of entry.adjointFusion.entries()) {
    fibers.set(j, [...(fibers.get(j) ?? []), i]);
  }

  const pairs = [...fibers.values()].filter((fiber) => fiber.length === 2);
  expect(pairs).toHaveLength(5);
  expect(pairs.map(([j]) => green.uc.classes[green.classes[j][0]].name).sort()).toEqual([
    '311111',
    '3221',
    '5111',
    '53',
    '71',
  ]);

  for (const [a, b] of pairs) {
    expect(values.scalar.map((row) => row[a].toJSON())).toEqual(
      values.scalar.map((row) => row[b].toJSON()),
    );
    expect(
      green.scalar
        .slice(13)
        .every((row) =>
          integralPolynomial(api, row[a]).equals(integralPolynomial(api, row[b]).neg()),
        ),
    ).toBe(true);
  }

  const unequal = green.classes.flatMap(([c], j) => {
    if (green.uc.classes[c].name === '3311') {
      return [j];
    }
    return [];
  });
  expect(unequal).toHaveLength(2);
  // Class sizes can have rational coefficients while taking integer values at odd q.
  expect(green.cardClass[unequal[0]].toJSON()).not.toEqual(green.cardClass[unequal[1]].toJSON());
  expect(entry.adjointFusion[unequal[0]]).not.toBe(entry.adjointFusion[unequal[1]]);
  expect(
    values.scalar.some(
      (row) =>
        !integralPolynomial(api, row[unequal[0]]).equals(integralPolynomial(api, row[unequal[1]])),
    ),
  ).toBe(true);
});

it('selects SO from its integral lattice and preserves values under ambient shears and identity cosets', () => {
  const group = api.rootdatum('so', 10);
  const shear = new api.RootDatum(
    group.simpleroots.map((row) => row.map((x, i) => (i === 1 ? x + 2 * row[0] : x))),
    group.simplecoroots.map((row) => row.map((x, i) => (i === 0 ? x - 2 * row[1] : x))),
  );
  const expected = api.greenTable(group);
  const values = api.unipotentValues(group);

  for (const input of [shear, api.spets(group)]) {
    const actual = api.greenTable(input);
    expect(actual.rowNames).toEqual(expected.rowNames);
    expect(actual.columnNames).toEqual(expected.columnNames);
    expect(actual.scalar.map((row) => row.map((p) => p.toJSON()))).toEqual(
      expected.scalar.map((row) => row.map((p) => p.toJSON())),
    );
    expect(api.unipotentValues(input).scalar.map((row) => row.map((p) => p.toJSON()))).toEqual(
      values.scalar.map((row) => row.map((p) => p.toJSON())),
    );
  }
});
