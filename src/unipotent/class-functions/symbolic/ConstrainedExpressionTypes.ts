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

/** A rational unipotent column in a fixed symbolic Sp4/GSp4 characteristic branch. */
export interface SymbolicUnipotentClass {
  /** Exact rational column label, including any component suffix. */
  readonly label: string;
  /** 0 selects the odd-characteristic branch; 2 selects characteristic two. */
  readonly characteristic: 0 | 2;
}

/** Shared hyperbolic quadratic chart t(a,mu)=(a,mu/F(a)). */
interface SymplecticQuadraticParameter {
  readonly kind: 'symplectic';
  readonly stratum: 'quadratic';
  readonly element: SymbolicElement;
  readonly multiplier?: SymbolicElement;
}

/** Supported C2 strata, with variables supplied as shared constrained symbolic elements. */
export type SymplecticExpressionParameter =
  | {
      readonly kind: 'symplectic';
      readonly stratum: 'regular-split';
      readonly eigenvalues: readonly [SymbolicElement, SymbolicElement];
      readonly multiplier?: SymbolicElement;
    }
  | (SymplecticQuadraticParameter & {
      /**
       * Field-degree-one inputs select the base-field A1 stratum automatically.
       * square-multiplier imposes a^2=mu and a outside F_q in odd characteristic;
       * its two A1 factors are exchanged by Frobenius. With no relation, a
       * prescribed N(a)=mu selects the split A1 stratum; otherwise a is regular.
       */
      readonly relation?: 'base-field' | 'square-multiplier';
      /** Regular unipotence is available in each verified nontrivial centralizer. */
      readonly unipotent?: 'identity' | 'regular';
    })
  | (SymplecticQuadraticParameter & {
      /** The scalar relation a^2=mu with a in F_q; the connected centralizer is the ambient group. */
      readonly relation: 'scalar';
      /** Omission selects the identity unipotent class in every characteristic. */
      readonly unipotentClass?: SymbolicUnipotentClass;
      /** Named nonidentity rational classes use unipotentClass. */
      readonly unipotent?: 'identity';
    })
  | {
      readonly kind: 'symplectic';
      /** Regular quartic semisimple data, with four pairwise-distinct Frobenius conjugates. */
      readonly stratum: 'quartic';
      /** Nonzero a in F_(q^4) with the prescribed intermediate norm N_(4/2)(a)=multiplier. */
      readonly element: SymbolicElement;
      /** A base-field multiplier; omission means one, as required in Sp4. */
      readonly multiplier?: SymbolicElement;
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
  /** Class equalities, inequalities and characteristic conditions; no finite q is selected. */
  readonly conditions: readonly SymbolicClassCondition[];
  readonly determinant: EigenvalueExpression;
  readonly terms: readonly DeligneLusztigExpressionTerm[];
  /**
   * Choose a prime-power q and exact multiplicative phases after constructing the formula.
   * Validates every declared field, prescribed norm and separate class condition.
   * Character exponents are parallel to coordinateWeights; omitted exponents are zero.
   * @throws RangeError for missing variables, invalid fields/norms, failed class conditions,
   * incompatible character length or a scalar conductor beyond exact implementation bounds.
   */
  specialize(options: DeligneLusztigExpressionSpecialization): SpecializedDeligneLusztigExpression;
}

/** Pure provider output; the shared boundary adds exact specialization. */
export type ConstrainedExpressionData = Omit<ConstrainedDeligneLusztigExpression, 'specialize'>;
