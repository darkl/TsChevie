import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { forkRevision, forkUrl } from './verify.ts';
import { canonicalPolynomial } from './canonical.ts';
import { canonicalUnitaryPolynomial } from './verify-unitary-values.ts';
import { reeF4Input } from './verify-ree-f4-classes.ts';

const coefficientField = Object.freeze({
  cyclotomicOrder: 8,
  cyclotomicModulus: ['1', '0', '0', '0', '1'],
});

/** Normalize both sides in the shared exact Phi8 basis and integer sqrt(Q) exponents. */
export function canonicalReePolynomial(api: FixtureAPI, value: (import('../../src/index.js').CyclotomicHalfPolynomial) | (import('../../src/index.js').LaurentPolynomial) | ((number | string[])[][])) {
  return canonicalUnitaryPolynomial(api, value, coefficientField);
}

export function verifyReeGreenInventory(fixture: OracleFixtureMap['ree-f4-green.json']) {
  assert.equal(fixture.schema, 'chevie-ree-f4-green-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-cyclotomic-half-laurent-v1');
  assert.equal(fixture.cyclotomicOrder, 8);
  assert.deepEqual(fixture.cyclotomicModulus, coefficientField.cyclotomicModulus);
  assert.equal(fixture.weyl.order, '1152');
  assert.equal(
    fixture.weyl.classSizes.map(BigInt).reduce((sum, value) => sum + value, 0n),
    1152n,
  );
  assert.equal(fixture.weyl.dimBu.length, 11);
  assert.equal(fixture.weyl.classWords.length, 11);
  assert.equal(new Set(fixture.weyl.classWords.map(String)).size, 11);
  assert.equal(fixture.weyl.classNames.filter((name) => name === '8a').length, 2);
  assert.deepEqual(
    fixture.cases.map((entry) => [entry.frame, entry.permutation]),
    [
      ['adjoint', [0, 1, 2, 3]],
      ['adjoint', [3, 1, 0, 2]],
      ['adjoint', [3, 2, 1, 0]],
      ['simply-connected', [0, 1, 2, 3]],
      ['shear', [2, 0, 3, 1]],
    ],
  );
  for (const entry of fixture.cases) {
    assert.equal(entry.characteristic, 2);
    for (const component of entry.components) {
      assert.equal(
        component.classSizes.reduce((sum, value) => sum + value, 0),
        component.order,
      );
      assert.equal(component.characters.length, component.geometricCharacterIndices.length);
    }
    assert.deepEqual(
      entry.springerSeries.map((series) => series.localSystems.length),
      [11, 1, 3, 1, 1, 1, 1],
    );
    assert.equal(entry.rationalClasses.length, 19);
    assert.equal(entry.localSystems.length, 19);
    assert.equal(entry.rowWords.length, 11);
    assert.equal(entry.rowNames.length, 11);
    for (const matrix of [entry.green, entry.localGreen]) {
      assert.equal(matrix.length, 11);
      assert(matrix.every((row) => row.length === 19));
    }
    assert.deepEqual(
      entry.specializations.map((sample) => sample.fieldSize),
      [2, 8, 32, 128],
    );
    assert(entry.green.flat(2).some(([exponent]) => exponent % 2 !== 0));
  }
}

function fraction(api: FixtureAPI, value: (string)) {
  const [n, d = '1'] = String(value).split('/');
  return new api.Rational(BigInt(n), BigInt(d));
}

function componentValue(api: FixtureAPI, coordinates: (string[])) {
  return new api.CyclotomicNumber(
    8,
    coordinates.map((x) => fraction(api, x)),
  );
}

/** Invert F-coset component characters, using their full geometric row indices and class weights. */
export function reeLocalValues(api: FixtureAPI, entry: OracleFixtureMap['ree-f4-green.json']['cases'][number], table: (import('../../src/index.js').ExactSymbolicValueTable)) {
  return table.scalar.map((row) =>
    entry.localSystems.map(([c, a]) => {
      const component = entry.components[c];
      const index = component.geometricCharacterIndices.indexOf(a);
      assert(index >= 0);
      let value = new api.CyclotomicHalfPolynomial([]);
      for (const [j, [support, representative]] of entry.rationalClasses.entries()) {
        if (support !== c) {
          continue;
        }
        const weight = componentValue(api, component.characters[index][representative])
          .conjugate()
          .mul(new api.Rational(component.classSizes[representative], component.order));
        value = value.add(row[j].scale(weight));
      }
      return value;
    }),
  );
}

