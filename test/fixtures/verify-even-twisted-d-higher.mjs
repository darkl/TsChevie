import assert from 'node:assert/strict';
import { forkRevision, forkUrl } from './verify.mjs';
import { canonicalHalfPolynomial } from './verify-symplectic-values.mjs';
import {
  evenTwistedDGreenCase,
  multiply,
  verifyRecomposition,
} from './verify-even-twisted-d-values.mjs';

function scaled(coefficient, weight) {
  const [a, b = '1'] = coefficient.split('/');
  const [c, d = '1'] = String(weight).split('/');
  return `${BigInt(a) * BigInt(c)}/${BigInt(b) * BigInt(d)}`;
}

function sum(polynomials) {
  return canonicalHalfPolynomial(polynomials.flat());
}

function scale(polynomial, weight) {
  return canonicalHalfPolynomial(
    polynomial.map(([e, a, b]) => [e, scaled(a, weight), scaled(b, weight)]),
  );
}

function product(left, right) {
  return canonicalHalfPolynomial(
    left.flatMap(([e, a, b]) => {
      assert.equal(b, '0');
      return right.map(([f, c, d]) => {
        assert.equal(d, '0');
        return [e + f, scaled(a, c), '0'];
      });
    }),
  );
}

// v exponents are twice q exponents. The shifted variable is t=q-2.
function shiftAtTwo(terms) {
  const output = [];
  for (const [e, a, b] of terms) {
    assert.equal(b, '0');
    assert(e >= 0 && e % 2 === 0);
    const n = e / 2;
    let binomial = 1n;
    for (let k = 0; k <= n; k++) {
      output.push([2 * k, scaled(a, String(binomial * 2n ** BigInt(n - k))), '0']);
      binomial = (binomial * BigInt(n - k)) / BigInt(k + 1);
    }
  }
  return canonicalHalfPolynomial(output);
}

function signs(mask, count) {
  return Array.from({ length: count }, (_, i) => {
    if ((mask & (1 << i)) === 0) {
      return 1;
    }
    return -1;
  });
}

// Compute a single Hecke/Bruhat trace from the affine exact Green reduction.
// No public unipotent values or pretty-printers enter the normalization proof.
function trace(entry, mask, h, column) {
  const choices = signs(mask, entry.nonuniform.length);
  const candidate = entry.uniformUnipotent.map((row, i) =>
    sum([
      row[column],
      ...entry.nonuniform.map((values, k) =>
        scale(scale(values[column], entry.freeCoefficients[i][k]), String(choices[k])),
      ),
    ]),
  );
  return sum(candidate.map((p, i) => product(entry.heckeCharacters[i][h], p)));
}

