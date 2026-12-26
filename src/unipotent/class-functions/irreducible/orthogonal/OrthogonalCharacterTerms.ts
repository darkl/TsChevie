import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { ZERO } from '../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import type {
  RationalLaurentPolynomial,
  ValuePolynomial,
} from '../../../../algebra/RationalLaurentPolynomial.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import { validatedEigenvalues } from '../../symbolic/ConstrainedSpecialization.js';
import type {
  DeligneLusztigExpressionSpecialization,
  EigenvalueExpression,
} from '../../symbolic/ExpressionTypes.js';
import { expressionKey, thetaExpression } from '../../symbolic/SymbolicElementArithmetic.js';
import type { SymbolicElement } from '../../symbolic/SymbolicElementTypes.js';
import { characterExponents } from '../even-symplectic/EvenCharacterSpecialization.js';
import { characterTermPhase, negativeQuadraticSign } from '../CharacterPhases.js';
import { rationalValue } from '../../../green/factorization/GreenPolynomials.js';
import type {
  OrthogonalCharacterExpressionData,
  OrthogonalCharacterTerm,
  SpecializedOrthogonalCharacterExpression,
} from './OrthogonalCharacterTypes.js';

type Phases = NonNullable<OrthogonalCharacterTerm['orthogonalPhase']>;

interface CollectedTerm {
  readonly argument: readonly EigenvalueExpression[];
  readonly coefficient: RationalLaurentPolynomial;
  readonly quadraticMinusOne: boolean;
  readonly orthogonalPhase: Phases;
}

/**
 * Collect equal determinant arguments in encounter order. At odd q the quadratic
 * sign and the prescribed spinor or negative-plane powers also distinguish terms.
 */
export class OrthogonalCharacterTerms {
  readonly #sums = new Map<string, CollectedTerm>();

  add(
    argument: readonly EigenvalueExpression[],
    value: ValuePolynomial,
    weight: Rational,
    quadraticMinusOne: boolean = false,
    orthogonalPhase: Phases = [],
  ): void {
    const key = JSON.stringify([
      quadraticMinusOne,
      argument.map(expressionKey),
      orthogonalPhase.map((p) => [expressionKey(p.argument), String(p.exponent)]),
    ]);
    const previous = this.#sums.get(key);
    const coefficient = rationalValue(
      polynomialCombination([
        [value, weight],
        [previous?.coefficient ?? ZERO, 1],
      ]),
    );
    this.#sums.set(key, { argument, coefficient, quadraticMinusOne, orthogonalPhase });
  }

  finish(): readonly OrthogonalCharacterTerm[] {
    return Object.freeze(
      [...this.#sums.values()]
        .filter((t) => !t.coefficient.isZero)
        .map((t) => {
          let phase: Pick<OrthogonalCharacterTerm, 'orthogonalPhase'> = {};
          if (t.orthogonalPhase.length !== 0) {
            phase = { orthogonalPhase: Object.freeze(t.orthogonalPhase) };
          }
          const term = { ...phase, coefficient: t.coefficient, theta: thetaExpression(t.argument) };
          if (t.quadraticMinusOne) {
            return Object.freeze({ ...term, quadraticMinusOne: true as const });
          }
          return Object.freeze(term);
        }),
    );
  }
}

type SpecializationInput = Pick<
  OrthogonalCharacterExpressionData,
  'character' | 'characterConditions' | 'characterCoordinates' | 'conditions' | 'degree' | 'terms'
>;

/** Check both domains even when the formal sum is empty, then evaluate each phase exactly. */
export function specializeOrthogonalCharacter(
  expression: SpecializationInput,
  elements: readonly SymbolicElement[],
  options: DeligneLusztigExpressionSpecialization,
): SpecializedOrthogonalCharacterExpression {
  const { q, values } = validatedEigenvalues(elements, expression.conditions, options);
  const exponents = characterExponents(expression, q, options);
  return evaluateOrthogonalCharacter(expression, q, values, exponents);
}

/** Pair an SO expansion on a validated domain, including any extra scalar coordinates. */
export function evaluateOrthogonalCharacter(
  expression: Pick<SpecializationInput, 'terms' | 'degree'>,
  q: bigint,
  values: ReadonlyMap<string, Rational>,
  exponents: readonly bigint[],
): SpecializedOrthogonalCharacterExpression {
  let value = CyclotomicNumber.of(0);
  const terms = expression.terms.map((term) => {
    const theta = characterTermPhase(term, q, values, exponents);
    let coefficient = Rational.of(term.coefficient.evaluate(q));
    if (negativeQuadraticSign(q, term.quadraticMinusOne)) {
      coefficient = coefficient.neg();
    }
    const contribution = theta.mul(coefficient);
    value = value.add(contribution);
    return Object.freeze({ coefficient, theta, contribution });
  });
  return Object.freeze({
    fieldSize: q,
    degree: expression.degree.evaluate(q).toBigInt(),
    value,
    terms: Object.freeze(terms),
  });
}
