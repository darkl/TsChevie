import { LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import type { Rational } from '../../../../../algebra/Rational.js';
import { RationalLaurentPolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import { expressionKey, thetaExpression } from '../../../symbolic/SymbolicElementArithmetic.js';
import { trialityClassContributions } from '../classes/TrialityClassContributions.js';
import type { TrialityClassData } from '../classes/TrialityClassTypes.js';
import { trialityWeightValue } from '../TrialityInput.js';
import type {
  TrialityCyclicSeriesTerms,
  TrialitySeriesCombination,
  TrialitySeriesContribution,
  TrialitySeriesTerm,
} from './TrialitySeriesTypes.js';

/** Put a normalized rational multiplier over the family's fixed common denominator. */
function scaledNumerator(coefficient: Rational, denominator: bigint): bigint {
  if (denominator % coefficient.denominator !== 0n) {
    throw new RangeError('The common denominator must contain each series coefficient');
  }
  return coefficient.numerator * (denominator / coefficient.denominator);
}

/** Combine the physical raw torus degrees without changing their signs or the row normalization. */
export function trialitySeriesDegree(
  rawDegrees: readonly LaurentPolynomial[],
  combination: readonly TrialitySeriesCombination[],
  denominator: bigint,
): LaurentPolynomial {
  return combination
    .reduce(
      (sum, entry, i) =>
        sum.add(rawDegrees[i].mul(scaledNumerator(entry.coefficient, denominator))),
      LaurentPolynomial.of(0),
    )
    .divExact(denominator);
}

/** Apply one common cyclic weight to all connected transports, then collect equal arguments.
 * Zero Fourier multipliers are skipped, but zero Green values retain their individual transports.
 * Collection preserves first-occurrence order and removes only zero collected terms.
 * The supplied class adapter, lattice and Green guards run before any empty result is returned. */
export function trialityCyclicSeriesTerms(
  data: TrialityClassData,
  combination: readonly TrialitySeriesCombination[],
  weight: readonly number[],
  denominator: bigint,
): TrialityCyclicSeriesTerms {
  const contributions: TrialitySeriesContribution[] = [];
  const grouped = new Map<
    string,
    { numerator: LaurentPolynomial; theta: TrialitySeriesTerm['theta'] }
  >();
  for (const entry of combination) {
    const multiplier = scaledNumerator(entry.coefficient, denominator);
    if (multiplier === 0n) {
      continue;
    }
    for (const transport of trialityClassContributions(entry.torus, data)) {
      const point = trialityWeightValue(weight, transport.point);
      const theta = thetaExpression([point.expression]);
      const numerator = transport.coefficient.mul(multiplier);
      contributions.push(
        Object.freeze({
          torus: entry.torus,
          transport,
          coefficient: new RationalLaurentPolynomial(numerator, denominator),
          theta,
        }),
      );
      const key = expressionKey(point.expression),
        prior = grouped.get(key);
      let combined = numerator;
      if (prior !== undefined) {
        combined = prior.numerator.add(numerator);
      }
      grouped.set(key, { numerator: combined, theta });
    }
  }
  return Object.freeze({
    contributions: Object.freeze(contributions),
    terms: Object.freeze(
      [...grouped.values()]
        .filter((entry) => !entry.numerator.isZero)
        .map((entry) =>
          Object.freeze({
            coefficient: new RationalLaurentPolynomial(entry.numerator, denominator),
            theta: entry.theta,
          }),
        ),
    ),
  });
}
