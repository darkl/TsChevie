import assert from 'node:assert/strict';
import type { CyclotomicRadicalValue } from '../../src/index.js';
import { canonicalPolynomial } from './canonical.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture, requiredFixture } from './FixtureIO.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { f4ComponentCoefficient } from './verify-f4-bad-class-metadata.ts';
import { f4GreenInput, verifyF4ICCSeries } from './verify-f4-green-icc.ts';
import { forkRevision, forkUrl } from './verify.ts';

/** Same canonical sparse q powers and exact two-coordinate power basis on both sides. */
export function canonicalF4Exact(
  value: import('../../src/index.js').CyclotomicHalfPolynomial,
  order: number | 3 | 4,
) {
  return canonicalPolynomial(
    value.toCanonical(order).map(([exponent, coordinates]) => {
      assert(exponent % 2 === 0, 'F4 has integral q exponents');
      assert.equal(coordinates.length, 2);
      return [exponent / 2, requiredFixture(coordinates[0]), requiredFixture(coordinates[1])] as [
        number,
        string,
        string,
      ];
    }),
  );
}

export function verifyF4BadGreenInventory(fixture: OracleFixtureMap['f4-bad-green-icc.json']) {
  assert.equal(fixture.schema, 'chevie-f4-bad-green-icc-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-cyclotomic-laurent-v1');
  assert.equal(
    fixture.sourceOverlay.sha256,
    'c8c1a3fe1406bf73c625729df5473f3493b2b228b24f9b7d4e010aeed256e678',
  );
  const cases = [];
  for (const p of [3, 2]) {
    for (const [frame, permutation] of [
      ['adjoint', [0, 1, 2, 3]],
      ['adjoint', [3, 1, 0, 2]],
      ['adjoint', [3, 2, 1, 0]],
      ['simply-connected', [0, 1, 2, 3]],
      ['central-torus', [1, 0, 3, 2]],
      ['shear', [2, 0, 3, 1]],
    ] as const) {
      cases.push(`${frame}:${permutation}:${p}`);
    }
  }
  assert.deepEqual(
    fixture.cases.map((c) => `${c.frame}:${c.permutation}:${c.characteristic}`),
    cases,
  );
  for (const c of fixture.cases) {
    let order = 3;
    let count = 28;
    let blocks = [25, 1, 1, 1];
    let modulus: string[] = ['1', '1', '1'];
    if (c.characteristic === 2) {
      order = 4;
      count = 35;
      blocks = [25, 1, 5, 1, 1, 1, 1];
      modulus = ['1', '0', '1'];
    }
    assert.equal(c.coefficientOrder, order);
    assert.deepEqual(c.coefficientModulus, modulus);
    assert.equal(c.rationalClasses.length, count);
    assert.equal(c.green.length, count);
    assert.equal(c.localGreen.length, count);
    assert.deepEqual(
      c.icc.map((s) => s.localSystems.length),
      blocks,
    );
    assert.deepEqual(c.icc[1].localSystems, [[10, 0]]);
    assert.deepEqual(c.icc[1].L, [[[[12, '1', '0']]]]);
    assert(
      c.green
        .slice(0, 25)
        .flat(2)
        .every(([, , b]) => b === '0'),
    );
    assert(
      c.green
        .slice(25)
        .flat(2)
        .some(([, , b]) => b !== '0'),
    );
    for (const matrix of [
      c.green,
      c.localGreen,
      ...c.icc.flatMap((s) => [s.scalar, s.L, s.omega]),
    ]) {
      assert(matrix.every((row) => row.length === matrix.length));
      for (const polynomial of matrix.flat()) {
        assert.deepEqual(canonicalPolynomial(polynomial), polynomial);
      }
    }
    assert.deepEqual(
      c.specializations.map((x) => x.fieldSize),
      [c.characteristic, c.characteristic ** 2, c.characteristic ** 3],
    );
  }
}

function exactMatrix(
  actual: readonly (readonly import('../../src/index.js').CyclotomicHalfPolynomial[])[],
  expected: [number, string, string][][][],
  order: number,
) {
  assert.equal(actual.length, expected.length);
  for (const [i, row] of actual.entries()) {
    assert.equal(row.length, expected[i].length);
    for (const [j, p] of row.entries()) {
      assert.deepEqual(
        canonicalF4Exact(p, order),
        canonicalPolynomial(expected[i][j]),
        `entry ${i},${j}`,
      );
    }
  }
}

