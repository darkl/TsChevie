import type { Matrix } from '../../../algebra/Matrix.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import type { RootDatumSubcoset } from '../../../rootdata/RootDatumSubcoset.js';
import type {
  DeligneLusztigExpressionSpecialization,
  DeligneLusztigExpressionTerm,
  EigenvalueExpression,
  SpecializedDeligneLusztigExpression,
} from './ExpressionTypes.js';
import type { SymbolicElement, SymbolicClassCondition } from './SymbolicElementTypes.js';

/** Supported C2 strata, with variables supplied as shared constrained symbolic elements. */
export type SymplecticExpressionParameter =
  | {
      readonly kind: 'symplectic';
      readonly stratum: 'regular-split';
      readonly eigenvalues: readonly [SymbolicElement, SymbolicElement];
      readonly multiplier?: SymbolicElement;
    }
  | {
      readonly kind: 'symplectic';
      readonly stratum: 'quadratic';
      /** t(a,mu)=(a,mu/F(a)) over F_(q^2). Prescribed N(a)=mu selects its A1 stratum. */
      readonly element: SymbolicElement;
      readonly multiplier?: SymbolicElement;
      readonly unipotent?: 'identity' | 'regular';
    }
  | { readonly kind: 'symplectic'; readonly stratum: 'mixed-involution' };

/**
 * A q-free expression with explicit domains and class conditions. Theta coordinates
 * are the declared torus chart; coordinateWeights translates integral character
 * exponents into the unchanged caller lattice. All data are immutable records.
 */
export interface ConstrainedDeligneLusztigExpression {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly torus: RootDatumSubcoset;
  /** Full integral (first eigenvalue, second eigenvalue, optional multiplier) weight basis. */
  readonly weightFrame: Matrix;
  /** Character weight of each theta argument, in the original ambient X basis. */
  readonly coordinateWeights: Matrix;
  /** Torus chart elements, retaining field degrees and coupled norm relations. */
  readonly coordinates: readonly SymbolicElement[];
  readonly parameter: SymplecticExpressionParameter;
  /** Original class parameter elements, with their field/norm assumptions preserved. */
  readonly elements: readonly SymbolicElement[];
  /** Additional regularity/characteristic conditions; no finite q is selected. */
  readonly conditions: readonly SymbolicClassCondition[];
  readonly determinant: EigenvalueExpression;
  readonly terms: readonly DeligneLusztigExpressionTerm[];
  /**
   * Choose a prime-power q and exact multiplicative phases after constructing the formula.
   * Validates every declared field, prescribed norm and separate class condition.
   * Character exponents are parallel to coordinateWeights; omitted exponents are zero.
   * @throws RangeError for missing variables, invalid fields/norms, failed regularity,
   * incompatible character length or a scalar conductor beyond exact implementation bounds.
   */
  specialize(options: DeligneLusztigExpressionSpecialization): SpecializedDeligneLusztigExpression;
}

/** Pure provider output; the shared boundary adds exact specialization. */
export type ConstrainedExpressionData = Omit<ConstrainedDeligneLusztigExpression, 'specialize'>;
