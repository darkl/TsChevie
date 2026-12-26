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
  SymplecticCharacterCondition,
  SymplecticCharacterExpressionData,
  SpecializedSymplecticCharacterExpression,
} from './EvenCharacterTypes.js';

type CharacterDomain = Pick<
  SymplecticCharacterExpressionData,
  'characterConditions' | 'characterCoordinates'
> & {
  readonly character: Pick<SymplecticCharacterExpressionData['character'], 'factors'>;
};

type ScalarCondition = Extract<SymplecticCharacterCondition, { kind: 'scalar-trivial' }>;

/** Integral central exponent before reduction modulo the scalar subgroup order. */
export function scalarCharacterExponent(
  condition: ScalarCondition,
  q: bigint,
  exponents: readonly bigint[],
): bigint {
  const fixed = condition.offset?.evaluate(q).toBigInt() ?? 0n;
  return condition.weights.reduce((sum, m, i) => sum + BigInt(m) * exponents[i], fixed);
}

/** Check a central scalar character on the original determinant exponents.
 * A projective quotient may add this congruence after the source has already
 * validated all reciprocal orbits and class conditions. */
export function validateScalarCharacter(
  condition: ScalarCondition,
  q: bigint,
  exponents: readonly bigint[],
): void {
  const scalar = scalarCharacterExponent(condition, q, exponents);
  if (scalar % condition.modulus.evaluate(q).toBigInt() !== 0n) {
    throw new RangeError(
      'The character must be trivial on the specified scalar subgroup to descend',
    );
  }
}

function characterOrbits(data: CharacterDomain, q: bigint, exponents: readonly bigint[]): void {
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
    if (condition.kind === 'nontrivial-character') {
      const modulus = data.characterCoordinates[condition.coordinate].modulus
        .evaluate(q)
        .toBigInt();
      if (exponents[condition.coordinate] % modulus === 0n) {
        throw new RangeError('The selected line character must be nontrivial');
      }
    }
    if (condition.kind === 'scalar-trivial') {
      validateScalarCharacter(condition, q, exponents);
    }
    if (
      condition.kind === 'distinct-dual-orbits' &&
      [...orbits[condition.left]].some((value) => orbits[condition.right].has(value))
    ) {
      throw new RangeError('Distinct dual character factors must have disjoint reciprocal orbits');
    }
  }
}

/** Validate all determinant coordinates, reciprocal orbits and any central descent condition. */
export function characterExponents(
  data: CharacterDomain,
  q: bigint,
  options: Pick<DeligneLusztigExpressionSpecialization, 'character'>,
): readonly bigint[] {
  const selected = options.character ?? Array<bigint>(data.characterCoordinates.length).fill(0n);
  if (selected.length !== data.characterCoordinates.length) {
    throw new RangeError('Select one exponent for each determinant character coordinate');
  }
  const exponents = selected.map(integer);
  characterOrbits(data, q, exponents);
  return exponents;
}

/** Evaluate free determinant and fixed character powers in the same calibrated root-of-unity convention. */
export function characterTermPhase(
  term: Pick<SymplecticCharacterExpressionData['terms'][number], 'orthogonalPhase' | 'theta'>,
  q: bigint,
  values: Parameters<typeof eigenvaluePhase>[2],
  exponents: readonly bigint[],
): CyclotomicNumber {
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
  return CyclotomicNumber.rootOfUnity(safeNumber(phase.denominator), safeNumber(phase.numerator));
}

/** Specialize polynomial and character phases only after both independent domains are validated. */
export function specializeEvenCharacter(
  data: SymplecticCharacterExpressionData,
  prepared: PreparedSymplecticValueClass,
  options: DeligneLusztigExpressionSpecialization,
): SpecializedSymplecticCharacterExpression {
  const { q, values } = specializeSymplecticValueClass(prepared, options);
  const exponents = characterExponents(data, q, options);
  let value = CyclotomicNumber.of(0);
  let terms = data.terms;
  if (data.squareRestriction) {
    const mu = eigenvaluePhase(prepared.data.multiplier.expression, q, values);
    if (!moduloOne(mu.mul((q - 1n) / 2n)).equals(0)) {
      return Object.freeze({ fieldSize: q, value, terms: Object.freeze([]) });
    }
    terms = terms.filter((term) => term.qMod4 === Number(q % 4n));
  }
  const evaluated = terms.map((term) => {
    const theta = characterTermPhase(term, q, values, exponents);
    const coefficient = Rational.of(term.coefficient.evaluate(q));
    const contribution = theta.mul(coefficient);
    value = value.add(contribution);
    return Object.freeze({ coefficient, theta, contribution });
  });
  return Object.freeze({ fieldSize: q, value, terms: Object.freeze(evaluated) });
}
