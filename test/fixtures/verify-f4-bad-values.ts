import assert from 'node:assert/strict';
import type { CanonicalTerm } from './canonical.ts';
import { canonicalPolynomial } from './canonical.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { canonicalF4Exact, f4ExactLocalValues } from './verify-f4-bad-green-icc.ts';
import { f4GreenInput } from './verify-f4-green-icc.ts';
import { forkRevision, forkUrl } from './verify.ts';

export function verifyF4BadValueInventory(
  fixture: OracleFixtureMap['f4-bad-unipotent-values.json'],
) {
  assert.equal(fixture.schema, 'chevie-f4-bad-unipotent-values-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-cyclotomic-laurent-v1');
  assert.equal(
    fixture.sourceOverlay.sha256,
    'c8c1a3fe1406bf73c625729df5473f3493b2b228b24f9b7d4e010aeed256e678',
  );
  const expected = [];
  for (const p of [3, 2]) {
    for (const [frame, permutation] of [
      ['adjoint', [0, 1, 2, 3]],
      ['adjoint', [3, 1, 0, 2]],
      ['adjoint', [3, 2, 1, 0]],
      ['simply-connected', [0, 1, 2, 3]],
      ['central-torus', [1, 0, 3, 2]],
      ['shear', [2, 0, 3, 1]],
    ] as const) {
      expected.push(`${frame}:${permutation}:${p}`);
    }
  }
  assert.deepEqual(
    fixture.cases.map((c) => `${c.frame}:${c.permutation}:${c.characteristic}`),
    expected,
  );
  for (const entry of fixture.cases) {
    let count = 28;
    let order = 3;
    let blocks = [25, 1, 1, 1];
    let modulus: string[] = ['1', '1', '1'];
    if (entry.characteristic === 2) {
      count = 35;
      order = 4;
      blocks = [25, 1, 5, 1, 1, 1, 1];
      modulus = ['1', '0', '1'];
    }
    assert.equal(entry.coefficientOrder, order);
    assert.deepEqual(entry.coefficientModulus, modulus);
    assert.equal(entry.rowNames.length, 37);
    assert.equal(entry.columnNames.length, count);
    assert.equal(entry.rationalClasses.length, count);
    assert.equal(entry.localSystems.length, count);
    assert.deepEqual(
      entry.springerSeries.map((s) => s.localSystems.length),
      blocks,
    );
    assert.deepEqual(
      entry.specializations.map((s) => s.fieldSize),
      [entry.characteristic, entry.characteristic ** 2, entry.characteristic ** 3],
    );
    for (const matrix of [entry.unipotent, entry.localUnipotent]) {
      assert.equal(matrix.length, 37);
      assert(matrix.every((row) => row.length === count));
      for (const polynomial of matrix.flat()) {
        assert.deepEqual(canonicalPolynomial(polynomial), polynomial);
      }
    }
    const first = entry.rowNames.indexOf('F4[I]');
    const second = entry.rowNames.indexOf('F4[-I]');
    assert(first >= 0 && second >= 0);
    assert(entry.unipotent.flat(2).some(([, , b]) => b !== '0'));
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

export function verifyF4BadValueCase(
  api: FixtureAPI,
  entry: OracleFixtureMap['f4-bad-unipotent-values.json']['cases'][number],
) {
  const uc = f4GreenInput(api, entry);
  const table = api.unipotentValues(uc, { exact: true });
  assert.equal(table.uc, uc);
  assert.equal(table.kind, 'unipotent');
  assert.deepEqual(table.rowNames, entry.rowNames);
  assert.deepEqual(table.columnNames, entry.columnNames);
  assert.deepEqual(table.classes, entry.rationalClasses);
  assert.deepEqual(uc.classes, entry.classes);
  assert.deepEqual(uc.springerSeries, entry.springerSeries);
  assert(Object.isFrozen(table) && Object.isFrozen(table.scalar));
  for (const row of table.scalar) {
    assert(Object.isFrozen(row));
    for (const p of row) {
      assert(p instanceof api.CyclotomicHalfPolynomial);
    }
  }
  exactMatrix(table.scalar, entry.unipotent, entry.coefficientOrder);
  const local = f4ExactLocalValues(api, entry, table.scalar);
  exactMatrix(local, entry.localUnipotent, entry.coefficientOrder);
  assert.deepEqual(
    table.cardClass.map(canonicalPolynomial),
    entry.classSizes.map(canonicalPolynomial),
  );
  for (const sample of entry.specializations) {
    const specialized = table.specialize(sample.fieldSize);
    const direct = api.unipotentValues(uc.group, sample.fieldSize, { exact: true });
    assert.equal(direct.uc.characteristic, entry.characteristic);
    for (const numeric of [specialized, direct]) {
      assert.deepEqual(numeric.rowNames, entry.rowNames);
      assert.deepEqual(numeric.columnNames, entry.columnNames);
      assert.deepEqual(
        numeric.scalar.map((row) =>
          row.map((x) => {
            assert(x instanceof api.CyclotomicRadicalValue);
            assert(x.a instanceof api.CyclotomicNumber);
            assert(x.b.isZero);
            assert.equal(x.radicand, 1n);
            return x.a.toCanonical(entry.coefficientOrder);
          }),
        ),
        sample.unipotent,
      );
      assert.deepEqual(numeric.cardClass.map(String), sample.classSizes);
    }
    assert.deepEqual(
      local.map((row) =>
        row.map((p) => {
          const x = p.evaluate(sample.fieldSize);
          assert(x.b.isZero);
          return x.a.toCanonical(entry.coefficientOrder);
        }),
      ),
      sample.localUnipotent,
    );
  }
  assert.throws(() => api.unipotentValues(uc), /exact|cyclotomic/);
  return {
    polynomials: entry.unipotent.length * entry.columnNames.length * 2 + entry.classSizes.length,
    coefficients: [
      ...entry.unipotent.flat(),
      ...entry.localUnipotent.flat(),
      ...entry.classSizes,
    ].reduce((n, p) => n + p.length, 0),
  };
}

export function verifyF4BadPhases(
  api: FixtureAPI,
  entry: OracleFixtureMap['f4-bad-unipotent-values.json']['cases'][number],
) {
  const table = api.unipotentValues(f4GreenInput(api, entry), { exact: true });
  let first = 'F4[E3]';
  let second = 'F4[E3^2]';
  let expected: CanonicalTerm[][] = [[], [[2, '1', '2']], [[2, '-1', '-2']]];
  let labels: string[] = ['F4', 'F4_(E3)', 'F4_(E3^2)'];
  if (entry.characteristic === 2) {
    first = 'F4[I]';
    second = 'F4[-I]';
    expected = [[], [[2, '0', '2']], [], [[2, '0', '-2']]];
    labels = ['F4', 'F4_(E4)', 'F4_(-1)', 'F4_(E4^3)'];
  }
  assert.deepEqual(
    entry.regularComponentColumns.map((i) => table.columnNames[i]),
    labels,
  );
  const i = table.rowNames.indexOf(first);
  const j = table.rowNames.indexOf(second);
  assert(i >= 0 && j >= 0);
  for (const [phase, column] of entry.regularComponentColumns.entries()) {
    const difference = table.scalar[i][column].add(table.scalar[j][column].scale(-1));
    assert.deepEqual(canonicalF4Exact(difference, entry.coefficientOrder), expected[phase]);
  }
}

// Marcelo-Shinoda Table6.B, pp329-333: all regular entries reduce to
// these seven rows. Remark4.5 identifies all25 other columns with p>3.
export function verifyF4ThreeLiterature(
  api: FixtureAPI,
  entry: OracleFixtureMap['f4-bad-unipotent-values.json']['cases'][number],
) {
  assert.equal(entry.characteristic, 3);
  const table = api.unipotentValues(f4GreenInput(api, entry), { exact: true });
  const good = api.unipotentValues(table.uc.group);
  const regular = entry.regularComponentColumns;
  assert.deepEqual(regular, [25, 26, 27]);
  let shared = 0;
  for (const [j, [support]] of table.classes.entries()) {
    if (table.uc.classes[support].name === 'F4') {
      continue;
    }
    const k = good.columnNames.indexOf(table.columnNames[j]);
    assert(k >= 0, table.columnNames[j]);
    for (const [i, row] of table.scalar.entries()) {
      assert.deepEqual(canonicalF4Exact(row[j], 3), canonicalPolynomial(good.scalar[i][k]));
      shared++;
    }
  }
  assert.equal(shared, 37 * 25);
  for (const [i, name] of table.rowNames.entries()) {
    let expected: CanonicalTerm[][] = [[], [], []];
    if (name === 'phi1,0') {
      expected = [[[0, '1', '0']], [[0, '1', '0']], [[0, '1', '0']]];
    } else if (name === "phi6,6'" || name === "phi6,6''") {
      expected = [[[2, '-2/3', '0']], [[2, '1/3', '0']], [[2, '1/3', '0']]];
    } else if (name === 'phi12,4' || name === 'F4^2[1]') {
      expected = [[[2, '2/3', '0']], [[2, '-1/3', '0']], [[2, '-1/3', '0']]];
    } else if (name === 'F4[E3]') {
      expected = [[[2, '1/3', '0']], [[2, '1/3', '1']], [[2, '-2/3', '-1']]];
    } else if (name === 'F4[E3^2]') {
      expected = [[[2, '1/3', '0']], [[2, '-2/3', '-1']], [[2, '1/3', '1']]];
    }
    assert.deepEqual(
      regular.map((j) => canonicalF4Exact(table.scalar[i][j], 3)),
      expected,
    );
  }
}

export function verifyF4ThreeScalarAPI(
  api: FixtureAPI,
  entry: OracleFixtureMap['f4-bad-unipotent-values.json']['cases'][number],
) {
  assert.equal(entry.characteristic, 3);
  const uc = f4GreenInput(api, entry);
  const table = api.cyclotomicUnipotentValues(uc);
  assert.deepEqual(table.rowNames, entry.rowNames);
  assert.deepEqual(table.columnNames, entry.columnNames);
  for (const [i, row] of table.scalar.entries()) {
    for (const [j, p] of row.entries()) {
      assert(p instanceof api.CyclotomicLaurentPolynomial);
      assert.deepEqual(canonicalPolynomial(p), entry.unipotent[i][j]);
    }
  }
  for (const sample of entry.specializations) {
    const numeric = api.cyclotomicUnipotentValues(uc.group, sample.fieldSize);
    assert.deepEqual(
      numeric.scalar.map((row) =>
        row.map((c) => {
          assert(c instanceof api.Cyclotomic3);
          return [String(c.a), String(c.b)];
        }),
      ),
      sample.unipotent,
    );
  }
}

export function verifyF4BadValueFixtures(api: FixtureAPI) {
  const fixture = readFixture(
    'f4-bad-unipotent-values.json',
    new URL('./oracles/f4-bad-unipotent-values.json', import.meta.url),
  );
  verifyF4BadValueInventory(fixture);
  const counts = { cases: 0, polynomials: 0, coefficients: 0 };
  for (const entry of fixture.cases) {
    const r = verifyF4BadValueCase(api, entry);
    verifyF4BadPhases(api, entry);
    if (entry.characteristic === 3) {
      verifyF4ThreeScalarAPI(api, entry);
      verifyF4ThreeLiterature(api, entry);
    }
    counts.cases++;
    counts.polynomials += r.polynomials;
    counts.coefficients += r.coefficients;
  }
  return counts;
}