/** Match exact coset rows by generator words; the printed name 8a occurs twice. */
export function alignReeRows(table: (import('../../src/index.js').ExactSymbolicValueTable) | (import('../../src/index.js').ExactNumericValueTable) | ({ rowWords: (readonly number[])[]; rowSeries: number[]; rowNames: string[]; scalar: (readonly import('../../src/index.js').CyclotomicHalfPolynomial[])[]; specialize(fieldSize: number | bigint): import('../../src/index.js').ExactNumericValueTable; classes: readonly (readonly [geometricClass: number, componentRepresentative: number])[]; kind: "green" | "unipotent"; fieldBranch?: bigint; columnNames: readonly string[]; rowBipartitions?: readonly import('../../src/index.js').Bipartition[]; rowDegeneracies?: readonly (0 | 1 | null)[]; cardClass: readonly import('../../src/index.js').ValuePolynomial[]; qMod3?: 1 | 2; uc: import('../../src/index.js').UnipotentClasses; rowPartitions: import('../../src/index.js').Matrix; columnPartitions: import('../../src/index.js').Matrix; factorRows?: import('../../src/index.js').Matrix; rowSymbols?: readonly import('../../src/index.js').ClassicalSymbol[]; }), entry: OracleFixtureMap['ree-f4-green.json']['cases'][number]) {
  assert.equal(table.rowWords.length, table.scalar.length);
  assert.equal(table.rowSeries.length, table.scalar.length);
  const positions = new Map(
    table.rowWords.flatMap((word, i) => {
      if (table.rowSeries[i] !== 0) {
        return [];
      }
      return [[String(word), i]];
    }),
  );
  assert.equal(positions.size, 11);
  return entry.rowWords.map((word, i) => {
    const index = positions.get(String(word));
    assert.notEqual(index, undefined, `Missing coset word ${word}`);
    assert.equal(table.rowNames[index], entry.rowNames[i]);
    return table.scalar[index];
  });
}

function exactMatrix(api: FixtureAPI, actual: (import("../../src/index.js").CyclotomicHalfPolynomial[][]), expected: ([number, string[]][][][])) {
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

export function verifyReeSpringerCase(api: FixtureAPI, entry: OracleFixtureMap['ree-f4-green.json']['cases'][number]) {
  const frobenius = reeF4Input(api, entry);
  const uc = api.unipotentClasses(frobenius);
  assert.deepEqual(uc.springerSeries, entry.springerSeries);
  for (const sample of entry.specializations) {
    assert.deepEqual(uc.springerSeriesAt(sample.fieldSize), entry.springerSeries);
  }
  assert.equal(uc.frobeniusIsogeny, frobenius);
  assert.equal(uc.group, frobenius.W);
  assert(Object.isFrozen(uc.springerSeries));
  for (const series of uc.springerSeries) {
    assert(Object.isFrozen(series) && Object.isFrozen(series.localSystems));
    assert(series.localSystems.every(Object.isFrozen));
  }
}

export function verifyReeGreenCase(api: FixtureAPI, entry: OracleFixtureMap['ree-f4-green.json']['cases'][number]) {
  const frobenius = reeF4Input(api, entry);
  const uc = api.unipotentClasses(frobenius);
  const table = api.greenTable(uc, { exact: true });
  assert.equal(table.uc, uc);
  assert.deepEqual(table.columnNames, entry.columnNames);
  assert.deepEqual(table.classes, entry.rationalClasses);
  assert.deepEqual(
    table.rowWords.filter((_, i) => table.rowSeries[i] === 0),
    entry.rowWords,
  );
  assert(Object.isFrozen(table.rowWords) && table.rowWords.every(Object.isFrozen));
  const rows = alignReeRows(table, entry);
  exactMatrix(api, rows, entry.green);
  exactMatrix(api, reeLocalValues(api, entry, { ...table, scalar: rows }), entry.localGreen);
  assert.deepEqual(
    table.cardClass.map(canonicalPolynomial),
    entry.classSizes.map(canonicalPolynomial),
  );
  assert(
    Object.isFrozen(table) && Object.isFrozen(table.scalar) && table.scalar.every(Object.isFrozen),
  );
  for (const sample of entry.specializations) {
    const numeric = table.specialize(sample.fieldSize);
    assert.deepEqual(
      numeric.rowWords.filter((_, i) => numeric.rowSeries[i] === 0),
      entry.rowWords,
    );
    assert.deepEqual(
      alignReeRows(numeric, entry).map((row) => row.map((value) => String(value.toBigInt()))),
      sample.green,
    );
    assert.deepEqual(numeric.cardClass.map(String), sample.classSizes);
    const direct = api.greenTable(frobenius, sample.fieldSize, { exact: true });
    assert.deepEqual(
      alignReeRows(direct, entry).map((row) => row.map((value) => String(value.toBigInt()))),
      sample.green,
    );
    assert.deepEqual(
      direct.rowWords.filter((_, i) => direct.rowSeries[i] === 0),
      entry.rowWords,
    );
  }
  assert.throws(() => table.specialize(4), /Ree/);
  assert.throws(() => api.greenTable(uc), /exact/);
  return {
    polynomials:
      entry.green.flat().length + entry.localGreen.flat().length + entry.classSizes.length,
    coefficients: [...entry.green.flat(), ...entry.localGreen.flat(), ...entry.classSizes].reduce(
      (n, terms) => n + terms.length,
      0,
    ),
  };
}

function matrixProduct(a: (bigint[][]), b: (bigint[][])) {
  return a.map((row) => b[0].map((_, j) => row.reduce((sum, x, k) => sum + x * b[k][j], 0n)));
}

function determinant(api: FixtureAPI, matrix: (import("../../src/index.js").LaurentPolynomial[][])) {
  if (matrix.length === 1) {
    return matrix[0][0];
  }
  let value = new api.LaurentPolynomial([]);
  for (let j = 0; j < matrix.length; j++) {
    let term = matrix[0][j].mul(
      determinant(
        api,
        matrix.slice(1).map((row) => row.filter((_, k) => k !== j)),
      ),
    );
    if (j % 2 !== 0) {
      term = term.neg();
    }
    value = value.add(term);
  }
  return value;
}

/** Independent integral reflection enumeration of det(I-t*wJ), in the caller's paired frame. */
export function verifyReeDeterminants(api: FixtureAPI, fixture: OracleFixtureMap['ree-f4-green.json'], entry: OracleFixtureMap['ree-f4-green.json']['cases'][number]) {
  const frobenius = reeF4Input(api, entry);
  const identity = Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 4 }, (_, j) => BigInt(i === j)),
  );
  for (const [i, word] of entry.rowWords.entries()) {
    let w = identity;
    for (const generator of word) {
      w = matrixProduct(
        w,
        frobenius.W.reflectionMatrices[generator].map((row) => row.map(BigInt)),
      );
    }
    const matrix = matrixProduct(
      w,
      frobenius.J.map((row) => row.map(BigInt)),
    );
    const polynomial = determinant(
      api,
      matrix.map((row, r) => row.map((x, c) => new api.LaurentPolynomial([BigInt(r === c), -x]))),
    );
    assert.deepEqual(canonicalPolynomial(polynomial), fixture.weyl.torusDeterminants[i]);
  }
}