/** Invert the exact ordinary component-character expansion, retaining full geometric indices. */
export function f4ExactLocalValues(
  api: FixtureAPI,
  entry: Pick<
    OracleFixtureMap['f4-bad-green-icc.json']['cases'][number],
    'localSystems' | 'rationalClasses' | 'components' | 'classes' | 'coefficientOrder'
  >,
  scalar: readonly (readonly import('../../src/index.js').CyclotomicHalfPolynomial[])[],
) {
  return scalar.map((row) =>
    entry.localSystems.map(([c, a]) => {
      const component = entry.components[c];
      let sum = api.CyclotomicHalfPolynomial.of(new api.LaurentPolynomial([]));
      for (const [j, [support, representative]] of entry.rationalClasses.entries()) {
        if (support !== c) {
          continue;
        }
        const character = f4ComponentCoefficient(
          api,
          component.characters[a][representative],
          entry,
        ).conjugate();
        const weight = character.mul(
          new api.Rational(
            component.classSizes[representative],
            entry.classes[c].componentGroupOrder,
          ),
        );
        sum = sum.add(row[j].scale(weight));
      }
      return sum;
    }),
  );
}

export function verifyF4BadGreenCase(
  api: FixtureAPI,
  entry: OracleFixtureMap['f4-bad-green-icc.json']['cases'][number],
) {
  const uc = f4GreenInput(api, entry);
  const table = api.greenTable(uc, { exact: true });
  assert.equal(table.uc, uc);
  assert.deepEqual(table.rowNames, entry.rowNames);
  assert.deepEqual(table.columnNames, entry.columnNames);
  assert.deepEqual(table.classes, entry.rationalClasses);
  assert.deepEqual(uc.classes, entry.classes);
  assert.deepEqual(uc.springerSeries, entry.springerSeries);
  exactMatrix(table.scalar, entry.green, entry.coefficientOrder);
  // Character orthogonality inverts the rational-class expansion, using the
  // full nonabelian conjugacy-class weights and conjugate cyclic coefficients.
  const local = f4ExactLocalValues(api, entry, table.scalar);
  exactMatrix(local, entry.localGreen, entry.coefficientOrder);
  assert.deepEqual(
    table.cardClass.map(canonicalPolynomial),
    entry.classSizes.map(canonicalPolynomial),
  );
  assert(Object.isFrozen(table.scalar));
  assert(table.scalar.every(Object.isFrozen));
  for (const numeric of entry.specializations) {
    const actual = table.specialize(numeric.fieldSize);
    const direct = api.greenTable(uc.group, numeric.fieldSize, { exact: true });
    assert.equal(direct.uc.characteristic, entry.characteristic);
    const coordinates = (matrix: readonly (readonly CyclotomicRadicalValue[])[]) =>
      matrix.map((row) =>
        row.map((x) => {
          assert(x.b.isZero);
          return x.a.toCanonical(entry.coefficientOrder);
        }),
      );
    assert.deepEqual(coordinates(actual.scalar), numeric.green);
    assert.deepEqual(coordinates(direct.scalar), numeric.green);
    assert.deepEqual(actual.cardClass.map(String), numeric.classSizes);
  }
  return {
    polynomials: 2 * entry.green.length ** 2 + entry.classSizes.length,
    coefficients: [...entry.green.flat(), ...entry.localGreen.flat(), ...entry.classSizes].reduce(
      (n, p) => n + p.length,
      0,
    ),
  };
}

export function verifyF4BadGreenICCFixtures(api: FixtureAPI) {
  const fixture = readFixture(
    'f4-bad-green-icc.json',
    new URL('./oracles/f4-bad-green-icc.json', import.meta.url),
  );
  verifyF4BadGreenInventory(fixture);
  const counts = { cases: 0, series: 0, polynomials: 0, coefficients: 0 };
  for (const c of fixture.cases) {
    counts.cases++;
    const results = [verifyF4BadGreenCase(api, c)];
    for (const s of c.icc) {
      results.push(verifyF4ICCSeries(api, c, s));
      counts.series++;
    }
    for (const r of results) {
      counts.polynomials += r.polynomials;
      counts.coefficients += r.coefficients;
    }
  }
  return counts;
}
