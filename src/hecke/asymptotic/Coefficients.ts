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
 * weights and F4 (Geck, 0711.2522, Propositions 5.1-5.2). */
export function hasAsymptoticDomain(basis: KazhdanLusztigBasis): boolean {
  return basis.algebra.group.cartantype.every(
    ([type, frame]) =>
      frame.length <= 2 ||
      (type === 'F' && frame.length === 4) ||
      frame.every((s) => basis.weights[s] === basis.weights[frame[0]]),
  );
}
/** Reject uncertified connected unequal components; products inherit P1-P15. */
export function requireAsymptoticDomain(basis: KazhdanLusztigBasis, operation: string): void {
  if (!hasAsymptoticDomain(basis)) {
    throw new RangeError(
      operation + ' requires equal weights or a certified rank-two/F4 component on each factor',
    );
  }
}
