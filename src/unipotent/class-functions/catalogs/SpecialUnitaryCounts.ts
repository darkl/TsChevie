import { q } from '../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial } from '../../../algebra/RationalLaurentPolynomial.js';
import {
  determinantCount,
  type DeterminantCount,
  type DeterminantCountTerm,
} from './DeterminantCounts.js';

/** Term in an SU class count, active exactly when order divides q+1. */
export interface SpecialUnitaryCountTerm extends DeterminantCountTerm {}

/** Exact unitary count with divisibility conditions on the norm-one group. */
export interface SpecialUnitaryCount extends DeterminantCount {
  /** Contributions grouped by determinant character orders dividing q+1. */
  readonly terms: readonly SpecialUnitaryCountTerm[];
}

/** Fulman–Guralnick, arXiv:1209.3345, Theorem 3.4. Only the quadratic correction survives in the total. */
export function specialUnitaryTotal(n: number): SpecialUnitaryCount {
  const half = Math.floor(n / 2);
  const average = q
    .pow(n + 1)
    .sub(q.pow(n))
    .add(q.sub((-1) ** n).mul((-1) ** (n + 1 + half)))
    .divExact(q.pow(2).add(1));
  const terms = [{ order: 1, polynomial: new RationalLaurentPolynomial(average) }];
  if (n % 2 === 0) {
    terms.push({ order: 2, polynomial: new RationalLaurentPolynomial((-1) ** half) });
  }
  return determinantCount(-1, terms);
}
