import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import type { Matrix } from '../../../../algebra/Matrix.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import type {
  ConstrainedDeligneLusztigExpression,
  SignedEigenvalueCycle,
  SymplecticSemisimpleCycleParameter,
} from '../../symbolic/ConstrainedExpressionTypes.js';
import type {
  SymbolicClassCondition,
  SymbolicElement,
} from '../../symbolic/SymbolicElementTypes.js';
import type {
  ProjectiveSymplecticJordanInfo,
  ProjectiveSymplecticJordanProfile,
} from './ProjectiveSymplecticJordanTypes.js';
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

/**
 * A marked mixed PGSp class. The profile fixes its rational Jordan decorations;
 * lift supplies the eigenvalue marks in the covering GSp chart. Changing marks
 * preserves their parallel primary/block order and the profile's exact labels.
 */
export interface ProjectiveSymplecticJordanParameter {
  readonly kind: 'projective-symplectic';
  readonly stratum: 'semisimple-cycles';
  readonly profile: ProjectiveSymplecticJordanProfile;
  readonly lift: SymplecticSemisimpleCycleParameter;
  /** Zero selects odd characteristic; two selects characteristic two. */
  readonly characteristic: 0 | 2;
}

/** Regular and mixed parameters share the original adjoint character lattice. */
export type ProjectiveSymplecticFormulaParameter =
  | ProjectiveSymplecticParameter
  | ProjectiveSymplecticJordanParameter;

interface ProjectiveSymplecticFormula<
  P extends ProjectiveSymplecticFormulaParameter,
  Info extends ProjectiveSymplecticClassInfo | ProjectiveSymplecticJordanInfo,
> extends ConstrainedDeligneLusztigExpression<P> {
  readonly coset: RootDatumCoset;
  /** Normalized family metadata with its catalog-default marks; parameter retains the actual supplied marks. */
  readonly classInfo: Info;
  /**
   * Original X basis pulled back to natural GSp weights (lambda_1,...,lambda_n,mu).
   * Each row (v,m) satisfies sum(v_i)+2m=0, so every integral X character
   * is scalar-trivial before q is chosen. Combine these rows with the generator
   * weights from torusCharacterPresentation; its qF-I relations give the domain.
   */
  readonly coveringWeights: Matrix;
  /** Coupled qF_T equations on the original-lattice chart placeholders. */
  readonly torusConditions: readonly SymbolicClassCondition[];
  /** Scalar component order of the selected class; character descent is certified separately by coveringWeights. */
  readonly scalarCondition: { readonly kind: 'rational-scalar-order'; readonly order: 1 | 2 };
  /** Test the selected rational family independently of torus intersection and theta. */
  classExists(fieldSize: number | bigint): boolean;
  /**
   * Validate exact fields, Jordan decorations, multiplier square class and scalar order,
   * then combine equal actual projective points before evaluating theta.
   * Character exponents refer to the original ambient X basis. Distinct points
   * stay separate even when their theta values agree or cancel.
   * @throws RangeError for invalid marks, rational branches or character coordinates.
   */
  specialize(options: DeligneLusztigExpressionSpecialization): SpecializedProjectiveExpression;
}

/** Regular PGSp formula retaining rational lift identity in the original adjoint X lattice. */
export interface ProjectiveSymplecticExpression
  extends ProjectiveSymplecticFormula<
    ProjectiveSymplecticParameter,
    ProjectiveSymplecticClassInfo
  > {}

/** Mixed PGSp formula with rational Sp labels and a Jordan-preserving common scalar quotient. */
export interface ProjectiveSymplecticJordanExpression
  extends ProjectiveSymplecticFormula<
    ProjectiveSymplecticJordanParameter,
    ProjectiveSymplecticJordanInfo
  > {}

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

/** Retain the selected mixed family while using the same original-lattice torus provider. */
export function projectiveSymplecticJordanTorusFormula(
  coset: RootDatumCoset,
  word: readonly number[],
  classInfo: ProjectiveSymplecticJordanInfo,
  maximumTerms: number,
): ProjectiveSymplecticJordanExpression {
  const formula = constrainedExpression(coset, word, classInfo.parameter, maximumTerms);
  return Object.freeze({ ...formula, classInfo });
}
