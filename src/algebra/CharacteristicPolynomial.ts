// Exact trace kernel shared by connected root-data orders and Ree F4 determinants.
// Source character-module notices: Meinolf Geck, Jean Michel;
// Copyright (C) 1992-2001 The Chevie Team; Copyright (C) 1998-2001 The Chevie Team.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { LaurentPolynomial } from './LaurentPolynomial.js';
import { bigIdentity, bigMultiply, toBig, validateMatrix, type Matrix } from './Matrix.js';

/**
 * Compute det(I-q*A) with exact Newton identities on integral traces.
 * Bigint matrix powers retain cancellations in a sheared ambient basis.
 * @throws RangeError for an invalid square integral matrix.
 */
export function determinantOneMinusVariable(matrix: Matrix): LaurentPolynomial {
  validateMatrix(matrix, matrix.length);
  const A = toBig(matrix);
  const coefficients: bigint[] = [1n];
  const traces: bigint[] = [];
  let power = bigIdentity(matrix.length);

  for (let k = 1; k <= matrix.length; k++) {
    power = bigMultiply(power, A);
    traces.push(power.reduce((sum, row, i) => sum + row[i], 0n));
    let numerator = 0n;

    for (let j = 1; j <= k; j++) {
      numerator -= coefficients[k - j] * traces[j - 1];
    }

    if (numerator % BigInt(k) !== 0n) {
      throw new Error('Integral characteristic-polynomial trace did not divide exactly');
    }

    coefficients.push(numerator / BigInt(k));
  }

  return new LaurentPolynomial(coefficients);
}

/** Return the monic characteristic polynomial det(q*I-A), including zero eigenvalues. */
export function characteristicPolynomial(matrix: Matrix): LaurentPolynomial {
  const polynomial = determinantOneMinusVariable(matrix);
  return new LaurentPolynomial(
    Array.from({ length: matrix.length + 1 }, (_, i) => polynomial.coefficient(matrix.length - i)),
  );
}