export function verifyHigherInventory(fixture, greenFixture) {
  assert.equal(fixture.schema, 'chevie-even-twisted-d-higher-v1');
  assert.equal(fixture.status, 'independent-symbolic-normalization-certificate');
  assert.equal(fixture.greenSource.revision, forkRevision);
  assert.equal(fixture.greenSource.url, forkUrl);
  assert.equal(fixture.greenSource.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-half-laurent-v1');
  assert.equal(fixture.fieldSizeRelation, 'q=v^2');
  assert.deepEqual(fixture.coefficientBasis, ['1', 'zeta3']);
  assert.equal(fixture.cases.length, 1);
  const entry = fixture.cases[0];
  assert.equal(entry.rank, 6);
  assert.equal(entry.characteristic, 2);
  assert.deepEqual(
    entry.controls.map((c) => c.family),
    ['pso-', 'so-', 'spin-', 'cso-', 'gpin-'],
  );
  const green = evenTwistedDGreenCase(greenFixture, 6);
  for (const key of [
    'columnNames',
    'rationalClasses',
    'localSystems',
    'localSystemNames',
    'unipotentSymbols',
    'unipotentRowNames',
  ]) {
    assert.deepEqual(entry[key], green[key], key);
  }
  assert.equal(entry.ordinaryDecomposition.length, 31);
  assert.equal(entry.nonuniformDecomposition.length, 5);
  const basis = greenFixture.symbolCases.find((s) => s.rank === 6);
  assert.deepEqual(entry.nonuniformIndices, basis.almostSeries[1]);
  assert.deepEqual(
    entry.nonuniformAlmostSymbols,
    entry.nonuniformIndices.map((i) => basis.almostSymbols[i]),
  );
  assert.deepEqual(
    entry.nonuniformDecomposition,
    entry.nonuniformIndices.map((i) => basis.fourier[i]),
  );
  assert.equal(entry.unipotent.length, 36);
  assert.deepEqual(
    entry.sourceErrors,
    Array(2).fill('unipotent values for 2D require odd characteristic'),
  );
  assert.deepEqual(entry.heckeParameters, [2, 1, 1, 1, 1]);
  assert.deepEqual(
    entry.harishChandraCharacterNumbers,
    Array.from({ length: 36 }, (_, i) => i),
  );
  const relative = entry.relativeCharacters[0].map((_, i) =>
    entry.relativeCharacters.map((row) => row[i]),
  );
  assert.deepEqual(multiply(relative, entry.nonuniform), green.green.slice(31));
  assert.deepEqual(multiply(relative, entry.localNonuniform), green.localGreen.slice(31));
  assert.equal(entry.heckeCharacters.length, 36);
  assert.equal(entry.heckeWords.length, 36);
  assert.deepEqual(
    entry.freeCoefficients,
    entry.nonuniformDecomposition[0].map((_, i) =>
      entry.nonuniformDecomposition.map((row) => row[i]),
    ),
  );
  const identity = entry.nonuniformDecomposition.map((_, i) =>
    entry.nonuniformDecomposition.map((_, j) => String(Number(i === j))),
  );
  // Exact rational matrices use the same canonical polynomial arithmetic as values.
  const constants = entry.freeCoefficients.map((row) =>
    row.map((s) => canonicalHalfPolynomial([[0, s, '0']])),
  );
  assert.deepEqual(
    multiply(entry.nonuniformDecomposition, constants),
    identity.map((row) => row.map((s) => canonicalHalfPolynomial([[0, s, '0']]))),
  );
  assert(
    multiply(entry.ordinaryDecomposition, constants)
      .flat()
      .every((p) => p.length === 0),
  );
  for (const key of [
    'unipotent',
    'localUnipotent',
    'uniformUnipotent',
    'localUniformUnipotent',
    'nonuniform',
    'localNonuniform',
    'heckeCharacters',
  ]) {
    for (const row of entry[key]) {
      for (const p of row) {
        assert.deepEqual(p, canonicalHalfPolynomial(p));
        assert(p.every(([e, , b]) => e % 2 === 0 && b === '0'));
      }
    }
  }
  verifyRecomposition(entry, green, entry.unipotent, entry.localUnipotent);
  for (const [uniformKey, valuesKey, functionsKey] of [
    ['uniformUnipotent', 'unipotent', 'nonuniform'],
    ['localUniformUnipotent', 'localUnipotent', 'localNonuniform'],
  ]) {
    const correction = multiply(entry.freeCoefficients, entry[functionsKey]);
    const reconstructed = entry[uniformKey].map((row, i) =>
      row.map((p, j) => sum([p, correction[i][j]])),
    );
    assert.deepEqual(reconstructed, entry[valuesKey]);
    assert(
      multiply(entry.nonuniformDecomposition, entry[uniformKey])
        .flat()
        .every((p) => p.length === 0),
    );
  }
}

/** Eliminate every mixed sign for all q>=2, then fix the global sign by the regular cell. */
export function verifyHigherCertificate(entry) {
  assert.deepEqual(
    entry.negativeWitnesses.map((w) => w.mask),
    Array.from({ length: 30 }, (_, i) => i + 1),
  );
  for (const witness of entry.negativeWitnesses) {
    assert.deepEqual(witness.signs, signs(witness.mask, 5));
    const actual = trace(entry, witness.mask, witness.heckeClass, witness.rationalClass);
    assert.deepEqual(actual, witness.polynomial);
    assert.deepEqual(shiftAtTwo(actual), witness.shiftedPolynomial);
    // Every term in p(t+2) is nonpositive and its constant is strictly negative.
    // Hence the Bruhat count would be negative for every real q>=2.
    assert(
      witness.shiftedPolynomial.every(([, a, b]) => BigInt(a.split('/')[0]) <= 0n && b === '0'),
    );
    const constant = witness.shiftedPolynomial.find(([e]) => e === 0);
    assert(constant !== undefined && BigInt(constant[1].split('/')[0]) < 0n);
  }
  const cell = entry.canonicalRegularCell;
  assert.deepEqual(cell.foldedWord, [0, 1, 2, 3, 4]);
  assert.deepEqual(cell.expandedWord, [0, 1, 2, 3, 4, 5]);
  assert.deepEqual(entry.heckeWords[cell.heckeClass], cell.foldedWord);
  assert.equal(entry.columnNames[cell.rationalClass], '[10]2(11)');
  assert.deepEqual(trace(entry, 0, cell.heckeClass, cell.rationalClass), [[12, '2', '0']]);
  assert.deepEqual(trace(entry, 31, cell.heckeClass, cell.rationalClass), []);
  assert.deepEqual(cell.positive, [[12, '2', '0']]);
  assert.deepEqual(cell.negative, []);
  return { excluded: 30, normalization: [1, 1, 1, 1, 1], fieldRange: 'q>=2' };
}
