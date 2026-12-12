import { projectiveSymplecticExpressionData } from './signed-cycles/ProjectiveSymplecticCycles.js';
import type {
  ProjectiveSymplecticExpression,
  ProjectiveSymplecticParameter,
  ProjectiveSymplecticJordanParameter,
  ProjectiveSymplecticJordanExpression,
} from '../catalogs/projective/ProjectiveSymplecticExpressions.js';
import {
  projectiveUnitaryExpressionData,
  projectiveExpressionData,
} from './signed-cycles/ProjectiveCycles.js';
import type { ProjectiveUnitaryParameter } from '../catalogs/projective/ProjectiveUnitaryTypes.js';
import type { ProjectiveLinearParameter } from '../catalogs/projective/ProjectiveLinearTypes.js';
import type {
  ProjectiveDeligneLusztigExpression,
  ProjectiveUnitaryDeligneLusztigExpression,
} from '../catalogs/projective/ProjectiveExpressions.js';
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
  'projective-symplectic': projectiveSymplecticExpressionData,
  'projective-linear': projectiveExpressionData,
  'projective-unitary': projectiveUnitaryExpressionData,
  unitary: unitaryExpressionData,
  'special-linear': specialLinearExpressionData,
  'special-unitary': specialUnitaryExpressionData,
  symplectic: symplecticExpressionData,
  'odd-orthogonal': oddOrthogonalExpressionData,
  'even-orthogonal': evenOrthogonalExpressionData,
};

/**
 * Compute a mixed PGSp sum from a catalog parameter, retaining rational labels
 * and every covering Green contribution in the original adjoint torus lattice.
 * The profile's scalar order preserves the full Jordan decoration.
 * @throws RangeError for incompatible marks, rational branches or point bounds.
 */
export function constrainedExpression(
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  parameter: ProjectiveSymplecticJordanParameter,
  maximumTerms: number,
): ProjectiveSymplecticJordanExpression;

/** Preserve the full rational PGSp lift branch in the original adjoint lattice. */
export function constrainedExpression(
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  parameter: ProjectiveSymplecticParameter,
  maximumTerms: number,
): ProjectiveSymplecticExpression;

/** Retain rational scalar conditions and projective class identity through specialization. */
export function constrainedExpression(
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  parameter: ProjectiveLinearParameter,
  maximumTerms: number,
): ProjectiveDeligneLusztigExpression;

/** Preserve the norm-one scalar condition and individual rational PGU label. */
export function constrainedExpression(
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  parameter: ProjectiveUnitaryParameter,
  maximumTerms: number,
): ProjectiveUnitaryDeligneLusztigExpression;

/** Select one family provider and retain its exact parameter type through specialization. */
export function constrainedExpression<K extends keyof ParameterByFamily>(
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  parameter: ParameterByFamily[K] & { readonly kind: K },
  maximumTerms: number,
): ConstrainedDeligneLusztigExpression<ParameterByFamily[K]>;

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
      if (data.specialize !== undefined) {
        return data.specialize(options);
      }
      return specializeConstrainedExpression(data, options);
    },
  });
}
