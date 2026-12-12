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
import type {
  ProjectiveUnitaryFamily,
  ProjectiveUnitaryParameter,
} from './ProjectiveUnitaryTypes.js';

/** Marked split or unitary lift with its exact Jordan-preserving rational scalar order. */
export type ProjectiveParameter = ProjectiveLinearParameter | ProjectiveUnitaryParameter;

/** Exact value retaining the individual rational projective class identity. */
export interface SpecializedProjectiveExpression extends SpecializedDeligneLusztigExpression {
  /**
   * Decorated lift modulo base-field scalars (PGL/PGSp) or norm-one scalars
   * (PGU), within one catalog. PGSp retains multiplier weight two and the
   * joint rational Sp-label orbit.
   */
  readonly rationalKey: string;
}

/** Common original-lattice torus sum for a projective type-A datum. */
export interface ProjectiveFormula<P extends ProjectiveParameter>
  extends ConstrainedDeligneLusztigExpression<P> {
  readonly coset: RootDatumCoset;
  /** Coupled qF_T(t)=t equations on chart placeholders, separate from class conditions. */
  readonly torusConditions: readonly SymbolicClassCondition[];
  /** Jordan-preserving rational scalar subgroup, validated even on an empty sum. */
  readonly scalarCondition: ProjectiveScalarCondition;
  /**
   * Test the primary profile and exact rational scalar stratum without choosing eigenvalues.
   * @throws RangeError for an invalid finite-field size.
   */
  classExists(fieldSize: number | bigint): boolean;
  /**
   * Evaluate on a marked rational class and retain its decorated scalar-orbit identity.
   * Character exponents use the caller's X basis and descend through the common scalar quotient.
   * @throws RangeError for invalid fields, marks, scalar strata or character coordinates.
   */
  specialize(options: DeligneLusztigExpressionSpecialization): SpecializedProjectiveExpression;
}

/**
 * A uniform sum in the original PGL character lattice, with one theta
 * argument per ambient X basis vector. coordinateWeights is the identity;
 * determinant is one because a chosen GL determinant is not a PGL character.
 */
export interface ProjectiveDeligneLusztigExpression
  extends ProjectiveFormula<ProjectiveLinearParameter> {}

/**
 * A uniform PGU sum in the original adjoint lattice. Theta is trivial on
 * the norm-one scalar subgroup of U, and the full unitary wF action is retained.
 * Each projected point combines its lift's Green contributions exactly once.
 */
export interface ProjectiveUnitaryDeligneLusztigExpression
  extends ProjectiveFormula<ProjectiveUnitaryParameter> {}

/** A projective torus formula retaining the exact selected regular or mixed family. */
export interface ProjectiveLinearExpression<Info extends ProjectiveLinearFamily<boolean>>
  extends ProjectiveDeligneLusztigExpression {
  /** Selected family's q-free availability conditions and exact count, separate from the torus sum. */
  readonly classInfo: Info;
}

/** A PGU torus formula retaining the exact selected regular or mixed family. */
export interface ProjectiveUnitaryExpression<Info extends ProjectiveUnitaryFamily<boolean>>
  extends ProjectiveUnitaryDeligneLusztigExpression {
  /** Selected family's q-free availability conditions and exact count, separate from the torus sum. */
  readonly classInfo: Info;
}

/** Share the constrained provider while preserving the PGL catalog's precise family type. */
export function projectiveTorusFormula<Info extends ProjectiveLinearFamily<boolean>>(
  coset: RootDatumCoset,
  word: readonly number[],
  classInfo: Info,
  maximumTerms: number = 100_000,
): ProjectiveLinearExpression<Info> {
  const formula = constrainedExpression(coset, word, classInfo.parameter, maximumTerms);
  return Object.freeze({ ...formula, coset, classInfo });
}

/** Retain the selected PGU family while projecting its full unitary torus formula. */
export function projectiveUnitaryTorusFormula<Info extends ProjectiveUnitaryFamily<boolean>>(
  coset: RootDatumCoset,
  word: readonly number[],
  classInfo: Info,
  maximumTerms: number = 100_000,
): ProjectiveUnitaryExpression<Info> {
  const formula = constrainedExpression(coset, word, classInfo.parameter, maximumTerms);
  return Object.freeze({ ...formula, coset, classInfo });
}
