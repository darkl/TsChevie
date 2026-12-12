import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { constrainedExpression } from '../symbolic/ConstrainedExpressions.js';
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
  /**
   * Test whether the selected profile has at least one determinant-one marking at q.
   * This existence test includes all global determinant conditions.
   * @throws RangeError for an invalid finite field size.
   */
  classExists(fieldSize: number | bigint): boolean;
  /**
   * Evaluate once and return one record per relative class at the chosen marking.
   * Each label receives the full uniform value, including for a split ambient class.
   * Relative label powers use a chosen ambient representative and determinant generator.
   * The returned array and records are frozen. Shared terms are evaluated once.
   * @throws RangeError for invalid field, marks, determinant or character coordinates.
   */
  specializeLabels(
    options: DeligneLusztigExpressionSpecialization,
  ): readonly LabeledDeterminantValue[];
}

/** Construct the SL formula and retain the selected regular or Jordan family type. */
export function determinantTorusFormula<Info extends Family<SpecialLinearParameter>>(
  coset: RootDatumCoset,
  word: readonly number[],
  classInfo: Info,
  maximumTerms?: number,
): DeterminantExpression<SpecialLinearParameter, Info>;

/** Construct the SU formula and retain the selected regular or Jordan family type. */
export function determinantTorusFormula<Info extends Family<SpecialUnitaryParameter>>(
  coset: RootDatumCoset,
  word: readonly number[],
  classInfo: Info,
  maximumTerms?: number,
): DeterminantExpression<SpecialUnitaryParameter, Info>;

/**
 * The rational GL or U torus surjects onto its determinant group. Conjugation
 * by its elements permutes the relative labels and fixes the determinant-one
 * subtorus pointwise. Thus every label has the same terms and theta values.
 */
export function determinantTorusFormula(
  coset: RootDatumCoset,
  word: readonly number[],
  classInfo: Family<Parameter>,
  maximumTerms: number = 100_000,
): DeterminantExpression<Parameter, Family<Parameter>> {
  const formula = constrainedExpression(coset, word, classInfo.parameter, maximumTerms);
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
