import { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { HeckeParameters } from '../HeckeTypes.js';
import type { HeckeCharacterValues } from './HeckeCharacterTypes.js';

/**
 * q^valuation times a polynomial with increasing coefficients.
 * Optional rootPower=1 multiplies it by the chosen normalized square root of q.
 */
export type HeckeTracePolynomial = readonly [
  valuation: number,
  coefficients: readonly bigint[],
  rootPower?: 1,
];

/**
 * Evaluate native traces at (a,b), with q=-a/b and normalized square root r/(-b).
 * The source bounds 0<=k and k+rootPower<=word length make each term a polynomial
 * c*a^k*(-b)^(length-k-rootPower)*r^rootPower. This also defines zero-root values.
 * All words must use the same ordered pair. The matrix and its rows are frozen.
 */
export function homogeneousHeckeTraces(
  roots: HeckeParameters[number],
  lengths: readonly number[],
  polynomials: readonly HeckeTracePolynomial[],
  indices: readonly (readonly number[])[],
  root?: Polynomial,
): HeckeCharacterValues {
  const maximum = Math.max(...lengths);
  const powers = roots.map((value) => Array.from({ length: maximum + 1 }, (_, i) => value.pow(i)));
  return Object.freeze(
    indices.map((row) =>
      Object.freeze(
        row.map((index, column) => {
          const [valuation, coefficients, rootPower = 0] = polynomials[index];
          if (rootPower === 1 && root === undefined) {
            throw new RangeError('A splitting root is required for this Hecke trace');
          }
          let value = Polynomial.of(0);
          for (const [i, coefficient] of coefficients.entries()) {
            if (coefficient === 0n) {
              continue;
            }
            const exponent = valuation + i;
            const bExponent = lengths[column] - exponent - rootPower;
            let scalar = coefficient;
            if (bExponent % 2 !== 0) {
              scalar = -scalar;
            }
            let term = powers[0][exponent].mul(powers[1][bExponent]).mul(scalar);
            if (rootPower === 1) {
              term = term.mul(root!);
            }
            value = value.add(term);
          }
          return value;
        }),
      ),
    ),
  );
}
