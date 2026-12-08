import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { enumerationBudget } from '../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { specializeConstrainedExpression } from './ConstrainedSpecialization.js';
import { symplecticExpressionData } from './symplectic/SymplecticExpressionProvider.js';
import type {
  ConstrainedDeligneLusztigExpression,
  ConstrainedExpressionData,
  SymplecticExpressionParameter,
} from './ConstrainedExpressionTypes.js';
import type {
  DeligneLusztigExpressionSpecialization,
  SpecializedDeligneLusztigExpression,
} from './ExpressionTypes.js';

type Provider = (
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  parameter: SymplecticExpressionParameter,
  maximumTerms: number,
) => ConstrainedExpressionData;
const providers: ReadonlyMap<string, Provider> = new Map([
  ['symplectic', symplecticExpressionData],
]);

/** Select one family provider; exact specialization is shared across its constrained strata. */
export function constrainedExpression(
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  parameter: SymplecticExpressionParameter,
  maximumTerms: number,
): ConstrainedDeligneLusztigExpression {
  const provider = providers.get(parameter.kind);
  if (provider === undefined) {
    throw new RangeError('No constrained symbolic expression provider supports this parameter');
  }
  const data = provider(input, word, parameter, enumerationBudget(maximumTerms, 'maximumTerms'));
  return Object.freeze({
    ...data,
    specialize(
      options: DeligneLusztigExpressionSpecialization,
    ): SpecializedDeligneLusztigExpression {
      return specializeConstrainedExpression(data, options);
    },
  });
}
