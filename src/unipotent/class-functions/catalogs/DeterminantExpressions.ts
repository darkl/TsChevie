import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import type { ConstrainedDeligneLusztigExpression } from '../symbolic/ConstrainedExpressionTypes.js';
import type {
  DeligneLusztigExpressionSpecialization,
  SpecializedDeligneLusztigExpression,
} from '../symbolic/ExpressionTypes.js';
import {
  relativeLabels,
  type DeterminantLabel,
  type JordanClassInfo,
} from './DeterminantOneJordanCatalog.js';
import type { RegularClassInfo } from './DeterminantOneDomain.js';
import type { SpecialLinearParameter } from './SpecialLinearClassCatalog.js';
import type { SpecialUnitaryParameter } from './SpecialUnitaryDomain.js';

type Parameter = SpecialLinearParameter | SpecialUnitaryParameter;
type Family<P extends Parameter> = RegularClassInfo<P> | JordanClassInfo<P>;

/** One specialization on a relative class inside the ambient GL or U class. */
export interface LabeledDeterminantValue extends SpecializedDeligneLusztigExpression {
  /** Determinant coset relative to the chosen representative and generator. */
  readonly label: DeterminantLabel;
}

/** A torus sum on the original SL or SU lattice with the determinant condition retained. */
export interface DeterminantExpression<P extends Parameter, Info extends Family<P>>
  extends ConstrainedDeligneLusztigExpression<P> {
  /** Original Frobenius on the rank n−1 lattice. */
  readonly coset: RootDatumCoset;
  /** Canonical regular or Jordan family used for this expression. */
  readonly classInfo: Info;
  /** Test the determinant-one fiber independently of torus intersection or theta cancellation. */
  classExists(fieldSize: number | bigint): boolean;
  /**
   * Evaluate once and return one record per relative class at the chosen marking.
   * Each label receives the full uniform value, including for a split ambient class.
   * @throws RangeError for invalid field, marks, determinant or character coordinates.
   */
  specializeLabels(
    options: DeligneLusztigExpressionSpecialization,
  ): readonly LabeledDeterminantValue[];
}

/**
 * The rational GL or U torus surjects onto the determinant group. Conjugation
 * by its elements permutes the relative labels while fixing the determinant
 * kernel pointwise. All labels therefore share the same torus terms and theta.
 */
export function labeledTorusFormula<P extends Parameter, Info extends Family<P>>(
  coset: RootDatumCoset,
  classInfo: Info,
  formula: ConstrainedDeligneLusztigExpression<P>,
): DeterminantExpression<P, Info> {
  return Object.freeze({
    ...formula,
    coset,
    classInfo,
    classExists: classInfo.classExists,
    specializeLabels(
      options: DeligneLusztigExpressionSpecialization,
    ): readonly LabeledDeterminantValue[] {
      const result = formula.specialize(options);
      let index = 1n;
      if ('splittingIndex' in classInfo) {
        index = classInfo.splittingIndex.evaluate(result.fieldSize).toBigInt();
      }
      return Object.freeze(
        relativeLabels(index).map((label) => Object.freeze({ ...result, label })),
      );
    },
  });
}
