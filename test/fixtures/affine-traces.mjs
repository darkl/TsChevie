import assert from 'node:assert/strict';
import { canonicalHalfPolynomial } from './verify-symplectic-values.mjs';

function scaled(coefficient, weight) {
  const [a, b = '1'] = coefficient.split('/');
  const [c, d = '1'] = String(weight).split('/');
  return `${BigInt(a) * BigInt(c)}/${BigInt(b) * BigInt(d)}`;
}

export function sum(polynomials) {
  return canonicalHalfPolynomial(polynomials.flat());
}

export function scale(polynomial, weight) {
  return canonicalHalfPolynomial(
    polynomial.map(([e, a, b]) => [e, scaled(a, weight), scaled(b, weight)]),
  );
}

export function product(left, right) {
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
export function shiftAtTwo(terms) {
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

// Factor the affine trace once for each Hecke-word/class pair. Many sign
// choices use the same pair, so the verifier reuses exact polynomial forms.
export function traceFormula(entry, h, column, cache) {
  const key = `${h}:${column}`;
  let formula = cache.get(key);

  if (formula === undefined) {
    // Actual characters outside this Harish-Chandra series have zero Hecke
    // coefficient. Their Fourier rows stay in the complete reconstruction.
    if (entry.harishChandraCharacterNumbers === undefined) {
      assert.equal(
        entry.heckeCharacters.length,
        entry.uniformUnipotent.length,
        'Missing principal row projection',
      );
      assert.equal(
        entry.freeCoefficients.length,
        entry.uniformUnipotent.length,
        'Invalid principal row projection',
      );
    }

    const rows = entry.harishChandraCharacterNumbers ?? entry.heckeCharacters.map((_, i) => i);
    assert.equal(rows.length, entry.heckeCharacters.length, 'Invalid principal row projection');
    assert.equal(new Set(rows).size, rows.length, 'Repeated principal row projection');
    assert(
      rows.every(
        (i) =>
          Number.isSafeInteger(i) &&
          i >= 0 &&
          i < entry.uniformUnipotent.length &&
          i < entry.freeCoefficients.length,
      ),
      'Invalid principal row projection',
    );
    const base = sum(
      rows.map((actual, i) =>
        product(entry.heckeCharacters[i][h], entry.uniformUnipotent[actual][column]),
      ),
    );
    const coefficients = entry.nonuniform.map((row, k) =>
      product(
        sum(
          entry.heckeCharacters.map((values, i) =>
            scale(values[h], entry.freeCoefficients[rows[i]][k]),
          ),
        ),
        row[column],
      ),
    );
    formula = { base, coefficients };
    cache.set(key, formula);
  }

  return formula;
}

export function evaluateTrace(formula, choices) {
  assert.equal(formula.coefficients.length, choices.length);
  return sum([
    formula.base,
    ...formula.coefficients.map((coefficient, k) => scale(coefficient, String(choices[k]))),
  ]);
}

export function trace(entry, choices, h, column, cache) {
  return evaluateTrace(traceFormula(entry, h, column, cache), choices);
}

// For t=q-2>=0, coefficientwise absolute values bound either sign of each
// unassigned polynomial. A fixed sign contributes its exact shifted polynomial.
export function shiftedUpperBound(formula, assignment, orientation) {
  assert.equal(formula.coefficients.length, assignment.length);
  assert(orientation === 1 || orientation === -1);
  return sum([
    shiftAtTwo(formula.base),
    ...formula.coefficients.map((polynomial, i) => {
      const shifted = shiftAtTwo(polynomial);

      if (assignment[i] === 0) {
        return shifted.map(([exponent, coefficient, other]) => {
          assert.equal(other, '0');
          return [exponent, coefficient.replace(/^-/, ''), '0'];
        });
      }

      assert(assignment[i] === 1 || assignment[i] === -1);
      return scale(shifted, String(orientation * assignment[i]));
    }),
  ]);
}

export function strictlyNegativeShifted(polynomial) {
  const constant = polynomial.find(([exponent]) => exponent === 0);
  return (
    constant !== undefined &&
    BigInt(constant[1].split('/')[0]) < 0n &&
    polynomial.every(
      ([, coefficient, other]) => BigInt(coefficient.split('/')[0]) <= 0n && other === '0',
    )
  );
}
