// Type-A degree and Ennola conventions follow MIT Chevie.jl tbl/weyla.jl and tbl/weyl2a.jl.
// Frank Luebeck & Jean Michel (C) 1992--2001; Jean Michel & Goetz Pfeiffer (C) 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { LaurentPolynomial, ONE, q } from '../../algebra/LaurentPolynomial.js';
import { Rational } from '../../algebra/Rational.js';
import type { ValuePolynomial } from '../../algebra/RationalLaurentPolynomial.js';
import { partitionStatistic } from '../classical/characters/SymmetricCharacters.js';

/** The smallest and largest exponents of the type-A hook-degree polynomial. */
export interface TypeADegreeBounds {
  readonly a: number;
  readonly A: number;
}

/**
 * Compute a=n(lambda) and A=n(n-1)/2-sum binomial(lambda_i,2) for a decreasing
 * partition lambda of n. These bounds also fix the two unitary Ennola signs.
 */
export function typeADegreeBounds(partition: readonly number[]): TypeADegreeBounds {
  const n = partition.reduce((sum, part) => sum + part, 0);
  const a = partitionStatistic(partition);
  const A = (n * (n - 1)) / 2 - partition.reduce((sum, part) => sum + (part * (part - 1)) / 2, 0);

  return Object.freeze({ a, A });
}

/**
 * Apply (-1)^signExponent times P(-q) to an integral type-A degree, Green or ICC
 * polynomial. Callers supply the relevant a/A-value or preferred-extension
 * b-value as an integer sign exponent; q stays formal.
 * Shared value and character callers supply integral coefficients, including
 * rational-domain polynomials with denominator one.
 * @throws RangeError if a coefficient is not integral.
 */
export function typeAEnnola(value: ValuePolynomial, signExponent: number = 0): LaurentPolynomial {
  return new LaurentPolynomial(
    value.coefficients.map((coefficient, i) => {
      const c = Rational.of(coefficient).toBigInt();

      if ((value.valuation + i + signExponent) % 2 === 0) {
        return c;
      }

      return -c;
    }),
    value.valuation,
  );
}

/** Hook lengths in row order for ordinary and quantum degree formulas. */
export function* typeAHookLengths(
  partition: readonly number[],
): Generator<number, void, undefined> {
  for (let i = 0; i < partition.length; i++) {
    for (let j = 0; j < partition[i]; j++) {
      let hook = partition[i] - j;

      for (let row = i + 1; row < partition.length; row++) {
        if (partition[row] > j) {
          hook++;
        }
      }

      yield hook;
    }
  }
}

/**
 * Return the exact product of (q^(step*h)-1) over hooks h of a decreasing partition.
 * step=1 supplies split type-A degrees; step=2 supplies signed-partition fake degrees.
 */
export function typeAHookProduct(
  partition: readonly number[],
  step: number = 1,
): LaurentPolynomial {
  let result = ONE;

  for (const hook of typeAHookLengths(partition)) {
    result = result.mul(q.pow(step * hook).sub(1));
  }
  return result;
}
