import type { ProjectiveParameter } from './ProjectiveExpressions.js';
import type {
  ProjectiveLinearClassProfile,
  ProjectiveLinearCount,
  ProjectiveLinearFamily,
  NumericProjectiveLinearFamily,
} from './ProjectiveLinearTypes.js';
import { generalLinearClassParameter, linearPrimaryProfiles } from '../../GeneralLinearClasses.js';
import { divisors } from '../DeterminantCounts.js';
import { realizableProfiles } from '../PrimaryCounting.js';
import { projectiveRegularTotal, projectiveJordanTotal } from './ScalarOrbitCounts.js';

/** Primary profiles selected by the public regular or all-class catalog scope. */
export type ProjectiveScope = 'regular' | 'all';

/** Validate a rational scalar-stabilizer order and return its positive divisor of n. */
export function projectiveScalarOrder(dimension: number, order: number): number {
  if (!Number.isSafeInteger(order) || order < 1 || dimension % order !== 0) {
    throw new RangeError('A rational scalar stabilizer order must be a positive divisor of n');
  }
  return order;
}

/** Preserve primary ordering and frozen scalar strata for both projective families. */
export function* projectiveProfiles(
  dimension: number,
  scope: ProjectiveScope,
): Generator<ProjectiveLinearClassProfile, void, undefined> {
  for (const primary of linearPrimaryProfiles(dimension, undefined, scope === 'regular')) {
    for (const scalarOrder of divisors(dimension)) {
      yield Object.freeze({ primary, scalarOrder });
    }
  }
}

/** Validate the original family conventions before constructing a lazy catalog record. */
export function normalizedProjectiveProfile(
  dimension: number,
  input: ProjectiveLinearClassProfile,
  scope: ProjectiveScope,
  family: 'GL' | 'U',
): ProjectiveLinearClassProfile {
  const primary = generalLinearClassParameter(dimension, input.primary, family);
  if (
    scope === 'regular' &&
    primary.some((p) => p.partition.length !== 1 || p.partition[0] !== 1)
  ) {
    let label = 'projective';
    if (family === 'U') {
      label = 'PGU';
    }
    throw new RangeError('A regular semisimple ' + label + ' class requires partition [1]');
  }
  const scalarOrder = projectiveScalarOrder(dimension, input.scalarOrder);
  return Object.freeze({ primary, scalarOrder });
}

/** Select the closed Burnside total without enumerating any class profiles or primary marks. */
export function projectiveScopeCount(
  dimension: number,
  scope: ProjectiveScope,
  sign: 1 | -1,
): ProjectiveLinearCount {
  if (scope === 'regular') {
    return projectiveRegularTotal(dimension, sign);
  }
  return projectiveJordanTotal(dimension, sign);
}

/** Symbolic data consumed by specialization; primary parameters remain getter-backed and lazy. */
export interface ProjectiveCatalogFamily<S extends boolean, P extends ProjectiveParameter>
  extends Pick<
    ProjectiveLinearFamily<S>,
    'name' | 'profile' | 'isSemisimple' | 'classMultiplicity' | 'centralizerOrder' | 'classSize'
  > {
  readonly parameter: P;
}

/** Realizable scalar stratum preserving its exact split or unitary parameter type. */
export interface NumericProjectiveCatalogFamily<S extends boolean, P extends ProjectiveParameter>
  extends Omit<NumericProjectiveLinearFamily<S>, 'parameter'> {
  readonly parameter: P;
}

/** Stream frozen exact numeric records, evaluating primary marks only when their getter is read. */
export function* numericProjectiveFamilies<S extends boolean, P extends ProjectiveParameter>(
  families: Iterable<ProjectiveCatalogFamily<S, P>>,
  fieldSize: bigint,
): Generator<NumericProjectiveCatalogFamily<S, P>, void, undefined> {
  for (const [info, classMultiplicity] of realizableProfiles(families, fieldSize)) {
    yield Object.freeze({
      name: info.name,
      profile: info.profile,
      isSemisimple: info.isSemisimple,
      fieldSize,
      classMultiplicity,
      get parameter(): P {
        return info.parameter;
      },
      centralizerOrder: info.centralizerOrder.evaluate(fieldSize).toBigInt(),
      classSize: info.classSize.evaluate(fieldSize).toBigInt(),
    });
  }
}
