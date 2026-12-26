import { q } from '../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { eigenvaluePhase } from '../../symbolic/EigenvalueSpecialization.js';
import type { SymbolicElement } from '../../symbolic/SymbolicElementTypes.js';
import { prescribedPhase, negativeQuadraticSign } from '../CharacterPhases.js';
import type {
  OrthogonalCharacterTerm,
  OrthogonalValueParameter,
} from '../orthogonal/OrthogonalCharacterTypes.js';
import { orthogonalSpinorPhase } from '../orthogonal/OrthogonalSpinorPhase.js';

/** The quadratic character of the Clifford norm must equal the product
 * of sign, the indicated quadratic character of −1 and the displayed powers. */
export interface VectorSpinNormCondition {
  readonly sign: 1 | -1;
  readonly quadraticMinusOne: boolean;
  readonly powers: NonNullable<OrthogonalCharacterTerm['orthogonalPhase']>;
  /** Exponent (q−1)/2 on the norm, which is one for a Spin argument. */
  readonly exponent: RationalLaurentPolynomial;
}

/** Compute the shared Clifford norm constraint in the marked SO coordinates. */
export function spinNormCondition(parameter: OrthogonalValueParameter): VectorSpinNormCondition {
  return Object.freeze({
    ...orthogonalSpinorPhase(parameter, true),
    exponent: new RationalLaurentPolynomial(q.sub(1), 2),
  });
}

/** Resolve the norm in turns and check its square class, including the negative fixed space. */
export function checkNorm(
  condition: VectorSpinNormCondition,
  norm: SymbolicElement,
  fieldSize: bigint,
  values: ReadonlyMap<string, Rational>,
): Rational {
  const phase = eigenvaluePhase(norm.expression, fieldSize, values);
  // Compare η(N) to the vector spinor norm in turns. The two sign bits
  // contribute a half-turn exactly when they disagree.
  const exponent = condition.exponent.evaluate(fieldSize).toBigInt();
  let expected = prescribedPhase(condition.powers, fieldSize, values);
  if ((condition.sign === -1) !== negativeQuadraticSign(fieldSize, condition.quadraticMinusOne)) {
    expected = expected.add(new Rational(1, 2));
  }
  if (phase.mul(exponent).sub(expected).denominator !== 1n) {
    throw new RangeError('The Clifford norm must have the square class of the vector spinor norm');
  }
  return phase;
}
