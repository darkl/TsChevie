import assert from 'node:assert/strict';
import { canonicalPolynomial } from './canonical.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { reeF4Input } from './verify-ree-f4-classes.ts';
import { canonicalReePolynomial, reeLocalValues } from './verify-ree-f4-green.ts';
import { forkRevision, forkUrl } from './verify.ts';

export function verifyReeICCInventory(fixture: OracleFixtureMap['ree-f4-icc.json']) {
  assert.equal(fixture.schema, 'chevie-ree-f4-icc-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-cyclotomic-half-laurent-v1');
  assert.equal(fixture.cyclotomicOrder, 8);
  assert.deepEqual(fixture.sourceFiles, [
    {
      path: 'src/Ucl.jl',
      sha256: '618b8fe2489509541b5476664c4d406044bfc7d95ab584fa0dc87a99e155c2bf',
    },
    {
      path: 'src/tbl/weyl2f4.jl',
      sha256: 'cf215602577afa04b7b284ff285fe1d78202db235f372324ee57296748294aa0',
    },
    {
      path: 'src/tbl/cox2i.jl',
      sha256: 'ba41c0d740df5a21c25f0749f8035dfd7bf374e5a135495d0f0853686c70e5da',
    },
  ]);
  assert.deepEqual(fixture.cyclotomicModulus, ['1', '0', '0', '0', '1']);
  assert.deepEqual(
    fixture.weyl.map((s) => s.rank),
    [4, 0, 2, 0, 0, 0, 0],
  );
  const ordinary = readFixture(
    'ree-f4-green.json',
    new URL('./oracles/ree-f4-green.json', import.meta.url),
  );
  assert.equal(fixture.cases.length, ordinary.cases.length);
  for (const [i, entry] of fixture.cases.entries()) {
    const old = ordinary.cases[i];
    assert.equal(entry.frame, old.frame);
    assert.deepEqual(entry.permutation, old.permutation);
    assert.deepEqual(entry.springerSeries, old.springerSeries);
    assert.deepEqual(entry.green.slice(0, 11), old.green);
    assert.deepEqual(entry.localGreen.slice(0, 11), old.localGreen);
    assert.deepEqual(entry.classSizes, old.classSizes);
    assert.deepEqual(entry.rowWords.slice(0, 11), old.rowWords);
    assert.deepEqual(
      entry.icc.map((s) => s.localSystems.length),
      [11, 1, 3, 1, 1, 1, 1],
    );
    assert.deepEqual(entry.rowSeries, [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 2, 2, 3, 4, 5, 6]);
    assert.equal(entry.green.length, 19);
    assert.equal(entry.localGreen.length, 19);
    assert.equal(entry.rationalClasses.length, 19);
    assert.equal(entry.localSystems.length, 19);
    const systems = entry.icc.flatMap((s) => s.localSystems.map(String));
    assert.equal(new Set(systems).size, 19);
    for (const [s, series] of entry.icc.entries()) {
      assert.deepEqual(series.localSystems, entry.springerSeries[s].localSystems);
      for (const key of ['scalar', 'L', 'omega'] as const) {
        assert.equal(series[key].length, series.localSystems.length);
        assert(series[key].every((row) => row.length === series.localSystems.length));
      }
    }
    assert(entry.icc[2].scalar.flat(2).some(([e]) => e % 2 !== 0));
    assert(entry.icc[0].scalar.flat(2).every(([e]) => e % 2 === 0));
    assert(
      entry.green
        .slice(11)
        .flat(2)
        .some(([, c]) => c[2] !== '0'),
    );
    assert.deepEqual(
      entry.specializations.map((s) => s.fieldSize),
      [2, 8, 32, 128],
    );
  }
}

export function exactReeICCMatrix(
  api: FixtureAPI,
  actual: readonly (readonly (
    | import('./FixtureTypes.ts').HalfPolynomial
    | import('./FixtureTypes.ts').CyclotomicTerms
  )[])[],
  expected: readonly (readonly (
    | import('./FixtureTypes.ts').HalfPolynomial
    | import('./FixtureTypes.ts').CyclotomicTerms
  )[])[],
) {
  assert.equal(actual.length, expected.length);
  for (const [i, row] of actual.entries()) {
    assert.equal(row.length, expected[i].length);
    for (const [j, value] of row.entries()) {
      assert.deepEqual(
        canonicalReePolynomial(api, value),
        canonicalReePolynomial(api, expected[i][j]),
        `entry ${i},${j}`,
      );
    }
  }
}

