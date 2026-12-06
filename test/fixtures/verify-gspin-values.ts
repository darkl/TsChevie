import assert from 'node:assert/strict';
import type { Matrix, RootDatum, RootDatumCoset } from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture, requiredFixture } from './FixtureIO.ts';
import type { HalfPolynomial, RootFrame, ValueKind } from './FixtureTypes.ts';
import { localValueKey } from './FixtureTypes.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { verifyRecomposition } from './verify-even-twisted-d-values.ts';
import { localColumns as spinLocalColumns } from './verify-spin-values.ts';
import { canonicalHalfPolynomial, localColumns } from './verify-symplectic-values.ts';
import { canonicalUnitaryPolynomial } from './verify-unitary-values.ts';
import { forkRevision, forkUrl } from './verify.ts';

/** Standard even GSpin: dual CSO paired lattices, with the recorded ambient action. */
export function gspinInput(
  api: FixtureAPI,
  entry: OracleFixtureMap['gspin-values.json']['cases'][number],
): RootFrame {
  const group = api.rootdatum('cso', entry.dimension).dual();
  let input: RootDatum | RootDatumCoset = group;
  let coset;

  if (entry.twisted || entry.invertCenter) {
    coset = api.spets(group, entry.frobenius);
    input = coset;
  }

  return { group, input, coset };
}

/** Pin the full source inventory, including the even twisted-D oracle gap. */
export function verifyGSpinInventory(fixture: OracleFixtureMap['gspin-values.json']) {
  assert.equal(fixture.schema, 'chevie-gspin-values-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-half-laurent-v1');
  assert.equal(fixture.fieldSizeRelation, 'q=v^2');
  assert.deepEqual(fixture.coefficientBasis, ['1', 'zeta3']);
  assert.deepEqual(
    fixture.cases.map((entry) => [
      entry.dimension,
      entry.characteristic,
      entry.twisted,
      entry.invertCenter,
    ]),
    [
      [8, 0, false, false],
      [8, 0, true, false],
      [10, 0, false, false],
      [10, 0, true, false],
      [12, 0, false, false],
      [12, 0, true, false],
      [8, 2, false, false],
      [8, 2, true, false],
      [8, 0, false, true],
    ],
  );

  for (const entry of fixture.cases) {
    const keys: ('green' | 'localGreen' | 'unipotent' | 'localUnipotent')[] = [
      'green',
      'localGreen',
    ];

    if (entry.characteristic === 2 && entry.twisted) {
      assert.deepEqual(
        entry.unipotentErrors,
        Array<string>(2).fill('unipotent values for 2D require odd characteristic'),
      );
      assert.equal(entry.unipotent, undefined);
    } else {
      keys.push('unipotent', 'localUnipotent');
    }

    for (const polynomial of entry.classSizes) {
      assert.deepEqual(polynomial, canonicalHalfPolynomial(polynomial));
      assert(
        polynomial.every(([exponent, , imaginary]) => exponent % 2 === 0 && imaginary === '0'),
      );
    }
    for (const key of keys) {
      const polynomials = requiredFixture(entry[key]).flat();

      for (const polynomial of polynomials) {
        assert.deepEqual(polynomial, canonicalHalfPolynomial(polynomial));
        assert(
          polynomial.every(([exponent, , imaginary]) => exponent % 2 === 0 && imaginary === '0'),
        );
      }
    }
  }
}