export function verifyReeIdentityFlag(api: FixtureAPI, entry: OracleFixtureMap['ree-f4-green.json']['cases'][number]) {
  const table = api.greenTable(reeF4Input(api, entry), { exact: true });
  const index = table.rowWords.findIndex((word) => word.length === 0);
  const q = new api.LaurentPolynomial([0, 1]);
  const expected = q
    .add(1)
    .mul(q.pow(2).add(1))
    .mul(q.pow(9).add(q.pow(6)).add(q.pow(3)).add(1));
  assert.deepEqual(
    canonicalReePolynomial(api, table.scalar[index][0]),
    canonicalReePolynomial(api, expected),
  );
}

/** GAP parabolic induction controls for signed Deligne-Lusztig rows at Q=2. */
export function verifyReeParabolicControl(api: FixtureAPI) {
  // CTblLib1.3.11 ctomisc1.tbl: both maximal parabolics and their full-group fusions.
  // Source words are one based; public simple-root indices below are zero based.
  const frobenius = api.rootdatum('2F4');
  const table = api.greenTable(frobenius, 2, { exact: true });
  const rows = [[], [0], [1], [1, 2, 1]].map((word) => {
    const index = table.rowWords.findIndex((candidate) => String(candidate) === String(word));
    assert(index >= 0);
    return index;
  });
  const order = frobenius.groupOrder(2);
  const centralizers = table.cardClass.map((size) => order / size);
  const controls = [
    [35942400n, [8775n, -2925n, -5265n], [1755n, 2925n]],
    [20480n, [135n, -45n, 47n], [91n, 45n]],
    [3072n, [87n, 35n, -33n], [27n, 61n]],
  ] as const;
  for (const [centralizer, expected, induced] of controls) {
    const columns = centralizers.flatMap((value, i) => {
      if (value === centralizer) {
        return [i];
      }
      return [];
    });
    assert.equal(columns.length, 1);
    const c = columns[0];
    const values = rows.map((row) => table.scalar[row][c].toBigInt());
    assert.equal((values[2] + values[3]) % 2n, 0n);
    const mean = (values[2] + values[3]) / 2n;
    assert.deepEqual([values[0], values[1], mean], expected);
    // G_empty+mean=2*Ind_P1(1), G_empty+G_[1]=2*Ind_P2(1).
    assert.deepEqual([(values[0] + mean) / 2n, (values[0] + values[1]) / 2n], induced);
  }
}

export function verifyReeGreenFixtures(api: FixtureAPI) {
  const fixture = readFixture('ree-f4-green.json', new URL('./oracles/ree-f4-green.json', import.meta.url));
  verifyReeGreenInventory(fixture);
  verifyReeParabolicControl(api);
  const counts = { cases: 0, polynomials: 0, coefficients: 0 };
  for (const entry of fixture.cases) {
    verifyReeSpringerCase(api, entry);
    verifyReeDeterminants(api, fixture, entry);
    verifyReeIdentityFlag(api, entry);
    const result = verifyReeGreenCase(api, entry);
    counts.cases++;
    counts.polynomials += result.polynomials;
    counts.coefficients += result.coefficients;
  }
  return counts;
}