export function reeNumericCoordinates(
  api: FixtureAPI,
  value: import('../../src/index.js').CyclotomicRadicalValue,
) {
  const root2 = api.CyclotomicNumber.rootOfUnity(8).sub(api.CyclotomicNumber.rootOfUnity(8, 3));
  if (value.radicand === 1n) {
    return value.a.add(value.b).toCanonical(8);
  }
  assert.equal(value.radicand, 2n);
  return value.a.add(value.b.mul(root2)).toCanonical(8);
}

function numericMatrix(
  api: FixtureAPI,
  matrix: readonly (readonly import('../../src/index.js').CyclotomicRadicalValue[])[],
) {
  return matrix.map((row) => row.map((value) => reeNumericCoordinates(api, value)));
}

// Independent dense coefficient convolution; the public table scalar needs
// addition/scaling for assembly, so do not assume it exposes polynomial multiplication.
function polynomialProduct(
  api: FixtureAPI,
  a: import('../../src/index.js').CyclotomicHalfPolynomial,
  b: import('../../src/index.js').CyclotomicHalfPolynomial,
) {
  if (a.isZero || b.isZero) {
    return new api.CyclotomicHalfPolynomial([]);
  }
  const coefficients = Array.from(
    { length: a.coefficients.length + b.coefficients.length - 1 },
    () => api.CyclotomicNumber.of(0),
  );
  for (const [i, x] of a.coefficients.entries()) {
    for (const [j, y] of b.coefficients.entries()) {
      coefficients[i + j] = coefficients[i + j].add(x.mul(y));
    }
  }
  return new api.CyclotomicHalfPolynomial(coefficients, a.valuation + b.valuation);
}

export function reeICCProduct(
  api: FixtureAPI,
  a: import('../../src/index.js').CyclotomicHalfPolynomial[][],
  b: import('../../src/index.js').ExactICCPolynomialMatrix,
) {
  return a.map((row) =>
    b[0].map((_, j) =>
      row.reduce(
        (sum, x, k) => sum.add(polynomialProduct(api, x, b[k][j])),
        new api.CyclotomicHalfPolynomial([]),
      ),
    ),
  );
}

