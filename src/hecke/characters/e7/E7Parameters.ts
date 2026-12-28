import { MultivariateLaurentPolynomial as Polynomial } from '../../../algebra/MultivariateLaurentPolynomial.js';
import type { HeckeParameters } from '../../HeckeTypes.js';
import { monomialQuotient, monomialSquareRoot } from '../SplittingRoot.js';

/**
 * Native E7 splitting root r with r^2=-ab. The normalized root is v=r/(-b).
 * An explicit choice takes precedence and fixes the two degree-512 row labels.
 * Otherwise recognize the monomial quotient q=-a/b, extract its positive-
 * coefficient root and multiply by -b. Polynomial common factors cancel exactly.
 * Zero determinant has root zero, including at a zero second quadratic root.
 * Undefined means the normalized monomial root is unavailable in this Laurent ring.
 * @throws RangeError for an explicit choice that does not square to -ab.
 */
export function e7RootParameter(
  roots: HeckeParameters[number],
  chosen: Polynomial | undefined,
): Polynomial | undefined {
  const [a, b] = roots;
  const determinant = a.mul(b).neg();
  if (chosen !== undefined) {
    if (!chosen.pow(2).equals(determinant)) {
      throw new RangeError('E7 rootParameter must square to -ab for the ordered roots (a,b)');
    }
    return chosen;
  }
  if (determinant.isZero) {
    return Polynomial.of(0);
  }
  const ratio = monomialQuotient(a.neg(), b);
  if (ratio !== undefined) {
    const normalized = monomialSquareRoot(ratio);
    if (normalized !== undefined) {
      return b.neg().mul(normalized);
    }
  }
  return undefined;
}

/** Require a splitting root only for the full matrix or a root-dependent entry. */
export function requireE7RootParameter(root: Polynomial | undefined): Polynomial {
  if (root === undefined) {
    throw new RangeError(
      'E7 traces need a splitting root in the rational Laurent ring. Use squared parameters or supply rootParameter with r^2=-ab',
    );
  }
  return root;
}
