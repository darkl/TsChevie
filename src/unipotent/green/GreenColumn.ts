import { Rational } from '../../algebra/Rational.js';
import { RationalLaurentPolynomial } from '../../algebra/RationalLaurentPolynomial.js';
import { ZERO, q, LaurentPolynomial } from '../../algebra/LaurentPolynomial.js';
import type { ValuePolynomial } from '../../algebra/RationalLaurentPolynomial.js';
import { greenFactorization, polynomialCombination } from './GreenKernel.js';
import type { WeylCharacterData } from './GreenKernel.js';
/**
 * One column of X in M=X*Y*Xᵀ, computed from the reciprocal Weyl pairing.
 * The selected rows contain every Springer dimension at most bound. Inverting
 * the triangular factor makes this suffix independent of the omitted rows.
 * Reciprocal gradedRegular values are det(qI-wF), with their common scalar
 * removed. All rows of the dimension boundary must be included.
 */
export interface GreenColumnInput {
  readonly reciprocal: WeylCharacterData;
  readonly dimensions: readonly number[];
  readonly bound: number;
}
/** A reusable selected-column solver for one dimension boundary. */
export interface GreenColumnSolver {
  /** Combine target columns at the boundary with exact component-character weights. */
  column(weights: readonly bigint[]): readonly ValuePolynomial[];
}
/**
 * Factor the reciprocal pairing in reverse dimension order. If R is its
 * triangular factor with diagonal q^(bound-b), then X=q^bound*R^(-transpose).
 * The common scalar relating the pairings changes only the middle factor.
 * The existing interpolation certificate verifies the reciprocal factorization.
 */
export function greenColumnSolver(input: GreenColumnInput): GreenColumnSolver {
  const { reciprocal, dimensions, bound } = input;
  if (!Number.isSafeInteger(bound) || bound < 0 || dimensions.some((b) => b < 0 || b > bound)) {
    throw new RangeError('A Green column requires the complete suffix below its boundary');
  }
  // Accumulate coefficients before constructing polynomials. This avoids
  // allocating a polynomial at every Weyl class in a high-rank column.
  const localDegree = reciprocal.gradedRegular.reduce((degree, p) => Math.max(degree, p.degree), 0);
  const pairing = reciprocal.characters.map((row, i) =>
    reciprocal.characters.map((other, j) => {
      if (j > i) {
        return ZERO;
      }
      const coefficients = Array<bigint>(localDegree + 1).fill(0n);
      for (let c = 0; c < reciprocal.classSizes.length; c++) {
        const weight = row[c] * other[c] * reciprocal.classSizes[c];
        if (weight === 0n) {
          continue;
        }
        const polynomial = reciprocal.gradedRegular[c];
        for (const [e, coefficient] of polynomial.coefficients.entries()) {
          if (coefficient !== 0n) {
            coefficients[e + polynomial.valuation] += weight * coefficient;
          }
        }
      }
      if (coefficients.some((x) => x % reciprocal.order !== 0n)) {
        throw new Error('A reciprocal Weyl pairing must have integral coefficients');
      }
      return new LaurentPolynomial(
        coefficients.map((x) => x / reciprocal.order),
        2 * bound,
      );
    }),
  );
  for (let i = 0; i < pairing.length; i++) {
    for (let j = 0; j < i; j++) {
      pairing[j][i] = pairing[i][j];
    }
  }
  const degree = 2 * bound + localDegree;
  const reversed = greenFactorization(
    pairing,
    dimensions.map((b) => bound - b),
    degree,
  ).X;
  const order = dimensions.map((_, i) => i).sort((i, j) => dimensions[j] - dimensions[i]);
  return {
    column(weights: readonly bigint[]): readonly ValuePolynomial[] {
      if (
        weights.length !== dimensions.length ||
        weights.some((w, i) => w !== 0n && dimensions[i] !== bound)
      ) {
        throw new RangeError('A Green column weight must lie on its dimension boundary');
      }
      const values: ValuePolynomial[] = Array<ValuePolynomial>(dimensions.length).fill(ZERO);
      const solved: number[] = [];
      for (const i of order) {
        const residual = polynomialCombination([
          [q.pow(bound).mul(weights[i]), 1],
          ...solved.map((j) => {
            const a = values[j],
              b = reversed[j][i];
            let an: LaurentPolynomial;
            if ('denominator' in a) {
              an = a.numerator;
            } else {
              an = a;
            }
            let bn: LaurentPolynomial;
            if ('denominator' in b) {
              bn = b.numerator;
            } else {
              bn = b;
            }
            let ad;
            if ('denominator' in a) {
              ad = a.denominator;
            } else {
              ad = 1n;
            }
            let bd;
            if ('denominator' in b) {
              bd = b.denominator;
            } else {
              bd = 1n;
            }
            return [an.mul(bn), new Rational(-1n, ad * bd)] as const;
          }),
        ]);
        const shift = dimensions[i] - bound;
        if ('denominator' in residual) {
          values[i] = new RationalLaurentPolynomial(
            residual.numerator.shift(shift),
            residual.denominator,
          );
        } else {
          values[i] = residual.shift(shift);
        }
        solved.push(i);
      }
      return Object.freeze(values);
    },
  };
}
