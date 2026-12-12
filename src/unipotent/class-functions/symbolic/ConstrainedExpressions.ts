import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { enumerationBudget } from '../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { specializeConstrainedExpression } from './ConstrainedSpecialization.js';
import {
  specialLinearExpressionData,
  specialUnitaryExpressionData,
  unitaryExpressionData,
} from './signed-cycles/TypeACycles.js';
import { evenOrthogonalExpressionData } from './orthogonal/EvenOrthogonalCycles.js';
import { oddOrthogonalExpressionData } from './orthogonal/OddOrthogonalCycles.js';
import { symplecticExpressionData } from './symplectic/SymplecticExpressionProvider.js';
import type {
  ConstrainedDeligneLusztigExpression,
  ConstrainedExpressionData,
  ConstrainedParameter,
} from './ConstrainedExpressionTypes.js';
import type {
  DeligneLusztigExpressionSpecialization,
  SpecializedDeligneLusztigExpression,
} from './ExpressionTypes.js';

type ParameterByFamily = {
  [K in ConstrainedParameter['kind']]: Extract<ConstrainedParameter, { readonly kind: K }>;
};

type Providers = {
  [K in keyof ParameterByFamily]: (
    input: RootDatum | RootDatumCoset,
    word: readonly number[],
    parameter: ParameterByFamily[K],
    maximumTerms: number,
  ) => ConstrainedExpressionData<ParameterByFamily[K]>;
};
const providers: Providers = {
  unitary: unitaryExpressionData,
  'special-linear': specialLinearExpressionData,
  'special-unitary': specialUnitaryExpressionData,
  symplectic: symplecticExpressionData,
  'odd-orthogonal': oddOrthogonalExpressionData,
  'even-orthogonal': evenOrthogonalExpressionData,
};

/** Select one family provider and retain its exact parameter type through specialization. */
export function constrainedExpression<K extends keyof ParameterByFamily>(
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  parameter: ParameterByFamily[K] & { readonly kind: K },
  maximumTerms: number,
): ConstrainedDeligneLusztigExpression<ParameterByFamily[K]> {
  const kind: K = parameter.kind;
  const provider = providers[kind];
  if (!Object.hasOwn(providers, kind)) {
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
