import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { constrainedExpression } from '../../symbolic/ConstrainedExpressions.js';
import type { ConstrainedDeligneLusztigExpression } from '../../symbolic/ConstrainedExpressionTypes.js';
import type { SymbolicClassCondition } from '../../symbolic/SymbolicElementTypes.js';
import type {
  DeligneLusztigExpressionSpecialization,
  SpecializedDeligneLusztigExpression,
} from '../../symbolic/ExpressionTypes.js';
import type {
  ProjectiveLinearFamily,
  ProjectiveLinearParameter,
  ProjectiveScalarCondition,
} from './ProjectiveLinearTypes.js';

/** Exact value retaining the individual rational projective class identity. */
export interface SpecializedProjectiveExpression extends SpecializedDeligneLusztigExpression {
  /** Jordan-decorated GL lift modulo common F_q scalars, comparable within the original catalog. */
  readonly rationalKey: string;
}

/**
 * A uniform sum in the original PGL character lattice. Theta has one argument
 * per ambient X basis vector, with coordinateWeights equal to the identity.
 * determinant is one: no determinant of a chosen GL lift is a PGL character.
 */
export interface ProjectiveDeligneLusztigExpression
  extends ConstrainedDeligneLusztigExpression<ProjectiveLinearParameter> {
  readonly coset: RootDatumCoset;
  /** Coupled qF_T(t)=t equations on the chart placeholders, separate from the class conditions. */
  readonly torusConditions: readonly SymbolicClassCondition[];
  /** Required Jordan-preserving rational scalar stabilizer, validated even on an empty sum. */
  readonly scalarCondition: ProjectiveScalarCondition;
  /**
   * Test the primary profile and exact scalar stratum without choosing eigenvalues.
   * @throws RangeError for an invalid finite-field size.
   */
  classExists(fieldSize: number | bigint): boolean;
  /**
   * Evaluate on a marked rational class and retain its decorated scalar-orbit key.
   * Character exponents use the original X basis and automatically descend from GL.
   * @throws RangeError for invalid fields, marks, scalar strata or character coordinates.
   */
  specialize(options: DeligneLusztigExpressionSpecialization): SpecializedProjectiveExpression;
}

/** A projective torus formula retaining the exact selected regular or mixed family. */
export interface ProjectiveLinearExpression<Info extends ProjectiveLinearFamily<boolean>>
  extends ProjectiveDeligneLusztigExpression {
  readonly classInfo: Info;
}

/** Share the public constrained provider while preserving the catalog's precise family type. */
export function projectiveTorusFormula<Info extends ProjectiveLinearFamily<boolean>>(
  coset: RootDatumCoset,
  word: readonly number[],
  classInfo: Info,
  maximumTerms: number = 100_000,
): ProjectiveLinearExpression<Info> {
  const formula = constrainedExpression(coset, word, classInfo.parameter, maximumTerms);
  return Object.freeze({ ...formula, coset, classInfo });
}
