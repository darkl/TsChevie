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

// Factor the affine trace once for each Hecke-word/class pair. Many sign
// choices use the same pair, so the verifier reuses exact polynomial forms.
function trace(entry, mask, h, column, cache) {
  const key = `${h}:${column}`;
  let formula = cache.get(key);

  if (formula === undefined) {
    const base = sum(
      entry.uniformUnipotent.map((row, i) => product(entry.heckeCharacters[i][h], row[column])),
    );
    const coefficients = entry.nonuniform.map((row, k) =>
      product(
        sum(
          entry.heckeCharacters.map((values, i) => scale(values[h], entry.freeCoefficients[i][k])),
        ),
        row[column],
      ),
    );
    formula = { base, coefficients };
    cache.set(key, formula);
  }

  const choices = signs(mask, entry.nonuniform.length);
  return sum([
    formula.base,
    ...formula.coefficients.map((coefficient, k) => scale(coefficient, String(choices[k]))),
  ]);
}

/** Merge new complete Green inputs with the existing pinned fixture catalog. */
export function higherGreenFixture(fixture, greenFixture) {
  return {
    ...greenFixture,
    cases: [...greenFixture.cases, ...fixture.greenInputs],
    symbolCases: [...greenFixture.symbolCases, ...fixture.symbolInputs],
  };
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
  assert.deepEqual(
    fixture.cases.map((entry) => entry.rank),
    [6, 7],
  );
  assert.deepEqual(
    fixture.greenInputs.map((entry) => entry.rank),
    [7],
  );
  assert.deepEqual(
    fixture.symbolInputs.map((entry) => entry.rank),
    [7],
  );
  const completeGreen = higherGreenFixture(fixture, greenFixture);

  for (const entry of fixture.cases) {
    assert.equal(entry.characteristic, 2);
    assert.deepEqual(
      entry.controls.map((c) => c.family),
      ['pso-', 'so-', 'spin-', 'cso-', 'gpin-'],
    );
    const green = evenTwistedDGreenCase(completeGreen, entry.rank);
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
    assert.equal(green.springerSeries.length, 2);
    const principal = green.springerSeries[0].localSystems.length;
    const characters = green.unipotentRowNames.length;
    assert.equal(entry.ordinaryDecomposition.length, principal);
    assert.equal(entry.nonuniformDecomposition.length, green.springerSeries[1].localSystems.length);
    assert.equal(principal + entry.nonuniform.length, characters);
    const basis = completeGreen.symbolCases.find((s) => s.rank === entry.rank);
    assert.deepEqual(entry.nonuniformIndices, basis.almostSeries[1]);
    assert.deepEqual(
      entry.nonuniformAlmostSymbols,
      entry.nonuniformIndices.map((i) => basis.almostSymbols[i]),
    );
    assert.deepEqual(
      entry.nonuniformDecomposition,
      entry.nonuniformIndices.map((i) => basis.fourier[i]),
    );
    assert.equal(entry.unipotent.length, characters);
    assert.deepEqual(
      entry.sourceErrors,
      Array(2).fill('unipotent values for 2D require odd characteristic'),
    );
    assert.deepEqual(entry.heckeParameters, [2, ...Array(entry.rank - 2).fill(1)]);
    assert.deepEqual(
      entry.harishChandraCharacterNumbers,
      Array.from({ length: characters }, (_, i) => i),
    );
    const relative = entry.relativeCharacters[0].map((_, i) =>
      entry.relativeCharacters.map((row) => row[i]),
    );
    assert.deepEqual(multiply(relative, entry.nonuniform), green.green.slice(principal));
    assert.deepEqual(multiply(relative, entry.localNonuniform), green.localGreen.slice(principal));
    assert.equal(entry.heckeCharacters.length, characters);
    assert.equal(entry.heckeWords.length, characters);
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
}

/** Eliminate every mixed sign for all q>=2, then fix the global sign by the regular cell. */
export function verifyHigherCertificate(entry) {
  const count = entry.nonuniform.length;
  const globalMinus = 2 ** count - 1;
  const cache = new Map();
  assert.deepEqual(
    entry.negativeWitnesses.map((w) => w.mask),
    Array.from({ length: globalMinus - 1 }, (_, i) => i + 1),
  );
  for (const witness of entry.negativeWitnesses) {
    assert.deepEqual(witness.signs, signs(witness.mask, count));
    const actual = trace(entry, witness.mask, witness.heckeClass, witness.rationalClass, cache);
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
  // At u=w=1 the trace is the number of rational Borel subgroups:
  // the p-prime group order divided by (q-1)^(rank-1)(q+1).
  const identityWord = entry.heckeWords.findIndex((word) => word.length === 0);
  const identityColumn = entry.columnNames.indexOf('1'.repeat(2 * entry.rank));
  assert(identityWord >= 0 && identityColumn >= 0);
  let flags = [
    [0, '1', '0'],
    [2 * entry.rank, '1', '0'],
  ];

  for (let i = 2; i < entry.rank; i++) {
    flags = product(
      flags,
      Array.from({ length: 2 * i }, (_, j) => [2 * j, '1', '0']),
    );
  }

  assert.deepEqual(trace(entry, 0, identityWord, identityColumn, cache), flags);

  const cell = entry.canonicalRegularCell;
  assert.deepEqual(
    cell.foldedWord,
    Array.from({ length: entry.rank - 1 }, (_, i) => i),
  );
  assert.deepEqual(
    cell.expandedWord,
    Array.from({ length: entry.rank }, (_, i) => i),
  );
  assert.deepEqual(entry.heckeWords[cell.heckeClass], cell.foldedWord);
  assert.equal(entry.columnNames[cell.rationalClass], `[${2 * entry.rank - 2}]2(11)`);
  assert.deepEqual(trace(entry, 0, cell.heckeClass, cell.rationalClass, cache), [
    [2 * entry.rank, '2', '0'],
  ]);
  assert.deepEqual(trace(entry, globalMinus, cell.heckeClass, cell.rationalClass, cache), []);
  assert.deepEqual(cell.positive, [[2 * entry.rank, '2', '0']]);
  assert.deepEqual(cell.negative, []);
  return {
    excluded: globalMinus - 1,
    normalization: Array(count).fill(1),
    fieldRange: 'q>=2',
    traceForms: cache.size,
  };
}
