import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { Rational, integer, safeNumber } from '../../../../algebra/Rational.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { eigenvaluePhase } from '../../symbolic/EigenvalueSpecialization.js';
import {
  specializeSymplecticValueClass,
  type PreparedSymplecticValueClass,
} from '../SymplecticValueForms.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import type {
  SymplecticCharacterExpressionData,
  SpecializedSymplecticCharacterExpression,
} from './EvenCharacterTypes.js';

/** Validate a full dual orbit in the common calibrated root-of-unity convention. */
function characterOrbits(
  data: SymplecticCharacterExpressionData,
  q: bigint,
  exponents: readonly bigint[],
): void {
  const orbits = data.character.factors.map((_, i) => {
    const coordinate = data.characterCoordinates[i];
    const modulus = coordinate.modulus.evaluate(q).toBigInt();
    const phase = new Rational(exponents[i], modulus);
    const values: string[] = [];
    for (let power = 0; power < coordinate.degree; power++) {
      const value = phase.mul(q ** BigInt(power));
      values.push(String(moduloOne(value)), String(moduloOne(value.neg())));
    }
    const isolated =
      data.characterConditions.some(
        (c) => c.kind === 'full-or-isolated-quadratic' && c.coordinate === i,
      ) && moduloOne(phase).equals(new Rational(1, 2));
    if (!isolated && new Set(values).size !== 2 * coordinate.degree) {
      throw new RangeError(
        'The selected character does not have the required full reciprocal dual orbit',
      );
    }
    return new Set(values);
  });
  for (const condition of data.characterConditions) {
    if (condition.kind === 'scalar-trivial') {
      const scalar = condition.weights.reduce((sum, m, i) => sum + BigInt(m) * exponents[i], 0n);
      const fixed = condition.offset?.evaluate(q).toBigInt() ?? 0n;
      if ((scalar + fixed) % condition.modulus.evaluate(q).toBigInt() !== 0n) {
        throw new RangeError(
          'The character must be trivial on the specified scalar subgroup to descend',
        );
      }
    }
    if (
      condition.kind === 'distinct-dual-orbits' &&
      [...orbits[condition.left]].some((value) => orbits[condition.right].has(value))
    ) {
      throw new RangeError('Distinct dual character factors must have disjoint reciprocal orbits');
    }
  }
}

/** Specialize polynomial and character phases only after both independent domains are validated. */
export function specializeEvenCharacter(
  data: SymplecticCharacterExpressionData,
  prepared: PreparedSymplecticValueClass,
  options: DeligneLusztigExpressionSpecialization,
): SpecializedSymplecticCharacterExpression {
  const { q, values } = specializeSymplecticValueClass(prepared, options);
  const selected = options.character ?? Array<bigint>(data.characterCoordinates.length).fill(0n);
  if (selected.length !== data.characterCoordinates.length) {
    throw new RangeError('Select one exponent for each determinant character coordinate');
  }
  const exponents = selected.map(integer);
  characterOrbits(data, q, exponents);
  let value = CyclotomicNumber.of(0);
  const terms = data.terms.map((term) => {
    const prescribed = (term.orthogonalPhase ?? []).reduce(
      (sum, power) =>
        sum.add(
          eigenvaluePhase(power.argument, q, values).mul(power.exponent.evaluate(q).toBigInt()),
        ),
      new Rational(0),
    );
    const phase = moduloOne(
      term.theta.argument.reduce(
        (sum, argument, i) => sum.add(eigenvaluePhase(argument, q, values).mul(exponents[i])),
        prescribed,
      ),
    );
    const theta = CyclotomicNumber.rootOfUnity(
      safeNumber(phase.denominator),
      safeNumber(phase.numerator),
    );
    const coefficient = Rational.of(term.coefficient.evaluate(q));
    const contribution = theta.mul(coefficient);
    value = value.add(contribution);
    return Object.freeze({ coefficient, theta, contribution });
  });
  return Object.freeze({ fieldSize: q, value, terms: Object.freeze(terms) });
}
