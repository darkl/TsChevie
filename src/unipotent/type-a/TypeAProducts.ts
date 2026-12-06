import { ONE, q, type LaurentPolynomial } from '../../algebra/LaurentPolynomial.js';

const cache = new Map<number, LaurentPolynomial>();

/**
 * Return prod_(i=1..n)(q^i-1), the common numerator of split type-A hook
 * degrees and graded-regular values. n is the natural representation degree;
 * n=0 gives the empty product 1. Results are immutable and cached by degree.
 * @throws RangeError if n is not a nonnegative safe integer.
 */
export function typeAOrderProduct(n: number): LaurentPolynomial {
  if (!Number.isSafeInteger(n) || n < 0) {
    throw new RangeError('Type-A degree must be a nonnegative safe integer');
  }

  const cached = cache.get(n);

  if (cached !== undefined) {
    return cached;
  }

  let result = ONE;

  for (let i = 1; i <= n; i++) {
    result = result.mul(q.pow(i).sub(1));
  }

  cache.set(n, result);

  return result;
}
