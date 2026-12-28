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
/** Certified factors: finite equal-parameter components and positive dihedral
 * weights (Geck, 0711.2522, Proposition 5.1). Products inherit P1-P15. */
export function requireAsymptoticDomain(basis: KazhdanLusztigBasis, operation: string): void {
  if (
    basis.algebra.group.cartantype.some(
      ([, frame]) =>
        frame.length > 2 && frame.some((s) => basis.weights[s] !== basis.weights[frame[0]]),
    )
  ) {
    throw new RangeError(
      operation + ' requires equal weights or a certified rank-two component on each factor',
    );
  }
}
