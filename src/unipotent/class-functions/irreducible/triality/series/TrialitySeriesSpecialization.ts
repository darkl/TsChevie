import { CyclotomicNumber } from '../../../../../algebra/CyclotomicNumber.js';
import { Rational } from '../../../../../algebra/Rational.js';
import { specializeExpressionTerms } from '../../../symbolic/EigenvalueSpecialization.js';
import { symbolicConstant } from '../../../symbolic/SymbolicElements.js';
import type {
  SpecializedTrialitySeriesCharacter,
  TrialitySeriesTerm,
  TrialitySeriesValueTerm,
} from './TrialitySeriesTypes.js';

/** Sum already evaluated ordinary terms after class and row-specific character validation.
 * Each term keeps its rational coefficient, character value and product in the original order. */
export function trialitySeriesValue(
  fieldSize: bigint,
  terms: readonly TrialitySeriesValueTerm[],
): SpecializedTrialitySeriesCharacter {
  let value = CyclotomicNumber.of(0);
  const specialized = terms.map(({ coefficient, theta }) => {
    const contribution = theta.mul(coefficient);
    value = value.add(contribution);
    return Object.freeze({ coefficient, theta, contribution });
  });
  return Object.freeze({ fieldSize, value, terms: Object.freeze(specialized) });
}

/** Specialize one validated cyclic character using the existing formal-argument evaluator.
 * Rational polynomial denominators remain exact and no equal specialized phases are merged. */
export function trialityCyclicSeriesValue(
  fieldSize: bigint,
  values: ReadonlyMap<string, Rational>,
  terms: readonly TrialitySeriesTerm[],
  exponent: bigint,
): SpecializedTrialitySeriesCharacter {
  const evaluated = specializeExpressionTerms(
    fieldSize,
    values,
    symbolicConstant(1).expression,
    1,
    terms.map((term) => ({ coefficient: term.coefficient.numerator, theta: term.theta })),
    [exponent],
  );
  return trialitySeriesValue(
    fieldSize,
    evaluated.terms.map((term, i) => ({
      coefficient: new Rational(term.coefficient, terms[i].coefficient.denominator),
      theta: term.theta,
    })),
  );
}
