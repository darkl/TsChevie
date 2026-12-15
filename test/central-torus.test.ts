import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';
import {
  gspinInput,
  regularCentralizerOrder,
  verifyGSpinCase,
  verifySpinTorusCase,
} from './fixtures/verify-gspin-values.ts';
import { canonicalHalfPolynomial } from './fixtures/verify-symplectic-values.ts';

const fixture = readFixture(
  'gspin-values.json',
  new URL('./fixtures/oracles/gspin-values.json', import.meta.url),
);
const spin = readFixture(
  'spin-values.json',
  new URL('./fixtures/oracles/spin-values.json', import.meta.url),
);

it('distinguishes the SO, PSO and Spin connected-central-torus quotients integrally', () => {
  for (const rank of [4, 5, 6, 9]) {
    const standard = api.rootdatum('cso', 2 * rank).dual();
    const gpin = api.rootdatum('gpin', 2 * rank);
    const product = api.rootdatum('spin', 2 * rank).product(api.torus(1));
    const groups = [standard, gpin, product];
    let spinCenter = [2n, 2n];

    if (rank % 2 !== 0) {
      spinCenter = [4n];
    }

    const torsion = [[2n], [], spinCenter];

    for (const [i, group] of groups.entries()) {
      const quotient = api.derivedDatum(group.dual()).dual();
      expect(quotient.rank).toBe(rank);
      expect(quotient.rootLattice.quotient.torsion).toEqual(torsion[i]);
      expect(group.centralCocharacters.quotient.torsion).toEqual([]);
      expect(api.derivedDatum(group).rootLattice.quotient.torsion).toEqual(spinCenter);
    }

    expect(standard.centralCocharacters.rank).toBe(1);
    expect(gpin.centralCocharacters.rank).toBe(2);
    expect(product.centralCocharacters.rank).toBe(1);
  }
});

it('exposes named even GSpin data with the checked full paired lattices and graph action', () => {
  for (const entry of fixture.cases.filter(
    (record) => record.characteristic === 0 && !record.invertCenter,
  )) {
    let datum: api.RootDatum | api.RootDatumCoset = api.rootdatum('gspin', entry.dimension);

    if (entry.twisted) {
      datum = api.rootdatum('gspin-', entry.dimension);
    }

    let group = datum;

    if (datum instanceof api.RootDatumCoset) {
      group = datum.W;
      expect(datum.F).toEqual(entry.frobenius);
    }

    if (!(group instanceof api.RootDatum)) {
      throw new Error('Expected a GSpin root datum');
    }

    expect(group.simpleroots).toEqual(entry.simpleRoots);
    expect(group.simplecoroots).toEqual(entry.simpleCoroots);
  }

  expect(() => api.rootdatum('gspin', 9)).toThrow(/even dimension/);
});

it('checks complete split and twisted rank-four GSpin coefficients in both column modes', () => {
  for (const entry of fixture.cases.slice(0, 2)) {
    for (const kind of ['green', 'unipotent'] as const) {
      verifyGSpinCase(api, entry, kind);
    }
  }
});

it('retains the Spin quotient rather than fusing its classes to SO or PSO', () => {
  const entry = requiredFixture(
    spin.cases.find((record) => record.dimension === 8 && record.family === 'spin'),
  );
  verifySpinTorusCase(api, entry, 'green');
  verifySpinTorusCase(api, entry, 'unipotent');
});

it('preserves central inversion while regular centralizers change from 324 to 648 at q=3', () => {
  const plain = fixture.cases[0];
  const inverse = requiredFixture(fixture.cases.at(-1));
  const standard = gspinInput(api, plain);
  const inverted = gspinInput(api, inverse);
  expect(requiredFixture(inverted.coset).F[0]).toEqual(Array<number>(5).fill(-1));
  expect(requiredFixture(inverted.coset).phi.slice(0, 4)).toEqual([0, 1, 2, 3]);
  expect(requiredFixture(inverted.coset).order).toBe(2);
  expect(regularCentralizerOrder(api, standard.group, plain.frobenius, 3n)).toBe(324n);
  expect(regularCentralizerOrder(api, inverted.group, inverse.frobenius, 3n)).toBe(648n);

  for (const make of [api.greenTable, api.unipotentValues]) {
    const normal = make(api.unipotentClasses(standard.input, 3));
    const changed = make(api.unipotentClasses(inverted.input, 3));
    expect(changed.uc.group).toBe(inverted.group);
    expect(changed.uc.coset).toBe(inverted.coset);
    expect(changed.columnNames).toEqual(normal.columnNames);
    expect(changed.scalar.map((row) => row.map(canonicalHalfPolynomial))).toEqual(
      normal.scalar.map((row) => row.map(canonicalHalfPolynomial)),
    );
    expect(changed.cardClass.map(canonicalHalfPolynomial)).toEqual(
      normal.cardClass.map(canonicalHalfPolynomial),
    );
    const regular = changed.classes.flatMap(([c], j) => {
      if (changed.uc.classes[c].dimBu === 0) {
        return [j];
      }

      return [];
    });
    expect(regular).toHaveLength(2);
    const numeric = changed.specialize(3);
    expect(
      regular.map((j) => BigInt(inverse.specializations[0].groupOrder) / numeric.cardClass[j]),
    ).toEqual([648n, 648n]);
  }
});

