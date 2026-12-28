import { ONE, q, type LaurentPolynomial } from '../../algebra/LaurentPolynomial.js';
import {
  typeAEnnola,
  typeADegreeBounds,
  typeAHookProduct,
  type TypeADegreeBounds,
} from './TypeADegrees.js';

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

const unitaryOrders = new Map<number, LaurentPolynomial>();

/** Prime-to-p factor of |U_n(q)|, shared by the class catalog and Levi maps. */
export function unitaryOrderProduct(size: number): LaurentPolynomial {
  let product = unitaryOrders.get(size);

  if (product === undefined) {
    // prod(q^i-(-1)^i) = (-1)^(sum i) prod((-q)^i-1).
    product = typeAEnnola(typeAOrderProduct(size), (size * (size + 1)) / 2);
    unitaryOrders.set(size, product);
  }

  return product;
}

/** One split unipotent hook degree, without enumerating the other partitions of n.
 * Pass the upper degree bound A to typeAEnnola for the unitary form. */
export function typeAPartitionDegree(
  parts: readonly number[],
): TypeADegreeBounds & { readonly degree: LaurentPolynomial } {
  const n = parts.reduce((sum, part) => sum + part, 0);
  const { a, A } = typeADegreeBounds(parts);
  const degree = typeAOrderProduct(n).divExact(typeAHookProduct(parts)).mul(q.pow(a));
  return { a, A, degree };
}