export function verifyReeICCSeries(
  api: FixtureAPI,
  entry: OracleFixtureMap['ree-f4-icc.json']['cases'][number],
  expected: {
    L: Array<Array<Array<[number, Array<string>]>>>;
    blocks: Array<Array<number>>;
    centralCharacter: Array<never>;
    columnNames: Array<string>;
    dimBu: Array<number>;
    levi: Array<number>;
    localSystems: Array<[number, number]>;
    omega: Array<Array<Array<[number, Array<string>]>>>;
    relativeCartan: Array<Array<number>>;
    relativeFrobenius: Array<number> | null;
    relativeRank: number;
    rowNames: Array<string>;
    scalar: Array<Array<Array<[number, Array<string>]>>>;
    series: number;
    specializations: Array<{
      L: Array<Array<Array<string>>>;
      fieldSize: number;
      omega: Array<Array<Array<string>>>;
      scalar: Array<Array<Array<string>>>;
    }>;
  },
) {
  const frobenius = reeF4Input(api, entry);
  const uc = api.unipotentClasses(frobenius);
  const table = api.iccTable(uc, expected.series, { exact: true });
  assert.equal(table.uc, uc);
  assert.equal(table.group, frobenius.W);
  assert.equal(table.uc.frobeniusIsogeny, frobenius);
  assert.equal(table.seriesCount, 7);
  assert.equal(api.iccTable(uc, expected.series, { exact: true }), table);
  for (const key of [
    'localSystems',
    'dimBu',
    'blocks',
    'rowNames',
    'columnNames',
    'relativeRank',
    'relativeCartan',
    'levi',
    'centralCharacter',
  ] as const) {
    assert.deepEqual(table[key], expected[key], key);
  }
  assert.deepEqual(table.relativeFrobenius, expected.relativeFrobenius ?? undefined);
  for (const key of ['scalar', 'L', 'omega'] as const) {
    exactReeICCMatrix(api, table[key], expected[key]);
    assert(Object.isFrozen(table[key]) && table[key].every(Object.isFrozen));
  }
  const transpose = table.scalar[0].map((_, i) => table.scalar.map((row) => row[i]));
  exactReeICCMatrix(
    api,
    reeICCProduct(api, reeICCProduct(api, transpose, table.L), table.scalar),
    expected.omega,
  );
  assert(Object.isFrozen(table));
  for (const sample of expected.specializations) {
    const actual = table.specialize(sample.fieldSize);
    assert.equal(actual.uc, uc);
    assert.equal(actual.fieldSize, BigInt(sample.fieldSize));
    assert.deepEqual(actual.localSystems, expected.localSystems);
    for (const key of ['scalar', 'L', 'omega'] as const) {
      assert.deepEqual(numericMatrix(api, actual[key]), sample[key], key);
      assert(Object.isFrozen(actual[key]) && actual[key].every(Object.isFrozen));
    }
  }
  assert.throws(() => table.specialize(4), /Ree/);
  if (expected.series !== 2) {
    const rational = api.iccTable(uc, expected.series);
    for (const key of ['scalar', 'L', 'omega'] as const) {
      exactReeICCMatrix(api, rational[key], expected[key]);
    }
  }
  return {
    polynomials: expected.scalar.flat().length * 3,
    coefficients: (['scalar', 'L', 'omega'] as const)
      .flatMap((key) => expected[key].flat())
      .reduce((n, p) => n + p.length, 0),
  };
}

export function verifyReeGeneralizedGreen(
  api: FixtureAPI,
  entry: OracleFixtureMap['ree-f4-icc.json']['cases'][number],
) {
  const frobenius = reeF4Input(api, entry);
  const table = api.greenTable(frobenius, { exact: true });
  assert.equal(table.scalar.length, 19);
  assert.deepEqual(table.rowSeries, entry.rowSeries);
  assert.deepEqual(table.rowWords, entry.rowWords);
  assert.deepEqual(table.rowNames, entry.rowNames);
  assert.deepEqual(table.classes, entry.rationalClasses);
  assert.deepEqual(table.columnNames, entry.columnNames);
  exactReeICCMatrix(api, table.scalar, entry.green);
  exactReeICCMatrix(api, reeLocalValues(api, entry, table), entry.localGreen);
  assert.deepEqual(table.cardClass.map(canonicalPolynomial), entry.classSizes);
  for (const sample of entry.specializations) {
    const numeric = table.specialize(sample.fieldSize);
    assert.deepEqual(numeric.rowSeries, entry.rowSeries);
    assert.deepEqual(numeric.rowWords, entry.rowWords);
    assert.deepEqual(numericMatrix(api, numeric.scalar), sample.green);
    assert.deepEqual(numeric.cardClass.map(String), sample.classSizes);
  }
  return {
    polynomials:
      entry.green.flat().length + entry.localGreen.flat().length + entry.classSizes.length,
    coefficients: [...entry.green.flat(), ...entry.localGreen.flat(), ...entry.classSizes].reduce(
      (n, p) => n + p.length,
      0,
    ),
  };
}

export function verifyReeICCFixtures(api: FixtureAPI) {
  const fixture = readFixture(
    'ree-f4-icc.json',
    new URL('./oracles/ree-f4-icc.json', import.meta.url),
  );
  verifyReeICCInventory(fixture);
  const counts = { cases: fixture.cases.length, series: 0, polynomials: 0, coefficients: 0 };
  for (const entry of fixture.cases) {
    const green = verifyReeGeneralizedGreen(api, entry);
    counts.polynomials += green.polynomials;
    counts.coefficients += green.coefficients;
    for (const series of entry.icc) {
      const result = verifyReeICCSeries(api, entry, series);
      counts.series++;
      counts.polynomials += result.polynomials;
      counts.coefficients += result.coefficients;
    }
  }
  return counts;
}
