import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import type { Matrix } from '../../../../algebra/Matrix.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import type {
  ConstrainedDeligneLusztigExpression,
  SignedEigenvalueCycle,
} from '../../symbolic/ConstrainedExpressionTypes.js';
import type {
  SymbolicClassCondition,
  SymbolicElement,
} from '../../symbolic/SymbolicElementTypes.js';
import type { ProjectiveSymplecticClassInfo } from './ProjectiveSymplecticTypes.js';
import type { SpecializedProjectiveExpression } from './ProjectiveExpressions.js';
import { constrainedExpression } from '../../symbolic/ConstrainedExpressions.js';

/** A marked regular GSp lift, with the full rational adjoint class branch retained. */
export interface ProjectiveSymplecticParameter {
  readonly kind: 'projective-symplectic';
  /** Primitive disjoint non-self-dual eigenvalue cycles; every multiplicity is one. */
  readonly cycles: readonly SignedEigenvalueCycle[];
  /** Common nonzero base-field multiplier, with scalar weight two. */
  readonly multiplier: SymbolicElement;
  readonly multiplierSquareClass: 'square' | 'nonsquare';
  readonly scalarOrder: 1 | 2;
  /** Zero denotes odd characteristic; two denotes the unique-square-root branch. */
  readonly characteristic: 0 | 2;
}

/** Regular PGSp formula in the original adjoint X lattice, retaining rational lift identity. */
export interface ProjectiveSymplecticExpression
  extends ConstrainedDeligneLusztigExpression<ProjectiveSymplecticParameter> {
  readonly coset: RootDatumCoset;
  /** Normalized family metadata with its catalog-default marks; parameter retains the actual supplied marks. */
  readonly classInfo: ProjectiveSymplecticClassInfo;
  /** Original X basis pulled back to natural GSp weights (lambda_1,...,lambda_n,mu). */
  readonly coveringWeights: Matrix;
  /** Coupled qF_T equations on the original-lattice chart placeholders. */
  readonly torusConditions: readonly SymbolicClassCondition[];
  readonly scalarCondition: { readonly kind: 'rational-scalar-order'; readonly order: 1 | 2 };
  /** Test the selected rational family independently of torus intersection and theta. */
  classExists(fieldSize: number | bigint): boolean;
  /**
   * Validate exact fields, regularity, multiplier square class and scalar order,
   * then combine equal actual projective points before evaluating theta.
   * Character exponents refer to the original ambient X basis. Distinct points
   * stay separate even when their theta values agree or cancel.
   * @throws RangeError for invalid marks, rational branches or character coordinates.
   */
  specialize(options: DeligneLusztigExpressionSpecialization): SpecializedProjectiveExpression;
}

/** Retain the selected catalog family while using the shared original-lattice provider. */
export function projectiveSymplecticTorusFormula(
  coset: RootDatumCoset,
  word: readonly number[],
  classInfo: ProjectiveSymplecticClassInfo,
  maximumTerms: number,
): ProjectiveSymplecticExpression {
  const formula = constrainedExpression(coset, word, classInfo.parameter, maximumTerms);
  return Object.freeze({ ...formula, classInfo });
}
