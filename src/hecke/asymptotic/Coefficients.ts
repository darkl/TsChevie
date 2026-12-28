import type { MultivariateLaurentPolynomial as P } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { Rational } from '../../algebra/Rational.js';
import type { KazhdanLusztigBasis } from '../KazhdanLusztigBasis.js';

interface Bounds {
  readonly valuation: number;
  readonly degree: number;
  readonly initial: Rational;
  readonly leading: Rational;
}
/** Exact endpoints, without depending on lexicographic monomial ordering. */
export function laurentBounds(value: P, variable: string): Bounds {
  if (value.isZero || value.variables.some((v) => v !== variable)) {
    throw new RangeError('Require a nonzero polynomial in the weighted Laurent variable');
  }
  let valuation = Infinity,
    degree = -Infinity;
  for (const term of value.terms) {
    const e = term.powers[0]?.[1] ?? 0;
    valuation = Math.min(valuation, e);
    degree = Math.max(degree, e);
  }
  return {
    valuation,
    degree,
    initial: value.coefficient([[variable, valuation]]),
    leading: value.coefficient([[variable, degree]]),
  };
}
/** Tensor products may have independent positive scales on their components.
 * Connected unequal weights need additional theory and are guarded separately. */
export function requireComponentwiseEqual(basis: KazhdanLusztigBasis, operation: string): void {
  if (
    basis.algebra.group.cartantype.some(([, frame]) =>
      frame.some((s) => basis.weights[s] !== basis.weights[frame[0]]),
    )
  ) {
    throw new RangeError(operation + ' requires equal weights within each irreducible component');
  }
}