it('keeps connected-center gpin controls equal to their PSO quotient', () => {
  for (const twisted of [false, true]) {
    let source: api.RootDatum | api.RootDatumCoset = api.rootdatum('gpin', 8);
    let quotient: api.RootDatum | api.RootDatumCoset = api.rootdatum('pso', 8);

    if (twisted) {
      source = api.rootdatum('gpin-', 8);
      quotient = api.rootdatum('pso-', 8);
    }

    for (const make of [api.greenTable, api.unipotentValues]) {
      const actual = make(source);
      const expected = make(quotient);
      expect(actual.scalar.map((row) => row.map(canonicalHalfPolynomial))).toEqual(
        expected.scalar.map((row) => row.map(canonicalHalfPolynomial)),
      );
      expect(actual.columnNames).toEqual(expected.columnNames);
      expect(actual.cardClass.map(canonicalHalfPolynomial)).toEqual(
        expected.cardClass.map(canonicalHalfPolynomial),
      );
    }
  }
});

it('preserves coupled lattices and the full Frobenius under paired ambient shears', () => {
  for (const entry of [fixture.cases[3], fixture.cases.at(-1)]) {
    const { group } = gspinInput(api, requiredFixture(entry));
    const roots = group.simpleroots.map((row) =>
      row.map((value, j) => {
        if (j === 0) {
          return value + 2 * row[1];
        }

        return value;
      }),
    );
    const coroots = group.simplecoroots.map((row) =>
      row.map((value, j) => {
        if (j === 1) {
          return value - 2 * row[0];
        }

        return value;
      }),
    );
    const action = requiredFixture(entry).frobenius.map((row: readonly number[]) =>
      row.map((value, j) => {
        if (j === 0) {
          return value + 2 * row[1];
        }

        return value;
      }),
    );
    // x' = x*S requires F' = S^-1*F*S, with S[1,0] = 2.
    action[1] = action[1].map((value: number, j: number) => value - 2 * action[0][j]);
    const changed = new api.RootDatum(roots, coroots);
    const coset = api.spets(changed, action);

    for (const [kind, make] of [
      ['green', api.greenTable],
      ['unipotent', api.unipotentValues],
    ] as const) {
      const table = make(coset);
      expect(table.uc.group).toBe(changed);
      expect(table.uc.coset).toBe(coset);
      expect(table.scalar.map((row) => row.map(canonicalHalfPolynomial))).toEqual(
        requiredFixture(entry)[kind],
      );
      expect(table.columnNames).toEqual(requiredFixture(entry).columnNames);
      expect(table.cardClass.map(canonicalHalfPolynomial)).toEqual(
        requiredFixture(entry).classSizes,
      );
    }
  }
});

it('transports both signs of the normalized twisted-D source through the central torus', () => {
  const extension = api.rootdatum('gspin-', 8);
  const table = api.unipotentValues(api.unipotentClasses(extension, 2));
  const quotient = api.unipotentValues(api.unipotentClasses(api.rootdatum('so-', 8), 2));
  expect(table.uc.coset).toBe(extension);
  expect(table.columnNames).toEqual(quotient.columnNames);
  expect(table.scalar).toEqual(quotient.scalar);
  for (const [label, sign] of [
    ['62(11)', 1],
    ['62(2)', -1],
  ] as const) {
    const column = table.columnNames.indexOf(label);
    expect(column).toBeGreaterThanOrEqual(0);
    expect(table.scalar[0][column]).toEqual(
      new api.RationalLaurentPolynomial(api.q.pow(2).mul(sign), 2),
    );
  }
});