/** Full public values and component-character inversion against both Julia column modes. */
export function verifyGSpinCase(
  api: FixtureAPI,
  entry: OracleFixtureMap['gspin-values.json']['cases'][number],
  kind: ValueKind,
) {
  assert(entry[kind], 'This API requires an independently verified value fixture');
  const { group, input, coset } = gspinInput(api, entry);
  assert.deepEqual(group.simpleroots, entry.simpleRoots);
  assert.deepEqual(group.simplecoroots, entry.simpleCoroots);
  const uc = api.unipotentClasses(input, entry.characteristic);
  assert.equal(uc.group, group);
  assert.equal(uc.coset, coset);
  assert.deepEqual(
    uc.classes.map((c) => c.name),
    entry.geometricClasses.map((c) => c.name),
  );
  assert.deepEqual(
    uc.classes.map((c) => c.componentGroupOrder),
    entry.geometricClasses.map((c) => c.componentOrder),
  );
  assert.deepEqual(
    uc.classes.map((c) => c.partition),
    entry.geometricClasses.map((c) => c.partition),
  );
  assert.deepEqual(
    uc.classes.map((c) => c.dimBu),
    entry.geometricClasses.map((c) => c.dimBu),
  );
  let make: FixtureAPI['greenTable'] | FixtureAPI['unipotentValues'] = api.greenTable;

  if (kind === 'unipotent') {
    make = api.unipotentValues;
  }

  const table = make(uc);
  assert.equal(table.uc, uc);
  assert.deepEqual(table.rowNames, entry[`${kind}RowNames` as const]);
  assert.deepEqual(table.columnNames, entry.columnNames);
  assert.deepEqual(table.classes, entry.rationalClasses);
  assert.deepEqual(
    table.scalar.map((row) => row.map(canonicalHalfPolynomial)),
    entry[kind],
  );
  const localKey = localValueKey(kind);
  assert.deepEqual(localColumns(api, table, entry), entry[localKey]);
  assert.deepEqual(table.cardClass.map(canonicalHalfPolynomial), entry.classSizes);

  if (kind === 'green') {
    assert.deepEqual(table.rowBipartitions, entry.rowBipartitions);
    assert.deepEqual(
      table.rowDegeneracies ?? table.rowNames.map(() => null),
      entry.rowDegeneracies,
    );
  } else {
    assert.deepEqual(
      requiredFixture(table.rowSymbols).map((s) => s.toJSON()),
      entry.unipotentSymbols,
    );
    assert.deepEqual(
      requiredFixture(table.rowSymbols).map((s) => s.degeneracy ?? null),
      entry.symbolDegeneracies,
    );
  }

  let numericEntries = 0;

  for (const sample of entry.specializations) {
    const q = BigInt(sample.fieldSize);
    const numeric = make(uc, q);
    assert.deepEqual(numeric, table.specialize(q));
    assert.deepEqual(numeric.cardClass.map(String), sample.classSizes);
    const regularColumns = entry.rationalClasses.flatMap(([c], j) => {
      if (entry.geometricClasses[c].dimBu === 0) {
        return [j];
      }

      return [];
    });
    assert.deepEqual(
      regularColumns.map((j) => String(BigInt(sample.groupOrder) / numeric.cardClass[j])),
      sample.regularCentralizers,
    );
    numericEntries += numeric.scalar.length * numeric.columnNames.length;
  }

  return {
    polynomials:
      requiredFixture(entry[kind]).flat().length +
      requiredFixture(entry[localKey]).flat().length +
      entry.classSizes.length,
    coefficients: [
      ...requiredFixture(entry[kind]).flat(),
      ...requiredFixture(entry[localKey]).flat(),
      ...entry.classSizes,
    ].reduce((n, polynomial) => n + polynomial.length, 0),
    numericEntries,
  };
}

/** Spin × Gm uses a direct-product lattice, retaining the complete Spin quotient. */
export function spinTorusInput(
  api: FixtureAPI,
  entry: Pick<OracleFixtureMap['spin-values.json']['cases'][number], 'dimension' | 'family'>,
): RootFrame {
  const spin = api.rootdatum('spin', entry.dimension);
  const group = spin.product(api.torus(1));
  let input: RootDatum | RootDatumCoset = group;
  let coset;

  if (entry.family.endsWith('-')) {
    const action = api.rootdatum('spin-', entry.dimension).F;
    const F = Array.from({ length: group.rank }, (_, i) =>
      Array.from({ length: group.rank }, (_, j) => {
        if (i < spin.rank && j < spin.rank) {
          return action[i][j];
        }

        return Number(i === j);
      }),
    );
    coset = api.spets(group, F);
    input = coset;
  }

  return { group, input, coset };
}

/** Compare direct-product inputs to the corrected exact Spin component-coset oracle. */
export function verifySpinTorusCase(
  api: FixtureAPI,
  entry: OracleFixtureMap['spin-values.json']['cases'][number],
  kind: ValueKind,
) {
  const { group, input, coset } = spinTorusInput(api, entry);
  const uc = api.unipotentClasses(input);
  assert.equal(uc.group, group);
  assert.equal(uc.coset, coset);
  assert.deepEqual(
    uc.classes.map((c) => c.componentGroupOrder),
    entry.geometricClasses.map((c) => c.componentOrder),
  );
  assert.deepEqual(
    uc.classes.map((c) => c.partition),
    entry.geometricClasses.map((c) => c.partition),
  );
  assert.deepEqual(
    uc.classes.map((c) => c.dimBu),
    entry.geometricClasses.map((c) => c.dimBu),
  );
  let make: FixtureAPI['greenTable'] | FixtureAPI['unipotentValues'] = api.greenTable;

  if (kind === 'unipotent') {
    make = api.unipotentValues;
  }

  const table = make(uc, { exact: true, fieldSize: entry.fieldBranch });
  const canonical = (value: HalfPolynomial) => canonicalUnitaryPolynomial(api, value, entry);
  assert.equal(table.uc, uc);
  assert.deepEqual(table.rowNames, entry[`${kind}RowNames` as const]);
  assert.deepEqual(table.columnNames, entry.columnNames);
  assert.deepEqual(table.classes, entry.rationalClasses);
  assert.deepEqual(
    table.scalar.map((row) => row.map(canonical)),
    entry[kind],
  );
  const localKey = localValueKey(kind);
  assert.deepEqual(spinLocalColumns(api, table, entry), entry[localKey]);
  assert.deepEqual(table.cardClass.map(canonical), entry.classSizes);

  return {
    polynomials:
      requiredFixture(entry[kind]).flat().length +
      requiredFixture(entry[localKey]).flat().length +
      entry.classSizes.length,
    coefficients: [
      ...requiredFixture(entry[kind]).flat(),
      ...requiredFixture(entry[localKey]).flat(),
      ...entry.classSizes,
    ].reduce((n, polynomial) => n + polynomial.length, 0),
  };
}

