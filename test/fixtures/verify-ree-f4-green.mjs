import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { forkRevision, forkUrl } from './verify.mjs';
import { canonicalPolynomial } from './canonical.mjs';
import { canonicalUnitaryPolynomial } from './verify-unitary-values.mjs';
import { reeF4Input } from './verify-ree-f4-classes.mjs';

const coefficientField = Object.freeze({
  cyclotomicOrder: 8,
  cyclotomicModulus: ['1', '0', '0', '0', '1'],
});

/** Normalize both sides in the shared exact Phi8 basis and integer sqrt(Q) exponents. */
export function canonicalReePolynomial(api, value) {
  return canonicalUnitaryPolynomial(api, value, coefficientField);
}

export function verifyReeGreenInventory(fixture) {
  assert.equal(fixture.schema, 'chevie-ree-f4-green-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-cyclotomic-half-laurent-v1');
  assert.equal(fixture.cyclotomicOrder, 8);
  assert.deepEqual(fixture.cyclotomicModulus, coefficientField.cyclotomicModulus);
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

function fraction(api, value) {
  const [n, d = '1'] = String(value).split('/');
  return new api.Rational(BigInt(n), BigInt(d));
}

function componentValue(api, coordinates) {
  return new api.CyclotomicNumber(
    8,
    coordinates.map((x) => fraction(api, x)),
  );
}

/** Invert F-coset component characters, using their full geometric row indices and class weights. */
export function reeLocalValues(api, entry, table) {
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
export function alignReeRows(table, entry) {
  assert.equal(table.rowWords.length, 11);
  const positions = new Map(table.rowWords.map((word, i) => [String(word), i]));
  assert.equal(positions.size, 11);
  return entry.rowWords.map((word, i) => {
    const index = positions.get(String(word));
    assert.notEqual(index, undefined, `Missing coset word ${word}`);
    assert.equal(table.rowNames[index], entry.rowNames[i]);
    return table.scalar[index];
  });
}

function exactMatrix(api, actual, expected) {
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

export function verifyReeSpringerCase(api, entry) {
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

export function verifyReeGreenCase(api, entry) {
  const frobenius = reeF4Input(api, entry);
  const uc = api.unipotentClasses(frobenius);
  const table = api.greenTable(uc, { exact: true });
  assert.equal(table.uc, uc);
  assert.deepEqual(table.columnNames, entry.columnNames);
  assert.deepEqual(table.classes, entry.rationalClasses);
  assert.deepEqual(table.rowWords, entry.rowWords);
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
    assert.deepEqual(numeric.rowWords, entry.rowWords);
    assert.deepEqual(
      numeric.scalar.map((row) => row.map((value) => String(value.toBigInt()))),
      sample.green,
    );
    assert.deepEqual(numeric.cardClass.map(String), sample.classSizes);
    const direct = api.greenTable(frobenius, sample.fieldSize, { exact: true });
    assert.deepEqual(
      direct.scalar.map((row) => row.map((value) => String(value.toBigInt()))),
      sample.green,
    );
    assert.deepEqual(direct.rowWords, entry.rowWords);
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

function matrixProduct(a, b) {
  return a.map((row) => b[0].map((_, j) => row.reduce((sum, x, k) => sum + x * b[k][j], 0n)));
}

function determinant(api, matrix) {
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
export function verifyReeDeterminants(api, fixture, entry) {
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

export function verifyReeIdentityFlag(api, entry) {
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

export function verifyReeGreenFixtures(api) {
  const fixture = JSON.parse(
    readFileSync(new URL('./oracles/ree-f4-green.json', import.meta.url), 'utf8'),
  );
  verifyReeGreenInventory(fixture);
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