/** In good odd characteristic a regular centralizer has order q^rank times |Z(G)^F|. */
export function regularCentralizerOrder(api: FixtureAPI, group: RootDatum, F: Matrix, q: bigint) {
  const differences = F.map((row, i) =>
    row.map((value, j) => Number(BigInt(value) * q - BigInt(i === j))),
  );
  const quotient = new api.IntegerLattice([...group.simpleroots, ...differences], group.rank)
    .quotient;
  assert.equal(quotient.freeRank, 0);
  return (
    q ** BigInt(group.semisimpleRank) *
    quotient.torsion.reduce((product, factor) => product * factor, 1n)
  );
}

/** Independent even 2D4 values descend through the same connected GSpin kernel. */
export function verifyEvenTwistedGSpinCase(
  api: FixtureAPI,
  green: OracleFixtureMap['gspin-values.json']['cases'][number],
  expected: OracleFixtureMap['even-twisted-d-values.json']['cases'][number],
) {
  const { group, input, coset } = gspinInput(api, green);
  const uc = api.unipotentClasses(input, 2);
  const table = api.unipotentValues(uc);
  assert.equal(uc.group, group);
  assert.equal(uc.coset, coset);
  assert.deepEqual(table.rowNames, expected.unipotentRowNames);
  assert.deepEqual(table.columnNames, expected.columnNames);
  assert.deepEqual(table.classes, expected.rationalClasses);
  const rational = table.scalar.map((row) => row.map(canonicalHalfPolynomial));
  const local = localColumns(api, table, green);
  assert.deepEqual(rational, expected.unipotent);
  assert.deepEqual(local, expected.localUnipotent);
  assert.deepEqual(table.cardClass.map(canonicalHalfPolynomial), green.classSizes);
  verifyRecomposition(expected, green, rational, local);

  for (const q of [2n, 4n, 8n]) {
    assert.deepEqual(api.unipotentValues(uc, q), table.specialize(q));
  }

  return {
    polynomials: expected.unipotent.flat().length + expected.localUnipotent.flat().length,
    coefficients: [...expected.unipotent.flat(), ...expected.localUnipotent.flat()].reduce(
      (n, polynomial) => n + polynomial.length,
      0,
    ),
  };
}

/** Complete installed GSpin sweep; the even twisted value row uses the independent oracle. */
export function verifyGSpinFixtures(api: FixtureAPI) {
  const fixture = readFixture(
    'gspin-values.json',
    new URL('./oracles/gspin-values.json', import.meta.url),
  );
  const independent = readFixture(
    'even-twisted-d-values.json',
    new URL('./oracles/even-twisted-d-values.json', import.meta.url),
  );
  verifyGSpinInventory(fixture);
  const counts = { cases: 0, polynomials: 0, coefficients: 0 };

  for (const entry of fixture.cases) {
    for (const kind of ['green', 'unipotent'] as const) {
      let result;

      if (entry[kind] === undefined) {
        result = verifyEvenTwistedGSpinCase(api, entry, independent.cases[0]);
      } else {
        result = verifyGSpinCase(api, entry, kind);
      }

      counts.cases++;
      counts.polynomials += result.polynomials;
      counts.coefficients += result.coefficients;
    }
  }

  return counts;
}

/** Complete installed direct-product sweep against all corrected Spin value fixtures. */
export function verifySpinTorusFixtures(api: FixtureAPI) {
  const fixture = readFixture(
    'spin-values.json',
    new URL('./oracles/spin-values.json', import.meta.url),
  );
  const counts = { cases: 0, polynomials: 0, coefficients: 0 };

  for (const entry of fixture.cases) {
    for (const kind of ['green', 'unipotent'] as const) {
      const result = verifySpinTorusCase(api, entry, kind);
      counts.cases++;
      counts.polynomials += result.polynomials;
      counts.coefficients += result.coefficients;
    }
  }

  return counts;
}
